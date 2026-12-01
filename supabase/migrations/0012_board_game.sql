-- 보드게임방 장면을 더해요. 장면 목록을 쓰는 채팅 표 제약, 채팅·고백·대답 함수, 실시간 정책을 같이 바꿔요.

alter table public.chat_messages drop constraint if exists chat_messages_scene_check;
alter table public.chat_messages add constraint chat_messages_scene_check
  check (scene in ('village', 'subway', 'street', 'cafe', 'cinema', 'tree', 'boardgame'));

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
  if p_scene not in ('village', 'subway', 'street', 'cafe', 'cinema', 'tree', 'boardgame') then raise exception 'bad_scene'; end if;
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
  if p_scene not in ('village', 'subway', 'street', 'cafe', 'cinema', 'tree', 'boardgame') then raise exception 'bad_scene'; end if;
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
  if p_scene not in ('village', 'subway', 'street', 'cafe', 'cinema', 'tree', 'boardgame') then raise exception 'bad_scene'; end if;
  if p_reply not in ('좋아요 ♥', '두근두근', '생각해 볼게요', '다음에요') then raise exception 'bad_reply'; end if;
  if sid_user(p_to_sid) is null then raise exception 'not_found'; end if;
  select nickname into v_nick from profiles where id = v_uid;
  perform srv_send(p_scene, 'confess_reply', jsonb_build_object('from', p_from_sid, 'to', p_to_sid, 'reply', p_reply, 'from_nick', v_nick));
  return json_build_object('ok', true);
end;
$$;

do $do$
begin
  if exists (select 1 from pg_tables where schemaname = 'realtime' and tablename = 'messages') then
    execute 'drop policy if exists "sarangbang private listen" on realtime.messages';
    execute $p$create policy "sarangbang private listen" on realtime.messages for select to authenticated
      using (public.can_join_private(realtime.topic()) or realtime.topic() ~ '^srv:(village|subway|street|cafe|cinema|tree|boardgame)$')$p$;
    execute 'drop policy if exists "sarangbang guest listen" on realtime.messages';
    execute $p$create policy "sarangbang guest listen" on realtime.messages for select to anon
      using (realtime.topic() ~ '^srv:(village|subway|street|cafe|cinema|tree|boardgame)$')$p$;
  end if;
end;
$do$;

-- ───────────────────────── 데이트 빙고 (보드게임방) ─────────────────────────
-- [정책]: 두 사람이 같은 25개 데이트 목록을 쓰고, 숫자 배치는 각자 따로 정해요.
-- [정책]: 상대 배치는 두 사람이 모두 잠그기 전까지 서버가 내려보내지 않아요. 데이트 완료 체크는 둘이 공유해요.
-- [정책]: 먼저 3빙고를 만든 사람이 이기고 소원을 적어요. 같은 체크로 둘 다 3빙고가 되면 둘 다 이겨요.

create table if not exists public.bingo_rooms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  host_id uuid not null references public.profiles(id) on delete cascade,
  guest_id uuid references public.profiles(id) on delete cascade,
  host_nickname text not null,
  guest_nickname text,
  items text[] not null check (cardinality(items) = 25),
  status text not null default 'setup' check (status in ('setup', 'playing', 'done', 'closed')),
  winner text check (winner in ('host', 'guest', 'both')),
  host_wish text,
  guest_wish text,
  created_at timestamptz not null default now(),
  started_at timestamptz,
  finished_at timestamptz,
  check (guest_id is null or guest_id <> host_id)
);

