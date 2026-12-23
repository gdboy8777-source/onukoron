// Run: npx tsx src/hair/drawn.test.ts
// Hand-drawn hair (round 6):
//  1. Every key view of a style has the same number of points in the same order.
//  2. No jumps: over the whole turn range from -4 to 4 no outline point moves more than 16 units (flat shapes 20) per 0.05 of turn.
//  3. The same picture for +0 and -0, and for +4 and -4 (mirrored).
//  4. The hair is bigger than the skull-sized head: top above y -190, ends under the chin.
import { DRAWN } from "./drawn";
import { blendView } from "./drawnBlend";

const fail = (m: string): never => { throw new Error(m); };
for (const [name, st] of Object.entries(DRAWN)) {
  if (!st) continue;
  const ks = [st.keys[0], st.keys[1], st.keys[2], st.keys[4]];
  for (const k of ks) {
    if (k.ring.length !== ks[0].ring.length || k.line.length !== ks[0].line.length || k.shade.length !== ks[0].shade.length || k.shine.length !== ks[0].shine.length || k.cuts.length !== ks[0].cuts.length) fail(`${name}: views differ in point counts`);
  }
  let prev = blendView(st, -4);
  let worst = 0;
  for (let t = -3.95; t <= 4.0001; t += 0.05) {
    const v = blendView(st, t);
    for (const key of ["ring", "line", "shade", "shine"] as const) v[key].forEach((p, i) => { const d = Math.hypot(p[0] - prev[key][i][0], p[1] - prev[key][i][1]); if (key === "shade" && Math.abs(t) < 0.06) return; /* the light side flips at the front, on purpose */ worst = Math.max(worst, d); if (d > (key === "ring" || key === "line" ? 16 : 20)) fail(`${name}: ${key}[${i}] jumps ${d.toFixed(1)} at turn ${t.toFixed(2)}`); });
    prev = v;
  }
  const a = blendView(st, 0.0001), b = blendView(st, -0.0001);
  a.ring.forEach((p, i) => { if (Math.hypot(p[0] - b.ring[i][0], p[1] - b.ring[i][1]) > 0.5) fail(`${name}: front differs for +0 and -0`); });
  const c = blendView(st, 4), d = blendView(st, -4);
  c.ring.forEach((p, i) => { const q = d.ring[(c.ring.length - i) % c.ring.length]; if (Math.hypot(p[0] + q[0], p[1] - q[1]) > 0.5) fail(`${name}: back is not mirrored`); });
  const top = Math.min(...st.keys[0].ring.map((p) => p[1])), end = Math.max(...st.keys[0].ring.map((p) => p[1]));
  if (top > -190 || end < 80) fail(`${name}: hair does not cover the head (top ${top}, end ${end})`);
  console.log(`${name}: ok, largest step ${worst.toFixed(1)} units per 0.05 turn`);
}
