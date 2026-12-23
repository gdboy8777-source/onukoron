import type { ReactNode } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import {
  FONT, HEIGHT, LEO, NORA, ROSA, WIDTH, PlaceholderHead, sec,
  type CharacterDesign, type Demo, type Expression, type ExpressionKey, type RhubarbCue,
} from "../shared";
import cueData from "../../public/audio/test-line-en.cues.json";
import { Face } from "./Face";
import { mix } from "./color";

const CUES = cueData as RhubarbCue[];
const PAPER = "#f3ead9";
const INK = "#6b5a45";

/** A head with a plain torso, so the face is seen the way a viewer will see it. */
const Person = ({ design, x, y, scale, children }: { design: CharacterDesign; x: number; y: number; scale: number; children: ReactNode }) => (
  <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path
      d="M -235 380 C -235 320 -130 238 0 238 C 130 238 235 320 235 380 Z"
      fill={design.top} stroke={mix(design.top, "#000000", 0.35)} strokeWidth={3}
    />
    <PlaceholderHead design={design}>{children}</PlaceholderHead>
  </g>
);

const Backdrop = ({ children }: { children: ReactNode }) => (
  <AbsoluteFill style={{ background: `linear-gradient(180deg, ${PAPER}, #e8dcc4)` }}>
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>{children}</svg>
  </AbsoluteFill>
);

const Label = ({ x, y, text, size = 30, fill = INK, weight = 500 }: { x: number; y: number; text: string; size?: number; fill?: string; weight?: number }) => (
  <text x={x} y={y} textAnchor="middle" fontFamily={FONT} fontWeight={weight} fontSize={size} fill={fill}>{text}</text>
);

const hold = (expression: Expression, intensity = 1): ExpressionKey[] => [{ frame: -60, expression, intensity }];

// ---- face-expressions -------------------------------------------------------------------------
const ORDER: { expression: Expression; design: CharacterDesign; seed: string }[] = [
  { expression: "neutral", design: NORA, seed: "a" },
  { expression: "surprise", design: LEO, seed: "b" },
  { expression: "smile", design: ROSA, seed: "c" },
  { expression: "delight", design: LEO, seed: "d" },
  { expression: "worry", design: NORA, seed: "e" },
  { expression: "anger", design: ROSA, seed: "f" },
  { expression: "shout", design: NORA, seed: "g" },
  { expression: "sideEye", design: LEO, seed: "h" },
];

const Expressions = ({ labels }: { labels: boolean }) => {
  const frame = useCurrentFrame();
  return (
    <Backdrop>
      {ORDER.map((item, i) => {
        const cx = 240 + (i % 4) * 480;
        const top = i < 4 ? 0 : 540;
        // Each face starts neutral and moves to its expression at frame 30.
        const keys: ExpressionKey[] = [{ frame: 0, expression: "neutral" }, { frame: 30, expression: item.expression }];
        return (
          <g key={item.expression}>
            <Person design={item.design} x={cx} y={top + 215} scale={0.78}>
              <Face design={item.design} frame={frame} expressions={keys} seed={item.seed} />
            </Person>
            {labels && <Label x={cx} y={top + 505} text={item.expression} fill="#fffaf0" weight={800} />}
          </g>
        );
      })}
    </Backdrop>
  );
};

// ---- face-talk --------------------------------------------------------------------------------
const NORA_LINE = CUES.filter((c) => c.endS <= 7.2);
const LEO_LINE = CUES.filter((c) => c.startS >= 7.5);

const NORA_KEYS: ExpressionKey[] = [
  { frame: 0, expression: "neutral" },
  { frame: 40, expression: "worry", intensity: 0.6 },
  { frame: 170, expression: "worry", intensity: 0.9 },
  { frame: 250, expression: "surprise", intensity: 0.9 },
  { frame: 330, expression: "anger", intensity: 0.75 },
  { frame: 400, expression: "sideEye", intensity: 0.9 },
  { frame: 520, expression: "sideEye", intensity: 0.6 },
  { frame: 565, expression: "smile", intensity: 0.8 },
];
const LEO_KEYS: ExpressionKey[] = [
  { frame: 0, expression: "neutral" },
  { frame: 335, expression: "worry", intensity: 0.7 },
  { frame: 452, expression: "anger", intensity: 0.55 },
  { frame: 510, expression: "smile", intensity: 0.7 },
  { frame: 540, expression: "delight", intensity: 0.9 },
];
const ROSA_KEYS: ExpressionKey[] = [
  { frame: 0, expression: "neutral" },
  { frame: 250, expression: "surprise", intensity: 0.35 },
  { frame: 340, expression: "sideEye", intensity: 0.5 },
  { frame: 480, expression: "smile", intensity: 0.5 },
];

const Talk = () => {
  const frame = useCurrentFrame();
  const noraSpeaks = frame < 435;
  return (
    <Backdrop>
      <Person design={ROSA} x={960} y={400} scale={0.95}>
        <Face design={ROSA} frame={frame} seed="rosa" listening turn={0} gaze={{ x: frame < 330 ? -0.5 : 0.5, y: 0 }} expressions={ROSA_KEYS} />
      </Person>
      <Person design={NORA} x={380} y={330} scale={1.3}>
        <Face
          design={NORA} frame={frame} seed="nora" turn={0.22} gaze={{ x: frame > 330 ? 0.55 : 0, y: 0 }}
          expressions={NORA_KEYS} cues={NORA_LINE} cuesStartFrame={0} listening={!noraSpeaks}
        />
      </Person>
      <Person design={LEO} x={1540} y={380} scale={1.2}>
        <Face
          design={LEO} frame={frame} seed="leo" turn={-0.22} gaze={{ x: -0.6, y: 0 }}
          expressions={LEO_KEYS} cues={LEO_LINE} cuesStartFrame={0} listening={noraSpeaks}
        />
      </Person>
      <Label x={380} y={1010} text="Nora" size={34} />
      <Label x={960} y={1010} text="Rosa" size={34} />
      <Label x={1540} y={1010} text="Leo" size={34} />
      <Audio src={staticFile("audio/test-line-en.wav")} />
    </Backdrop>
  );
};

