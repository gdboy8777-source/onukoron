import type { ReactNode } from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { FONT, GROUND_Y, LEO, NORA, PlaceholderCharacter, ROSA, type Demo, type Mood, type Shot, type StageProps } from "../shared";
import { Caption } from "./Caption";
import { Stage } from "./Stage";
import { Transition } from "./Transition";
import { placeDemos } from "./sets/placesDemo";

const NORA_X = 760;
const LEO_X = 1180;

/** Two or three placeholder characters. They breathe a little; the feet never move. */
const Cast = ({ frame, rosa = false }: { frame: number; rosa?: boolean }) => {
  const breathe = (seed: number) => `translate(0 ${GROUND_Y}) scale(1 ${1 + Math.sin(frame / 38 + seed) * 0.006}) translate(0 ${-GROUND_Y})`;
  return (
    <>
      <g transform={breathe(0)}><PlaceholderCharacter design={NORA} x={NORA_X} y={GROUND_Y} /></g>
      <g transform={breathe(2)}><PlaceholderCharacter design={LEO} x={LEO_X} y={GROUND_Y} /></g>
      {rosa && <g transform={breathe(4)}><PlaceholderCharacter design={ROSA} x={1520} y={GROUND_Y} /></g>}
    </>
  );
};

const Full = ({ children }: { children: ReactNode }) => <AbsoluteFill style={{ background: "#000" }}>{children}</AbsoluteFill>;

/** Wide, medium and close-up shots of the same set: the 65 % "punch-in" cuts of the reference. */
const framing = (drift = 0.03): Shot[] => [
  { durationInFrames: 54, from: { x: 960, y: 540, zoom: 1 }, to: { x: 960, y: 540, zoom: 1 + drift } },
  { durationInFrames: 48, from: { x: 960, y: 400, zoom: 1.6 } },
  { durationInFrames: 48, from: { x: NORA_X, y: 300, zoom: 2.2 }, to: { x: NORA_X + 20, y: 296, zoom: 2.28 } },
];

const sets: StageProps["set"][] = ["livingRoom", "kitchen", "street"];
const SetsDemo = () => {
  const frame = useCurrentFrame();
  const i = Math.min(2, Math.floor(frame / 150));
  const local = frame - i * 150;
  return <Full><Stage key={sets[i]} set={sets[i]} frame={local} mood="day" shots={framing()}><Cast frame={local} /></Stage></Full>;
};

/** Push-in 1.00 -> 1.24 over 144 frames, then two punch-in cuts. */
const cameraShots: Shot[] = [
  { durationInFrames: 144, from: { x: 960, y: 540, zoom: 1 }, to: { x: 960, y: 540, zoom: 1.24 } },
  { durationInFrames: 84, from: { x: 800, y: 340, zoom: 1.7 }, to: { x: 820, y: 336, zoom: 1.76 } },
  { durationInFrames: 84, from: { x: LEO_X, y: 450, zoom: 2.4 }, to: { x: LEO_X - 30, y: 450, zoom: 2.4 } },
];
const CameraDemo = () => {
  const frame = useCurrentFrame();
  return <Full><Stage set="livingRoom" frame={frame} mood="day" shots={cameraShots}><Cast frame={frame} /></Stage></Full>;
};

const moods: Mood[] = ["day", "dusk", "night", "memory"];
const Chip = ({ text }: { text: string }) => (
  <div style={{ position: "absolute", right: 56, top: 48, padding: "10px 28px", borderRadius: 40, background: "rgba(255,248,236,0.9)", color: "#3a2330", fontFamily: FONT, fontWeight: 800, fontSize: 44, letterSpacing: 4 }}>{text}</div>
);
const MoodsDemo = () => {
  const frame = useCurrentFrame();
  const i = Math.min(3, Math.floor(frame / 90));
  const local = frame - i * 90;
  const shots: Shot[] = [{ durationInFrames: 90, from: { x: 960, y: 540, zoom: 1 }, to: { x: 1000, y: 530, zoom: 1.06 } }];
  return (
    <Full>
      <Stage key={moods[i]} set="livingRoom" frame={local} mood={moods[i]} shots={shots}><Cast frame={local} /></Stage>
      <Chip text={moods[i].toUpperCase()} />
    </Full>
  );
};

