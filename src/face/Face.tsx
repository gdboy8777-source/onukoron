import { useId } from "react";
import type { CharacterDesign, FaceProps } from "../shared/types";
import { mix, n2 } from "./color";
import type { ExprParams } from "./expressions";
import { Eye } from "./eye";
import { clamp, outlinePath, skullOf, smooth, viewOf, type View } from "./geometry";
import { lookOf, type Look } from "./look";
import type { MouthParams } from "./mouth";
import { Mouth } from "./mouthView";
import { faceStateAt, type FaceState } from "./state";

type Pt = [number, number];

/** Smooth open curve through points (Catmull-Rom as cubic Beziers). */
export const curve = (pts: Pt[]) => {
  if (pts.length < 2) return "";
  let d = `M ${n2(pts[0][0])} ${n2(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    d += ` C ${n2(p1[0] + (p2[0] - p0[0]) / 6)} ${n2(p1[1] + (p2[1] - p0[1]) / 6)} ${n2(p2[0] - (p3[0] - p1[0]) / 6)} ${n2(p2[1] - (p3[1] - p1[1]) / 6)} ${n2(p2[0])} ${n2(p2[1])}`;
  }
  return d;
};

const hull = (points: Pt[]): Pt[] => {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: Pt, a: Pt, b: Pt) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower: Pt[] = [];
  for (const q of p) { while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], q) <= 0) lower.pop(); lower.push(q); }
  const upper: Pt[] = [];
  for (const q of [...p].reverse()) { while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], q) <= 0) upper.pop(); upper.push(q); }
  return [...lower.slice(0, -1), ...upper.slice(0, -1)];
};
const poly = (pts: Pt[]) => `M ${pts.map(([x, y]) => `${n2(x)} ${n2(y)}`).join(" L ")} Z`;

// ---- brows ------------------------------------------------------------------------------------
/** A brow as one filled shape along the curved forehead: thick and dark at the inner end, thin and light at the outer end. */
const browShape = (pts: Pt[], thick: number[]) => {
  const top: Pt[] = [], bottom: Pt[] = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len, th = thick[i] / 2;
    top.push([pts[i][0] + nx * th, pts[i][1] + ny * th]);
    bottom.push([pts[i][0] - nx * th, pts[i][1] - ny * th]);
  }
  return poly([...top, ...bottom.reverse()]);
};

type BrowProps = { side: -1 | 1; lift: number; e: ExprParams; look: Look; P: View; P0: View; color: string };
const Brow = ({ side, lift, e, look, P, P0, color }: BrowProps) => {
  const inX = clamp(24 + e.bIn, 12, 40);
  const outX = look.eyeX + look.eyeRx * 1.12;
  const innerY = look.browY + 1 + lift + e.bTilt * 0.72;
  const outerY = look.browY + 3 + lift - e.bTilt * 0.48;
  const arch = Math.max(2, e.bArch + look.browArchBias);
  const pts: Pt[] = [], thick: number[] = [];
  const steps = 12;
  for (let i = 0; i <= steps; i++) {
    const u = i / steps;
    const x0 = side * (inX + (outX - inX) * u);
    // The outer end follows the temple, which lies further back than the forehead.
    const y = innerY + (outerY - innerY) * u - arch * 4 * u * (1 - u);
    pts.push([P.x(x0, y, 5), y]);
    const k = clamp(P.nv(x0, y) / Math.max(0.2, P0.nv(x0, y)), 0.3, 1.1);
    const th = (look.browThick + Math.max(0, e.bTilt) * 0.08) * (1 - 0.62 * u * u * u) * (0.7 + 0.3 * k) * (u < 0.15 ? 0.85 + u * 1 : 1);
    thick.push(Math.max(3.2, th * (1 - 0.15 * look.browStrength * 0 )));
  }
  const vis = Math.min(P.see(side * (inX + 20), innerY), 1);
  if (vis < 0.02) return null;
  return <path d={browShape(pts, thick)} fill={color} stroke={color} strokeWidth={2 + look.browStrength} strokeLinejoin="round" opacity={n2(vis)} />;
};

// ---- nose -------------------------------------------------------------------------------------
type NoseProps = { design: CharacterDesign; look: Look; P: View; flare: number; vis: number };

/** The place of the nose bridge edge at height y, for hiding the far eye behind it. */
const noseLayout = (look: Look) => {
  const h = look.noseH;
  const yN = look.eyeY - 14;
  const yTip = look.noseY + 30 * h;
  const yS = yTip + 11 + 2 * h;
  const yW = yTip - 7 * h;
  return { yN, yTip, yS, yW };
};

const Nose = ({ design, look, P, flare, vis }: NoseProps) => {
  const L = noseLayout(look);
  const len = look.noseLen, w = look.noseW * (1 + 0.1 * flare);
  const ww = 16.5 * w;
  const dz = (t: number) => 3 + (len - 3) * Math.pow(t, 1.3);
  const bw = (t: number) => (5 + 4 * t) * w;
  const yAt = (t: number) => L.yN + (L.yTip - L.yN) * t;
  const pt = (x0: number, y: number, z: number): Pt => [P.x(x0, y, z), y];
  const ts = [0, 0.2, 0.4, 0.6, 0.8, 0.93];
  const centre = ts.map((t) => pt(0, yAt(t), dz(t)));
  const edge = (s: number) => ts.map((t) => pt(s * bw(t), yAt(t), dz(t) * 0.9));
  // The contour that is drawn: the ridge edge in front views, the middle of the ridge in a profile.
  const ridge = (s: number) => ts.map((t) => pt(s * bw(t) * Math.max(0, P.c), yAt(t), dz(t) * (1 - 0.1 * Math.max(0, P.c))));
  const tip: Pt = pt(0, L.yTip + 1, len);
  const tipLow: Pt = pt(0, L.yTip + 8, len * 0.82);
  const columella: Pt = pt(0, L.yS - 2, len * 0.38);
  const sub: Pt = pt(0, L.yS, len * 0.2);
  const wing = (s: number): Pt => pt(s * ww, L.yW + 3, len * 0.5);
  const wingLow = (s: number): Pt => pt(s * ww * 0.86, L.yTip + 2, len * 0.38);
  const nostrilBase = (s: number): Pt => pt(s * 8 * w, L.yS - 1, len * 0.3);
  const root: Pt[] = [0, 0.3, 0.6, 1].map((t) => pt(0, yAt(t), -6)).concat([pt(0, L.yS, -6)]);
  const all: Pt[] = [...centre, ...edge(-1), ...edge(1), tip, tipLow, columella, sub, wing(-1), wing(1), wingLow(-1), wingLow(1), nostrilBase(-1), nostrilBase(1), ...root];
  const fill = poly(hull(all));

  // Two planes of the nose: the right one lies in shade (light from the upper left).
  const plane = (s: number) => poly([...centre, tip, tipLow, nostrilBase(s), wingLow(s), wing(s), ...edge(s).reverse()]);
  const planeSee = (s: number) => clamp(0.6 * P.c - s * 0.8 * P.s + 0.25, 0, 1);

  const far = P.turn > 0 ? 1 : -1;
  const at = smooth(Math.abs(P.yaw) / 0.5);
  const edgeFar = ridge(far);
  const farLine: Pt[] = [...edgeFar.slice(1), tip, tipLow, columella, sub];
  const under: Pt[] = [wingLow(-1), nostrilBase(-1), sub, nostrilBase(1), wingLow(1)];
  const nearWing = (s: number): Pt[] => [pt(s * bw(0.6), yAt(0.62), dz(0.62) * 0.9), wing(s), wingLow(s)];
  const near = -far;
  const nostrilR = (s: number) => (4.4 + 2 * flare) * clamp(P.nv(s * 9, L.yS) / 0.9, 0.2, 1);
  const strokeW = 2.4;
  const lineC = design.line;
  return (
    <g opacity={n2(vis)}>
      <path d={fill} fill={design.skin} />
      <path d={plane(1)} fill={design.skinShade} opacity={n2(0.42 * planeSee(1))} />
      <path d={plane(-1)} fill={design.skinShade} opacity={n2(0.1 * planeSee(-1) + 0.05)} />
      {at > 0.02 && <path d={curve(farLine)} fill="none" stroke={lineC} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" opacity={n2(0.74 * at)} />}
      {at > 0.02 && P.turn !== 0 && <path d={curve(nearWing(near))} fill="none" stroke={lineC} strokeWidth={2.2} strokeLinecap="round" opacity={n2(0.5 * at * smooth(P.nv(near * ww, L.yW) * 2))} />}
      <path d={curve(under)} fill="none" stroke={lineC} strokeWidth={strokeW} strokeLinecap="round" strokeLinejoin="round" opacity={n2(0.36 + 0.2 * at)} />
      {([-1, 1] as const).map((s) => {
        const nostril = nostrilBase(s);
        const see = P.see(s * 9, L.yS);
        return see > 0.05 ? <ellipse key={s} cx={n2(nostril[0])} cy={n2(L.yS - 5)} rx={n2(nostrilR(s))} ry={n2(2.8 + 0.7 * flare)} fill={lineC} opacity={n2(0.62 * see)} /> : null;
      })}
      <ellipse cx={n2(P.x(-3 * w, L.yTip - 5, len * 0.9))} cy={n2(L.yTip - 5)} rx={5} ry={3.2} fill="#ffffff" opacity={0.28} />
    </g>
  );
};

// ---- mouth in profile -------------------------------------------------------------------------
/** The lips seen from the side. Origin: the face line at the middle of the mouth; +x points out of the face. */
const ProfileMouth = ({ uid, design, m }: { uid: string; design: CharacterDesign; m: MouthParams }) => {
  const up = m.up, lo = Math.max(m.lo, m.up);
  const gap = lo - up;
  const pu = 7 * (0.7 + 0.3 * m.tu / 9), pl = 6 * (0.7 + 0.3 * m.tl / 12);
  const d = 5 + m.w * 0.3;
  const cl = clamp(m.cl, -18, 14);
  const tu = m.tu, tl = m.tl;
  const f = (a: number) => n2(a);
  const upper = `M -2 ${f(up - tu - 5)} C ${f(pu * 0.6)} ${f(up - tu - 4)} ${f(pu)} ${f(up - tu * 0.55)} ${f(pu * 0.92)} ${f(up)} C ${f(pu * 0.4)} ${f(up + 0.4)} ${f(-d * 0.5)} ${f(cl - 0.8)} ${f(-d)} ${f(cl)} C ${f(-d * 0.8)} ${f(cl - tu * 0.9)} ${f(-d * 0.4)} ${f(up - tu * 0.9)} -2 ${f(up - tu - 5)} Z`;
  const lower = `M ${f(pl * 0.9)} ${f(lo)} C ${f(pl)} ${f(lo + tl * 0.5)} ${f(pl * 0.8)} ${f(lo + tl + 1)} -1 ${f(lo + tl + 5)} C ${f(-d * 0.45)} ${f(lo + tl * 0.9 + 2)} ${f(-d * 0.8)} ${f(cl + tl * 0.7)} ${f(-d)} ${f(cl)} C ${f(-d * 0.5)} ${f(cl + 0.5)} ${f(pl * 0.4)} ${f(lo - 0.3)} ${f(pl * 0.9)} ${f(lo)} Z`;
  const inside = `M ${f(pu * 0.92)} ${f(up)} C ${f(pu * 0.4)} ${f(up + 0.4)} ${f(-d * 0.5)} ${f(cl - 0.8)} ${f(-d)} ${f(cl)} C ${f(-d * 0.5)} ${f(cl + 0.5)} ${f(pl * 0.4)} ${f(lo - 0.3)} ${f(pl * 0.9)} ${f(lo)} Z`;
  const seam = `M ${f(pu * 0.9)} ${f((up + lo) / 2)} C ${f(pu * 0.3)} ${f((up + lo) / 2)} ${f(-d * 0.5)} ${f(cl)} ${f(-d)} ${f(cl)}`;
  const dark = mix(design.line, "#1a0709", 0.7);
  const outline = mix(design.lip, design.line, 0.55);
  const clip = `${uid}-pm`;
  return (
    <g>
      <defs><clipPath id={clip}><path d={inside} /></clipPath></defs>
      {gap > 0.3 && (
        <>
          <path d={inside} fill={dark} />
          <g clipPath={`url(#${clip})`}>
            {m.teeth > 0.2 && <rect x={-4} y={f(up - 1)} width={pu + 6} height={f(Math.min(gap, 15 * m.teeth) + 1)} rx={3} fill="#fbf8f0" />}
            {m.tongue > 0.2 && <ellipse cx={-d * 0.35} cy={f(lo - 1)} rx={d * 0.5} ry={f(Math.min(gap * 0.45, 14) * m.tongue)} fill={mix(design.lip, "#e0807c", 0.6)} />}
          </g>
        </>
      )}
      <path d={upper} fill={mix(design.lip, "#000000", 0.14)} stroke={outline} strokeWidth={2} strokeLinejoin="round" />
      <path d={lower} fill={mix(design.lip, "#ffffff", 0.1)} stroke={outline} strokeWidth={2} strokeLinejoin="round" />
      <path d={seam} fill="none" stroke={mix(design.lip, "#1a0709", 0.7)} strokeWidth={2.6} strokeLinecap="round" opacity={clamp(1 - gap / 6, 0, 1)} />
      <ellipse cx={f(pl * 0.35)} cy={f(lo + tl * 0.5 + 1)} rx={2.4} ry={f(tl * 0.18)} fill="#ffffff" opacity={0.28} />
    </g>
  );
};

