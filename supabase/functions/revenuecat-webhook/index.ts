// RevenueCat webhook -> Supabase. Keeps `subscriptions` up to date and logs every event
// in `subscription_events` (trials, purchases, renewals, cancellations, expirations).
// Deploy: supabase functions deploy revenuecat-webhook --no-verify-jwt
// Secrets: supabase secrets set REVENUECAT_WEBHOOK_AUTH=<a long random string>
// In RevenueCat: Integrations > Webhooks > URL = <project>/functions/v1/revenuecat-webhook,
// Authorization header = the same random string.
import { createClient } from 'npm:@supabase/supabase-js@2';

const supabase = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
const AUTH = Deno.env.get('REVENUECAT_WEBHOOK_AUTH') ?? '';

const STATUS: Record<string, string> = {
  INITIAL_PURCHASE: 'active',
  RENEWAL: 'active',
  UNCANCELLATION: 'active',
  PRODUCT_CHANGE: 'active',
  NON_RENEWING_PURCHASE: 'lifetime',
  CANCELLATION: 'cancelled',
  EXPIRATION: 'expired',
  BILLING_ISSUE: 'billing_issue',
};

const uuid = /^[0-9a-f-]{36}$/i;

Deno.serve(async (req) => {
  if (!AUTH || req.headers.get('Authorization') !== AUTH) return new Response('unauthorized', { status: 401 });
  let body: { event?: Record<string, unknown> };
  try {
    body = await req.json();
  } catch {
    return new Response('bad json', { status: 400 });
  }
  const e = body.event ?? {};
  const type = String(e.type ?? '');
  const appUser = String(e.app_user_id ?? '');
  const userId = uuid.test(appUser) ? appUser : null; // the app logs in to RevenueCat with the Supabase user id
  const ms = (k: string) => (typeof e[k] === 'number' ? new Date(e[k] as number).toISOString() : null);

  // log the event once (RevenueCat retries; event ids are unique)
  await supabase.from('subscription_events').upsert(
    {
      event_id: String(e.id ?? crypto.randomUUID()),
      user_id: userId,
      type,
      product_id: (e.product_id as string) ?? null,
      period_type: (e.period_type as string) ?? null,
      price_eur: typeof e.price === 'number' ? e.price : null,
      happened_at: ms('event_timestamp_ms') ?? new Date().toISOString(),
    },
    { onConflict: 'event_id', ignoreDuplicates: true },
  );

  if (userId && STATUS[type]) {
    const trial = e.period_type === 'TRIAL' && type === 'INITIAL_PURCHASE';
    await supabase.from('subscriptions').upsert({
      user_id: userId,
      status: trial ? 'trial' : STATUS[type],
      product_id: (e.product_id as string) ?? null,
      store: (e.store as string)?.toLowerCase() ?? null,
      started_at: ms('purchased_at_ms'),
      expires_at: ms('expiration_at_ms'),
      cancelled_at: type === 'CANCELLATION' ? new Date().toISOString() : null,
      updated_at: new Date().toISOString(),
    });
  }
  return new Response('ok');
});
