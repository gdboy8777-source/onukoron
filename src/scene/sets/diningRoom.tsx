import { dark, ink, light, mix, times } from "../draw";
import { Glow } from "../light";
import type { SetBuilder } from "./types";

/**
 * A dining room with warm light, a table laid for three (in front of the people, so they stand behind it),
 * three chairs, a sideboard, a window onto the dark garden, and one pendant lamp as the clear light source.
 * Scale: 1 m = 305 px. `state.window` = 1 shows the room as seen from outside THROUGH a window pane:
 * a heavy frame, sheer curtains at the edges and a faint reflection lie over the picture.
 */
const WALL = "#c98f57";
const WOOD = "#8a4f2c";

export const diningRoom: SetBuilder = ({ uid, state }) => {
  const g = (k: string) => `${uid}${k}`;
  const url = (k: string) => `url(#${g(k)})`;
  const through = Math.max(0, Math.min(1, state?.window ?? 0));
  const FLOOR = 905;

  const wall = (
    <g>
      <defs>
        <radialGradient id={g("wall")} cx="0.5" cy="0.22" r="0.8">
          <stop offset="0" stopColor="#f3be82" />
          <stop offset="0.55" stopColor={WALL} />
          <stop offset="1" stopColor="#7c4a2c" />
        </radialGradient>
        <linearGradient id={g("floor")} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#a8683a" /><stop offset="1" stopColor="#6b3d22" /></linearGradient>
        <linearGradient id={g("garden")} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1c2350" /><stop offset="1" stopColor="#2f4a56" /></linearGradient>
      </defs>
      <rect x={-300} y={-200} width={2600} height={FLOOR + 200} fill={url("wall")} />
      {/* wallpaper stripes, very soft */}
      {times(48, (i) => <rect key={i} x={-300 + i * 56} y={-200} width={20} height={620 + 200} fill="#ffe7b8" opacity={0.06} />)}
      {/* wainscot */}
      <rect x={-300} y={640} width={2600} height={FLOOR - 640} fill="#e9d6b4" />
      <rect x={-300} y={632} width={2600} height={16} fill="#f6ead0" stroke="#a88a5c" strokeWidth={3} />
      {times(24, (i) => <rect key={i} x={-260 + i * 112} y={672} width={86} height={190} fill="none" stroke="#b79c70" strokeWidth={3} />)}
      <rect x={-300} y={FLOOR - 24} width={2600} height={24} fill="#f6ead0" stroke="#a88a5c" strokeWidth={3} />
      {/* the window onto the garden, with curtains */}
      <rect x={150} y={190} width={310} height={440} fill={url("garden")} stroke="#f2e6cc" strokeWidth={14} />
      <path d="M 230 600 q 40 -90 80 0 M 330 610 q 30 -120 90 0" stroke="#0f1a20" strokeWidth={26} fill="none" opacity={0.8} />
      <rect x={299} y={190} width={12} height={440} fill="#f2e6cc" />
      <rect x={150} y={400} width={310} height={12} fill="#f2e6cc" />
      <path d="M 120 170 H 280 Q 200 400 150 650 H 100 Z M 490 170 H 330 Q 400 400 450 650 H 500 Z" fill="#b5483a" stroke="#6f2a24" strokeWidth={3} />
      <rect x={110} y={160} width={400} height={18} rx={8} fill="#5c3a22" />
      {/* pictures */}
      <g transform="translate(1180 230)"><rect width={230} height={170} fill="#5c3a22" stroke="#2c1a10" strokeWidth={4} /><rect x={14} y={14} width={202} height={142} fill="#8fb0a0" /><path d="M 14 120 Q 70 70 120 110 T 216 90 V 156 H 14 Z" fill="#46735a" /><circle cx={170} cy={55} r={18} fill="#f4e2a8" /></g>
      <g transform="translate(1470 270)"><rect width={110} height={140} fill="#5c3a22" stroke="#2c1a10" strokeWidth={4} /><rect x={10} y={10} width={90} height={120} fill="#e6d3ae" /><circle cx={55} cy={60} r={22} fill="#b58a62" /><path d="M 20 130 Q 55 80 90 130 Z" fill="#7a5b8c" /></g>
      {/* sideboard with a lamp */}
      <g transform="translate(1520 0)">
        <rect x={0} y={640} width={380} height={265} {...ink(WOOD, 4)} />
        <rect x={16} y={664} width={160} height={200} fill="none" stroke="#5c3118" strokeWidth={4} />
        <rect x={204} y={664} width={160} height={200} fill="none" stroke="#5c3118" strokeWidth={4} />
        <rect x={-10} y={618} width={400} height={26} {...ink("#9a5d34", 4)} />
        <path d="M 70 618 v -60 M 40 560 h 60 l 14 -70 h -88 Z" fill="#f3d9a0" stroke="#7a5a30" strokeWidth={4} />
        <ellipse cx={300} cy={600} rx={36} ry={18} fill="#cfc9bd" stroke="#6f6a60" strokeWidth={3} />
        <path d="M 290 584 q 10 -70 20 0 Z" fill="#6aa06a" />
      </g>
    </g>
  );
  const floor = (
    <g>
      <rect x={-300} y={FLOOR} width={2600} height={400} fill={url("floor")} />
      {times(30, (i) => { const x = -700 + i * 150; return <line key={i} x1={x + 0.15 * (x - 960) * 0 + (x - 960) * 0.0} y1={FLOOR} x2={x + (x - 960) * 0.55} y2={1180} stroke="#4a2a16" strokeWidth={3} opacity={0.6} />; })}
      {[0.2, 0.5].map((v) => <line key={v} x1={-300} x2={2300} y1={FLOOR + v * 275} y2={FLOOR + v * 275} stroke="#4a2a16" strokeWidth={2} opacity={0.3} />)}
      <path d="M 380 960 H 1540 L 1700 1130 H 220 Z" fill="#7c3b36" stroke="#4a1d1c" strokeWidth={4} opacity={0.9} />
      <path d="M 430 975 H 1490 L 1620 1110 H 300 Z" fill="none" stroke="#e3b57a" strokeWidth={4} opacity={0.6} />
    </g>
  );
  const chair = (x: number) => (
    <g transform={`translate(${x} 0)`}>
      <rect x={-6} y={540} width={14} height={365} {...ink(WOOD, 3)} />
      <rect x={118} y={540} width={14} height={365} {...ink(WOOD, 3)} />
      <rect x={-12} y={560} width={150} height={20} {...ink(mix(WOOD, "#d9a24a", 0.2), 3)} />
      <rect x={-8} y={620} width={146} height={16} {...ink(mix(WOOD, "#d9a24a", 0.2), 3)} />
      <rect x={-12} y={720} width={150} height={34} {...ink("#6e3a22", 3)} />
      <rect x={4} y={754} width={10} height={150} {...ink(WOOD, 3)} />
      <rect x={110} y={754} width={10} height={150} {...ink(WOOD, 3)} />
    </g>
  );
  const stage = <g>{wall}{floor}{[620, 890, 1160].map(chair)}</g>;

  // ---------- the table in front of the people ----------
  const place = (x: number, who: number) => (
    <g key={x}>
      <ellipse cx={x} cy={800} rx={78} ry={16} fill="#fbf4e4" stroke="#8a7f6a" strokeWidth={3} />
      <ellipse cx={x} cy={800} rx={50} ry={9} fill="none" stroke="#7ea6dc" strokeWidth={4} opacity={0.9} />
      <path d={`M ${x - 104} 788 v 28 M ${x - 98} 788 v 28 M ${x - 92} 788 v 28`} stroke="#c9ced6" strokeWidth={3} />
      <path d={`M ${x + 96} 786 v 32`} stroke="#c9ced6" strokeWidth={5} />
      <path d={`M ${x + 120} 770 h 24 l -4 40 h -16 Z`} fill="#dbe9f4" stroke="#7a8b9a" strokeWidth={2.5} opacity={0.9} />
      {who === 1 && <path d={`M ${x - 30} 780 q 30 -34 60 0 Z`} fill="#e8a04a" stroke="#8a5a20" strokeWidth={2} />}
    </g>
  );
  const table = (
    <g>
      <path d="M 700 752 H 1220 L 1300 848 H 620 Z" fill="#f4ead6" stroke="#8a7f6a" strokeWidth={3} />
      <path d="M 560 760 H 1360 L 1440 860 H 480 Z" fill="#f7efdd" stroke="#8a7f6a" strokeWidth={4} />
      <path d="M 480 860 H 1440 V 1180 H 480 Z" fill="#e3d6bc" stroke="#8a7f6a" strokeWidth={4} />
      {times(8, (i) => <path key={i} d={`M ${520 + i * 120} 862 q 20 70 0 300`} stroke="#c2b390" strokeWidth={3} fill="none" opacity={0.6} />)}
      <path d="M 920 756 H 1000 L 1040 856 H 880 Z" fill="#b5483a" opacity={0.75} />
      {[760, 960, 1160].map((x, i) => place(x, i))}
      <g><rect x={940} y={730} width={40} height={30} rx={4} fill="#f2e9d6" stroke="#8a7f6a" strokeWidth={3} /><path d="M 950 730 q 10 -60 20 0 Z M 955 734 q -10 -40 -26 -20 M 975 734 q 10 -40 26 -20" fill="#d9884a" stroke="#7a3d1c" strokeWidth={3} /></g>
    </g>
  );

  // ---------- light: one warm pendant lamp over the table ----------
  const lights = (
    <g>
      <line x1={960} x2={960} y1={-200} y2={150} stroke="#2a1d14" strokeWidth={5} />
      <path d="M 880 232 Q 960 108 1040 232 Z" fill="#f3b04e" stroke="#6a4020" strokeWidth={4} />
      <ellipse cx={960} cy={232} rx={80} ry={10} fill="#fff0c0" />
      <Glow uid={uid} k="pend" x={960} y={330} rx={760} ry={520} color="#ffc070" opacity={0.5} />
      <Glow uid={uid} k="bulb" x={960} y={236} rx={150} ry={90} color="#fff4d0" opacity={0.9} />
      <Glow uid={uid} k="table" x={960} y={800} rx={540} ry={90} color="#ffd48a" opacity={0.4} />
      <Glow uid={uid} k="side" x={1610} y={520} rx={200} ry={170} color="#ffd48a" opacity={0.35} />
    </g>
  );

  // ---------- seen from outside, through a window pane ----------
  const frame = through > 0.01 ? (
    <g opacity={through}>
      <defs>
        <linearGradient id={g("refl")} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#c9d6ff" stopOpacity={0.22} /><stop offset="0.5" stopColor="#c9d6ff" stopOpacity={0} /></linearGradient>
        <radialGradient id={g("pane")} cx="0.5" cy="0.5" r="0.7"><stop offset="0.6" stopColor="#0b1030" stopOpacity={0} /><stop offset="1" stopColor="#0b1030" stopOpacity={0.65} /></radialGradient>
      </defs>
      <rect x={250} y={60} width={1420} height={960} fill={url("pane")} />
      <path d="M 250 60 H 760 L 420 1020 H 250 Z" fill={url("refl")} />
      <path d="M 250 60 H 1670 V 1020 H 250 Z M 330 140 V 940 H 1590 V 140 Z" fill="#202338" fillRule="evenodd" />
      <path d="M 330 140 H 1590 V 940 H 330 Z" fill="none" stroke="#e7e2d6" strokeWidth={10} />
      <path d="M 326 940 H 1594 L 1640 1000 H 280 Z" fill="#cfcabd" stroke="#7a766c" strokeWidth={3} />
      <path d="M 340 150 q 70 300 20 780 h 60 q 30 -420 -30 -780 Z M 1580 150 q -70 300 -20 780 h -60 q -30 -420 30 -780 Z" fill="#fff0d0" opacity={0.2} />
    </g>
  ) : null;

  return {
    far: [],
    wall: [],
    stage,
    foreground: [{ p: 1, node: <g>{table}{frame}</g> }],
    lights,
  };
};
void light; void dark;
