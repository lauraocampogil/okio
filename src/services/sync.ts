import { supabase, ensureUser } from './supabase';

/**
 * Local-first sync. The phone is the source of truth: the app reads and writes AsyncStorage,
 * never waits for the network, and keeps working if the server is slow or down.
 * Progress is pushed to Supabase at most once every 15 seconds (and retried with back-off),
 * so even a very large number of people at once means few, small writes, one row per person.
 * Private things (the daily check-in notes) never leave the phone.
 */
type Syncable = Record<string, unknown> & { checkins?: unknown[] };

const MIN_GAP = 15_000;
let pending: Syncable | null = null;
let timer: ReturnType<typeof setTimeout> | null = null;
let lastPush = 0;
let failures = 0;

function strip(p: Syncable) {
  // keep only how you felt (a number), never what you wrote
  const checkins = Array.isArray(p.checkins) ? (p.checkins as { day: string; mood: number }[]).map(({ day, mood }) => ({ day, mood })) : [];
  return { ...p, checkins };
}

async function flush() {
  timer = null;
  if (!supabase || !pending) return;
  const data = strip(pending);
  pending = null;
  try {
    const uid = await ensureUser();
    if (!uid) throw new Error('no user');
    const { error } = await supabase.from('progress').upsert({ user_id: uid, data, updated_at: new Date().toISOString() });
    if (error) throw error;
    lastPush = Date.now();
    failures = 0;
  } catch {
    // keep the newest copy and try again later, waiting longer each time (max 5 min)
    pending = pending ?? data;
    failures++;
    schedule(Math.min(300_000, 5_000 * 2 ** failures));
  }
}

function schedule(delay: number) {
  if (timer) return;
  timer = setTimeout(flush, delay);
}

/** Called on every local change. Cheap: it only remembers the latest copy and schedules a push. */
export function queueSync(p: Syncable) {
  if (!supabase) return;
  pending = p;
  schedule(Math.max(0, MIN_GAP - (Date.now() - lastPush)));
}

/** On start: if the server has a newer copy (e.g. a new phone), return it so the app can use it. */
export async function pullProgress(localUpdatedAt: number): Promise<Syncable | null> {
  if (!supabase) return null;
  try {
    const uid = await ensureUser();
    if (!uid) return null;
    const { data, error } = await supabase.from('progress').select('data, updated_at').eq('user_id', uid).maybeSingle();
    if (error || !data) return null;
    return new Date(data.updated_at).getTime() > localUpdatedAt ? (data.data as Syncable) : null;
  } catch {
    return null;
  }
}
