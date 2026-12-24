// Run with: npx tsx src/film/framing.test.ts
// The rules of framing by name: eyes on the upper third, room to look into, no cut head or joint, a camera that follows a person
// who sits or stands, the same picture for a small and a big person, and an old-style `zoom` that still works.
import assert from "node:assert/strict";
import { closeUp, full, insert, medium, overShoulder, pushIn, twoShot } from "./shots";
import { eyesInPicture, headOf, resolveShots, sizeShare, viewOf, LIMITS } from "./framing";
import { focusView } from "./plan";
import { cutFaces } from "./shots";
import { SCREEN } from "../scene/geometry";
import type { FilmScene, FilmShot } from "./types";

let passed = 0;
const test = (name: string, fn: () => void) => { fn(); passed++; console.log(`ok  ${name}`); };

const scene = (shots: (Partial<FilmShot> & { durationInFrames: number })[], extra: Partial<FilmScene> = {}): FilmScene => ({
  id: "t", set: "livingRoom", durationInFrames: shots.reduce((n, s) => n + s.durationInFrames, 0),
  shots: shots as FilmShot[],
  characters: [
    { who: "nora", x: 700, scale: 0.9, facing: "right", actions: [{ frame: 0, action: "stand" }, { frame: 120, action: "sit", seat: 190 }, { frame: 300, action: "stand" }] },
    { who: "sam", x: 1250, scale: 0.9, facing: "left" },
    { who: "leo", x: 1500, scale: 0.7, facing: "left" },
  ],
  props: [{ prop: "robot", x: 1000, y: 978, scale: 1.2 }],
  ...extra,
});
const view = (s: FilmScene, k = 0, local = 0) => viewOf(resolveShots(s)[k], local);

test("the eyes of a close-up are on the upper third, with room to look into", () => {
  for (const who of ["nora", "sam", "leo"]) for (const make of [closeUp, medium]) {
    const s = scene([{ durationInFrames: 60, ...make(who) }]);
    const e = eyesInPicture(s, who, view(s), 0);
    assert.ok(Math.abs(e.y - 1 / 3) < 0.02, `${who}: eyes at ${e.y.toFixed(3)} of the height`);
    const facing = s.characters.find((c) => c.who === who)!.facing;
    // Looking right: a little room in front of the face (look 0.18), the head at x about 0.41, so that no close-up is half empty.
    assert.ok(Math.abs(e.x - (facing === "right" ? 0.41 : 0.59)) < 0.03, `${who}: eyes at ${e.x.toFixed(3)} of the width`);
  }
});

test("a small person and a big person get the same picture (sizes count in heads)", () => {
  const a = scene([{ durationInFrames: 60, ...medium("sam") }]);
  const b = scene([{ durationInFrames: 60, ...medium("sam") }]);
  b.characters[1].scale = 0.6;
  for (const k of ["close", "medium"] as const) {
    const pa = scene([{ durationInFrames: 60, focus: { who: "sam", size: k } }]), pb = scene([{ durationInFrames: 60, focus: { who: "sam", size: k } }]);
    pb.characters[1].scale = 0.6;
    const ra = SCREEN.h / view(pa).zoom / headOf(pa, pa.characters[1], 0).u, rb = SCREEN.h / view(pb).zoom / headOf(pb, pb.characters[1], 0).u;
    assert.ok(Math.abs(ra - rb) < 0.05, `${k}: ${ra.toFixed(2)} heads against ${rb.toFixed(2)} heads`);
    assert.deepEqual(Object.fromEntries(Object.entries(eyesInPicture(pb, "sam", view(pb), 0)).map(([n, v]) => [n, Math.round(v * 50)])), Object.fromEntries(Object.entries(eyesInPicture(pa, "sam", view(pa), 0)).map(([n, v]) => [n, Math.round(v * 50)])));
  }
  assert.ok(view(a).zoom > 1.2 && view(b).zoom > 1.2);
});

test("the whole head is always in the picture, and the bottom edge keeps away from elbow, wrist, hip and knee", () => {
  for (const who of ["nora", "sam", "leo"]) for (const size of ["tight", "close", "medium"] as const) {
    const s = scene([{ durationInFrames: 60, focus: { who, size } }]);
    const v = view(s), c = s.characters.find((o) => o.who === who)!, h = headOf(s, c, 0);
    const top = v.y - SCREEN.h / 2 / v.zoom, bottom = v.y + SCREEN.h / 2 / v.zoom;
    assert.ok(top < h.y - 0.56 * h.u, `${who} ${size}: head top is cut`);
    assert.ok(bottom > h.y + 0.5 * h.u, `${who} ${size}: chin is cut`);
    if (size !== "tight") for (const j of h.joints.slice(1)) assert.ok(Math.abs(bottom - (h.y + j)) > 0.15 * h.u, `${who} ${size}: bottom edge ${(bottom - h.y).toFixed(0)} is at a joint (${j.toFixed(0)})`);
  }
});

test("`full` shows the whole body with the floor", () => {
  const s = scene([{ durationInFrames: 60, ...full("sam") }]);
  const v = view(s);
  assert.ok(v.y - 540 / v.zoom < 960 - 0.9 * 860 * 0.9 && v.y + 540 / v.zoom > 960, "head and feet inside");
});

