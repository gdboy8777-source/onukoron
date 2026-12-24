// Pose: from an action and a frame number to joint positions. Pure functions, no React.
import { seeded } from "../shared";
import type { Action, BodyView, CharacterDesign, RestName } from "../shared";
import { footState, gaitFor, pelvisHeight } from "./gait";
import type { FootState } from "./gait";
import { RAD, add, blend, clamp, ik2, lerp, rot, sineInOut, smooth, sub, v } from "./math";
import type { V } from "./math";
import { MOODS } from "./moods";
import type { MoodSet, WalkMood } from "./moods";
import { HANDS } from "../hands";
import type { HandName, HandP } from "../hands";
import { derive } from "./proportions";
import type { Derived } from "./proportions";

// ---------- parameters ----------

/** Arm goal: hand position as a fraction of the arm length from the shoulder (x out, y down). */
export type ArmP = {
  tx: number; ty: number; bias: number; wrist: number; hand: HandP;
  /** Extra reach across the body, towards the middle line, in rig units (hands clasped, arms crossed). */
  ax?: number;
  /** How far the elbow points away from the body: 1 = out to the side (front view) or back (side view). */
  out?: number;
  /** 0..1: the arm points towards or away from the viewer, so it is drawn this much shorter. */
  fs?: number;
};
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
  /** Whole body turned about the pelvis, degrees (lying: -90). */
  rot: number;
  /** 0..1: legs seated (thighs forward), with the forward distance hip to ankle in `sitD`. */
  sit: number;
  sitD: [number, number];
  /** Pelvis tilt in degrees: positive lifts the hip on the right of the viewer's picture (at the front view). */
  tilt: number;
  /** 0..1: the far arm is drawn in front of the body and head (arms crossed, hands on the face). */
  armsFront: number;
  /** 0..1: shoulders raised. */
  sh: number;
};
const OFF = { rot: 0, sit: 0, sitD: [0, 0] as [number, number], tilt: 0, armsFront: 0, sh: 0 };

export type Ctx = {
  d: Derived; id: string; speedRig: number; ph: [number, number, number, number];
  /** Swaps which foot is in front in a side view. A walk that stops on the other foot sets this. */
  swap?: boolean;
  /** Side of the body we see while standing. */
  view: BodyView;
  mood: MoodSet;
  /** How strongly the person speaks at a frame, 0..1. */
  stress?: (frame: number) => number;
  /** Seated: height of the seat above the floor in rig units. Lying: height of the mattress. */
  seat?: number;
  lie?: boolean;
  rest: RestName;
};

/** Six resting poses of a standing or sitting person: chosen by person and feeling. */
export type { RestName } from "../shared";

export function makeCtx(
  design: CharacterDesign, speedRig: number, swap = false, view: BodyView = "quarter",
  mood: WalkMood = "normal", stress?: (frame: number) => number,
  extra: { seat?: number; lie?: boolean; rest?: RestName } = {},
): Ctx {
  const ph = [1, 2, 3, 4].map((n) => seeded(`${design.id}-phase-${n}`) * Math.PI * 2) as Ctx["ph"];
  return { d: derive(design.age), id: design.id, speedRig, ph, swap, view, mood: MOODS[mood], stress, seat: extra.seat, lie: extra.lie, rest: extra.rest ?? "relaxed" };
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
    ax: -17,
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
  return posture(f, ctx, vw, standCore(f, ctx, vw));
}

function standCore(f: number, ctx: Ctx, vw: { side: number; back: number }): Params {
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
    ...OFF,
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
    ...OFF,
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
    case "phone": return phoneParams(f, t, ctx);
    case "crossArms": return crossArmsParams(f, t, ctx);
    case "coverFace": return coverFaceParams(f, t, ctx);
    case "laugh": return laughParams(f, t, ctx);
    case "shrug": return shrugParams(f, t, ctx);
    // Stand-ins (docs/tasks/agent-1.md, round 8).
    case "handOver": return reachParams(f, t, ctx);
    case "handToMouth": return coverFaceParams(f, t, ctx);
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
  armsFront: number;
  rot: number;
};

/** Which side of the body each limb is on at the front view: index 0 (near) on the left of the picture. */
const LAT = [-1, 1] as const;
/** The arm joint sits this far below the top of the shirt, so the sleeve grows out of it smoothly. */
const SHOULDER_DROP = 46;

