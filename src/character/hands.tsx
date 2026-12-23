import type { ReactNode } from "react";
import type { CharacterDesign } from "../shared";
import { RAD, v } from "./math";
import type { HandP } from "./pose";
import { capsule } from "./shapes";

/** Natural finger lengths, index to little finger, at full stretch (hand units, before scaling). */
const FINGER = [40, 45, 41, 32];
const PALM = { w: 56, len: 54 };

/** Where a held item sits, in hand space: the middle of the palm. */
export const GRIP = { x: 0, y: 30 };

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

/**
 * One hand, drawn in hand space: the origin is the wrist, +y runs along the forearm towards the
 * fingers. Palm, thumb and four fingers with their own outlines, so fingers read as fingers.
 * Order: palm, held item, fingers, thumb. So fingers wrap in front of what is held.
 */
export const Hand = ({ hand, thumbSide: ts, ow, size, skin, skinShade, line, held, heldTransform }: Props) => {
  const o = ow / size;
  const stroke = { stroke: line, strokeWidth: o, strokeLinejoin: "round" as const };
  const fingers = FINGER.map((full, i) => {
    const c = hand.c[i];
    const phi = hand.spread * 9 * (i - 1) * RAD;
    const dir = v(-ts * Math.sin(phi), Math.cos(phi));
    const baseY = 43 - 14 * c;
    const base = v(ts * (19.8 - 13.2 * i), baseY);
    const length = full * (1 - 0.72 * c);
    const tip = v(base.x + dir.x * length, base.y + dir.y * length);
    const r0 = 7.3 * (1 + 0.12 * c);
    const r1 = 6.4 * (1 + 0.12 * c);
    return { base, tip, r0, r1, c };
  });
  // Thumb: two bones; it opens away from the palm and folds across it.
  const out = -8 + 70 * hand.thumb;
  const tBase = v(ts * 24, 16);
  const a1 = out * RAD;
  const tMid = v(tBase.x + ts * Math.sin(a1) * 24, tBase.y + Math.cos(a1) * 24);
  const a2 = a1 - hand.tcurl * 62 * RAD;
  const tTip = v(tMid.x + ts * Math.sin(a2) * 21, tMid.y + Math.cos(a2) * 21);
  return (
    <g transform={`scale(${size})`}>
      {/* palm */}
      <rect x={-PALM.w / 2} y={-2} width={PALM.w} height={PALM.len + 2} rx={22} fill={skin} {...stroke} />
      <ellipse cx={ts * 14} cy={22} rx={15} ry={12} fill={skinShade} opacity={0.35} />
      {hand.c[1] < 0.3 && <path d={`M ${-ts * 18} 30 Q ${-ts * 2} 40 ${ts * 12} 34`} fill="none" stroke={skinShade} strokeWidth={1.8} strokeLinecap="round" opacity={0.7} />}
      {held && <g transform={`translate(${GRIP.x} ${GRIP.y}) ${heldTransform ?? ""}`}>{held}</g>}
      {/* fingers, pinky first so the index finger lies on top */}
      {[3, 2, 1, 0].map((i) => {
        const f = fingers[i];
        return (
          <g key={i}>
            <path d={capsule(f.base, f.r0, f.tip, f.r1)} fill={skin} {...stroke} />
            {f.c > 0.25 && (
              <path
                d={`M ${f.tip.x - f.r1 * 0.55} ${f.tip.y - 1} Q ${f.tip.x} ${f.tip.y + f.r1 * 0.55} ${f.tip.x + f.r1 * 0.55} ${f.tip.y - 1}`}
                fill="none" stroke={skinShade} strokeWidth={1.6} strokeLinecap="round" opacity={0.8}
              />
            )}
          </g>
        );
      })}
      <path d={capsule(tBase, 10.5, tMid, 9)} fill={skin} {...stroke} />
      <path d={capsule(tMid, 9, tTip, 7.8)} fill={skin} {...stroke} />
      {/* cover the joint seam of the thumb */}
      <circle cx={tMid.x} cy={tMid.y} r={8.4} fill={skin} />
    </g>
  );
};
