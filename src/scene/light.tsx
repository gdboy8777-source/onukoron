import type { Mood } from "../shared";

/** How much of each kind of light a mood has. 0 = off, 1 = full. */
export type LightLevels = { lamp: number; window: number; windowColor: string; lampColor: string };
export const LIGHT: Record<Mood, LightLevels> = {
  day: { lamp: 0, window: 0.34, windowColor: "#fff2c2", lampColor: "#ffd68a" },
  dusk: { lamp: 0.45, window: 0.5, windowColor: "#ffa65e", lampColor: "#ffc46b" },
  night: { lamp: 1, window: 0.4, windowColor: "#7f9fff", lampColor: "#ffb347" },
  memory: { lamp: 0.25, window: 0.5, windowColor: "#ffffff", lampColor: "#ffe9c4" },
};

/** Round soft glow. Drawn with screen blending so it only ever adds light. */
export const Glow = ({ uid, k, x, y, rx, ry = rx, color, opacity = 1 }: { uid: string; k: string; x: number; y: number; rx: number; ry?: number; color: string; opacity?: number }) => {
  if (opacity <= 0.001) return null;
  const id = `${uid}g${k}`;
  return (
    <g style={{ mixBlendMode: "screen" }}>
      <defs>
        <radialGradient id={id}>
          <stop offset="0" stopColor={color} stopOpacity={0.95} />
          <stop offset="0.35" stopColor={color} stopOpacity={0.5} />
          <stop offset="1" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={`url(#${id})`} opacity={opacity} />
    </g>
  );
};

/** Slanted beam of light that fades along the line from (x1, y1) to (x2, y2). Edges are soft (blurred). */
export const Beam = ({ uid, k, points, from, to, color, opacity = 1, soften = 26 }: { uid: string; k: string; points: [number, number][]; from: [number, number]; to: [number, number]; color: string; opacity?: number; soften?: number }) => {
  if (opacity <= 0.001) return null;
  const id = `${uid}b${k}`;
  return (
    <g style={{ mixBlendMode: "screen" }}>
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]}>
          <stop offset="0" stopColor={color} stopOpacity={0.9} />
          <stop offset="1" stopColor={color} stopOpacity={0.05} />
        </linearGradient>
        <filter id={`${id}f`} filterUnits="userSpaceOnUse" x={-1200} y={-1000} width={4800} height={3600}>
          <feGaussianBlur stdDeviation={soften} />
        </filter>
      </defs>
      <polygon points={points.map((p) => p.join(",")).join(" ")} fill={`url(#${id})`} opacity={opacity} filter={soften > 0 ? `url(#${id}f)` : undefined} />
    </g>
  );
};
