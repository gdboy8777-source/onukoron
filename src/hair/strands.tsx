import { useId } from "react";
import { seeded, smallness, useLens, type CharacterDesign } from "../shared";
import { mix as mixColor, n2 } from "../face/color";
import { curve } from "./drawn";
import type { V, ViewSpec } from "./drawnBlend";

/**
 * The hair engine (round 7). A hair style is DATA: where the strands flow, how many, and what kind of stroke each one is.
 * The renderer draws the strands between the edges of a view (`ViewSpec`, head space), the way the study (`study-face`)
 * does: two edges per side and many fine strands between them, a shine, and a few dark locks.
 *
 * - `fall`: strands start near the parting and fall along the outer edge (bob, long hair).
 * - `radial`: strands leave a crown point and go out to the edge (short hair, bun).
 * - `stroke`: straight, wavy, curly (many small curved strokes), coily (tight, short).
 *
 * Strands are the same from frame to frame: every random number comes from the index of the strand (`seeded`), and the
 * ends follow the edges of the view, which are blended smoothly for every turn. Nothing is drawn for small heads.
 */
export type StrokeKind = "straight" | "wavy" | "curly" | "coily";
export type Flow =
  | { kind: "fall"; /** Ring indices from the crown to the tip, one list per side. */ paths: number[][]; /** How far the inner edge is pulled in, 0..1. */ inset: number }
  | { kind: "radial"; ranges: number[][]; /** Where the strands start, relative to the top of the mass. */ origin?: V; reach?: number };
