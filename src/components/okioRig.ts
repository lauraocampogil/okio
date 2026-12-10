import type { Pose } from './Okio';

/**
 * Measured points on each Okio drawing, in source pixels: image size, eye boxes (x, y, w, h),
 * where a hat sits, where the neck is (x, y, width) and how much the head tilts.
 * Used for blinking and to put clothes exactly where they belong.
 */
export const rig: Record<
  Pose,
  { w: number; h: number; eyes: [number, number, number, number][]; hat: [number, number]; neck: [number, number, number]; tilt: number }
> = {
  wave: { w: 600, h: 584, eyes: [[114, 160, 48, 25], [257, 165, 67, 36]], hat: [250, 34], neck: [222, 272, 190], tilt: 4 },
  mic: { w: 547, h: 600, eyes: [[44, 166, 52, 29], [196, 169, 65, 38]], hat: [190, 34], neck: [160, 274, 180], tilt: 1 },
  ball: { w: 600, h: 590, eyes: [], hat: [285, 30], neck: [300, 470, 200], tilt: 0 },
  head: { w: 600, h: 576, eyes: [[53, 259, 78, 54], [280, 265, 106, 58]], hat: [300, 44], neck: [240, 556, 280], tilt: 1 },
};

/** Map source pixels of a pose to the s×s box the picture is drawn in (resizeMode contain). */
export function place(pose: Pose, s: number) {
  const r = rig[pose];
  const k = s / Math.max(r.w, r.h);
  const ox = (s - r.w * k) / 2;
  const oy = (s - r.h * k) / 2;
  return { r, k, x: (px: number) => ox + px * k, y: (py: number) => oy + py * k, ox, oy };
}
