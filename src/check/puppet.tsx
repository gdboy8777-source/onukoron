import { AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame } from "remotion";
import { tween } from "../shared";
import type { Demo, RhubarbCue } from "../shared";
import { visemesAt } from "../face/lipsync";
import cueData from "../../public/audio/porch.cues.json";
import { NORA_QUARTER } from "../puppet/people/nora";
import { Puppet } from "../puppet/rig/Puppet";
import { smooth } from "../puppet/rig/skin";
import type { FaceState, Pose, Tint } from "../puppet/types";
import { CYCLE, SPEED, footAt, walkBody } from "../puppet/rig/walk";

/**
 * The first two scenes with a drawn puppet. The manager keeps them the same every round, so that rounds can be compared.
 * The acting here is a rough proof: the real library of moves belongs to `src/puppet/rig/` (Agent 1).
 */
const SOLE = NORA_QUARTER.sole;
const DAY: Tint = { cool: [0.97, 0.97, 1], warm: [1, 1, 1] };
const PORCH: Tint = { cool: [0.52, 0.55, 0.76], warm: [0.98, 0.84, 0.72] };
const calm: FaceState = { blink: 0, look: { x: 0.2, y: 0 }, worry: 0, anger: 0, wide: 0, open: 0, round: 0, smile: 0 };
const blinks = (f: number, at: number[]) => Math.max(0, ...at.map((b) => (f < b ? smooth((f - b + 4) / 4) : 1 - smooth((f - b - 3) / 7))));

/** Standing: weight and breath are never quite still. */
const alive = (f: number) => ({ breath: 2.2 + 2.2 * Math.sin(f / 26), lean: 0.4 * Math.sin(f / 47), shift: 1.5 * Math.sin(f / 61) });

const walking = (f: number, w: number): Pose => {
  const phase = f / CYCLE;
  return { ...alive(f), lean: 2.2 * w + alive(f).lean, ...walkBody(phase, w), nearFoot: footAt(phase, w), farFoot: footAt(phase + 0.5, w), face: { ...calm, blink: blinks(f, [40, 130, 210]) } };
};

const Walk = () => {
  const f = useCurrentFrame(), k = 0.76;
  const x = f * SPEED * k;
  return (
    <AbsoluteFill style={{ background: "#d9d3c7" }}>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <rect y={940} width={1920} height={140} fill="#b9b0a0" />
        {[...Array(12)].map((_, i) => <rect key={i} x={i * 200 - 60} y={985} width={90} height={8} fill="#a09684" />)}
        <ellipse cx={70 + 435 * k + x} cy={1010} rx={150} ry={16} fill="#8d836f" />
        <g transform={`translate(${70 + x} ${1006 - SOLE * k}) scale(${k})`}><Puppet person={NORA_QUARTER} pose={walking(f, 1)} tint={DAY} /></g>
      </svg>
    </AbsoluteFill>
  );
};

const cues = cueData as RhubarbCue[];
/** The porch: she stops, calls into the house, and hears something that cannot be true. Voice starts at `VOICE`. */
const VOICE = 96;
const STOP = 78;
const PLATE = 1920 / 1365;
const SHOCK = VOICE + 243; // "Wait." (word time of the narration)

