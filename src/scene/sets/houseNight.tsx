import { seeded } from "../../shared";
import { dark, ink, light, mix, times } from "../draw";
import { Beam, Glow } from "../light";
import { DoorLeaf } from "./door";
import type { SetBuilder } from "./types";

/**
 * A North American street in the evening, and one small blue house with a porch.
 * Scale: 1 m = 305 px (a person of scale 0.62 is 1.75 m). Floor line of the house y = 905; people stand at y = 960.
 * Depth in three planes: far (sky, rooftops, trees), mid (road, car, lamp, neighbours, lawn) and the house
 * with its porch. The facade is in the `stage` layer, so it lines up exactly with the light on the ground.
 * The lit window, the open doorway and the door leaf are in `lights`: light sources are not darkened by the night grade.
 * `state.doorOpen` (0..1) swings the door.
 */
const WALL = "#587aa3";
const TRIM = "#e6e3da";
const FLOOR_Y = 905;
const FRONT_Y = 1015;
const VP = { x: 1500, y: 400 };
/** A point on the deck: `u` across (x at the front edge), `v` 0 = at the wall .. 1 = at the front edge. */
const deck = (x: number, v: number): [number, number] => {
  const y = FLOOR_Y + (FRONT_Y - FLOOR_Y) * v;
  const k = (y - VP.y) / (FRONT_Y - VP.y);
  return [VP.x + (x - VP.x) * k, y];
};

const KICK_TOP = 790;
const DOOR = { x0: 1640, x1: 1900, y0: 295 };
const WIN = { x0: 1210, x1: 1480, y0: 250, y1: 640 };

