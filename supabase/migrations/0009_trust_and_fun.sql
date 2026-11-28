-- 사랑방 0009: 사칭 막기 · 안 보기 · 신고 · 출석 보상 · 깨우기(ping). 0008 뒤에 실행해요.
--
-- 사칭 막기: 채팅 · 고백 · 대답은 이제 서버(RPC)가 이름을 붙여서 비공개 채널 srv:<장면>으로 보내요.
-- 이 채널은 모두 들을 수는 있지만 사람은 보낼 수 없고 서버만 보낼 수 있어요. 그래서 다른 사람인 척 보낼 수 없어요.

alter table public.love_logs drop constraint if exists love_logs_reason_check;
alter table public.love_logs add constraint love_logs_reason_check
  check (reason in ('letter', 'reply', 'liked', 'quest', 'promise', 'console', 'outing', 'wish', 'attend'));

-- ───────────────────────── 테이블 ─────────────────────────

create table if not exists public.user_mutes (       -- "이 사람 안 보기"
  user_id uuid references public.profiles(id) on delete cascade,
  muted_id uuid references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, muted_id)
);

create table if not exists public.user_reports (     -- 사람 신고. 운영자는 신고 당시 닉네임만 봐요
  id bigserial primary key,
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reported_id uuid not null references public.profiles(id) on delete cascade,
  reported_nickname text not null,
  reason text check (char_length(reason) <= 100),
  created_at timestamptz not null default now()
);
create index if not exists user_reports_reported_idx on public.user_reports (reported_id, created_at desc);

create table if not exists public.confess_log (      -- 고백 30초 제한용. 문구는 저장하지 않아요 (R-21)
  from_id uuid not null references public.profiles(id) on delete cascade,
  to_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now()
);
create index if not exists confess_log_idx on public.confess_log (from_id, to_id, created_at desc);

alter table public.user_mutes enable row level security;
alter table public.user_reports enable row level security;
alter table public.confess_log enable row level security;
revoke all on public.user_mutes, public.user_reports, public.confess_log from anon, authenticated;
revoke all on sequence public.user_reports_id_seq from anon, authenticated;

-- ───────────────────────── 도우미 ─────────────────────────

-- sid가 지금 로그인한 사람 것인지 확인해요
create or replace function public.require_my_sid(p_sid text)
returns void
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if sid_user(p_sid) is distinct from auth.uid() then raise exception 'bad_sid'; end if;
end;
$$;

-- 서버만 보낼 수 있는 장면 채널(srv:<장면>)로 방송해요
create or replace function public.srv_send(p_scene text, p_event text, p_payload jsonb)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  perform realtime.send(p_payload, p_event, 'srv:' || p_scene, true);
end;
$$;

-- ───────────────────────── 채팅 (서버가 이름을 붙여 보내요) ─────────────────────────

drop function if exists public.post_chat(text, text);

