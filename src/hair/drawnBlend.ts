import type { ReactNode } from "react";
import type { CharacterDesign } from "../shared/types";

export type V = [number, number];

/** One view of one hairstyle, in head space. Every view of a style has the same number of points in the same order. */
export type ViewSpec = {
  /** Closed outline of the whole mass. */
  ring: V[];
  /** Open line from the left to the right: the lower edge of the part that lies over the skull (hairline). */
  line: V[];
  /** Centre line of the light band. */
  shine: V[];
  shine2?: V[];
  /** Closed flat shadow shape. */
  shade: V[];
  /** Big cuts between clumps: start, bend, end. */
  cuts: V[][];
};

export type ExtraProps = { design: CharacterDesign; ow: number; turn: number; sway: number };

export type DrawnStyle = {
  /** Key views: 0 front, 1 quarter, 2 side, 4 back (3 is blended). Faces to the right for positive turns. */
  keys: { 0: ViewSpec; 1: ViewSpec; 2: ViewSpec; 4: ViewSpec };
  /** Ring points that are sharp (tips of locks). */
  corners: ReadonlySet<number>;
  /** Ring points where the part over the skull starts (left) and ends (right); it runs over the top. */
  joinL: number;
  joinR: number;
  /** How much the lower hair swings with the head. */
  swing: number;
  extraBack?: (p: ExtraProps) => ReactNode;
  extraFront?: (p: ExtraProps) => ReactNode;
};

const mirrorView = (v: ViewSpec): ViewSpec => {
  const m = (pts: V[]): V[] => pts.map(([x, y]) => [-x, y]);
  return { ring: m(v.ring), line: m(v.line), shine: m(v.shine), shine2: v.shine2 ? m(v.shine2) : undefined, shade: m(v.shade), cuts: v.cuts.map(m) };
};

const lerpPts = (a: V[], b: V[], u: number): V[] => a.map((p, i) => [p[0] + (b[i][0] - p[0]) * u, p[1] + (b[i][1] - p[1]) * u]);

const lerpView = (a: ViewSpec, b: ViewSpec, u: number): ViewSpec => ({
  ring: lerpPts(a.ring, b.ring, u),
  line: lerpPts(a.line, b.line, u),
  shine: lerpPts(a.shine, b.shine, u),
  shine2: a.shine2 && b.shine2 ? lerpPts(a.shine2, b.shine2, u) : a.shine2 ?? b.shine2,
  shade: lerpPts(a.shade, b.shade, u),
  cuts: a.cuts.map((c, i) => lerpPts(c, b.cuts[i], u)),
});

const ease = (u: number) => u * u * (3 - 2 * u);

/**
 * The drawing for any turn from -4 to 4. For negative turns the picture is mirrored; the front view is mirrored
 * first, so that the picture is the same for +0 and -0 (no jump when the head passes the front).
 */
export const blendView = (style: DrawnStyle, turn: number): ViewSpec => {
  const t = Math.min(4, Math.abs(turn));
  const neg = turn < 0;
  const k = style.keys;
  const front = neg ? mirrorView(k[0]) : k[0];
  let v: ViewSpec;
  if (t <= 1) v = lerpView(front, k[1], ease(t));
  else if (t <= 2) v = lerpView(k[1], k[2], ease(t - 1));
  else v = lerpView(k[2], k[4], ease((t - 2) / 2));
  return neg ? mirrorView(v) : v;
};
