-- 주인장에게 편지: 사랑방 주인(운영자)에게만 보이는 비공개 편지예요. 주인이 답장하면 보낸 사람만 볼 수 있어요.
-- [정책]: 운영자 화면에는 쓴 순간의 닉네임만 보여 주고 사용자 id는 내려보내지 않아요(R-02).

create table if not exists public.owner_letters (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  author_nickname text not null,
  body text not null check (char_length(body) between 1 and 500),
  reply text check (reply is null or char_length(reply) between 1 and 500),
  replied_at timestamptz,
  is_reply_seen boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists owner_letters_author_idx on public.owner_letters (author_id, created_at desc);

alter table public.owner_letters enable row level security;
revoke all on public.owner_letters from anon, authenticated;

create or replace function public.send_owner_letter(p_body text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
  v_nickname text;
  v_body text := btrim(coalesce(p_body, ''));
  v_id uuid;
begin
  select nickname into v_nickname from profiles where id = v_uid;
  if v_nickname is null then raise exception 'no_profile'; end if;
  if char_length(v_body) = 0 then raise exception 'empty_body'; end if;
  if char_length(v_body) > 500 then raise exception 'too_long'; end if;
  -- [정책]: 주인장에게 쓰는 편지는 하루 3통까지예요.
  if (select count(*) from owner_letters where author_id = v_uid and (created_at at time zone 'Asia/Seoul')::date = kst_today()) >= 3 then
    raise exception 'daily_limit';
  end if;
  insert into owner_letters (author_id, author_nickname, body) values (v_uid, v_nickname, v_body) returning id into v_id;
  return json_build_object('id', v_id);
end;
$$;

create or replace function public.my_owner_letters()
returns json
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(json_agg(json_build_object(
    'id', l.id,
    'body', l.body,
    'reply', l.reply,
    'is_new_reply', l.reply is not null and not l.is_reply_seen,
    'created_at', l.created_at,
    'replied_at', l.replied_at
  ) order by l.created_at desc), '[]'::json)
  from (select * from owner_letters where author_id = require_uid() order by created_at desc limit 20) l;
$$;

create or replace function public.mark_owner_replies_seen()
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
begin
  update owner_letters set is_reply_seen = true where author_id = v_uid and reply is not null and not is_reply_seen;
  return json_build_object('ok', true);
end;
$$;

create or replace function public.admin_owner_letters(p_limit int default 50)
returns json
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  perform require_admin();
  return coalesce((
    select json_agg(json_build_object(
      'id', l.id,
      'nickname', l.author_nickname,
      'body', l.body,
      'reply', l.reply,
      'created_at', l.created_at,
      'replied_at', l.replied_at
    ) order by l.created_at desc)
    from (select * from owner_letters order by created_at desc limit least(greatest(p_limit, 1), 200)) l
  ), '[]'::json);
end;
$$;

create or replace function public.admin_reply_owner_letter(p_id uuid, p_reply text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_reply text := btrim(coalesce(p_reply, ''));
begin
  perform require_admin();
  if char_length(v_reply) = 0 then raise exception 'empty_body'; end if;
  if char_length(v_reply) > 500 then raise exception 'too_long'; end if;
  update owner_letters set reply = v_reply, replied_at = now(), is_reply_seen = false where id = p_id;
  if not found then raise exception 'not_found'; end if;
  return json_build_object('ok', true);
end;
$$;

revoke execute on function
  public.send_owner_letter(text), public.my_owner_letters(), public.mark_owner_replies_seen(),
  public.admin_owner_letters(int), public.admin_reply_owner_letter(uuid, text)
from public, anon;
grant execute on function
  public.send_owner_letter(text), public.my_owner_letters(), public.mark_owner_replies_seen(),
  public.admin_owner_letters(int), public.admin_reply_owner_letter(uuid, text)
to authenticated;
