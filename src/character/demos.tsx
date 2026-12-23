import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Head, speechStress } from "../face";
import cueData from "../../public/audio/test-line-en.cues.json";
import { GROUND_Y, HEIGHT, LEO, NORA, PEOPLE, ROSA, WIDTH, tween } from "../shared";
import type { Action, ActionKey, RhubarbCue, BodyView, CharacterDesign, Demo, HeadSlot, Outfit } from "../shared";
import { Character } from "./Character";
import { actionsX } from "./actions";
import { Hand } from "./hands";
import { HANDS } from "./pose";
import type { HandName } from "./pose";

const head = (slot: HeadSlot) => <Head {...slot} />;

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
        <Character key={design.id} design={design} frame={frame} x={x} y={GROUND_Y} head={head} />
      ))}
    </Room>
  );
};

// ---------- 2. idle ----------
const Idle = () => {
  const frame = useCurrentFrame();
  return (
    <Room>
      <Character design={NORA} frame={frame} x={520} y={GROUND_Y} head={head} />
      <Character design={LEO} frame={frame} x={960} y={GROUND_Y} head={head} facing="left" />
      <Character design={ROSA} frame={frame} x={1400} y={GROUND_Y} head={head} />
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
      <Character design={NORA} frame={frame} x={420} y={GROUND_Y} action="talk" actionStartFrame={0} head={head} />
      <Character
        design={LEO} frame={frame} x={900} y={GROUND_Y} action="hold" actionStartFrame={20} head={head}
        facing="right" held={<Mug />}
      />
      <Character
        design={ROSA} frame={frame} x={1520} y={GROUND_Y} facing="left" head={head}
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
          scale={w.scale} action="walk" actionStartFrame={10} speed={w.speed} head={head}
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
      <Character design={LEO} frame={frame} x={1330} y={GROUND_Y} facing="left" turn={look} head={head} />
      <Character design={NORA} frame={frame} x={-160} y={GROUND_Y} actions={NORA_ACTIONS} head={head} />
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
            actionStartFrame={0} held={c.action === "hold" ? <Mug /> : undefined} head={head}
          />
        ))}
      </svg>
    </AbsoluteFill>
  );
};


// ---------- 7. views: every person from the front, in quarter, side and back view ----------
const VIEWS: BodyView[] = ["front", "quarter", "side", "back"];
const Views = () => {
  const frame = useCurrentFrame();
  const page = Math.min(2, Math.floor(frame / 60));
  const people = PEOPLE.slice(page * 2, page * 2 + 2);
  return (
    <Room>
      {people.flatMap((design, r) =>
        VIEWS.map((view, c) => (
          <Character
            key={`${design.id}-${view}`} design={design} frame={frame} x={170 + c * 215 + r * 930} y={GROUND_Y} scale={0.86}
            view={view} head={head}
          />
        )),
      )}
    </Room>
  );
};

