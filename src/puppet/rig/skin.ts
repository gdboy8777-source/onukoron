import type { P } from "../types";

export type Move = (x: number, y: number) => P;

export const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
export const smooth = (v: number) => { const t = clamp01(v); return t * t * (3 - 2 * t); };

/**
 * Bends a limb without seams: every point of the drawing follows two neighbouring bones, mixed softly around the joint.
 * `rest`: joints in the drawing, `now`: the same joints in this frame, `end`: turn of the last part (hand, foot) in radians.
 */
export function limb(rest: P[], now: P[], soft: number[], end = 0): Move {
  const bones = rest.slice(1).map((to, i) => {
    const from = rest[i];
    return { from, to: now[i], turn: Math.atan2(now[i + 1].y - now[i].y, now[i + 1].x - now[i].x) - Math.atan2(to.y - from.y, to.x - from.x) };
  });
  bones.push({ from: rest[rest.length - 1], to: now[now.length - 1], turn: end });
  const unit = (a: P, b: P) => { const l = Math.hypot(b.x - a.x, b.y - a.y) || 1; return { x: (b.x - a.x) / l, y: (b.y - a.y) / l }; };
  const across = rest.slice(1).map((j, i) => {
    const a = unit(rest[i], j), b = i + 2 < rest.length ? unit(j, rest[i + 2]) : a;
    return { j, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, r: soft[i] };
  });
  const cs = bones.map((b) => [Math.cos(b.turn), Math.sin(b.turn)]);
  return (x, y) => {
    let left = 1, ox = 0, oy = 0;
    for (let i = 0; i < bones.length; i++) {
      const c = across[i];
      const pass = c ? smooth(((x - c.j.x) * c.x + (y - c.j.y) * c.y) / (2 * c.r) + 0.5) : 0;
      const w = left * (1 - pass);
      left *= pass;
      if (w > 0) {
        const dx = x - bones[i].from.x, dy = y - bones[i].from.y;
        ox += w * (bones[i].to.x + dx * cs[i][0] - dy * cs[i][1]);
        oy += w * (bones[i].to.y + dx * cs[i][1] + dy * cs[i][0]);
      }
    }
    return { x: ox, y: oy };
  };
}

/** Joint in the middle of a two-bone limb. `bend` +1: it points to the right of the line from a to c on screen when the limb hangs down. */
export function middle(a: P, c: P, l1: number, l2: number, bend: 1 | -1): { mid: P; end: P } {
  let d = Math.hypot(c.x - a.x, c.y - a.y);
  const k = Math.min(1, (l1 + l2 - 0.5) / d);
  const end = { x: a.x + (c.x - a.x) * k, y: a.y + (c.y - a.y) * k };
  d *= k;
  const along = (l1 * l1 - l2 * l2 + d * d) / (2 * d), off = Math.sqrt(Math.max(0, l1 * l1 - along * along)) * bend;
  const ux = (end.x - a.x) / d, uy = (end.y - a.y) / d;
  return { mid: { x: a.x + ux * along + uy * off, y: a.y + uy * along - ux * off }, end };
}

export const outline = (subs: number[][], move?: Move) => {
  let d = "";
  for (const s of subs) {
    for (let i = 0; i < s.length; i += 2) {
      const q = move ? move(s[i], s[i + 1]) : { x: s[i], y: s[i + 1] };
      d += (i === 0 ? "M" : i % 6 === 2 ? "C" : " ") + q.x.toFixed(1) + " " + q.y.toFixed(1);
    }
    d += "Z";
  }
  return d;
};
