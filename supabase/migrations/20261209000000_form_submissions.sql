-- One table per website form. Visitors may INSERT only; nobody can read rows
-- through the public API (view them in the Lovable Cloud / Supabase dashboard).

create table public.donations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  frequency text not null check (frequency in ('monthly', 'one-time')),
  preset_tier int,
  amount numeric(12, 2),
  designation text not null,
  name text not null,
  email text not null
);

create table public.volunteer_applications (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  email text not null,
  phone text,
  skills text[] not null,
  availability text not null,
  message text
);

create table public.partner_inquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  organization text not null,
  contact_person text not null,
  email text not null,
  partnership_type text not null check (partnership_type in ('Funding', 'Technical', 'In-kind', 'Implementation')),
  message text not null
);

create table public.support_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  contact text not null,
  location text not null,
  need text not null,
  message text not null
);

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  email text not null,
  subject text not null,
  message text not null
);

create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  email text not null unique
);

do $$
declare t text;
begin
  foreach t in array array['donations','volunteer_applications','partner_inquiries','support_requests','contact_messages','newsletter_subscribers']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "Anyone can submit" on public.%I for insert to anon, authenticated with check (true)', t);
  end loop;
end $$;
