import type { CSSProperties, ReactNode } from "react";
import { seeded, type Mood } from "../shared";

// ---------- colour ----------
const parse = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
/** Mixes two #rrggbb colours. t = 0 gives a, t = 1 gives b. */
export const mix = (a: string, b: string, t: number) => {
  const A = parse(a);
  const B = parse(b);
  return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join("");
};
/** A darker tone of the colour (warm dark, never black): used for outlines and shade. */
export const dark = (c: string, t = 0.4) => mix(c, "#2a1820", t);
export const light = (c: string, t = 0.3) => mix(c, "#fff4e0", t);

/** Outline style: a darker tone of the fill. Props 3-4 px, as in docs/SPEC.md. */
export const ink = (fill: string, sw = 3, k = 0.45) =>
  ({ fill, stroke: dark(fill, k), strokeWidth: sw, strokeLinejoin: "round", strokeLinecap: "round" }) as const;

// ---------- shapes ----------
type RectProps = { x: number; y: number; w: number; h: number; fill: string; r?: number; sw?: number; k?: number; shine?: boolean; style?: CSSProperties };

/** Rounded box with an outline in a darker tone and an optional soft highlight along the top. */
export const Box = ({ x, y, w, h, fill, r = 0, sw = 3, k = 0.45, shine = false, style }: RectProps) => (
  <g style={style}>
    <rect x={x} y={y} width={w} height={h} rx={r} {...ink(fill, sw, k)} />
    {shine && <rect x={x + sw} y={y + sw} width={Math.max(0, w - 2 * sw)} height={Math.min(h / 3, 14)} rx={Math.max(0, r - 2)} fill={light(fill, 0.35)} opacity={0.55} />}
  </g>
);

/** Soft contact shadow on the floor. (x, y) = centre of the object's base. */
export const FloorShadow = ({ x, y, w, h = 26, opacity = 0.2 }: { x: number; y: number; w: number; h?: number; opacity?: number }) => (
  <ellipse cx={x} cy={y} rx={w / 2} ry={h / 2} fill="#2a1820" opacity={opacity} />
);

/** Repeats `count` things along a line: `at(i)` returns the element. */
export const times = (count: number, at: (i: number) => ReactNode) => Array.from({ length: count }, (_, i) => at(i));

// ---------- mood-dependent scenery ----------
export type SkyLook = { top: string; mid: string; bottom: string; cloud: string; hillFar: string; hillNear: string; sun: string | null; stars: boolean };
export const SKY: Record<Mood, SkyLook> = {
  day: { top: "#7fc3ea", mid: "#b4e0f2", bottom: "#f4f1d8", cloud: "#ffffff", hillFar: "#9ec9b8", hillNear: "#6fae78", sun: "#fff0a8", stars: false },
  dusk: { top: "#6a5fa8", mid: "#e58a9a", bottom: "#ffc27a", cloud: "#ffd0b0", hillFar: "#8e6f9a", hillNear: "#4f4a78", sun: "#ffe0a0", stars: false },
  night: { top: "#0d1534", mid: "#1b2a5c", bottom: "#33467f", cloud: "#4a5a92", hillFar: "#1d2c58", hillNear: "#131d41", sun: "#f4f1d6", stars: true },
  memory: { top: "#c5d0ee", mid: "#e3e2f4", bottom: "#faf2ef", cloud: "#ffffff", hillFar: "#cfd2ea", hillNear: "#b9bddf", sun: "#fffaf0", stars: false },
};

export const sanitize = (id: string) => id.replace(/[^a-zA-Z0-9]/g, "");

// ---------- materials (round 7) ----------
// Each helper draws one kind of surface: a flat base, a soft form shade, then thin low-contrast texture that says what it is.
// Ids that need a gradient or pattern are given by the caller (`${uid}name`), so they stay unique per instance.

/** A rectangle with a linear gradient from `from` to `to`, top to bottom (`dir="v"`) or left to right (`dir="h"`). */
export const GradRect = ({ id, x, y, w, h, from, to, dir = "v", r = 0, opacity = 1, mid, style }: { id: string; x: number; y: number; w: number; h: number; from: string; to: string; dir?: "v" | "h"; r?: number; opacity?: number; mid?: string; style?: CSSProperties }) => (
  <g style={style}>
    <defs>
      <linearGradient id={id} x1="0" y1="0" x2={dir === "h" ? 1 : 0} y2={dir === "v" ? 1 : 0}>
        <stop offset="0" stopColor={from} />
        {mid && <stop offset="0.5" stopColor={mid} />}
        <stop offset="1" stopColor={to} />
      </linearGradient>
    </defs>
    <rect x={x} y={y} width={w} height={h} rx={r} fill={`url(#${id})`} opacity={opacity} />
  </g>
);

