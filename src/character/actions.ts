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
import type { Action, ActionKey, BodyView, CharacterDesign } from "../shared";
import { BLEND_FRAMES, MID_STANCE, START_PHASE, footState, gaitFor, walkUnits } from "./gait";
import type { Gait } from "./gait";
import { blend, clamp, lerp, smooth } from "./math";
import { MOODS } from "./moods";
import type { WalkMood } from "./moods";
import { VIEW_PARAMS, makeCtx, paramsFor, solve, standAt, walkParams } from "./pose";
import type { Ctx, Params, RestName } from "./pose";
import { RIG_HEIGHT, derive } from "./proportions";

/** Frames of a turn round, and the frame in it where the character is mirrored. */
export const TURN_FRAMES = 52;
const TURN_FLIP = 28;
/** Cross-fade lengths in frames. */
const BLEND_IDLE = 16;
const BLEND_AFTER_WALK = 24;
const BLEND_TURN = 18;
export const BLEND_INTO_WALK = 22;

type Dir = 1 | -1;
type Anchor = { foot: 0 | 1; ref: number };

type Stop = { t: number; phiE: number; phiC: number; delta: number; N: number };
type Common = { t0: number; blendIn: number; ctx: Ctx; xBase: number; anchor?: Anchor };
type IdleSeg = Common & { kind: "idle"; action: Exclude<Action, "walk">; dir: Dir; view: BodyView; from?: "stand" | "sit" | "lie" };
type TurnSeg = Common & { kind: "turn"; dirFrom: Dir; dirTo: Dir; viewFrom: BodyView; viewTo: BodyView };
type WalkSeg = Common & {
  kind: "walk"; dir: Dir; gait: Gait; stop?: Stop;
  /** Set when the walk has ended: where it stopped and which foot stands. */
  end?: { x: number; anchor: Anchor; swap: boolean };
};
type Seg = IdleSeg | TurnSeg | WalkSeg;

/** Same as `ActionKey` (kept for older code). */
export type ActionKeyX = ActionKey;

