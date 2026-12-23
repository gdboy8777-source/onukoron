import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { Character } from "../character";
import { Face } from "../face";
import { Stage } from "../scene";
import { CAST, GROUND_Y, LEO, NORA, ROSA, tween } from "../shared";
import type { Action, CharacterDesign, Demo, Expression, ExpressionKey, FaceProps, Mood, RhubarbCue, Shot, StageProps } from "../shared";
import cues from "../../public/audio/test-line-en.cues.json";

/**
 * The three parts together. The manager keeps these demos the same in every round, so that
 * rounds can be compared. Agents: render them to see your part on the real thing; do not edit.
 */
const face = (extra: Partial<FaceProps>) => (head: { frame: number; turn: number; design: CharacterDesign }) => (
  <Face {...head} seed={head.design.id} {...extra} />
);

/** Nora speaks until this frame of the test line, then Leo answers. */
const SWITCH = 432;
const lines = cues as RhubarbCue[];
const noraCues = lines.filter((c) => c.startS < SWITCH / 60);
const leoCues = lines.filter((c) => c.startS >= SWITCH / 60);

const noraMood: ExpressionKey[] = [
  { frame: 0, expression: "worry", intensity: 0.7 }, { frame: 250, expression: "surprise", intensity: 0.9 },
  { frame: 330, expression: "anger", intensity: 0.75 }, { frame: 450, expression: "sideEye" },
  { frame: 560, expression: "smile", intensity: 0.8 },
];
const leoMood: ExpressionKey[] = [
  { frame: 0, expression: "neutral" }, { frame: 100, expression: "sideEye" }, { frame: 330, expression: "surprise", intensity: 0.7 },
  { frame: 440, expression: "worry", intensity: 0.6 }, { frame: 510, expression: "delight", intensity: 0.8 },
];
const shots: Shot[] = [
  { durationInFrames: 150, from: { x: 960, y: 540, zoom: 1 }, to: { x: 960, y: 520, zoom: 1.12 } },
  { durationInFrames: 120, from: { x: 800, y: 330, zoom: 2 } },
  { durationInFrames: 84, from: { x: 1200, y: 480, zoom: 2 } },
  { durationInFrames: 78, from: { x: 960, y: 420, zoom: 1.4 } },
  { durationInFrames: 108, from: { x: 1200, y: 480, zoom: 2.1 }, to: { x: 1200, y: 480, zoom: 2.3 } },
  { durationInFrames: 60, from: { x: 960, y: 520, zoom: 1.1 } },
];

const First = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Stage set="livingRoom" mood="day" frame={frame} shots={shots}>
        <Character
          design={NORA} frame={frame} x={760} y={GROUND_Y} facing="right"
          turn={tween(frame, [8, 26], [0, 0.6])} action={frame < SWITCH ? "talk" : "stand"} fromAction="talk"
          actionStartFrame={frame < SWITCH ? 0 : SWITCH}
          face={face({ cues: noraCues, expressions: noraMood, listening: frame >= SWITCH, gaze: { x: 0.5, y: 0.35 } })}
        />
        <Character
          design={LEO} frame={frame} x={1220} y={GROUND_Y} facing="left" turn={tween(frame, [14, 30], [0, -0.6])}
          action={frame < SWITCH ? "stand" : "talk"} actionStartFrame={frame < SWITCH ? 0 : SWITCH}
          face={face({ cues: leoCues, expressions: leoMood, listening: frame < SWITCH, gaze: { x: -0.5, y: -0.35 } })}
        />
      </Stage>
      <Audio src={staticFile("audio/test-line-en.wav")} />
    </AbsoluteFill>
  );
};

const sets: { set: StageProps["set"]; mood: Mood; actions: Action[]; looks: Expression[] }[] = [
  { set: "livingRoom", mood: "day", actions: ["talk", "stand", "talk"], looks: ["delight", "smile", "surprise"] },
  { set: "kitchen", mood: "dusk", actions: ["point", "stand", "talk"], looks: ["anger", "worry", "shout"] },
  { set: "street", mood: "night", actions: ["stand", "point", "stand"], looks: ["smile", "surprise", "sideEye"] },
];
/** Everyone in every set: checks scale, contact with the floor and light on real characters. */
const Sets = () => {
  const frame = useCurrentFrame();
  const i = Math.min(2, Math.floor(frame / 150));
  const { set, mood, actions, looks } = sets[i];
  const f = frame - i * 150;
  return (
    <Stage set={set} mood={mood} frame={f} shots={[
      { durationInFrames: 75, from: { x: 960, y: 540, zoom: 1 }, to: { x: 960, y: 530, zoom: 1.06 } },
      { durationInFrames: 75, from: { x: 960, y: 380, zoom: 1.6 } },
    ]}>
      {CAST.map((design, n) => (
        <Character
          key={design.id} design={design} frame={f} x={[600, 960, 1340][n]} y={GROUND_Y} facing={n === 2 ? "left" : "right"}
          action={actions[n]} actionStartFrame={20}
          face={face({ expressions: [{ frame: 0, expression: "neutral" }, { frame: 25, expression: looks[n] }] })}
        />
      ))}
    </Stage>
  );
};

/** A walk across the street, wide and then on the feet. */
const Walk = () => {
  const frame = useCurrentFrame();
  return (
    <Stage set="street" mood="day" frame={frame} shots={[
      { durationInFrames: 180, from: { x: 960, y: 540, zoom: 1 } },
      { durationInFrames: 90, from: { x: 1240, y: 760, zoom: 2 }, to: { x: 1560, y: 760, zoom: 2 } },
    ]}>
      <Character design={ROSA} frame={frame} x={1500} y={GROUND_Y} facing="left" face={face({ listening: true })} />
      <Character design={NORA} frame={frame} x={200} y={GROUND_Y} action="walk" speed={330} face={face({ expressions: [{ frame: 0, expression: "smile" }] })} />
    </Stage>
  );
};

export const demos: Demo[] = [
  { id: "combined-talk", component: First, durationInFrames: 600 },
  { id: "combined-sets", component: Sets, durationInFrames: 450 },
  { id: "combined-walk", component: Walk, durationInFrames: 270 },
];
