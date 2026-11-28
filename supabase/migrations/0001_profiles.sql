-- T2: profiles, visits, ensure_profile, get_me
-- PRD 10. 데이터와 API. 테이블은 RLS만 켜고 정책을 두지 않으며, 접근은 security definer RPC로만 한다.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nickname text not null check (char_length(nickname) between 2 and 20),
  color text not null check (color in ('#E8607A','#6C8FD9','#7DBB6A','#F2B640','#A77BD9')),
  love int not null default 0 check (love >= 0),
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.visits (
  user_id uuid references public.profiles(id) on delete cascade,
  day date not null,
  primary key (user_id, day)
);

alter table public.profiles enable row level security;
alter table public.visits enable row level security;

revoke all on public.profiles, public.visits from anon, authenticated;

-- 레벨 (R-11): Lv.1 0 · Lv.2 10 · Lv.3 30 · Lv.4 60 · Lv.5 100
create or replace function public.level_of(p_love int)
returns int
language sql
immutable
set search_path = public
as $$
  select case
    when p_love >= 100 then 5
    when p_love >= 60 then 4
    when p_love >= 30 then 3
    when p_love >= 10 then 2
    else 1
  end;
$$;

-- 닉네임은 '형용사 동물' 조합만 허용해요. RPC를 직접 불러 실명을 넣는 것을 막아요 (R-02).
create or replace function public.is_valid_nickname(p_nickname text)
returns boolean
language sql
immutable
set search_path = public
as $$
  select split_part(p_nickname, ' ', 1) = any (array['수줍은','설레는','다정한','용감한','포근한','반짝이는','엉뚱한','느긋한','씩씩한','말랑한'])
     and split_part(p_nickname, ' ', 2) = any (array['고양이','펭귄','다람쥐','여우','토끼','곰','강아지','부엉이','햄스터','수달'])
     and split_part(p_nickname, ' ', 3) = '';
$$;

-- 없으면 만들고 있으면 닉네임·색만 바꿔요.
create or replace function public.ensure_profile(p_nickname text, p_color text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_row profiles;
begin
  if v_uid is null then
    raise exception 'not_signed_in';
  end if;
  if not is_valid_nickname(p_nickname) then
    raise exception 'invalid_nickname';
  end if;
  if p_color not in ('#E8607A','#6C8FD9','#7DBB6A','#F2B640','#A77BD9') then
    raise exception 'invalid_color';
  end if;

  insert into profiles (id, nickname, color)
  values (v_uid, p_nickname, p_color)
  on conflict (id) do update set nickname = excluded.nickname, color = excluded.color
  returning * into v_row;

  return json_build_object(
    'nickname', v_row.nickname,
    'color', v_row.color,
    'love', v_row.love,
    'level', level_of(v_row.love),
    'is_admin', v_row.is_admin
  );
end;
$$;

-- 내 정보. 프로필이 없으면 null을 돌려줘요. 오늘 visits 기록을 남겨요.
-- unread_count · quests는 T5·T12에서 채워요.
create or replace function public.get_me()
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_row profiles;
begin
  if v_uid is null then
    raise exception 'not_signed_in';
  end if;

  select * into v_row from profiles where id = v_uid;
  if not found then
    return null;
  end if;

  insert into visits (user_id, day)
  values (v_uid, (now() at time zone 'Asia/Seoul')::date)
  on conflict do nothing;

  return json_build_object(
    'nickname', v_row.nickname,
    'color', v_row.color,
    'love', v_row.love,
    'level', level_of(v_row.love),
    'is_admin', v_row.is_admin
  );
end;
$$;

revoke execute on function public.ensure_profile(text, text) from public, anon;
revoke execute on function public.get_me() from public, anon;
grant execute on function public.ensure_profile(text, text) to authenticated;
grant execute on function public.get_me() to authenticated;
