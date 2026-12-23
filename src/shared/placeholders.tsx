import type { CharacterDesign } from "./types";
import { BODY_HEIGHT } from "./constants";
import { FACE, HEAD_PATH, NECK_PIVOT } from "./head";

/** Plain head to test a face on. Children are drawn in head space. */
export const PlaceholderHead = ({ design, children }: { design: CharacterDesign; children?: React.ReactNode }) => (
  <g>
    <rect x={-48} y={NECK_PIVOT.y - 40} width={96} height={110} fill={design.skinShade} />
    <path d={HEAD_PATH} fill={design.skin} stroke={design.line} strokeWidth={3} />
    {children}
  </g>
);

/** Plain face to test a character with. */
export const PlaceholderFace = ({ design }: { design: CharacterDesign }) => (
  <g fill={design.line}>
    <circle cx={-FACE.eyeX} cy={FACE.eyeY} r={16} />
    <circle cx={FACE.eyeX} cy={FACE.eyeY} r={16} />
    <rect x={-45} y={FACE.mouthY - 5} width={90} height={10} rx={5} />
  </g>
);

/** Plain figure to test a set and camera with. (x, y) is the point between the feet. */
export const PlaceholderCharacter = ({ design, x, y }: { design: CharacterDesign; x: number; y: number }) => {
  const height = BODY_HEIGHT[design.age];
  const s = height / 860;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-70} y={-300} width={140} height={300} rx={30} fill={design.bottom} />
      <rect x={-110} y={-590} width={220} height={330} rx={70} fill={design.top} />
      <g transform="translate(0 -715) scale(0.76)">
        <PlaceholderHead design={design}><PlaceholderFace design={design} /></PlaceholderHead>
      </g>
    </g>
  );
};