// ---- forehead ---------------------------------------------------------------------------------
const Forehead = ({ design, look, e, lift, P }: { design: CharacterDesign; look: Look; e: ExprParams; lift: number; P: View }) => {
  const lines = clamp(Math.max(e.crForehead, design.wrinkles * 0.42), 0, 1);
  const glab = clamp(Math.max(e.crGlab, design.wrinkles * 0.06), 0, 1);
  const y0 = look.browY - 34;
  return (
    <g fill="none" stroke={design.line} strokeLinecap="round" strokeWidth={2.2}>
      {lines > 0.02 && [0, 1, 2].map((i) => {
        const y = y0 - i * 15 + lift;
        const pts: Pt[] = [-1, -0.5, 0, 0.5, 1].map((u) => [P.x(u * (66 - i * 6), y, 4), y - 7 * (1 - u * u) * 0.9] as Pt);
        return <path key={i} d={curve(pts)} opacity={n2(0.34 * lines * (1 - i * 0.18))} />;
      })}
      {glab > 0.02 && [-1, 1].map((s) => (
        <path key={s} d={curve([[P.x(s * 9, look.browY + 6, 6), look.browY + 6], [P.x(s * 12, look.browY + 20, 6), look.browY + 20], [P.x(s * 8, look.browY + 34, 6), look.browY + 34]])} strokeWidth={2.8} opacity={n2(0.6 * glab * P.see(s * 10, look.browY + 20))} />
      ))}
    </g>
  );
};

