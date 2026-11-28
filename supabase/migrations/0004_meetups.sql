-- 사랑방 0004: 실시간 세션 · 카페 약속 · 영화관 · 같이 나가기 (PRD 10. 데이터와 API, T16~T24)
-- 0001 · 0002 · 0003 뒤에 실행해요. 여러 번 실행해도 괜찮아요.

-- ───────────────────────── 사랑 기록 사유 늘리기 ─────────────────────────

alter table public.love_logs drop constraint if exists love_logs_reason_check;
alter table public.love_logs add constraint love_logs_reason_check
  check (reason in ('letter', 'reply', 'liked', 'quest', 'promise', 'console', 'outing'));

-- ───────────────────────── 테이블 ─────────────────────────

-- 실시간 sid ↔ 사용자 연결. 서버만 알아요 (R-02)
create table if not exists public.sessions (
  sid text primary key check (sid ~ '^[A-Za-z0-9-]{8,64}$'),
  user_id uuid not null references public.profiles(id) on delete cascade,
  updated_at timestamptz not null default now()
);
create index if not exists sessions_user_idx on public.sessions (user_id);

create table if not exists public.cafe_promises (
  id uuid primary key default gen_random_uuid(),
  from_id uuid not null references public.profiles(id) on delete cascade,
  to_id uuid not null references public.profiles(id) on delete cascade,
  spot text not null check (spot in ('window', 'sofa', 'corner')),
  status text not null default 'pending'
    check (status in ('pending', 'accepted', 'declined', 'met', 'done', 'expired', 'cancelled')),
  answer_deadline timestamptz not null default now() + interval '30 seconds',
  deadline timestamptz,                          -- 수락 시각 + 2분
  from_seen boolean not null default false,      -- 대화를 마친 사랑(+3)을 화면에 보여 줬는지
  to_seen boolean not null default false,
  from_arrived boolean not null default false,   -- 약속 자리 85px 안에 와 있는지 (각자 화면이 알려요)
  to_arrived boolean not null default false,
  from_console boolean not null default false,   -- 식은 커피 사랑(+1)을 받았는지
  to_console boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.cafe_promises add column if not exists from_arrived boolean not null default false;
alter table public.cafe_promises add column if not exists to_arrived boolean not null default false;
create index if not exists cafe_promises_from_idx on public.cafe_promises (from_id, created_at desc);
create index if not exists cafe_promises_to_idx on public.cafe_promises (to_id, created_at desc);

create table if not exists public.promise_blocks (   -- "오늘 이 사람의 약속 신청 받지 않기"
  user_id uuid references public.profiles(id) on delete cascade,
  blocked_id uuid references public.profiles(id) on delete cascade,
  day date not null,
  primary key (user_id, blocked_id, day)
);

create table if not exists public.cinema_state (     -- 영화관은 하나라서 한 줄만 써요 (id = 1)
  id int primary key default 1 check (id = 1),
  video_id text check (video_id ~ '^[A-Za-z0-9_-]{11}$'),
  started_at timestamptz,
  paused_at timestamptz,                         -- 재생 중이면 null
  changed_at timestamptz,                        -- 영상을 마지막으로 바꾼 시각 (10초 제한)
  updated_by uuid references public.profiles(id) on delete set null,  -- 화면에는 보내지 않아요 (R-38)
  updated_at timestamptz not null default now()
);
insert into public.cinema_state (id) values (1) on conflict (id) do nothing;

create table if not exists public.outings (          -- 같이 나가기 (산책 · 영화)
  id uuid primary key default gen_random_uuid(),
  from_id uuid not null references public.profiles(id) on delete cascade,
  to_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('walk', 'movie')),
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined', 'done', 'expired')),
  answer_deadline timestamptz not null default now() + interval '30 seconds',
  ends_at timestamptz,                           -- 산책: 수락 시각 + 1분, 영화: null
  rewarded boolean not null default false,
  from_seen boolean not null default false,
  to_seen boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists outings_from_idx on public.outings (from_id, created_at desc);
create index if not exists outings_to_idx on public.outings (to_id, created_at desc);

alter table public.sessions enable row level security;
alter table public.cafe_promises enable row level security;
alter table public.promise_blocks enable row level security;
alter table public.cinema_state enable row level security;
alter table public.outings enable row level security;

revoke all on public.sessions, public.cafe_promises, public.promise_blocks, public.cinema_state, public.outings
  from anon, authenticated;

-- ───────────────────────── 내부 도우미 ─────────────────────────

-- 지금 접속 중인 sid의 사용자. 하루 넘게 갱신하지 않은 sid는 버려요
create or replace function public.sid_user(p_sid text)
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select user_id from sessions where sid = p_sid and updated_at > now() - interval '1 day';
$$;

-- 진행 중인 약속인지
create or replace function public.promise_active(p cafe_promises)
returns boolean
language sql
stable
set search_path = public
as $$
  select (p.status = 'pending' and p.answer_deadline > now())
      or (p.status = 'accepted' and p.deadline > now())
      or (p.status = 'met' and p.created_at > now() - interval '1 hour');
$$;

-- 진행 중인 같이 나가기인지
create or replace function public.outing_active(o outings)
returns boolean
language sql
stable
set search_path = public
as $$
  select (o.status = 'pending' and o.answer_deadline > now())
      or (o.status = 'accepted' and (
            (o.kind = 'walk' and o.ends_at + interval '10 seconds' > now())
         or (o.kind = 'movie' and o.created_at > now() - interval '3 hours')));
$$;

create or replace function public.ms(t timestamptz)
returns double precision
language sql
immutable
as $$
  select case when t is null then null else floor(extract(epoch from t) * 1000) end;
$$;

-- 영화관 상태. 영상을 올린 사람은 넣지 않아요 (R-38)
create or replace function public.cinema_view()
returns json
language sql
stable
security definer
set search_path = public
as $$
  select json_build_object(
    'video_id', c.video_id,
    'started_at', ms(c.started_at),
    'paused_at', ms(c.paused_at),
    'server_now', ms(now())
  )
  from cinema_state c where c.id = 1;
$$;

-- ───────────────────────── RPC: 세션 ─────────────────────────

-- 장면 채널에 들어갈 때 불러요. sid는 접속마다 새로 만든 무작위 값이에요
create or replace function public.register_session(p_sid text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
begin
  if p_sid is null or p_sid !~ '^[A-Za-z0-9-]{8,64}$' then raise exception 'bad_sid'; end if;
  insert into sessions (sid, user_id) values (p_sid, v_uid)
  on conflict (sid) do update set updated_at = now() where sessions.user_id = v_uid;
  if not found then raise exception 'bad_sid'; end if;
  delete from sessions where user_id = v_uid and updated_at < now() - interval '1 day';
  return json_build_object('ok', true);
end;
$$;

-- ───────────────────────── RPC: 카페 약속 ─────────────────────────

create or replace function public.request_promise(p_to_sid text, p_spot text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
  v_to uuid := sid_user(p_to_sid);
  v_id uuid;
begin
  if v_to is null then raise exception 'not_found'; end if;
  if v_to = v_uid then raise exception 'self'; end if;
  if p_spot not in ('window', 'sofa', 'corner') then raise exception 'bad_spot'; end if;
  -- "한 사람당 약속 1개"를 지키려고 두 사람을 각각 잠가요. 항상 같은 순서로 잠가서 서로 기다리다 멈추지 않아요
  perform pg_advisory_xact_lock(hashtext('meet:' || least(v_uid, v_to)::text));
  perform pg_advisory_xact_lock(hashtext('meet:' || greatest(v_uid, v_to)::text));
  if exists (
    select 1 from cafe_promises p
    where (p.from_id in (v_uid, v_to) or p.to_id in (v_uid, v_to)) and promise_active(p)
  ) then
    raise exception 'already_promised';
  end if;
  if exists (select 1 from promise_blocks where user_id = v_to and blocked_id = v_uid and day = kst_today()) then
    raise exception 'blocked';
  end if;
  insert into cafe_promises (from_id, to_id, spot) values (v_uid, v_to, p_spot) returning id into v_id;
  return json_build_object('promise_id', v_id);
end;
$$;

create or replace function public.answer_promise(p_promise_id uuid, p_accept boolean)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
  v cafe_promises;
begin
  select * into v from cafe_promises where id = p_promise_id and to_id = v_uid for update;
  if not found then raise exception 'not_found'; end if;
  if v.status <> 'pending' then raise exception 'expired'; end if;
  if v.answer_deadline < now() then
    -- 예외를 내면 이 update가 되돌려지므로, 저장하고 결과로 알려요
    update cafe_promises set status = 'expired' where id = v.id;
    return json_build_object('status', 'expired', 'deadline', null, 'server_now', ms(now()));
  end if;
  if p_accept then
    update cafe_promises set status = 'accepted', deadline = now() + interval '2 minutes' where id = v.id returning * into v;
  else
    update cafe_promises set status = 'declined' where id = v.id returning * into v;
  end if;
  return json_build_object('status', v.status, 'deadline', ms(v.deadline), 'server_now', ms(now()));
end;
$$;

-- 약속 상태 (신청한 쪽이 대답을 못 받았을 때 확인해요)
create or replace function public.get_promise(p_promise_id uuid)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
  v cafe_promises;
begin
  select * into v from cafe_promises where id = p_promise_id and v_uid in (from_id, to_id);
  if not found then raise exception 'not_found'; end if;
  return json_build_object(
    'status', case when v.status = 'pending' and v.answer_deadline < now() then 'expired' else v.status end,
    'spot', v.spot,
    'deadline', ms(v.deadline),
    'server_now', ms(now()),
    'i_requested', v.from_id = v_uid
  );
end;
$$;

-- 약속 자리에 들어오거나 나갈 때 각자 불러요
create or replace function public.arrive_promise(p_promise_id uuid, p_at boolean)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
  v cafe_promises;
begin
  select * into v from cafe_promises where id = p_promise_id and v_uid in (from_id, to_id) for update;
  if not found then raise exception 'not_found'; end if;
  if v.status = 'accepted' and v.deadline + interval '5 seconds' > now() then
    if v.from_id = v_uid then
      update cafe_promises set from_arrived = p_at where id = v.id;
    else
      update cafe_promises set to_arrived = p_at where id = v.id;
    end if;
  end if;
  return json_build_object('ok', true);
end;
$$;

-- 두 사람이 모두 약속 자리에 오면 불러요
create or replace function public.meet_promise(p_promise_id uuid)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
  v cafe_promises;
begin
  select * into v from cafe_promises where id = p_promise_id and v_uid in (from_id, to_id) for update;
  if not found then raise exception 'not_found'; end if;
  if v.status = 'accepted' then
    -- 화면 사이 시간 차이를 생각해서 5초까지 봐줘요
    if v.deadline + interval '5 seconds' < now() then raise exception 'expired'; end if;
    -- 두 사람 모두 자리에 왔다고 알려야 만날 수 있어요
    if not (v.from_arrived and v.to_arrived) then raise exception 'not_arrived'; end if;
    update cafe_promises set status = 'met' where id = v.id;
  elsif v.status not in ('met', 'done') then
    raise exception 'expired';
  end if;
  return json_build_object('status', 'met');
end;
$$;

-- 둘만의 자리에서 일어날 때 각자 불러요. 처음 부를 때 두 사람 모두 +3 (R-10)
create or replace function public.finish_promise(p_promise_id uuid, p_block_partner boolean)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
  v cafe_promises;
  v_partner uuid;
  v_gain int := 0;
  v_love int;
begin
  select * into v from cafe_promises where id = p_promise_id and v_uid in (from_id, to_id) for update;
  if not found then raise exception 'not_found'; end if;
  if v.status not in ('met', 'done') then raise exception 'not_met'; end if;
  v_partner := case when v.from_id = v_uid then v.to_id else v.from_id end;

  if v.status = 'met' then
    update cafe_promises set status = 'done' where id = v.id;
    perform add_love(v.from_id, 3, 'promise', v.id::text);
    perform add_love(v.to_id, 3, 'promise', v.id::text);
  end if;
  -- 사랑 효과는 사람마다 한 번만 보여 줘요
  if v.from_id = v_uid and not v.from_seen then
    update cafe_promises set from_seen = true where id = v.id;
    v_gain := 3;
  elsif v.to_id = v_uid and not v.to_seen then
    update cafe_promises set to_seen = true where id = v.id;
    v_gain := 3;
  end if;

  if p_block_partner then
    insert into promise_blocks (user_id, blocked_id, day) values (v_uid, v_partner, kst_today())
    on conflict do nothing;
  end if;

  select love into v_love from profiles where id = v_uid;
  return love_result(v_uid, v_love - v_gain, null);
end;
$$;

-- 2분이 지나면 두 사람 중 누구든 불러요
create or replace function public.expire_promise(p_promise_id uuid)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
  v cafe_promises;
begin
  select * into v from cafe_promises where id = p_promise_id and v_uid in (from_id, to_id) for update;
  if not found then raise exception 'not_found'; end if;
  -- meet_promise와 같이 마감 뒤 5초까지는 만날 수 있게 둬요
  if (v.status = 'accepted' and v.deadline + interval '5 seconds' <= now()) or (v.status = 'pending' and v.answer_deadline <= now()) then
    update cafe_promises set status = 'expired' where id = v.id returning * into v;
  end if;
  return json_build_object('status', v.status);
end;
$$;

-- 바람맞은 사람이 "식은 커피 마시기"를 누를 때. 약속 1개당 한 사람에게 한 번만 +1
create or replace function public.console_love(p_promise_id uuid)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
  v cafe_promises;
  v_before int;
begin
  select * into v from cafe_promises where id = p_promise_id and v_uid in (from_id, to_id) for update;
  if not found then raise exception 'not_found'; end if;
  if v.status = 'accepted' and v.deadline + interval '5 seconds' <= now() then
    update cafe_promises set status = 'expired' where id = v.id returning * into v;
  end if;
  if v.status <> 'expired' then raise exception 'not_expired'; end if;
  select love into v_before from profiles where id = v_uid for update;
  -- 자리에서 기다렸고 상대는 오지 않았을 때만 줘요 (PRD 8. 바람맞은 뒤 식은 커피)
  if not (case when v.from_id = v_uid then v.from_arrived and not v.to_arrived else v.to_arrived and not v.from_arrived end) then
    return love_result(v_uid, v_before, null);
  end if;
  if v.from_id = v_uid and not v.from_console then
    update cafe_promises set from_console = true where id = v.id;
    perform add_love(v_uid, 1, 'console', v.id::text);
  elsif v.to_id = v_uid and not v.to_console then
    update cafe_promises set to_console = true where id = v.id;
    perform add_love(v_uid, 1, 'console', v.id::text);
  end if;
  return love_result(v_uid, v_before, null);
end;
$$;

-- ───────────────────────── RPC: 영화관 ─────────────────────────

create or replace function public.get_cinema()
returns json
language plpgsql
security definer
set search_path = public
as $$
begin
  perform require_uid();
  return cinema_view();
end;
$$;

-- 누구나 재생 · 일시정지 · 처음부터 · 영상 바꾸기를 할 수 있어요 (D-21)
create or replace function public.set_cinema(p_action text, p_video_id text default null)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
  c cinema_state;
begin
  select * into c from cinema_state where id = 1 for update;
  if p_action = 'play_new' then
    if p_video_id is null or p_video_id !~ '^[A-Za-z0-9_-]{11}$' then raise exception 'bad_video'; end if;
    if c.changed_at is not null and c.changed_at > now() - interval '10 seconds' then raise exception 'too_soon'; end if;
    update cinema_state
      set video_id = p_video_id, started_at = now(), paused_at = null, changed_at = now(), updated_by = v_uid, updated_at = now()
      where id = 1;
  elsif p_action in ('pause', 'resume', 'restart') then
    if c.video_id is null then raise exception 'no_video'; end if;
    if p_action = 'pause' and c.paused_at is null then
      update cinema_state set paused_at = now(), updated_by = v_uid, updated_at = now() where id = 1;
    elsif p_action = 'resume' and c.paused_at is not null then
      update cinema_state
        set started_at = started_at + (now() - paused_at), paused_at = null, updated_by = v_uid, updated_at = now()
        where id = 1;
    elsif p_action = 'restart' then
      update cinema_state
        set started_at = now(), paused_at = case when paused_at is null then null else now() end,
            updated_by = v_uid, updated_at = now()
        where id = 1;
    end if;
  else
    raise exception 'bad_action';
  end if;
  return cinema_view();
end;
$$;

create or replace function public.admin_stop_cinema()
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_admin();
begin
  update cinema_state
    set video_id = null, started_at = null, paused_at = null, updated_by = v_uid, updated_at = now()
    where id = 1;
  return cinema_view();
end;
$$;

-- ───────────────────────── RPC: 같이 나가기 ─────────────────────────

create or replace function public.request_outing(p_to_sid text, p_kind text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
  v_to uuid := sid_user(p_to_sid);
  v_id uuid;
begin
  if v_to is null then raise exception 'not_found'; end if;
  if v_to = v_uid then raise exception 'self'; end if;
  if p_kind not in ('walk', 'movie') then raise exception 'bad_kind'; end if;
  perform pg_advisory_xact_lock(hashtext('out:' || least(v_uid, v_to)::text));
  perform pg_advisory_xact_lock(hashtext('out:' || greatest(v_uid, v_to)::text));
  if exists (
    select 1 from outings o
    where (o.from_id in (v_uid, v_to) or o.to_id in (v_uid, v_to)) and outing_active(o)
  ) then
    raise exception 'already_out';
  end if;
  if exists (
    select 1 from outings o
    where o.from_id = v_uid and o.to_id = v_to and o.created_at > now() - interval '30 seconds'
  ) then
    raise exception 'too_soon';
  end if;
  insert into outings (from_id, to_id, kind) values (v_uid, v_to, p_kind) returning id into v_id;
  return json_build_object('outing_id', v_id);
end;
$$;

create or replace function public.answer_outing(p_outing_id uuid, p_accept boolean)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
  v outings;
begin
  select * into v from outings where id = p_outing_id and to_id = v_uid for update;
  if not found then raise exception 'not_found'; end if;
  if v.status <> 'pending' then raise exception 'expired'; end if;
  if v.answer_deadline < now() then
    update outings set status = 'expired' where id = v.id;
    return json_build_object('status', 'expired', 'kind', v.kind, 'ends_at', null, 'server_now', ms(now()));
  end if;
  if p_accept then
    update outings
      set status = 'accepted', ends_at = case when kind = 'walk' then now() + interval '1 minute' end
      where id = v.id returning * into v;
  else
    update outings set status = 'declined' where id = v.id returning * into v;
  end if;
  return json_build_object('status', v.status, 'kind', v.kind, 'ends_at', ms(v.ends_at), 'server_now', ms(now()));
end;
$$;

create or replace function public.get_outing(p_outing_id uuid)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
  v outings;
begin
  select * into v from outings where id = p_outing_id and v_uid in (from_id, to_id);
  if not found then raise exception 'not_found'; end if;
  return json_build_object(
    'status', case when v.status = 'pending' and v.answer_deadline < now() then 'expired' else v.status end,
    'kind', v.kind,
    'ends_at', ms(v.ends_at),
    'server_now', ms(now()),
    'i_requested', v.from_id = v_uid
  );
end;
$$;

-- 산책하다 영화관에 들어가면 영화 보기로 바꿔요 (R-40)
create or replace function public.outing_to_movie(p_outing_id uuid)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
  v outings;
begin
  select * into v from outings where id = p_outing_id and v_uid in (from_id, to_id) for update;
  if not found then raise exception 'not_found'; end if;
  if v.status <> 'accepted' then raise exception 'not_active'; end if;
  if v.kind = 'walk' then
    update outings set kind = 'movie', ends_at = null where id = v.id;
  end if;
  return json_build_object('kind', 'movie');
end;
$$;

-- 끝날 때 각자 불러요. 처음 부를 때 두 사람 모두 산책 +3 · 영화 +5.
-- 산책을 1분 전에 끝내면(따라오는 사람이 방향키를 누름) 사랑은 없어요.
create or replace function public.finish_outing(p_outing_id uuid)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
  v outings;
  v_amount int;
  v_gain int := 0;
  v_love int;
begin
  select * into v from outings where id = p_outing_id and v_uid in (from_id, to_id) for update;
  if not found then raise exception 'not_found'; end if;
  if v.status not in ('accepted', 'done') then raise exception 'not_active'; end if;
  v_amount := case when v.kind = 'movie' then 5 else 3 end;

  if v.status = 'accepted' then
    if v.kind = 'movie' or v.ends_at - interval '3 seconds' <= now() then
      update outings set status = 'done', rewarded = true where id = v.id returning * into v;
      perform add_love(v.from_id, v_amount, 'outing', v.id::text);
      perform add_love(v.to_id, v_amount, 'outing', v.id::text);
    else
      update outings set status = 'done' where id = v.id returning * into v;
    end if;
  end if;

  if v.rewarded then
    if v.from_id = v_uid and not v.from_seen then
      update outings set from_seen = true where id = v.id;
      v_gain := v_amount;
    elsif v.to_id = v_uid and not v.to_seen then
      update outings set to_seen = true where id = v.id;
      v_gain := v_amount;
    end if;
  end if;

  select love into v_love from profiles where id = v_uid;
  return love_result(v_uid, v_love - v_gain, null);
end;
$$;

-- ───────────────────────── 권한 ─────────────────────────

revoke execute on function
  public.sid_user(text), public.promise_active(public.cafe_promises), public.outing_active(public.outings),
  public.ms(timestamptz), public.cinema_view()
from public, anon, authenticated;

revoke execute on function
  public.register_session(text),
  public.request_promise(text, text), public.answer_promise(uuid, boolean), public.get_promise(uuid),
  public.arrive_promise(uuid, boolean), public.meet_promise(uuid), public.finish_promise(uuid, boolean), public.expire_promise(uuid), public.console_love(uuid),
  public.get_cinema(), public.set_cinema(text, text), public.admin_stop_cinema(),
  public.request_outing(text, text), public.answer_outing(uuid, boolean), public.get_outing(uuid),
  public.outing_to_movie(uuid), public.finish_outing(uuid)
from public, anon;

grant execute on function
  public.register_session(text),
  public.request_promise(text, text), public.answer_promise(uuid, boolean), public.get_promise(uuid),
  public.arrive_promise(uuid, boolean), public.meet_promise(uuid), public.finish_promise(uuid, boolean), public.expire_promise(uuid), public.console_love(uuid),
  public.get_cinema(), public.set_cinema(text, text), public.admin_stop_cinema(),
  public.request_outing(text, text), public.answer_outing(uuid, boolean), public.get_outing(uuid),
  public.outing_to_movie(uuid), public.finish_outing(uuid)
to authenticated;

-- ───────────────────────── 비공개 실시간 채널 정책 (T21 · T24) ─────────────────────────
-- 둘만의 자리 room:<약속 id>, 같이 나가기 pair:<나가기 id> 채널은 그 두 사람만 듣고 보낼 수 있어요.
-- Supabase에만 realtime 스키마가 있어서, 없는 곳(로컬 테스트)에서는 건너뛰어요.

create or replace function public.can_join_private(p_topic text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select case
    when p_topic ~ '^room:[0-9a-f-]{36}$' then exists (
      select 1 from cafe_promises p
      where p.id = split_part(p_topic, ':', 2)::uuid
        and auth.uid() in (p.from_id, p.to_id)
        and p.status in ('accepted', 'met', 'done')
        and p.created_at > now() - interval '1 hour')
    when p_topic ~ '^pair:[0-9a-f-]{36}$' then exists (
      select 1 from outings o
      where o.id = split_part(p_topic, ':', 2)::uuid
        and auth.uid() in (o.from_id, o.to_id)
        and o.status in ('accepted', 'done')
        and o.created_at > now() - interval '3 hours')
    else false
  end;
$$;
revoke execute on function public.can_join_private(text) from public, anon;
grant execute on function public.can_join_private(text) to authenticated;

do $do$
begin
  if exists (select 1 from pg_namespace where nspname = 'realtime')
     and exists (select 1 from pg_tables where schemaname = 'realtime' and tablename = 'messages') then
    execute 'drop policy if exists "sarangbang private listen" on realtime.messages';
    execute 'drop policy if exists "sarangbang private send" on realtime.messages';
    execute $p$create policy "sarangbang private listen" on realtime.messages for select to authenticated
      using (public.can_join_private(realtime.topic()))$p$;
    execute $p$create policy "sarangbang private send" on realtime.messages for insert to authenticated
      with check (public.can_join_private(realtime.topic()))$p$;
  end if;
end;
$do$;
