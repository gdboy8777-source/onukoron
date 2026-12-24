// Body geometry: silhouettes from cross-sections, and limbs with form. Pure functions, no React.
//
// A body part is a stack of cross-sections (ellipses with a lateral half-width `a`, a depth to the
// front `f` and to the back `b`, and a forward shift `c`). Looking at it from the angle `yaw` (0 front,
// 90 side, 180 back) the outline is the left and right extreme of every section. The same
// cross-sections give the front, quarter, side and back view of one body; nothing is squeezed.
import { RAD, v } from "./math";
import type { V } from "./math";

export type Sec = { y: number; a: number; f: number; b: number; c: number };

const N = 28;
const COS = Array.from({ length: N }, (_, k) => Math.cos((k / N) * 2 * Math.PI));
const SIN = Array.from({ length: N }, (_, k) => Math.sin((k / N) * 2 * Math.PI));

/** Left and right edge of a section on the screen, seen at `yaw` degrees. `g` makes it bigger all round. */
export function extent(s: Sec, yaw: number, g = 0): [number, number] {
  const cs = Math.cos(yaw * RAD);
  const sn = Math.sin(yaw * RAD);
  let lo = Infinity;
  let hi = -Infinity;
  for (let k = 0; k < N; k++) {
    const u = (s.a + g) * COS[k];
    const w = SIN[k] > 0 ? (s.f + g) * SIN[k] : (s.b + g) * SIN[k];
    const x = u * cs + (w + s.c) * sn;
    if (x < lo) lo = x;
    if (x > hi) hi = x;
  }
  return [lo, hi];
}

/** A point on the front surface at lateral position `u` (-1..1 of the half-width). Also tells if it faces the viewer. */
export function frontPoint(s: Sec, u: number, yaw: number, g = 0): { x: number; vis: number } {
  const cs = Math.cos(yaw * RAD);
  const sn = Math.sin(yaw * RAD);
  const a = s.a + g;
  const f = s.f + g;
  const ww = Math.sqrt(Math.max(0, 1 - u * u));
  const x = u * a * cs + (f * ww + s.c) * sn;
  // Outward normal times the direction to the viewer: positive means the point is seen.
  const vis = ww * cs - u * (f / a) * sn;
  return { x, vis };
}

/** Linear blend of two sections at height y. */
export function secAt(secs: Sec[], y: number): Sec {
  if (y <= secs[0].y) return { ...secs[0], y };
  for (let i = 1; i < secs.length; i++) {
    if (y <= secs[i].y) {
      const A = secs[i - 1];
      const B = secs[i];
      const t = (y - A.y) / (B.y - A.y || 1);
      const L = (p: number, q: number) => p + (q - p) * t;
      return { y, a: L(A.a, B.a), f: L(A.f, B.f), b: L(A.b, B.b), c: L(A.c, B.c) };
    }
  }
  return { ...secs[secs.length - 1], y };
}

/** The sections down to height `y`, with a last one at exactly `y`. Optionally also starting below `y0`. */
export function cutSecs(secs: Sec[], y: number, y0 = -Infinity): Sec[] {
  const out = secs.filter((s) => s.y < y && s.y > y0);
  if (y0 > -Infinity) out.unshift(secAt(secs, y0));
  out.push(secAt(secs, y));
  return out;
}

const f1 = (n: number) => n.toFixed(1);
const P = (p: V) => `${f1(p.x)} ${f1(p.y)}`;

/** Smooth open curve through the points (Catmull-Rom as cubic segments). Continues a path: no "M". */
export function cr(pts: V[]): string {
  let d = "";
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1 = v(p1.x + (p2.x - p0.x) / 6, p1.y + (p2.y - p0.y) / 6);
    const c2 = v(p2.x - (p3.x - p1.x) / 6, p2.y - (p3.y - p1.y) / 6);
    d += ` C ${P(c1)} ${P(c2)} ${P(p2)}`;
  }
  return d;
}

/** Open smooth curve, with its own "M". */
export const curve = (pts: V[]) => (pts.length < 2 ? "" : `M ${P(pts[0])}${cr(pts)}`);

export type Outline = { d: string; left: V[]; right: V[] };

/**
 * Closed outline of stacked sections. `yawAt` gives the angle at a height (the chest turns against the
 * hips). The bottom edge curves down by `sag`; the top edge is flat.
 */
export function outline(secs: Sec[], yawAt: (y: number) => number, g = 0, sag = 8, ring?: V[]): Outline {
  const left: V[] = [];
  const right: V[] = [];
  for (const s of secs) {
    const [lo, hi] = extent(s, yawAt(s.y), g);
    left.push(v(lo, s.y));
    right.push(v(hi, s.y));
  }
  const last = secs.length - 1;
  const mx = (left[last].x + right[last].x) / 2;
  const d =
    `M ${P(left[0])}${cr(left)} Q ${f1(mx)} ${f1(left[last].y + sag)} ${P(right[last])}` +
    `${cr([...right].reverse())}` +
    (ring && ring.length > 2
      ? (() => {
          // the top edge is the neckline: the neck shows through a real opening, no flat cut across it
          const r = [...ring].sort((p, q) => p.x - q.x).reverse();
          return ` L ${P(r[0])}${cr(r)} L ${P(left[0])} Z`;
        })()
      : " Z");
  return { d, left, right };
}

