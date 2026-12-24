import { between, curve, seeded, type P } from "../shared";
import type { ExprParams } from "./expressions";
import { clamp, lerp, type Model } from "./model";
import { mix } from "./color";

const n1 = (v: number) => Math.round(v * 10) / 10;

/**
 * Eye and brow in the style of `src/check/study.tsx`, driven by the numbers of an expression (`ExprParams`).
 * Eye space: the eye is drawn for the right eye, inner corner on the left; the left eye is mirrored by `side`.
 */
export type EyeProps = {
  id: string; M: Model; side: 1 | -1; x: number; y: number;
  /** Horizontal and vertical scale of the whole eye (turn, size of this person, side view). */
  w: number; h: number;
  e: ExprParams; cover: number; blink: number;
  gaze: { x: number; y: number };
  /** Iris pushed to the front of the eye when the head is seen from the side, in eye px (screen direction). */
  bias: number;
  fine: boolean;
  /** Small differences between the two eyes, so they are never twins. */
  asym: number;
};

export const Eye = ({ id, M, side, x, y, w, h, e, cover, blink, gaze, bias, fine, asym }: EyeProps) => {
  const c = M.c;
  const cov = clamp(cover - 0.08 + M.lidK * 0.5, -0.25, 0.92);
  const lowOpen = 24 - (e.eLower - 0.1) * 9 + (e.eOpen - 1.03) * 12;
  const topOpen = -29 * e.eOpen * (1 + asym * 0.04);
  let up = lerp(topOpen, lowOpen - 2, cov);
  up = lerp(up, 14, blink);
  const low = lerp(lowOpen, 17, blink);
  up = Math.min(up, low - 1.5);
  const t = e.eTilt;
  const lid: P[] = [[-37, 7 + t * 0.8], [-22, up * 0.72 + t * 0.5], [2, up], [24, up * 0.62 - t * 0.4], [39, -1 - t * 0.5]];
  const bottom: P[] = [[-37, 7 + t * 0.8], [-20, low * 0.8 + 2], [4, low], [26, low * 0.62], [39, -1 - t * 0.5]];
  const ir = 20 * M.irisK * e.eIris;
  const pr = 9.5 * e.ePupil * (0.9 + 0.1 * M.irisK);
  const maxX = Math.max(2, 37 - ir * 0.62);
  const ix = clamp(gaze.x * 13 + bias, -maxX, maxX) * side;
  const iy = clamp(gaze.y * 9 - 2, -11, 11);
  const wet = e.wet;
  const area = between(lid, bottom);
  const dir = lerp(1, -0.8, blink);
  const crease = curve([[-33, -10 + up * 0.3], [-18, up - 9], [4, up - 13 + blink * 6 - M.lidK * 4], [26, up * 0.7 - 11], [40, -11]]);
  const lashes = M.lashK > 0.12 && !fine ? 6 : 0;
  // Round 8: no eyeliner look on children and men: a thinner, browner lid line, a soft lid. In the side view the eye is a wedge, so the line is finer still.
  const prof = w < 0.75 ? 1 : 0;
  const lidInk = M.child ? mix("#2a161a", c.shade, 0.45) : M.masc ? mix("#2a161a", c.shade, 0.2) : "#2a161a";
  const lidW = (M.child ? 3.4 : M.masc ? 4.3 : 5.5 + (M.lashK > 0.5 ? 0.6 : 0)) * (1 - 0.18 * prof);
  const young = M.age !== "elder" && M.wrinkles < 0.3;
  const lashLen = 0.8 + M.lashK * 0.45;
  return (
    <g transform={`translate(${n1(x)} ${n1(y)}) scale(${(w * side).toFixed(3)} ${h.toFixed(3)})`}>
      <ellipse cx={0} cy={-2} rx={56} ry={44} fill={`url(#${id}socket)`} />
      <clipPath id={`${id}eye${side}`}><path d={area} /></clipPath>
      <path d={area} fill={c.white} />
      <g clipPath={`url(#${id}eye${side})`}>
        <circle cx={ix} cy={iy} r={ir + 2} fill={c.irisRim} />
        <circle cx={ix} cy={iy} r={ir} fill={`url(#${id}iris)`} />
        {!fine && Array.from({ length: 30 }, (_, i) => {
          const a = (i / 30) * Math.PI * 2;
          const r = seeded(`iris${i}`, ir * 0.7, ir * 0.95);
          return <line key={i} x1={n1(ix + Math.cos(a) * ir * 0.45)} y1={n1(iy + Math.sin(a) * ir * 0.45)} x2={n1(ix + Math.cos(a) * r)} y2={n1(iy + Math.sin(a) * r)} stroke={i % 2 ? c.irisLight : c.irisDark} strokeWidth={1.1} opacity={0.5} />;
        })}
        <circle cx={ix} cy={iy} r={pr} fill="#0d0a0c" />
        <circle cx={n1(ix - 7 * side)} cy={n1(iy - 8)} r={5.2 + wet * 1.6} fill="#fff" />
        <circle cx={n1(ix + 7 * side)} cy={n1(iy + 8)} r={2.4 + wet} fill="#fff" opacity={0.7} />
        {/* The upper lid casts a soft shadow on the eye. */}
        <path d={`${curve(lid)}L39 -46L-37 -46Z`} fill="none" stroke="#5c3a4a" strokeWidth={13} opacity={M.child ? 0.14 : 0.28} />
        <path d="M-38 7q3 -6 9 -4q3 5 -3 9z" fill="#d98a7c" opacity={0.9} />
        {wet > 0.05 && <path d={curve(bottom)} fill="none" stroke="#e8f4fa" strokeWidth={6} opacity={0.5 * wet} />}
      </g>
      <path d={curve(bottom)} fill="none" stroke={c.line} strokeWidth={1.6} opacity={M.child ? 0.4 : 0.6} />
      {wet > 0.05 && <path d={curve([[-30, low * 0.8 + 3], [0, low + 3], [30, low * 0.62 + 2]])} fill="none" stroke="#dff0f8" strokeWidth={2} strokeLinecap="round" opacity={0.45 * wet} />}
      <path d={curve(lid)} fill="none" stroke={lidInk} strokeWidth={lidW} strokeLinecap="round" />
      {Array.from({ length: lashes }, (_, i) => {
        const tt = 0.6 + (i / 5) * 0.4;
        const k = Math.min(3, Math.floor(tt * 4));
        const f = tt * 4 - k;
        const bx = lerp(lid[k][0], lid[k + 1][0], f);
        const by = lerp(lid[k][1], lid[k + 1][1], f) - 1;
        const len = (3 + tt * 9) * lashLen;
        return <path key={i} d={`M${n1(bx)} ${n1(by)}q${n1(len * 0.25 * tt)} ${n1(-len * 0.7 * dir)} ${n1(len * 0.9 * tt)} ${n1(-len * 0.75 * dir)}`} fill="none" stroke={lidInk} strokeWidth={2.3} strokeLinecap="round" />;
      })}
      <path d={crease} fill="none" stroke={c.line} strokeWidth={M.child ? 1.5 : 2 + M.lidK * 2} opacity={M.child ? 0.28 : 0.65} strokeLinecap="round" />
      <path d={curve([[-26, low + 7], [0, low + 13], [27, low + 5]])} fill="none" stroke={c.shade} strokeWidth={3} opacity={(young ? 0.05 : 0.14) + Math.max(0, e.eLower - 0.1) * 0.3 + e.crBags * (young ? 0.2 : 0.25)} strokeLinecap="round" />
    </g>
  );
};