/** Joint positions in rig units: origin between the feet on the ground, y down, +x forward. */
export function solve(P: Params, d: Derived): Solved {
  const { p } = d;
  const pelvis = v(P.px, -P.hipH);
  // `lean` of the result is the whole angle of the torso: its own lean plus the turn of the whole body.
  const lean = P.lean + P.rot;
  const turnAll = (q: V): V => (P.rot === 0 ? q : add(pelvis, rot(sub(q, pelvis), P.rot)));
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
    const hip = v(pelvis.x + lat * p.hipHalf * cP, pelvis.y - lat * p.hipHalf * cP * Math.sin(P.tilt * RAD));
    const ankleY = -(p.ankle + P.foot[i].lift);
    const leg = ik2(hip, v(P.foot[i].x, ankleY), p.thigh, p.shin, v(lerp(lat * 0.3, 1, P.side), 0));
    let knee = leg.mid;
    let ankle = leg.end;
    if (P.sit > 0) {
      // Seated: the thigh points forward (towards or away from the viewer in a front view, so it is foreshortened),
      // the knee up, the shin down. Solved in the plane of the leg, then drawn with the turn of the pelvis.
      const sP = Math.sin(yawPelvis * RAD);
      const D = P.sitD[i];
      const l2 = ik2(v(0, hip.y), v(D, ankleY), p.thigh, p.shin, v(0.25, -1));
      const kneeS = v(hip.x + l2.mid.x * sP + lat * cP * 7, l2.mid.y);
      const ankS = v(P.foot[i].x, l2.end.y);
      knee = v(lerp(knee.x, kneeS.x, P.sit), lerp(knee.y, kneeS.y, P.sit));
      ankle = v(lerp(ankle.x, ankS.x, P.sit), lerp(ankle.y, ankS.y, P.sit));
    }
    hips.push(turnAll(hip)); knees.push(turnAll(knee)); ankles.push(turnAll(ankle));

    const sh0 = torsoPt(lat * (p.shoulderHalf * 0.8 - 4) * cC + 6 * sinY, -(p.torsoLen - SHOULDER_DROP));
    const sh = v(sh0.x, sh0.y - 20 * P.sh);
    const a = P.arm[i];
    const target = add(sh, v(sa * a.tx * d.armReach - lat * cC * (a.ax ?? 0), a.ty * d.armReach));
    const outX = (a.out ?? 0) * (lat * cC * 0.7 - sinY * 0.6);
    const near = 1 - (a.fs ?? 0);
    const arm = ik2(sh, target, p.upper * near, p.fore * near, v(a.bias * 0.5 * (0.25 + 0.75 * sinY) + outX, 1));
    const dir = sub(arm.end, arm.mid);
    shoulders.push(sh); elbows.push(arm.mid); wrists.push(arm.end);
    handAngle.push(Math.atan2(-dir.x, dir.y) / RAD + a.wrist * Math.max(0.3, sinY));
  }
  // In a side view the neck leans forward: the head sits ahead of the shoulders.
  const pivot = add(torsoPt(16 * sinY, -(p.torsoLen + d.neckRise)), v(P.hx, P.hy));
  return {
    side: P.side, yaw, yawPelvis, yawChest, pelvis, lean, torsoSx, torsoSy,
    hips: hips as [V, V], knees: knees as [V, V], ankles: ankles as [V, V],
    footAngle: [P.foot[0].angle + P.rot, P.foot[1].angle + P.rot],
    shoulders: shoulders as [V, V], elbows: elbows as [V, V], wrists: wrists as [V, V],
    handAngle: handAngle as [number, number],
    hands: [P.arm[0].hand, P.arm[1].hand],
    pivot, headAngle: P.roll + 0.45 * lean, breath: P.breath, armsFront: P.armsFront, rot: P.rot,
  };
}


// ---------- resting posture ----------
// Standing is never straight: the weight is on one leg, hips and shoulders tilt against each other, the
// arms are unequal. Six poses, chosen by person and feeling (`rest` of an action key).

