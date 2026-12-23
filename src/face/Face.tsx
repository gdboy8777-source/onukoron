import { useId } from "react";
import type { CharacterDesign, FaceProps } from "../shared/types";
import { mix, n2 } from "./color";
import type { ExprParams } from "./expressions";
import { lookOf, type Look } from "./look";
import { mouthGap, mouthPaths, type MouthParams } from "./mouth";
import { faceStateAt, type FaceState } from "./state";
import { projectX, squeeze, turnOf, type Turn } from "./turn";

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/** How far each kind of feature sticks out of the face: this is what makes the turn look round. */
const Z = { eye: 30, brow: 34, browOut: 6, nose: 68, wing: 48, mouth: 50, cheek: 22, flat: 14 };

// ---- brows ------------------------------------------------------------------------------------
/** A tapered brow as one filled shape: thick at the inner end, thin and light at the outer end. */
const browPath = (inner: [number, number], outer: [number, number], arch: number, thickIn: number, thickOut: number) => {
  const steps = 14;
  const top: string[] = [];
  const bottom: string[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = inner[0] + (outer[0] - inner[0]) * t;
    const y = inner[1] + (outer[1] - inner[1]) * t - arch * 4 * t * (1 - t);
    const ahead = Math.min(1, t + 0.02), behind = Math.max(0, t - 0.02);
    const dx = (outer[0] - inner[0]) * (ahead - behind);
    const dy = (outer[1] - inner[1]) * (ahead - behind) - arch * 4 * ((ahead * (1 - ahead)) - (behind * (1 - behind)));
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const th = (thickIn + (thickOut - thickIn) * t) * (1 - 0.45 * t * t * t) * 0.5;
    top.push(`${n2(x + nx * th)} ${n2(y + ny * th)}`);
    bottom.push(`${n2(x - nx * th)} ${n2(y - ny * th)}`);
  }
  return `M ${top.join(" L ")} L ${bottom.reverse().join(" L ")} Z`;
};

const Brow = ({ side, lift, e, look, t, color }: { side: -1 | 1; lift: number; e: ExprParams; look: Look; t: Turn; color: string }) => {
  const inX = clamp(24 + e.bIn, 12, 40);
  // Level at rest (not inner-end-down, which reads as grumpy); the tilt of an expression adds to it.
  const innerY = look.browY + 1 + lift + e.bTilt * 0.72;
  const outerY = look.browY - 1 + lift - e.bTilt * 0.48;
  const sq = squeeze(t, side * 60, Z.brow);
  const thick = (look.browThick + Math.max(0, e.bTilt) * 0.08) * sq;
  const thickOut = 8.5 * look.browStrength * sq;
  const d = browPath(
    [projectX(t, side * inX, Z.brow), innerY],
    [projectX(t, side * 118, Z.browOut), outerY],
    Math.max(2, e.bArch + look.browArchBias), thick, thickOut,
  );
  return <path d={d} fill={color} stroke={color} strokeWidth={2.4 + look.browStrength} strokeLinejoin="round" />;
};

// ---- eyes -------------------------------------------------------------------------------------
type EyeProps = {
  uid: string; design: CharacterDesign; look: Look; e: ExprParams; blink: number; cover: number;
  gaze: { x: number; y: number }; flip: boolean; crow: number; bags: number; near: number;
};

/** Point on the upper lid curve, 0 = inner corner, 1 = outer corner. */
const lidPoint = (rx: number, k: number, a: number, b: number, u: number): [number, number] => {
  const v = 1 - u;
  return [
    v * v * v * -rx + 3 * v * v * u * -k + 3 * v * u * u * k + u * u * u * rx,
    3 * v * v * u * a + 3 * v * u * u * b,
  ];
};

/**
 * One eye in its own space: origin = centre, the inner corner is at -x. The left eye is this,
 * mirrored. Everything the lids do comes from `cover`, `lower` and `tilt`.
 */
