// Run: npx tsx src/character/idle.test.ts
// In idle, no two frames 15 apart may be the same: the smallest joint movement over 15 frames,
// over 20 seconds, must be clearly above zero for every character.
import { CAST } from "../shared";
import { buildTimeline } from "./actions";
import { solve } from "./pose";
import { derive } from "./proportions";

let failed = false;
for (const design of CAST) {
  const d = derive(design.age);
  const tl = buildTimeline(design, [], { x: 0, facing: "right", scale: 1, speed: 360 });
  const at = (f: number) => solve(tl.at(f).params, d);
  let min = Infinity;
  let sum = 0;
  for (let f = 0; f < 1200; f++) {
    const a = at(f);
    const b = at(f + 15);
    const pts: [number, number][] = [
      [a.pivot.x - b.pivot.x, a.pivot.y - b.pivot.y],
      [a.wrists[0].x - b.wrists[0].x, a.wrists[0].y - b.wrists[0].y],
      [a.wrists[1].x - b.wrists[1].x, a.wrists[1].y - b.wrists[1].y],
      [a.pelvis.x - b.pelvis.x, a.pelvis.y - b.pelvis.y],
    ];
    const move = Math.max(...pts.map(([x, y]) => Math.hypot(x, y)), Math.abs(a.headAngle - b.headAngle) * 3);
    min = Math.min(min, move);
    sum += move;
  }
  const ok = min > 0.3;
  if (!ok) failed = true;
  console.log(`${ok ? "PASS" : "FAIL"} ${design.id}: smallest movement over 15 frames ${min.toFixed(2)} rig units (about ${min.toFixed(1)} px), average ${(sum / 1200).toFixed(2)}`);
}
process.exit(failed ? 1 : 0);
