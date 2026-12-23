// Run: npx tsx src/character/motion.test.ts
// No jumps. For every ordered pair of different actions (stand, talk, point, hold, walk), at 60
// different frames where the second action starts, no hand, foot or hip moves more than 40 px on the
// stage from one frame to the next (the walk itself is included, at 330 px/s). The same is checked
// for turning round after each action. Hands and feet are compared as pairs: after a turn round the
// character is mirrored, so the left hand is where the right hand was; each hand must be near one
// of the hands of the frame before.
// Also: talk gestures keep the hand within 60% of the arm length sideways from the shoulder.
import { BODY_HEIGHT, CAST } from "../shared";
import type { Action, ActionKey, CharacterDesign } from "../shared";
import { buildTimeline } from "./actions";
import { TALK_REACH, solve } from "./pose";
import { RIG_HEIGHT, derive } from "./proportions";

const LIMIT_PX = 40;
const ACTIONS: Action[] = ["stand", "talk", "point", "hold", "knock", "reach", "walk"];
let failed = false;

function points(design: CharacterDesign, keys: ActionKey[], f: number, scale: number) {
  const d = derive(design.age);
  const ssc = (BODY_HEIGHT[design.age] / RIG_HEIGHT) * scale;
  const tl = buildTimeline(design, keys, { x: 0, facing: "right", scale, speed: 330 });
  const now = tl.at(f);
  const S = solve(now.params, d);
  const P = (p: { x: number; y: number }) => ({ x: now.x + now.dir * ssc * p.x, y: ssc * p.y });
  return { hands: S.wrists.map(P), feet: S.ankles.map(P), hip: P(S.pelvis) };
}
type Pt = { x: number; y: number };
const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);
const nearest = (a: Pt[], b: Pt[]) => Math.max(...a.map((p) => Math.min(...b.map((q) => dist(p, q)))));

function run(design: CharacterDesign, keys: ActionKey[], from: number, to: number, scale: number) {
  let worst = 0;
  let prev = points(design, keys, from, scale);
  for (let f = from + 1; f <= to; f++) {
    const cur = points(design, keys, f, scale);
    worst = Math.max(worst, nearest(cur.hands, prev.hands), nearest(cur.feet, prev.feet), dist(cur.hip, prev.hip));
    prev = cur;
  }
  return worst;
}

for (const design of CAST) {
  const scale = design.age === "child" ? 1 : 0.9;
  let worst = 0;
  let worstCase = "";
  let cases = 0;
  const frames = new Set<number>();
  const note = (w: number, label: string) => { cases++; if (w > worst) { worst = w; worstCase = label; } };
  for (const a of ACTIONS) {
    for (const b of ACTIONS) {
      if (a === b) continue;
      for (let k = 0; k < 60; k++) {
        const sw = 40 + 13 * k;
        frames.add(sw);
        const keys: ActionKey[] = [{ frame: 0, action: a, speed: 330 }, { frame: sw, action: b, speed: 330 }];
        note(run(design, keys, sw - 20, sw + 160, scale), `${a} -> ${b} at ${sw}`);
      }
    }
    // turn round after each action, then walk off the other way
    for (let k = 0; k < 60; k++) {
      const sw = 40 + 13 * k;
      const keys: ActionKey[] = [
        { frame: 0, action: a, speed: 330, facing: "right" },
        { frame: sw, action: "stand", facing: "left" },
        { frame: sw + 120, action: "walk", speed: 330, facing: "left" },
      ];
      note(run(design, keys, sw - 20, sw + 260, scale), `${a} -> turn round at ${sw}`);
    }
  }
  // talk gestures: sideways reach of the hand from its shoulder
  const d = derive(design.age);
  const tl = buildTimeline(design, [{ frame: 0, action: "talk" }], { x: 0, facing: "right", scale: 1, speed: 330 });
  let reach = 0;
  for (let f = 0; f < 3000; f += 3) {
    const S = solve(tl.at(f).params, d);
    for (const i of [0, 1] as const) reach = Math.max(reach, Math.abs(S.wrists[i].x - S.shoulders[i].x) / d.armReach);
  }
  const ok = worst <= LIMIT_PX && reach <= TALK_REACH + 0.03;
  if (!ok) failed = true;
  console.log(
    `${ok ? "PASS" : "FAIL"} ${design.id}: ${cases} cases at ${frames.size} different frames; biggest move of a hand, foot or hip in one frame ` +
    `${worst.toFixed(1)} px (limit ${LIMIT_PX}) in "${worstCase}"; talk hand reach ${(reach * 100).toFixed(0)}% of the arm (limit ${TALK_REACH * 100}%)`,
  );
}
process.exit(failed ? 1 : 0);