export const houseNight: SetBuilder = ({ frame, mood, uid, state }) => {
  const dayish = mood === "day";
  const open = Math.max(0, Math.min(1, state?.doorOpen ?? 0));
  const g = (k: string) => `${uid}${k}`;
  const url = (k: string) => `url(#${g(k)})`;

  // ---------- far: sky, rooftops, trees ----------
  const far = (
    <g>
      <defs>
        <linearGradient id={g("sky")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={dayish ? "#6fb4e6" : "#1d1d4f"} />
          <stop offset="0.5" stopColor={dayish ? "#b4def2" : "#5b4682"} />
          <stop offset="0.82" stopColor={dayish ? "#f3efd6" : "#d9788a"} />
          <stop offset="1" stopColor={dayish ? "#f3efd6" : "#f0a56a"} />
        </linearGradient>
      </defs>
      <rect x={-1200} y={-700} width={4800} height={1500} fill={url("sky")} />
      {!dayish && times(46, (i) => <circle key={i} cx={-300 + seeded(`hs-x${i}`, 0, 2700)} cy={-60 + seeded(`hs-y${i}`, 0, 360)} r={seeded(`hs-r${i}`, 1, 2.4)} fill="#fff4d8" opacity={seeded(`hs-o${i}`, 0.35, 0.9)} />)}
      {/* distant roofs and trees */}
      {times(14, (i) => {
        const x = -500 + i * 230 + seeded(`hr-x${i}`, -30, 30);
        const w = seeded(`hr-w${i}`, 150, 230);
        const h = seeded(`hr-h${i}`, 70, 130);
        const c = mix("#3a3560", "#1d2040", seeded(`hr-c${i}`, 0, 0.8));
        return (
          <g key={i}>
            <rect x={x} y={560 - h} width={w} height={h + 200} fill={c} />
            <path d={`M ${x - 12} ${560 - h} L ${x + w / 2} ${560 - h - 70} L ${x + w + 12} ${560 - h} Z`} fill={mix(c, "#120f22", 0.25)} />
            {i % 2 === 0 && <rect x={x + w * 0.3} y={560 - h + 28} width={22} height={28} fill="#ffcf7a" opacity={0.9} />}
          </g>
        );
      })}
      {times(9, (i) => {
        const x = -300 + i * 330 + seeded(`ht-x${i}`, -50, 50);
        const r = seeded(`ht-r${i}`, 110, 170);
        return <g key={i} fill="#1a1d3a"><rect x={x - 12} y={470} width={24} height={150} /><circle cx={x} cy={450} r={r} /><circle cx={x - r * 0.6} cy={490} r={r * 0.7} /><circle cx={x + r * 0.6} cy={496} r={r * 0.65} /></g>;
      })}
    </g>
  );

  // ---------- mid: the neighbours across the lawn, road, parked car, street lamp, mailbox ----------
  const neighbour = (x: number, w: number, c: string, windows: number[]) => (
    <g>
      <rect x={x} y={500} width={w} height={290} fill={c} stroke={dark(c, 0.4)} strokeWidth={3} />
      <path d={`M ${x - 20} 504 L ${x + w / 2} 380 L ${x + w + 20} 504 Z`} fill={mix(c, "#1a1830", 0.55)} stroke={dark(c, 0.5)} strokeWidth={3} />
      {times(Math.floor(290 / 24), (r) => <line key={r} x1={x} x2={x + w} y1={512 + r * 24} y2={512 + r * 24} stroke={dark(c, 0.35)} strokeWidth={2} opacity={0.35} />)}
      {windows.map((wx, i) => <g key={i}><rect x={x + wx - 6} y={560} width={62} height={84} fill={TRIM} /><rect x={x + wx} y={566} width={50} height={72} fill="#ffc874" /><line x1={x + wx + 25} x2={x + wx + 25} y1={566} y2={638} stroke={TRIM} strokeWidth={3} /></g>)}
      <rect x={x + w / 2 - 22} y={680} width={44} height={110} fill={mix(c, "#fff4e0", 0.3)} stroke={dark(c, 0.4)} strokeWidth={3} />
    </g>
  );
  const car = (
    <g transform="translate(250 776)">
      <ellipse cx={190} cy={8} rx={210} ry={16} fill="#0c0a18" opacity={0.5} />
      <path d="M 10 -28 C 10 -60 40 -70 80 -72 L 130 -112 C 150 -126 230 -126 262 -108 L 312 -70 C 360 -66 380 -52 380 -28 L 380 -6 L 10 -6 Z" {...ink("#7a2f3c", 3)} />
      <path d="M 140 -108 L 112 -72 L 226 -72 L 226 -112 Z M 238 -112 L 238 -72 L 304 -72 L 262 -104 Z" fill="#2a3552" stroke="#16182b" strokeWidth={3} />
      <rect x={14} y={-40} width={30} height={9} rx={3} fill="#ffb347" opacity={0.7} />
      {[88, 296].map((cx) => <g key={cx}><circle cx={cx} cy={-4} r={34} fill="#14121c" stroke="#0a0910" strokeWidth={3} /><circle cx={cx} cy={-4} r={17} fill="#a9aab6" stroke="#5e5f6e" strokeWidth={3} /></g>)}
      <path d="M 20 -34 L 370 -34" stroke={light("#7a2f3c", 0.25)} strokeWidth={3} opacity={0.5} />
    </g>
  );
  const mid = (
    <g>
      {/* road and curb */}
      <rect x={-1200} y={780} width={4800} height={36} fill="#3e3b52" />
      <rect x={-1200} y={812} width={4800} height={10} fill="#a8a3b2" />
      <rect x={-1200} y={660} width={4800} height={122} fill="#2b2940" />
      {times(14, (i) => <rect key={i} x={-300 + i * 200} y={716} width={90} height={7} fill="#8c86a0" opacity={0.55} />)}
      {neighbour(-380, 330, "#6a6fa0", [60, 220])}
      {neighbour(120, 300, "#8b7a9a", [50, 200])}
      {neighbour(560, 280, "#5d7f8c", [40, 190])}
      {car}
      {/* lawn */}
      <rect x={-1200} y={822} width={2200} height={90} fill="#2c4a40" />
      <path d="M -1200 822 H 1000 V 840 H -1200 Z" fill="#3a5c4c" opacity={0.7} />
      {times(8, (i) => <ellipse key={i} cx={-200 + i * 140} cy={832} rx={70} ry={38} fill="#1d3a33" />)}
    </g>
  );

  // ---------- the house, porch and ground (stage plane) ----------
  const board = 22;
  const ground = (
    <g>
      {/* sidewalk and walkway */}
      <rect x={-1200} y={FLOOR_Y} width={2060} height={400} fill="#8b869a" />
      <rect x={-1200} y={FLOOR_Y} width={2060} height={12} fill="#a39fb0" />
      {times(14, (i) => { const x = -420 + i * 150; return <path key={i} d={`M ${x} ${FLOOR_Y} L ${x - 40 - i * 4 + 24} 1090`} stroke="#5f5a70" strokeWidth={3} opacity={0.6} />; })}
      <path d={`M -1200 990 H 860`} stroke="#5f5a70" strokeWidth={3} opacity={0.4} />
      {/* bushes along the porch, with lighter leaf tops */}
      {[[640, 905, 1], [560, 912, 0.8], [1000, 1040, 0.0]].filter((b) => b[2] > 0).map(([x, y, k], i) => (
        <g key={`bush${i}`} transform={`translate(${x} ${y}) scale(${k})`}>
          <ellipse cx={0} cy={0} rx={110} ry={62} fill="#1d3d2f" stroke="#10241c" strokeWidth={3} />
          <ellipse cx={-40} cy={-30} rx={70} ry={44} fill="#27503a" />
          <ellipse cx={46} cy={-26} rx={64} ry={40} fill="#2d5c42" />
          {[[-60, -44], [-14, -58], [36, -50], [70, -30], [-30, -22]].map(([a, b], n) => <ellipse key={n} cx={a} cy={b} rx={16} ry={9} fill="#4a8a5c" opacity={0.7} />)}
        </g>
      ))}
      {/* steps up to the porch */}
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={690 + i * 50} y={FRONT_Y - 36 * (i + 1) + 40} width={260 - i * 50} height={36} fill={i % 2 ? "#a29cb2" : "#9892aa"} stroke="#4b4660" strokeWidth={3} />
          <rect x={690 + i * 50} y={FRONT_Y - 36 * (i + 1) + 40} width={260 - i * 50} height={10} fill="#bcb6cc" opacity={0.7} />
        </g>
      ))}
    </g>
  );
  const planks = (
    <g>
      <polygon points={[deck(760, 0), deck(2500, 0), deck(2500, 1), deck(760, 1)].map((p) => p.join(",")).join(" ")} fill="#6d5c58" />
      {times(40, (i) => { const [a, b] = [deck(700 + i * 52, 0), deck(700 + i * 52, 1)]; return <line key={i} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#3d322f" strokeWidth={3} opacity={0.75} />; })}
      {[0.22, 0.5].map((v) => { const [a, b] = [deck(760, v), deck(2500, v)]; return <line key={v} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#4a3d39" strokeWidth={2} opacity={0.4} />; })}
      {/* front edge */}
      <rect x={760} y={FRONT_Y} width={1500} height={26} fill="#7e6c66" stroke="#3d322f" strokeWidth={3} />
      <rect x={760} y={FRONT_Y + 26} width={1500} height={80} fill="#3c3340" />
      {times(14, (i) => <line key={i} x1={800 + i * 100} x2={800 + i * 100} y1={FRONT_Y + 26} y2={FRONT_Y + 106} stroke="#2c2530" strokeWidth={4} />)}
    </g>
  );
  const sidingLines = times(Math.ceil((FLOOR_Y - 90) / board), (i) => (
    <g key={i}>
      <line x1={880} x2={2400} y1={100 + i * board} y2={100 + i * board} stroke={dark(WALL, 0.5)} strokeWidth={3} opacity={0.65} />
      <line x1={880} x2={2400} y1={103 + i * board} y2={103 + i * board} stroke={light(WALL, 0.28)} strokeWidth={2} opacity={0.3} />
    </g>
  ));
  const trim = (x: number, y: number, w: number, h: number) => <rect x={x} y={y} width={w} height={h} {...ink(TRIM, 3)} />;
  const house = (
    <g>
      <rect x={880} y={-120} width={1560} height={FLOOR_Y + 120} fill={WALL} />
      {sidingLines}
      <defs>
        <linearGradient id={g("wallShade")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#10142e" stopOpacity={0.55} /><stop offset="0.3" stopColor="#10142e" stopOpacity={0.12} /><stop offset="1" stopColor="#10142e" stopOpacity={0.3} />
        </linearGradient>
        <linearGradient id={g("wallSide")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#10142e" stopOpacity={0.35} /><stop offset="0.25" stopColor="#10142e" stopOpacity={0} /><stop offset="0.8" stopColor="#10142e" stopOpacity={0} /><stop offset="1" stopColor="#10142e" stopOpacity={0.25} />
        </linearGradient>
      </defs>
      <rect x={880} y={-120} width={1560} height={FLOOR_Y + 120} fill={url("wallShade")} />
      <rect x={880} y={-120} width={1560} height={FLOOR_Y + 120} fill={url("wallSide")} />
      {/* corner board, window and door frames, base */}
      {trim(WIN.x0 - 26, WIN.y0 - 26, WIN.x1 - WIN.x0 + 52, 30)}
      {trim(WIN.x0 - 26, WIN.y1 - 4, WIN.x1 - WIN.x0 + 52, 28)}
      {trim(WIN.x0 - 26, WIN.y0, 26, WIN.y1 - WIN.y0)}
      {trim(WIN.x1, WIN.y0, 26, WIN.y1 - WIN.y0)}
      {trim(DOOR.x0 - 28, DOOR.y0 - 30, DOOR.x1 - DOOR.x0 + 56, 32)}
      {trim(DOOR.x0 - 28, DOOR.y0, 28, FLOOR_Y - DOOR.y0)}
      {trim(DOOR.x1, DOOR.y0, 28, FLOOR_Y - DOOR.y0)}
      <rect x={880} y={FLOOR_Y - 34} width={1560} height={34} fill={mix(WALL, "#20243a", 0.35)} stroke={dark(WALL, 0.5)} strokeWidth={3} />
      {/* porch roof: a dark underside above the people, with a beam */}
      <rect x={820} y={-120} width={1700} height={250} fill="#242238" />
      <rect x={820} y={110} width={1700} height={36} {...ink("#e1ded6", 3)} />
      <rect x={820} y={146} width={1700} height={16} fill="#38354a" />
      {/* the column */}
      <rect x={905} y={146} width={46} height={FLOOR_Y - 146} {...ink(TRIM, 3)} />
      <rect x={893} y={146} width={70} height={28} {...ink(TRIM, 3)} />
      <rect x={893} y={FLOOR_Y - 30} width={70} height={30} {...ink(TRIM, 3)} />
      <rect x={908} y={150} width={9} height={FLOOR_Y - 190} fill="#ffffff" opacity={0.18} />
      {/* wind chime and mailbox-like details */}
      <line x1={1040} x2={1040} y1={162} y2={236} stroke="#9a96a8" strokeWidth={3} />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={1026 + i * 9} y={236} width={6} height={50 + (i % 2) * 24} fill="#bcc0cc" stroke="#6a6e7c" strokeWidth={1.5} />)}
      {/* the rocking chair under the window, with a plaid blanket: clear of the door */}
      <g transform="translate(1075 905)">
        <path d="M -70 8 Q 0 34 78 8" stroke="#3a2a22" strokeWidth={9} fill="none" strokeLinecap="round" />
        <path d="M -52 -2 L -60 -150 Q -62 -250 -34 -262 H 20 Q 40 -250 38 -150 L 44 -4" fill="none" stroke="#4a3022" strokeWidth={10} strokeLinejoin="round" />
        {[-40, -18, 4, 24].map((x, i) => <line key={i} x1={x} y1={-240 + Math.abs(x) * 0.1} x2={x + 2} y2={-150} stroke="#4a3022" strokeWidth={6} />)}
        <path d="M -60 -100 L 58 -104 L 66 -90 L -62 -86 Z" {...ink("#6b4630", 3)} />
        <path d="M -52 -98 Q -90 -60 -80 20 L -30 14 Q -36 -40 -20 -90 Z" fill="#a8825e" stroke="#4a3022" strokeWidth={3} />
        {[0, 1, 2, 3].map((i) => <line key={`b${i}`} x1={-76 + i * 12} y1={-60 + i * 4} x2={-56 + i * 10} y2={10} stroke="#6f2f2f" strokeWidth={5} opacity={0.7} />)}
        <path d="M -76 -86 H -26 M -80 -60 H -30 M -82 -34 H -32 M -82 -8 H -34" stroke="#6f2f2f" strokeWidth={5} opacity={0.7} />
        <path d="M -58 -120 Q -10 -150 40 -126 L 44 -80 Q -10 -60 -60 -84 Z" fill="#c9a24a" stroke="#6b5420" strokeWidth={3} opacity={0.95} />
        {[0, 1, 2, 3, 4].map((i) => <path key={`p${i}`} d={`M ${-50 + i * 20} -128 L ${-52 + i * 20} -84`} stroke="#7a3a2e" strokeWidth={6} opacity={0.6} />)}
      </g>
      {/* a big terracotta pot with a trailing plant by the door, and a fern in a teal pot */}
      <g transform="translate(1540 905)">
        <path d="M -52 0 L -64 -150 H 64 L 52 0 Z" {...ink("#b5654a", 3.5)} />
        <rect x={-72} y={-170} width={144} height={30} rx={8} {...ink("#c97558", 3.5)} />
        {[[-80, -230, -44], [-40, -300, -22], [0, -330, -2], [40, -300, 20], [80, -236, 42], [-110, -190, -66], [110, -196, 62], [-20, -250, -12], [30, -260, 14]].map(([x, y, r], i) => (
          <g key={i} transform={`translate(${x * 0.35} -165) rotate(${r})`}>
            <path d={`M 0 0 Q -34 ${(y + 165) * 0.5} 0 ${y + 165} Q 34 ${(y + 165) * 0.5} 0 0 Z`} fill={i % 2 ? "#2f6a3f" : "#3b7a48"} stroke="#173a22" strokeWidth={3} />
            <path d={`M 0 -4 Q 2 ${(y + 165) * 0.5} 0 ${y + 156}`} stroke="#8fc58a" strokeWidth={2.5} fill="none" opacity={0.6} />
          </g>
        ))}
        <path d="M 60 -150 Q 90 -100 76 -40" stroke="#2f6a3f" strokeWidth={6} fill="none" />
        {[[-1, -60], [1, -90], [-1, -110]].map(([d, y], i) => <ellipse key={i} cx={74 + d * 6} cy={y} rx={14} ry={8} fill="#3b7a48" stroke="#173a22" strokeWidth={2} transform={`rotate(${d * 30} ${74 + d * 6} ${y})`} />)}
      </g>
      <g transform="translate(1250 905)">
        <path d="M -40 0 L -46 -70 H 46 L 40 0 Z" {...ink("#3e7f84", 3.5)} />
        {[-70, -48, -26, -4, 18, 40, 62].map((a, i) => (
          <path key={i} d={`M 0 -66 Q ${a * 0.9} ${-130 - (i % 3) * 22} ${a * 1.6} ${-100 - (i % 2) * 40}`} stroke={i % 2 ? "#3b7a48" : "#2f6a3f"} strokeWidth={9} fill="none" strokeLinecap="round" />
        ))}
      </g>
      {/* a short railing on the left end of the porch, in front of the column */}
      <g>
        <rect x={776} y={KICK_TOP} width={18} height={FLOOR_Y - KICK_TOP + 12} {...ink(TRIM, 3)} />
        <rect x={888} y={KICK_TOP} width={18} height={FLOOR_Y - KICK_TOP + 12} {...ink(TRIM, 3)} />
        <rect x={770} y={KICK_TOP - 6} width={142} height={18} rx={5} {...ink(TRIM, 3)} />
        <rect x={776} y={FLOOR_Y - 38} width={130} height={12} {...ink(TRIM, 3)} />
        {times(6, (i) => <rect key={i} x={806 + i * 14} y={KICK_TOP + 12} width={7} height={FLOOR_Y - KICK_TOP - 50} fill="#ece9e0" stroke="#8a877f" strokeWidth={1.5} />)}
      </g>
    </g>
  );
  const stage = (
    <g>
      {ground}
      {house}
      {planks}
      {/* the doormat */}
      <path d={`M ${DOOR.x0 + 10} ${FLOOR_Y + 30} L ${DOOR.x1 - 10} ${FLOOR_Y + 30} L ${DOOR.x1 + 30} ${FLOOR_Y + 70} L ${DOOR.x0 - 30} ${FLOOR_Y + 70} Z`} fill="#6b5236" stroke="#33261a" strokeWidth={3} />
    </g>
  );

  // ---------- lights: warm glass and light that falls on the ground ----------
  const pane = (x0: number, y0: number, x1: number, y1: number) => `M ${x0} ${y0} H ${x1} V ${y1} H ${x0} Z`;
  const winW = (WIN.x1 - WIN.x0) / 2;
  const winH = (WIN.y1 - WIN.y0) / 3;
  const doorW = DOOR.x1 - DOOR.x0;
  const leafFill = mix("#d8d6d2", "#7f7d88", open * 0.35);
  const lights = (
    <g>
      <defs>
        <linearGradient id={g("win")} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffd488" /><stop offset="1" stopColor="#f5b361" /></linearGradient>
        <linearGradient id={g("hall")} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f6c27a" /><stop offset="1" stopColor="#d9863f" /></linearGradient>
        <clipPath id={g("clipDoor")}><rect x={DOOR.x0} y={DOOR.y0} width={doorW} height={FLOOR_Y - DOOR.y0} /></clipPath>
        <linearGradient id={g("spill")} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffc773" stopOpacity={0.85} /><stop offset="1" stopColor="#ffc773" stopOpacity={0.05} /></linearGradient>
      </defs>
      {/* the lit window: warm glass, a curtain, white bars */}
      <g>
        <rect x={WIN.x0} y={WIN.y0} width={WIN.x1 - WIN.x0} height={WIN.y1 - WIN.y0} fill={url("win")} />
        <path d={`M ${WIN.x0} ${WIN.y0 + winH * 1.3} H ${WIN.x1} V ${WIN.y1} H ${WIN.x0} Z`} fill="#fbe7c0" opacity={0.78} />
        <path d={`M ${WIN.x0} ${WIN.y0} H ${WIN.x1} V ${WIN.y0 + 34} Q ${(WIN.x0 + WIN.x1) / 2} ${WIN.y0 + 64} ${WIN.x0} ${WIN.y0 + 34} Z`} fill="#fff0d0" opacity={0.6} />
        <path d={`${pane(WIN.x0, WIN.y0, WIN.x0 + 5, WIN.y1)} ${pane(WIN.x1 - 5, WIN.y0, WIN.x1, WIN.y1)}`} fill={TRIM} />
        <rect x={(WIN.x0 + WIN.x1) / 2 - 6} y={WIN.y0} width={12} height={WIN.y1 - WIN.y0} fill={TRIM} stroke="#9c998f" strokeWidth={2} />
        {[1, 2].map((r) => <rect key={r} x={WIN.x0} y={WIN.y0 + winH * r - 5} width={WIN.x1 - WIN.x0} height={10} fill={TRIM} stroke="#9c998f" strokeWidth={2} />)}
        <rect x={WIN.x0} y={WIN.y0} width={WIN.x1 - WIN.x0} height={WIN.y1 - WIN.y0} fill="none" stroke="#9c998f" strokeWidth={3} />
        <ellipse cx={WIN.x0 + winW} cy={WIN.y0 + 40} rx={winW} ry={50} fill="#fff3d6" opacity={0.18} />
      </g>
      {/* the doorway: a warm hall with stairs, a coat and a picture; then the door leaf */}
      <g clipPath={url("clipDoor")}>
        <rect x={DOOR.x0} y={DOOR.y0} width={doorW} height={FLOOR_Y - DOOR.y0} fill={url("hall")} />
        <rect x={DOOR.x0} y={DOOR.y0 + 250} width={doorW} height={14} fill="#f0cf9a" opacity={0.6} />
        <path d={`M ${DOOR.x0 + 130} ${FLOOR_Y} V ${FLOOR_Y - 180} L ${DOOR.x1} ${FLOOR_Y - 330} V ${FLOOR_Y} Z`} fill="#b86a31" stroke="#7a4220" strokeWidth={3} />
        {times(7, (i) => <path key={i} d={`M ${DOOR.x0 + 130 + i * 19} ${FLOOR_Y - i * 26} H ${DOOR.x1}`} stroke="#7a4220" strokeWidth={3} />)}
        <rect x={DOOR.x0 + 24} y={DOOR.y0 + 100} width={70} height={90} fill="#c98a4c" stroke="#7a4220" strokeWidth={4} />
        <rect x={DOOR.x0 + 32} y={DOOR.y0 + 108} width={54} height={74} fill="#6f8d73" />
        <path d={`M ${DOOR.x0 + 40} ${DOOR.y0 + 250} q 10 -20 20 0 v 120 h -20 Z`} fill="#8a5a3a" stroke="#4a2c1c" strokeWidth={3} />
        <rect x={DOOR.x0} y={FLOOR_Y - 40} width={doorW} height={40} fill="#c98f52" />
      </g>
      <DoorLeaf x0={DOOR.x0} x1={DOOR.x1} top={DOOR.y0} floor={FLOOR_Y} open={open} color={leafFill} />
      {/* the lamp on the wall */}
      <g>
        <rect x={1548} y={296} width={14} height={22} fill="#2c2a34" />
        <path d="M 1542 322 H 1568 L 1574 350 Q 1555 362 1536 350 Z" fill="#ffe6a8" stroke="#3a3040" strokeWidth={3} />
      </g>
      {/* light that falls on the deck: from the window, the lamp and the open door */}
      <Beam uid={uid} k="win" points={[[WIN.x0 + 20, 930], [WIN.x1 - 20, 930], [WIN.x1 + 150, FRONT_Y + 40], [WIN.x0 - 150, FRONT_Y + 40]]} from={[1340, 925]} to={[1340, 1070]} color="#ffbf6a" opacity={0.42} soften={14} />
      <Beam uid={uid} k="door" points={[[DOOR.x0 - 6, 925], [DOOR.x1 + 6, 925], [DOOR.x1 + 200, FRONT_Y + 60], [DOOR.x0 - 260, FRONT_Y + 60]]} from={[1770, 925]} to={[1770, 1075]} color="#ffb85e" opacity={open > 0.05 ? 0.7 * Math.min(1, open * 2) : 0.0} soften={14} />
      <Glow uid={uid} k="sconce" x={1555} y={340} rx={260} ry={220} color="#ffcf80" opacity={0.7} />
      <Glow uid={uid} k="winGlow" x={(WIN.x0 + WIN.x1) / 2} y={450} rx={420} ry={360} color="#ffbf6a" opacity={0.3} />
      {/* the street lamp, on the lawn */}
      <g>
        <rect x={462} y={460} width={14} height={445} fill="#1b1c2c" />
        <path d="M 446 452 H 492 L 484 412 H 454 Z" fill="#ffeab0" stroke="#1b1c2c" strokeWidth={4} />
        <rect x={440} y={402} width={58} height={12} fill="#1b1c2c" />
      </g>
      <Glow uid={uid} k="lamp" x={469} y={430} rx={300} ry={260} color="#ffd48a" opacity={0.55} />
      <Glow uid={uid} k="lampFloor" x={469} y={FLOOR_Y + 40} rx={360} ry={70} color="#ffd48a" opacity={0.3} />
      {/* a police car out of sight on the left: red and blue light that flash on the house */}
      {(state?.police ?? 0) > 0.01 && (() => {
        const k = Math.min(1, state?.police ?? 0);
        const phase = Math.floor(frame / 14) % 2 === 0;
        return (
          <g>
            <Glow uid={uid} k="polR" x={420} y={640} rx={1000} ry={560} color="#ff2a3a" opacity={k * (phase ? 0.7 : 0.06)} />
            <Glow uid={uid} k="polB" x={420} y={640} rx={1000} ry={560} color="#2f62ff" opacity={k * (phase ? 0.06 : 0.7)} />
          </g>
        );
      })()}
      <Glow uid={uid} k="deckLamp" x={1555} y={FLOOR_Y + 70} rx={360} ry={60} color="#ffcf80" opacity={0.4} />
      <Glow uid={uid} k="deckWin" x={1345} y={FLOOR_Y + 90} rx={330} ry={56} color="#ffbf6a" opacity={0.42} />
      <Glow uid={uid} k="doorFloor" x={1770} y={FLOOR_Y + 70} rx={300} ry={60} color="#ffc070" opacity={open > 0.05 ? 0.5 : 0} />
    </g>
  );

  // ---------- foreground: bushes, a few leaves, a pot with marigolds, balusters ----------
  const foreground = [
    {
      p: 1.18,
      node: (
        <g>
          <g transform="translate(-60 1110)">
            <ellipse cx={0} cy={0} rx={260} ry={150} fill="#15251f" />
            <ellipse cx={120} cy={-40} rx={150} ry={110} fill="#1d3228" />
          </g>
          <g transform="translate(2140 1090)">
            {[-60, -20, 20, 60].map((d, i) => <path key={i} d={`M 0 0 q ${d * 2} -${150 + i * 20} ${d * 1.4} -${260 - i * 10} q ${40 + i * 10} 90 ${-d * 0.1} 190 Z`} fill={i % 2 ? "#1d3d2a" : "#14301f"} />)}
          </g>
          {/* low railing seen through the gap in the foreground */}
          <rect x={780} y={1050} width={400} height={14} fill="#c8c5bd" stroke="#6f6c66" strokeWidth={3} />
          {times(14, (i) => <rect key={i} x={786 + i * 29} y={1064} width={9} height={80} fill="#d9d6cd" stroke="#8a877f" strokeWidth={2} />)}
        </g>
      ),
    },
  ];

  return {
    far: [{ p: 0.55, node: far }],
    wall: [{ p: 0.8, node: mid }],
    stage,
    foreground,
    lights,
  };
};
