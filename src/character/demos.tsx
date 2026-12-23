import { AbsoluteFill, useCurrentFrame } from "remotion";
import { GROUND_Y, HEIGHT, LEO, NORA, PlaceholderFace, ROSA, WIDTH, tween } from "../shared";
import type { Action, ActionKey, CharacterDesign, Demo } from "../shared";
import { Character } from "./Character";
import { actionsX } from "./actions";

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
      <Character design={NORA} frame={frame} x={520} y={GROUND_Y} face={face} />
      <Character design={LEO} frame={frame} x={960} y={GROUND_Y} face={face} facing="left" />
      <Character design={ROSA} frame={frame} x={1400} y={GROUND_Y} face={face} />
    </Room>
  );
};

// ---------- 3. gestures ----------
const Gestures = () => {
  const frame = useCurrentFrame();
  const rosa: { action: Action; from: Action; start: number; fromStart: number } =
    frame < 90 ? { action: "stand", from: "stand", start: 0, fromStart: 0 }
    : frame < 300 ? { action: "point", from: "stand", start: 90, fromStart: 0 }
    : { action: "talk", from: "point", start: 300, fromStart: 90 };
  return (
    <Room>
      <Character design={NORA} frame={frame} x={420} y={GROUND_Y} action="talk" actionStartFrame={0} face={face} />
      <Character
        design={LEO} frame={frame} x={900} y={GROUND_Y} action="hold" actionStartFrame={20} face={face}
        facing="right" held={<Mug />}
      />
      <Character
        design={ROSA} frame={frame} x={1520} y={GROUND_Y} facing="left" face={face}
        action={rosa.action} actionStartFrame={rosa.start} fromAction={rosa.from} fromActionStartFrame={rosa.fromStart}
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
    { design: NORA, x: 220, y: GROUND_Y, facing: "right" as const, speed: 330, scale: 1 },
  ];
  return (
    <Room ticks>
      {walkers.map((w) => (
        <Character
          key={w.design.id} design={w.design} frame={frame} x={w.x} y={w.y} facing={w.facing}
          scale={w.scale} action="walk" actionStartFrame={10} speed={w.speed} face={face}
        />
      ))}
    </Room>
  );
};

// ---------- 5. actions: a whole performance in one take ----------
const NORA_ACTIONS: ActionKey[] = [
  { frame: 0, action: "walk", speed: 300, facing: "right" }, // walk in from the left
  { frame: 170, action: "stand" }, // stop (she slows down, then both feet are planted)
  { frame: 200, action: "talk" }, // talk to Leo
  { frame: 560, action: "stand", facing: "left" }, // turn round
  { frame: 600, action: "walk", speed: 300, facing: "left" }, // and walk out
];

const Actions = () => {
  const frame = useCurrentFrame();
  const noraX = actionsX(NORA, NORA_ACTIONS, frame, { x: -160 });
  // Leo turns his head to follow Nora (the position function is what a camera would follow).
  const look = tween(noraX, [-100, 600], [-0.1, -0.6]);
  return (
    <Room ticks>
      <Character design={LEO} frame={frame} x={1330} y={GROUND_Y} facing="left" turn={look} face={face} />
      <Character design={NORA} frame={frame} x={-160} y={GROUND_Y} actions={NORA_ACTIONS} face={face} />
    </Room>
  );
};

// ---------- 6. zoom 2 on shoulders and hands: arm down, forward (holding), raised (pointing) ----------
const Zoom = () => {
  const frame = useCurrentFrame();
  const stage = [
    { design: NORA, x: 600, action: "stand" as Action },
    { design: LEO, x: 960, action: "hold" as Action },
    { design: ROSA, x: 1320, action: "point" as Action },
  ];
  const n = Math.min(2, Math.floor(frame / 60));
  const cx = stage[n].x;
  const cy = n === 1 ? 640 : 520;
  return (
    <AbsoluteFill style={{ background: "#efe5d3" }}>
      <svg viewBox={`${cx - 480} ${cy - 270} 960 540`}>
        <rect x={0} y={0} width={WIDTH} height={GROUND_Y - 20} fill="#f1e7d6" />
        <rect x={0} y={GROUND_Y - 20} width={WIDTH} height={HEIGHT - GROUND_Y + 20} fill="#cdb998" />
        {stage.map((c) => (
          <Character
            key={c.design.id} design={c.design} frame={frame} x={c.x} y={GROUND_Y} action={c.action}
            actionStartFrame={0} held={c.action === "hold" ? <Mug /> : undefined} face={face}
          />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

export const demos: Demo[] = [
  { id: "character-cast", component: Cast, durationInFrames: 120 },
  { id: "character-idle", component: Idle, durationInFrames: 360 },
  { id: "character-gestures", component: Gestures, durationInFrames: 480 },
  { id: "character-walk", component: Walk, durationInFrames: 300 },
  { id: "character-actions", component: Actions, durationInFrames: 900 },
  { id: "character-zoom", component: Zoom, durationInFrames: 180 },
];
