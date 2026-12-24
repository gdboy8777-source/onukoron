import { useId, type ReactElement } from "react";
import type { CharacterDesign } from "../shared/types";
import { mix, n2 } from "../face/color";
import { DrawnBack, DrawnFront, DRAWN } from "./drawn";
import { BobBack, BobFront, bobShare } from "./bob";
import { clamp, monotone, outlinePath, shapeFrom, silhouettePoints, skullOf, smooth, surface, type Key, type Shape } from "../face/geometry";

/**
 * Hair as a mass on the real head solid (geometry.ts): a volume a little bigger than the skull, cut by a
 * lower edge `line` that depends on the angle around the head. The same data gives a hairline in front,
 * hair behind the ear at the side and a nape at the back, and the locks and the shine follow the surface.
 */
type Pt = [number, number];
const DEG = Math.PI / 180;


type Style = {
  top: number; side: number; backK: number;
  /** |angle| in degrees (0 = front, 90 = above the ear, 180 = back) -> y of the lower edge of the hair. */
  line: [number, number][];
  /** Lowest y of the hair that hugs the skull. */
  yEnd: number;
  /** Rows below the head for hair that hangs: y, half width, front depth, back depth. */
  tail?: Key[];
  /** Azimuth (degrees, 0 = front) of the parting, and the side the fringe sweeps to (+1 = viewer's right). */
  part: number; sweep: 1 | -1;
  /** How far the fringe falls over the temple, px. */
  drop: number;
  /** Length of the lock tips that make the lower edge uneven, px. */
  tipAmp: number;
  /** Degrees between two locks. */
  step: number;
  /** How much the tips swing with the head, 0..1. */
  swing: number;
};

const STYLES: Record<CharacterDesign["hairStyle"], Style> = {
  short: { top: 12, side: 8, backK: 1, yEnd: 84, line: [[0, -108], [40, -102], [62, -76], [80, -46], [100, -44], [125, -16], [150, 30], [180, 56]], part: 22, sweep: -1, drop: 20, tipAmp: 8, step: 19, swing: 0.5 },
  messy: { top: 26, side: 16, backK: 1.1, yEnd: 104, line: [[0, -114], [35, -106], [60, -62], [85, -30], [105, -26], [130, 20], [155, 62], [180, 90]], part: 8, sweep: 1, drop: 18, tipAmp: 11, step: 18, swing: 0.7 },
  curlyShort: { top: 22, side: 20, backK: 1.05, yEnd: 84, line: [[0, -102], [40, -94], [65, -52], [90, -8], [110, -2], [140, 32], [180, 60]], part: 0, sweep: 1, drop: 0, tipAmp: 0, step: 30, swing: 0.4 },
  bun: { top: 8, side: 6, backK: 1, yEnd: 74, line: [[0, -104], [40, -98], [62, -68], [80, -42], [100, -40], [130, -10], [160, 30], [180, 50]], part: -6, sweep: 1, drop: 12, tipAmp: 6, step: 22, swing: 0.5 },
  ponytail: { top: 10, side: 6, backK: 1, yEnd: 74, line: [[0, -108], [40, -102], [62, -80], [80, -58], [100, -52], [130, -30], [160, -4], [180, 20]], part: -14, sweep: 1, drop: 10, tipAmp: 7, step: 20, swing: 0.5 },
  bald: { top: 0, side: 0, backK: 1, yEnd: 84, line: [[0, -108], [180, 56]], part: 0, sweep: 1, drop: 0, tipAmp: 0, step: 30, swing: 0 },
  bob: {
    top: 22, side: 26, backK: 1.1, yEnd: 100,
    line: [[0, -108], [28, -102], [52, -76], [68, -34], [78, 20], [84, 120], [92, 172], [120, 176], [180, 176]],
    tail: [[135, 160, 70, 126], [160, 160, 64, 124], [174, 150, 58, 116], [182, 124, 50, 96], [188, 84, 36, 64], [190, 0, 0, 0]],
    part: -26, sweep: 1, drop: 22, tipAmp: 15, step: 17, swing: 1,
  },
  long: {
    top: 22, side: 24, backK: 1.15, yEnd: 100,
    line: [[0, -110], [28, -104], [50, -78], [66, -36], [76, 30], [82, 140], [90, 236], [110, 252], [180, 300]],
    tail: [[135, 152, 70, 130], [190, 146, 62, 126], [240, 140, 52, 120], [290, 130, 44, 110], [330, 112, 36, 92], [344, 100, 30, 70], [350, 90, 28, 64], [352, 0, 0, 0]],
    part: -12, sweep: 1, drop: 26, tipAmp: 24, step: 15, swing: 1.2,
  },
};

