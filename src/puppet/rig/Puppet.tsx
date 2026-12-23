import { useId } from "react";
import { FACE_COLORS, Features } from "../face/Features";
import { limb, middle, outline, smooth, type Move } from "./skin";
import type { Arm, Drawing, Foot, P, Person, Pose, Tint } from "../types";

/**
 * A drawn puppet: a person drawn in the chosen look, traced into curves and moved by bones. The drawing gives the beauty,
 * the code gives the motion. Units: pixels of the body drawing. Draw it inside a <g> that scales and places it; the soles
 * are at y = person.sole.
 */
const len = (a: P, b: P) => Math.hypot(b.x - a.x, b.y - a.y);
const spin = (p: P, c: P, a: number): P => ({ x: c.x + (p.x - c.x) * Math.cos(a) - (p.y - c.y) * Math.sin(a), y: c.y + (p.x - c.x) * Math.sin(a) + (p.y - c.y) * Math.cos(a) });
const rad = (d: number) => (d * Math.PI) / 180;

const armNow = (rest: P[], at: P, a: Arm) => {
  const dir = (deg: number, l: number, from: P) => ({ x: from.x + Math.sin(rad(deg)) * l, y: from.y + Math.cos(rad(deg)) * l });
  const elbow = dir(a.upper, len(rest[0], rest[1]), at);
  return [at, elbow, dir(a.fore, len(rest[1], rest[2]), elbow)];
};
const restAngle = (a: P, b: P) => Math.atan2(b.x - a.x, b.y - a.y);

const mul = (hex: string, t: [number, number, number]) => "#" + t.map((k, i) => Math.min(255, Math.round(parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) * k)).toString(16).padStart(2, "0")).join("");