/** Caption over a hard cut, dissolve to the kitchen, slanted wipe to the street. */
const TransitionsDemo = () => {
  const frame = useCurrentFrame();
  const a = (
    <Stage set="livingRoom" frame={Math.max(0, frame)} mood="day" shots={[{ durationInFrames: 70, from: { x: 960, y: 540, zoom: 1 }, to: { x: 960, y: 540, zoom: 1.08 } }, { durationInFrames: 80, from: { x: 800, y: 340, zoom: 1.7 } }]}>
      <Cast frame={frame} />
    </Stage>
  );
  const b = (
    <Stage set="kitchen" frame={Math.max(0, frame - 150)} mood="dusk" shots={[{ durationInFrames: 150, from: { x: 960, y: 540, zoom: 1.04 }, to: { x: 1000, y: 530, zoom: 1.14 } }]}>
      <Cast frame={frame} />
    </Stage>
  );
  const c = (
    <Stage set="street" frame={Math.max(0, frame - 300)} mood="night" shots={[{ durationInFrames: 120, from: { x: 960, y: 540, zoom: 1 }, to: { x: 1000, y: 540, zoom: 1.1 } }]}>
      <Cast frame={frame} rosa />
    </Stage>
  );
  return (
    <Full>
      <Transition kind="wipe" frame={frame} start={300} from={<Transition kind="dissolve" frame={frame} start={150} from={a} to={b} />} to={c} />
      <Caption text="The sleepover" sub="Chapter one" frame={frame} start={24} durationInFrames={100} />
      <Caption text="Night walk" frame={frame} start={326} durationInFrames={80} />
    </Full>
  );
};

/**
 * Check demo: a magenta cross sits on a floor point (the rug corner) and moves with the camera.
 * `npm run check` renders it; the report measures where the cross lands.
 */
export const FEET_POINTS = [{ x: 340, y: 1090 }, { x: 1620, y: 1090 }, { x: NORA_X, y: GROUND_Y }] as const;
export const feetShots: Shot[] = [
  { durationInFrames: 60, from: { x: 960, y: 540, zoom: 1 }, to: { x: 1180, y: 620, zoom: 1.5 } },
  { durationInFrames: 60, from: { x: 700, y: 700, zoom: 1.8 }, to: { x: 1250, y: 760, zoom: 1.3 } },
];
const FeetDemo = () => {
  const frame = useCurrentFrame();
  return (
    <Full>
      <Stage set="livingRoom" frame={frame} mood="day" shots={feetShots}>
        <Cast frame={frame} />
        {FEET_POINTS.map((p, i) => (
          <g key={i} stroke="#ff00ff" strokeWidth={4}><line x1={p.x - 14} x2={p.x + 14} y1={p.y} y2={p.y} /><line x1={p.x} x2={p.x} y1={p.y - 14} y2={p.y + 14} /></g>
        ))}
      </Stage>
    </Full>
  );
};

/** Every extreme camera position of each set: the camera is asked for corners far outside the set. */
const edgeViews = [{ x: 960, y: 540, zoom: 0.1 }].concat(
  [1, 2, 3].flatMap((zoom) => [[-9e3, -9e3], [9e3, -9e3], [-9e3, 9e3], [9e3, 9e3]].map(([x, y]) => ({ x, y, zoom }))),
);
const EdgesDemo = () => {
  const frame = useCurrentFrame();
  const per = edgeViews.length * 12;
  const setIndex = Math.min(2, Math.floor(frame / per));
  const local = frame - setIndex * per;
  const shots: Shot[] = edgeViews.map((from) => ({ durationInFrames: 12, from }));
  return <Full><Stage key={setIndex} set={sets[setIndex]} frame={local} mood="day" shots={shots} /></Full>;
};

export const demos: Demo[] = [
  { id: "scene-sets", component: SetsDemo, durationInFrames: 450 },
  { id: "scene-camera", component: CameraDemo, durationInFrames: 312 },
  { id: "scene-moods", component: MoodsDemo, durationInFrames: 360 },
  { id: "scene-transitions", component: TransitionsDemo, durationInFrames: 420 },
  { id: "scene-edges", component: EdgesDemo, durationInFrames: 13 * 12 * 3 },
  { id: "scene-feet", component: FeetDemo, durationInFrames: 120 },
  ...placeDemos,
];
