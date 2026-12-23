// Walk cycle. Pure functions: everything is computed from the frame number.
//
// Each foot goes through one cycle per stride. In the body frame the planted foot slides back at
// exactly the speed of the body, so on the stage it stands still. Heel strike rolls about the heel,
// toe-off rolls about the ball of the foot, and in between the whole foot is flat.
import { clamp, lerp, rot, sineInOut, smooth, v } from "./math";
import type { MoodSet } from "./moods";
import { MOODS } from "./moods";
import type { Derived } from "./proportions";

export const STRIDE_FRAMES = 22.5; // fastest cadence, measured in the reference (two steps)
export const BLEND_FRAMES = 10; // from standing into the walk
export const DUTY = 0.56; // fraction of the cycle with the foot on the ground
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

/**
 * Gait for a body speed in rig units per second. A person of normal build takes steps of about 0.38 of
 * the body height at about 1.9 steps a second (children: shorter and quicker). Slower walking has
 * both shorter steps and a lower cadence: cadence follows speed to the power 0.55, as in people.
 */
export function gaitFor(speedRig: number, d: Derived, mood: MoodSet = MOODS.normal): Gait {
  const speed = Math.max(1, speedRig);
  const child = d.p.hs > 0.5;
  const stepN = 0.8 * d.legReach * mood.step; // normal step, rig units
  const c0 = (child ? 2.3 : 1.9) * mood.cadence; // steps a second at normal speed
  const s0 = stepN * c0;
  const cadence = clamp(c0 * Math.pow(speed / s0, 0.55), 0.9, 3.6); // steps a second
  const longest = d.p.strideLimit * d.legReach;
  let T = clamp((2 * 60) / cadence, STRIDE_FRAMES, 90);
  T = Math.max(12, Math.min(T, (longest / speed) * 60));
  const fs = d.p.footScale;
  return { T, L: (speed * T) / 60, lift: 42 * fs * mood.lift, dip: 0.04 * d.legReach, heel: 22 * fs, ball: 58 * fs, ankle: d.p.ankle };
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

/** Knee angle (degrees, 180 = straight) that the leg on the ground keeps at heel strike and in mid-stance. */
export const STANCE_KNEE = 167.5;

/** Distance hip to ankle for a knee angle of `deg`. */
export const legSpan = (d: Derived, deg: number) => {
  const { thigh, shin } = d.p;
  return Math.sqrt(thigh * thigh + shin * shin - 2 * thigh * shin * Math.cos(deg * RAD_));
};
const RAD_ = Math.PI / 180;

/**
 * Pelvis height above the ground for the walk. Each leg may be at most `legSpan(STANCE_KNEE)` long
 * from hip to ankle, so the leg on the ground is almost straight at heel strike and in the middle of the
 * stance, and the pelvis sinks only as far as the feet spread (no crouch). The swing leg also counts, so
 * the foot that is about to land never has to stretch beyond its reach. Continuous in time.
 */
export function pelvisHeight(feet: { x: number; lift: number }[], hipX: number[], d: Derived): number {
  const span = legSpan(d, STANCE_KNEE);
  let h = Infinity;
  feet.forEach((f, i) => {
    const dx = f.x - hipX[i];
    h = Math.min(h, d.p.ankle + f.lift + Math.sqrt(Math.max(0, span * span - dx * dx)));
  });
  return h;
}

/** Speed factor 0..1 of the walk start: the body accelerates over BLEND_FRAMES. */
export const walkUnits = (t: number) => {
  if (t <= 0) return 0;
  const B = BLEND_FRAMES;
  const ramp = t >= B ? B / 2 : B * (Math.pow(t / B, 3) - Math.pow(t / B, 4) / 2);
  return ramp + Math.max(0, t - B);
};

/** Cycle phase of the near foot (when the walk is at full speed) with the decelerating end. */
export const MID_STANCE = DUTY / 2;

/** 0..1 weight of the walk while it blends in; `t` is frames since the walk started. */
export const walkWeight = (t: number) => smooth(t / BLEND_FRAMES);

/** Stage distance walked after `t` frames at `speed` px/s: the speed ramps up with the blend. */
export function walkDistance(t: number, speed: number) {
  return (speed / 60) * walkUnits(t);
}

/** Cycle position of the near foot after `t` frames. */
export const START_PHASE = 0.75;
export const cyclePhase = (t: number, g: Gait) => START_PHASE + Math.max(0, t) / g.T;

