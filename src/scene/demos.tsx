import { AbsoluteFill } from "remotion";
import { GROUND_Y, LEO, PlaceholderCharacter, HEIGHT, WIDTH, type Demo } from "../shared";

// Starter so the project renders. Agent 3 replaces it.
const Starter = () => (
  <AbsoluteFill style={{ background: "#f3ead9" }}>
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
      <rect y={GROUND_Y - 60} width={WIDTH} height={HEIGHT} fill="#a9784f" />
      <PlaceholderCharacter design={LEO} x={960} y={GROUND_Y} />
    </svg>
  </AbsoluteFill>
);

export const demos: Demo[] = [{ id: "scene-starter", component: Starter, durationInFrames: 60 }];
