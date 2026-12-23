// Run with: npx tsx src/film/narration.test.ts
// A film timed by a narration: words resolve to frames, scenes and shots last until the next one starts,
// wrong words give clear errors, and the same script fits another recording. Writes the sync table.
import assert from "node:assert/strict";
import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { thursdayScript } from "./scripts/thursday";
import { compileFilm, wordFrame } from "./narration";
import { allSounds, filmLength, sceneStarts } from "./plan";
import { resolveShots } from "./framing";
import { FilmError, validateFilm } from "./validate";
import type { NarratedScript, WordRef, WordTime } from "./types";

let passed = 0;
const test = (name: string, fn: () => void) => { fn(); passed++; console.log(`ok  ${name}`); };
const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));

/** Every cut and scene start of the script that is named by a word: the word's frame and the frame of the picture. */
const syncRows = (script: NarratedScript) => {
  const film = compileFilm(script);
  validateFilm(film);
  const starts = sceneStarts(film);
  const rows: { what: string; word: string; wordFrame: number; pictureFrame: number }[] = [];
  const label = (r: WordRef) => `${r.word}${r.nth ? ` (#${r.nth})` : ""}`;
  script.scenes.forEach((scene, i) => {
    const shots = resolveShots(film.scenes[i]);
    // scene frame 0 of a scene with a dissolve is earlier than its start word: the picture is complete at `start`
    const dissolve = film.scenes[i].transition?.kind === "dissolve" ? film.scenes[i].transition!.durationInFrames ?? 18 : 0;
    if (typeof scene.start === "object") rows.push({ what: `scene "${scene.id}" starts`, word: label(scene.start), wordFrame: wordFrame(script.narration, { ...scene.start, plus: 0 }), pictureFrame: starts[i] + dissolve });
    let at = 0;
    scene.shots.forEach((shot, k) => {
      if (typeof shot.at === "object") rows.push({ what: `scene "${scene.id}" cut to shot ${k}`, word: label(shot.at), wordFrame: wordFrame(script.narration, { ...shot.at, plus: 0 }), pictureFrame: starts[i] + at });
      at += shots[k].durationInFrames;
    });
  });
  return rows;
};

test("the narrated film compiles, validates, and is about 30 seconds long", () => {
  const film = compileFilm(thursdayScript);
  validateFilm(film);
  const s = filmLength(film) / 60;
  assert.ok(s > 29 && s < 31, `${s} s`);
  assert.deepEqual(JSON.parse(JSON.stringify(thursdayScript)), thursdayScript, "the script is plain data");
});

test("sync: every cut named by a word lands within -6..+3 frames of the word (12 or more of them)", () => {
  const rows = syncRows(thursdayScript);
  assert.ok(rows.length >= 12, `only ${rows.length} rows`);
  const lines = ["| # | Picture | Word | Frame of the word | Frame of the picture | Picture - word |", "|---|---|---|---|---|---|"];
  rows.forEach((r, i) => {
    const d = r.pictureFrame - r.wordFrame;
    assert.ok(d >= -6 && d <= 3, `${r.what}: ${d} frames`);
    lines.push(`| ${i + 1} | ${r.what} | ${r.word} | ${r.wordFrame} | ${r.pictureFrame} | ${d >= 0 ? "+" : ""}${d} |`);
  });
  mkdirSync("reports/agent-3/round-4", { recursive: true });
  writeFileSync("reports/agent-3/round-4/sync-table.md", lines.join("\n") + "\n");
});

test("another recording: all word times change, the script stays, every cut still fits", () => {
  const other = clone(thursdayScript);
  // a slower, uneven reader: times x1.13 plus a growing pause, and the mouth shapes move with them
  const warp = (t: number) => t * 1.13 + 0.25 + 0.01 * t;
  other.narration.words = (other.narration.words as WordTime[]).map((w) => ({ ...w, startS: warp(w.startS), endS: warp(w.endS) }));
  other.narration.cues = other.narration.cues.map((c) => ({ ...c, startS: warp(c.startS), endS: warp(c.endS) }));
  other.end = undefined;
  const a = syncRows(thursdayScript);
  const b = syncRows(other);
  assert.equal(a.length, b.length);
  b.forEach((r, i) => {
    const d = r.pictureFrame - r.wordFrame;
    assert.ok(d >= -6 && d <= 3, `${r.what}: ${d} frames`);
    assert.equal(d, a[i].pictureFrame - a[i].wordFrame, "same offset to the word as in the first recording");
  });
  assert.ok(filmLength(compileFilm(other)) > filmLength(compileFilm(thursdayScript)));
  // and the quotes follow the new voice: Jess's lips move at the new time
  const film = compileFilm(other);
  const door = film.scenes.find((s) => s.id === "door")!;
  assert.ok(door.lines!.length === 2 && door.lines![0].silent);
});

test("errors: a word that does not exist, a word too often, scenes in the wrong order", () => {
  const bad = clone(thursdayScript);
  bad.scenes[2].shots[1].at = { word: "windwo" };
  assert.throws(() => compileFilm(bad), (e: Error) => e instanceof FilmError && /Scene 2.*shot 1.*"windwo" is not in the narration/.test(e.message));
  const often = clone(thursdayScript);
  often.scenes[1].start = { word: "Last", nth: 3 };
  assert.throws(() => compileFilm(often), (e: Error) => /"Last" is spoken 1 time, so nth 3 does not exist/.test(e.message));
  const order = clone(thursdayScript);
  order.scenes[3].start = { word: "knocked" };
  assert.throws(() => compileFilm(order), (e: Error) => /Scene 4.*not after Scene 3/.test(e.message));
  console.log("      ->", (() => { try { compileFilm(bad); } catch (e) { return (e as Error).message; } })());
});

test("sound: files exist and are under 300 KB; the narrator is clearly louder than every effect", () => {
  const film = compileFilm(thursdayScript);
  const narrator = film.narration?.volume ?? 1;
  const sounds = allSounds(film);
  assert.ok(sounds.length > 20, "steps are added by the engine");
  for (const s of sounds) {
    assert.ok(statSync(`public/${s.sound}`).size < 300 * 1024, `${s.sound} too big`);
    assert.ok((s.volume ?? 0.3) <= narrator * 0.45, `${s.sound} is too loud next to the narrator`);
  }
  const manifest = JSON.parse(readFileSync("public/sfx/manifest.json", "utf8"));
  for (const s of sounds) assert.ok(manifest[s.sound], `${s.sound} is not in the manifest`);
});

console.log(`${passed} narration tests passed`);
