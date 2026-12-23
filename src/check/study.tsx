import { useId } from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";
import { Stage } from "../scene";
import { between, curve, mix, seeded, turned, widthAt, type Demo, type P, type P3 } from "../shared";

/**
 * STYLE STUDY (manager, round 7). One head and bust drawn only by numbers in this file: no picture was used, traced or
 * generated. It shows the techniques of round 7, learned by looking at how the reference is built:
 *  1. small turns: every feature is a point with a depth, so a turn slides it; both eyes stay whole;
 *  2. soft volume: gradients on top of the flat colour, darker where the form turns away;
 *  3. fine texture: strands of hair, hairs in the brows, pores, weave and stitching;
 *  4. big readable eyes that lead every turn.
 * Units are head space: neck axis x = 0, chin y = 190.
 */
const n1 = (v: number) => Math.round(v * 10) / 10;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const C = {
  skin: "#cf9468", light: "#e8b78c", shade: "#8f5434", line: "#5f3421", blush: "#d0604a",
  hair: "#33222f", hairLight: "#8a6272", hairDark: "#190f18", lip: "#a8483d", denim: "#6d8fb0", denimDark: "#3d5b7a", tee: "#e2a62b",
};

/** Hair on each side of the parting: the edge along the face and the outer edge. */
const HAIR: Record<"r" | "l", { inner: P3[]; outer: P3[] }> = {
  r: {
    inner: [[-38, -186, 60], [2, -150, 78], [56, -112, 78], [98, -62, 58], [119, 5, 34], [124, 80, 20], [121, 150, 16], [92, 206, 30]],
    outer: [[-38, -207, 20], [38, -224, 8], [116, -196, 0], [170, -128, -10], [197, -34, -16], [212, 62, -16], [212, 150, -10], [158, 226, 6]],
  },
  l: {
    inner: [[-38, -186, 60], [-60, -152, 78], [-84, -112, 70], [-106, -62, 54], [-121, 5, 34], [-126, 80, 20], [-123, 150, 16], [-94, 206, 30]],
    outer: [[-38, -207, 20], [-84, -214, 8], [-136, -184, 0], [-174, -122, -10], [-196, -34, -16], [-211, 62, -16], [-211, 150, -10], [-160, 226, 6]],
  },
};
const FACE: P3[] = [
  [0, -190, 40], [84, -160, 20], [116, -80, 5], [119, 0, 0], [113, 66, 5], [92, 126, 20], [52, 174, 50], [0, 192, 70],
  [-52, 174, 50], [-92, 126, 20], [-113, 66, 5], [-119, 0, 0], [-116, -80, 5], [-84, -160, 20],
];

export type StudyProps = {
  frame: number; /** -1 to 1; 1 is 45 degrees. */ turn: number; gaze: number; gazeY?: number;
  /** 0 to 1 each. */ blink?: number; smile?: number; worry?: number; open?: number; roll?: number;
};

