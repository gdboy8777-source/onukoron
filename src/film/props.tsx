import type { ReactNode } from "react";
import type { PropName } from "./types";

// Our own cake and plate. Outline 3-4 px, always a darker tone of the fill, never black.
const parse = (hex: string) => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const darker = (hex: string, t = 0.42) => "#" + parse(hex).map((v, i) => Math.round(v + ([42, 24, 32][i] - v) * t).toString(16).padStart(2, "0")).join("");
const ink = (fill: string, sw = 3) => ({ fill, stroke: darker(fill), strokeWidth: sw, strokeLinejoin: "round" as const, strokeLinecap: "round" as const });

const SPONGE = "#eab870";
const CREAM = "#fff0dc";
const FROSTING = "#ef86a4";
const CHERRY = "#c42a3c";
const CHINA = "#f8f2e8";
const RIM = "#7ea6dc";

/** A round plate seen from slightly above. Origin = middle of the underside. */
const Plate = ({ rx, children, crumbs = false }: { rx: number; children?: ReactNode; crumbs?: boolean }) => {
  const ry = rx * 0.2;
  return (
    <g>
      <ellipse cx={0} cy={-6} rx={rx * 0.62} ry={ry * 0.6} {...ink("#d9d0c2", 3)} />
      <ellipse cx={0} cy={-12} rx={rx} ry={ry} {...ink(CHINA, 4)} />
      <ellipse cx={0} cy={-12} rx={rx * 0.9} ry={ry * 0.82} fill="none" stroke={RIM} strokeWidth={4} opacity={0.9} />
      <ellipse cx={0} cy={-11} rx={rx * 0.62} ry={ry * 0.5} fill="#ebe3d3" />
      {crumbs && (
        <g>
          <path d={`M ${-rx * 0.35} -12 q ${rx * 0.12} -${ry * 0.3} ${rx * 0.3} 0 q ${rx * 0.1} ${ry * 0.2} ${rx * 0.28} 0`} fill="none" stroke={FROSTING} strokeWidth={5} opacity={0.75} />
          {[[-0.45, -0.05], [-0.1, 0.18], [0.2, -0.12], [0.42, 0.06], [0.05, -0.2]].map(([a, b], i) => (
            <circle key={i} cx={a * rx} cy={-12 + b * ry} r={rx * 0.028} fill={SPONGE} stroke={darker(SPONGE)} strokeWidth={1.5} />
          ))}
          <g transform={`translate(${rx * 0.45} -14) rotate(-12)`}>
            <rect x={-rx * 0.2} y={-2} width={rx * 0.4} height={5} rx={2.5} {...ink("#c9ced6", 2)} />
            {[-6, -2, 2, 6].map((x) => <line key={x} x1={rx * 0.2 + 2} y1={x} x2={rx * 0.2 + 10} y2={x} stroke={darker("#c9ced6")} strokeWidth={2} />)}
          </g>
        </g>
      )}
      {children}
    </g>
  );
};

/** One slice of cake on a plate: sponge, cream, strawberry frosting and a cherry. Origin = middle of the underside. */
const CakeSlice = () => {
  const h = 50;
  const P1 = [-74, -66], P2 = [58, -78], P3 = [-6, -24];
  const face = (a: number[], b: number[], fill: string) => `M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${b[0]} ${b[1] + h} L ${a[0]} ${a[1] + h} Z`;
  const layer = (a: number[], b: number[], y0: number, y1: number) =>
    `M ${a[0]} ${a[1] + y0} L ${b[0]} ${b[1] + y0} L ${b[0]} ${b[1] + y1} L ${a[0]} ${a[1] + y1} Z`;
  return (
    <g transform="translate(0 -6)">
      <Plate rx={118} crumbs />
      <g transform="translate(0 -4)">
        <path d={face(P1, P3, SPONGE)} {...ink(SPONGE, 3)} />
        <path d={layer(P1, P3, 17, 29)} fill={CREAM} />
        <path d={face(P3, P2, SPONGE)} {...ink(darker(SPONGE, 0.12), 3)} />
        <path d={layer(P3, P2, 17, 29)} fill={darker(CREAM, 0.08)} />
        <path d={`M ${P1[0]} ${P1[1]} L ${P2[0]} ${P2[1]} L ${P3[0]} ${P3[1]} Z`} {...ink(FROSTING, 3)} />
        <path d={`M ${P1[0] + 10} ${P1[1] + 6} L ${P2[0] - 14} ${P2[1] + 2} L ${P3[0]} ${P3[1] - 10} Z`} fill="#f7a6bb" opacity={0.7} />
        <ellipse cx={-6} cy={-60} rx={13} ry={11} {...ink(CHERRY, 3)} />
        <ellipse cx={-9} cy={-64} rx={4} ry={3} fill="#ffd0d6" opacity={0.8} />
        <path d={`M -6 -70 q 6 -14 16 -16`} fill="none" stroke="#4c7a3a" strokeWidth={3} strokeLinecap="round" />
      </g>
    </g>
  );
};

/** A house key on a ring, hanging from the hand. Origin = the grip (top of the ring). Brass, with a little plastic tag. */
const Key = () => {
  const BRASS = "#d9a93c";
  return (
    <g>
      <ellipse cx={0} cy={14} rx={13} ry={15} fill="none" stroke="#a9adb5" strokeWidth={5} />
      <g transform="translate(0 28)">
        <circle cx={0} cy={14} r={15} {...ink(BRASS, 3)} />
        <circle cx={0} cy={14} r={6} fill="#3a2a30" opacity={0.85} />
        <rect x={-5} y={28} width={10} height={64} rx={3} {...ink(BRASS, 3)} />
        <path d="M 5 58 h 15 v 8 h -15 Z M 5 74 h 11 v 8 h -11 Z" {...ink(BRASS, 3)} />
        <path d="M -2 34 v 54" stroke="#f6dc94" strokeWidth={2.5} opacity={0.8} />
      </g>
      <g transform="translate(-18 18) rotate(-22)">
        <rect x={-10} y={0} width={20} height={34} rx={6} {...ink("#4f7fc2", 3)} />
        <circle cx={0} cy={7} r={3} fill="#1d2d4f" />
      </g>
    </g>
  );
};

/** What the film can draw. Origin: base of the object when placed on a set, the middle of the palm when held. */
export const PROPS: Record<PropName, () => ReactNode> = {
  cake: () => <CakeSlice />,
  plate: () => <Plate rx={86} crumbs />,
  key: () => <Key />,
};
