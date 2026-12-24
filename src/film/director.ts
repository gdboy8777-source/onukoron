// The director's warnings: plain sentences about a film that is valid but may look wrong. Pure maths, no React.
// Used by `npx tsx src/film/check-film.ts <name>` and by `src/film/scripts.test.ts`.
import { BODY_HEIGHT, FPS, GROUND_Y } from "../shared";
import { designOf } from "./cast";
import { actionsOf, placeAt, sceneStarts } from "./plan";
import { cameraMoves, headOf, resolveShots, viewOf } from "./framing";
import { cutFaces } from "./shots";
import type { FilmCharacter, FilmScene, FilmScript, NarratedScript, WordRef } from "./types";

const secs = (frames: number) => `${(frames / FPS).toFixed(1)} s`;
const name = (scene: FilmScene, i: number) => `Scene "${scene.id ?? i}"`;
const clock = (frame: number) => { const s = frame / FPS; return `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, "0")}`; };

/** A shot longer than this, with nothing changing in it, is a warning. */
export const LONG_SHOT_FRAMES = 6 * FPS;
/** Nothing new to see for this long is a warning. */
export const STILL_FRAMES = 4 * FPS;


const visible = (c: FilmCharacter, f: number) => (c.showFrom === undefined || f >= c.showFrom) && (c.hideFrom === undefined || f < c.hideFrom);
const heightOf = (c: FilmCharacter) => BODY_HEIGHT[designOf(c.who).age] * (c.scale ?? 1);
/** Heads cut by the top or bottom edge of a close shot (the side edges are checked by `cutFaces`). */
const headsCutVertically = (scene: FilmScene, sceneIndex: number): string[] => {
  const out: string[] = [];
  const views = resolveShots(scene);
  let start = 0;
  scene.shots.forEach((shot, k) => {
    for (const local of [0, Math.floor(shot.durationInFrames / 2), shot.durationInFrames - 1]) {
      const f = start + local;
      const view = viewOf(views[k], local);
      if (view.zoom < 1.25) continue;
      const left = view.x - 960 / view.zoom, right = view.x + 960 / view.zoom;
      const top = view.y - 540 / view.zoom, bottom = view.y + 540 / view.zoom;
      for (const c of scene.characters) {
        if (!visible(c, f) || shot.soft?.includes(c.who)) continue;
        const h = headOf(scene, c, f);
        if (h.x < left || h.x > right) continue; // not in the picture
        // More than about a fifth of the head (from 0.55 u above the eyes to 0.45 u below) is outside the picture.
        const headTop = h.y - 0.6 * h.u, headBottom = h.y + 0.5 * h.u;
        const edge = top > headTop + 0.2 * h.u && top < headBottom ? "top" : bottom > headTop && bottom < headBottom - 0.2 * h.u ? "bottom" : "";
        if (edge) out.push(`${name(scene, sceneIndex)}, shot ${k}: the head of "${c.who}" is cut by the ${edge} edge (${clock(f)} in the scene). Move the camera ${edge === "top" ? "up" : "down"} (dy) or lower the zoom.`);
      }
    }
    start += shot.durationInFrames;
  });
  return [...new Set(out)];
};

/** Two people at the same depth whose bodies merge. Only people that the camera shows are counted. */
const overlaps = (scene: FilmScene, sceneIndex: number): string[] => {
  const out: string[] = [];
  const views = resolveShots(scene);
  let start = 0;
  scene.shots.forEach((shot, k) => {
    for (let f = start; f < start + shot.durationInFrames; f += 10) {
      const view = viewOf(views[k], f - start);
      const left = view.x - 960 / view.zoom, right = view.x + 960 / view.zoom;
      const here = scene.characters.filter((c) => visible(c, f) && !shot.soft?.includes(c.who) && (() => { const x = placeAt(scene, c, f).x; return x > left - 60 && x < right + 60; })());
      for (let a = 0; a < here.length; a++) for (let b = a + 1; b < here.length; b++) {
        const A = here[a], B = here[b];
        const dx = Math.abs(placeAt(scene, A, f).x - placeAt(scene, B, f).x), dy = Math.abs((A.y ?? GROUND_Y) - (B.y ?? GROUND_Y));
        const limit = 0.22 * (heightOf(A) + heightOf(B)) / 2;
        if (dx < limit && dy < 90) out.push(`${name(scene, sceneIndex)}: "${A.who}" and "${B.who}" overlap (${dx.toFixed(0)} px apart, bodies need ${limit.toFixed(0)}) at ${clock(f)} in the scene, shot ${k}. Move one of them, or give one a different y and scale.`);
      }
    }
    start += shot.durationInFrames;
  });
  return [...new Set(out)];
};

