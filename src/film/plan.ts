// Pure maths for the film: no React, no Remotion hooks. Runs in Remotion and in plain Node.
import { BODY_HEIGHT, GROUND_Y, FPS } from "../shared";
import { designOf, knownNames, useDesigns } from "./cast";
import type { Action, ActionKey, BodyView, CameraView, ExpressionKey, RhubarbCue, Shot } from "../shared";
import { actionsX, buildTimeline, neckAt } from "../character";
type Timeline = ReturnType<typeof buildTimeline>;
import type { FilmCharacter, FilmLine, FilmScene, FilmScript, FilmShot, FilmSound, PropName } from "./types";
import { lineFrames } from "./validate";

export const DEFAULT_DISSOLVE = 18;
export const DEFAULT_WIPE = 11;
/** Frames a head turn or a gaze change takes. */
export const TURN_FRAMES = 14;
/** How far a head turns towards the person it looks at. */
export const LOOK_TURN = 0.6;
/** A listener keeps reacting this long after the speaker stops. */
export const LISTEN_TAIL = 10;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const ease = (t: number) => { const k = clamp(t, 0, 1); return k * k * (3 - 2 * k); };
const mixN = (a: number, b: number, t: number) => a + (b - a) * t;

// ---------- timeline ----------
export const transitionFrames = (script: FilmScript, i: number) => {
  const t = script.scenes[i].transition;
  if (i === 0 || !t || t.kind === "cut") return 0;
  return t.durationInFrames ?? (t.kind === "dissolve" ? DEFAULT_DISSOLVE : DEFAULT_WIPE);
};

/** Film frame at which each scene starts. A transition overlaps the end of the scene before. */
export const sceneStarts = (script: FilmScript) => {
  const starts: number[] = [];
  let at = 0;
  script.scenes.forEach((scene, i) => {
    at -= transitionFrames(script, i);
    starts.push(at);
    at += scene.durationInFrames;
  });
  return starts;
};

export const filmLength = (script: FilmScript) => {
  const starts = sceneStarts(script);
  const last = script.scenes.length - 1;
  return starts[last] + script.scenes[last].durationInFrames;
};

// ---------- actions and walking ----------
/** Same curve as the character's walk: speed ramps up over the first 10 frames. */
export const WALK_BLEND = 10;
export const walkDistance = (t: number, speed: number) => {
  if (t <= 0) return 0;
  const B = WALK_BLEND;
  const ramp = t >= B ? B / 2 : B * (Math.pow(t / B, 3) - Math.pow(t / B, 4) / 2);
  return (speed / 60) * (ramp + Math.max(0, t - B));
};

export { designOf, knownNames, useDesigns };

export const lineEnd = (line: FilmLine) => line.start + (lineFrames(line) ?? 0);

/** Facing when the script does not say: towards the nearest other person. */
export const facingOf = (scene: FilmScene, c: FilmCharacter): "left" | "right" => {
  if (c.facing) return c.facing;
  const others = scene.characters.filter((o) => o !== c);
  if (!others.length) return "right";
  const nearest = others.reduce((a, b) => (Math.abs(a.x - c.x) <= Math.abs(b.x - c.x) ? a : b));
  return nearest.x >= c.x ? "right" : "left";
};

/** The side of the body we see: talkers and listeners in quarter view, walkers in side view. */
const defaultView = (a: ActionKey["action"]): BodyView => (a === "walk" ? "side" : "quarter");

/** The actions of a person: the script's own list, or "stand, and talk during own lines". Every key has a `view`. */
export const actionsOf = (scene: FilmScene, c: FilmCharacter): ActionKey[] => {
  let keys: ActionKey[];
  if (c.actions?.length) {
    const list = [...c.actions].sort((a, b) => a.frame - b.frame);
    keys = list[0].frame > 0 ? [{ frame: 0, action: "stand" }, ...list] : list;
  } else {
    keys = [{ frame: 0, action: "stand" }];
    const mine = (scene.lines ?? []).filter((l) => l.who === c.who).sort((a, b) => a.start - b.start);
    for (const l of mine) {
      const last = keys[keys.length - 1];
      if (last.action === "talk" && l.start - last.frame < 0) continue;
      keys.push({ frame: l.start, action: "talk" }, { frame: lineEnd(l), action: "stand" });
    }
  }
  // A key that does not say its view gets the person's view, or the view of the action; a stop keeps the
  // view the person had, so a person does not flip sides when a walk ends.
  // A pose given for frame 0 is already taken when the scene begins: nobody sits down or lies down in the first second.
  return keys.map((k) => ({
    ...k, view: k.view ?? c.view ?? defaultView(k.action), rest: k.rest ?? c.rest,
    frame: k.frame === 0 && k.action !== "walk" && k.action !== "knock" ? -SETTLED : k.frame,
  }));
};