export type StrandStyle = {
  flow: Flow;
  /** Strands per side (fall) or in all (radial). */
  count: number;
  stroke: StrokeKind;
  /** Size of the wave or curl, head units. */
  wave: number;
  /** Width range of a strand, head units. */
  width: [number, number];
  /** Every n-th strand is a dark one. */
  darkEvery?: number;
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpV = (a: V, b: V, t: number): V => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
const smooth = (t: number) => { const u = Math.max(0, Math.min(1, t)); return u * u * (3 - 2 * u); };

/** `m` points evenly spaced along the length of a polyline. */
export const resample = (p: V[], m: number): V[] => {
  const len = [0];
  for (let i = 1; i < p.length; i++) len.push(len[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const total = len[len.length - 1] || 1;
  const out: V[] = [];
  let k = 0;
  for (let j = 0; j < m; j++) {
    const d = (total * j) / (m - 1);
    while (k < p.length - 2 && len[k + 1] < d) k++;
    const seg = len[k + 1] - len[k] || 1;
    out.push(lerpV(p[k], p[k + 1], Math.max(0, Math.min(1, (d - len[k]) / seg))));
  }
  return out;
};

/** Pushes a base line sideways by a wave: straight leaves it alone. The size grows towards the end, as in the study. */
const waved = (base: V[], kind: StrokeKind, amp: number, phase: number, flutter: number): V[] => {
  const n = base.length;
  return base.map((p, j): V => {
    const a = base[Math.max(0, j - 1)], b = base[Math.min(n - 1, j + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    const u = j / (n - 1);
    let off = 0;
    if (kind === "wavy") off = amp * Math.sin(phase + j * 0.95) * (0.25 + u);
    else if (kind === "curly") off = amp * Math.sin(phase + j * 1.9) * (0.6 + u * 0.5);
    else if (kind === "coily") off = amp * Math.sin(phase + j * 2.7);
    off += flutter * u * u;
    return [p[0] - (dy / l) * off, p[1] + (dx / l) * off];
  });
};

export type Stroke = { d: string; tone: 0 | 1 | 2; w: number };

/** Every strand of a view, as paths. `frame` only gives the tips a small ripple (the strands themselves never change). */
export const strandsOf = (v: ViewSpec, s: StrandStyle, seed: string, frame: number, sway: number): Stroke[] => {
  const out: Stroke[] = [];
  const ring = v.ring;
  const cx = ring.reduce((a, p) => a + p[0], 0) / ring.length;
  const dark = s.darkEvery ?? 4;
  const M = s.stroke === "curly" || s.stroke === "coily" ? 15 : 9;
  const tone = (i: number): 0 | 1 | 2 => (i % dark === 0 ? 0 : i % 3 === 1 ? 1 : 2);
  const ripple = (i: number) => Math.sin(frame / 9 + i * 0.7) * Math.min(3, 0.6 + Math.abs(sway) * 0.35);

  if (s.flow.kind === "fall") {
    const { inset } = s.flow;
    s.flow.paths.forEach((path, side) => {
      const outer = resample(path.map((i) => ring[i]), M);
      const inner = outer.map((p, j): V => [cx + (p[0] - cx) * (1 - inset * smooth((j / (M - 1) + 0.16) / 0.4)), p[1]]);
      for (let i = 0; i < s.count; i++) {
        const t = (i + 0.5) / s.count;
        const id = `${seed}${side}-${i}`;
        const base = inner.map((p, j): V => {
          const q = lerpV(p, outer[j], t);
          // Strands run on a little past the edge: the outline of the mass cuts them, so the ends follow the curl.
          return j === M - 1 ? [q[0], q[1] + 10 + seeded(`${id}e`, -6, 6)] : q;
        });
        const pts = waved(base, s.stroke, s.wave * seeded(`${id}a`, 0.6, 1.2), seeded(`${id}p`, 0, 6.3), ripple(i));
        out.push({ d: curve(pts, null, false), tone: tone(i), w: seeded(`${id}w`, s.width[0], s.width[1]) });
      }
    });
  } else {
    const { ranges, reach = 0.1 } = s.flow;
    const top = Math.min(...ring.map((p) => p[1]));
    const origin: V = s.flow.origin ? [cx + s.flow.origin[0], top + s.flow.origin[1]] : [cx, top + 60];
    const edge: V[] = ranges.flatMap((r) => resample(r.map((i) => ring[i]), 12));
    const targets = resample(edge, s.count + 1);
    for (let i = 0; i < s.count; i++) {
      const t = (i + 0.5) / s.count;
      const id = `${seed}r-${i}`;
      const target = targets[i];
      const r = lerp(0.2, 0.55, seeded(`${id}s`, 0, 1));
      const start = lerpV(origin, target, r);
      const end: V = [target[0] + (target[0] - origin[0]) * reach, target[1] + (target[1] - origin[1]) * reach];
      const dx = end[0] - start[0], dy = end[1] - start[1], l = Math.hypot(dx, dy) || 1;
      const bow = seeded(`${id}b`, -0.12, 0.12) * l;
      const mid = lerpV(start, end, 0.5);
      const ctl: V = [mid[0] - (dy / l) * bow, mid[1] + (dx / l) * bow];
      const base = Array.from({ length: M }, (_, j): V => {
        const u = j / (M - 1);
        return [lerp(lerp(start[0], ctl[0], u), lerp(ctl[0], end[0], u), u), lerp(lerp(start[1], ctl[1], u), lerp(ctl[1], end[1], u), u)];
      });
      const pts = waved(base, s.stroke, s.wave * seeded(`${id}a`, 0.5, 1.1), seeded(`${id}p`, 0, 6.3), ripple(i) * 0.5);
      out.push({ d: curve(pts, null, false), tone: tone(i + Math.round(t * 2)), w: seeded(`${id}w`, s.width[0], s.width[1]) });
    }
  }
  return out;
};

/** The strands of one view, for the inside of a clip. Heads smaller than about 130 px (`ow` > 6) get none. */
export const Strands = ({ v, s, design, ow, frame, sway, seed }: { v: ViewSpec; s: StrandStyle; design: CharacterDesign; ow: number; frame: number; sway: number; seed: string }) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const lens = useLens();
  if (smallness(ow, lens) > 6) return null;
  const shineY = v.shine.reduce((a, p) => a + p[1], 0) / v.shine.length;
  const light = mixColor(design.hairShade, "#ffffff", 0.3);
  const lighter = mixColor(design.hairShade, "#ffffff", 0.55);
  const darker = mixColor(design.hair, "#000000", 0.5);
  const strokes = strandsOf(v, s, seed, frame, sway);
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <defs>
        {/* The shine runs across the strands: light near the shine band, quiet above and below. */}
        <linearGradient id={`${uid}g`} gradientUnits="userSpaceOnUse" x1={0} x2={0} y1={n2(shineY - 120)} y2={n2(shineY + 220)}>
          <stop offset="0" stopColor={design.hairShade} /><stop offset="0.28" stopColor={lighter} /><stop offset="0.45" stopColor={light} />
          <stop offset="0.75" stopColor={design.hairShade} /><stop offset="1" stopColor={design.hair} />
        </linearGradient>
      </defs>
      {strokes.map((k, i) => (
        <path key={i} d={k.d} stroke={k.tone === 0 ? darker : `url(#${uid}g)`} strokeWidth={n2(k.w)} opacity={k.tone === 0 ? 0.5 : k.tone === 1 ? 0.8 : 0.5} />
      ))}
    </g>
  );
};
