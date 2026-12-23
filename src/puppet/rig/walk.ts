import { smooth } from "./skin";
import type { Foot } from "../types";

/** A walk to the right in three-quarter view. Units: drawing pixels. A planted foot does not slide: it moves back exactly as fast as the body moves on. */
export const CYCLE = 62;   // frames for two steps
const DUTY = 0.6;          // part of the cycle that a foot is on the ground
const HALF = 118;          // the foot lands this far in front of its standing place
export const SPEED = (2 * HALF) / (DUTY * CYCLE); // drawing pixels per frame

/** `w`: 0 = standing, 1 = full walk. Foot relative to its place in the drawing. */
export const footAt = (phase: number, w: number): Foot => {
  const p = ((phase % 1) + 1) % 1;
  if (p < DUTY) {
    const t = p / DUTY;
    const heel = 24 * smooth((t - 0.62) / 0.38);           // the heel comes up, the toe still holds
    const strike = -16 * (1 - smooth(t / 0.16));           // it lands on the heel
    return { x: (HALF - 2 * HALF * t) * w, lift: 0, turn: (heel + strike) * w };
  }
  const t = (p - DUTY) / (1 - DUTY), e = smooth(t);
  return { x: (-HALF + 2 * HALF * e) * w, lift: Math.sin(Math.PI * t) * 44 * w, turn: (24 * (1 - smooth(t / 0.7)) - 16 * smooth((t - 0.5) / 0.5)) * w };
};

export const walkBody = (phase: number, w: number) => {
  const swing = Math.sin(2 * Math.PI * (phase + 0.05));
  const bob = Math.cos(4 * Math.PI * (phase - 0.04));
  return {
    drop: (6 + 5 * bob) * w,
    near: { upper: 2 - 24 * swing * w, fore: 14 - 26 * swing * w + 6 * w, hand: 14 - 24 * swing * w },
    far: { upper: 2 + 24 * swing * w, fore: 16 + 26 * swing * w + 6 * w, hand: 16 + 24 * swing * w },
    hair: -7 * Math.cos(4 * Math.PI * (phase - 0.16)) * w,
    nod: 0.8 * Math.cos(4 * Math.PI * (phase - 0.1)) * w,
  };
};
