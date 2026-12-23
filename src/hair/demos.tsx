import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FONT, HEIGHT, PEOPLE, WIDTH } from "../shared";
import type { Demo } from "../shared";
import { Head } from "../face";

/** All styles, turning through every view. */
const HAIR_KEYS = [0, 1, 2, 3, 4, -3, -2, -1];
const hairTurn = (frame: number) => {
  const f = frame % 360;
  const i = Math.floor(f / 45), k = f % 45;
  const a = HAIR_KEYS[i], b = HAIR_KEYS[(i + 1) % 8];
  const u = Math.max(0, Math.min(1, (k - 15) / 30));
  const e = u * u * (3 - 2 * u);
  // 4 and -4 are the same view from behind: go through it.
  const bb = a === 4 && b === -3 ? -4 : b;
  return a + (bb - a) * e;
};
const HairDemo = () => {
  const frame = useCurrentFrame();
  const turn = hairTurn(frame);
  return (
    <AbsoluteFill style={{ background: "#efe5d3" }}>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
        {PEOPLE.map((design, col) => {
          const slot = { design, frame, turn, hairAngle: 0, outline: 3, seed: `hair-${design.id}` };
          return (
            <g key={design.id} transform={`translate(${160 + col * 320} 400) scale(0.56)`}>
              <Head layer="back" {...slot} />
              <rect x={-60} y={120} width={120} height={150} fill={design.skinShade} />
              <path d="M -250 400 C -250 330 -140 262 0 262 C 140 262 250 330 250 400 Z" fill={design.top} />
              <Head layer="front" {...slot} />
            </g>
          );
        })}
        {PEOPLE.map((design, col) => <text key={design.id} x={160 + col * 320} y={800} textAnchor="middle" fontFamily={FONT} fontWeight={500} fontSize={30} fill="#6b5a45">{design.id}</text>)}
        <text x={960} y={60} textAnchor="middle" fontFamily={FONT} fontWeight={500} fontSize={36} fill="#6b5a45">{`turn ${turn.toFixed(2)}`}</text>
      </svg>
    </AbsoluteFill>
  );
};

export const demos: Demo[] = [
  { id: "face-hair", component: HairDemo, durationInFrames: 360 },
];
