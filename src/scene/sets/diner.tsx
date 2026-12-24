import { FONT, seeded } from "../../shared";
import { ContactShadow, Chrome, GlassDrops, GradRect, PerspectiveFloor, SKY, Steam, Stitch, Tiles, dark, ink, light, mix, times } from "../draw";
import { Beam, Glow, LIGHT } from "../light";
import { CarSide } from "./carParts";
import type { SetBuilder } from "./types";

/**
 * An American diner with a booth by a big window. Scale and heights as in `diningRoom` (1 m = 305 px, people at scale 0.62):
 *  - the floor is y = 960 where people's feet are; a seat is 190 px high (`seat: 190`), its top is y = 770;
 *  - two benches face each other, left back at x 490-580 and right back at x 1340-1430; people sit at about x 700 (facing right) and x 1220 (facing left);
 *  - the table top is y = 700 between x 790 and 1130, with a chrome edge and a pedestal;
 *  - the window (x 300-1620, y 150-660) shows a car park, a street and shops across it; at night the street lamps and the lit neon sign glow.
 * Counter with stools, pie case, menu board and a clock stand on the right, a jukebox on the left.
 * Rain (`state.rain` 0..1): drops that run on the glass, a misty window (calm behind the heads), a wet street with reflections and ripples, rain in the lamp light.
 * A person OUTSIDE, seen through the glass: feet at x 1040 (or 880, left of the post), y 650, scale 0.5 (see `OUTSIDE`); a haze and drops lie over that place.
 * Seats: the booth is 40 px closer to the table; people sit best at x 740 (facing right) and x 1180 (facing left), so their hands reach the cups.
 * Slow life: a car passes on the street, steam from the cups, the clock hand, a blinking sign at night.
 */
const TEAL = "#7fc7b9";
const RED = "#b8352f";
const CREAM = "#f1e4c4";
const FLOOR_Y = 880;
/** Where a person can stand outside and be seen through the glass, between the two heads: feet (x, y) and scale. Either x works; 880 and 1040 are clear of the post. */
export const OUTSIDE = { x: [880, 1040], y: 650, scale: 0.5 } as const;

