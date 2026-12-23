// Pose: from an action and a frame number to joint positions. Pure functions, no React.
import { seeded } from "../shared";
import type { Action, CharacterDesign } from "../shared";
import { footState, gaitFor, pelvisHeight } from "./gait";
import type { FootState } from "./gait";
import { RAD, add, blend, clamp, ik2, lerp, rot, sineInOut, smooth, sub, v } from "./math";
import type { V } from "./math";
import { derive } from "./proportions";
import type { Derived } from "./proportions";

// ---------- parameters ----------

/** A hand is four finger curls (0 straight, 1 curled), a thumb, and how far the fingers fan out. */
export type HandP = { c: [number, number, number, number]; thumb: number; tcurl: number; spread: number };
export type HandName = "relaxed" | "open" | "soft" | "loose" | "point" | "grip";

export const HANDS: Record<HandName, HandP> = {
  relaxed: { c: [0.2, 0.26, 0.32, 0.4], thumb: 0.2, tcurl: 0.3, spread: 0.12 },
  open: { c: [0.06, 0.03, 0.07, 0.14], thumb: 0.8, tcurl: 0.1, spread: 0.4 },
  soft: { c: [0.16, 0.2, 0.26, 0.34], thumb: 0.5, tcurl: 0.25, spread: 0.22 },
  loose: { c: [0.1, 0.12, 0.2, 0.3], thumb: 0.65, tcurl: 0.15, spread: 0.3 },
  point: { c: [0, 0.96, 0.97, 0.98], thumb: 0.45, tcurl: 0.85, spread: 0.08 },
  grip: { c: [0.8, 0.84, 0.86, 0.88], thumb: 0.55, tcurl: 0.9, spread: 0 },
};

/** Arm goal: hand position as a fraction of the arm length from the shoulder (x out, y down). */
export type ArmP = { tx: number; ty: number; bias: number; wrist: number; hand: HandP };
/** Foot goal: ankle x (body frame), lift above standing height, rotation in degrees. */
export type FootP = { x: number; lift: number; angle: number };

export type Params = {
  /** 0 = seen from the front, 1 = seen from the side. */
  side: number;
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
  /** Swaps which foot stands on which side. A walk that stops on the other foot sets this. */
  swap?: boolean;
};

export function makeCtx(design: CharacterDesign, speedRig: number, swap = false): Ctx {
  const ph = [1, 2, 3, 4].map((n) => seeded(`${design.id}-phase-${n}`) * Math.PI * 2) as Ctx["ph"];
  return { d: derive(design.age), id: design.id, speedRig, ph, swap };
}

const TAU = Math.PI * 2;
const wave = (f: number, period: number, ph: number) => Math.sin((f / period) * TAU + ph);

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

/** Standing: breathing, weight shift, a little head drift. Never exactly the same twice. */
export function standParams(f: number, ctx: Ctx): Params {
  const { d } = ctx;
  const sway = 7 * wave(f, 330, ctx.ph[0]) + 3 * wave(f, 137, ctx.ph[1]);
  const breath = wave(f, 210, ctx.ph[2]);
  return {
    side: 0,
    px: sway,
    hipH: d.hipStand - 2.2 * (sway / 7) ** 2,
    lean: d.p.lean0 - sway * 0.14 + 0.5 * wave(f, 190, ctx.ph[1]),
    breath,
    roll: 1.3 * wave(f, 260, ctx.ph[3]) + 0.6 * wave(f, 97, ctx.ph[0]),
    hx: 0.4 * sway + 2 * wave(f, 150, ctx.ph[2]),
    hy: 1.6 * breath + 1.2 * wave(f, 121, ctx.ph[3]),
    arm: [restArm(f, ctx, 0), restArm(f, ctx, 1)],
    foot: [
      { x: (ctx.swap ? -1 : 1) * d.p.footHalf, lift: 0, angle: 0 },
      { x: (ctx.swap ? 1 : -1) * d.p.footHalf, lift: 0, angle: 0 },
    ],
  };
}

// ---------- talk ----------

type Variant = { tx: number; ty: number; hand: HandName; wrist: number; both?: boolean };
// Calm explaining gestures. The hand stays within 60% of the arm length sideways from the shoulder,
// so it stays near the speaker's own body and never reaches a neighbour's face. No fists, no pointing.
const VARIANTS: Variant[] = [
  { tx: 0.3, ty: 0.52, hand: "open", wrist: -10 },
  { tx: 0.36, ty: 0.44, hand: "loose", wrist: -18 },
  { tx: 0.22, ty: 0.58, hand: "soft", wrist: -6, both: true },
  { tx: 0.28, ty: 0.52, hand: "open", wrist: -10, both: true },
  { tx: -0.2, ty: 0.3, hand: "soft", wrist: 4 },
];
/** Largest sideways reach of a talk gesture, as a fraction of the arm length. */
export const TALK_REACH = 0.6;
const SEGMENT = 190;

/** 0..1 envelope of one gesture: raise, hold, release, rest. */
const envelope = (s: number) =>
  s < 22 ? sineInOut(s / 22) : s < 96 ? 1 : s < 130 ? 1 - sineInOut((s - 96) / 34) : 0;
const bump = (s: number, at: number) => Math.exp(-(((s - at) / 6) ** 2));

