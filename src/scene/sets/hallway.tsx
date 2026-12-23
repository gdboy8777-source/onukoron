import { seeded } from "../../shared";
import { Box, dark, ink, mix, times } from "../draw";
import { Beam, Glow, LIGHT } from "../light";
import { PARALLAX } from "../geometry";
import { DoorLeaf } from "./door";
import type { SetBuilder } from "./types";

/**
 * The hall of a small house. Floor line of the wall y = 744, people stand at y = 960.
 * From the left: the stairs, a coat rack, a console table with a mirror, a window, and the FRONT DOOR on the right
 * (x 1480..1780). Outside the door: a porch with a lamp. `state.doorOpen` (0..1) swings the door.
 * `state.lampOn` (0..1, default 1): the ceiling lamp and the sconce. With the hall lamps off, the hall is lit
 * only by the porch light through the door glass and by the window: use it for "a dark hallway".
 * Day: the door glass and the open door show a bright porch. Night: a dark porch with a warm lamp.
 */
const WALL = "#a9b79c";
const WAIN = "#efe6d4";
const WOOD = "#9a6a49";
const DOOR = { x0: 1480, x1: 1780, top: 300 };
const FLOOR = 744;
const WIN = { x: 880, y: 190, w: 200, h: 300 };

export const hallway: SetBuilder = ({ frame, mood, uid, state }) => {
  const lv = LIGHT[mood];
  const day = mood === "day";
  const open = Math.max(0, Math.min(1, state?.doorOpen ?? 0));
  const lampOn = Math.max(0, Math.min(1, state?.lampOn ?? (day ? 0 : 1)));
  const g = (k: string) => `${uid}${k}`;
  const u = (k: string) => `url(#${g(k)})`;

  // ---------- far: the sky seen through the window and the open door ----------
  const far = (
    <g>
      <defs>
        <linearGradient id={g("sky")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={day ? "#7fc3ea" : "#0e1636"} />
          <stop offset="0.6" stopColor={day ? "#c9e8f4" : "#2a3563"} />
          <stop offset="1" stopColor={day ? "#e8f0d4" : "#4a4f86"} />
        </linearGradient>
      </defs>
      <rect x={-900} y={-500} width={3800} height={1800} fill={u("sky")} />
      {!day && times(40, (i) => <circle key={i} cx={seeded(`hws-x${i}`, -200, 2400)} cy={seeded(`hws-y${i}`, -100, 380)} r={seeded(`hws-r${i}`, 1.2, 2.6)} fill="#fff4d8" opacity={seeded(`hws-o${i}`, 0.4, 0.9)} />)}
      <circle cx={2150} cy={110} r={42} fill={day ? "#fff6c0" : "#f4f1d6"} opacity={day ? 0.8 : 1} />
      {times(10, (i) => {
        const x = -400 + i * 300 + seeded(`hwh-x${i}`, -30, 30);
        const w = seeded(`hwh-w${i}`, 160, 250);
        const h = seeded(`hwh-h${i}`, 60, 130);
        const c = day ? mix("#9db7a8", "#7e9a8a", seeded(`hwh-c${i}`, 0, 1)) : mix("#252a52", "#161a3a", seeded(`hwh-c${i}`, 0, 1));
        return (
          <g key={i}>
            <rect x={x} y={560 - h} width={w} height={h + 400} fill={c} />
            <path d={`M ${x - 10} ${560 - h} L ${x + w / 2} ${560 - h - 60} L ${x + w + 10} ${560 - h} Z`} fill={mix(c, "#0c0f24", 0.25)} />
            {!day && i % 2 === 0 && <rect x={x + w * 0.35} y={560 - h + 26} width={22} height={28} fill="#ffcf7a" opacity={0.9} />}
          </g>
        );
      })}
      {times(7, (i) => <g key={`t${i}`} fill={day ? "#5f8a5c" : "#10152e"}><rect x={-300 + i * 420 - 10} y={440} width={20} height={160} /><circle cx={-300 + i * 420} cy={430} r={110} /></g>)}
    </g>
  );

  // ---------- the wall ----------
  const wall = (
    <g>
      <defs>
        <clipPath id={g("hwall")}>
          <path clipRule="evenodd" d={`M -320 -240 H 2260 V 800 H -320 Z M ${WIN.x} ${WIN.y} H ${WIN.x + WIN.w} V ${WIN.y + WIN.h} H ${WIN.x} Z M ${DOOR.x0} ${DOOR.top} H ${DOOR.x1} V ${FLOOR + 6} H ${DOOR.x0} Z`} />
        </clipPath>
        <linearGradient id={g("hshade")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a1820" stopOpacity={0.3} /><stop offset="0.45" stopColor="#2a1820" stopOpacity={0} /><stop offset="1" stopColor="#2a1820" stopOpacity={0.14} />
        </linearGradient>
      </defs>
      <g clipPath={u("hwall")}>
        <rect x={-320} y={-240} width={2580} height={1040} fill={WALL} />
        {/* a soft pattern of tiny leaves, in a grid (never stripes) */}
        {times(30, (c) => times(6, (r) => {
          const x = -300 + c * 90 + (r % 2) * 45;
          const y = -160 + r * 110;
          return <path key={`l${c}-${r}`} d={`M ${x} ${y} q 10 -14 0 -26 q -10 12 0 26 Z`} fill="#8ea383" opacity={0.55} />;
        }))}
        <rect x={-320} y={-240} width={2580} height={1040} fill={u("hshade")} />
      </g>
      {/* wainscot, picture rail, ceiling beam */}
      <rect x={-320} y={560} width={2580} height={18} fill={WAIN} stroke={dark(WAIN, 0.4)} strokeWidth={3} />
      <rect x={-320} y={578} width={2580} height={184} fill={mix(WAIN, "#d4c6ac", 0.22)} />
      {times(17, (i) => <rect key={i} x={-300 + i * 160} y={604} width={126} height={106} rx={4} fill="none" stroke={dark(WAIN, 0.3)} strokeWidth={3} />)}
      <rect x={-320} y={734} width={2580} height={30} fill={WAIN} stroke={dark(WAIN, 0.4)} strokeWidth={3} />
      {/* window with a sill and a plant */}
      <rect x={WIN.x - 16} y={WIN.y - 16} width={WIN.w + 32} height={WIN.h + 32} rx={5} fill="none" stroke="#f6efe4" strokeWidth={32} />
      <rect x={WIN.x + WIN.w / 2 - 7} y={WIN.y} width={14} height={WIN.h} fill="#f6efe4" stroke={dark("#f6efe4", 0.4)} strokeWidth={3} />
      <rect x={WIN.x} y={WIN.y + 120} width={WIN.w} height={12} fill="#f6efe4" stroke={dark("#f6efe4", 0.4)} strokeWidth={3} />
      <Box x={WIN.x - 44} y={WIN.y + WIN.h + 14} w={WIN.w + 88} h={22} fill="#f6efe4" r={4} sw={3} shine />
      <g transform={`translate(${WIN.x + 150} ${WIN.y + WIN.h + 14})`}>
        <path d="M -24 0 L -18 -36 H 18 L 24 0 Z" {...ink("#c8553d", 3)} />
        {[-40, -20, 0, 20, 40].map((a, i) => <path key={i} d={`M 0 -36 Q ${a * 1.5} ${-80 - (i % 2) * 20} ${a * 2} ${-50 - (i % 3) * 14}`} stroke="#4f7a3f" strokeWidth={7} fill="none" strokeLinecap="round" />)}
      </g>
      {/* door frame with a sidelight: trim around the doorway */}
      <rect x={DOOR.x0 - 30} y={DOOR.top - 34} width={DOOR.x1 - DOOR.x0 + 60} height={34} {...ink("#f6efe4", 3)} />
      <rect x={DOOR.x0 - 30} y={DOOR.top} width={30} height={FLOOR - DOOR.top + 18} {...ink("#f6efe4", 3)} />
      <rect x={DOOR.x1} y={DOOR.top} width={30} height={FLOOR - DOOR.top + 18} {...ink("#f6efe4", 3)} />
      {/* family photos on the wall between window and door */}
      {[[1160, 230, 90, 120], [1270, 270, 76, 96], [1170, 390, 70, 70]].map(([x, y, w, h], i) => (
        <g key={i}>
          <rect x={x} y={y} width={w} height={h} fill="#8c5a3c" stroke={dark("#8c5a3c", 0.4)} strokeWidth={3} />
          <rect x={x + 8} y={y + 8} width={w - 16} height={h - 16} fill={["#d9c3e0", "#cfe3d0", "#f1d9b4"][i]} />
          <circle cx={x + w / 2} cy={y + h * 0.42} r={Math.min(w, h) * 0.2} fill={["#8a4f7d", "#6e8f4e", "#c8553d"][i]} />
        </g>
      ))}
    </g>
  );

  // ---------- floor with a runner ----------
  const bands = [744, 774, 808, 848, 896, 954, 1022, 1102, 1192, 1300];
  const floor = (
    <g>
      <rect x={-320} y={744} width={2580} height={560} fill={WOOD} />
      {bands.slice(0, -1).map((y, i) => {
        const h = bands[i + 1] - y;
        const gap = 130 + i * 30;
        return (
          <g key={i}>
            <rect x={-320} y={y} width={2580} height={h} fill={i % 2 ? mix(WOOD, "#6b3d26", 0.08) : mix(WOOD, "#fff0d0", 0.05)} />
            <line x1={-320} x2={2260} y1={y} y2={y} stroke={dark(WOOD, 0.4)} strokeWidth={2 + i * 0.3} opacity={0.7} />
            {times(Math.ceil(2580 / gap) + 1, (j) => {
              const x = -320 + j * gap + (i % 2 ? gap / 2 : 0) + seeded(`hplank-${i}-${j}`, -8, 8);
              return <line key={j} x1={x} x2={x} y1={y} y2={y + h} stroke={dark(WOOD, 0.4)} strokeWidth={1.6} opacity={0.45} />;
            })}
          </g>
        );
      })}
      <rect x={-320} y={744} width={2580} height={60} fill="#2a1820" opacity={0.22} />
      {/* runner: a long rug in perspective */}
      <path d="M 120 830 H 1700 L 1900 1180 H -60 Z" {...ink("#8a4f5d", 4)} />
      <path d="M 170 850 H 1660 L 1840 1160 H 10 Z" fill="none" stroke="#e5c58a" strokeWidth={5} opacity={0.8} />
      {times(10, (i) => <path key={i} d={`M ${300 + i * 150} ${880 + i * 0} l 30 20 l -30 20 l -30 -20 Z`} fill="#e5c58a" opacity={0.35} />)}
      {/* a doormat just inside the door */}
      <path d={`M ${DOOR.x0 + 20} ${FLOOR + 40} H ${DOOR.x1 - 20} L ${DOOR.x1 + 20} ${FLOOR + 90} H ${DOOR.x0 - 20} Z`} fill="#6b5236" stroke="#33261a" strokeWidth={3} />
    </g>
  );

  // ---------- the door and what is outside (stage plane: it must line up with the floor) ----------
  const doorW = DOOR.x1 - DOOR.x0;
  const porchLamp = (
    <g>
      <rect x={DOOR.x0 + 40} y={DOOR.top + 60} width={10} height={20} fill="#2c2a34" />
      <path d={`M ${DOOR.x0 + 32} ${DOOR.top + 84} H ${DOOR.x0 + 58} L ${DOOR.x0 + 64} ${DOOR.top + 112} Q ${DOOR.x0 + 45} ${DOOR.top + 124} ${DOOR.x0 + 26} ${DOOR.top + 112} Z`} fill={day ? "#f3e4b8" : "#ffe6a8"} stroke="#3a3040" strokeWidth={3} />
    </g>
  );
  const outside = (
    <g clipPath={u("clipDoor")}>
      <rect x={DOOR.x0} y={DOOR.top} width={doorW} height={FLOOR - DOOR.top} fill={u("sky")} />
      {/* porch: boards, a railing, a bush */}
      <rect x={DOOR.x0} y={FLOOR - 70} width={doorW} height={80} fill={day ? "#8b6e58" : "#4a3a38"} />
      {times(8, (i) => <line key={i} x1={DOOR.x0 + i * 44} y1={FLOOR - 70} x2={DOOR.x0 + i * 44 - 30} y2={FLOOR + 6} stroke="#2a201e" strokeWidth={3} opacity={0.6} />)}
      <rect x={DOOR.x0} y={FLOOR - 190} width={doorW} height={14} fill="#e1ded6" stroke="#6f6c66" strokeWidth={3} />
      {times(14, (i) => <rect key={i} x={DOOR.x0 + 6 + i * 22} y={FLOOR - 176} width={8} height={108} fill="#d9d6cd" stroke="#8a877f" strokeWidth={2} />)}
      <ellipse cx={DOOR.x0 + 70} cy={FLOOR - 120} rx={120} ry={90} fill={day ? "#4f7a3f" : "#14301f"} />
      {!day && <Glow uid={uid} k="porchOut" x={DOOR.x0 + 45} y={DOOR.top + 110} rx={190} ry={170} color="#ffc070" opacity={0.7} />}
      {porchLamp}
    </g>
  );

  const hall = (
    <g>
      {/* a coat rack with coats, left of the stairs end */}
      <g transform="translate(1330 744)">
        <rect x={-6} y={-380} width={12} height={380} {...ink("#6b4630", 3)} />
        <path d="M -70 -360 H 70" stroke="#6b4630" strokeWidth={8} strokeLinecap="round" />
        {[-60, -30, 0, 30, 60].map((x) => <circle key={x} cx={x} cy={-364} r={6} fill="#c9a24a" stroke="#6b5420" strokeWidth={2} />)}
        <path d="M -60 -356 Q -78 -250 -62 -170 L -26 -170 Q -34 -260 -36 -356 Z" {...ink("#7a5a4a", 3)} />
        <path d="M 30 -356 Q 14 -280 22 -190 L 62 -190 Q 66 -270 56 -356 Z" {...ink("#4f6a86", 3)} />
      </g>
      {/* console table and a mirror on the wall */}
      <g transform="translate(560 744)">
        <ellipse cx={0} cy={206} rx={190} ry={16} fill="#120a1c" opacity={0.3} />
        <rect x={-170} y={0} width={340} height={40} rx={8} {...ink("#8c5a3c", 4)} />
        <rect x={-150} y={40} width={16} height={170} rx={4} {...ink("#6b4630", 3)} />
        <rect x={134} y={40} width={16} height={170} rx={4} {...ink("#6b4630", 3)} />
        <rect x={-130} y={52} width={260} height={50} rx={6} fill="none" stroke={dark("#8c5a3c", 0.4)} strokeWidth={3} />
        <ellipse cx={0} cy={-240} rx={96} ry={136} {...ink("#d9b66b", 6)} />
        <ellipse cx={0} cy={-240} rx={80} ry={120} fill="#cfe0e6" stroke={dark("#cfe0e6", 0.4)} strokeWidth={3} />
        <path d="M -50 -300 L 20 -350 L 36 -330 L -34 -280 Z" fill="#ffffff" opacity={0.35} />
        <rect x={-130} y={-12} width={60} height={14} fill="#f0e2c4" stroke="#8a6f40" strokeWidth={2} />
        <path d="M 70 0 L 84 -60 H 126 L 140 0 Z" {...ink("#c8553d", 3)} />
        {[-24, -6, 12, 30].map((a, i) => <path key={i} d={`M 105 -60 Q ${105 + a * 1.4} ${-120 - i * 8} ${105 + a * 2} ${-80 - i * 12}`} stroke="#4f7a3f" strokeWidth={6} fill="none" strokeLinecap="round" />)}
      </g>
      {/* the stairs, going up to the left: steps, rail, a post */}
      <g>
        <path d="M -320 744 V 330 L 110 744 Z" fill={mix(WALL, "#3a2430", 0.35)} stroke={dark(WALL, 0.5)} strokeWidth={3} />
        <path d="M -320 330 L 110 744" stroke="#6b4630" strokeWidth={14} strokeLinecap="round" />
        <rect x={80} y={560} width={26} height={200} {...ink("#6b4630", 3)} />
        <circle cx={93} cy={552} r={16} {...ink("#8c5a3c", 3)} />
      </g>
      {/* door area: inside of the doorway */}
      <defs><clipPath id={g("clipDoor")}><rect x={DOOR.x0} y={DOOR.top} width={doorW} height={FLOOR - DOOR.top} /></clipPath></defs>
      {outside}
      <DoorLeaf x0={DOOR.x0} x1={DOOR.x1} top={DOOR.top} floor={FLOOR} open={open} color={day ? "#eceae4" : "#d8d6d2"} glass />
      {/* sill and light that falls on the hall floor when the door is open */}
      <rect x={DOOR.x0 - 30} y={FLOOR + 4} width={doorW + 60} height={12} fill="#c8c0ae" stroke="#7f7766" strokeWidth={3} />
    </g>
  );

  // ---------- lights ----------
  const breathe = 1 + Math.sin(frame / 45) * 0.012;
  const doorGlow = open > 0.05 ? Math.min(1, open * 2) : 0;
  const porchStrength = day ? 0.25 : 1;
  const lights = (
    <g>
      <Beam uid={uid} k="win" soften={36} points={[[WIN.x, WIN.y + 6], [WIN.x + WIN.w, WIN.y + 6], [WIN.x + WIN.w + 340, 1100], [WIN.x - 280, 1100]]} from={[WIN.x + 100, 300]} to={[WIN.x + 40, 1100]} color={day ? lv.windowColor : "#8fa8e8"} opacity={lv.window * 0.36} />
      <Glow uid={uid} k="winG" x={WIN.x + WIN.w / 2} y={WIN.y + 150} rx={330} ry={300} color={day ? lv.windowColor : "#7f9fff"} opacity={lv.window * 0.38} />
      {/* the door glass: porch light seen from inside */}
      {!day && open < 0.05 && <Glow uid={uid} k="glass" x={DOOR.x0 + doorW * 0.5} y={DOOR.top + 130} rx={200} ry={170} color="#ffc070" opacity={0.65} />}
      {/* the open door: a wedge of porch light on the floor */}
      <Beam uid={uid} k="door" soften={22} points={[[DOOR.x0 - 10, FLOOR + 18], [DOOR.x1 + 10, FLOOR + 18], [DOOR.x1 - 330, 1120], [DOOR.x0 - 420, 1120]]} from={[1630, FLOOR]} to={[1400, 1120]} color={day ? "#fff2c2" : "#ffb85e"} opacity={doorGlow * (0.45 + 0.35 * porchStrength)} />
      <Glow uid={uid} k="doorFloor" x={1560} y={FLOOR + 130} rx={360} ry={80} color={day ? "#fff2c2" : "#ffb85e"} opacity={doorGlow * 0.5} />
      {/* the hall lamps are off: the floor must still read. Moonlight lies on the floor as a hard-edged shape, a small night light
          by the coat rack throws a warm pool, and the whole floor is a little paler than the furniture standing on it. */}
      {!day && lampOn < 0.95 && (
        <g opacity={1 - lampOn}>
          <rect x={-320} y={FLOOR + 10} width={2580} height={600} fill="#9fb2ea" opacity={0.1} />
          <rect x={-320} y={FLOOR} width={2580} height={14} fill="#b8c8ff" opacity={0.28} />
          <polygon points={`${WIN.x - 30},${FLOOR + 10} ${WIN.x + WIN.w + 50},${FLOOR + 10} ${WIN.x + WIN.w + 470},1150 ${WIN.x - 330},1150`} fill="#bccbff" opacity={0.16} />
          <polygon points={`${WIN.x + WIN.w * 0.45},${FLOOR + 10} ${WIN.x + WIN.w * 0.55 + 20},${FLOOR + 10} ${WIN.x + WIN.w * 0.55 + 70},1150 ${WIN.x + WIN.w * 0.45 - 60},1150`} fill="#2a3566" opacity={0.12} />
          <ellipse cx={1180} cy={FLOOR + 90} rx={380} ry={62} fill="#ffb85e" opacity={0.22} />
          <ellipse cx={1180} cy={FLOOR + 80} rx={210} ry={34} fill="#ffd9a0" opacity={0.2} />
          <rect x={1170} y={FLOOR - 40} width={20} height={26} rx={6} fill="#ffe6a8" stroke="#3a3040" strokeWidth={3} />
        </g>
      )}
      {/* the ceiling lamp and a wall light */}
      <Glow uid={uid} k="ceil" x={700} y={140} rx={560 * breathe} ry={460 * breathe} color="#ffc46b" opacity={lampOn * 0.65} />
      <g opacity={1}>
        <rect x={696} y={-250} width={8} height={310} fill="#2c2a34" />
        <path d="M 640 110 Q 700 40 760 110 Z" fill={lampOn > 0.2 ? "#ffe6a8" : "#c9ab7c"} stroke="#3a3040" strokeWidth={4} />
      </g>
      <Glow uid={uid} k="ceilc" x={700} y={120} rx={90} ry={80} color="#fff4d0" opacity={lampOn} />
      <g>
        <rect x={1236} y={266} width={12} height={20} fill="#2c2a34" />
        <path d="M 1228 292 H 1256 L 1262 318 Q 1242 330 1222 318 Z" fill={lampOn > 0.2 ? "#ffe6a8" : "#c9ab7c"} stroke="#3a3040" strokeWidth={3} />
      </g>
      <Glow uid={uid} k="sconce" x={1242} y={310} rx={230} ry={200} color="#ffcf80" opacity={lampOn * 0.6} />
    </g>
  );
  const dim = !day ? (1 - lampOn) * 0.18 : 0;
  const veil = (
    <g>
      {dim > 0.01 && <rect x={-320} y={-240} width={2580} height={1600} fill="#0b1030" opacity={dim} style={{ mixBlendMode: "multiply" }} />}
      <Glow uid={uid} k="vceil" x={800} y={420} rx={900} ry={640} color="#ffb347" opacity={lampOn * 0.07} />
    </g>
  );

  return {
    far: [{ p: PARALLAX.far, node: far }],
    wall: [{ p: PARALLAX.wall, node: wall }],
    stage: <g>{floor}{hall}</g>,
    foreground: [],
    lights,
    veil,
  };
};
