// Run: npx tsx reports/agent-1/round-4/paths.ts > paths.svg   (then convert to JPG)
// Draws the real paths of hand and head for one talk gesture (voice of test-line-en) and for one turn round,
// to check arcs (no straight lines) and overlap (the parts do not move together).
import { readFileSync } from "node:fs";
import { buildTimeline } from "../../../src/character/actions.ts";
import { solve } from "../../../src/character/pose.ts";
import { derive } from "../../../src/character/proportions.ts";
import { speechStress } from "../../../src/face/stress.ts";
import { NORA } from "../../../src/shared/cast.ts";

const cues = JSON.parse(readFileSync("public/audio/test-line-en.cues.json", "utf8"));
const d = derive("adult");
const ssc = 1;
const W = 1600, H = 940;
let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="sans-serif"><rect width="${W}" height="${H}" fill="#f6f1e6"/>`;
const text = (x: number, y: number, t: string, s = 18, c = "#333", w = "normal") => (svg += `<text x="${x}" y="${y}" font-size="${s}" fill="${c}" font-weight="${w}">${t}</text>`);
const hue = (t: number) => `hsl(${Math.round(240 - 240 * t)} 70% 42%)`;

type Pt = { f: number; x: number; y: number };
function panelPaths(ox: number, oy: number, w: number, h: number, title: string, a: Pt[], b: Pt[], la: string, lb: string) {
  svg += `<rect x="${ox}" y="${oy}" width="${w}" height="${h}" fill="#fffdf8" stroke="#bbb"/>`;
  text(ox + 12, oy + 26, title, 20, "#222", "bold");
  const all = [...a, ...b];
  if (all.length === 0) return;
  const x0 = Math.min(...all.map((p) => p.x)), x1 = Math.max(...all.map((p) => p.x));
  const y0 = Math.min(...all.map((p) => p.y)), y1 = Math.max(...all.map((p) => p.y));
  const k = Math.min((w - 60) / (x1 - x0 || 1), (h - 110) / (y1 - y0 || 1), 12);
  const X = (p: Pt) => ox + 30 + (p.x - x0) * k, Y = (p: Pt) => oy + 60 + (p.y - y0) * k;
  for (const [pts, label, off] of [[a, la, 0], [b, lb, 1]] as const) {
    for (let i = 1; i < pts.length; i++) svg += `<line x1="${X(pts[i - 1])}" y1="${Y(pts[i - 1])}" x2="${X(pts[i])}" y2="${Y(pts[i])}" stroke="${hue(i / pts.length)}" stroke-width="3"/>`;
    pts.forEach((p, i) => { if (i % 4 === 0) svg += `<circle cx="${X(p)}" cy="${Y(p)}" r="3.4" fill="${hue(i / pts.length)}" stroke="#222" stroke-width="0.6"/>`; });
    if (label) text(ox + 14 + off * 260, oy + h - 14, `${label}: dots every 4 frames, blue first, red last (scale x${k.toFixed(1)})`, 12, "#555");
  }
}
function series(ox: number, oy: number, w: number, h: number, title: string, lines: { name: string; v: number[]; c: string }[], f0: number, step = 1) {
  svg += `<rect x="${ox}" y="${oy}" width="${w}" height="${h}" fill="#fffdf8" stroke="#bbb"/>`;
  text(ox + 12, oy + 26, title, 20, "#222", "bold");
  lines.forEach((ln, n) => {
    const lo = Math.min(...ln.v), hi = Math.max(...ln.v);
    const pts = ln.v.map((v, i) => `${ox + 30 + (i / (ln.v.length - 1)) * (w - 60)},${oy + 70 + (1 - (v - lo) / (hi - lo || 1)) * (h - 130)}`).join(" ");
    svg += `<polyline points="${pts}" fill="none" stroke="${ln.c}" stroke-width="2.6"/>`;
    text(ox + 16 + n * 190, oy + h - 14, `■ ${ln.name}`, 14, ln.c);
  });
  text(ox + w - 200, oy + 26, `frames ${f0} to ${f0 + (lines[0].v.length - 1) * step}`, 13, "#666");
}

// ---- gesture: Nora talks to the voice; frames 30..210 ----
{
  const keys = [{ frame: 0, action: "talk" as const, view: "quarter" as const }];
  const tl = buildTimeline(NORA, keys, { x: 0, facing: "right", scale: 1, speed: 360, stress: (f) => speechStress(cues, f, 0) });
  const F: number[] = []; for (let f = 70; f <= 250; f++) F.push(f);
  const S = F.map((f) => ({ f, now: tl.at(f), S: solve(tl.at(f).params, d) }));
  const hand: Pt[] = S.map(({ f, now, S }) => ({ f, x: now.x + now.dir * ssc * S.wrists[0].x, y: ssc * S.wrists[0].y }));
  const head: Pt[] = S.map(({ f, now, S }) => ({ f, x: now.x + now.dir * ssc * S.pivot.x, y: ssc * S.pivot.y }));
  panelPaths(20, 20, 390, 440, "Gesture: hand path", hand, [], "hand", "");
  panelPaths(410, 20, 390, 440, "Gesture: head path", head, [], "head", "");
  series(820, 20, 760, 440, "Gesture: the parts move one after the other (overlap)", [
    { name: "voice", v: F.map((f) => speechStress(cues, f, 0)), c: "#888" },
    { name: "hand height", v: S.map(({ S }) => -S.wrists[0].y), c: "#c0392b" },
    { name: "chest lean", v: S.map(({ S }) => S.lean), c: "#2874a6" },
    { name: "head angle", v: S.map(({ S }) => S.headAngle), c: "#1e8449" },
  ], F[0]);
}
// ---- turn: Nora turns from quarter facing right to quarter facing left ----
{
  const keys = [{ frame: 0, action: "stand" as const, view: "quarter" as const, facing: "right" as const }, { frame: 30, action: "stand" as const, view: "quarter" as const, facing: "left" as const }];
  const tl = buildTimeline(NORA, keys, { x: 0, facing: "right", scale: 1, speed: 360 });
  const F: number[] = []; for (let f = 20; f <= 110; f++) F.push(f);
  const S = F.map((f) => ({ f, now: tl.at(f), S: solve(tl.at(f).params, d) }));
  const hand: Pt[] = S.map(({ f, now, S }) => ({ f, x: now.x + now.dir * ssc * S.wrists[0].x, y: ssc * S.wrists[0].y }));
  const head: Pt[] = S.map(({ f, now, S }) => ({ f, x: now.x + now.dir * ssc * S.pivot.x, y: ssc * S.pivot.y }));
  panelPaths(20, 480, 390, 440, "Turn: hand path", hand, [], "hand", "");
  panelPaths(410, 480, 390, 440, "Turn: head path", head, [], "head", "");
  const bodyTurn = S.map(({ now, S }) => now.dir * 2 * S.side);
  const headTurn = S.map(({ now, S }, i) => { const b = bodyTurn[i]; return now.headTurn ? b + (now.headTurn.value - b) * now.headTurn.weight : b; });
  series(820, 480, 760, 440, "Turn round: the head goes first, the body follows", [
    { name: "head turn", v: headTurn, c: "#1e8449" },
    { name: "body turn", v: bodyTurn, c: "#2874a6" },
    { name: "head height", v: S.map(({ S }) => -S.pivot.y), c: "#c0392b" },
  ], F[0]);
}
console.log(svg + "</svg>");