export const Puppet = ({ person, pose, tint }: { person: Person; pose: Pose; tint: Tint }) => {
  const { body, head, hip: HIP, neck: NECK, headAt: HEAD_AT, colors: tone } = person;
  const K = HEAD_AT.k;
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const lean = rad(pose.lean);
  const hipNow = { x: HIP.x + pose.shift, y: HIP.y + pose.drop };
  /** Chest: it leans around the hips, bending softly at the waist, and rises with the breath. */
  const chest: Move = (x, y) => {
    const up = smooth((HIP.y - 20 - y) / 220);
    const q = spin({ x, y: y - pose.breath * up }, HIP, lean * (0.35 + 0.65 * up));
    return { x: q.x + pose.shift, y: q.y + pose.drop };
  };
  const leg = (rest: P[], foot: Foot) => {
    const hip = { x: rest[0].x + pose.shift, y: rest[0].y + pose.drop };
    const sole = { x: rest[2].x, y: rest[2].y + 128 };
    const ankleOff = spin(rest[2], sole, rad(foot.turn));
    const target = { x: ankleOff.x + foot.x, y: ankleOff.y - foot.lift };
    const { mid, end } = middle(hip, target, len(rest[0], rest[1]), len(rest[1], rest[2]), 1);
    const bend = limb(rest, [hip, mid, end], [34, 20], rad(foot.turn));
    // the seat of the trousers stays with the pelvis
    return (x: number, y: number) => {
      const w = smooth((y - 590) / 130), q = bend(x, y);
      return { x: (x + pose.shift) * (1 - w) + q.x * w, y: (y + pose.drop) * (1 - w) + q.y * w };
    };
  };
  /** The sleeve is sewn to the jacket: its upper edge follows the chest, the rest the arm. */
  const arm = (rest: P[], a: Arm, sewn: P) => {
    const s = chest(rest[0].x, rest[0].y);
    return limb([sewn, ...rest], [chest(sewn.x, sewn.y), ...armNow(rest, s, a)], [34, 26, 14], -rad(a.hand));
  };
  const handTurn = (rest: P[], a: Arm): Arm => ({ ...a, hand: a.hand - (restAngle(rest[1], rest[2]) * 180) / Math.PI });
  const fill = (hex: string) => `url(#${id}${hex.slice(1)})`;
  const colors = new Set<string>();
  const draw = (pieces: Drawing["layers"][string], move: Move) => pieces.map((q, i) => { colors.add(q.f); return <path key={i} d={outline(q.p, move)} fill={fill(q.f)} fillRule="evenodd" />; });

  const neck = chest(NECK.x, NECK.y);
  const jaw = pose.face.open * 13;
  /** Head drawing: the chin follows the mouth, and the ends of the hair are late. */
  const skull: Move = (x, y) => {
    const chin = smooth((y - 474) / 80) * smooth((x - 560) / 130) * smooth((690 - y) / 70);
    const loose = smooth((y - 330) / 300) * (x < 500 ? 1 : smooth((600 - x) / 100)) + 0.6 * smooth((y - 440) / 180) * smooth((x - 815) / 14);
    return { x: x + pose.hair * loose, y: y + jaw * chin - Math.abs(pose.hair) * 0.12 * loose };
  };
  for (const c of [...Object.values(tone), ...FACE_COLORS]) colors.add(c);
  const parts = {
    farArm: draw(body.layers.farArm, arm(person.farArm, handTurn(person.farArm, pose.far), person.sewnFar)),
    farLeg: draw(body.layers.farLeg, leg(person.farLeg, pose.farFoot)),
    nearLeg: draw(body.layers.nearLeg, leg(person.nearLeg, pose.nearFoot)),
    torso: draw(body.layers.torso, chest),
    neck: draw(head.layers.neck, skull),
    head: draw(head.layers.head, skull),
    nearArm: draw(body.layers.nearArm, arm(person.nearArm, handTurn(person.nearArm, pose.near), person.sewnNear)),
  };
  const headAt = `translate(${neck.x - NECK.x} ${neck.y - NECK.y}) rotate(${pose.lean + pose.nod} ${NECK.x} ${NECK.y}) translate(${HEAD_AT.x} ${HEAD_AT.y}) scale(${K})`;
  const inHead = (list: ReturnType<typeof draw>) => list.map((p) => <path key={p.key} {...p.props} fill={p.props.fill.replace(`#${id}`, `#${id}h`)} />);
  return (
    <g>
      <defs>
        {[...colors].map((c) => (
          <linearGradient key={c} id={id + c.slice(1)} gradientUnits="userSpaceOnUse" x1={hipNow.x - 130} x2={hipNow.x + 130} y1={0} y2={0}>
            <stop offset="0" stopColor={mul(c, tint.cool)} /><stop offset="1" stopColor={mul(c, tint.warm)} />
          </linearGradient>
        ))}
      </defs>
      <g>{parts.farArm}</g>
      <g>{parts.farLeg}</g>
      <g>{parts.nearLeg}</g>
      <defs>{headTint(colors, tint, id, (hipNow.x - 130 - HEAD_AT.x) / K, (hipNow.x + 130 - HEAD_AT.x) / K)}</defs>
      <path d={outline([[446, 258, 446, 258, 464, 258, 464, 258, 464, 258, 480, 304, 480, 304, 480, 304, 436, 304, 436, 304]], chest)} fill={fill(tone.shade)} />
      <g transform={headAt}>{inHead(parts.neck)}</g>
      <g>{parts.torso}</g>
      <g transform={headAt}>
        <g>{inHead(parts.head)}</g>
        <Features f={pose.face} fill={(c) => `url(#${id}h${c.slice(1)})`} jaw={jaw} id={id} person={person} />
      </g>
      <g>{parts.nearArm}</g>
    </g>
  );
};

const headTint = (colors: Set<string>, tint: Tint, id: string, x1: number, x2: number) => [...colors].map((c) => (
  <linearGradient key={c} id={`${id}h${c.slice(1)}`} gradientUnits="userSpaceOnUse" x1={x1} x2={x2} y1={0} y2={0}>
    <stop offset="0" stopColor={mul(c, tint.cool)} /><stop offset="1" stopColor={mul(c, tint.warm)} />
  </linearGradient>
));

