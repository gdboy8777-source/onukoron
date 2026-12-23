// Moods of a walk. Same walk cycle, different timing and posture (ANIMATION.md, principle 9).
import type { WalkMood } from "../shared";
export type { WalkMood };

export type MoodSet = {
  /** Steps per second, times this. */
  cadence: number;
  /** Step length, times this. */
  step: number;
  /** Arm swing, times this. */
  swing: number;
  /** Extra forward lean of the chest in degrees. */
  lean: number;
  /** Foot lift, times this (tired people shuffle). */
  lift: number;
  /** Head drops forward by this many rig units (and rolls a little). */
  headDrop: number;
  /** Pelvis lowered by this many rig units (careful: knees bent). */
  hipDrop: number;
  /** Chest twist against the hips, times this. */
  twist: number;
  /** How far the elbows stay bent, 0..1. */
  elbow: number;
  /** Up and down movement of the pelvis (step weight), times this. */
  bob: number;
};

export const MOODS: Record<WalkMood, MoodSet> = {
  normal: { cadence: 1, step: 1, swing: 1, lean: 0, lift: 1, headDrop: 0, hipDrop: 0, twist: 1, elbow: 0.2, bob: 1 },
  tired: { cadence: 0.8, step: 0.86, swing: 0.5, lean: 6, lift: 0.55, headDrop: 26, hipDrop: 8, twist: 0.6, elbow: 0.1, bob: 0.8 },
  angry: { cadence: 1.2, step: 1.1, swing: 1.35, lean: 4, lift: 1, headDrop: 8, hipDrop: 0, twist: 1.3, elbow: 0.55, bob: 1.3 },
  careful: { cadence: 0.78, step: 0.7, swing: 0.45, lean: -1, lift: 0.8, headDrop: 0, hipDrop: 26, twist: 0.5, elbow: 0.45, bob: 0.7 },
};
