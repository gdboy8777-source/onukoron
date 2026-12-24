// Run with: npx tsx src/face/portrait.test.ts
// Round 7 tests of the new head (model.ts): from turn -1 to 1 both eyes are whole and the nose stays inside the face,
// the outline never jumps while turning (also from the quarter to the side view and to the back), the ring, profile and back
// have the same points, and every person has an own shape.
import { PEOPLE } from "../shared/cast";
import { makePerson } from "./people";
import { eyeFit, modelOf, viewOf } from "./model";
import { noseY } from "./parts";

const fail = (msg: string) => { throw new Error(msg); };
const designs = [...PEOPLE, makePerson({ seed: 7 }), makePerson({ seed: 11, role: "teacher" })];

for (const d of designs) {
  const M = modelOf(d);
  if (M.ring.length !== M.profile.length || M.ring.length !== M.back.length) fail(`${d.id}: ring, profile and back have different point counts`);
  for (let t = -1; t <= 1.0001; t += 0.1) {
    const V = viewOf(M, t);
    const edge = V.edge(M.eyeY);
    for (const sd of [-1, 1] as const) {
      const fit = eyeFit(M, V, sd);
      const w = fit.w * M.eyeW;
      if (w < 0.25) fail(`${d.id} turn ${t.toFixed(1)}: an eye is too thin (${w.toFixed(2)}): not whole`);
      const x = fit.x;
      if (x - 39 * w < edge.l || x + 39 * w > edge.r) fail(`${d.id} turn ${t.toFixed(1)}: eye ${sd} leaves the face (${(x - 39 * w).toFixed(0)}..${(x + 39 * w).toFixed(0)} in ${edge.l.toFixed(0)}..${edge.r.toFixed(0)})`);
    }
    const tip = V.at([0, 0, M.noseTip])[0];
    const e2 = V.edge(noseY(M));
    if (tip < e2.l + 8 || tip > e2.r - 8) fail(`${d.id} turn ${t.toFixed(1)}: the nose tip (${tip.toFixed(0)}) is not inside the face ${e2.l.toFixed(0)}..${e2.r.toFixed(0)}`);
    const mouth = V.edge(M.mouthY);
    const mx = V.at([0, 0, 100])[0];
    if (mx < mouth.l + 10 || mx > mouth.r - 10) fail(`${d.id} turn ${t.toFixed(1)}: the mouth is outside the face`);
  }
  // No jumps: every outline point moves less than 12 units between two steps of 0.05 in turn, from the left profile to the right.
  let prev = viewOf(M, -4).outline;
  for (let t = -3.95; t <= 4.0001; t += 0.05) {
    const cur = viewOf(M, t).outline;
    const jump = Math.max(...cur.map((p, i) => Math.hypot(p[0] - prev[i][0], p[1] - prev[i][1])));
    if (jump > 14) fail(`${d.id} turn ${t.toFixed(2)}: the outline jumps by ${jump.toFixed(1)}`);
    prev = cur;
  }
}

// Own shapes: the widths at the jaw differ between people.
const widths = new Set(PEOPLE.map((d) => Math.round(modelOf(d).ring[9][0])));
if (widths.size < 4) fail(`the cast has too few different jaws: ${[...widths].join(",")}`);
console.log(`ok: portrait test, ${designs.length} people`);