/** A soft shadow where a thing touches the floor or a table: three stacked ellipses, darkest in the middle. (x, y) = centre of the base. */
export const ContactShadow = ({ x, y, w, h = 16, opacity = 0.3, color = "#2a1820" }: { x: number; y: number; w: number; h?: number; opacity?: number; color?: string }) => (
  <g fill={color}>
    <ellipse cx={x} cy={y} rx={w / 2} ry={h / 2} opacity={opacity * 0.35} />
    <ellipse cx={x} cy={y} rx={w * 0.4} ry={h * 0.38} opacity={opacity * 0.45} />
    <ellipse cx={x} cy={y} rx={w * 0.26} ry={h * 0.24} opacity={opacity * 0.6} />
  </g>
);

/**
 * Wood with grain: a base colour, long wavy dark lines that follow the board, a few light ones, a knot, and a lit top edge.
 * `dir` is the way the grain runs. The lines are seeded, so the same `seed` always gives the same board.
 */
export const WoodGrain = ({ x, y, w, h, color, seed, n = 9, dir = "h", opacity = 1, sw = 2 }: { x: number; y: number; w: number; h: number; color: string; seed: string; n?: number; dir?: "h" | "v"; opacity?: number; sw?: number }) => {
  const long = dir === "h" ? w : h;
  const wide = dir === "h" ? h : w;
  const pt = (a: number, b: number) => (dir === "h" ? `${x + a} ${y + b}` : `${x + b} ${y + a}`);
  const line = (i: number, tone: string, op: number, wd: number) => {
    const b = ((i + 0.5 + seeded(`${seed}-b${i}`, -0.35, 0.35)) / n) * wide;
    const amp = seeded(`${seed}-a${i}`, -wide / n, wide / n) * 0.7;
    const a0 = seeded(`${seed}-s${i}`, 0, long * 0.2);
    const a1 = long - seeded(`${seed}-e${i}`, 0, long * 0.2);
    return <path key={`${tone}${i}`} d={`M ${pt(a0, b)} C ${pt(a0 + (a1 - a0) * 0.3, b + amp)} ${pt(a0 + (a1 - a0) * 0.65, b - amp)} ${pt(a1, b + amp * 0.3)}`} stroke={tone} strokeWidth={wd} opacity={op} fill="none" strokeLinecap="round" />;
  };
  const kx = seeded(`${seed}-kx`, 0.2, 0.8) * long;
  const ky = seeded(`${seed}-ky`, 0.3, 0.7) * wide;
  return (
    <g opacity={opacity}>
      <rect x={x} y={y} width={w} height={h} fill={color} />
      {times(n, (i) => line(i, dark(color, 0.45), 0.34, sw))}
      {times(Math.max(2, Math.round(n / 2)), (i) => line(i * 2 + 1, light(color, 0.35), 0.3, sw))}
      {long > 80 && wide > 14 && (
        <g fill="none" stroke={dark(color, 0.5)} strokeWidth={sw} opacity={0.3}>
          <ellipse cx={dir === "h" ? x + kx : x + ky} cy={dir === "h" ? y + ky : y + kx} rx={dir === "h" ? 9 : 5} ry={dir === "h" ? 5 : 9} />
          <ellipse cx={dir === "h" ? x + kx : x + ky} cy={dir === "h" ? y + ky : y + kx} rx={dir === "h" ? 16 : 9} ry={dir === "h" ? 9 : 16} />
        </g>
      )}
      <rect x={x} y={y} width={dir === "h" ? w : 3} height={dir === "h" ? 3 : h} fill={light(color, 0.5)} opacity={0.4} />
    </g>
  );
};

/** Dashed stitching along a path: seams of a sofa, a cushion, a seat. */
export const Stitch = ({ d, color, sw = 2, dash = "7 6", opacity = 0.7 }: { d: string; color: string; sw?: number; dash?: string; opacity?: number }) => (
  <path d={d} fill="none" stroke={color} strokeWidth={sw} strokeDasharray={dash} strokeLinecap="round" opacity={opacity} />
);