/** Frames before the scene in which the first pose is taken. */
const SETTLED = 200;

const timelines = new WeakMap<FilmCharacter, { scene: FilmScene; tl: Timeline }>();
/** The character's own timeline for the whole list of actions (cached): the one source of truth for where it stands. */
export const timelineOf = (scene: FilmScene, c: FilmCharacter): Timeline => {
  const hit = timelines.get(c);
  if (hit && hit.scene === scene) return hit.tl;
  const tl = buildTimeline(designOf(c.who), actionsOf(scene, c), { x: c.x, facing: facingOf(scene, c), scale: c.scale ?? 1, speed: 360 });
  timelines.set(c, { scene, tl });
  return tl;
};

export type Placed = { x: number; facing: "left" | "right" };

/** Where a person stands at `frame`: read from the character's own timeline, so the film and the feet always agree. */
export const placeAt = (scene: FilmScene, c: FilmCharacter, frame: number): Placed => {
  const now = timelineOf(scene, c).at(frame);
  return { x: now.x, facing: now.dir < 0 ? "left" : "right" };
};

/** Same value as `placeAt(...).x`, computed straight from the character package (used by the tests). */
export const standX = (scene: FilmScene, c: FilmCharacter, frame: number) =>
  actionsX(designOf(c.who), actionsOf(scene, c), frame, { x: c.x, facing: facingOf(scene, c), scale: c.scale ?? 1 });

export type BodyState = {
  /** For `actions`: the list to hand to the character (see `rebase`). */
  actions: ActionKey[];
  /** The old props: the entry that is playing now. */
  action: Action;
  actionStartFrame: number;
  fromAction?: Action;
  speed: number;
  /** The START x of the whole list. */
  x: number;
  /** Which way the person faces NOW. */
  facing: "left" | "right";
  /** Which way the person faces at frame 0: what the character component needs. */
  startFacing: "left" | "right";
};

/**
 * What the character component needs at `frame`. It gets the WHOLE list of actions and the START
 * position, never a cut piece of the list: it knows by itself where each walk stops, so the feet
 * never jump at a stop. It also gets the old single-entry props (`action`, `actionStartFrame` ...).
 */
export const bodyAt = (scene: FilmScene, c: FilmCharacter, frame: number): BodyState => {
  const keys = actionsOf(scene, c);
  let k = 0;
  keys.forEach((key, i) => { if (key.frame <= frame) k = i; });
  const now = keys[k];
  return {
    actions: keys,
    action: now.action,
    actionStartFrame: now.frame,
    fromAction: k > 0 ? keys[k - 1].action : undefined,
    speed: now.speed ?? 360,
    x: c.x,
    facing: placeAt(scene, c, frame).facing,
    startFacing: facingOf(scene, c),
  };
};

// ---------- where to look ----------
/** Height of the eyes above the ground, from the body height. */
const eyeHeight = (who: string, scale = 1) => BODY_HEIGHT[designOf(who).age] * scale * 0.8;

type Change = { frame: number; turn: number; gx: number; gy: number };

/** Default looking: each person looks at whoever speaks; the speaker looks at the nearest other person. */
const lookChanges = (scene: FilmScene, c: FilmCharacter): Change[] => {
  const others = scene.characters.filter((o) => o !== c);
  if (!others.length) return [];
  const at = (frame: number, target: FilmCharacter): Change => {
    const dx = placeAt(scene, target, frame).x - placeAt(scene, c, frame).x;
    const sign = dx >= 0 ? 1 : -1;
    const dy = clamp((eyeHeight(target.who, target.scale) - eyeHeight(c.who, c.scale)) / -400, -0.6, 0.6);
    return { frame, turn: sign * LOOK_TURN, gx: sign * 0.5, gy: dy };
  };
  const lines = [...(scene.lines ?? [])].sort((a, b) => a.start - b.start);
  return lines.map((l) => {
    const target = l.who === c.who
      ? others.reduce((a, b) => (Math.abs(placeAt(scene, a, l.start).x - placeAt(scene, c, l.start).x) <= Math.abs(placeAt(scene, b, l.start).x - placeAt(scene, c, l.start).x) ? a : b))
      : others.find((o) => o.who === l.who) ?? others[0];
    return at(Math.max(0, l.start - 12), target);
  });
};

const flat = (changes: Change[], f: number) => {
  let cur: Change = { frame: 0, turn: 0, gx: 0, gy: 0 };
  let prev = cur;
  for (const ch of changes) {
    if (ch.frame <= f) { prev = cur; cur = ch; }
  }
  const t = ease((f - cur.frame) / TURN_FRAMES);
  return { turn: mixN(prev.turn, cur.turn, t), gx: mixN(prev.gx, cur.gx, t), gy: mixN(prev.gy, cur.gy, t), active: changes.some((ch) => ch.frame <= f) };
};

