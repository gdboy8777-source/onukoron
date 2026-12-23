import type { CharacterDesign } from "../shared/types";

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/**
 * Everything that makes one face different from another, in head-space px.
 * Built from `design.features` (1 = the standard size) and `design.age`, so a new character
 * needs only data. Nothing here depends on colour: the faces differ in shape alone.
 * Round 4: eyes of an adult sit at half the head height, children lower; the eyes are smaller.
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
  noseW: number; noseH: number; noseLen: number;
  /** Lip thickness and mouth width factors, and a fixed shift of the mouth corners (negative = up). */
  lipK: number; mouthW: number; cornerShift: number;
  frown: number;
  freckles: boolean;
  /** Blush size factor. */
  cheek: number;
  /** Ear centre height. */
  earY: number;
};

export const lookOf = (design: CharacterDesign): Look => {
  const f = design.features ?? { eyes: 1, iris: 1, brows: 1, lashes: 1, nose: 1, lips: 1 };
  const child = design.age === "child";
  const elder = design.age === "elder";
  const masc = design.figure === "masculine";
  const eyeY = child ? 30 : elder ? 12 : 8;
  return {
    eyeX: child ? 62 : 58,
    eyeY,
    browY: eyeY - (child ? 32 : elder ? 34 : 34),
    noseY: eyeY + (child ? 30 : 27),
    mouthY: eyeY + (child ? 90 : 109),
    eyeRx: 29.5 * Math.pow(f.eyes, 0.55) * (child ? 1.1 : 1),
    eyeRy: 21 * Math.pow(f.eyes, 1.25) * (child ? 1.35 : elder ? 0.98 : 1),
    iris: f.iris * (child ? 1.08 : 1),
    browThick: 10.5 * f.brows * (masc ? 1.12 : 1),
    browStrength: clamp(f.brows, 0.4, 1.2),
    browArchBias: child ? 3 : elder ? -2 : 0,
    browLift: child ? -2 : elder ? -3 : -1,
    lashes: f.lashes,
    lid: elder ? 1 : child ? 0 : 0.3,
    lowerLid: child ? 3.2 : elder ? 5.5 : 4.2,
    noseW: Math.pow(f.nose, 0.9) * (child ? 0.82 : 1),
    noseH: Math.pow(f.nose, 1.2) * (child ? 0.8 : 1),
    noseLen: 52 * Math.pow(f.nose, 0.8) * (child ? 0.62 : elder ? 1.08 : 1),
    lipK: Math.pow(f.lips, 1.7),
    mouthW: child ? 0.78 : elder ? 0.88 : 0.82,
    cornerShift: elder ? -2.5 : -0.5,
    frown: 0,
    freckles: child,
    cheek: child ? 1.15 : 1,
    earY: child ? 52 : 38,
  };
};
