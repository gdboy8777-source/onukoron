import { AbsoluteFill } from "remotion";
import { CAST, GROUND_Y, PlaceholderCharacter, HEIGHT, WIDTH, type Demo } from "../shared";

// Starter so the project renders. Agent 1 replaces it.
const Starter = () => (
  <AbsoluteFill style={{ background: "#f3ead9" }}>
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
      {CAST.map((design, i) => (
        <PlaceholderCharacter key={design.id} design={design} x={480 + i * 480} y={GROUND_Y} />
      ))}
    </svg>
  </AbsoluteFill>
);

export const demos: Demo[] = [{ id: "character-starter", component: Starter, durationInFrames: 60 }];
