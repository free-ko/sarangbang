-- 사랑방 0006: 카페에서 같이 음악 듣기. 0005 뒤에 실행해요.
-- 카페에 있는 사람은 모두 같은 곡을 같은 위치로 들어요. 영화관(cinema_state)과 같은 방식이에요.

create table if not exists public.cafe_music (       -- 카페는 하나라서 한 줄만 써요 (id = 1)
  id int primary key default 1 check (id = 1),
  video_id text check (video_id ~ '^[A-Za-z0-9_-]{11}$'),
  title text check (char_length(title) <= 60),       -- 주크박스 목록에서 고르면 "곡 · 가수", 링크면 null
  started_at timestamptz,
  paused_at timestamptz,
  changed_at timestamptz,
  updated_by uuid references public.profiles(id) on delete set null,  -- 화면에는 보내지 않아요
  updated_at timestamptz not null default now()
);
insert into public.cafe_music (id) values (1) on conflict (id) do nothing;
alter table public.cafe_music enable row level security;
revoke all on public.cafe_music from anon, authenticated;

create or replace function public.music_view()
returns json
language sql
stable
security definer
set search_path = public
as $$
  select json_build_object(
    'video_id', m.video_id,
    'title', m.title,
    'started_at', ms(m.started_at),
    'paused_at', ms(m.paused_at),
    'server_now', ms(now())
  )
  from cafe_music m where m.id = 1;
$$;

create or replace function public.get_music()
returns json
language plpgsql
security definer
set search_path = public
as $$
begin
  perform require_uid();
  return music_view();
end;
$$;

-- play_new · pause · resume · restart · seek. 곡 바꾸기는 카페 전체에서 10초에 한 번만 돼요
create or replace function public.set_music(p_action text, p_video_id text default null, p_title text default null, p_sec double precision default null)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
  m cafe_music;
begin
  select * into m from cafe_music where id = 1 for update;
  if p_action = 'play_new' then
    if p_video_id is null or p_video_id !~ '^[A-Za-z0-9_-]{11}$' then raise exception 'bad_video'; end if;
    if m.changed_at is not null and m.changed_at > now() - interval '10 seconds' then raise exception 'too_soon'; end if;
    update cafe_music
      set video_id = p_video_id, title = nullif(left(btrim(coalesce(p_title, '')), 60), ''),
          started_at = now(), paused_at = null, changed_at = now(), updated_by = v_uid, updated_at = now()
      where id = 1;
  elsif p_action in ('pause', 'resume', 'restart', 'seek') then
    if m.video_id is null then raise exception 'no_video'; end if;
    if p_action = 'pause' and m.paused_at is null then
      update cafe_music set paused_at = now(), updated_by = v_uid, updated_at = now() where id = 1;
    elsif p_action = 'resume' and m.paused_at is not null then
      update cafe_music set started_at = started_at + (now() - paused_at), paused_at = null, updated_by = v_uid, updated_at = now() where id = 1;
    elsif p_action = 'restart' then
      update cafe_music
        set started_at = now(), paused_at = case when paused_at is null then null else now() end, updated_by = v_uid, updated_at = now()
        where id = 1;
    elsif p_action = 'seek' then
      update cafe_music
        set started_at = coalesce(paused_at, now()) - make_interval(secs => greatest(0, coalesce(p_sec, 0))), updated_by = v_uid, updated_at = now()
        where id = 1;
    end if;
  else
    raise exception 'bad_action';
  end if;
  return music_view();
end;
$$;

revoke execute on function public.music_view() from public, anon, authenticated;
revoke execute on function public.get_music(), public.set_music(text, text, text, double precision) from public, anon;
grant execute on function public.get_music(), public.set_music(text, text, text, double precision) to authenticated;
