import { AbsoluteFill } from "remotion";
import { Head } from "../face";
import { FONT, NORA, ROSA, SAM } from "../shared";
import type { CharacterDesign, Demo, Expression } from "../shared";

/**
 * Our heads in head space (origin = middle of the head, chin at y = 190) with a grid of 50, so that face (Agent 2) and hair
 * (Agent 5) can be checked for fit. The same in every round; do not edit.
 */
type Panel = {
  label: string; design: CharacterDesign; turn: number; expression: Expression;
};
const PANELS: Panel[] = [
  { label: "front, turn 0", design: NORA, turn: 0, expression: "neutral" },
  { label: "quarter, turn 1", design: NORA, turn: 1, expression: "sad" },
  { label: "side, turn 2", design: NORA, turn: 2, expression: "neutral" },
  { label: "back, turn 4", design: NORA, turn: 4, expression: "neutral" },
  { label: "Sam, turn 1", design: SAM, turn: 1, expression: "smile" },
  { label: "Rosa, turn -1", design: ROSA, turn: -1, expression: "fear" },
];
const W = 640;
const H = 540;
const X0 = -320;
const Y0 = -270;

const Grid = () => (
  <g opacity={0.35}>
    {Array.from({ length: 13 }, (_, i) => -300 + i * 50).map((x) => (
      <g key={`x${x}`}>
        <line x1={x} x2={x} y1={Y0} y2={Y0 + H} stroke={x === 0 ? "#e0218a" : "#1d6fd8"} strokeWidth={x === 0 ? 2 : 0.8} />
        {x % 100 === 0 && <text x={x + 3} y={Y0 + H - 6} fontSize={15} fontFamily={FONT} fill="#e0218a">{x}</text>}
      </g>
    ))}
    {Array.from({ length: 11 }, (_, i) => -250 + i * 50).map((y) => (
      <g key={`y${y}`}>
        <line x1={X0} x2={X0 + W} y1={y} y2={y} stroke={y === 0 ? "#e0218a" : "#1d6fd8"} strokeWidth={y === 0 ? 2 : 0.8} />
        <text x={X0 + 3} y={y - 3} fontSize={15} fontFamily={FONT} fill="#e0218a">{y}</text>
      </g>
    ))}
  </g>
);

const Ours = ({ p }: { p: Panel }) => {
  const slot = { design: p.design, frame: 90, turn: p.turn, hairAngle: 0, outline: 3, expressions: [{ frame: -60, expression: p.expression }] };
  return (
    <g>
      <Head layer="back" {...slot} />
      <Head layer="front" {...slot} />
    </g>
  );
};

const Heads = () => (
  <AbsoluteFill style={{ background: "#dad3ca" }}>
    {PANELS.map((p, i) => (
      <svg key={p.label} style={{ position: "absolute", left: (i % 3) * W, top: Math.floor(i / 3) * H }} width={W} height={H} viewBox={`${X0} ${Y0} ${W} ${H}`}>
        <Ours p={p} />
        <Grid />
        <text x={X0 + 60} y={Y0 + 34} fontSize={24} fontFamily={FONT} fontWeight={800} fill="#1d2433" stroke="#ffffff" strokeWidth={5} paintOrder="stroke">{p.label}</text>
      </svg>
    ))}
  </AbsoluteFill>
);

export const demos: Demo[] = [{ id: "match-heads", component: Heads, durationInFrames: 60 }];
