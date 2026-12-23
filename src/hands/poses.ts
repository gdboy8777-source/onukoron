/**
 * A hand is four finger curls (0 straight, 1 fully bent), a thumb opening, how far the thumb folds across the
 * palm, how far the fingers fan out, and `roll`: the turn of the forearm, as seen from the front of a standing
 * person. 0 = back of the hand to the viewer, 90 = thumb side (the relaxed hand, palm to the thigh), 180 = palm.
 */
export type HandP = { c: [number, number, number, number]; thumb: number; tcurl: number; spread: number; roll: number };
export type HandName = "relaxed" | "open" | "soft" | "loose" | "point" | "grip" | "fist" | "pinch" | "flat" | "phone" | "cover" | "cup";

export const HANDS: Record<HandName, HandP> = {
  relaxed: { c: [0.2, 0.3, 0.38, 0.46], thumb: 0.22, tcurl: 0.22, spread: 0.1, roll: 84 },
  open: { c: [0.05, 0.03, 0.06, 0.12], thumb: 0.85, tcurl: 0.05, spread: 0.55, roll: 150 },
  soft: { c: [0.16, 0.2, 0.27, 0.35], thumb: 0.5, tcurl: 0.3, spread: 0.2, roll: 120 },
  loose: { c: [0.1, 0.13, 0.21, 0.3], thumb: 0.65, tcurl: 0.15, spread: 0.3, roll: 135 },
  point: { c: [0.02, 0.95, 0.97, 0.98], thumb: 0.4, tcurl: 0.8, spread: 0.05, roll: 100 },
  grip: { c: [0.62, 0.66, 0.7, 0.76], thumb: 0.45, tcurl: 0.5, spread: 0, roll: 80 },
  fist: { c: [1, 1, 1, 1], thumb: 0.3, tcurl: 0.9, spread: 0, roll: 85 },
  pinch: { c: [0.42, 0.18, 0.28, 0.4], thumb: 0.5, tcurl: 0.35, spread: 0.12, roll: 110 },
  flat: { c: [0, 0, 0.01, 0.03], thumb: 0.35, tcurl: 0.05, spread: 0.1, roll: 5 },
  phone: { c: [0.5, 0.56, 0.6, 0.66], thumb: 0.35, tcurl: 0.3, spread: 0.02, roll: 150 },
  cover: { c: [0.1, 0.08, 0.12, 0.2], thumb: 0.45, tcurl: 0.15, spread: 0.3, roll: 160 },
  cup: { c: [0.3, 0.32, 0.36, 0.42], thumb: 0.5, tcurl: 0.2, spread: 0.1, roll: 160 },
};
