import { useId, type ReactElement } from "react";
import type { CharacterDesign } from "../shared/types";
import { mix, n2 } from "../face/color";
import { clamp, monotone, shapeFrom, silhouettePoints, skullOf, smooth, surface, type Key, type Shape } from "../face/geometry";

/**
 * Hats on the same head solid as the hair: a dome a little bigger than the skull, cut by a band line that depends on the
 * angle round the head. `policeCap` has a flat, wide top and a badge, `baseballCap` six panels and a visor, `beanie` knit ribs
 * and a cuff. Drawn over the hair, in head space, never mirrored.
 */
type Pt = [number, number];
const DEG = Math.PI / 180;
const P2 = ([x, y]: Pt) => `${n2(x)} ${n2(y)}`;
const polyPath = (pts: Pt[]) => `M ${pts.map(P2).join(" L ")} Z`;

type Kind = NonNullable<CharacterDesign["hat"]>["kind"];
const SPEC: Record<Kind, { lift: number; T: number; topT: number; yEnd: number; band: [number, number][] }> = {
  baseballCap: { lift: 30, T: 18, topT: 8, yEnd: -40, band: [[0, -98], [60, -94], [100, -84], [140, -76], [180, -70]] },
  policeCap: { lift: 34, T: 20, topT: 30, yEnd: -40, band: [[0, -104], [60, -100], [100, -94], [140, -90], [180, -88]] },
  beanie: { lift: 26, T: 24, topT: 6, yEnd: 10, band: [[0, -80], [60, -74], [100, -58], [140, -44], [180, -38]] },
};

const domeOf = (design: CharacterDesign, kind: Kind): Shape => {
  const sp = SPEC[kind];
  const sk = skullOf(design);
  const rows: Key[] = [];
  const mapY = (yh: number) => (yh >= -100 ? yh : -100 + (yh + 100) * (90 / (90 + sp.lift)));
  const hs: number[] = [];
  for (let i = 0; i <= 9; i++) hs.push(-190 - sp.lift + ((90 + sp.lift) * i) / 10);
  for (const y of [-100, -60, -20, 20]) hs.push(y);
  for (const yh of hs) {
    if (yh > sp.yEnd + 30) continue;
    const ys = mapY(yh);
    const g = sk.at(ys);
    const topK = smooth((-120 - ys) / 70);
    const T = sp.T + (sp.topT - sp.T) * 0 + sp.topT * topK;
    const apex = smooth((ys + 190) / 24);
    rows.push([yh, (g.a + T) * apex, (g.zf + T) * apex, (g.zb + T) * apex]);
  }
  rows[0] = [rows[0][0], 0, 0, 0];
  rows.push([sp.yEnd + 36, 0, 0, 0]);
  return shapeFrom(rows);
};

