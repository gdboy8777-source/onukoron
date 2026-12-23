import type { CharacterDesign } from "../shared";

/**
 * Body measurements in rig units. The rig is always 860 units tall; the Character scales it to
 * BODY_HEIGHT. Only these numbers differ between ages; the drawing and animation code is shared.
 */
export type Proportions = {
  /** Head scale: head space (HEAD) times this. Children get larger heads. */
  hs: number;
  thigh: number;
  shin: number;
  /** Ankle joint height above the sole. */
  ankle: number;
  hipHalf: number;
  footHalf: number;
  footScale: number;
  /** Pelvis centre to shoulder line. */
  torsoLen: number;
  shoulderHalf: number;
  waistHalf: number;
  hemHalf: number;
  upper: number;
  fore: number;
  /** Limb thickness scale. */
  limb: number;
  hand: number;
  neckW: number;
  /** Constant forward lean in degrees (elders stoop a little). */
  lean0: number;
  /** Longest stride for a planted foot, as a multiple of the leg length. */
  strideLimit: number;
};

export const RIG_HEIGHT = 860;

const ADULT: Proportions = {
  hs: 0.6, thigh: 205, shin: 165, ankle: 30, hipHalf: 50, footHalf: 60, footScale: 1,
  torsoLen: 195, shoulderHalf: 124, waistHalf: 104, hemHalf: 112, upper: 150, fore: 135,
  limb: 1, hand: 1, neckW: 74, lean0: 0, strideLimit: 1.05,
};

export const PROPORTIONS: Record<CharacterDesign["age"], Proportions> = {
  adult: ADULT,
  child: {
    hs: 0.68, thigh: 160, shin: 130, ankle: 30, hipHalf: 42, footHalf: 50, footScale: 0.88,
    torsoLen: 240, shoulderHalf: 106, waistHalf: 94, hemHalf: 100, upper: 125, fore: 112,
    limb: 0.88, hand: 0.84, neckW: 66, lean0: 0, strideLimit: 1.0,
  },
  elder: {
    ...ADULT, shoulderHalf: 116, waistHalf: 102, hemHalf: 112, upper: 146, fore: 130, limb: 0.97,
    lean0: 5, neckW: 68,
  },
};

export type Derived = {
  p: Proportions;
  legReach: number;
  /** Pelvis height above the ground when standing. */
  hipStand: number;
  /** Neck pivot height above the ground (head centre is above it). */
  pivotH: number;
  /** Distance from the shoulder line up to the neck pivot. */
  neckRise: number;
  armReach: number;
};

export function derive(age: CharacterDesign["age"]): Derived {
  const p = PROPORTIONS[age];
  const legReach = p.thigh + p.shin;
  const hipStand = p.ankle + legReach * 0.996;
  const headCentreH = RIG_HEIGHT - 190 * p.hs;
  const pivotH = headCentreH - 176 * p.hs;
  return { p, legReach, hipStand, pivotH, neckRise: pivotH - hipStand - p.torsoLen, armReach: p.upper + p.fore };
}