const Eye = ({ uid, design, look, e, blink, cover, gaze, flip, crow, bags, near }: EyeProps) => {
  const rx = look.eyeRx;
  const ry = look.eyeRy * e.eOpen;
  const top0 = -ry;
  const bottom0 = ry * 0.9;
  const height = bottom0 - top0;
  const covered = 1 - (1 - clamp(cover, 0, 1)) * (1 - blink);
  const bottom = bottom0 - (e.eLower + 0.08 * blink) * height;
  const top = top0 + covered * (bottom - top0);
  const tilt = e.eTilt * (1 - blink);
  const a = (4 * top) / 3 + tilt;
  const b = (4 * top) / 3 - tilt;
  const lowC = (4 * bottom) / 3;
  const k = rx * 0.62;
  const upper = `M ${n2(-rx)} 0 C ${n2(-k)} ${n2(a)} ${n2(k)} ${n2(b)} ${n2(rx)} 0`;
  const aperture = `${upper} C ${n2(k)} ${n2(lowC)} ${n2(-k)} ${n2(lowC)} ${n2(-rx)} 0 Z`;
  const lowerLine = `M ${n2(-rx)} 0 C ${n2(-k)} ${n2(lowC)} ${n2(k)} ${n2(lowC)} ${n2(rx)} 0`;

  // Lower lid with thickness: a band under the opening, lighter than the skin, with a soft edge.
  const lowH = look.lowerLid * (1 - 0.3 * blink) * (1 + 0.5 * e.eLower);
  const lowC2 = lowC + lowH * 1.33;
  const lowerBand = `${lowerLine} C ${n2(k)} ${n2(lowC2)} ${n2(-k)} ${n2(lowC2)} ${n2(-rx)} 0 Z`;
  const lowerEdge = `M ${n2(-rx * 0.96)} ${n2(lowH * 0.2)} C ${n2(-k)} ${n2(lowC2)} ${n2(k)} ${n2(lowC2)} ${n2(rx * 0.96)} ${n2(lowH * 0.2)}`;

  // Upper lid skin: a fold above the lashes that gets deeper for heavy lids.
  const foldH = (4 + 6 * look.lid) * (1 - 0.6 * clamp((e.eOpen - 1) * 3, 0, 1)) * (1 - 0.5 * blink);
  const fold = (h: number) => `M ${n2(-rx)} 0 C ${n2(-k)} ${n2(a - h * 1.33)} ${n2(k)} ${n2(b - h * 1.33)} ${n2(rx)} 0 C ${n2(k)} ${n2(b)} ${n2(-k)} ${n2(a)} ${n2(-rx)} 0 Z`;

  const gx = clamp(gaze.x * (flip ? -1 : 1), -1, 1);
  const irisR = Math.min(18.5 * look.iris * e.eIris, rx * 0.62);
  // Both pupils lean towards the nose, so they meet on a point in front of the face. Looking far
  // to the side, or at the far distance, they go parallel.
  const converge = clamp(0.55 + 0.5 * Math.max(0, gaze.y) + 0.4 * near - 0.7 * Math.abs(gaze.x), 0, 1.2);
  const ix = gx * 14 * (rx / 36) - converge * 4.2;
  const iy = clamp(gaze.y, -1, 1) * 9 + (top + bottom) * 0.04;
  const iris = design.iris;
  const lineColor = design.line;
  const clip = `${uid}-clip`;
  const crease = top - 7 - 2.5 * look.lid;
  const creaseOpacity = (0.5 + 0.2 * look.lid) * (1 - covered * 0.75) * (1 - blink);
  const lidStroke = 3.8 + 1.8 * clamp(look.lashes, 0, 1.3) + 0.6 * look.lid;

  // Lashes: strong on Nora, small on Rosa, none on Leo.
  const lashLines: string[] = [];
  if (look.lashes > 0.7) {
    for (const u of [0.55, 0.72, 0.88]) {
      const [x, y] = lidPoint(rx, k, a, b, u);
      const len = 6 + 7 * (look.lashes - 0.7) * 2 + u * 4;
      lashLines.push(`M ${n2(x)} ${n2(y)} L ${n2(x + len * 0.55)} ${n2(y - len * 0.8)}`);
    }
  }
  const flick = look.lashes > 0.4
    ? `M ${n2(rx - 3)} ${n2(top * 0.2)} Q ${n2(rx + 3 + 5 * look.lashes)} ${n2(top * 0.1 - 1)} ${n2(rx + 4 + 6 * look.lashes)} ${n2(-3 - 4 * look.lashes + top * 0.1)}`
    : "";

  return (
    <g>
      <defs>
        <clipPath id={clip}><path d={aperture} /></clipPath>
        <radialGradient id={`${uid}-iris`} cx="45%" cy="40%" r="65%">
          <stop offset="0" stopColor={mix(iris, "#ffffff", 0.38)} />
          <stop offset="0.6" stopColor={iris} />
          <stop offset="1" stopColor={mix(iris, "#000000", 0.4)} />
        </radialGradient>
        <radialGradient id={`${uid}-white`} cx="50%" cy="52%" r="62%">
          <stop offset="0" stopColor="#fffaf1" />
          <stop offset="0.65" stopColor="#f5ebdd" />
          <stop offset="1" stopColor="#d9c8b6" />
        </radialGradient>
        <linearGradient id={`${uid}-lid`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b2018" stopOpacity="0.5" />
          <stop offset="0.55" stopColor="#3b2018" stopOpacity="0.16" />
          <stop offset="1" stopColor="#3b2018" stopOpacity="0" />
        </linearGradient>
      </defs>

      {bags > 0.02 && (
        <path d={`M ${n2(-rx * 0.7)} ${n2(ry + lowH + 7)} Q 0 ${n2(ry + lowH + 18)} ${n2(rx * 0.75)} ${n2(ry + lowH + 6)}`} fill="none" stroke={lineColor} strokeWidth={2.2} strokeLinecap="round" opacity={n2(0.4 * bags)} />
      )}
      {crow > 0.02 && (
        <g stroke={lineColor} strokeWidth={2.2} strokeLinecap="round" fill="none" opacity={n2(0.5 * crow)}>
          <path d={`M ${n2(rx + 7)} -5 L ${n2(rx + 20)} -12`} />
          <path d={`M ${n2(rx + 9)} 2 L ${n2(rx + 24)} 3`} />
          <path d={`M ${n2(rx + 7)} 9 L ${n2(rx + 19)} 16`} />
        </g>
      )}

      {foldH > 0.5 && (
        <g fill={design.skinShade}>
          <path d={fold(foldH)} opacity={0.3} />
          <path d={fold(foldH * 0.55)} opacity={0.3} />
        </g>
      )}
      <path d={lowerBand} fill={mix(design.skin, "#ffffff", 0.2)} opacity={0.9} />
      <path d={lowerEdge} fill="none" stroke={lineColor} strokeWidth={1.8} strokeLinecap="round" opacity={n2(0.22 + 0.14 * e.eLower)} />

      <g clipPath={`url(#${clip})`}>
        <rect x={-rx - 3} y={-ry - 8} width={2 * rx + 6} height={2 * ry + 16} fill={`url(#${uid}-white)`} />
        <ellipse cx={n2(-rx + 4)} cy={1} rx={4} ry={3} fill={mix(design.skin, design.blush, 0.5)} opacity={0.75} />
        <g transform={`translate(${n2(ix)} ${n2(iy)})`}>
          <circle r={n2(irisR)} fill={`url(#${uid}-iris)`} />
          <circle r={n2(irisR - 1)} fill="none" stroke={mix(iris, "#000000", 0.55)} strokeWidth={2.2} />
          <circle r={n2(8.4 * e.ePupil * look.iris * e.eIris)} fill="#1b1012" />
          <circle cx={-6} cy={-7} r={4.8} fill="#ffffff" opacity={0.95} />
          <circle cx={5} cy={5.2} r={2} fill="#ffffff" opacity={0.55} />
        </g>
        <rect x={-rx - 3} y={n2(top - 1)} width={2 * rx + 6} height={n2(20 + 6 * look.lid)} fill={`url(#${uid}-lid)`} />
      </g>

      <path d={lowerLine} fill="none" stroke={lineColor} strokeWidth={2} strokeLinecap="round" opacity={n2(0.3 + 0.35 * e.eLower + 0.3 * blink)} />
      <path d={upper} fill="none" stroke={lineColor} strokeWidth={n2(lidStroke)} strokeLinecap="round" />
      {flick && <path d={flick} fill="none" stroke={lineColor} strokeWidth={n2(2.4 + 1.8 * look.lashes)} strokeLinecap="round" />}
      {lashLines.length > 0 && <path d={lashLines.join(" ")} fill="none" stroke={lineColor} strokeWidth={2.6} strokeLinecap="round" opacity={n2(1 - 0.6 * blink)} />}
      <path
        d={`M ${n2(-rx * 0.78)} ${n2(crease + 6)} Q 0 ${n2(crease - 6)} ${n2(rx * 0.85)} ${n2(crease + 4)}`}
        fill="none" stroke={lineColor} strokeWidth={2.4} strokeLinecap="round" opacity={n2(creaseOpacity)}
      />
    </g>
  );
};

// ---- nose -------------------------------------------------------------------------------------
/**
 * The nose in 3/4 view. Its parts are projected one by one: the wing on the near side sticks
 * out, the far wing hides behind the tip, and the bridge shows as a line on each side.
 */
const Nose = ({ design, look, t, flare, cx }: { design: CharacterDesign; look: Look; t: Turn; flare: number; cx: number }) => {
  const f = 1 + 0.14 * flare;
  const w0 = 17 * look.noseW * f;
  const x = (x0: number, z: number) => projectX(t, x0, z) - cx;
  const wl = x(-w0, Z.wing), wr = x(w0, Z.wing);
  const nl = x(-9.5 * look.noseW * f, 52), nr = x(9.5 * look.noseW * f, 52);
  const h = look.noseH;
  const tip = 31 * h + (design.age === "elder" ? 2 : 0);
  const bl = x(-10, Z.nose), br = x(10, Z.nose);
  const nsq = (x0: number) => squeeze(t, x0, 52);
  const shade = `M ${n2(wl)} ${n2(8 * h)} C ${n2(wl * 1.3)} ${n2(24 * h)} ${n2(wl * 0.65)} ${n2(tip)} 0 ${n2(tip)} C ${n2(wr * 0.65)} ${n2(tip)} ${n2(wr * 1.3)} ${n2(24 * h)} ${n2(wr)} ${n2(8 * h)} C ${n2(wr * 0.6)} ${n2(12 * h)} ${n2(wl * 0.6)} ${n2(12 * h)} ${n2(wl)} ${n2(8 * h)} Z`;
  const under = `M ${n2(wl)} ${n2(9 * h)} C ${n2(wl * 1.35)} ${n2(25 * h)} ${n2(wl * 0.65)} ${n2(tip + 1)} 0 ${n2(tip + 1)} C ${n2(wr * 0.65)} ${n2(tip + 1)} ${n2(wr * 1.35)} ${n2(25 * h)} ${n2(wr)} ${n2(9 * h)}`;
  const at = t.at;
  const farS = t.s;
  const nearBridge = farS >= 0 ? bl : br;
  const farBridge = farS >= 0 ? br : bl;
  const nearWing = farS >= 0 ? wl : wr;
  const farWing = farS >= 0 ? wr : wl;
  return (
    <g transform={`translate(${n2(cx)} ${n2(look.noseY)})`}>
      {/* Bridge: a faint line on the near side, a firmer one on the far side that hides the far eye. */}
      <path d={`M ${n2(nearBridge)} -36 C ${n2(nearBridge * 1.3)} -16 ${n2(nearWing * 0.95)} -2 ${n2(nearWing * 0.9)} ${n2(9 * h)}`} fill="none" stroke={design.line} strokeWidth={2.4} strokeLinecap="round" opacity={n2(0.26 + 0.1 * at)} />
      {at > 0.04 && (
        <path d={`M ${n2(farBridge)} -36 C ${n2(farBridge * 1.1)} -16 ${n2(farWing * 0.95)} -2 ${n2(farWing * 0.9)} ${n2(9 * h)}`} fill="none" stroke={design.line} strokeWidth={2.6} strokeLinecap="round" opacity={n2(0.62 * at)} />
      )}
      <path d={shade} fill={design.skinShade} opacity={0.5} />
      <path d={under} fill="none" stroke={design.line} strokeWidth={2.6} strokeLinecap="round" opacity={0.7} />
      <ellipse cx={n2(nl)} cy={n2(21 * h)} rx={n2((4.2 + 2 * flare) * nsq(-9.5))} ry={n2(3 + 0.6 * flare)} fill={design.line} opacity={0.75} />
      <ellipse cx={n2(nr)} cy={n2(21 * h)} rx={n2((4.2 + 2 * flare) * nsq(9.5))} ry={n2(3 + 0.6 * flare)} fill={design.line} opacity={0.75} />
      <ellipse cx={n2(x(-3, 62))} cy={n2(6 * h)} rx={6} ry={3.4} fill="#ffffff" opacity={0.26} />
    </g>
  );
};

// ---- mouth ------------------------------------------------------------------------------------
type MouthViewProps = {
  uid: string; design: CharacterDesign; m: MouthParams; wl: number; wr: number; e: ExprParams;
  /** Where the folds start, relative to the mouth, and how strong each side is. */
  foldTop: { l: number; r: number; y: number }; foldK: { l: number; r: number };
};

const Mouth = ({ uid, design, m, wl, wr, e, foldTop, foldK }: MouthViewProps) => {
  const gap = mouthGap(m);
  const paths = mouthPaths(m, wl, wr);
  const lo = Math.max(m.lo, m.up);
  const dark = mix(design.line, "#1a0709", 0.7);
  const outline = mix(design.lip, design.line, 0.55);
  const clip = `${uid}-mouth`;
  const hU = Math.min(gap, 17 * m.teeth);
  const hL = Math.min(gap * 0.7, 12 * m.teethLow);
  const tongueH = Math.min(gap * 0.5, 30) * m.tongue;
  const tongue = mix(design.lip, "#e0807c", 0.6);
  const mid = (wr - wl) / 2;
  const half = (wl + wr) / 2;

  return (
    <g>
      <defs><clipPath id={clip}><path d={paths.inside} /></clipPath></defs>
      {([-1, 1] as const).map((s) => {
        const strength = s < 0 ? foldK.l : foldK.r;
        if (strength < 0.02) return null;
        const wS = s < 0 ? wl : wr;
        const x0 = s < 0 ? foldTop.l : foldTop.r;
        return (
          <g key={s} fill="none" stroke={design.line} strokeLinecap="round" strokeWidth={2.4} opacity={n2(0.5 * strength)}>
            <path d={`M ${n2(x0)} ${n2(foldTop.y)} Q ${n2(s * (wS + 16))} -22 ${n2(s * (wS + 15))} ${n2(m.cl - 6)}`} />
            <path d={`M ${n2(s * (wS + 5))} ${n2(m.cl - 8)} Q ${n2(s * (wS + 12))} ${n2(m.cl)} ${n2(s * (wS + 5))} ${n2(m.cl + 8)}`} />
          </g>
        );
      })}
      {gap > 0.3 && (
        <>
          <path d={paths.inside} fill={dark} />
          <g clipPath={`url(#${clip})`}>
            {tongueH > 0.5 && <ellipse cx={n2(mid * 0.5)} cy={n2(lo + 1)} rx={n2(half * 0.58)} ry={n2(tongueH)} fill={tongue} />}
            {hU > 0.3 && <rect x={n2(-wl)} y={n2(m.up - 2)} width={n2(wl + wr)} height={n2(hU + 2)} rx={4} fill="#fbf8f0" stroke="#d8cfbf" strokeWidth={1.2} />}
            {hL > 0.3 && <rect x={n2(-wl)} y={n2(lo - hL)} width={n2(wl + wr)} height={n2(hL + 2)} rx={4} fill="#f4efe4" stroke="#d8cfbf" strokeWidth={1.2} />}
          </g>
        </>
      )}
      <path d={paths.upperLip} fill={mix(design.lip, "#000000", 0.08)} stroke={outline} strokeWidth={2} strokeLinejoin="round" />
      <path d={paths.lowerLip} fill={mix(design.lip, "#ffffff", 0.1)} stroke={outline} strokeWidth={2} strokeLinejoin="round" />
      <path d={paths.seam} fill="none" stroke={mix(design.lip, "#1a0709", 0.7)} strokeWidth={2.8} strokeLinecap="round" opacity={clamp(1 - gap / 6, 0, 1)} />
      <ellipse cx={n2(mid - half * 0.15)} cy={n2(lo + m.tl * 0.5)} rx={n2(half * 0.28)} ry={n2(m.tl * 0.2)} fill="#ffffff" opacity={0.24} />
    </g>
  );
};

// ---- forehead ---------------------------------------------------------------------------------
const Forehead = ({ design, look, e, lift }: { design: CharacterDesign; look: Look; e: ExprParams; lift: number }) => {
  const lines = clamp(Math.max(e.crForehead, design.wrinkles * 0.42), 0, 1);
  const glab = clamp(Math.max(e.crGlab, design.wrinkles * 0.06), 0, 1);
  const y0 = look.browY - 40;
  return (
    <g fill="none" stroke={design.line} strokeLinecap="round" strokeWidth={2.4}>
      {lines > 0.02 && [0, 1, 2].map((i) => (
        <path key={i} d={`M ${-68 + i * 6} ${n2(y0 - i * 15 + lift)} Q 0 ${n2(y0 - 9 - i * 15 + lift)} ${68 - i * 6} ${n2(y0 - i * 15 + lift)}`} opacity={n2(0.34 * lines * (1 - i * 0.18))} />
      ))}
      {glab > 0.02 && [-1, 1].map((s) => (
        <path key={s} d={`M ${s * 8} ${look.browY + 6} Q ${s * 11} ${look.browY + 20} ${s * 7} ${look.browY + 35}`} strokeWidth={3} opacity={n2(0.6 * glab)} />
      ))}
    </g>
  );
};

// ---- the face ---------------------------------------------------------------------------------
/**
 * Features only: brows, eyes, lids, nose, mouth, cheeks, creases. No head shape, no hair.
 * Pure function of its props: the same frame always draws the same picture.
 */
export const Face = (props: FaceProps) => {
  const { design } = props;
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const look = lookOf(design);
  const t = turnOf(props.turn ?? 0);
  const s: FaceState = faceStateAt({ ...props, turn: t.s * t.at });
  const e = s.expr;
  const jaw = s.jaw;

  const browColor = mix(mix(design.hair, design.line, 0.55), design.skinShade, 1.6 * (1 - look.browStrength));
  const cheek = clamp(e.blush, 0, 1);
  const smileLift = clamp((-e.m_cl - 1) / 14, 0, 1);

  // The mouth that is drawn: this person's lips and width, and the corners follow the head.
  const m: MouthParams = {
    ...s.mouth,
    w: s.mouth.w * look.mouthW,
    cl: s.mouth.cl + look.cornerShift,
    tu: s.mouth.tu * look.lipK,
    tl: s.mouth.tl * look.lipK,
  };
  const mouthCx = projectX(t, 0, Z.mouth);
  const wl = mouthCx - projectX(t, -m.w, Z.mouth);
  const wr = projectX(t, m.w, Z.mouth) - mouthCx;
  const noseCx = projectX(t, 0, Z.nose);

  const eyeCx = (side: -1 | 1) => projectX(t, side * look.eyeX, Z.eye);
  const eyeSq = (side: -1 | 1) => squeeze(t, side * look.eyeX, Z.eye);
  const farSide = t.s; // the viewer's right eye is the far one when the head turns right
  const lidCover = e.eCover + s.life.cover + look.lid * 0.12 * (1 - clamp((e.eOpen - 1.03) * 4, 0, 1));

  const eyeFor = (side: -1 | 1) => (
    <g key={`eye${side}`} transform={`translate(${n2(eyeCx(side))} ${look.eyeY}) scale(${n2(side * eyeSq(side))} 1)`}>
      <Eye
        uid={`${id}${side < 0 ? "L" : "R"}`} design={design} look={look} e={e} blink={s.blink}
        cover={lidCover} gaze={s.gaze} flip={side < 0} near={0}
        crow={clamp(Math.max(e.crCrow, design.wrinkles * 0.55), 0, 1)}
        bags={clamp(Math.max(e.crBags, design.wrinkles * 0.7), 0, 1)}
      />
    </g>
  );

  // The nose bridge hides the inner corner of the far eye and the far brow.
  const bridgeTopX = projectX(t, t.s * 11, Z.nose);
  const bridgeLowX = projectX(t, t.s * 15, Z.wing);
  const yTop = -118, yBot = 48;
  const reach = 128 * t.s;
  const clipId = `${id}-bridge`;
  const bridgeClip = t.s !== 0 && t.at > 0.03
    ? `M ${n2(bridgeTopX)} ${yTop} L ${n2(bridgeTopX)} ${n2(look.noseY - 36)} L ${n2(bridgeLowX)} ${n2(look.noseY + 9)} L ${n2(bridgeLowX)} ${yBot} L ${n2(reach)} ${yBot} L ${n2(reach)} ${yTop} Z`
    : "";

  const lift = s.emphasis;
  const browFor = (side: -1 | 1) => (
    <g transform={`translate(0 ${n2((side < 0 ? e.bYL + s.life.browL : e.bYR + s.life.browR) + lift)})`}>
      <Brow side={side} lift={look.browLift} e={e} look={look} t={t} color={browColor} />
    </g>
  );

  // Folds beside the mouth: stronger on the near side of a turned head, weaker on the far side.
  const folds = clamp(Math.max(e.crNasal, design.wrinkles * 0.5), 0, 1);
  const nearK = (side: -1 | 1) => clamp(folds + 0.35 * t.at * (side === -farSide ? 1 : -0.6), 0, 1) * (side === farSide ? 1 - 0.5 * t.at : 1);
  const mouthY = look.mouthY + jaw;
  const foldY = look.noseY + 22 - look.mouthY;
  const foldTop = {
    l: projectX(t, -24 * look.noseW, Z.wing) - mouthCx,
    r: projectX(t, 24 * look.noseW, Z.wing) - mouthCx,
    y: foldY - jaw,
  };

  // Lines of the jaw and cheeks that follow the open mouth, and of the near cheek on a turn.
  const jawLine = (side: -1 | 1) => {
    const x1 = projectX(t, side * (m.w + 38), 30), x3 = projectX(t, side * 26, 30);
    const xc = projectX(t, side * (m.w + 30), 30);
    const y1 = look.mouthY + 4 + jaw * 0.6, y3 = look.mouthY + 60 + jaw, yc = look.mouthY + 50 + jaw;
    const near = side === -farSide ? 1 : 0;
    const op = 0.03 + 0.012 * jaw + 0.08 * design.wrinkles + 0.07 * t.at * near - 0.03 * t.at * (1 - near);
    return <path key={side} d={`M ${n2(x1)} ${n2(y1)} Q ${n2(xc)} ${n2(yc)} ${n2(x3)} ${n2(y3)}`} fill="none" stroke={design.line} strokeWidth={2.4} strokeLinecap="round" opacity={n2(op)} />;
  };

  const nearS = -farSide as -1 | 0 | 1;
  const freckles: [number, number][] = [[-46, 28], [-32, 42], [-20, 24], [20, 24], [32, 42], [46, 28], [-60, 46], [60, 46]];

  return (
    <g transform={`translate(0 ${n2(s.life.nodY)}) rotate(${n2(s.life.roll)})`}>
      <defs>
        <radialGradient id={`${id}-cheek`}>
          <stop offset="0" stopColor={design.blush} stopOpacity="0.85" />
          <stop offset="1" stopColor={design.blush} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-shade`}>
          <stop offset="0" stopColor={design.skinShade} stopOpacity="0.55" />
          <stop offset="1" stopColor={design.skinShade} stopOpacity="0" />
        </radialGradient>
        {bridgeClip && <clipPath id={clipId}><path d={bridgeClip} /></clipPath>}
      </defs>

      {([-1, 1] as const).map((side) => (
        <ellipse
          key={side} cx={n2(projectX(t, side * 100, Z.cheek))} cy={n2(look.mouthY - 50 - 6 * smileLift + (design.age === "child" ? 6 : 0))}
          rx={n2(32 * look.cheek * squeeze(t, side * 100, Z.cheek))} ry={n2(21 * look.cheek)} fill={`url(#${id}-cheek)`} opacity={n2(cheek)}
        />
      ))}

      {t.at > 0.04 && farSide !== 0 && (
        <ellipse cx={n2(projectX(t, farSide * 118, 10))} cy={n2(look.eyeY + 56)} rx={46} ry={70} fill={`url(#${id}-shade)`} opacity={n2(0.55 * t.at)} />
      )}

      <g transform={`translate(${n2(projectX(t, 0, Z.flat))} 0) scale(${n2(t.cos)} 1)`}>
        <Forehead design={design} look={look} e={e} lift={lift} />
      </g>

      {look.freckles && freckles.map(([x0, dy], i) => (
        <circle key={i} cx={n2(projectX(t, x0, 28))} cy={n2(look.noseY + dy - 12 + (i % 3))} r={2.5 * squeeze(t, x0, 28) + 0.3} fill={mix(design.line, design.skin, 0.3)} opacity={0.5} />
      ))}

      {([-1, 1] as const).map(jawLine)}
      {nearS !== 0 && t.at > 0.04 && (
        <path
          d={`M ${n2(projectX(t, nearS * 122, 12))} ${n2(look.eyeY + 30)} Q ${n2(projectX(t, nearS * 140, 8))} ${n2(look.mouthY - 25)} ${n2(projectX(t, nearS * 100, 14))} ${n2(look.mouthY + 46 + jaw)}`}
          fill="none" stroke={design.line} strokeWidth={2.2} strokeLinecap="round" opacity={n2(0.1 * t.at)}
        />
      )}

      {/* Far eye and far brow behind the nose bridge; near eye in front. */}
      <g clipPath={bridgeClip ? `url(#${clipId})` : undefined}>
        {farSide === 0 ? null : eyeFor(farSide as -1 | 1)}
        {farSide === 0 ? null : browFor(farSide as -1 | 1)}
      </g>
      {farSide === 0 ? [-1, 1].map((side) => <g key={side}>{eyeFor(side as -1 | 1)}{browFor(side as -1 | 1)}</g>)
        : <g>{eyeFor(-farSide as -1 | 1)}{browFor(-farSide as -1 | 1)}</g>}

      <Nose design={design} look={look} t={t} flare={e.noseFlare} cx={noseCx} />

      <ellipse cx={n2(mouthCx)} cy={n2(Math.min(mouthY + Math.max(m.lo, m.up) + m.tl + 10, 160))} rx={n2(m.w * 0.42)} ry={5.5} fill={design.line} opacity={n2(0.07 + 0.012 * jaw)} />
      <g transform={`translate(${n2(mouthCx)} ${n2(mouthY)})`}>
        <Mouth uid={id} design={design} m={m} wl={wl} wr={wr} e={e} foldTop={foldTop} foldK={{ l: nearK(-1), r: nearK(1) }} />
      </g>
    </g>
  );
};
