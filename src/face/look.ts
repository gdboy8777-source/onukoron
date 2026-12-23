import type { CharacterDesign } from "../shared/types";
import { FACE } from "../shared/head";

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/**
 * Everything that makes one face different from another, in head-space px.
 * Built from `design.features` (1 = the standard size) and `design.age`, so a new character
 * needs only data. Nothing here depends on colour: the three faces differ in shape alone.
 */
export type Look = {
  /** Feature positions. */
  eyeX: number; eyeY: number; browY: number; noseY: number; mouthY: number;
  /** Eye half width and half height at rest (before expression). */
  eyeRx: number; eyeRy: number;
  iris: number;
  /** Brow thickness at the inner end, tilt of the soft/hard look: 0 = soft round, 1 = strong. */
  browThick: number; browStrength: number; browArchBias: number; browLift: number;
  /** 0 = no lash points, 1 = long lashes. */
  lashes: number;
  /** 0..1 heavy upper lids (age). */
  lid: number;
  /** Thickness of the lower lid in px. */
  lowerLid: number;
  noseW: number; noseH: number;
  /** Lip thickness and mouth width factors, and a fixed shift of the mouth corners (negative = up). */
  lipK: number; mouthW: number; cornerShift: number;
  /** How much of the forehead/frown/laugh lines to show at rest, on top of design.wrinkles. */
  frown: number;
  freckles: boolean;
  /** Blush size factor. */
  cheek: number;
};

export const lookOf = (design: CharacterDesign): Look => {
  const f = design.features ?? { eyes: 1, iris: 1, brows: 1, lashes: 1, nose: 1, lips: 1 };
  const child = design.age === "child";
  const elder = design.age === "elder";
  return {
    eyeX: FACE.eyeX + (child ? 7 : elder ? -2 : 0),
    eyeY: FACE.eyeY + (child ? 15 : elder ? -2 : 0),
    browY: FACE.browY + (child ? 14 : elder ? 3 : 0),
    noseY: FACE.noseY + (child ? 11 : elder ? 1 : 0),
    mouthY: FACE.mouthY - 5 + (child ? 3 : 0),
    eyeRx: 36 * Math.pow(f.eyes, 0.55) * (child ? 1.02 : 1),
    eyeRy: 27 * Math.pow(f.eyes, 1.25) * (child ? 1.08 : elder ? 0.94 : 1),
    iris: f.iris,
    browThick: 15 * f.brows * 1.15,
    browStrength: clamp(f.brows, 0.4, 1.2),
    browArchBias: child ? 3 : elder ? -2 : 0,
    browLift: child ? -2 : elder ? -3 : -1,
    lashes: f.lashes,
    lid: elder ? 1 : child ? 0 : 0.25,
    lowerLid: child ? 3.2 : elder ? 5.5 : 4.2,
    noseW: Math.pow(f.nose, 0.9),
    noseH: Math.pow(f.nose, 1.2),
    lipK: Math.pow(f.lips, 1.7),
    mouthW: child ? 0.9 : elder ? 1.04 : 1,
    cornerShift: elder ? -2.5 : child ? -0.5 : -0.5,
    frown: elder ? 0.0 : 0,
    freckles: child,
    cheek: child ? 1.15 : 1,
  };
};
