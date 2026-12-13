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
2. Set `PUBLIC_SUPABASE_URL` and `PUBLIC_SUPABASE_ANON_KEY` (locally in `.env`, on Cloudflare Pages in Settings > Environment variables).
3. Signups appear in the `waitlist` table; `waitlist_daily` counts them per day and source.
   Add `?utm_source=tiktok` (or `?ref=…`) to the links in your bios to see where people come from.

Without the two variables the form runs in preview mode and saves nothing.

## Deploy on Cloudflare Pages
Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git → `lauraocampogil/okio`.
- Root directory: `landing`
- Build command: `npm run build`
- Build output directory: `build`
- Environment variables (Production): `PUBLIC_SUPABASE_URL`, `PUBLIC_SUPABASE_ANON_KEY`, and `NODE_VERSION` = `22`

Every push to `main` redeploys. A custom domain (okio.app or similar) is added under the project's Custom domains.