/** Frames (scene time) at which something new is seen or changes: cuts, actions, faces, looks, props, arrivals. */
const eventsOf = (scene: FilmScene): number[] => {
  const ev = new Set<number>([0]);
  let start = 0;
  const views = resolveShots(scene);
  scene.shots.forEach((s, k) => {
    ev.add(start);
    const v = views[k];
    // A real camera move (more than 12 % zoom or 150 px) keeps the picture alive; a slow breath does not.
    const end = viewOf(v, s.durationInFrames - 1);
    if (cameraMoves(v) && (Math.abs(end.zoom / v.from.zoom - 1) > 0.12 || Math.hypot(end.x - v.from.x, end.y - v.from.y) > 150)) for (let f = start; f < start + s.durationInFrames; f += 60) ev.add(f);
    if (s.shake) for (let f = start; f < start + s.durationInFrames; f += 60) ev.add(f);
    start += s.durationInFrames;
  });
  for (const c of scene.characters) {
    const keys = (list: unknown) => (Array.isArray(list) ? (list as { frame: number }[]) : []).forEach((k) => k.frame > 0 && ev.add(k.frame));
    keys(c.expressions); keys(c.gaze); keys(c.turn);
    const acts = actionsOf(scene, c);
    acts.forEach((a, i) => {
      if (a.frame > 0) ev.add(a.frame);
      if (a.action === "walk") for (let f = Math.max(0, a.frame); f < (acts[i + 1]?.frame ?? scene.durationInFrames); f += 60) ev.add(f);
    });
    if (c.showFrom) ev.add(c.showFrom);
    if (c.hideFrom) ev.add(c.hideFrom);
  }
  for (const p of scene.props ?? []) for (const k of p.keys ?? []) ev.add(k.frame);
  for (const l of scene.lines ?? []) if (!l.silent || l.who) ev.add(l.start);
  for (const key of Object.values(scene.state ?? {})) if (Array.isArray(key)) key.forEach((k) => ev.add(k.frame));
  return [...ev].filter((f) => f >= 0 && f <= scene.durationInFrames).sort((a, b) => a - b);
};

const isRef = (v: unknown): v is WordRef => typeof v === "object" && v !== null && typeof (v as WordRef).word === "string" && !("startS" in v);
const refs = (v: unknown, path: string, out: [string, WordRef][]) => {
  if (isRef(v)) out.push([path, v]);
  else if (Array.isArray(v)) v.forEach((x, i) => refs(x, `${path}[${i}]`, out));
  else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) refs(x, `${path}.${k}`, out);
};

/** Warnings, in plain words, about a film that already passed `validateFilm`. `narrated` (optional) adds the word-sync check. */
export const directorWarnings = (film: FilmScript, narrated?: NarratedScript): string[] => {
  const out: string[] = [];
  const starts = sceneStarts(film);
  film.scenes.forEach((scene, i) => {
    out.push(...cutFaces(scene, resolveShots).map((w) => `Head cut by the frame: ${w}`));
    out.push(...headsCutVertically(scene, i));
    out.push(...overlaps(scene, i));
    // A long shot where nothing changes.
    const ev = eventsOf(scene);
    let at = 0;
    scene.shots.forEach((s, k) => {
      if (s.durationInFrames > LONG_SHOT_FRAMES) {
        const inside = ev.filter((f) => f > at + 30 && f < at + s.durationInFrames - 30);
        const moving = cameraMoves(resolveShots(scene)[k]);
        if (!inside.length && !moving) out.push(`${name(scene, i)}, shot ${k} lasts ${secs(s.durationInFrames)} and nothing changes in it. Cut to another picture, or give the person something to do (an action, a new feeling, a look).`);
        else if (!inside.length) out.push(`${name(scene, i)}, shot ${k} lasts ${secs(s.durationInFrames)}; only the camera drifts. Cut, or add a reaction.`);
      }
      at += s.durationInFrames;
    });
    // Nothing new for 4 s (the end of a scene is the beginning of the next picture: a cut is new).
    for (let j = 0; j + 1 < ev.length; j++) {
      const gap = ev[j + 1] - ev[j];
      if (gap > STILL_FRAMES) out.push(`${name(scene, i)}: nothing new is seen for ${secs(gap)} (from ${clock(starts[i] + ev[j])} in the film). Add a cut, a reaction, a movement or an action there.`);
    }
    if (ev.length && scene.durationInFrames - ev[ev.length - 1] > STILL_FRAMES) out.push(`${name(scene, i)}: nothing new is seen in the last ${secs(scene.durationInFrames - ev[ev.length - 1])} of the scene (film ${clock(starts[i] + ev[ev.length - 1])}). Add a cut or a reaction.`);
  });
  if (narrated) {
    const all: [string, WordRef][] = [];
    narrated.scenes.forEach((s, i) => {
      const id = `scene "${s.id ?? i}"`;
      if (s.start !== undefined) refs(s.start, `${id} start`, all);
      s.shots.forEach((sh, k) => refs(sh.at, `${id} shot ${k}`, all));
      (s.quotes ?? []).forEach((q, k) => { refs(q.from, `${id} quote ${k} from`, all); refs({ end: true, ...q.to }, `${id} quote ${k} to`, all); });
    });
    (narrated.sounds ?? []).forEach((snd, k) => refs(snd.start, `sound ${k} (${snd.sound})`, all));
    for (const [where, r] of all) {
      const plus = r.plus ?? 0;
      if (plus < -6 || plus > 3) out.push(`${where}: "${r.word}" is moved by ${plus} frames. A picture or sound must arrive between 6 frames before and 3 frames after its word (plus -6 .. 3).`);
    }
  }
  return out;
};
