-- 사랑방 0008: 채팅 기록 (D-07 변경: 저장하지 않음 → 장면별 최근 채팅을 24시간만 보관). 0007 뒤에 실행해요.
-- 새로고침하거나 늦게 들어온 사람도 그 장면의 최근 대화를 볼 수 있어요.
-- 이름은 쓴 순간의 닉네임만 남기고 글쓴이 id · 시각은 보내지 않아요 (R-02, R-03, R-04).

create table if not exists public.chat_messages (
  id bigserial primary key,
  scene text not null check (scene in ('village', 'subway', 'street', 'cafe', 'cinema', 'tree')),
  author_id uuid not null references public.profiles(id) on delete cascade,
  author_nickname text not null,
  body text not null check (char_length(body) between 1 and 40),
  deleted_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists chat_messages_scene_idx on public.chat_messages (scene, created_at desc);
create index if not exists chat_messages_author_idx on public.chat_messages (author_id, created_at desc);
create index if not exists chat_messages_created_idx on public.chat_messages (created_at);

alter table public.chat_messages enable row level security;
revoke all on public.chat_messages from anon, authenticated;
revoke all on sequence public.chat_messages_id_seq from anon, authenticated;

-- 채팅 남기기. 실시간 전달은 지금처럼 채널로 하고, 기록만 여기에 남겨요
create or replace function public.post_chat(p_scene text, p_body text)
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
  if p_scene not in ('village', 'subway', 'street', 'cafe', 'cinema', 'tree') then raise exception 'bad_scene'; end if;
  if v_body = '' then raise exception 'empty_body'; end if;
  if char_length(v_body) > 40 then raise exception 'too_long'; end if;
  select nickname into v_nick from profiles where id = v_uid;
  if v_nick is null then raise exception 'no_profile'; end if;
  -- 도배 방지: 10초에 5줄까지
  if (select count(*) from chat_messages where author_id = v_uid and created_at > now() - interval '10 seconds') >= 5 then
    raise exception 'too_fast';
  end if;
  insert into chat_messages (scene, author_id, author_nickname, body) values (p_scene, v_uid, v_nick, v_body) returning id into v_id;
  -- 24시간이 지난 기록은 지워요 (따로 예약 작업 없이, 쓸 때마다 조금씩)
  delete from chat_messages where id in (select id from chat_messages where created_at < now() - interval '24 hours' limit 200);
  return json_build_object('id', v_id);
end;
$$;

-- 장면의 최근 채팅 50줄 (24시간 안, 오래된 것부터)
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
      select * from chat_messages
      where scene = p_scene and deleted_at is null and created_at > now() - interval '24 hours'
      order by id desc
      limit 50
    ) c
  ), '[]'::json);
end;
$$;

-- 운영자: 최근 채팅 보기 · 지우기 (글쓴이는 보이지 않아요)
create or replace function public.admin_list_chat(p_limit int default 100)
returns json
language plpgsql
security definer
set search_path = public
as $$
begin
  perform require_admin();
  return coalesce((
    select json_agg(json_build_object('id', c.id, 'scene', c.scene, 'nickname', c.author_nickname, 'body', c.body, 'deleted', c.deleted_at is not null) order by c.id desc)
    from (select * from chat_messages order by id desc limit least(greatest(p_limit, 1), 300)) c
  ), '[]'::json);
end;
$$;

create or replace function public.admin_delete_chat(p_id bigint)
returns json
language plpgsql
security definer
set search_path = public
as $$
begin
  perform require_admin();
  update chat_messages set deleted_at = now() where id = p_id and deleted_at is null;
  return json_build_object('ok', true);
end;
$$;

revoke execute on function public.post_chat(text, text), public.get_chat(text), public.admin_list_chat(int), public.admin_delete_chat(bigint) from public, anon;
grant execute on function public.post_chat(text, text), public.get_chat(text), public.admin_list_chat(int), public.admin_delete_chat(bigint) to authenticated;
