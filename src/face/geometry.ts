/**
 * The head as a small solid, so that every view (front, quarter, side, back and all between) comes
 * from the SAME head. Nothing here is a drawing of one view.
 *
 * Head space: origin = middle of the head, y down, y = -190 top of the skull, y = 190 bottom of the chin.
 * At each height y the head is a section made of two half ellipses: lateral half width `a`, front
 * depth `zf` (face plane) and back depth `zb`. The sections stack into a skull, forehead, cheekbones,
 * jaw and chin. Turning the head by `yaw` rotates this solid; its outline (silhouette) at each height is
 *   right = sqrt((a cos)^2 + (zf sin)^2),  left = -sqrt((a cos)^2 + (zb sin)^2)   (yaw > 0, face to the right).
 * `Turn` 1 = 45 degrees, 2 = 90 degrees (a true profile), 4 = 180 degrees (the back of the head).
 */
import type { CharacterDesign } from "../shared/types";

export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
export const smooth = (x: number) => {
  const t = clamp(x, 0, 1);
  return t * t * (3 - 2 * t);
};

export const YAW_PER_TURN = Math.PI / 4;
export const SKULL_TOP = -190;
export const SKULL_BOTTOM = 190;

/**
 * The animator's three-quarter cheat: in the sheet the quarter face is wider than a plain turned solid (far edge 157,
 * far eye 140, nose tip 150). So the lower face bulges forward between the front and the side, and not at all in the
 * front, side or back views. It fades out above the brow so that the hair needs no change.
 */
export const QUARTER_BULGE = 0.47;
export const bulge = (y: number, yaw: number) => {
  const a = Math.abs(yaw);
  if (a >= Math.PI / 2) return 1;
  const w = Math.sin(2 * a) ** 2;
  // Strongest at the eyes and the cheek, gone at the mouth and the chin (sheet: eyes 62/140, nose tip 150, mouth 105).
  return 1 + QUARTER_BULGE * smooth((y + 70) / 60) * (1 - smooth((y - 30) / 100)) * w;
};

/** The face is flatter across the front than an ellipse: a super-ellipse of this power (2 = ellipse). */
export const FACE_POWER = 2.5;
const faceZ = (zf: number, a: number, x0: number) => {
  const r = Math.min(1, Math.abs(x0) / Math.max(a, 1));
  return zf * Math.pow(Math.max(0, 1 - Math.pow(r, FACE_POWER)), 1 / FACE_POWER);
};
/** Screen extent of the front half of a section turned by an angle with cos `c`, sin `s`: the farthest point of the face curve. */
const frontExtent = (a: number, zf: number, c: number, s: number) => {
  const ac = Math.abs(c), as = Math.abs(s);
  if (as < 1e-4) return a * ac;
  let best = 0;
  for (let i = 0; i <= 28; i++) {
    const u = i / 28;
    best = Math.max(best, a * u * ac + faceZ(zf, a, a * u) * as);
  }
  return best;
};

/**
 * The underside of the jaw rises from the chin towards the ear when the head is seen from the side. The solid has no
 * such slope, so the back edge of the lower head is moved forward there. Zero in the front view.
 */
export const jawLift = (y: number, th: number) => {
  const a = Math.abs(th);
  const k = a <= Math.PI / 2 ? Math.sin(a) : Math.max(0, 1 - (a - Math.PI / 2) / (Math.PI / 4)) * Math.sin(a);
  return 70 * smooth((y - 115) / 75) * k;
};

export type Section = { a: number; zf: number; zb: number };
export type Shape = { y0: number; y1: number; at: (y: number) => Section };
/** y, half width, front depth, back depth. */
export type Key = [number, number, number, number];

/** Smooth curve through points that never overshoots (Fritsch-Carlson). */
export const monotone = (xs: number[], ys: number[]) => {
  const n = xs.length;
  const d: number[] = [];
  const m: number[] = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) d[i] = (ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]);
  m[0] = d[0];
  m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) {
    if (d[i] === 0) { m[i] = 0; m[i + 1] = 0; continue; }
    const al = m[i] / d[i], be = m[i + 1] / d[i];
    const s = al * al + be * be;
    if (s > 9) { const tau = 3 / Math.sqrt(s); m[i] = tau * al * d[i]; m[i + 1] = tau * be * d[i]; }
  }
  return (x: number) => {
    const xc = clamp(x, xs[0], xs[n - 1]);
    let i = 0;
    while (i < n - 2 && xc > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i];
    const t = (xc - xs[i]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1];
  };
};

