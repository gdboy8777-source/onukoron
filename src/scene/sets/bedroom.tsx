import { seeded } from "../../shared";
import { Box, dark, ink, light, mix, times } from "../draw";
import { Glow, LIGHT } from "../light";
import { PARALLAX } from "../geometry";
import { Sky } from "../sky";
import type { SetBuilder } from "./types";

/**
 * A grandmother's bedroom. Floor line of the wall y = 744, people stand at y = 960.
 * HEIGHTS (px above the floor at y = 960): the mattress top is 150 (use `seat: 150` for `sit` and `lie` on the bed),
 * the bedside table top is 205, the lamp shade is about 330.
 * `state.lampOn` (0..1, default 1 at night and dusk): the bedside lamp. With the lamp off the room is lit by the window only.
 * `state.phone` (0..1, default 1): the phone lies on the bedside table; 0 = it was picked up.
 */
const WALL = "#5f7db2";
const WAIN = "#cdd6ea";
const WOOD = "#8a6a62";
const BED = { x0: 690, x1: 1590, top: 810 };
const WIN = { x: 200, y: 110, w: 330, h: 400 };
const TABLE = { x: 1650, w: 170, top: 755 };

export const bedroom: SetBuilder = ({ frame, mood, uid, state }) => {
  const lv = LIGHT[mood];
  const lampOn = Math.max(0, Math.min(1, state?.lampOn ?? (mood === "day" ? 0 : 1)));
  const phone = Math.max(0, Math.min(1, state?.phone ?? 1));
  const sway = Math.sin(frame / 95) * 2;

  const wall = (
    <g>
      <defs>
        <clipPath id={`${uid}bwall`}>
          <path clipRule="evenodd" d={`M -320 -240 H 2260 V 800 H -320 Z M ${WIN.x} ${WIN.y} H ${WIN.x + WIN.w} V ${WIN.y + WIN.h} H ${WIN.x} Z`} />
        </clipPath>
        <linearGradient id={`${uid}bleft`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#0c1230" stopOpacity={0.4} /><stop offset="1" stopColor="#0c1230" stopOpacity={0} /></linearGradient>
        <linearGradient id={`${uid}bshade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a2430" stopOpacity={0.28} /><stop offset="0.5" stopColor="#3a2430" stopOpacity={0} /><stop offset="1" stopColor="#3a2430" stopOpacity={0.12} />
        </linearGradient>
      </defs>
      <g clipPath={`url(#${uid}bwall)`}>
        <rect x={-320} y={-240} width={2580} height={1040} fill={WALL} />
        {/* a darker left half: the lamp only lights the right half of the room */}
        <rect x={-320} y={-240} width={1500} height={1040} fill={`url(#${uid}bleft)`} />
        <rect x={-320} y={-240} width={2580} height={1040} fill={`url(#${uid}bshade)`} />
      </g>
      {/* dado rail and wainscot */}
      <rect x={-320} y={578} width={2580} height={20} fill={WAIN} stroke={dark(WAIN, 0.4)} strokeWidth={3} />
      <rect x={-320} y={598} width={2580} height={160} fill={mix(WAIN, "#d9c9b0", 0.25)} />
      {times(16, (i) => <rect key={i} x={-300 + i * 170} y={622} width={140} height={100} rx={4} fill="none" stroke={dark(WAIN, 0.3)} strokeWidth={3} />)}
      <rect x={-320} y={730} width={2580} height={32} fill={WAIN} stroke={dark(WAIN, 0.4)} strokeWidth={3} />
      {/* window: frame, sill, bars */}
      <rect x={WIN.x - 18} y={WIN.y - 18} width={WIN.w + 36} height={WIN.h + 36} rx={6} fill="none" stroke="#f6efe4" strokeWidth={36} />
      <rect x={WIN.x - 36} y={WIN.y - 36} width={WIN.w + 72} height={WIN.h + 72} rx={10} fill="none" stroke={dark("#f6efe4", 0.4)} strokeWidth={3} />
      <rect x={WIN.x + WIN.w / 2 - 8} y={WIN.y} width={16} height={WIN.h} fill="#f6efe4" stroke={dark("#f6efe4", 0.4)} strokeWidth={3} />
      <rect x={WIN.x} y={WIN.y + 150} width={WIN.w} height={14} fill="#f6efe4" stroke={dark("#f6efe4", 0.4)} strokeWidth={3} />
      <Box x={WIN.x - 60} y={WIN.y + WIN.h + 20} w={WIN.w + 120} h={26} fill="#f6efe4" r={4} sw={3} shine />
      {/* a small plant and a candle on the sill */}
      <g transform={`translate(${WIN.x + 70} ${WIN.y + WIN.h + 20})`}>
        <path d="M -22 0 L -17 -34 H 17 L 22 0 Z" {...ink("#b5654a", 3)} />
        {[-30, -12, 8, 28].map((a, i) => <path key={i} d={`M 0 -34 Q ${a * 1.6} ${-70 - i * 6} ${a * 2.2} ${-40 - i * 10}`} stroke="#4f7a3f" strokeWidth={6} fill="none" strokeLinecap="round" />)}
      </g>
      {/* curtains */}
      {[WIN.x - 120, WIN.x + WIN.w + 30].map((x0, side) => (
        <g key={`c${side}`}>
          {times(4, (i) => {
            const fx = x0 + i * 22;
            const s = sway * (side ? -1 : 1) * (0.4 + i * 0.12);
            return <path key={i} d={`M ${fx} -250 L ${fx + 22} -250 L ${fx + 22 + s} 560 L ${fx + s} 560 Z`} fill={i % 2 ? "#4a63a0" : "#384c84"} stroke={dark("#384c84", 0.4)} strokeWidth={2} />;
          })}
          <path d={`M ${x0 - 2} 330 Q ${x0 + 44} 358 ${x0 + 90} 330 L ${x0 + 90} 356 Q ${x0 + 44} 384 ${x0 - 2} 356 Z`} fill="#9fb0d4" stroke={dark("#9fb0d4", 0.45)} strokeWidth={3} />
        </g>
      ))}
      <rect x={WIN.x - 170} y={36} width={WIN.w + 340} height={14} rx={7} fill="#5e3b2c" stroke={dark("#5e3b2c", 0.4)} strokeWidth={3} />
      {/* pictures above the bed: a big one and two small ones */}
      <g>
        <rect x={1130} y={110} width={300} height={210} fill="#6b4630" stroke={dark("#6b4630", 0.4)} strokeWidth={4} />
        <rect x={1148} y={128} width={264} height={174} fill="#d8c9b0" />
        <circle cx={1280} cy={208} r={44} fill="#e2a93b" />
        <path d="M 1148 302 V 258 Q 1220 200 1280 258 Q 1340 204 1412 258 V 302 Z" fill="#7c9a6b" />
        <path d="M 1148 302 V 278 Q 1230 246 1310 286 Q 1360 260 1412 282 V 302 Z" fill="#4f7a8f" />
        {/* a dresser with a mirror and a photo, behind the bed */}
        <rect x={770} y={330} width={230} height={270} rx={60} fill="#8a6a4e" stroke="#3a2820" strokeWidth={4} />
        <rect x={788} y={348} width={194} height={234} rx={48} fill="#5873ae" />
        <polygon points="800,346 850,346 800,470" fill="#7f9ad0" opacity={0.35} />
        <polygon points="880,346 902,346 800,584 786,584 786,566" fill="#7f9ad0" opacity={0.18} />
        <rect x={700} y={618} width={370} height={130} rx={6} fill="#6e4a3c" stroke="#2f2020" strokeWidth={4} />
        <rect x={700} y={618} width={370} height={16} fill="#8a6050" stroke="#2f2020" strokeWidth={3} />
        <rect x={930} y={634} width={140} height={114} fill="#4a3228" opacity={0.55} />
        {[0, 1].map((r) => [0, 1].map((c) => <g key={`${r}${c}`}><rect x={714 + c * 178} y={646 + r * 52} width={166} height={44} rx={4} fill="none" stroke="#3a2620" strokeWidth={3} /><circle cx={797 + c * 178} cy={668 + r * 52} r={6} fill="#c9a86a" stroke="#6b5420" strokeWidth={2} /></g>))}
        <g><rect x={720} y={566} width={46} height={52} fill="#7a5a44" stroke="#2f2020" strokeWidth={3} /><rect x={727} y={573} width={32} height={38} fill="#c9b7d8" /><circle cx={743} cy={588} r={8} fill="#7a5a8a" /></g>
      </g>
      {/* a framed photo shelf with books on the right */}
      <rect x={1930} y={330} width={260} height={16} rx={4} {...ink("#8c5a3c", 3)} />
      {["#c8553d", "#e2a93b", "#3f6f8c", "#6e8f4e"].map((c, i) => <rect key={i} x={1950 + i * 26} y={330 - 70 + (i % 2) * 8} width={22} height={70 - (i % 2) * 8} {...ink(c, 2.5)} />)}
    </g>
  );

  // ---------- floor with a rug ----------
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
              const x = -320 + j * gap + (i % 2 ? gap / 2 : 0) + seeded(`bplank-${i}-${j}`, -8, 8);
              return <line key={j} x1={x} x2={x} y1={y} y2={y + h} stroke={dark(WOOD, 0.4)} strokeWidth={1.6} opacity={0.45} />;
            })}
          </g>
        );
      })}
      <rect x={-320} y={744} width={2580} height={60} fill="#2a1820" opacity={0.22} />
      {/* oval rug in front of the bed */}
      <ellipse cx={1130} cy={1030} rx={560} ry={110} {...ink("#4f7a8f", 4)} />
      <ellipse cx={1130} cy={1030} rx={500} ry={90} fill="none" stroke="#e5c58a" strokeWidth={6} opacity={0.8} />
      <ellipse cx={1130} cy={1030} rx={420} ry={72} fill="none" stroke="#e8d9c0" strokeWidth={3} opacity={0.55} strokeDasharray="12 10" />
    </g>
  );

  // ---------- the bed (side view, long side to the viewer) ----------
    const bed = (
    <g>
      <ellipse cx={1140} cy={960} rx={500} ry={26} fill="#120a1c" opacity={0.3} />
      {/* legs, footboard, headboard */}
      {[BED.x0 + 14, BED.x1 - 54].map((x) => <rect key={x} x={x} y={900} width={40} height={60} rx={6} {...ink("#6b4630", 3)} />)}
      <rect x={BED.x0 - 10} y={700} width={46} height={250} rx={10} {...ink("#7d5236", 4)} />
      <rect x={BED.x1 - 20} y={380} width={64} height={570} rx={14} {...ink("#7d5236", 4)} />
      <path d={`M ${BED.x1 - 10} 400 Q ${BED.x1 + 12} 380 ${BED.x1 + 34} 400 V 560 H ${BED.x1 - 10} Z`} fill={light("#7d5236", 0.15)} opacity={0.6} />
      <rect x={BED.x1 + 4} y={430} width={14} height={400} rx={6} fill={light("#7d5236", 0.3)} opacity={0.5} />
      {/* bed frame side */}
      <rect x={BED.x0 + 8} y={BED.top + 60} width={BED.x1 - BED.x0 - 20} height={72} rx={8} {...ink("#8c5a3c", 4)} />
      <rect x={BED.x0 + 24} y={BED.top + 70} width={BED.x1 - BED.x0 - 52} height={10} fill={light("#8c5a3c", 0.3)} opacity={0.6} />
      {/* mattress */}
      <rect x={BED.x0 + 14} y={BED.top - 6} width={BED.x1 - BED.x0 - 36} height={70} rx={22} {...ink("#f1e8d8", 4)} />
      {/* the blanket: thick, with a wavy top, folds with a dark and a light side, and a hem that hangs over the side */}
      <path d={`M ${BED.x0 + 20} ${BED.top + 4} C ${BED.x0 + 90} ${BED.top - 38} ${BED.x0 + 170} ${BED.top - 16} ${BED.x0 + 250} ${BED.top - 30} S ${BED.x0 + 410} ${BED.top - 38} ${BED.x0 + 490} ${BED.top - 26} S ${BED.x0 + 570} ${BED.top - 18} ${BED.x0 + 600} ${BED.top - 6} V ${BED.top + 122} Q ${BED.x0 + 540} ${BED.top + 140} ${BED.x0 + 470} ${BED.top + 122} Q ${BED.x0 + 380} ${BED.top + 142} ${BED.x0 + 290} ${BED.top + 120} Q ${BED.x0 + 160} ${BED.top + 138} ${BED.x0 + 20} ${BED.top + 112} Z`} {...ink("#6e83b0", 4)} />
      {/* lit top: a hard-edged lighter band; shade: a darker band at the hem */}
      <path d={`M ${BED.x0 + 24} ${BED.top + 2} C ${BED.x0 + 90} ${BED.top - 36} ${BED.x0 + 170} ${BED.top - 14} ${BED.x0 + 250} ${BED.top - 28} S ${BED.x0 + 410} ${BED.top - 36} ${BED.x0 + 490} ${BED.top - 24} S ${BED.x0 + 570} ${BED.top - 16} ${BED.x0 + 596} ${BED.top - 4} V ${BED.top + 14} C ${BED.x0 + 500} ${BED.top + 8} ${BED.x0 + 380} ${BED.top + 20} ${BED.x0 + 250} ${BED.top + 8} S ${BED.x0 + 90} ${BED.top + 24} ${BED.x0 + 24} ${BED.top + 20} Z`} fill="#8ea3cf" />
      <path d={`M ${BED.x0 + 20} ${BED.top + 84} Q ${BED.x0 + 160} ${BED.top + 100} ${BED.x0 + 290} ${BED.top + 88} Q ${BED.x0 + 380} ${BED.top + 104} ${BED.x0 + 470} ${BED.top + 90} Q ${BED.x0 + 540} ${BED.top + 100} ${BED.x0 + 600} ${BED.top + 88} V ${BED.top + 122} Q ${BED.x0 + 540} ${BED.top + 140} ${BED.x0 + 470} ${BED.top + 122} Q ${BED.x0 + 380} ${BED.top + 142} ${BED.x0 + 290} ${BED.top + 120} Q ${BED.x0 + 160} ${BED.top + 138} ${BED.x0 + 20} ${BED.top + 112} Z`} fill="#4f6290" />
      {[[70, 14, 96], [190, 6, 100], [330, 2, 104], [450, 8, 100], [540, 4, 94]].map(([x, y0, y1], i) => (
        <g key={i}>
          <path d={`M ${BED.x0 + x} ${BED.top + y0} Q ${BED.x0 + x + 26} ${BED.top + 50} ${BED.x0 + x - 8} ${BED.top + y1}`} stroke="#43557f" strokeWidth={5} fill="none" strokeLinecap="round" />
          <path d={`M ${BED.x0 + x + 9} ${BED.top + y0 + 6} Q ${BED.x0 + x + 34} ${BED.top + 50} ${BED.x0 + x + 3} ${BED.top + y1 - 6}`} stroke="#a3b6dc" strokeWidth={3.5} fill="none" strokeLinecap="round" opacity={0.8} />
        </g>
      ))}
      <path d={`M ${BED.x0 + 600} ${BED.top - 6} V ${BED.top + 60} L ${BED.x0 + 640} ${BED.top + 56} V ${BED.top - 2} Z`} fill="#dfe6f4" stroke="#6c7aa0" strokeWidth={3} />
      {/* two plump pillows, the lit one behind */}
      <path d={`M ${BED.x1 - 230} ${BED.top - 8} Q ${BED.x1 - 246} ${BED.top - 72} ${BED.x1 - 170} ${BED.top - 88} Q ${BED.x1 - 80} ${BED.top - 100} ${BED.x1 - 24} ${BED.top - 70} Q ${BED.x1 - 4} ${BED.top - 40} ${BED.x1 - 22} ${BED.top - 6} Q ${BED.x1 - 130} ${BED.top + 8} ${BED.x1 - 230} ${BED.top - 8} Z`} {...ink("#e6ebf6", 4)} />
      <path d={`M ${BED.x1 - 110} ${BED.top - 92} Q ${BED.x1 - 40} ${BED.top - 96} ${BED.x1 - 24} ${BED.top - 70} Q ${BED.x1 - 4} ${BED.top - 40} ${BED.x1 - 22} ${BED.top - 6} Q ${BED.x1 - 70} ${BED.top + 2} ${BED.x1 - 100} ${BED.top - 4} Q ${BED.x1 - 70} ${BED.top - 50} ${BED.x1 - 110} ${BED.top - 92} Z`} fill="#b9c4de" />
      <path d={`M ${BED.x1 - 210} ${BED.top - 46} Q ${BED.x1 - 150} ${BED.top - 62} ${BED.x1 - 90} ${BED.top - 44}`} stroke="#aab6d4" strokeWidth={3} fill="none" />
      <path d={`M ${BED.x1 - 330} ${BED.top - 6} Q ${BED.x1 - 346} ${BED.top - 48} ${BED.x1 - 290} ${BED.top - 56} Q ${BED.x1 - 220} ${BED.top - 62} ${BED.x1 - 196} ${BED.top - 36} Q ${BED.x1 - 186} ${BED.top - 10} ${BED.x1 - 206} ${BED.top - 2} Q ${BED.x1 - 270} ${BED.top + 6} ${BED.x1 - 330} ${BED.top - 6} Z`} {...ink("#cfd8ec", 4)} />
      <path d={`M ${BED.x1 - 250} ${BED.top - 56} Q ${BED.x1 - 200} ${BED.top - 58} ${BED.x1 - 196} ${BED.top - 36} Q ${BED.x1 - 186} ${BED.top - 10} ${BED.x1 - 206} ${BED.top - 2} Q ${BED.x1 - 230} ${BED.top - 20} ${BED.x1 - 250} ${BED.top - 56} Z`} fill="#a4b0cf" />
    </g>
  );

  // ---------- bedside table with the lamp ----------
  const lampShade = lampOn > 0.2 ? "#ffe2a8" : "#c9ab7c";
  const table = (
    <g>
      <ellipse cx={TABLE.x + TABLE.w / 2} cy={942} rx={TABLE.w / 2 + 16} ry={14} fill="#120a1c" opacity={0.3} />
      <rect x={TABLE.x} y={TABLE.top} width={TABLE.w} height={190} rx={8} {...ink("#8c5a3c", 4)} />
      <rect x={TABLE.x - 8} y={TABLE.top - 12} width={TABLE.w + 16} height={22} rx={6} {...ink("#a06c48", 4)} />
      <rect x={TABLE.x + 16} y={TABLE.top + 30} width={TABLE.w - 32} height={70} rx={6} fill="none" stroke={dark("#8c5a3c", 0.4)} strokeWidth={3} />
      <circle cx={TABLE.x + TABLE.w / 2} cy={TABLE.top + 66} r={7} fill="#e5c58a" stroke="#6b5420" strokeWidth={2} />
      <rect x={TABLE.x + 16} y={TABLE.top + 120} width={TABLE.w - 32} height={52} rx={6} fill="none" stroke={dark("#8c5a3c", 0.4)} strokeWidth={3} />
      <rect x={TABLE.x + 10} y={940} width={20} height={14} fill="#6b4630" />
      <rect x={TABLE.x + TABLE.w - 30} y={940} width={20} height={14} fill="#6b4630" />
      {/* the lamp */}
      <ellipse cx={TABLE.x + 58} cy={TABLE.top - 14} rx={34} ry={9} {...ink("#6e8f8a", 3)} />
      <rect x={TABLE.x + 52} y={TABLE.top - 150} width={12} height={136} rx={5} {...ink("#6e8f8a", 3)} />
      <path d={`M ${TABLE.x + 4} ${TABLE.top - 140} L ${TABLE.x + 34} ${TABLE.top - 220} H ${TABLE.x + 84} L ${TABLE.x + 112} ${TABLE.top - 140} Z`} fill={lampShade} stroke={dark("#c9ab7c", 0.45)} strokeWidth={4} strokeLinejoin="round" />
      {/* the phone lying on the table, dark screen up */}
      {phone > 0.5 && (
        <g transform={`translate(${TABLE.x + 112} ${TABLE.top - 12})`}>
          <path d="M 0 0 L 36 -2 L 38 -10 L 4 -12 Z" {...ink("#2c3140", 2.5)} />
          <path d="M 6 -3 L 32 -4.5 L 33 -9 L 8 -10 Z" fill="#9fd4ff" opacity={0.75} />
        </g>
      )}
      <g transform={`translate(${TABLE.x - 4} ${TABLE.top - 10})`}>
        <rect x={0} y={-26} width={96} height={16} fill="#6e6a42" stroke="#2f2a18" strokeWidth={3} />
        <rect x={4} y={-24} width={88} height={5} fill="#d9d2b0" />
        <rect x={10} y={-42} width={84} height={16} fill="#8a7a4a" stroke="#2f2a18" strokeWidth={3} />
      </g>
      {/* a glass of water */}
      <g transform={`translate(${TABLE.x + 142} ${TABLE.top - 12})`}>
        <path d="M -9 0 L -11 -32 H 11 L 9 0 Z" fill="#cfe7f0" stroke="#7aa0b0" strokeWidth={2.5} opacity={0.9} />
      </g>
    </g>
  );

  // ---------- light ----------
  const breathe = 1 + Math.sin(frame / 50) * 0.01;
  const lx = TABLE.x + 58;
  const ly = TABLE.top - 160;
  const lights = (
    <g>
      {/* moonlight from the window: a pale shape on the wall and one on the floor, hard edges */}
      <polygon points="250,790 590,790 800,1150 60,1150" fill="#a9c0ff" opacity={mood === "day" ? 0 : 0.1} />
      <polygon points="250,790 262,790 100,1150 60,1150" fill="#a9c0ff" opacity={mood === "day" ? 0 : 0.06} />
      {/* the lamp lights the right half of the wall: a wide shape with a hard edge and a smaller, brighter one */}
      <polygon points={`${lx - 36},${ly - 70} ${lx + 36},${ly - 70} ${lx + 150},-60 ${lx - 330},-60`} fill="#ffc070" opacity={lampOn * 0.1} />
      <polygon points={`${lx - 40},${ly + 20} ${lx + 40},${ly + 20} ${lx + 90},740 ${lx - 330},740`} fill="#ffc070" opacity={lampOn * 0.07} />
      <Glow uid={uid} k="win" x={WIN.x + WIN.w / 2} y={WIN.y + 200} rx={420} ry={380} color={mood === "night" ? "#7f9fff" : lv.windowColor} opacity={lv.window * 0.4} />
      <Glow uid={uid} k="lamp" x={lx} y={ly} rx={520 * breathe} ry={420 * breathe} color="#ffb85e" opacity={lampOn * 0.95} />
      <Glow uid={uid} k="lampc" x={lx} y={ly + 10} rx={90} ry={90} color="#fff1c8" opacity={lampOn} />
      <Glow uid={uid} k="lampTable" x={lx - 40} y={TABLE.top} rx={300} ry={60} color="#ffc070" opacity={lampOn * 0.6} />
      {phone > 0.5 && <Glow uid={uid} k="phone" x={TABLE.x + 130} y={TABLE.top - 24} rx={70} ry={34} color="#9fd4ff" opacity={mood === "day" ? 0 : 0.8} />}
    </g>
  );
  // With the lamp off, the room is dark where the window does not reach (a soft, weak shade over everything).
  const dim = mood !== "day" ? (1 - lampOn) * 0.3 : 0;
  const veil = (
    <g>
      {dim > 0.01 && <rect x={-320} y={-240} width={2580} height={1600} fill="#0b1030" opacity={dim} style={{ mixBlendMode: "multiply" }} />}
      <Glow uid={uid} k="vlamp" x={lx} y={ly} rx={800} ry={620} color="#ffb347" opacity={lampOn * 0.08} />
    </g>
  );

  return {
    far: [{ p: PARALLAX.far, node: <Sky uid={uid} mood={mood} frame={frame} horizon={470} /> }],
    wall: [{ p: PARALLAX.wall, node: wall }],
    stage: <g>{floor}{bed}{table}</g>,
    foreground: [],
    lights,
    veil,
  };
};
