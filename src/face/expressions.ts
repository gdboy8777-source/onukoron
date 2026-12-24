import type { Expression, ExpressionKey } from "../shared/types";
import { MOUTH_REST, MOUTH_SHAPES, type MouthParams } from "./mouth";

/**
 * Every number that describes the face at rest. Expressions are sets of these numbers;
 * blending two expressions is blending numbers. Units are head-space px unless noted.
 */
export type ExprParams = {
  /** Brow height offset for the viewer's left and right brow (negative = up). */
  bYL: number; bYR: number;
  /** Inner end lower (+) or higher (-) than the outer end. */
  bTilt: number;
  bArch: number;
  /** Inner end moves towards the middle (-) or away (+). */
  bIn: number;
  /** Eye height scale (1 = normal, 1.3 = wide). */
  eOpen: number;
  /** Share of the eye covered by the upper lid, 0..1. */
  eCover: number;
  /** Share the lower lid rises, 0..1. */
  eLower: number;
  /** Upper lid slant: inner end lower (+). */
  eTilt: number;
  /** Pupil and iris scale. */
  ePupil: number;
  eIris: number;
  /** Gaze offset of this expression, -1..1. */
  gazeX: number; gazeY: number;
  /** Rest mouth (see MouthParams) and how wide the mouth opens while speaking. */
  m_w: number; m_cl: number; m_up: number; m_lo: number; m_tu: number; m_tl: number;
  m_teeth: number; m_teethLow: number; m_tongue: number;
  m_open: number;
  /** 0..1 strengths. */
  blush: number; crGlab: number; crForehead: number; crCrow: number; crNasal: number; crBags: number;
  noseFlare: number;
  /** 0..1 wet eyes, tear and a trembling lip (cry). */
  wet: number;
  /** 0..1 the face shakes with laughter. */
  shake: number;
};

const fromMouth = (m: MouthParams) => ({
  m_w: m.w, m_cl: m.cl, m_up: m.up, m_lo: m.lo, m_tu: m.tu, m_tl: m.tl,
  m_teeth: m.teeth, m_teethLow: m.teethLow, m_tongue: m.tongue,
});

export const restMouth = (p: ExprParams): MouthParams => ({
  w: p.m_w, cl: p.m_cl, up: p.m_up, lo: p.m_lo, tu: p.m_tu, tl: p.m_tl,
  teeth: p.m_teeth, teethLow: p.m_teethLow, tongue: p.m_tongue,
});

export const NEUTRAL: ExprParams = {
  // Friendly at rest: brows relaxed and a little raised, inner ends a touch up, eyes open and
  // softly lifted by the cheeks, mouth corners slightly up.
  bYL: -2.5, bYR: -2.5, bTilt: -3, bArch: 7, bIn: 0,
  eOpen: 1.03, eCover: 0.08, eLower: 0.1, eTilt: 0, ePupil: 1, eIris: 1, gazeX: 0, gazeY: 0,
  ...fromMouth(MOUTH_REST), m_open: 1,
  blush: 0.38, crGlab: 0, crForehead: 0, crCrow: 0, crNasal: 0, crBags: 0, noseFlare: 0, wet: 0, shake: 0,
};

const MOUTH_OOH: MouthParams = { ...MOUTH_SHAPES.OO, w: 27, up: -17, lo: 22, tongue: 0.25 };
const MOUTH_BIG_SMILE: MouthParams = { w: 63, cl: -15, up: -3, lo: 37, tu: 7, tl: 9, teeth: 1, teethLow: 0, tongue: 0.75 };
const MOUTH_WORRY: MouthParams = { w: 38, cl: 10, up: -2, lo: 3, tu: 8, tl: 12, teeth: 0, teethLow: 0, tongue: 0 };
const MOUTH_SIDE: MouthParams = { w: 41, cl: -1, up: -0.5, lo: 0.5, tu: 8, tl: 11, teeth: 0, teethLow: 0, tongue: 0 };

