import type { ExpressionKey, RhubarbCue } from "../shared/types";
import { seeded } from "../shared/timing";
import { expressionAt, type ExprParams } from "./expressions";
import { visemesAt, speakingMouth } from "./lipsync";
import { speechStress } from "./stress";
import { mouthGap, type MouthParams } from "./mouth";

// ---- events from a seed ---------------------------------------------------------------------
// A schedule is a list of start frames with random gaps. It is rebuilt the same way every time.
const schedules = new Map<string, number[]>();

const eventStarts = (seed: string, gapMin: number, gapMax: number, upTo: number): number[] => {
  const key = `${seed}|${gapMin}|${gapMax}`;
  let list = schedules.get(key);
  if (!list) {
    list = [seeded(`${key}|first`, gapMin * 0.3, gapMax * 0.8)];
    schedules.set(key, list);
  }
  while (list[list.length - 1] < upTo) {
    list.push(list[list.length - 1] + seeded(`${key}|gap${list.length}`, gapMin, gapMax));
  }
  return list;
};

/** Index and age (frames) of the latest event that started at or before `frame`. */
const latestEvent = (seed: string, gapMin: number, gapMax: number, frame: number) => {
  const starts = eventStarts(seed, gapMin, gapMax, frame + 1);
  let index = -1;
  for (let i = 0; i < starts.length; i++) if (starts[i] <= frame) index = i;
  return index < 0 ? null : { index, age: frame - starts[index] };
};

const smooth = (x: number) => {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
};

// ---- blink: 3 frames closing, 4 closed, 4 opening, every 2 to 4 seconds ---------------------
export const BLINK = { close: 3, hold: 4, open: 4 } as const;

const blinkShape = (age: number) => {
  if (age < 0 || age >= BLINK.close + BLINK.hold + BLINK.open) return 0;
  if (age < BLINK.close) return smooth((age + 0.5) / BLINK.close);
  if (age < BLINK.close + BLINK.hold) return 1;
  return 1 - smooth((age - BLINK.close - BLINK.hold + 0.5) / BLINK.open);
};

/** 0 = open, 1 = shut. */
export const blinkAt = (seed: string, frame: number): number => {
  const e = latestEvent(`${seed}|blink`, 120, 240, frame);
  if (!e) return 0;
  let amount = blinkShape(e.age);
  // Now and then a quick second blink.
  if (seeded(`${seed}|double${e.index}`) < 0.14) amount = Math.max(amount, blinkShape(e.age - 17));
  return amount;
};

// ---- listening and idle ---------------------------------------------------------------------
const pulse = (age: number, rise: number, hold: number, fall: number) =>
  age < 0 ? 0 : age < rise ? smooth(age / rise) : age < rise + hold ? 1 : 1 - smooth((age - rise - hold) / fall);

export type Life = {
  /** Whole face moves down this many px (a nod). */
  nodY: number;
  /** Tiny roll of the features, degrees. */
  roll: number;
  /** Extra brow lift (negative = up), for the left and right brow. */
  browL: number;
  browR: number;
  /** Gaze offset from looking around. */
  gazeX: number;
  gazeY: number;
  /** Extra eye widening, in cover units (negative = more open). */
  cover: number;
  /** 0..1 a swallow: the chin dips, the lips press. */
  swallow: number;
};

