-- 구경 모드: 로그인하지 않은 손님도 마을을 둘러보고 읽을 수 있어요.
-- 손님은 읽기 전용 guest_* 함수만 부를 수 있고, 쓰기 함수는 그대로 로그인한 사람만 불러요.
-- 손님 응답의 is_mine·is_liked·is_reported는 참이 되지 않고, 글쓴이 id는 들어가지 않아요(R-02).

create or replace function public.guest_feed(p_category text default null, p_sort text default 'new', p_limit int default 30, p_offset int default 0)
returns json
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  if p_sort not in ('hearts', 'new', 'need') then raise exception 'bad_sort'; end if;
  return (
    select coalesce(json_agg(letter_view(l, null, false) order by
      case when p_sort = 'hearts' then l.hearts end desc,
      case when p_sort = 'need' then l.reply_count end asc,
      l.created_at desc), '[]'::json)
    from letters l
    where l.id in (
      select f.id from letters f
      where letter_visible(f, null)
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

create or replace function public.guest_letter(p_letter_id uuid)
returns json
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_row letters;
begin
  select * into v_row from letters l where l.id = p_letter_id and letter_visible(l, null);
  if not found then raise exception 'not_found'; end if;
  return letter_view(v_row, null, true);
end;
$$;

create or replace function public.guest_wishes()
returns json
language sql
stable
security definer
set search_path = public
as $$
  select json_build_object(
    'wishes', coalesce((
      select json_agg(wish_view(w, null) order by w.created_at)
      from (
        select * from wishes
        where deleted_at is null and not hidden_by_reports
        order by created_at desc
        limit 300
      ) w
    ), '[]'::json),
    'total', (select count(*) from wishes where deleted_at is null and not hidden_by_reports),
    'today_mine', 0
  );
$$;

create or replace function public.guest_chat(p_scene text)
returns json
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((
    select json_agg(json_build_object('id', c.id, 'nickname', c.author_nickname, 'body', c.body, 'is_mine', false) order by c.id)
    from (
      select * from chat_messages m
      where m.scene = p_scene and m.deleted_at is null and m.created_at > now() - interval '24 hours'
      order by m.id desc
      limit 50
    ) c
  ), '[]'::json);
$$;

create or replace function public.guest_cinema()
returns json
language sql
stable
security definer
set search_path = public
as $$ select cinema_view(); $$;

create or replace function public.guest_music()
returns json
language sql
stable
security definer
set search_path = public
as $$ select music_view(); $$;

revoke execute on function
  public.guest_feed(text, text, int, int), public.guest_letter(uuid), public.guest_wishes(),
  public.guest_chat(text), public.guest_cinema(), public.guest_music()
from public;
grant execute on function
  public.guest_feed(text, text, int, int), public.guest_letter(uuid), public.guest_wishes(),
  public.guest_chat(text), public.guest_cinema(), public.guest_music()
to anon, authenticated;

-- 손님도 서버가 보내는 장면 방송(srv:<장면>)을 들을 수 있어요. 보내기 정책은 그대로라 손님은 아무것도 보낼 수 없어요.
do $do$
begin
  if exists (select 1 from pg_tables where schemaname = 'realtime' and tablename = 'messages') then
    execute 'drop policy if exists "sarangbang guest listen" on realtime.messages';
    execute $p$create policy "sarangbang guest listen" on realtime.messages for select to anon
      using (realtime.topic() ~ '^srv:(village|subway|street|cafe|cinema|tree)$')$p$;
  end if;
end;
$do$;
