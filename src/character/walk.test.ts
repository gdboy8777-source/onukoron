// Run: npx tsx src/character/walk.test.ts
// Checks that a planted foot stays put on the stage while it is on the ground, at two speeds and
// two scales, using the same pose and IK code that draws the character.
import { NORA, LEO } from "../shared";
import type { CharacterDesign } from "../shared";
import { cyclePhase, footState, gaitFor, walkDistance, BLEND_FRAMES } from "./gait";
import { RAD, v } from "./math";
import { makeCtx, poseAt, solve } from "./pose";
import { BODY_HEIGHT } from "../shared";
import { RIG_HEIGHT, derive } from "./proportions";

const LIMIT_PX = 2;
let failed = false;

function check(design: CharacterDesign, speed: number, scale: number) {
  const d = derive(design.age);
  const ssc = (BODY_HEIGHT[design.age] / RIG_HEIGHT) * scale;
  const ctx = makeCtx(design, speed / ssc);
  const g = gaitFor(speed / ssc, d);
  const rotPt = (a: { x: number; y: number }, deg: number) => v(a.x * Math.cos(deg * RAD) - a.y * Math.sin(deg * RAD), a.x * Math.sin(deg * RAD) + a.y * Math.cos(deg * RAD));
  let worst = 0;
  let worstGround = 0;
  let ikError = 0;
  const frames = Math.ceil(g.T * 4) + BLEND_FRAMES + 2;
  for (const foot of [0, 1] as const) {
    // x of the heel and of the ball, per frame, grouped into runs of contact
    let run: { heel: number[]; ball: number[] } | null = null;
    const finish = () => {
      if (!run) return;
      for (const list of [run.heel, run.ball]) {
        if (list.length > 1) worst = Math.max(worst, Math.max(...list) - Math.min(...list));
      }
      run = null;
    };
    for (let t = BLEND_FRAMES + 2; t < frames; t++) {
      const S = solve(poseAt(ctx, "walk", t, 0), d);
      const st = footState(cyclePhase(t, g) + 0.5 * foot, g);
      const body = walkDistance(t, speed);
      const ankle = S.ankles[foot];
      const target = v(ankle.x, ankle.y);
      // The pose asks for this ankle position; the IK must reach it, or the foot would slide.
      const want = v(st.x, -(d.p.ankle + st.lift));
      ikError = Math.max(ikError, Math.hypot(want.x - target.x, want.y - target.y));
      if (!st.contact) { finish(); continue; }
      run ??= { heel: [], ball: [] };
      const heel = v(ankle.x, ankle.y);
      const a = S.footAngle[foot];
      const h = rotPt(v(-g.heel, d.p.ankle), a);
      const b = rotPt(v(g.ball, d.p.ankle), a);
      const hp = v(heel.x + h.x, heel.y + h.y);
      const bp = v(heel.x + b.x, heel.y + b.y);
      if (st.plant === "heel" || st.plant === "flat") run.heel.push(body + ssc * hp.x);
      if (st.plant === "ball" || st.plant === "flat") run.ball.push(body + ssc * bp.x);
      // the planted point must touch the floor line (y = 0)
      const y = st.plant === "ball" ? bp.y : hp.y;
      worstGround = Math.max(worstGround, Math.abs(ssc * y));
    }
    finish();
  }
  const ok = worst < LIMIT_PX && ikError < 1;
  if (!ok) failed = true;
  console.log(
    `${ok ? "PASS" : "FAIL"} ${design.id} speed ${speed} px/s, scale ${scale}: ` +
    `planted foot moves ${worst.toFixed(2)} px (limit ${LIMIT_PX}); IK miss ${ikError.toFixed(2)} units; ` +
    `sole off the floor line by up to ${worstGround.toFixed(2)} px; stride ${g.T.toFixed(1)} frames`,
  );
}

for (const scale of [1, 0.6]) for (const speed of [220, 560]) check(NORA, speed, scale);
for (const scale of [1, 0.6]) for (const speed of [220, 560]) check(LEO, speed, scale);
process.exit(failed ? 1 : 0);