/** A half width on each side of a limb at a place `t` along its two bones (0..1 first bone, 1..2 second). */
export type Stn = { t: number; a: number; b: number };

export type Limb = { d: string; edgeA: string; edgeB: string; shade: (side: 1 | -1, frac: number) => string; at: (t: number) => V; dirAt: (t: number) => V; normalAt: (t: number) => V };

/**
 * A limb of two bones, with width that changes along it: `a` is the side towards the front in a side
 * view (+x when the limb hangs down), `b` the back. Joints get a mitre so the knee or elbow keeps its width.
 */
export function limb(A: V, B: V, C: V, stations: Stn[], g = 0, tFrom = -Infinity, tTo = Infinity): Limb {
  const seg = (t: number) => (t <= 1 ? [A, B, t] : [B, C, t - 1]) as [V, V, number];
  const at = (t: number) => {
    const [p, q, k] = seg(t);
    return v(p.x + (q.x - p.x) * k, p.y + (q.y - p.y) * k);
  };
  const unit = (p: V, q: V) => {
    const l = Math.hypot(q.x - p.x, q.y - p.y) || 1;
    return v((q.x - p.x) / l, (q.y - p.y) / l);
  };
  const d1 = unit(A, B);
  const d2 = unit(B, C);
  const dirAt = (t: number) => {
    const u = Math.min(1, Math.max(0, (t - 0.86) / 0.28));
    const w = u * u * (3 - 2 * u); // turn over the joint in a short stretch: a round elbow, not a mitre
    const x = d1.x + (d2.x - d1.x) * w;
    const y = d1.y + (d2.y - d1.y) * w;
    const l = Math.hypot(x, y) || 1;
    return v(x / l, y / l);
  };
  const normalAt = (t: number) => {
    const dd = dirAt(t);
    return v(dd.y, -dd.x);
  };
  // Extra stations round the joint, with widths interpolated from the given ones.
  const base = [...stations].sort((p, q) => p.t - q.t);
  const wAt = (t: number) => {
    let lo = base[0];
    let hi = base[base.length - 1];
    for (const s of base) {
      if (s.t <= t) lo = s;
      if (s.t >= t) { hi = s; break; }
    }
    const m = hi.t === lo.t ? 0 : (t - lo.t) / (hi.t - lo.t);
    return { t, a: lo.a + (hi.a - lo.a) * m, b: lo.b + (hi.b - lo.b) * m };
  };
  const all = [...base];
  for (const t of [0.88, 0.94, 1, 1.06, 1.12]) if (!all.some((s) => Math.abs(s.t - t) < 0.01) && t >= base[0].t && t <= base[base.length - 1].t) all.push(wAt(t));
  all.sort((p, q) => p.t - q.t);
  const A_: V[] = [];
  const B_: V[] = [];
  const used = all.filter((s) => s.t >= tFrom - 1e-6 && s.t <= tTo + 1e-6);
  for (const s of used) {
    const p = at(s.t);
    const n = normalAt(s.t);
    A_.push(v(p.x + n.x * (s.a + g), p.y + n.y * (s.a + g)));
    B_.push(v(p.x - n.x * (s.b + g), p.y - n.y * (s.b + g)));
  }
  const d = `M ${P(A_[0])}${cr(A_)} L ${P(B_[B_.length - 1])}${cr([...B_].reverse())} Z`;
  // Hard-edged shade: the part of one side of the limb from `frac` of the half-width (from the middle line) to the edge.
  const shade = (side: 1 | -1, frac: number) => {
    const edge = side > 0 ? A_ : B_;
    const inner = used.map((s, i) => {
      const p = at(s.t);
      return v(p.x + (edge[i].x - p.x) * frac, p.y + (edge[i].y - p.y) * frac);
    });
    return `M ${P(inner[0])}${cr(inner)} L ${P(edge[edge.length - 1])}${cr([...edge].reverse())} Z`;
  };
  return { d, edgeA: curve(A_), edgeB: curve(B_), shade, at, dirAt, normalAt };
}

/** Which side of a limb is on the inside of its bend: +1 for the `a` side, -1 for the `b` side. */
export function bendSide(A: V, B: V, C: V): number {
  const cross = (B.x - A.x) * (C.y - B.y) - (B.y - A.y) * (C.x - B.x);
  return cross > 0 ? -1 : 1;
}

/** Closed polygon through points, as a path (straight edges). */
export const poly = (pts: V[]) => `M ${pts.map(P).join(" L ")} Z`;
export const pt = P;
