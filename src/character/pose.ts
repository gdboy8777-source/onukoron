// Pose: from an action and a frame number to joint positions. Pure functions, no React.
import { seeded } from "../shared";
import type { Action, BodyView, CharacterDesign } from "../shared";
import { footState, gaitFor, pelvisHeight } from "./gait";
import type { FootState } from "./gait";
import { RAD, add, blend, clamp, ik2, lerp, rot, sineInOut, smooth, sub, v } from "./math";
import type { V } from "./math";
import { MOODS } from "./moods";
import type { MoodSet, WalkMood } from "./moods";
import { derive } from "./proportions";
import type { Derived } from "./proportions";

// ---------- parameters ----------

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

/** Arm goal: hand position as a fraction of the arm length from the shoulder (x out, y down). */
export type ArmP = { tx: number; ty: number; bias: number; wrist: number; hand: HandP };
/** Foot goal: ankle x (body frame), lift above standing height, rotation in degrees. */
export type FootP = { x: number; lift: number; angle: number };

export type Params = {
  /** 0 = seen from the front, 1 = seen from the side (with `back` = 0). */
  side: number;
  /** 0..1: how far the body has turned from the front to the back (side = 0). */
  back: number;
  /** Chest turned against the hips, in degrees (positive: the near shoulder goes back). */
  twist: number;
  /** Pelvis offset (weight shift) and height above the ground. */
  px: number;
  hipH: number;
  /** Torso lean in degrees; clockwise (towards +x) is positive. */
  lean: number;
  breath: number;
  roll: number;
  hx: number;
  hy: number;
  arm: [ArmP, ArmP];
  foot: [FootP, FootP];
};

export type Ctx = {
  d: Derived; id: string; speedRig: number; ph: [number, number, number, number];
  /** Swaps which foot is in front in a side view. A walk that stops on the other foot sets this. */
  swap?: boolean;
  /** Side of the body we see while standing. */
  view: BodyView;
  mood: MoodSet;
  /** How strongly the person speaks at a frame, 0..1. */
  stress?: (frame: number) => number;
};

export function makeCtx(
  design: CharacterDesign, speedRig: number, swap = false, view: BodyView = "quarter",
  mood: WalkMood = "normal", stress?: (frame: number) => number,
): Ctx {
  const ph = [1, 2, 3, 4].map((n) => seeded(`${design.id}-phase-${n}`) * Math.PI * 2) as Ctx["ph"];
  return { d: derive(design.age), id: design.id, speedRig, ph, swap, view, mood: MOODS[mood], stress };
}

const TAU = Math.PI * 2;
const wave = (f: number, period: number, ph: number) => Math.sin((f / period) * TAU + ph);

/** `side` and `back` of a view. */
export const VIEW_PARAMS: Record<BodyView, { side: number; back: number }> = {
  front: { side: 0, back: 0 }, quarter: { side: 0.5, back: 0 }, side: { side: 1, back: 0 }, back: { side: 0, back: 1 },
};
/** Angle of the body to the viewer in degrees: 0 front, 90 side, 180 back. */
export const yawOf = (side: number, back: number) => lerp(90 * side, 180 - 90 * side, back);

// ---------- standing ----------

function restArm(f: number, ctx: Ctx, i: 0 | 1): ArmP {
  const k = i === 0 ? 0 : 1.7;
  return {
    tx: 0.1 + 0.012 * wave(f, 170, ctx.ph[1] + k) + 0.006 * wave(f, 73, ctx.ph[2] + k),
    ty: 0.965 + 0.006 * wave(f, 210, ctx.ph[2] + 0.5),
    bias: 0.4,
    wrist: 3 * wave(f, 150, ctx.ph[0] + k),
    hand: HANDS.relaxed,
  };
}

/**
 * Standing: breathing, weight shift, a little head drift. Never exactly the same twice.
 * The feet stand apart in every view: sideways in the front view, one a little ahead of the other in
 * the side view. The one that is in front never changes the side of its hip, so legs never cross.
 */
