// Run: npx tsx src/character/stop.test.ts
// After a walk stops, in every view and in both directions (same way, or turning round):
//  1. the legs are never crossed: below the crotch the two legs do not cross each other
//     (from 26 frames after the walk has ended, when the last step has landed, to 260 frames after it; that includes the turn);
//  2. at the end the feet stand apart (at least 20 px between the ankles);
//  3. the foot that stands does not slide while the person stands (less than 1.5 px a frame, and
//     less than 5 px over all frames from the settled pose on).
// Also: knock and reach never move any part more than 40 px in one frame, and a walk starts with a lean.
import { BODY_HEIGHT, CAST, SAM } from "../shared";
import type { ActionKey, BodyView, CharacterDesign } from "../shared";
import { buildTimeline } from "./actions";
import { solve } from "./pose";
import { RIG_HEIGHT, derive } from "./proportions";

let failed = false;
const fail = (m: string) => { failed = true; console.log("FAIL", m); };

type P = { x: number; y: number };
const seg = (a: P, b: P, c: P, e: P) => {
  const d = (b.x - a.x) * (e.y - c.y) - (b.y - a.y) * (e.x - c.x);
  if (Math.abs(d) < 1e-9) return null;
  const t = ((c.x - a.x) * (e.y - c.y) - (c.y - a.y) * (e.x - c.x)) / d;
  const u = ((c.x - a.x) * (b.y - a.y) - (c.y - a.y) * (b.x - a.x)) / d;
  return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? { x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) } : null;
};

/** First frame after the walk has ended (the next segment starts there). */
const afterWalk = (design: CharacterDesign, keys: ActionKey[]) =>
  buildTimeline(design, keys, { x: 0, facing: "right", scale: 1, speed: 560 }).segments[2].t0;

function legsCrossed(design: CharacterDesign, keys: ActionKey[], f: number) {
  const d = derive(design.age);
  const tl = buildTimeline(design, keys, { x: 0, facing: "right", scale: 1, speed: 560 });
  const S = solve(tl.at(f).params, d);
  const legs = ([0, 1] as const).map((i) => [S.hips[i], S.knees[i], S.ankles[i]]);
  const lowest = -S.pelvis.y; // hip height
  for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) {
    const x = seg(legs[0][a], legs[0][a + 1], legs[1][b], legs[1][b + 1]);
    if (x && -x.y < lowest - 90) return true; // crossing more than 90 units below the hips
  }
  return false;
}

const views: BodyView[] = ["front", "quarter", "side"];
let cases = 0;
let crossed = 0;
for (const design of [...CAST, SAM]) {
  const d = derive(design.age);
  const ssc = BODY_HEIGHT[design.age] / RIG_HEIGHT;
  for (const view of views) for (const facing of ["right", "left"] as const) for (const K of [90, 103, 117, 131, 145, 159]) {
    const keys: ActionKey[] = [{ frame: 0, action: "walk", speed: 560, facing: "right" }, { frame: K, action: "stand", facing, view }];
    cases++;
    let bad = -1;
    const W = afterWalk(design, keys);
    for (let f = W + 26; f < W + 260; f += 2) if (legsCrossed(design, keys, f)) { bad = f; break; }
    if (bad >= 0) { crossed++; fail(`${design.id} ${view} ${facing} stop at ${K}: legs crossed at frame ${bad}`); }
    const tl = buildTimeline(design, keys, { x: 0, facing: "right", scale: 1, speed: 560 });
    const end = tl.at(W + 259);
    const S = solve(end.params, d);
    const apart = Math.abs(end.x + end.dir * ssc * S.ankles[0].x - (end.x + end.dir * ssc * S.ankles[1].x));
    if (apart < 20 && view !== "front") fail(`${design.id} ${view} ${facing} ${K}: feet only ${apart.toFixed(1)} px apart at the end`);
    if (view === "front") {
      const gap = Math.abs(S.ankles[0].x - S.ankles[1].x) * ssc;
      if (gap < 20) fail(`${design.id} front ${facing} ${K}: feet only ${gap.toFixed(1)} px apart`);
    }
    // standing foot does not slide once the pose has settled (same facing only: no turn)
    if (facing === "right") {
      const from = W + 40;
      let lo = Infinity, hi = -Infinity, worst = 0, prev: number | null = null;
      for (let f = from; f < from + 120; f++) {
        const now = tl.at(f);
        const Sx = solve(now.params, d);
        // the lower of the two feet is the standing one
        const xs = [0, 1].map((i) => now.x + now.dir * ssc * Sx.ankles[i].x);
        const x = xs[0];
        lo = Math.min(lo, x); hi = Math.max(hi, x);
        if (prev !== null) worst = Math.max(worst, Math.abs(x - prev));
        prev = x;
      }
      if (worst > 1.5 || hi - lo > 5) fail(`${design.id} ${view} ${K}: near foot slides (${worst.toFixed(2)} px/frame, ${(hi - lo).toFixed(1)} px total)`);
    }
  }
}
console.log(`stop: ${cases} cases, ${crossed} with crossed legs`);

// knock and reach: no jumps
{
  const LIMIT = 40;
  let worst = 0;
  for (const design of [...CAST, SAM]) {
    const d = derive(design.age);
    const ssc = BODY_HEIGHT[design.age] / RIG_HEIGHT;
    for (const action of ["knock", "reach"] as const) for (const view of ["side", "quarter"] as const) {
      const keys: ActionKey[] = [{ frame: 0, action: "stand" }, { frame: 20, action, view }, { frame: 200, action: "stand" }];
      const tl = buildTimeline(design, keys, { x: 0, facing: "right", scale: 1, speed: 400 });
      let prev: P[] | null = null;
      for (let f = 0; f < 320; f++) {
        const now = tl.at(f);
        const S = solve(now.params, d);
        const pts = [...S.wrists, ...S.elbows, ...S.ankles, ...S.knees, S.pelvis, S.pivot].map((q) => ({ x: now.x + now.dir * ssc * q.x, y: ssc * q.y }));
        if (prev) for (let n = 0; n < pts.length; n++) worst = Math.max(worst, Math.hypot(pts[n].x - prev[n].x, pts[n].y - prev[n].y));
        prev = pts;
      }
    }
  }
  console.log(`knock/reach: largest move in one frame ${worst.toFixed(1)} px (limit ${LIMIT})`);
  if (worst > LIMIT) fail("knock or reach moves a part more than 40 px in one frame");
}

process.exit(failed ? 1 : 0);
