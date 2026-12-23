// Run: npx tsx reports/agent-5/round-6/measure.ts   Measures the hand-drawn hair on the grid of docs/style/HEAD.md.
import { BOB } from "../../../src/hair/drawnData";
import type { V } from "../../../src/hair/drawnBlend";
const dense = (pts: V[]): V[] => { const out: V[] = []; const n = pts.length; for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; for (let k = 0; k < 20; k++) out.push([a[0] + (b[0] - a[0]) * k / 20, a[1] + (b[1] - a[1]) * k / 20]); } return out; };
const xAt = (poly: V[], y: number, side: "min" | "max") => { const xs = poly.filter(([, py]) => Math.abs(py - y) < 2).map(([x]) => x); return side === "min" ? Math.min(...xs) : Math.max(...xs); };
for (const [name, k] of [["front", 0], ["quarter", 1], ["side", 2], ["back", 4]] as const) {
  const p = dense(BOB.keys[k].ring);
  const top = Math.min(...p.map((q) => q[1])), end = Math.max(...p.map((q) => q[1]));
  const wl = Math.min(...p.filter((q) => q[1] > 0 && q[1] < 160).map((q) => q[0])), wr = Math.max(...p.filter((q) => q[1] > 0 && q[1] < 160).map((q) => q[0]));
  console.log(name.padEnd(8), `top ${top.toFixed(0)}`, `y-100: ${xAt(p, -100, "min").toFixed(0)} / ${xAt(p, -100, "max").toFixed(0)}`, `y-50: ${xAt(p, -50, "min").toFixed(0)} / ${xAt(p, -50, "max").toFixed(0)}`, `widest ${wl.toFixed(0)} / ${wr.toFixed(0)}`, `ends ${end.toFixed(0)}`);
}