type RestSpec = { w: number; stance: number; lean: number; hy: number; hx: number; roll: number; slump: number; sh: number };
export const REST: Record<RestName, RestSpec> = {
  relaxed: { w: 0.8, stance: 1, lean: 0, hy: 0, hx: 0, roll: 1.5, slump: 0, sh: 0 },
  proud: { w: 0.25, stance: 1.4, lean: -2.5, hy: -6, hx: -3, roll: -1, slump: 0, sh: 0 },
  shy: { w: 0.6, stance: 0.5, lean: 3.5, hy: 5, hx: 9, roll: 5.5, slump: 2, sh: 0.25 },
  sad: { w: 0.15, stance: 0.85, lean: 5.5, hy: 9, hx: 15, roll: 3.5, slump: 3, sh: 0 },
  tense: { w: 0.05, stance: 1.1, lean: 1.2, hy: -2, hx: 3, roll: 0, slump: 0, sh: 0.45 },
  tired: { w: 0.95, stance: 0.9, lean: 4, hy: 7, hx: 10, roll: 4.5, slump: 6, sh: 0 },
  // Stand-in, same as `relaxed`: one hand in the pocket is a round 6 task.
  pocket: { w: 0.8, stance: 1, lean: 0, hy: 0, hx: 0, roll: 1.5, slump: 0, sh: 0 },
};
export const REST_NAMES = Object.keys(REST) as RestName[];

const hand = (h: HandName, roll?: number): HandP => (roll === undefined ? HANDS[h] : { ...HANDS[h], roll });

function restArmsFeeling(f: number, ctx: Ctx, b: Params, k: number, seated: boolean): [ArmP, ArmP] {
  const free = (1 - k) as 0 | 1; // the arm on the side of the free leg is the busy one
  const arms: [ArmP, ArmP] = [b.arm[0], b.arm[1]];
  const br = Math.sin((f / 210) * TAU + ctx.ph[2]);
  if (seated) {
    const lap = (i: 0 | 1, extra: Partial<ArmP> = {}): ArmP => ({ tx: 0.38 + (i ? 0.02 : 0), ty: 0.56 + 0.006 * br, bias: 0.5, wrist: 4, ax: 20, out: 0.15, hand: hand("relaxed", 60), ...extra });
    switch (ctx.rest) {
      case "proud": arms[0] = lap(0, { tx: 0.34, out: 0.9, ax: -10 }); arms[1] = lap(1, { tx: 0.34, out: 0.9, ax: -10 }); break;
      case "shy": arms[0] = lap(0, { tx: 0.3, ax: 60, hand: hand("soft", 100) }); arms[1] = lap(1, { tx: 0.3, ax: 58, hand: hand("soft", 100) }); break;
      case "sad": arms[0] = lap(0, { tx: 0.28, ty: 0.62, ax: 42 }); arms[1] = lap(1, { tx: 0.3, ty: 0.64, ax: 40 }); break;
      case "tense": arms[0] = lap(0, { hand: hand("fist", 80), ty: 0.5 }); arms[1] = lap(1, { hand: hand("fist", 80), ty: 0.52 }); break;
      case "tired": arms[0] = lap(0, { tx: 0.3, ty: 0.64 }); arms[1] = lap(1, { tx: 0.42, ty: 0.7, hand: hand("loose", 60) }); break;
      default: arms[free] = lap(free); arms[k as 0 | 1] = lap(k as 0 | 1, { tx: 0.44, ty: 0.6 });
    }
    return arms;
  }
  switch (ctx.rest) {
    case "proud": {
      const hip = (i: 0 | 1): ArmP => ({ tx: 0.0, ty: 0.6, bias: 0.4, wrist: 8, ax: -14, out: 1, hand: hand("soft", 20) });
      arms[free] = hip(free);
      arms[k as 0 | 1] = { ...hip(k as 0 | 1), tx: 0.08, ty: 0.7, ax: -6, out: 0.7, hand: hand("fist", 85) };
      break;
    }
    case "shy": {
      const cl = (dx: number): ArmP => ({ tx: 0.26, ty: 0.76 + dx, bias: 0.3, wrist: 6, ax: 58, out: 0.1, hand: hand("soft", 110) });
      arms[0] = cl(0); arms[1] = cl(0.02);
      break;
    }
    case "sad": {
      // one arm hugs the body, the other hangs heavy
      arms[free] = { tx: 0.22, ty: 0.52, bias: 0.5, wrist: 10, ax: 92, out: -0.2, hand: hand("soft", 100) };
      arms[k as 0 | 1] = { ...b.arm[k], tx: 0.04, ty: 0.975, hand: hand("loose", 80) };
      break;
    }
    case "tense": {
      for (const i of [0, 1] as const) arms[i] = { tx: 0.06, ty: 0.93, bias: 0.3, wrist: -4, out: 0.5, hand: hand("fist", 84) };
      break;
    }
    case "pocket": {
      // hands in the front pockets: elbows a little out and back, wrists at the pocket edge
      arms[free] = { tx: 0.06, ty: 0.66, bias: 0.4, wrist: 8, ax: -20, out: 1, hand: hand("fist", 72) };
      arms[k as 0 | 1] = { tx: 0.05, ty: 0.68, bias: 0.4, wrist: 8, ax: -20, out: 0.9, hand: hand("fist", 72) };
      break;
    }
    case "tired": {
      arms[free] = { ...b.arm[free], tx: 0.12, ty: 0.975, hand: hand("loose", 78) };
      arms[k as 0 | 1] = { tx: 0.08, ty: 0.98, bias: 0.4, wrist: 0, hand: hand("loose", 84) };
      break;
    }
    default: {
      // both hands hang, the one of the free leg a little bent; never a hand on the hip (that is `proud`)
      arms[free] = { ...b.arm[free], tx: 0.12, ty: 0.95, ax: -17, out: 0.35 };
      arms[k as 0 | 1] = { ...b.arm[k], tx: 0.1, ty: 0.96, ax: -19 };
    }
  }
  return arms;
}

