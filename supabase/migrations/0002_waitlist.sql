-- Okio: waitlist for the landing page.
-- Anyone can add their email (the landing uses the public anon key); nobody can read, change or delete
-- rows with that key. Read the list from the Supabase dashboard or with the service role.

create table if not exists public.waitlist (
  id         bigint generated always as identity primary key,
  email      text not null unique check (char_length(email) <= 254 and email ~* '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$'),
  source     text check (char_length(source) <= 64),     -- utm_source, e.g. tiktok, instagram
  referrer   text check (char_length(referrer) <= 200),
  language   text check (char_length(language) <= 16),
  created_at timestamptz not null default now()
);

alter table public.waitlist enable row level security;

create policy "anyone can join the waitlist"
  on public.waitlist for insert to anon, authenticated
  with check (true);

-- signups per day and per source, for the dashboard
create or replace view public.waitlist_daily with (security_invoker = true) as
  select date_trunc('day', created_at)::date as day, coalesce(source, 'direct') as source, count(*) as signups
  from public.waitlist group by 1, 2 order by 1 desc, 2;
revoke all on public.waitlist_daily from anon, authenticated;