create table if not exists public.bingo_boards (
  room_id uuid not null references public.bingo_rooms(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  layout smallint[] not null check (cardinality(layout) = 25),
  is_locked boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (room_id, user_id)
);

create table if not exists public.bingo_checks (
  room_id uuid not null references public.bingo_rooms(id) on delete cascade,
  item_no smallint not null check (item_no between 1 and 25),
  checked_at timestamptz not null default now(),
  primary key (room_id, item_no)
);

alter table public.bingo_rooms enable row level security;
alter table public.bingo_boards enable row level security;
alter table public.bingo_checks enable row level security;
revoke all on public.bingo_rooms, public.bingo_boards, public.bingo_checks from anon, authenticated;

create or replace function public.bingo_default_items()
returns text[]
language sql
immutable
as $$
  select array[
    '서로에게 꽃 선물하기', '한강 피크닉 하기', '인생네컷 찍기', '보드게임 카페 가기', '서로의 최애 맛집 데려가기',
    '함께 베이킹하기', '놀이공원 가기', '서점에서 서로 책 골라주기', '커플 아이템 맞추기', '야경 보러 가기',
    '서로의 어린 시절 이야기하기', '상대방을 위한 플레이리스트 만들기', '서로에게 손편지 쓰기', '방탈출 도전하기', '새로운 동네 탐방하기',
    '전시회 또는 미술관 가기', '함께 요리해서 먹기', '노래방에서 듀엣 부르기', '서로의 사진 찍어주기', '드라이브 또는 기차 여행',
    '커플 캐리커처 그리기', '하루 동안 상대방 취향 따라가기', '서로의 버킷리스트 공유하기', '처음 만났던 날처럼 데이트하기', '하루 동안 서로에게 칭찬 5개 하기'
  ]::text[];
$$;

-- 가로 5줄 · 세로 5줄 · 대각선 2줄 중 다 채운 줄 수예요. layout[칸] = 데이트 번호예요.
create or replace function public.bingo_line_count(p_layout smallint[], p_checked smallint[])
returns int
language sql
immutable
as $$
  with lines(cells) as (
    select array[r * 5 + 1, r * 5 + 2, r * 5 + 3, r * 5 + 4, r * 5 + 5] from generate_series(0, 4) r
    union all
    select array[c + 1, c + 6, c + 11, c + 16, c + 21] from generate_series(0, 4) c
    union all
    select array[1, 7, 13, 19, 25]
    union all
    select array[5, 9, 13, 17, 21]
  )
  select count(*)::int from lines
  where p_layout is not null
    and (select bool_and(p_layout[cell] = any(coalesce(p_checked, '{}'::smallint[]))) from unnest(cells) cell);
$$;

create or replace function public.bingo_new_code()
returns text
language plpgsql
volatile
set search_path = public
as $$
declare
  v_alphabet text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  v_code text;
begin
  loop
    v_code := '';
    for i in 1..6 loop
      v_code := v_code || substr(v_alphabet, 1 + floor(random() * length(v_alphabet))::int, 1);
    end loop;
    exit when not exists (select 1 from bingo_rooms where code = v_code);
  end loop;
  return v_code;
end;
$$;

create or replace function public.bingo_room_for(p_room_id uuid, p_user uuid)
returns bingo_rooms
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_room bingo_rooms;
begin
  select * into v_room from bingo_rooms where id = p_room_id and status <> 'closed' and p_user in (host_id, guest_id);
  if not found then raise exception 'not_member'; end if;
  return v_room;
end;
$$;

create or replace function public.bingo_view(p_room bingo_rooms, p_user uuid)
returns json
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_is_host boolean := p_room.host_id = p_user;
  v_partner uuid := case when v_is_host then p_room.guest_id else p_room.host_id end;
  v_mine bingo_boards;
  v_theirs bingo_boards;
  v_checked smallint[];
  v_revealed boolean;
  v_winner text;
begin
  select * into v_mine from bingo_boards where room_id = p_room.id and user_id = p_user;
  select * into v_theirs from bingo_boards where room_id = p_room.id and user_id = v_partner;
  select coalesce(array_agg(item_no order by item_no), '{}') into v_checked from bingo_checks where room_id = p_room.id;
  v_revealed := coalesce(v_mine.is_locked, false) and coalesce(v_theirs.is_locked, false);
  v_winner := case
    when p_room.winner is null then null
    when p_room.winner = 'both' then 'both'
    when (p_room.winner = 'host') = v_is_host then 'me'
    else 'partner'
  end;
  return json_build_object(
    'id', p_room.id,
    'code', p_room.code,
    'status', p_room.status,
    'is_host', v_is_host,
    'items', p_room.items,
    'my_nickname', case when v_is_host then p_room.host_nickname else p_room.guest_nickname end,
    'partner_nickname', case when v_is_host then p_room.guest_nickname else p_room.host_nickname end,
    'my_layout', v_mine.layout,
    'is_my_locked', coalesce(v_mine.is_locked, false),
    'is_partner_locked', coalesce(v_theirs.is_locked, false),
    'partner_layout', case when v_revealed then v_theirs.layout end,
    'checked', v_checked,
    'my_lines', bingo_line_count(v_mine.layout, v_checked),
    'partner_lines', case when v_revealed then bingo_line_count(v_theirs.layout, v_checked) end,
    'winner', v_winner,
    'my_wish', case when v_is_host then p_room.host_wish else p_room.guest_wish end,
    'partner_wish', case when v_is_host then p_room.guest_wish else p_room.host_wish end
  );
end;
$$;

create or replace function public.bingo_create()
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
  v_nickname text;
  v_room bingo_rooms;
begin
  select nickname into v_nickname from profiles where id = v_uid;
  if v_nickname is null then raise exception 'no_profile'; end if;
  -- [정책]: 진행 중인 빙고방은 한 사람당 3개까지예요.
  if (select count(*) from bingo_rooms where v_uid in (host_id, guest_id) and status in ('setup', 'playing')) >= 3 then
    raise exception 'too_many_rooms';
  end if;
  insert into bingo_rooms (code, host_id, host_nickname, items)
  values (bingo_new_code(), v_uid, v_nickname, bingo_default_items())
  returning * into v_room;
  return bingo_view(v_room, v_uid);
end;
$$;

create or replace function public.bingo_join(p_code text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
  v_nickname text;
  v_room bingo_rooms;
begin
  select nickname into v_nickname from profiles where id = v_uid;
  if v_nickname is null then raise exception 'no_profile'; end if;
  select * into v_room from bingo_rooms where code = upper(trim(p_code)) and status <> 'closed' for update;
  if not found then raise exception 'not_found'; end if;
  if v_room.host_id = v_uid or v_room.guest_id = v_uid then return bingo_view(v_room, v_uid); end if;
  if v_room.guest_id is not null then raise exception 'room_full'; end if;
  if (select count(*) from bingo_rooms where v_uid in (host_id, guest_id) and status in ('setup', 'playing')) >= 3 then
    raise exception 'too_many_rooms';
  end if;
  update bingo_rooms set guest_id = v_uid, guest_nickname = v_nickname where id = v_room.id returning * into v_room;
  return bingo_view(v_room, v_uid);
end;
$$;

create or replace function public.bingo_my_rooms()
returns json
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(json_agg(json_build_object(
    'id', r.id,
    'code', r.code,
    'status', r.status,
    'is_host', r.host_id = auth.uid(),
    'partner_nickname', case when r.host_id = auth.uid() then r.guest_nickname else r.host_nickname end,
    'winner', case
      when r.winner is null then null
      when r.winner = 'both' then 'both'
      when (r.winner = 'host') = (r.host_id = auth.uid()) then 'me'
      else 'partner'
    end
  ) order by r.created_at desc), '[]'::json)
  from (
    select * from bingo_rooms
    where require_uid() in (host_id, guest_id) and status <> 'closed'
    order by created_at desc
    limit 20
  ) r;
$$;

create or replace function public.bingo_get(p_room_id uuid)
returns json
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
begin
  return bingo_view(bingo_room_for(p_room_id, v_uid), v_uid);
end;
$$;

create or replace function public.bingo_set_items(p_room_id uuid, p_items text[])
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
  v_room bingo_rooms := bingo_room_for(p_room_id, v_uid);
  v_items text[];
begin
  if v_room.status <> 'setup' then raise exception 'locked'; end if;
  select array_agg(btrim(item) order by ordinality) into v_items from unnest(p_items) with ordinality item;
  if cardinality(v_items) is distinct from 25
     or exists (select 1 from unnest(v_items) item where char_length(item) not between 1 and 30) then
    raise exception 'bad_items';
  end if;
  update bingo_rooms set items = v_items where id = v_room.id returning * into v_room;
  return bingo_view(v_room, v_uid);
end;
$$;

create or replace function public.bingo_save_board(p_room_id uuid, p_layout smallint[])
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
  v_room bingo_rooms := bingo_room_for(p_room_id, v_uid);
begin
  if v_room.status <> 'setup' then raise exception 'locked'; end if;
  if exists (select 1 from bingo_boards where room_id = v_room.id and user_id = v_uid and is_locked) then
    raise exception 'locked';
  end if;
  -- [정책]: 1~25를 한 번씩 쓴 배치만 받아요.
  if cardinality(p_layout) is distinct from 25
     or (select array_agg(n order by n) from unnest(p_layout) n) is distinct from (select array_agg(g::smallint order by g) from generate_series(1, 25) g) then
    raise exception 'bad_layout';
  end if;
  insert into bingo_boards (room_id, user_id, layout) values (v_room.id, v_uid, p_layout)
  on conflict (room_id, user_id) do update set layout = excluded.layout, updated_at = now();
  return bingo_view(v_room, v_uid);
end;
$$;

create or replace function public.bingo_lock_board(p_room_id uuid)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
  v_room bingo_rooms := bingo_room_for(p_room_id, v_uid);
begin
  if v_room.status <> 'setup' then raise exception 'locked'; end if;
  update bingo_boards set is_locked = true, updated_at = now() where room_id = v_room.id and user_id = v_uid;
  if not found then raise exception 'no_board'; end if;
  if v_room.guest_id is not null
     and (select count(*) from bingo_boards where room_id = v_room.id and is_locked) = 2 then
    update bingo_rooms set status = 'playing', started_at = now() where id = v_room.id returning * into v_room;
  end if;
  return bingo_view(v_room, v_uid);
end;
$$;

create or replace function public.bingo_toggle(p_room_id uuid, p_item_no int)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
  v_room bingo_rooms := bingo_room_for(p_room_id, v_uid);
  v_checked smallint[];
  v_host_lines int;
  v_guest_lines int;
begin
  if v_room.status <> 'playing' then raise exception 'not_playing'; end if;
  if p_item_no not between 1 and 25 then raise exception 'bad_item'; end if;
  perform 1 from bingo_rooms where id = v_room.id for update;
  if exists (select 1 from bingo_checks where room_id = v_room.id and item_no = p_item_no) then
    delete from bingo_checks where room_id = v_room.id and item_no = p_item_no;
  else
    insert into bingo_checks (room_id, item_no) values (v_room.id, p_item_no);
  end if;
  select coalesce(array_agg(item_no), '{}') into v_checked from bingo_checks where room_id = v_room.id;
  select bingo_line_count(layout, v_checked) into v_host_lines from bingo_boards where room_id = v_room.id and user_id = v_room.host_id;
  select bingo_line_count(layout, v_checked) into v_guest_lines from bingo_boards where room_id = v_room.id and user_id = v_room.guest_id;
  if v_host_lines >= 3 or v_guest_lines >= 3 then
    update bingo_rooms
    set status = 'done',
        finished_at = now(),
        winner = case when v_host_lines >= 3 and v_guest_lines >= 3 then 'both' when v_host_lines >= 3 then 'host' else 'guest' end
    where id = v_room.id
    returning * into v_room;
  end if;
  return bingo_view(v_room, v_uid);
end;
$$;

create or replace function public.bingo_set_wish(p_room_id uuid, p_wish text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
  v_room bingo_rooms := bingo_room_for(p_room_id, v_uid);
  v_is_host boolean := v_room.host_id = v_uid;
  v_wish text := btrim(coalesce(p_wish, ''));
begin
  if v_room.status <> 'done' or not (v_room.winner = 'both' or (v_room.winner = 'host') = v_is_host) then
    raise exception 'not_winner';
  end if;
  if char_length(v_wish) not between 1 and 100 then raise exception 'bad_wish'; end if;
  if v_is_host then
    update bingo_rooms set host_wish = v_wish where id = v_room.id returning * into v_room;
  else
    update bingo_rooms set guest_wish = v_wish where id = v_room.id returning * into v_room;
  end if;
  return bingo_view(v_room, v_uid);
end;
$$;

create or replace function public.bingo_close(p_room_id uuid)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
  v_room bingo_rooms := bingo_room_for(p_room_id, v_uid);
begin
  update bingo_rooms set status = 'closed' where id = v_room.id;
  return json_build_object('ok', true);
end;
$$;

revoke execute on function
  public.bingo_default_items(), public.bingo_line_count(smallint[], smallint[]), public.bingo_new_code(),
  public.bingo_room_for(uuid, uuid), public.bingo_view(bingo_rooms, uuid)
from public, anon, authenticated;

revoke execute on function
  public.bingo_create(), public.bingo_join(text), public.bingo_my_rooms(), public.bingo_get(uuid),
  public.bingo_set_items(uuid, text[]), public.bingo_save_board(uuid, smallint[]), public.bingo_lock_board(uuid),
  public.bingo_toggle(uuid, int), public.bingo_set_wish(uuid, text), public.bingo_close(uuid)
from public, anon;
grant execute on function
  public.bingo_create(), public.bingo_join(text), public.bingo_my_rooms(), public.bingo_get(uuid),
  public.bingo_set_items(uuid, text[]), public.bingo_save_board(uuid, smallint[]), public.bingo_lock_board(uuid),
  public.bingo_toggle(uuid, int), public.bingo_set_wish(uuid, text), public.bingo_close(uuid)
to authenticated;