/** Differences from neutral. */
type Drawn = Exclude<Expression, "sad" | "cry" | "fear" | "suspicious" | "disgust" | "laugh" | "think">;
const DRAWN: Record<Drawn, Partial<ExprParams>> = {
  neutral: {},
  surprise: {
    bYL: -18, bYR: -18, bTilt: -2, bArch: 10, eOpen: 1.3, eCover: 0, eLower: 0, ePupil: 0.72, eIris: 0.9,
    ...fromMouth(MOUTH_OOH), m_open: 1.15, blush: 0.2, crForehead: 1, noseFlare: 0.1,
  },
  smile: {
    bYL: -3, bYR: -3, bArch: 8, eCover: 0.22, eLower: 0.22,
    ...fromMouth(MOUTH_SHAPES.smileClosed), m_open: 1, blush: 0.65, crNasal: 0.5, crCrow: 0.45, crBags: 0.25,
  },
  delight: {
    bYL: -9, bYR: -9, bArch: 11, eOpen: 1.05, eCover: 0.3, eLower: 0.64,
    ...fromMouth(MOUTH_BIG_SMILE), m_open: 1, blush: 0.9, crNasal: 0.9, crCrow: 0.9, crBags: 0.5,
  },
  worry: {
    bYL: -3, bYR: -3, bTilt: -17, bArch: 4, bIn: 2, eCover: 0.12, eTilt: -5, eLower: 0.05, gazeY: 0.15,
    ...fromMouth(MOUTH_WORRY), m_open: 0.85, blush: 0.2, crForehead: 0.65, crGlab: 0.3, crBags: 0.3,
  },
  anger: {
    bYL: 9, bYR: 9, bTilt: 21, bArch: 2, bIn: -8, eCover: 0.38, eLower: 0.2, eTilt: 9,
    ...fromMouth(MOUTH_SHAPES.pressDown), m_open: 0.85, blush: 0.12, crGlab: 1, crNasal: 0.5, noseFlare: 0.8,
  },
  shout: {
    bYL: 5, bYR: 5, bTilt: 17, bArch: 3, bIn: -7, eCover: 0.34, eLower: 0.14, eTilt: 7,
    ...fromMouth(MOUTH_SHAPES.shout), m_open: 1.2, blush: 0.35, crGlab: 1, crForehead: 0.3, crNasal: 0.9, noseFlare: 1,
  },
  asleep: {
    // Eyes shut, brows level and slack, mouth soft: a sleeper. Wake up by blending to another feeling (the lids open last).
    bYL: 1, bYR: 1, bTilt: -1, bArch: 3, eOpen: 0.98, eCover: 1, eLower: 0.08, gazeY: 0.3, blush: 0.3, crBags: 0.15,
  },
  sideEye: {
    // Awake, not sleepy: eyes stay open, one brow goes up, only the eyes move far to the side.
    bYL: -11, bYR: 1, bTilt: -1, bArch: 8, eOpen: 1.05, eCover: 0.1, eLower: 0.14, eTilt: 0, gazeX: 1, gazeY: 0.05,
    ...fromMouth(MOUTH_SIDE), m_open: 0.85, blush: 0.25,
  },
};

const MOUTH_SAD: MouthParams = { w: 39, cl: 11, up: 0.5, lo: -1.5, tu: 8, tl: 15, teeth: 0, teethLow: 0, tongue: 0 };
const MOUTH_CRY: MouthParams = { w: 46, cl: 13, up: -3, lo: 15, tu: 8, tl: 13, teeth: 0.35, teethLow: 0, tongue: 0.2 };
const MOUTH_FEAR: MouthParams = { w: 52, cl: 7, up: -6, lo: 24, tu: 6, tl: 8, teeth: 0.9, teethLow: 0.6, tongue: 0.1 };
const MOUTH_SUSPECT: MouthParams = { w: 37, cl: 2.5, up: -0.5, lo: 0.5, tu: 8, tl: 12, teeth: 0, teethLow: 0, tongue: 0 };
const MOUTH_DISGUST: MouthParams = { w: 45, cl: 9, up: -11, lo: 7, tu: 5, tl: 13, teeth: 1, teethLow: 0, tongue: 0 };
const MOUTH_LAUGH: MouthParams = { w: 68, cl: -19, up: -7, lo: 46, tu: 7, tl: 9, teeth: 1, teethLow: 0.55, tongue: 0.85 };
const MOUTH_THINK: MouthParams = { w: 29, cl: 3, up: -1.5, lo: 2, tu: 10, tl: 11, teeth: 0, teethLow: 0, tongue: 0 };

