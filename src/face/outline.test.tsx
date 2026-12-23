// Run with: npx tsx src/face/outline.test.tsx
// Renders the real Face to SVG text, reads every shape and checks that no point is outside the head.
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { HEAD_PATH } from "../shared/head";
import { NORA, LEO, ROSA } from "../shared/cast";
import type { CharacterDesign, Expression, RhubarbCue } from "../shared/types";
import { Face } from "./Face";

type Pt = [number, number];
type M = [number, number, number, number, number, number]; // a b c d e f
const I: M = [1, 0, 0, 1, 0, 0];
const mul = (m: M, n: M): M => [
  m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1],
  m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3],
  m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5],
];
const apply = (m: M, [x, y]: Pt): Pt => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];

const parseTransform = (text: string | undefined): M => {
  let m = I;
  if (!text) return m;
  for (const [, name, args] of text.matchAll(/(\w+)\(([^)]*)\)/g)) {
    const v = args.trim().split(/[\s,]+/).map(Number);
    if (name === "translate") m = mul(m, [1, 0, 0, 1, v[0], v[1] ?? 0]);
    else if (name === "scale") m = mul(m, [v[0], 0, 0, v[1] ?? v[0], 0, 0]);
    else if (name === "rotate") {
      const r = (v[0] * Math.PI) / 180;
      m = mul(m, [Math.cos(r), Math.sin(r), -Math.sin(r), Math.cos(r), 0, 0]);
    } else throw new Error(`unknown transform ${name}`);
  }
  return m;
};

/** Points along an absolute path made of M L C Q Z. Curves are sampled, not just their control points. */
const pathPoints = (d: string): Pt[] => {
  const tokens = d.match(/[MLCQZ]|-?\d*\.?\d+(?:e-?\d+)?/g) ?? [];
  const out: Pt[] = [];
  let i = 0, cmd = "", cur: Pt = [0, 0], start: Pt = [0, 0];
  const num = () => Number(tokens[i++]);
  while (i < tokens.length) {
    if (/[MLCQZ]/.test(tokens[i])) cmd = tokens[i++];
    if (cmd === "Z") { cur = start; continue; }
    if (cmd === "M") { cur = [num(), num()]; start = cur; out.push(cur); cmd = "L"; }
    else if (cmd === "L") { cur = [num(), num()]; out.push(cur); }
    else if (cmd === "C") {
      const p1: Pt = [num(), num()], p2: Pt = [num(), num()], p3: Pt = [num(), num()];
      for (let s = 1; s <= 8; s++) {
        const t = s / 8, u = 1 - t;
        out.push([0, 1].map((k) => u * u * u * cur[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k]) as Pt);
      }
      cur = p3;
    } else if (cmd === "Q") {
      const p1: Pt = [num(), num()], p2: Pt = [num(), num()];
      for (let s = 1; s <= 8; s++) {
        const t = s / 8, u = 1 - t;
        out.push([0, 1].map((k) => u * u * cur[k] + 2 * u * t * p1[k] + t * t * p2[k]) as Pt);
      }
      cur = p2;
    }
  }
  return out;
};

const head = pathPoints(HEAD_PATH);
const inside = (p: Pt) => {
  let c = false;
  for (let i = 0, j = head.length - 1; i < head.length; j = i++) {
    const [xi, yi] = head[i], [xj, yj] = head[j];
    if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
};
const edgeDistance = (p: Pt) => {
  let best = Infinity;
  for (let i = 0; i < head.length; i++) {
    const a = head[i], b = head[(i + 1) % head.length];
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1)));
    best = Math.min(best, Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy));
  }
  return best;
};

const attr = (tag: string, name: string) => new RegExp(`(?:^|\\s)${name}="([^"]*)"`).exec(tag)?.[1];

