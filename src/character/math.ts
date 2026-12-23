// Small pure helpers for the rig: vectors, two-bone IK, colour mixing, parameter blending.

export type V = { x: number; y: number };

export const RAD = Math.PI / 180;
export const v = (x: number, y: number): V => ({ x, y });
export const add = (a: V, b: V): V => v(a.x + b.x, a.y + b.y);
export const sub = (a: V, b: V): V => v(a.x - b.x, a.y - b.y);
export const mul = (a: V, k: number): V => v(a.x * k, a.y * k);
export const len = (a: V) => Math.hypot(a.x, a.y);
export const dot = (a: V, b: V) => a.x * b.x + a.y * b.y;
/** Rotates clockwise on screen (y points down) by `deg`. */
export const rot = (a: V, deg: number): V => {
  const c = Math.cos(deg * RAD);
  const s = Math.sin(deg * RAD);
  return v(a.x * c - a.y * s, a.x * s + a.y * c);
};

export const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** 0..1 -> 0..1, zero slope at both ends. */
export const smooth = (t: number) => {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
};
/** Slow start and end, using a sine. */
export const sineInOut = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(t, 0, 1));
export const easeOutCubic = (t: number) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);

/**
 * Two-bone IK in the plane. Returns the middle joint (elbow, knee) and the end point.
 * If the target is out of reach, the end point is the nearest reachable point.
 * `pref` points to the side the middle joint should bend towards.
 */
export function ik2(root: V, target: V, l1: number, l2: number, pref: V): { mid: V; end: V } {
  const to = sub(target, root);
  const dist = len(to);
  const dir = dist < 1e-6 ? v(0, 1) : mul(to, 1 / dist);
  const d = clamp(dist, Math.abs(l1 - l2) + 0.5, l1 + l2 - 0.01);
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const perp = v(-dir.y, dir.x);
  // Soft side choice: while `pref` is nearly parallel to the limb the joint goes through the
  // straight position, instead of flipping to the other side in one frame (that was a visible pop).
  const sign = clamp(dot(perp, pref) / 0.12, -1, 1);
  const base = add(root, mul(dir, a));
  return { mid: add(base, mul(perp, h * sign)), end: add(root, mul(dir, d)) };
}

const hex = (c: string) => {
  const n = parseInt(c.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

/** Mix two #rrggbb colours. t = 0 gives a, t = 1 gives b. */
export function mix(a: string, b: string, t: number): string {
  const [r1, g1, b1] = hex(a);
  const [r2, g2, b2] = hex(b);
  const to = (x: number, y: number) => Math.round(x + (y - x) * t).toString(16).padStart(2, "0");
  return `#${to(r1, r2)}${to(g1, g2)}${to(b1, b2)}`;
}

/** Blend two parameter trees of the same shape (numbers, arrays and objects). */
export function blend<T>(a: T, b: T, t: number): T {
  if (t <= 0) return a;
  if (t >= 1) return b;
  if (a === undefined && typeof b === "number") return lerp(0, b, t) as T;
  if (b === undefined && typeof a === "number") return lerp(a, 0, t) as T;
  if (typeof a === "number") return lerp(a, b as number, t) as T;
  if (Array.isArray(a)) return a.map((item, i) => blend(item, (b as unknown[])[i], t)) as T;
  if (a && typeof a === "object") {
    const out: Record<string, unknown> = {};
    for (const key of new Set([...Object.keys(a), ...Object.keys((b ?? {}) as object)])) out[key] = blend((a as Record<string, unknown>)[key], (b as Record<string, unknown>)[key], t);
    return out as T;
  }
  return (t < 0.5 ? a : b) as T;
}

/** Id that is safe inside url(#...). */
export const safeId = (raw: string) => raw.replace(/[^a-zA-Z0-9_-]/g, "_");
