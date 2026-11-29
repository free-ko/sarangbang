-- 불리언 응답 키를 is_ 접두로 맞춰요. 화면은 is_mine·is_admin처럼 is_로 시작하는 키만 읽어요.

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
    'is_hot', p.likes >= 5,
    'is_mine', p.author_id = p_user,
    'is_liked', exists (select 1 from feedback_likes k where k.post_id = p.id and k.user_id = p_user),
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
  return json_build_object('likes', v_post.likes, 'is_hot', v_post.likes >= 5);
end;
$$;

create or replace function public.letter_view(l letters, p_user uuid, p_with_replies boolean)
returns json
language sql
stable
security definer
set search_path = public
as $$
  select json_build_object(
    'id', l.id,
    'category', l.category,
    'body', l.body,
    'author_nickname', l.author_nickname,
    'hearts', l.hearts,
    'reply_count', l.reply_count,
    'is_mine', l.author_id = p_user,
    'is_liked', exists (select 1 from likes k where k.letter_id = l.id and k.user_id = p_user),
    'replies', case when p_with_replies then (
      select coalesce(json_agg(json_build_object(
        'id', r.id,
        'body', r.body,
        'author_nickname', r.author_nickname,
        'is_mine', r.author_id = p_user
      ) order by r.created_at), '[]'::json)
      from replies r where r.letter_id = l.id and r.deleted_at is null
    ) end
  );
$$;

create or replace function public.admin_list(p_limit int default 50, p_offset int default 0)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_uid uuid := require_admin();
begin
  return (
    select coalesce(json_agg(json_build_object(
      'id', l.id,
      'category', l.category,
      'body', l.body,
      'author_nickname', l.author_nickname,
      'hearts', l.hearts,
      'report_count', l.report_count,
      'hidden_by_reports', l.hidden_by_reports,
      'is_deleted', l.deleted_at is not null,
      'replies', (
        select coalesce(json_agg(json_build_object(
          'id', r.id, 'body', r.body, 'author_nickname', r.author_nickname, 'is_deleted', r.deleted_at is not null
        ) order by r.created_at), '[]'::json)
        from replies r where r.letter_id = l.id
      )
    ) order by l.report_count desc, l.created_at desc), '[]'::json)
    from (
      select * from letters
      order by report_count desc, created_at desc
      limit least(greatest(p_limit, 1), 100) offset greatest(p_offset, 0)
    ) l
  );
end;
$$;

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
    'is_reported', exists (select 1 from wish_reports r where r.wish_id = w.id and r.reporter_id = p_user)
  );
$$;

create or replace function public.admin_list_chat(p_limit int default 100)
returns json
language plpgsql
security definer
set search_path = public
as $$
begin
  perform require_admin();
  return coalesce((
    select json_agg(json_build_object('id', c.id, 'scene', c.scene, 'nickname', c.author_nickname, 'body', c.body, 'is_deleted', c.deleted_at is not null) order by c.id desc)
    from (select * from chat_messages order by id desc limit least(greatest(p_limit, 1), 300)) c
  ), '[]'::json);
end;
$$;
