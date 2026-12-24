import type { CharacterDesign } from "../shared/types";
import { mix, n2 } from "./color";
import type { MouthParams } from "./mouth";

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

// ---- mouth in profile -------------------------------------------------------------------------
/** The lips seen from the side. Origin: the face line at the middle of the mouth; +x points out of the face. */
export const ProfileMouth = ({ uid, design, m, wide = 1 }: { uid: string; design: CharacterDesign; m: MouthParams; wide?: number }) => {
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
            {m.teeth > 0.2 && <rect x={-4} y={f(up - 1)} width={pu + 6} height={f(Math.min(gap * (0.5 + 0.5 * wide), (7 + 8 * wide) * m.teeth) + 1)} rx={3} fill={mix(wide > 0.5 ? "#fbf8f0" : "#f1e4d4", design.lip, wide > 0.5 ? 0.04 : 0.22)} />}
            {m.tongue > 0.2 && <ellipse cx={-d * 0.35} cy={f(lo - 1)} rx={d * 0.5} ry={f(Math.min(gap * 0.45, 14) * m.tongue)} fill={mix(design.lip, "#e0807c", 0.6)} />}
          </g>
        </>
      )}
      <path d={upper} fill={mix(design.lip, "#000000", 0.14)} stroke={outline} strokeWidth={1.6} strokeLinejoin="round" />
      <path d={lower} fill={mix(design.lip, "#ffffff", 0.1)} stroke={outline} strokeWidth={1.6} strokeLinejoin="round" />
      <path d={seam} fill="none" stroke={mix(design.lip, "#1a0709", 0.7)} strokeWidth={2.6} strokeLinecap="round" opacity={clamp(1 - gap / 6, 0, 1)} />
      <ellipse cx={f(pl * 0.35)} cy={f(lo + tl * 0.5 + 1)} rx={2.4} ry={f(tl * 0.18)} fill="#ffffff" opacity={0.28} />
    </g>
  );
};

