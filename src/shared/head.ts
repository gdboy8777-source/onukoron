/**
 * Head space, shared by the character (draws head, neck, hair) and the face (draws features).
 * Origin = centre of the head, y down.
 */
export const HEAD = { width: 400, height: 380 } as const;

/** Head outline: slightly wider at the cheeks than at the top. */
export const HEAD_PATH =
  "M 0 -190 C 118 -190 190 -112 194 -10 C 198 100 112 190 0 190 C -112 190 -198 100 -194 -10 C -190 -112 -118 -190 0 -190 Z";

/** Resting feature positions at turn 0. */
export const FACE = {
  browY: -72,
  eyeY: -18,
  /** Distance of each eye from the centre line. */
  eyeX: 74,
  noseY: 38,
  mouthY: 104,
} as const;

/** At turn = 1 or -1 the features slide this far sideways. */
export const TURN_SLIDE = HEAD.width * 0.1;

/**
 * Head outline in a 3/4 view, at turn = 1 (mirror it for -1, blend for values between).
 * The character draws it; the face keeps its features inside. `far` is the side the nose points to.
 */
export const HEAD_TURN = { farEyeX: 176, farCheekX: 184, chinX: 26 } as const;

/** Neck pivot: the head rolls around this point. */
export const NECK_PIVOT = { x: 0, y: 176 } as const;