/**
 * Padded vinyl or leather in a grid of buttons, as on a diner booth or a sofa back: a shade at the bottom, soft diamond pinches, a button in every
 * crossing and a bright edge on the top of each pillow.
 */
export const Tufted = ({ x, y, w, h, fill, rows = 3, cols = 3, r = 14, sw = 3, seed = "tuft" }: { x: number; y: number; w: number; h: number; fill: string; rows?: number; cols?: number; r?: number; sw?: number; seed?: string }) => {
  const cw = w / cols;
  const ch = h / rows;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={r} {...ink(fill, sw)} />
      <rect x={x + sw} y={y + h * 0.55} width={w - 2 * sw} height={h * 0.45 - sw} rx={Math.max(0, r - 3)} fill={dark(fill, 0.3)} opacity={0.35} />
      {times(rows, (j) => times(cols, (i) => {
        const px = x + i * cw;
        const py = y + j * ch;
        const j2 = seeded(`${seed}-${i}-${j}`, 0.85, 1);
        return (
          <g key={`${i}-${j}`}>
            <path d={`M ${px + cw * 0.14} ${py + ch * 0.2} Q ${px + cw * 0.5} ${py + ch * 0.02} ${px + cw * 0.86} ${py + ch * 0.2}`} stroke={light(fill, 0.5)} strokeWidth={4} opacity={0.45 * j2} fill="none" strokeLinecap="round" />
            <path d={`M ${px + cw * 0.5} ${py + ch * 0.5} L ${px} ${py} M ${px + cw * 0.5} ${py + ch * 0.5} L ${px + cw} ${py} M ${px + cw * 0.5} ${py + ch * 0.5} L ${px} ${py + ch} M ${px + cw * 0.5} ${py + ch * 0.5} L ${px + cw} ${py + ch}`} stroke={dark(fill, 0.5)} strokeWidth={1.6} opacity={0.3} fill="none" />
            <circle cx={px + cw * 0.5} cy={py + ch * 0.5} r={3.4} fill={dark(fill, 0.55)} />
            <circle cx={px + cw * 0.5 - 1} cy={py + ch * 0.5 - 1.2} r={1.3} fill={light(fill, 0.6)} opacity={0.8} />
          </g>
        );
      }))}
    </g>
  );
};

/** A metal bar or tube with bright and dark bands: chrome stool posts, table edges, window frames. Runs along its longer side. */
export const Chrome = ({ x, y, w, h, tone = "#cfd6dc" }: { x: number; y: number; w: number; h: number; tone?: string }) => {
  const horiz = w >= h;
  const band = (f0: number, f1: number, fill: string, op: number) => horiz
    ? <rect x={x} y={y + h * f0} width={w} height={h * (f1 - f0)} fill={fill} opacity={op} />
    : <rect x={x + w * f0} y={y} width={w * (f1 - f0)} height={h} fill={fill} opacity={op} />;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={tone} stroke={dark(tone, 0.5)} strokeWidth={1.5} />
      {band(0.12, 0.38, "#ffffff", 0.75)}
      {band(0.62, 0.9, dark(tone, 0.55), 0.55)}
    </g>
  );
};

/**
 * A checkerboard floor in perspective, from the wall line `y0` to the lower edge `y1`. Lines meet at (vx, y0 - depth).
 * Tiles are two paths (one per colour), a darker far end, and a bright slanted gloss.
 */
