import { Phone as HandPhone } from "../character";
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

/** A phone for the hand: it turns with the hand. Origin = the grip. */
const Phone = () => <g transform="scale(0.72)"><HandPhone /></g>;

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


/** A white diner cup on a saucer with coffee and steam. Origin = the middle of the saucer's underside; 84 px wide. `t` = frame (the steam curls). */
const Cup = ({ t = 0 }: { t?: number }) => {
  const steam = [-10, 6, 18].map((x, i) => {
    const a = Math.sin((t + i * 23) * 0.06) * 5;
    const rise = ((t * 0.5 + i * 17) % 40);
    return <path key={i} d={`M ${x} -34 q ${a - 8} -14 ${a} -28 q ${a + 8} -14 ${a - 2} -28`} transform={`translate(0 ${-rise * 0.3})`} fill="none" stroke="#f4f1ea" strokeWidth={4} strokeLinecap="round" opacity={0.5 - rise * 0.008} />;
  });
  return (
    <g>
      <ellipse cx={0} cy={1} rx={46} ry={7} fill="#120a1c" opacity={0.3} />
      <ellipse cx={0} cy={-5} rx={42} ry={8} {...ink("#f7f1e0", 2.5)} />
      <path d="M -24 -34 h 48 v 14 q 0 20 -24 20 q -24 0 -24 -20 Z" {...ink("#f7f1e0", 3)} />
      <path d="M 24 -28 q 18 0 16 12 q -2 11 -18 9" fill="none" stroke={darker("#f7f1e0")} strokeWidth={4} strokeLinecap="round" />
      <ellipse cx={0} cy={-34} rx={24} ry={5} fill="#3a2418" stroke={darker("#f7f1e0")} strokeWidth={2} />
      <path d="M -16 -26 q 3 12 11 15" stroke="#fff" strokeWidth={3} opacity={0.7} fill="none" strokeLinecap="round" />
      {steam}
    </g>
  );
};

/** A brown hard suitcase, hanging from the hand by its handle. Origin = the grip (top of the handle). About 150 x 105 px. */
const Suitcase = () => {
  const BODY = "#9b5a3a";
  return (
    <g transform="scale(0.72)">
      <path d="M -22 6 q 0 -22 22 -22 q 22 0 22 22" fill="none" stroke="#3a2a22" strokeWidth={6} strokeLinecap="round" />
      <rect x={-75} y={6} width={150} height={104} rx={12} {...ink(BODY, 4)} />
      <rect x={-75} y={46} width={150} height={7} fill={darker(BODY, 0.35)} opacity={0.6} />
      <path d="M -62 12 H 62" stroke="#c98a64" strokeWidth={3} opacity={0.7} />
      {[-58, 58].map((x) => <rect key={x} x={x - 6} y={6} width={12} height={104} fill={darker(BODY, 0.25)} opacity={0.55} />)}
      {[[-75, 6], [75, 6], [-75, 110], [75, 110]].map(([x, y], i) => <circle key={i} cx={x + (x < 0 ? 9 : -9)} cy={y + (y < 50 ? 9 : -9)} r={5} {...ink("#c9b25a", 2)} />)}
      <rect x={-30} y={44} width={22} height={14} rx={3} {...ink("#d8c46a", 2.5)} />
      <rect x={8} y={44} width={22} height={14} rx={3} {...ink("#d8c46a", 2.5)} />
      <g transform="translate(34 74) rotate(-8)"><rect x={-17} y={-13} width={34} height={26} rx={4} {...ink("#f1e6c8", 2)} /><path d="M -9 4 q 5 -14 10 -2 q 4 -8 8 -2" fill="none" stroke="#b4452f" strokeWidth={3} strokeLinecap="round" /></g>
      <g transform="translate(-40 82) rotate(6)"><rect x={-14} y={-10} width={28} height={20} rx={4} {...ink("#6fa8c8", 2)} /><circle cx={0} cy={0} r={5} fill="#f4f1ea" /></g>
    </g>
  );
};

