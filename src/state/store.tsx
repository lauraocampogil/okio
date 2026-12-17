import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { pullProgress, queueSync } from '@/services/sync';
import { track } from '@/services/analytics';

/**
 * Okio's real progress, saved on the device. Later this syncs to Supabase (anonymous account first),
 * so progress survives a reinstall; the shape here is what gets synced.
 *
 * Rules:
 * - Social battery: 5 bars. A wrong answer in a lesson costs one bar. One bar comes back every 30 minutes,
 *   a real-life mission refills it completely, and a full refill costs 50 coins.
 * - Coins: +10 per lesson (+5 if no mistakes), +20 per real mission, 10–40 from the daily chest,
 *   +30 per "¿Te atreves?" dare. Spent on Okio's outfits, a streak freeze and battery refills.
 * - Streak ("días sin esconderte"): a day counts when you finish a lesson or a real mission.
 *   Miss a day and the streak resets, unless you own a freeze, which is used up instead.
 * - Caring for Okio (like Finch): his mood slowly drops over the day. A daily check-in about how YOU feel,
 *   ants (5 coins), a pat, lessons and missions raise it. Lessons and missions also give him XP, so he grows.
 *   With a good mood he can go on a one-hour adventure and come back with coins and a story.
 */

export const BATTERY_MAX = 5;
export const BATTERY_MINUTES = 30;
export const REFILL_COST = 50;
export const FREEZE_COST = 60;
export const REWARD = { lesson: 10, perfect: 5, mission: 20, dare: 30 } as const;
export const SNACK_COST = 5;
export const ADVENTURE_MINUTES = 60;
export const ADVENTURE_MOOD = 70;
export type DecorSlot = 'wall' | 'window' | 'left' | 'right' | 'rug';
/** Coins from the ant game: one per two ants, at most this many, once every 30 min. */
export const PLAY_MAX_COINS = 15;
/** Okio grows with XP. */
export const STAGES = [
  { xp: 0, name: 'Bebé', okio: 'Soy pequeñito. Y ya opino de todo.' },
  { xp: 100, name: 'Pequeño', okio: 'He crecido. Mis escamas también. Mis opiniones, más.' },
  { xp: 300, name: 'Explorador', okio: 'Ya salgo de casa. A veces. Si hace bueno.' },
  { xp: 800, name: 'Leyenda', okio: 'Leyenda del small talk. Los pangolines me piden autógrafos.' },
];
export function stageOf(xp: number) {
  let i = 0;
  STAGES.forEach((s, n) => (xp >= s.xp ? (i = n) : null));
  return { index: i, ...STAGES[i], next: STAGES[i + 1] ?? null };
}

export type Profile = {
  name: string;
  okioName: string;
  focus: string; // world id the person most wants to improve
  why: string;
  comfort: number; // 1–5
  hard: string[];
  minutes: number;
  style: string; // style card id
};

export type Progress = {
  version: 1;
  onboarded: boolean;
  profile: Profile | null;
  createdAt: string; // day the season started (YYYY-MM-DD)
  lessonsDone: string[];
  missionsDone: string[];
  battery: number;
  batteryAt: number; // ms: when `battery` was last correct
  coins: number;
  coinsEarned: number;
  streak: number;
  bestStreak: number;
  lastActiveDay: string | null;
  activeDays: string[];
  freezes: number;
  owned: string[];
  wearing: string | null;
  chestDay: string | null;
  dare: { day: string; id: string; done: boolean } | null;
  seasonClaimed: number[];
  okioMood: number; // 0–100
  moodAt: number; // ms: when okioMood was last correct
  xp: number;
  checkins: { day: string; mood: number; note: string }[];
  lastPat: number;
  /** Decor bought for Okio's house, and what is placed in each spot. */
  decorOwned: string[];
  decor: Partial<Record<DecorSlot, string>>;
  /** When he last played the ant game (coins at most once every 30 min). */
  lastPlay: number;
  /** Best score per practice conversation (0–100). */
  practiced: Record<string, number>;
  /** What was done today, for the "Tu día" ring on Hoy: one conversation, one lesson, one real mission. */
  day?: { day: string; talk: boolean; lesson: boolean; mission: boolean };
  adventure: { until: number; storyId: number; coins: number } | null;
  lastStory: { storyId: number; coins: number } | null;
  settings: Settings;
  /** When this copy was last saved (ms), to know which copy is newer: the phone's or the server's. */
  savedAt: number;
};

