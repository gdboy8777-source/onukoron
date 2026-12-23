// Walk cycle. Pure functions: everything is computed from the frame number.
//
// Each foot goes through one cycle per stride. In the body frame the planted foot slides back at
// exactly the speed of the body, so on the stage it stands still. Heel strike rolls about the heel,
// toe-off rolls about the ball of the foot, and in between the whole foot is flat.
import { clamp, lerp, rot, sineInOut, smooth, v } from "./math";
import type { Derived } from "./proportions";

export const STRIDE_FRAMES = 22.5; // fastest cadence, measured in the reference (two steps)
export const BLEND_FRAMES = 10; // from standing into the walk
const DUTY = 0.56; // fraction of the cycle with the foot on the ground
const HEEL_END = 0.14; // heel strike roll ends at this fraction of the stance
const BALL_START = 0.72; // toe-off roll starts at this fraction of the stance
const HEEL_ANGLE = -14; // degrees, toe up (screen clockwise is positive)
const TOE_ANGLE = 30; // degrees, heel up

export type Gait = {
  /** Frames per stride (two steps). */
  T: number;
  /** Stride length in rig units: the distance of two steps. */
  L: number;
  /** Peak height of the swinging ankle. */
  lift: number;
  /** How far the pelvis dips at heel strike. */
  dip: number;
  heel: number;
  ball: number;
  ankle: number;
};

/** Gait for a body speed in rig units per second. */
export function gaitFor(speedRig: number, d: Derived): Gait {
  const speed = Math.max(1, speedRig);
  const preferred = 0.7 * d.legReach;
  const longest = d.p.strideLimit * d.legReach;
  let T = clamp((preferred / speed) * 60, STRIDE_FRAMES, 70);
  T = Math.max(12, Math.min(T, (longest / speed) * 60));
  const fs = d.p.footScale;
  return { T, L: (speed * T) / 60, lift: 34 * fs, dip: 0.04 * d.legReach, heel: 22 * fs, ball: 58 * fs, ankle: d.p.ankle };
}

export type FootState = {
  /** Ankle x in the body frame (forward is positive). */
  x: number;
  /** Ankle height above its standing height. */
  lift: number;
  /** Foot rotation in degrees, clockwise on screen is positive. */
  angle: number;
  /** Foot on the ground. */
  contact: boolean;
  /** Which point of the sole is planted. */
  plant: "heel" | "flat" | "ball" | "none";
};

/** Displacement of the ankle when the foot turns by `deg` about the point `pivot` (relative to the ankle, y down). */
function roll(pivot: { x: number; y: number }, deg: number) {
  const r = rot(pivot, deg);
  return { x: pivot.x - r.x, y: -(pivot.y - r.y) }; // y: up is positive
}

/** One foot at cycle position `p` (0..1). p = 0 is heel strike. */
export function footState(p: number, g: Gait): FootState {
  const q = ((p % 1) + 1) % 1;
  const heelV = v(-g.heel, g.ankle);
  const ballV = v(g.ball, g.ankle);
  const flatX = (c: number) => (DUTY * g.L) / 2 - g.L * c;
  if (q < DUTY) {
    const u = q / DUTY;
    if (u < HEEL_END) {
      const a = HEEL_ANGLE * (1 - smooth(u / HEEL_END));
      const d = roll(heelV, a);
      return { x: flatX(q) + d.x, lift: d.y, angle: a, contact: true, plant: "heel" };
    }
    if (u > BALL_START) {
      const a = TOE_ANGLE * smooth((u - BALL_START) / (1 - BALL_START));
      const d = roll(ballV, a);
      return { x: flatX(q) + d.x, lift: d.y, angle: a, contact: true, plant: "ball" };
    }
    return { x: flatX(q), lift: 0, angle: 0, contact: true, plant: "flat" };
  }
  // Swing: Hermite curve whose end speeds match the stance speed, so the foot starts and stops
  // moving on the stage without a jump.
  const w = (q - DUTY) / (1 - DUTY);
  const dStart = roll(ballV, TOE_ANGLE);
  const dEnd = roll(heelV, HEEL_ANGLE);
  const x0 = flatX(DUTY) + dStart.x;
  const x1 = flatX(0) + dEnd.x;
  const m = -g.L * (1 - DUTY);
  const w2 = w * w;
  const w3 = w2 * w;
  const x = (2 * w3 - 3 * w2 + 1) * x0 + (w3 - 2 * w2 + w) * m + (-2 * w3 + 3 * w2) * x1 + (w3 - w2) * m;
  const e = sineInOut(w);
  return {
    x,
    lift: lerp(dStart.y, dEnd.y, e) + g.lift * Math.sin(Math.PI * Math.pow(w, 0.85)),
    angle: lerp(TOE_ANGLE, HEEL_ANGLE, e),
    contact: false,
    plant: "none",
  };
}

/** Pelvis dip at cycle position p of the near foot: lowest at both heel strikes. */
export const pelvisDip = (p: number, g: Gait) => g.dip * (0.5 + 0.5 * Math.cos(4 * Math.PI * p));

/** 0..1 weight of the walk while it blends in; `t` is frames since the walk started. */
export const walkWeight = (t: number) => smooth(t / BLEND_FRAMES);

/** Stage distance walked after `t` frames at `speed` px/s: the speed ramps up with the blend. */
export function walkDistance(t: number, speed: number) {
  if (t <= 0) return 0;
  const B = BLEND_FRAMES;
  const ramp = t >= B ? B / 2 : B * (Math.pow(t / B, 3) - Math.pow(t / B, 4) / 2);
  return (speed / 60) * (ramp + Math.max(0, t - B));
}

/** Cycle position of the near foot after `t` frames. */
export const START_PHASE = 0.75;
export const cyclePhase = (t: number, g: Gait) => START_PHASE + Math.max(0, t) / g.T;