// ---------- calm resting hands: five positions, a different order for every person ----------
// Arms down, one hand on the other arm, a hand in the pocket (standing); hands in the lap, a hand on the table, one
// hand on the other arm (sitting). Each person has their own start and order, and changes slowly, with a long blend.
type Calm = "down" | "pocket" | "onArm" | "lap" | "thighs" | "table";
const CALM_STAND: Calm[] = ["down", "onArm", "pocket"];
const CALM_SEAT: Calm[] = ["lap", "onArm", "thighs"];

function calmArms(name: Calm, f: number, ctx: Ctx, b: Params, k: number, seated: boolean): { arms: [ArmP, ArmP]; front: number } {
  const base = restArmsFeeling(f, ctx, b, k, seated);
  const br = Math.sin((f / 210) * TAU + ctx.ph[2]);
  const flip = seeded(`${ctx.id}-hand-side`) < 0.5 ? 0 : 1; // which arm does the busy thing
  const busy = flip as 0 | 1;
  const other = (1 - flip) as 0 | 1;
  const arms: [ArmP, ArmP] = [base[0], base[1]];
  switch (name) {
    case "pocket":
      // the near hand goes into the front pocket, the other hangs
      arms[0] = { tx: 0.06, ty: 0.66, bias: 0.4, wrist: 8, ax: -20, out: 1, hand: hand("fist", 72) };
      return { arms, front: 0 };
    case "onArm":
      if (seated) {
        // one hand rests on the forearm of the other, in the lap
        arms[1] = { tx: 0.4, ty: 0.58 + 0.006 * br, bias: 0.5, wrist: 4, ax: 8, out: 0.2, hand: hand("loose", 70) };
        arms[0] = { tx: 0.36, ty: 0.5, bias: 0.5, wrist: 10, ax: 48, out: 0.1, hand: hand("soft", 105) };
        return { arms, front: 0 };
      }
      // the near hand holds the other arm above the elbow; the other arm hangs a little forward
      arms[1] = { tx: 0.1, ty: 0.9, bias: 0.4, wrist: 2, ax: -4, out: 0.2, hand: hand("loose", 82) };
      arms[0] = { tx: 0.14, ty: 0.5, bias: 0.4, wrist: 8, ax: 128, out: 0.2, hand: hand("soft", 110) };
      return { arms, front: 0 };
    case "table":
      // a hand lies flat on the table, the other stays in the lap
      arms[busy] = { tx: 0.62, ty: 0.56 + 0.004 * br, bias: 0.5, wrist: 0, ax: -4, out: 0.1, hand: hand("flat", 30) };
      arms[other] = { tx: 0.38, ty: 0.58, bias: 0.5, wrist: 4, ax: 6, out: 0.15, hand: hand("relaxed", 60) };
      return { arms, front: 0 };
    case "thighs":
      arms[0] = { tx: 0.46, ty: 0.84, bias: 0.5, wrist: 2, ax: -6, out: 0.3, hand: hand("loose", 60) };
      arms[1] = { tx: 0.5, ty: 0.86, bias: 0.5, wrist: 2, ax: -6, out: 0.3, hand: hand("relaxed", 70) };
      return { arms, front: 0 };
    default:
      return { arms: base, front: 0 };
  }
}

