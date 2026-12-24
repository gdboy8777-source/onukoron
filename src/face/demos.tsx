import type { ReactNode } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import {
  FONT, HEIGHT, JESS, LEO, NECK_EDGES, NORA, PEOPLE, ROSA, SAM, TYLER, WIDTH, sec,
  type CharacterDesign, type Demo, type Expression, type ExpressionKey, type FaceProps, type RhubarbCue,
} from "../shared";
import cueData from "../../public/audio/test-line-en.cues.json";
import { Head } from "./Head";
import { mix } from "./color";
import { makePerson, type PersonSpec } from "./people";

void TYLER; void SAM; void JESS;
const CUES = cueData as RhubarbCue[];
const PAPER = "#f3ead9";
const INK = "#6b5a45";

/** x of the two edges of the neck for a head turned by `turn`, as the body will draw them. */
const neckEdges = (turn: number) => {
  const t = Math.min(4, Math.abs(turn));
  const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
  const F = NECK_EDGES.front, Q = NECK_EDGES.quarter, S = NECK_EDGES.side;
  let back: number, front: number;
  if (t <= 1) { back = lerp(F.back, Q.back, t); front = lerp(F.front, Q.front, t); }
  else if (t <= 2) { back = lerp(Q.back, S.back, t - 1); front = lerp(Q.front, S.front, t - 1); }
  else { back = lerp(S.back, F.back, (t - 2) / 2); front = lerp(S.front, F.front, (t - 2) / 2); }
  return turn >= 0 ? { l: back, r: front } : { l: -front, r: -back };
};

type HeadProps = Omit<FaceProps, "design" | "frame" | "turn">;

/** A head with a plain neck and shoulders, so the head is seen the way a viewer will see it. */
const Person = ({ design, x, y, scale, frame, turn = 0, hairAngle = 0, ...rest }: { design: CharacterDesign; x: number; y: number; scale: number; frame: number; turn?: number; hairAngle?: number } & HeadProps) => {
  const n = neckEdges(turn);
  const slot = { design, frame, turn, hairAngle, outline: 3 };
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <Head layer="back" {...slot} {...rest} />
      <path d={`M ${n.l} 120 L ${n.l} 262 L ${n.r} 262 L ${n.r} 120 Z`} fill={mix(design.skin, design.skinShade, 0.55)} stroke={design.line} strokeWidth={3} />
      <path
        d="M -250 400 C -250 330 -140 262 0 262 C 140 262 250 330 250 400 Z"
        fill={design.top} stroke={mix(design.top, "#000000", 0.35)} strokeWidth={3}
      />
      <Head layer="front" {...slot} {...rest} />
    </g>
  );
};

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
const ORDER: { expression: Expression; design: CharacterDesign; seed: string; turn: number }[] = [
  { expression: "neutral", design: NORA, seed: "a", turn: 0.3 },
  { expression: "surprise", design: LEO, seed: "b", turn: 0 },
  { expression: "smile", design: ROSA, seed: "c", turn: 0.3 },
  { expression: "delight", design: LEO, seed: "d", turn: 0 },
  { expression: "worry", design: NORA, seed: "e", turn: 0 },
  { expression: "anger", design: ROSA, seed: "f", turn: -0.3 },
  { expression: "shout", design: NORA, seed: "g", turn: 0 },
  { expression: "sideEye", design: LEO, seed: "h", turn: 0.3 },
];

