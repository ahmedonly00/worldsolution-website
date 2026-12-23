-- Keep spam from filling the database: anyone can add page_views rows, so cap them.
-- Rows over a cap are dropped quietly (the trigger returns null), so visitors never see an error.
--   * one visit: at most 300 rows an hour (a person reads far fewer pages than that)
--   * whole site: at most 20,000 rows a UTC day (~4 MB); past that, the rest of the day isn't recorded
-- Raise the numbers below if real traffic ever gets close.

create table private.page_view_quota (day date primary key, n int not null);

create function private.page_views_limit() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare used int;
begin
  if (select count(*) from (select 1 from public.page_views
        where session_id = new.session_id and created_at > now() - interval '1 hour' limit 300) recent) >= 300 then
    return null;
  end if;
  insert into private.page_view_quota as q (day, n) values (current_date, 1)
    on conflict (day) do update set n = q.n + 1
    returning n into used;
  if used > 20000 then return null; end if;
  return new;
end $$;
revoke execute on function private.page_views_limit() from public, anon, authenticated;

create trigger page_views_limit before insert on public.page_views
  for each row execute function private.page_views_limit();