export function talkParams(f: number, t: number, ctx: Ctx): Params {
  const base = standParams(f, ctx);
  const u = t - 12;
  const k = Math.floor(u / SEGMENT);
  const s = u - k * SEGMENT;
  const idle = seeded(`${ctx.id}-skip-${k}`) < 0.2;
  const variant = VARIANTS[Math.floor(seeded(`${ctx.id}-variant-${k}`) * VARIANTS.length)];
  const env = u < 0 || idle ? 0 : envelope(s);
  const beat = env > 0.99 ? bump(s, 42) + bump(s, 74) : 0;
  const arm = (i: 0 | 1, use: boolean): ArmP => {
    const rest = base.arm[i];
    if (!use) return rest;
    const k2 = i === 0 ? 1 : 0.8;
    return {
      tx: lerp(rest.tx, variant.tx, env),
      ty: lerp(rest.ty, variant.ty - 0.04 * beat * k2, env),
      bias: 0.4,
      wrist: lerp(rest.wrist, variant.wrist + 5 * beat, env),
      hand: blend(rest.hand, HANDS[variant.hand], smooth(env * 1.4)),
    };
  };
  const nod = bump(s, 42) + bump(s, 74);
  return {
    ...base,
    lean: base.lean + 0.6 * env + 1.1 * beat,
    hy: base.hy + 3.5 * beat * env,
    roll: base.roll + 2.2 * env * wave(f, 90, ctx.ph[3]) - 1.5 * nod * env,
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

// ---------- walk ----------

/** Cycle state of both feet at cycle phase `P` of the near foot. */
export function walkFeet(P: number, ctx: Ctx): { near: FootState; far: FootState } {
  const g = gaitFor(ctx.speedRig, ctx.d);
  return { near: footState(P, g), far: footState(P + 0.5, g) };
}

/** Walking pose at cycle phase `P` (a continuous number; one stride per 1.0). `f` is for idle details. */
export function walkParams(f: number, P: number, ctx: Ctx): Params {
  const { d } = ctx;
  const g = gaitFor(ctx.speedRig, d);
  const { near, far } = walkFeet(P, ctx);
  const base = standParams(f, ctx);
  const swing = clamp(16 + (g.L / d.legReach) * 12, 18, 28);
  const arm = (i: 0 | 1): ArmP => {
    const th = (i === 0 ? -1 : 1) * swing * Math.cos(P * TAU) * RAD;
    const r = 0.95 - 0.07 * Math.max(0, Math.sin(th));
    return { tx: r * Math.sin(th), ty: r * Math.cos(th), bias: -0.5, wrist: 0, hand: HANDS.relaxed };
  };
  const hipX = [0.15 * d.p.hipHalf, -0.15 * d.p.hipHalf];
  return {
    side: 1,
    px: 0,
    hipH: pelvisHeight([near, far], hipX, d),
    lean: d.p.lean0 + 2.5,
    breath: base.breath,
    roll: 1.2 * Math.sin(P * TAU * 2 + 1),
    hx: 0,
    hy: 1.2 * Math.cos(P * TAU * 4),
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
    case "knock": case "reach": // stand-ins by the manager until round 4 builds them
    case "point": return pointParams(f, ctx);
    case "hold": return holdParams(f, ctx);
    default: return standParams(f, ctx);
  }
}

// ---------- solving ----------

export type Solved = {
  side: number;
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

const SIGN = [1, -1] as const;
/** The arm joint sits this far below the top of the shirt, so the sleeve grows out of it smoothly. */
const SHOULDER_DROP = 30;

/** Joint positions in rig units: origin between the feet on the ground, y down, +x forward. */
export function solve(P: Params, d: Derived): Solved {
  const { p } = d;
  const pelvis = v(P.px, -P.hipH);
  const lean = P.lean;
  const torsoSx = lerp(1, 0.62, P.side) * (1 + 0.007 * P.breath);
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
    const sg = SIGN[i];
    const sa = lerp(sg, 1, P.side);
    const hip = v(pelvis.x + sg * p.hipHalf * (1 - 0.85 * P.side), pelvis.y);
    const leg = ik2(hip, v(P.foot[i].x, -(p.ankle + P.foot[i].lift)), p.thigh, p.shin, v(sa, 0));
    hips.push(hip); knees.push(leg.mid); ankles.push(leg.end);

    const sh = torsoPt(sg * (p.shoulderHalf - 12) * lerp(1, 0.2, P.side), -(p.torsoLen - SHOULDER_DROP));
    const a = P.arm[i];
    const target = add(sh, v(sa * a.tx * d.armReach, a.ty * d.armReach));
    const arm = ik2(sh, target, p.upper, p.fore, v(a.bias * sa * 0.5, 1));
    const dir = sub(arm.end, arm.mid);
    shoulders.push(sh); elbows.push(arm.mid); wrists.push(arm.end);
    handAngle.push(Math.atan2(-dir.x, dir.y) / RAD + a.wrist * sa);
  }
  const pivot = add(torsoPt(0, -(p.torsoLen + d.neckRise)), v(P.hx, P.hy));
  return {
    side: P.side, pelvis, lean, torsoSx, torsoSy,
    hips: hips as [V, V], knees: knees as [V, V], ankles: ankles as [V, V],
    footAngle: [P.foot[0].angle, P.foot[1].angle],
    shoulders: shoulders as [V, V], elbows: elbows as [V, V], wrists: wrists as [V, V],
    handAngle: handAngle as [number, number],
    hands: [P.arm[0].hand, P.arm[1].hand],
    pivot, headAngle: P.roll + 0.45 * lean, breath: P.breath,
  };
}

