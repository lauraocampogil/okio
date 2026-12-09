import { worlds } from '@/data/worlds';

/**
 * Map space shared by the 3D scene and the lesson stones laid over it.
 * x runs across the screen (0–390), y runs down the path. Each world is one tall section.
 */
export const MAP_W = 390;
export const WORLD_H = 1320;
export const TOP = 250; // room for the header above lesson 1
export const MAP_H = TOP + worlds.length * WORLD_H + 140;

export type Point = { x: number; y: number };

/** The winding pattern of the 10 stones inside one world (y relative to the world's top). */
const PATTERN: Point[] = [
  { x: 195, y: 120 },
  { x: 285, y: 235 },
  { x: 190, y: 350 },
  { x: 100, y: 465 },
  { x: 175, y: 580 },
  { x: 285, y: 700 },
  { x: 215, y: 815 },
  { x: 105, y: 930 },
  { x: 175, y: 1045 },
  { x: 195, y: 1170 },
];

export const worldTop = (w: number) => TOP + w * WORLD_H;

/** Where each lesson stone sits, world by world. */
export const spots: Point[][] = worlds.map((_, w) => PATTERN.map((p) => ({ x: p.x, y: worldTop(w) + p.y })));

/** All stones in path order, for drawing one continuous trail. */
export const allSpots: Point[] = spots.flat();

/** Which world is under a given map y. */
export function worldAt(y: number) {
  return Math.max(0, Math.min(worlds.length - 1, Math.floor((y - TOP + 200) / WORLD_H)));
}

/** A smooth trail through the stones, sampled as points (for the 3D ribbon and the 2D fallback). */
export function trail(points: Point[], step = 8): Point[] {
  const out: Point[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    const pull = (b.y - a.y) * 0.5;
    const c1 = { x: a.x, y: a.y + pull };
    const c2 = { x: b.x, y: b.y - pull };
    const len = Math.hypot(b.x - a.x, b.y - a.y);
    const n = Math.max(4, Math.round(len / step));
    for (let s = 0; s < n; s++) {
      const t = s / n;
      const u = 1 - t;
      out.push({
        x: u * u * u * a.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * b.x,
        y: u * u * u * a.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * b.y,
      });
    }
  }
  out.push(points[points.length - 1]);
  return out;
}

/** Same deterministic random numbers on every render, so the world never reshuffles. */
export function seeded(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