/** Turns key points into a shape, sampled every 2 px. Outside the range the head has no width. */
export const shapeFrom = (keys: Key[]): Shape => {
  const ys = keys.map((k) => k[0]);
  const fa = monotone(ys, keys.map((k) => k[1]));
  const ff = monotone(ys, keys.map((k) => k[2]));
  const fb = monotone(ys, keys.map((k) => k[3]));
  const y0 = ys[0], y1 = ys[ys.length - 1];
  const N = Math.round((y1 - y0) / 2);
  const table: Section[] = [];
  for (let i = 0; i <= N; i++) {
    const y = y0 + (i / N) * (y1 - y0);
    table.push({ a: Math.max(0, fa(y)), zf: Math.max(0, ff(y)), zb: Math.max(0, fb(y)) });
  }
  return {
    y0, y1,
    at: (y: number) => {
      if (y <= y0 || y >= y1) return { a: 0, zf: 0, zb: 0 };
      const f = ((y - y0) / (y1 - y0)) * N;
      const i = Math.min(N - 1, Math.floor(f));
      const t = f - i, p = table[i], q = table[i + 1];
      return { a: p.a + (q.a - p.a) * t, zf: p.zf + (q.zf - p.zf) * t, zb: p.zb + (q.zb - p.zb) * t };
    },
  };
};

// The standard adult skull. The face plane `zf` has the forehead, the eye sockets, the upper lip and the
// chin built in; the nose and the lips stand out of it as their own parts.
const BASE: Key[] = [
  // y, half width a, front depth zf, back depth zb. Traced on the grid of docs/style/HEAD.md (Nora, jaw factor 0.94):
  // front view cheek 108 at y 50 and jaw 85 at y 120; side view forehead 142 at y -40, eye plane 115, chin 137 at y 184.
  [-190, 0, 0, 0],
  [-184, 46, 36, 52],
  [-168, 88, 76, 100],
  [-140, 116, 112, 140],
  [-100, 126, 130, 160],
  [-60, 122, 140, 168],
  [-40, 118, 143, 168],
  [-8, 113, 109, 164],
  [20, 110, 108, 150],
  [50, 110, 124, 124],
  [85, 103, 134, 92],
  [120, 90, 142, 58],
  [150, 66, 141, 30],
  [172, 42, 140, 12],
  [184, 24, 137, 4],
  [190, 0, 100, 0],
];

const cache = new Map<string, Shape>();

