import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Head, speechStress } from "../face";
import cueData from "../../public/audio/test-line-en.cues.json";
import { GROUND_Y, HEIGHT, JESS, LEO, NORA, PEOPLE, ROSA, SAM, TYLER, WIDTH, tween } from "../shared";
import type { Action, ActionKey, RhubarbCue, BodyView, CharacterDesign, Demo, HeadSlot, Outfit } from "../shared";
import { Character } from "./Character";
import { actionsX } from "./actions";
import type { ActionKeyX } from "./actions";
import type { RestName } from "./pose";
import { Phone } from "../hands";
import { waistUpDemos } from "./waistup";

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


// ---------- 11. sit and lie: a chair, a sofa, the edge of a bed, a bed ----------
const Chair = ({ x, seat }: { x: number; seat: number }) => (
  <g stroke="#5a3a26" strokeWidth={4} strokeLinejoin="round">
    <rect x={x - 118} y={GROUND_Y - seat - 150} width={22} height={150 + seat} fill="#a5744c" />
    <rect x={x - 118} y={GROUND_Y - seat} width={230} height={26} rx={6} fill="#b98558" />
    <rect x={x + 92} y={GROUND_Y - seat + 26} width={20} height={seat - 26} fill="#8d6240" />
    <rect x={x - 118} y={GROUND_Y - seat + 26} width={20} height={seat - 26} fill="#8d6240" />
  </g>
);
const Sofa = ({ x, seat }: { x: number; seat: number }) => (
  <g stroke="#6b2f3a" strokeWidth={4} strokeLinejoin="round">
    <rect x={x - 190} y={GROUND_Y - seat - 110} width={380} height={110 + seat} rx={22} fill="#a84a5a" />
    <rect x={x - 150} y={GROUND_Y - seat} width={340} height={seat} rx={10} fill="#c0606e" />
    <rect x={x - 205} y={GROUND_Y - seat - 40} width={46} height={seat + 40} rx={16} fill="#b0505f" />
  </g>
);
const Bed = ({ x, top }: { x: number; top: number }) => (
  <g stroke="#4a3a2e" strokeWidth={4} strokeLinejoin="round">
    <rect x={x - 380} y={GROUND_Y - top - 150} width={30} height={150 + top} rx={8} fill="#8a6a4c" />
    <rect x={x - 380} y={GROUND_Y - top} width={780} height={top} rx={8} fill="#6f5a48" />
    <rect x={x - 380} y={GROUND_Y - top - 36} width={760} height={36} rx={14} fill="#d9d3c6" />
    <rect x={x - 350} y={GROUND_Y - top - 62} width={120} height={36} rx={16} fill="#f2eee6" />
    <path d={`M ${x - 100} ${GROUND_Y - top - 36} h 480 v 36 h -480 z`} fill="#6f8fb0" opacity={0.0} />
  </g>
);
const SIT_NORA: ActionKey[] = [
  { frame: 0, action: "stand", view: "side" },
  { frame: 40, action: "sit", view: "side", seat: 230 },
  { frame: 170, action: "talk", view: "side" },
  { frame: 360, action: "phone", view: "side" },
  { frame: 520, action: "stand", view: "side" },
];
const SIT_LEO: ActionKeyX[] = [
  { frame: 0, action: "stand", view: "quarter" },
  { frame: 70, action: "sit", view: "quarter", seat: 150, rest: "tired" },
  { frame: 250, action: "talk", view: "quarter" },
];
const SIT_ROSA: ActionKey[] = [
  { frame: 0, action: "lie", view: "side", seat: 120 },
  { frame: 250, action: "sit", view: "side", seat: 120 },
  { frame: 400, action: "talk", view: "side" },
];
const SitDemo = () => {
  const frame = useCurrentFrame();
  return (
    <Room>
      <Chair x={470} seat={230} />
      <Sofa x={900} seat={150} />
      <Bed x={1500} top={120} />
      <Character design={NORA} frame={frame} x={440} y={GROUND_Y} actions={SIT_NORA} head={head} held={<Phone />} heldRotates />
      <Character design={LEO} frame={frame} x={900} y={GROUND_Y} scale={1} actions={SIT_LEO} head={head} />
      <Character design={ROSA} frame={frame} x={1520} y={GROUND_Y} actions={SIT_ROSA} head={head} />
    </Room>
  );
};

