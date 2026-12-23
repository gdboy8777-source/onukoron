// Run with: npx tsx src/film/film.test.ts
import assert from "node:assert/strict";
import { cakeScript } from "./scripts/cake";
import { bodyAt, cuesOf, filmLength, gazeAt, listeningAt, placeAt, sceneStarts, turnAt } from "./plan";
import { resolveShots } from "./framing";
import { FilmError, validateFilm } from "./validate";
import type { FilmScene, FilmScript } from "./types";

let passed = 0;
const test = (name: string, fn: () => void) => {
  fn();
  passed++;
  console.log(`ok  ${name}`);
};
const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));
const message = (script: FilmScript) => {
  try { validateFilm(script); } catch (e) { assert.ok(e instanceof FilmError, "should be a FilmError"); return (e as Error).message; }
  assert.fail("expected a FilmError");
};

test("the cake film is valid and can be saved as JSON", () => {
  validateFilm(cakeScript);
  assert.deepEqual(JSON.parse(JSON.stringify(cakeScript)), cakeScript);
  const seconds = filmLength(cakeScript) / 60;
  assert.ok(seconds >= 20 && seconds <= 30, `film is ${seconds.toFixed(1)} s`);
});

// ---- the three script errors ----
test("error 1: an unknown name says who is unknown and who is known", () => {
  const script = clone(cakeScript);
  script.scenes[1].lines![0].who = "norah";
  const text = message(script);
  console.log("      ->", text);
  assert.match(text, /Scene 1.*line 0.*"norah".*no such character.*nora, leo, rosa/);
});

test("error 1b: a known name that is not in the scene is also caught", () => {
  const script = clone(cakeScript);
  script.scenes[2].shots[0].focus = { who: "leo", zoom: 2 };
  assert.match(message(script), /Scene 2.*"leo".*not in this scene/);
});

test("error 2: a line longer than its scene", () => {
  const script = clone(cakeScript);
  script.scenes[1].durationInFrames = 500;
  const text = message(script);
  console.log("      ->", text);
  assert.match(text, /Scene 1.*line 1.*runs from frame \d+ to \d+, but the scene is only 500 frames long/);
});

test("error 3: a shot under 12 frames", () => {
  const script = clone(cakeScript);
  script.scenes[0].shots[1].durationInFrames = 7;
  const text = message(script);
  console.log("      ->", text);
  assert.match(text, /Scene 0.*shot 1 is 7 frames long.*at least 12/);
  script.scenes[0].shots[1].durationInFrames = 12;
  script.scenes[0].shots[3].durationInFrames = 198;
  assert.doesNotThrow(() => validateFilm(script));
});

test("other mistakes get clear messages too", () => {
  const set = clone(cakeScript); (set.scenes[0] as { set: string }).set = "garden";
  assert.match(message(set), /unknown set "garden"/);
  const prop = clone(cakeScript); (prop.scenes[2].characters[0].held![0] as { prop: string }).prop = "pie";
  assert.match(message(prop), /"pie".*does not exist/);
  assert.match(message({ title: "x", scenes: [] }), /no scenes/);
});

// ---- the engine does what the script says ----
test("scenes overlap by the length of their dissolve", () => {
  const starts = sceneStarts(cakeScript);
  assert.equal(starts[0], 0);
  assert.equal(starts[1], 400 - 20);
  assert.equal(starts[2], starts[1] + 680 - 24);
});

test("only the speaker gets mouth shapes, each in their own part of the recording", () => {
  const scene = cakeScript.scenes[1];
  const [nora, leo] = scene.characters;
  const n = cuesOf(scene, nora);
  const l = cuesOf(scene, leo);
  assert.ok(n.length > 10 && l.length > 3);
  assert.ok(Math.max(...n.map((c) => c.endS)) <= (24 + 432) / 60 + 1e-6, "Nora stops when Leo starts");
  assert.ok(Math.min(...l.map((c) => c.startS)) >= (24 + 432) / 60 - 1e-6, "Leo starts after Nora");
  assert.equal(cuesOf(cakeScript.scenes[0], cakeScript.scenes[0].characters[0]).length, 0);
});