export const PerspectiveFloor = ({ id, x0, x1, y0, y1, vx = 960, depth = 640, cols = 22, rows = 6, a, b, gloss = 0.2 }: { id: string; x0: number; x1: number; y0: number; y1: number; vx?: number; depth?: number; cols?: number; rows?: number; a: string; b: string; gloss?: number }) => {
  const vy = y0 - depth;
  // row lines get closer together towards the wall (perspective): y(t) with t 0..1 from near to far
  const rowY = (k: number) => {
    const t = k / rows;
    const z = 1 / (1 / (y1 - vy) + t * (1 / (y0 - vy) - 1 / (y1 - vy)));
    return vy + z;
  };
  const xAt = (col: number, y: number) => vx + ((x0 + (col / cols) * (x1 - x0)) - vx) * ((y - vy) / (y1 - vy));
  const pa: string[] = [];
  const pb: string[] = [];
  for (let r = 0; r < rows; r++) {
    const yn = rowY(r);
    const yf = rowY(r + 1);
    for (let c = 0; c < cols; c++) {
      const d = `M ${xAt(c, yn).toFixed(1)} ${yn.toFixed(1)} L ${xAt(c + 1, yn).toFixed(1)} ${yn.toFixed(1)} L ${xAt(c + 1, yf).toFixed(1)} ${yf.toFixed(1)} L ${xAt(c, yf).toFixed(1)} ${yf.toFixed(1)} Z`;
      ((r + c) % 2 === 0 ? pa : pb).push(d);
    }
  }
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#1a0c10" stopOpacity={0.4} /></linearGradient>
      </defs>
      <path d={pa.join(" ")} fill={a} />
      <path d={pb.join(" ")} fill={b} />
      <rect x={x0 - 200} y={y0} width={x1 - x0 + 400} height={y1 - y0} fill={`url(#${id})`} />
      {gloss > 0 && (
        <g fill="#ffffff" opacity={gloss}>
          <path d={`M ${vx - 380} ${y1} L ${vx - 300} ${y0 + 8} L ${vx - 250} ${y0 + 8} L ${vx - 310} ${y1} Z`} />
          <path d={`M ${vx + 120} ${y1} L ${vx + 170} ${y0 + 8} L ${vx + 196} ${y0 + 8} L ${vx + 214} ${y1} Z`} opacity={0.7} />
        </g>
      )}
    </g>
  );
};

/** Glossy tiles in rows, every second row shifted (a subway wall): grout lines, a bright corner on each tile, and a slanted shine. */
export const Tiles = ({ x, y, w, h, tw = 70, th = 34, fill, grout, shine = 0.16, seed = "tile" }: { x: number; y: number; w: number; h: number; tw?: number; th?: number; fill: string; grout?: string; shine?: number; seed?: string }) => {
  const g = grout ?? dark(fill, 0.22);
  const rows = Math.ceil(h / th);
  const cols = Math.ceil(w / tw) + 1;
  const hl: string[] = [];
  const vl: string[] = [];
  for (let r = 0; r <= rows; r++) {
    const yy = y + Math.min(h, r * th);
    hl.push(`M ${x} ${yy} H ${x + w}`);
  }
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (tw / 2);
    for (let c = 0; c < cols; c++) {
      const xx = x + c * tw - off;
      if (xx > x && xx < x + w) vl.push(`M ${xx} ${y + r * th} V ${Math.min(y + h, y + (r + 1) * th)}`);
    }
  }
  const glints = times(Math.ceil(rows * cols * 0.22), (i) => {
    const r = Math.floor(seeded(`${seed}-r${i}`, 0, rows));
    const c = Math.floor(seeded(`${seed}-c${i}`, 0, cols - 1));
    const gx = x + c * tw - (r % 2) * (tw / 2) + 5;
    const gy = y + r * th + 5;
    if (gx < x || gx + 14 > x + w || gy + 6 > y + h) return null;
    return <path key={i} d={`M ${gx} ${gy + 6} L ${gx + 12} ${gy}`} stroke="#ffffff" strokeWidth={2.5} strokeLinecap="round" opacity={0.5} />;
  });
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={fill} />
      <path d={hl.join(" ")} stroke={g} strokeWidth={2} opacity={0.8} />
      <path d={vl.join(" ")} stroke={g} strokeWidth={2} opacity={0.8} />
      {glints}
      {shine > 0 && <path d={`M ${x + w * 0.2} ${y + h} L ${x + w * 0.2 + h * 0.5} ${y} H ${x + w * 0.2 + h * 0.5 + 60} L ${x + w * 0.2 + 60} ${y + h} Z`} fill="#fff" opacity={shine} />}
    </g>
  );
};

/** A fabric weave: a very fine cross-hatch over a rectangle (curtains, sofas, tablecloths). Low contrast; leave it out when the thing is small on the screen. */
export const Weave = ({ id, x, y, w, h, color, step = 6, opacity = 0.14 }: { id: string; x: number; y: number; w: number; h: number; color: string; step?: number; opacity?: number }) => (
  <g>
    <defs>
      <pattern id={id} width={step} height={step} patternUnits="userSpaceOnUse">
        <path d={`M 0 0.5 H ${step} M 0.5 0 V ${step}`} stroke={color} strokeWidth={1} />
      </pattern>
    </defs>
    <rect x={x} y={y} width={w} height={h} fill={`url(#${id})`} opacity={opacity} />
  </g>
);

