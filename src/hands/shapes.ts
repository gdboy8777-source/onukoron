import type { V } from "./math";

/** Path of a tapered capsule: circle r0 at p0 joined to circle r1 at p1. */
export function capsule(p0: V, r0: number, p1: V, r1: number): string {
  const dx = p1.x - p0.x;
  const dy = p1.y - p0.y;
  const dist = Math.hypot(dx, dy);
  const f = (n: number) => n.toFixed(2);
  const circle = (c: V, r: number) =>
    `M ${f(c.x - r)} ${f(c.y)} a ${f(r)} ${f(r)} 0 1 0 ${f(2 * r)} 0 a ${f(r)} ${f(r)} 0 1 0 ${f(-2 * r)} 0 Z`;
  if (dist < Math.abs(r0 - r1) + 0.01) return circle(r0 >= r1 ? p0 : p1, Math.max(r0, r1));
  const a = Math.atan2(dy, dx);
  const phi = Math.acos((r0 - r1) / dist);
  const pt = (c: V, r: number, ang: number) => `${f(c.x + r * Math.cos(ang))} ${f(c.y + r * Math.sin(ang))}`;
  const farLarge = phi > Math.PI / 2 ? 1 : 0;
  return (
    `M ${pt(p0, r0, a + phi)} L ${pt(p1, r1, a + phi)} ` +
    `A ${f(r1)} ${f(r1)} 0 ${farLarge} 0 ${pt(p1, r1, a - phi)} L ${pt(p0, r0, a - phi)} ` +
    `A ${f(r0)} ${f(r0)} 0 ${1 - farLarge} 0 ${pt(p0, r0, a + phi)} Z`
  );
}
