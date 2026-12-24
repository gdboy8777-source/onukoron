import { AbsoluteFill, useCurrentFrame } from "remotion";
import { Character } from "../character";
import { Head } from "../face";
import { DOT, HEIGHT, WALTER, WIDTH, type Demo } from "../shared";

/** The new people of the film "chair" from three sides, waist up. Manager's yardstick for round 9. */
const Guests = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#d9d2c7" }}>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
        {[WALTER, DOT].flatMap((design, i) => ([["front", 0], ["quarter", 1], ["side", 2]] as const).map(([view, turn], k) => (
          <Character key={`${design.id}${view}`} design={design} frame={frame + 90} x={170 + (i * 3 + k) * 316} y={1540} scale={1.6} view={view} turn={turn} shadow={false}
            head={(slot) => <Head {...slot} />} actions={[{ frame: -300, action: "stand", view, rest: "relaxed" }]} />
        )))}
      </svg>
    </AbsoluteFill>
  );
};

export const demos: Demo[] = [{ id: "match-guests", component: Guests, durationInFrames: 120 }];
