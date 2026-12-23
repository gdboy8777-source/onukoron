import type { ReactNode } from "react";
import { curve, pt } from "./geometry";
import type { Limb } from "./geometry";
import { add, clamp, lerp, mix, v } from "./math";
import type { V } from "./math";

/**
 * Cloth with volume (round 7, agent 1). Everything here is drawn by numbers: gradients that follow the limb, soft folds,
 * weave and stitching. The shapes (outlines, sleeves) come from the rig in `Character.tsx`; this file only decorates them,
 * so all of it moves with the body. Taught by `src/check/study.tsx`.
 */
export type Material = "denim" | "flannel" | "knit" | "fleece" | "jersey" | "blouse";

export const materialOf = (kind: string): Material => {
  switch (kind) {
    case "denimJacket": return "denim";
    case "flannel": return "flannel";
    case "sweater": case "cardigan": return "knit";
    case "hoodie": return "fleece";
    case "blouse": case "uniform": return "blouse";
    default: return "jersey";
  }
};

/** A fine repeating texture for a material. Lines are tinted from the cloth colour. Left out when the person is small. */
export const Texture = ({ id, mat, color }: { id: string; mat: Material; color: string }) => {
  const dk = mix(color, "#000000", 0.5);
  const lt = mix(color, "#ffffff", 0.55);
  switch (mat) {
    case "denim":
      return (
        <pattern id={id} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
          <path d="M0 1.2h5M0 3.7h5" stroke={lt} strokeWidth="0.7" opacity="0.32" />
          <path d="M1.5 0v5" stroke={dk} strokeWidth="0.6" opacity="0.3" />
        </pattern>
      );
    case "flannel":
      return (
        <pattern id={id} width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <path d="M0 1h4" stroke={lt} strokeWidth="0.8" opacity="0.2" />
          <path d="M0 3h4" stroke={dk} strokeWidth="0.7" opacity="0.2" />
          <path d="M2 0v4" stroke={dk} strokeWidth="0.5" opacity="0.14" />
        </pattern>
      );
    case "knit":
      return (
        <pattern id={id} width="8" height="9" patternUnits="userSpaceOnUse">
          <path d="M0.4 0.6L4 8L7.6 0.6" fill="none" stroke={dk} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" opacity="0.2" />
          <path d="M0.4 1.9L4 9.2L7.6 1.9" fill="none" stroke={lt} strokeWidth="1" strokeLinejoin="round" strokeLinecap="round" opacity="0.2" />
        </pattern>
      );
    case "fleece":
      return (
        <pattern id={id} width="11" height="11" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="3" r="0.9" fill={lt} opacity="0.2" />
          <circle cx="8" cy="1.5" r="0.7" fill={dk} opacity="0.2" />
          <circle cx="5.5" cy="6.5" r="1" fill={lt} opacity="0.16" />
          <circle cx="1.5" cy="9" r="0.7" fill={dk} opacity="0.18" />
          <circle cx="9.5" cy="8.5" r="0.9" fill={lt} opacity="0.18" />
        </pattern>
      );
    case "blouse":
      return (
        <pattern id={id} width="4" height="4" patternUnits="userSpaceOnUse">
          <path d="M0 2h4" stroke={dk} strokeWidth="0.5" opacity="0.1" />
          <path d="M2 0v4" stroke={lt} strokeWidth="0.5" opacity="0.14" />
        </pattern>
      );
    default:
      return (
        <pattern id={id} width="3" height="3" patternUnits="userSpaceOnUse">
          <path d="M1.5 0v3" stroke={dk} strokeWidth="0.7" opacity="0.1" />
          <path d="M0 0.4h3" stroke={lt} strokeWidth="0.5" opacity="0.08" />
        </pattern>
      );
  }
};

/** A soft crease: wide faint strokes under a thin dark line, with a light line beside it. `d` is a path. */
export const Fold = ({ d, shade, hi, w = 4, o = 1 }: { d: string; shade: string; hi: string; w?: number; o?: number }) => (
  <g fill="none" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} stroke={shade} strokeWidth={w * 3.2} opacity={0.08 * o} />
    <path d={d} stroke={shade} strokeWidth={w * 1.8} opacity={0.12 * o} />
    <path d={d} stroke={shade} strokeWidth={w * 0.7} opacity={0.32 * o} />
    <path d={d} transform={`translate(${(w * 0.5).toFixed(1)} ${(-w * 1.1).toFixed(1)})`} stroke={hi} strokeWidth={w * 0.9} opacity={0.2 * o} />
  </g>
);