const Eye = ({ id, side, x, y, w, gaze, gazeY, blink, smile, worry }: { id: string; side: 1 | -1; x: number; y: number; w: number; gaze: number; gazeY: number; blink: number; smile: number; worry: number }) => {
  // Eye space: 1 = drawn for the right eye, inner corner on the left.
  const up = lerp(-30, 14, blink) + smile * 3 - worry * 3;
  const low = lerp(24, 17, blink) - smile * 6;
  const lid: P[] = [[-37, 7], [-22, up * 0.72], [2, up], [24, up * 0.62], [39, -1]];
  const bottom: P[] = [[-37, 7], [-20, low * 0.8 + 2], [4, low], [26, low * 0.62], [39, -1]];
  const ix = gaze * 13 * side;
  const iy = gazeY * 8 - 2;
  return (
    <g transform={`translate(${n1(x)} ${n1(y)}) scale(${(w * side).toFixed(3)} 0.93)`}>
      <ellipse cx={0} cy={-2} rx={56} ry={44} fill={`url(#${id}socket)`} />
      <clipPath id={`${id}eye${side}`}><path d={between(lid, bottom)} /></clipPath>
      <path d={between(lid, bottom)} fill="#fbf5ee" />
      <g clipPath={`url(#${id}eye${side})`}>
        <circle cx={ix} cy={iy} r={22} fill="#26351f" />
        <circle cx={ix} cy={iy} r={20} fill={`url(#${id}iris)`} />
        {Array.from({ length: 30 }, (_, i) => {
          const a = (i / 30) * Math.PI * 2;
          const r = seeded(`iris${i}`, 14, 19);
          return <line key={i} x1={ix + Math.cos(a) * 9} y1={iy + Math.sin(a) * 9} x2={ix + Math.cos(a) * r} y2={iy + Math.sin(a) * r} stroke={i % 2 ? "#b9c98a" : "#2f4527"} strokeWidth={1.1} opacity={0.55} />;
        })}
        <circle cx={ix} cy={iy} r={9.5} fill="#0d0a0c" />
        <circle cx={ix - 7 * side} cy={iy - 8} r={5.2} fill="#fff" />
        <circle cx={ix + 7 * side} cy={iy + 8} r={2.4} fill="#fff" opacity={0.7} />
        <path d={`${curve(lid)}L39 -40L-37 -40Z`} fill="none" stroke="#5c3a4a" strokeWidth={13} opacity={0.28} />
        <path d="M-38 7q3 -6 9 -4q3 5 -3 9z" fill="#d98a7c" />
      </g>
      <path d={curve(bottom)} fill="none" stroke={C.line} strokeWidth={1.6} opacity={0.6} />
      <path d={curve(lid)} fill="none" stroke="#2a161a" strokeWidth={5.5} strokeLinecap="round" />
      {Array.from({ length: 6 }, (_, i) => {
        const t = 0.6 + (i / 5) * 0.4;
        const k = Math.min(3, Math.floor(t * 4));
        const f = t * 4 - k;
        const bx = lerp(lid[k][0], lid[k + 1][0], f);
        const by = lerp(lid[k][1], lid[k + 1][1], f) - 1;
        const len = 3 + t * 9;
        const dir = lerp(1, -0.8, blink);
        return <path key={i} d={`M${n1(bx)} ${n1(by)}q${n1(len * 0.25 * t)} ${n1(-len * 0.7 * dir)} ${n1(len * 0.9 * t)} ${n1(-len * 0.75 * dir)}`} fill="none" stroke="#2a161a" strokeWidth={2.3} strokeLinecap="round" />;
      })}
      <path d={curve([[-33, -10 + up * 0.3], [-18, up - 9], [4, up - 13 + blink * 6], [26, up * 0.7 - 11], [40, -11]])} fill="none" stroke={C.line} strokeWidth={2} opacity={0.65} strokeLinecap="round" />
      <path d={curve([[-26, low + 7], [0, low + 13], [27, low + 5]])} fill="none" stroke={C.shade} strokeWidth={3} opacity={0.14 + smile * 0.22} strokeLinecap="round" />
    </g>
  );
};

const Brow = ({ side, x, y, w, worry }: { side: 1 | -1; x: number; y: number; w: number; worry: number }) => {
  const mid: P[] = [[-42, 8 - worry * 20], [-16, -5 - worry * 7], [14, -10 + worry * 4], [46, 6 + worry * 6]];
  return (
    <g transform={`translate(${n1(x)} ${n1(y)}) scale(${(w * side).toFixed(3)} 1)`} strokeLinecap="round" fill="none">
      <path d={curve(mid)} stroke={C.hair} strokeWidth={7} opacity={0.45} />
      {Array.from({ length: 46 }, (_, i) => {
        const t = i / 46;
        const k = Math.min(2, Math.floor(t * 3));
        const f = t * 3 - k;
        const thick = 6.5 * (1 - t * 0.75);
        const px = lerp(mid[k][0], mid[k + 1][0], f);
        const py = lerp(mid[k][1], mid[k + 1][1], f) + seeded(`bw${i}`, -thick, thick);
        return <path key={i} d={`M${n1(px)} ${n1(py)}q${n1(lerp(3, 8, t))} ${n1(lerp(-9, -2, t))} ${n1(lerp(8, 15, t))} ${n1(lerp(-10, 3, t))}`} stroke={i % 3 ? C.hairDark : "#5a3a42"} strokeWidth={1.7} opacity={0.85} />;
      })}
    </g>
  );
};

