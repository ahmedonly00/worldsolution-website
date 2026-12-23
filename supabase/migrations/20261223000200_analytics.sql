-- Website analytics: anonymous page views and form submissions, read only by admins (see src/lib/analytics.ts).
-- Privacy: no IP address, user agent, cookie or lasting visitor id is stored. A visit id lives in the
-- browser tab's sessionStorage and is gone when the tab closes, so visits can't be linked across days.

create table public.page_views (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  session_id uuid not null,
  kind text not null default 'view' check (kind in ('view', 'submit')),
  entry boolean not null default false,          -- first page of a visit: carries referrer, device and region
  path text not null check (path ~ '^/' and length(path) <= 200),
  referrer text check (length(referrer) <= 100), -- host only, e.g. google.com; null = direct or internal
  utm_source text check (length(utm_source) <= 60),
  device text check (device in ('mobile', 'tablet', 'desktop')),
  tz text check (length(tz) <= 64),              -- browser time zone, e.g. Africa/Mogadishu (a rough region)
  form text check (form in ('donations', 'volunteer_applications', 'partner_inquiries', 'support_requests', 'contact_messages', 'newsletter_subscribers')),
  check ((kind = 'submit') = (form is not null))
);
create index page_views_created_at on public.page_views (created_at);
create index page_views_session on public.page_views (session_id);

alter table public.page_views enable row level security;
-- Visitors may only add rows, and only these columns: id and created_at are always set by the database.
grant insert (session_id, kind, entry, path, referrer, utm_source, device, tz, form) on public.page_views to anon, authenticated;
create policy "Anyone can record a page view" on public.page_views for insert to anon, authenticated with check (true);
grant select, delete on public.page_views to authenticated;
create policy "Admins can read page views" on public.page_views for select to authenticated using (public.is_admin());
create policy "Admins can delete page views" on public.page_views for delete to authenticated using (public.is_admin());

-- Everything the admin dashboard shows, computed in the database (one call, no row limits).
-- p_tz is the admin's browser time zone, so "a day" matches their calendar.
create function public.analytics_summary(p_days int default 30, p_tz text default 'UTC') returns jsonb
language plpgsql stable security definer set search_path = ''
as $$
declare
  d int := least(greatest(coalesce(p_days, 30), 1), 366);
  since timestamptz := date_trunc('day', now() at time zone p_tz) at time zone p_tz - make_interval(days => d - 1);
  prev_since timestamptz := since - make_interval(days => d);
  result jsonb;
begin
  if not public.is_admin() then raise exception 'Only admins can read analytics' using errcode = '42501'; end if;

  with cur as (select * from public.page_views where created_at >= since),
  prev as (select * from public.page_views where created_at >= prev_since and created_at < since),
  totals as (
    select
      (select count(*) from cur where kind = 'view') as views,
      (select count(distinct session_id) from cur where kind = 'view') as visits,
      (select count(*) from cur where kind = 'submit') as submissions,
      (select count(distinct session_id) from cur where kind = 'submit') as converting_visits,
      (select count(*) from prev where kind = 'view') as prev_views,
      (select count(distinct session_id) from prev where kind = 'view') as prev_visits,
      (select count(*) from prev where kind = 'submit') as prev_submissions
  ),
  days as (
    select g::date as day from generate_series((since at time zone p_tz)::date, (now() at time zone p_tz)::date, interval '1 day') g
  ),
  daily as (
    select days.day,
      count(cur.id) filter (where cur.kind = 'view') as views,
      count(distinct cur.session_id) filter (where cur.kind = 'view') as visits
    from days left join cur on (cur.created_at at time zone p_tz)::date = days.day
    group by days.day order by days.day
  ),
  entries as (select * from cur where entry and kind = 'view'),
  top_pages as (
    select path, count(*) as views, count(distinct session_id) as visits from cur where kind = 'view'
    group by path order by views desc, path limit 10
  ),
  sources as (
    select coalesce(nullif(utm_source, ''), referrer, 'Direct') as source, count(*) as visits from entries
    group by 1 order by visits desc, 1 limit 8
  ),
  devices as (select coalesce(device, 'unknown') as device, count(*) as visits from entries group by 1 order by visits desc),
  regions as (
    select coalesce(tz, 'Unknown') as tz, count(*) as visits from entries group by 1 order by visits desc, 1 limit 8
  ),
  forms as (select form, count(*) as submissions from cur where kind = 'submit' group by form order by submissions desc),
  -- Which landing page started the visits that went on to send a form.
  converting_landings as (
    select e.path, count(distinct s.session_id) as visits
    from cur s join entries e on e.session_id = s.session_id
    where s.kind = 'submit' group by e.path order by visits desc, e.path limit 8
  )
  select jsonb_build_object(
    'days', d,
    'since', since,
    'totals', (select to_jsonb(totals) from totals),
    'daily', coalesce((select jsonb_agg(to_jsonb(daily) order by day) from daily), '[]'),
    'top_pages', coalesce((select jsonb_agg(to_jsonb(top_pages)) from top_pages), '[]'),
    'sources', coalesce((select jsonb_agg(to_jsonb(sources)) from sources), '[]'),
    'devices', coalesce((select jsonb_agg(to_jsonb(devices)) from devices), '[]'),
    'regions', coalesce((select jsonb_agg(to_jsonb(regions)) from regions), '[]'),
    'forms', coalesce((select jsonb_agg(to_jsonb(forms)) from forms), '[]'),
    'converting_landings', coalesce((select jsonb_agg(to_jsonb(converting_landings)) from converting_landings), '[]')
  ) into result;
  return result;
end $$;
revoke execute on function public.analytics_summary(int, text) from public, anon;
grant execute on function public.analytics_summary(int, text) to authenticated;

-- shortcut: raw rows are kept 13 months and pruned on demand from the dashboard; schedule this with pg_cron if traffic grows large.
create function public.analytics_prune() returns bigint
language plpgsql security definer set search_path = ''
as $$
declare n bigint;
begin
  if not public.is_admin() then raise exception 'Only admins can prune analytics' using errcode = '42501'; end if;
  delete from public.page_views where created_at < now() - interval '13 months';
  get diagnostics n = row_count;
  return n;
end $$;
revoke execute on function public.analytics_prune() from public, anon;
grant execute on function public.analytics_prune() to authenticated;