const Expressions = ({ labels }: { labels: boolean }) => {
  const frame = useCurrentFrame();
  return (
    <Backdrop>
      {ORDER.map((item, i) => {
        const cx = 240 + (i % 4) * 480;
        const top = i < 4 ? 0 : 540;
        const keys: ExpressionKey[] = [{ frame: 0, expression: "neutral" }, { frame: 30, expression: item.expression }];
        return (
          <g key={item.expression}>
            <Person design={item.design} x={cx} y={top + 235} scale={0.74} frame={frame} turn={item.turn} expressions={keys} seed={item.seed} />
            {labels && <Label x={cx} y={top + 512} text={item.expression} fill="#fffaf0" weight={800} />}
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
      <Person design={ROSA} x={960} y={400} scale={0.95} frame={frame} seed="rosa" listening turn={0} gaze={{ x: frame < 330 ? -0.5 : 0.5, y: 0 }} expressions={ROSA_KEYS} />
      <Person design={NORA} x={400} y={330} scale={1.3} frame={frame} seed="nora" turn={1} gaze={{ x: frame > 330 ? 0.55 : 0, y: 0 }}
        expressions={NORA_KEYS} cues={NORA_LINE} cuesStartFrame={0} listening={!noraSpeaks} />
      <Person design={LEO} x={1520} y={380} scale={1.2} frame={frame} seed="leo" turn={-1} gaze={{ x: -0.6, y: 0 }}
        expressions={LEO_KEYS} cues={LEO_LINE} cuesStartFrame={0} listening={noraSpeaks} />
      <Label x={400} y={1010} text="Nora" size={34} />
      <Label x={960} y={1010} text="Rosa" size={34} />
      <Label x={1520} y={1010} text="Leo" size={34} />
      <Audio src={staticFile("audio/test-line-en.wav")} />
    </Backdrop>
  );
};

// ---- face-listen ------------------------------------------------------------------------------
const Listen = () => {
  const frame = useCurrentFrame();
  const cast: { design: CharacterDesign; x: number; seed: string; keys: ExpressionKey[]; turn: number }[] = [
    { design: NORA, x: 330, seed: "listen-nora", turn: 1, keys: [{ frame: 0, expression: "worry", intensity: 0.35 }, { frame: 220, expression: "surprise", intensity: 0.5 }] },
    { design: ROSA, x: 960, seed: "listen-rosa", turn: 0, keys: [{ frame: 0, expression: "neutral" }, { frame: 200, expression: "smile", intensity: 0.6 }] },
    { design: LEO, x: 1590, seed: "listen-leo", turn: -1, keys: [{ frame: 0, expression: "neutral" }, { frame: 120, expression: "surprise", intensity: 0.5 }, { frame: 240, expression: "worry", intensity: 0.5 }] },
  ];
  return (
    <Backdrop>
      {cast.map((c) => (
        <g key={c.seed}>
          <Person design={c.design} x={c.x} y={330} scale={1.15} frame={frame} seed={c.seed} listening turn={c.turn} gaze={{ x: -c.turn * 0.8, y: 0 }} expressions={c.keys} />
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
        // Sweeps from the left profile to the right profile and back.
        const turn = Math.sin(((frame / 240) + c.phase) * Math.PI * 2) * 2;
        return (
          <g key={c.design.id}>
            <Person design={c.design} x={c.x} y={330} scale={1.15} frame={frame} seed={`turn-${c.design.id}`} turn={turn} expressions={hold(c.expression, c.expression === "surprise" ? 0.6 : 0.8)} />
            <Label x={c.x} y={1010} text={`turn ${turn.toFixed(2)}`} size={34} />
          </g>
        );
      })}
    </Backdrop>
  );
};

// ---- face-views: six people, every direction ------------------------------------------------------
const VIEW_SETS = [[0, 1, 2], [3, 4, -1], [-2, -0.5, 0.5], [1.5, 2.5, -3]];
const Views = () => {
  const frame = useCurrentFrame();
  const turns = VIEW_SETS[Math.min(3, Math.floor(frame / 30))];
  return (
    <Backdrop>
      <defs>{[0, 1, 2].map((r) => <clipPath key={r} id={`views-row${r}`}><rect x={0} y={r * 355 + 8} width={WIDTH} height={345} /></clipPath>)}</defs>
      {turns.map((turn, row) => (
        <g key={row} clipPath={`url(#views-row${row})`}>
          {PEOPLE.map((design, col) => (
            <Person key={design.id} design={design} x={160 + col * 320} y={row * 355 + 168} scale={0.66} frame={frame} turn={turn} seed={`views-${design.id}`} expressions={hold("neutral")} />
          ))}
          <text x={14} y={row * 355 + 40} fontFamily={FONT} fontSize={30} fontWeight={800} fill={INK}>{`turn ${turn}`}</text>
        </g>
      ))}
      {PEOPLE.map((design, col) => <Label key={design.id} x={160 + col * 320} y={1068} text={design.id} size={24} />)}
    </Backdrop>
  );
};

// ---- face-spin: one head turns slowly from the left profile to the right profile, talking ----------
const SPIN_KEYS: ExpressionKey[] = [
  { frame: 0, expression: "neutral" }, { frame: 120, expression: "smile", intensity: 0.5 },
  { frame: 300, expression: "surprise", intensity: 0.5 }, { frame: 400, expression: "worry", intensity: 0.6 },
];
const SPIN_FRAMES = 480;
const Spin = () => {
  const frame = useCurrentFrame();
  const u = Math.min(1, frame / SPIN_FRAMES);
  const turn = -2 + 4 * (0.5 - 0.5 * Math.cos(Math.PI * u));
  return (
    <Backdrop>
      <Person design={NORA} x={960} y={420} scale={1.7} frame={frame} turn={turn} seed="spin" cues={CUES} cuesStartFrame={0} expressions={SPIN_KEYS} />
      <Label x={960} y={1040} text={`turn ${turn.toFixed(2)}`} size={36} />
      <Audio src={staticFile("audio/test-line-en.wav")} />
    </Backdrop>
  );
};

// ---- face-feelings: front and quarter ---------------------------------------------------------
const FEELINGS: Expression[] = ["sad", "cry", "fear", "suspicious", "disgust", "laugh", "think"];
const Feelings = () => {
  const frame = useCurrentFrame();
  const who = [NORA, LEO, ROSA, SAM, JESS, TYLER, NORA];
  return (
    <Backdrop>
      {FEELINGS.map((expression, i) => {
        const cx = 140 + i * 273;
        const keys: ExpressionKey[] = [{ frame: 0, expression: "neutral" }, { frame: 30, expression }];
        return (
          <g key={expression}>
            <Person design={who[i]} x={cx} y={210} scale={0.52} frame={frame} turn={0} expressions={keys} seed={`f${i}`} />
            <Person design={who[(i + 3) % 7]} x={cx} y={640} scale={0.52} frame={frame} turn={i % 2 ? -1 : 1} expressions={keys} seed={`g${i}`} />
            <Label x={cx} y={830} text={expression} size={32} weight={800} />
          </g>
        );
      })}
    </Backdrop>
  );
};


// ---- face-people: six faces, as the film will see them ---------------------------------------------------
const PEOPLE_FEEL: { expression: Expression; intensity: number; turn: number }[] = [
  { expression: "worry", intensity: 0.7, turn: 1 }, { expression: "delight", intensity: 0.8, turn: 0 }, { expression: "smile", intensity: 0.6, turn: -1 },
  { expression: "suspicious", intensity: 0.8, turn: 1 }, { expression: "surprise", intensity: 0.7, turn: 0 }, { expression: "sad", intensity: 0.8, turn: -1 },
];
const PeopleDemo = () => {
  const frame = useCurrentFrame();
  return (
    <Backdrop>
      {PEOPLE.map((design, i) => {
        const f = PEOPLE_FEEL[i];
        const cx = 330 + (i % 3) * 630, top = i < 3 ? 0 : 540;
        return (
          <g key={design.id}>
            <Person design={design} x={cx} y={top + 290} scale={1.15} frame={frame} turn={f.turn} seed={`ppl-${design.id}`} listening
              gaze={{ x: -f.turn * 0.6, y: 0 }} expressions={[{ frame: 0, expression: "neutral" }, { frame: 30, expression: f.expression, intensity: f.intensity }]} />
          </g>
        );
      })}
    </Backdrop>
  );
};


// ---- face-six: all six faces, no hair, one calm expression; front, quarter and side (round 8) ---------------------------
const BOY8: CharacterDesign = { ...LEO, id: "boy", skin: "#efc7a0", skinShade: "#d4a47a", line: "#7f5237", blush: "#ea8f7b", iris: "#4d7a96", hair: "#c99f5f" };
const SIX = [NORA, BOY8, ROSA, SAM, JESS, TYLER];
const bare = (d: CharacterDesign): CharacterDesign => ({ ...d, hairStyle: "bald", hat: undefined });
const SixHeads = ({ turns, expression = "neutral", talk = false, frame0 = 0, labels = true }: { turns: number[]; expression?: Expression; talk?: boolean; frame0?: number; labels?: boolean }) => {
  const frame = useCurrentFrame() + frame0;
  return (
    <AbsoluteFill style={{ background: "#dad3ca" }}>
      {turns.flatMap((turn, r) => SIX.map((d, i) => {
        const slot = { design: bare(d), frame, turn: turn * (i % 2 ? -1 : 1), hairAngle: 0, outline: 3, expressions: [{ frame: -60, expression }], cues: talk ? CUES : undefined, cuesStartFrame: 0, listening: !talk };
        const W = 1920 / 6, H = 1080 / turns.length;
        return (
          <svg key={`${r}${d.id}`} style={{ position: "absolute", left: i * W, top: r * H }} width={W} height={H} viewBox="-170 -215 340 450">
            <Head layer="back" {...slot} />
            <Head layer="front" {...slot} />
            {labels && <text x={-160} y={-196} fontSize={20} fontFamily={FONT} fontWeight={800} fill="#1d2433">{d.id}</text>}
          </svg>
        );
      }))}
    </AbsoluteFill>
  );
};

// ---- face-crowd: 12 people from makePerson -----------------------------------------------------------
const CROWD_SPECS: PersonSpec[] = [
  { seed: 1, age: "adult", figure: "feminine" }, { seed: 2, age: "elder", figure: "masculine", role: "neighbor" }, { seed: 3, age: "adult", figure: "masculine", role: "police" },
  { seed: 4, age: "adult", figure: "feminine", role: "teacher" }, { seed: 5, age: "child", figure: "feminine" }, { seed: 6, age: "adult", figure: "masculine", override: { hat: { kind: "baseballCap", color: "#3a6ea5", shade: "#27507e" } } },
  { seed: 7, age: "elder", figure: "feminine", role: "neighbor" }, { seed: 8, age: "adult", figure: "feminine", role: "police" }, { seed: 9, age: "child", figure: "masculine", override: { hat: { kind: "beanie", color: "#c4523a", shade: "#8f3a28" } } },
  { seed: 10, age: "adult", figure: "masculine", role: "teacher" }, { seed: 11, age: "adult", figure: "feminine", role: "cook" }, { seed: 12, age: "adult", figure: "masculine", skin: 0.9 },
];
const CROWD = CROWD_SPECS.map(makePerson);
const CROWD_TURN = [0, 1, -1, 0.5, 0, 1, -0.5, 1, 0, -1, 0.5, 0];
const CrowdDemo = () => {
  const frame = useCurrentFrame();
  return (
    <Backdrop>
      <defs>{[0, 1].map((r) => <clipPath key={r} id={`crowd-row${r}`}><rect x={0} y={r * 540} width={WIDTH} height={540} /></clipPath>)}</defs>
      {CROWD.map((design, i) => {
        const row = Math.floor(i / 6), col = i % 6;
        const kids = design.age === "child" ? 0.88 : 1;
        return (
          <g key={design.id} clipPath={`url(#crowd-row${row})`}>
            <Person design={design} x={160 + col * 320} y={row * 540 + 300 + (design.age === "child" ? 28 : 0)} scale={0.72 * kids} frame={frame} turn={CROWD_TURN[i]} seed={`crowd-${i}`} listening expressions={hold(i % 3 === 0 ? "smile" : "neutral", 0.5)} />
          </g>
        );
      })}
    </Backdrop>
  );
};

// ---- face-feelings-15: all 15 expressions at intensity 1, heads 150 px high (scale 0.4), held after the take ----------
const ALL15: Expression[] = ["neutral", "surprise", "smile", "delight", "worry", "anger", "shout", "sideEye", "sad", "cry", "fear", "suspicious", "disgust", "laugh", "think"];
const Feelings15 = () => {
  const frame = useCurrentFrame();
  const who = PEOPLE;
  return (
    <Backdrop>
      {ALL15.map((expression, i) => {
        const cx = 190 + (i % 5) * 385, top = Math.floor(i / 5) * 360;
        const keys: ExpressionKey[] = [{ frame: 0, expression: "neutral" }, { frame: 20, expression, intensity: 1 }];
        return (
          <g key={expression}>
            <Person design={who[i % 6]} x={cx} y={top + 165} scale={0.4} frame={frame} turn={i % 3 === 1 ? 0.6 : 0} expressions={keys} seed={`f15-${i}`} />
            <Label x={cx} y={top + 350} text={expression} size={28} weight={800} />
          </g>
        );
      })}
    </Backdrop>
  );
};

/** All 15 feelings on Nora (left) and Sam (right): the sheet of round 7. Intensity 1, a quarter turn on every third. */
const FeelingsPair = () => {
  const frame = useCurrentFrame();
  return (
    <Backdrop>
      {[NORA, SAM].map((who, p) => ALL15.map((expression, i) => {
        const cx = 96 + p * 960 + (i % 5) * 192, top = Math.floor(i / 5) * 360;
        const keys: ExpressionKey[] = [{ frame: 0, expression: "neutral" }, { frame: 20, expression, intensity: 1 }];
        return (
          <g key={`${p}${expression}`}>
            <Person design={who} x={cx} y={top + 165} scale={0.4} frame={frame} turn={i % 3 === 1 ? (p ? -0.6 : 0.6) : 0} expressions={keys} seed={`pair${p}${i}`} />
            <Label x={cx} y={top + 350} text={expression} size={24} weight={800} />
          </g>
        );
      }))}
    </Backdrop>
  );
};

/** The six faces at a head height of about 60 px (a crowd, a wide shot) and about 700 px (a close-up), as in the acceptance list. */
const SIXP = [NORA, SAM, ROSA, JESS, TYLER, LEO];
const SizeSmall = () => {
  const frame = useCurrentFrame();
  return (
    <Backdrop>
      {SIXP.map((who, i) => <Person key={who.id} design={who} x={160 + i * 320} y={150} scale={0.2} frame={frame} turn={i % 2 ? 0.6 : 0} expressions={[{ frame: 0, expression: i % 3 === 0 ? "smile" : "neutral", intensity: 0.7 }]} seed={`sz${i}`} />)}
      {SIXP.map((who, i) => <Person key={who.id} design={who} x={160 + i * 320} y={470} scale={0.4} frame={frame} turn={i % 2 ? -0.6 : 0} expressions={[{ frame: 0, expression: i % 3 === 1 ? "worry" : "smile", intensity: 0.6 }]} seed={`sz2${i}`} />)}
    </Backdrop>
  );
};
const SizeBig = () => {
  const frame = useCurrentFrame();
  const i = Math.min(5, Math.floor(frame / 25));
  const feelings: Expression[] = ["worry", "smile", "sad", "surprise", "suspicious", "delight"];
  return (
    <Backdrop>
      <Person design={SIXP[i]} x={960} y={500} scale={2.3} frame={frame} turn={i % 2 ? -0.7 : 0.7} expressions={[{ frame: 0, expression: "neutral" }, { frame: i * 25 + 5, expression: feelings[i], intensity: 0.8 }]} seed={`big${i}`} />
    </Backdrop>
  );
};

export const demos: Demo[] = [
  { id: "face-size-small", component: SizeSmall, durationInFrames: 60 },
  { id: "face-size-big", component: SizeBig, durationInFrames: 150 },
  { id: "face-feelings-pair", component: FeelingsPair, durationInFrames: 120 },
  { id: "face-expressions", component: () => <Expressions labels />, durationInFrames: 150 },
  { id: "face-expressions-plain", component: () => <Expressions labels={false} />, durationInFrames: 150 },
  { id: "face-talk", component: Talk, durationInFrames: 600 },
  { id: "face-listen", component: Listen, durationInFrames: sec(6) },
  { id: "face-turn", component: Turn, durationInFrames: 240 },
  { id: "face-views", component: Views, durationInFrames: 120 },
  { id: "face-spin", component: Spin, durationInFrames: SPIN_FRAMES + 30 },
  { id: "face-feelings", component: Feelings, durationInFrames: 120 },
  { id: "face-people", component: PeopleDemo, durationInFrames: 150 },
  { id: "face-feelings-15", component: Feelings15, durationInFrames: 120 },
  { id: "face-crowd", component: CrowdDemo, durationInFrames: 120 },
  { id: "face-six", component: () => <SixHeads turns={[0, 1, 2]} />, durationInFrames: 120 },
  { id: "face-six-talk", component: () => <SixHeads turns={[0, 1]} talk frame0={150} />, durationInFrames: 240 },
  { id: "face-six-laugh", component: () => <SixHeads turns={[0, 1]} expression="laugh" talk frame0={150} />, durationInFrames: 120 },
];
void hold;
