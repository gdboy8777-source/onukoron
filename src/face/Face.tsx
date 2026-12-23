import { useId } from "react";
import { FACE, TURN_SLIDE } from "../shared/head";
import type { CharacterDesign, FaceProps } from "../shared/types";
import { mix, n2 } from "./color";
import type { ExprParams } from "./expressions";
import { mouthGap, mouthPaths, type MouthParams } from "./mouth";
import { faceStateAt, type FaceState } from "./state";

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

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

const Brow = ({ side, lift, e, color }: { side: -1 | 1; lift: number; e: ExprParams; color: string }) => {
  const inX = clamp(24 + e.bIn, 12, 40);
  const innerY = FACE.browY + 4 + lift + e.bTilt * 0.6;
  const outerY = FACE.browY - 5 + lift - e.bTilt * 0.4;
  const thick = 15 + Math.max(0, e.bTilt) * 0.08;
  const d = browPath([side * inX, innerY], [side * 118, outerY], e.bArch, thick, 8.5);
  return <path d={d} fill={color} stroke={color} strokeWidth={3} strokeLinejoin="round" />;
};

// ---- eyes -------------------------------------------------------------------------------------
const EYE_RX = 36;
const EYE_RY = 27;

/**
 * One eye in its own space: origin = centre, the inner corner is at -x. The left eye is this,
 * mirrored. Everything the lids do comes from `cover`, `lower` and `tilt`.
 */
