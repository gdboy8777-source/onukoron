import type { CharacterDesign } from "../shared";

/**
 * Body measurements in rig units. The rig is always 860 units tall; the Character scales it to
 * BODY_HEIGHT. Only these numbers differ between ages; the drawing and animation code is shared.
 */
export type Proportions = {
  /** Head scale: head space (HEAD) times this. Children get larger heads. Adults are about 5.5 heads tall, children about 4.3. */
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
  hs: 0.42, thigh: 222, shin: 186, ankle: 30, hipHalf: 45, footHalf: 60, footScale: 1,
  torsoLen: 238, shoulderHalf: 106, waistHalf: 84, hemHalf: 94, upper: 124, fore: 108,
  limb: 1, hand: 0.92, neckW: 46, lean0: 0, strideLimit: 1.7,
};

export const PROPORTIONS: Record<CharacterDesign["age"], Proportions> = {
  adult: ADULT,
  child: {
    hs: 0.54, thigh: 176, shin: 144, ankle: 30, hipHalf: 38, footHalf: 48, footScale: 0.88,
    torsoLen: 246, shoulderHalf: 92, waistHalf: 80, hemHalf: 86, upper: 128, fore: 114,
    limb: 0.88, hand: 0.78, neckW: 54, lean0: 0, strideLimit: 1.62,
  },
  elder: {
    ...ADULT, shoulderHalf: 104, waistHalf: 92, hemHalf: 102, upper: 116, fore: 102, limb: 0.97,
    lean0: 5, neckW: 46,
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

/** The head sits this much lower on the shoulders than in round 7: a short neck, the chin close to the collar. */
const NECK_DROP: Record<CharacterDesign["age"], number> = { adult: 12, child: 44, elder: 18 };

export function derive(age: CharacterDesign["age"]): Derived {
  const p = PROPORTIONS[age];
  const legReach = p.thigh + p.shin;
  const hipStand = p.ankle + legReach * 0.996;
  const headCentreH = RIG_HEIGHT - 190 * p.hs;
  const pivotH = headCentreH - 176 * p.hs;
  return { p, legReach, hipStand, pivotH, neckRise: pivotH - hipStand - p.torsoLen - NECK_DROP[age], armReach: p.upper + p.fore };
}
