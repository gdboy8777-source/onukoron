import { AbsoluteFill, useCurrentFrame } from "remotion";
import { GROUND_Y, LEO, NORA, PlaceholderCharacter, type Demo } from "../shared";
import { Stage } from "./Stage";

const Tmp = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Stage set="livingRoom" frame={frame} mood="day">
        <PlaceholderCharacter design={NORA} x={760} y={GROUND_Y} />
        <PlaceholderCharacter design={LEO} x={1180} y={GROUND_Y} />
      </Stage>
    </AbsoluteFill>
  );
};
export const demos: Demo[] = [{ id: "scene-starter", component: Tmp, durationInFrames: 60 }];