export type PerformanceOptions = {
  /** View of the body while standing when a key has none. Default "quarter". */
  view?: BodyView;
  /** Mood of walks when a key has none. */
  mood?: WalkMood;
  /** Resting pose when a key has none. Default "relaxed". */
  rest?: RestName;
  /** Voice strength 0..1 per frame: talk follows it. */
  stress?: (frame: number) => number;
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

function turnParams(f: number, t: number, ctx: Ctx, from: BodyView, to: BodyView): Params {
  // Through the front: the body goes from its first view to the front view (the flip happens there, where
  // both halves are the same), then on to the new view. Feet shuffle and the weight shifts on the way.
  const A = VIEW_PARAMS[from];
  const B = VIEW_PARAMS[to];
  const e1 = smooth(t / TURN_FLIP);
  const e2 = smooth((t - TURN_FLIP) / (TURN_FRAMES - TURN_FLIP));
  const side = t < TURN_FLIP ? lerp(A.side, 0, e1) : lerp(0, B.side, e2);
  const back = t < TURN_FLIP ? lerp(A.back, 0, e1) : lerp(0, B.back, e2);
  const base = standAt(f, ctx, { side, back });
  const rest = { ...base.arm[0], tx: 0.1, ty: 0.965, wrist: 0 };
  const lobe = Math.sin(Math.PI * clamp(t / TURN_FRAMES, 0, 1));
  const step = (at: number) => Math.exp(-(((t - at) / 5.5) ** 2));
  const flipArms = smooth((t - 4) / 10) * (1 - smooth((t - (TURN_FRAMES - 10)) / 10));
  return {
    ...base,
    px: 6 * lobe * (t < TURN_FLIP ? 1 : -1),
    hipH: ctx.d.hipStand - 4 * lobe,
    // An elder's stoop would point the other way after the mirror: stand straight at that moment.
    lean: ctx.d.p.lean0 * (1 - Math.exp(-(((t - TURN_FLIP) / 9) ** 2))) + 1.2 * Math.sin(Math.PI * smooth(t / 12)) * (1 - e1),
    roll: 0,
    hx: 0,
    hy: base.hy + 6 * lobe,
    arm: [blend(base.arm[0], rest, flipArms), blend(base.arm[1], { ...rest }, flipArms)],
    foot: [
      { x: base.foot[0].x, lift: 15 * step(14), angle: 0 },
      { x: base.foot[1].x, lift: 15 * step(40), angle: 0 },
    ],
  };
}

export type Timeline = {
  at: (frame: number) => PerformanceFrame;
  segments: readonly Seg[];
};

export function buildTimeline(design: CharacterDesign, keys: ActionKeyX[], o: PerformanceOptions): Timeline {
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
      case "turn": return turnParams(f, f - s.t0, s.ctx, s.viewFrom, s.viewTo);
      default: {
        const P = paramsFor(s.action, f, f - s.t0, s.ctx);
        const t = f - s.t0;
        const bump = (at: number, w: number) => Math.exp(-(((t - at) / w) ** 2));
        // Sitting down: lean forward first, land, settle. Standing up: lean forward, then rise. Sitting up in bed: rock back.
        if (s.from === "stand" && s.ctx.seat !== undefined && !s.ctx.lie) return { ...P, lean: P.lean + 11 * bump(14, 9) * (1 - 0) * 1 + 0 * t, hipH: P.hipH - 5 * bump(36, 6), hy: P.hy + 4 * bump(30, 8) };
        if (s.from === "sit" && s.ctx.seat === undefined) return { ...P, lean: P.lean + 13 * bump(8, 8) };
        if (s.from === "lie" && !s.ctx.lie) return { ...P, lean: P.lean - 5 * bump(22, 8), hy: P.hy + 5 * bump(20, 7) };
        return P;
      }
    }
  };
  const poseOf = (i: number, f: number): Params => {
    const s = segs[i];
    const t = f - s.t0;
    if (i === 0 || t >= s.blendIn) return ownPose(s, f);
    const before = poseOf(i - 1, f);
    return t <= 0 ? before : blend(before, ownPose(s, f), smooth(t / s.blendIn));
  };
  const endView = (sg: Seg): BodyView => (sg.kind === "idle" ? sg.view : sg.kind === "turn" ? sg.viewTo : "side");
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
  let curRest: RestName | undefined = o.rest;
  const state = (sg: Seg): "stand" | "sit" | "lie" => (sg.ctx.lie ? "lie" : sg.ctx.seat !== undefined ? "sit" : "stand");
  const first: IdleSeg = {
    kind: "idle", action: o.before && o.before.action !== "walk" ? o.before.action : "stand",
    t0: o.before ? o.before.start : -100000, blendIn: 0, xBase: o.x, dir,
    view: o.view ?? "quarter", ctx: makeCtx(design, 0, false, o.view ?? "quarter", o.mood, o.stress, { rest: o.rest }),
  };
  segs.push(first);

  const sorted = keys.map((k, n) => ({ k, n })).sort((a, b) => a.k.frame - b.k.frame || a.n - b.n).map((e) => e.k);
  for (const key of sorted) {
    const lastIdx = segs.length - 1;
    curRest = key.rest ?? curRest;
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
        kind: "turn", t0: t, blendIn: afterWalk ? BLEND_AFTER_WALK : BLEND_TURN,
        ctx: makeCtx(design, 0, swap, "front", "normal", o.stress),
        xBase, anchor, dirFrom: dir, dirTo: want, viewFrom: endView(last), viewTo: key.action === "walk" ? "side" : key.view ?? o.view ?? "quarter",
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
      const mood = key.mood ?? o.mood ?? "normal";
      segs.push({
        kind: "walk", t0: t, blendIn: BLEND_INTO_WALK, ctx: makeCtx(design, speed / ssc, false, "side", mood, o.stress), xBase: curX, dir,
        gait: gaitFor(speed / ssc, d, MOODS[mood]),
      });
    } else {
      // Seated or lying: `sit` and `lie` say so; any key with a `seat` too; a seated person stays seated while talking, on the phone and so on.
      const before = state(segs[segs.length - 1]);
      const quiet = key.action === "stand" || key.action === "knock" || key.action === "reach";
      const lie = key.action === "lie";
      const seated = lie || key.action === "sit" || key.seat !== undefined || (before !== "stand" && !quiet);
      const prevSeat = segs[segs.length - 1].ctx.seat;
      const seatPx = key.seat !== undefined ? key.seat : seated ? prevSeat !== undefined ? prevSeat * ssc : (lie ? 130 : 230 * ssc) : undefined;
      const seat = seatPx === undefined ? undefined : seatPx / ssc;
      const now: "stand" | "sit" | "lie" = lie ? "lie" : seated ? "sit" : "stand";
      const changed = now !== before;
      const big = (a: string) => a === "phone" || a === "crossArms" || a === "coverFace" || a === "laugh" || a === "shrug";
      const prevAct = (segs[segs.length - 1] as IdleSeg).action;
      const blendIn = afterWalk ? BLEND_AFTER_WALK : !changed ? (big(key.action) || big(prevAct) ? 37 : BLEND_IDLE) : before === "lie" && now === "sit" ? 26 : now === "lie" || before === "lie" ? 56 : 46;
      segs.push({
        kind: "idle", action: key.action, t0: t, blendIn, from: changed ? before : undefined,
        view: key.view ?? o.view ?? "quarter", xBase, anchor, dir,
        ctx: makeCtx(design, 0, swap, key.view ?? o.view ?? "quarter", "normal", o.stress, { seat, lie, rest: curRest }),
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
      // The head leads: it is ahead of the body by about 6 frames, and it is the first to come back.
      const t = frame - s.t0;
      const tv = (v: BodyView, d: Dir) => d * (VIEW_PARAMS[v].back ? 4 : 2 * VIEW_PARAMS[v].side);
      const e = smooth((t - 1) / (TURN_FRAMES - 14));
      const weight = smooth(t / 6) * (1 - smooth((t - (TURN_FRAMES - 4)) / 6));
      out.headTurn = { value: lerp(tv(s.viewFrom, s.dirFrom), tv(s.viewTo, s.dirTo), e), weight };
    }
    return out;
  };
  return { at, segments: segs };
}

