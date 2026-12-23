import type { CharacterDesign } from "../shared/types";
import { mix, n2 } from "./color";
import type { ExprParams } from "./expressions";
import { mouthGap, mouthPaths, type MouthParams } from "./mouth";

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

// ---- mouth ------------------------------------------------------------------------------------
export type MouthViewProps = {
  uid: string; design: CharacterDesign; m: MouthParams; wl: number; wr: number; e: ExprParams;
  /** Where the folds start, relative to the mouth, and how strong each side is. */
  foldTop: { l: number; r: number; y: number }; foldK: { l: number; r: number };
};

export const Mouth = ({ uid, design, m, wl, wr, e, foldTop, foldK }: MouthViewProps) => {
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
      <path d={paths.upperLip} fill={mix(design.lip, "#000000", 0.2)} stroke={outline} strokeWidth={1.6} strokeLinejoin="round" />
      <path d={paths.lowerLip} fill={mix(design.lip, "#ffffff", 0.12)} stroke={outline} strokeWidth={1.6} strokeLinejoin="round" />
      <path d={paths.seam} fill="none" stroke={mix(design.lip, "#1a0709", 0.7)} strokeWidth={2.8} strokeLinecap="round" opacity={clamp(1 - gap / 6, 0, 1)} />
      <ellipse cx={n2(mid - half * 0.15)} cy={n2(lo + m.tl * 0.5)} rx={n2(half * 0.28)} ry={n2(m.tl * 0.2)} fill="#ffffff" opacity={0.34} />
    </g>
  );
};

