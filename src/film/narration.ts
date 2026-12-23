// Turns a script that is timed by a narration into a plain script of frames. Pure maths, no React.
//
// Every time in a narrated script may be a frame or a word (`{ word: "knocked", nth: 1, plus: -4 }`).
// Compile once, and everything else (the plan, the Film component, the tests) works on frames only.
// A new recording of the same text needs only new word times: all the cuts move with the voice.
import { FPS } from "../shared";
import type { FilmCharacter, FilmScene, FilmScript, FilmSound, NarratedScene, NarratedScript, Narration, WordRef, When } from "./types";
import { FilmError } from "./validate";

export const isNarrated = (script: FilmScript | NarratedScript): script is NarratedScript => "narration" in script && Array.isArray((script as NarratedScript).narration?.words);

/** Letters and digits only, lower case: "Thursday," and "thursday" are the same word. */
const norm = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}']/gu, "");

const isRef = (v: unknown): v is WordRef => typeof v === "object" && v !== null && typeof (v as WordRef).word === "string";

/** Film frame of a word (its start, or its end with `end: true`), plus `plus` frames. */
export const wordFrame = (n: Narration, ref: WordRef, where = "a time in the script"): number => {
  const want = norm(ref.word);
  const nth = ref.nth ?? 1;
  const hits = n.words.filter((w) => norm(w.word) === want);
  if (!want || hits.length === 0) {
    const near = n.words.map((w) => w.word).filter((w) => norm(w).startsWith(want.slice(0, 2)) && want.length > 1).slice(0, 6);
    throw new FilmError(`${where}: the word "${ref.word}" is not in the narration.${near.length ? ` Words that start alike: ${near.join(", ")}.` : ""} Check the spelling against public/audio/*.txt.`);
  }
  if (!Number.isInteger(nth) || nth < 1 || nth > hits.length) {
    throw new FilmError(`${where}: the word "${ref.word}" is spoken ${hits.length} time${hits.length === 1 ? "" : "s"}, so nth ${nth} does not exist.`);
  }
  const w = hits[nth - 1];
  return Math.round((ref.end ? w.endS : w.startS) * FPS) + (n.offset ?? 0) + (ref.plus ?? 0);
};

export const whenFrame = (n: Narration, t: When, where: string): number => (typeof t === "number" ? t : wordFrame(n, t, where));

/** Replaces every `{ word }` in a value by its frame, minus `origin` (the film frame where the scene's own time starts). */
const resolveDeep = <T,>(n: Narration, v: T, origin: number, where: string): T => {
  if (Array.isArray(v)) return v.map((x, i) => resolveDeep(n, x, origin, `${where}[${i}]`)) as T;
  if (isRef(v)) return (wordFrame(n, v, where) - origin) as T;
  if (v && typeof v === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(v)) out[k] = resolveDeep(n, x, origin, `${where}.${k}`);
    return out as T;
  }
  return v;
};

/** A line of silence after the last word, in frames. */
export const TAIL_FRAMES = 60;

export const narrationEnd = (n: Narration) => {
  const lastWord = Math.max(...n.words.map((w) => w.endS));
  const lastCue = n.cues.length ? Math.max(...n.cues.map((c) => c.endS)) : 0;
  return Math.round(Math.max(lastWord, lastCue) * FPS) + (n.offset ?? 0) + TAIL_FRAMES;
};

