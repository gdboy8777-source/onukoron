import { seeded } from "../../shared";
import { SKY, dark, ink, light, mix, times } from "../draw";
import type { SetBuilder } from "./types";

/**
 * A North American suburban street, day or evening (target: docs/style/target-side-view.jpg).
 * Scale: 1 m = 305 px. People walk on the pavement in front: feet at y = 960. The street runs away to a point near (960, 600):
 * a road on the left, a lawn in the middle, two rows of houses that get smaller towards the middle.
 * Each house is lit from the left: a light face, a shaded right part with a hard edge, a shaded half of the roof.
 * Depth: sky and far trees (pale), far houses, the two rows, lawn, front pavement, bushes at the corners.
 * No blur filters: the soft things far away are drawn paler and bluer. Windows are lit in the evening and at night.
 */
const TRIM = "#f1ece0";
const VP = { x: 960, y: 600 };
const poly = (pts: number[][]) => pts.map((p) => p.join(",")).join(" ");

type HouseProps = {
  x: number; y: number; w: number; h: number; wall: string; roof: string;
  kind?: "gable" | "hip"; windows?: number[]; porch?: boolean; shutters?: boolean; lit: boolean; haze?: number;
};

/** A house seen from the front. (x, y) = left end of the foundation line. `haze` 0..1 mixes it towards the sky colour (far away). */
const House = ({ x, y, w, h, wall, roof, kind = "gable", windows = [0.2, 0.7], porch = false, shutters = false, lit, haze = 0 }: HouseProps) => {
  const hz = (c: string) => (haze > 0 ? mix(c, "#b9d4ea", haze) : c);
  const W = hz(wall);
  const R = hz(roof);
  const rh = Math.min(h * 0.55, w * 0.34);
  const top = y - h;
  const sw = Math.max(2, 3 - haze * 2);
  const glass = lit ? "#ffcf82" : "#a9d2ec";
  const lines = Math.floor(h / 20);
  return (
    <g>
      <rect x={x} y={top} width={w} height={h} fill={W} stroke={dark(W, 0.4)} strokeWidth={sw} />
      {times(lines, (i) => <line key={i} x1={x} x2={x + w} y1={top + 14 + i * 20} y2={top + 14 + i * 20} stroke={dark(W, 0.3)} strokeWidth={1.6} opacity={0.4} />)}
      <rect x={x + w * 0.74} y={top} width={w * 0.26} height={h} fill={dark(W, 0.2)} opacity={0.55} />
      {/* the roof */}
      {kind === "gable" ? (
        <g>
          <polygon points={poly([[x - 16, top + 4], [x + w / 2, top - rh], [x + w + 16, top + 4]])} fill={R} stroke={dark(R, 0.4)} strokeWidth={sw} strokeLinejoin="round" />
          <polygon points={poly([[x + w / 2, top - rh], [x + w + 16, top + 4], [x + w * 0.6, top + 4]])} fill={dark(R, 0.25)} />
          <polygon points={poly([[x + w * 0.33, top - rh * 0.1], [x + w * 0.67, top - rh * 0.1], [x + w * 0.5, top - rh * 0.66]])} fill={W} stroke={dark(W, 0.4)} strokeWidth={sw} opacity={0} />
          <rect x={x + w * 0.5 - 15} y={top - rh * 0.42} width={30} height={rh * 0.38} fill={glass} stroke={TRIM} strokeWidth={3} />
        </g>
      ) : (
        <g>
          <polygon points={poly([[x - 18, top + 4], [x + w * 0.16, top - rh * 0.8], [x + w * 0.84, top - rh * 0.8], [x + w + 18, top + 4]])} fill={R} stroke={dark(R, 0.4)} strokeWidth={sw} strokeLinejoin="round" />
          <polygon points={poly([[x + w * 0.62, top - rh * 0.8], [x + w * 0.84, top - rh * 0.8], [x + w + 18, top + 4], [x + w * 0.7, top + 4]])} fill={dark(R, 0.25)} />
        </g>
      )}
      {/* windows with white frames, a mullion and a lit or sky-blue pane; shutters on some */}
      {windows.map((p, i) => {
        const ww = Math.min(w * 0.17, 64);
        const wh = Math.min(h * 0.34, ww * 1.5);
        const wx = x + w * p;
        const wy = top + h * 0.2;
        return (
          <g key={i}>
            {shutters && <rect x={wx - ww * 0.4} y={wy} width={ww * 0.28} height={wh} fill={hz("#34455e")} />}
            {shutters && <rect x={wx + ww * 1.12} y={wy} width={ww * 0.28} height={wh} fill={hz("#34455e")} />}
            <rect x={wx - 5} y={wy - 5} width={ww + 10} height={wh + 10} fill={TRIM} stroke={dark(TRIM, 0.4)} strokeWidth={2} />
            <rect x={wx} y={wy} width={ww} height={wh} fill={glass} />
            <rect x={wx + ww * 0.55} y={wy} width={ww * 0.45} height={wh} fill={lit ? "#f2b05c" : "#8bbbd8"} />
            <line x1={wx + ww / 2} x2={wx + ww / 2} y1={wy} y2={wy + wh} stroke={TRIM} strokeWidth={3} />
            <line x1={wx} x2={wx + ww} y1={wy + wh / 2} y2={wy + wh / 2} stroke={TRIM} strokeWidth={3} />
          </g>
        );
      })}
      {/* the door, and a small porch with a roof, two posts and steps */}
      {(() => {
        const dw = Math.min(46, w * 0.12);
        const dxx = x + w * (porch ? 0.42 : 0.44);
        const dh = Math.min(100, h * 0.4);
        return (
          <g>
            <rect x={dxx - 5} y={y - dh - 5} width={dw + 10} height={dh + 5} fill={TRIM} stroke={dark(TRIM, 0.4)} strokeWidth={2} />
            <rect x={dxx} y={y - dh} width={dw} height={dh} fill={hz("#6b4a3a")} />
            <rect x={dxx + dw * 0.18} y={y - dh * 0.88} width={dw * 0.64} height={dh * 0.34} fill={dark("#6b4a3a", 0.2)} />
            {porch && (
              <g>
                <polygon points={poly([[dxx - 70, y - dh - 22], [dxx + dw + 70, y - dh - 22], [dxx + dw + 90, y - dh - 4], [dxx - 90, y - dh - 4]])} fill={R} stroke={dark(R, 0.4)} strokeWidth={sw} />
                <rect x={dxx - 70} y={y - dh - 4} width={9} height={dh + 4} fill={TRIM} stroke={dark(TRIM, 0.4)} strokeWidth={1.5} />
                <rect x={dxx + dw + 61} y={y - dh - 4} width={9} height={dh + 4} fill={TRIM} stroke={dark(TRIM, 0.4)} strokeWidth={1.5} />
                <rect x={dxx - 84} y={y - 10} width={dw + 168} height={14} fill={hz("#b9b4ac")} stroke={dark("#b9b4ac", 0.4)} strokeWidth={2} />
                <rect x={dxx - 60} y={y + 4} width={dw + 120} height={12} fill={hz("#9d9890")} />
                <rect x={dxx - 70} y={y - 54} width={dw + 140} height={6} fill={TRIM} />
                {times(7, (i) => <rect key={i} x={dxx - 66 + i * ((dw + 128) / 6)} y={y - 48} width={4} height={36} fill={TRIM} />)}
              </g>
            )}
          </g>
        );
      })()}
      <rect x={x - 4} y={y - 12} width={w + 8} height={14} fill={dark(W, 0.45)} />
    </g>
  );
};

