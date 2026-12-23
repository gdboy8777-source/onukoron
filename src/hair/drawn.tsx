import { useId } from "react";
import { useCurrentFrame } from "remotion";
import { Strands } from "./strands";
import type { CharacterDesign } from "../shared/types";
import { mix, n2 } from "../face/color";
import { clamp, outlinePath, skullOf } from "../face/geometry";
import { BOB, ROSA_STYLE, SAM_STYLE } from "./drawnData";
import { blendView, type DrawnStyle, type ViewSpec, type V } from "./drawnBlend";

/**
 * Hair drawn by hand, as an animator draws it from a model sheet (docs/style/HEAD.md): a few big closed curves
 * per view, the same number of points in the same order, blended for every turn. Head space. The data is in drawnData.ts.
 *
 * Two layers, as the head is built: `DrawnBack` is the whole mass behind the skull; `DrawnFront` is only what lies
 * over the skull: the part above the hairline (and, seen from behind, the whole mass).
 */

const darker = (c: string, k = 0.42) => mix(c, "#000000", k);
const lighter = (c: string, k = 0.24) => mix(c, "#ffffff", k);
const P2 = ([x, y]: V) => `${n2(x)} ${n2(y)}`;

/** Smooth curve through points (Catmull-Rom as Beziers); `corners` use the chord on their own side as the tangent. */
export const curve = (pts: V[], corners: ReadonlySet<number> | null, closed: boolean): string => {
  const n = pts.length;
  if (n < 3) return `M ${pts.map(P2).join(" L ")}`;
  const at = (i: number) => (closed ? pts[((i % n) + n) % n] : pts[clamp(i, 0, n - 1)]);
  const segs = closed ? n : n - 1;
  let d = `M ${P2(pts[0])}`;
  for (let i = 0; i < segs; i++) {
    const a = at(i), b = at(i + 1);
    const ca = corners?.has(((i % n) + n) % n), cb = corners?.has((((i + 1) % n) + n) % n);
    const ta: V = ca ? [b[0] - a[0], b[1] - a[1]] : [(b[0] - at(i - 1)[0]) / 2, (b[1] - at(i - 1)[1]) / 2];
    const tb: V = cb ? [b[0] - a[0], b[1] - a[1]] : [(at(i + 2)[0] - a[0]) / 2, (at(i + 2)[1] - a[1]) / 2];
    d += ` C ${n2(a[0] + ta[0] / 3)} ${n2(a[1] + ta[1] / 3)} ${n2(b[0] - tb[0] / 3)} ${n2(b[1] - tb[1] / 3)} ${P2(b)}`;
  }
  return closed ? d + " Z" : d;
};

/** A tapering sliver along a quadratic curve: thin, wide in the middle, thin. */
const sliver = (c: V[], w: number): V[] => {
  const [a, m, b] = c;
  const L: V[] = [], R: V[] = [];
  const N = 9;
  for (let i = 0; i <= N; i++) {
    const u = i / N, v = 1 - u;
    const x = v * v * a[0] + 2 * u * v * m[0] + u * u * b[0], y = v * v * a[1] + 2 * u * v * m[1] + u * u * b[1];
    const dx = 2 * v * (m[0] - a[0]) + 2 * u * (b[0] - m[0]), dy = 2 * v * (m[1] - a[1]) + 2 * u * (b[1] - m[1]);
    const l = Math.hypot(dx, dy) || 1;
    const h = (w / 2) * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.8)), 0.8);
    L.push([x - (dy / l) * h, y + (dx / l) * h]); R.push([x + (dy / l) * h, y - (dx / l) * h]);
  }
  return [...L, ...R.reverse()];
};

