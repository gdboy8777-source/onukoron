// Framing by name: the director says WHO and HOW CLOSE; this file finds the head, puts the eyes on the upper third,
// leaves room to look into, keeps the bottom edge away from joints, and follows a person who sits down or stands up.
// Pure maths, no React: runs in Remotion and in plain Node. Sizes are counted in HEAD HEIGHTS, so a child, a person far
// back in the room (small `scale`) and a tall man all get a picture that looks the same.
import { BODY_HEIGHT, GROUND_Y } from "../shared";
import type { CameraView, Shot } from "../shared";
import { neckAt } from "../character";
import { PROPORTIONS, RIG_HEIGHT, derive } from "../character/proportions";
import { MAX_ZOOM, MIN_ZOOM, SCREEN } from "../scene/geometry";
import { designOf } from "./cast";
import { focusView, placeAt, propAt, timelineOf } from "./plan";
import type { FilmCharacter, FilmScene, FilmShot } from "./types";

export type Size = NonNullable<NonNullable<FilmShot["focus"]>["size"]>;
type Focus = NonNullable<FilmShot["focus"]>;

/** Height of the picture, in head heights (a head is chin to top of skull). Eyes sit on the upper third. */
export const SIZE_HEADS: Record<Size, number> = { tight: 2.2, close: 2.6, medium: 3.9, full: 6.6 };
/** Frames between two points of a camera that follows somebody. */
export const PATH_STEP = 10;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const mixN = (a: number, b: number, t: number) => a + (b - a) * t;

/** A camera shot as the stage uses it: a view, maybe a move, maybe a path that follows somebody. */
export type CameraShot = Shot & { shake?: number; path?: CameraView[]; pathStep?: number };

// ---------- where a head is ----------
export type Head = {
  /** Stage px of the eye line. */
  x: number; y: number;
  /** Head height in stage px (chin to top of the skull). */
  u: number;
  floor: number;
  /** Body height in stage px. */
  body: number;
  /** +1 looks to the right, -1 to the left. */
  dir: 1 | -1;
  /** 0 standing .. 1 sitting low or lying. */
  low: number;
  /** Distances from the eye line down to shoulder, elbow, wrist, hip and knee, in stage px (a standing person). */
  joints: number[];
};

const sceneChar = (scene: FilmScene, who: string, what = "Shot"): FilmCharacter => {
  const c = scene.characters.find((o) => o.who === who);
  if (!c) throw new Error(`${what} frames "${who}", who is not in the scene.`);
  return c;
};

/**
 * The head of `c` at `frame`. `xFrame` is the frame at which the floor position is read: a camera that does not
 * follow a walker reads it once, but still follows the head when it moves down (sitting) or leans.
 */
export const headOf = (scene: FilmScene, c: FilmCharacter, frame: number, xFrame = frame): Head => {
  const design = designOf(c.who);
  const scale = c.scale ?? 1;
  const ssc = (BODY_HEIGHT[design.age] / RIG_HEIGHT) * scale;
  const hs = PROPORTIONS[design.age].hs;
  const floor = c.y ?? GROUND_Y;
  const neck = neckAt(design, timelineOf(scene, c), frame, scale);
  // Walking bobs the neck a little: a dead zone keeps the camera calm; `extra` grows smoothly when somebody sits.
  const standingNeck = neck.y - neck.down;
  // A child on a high chair sits higher than it stands: then `down` is negative.
  const extra = Math.sign(neck.down) * Math.max(0, Math.abs(neck.down) - 14 * ssc);
  const low = clamp(Math.abs(extra) / (50 * ssc), 0, 1);
  const eyeAbove = 172 * hs * ssc;
  const x = placeAt(scene, c, xFrame).x + neck.x * low;
  const y = neck.lying ? floor + neck.y - 40 * scale : floor + standingNeck + extra - eyeAbove;
  const d = derive(design.age);
  const eyeFloor = RIG_HEIGHT - 194 * hs; // eye line above the floor, in rig units, standing
  const shoulder = d.hipStand + d.p.torsoLen;
  const elbow = shoulder - d.p.upper, wrist = elbow - d.p.fore;
  const joints = [shoulder, elbow, wrist, d.hipStand, d.hipStand - d.p.thigh].map((j) => (eyeFloor - j) * ssc);
  const facing = placeAt(scene, c, frame).facing;
  return { x, y, u: 380 * hs * ssc, floor, body: BODY_HEIGHT[design.age] * scale, dir: facing === "left" ? -1 : 1, low, joints };
};

// ---------- sizes ----------
/** Picture height in px for `size`. A bottom edge close to an elbow, wrist, hip or knee is moved a little. */
export const heightFor = (size: Size, heads: Head[]): number => {
  const u = heads.reduce((s, h) => s + h.u, 0) / heads.length;
  if (size === "full") return SIZE_HEADS.full * u;
  let below = (SIZE_HEADS[size] * u * 2) / 3; // bottom edge, px below the eyes
  if (size !== "tight" && heads.every((h) => h.low < 0.3)) {
    for (const h of heads) for (const j of h.joints.slice(1)) {
      if (Math.abs(below - j) < 0.2 * u) below = below >= j ? j + 0.22 * u : j - 0.22 * u;
    }
  }
  return below * 1.5;
};