/** The feelings. What makes each one readable is written in REPORT.md. */
const FEELINGS: Record<"sad" | "cry" | "fear" | "suspicious" | "disgust" | "laugh" | "think", Partial<ExprParams>> = {
  // Sad: inner brows pulled up and together, heavy lids, eyes down, corners down, chin pushed up.
  sad: { bYL: 2, bYR: 1, bTilt: -23, bArch: 4, bIn: -3, eCover: 0.32, eLower: 0.06, eTilt: -5, gazeY: 0.45, wet: 0.45, ...fromMouth(MOUTH_SAD), m_open: 0.7, blush: 0.12, crGlab: 0.35, crBags: 0.55, crForehead: 0.3 },
  // Cry: sad pushed further, eyes narrowed and wet, a tear, mouth open and trembling.
  cry: { bYL: 4, bYR: 3, bTilt: -19, bArch: 2, bIn: -3, eCover: 0.4, eLower: 0.32, eTilt: -5, gazeY: 0.4, ...fromMouth(MOUTH_CRY), m_open: 0.9, blush: 0.55, crGlab: 0.7, crBags: 0.8, crNasal: 0.4, noseFlare: 0.3, wet: 1 },
  // Fear: brows high and together, eyes wide with small pupils, lips pulled back flat.
  fear: { bYL: -24, bYR: -23, bTilt: -22, bArch: 5, bIn: 5, eOpen: 1.62, eCover: 0, eLower: 0, ePupil: 0.5, eIris: 0.86, gazeY: -0.05, ...fromMouth(MOUTH_FEAR), m_open: 1.0, blush: 0, crForehead: 0.85, crGlab: 0.5, noseFlare: 0.3 },
  // Suspicious: one brow low and one high, narrowed eyes, glance to the side, mouth pressed.
  suspicious: { bYL: 11, bYR: -14, bTilt: 7, bArch: 8, eCover: 0.44, eLower: 0.45, eTilt: 4, gazeX: 1,  gazeY: 0.05, ...fromMouth(MOUTH_SUSPECT), m_open: 0.8, blush: 0.2, crGlab: 0.4, crNasal: 0.2 },
  // Disgust: nose wrinkled, upper lip lifted over the teeth, brows down, cheeks pushing the eyes narrow.
  disgust: { bYL: 6, bYR: 6, bTilt: 12, bArch: 2, bIn: -5, eCover: 0.3, eLower: 0.5, eTilt: 5, gazeX: 0.3, ...fromMouth(MOUTH_DISGUST), m_open: 0.9, blush: 0.2, crGlab: 0.8, crNasal: 1, noseFlare: 1 },
  // Laugh: eyes squeezed by the cheeks, mouth wide open, the whole face shakes.
  laugh: { bYL: -8, bYR: -8, bTilt: -3, bArch: 11, eOpen: 0.95, eCover: 0.48, eLower: 0.9, ...fromMouth(MOUTH_LAUGH), m_open: 1, blush: 1, crNasal: 1, crCrow: 1, crBags: 0.6, shake: 1 },
  // Think: one brow up, gaze up and to the side, small mouth pushed to one side.
  think: { bYL: -17, bYR: 4, bTilt: 4, bArch: 9, eCover: 0.2, eLower: 0.14, gazeX: -0.8, gazeY: -0.95, ...fromMouth(MOUTH_THINK), m_open: 0.8, blush: 0.28, crForehead: 0.3 },
};

/**
 * An `ExpressionKey` with two extras (the manager can move them into shared/types.ts):
 * `blend`: a second feeling mixed in, e.g. a smile with sad eyes; `speed`: "quick" or "slow" change.
 */
