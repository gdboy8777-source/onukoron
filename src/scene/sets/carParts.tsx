import { dark, light, mix } from "../draw";

/**
 * A car seen from the side, facing right (`dir` 1) or left (-1). (x, y) = the ground under the middle of the car, `w` = its length in px.
 * A body with a bright beltline and a dark lower edge, glass with a sky reflection, door seams, wheels with rims and a contact shadow.
 * `lit` turns the head and tail lights on (they are drawn bright here; the glow itself is added by the set).
 */
export const CarSide = ({ x, y, w, color, dir = 1, lit = false, glass = "#9fc3d6" }: { x: number; y: number; w: number; color: string; dir?: 1 | -1; lit?: boolean; glass?: string }) => {
  const s = w / 400;
  const edge = dark(color, 0.5);
  const wheel = (cx: number) => (
    <g key={cx}>
      <circle cx={cx} cy={-30} r={32} fill="#1d1b22" />
      <circle cx={cx} cy={-30} r={19} fill="#aeb4bc" stroke="#6c7079" strokeWidth={2} />
      <path d={`M ${cx - 17} ${-30} H ${cx + 17} M ${cx} -47 V -13 M ${cx - 12} -42 L ${cx + 12} -18 M ${cx + 12} -42 L ${cx - 12} -18`} stroke="#6c7079" strokeWidth={2} />
      <circle cx={cx} cy={-30} r={6} fill="#8b9098" stroke="#5a5e66" strokeWidth={1.5} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s * dir} ${s})`}>
      <ellipse cx={0} cy={-2} rx={214} ry={12} fill="#2a1820" opacity={0.28} />
      <path d="M -200 -32 L -200 -76 Q -198 -86 -184 -88 L -112 -92 Q -96 -134 -58 -144 L 52 -144 Q 92 -140 122 -94 L 178 -86 Q 200 -80 200 -62 L 200 -32 Z" fill={color} stroke={edge} strokeWidth={5} strokeLinejoin="round" />
      {/* lower body in shade, beltline in light */}
      <path d="M -200 -52 H 200 V -32 H -200 Z" fill={dark(color, 0.35)} opacity={0.5} />
      <path d="M -194 -80 L -110 -86 L 120 -86 L 176 -80" stroke={light(color, 0.55)} strokeWidth={4} fill="none" opacity={0.7} strokeLinecap="round" />
      {/* glass */}
      <path d="M -100 -96 Q -88 -130 -56 -137 L -8 -137 L -8 -96 Z" fill={glass} stroke={edge} strokeWidth={3} />
      <path d="M 6 -96 L 6 -137 L 50 -137 Q 82 -132 110 -96 Z" fill={glass} stroke={edge} strokeWidth={3} />
      <path d="M -80 -100 L -50 -132 L -36 -132 L -66 -100 Z M 20 -100 L 44 -132 L 56 -132 L 32 -100 Z" fill="#ffffff" opacity={0.3} />
      <path d="M -8 -96 V -38 M -112 -92 V -38 M 6 -96 V -38 M 122 -94 V -50" stroke={edge} strokeWidth={2.5} opacity={0.6} fill="none" />
      <path d="M -50 -74 h 24 M 30 -74 h 24" stroke={edge} strokeWidth={4} strokeLinecap="round" opacity={0.7} />
      {/* bumpers and lights */}
      <rect x={-206} y={-48} width={14} height={18} rx={4} fill={mix("#cfd3d8", color, 0.1)} stroke={edge} strokeWidth={2} />
      <rect x={192} y={-48} width={14} height={18} rx={4} fill={mix("#cfd3d8", color, 0.1)} stroke={edge} strokeWidth={2} />
      <rect x={-202} y={-78} width={9} height={20} rx={3} fill={lit ? "#ff5a4a" : "#a82a2a"} stroke={edge} strokeWidth={1.5} />
      <path d="M 186 -80 Q 200 -80 200 -66 L 190 -62 Z" fill={lit ? "#fff6c8" : "#e4ecee"} stroke={edge} strokeWidth={2} />
      {wheel(-122)}
      {wheel(122)}
      <path d="M -156 -62 Q -122 -88 -88 -62 M 88 -62 Q 122 -88 156 -62" fill="none" stroke={edge} strokeWidth={4} />
    </g>
  );
};