export const Hat = ({ design, ow, turn, layer, sway = 0 }: { design: CharacterDesign; ow: number; turn: number; layer: "back" | "front"; sway?: number }) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const hat = design.hat;
  if (!hat) return null;
  const sp = SPEC[hat.kind];
  const vol = domeOf(design, hat.kind);
  const f = monotone(sp.band.map((p) => p[0]), sp.band.map((p) => p[1]));
  const edge = (phi: number) => f(Math.abs((((phi / DEG + 180) % 360) + 360) % 360 - 180));
  const th = clamp(turn, -4, 4) * (Math.PI / 4);
  const c = Math.cos(th), s = Math.sin(th);
  const line = mix(hat.color, "#000000", 0.5);
  const hatMain = hat.color;

  // Visor of the cap: a flat shape in front, drawn in the layer where its middle is.
  const visor = hat.kind === "baseballCap" || hat.kind === "policeCap";
  const vis3d = (phi: number, L: number, drop: number) => {
    const g = vol.at(edge(phi));
    const X = (g.a - 4 + L) * Math.sin(phi), Z = (Math.max(g.zf, 10) - 4 + L) * Math.cos(phi);
    const depth = Z * c - X * s;
    return { x: X * c + Z * s, y: edge(phi) + drop + 0.1 * depth, depth };
  };
  const visorPts = (): { pts: Pt[]; depth: number } => {
    const span = hat.kind === "policeCap" ? 52 : 58, len = hat.kind === "policeCap" ? 38 : 64;
    const pts: Pt[] = [];
    let d = 0;
    for (let i = 0; i <= 14; i++) { const p = vis3d((-span + (2 * span * i) / 14) * DEG, 0, 0); pts.push([p.x, p.y]); }
    for (let i = 14; i >= 0; i--) {
      const phi = (-span + (2 * span * i) / 14) * DEG;
      const k = Math.pow(Math.cos((phi / (span * DEG)) * 1.25), 0.7);
      const p = vis3d(phi, len * k, 10 * k);
      pts.push([p.x, p.y]);
      d += p.depth;
    }
    return { pts, depth: d / 15 };
  };

  if (layer === "back") {
    if (!visor) return null;
    const v = visorPts();
    if (v.depth >= 0) return null;
    return <path d={polyPath(v.pts)} fill={mix(hatMain, "#000000", 0.2)} stroke={line} strokeWidth={ow} strokeLinejoin="round" />;
  }

  // The dome: lower edge along the band line, then up the silhouette.
  const samples: { x: number; y: number; v: number }[] = [];
  const centre = -th;
  for (let k = -90; k <= 90; k++) {
    const phi = centre + k * 2 * DEG;
    const y = edge(phi);
    const p = surface(vol, turn, phi, y);
    samples.push({ x: p.x + sway * 0.25, y, v: p.v });
  }
  let lo = 90, hi = 90;
  while (lo > 0 && samples[lo - 1].v > 0) lo--;
  while (hi < samples.length - 1 && samples[hi + 1].v > 0) hi++;
  const arc: Pt[] = samples.slice(lo, hi + 1).map((q) => [q.x, q.y]);
  const { right, left } = silhouettePoints(vol, turn, 90);
  const yR = arc[arc.length - 1][1], yL = arc[0][1];
  const poly: Pt[] = [...arc, ...right.filter(([, y]) => y <= yR).reverse(), ...left.filter(([, y]) => y <= yL)];
  const dome = polyPath(poly);
  const out: ReactElement[] = [];
  const onSurf = (pts: { phi: number; y: number }[], h: number, minV = 0.15): Pt[][] => {
    const runs: Pt[][] = []; let cur: Pt[] = [];
    for (const { phi, y } of pts) { const p = surface(vol, turn, phi, y, h); if (p.v > minV) cur.push([p.x, y]); else { if (cur.length > 1) runs.push(cur); cur = []; } }
    if (cur.length > 1) runs.push(cur);
    return runs;
  };
  const path = (pts: Pt[]) => `M ${pts.map(P2).join(" L ")}`;
  const top = -190 - sp.lift;

  out.push(<path key="dome" d={dome} fill={hatMain} stroke={line} strokeWidth={ow} strokeLinejoin="round" />);
  out.push(<path key="shade" d={dome} fill={`url(#${uid}-g)`} />);
  const clipped: ReactElement[] = [];
  if (hat.kind === "baseballCap") {
    for (let i = 0; i < 6; i++) {
      const a = (i * 60 + 30) * DEG;
      const pts = Array.from({ length: 12 }, (_, j) => ({ phi: a, y: top + 4 + ((edge(a) - top - 4) * j) / 11 }));
      onSurf(pts, 1).forEach((r, k) => clipped.push(<path key={`s${i}-${k}`} d={path(r)} fill="none" stroke={line} strokeWidth={2.2} opacity={0.55} strokeLinecap="round" />));
    }
    const b = surface(vol, turn, 0, top + 3, 0);
    clipped.push(<circle key="btn" cx={n2(b.x)} cy={top + 5} r={9} fill={hat.shade} stroke={line} strokeWidth={2} />);
  } else if (hat.kind === "policeCap") {
    // Flat top edge, a dark band and a badge.
    const bandPts = Array.from({ length: 61 }, (_, i) => ({ phi: centre + (i - 30) * 3 * DEG, y: edge(centre + (i - 30) * 3 * DEG) - 16 }));
    onSurf(bandPts, 1.5).forEach((r, k) => clipped.push(<path key={`b${k}`} d={path(r)} fill="none" stroke={mix(hat.color, "#000000", 0.35)} strokeWidth={13} opacity={0.9} />));
    const topEdge = Array.from({ length: 61 }, (_, i) => ({ phi: centre + (i - 30) * 3 * DEG, y: top + 36 }));
    onSurf(topEdge, 1.5).forEach((r, k) => clipped.push(<path key={`t${k}`} d={path(r)} fill="none" stroke={hat.shade} strokeWidth={3} opacity={0.8} />));
    const bp = surface(vol, turn, 0, -148, 2);
    if (bp.v > 0.3) {
      const w = 15 * clamp(bp.v, 0.3, 1);
      clipped.push(<path key="badge" d={`M ${n2(bp.x - w)} -158 L ${n2(bp.x + w)} -158 L ${n2(bp.x + w)} -140 Q ${n2(bp.x)} -122 ${n2(bp.x - w)} -140 Z`} fill="#d9b24a" stroke="#8a6a1f" strokeWidth={2} />);
    }
  } else {
    // Knit ribs and a cuff.
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2 - Math.PI;
      const pts = Array.from({ length: 10 }, (_, j) => ({ phi: a, y: top + 6 + ((edge(a) - 24 - top - 6) * j) / 9 }));
      onSurf(pts, 1, 0.2).forEach((r, k) => clipped.push(<path key={`r${i}-${k}`} d={path(r)} fill="none" stroke={hat.shade} strokeWidth={3.2} opacity={0.5} strokeLinecap="round" />));
    }
    const cuff = Array.from({ length: 61 }, (_, i) => ({ phi: centre + (i - 30) * 3 * DEG, y: edge(centre + (i - 30) * 3 * DEG) - 12 }));
    onSurf(cuff, 2, 0.05).forEach((r, k) => clipped.push(<path key={`c${k}`} d={path(r)} fill="none" stroke={mix(hat.color, "#000000", 0.18)} strokeWidth={26} />));
    onSurf(cuff.map((q) => ({ ...q, y: q.y - 13 })), 2, 0.05).forEach((r, k) => clipped.push(<path key={`cl${k}`} d={path(r)} fill="none" stroke={line} strokeWidth={2} opacity={0.6} />));
    const pom = surface(vol, turn, 0, top, 0);
    clipped.push(<circle key="pom" cx={n2(pom.x)} cy={top - 4} r={20} fill={mix(hat.color, "#ffffff", 0.25)} stroke={line} strokeWidth={ow} />);
  }
  out.push(<g key="det" clipPath={`url(#${uid}-c)`}>{clipped}</g>);
  out.push(<path key="edge" d={`M ${arc.map(P2).join(" L ")}`} fill="none" stroke={line} strokeWidth={ow} strokeLinejoin="round" />);
  if (visor) {
    const v = visorPts();
    if (v.depth >= 0) out.push(<path key="visor" d={polyPath(v.pts)} fill={mix(hatMain, "#000000", 0.12)} stroke={line} strokeWidth={ow} strokeLinejoin="round" />);
  }
  return (
    <g>
      <defs>
        <clipPath id={`${uid}-c`}><path d={dome} /></clipPath>
        <linearGradient id={`${uid}-g`} x1="0" y1="0" x2="1" y2="0.2">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.14" />
          <stop offset="0.45" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="1" stopColor="#000000" stopOpacity="0.3" />
        </linearGradient>
      </defs>
      {out}
    </g>
  );
};
