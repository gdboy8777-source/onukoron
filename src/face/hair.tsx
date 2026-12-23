import type { CharacterDesign } from "../shared";
import { mix } from "./color";

type Props = { design: CharacterDesign; ow: number; turn: number };

const darker = (c: string) => mix(c, "#000000", 0.42);
const lighter = (c: string) => mix(c, "#ffffff", 0.24);

// Curl centres for the curly style, in head space.
const BUMPS = Array.from({ length: 11 }, (_, i) => {
  const a = (200 + i * 14) * (Math.PI / 180);
  return { x: Math.cos(a) * 196, y: Math.sin(a) * 196 + 6, r: i % 2 ? 46 : 52 };
});
const FRINGE = Array.from({ length: 7 }, (_, i) => ({ x: -132 + 44 * i, y: -108 + 5 * Math.cos(i * 2.1), r: 29 }));

/** Hair behind the head and neck. Head space. */
export const HairBack = ({ design, ow, turn }: Props) => {
  const line = darker(design.hair);
  const fill = mix(design.hair, "#000000", 0.12);
  const s = { stroke: line, strokeWidth: ow, strokeLinejoin: "round" as const };
  const dx = -turn * 6;
  switch (design.hairStyle) {
    case "bob":
      return (
        <g transform={`translate(${dx} 0)`}>
          <path d="M 0 -226 C 160 -226 238 -130 238 -4 C 238 90 228 152 206 178 C 150 198 -150 198 -206 178 C -228 152 -238 90 -238 -4 C -238 -130 -160 -226 0 -226 Z" fill={fill} {...s} />
          <path d="M -150 150 C -90 180 90 180 150 150" fill="none" stroke={design.hairShade} strokeWidth={10} strokeLinecap="round" opacity={0.5} />
        </g>
      );
    case "curlyShort":
      return (
        <g transform={`translate(${dx} 0)`} fill={fill} {...s}>
          {BUMPS.map((b, i) => <circle key={i} cx={b.x} cy={b.y} r={b.r} />)}
          <circle cx={-204} cy={30} r={34} />
          <circle cx={204} cy={30} r={34} />
        </g>
      );
    default:
      return (
        <g transform={`translate(${dx} 0)`}>
          <circle cx={0} cy={-244} r={64} fill={fill} {...s} />
          <path d="M -34 -246 Q 0 -274 34 -246 M -40 -222 Q 0 -250 40 -222" fill="none" stroke={design.hairShade} strokeWidth={6} strokeLinecap="round" />
          <path d="M 0 -210 C 140 -210 212 -120 212 -10 C 212 40 192 62 170 62 L -170 62 C -192 62 -212 40 -212 -10 C -212 -120 -140 -210 0 -210 Z" fill={fill} {...s} />
          <ellipse cx={0} cy={-190} rx={52} ry={15} fill={design.top} stroke={darker(design.top)} strokeWidth={ow} />
        </g>
      );
  }
};

/** Hair in front of the face: fringe, side locks, scalp. Head space. */
export const HairFront = ({ design, ow, turn }: Props) => {
  const line = darker(design.hair);
  const s = { stroke: line, strokeWidth: ow, strokeLinejoin: "round" as const };
  const hi = lighter(design.hair);
  const dx = turn * 10;
  const strand = (d: string, w = 7, c = design.hairShade, o = 0.7) => (
    <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" opacity={o} />
  );
  switch (design.hairStyle) {
    case "bob":
      return (
        <g transform={`translate(${dx} 0)`}>
          <path d="M -206 82 C -230 -10 -206 -208 0 -210 C 206 -208 230 -10 206 82 L 190 114 C 176 56 178 -30 150 -66 C 112 -112 40 -116 -6 -126 C -66 -134 -128 -104 -150 -62 C -178 -22 -176 56 -190 114 Z" fill={design.hair} {...s} />
          {strand("M -112 -160 C -50 -196 60 -196 124 -156", 14, hi, 0.45)}
          {strand("M -6 -126 C -30 -160 -80 -178 -150 -166")}
          {strand("M 14 -124 C 60 -150 110 -146 156 -108")}
          {strand("M -170 -40 C -176 10 -182 60 -188 104", 6)}
          {strand("M 170 -40 C 176 10 182 60 188 104", 6)}
        </g>
      );
    case "curlyShort":
      return (
        <g transform={`translate(${dx} 0)`}>
          <path d="M -206 24 C -216 -120 -140 -216 0 -216 C 140 -216 216 -120 206 24 C 198 -30 172 -90 142 -106 C 80 -92 -80 -92 -142 -106 C -172 -90 -198 -30 -206 24 Z" fill={design.hair} />
          <g fill={design.hair} {...s}>
            {FRINGE.map((b, i) => <circle key={i} cx={b.x} cy={b.y} r={b.r} />)}
          </g>
          {/* re-cover the seam where the scallops meet the cap */}
          <path d="M -146 -128 C -80 -150 80 -150 146 -128 L 146 -104 C 80 -92 -80 -92 -146 -104 Z" fill={design.hair} />
          <circle cx={-190} cy={-16} r={26} fill={design.hair} {...s} />
          <circle cx={190} cy={-16} r={26} fill={design.hair} {...s} />
          {[[-90, -170], [-20, -186], [60, -176], [128, -150], [-140, -134], [20, -140], [-60, -130]].map(([x, y], i) => (
            <path key={i} d={`M ${x} ${y} a 15 15 0 1 1 -15 15 a 8 8 0 1 1 9 -8`} fill="none" stroke={design.hairShade} strokeWidth={5} strokeLinecap="round" opacity={0.85} />
          ))}
          {strand("M -100 -176 C -40 -200 40 -200 100 -176", 12, hi, 0.4)}
        </g>
      );
    default:
      return (
        <g transform={`translate(${dx} 0)`}>
          <path d="M -206 34 C -216 -112 -132 -212 0 -210 C 132 -212 216 -112 206 34 C 200 -30 178 -78 142 -98 C 90 -112 40 -112 0 -128 C -40 -112 -90 -112 -142 -98 C -178 -78 -200 -30 -206 34 Z" fill={design.hair} {...s} />
          {strand("M 0 -128 C -60 -152 -130 -140 -192 -50")}
          {strand("M 0 -128 C 60 -152 130 -140 192 -50")}
          {strand("M -10 -150 C -70 -180 -130 -160 -170 -110", 5)}
          {strand("M 10 -150 C 70 -180 130 -160 170 -110", 5)}
          {strand("M -100 -186 C -40 -206 40 -206 100 -186", 12, hi, 0.4)}
        </g>
      );
  }
};