/**
 * A curtain: vertical folds (a light and a dark strip each) that wave a little. `frame` + `sway` move the hem in a soft wind (sway 0 = still).
 * (x, y) = top left; the hem is at y + h. Deep folds at the bottom, tight at the top where it is gathered.
 */
export const Curtain = ({ x, y, w, h, fill, folds = 6, frame = 0, sway = 0, seed = "cur", rod = true }: { x: number; y: number; w: number; h: number; fill: string; folds?: number; frame?: number; sway?: number; seed?: string; rod?: boolean }) => {
  const fw = w / folds;
  const wave = (i: number, v: number) => sway * Math.sin(frame / 52 + i * 0.9 + seeded(`${seed}-w${i}`, 0, 3)) * v;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} fill={fill} />
      {times(folds, (i) => {
        const x0 = x + i * fw;
        const hem = wave(i, 14);
        const hem2 = wave(i + 0.5, 14);
        return (
          <g key={i}>
            <path d={`M ${x0} ${y} L ${x0 + fw * 0.5} ${y} Q ${x0 + fw * 0.5 + hem2} ${y + h * 0.6} ${x0 + fw * 0.5 + hem2 * 1.4} ${y + h} L ${x0 + hem * 1.4} ${y + h} Q ${x0 + hem} ${y + h * 0.6} ${x0} ${y} Z`} fill={dark(fill, 0.22)} opacity={0.55} />
            <path d={`M ${x0 + fw * 0.5} ${y} L ${x0 + fw * 0.8} ${y} Q ${x0 + fw * 0.8 + hem2} ${y + h * 0.55} ${x0 + fw * 0.8 + hem2 * 1.3} ${y + h} L ${x0 + fw * 0.5 + hem2 * 1.4} ${y + h} Q ${x0 + fw * 0.5 + hem2} ${y + h * 0.6} ${x0 + fw * 0.5} ${y} Z`} fill={light(fill, 0.25)} opacity={0.4} />
            <path d={`M ${x0} ${y} Q ${x0 + hem} ${y + h * 0.6} ${x0 + hem * 1.4} ${y + h}`} stroke={dark(fill, 0.5)} strokeWidth={1.8} fill="none" opacity={0.45} />
          </g>
        );
      })}
      <rect x={x} y={y} width={w} height={Math.min(14, h * 0.05)} fill={dark(fill, 0.3)} opacity={0.5} />
      {rod && <rect x={x - 10} y={y - 10} width={w + 20} height={10} rx={5} {...ink("#6a4a30", 2.5)} />}
    </g>
  );
};

/** A few wisps of steam that rise, widen and fade, then start again. Slow and small. `frame` is the film frame. */
export const Steam = ({ x, y, frame, seed = "steam", n = 3, h = 70, color = "#ffffff", opacity = 0.5 }: { x: number; y: number; frame: number; seed?: string; n?: number; h?: number; color?: string; opacity?: number }) => (
  <g fill="none" stroke={color} strokeLinecap="round" strokeWidth={4}>
    {times(n, (i) => {
      const period = 150 + i * 23;
      const t = ((frame + seeded(`${seed}-t${i}`, 0, period)) % period) / period;
      const px = x + (i - (n - 1) / 2) * 14 + Math.sin(t * 6 + i) * 6;
      const py = y - t * h;
      return <path key={i} d={`M ${px} ${py + 24} q 8 -8 0 -16 t 0 -16`} opacity={opacity * Math.sin(Math.PI * t)} strokeWidth={3 + t * 3} />;
    })}
  </g>
);

// ---------- rain on glass ----------
const smooth = (t: number) => { const c = Math.max(0, Math.min(1, t)); return c * c * (3 - 2 * c); };

/**
 * Drops on a pane of glass. Each drop sits, then runs a little way down and stops, leaving a thin wet trail; a few are large.
 * Between x..x+w and y..y+h; `n` drops. `wiped(px, py, frame)` may return 0..1 to hide a drop (wipers have just passed).
 * Light catches the lower edge of each drop (`glint`). Pure function of `frame`.
 */
