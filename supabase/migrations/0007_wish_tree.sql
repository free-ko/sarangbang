-- 사랑방 0007: 소원 트리. 모두가 함께 큰 트리를 키우고, 소원을 적은 장식을 걸어요. 0006 뒤에 실행해요.
-- 소원은 모든 사람이 볼 수 있어요. 이름은 편지처럼 쓴 순간의 닉네임만 남기고 글쓴이 id는 보내지 않아요 (R-02, R-04).

alter table public.love_logs drop constraint if exists love_logs_reason_check;
alter table public.love_logs add constraint love_logs_reason_check
  check (reason in ('letter', 'reply', 'liked', 'quest', 'promise', 'console', 'outing', 'wish'));

create table if not exists public.wishes (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  author_nickname text not null,
  body text not null check (char_length(body) between 1 and 60),
  color text not null check (color in ('#E8607A', '#6C8FD9', '#7DBB6A', '#F2B640', '#A77BD9')),
  report_count int not null default 0,
  hidden_by_reports boolean not null default false,
  deleted_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists wishes_created_idx on public.wishes (created_at);
create index if not exists wishes_author_idx on public.wishes (author_id, created_at desc);

create table if not exists public.wish_reports (
  reporter_id uuid references public.profiles(id) on delete cascade,
  wish_id uuid references public.wishes(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (reporter_id, wish_id)
);

alter table public.wishes enable row level security;
alter table public.wish_reports enable row level security;
revoke all on public.wishes, public.wish_reports from anon, authenticated;

create or replace function public.wish_view(w wishes, p_user uuid)
returns json
language sql
stable
security definer
set search_path = public
as $$
  select json_build_object(
    'id', w.id,
    'body', w.body,
    'author_nickname', w.author_nickname,
    'color', w.color,
    'is_mine', w.author_id = p_user,
    'reported', exists (select 1 from wish_reports r where r.wish_id = w.id and r.reporter_id = p_user)
  );
$$;

-- 트리에 걸린 소원 (먼저 건 것부터). 지운 소원 · 신고 3건으로 숨긴 소원은 빼요
create or replace function public.get_wishes()
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
begin
  return json_build_object(
    'wishes', coalesce((
      select json_agg(wish_view(w, v_uid) order by w.created_at)
      from (
        select * from wishes
        where deleted_at is null and not hidden_by_reports
        order by created_at desc
        limit 300
      ) w
    ), '[]'::json),
    'total', (select count(*) from wishes where deleted_at is null and not hidden_by_reports),
    'today_mine', (select count(*) from wishes where author_id = v_uid and (created_at at time zone 'Asia/Seoul')::date = kst_today())
  );
end;
$$;

-- 소원 걸기: 하루 3개까지, 처음 거는 소원마다 사랑 +1
create or replace function public.hang_wish(p_body text, p_color text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
  v_body text := btrim(coalesce(p_body, ''));
  v_nick text;
  v_before int;
  v_id uuid;
begin
  if v_body = '' then raise exception 'empty_body'; end if;
  if char_length(v_body) > 60 then raise exception 'too_long'; end if;
  if p_color not in ('#E8607A', '#6C8FD9', '#7DBB6A', '#F2B640', '#A77BD9') then raise exception 'bad_color'; end if;
  select nickname, love into v_nick, v_before from profiles where id = v_uid for update;
  if v_nick is null then raise exception 'no_profile'; end if;
  if (select count(*) from wishes where author_id = v_uid and (created_at at time zone 'Asia/Seoul')::date = kst_today()) >= 3 then
    raise exception 'daily_limit';
  end if;
  insert into wishes (author_id, author_nickname, body, color) values (v_uid, v_nick, v_body, p_color) returning id into v_id;
  perform add_love(v_uid, 1, 'wish', v_id::text);
  return (love_result(v_uid, v_before, null)::jsonb || jsonb_build_object('wish_id', v_id))::json;
end;
$$;

-- 신고: 서로 다른 사람 3명이 신고하면 모두에게서 숨겨요 (R-08과 같은 규칙)
create or replace function public.report_wish(p_wish_id uuid)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
  v_count int;
begin
  if not exists (select 1 from wishes where id = p_wish_id and deleted_at is null) then raise exception 'not_found'; end if;
  if exists (select 1 from wishes where id = p_wish_id and author_id = v_uid) then raise exception 'own_wish'; end if;
  insert into wish_reports (reporter_id, wish_id) values (v_uid, p_wish_id) on conflict do nothing;
  select count(*) into v_count from wish_reports where wish_id = p_wish_id;
  update wishes set report_count = v_count, hidden_by_reports = hidden_by_reports or v_count >= 3 where id = p_wish_id;
  return json_build_object('ok', true);
end;
$$;

create or replace function public.admin_delete_wish(p_wish_id uuid)
returns json
language plpgsql
security definer
set search_path = public
as $$
begin
  perform require_admin();
  update wishes set deleted_at = now() where id = p_wish_id and deleted_at is null;
  return json_build_object('ok', true);
end;
$$;

-- 운영자 통계: 접속 기록(visits, get_me를 부를 때 하루 한 줄)으로 DAU · WAU · MAU를 세요. 누가 들어왔는지는 보내지 않아요
create or replace function public.admin_stats()
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_today date := kst_today();
begin
  perform require_admin();
  return json_build_object(
    'dau', (select count(*) from visits where day = v_today),
    'wau', (select count(distinct user_id) from visits where day > v_today - 7),
    'mau', (select count(distinct user_id) from visits where day > v_today - 30),
    'total_users', (select count(*) from profiles),
    'new_today', (select count(*) from profiles where (created_at at time zone 'Asia/Seoul')::date = v_today),
    'letters_today', (select count(*) from letters where (created_at at time zone 'Asia/Seoul')::date = v_today),
    'replies_today', (select count(*) from replies where (created_at at time zone 'Asia/Seoul')::date = v_today),
    'wishes_total', (select count(*) from wishes where deleted_at is null and not hidden_by_reports),
    'daily', coalesce((
      select json_agg(json_build_object('day', d::date, 'users', (select count(*) from visits v where v.day = d::date)) order by d)
      from generate_series(v_today - 13, v_today, interval '1 day') d
    ), '[]'::json)
  );
end;
$$;
revoke execute on function public.admin_stats() from public, anon;
grant execute on function public.admin_stats() to authenticated;

revoke execute on function public.wish_view(public.wishes, uuid) from public, anon, authenticated;
revoke execute on function public.get_wishes(), public.hang_wish(text, text), public.report_wish(uuid), public.admin_delete_wish(uuid) from public, anon;
grant execute on function public.get_wishes(), public.hang_wish(text, text), public.report_wish(uuid), public.admin_delete_wish(uuid) to authenticated;