/** Smallest distance of any drawn point to the head edge (negative = outside). */
let worstTag = "";
const margin = (svg: string) => {
  let worst = Infinity;
  worstTag = "";
  const stack: { m: M; skip: boolean; name: string }[] = [{ m: I, skip: false, name: "root" }];
  let inClip = 0;
  for (const [, close, name, rest, selfClose] of svg.matchAll(/<(\/?)([a-zA-Z]+)([^>]*?)(\/?)>/g)) {
    const top = stack[stack.length - 1];
    if (close) { if (name === "clipPath") inClip--; stack.pop(); continue; }
    const tag = ` ${rest}`;
    const m = mul(top.m, parseTransform(attr(tag, "transform")));
    const opacity = attr(tag, "opacity");
    // Things inside a clip are cut by it; the clip shape itself is checked.
    const skip = top.skip || (name === "g" && attr(tag, "clip-path") !== undefined) || (opacity !== undefined && Number(opacity) <= 0.02);
    if (name === "clipPath") inClip++;
    if (name === "defs" || name === "radialGradient" || name === "linearGradient") { if (!selfClose) stack.push({ m, skip: true, name }); continue; }
    let points: Pt[] = [];
    const n = (k: string) => Number(attr(tag, k) ?? 0);
    if (name === "path") points = pathPoints(attr(tag, "d") ?? "");
    else if (name === "ellipse" || name === "circle") {
      const rx = name === "circle" ? n("r") : n("rx"), ry = name === "circle" ? n("r") : n("ry");
      for (let k = 0; k < 24; k++) points.push([n("cx") + rx * Math.cos((k / 24) * 6.2832), n("cy") + ry * Math.sin((k / 24) * 6.2832)]);
    } else if (name === "rect") {
      const x = n("x"), y = n("y"), w = n("width"), h = n("height");
      points = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]];
    }
    const inClipDefs = inClip > 0;
    if (points.length && (!skip || inClipDefs) && !(top.skip && !inClipDefs)) {
      const stroke = Number(attr(tag, "stroke-width") ?? 0) / 2;
      for (const p of points) {
        const q = apply(m, p);
        const d = (inside(q) ? 1 : -1) * edgeDistance(q) - stroke;
        if (d < worst) { worst = d; worstTag = `${name} ${(attr(tag, "d") ?? "").slice(0, 60)} at (${q[0].toFixed(0)}, ${q[1].toFixed(0)})`; }
      }
    }
    if (!selfClose) stack.push({ m, skip: name === "clipPath" ? false : skip, name });
  }
  return worst;
};

const cues: RhubarbCue[] = JSON.parse(readFileSync("public/audio/test-line-en.cues.json", "utf8"));
const designs: CharacterDesign[] = [NORA, LEO, ROSA];
const expressions: Expression[] = ["neutral", "surprise", "smile", "delight", "worry", "anger", "shout", "sideEye"];

let worst = Infinity, worstCase = "", cases = 0, outside = 0;
for (const turn of [-1, -0.5, 0, 0.5, 1]) {
  for (const design of designs) {
    for (const expression of expressions) {
      for (const frame of [100, 143, 181, 233, 300, 420, 515, 549]) {
        const svg = renderToStaticMarkup(
          <svg>
            <Face design={design} frame={frame} turn={turn} cues={cues} listening={frame % 2 === 0} seed="outline"
              expressions={[{ frame: -60, expression }]} gaze={{ x: turn, y: 0.3 }} />
          </svg>,
        );
        const d = margin(svg);
        cases++;
        if (d < 0) outside++;
        if (d < worst) { worst = d; worstCase = `turn ${turn}, ${design.id}, ${expression}, frame ${frame}; ${worstTag}`; }
      }
    }
  }
}
console.log(`${outside === 0 ? "PASS" : "FAIL"}  head outline: ${cases} faces checked (5 turns x 3 characters x 8 expressions x 8 frames, speaking and listening); smallest margin to the outline ${worst.toFixed(1)} px (${worstCase}); faces with a point outside: ${outside}`);
process.exit(outside === 0 ? 0 : 1);
