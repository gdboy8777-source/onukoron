import type { MouthShape } from "../shared/types";
import { n2 } from "./color";

/**
 * One mouth, described by a few numbers. Every mouth shape is a set of these numbers, so the
 * mouth morphs by blending numbers, never by swapping pictures. Units are head-space px;
 * the origin is the middle of the mouth line, y down.
 */
export type MouthParams = {
  /** Half width. */
  w: number;
  /** Corner height: negative = corners up (smile), positive = corners down. */
  cl: number;
  /** Height of the upper lip's inner edge in the middle. */
  up: number;
  /** Height of the lower lip's inner edge in the middle. */
  lo: number;
  /** Thickness of the upper and lower lip. */
  tu: number;
  tl: number;
  /** 0..1 upper teeth, lower teeth, tongue. */
  teeth: number;
  teethLow: number;
  tongue: number;
};

export const MOUTH_KEYS = ["w", "cl", "up", "lo", "tu", "tl", "teeth", "teethLow", "tongue"] as const;

export const MOUTH_SHAPES: Record<MouthShape, MouthParams> = {
  M: { w: 44, cl: 1, up: 0, lo: 0, tu: 9, tl: 12, teeth: 0, teethLow: 0, tongue: 0 },
  slit: { w: 48, cl: 0, up: -5, lo: 7, tu: 8, tl: 11, teeth: 1, teethLow: 0.6, tongue: 0 },
  AH: { w: 46, cl: 3, up: -15, lo: 46, tu: 8, tl: 11, teeth: 0.8, teethLow: 0, tongue: 0.7 },
  EE: { w: 68, cl: -5, up: -8, lo: 14, tu: 6, tl: 8, teeth: 1, teethLow: 0.9, tongue: 0 },
  OO: { w: 25, cl: 0, up: -19, lo: 24, tu: 11, tl: 13, teeth: 0, teethLow: 0, tongue: 0.35 },
  smileClosed: { w: 60, cl: -17, up: 5, lo: 5, tu: 7, tl: 11, teeth: 0, teethLow: 0, tongue: 0 },
  pressDown: { w: 43, cl: 13, up: -4, lo: -3, tu: 7, tl: 11, teeth: 0, teethLow: 0, tongue: 0 },
  shout: { w: 60, cl: 7, up: -24, lo: 58, tu: 8, tl: 10, teeth: 1, teethLow: 0, tongue: 0.9 },
};

/** The mouth at rest: a closed line with the corners a little up, a hint of a smile. */
export const MOUTH_REST: MouthParams = { w: 45, cl: -4.5, up: 0, lo: 0, tu: 9, tl: 12, teeth: 0, teethLow: 0, tongue: 0 };

export const mouthGap = (p: MouthParams) => Math.max(0, p.lo - p.up);

/** A mouth is closed when the lips touch: no dark inside can be seen. */
export const MOUTH_CLOSED_GAP = 2.5;
export const isClosed = (p: MouthParams) => mouthGap(p) < MOUTH_CLOSED_GAP;

/** Weighted mix of shapes. Weights are normalised, so they need not add up to 1. */
export const mixShapes = (weights: Partial<Record<MouthShape, number>>): MouthParams => {
  const out: MouthParams = { w: 0, cl: 0, up: 0, lo: 0, tu: 0, tl: 0, teeth: 0, teethLow: 0, tongue: 0 };
  let total = 0;
  for (const [name, weight] of Object.entries(weights) as [MouthShape, number][]) {
    if (!weight) continue;
    total += weight;
    for (const key of MOUTH_KEYS) out[key] += MOUTH_SHAPES[name][key] * weight;
  }
  if (total <= 0) return { ...MOUTH_SHAPES.M };
  for (const key of MOUTH_KEYS) out[key] /= total;
  return out;
};

export const lerpMouth = (a: MouthParams, b: MouthParams, t: number): MouthParams => {
  const out = { ...a };
  for (const key of MOUTH_KEYS) out[key] = a[key] + (b[key] - a[key]) * t;
  return out;
};

/** Largest change of any mouth number between two mouths, as a share of the full range of shapes. */
export const mouthDistance = (a: MouthParams, b: MouthParams) => {
  let worst = 0;
  for (const key of ["w", "cl", "up", "lo"] as const) {
    const values = Object.values(MOUTH_SHAPES).map((s) => s[key]);
    const range = Math.max(...values) - Math.min(...values);
    worst = Math.max(worst, Math.abs(a[key] - b[key]) / range);
  }
  return worst;
};

// Lip edges: two cubic halves, so the middle sits exactly at `y` and the corners at (-wl, cl) and
// (wr, cl). wl and wr differ when the head is turned.
const edgeForward = (wl: number, wr: number, cl: number, y: number) => {
  const c = cl + (y - cl) * 0.96;
  return `C ${n2(-wl * 0.62)} ${n2(c)} ${n2(-wl * 0.3)} ${n2(y)} 0 ${n2(y)} C ${n2(wr * 0.3)} ${n2(y)} ${n2(wr * 0.62)} ${n2(c)} ${n2(wr)} ${n2(cl)}`;
};
const edgeBackward = (wl: number, wr: number, cl: number, y: number) => {
  const c = cl + (y - cl) * 0.96;
  return `C ${n2(wr * 0.62)} ${n2(c)} ${n2(wr * 0.3)} ${n2(y)} 0 ${n2(y)} C ${n2(-wl * 0.3)} ${n2(y)} ${n2(-wl * 0.62)} ${n2(c)} ${n2(-wl)} ${n2(cl)}`;
};

export type MouthPaths = { inside: string; upperLip: string; lowerLip: string; seam: string };

export const mouthPaths = (p: MouthParams, wl = p.w, wr = p.w): MouthPaths => {
  const start = `M ${n2(-wl)} ${n2(p.cl)}`;
  const lo = Math.max(p.lo, p.up);
  return {
    inside: `${start} ${edgeForward(wl, wr, p.cl, p.up)} ${edgeBackward(wl, wr, p.cl, lo)} Z`,
    upperLip: `${start} ${edgeForward(wl, wr, p.cl, p.up - p.tu)} ${edgeBackward(wl, wr, p.cl, p.up)} Z`,
    lowerLip: `${start} ${edgeForward(wl, wr, p.cl, lo)} ${edgeBackward(wl, wr, p.cl, lo + p.tl)} Z`,
    seam: `${start} ${edgeForward(wl, wr, p.cl, (p.up + lo) / 2)}`,
  };
};