const volumeCache = new Map<string, Shape>();
const volumeOf = (design: CharacterDesign, st: Style): Shape => {
  const key = `${design.id}|${design.hairStyle}|${design.age}|${design.figure ?? ""}|${JSON.stringify(design.skull ?? 0)}`;
  const hit = volumeCache.get(key);
  if (hit) return hit;
  const sk = skullOf(design);
  const lift = st.top * 0.85;
  const rows: Key[] = [];
  const mapY = (yh: number) => (yh >= -100 ? yh : -100 + (yh + 100) * (90 / (90 + lift)));
  const heights: number[] = [];
  for (let i = 0; i <= 9; i++) heights.push(-190 - lift + ((90 + lift) * i) / 10);
  for (const y of [-100, -60, -20, 20, 60, 100, 135]) heights.push(y);
  for (const yh of heights) {
    if (yh > (st.tail ? 100 : st.yEnd)) continue;
    const ys = mapY(yh);
    const g = sk.at(ys);
    const k = smooth((ys + 170) / 90);
    let T = st.top * (1 - k) + st.side * k;
    if (!st.tail) T *= 1 - smooth((yh - (st.yEnd - 50)) / 50);
    const apex = smooth((ys + 190) / 28);
    const tf = T * smooth((-70 - ys) / 50) + 1.5;
    rows.push([yh, g.a + T * apex, g.zf + tf * apex, g.zb + T * st.backK * apex]);
  }
  rows[0] = [rows[0][0], 0, 0, 0];
  if (st.tail) {
    for (const r of st.tail) rows.push(r);
  } else {
    const g = sk.at(st.yEnd);
    rows.push([st.yEnd + 5, g.a * 0.85, g.zf * 0.7, g.zb * 0.85], [st.yEnd + 12, 0, 0, 0]);
  }
  const shape = shapeFrom(rows);
  volumeCache.set(key, shape);
  return shape;
};

const lineOf = (st: Style) => {
  const f = monotone(st.line.map((p) => p[0]), st.line.map((p) => p[1]));
  // A little sweep: the hairline is not the same on both sides of the head.
  return (phi: number) => {
    const d = Math.abs(phi) / DEG;
    return f(d) + 9 * Math.sin(phi * 1.3 + 0.5) * smooth(1 - d / 85) * smooth(d / 6 + 0.4);
  };
};

const darker = (c: string) => mix(c, "#000000", 0.42);
const lighter = (c: string, k = 0.24) => mix(c, "#ffffff", k);
const P2 = ([x, y]: Pt) => `${n2(x)} ${n2(y)}`;
const polyPath = (pts: Pt[]) => `M ${pts.map(P2).join(" L ")} Z`;


const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const seedOf = (design: CharacterDesign) => Array.from(design.id).reduce((a, c) => a + c.charCodeAt(0), 0);

/** Azimuths (degrees) of the locks round the head, a little uneven. */
const lockAngles = (design: CharacterDesign, st: Style): number[] => {
  const n = Math.round(360 / st.step), seed = seedOf(design);
  return Array.from({ length: n }, (_, i) => -180 + (i + 0.5) * (360 / n) + (hash(i * 3.1 + seed) - 0.5) * (360 / n) * 0.55);
};
const wrapDeg = (d: number) => ((((d + 180) % 360) + 360) % 360) - 180;

