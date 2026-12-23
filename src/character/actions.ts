// A whole performance: a list of actions in time. Pure functions of the frame number.
//
// The list is cut into segments (idle, walk, turn). The pose at a frame is the pose of the
// segment that is running, cross-faded over its first frames from the pose of the segment
// before it, *as that segment would still look at this frame* (the pose that was really on
// screen, not some other moment of it). So no hand, foot or hip jumps when the action changes.
//
// Walk: one cycle phase drives the feet and the travel. Because the stage position is
// stride length x phase, a planted foot stands still for any speed profile (start, stop).
// A walk that ends slows down to the next moment when the standing foot is under the hip and the
// other foot is passing; then the character settles into a standing pose with both feet planted.
import { BODY_HEIGHT } from "../shared";
import type { Action, ActionKey, CharacterDesign } from "../shared";
import { BLEND_FRAMES, MID_STANCE, START_PHASE, footState, gaitFor, walkUnits } from "./gait";
import type { Gait } from "./gait";
import { blend, clamp, lerp, smooth } from "./math";
import { makeCtx, paramsFor, standParams, walkParams } from "./pose";
import type { Ctx, Params } from "./pose";
import { RIG_HEIGHT, derive } from "./proportions";

/** Frames of a turn round, and the frame in it where the character is mirrored. */
export const TURN_FRAMES = 36;
const TURN_FLIP = 26;
/** Cross-fade lengths in frames. */
const BLEND_IDLE = 16;
const BLEND_AFTER_WALK = 24;
const BLEND_TURN = 18;
export const BLEND_INTO_WALK = 22;

type Dir = 1 | -1;
type Anchor = { foot: 0 | 1; ref: number };

type Stop = { t: number; phiE: number; phiC: number; delta: number; N: number };
type Common = { t0: number; blendIn: number; ctx: Ctx; xBase: number; anchor?: Anchor };
type IdleSeg = Common & { kind: "idle"; action: Exclude<Action, "walk">; dir: Dir };
type TurnSeg = Common & { kind: "turn"; dirFrom: Dir; dirTo: Dir };
type WalkSeg = Common & {
  kind: "walk"; dir: Dir; gait: Gait; stop?: Stop;
  /** Set when the walk has ended: where it stopped and which foot stands. */
  end?: { x: number; anchor: Anchor; swap: boolean };
};
type Seg = IdleSeg | TurnSeg | WalkSeg;

export type PerformanceOptions = {
  /** Stage x of the point between the feet at the start. */
  x: number;
  facing: "left" | "right";
  /** Stage scale (the `scale` prop). */
  scale: number;
  /** Walking speed in stage px per second when a key has none. */
  speed: number;
  /** Old single-action props: the action before the first key, and when it started. */
  before?: { action: Action; start: number };
};

export type PerformanceFrame = {
  params: Params;
  /** Stage x of the point between the feet (the body centre). */
  x: number;
  dir: Dir;
  /** Head turn to use (viewer sense) with a weight 0..1, while turning round. */
  headTurn?: { value: number; weight: number };
  /** Cycle phase of the near foot while walking (one stride per 1.0). */
  phase?: number;
  walking: boolean;
};

const dirOf = (f: "left" | "right") => (f === "left" ? -1 : 1) as Dir;

function turnParams(f: number, t: number, ctx: Ctx): Params {
  // A calm, symmetric pose, so mirroring the character in the middle of the turn does not show.
  const base = standParams(f, ctx);
  const rest = { ...base.arm[0], tx: 0.1, ty: 0.965, wrist: 0 };
  const lobe = t < TURN_FLIP
    ? Math.sin(Math.PI * clamp(t / TURN_FLIP, 0, 1))
    : Math.sin(Math.PI * clamp((t - TURN_FLIP) / (TURN_FRAMES - TURN_FLIP), 0, 1));
  return {
    ...base,
    side: 0.3 * lobe,
    px: 0,
    hipH: ctx.d.hipStand,
    // An elder's stoop would point the other way after the mirror: stand straight at that moment.
    lean: ctx.d.p.lean0 * (1 - Math.exp(-(((t - TURN_FLIP) / 9) ** 2))),
    roll: 0,
    hx: 0,
    arm: [rest, { ...rest }],
  };
}

