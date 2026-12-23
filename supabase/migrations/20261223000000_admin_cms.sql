-- Admin area: who is an admin, editable site content, uploaded media, publishing.
-- Everything an admin can do is enforced here (row level security), not only in the /admin page.

-- 1. Admins ---------------------------------------------------------------
create table public.admins (
  user_id uuid primary key references auth.users on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;
grant select on public.admins to authenticated;
create policy "Admins can see their own row" on public.admins for select to authenticated using (user_id = auth.uid());

create function public.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

-- 2. Site content (one JSON document per section; the public site reads it at build time)
create table public.site_content (
  key text primary key check (key ~ '^[a-zA-Z]{1,40}$'),
  value jsonb not null check (pg_column_size(value) < 1000000),
  updated_at timestamptz not null default now(),
  updated_by uuid default auth.uid() references auth.users on delete set null
);
alter table public.site_content enable row level security;
grant select on public.site_content to anon, authenticated;
grant insert, update, delete on public.site_content to authenticated;
create policy "Anyone can read content" on public.site_content for select to anon, authenticated using (true);
create policy "Admins can add content" on public.site_content for insert to authenticated with check (public.is_admin());
create policy "Admins can change content" on public.site_content for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "Admins can remove content" on public.site_content for delete to authenticated using (public.is_admin());

create function public.touch_site_content() returns trigger
language plpgsql set search_path = ''
as $$ begin new.updated_at := now(); new.updated_by := auth.uid(); return new; end $$;
create trigger site_content_touch before insert or update on public.site_content
  for each row execute function public.touch_site_content();

-- 3. Form submissions: admins can read and delete (visitors still insert only)
do $$
declare t text;
begin
  foreach t in array array['donations','volunteer_applications','partner_inquiries','support_requests','contact_messages','newsletter_subscribers']
  loop
    execute format('grant select, delete on public.%I to authenticated', t);
    execute format('create policy "Admins can read" on public.%I for select to authenticated using (public.is_admin())', t);
    execute format('create policy "Admins can delete" on public.%I for delete to authenticated using (public.is_admin())', t);
  end loop;
end $$;

-- 4. Media: photos and PDFs uploaded from /admin, publicly viewable, only admins can change
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-media', 'site-media', true, 20971520,
        array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/gif', 'application/pdf'])
on conflict (id) do nothing;
create policy "Admins can upload media" on storage.objects for insert to authenticated
  with check (bucket_id = 'site-media' and public.is_admin());
create policy "Admins can replace media" on storage.objects for update to authenticated
  using (bucket_id = 'site-media' and public.is_admin());
create policy "Admins can delete media" on storage.objects for delete to authenticated
  using (bucket_id = 'site-media' and public.is_admin());

-- 5. Publishing: the Publish button asks the host (Vercel) to rebuild the site.
-- The deploy hook URL is a secret, so it lives in a schema the website API cannot reach.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
create table private.config (key text primary key, value text not null);

create table public.publish_log (
  id bigint generated always as identity primary key,
  requested_at timestamptz not null default now(),
  requested_by uuid default auth.uid() references auth.users on delete set null
);
alter table public.publish_log enable row level security;
grant select on public.publish_log to authenticated;
create policy "Admins can see publishes" on public.publish_log for select to authenticated using (public.is_admin());

create extension if not exists pg_net with schema extensions;

create function public.request_publish() returns text
language plpgsql security definer set search_path = ''
as $$
declare hook text;
begin
  if not public.is_admin() then raise exception 'Only admins can publish' using errcode = '42501'; end if;
  select value into hook from private.config where key = 'deploy_hook_url';
  if hook is null then return 'not_configured'; end if;
  if exists (select 1 from public.publish_log where requested_at > now() - interval '1 minute') then return 'too_soon'; end if;
  perform net.http_post(url := hook, body := '{}'::jsonb);
  insert into public.publish_log default values;
  return 'ok';
end $$;
revoke execute on function public.request_publish() from public, anon;
grant execute on function public.request_publish() to authenticated;