/** Lower edge of the hair by azimuth: fringe over one temple, a peak at the parting, and tips of locks with skin between them. */
const edgeOf = (design: CharacterDesign, st: Style) => {
  const f = monotone(st.line.map((p) => p[0]), st.line.map((p) => p[1]));
  const locks = lockAngles(design, st);
  const amps = locks.map((_, i) => st.tipAmp * (0.5 + hash(i * 1.7 + seedOf(design)) * 0.95));
  return (phi: number) => {
    const p = wrapDeg(phi / DEG);
    const d = Math.abs(p);
    let y = f(d);
    const rel = p - st.part;
    const onFringe = rel * st.sweep > 0;
    const reach = 82;
    y += st.drop * (onFringe ? 1 : 0.28) * Math.pow(smooth(Math.abs(rel) / reach), 1.5) * (1 - smooth((d - 88) / 30));
    y -= 6 * Math.exp(-Math.pow(rel / 8, 2));
    const front = 0.3 + 0.7 * smooth((d - 40) / 45);
    let sum = 0, tip = 0;
    for (let i = 0; i < locks.length; i++) {
      const t = wrapDeg(p - locks[i]) / (st.step * 0.64);
      const b = Math.max(0, 1 - t * t);
      const bb = b * b;
      sum += bb; tip += amps[i] * bb * front;
    }
    return y + tip - (st.tipAmp > 0 ? 3.5 * front * (1 - Math.min(1, sum)) : 0);
  };
};

type LockPath = { at: (u: number) => { phi: number; y: number }; w: (u: number) => number; deg: number };
const lockPaths = (design: CharacterDesign, st: Style, edge: (phi: number) => number): LockPath[] =>
  lockAngles(design, st).map((a) => {
    const rel = a - st.part;
    const near = smooth(1 - Math.abs(rel) / 100);
    const ye = edge(a * DEG);
    const ys = -180 + 44 * near;
    const ex = 0.55 + 0.5 * near;
    const wd = st.step * 0.9 * DEG;
    // Locks of the front leave the parting; locks of the back leave the crown at their own side.
    const own = smooth((Math.abs(rel) - 40) / 80);
    const a0 = st.part + rel * own;
    return {
      deg: a,
      at: (u) => ({ phi: (a0 + (a - a0) * Math.pow(u, ex)) * DEG, y: ys + (ye - ys) * Math.pow(u, 0.92) }),
      w: (u) => wd * (0.5 + 0.5 * Math.sin(Math.min(1, u) * Math.PI * 0.5)) * (1 - 0.5 * smooth((u - 0.72) / 0.3)),
    };
  });

type Sway = (y: number) => number;
const noSway: Sway = () => 0;

/** Visible part of the lower edge of the hair, left to right on the screen, and the polygon of the hair. */
const capGeometry = (design: CharacterDesign, st: Style, turn: number, edge: (phi: number) => number, sway: Sway) => {
  const vol = volumeOf(design, st);
  const samples: { phi: number; x: number; y: number; v: number }[] = [];
  const th = clamp(turn, -4, 4) * (Math.PI / 4);
  const centre = -th; // the azimuth that faces the viewer is -yaw
  for (let k = -90; k <= 90; k++) {
    const phi = centre + k * 2 * DEG;
    const y = edge(phi);
    const p = surface(vol, turn, phi, y);
    samples.push({ phi, x: p.x + sway(y), y, v: p.v });
  }
  const mid = 90;
  let lo = mid, hi = mid;
  while (lo > 0 && samples[lo - 1].v > 0) lo--;
  while (hi < samples.length - 1 && samples[hi + 1].v > 0) hi++;
  const arc: Pt[] = samples.slice(lo, hi + 1).map((s) => [s.x, s.y]);
  const { right, left } = silhouettePoints(vol, turn, 90);
  const yR = arc[arc.length - 1][1], yL = arc[0][1];
  const rightUp = right.filter(([, y]) => y <= yR).reverse();
  const leftDown = left.filter(([, y]) => y <= yL);
  const polygon: Pt[] = [...arc, ...rightUp, ...leftDown];
  return { vol, arc, polygon };
};

