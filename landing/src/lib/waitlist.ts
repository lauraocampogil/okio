/**
 * Adds an email to Okio's waitlist in Supabase, through the REST API with the public anon key.
 * The table only allows inserts (see supabase/migrations/0002_waitlist.sql), so the key reads nothing.
 */
const url = import.meta.env.PUBLIC_SUPABASE_URL as string | undefined;
const key = import.meta.env.PUBLIC_SUPABASE_ANON_KEY as string | undefined;

export const waitlistConnected = Boolean(url && key);

export type JoinResult = 'joined' | 'already' | 'preview' | 'invalid' | 'error';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function joinWaitlist(email: string, extra: { source?: string; ref?: string } = {}): Promise<JoinResult> {
  const clean = email.trim().toLowerCase();
  if (!EMAIL.test(clean) || clean.length > 254) return 'invalid';
  if (!waitlistConnected) return 'preview';
  try {
    const res = await fetch(`${url}/rest/v1/waitlist`, {
      method: 'POST',
      headers: {
        apikey: key!,
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal'
      },
      body: JSON.stringify({
        email: clean,
        source: extra.source?.slice(0, 64) ?? null,
        referrer: extra.ref?.slice(0, 200) ?? null,
        language: typeof navigator !== 'undefined' ? navigator.language.slice(0, 16) : null
      })
    });
    if (res.status === 409) return 'already';
    return res.ok ? 'joined' : 'error';
  } catch {
    return 'error';
  }
}

/** One anonymous answer: would you pay for Okio at this price? (yes / maybe / free). */
export async function answerPrice(answer: 'yes' | 'maybe' | 'free', source?: string): Promise<boolean> {
  if (!waitlistConnected) return true;
  try {
    const res = await fetch(`${url}/rest/v1/waitlist_answers`, {
      method: 'POST',
      headers: { apikey: key!, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify({ question: 'price_49_99_year', answer, source: source?.slice(0, 64) ?? null })
    });
    return res.ok;
  } catch {
    return false;
  }
}
