-- One table per website form. Visitors may INSERT only; nobody can read rows
-- through the public API (view them in the Supabase dashboard).
-- Length checks mirror src/lib/schemas.ts so bots can't bypass the browser's limits.

create domain public.short_text as text check (char_length(value) between 1 and 200);
create domain public.long_text as text check (char_length(value) <= 4000);
create domain public.email_text as text check (char_length(value) <= 200 and value ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$');

create table public.donations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  frequency text not null check (frequency in ('monthly', 'one-time')),
  preset_tier int check (preset_tier between 0 and 3),
  amount numeric(12, 2) check (amount > 0),
  designation short_text not null,
  name short_text not null,
  email email_text not null
);

create table public.volunteer_applications (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name short_text not null,
  email email_text not null,
  phone text check (char_length(phone) <= 40),
  skills text[] not null check (cardinality(skills) between 1 and 20),
  availability short_text not null,
  message long_text
);

create table public.partner_inquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  organization short_text not null,
  contact_person short_text not null,
  email email_text not null,
  partnership_type text not null check (partnership_type in ('Funding', 'Technical', 'In-kind', 'Implementation')),
  message long_text not null
);

create table public.support_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name short_text not null,
  contact short_text not null,
  location short_text not null,
  need short_text not null,
  message long_text not null
);

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name short_text not null,
  email email_text not null,
  subject short_text not null,
  message long_text not null
);

create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  email email_text not null unique
);

do $$
declare t text;
begin
  foreach t in array array['donations','volunteer_applications','partner_inquiries','support_requests','contact_messages','newsletter_subscribers']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('grant insert on public.%I to anon, authenticated', t);
    execute format('create policy "Anyone can submit" on public.%I for insert to anon, authenticated with check (true)', t);
  end loop;
end $$;
