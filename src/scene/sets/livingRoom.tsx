import type { ReactElement } from "react";
import { seeded } from "../../shared";
import { Box, ContactShadow, Curtain, FloorShadow, Stitch, Weave, WoodGrain, dark, ink, light, mix, times } from "../draw";
import { Beam, Glow, LIGHT } from "../light";
import { PARALLAX } from "../geometry";
import { Sky } from "../sky";
import type { SetBuilder } from "./types";

// Original palette: peach wall, olive panels, wine sofa, navy rug.
const WALL = "#f0d5b8";
const PANEL = "#7f9262";
const WOOD = "#b47a4e";
const WINE = "#9c4552";
const NAVY = "#34456d";
const BOOKS = ["#c8553d", "#e2a93b", "#3f6f8c", "#6e8f4e", "#8a4f7d", "#f0e2c4", "#2f4a63", "#d98a5f"];
const WIN = { x: 1330, y: 90, w: 420, h: 470 };

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const livingRoom: SetBuilder = ({ frame, mood, uid }) => {
  const lv = LIGHT[mood];
  const lampLit = lv.lamp > 0.2;

  // ---------- back wall ----------
  const wall = (
    <g>
      <path
        fillRule="evenodd"
        fill={WALL}
        d={`M -320 -240 H 2260 V 800 H -320 Z M ${WIN.x} ${WIN.y} H ${WIN.x + WIN.w} V ${WIN.y + WIN.h} H ${WIN.x} Z`}
      />
      {/* wallpaper stripes and small diamonds: clipped, so none of them lies over the window */}
      <defs>
        <clipPath id={`${uid}wallclip`} clipRule="evenodd">
          <path clipRule="evenodd" d={`M -320 -240 H 2260 V 800 H -320 Z M ${WIN.x} ${WIN.y} H ${WIN.x + WIN.w} V ${WIN.y + WIN.h} H ${WIN.x} Z`} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${uid}wallclip)`}>
      {times(44, (i) => <rect key={`s${i}`} x={-320 + i * 60} y={-240} width={30} height={800} fill={mix(WALL, "#e2bf9c", 0.5)} opacity={0.55} />)}
      {times(22, (c) => times(5, (r) => {
        const cx = -290 + c * 120 + (r % 2) * 60;
        const cy = -150 + r * 130;
        return <path key={`d${c}-${r}`} d={`M ${cx} ${cy - 16} L ${cx + 11} ${cy} L ${cx} ${cy + 16} L ${cx - 11} ${cy} Z`} fill="#d6a47c" opacity={0.5} />;
      }))}
      </g>
      {/* shadow under the picture rail */}
      <rect x={-320} y={572} width={2580} height={40} fill="#2a1820" opacity={0.08} />
      {/* olive panelling */}
      <rect x={-320} y={556} width={2580} height={200} fill={PANEL} />
      {times(15, (i) => (
        <g key={`p${i}`}>
          <rect x={-300 + i * 180} y={594} width={150} height={118} rx={4} fill={mix(PANEL, "#000000", 0.06)} stroke={dark(PANEL, 0.35)} strokeWidth={3} />
          <rect x={-296 + i * 180} y={598} width={142} height={6} fill={light(PANEL, 0.3)} opacity={0.6} />
        </g>
      ))}
      <rect x={-320} y={546} width={2580} height={22} fill="#8c5a3c" stroke={dark("#8c5a3c", 0.45)} strokeWidth={3} />
      <rect x={-320} y={548} width={2580} height={6} fill={light("#8c5a3c", 0.35)} opacity={0.6} />
      <rect x={-320} y={706} width={2580} height={44} fill="#5e3b2c" stroke={dark("#5e3b2c", 0.4)} strokeWidth={3} />
      <rect x={-320} y={709} width={2580} height={6} fill={light("#5e3b2c", 0.3)} opacity={0.5} />

      {/* window frame, sill and glass shine */}
      <g>
        <rect x={WIN.x - 16} y={WIN.y - 16} width={WIN.w + 32} height={WIN.h + 32} rx={6} fill="none" stroke="#f6efe4" strokeWidth={32} />
        <rect x={WIN.x - 32} y={WIN.y - 32} width={WIN.w + 64} height={WIN.h + 64} rx={10} fill="none" stroke={dark("#f6efe4", 0.4)} strokeWidth={3} />
        <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} fill="none" stroke={dark("#f6efe4", 0.4)} strokeWidth={3} />
        <rect x={WIN.x + WIN.w / 2 - 8} y={WIN.y} width={16} height={WIN.h} fill="#f6efe4" stroke={dark("#f6efe4", 0.4)} strokeWidth={3} />
        <rect x={WIN.x} y={WIN.y + 170} width={WIN.w} height={16} fill="#f6efe4" stroke={dark("#f6efe4", 0.4)} strokeWidth={3} />
        <path d={`M ${WIN.x + 40} ${WIN.y + WIN.h} L ${WIN.x + 150} ${WIN.y} L ${WIN.x + 200} ${WIN.y} L ${WIN.x + 90} ${WIN.y + WIN.h} Z`} fill="#ffffff" opacity={0.1} />
        <path d={`M ${WIN.x + 250} ${WIN.y + WIN.h} L ${WIN.x + 330} ${WIN.y} L ${WIN.x + 360} ${WIN.y} L ${WIN.x + 280} ${WIN.y + WIN.h} Z`} fill="#ffffff" opacity={0.08} />
        <Box x={WIN.x - 56} y={WIN.y + WIN.h + 14} w={WIN.w + 112} h={26} fill="#f6efe4" r={4} sw={3} shine />
      </g>

      {/* curtains with a small sway */}
      {[1230, 1752].map((x0, side) => (
        <g key={`c${side}`}>
          <Curtain x={x0} y={-250} w={112} h={970} fill="#869548" folds={7} frame={frame} sway={side ? -1.2 : 1.2} seed={`lc${side}`} rod={false} />
          <rect x={x0} y={-250} width={112} height={970} fill="none" stroke={dark("#869548", 0.4)} strokeWidth={2.5} />
          <path d={`M ${x0 - 2} 420 Q ${x0 + 55} 450 ${x0 + 112} 420 L ${x0 + 112} 450 Q ${x0 + 55} 480 ${x0 - 2} 450 Z`} fill="#e2a93b" stroke={dark("#e2a93b", 0.45)} strokeWidth={3} />
        </g>
      ))}
      <rect x={1180} y={30} width={730} height={14} rx={7} fill="#5e3b2c" stroke={dark("#5e3b2c", 0.4)} strokeWidth={3} />
      <circle cx={1180} cy={37} r={14} fill="#e2a93b" stroke={dark("#e2a93b", 0.45)} strokeWidth={3} />
      <circle cx={1910} cy={37} r={14} fill="#e2a93b" stroke={dark("#e2a93b", 0.45)} strokeWidth={3} />

      {/* picture above the sofa */}
      <g>
        <rect x={420} y={150} width={360} height={250} fill="#6b4630" stroke={dark("#6b4630", 0.4)} strokeWidth={4} />
        <rect x={440} y={170} width={320} height={210} fill="#f4e6c9" stroke={dark("#6b4630", 0.4)} strokeWidth={3} />
        <circle cx={600} cy={290} r={64} fill="#e2a93b" />
        <path d="M 440 380 V 330 Q 520 250 600 330 Q 680 250 760 330 V 380 Z" fill="#c8553d" />
        <path d="M 440 380 V 350 Q 540 300 640 360 Q 700 320 760 350 V 380 Z" fill="#3f6f8c" />
        <rect x={440} y={170} width={320} height={12} fill="#ffffff" opacity={0.25} />
      </g>
      {/* two small frames and a clock */}
      {[[920, 210], [1010, 240]].map(([x, y], i) => (
        <g key={`f${i}`}>
          <rect x={x} y={y} width={70} height={90} fill="#8c5a3c" stroke={dark("#8c5a3c", 0.4)} strokeWidth={3} />
          <rect x={x + 8} y={y + 8} width={54} height={74} fill={i ? "#d9c3e0" : "#cfe3d0"} />
          <circle cx={x + 35} cy={y + 36} r={13} fill={i ? "#8a4f7d" : "#6e8f4e"} />
          <path d={`M ${x + 8} ${y + 82} Q ${x + 35} ${y + 50} ${x + 62} ${y + 82} Z`} fill={i ? "#8a4f7d" : "#6e8f4e"} />
        </g>
      ))}
      <g transform="translate(1120 200)">
        <circle r={58} fill="#f4ead2" stroke="#6b4630" strokeWidth={7} />
        <circle r={58} fill="none" stroke={dark("#6b4630", 0.4)} strokeWidth={2} />
        {times(12, (i) => <rect key={i} x={-2} y={-50} width={4} height={i % 3 ? 7 : 12} fill="#6b4630" transform={`rotate(${i * 30})`} />)}
        <line x1={0} y1={0} x2={0} y2={-30} stroke="#3a2418" strokeWidth={5} strokeLinecap="round" transform={`rotate(${(frame / 60) * 0.5 + 60})`} />
        <line x1={0} y1={0} x2={0} y2={-42} stroke="#3a2418" strokeWidth={3.5} strokeLinecap="round" transform={`rotate(${(frame / 60) * 6 + 200})`} />
        <line x1={0} y1={8} x2={0} y2={-46} stroke="#c8553d" strokeWidth={2} strokeLinecap="round" transform={`rotate(${(frame / 60) * 6 * 60 * 0.1 + 10})`} />
        <circle r={5} fill="#c8553d" />
      </g>
      <rect x={255} y={470} width={34} height={50} rx={6} fill="#f6efe4" stroke={dark("#f6efe4", 0.4)} strokeWidth={3} />
      <rect x={265} y={480} width={14} height={14} rx={3} fill="#dccdb8" />
    </g>
  );

  // ---------- floor ----------
  const bands = [744, 772, 806, 846, 894, 952, 1020, 1100, 1190, 1300];
  const floor = (
    <g>
      <rect x={-320} y={744} width={2580} height={560} fill={WOOD} />
      {bands.slice(0, -1).map((y, i) => {
        const h = bands[i + 1] - y;
        const gap = 120 + i * 30;
        return (
          <g key={i}>
            <WoodGrain x={-320} y={y} w={2580} h={h} color={i % 2 ? mix(WOOD, "#6b3d26", 0.08) : mix(WOOD, "#fff0d0", 0.06)} seed={`lrf${i}`} n={3 + Math.floor(i / 2)} sw={1.6 + i * 0.1} opacity={1} />
            <line x1={-320} x2={2260} y1={y} y2={y} stroke={dark(WOOD, 0.4)} strokeWidth={2 + i * 0.3} opacity={0.7} />
            {times(Math.ceil(2580 / gap) + 1, (j) => {
              const x = -320 + j * gap + (i % 2 ? gap / 2 : 0) + seeded(`plank-${i}-${j}`, -8, 8);
              return <line key={j} x1={x} x2={x} y1={y} y2={y + h} stroke={dark(WOOD, 0.4)} strokeWidth={1.6} opacity={0.45} />;
            })}
            <rect x={-320} y={y + 3} width={2580} height={3} fill="#fff0d0" opacity={0.1} />
          </g>
        );
      })}
      <rect x={-320} y={744} width={2580} height={70} fill="#2a1820" opacity={0.2} />
    </g>
  );

  // ---------- rug (perspective trapezoid) ----------
  const rp = (u: number, v: number) => `${lerp(lerp(520, 340, v), lerp(1440, 1620, v), u).toFixed(1)},${(850 + 240 * v).toFixed(1)}`;
  const rugQuad = (u0: number, v0: number, u1: number, v1: number) => [rp(u0, v0), rp(u1, v0), rp(u1, v1), rp(u0, v1)].join(" ");
  const rug = (
    <g>
      <polygon points={rugQuad(0, 0, 1, 1)} fill="#ecdcbc" stroke={dark("#ecdcbc", 0.45)} strokeWidth={3} />
      <polygon points={rugQuad(0.04, 0.08, 0.96, 0.92)} fill={NAVY} stroke={dark(NAVY, 0.4)} strokeWidth={2} />
      {times(7, (i) => times(3, (j) => {
        const u = 0.14 + i * 0.118 + (j % 2) * 0.059;
        const v = 0.25 + j * 0.25;
        const c = [rp(u, v - 0.1), rp(u + 0.045, v), rp(u, v + 0.1), rp(u - 0.045, v)].join(" ");
        return <polygon key={`${i}${j}`} points={c} fill={(i + j) % 2 ? "#e2a93b" : "#c8553d"} stroke={dark("#c8553d", 0.4)} strokeWidth={1.5} />;
      }))}
      {times(24, (i) => <line key={`fr${i}`} x1={+rp(i / 23, 1).split(",")[0]} y1={1090} x2={+rp(i / 23, 1).split(",")[0] + (i % 2 ? 3 : -3)} y2={1104} stroke="#d8c398" strokeWidth={3} strokeLinecap="round" />)}
    </g>
  );

  // ---------- bookcase ----------
  const shelfY = [140, 275, 410, 545, 680];
  const bookcase = (
    <g>
      <FloorShadow x={20} y={808} w={440} h={30} opacity={0.22} />
      <rect x={-240} y={100} width={420} height={700} fill="#4c2c22" stroke="#4a2d1e" strokeWidth={4} />
      {shelfY.map((y, r) => (
        <g key={r}>
          {(() => {
            let x = -226;
            const items: ReactElement[] = [];
            let n = 0;
            while (x < 150) {
              const w = seeded(`book-w-${r}-${n}`, 18, 36);
              const h = seeded(`book-h-${r}-${n}`, 70, 112);
              const lean = r === 2 && n === 8;
              items.push(
                <g key={n} transform={lean ? `rotate(-14 ${x + w} ${y + 128})` : undefined}>
                  <rect x={x} y={y + 128 - h} width={w} height={h} rx={2} {...ink(BOOKS[Math.floor(seeded(`book-c-${r}-${n}`, 0, BOOKS.length))], 2.5)} />
                  <rect x={x + 4} y={y + 128 - h + 12} width={w - 8} height={5} fill="#fff4e0" opacity={0.5} />
                  <rect x={x + 4} y={y + 128 - 22} width={w - 8} height={3} fill="#fff4e0" opacity={0.35} />
                </g>,
              );
              x += w + 2;
              n++;
              if (r === 1 && n === 7) { // gap with a plant
                items.push(
                  <g key="plant" transform={`translate(${x + 40} ${y + 128})`}>
                    <path d="M -26 0 L -20 -44 H 20 L 26 0 Z" {...ink("#c8553d", 3)} />
                    {[-40, -18, 6, 28].map((a, i) => <path key={i} d={`M 0 -44 Q ${a * 1.6} ${-90 - i * 6} ${a * 0.4} ${-120 + i * 4} Q ${a * 0.2} ${-80} 0 -44`} fill={i % 2 ? "#6e8f4e" : "#8aa95c"} stroke={dark("#6e8f4e", 0.4)} strokeWidth={2} />)}
                  </g>,
                );
                x += 90;
              }
              if (r === 3 && n === 5) { // a jar and a globe
                items.push(<g key="globe" transform={`translate(${x + 40} ${y + 128})`}><rect x={-6} y={-18} width={12} height={18} fill="#5e3b2c" /><circle cy={-52} r={38} {...ink("#3f6f8c", 3)} /><path d="M -22 -64 Q -8 -80 6 -66 Q 0 -50 -14 -54 Z M 8 -44 Q 24 -52 28 -34 Q 18 -26 8 -34 Z" fill="#8aa95c" /></g>);
                x += 96;
              }
            }
            return items;
          })()}
          <rect x={-240} y={y + 142} width={420} height={16} fill="#1a0e0a" opacity={0.28} />
          <rect x={-240} y={y + 128} width={420} height={14} fill="#8a5638" stroke="#4a2d1e" strokeWidth={3} />
          <rect x={-240} y={y + 128} width={420} height={4} fill={light("#8a5638", 0.4)} opacity={0.6} />
        </g>
      ))}
      <rect x={-250} y={90} width={440} height={20} fill="#7a4a30" stroke="#4a2d1e" strokeWidth={4} />
      <rect x={-240} y={800} width={420} height={10} fill="#5e3b2c" stroke="#4a2d1e" strokeWidth={3} />
      <rect x={168} y={100} width={14} height={700} fill="#7a4a30" stroke="#4a2d1e" strokeWidth={3} />
    </g>
  );

  // ---------- sofa ----------
  const sofa = (
    <g>
      <FloorShadow x={600} y={824} w={760} h={34} opacity={0.24} />
      {[300, 880].map((x) => <rect key={x} x={x} y={790} width={22} height={34} rx={5} {...ink("#5e3b2c", 3)} />)}
      <Box x={300} y={468} w={600} h={190} r={54} fill={WINE} sw={4} />
      <Box x={312} y={486} w={284} h={140} r={34} fill={light(WINE, 0.08)} sw={3} />
      <Box x={604} y={486} w={284} h={140} r={34} fill={light(WINE, 0.08)} sw={3} />
      <path d="M 330 520 H 570 M 640 520 H 860" stroke={dark(WINE, 0.35)} strokeWidth={2.5} strokeDasharray="10 8" opacity={0.7} />
      <Box x={270} y={690} w={660} h={110} r={22} fill={dark(WINE, 0.18)} sw={4} />
      <Box x={296} y={608} w={300} h={104} r={28} fill={light(WINE, 0.14)} sw={3} shine />
      <Box x={604} y={608} w={300} h={104} r={28} fill={light(WINE, 0.14)} sw={3} shine />
      <Box x={256} y={560} w={96} h={240} r={42} fill={mix(WINE, "#ffffff", 0.04)} sw={4} />
      <Box x={848} y={560} w={96} h={240} r={42} fill={mix(WINE, "#ffffff", 0.04)} sw={4} />
      <rect x={268} y={574} width={14} height={160} rx={7} fill="#fff4e0" opacity={0.14} />
      {/* weave of the cloth, a seam between the seat cushions, dents where people sit, piping, contact shadows */}
      <Weave id={`${uid}sofaweave`} x={322} y={486} w={556} h={160} color={dark(WINE, 0.5)} step={5} opacity={0.12} />
      <path d="M 600 490 V 706" stroke={dark(WINE, 0.55)} strokeWidth={3} opacity={0.65} />
      <path d="M 604 492 V 704" stroke={light(WINE, 0.35)} strokeWidth={1.5} opacity={0.4} />
      {[446, 754].map((cx) => (
        <g key={cx}>
          <ellipse cx={cx} cy={664} rx={104} ry={16} fill={dark(WINE, 0.45)} opacity={0.26} />
          <ellipse cx={cx} cy={660} rx={92} ry={9} fill={light(WINE, 0.3)} opacity={0.18} />
          <ellipse cx={cx} cy={556} rx={96} ry={30} fill={dark(WINE, 0.4)} opacity={0.14} />
          <path d={`M ${cx - 70} 640 q 20 -10 40 0 M ${cx + 24} 646 q 22 -8 44 2`} stroke={dark(WINE, 0.5)} strokeWidth={2} fill="none" opacity={0.35} strokeLinecap="round" />
        </g>
      ))}
      <Stitch d="M 312 616 Q 446 632 594 616 M 606 616 Q 752 632 888 616" color={light(WINE, 0.5)} sw={1.8} dash="6 6" opacity={0.5} />
      <ContactShadow x={311} y={826} w={60} h={12} opacity={0.5} />
      <ContactShadow x={891} y={826} w={60} h={12} opacity={0.5} />
      {/* cushions */}
      <g transform="translate(372 560) rotate(-12)">
        <rect x={-48} y={-52} width={96} height={104} rx={20} {...ink("#8fb39a", 3)} />
        {times(4, (i) => <line key={i} x1={-34} x2={34} y1={-30 + i * 20} y2={-30 + i * 20} stroke="#fff4e0" strokeWidth={4} opacity={0.5} />)}
      </g>
      <g transform="translate(818 568) rotate(10)">
        <rect x={-50} y={-48} width={100} height={96} rx={20} {...ink("#f1dfbd", 3)} />
        {times(5, (i) => times(4, (j) => <circle key={`${i}${j}`} cx={-34 + i * 17} cy={-30 + j * 20} r={3.2} fill="#c8553d" />))}
      </g>
    </g>
  );

  // ---------- sideboard and lamp ----------
  const lampShade = lampLit ? mix("#f4e4b8", "#ffe19a", lv.lamp) : "#f4e4b8";
  const sideboard = (
    <g>
      <FloorShadow x={1490} y={808} w={560} h={28} opacity={0.22} />
      {[1270, 1690].map((x) => <rect key={x} x={x} y={780} width={26} height={38} rx={6} {...ink("#6b4630", 3)} />)}
      <Box x={1240} y={640} w={500} h={150} r={8} fill="#8a5638" sw={4} />
      {[0, 1].map((i) => (
        <g key={i}>
          <WoodGrain x={1256 + i * 240} y={658} w={218} h={114} color={mix("#8a5638", "#fff0d0", 0.06)} seed={`sbd${i}`} n={7} dir="v" />
          <rect x={1256 + i * 240} y={658} width={218} height={114} rx={6} fill="none" stroke={dark("#8a5638", 0.4)} strokeWidth={3} />
          <rect x={1268 + i * 240} y={670} width={194} height={90} rx={4} fill="none" stroke={dark("#8a5638", 0.25)} strokeWidth={2} />
          <circle cx={i ? 1294 + i * 240 : 1442} cy={715} r={8} {...ink("#e2a93b", 2.5)} />
        </g>
      ))}
      <Box x={1228} y={618} w={524} h={28} r={6} fill="#a46a44" sw={4} shine />
      <WoodGrain x={1232} y={622} w={516} h={20} color="#a46a44" seed="sbtop" n={4} opacity={0.5} />
      {[1283, 1703].map((x) => <ContactShadow key={x} x={x} y={820} w={50} h={10} opacity={0.5} />)}
      {/* table lamp */}
      <g transform="translate(1320 618)">
        <ellipse cy={-6} rx={36} ry={8} {...ink("#3f6f8c", 3)} />
        <path d="M -28 -6 Q -40 -60 -8 -80 H 8 Q 40 -60 28 -6 Z" {...ink("#3f6f8c", 3)} />
        <rect x={-5} y={-110} width={10} height={34} {...ink("#8a5638", 2.5)} />
        <path d="M -48 -108 L -30 -170 H 30 L 48 -108 Z" {...ink(lampShade, 3)} />
        <path d="M -30 -170 H 30 L 34 -156 H -34 Z" fill="#fff4e0" opacity={lampLit ? 0.5 : 0.35} />
      </g>
      {/* vase with flowers, books, frame */}
      <g transform="translate(1640 618)">
        <path d="M -22 0 Q -34 -34 -14 -54 V -64 H 14 V -54 Q 34 -34 22 0 Z" {...ink("#d98a5f", 3)} />
        {[[-30, -150, "#e2a93b"], [0, -176, "#c8553d"], [30, -146, "#f4e6c9"], [-8, -128, "#8a4f7d"]].map(([x, y, c], i) => (
          <g key={i}>
            <path d={`M 0 -64 Q ${Number(x) / 2} ${-100} ${x} ${Number(y) + 12}`} stroke="#6e8f4e" strokeWidth={4} fill="none" strokeLinecap="round" />
            {times(6, (k) => <ellipse key={k} cx={Number(x) + Math.cos(k * 1.05) * 14} cy={Number(y) + Math.sin(k * 1.05) * 14} rx={9} ry={7} transform={`rotate(${k * 60} ${Number(x) + Math.cos(k * 1.05) * 14} ${Number(y) + Math.sin(k * 1.05) * 14})`} {...ink(String(c), 2)} />)}
            <circle cx={Number(x)} cy={Number(y)} r={7} fill="#7a4a30" />
          </g>
        ))}
      </g>
      <g transform="translate(1500 618)">
        <rect x={-48} y={-22} width={96} height={22} {...ink("#3f6f8c", 3)} />
        <rect x={-42} y={-42} width={86} height={20} {...ink("#e2a93b", 3)} />
        <rect x={-36} y={-60} width={74} height={18} {...ink("#c8553d", 3)} />
      </g>
    </g>
  );

  // ---------- floor lamp and door ----------
  const floorLamp = (
    <g>
      <FloorShadow x={1830} y={806} w={150} h={20} opacity={0.22} />
      <ellipse cx={1830} cy={798} rx={56} ry={12} {...ink("#4a3a40", 3)} />
      <rect x={1823} y={330} width={14} height={470} {...ink("#6a5560", 2.5)} />
      <path d="M 1768 420 L 1790 330 H 1870 L 1892 420 Z" {...ink(lampLit ? mix("#f4e4b8", "#ffe19a", lv.lamp) : "#f4e4b8", 3)} />
      <path d="M 1790 330 H 1870 L 1874 346 H 1786 Z" fill="#fff4e0" opacity={0.45} />
    </g>
  );
  const door = (
    <g>
      <rect x={1960} y={40} width={240} height={730} {...ink("#a46a44", 4)} />
      <rect x={1984} y={70} width={192} height={300} rx={4} fill={mix("#a46a44", "#fff0d0", 0.06)} stroke={dark("#a46a44", 0.4)} strokeWidth={3} />
      <rect x={1984} y={400} width={192} height={340} rx={4} fill={mix("#a46a44", "#fff0d0", 0.06)} stroke={dark("#a46a44", 0.4)} strokeWidth={3} />
      <circle cx={1996} cy={420} r={0} />
      <circle cx={2010} cy={390} r={11} {...ink("#e2a93b", 3)} />
    </g>
  );

  // ---------- foreground plant (blurred) and hanging ivy ----------
  const leaf = (x: number, y: number, rot: number, s: number, c: string, k: number) => (
    <g key={k} transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M 0 0 C -90 -40 -90 -170 0 -230 C 90 -170 90 -40 0 0 Z" fill={c} stroke={dark(c, 0.42)} strokeWidth={4} />
      <path d="M 0 0 V -200" stroke={dark(c, 0.3)} strokeWidth={3} />
      {times(4, (i) => <path key={i} d={`M 0 ${-50 - i * 40} L ${-38 + i * 6} ${-70 - i * 40} M 0 ${-50 - i * 40} L ${38 - i * 6} ${-70 - i * 40}`} stroke={dark(c, 0.3)} strokeWidth={2.5} fill="none" />)}
    </g>
  );
  const plant = (
    <g>
      {[[-70, 940, -34, 1.3, "#5f8a4a"], [-40, 930, 16, 1.5, "#6e9a52"], [10, 940, 40, 1.15, "#4f7a3f"], [-110, 960, -62, 1.0, "#78a45a"], [-80, 930, -6, 1.7, "#5f8a4a"]].map(([x, y, r, s, c], i) => leaf(+x, +y, +r + Math.sin(frame / 90 + i) * 1.5, +s, String(c), i))}
      <path d="M -190 1010 L -170 1210 H 70 L 90 1010 Z" {...ink("#c8553d", 5)} />
      <rect x={-200} y={990} width={300} height={38} rx={8} {...ink("#d9694a", 5)} />
    </g>
  );
  const ivy = (
    <g>
      {[1780, 1830, 1880, 1930].map((x, i) => {
        const len = 260 + seeded(`ivy-${i}`, 0, 220);
        const s = Math.sin(frame / 70 + i) * 6;
        return (
          <g key={i}>
            <path d={`M ${x} -260 Q ${x + s} ${len / 2} ${x + s * 1.6} ${len}`} stroke="#4f7a3f" strokeWidth={5} fill="none" />
            {times(7, (k) => <ellipse key={k} cx={x + s * (k / 4.4) + (k % 2 ? 14 : -14)} cy={-60 + k * (len + 60) / 7} rx={20} ry={12} transform={`rotate(${k % 2 ? 40 : -40} ${x + s * (k / 4.4) + (k % 2 ? 14 : -14)} ${-60 + k * (len + 60) / 7})`} fill={k % 2 ? "#6e9a52" : "#5f8a4a"} stroke={dark("#5f8a4a", 0.4)} strokeWidth={2.5} />)}
          </g>
        );
      })}
    </g>
  );
  const blurId = `${uid}blur`;
  const fg = (
    <g>
      <defs><filter id={blurId} x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={2.2} /></filter></defs>
      <g filter={`url(#${blurId})`}>{plant}{ivy}</g>
    </g>
  );

  // ---------- light ----------
  const breathe = 1 + Math.sin(frame / 40) * 0.015;
  // Sources and beams are behind the people; only a faint warm veil lies over them.
  const lights = (
    <g>
      <Beam uid={uid} k="sun" soften={34} points={[[1330, 96], [1330, 560], [620, 1180], [180, 1180]]} from={[1330, 300]} to={[400, 1150]} color={lv.windowColor} opacity={lv.window * 0.34} />
      <Glow uid={uid} k="win" x={1540} y={320} rx={520} ry={420} color={lv.windowColor} opacity={lv.window * 0.5} />
      <Glow uid={uid} k="lamp" x={1320} y={470} rx={460 * breathe} ry={400 * breathe} color={lv.lampColor} opacity={lv.lamp * 0.95} />
      <Glow uid={uid} k="lampc" x={1320} y={450} rx={110} ry={110} color="#fff4d0" opacity={lv.lamp} />
      <Glow uid={uid} k="floor" x={1830} y={400} rx={420 * breathe} ry={440 * breathe} color={lv.lampColor} opacity={lv.lamp * 0.85} />
      <Glow uid={uid} k="floorc" x={1830} y={390} rx={100} ry={100} color="#fff4d0" opacity={lv.lamp} />
    </g>
  );
  const veil = (
    <g>
      <Glow uid={uid} k="vwin" x={1500} y={520} rx={900} ry={700} color={lv.windowColor} opacity={lv.window * 0.12} />
      <Glow uid={uid} k="vlamp" x={1500} y={560} rx={900} ry={700} color={lv.lampColor} opacity={lv.lamp * 0.1} />
    </g>
  );

  return {
    far: [{ p: PARALLAX.far, node: <Sky uid={uid} mood={mood} frame={frame} horizon={470} /> }],
    wall: [{ p: PARALLAX.wall, node: wall }],
    stage: <g>{floor}{door}{bookcase}{sofa}{sideboard}{floorLamp}{rug}</g>,
    foreground: [{ p: PARALLAX.foreground, node: fg }],
    lights,
    veil,
  };
};