// ---------- 12. feelings: six people, six resting poses; the second half shows them as plain silhouettes ----------
const FEELINGS: { design: CharacterDesign; rest: RestName; view: BodyView }[] = [
  { design: SAM, rest: "proud", view: "quarter" },
  { design: NORA, rest: "shy", view: "quarter" },
  { design: JESS, rest: "sad", view: "quarter" },
  { design: TYLER, rest: "tense", view: "front" },
  { design: LEO, rest: "relaxed", view: "quarter" },
  { design: ROSA, rest: "tired", view: "quarter" },
];
const Feelings = () => {
  const frame = useCurrentFrame();
  const sil = frame >= 90;
  return (
    <Room>
      <g style={sil ? { filter: "brightness(0)" } : undefined}>
        {FEELINGS.map((c, n) => (
          <Character
            key={c.design.id} design={c.design} frame={frame} x={190 + n * 310} y={GROUND_Y} scale={0.9}
            view={c.view} rest={c.rest} facing={n % 2 ? "left" : "right"} head={head}
          />
        ))}
      </g>
      {!sil && FEELINGS.map((c, n) => (
        <text key={c.rest} x={190 + n * 310} y={GROUND_Y + 60} textAnchor="middle" fontFamily="Rubik" fontWeight={500} fontSize={30} fill="#5a4a3a">{c.rest}</text>
      ))}
    </Room>
  );
};

// ---------- 13. acts: phone, crossArms, coverFace, laugh, shrug ----------
const ACT_LIST: { design: CharacterDesign; action: Action; view: BodyView; held?: boolean }[] = [
  { design: NORA, action: "phone", view: "side", held: true },
  { design: SAM, action: "crossArms", view: "quarter" },
  { design: JESS, action: "coverFace", view: "quarter" },
  { design: TYLER, action: "laugh", view: "quarter" },
  { design: ROSA, action: "shrug", view: "front" },
];
const Acts = () => {
  const frame = useCurrentFrame();
  return (
    <Room>
      {ACT_LIST.map((c, n) => (
        <Character
          key={c.design.id} design={c.design} frame={frame} x={230 + n * 365} y={GROUND_Y} scale={0.92} head={head}
          actions={[{ frame: 0, action: "stand", view: c.view }, { frame: 20, action: c.action, view: c.view }]}
          facing={n % 2 ? "left" : "right"} held={c.held ? <Phone /> : undefined} heldRotates
        />
      ))}
    </Room>
  );
};

// ---------- 14. clothes of round 5: police uniform, pajamas, slippers ----------
const Clothes = () => {
  const frame = useCurrentFrame();
  const police: CharacterDesign = {
    ...TYLER, hat: { kind: "policeCap", color: "#1f2a3a", shade: "#141c28" },
    outfit: { top: { kind: "uniform", color: "#25344a", shade: "#18222f" }, bottom: { kind: "chinos", color: "#1d2735", shade: "#121923" }, shoes: { kind: "boots", color: "#1c1c1f", shade: "#101012" } },
  };
  const pj: CharacterDesign = {
    ...ROSA,
    outfit: { top: { kind: "pajamas", color: "#9fb7d6", shade: "#7690b3", pattern: "stripes" }, bottom: { kind: "pajamas", color: "#9fb7d6", shade: "#7690b3" }, shoes: { kind: "slippers", color: "#c9b79b", shade: "#a8957a" } },
  };
  const pj2: CharacterDesign = { ...NORA, outfit: { top: { kind: "pajamas", color: "#d9a8b8", shade: "#b07c8f", pattern: "dots" }, bottom: { kind: "pajamas", color: "#c78fa4", shade: "#a06c82" }, shoes: { kind: "slippers", color: "#8d8aa6", shade: "#6c6a85" } } };
  const list: [CharacterDesign, BodyView][] = [[police, "front"], [police, "quarter"], [police, "side"], [police, "back"], [pj, "front"], [pj, "quarter"], [pj2, "side"], [pj2, "back"]];
  return (
    <Room>
      {list.map(([design, view], n) => (
        <Character key={n} design={design} frame={frame} x={150 + n * 232} y={GROUND_Y} scale={0.9} view={view} head={head} />
      ))}
    </Room>
  );
};