export const lifeAt = (seed: string, frame: number, listening: boolean): Life => {
  const amount = listening ? 1 : 0.3;

  // Idle drift: never frozen, even when nothing is going on.
  const ph = seeded(`${seed}|ph`, 0, 6.28);
  let nodY = Math.sin(ph + (frame / (150 + seeded(`${seed}|p1`, 0, 40))) * 6.283) * 0.7;
  let roll = Math.sin(ph * 2 + (frame / (260 + seeded(`${seed}|p2`, 0, 60))) * 6.283) * 0.35 * (listening ? 1.4 : 1);

  // Nods: down and back up.
  const nod = latestEvent(`${seed}|nod`, listening ? 150 : 600, listening ? 290 : 900, frame);
  if (nod && nod.age < 30) {
    const u = nod.age / 30;
    const double = seeded(`${seed}|nd${nod.index}`) < 0.35;
    const wave = double ? Math.sin(Math.PI * 2 * u) * Math.sin(Math.PI * u) : Math.sin(Math.PI * u);
    nodY += wave * seeded(`${seed}|na${nod.index}`, 2.6, 4.4) * amount * (listening ? 1 : 0.4);
    roll += Math.sin(Math.PI * u) * 0.5 * amount * (seeded(`${seed}|nr${nod.index}`) < 0.5 ? -1 : 1);
  }

  // Brow raises while listening.
  const brow = latestEvent(`${seed}|brow`, listening ? 110 : 500, listening ? 260 : 800, frame);
  let browL = 0, browR = 0, cover = 0;
  if (brow) {
    const p = pulse(brow.age, 6, 10, 12);
    const side = seeded(`${seed}|bs${brow.index}`);
    const size = seeded(`${seed}|bz${brow.index}`, 4, 8) * amount;
    browL = -size * p * (side < 0.3 ? 0.5 : 1);
    browR = -size * p * (side > 0.7 ? 0.5 : 1);
    cover = -0.07 * p * amount;
  }

  // Eyes wander a little: the target changes every 1 to 3 seconds.
  const look = (index: number) => ({
    x: seeded(`${seed}|gx${index}`, -0.4, 0.4) * amount,
    y: seeded(`${seed}|gy${index}`, -0.2, 0.25) * amount,
  });
  const gz = latestEvent(`${seed}|gaze`, listening ? 70 : 140, listening ? 190 : 320, frame);
  let gazeX = 0, gazeY = 0;
  if (gz) {
    const from = gz.index > 0 ? look(gz.index - 1) : { x: 0, y: 0 };
    const to = look(gz.index);
    const t = smooth(gz.age / 7);
    gazeX = from.x + (to.x - from.x) * t;
    gazeY = from.y + (to.y - from.y) * t;
  }
  // Tiny eye movements: while someone looks at something the eyes never rest, they jump a little (saccades) and drift.
  const sac = latestEvent(`${seed}|sac`, 22, 75, frame);
  if (sac) {
    const k = Math.min(1, (sac.age + 1) / 2);
    gazeX += seeded(`${seed}|sx${sac.index}`, -0.1, 0.1) * k * (0.6 + 0.4 * amount);
    gazeY += seeded(`${seed}|sy${sac.index}`, -0.06, 0.06) * k * (0.6 + 0.4 * amount);
  }
  gazeX += Math.sin(frame / 31 + ph) * 0.025;
  gazeY += Math.sin(frame / 43 + ph * 2) * 0.02;
  // A swallow every 7 to 15 seconds.
  const sw = latestEvent(`${seed}|swallow`, 420, 900, frame);
  const swallow = sw && sw.age < 20 ? Math.sin((Math.PI * sw.age) / 20) : 0;
  nodY += swallow * 1.6;
  return { nodY, roll, browL, browR, gazeX, gazeY, cover, swallow };
};

// ---- everything for one frame -----------------------------------------------------------------
export type FaceInput = {
  frame: number;
  expressions?: ExpressionKey[];
  cues?: RhubarbCue[];
  cuesStartFrame?: number;
  listening?: boolean;
  seed?: string;
  gaze?: { x: number; y: number };
  turn?: number;
};

export type FaceState = {
  expr: ExprParams;
  mouth: MouthParams;
  /** Share of the mouth that is speech, 0..1. */
  speaking: number;
  blink: number;
  life: Life;
  gaze: { x: number; y: number };
  /** Extra brow lift because of speech emphasis (negative = up). */
  emphasis: number;
  /** 0..1 how strongly the voice speaks now (see speechStress). */
  stress: number;
  /** How far the jaw side of the face follows the open mouth, px down. */
  jaw: number;
  /** 0..1 a breath in just before speech starts (the lips part a little, the brows rise). */
  breath: number;
};

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

export const faceStateAt = (input: FaceInput): FaceState => {
  const seed = input.seed ?? "face";
  const expr = expressionAt(input.expressions, input.frame);
  const visemes = visemesAt(input.cues, input.frame, input.cuesStartFrame ?? 0);
  const stress = speechStress(input.cues, input.frame, input.cuesStartFrame ?? 0);
  const mouth = speakingMouth(visemes, expr, stress);
  const speaking = 1 - visemes.rest;
  const life = lifeAt(seed, input.frame, input.listening ?? false);
  const turn = input.turn ?? 0;
  const base = input.gaze ?? { x: 0, y: 0 };
  const gaze = {
    x: clamp(base.x + expr.gazeX + life.gazeX + turn * 0.3, -1, 1),
    y: clamp(base.y + expr.gazeY + life.gazeY, -1, 1),
  };
  const gap = mouthGap(mouth);
  const emphasis = -(3.5 + 3 * stress) * clamp(gap / 40, 0, 1) * speaking;
  const jaw = clamp(gap * 0.12, 0, 9);
  // Anticipation: a quick blink as a strong new feeling begins (the eyes close before the face changes).
  let anticipation = 0;
  const keys = [...(input.expressions ?? [])].sort((a, b) => a.frame - b.frame);
  for (let i = 1; i < keys.length; i++) {
    const age = input.frame - keys[i].frame;
    const strong = (keys[i].intensity ?? 1) >= 0.5 && keys[i].expression !== keys[i - 1].expression;
    if (strong && age >= -3 && age < 7) anticipation = Math.max(anticipation, Math.sin((Math.PI * (age + 3)) / 10) * 0.85);
  }
  // A breath before speaking: when the voice starts within 12 frames and the mouth is still at rest.
  let breath = 0;
  if (visemes.rest > 0.7 && input.cues) {
    for (let k = 1; k <= 12; k++) {
      if (visemesAt(input.cues, input.frame + k, input.cuesStartFrame ?? 0).rest < 0.5) { breath = smooth(1 - (k - 1) / 12); break; }
    }
  }
  return { expr, mouth, speaking, blink: Math.max(blinkAt(seed, input.frame), anticipation), life, gaze, emphasis, stress, jaw, breath };
};