/** A round tree: a dark shade half on the right, a lit crown on the left with leaf clumps. */
const Tree = ({ x, y, r, trunk = 24, haze = 0, dayish }: { x: number; y: number; r: number; trunk?: number; haze?: number; dayish: boolean }) => {
  const hz = (c: string) => (haze > 0 ? mix(c, "#b9d4ea", haze) : c);
  const base = hz(dayish ? "#4f9a58" : "#2f6a4a");
  const lit = hz(dayish ? "#78bf66" : "#4a8a5e");
  return (
    <g>
      <path d={`M ${x - trunk / 2} ${y} L ${x - trunk * 0.3} ${y - r * 1.2} H ${x + trunk * 0.3} L ${x + trunk / 2} ${y} Z`} fill={hz("#5a4636")} />
      <ellipse cx={x} cy={y - r * 1.55} rx={r} ry={r * 0.9} fill={base} />
      <ellipse cx={x - r * 0.42} cy={y - r * 1.2} rx={r * 0.55} ry={r * 0.5} fill={base} />
      <ellipse cx={x + r * 0.46} cy={y - r * 1.2} rx={r * 0.5} ry={r * 0.46} fill={base} />
      <path d={`M ${x - r} ${y - r * 1.5} A ${r} ${r * 0.9} 0 0 1 ${x + r * 0.2} ${y - r * 2.4} Q ${x - r * 0.4} ${y - r * 1.9} ${x - r * 0.1} ${y - r * 1.2} Q ${x - r * 0.7} ${y - r * 1.0} ${x - r * 0.95} ${y - r * 1.2} Z`} fill={lit} />
      {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={x - r * 0.6 + i * r * 0.25} cy={y - r * 1.9 + (i % 2) * r * 0.25} rx={r * 0.14} ry={r * 0.08} fill={light(lit, 0.18)} opacity={0.7} />)}
    </g>
  );
};