/** Eased value of a keyed list: from each key's frame the value moves to the key's value over 10 frames. */
const keyed = (keys: { frame: number; v: number[] }[], f: number): number[] => {
  const list = [...keys].sort((a, b) => a.frame - b.frame);
  const zeros = list[0].v.map(() => 0);
  let i = -1;
  list.forEach((k, n) => { if (k.frame <= f) i = n; });
  if (i < 0) return zeros;
  const before = i > 0 ? list[i - 1].v : list[0].frame === 0 ? list[0].v : zeros;
  const t = ease((f - list[i].frame) / 10);
  return list[i].v.map((v, n) => mixN(before[n], v, t));
};

/** Head turn at `frame`; undefined means "let the character decide" (it does so while walking). */
export const turnAt = (scene: FilmScene, c: FilmCharacter, frame: number): number | undefined => {
  if (typeof c.turn === "number") return c.turn;
  if (c.turn?.length) return keyed(c.turn.map((k) => ({ frame: k.frame, v: [k.value] })), frame)[0];
  const body = bodyAt(scene, c, frame);
  if (body.action === "walk") return undefined;
  const f = flat(lookChanges(scene, c), frame);
  return f.active ? f.turn : undefined;
};

export const gazeAt = (scene: FilmScene, c: FilmCharacter, frame: number): { x: number; y: number } | undefined => {
  if (c.gaze && !Array.isArray(c.gaze)) return c.gaze;
  if (Array.isArray(c.gaze) && c.gaze.length) {
    const [x, y] = keyed(c.gaze.map((k) => ({ frame: k.frame, v: [k.x, k.y] })), frame);
    return { x, y };
  }
  const f = flat(lookChanges(scene, c), frame);
  return f.active ? { x: f.gx, y: f.gy } : undefined;
};

// ---------- speech ----------
/** True while someone else speaks (and a moment after): the person listens. */
export const listeningAt = (scene: FilmScene, c: FilmCharacter, frame: number) =>
  c.listen !== false && (scene.lines ?? []).some((l) => l.who !== c.who && frame >= l.start && frame < lineEnd(l) + LISTEN_TAIL);

export const speakingAt = (scene: FilmScene, c: FilmCharacter, frame: number) =>
  (scene.lines ?? []).some((l) => l.who === c.who && frame >= l.start && frame < lineEnd(l));

/** All mouth shapes of one person, in scene time (seconds from the start of the scene). */
export const cuesOf = (scene: FilmScene, c: FilmCharacter): RhubarbCue[] => {
  const out: RhubarbCue[] = [];
  for (const l of scene.lines ?? []) {
    if (l.who !== c.who || !l.cues) continue;
    const from = (l.audioFrom ?? 0) / FPS;
    const to = from + (lineFrames(l) ?? 0) / FPS;
    const shift = (l.start - (l.audioFrom ?? 0)) / FPS;
    for (const cue of l.cues) {
      const s = Math.max(cue.startS, from);
      const e = Math.min(cue.endS, to);
      if (e > s) out.push({ ...cue, startS: s + shift, endS: e + shift });
    }
  }
  return out.sort((a, b) => a.startS - b.startS);
};

export const expressionsOf = (c: FilmCharacter): ExpressionKey[] | undefined => c.expressions;

export const heldAt = (c: FilmCharacter, frame: number): PropName | undefined =>
  c.held?.find((h) => frame >= (h.from ?? 0) && frame < (h.to ?? Infinity))?.prop;

// ---------- camera ----------
const AT = { face: 0.74, body: 0.5, hands: 0.5, feet: 0.06 } as const;

/** Stage point and zoom of a shot that follows a person. `with` frames two people, `look` leaves space to look into. */
const focusView = (scene: FilmScene, shot: NonNullable<FilmShot["focus"]>, frame: number, zoom: number): CameraView => {
  const c = scene.characters.find((o) => o.who === shot.who);
  if (!c) throw new Error(`Shot focuses on "${shot.who}", who is not in the scene.`);
  const h = BODY_HEIGHT[designOf(c.who).age] * (c.scale ?? 1);
  const mine = placeAt(scene, c, frame);
  let x = mine.x;
  let y = (c.y ?? GROUND_Y) - h * AT[shot.at ?? "face"];
  // A person who sits or lies is lower, and in bed also far from the feet: look at the real head.
  const neck = neckAt(designOf(c.who), timelineOf(scene, c), frame, c.scale ?? 1);
  if (neck.low && shot.at !== "feet") {
    x += neck.x;
    y = neck.lying ? (c.y ?? GROUND_Y) + neck.y - 40 : y + neck.down;
  }
  const other = shot.with ? scene.characters.find((o) => o.who === shot.with) : undefined;
  if (shot.with && !other) throw new Error(`Shot frames "${shot.with}" together with "${shot.who}", but "${shot.with}" is not in the scene.`);
  if (other) {
    const k = shot.mix ?? 0.5;
    const oh = BODY_HEIGHT[designOf(other.who).age] * (other.scale ?? 1);
    x = mixN(x, placeAt(scene, other, frame).x, k);
    y = mixN(y, (other.y ?? GROUND_Y) - oh * AT[shot.at ?? "face"], k);
  }
  if (shot.look) x += (mine.facing === "right" ? 1 : -1) * (SCREEN_HALF_W / zoom) * clamp(shot.look, 0, 0.5);
  return { x: x + (shot.dx ?? 0), y: y + (shot.dy ?? 0), zoom };
};
const SCREEN_HALF_W = 960;

