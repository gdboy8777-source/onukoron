// Waist-up demos: films now show people from the waist up, so the neck, the shoulders and the hands are seen in every shot.
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Head } from "../face";
import { HEIGHT, JESS, LEO, NORA, ROSA, SAM, TYLER, WIDTH } from "../shared";
import type { ActionKey, BodyView, CharacterDesign, Demo, HeadSlot, RestName } from "../shared";
import { Character } from "./Character";

const head = (slot: HeadSlot) => <Head {...slot} />;

type Spot = { design: CharacterDesign; rest: RestName };
const SIX: Spot[] = [
  { design: SAM, rest: "relaxed" }, { design: NORA, rest: "shy" }, { design: JESS, rest: "sad" },
  { design: TYLER, rest: "tense" }, { design: LEO, rest: "relaxed" }, { design: ROSA, rest: "tired" },
];

/** Six people side by side, waist up. Standing, or seated behind a table. */
const Row = ({ view, turn, seated = false, from = 0 }: { view: BodyView; turn: number; seated?: boolean; from?: number }) => {
  const frame = useCurrentFrame() + from;
  return (
    <AbsoluteFill style={{ background: "#d9d2c7" }}>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
        {SIX.map(({ design, rest }, n) => {
          const child = design.age === "child";
          const scale = child ? 1.75 : 1.6;
          const acts: ActionKey[] = seated
            ? [{ frame: -300, action: "sit", view, seat: 210, rest }]
            : [{ frame: -300, action: "stand", view, rest }];
          const y = seated ? (child ? 1420 : 1330) : child ? 1480 : 1540;
          return (
            <Character
              key={design.id} design={design} frame={frame + 90} x={160 + n * 320} y={y} scale={scale} view={view} turn={turn}
              shadow={false} head={head} actions={acts} facing={n % 2 ? "left" : "right"}
            />
          );
        })}
        {seated && <rect x={0} y={HEIGHT - 190} width={WIDTH} height={190} fill="#a5744c" stroke="#5a3a26" strokeWidth={5} />}
      </svg>
    </AbsoluteFill>
  );
};

export const waistUpDemos: Demo[] = [
  { id: "waist-up", component: () => <Row view="quarter" turn={1} />, durationInFrames: 240 },
  { id: "waist-up-front", component: () => <Row view="front" turn={0} />, durationInFrames: 120 },
  { id: "waist-up-side", component: () => <Row view="side" turn={2} />, durationInFrames: 120 },
  { id: "waist-up-seated", component: () => <Row view="quarter" turn={1} seated />, durationInFrames: 240 },
];
