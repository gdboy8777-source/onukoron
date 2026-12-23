import type { ReactNode } from "react";
import type { PropName } from "./types";
import { light } from "../scene/draw";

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

/** The little robot vacuum. Origin = the middle of its underside on the floor; about 105 px wide (a 34 cm disc). The two lights are its "eyes". */
const Robot = ({ t = 0, sweater = false }: { t?: number; sweater?: boolean }) => {
  const SHELL = "#e9e6e0";
  const blink = Math.sin(t * 0.07) > 0.985 ? 0.2 : 1;
  const WOOL = "#d9a441", WOOL2 = "#b4452f";
  return (
    <g>
      <defs>
        <radialGradient id="robotEye"><stop offset="0" stopColor="#d9ffff" /><stop offset="0.35" stopColor="#6fe8ff" stopOpacity={0.9} /><stop offset="1" stopColor="#6fe8ff" stopOpacity={0} /></radialGradient>
      </defs>
      <ellipse cx={0} cy={2} rx={62} ry={9} fill="#120a1c" opacity={0.35} />
      {/* wheels and bumper at the bottom */}
      <path d="M -54 -16 Q -54 -4 0 -3 Q 54 -4 54 -16 Z" {...ink("#4a4a55", 3)} />
      {sweater ? (
        <g>
          {/* knitted sweater: body, ribbed hem, two little sleeves, a neck opening with the face looking out */}
          <path d="M -54 -34 L -54 -14 Q 0 0 54 -14 L 54 -34 Z" {...ink(WOOL, 3)} />
          {[-40, -26, -12, 2, 16, 30, 44].map((x) => <path key={x} d={`M ${x} -32 q 5 8 0 16`} fill="none" stroke={WOOL2} strokeWidth={4} opacity={0.85} />)}
          <path d="M -54 -16 Q 0 -1 54 -16 L 54 -10 Q 0 5 -54 -10 Z" {...ink("#8f6a1c", 2.5)} />
          {[-46, -34, -22, -10, 2, 14, 26, 38].map((x) => <line key={x} x1={x} y1={-13 + Math.abs(x) * 0.004} x2={x} y2={-6 + Math.abs(x) * 0.004} stroke="#5f430f" strokeWidth={1.8} opacity={0.6} />)}
          <g transform="translate(-62 -26) rotate(18)"><rect x={-14} y={-8} width={26} height={16} rx={7} {...ink(WOOL, 3)} /><rect x={-17} y={-9} width={7} height={18} rx={3} {...ink("#8f6a1c", 2.5)} /></g>
          <g transform="translate(62 -26) rotate(-18)"><rect x={-12} y={-8} width={26} height={16} rx={7} {...ink(WOOL, 3)} /><rect x={10} y={-9} width={7} height={18} rx={3} {...ink("#8f6a1c", 2.5)} /></g>
          <ellipse cx={0} cy={-36} rx={56} ry={19} {...ink(WOOL, 3)} />
          {[-36, -18, 0, 18, 36].map((x) => <path key={x} d={`M ${x - 6} -46 l 6 8 l 6 -8`} fill="none" stroke={WOOL2} strokeWidth={4} opacity={0.9} />)}
          <ellipse cx={0} cy={-38} rx={32} ry={10.5} {...ink("#2f2f3a", 3)} />
          <ellipse cx={0} cy={-38} rx={36} ry={13} fill="none" stroke="#8f6a1c" strokeWidth={5} opacity={0.9} strokeDasharray="4 3" />
        </g>
      ) : (
        <g>
          <path d="M -54 -34 L -54 -14 Q 0 0 54 -14 L 54 -34 Z" {...ink(SHELL, 3)} />
          <path d="M -50 -18 Q 0 -4 50 -18" fill="none" stroke="#b9b4aa" strokeWidth={2.5} />
          <ellipse cx={0} cy={-34} rx={54} ry={19} {...ink(SHELL, 3)} />
          <ellipse cx={0} cy={-36} rx={32} ry={10.5} {...ink("#2f2f3a", 3)} />
        </g>
      )}
      {/* lidar bump on top and the button */}
      <rect x={-9} y={-56} width={18} height={14} rx={4} {...ink("#4a4a55", 2.5)} />
      <circle cx={0} cy={-49} r={2.4} fill="#9ff0ff" opacity={0.9} />
      {/* the two lights: the eyes */}
      {[-13, 13].map((x) => (
        <g key={x} opacity={blink}>
          <ellipse cx={x} cy={-36} rx={20} ry={13} fill="url(#robotEye)" style={{ mixBlendMode: "screen" }} />
          <ellipse cx={x} cy={-36} rx={5.5} ry={4.5} fill="#eaffff" stroke="#3ec9e6" strokeWidth={1.5} />
        </g>
      ))}
    </g>
  );
};

