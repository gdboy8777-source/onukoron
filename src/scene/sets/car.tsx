import { seeded } from "../../shared";
import { Bokeh, Chrome, ContactShadow, GlassDrops, GradRect, SKY, Steam, Stitch, Tufted, Weave, dark, ink, light, mix, times } from "../draw";
import { Glow } from "../light";
import type { SetBuilder } from "./types";

/**
 * The inside of a car, seen from the front through the windscreen: the camera looks back at the people.
 * North America: the driver sits on the right of the picture (x 1250), the passenger on the left (x 700); both sit with `seat: 120` at scale 0.8.
 * Layers:  stage = the world outside (through the rear and side windows), the car's inside, the seats;
 *          foreground = the dashboard, the wheel, the belts, the mirror, the pillars: they cover people from the chest down.
 * State (numbers the film sets): `speed` 0..1 how fast the world moves (0 = parked), `rain` 0..1 drops on the glass and wipers.
 * At night, bands of light from cars and lamps slide over the seats, and faintly over the people (`veil`).
 */
const HORIZON = 330;
const REAR = [[590, 140], [1330, 140], [1420, 500], [500, 500]] as const;
const LEFT = [[80, 150], [450, 140], [420, 560], [40, 590]] as const;
const RIGHT = LEFT.map(([x, y]) => [1920 - x, y]) as unknown as readonly (readonly [number, number])[];
const poly = (pts: readonly (readonly [number, number])[]) => pts.map((p) => p.join(",")).join(" ");
const DASH_TOP = 810; // low: people are seen from the chest up at zoom 1.6
const WIPER_X = [600, 1140]; // pivots on the dash edge
const REST = -88; // blade lying along the dash
const TOP = 14; // blade at its highest, nearly upright
const SEAT = "#5b5560";
const SEAT_INSERT = "#7a7380";