export function standParams(f: number, ctx: Ctx): Params {
  return standAt(f, ctx, VIEW_PARAMS[ctx.view]);
}

/** Standing at any angle to the viewer (`side` and `back` as in `Params`). */
export function standAt(f: number, ctx: Ctx, vw: { side: number; back: number }): Params {
  const { d } = ctx;
  const yaw = yawOf(vw.side, vw.back) * RAD;
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  const sway = 7 * wave(f, 330, ctx.ph[0]) + 3 * wave(f, 137, ctx.ph[1]);
  const breath = wave(f, 210, ctx.ph[2]);
  const fh = d.p.footHalf;
  // The near foot stands a little behind the far one: the feet then keep the same order from left to right
  // as the hips in every view, so the legs never cross (the planted foot of a walk keeps its place anyway).
  const stag = -0.3 * fh * s;
  // Index 0 is the arm and leg nearer to the viewer: at the front it is on the left of the picture.
  return {
    side: vw.side,
    back: vw.back,
    twist: 0,
    px: sway * (0.5 + 0.5 * c * c),
    hipH: d.hipStand - 2.2 * (sway / 7) ** 2,
    lean: d.p.lean0 - sway * 0.14 + 0.5 * wave(f, 190, ctx.ph[1]),
    breath,
    roll: 1.3 * wave(f, 260, ctx.ph[3]) + 0.6 * wave(f, 97, ctx.ph[0]),
    hx: 0.4 * sway + 2 * wave(f, 150, ctx.ph[2]),
    hy: 1.6 * breath + 1.2 * wave(f, 121, ctx.ph[3]),
    arm: [restArm(f, ctx, 0), restArm(f, ctx, 1)],
    foot: [
      { x: -fh * 0.78 * c + stag, lift: 0, angle: 0 },
      { x: fh * 0.78 * c - stag, lift: 0, angle: 0 },
    ],
  };
}

// ---------- talk ----------

type Variant = { tx: number; ty: number; hand: HandName; wrist: number; both?: boolean; punch?: number; name: string };
// Calm explaining gestures: nine of them. The hand stays within 60% of the arm length sideways from
// the shoulder, so it stays near the speaker's own body. No fists, no pointing.
const VARIANTS: Variant[] = [
  { name: "palm", tx: 0.3, ty: 0.52, hand: "open", wrist: -10 },
  { name: "loose", tx: 0.36, ty: 0.44, hand: "loose", wrist: -18 },
  { name: "both soft", tx: 0.22, ty: 0.58, hand: "soft", wrist: -6, both: true },
  { name: "both wide", tx: 0.28, ty: 0.52, hand: "open", wrist: -10, both: true },
  { name: "explain", tx: 0.34, ty: 0.38, hand: "soft", wrist: 10 },
  { name: "chest", tx: 0.02, ty: 0.34, hand: "soft", wrist: 20 },
  { name: "offer", tx: 0.42, ty: 0.55, hand: "open", wrist: -38 },
  { name: "shrug", tx: 0.3, ty: 0.6, hand: "open", wrist: -26, both: true },
  { name: "chop", tx: 0.32, ty: 0.42, hand: "open", wrist: -28, punch: 2 },
];
export const TALK_GESTURES = VARIANTS.map((x) => x.name);
/** Largest sideways reach of a talk gesture, as a fraction of the arm length. */
export const TALK_REACH = 0.6;
const SEGMENT = 190;

/** 0..1 envelope of one gesture: raise, hold, release, rest. */
const envelope = (s: number) =>
  s < 22 ? sineInOut(s / 22) : s < 96 ? 1 : s < 130 ? 1 - sineInOut((s - 96) / 34) : 0;
const bump = (s: number, at: number) => Math.exp(-(((s - at) / 6) ** 2));

/** Beats of the voice, smoothed over 12 frames (a syllable is about 12 frames), lagging by `lag`. */
const voice = (ctx: Ctx, f: number, lag: number) => {
  const st = ctx.stress!;
  let m = 0;
  for (let k = 0; k < 12; k += 2) m += st(f - lag - k);
  return m / 6;
};