export type Lang = 'es' | 'en' | 'fr' | 'nl' | 'de' | 'it' | 'pt';
export type Settings = { lang: Lang; reminders: boolean; reminderHour: number; reminderMinute?: number; streakAlerts: boolean; sounds: boolean; haptics: boolean; analytics: boolean };

const KEY = 'okio:progress:v1';

/** Today in the person's own time zone, as YYYY-MM-DD. */
export function today(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function daysBetween(a: string, b: string) {
  const [ay, am, ad] = a.split('-').map(Number);
  const [by, bm, bd] = b.split('-').map(Number);
  return Math.round((Date.UTC(by, bm - 1, bd) - Date.UTC(ay, am - 1, ad)) / 86_400_000);
}

function fresh(): Progress {
  return {
    version: 1,
    onboarded: false,
    profile: null,
    createdAt: today(),
    lessonsDone: [],
    missionsDone: [],
    battery: BATTERY_MAX,
    batteryAt: Date.now(),
    coins: 50,
    coinsEarned: 50,
    streak: 0,
    bestStreak: 0,
    lastActiveDay: null,
    activeDays: [],
    freezes: 0,
    owned: [],
    wearing: null,
    chestDay: null,
    dare: null,
    seasonClaimed: [],
    okioMood: 70,
    moodAt: Date.now(),
    xp: 0,
    checkins: [],
    lastPat: 0,
    decorOwned: [],
    decor: {},
    lastPlay: 0,
    practiced: {},
    adventure: null,
    lastStory: null,
    settings: { lang: 'es', reminders: true, reminderHour: 19, streakAlerts: true, sounds: true, haptics: true, analytics: true },
    savedAt: 0,
  };
}

/** Okio's mood drops one point every 12 minutes (about a full day from happy to grumpy). */
function decay(p: Progress, now = Date.now()): Progress {
  const lost = Math.floor((now - (p.moodAt ?? now)) / (12 * 60_000));
  if (lost <= 0) return p;
  return { ...p, okioMood: Math.max(0, p.okioMood - lost), moodAt: (p.moodAt ?? now) + lost * 12 * 60_000 };
}

/** Bring the battery up to date with the time that has passed. */
function regen(p: Progress, now = Date.now()): Progress {
  p = decay(p, now);
  if (p.battery >= BATTERY_MAX) return { ...p, batteryAt: now };
  const step = BATTERY_MINUTES * 60_000;
  const gained = Math.floor((now - p.batteryAt) / step);
  if (gained <= 0) return p;
  const battery = Math.min(BATTERY_MAX, p.battery + gained);
  return { ...p, battery, batteryAt: battery >= BATTERY_MAX ? now : p.batteryAt + gained * step };
}

/** If yesterday was missed, use a freeze or reset the streak (shown as soon as the app opens). */
function checkStreak(p: Progress): Progress {
  if (!p.lastActiveDay || p.streak === 0) return p;
  const gap = daysBetween(p.lastActiveDay, today());
  if (gap <= 1) return p;
  if (p.freezes > 0 && gap === 2) {
    // the freeze covers yesterday: count it as active so today keeps the streak going
    const d = new Date();
    d.setDate(d.getDate() - 1);
    return { ...p, freezes: p.freezes - 1, lastActiveDay: today(d) };
  }
  return { ...p, streak: 0 };
}

/** Record today as an active day (a lesson or a real mission was finished). */
/** Ticks one part of today's ring (resets on a new day). */
function tick(p: Progress, part: 'talk' | 'lesson' | 'mission'): Progress {
  const t = today();
  const d = p.day?.day === t ? p.day : { day: t, talk: false, lesson: false, mission: false };
  return { ...p, day: { ...d, [part]: true } };
}

function markActive(p: Progress): Progress {
  const t = today();
  if (p.lastActiveDay === t) return p;
  const gap = p.lastActiveDay ? daysBetween(p.lastActiveDay, t) : Infinity;
  const streak = gap === 1 ? p.streak + 1 : 1;
  return {
    ...p,
    streak,
    bestStreak: Math.max(p.bestStreak, streak),
    lastActiveDay: t,
    activeDays: p.activeDays.includes(t) ? p.activeDays : [...p.activeDays, t],
  };
}

function cheer(p: Progress, mood: number, xp: number): Progress {
  return { ...p, okioMood: Math.min(100, p.okioMood + mood), xp: p.xp + xp };
}

function earn(p: Progress, n: number): Progress {
  return { ...p, coins: p.coins + n, coinsEarned: p.coinsEarned + n };
}

type Store = {
  ready: boolean;
  /** After signing in with Apple or Google: keep whichever progress is further along (this phone or the account). */
  afterSignIn: () => Promise<void>;
  p: Progress;
  /** Minutes until the next battery bar, or null when full. */
  nextBarIn: number | null;
  loseBattery: () => void;
  refillBattery: () => boolean;
  finishLesson: (id: string, mistakes: number) => { coins: number; streakUp: boolean };
  finishMission: (id: string) => void;
  openChest: () => number | null;
  setDare: (id: string) => void;
  finishDare: () => void;
  /** End of a practice conversation: coins the first time, mood and XP every time. Returns the coins earned. */
  finishPractice: (id: string, score: number) => number;
  buy: (id: string, price: number) => boolean;
  buyFreeze: () => boolean;
  wear: (id: string | null) => void;
  completeOnboarding: (profile: Profile) => void;
  skipTo: (ids: string[]) => void;
  claimSeason: (day: number, coins: number) => void;
  checkIn: (mood: number, note: string) => void;
  feed: () => boolean;
  pat: () => boolean;
  buyDecor: (id: string, price: number, slot: DecorSlot) => boolean;
  placeDecor: (slot: DecorSlot, id: string | null) => void;
  /** End of an ant game: cheers Okio up and returns the coins earned (0 if played less than 30 min ago). */
  play: (ants: number) => number;
  sendOnAdventure: (storyCount: number) => boolean;
  collectAdventure: () => void;
  reset: () => void;
  setSettings: (s: Partial<Settings>) => void;
};

const Ctx = createContext<Store | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [p, setP] = useState<Progress>(fresh);
  const [ready, setReady] = useState(false);
  const [now, setNow] = useState(Date.now());
  const loaded = useRef(false);

  // load once, then catch up battery and streak
  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        const saved = raw ? (JSON.parse(raw) as Progress) : null;
        const local = saved?.version === 1 ? { ...fresh(), ...saved, settings: { ...fresh().settings, ...saved.settings } } : fresh();
        setP(checkStreak(regen(local)));
        // in the background: if the server has a newer copy (new phone, reinstall), use it
        pullProgress(local.savedAt)
          .then((remote) => {
            if (remote && (remote as Partial<Progress>).version === 1) {
              setP((cur) => checkStreak(regen({ ...fresh(), ...(remote as Partial<Progress>), checkins: cur.checkins, settings: cur.settings })));
            }
          })
          .catch(() => {});
      })
      .catch(() => {})
      .finally(() => {
        loaded.current = true;
        setReady(true);
      });
  }, []);

  // save every change (after the first load, so we never overwrite saved progress with a blank one)
  useEffect(() => {
    if (!loaded.current) return;
    const copy = { ...p, savedAt: Date.now() };
    AsyncStorage.setItem(KEY, JSON.stringify(copy)).catch(() => {});
    queueSync(copy);
  }, [p]);

  // a slow clock for the battery
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 20_000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    setP((cur) => {
      const next = regen(cur, now);
      return next === cur ? cur : next;
    });
  }, [now]);

  const update = useCallback((fn: (cur: Progress) => Progress) => setP((cur) => fn(regen(cur))), []);

  const afterSignIn = useCallback(async () => {
    const remote = (await pullProgress(0).catch(() => null)) as Partial<Progress> | null;
    setP((cur) =>
      remote && remote.version === 1 && (remote.xp ?? 0) > cur.xp
        ? checkStreak(regen({ ...fresh(), ...remote, checkins: cur.checkins, settings: cur.settings }))
        : { ...cur }, // a new copy is saved and pushed to the account
    );
  }, []);

  const store = useMemo<Store>(() => {
    const nextBarIn =
      p.battery >= BATTERY_MAX ? null : Math.max(1, Math.ceil((p.batteryAt + BATTERY_MINUTES * 60_000 - now) / 60_000));
    return {
      ready,
      afterSignIn,
      p,
      nextBarIn,
      loseBattery: () =>
        update((cur) => ({ ...cur, battery: Math.max(0, cur.battery - 1), batteryAt: cur.battery >= BATTERY_MAX ? Date.now() : cur.batteryAt })),
      refillBattery: () => {
        if (p.coins < REFILL_COST || p.battery >= BATTERY_MAX) return false;
        update((cur) => ({ ...cur, coins: cur.coins - REFILL_COST, battery: BATTERY_MAX, batteryAt: Date.now() }));
        return true;
      },
      finishLesson: (id, mistakes) => {
        const first = !p.lessonsDone.includes(id);
        const coins = first ? REWARD.lesson + (mistakes === 0 ? REWARD.perfect : 0) : 2;
        const streakUp = p.lastActiveDay !== today();
        update((cur) => cheer(tick(markActive(earn({ ...cur, lessonsDone: first ? [...cur.lessonsDone, id] : cur.lessonsDone }, coins)), 'lesson'), 10, first ? 10 : 2));
        track('lesson_done', { lesson: id, mistakes, first });
        return { coins, streakUp };
      },
      finishMission: (id) => {
        track('mission_done', { lesson: id });
        update((cur) =>
          cur.missionsDone.includes(id)
            ? cur
            : cheer(tick(markActive(earn({ ...cur, missionsDone: [...cur.missionsDone, id], battery: BATTERY_MAX, batteryAt: Date.now() }, REWARD.mission)), 'mission'), 20, 25),
        );
      },
      openChest: () => {
        if (p.chestDay === today()) return null;
        const n = 10 + Math.floor(Math.random() * 7) * 5; // 10–40
        update((cur) => earn({ ...cur, chestDay: today() }, n));
        track('chest_open', { coins: n });
        return n;
      },
      setDare: (id) => update((cur) => ({ ...cur, dare: { day: today(), id, done: false } })),
      finishPractice: (id, score) => {
        const first = p.practiced?.[id] === undefined;
        const coins = first ? 20 : score > (p.practiced?.[id] ?? 0) ? 5 : 0;
        update((cur) => cheer(tick(markActive(earn({ ...cur, practiced: { ...(cur.practiced ?? {}), [id]: Math.max(score, cur.practiced?.[id] ?? 0) } }, coins)), 'talk'), 15, 20));
        track('practice_done', { scenario: id, score });
        return coins;
      },
      finishDare: () => {
        track('dare_done');
        update((cur) => (cur.dare && !cur.dare.done ? markActive(earn({ ...cur, dare: { ...cur.dare, done: true } }, REWARD.dare)) : cur));
      },
      buy: (id, price) => {
        if (p.owned.includes(id) || p.coins < price) return false;
        update((cur) => ({ ...cur, coins: cur.coins - price, owned: [...cur.owned, id], wearing: id }));
        track('outfit_buy', { item: id, price });
        return true;
      },
      buyFreeze: () => {
        if (p.coins < FREEZE_COST) return false;
        update((cur) => ({ ...cur, coins: cur.coins - FREEZE_COST, freezes: cur.freezes + 1 }));
        return true;
      },
      wear: (id) => update((cur) => ({ ...cur, wearing: id })),
      completeOnboarding: (profile) => {
        track('onboarding_done', { style: profile.style, focus: profile.focus, minutes: profile.minutes });
        update((cur) => ({ ...cur, onboarded: true, profile }));
      },
      skipTo: (ids) => update((cur) => ({ ...cur, lessonsDone: Array.from(new Set([...cur.lessonsDone, ...ids])) })),
      claimSeason: (day, coins) => update((cur) => (cur.seasonClaimed.includes(day) ? cur : earn({ ...cur, seasonClaimed: [...cur.seasonClaimed, day] }, coins))),
      checkIn: (mood, note) =>
        update((cur) =>
          cur.checkins.some((c) => c.day === today()) ? cur : cheer({ ...cur, checkins: [...cur.checkins, { day: today(), mood, note }] }, 30, 10),
        ),
      feed: () => {
        if (p.coins < SNACK_COST) return false;
        update((cur) => cheer({ ...cur, coins: cur.coins - SNACK_COST }, 15, 0));
        track('okio_care', { action: 'feed' });
        return true;
      },
      pat: () => {
        if (Date.now() - p.lastPat < 10 * 60_000) return false;
        update((cur) => cheer({ ...cur, lastPat: Date.now() }, 5, 1));
        return true;
      },
      buyDecor: (id, price, slot) => {
        if (p.decorOwned.includes(id) || p.coins < price) return false;
        update((cur) => ({ ...cur, coins: cur.coins - price, decorOwned: [...cur.decorOwned, id], decor: { ...cur.decor, [slot]: id } }));
        track('decor_buy', { item: id, price });
        return true;
      },
      placeDecor: (slot, id) => update((cur) => ({ ...cur, decor: { ...cur.decor, [slot]: id ?? undefined } })),
      play: (ants) => {
        const fresh30 = Date.now() - (p.lastPlay ?? 0) >= 30 * 60_000;
        const coins = fresh30 ? Math.min(PLAY_MAX_COINS, Math.floor(ants / 2)) : 0;
        update((cur) => cheer(earn({ ...cur, lastPlay: fresh30 ? Date.now() : cur.lastPlay }, coins), Math.min(15, 5 + ants), 2));
        track('okio_care', { action: 'play', ants, coins });
        return coins;
      },
      sendOnAdventure: (storyCount) => {
        if (p.adventure || p.okioMood < ADVENTURE_MOOD) return false;
        const storyId = Math.floor(Math.random() * storyCount);
        const coins = 15 + Math.floor(Math.random() * 4) * 5;
        update((cur) => ({ ...cur, okioMood: Math.max(0, cur.okioMood - 20), adventure: { until: Date.now() + ADVENTURE_MINUTES * 60_000, storyId, coins } }));
        return true;
      },
      collectAdventure: () =>
        update((cur) =>
          cur.adventure && cur.adventure.until <= Date.now()
            ? cheer(earn({ ...cur, lastStory: { storyId: cur.adventure.storyId, coins: cur.adventure.coins }, adventure: null }, cur.adventure.coins), 5, 15)
            : cur,
        ),
      reset: () => setP(fresh()),
      setSettings: (next) => setP((cur) => ({ ...cur, settings: { ...cur.settings, ...next } })),
    };
  }, [p, ready, now, update, afterSignIn]);

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useProgress() {
  const s = useContext(Ctx);
  if (!s) throw new Error('useProgress must be used inside ProgressProvider');
  return s;
}