export const car: SetBuilder = ({ frame, mood, uid, state }) => {
  const g = (k: string) => `${uid}${k}`;
  const url = (k: string) => `url(#${g(k)})`;
  const speed = Math.max(0, Math.min(1, state?.speed ?? 0.6));
  const rain = Math.max(0, Math.min(1, state?.rain ?? 0));
  const night = mood === "night";
  const dusk = mood === "dusk";
  const sky = SKY[mood];
  const lit = night || dusk;
  const travelled = frame * speed; // road distance in frames at full speed

  // ---------- wipers: one sweep out and back every WIPE_T frames; drops they pass are gone and form again later ----------
  const WIPE_T = Math.round(250 - 120 * rain);
  const WIPE_D = 46;
  const WIPE_OFF = 70;
  const sweepAngle = (f: number) => {
    const t = (f + WIPE_OFF) % WIPE_T;
    const u = t < WIPE_D ? t / WIPE_D : 0;
    return REST + (TOP - REST) * (0.5 - 0.5 * Math.cos(2 * Math.PI * u));
  };
  const wiped = (px: number, py: number, f: number) => {
    const piv = px < 870 ? WIPER_X[0] : WIPER_X[1];
    const dx = px - piv;
    const dy = py - DASH_TOP;
    const rad = Math.hypot(dx, dy);
    if (rad > 500 || dy > 0) return 1;
    const phi = (Math.atan2(dx, -dy) * 180) / Math.PI;
    if (phi < REST || phi > TOP) return 1;
    // when, inside a sweep, the blade passes this angle on its way out
    const sFrac = (phi - REST) / (TOP - REST);
    const tp = (Math.acos(1 - 2 * sFrac) / (2 * Math.PI)) * WIPE_D;
    const t = (f + WIPE_OFF) % WIPE_T;
    const age = t >= tp ? t - tp : t + WIPE_T - tp;
    const delay = seeded(`wd${Math.round(px)}${Math.round(py)}`, 0, 70);
    return Math.max(0, Math.min(1, (age - delay) / 30));
  };

  // ---------- the world behind the car ----------
  const K = 520; // perspective: screen size = K / z
  const zs = (z0: number, v: number) => 3 + ((z0 + travelled * v) % 42);
  const roadHalf = (y: number) => 1.5 * (y - HORIZON);
  const dashes = times(9, (i) => {
    const z = 3 + ((i * 5 + travelled * 0.32) % 45);
    const y = HORIZON + 1.35 * K / z;
    const y2 = HORIZON + 1.35 * K / (z + 1.6);
    const w = 0.09 * K / z;
    return <path key={i} d={`M ${960 - w} ${y} L ${960 + w} ${y} L ${960 + w * 0.7} ${y2} L ${960 - w * 0.7} ${y2} Z`} fill="#f2ecd8" opacity={0.85} />;
  });
  const roadside = times(9, (i) => {
    const side = i % 2 ? 1 : -1;
    const z = zs(i * 4.6, 0.32);
    const s = K / z;
    const x = 960 + side * 5.2 * s;
    const base = HORIZON + 1.35 * s;
    const kind = i % 3;
    if (kind === 0) {
      return <g key={i} opacity={Math.min(1, (z - 3) / 3)}><rect x={x - 0.1 * s} y={base - 5.5 * s} width={0.2 * s} height={5.5 * s} fill={night ? "#10121e" : "#5a5560"} /><rect x={x - side * 0.8 * s - 0.5 * s} y={base - 5.6 * s} width={1.0 * s} height={0.12 * s} fill={night ? "#10121e" : "#5a5560"} /></g>;
    }
    return <g key={i} opacity={Math.min(1, (z - 3) / 3)}><rect x={x - 0.09 * s} y={base - 1.6 * s} width={0.18 * s} height={1.6 * s} fill={night ? "#1a1c28" : "#6d4c37"} /><ellipse cx={x} cy={base - 2.6 * s} rx={1.15 * s} ry={1.5 * s} fill={night ? "#1b3434" : mix("#4f9a62", sky.hillNear, dusk ? 0.35 : 0)} /><ellipse cx={x - 0.35 * s} cy={base - 3.0 * s} rx={0.4 * s} ry={0.55 * s} fill="#ffffff" opacity={0.1} /></g>;
  });
  // another car follows: front seen head on, slowly drifting in distance
  const fz = 9 + 1.6 * Math.sin(frame / 160);
  const fs = K / fz;
  const fx = 880 + 18 * Math.sin(frame / 230);
  const fy = HORIZON + 1.35 * fs;
  const follower = (
    <g>
      <ellipse cx={fx} cy={fy} rx={0.95 * fs} ry={0.1 * fs} fill="#1a1020" opacity={0.3} />
      <rect x={fx - 0.85 * fs} y={fy - 0.62 * fs} width={1.7 * fs} height={0.5 * fs} rx={0.14 * fs} fill="#4b6ea8" stroke="#243a60" strokeWidth={2} />
      <path d={`M ${fx - 0.6 * fs} ${fy - 0.62 * fs} L ${fx - 0.45 * fs} ${fy - 1.12 * fs} H ${fx + 0.45 * fs} L ${fx + 0.6 * fs} ${fy - 0.62 * fs} Z`} fill="#a9c9dc" stroke="#243a60" strokeWidth={2} />
      <rect x={fx - 0.5 * fs} y={fy - 0.34 * fs} width={1.0 * fs} height={0.16 * fs} rx={0.04 * fs} fill="#1c2438" />
      {[-1, 1].map((q) => <ellipse key={q} cx={fx + q * 0.62 * fs} cy={fy - 0.4 * fs} rx={0.16 * fs} ry={0.09 * fs} fill={lit ? "#fff6c8" : "#e8eef0"} stroke="#243a60" strokeWidth={1.5} />)}
      <rect x={fx - 0.75 * fs} y={fy - 0.14 * fs} width={0.34 * fs} height={0.16 * fs} fill="#15151c" /><rect x={fx + 0.41 * fs} y={fy - 0.14 * fs} width={0.34 * fs} height={0.16 * fs} fill="#15151c" />
    </g>
  );
  const sideScroll = (dir: 1 | -1, k: string) => {
    const span = 1500;
    const off = (frame * speed * 12) % span;
    return (
      <g>
        <rect x={-300} y={405} width={2500} height={260} fill={night ? "#1b2a2e" : "#7fae7a"} />
        <rect x={-300} y={520} width={2500} height={140} fill={night ? "#2c3040" : "#7b7f8a"} />
        <rect x={-300} y={520} width={2500} height={10} fill={night ? "#4a5070" : "#c9c4b4"} />
        {times(8, (i) => {
          const base = ((i * 500 + dir * off) % (span + 500) + span + 500) % (span + 500);
          const x = (dir === 1 ? -100 : 1900) + dir * (base - 300) * (dir === 1 ? 1 : -1) * (dir === 1 ? 1 : 1);
          const xx = dir === 1 ? base - 300 : 1920 - (base - 300);
          void x;
          const kind = (i + (k === "L" ? 0 : 1)) % 3;
          if (kind === 0) {
            const c = ["#c9a9a0", "#a9bcc9", "#d6c79a"][i % 3];
            return <g key={i}><rect x={xx} y={280} width={330} height={250} fill={night ? "#262d4a" : c} stroke={dark(c, 0.4)} strokeWidth={4} /><path d={`M ${xx - 14} 284 L ${xx + 165} 190 L ${xx + 344} 284 Z`} fill={night ? "#1b2038" : dark(c, 0.3)} />{[0, 1].map((q) => <rect key={q} x={xx + 40 + q * 150} y={340} width={80} height={90} fill={lit ? "#ffd98a" : "#cfe6ee"} stroke={dark(c, 0.4)} strokeWidth={3} />)}</g>;
          }
          if (kind === 1) return <g key={i}><rect x={xx + 60} y={380} width={16} height={150} fill={night ? "#1a1c28" : "#6d4c37"} /><ellipse cx={xx + 68} cy={330} rx={110} ry={120} fill={night ? "#1b3434" : "#4f9a62"} /><ellipse cx={xx + 30} cy={290} rx={40} ry={46} fill="#fff" opacity={0.1} /></g>;
          return <g key={i}><rect x={xx} y={410} width={300} height={110} rx={40} fill={night ? "#1b3434" : "#3f8a55"} /><rect x={xx + 40} y={300} width={12} height={230} fill={night ? "#10121e" : "#5a5560"} /></g>;
        })}
      </g>
    );
  };
  const world = (
    <g>
      <defs>
        <clipPath id={g("rear")}><polygon points={poly(REAR)} /></clipPath>
        <clipPath id={g("left")}><polygon points={poly(LEFT)} /></clipPath>
        <clipPath id={g("right")}><polygon points={poly(RIGHT)} /></clipPath>
        <linearGradient id={g("sky")} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sky.top} /><stop offset="0.7" stopColor={sky.mid} /><stop offset="1" stopColor={sky.bottom} /></linearGradient>
      </defs>
      <g clipPath={url("rear")}>
        <rect x={400} y={0} width={1120} height={HORIZON + 4} fill={url("sky")} />
        {night && times(24, (i) => <circle key={i} cx={500 + seeded(`cs-x${i}`, 0, 920)} cy={150 + seeded(`cs-y${i}`, 0, 150)} r={seeded(`cs-r${i}`, 1, 2)} fill="#fff4d8" opacity={0.7} />)}
        {mood !== "night" && <ellipse cx={1150} cy={230} rx={110} ry={26} fill={sky.cloud} opacity={0.7} />}
        <path d={`M 400 ${HORIZON} Q 600 ${HORIZON - 60} 800 ${HORIZON - 14} T 1200 ${HORIZON - 30} T 1520 ${HORIZON - 10} V ${HORIZON + 6} H 400 Z`} fill={sky.hillFar} />
        <rect x={400} y={HORIZON} width={1120} height={300} fill={night ? "#1b2a2e" : "#7fae7a"} />
        <path d={`M ${960 - roadHalf(520)} 520 L 960 ${HORIZON} L ${960 + roadHalf(520)} 520 Z`} fill={night ? "#2c3040" : "#6c707c"} />
        {dashes}
        {roadside}
        {follower}
      </g>
      <g clipPath={url("left")}>
        <rect x={0} y={100} width={1000} height={380} fill={url("sky")} />{sideScroll(1, "L")}
      </g>
      <g clipPath={url("right")}>
        <rect x={900} y={100} width={1100} height={380} fill={url("sky")} />{sideScroll(-1, "R")}
      </g>
      {/* rain on the side and rear glass: drops that sit and run, and a few long streaks blown back by the speed */}
      {rain > 0.01 && [REAR, LEFT, RIGHT].map((P, pi) => {
        const xs = P.map((q) => q[0]); const ys = P.map((q) => q[1]);
        const x0 = Math.min(...xs); const y0 = Math.min(...ys);
        return (
          <g key={pi} clipPath={url(["rear", "left", "right"][pi])}>
            <GlassDrops x={x0} y={y0} w={Math.max(...xs) - x0} h={Math.max(...ys) - y0 + 40} frame={frame} seed={`gl${pi}`} n={Math.round(20 * rain)} opacity={0.8} big={1.15} glint={night ? "#ffe6b0" : "#ffffff"} />
            <g stroke="#e8f2ff" strokeWidth={2} strokeLinecap="round" opacity={0.3 * rain}>
              {times(Math.round(10 * rain * (0.4 + speed)), (i) => {
                const sx = x0 + seeded(`rs-x${pi}${i}`, 0, 1000);
                const sy = y0 + ((seeded(`rs-y${pi}${i}`, 0, 600) + frame * (4 + seeded(`rs-v${pi}${i}`, 0, 4)) * (0.5 + speed)) % 560);
                return <path key={i} d={`M ${sx} ${sy} l ${4 + speed * 10} ${22 + seeded(`rs-l${pi}${i}`, 0, 22)}`} />;
              })}
            </g>
          </g>
        );
      })}
    </g>
  );

  // ---------- the inside: roof, pillars, door panels ----------
  const OUT = "M -400 -300 H 2400 V 1300 H -400 Z";
  const hole = (P: readonly (readonly [number, number])[]) => `M ${P.map((p) => p.join(" ")).join(" L ")} Z`;
  const trim = "#3e3a45";
  const inside = (
    <g>
      <path d={`${OUT} ${hole(REAR)} ${hole(LEFT)} ${hole(RIGHT)}`} fillRule="evenodd" fill={mix("#bdb6ad", "#3e3a45", 0.15)} />
      {/* roof liner: a fabric with a weave, a darker edge at the glass */}
      <rect x={-300} y={-200} width={2600} height={300} fill="#cfc8bd" />
      <Weave id={g("wv")} x={-300} y={-200} w={2600} h={320} color="#6a6258" step={5} opacity={0.12} />
      <rect x={-300} y={100} width={2600} height={26} fill={trim} />
      <rect x={-300} y={96} width={2600} height={5} fill={light(trim, 0.4)} opacity={0.5} />
      {/* window frames in black rubber with a thin bright edge */}
      {[REAR, LEFT, RIGHT].map((P, i) => <polygon key={i} points={poly(P)} fill="none" stroke="#17151c" strokeWidth={14} strokeLinejoin="round" />)}
      {[REAR, LEFT, RIGHT].map((P, i) => <polygon key={`h${i}`} points={poly(P)} fill="none" stroke="#fff" strokeWidth={2} opacity={0.2} />)}
      {/* pillars: soft grey plastic, a seam */}
      <path d="M 450 140 L 590 140 L 500 500 L 420 560 Z" fill="#6a6570" />
      <path d="M 1470 140 L 1330 140 L 1420 500 L 1500 560 Z" fill="#6a6570" />
      {/* door panels with an armrest, a speaker and a window switch */}
      {[0, 1].map((s) => {
        const x = s === 0 ? -300 : 1500;
        return (
          <g key={s}>
            <rect x={x} y={590} width={720} height={420} fill="#4a4651" />
            <rect x={x} y={590} width={720} height={14} fill={light("#4a4651", 0.3)} opacity={0.7} />
            <rect x={x} y={700} width={720} height={150} fill="#3b3742" />
            <Stitch d={`M ${x} 712 H ${x + 720}`} color="#a89f90" opacity={0.6} />
            <rect x={s === 0 ? 240 : 1500} y={680} width={190} height={46} rx={20} {...ink("#2d2a34", 3)} />
            <ellipse cx={s === 0 ? 70 : 1850} cy={880} rx={64} ry={64} fill="#2a2730" stroke="#1a1820" strokeWidth={3} />
            {times(5, (i) => <path key={i} d={`M ${(s === 0 ? 70 : 1850) - 44} ${850 + i * 14} H ${(s === 0 ? 70 : 1850) + 44}`} stroke="#4a4651" strokeWidth={4} />)}
          </g>
        );
      })}
    </g>
  );

  // ---------- rear shelf, rear bench, and the front seats ----------
  const headrest = (cx: number, y: number, w: number, tone: string) => (
    <g>
      <rect x={cx - 24} y={y + 60} width={9} height={60} fill="#bfc5ca" /><rect x={cx + 15} y={y + 60} width={9} height={60} fill="#bfc5ca" />
      <rect x={cx - w / 2} y={y} width={w} height={86} rx={34} {...ink(tone, 4)} />
      <rect x={cx - w / 2 + 10} y={y + 8} width={w - 20} height={18} rx={9} fill={light(tone, 0.35)} opacity={0.5} />
      <Stitch d={`M ${cx - w / 2 + 22} ${y + 62} H ${cx + w / 2 - 22}`} color={light(tone, 0.4)} />
    </g>
  );
  const frontSeat = (cx: number, k: string) => (
    <g key={k}>
      <ContactShadow x={cx} y={1000} w={330} h={26} opacity={0.35} />
      <g transform="translate(0 100)">
      {headrest(cx, 330, 150, SEAT)}
      <rect x={cx - 150} y={440} width={300} height={480} rx={70} {...ink(SEAT, 4)} />
      {/* side bolsters, a seat belt guide, a cushion in the middle */}
      <rect x={cx - 140} y={470} width={50} height={420} rx={24} fill={dark(SEAT, 0.18)} opacity={0.7} />
      <rect x={cx + 90} y={470} width={50} height={420} rx={24} fill={dark(SEAT, 0.18)} opacity={0.7} />
      <Tufted x={cx - 86} y={500} w={172} h={360} fill={SEAT_INSERT} rows={4} cols={2} r={22} sw={3} seed={`seat${k}`} />
      <Weave id={g(`sw${k}`)} x={cx - 84} y={502} w={168} h={356} color="#2a2630" step={5} opacity={0.12} />
      <path d={`M ${cx - 130} 462 Q ${cx} 440 ${cx + 130} 462`} stroke={light(SEAT, 0.5)} strokeWidth={5} fill="none" opacity={0.5} strokeLinecap="round" />
      </g>
    </g>
  );
  const rear = (
    <g>
      <rect x={430} y={450} width={1060} height={52} fill="#2f2c35" /><path d="M 430 458 H 1490" stroke="#fff" strokeWidth={2} opacity={0.25} />
      <rect x={470} y={500} width={980} height={430} rx={40} fill="#47424d" stroke="#2a262f" strokeWidth={4} />
      {[590, 960, 1330].map((cx) => headrest(cx, 380, 130, "#4d4854"))}
      <Tufted x={540} y={640} w={840} h={260} fill="#58525f" rows={3} cols={7} r={30} seed="rb" />
      <rect x={830} y={500} width={260} height={430} fill="#1f1c24" opacity={0.7} />
    </g>
  );
  // the gap between the front seats: a console with cup holders and a gear lever
  const console_ = (
    <g>
      <rect x={862} y={640} width={196} height={330} rx={24} {...ink("#2f2c35", 4)} />
      <rect x={880} y={690} width={72} height={72} rx={14} fill="#1b191f" /><rect x={968} y={690} width={72} height={72} rx={14} fill="#1b191f" />
      <ellipse cx={916} cy={704} rx={30} ry={8} fill="#3a3640" /><ellipse cx={1004} cy={704} rx={30} ry={8} fill="#3a3640" />
      <rect x={942} y={790} width={36} height={110} rx={14} {...ink("#26232b", 3)} />
    </g>
  );
  // seat belts: a narrow strap from the pillar over the outer shoulder and across the chest to the buckle by the console.
  // Two parts: the upper one lies on the seat (behind the person), the lower one crosses the chest (drawn in front, but behind the wheel and dash).
  const BELT = "#34323a";
  const beltUpper = (cx: number, side: 1 | -1) => (
    <path d={`M ${cx + side * 104} 470 L ${cx + side * 74} 640`} stroke={BELT} strokeWidth={15} fill="none" strokeLinecap="round" />
  );
  const beltChest = (cx: number, side: 1 | -1, k: string) => {
    const x0 = cx + side * 74, y0 = 636, x1 = cx - side * 96, y1 = DASH_TOP + 70;
    const d = `M ${x0} ${y0} Q ${(x0 + x1) / 2 + side * 6} ${(y0 + y1) / 2 - 6} ${x1} ${y1}`;
    const nx = 0.8 * -side; // the light edge sits on the upper side of the strap
    return (
      <g key={k}>
        <path d={d} stroke="#10101a" strokeWidth={22} fill="none" strokeLinecap="round" opacity={0.16} transform="translate(2 5)" />
        <path d={d} stroke={BELT} strokeWidth={14} fill="none" strokeLinecap="round" />
        <path d={d} stroke="#6b6874" strokeWidth={1.6} fill="none" opacity={0.55} transform={`translate(${nx * 5} -4)`} />
        <path d={d} stroke="#1f1e25" strokeWidth={1.4} fill="none" opacity={0.5} strokeDasharray="1 5" />
      </g>
    );
  };
  const stage = <g>{world}{inside}{rear}{console_}{frontSeat(700, "L")}{frontSeat(1250, "R")}{beltUpper(700, -1)}{beltUpper(1250, 1)}</g>;

  // ---------- foreground: dashboard, wheel, belts, mirror, A-pillars, rain ----------
  const wheelX = 1250;
  const wheelY = DASH_TOP + 200;
  const wipe = (pivotX: number, k: number) => {
    const a = rain > 0.01 ? sweepAngle(frame) : REST;
    return (
      <g key={k} transform={`translate(${pivotX} ${DASH_TOP - 4}) rotate(${a})`}>
        <rect x={-5} y={-300} width={9} height={300} rx={3} fill="#1a1820" />
        <rect x={-2} y={-300} width={3} height={300} fill="#4a4652" opacity={0.7} />
        <rect x={-6} y={-470} width={12} height={180} rx={5} fill="#0f0e13" />
        <rect x={-6} y={-292} width={12} height={5} fill="#0f0e13" />
        <path d="M -3 -466 V -296" stroke="#5a5662" strokeWidth={1.5} opacity={0.5} />
      </g>
    );
  };
  const dashTop = `M -400 ${DASH_TOP + 40} Q 200 ${DASH_TOP + 10} 700 ${DASH_TOP - 4} Q 960 ${DASH_TOP - 12} 1200 ${DASH_TOP - 4} Q 1700 ${DASH_TOP + 10} 2400 ${DASH_TOP + 40} V 1300 H -400 Z`;
  const foreground = [{
    p: 1,
    node: (
      <g>
        <defs>
          <linearGradient id={g("dash")} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4a4652" /><stop offset="0.12" stopColor="#35323c" /><stop offset="1" stopColor="#1d1b22" /></linearGradient>
          <linearGradient id={g("glare")} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity={0} /><stop offset="0.5" stopColor="#fff" stopOpacity={0.12} /><stop offset="1" stopColor="#fff" stopOpacity={0} /></linearGradient>
        </defs>
        {/* belts across the chests (behind the wheel and the dash) */}
        {beltChest(700, -1, "bl")}{beltChest(1250, 1, "br")}
        {/* instrument hood in front of the driver */}
        <path d={`M ${wheelX - 190} ${DASH_TOP + 6} Q ${wheelX - 170} ${DASH_TOP - 64} ${wheelX - 90} ${DASH_TOP - 66} H ${wheelX + 90} Q ${wheelX + 170} ${DASH_TOP - 64} ${wheelX + 190} ${DASH_TOP + 6} Z`} fill="#2a2730" stroke="#15131a" strokeWidth={4} />
        <path d={`M ${wheelX - 150} ${DASH_TOP - 30} Q ${wheelX} ${DASH_TOP - 78} ${wheelX + 150} ${DASH_TOP - 30}`} stroke="#fff" strokeWidth={3} fill="none" opacity={0.18} />
        {/* the screen of the centre stack leans out of the dash */}
        <rect x={866} y={DASH_TOP - 56} width={188} height={64} rx={10} fill="#16141a" stroke="#0e0d12" strokeWidth={3} />
        <rect x={874} y={DASH_TOP - 48} width={172} height={48} rx={6} fill={night ? "#1d3a4c" : "#22303a"} />
        {night && <rect x={874} y={DASH_TOP - 48} width={172} height={48} rx={6} fill="#6ab6e8" opacity={0.22} />}
        <path d={dashTop} fill={url("dash")} stroke="#15131a" strokeWidth={4} />
        {/* soft pad: a stitched seam, grain, and the sky in the glass of the windscreen */}
        <Stitch d={`M -300 ${DASH_TOP + 70} Q 960 ${DASH_TOP + 30} 2300 ${DASH_TOP + 70}`} color="#b9ae9a" opacity={0.55} />
        <path d={`M -400 ${DASH_TOP + 8} Q 960 ${DASH_TOP - 34} 2400 ${DASH_TOP + 8}`} stroke={light("#4a4652", 0.5)} strokeWidth={5} fill="none" opacity={0.45} />
        {times(70, (i) => <circle key={i} cx={-200 + seeded(`dg-x${i}`, 0, 2300)} cy={DASH_TOP + 90 + seeded(`dg-y${i}`, 0, 220)} r={seeded(`dg-r${i}`, 0.8, 1.6)} fill="#fff" opacity={0.08} />)}
        <path d={`M 120 ${DASH_TOP + 60} L 520 ${DASH_TOP - 10} H 720 L 360 ${DASH_TOP + 90} Z`} fill={url("glare")} opacity={0.9} />
        {/* the glove box lid and an airbag seam on the passenger side */}
        <path d={`M 330 ${DASH_TOP + 150} H 760 V ${DASH_TOP + 300} H 330 Z`} fill="none" stroke="#121016" strokeWidth={3} opacity={0.7} />
        <rect x={500} y={DASH_TOP + 160} width={90} height={14} rx={7} fill="#121016" opacity={0.7} />
        {/* a takeaway cup on the dash, sunglasses, a bit of life */}
        <g transform={`translate(1000 ${DASH_TOP + 24})`}>
          <ContactShadow x={0} y={4} w={70} h={10} opacity={0.4} />
          <path d="M -24 -66 H 24 L 18 0 H -18 Z" fill="#f4efe4" stroke="#8a7f6a" strokeWidth={3} />
          <path d="M -22 -40 H 22 L 20 -22 H -20 Z" fill="#b8352f" />
          <rect x={-27} y={-74} width={54} height={10} rx={4} fill="#e8e0cc" stroke="#8a7f6a" strokeWidth={3} />
          <Steam x={0} y={-78} frame={frame} seed="cup" n={2} h={50} opacity={0.4} />
        </g>
        <g transform={`translate(1620 ${DASH_TOP + 36})`} fill="#1a1820" stroke="#0e0d12" strokeWidth={3}>
          <ellipse cx={-26} cy={0} rx={24} ry={11} /><ellipse cx={26} cy={0} rx={24} ry={11} /><path d="M -3 -3 H 3" strokeWidth={4} />
          <path d="M -40 -4 q 8 -4 16 -2" stroke="#fff" strokeWidth={2} opacity={0.4} fill="none" />
        </g>
        {/* defroster slots along the glass, vents at both ends */}
        {times(14, (i) => <rect key={i} x={560 + i * 56} y={DASH_TOP + 6 - Math.abs(i - 6.5) * 0.4} width={36} height={6} rx={3} fill="#121016" />)}
        {[200, 1720].map((x) => <g key={x}><rect x={x - 70} y={DASH_TOP + 110} width={140} height={44} rx={12} fill="#26232b" stroke="#121016" strokeWidth={3} />{times(5, (i) => <path key={i} d={`M ${x - 56} ${DASH_TOP + 122 + i * 6} H ${x + 56}`} stroke="#121016" strokeWidth={2.5} />)}</g>)}
        {/* steering wheel: a leather rim, three spokes, a hub */}
        <g>
          <ellipse cx={wheelX} cy={wheelY} rx={190} ry={172} fill="none" stroke="#15131a" strokeWidth={36} />
          <ellipse cx={wheelX} cy={wheelY} rx={190} ry={172} fill="none" stroke="#2c2932" strokeWidth={28} />
          <path d={`M ${wheelX - 150} ${wheelY - 86} A 190 172 0 0 1 ${wheelX + 120} ${wheelY - 124}`} stroke={light("#2c2932", 0.5)} strokeWidth={5} fill="none" opacity={0.5} strokeLinecap="round" />
          <path d={`M ${wheelX - 188} ${wheelY} H ${wheelX - 36} M ${wheelX + 36} ${wheelY} H ${wheelX + 188} M ${wheelX} ${wheelY + 30} V ${wheelY + 166}`} stroke="#25222b" strokeWidth={34} />
          <ellipse cx={wheelX} cy={wheelY} rx={62} ry={54} fill="#2f2c35" stroke="#15131a" strokeWidth={5} />
          <ellipse cx={wheelX - 10} cy={wheelY - 14} rx={34} ry={18} fill="#fff" opacity={0.1} />
        </g>
        {/* the rear-view mirror hangs from the glass: we see its back */}
        <rect x={952} y={100} width={16} height={60} fill="#1c1a22" />
        <rect x={880} y={148} width={160} height={58} rx={24} {...ink("#2a2730", 4)} />
        <path d="M 896 160 H 1024" stroke="#fff" strokeWidth={3} opacity={0.2} />
        {/* wipers and drops */}
        {WIPER_X.map((wx, k) => wipe(wx, k))}
        {rain > 0.01 && <GlassDrops x={150} y={90} w={1650} h={DASH_TOP - 120} frame={frame} seed="ws" n={Math.round(64 * rain)} opacity={0.75} wiped={wiped} glint={night ? "#ffe2a8" : "#ffffff"} />}
        {/* A-pillars */}
        <path d="M -400 -300 L 140 -300 L -10 1100 L -400 1100 Z" fill="#1b1920" />
        <path d="M 2400 -300 L 1780 -300 L 1930 1100 L 2400 1100 Z" fill="#1b1920" />
        <path d="M 140 -300 L -10 1100" stroke="#fff" strokeWidth={3} opacity={0.18} />
        <path d="M 1780 -300 L 1930 1100" stroke="#fff" strokeWidth={3} opacity={0.18} />
        {/* sun visors folded to the roof */}
        <rect x={250} y={40} width={300} height={70} rx={16} {...ink("#c7c0b4", 3)} />
        <rect x={1370} y={40} width={300} height={70} rx={16} {...ink("#c7c0b4", 3)} />
        <Chrome x={300} y={12} w={200} h={6} /><Chrome x={1420} y={12} w={200} h={6} />
      </g>
    ),
  }];

  // ---------- light that slides over the car at night and at dusk ----------
  const bands = (opacity: number, color: string, top = 420, bot = 980) => (
    <g style={{ mixBlendMode: "screen" }}>
      <defs><linearGradient id={g(`bandg${top}`)} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={color} stopOpacity={0} /><stop offset="0.3" stopColor={color} stopOpacity={1} /><stop offset="0.7" stopColor={color} stopOpacity={1} /><stop offset="1" stopColor={color} stopOpacity={0} /></linearGradient></defs>
      {times(4, (i) => {
        const period = 760 - speed * 260;
        const x = ((frame * (2 + speed * 7) * (i % 2 ? -1 : 1) + i * 410) % 2600 + 2600) % 2600 - 500;
        const w = 70 + seeded(`bd-w${i}`, 0, 120);
        return <path key={i} d={`M ${x} ${top} L ${x + w} ${top} L ${x + w - 60} ${bot} L ${x - 60} ${bot} Z`} fill={url(`bandg${top}`)} opacity={opacity * (0.55 + 0.45 * Math.sin(frame / 40 + i * 2) ** 2) * (period > 0 ? 1 : 1)} />;
      })}
    </g>
  );
  const seatClip = (
    <clipPath id={g("seats")}>
      <rect x={550} y={540} width={300} height={480} rx={70} /><rect x={1100} y={540} width={300} height={480} rx={70} />
      <rect x={625} y={430} width={150} height={86} rx={34} /><rect x={1175} y={430} width={150} height={86} rx={34} />
      <rect x={470} y={500} width={980} height={430} />
    </clipPath>
  );
  const glowing = lit && speed > 0;
  const lights = (
    <g>
      <defs>{seatClip}</defs>
      {lit && <g clipPath={url("seats")}>{bands(night ? 0.3 : 0.2, night ? "#ffe9b0" : "#ffcf90", 420, 980)}</g>}
      {night && <Glow uid={uid} k="fol" x={fx - 0.62 * fs} y={fy - 0.4 * fs} rx={0.9 * fs + 20} ry={0.55 * fs + 10} color="#fff0b8" opacity={0.85} />}
      {night && <Glow uid={uid} k="fol2" x={fx + 0.62 * fs} y={fy - 0.4 * fs} rx={0.9 * fs + 20} ry={0.55 * fs + 10} color="#fff0b8" opacity={0.85} />}
      {night && <Glow uid={uid} k="dsh" x={wheelX} y={DASH_TOP - 20} rx={220} ry={70} color="#7fc4e8" opacity={0.12} />}
      {night && <Glow uid={uid} k="scr" x={960} y={DASH_TOP - 24} rx={160} ry={70} color="#6ab6e8" opacity={0.3} />}
      {glowing && night && times(2, (i) => {
        const z = 3 + ((i * 20 + travelled * 0.32) % 40);
        const s = K / z;
        const side = i ? 1 : -1;
        return <Glow key={i} uid={uid} k={`lp${i}`} x={960 + side * 5.2 * s - side * 0.8 * s} y={HORIZON + 1.35 * s - 5.6 * s} rx={0.9 * s + 14} ry={0.9 * s + 14} color="#ffe9a0" opacity={Math.min(0.9, (z - 3) / 4)} />;
      })}
      {rain > 0.01 && lit && <g clipPath={url("rear")}><Bokeh uid={uid} x={500} y={150} w={920} h={280} frame={frame} seed="bk" n={Math.round(6 * rain) + 2} colors={["#ffd890", "#fff2c8", "#ff7a6a", "#9fd0ff"]} drift={0.3 + speed * 1.6} opacity={night ? 0.3 : 0.18} /></g>}
      {rain > 0.01 && lit && <g clipPath={url("left")}><Bokeh uid={uid} x={40} y={150} w={400} h={400} frame={frame} seed="bl" n={4} colors={["#ffd890", "#fff2c8", "#ff7a6a"]} drift={0.6 + speed * 2.4} opacity={night ? 0.22 : 0.12} rmin={30} rmax={70} /></g>}
      {rain > 0.01 && lit && <g clipPath={url("right")}><Bokeh uid={uid} x={1480} y={150} w={400} h={400} frame={frame} seed="br" n={4} colors={["#fff2c8", "#ffd890", "#9fd0ff"]} drift={0.6 + speed * 2.4} opacity={night ? 0.22 : 0.12} rmin={30} rmax={70} /></g>}
      {mood === "day" && <path d="M 560 -100 L 1000 -100 L 640 1100 L 120 1100 Z" fill="#fff6d8" opacity={0.05} style={{ mixBlendMode: "screen" }} />}
    </g>
  );
  const veil = glowing ? <g clipPath={undefined}>{bands(0.07, "#ffe0a0", 340, 700)}</g> : undefined;

  void GradRect;
  return { far: [], wall: [], stage, foreground, lights, veil };
};