/** Topstitching: short dashes in a thread colour. */
export const Stitch = ({ d, color, w = 1.4, o = 0.8, dash = "5 3.2" }: { d: string; color: string; w?: number; o?: number; dash?: string }) => (
  <path d={d} fill="none" stroke={color} strokeWidth={w} strokeDasharray={dash} strokeLinecap="round" opacity={o} />
);

/**
 * Soft volume on a trunk garment: light from the upper left, darker where the form turns away on both sides, and a
 * little darker towards the waist. `d` is the garment outline in torso space.
 */
export const TorsoVolume = ({ uid, d, color, shade, dir, tex, kind }: { uid: string; d: string; color: string; shade: string; dir: number; tex?: string; kind: Material }) => {
  const dark = mix(shade, "#000000", 0.18);
  const hi = mix(color, "#ffffff", 0.34);
  const strong = kind === "fleece" || kind === "knit" ? 1.12 : 1;
  const [x1, x2] = dir > 0 ? [0, 1] : [1, 0];
  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-h`} x1={x1} y1={0} x2={x2} y2={0}>
          <stop offset="0" stopColor={dark} stopOpacity={0.5 * strong} />
          <stop offset="0.1" stopColor={shade} stopOpacity={0.2 * strong} />
          <stop offset="0.32" stopColor={hi} stopOpacity={0.26} />
          <stop offset="0.58" stopColor={hi} stopOpacity={0} />
          <stop offset="0.8" stopColor={shade} stopOpacity={0.22 * strong} />
          <stop offset="1" stopColor={dark} stopOpacity={0.6 * strong} />
        </linearGradient>
        <linearGradient id={`${uid}-v`} x1={0} y1={0} x2={0} y2={1}>
          <stop offset="0" stopColor={hi} stopOpacity={0.14} />
          <stop offset="0.3" stopColor={hi} stopOpacity={0} />
          <stop offset="0.7" stopColor={shade} stopOpacity={0.08} />
          <stop offset="1" stopColor={dark} stopOpacity={0.3} />
        </linearGradient>
      </defs>
      {tex && <path d={d} fill={tex} />}
      <path d={d} fill={`url(#${uid}-h)`} />
      <path d={d} fill={`url(#${uid}-v)`} />
    </g>
  );
};

export type SleeveVolumeProps = {
  uid: string;
  l: Limb;
  /** Half widths of the sleeve at `t`, as used to build `l`. */
  w: (t: number) => { a: number; b: number };
  endT: number;
  color: string;
  shade: string;
  /** Which way the light comes from in rig space: +1 when it comes from the right of the rig, -1 from the left. */
  lightX: number;
  /** 0 to 1: how much the elbow is bent. A relaxed arm still gets a little fold. */
  bend: number;
  /** +1 when the `a` side is the inside of the bend, -1 for `b`. */
  bendSide: number;
  mat: Material;
  tex?: string;
  /** Thread colour for topstitching (denim). */
  thread?: string;
  small?: boolean;
  near: boolean;
};

/** +1 when the normal `n` points towards the light (light from the upper left or upper right). */
const sgnOf = (n: V, lx: number) => (n.x * lx * 0.7 - n.y * 0.7 >= 0 ? 1 : -1);

