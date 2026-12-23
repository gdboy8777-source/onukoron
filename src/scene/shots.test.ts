// Run with: npx tsx src/scene/shots.test.ts
import assert from "node:assert/strict";
import { HOME, MIN_ZOOM, clampView, resolveCamera, validateShots, viewInsideSet, worldToScreen, type ShotLike } from "./geometry";

let passed = 0;
const test = (name: string, fn: () => void) => {
  fn();
  passed++;
  console.log(`ok  ${name}`);
};

test("a 5-frame shot gives a clear error", () => {
  const bad: ShotLike[] = [{ durationInFrames: 60, from: HOME }, { durationInFrames: 5, from: HOME }];
  assert.throws(() => validateShots(bad), /Shot 1 is 5 frames long.*at least 12/);
  assert.throws(() => resolveCamera(bad, 0), /at least 12/);
});

test("a 12-frame shot is accepted, 11 is not", () => {
  assert.doesNotThrow(() => validateShots([{ durationInFrames: 12, from: HOME }]));
  assert.throws(() => validateShots([{ durationInFrames: 11, from: HOME }]));
});

test("fractional or NaN durations and views are rejected", () => {
  assert.throws(() => validateShots([{ durationInFrames: 20.5, from: HOME }]));
  assert.throws(() => validateShots([{ durationInFrames: 20, from: { x: NaN, y: 0, zoom: 1 } }]));
});

test("hard cut between shots, eased move inside", () => {
  const shots: ShotLike[] = [
    { durationInFrames: 100, from: { x: 960, y: 540, zoom: 1 }, to: { x: 960, y: 540, zoom: 1.24 } },
    { durationInFrames: 30, from: { x: 700, y: 400, zoom: 2 } },
  ];
  assert.equal(resolveCamera(shots, 0).view.zoom, 1);
  assert.ok(Math.abs(resolveCamera(shots, 99).view.zoom - 1.24) < 1e-9);
  const mid = resolveCamera(shots, 50).view.zoom;
  assert.ok(mid > 1.1 && mid < 1.14, `mid zoom ${mid}`);
  assert.equal(resolveCamera(shots, 100).shotIndex, 1);
  assert.equal(resolveCamera(shots, 100).view.zoom, 2);
  assert.equal(resolveCamera(shots, 5000).shotIndex, 1); // holds the last shot
});

test("the camera never shows the area outside the set", () => {
  for (const zoom of [0.1, 0.5, 1, 1.5, 2, 3, 9]) {
    for (const x of [-5000, -240, 0, 960, 2400, 9000]) {
      for (const y of [-5000, 0, 540, 1300, 9000]) {
        const v = clampView({ x, y, zoom });
        assert.ok(viewInsideSet(v), `zoom ${zoom} at ${x},${y} -> ${JSON.stringify(v)}`);
        assert.ok(v.zoom >= MIN_ZOOM);
      }
    }
  }
});

test("a floor point keeps its place on the floor when the camera moves", () => {
  // A character's feet are a point on the p = 1 layer. For two cameras the screen position must
  // equal the pure pan/zoom of that point: screen = centre + (point - cam) * zoom.
  const feet = { x: 800, y: 960 };
  for (const view of [clampView({ x: 700, y: 500, zoom: 1.3 }), clampView({ x: 1100, y: 600, zoom: 1.9 })]) {
    const s = worldToScreen(view, feet);
    assert.ok(Math.abs(s.x - (960 + (feet.x - view.x) * view.zoom)) < 1e-9);
    assert.ok(Math.abs(s.y - (540 + (feet.y - view.y) * view.zoom)) < 1e-9);
  }
  // Another floor point 200 px to the right is always exactly 200 * zoom px to the right.
  const view = clampView({ x: 1000, y: 700, zoom: 1.7 });
  const a = worldToScreen(view, feet);
  const b = worldToScreen(view, { x: feet.x + 200, y: feet.y });
  assert.ok(Math.abs(b.x - a.x - 200 * view.zoom) < 1e-9 && b.y === a.y);
});

console.log(`${passed} tests passed`);
