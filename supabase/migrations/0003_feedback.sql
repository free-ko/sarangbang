-- T18: 의견 게시판 (US-20 · US-21, R-23 ~ R-26, D-15 · D-16)
-- 글쓴이는 "익명", 댓글은 글마다 익명1 · 익명2 …, 글쓴이 댓글은 "글쓴이", 운영자 댓글은 "운영자"로만 보여요.
-- 의견 게시판 활동에는 사랑 포인트를 주지 않아요 (R-25).

create table if not exists public.feedback_posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  category text not null check (category in ('건의','불편','칭찬','아이디어')),
  title text not null check (char_length(title) between 1 and 40),
  body text not null check (char_length(body) between 1 and 1000),
  status text not null default '접수' check (status in ('접수','검토 중','반영 예정','반영 완료','반영 안 함')),
  likes int not null default 0,
  comment_count int not null default 0,
  report_count int not null default 0,
  hidden_by_reports boolean not null default false,
  deleted_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists feedback_posts_created_idx on public.feedback_posts (created_at desc);

create table if not exists public.feedback_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.feedback_posts(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 300),
  is_admin boolean not null default false,       -- 운영자가 단 댓글
  deleted_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists feedback_comments_post_idx on public.feedback_comments (post_id, created_at);

create table if not exists public.feedback_anon (  -- 글마다 댓글 작성자 번호 (익명1, 익명2 …)
  post_id uuid references public.feedback_posts(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  no int not null,
  primary key (post_id, user_id),
  unique (post_id, no)
);

create table if not exists public.feedback_likes (
  post_id uuid references public.feedback_posts(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create table if not exists public.feedback_hides (
  user_id uuid references public.profiles(id) on delete cascade,
  post_id uuid references public.feedback_posts(id) on delete cascade,
  primary key (user_id, post_id)
);

create table if not exists public.feedback_reports (
  reporter_id uuid references public.profiles(id) on delete cascade,
  post_id uuid references public.feedback_posts(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (reporter_id, post_id)
);

alter table public.feedback_posts enable row level security;
alter table public.feedback_comments enable row level security;
alter table public.feedback_anon enable row level security;
alter table public.feedback_likes enable row level security;
alter table public.feedback_hides enable row level security;
alter table public.feedback_reports enable row level security;

revoke all on public.feedback_posts, public.feedback_comments, public.feedback_anon,
  public.feedback_likes, public.feedback_hides, public.feedback_reports
  from anon, authenticated;

-- ───────────────────────── 내부 도우미 ─────────────────────────

create or replace function public.feedback_visible(p feedback_posts, p_user uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select p.deleted_at is null
     and not p.hidden_by_reports
     and not exists (select 1 from feedback_hides h where h.user_id = p_user and h.post_id = p.id);
$$;

-- FeedbackView. 글쓴이 · 댓글 작성자 id는 절대 넣지 않아요.
create or replace function public.feedback_view(p feedback_posts, p_user uuid, p_with_comments boolean)
returns json
language sql
stable
security definer
set search_path = public
as $$
  select json_build_object(
    'id', p.id,
    'category', p.category,
    'title', p.title,
    'body', p.body,
    'status', p.status,
    'likes', p.likes,
    'comment_count', p.comment_count,
    'hot', p.likes >= 5,
    'is_mine', p.author_id = p_user,
    'liked', exists (select 1 from feedback_likes k where k.post_id = p.id and k.user_id = p_user),
    'comments', case when p_with_comments then (
      select coalesce(json_agg(json_build_object(
        'id', c.id,
        'body', c.body,
        'author_label', case
          when c.is_admin then '운영자'
          when c.author_id = p.author_id then '글쓴이'
          else '익명' || coalesce((select a.no from feedback_anon a where a.post_id = p.id and a.user_id = c.author_id), 0)
        end,
        'is_mine', c.author_id = p_user,
        'is_admin', c.is_admin
      ) order by c.created_at), '[]'::json)
      from feedback_comments c where c.post_id = p.id and c.deleted_at is null
    ) end
  );
$$;

-- ───────────────────────── RPC ─────────────────────────

-- 목록: tab 'all' · 'hot'(공감 5개 이상) · 종류. 최근 순
create or replace function public.get_feedback(p_tab text default 'all', p_limit int default 20, p_offset int default 0)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
begin
  if p_tab not in ('all', 'hot', '건의', '불편', '칭찬', '아이디어') then raise exception 'bad_tab'; end if;
  return (
    select coalesce(json_agg(feedback_view(p, v_uid, false) order by p.created_at desc), '[]'::json)
    from feedback_posts p
    where p.id in (
      select f.id from feedback_posts f
      where feedback_visible(f, v_uid)
        and (p_tab = 'all' or (p_tab = 'hot' and f.likes >= 5) or f.category = p_tab)
      order by f.created_at desc
      limit least(greatest(p_limit, 1), 50) offset greatest(p_offset, 0)
    )
  );
end;
$$;

create or replace function public.get_feedback_post(p_post_id uuid)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
  v_row feedback_posts;
begin
  select * into v_row from feedback_posts p where p.id = p_post_id and (feedback_visible(p, v_uid) or p.author_id = v_uid and p.deleted_at is null);
  if not found then raise exception 'not_found'; end if;
  return feedback_view(v_row, v_uid, true);
end;
$$;

-- 글쓰기. 오류: empty_title, empty_body, too_long, daily_limit(하루 10개)
create or replace function public.create_feedback(p_category text, p_title text, p_body text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
  v_title text := btrim(coalesce(p_title, ''));
  v_body text := btrim(coalesce(p_body, ''));
  v_id uuid;
begin
  if p_category not in ('건의','불편','칭찬','아이디어') then raise exception 'bad_category'; end if;
  if v_title = '' then raise exception 'empty_title'; end if;
  if v_body = '' then raise exception 'empty_body'; end if;
  if char_length(v_title) > 40 or char_length(v_body) > 1000 then raise exception 'too_long'; end if;
  if not exists (select 1 from profiles where id = v_uid) then raise exception 'no_profile'; end if;

  if (select count(*) from feedback_posts
      where author_id = v_uid and (created_at at time zone 'Asia/Seoul')::date = kst_today()) >= 10 then
    raise exception 'daily_limit';
  end if;

  insert into feedback_posts (author_id, category, title, body)
  values (v_uid, p_category, v_title, v_body)
  returning id into v_id;
  return json_build_object('post_id', v_id);
end;
$$;

-- 댓글: 처음 다는 댓글이면 다음 번호를 붙여요. 운영자면 is_admin = true
create or replace function public.comment_feedback(p_post_id uuid, p_body text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
  v_body text := btrim(coalesce(p_body, ''));
  v_post feedback_posts;
  v_admin boolean;
  v_id uuid;
begin
  select * into v_post from feedback_posts p where p.id = p_post_id and feedback_visible(p, v_uid) for update;
  if not found then raise exception 'not_found'; end if;
  if v_body = '' then raise exception 'empty_body'; end if;
  if char_length(v_body) > 300 then raise exception 'too_long'; end if;
  select is_admin into v_admin from profiles where id = v_uid;
  if v_admin is null then raise exception 'no_profile'; end if;

  -- 글쓴이 · 운영자가 아니면 익명 번호를 붙여요. 같은 사람은 같은 번호를 유지해요
  if v_post.author_id <> v_uid and not v_admin then
    insert into feedback_anon (post_id, user_id, no)
    select p_post_id, v_uid, coalesce(max(no), 0) + 1 from feedback_anon where post_id = p_post_id
    on conflict (post_id, user_id) do nothing;
  end if;

  insert into feedback_comments (post_id, author_id, body, is_admin)
  values (p_post_id, v_uid, v_body, v_admin)
  returning id into v_id;
  update feedback_posts set comment_count = comment_count + 1 where id = p_post_id;

  return feedback_view((select p from feedback_posts p where p.id = p_post_id), v_uid, true);
end;
$$;

create or replace function public.like_feedback(p_post_id uuid)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
  v_post feedback_posts;
  v_inserted int;
begin
  select * into v_post from feedback_posts p where p.id = p_post_id and feedback_visible(p, v_uid);
  if not found then raise exception 'not_found'; end if;
  if v_post.author_id = v_uid then raise exception 'own_post'; end if;
  insert into feedback_likes (post_id, user_id) values (p_post_id, v_uid) on conflict do nothing;
  get diagnostics v_inserted = row_count;
  if v_inserted > 0 then
    update feedback_posts set likes = likes + 1 where id = p_post_id returning * into v_post;
  end if;
  return json_build_object('likes', v_post.likes, 'hot', v_post.likes >= 5);
end;
$$;

create or replace function public.hide_feedback(p_post_id uuid)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
begin
  insert into feedback_hides (user_id, post_id) values (v_uid, p_post_id) on conflict do nothing;
  return json_build_object('ok', true);
end;
$$;

create or replace function public.unhide_feedback_all()
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
begin
  delete from feedback_hides where user_id = v_uid;
  return json_build_object('ok', true);
end;
$$;

create or replace function public.report_feedback(p_post_id uuid)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
  v_post feedback_posts;
  v_inserted int;
begin
  select * into v_post from feedback_posts where id = p_post_id and deleted_at is null;
  if not found then raise exception 'not_found'; end if;
  if v_post.author_id = v_uid then raise exception 'own_post'; end if;
  insert into feedback_reports (reporter_id, post_id) values (v_uid, p_post_id) on conflict do nothing;
  get diagnostics v_inserted = row_count;
  if v_inserted > 0 then
    update feedback_posts
    set report_count = report_count + 1,
        hidden_by_reports = (report_count + 1) >= 3
    where id = p_post_id;
  end if;
  insert into feedback_hides (user_id, post_id) values (v_uid, p_post_id) on conflict do nothing;
  return json_build_object('ok', true);
end;
$$;

-- 운영자: 상태 바꾸기. 오류: not_admin, bad_status
create or replace function public.admin_set_feedback_status(p_post_id uuid, p_status text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_admin();
begin
  if p_status not in ('접수','검토 중','반영 예정','반영 완료','반영 안 함') then raise exception 'bad_status'; end if;
  update feedback_posts set status = p_status where id = p_post_id and deleted_at is null;
  if not found then raise exception 'not_found'; end if;
  return json_build_object('ok', true, 'status', p_status);
end;
$$;

create or replace function public.admin_delete_feedback(p_id uuid)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_admin();
begin
  update feedback_posts set deleted_at = coalesce(deleted_at, now()) where id = p_id;
  return json_build_object('ok', true);
end;
$$;

create or replace function public.admin_delete_feedback_comment(p_id uuid)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_admin();
  v_post uuid;
begin
  update feedback_comments set deleted_at = now() where id = p_id and deleted_at is null returning post_id into v_post;
  if v_post is not null then
    update feedback_posts set comment_count = greatest(comment_count - 1, 0) where id = v_post;
  end if;
  return json_build_object('ok', true);
end;
$$;

-- ───────────────────────── 실행 권한 ─────────────────────────

revoke execute on function
  public.feedback_visible(feedback_posts, uuid), public.feedback_view(feedback_posts, uuid, boolean)
from public, anon, authenticated;

revoke execute on function
  public.get_feedback(text, int, int), public.get_feedback_post(uuid), public.create_feedback(text, text, text),
  public.comment_feedback(uuid, text), public.like_feedback(uuid), public.hide_feedback(uuid),
  public.unhide_feedback_all(), public.report_feedback(uuid),
  public.admin_set_feedback_status(uuid, text), public.admin_delete_feedback(uuid), public.admin_delete_feedback_comment(uuid)
from public, anon;

grant execute on function
  public.get_feedback(text, int, int), public.get_feedback_post(uuid), public.create_feedback(text, text, text),
  public.comment_feedback(uuid, text), public.like_feedback(uuid), public.hide_feedback(uuid),
  public.unhide_feedback_all(), public.report_feedback(uuid),
  public.admin_set_feedback_status(uuid, text), public.admin_delete_feedback(uuid), public.admin_delete_feedback_comment(uuid)
to authenticated;