export type Timeline = {
  at: (frame: number) => PerformanceFrame;
  segments: readonly Seg[];
};

export function buildTimeline(design: CharacterDesign, keys: ActionKey[], o: PerformanceOptions): Timeline {
  const d = derive(design.age);
  const ssc = (BODY_HEIGHT[design.age] / RIG_HEIGHT) * o.scale;
  const segs: Seg[] = [];

  // ---------- phase of a walk ----------
  const phiOf = (w: WalkSeg, f: number) => {
    const t = f - w.t0;
    const st = w.stop;
    if (!st || f <= st.t) return START_PHASE + walkUnits(t) / w.gait.T;
    const u = clamp((f - st.t) / st.N, 0, 1);
    return st.phiE + st.delta * (1 - (1 - u) * (1 - u));
  };

  /** Fixes where a walk stops: the next time the standing foot is under the hip. */
  const stopWalk = (w: WalkSeg, tStop: number) => {
    const te = Math.max(0, tStop - w.t0);
    const T = w.gait.T;
    const phiE = START_PHASE + walkUnits(te) / T;
    const rate = te >= BLEND_FRAMES ? 1 : smooth(te / BLEND_FRAMES);
    const rate0 = Math.max(rate, 0.5) / T;
    const phiC = MID_STANCE + 0.5 * Math.ceil((phiE + 0.25 - MID_STANCE) / 0.5);
    const delta = phiC - phiE;
    w.stop = { t: tStop, phiE, phiC, delta, N: (2 * delta) / rate0 };
    const q0 = ((phiC % 1) + 1) % 1;
    const foot: 0 | 1 = Math.abs(q0 - MID_STANCE) < 0.02 ? 0 : 1;
    const st = footState(phiC + 0.5 * foot, w.gait);
    w.end = {
      x: w.xBase + w.dir * ssc * w.gait.L * (phiC - START_PHASE),
      anchor: { foot, ref: st.x },
      swap: foot === 0,
    };
  };
  const walkEndFrame = (w: WalkSeg) => (w.stop ? w.stop.t + w.stop.N : Infinity);

  // ---------- pose and position of a segment ----------
  const ownPose = (s: Seg, f: number): Params => {
    switch (s.kind) {
      case "walk": return walkParams(f, phiOf(s, f), s.ctx);
      case "turn": return turnParams(f, f - s.t0, s.ctx);
      default: return paramsFor(s.action, f, f - s.t0, s.ctx);
    }
  };
  const poseOf = (i: number, f: number): Params => {
    const s = segs[i];
    const t = f - s.t0;
    if (i === 0 || t >= s.blendIn) return ownPose(s, f);
    const before = poseOf(i - 1, f);
    return t <= 0 ? before : blend(before, ownPose(s, f), smooth(t / s.blendIn));
  };
  const dirAt = (s: Seg, f: number): Dir =>
    s.kind === "turn" ? (f < s.t0 + TURN_FLIP ? s.dirFrom : s.dirTo) : s.dir;
  const xOf = (i: number, f: number): number => {
    const s = segs[i];
    if (s.kind === "walk") return s.xBase + s.dir * ssc * s.gait.L * (phiOf(s, f) - START_PHASE);
    if (!s.anchor) return s.xBase;
    // The standing foot keeps its place on the stage while the pose settles.
    const ax = poseOf(i, f).foot[s.anchor.foot].x;
    const dir = s.kind === "turn" ? s.dirFrom : s.dir;
    return s.xBase - dir * ssc * (ax - s.anchor.ref);
  };

  // ---------- cut the key list into segments ----------
  let dir = dirOf(o.facing);
  const first: IdleSeg = {
    kind: "idle", action: o.before && o.before.action !== "walk" ? o.before.action : "stand",
    t0: o.before ? o.before.start : -100000, blendIn: 0, ctx: makeCtx(design, 0), xBase: o.x, dir,
  };
  segs.push(first);

  const sorted = keys.map((k, n) => ({ k, n })).sort((a, b) => a.k.frame - b.k.frame || a.n - b.n).map((e) => e.k);
  for (const key of sorted) {
    const lastIdx = segs.length - 1;
    const last = segs[lastIdx];
    let t = key.frame;
    let xBase: number;
    let curX: number; // where the body centre is when the new segment starts
    let anchor: Anchor | undefined;
    let swap = last.ctx.swap ?? false;
    let afterWalk = false;
    if (last.kind === "walk") {
      stopWalk(last, Math.max(key.frame, last.t0));
      t = Math.max(t, walkEndFrame(last));
      xBase = last.end!.x; anchor = last.end!.anchor; swap = last.end!.swap; afterWalk = true;
      curX = xBase;
    } else {
      if (last.kind === "turn") t = Math.max(t, last.t0 + TURN_FRAMES);
      t = Math.max(t, last.t0);
      xBase = last.xBase; anchor = last.anchor;
      curX = xOf(lastIdx, t);
    }
    const want = key.facing ? dirOf(key.facing) : dir;
    if (want !== dir) {
      segs.push({
        kind: "turn", t0: t, blendIn: afterWalk ? BLEND_AFTER_WALK : BLEND_TURN, ctx: makeCtx(design, 0, swap),
        xBase, anchor, dirFrom: dir, dirTo: want,
      });
      t += TURN_FRAMES;
      // After the turn the shift of the standing foot is complete; it becomes the new base.
      xBase = xOf(segs.length - 1, t);
      curX = xBase;
      anchor = undefined;
      dir = want;
      afterWalk = false;
    }
    if (key.action === "walk") {
      const speed = key.speed ?? o.speed;
      segs.push({
        kind: "walk", t0: t, blendIn: BLEND_INTO_WALK, ctx: makeCtx(design, speed / ssc), xBase: curX, dir,
        gait: gaitFor(speed / ssc, d),
      });
    } else {
      segs.push({
        kind: "idle", action: key.action, t0: t, blendIn: afterWalk ? BLEND_AFTER_WALK : BLEND_IDLE,
        ctx: makeCtx(design, 0, swap), xBase, anchor, dir,
      });
    }
  }

  const at = (frame: number): PerformanceFrame => {
    let i = 0;
    for (let n = segs.length - 1; n > 0; n--) if (segs[n].t0 <= frame) { i = n; break; }
    const s = segs[i];
    const out: PerformanceFrame = { params: poseOf(i, frame), x: xOf(i, frame), dir: dirAt(s, frame), walking: false };
    if (s.kind === "walk") {
      out.phase = phiOf(s, frame);
      out.walking = frame < walkEndFrame(s);
    }
    if (s.kind === "turn") {
      const t = frame - s.t0;
      const e = smooth((t - 4) / (TURN_FRAMES - 8));
      const weight = smooth(t / 10) * (1 - smooth((t - (TURN_FRAMES - 10)) / 10));
      out.headTurn = { value: lerp(s.dirFrom, s.dirTo, e) * 0.6, weight };
    }
    return out;
  };
  return { at, segments: segs };
}

/**
 * Where the character stands (stage x of the point between its feet) at `frame`, for a camera that
 * follows it. Same arguments as the `Character` props.
 */
export function actionsX(
  design: CharacterDesign,
  actions: ActionKey[],
  frame: number,
  opts: { x: number; facing?: "left" | "right"; scale?: number; speed?: number },
): number {
  return buildTimeline(design, actions, {
    x: opts.x, facing: opts.facing ?? "right", scale: opts.scale ?? 1, speed: opts.speed ?? 360,
  }).at(frame).x;
}
