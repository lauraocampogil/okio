/** A tiny message box between the world picker and the route map: "scroll to this world". */
let pending: number | null = null;
const listeners = new Set<(w: number) => void>();

export function jumpToWorld(w: number) {
  pending = w;
  listeners.forEach((l) => l(w));
}

export function takePendingJump() {
  const w = pending;
  pending = null;
  return w;
}

export function onJump(fn: (w: number) => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