/** Where the phrase that is running at `f` began, and whether the speaker is speaking (0..1). */
function phrase(ctx: Ctx, f: number): { start: number; speaking: number } {
  const st = ctx.stress!;
  let quiet = 0;
  let start = f;
  let speaking = 0;
  const g0 = Math.floor(f / 6) * 6; // a fixed grid, so the start of a phrase does not change from frame to frame
  for (let g = g0; g > f - 260; g -= 6) {
    if (st(g) > 0.04) {
      if (g > f - 36) speaking = 1;
      quiet = 0;
      start = g;
    } else if (++quiet > 4) break; // a pause of 0.4 s ends a phrase
  }
  if (speaking === 0) for (let g = g0; g > f - 60; g -= 6) if (st(g) > 0.04) speaking = smooth(1 - (f - g) / 60);
  return { start, speaking };
}

export function talkParams(f: number, t: number, ctx: Ctx): Params {
  const base = standParams(f, ctx);
  let env: number;
  let k: number;
  let beat: number;
  let nod: number;
  let stroke = 0;
  if (ctx.stress) {
    // The voice drives everything: a gesture rises with the speech, hits on strong syllables and
    // rests in the pauses. A new phrase gets a new gesture.
    const ph = phrase(ctx, f);
    k = Math.floor(ph.start / 6);
    const age = f - ph.start;
    env = ph.speaking * smooth(age / 20) * (seeded(`${ctx.id}-skip-${k}`) < 0.18 ? 0 : 1);
    const b = voice(ctx, f, 2);
    beat = env * b;
    nod = env * voice(ctx, f, 5);
    stroke = env * (0.4 - b);
  } else {
    const u = t - 12;
    k = Math.floor(u / SEGMENT);
    const s = u - k * SEGMENT;
    const idle = seeded(`${ctx.id}-skip-${k}`) < 0.2;
    env = u < 0 || idle ? 0 : envelope(s);
    beat = env > 0.99 ? bump(s, 42) + bump(s, 74) : 0;
    nod = bump(s, 42) + bump(s, 74);
    stroke = -beat * 0.4;
  }
  const variant = VARIANTS[Math.floor(seeded(`${ctx.id}-variant-${k}`) * VARIANTS.length)];
  const punch = variant.punch ?? 1;
  const arm = (i: 0 | 1, use: boolean): ArmP => {
    const rest = base.arm[i];
    if (!use) return rest;
    // The second hand is a little late, a little lower and not as wide: never a twin.
    const lag = i === 0 ? 0 : 0.82;
    const e = Math.max(0, env * (i === 0 ? 1 : 0.9));
    return {
      tx: lerp(rest.tx, variant.tx * (i === 0 ? 1 : 0.9), e),
      ty: lerp(rest.ty, variant.ty + 0.12 * punch * stroke * (i === 0 ? 1 : lag) + (i === 0 ? 0 : 0.03), e),
      bias: 0.4,
      wrist: lerp(rest.wrist, variant.wrist + 14 * beat * punch * (i === 0 ? 1 : lag), e),
      hand: blend(rest.hand, HANDS[variant.hand], smooth(e * 1.4)),
    };
  };
  const shrug = variant.name === "shrug" ? env : 0;
  return {
    ...base,
    lean: base.lean + 0.6 * env + 1.1 * beat,
    hy: base.hy + 3.5 * beat * env - 5 * shrug,
    roll: base.roll + 2.2 * env * wave(f, 90, ctx.ph[3]) - 3 * nod * env + 3.5 * shrug,
    arm: [arm(0, true), arm(1, !!variant.both)],
  };
}

// ---------- point and hold ----------

export function pointParams(f: number, ctx: Ctx): Params {
  const base = standParams(f, ctx);
  return {
    ...base,
    lean: base.lean + 2.5,
    roll: base.roll - 1.5,
    arm: [
      { tx: 0.97, ty: -0.1 + 0.012 * wave(f, 120, ctx.ph[0]), bias: 0.3, wrist: 0, hand: HANDS.point },
      base.arm[1],
    ],
  };
}

