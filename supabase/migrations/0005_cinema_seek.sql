-- 사랑방 0005: 영화관 재생 위치 옮기기 (앞으로 · 뒤로 가기, 진행 막대). 0004 뒤에 실행해요.
-- 누구나 옮길 수 있고, 영화관에 있는 모두의 화면이 같이 움직여요 (D-21, D-22).

create or replace function public.seek_cinema(p_sec double precision)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_uid();
  c cinema_state;
  v_sec double precision := greatest(0, coalesce(p_sec, 0));
begin
  select * into c from cinema_state where id = 1 for update;
  if c.video_id is null then raise exception 'no_video'; end if;
  -- 재생 위치 = (멈춘 시각 또는 지금) - started_at 이라서, started_at을 옮기면 위치가 바뀌어요
  update cinema_state
    set started_at = coalesce(paused_at, now()) - make_interval(secs => v_sec),
        updated_by = v_uid,
        updated_at = now()
    where id = 1;
  return cinema_view();
end;
$$;

revoke execute on function public.seek_cinema(double precision) from public, anon;
grant execute on function public.seek_cinema(double precision) to authenticated;
