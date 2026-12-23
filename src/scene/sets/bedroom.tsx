import { seeded } from "../../shared";
import { Box, dark, ink, light, mix, times } from "../draw";
import { Beam, Glow, LIGHT } from "../light";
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
const WALL = "#d3b3a6";
const WAIN = "#efe4d2";
const WOOD = "#9a6a49";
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
        <linearGradient id={`${uid}bshade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3a2430" stopOpacity={0.28} /><stop offset="0.5" stopColor="#3a2430" stopOpacity={0} /><stop offset="1" stopColor="#3a2430" stopOpacity={0.12} />
        </linearGradient>
      </defs>
      <g clipPath={`url(#${uid}bwall)`}>
        <rect x={-320} y={-240} width={2580} height={1040} fill={WALL} />
        {/* small flowers in rows */}
        {times(26, (c) => times(6, (r) => {
          const x = -290 + c * 100 + (r % 2) * 50;
          const y = -170 + r * 112;
          return (
            <g key={`f${c}-${r}`} opacity={0.5} transform={`translate(${x} ${y})`}>
              {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={0} cy={-9} rx={4.5} ry={8} fill="#b9807a" transform={`rotate(${a})`} />)}
              <circle r={3.5} fill="#e5c58a" />
            </g>
          );
        }))}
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
            return <path key={i} d={`M ${fx} -250 L ${fx + 22} -250 L ${fx + 22 + s} 560 L ${fx + s} 560 Z`} fill={i % 2 ? "#c58f8a" : "#a97069"} stroke={dark("#a97069", 0.4)} strokeWidth={2} />;
          })}
          <path d={`M ${x0 - 2} 330 Q ${x0 + 44} 358 ${x0 + 90} 330 L ${x0 + 90} 356 Q ${x0 + 44} 384 ${x0 - 2} 356 Z`} fill="#e5c58a" stroke={dark("#e5c58a", 0.45)} strokeWidth={3} />
        </g>
      ))}
      <rect x={WIN.x - 170} y={36} width={WIN.w + 340} height={14} rx={7} fill="#5e3b2c" stroke={dark("#5e3b2c", 0.4)} strokeWidth={3} />
      {/* pictures above the bed: a big one and two small ones */}
      <g>
        <rect x={1000} y={150} width={300} height={210} fill="#6b4630" stroke={dark("#6b4630", 0.4)} strokeWidth={4} />
        <rect x={1018} y={168} width={264} height={174} fill="#f1e2c4" />
        <circle cx={1150} cy={248} r={44} fill="#e2a93b" />
        <path d="M 1018 342 V 298 Q 1090 240 1150 298 Q 1210 244 1282 298 V 342 Z" fill="#7c9a6b" />
        <path d="M 1018 342 V 318 Q 1100 286 1180 326 Q 1230 300 1282 322 V 342 Z" fill="#4f7a8f" />
        {[[780, 210], [870, 250]].map(([x, y], i) => (
          <g key={i}>
            <rect x={x} y={y} width={66} height={84} fill="#8c5a3c" stroke={dark("#8c5a3c", 0.4)} strokeWidth={3} />
            <rect x={x + 8} y={y + 8} width={50} height={68} fill={i ? "#e0d0e4" : "#d4e4d3"} />
            <circle cx={x + 33} cy={y + 34} r={12} fill={i ? "#8a4f7d" : "#6e8f4e"} />
          </g>
        ))}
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
  const patch = ["#9c5a6a", "#c88f6e", "#7d8fae", "#d9b66b"];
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
      {/* patchwork quilt, hanging over the side */}
      <path d={`M ${BED.x0 + 20} ${BED.top - 4} H ${BED.x1 - 300} V ${BED.top + 126} Q ${BED.x1 - 380} ${BED.top + 140} ${BED.x1 - 460} ${BED.top + 122} Q ${BED.x1 - 600} ${BED.top + 140} ${BED.x1 - 720} ${BED.top + 118} Q ${BED.x1 - 800} ${BED.top + 130} ${BED.x0 + 20} ${BED.top + 112} Z`} {...ink("#c88f6e", 4)} />
      {times(9, (i) => (
        <path key={i} d={`M ${BED.x0 + 20 + i * 62} ${BED.top - 2} h 62 v 118 h -62 Z`} fill={patch[i % 4]} opacity={0.55} stroke={dark(patch[i % 4], 0.4)} strokeWidth={2} clipPath={`url(#${uid}quilt)`} />
      ))}
      <defs><clipPath id={`${uid}quilt`}><rect x={BED.x0 + 20} y={BED.top - 4} width={BED.x1 - 300 - BED.x0 - 20} height={126} /></clipPath></defs>
      <path d={`M ${BED.x0 + 20} ${BED.top + 20} Q ${BED.x0 + 300} ${BED.top + 4} ${BED.x1 - 300} ${BED.top + 20}`} stroke={light("#c88f6e", 0.5)} strokeWidth={5} fill="none" opacity={0.7} />
      {/* two pillows */}
      <ellipse cx={BED.x1 - 130} cy={BED.top - 26} rx={110} ry={36} {...ink("#f6efe4", 4)} />
      <ellipse cx={BED.x1 - 150} cy={BED.top - 38} rx={70} ry={16} fill="#ffffff" opacity={0.45} />
      <ellipse cx={BED.x1 - 190} cy={BED.top - 12} rx={96} ry={30} {...ink("#e3d3c6", 4)} />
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
      {/* a glass of water and a small book */}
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
      <Beam uid={uid} k="moon" soften={40} points={[[WIN.x, WIN.y + 6], [WIN.x + WIN.w, WIN.y + 6], [WIN.x + WIN.w + 400, 1100], [WIN.x - 360, 1100]]} from={[WIN.x + 150, 300]} to={[WIN.x + 100, 1100]} color={mood === "night" ? "#8fa8e8" : lv.windowColor} opacity={lv.window * 0.38} />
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