// ---------- 8. outfits: the clothes of the Outfit type, on one body ----------
type Mix = { label: string; outfit: Outfit };
const J = { kind: "jeans", color: "#35516e", shade: "#26394f" } as const;
const SNK = { kind: "sneakers", color: "#e9e2d2", shade: "#b9b09b" } as const;
const OUTFITS: Mix[][] = [
  [
    { label: "tee", outfit: { top: { kind: "tee", color: "#c8553d", shade: "#9b3e2b" }, bottom: J, shoes: SNK } },
    { label: "long sleeve", outfit: { top: { kind: "longSleeve", color: "#e0a526", shade: "#b97f14", pattern: "stripes" }, bottom: J, shoes: SNK } },
    { label: "hoodie", outfit: { top: { kind: "hoodie", color: "#5a6f8f", shade: "#41526c" }, bottom: J, shoes: SNK } },
    { label: "sweater", outfit: { top: { kind: "sweater", color: "#8a5a44", shade: "#69402f" }, bottom: J, shoes: SNK } },
    { label: "blouse", outfit: { top: { kind: "blouse", color: "#e8dfd0", shade: "#c4b8a3", pattern: "dots" }, bottom: J, shoes: SNK } },
  ],
  [
    { label: "flannel", outfit: { top: { kind: "tee", color: "#e8e4da", shade: "#c5bfb0" }, layer: { kind: "flannel", color: "#8f3b35", shade: "#5f2624", pattern: "plaid" }, bottom: J, shoes: SNK } },
    { label: "denim jacket", outfit: { top: { kind: "longSleeve", color: "#e0a526", shade: "#b97f14", pattern: "stripes" }, layer: { kind: "denimJacket", color: "#6d8fb0", shade: "#4d6c8c" }, bottom: J, shoes: SNK } },
    { label: "cardigan", outfit: { top: { kind: "tee", color: "#f3efe6", shade: "#cfc8b9" }, layer: { kind: "cardigan", color: "#6f8a7a", shade: "#54695d" }, bottom: J, shoes: SNK } },
    { label: "hoodie + denim", outfit: { top: { kind: "hoodie", color: "#4b5563", shade: "#353d49" }, layer: { kind: "denimJacket", color: "#6d8fb0", shade: "#4d6c8c" }, bottom: J, shoes: SNK } },
    { label: "sweater + flannel", outfit: { top: { kind: "sweater", color: "#d9d0bd", shade: "#b3a88f" }, layer: { kind: "flannel", color: "#3f6a55", shade: "#2b4a3b", pattern: "plaid" }, bottom: J, shoes: SNK } },
  ],
  [
    { label: "jeans", outfit: { top: { kind: "tee", color: "#e8e4da", shade: "#c5bfb0" }, bottom: J, shoes: SNK } },
    { label: "chinos", outfit: { top: { kind: "tee", color: "#e8e4da", shade: "#c5bfb0" }, bottom: { kind: "chinos", color: "#b79f7a", shade: "#8d7a5a" }, shoes: SNK } },
    { label: "leggings", outfit: { top: { kind: "tee", color: "#e8e4da", shade: "#c5bfb0" }, bottom: { kind: "leggings", color: "#2f3540", shade: "#1f242d" }, shoes: { kind: "flats", color: "#c9a27e", shade: "#9b7857" } } },
    { label: "joggers", outfit: { top: { kind: "hoodie", color: "#4b5563", shade: "#353d49" }, bottom: { kind: "joggers", color: "#6d6a60", shade: "#504d45" }, shoes: SNK } },
    { label: "shorts", outfit: { top: { kind: "tee", color: "#c8553d", shade: "#9b3e2b" }, bottom: { kind: "shorts", color: "#7a8a5a", shade: "#5a683f" }, shoes: SNK } },
  ],
  [
    { label: "sneakers", outfit: { top: { kind: "tee", color: "#e8e4da", shade: "#c5bfb0" }, bottom: { kind: "chinos", color: "#b79f7a", shade: "#8d7a5a" }, shoes: SNK } },
    { label: "boots", outfit: { top: { kind: "tee", color: "#e8e4da", shade: "#c5bfb0" }, bottom: J, shoes: { kind: "boots", color: "#7a3b2e", shade: "#592a20" } } },
    { label: "flats", outfit: { top: { kind: "tee", color: "#e8e4da", shade: "#c5bfb0" }, bottom: { kind: "shorts", color: "#35516e", shade: "#26394f" }, shoes: { kind: "flats", color: "#c9a27e", shade: "#9b7857" } } },
  ],
];
const Outfits = () => {
  const frame = useCurrentFrame();
  const page = Math.min(OUTFITS.length - 1, Math.floor(frame / 60));
  const list = OUTFITS[page];
  return (
    <Room>
      {list.map((m, n) => {
        const design: CharacterDesign = { ...(n % 2 ? NORA : { ...NORA, figure: "masculine" as const }), outfit: m.outfit };
        return (
          <Character
            key={m.label} design={design} frame={frame} x={250 + n * 355} y={GROUND_Y} scale={0.92}
            view={n % 2 ? "quarter" : "side"} head={head}
          />
        );
      })}
    </Room>
  );
};

