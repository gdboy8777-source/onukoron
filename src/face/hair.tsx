import { useId, type ReactElement } from "react";
import type { CharacterDesign } from "../shared/types";
import { mix, n2 } from "./color";
import { clamp, monotone, shapeFrom, silhouettePoints, skullOf, smooth, surface, type Key, type Shape } from "./geometry";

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
  /** Angles (degrees, 0 = front, negative = viewer's left at turn 0) of the big locks. */
  locks: number[];
  part?: number;
};

const STYLES: Record<CharacterDesign["hairStyle"], Style> = {
  short: { top: 10, side: 8, backK: 1, yEnd: 84, line: [[0, -106], [40, -100], [62, -72], [80, -40], [100, -36], [125, -4], [150, 40], [180, 66]], locks: [-50, -22, 12, 44, 130, 160, -130, -160], part: 24 },
  messy: { top: 26, side: 16, backK: 1.1, yEnd: 104, line: [[0, -114], [35, -106], [60, -62], [85, -30], [105, -26], [130, 20], [155, 62], [180, 90]], locks: [-58, -30, -4, 22, 50, 135, -135, 165], part: 10 },
  curlyShort: { top: 22, side: 20, backK: 1.05, yEnd: 84, line: [[0, -102], [40, -94], [65, -52], [90, -8], [110, -2], [140, 32], [180, 60]], locks: [], part: undefined },
  bun: { top: 8, side: 6, backK: 1, yEnd: 74, line: [[0, -102], [40, -96], [62, -62], [80, -34], [100, -32], [130, -2], [160, 36], [180, 54]], locks: [-40, -12, 18, 48, 140, -140], part: 0 },
  ponytail: { top: 8, side: 6, backK: 1, yEnd: 74, line: [[0, -102], [40, -96], [62, -62], [80, -34], [100, -32], [130, -2], [160, 36], [180, 54]], locks: [-40, -12, 18, 48, 140, -140], part: 0 }, bald: { top: 10, side: 8, backK: 1, yEnd: 84, line: [[0, -106], [40, -100], [62, -72], [80, -40], [100, -36], [125, -4], [150, 40], [180, 66]], locks: [-50, -22, 12, 44, 130, 160, -130, -160], part: 24 }, // stand-ins by the manager until round 5
  bob: {
    top: 22, side: 26, backK: 1.1, yEnd: 100,
    line: [[0, -108], [28, -102], [52, -76], [68, -34], [78, 20], [84, 120], [92, 176], [120, 178], [180, 178]],
    tail: [[135, 160, 70, 126], [160, 160, 64, 124], [174, 154, 58, 116], [182, 130, 48, 96], [187, 70, 28, 50], [190, 0, 0, 0]],
    locks: [-74, -48, -22, 12, 40, 66, 100, 125, 150, -100, -125, -150, 180], part: 14,
  },
  long: {
    top: 22, side: 24, backK: 1.15, yEnd: 100,
    line: [[0, -110], [28, -104], [50, -78], [66, -36], [76, 30], [82, 140], [90, 236], [110, 252], [180, 300]],
    tail: [[135, 152, 70, 130], [190, 146, 62, 126], [240, 140, 52, 120], [290, 130, 44, 110], [330, 112, 36, 92], [346, 70, 20, 50], [352, 0, 0, 0]],
    locks: [-76, -52, -28, -6, 20, 46, 70, 110, 140, 170, -110, -140, -170], part: 0,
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

type Props = { design: CharacterDesign; ow: number; turn: number };

/** Visible part of the lower edge of the hair, left to right on the screen, and the polygon of the hair. */
const capGeometry = (design: CharacterDesign, st: Style, turn: number) => {
  const vol = volumeOf(design, st);
  const lineY = lineOf(st);
  const step = 3 * DEG;
  const samples: { phi: number; x: number; y: number; v: number }[] = [];
  const th = clamp(turn, -4, 4) * (Math.PI / 4);
  // The azimuth that faces the viewer is -yaw.
  const centre = -th;
  for (let k = -60; k <= 60; k++) {
    const phi = centre + k * step;
    const y = lineY(phi);
    const p = surface(vol, turn, phi, y);
    samples.push({ phi, x: p.x, y, v: p.v });
  }
  const mid = 60;
  let lo = mid, hi = mid;
  while (lo > 0 && samples[lo - 1].v > 0) lo--;
  while (hi < samples.length - 1 && samples[hi + 1].v > 0) hi++;
  const arc: Pt[] = samples.slice(lo, hi + 1).map((s) => [s.x, s.y]);
  const { right, left } = silhouettePoints(vol, turn, 90);
  const yR = arc[arc.length - 1][1], yL = arc[0][1];
  const rightUp = right.filter(([, y]) => y <= yR).reverse();
  const leftDown = left.filter(([, y]) => y <= yL);
  // The boundary of the cap: edge of the hair, up the right outline, over the top, down the left outline.
  const polygon: Pt[] = [...arc, ...rightUp, ...leftDown];
  return { vol, lineY, arc, polygon, samples };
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

/** Hair that is behind the head and neck. Head space. */
export const HairBack = ({ design, ow, turn }: Props) => {
  const st = STYLES[design.hairStyle];
  const line = darker(design.hair);
  const fill = mix(design.hair, "#000000", 0.14);
  const s = { stroke: line, strokeWidth: ow, strokeLinejoin: "round" as const };
  const vol = volumeOf(design, st);
  const { right, left } = silhouettePoints(vol, turn, 90);
  const out: ReactElement[] = [];
  if (st.tail) {
    out.push(<path key="mass" d={polyPath([...right, ...[...left].reverse()])} fill={fill} {...s} />);
    // A darker band where the hair falls behind the neck, and a few strands.
    const strands = [-0.6, -0.25, 0.1, 0.45, 0.78].map((u, i) => {
      const y0 = 60, y1 = st.tail![st.tail!.length - 2][0] - 6;
      const pts = Array.from({ length: 9 }, (_, j) => {
        const y = y0 + ((y1 - y0) * j) / 8;
        const e = vol.at(y);
        const x = u * (e.a * 0.9) * Math.cos((turn * Math.PI) / 4) + (e.zb * -0.9 * Math.sin((turn * Math.PI) / 4)) * (1 - Math.abs(u)) * 0.5;
        return [x, y] as Pt;
      });
      return <path key={i} d={smoothPath(pts)} fill="none" stroke={design.hairShade} strokeWidth={6} strokeLinecap="round" opacity={0.28} />;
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
  if (design.hairStyle === "messy") {
    for (const t of tufts(design, st, turn).filter((t) => t.v <= 0)) out.push(<path key={`${t.tip[0]}`} d={`M ${P2(t.base[0])} Q ${n2((t.base[0][0] + t.tip[0]) / 2 - 4)} ${n2((t.base[0][1] + t.tip[1]) / 2)} ${P2(t.tip)} Q ${n2((t.base[1][0] + t.tip[0]) / 2 + 3)} ${n2((t.base[1][1] + t.tip[1]) / 2)} ${P2(t.base[1])} Z`} fill={fill} {...s} />);
  }
  return <g>{out}</g>;
};

const BunShape = ({ design, ow, b }: { design: CharacterDesign; ow: number; b: { x: number; y: number; r: number } }) => (
  <g>
    <circle cx={n2(b.x)} cy={n2(b.y)} r={b.r} fill={design.hair} stroke={darker(design.hair)} strokeWidth={ow} />
    <path d={`M ${n2(b.x - b.r * 0.6)} ${n2(b.y - b.r * 0.35)} Q ${n2(b.x)} ${n2(b.y - b.r * 0.85)} ${n2(b.x + b.r * 0.6)} ${n2(b.y - b.r * 0.3)} M ${n2(b.x - b.r * 0.7)} ${n2(b.y + b.r * 0.1)} Q ${n2(b.x)} ${n2(b.y - b.r * 0.35)} ${n2(b.x + b.r * 0.7)} ${n2(b.y + b.r * 0.15)}`} fill="none" stroke={design.hairShade} strokeWidth={5} strokeLinecap="round" opacity={0.8} />
    <path d={`M ${n2(b.x - b.r * 0.55)} ${n2(b.y - b.r * 0.55)} Q ${n2(b.x - b.r * 0.2)} ${n2(b.y - b.r * 0.85)} ${n2(b.x + b.r * 0.2)} ${n2(b.y - b.r * 0.8)}`} fill="none" stroke={lighter(design.hair, 0.5)} strokeWidth={7} strokeLinecap="round" opacity={0.5} />
  </g>
);

/** Hair on the head: the cap with its hairline, the side locks, a shine. Head space. */
export const HairFront = ({ design, ow, turn }: Props) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const st = STYLES[design.hairStyle];
  const line = darker(design.hair);
  const s = { stroke: line, strokeWidth: ow, strokeLinejoin: "round" as const };
  const { vol, lineY, polygon } = capGeometry(design, st, turn);
  const out: ReactElement[] = [];
  const cap = polyPath(polygon);
  const th = clamp(turn, -4, 4) * (Math.PI / 4);

  const strokeLocks = (key: string, phis: number[], w: number, color: string, opacity: number, shorten = 0) => {
    for (const deg of phis) {
      const phi0 = deg * DEG;
      // Which side of the head is this lock on, for the screen: its angle plus the head's yaw.
      const bottom = Math.min(lineY(phi0) - 4 - shorten * (0.5 + 0.5 * Math.sin(deg * 1.7)), 330);
      const top = -176 + Math.abs(deg) * 0.05;
      const pts = Array.from({ length: 11 }, (_, j) => {
        const u = j / 10;
        return { phi: phi0 * (1 + 0.1 * u) + Math.sin(u * 5 + deg) * 1.6 * DEG, y: top + (bottom - top) * u };
      });
      onSurface(vol, turn, pts, 1.5, 0.22).forEach((piece, i) => {
        out.push(<path key={`${key}${deg}-${i}`} d={smoothPath(piece)} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" opacity={opacity} />);
      });
    }
  };

  if (design.hairStyle === "curlyShort") {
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
  } else {
    if (design.hairStyle === "messy") {
      for (const t of tufts(design, st, turn).filter((t) => t.v > 0)) {
        out.push(<path key={`t${t.tip[0]}`} d={`M ${P2(t.base[0])} Q ${n2((t.base[0][0] + t.tip[0]) / 2 - 4)} ${n2((t.base[0][1] + t.tip[1]) / 2)} ${P2(t.tip)} Q ${n2((t.base[1][0] + t.tip[0]) / 2 + 3)} ${n2((t.base[1][1] + t.tip[1]) / 2)} ${P2(t.base[1])} Z`} fill={design.hair} {...s} />);
      }
    }
    out.push(<path key="cap" d={cap} fill={design.hair} {...s} />);
    out.push(
      <defs key="defs">
        <linearGradient id={`${uid}-hs`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0.35" stopColor={design.hairShade} stopOpacity="0" />
          <stop offset="1" stopColor={darker(design.hair)} stopOpacity="0.55" />
        </linearGradient>
      </defs>,
    );
    out.push(<path key="shade" d={cap} fill={`url(#${uid}-hs)`} />);
    // The big locks, then a shine across the crown, then a few fine strands.
    strokeLocks("lock", st.locks, 7, design.hairShade, 0.62, 18);
    strokeLocks("fine", st.locks.map((d) => d + 4), 2.6, darker(design.hair), 0.4, 34);
    const shine = Array.from({ length: 15 }, (_, j) => {
      const u = j / 14;
      const deg = -78 + u * 100;
      return { phi: deg * DEG, y: -150 + 34 * Math.pow(Math.abs(deg + 20) / 70, 2) };
    });
    onSurface(vol, turn, shine, 2.5, 0.35).forEach((piece, i) => {
      out.push(<path key={`sh${i}`} d={smoothPath(piece)} fill="none" stroke={lighter(design.hair, 0.38)} strokeWidth={10} strokeLinecap="round" opacity={0.3} />);
      out.push(<path key={`sh2${i}`} d={smoothPath(piece.map(([x, y]) => [x + 3, y + 14] as Pt))} fill="none" stroke={lighter(design.hair, 0.3)} strokeWidth={5} strokeLinecap="round" opacity={0.34} />);
    });
    if (st.part !== undefined) {
      const pts = Array.from({ length: 8 }, (_, j) => ({ phi: (st.part! * 0.2 + j * 0.4) * DEG, y: lineY(0) - 2 - Math.min(j * 22, 62) }));
      onSurface(vol, turn, pts, 2, 0.3).forEach((piece, i) => out.push(<path key={`pt${i}`} d={smoothPath(piece)} fill="none" stroke={darker(design.hair)} strokeWidth={3} strokeLinecap="round" opacity={0.55} />));
    }
  }

  if (design.hairStyle === "bun") {
    const b = bunOf(design, turn);
    if (b.depth >= 0) out.push(<BunShape key="bun" design={design} ow={ow} b={b} />);
    // A band round the base of the bun.
    void th;
  }
  return <g>{out}</g>;
};
