import type { Pose } from './Okio';

/**
 * Where things sit on Okio, in a 1000×1000 box (the body image is square, drawn with resizeMode contain).
 * The eyes match EYES in okioArt.ts (200 box × 5), so glasses always land on them.
 */
const blob = {
  w: 1000,
  h: 1000,
  eyes: [
    [505, 395, 110, 110],
    [695, 395, 90, 90],
  ] as [number, number, number, number][],
  hat: [640, 250] as [number, number],
  neck: [640, 655, 300] as [number, number, number],
  tilt: 0,
};

export const rig: Record<Pose, typeof blob> = { wave: blob, mic: blob, head: blob, ball: { ...blob, eyes: [] } };

/** Map box pixels of a pose to the s×s box the picture is drawn in. */
export function place(pose: Pose, s: number) {
  const r = rig[pose];
  const k = s / Math.max(r.w, r.h);
  const ox = (s - r.w * k) / 2;
  const oy = (s - r.h * k) / 2;
  return { r, k, x: (px: number) => ox + px * k, y: (py: number) => oy + py * k, ox, oy };
}