/** Volume on one sleeve: dark at both edges (more on the side away from the light), light along the lit middle, folds at the elbow and the cuff. */
export const SleeveVolume = ({ uid, l, w, endT, color, shade, lightX, bend, bendSide, mat, tex, thread, small, near }: SleeveVolumeProps) => {
  const dark = mix(shade, "#000000", 0.2);
  const hi = mix(color, "#ffffff", 0.38);
  const mid = w(0.5);
  const m = (mid.a + mid.b) / 2;
  const ts = Array.from({ length: 11 }, (_, i) => (i / 10) * endT);
  const lit = ts.map((t) => {
    const q = l.at(t);
    const n = l.normalAt(t);
    const s = sgnOf(n, lightX);
    const ww = w(t);
    const off = (s > 0 ? ww.a : ww.b) * 0.32;
    return add(q, v(n.x * s * off, n.y * s * off));
  });
  const sMid = sgnOf(l.normalAt(0.5), lightX);
  // The edge on the side away from the light is darker.
  const shadowEdge = sMid > 0 ? l.edgeB : l.edgeA;
  const litEdge = sMid > 0 ? l.edgeA : l.edgeB;
  const dim = near ? 1 : 0.85;
  const edgeStrokes = (path: string, k: number) =>
    [[0.95, 0.1], [0.55, 0.13], [0.3, 0.16]].map(([wf, o], i) => <path key={i} d={path} fill="none" stroke={dark} strokeWidth={m * wf} strokeLinecap="round" opacity={o * k * dim} />);
  const hiStrokes = [[0.7, 0.09], [0.42, 0.13], [0.2, 0.17]].map(([wf, o], i) => <path key={i} d={curve(lit)} fill="none" stroke={hi} strokeWidth={m * wf} strokeLinecap="round" opacity={o * dim} />);

  // Folds at the inside of the elbow.
  const el = l.at(1);
  const ne = l.normalAt(1);
  const de = l.dirAt(1);
  const wEl = w(1);
  const inner = bendSide > 0 ? wEl.a : wEl.b;
  const fo = clamp(0.2 + bend * 1.1, 0.2, 1);
  const elbow = endT > 1.1
    ? [-0.42, -0.14, 0.14, 0.42].map((o, i) => {
        const s0 = v(el.x + ne.x * bendSide * (inner - 2) + de.x * o * m, el.y + ne.y * bendSide * (inner - 2) + de.y * o * m);
        const len = m * (0.9 + (i % 2) * 0.35);
        const e0 = v(s0.x - ne.x * bendSide * len + de.x * o * m * 0.5, s0.y - ne.y * bendSide * len + de.y * o * m * 0.5);
        const c0 = v((s0.x + e0.x) / 2 + de.x * m * 0.22, (s0.y + e0.y) / 2 + de.y * m * 0.22);
        return <Fold key={i} d={`M ${pt(s0)} Q ${pt(c0)} ${pt(e0)}`} shade={dark} hi={hi} w={Math.max(2, m * 0.1)} o={fo * (i % 2 ? 0.75 : 1)} />;
      })
    : null;

  // Cloth gathers above a long cuff: a few arcs across the sleeve.
  const gather = endT > 1.7
    ? [0.2, 0.31, 0.43].map((back, i) => {
        const t = endT - back;
        const q = l.at(t);
        const n = l.normalAt(t);
        const d = l.dirAt(t);
        const ww = w(t);
        const a = v(q.x + n.x * (ww.a - 1), q.y + n.y * (ww.a - 1));
        const b = v(q.x - n.x * (ww.b - 1), q.y - n.y * (ww.b - 1));
        const c = v(q.x + d.x * m * (0.2 + i * 0.05), q.y + d.y * m * (0.2 + i * 0.05));
        return <Fold key={i} d={`M ${pt(a)} Q ${pt(c)} ${pt(b)}`} shade={dark} hi={hi} w={Math.max(1.6, m * 0.07)} o={mat === "knit" || mat === "fleece" ? 0.8 : 0.5} />;
      })
    : null;

  // A seam down the outside of the sleeve, with topstitching on denim.
  const seamPts = ts.slice(1).map((t) => {
    const q = l.at(t);
    const n = l.normalAt(t);
    const ww = w(t);
    const s = -sMid;
    const off = (s > 0 ? ww.a : ww.b) - 5;
    return add(q, v(n.x * s * off, n.y * s * off));
  });

  return (
    <g>
      <clipPath id={`${uid}-c`}><path d={l.d} /></clipPath>
      <g clipPath={`url(#${uid}-c)`}>
        {tex && !small && <path d={l.d} fill={tex} />}
        {edgeStrokes(shadowEdge, 1)}
        {edgeStrokes(litEdge, 0.55)}
        {hiStrokes}
        {elbow}
        {gather}
        {thread && !small && <Stitch d={curve(seamPts)} color={thread} w={1.2} o={0.7} dash="4 3" />}
      </g>
    </g>
  );
};

/** Ribs across a cuff band, between the two end edges (each a pair of points). */
export const ribLines = (e0: [V, V], e1: [V, V], n: number, color: string) => (
  <g stroke={color} strokeWidth={1.3} strokeLinecap="round" opacity={0.4}>
    {Array.from({ length: n }, (_, i) => {
      const f = (i + 0.5) / n;
      const a = v(lerp(e0[0].x, e0[1].x, f), lerp(e0[0].y, e0[1].y, f));
      const b = v(lerp(e1[0].x, e1[1].x, f), lerp(e1[0].y, e1[1].y, f));
      return <path key={i} d={`M ${pt(a)} L ${pt(b)}`} />;
    })}
  </g>
);

export type Children = ReactNode;
