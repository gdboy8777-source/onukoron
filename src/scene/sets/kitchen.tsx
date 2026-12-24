import { seeded } from "../../shared";
import { Box, ContactShadow, FloorShadow, Tiles, WoodGrain, dark, ink, light, mix, times } from "../draw";
import { Beam, Glow, LIGHT } from "../light";
import { PARALLAX } from "../geometry";
import { Sky } from "../sky";
import type { SetBuilder } from "./types";

// Original palette: butter wall, indigo cabinets, terracotta and cream floor.
const WALL = "#f4dfa4";
const CAB = "#41539a";
const TOP = "#e9c98c";
const WIN = { x: 1090, y: 140, w: 400, h: 290 };

export const kitchen: SetBuilder = ({ frame, mood, uid }) => {
  const lv = LIGHT[mood];
  const glowOn = lv.lamp > 0.2;

  // ---------- wall ----------
  const wall = (
    <g>
      <path fillRule="evenodd" fill={WALL} d={`M -320 -240 H 2260 V 800 H -320 Z M ${WIN.x} ${WIN.y} H ${WIN.x + WIN.w} V ${WIN.y + WIN.h} H ${WIN.x} Z`} />
      {times(40, (c) => times(8, (r) => <circle key={`${c}-${r}`} cx={-300 + c * 66 + (r % 2) * 33} cy={-200 + r * 64} r={5} fill="#fff2c4" opacity={0.7} />))}
      {/* subway tile backsplash */}
      <rect x={-320} y={420} width={2580} height={190} fill="#eaf0ee" />
      <Tiles x={-320} y={424} w={2580} h={186} tw={70} th={31} fill="#f4f8f5" grout="#9fb4b8" shine={0.12} seed="kt" />
      {/* a few tiles a shade cooler, a long soft reflection of the window, a dark band under the cabinets */}
      {times(14, (i) => <rect key={`tt${i}`} x={-320 + Math.floor(seeded(`kt-x${i}`, 0, 36)) * 70 + 2} y={426 + Math.floor(seeded(`kt-y${i}`, 0, 6)) * 31} width={66} height={27} rx={3} fill="#d6e6e8" opacity={0.7} />)}
      <path d="M 1010 610 L 1160 424 H 1240 L 1090 610 Z" fill="#ffffff" opacity={0.14} />
      <rect x={-320} y={424} width={2580} height={26} fill="#2a1820" opacity={0.07} />
      <rect x={-320} y={414} width={2580} height={10} fill="#c9a86a" stroke={dark("#c9a86a", 0.45)} strokeWidth={3} />
      <rect x={-320} y={420} width={2580} height={80} fill="#2a1820" opacity={0.05} />
      {/* window */}
      <g>
        <rect x={WIN.x - 14} y={WIN.y - 14} width={WIN.w + 28} height={WIN.h + 28} fill="none" stroke="#fffaf0" strokeWidth={28} />
        <rect x={WIN.x - 28} y={WIN.y - 28} width={WIN.w + 56} height={WIN.h + 56} fill="none" stroke={dark("#fffaf0", 0.4)} strokeWidth={3} />
        <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} fill="none" stroke={dark("#fffaf0", 0.4)} strokeWidth={3} />
        <rect x={WIN.x + WIN.w / 2 - 7} y={WIN.y} width={14} height={WIN.h} fill="#fffaf0" stroke={dark("#fffaf0", 0.4)} strokeWidth={3} />
        <path d={`M ${WIN.x + 30} ${WIN.y + WIN.h} L ${WIN.x + 130} ${WIN.y} L ${WIN.x + 175} ${WIN.y} L ${WIN.x + 75} ${WIN.y + WIN.h} Z`} fill="#fff" opacity={0.1} />
        {/* café curtain */}
        <path d={`M ${WIN.x - 4} ${WIN.y + 20} H ${WIN.x + WIN.w + 4} V ${WIN.y + 90} ${times(10, (i) => `Q ${WIN.x + WIN.w - i * 40 - 20} ${WIN.y + 120} ${WIN.x + WIN.w - i * 40 - 40} ${WIN.y + 90}`).join(" ")} Z`} fill="#fff6e4" stroke={dark("#fff6e4", 0.4)} strokeWidth={3} />
        {times(10, (i) => <rect key={`cf${i}`} x={WIN.x + i * 40 + 10} y={WIN.y + 20} width={14} height={80} fill={i % 2 ? "#fff" : "#c9b690"} opacity={0.2} />)}
        {times(10, (i) => <circle key={i} cx={WIN.x + 20 + i * 40} cy={WIN.y + 50} r={6} fill="#c8553d" />)}
      </g>
      {/* upper cabinets */}
      {[[200, 420], [1620, 560]].map(([x, w], k) => (
        <g key={k}>
          <Box x={x} y={50} w={w} h={340} r={6} fill={CAB} sw={4} />
          {times(Math.round(w / 140), (i) => {
            const dw = w / Math.round(w / 140);
            return (
              <g key={i}>
                <rect x={x + 12 + i * dw} y={64} width={dw - 24} height={312} rx={4} fill={mix(CAB, "#ffffff", 0.07)} stroke={dark(CAB, 0.4)} strokeWidth={3} />
                <rect x={x + 26 + i * dw} y={80} width={dw - 52} height={280} rx={3} fill="none" stroke={dark(CAB, 0.25)} strokeWidth={2} />
                <rect x={x + (i % 2 ? 24 : dw - 30) + i * dw - 6} y={330} width={8} height={36} rx={4} {...ink("#e2a93b", 2.5)} />
              </g>
            );
          })}
          <rect x={x - 6} y={384} width={w + 12} height={14} fill={dark(CAB, 0.2)} stroke={dark(CAB, 0.5)} strokeWidth={3} />
        </g>
      ))}
      {/* cooker hood */}
      <g>
        <path d="M 700 330 L 760 140 H 860 L 920 330 Z" {...ink("#c8ccd2", 4)} />
        <rect x={744} y={40} width={132} height={110} {...ink("#aeb4bc", 4)} />
        <rect x={690} y={326} width={240} height={26} rx={6} {...ink("#aeb4bc", 4)} />
        <path d="M 780 150 L 770 320 M 840 150 L 850 320" stroke="#fff" strokeWidth={4} opacity={0.35} />
      </g>
      {/* rail with utensils */}
      <g>
        <rect x={1050} y={40} width={480} height={10} rx={5} {...ink("#8c5a3c", 3)} />
        {[1090, 1160, 1230, 1300, 1380, 1450].map((x, i) => (
          <g key={x}>
            <line x1={x} y1={50} x2={x} y2={60} stroke={dark("#aeb4bc", 0.3)} strokeWidth={3} />
            {i % 3 === 0 && <path d={`M ${x - 22} 70 H ${x + 22} L ${x + 16} 128 H ${x - 16} Z`} {...ink("#c8553d", 3)} />}
            {i % 3 === 1 && <g><ellipse cx={x} cy={96} rx={26} ry={30} {...ink("#e2a93b", 3)} /><rect x={x - 3} y={118} width={6} height={64} rx={3} {...ink("#c9a86a", 2.5)} /></g>}
            {i % 3 === 2 && <g><rect x={x - 4} y={64} width={8} height={100} rx={4} {...ink("#aeb4bc", 2.5)} /><ellipse cx={x} cy={170} rx={16} ry={22} {...ink("#aeb4bc", 2.5)} /></g>}
          </g>
        ))}
      </g>
    </g>
  );

  // ---------- floor: clean checkerboard in perspective ----------
  // Rows are equal steps of depth seen from a camera; column lines run to one vanishing point,
  // so every tile is a quadrilateral that shrinks towards the wall.
  const VP = { x: 880, y: -300 };
  const FLOOR_Y = 776;
  const rowY = (i: number) => VP.y + (FLOOR_Y - VP.y) / (1 - 0.075 * i);
  const tileW = (y: number) => 150 * ((y - VP.y) / (FLOOR_Y - VP.y));
  const floorRows = [0, 1, 2, 3, 4, 5, 6, 7];
  const floor = (
    <g>
      <rect x={-320} y={FLOOR_Y - 4} width={2580} height={560} fill="#efe0c0" />
      {floorRows.map((i) => {
        const y0 = rowY(i);
        const y1 = rowY(i + 1);
        const w0 = tileW(y0);
        const w1 = tileW(y1);
        return times(Math.ceil(2580 / w0) + 4, (n) => {
          const j = n - Math.ceil(880 / w0) - 2;
          const dark = (i + j) % 2 !== 0;
          if (!dark) return null;
          const d = `M ${VP.x + j * w0} ${y0} L ${VP.x + (j + 1) * w0} ${y0} L ${VP.x + (j + 1) * w1} ${y1} L ${VP.x + j * w1} ${y1} Z`;
          return <path key={`${i}-${n}`} d={d} fill="#c4623f" />;
        });
      })}
      {/* soft shading toward the wall and a faint gloss; no outlines, so it reads as clean tile */}
      <rect x={-320} y={FLOOR_Y - 4} width={2580} height={90} fill="#2a1820" opacity={0.16} />
      <rect x={-320} y={FLOOR_Y - 4} width={2580} height={560} fill="#fff4e0" opacity={0.03} />
      {/* the window shines in the glazed tiles: long soft streaks running towards us */}
      <path d={`M 1090 ${FLOOR_Y} L 1330 ${FLOOR_Y} L 1500 1180 L 1160 1180 Z`} fill="#ffffff" opacity={0.1} />
      <path d={`M 1400 ${FLOOR_Y} L 1450 ${FLOOR_Y} L 1620 1180 L 1560 1180 Z`} fill="#ffffff" opacity={0.08} />
    </g>
  );

  // ---------- base cabinets, counter, stove, sink ----------
  const baseCab = (
    <g>
      <FloorShadow x={880} y={808} w={1360} h={30} opacity={0.24} />
      <Box x={180} y={608} w={1400} h={190} r={4} fill={CAB} sw={4} />
      {times(10, (i) => {
        const x = 192 + i * 138;
        if (x > 690 && x < 940) return null; // stove
        return (
          <g key={i}>
            <rect x={x} y={622} width={124} height={162} rx={4} fill={mix(CAB, "#ffffff", 0.07)} stroke={dark(CAB, 0.4)} strokeWidth={3} />
            <rect x={x + 14} y={636} width={96} height={134} rx={3} fill="none" stroke={dark(CAB, 0.25)} strokeWidth={2} />
            <rect x={x + 6} y={624} width={112} height={5} rx={2} fill="#fff" opacity={0.2} />
            <rect x={x + 6} y={776} width={112} height={6} rx={2} fill="#10142a" opacity={0.2} />
            <rect x={x + 54} y={640} width={16} height={8} rx={4} {...ink("#e2a93b", 2.5)} />
          </g>
        );
      })}
      <rect x={176} y={784} width={1408} height={22} fill="#2c3868" stroke={dark(CAB, 0.5)} strokeWidth={3} />
      {/* counter top, broken by the stove */}
      <Box x={168} y={584} w={528} h={30} r={5} fill={TOP} sw={4} shine />
      <Box x={934} y={584} w={660} h={30} r={5} fill={TOP} sw={4} shine />
      <WoodGrain x={174} y={590} w={516} h={18} color={TOP} seed="ktop1" n={3} opacity={0.55} />
      <WoodGrain x={940} y={590} w={648} h={18} color={TOP} seed="ktop2" n={3} opacity={0.55} />
      {[300, 560, 1100, 1400].map((x) => <ContactShadow key={x} x={x} y={808} w={220} h={14} opacity={0.4} />)}
      {/* stove */}
      <g>
        <Box x={696} y={584} w={240} h={218} r={6} fill="#d5d9de" sw={4} />
        <rect x={712} y={640} width={208} height={140} rx={8} fill="#2f3340" stroke="#1c1f29" strokeWidth={3} />
        <rect x={726} y={654} width={180} height={112} rx={4} fill="#4a5568" opacity={0.7} />
        <rect x={760} y={612} width={112} height={14} rx={7} fill="#8f959f" />
        {[728, 770, 862, 900].map((x, i) => <circle key={x} cx={x + 4} cy={625} r={8} {...ink(i % 2 ? "#c8553d" : "#aeb4bc", 2.5)} />)}
        <ellipse cx={780} cy={580} rx={52} ry={8} fill="#2f3340" />
        <ellipse cx={870} cy={580} rx={44} ry={7} fill="#2f3340" />
        {/* pot */}
        <g>
          <rect x={738} y={512} width={92} height={70} rx={8} {...ink("#c8553d", 4)} />
          <rect x={730} y={506} width={108} height={14} rx={7} {...ink("#e0735a", 3)} />
          <path d="M 836 530 H 872" stroke={dark("#c8553d", 0.45)} strokeWidth={9} strokeLinecap="round" />
        </g>
        {times(9, (k) => {
          const t = ((frame / 110) + k / 9) % 1;
          const x = 784 + Math.sin(t * 7 + k * 1.7) * 24 + t * 12;
          const y = 500 - t * 210;
          return <circle key={k} cx={x} cy={y} r={11 + t * 30} fill="#ffffff" opacity={Math.sin(t * Math.PI) * 0.42} />;
        })}
      </g>
      {/* sink with tap */}
      <g>
        <rect x={1110} y={584} width={360} height={24} rx={6} fill="#aeb4bc" stroke={dark("#aeb4bc", 0.45)} strokeWidth={3} />
        <rect x={1140} y={576} width={300} height={12} rx={6} fill="#7e8591" />
        <path d="M 1290 584 V 520 Q 1290 484 1330 484 H 1350" stroke={dark("#aeb4bc", 0.35)} strokeWidth={22} fill="none" strokeLinecap="round" />
        <path d="M 1290 584 V 520 Q 1290 484 1330 484 H 1350" stroke="#d5d9de" strokeWidth={14} fill="none" strokeLinecap="round" />
        <rect x={1344} y={480} width={12} height={22} rx={5} fill="#aeb4bc" />
      </g>
      {/* things on the counter */}
      <g transform="translate(300 584)">
        <ellipse cx={0} cy={-6} rx={64} ry={10} fill="#8c5a3c" />
        <path d="M -62 -8 Q 0 40 62 -8 Z" fill="#8a5a3c" />
        <path d="M -64 -8 Q 0 40 64 -8 Q 64 -34 0 -34 Q -64 -34 -64 -8 Z" fill="none" />
        {[[-26, -26, "#c8553d"], [10, -30, "#e2a93b"], [34, -22, "#6e8f4e"], [-4, -20, "#e0735a"]].map(([x, y, c], i) => <circle key={i} cx={+x} cy={+y} r={22} {...ink(String(c), 3)} />)}
        <path d="M -64 -8 Q 0 44 64 -8 L 56 6 Q 0 52 -56 6 Z" {...ink("#a46a44", 3)} />
      </g>
      <g transform="translate(520 584)">
        <rect x={-58} y={-84} width={116} height={14} rx={4} fill="#8c5a3c" stroke="#5a3722" strokeWidth={3} />
        <rect x={-50} y={-70} width={100} height={70} rx={4} {...ink("#fffaf0", 3)} />
        <rect x={-40} y={-60} width={80} height={18} rx={3} fill="#e2a93b" opacity={0.7} />
        <rect x={-28} y={-58} width={20} height={12} rx={3} fill="#f4e6c9" />
      </g>
      <g transform="translate(1530 584)">
        <path d="M -28 0 L -22 -70 H 22 L 28 0 Z" {...ink("#c8553d", 3)} />
        {[-26, -8, 10, 26].map((a, i) => <path key={i} d={`M 0 -70 Q ${a * 2} ${-110 - i * 6} ${a * 1.2} ${-150 + i * 8} Q ${a * 0.3} ${-110} 0 -70`} fill={i % 2 ? "#6e8f4e" : "#8aa95c"} stroke={dark("#6e8f4e", 0.4)} strokeWidth={2} />)}
      </g>
      <g transform="translate(1000 584)">
        <path d="M -40 0 Q -44 -50 -10 -58 H 10 Q 44 -50 40 0 Z" {...ink("#e0735a", 3)} />
        <rect x={-6} y={-76} width={12} height={20} rx={4} {...ink("#2f3340", 2.5)} />
        <path d="M 40 -34 Q 76 -30 62 -8" fill="none" stroke={dark("#e0735a", 0.45)} strokeWidth={9} strokeLinecap="round" />
      </g>
    </g>
  );

  // ---------- fridge ----------
  const fridge = (
    <g>
      <FloorShadow x={-30} y={806} w={460} h={28} opacity={0.24} />
      <Box x={-250} y={40} w={410} h={764} r={34} fill="#e6edef" sw={4} />
      <rect x={-250} y={284} width={410} height={10} fill={dark("#e6edef", 0.35)} />
      <rect x={110} y={100} width={14} height={150} rx={7} {...ink("#aeb4bc", 3)} />
      <rect x={110} y={330} width={14} height={200} rx={7} {...ink("#aeb4bc", 3)} />
      <rect x={-232} y={56} width={30} height={700} rx={15} fill="#ffffff" opacity={0.45} />
      {[[-110, 150, "#c8553d", 0], [-30, 120, "#41539a", 8], [-60, 220, "#e2a93b", -6]].map(([x, y, c, r], i) => (
        <g key={i} transform={`rotate(${r} ${x} ${y})`}>
          <rect x={+x - 38} y={+y - 30} width={76} height={60} fill="#fffaf0" stroke="#c9b99a" strokeWidth={2} />
          <line x1={+x - 26} x2={+x + 26} y1={+y - 10} y2={+y - 10} stroke="#c9b99a" strokeWidth={3} /><line x1={+x - 26} x2={+x + 6} y1={+y + 6} y2={+y + 6} stroke="#c9b99a" strokeWidth={3} />
          <circle cx={+x} cy={+y - 32} r={9} {...ink(String(c), 2)} />
        </g>
      ))}
      <rect x={-240} y={796} width={390} height={10} fill={dark("#e6edef", 0.3)} />
    </g>
  );

  // ---------- bistro table with two stools ----------
  const table = (
    <g>
      <FloorShadow x={1860} y={890} w={420} h={40} opacity={0.22} />
      <rect x={1846} y={700} width={22} height={190} fill="#5a3722" stroke="#2a1820" strokeWidth={3} />
      <ellipse cx={1857} cy={894} rx={90} ry={14} {...ink("#5a3722", 3)} />
      <ellipse cx={1857} cy={692} rx={190} ry={30} {...ink("#e9c98c", 4)} />
      <ellipse cx={1857} cy={684} rx={168} ry={22} fill={light("#e9c98c", 0.35)} opacity={0.5} />
      <g transform="translate(1760 672)">
        <rect x={-28} y={-14} width={56} height={20} rx={10} {...ink("#fffaf0", 3)} />
        <path d="M 28 -8 Q 46 -8 42 4 Q 36 12 28 4" fill="none" stroke={dark("#fffaf0", 0.45)} strokeWidth={4} />
      </g>
      {[2060, 1650].map((x) => (
        <g key={x}>
          <FloorShadow x={x} y={930} w={130} h={22} opacity={0.2} />
          {[-34, 34].map((d) => <line key={d} x1={x + d * 0.7} y1={780} x2={x + d * 1.2} y2={930} stroke={dark("#8c5a3c", 0.4)} strokeWidth={12} strokeLinecap="round" />)}
          <ellipse cx={x} cy={778} rx={64} ry={15} {...ink("#c8553d", 3)} />
        </g>
      ))}
    </g>
  );

  // ---------- foreground: herbs (bottom left) and hanging pans ----------
  const herb = (x: number, y: number, c: string, i: number) => (
    <g key={i}>
      {[-50, -20, 10, 38, -70, 60].map((a, k) => <ellipse key={k} cx={x + a} cy={y - 40 - Math.abs(a) * 0.5 + Math.sin(frame / 80 + k + i) * 2} rx={26} ry={44} transform={`rotate(${a * 0.9} ${x + a} ${y - 40})`} fill={k % 2 ? c : mix(c, "#ffffff", 0.18)} stroke={dark(c, 0.4)} strokeWidth={3} />)}
      <path d={`M ${x - 56} ${y} L ${x - 44} ${y + 100} H ${x + 44} L ${x + 56} ${y} Z`} {...ink("#d98a5f", 4)} />
    </g>
  );
  const blurId = `${uid}blur`;
  const fg = (
    <g>
      <defs><filter id={blurId} x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={2.4} /></filter></defs>
      <g filter={`url(#${blurId})`}>
        {herb(-90, 1010, "#5f8a4a", 0)}
        {herb(60, 1040, "#7aa456", 1)}
        {[1790, 1900, 2010].map((x, i) => (
          <g key={x}>
            <line x1={x} y1={-260} x2={x} y2={90 + i * 40} stroke="#6a5560" strokeWidth={5} />
            <circle cx={x} cy={150 + i * 40} r={58 - i * 6} {...ink("#b87a4a", 4)} />
            <circle cx={x} cy={150 + i * 40} r={42 - i * 6} fill={light("#b87a4a", 0.2)} opacity={0.5} />
          </g>
        ))}
      </g>
    </g>
  );

  // ---------- light ----------
  // Sources and beams are behind the people; only a faint warm veil lies over them.
  const lights = (
    <g>
      <Beam uid={uid} k="sun" soften={34} points={[[1090, 146], [1090, 430], [560, 1150], [140, 1150]]} from={[1090, 300]} to={[300, 1140]} color={lv.windowColor} opacity={lv.window * 0.34} />
      <Glow uid={uid} k="win" x={1290} y={290} rx={470} ry={380} color={lv.windowColor} opacity={lv.window * 0.5} />
      {[[410, 400], [1900, 400]].map(([x, y], i) => <Glow key={i} uid={uid} k={`uc${i}`} x={x} y={y + 60} rx={420} ry={260} color={lv.lampColor} opacity={lv.lamp * 0.8} />)}
      <Glow uid={uid} k="hood" x={810} y={400} rx={360} ry={300} color={lv.lampColor} opacity={lv.lamp * 0.95} />
      <Glow uid={uid} k="hoodc" x={810} y={350} rx={90} ry={70} color="#fff4d0" opacity={lv.lamp} />
      {glowOn && <rect x={720} y={346} width={180} height={6} rx={3} fill="#fff4d0" opacity={lv.lamp} />}
    </g>
  );
  const veil = (
    <g>
      <Glow uid={uid} k="vwin" x={1100} y={480} rx={900} ry={700} color={lv.windowColor} opacity={lv.window * 0.1} />
      <Glow uid={uid} k="vhood" x={900} y={520} rx={900} ry={650} color={lv.lampColor} opacity={lv.lamp * 0.1} />
    </g>
  );

  return {
    far: [{ p: PARALLAX.far, node: <Sky uid={uid} mood={mood} frame={frame} horizon={400} /> }],
    wall: [{ p: PARALLAX.wall, node: wall }],
    stage: <g>{floor}{baseCab}{fridge}{table}</g>,
    foreground: [{ p: PARALLAX.foreground, node: fg }],
    lights,
    veil,
  };
};