/** Calm rest of a person at frame `f`: `down`/`lap` is the base pose. Only the neutral feeling `relaxed` changes. */
function restArms(f: number, ctx: Ctx, b: Params, k: number, seated: boolean): { arms: [ArmP, ArmP]; front: number } {
  // Seated, the rest `pocket` means: a hand lies on the table (RestName has no "table" yet; asked of the manager).
  if (seated && ctx.rest === "pocket") return calmArms("table", f, ctx, b, k, true);
  if (ctx.rest !== "relaxed") return { arms: restArmsFeeling(f, ctx, b, k, seated), front: 0 };
  const list = seated ? CALM_SEAT : CALM_STAND;
  const P = 330 + Math.floor(seeded(`${ctx.id}-calm-p`) * 5) * 40;
  const off = seeded(`${ctx.id}-calm-o`) * P;
  const t = f + off;
  const slot = Math.floor(t / P);
  const ph = t - slot * P;
  const step = list.length > 2 ? 1 + Math.floor(seeded(`${ctx.id}-calm-s`) * (list.length - 1)) : 1;
  const s0 = Math.floor(seeded(`${ctx.id}-calm-0`) * list.length);
  const at = (n: number) => list[(((s0 + n * step) % list.length) + list.length) % list.length];
  const A = calmArms(at(slot), f, ctx, b, k, seated);
  const w = smooth((ph - (P - 50)) / 50);
  if (w <= 0) return A;
  const B = calmArms(at(slot + 1), f, ctx, b, k, seated);
  return { arms: [blend(A.arms[0], B.arms[0], w), blend(A.arms[1], B.arms[1], w)], front: lerp(A.front, B.front, w) };
}

function posture(f: number, ctx: Ctx, vw: { side: number; back: number }, b: Params): Params {
  const { d } = ctx;
  const p = d.p;
  const sp = REST[ctx.rest];
  const yaw = yawOf(vw.side, vw.back) * RAD;
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  const k = seeded(`${ctx.id}-load`) < 0.5 ? 0 : 1; // the leg that carries the weight
  const lat = LAT[k];
  const br = b.breath;
  if (ctx.lie) {
    // On the back: the pelvis sinks into the mattress, the legs lie almost straight (the near knee a little up, as a sleeper's does)
    // and the shoulders lie on the pillow. The blanket (prop `blanket`) is drawn over legs and belly. The chest rises 1 px with `breath`.
    const seat = ctx.seat ?? 120;
    const hipH = seat - 16; // for a person at the floor line of the set: the back is 1 to 2 px under the blanket line
    const sleep = 0.5 + 0.5 * br;
    return {
      ...b, rot: -90, hipH, px: 0, lean: 0, roll: -30 + 2 * br, hx: 0, hy: 2 * br + 2, twist: 0, tilt: 0,
      foot: [0, 1].map((i) => ({ x: LAT[i] * p.hipHalf * c * 0.5, lift: hipH - d.hipStand + (i ? 3 : 11), angle: (i ? 12 : 16) })) as Params["foot"],
      arm: [
        // both arms lie along the body, under the blanket
        { tx: 0.9, ty: 0.08 + 0.01 * sleep, bias: 0.3, wrist: 0, hand: hand("relaxed", 60) },
        { tx: 0.78, ty: 0.24 + 0.01 * sleep, bias: 0.3, wrist: 0, ax: 0, hand: hand("soft", 90) },
      ],
    };
  }
  if (ctx.seat !== undefined) {
    const D: [number, number] = [198 + 4 * Math.sin(f / 300 + ctx.ph[0]), 214];
    const hipH = ctx.seat + 40 - sp.slump * 0.4;
    const px = -0.5 * (D[0] + D[1]) * s;
    return {
      ...b, px, hipH, sit: 1, sitD: D, tilt: 0,
      lean: b.lean + sp.lean * 0.8 + 1.5, hx: b.hx + sp.hx * 0.7, hy: b.hy + sp.hy * 0.6, roll: b.roll + sp.roll * (-lat), sh: sp.sh,
      foot: [0, 1].map((i) => ({ x: px + LAT[i] * p.hipHalf * c * 1.14 + D[i] * s, lift: 0, angle: (i ? 5 : -5) * c })) as Params["foot"],
      arm: restArms(f, ctx, b, k, true).arms,
    };
  }
  const w = sp.w;
  const px = b.px + lat * 15 * w * c;
  const spread = (sp.stance - 1) * 30 + 16 * vw.back; // seen from behind the legs stood too close together
  const foot = [0, 1].map((i) => {
    const isFree = i !== k;
    const stagger = b.foot[i].x - LAT[i] * p.footHalf * 0.78 * c; // the near foot stands a little behind the far one
    const x = px + LAT[i] * c * (p.hipHalf * 0.84 + spread + (isFree ? 9 * w : 0)) + stagger
      + (isFree ? (i === 1 ? 1 : -1) * 24 * w * s : 0);
    return { x, lift: 0, angle: isFree ? LAT[i] * 7 * w * c : 0 };
  }) as Params["foot"];
  return {
    ...b, px, foot,
    hipH: b.hipH - 5 * w - sp.slump,
    tilt: lat * 4.4 * w * c,
    lean: b.lean + sp.lean + lat * 3 * w * c,
    hy: b.hy + sp.hy, hx: b.hx + sp.hx, roll: b.roll - lat * sp.roll, sh: sp.sh,
    arm: restArms(f, ctx, b, k, false).arms,
    armsFront: ctx.rest === "shy" || (ctx.rest === "sad") ? 1 : restArms(f, ctx, b, k, false).front,
  };
}

