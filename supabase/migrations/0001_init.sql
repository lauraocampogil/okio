-- Okio: initial schema.
-- One row per person for progress (the app is local-first and syncs at most every 15 s),
-- subscriptions kept up to date by the RevenueCat webhook, and daily metrics views.
-- Row Level Security: every person can only read and write their own rows.

-- ---------- progress ----------
create table if not exists public.progress (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  data       jsonb not null,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

alter table public.progress enable row level security;

create policy "own progress: read"   on public.progress for select using ((select auth.uid()) = user_id);
create policy "own progress: insert" on public.progress for insert with check ((select auth.uid()) = user_id);
create policy "own progress: update" on public.progress for update using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- keep a row from growing without limit (a normal copy is a few KB)
alter table public.progress add constraint progress_size check (pg_column_size(data) < 200000);

-- ---------- subscriptions (written only by the RevenueCat webhook, with the service role) ----------
create table if not exists public.subscriptions (
  user_id      uuid primary key references auth.users (id) on delete cascade,
  status       text not null,          -- trial | active | cancelled | expired | billing_issue | lifetime
  product_id   text,
  store        text,                   -- app_store | play_store
  started_at   timestamptz,
  expires_at   timestamptz,
  cancelled_at timestamptz,
  updated_at   timestamptz not null default now()
);

alter table public.subscriptions enable row level security;
create policy "own subscription: read" on public.subscriptions for select using ((select auth.uid()) = user_id);

-- every event from RevenueCat, to count trials, purchases, renewals and cancellations per day
create table if not exists public.subscription_events (
  id          bigint generated always as identity primary key,
  event_id    text unique,             -- RevenueCat event id, so retries are not counted twice
  user_id     uuid references auth.users (id) on delete set null,
  type        text not null,           -- INITIAL_PURCHASE | RENEWAL | CANCELLATION | EXPIRATION | ...
  product_id  text,
  period_type text,                    -- TRIAL | NORMAL
  price_eur   numeric,
  happened_at timestamptz not null default now()
);
alter table public.subscription_events enable row level security;  -- no policies: only the service role reads it
create index if not exists subscription_events_day on public.subscription_events (happened_at);
create index if not exists subscription_events_user on public.subscription_events (user_id);

-- ---------- delete my account (App Store and GDPR) ----------
create or replace function public.delete_me()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    raise exception 'not signed in';
  end if;
  delete from auth.users where id = auth.uid();  -- cascades to progress and subscriptions
end;
$$;
revoke all on function public.delete_me() from public, anon;
grant execute on function public.delete_me() to authenticated;

-- ---------- metrics (read with the service role or from the Supabase dashboard) ----------
-- (new accounts per day: see Authentication > Users in the dashboard; a view over auth.users would expose it)

-- people who finished onboarding (their progress says onboarded)
create or replace view public.metrics_onboarded with (security_invoker = true) as
  select date_trunc('day', created_at)::date as day, count(*) filter (where (data ->> 'onboarded')::boolean) as onboarded
  from public.progress group by 1 order by 1 desc;

-- trials, purchases, renewals, cancellations and revenue per day
create or replace view public.metrics_revenue with (security_invoker = true) as
  select date_trunc('day', happened_at)::date as day,
         count(*) filter (where type = 'INITIAL_PURCHASE' and period_type = 'TRIAL')  as trials,
         count(*) filter (where type = 'INITIAL_PURCHASE' and period_type <> 'TRIAL') as purchases,
         count(*) filter (where type = 'NON_RENEWING_PURCHASE')                       as lifetime,
         count(*) filter (where type = 'RENEWAL')                                     as renewals,
         count(*) filter (where type = 'CANCELLATION')                                as cancellations,
         count(*) filter (where type = 'EXPIRATION')                                  as expirations,
         coalesce(sum(price_eur) filter (where type in ('INITIAL_PURCHASE', 'RENEWAL', 'NON_RENEWING_PURCHASE')), 0) as revenue_eur
  from public.subscription_events group by 1 order by 1 desc;

-- who is paying right now
create or replace view public.metrics_subscribers_now with (security_invoker = true) as
  select status, count(*) as people from public.subscriptions group by status;

-- views must not be readable by app users
revoke all on public.metrics_onboarded, public.metrics_revenue, public.metrics_subscribers_now from anon, authenticated;
