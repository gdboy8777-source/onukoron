import { FONT, seeded } from "../../shared";
import { Box, FloorShadow, SKY, dark, ink, light, mix, times } from "../draw";
import { Beam, Glow, LIGHT } from "../light";
import { PARALLAX } from "../geometry";
import { Sky } from "../sky";
import type { SetBuilder } from "./types";

// Original palette: lavender, salmon and mint shopfronts on a pale pavement.
const SHOPS = [
  { x0: -320, x1: 560, wall: "#b8a3d9", trim: "#fff4e0", name: "BOOKS", top: 40, sign: 280, awning: ["#c8553d", "#fff4e0"] },
  { x0: 560, x1: 1370, wall: "#f0a58c", trim: "#fff4e0", name: "BAKERY", top: -10, sign: 965, awning: ["#41539a", "#fff4e0"] },
  { x0: 1370, x1: 2260, wall: "#a6d4b4", trim: "#fff4e0", name: "FLOWERS", top: 70, sign: 1640, awning: ["#e2a93b", "#fff4e0"] },
];

export const street: SetBuilder = ({ frame, mood, uid }) => {
  const lv = LIGHT[mood];
  const lit = lv.lamp > 0.2;
  const look = SKY[mood];

  // ---------- far: skyline of rooftops and trees ----------
  const skyline = (
    <g>
      {times(30, (i) => {
        const w = seeded(`roof-w-${i}`, 90, 190);
        const h = seeded(`roof-h-${i}`, 120, 330);
        const x = -900 + i * 120;
        const c = mix(look.hillFar, look.hillNear, seeded(`roof-c-${i}`, 0, 0.7));
        return (
          <g key={i}>
            <rect x={x} y={560 - h} width={w} height={h + 400} fill={c} />
            {i % 3 === 0 ? <path d={`M ${x - 8} ${560 - h} L ${x + w / 2} ${560 - h - 60} L ${x + w + 8} ${560 - h} Z`} fill={mix(c, "#2a1820", 0.12)} /> : <rect x={x + w * 0.7} y={560 - h - 44} width={20} height={44} fill={mix(c, "#2a1820", 0.12)} />}
            {times(Math.floor(h / 70), (r) => <rect key={r} x={x + 18} y={560 - h + 24 + r * 70} width={22} height={30} fill={lit ? "#ffd98a" : light(c, 0.35)} opacity={lit ? 0.9 : 0.6} />)}
          </g>
        );
      })}
    </g>
  );

  // ---------- back wall: three shopfronts ----------
  const shopfront = (s: (typeof SHOPS)[number], k: number) => {
    const w = s.x1 - s.x0;
    const cx = s.sign;
    const winFill = lit ? "#ffd98a" : mix("#9ccbe8", look.mid, mood === "day" ? 0 : 0.5);
    return (
      <g key={k}>
        <rect x={s.x0} y={s.top} width={w} height={760 - s.top} fill={s.wall} stroke={dark(s.wall, 0.4)} strokeWidth={4} />
        {/* siding / brick texture */}
        {times(Math.ceil((760 - s.top) / 40), (r) => <line key={r} x1={s.x0} x2={s.x1} y1={s.top + 20 + r * 40} y2={s.top + 20 + r * 40} stroke={dark(s.wall, 0.3)} strokeWidth={2} opacity={0.22} />)}
        {/* roof edge and chimney */}
        <rect x={s.x0 - 8} y={s.top - 26} width={w + 16} height={30} rx={4} {...ink(s.trim, 4)} />
        <rect x={s.x0 + w * 0.15} y={s.top - 96} width={44} height={74} {...ink(dark(s.wall, 0.15), 3)} />
        <rect x={s.x0 + w * 0.15 - 6} y={s.top - 108} width={56} height={16} {...ink(dark(s.wall, 0.3), 3)} />
        {/* upper windows with shutters */}
        {[0.22, 0.5, 0.78].map((u, i) => {
          const x = s.x0 + w * u;
          return (
            <g key={i}>
              <rect x={x - 56} y={110} width={112} height={150} rx={6} {...ink(s.trim, 4)} />
              <rect x={x - 44} y={122} width={88} height={126} fill={winFill} stroke={dark(s.trim, 0.45)} strokeWidth={3} />
              <line x1={x} x2={x} y1={122} y2={248} stroke={s.trim} strokeWidth={6} /><line x1={x - 44} x2={x + 44} y1={185} y2={185} stroke={s.trim} strokeWidth={6} />
              <rect x={x - 86} y={116} width={26} height={138} rx={4} {...ink(dark(s.wall, 0.2), 3)} />
              <rect x={x + 60} y={116} width={26} height={138} rx={4} {...ink(dark(s.wall, 0.2), 3)} />
              <Box x={x - 66} y={250} w={132} h={16} r={4} fill={s.trim} />
              {k === 1 && i === 1 && <g>{times(5, (f) => <circle key={f} cx={x - 40 + f * 20} cy={244} r={9} fill={["#c8553d", "#e2a93b", "#f4e6c9", "#e0735a", "#8a4f7d"][f]} stroke="#2a1820" strokeOpacity={0.35} strokeWidth={2} />)}</g>}
            </g>
          );
        })}
        {/* cornice and sign board */}
        <rect x={s.x0} y={300} width={w} height={22} fill={s.trim} stroke={dark(s.trim, 0.4)} strokeWidth={3} />
        <rect x={cx - 170} y={338} width={340} height={80} rx={12} {...ink(dark(s.wall, 0.45), 4)} />
        <text x={cx} y={398} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={58} letterSpacing={4} fill="#fff4e0">{s.name}</text>
        {/* awning with stripes */}
        <g>
          {times(Math.round(w / 56), (i) => <path key={i} d={`M ${s.x0 + 30 + i * (w - 60) / Math.round(w / 56)} 440 h ${(w - 60) / Math.round(w / 56)} l 8 70 h ${-(w - 60) / Math.round(w / 56) - 4} Z`} fill={s.awning[i % 2]} stroke={dark(s.awning[0], 0.4)} strokeWidth={3} />)}
          {times(Math.round(w / 56), (i) => { const sw = (w - 60) / Math.round(w / 56); return <path key={`s${i}`} d={`M ${s.x0 + 30 + i * sw} 510 q ${sw / 2} 26 ${sw} 0`} fill={s.awning[i % 2]} stroke={dark(s.awning[0], 0.4)} strokeWidth={3} transform="translate(0 0)" />; })}
        </g>
        {/* shop window and door */}
        <rect x={s.x0 + 70} y={540} width={w * 0.5} height={190} rx={8} {...ink(s.trim, 4)} />
        <rect x={s.x0 + 86} y={556} width={w * 0.5 - 32} height={158} fill={winFill} stroke={dark(s.trim, 0.45)} strokeWidth={3} />
        <path d={`M ${s.x0 + 100} 714 L ${s.x0 + 170} 556 H ${s.x0 + 210} L ${s.x0 + 140} 714 Z`} fill="#fff" opacity={lit ? 0.12 : 0.28} />
        <rect x={s.x1 - 190} y={500} width={120} height={250} rx={8} {...ink(dark(s.wall, 0.35), 4)} />
        <rect x={s.x1 - 170} y={524} width={80} height={110} rx={4} fill={winFill} stroke={dark(s.wall, 0.5)} strokeWidth={3} />
        <circle cx={s.x1 - 94} cy={650} r={7} {...ink("#e2a93b", 2.5)} />
        <rect x={s.x0} y={742} width={w} height={20} fill={dark(s.wall, 0.25)} stroke={dark(s.wall, 0.5)} strokeWidth={3} />
      </g>
    );
  };
  const wall = <g>{SHOPS.map(shopfront)}</g>;

  // ---------- ground ----------
  const rowsY = [762, 790, 826, 870, 922, 984, 1032];
  const ground = (
    <g>
      <rect x={-320} y={756} width={2580} height={290} fill="#ddd2c0" />
      {rowsY.slice(0, -1).map((y, i) => {
        const h = rowsY[i + 1] - y;
        const slab = 110 + i * 40;
        return (
          <g key={i}>
            <line x1={-320} x2={2260} y1={y} y2={y} stroke="#a89a82" strokeWidth={2 + i * 0.3} />
            {times(Math.ceil(2580 / slab) + 1, (j) => <line key={j} x1={-320 + j * slab + (i % 2) * slab / 2} x2={-320 + j * slab + (i % 2) * slab / 2} y1={y} y2={y + h} stroke="#a89a82" strokeWidth={1.6} opacity={0.8} />)}
            {times(10, (j) => <ellipse key={`st${j}`} cx={seeded(`stain-x-${i}-${j}`, -300, 2240)} cy={y + h / 2} rx={seeded(`stain-r-${i}-${j}`, 14, 40)} ry={h * 0.18} fill="#a89a82" opacity={0.18} />)}
          </g>
        );
      })}
      <rect x={-320} y={756} width={2580} height={60} fill="#2a1820" opacity={0.16} />
      {/* kerb and road */}
      <rect x={-320} y={1032} width={2580} height={36} fill="#c4b9a6" stroke="#8a7d68" strokeWidth={3} />
      <rect x={-320} y={1032} width={2580} height={8} fill="#fff4e0" opacity={0.4} />
      <rect x={-320} y={1068} width={2580} height={260} fill="#656879" />
      {times(14, (i) => <rect key={i} x={-300 + i * 190} y={1170} width={110} height={14} rx={4} fill="#f4e6c9" opacity={0.85} />)}
    </g>
  );

  // ---------- tree, lamp post, bench, planters, bike ----------
  const sway = Math.sin(frame / 55) * 5;
  const tree = (
    <g>
      <FloorShadow x={440} y={802} w={240} h={26} opacity={0.22} />
      <path d="M 412 800 Q 424 500 408 240 H 470 Q 454 500 470 800 Z" {...ink("#7a5238", 4)} />
      <rect x={350} y={788} width={180} height={22} rx={6} {...ink("#4a3a40", 3)} />
      {[[-150, 90, 130], [120, 80, 120], [-30, -50, 150], [-190, -60, 110], [170, -40, 115], [20, 190, 100]].map(([dx, dy, r], i) => (
        <circle key={i} cx={440 + +dx + (i % 2 ? sway : -sway) * (1 - i * 0.1)} cy={120 + +dy} r={+r} fill={i % 2 ? "#5f9a52" : "#74ad5e"} stroke={dark("#5f9a52", 0.42)} strokeWidth={4} />
      ))}
      {times(26, (i) => <circle key={`l${i}`} cx={440 + seeded(`leaf-x-${i}`, -230, 230) + sway} cy={120 + seeded(`leaf-y-${i}`, -150, 260)} r={9} fill={light("#74ad5e", 0.35)} opacity={0.6} />)}
    </g>
  );
  const lampPost = (x: number) => (
    <g>
      <FloorShadow x={x} y={806} w={110} h={18} opacity={0.22} />
      <rect x={x - 38} y={770} width={76} height={36} rx={6} {...ink("#3c4a5a", 3)} />
      <rect x={x - 8} y={150} width={16} height={630} {...ink("#4a5a6c", 3)} />
      <path d={`M ${x - 40} 150 L ${x - 28} 60 H ${x + 28} L ${x + 40} 150 Z`} {...ink(lit ? "#ffe19a" : "#e8dcc0", 3)} />
      <path d={`M ${x - 36} 60 H ${x + 36} L ${x} 20 Z`} {...ink("#3c4a5a", 3)} />
      <rect x={x - 34} y={150} width={68} height={12} {...ink("#3c4a5a", 3)} />
    </g>
  );
  const bench = (
    <g>
      <FloorShadow x={1700} y={858} w={420} h={24} opacity={0.22} />
      {[1520, 1860].map((x) => <rect key={x} x={x} y={790} width={14} height={66} {...ink("#3c4a5a", 3)} />)}
      <Box x={1490} y={772} w={400} h={26} r={6} fill="#a46a44" sw={4} shine />
      {times(3, (i) => <Box key={i} x={1496} y={676 + i * 30} w={388} h={22} r={6} fill="#b87a4e" sw={3.5} shine />)}
      {[1510, 1860].map((x) => <rect key={x} x={x} y={676} width={14} height={110} {...ink("#3c4a5a", 3)} />)}
    </g>
  );
  const planter = (x: number, w: number, c: string, k: number) => (
    <g key={k}>
      <Box x={x} y={706} w={w} h={50} r={6} fill="#8c5a3c" sw={4} />
      {times(Math.floor(w / 34), (i) => (
        <g key={i}>
          <circle cx={x + 24 + i * 34} cy={692 - (i % 3) * 8} r={18} fill={mix(c, "#ffffff", (i % 3) * 0.12)} stroke={dark(c, 0.4)} strokeWidth={2.5} />
          <circle cx={x + 24 + i * 34} cy={692 - (i % 3) * 8} r={6} fill="#f6d66b" />
        </g>
      ))}
      <rect x={x} y={730} width={w} height={6} fill="#fff4e0" opacity={0.18} />
    </g>
  );
  const bike = (
    <g transform="translate(800 0)">
      <FloorShadow x={0} y={872} w={260} h={22} opacity={0.2} />
      {[-90, 90].map((x) => <g key={x}><circle cx={x} cy={800} r={66} fill="none" stroke="#2f3340" strokeWidth={9} /><circle cx={x} cy={800} r={58} fill="none" stroke="#8f959f" strokeWidth={2} />{times(8, (i) => <line key={i} x1={x} y1={800} x2={x + Math.cos(i * 0.785) * 58} y2={800 + Math.sin(i * 0.785) * 58} stroke="#8f959f" strokeWidth={1.5} />)}</g>)}
      <path d="M -90 800 L -20 710 H 50 L 90 800 M -20 710 L 0 800 H -90 M 50 710 L 40 680 M 28 680 H 66 M -26 700 L -26 690 H -2" fill="none" stroke="#c8553d" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
  const bin = (
    <g>
      <FloorShadow x={2020} y={812} w={110} h={16} opacity={0.2} />
      <path d="M 1970 660 H 2070 L 2062 810 H 1978 Z" {...ink("#4f7a8f", 4)} />
      <rect x={1964} y={646} width={112} height={20} rx={6} {...ink("#3e6275", 4)} />
      {times(4, (i) => <line key={i} x1={1990 + i * 20} x2={1992 + i * 20} y1={684} y2={796} stroke={dark("#4f7a8f", 0.35)} strokeWidth={3} />)}
    </g>
  );
  const board = (
    <g>
      <FloorShadow x={1010} y={850} w={170} h={18} opacity={0.2} />
      <path d="M 940 850 L 978 700 M 1080 850 L 1042 700" stroke="#7a5238" strokeWidth={10} strokeLinecap="round" />
      <path d="M 962 700 H 1058 L 1082 846 H 938 Z" {...ink("#2f3a3a", 4)} />
      <text x={1010} y={758} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={26} fill="#fff4e0">FRESH</text>
      <text x={1010} y={794} textAnchor="middle" fontFamily={FONT} fontWeight={500} fontSize={22} fill="#f2b134">today!</text>
      <path d="M 968 814 q 14 -10 28 0 t 28 0 t 28 0" fill="none" stroke="#fff4e0" strokeWidth={3} opacity={0.7} />
    </g>
  );

  // ---------- foreground: bunting and bush ----------
  const blurId = `${uid}blur`;
  const bunting = (y0: number, k: number) => {
    const cols = ["#c8553d", "#e2a93b", "#41539a", "#f4e6c9", "#6e8f4e"];
    return times(22, (i) => {
      const x = -300 + i * 110;
      const sag = Math.sin(((x + 300) / 110 / 5.5) * Math.PI) ** 2 * 34;
      const fl = Math.sin(frame / 25 + i + k) * 3;
      return (
        <path key={`${k}${i}`} d={`M ${x} ${y0 + sag} L ${x + 80} ${y0 + sag + 6} L ${x + 40 + fl} ${y0 + sag + 84} Z`} fill={cols[(i + k) % 5]} stroke={dark(cols[(i + k) % 5], 0.4)} strokeWidth={3} />
      );
    });
  };
  // Bunting hangs high and BEHIND the people (a wall-level layer), so it never covers a head.
  const buntingLayer = (
    <g>
      <defs><filter id={`${uid}bb`} x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={1.2} /></filter></defs>
      <g filter={`url(#${uid}bb)`}>
        <path d="M -300 -150 Q 960 -40 2260 -150" fill="none" stroke="#6a5560" strokeWidth={4} />
        {bunting(-100, 0)}
      </g>
    </g>
  );
  const fg = (
    <g>
      <defs><filter id={blurId} x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={2.4} /></filter></defs>
      <g filter={`url(#${blurId})`}>
        {[[2000, 1080, 150], [2130, 1040, 130], [1900, 1130, 120], [2080, 1150, 140]].map(([x, y, r], i) => <circle key={i} cx={+x + Math.sin(frame / 80 + i) * 3} cy={y} r={r} fill={i % 2 ? "#5f9a52" : "#74ad5e"} stroke={dark("#5f9a52", 0.42)} strokeWidth={4} />)}
        {[[1960, 1010], [2080, 970], [2040, 1100]].map(([x, y], i) => <circle key={`f${i}`} cx={x} cy={y} r={14} fill="#f6d66b" stroke="#c8553d" strokeWidth={4} />)}
      </g>
    </g>
  );

  // ---------- light ----------
  // Sources, flares and beams are behind the people; only a faint warm veil lies over them.
  const lights = (
    <g>
      {/* Evening: the whole street goes violet at the top and stays warm near the ground. Lit windows and lamps come after this, so they glow. */}
      {mood === "dusk" && (
        <g>
          <defs>
            <linearGradient id={`${uid}eve`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#4a3f8c" /><stop offset="0.55" stopColor="#8f6a9e" /><stop offset="1" stopColor="#d99a8a" />
            </linearGradient>
          </defs>
          <rect x={-900} y={-500} width={3800} height={1900} fill={`url(#${uid}eve)`} opacity={0.62} style={{ mixBlendMode: "multiply" }} />
        </g>
      )}
      <Beam uid={uid} k="sun" soften={34} points={[[-240, 0], [300, 0], [1100, 1140], [200, 1140]]} from={[0, 0]} to={[700, 1140]} color={lv.windowColor} opacity={lv.window * 0.26} />
      {SHOPS.map((s, i) => <Glow key={i} uid={uid} k={`shop${i}`} x={s.x0 + 70 + (s.x1 - s.x0) * 0.25} y={680} rx={300} ry={190} color={lv.lampColor} opacity={lv.lamp * 0.45} />)}
      <Glow uid={uid} k="lp" x={1250} y={110} rx={420} ry={420} color={lv.lampColor} opacity={lv.lamp * 0.95} />
      <Glow uid={uid} k="lpc" x={1250} y={100} rx={90} ry={90} color="#fff4d0" opacity={lv.lamp} />
      <Glow uid={uid} k="lpf" x={1250} y={800} rx={380} ry={80} color={lv.lampColor} opacity={lv.lamp * 0.8} />
      <Glow uid={uid} k="moon" x={1100} y={400} rx={900} ry={600} color={lv.windowColor} opacity={mood === "night" ? lv.window * 0.18 : 0} />
    </g>
  );
  const veil = (
    <g>
      <Glow uid={uid} k="vlp" x={1250} y={380} rx={1000} ry={800} color={lv.lampColor} opacity={lv.lamp * 0.1} />
      <Glow uid={uid} k="vday" x={500} y={300} rx={1000} ry={800} color={lv.windowColor} opacity={mood === "night" ? 0 : lv.window * 0.08} />
    </g>
  );

  return {
    far: [
      { p: PARALLAX.far, node: <Sky uid={uid} mood={mood} frame={frame} horizon={520} /> },
      { p: PARALLAX.mid, node: skyline },
    ],
    wall: [{ p: PARALLAX.wall, node: wall }, { p: PARALLAX.stage, node: buntingLayer }],
    stage: <g>{ground}{planter(100, 340, "#e0735a", 0)}{planter(640, 300, "#f4e6c9", 1)}{planter(1480, 380, "#c86aa8", 2)}{tree}{bike}{board}{lampPost(1250)}{bench}{bin}</g>,
    foreground: [{ p: PARALLAX.foreground, node: fg }],
    lights,
    veil,
  };
};
