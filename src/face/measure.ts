// Run with: npx tsx src/face/measure.ts
// Measures how far the mouth opens (inner lip gap, head-space px) while the test line is spoken.
import { readFileSync } from "node:fs";
import type { RhubarbCue } from "../shared/types";
import { faceStateAt } from "./state";
import { mouthGap } from "./mouth";

const FPS = 60;
const cues: RhubarbCue[] = JSON.parse(readFileSync("public/audio/test-line-en.cues.json", "utf8"));
const last = Math.ceil(Math.max(...cues.map((c) => c.endS)) * FPS);

const gaps: number[] = [];
const all: number[] = [];
let largest = 0, largestAt = 0;
for (let f = 0; f <= last; f++) {
  const s = faceStateAt({ frame: f, cues, cuesStartFrame: 0, expressions: [{ frame: -60, expression: "neutral" }], seed: "measure" });
  const gap = mouthGap(s.mouth);
  all.push(gap);
  if (s.speaking > 0.5) gaps.push(gap);
  if (gap > largest) { largest = gap; largestAt = f; }
}
const avg = (v: number[]) => v.reduce((a, b) => a + b, 0) / Math.max(1, v.length);
const open = gaps.filter((g) => g > 2.5);
console.log(`frames of the line: ${all.length}; speaking frames: ${gaps.length}`);
console.log(`mouth opening, all frames of the line: average ${avg(all).toFixed(1)} px`);
console.log(`mouth opening, speaking frames: average ${avg(gaps).toFixed(1)} px`);
console.log(`mouth opening, speaking frames with the mouth open: average ${avg(open).toFixed(1)} px (${open.length} frames)`);
console.log(`largest opening: ${largest.toFixed(1)} px at frame ${largestAt}`);