/**
 * Where the base of the neck is at `frame`, in stage px from the character's own (x, y): for a camera that must find
 * the face of a person who sits or lies. `down` is how much lower it is than when the person stands.
 */
export function neckAt(design: CharacterDesign, timeline: Timeline, frame: number, scale = 1): { x: number; y: number; down: number; low: boolean; lying: boolean } {
  const now = timeline.at(frame);
  const d = derive(design.age);
  const ssc = (BODY_HEIGHT[design.age] / RIG_HEIGHT) * scale;
  const { pivot } = solve(now.params, d);
  const standing = -(d.hipStand + d.p.torsoLen + d.neckRise);
  return { x: now.dir * ssc * pivot.x, y: ssc * pivot.y, down: ssc * (pivot.y - standing), low: now.params.sit > 0.5 || now.params.rot < -20, lying: now.params.rot < -45 };
}

/**
 * Where the character stands (stage x of the point between its feet) at `frame`, for a camera that
 * follows it. Same arguments as the `Character` props.
 */
export function actionsX(
  design: CharacterDesign,
  actions: ActionKeyX[],
  frame: number,
  opts: { x: number; view?: BodyView; mood?: WalkMood; facing?: "left" | "right"; scale?: number; speed?: number },
): number {
  return buildTimeline(design, actions, {
    x: opts.x, facing: opts.facing ?? "right", scale: opts.scale ?? 1, speed: opts.speed ?? 360, view: opts.view, mood: opts.mood,
  }).at(frame).x;
}