/** A tapering strip along a lock, on the surface of the hair; breaks where it turns away from the viewer. */
const ribbon = (vol: Shape, turn: number, lock: LockPath, u0: number, u1: number, wScale: number, shift: number, h: number, minV: number, sway: Sway): Pt[][] => {
  const N = 12;
  const runs: Pt[][] = [];
  let L: Pt[] = [], R: Pt[] = [];
  const flush = () => { if (L.length > 1) runs.push([...L, ...[...R].reverse()]); L = []; R = []; };
  for (let i = 0; i <= N; i++) {
    const u = u0 + ((u1 - u0) * i) / N;
    const c = lock.at(u);
    const w = (lock.w(u) * wScale) / 2;
    const a = surface(vol, turn, c.phi - w + shift, c.y, h);
    const b = surface(vol, turn, c.phi + w + shift, c.y, h);
    if (a.v > minV && b.v > minV) { const s = sway(c.y); L.push([a.x + s, c.y]); R.push([b.x + s, c.y]); } else flush();
  }
  flush();
  return runs;
};
const centreLine = (vol: Shape, turn: number, lock: LockPath, u0: number, u1: number, h: number, minV: number, sway: Sway, wiggle = 0): Pt[][] => {
  const out: Pt[][] = [];
  let cur: Pt[] = [];
  for (let i = 0; i <= 12; i++) {
    const u = u0 + ((u1 - u0) * i) / 12;
    const c = lock.at(u);
    const p = surface(vol, turn, c.phi, c.y, h);
    if (p.v > minV) cur.push([p.x + sway(c.y) + Math.sin(u * 9 + lock.deg) * wiggle * Math.max(0, u - 0.8) * 5, c.y]);
    else { if (cur.length > 1) out.push(cur); cur = []; }
  }
  if (cur.length > 1) out.push(cur);
  return out;
};