// ---------- 9. acting: walk in, stop, knock, react, turn round, talk to a voice ----------
const VOICE = cueData as RhubarbCue[];
const TALK_AT = 400;
const ACT_NORA: ActionKey[] = [
  { frame: 0, action: "walk", speed: 560, facing: "right" },
  { frame: 150, action: "knock", view: "side" },
  { frame: 300, action: "stand", view: "quarter" },
  { frame: 330, action: "stand", facing: "left", view: "quarter" },
  { frame: TALK_AT, action: "talk", view: "quarter" },
];
const ACT_LEO: ActionKey[] = [
  { frame: 0, action: "stand", view: "side" },
  { frame: 290, action: "walk", speed: 470, facing: "right" },
  { frame: 420, action: "stand", facing: "right", view: "quarter" },
];
const Acting = () => {
  const frame = useCurrentFrame();
  // Nora looks round when she hears Leo (the head goes first), then follows the body.
  const noraTurn = frame < 316 ? tween(frame, [294, 316], [2, -0.8]) : tween(frame, [316, 350], [-0.8, -1]);
  const leoTurn = frame < 290 ? 2 : undefined;
  return (
    <Room>
      <rect x={1318} y={GROUND_Y - 640} width={22} height={640} fill="#8a5a3c" stroke="#5a3a26" strokeWidth={4} />
      <circle cx={1312} cy={GROUND_Y - 300} r={10} fill="#d8b04a" stroke="#8a6a1e" strokeWidth={3} />
      <Character
        design={LEO} frame={frame} x={-300} y={GROUND_Y} actions={ACT_LEO} turn={leoTurn}
        head={(slot: HeadSlot) => <Head {...slot} listening />}
      />
      <Character
        design={NORA} frame={frame} x={-600} y={GROUND_Y} actions={ACT_NORA} turn={noraTurn}
        stress={(f) => speechStress(VOICE, f, TALK_AT)}
        head={(slot: HeadSlot) => <Head {...slot} cues={VOICE} cuesStartFrame={TALK_AT} listening={frame < TALK_AT} />}
      />
      <Sequence from={TALK_AT}><Audio src={staticFile("audio/test-line-en.wav")} /></Sequence>
    </Room>
  );
};


// ---------- 10. hands: every pose, seen from the back, the thumb side, the palm and in between ----------
const HAND_ROLLS = [0, 45, 90, 135, 180];
const HandsGallery = () => {
  const frame = useCurrentFrame();
  const names = Object.keys(HANDS) as HandName[];
  const page = Math.min(1, Math.floor(frame / 60));
  const list = names.slice(page * 6, page * 6 + 6);
  return (
    <Room>
      <rect x={0} y={0} width={WIDTH} height={HEIGHT} fill="#e9dfcd" />
      {list.map((name, row) => (
        <g key={name}>
          <text x={40} y={110 + row * 170} fontFamily="Rubik" fontWeight={500} fontSize={34} fill="#5a4a3a">{name}</text>
          {HAND_ROLLS.map((roll, col) => (
            <g key={roll} transform={`translate(${330 + col * 290} ${190 + row * 170}) rotate(180) scale(1.45)`}>
              <Hand design={NORA} hand={HANDS[name]} thumbSide={1} ow={2} size={1} skin={NORA.skin} skinShade={NORA.skinShade} line={NORA.line} roll={roll} />
            </g>
          ))}
        </g>
      ))}
      {HAND_ROLLS.map((roll, col) => (
        <text key={roll} x={300 + col * 290} y={50} fontFamily="Rubik" fontWeight={500} fontSize={28} fill="#7a6a5a">{["back", "45", "thumb side", "135", "palm"][col]}</text>
      ))}
    </Room>
  );
};

export const demos: Demo[] = [
  { id: "character-cast", component: Cast, durationInFrames: 120 },
  { id: "character-idle", component: Idle, durationInFrames: 360 },
  { id: "character-gestures", component: Gestures, durationInFrames: 480 },
  { id: "character-walk", component: Walk, durationInFrames: 300 },
  { id: "character-actions", component: Actions, durationInFrames: 900 },
  { id: "character-zoom", component: Zoom, durationInFrames: 180 },
  { id: "character-views", component: Views, durationInFrames: 180 },
  { id: "character-outfits", component: Outfits, durationInFrames: 240 },
  { id: "character-acting", component: Acting, durationInFrames: 1000 },
  { id: "character-hands", component: HandsGallery, durationInFrames: 120 },
];
