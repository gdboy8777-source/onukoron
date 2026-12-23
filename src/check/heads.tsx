import { AbsoluteFill, Img, useCurrentFrame } from "remotion";
import { Head } from "../face";
import { FONT, NORA, ROSA, SAM } from "../shared";
import type { CharacterDesign, Demo, Expression } from "../shared";
import back from "../../docs/style/target-nora-back.jpg";
import quarter from "../../docs/style/target-face.jpg";
import front from "../../docs/style/target-nora-front.jpg";
import side from "../../docs/style/target-side-view.jpg";
import rosa from "../../docs/style/target-rosa.jpg";
import sam from "../../docs/style/target-sam.jpg";

/**
 * The model sheet of the heads: every target head placed in HEAD SPACE (origin = middle of the head, chin at y = 190),
 * with a grid of 50. Agent 2 draws skull and face to it and Agent 5 the hair, so that the two fit without talking.
 * Frame 0 = targets with the grid, 20 = our heads with the target over them, 40 = ours with the grid.
 * The agreed numbers are in docs/style/HEAD.md. The manager keeps the placement the same; do not edit.
 */
type Panel = {
  label: string; src: string; design: CharacterDesign; turn: number; expression: Expression;
  /** Head units for one pixel of the picture; picture x of the head's middle axis; picture y of the chin. */
  k: number; cx: number; chin: number;
};
const PANELS: Panel[] = [
  { label: "front, turn 0", src: front, design: NORA, turn: 0, expression: "neutral", k: 3.19, cx: 696, chin: 155 },
  { label: "quarter, turn 1", src: quarter, design: NORA, turn: 1, expression: "sad", k: 0.711, cx: 616, chin: 580 },
  { label: "side, turn 2", src: side, design: NORA, turn: 2, expression: "neutral", k: 3.83, cx: 695, chin: 160 },
  { label: "back, turn 4", src: back, design: NORA, turn: 4, expression: "neutral", k: 3.29, cx: 694, chin: 166 },
  { label: "Sam, turn 1", src: sam, design: SAM, turn: 1, expression: "smile", k: 3.46, cx: 680, chin: 157 },
  { label: "Rosa, turn -1", src: rosa, design: ROSA, turn: -1, expression: "fear", k: 1.44, cx: 736, chin: 337 },
];
const W = 640;
const H = 540;
const X0 = -320;
const Y0 = -270;

const Grid = ({ faint }: { faint?: boolean }) => (
  <g opacity={faint ? 0.35 : 0.8}>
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

const Target = ({ p, opacity }: { p: Panel; opacity: number }) => (
  <Img src={p.src} style={{ position: "absolute", width: 1365 * p.k, left: -X0 - p.cx * p.k, top: 190 - Y0 - p.chin * p.k, opacity }} />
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

const Heads = () => {
  const part = Math.floor(useCurrentFrame() / 20);
  return (
    <AbsoluteFill style={{ background: "#dad3ca" }}>
      {PANELS.map((p, i) => (
        <div key={p.label} style={{ position: "absolute", left: (i % 3) * W, top: Math.floor(i / 3) * H, width: W, height: H, overflow: "hidden", boxShadow: "0 0 0 1px #1d2433" }}>
          {part === 0 && <Target p={p} opacity={1} />}
          {part > 0 && <svg style={{ position: "absolute" }} width={W} height={H} viewBox={`${X0} ${Y0} ${W} ${H}`}><Ours p={p} /></svg>}
          {part === 1 && <Target p={p} opacity={0.5} />}
          <svg style={{ position: "absolute" }} width={W} height={H} viewBox={`${X0} ${Y0} ${W} ${H}`}>
            <Grid faint={part === 1} />
            <text x={X0 + 60} y={Y0 + 34} fontSize={24} fontFamily={FONT} fontWeight={800} fill="#1d2433" stroke="#ffffff" strokeWidth={5} paintOrder="stroke">{p.label}</text>
          </svg>
        </div>
      ))}
    </AbsoluteFill>
  );
};

export const demos: Demo[] = [{ id: "match-heads", component: Heads, durationInFrames: 60 }];