export function holdParams(f: number, ctx: Ctx): Params {
  const base = standParams(f, ctx);
  return {
    ...base,
    arm: [
      { tx: 0.36, ty: 0.5 + 0.012 * base.breath, bias: 0.6, wrist: -18 + 2 * wave(f, 160, ctx.ph[1]), hand: HANDS.grip },
      base.arm[1],
    ],
  };
}

// ---------- knock ----------

/** Frames of a knock: raise the fist, three knocks, wait, lower. */
export const KNOCK_AT = [34, 50, 66];
export const KNOCK_END = 124;

/**
 * Knocking at a door in front of the body (use a quarter or side view). The weight goes back a
 * little first (anticipation), the fist is drawn back before every knock and lands on the beat; the
 * chest moves 3 frames after the fist, the head nods 3 frames after the chest. After the last knock
 * the person waits: arm down, head tilted to listen.
 */
export function knockParams(f: number, t: number, ctx: Ctx): Params {
  const base = standParams(f, ctx);
  const raise = sineInOut((t - 2) / 22) * (1 - sineInOut((t - 96) / 28));
  const pull = KNOCK_AT.reduce((m, at) => Math.max(m, Math.exp(-(((t - (at - 9)) / 5) ** 2))), 0);
  const hit = (tt: number) => KNOCK_AT.reduce((m, at) => Math.max(m, Math.exp(-(((tt - at) / 3.2) ** 2))), 0);
  const antic = Math.exp(-(((t - 4) / 7) ** 2));
  const wait = sineInOut((t - 100) / 20) * (1 - sineInOut((t - 190) / 30));
  return {
    ...base,
    lean: base.lean - 1.6 * antic + 3 * raise + 1.8 * hit(t - 3),
    px: base.px + 4 * raise,
    roll: base.roll - 1.2 * raise - 2 * hit(t - 6) + 2.6 * wait,
    hy: base.hy + 2 * hit(t - 6),
    hx: base.hx + 5 * raise,
    arm: [
      {
        tx: 0.74 * raise - 0.12 * pull * raise + 0.015 * hit(t) + (1 - raise) * 0.1,
        ty: lerp(0.965, 0.3, raise) + 0.03 * pull * raise,
        bias: 0.55,
        wrist: lerp(0, -6, raise) + 12 * pull - 8 * hit(t),
        hand: blend(HANDS.relaxed, HANDS.grip, smooth(raise * 1.6)),
      },
      { ...base.arm[1], tx: base.arm[1].tx - 0.03 * raise, ty: base.arm[1].ty - 0.02 * raise },
    ],
  };
}

// ---------- reach ----------

/**
 * Reaching with the near hand to a door handle or to give something. The eyes and head go first, then
 * the shoulder, the arm, the hand: each 4-6 frames later. The hand opens on the way and closes on the
 * object (`held` or the handle) at the end. The other arm swings a little back as a counterweight.
 */
export function reachParams(f: number, t: number, ctx: Ctx): Params {
  const base = standParams(f, ctx);
  const sh = sineInOut((t - 4) / 24);
  const arm = sineInOut((t - 8) / 26);
  const grab = sineInOut((t - 38) / 10);
  const open = sineInOut((t - 6) / 20) * (1 - grab);
  const head = sineInOut(t / 18);
  const anticip = Math.exp(-(((t - 3) / 5) ** 2));
  return {
    ...base,
    lean: base.lean + 4.5 * sh - 1.2 * anticip,
    px: base.px + 6 * sh,
    roll: base.roll + 1.5 * head,
    hx: base.hx + 7 * head,
    arm: [
      {
        tx: lerp(base.arm[0].tx, 0.9, arm), ty: lerp(base.arm[0].ty, 0.4, arm) - 0.02 * Math.exp(-(((t - 30) / 8) ** 2)),
        bias: 0.5, wrist: lerp(0, -12, arm) + 10 * grab,
        hand: blend(blend(HANDS.relaxed, HANDS.open, open), HANDS.grip, grab),
      },
      { ...base.arm[1], tx: lerp(base.arm[1].tx, -0.08, sh), ty: lerp(base.arm[1].ty, 0.93, sh) },
    ],
  };
}

