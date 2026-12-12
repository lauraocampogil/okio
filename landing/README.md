# Okio landing page (waitlist)

SvelteKit, built as static files. English. Same tokens as the app (`../src/theme.ts`).

## Run
```bash
npm install
cp .env.example .env   # fill in Okio's Supabase URL and anon key
npm run dev
```

## Waitlist
1. Apply `../supabase/migrations/0002_waitlist.sql` (`npx supabase db push` from the repo root).
2. Set `PUBLIC_SUPABASE_URL` and `PUBLIC_SUPABASE_ANON_KEY` (locally in `.env`, on Vercel in Project settings > Environment Variables).
3. Signups appear in the `waitlist` table; `waitlist_daily` counts them per day and source.
   Add `?utm_source=tiktok` (or `?ref=…`) to the links in your bios to see where people come from.

Without the two variables the form runs in preview mode and saves nothing.

## Deploy on Vercel
New project → root directory `landing` → framework SvelteKit → output `build`. Add the two variables.
