// Run: npx tsx src/hair/strands.test.ts
// Hair engine (round 7):
//  1. Same input, same strands (no flicker): two calls with the same frame give equal paths.
//  2. The strands do not change with the frame, only the tip ripple (at most 4 units per point).
//  3. Between two turns that are 0.05 apart the strands move little (no jumps).
//  4. Every style that has strand data gives the number of strands it asks for.
import { DRAWN } from "./drawn";
import { blendView } from "./drawnBlend";
import { strandsOf } from "./strands";

const fail = (m: string): never => { throw new Error(m); };
const nums = (d: string) => (d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
for (const [name, st] of Object.entries(DRAWN)) {
  if (!st?.strands) continue;
  const v = blendView(st, 0.4);
  const a = strandsOf(v, st.strands, name, 10, 0);
  const b = strandsOf(v, st.strands, name, 10, 0);
  if (JSON.stringify(a) !== JSON.stringify(b)) fail(`${name}: strands differ between two calls`);
  const want = st.strands.flow.kind === "fall" ? st.strands.count * st.strands.flow.paths.length : st.strands.count;
  if (a.length !== want) fail(`${name}: ${a.length} strands, wanted ${want}`);
  const c = strandsOf(v, st.strands, name, 11, 0);
  for (let i = 0; i < a.length; i++) {
    const p = nums(a[i].d), q = nums(c[i].d);
    if (p.length !== q.length) fail(`${name}: strand ${i} changes its shape between frames`);
    p.forEach((x, k) => { if (Math.abs(x - q[k]) > 4) fail(`${name}: strand ${i} jumps ${Math.abs(x - q[k]).toFixed(1)} between frames`); });
  }
  let worst = 0;
  for (let t = -3.95; t < 3.95; t += 0.05) {
    const s1 = strandsOf(blendView(st, t), st.strands, name, 0, 0), s2 = strandsOf(blendView(st, t + 0.05), st.strands, name, 0, 0);
    s1.forEach((s, i) => { const p = nums(s.d), q = nums(s2[i].d); p.forEach((x, k) => { worst = Math.max(worst, Math.abs(x - q[k])); }); });
  }
  if (worst > 40) fail(`${name}: a strand point moves ${worst.toFixed(1)} units for a turn of 0.05`);
  console.log(`${name}: ${a.length} strands, largest step per 0.05 turn ${worst.toFixed(1)}`);
}