/** A fluffy house slipper, lying on its side on the floor. Origin = middle of the sole on the floor. About 150 px long. */
const Slipper = ({ up = false }: { up?: boolean }) => {
  const FUR = "#d9a3c0", IN = "#f1d7e4", SOLE = "#8a5b78";
  const shape = (
    <g>
      <path d="M -72 -4 Q -76 -34 -50 -40 L -14 -40 Q 22 -66 62 -40 Q 80 -24 70 -4 Q 0 6 -72 -4 Z" {...ink(FUR, 3.5)} />
      <path d="M -72 -4 Q 0 6 70 -4 L 70 2 Q 0 12 -72 2 Z" {...ink(SOLE, 3)} />
      <path d="M -50 -40 Q -34 -56 -14 -40 Q -30 -30 -50 -40 Z" {...ink(IN, 3)} />
      {[[-8, -46], [14, -52], [34, -48], [52, -38], [28, -36], [8, -38]].map(([x, y], i) => <path key={i} d={`M ${x - 7} ${y + 7} q 5 -12 14 0`} fill="none" stroke={light(FUR, 0.5)} strokeWidth={3} strokeLinecap="round" />)}
    </g>
  );
  // Held like a sword: the heel in the fist, the toe pointing up. Origin = the fist.
  return up ? <g transform="translate(0 6) rotate(-90) translate(70 -4)">{shape}</g> : shape;
};

/** A phone held in the hand: screen light on the face. Origin = the middle of the palm; the phone stands up. */
const Phone = () => (
  <g>
    <ellipse cx={0} cy={-34} rx={60} ry={44} fill="#9fd4ff" opacity={0.18} style={{ mixBlendMode: "screen" }} />
    <rect x={-15} y={-58} width={30} height={60} rx={6} {...ink("#2c3140", 3)} />
    <rect x={-11} y={-53} width={22} height={48} rx={3} fill="#bfe6ff" />
    <rect x={-8} y={-48} width={16} height={3} rx={1.5} fill="#ffffff" opacity={0.85} />
    <rect x={-8} y={-42} width={11} height={3} rx={1.5} fill="#6aa8d8" opacity={0.8} />
  </g>
);

/** A cosy armchair with a tartan blanket. Origin = the middle of the floor under it. Seat height = 120 px above the floor, 270 px wide. */
const Armchair = () => {
  const RED = "#8c3b3b", REDD = "#6a2a2e";
  return (
    <g>
      <ellipse cx={0} cy={4} rx={160} ry={16} fill="#120a1c" opacity={0.35} />
      <rect x={-118} y={-30} width={14} height={30} rx={4} {...ink("#4a3022", 3)} />
      <rect x={104} y={-30} width={14} height={30} rx={4} {...ink("#4a3022", 3)} />
      <path d="M -108 -100 Q -112 -290 -70 -296 L 70 -296 Q 112 -290 108 -100 Z" {...ink(RED, 3.5)} />
      <path d="M -86 -128 Q -88 -268 -58 -274 L 58 -274 Q 88 -268 86 -128 Z" fill={REDD} opacity={0.5} />
      <path d="M -135 -50 Q -140 -150 -112 -158 Q -90 -160 -92 -130 L -92 -40 Z" {...ink(RED, 3.5)} />
      <path d="M 135 -50 Q 140 -150 112 -158 Q 90 -160 92 -130 L 92 -40 Z" {...ink(RED, 3.5)} />
      <path d="M -100 -100 H 100 Q 108 -120 96 -126 H -96 Q -108 -120 -100 -100 Z M -102 -98 V -34 Q 0 -22 102 -34 V -98 Z" {...ink("#a14b45", 3.5)} />
      <g clipPath="url(#armchairBlanket)">
        <defs><clipPath id="armchairBlanket"><path d="M -70 -128 L 96 -120 L 112 -52 L -88 -46 Z" /></clipPath></defs>
        <path d="M -70 -128 L 96 -120 L 112 -52 L -88 -46 Z" fill="#c9a24a" stroke="#6b5420" strokeWidth={3} />
        {[0, 1, 2, 3, 4, 5].map((i) => <line key={`a${i}`} x1={-70 + i * 30} y1={-130} x2={-88 + i * 34} y2={-44} stroke="#7a3a2e" strokeWidth={7} opacity={0.65} />)}
        {[0, 1, 2, 3].map((i) => <line key={`b${i}`} x1={-90} y1={-118 + i * 22} x2={116} y2={-114 + i * 22} stroke="#7a3a2e" strokeWidth={7} opacity={0.65} />)}
      </g>
    </g>
  );
};

/** Leaves close to the lens: dark, large, soft. Origin = the base; they reach up and to the right. Put them in `foreground` with a blur. */
const Leaves = () => (
  <g>
    {[[-60, -300, -28], [0, -380, -6], [60, -320, 16], [-110, -220, -50], [110, -240, 42]].map(([x, h, r], i) => (
      <g key={i} transform={`rotate(${r})`}>
        <path d={`M 0 0 Q ${x - 60} ${h * 0.5} ${x} ${h} Q ${x + 70} ${h * 0.45} 0 0 Z`} fill={i % 2 ? "#17331f" : "#1f4228"} stroke="#0e2014" strokeWidth={3} />
        <path d={`M 0 0 Q ${x - 4} ${h * 0.5} ${x} ${h}`} fill="none" stroke="#3f7a4a" strokeWidth={4} opacity={0.5} />
      </g>
    ))}
  </g>
);

/** What the film can draw. Origin: base of the object when placed on a set, the middle of the palm when held. `t` = scene frame, for things that blink. */
export const PROPS: Record<PropName, (t?: number) => ReactNode> = {
  cake: () => <CakeSlice />,
  plate: () => <Plate rx={86} crumbs />,
  key: () => <Key />,
  robot: (t = 0) => <Robot t={t} />,
  robotSweater: (t = 0) => <Robot t={t} sweater />,
  slipper: () => <Slipper />,
  slipperUp: () => <Slipper up />,
  phone: () => <Phone />,
  leaves: () => <Leaves />,
  armchair: () => <Armchair />,
};