create or replace function public.post_chat(p_scene text, p_body text, p_sid text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
  v_body text := btrim(coalesce(p_body, ''));
  v_nick text;
  v_id bigint;
begin
  perform require_my_sid(p_sid);
  if p_scene not in ('village', 'subway', 'street', 'cafe', 'cinema', 'tree') then raise exception 'bad_scene'; end if;
  if v_body = '' then raise exception 'empty_body'; end if;
  if char_length(v_body) > 40 then raise exception 'too_long'; end if;
  select nickname into v_nick from profiles where id = v_uid;
  if v_nick is null then raise exception 'no_profile'; end if;
  if (select count(*) from chat_messages where author_id = v_uid and created_at > now() - interval '10 seconds') >= 5 then
    raise exception 'too_fast';
  end if;
  insert into chat_messages (scene, author_id, author_nickname, body) values (p_scene, v_uid, v_nick, v_body) returning id into v_id;
  delete from chat_messages where id in (select id from chat_messages where created_at < now() - interval '24 hours' limit 200);
  perform srv_send(p_scene, 'chat', jsonb_build_object('id', v_id, 'sid', p_sid, 'nickname', v_nick, 'text', v_body));
  return json_build_object('id', v_id);
end;
$$;

-- 최근 채팅: 내가 안 보기 한 사람의 채팅은 빼요
create or replace function public.get_chat(p_scene text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
begin
  return coalesce((
    select json_agg(json_build_object('id', c.id, 'nickname', c.author_nickname, 'body', c.body, 'is_mine', c.author_id = v_uid) order by c.id)
    from (
      select * from chat_messages m
      where m.scene = p_scene and m.deleted_at is null and m.created_at > now() - interval '24 hours'
        and not exists (select 1 from user_mutes u where u.user_id = v_uid and u.muted_id = m.author_id)
      order by m.id desc
      limit 50
    ) c
  ), '[]'::json);
end;
$$;

-- ───────────────────────── 고백 · 대답 (서버가 보내요) ─────────────────────────

create or replace function public.send_confess(p_scene text, p_from_sid text, p_to_sid text, p_line text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
  v_to uuid := sid_user(p_to_sid);
  v_line text := btrim(coalesce(p_line, ''));
  v_from_nick text;
  v_to_nick text;
begin
  perform require_my_sid(p_from_sid);
  if p_scene not in ('village', 'subway', 'street', 'cafe', 'cinema', 'tree') then raise exception 'bad_scene'; end if;
  if v_to is null then raise exception 'not_found'; end if;
  if v_to = v_uid then raise exception 'self'; end if;
  if v_line = '' then raise exception 'empty_body'; end if;
  if char_length(v_line) > 30 then raise exception 'too_long'; end if;
  -- 같은 사람에게는 30초에 한 번 (D-17)
  if exists (select 1 from confess_log where from_id = v_uid and to_id = v_to and created_at > now() - interval '30 seconds') then
    raise exception 'too_soon';
  end if;
  insert into confess_log (from_id, to_id) values (v_uid, v_to);
  delete from confess_log where created_at < now() - interval '5 minutes';
  select nickname into v_from_nick from profiles where id = v_uid;
  select nickname into v_to_nick from profiles where id = v_to;
  perform srv_send(p_scene, 'confess', jsonb_build_object('from', p_from_sid, 'to', p_to_sid, 'line', v_line, 'from_nick', v_from_nick, 'to_nick', v_to_nick));
  return json_build_object('ok', true);
end;
$$;

create or replace function public.reply_confess(p_scene text, p_from_sid text, p_to_sid text, p_reply text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
  v_nick text;
begin
  perform require_my_sid(p_from_sid);
  if p_scene not in ('village', 'subway', 'street', 'cafe', 'cinema', 'tree') then raise exception 'bad_scene'; end if;
  if p_reply not in ('좋아요 ♥', '두근두근', '생각해 볼게요', '다음에요') then raise exception 'bad_reply'; end if;
  if sid_user(p_to_sid) is null then raise exception 'not_found'; end if;
  select nickname into v_nick from profiles where id = v_uid;
  perform srv_send(p_scene, 'confess_reply', jsonb_build_object('from', p_from_sid, 'to', p_to_sid, 'reply', p_reply, 'from_nick', v_nick));
  return json_build_object('ok', true);
end;
$$;

-- ───────────────────────── 안 보기 · 신고 ─────────────────────────

create or replace function public.mute_sid(p_sid text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
  v_target uuid := sid_user(p_sid);
begin
  if v_target is null then raise exception 'not_found'; end if;
  if v_target = v_uid then raise exception 'self'; end if;
  insert into user_mutes (user_id, muted_id) values (v_uid, v_target) on conflict do nothing;
  return json_build_object('ok', true, 'count', (select count(*) from user_mutes where user_id = v_uid));
end;
$$;

create or replace function public.unmute_all()
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
begin
  delete from user_mutes where user_id = v_uid;
  return json_build_object('ok', true, 'count', 0);
end;
$$;

-- 지금 같은 장면에 있는 sid 중 내가 안 보기 한 사람의 sid만 돌려줘요 (사용자 id는 보내지 않아요)
create or replace function public.muted_sids(p_sids text[])
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
begin
  return json_build_object(
    'sids', coalesce((
      select json_agg(s.sid)
      from sessions s
      where s.sid = any(coalesce(p_sids, '{}'))
        and exists (select 1 from user_mutes u where u.user_id = v_uid and u.muted_id = s.user_id)
    ), '[]'::json),
    'count', (select count(*) from user_mutes where user_id = v_uid)
  );
end;
$$;

-- 사람 신고: 하루에 같은 사람은 한 번만. 신고하면 그 사람을 안 보기도 해요
create or replace function public.report_sid(p_sid text, p_reason text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
  v_target uuid := sid_user(p_sid);
  v_nick text;
begin
  if v_target is null then raise exception 'not_found'; end if;
  if v_target = v_uid then raise exception 'self'; end if;
  if char_length(coalesce(p_reason, '')) > 100 then raise exception 'too_long'; end if;
  if not exists (
    select 1 from user_reports where reporter_id = v_uid and reported_id = v_target
      and (created_at at time zone 'Asia/Seoul')::date = kst_today()
  ) then
    select nickname into v_nick from profiles where id = v_target;
    insert into user_reports (reporter_id, reported_id, reported_nickname, reason)
    values (v_uid, v_target, v_nick, nullif(btrim(coalesce(p_reason, '')), ''));
  end if;
  insert into user_mutes (user_id, muted_id) values (v_uid, v_target) on conflict do nothing;
  return json_build_object('ok', true);
end;
$$;

-- 운영자: 최근 신고 (신고 당시 닉네임 · 사유 · 같은 사람이 받은 신고 수). 사용자 id는 보내지 않아요
create or replace function public.admin_user_reports(p_limit int default 50)
returns json
language plpgsql
security definer
set search_path = public
as $$
begin
  perform require_admin();
  return coalesce((
    select json_agg(json_build_object(
      'id', r.id,
      'nickname', r.reported_nickname,
      'reason', r.reason,
      'total', (select count(distinct x.reporter_id) from user_reports x where x.reported_id = r.reported_id)
    ) order by r.id desc)
    from (select * from user_reports order by id desc limit least(greatest(p_limit, 1), 200)) r
  ), '[]'::json);
end;
$$;

-- ───────────────────────── 출석 보상 ─────────────────────────

-- 오늘까지 며칠 연속으로 들어왔는지
create or replace function public.visit_streak(p_user uuid)
returns int
language sql
stable
security definer
set search_path = public
as $$
  with recursive s(day, n) as (
    select kst_today(), 1 where exists (select 1 from visits where user_id = p_user and day = kst_today())
    union all
    select s.day - 1, s.n + 1 from s
    where exists (select 1 from visits v where v.user_id = p_user and v.day = s.day - 1) and s.n < 365
  )
  select coalesce(max(n), 0) from s;
$$;

-- 내 정보 + 출석 보상: 하루 첫 접속이면 사랑 +1, 3일 연속 +2, 7일마다 +3 더 줘요
create or replace function public.get_me()
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
  v_row profiles;
  v_first boolean;
  v_streak int;
  v_gain int := 0;
begin
  select * into v_row from profiles where id = v_uid;
  if not found then
    return null;
  end if;

  insert into visits (user_id, day) values (v_uid, kst_today()) on conflict do nothing;
  get diagnostics v_first = row_count;
  v_streak := visit_streak(v_uid);
  if v_first then
    v_gain := 1 + case when v_streak = 3 then 2 else 0 end + case when v_streak > 0 and v_streak % 7 = 0 then 3 else 0 end;
    perform add_love(v_uid, v_gain, 'attend', kst_today()::text);
    select * into v_row from profiles where id = v_uid;
  end if;

  return json_build_object(
    'nickname', v_row.nickname,
    'color', v_row.color,
    'love', v_row.love,
    'level', level_of(v_row.love),
    'is_admin', v_row.is_admin,
    'unread_count', (
      select count(*) from replies r join letters l on l.id = r.letter_id
      where l.author_id = v_uid and l.deleted_at is null and r.deleted_at is null
        and r.created_at > l.author_seen_at
    ),
    'quests', (
      select coalesce(json_object_agg(q.quest_id, q.progress), '{}'::json)
      from quest_progress q where q.user_id = v_uid and q.day = kst_today()
    ),
    'latest_reply_from', (
      select r.author_nickname from replies r join letters l on l.id = r.letter_id
      where l.author_id = v_uid and l.deleted_at is null and r.deleted_at is null
        and r.created_at > l.author_seen_at
      order by r.created_at desc limit 1
    ),
    'streak', v_streak,
    -- 오늘 처음 들어왔을 때만 채워요 (화면에 "출석 +1" 알림)
    'attendance', case when v_first then json_build_object('gained', v_gain, 'streak', v_streak) else null end
  );
end;
$$;

-- ───────────────────────── 깨우기 ─────────────────────────

-- 무료 플랜은 7일 동안 요청이 없으면 일시정지돼요. GitHub Actions가 3일마다 불러서 깨워 둬요
create or replace function public.ping()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select 'ok:' || (select count(*) from profiles)::text;
$$;

-- ───────────────────────── 권한 ─────────────────────────

revoke execute on function public.require_my_sid(text), public.srv_send(text, text, jsonb), public.visit_streak(uuid)
  from public, anon, authenticated;

revoke execute on function
  public.post_chat(text, text, text), public.send_confess(text, text, text, text), public.reply_confess(text, text, text, text),
  public.mute_sid(text), public.unmute_all(), public.muted_sids(text[]), public.report_sid(text, text), public.admin_user_reports(int)
from public, anon;
grant execute on function
  public.post_chat(text, text, text), public.send_confess(text, text, text, text), public.reply_confess(text, text, text, text),
  public.mute_sid(text), public.unmute_all(), public.muted_sids(text[]), public.report_sid(text, text), public.admin_user_reports(int)
to authenticated;

revoke execute on function public.ping() from public;
grant execute on function public.ping() to anon, authenticated;

-- ───────────────────────── 실시간 정책: srv:<장면>은 모두 듣고, 서버만 보내요 ─────────────────────────

do $do$
begin
  if exists (select 1 from pg_tables where schemaname = 'realtime' and tablename = 'messages') then
    execute 'drop policy if exists "sarangbang private listen" on realtime.messages';
    execute $p$create policy "sarangbang private listen" on realtime.messages for select to authenticated
      using (public.can_join_private(realtime.topic()) or realtime.topic() ~ '^srv:(village|subway|street|cafe|cinema|tree)$')$p$;
    -- 보내기 정책("sarangbang private send")은 그대로 둬요. can_join_private가 srv:에 false라서 사람은 보낼 수 없어요
  end if;
end;
$do$;
