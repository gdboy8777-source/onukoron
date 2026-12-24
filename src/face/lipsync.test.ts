// Run with: npx tsx src/face/lipsync.test.ts
import { readFileSync } from "node:fs";
import type { Expression, RhubarbCue } from "../shared/types";
import { faceStateAt } from "./state";
import { speechStress } from "./stress";
import { isClosed, mouthDistance, mouthGap } from "./mouth";

const FPS = 60;
const read = (name: string) => JSON.parse(readFileSync(`public/audio/${name}`, "utf8"));
const cues: RhubarbCue[] = read("test-line-en.cues.json");
const closures: { startS: number; endS: number; phoneme: string }[] = read("test-line-en.closures.json");
const last = Math.ceil(Math.max(...cues.map((c) => c.endS)) * FPS) + 10;

let failed = 0;
const check = (ok: boolean, text: string) => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${text}`);
  if (!ok) failed++;
};
const stateAt = (frame: number, expression: Expression = "neutral") =>
  faceStateAt({ frame, cues, cuesStartFrame: 0, expressions: [{ frame: 0, expression }], seed: "test" });

// 1. Closures. For every m, b, p the mouth must be shut on some frame within 4 frames of it.
// We report the shut frame that is nearest to the interval and how far outside it is (0 = inside).
let passed = 0;
for (const c of closures) {
  const first = Math.round(c.startS * FPS);
  const lastFrame = Math.round(c.endS * FPS);
  let at = -1;
  let off = Infinity;
  for (let f = Math.max(0, first - 4); f <= lastFrame + 4; f++) {
    if (!isClosed(stateAt(f).mouth)) continue;
    const d = Math.max(first - f, 0, f - lastFrame);
    if (d < off) { off = d; at = f; }
  }
  const ok = at >= 0 && off <= 4;
  if (ok) passed++;
  check(ok, `closure "${c.phoneme}" frames ${first}-${lastFrame}: mouth shut at frame ${at} (${off} frames outside the interval), gap there ${at >= 0 ? mouthGap(stateAt(at).mouth).toFixed(2) : "-"} px`);
}
console.log(`CLOSURES: ${passed} of ${closures.length} passed`);

// 2. The mouth never changes fully in one frame.
let worst = 0;
let worstAt = 0;
for (let f = 1; f <= last; f++) {
  const d = mouthDistance(stateAt(f - 1).mouth, stateAt(f).mouth);
  if (d > worst) { worst = d; worstAt = f; }
}
check(worst < 0.75, `largest mouth change in one frame: ${(worst * 100).toFixed(0)}% of the full range, at frame ${worstAt} (limit 75%)`);

// 3. Closures survive every expression, and the expression is kept while speaking.
for (const expression of ["anger", "smile", "shout", "surprise", "worry", "sideEye", "delight"] as Expression[]) {
  let closed = 0;
  for (const c of closures) {
    const from = Math.floor(c.startS * FPS) - 4;
    const to = Math.ceil(c.endS * FPS) + 4;
    let shut = false;
    for (let f = from; f <= to; f++) if (isClosed(stateAt(f, expression).mouth)) shut = true;
    if (shut) closed++;
  }
  check(closed === closures.length, `${expression}: ${closed} of ${closures.length} closures still close`);
}

// Angry speech keeps angry corners: compare with neutral speech on the same frames.
let lower = 0;
let spoken = 0;
for (let f = 10; f < last; f++) {
  const a = stateAt(f, "anger");
  const n = stateAt(f, "neutral");
  if (a.speaking > 0.5) { spoken++; if (a.mouth.cl - n.mouth.cl > 6) lower++; }
}
check(spoken > 100 && lower / spoken > 0.95, `anger: corners stay at least 6 px lower than neutral on ${lower} of ${spoken} speaking frames`);
const angryBrow = stateAt(200, "anger").expr;
check(angryBrow.bTilt > 15 && angryBrow.bYL > 5, `anger: brows stay angry while speaking (tilt ${angryBrow.bTilt.toFixed(1)}, height ${angryBrow.bYL.toFixed(1)})`);

// 4. Blinks: same seed gives the same blinks; different seeds do not blink together.
const blinks = (seed: string) => {
  const frames: number[] = [];
  for (let f = 0; f < 1800; f++) if (faceStateAt({ frame: f, seed }).blink > 0.99 && faceStateAt({ frame: f - 1, seed }).blink <= 0.99) frames.push(f);
  return frames;
};
const a = blinks("nora");
const b = blinks("leo");
const gaps = a.slice(1).map((v, i) => (v - a[i]) / FPS);
check(JSON.stringify(a) === JSON.stringify(blinks("nora")), `blinks repeat exactly for the same seed (${a.length} blinks in 30 s)`);
check(a.some((f) => !b.includes(f)) && a.length > 5 && b.length > 5, `two seeds blink at different times (${a.slice(0, 4).join(",")} vs ${b.slice(0, 4).join(",")})`);
console.log(`blink gaps in seconds: ${gaps.map((g) => g.toFixed(1)).join(" ")}`);

// 5. Talking is small (round 8; round 3 wanted it 1.5 x bigger and Jess and Sam then showed a plate of teeth). Neutral speech now opens about half
// as far as in round 7 (average 17.7 px, largest 39.6 px; now about 13 and 30); only laugh and fear open wide.
const BEFORE_AVERAGE = 18.7;
const opened = [];
for (let f = 0; f <= last; f++) { const s = stateAt(f); if (s.speaking > 0.5 && mouthGap(s.mouth) > 2.5) opened.push(mouthGap(s.mouth)); }
const average = opened.reduce((x, y) => x + y, 0) / opened.length;
const largest = Math.max(...opened);
check(average >= 7 && average <= BEFORE_AVERAGE * 0.75, `mouth opening average ${average.toFixed(1)} px of talking (between 7 and ${(BEFORE_AVERAGE * 0.75).toFixed(1)}: small, but clearly open)`);
check(largest >= 18 && largest <= 36, `largest opening ${largest.toFixed(1)} px (between 18 and 36 when talking calmly)`);

// Rests rest: in the long pauses of the line (X cues) the mouth is closed at neutral.
const pauses = cues.filter((c) => c.shape === "X" && c.endS - c.startS > 0.3);
let restShut = 0, restFrames = 0;
for (const c of pauses) {
  for (let f = Math.round(c.startS * FPS) + 8; f < Math.round(c.endS * FPS) - 8; f++) { restFrames++; if (mouthGap(stateAt(f).mouth) < 2.5) restShut++; }
}
check(restFrames > 30 && restShut === restFrames, `rests rest: mouth closed on ${restShut} of ${restFrames} frames inside ${pauses.length} long pauses`);

// 6. speechStress: 0..1, zero in pauses and on closed lips, high on some stressed vowels.
const stresses = Array.from({ length: last }, (_, f) => speechStress(cues, f));
check(stresses.every((v) => v >= 0 && v <= 1), "speechStress stays between 0 and 1");
let pauseStress = 0;
for (const c of pauses) for (let f = Math.round(c.startS * FPS) + 8; f < Math.round(c.endS * FPS) - 8; f++) pauseStress = Math.max(pauseStress, stresses[f] ?? 0);
check(pauseStress === 0, `speechStress is 0 inside the long pauses (largest ${pauseStress.toFixed(2)})`);
check(Math.max(...stresses) > 0.7 && stresses.filter((v) => v > 0.7).length < stresses.length * 0.15, `speechStress peaks at ${Math.max(...stresses).toFixed(2)} and is above 0.7 on only ${stresses.filter((v) => v > 0.7).length} of ${stresses.length} frames`);
check(stresses.some((v, i) => v > 0.6 && i > 0 && (stresses[i - 1] ?? 0) < 0.6), "speechStress rises on stressed syllables");
console.log(failed === 0 ? "ALL PASSED" : `${failed} CHECKS FAILED`);
process.exit(failed === 0 ? 0 : 1);