/** The shine: a band along a line, thickest in the middle, pointed at the ends. */
const band = (c: V[], w: number): V[] => {
  const L: V[] = [], R: V[] = [];
  const n = c.length;
  c.forEach((p, i) => {
    const a = c[Math.max(0, i - 1)], b = c[Math.min(n - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    const h = (w / 2) * Math.sin(Math.PI * (i / (n - 1))) ** 0.7;
    L.push([p[0] - (dy / l) * h, p[1] + (dx / l) * h]); R.push([p[0] + (dy / l) * h, p[1] - (dx / l) * h]);
  });
  return [...L, ...R.reverse()];
};

const swayOf = (px: number, swing: number) => (y: number): number => px * swing * Math.pow(clamp((y + 60) / 280, 0, 1), 1.3);

type Common = { design: CharacterDesign; ow: number; turn: number; sway: number; style: DrawnStyle };

/** The flat shapes on the hair: one dark, one light, hard edges, plus a few big cuts that split it into clumps. */
const Decor = ({ v, design, ow, style, sway }: { v: ViewSpec; design: CharacterDesign; ow: number; style: DrawnStyle; sway: number }) => {
  const frame = useCurrentFrame();
  const k = design.hair;
  const lum = (parseInt(k.slice(1, 3), 16) + parseInt(k.slice(3, 5), 16) + parseInt(k.slice(5, 7), 16)) / 3;
  const light = lum > 150;
  const cutTone = light ? darker(design.hairShade, 0.3) : darker(k, 0.55);
  return (
    <g>
      <path d={curve(v.shade, null, true)} fill={mix(k, "#000000", 0.3)} />
      {style.strands ? <Strands v={v} s={style.strands} design={design} ow={ow} frame={frame} sway={sway} seed={design.id} /> : null}
      <path d={curve(band(v.shine, style.shineW ?? 17), null, true)} fill={lighter(design.hairShade, 0.12)} />
      {v.shine2 ? <path d={curve(band(v.shine2, 9), null, true)} fill={lighter(design.hairShade, 0.12)} /> : null}
      {v.cuts.map((c, i) => <path key={i} d={curve(sliver(c, ow * (style.cutW ?? 1.9)), null, true)} fill={cutTone} opacity={light ? 0.6 : 0.85} />)}
    </g>
  );
};

const moved = (v: ViewSpec, dx: (y: number) => number): ViewSpec => {
  const m = (p: V): V => [p[0] + dx(p[1]), p[1]];
  return { ring: v.ring.map(m), line: v.line.map(m), shine: v.shine.map(m), shine2: v.shine2?.map(m), shade: v.shade.map(m), cuts: v.cuts.map((c) => c.map(m)) };
};

/** All the hair that is behind the head. */
export const DrawnBack = ({ design, ow, turn, sway, style }: Common) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const v = moved(blendView(style, turn), swayOf(sway, style.swing));
  const outline = curve(v.ring, style.corners, true);
  return (
    <g>
      <defs><clipPath id={`${uid}-r`}><path d={outline} /></clipPath></defs>
      <path d={outline} fill={design.hair} />
      <g clipPath={`url(#${uid}-r)`}><Decor v={v} design={design} ow={ow} style={style} sway={sway} /></g>
      <path d={outline} fill="none" stroke={darker(design.hair)} strokeWidth={ow} strokeLinejoin="round" />
      {style.extraBack?.({ design, ow, turn, sway })}
    </g>
  );
};

/** The part over the skull: from the hairline up; seen from behind everything. */
export const DrawnFront = ({ design, ow, turn, sway, style }: Common) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const t = clamp(Math.abs(turn), 0, 4);
  const v = moved(blendView(style, turn), swayOf(sway, style.swing));
  const { joinL, joinR, corners } = style;
  const N = v.ring.length;
  const over: V[] = [];
  const overCorners = new Set<number>();
  for (let i = joinL, j = 0; ; i = (i + 1) % N, j++) {
    over.push(v.ring[i]);
    if (corners.has(i)) overCorners.add(j);
    if (i === joinR) break;
  }
  const rev = [...v.line].reverse();
  const polyPath = `M ${[...over, ...rev].map(P2).join(" L ")} Z`;
  const arc = curve(over, overCorners, false);
  const lineP = curve(v.line, null, false);
  const fillP = `${arc} L ${rev.map(P2).join(" L ")} Z`;
  const line = darker(design.hair);
  // Seen from behind the hairline is the lower edge of the hair: the whole outline is then drawn here.
  const behind = clamp((t - 2.2) / 1.3, 0, 1);
  const skull = outlinePath(skullOf(design), turn);
  const shadowTone = mix(design.skinShade, "#2a1208", 0.4);
  return (
    <g>
      <defs>
        <clipPath id={`${uid}-f`}><path d={polyPath} /></clipPath>
        <clipPath id={`${uid}-s`}><path d={skull} /></clipPath>
      </defs>
      {/* A flat shadow of the fringe on the forehead: on skin only. */}
      <g clipPath={`url(#${uid}-s)`}>
        <path d={lineP} transform="translate(0 9)" fill="none" stroke={shadowTone} strokeWidth={16} strokeLinejoin="round" opacity={0.3 * (1 - behind)} />
      </g>
      <path d={fillP} fill={design.hair} />
      <g clipPath={`url(#${uid}-f)`}><Decor v={v} design={design} ow={ow} style={style} sway={sway} /></g>
      <path d={arc} fill="none" stroke={line} strokeWidth={ow} strokeLinejoin="round" strokeLinecap="round" />
      <g clipPath={`url(#${uid}-s)`}>
        <path d={lineP} fill="none" stroke={line} strokeWidth={ow} strokeLinejoin="round" strokeLinecap="round" />
      </g>
      {behind > 0.01 ? <path d={curve(v.ring, corners, true)} fill="none" stroke={line} strokeWidth={ow} strokeLinejoin="round" opacity={behind} /> : null}
      {style.extraFront?.({ design, ow, turn, sway })}
    </g>
  );
};