/** Round 7: all six people from the waist up, big. `view` is the body view; the head turns with it. */
const Lineup = ({ view, turn }: { view: BodyView; turn: number }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#d9d2c7" }}>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
        {[NORA, SAM, ROSA, JESS, TYLER, LEO].map((design, n) => (
          <Character key={design.id} design={design} frame={frame + 90} x={160 + n * 320} y={design.age === "child" ? 1190 : 1290} scale={design.age === "child" ? 1.5 : 1.45} view={view} turn={turn} shadow={false} head={head} actions={[{ frame: -300, action: "stand", view }]} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

/** Two people very close, to judge cloth and folds at full size. */
const CloseUp = ({ view, turn, who }: { view: BodyView; turn: number; who: CharacterDesign[] }) => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: "#d9d2c7" }}>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
        {who.map((design, n) => (
          <Character key={design.id} design={design} frame={frame + 90} x={560 + n * 800} y={2330} scale={2.6} view={view} turn={turn} shadow={false} head={head} actions={[{ frame: -300, action: "stand", view }]} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

/** Hands in the pockets, from three sides. */
const Pockets = () => {
  const frame = useCurrentFrame();
  const list: [CharacterDesign, BodyView, number][] = [[NORA, "front", 0], [SAM, "quarter", 1], [TYLER, "side", 2], [NORA, "quarter", 1]];
  return (
    <AbsoluteFill style={{ background: "#d9d2c7" }}>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
        {list.map(([design, view, turn], n) => (
          <Character key={n} design={design} frame={frame + 90} x={260 + n * 470} y={1020} scale={1.05} view={view} turn={turn} rest="pocket" shadow={false} head={head} actions={[{ frame: -300, action: "stand", view }]} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

export const demos: Demo[] = [
  ...waistUpDemos,
  { id: "cloth-pocket", component: Pockets, durationInFrames: 120 },
  { id: "cloth-close-front", component: () => <CloseUp view="front" turn={0} who={[NORA, SAM]} />, durationInFrames: 120 },
  { id: "cloth-close-quarter", component: () => <CloseUp view="quarter" turn={1} who={[NORA, SAM]} />, durationInFrames: 120 },
  { id: "cloth-close-soft", component: () => <CloseUp view="quarter" turn={1} who={[ROSA, TYLER]} />, durationInFrames: 120 },
  { id: "cloth-front", component: () => <Lineup view="front" turn={0} />, durationInFrames: 120 },
  { id: "cloth-quarter", component: () => <Lineup view="quarter" turn={1} />, durationInFrames: 120 },
  { id: "character-cast", component: Cast, durationInFrames: 120 },
  { id: "character-idle", component: Idle, durationInFrames: 360 },
  { id: "character-gestures", component: Gestures, durationInFrames: 480 },
  { id: "character-walk", component: Walk, durationInFrames: 300 },
  { id: "character-actions", component: Actions, durationInFrames: 900 },
  { id: "character-zoom", component: Zoom, durationInFrames: 180 },
  { id: "character-views", component: Views, durationInFrames: 180 },
  { id: "character-outfits", component: Outfits, durationInFrames: 240 },
  { id: "character-acting", component: Acting, durationInFrames: 1000 },
  { id: "character-sit", component: SitDemo, durationInFrames: 700 },
  { id: "character-feelings", component: Feelings, durationInFrames: 180 },
  { id: "character-acts", component: Acts, durationInFrames: 420 },
  { id: "character-clothes", component: Clothes, durationInFrames: 90 },
];