/** Index of the shot that is on screen at scene `frame`. */
export const shotIndexAt = (scene: FilmScene, frame: number) => {
  let start = 0;
  for (let i = 0; i < scene.shots.length; i++) {
    start += scene.shots[i].durationInFrames;
    if (frame < start) return i;
  }
  return scene.shots.length - 1;
};

/** Script shots to camera shots: a `focus` becomes a view on the person. */
export const resolveShots = (scene: FilmScene): Shot[] => {
  let start = 0;
  return scene.shots.map((s) => {
    const first = start;
    const last = start + s.durationInFrames;
    start = last;
    if (!s.focus) return { durationInFrames: s.durationInFrames, from: s.from as CameraView, to: s.to, shake: s.shake };
    const f = s.focus;
    const from = focusView(scene, f, first, f.zoom);
    const moves = f.zoomTo !== undefined || f.follow;
    const to = moves ? focusView(scene, f, f.follow ? last : first, f.zoomTo ?? f.zoom) : undefined;
    return { durationInFrames: s.durationInFrames, from, to, shake: s.shake };
  });
};


// ---------- moving props and set state ----------
export type PropNow = { x: number; y: number; rotate: number; scale: number };

/** Where a prop is at `frame`: it moves from waypoint to waypoint (`keys`), eased. Before the first key it sits still. */
export const propAt = (p: NonNullable<FilmScene["props"]>[number], frame: number): PropNow => {
  let cur: PropNow = { x: p.x, y: p.y, rotate: p.rotate ?? 0, scale: p.scale ?? 1 };
  let at = p.from ?? 0;
  for (const k of [...(p.keys ?? [])].sort((a, b) => a.frame - b.frame)) {
    const next: PropNow = { x: k.x ?? cur.x, y: k.y ?? cur.y, rotate: k.rotate ?? cur.rotate, scale: k.scale ?? cur.scale };
    if (frame >= k.frame) { cur = next; at = k.frame; continue; }
    const t = ease((frame - at) / Math.max(1, k.frame - at));
    return { x: mixN(cur.x, next.x, t), y: mixN(cur.y, next.y, t), rotate: mixN(cur.rotate, next.rotate, t), scale: mixN(cur.scale, next.scale, t) };
  }
  return cur;
};

/** The numbers of a scene's `state` at `frame`. */
export const stateAt = (scene: FilmScene, frame: number): Record<string, number> => {
  const out: Record<string, number> = {};
  for (const [name, v] of Object.entries(scene.state ?? {})) {
    out[name] = typeof v === "number" ? v : keyed(v.map((k) => ({ frame: k.frame, v: [k.value] })), frame)[0];
  }
  return out;
};

// ---------- sound ----------
/** Main light direction per set, and the default for the scene (see `scene/light.tsx`). */
export const STEP_SOUND = "sfx/step.wav";

/**
 * Footsteps of one person: the frames (in the scene) at which a foot lands, read from the walk
 * cycle of the character itself. A foot lands twice per cycle.
 */
export const stepFrames = (scene: FilmScene, c: FilmCharacter): number[] => {
  const tl = timelineOf(scene, c);
  const out: number[] = [];
  let last: number | undefined;
  for (let f = 0; f < scene.durationInFrames; f++) {
    const now = tl.at(f);
    if (!now.walking || now.phase === undefined) { last = undefined; continue; }
    const half = Math.floor(now.phase * 2);
    if (last !== undefined && half !== last) out.push(f);
    last = half;
  }
  return out;
};

/** All sounds of the film in film frames: the script's own, and the steps of every walk. */
export const allSounds = (script: FilmScript): FilmSound[] => {
  const out = [...(script.sounds ?? [])];
  if (script.autoSteps === false) return out;
  const starts = sceneStarts(script);
  script.scenes.forEach((scene, i) => {
    scene.characters.forEach((c) => {
      if (!actionsOf(scene, c).some((k) => k.action === "walk")) return;
      for (const f of stepFrames(scene, c)) out.push({ sound: STEP_SOUND, start: starts[i] + f, volume: 0.22 });
    });
  });
  return out.sort((a, b) => a.start - b.start);
};