export const StudyBust = ({ frame, turn, gaze, gazeY = 0, blink = 0, smile = 0, worry = 0, open = 0, roll = 0 }: StudyProps) => {
  const id = `s${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const a = turn * Math.PI / 4;
  const at = (p: P3) => turned(p, turn);
  const flat = (p: readonly P3[]) => p.map(at);
  const wide = (x: number) => widthAt(x, turn);

  const face = curve(flat(FACE), true);
  const [nx] = at([0, 0, 128]);
  const [nb] = at([0, 0, 92]);
  const [mx] = at([0, 0, 100]);
  const mw = wide(0);
  const breathe = Math.sin(frame / 38) * 2;

  const locks = (side: "r" | "l") => {
    const inner = flat(HAIR[side].inner);
    const outer = flat(HAIR[side].outer);
    const count = 84;
    const area = between(inner, outer);
    return (
      <g key={side}>
        <path d={area} fill={C.hair} />
        <path d={area} fill={`url(#${id}hair${side})`} />
        {Array.from({ length: count }, (_, i) => {
          const t = (i + 0.5) / count;
          const wave = (j: number) => seeded(`${side}${i}`, -5, 5) * Math.sin(j * 1.1 + t * 9);
          const line = mix(inner, outer, t).map(([x, y], j): P => [x + wave(j) * (j / 7), y + (j === 7 ? seeded(`e${side}${i}`, -8, 3) + 5 * Math.sin(t * Math.PI * 5) : 0)]);
          const tone = i % 4 === 0 ? C.hairDark : `url(#${id}shine)`;
          return <path key={i} d={curve(line)} fill="none" stroke={tone} strokeWidth={seeded(`w${side}${i}`, 1, 2.6)} opacity={i % 4 === 0 ? 0.42 : 0.5} strokeLinecap="round" />;
        })}
        {/* A few big locks give the mass a rhythm; the strands alone would be a net. */}
        {[0.2, 0.46, 0.74].map((t) => {
          const line = mix(inner, outer, t);
          const line2 = mix(inner, outer, t + 0.07).map(([x, y], j): P => (j < 2 || j > 6 ? line[j] : [x, y]));
          return <path key={t} d={between(line, line2)} fill={C.hairDark} opacity={0.5} />;
        })}
        <path d={area} fill="none" stroke={C.hairDark} strokeWidth={2.4} strokeLinejoin="round" />
      </g>
    );
  };

  const jawOpen = open * 26;
  const corner = -smile * 13 + worry * 6;
  const half = 38 + smile * 13 - open * 6;
  const upperLip: P[] = [[-half, corner], [-15, -11 - smile], [0, -7], [15, -11 - smile], [half, corner]];
  const upperIn: P[] = [[-half, corner], [-15, -1 + smile * 3], [0, 1 + smile * 4], [15, -1 + smile * 3], [half, corner]];
  const lowerIn: P[] = [[-half, corner], [-17, 1 + smile * 7 + jawOpen], [0, 3 + smile * 9 + jawOpen], [17, 1 + smile * 7 + jawOpen], [half, corner]];
  const lowerLip: P[] = [[-half, corner], [-19, 13 + smile * 9 + jawOpen], [0, 17 + smile * 11 + jawOpen], [19, 13 + smile * 9 + jawOpen], [half, corner]];

  return (
    <g>
      <defs>
        <radialGradient id={`${id}face`} cx="0.36" cy="0.34" r="0.78">
          <stop offset="0" stopColor={C.light} /><stop offset="0.5" stopColor={C.skin} /><stop offset="1" stopColor={C.shade} />
        </radialGradient>
        <radialGradient id={`${id}soft`}><stop offset="0" stopColor={C.shade} stopOpacity="0.75" /><stop offset="1" stopColor={C.shade} stopOpacity="0" /></radialGradient>
        <radialGradient id={`${id}socket`}><stop offset="0" stopColor={C.shade} stopOpacity="0.55" /><stop offset="0.6" stopColor={C.shade} stopOpacity="0.25" /><stop offset="1" stopColor={C.shade} stopOpacity="0" /></radialGradient>
        <radialGradient id={`${id}glow`}><stop offset="0" stopColor="#ffdcb8" stopOpacity="0.8" /><stop offset="1" stopColor="#ffdcb8" stopOpacity="0" /></radialGradient>
        <radialGradient id={`${id}blush`}><stop offset="0" stopColor={C.blush} stopOpacity="0.42" /><stop offset="1" stopColor={C.blush} stopOpacity="0" /></radialGradient>
        <radialGradient id={`${id}iris`}><stop offset="0.3" stopColor="#34492b" /><stop offset="0.75" stopColor="#6d8557" /><stop offset="1" stopColor="#3a5030" /></radialGradient>
        <linearGradient id={`${id}shine`} gradientUnits="userSpaceOnUse" x1="-60" y1="-215" x2="20" y2="230">
          <stop offset="0" stopColor="#4a313f" /><stop offset="0.16" stopColor={C.hairLight} /><stop offset="0.3" stopColor="#4a313f" /><stop offset="0.62" stopColor="#3f2a38" /><stop offset="0.78" stopColor="#6b4a5a" /><stop offset="1" stopColor={C.hairDark} />
        </linearGradient>
        <linearGradient id={`${id}hairr`}><stop offset="0.3" stopColor={C.hairDark} stopOpacity="0" /><stop offset="1" stopColor={C.hairDark} stopOpacity="0.8" /></linearGradient>
        <linearGradient id={`${id}hairl`}><stop offset="0" stopColor={C.hairDark} stopOpacity="0.55" /><stop offset="0.6" stopColor={C.hairDark} stopOpacity="0" /></linearGradient>
        <linearGradient id={`${id}lipU`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#b9594b" /><stop offset="1" stopColor="#7d2f2b" /></linearGradient>
        <linearGradient id={`${id}lipL`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#c56a5b" /><stop offset="1" stopColor="#8f3b34" /></linearGradient>
        <linearGradient id={`${id}neck`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#6d3c25" /><stop offset="0.6" stopColor="#a8694a" /><stop offset="1" stopColor={C.skin} /></linearGradient>
        <linearGradient id={`${id}jacket`}><stop offset="0" stopColor="#3d5b7a" /><stop offset="0.16" stopColor="#7fa2c4" /><stop offset="0.4" stopColor={C.denim} /><stop offset="0.8" stopColor="#4c6d8f" /><stop offset="1" stopColor="#2c4560" /></linearGradient>
        <linearGradient id={`${id}sleeve`}><stop offset="0" stopColor="#4a6a8b" /><stop offset="0.35" stopColor="#8fb0cf" /><stop offset="0.7" stopColor="#5f82a5" /><stop offset="1" stopColor="#2c4560" /></linearGradient>
        <linearGradient id={`${id}tee`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#a86f10" /><stop offset="0.25" stopColor={C.tee} /><stop offset="1" stopColor="#c08a1c" /></linearGradient>
        <pattern id={`${id}weave`} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(28)"><path d="M0 1.2h5M0 3.7h5" stroke="#dbe9f5" strokeWidth="0.7" opacity="0.3" /><path d="M1.5 0v5" stroke="#1f3550" strokeWidth="0.6" opacity="0.28" /></pattern>
        <clipPath id={`${id}faceClip`}><path d={face} /></clipPath>
        <clipPath id={`${id}teeClip`}><path d="M-86 262C-60 316 60 316 86 262L112 620H-112Z" /></clipPath>
      </defs>

      {/* Hair behind the neck. */}
      <path d={curve([[-186, -60], [-204, 80], [-186, 212], [-70, 196], [0, 190], [70, 196], [186, 212], [204, 80], [186, -60], [0, -170]].map(([x, y]): P => [x * Math.cos(a) - 34 * Math.sin(a), y]), true)} fill={C.hairDark} />

      {/* Bust. */}
      <g transform={`translate(0 ${n1(breathe)})`}>
        <path d="M-58 120C-56 200 -62 236 -104 262L0 330L104 262C62 236 56 200 58 120Z" fill={`url(#${id}neck)`} stroke={C.line} strokeWidth={2.4} />
        <path d="M-30 216Q-20 258 -8 276M30 216Q22 258 8 276" stroke={C.shade} strokeWidth={5} opacity={0.35} fill="none" strokeLinecap="round" />
        <path d="M-86 262C-60 316 60 316 86 262L112 620H-112Z" fill={`url(#${id}tee)`} />
        <g clipPath={`url(#${id}teeClip)`}>
          {[348, 412, 476, 540].map((y) => <path key={y} d={`M-120 ${y}Q0 ${y + 22} 120 ${y}V${y + 24}Q0 ${y + 46} -120 ${y + 24}Z`} fill="#a8660f" opacity={0.5} />)}
          <path d="M-86 262C-60 316 60 316 86 262" stroke="#8a5a0c" strokeWidth={18} fill="none" opacity={0.55} />
          <path d="M-60 330Q-30 420 -46 620M66 340Q40 440 58 620" stroke="#7a4d08" strokeWidth={14} opacity={0.22} fill="none" />
        </g>
        {([1, -1] as const).map((s) => (
          <g key={s} transform={`scale(${s} 1)`}>
            <path d="M206 300C262 312 292 356 304 430L330 640H214L196 440Z" fill={`url(#${id}sleeve)`} stroke="#22384f" strokeWidth={3} />
            <path d="M206 300C262 312 292 356 304 430L330 640H214L196 440Z" fill={`url(#${id}weave)`} />
            <path d="M226 470Q262 484 306 462M222 520Q256 528 284 516" stroke="#2c4560" strokeWidth={5} opacity={0.45} fill="none" strokeLinecap="round" />
          </g>
        ))}
        <path id={`${id}jk`} d="M-96 254C-160 282 -214 288 -238 324C-226 420 -218 520 -214 640H-98C-104 520 -92 400 -70 318Z M96 254C160 282 214 288 238 324C226 420 218 520 214 640H98C104 520 92 400 70 318Z" fill={`url(#${id}jacket)`} stroke="#22384f" strokeWidth={3} strokeLinejoin="round" />
        <path d="M-96 254C-160 282 -214 288 -238 324C-226 420 -218 520 -214 640H-98C-104 520 -92 400 -70 318Z M96 254C160 282 214 288 238 324C226 420 218 520 214 640H98C104 520 92 400 70 318Z" fill={`url(#${id}weave)`} />
        {([1, -1] as const).map((s) => (
          <g key={s} transform={`scale(${s} 1)`} fill="none" strokeLinecap="round">
            <path d="M84 330C104 410 112 520 108 640" stroke="#e9c987" strokeWidth={2} strokeDasharray="8 6" />
            <path d="M232 330C214 420 206 520 204 640" stroke="#22384f" strokeWidth={9} opacity={0.35} />
            <path d="M110 392Q160 404 212 388" stroke="#22384f" strokeWidth={2.4} opacity={0.8} />
            <path d="M112 399Q160 411 211 395" stroke="#e9c987" strokeWidth={1.8} strokeDasharray="8 6" />
            <path d="M122 420H198L196 448L160 466L124 448Z" fill="#6487a9" stroke="#22384f" strokeWidth={2.4} />
            <path d="M128 425H192L190 445L160 460L130 445Z" stroke="#e9c987" strokeWidth={1.6} strokeDasharray="7 5" />
            <circle cx={160} cy={450} r={5.5} fill="#c98f4a" stroke="#5a3a18" strokeWidth={1.6} />
            <path d="M58 246C84 236 104 238 122 250L166 330L96 372L62 300Z" fill="#83a5c5" stroke="#22384f" strokeWidth={3} strokeLinejoin="round" />
            <path d="M58 246C84 236 104 238 122 250L166 330L96 372L62 300Z" fill={`url(#${id}weave)`} stroke="none" />
            <path d="M70 254C88 246 102 247 115 256L155 327L99 360L70 299" stroke="#e9c987" strokeWidth={1.8} strokeDasharray="8 6" />
          </g>
        ))}
      </g>

      <g transform={`rotate(${n1(roll)} 0 180)`}>
        {/* Soft shadow of the head on the neck, then the head. */}
        <path d={face} fill={`url(#${id}face)`} />
        <g clipPath={`url(#${id}faceClip)`}>
          <ellipse cx={at([-104, 0, 20])[0]} cy={64} rx={56} ry={100} fill={`url(#${id}soft)`} opacity={0.45} />
          <ellipse cx={at([110, 0, 20])[0]} cy={56} rx={74} ry={130} fill={`url(#${id}soft)`} opacity={0.95} />
          <ellipse cx={mx} cy={204} rx={120} ry={34} fill={`url(#${id}soft)`} />
          <ellipse cx={at([0, 0, 90])[0]} cy={-150} rx={150} ry={62} fill={`url(#${id}soft)`} opacity={0.9} />
          <ellipse cx={at([-14, 0, 95])[0]} cy={-76} rx={66} ry={34} fill={`url(#${id}glow)`} opacity={0.5} />
          {([1, -1] as const).map((s) => <ellipse key={s} cx={at([s * 68, 0, 68])[0]} cy={64 - smile * 5} rx={46 * wide(s * 68)} ry={32} fill={`url(#${id}blush)`} />)}
          <ellipse cx={at([-64, 0, 74])[0]} cy={44 - smile * 5} rx={30} ry={16} fill={`url(#${id}glow)`} opacity={0.55} />
          <ellipse cx={mx} cy={166} rx={24} ry={13} fill={`url(#${id}glow)`} opacity={0.4} />
          {Array.from({ length: 80 }, (_, i) => {
            const [x, y] = at([seeded(`px${i}`, -108, 108), seeded(`py${i}`, -120, 178), 60]);
            return <circle key={i} cx={n1(x)} cy={n1(y)} r={seeded(`pr${i}`, 0.7, 1.6)} fill={i % 3 ? C.shade : "#ffe2c4"} opacity={0.22} />;
          })}
        </g>
        <path d={face} fill="none" stroke={C.line} strokeWidth={2.6} />

        {([1, -1] as const).map((s) => (
          <Brow key={s} side={s} x={at([s * 57, 0, 86])[0]} y={-46 - worry * 3 - smile * 4} w={wide(s * 57)} worry={worry} />
        ))}
        {([1, -1] as const).map((s) => (
          <Eye key={s} id={id} side={s} x={at([s * 56, 0, 82])[0]} y={4} w={wide(s * 56) * 0.95} gaze={gaze} gazeY={gazeY} blink={blink} smile={smile} worry={worry} />
        ))}

        {/* Nose: planes and soft shadow, no outline down the bridge. */}
        <ellipse cx={nx + 17} cy={48} rx={24} ry={38} fill={`url(#${id}soft)`} opacity={0.75} />
        <path d={`M${n1(nb + 13)} -8Q${n1(nb + 9)} 26 ${n1(nx + 19)} 56Q${n1(nx + 8)} 34 ${n1(nb + 5)} -8Z`} fill={C.shade} opacity={0.32} />
        <ellipse cx={nx} cy={80} rx={34} ry={12} fill={`url(#${id}soft)`} opacity={0.9} />
        <ellipse cx={lerp(nb, nx, 0.6) - 3} cy={34} rx={8} ry={34} fill={`url(#${id}glow)`} opacity={0.6} />
        <ellipse cx={nx - 3} cy={57} rx={12} ry={9} fill={`url(#${id}glow)`} />
        <path d={`M${n1(nx - 25)} 56Q${n1(nx - 32)} 70 ${n1(nx - 21)} 74M${n1(nx + 24)} 56Q${n1(nx + 31)} 70 ${n1(nx + 20)} 74`} fill="none" stroke={C.line} strokeWidth={2.4} opacity={0.7} strokeLinecap="round" />
        <path d={`M${n1(nx - 8)} 77Q${n1(nx)} 82 ${n1(nx + 8)} 77`} fill="none" stroke={C.line} strokeWidth={2.2} opacity={0.7} strokeLinecap="round" />
        <ellipse cx={nx - 13} cy={74} rx={6.5} ry={3.6} fill="#4a2015" transform={`rotate(-14 ${n1(nx - 13)} 74)`} />
        <ellipse cx={nx + 13} cy={74} rx={6.5} ry={3.6} fill="#4a2015" transform={`rotate(14 ${n1(nx + 13)} 74)`} />

        {/* Folds beside the mouth, only with a smile or worry. */}
        {([1, -1] as const).map((s) => (
          <path key={s} d={curve([at([s * 33, 72, 100]), at([s * (50 + smile * 6), 94, 88]), at([s * (54 + smile * 8), 118, 80])])} fill="none" stroke={C.shade} strokeWidth={4} opacity={0.05 + smile * 0.42 + worry * 0.2} strokeLinecap="round" />
        ))}

        <g transform={`translate(${n1(mx)} 124) scale(${mw.toFixed(3)} 1)`}>
          <ellipse cx={0} cy={27 + jawOpen + smile * 10} rx={30} ry={9} fill={`url(#${id}soft)`} />
          <clipPath id={`${id}mouth`}><path d={between(upperIn, lowerIn)} /></clipPath>
          <path d={between(upperIn, lowerIn)} fill="#3a1016" />
          <g clipPath={`url(#${id}mouth)`}>
            <path d={`M-40 -20H40V${8 + smile * 7 + open * 3}Q0 ${15 + smile * 9 + open * 3} -40 ${8 + smile * 7 + open * 3}Z`} fill="#fbf3e8" />
            {[-21, -10.5, 0, 10.5, 21].map((x) => <path key={x} d={`M${x} -8V${12 + smile * 7}`} stroke="#cdbfb2" strokeWidth={1} />)}
            <ellipse cx={0} cy={jawOpen + 14 + smile * 6} rx={22} ry={11} fill="#c25a58" opacity={open} />
          </g>
          <path d={between(lowerIn, lowerLip)} fill={`url(#${id}lipL)`} />
          <path d={between(upperLip, upperIn)} fill={`url(#${id}lipU)`} />
          {Array.from({ length: 9 }, (_, i) => <path key={i} d={`M${-20 + i * 5} ${7 + jawOpen + smile * 9}v${n1(seeded(`lp${i}`, 3, 6))}`} stroke="#6d2622" strokeWidth={0.9} opacity={0.4} />)}
          <ellipse cx={-7} cy={9 + jawOpen + smile * 10} rx={12} ry={2.6} fill="#ffd9cc" opacity={0.5} />
          <path d={curve(upperIn)} fill="none" stroke="#4a1a1a" strokeWidth={2.2} strokeLinecap="round" />
        </g>

        {locks("l")}
        {locks("r")}
        {Array.from({ length: 12 }, (_, i) => {
          const [x, y] = at([seeded(`fx${i}`, -120, 120), -205, 10]);
          return <path key={i} d={`M${n1(x)} ${n1(y + Math.abs(x) * 0.16)}q${n1(seeded(`fa${i}`, -14, 14))} -14 ${n1(seeded(`fb${i}`, 10, 40) * Math.sign(x || 1))} -6`} fill="none" stroke={C.hair} strokeWidth={1.2} opacity={0.7} />;
        })}
      </g>
    </g>
  );
};

/** Several keys, each reached with ease in and out. */
const tween = (f: number, at: number[], to: number[]) => interpolate(f, at, to, { easing: Easing.inOut(Easing.cubic), extrapolateLeft: "clamp", extrapolateRight: "clamp" });
const blinkAt = (f: number, at: number) => tween(f, [at, at + 4, at + 8, at + 13], [0, 1, 1, 0]);

const Study = () => {
  const f = useCurrentFrame();
  // Eyes first, then the head, with a blink on the way.
  const gaze = tween(f, [0, 40, 50, 150, 160, 235, 245], [-0.5, -0.5, 0.75, 0.75, -0.55, -0.55, 0.1]);
  const turn = tween(f, [44, 70, 156, 184, 240, 262], [-0.3, 0.5, 0.5, -0.45, -0.45, 0]);
  const smile = tween(f, [66, 84, 146, 160, 250, 270], [0, 0.95, 0.95, 0, 0, 0.55]);
  const worry = tween(f, [160, 176, 236, 252], [0, 1, 1, 0]);
  return (
    <AbsoluteFill>
      <Stage set="livingRoom" mood="day" frame={f} shots={[{ durationInFrames: 300, from: { x: 1300, y: 520, zoom: 1.7 } }]}>{null}</Stage>
      <AbsoluteFill>
        <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
          <g transform="translate(940 486) scale(1.5)">
            <StudyBust frame={f} turn={turn} gaze={gaze} gazeY={0} blink={Math.max(blinkAt(f, 50), blinkAt(f, 122), blinkAt(f, 162), blinkAt(f, 242))} smile={smile} worry={worry} open={0} roll={turn * 4 + worry * -2} />
          </g>
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const demos: Demo[] = [{ id: "study-face", component: Study, durationInFrames: 300 }];
