import type { ReactNode } from "react";
import { seeded } from "../../shared";
import { dark, ink, light, mix, times } from "../draw";
import { Glow } from "../light";
import { DoorLeaf } from "./door";
import type { SetBuilder } from "./types";

/**
 * A North American street in the evening, and one small blue house with a porch (target: docs/style/target-look.jpg).
 * Scale: 1 m = 305 px. Wall base of the house y = 905; the deck runs from there to a front edge that slants
 * (y = 1040 at x = 800, 955 at x = 2500), so the porch is seen at an angle. People stand at y = 935..975.
 *
 * Depth, far to near: sky and stars, far roofs and trees (paler, bluer), the street with a lamp, mailbox and the neighbours,
 * lawn and path, steps and railing, the deck, the wall with window, sconce and the door into a hall with stairs,
 * and bushes close to the lens. Every object has a light side and a dark side with a hard edge. The only soft things
 * are gradients (no blur filters). The facade is in the `stage` layer; light sources are in `lights` (not darkened by night).
 * `state.doorOpen` (0..1) swings the door; `state.police` flashes red and blue.
 */
const WALL = "#5a7ca8";
const TRIM = "#e6e3da";
const TRIM_SHADE = "#a9a8b4";
const FLOOR_Y = 905;
const WALL_X = 1110;
const DECK_X = 850;
const VP = { x: 1500, y: 400 };
/** y of the deck's front edge at x: it slants up to the right, as the porch is seen from the left. */
const yf = (x: number) => 1040 - (x - 800) * 0.05;

const DOOR = { x0: 1640, x1: 1900, y0: 295 };
const WIN = { x0: 1290, x1: 1480, y0: 250, y1: 640 };
const SCONCE = { x: 1555, y: 340 };

const poly = (pts: number[][]) => pts.map((p) => p.join(",")).join(" ");

/** A leaf bush or tree crown: dark body, a lit crescent on the upper left, a hard shade edge on the lower right. */
const Crown = ({ x, y, r, base, lit, k = 1, spots = true }: { x: number; y: number; r: number; base: string; lit: string; k?: number; spots?: boolean }) => (
  <g>
    <ellipse cx={x} cy={y} rx={r} ry={r * 0.8 * k} fill={base} />
    <path d={`M ${x - r} ${y} A ${r} ${r * 0.8 * k} 0 0 1 ${x + r * 0.35} ${y - r * 0.8 * k * 0.94} Q ${x - r * 0.3} ${y - r * 0.2 * k} ${x - r * 0.2} ${y + r * 0.45 * k} Q ${x - r * 0.8} ${y + r * 0.35 * k} ${x - r} ${y} Z`} fill={lit} />
    {spots && [0, 1, 2, 3, 4].map((i) => <ellipse key={i} cx={x - r * 0.55 + i * r * 0.2} cy={y - r * 0.35 * k + (i % 2) * r * 0.2} rx={r * 0.12} ry={r * 0.07} fill={mix(lit, "#ffffff", 0.12)} opacity={0.55} />)}
  </g>
);

/** A small neighbouring house seen from the front, far away: paler and bluer with lit windows. */
const FarHouse = ({ x, y, w, h, wall, roof, lamps }: { x: number; y: number; w: number; h: number; wall: string; roof: string; lamps: number[] }) => (
  <g>
    <rect x={x} y={y - h} width={w} height={h} fill={wall} />
    <rect x={x + w * 0.62} y={y - h} width={w * 0.38} height={h} fill={dark(wall, 0.18)} />
    <path d={`M ${x - 10} ${y - h} L ${x + w * 0.45} ${y - h - h * 0.55} L ${x + w + 10} ${y - h} Z`} fill={roof} />
    <path d={`M ${x + w * 0.45} ${y - h - h * 0.55} L ${x + w + 10} ${y - h} H ${x + w * 0.6} Z`} fill={dark(roof, 0.25)} />
    {lamps.map((p, i) => (
      <g key={i}>
        <rect x={x + w * p - 11} y={y - h * 0.72} width={22} height={h * 0.34} fill="#ffcd7a" />
        <rect x={x + w * p - 11} y={y - h * 0.72} width={22} height={h * 0.34} fill="none" stroke={mix(wall, "#e6e3da", 0.5)} strokeWidth={2.5} />
        <line x1={x + w * p} x2={x + w * p} y1={y - h * 0.72} y2={y - h * 0.38} stroke={mix(wall, "#e6e3da", 0.5)} strokeWidth={2} />
      </g>
    ))}
  </g>
);