export type ExpressionKeyX = ExpressionKey & { blend?: { expression: Expression; amount: number; part?: "eyes" | "mouth" | "all" }; speed?: "quick" | "slow" };

export const EXPRESSIONS: Record<Expression, Partial<ExprParams>> = { ...DRAWN, ...FEELINGS };

const UNIT_KEYS = new Set<string>(["m_teeth", "m_teethLow", "m_tongue", "blush", "crGlab", "crForehead", "crCrow", "crNasal", "crBags", "noseFlare", "wet", "shake", "eCover", "eLower"]);
/** At full intensity a feeling goes 25% further than the drawn values: clear at 150 px of head height. */
const GAIN = 0.25;

export const targetParams = (expression: Expression, intensity = 1): ExprParams => {
  const out = { ...NEUTRAL };
  const t = Math.max(0, Math.min(1, intensity));
  const g = expression === "neutral" ? 1 : 1 + GAIN * t * t;
  for (const [key, value] of Object.entries(EXPRESSIONS[expression]) as [keyof ExprParams, number][]) {
    let v = NEUTRAL[key] + (value - NEUTRAL[key]) * t * g;
    if (UNIT_KEYS.has(key)) v = Math.max(0, Math.min(1, v));
    out[key] = v;
  }
  return out;
};

const targetOf = (key: ExpressionKeyX): ExprParams => {
  const main = targetParams(key.expression, key.intensity ?? 1);
  if (!key.blend) return main;
  const other = targetParams(key.blend.expression, key.blend.amount);
  const part = key.blend.part ?? "all";
  const out = { ...main };
  for (const k of Object.keys(main) as (keyof ExprParams)[]) {
    const g = groupOf(k);
    const use = part === "all" || (part === "eyes" && (g === "brow" || g === "lid" || k === "wet")) || (part === "mouth" && g === "mouth");
    // Mixed: the second feeling takes over its part, the rest stays.
    if (use) out[k] = main[k] + (other[k] - main[k]) * (part === "all" ? 0.5 : 1);
  }
  return out;
};

export const lerpParams = (a: ExprParams, b: ExprParams, t: (key: keyof ExprParams) => number): ExprParams => {
  const out = { ...a };
  for (const key of Object.keys(a) as (keyof ExprParams)[]) out[key] = a[key] + (b[key] - a[key]) * t(key);
  return out;
};

// Timing: the mouth moves first, then the brows, then the lids (SPEC: 8-12 frames). A fade out is uneven: brows and lids let go late.
type Group = "mouth" | "gaze" | "brow" | "lid" | "face";
const TIMING_IN: Record<Group, { delay: number; length: number }> = { mouth: { delay: 0, length: 7 }, gaze: { delay: 0, length: 9 }, brow: { delay: 2, length: 11 }, lid: { delay: 4, length: 9 }, face: { delay: 2, length: 11 } };
const TIMING_OUT: Record<Group, { delay: number; length: number }> = { mouth: { delay: 1, length: 10 }, gaze: { delay: 3, length: 10 }, brow: { delay: 5, length: 17 }, lid: { delay: 8, length: 13 }, face: { delay: 6, length: 16 } };

const BROW = new Set(["bYL", "bYR", "bTilt", "bArch", "bIn"]);
const LID = new Set(["eOpen", "eCover", "eLower", "eTilt", "ePupil", "eIris"]);
function groupOf(key: string): Group { return key.startsWith("m_") ? "mouth" : key.startsWith("gaze") ? "gaze" : BROW.has(key) ? "brow" : LID.has(key) ? "lid" : "face"; }

/** Gentle start, long settle, no overshoot. */
const settle = (x: number) => {
  const t = Math.max(0, Math.min(1, x));
  return 0.35 * t * t * (3 - 2 * t) + 0.65 * (1 - Math.pow(1 - t, 2.6));
};

const progress = (key: string, since: number, out: boolean, speed: number) => {
  const g = (out ? TIMING_OUT : TIMING_IN)[groupOf(key)];
  return settle((since - g.delay * speed) / (g.length * speed));
};

