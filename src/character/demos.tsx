import { AbsoluteFill, useCurrentFrame } from "remotion";
import { GROUND_Y, HEIGHT, LEO, NORA, PlaceholderFace, ROSA, WIDTH } from "../shared";
import type { Action, CharacterDesign, Demo } from "../shared";
import { Character } from "./Character";
import { walkDistance } from "./gait";

const face = ({ design }: { design: CharacterDesign }) => <PlaceholderFace design={design} />;

/** Plain room: wall, floor, and tick marks on the floor so sliding feet are easy to spot. */
const Room = ({ children, ticks = false }: { children: React.ReactNode; ticks?: boolean }) => (
  <AbsoluteFill style={{ background: "#efe5d3" }}>
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
      <rect x={0} y={0} width={WIDTH} height={GROUND_Y - 20} fill="#f1e7d6" />
      <rect x={0} y={GROUND_Y - 20} width={WIDTH} height={HEIGHT - GROUND_Y + 20} fill="#cdb998" />
      <rect x={0} y={GROUND_Y - 24} width={WIDTH} height={8} fill="#b9a27d" />
      {ticks && Array.from({ length: 40 }, (_, i) => (
        <rect key={i} x={i * 100} y={GROUND_Y + 10} width={6} height={30} fill="#8a7650" opacity={0.7} />
      ))}
      {children}
    </svg>
  </AbsoluteFill>
);

const Shadow = ({ x, w, y = GROUND_Y }: { x: number; w: number; y?: number }) => (
  <ellipse cx={x} cy={y + 4} rx={w} ry={w * 0.09} fill="#3b2f1f" opacity={0.2} />
);

const Mug = () => (
  <g transform="scale(1.6)">
    <rect x={-22} y={-26} width={44} height={56} rx={8} fill="#e9eef2" stroke="#8d9aa6" strokeWidth={3} />
    <path d="M 22 -10 q 22 0 22 18 q 0 16 -22 14" fill="none" stroke="#8d9aa6" strokeWidth={6} strokeLinecap="round" />
    <rect x={-22} y={-8} width={44} height={14} fill="#d6604d" opacity={0.85} />
  </g>
);

// ---------- 1. cast ----------
const Cast = () => {
  const frame = useCurrentFrame();
  const spots = [
    { design: NORA, x: 600 },
    { design: LEO, x: 960 },
    { design: ROSA, x: 1330 },
  ];
  return (
    <Room>
      {spots.map(({ design, x }) => <Shadow key={design.id} x={x} w={150} />)}
      {spots.map(({ design, x }) => (
        <Character key={design.id} design={design} frame={frame} x={x} y={GROUND_Y} face={face} />
      ))}
    </Room>
  );
};

// ---------- 2. idle ----------
const Idle = () => {
  const frame = useCurrentFrame();
  return (
    <Room>
      <Shadow x={520} w={160} /><Shadow x={960} w={120} /><Shadow x={1400} w={160} />
      <Character design={NORA} frame={frame} x={520} y={GROUND_Y} face={face} />
      <Character design={LEO} frame={frame} x={960} y={GROUND_Y} face={face} facing="left" />
      <Character design={ROSA} frame={frame} x={1400} y={GROUND_Y} face={face} />
    </Room>
  );
};

// ---------- 3. gestures ----------
const Gestures = () => {
  const frame = useCurrentFrame();
  const rosa: { action: Action; from: Action; start: number } =
    frame < 90 ? { action: "stand", from: "stand", start: 0 }
    : frame < 300 ? { action: "point", from: "stand", start: 90 }
    : { action: "talk", from: "point", start: 300 };
  return (
    <Room>
      <Shadow x={420} w={160} /><Shadow x={900} w={120} /><Shadow x={1520} w={160} />
      <Character design={NORA} frame={frame} x={420} y={GROUND_Y} action="talk" actionStartFrame={0} face={face} />
      <Character
        design={LEO} frame={frame} x={900} y={GROUND_Y} action="hold" actionStartFrame={20} face={face}
        facing="right" held={<Mug />}
      />
      <Character
        design={ROSA} frame={frame} x={1520} y={GROUND_Y} facing="left" face={face}
        action={rosa.action} actionStartFrame={rosa.start} fromAction={rosa.from}
      />
    </Room>
  );
};

// ---------- 4. walk ----------
const Walk = () => {
  const frame = useCurrentFrame();
  // Rosa walks in the back lane (higher on the floor, smaller), so nobody hides anybody.
  const walkers = [
    { design: ROSA, x: 150, y: GROUND_Y - 70, facing: "right" as const, speed: 150, scale: 0.72 },
    { design: LEO, x: 1800, y: GROUND_Y, facing: "left" as const, speed: 250, scale: 1 },
    { design: NORA, x: 100, y: GROUND_Y, facing: "right" as const, speed: 330, scale: 1 },
  ];
  const at = (w: (typeof walkers)[number]) => w.x + (w.facing === "left" ? -1 : 1) * walkDistance(frame - 10, w.speed);
  return (
    <Room ticks>
      {walkers.map((w) => <Shadow key={w.design.id} x={at(w)} y={w.y} w={150 * w.scale} />)}
      {walkers.map((w) => (
        <Character
          key={w.design.id} design={w.design} frame={frame} x={w.x} y={w.y} facing={w.facing}
          scale={w.scale} action="walk" actionStartFrame={10} speed={w.speed} face={face}
        />
      ))}
    </Room>
  );
};

export const demos: Demo[] = [
  { id: "character-cast", component: Cast, durationInFrames: 120 },
  { id: "character-idle", component: Idle, durationInFrames: 360 },
  { id: "character-gestures", component: Gestures, durationInFrames: 480 },
  { id: "character-walk", component: Walk, durationInFrames: 300 },
];
