/**
 * Head turn as a real rotation of a round head. A feature sits at sideways position x0 and sticks
 * out of the face by depth z. When the head turns by `yaw`, it moves to x0*cos + depth*sin, and
 * it is foreshortened by the slope of that curve. So the nose (deep) travels far, the cheeks
 * (shallow) travel little, the far eye is squeezed against the nose, and the near eye is wide.
 */
export const YAW_MAX = 0.72; // 41 degrees at turn = 1
const R = 190; // half width of the head

export type Turn = { yaw: number; cos: number; sin: number; at: number; s: -1 | 0 | 1 };

export const turnOf = (turn: number): Turn => {
  const t = Math.max(-1, Math.min(1, turn));
  const yaw = t * YAW_MAX;
  return { yaw, cos: Math.cos(yaw), sin: Math.sin(yaw), at: Math.abs(t), s: t === 0 ? 0 : t > 0 ? 1 : -1 };
};

/** Depth of the head surface at sideways position x0, for a feature that sticks out by z. */
export const depthAt = (x0: number, z: number) => z * Math.max(0, 1 - (x0 / R) * (x0 / R));

/** Screen x of a point at sideways position x0 on the face, `z` in front of the surface. */
export const projectX = (t: Turn, x0: number, z: number) => x0 * t.cos + depthAt(x0, z) * t.sin;

/** Foreshortening of a small shape at x0 (1 = none). */
export const squeeze = (t: Turn, x0: number, z: number) =>
  Math.max(0.35, t.cos - ((2 * z * x0) / (R * R)) * t.sin);