export const diner: SetBuilder = ({ frame, mood, uid, state }) => {
  const g = (k: string) => `${uid}${k}`;
  const url = (k: string) => `url(#${g(k)})`;
  const night = mood === "night";
  const dusk = mood === "dusk";
  const lamp = LIGHT[mood].lamp;
  const sky = SKY[mood];
  const lit = night || dusk;
  const WIN = { x: 300, y: 150, w: 1320, h: 510 };
  const rain = Math.max(0, Math.min(1, state?.rain ?? 0));
  const wet = rain > 0.01;

  // ---------- what is seen through the window ----------
  const lane = (frame * 2.4 + 700) % 3000 - 500; // a car on the far street, one every ~ 50 s
  const outside = (
    <g>
      <defs>
        <clipPath id={g("win")}><rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} /></clipPath>
        {wet && <filter id={g("fog")} filterUnits="userSpaceOnUse" x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h}><feGaussianBlur stdDeviation={2.2 * rain} /></filter>}
        <linearGradient id={g("sky")} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sky.top} /><stop offset="0.7" stopColor={sky.mid} /><stop offset="1" stopColor={sky.bottom} /></linearGradient>
      </defs>
      <g clipPath={`url(#${g("win")})`}>
        <g filter={wet ? url("fog") : undefined}>
        <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} fill={url("sky")} />
        {night && times(26, (i) => <circle key={i} cx={WIN.x + seeded(`ds-x${i}`, 0, WIN.w)} cy={WIN.y + seeded(`ds-y${i}`, 0, 150)} r={seeded(`ds-r${i}`, 1, 2)} fill="#fff4d8" opacity={0.7} />)}
        {mood !== "night" && <ellipse cx={1180} cy={250} rx={110} ry={34} fill={sky.cloud} opacity={0.75} />}
        {mood !== "night" && <ellipse cx={600} cy={300} rx={150} ry={30} fill={sky.cloud} opacity={0.6} />}
        {/* shops across the street */}
        {times(9, (i) => {
          const x = 220 + i * 180 + seeded(`sh-x${i}`, -20, 20);
          const w = seeded(`sh-w${i}`, 150, 200);
          const h = seeded(`sh-h${i}`, 130, 250);
          const c = mix(sky.hillFar, ["#c9a9a0", "#a9bcc9", "#d6c79a"][i % 3], mood === "night" ? 0.1 : 0.45);
          return (
            <g key={i}>
              <rect x={x} y={500 - h} width={w} height={h + 80} fill={c} stroke={dark(c, 0.35)} strokeWidth={3} />
              <rect x={x - 6} y={500 - h - 10} width={w + 12} height={14} fill={dark(c, 0.15)} />
              {times(Math.floor(h / 62), (r) => times(Math.floor(w / 60), (q) => <rect key={`${r}${q}`} x={x + 16 + q * 56} y={500 - h + 22 + r * 62} width={26} height={34} fill={lit && seeded(`w${i}${r}${q}`) > 0.35 ? "#ffd98a" : light(c, 0.4)} opacity={lit ? 0.95 : 0.7} />))}
              <rect x={x + 10} y={462} width={w - 20} height={44} fill={lit ? "#ffd98a" : "#d8ecf2"} opacity={0.8} stroke={dark(c, 0.4)} strokeWidth={3} />
              <path d={`M ${x + 4} 458 H ${x + w - 4} l -8 22 H ${x + 12} Z`} fill={["#c8553d", "#41539a", "#e2a93b"][i % 3]} opacity={0.9} />
            </g>
          );
        })}
        {/* trees */}
        {[470, 1090, 1500].map((x, i) => <g key={x}><rect x={x - 6} y={440} width={12} height={90} fill={mood === "night" ? "#1c1f33" : "#6d4c37"} /><ellipse cx={x} cy={420 - i * 6} rx={62} ry={74} fill={mood === "night" ? "#1d3a3a" : mix("#4f9a62", sky.hillNear, mood === "dusk" ? 0.3 : 0)} /><ellipse cx={x - 18} cy={400 - i * 6} rx={26} ry={30} fill="#ffffff" opacity={0.1} /></g>)}
        {/* street, kerb, car park */}
        <rect x={WIN.x} y={508} width={WIN.w} height={160} fill={night ? "#2b2f45" : "#7b7f8a"} />
        <rect x={WIN.x} y={508} width={WIN.w} height={14} fill={night ? "#4b5170" : "#b9b4a6"} />
        <path d={`M ${WIN.x} 540 H ${WIN.x + WIN.w}`} stroke={night ? "#6b6a52" : "#e8d18a"} strokeWidth={4} strokeDasharray="60 40" opacity={0.8} />
        <rect x={WIN.x} y={566} width={WIN.w} height={110} fill={night ? "#23263a" : "#5d616c"} />
        <path d={times(12, (i) => `M ${330 + i * 120} 566 L ${300 + i * 120} 676`).join(" ")} stroke="#f2ecd8" strokeWidth={5} opacity={0.75} />
        {wet && (
          <g>
            <defs>
              <linearGradient id={g("refl")} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="currentColor" stopOpacity={0.55} /><stop offset="1" stopColor="currentColor" stopOpacity={0} /></linearGradient>
              <linearGradient id={g("sheen")} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9fb4e8" stopOpacity={0.18} /><stop offset="1" stopColor="#9fb4e8" stopOpacity={0.04} /></linearGradient>
            </defs>
            <rect x={WIN.x} y={510} width={WIN.w} height={160} fill={url("sheen")} opacity={rain} />
            {/* shop lights and the lamp, smeared down the wet road */}
            {times(9, (i) => {
              const x = 220 + i * 180 + seeded(`sh-x${i}`, -20, 20);
              const w = seeded(`sh-w${i}`, 150, 200);
              const c = ["#e0905a", "#7a8ee0", "#f0c060"][i % 3];
              return <rect key={i} x={x + w * 0.2 + Math.sin(frame / 50 + i) * 4} y={524} width={w * 0.6} height={140} fill={url("refl")} style={{ color: c }} opacity={0.5 * rain} />;
            })}
            <rect x={1214 + Math.sin(frame / 40) * 3} y={524} width={36} height={144} fill={url("refl")} style={{ color: "#fff0b0" }} opacity={0.8 * rain} />
            {lit && <rect x={lane + 150} y={540} width={90} height={120} fill={url("refl")} style={{ color: "#fff0b0" }} opacity={0.4 * rain} />}
            {/* ripples of the drops that hit the puddles */}
            {times(Math.round(14 * rain), (i) => {
              const cyc = 46 + seeded(`rp-c${i}`, 0, 30);
              const t = ((frame + seeded(`rp-o${i}`, 0, cyc)) % cyc) / cyc;
              const rx = 5 + t * 24;
              return <ellipse key={i} cx={WIN.x + 40 + seeded(`rp-x${i}`, 0, WIN.w - 80)} cy={572 + seeded(`rp-y${i}`, 0, 90)} rx={rx} ry={rx * 0.26} fill="none" stroke="#cfdcff" strokeWidth={1.6} opacity={(1 - t) * 0.5} />;
            })}
          </g>
        )}
        {/* the car on the far street */}
        <CarSide x={lane} y={538} w={190} color="#d9a441" lit={lit} />
        {/* parked cars, close */}
        <CarSide x={640} y={668} w={430} color="#c24a3c" dir={1} lit={false} glass={night ? "#2c3a5a" : "#9fc3d6"} />
        <CarSide x={1450} y={676} w={460} color="#3f6aa8" dir={-1} lit={false} glass={night ? "#2c3a5a" : "#a9cde0"} />
        {/* lamp post on the kerb */}
        <rect x={1228} y={290} width={8} height={230} fill={night ? "#10121e" : "#4c505c"} />
        <path d="M 1232 292 q 0 -26 -32 -26" stroke={night ? "#10121e" : "#4c505c"} strokeWidth={7} fill="none" />
        <rect x={1184} y={262} width={30} height={10} rx={4} fill={night ? "#fff0b0" : "#ccd0d6"} />
        {wet && (
          <g>
            {/* mist on the glass: calm, soft colour behind the heads */}
            <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} fill={night ? "#2b3358" : "#8e9aae"} opacity={0.36 * rain} />
            <rect x={WIN.x} y={380} width={WIN.w} height={290} fill={night ? "#38426a" : "#a8b4c4"} opacity={0.22 * rain} />
            {/* rain falling outside, brighter in the light of the lamp */}
            <g stroke="#d6e4ff" strokeWidth={1.8} strokeLinecap="round">
              {times(Math.round(70 * rain), (i) => {
                const sp = 15 + seeded(`ra-v${i}`, 0, 8);
                const x = WIN.x + ((seeded(`ra-x${i}`, 0, WIN.w + 300) - frame * 2.2 * (i % 3 + 1) * 0.4) % (WIN.w + 300));
                const y = WIN.y - 40 + ((seeded(`ra-y${i}`, 0, 600) + frame * sp) % 600);
                const nearLamp = Math.abs(x - 1210) < 170;
                return <path key={i} d={`M ${x} ${y} l -5 24`} opacity={(nearLamp ? 0.6 : 0.22) * rain} />;
              })}
            </g>
          </g>
        )}
        </g>
      </g>
    </g>
  );

  // ---------- window frame, wall, tiles ----------
  const windowFrame = (
    <g>
      <rect x={WIN.x - 22} y={WIN.y - 22} width={WIN.w + 44} height={WIN.h + 44} fill="none" stroke="#8c9aa2" strokeWidth={44} />
      <Chrome x={WIN.x - 22} y={WIN.y - 22} w={WIN.w + 44} h={14} />
      <Chrome x={WIN.x - 22} y={WIN.y + WIN.h + 8} w={WIN.w + 44} h={14} />
      <Chrome x={WIN.x - 22} y={WIN.y - 22} w={14} h={WIN.h + 44} />
      <Chrome x={WIN.x + WIN.w + 8} y={WIN.y - 22} w={14} h={WIN.h + 44} />
      <Chrome x={954} y={WIN.y} w={12} h={WIN.h} />
      {wet && <GlassDrops x={WIN.x} y={WIN.y} w={WIN.w} h={WIN.h} frame={frame} seed="dw" n={Math.round(75 * rain)} opacity={0.85} glint={night ? "#ffe2a8" : "#ffffff"} big={1.2} />}
      {/* glass: a soft reflection and the lettering that reads from the street */}
      <path d={`M ${WIN.x} ${WIN.y + 290} L ${WIN.x + 330} ${WIN.y} H ${WIN.x + 470} L ${WIN.x} ${WIN.y + 420} Z`} fill="#fff" opacity={0.08} />
      <path d={`M ${WIN.x + 640} ${WIN.y + WIN.h} L ${WIN.x + 950} ${WIN.y} H ${WIN.x + 1010} L ${WIN.x + 730} ${WIN.y + WIN.h} Z`} fill="#fff" opacity={0.07} />
      <g transform={`translate(${WIN.x + 350} ${WIN.y + 76}) scale(-1 1)`} fontFamily={FONT} fontWeight={800} fill="#f6f1e2" opacity={0.85} stroke="#b8352f" strokeWidth={2.5} paintOrder="stroke">
        <text fontSize={58} letterSpacing={6}>EAT</text>
        <text y={46} fontSize={26} fontWeight={500} letterSpacing={4}>COFFEE · PIE</text>
      </g>
    </g>
  );

  const wall = (
    <g>
      <GradRect id={g("wall")} x={-320} y={-220} w={2700} h={FLOOR_Y + 220} from={mix(CREAM, "#ffffff", 0.2)} to={mix(CREAM, "#c9a97a", 0.35)} />
      {/* wallpaper ticking: fine vertical stripes */}
      {times(70, (i) => <rect key={i} x={-300 + i * 40} y={-200} width={4} height={FLOOR_Y + 200} fill="#c9a97a" opacity={0.1} />)}
      {/* red stripe and chrome rail around the room */}
      <rect x={-320} y={640} width={2700} height={26} fill={RED} />
      <Chrome x={-320} y={636} w={2700} h={8} />
      <Chrome x={-320} y={664} w={2700} h={6} />
      <Tiles x={-320} y={670} w={2700} h={FLOOR_Y - 670 - 22} tw={74} th={38} fill={mix(TEAL, "#ffffff", 0.2)} shine={0.14} seed="dn" />
      <rect x={-320} y={FLOOR_Y - 26} width={2700} height={26} fill={dark(TEAL, 0.35)} />
      <rect x={-320} y={FLOOR_Y - 26} width={2700} height={4} fill={light(TEAL, 0.4)} opacity={0.6} />
    </g>
  );

  // ---------- left: jukebox, a poster ----------
  const jukebox = (
    <g transform="translate(40 0)">
      <ContactShadow x={110} y={FLOOR_Y + 6} w={250} h={22} opacity={0.35} />
      <path d="M 0 880 V 520 Q 0 420 110 420 Q 220 420 220 520 V 880 Z" {...ink("#b8452f", 4)} />
      <path d="M 18 868 V 524 Q 18 440 110 440 Q 202 440 202 524 V 868 Z" fill="#2a1d2e" stroke="#e7c06a" strokeWidth={6} />
      <path d="M 40 520 Q 40 466 110 466 Q 180 466 180 520 V 640 H 40 Z" fill={lit ? "#ffd89a" : "#e8d5a8"} stroke="#6a4a30" strokeWidth={3} />
      {[0, 1, 2].map((i) => <path key={i} d={`M ${52 + i * 44} 520 V 636`} stroke={["#d9604a", "#4aa6c8", "#e2b93b"][i]} strokeWidth={14} opacity={lit ? 0.95 : 0.7} />)}
      <rect x={34} y={664} width={152} height={70} rx={8} fill="#3a2a40" stroke="#e7c06a" strokeWidth={3} />
      {times(8, (i) => <rect key={i} x={46 + (i % 4) * 36} y={676 + Math.floor(i / 4) * 28} width={26} height={18} rx={3} fill={["#e2574a", "#f0c34a", "#58a6d8", "#a0d070"][i % 4]} opacity={0.85} />)}
      <rect x={60} y={760} width={100} height={84} rx={6} fill="#1a1220" /><path d="M 70 780 H 150 M 70 800 H 150 M 70 820 H 150" stroke="#6a4a70" strokeWidth={3} />
      <path d="M 10 540 Q 10 428 110 428" stroke="#fff" strokeWidth={4} fill="none" opacity={0.35} strokeLinecap="round" />
    </g>
  );

  // ---------- right: counter, stools, pie case, menu, clock ----------
  const COUNTER_TOP = 690;
  const handAngle = (frame / 60 / 60) * 360;
  const minuteAngle = handAngle * 12;
  const clock = (
    <g transform="translate(1690 190)">
      <circle r={48} fill="#f7f1e0" stroke="#b8352f" strokeWidth={9} />
      <circle r={48} fill="none" stroke="#7a1f1c" strokeWidth={2} />
      {times(12, (i) => <line key={i} x1={0} y1={-38} x2={0} y2={-33} stroke="#4a3a30" strokeWidth={3} transform={`rotate(${i * 30})`} />)}
      <line x1={0} y1={0} x2={0} y2={-24} stroke="#2a1820" strokeWidth={5} strokeLinecap="round" transform={`rotate(${210 + handAngle})`} />
      <line x1={0} y1={0} x2={0} y2={-35} stroke="#2a1820" strokeWidth={3.5} strokeLinecap="round" transform={`rotate(${minuteAngle})`} />
      <circle r={4} fill="#b8352f" />
    </g>
  );
  const menu = (
    <g>
      <rect x={1760} y={110} width={420} height={270} rx={10} {...ink("#2d3535", 5)} />
      <rect x={1760} y={110} width={420} height={270} rx={10} fill="none" stroke="#c9a977" strokeWidth={9} />
      <g fontFamily={FONT} fill="#f2ecd8" opacity={0.9}>
        <text x={1790} y={170} fontSize={36} fontWeight={800} letterSpacing={3}>TODAY'S PIE</text>
        {["Apple", "Cherry", "Lemon meringue", "Pecan"].map((n, i) => (
          <g key={n}><text x={1790} y={222 + i * 40} fontSize={26} fontWeight={500}>{n}</text><text x={2120} y={222 + i * 40} fontSize={26} fontWeight={500} textAnchor="end">{[4, 4, 5, 5][i]}.50</text><path d={`M ${1900 + n.length * 6} ${216 + i * 40} H 2060`} stroke="#f2ecd8" strokeDasharray="2 7" strokeWidth={2} opacity={0.5} /></g>
        ))}
      </g>
    </g>
  );
  const pie = (cx: number, cy: number, c: string, k: number) => (
    <g key={k}>
      <ellipse cx={cx} cy={cy} rx={40} ry={9} fill={mix(c, "#2a1820", 0.3)} />
      <path d={`M ${cx - 40} ${cy} v -14 q 40 -14 80 0 v 14 Q ${cx} ${cy + 9} ${cx - 40} ${cy} Z`} fill={c} stroke={dark(c, 0.5)} strokeWidth={2.5} />
      <path d={`M ${cx - 30} ${cy - 12} q 30 -10 60 0`} stroke={light(c, 0.45)} strokeWidth={3} fill="none" opacity={0.7} />
      <path d={`M ${cx} ${cy - 14} V ${cy + 6}`} stroke={dark(c, 0.5)} strokeWidth={2} opacity={0.6} />
    </g>
  );
  const pieCase = (
    <g>
      <rect x={1780} y={COUNTER_TOP - 40} width={230} height={40} {...ink("#e8e0cc", 3)} />
      <rect x={1784} y={COUNTER_TOP - 164} width={222} height={126} rx={8} fill="#cfe8ee" opacity={0.35} stroke="#6f8a92" strokeWidth={4} />
      <Chrome x={1778} y={COUNTER_TOP - 170} w={234} h={10} />
      <path d={`M 1784 ${COUNTER_TOP - 104} H 2006`} stroke="#8aa2aa" strokeWidth={4} />
      {pie(1850, COUNTER_TOP - 106, "#c98a4a", 0)}{pie(1940, COUNTER_TOP - 106, "#a8343a", 1)}
      {pie(1850, COUNTER_TOP - 44, "#e8cf7a", 2)}{pie(1940, COUNTER_TOP - 44, "#8a5a38", 3)}
      <path d={`M 1796 ${COUNTER_TOP - 150} L 1830 ${COUNTER_TOP - 164} M 1960 ${COUNTER_TOP - 160} L 1996 ${COUNTER_TOP - 140}`} stroke="#fff" strokeWidth={5} opacity={0.5} strokeLinecap="round" />
    </g>
  );
  const stool = (x: number, k: number) => (
    <g key={k}>
      <ContactShadow x={x} y={972} w={104} h={18} opacity={0.35} />
      <Chrome x={x - 6} y={806} w={12} h={152} />
      <ellipse cx={x} cy={958} rx={44} ry={9} fill="#cfd6dc" stroke="#6c7079" strokeWidth={3} />
      <ellipse cx={x} cy={900} rx={34} ry={7} fill="none" stroke="#cfd6dc" strokeWidth={5} />
      <path d={`M ${x - 48} 786 v 14 q 48 18 96 0 v -14 Z`} fill={dark(RED, 0.15)} stroke={dark(RED, 0.5)} strokeWidth={3} />
      <ellipse cx={x} cy={786} rx={48} ry={11} fill={RED} stroke={dark(RED, 0.5)} strokeWidth={3} />
      <ellipse cx={x - 8} cy={783} rx={26} ry={4} fill={light(RED, 0.5)} opacity={0.5} />
    </g>
  );
  const counter = (
    <g>
      {/* back bar: shelves with cups */}
      <rect x={1690} y={420} width={640} height={10} fill="#8a6a4a" />
      {times(14, (i) => <g key={i}><path d={`M ${1710 + i * 44} 420 v -26 h 26 v 26 Z`} fill={["#f7f1e0", "#d9604a", "#f7f1e0"][i % 3]} stroke="#6a5a48" strokeWidth={2.5} /></g>)}
      <rect x={1690} y={520} width={640} height={10} fill="#8a6a4a" />
      {times(8, (i) => <g key={i}><ellipse cx={1730 + i * 70} cy={514} rx={26} ry={5} fill="#f7f1e0" stroke="#6a5a48" strokeWidth={2.5} /><ellipse cx={1730 + i * 70} cy={510} rx={22} ry={4} fill="#e2d8c0" /></g>)}
      <rect x={1670} y={COUNTER_TOP + 16} width={700} height={FLOOR_Y + 54 - COUNTER_TOP - 16} fill={dark(RED, 0.1)} stroke={dark(RED, 0.5)} strokeWidth={4} />
      {times(16, (i) => <rect key={i} x={1690 + i * 44} y={COUNTER_TOP + 34} width={26} height={150} rx={4} fill={light(RED, 0.12)} stroke={dark(RED, 0.45)} strokeWidth={2.5} />)}
      <rect x={1670} y={COUNTER_TOP + 16} width={700} height={14} fill={dark(RED, 0.4)} opacity={0.5} />
      <Chrome x={1670} y={FLOOR_Y - 40} w={700} h={12} tone="#d2d8dd" />
      <rect x={1670} y={FLOOR_Y + 30} width={700} height={24} fill="#2a1d24" />
      {/* the counter top is a slab of formica with a chrome edge */}
      <rect x={1660} y={COUNTER_TOP - 2} width={720} height={22} rx={4} {...ink("#ece4cc", 3)} />
      <rect x={1664} y={COUNTER_TOP} width={712} height={5} fill="#fff" opacity={0.6} />
      <Chrome x={1660} y={COUNTER_TOP + 16} w={720} h={8} />
      {/* pie case, coffee machine, mugs */}
      {pieCase}
      <rect x={2060} y={COUNTER_TOP - 120} width={80} height={120} rx={8} {...ink("#aeb6bd", 3)} />
      <rect x={2072} y={COUNTER_TOP - 100} width={56} height={34} rx={4} fill="#3a2a22" />
      <rect x={2084} y={COUNTER_TOP - 40} width={32} height={40} fill="#3a3a44" />
      <Chrome x={2068} y={COUNTER_TOP - 124} w={64} h={10} />
      {times(3, (i) => <g key={i}><rect x={2170 + i * 46} y={COUNTER_TOP - 32} width={30} height={32} rx={6} fill="#f7f1e0" stroke="#6a5a48" strokeWidth={3} /><path d={`M ${2200 + i * 46} ${COUNTER_TOP - 24} q 14 4 0 14`} fill="none" stroke="#6a5a48" strokeWidth={3} /></g>)}
      <Steam x={2155} y={COUNTER_TOP - 40} frame={frame} seed="cm" n={2} h={46} opacity={0.35} />
      {[1790, 1960, 2130, 2300].map(stool)}
    </g>
  );

  // ---------- the booth ----------
  const bench = (side: "L" | "R") => {
    const L = side === "L";
    const backX = L ? 530 : 1300;
    const seatX = L ? 530 : 1080;
    const seatW = 310;
    const innerX = L ? backX + 90 : backX; // the face of the back, towards the table
    return (
      <g>
        <ContactShadow x={seatX + seatW / 2} y={972} w={seatW + 40} h={22} opacity={0.4} />
        {/* base, kick plate */}
        <rect x={seatX + 8} y={806} width={seatW - 16} height={150} {...ink(dark(RED, 0.25), 3)} />
        <path d={`M ${seatX + 30} 830 H ${seatX + seatW - 30}`} stroke={dark(RED, 0.55)} strokeWidth={3} opacity={0.4} />
        <Chrome x={seatX + 8} y={940} w={seatW - 16} h={16} />
        {/* back: a tall padded slab seen from the side, three pillows */}
        <rect x={backX} y={560} width={90} height={350} rx={34} {...ink(RED, 4)} />
        <rect x={backX + (L ? 62 : 6)} y={580} width={22} height={310} rx={10} fill={light(RED, 0.4)} opacity={0.45} />
        {[650, 740, 830].map((yy) => <path key={yy} d={`M ${backX + 4} ${yy} Q ${backX + 45} ${yy + 12} ${backX + 86} ${yy}`} stroke={dark(RED, 0.5)} strokeWidth={3} fill="none" opacity={0.6} />)}
        <Stitch d={`M ${innerX + (L ? -10 : 10)} 590 V 880`} color={light(RED, 0.5)} />
        <rect x={backX + 8} y={566} width={74} height={10} rx={5} fill={light(RED, 0.45)} opacity={0.6} />
        {/* seat: a thick cushion with a bright top edge and stitched front */}
        <rect x={seatX} y={768} width={seatW} height={44} rx={16} {...ink(RED, 4)} />
        <rect x={seatX + 10} y={772} width={seatW - 20} height={9} rx={4} fill={light(RED, 0.5)} opacity={0.6} />
        <Stitch d={`M ${seatX + 14} 800 H ${seatX + seatW - 14}`} color={light(RED, 0.5)} />
        <rect x={seatX} y={800} width={seatW} height={10} rx={5} fill={dark(RED, 0.4)} opacity={0.4} />
        <rect x={L ? seatX + seatW - 8 : seatX} y={774} width={8} height={36} fill={dark(RED, 0.5)} opacity={0.35} />
      </g>
    );
  };

  // ---------- table ----------
  const table = (
    <g>
      <ContactShadow x={960} y={966} w={170} h={20} opacity={0.35} />
      <Chrome x={952} y={736} w={16} h={220} />
      <ellipse cx={960} cy={958} rx={76} ry={12} fill="#cfd6dc" stroke="#6c7079" strokeWidth={3} />
      <ellipse cx={960} cy={954} rx={44} ry={6} fill="#ffffff" opacity={0.4} />
      <path d="M 770 690 H 1150 L 1176 722 H 744 Z" fill="#ece4cf" stroke="#8a7f6a" strokeWidth={3} strokeLinejoin="round" />
      {/* boomerang pattern of formica */}
      {times(14, (i) => { const x = 790 + (i % 7) * 52 + (Math.floor(i / 7) ? 22 : 0); const y = 698 + Math.floor(i / 7) * 12; return <path key={i} d={`M ${x} ${y + 4} q 8 -8 16 0`} stroke={["#d9604a", "#4aa6c8", "#e2b93b"][i % 3]} strokeWidth={2.4} fill="none" opacity={0.65} strokeLinecap="round" />; })}
      <path d="M 780 694 H 1140" stroke="#fff" strokeWidth={3} opacity={0.6} />
      <Chrome x={744} y={722} w={432} h={12} />
      <path d="M 750 726 H 1170" stroke="#fff" strokeWidth={2} opacity={0.5} />
    </g>
  );
  const tableTop = (
    <g>
      {/* two cups on saucers, a plate of pie between them, the sugar and the napkins at the back */}
      {[838, 1082].map((x, i) => (
        <g key={x}>
          <ContactShadow x={x} y={712} w={74} h={9} opacity={0.3} />
          <ellipse cx={x} cy={710} rx={34} ry={7} fill="#f7f1e0" stroke="#8a7f6a" strokeWidth={2.5} />
          <path d={`M ${x - 22} 678 h 44 v 16 q 0 16 -22 16 q -22 0 -22 -16 Z`} fill="#f7f1e0" stroke="#8a7f6a" strokeWidth={3} />
          <path d={`M ${x + 22} 684 q 16 0 14 12 q -2 10 -16 8`} fill="none" stroke="#8a7f6a" strokeWidth={3.5} />
          <ellipse cx={x} cy={679} rx={22} ry={4} fill="#3a2418" />
          <path d={`M ${x - 14} 690 q 4 12 12 14`} stroke="#fff" strokeWidth={3} opacity={0.7} fill="none" strokeLinecap="round" />
        </g>
      ))}
      <Steam x={838} y={672} frame={frame} seed="t1" n={3} h={64} opacity={0.5} />
      <Steam x={1082} y={672} frame={frame} seed="t2" n={3} h={64} opacity={0.5} />
      <ellipse cx={960} cy={712} rx={42} ry={8} fill="#f7f1e0" stroke="#8a7f6a" strokeWidth={2.5} />
      <path d="M 938 706 l 40 -4 l -8 -22 q -12 -6 -32 4 Z" fill="#e8b46a" stroke="#8a5a28" strokeWidth={2.5} strokeLinejoin="round" />
      <path d="M 944 696 q 14 -6 24 -2" stroke="#fff" strokeWidth={2.5} opacity={0.5} fill="none" />
      {/* napkin box, salt, pepper, ketchup */}
      <g transform="translate(990 0)"><rect x={0} y={668} width={22} height={34} rx={3} {...ink("#aeb6bd", 2.5)} /><path d="M 3 668 l 6 -10 l 6 10" fill="#fff" stroke="#8a7f6a" strokeWidth={1.5} /></g>
      <g><rect x={1026} y={676} width={12} height={26} rx={3} fill="#e8f0f4" stroke="#7a8a92" strokeWidth={2} /><rect x={1026} y={672} width={12} height={8} rx={3} fill="#aeb6bd" /></g>
      <g><rect x={928} y={668} width={16} height={34} rx={5} fill="#c43a2e" stroke="#6a1a14" strokeWidth={2.5} /><rect x={932} y={660} width={8} height={10} fill="#e8e0cc" stroke="#6a1a14" strokeWidth={1.5} /></g>
    </g>
  );

  // ---------- floor ----------
  const floor = (
    <g>
      <PerspectiveFloor id={g("fl")} x0={-900} x1={2820} y0={FLOOR_Y} y1={1260} vx={960} depth={900} cols={20} rows={7} a="#f2ead6" b="#2f3036" gloss={mood === "night" ? 0.12 : 0.2} />
      {/* the window throws a pale band of light on the floor in daytime */}
      {mood === "day" && <path d={`M 380 ${FLOOR_Y} H 1500 L 1700 1200 H 160 Z`} fill="#fff6d8" opacity={0.1} />}
    </g>
  );

  const stage = <g>{wall}{outside}{windowFrame}{floor}{jukebox}{clock}{menu}{counter}{bench("L")}{bench("R")}{table}{tableTop}</g>;

  // ---------- lights: pendant lamps, sign, the street ----------
  const pendant = (x: number, k: string, y = 210, w = 76) => (
    <g key={k}>
      <line x1={x} x2={x} y1={-220} y2={y - 36} stroke="#2a1d14" strokeWidth={4} />
      <path d={`M ${x - w} ${y} Q ${x} ${y - 70} ${x + w} ${y} Z`} fill={mix("#d9604a", "#fff", lit ? 0.0 : 0.05)} stroke="#6a2a1c" strokeWidth={4} />
      <ellipse cx={x} cy={y} rx={w} ry={8} fill={lamp > 0.3 ? "#fff6c8" : "#efe6c8"} stroke="#6a2a1c" strokeWidth={3} />
      <Chrome x={x - 10} y={y - 70} w={20} h={14} />
      <Glow uid={uid} k={`${k}a`} x={x} y={y + 160} rx={w * 4.2} ry={w * 3.3} color="#ffc070" opacity={0.55 * lamp} />
      <Glow uid={uid} k={`${k}b`} x={x} y={y + 6} rx={w * 1.3} ry={w * 0.6} color="#fff4d0" opacity={0.95 * lamp} />
    </g>
  );
  const cars = night || dusk;
  const lights = (
    <g>
      {pendant(960, "p0", 200, 84)}
      {pendant(120, "p3", 300, 60)}
      {/* the street lamp, the headlights of the far car, the shop windows' warmth */}
      {night && <Glow uid={uid} k="lamp" x={1186} y={268} rx={170} ry={130} color="#fff0b0" opacity={0.85} />}
      {night && <Glow uid={uid} k="lampG" x={1170} y={560} rx={220} ry={50} color="#ffe9a0" opacity={0.35} />}
      {cars && <Glow uid={uid} k="hd" x={lane + 205} y={514} rx={78} ry={34} color="#fff0b0" opacity={0.8} />}
      {cars && <Glow uid={uid} k="tl" x={lane - 100} y={512} rx={34} ry={18} color="#ff6a5a" opacity={0.7} />}
      {/* puddles in the car park where somebody can stand outside */}
      {wet && OUTSIDE.x.map((ox) => (
        <g key={ox}>
          <ellipse cx={ox} cy={OUTSIDE.y + 4} rx={78} ry={11} fill={night ? "#8fa4e0" : "#b4c4dc"} opacity={0.22 * rain} />
          <ellipse cx={ox} cy={OUTSIDE.y + 4} rx={46} ry={6} fill="#fff4d0" opacity={0.18 * rain} />
        </g>
      ))}
      {/* the jukebox glows */}
      {lit && <Glow uid={uid} k="jk" x={150} y={560} rx={160} ry={200} color="#ff9a6a" opacity={0.4 * (night ? 1 : 0.5)} />}
      {/* table highlight */}
      {lamp > 0.1 && <Glow uid={uid} k="tbl" x={960} y={700} rx={260} ry={34} color="#ffd48a" opacity={0.5 * lamp} />}
      {/* daylight from the window onto the floor */}
      {mood === "day" && <Beam uid={uid} k="day" points={[[420, 700], [1500, 700], [1760, 1180], [200, 1180]]} from={[960, 700]} to={[960, 1180]} color="#fff6d8" opacity={0.14} soften={30} />}
    </g>
  );

  // Glass in front of the person who stands outside (same layer as the people: it follows the camera with them).
  const veil = wet ? (
    <g>
      <defs><linearGradient id={g("hz")} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="currentColor" stopOpacity={0} /><stop offset="0.35" stopColor="currentColor" stopOpacity={1} /><stop offset="0.65" stopColor="currentColor" stopOpacity={1} /><stop offset="1" stopColor="currentColor" stopOpacity={0} /></linearGradient>{OUTSIDE.x.map((ox) => <clipPath key={ox} id={g(`out${ox}`)}><rect x={ox - 62} y={WIN.y} width={124} height={WIN.h} /></clipPath>)}</defs>
      {OUTSIDE.x.map((ox) => (
        <g key={ox} clipPath={url(`out${ox}`)}>
          <rect x={ox - 62} y={WIN.y} width={124} height={WIN.h} fill={url("hz")} style={{ color: night ? "#34406a" : "#9aa8bc" }} opacity={0.3 * rain} />
          <GlassDrops x={ox - 62} y={WIN.y + 120} w={124} h={WIN.h - 150} frame={frame} seed={`do${ox}`} n={Math.round(16 * rain)} opacity={0.8} glint={night ? "#ffe2a8" : "#ffffff"} big={1.1} />
        </g>
      ))}
    </g>
  ) : undefined;
  return { far: [], wall: [], stage, foreground: [], lights, veil };
};
