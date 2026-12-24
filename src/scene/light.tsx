import type { Mood, SetName } from "../shared";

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
        <filter id={`${id}f`} filterUnits="userSpaceOnUse" x={Math.min(...points.map((q) => q[0])) - soften * 4} y={Math.min(...points.map((q) => q[1])) - soften * 4} width={Math.max(...points.map((q) => q[0])) - Math.min(...points.map((q) => q[0])) + soften * 8} height={Math.max(...points.map((q) => q[1])) - Math.min(...points.map((q) => q[1])) + soften * 8}>
          <feGaussianBlur stdDeviation={soften} />
        </filter>
      </defs>
      <polygon points={points.map((p) => p.join(",")).join(" ")} fill={`url(#${id})`} opacity={opacity} filter={soften > 0 ? `url(#${id}f)` : undefined} />
    </g>
  );
};

/**
 * The main light of a set: which way shadows fall (+1 right, -1 left) and the warm edge light on people.
 * The edge is only drawn in the evening and at night; in the day there is none.
 */
export type MainLight = { dir: 1 | -1; rim: { color: string; opacity: number; width: number } | null };
const SET_LIGHT: Record<SetName, { dir: 1 | -1; rim: string }> = {
  livingRoom: { dir: 1, rim: "#ffc27a" },
  kitchen: { dir: 1, rim: "#ffc27a" },
  street: { dir: -1, rim: "#ffcf8a" },
  diningRoom: { dir: -1, rim: "#ffc070" },
  houseNight: { dir: -1, rim: "#ffbf6a" },
  bedroom: { dir: 1, rim: "#ffc27a" },
  hallway: { dir: -1, rim: "#ffc27a" },
  suburb: { dir: -1, rim: "#ffcf8a" },
  diner: { dir: 1, rim: "#ffc27a" },
  car: { dir: 1, rim: "#ffc27a" },
};
export const lightOf = (set: SetName, mood: Mood, override?: 1 | -1, state?: Record<string, number>): MainLight => {
  const l = SET_LIGHT[set];
  // The car has no rim light: the filter would draw an orange edge on the dashboard, mirror and visors too.
  if (set === "car") return { dir: override ?? l.dir, rim: null };
  let strength = mood === "night" ? 0.85 : mood === "dusk" ? 0.55 : mood === "memory" ? 0 : set === "diningRoom" ? 0.35 : 0;
  let width = 3;
  // A person in an open door with the lit hall behind: a strong warm edge, never a grey cut-out.
  const door = Math.min(1, Math.max(0, (state?.doorOpen ?? 0) * 2));
  if ((set === "houseNight" || set === "hallway") && mood !== "memory" && door > 0) {
    strength = Math.max(strength, 0.5) + 0.5 * door;
    strength = Math.min(1, strength);
    width = 3 + 3 * door;
  }
  return { dir: override ?? l.dir, rim: strength > 0 ? { color: l.rim, opacity: strength, width } : null };
};
