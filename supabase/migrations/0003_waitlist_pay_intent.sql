-- Okio: would people pay? One anonymous question after joining the waitlist (no email stored with the answer).
create table if not exists public.waitlist_answers (
  id         bigint generated always as identity primary key,
  question   text not null check (char_length(question) <= 32),
  answer     text not null check (answer in ('yes', 'maybe', 'free')),
  source     text check (char_length(source) <= 64),
  created_at timestamptz not null default now()
);
alter table public.waitlist_answers enable row level security;
create policy "anyone can answer" on public.waitlist_answers for insert to anon, authenticated with check (char_length(question) <= 32);
-- read it in the dashboard: select * from pay_intent;
create or replace view public.pay_intent with (security_invoker = true) as
  select question, answer, count(*) as people from public.waitlist_answers group by 1, 2 order by 1, 2;
revoke all on public.pay_intent from anon, authenticated;
