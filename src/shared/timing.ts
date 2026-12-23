import { Easing, interpolate, random } from "remotion";

type Ease = (t: number) => number;

/** Interpolation that never runs past its ends. Default easing: ease in and out. */
export const tween = (
  frame: number,
  [from, to]: [number, number],
  [a, b]: [number, number],
  easing: Ease = Easing.inOut(Easing.cubic),
) => interpolate(frame, [from, to], [a, b], { easing, extrapolateLeft: "clamp", extrapolateRight: "clamp" });

/** 0..2*PI once per `period` frames. */
export const phase = (frame: number, period: number) => ((frame % period) / period) * Math.PI * 2;

/** Repeatable random number between min and max. Never use Math.random(): renders would flicker. */
export const seeded = (seed: string, min = 0, max = 1) => min + random(seed) * (max - min);
