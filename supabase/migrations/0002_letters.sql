-- T5: 편지 · 답장 · 공감 · 숨기기 · 신고 · 사랑 기록 · 오늘의 퀘스트
-- PRD 10. 데이터와 API. 모든 접근은 security definer RPC로만 하고, 글쓴이 id는 절대 반환하지 않는다 (R-02).
-- 의견 게시판(T18) · 카페 약속(T20) · 영화관(T23) · 같이 나가기(T24) 테이블은 각 작업의 마이그레이션에서 추가한다.

-- ───────────────────────── 테이블 ─────────────────────────

create table if not exists public.letters (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  author_nickname text not null,                 -- 쓴 순간의 닉네임 (R-04)
  category text not null check (category in ('짝사랑','썸','연애 중','이별','가족 · 친구','기타')),
  body text not null check (char_length(body) between 1 and 500),
  hearts int not null default 0,
  reply_count int not null default 0,
  report_count int not null default 0,
  hidden_by_reports boolean not null default false,
  author_seen_at timestamptz not null default now(), -- 편지함을 마지막으로 연 시각 (새 답장 개수 계산)
  deleted_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists letters_author_idx on public.letters (author_id, created_at desc);
create index if not exists letters_created_idx on public.letters (created_at desc);

create table if not exists public.replies (
  id uuid primary key default gen_random_uuid(),
  letter_id uuid not null references public.letters(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  author_nickname text not null,
  body text not null check (char_length(body) between 1 and 200),
  deleted_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists replies_letter_idx on public.replies (letter_id, created_at);
create index if not exists replies_author_idx on public.replies (author_id, created_at desc);

create table if not exists public.likes (
  letter_id uuid references public.letters(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (letter_id, user_id)
);

create table if not exists public.hides (
  user_id uuid references public.profiles(id) on delete cascade,
  letter_id uuid references public.letters(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, letter_id)
);

create table if not exists public.reports (
  reporter_id uuid references public.profiles(id) on delete cascade,
  letter_id uuid references public.letters(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (reporter_id, letter_id)
);

create table if not exists public.love_logs (
  id bigserial primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  amount int not null,
  reason text not null check (reason in ('letter','reply','liked','quest')),
  ref_id text,
  created_at timestamptz not null default now()
);

create table if not exists public.quest_progress (
  user_id uuid references public.profiles(id) on delete cascade,
  day date not null,                              -- 한국 시간 날짜
  quest_id text not null check (quest_id in ('send','reply','heart','song','fortune')),
  progress int not null default 0,
  rewarded boolean not null default false,
  primary key (user_id, day, quest_id)
);

alter table public.letters enable row level security;
alter table public.replies enable row level security;
alter table public.likes enable row level security;
alter table public.hides enable row level security;
alter table public.reports enable row level security;
alter table public.love_logs enable row level security;
alter table public.quest_progress enable row level security;

revoke all on public.letters, public.replies, public.likes, public.hides, public.reports, public.love_logs, public.quest_progress
  from anon, authenticated;
revoke all on sequence public.love_logs_id_seq from anon, authenticated;

-- ───────────────────────── 내부 도우미 (클라이언트가 부를 수 없음) ─────────────────────────

create or replace function public.kst_today()
returns date
language sql
stable
set search_path = public
as $$
  select (now() at time zone 'Asia/Seoul')::date;
$$;

create or replace function public.require_uid()
returns uuid
language plpgsql
stable
set search_path = public
as $$
declare
  v uuid := auth.uid();
begin
  if v is null then
    raise exception 'not_signed_in';
  end if;
  return v;
end;
$$;

create or replace function public.require_admin()
returns uuid
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v uuid := require_uid();
begin
  if not exists (select 1 from profiles where id = v and is_admin) then
    raise exception 'not_admin';
  end if;
  return v;
end;
$$;

-- 사랑을 주고 기록을 남겨요
create or replace function public.add_love(p_user uuid, p_amount int, p_reason text, p_ref text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update profiles set love = love + p_amount where id = p_user;
  insert into love_logs (user_id, amount, reason, ref_id) values (p_user, p_amount, p_reason, p_ref);
end;
$$;

-- 오늘의 퀘스트 진행. 목표에 처음 닿으면 보너스를 주고 퀘스트 id를 돌려줘요 (PRD 8. 오늘의 퀘스트)
create or replace function public.bump_quest(p_user uuid, p_quest text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_goal int;
  v_bonus int;
  v_row quest_progress;
begin
  select goal, bonus into v_goal, v_bonus
  from (values ('send', 1, 2), ('reply', 2, 3), ('heart', 3, 1), ('song', 1, 1), ('fortune', 1, 1)) as q(id, goal, bonus)
  where q.id = p_quest;
  if v_goal is null then
    raise exception 'bad_quest';
  end if;

  insert into quest_progress (user_id, day, quest_id, progress)
  values (p_user, kst_today(), p_quest, 1)
  on conflict (user_id, day, quest_id) do update
    set progress = least(quest_progress.progress + 1, v_goal)
  returning * into v_row;

  if v_row.progress >= v_goal and not v_row.rewarded then
    update quest_progress set rewarded = true
    where user_id = p_user and day = v_row.day and quest_id = p_quest;
    perform add_love(p_user, v_bonus, 'quest', p_quest);
    return p_quest;
  end if;
  return null;
end;
$$;

-- 공통 반환값 LoveResult
create or replace function public.love_result(p_user uuid, p_before int, p_quest_done text)
returns json
language sql
stable
security definer
set search_path = public
as $$
  select json_build_object(
    'love_gained', p.love - p_before,
    'love_total', p.love,
    'level', level_of(p.love),
    'leveled_up', level_of(p.love) > level_of(p_before),
    'quest_done', p_quest_done
  )
  from profiles p where p.id = p_user;
$$;

-- 내가 볼 수 있는 편지인지 (지운 글 · 신고 숨김 글 · 내가 숨긴 글 제외)
create or replace function public.letter_visible(l letters, p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select l.deleted_at is null
     and not l.hidden_by_reports
     and not exists (select 1 from hides h where h.user_id = p_user and h.letter_id = l.id);
$$;

-- 편지 반환 모양 LetterView. 글쓴이 id는 절대 넣지 않아요.
create or replace function public.letter_view(l letters, p_user uuid, p_with_replies boolean)
returns json
language sql
stable
security definer
set search_path = public
as $$
  select json_build_object(
    'id', l.id,
    'category', l.category,
    'body', l.body,
    'author_nickname', l.author_nickname,
    'hearts', l.hearts,
    'reply_count', l.reply_count,
    'is_mine', l.author_id = p_user,
    'liked', exists (select 1 from likes k where k.letter_id = l.id and k.user_id = p_user),
    'replies', case when p_with_replies then (
      select coalesce(json_agg(json_build_object(
        'id', r.id,
        'body', r.body,
        'author_nickname', r.author_nickname,
        'is_mine', r.author_id = p_user
      ) order by r.created_at), '[]'::json)
      from replies r where r.letter_id = l.id and r.deleted_at is null
    ) end
  );
$$;

-- ───────────────────────── RPC ─────────────────────────

-- 편지 보내기: +3, 퀘스트 send. 오류: empty_body, too_long, daily_limit
create or replace function public.send_letter(p_category text, p_body text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
  v_body text := btrim(coalesce(p_body, ''));
  v_before int;
  v_nick text;
  v_id uuid;
  v_quest text;
begin
  if v_body = '' then raise exception 'empty_body'; end if;
  if char_length(v_body) > 500 then raise exception 'too_long'; end if;
  if p_category not in ('짝사랑','썸','연애 중','이별','가족 · 친구','기타') then raise exception 'bad_category'; end if;

  select love, nickname into v_before, v_nick from profiles where id = v_uid for update;
  if not found then raise exception 'no_profile'; end if;

  if (select count(*) from letters
      where author_id = v_uid and (created_at at time zone 'Asia/Seoul')::date = kst_today()) >= 10 then
    raise exception 'daily_limit';
  end if;

  insert into letters (author_id, author_nickname, category, body)
  values (v_uid, v_nick, p_category, v_body)
  returning id into v_id;

  perform add_love(v_uid, 3, 'letter', v_id::text);
  v_quest := bump_quest(v_uid, 'send');

  return (love_result(v_uid, v_before, v_quest)::jsonb || jsonb_build_object('letter_id', v_id))::json;
end;
$$;

-- 유리병 줍기: 내 글 · 지운 글 · 숨긴 글 · 신고 숨김 글 제외. 없으면 null
create or replace function public.get_random_letter(p_exclude_id uuid default null)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
  v_row letters;
begin
  select * into v_row from letters l
  where l.author_id <> v_uid
    and letter_visible(l, v_uid)
    and (p_exclude_id is null or l.id <> p_exclude_id)
  order by random()
  limit 1;
  if not found then return null; end if;
  return letter_view(v_row, v_uid, true);
end;
$$;

create or replace function public.get_letter(p_letter_id uuid)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
  v_row letters;
begin
  select * into v_row from letters l where l.id = p_letter_id and (letter_visible(l, v_uid) or l.author_id = v_uid and l.deleted_at is null);
  if not found then raise exception 'not_found'; end if;
  return letter_view(v_row, v_uid, true);
end;
$$;

-- 게시판: sort 'hearts' · 'new' · 'need'(답장 적은 순 → 최근 순)
create or replace function public.get_feed(p_category text default null, p_sort text default 'new', p_limit int default 30, p_offset int default 0)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
begin
  if p_sort not in ('hearts', 'new', 'need') then raise exception 'bad_sort'; end if;
  return (
    select coalesce(json_agg(letter_view(l, v_uid, false) order by
      case when p_sort = 'hearts' then l.hearts end desc,
      case when p_sort = 'need' then l.reply_count end asc,
      l.created_at desc), '[]'::json)
    from letters l
    where l.id in (
      select f.id from letters f
      where letter_visible(f, v_uid)
        and (p_category is null or f.category = p_category)
      order by
        case when p_sort = 'hearts' then f.hearts end desc,
        case when p_sort = 'need' then f.reply_count end asc,
        f.created_at desc
      limit least(greatest(p_limit, 1), 50) offset greatest(p_offset, 0)
    )
  );
end;
$$;

-- 답장: +5, 퀘스트 reply. 오류: own_letter, empty_body, too_long, daily_limit, not_found
create or replace function public.send_reply(p_letter_id uuid, p_body text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
  v_body text := btrim(coalesce(p_body, ''));
  v_letter letters;
  v_before int;
  v_nick text;
  v_id uuid;
  v_quest text;
begin
  select * into v_letter from letters l where l.id = p_letter_id and letter_visible(l, v_uid);
  if not found then raise exception 'not_found'; end if;
  if v_letter.author_id = v_uid then raise exception 'own_letter'; end if;
  if v_body = '' then raise exception 'empty_body'; end if;
  if char_length(v_body) > 200 then raise exception 'too_long'; end if;

  select love, nickname into v_before, v_nick from profiles where id = v_uid for update;
  if not found then raise exception 'no_profile'; end if;

  if (select count(*) from replies
      where author_id = v_uid and (created_at at time zone 'Asia/Seoul')::date = kst_today()) >= 30 then
    raise exception 'daily_limit';
  end if;

  insert into replies (letter_id, author_id, author_nickname, body)
  values (p_letter_id, v_uid, v_nick, v_body)
  returning id into v_id;
  update letters set reply_count = reply_count + 1 where id = p_letter_id;

  perform add_love(v_uid, 5, 'reply', v_id::text);
  v_quest := bump_quest(v_uid, 'reply');

  return (love_result(v_uid, v_before, v_quest)::jsonb || jsonb_build_object('reply_id', v_id))::json;
end;
$$;

-- 공감: 글쓴이 +1, 내 퀘스트 heart. 이미 눌렀으면 그대로 반환. 오류: own_letter
create or replace function public.like_letter(p_letter_id uuid)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
  v_letter letters;
  v_before int;
  v_quest text;
  v_inserted int;
begin
  select * into v_letter from letters l where l.id = p_letter_id and letter_visible(l, v_uid);
  if not found then raise exception 'not_found'; end if;
  if v_letter.author_id = v_uid then raise exception 'own_letter'; end if;

  select love into v_before from profiles where id = v_uid for update;

  insert into likes (letter_id, user_id) values (p_letter_id, v_uid) on conflict do nothing;
  get diagnostics v_inserted = row_count;

  if v_inserted > 0 then
    update letters set hearts = hearts + 1 where id = p_letter_id returning * into v_letter;
    perform add_love(v_letter.author_id, 1, 'liked', p_letter_id::text);
    v_quest := bump_quest(v_uid, 'heart');
  end if;

  return (love_result(v_uid, v_before, v_quest)::jsonb || jsonb_build_object('hearts', v_letter.hearts))::json;
end;
$$;

create or replace function public.hide_letter(p_letter_id uuid)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
begin
  insert into hides (user_id, letter_id) values (v_uid, p_letter_id) on conflict do nothing;
  return json_build_object('ok', true);
end;
$$;

create or replace function public.unhide_all()
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
begin
  delete from hides where user_id = v_uid;
  return json_build_object('ok', true);
end;
$$;

-- 신고: 서로 다른 사람 3건이 되면 모두에게서 숨겨요 (R-08). 이미 신고했으면 그대로 반환
create or replace function public.report_letter(p_letter_id uuid)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
  v_letter letters;
  v_inserted int;
begin
  select * into v_letter from letters where id = p_letter_id and deleted_at is null;
  if not found then raise exception 'not_found'; end if;
  if v_letter.author_id = v_uid then raise exception 'own_letter'; end if;

  insert into reports (reporter_id, letter_id) values (v_uid, p_letter_id) on conflict do nothing;
  get diagnostics v_inserted = row_count;
  if v_inserted > 0 then
    update letters
    set report_count = report_count + 1,
        hidden_by_reports = (report_count + 1) >= 3
    where id = p_letter_id;
  end if;
  -- 신고한 글은 내 화면에서도 바로 숨겨요
  insert into hides (user_id, letter_id) values (v_uid, p_letter_id) on conflict do nothing;
  return json_build_object('ok', true);
end;
$$;

-- 내 편지함: 내 편지 + 답장. 부르면 새 답장을 읽은 것으로 쳐요
create or replace function public.get_my_letters()
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
  v_result json;
begin
  select coalesce(json_agg(
           (letter_view(l, v_uid, true)::jsonb || jsonb_build_object(
             'new_replies', (select count(*) from replies r
                             where r.letter_id = l.id and r.deleted_at is null and r.created_at > l.author_seen_at)
           )) order by l.created_at desc), '[]'::json)
  into v_result
  from letters l
  where l.author_id = v_uid and l.deleted_at is null;

  update letters set author_seen_at = now() where author_id = v_uid and deleted_at is null;
  return v_result;
end;
$$;

-- 노래 · 운세 퀘스트: 하루 한 번만 보너스
create or replace function public.record_quest(p_quest_id text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
  v_before int;
  v_quest text;
begin
  if p_quest_id not in ('song', 'fortune') then raise exception 'bad_quest'; end if;
  select love into v_before from profiles where id = v_uid for update;
  v_quest := bump_quest(v_uid, p_quest_id);
  return love_result(v_uid, v_before, v_quest);
end;
$$;

-- 내 정보: unread_count(새 답장 수) · quests(오늘 진행도)를 더해요. 오늘 visits 기록을 남겨요.
create or replace function public.get_me()
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
  v_row profiles;
begin
  select * into v_row from profiles where id = v_uid;
  if not found then
    return null;
  end if;

  insert into visits (user_id, day) values (v_uid, kst_today()) on conflict do nothing;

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
    -- 가장 최근에 온 새 답장의 닉네임 ("○○님이 내 편지에 답장했어요" 알림용, US-05)
    'latest_reply_from', (
      select r.author_nickname from replies r join letters l on l.id = r.letter_id
      where l.author_id = v_uid and l.deleted_at is null and r.deleted_at is null
        and r.created_at > l.author_seen_at
      order by r.created_at desc limit 1
    )
  );
end;
$$;

-- 운영자: 편지 · 답장 목록 + 신고 수. 글쓴이 정보는 없어요 (R-05)
create or replace function public.admin_list(p_limit int default 50, p_offset int default 0)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_admin();
begin
  return (
    select coalesce(json_agg(json_build_object(
      'id', l.id,
      'category', l.category,
      'body', l.body,
      'author_nickname', l.author_nickname,
      'hearts', l.hearts,
      'report_count', l.report_count,
      'hidden_by_reports', l.hidden_by_reports,
      'deleted', l.deleted_at is not null,
      'replies', (
        select coalesce(json_agg(json_build_object(
          'id', r.id, 'body', r.body, 'author_nickname', r.author_nickname, 'deleted', r.deleted_at is not null
        ) order by r.created_at), '[]'::json)
        from replies r where r.letter_id = l.id
      )
    ) order by l.report_count desc, l.created_at desc), '[]'::json)
    from (
      select * from letters
      order by report_count desc, created_at desc
      limit least(greatest(p_limit, 1), 100) offset greatest(p_offset, 0)
    ) l
  );
end;
$$;

create or replace function public.admin_delete_letter(p_id uuid)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_admin();
begin
  update letters set deleted_at = coalesce(deleted_at, now()) where id = p_id;
  return json_build_object('ok', true);
end;
$$;

create or replace function public.admin_delete_reply(p_id uuid)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_admin();
  v_letter uuid;
begin
  update replies set deleted_at = now() where id = p_id and deleted_at is null returning letter_id into v_letter;
  if v_letter is not null then
    update letters set reply_count = greatest(reply_count - 1, 0) where id = v_letter;
  end if;
  return json_build_object('ok', true);
end;
$$;

-- ───────────────────────── 실행 권한 ─────────────────────────
-- 도우미는 아무도 직접 부를 수 없고, RPC는 로그인한 사람만 불러요.

revoke execute on function
  public.kst_today(), public.require_uid(), public.require_admin(),
  public.add_love(uuid, int, text, text), public.bump_quest(uuid, text),
  public.love_result(uuid, int, text), public.letter_visible(letters, uuid), public.letter_view(letters, uuid, boolean),
  public.level_of(int), public.is_valid_nickname(text)
from public, anon, authenticated;

revoke execute on function
  public.send_letter(text, text), public.get_random_letter(uuid), public.get_letter(uuid),
  public.get_feed(text, text, int, int), public.send_reply(uuid, text), public.like_letter(uuid),
  public.hide_letter(uuid), public.unhide_all(), public.report_letter(uuid), public.get_my_letters(),
  public.record_quest(text), public.get_me(),
  public.admin_list(int, int), public.admin_delete_letter(uuid), public.admin_delete_reply(uuid)
from public, anon;

grant execute on function
  public.send_letter(text, text), public.get_random_letter(uuid), public.get_letter(uuid),
  public.get_feed(text, text, int, int), public.send_reply(uuid, text), public.like_letter(uuid),
  public.hide_letter(uuid), public.unhide_all(), public.report_letter(uuid), public.get_my_letters(),
  public.record_quest(text), public.get_me(),
  public.admin_list(int, int), public.admin_delete_letter(uuid), public.admin_delete_reply(uuid)
to authenticated;