const zoomForHeight = (h: number) => clamp(SCREEN.h / h, MIN_ZOOM, MAX_ZOOM);

/** Half of the shoulder width plus air, in head heights: what a head needs left and right to look whole. */
const SIDE_AIR = 1.15;

/** The camera view for a `focus` at scene `frame`. `xFrame`: where to read the floor position (see `headOf`). `t`: 0..1 through the shot. */
export const focusAt = (scene: FilmScene, f: Focus, frame: number, xFrame: number, t: number): CameraView => {
  if (!f.size) {
    // The old way: a zoom number and a part of the body.
    const z0 = f.zoom ?? 2;
    return focusView(scene, f, xFrame, z0 * Math.pow((f.zoomTo ?? z0) / z0, t));
  }
  const c = sceneChar(scene, f.who);
  const a = headOf(scene, c, frame, xFrame);
  const b = f.with ? headOf(scene, sceneChar(scene, f.with, `Shot frames "${f.who}" together with "${f.with}": it`), frame, xFrame) : undefined;
  const k = f.mix ?? 0.5;
  const heads = b ? [a, b] : [a];
  let h = heightFor(f.size, heads);
  // Two people: both heads and shoulders must be whole.
  if (b) h = Math.max(h, (Math.abs(a.x - b.x) + SIDE_AIR * (a.u + b.u)) / (SCREEN.w / SCREEN.h));
  h /= Math.pow(f.grow ?? 1, t);
  const zoom = zoomForHeight(h);
  h = SCREEN.h / zoom;
  let x = b ? mixN(a.x, b.x, k) : a.x;
  let y = (b ? mixN(a.y, b.y, k) : a.y) + h / 6; // the eyes on the upper third
  if (f.size === "full") y = a.floor - a.body / 2 + (a.y - (a.floor - a.body * 0.905)) / 2;
  if (f.at === "hands") y = a.y + a.u * 1.7;
  if (f.at === "feet") y = a.floor - a.u * 0.6;
  if (!b) {
    // Space to look into: the head stands a little off the middle (0.18; it was 0.33, which left half of a close-up empty).
    const toward = f.toward ? sceneChar(scene, f.toward) : undefined;
    const dir = toward ? (placeAt(scene, toward, xFrame).x >= a.x ? 1 : -1) : a.dir;
    const look = f.look ?? (f.size === "full" && !toward ? 0 : 0.18);
    x += dir * (960 / zoom) * clamp(look, 0, 0.5);
  }
  return { x: x + (f.dx ?? 0), y: y + (f.dy ?? 0), zoom };
};

/** A view on a thing: a prop of the scene, or a point. */
const insertAt = (scene: FilmScene, s: NonNullable<FilmShot["insert"]>, frame: number, t: number): CameraView => {
  const zoom = (s.zoom ?? 2.8) * Math.pow(s.grow ?? 1, t);
  if (typeof s.thing !== "string") return { x: s.thing.x + (s.dx ?? 0), y: s.thing.y + (s.dy ?? 0), zoom };
  const p = (scene.props ?? []).find((o) => o.prop === s.thing)!;
  const now = propAt(p, frame);
  return { x: now.x + (s.dx ?? 0), y: now.y - 70 * now.scale + (s.dy ?? 0), zoom };
};

// ---------- the shots of a scene ----------
const cache = new WeakMap<FilmScene, CameraShot[]>();

const pathShot = (duration: number, at: (frame: number, t: number) => CameraView, first: number, shake?: number): CameraShot => {
  const views: CameraView[] = [];
  const n = Math.ceil((duration - 1) / PATH_STEP);
  for (let i = 0; i <= n; i++) {
    const local = Math.min(duration - 1, i * PATH_STEP);
    views.push(at(first + local, local / (duration - 1)));
  }
  return { durationInFrames: duration, from: views[0], to: undefined, path: views, pathStep: PATH_STEP, shake };
};