export const GlassDrops = ({ x, y, w, h, frame, seed, n, tint = "#dcecff", glint = "#ffffff", opacity = 1, wiped, big = 1 }: {
  x: number; y: number; w: number; h: number; frame: number; seed: string; n: number; tint?: string; glint?: string; opacity?: number;
  wiped?: (px: number, py: number, frame: number) => number; big?: number;
}) => (
  <g>
    {times(n, (i) => {
      const px = x + seeded(`${seed}-x${i}`, 0, w);
      const py = y + seeded(`${seed}-y${i}`, 0, h * 0.8);
      const r = (seeded(`${seed}-r${i}`) ** 2 * 5.5 + 2.2) * big;
      const runner = seeded(`${seed}-q${i}`) < 0.45;
      const cycle = 260 + seeded(`${seed}-c${i}`, 0, 380);
      const u = ((frame + seeded(`${seed}-o${i}`, 0, cycle)) % cycle) / cycle;
      const run = runner ? seeded(`${seed}-d${i}`, 50, 190) * smooth(u / 0.3) : 0;
      const fade = Math.min(1, u * 14, (1 - u) * 14);
      const vis = (wiped ? wiped(px, py, frame) : 1) * (runner ? fade : 1) * opacity;
      if (vis < 0.02) return null;
      const cy = py + run;
      const wob = Math.sin(u * 40 + i) * 0.8 * (run > 0 && u < 0.3 ? 1 : 0);
      return (
        <g key={i} opacity={vis}>
          {run > 2 && <path d={`M ${px} ${py} Q ${px + wob * 2} ${py + run / 2} ${px + wob} ${cy}`} stroke={tint} strokeWidth={Math.max(1.2, r * 0.55)} strokeLinecap="round" fill="none" opacity={0.22} />}
          <ellipse cx={px + wob} cy={cy} rx={r} ry={r * 1.25} fill={tint} opacity={0.2} />
          <ellipse cx={px + wob} cy={cy} rx={r} ry={r * 1.25} fill="none" stroke={tint} strokeWidth={1.1} opacity={0.55} />
          <path d={`M ${px + wob - r * 0.6} ${cy + r * 0.8} Q ${px + wob} ${cy + r * 1.5} ${px + wob + r * 0.6} ${cy + r * 0.8}`} stroke={glint} strokeWidth={Math.max(1, r * 0.35)} fill="none" opacity={0.6} strokeLinecap="round" />
          <circle cx={px + wob - r * 0.35} cy={cy - r * 0.45} r={Math.max(0.8, r * 0.22)} fill="#fff" opacity={0.85} />
        </g>
      );
    })}
  </g>
);

/**
 * Soft out-of-focus lamps seen through wet glass: round blurs of light that drift sideways, swell and fade.
 * `colors` cycle over the blobs. Screen blended, so they only add light. Put them BEHIND people.
 */
export const Bokeh = ({ uid, x, y, w, h, frame, seed, n, colors, drift = 1, opacity = 0.5, rmin = 24, rmax = 64 }: {
  uid: string; x: number; y: number; w: number; h: number; frame: number; seed: string; n: number; colors: string[]; drift?: number; opacity?: number; rmin?: number; rmax?: number;
}) => (
  <g style={{ mixBlendMode: "screen" }}>
    <defs>
      {colors.map((c, k) => (
        <radialGradient key={k} id={`${uid}bk${seed}${k}`}>
          <stop offset="0" stopColor={c} stopOpacity={0.6} /><stop offset="0.7" stopColor={c} stopOpacity={0.45} /><stop offset="0.92" stopColor={c} stopOpacity={0.3} /><stop offset="1" stopColor={c} stopOpacity={0} />
        </radialGradient>
      ))}
    </defs>
    {times(n, (i) => {
      const r = seeded(`${seed}-r${i}`, rmin, rmax);
      const speed = seeded(`${seed}-s${i}`, 0.4, 1.4) * drift * (i % 2 ? 1 : -1);
      const span = w + 2 * r;
      const bx = x - r + ((((seeded(`${seed}-x${i}`, 0, span) + frame * speed) % span) + span) % span);
      const by = y + seeded(`${seed}-y${i}`, 0, h) + Math.sin(frame / 90 + i * 1.7) * 4;
      const pulse = 0.55 + 0.45 * Math.sin(frame / 55 + i * 2.3) ** 2;
      return <ellipse key={i} cx={bx} cy={by} rx={r} ry={r * 0.9} fill={`url(#${uid}bk${seed}${i % colors.length})`} opacity={opacity * pulse} />;
    })}
  </g>
);