// ---------- acting ----------
// Each action: anticipation (a small move the other way), a strong pose, a hold, a settle.

const env = (t: number, delay: number, rise: number) => sineInOut((t - delay) / rise);
const antic = (t: number, delay: number) => Math.exp(-(((t - (delay - 6)) / 5) ** 2));
const over = (t: number, delay: number, rise: number) => Math.exp(-(((t - (delay + rise + 5)) / 8) ** 2));

/** Arm goal blended from the rest arm. */
const toward = (rest: ArmP, goal: ArmP, e: number): ArmP => blend({ ax: 0, out: 0, fs: 0, ...rest }, { ax: 0, out: 0, fs: 0, ...goal }, clamp(e, 0, 1));

/** Phone: pick it up (the hand rises to the ear), listen with the head tilted, then lean over it to whisper. */
export function phoneParams(f: number, t: number, ctx: Ctx): Params {
  const b = standParams(f, ctx);
  const pick = env(t, 10, 30);
  const s = VIEW_PARAMS[ctx.view].side;
  const whisper = env(t, 120, 26);
  const a = antic(t, 10) * (1 - pick);
  // The wrist is at the jaw and the phone reaches up to the ear; the elbow hangs in front of the chest, below the shoulder.
  const ear: ArmP = { tx: 0.36 - 0.22 * s, ty: -0.24, bias: 1.6, wrist: 26, ax: -14, out: 0, fs: 0.26 - 0.16 * s, hand: HANDS.phone };
    return {
    ...b,
    lean: b.lean - 1.2 * a + 1.5 * pick + 4 * whisper,
    roll: b.roll + 5.5 * pick * (1 - 0.3 * whisper) - 2 * a,
    hy: b.hy + 2 * pick + 5 * whisper, hx: b.hx + 3 * whisper,
    sh: b.sh + 0.15 * pick,
    arm: [toward(b.arm[0], ear, pick + 0.04 * over(t, 10, 30)), b.arm[1]],
    armsFront: 0,
  };
}

/** Arms crossed over the chest: a closed, stubborn pose. The hands tuck under the upper arms. */
export function crossArmsParams(f: number, t: number, ctx: Ctx): Params {
  const b = standParams(f, ctx);
  const e = env(t, 8, 26);
  const a = antic(t, 8) * (1 - e);
  const g0: ArmP = { tx: 0.2, ty: 0.4, bias: 0.4, wrist: 6, ax: 116, out: -0.4, hand: hand("soft", 100) };
  const g1: ArmP = { tx: 0.26, ty: 0.36, bias: 0.4, wrist: 6, ax: 122, out: -0.4, hand: hand("soft", 100) };
  return {
    ...b,
    lean: b.lean - 1.5 * a - 1.8 * e + 0.5 * over(t, 8, 26), hy: b.hy - 2 * e, roll: b.roll + 2.5 * e, px: b.px + 3 * e,
    sh: b.sh + 0.1 * e,
    arm: [toward(b.arm[0], g0, e + 0.03 * over(t, 8, 26)), toward(b.arm[1], g1, e)],
    armsFront: e,
  };
}

