import { AbsoluteFill } from "remotion";
import { NORA, PlaceholderFace, PlaceholderHead, HEIGHT, WIDTH, type Demo } from "../shared";

// Starter so the project renders. Agent 2 replaces it.
const Starter = () => (
  <AbsoluteFill style={{ background: "#f3ead9" }}>
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
      <g transform="translate(960 520) scale(1.8)">
        <PlaceholderHead design={NORA}>
          <PlaceholderFace design={NORA} />
        </PlaceholderHead>
      </g>
    </svg>
  </AbsoluteFill>
);

export const demos: Demo[] = [{ id: "face-starter", component: Starter, durationInFrames: 60 }];