export const houseNight: SetBuilder = ({ frame, mood, uid, state }) => {
  const dayish = mood === "day";
  const open = Math.max(0, Math.min(1, state?.doorOpen ?? 0));
  const g = (k: string) => `${uid}${k}`;
  const url = (k: string) => `url(#${g(k)})`;

  // ---------- far: sky, stars, far roofs and trees (pale and blue, no blur) ----------
  const far = (
    <g>
      <defs>
        <linearGradient id={g("sky")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={dayish ? "#6fb4e6" : "#262a6e"} />
          <stop offset="0.45" stopColor={dayish ? "#b4def2" : "#4b4a92"} />
          <stop offset="0.78" stopColor={dayish ? "#f3efd6" : "#a46fa0"} />
          <stop offset="1" stopColor={dayish ? "#f3efd6" : "#f0a07a"} />
        </linearGradient>
      </defs>
      <rect x={-1200} y={-700} width={4800} height={1500} fill={url("sky")} />
      {!dayish && times(40, (i) => <circle key={i} cx={-300 + seeded(`hs-x${i}`, 0, 2700)} cy={-60 + seeded(`hs-y${i}`, 0, 330)} r={seeded(`hs-r${i}`, 1, 2.2)} fill="#fff4d8" opacity={seeded(`hs-o${i}`, 0.35, 0.9)} />)}
      {/* a band of far trees and roofs, pale and blue */}
      {times(12, (i) => <Crown key={`ft${i}`} x={-400 + i * 260 + seeded(`ft-x${i}`, -40, 40)} y={640} r={seeded(`ft-r${i}`, 60, 100)} spots={false} base={dayish ? "#6fae78" : "#28376a"} lit={dayish ? "#8fc890" : "#34457e"} />)}
      <FarHouse x={1080} y={690} w={300} h={130} wall={dayish ? "#cdd8e2" : "#4c5c8e"} roof={dayish ? "#8a93a8" : "#3a4272"} lamps={[0.25, 0.7]} />
      <FarHouse x={1500} y={684} w={260} h={120} wall={dayish ? "#d8d4c0" : "#55608f"} roof={dayish ? "#8a8294" : "#3b4170"} lamps={[0.4]} />
      <FarHouse x={-200} y={690} w={280} h={130} wall={dayish ? "#d6d0bc" : "#505b8c"} roof={dayish ? "#8a8294" : "#3a4272"} lamps={[0.3, 0.7]} />
    </g>
  );

  // ---------- mid: road, lawn, neighbours, a big tree, the street lamp and the mailbox ----------
  const neighbour = (x: number, w: number, h: number, c: string, windows: number[]) => {
    const y = 800;
    const rf = mix(c, "#1c1a36", 0.55);
    return (
      <g>
        <rect x={x} y={y - h} width={w} height={h} fill={c} stroke={dark(c, 0.4)} strokeWidth={3} />
        <rect x={x + w * 0.7} y={y - h} width={w * 0.3} height={h} fill={mix(c, "#141a3c", 0.28)} />
        <path d={`M ${x - 24} ${y - h + 4} L ${x + w * 0.48} ${y - h - 150} L ${x + w + 24} ${y - h + 4} Z`} fill={rf} stroke={dark(c, 0.5)} strokeWidth={3} />
        <path d={`M ${x + w * 0.48} ${y - h - 150} L ${x + w + 24} ${y - h + 4} H ${x + w * 0.62} Z`} fill={mix(rf, "#0c0a1c", 0.3)} />
        {times(Math.floor(h / 22), (r) => <line key={r} x1={x} x2={x + w} y1={y - h + 18 + r * 22} y2={y - h + 18 + r * 22} stroke={dark(c, 0.35)} strokeWidth={2} opacity={0.3} />)}
        {windows.map((wx, i) => (
          <g key={i}>
            <rect x={x + wx - 7} y={y - h + 46} width={62} height={92} fill={TRIM} stroke={TRIM_SHADE} strokeWidth={2} />
            <rect x={x + wx} y={y - h + 53} width={48} height={78} fill="#ffc874" />
            <rect x={x + wx + 24} y={y - h + 53} width={24} height={78} fill="#f0aa58" />
            <line x1={x + wx + 24} x2={x + wx + 24} y1={y - h + 53} y2={y - h + 131} stroke={TRIM} strokeWidth={3} />
            <line x1={x + wx} x2={x + wx + 48} y1={y - h + 92} y2={y - h + 92} stroke={TRIM} strokeWidth={3} />
          </g>
        ))}
        <rect x={x + w * 0.45} y={y - 100} width={40} height={100} fill={mix(c, "#fff4e0", 0.25)} stroke={dark(c, 0.4)} strokeWidth={3} />
        <rect x={x - 10} y={y - 8} width={w + 20} height={12} fill="#2a3a52" />
      </g>
    );
  };
  const mid = (
    <g>
      {/* far lawn, road, kerb and pavement */}
      <rect x={-1200} y={700} width={4800} height={110} fill="#2d4a58" />
      <rect x={-1200} y={792} width={4800} height={34} fill="#2d4f48" />
      <rect x={-1200} y={826} width={4800} height={40} fill="#3a3b58" />
      {times(18, (i) => <rect key={i} x={-300 + i * 190} y={846} width={86} height={6} fill="#8c8aa8" opacity={0.5} />)}
      <rect x={-1200} y={866} width={4800} height={10} fill="#9b98b4" />
      <rect x={-1200} y={876} width={4800} height={52} fill="#7a7794" />
      {neighbour(-130, 330, 250, "#6a74a8", [40, 190])}
      {neighbour(250, 270, 200, "#7d80ac", [30, 160])}
      {neighbour(700, 200, 170, "#7b86b4", [26])}
      {neighbour(480, 300, 260, "#5f78a6", [40, 200])}
      {/* a big tree behind the lamp */}
      <g>
        <path d="M 884 800 L 892 540 L 910 540 L 918 800 Z" fill="#1b2142" />
        <Crown x={900} y={500} r={96} base="#1c2f4a" lit="#27415c" spots={false} />
        <Crown x={850} y={560} r={70} base="#182a44" lit="#22384f" spots={false} />
        <Crown x={950} y={560} r={64} base="#182a44" lit="#21374e" spots={false} />
      </g>
      <FarHouse x={-900} y={800} w={340} h={200} wall="#5f6ba0" roof="#3b3f70" lamps={[0.3, 0.7]} />
    </g>
  );

  // ---------- the lawn, path, steps, railing, deck, wall and everything on it ----------
  const board = 22;
  const lawn = (
    <g>
      <rect x={-1200} y={928} width={2400} height={400} fill="#33564a" />
      <path d="M -1200 928 H 1200 V 960 H -1200 Z" fill="#3f6652" />
      <path d="M 300 928 H 1000 L 1100 1300 H -300 Z" fill="#3b6050" opacity={0.7} />
      {times(30, (i) => { const x = -700 + i * 66 + seeded(`gx${i}`, -20, 20); const y = 960 + seeded(`gy${i}`, 0, 220); return <path key={i} d={`M ${x} ${y} l -4 -14 M ${x + 5} ${y} l 1 -16 M ${x + 10} ${y} l 6 -13`} stroke="#4f7d5c" strokeWidth={2.5} strokeLinecap="round" />; })}
      {/* a concrete path from the pavement to the steps, wider at the bottom */}
      <path d="M 560 928 L 700 928 L 1010 1250 L 600 1250 Z" fill="#8f8ca6" />
      <path d="M 560 928 L 575 928 L 640 1250 L 600 1250 Z" fill="#a9a6bd" />
      {[0, 1, 2, 3].map((i) => { const y = 960 + i * 62; const f = (y - 928) / 322; return <line key={i} x1={560 + 40 * f} x2={700 + 310 * f} y1={y} y2={y} stroke="#6b6884" strokeWidth={3} />; })}
      {/* a bush at the foot of the porch */}
      <Crown x={940} y={985} r={86} base="#1d3d33" lit="#2f5a46" />
    </g>
  );

  const steps = (
    <g>
      {[0, 1].map((i) => {
        const y = yf(1030) + 6 + i * 38;
        const x0 = 1010 - i * 36;
        const x1 = 1290 + i * 40;
        return (
          <g key={i}>
            <rect x={x0} y={y} width={x1 - x0} height={12} fill="#aaa6bf" stroke="#4b4660" strokeWidth={2} />
            <rect x={x0} y={y + 12} width={x1 - x0} height={26} fill="#5e5a76" stroke="#3d3a52" strokeWidth={2} />
            <rect x={x0 + (x1 - x0) * 0.72} y={y + 12} width={(x1 - x0) * 0.28} height={26} fill="#4a4660" />
          </g>
        );
      })}
    </g>
  );

  const boardLines = times(46, (i) => {
    const xw = 800 + i * 62;
    let y = 1040;
    for (let n = 0; n < 3; n++) y = yf(VP.x + (xw - VP.x) * ((y - VP.y) / (FLOOR_Y - VP.y)));
    const x = VP.x + (xw - VP.x) * ((y - VP.y) / (FLOOR_Y - VP.y));
    return (
      <g key={i}>
        <line x1={xw} y1={FLOOR_Y} x2={x} y2={y} stroke="#352c33" strokeWidth={3} opacity={0.8} />
        <line x1={xw + 4} y1={FLOOR_Y} x2={x + 5} y2={y} stroke="#8a7770" strokeWidth={2} opacity={0.35} />
      </g>
    );
  });
  const deckPts = [[DECK_X, FLOOR_Y], [2600, FLOOR_Y], [2600, yf(2600)], [DECK_X, yf(DECK_X)]];
  const planks = (
    <g>
      <defs>
        <clipPath id={g("deckClip")}><polygon points={poly(deckPts)} /></clipPath>
        <linearGradient id={g("deckTone")} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4a3e45" /><stop offset="1" stopColor="#6c5b5d" /></linearGradient>
      </defs>
      <polygon points={poly(deckPts)} fill={url("deckTone")} />
      <g clipPath={url("deckClip")}>
        {boardLines}
        {[0.2, 0.46, 0.7].map((v, n) => <path key={n} d={`M ${DECK_X} ${FLOOR_Y + (yf(WALL_X) - FLOOR_Y) * v} L 2600 ${FLOOR_Y + (yf(2600) - FLOOR_Y) * v}`} stroke="#2e262c" strokeWidth={2} opacity={0.25} strokeDasharray="90 260" />)}
      </g>
      {/* the front edge: a lit board top, a dark face, dark skirting below with slats */}
      <path d={`M ${DECK_X} ${yf(DECK_X)} L 2600 ${yf(2600)} V ${yf(2600) + 22} L ${DECK_X} ${yf(DECK_X) + 22} Z`} fill="#8a766f" stroke="#3a2f33" strokeWidth={3} />
      <path d={`M ${DECK_X} ${yf(DECK_X) + 22} L 2600 ${yf(2600) + 22} V ${yf(2600) + 120} L ${DECK_X} ${yf(DECK_X) + 120} Z`} fill="#322c3c" />
      {times(40, (i) => { const x = DECK_X + 20 + i * 72; return <line key={i} x1={x} x2={x} y1={yf(x) + 22} y2={yf(x) + 120} stroke="#241f2c" strokeWidth={5} />; })}
    </g>
  );

  const sidingLines = times(Math.ceil((FLOOR_Y - 20) / board), (i) => (
    <g key={i}>
      <line x1={WALL_X} x2={2500} y1={-10 + i * board} y2={-10 + i * board} stroke={dark(WALL, 0.5)} strokeWidth={3} opacity={0.6} />
      <line x1={WALL_X} x2={2500} y1={-7 + i * board} y2={-7 + i * board} stroke={light(WALL, 0.28)} strokeWidth={2} opacity={0.3} />
    </g>
  ));
  const trim = (x: number, y: number, w: number, h: number) => (
    <g>
      <rect x={x} y={y} width={w} height={h} {...ink(TRIM, 3)} />
      <rect x={x + w * 0.62} y={y + 2} width={w * 0.38 - 2} height={h - 4} fill={TRIM_SHADE} opacity={0.55} />
    </g>
  );

  const house = (
    <g>
      <rect x={WALL_X} y={-120} width={1560} height={FLOOR_Y + 120} fill={WALL} />
      {sidingLines}
      <defs>
        <linearGradient id={g("wallShade")} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#10142e" stopOpacity={0.45} />
          <stop offset="0.35" stopColor="#10142e" stopOpacity={0.1} />
          <stop offset="0.7" stopColor="#10142e" stopOpacity={0} />
          <stop offset="1" stopColor="#10142e" stopOpacity={0.3} />
        </linearGradient>
        <linearGradient id={g("roofShade")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0c0e26" stopOpacity={0.6} /><stop offset="1" stopColor="#0c0e26" stopOpacity={0} />
        </linearGradient>
      </defs>
      <rect x={WALL_X} y={-120} width={1560} height={FLOOR_Y + 120} fill={url("wallShade")} />
      <rect x={WALL_X} y={-120} width={1560} height={540} fill={url("roofShade")} />
      {/* window: frame with a deep sill; the glass is in `lights` */}
      {trim(WIN.x0 - 26, WIN.y0 - 28, WIN.x1 - WIN.x0 + 52, 32)}
      {trim(WIN.x0 - 34, WIN.y1 - 6, WIN.x1 - WIN.x0 + 68, 34)}
      <rect x={WIN.x0 - 30} y={WIN.y1 + 28} width={WIN.x1 - WIN.x0 + 60} height={14} fill="#2c3e66" />
      {trim(WIN.x0 - 26, WIN.y0, 26, WIN.y1 - WIN.y0)}
      {trim(WIN.x1, WIN.y0, 26, WIN.y1 - WIN.y0)}
      {/* door frame */}
      {trim(DOOR.x0 - 30, DOOR.y0 - 32, DOOR.x1 - DOOR.x0 + 60, 34)}
      {trim(DOOR.x0 - 30, DOOR.y0, 30, FLOOR_Y - DOOR.y0)}
      {trim(DOOR.x1, DOOR.y0, 30, FLOOR_Y - DOOR.y0)}
      <rect x={WALL_X} y={FLOOR_Y - 36} width={1560} height={36} fill={mix(WALL, "#20243a", 0.35)} stroke={dark(WALL, 0.5)} strokeWidth={3} />
      <rect x={WALL_X} y={FLOOR_Y - 36} width={1560} height={6} fill={light(WALL, 0.15)} opacity={0.5} />
      {/* the porch roof: a dark soffit, a slanted fascia board, the wind chime */}
      <polygon points={poly([[WALL_X - 150, -120], [2600, -120], [2600, 128], [WALL_X - 150, 160]])} fill="#232240" />
      {times(16, (i) => <line key={`sf${i}`} x1={WALL_X - 150 + i * 110} x2={WALL_X - 150 + i * 110 - 90} y1={160 - i * 2} y2={-120} stroke="#33305a" strokeWidth={3} opacity={0.8} />)}
      <rect x={WALL_X - 150} y={-120} width={26} height={280} fill="#17162e" />
      <polygon points={poly([[WALL_X - 150, 160], [2600, 128], [2600, 168], [WALL_X - 150, 200]])} {...ink("#dedbd2", 3)} />
      <polygon points={poly([[WALL_X - 150, 200], [2600, 168], [2600, 180], [WALL_X - 150, 212]])} fill="#2d2b48" />
      <line x1={1240} x2={1240} y1={196} y2={260} stroke="#9a96a8" strokeWidth={3} />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={1226 + i * 9} y={260} width={6} height={56 + (i % 2) * 26} fill="#bcc0cc" stroke="#6a6e7c" strokeWidth={1.5} />)}
      <ellipse cx={1250} cy={352} rx={9} ry={14} fill="#aeb2c0" stroke="#5f6372" strokeWidth={2} />
      {/* the rocking chair with a plaid blanket, in front of the wall */}
      <g transform="translate(1320 925)">
        <path d="M -78 14 Q 0 42 90 12" stroke="#2f2018" strokeWidth={10} fill="none" strokeLinecap="round" />
        <path d="M -56 2 L -64 -170 Q -66 -280 -36 -292 H 24 Q 46 -280 44 -170 L 50 0" fill="none" stroke="#4a3022" strokeWidth={11} strokeLinejoin="round" />
        {[-40, -18, 4, 26].map((x, i) => <line key={i} x1={x} y1={-262} x2={x + 2} y2={-168} stroke="#3a2418" strokeWidth={6} />)}
        <path d="M -66 -112 L 66 -116 L 76 -100 L -68 -96 Z" {...ink("#6b4630", 3)} />
        <path d="M -62 -136 Q -10 -168 46 -144 L 50 -100 Q -10 -80 -66 -102 Z" fill="#a98a6a" stroke="#4a3022" strokeWidth={3} />
        <path d="M -10 -140 Q 24 -150 46 -144 L 50 -100 Q 28 -92 -2 -98 Z" fill="#8a6a50" />
        {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} d={`M ${-58 + i * 20} ${-142 + (i % 2) * 2} L ${-62 + i * 20} -102`} stroke="#6f3a32" strokeWidth={5} opacity={0.55} />)}
        <path d="M -58 -118 H 48 M -60 -128 H 44" stroke="#6f3a32" strokeWidth={4} opacity={0.5} />
        <path d="M -54 -108 Q -96 -70 -90 28 L -34 20 Q -40 -42 -22 -100 Z" fill="#b08c68" stroke="#4a3022" strokeWidth={3} />
        <path d="M -54 -108 Q -80 -70 -78 -10 L -66 -12 Q -68 -64 -42 -106 Z" fill="#8b6c52" />
        {[0, 1, 2, 3].map((i) => <line key={`b${i}`} x1={-86 + i * 10} y1={-30 + i * 6} x2={-70 + i * 9} y2={22} stroke="#6f2f2f" strokeWidth={4} opacity={0.7} />)}
      </g>
      {/* a big terracotta pot with a trailing plant, and a fern in a teal pot */}
      <g transform="translate(1560 940)">
        <ellipse cx={4} cy={6} rx={78} ry={14} fill="#1a1426" opacity={0.45} />
        <path d="M -52 0 L -64 -150 H 64 L 52 0 Z" fill="#b5654a" stroke="#6a3322" strokeWidth={3.5} />
        <path d="M 14 -150 H 64 L 52 0 H 22 Z" fill="#8f4a36" />
        <rect x={-72} y={-170} width={144} height={30} rx={8} fill="#c97558" stroke="#6a3322" strokeWidth={3.5} />
        <rect x={20} y={-170} width={52} height={30} rx={8} fill="#a35a42" />
        {[[-80, -230, -44], [-40, -300, -22], [0, -330, -2], [40, -300, 20], [80, -236, 42], [-110, -190, -66], [110, -196, 62], [-20, -250, -12], [30, -260, 14]].map(([x, y, r], i) => (
          <g key={i} transform={`translate(${x * 0.35} -165) rotate(${r})`}>
            <path d={`M 0 0 Q -34 ${(y + 165) * 0.5} 0 ${y + 165} Q 34 ${(y + 165) * 0.5} 0 0 Z`} fill={i % 2 ? "#2f6a3f" : "#3b7a48"} stroke="#173a22" strokeWidth={3} />
            <path d={`M 0 0 Q 34 ${(y + 165) * 0.5} 0 ${y + 165} Q 6 ${(y + 165) * 0.5} 0 0 Z`} fill="#1f4a2b" opacity={0.6} />
          </g>
        ))}
        <path d="M 60 -150 Q 94 -100 78 -30" stroke="#2f6a3f" strokeWidth={6} fill="none" />
        {[[-1, -50], [1, -80], [-1, -104], [1, -20]].map(([d, y], i) => <ellipse key={i} cx={78 + d * 6} cy={y} rx={14} ry={8} fill="#3b7a48" stroke="#173a22" strokeWidth={2} transform={`rotate(${d * 30} ${78 + d * 6} ${y})`} />)}
      </g>
      <g transform="translate(1455 935)">
        <ellipse cx={0} cy={6} rx={56} ry={10} fill="#1a1426" opacity={0.45} />
        <path d="M -40 0 L -46 -70 H 46 L 40 0 Z" fill="#3e7f84" stroke="#1f4a50" strokeWidth={3.5} />
        <path d="M 8 -70 H 46 L 40 0 H 12 Z" fill="#2c6066" />
        {[-70, -48, -26, -4, 18, 40, 62].map((a, i) => (
          <path key={i} d={`M 0 -66 Q ${a * 0.9} ${-130 - (i % 3) * 22} ${a * 1.6} ${-100 - (i % 2) * 40}`} stroke={i % 2 ? "#3b7a48" : "#2a6038"} strokeWidth={9} fill="none" strokeLinecap="round" />
        ))}
      </g>
    </g>
  );

  /** The corner post at the front left of the porch: a lit right side and a dark left side, a base and a capital. */
  const post = (x: number, baseY: number) => (
    <g>
      <rect x={x - 6} y={baseY - 22} width={72} height={26} {...ink(TRIM, 3)} />
      <rect x={x} y={200} width={60} height={baseY - 200} fill={TRIM} stroke={dark(TRIM, 0.45)} strokeWidth={3} />
      <rect x={x} y={200} width={26} height={baseY - 200} fill={TRIM_SHADE} opacity={0.75} />
      <rect x={x - 8} y={196} width={76} height={28} {...ink(TRIM, 3)} />
      <rect x={x - 8} y={196} width={30} height={28} fill={TRIM_SHADE} opacity={0.6} />
    </g>
  );
  /** The railing along the front left of the deck, with square balusters, a top rail and a bottom rail. */
  const railing = (() => {
    const x0 = 960;
    const x1 = 1130;
    const y0 = yf(x0) - 8;
    const y1 = yf(x1) - 8;
    const hgt = 150;
    const top = (x: number) => y0 + ((y1 - y0) * (x - x0)) / (x1 - x0) - hgt;
    const bot = (x: number) => y0 + ((y1 - y0) * (x - x0)) / (x1 - x0) - 18;
    return (
      <g>
        <rect x={x0 - 14} y={top(x0) - 22} width={30} height={hgt + 40} {...ink(TRIM, 3)} />
        <rect x={x0 - 14} y={top(x0) - 22} width={12} height={hgt + 40} fill={TRIM_SHADE} opacity={0.7} />
        <rect x={x0 - 20} y={top(x0) - 32} width={42} height={14} {...ink(TRIM, 3)} />
        {times(10, (i) => {
          const x = x0 + 22 + i * 15.5;
          return <rect key={i} x={x} y={top(x) + 12} width={7} height={bot(x) - top(x) - 8} fill="#ece9e0" stroke="#7d7a88" strokeWidth={1.5} />;
        })}
        <polygon points={poly([[x0, top(x0)], [x1, top(x1)], [x1, top(x1) + 14], [x0, top(x0) + 14]])} {...ink(TRIM, 3)} />
        <polygon points={poly([[x0, bot(x0)], [x1, bot(x1)], [x1, bot(x1) + 10], [x0, bot(x0) + 10]])} {...ink(TRIM, 3)} />
      </g>
    );
  })();

  const stage = (
    <g>
      {lawn}
      {house}
      {planks}
      {steps}
      {railing}
      {post(1110, yf(1110) - 24)}
      {/* the mailbox */}
      <g>
        <rect x={886} y={800} width={14} height={106} fill="#1d1e2e" />
        <path d="M 856 756 H 928 Q 940 756 940 770 V 800 H 856 Z" fill="#2a2c40" stroke="#14151f" strokeWidth={3} />
        <path d="M 856 756 H 928 Q 940 756 940 770 V 776 H 856 Z" fill="#454860" />
        <rect x={925} y={766} width={5} height={24} fill="#8b3b3b" />
      </g>

      {/* the doormat, in perspective */}
      <polygon points={poly([[DOOR.x0 + 24, FLOOR_Y + 54], [DOOR.x1 - 40, FLOOR_Y + 54], [DOOR.x1 - 10, FLOOR_Y + 96], [DOOR.x0 - 30, FLOOR_Y + 96]])} fill="#7a5c38" stroke="#3a2a18" strokeWidth={3} />
      <polygon points={poly([[DOOR.x0 + 40, FLOOR_Y + 62], [DOOR.x1 - 52, FLOOR_Y + 62], [DOOR.x1 - 30, FLOOR_Y + 88], [DOOR.x0 - 6, FLOOR_Y + 88]])} fill="none" stroke="#a88858" strokeWidth={2} strokeDasharray="6 5" />
      {/* marigolds in a little pot by the door */}
      <g transform="translate(2010 968)">
        <ellipse cx={0} cy={8} rx={50} ry={9} fill="#1a1426" opacity={0.45} />
        <path d="M -34 0 L -40 -50 H 40 L 34 0 Z" fill="#b5654a" stroke="#6a3322" strokeWidth={3} />
        <path d="M 8 -50 H 40 L 34 0 H 10 Z" fill="#8f4a36" />
        {[[-26, -70], [-8, -80], [12, -76], [28, -66], [-16, -62], [4, -64]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={11} fill={i % 2 ? "#e8842c" : "#f0a030"} stroke="#8a4a14" strokeWidth={2} />)}
        {[[-34, -58], [34, -56], [0, -52]].map(([a, b], i) => <ellipse key={i} cx={a} cy={b} rx={14} ry={6} fill="#2f6a3f" />)}
      </g>
    </g>
  );

  // ---------- lights: warm glass, the hall, the lamp and the light that falls on wall and deck ----------
  const winW = (WIN.x1 - WIN.x0) / 2;
  const winH = (WIN.y1 - WIN.y0) / 3;
  const doorW = DOOR.x1 - DOOR.x0;
  const doorH = FLOOR_Y - DOOR.y0;
  const leafFill = mix("#ece8de", "#b6b3b8", open * 0.3);
  const dx = DOOR.x0;
  const dTop = DOOR.y0;
  const door = Math.min(1, open * 2);
  const lights = (
    <g>
      <defs>
        <linearGradient id={g("win")} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffd488" /><stop offset="1" stopColor="#f5b361" /></linearGradient>
        <linearGradient id={g("hall")} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e9a460" /><stop offset="1" stopColor="#f6c27a" /></linearGradient>
        <clipPath id={g("clipDoor")}><rect x={dx} y={dTop} width={doorW} height={doorH} /></clipPath>
        <clipPath id={g("clipWin")}><rect x={WIN.x0} y={WIN.y0} width={WIN.x1 - WIN.x0} height={WIN.y1 - WIN.y0} /></clipPath>
        <clipPath id={g("clipWall")}><rect x={WALL_X} y={0} width={1560} height={FLOOR_Y} /></clipPath>
        <clipPath id={g("clipLawn")}><rect x={-1200} y={0} width={DECK_X + 1200} height={1300} /></clipPath>
        <clipPath id={g("clipDeck")}><polygon points={poly(deckPts)} /></clipPath>
        <linearGradient id={g("deckPool")} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffbd68" stopOpacity={0.62} /><stop offset="1" stopColor="#ffbd68" stopOpacity={0.18} /></linearGradient>
        <linearGradient id={g("wallPool")} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffc277" stopOpacity={0.5} /><stop offset="1" stopColor="#ffc277" stopOpacity={0.04} /></linearGradient>
        <radialGradient id={g("lampHalo")}><stop offset="0" stopColor="#ffd890" stopOpacity={0.55} /><stop offset="0.4" stopColor="#ffd890" stopOpacity={0.2} /><stop offset="1" stopColor="#ffd890" stopOpacity={0} /></radialGradient>
        <radialGradient id={g("sconceHalo")}><stop offset="0" stopColor="#ffd890" stopOpacity={0.7} /><stop offset="0.35" stopColor="#ffd890" stopOpacity={0.25} /><stop offset="1" stopColor="#ffd890" stopOpacity={0} /></radialGradient>
      </defs>

      {/* light on the wall from the sconce: a cone with a hard edge, and a tighter one inside */}
      <g clipPath={url("clipWall")}>
        <polygon points={poly([[SCONCE.x - 20, SCONCE.y + 10], [SCONCE.x + 20, SCONCE.y + 10], [SCONCE.x + 230, 700], [SCONCE.x - 330, 700]])} fill={url("wallPool")} />
        <polygon points={poly([[SCONCE.x - 12, SCONCE.y + 14], [SCONCE.x + 12, SCONCE.y + 14], [SCONCE.x + 110, 520], [SCONCE.x - 170, 520]])} fill="#ffd9a0" opacity={0.14} />
        <polygon points={poly([[WIN.x0 - 26, WIN.y1 + 40], [WIN.x1 + 26, WIN.y1 + 40], [WIN.x1 + 120, FLOOR_Y], [WIN.x0 - 120, FLOOR_Y]])} fill="#ffbd68" opacity={0.16} />
        {[[-60, 50], [-30, 130], [40, 90], [-90, 190], [70, 210]].map(([a, b], i) => <circle key={i} cx={SCONCE.x + a} cy={SCONCE.y + b} r={2.6} fill="#ffe9b0" opacity={0.85} />)}
      </g>

      {/* the lit window: warm glass, a curtain on each side, white bars */}
      <g clipPath={url("clipWin")}>
        <rect x={WIN.x0} y={WIN.y0} width={WIN.x1 - WIN.x0} height={WIN.y1 - WIN.y0} fill={url("win")} />
        <rect x={WIN.x0} y={WIN.y0} width={WIN.x1 - WIN.x0} height={26} fill="#fff0cc" opacity={0.55} />
        <path d={`M ${WIN.x0} ${WIN.y0 + 30} Q ${WIN.x0 + 50} ${WIN.y0 + 70} ${WIN.x0 + 64} ${WIN.y0 + 190} Q ${WIN.x0 + 60} ${WIN.y1 - 60} ${WIN.x0 + 84} ${WIN.y1} H ${WIN.x0} Z`} fill="#fbe6bc" />
        <path d={`M ${WIN.x0 + 22} ${WIN.y0 + 40} Q ${WIN.x0 + 36} ${WIN.y0 + 190} ${WIN.x0 + 24} ${WIN.y1} H ${WIN.x0 + 40} Q ${WIN.x0 + 52} ${WIN.y0 + 200} ${WIN.x0 + 38} ${WIN.y0 + 60} Z`} fill="#e6c48e" opacity={0.7} />
        <path d={`M ${WIN.x1} ${WIN.y0 + 30} Q ${WIN.x1 - 50} ${WIN.y0 + 70} ${WIN.x1 - 64} ${WIN.y0 + 190} Q ${WIN.x1 - 60} ${WIN.y1 - 60} ${WIN.x1 - 84} ${WIN.y1} H ${WIN.x1} Z`} fill="#f6dcae" />
        <path d={`M ${WIN.x1 - 18} ${WIN.y0 + 40} Q ${WIN.x1 - 34} ${WIN.y0 + 190} ${WIN.x1 - 22} ${WIN.y1} H ${WIN.x1 - 6} Q ${WIN.x1 - 18} ${WIN.y0 + 200} ${WIN.x1 - 14} ${WIN.y0 + 60} Z`} fill="#dcb67e" opacity={0.7} />
        <path d={`M ${WIN.x0 + winW - 6} ${WIN.y0} h 12 v ${WIN.y1 - WIN.y0} h -12 Z`} fill={TRIM} stroke="#9c998f" strokeWidth={2} />
        {[1, 2].map((r) => <rect key={r} x={WIN.x0} y={WIN.y0 + winH * r - 5} width={WIN.x1 - WIN.x0} height={10} fill={TRIM} stroke="#9c998f" strokeWidth={2} />)}
      </g>
      <rect x={WIN.x0} y={WIN.y0} width={WIN.x1 - WIN.x0} height={WIN.y1 - WIN.y0} fill="none" stroke="#9c998f" strokeWidth={3} />

      {/* the doorway: a warm hall with depth: side wall, back wall with a picture, stairs, a coat rack, a wooden floor */}
      <g clipPath={url("clipDoor")}>
        <rect x={dx} y={dTop} width={doorW} height={doorH} fill={url("hall")} />
        <polygon points={poly([[dx, dTop], [dx + doorW, dTop], [dx + doorW - 36, dTop + 56], [dx + 70, dTop + 56]])} fill="#b87638" />
        <polygon points={poly([[dx, dTop], [dx + 70, dTop + 56], [dx + 70, FLOOR_Y - 120], [dx, FLOOR_Y]])} fill="#c98440" />
        <rect x={dx + 90} y={dTop + 120} width={54} height={FLOOR_Y - dTop - 240} fill="#9a5a2c" />
        <rect x={dx + 82} y={dTop + 70} width={76} height={92} fill="#5a3a22" stroke="#3a2414" strokeWidth={3} />
        <rect x={dx + 90} y={dTop + 78} width={60} height={76} fill="#8fb08a" />
        <polygon points={poly([[dx + 90, dTop + 154], [dx + 90, dTop + 120], [dx + 112, dTop + 106], [dx + 150, dTop + 128], [dx + 150, dTop + 154]])} fill="#5e8a66" />
        <rect x={dx + 90} y={dTop + 78} width={60} height={28} fill="#b8c8b0" />
        <polygon points={poly([[dx, FLOOR_Y], [dx + 70, FLOOR_Y - 120], [dx + doorW, FLOOR_Y - 120], [dx + doorW, FLOOR_Y]])} fill="#d89a58" />
        {times(7, (i) => <line key={i} x1={dx + 70 + i * 36} y1={FLOOR_Y - 120} x2={dx - 40 + i * 52} y2={FLOOR_Y} stroke="#9a5a2a" strokeWidth={2.5} opacity={0.7} />)}
        <rect x={dx + 70} y={FLOOR_Y - 150} width={doorW - 70} height={30} fill="#e0b98a" stroke="#8a5428" strokeWidth={2} />
        {times(8, (i) => {
          const x = dx + 110 + i * 19;
          const y = FLOOR_Y - 120 - i * 30;
          return (
            <g key={i}>
              <rect x={x} y={y - 30} width={dx + doorW - x} height={30} fill="#9a5a2c" />
              <rect x={x} y={y - 34} width={dx + doorW - x} height={8} fill="#f0cf9a" />
            </g>
          );
        })}
        <rect x={dx + 14} y={dTop + 190} width={6} height={170} fill="#5a3a22" />
        <path d={`M ${dx + 6} ${dTop + 190} h 22 M ${dx + 10} ${dTop + 206} l 14 -8`} stroke="#3a2414" strokeWidth={4} strokeLinecap="round" />
        <path d={`M ${dx + 18} ${dTop + 204} q 30 10 26 60 l -4 90 h -34 l 2 -90 q -2 -44 10 -60 Z`} fill="#8a5a3a" stroke="#4a2c1c" strokeWidth={3} />
        <path d={`M ${dx + 34} ${dTop + 210} q 14 20 6 60 l -2 84 h -8 Z`} fill="#6a4228" />
      </g>
      <polygon points={poly([[dx, dTop], [dx + 18, dTop + 14], [dx + 18, FLOOR_Y - 8], [dx, FLOOR_Y]])} fill="#cdbfae" />
      <polygon points={poly([[dx, dTop], [dx + doorW, dTop], [dx + doorW - 18, dTop + 14], [dx + 18, dTop + 14]])} fill="#bfae98" />
      <DoorLeaf x0={DOOR.x0} x1={DOOR.x1} top={DOOR.y0} floor={FLOOR_Y} open={open} color={leafFill} line="#8c8a98" />

      {/* the sconce on the wall */}
      <ellipse cx={SCONCE.x} cy={SCONCE.y + 6} rx={150} ry={130} fill={url("sconceHalo")} />
      <g>
        <rect x={SCONCE.x - 22} y={SCONCE.y - 52} width={34} height={14} fill="#2c2a34" />
        <path d={`M ${SCONCE.x + 8} ${SCONCE.y - 46} q 24 4 22 28`} stroke="#2c2a34" strokeWidth={7} fill="none" />
        <path d={`M ${SCONCE.x + 4} ${SCONCE.y - 20} H ${SCONCE.x + 46} L ${SCONCE.x + 52} ${SCONCE.y + 8} Q ${SCONCE.x + 26} ${SCONCE.y + 24} ${SCONCE.x} ${SCONCE.y + 8} Z`} fill="#ffe6a8" stroke="#3a3040" strokeWidth={3} />
        <path d={`M ${SCONCE.x + 26} ${SCONCE.y - 20} H ${SCONCE.x + 46} L ${SCONCE.x + 52} ${SCONCE.y + 8} Q ${SCONCE.x + 40} ${SCONCE.y + 16} ${SCONCE.x + 26} ${SCONCE.y + 18} Z`} fill="#f2b862" />
      </g>

      {/* light on the deck: a pool from the window and the sconce, and a long one from the open door; hard edges */}
      <g clipPath={url("clipDeck")}>
        <ellipse cx={(WIN.x0 + WIN.x1) / 2 - 30} cy={990} rx={250} ry={74} fill="#ffb85e" opacity={0.2} />
        <ellipse cx={(WIN.x0 + WIN.x1) / 2 - 30} cy={980} rx={150} ry={44} fill="#ffd9a0" opacity={0.14} />
        <ellipse cx={SCONCE.x - 40} cy={960} rx={150} ry={40} fill="#ffc070" opacity={0.14} />
        {open > 0.05 && (
          <g opacity={door}>
            <polygon points={poly([[dx - 6, FLOOR_Y], [DOOR.x1 + 6, FLOOR_Y], [DOOR.x1 + 120, 1070], [dx - 420, 1070]])} fill={url("deckPool")} />
            <polygon points={poly([[dx + 10, FLOOR_Y], [DOOR.x1 - 10, FLOOR_Y], [DOOR.x1 + 50, 1010], [dx - 200, 1010]])} fill="#ffd9a0" opacity={0.16} />
          </g>
        )}
      </g>

      {/* the street lamp, in the light layer so it lines up with its halo */}
            <g>
        <path d="M 802 906 L 806 450 H 818 L 822 906 Z" fill="#1c1d2e" />
        <path d="M 806 450 H 812 L 814 906 H 802 Z" fill="#34374e" />
        <rect x={790} y={904} width={44} height={14} fill="#1c1d2e" />
        <path d="M 788 434 H 836 L 826 398 H 798 Z" fill="#ffe7b0" stroke="#1c1d2e" strokeWidth={4} />
        <path d="M 812 398 H 826 L 836 434 H 812 Z" fill="#f0c680" />
        <path d="M 794 396 H 830 L 812 378 Z" fill="#1c1d2e" />
      </g>
      {/* a warm pool on the grass and the pavement, and a halo round the lantern */}
      <ellipse cx={812} cy={414} rx={190} ry={170} fill={url("lampHalo")} />
      <g clipPath={url("clipLawn")}>
        <ellipse cx={812} cy={930} rx={300} ry={60} fill="#ffd48a" opacity={0.16} />
        <ellipse cx={812} cy={930} rx={170} ry={32} fill="#ffe2a8" opacity={0.14} />
      </g>
      <circle cx={812} cy={416} r={14} fill="#fff6d6" opacity={0.9} />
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
    </g>
  );

  // ---------- foreground: dark leaves and bushes close to the lens, at the corners only ----------
  const leaf = (d: number, i: number): ReactNode => (
    <g key={i}>
      <path d={`M 0 0 q ${d * 2} -${150 + i * 20} ${d * 1.4} -${280 - i * 10} q ${40 + i * 10} 100 ${-d * 0.1} 200 Z`} fill={i % 2 ? "#1d3d2a" : "#14301f"} />
      <path d={`M 0 0 q ${d * 2} -${150 + i * 20} ${d * 1.4} -${280 - i * 10} q -14 90 ${-d * 0.5} 200 Z`} fill="#2c5a3a" opacity={0.7} />
    </g>
  );
  const foreground = [
    {
      p: 1.18,
      node: (
        <g>
          <g transform="translate(-40 1130)">
            <ellipse cx={0} cy={0} rx={270} ry={150} fill="#14241d" />
            <ellipse cx={-70} cy={-40} rx={160} ry={100} fill="#1f3a2d" />
            <ellipse cx={140} cy={-30} rx={120} ry={90} fill="#1a3026" />
          </g>
          <g transform="translate(2190 1110)">{[-60, -20, 20, 60].map(leaf)}</g>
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
