/**
 * Head space, shared by the body (draws the neck) and the head (src/face: skull, ears, face, hair).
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

/** Neck pivot: the head rolls around this point. */
export const NECK_PIVOT = { x: 0, y: 176 } as const;

/**
 * Where head and neck meet, so that body and head can be drawn separately. x in head space for a
 * head that looks to the RIGHT (mirror it for the left); blend between the views.
 * `back` and `front` are the two edges of the neck where it goes under the jaw. The jaw covers the
 * front edge; the back edge runs into the hair or the nape. The neck ends inside the head at y = 150.
 */
export const NECK_EDGES = {
  front: { back: -66, front: 66 },
  quarter: { back: -84, front: 46 },
  side: { back: -108, front: 26 },
} as const;

/** Side view, looking right: back of the skull, forehead and tip of the nose in head space. */
export const SIDE_HEAD = { back: -190, forehead: 128, noseTip: 176 } as const;