export type BrowProps = { M: Model; side: 1 | -1; x: number; y: number; w: number; e: ExprParams; fine: boolean; lift: number };

export const Brow = ({ M, side, x, y, w, e, fine, lift }: BrowProps) => {
  const c = M.c;
  const inner = (e.bTilt + 3) * 0.8;
  const outer = -(e.bTilt + 3) * 0.4;
  const arch = (e.bArch - 7) * 0.8;
  const inX = -42 - e.bIn * 0.7;
  const mid: P[] = [[inX, 8 + inner], [-16, -5 + inner * 0.55 - arch], [14, -10 + inner * 0.1 + outer * 0.25 - arch], [46, 6 + outer]];
  const k = clamp(M.browK, 0.35, 1.4);
  const thick = 6.5 * k;
  const count = fine ? 0 : Math.round(30 + 22 * k);
  return (
    <g transform={`translate(${n1(x)} ${n1(y + lift)}) scale(${(w * side).toFixed(3)} 1)`} strokeLinecap="round" fill="none">
      <path d={curve(mid)} stroke={c.brow} strokeWidth={fine ? thick * 1.5 : thick} opacity={fine ? 0.9 : 0.5} />
      {Array.from({ length: count }, (_, i) => {
        const t = i / count;
        const j = Math.min(2, Math.floor(t * 3));
        const f = t * 3 - j;
        const th = thick * (1 - t * 0.75);
        const px = lerp(mid[j][0], mid[j + 1][0], f);
        const py = lerp(mid[j][1], mid[j + 1][1], f) + seeded(`bw${i}`, -th, th);
        return <path key={i} d={`M${n1(px)} ${n1(py)}q${n1(lerp(3, 8, t))} ${n1(lerp(-9, -2, t))} ${n1(lerp(8, 15, t))} ${n1(lerp(-10, 3, t))}`} stroke={i % 3 ? c.browDark : c.browLight} strokeWidth={1.5 + k * 0.3} opacity={0.85} />;
      })}
    </g>
  );
};
