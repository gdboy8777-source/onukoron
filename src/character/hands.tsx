import type { ReactNode } from "react";
import type { CharacterDesign } from "../shared";
import { RAD, mix, v } from "./math";
import type { V } from "./math";
import type { HandP } from "./pose";
import { capsule } from "./shapes";

/** Finger lengths, index to little finger: all different, the middle finger is the longest. */
const FINGER = [47, 54, 49, 38];
/** Finger widths at the knuckle. */
const FINGER_R = [7.0, 7.3, 6.9, 6.0];
/** Where the fingers start on the knuckle line (thumb side is +x). */
const KNUCKLE_X = [14.5, 4.9, -4.8, -14];
const KNUCKLE_Y = [47, 50, 48, 44];

/** Where a held item sits, in hand space: the middle of the palm. */
export const GRIP = { x: 0, y: 26 };

type Props = {
  design: CharacterDesign;
  hand: HandP;
  /** +1 puts the thumb on the +x side of the hand, -1 on the other. */
  thumbSide: 1 | -1;
  /** Outline width in rig units. */
  ow: number;
  /** Hand size relative to the adult hand. */
  size: number;
  /** Shade the hand (for the far hand, which is darker). */
  skin: string;
  skinShade: string;
  line: string;
  held?: ReactNode;
  /** Transform of the held item inside the hand, e.g. to keep it upright. */
  heldTransform?: string;
};

const PALM =
  "M -16 -2 C -20 10 -24 22 -23.5 35 C -23.5 47 -17 53 -7 53 L 10 53 C 20 53 25 47 24.5 38 C 24 25 20 10 17 -2 Z";

/** Polyline of a finger: knuckle, middle joint, tip. Curls towards +x (the thumb side). */
function finger(i: number, hand: HandP) {
  const c = hand.c[i];
  const len = FINGER[i];
  const spread = hand.spread * (1.5 - i) * 9 * RAD;
  // A relaxed hand: the fingers hang and curve gently towards the thumb side (+x).
  const a1 = spread + (2 + c * 50) * RAD;
  const a2 = a1 + (4 + c * 62) * RAD;
  const a3 = a2 + (c * 24) * RAD;
  const p0 = v(KNUCKLE_X[i], KNUCKLE_Y[i] - 8 * c);
  const p1 = v(p0.x + Math.sin(a1) * len * 0.5, p0.y + Math.cos(a1) * len * 0.5);
  const p2 = v(p1.x + Math.sin(a2) * len * 0.3, p1.y + Math.cos(a2) * len * 0.3);
  const p3 = v(p2.x + Math.sin(a3) * len * 0.2, p2.y + Math.cos(a3) * len * 0.2);
  const r = FINGER_R[i];
  return { p0, p1, p2, p3, r };
}

const fingerPath = (f: ReturnType<typeof finger>) =>
  capsule(f.p0, f.r, f.p1, f.r * 0.92) + " " + capsule(f.p1, f.r * 0.92, f.p2, f.r * 0.82) + " " + capsule(f.p2, f.r * 0.82, f.p3, f.r * 0.7);

/**
 * One hand, drawn in hand space: the origin is the wrist, +y runs along the forearm towards the
 * fingers. A tapered palm with a thumb mound, four tapered fingers of different lengths, each with
 * three parts that bend, and a thumb with two bones. Outlines are merged per part, so there is no
 * line inside a finger. Order: palm, held item, fingers, thumb: fingers wrap in front of what is held.
 */
export const Hand = ({ design, hand, thumbSide: ts, ow, size, skin, skinShade, line, held, heldTransform }: Props) => {
  const o = ow / size;
  const crease = mix(skinShade, line, 0.35);
  const fingers = [3, 2, 1, 0].map((i) => ({ i, f: finger(i, hand) }));

  // Thumb: two bones; it opens away from the palm and folds across it.
  const out = -2 + 58 * hand.thumb;
  const t0 = v(19, 14);
  const a1 = out * RAD;
  const t1 = v(t0.x + Math.sin(a1) * 22, t0.y + Math.cos(a1) * 22);
  const a2 = a1 - hand.tcurl * 58 * RAD;
  const t2 = v(t1.x + Math.sin(a2) * 19, t1.y + Math.cos(a2) * 19);
  const thumb = capsule(t0, 9.6, t1, 8) + " " + capsule(t1, 8, t2, 6.6);
  const wr = design.wrinkles;
  const lines = (p: V, k: number) => `M ${p.x - 5.5 * k} ${p.y} q 5.5 ${-3 * k} 11 0`;

  return (
    <g transform={`scale(${size})`}>
      <g transform={`scale(${ts} 1)`}>
        {/* palm and thumb mound: one outline */}
        <g fill={line} stroke={line} strokeWidth={2 * o} strokeLinejoin="round">
          <path d={PALM} />
          <ellipse cx={14} cy={22} rx={14} ry={19} transform="rotate(-10 14 22)" />
        </g>
        <path d={PALM} fill={skin} />
        <ellipse cx={14} cy={22} rx={14} ry={19} transform="rotate(-10 14 22)" fill={skin} />
        <ellipse cx={-8} cy={40} rx={12} ry={10} fill={skinShade} opacity={0.22} />
        <path d="M 4 10 C 8 22 6 32 -2 40" fill="none" stroke={crease} strokeWidth={1.8} strokeLinecap="round" opacity={0.5} />
        {wr > 0.3 && (
          <g fill="none" stroke={crease} strokeWidth={1.8} strokeLinecap="round" opacity={0.35 + 0.5 * wr}>
            {fingers.map(({ i, f }) => <path key={i} d={lines(v(f.p0.x, f.p0.y - 6), 1)} />)}
            <path d="M -12 24 l 5 -10 M -6 30 l 6 -12 M 2 22 l 4 -8" opacity={0.7} />
          </g>
        )}
      </g>

      {held && <g transform={`translate(${GRIP.x} ${GRIP.y}) ${heldTransform ?? ""}`}>{held}</g>}

      <g transform={`scale(${ts} 1)`}>
        {/* fingers, little finger first so the index finger lies on top */}
        {fingers.map(({ i, f }) => (
          <g key={i}>
            <g fill={line} stroke={line} strokeWidth={2 * o} strokeLinejoin="round"><path d={fingerPath(f)} /></g>
            <path d={fingerPath(f)} fill={skin} />
            {hand.c[i] > 0.2 && (
              <path d={`M ${f.p1.x - f.r * 0.6} ${f.p1.y} q ${f.r * 0.6} ${f.r * 0.45} ${f.r * 1.2} 0`} fill="none" stroke={crease} strokeWidth={1.5} strokeLinecap="round" opacity={0.55} />
            )}
            <ellipse cx={f.p3.x} cy={f.p3.y} rx={f.r * 0.38} ry={f.r * 0.3} fill={mix(skin, "#ffffff", 0.35)} opacity={0.35} />
          </g>
        ))}
        {/* thumb in front */}
        <g fill={line} stroke={line} strokeWidth={2 * o} strokeLinejoin="round"><path d={thumb} /></g>
        <path d={thumb} fill={skin} />
      </g>
    </g>
  );
};