// ---------- walk ----------

/** Cycle state of both feet at cycle phase `P` of the near foot. */
export function walkFeet(P: number, ctx: Ctx): { near: FootState; far: FootState } {
  const g = gaitFor(ctx.speedRig, ctx.d, ctx.mood);
  return { near: footState(P, g), far: footState(P + 0.5, g) };
}

/**
 * Walking pose at cycle phase `P` (a continuous number; one stride per 1.0). `f` is for idle details.
 * The chest turns against the hips, the arms swing from the shoulder with the forearm a little late,
 * the head stays almost level while the pelvis rises and falls.
 */
export function walkParams(f: number, P: number, ctx: Ctx): Params {
  const { d, mood } = ctx;
  const g = gaitFor(ctx.speedRig, d, mood);
  const { near, far } = walkFeet(P, ctx);
  const base = standParams(f, ctx);
  const swing = clamp(14 + (g.L / d.legReach) * 8, 16, 26) * mood.swing;
  const arm = (i: 0 | 1): ArmP => {
    const sg = i === 0 ? -1 : 1;
    const th = sg * swing * Math.cos(P * TAU - 0.12) * RAD;
    // The forearm lags: the hand follows the upper arm 0.07 of a cycle later and the elbow bends when it comes forward.
    const thH = sg * swing * Math.cos(P * TAU - 0.5) * RAD;
    const fwd = Math.max(0, Math.sin(thH));
    const r = 0.95 - 0.04 * fwd - mood.elbow * 0.14 * (0.4 + fwd);
    return { tx: r * Math.sin(th * 0.6 + thH * 0.4), ty: r * Math.cos(thH), bias: -0.6, wrist: 0, hand: HANDS.relaxed };
  };
  const hipX = [0, 0];
  const hipAt = (p: number) => pelvisHeight([footState(p, g), footState(p + 0.5, g)], hipX, d);
  const hipH = pelvisHeight([near, far], hipX, d);
  const hipAvg = 0.5 * (hipAt(0) + hipAt(0.25));
  const bobbed = hipAvg + (hipH - hipAvg) * mood.bob - mood.hipDrop;
  return {
    side: 1,
    back: 0,
    twist: 7 * mood.twist * Math.cos(P * TAU),
    px: 0,
    hipH: bobbed,
    lean: d.p.lean0 + 2.5 + mood.lean,
    breath: base.breath,
    roll: 0.9 * Math.sin(P * TAU * 2 + 1) + mood.headDrop * 0.15,
    hx: mood.headDrop * 0.45,
    hy: -0.55 * (bobbed - hipAvg) + 1.0 * Math.cos(P * TAU * 4) + mood.headDrop * 0.3,
    arm: [arm(0), arm(1)],
    foot: [
      { x: near.x, lift: near.lift, angle: near.angle },
      { x: far.x, lift: far.lift, angle: far.angle },
    ],
  };
}

// ---------- put it together ----------

/** Pose of any action except walking (a walk needs its cycle phase, see actions.ts). */
export function paramsFor(action: Action, f: number, t: number, ctx: Ctx): Params {
  switch (action) {
    case "talk": return talkParams(f, t, ctx);
    case "knock": return knockParams(f, t, ctx);
    case "reach": return reachParams(f, t, ctx);
    case "point": return pointParams(f, ctx);
    case "hold": return holdParams(f, ctx);
    default: return standParams(f, ctx);
  }
}

// ---------- solving ----------

