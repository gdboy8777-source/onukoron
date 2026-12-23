import type { CSSProperties, ReactNode } from "react";
import type { Mood } from "../shared";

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
