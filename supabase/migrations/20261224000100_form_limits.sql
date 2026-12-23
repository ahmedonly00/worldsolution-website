-- Keep spam from filling the database through the public forms.
-- Each form accepts at most 30 submissions an hour and 200 a day, site-wide. Past that, the insert fails
-- with an error, so the visitor sees the form's "please try again or email us" message instead of
-- thinking it was sent. Raise the numbers below if real use ever gets close.

create table private.form_quota (
  form text not null,
  hour timestamptz not null,
  n int not null,
  primary key (form, hour)
);

create function private.forms_limit() returns trigger
language plpgsql security definer set search_path = ''
as $$
declare this_hour int; today int;
begin
  insert into private.form_quota as q (form, hour, n) values (tg_table_name, date_trunc('hour', now()), 1)
    on conflict (form, hour) do update set n = q.n + 1
    returning n into this_hour;
  select sum(n) into today from private.form_quota where form = tg_table_name and hour > now() - interval '24 hours';
  if this_hour > 30 or today > 200 then
    raise exception 'Too many submissions right now. Please try again later.' using errcode = 'P0001';
  end if;
  delete from private.form_quota where hour < now() - interval '2 days'; -- keeps the counter table tiny
  return new;
end $$;
revoke execute on function private.forms_limit() from public, anon, authenticated;

do $$
declare t text;
begin
  foreach t in array array['donations','volunteer_applications','partner_inquiries','support_requests','contact_messages','newsletter_subscribers']
  loop
    execute format('create trigger forms_limit before insert on public.%I for each row execute function private.forms_limit()', t);
  end loop;
end $$;