export type Solved = {
  side: number;
  /** Angle of the body to the viewer (degrees): 0 front, 90 side, 180 back. Hips and chest differ by the twist. */
  yaw: number;
  yawPelvis: number;
  yawChest: number;
  pelvis: V;
  lean: number;
  torsoSx: number;
  torsoSy: number;
  hips: [V, V];
  knees: [V, V];
  ankles: [V, V];
  footAngle: [number, number];
  shoulders: [V, V];
  elbows: [V, V];
  wrists: [V, V];
  handAngle: [number, number];
  hands: [HandP, HandP];
  pivot: V;
  headAngle: number;
  breath: number;
};

/** Which side of the body each limb is on at the front view: index 0 (near) on the left of the picture. */
const LAT = [-1, 1] as const;
/** The arm joint sits this far below the top of the shirt, so the sleeve grows out of it smoothly. */
const SHOULDER_DROP = 40;

/** Joint positions in rig units: origin between the feet on the ground, y down, +x forward. */
export function solve(P: Params, d: Derived): Solved {
  const { p } = d;
  const pelvis = v(P.px, -P.hipH);
  const lean = P.lean;
  const yaw = yawOf(P.side, P.back);
  const yawPelvis = yaw - 0.35 * P.twist;
  const yawChest = yaw + 0.65 * P.twist;
  const cP = Math.cos(yawPelvis * RAD);
  const cC = Math.cos(yawChest * RAD);
  const sC = Math.sin(yawChest * RAD);
  const sinY = Math.sin(yaw * RAD);
  const torsoSx = 1 + 0.007 * P.breath;
  const torsoSy = 1 + 0.014 * P.breath;
  const torsoPt = (lx: number, ly: number) => add(pelvis, rot(v(lx * torsoSx, ly * torsoSy), lean));

  const hips: V[] = [];
  const knees: V[] = [];
  const ankles: V[] = [];
  const shoulders: V[] = [];
  const elbows: V[] = [];
  const wrists: V[] = [];
  const handAngle: number[] = [];
  for (const i of [0, 1] as const) {
    const lat = LAT[i];
    // Direction in which a reach "forward" goes on the screen; across the body it also moves inwards.
    const sa = clamp(sC - lat * cC * 0.35, -1, 1);
    const hip = v(pelvis.x + lat * p.hipHalf * cP, pelvis.y);
    const leg = ik2(hip, v(P.foot[i].x, -(p.ankle + P.foot[i].lift)), p.thigh, p.shin, v(lerp(lat * 0.3, 1, P.side), 0));
    hips.push(hip); knees.push(leg.mid); ankles.push(leg.end);

    const sh = torsoPt(lat * (p.shoulderHalf * 0.86 - 4) * cC + 6 * sinY, -(p.torsoLen - SHOULDER_DROP));
    const a = P.arm[i];
    const target = add(sh, v(sa * a.tx * d.armReach, a.ty * d.armReach));
    const arm = ik2(sh, target, p.upper, p.fore, v(a.bias * 0.5 * (0.25 + 0.75 * sinY), 1));
    const dir = sub(arm.end, arm.mid);
    shoulders.push(sh); elbows.push(arm.mid); wrists.push(arm.end);
    handAngle.push(Math.atan2(-dir.x, dir.y) / RAD + a.wrist * Math.max(0.3, sinY));
  }
  // In a side view the neck leans forward: the head sits ahead of the shoulders.
  const pivot = add(torsoPt(16 * sinY, -(p.torsoLen + d.neckRise)), v(P.hx, P.hy));
  return {
    side: P.side, yaw, yawPelvis, yawChest, pelvis, lean, torsoSx, torsoSy,
    hips: hips as [V, V], knees: knees as [V, V], ankles: ankles as [V, V],
    footAngle: [P.foot[0].angle, P.foot[1].angle],
    shoulders: shoulders as [V, V], elbows: elbows as [V, V], wrists: wrists as [V, V],
    handAngle: handAngle as [number, number],
    hands: [P.arm[0].hand, P.arm[1].hand],
    pivot, headAngle: P.roll + 0.45 * lean, breath: P.breath,
  };
}