test("listeners listen, speakers talk, and everyone looks at the speaker", () => {
  const scene = cakeScript.scenes[1];
  const [nora, leo] = scene.characters;
  assert.equal(listeningAt(scene, leo, 100), true);
  assert.equal(listeningAt(scene, nora, 100), false);
  assert.equal(listeningAt(scene, nora, 520), true);
  assert.equal(bodyAt(scene, nora, 100).action, "talk");
  assert.equal(bodyAt(scene, leo, 100).action, "stand");
  assert.equal(bodyAt(scene, leo, 520).action, "talk");
  assert.ok((turnAt(scene, nora, 150) ?? 0) > 0.5, "Nora (left) turns to the right, towards Leo");
  assert.ok((turnAt(scene, leo, 150) ?? 0) < -0.5, "Leo (right) turns to the left, towards Nora");
  assert.ok((gazeAt(scene, nora, 150)?.y ?? 0) > 0.2, "Nora looks down at the child");
  assert.ok((gazeAt(scene, leo, 150)?.y ?? 0) < -0.2, "Leo looks up at the adult");
});

test("a walk gives both the whole list and the single current entry", () => {
  const scene = cakeScript.scenes[0];
  const leo = scene.characters[0];
  const before = bodyAt(scene, leo, 100);
  assert.equal(before.action, "stand");
  assert.equal(before.x, 720);
  const walking = bodyAt(scene, leo, 300);
  assert.equal(walking.action, "walk");
  assert.equal(walking.actionStartFrame, 230);
  assert.equal(walking.fromAction, "stand");
  assert.equal(walking.speed, 300);
  assert.equal(walking.facing, "right");
  assert.equal(walking.actions.length, 2);
  assert.ok(placeAt(scene, leo, 300).x > 720 + 60);
});

test("after a finished walk, the list still starts at the START x and holds every action (the character knows where it stopped)", () => {
  const scene: FilmScene = {
    set: "street", durationInFrames: 600, shots: [{ durationInFrames: 600, from: { x: 960, y: 540, zoom: 1 } }],
    characters: [{ who: "nora", x: 100, facing: "right", actions: [{ frame: 0, action: "walk", speed: 300 }, { frame: 120, action: "stand" }, { frame: 300, action: "talk" }] }],
  };
  const c = scene.characters[0];
  const stopped = placeAt(scene, c, 500).x;
  assert.ok(stopped > 600, `walked to ${stopped}`);
  const body = bodyAt(scene, c, 350);
  assert.equal(body.x, 100, "the start x, never a cut piece of the list");
  assert.deepEqual(body.actions.map((a) => a.action), ["walk", "stand", "talk"]);
});

test("a camera focus finds the person, and every shot is 12 frames or more", () => {
  for (const scene of cakeScript.scenes) {
    for (const shot of resolveShots(scene)) {
      assert.ok(shot.durationInFrames >= 12);
      assert.ok(Number.isFinite(shot.from.x) && Number.isFinite(shot.from.y) && shot.from.zoom > 0);
    }
  }
  const scene = cakeScript.scenes[1];
  const noraShot = resolveShots(scene)[1];
  assert.ok(Math.abs(noraShot.from.x - 640) < 1, "camera is on Nora");
});

test("the film cuts to the listener at least twice in scene 2", () => {
  const scene = cakeScript.scenes[1];
  let start = 0;
  let cuts = 0;
  scene.shots.forEach((shot) => {
    const mid = start + shot.durationInFrames / 2;
    start += shot.durationInFrames;
    if (!shot.focus) return;
    if (listeningAt(scene, scene.characters.find((c) => c.who === shot.focus!.who)!, mid)) cuts++;
  });
  assert.ok(cuts >= 2, `${cuts} shots show the listener`);
});

console.log(`\n${passed} tests passed`);