/** Old water pipes on a wall, with joints and a drip. They shake a little (`t` = frame) so that they seem to clank. Origin = the floor in the middle; 360 px wide, 420 high. */
const Pipes = ({ t = 0 }: { t?: number }) => {
  const PIPE = "#9aa3ab";
  const rattle = (k: number) => Math.sin((t + k * 7) * 1.7) * (Math.sin(t * 0.09) > 0.2 ? 2.2 : 0.3);
  const joint = (x: number, y: number, w = 30) => <rect x={x - w / 2} y={y - 9} width={w} height={18} rx={4} {...ink("#7b848c", 2.5)} />;
  return (
    <g>
      <rect x={-210} y={-440} width={420} height={440} fill="#6d6f78" opacity={0.0} />
      <g transform={`translate(${rattle(1)} ${rattle(2) * 0.5})`}>
        <path d="M -150 0 V -300 Q -150 -340 -110 -340 H 120 Q 150 -340 150 -310 V -150" fill="none" stroke={darker(PIPE, 0.5)} strokeWidth={30} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M -150 0 V -300 Q -150 -340 -110 -340 H 120 Q 150 -340 150 -310 V -150" fill="none" stroke={PIPE} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M -157 -20 V -300" stroke="#e4eaee" strokeWidth={4} opacity={0.7} />
      </g>
      <g transform={`translate(${rattle(3)} ${rattle(4) * 0.5})`}>
        <path d="M -60 -340 V -60 H 60" fill="none" stroke={darker("#b88a5a", 0.4)} strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M -60 -340 V -60 H 60" fill="none" stroke="#b88a5a" strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M -66 -330 V -70" stroke="#f0d2a8" strokeWidth={4} opacity={0.7} />
      </g>
      {joint(-150, -200)}{joint(-60, -200)}{joint(150, -240, 34)}{joint(0, -340, 34)}
      <circle cx={150} cy={-150} r={9} fill="#4a8cc8" stroke="#1f3f66" strokeWidth={3} />
      {/* a drip that falls and falls */}
      {[0, 1].map((i) => { const f = ((t + i * 20) % 40) / 40; return <ellipse key={i} cx={150} cy={-135 + f * 130} rx={4} ry={6} fill="#9fd0f0" opacity={1 - f * 0.8} />; })}
      {/* clank marks */}
      {Math.sin(t * 0.09) > 0.2 && [[-190, -250, -30], [-196, -190, 0], [-190, -130, 30], [190, -320, 30], [198, -270, 0]].map(([x, y, r], i) => <line key={i} x1={x} y1={y} x2={x + (x < 0 ? -26 : 26)} y2={y + r * 0.4} stroke="#f4f1ea" strokeWidth={5} strokeLinecap="round" />)}
    </g>
  );
};

/** A wedge of yellow cheese with holes and a big bite taken out, crumbs and a knife, on a board. Origin = the middle of the board's underside; about 260 px wide. */
const Cheese = () => {
  const Y = "#f2c53d";
  // The slope from the thin end (-80, -18) to the top (70, -78) has a bite: three round dents, each cut inwards.
  const dx = 150 / 161.55, dy = -60 / 161.55;
  const at = (s: number) => `${(-80 + dx * s).toFixed(1)} ${(-18 + dy * s).toFixed(1)}`;
  const WEDGE = `M -80 -18 L 70 -18 L 70 -78 L ${at(120)} A 11 11 0 0 1 ${at(98)} A 11 11 0 0 1 ${at(76)} A 11 11 0 0 1 ${at(54)} Z`;
  return (
    <g>
      <ellipse cx={0} cy={2} rx={130} ry={9} fill="#120a1c" opacity={0.3} />
      <rect x={-124} y={-18} width={248} height={18} rx={6} {...ink("#b07a46", 3)} />
      {/* a torn, empty wrapper: the cheese was here */}
      <path d="M -112 -18 Q -118 -40 -92 -34 Q -84 -52 -62 -38 Q -40 -44 -44 -18 Z" {...ink("#f4e6b8", 3)} />
      <path d="M -100 -30 q 10 -8 18 0 M -84 -24 q 8 -6 16 0" fill="none" stroke="#c9a24a" strokeWidth={3} strokeLinecap="round" />
      <g transform="translate(78 0) scale(0.5)"><path d={WEDGE.replace(/^M -80 -18/, "M -80 -18")} transform="translate(0 0)" {...ink(Y, 5)} /></g>
      {[[-30, -4], [-14, -2], [4, -6], [20, -3], [-6, -9], [90, -4], [60, -2], [34, -5]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={4} ry={3} fill={Y} stroke="#8f6212" strokeWidth={1.5} />)}
      <g transform="translate(-30 -4) rotate(-6)"><rect x={60} y={-14} width={64} height={7} rx={3} {...ink("#d8dde2", 2)} /><rect x={118} y={-18} width={34} height={12} rx={5} {...ink("#6a4a36", 2.5)} /></g>
    </g>
  );
};