/** The bun sits at the back of the top of the head: behind the head until the head turns past the profile. */
const Bun = ({ design, ow, turn, sway, front }: { design: CharacterDesign; ow: number; turn: number; sway: number; front: boolean }) => {
  const th = clamp(turn, -4, 4) * (Math.PI / 4);
  const Zb = 150, r = 72;
  const b = { x: -Zb * Math.sin(th) * 0.8 + sway * 0.3, y: -186, depth: -Zb * Math.cos(th) };
  if (front !== b.depth > 0.5) return null;
  const k = design.hair;
  const line = darker(k);
  return (
    <g>
      <circle cx={n2(b.x)} cy={b.y} r={r} fill={k} stroke={line} strokeWidth={ow} />
      <path d={`M ${n2(b.x - r * 0.1)} ${b.y - r + 3} Q ${n2(b.x + r * 0.95)} ${b.y - r * 0.2} ${n2(b.x + r * 0.5)} ${b.y + r * 0.8} Q ${n2(b.x + r * 0.62)} ${b.y} ${n2(b.x - r * 0.1)} ${b.y - r + 3} Z`} fill={mix(k, "#000000", 0.22)} />
      <path d={`M ${n2(b.x - r * 0.75)} ${b.y - r * 0.15} Q ${n2(b.x - r * 0.4)} ${b.y - r * 0.85} ${n2(b.x + r * 0.15)} ${b.y - r * 0.82} Q ${n2(b.x - r * 0.3)} ${b.y - r * 0.55} ${n2(b.x - r * 0.75)} ${b.y - r * 0.15} Z`} fill={lighter(k, 0.55)} />
      <path d={`M ${n2(b.x - r * 0.5)} ${b.y + r * 0.5} Q ${n2(b.x)} ${b.y - r * 0.3} ${n2(b.x + r * 0.55)} ${b.y + r * 0.45}`} fill="none" stroke={darker(k, 0.5)} strokeWidth={ow * 0.9} strokeLinecap="round" />
    </g>
  );
};

/** Styles that are drawn by hand. The others still use the computed hair in hair.tsx. */
export const DRAWN: Partial<Record<CharacterDesign["hairStyle"], DrawnStyle>> = { bob: BOB, short: SAM_STYLE, bun: { ...ROSA_STYLE, extraBack: (p) => <Bun {...p} front={false} />, extraFront: (p) => <Bun {...p} front /> } };