/** Script shots to camera shots: a `focus` or an `insert` becomes a view; a person who sits, stands or walks (`follow`) is followed. */
export const resolveShots = (scene: FilmScene): CameraShot[] => {
  const hit = cache.get(scene);
  if (hit) return hit;
  let start = 0;
  const out = scene.shots.map((s): CameraShot => {
    const first = start;
    const last = start + s.durationInFrames;
    start = last;
    if (s.insert) {
      const ins = s.insert;
      if (ins.follow) return pathShot(s.durationInFrames, (fr, t) => insertAt(scene, ins, fr, t), first, s.shake);
      return { durationInFrames: s.durationInFrames, from: insertAt(scene, ins, first, 0), to: (ins.grow ?? 1) !== 1 ? insertAt(scene, ins, first, 1) : undefined, shake: s.shake };
    }
    if (!s.focus) return { durationInFrames: s.durationInFrames, from: s.from as CameraView, to: s.to, shake: s.shake };
    const f = s.focus;
    const sample = (fr: number, t: number) => focusAt(scene, f, fr, f.follow ? fr : first, t);
    let drifts = false;
    if (f.size && !f.follow) {
      // Does the head go up or down (sit, stand, lean) during the shot? Then the camera goes with it.
      const u = headOf(scene, sceneChar(scene, f.who), first).u;
      const y0 = focusAt(scene, f, first, first, 0).y;
      for (let fr = first; fr < last && !drifts; fr += PATH_STEP) drifts = Math.abs(focusAt(scene, f, fr, first, 0).y - y0) > 0.2 * u;
    }
    if (f.follow || drifts) return pathShot(s.durationInFrames, sample, first, s.shake);
    const grows = f.size ? (f.grow ?? 1) !== 1 : f.zoomTo !== undefined;
    return { durationInFrames: s.durationInFrames, from: sample(first, 0), to: grows ? sample(first, 1) : undefined, shake: s.shake };
  });
  cache.set(scene, out);
  return out;
};

/** The view of a resolved shot at local frame `local` (0 .. duration - 1). A plain move is drawn with an ease; this is the straight line. */
export const viewOf = (v: CameraShot, local: number): CameraView => {
  if (v.path && v.path.length > 1) {
    const pos = clamp(local / PATH_STEP, 0, v.path.length - 1);
    const j = Math.min(v.path.length - 2, Math.floor(pos));
    const k = pos - j, a = v.path[j], b = v.path[j + 1];
    return { x: mixN(a.x, b.x, k), y: mixN(a.y, b.y, k), zoom: a.zoom * Math.pow(b.zoom / a.zoom, k) };
  }
  const t = v.to ? clamp(local / Math.max(1, v.durationInFrames - 1), 0, 1) : 0;
  const to = v.to ?? v.from;
  return { x: mixN(v.from.x, to.x, t), y: mixN(v.from.y, to.y, t), zoom: v.from.zoom * Math.pow(to.zoom / v.from.zoom, t) };
};

/** Does the camera really move in this shot (a path, or a `to`)? */
export const cameraMoves = (v: CameraShot) => v.to !== undefined || (v.path?.length ?? 0) > 1;

// ---------- what a picture shows ----------
export type Look = "tight" | "close" | "medium" | "full" | "wide" | "insert";
/** Largest ratio (picture height / head height) for each name. Above the last: `wide`. */
export const LIMITS: [Exclude<Look, "wide" | "insert">, number][] = [["tight", 2.4], ["close", 3.2], ["medium", 4.8], ["full", 7.4]];

/** What the picture at `view` shows at scene `frame`: the biggest person whose head is in it decides. */
export const lookOf = (scene: FilmScene, view: CameraView, frame: number, soft: string[] = []): Look => {
  const hw = SCREEN.w / 2 / view.zoom, hh = SCREEN.h / 2 / view.zoom;
  let biggest = 0;
  for (const c of scene.characters) {
    if (soft.includes(c.who) || (c.showFrom !== undefined && frame < c.showFrom) || (c.hideFrom !== undefined && frame >= c.hideFrom)) continue;
    const h = headOf(scene, c, frame);
    if (h.x < view.x - hw || h.x > view.x + hw || h.y < view.y - hh || h.y > view.y + hh) continue;
    biggest = Math.max(biggest, h.u);
  }
  if (!biggest) return view.zoom >= 1.6 ? "insert" : "wide";
  const ratio = SCREEN.h / view.zoom / biggest;
  return LIMITS.find(([, max]) => ratio <= max)?.[0] ?? "wide";
};

export type SizeShare = { seconds: Record<Look, number>; total: number; closeOrMedium: number };

/** How long scenes spend in each size (every 6 frames is measured; `insert` counts as close). */
export const sizeShare = (scenes: FilmScene[]): SizeShare => {
  const seconds: Record<Look, number> = { tight: 0, close: 0, medium: 0, full: 0, wide: 0, insert: 0 };
  let total = 0;
  for (const scene of scenes) {
    const views = resolveShots(scene);
    let start = 0;
    scene.shots.forEach((shot, k) => {
      for (let local = 0; local < shot.durationInFrames; local += 6) {
        const w = Math.min(6, shot.durationInFrames - local);
        const look = lookOf(scene, viewOf(views[k], local), start + local, shot.soft);
        seconds[look] += w / 60;
        total += w / 60;
      }
      start += shot.durationInFrames;
    });
  }
  return { seconds, total, closeOrMedium: seconds.tight + seconds.close + seconds.medium + seconds.insert };
};

/** Where the eyes of a person are in the picture, as fractions of its width and height (0 = left/top). For tests and for looking. */
export const eyesInPicture = (scene: FilmScene, who: string, view: CameraView, frame: number) => {
  const h = headOf(scene, sceneChar(scene, who), frame);
  return { x: 0.5 + ((h.x - view.x) * view.zoom) / SCREEN.w, y: 0.5 + ((h.y - view.y) * view.zoom) / SCREEN.h };
};