/** Rain running down a big window: slanted drops and streaks that slide. Origin = the top left of the window; 1320 x 520 px. */
const RainGlass = ({ t = 0 }: { t?: number }) => {
  const h = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
  return (
    <g stroke="#dcecff" strokeLinecap="round" fill="none">
      {Array.from({ length: 70 }, (_, i) => {
        const x0 = h(i, 1) * 1340 - 10, len = 30 + h(i, 2) * 50, spd = 7 + h(i, 3) * 6;
        const y = (((t * spd + h(i, 4) * 700) % 700) - 90);
        return <path key={i} d={`M ${x0 + y * 0.12} ${y} l ${len * 0.12} ${len}`} strokeWidth={1.5 + h(i, 5) * 2} opacity={0.2 + h(i, 6) * 0.3} />;
      })}
      {Array.from({ length: 16 }, (_, i) => {
        const x = h(i, 7) * 1300, y0 = h(i, 8) * 400, f = ((t * 0.7 + i * 31) % 90) / 90;
        return <g key={`d${i}`}><ellipse cx={x} cy={y0 + f * 90} rx={5} ry={7} fill="#dcecff" opacity={0.45} /><path d={`M ${x} ${y0} V ${y0 + f * 90}`} strokeWidth={2} opacity={0.2} /></g>;
      })}
    </g>
  );
};


/**
 * The bed blanket drawn over a person who lies (or sits) in bed, in the colours of the bedroom's own blanket.
 * Origin = on the mattress top under the pelvis (stage px: x of the pelvis, y = mattress top, 804 in the bedroom).
 * It runs from the feet (x -540, where the bed's own blanket begins) to the chest (x +95) and hangs over the bed's near side. `k` 0 = pulled up to the chest,
 * 1 = slid down to the lap (somebody who sat up). Drawn in front of the person (`front: true`).
 */
const Blanket = ({ k }: { k: number }) => {
  const e = Math.min(1, Math.max(0, k));
  const cx = 95 - 150 * e; // the cuff, towards the head
  const top = -40 + 6 * e;
  const hang = 128;
  const body = `M -540 -22 C -480 -34 -420 -70 -350 -70 S -270 -58 -190 -52 S -70 -44 -10 ${top} S ${cx - 60} ${top - 4} ${cx - 8} ${top - 2} Q ${cx + 22} ${top} ${cx + 22} ${top + 30} V ${hang - 14} Q ${cx - 70} ${hang + 6} ${cx - 150} ${hang - 12} Q -120 ${hang + 8} -230 ${hang - 10} Q -400 ${hang + 8} -540 ${hang - 14} Z`;
  const creases: [number, number][] = [[-470, 66], [-380, 74], [-330, 70], [-230, 84], [-120, 78], [-10, 86], [cx - 90, 72]];
  return (
    <g>
      <path d={body} {...ink("#6e83b0", 4)} />
      {/* the lit top: a hard band */}
      <path d={`M -536 -20 C -480 -32 -420 -68 -350 -68 S -270 -56 -190 -48 S -70 -42 -10 ${top + 2} S ${cx - 60} ${top - 2} ${cx - 8} ${top} Q ${cx + 18} ${top + 2} ${cx + 19} ${top + 26} C ${cx - 40} ${top + 18} -100 8 -190 10 S -400 14 -536 6 Z`} fill="#8ea3cf" />
      {/* the shade at the hem */}
      <path d={`M -538 ${hang - 36} Q -400 ${hang - 20} -230 ${hang - 32} Q -120 ${hang - 22} ${cx - 150} ${hang - 32} Q ${cx - 70} ${hang - 20} ${cx + 21} ${hang - 38} V ${hang - 14} Q ${cx - 70} ${hang + 6} ${cx - 150} ${hang - 12} Q -120 ${hang + 8} -230 ${hang - 10} Q -400 ${hang + 8} -540 ${hang - 14} Z`} fill="#4f6290" />
      {creases.map(([x, y1], i) => (
        <g key={i}>
          <path d={`M ${x} 14 Q ${x + 22} 52 ${x - 8} ${y1 + 14}`} stroke="#43557f" strokeWidth={5} fill="none" strokeLinecap="round" />
          <path d={`M ${x + 9} 20 Q ${x + 32} 52 ${x + 3} ${y1 + 8}`} stroke="#a3b6dc" strokeWidth={3.5} fill="none" strokeLinecap="round" opacity={0.8} />
        </g>
      ))}
      {/* the turned-down sheet at the cuff */}
      <path d={`M ${cx - 26} ${top - 3} Q ${cx + 22} ${top - 2} ${cx + 22} ${top + 32} V ${top + 78} Q ${cx - 2} ${top + 84} ${cx - 26} ${top + 76} Z`} {...ink("#dfe6f4", 3)} />
    </g>
  );
};

/** What the film can draw. Origin: base of the object when placed on a set, the middle of the palm when held. `t` = scene frame, for things that blink. */
export const PROPS: Record<PropName, (t?: number, k?: number) => ReactNode> = {
  blanket: (_t = 0, k = 0) => <Blanket k={k} />,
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
  cup: (t = 0) => <Cup t={t} />,
  suitcase: () => <Suitcase />,
  pipes: (t = 0) => <Pipes t={t} />,
  cheese: () => <Cheese />,
  rainGlass: (t = 0) => <RainGlass t={t} />,
};