// ---- the face ---------------------------------------------------------------------------------
/**
 * Features only: brows, eyes, lids, nose, mouth, cheeks, creases. No skull, no hair, no ears.
 * Every feature sits at a real place on the head solid (geometry.ts) and is turned with it, so they stay
 * on the head in every view. Pure function of its props: the same frame always draws the same picture.
 */
export const Face = (props: FaceProps) => {
  const { design } = props;
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const look = lookOf(design);
  const shape = skullOf(design);
  const turn = clamp(props.turn ?? 0, -4, 4);
  const P = viewOf(shape, turn);
  const P0 = viewOf(shape, 0);
  const s: FaceState = faceStateAt({ ...props, turn: clamp(turn, -1, 1) });
  const e = s.expr;
  const jaw = s.jaw;
  const far = turn > 0.02 ? 1 : turn < -0.02 ? -1 : 0;
  const at = Math.abs(P.yaw);

  const browColor = mix(mix(design.hair, design.line, 0.55), design.skinShade, 1.6 * (1 - look.browStrength));
  const cheek = clamp(e.blush, 0, 1);
  const smileLift = clamp((-e.m_cl - 1) / 14, 0, 1);
  const tremble = e.wet * Math.sin(props.frame * 1.9) * 1.4 + e.wet * Math.sin(props.frame * 0.7) * 0.8;
  const laughY = e.shake * (Math.abs(Math.sin(props.frame * 0.62)) * 7 - 2);
  const m: MouthParams = {
    ...s.mouth,
    w: s.mouth.w * look.mouthW,
    cl: s.mouth.cl + look.cornerShift,
    tu: s.mouth.tu * look.lipK,
    tl: s.mouth.tl * look.lipK + tremble,
    lo: Math.min(s.mouth.lo + laughY * 0.9 + tremble * 0.6, 180 - look.mouthY - jaw - s.mouth.tl * look.lipK),
  };
  const mouthY = look.mouthY + jaw + laughY * 0.5;
  const mouthCx = P.x(0, mouthY, 6);
  const wl = Math.max(1, mouthCx - P.x(-m.w, mouthY, 6));
  const wr = Math.max(1, P.x(m.w, mouthY, 6) - mouthCx);
  const profile = smooth((Math.abs(turn) - 1.3) / 0.4) * (Math.abs(turn) < 3 ? 1 : 0);
  const mouthSee = P.see(0, mouthY) * (1 - profile) + 0;
  const profSee = profile * smooth((130 - (at * 180) / Math.PI) / 25);

  const lidCover = e.eCover + s.life.cover + look.lid * 0.12 * (1 - clamp((e.eOpen - 1.03) * 4, 0, 1));
  const eyeScale = (side: -1 | 1) => clamp(P.nv(side * look.eyeX, look.eyeY) / Math.max(0.4, P0.nv(side * look.eyeX, look.eyeY)), 0.2, 1.08);
  const eyeFor = (side: -1 | 1) => {
    const see = P.see(side * look.eyeX, look.eyeY);
    if (see < 0.03) return null;
    return (
      <g key={`eye${side}`} opacity={n2(see)} transform={`translate(${n2(P.x(side * look.eyeX, look.eyeY, 3))} ${look.eyeY}) scale(${n2(side * eyeScale(side))} 1)`}>
        <Eye
          uid={`${id}${side < 0 ? "L" : "R"}`} design={design} look={look} e={e} blink={s.blink}
          cover={lidCover} gaze={s.gaze} flip={side < 0} near={0}
          crow={clamp(Math.max(e.crCrow, design.wrinkles * 0.55), 0, 1)}
          bags={clamp(Math.max(e.crBags, design.wrinkles * 0.7), 0, 1)}
        />
      </g>
    );
  };

  // The nose bridge hides the inner corner of the far eye.
  const NL = noseLayout(look);
  const tEye = clamp((look.eyeY - NL.yN) / (NL.yTip - NL.yN), 0, 1);
  const bridgeX = P.x(far * (5 + 4 * tEye) * look.noseW, look.eyeY, 3 + (look.noseLen - 3) * Math.pow(tEye, 1.3) * 0.9);
  const clipId = `${id}-bridge`;
  const bridgeClip = far !== 0 && at > 0.1
    ? `M ${n2(bridgeX)} -140 L ${n2(bridgeX + far * 260)} -140 L ${n2(bridgeX + far * 260)} 100 L ${n2(bridgeX)} 100 Z`
    : "";

  const lift = s.emphasis;
  const browFor = (side: -1 | 1) => (
    <g key={`brow${side}`} transform={`translate(0 ${n2((side < 0 ? e.bYL + s.life.browL : e.bYR + s.life.browR) + lift)})`}>
      <Brow side={side} lift={look.browLift} e={e} look={look} P={P} P0={P0} color={browColor} />
    </g>
  );

  // Folds beside the mouth: stronger on the near side of a turned head.
  const folds = clamp(Math.max(e.crNasal, design.wrinkles * 0.5), 0, 1);
  const foldLine = (side: -1 | 1) => {
    const see = P.see(side * 48, mouthY - 10);
    const k = clamp(folds * (0.6 + 0.6 * clamp(P.nv(side * 48, mouthY) / 0.9, 0, 1)), 0, 1);
    if (see < 0.05 || k < 0.02) return null;
    const pts: Pt[] = [[P.x(side * 26, NL.yW + 4, 8), NL.yW + 4], [P.x(side * 44, (NL.yW + mouthY) / 2, 6), (NL.yW + mouthY) / 2 + 2], [P.x(side * (m.w + 14), mouthY - 2, 5), mouthY + m.cl - 2]];
    return <path key={side} d={curve(pts)} fill="none" stroke={design.line} strokeWidth={2.2} strokeLinecap="round" opacity={n2(0.5 * k * see)} />;
  };

  const freckles: [number, number][] = [[-46, 28], [-32, 42], [-20, 24], [20, 24], [32, 42], [46, 28], [-60, 46], [60, 46]];
  const noseVis = 1 - smooth((at * 180 / Math.PI - 100) / 25);
  const clipOutline = `${id}-skull`;

  return (
    <g transform={`translate(${n2(e.shake * Math.sin(props.frame * 0.62) * 2.2)} ${n2(s.life.nodY + e.shake * Math.abs(Math.sin(props.frame * 0.62)) * 3.5)}) rotate(${n2(s.life.roll + e.shake * Math.sin(props.frame * 0.31) * 1.2)})`}>
      <defs>
        <radialGradient id={`${id}-cheek`}>
          <stop offset="0" stopColor={design.blush} stopOpacity="0.85" />
          <stop offset="1" stopColor={design.blush} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-shade`}>
          <stop offset="0" stopColor={design.skinShade} stopOpacity="0.6" />
          <stop offset="1" stopColor={design.skinShade} stopOpacity="0" />
        </radialGradient>
        <clipPath id={clipOutline}><path d={outlinePath(shape, turn)} /></clipPath>
        {bridgeClip && <clipPath id={clipId}><path d={bridgeClip} /></clipPath>}
      </defs>

      <g clipPath={`url(#${clipOutline})`}>
        {([-1, 1] as const).map((side) => {
          const x0 = side * 100, y = look.mouthY - 46 - 6 * smileLift + (design.age === "child" ? 6 : 0);
          const see = P.see(x0, y);
          const k = clamp(P.nv(x0, y) / 0.7, 0.2, 1);
          return see > 0.03 ? (
            <ellipse key={side} cx={n2(P.x(x0, y, 8))} cy={n2(y)} rx={n2(34 * look.cheek * k)} ry={n2(22 * look.cheek)} fill={`url(#${id}-cheek)`} opacity={n2(cheek * see)} />
          ) : null;
        })}
        {/* soft shadow in the eye sockets, under the brow ridge */}
        {([-1, 1] as const).map((side) => {
          const see = P.see(side * look.eyeX, look.eyeY - 6);
          return see > 0.03 ? (
            <ellipse key={side} cx={n2(P.x(side * (look.eyeX + 4), look.eyeY - 8, 2))} cy={n2(look.eyeY - 8)} rx={n2(44 * eyeScale(side))} ry={30} fill={`url(#${id}-shade)`} opacity={n2(0.42 * see)} />
          ) : null;
        })}
        {/* shadow under the nose and the far cheek */}
        {far !== 0 && (
          <ellipse cx={n2(P.x(far * 96, look.eyeY + 50, 6))} cy={n2(look.eyeY + 50)} rx={n2(34 + 14 * smooth(at / 0.8))} ry={64} fill={`url(#${id}-shade)`} opacity={n2(0.5 * smooth(at / 0.5) * P.see(far * 96, look.eyeY + 50))} />
        )}
        <Forehead design={design} look={look} e={e} lift={lift} P={P} />
        {look.freckles && freckles.map(([x0, dy], i) => {
          const y = look.noseY + dy - 12 + (i % 3);
          const see = P.see(x0, y);
          return see > 0.05 ? <circle key={i} cx={n2(P.x(x0, y, 2))} cy={n2(y)} r={2.5 * clamp(P.nv(x0, y), 0.3, 1) + 0.3} fill={mix(design.line, design.skin, 0.3)} opacity={n2(0.5 * see)} /> : null;
        })}
        <g clipPath={bridgeClip ? `url(#${clipId})` : undefined}>
          {far === 0 ? null : eyeFor(far as -1 | 1)}
        </g>
        {far === 0 ? [-1, 1].map((side) => eyeFor(side as -1 | 1)) : eyeFor(-far as -1 | 1)}
        {far === 0 ? [-1, 1].map((side) => browFor(side as -1 | 1)) : [browFor(far as -1 | 1), browFor(-far as -1 | 1)]}
        {([-1, 1] as const).map(foldLine)}
        {e.wet > 0.2 && far !== 0 || e.wet > 0.2 ? (() => {
          const side = (far === 0 ? 1 : -far) as -1 | 1;
          const age = (props.frame % 80) / 80;
          const y0 = look.eyeY + look.eyeRy * 0.9 + 6, y1 = y0 + 14 + age * 70;
          const x0 = side * (look.eyeX - 6 + age * 5);
          const x = P.x(x0, y1, 4), see = P.see(x0, y1);
          return see > 0.05 ? (
            <g opacity={n2(e.wet * see * (1 - 0.7 * age * age * age))}>
              <path d={`M ${n2(P.x(side * (look.eyeX - 6), y0, 4))} ${n2(y0)} L ${n2(x)} ${n2(y1)}`} stroke="#cfe6f2" strokeWidth={3.2} strokeLinecap="round" opacity={0.6} />
              <path d={`M ${n2(x)} ${n2(y1 - 8)} C ${n2(x + 5)} ${n2(y1 - 1)} ${n2(x + 5)} ${n2(y1 + 7)} ${n2(x)} ${n2(y1 + 7)} C ${n2(x - 5)} ${n2(y1 + 7)} ${n2(x - 5)} ${n2(y1 - 1)} ${n2(x)} ${n2(y1 - 8)} Z`} fill="#d9eef8" stroke="#8fb7cc" strokeWidth={1.6} />
              <ellipse cx={n2(x - 1.5)} cy={n2(y1 + 1)} rx={1.4} ry={2.4} fill="#fff" opacity={0.9} />
            </g>
          ) : null;
        })() : null}
      </g>

      {noseVis > 0.02 && <Nose design={design} look={look} P={P} flare={e.noseFlare} vis={noseVis} />}

      {mouthSee > 0.02 && (
        <g opacity={n2(mouthSee)}>
          <g clipPath={`url(#${clipOutline})`}>
            <ellipse cx={n2(mouthCx)} cy={n2(Math.min(mouthY + Math.max(m.lo, m.up) + m.tl + 10, 172))} rx={n2(m.w * 0.42)} ry={5.5} fill={design.line} opacity={n2(0.07 + 0.012 * jaw)} />
          </g>
          <g transform={`translate(${n2(mouthCx)} ${n2(mouthY)})`}>
            <Mouth uid={id} design={design} m={m} wl={wl} wr={wr} e={e} foldTop={{ l: 0, r: 0, y: 0 }} foldK={{ l: 0, r: 0 }} />
          </g>
        </g>
      )}
      {profSee > 0.02 && (
        <g opacity={n2(profSee)} transform={`translate(${n2(P.x(0, mouthY, 0))} ${n2(mouthY)}) scale(${turn < 0 ? -1 : 1} 1)`}>
          <ProfileMouth uid={id} design={design} m={m} />
        </g>
      )}
    </g>
  );
};

