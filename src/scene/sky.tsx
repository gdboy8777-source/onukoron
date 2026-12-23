import { seeded } from "../shared";
import type { Mood } from "../shared";
import { SKY } from "./draw";

/**
 * Sky, sun or moon, clouds, stars and two rows of hills. One wide band in stage px: the far
 * layer of every set. `horizon` is the y where the hills sit. Clouds drift slowly with `frame`.
 */
export const Sky = ({ uid, mood, frame, x0 = -900, x1 = 2800, top = -500, horizon = 470, bottom = 1300 }: { uid: string; mood: Mood; frame: number; x0?: number; x1?: number; top?: number; horizon?: number; bottom?: number }) => {
  const look = SKY[mood];
  const w = x1 - x0;
  const id = `${uid}sky`;
  const clouds = Array.from({ length: 9 }, (_, i) => {
    const speed = seeded(`cloud-speed-${i}`, 0.12, 0.3);
    const cx = x0 + ((seeded(`cloud-x-${i}`, 0, w) + frame * speed) % w);
    const cy = seeded(`cloud-y-${i}`, horizon - 380, horizon - 130);
    const s = seeded(`cloud-s-${i}`, 0.8, 1.7);
    return { cx, cy, s, i };
  });
  const stars = look.stars
    ? Array.from({ length: 70 }, (_, i) => ({
        x: seeded(`star-x-${i}`, x0, x1),
        y: seeded(`star-y-${i}`, top + 200, horizon - 60),
        r: seeded(`star-r-${i}`, 1.6, 3.4),
        tw: 0.55 + 0.45 * Math.sin(frame / 22 + seeded(`star-p-${i}`, 0, 6.28)),
      }))
    : [];
  const hills = (y: number, amp: number, seed: string, fill: string) => {
    let d = `M ${x0} ${bottom}`;
    for (let x = x0; x <= x1 + 100; x += 100) d += ` L ${x} ${y - amp * Math.sin(x / 260 + seeded(seed, 0, 6)) - amp * 0.5 * Math.sin(x / 97 + seeded(seed + "b", 0, 6))}`;
    return <path d={`${d} L ${x1 + 100} ${bottom} Z`} fill={fill} />;
  };
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={look.top} />
          <stop offset="0.55" stopColor={look.mid} />
          <stop offset="1" stopColor={look.bottom} />
        </linearGradient>
      </defs>
      <rect x={x0} y={top} width={w} height={bottom - top} fill={`url(#${id})`} />
      {stars.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff8e0" opacity={s.tw} />)}
      {look.sun && (
        <g>
          <circle cx={mood === "night" ? 1520 : 1450} cy={mood === "dusk" ? horizon - 40 : horizon - 250} r={mood === "night" ? 62 : 82} fill={look.sun} opacity={mood === "night" ? 1 : 0.95} />
          {mood === "night" && <circle cx={1546} cy={horizon - 266} r={52} fill={look.mid} opacity={0.9} />}
          <circle cx={mood === "night" ? 1520 : 1450} cy={mood === "dusk" ? horizon - 40 : horizon - 250} r={mood === "night" ? 120 : 140} fill={look.sun} opacity={0.14} />
        </g>
      )}
      {clouds.map(({ cx, cy, s, i }) => (
        <g key={i} transform={`translate(${cx} ${cy}) scale(${s})`} fill={look.cloud} opacity={mood === "night" ? 0.5 : 0.92}>
          <ellipse cx={0} cy={0} rx={90} ry={26} />
          <ellipse cx={-30} cy={-20} rx={46} ry={30} />
          <ellipse cx={26} cy={-28} rx={54} ry={34} />
        </g>
      ))}
      {hills(horizon + 40, 30, "hill-far", look.hillFar)}
      {hills(horizon + 130, 24, "hill-near", look.hillNear)}
    </g>
  );
};