// ---- face-listen ------------------------------------------------------------------------------
const Listen = () => {
  const frame = useCurrentFrame();
  const cast: { design: CharacterDesign; x: number; seed: string; keys: ExpressionKey[]; turn: number }[] = [
    { design: NORA, x: 330, seed: "listen-nora", turn: 0.2, keys: [{ frame: 0, expression: "worry", intensity: 0.35 }, { frame: 220, expression: "surprise", intensity: 0.5 }] },
    { design: ROSA, x: 960, seed: "listen-rosa", turn: 0, keys: [{ frame: 0, expression: "neutral" }, { frame: 200, expression: "smile", intensity: 0.6 }] },
    { design: LEO, x: 1590, seed: "listen-leo", turn: -0.2, keys: [{ frame: 0, expression: "neutral" }, { frame: 120, expression: "surprise", intensity: 0.5 }, { frame: 240, expression: "worry", intensity: 0.5 }] },
  ];
  return (
    <Backdrop>
      {cast.map((c) => (
        <g key={c.seed}>
          <Person design={c.design} x={c.x} y={330} scale={1.15}>
            <Face design={c.design} frame={frame} seed={c.seed} listening turn={c.turn} gaze={{ x: -c.turn * 1.5, y: 0 }} expressions={c.keys} />
          </Person>
          <Label x={c.x} y={1010} text={c.design.id} size={34} />
        </g>
      ))}
      <Label x={960} y={80} text="listening: nods, brows, eyes, blinks" size={36} />
    </Backdrop>
  );
};

// ---- face-turn --------------------------------------------------------------------------------
const Turn = () => {
  const frame = useCurrentFrame();
  const cast: { design: CharacterDesign; x: number; phase: number; expression: Expression }[] = [
    { design: NORA, x: 330, phase: 0, expression: "smile" },
    { design: ROSA, x: 960, phase: 0.33, expression: "neutral" },
    { design: LEO, x: 1590, phase: 0.66, expression: "surprise" },
  ];
  return (
    <Backdrop>
      {cast.map((c) => {
        // Sweeps from one side to the other and reaches -1 and 1 exactly.
        const turn = Math.max(-1, Math.min(1, Math.sin(((frame / 240) + c.phase) * Math.PI * 2) * 1.0));
        return (
          <g key={c.design.id}>
            <Person design={c.design} x={c.x} y={330} scale={1.15}>
              <Face design={c.design} frame={frame} seed={`turn-${c.design.id}`} turn={turn} expressions={hold(c.expression, c.expression === "surprise" ? 0.6 : 0.8)} />
            </Person>
            <Label x={c.x} y={1010} text={`turn ${turn.toFixed(2)}`} size={34} />
          </g>
        );
      })}
    </Backdrop>
  );
};

// ---- face-people ------------------------------------------------------------------------------
/** Same shapes, but every colour is one grey: skin, hair, eyes, lips. Only the drawing is left. */
const grey = (design: CharacterDesign): CharacterDesign => ({
  ...design,
  skin: "#cfcfcf", skinShade: "#b4b4b4", line: "#4f4f4f", blush: "#bdbdbd",
  hair: "#6a6a6a", hairShade: "#555555", iris: "#7c7c7c", lip: "#8a8a8a",
  top: "#9a9a9a", topShade: "#808080",
});

const PEOPLE_KEYS: ExpressionKey[] = [
  { frame: 0, expression: "neutral" },
  { frame: 100, expression: "smile", intensity: 0.9 },
  { frame: 200, expression: "surprise", intensity: 0.85 },
  { frame: 300, expression: "anger", intensity: 0.8 },
  { frame: 400, expression: "sideEye", intensity: 0.9 },
];
const PEOPLE_NAMES = ["at rest", "smile", "surprise", "anger", "side-eye"];

const People = () => {
  const frame = useCurrentFrame();
  const step = Math.min(4, Math.floor(frame / 100));
  return (
    <Backdrop>
      {[NORA, LEO, ROSA].map((design, i) => {
        const x = 330 + i * 630;
        return (
          <g key={design.id}>
            {[design, grey(design)].map((d, row) => (
              <g key={row} transform={`translate(${x} ${row === 0 ? 300 : 770}) scale(0.92)`}>
                <PlaceholderHead design={d}>
                  <Face design={d} frame={frame} seed={`people-${design.id}`} expressions={PEOPLE_KEYS} gaze={{ x: 0, y: 0 }} />
                </PlaceholderHead>
              </g>
            ))}
            <Label x={x} y={540} text={design.id[0].toUpperCase() + design.id.slice(1)} size={34} weight={800} />
            <Label x={x} y={1040} text="same faces, one grey" size={26} />
          </g>
        );
      })}
      <Label x={960} y={62} text={PEOPLE_NAMES[step]} size={40} weight={800} />
    </Backdrop>
  );
};

export const demos: Demo[] = [
  { id: "face-people", component: People, durationInFrames: 500 },
  { id: "face-expressions", component: () => <Expressions labels />, durationInFrames: 150 },
  { id: "face-expressions-plain", component: () => <Expressions labels={false} />, durationInFrames: 150 },
  { id: "face-talk", component: Talk, durationInFrames: 600 },
  { id: "face-listen", component: Listen, durationInFrames: sec(6) },
  { id: "face-turn", component: Turn, durationInFrames: 240 },
];