test("the camera follows a person who sits down and stands up: the eyes stay on the upper third", () => {
  const s = scene([{ durationInFrames: 400, ...closeUp("nora") }]);
  const shot = resolveShots(s)[0];
  assert.ok(shot.path && shot.path.length > 10, "a path is made");
  let lowest = 0;
  for (let f = 0; f < 400; f += 7) {
    const e = eyesInPicture(s, "nora", viewOf(shot, f), f);
    assert.ok(e.y > 0.2 && e.y < 0.46, `frame ${f}: eyes at ${e.y.toFixed(2)}`);
    lowest = Math.max(lowest, viewOf(shot, f).y);
  }
  assert.ok(lowest > view(s, 0, 0).y + 40, "the camera went down with her");
  // A person who only stands gets a plain, still shot.
  const still = scene([{ durationInFrames: 200, ...closeUp("sam") }]);
  assert.ok(!resolveShots(still)[0].path);
});

test("a two-shot has both heads whole, and grows when the two stand far apart", () => {
  const near = scene([{ durationInFrames: 60, ...twoShot("nora", "sam") }]);
  near.characters[0].x = 1000; near.characters[0].actions = [];
  const far = scene([{ durationInFrames: 60, ...twoShot("nora", "sam") }]);
  far.characters[0].actions = []; far.characters[0].x = 300;
  for (const s of [near, far]) {
    const v = view(s);
    for (const who of ["nora", "sam"]) {
      const e = eyesInPicture(s, who, v, 0);
      assert.ok(e.x > 0.12 && e.x < 0.88, `${who} at ${e.x.toFixed(2)}`);
      assert.ok(e.y > 0.1 && e.y < 0.5, `${who} eyes at height ${e.y.toFixed(2)}`);
    }
  }
  assert.ok(view(far).zoom < view(near).zoom, "the far pair is shown smaller");
});

test("over the shoulder: the soft person is not counted as a cut head", () => {
  const s = scene([{ durationInFrames: 60, ...overShoulder("nora", "sam") }]);
  s.characters[0].actions = [];
  assert.deepEqual(s.shots[0].soft, ["sam"]);
  assert.deepEqual(cutFaces(s, resolveShots), []);
  const e = eyesInPicture(s, "nora", view(s), 0);
  assert.ok(e.x < 0.5, "who is on the side away from the shoulder");
});

test("insert finds a prop by name, and a push-in makes it a little closer", () => {
  const s = scene([{ durationInFrames: 90, ...pushIn(insert("robot", { zoom: 2.6 }), 1.1) }]);
  const a = view(s, 0, 0), b = view(s, 0, 89);
  assert.ok(Math.abs(a.x - 1000) < 1 && a.y < 978 && a.y > 800);
  assert.ok(b.zoom > a.zoom * 1.09 && b.zoom < a.zoom * 1.11);
});

test("a push-in on a sized shot grows the zoom by that factor", () => {
  const s = scene([{ durationInFrames: 90, ...pushIn(closeUp("sam"), 1.12) }]);
  const a = view(s, 0, 0), b = view(s, 0, 89);
  assert.ok(Math.abs(b.zoom / a.zoom - 1.12) < 0.01);
  const e0 = eyesInPicture(s, "sam", a, 0), e1 = eyesInPicture(s, "sam", b, 89);
  assert.ok(Math.abs(e1.y - 1 / 3) < 0.03 && Math.abs(e0.y - 1 / 3) < 0.03, "eyes stay on the third while pushing in");
});

test("the old way (a zoom number) still gives exactly the old picture", () => {
  const s = scene([{ durationInFrames: 60, ...closeUp("sam", { zoom: 2.2, look: 0.3 }) }]);
  const old = focusView(s, { who: "sam", zoom: 2.2, at: "face", look: 0.3 }, 0, 2.2);
  const v = view(s);
  assert.ok(Math.abs(v.x - old.x) < 1e-6 && Math.abs(v.y - old.y) < 1e-6 && v.zoom === 2.2);
});

test("sizes are counted: a close-up is `close`, a two-shot is `medium`, a wide is `wide`", () => {
  const s = scene([
    { durationInFrames: 60, ...closeUp("sam") }, { durationInFrames: 60, ...medium("sam") },
    { durationInFrames: 60, from: { x: 960, y: 540, zoom: 1 } }, { durationInFrames: 60, ...insert("robot") },
  ]);
  s.characters[0].actions = [];
  const share = sizeShare([s]);
  assert.ok(Math.abs(share.seconds.close - 1) < 1e-6, `close ${share.seconds.close}`);
  assert.ok(Math.abs(share.seconds.medium - 1) < 1e-6, `medium ${share.seconds.medium}`);
  assert.ok(Math.abs(share.seconds.wide + share.seconds.full - 1) < 1e-6, "wide");
  assert.ok(Math.abs(share.seconds.insert - 1) < 1e-6, `insert ${share.seconds.insert}`);
  assert.ok(LIMITS.length === 4);
});

console.log(`${passed} tests passed`);
