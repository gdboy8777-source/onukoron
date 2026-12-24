import type { MouthShape, RhubarbCue } from "../shared/types";
import { MOUTH_KEYS, mixShapes, mouthGap, type MouthParams } from "./mouth";
import { restMouth, type ExprParams, NEUTRAL } from "./expressions";
import { MOUTH_REST } from "./mouth";

const FPS = 60;

/** Weights over the 8 mouth shapes plus `rest`: the mouth of the current expression. */
export type Visemes = Record<MouthShape | "rest", number>;

const ZERO: Visemes = { M: 0, slit: 0, AH: 0, EE: 0, OO: 0, smileClosed: 0, pressDown: 0, shout: 0, rest: 0 };

/** Rhubarb A-H and X, mapped to our shapes. Mixed shapes give the in-between mouths. */
export const RHUBARB_MAP: Record<RhubarbCue["shape"], Partial<Visemes>> = {
  A: { M: 1 },
  B: { slit: 1 },
  C: { AH: 0.55, slit: 0.45 },
  D: { AH: 1 },
  E: { OO: 0.6, AH: 0.4 },
  F: { OO: 1 },
  G: { EE: 0.7, slit: 0.3 },
  H: { AH: 0.45, slit: 0.55 },
  X: { rest: 1 },
};

/** Extra lead of the mouth over the sound, in frames. Rhubarb cues already sit 1-3 frames before the voice generator's m, b, p times (measured, see REPORT), so no more is added. */
export const LEAD_FRAMES = 0;

/** Smoothing: five taps, spread 4 frames wide. */
const TAPS: [number, number][] = [[-2, 1], [-1, 2], [0, 3], [1, 2], [2, 1]];
/** A closure fades in and out over this many frames. It is always 1 on at least one whole frame. */
const CLOSE_RAMP = 2;

/** The cue that is playing at `at` (in frames from the start of the audio). Later cues win. */
const cueAt = (cues: RhubarbCue[], at: number): RhubarbCue | undefined => {
  let found: RhubarbCue | undefined;
  for (const cue of cues) if (cue.startS * FPS <= at && at < cue.endS * FPS) found = cue;
  return found;
};

/**
 * Mouth shape weights for one frame.
 * Two steps: (1) smooth the cue shapes over about 4 frames; (2) lay every closed-mouth cue (A)
 * on top. Step 2 is why smoothing cannot remove a closure: even a 2-frame m, b or p reaches
 * full closure on a whole frame, and takes 2 frames to open or close.
 */
export const visemesAt = (cues: RhubarbCue[] | undefined, frame: number, cuesStartFrame = 0): Visemes => {
  if (!cues || cues.length === 0) return { ...ZERO, rest: 1 };
  const rel = frame - cuesStartFrame + LEAD_FRAMES;

  const smooth = { ...ZERO };
  let total = 0;
  for (const [offset, weight] of TAPS) {
    const cue = cueAt(cues, rel + offset);
    const map = cue ? RHUBARB_MAP[cue.shape] : RHUBARB_MAP.X;
    for (const [shape, share] of Object.entries(map) as [keyof Visemes, number][]) smooth[shape] += share * weight;
    total += weight;
  }
  for (const key of Object.keys(smooth) as (keyof Visemes)[]) smooth[key] /= total;

  let closed = 0;
  for (const cue of cues) {
    if (cue.shape !== "A") continue;
    const first = Math.round(cue.startS * FPS);
    const last = Math.max(first, Math.round(cue.endS * FPS) - 1);
    const distance = Math.max(first - rel, 0, rel - last);
    closed = Math.max(closed, 1 - distance / CLOSE_RAMP);
  }
  closed = Math.max(0, Math.min(1, closed));

  const out = { ...ZERO };
  for (const key of Object.keys(out) as (keyof Visemes)[]) out[key] = smooth[key] * (1 - closed);
  out.M += closed;
  return out;
};

/**
 * The mouth that is drawn. Speech is laid over the expression: the corners, the width and how
 * far the mouth opens come from the expression, so an angry line keeps its angry mouth.
 */
/** How much more the mouth opens than the raw shapes: normal speech, and a stressed syllable. */
export const OPEN_BASE = 1.2;
export const OPEN_STRESS = 0.45;
/** The same for ordinary talking (the expression's mouth is closed or nearly so): about half. */
export const TALK_BASE = 0.45;
export const TALK_STRESS = 0.15;
/** The opening is compressed softly above this many px, so the loudest vowel does not split the head. */
const SOFT_LIMIT = 44;
const SOFT_RANGE = 30;
/** Share of the extra opening that is the upper lip going up; the rest is the jaw dropping. */
const UPPER_SHARE = 0.3;

/**
 * The mouth that is drawn. Speech is laid over the expression: the corners, the width and how
 * far the mouth opens come from the expression, so an angry line keeps its angry mouth.
 * `stress` (0..1, see speechStress) opens the mouth most on stressed syllables.
 * A closed mouth (gap 0) stays closed whatever the scale: only the open part is enlarged.
 */
export const speakingMouth = (visemes: Visemes, expr: ExprParams, stress = 0): MouthParams => {
  const rest = restMouth(expr);
  const speech = 1 - visemes.rest;
  if (speech <= 0.0001) return rest;

  const { rest: _unused, ...shapes } = visemes;
  void _unused;
  const spoken = mixShapes(shapes);

  const neutral = MOUTH_REST;
  const cornerBias = rest.cl - neutral.cl;
  const widthScale = Math.max(0.8, Math.min(1.25, rest.w / neutral.w));
  const gap = spoken.lo - spoken.up;
  // Round 8: talking is small. Only an expression that already has the mouth wide (laugh, fear, shout) opens it fully.
  const wideK = Math.max(0, Math.min(1, mouthGap(rest) / 26));
  const base = TALK_BASE + (OPEN_BASE - TALK_BASE) * wideK;
  const stressK = TALK_STRESS + (OPEN_STRESS - TALK_STRESS) * wideK;
  const open = Math.max(0.01, expr.m_open - NEUTRAL.m_open + 1) * (base + stressK * stress);
  const wanted = gap * open;
  const limit = SOFT_LIMIT * Math.max(1, expr.m_open);
  const soft = wanted <= limit ? wanted : limit + SOFT_RANGE * Math.tanh((wanted - limit) / SOFT_RANGE);
  const extra = soft - gap;

  const biased: MouthParams = {
    ...spoken,
    w: (wideK < 0.5 ? Math.min(spoken.w, 56) * 0.9 : spoken.w) * widthScale * (1 + 0.06 * stress),
    cl: spoken.cl + cornerBias,
    up: spoken.up - extra * UPPER_SHARE,
    lo: spoken.lo + extra * (1 - UPPER_SHARE),
  };

  const out = { ...rest };
  for (const key of MOUTH_KEYS) out[key] = rest[key] * visemes.rest + biased[key] * speech;
  return out;
};