const Bush = ({ x, y, r, c }: { x: number; y: number; r: number; c: string }) => (
  <g>
    <ellipse cx={x} cy={y - r * 0.5} rx={r} ry={r * 0.62} fill={c} stroke={dark(c, 0.4)} strokeWidth={2.5} />
    <path d={`M ${x - r} ${y - r * 0.5} A ${r} ${r * 0.62} 0 0 1 ${x + r * 0.1} ${y - r * 1.1} Q ${x - r * 0.3} ${y - r * 0.6} ${x - r * 0.4} ${y - r * 0.2} Q ${x - r * 0.8} ${y - r * 0.2} ${x - r} ${y - r * 0.5} Z`} fill={light(c, 0.22)} />
  </g>
);

export const suburb: SetBuilder = ({ mood, uid }) => {
  const sky = SKY[mood];
  const dayish = mood === "day" || mood === "memory";
  const lit = mood !== "day" && mood !== "memory";
  const g = (k: string) => `${uid}${k}`;
  const url = (k: string) => `url(#${g(k)})`;
  const grass = dayish ? "#78b350" : "#5f9a48";
  const grassLight = dayish ? "#8bc65e" : "#72ad52";
  const grassDark = dayish ? "#5e9a42" : "#4b8240";

  const far = (
    <g>
      <defs>
        <linearGradient id={g("sky")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky.top} /><stop offset="0.55" stopColor={sky.mid} /><stop offset="1" stopColor={sky.bottom} />
        </linearGradient>
      </defs>
      <rect x={-1200} y={-700} width={4800} height={1400} fill={url("sky")} />
      {[[260, 150, 1], [1250, 90, 0.8], [1750, 230, 1.15], [-150, 260, 0.8]].map(([cx, cy, k], i) => (
        <g key={i} fill={sky.cloud} opacity={0.85}>
          <ellipse cx={cx} cy={cy} rx={110 * k} ry={26 * k} />
          <ellipse cx={cx - 50 * k} cy={cy - 14 * k} rx={56 * k} ry={26 * k} />
          <ellipse cx={cx + 40 * k} cy={cy - 20 * k} rx={64 * k} ry={30 * k} />
        </g>
      ))}
      {/* far trees along the street, pale and blue */}
      {times(14, (i) => <Tree key={i} x={-380 + i * 230 + seeded(`su-x${i}`, -40, 40)} y={640} r={seeded(`su-r${i}`, 60, 90)} haze={0.5} dayish={dayish} />)}
    </g>
  );

  const house = (p: HouseProps, key: string) => <House key={key} {...p} />;
  const mid = (
    <g>
      {/* the ground behind the houses: lawn all over, so the houses always stand on grass */}
      <rect x={-1500} y={690} width={5400} height={900} fill={grass} />
      {/* far end of the street */}
      {house({ x: 880, y: 672, w: 100, h: 70, wall: "#d8d6c6", roof: "#7a7e92", kind: "hip", windows: [0.3], lit, haze: 0.45 }, "f1")}
      {house({ x: 1010, y: 676, w: 90, h: 64, wall: "#c8d0e0", roof: "#7a7e92", kind: "gable", windows: [0.3], lit, haze: 0.45 }, "f2")}
      {house({ x: 700, y: 684, w: 150, h: 96, wall: "#c3d0e2", roof: "#6f7488", kind: "gable", windows: [0.25, 0.65], lit, haze: 0.3 }, "f3")}
      {/* left row: on the other side of the road */}
      <polygon points={poly([[-1500, 700], [960, 612], [960, 650], [-1500, 790]])} fill="#7e8190" />
      <polygon points={poly([[-1500, 790], [960, 650], [960, 658], [-1500, 802]])} fill="#c9c6c0" />
      <polygon points={poly([[-1500, 802], [960, 658], [960, 668], [-1500, 830]])} fill="#a9a6a0" />
      {times(14, (i) => <polygon key={i} points={poly([[-1100 + i * 190, 745 - i * 2.5], [-1030 + i * 190, 742 - i * 2.5], [-1028 + i * 190, 746 - i * 2.5], [-1100 + i * 190, 749 - i * 2.5]])} fill="#c4c3c8" opacity={0.6} />)}
      {house({ x: -420, y: 690, w: 420, h: 330, wall: "#e6cf90", roof: "#85705a", kind: "gable", windows: [0.14, 0.5, 0.76], porch: true, shutters: true, lit }, "A")}
      {house({ x: 40, y: 670, w: 300, h: 190, wall: "#eadfb8", roof: "#7c6a58", kind: "hip", windows: [0.14, 0.66], shutters: true, lit }, "B")}
      {house({ x: 380, y: 646, w: 200, h: 130, wall: "#a9bfd6", roof: "#68738a", kind: "gable", windows: [0.2, 0.64], lit, haze: 0.12 }, "C")}
      {house({ x: 590, y: 642, w: 120, h: 96, wall: "#c3d0e0", roof: "#6c7288", kind: "gable", windows: [0.3], lit, haze: 0.22 }, "D")}
      <Tree x={-30} y={700} r={96} trunk={28} dayish={dayish} />
      <Tree x={600} y={660} r={60} trunk={18} haze={0.1} dayish={dayish} />
      {/* shrubs in front of the left houses */}
      {[[-380, 704, 34], [-300, 706, 40], [-240, 704, 28], [90, 692, 30], [240, 690, 36], [420, 668, 26]].map(([x, y, r], i) => <Bush key={i} x={x} y={y} r={r} c={i % 2 ? "#4d8e52" : "#5c9e58"} />)}
      <path d="M -200 650 q -8 -60 8 -110 q 14 50 8 110 Z" fill="#2f7a48" />
      {/* right row: houses grow towards the right edge */}
      {house({ x: 1110, y: 700, w: 150, h: 120, wall: "#ece3c4", roof: "#8a7a68", kind: "hip", windows: [0.25, 0.65], lit, haze: 0.1 }, "G")}
      {house({ x: 1250, y: 740, w: 290, h: 300, wall: "#9fb2cf", roof: "#6c7894", kind: "gable", windows: [0.2, 0.7], shutters: true, lit }, "F")}
      <rect x={1520} y={620} width={120} height={120} fill="#c7a67a" stroke="#8a6c44" strokeWidth={3} />
      {times(8, (i) => <line key={i} x1={1520 + i * 17} x2={1520 + i * 17} y1={620} y2={740} stroke="#9a7c52" strokeWidth={2} />)}
      {house({ x: 1560, y: 790, w: 600, h: 560, wall: "#8da2c4", roof: "#5f6b88", kind: "gable", windows: [0.1, 0.34, 0.72], porch: true, shutters: true, lit }, "E")}
      {house({ x: 2240, y: 760, w: 380, h: 300, wall: "#e6d2a0", roof: "#7a6a58", kind: "hip", windows: [0.2, 0.6], shutters: true, lit }, "H")}
      <Tree x={1180} y={700} r={52} trunk={16} haze={0.15} dayish={dayish} />
      <Tree x={1535} y={742} r={80} trunk={22} dayish={dayish} />
      {[[1290, 744, 28], [1440, 744, 34], [1640, 792, 38], [1830, 792, 40], [1990, 792, 34], [2270, 764, 30]].map(([x, y, r], i) => <Bush key={i} x={x} y={y} r={r} c={i % 2 ? "#3f7f4c" : "#4f9356"} />)}
      {/* the lawn: lighter stripes towards the vanishing point, and the hard shadow of the big house */}
      {times(9, (i) => <polygon key={i} points={poly([[VP.x - 80 + i * 40 - 900, 1200], [VP.x + i * 22 - 900 + 22, 1200], [VP.x - 10 + i * 12 - 100, 700], [VP.x - 30 + i * 12 - 100, 700]])} fill={i % 2 ? grassLight : grass} opacity={0.5} />)}
      <polygon points={poly([[1160, 800], [1880, 800], [2400, 960], [1500, 960]])} fill={grassDark} opacity={0.55} />
      {/* a cross path far away and the near side of the lawn */}
      <polygon points={poly([[760, 690], [1400, 690], [1400, 700], [760, 700]])} fill="#c9c6c0" />
      <polygon points={poly([[-1500, 880], [3400, 880], [3400, 1500], [-1500, 1500]])} fill={grass} />
      <polygon points={poly([[-1500, 880], [3400, 880], [3400, 892], [-1500, 892]])} fill={grassLight} opacity={0.8} />
    </g>
  );

  // ---------- stage: the lawn in front, then the broad pavement the people walk on ----------
  const joints = times(30, (i) => {
    const x = -1400 + i * 150;
    const k = (1080 - VP.y) / (930 - VP.y);
    return <line key={i} x1={x} y1={930} x2={VP.x + (x - VP.x) * k} y2={1080} stroke="#9b9a98" strokeWidth={3} opacity={0.8} />;
  });
  const stage = (
    <g>
      {times(22, (i) => { const x = -1000 + i * 150 + seeded(`sg${i}`, -30, 30); const y = 900 + seeded(`sy${i}`, 0, 25); return <path key={i} d={`M ${x} ${y} l -5 -14 M ${x + 6} ${y} l 1 -17 M ${x + 12} ${y} l 7 -13`} stroke={grassDark} strokeWidth={2.6} strokeLinecap="round" />; })}
      <polygon points={poly([[-1500, 936], [3400, 936], [3400, 1400], [-1500, 1400]])} fill="#d3d1cf" />
      <polygon points={poly([[-1500, 928], [3400, 928], [3400, 942], [-1500, 942]])} fill="#aeaca8" />
      <polygon points={poly([[-1500, 936], [3400, 936], [3400, 946], [-1500, 946]])} fill="#eceae6" />
      {joints}
      <line x1={-1500} x2={3400} y1={1010} y2={1010} stroke="#9b9a98" strokeWidth={3} opacity={0.8} />
      {/* the grass edge, a little rough */}
      {times(60, (i) => { const x = -1400 + i * 80; return <path key={i} d={`M ${x} 932 l 4 -12 l 6 12 l 6 -9 l 5 9`} fill={grassDark} stroke={grassDark} strokeWidth={2} />; })}
    </g>
  );

  const lights = <g />;
  const foreground = [
    {
      p: 1.18,
      node: (
        <g>
          <Bush x={-120} y={1180} r={170} c="#3f7f4c" />
          <Bush x={2060} y={1190} r={150} c="#3f7f4c" />
        </g>
      ),
    },
  ];
  void ink;
  return { far: [{ p: 0.55, node: far }], wall: [{ p: 0.8, node: mid }], stage, foreground, lights };
};
