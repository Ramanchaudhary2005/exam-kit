-- Isolated ExamResizer reviews; the Data API exposes only service-side RPCs.
create table if not exists public.examresizer_reviews (
  id uuid primary key default gen_random_uuid(),
  rating smallint not null check (rating between 1 and 5),
  nickname text not null default '' check (char_length(nickname) <= 40),
  comment text not null default '' check (char_length(comment) <= 500),
  tool text not null check (char_length(tool) between 1 and 120),
  created_at timestamptz not null default now(),
  visible boolean not null default true
);
create table if not exists public.examresizer_review_limits (
  day date not null,
  visitor_hash text not null,
  count integer not null default 0,
  primary key (day, visitor_hash)
);
alter table public.examresizer_reviews enable row level security;
alter table public.examresizer_review_limits enable row level security;
revoke all on public.examresizer_reviews, public.examresizer_review_limits from public, anon, authenticated;
create index if not exists examresizer_reviews_visible_date on public.examresizer_reviews (created_at desc) where visible;

create or replace function public.examresizer_list_reviews(p_offset integer default 0)
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'count', (select count(*) from public.examresizer_reviews where visible),
    'average', (select coalesce(round(avg(rating)::numeric, 1), 0) from public.examresizer_reviews where visible),
    'reviews', (select coalesce(jsonb_agg(to_jsonb(r) order by r.created_at desc), '[]'::jsonb)
       from (select id, rating, nickname, comment, tool, created_at from public.examresizer_reviews
             where visible order by created_at desc, id desc limit 12 offset greatest(0, least(p_offset, 10000))) r)
  );
$$;

create or replace function public.examresizer_submit_review(
  p_rating smallint, p_nickname text, p_comment text, p_tool text, p_visitor_hash text
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_count integer;
  v_id uuid;
  v_day date := (now() at time zone 'UTC')::date;
begin
  if p_rating not between 1 and 5 or char_length(p_nickname) > 40 or char_length(p_comment) > 500
     or char_length(p_tool) not between 1 and 120 or p_visitor_hash !~ '^[a-f0-9]{64}$' then
    raise exception 'invalid review';
  end if;
  delete from public.examresizer_review_limits where day < v_day - 1;
  insert into public.examresizer_review_limits (day, visitor_hash, count)
    values (v_day, p_visitor_hash, 1)
    on conflict (day, visitor_hash) do update set count = public.examresizer_review_limits.count + 1
    where public.examresizer_review_limits.count < 5
    returning count into v_count;
  if v_count is null then
    return jsonb_build_object('limited', true);
  end if;
  insert into public.examresizer_reviews (rating, nickname, comment, tool)
    values (p_rating, p_nickname, p_comment, p_tool) returning id into v_id;
  return jsonb_build_object('id', v_id);
end;
$$;
revoke all on function public.examresizer_list_reviews(integer) from public, anon, authenticated;
revoke all on function public.examresizer_submit_review(smallint, text, text, text, text) from public, anon, authenticated;
grant execute on function public.examresizer_list_reviews(integer) to service_role;
grant execute on function public.examresizer_submit_review(smallint, text, text, text, text) to service_role;
