// Pure maths for the film: no React, no Remotion hooks. Runs in Remotion and in plain Node.
import { BODY_HEIGHT, CAST, GROUND_Y, FPS } from "../shared";
import type { Action, ActionKey, CameraView, ExpressionKey, RhubarbCue, Shot } from "../shared";
import type { FilmCharacter, FilmLine, FilmScene, FilmScript, FilmShot, PropName } from "./types";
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

export const designOf = (who: string) => {
  const d = CAST.find((c) => c.id === who);
  if (!d) throw new Error(`Unknown character "${who}".`);
  return d;
};

export const lineEnd = (line: FilmLine) => line.start + (lineFrames(line) ?? 0);

/** Facing when the script does not say: towards the nearest other person. */
export const facingOf = (scene: FilmScene, c: FilmCharacter): "left" | "right" => {
  if (c.facing) return c.facing;
  const others = scene.characters.filter((o) => o !== c);
  if (!others.length) return "right";
  const nearest = others.reduce((a, b) => (Math.abs(a.x - c.x) <= Math.abs(b.x - c.x) ? a : b));
  return nearest.x >= c.x ? "right" : "left";
};

/** The actions of a person: the script's own list, or "stand, and talk during own lines". */
export const actionsOf = (scene: FilmScene, c: FilmCharacter): ActionKey[] => {
  if (c.actions?.length) {
    const list = [...c.actions].sort((a, b) => a.frame - b.frame);
    return list[0].frame > 0 ? [{ frame: 0, action: "stand" }, ...list] : list;
  }
  const keys: ActionKey[] = [{ frame: 0, action: "stand" }];
  const mine = (scene.lines ?? []).filter((l) => l.who === c.who).sort((a, b) => a.start - b.start);
  for (const l of mine) {
    const last = keys[keys.length - 1];
    if (last.action === "talk" && l.start - last.frame < 0) continue;
    keys.push({ frame: l.start, action: "talk" }, { frame: lineEnd(l), action: "stand" });
  }
  return keys;
};

export type Placed = { x: number; facing: "left" | "right" };

/** Where a person stands at `frame`: the start, plus every walk finished or under way. */
export const placeAt = (scene: FilmScene, c: FilmCharacter, frame: number): Placed => {
  const keys = actionsOf(scene, c);
  let x = c.x;
  let facing = facingOf(scene, c);
  keys.forEach((k, i) => {
    if (k.frame > frame) return;
    if (k.facing) facing = k.facing;
    if (k.action !== "walk") return;
    const end = Math.min(frame, keys[i + 1]?.frame ?? Infinity);
    x += (facing === "left" ? -1 : 1) * walkDistance(end - k.frame, k.speed ?? 360);
  });
  return { x, facing };
};

export type BodyState = {
  /** For `actions`: the list to hand to the character (see `rebase`). */
  actions: ActionKey[];
  /** The old props: the entry that is playing now. */
  action: Action;
  actionStartFrame: number;
  fromAction?: Action;
  speed: number;
  x: number;
  facing: "left" | "right";
};

/**
 * What the character component needs at `frame`. It gets the whole performance as `actions` and
 * also the old single-entry props (`action`, `actionStartFrame`, `speed`, `fromAction`), so it
 * works with a character that only knows one action at a time and with one that knows `actions`.
 * Both read `x` as "where the current list begins": after a finished walk we begin a new list
 * at the place where the person stopped, so the two kinds of character always agree.
 */
export const bodyAt = (scene: FilmScene, c: FilmCharacter, frame: number): BodyState => {
  const keys = actionsOf(scene, c);
  let k = 0;
  keys.forEach((key, i) => { if (key.frame <= frame) k = i; });
  // The last walk that is already over: everything up to its end is folded into x.
  let lastWalk = -1;
  for (let i = 0; i < k; i++) if (keys[i].action === "walk") lastWalk = i;
  let x = c.x;
  let facing = facingOf(scene, c);
  let first = 0;
  keys.forEach((key, i) => {
    if (key.facing && i <= k) facing = key.facing;
    if (i <= lastWalk && key.action === "walk") {
      const dir = key.facing ?? facing;
      x += (dir === "left" ? -1 : 1) * walkDistance(keys[i + 1].frame - key.frame, key.speed ?? 360);
      first = i + 1;
    }
  });
  const now = keys[k];
  const actions = keys.slice(first);
  return {
    actions,
    action: now.action,
    actionStartFrame: now.frame,
    fromAction: k > 0 ? keys[k - 1].action : undefined,
    speed: now.speed ?? 360,
    x,
    facing,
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

/** Stage point and zoom of a shot that follows a person. */
const focusView = (scene: FilmScene, shot: NonNullable<FilmShot["focus"]>, frame: number, zoom: number): CameraView => {
  const c = scene.characters.find((o) => o.who === shot.who);
  if (!c) throw new Error(`Shot focuses on "${shot.who}", who is not in the scene.`);
  const h = BODY_HEIGHT[designOf(c.who).age] * (c.scale ?? 1);
  return { x: placeAt(scene, c, frame).x + (shot.dx ?? 0), y: (c.y ?? GROUND_Y) - h * AT[shot.at ?? "face"] + (shot.dy ?? 0), zoom };
};

/** Script shots to camera shots: a `focus` becomes a view on the person. */
export const resolveShots = (scene: FilmScene): Shot[] => {
  let start = 0;
  return scene.shots.map((s) => {
    const first = start;
    const last = start + s.durationInFrames;
    start = last;
    if (!s.focus) return { durationInFrames: s.durationInFrames, from: s.from as CameraView, to: s.to };
    const f = s.focus;
    const from = focusView(scene, f, first, f.zoom);
    const moves = f.zoomTo !== undefined || f.follow;
    const to = moves ? focusView(scene, f, f.follow ? last : first, f.zoomTo ?? f.zoom) : undefined;
    return { durationInFrames: s.durationInFrames, from, to };
  });
};
