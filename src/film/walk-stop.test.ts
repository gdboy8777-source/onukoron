// Run with: npx tsx src/film/walk-stop.test.ts
// Walk, stop, turn, walk: the film must put a person exactly where the character package says,
// in every frame, and no foot may jump (the old film cut the action list at a stop and feet jumped 88-106 px).
import assert from "node:assert/strict";
import { BODY_HEIGHT, SAM } from "../shared";
import { buildTimeline } from "../character";
import { solve } from "../character/pose";
import { RIG_HEIGHT, derive } from "../character/proportions";
import { bodyAt, placeAt, standX } from "./plan";
import type { FilmScene } from "./types";

const scene: FilmScene = {
  set: "street", durationInFrames: 900, shots: [{ durationInFrames: 900, from: { x: 960, y: 540, zoom: 1 } }],
  characters: [{
    who: "sam", x: 300, scale: 0.7, facing: "right",
    actions: [
      { frame: 20, action: "walk", speed: 330, facing: "right" },
      { frame: 220, action: "stand" },
      { frame: 330, action: "stand", facing: "left" }, // turn round
      { frame: 420, action: "walk", speed: 300, facing: "left" },
      { frame: 600, action: "stand" },
      { frame: 700, action: "walk", speed: 360, facing: "right" },
    ],
  }],
  lines: [],
};
const c = scene.characters[0];
const d = derive(SAM.age);
const ssc = (BODY_HEIGHT[SAM.age] / RIG_HEIGHT) * 0.7;
const tl = buildTimeline(SAM, bodyAt(scene, c, 0).actions, { x: c.x, facing: "right", scale: 0.7, speed: 360 });

let worstJump = 0;
let worstFoot = 0;
let prev: number[] | undefined;
for (let f = 0; f < 900; f++) {
  // 1. the film's position is the character package's position, in every frame
  const body = bodyAt(scene, c, f);
  assert.equal(body.x, c.x, "the film hands over the START x, never a cut piece of the list");
  assert.equal(body.actions.length, 7, "the film hands over the whole list of actions");
  const film = placeAt(scene, c, f).x;
  assert.equal(film, standX(scene, c, f), `frame ${f}: film position differs from actionsX`);
  assert.ok(Math.abs(film - tl.at(f).x) < 1e-9);
  // 2. feet on the stage: x of both ankles
  const now = tl.at(f);
  const S = solve(now.params, d);
  const feet = [0, 1].map((i) => now.x + now.dir * S.ankles[i].x * ssc);
  if (prev) {
    for (let i = 0; i < 2; i++) {
      // The picture is mirrored in the middle of a turn, which swaps near and far foot: compare as a pair.
      const jump = Math.min(Math.abs(feet[i] - prev[i]), Math.abs(feet[i] - prev[1 - i]));
      worstJump = Math.max(worstJump, jump);
      // a foot may not move over 40 px in one frame (a swing foot moves ~10-20)
      assert.ok(jump <= 40, `frame ${f}: foot ${i} moved ${jump.toFixed(1)} px in one frame`);
    }
    worstFoot = Math.max(worstFoot, Math.abs(now.x - tl.at(f - 1).x));
  }
  prev = feet;
}
console.log(`ok  film position = actionsX in all 900 frames (walk, stop, turn, walk); worst foot move in one frame ${worstJump.toFixed(1)} px, worst body move ${worstFoot.toFixed(1)} px`);
