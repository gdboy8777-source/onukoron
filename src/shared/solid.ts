/**
 * Drawing in 2.5D, shared by face, hair, body and hands (round 7; the model is `src/check/study.tsx`).
 * A point has a depth. Turning the head slides every point by its depth, so nothing jumps and nothing is redrawn.
 */
export type P = readonly [number, number];
/** x, y, depth towards the viewer (neck axis = 0). In the side view the depth is the x. */
export type P3 = readonly [number, number, number];

const n1 = (v: number) => Math.round(v * 10) / 10;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Turn steps are 45 degrees. A person in the quarter view (turn 1) shows the face only this far round, so both eyes stay whole. */
export const QUARTER = 0.6;
/** The turn that is really drawn for a turn from -1 to 1. Beyond 1 the drawn side and back views take over. */
export const viewTurn = (turn: number) => QUARTER * Math.max(-1, Math.min(1, turn));

/** Where a point is seen after a turn (in steps of 45 degrees, already passed through `viewTurn`). */
export const turned = ([x, y, z]: P3, turn: number): P => {
  const a = turn * Math.PI / 4;
  return [x * Math.cos(a) + z * Math.sin(a), y];
};
/** How wide a feature at `x` looks after the turn, compared with the front view: the face is a cylinder. */
export const widthAt = (x: number, turn: number) => Math.cos(turn * Math.PI / 4 + x / 190) / Math.cos(x / 190);

/** A smooth SVG curve through points. */
export const curve = (p: readonly P[], closed = false, start = true) => {
  const at = (i: number) => (closed ? p[(i + p.length) % p.length] : p[Math.max(0, Math.min(p.length - 1, i))]);
  let d = `${start ? "M" : "L"}${n1(p[0][0])} ${n1(p[0][1])}`;
  for (let i = 0; i < (closed ? p.length : p.length - 1); i++) {
    const [a, b, c, e] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += `C${n1(b[0] + (c[0] - a[0]) / 6)} ${n1(b[1] + (c[1] - a[1]) / 6)} ${n1(c[0] - (e[0] - b[0]) / 6)} ${n1(c[1] - (e[1] - b[1]) / 6)} ${n1(c[0])} ${n1(c[1])}`;
  }
  return closed ? `${d}Z` : d;
};
/** The closed area between two curves. */
export const between = (a: readonly P[], b: readonly P[]) => `${curve(a)}${curve([...b].reverse(), false, false)}Z`;
/** A curve between two curves with the same number of points: strands of hair, folds, stripes on a form. */
export const mix = (a: readonly P[], b: readonly P[], t: number): P[] => a.map((p, i): P => [lerp(p[0], b[i][0], t), lerp(p[1], b[i][1], t)]);
