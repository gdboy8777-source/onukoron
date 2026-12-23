// Run: npx tsx src/character/walk.test.ts
// Walk checks, with the same timeline code that draws the character, for all three characters at
// two speeds and two scales:
//  1. a planted foot (heel, ball) moves less than 2 px on the stage while it is on the ground;
//  2. the IK reaches every foot target (a miss would show as sliding);
//  3. the knee of the leg on the ground is at least 165 degrees at heel strike and in mid-stance;
//  4. the knee in the swing bends to a natural 100-135 degrees.
import { BODY_HEIGHT, CAST } from "../shared";
import type { CharacterDesign } from "../shared";
import { BLEND_INTO_WALK, buildTimeline } from "./actions";
import { BLEND_FRAMES, DUTY, MID_STANCE, START_PHASE, footState, gaitFor } from "./gait";
import { RAD, v } from "./math";
import { solve } from "./pose";
import { RIG_HEIGHT, derive } from "./proportions";

const LIMIT_PX = 2;
const MIN_KNEE = 165;
let failed = false;

const kneeAngle = (hip: { x: number; y: number }, knee: { x: number; y: number }, ankle: { x: number; y: number }) => {
  const a = v(hip.x - knee.x, hip.y - knee.y);
  const b = v(ankle.x - knee.x, ankle.y - knee.y);
  return (Math.acos((a.x * b.x + a.y * b.y) / (Math.hypot(a.x, a.y) * Math.hypot(b.x, b.y))) * 180) / Math.PI;
};

function check(design: CharacterDesign, speed: number, scale: number) {
  const d = derive(design.age);
  const ssc = (BODY_HEIGHT[design.age] / RIG_HEIGHT) * scale;
  const tl = buildTimeline(design, [{ frame: 0, action: "walk", speed }], { x: 0, facing: "right", scale, speed });
  const g = gaitFor(speed / ssc, d);
  const rotPt = (a: { x: number; y: number }, deg: number) =>
    v(a.x * Math.cos(deg * RAD) - a.y * Math.sin(deg * RAD), a.x * Math.sin(deg * RAD) + a.y * Math.cos(deg * RAD));
  let worst = 0;
  let worstGround = 0;
  let ikError = 0;
  const first = BLEND_INTO_WALK + 2; // the pose is a pure walk after the fade in
  const frames = Math.ceil(g.T * 4) + first;
  for (const foot of [0, 1] as const) {
    let run: { heel: number[]; ball: number[] } | null = null;
    const finish = () => {
      if (!run) return;
      for (const list of [run.heel, run.ball]) if (list.length > 1) worst = Math.max(worst, Math.max(...list) - Math.min(...list));
      run = null;
    };
    for (let t = first; t < frames; t++) {
      const now = tl.at(t);
      const S = solve(now.params, d);
      const st = footState(now.phase! + 0.5 * foot, g);
      const ankle = S.ankles[foot];
      const want = v(st.x, -(d.p.ankle + st.lift));
      ikError = Math.max(ikError, Math.hypot(want.x - ankle.x, want.y - ankle.y));
      if (!st.contact) { finish(); continue; }
      run ??= { heel: [], ball: [] };
      const h = rotPt(v(-g.heel, d.p.ankle), S.footAngle[foot]);
      const b = rotPt(v(g.ball, d.p.ankle), S.footAngle[foot]);
      const hp = v(ankle.x + h.x, ankle.y + h.y);
      const bp = v(ankle.x + b.x, ankle.y + b.y);
      if (st.plant === "heel" || st.plant === "flat") run.heel.push(now.x + ssc * hp.x);
      if (st.plant === "ball" || st.plant === "flat") run.ball.push(now.x + ssc * bp.x);
      worstGround = Math.max(worstGround, Math.abs(ssc * (st.plant === "ball" ? bp.y : hp.y)));
    }
    finish();
  }

  // Knee angles at exact moments of the cycle: frame = (phase - START) * T + BLEND/2 at full speed.
  const frameAt = (phase: number) => (phase - START_PHASE) * g.T + BLEND_FRAMES / 2;
  const kneeAt = (foot: 0 | 1, q: number, k: number) => {
    const f = frameAt(k + q - 0.5 * foot);
    if (f < first || f > frames) return null;
    const S = solve(tl.at(f).params, d);
    return kneeAngle(S.hips[foot], S.knees[foot], S.ankles[foot]);
  };
  let heelMin = 999;
  let midMin = 999;
  let stanceMin = 999;
  let swingMin = 999;
  let swingMax = 0;
  for (const foot of [0, 1] as const) {
    for (let k = 0; k < 8; k++) {
      const hs = kneeAt(foot, 0, k);
      const ms = kneeAt(foot, MID_STANCE, k);
      const sw = kneeAt(foot, DUTY + (1 - DUTY) / 2, k);
      if (hs !== null) heelMin = Math.min(heelMin, hs);
      if (ms !== null) midMin = Math.min(midMin, ms);
      if (sw !== null) { swingMin = Math.min(swingMin, sw); swingMax = Math.max(swingMax, sw); }
      for (let q = 0; q <= 0.4; q += 0.02) {
        const a = kneeAt(foot, q, k);
        if (a !== null) stanceMin = Math.min(stanceMin, a);
      }
    }
  }
  const ok = worst < LIMIT_PX && ikError < 1 && heelMin >= MIN_KNEE && midMin >= MIN_KNEE && swingMin >= 100 && swingMax <= 135;
  if (!ok) failed = true;
  console.log(
    `${ok ? "PASS" : "FAIL"} ${design.id} speed ${speed} px/s, scale ${scale}: planted foot moves ${worst.toFixed(2)} px (limit ${LIMIT_PX}); ` +
    `IK miss ${ikError.toFixed(2)}; sole off the floor by up to ${worstGround.toFixed(2)} px; ` +
    `knee heel strike ${heelMin.toFixed(1)}, mid-stance ${midMin.toFixed(1)}, whole first 40% of stance ${stanceMin.toFixed(1)} (limit ${MIN_KNEE}); ` +
    `swing knee ${swingMin.toFixed(1)}-${swingMax.toFixed(1)}; stride ${g.T.toFixed(1)} frames`,
  );
}

for (const design of CAST) for (const scale of [1, 0.6]) for (const speed of [220, 560]) check(design, speed, scale);
process.exit(failed ? 1 : 0);