const Eye = ({ uid, design, e, blink, cover, gaze, flip, crow, bags }: {
  uid: string; design: CharacterDesign; e: ExprParams; blink: number; cover: number;
  gaze: { x: number; y: number }; flip: boolean; crow: number; bags: number;
}) => {
  const ry = EYE_RY * e.eOpen;
  const rx = EYE_RX;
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
  const upper = `M ${-rx} 0 C ${n2(-k)} ${n2(a)} ${n2(k)} ${n2(b)} ${rx} 0`;
  const aperture = `${upper} C ${n2(k)} ${n2(lowC)} ${n2(-k)} ${n2(lowC)} ${-rx} 0 Z`;
  const lowerLine = `M ${-rx} 0 C ${n2(-k)} ${n2(lowC)} ${n2(k)} ${n2(lowC)} ${rx} 0`;

  const gx = clamp(gaze.x * (flip ? -1 : 1), -1, 1);
  const irisR = 18.5 * e.eIris;
  const ix = gx * 14;
  const iy = clamp(gaze.y, -1, 1) * 9 + (top + bottom) * 0.04;
  const iris = design.iris;
  const lineColor = design.line;
  const clip = `${uid}-clip`;
  const crease = -ry - 7 - (e.eOpen - 1) * 6;
  const creaseOpacity = 0.55 * (1 - covered * 0.75) * (1 - blink);

  return (
    <g>
      <defs>
        <clipPath id={clip}><path d={aperture} /></clipPath>
        <radialGradient id={`${uid}-iris`} cx="45%" cy="40%" r="65%">
          <stop offset="0" stopColor={mix(iris, "#ffffff", 0.38)} />
          <stop offset="0.6" stopColor={iris} />
          <stop offset="1" stopColor={mix(iris, "#000000", 0.4)} />
        </radialGradient>
        <linearGradient id={`${uid}-lid`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b2018" stopOpacity="0.34" />
          <stop offset="1" stopColor="#3b2018" stopOpacity="0" />
        </linearGradient>
      </defs>

      {bags > 0.02 && (
        <path d={`M ${-rx * 0.7} ${n2(ry + 9)} Q 0 ${n2(ry + 19)} ${n2(rx * 0.75)} ${n2(ry + 8)}`} fill="none" stroke={lineColor} strokeWidth={2.2} strokeLinecap="round" opacity={n2(0.4 * bags)} />
      )}
      {crow > 0.02 && (
        <g stroke={lineColor} strokeWidth={2.2} strokeLinecap="round" fill="none" opacity={n2(0.5 * crow)}>
          <path d={`M ${rx + 7} -5 L ${rx + 20} -12`} />
          <path d={`M ${rx + 9} 2 L ${rx + 24} 3`} />
          <path d={`M ${rx + 7} 9 L ${rx + 19} 16`} />
        </g>
      )}

      <g clipPath={`url(#${clip})`}>
        <rect x={-rx - 3} y={-ry - 8} width={2 * rx + 6} height={2 * ry + 16} fill="#fbf5ea" />
        <g transform={`translate(${n2(ix)} ${n2(iy)})`}>
          <circle r={n2(irisR)} fill={`url(#${uid}-iris)`} />
          <circle r={n2(irisR - 1)} fill="none" stroke={mix(iris, "#000000", 0.55)} strokeWidth={2.2} />
          <circle r={n2(8.4 * e.ePupil * e.eIris)} fill="#1b1012" />
          <circle cx={-6} cy={-7} r={4.8} fill="#ffffff" opacity={0.95} />
          <circle cx={5} cy={5.2} r={2} fill="#ffffff" opacity={0.55} />
        </g>
        <rect x={-rx - 3} y={n2(top - 1)} width={2 * rx + 6} height={16} fill={`url(#${uid}-lid)`} />
      </g>

      <path d={lowerLine} fill="none" stroke={lineColor} strokeWidth={2} strokeLinecap="round" opacity={n2(0.22 + 0.4 * e.eLower + 0.3 * blink)} />
      <path d={upper} fill="none" stroke={lineColor} strokeWidth={5.2} strokeLinecap="round" />
      <path d={`M ${rx - 3} ${n2(top * 0.2)} Q ${rx + 5} ${n2(top * 0.1 - 1)} ${rx + 9} ${n2(-4 + top * 0.1)}`} fill="none" stroke={lineColor} strokeWidth={4} strokeLinecap="round" />
      <path
        d={`M ${n2(-rx * 0.78)} ${n2(crease + 6)} Q 0 ${n2(crease - 6)} ${n2(rx * 0.85)} ${n2(crease + 4)}`}
        fill="none" stroke={lineColor} strokeWidth={2.4} strokeLinecap="round" opacity={n2(creaseOpacity)}
      />
    </g>
  );
};

// ---- nose -------------------------------------------------------------------------------------
const Nose = ({ design, flare }: { design: CharacterDesign; flare: number }) => {
  const f = 1 + 0.14 * flare;
  return (
    <g transform={`translate(0 ${FACE.noseY}) scale(${n2(f)} 1)`}>
      <path d="M -11 -34 C -15 -16 -17 -2 -14 9" fill="none" stroke={design.line} strokeWidth={2.4} strokeLinecap="round" opacity={0.28} />
      <path d="M -17 8 C -22 24 -11 31 0 31 C 11 31 22 24 17 8 C 10 12 -10 12 -17 8 Z" fill={design.skinShade} opacity={0.5} />
      <path d="M -17 9 C -23 25 -11 32 0 32 C 11 32 23 25 17 9" fill="none" stroke={design.line} strokeWidth={2.6} strokeLinecap="round" opacity={0.7} />
      <ellipse cx={-9.5 * f} cy={21} rx={4.2 + 2 * flare} ry={3 + 0.6 * flare} fill={design.line} opacity={0.75} />
      <ellipse cx={9.5 * f} cy={21} rx={4.2 + 2 * flare} ry={3 + 0.6 * flare} fill={design.line} opacity={0.75} />
      <ellipse cx={-3} cy={6} rx={6} ry={3.4} fill="#ffffff" opacity={0.26} />
    </g>
  );
};

// ---- mouth ------------------------------------------------------------------------------------
const Mouth = ({ uid, design, m, e }: { uid: string; design: CharacterDesign; m: MouthParams; e: ExprParams }) => {
  const gap = mouthGap(m);
  const paths = mouthPaths(m);
  const lo = Math.max(m.lo, m.up);
  const dark = mix(design.line, "#1a0709", 0.7);
  const outline = mix(design.lip, design.line, 0.55);
  const clip = `${uid}-mouth`;
  const hU = Math.min(gap, 17 * m.teeth);
  const hL = Math.min(gap * 0.7, 12 * m.teethLow);
  const tongueH = Math.min(gap * 0.5, 30) * m.tongue;
  const tongue = mix(design.lip, "#e0807c", 0.6);
  const folds = clamp(Math.max(e.crNasal, design.wrinkles * 0.6), 0, 1);

  return (
    <g>
      <defs><clipPath id={clip}><path d={paths.inside} /></clipPath></defs>
      {folds > 0.02 && (
        <g fill="none" stroke={design.line} strokeLinecap="round" strokeWidth={2.4} opacity={n2(0.5 * folds)}>
          {[-1, 1].map((s) => (
            <g key={s}>
              <path d={`M ${s * 26} -44 Q ${s * (m.w + 16)} -22 ${n2(s * (m.w + 15))} ${n2(m.cl - 6)}`} />
              <path d={`M ${n2(s * (m.w + 5))} ${n2(m.cl - 8)} Q ${n2(s * (m.w + 12))} ${n2(m.cl)} ${n2(s * (m.w + 5))} ${n2(m.cl + 8)}`} />
            </g>
          ))}
        </g>
      )}
      {gap > 0.3 && (
        <>
          <path d={paths.inside} fill={dark} />
          <g clipPath={`url(#${clip})`}>
            {tongueH > 0.5 && <ellipse cx={0} cy={n2(lo + 1)} rx={n2(m.w * 0.58)} ry={n2(tongueH)} fill={tongue} />}
            {hU > 0.3 && <rect x={n2(-m.w)} y={n2(m.up - 2)} width={n2(2 * m.w)} height={n2(hU + 2)} rx={4} fill="#fbf8f0" stroke="#d8cfbf" strokeWidth={1.2} />}
            {hL > 0.3 && <rect x={n2(-m.w)} y={n2(lo - hL)} width={n2(2 * m.w)} height={n2(hL + 2)} rx={4} fill="#f4efe4" stroke="#d8cfbf" strokeWidth={1.2} />}
          </g>
        </>
      )}
      <path d={paths.upperLip} fill={mix(design.lip, "#000000", 0.08)} stroke={outline} strokeWidth={2} strokeLinejoin="round" />
      <path d={paths.lowerLip} fill={mix(design.lip, "#ffffff", 0.1)} stroke={outline} strokeWidth={2} strokeLinejoin="round" />
      <path d={paths.seam} fill="none" stroke={mix(design.lip, "#1a0709", 0.7)} strokeWidth={2.8} strokeLinecap="round" opacity={clamp(1 - gap / 6, 0, 1)} />
      <ellipse cx={n2(-m.w * 0.15)} cy={n2(lo + m.tl * 0.5)} rx={n2(m.w * 0.28)} ry={n2(m.tl * 0.2)} fill="#ffffff" opacity={0.24} />
    </g>
  );
};

// ---- forehead and cheeks ----------------------------------------------------------------------
const Forehead = ({ design, e, lift }: { design: CharacterDesign; e: ExprParams; lift: number }) => {
  const lines = clamp(Math.max(e.crForehead, design.wrinkles * 0.5), 0, 1);
  const glab = clamp(Math.max(e.crGlab, design.wrinkles * 0.25), 0, 1);
  return (
    <g fill="none" stroke={design.line} strokeLinecap="round" strokeWidth={2.4}>
      {lines > 0.02 && [0, 1, 2].map((i) => (
        <path key={i} d={`M ${-68 + i * 6} ${n2(-112 - i * 15 + lift)} Q 0 ${n2(-121 - i * 15 + lift)} ${68 - i * 6} ${n2(-112 - i * 15 + lift)}`} opacity={n2(0.38 * lines * (1 - i * 0.18))} />
      ))}
      {glab > 0.02 && [-1, 1].map((s) => (
        <path key={s} d={`M ${s * 8} -66 Q ${s * 11} -52 ${s * 7} -37`} strokeWidth={3} opacity={n2(0.6 * glab)} />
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
  const turn = clamp(props.turn ?? 0, -1, 1);
  const at = Math.abs(turn);
  const s: FaceState = faceStateAt({ ...props, turn });
  const e = s.expr;

  const sx = 1 - 0.08 * at;
  const slide = turn * TURN_SLIDE;
  const farSide = turn === 0 ? 0 : turn > 0 ? 1 : -1;
  const eyeCenter = (side: -1 | 1) => side * FACE.eyeX * sx + slide;
  const eyeScale = (side: -1 | 1) => sx * (side === farSide ? 1 - 0.18 * at : 1 + 0.04 * at);

  const browColor = mix(design.hair, design.line, 0.55);
  const cheek = clamp(e.blush, 0, 1);
  const smileLift = clamp((-e.m_cl - 1) / 14, 0, 1);

  const eyes = ([-1, 1] as const).map((side) => (
    <g key={side} transform={`translate(${n2(eyeCenter(side))} ${FACE.eyeY}) scale(${n2(side * eyeScale(side))} 1)`}>
      <Eye
        uid={`${id}${side < 0 ? "L" : "R"}`} design={design} e={e} blink={s.blink}
        cover={e.eCover + s.life.cover} gaze={s.gaze} flip={side < 0}
        crow={clamp(Math.max(e.crCrow, design.wrinkles * 0.6), 0, 1)}
        bags={clamp(Math.max(e.crBags, design.wrinkles * 0.7), 0, 1)}
      />
    </g>
  ));

  const browLift = s.emphasis;
  return (
    <g transform={`translate(0 ${n2(s.life.nodY)}) rotate(${n2(s.life.roll)})`}>
      <defs>
        <radialGradient id={`${id}-cheek`}>
          <stop offset="0" stopColor={design.blush} stopOpacity="0.85" />
          <stop offset="1" stopColor={design.blush} stopOpacity="0" />
        </radialGradient>
      </defs>

      {([-1, 1] as const).map((side) => (
        <ellipse
          key={side} cx={n2(side * 100 * sx + slide * 0.9)} cy={n2(54 - 6 * smileLift)}
          rx={n2(32 * eyeScale(side))} ry={21} fill={`url(#${id}-cheek)`} opacity={n2(cheek)}
        />
      ))}

      <g transform={`translate(${n2(slide)} 0) scale(${n2(sx)} 1)`}>
        <Forehead design={design} e={e} lift={browLift} />
      </g>

      <g transform={`translate(${n2(slide * 1.15)} 0) scale(${n2(sx)} 1)`}>
        <Nose design={design} flare={e.noseFlare} />
      </g>

      <g transform={`translate(${n2(slide * 0.95)} ${FACE.mouthY}) scale(${n2(sx)} 1)`}>
        <Mouth uid={id} design={design} m={s.mouth} e={e} />
      </g>

      {eyes}

      <g transform={`translate(${n2(slide)} 0) scale(${n2(sx)} 1)`}>
        <g transform={`translate(0 ${n2(e.bYL + s.life.browL + browLift)})`}>
          <Brow side={-1} lift={0} e={e} color={browColor} />
        </g>
        <g transform={`translate(0 ${n2(e.bYR + s.life.browR + browLift)})`}>
          <Brow side={1} lift={0} e={e} color={browColor} />
        </g>
      </g>
    </g>
  );
};
