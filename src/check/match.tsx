import { AbsoluteFill, Freeze } from "remotion";
import { Character } from "../character";
import { Film } from "../film";
import type { FilmScript } from "../film";
import { Head } from "../face";
import { NORA, SAM } from "../shared";
import type { CharacterDesign, CharacterProps, Demo, ExpressionKey, Turn } from "../shared";

/**
 * The same poses and cameras in every round, drawn by our code only, so that rounds can be compared. The manager keeps
 * them; do not edit. The ids start with `match-` because older reports use these names.
 */
const LENGTH = 60;
const W = 1920;
const H = 1080;
const BG = "#dad3ca";

const FEET = 1000;
/** A whole person on a plain ground. */
const person = (design: CharacterDesign, pose: Partial<CharacterProps>, turn: Turn, expressions: ExpressionKey[]) => () => (
  <AbsoluteFill style={{ background: BG }}>
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
      <Character design={design} frame={90} x={W / 2} y={FEET} facing="right" turn={turn} {...pose} head={(slot) => <Head {...slot} expressions={expressions} />} />
    </svg>
  </AbsoluteFill>
);

const calm: ExpressionKey[] = [{ frame: 0, expression: "neutral" }];
const stand = (view: "front" | "quarter" | "back") => ({ actions: [{ frame: -200, action: "stand" as const, view }] });

/** Two people on the porch: all areas together. */
const porch: FilmScript = {
  title: "Match", autoSteps: false,
  scenes: [{
    set: "houseNight", mood: "dusk", durationInFrames: 120, state: { doorOpen: 1 },
    shots: [{ durationInFrames: 120, from: { x: 1420, y: 640, zoom: 1.42 } }],
    characters: [
      { who: "nora", x: 1200, y: 975, scale: 0.76, facing: "right", rest: "tense", turn: 1.3, expressions: [{ frame: -60, expression: "worry" }], gaze: { x: 0.7, y: 0 } },
      { who: "jess", x: 1770, y: 935, scale: 0.72, facing: "left", turn: -1.6, expressions: [{ frame: -60, expression: "smile", intensity: 0.4 }], gaze: { x: -0.7, y: 0 } },
    ],
  }],
};
const Porch = () => <Freeze frame={60}><Film script={porch} /></Freeze>;

/** A close-up with a feeling. */
const Face = () => (
  <AbsoluteFill style={{ background: "#5d6786" }}>
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H}>
      <Character design={NORA} frame={90} x={790} y={4390} scale={5.05} facing="right" turn={1.15} shadow={false} actions={[{ frame: -200, action: "stand", view: "quarter" }]}
        head={(slot) => <Head {...slot} expressions={[{ frame: 0, expression: "sad" }]} gaze={{ x: 0.6, y: 0 }} light={{ side: "left", color: "#ffbf6a", strength: 0.7 }} />} />
    </svg>
  </AbsoluteFill>
);

export const demos: Demo[] = [
  { id: "match-porch", component: Porch, durationInFrames: LENGTH },
  { id: "match-face", component: Face, durationInFrames: LENGTH },
  { id: "match-front", component: person(NORA, stand("front"), 0, calm), durationInFrames: LENGTH },
  { id: "match-back", component: person(NORA, stand("back"), 4, calm), durationInFrames: LENGTH },
  { id: "match-sam", component: person(SAM, stand("quarter"), 1, [{ frame: 0, expression: "smile", intensity: 0.6 }]), durationInFrames: LENGTH },
];