/** Compiles a narrated script. Throws a FilmError that names the word, the scene and the place when a time cannot be found. */
export const compileFilm = (script: NarratedScript): FilmScript => {
  const n = script.narration;
  const at = (i: number) => `Scene ${i}${script.scenes[i].id ? ` ("${script.scenes[i].id}")` : ""}`;
  const end = script.end === undefined ? narrationEnd(n) : whenFrame(n, script.end, "film end");

  // Where each scene starts (the picture is complete), and where its own time begins (a dissolve starts earlier).
  const start = script.scenes.map((s, i) => (s.start === undefined ? (i === 0 ? 0 : NaN) : whenFrame(n, s.start, `${at(i)}: start`)));
  start.forEach((f, i) => {
    if (Number.isNaN(f)) throw new FilmError(`${at(i)}: has no "start". Give a frame or a word, e.g. start: { word: "knocked" }.`);
    if (i > 0 && f <= start[i - 1]) throw new FilmError(`${at(i)} starts at frame ${f}, which is not after ${at(i - 1)} (frame ${start[i - 1]}). Check the order of the scenes and of the words.`);
  });
  const tr = (s: NarratedScene, i: number) => (i === 0 || !s.transition || s.transition.kind === "cut" ? 0 : s.transition.durationInFrames ?? (s.transition.kind === "dissolve" ? 18 : 11));
  const begin = start.map((f, i) => f - tr(script.scenes[i], i));

  const scenes: FilmScene[] = script.scenes.map((s, i) => {
    const o = begin[i];
    const duration = (i + 1 < script.scenes.length ? start[i + 1] : end) - o;
    const here = at(i);
    const local = <T,>(v: T, what: string) => resolveDeep(n, v, o, `${here}: ${what}`);
    const rest = s as unknown as Record<string, unknown>;
    // Shots: each lasts until the next one starts.
    const marks: number[] = [];
    let cursor = 0;
    s.shots.forEach((shot, k) => {
      const t = shot.at === undefined ? cursor : whenFrame(n, shot.at, `${here}: shot ${k}`) - (typeof shot.at === "number" ? 0 : o);
      marks.push(t);
      cursor = t + (shot.durationInFrames ?? 0);
    });
    const shots = s.shots.map((shot, k) => {
      const { at: _at, ...keep } = shot;
      void _at;
      const stop = k + 1 < marks.length ? marks[k + 1] : duration;
      return { ...keep, durationInFrames: stop - marks[k] };
    });
    marks.forEach((m, k) => {
      if (k > 0 && m <= marks[k - 1]) throw new FilmError(`${here}, shot ${k} starts at scene frame ${m}, not after shot ${k - 1} (${marks[k - 1]}). Check the order of the shots and of the words.`);
    });
    const lines = (s.quotes ?? []).map((q, k) => {
      const from = wordFrame(n, q.from, `${here}: quote ${k} (from)`);
      const to = wordFrame(n, { end: true, ...q.to }, `${here}: quote ${k} (to)`);
      if (to <= from) throw new FilmError(`${here}: quote ${k} ends before it starts ("${q.from.word}" ... "${q.to.word}").`);
      return { who: q.who, audio: n.audio, start: from - o, audioFrom: from - (n.offset ?? 0), audioTo: to - (n.offset ?? 0), cues: n.cues, silent: true, text: `${q.from.word} ... ${q.to.word}` };
    });
    const out: FilmScene = {
      ...(rest as object),
      id: s.id,
      set: s.set,
      mood: s.mood,
      durationInFrames: duration,
      shots,
      transition: s.transition,
      caption: s.caption ? local(s.caption, "caption") : undefined,
      characters: local(s.characters, "characters") as FilmCharacter[],
      props: s.props ? local(s.props, "props") : undefined,
      foreground: s.foreground ? local(s.foreground, "foreground") : undefined,
      lines: lines.length ? lines : undefined,
      state: s.state ? local(s.state, "state") : undefined,
    } as FilmScene;
    delete (out as unknown as Record<string, unknown>).start;
    delete (out as unknown as Record<string, unknown>).quotes;
    return out;
  });

  const sounds: FilmSound[] = (script.sounds ?? []).map((snd, k) => ({ ...snd, start: whenFrame(n, snd.start, `sound ${k} ("${snd.sound}")`) }));
  return {
    title: script.title,
    scenes,
    designs: script.designs,
    narration: { audio: n.audio, volume: n.volume },
    sounds,
    autoSteps: script.autoSteps,
  };
};

/** Compiled scripts are cached, so a film is compiled once, not once per frame. */
const cache = new WeakMap<NarratedScript, FilmScript>();
export const plainScript = (script: FilmScript | NarratedScript): FilmScript => {
  if (!isNarrated(script)) return script;
  let hit = cache.get(script);
  if (!hit) { hit = compileFilm(script); cache.set(script, hit); }
  return hit;
};