const porchPose = (f: number): Pose => {
  const w = 1 - smooth((f - STOP + 14) / 22);
  const base = walking(Math.min(f, STOP + 10), w);
  const v = visemesAt(cues, f, VOICE);
  const open = Math.min(1, v.AH * 0.85 + v.shout + v.slit * 0.2 + v.EE * 0.32 + v.OO * 0.4) * (f < VOICE ? 0 : 1);
  const lift = tween(f, [VOICE + 26, VOICE + 58], [0, 1]) * tween(f, [SHOCK - 60, SHOCK - 22], [1, 0]);   // hand towards the door
  const shock = tween(f, [SHOCK - 26, SHOCK - 8], [0, 1]);
  const chest = tween(f, [SHOCK - 14, SHOCK + 26], [0, 1]);                                                 // hand to the heart
  const still = alive(f);
  const beat = open * 5;
  const near = base.near, far = base.far;
  return {
    ...base, ...still,
    lean: still.lean + 2.2 * w + 2 * lift - 4.5 * shock,
    drop: base.drop + 3 * shock,
    nod: base.nod + 2.5 * lift + 1.5 * open - 3 * shock,
    hair: base.hair + 10 * Math.exp(-Math.max(0, f - STOP) / 14) * Math.sin(Math.max(0, f - STOP) / 5) - 8 * shock * Math.exp(-Math.max(0, f - SHOCK + 10) / 16) * Math.sin((f - SHOCK + 10) / 5),
    far: { upper: far.upper + 44 * lift, fore: far.fore + 78 * lift + beat * lift, hand: far.hand + 84 * lift + beat * 2 * lift },
    near: { upper: near.upper - 6 * lift - 16 * chest, fore: near.fore + 118 * chest, hand: near.hand + 112 * chest },
    face: {
      blink: blinks(f, [30, VOICE + 78, VOICE + 170, SHOCK - 12, SHOCK + 120]),
      look: { x: 0.45 - 0.25 * lift, y: 0.1 - 0.2 * lift },
      worry: 0.35 + 0.35 * lift + 0.55 * shock, anger: 0, wide: 0.15 * lift + 0.8 * shock * tween(f, [SHOCK + 40, SHOCK + 90], [1, 0.55]),
      open: Math.max(open, 0.16 * shock), round: Math.min(1, v.OO * 1.1), smile: 0,
    },
  };
};

const PorchScene = () => {
  const f = useCurrentFrame(), k = 0.565;
  const pose = porchPose(f);
  const start = 212;
  // distance walked: full speed, then slowing together with the shorter steps
  let x = start;
  for (let i = 0; i < Math.min(f, STOP + 10); i++) x += SPEED * k * (1 - smooth((i - STOP + 14) / 22));
  const wide = { x: 640, y: 400, z: 1 + 0.04 * (f / 180) };
  const close = { x: x + 455 * k + 40, y: 236, z: 2.15 + 0.12 * tween(f, [180, 330], [0, 1]) };
  const face = { x: x + 455 * k + 26, y: 176, z: 3.7 + 0.25 * tween(f, [SHOCK - 30, SHOCK + 130], [0, 1]) };
  const cam = f < VOICE + 50 ? wide : f < SHOCK - 8 ? close : face;
  const hw = 682.5 / cam.z, hh = 384 / cam.z;
  const cx = Math.max(hw, Math.min(1365 - hw, cam.x)), cy = Math.max(hh, Math.min(768 - hh, cam.y));
  const blur = cam.z > 2 ? 1.1 : 0;
  const sole = 716;
  return (
    <AbsoluteFill style={{ background: "#1b2338", overflow: "hidden" }}>
      <div style={{ position: "absolute", width: 1365, height: 768, transformOrigin: "0 0", transform: `scale(${PLATE * cam.z}) translate(${hw - cx}px, ${hh - cy}px)` }}>
        <Img src={staticFile("places/porch.jpg")} style={{ position: "absolute", width: 1365, height: 768, filter: blur ? `blur(${blur}px)` : undefined }} />
        <svg viewBox="0 0 1365 768" width={1365} height={768} style={{ position: "absolute", overflow: "visible" }}>
          <path d={`M ${x + 330 * k} ${sole - 8} L ${x + 560 * k} ${sole - 14} L ${x - 60} ${sole + 34} L ${x - 190} ${sole + 34} Z`} fill="#1a1830" opacity={0.38} />
          <g transform={`translate(${x} ${sole - SOLE * k}) scale(${k})`}><Puppet person={NORA_QUARTER} pose={pose} tint={PORCH} /></g>
        </svg>
      </div>
      <Sequence from={VOICE}><Audio src={staticFile("audio/porch.wav")} /></Sequence>
    </AbsoluteFill>
  );
};

export const demos: Demo[] = [
  { id: "puppet-walk", component: Walk, durationInFrames: 240 },
  { id: "puppet-porch", component: PorchScene, durationInFrames: 516 },
];