const sorted = (keys: ExpressionKey[]) => [...keys].sort((a, b) => a.frame - b.frame);

/**
 * Face numbers at `frame`. Each key starts a move from wherever the face was at that moment,
 * so a change that is interrupted never jumps.
 */
const STRONG = new Set<Expression>(["surprise", "fear", "shout", "anger", "delight", "laugh", "cry", "disgust"]);

export const expressionAt = (keys: ExpressionKeyX[] | undefined, frame: number): ExprParams => {
  const list = sorted(keys && keys.length ? keys : []) as ExpressionKeyX[];
  const stateAt = (i: number, at: number): ExprParams => {
    if (i < 0) return NEUTRAL;
    const key = list[i];
    // A first key at frame 0 is the state the shot STARTS in (after a cut): no move from neutral.
    if (i === 0 && key.frame <= 0) return targetOf(key);
    const from = stateAt(i - 1, key.frame);
    const to = targetOf(key);
    const since = at - key.frame;
    const speed = key.speed === "quick" ? 0.55 : key.speed === "slow" ? 1.9 : 1;
    const out = key.expression === "neutral" || (key.intensity ?? 1) < (list[i - 1]?.intensity ?? 1) * 0.6;
    return lerpParams(from, to, (k) => progress(k, since, out, speed));
  };
  let last = -1;
  for (let i = 0; i < list.length; i++) if (list[i].frame <= frame) last = i;
  const base = stateAt(last, frame);
  if (last < 0) return base;
  const key = list[last];
  const since = frame - key.frame;
  const strength = key.expression === "neutral" ? 0 : Math.min(1, key.intensity ?? 1);
  if (strength <= 0.05) return base;
  const e = { ...base };
  const speed = key.speed === "quick" ? 0.55 : key.speed === "slow" ? 1.9 : 1;
  const s = (last === 0 && key.frame <= 0 ? 1000 : since) / speed; // a starting state has no take and no counter-move

  // Before the move: a small counter-move (lids close a little, as before a blink or a breath).
  if (STRONG.has(key.expression) && strength > 0.45 && s < 8) e.eCover = Math.min(1, e.eCover + 0.3 * strength * Math.sin((Math.PI * s) / 8));
  // A shock has a take: brows and eyes go down for a moment, then up past the goal, then hold.
  if ((key.expression === "surprise" || key.expression === "fear") && s < 30) {
    const down = s < 6 ? Math.sin((Math.PI * s) / 6) : 0;
    const up = s >= 6 && s < 22 ? Math.sin((Math.PI * (s - 6)) / 16) : 0;
    e.bYL += (5 * down - 7 * up) * strength; e.bYR += (5 * down - 7 * up) * strength;
    e.eOpen += (-0.1 * down + 0.12 * up) * strength;
  }
  // Life inside the hold: breathing brows, lids and mouth corners; a tremble when crying.
  if (s > 12) {
    const hold = Math.min(1, (s - 12) / 14) * strength;
    e.bYL += Math.sin(frame / 17 + 1) * 1.3 * hold; e.bYR += Math.sin(frame / 19 + 2.4) * 1.3 * hold;
    e.eCover = Math.max(0, e.eCover + Math.sin(frame / 23) * 0.02 * hold);
    e.m_cl += Math.sin(frame / 29) * 0.8 * hold;
    if (key.expression === "cry" || key.expression === "sad") e.wet = Math.min(1, e.wet + Math.sin(frame / 11) * 0.08 * hold);
  }
  // Laughing: the eyes close, the jaw follows a rhythm.
  if (key.expression === "laugh") {
    const w = Math.min(1, s / 10) * strength;
    const beat = Math.sin(frame * 0.62);
    e.m_lo += beat * 7 * w; e.m_up -= beat * 1.5 * w;
    e.eCover = Math.min(1, e.eCover + 0.14 * w); e.eLower = Math.min(1, e.eLower + 0.05 * w);
  }
  return e;
};