/** Points along a curve on the hair surface; breaks into separate pieces where it turns away. */
const onSurface = (vol: Shape, turn: number, pts: { phi: number; y: number }[], h: number, minV = 0.2): Pt[][] => {
  const out: Pt[][] = [];
  let cur: Pt[] = [];
  for (const { phi, y } of pts) {
    const p = surface(vol, turn, phi, y, h);
    if (p.v > minV) cur.push([p.x, y]);
    else if (cur.length) { out.push(cur); cur = []; }
  }
  if (cur.length) out.push(cur);
  return out.filter((c) => c.length > 1);
};
const smoothPath = (pts: Pt[]) => {
  if (pts.length < 3) return `M ${pts.map(P2).join(" L ")}`;
  let d = `M ${P2(pts[0])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], e = pts[Math.min(pts.length - 1, i + 2)];
    d += ` C ${n2(b[0] + (c[0] - a[0]) / 6)} ${n2(b[1] + (c[1] - a[1]) / 6)} ${n2(c[0] - (e[0] - b[0]) / 6)} ${n2(c[1] - (e[1] - b[1]) / 6)} ${P2(c)}`;
  }
  return d;
};

/** Spheres of the curly style: rows on the head. */
const curlSpheres = (design: CharacterDesign, st: Style, turn: number) => {
  const vol = volumeOf(design, st);
  const lineY = lineOf(st);
  const out: { x: number; y: number; r: number; depth: number }[] = [];
  const th = clamp(turn, -4, 4) * (Math.PI / 4);
  const rows = [-172, -140, -108, -76, -44, -12, 20];
  rows.forEach((y, ri) => {
    const count = ri === 0 ? 1 : 12;
    for (let i = 0; i < count; i++) {
      const phi = ((i + (ri % 2) * 0.5) / count) * Math.PI * 2 - Math.PI;
      const edge = lineY(phi);
      if (y > edge - 14) continue;
      const r = (ri === 0 ? 46 : 36 + ((i * 7 + ri * 3) % 5) * 1.8) * (ri < 3 ? 1 : 0.92);
      const p = surface(vol, turn, ri === 0 ? 0 : phi, y, -r * 0.25);
      out.push({ x: p.x, y, r, depth: p.depth });
    }
  });
  // A row of curls along the edge of the hair.
  for (let i = 0; i < 18; i++) {
    const phi = (i / 18) * Math.PI * 2 - Math.PI;
    const y = lineY(phi) - 22;
    const p = surface(vol, turn, phi, y, -8);
    out.push({ x: p.x, y, r: 33, depth: p.depth });
  }
  void th;
  return out.sort((a, b) => a.depth - b.depth);
};

const bunOf = (design: CharacterDesign, turn: number) => {
  const th = clamp(turn, -4, 4) * (Math.PI / 4);
  const X = 0, Y = -182, Z = -66;
  return { x: X * Math.cos(th) + Z * Math.sin(th), y: Y, depth: Z * Math.cos(th) - X * Math.sin(th), r: 54 };
};

/** Tufts of the messy style. */
const tufts = (design: CharacterDesign, st: Style, turn: number) => {
  const vol = volumeOf(design, st);
  const out: { base: Pt[]; tip: Pt; v: number }[] = [];
  const spec: [number, number, number][] = [[-150, -168, 30], [-115, -176, 36], [-80, -182, 40], [-45, -186, 36], [-12, -190, 42], [24, -188, 38], [58, -184, 40], [92, -176, 34], [128, -168, 36], [165, -160, 30], [-170, -150, 28], [150, -130, 30]];
  for (const [deg, y, len] of spec) {
    const phi = deg * DEG;
    const a = surface(vol, turn, phi - 9 * DEG, y + 6, -4);
    const b = surface(vol, turn, phi + 9 * DEG, y + 6, -4);
    const c = surface(vol, turn, phi + 4 * DEG * Math.sign(Math.sin(deg)), y - len * 0.7, len * 0.55);
    out.push({ base: [[a.x, y + 6], [b.x, y + 6]], tip: [c.x + Math.sin(deg * 0.1) * 6, y - len], v: (a.v + b.v) / 2 });
  }
  return out;
};


const BunShape = ({ design, ow, b }: { design: CharacterDesign; ow: number; b: { x: number; y: number; r: number } }) => (
  <g>
    <circle cx={n2(b.x)} cy={n2(b.y)} r={b.r} fill={design.hair} stroke={darker(design.hair)} strokeWidth={ow} />
    <path d={`M ${n2(b.x - b.r * 0.6)} ${n2(b.y - b.r * 0.35)} Q ${n2(b.x)} ${n2(b.y - b.r * 0.85)} ${n2(b.x + b.r * 0.6)} ${n2(b.y - b.r * 0.3)} M ${n2(b.x - b.r * 0.7)} ${n2(b.y + b.r * 0.1)} Q ${n2(b.x)} ${n2(b.y - b.r * 0.35)} ${n2(b.x + b.r * 0.7)} ${n2(b.y + b.r * 0.15)}`} fill="none" stroke={design.hairShade} strokeWidth={5} strokeLinecap="round" opacity={0.8} />
    <path d={`M ${n2(b.x - b.r * 0.55)} ${n2(b.y - b.r * 0.55)} Q ${n2(b.x - b.r * 0.2)} ${n2(b.y - b.r * 0.85)} ${n2(b.x + b.r * 0.2)} ${n2(b.y - b.r * 0.8)}`} fill="none" stroke={lighter(design.hair, 0.5)} strokeWidth={7} strokeLinecap="round" opacity={0.5} />
  </g>
);

/** Hair on the head: the cap with its hairline, the side locks, a shine. Head space. */


type Props = { design: CharacterDesign; ow: number; turn: number; /** Sideways swing of the tips of the hair, px (from the head's movement). */ sway?: number };

const swayOf = (st: Style, px: number): Sway => (y) => px * st.swing * clamp((y + 70) / 230, 0, 1);

/** A ponytail: tied at the back of the head, it hangs behind the neck and swings later than the head. */
const PonyTail = ({ design, ow, turn, sway }: { design: CharacterDesign; ow: number; turn: number; sway: number }) => {
  const th = clamp(turn, -4, 4) * (Math.PI / 4);
  const c = Math.cos(th), s = Math.sin(th);
  const sk = skullOf(design);
  const ry = -74;
  const Z = -(sk.at(ry).zb + 18);
  const rx = Z * s;
  const dir = Math.abs(s) > 0.08 ? -Math.sign(s) : 0;
  const L: Pt[] = [], R: Pt[] = [], mid: Pt[] = [];
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const y = ry + 6 + 270 * t;
    const x = rx + dir * 30 * Math.sin(t * Math.PI * 0.85) + sway * 3.2 * t * t + Math.sin(t * 5 + 1) * 4 * t;
    const half = 25 * (1 - 0.35 * t) * (1 - 0.92 * smooth((t - 0.8) / 0.2)) * (1 + 0.18 * Math.sin(t * 7));
    L.push([x - half, y]); R.push([x + half, y]); mid.push([x - half * 0.35, y]);
  }
  const body = polyPath([...L, ...[...R].reverse()]);
  const hair = design.hair;
  void c;
  return (
    <g>
      <path d={body} fill={hair} stroke={darker(hair)} strokeWidth={ow} strokeLinejoin="round" />
      <path d={smoothPath(mid.slice(1, 11))} fill="none" stroke={lighter(design.hairShade, 0.35)} strokeWidth={6} strokeLinecap="round" opacity={0.45} />
      <path d={smoothPath(R.slice(2, 12).map(([x, y]) => [x - 9, y] as Pt))} fill="none" stroke={darker(hair)} strokeWidth={4} strokeLinecap="round" opacity={0.4} />
      <ellipse cx={n2(rx)} cy={ry + 8} rx={Math.max(12, 28 * Math.abs(c) + 8)} ry={9} fill={mix(design.hair, design.skinShade, 0.5)} stroke={darker(hair)} strokeWidth={ow * 0.8} />
    </g>
  );
};

const ponyDepth = (design: CharacterDesign, turn: number) => {
  const th = clamp(turn, -4, 4) * (Math.PI / 4);
  const Z = -(skullOf(design).at(-74).zb + 18);
  return Z * Math.cos(th);
};

/** Hair that is behind the head and neck. Head space. */
export const HairBack = ({ design, ow, turn, sway: swayPx = 0 }: Props) => {
  if (design.hairStyle === "bald") return null;
  const drawn = DRAWN[design.hairStyle];
  const share = design.hairStyle === "bob" ? bobShare(turn) : 0;
  if (drawn) return (
    <g>
      {share < 1 && <DrawnBack design={design} ow={ow} turn={turn} sway={swayPx} style={drawn} />}
      {share > 0 && <g opacity={share}><BobBack design={design} ow={ow} turn={turn} sway={swayPx} /></g>}
    </g>
  );
  const st = STYLES[design.hairStyle];
  const sway = swayOf(st, swayPx);
  const line = darker(design.hair);
  const fill = mix(design.hair, "#000000", 0.14);
  const s = { stroke: line, strokeWidth: ow, strokeLinejoin: "round" as const };
  const vol = volumeOf(design, st);
  const { right, left } = silhouettePoints(vol, turn, 90);
  const out: ReactElement[] = [];
  const seed = seedOf(design);
  if (st.tail) {
    const ymax = st.tail[st.tail.length - 1][0];
    const pts = [...right, ...[...left].reverse()].map(([x, y]): Pt => [x + sway(y), y + 13 * Math.sin(x * 0.115 + seed) * smooth((y - (ymax - 80)) / 50)]);
    out.push(<path key="mass" d={polyPath(pts)} fill={fill} {...s} />);
    // Locks that fall behind the neck.
    const strands = [-0.85, -0.68, -0.5, -0.32, -0.12, 0.06, 0.26, 0.45, 0.64, 0.82].map((u, i) => {
      const y0 = 20 + hash(i + 9) * 40, y1 = ymax - 14 - hash(i + seed) * 40;
      const sp = Array.from({ length: 9 }, (_, j) => {
        const y = y0 + ((y1 - y0) * j) / 8;
        const e = vol.at(y);
        const x = u * (e.a * 0.92) * Math.cos((turn * Math.PI) / 4) + (e.zb * -0.9 * Math.sin((turn * Math.PI) / 4)) * (1 - Math.abs(u)) * 0.5 + Math.sin(j * 0.9 + i) * 3;
        return [x + sway(y), y] as Pt;
      });
      const light = i % 3 === 0;
      return <path key={i} d={smoothPath(sp)} fill="none" stroke={light ? lighter(design.hairShade, 0.35) : i % 2 ? design.hairShade : line} strokeWidth={light ? 6 : 9} strokeLinecap="round" opacity={light ? 0.4 : 0.32} />;
    });
    out.push(...strands);
  }
  if (design.hairStyle === "curlyShort") {
    for (const c of curlSpheres(design, st, turn).filter((c) => c.depth < 0)) out.push(<circle key={`${c.x}${c.y}`} cx={n2(c.x)} cy={n2(c.y)} r={n2(c.r)} fill={fill} {...s} />);
  }
  if (design.hairStyle === "bun") {
    const b = bunOf(design, turn);
    if (b.depth < 0) out.push(<BunShape key="bun" design={design} ow={ow} b={b} />);
  }
  if (design.hairStyle === "ponytail" && ponyDepth(design, turn) < 0) out.push(<PonyTail key="pony" design={design} ow={ow} turn={turn} sway={swayPx} />);
  if (design.hairStyle === "messy") {
    for (const t of tufts(design, st, turn).filter((t) => t.v <= 0)) out.push(<path key={`${t.tip[0]}`} d={`M ${P2(t.base[0])} Q ${n2((t.base[0][0] + t.tip[0]) / 2 - 4)} ${n2((t.base[0][1] + t.tip[1]) / 2)} ${P2(t.tip)} Q ${n2((t.base[1][0] + t.tip[0]) / 2 + 3)} ${n2((t.base[1][1] + t.tip[1]) / 2)} ${P2(t.base[1])} Z`} fill={fill} {...s} />);
  }
  return <g>{out}</g>;
};


/** Hair on the head: locks that start at the parting and fall to the side, an uneven edge, shine along the locks. Head space. */
export const HairFront = ({ design, ow, turn, sway: swayPx = 0 }: Props) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  if (design.hairStyle === "bald") return null;
  const drawn = DRAWN[design.hairStyle];
  const share = design.hairStyle === "bob" ? bobShare(turn) : 0;
  if (drawn) return (
    <g>
      {share < 1 && <DrawnFront design={design} ow={ow} turn={turn} sway={swayPx} style={drawn} />}
      {share > 0 && <g opacity={share}><BobFront design={design} ow={ow} turn={turn} sway={swayPx} /></g>}
    </g>
  );
  const st = STYLES[design.hairStyle];
  const sway = swayOf(st, swayPx);
  const line = darker(design.hair);
  const s = { stroke: line, strokeWidth: ow, strokeLinejoin: "round" as const };
  const curly = design.hairStyle === "curlyShort";
  const edge = curly ? lineOf(st) : edgeOf(design, st);
  const { vol, arc, polygon } = capGeometry(design, st, turn, edge, curly ? noSway : sway);
  const out: ReactElement[] = [];
  const cap = polyPath(polygon);
  const seed = seedOf(design);

  if (curly) {
    const spheres = curlSpheres(design, st, turn).filter((c) => c.depth >= -8);
    out.push(<path key="cap" d={cap} fill={design.hair} />);
    out.push(<g key="rim" fill={design.hair} {...s} strokeWidth={ow * 2}>{spheres.map((c, i) => <circle key={i} cx={n2(c.x)} cy={n2(c.y)} r={n2(c.r)} />)}</g>);
    out.push(<g key="fill" fill={design.hair}>{spheres.map((c, i) => <circle key={i} cx={n2(c.x)} cy={n2(c.y)} r={n2(c.r - 0.5)} />)}</g>);
    out.push(<g key="curl" fill="none" stroke={design.hairShade} strokeWidth={4} strokeLinecap="round" opacity={0.7}>
      {spheres.filter((c) => c.r > 32).map((c, i) => <path key={i} d={`M ${n2(c.x - c.r * 0.35)} ${n2(c.y + c.r * 0.1)} q ${n2(c.r * 0.3)} ${n2(-c.r * 0.5)} ${n2(c.r * 0.7)} ${n2(-c.r * 0.1)}`} />)}
    </g>);
    out.push(<g key="shine" fill="none" stroke={lighter(design.hair, 0.42)} strokeWidth={6} strokeLinecap="round" opacity={0.55}>
      {spheres.filter((c) => c.r > 32 && c.y < -60 && c.x < 40).slice(0, 5).map((c, i) => <path key={i} d={`M ${n2(c.x - c.r * 0.55)} ${n2(c.y - c.r * 0.1)} Q ${n2(c.x - c.r * 0.4)} ${n2(c.y - c.r * 0.6)} ${n2(c.x + c.r * 0.1)} ${n2(c.y - c.r * 0.7)}`} />)}
    </g>);
    return <g>{out}</g>;
  }

  // Soft shadow of the hair on the forehead and the cheek (skin only: clipped to the skull).
  if (arc.length > 1) {
    out.push(
      <g key="hs" clipPath={`url(#${uid}-skull)`}>
        <path d={`M ${arc.map(P2).join(" L ")}`} transform="translate(0 9)" fill="none" stroke={mix(design.skinShade, "#2a1208", 0.45)} strokeWidth={20} strokeLinejoin="round" opacity={0.3} filter={`url(#${uid}-blur)`} />
      </g>,
    );
  }
  if (design.hairStyle === "messy") {
    for (const t of tufts(design, st, turn).filter((t) => t.v > 0)) {
      out.push(<path key={`t${t.tip[0]}`} d={`M ${P2(t.base[0])} Q ${n2((t.base[0][0] + t.tip[0]) / 2 - 4)} ${n2((t.base[0][1] + t.tip[1]) / 2)} ${P2(t.tip)} Q ${n2((t.base[1][0] + t.tip[0]) / 2 + 3)} ${n2((t.base[1][1] + t.tip[1]) / 2)} ${P2(t.base[1])} Z`} fill={design.hair} {...s} />);
    }
  }
  out.push(<path key="cap" d={cap} fill={design.hair} {...s} />);
  out.push(<path key="shade" d={cap} fill={`url(#${uid}-hs)`} />);

  // Locks: each starts at the parting and falls to its tip. Clipped by the cap so that tips make the edge.
  const locks = lockPaths(design, st, edge).sort((a, b) => Math.abs(wrapDeg(b.deg - st.part)) - Math.abs(wrapDeg(a.deg - st.part)));
  const tones = [mix(design.hair, design.hairShade, 0.55), design.hair, mix(design.hair, "#000000", 0.2)];
  const inner: ReactElement[] = [];
  locks.forEach((lock, i) => {
    ribbon(vol, turn, lock, 0, 1.14, 1, 0, 1.5, 0.1, sway).forEach((run, k) => {
      inner.push(<path key={`l${i}-${k}`} d={polyPath(run)} fill={tones[i % 3]} stroke={line} strokeWidth={1.4} strokeOpacity={0.42} strokeLinejoin="round" />);
    });
  });
  locks.forEach((lock, i) => {
    const c = lock.at(0.4);
    const p = surface(vol, turn, c.phi, c.y, 1.5);
    const light = clamp(0.55 - p.x / 220, 0, 1) * clamp(p.v * 1.5, 0, 1);
    if (light < 0.15) return;
    ribbon(vol, turn, lock, 0.1, 0.58, 0.3, -lock.w(0.4) * 0.18, 2.5, 0.25, sway).forEach((run, k) => {
      inner.push(<path key={`s${i}-${k}`} d={polyPath(run)} fill={lighter(design.hairShade, 0.42)} opacity={n2(0.62 * light)} />);
    });
  });
  // The parting: a thin line of skin.
  const partPts = Array.from({ length: 9 }, (_, j) => ({ phi: st.part * DEG, y: edge(st.part * DEG) + 4 - j * ((edge(st.part * DEG) + 186) / 8) }));
  onSurface(vol, turn, partPts, 2.5, 0.3).forEach((piece, i) => {
    inner.push(<path key={`pt${i}`} d={smoothPath(piece.map(([x, y]) => [x + sway(y), y] as Pt))} fill="none" stroke={mix(design.skinShade, "#000000", 0.1)} strokeWidth={3.4} strokeLinecap="round" opacity={0.85} />);
  });
  out.push(<g key="locks" clipPath={`url(#${uid}-cap)`}>{inner}</g>);
  out.push(<path key="capline" d={cap} fill="none" {...s} />);

  // A few loose strands that leave the outline.
  const strands: ReactElement[] = [];
  locks.forEach((lock, i) => {
    if (Math.abs(wrapDeg(lock.deg - st.part)) < 55 || hash(i * 2.3 + seed) < 0.55 || lock.at(1).y > 130) return;
    centreLine(vol, turn, lock, 0.78, 1.14, 3, 0.1, sway, i % 2 ? 1 : -1).forEach((piece, k) => {
      strands.push(<path key={`st${i}-${k}`} d={smoothPath(piece)} fill="none" stroke={line} strokeWidth={2.2} strokeLinecap="round" opacity={0.7} />);
    });
  });
  out.push(<g key="strands">{strands}</g>);

  if (design.hairStyle === "bun") {
    const b = bunOf(design, turn);
    if (b.depth >= 0) out.push(<BunShape key="bun" design={design} ow={ow} b={b} />);
  }
  if (design.hairStyle === "ponytail" && ponyDepth(design, turn) >= 0) out.push(<PonyTail key="pony" design={design} ow={ow} turn={turn} sway={swayPx} />);

  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-hs`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0.3" stopColor={design.hairShade} stopOpacity="0" />
          <stop offset="1" stopColor={darker(design.hair)} stopOpacity="0.5" />
        </linearGradient>
        <clipPath id={`${uid}-cap`}><path d={cap} /></clipPath>
        <clipPath id={`${uid}-skull`}><path d={outlinePath(skullOf(design), turn)} /></clipPath>
        <filter id={`${uid}-blur`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6" /></filter>
      </defs>
      {out}
    </g>
  );
};
