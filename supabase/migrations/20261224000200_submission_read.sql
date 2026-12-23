-- Read / unread for form submissions. Opening an entry in /admin marks it read for every admin, and the
-- sidebar badges count only unread entries. Admins may change read_at and nothing else.

create function private.submission_unread() returns trigger
language plpgsql set search_path = ''
as $$
begin
  new.read_at := null; -- visitors can't send a submission that's already marked read
  return new;
end $$;
revoke execute on function private.submission_unread() from public, anon, authenticated;

do $$
declare t text;
begin
  foreach t in array array['donations','volunteer_applications','partner_inquiries','support_requests','contact_messages','newsletter_subscribers']
  loop
    execute format('alter table public.%I add column read_at timestamptz', t);
    execute format('grant update (read_at) on public.%I to authenticated', t);
    execute format('create policy "Admins can mark read" on public.%I for update to authenticated using (public.is_admin()) with check (public.is_admin())', t);
    execute format('create trigger submission_unread before insert on public.%I for each row execute function private.submission_unread()', t);
    -- Entries older than a week were already outside the old "new" badge, so start them as read.
    execute format('update public.%I set read_at = created_at where created_at < now() - interval ''7 days''', t);
  end loop;
end $$;
