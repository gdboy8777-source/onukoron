import { mix } from "../draw";

/**
 * A door leaf that swings open towards the viewer, hinged on the right (x1). `open` 0..1.
 * Closed: a flat door with two raised panels. Open: the leaf is a quad whose free edge moves left; the panels sit INSIDE
 * the quad at fixed fractions, so their lines always follow the leaf (they were broken before round 5).
 * `top` = y of the top of the door, `floor` = y of the floor at the door.
 */
export const DoorLeaf = ({ x0, x1, top, floor, open, color = "#d8d6d2", edge = "#6e6c76", line = "#9a98a2", knob = "#c9a24a", glass = false }: {
  x0: number; x1: number; top: number; floor: number; open: number; color?: string; edge?: string; line?: string; knob?: string; glass?: boolean;
}) => {
  const w = x1 - x0;
  if (open <= 0.02) {
    return (
      <g>
        <rect x={x0} y={top} width={w} height={floor - top} fill={color} stroke={edge} strokeWidth={4} />
        {glass && <rect x={x0 + w * 0.22} y={top + 36} width={w * 0.56} height={(floor - top) * 0.3} rx={6} fill="#ffd488" stroke={line} strokeWidth={4} />}
        {!glass && <rect x={x0 + 26} y={top + 30} width={w - 52} height={(floor - top) * 0.36} fill="none" stroke={line} strokeWidth={4} />}
        <rect x={x0 + 26} y={top + (floor - top) * 0.5} width={w - 52} height={(floor - top) * 0.4} fill="none" stroke={line} strokeWidth={4} />
        <circle cx={x0 + 30} cy={top + (floor - top) * 0.56} r={10} fill={knob} stroke="#6b5420" strokeWidth={2} />
        <rect x={x0 + 20} y={top + (floor - top) * 0.5} width={24} height={8} fill="#8d7330" />
      </g>
    );
  }
  const theta = (Math.min(1, open) * 76 * Math.PI) / 180;
  const free = x1 - w * Math.cos(theta);
  const grow = Math.sin(theta);
  const topFree = top - 70 * grow;
  const botFree = floor + 55 * grow;
  // a point on the leaf: u 0 = hinge .. 1 = free edge, v 0 = top .. 1 = bottom
  const at = (u: number, v: number): [number, number] => {
    const x = x1 + (free - x1) * u;
    const yTop = top + (topFree - top) * u;
    const yBot = floor + (botFree - floor) * u;
    return [x, yTop + (yBot - yTop) * v];
  };
  const quad = (u0: number, v0: number, u1: number, v1: number) => [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)].map((p) => p.join(",")).join(" ");
  const shade = mix(color, "#7f7d88", open * 0.35);
  const [kx, ky] = at(0.9, 0.55);
  return (
    <g>
      <polygon points={quad(0, 0, 1, 1)} fill={shade} stroke={edge} strokeWidth={4} strokeLinejoin="round" />
      <polygon points={quad(0.12, 0.07, 0.88, glass ? 0.4 : 0.44)} fill={glass ? "#ffd488" : "none"} stroke={line} strokeWidth={3} strokeLinejoin="round" />
      <polygon points={quad(0.12, 0.54, 0.88, 0.93)} fill="none" stroke={line} strokeWidth={3} strokeLinejoin="round" />
      <circle cx={kx} cy={ky} r={9} fill={knob} stroke="#6b5420" strokeWidth={2} />
    </g>
  );
};
export const doorFreeEdge = (x0: number, x1: number, open: number) => x1 - (x1 - x0) * Math.cos((Math.min(1, open) * 76 * Math.PI) / 180);