/** The skull of a design: `skull`, age and `figure` change it. */
export const skullOf = (design: CharacterDesign): Shape => {
  const sk = design.skull ?? { width: 1, jaw: 1, chin: 1 };
  const key = `${design.id}|${design.age}|${design.figure ?? ""}|${sk.width}|${sk.jaw}|${sk.chin}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const child = design.age === "child", elder = design.age === "elder", masc = design.figure === "masculine";
  const keys = BASE.map(([y, a0, zf0, zb0]): Key => {
    const lower = smooth((y - 10) / 120); // 0 at the cheekbones, 1 at the jaw
    const chinZone = smooth((y - 110) / 70);
    let a = a0 * sk.width * (1 + (sk.jaw - 1) * lower);
    let zf = zf0, zb = zb0;
    zf *= 1 + (sk.chin - 1) * 0.7 * chinZone;
    if (child) { a *= 1.22 - 0.14 * lower; zf *= 1 - 0.05 * lower; zb *= 1.02; }
    if (masc) { a *= 1 + 0.07 * lower; zf += 6 * smooth(1 - Math.abs(y + 60) / 30) + 4 * chinZone; }
    if (elder) { a *= 1 - 0.03 * lower; zf *= 1 + 0.01 * chinZone; }
    return [y, a, zf, zb];
  });
  const shape = shapeFrom(keys);
  cache.set(key, shape);
  return shape;
};

/** Outline of a head turned by `turn`: points from the top down the right side, up the left side. */
export const silhouettePoints = (shape: Shape, turn: number, n = 72) => {
  const th = clamp(turn, -4, 4) * YAW_PER_TURN;
  const c = Math.cos(th), s = Math.sin(th);
  const right: [number, number][] = [];
  const left: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const y = shape.y0 + (shape.y1 - shape.y0) * (0.5 - 0.5 * Math.cos(Math.PI * u));
    const g = shape.at(y);
    const ef = frontExtent(g.a, g.zf * bulge(y, th), c, s), eb = Math.hypot(g.a * c, g.zb * s) - jawLift(y, th);
    if (th >= 0) { right.push([ef, y]); left.push([-eb, y]); } else { right.push([eb, y]); left.push([-ef, y]); }
  }
  return { right, left };
};

export const outlinePoly = (shape: Shape, turn: number, n = 72): [number, number][] => {
  const { right, left } = silhouettePoints(shape, turn, n);
  return [...right, ...[...left].reverse()];
};

export const outlinePath = (shape: Shape, turn: number, n = 72) =>
  `M ${outlinePoly(shape, turn, n).map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L ")} Z`;

/** Left and right edge of the outline at height y. */
export const edgesAt = (shape: Shape, turn: number, y: number) => {
  const th = clamp(turn, -4, 4) * YAW_PER_TURN;
  const c = Math.cos(th), s = Math.sin(th);
  const g = shape.at(y);
  const ef = frontExtent(g.a, g.zf * bulge(y, th), c, s), eb = Math.hypot(g.a * c, g.zb * s) - jawLift(y, th);
  return th >= 0 ? { l: -eb, r: ef } : { l: -ef, r: eb };
};

/** A turned head: where points of the face go on the screen, and how much they face the viewer. */
export type View = {
  turn: number; yaw: number; c: number; s: number;
  /** Depth of the face surface at lateral x0 and height y. */
  zs: (x0: number, y: number) => number;
  /** Screen x of a point on the face surface, `dz` in front of it. */
  x: (x0: number, y: number, dz?: number) => number;
  /** 1 = faces the viewer, 0 = edge on, negative = hidden behind the head. */
  nv: (x0: number, y: number) => number;
  /** Visibility 0..1 of a feature at that point, soft at the edge. */
  see: (x0: number, y: number) => number;
};

export const viewOf = (shape: Shape, turn: number): View => {
  const t = clamp(turn, -4, 4);
  const yaw = t * YAW_PER_TURN;
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const zs = (x0: number, y: number) => {
    const g = shape.at(y);
    const zf = g.zf * bulge(y, yaw);
    if (g.a <= 1) return zf;
    return faceZ(zf, g.a, x0);
  };
  const nv = (x0: number, y: number) => {
    const g = shape.at(y);
    const a = Math.max(g.a, 8), zf = Math.max(g.zf * bulge(y, yaw), 8);
    const xc = clamp(x0, -a * 0.995, a * 0.995);
    const slope = (faceZ(zf, a, Math.min(a, xc + 1)) - faceZ(zf, a, Math.max(-a, xc - 1))) / 2;
    return (c + slope * s) / Math.hypot(slope, 1);
  };
  return {
    turn: t, yaw, c, s, zs, nv,
    x: (x0, y, dz = 0) => x0 * c + (zs(x0, y) + dz) * s,
    see: (x0, y) => smooth((nv(x0, y) - 0.04) / 0.2),
  };
};

/**
 * A point of a head-like solid by angle: `phi` = 0 is the front, +90 degrees the viewer's right at yaw 0,
 * 180 the back. `h` grows the solid outwards (hair). Returns the screen position, and `v` > 0 when it faces us.
 */
export const surface = (shape: Shape, turn: number, phi: number, y: number, h = 0) => {
  const th = clamp(turn, -4, 4) * YAW_PER_TURN;
  const c = Math.cos(th), s = Math.sin(th);
  const g = shape.at(y);
  const cp = Math.cos(phi), sp = Math.sin(phi);
  const a = Math.max(g.a + h, 6);
  const d = Math.max((cp >= 0 ? g.zf * bulge(y, th) : g.zb) + h, 6);
  const X = a * sp, Z = d * cp;
  const nx = sp / a, nz = cp / d;
  return {
    x: X * c + Z * s,
    depth: Z * c - X * s,
    v: (nz * c - nx * s) / (Math.hypot(nx, nz) || 1),
  };
};