/** Both hands on the face; the head sinks, the shoulders shake a little (crying) or stay still (shame). */
export function coverFaceParams(f: number, t: number, ctx: Ctx): Params {
  const b = standParams(f, ctx);
  const e = env(t, 6, 46);
  const a = antic(t, 6) * (1 - e);
  const shake = e * Math.sin((t / 60) * TAU * 3.2) * clamp((t - 40) / 30, 0, 1);
  const g = (i: 0 | 1): ArmP => ({ tx: 0.22, ty: -0.36, bias: 0.4, wrist: i ? 8 : -8, ax: 50 + 4 * i, out: 0.8, hand: hand("cover", 165) });
  return {
    ...b,
    lean: b.lean + 6 * e - 3 * a, hy: b.hy + 10 * e + 1.2 * shake, hx: b.hx + 7 * e, roll: b.roll + 3 * e,
    hipH: b.hipH - 3 * e, sh: b.sh + 0.3 * e + 0.06 * shake,
    breath: b.breath + 1.2 * shake,
    arm: [toward(b.arm[0], g(0), e + 0.04 * over(t, 6, 46)), toward(b.arm[1], g(1), e)],
    armsFront: e,
  };
}

/** Laugh: a breath in (head back), then shoulders shake, the body bends forward, one hand holds the belly. */
export function laughParams(f: number, t: number, ctx: Ctx): Params {
  const b = standParams(f, ctx);
  const e = env(t, 10, 18);
  const a = antic(t, 10) * (1 - e);
  const calm = 1 - 0.35 * sineInOut((t - 150) / 60);
  const osc = Math.sin((t / 60) * TAU * 6.4) * e * calm;
  const osc2 = Math.sin((t / 60) * TAU * 6.4 - 0.9) * e * calm;
  const belly: ArmP = { tx: 0.16, ty: 0.64, bias: 0.4, wrist: 8, ax: 46, out: 0.15, hand: hand("soft", 110) };
  const other: ArmP = { tx: 0.18, ty: 0.66, bias: 0.4, wrist: -6, ax: 52, out: 0.3, hand: hand("soft", 110) };
  return {
    ...b,
    lean: b.lean - 4 * a + 17 * e * calm + 1.6 * osc, hy: b.hy + 5 * e + 2.8 * osc2, hx: b.hx + 8 * e,
    roll: b.roll - 4 * e + 1.2 * osc, hipH: b.hipH - 4 * e - 1.6 * Math.abs(osc2),
    breath: b.breath + 1.6 * osc, sh: b.sh + 0.2 * e + 0.12 * osc,
    arm: [toward(b.arm[0], belly, e), toward(b.arm[1], { ...other, ty: other.ty + 0.02 * osc2 }, e * 0.9)],
    armsFront: 0,
  };
}

/** Shrug: a quick drop of the head, shoulders up, elbows out, palms up; hold; let go. */
export function shrugParams(f: number, t: number, ctx: Ctx): Params {
  const b = standParams(f, ctx);
  const up = env(t, 8, 12) * (1 - env(t, 66, 24));
  const a = antic(t, 8) * (1 - env(t, 8, 12));
  const drop = over(t, 66, 24);
  const g = (i: 0 | 1): ArmP => ({ tx: 0.2, ty: 0.5, bias: 0.4, wrist: i ? -22 : -26, ax: -46, out: 1, hand: hand("open", 165 - 6 * i) });
  return {
    ...b,
    lean: b.lean - 1.2 * up + 1 * a, hy: b.hy + 8 * up + 3 * a - 2 * drop, roll: b.roll + 6 * up, hx: b.hx - 1.5 * up,
    sh: b.sh + up * 1 - 0.25 * drop, hipH: b.hipH - 1.5 * up,
    arm: [toward(b.arm[0], g(0), up), toward(b.arm[1], g(1), up * 0.96)],
    armsFront: 0,
  };
}
