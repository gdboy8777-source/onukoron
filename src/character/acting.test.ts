// Run: npx tsx src/character/acting.test.ts
// Round 5: the new actions (sit, lie, phone, crossArms, coverFace, laugh, shrug) and the six resting poses.
//  1. No jumps: for every ordered pair of actions, no hand, foot or hip moves more than 40 px (stage) in one frame.
//  2. Feet on the floor: while standing or sitting (after the transition) the soles touch the floor.
//  3. Hips on the seat: while sitting the thigh rests on the seat (hip joint = seat + 40 rig units).
import { BODY_HEIGHT, PEOPLE } from "../shared";
import type { ActionKey, CharacterDesign } from "../shared";
import { buildTimeline } from "./actions";
import type { ActionKeyX } from "./actions";
import { REST_NAMES, solve } from "./pose";
import { RIG_HEIGHT, derive } from "./proportions";

const LIMIT_PX = 40;
/** Seat heights are in stage px: a chair is lower for a child (scaled like the body). */
let K = 1;
type Key = { name: string; make: (frame: number) => ActionKeyX };
const KEYS: Key[] = [
  { name: "stand", make: (frame) => ({ frame, action: "stand" }) },
  { name: "talk", make: (frame) => ({ frame, action: "talk" }) },
  { name: "walk", make: (frame) => ({ frame, action: "walk", speed: 330 }) },
  { name: "sit", make: (frame) => ({ frame, action: "sit", seat: 230 * K, view: "side" }) },
  { name: "sit-quarter", make: (frame) => ({ frame, action: "sit", seat: 230 * K, view: "quarter" }) },
  { name: "sit-front", make: (frame) => ({ frame, action: "sit", seat: 230 * K, view: "front" }) },
  { name: "lie", make: (frame) => ({ frame, action: "lie", seat: 120 * K, view: "side" }) },
  { name: "phone", make: (frame) => ({ frame, action: "phone" }) },
  { name: "crossArms", make: (frame) => ({ frame, action: "crossArms" }) },
  { name: "coverFace", make: (frame) => ({ frame, action: "coverFace" }) },
  { name: "laugh", make: (frame) => ({ frame, action: "laugh" }) },
  { name: "shrug", make: (frame) => ({ frame, action: "shrug" }) },
];

function points(design: CharacterDesign, keys: ActionKey[], f: number, scale: number) {
  const d = derive(design.age);
  const ssc = (BODY_HEIGHT[design.age] / RIG_HEIGHT) * scale;
  const tl = buildTimeline(design, keys, { x: 0, facing: "right", scale, speed: 330 });
  const now = tl.at(f);
  const S = solve(now.params, d);
  const P = (p: { x: number; y: number }) => ({ x: now.x + now.dir * ssc * p.x, y: ssc * p.y });
  return { hands: S.wrists.map(P), feet: S.ankles.map(P), hip: P(S.pelvis), S, d };
}
type Pt = { x: number; y: number };
const dist = (a: Pt, b: Pt) => Math.hypot(a.x - b.x, a.y - b.y);
const nearest = (a: Pt[], b: Pt[]) => Math.max(...a.map((p) => Math.min(...b.map((q) => dist(p, q)))));

let failed = false;
const report = (ok: boolean, text: string) => { if (!ok) failed = true; console.log(`${ok ? "PASS" : "FAIL"} ${text}`); };

// 1. no jumps
for (const design of PEOPLE) {
  K = BODY_HEIGHT[design.age] / RIG_HEIGHT;
  const scale = design.age === "child" ? 1 : 0.9;
  let worst = 0; let where = ""; let cases = 0;
  for (const a of KEYS) {
    for (const b of KEYS) {
      if (a.name === b.name) continue;
      for (let k = 0; k < 6; k++) {
        const sw = 60 + 37 * k;
        const keys = [a.make(0), b.make(sw)];
        let prev = points(design, keys, sw - 10, scale);
        for (let f = sw - 9; f <= sw + 150; f++) {
          const cur = points(design, keys, f, scale);
          const w = Math.max(nearest(cur.hands, prev.hands), nearest(cur.feet, prev.feet), dist(cur.hip, prev.hip));
          if (w > worst) { worst = w; where = `${a.name} -> ${b.name} at ${sw}, frame ${f}`; }
          prev = cur;
        }
        cases++;
      }
    }
  }
  report(worst <= LIMIT_PX, `${design.id}: ${cases} cases, biggest move in one frame ${worst.toFixed(1)} px (limit ${LIMIT_PX}) in "${where}"`);
}

// 2 and 3. floor and seat, at the end of each action's hold, for every rest pose
for (const design of PEOPLE) {
  K = BODY_HEIGHT[design.age] / RIG_HEIGHT;
  let feetErr = 0; let seatErr = 0; let seatWhere = ""; let n = 0;
  for (const rest of REST_NAMES) {
    for (const view of ["front", "quarter", "side"] as const) {
      for (const name of ["stand", "talk", "phone", "crossArms", "coverFace", "laugh", "shrug"]) {
        const key = KEYS.find((k) => k.name === name)!.make(0);
        const f = points(design, [{ ...key, view, rest } as ActionKeyX], 300, 1);
        for (const i of [0, 1]) feetErr = Math.max(feetErr, Math.abs(f.S.ankles[i].y + f.d.p.ankle));
        n++;
      }
      for (const name of ["sit", "talk", "phone", "laugh"]) {
        const key = KEYS.find((k) => k.name === name)!.make(60);
        const f = points(design, [{ frame: 0, action: "sit", seat: 230 * K, view, rest } as ActionKeyX, { ...key, view, seat: undefined } as ActionKeyX], 400, 1);
        const ssc = BODY_HEIGHT[design.age] / RIG_HEIGHT;
        for (const i of [0, 1]) feetErr = Math.max(feetErr, Math.abs(f.S.ankles[i].y + f.d.p.ankle));
        { const e = Math.abs(-f.S.hips[0].y * ssc - (230 * K + 40 * ssc)); if (e > seatErr) { seatErr = e; seatWhere = `${name} ${view} ${rest}`; } }
        n++;
      }
    }
  }
  report(feetErr <= 3, `${design.id}: ${n} held poses, soles within ${feetErr.toFixed(1)} rig units of the floor (limit 3)`);
  report(seatErr <= 14, `${design.id}: hips on the seat within ${seatErr.toFixed(1)} px (limit 14, worst: ${seatWhere})`);
}
process.exit(failed ? 1 : 0);
