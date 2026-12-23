import { useId, type ReactElement } from "react";
import { NECK_PIVOT } from "../shared";
import type { CharacterDesign, FaceProps, HeadSlot } from "../shared";
import { Face } from "./Face";
import { HairBack, HairFront } from "./hair";
import { Hat } from "./hat";
import { mix, n2 } from "./color";
import { clamp, edgesAt, outlinePath, skullOf, smooth, surface, viewOf, type Shape } from "./geometry";
import { lookOf } from "./look";
import { expressionAt } from "./expressions";

type Pt = [number, number];

// ---- ears -------------------------------------------------------------------------------------
/** One ear, drawn as the flat shape it is, placed on the side of the skull and turned with it. */
const Ear = ({ design, shape, turn, side, ow, over }: { design: CharacterDesign; shape: Shape; turn: number; side: -1 | 1; ow: number; over: boolean }) => {
  const look = lookOf(design);
  const th = clamp(turn, -4, 4) * (Math.PI / 4);
  const c = Math.cos(th), s = Math.sin(th);
  const g = shape.at(look.earY);
  const X = side * (g.a + 7), Z = -16;
  const depth = Z * c - X * s;
  if (over !== depth > 0) return null;
  const k = 0.45 * side * c + s; // the ear faces forward and a little sideways
  if (Math.abs(k) < 0.08) return null;
  const cx = X * c + Z * s;
  const size = design.age === "child" ? 0.8 : 1;
  const skin = mix(design.skin, design.skinShade, 0.2);
  return (
    <g transform={`translate(${n2(cx)} ${look.earY}) scale(${n2(k * size)} ${size})`}>
      <path d="M 17 -8 C 19 -34 4 -44 -10 -40 C -26 -36 -26 -8 -21 10 C -17 30 -8 42 4 40 C 15 37 16 22 17 -8 Z" fill={skin} stroke={design.line} strokeWidth={ow / Math.sqrt(Math.max(0.25, Math.abs(k * size)))} strokeLinejoin="round" />
      <path d="M 8 -8 C 8 -26 -6 -28 -11 -16 C -14 -2 -8 16 0 24 C 7 26 9 8 8 -8 Z" fill={design.skinShade} opacity={0.55} />
      <path d="M -17 -22 C -22 -6 -17 20 -4 33" fill="none" stroke={design.line} strokeWidth={2} strokeLinecap="round" opacity={0.4} />
      <ellipse cx={-1} cy={30} rx={9} ry={7} fill={mix(design.skin, design.blush, 0.3)} opacity={0.5} />
    </g>
  );
};

// ---- beard ------------------------------------------------------------------------------------
const Beard = ({ design, shape, turn, mouthY }: { design: CharacterDesign; shape: Shape; turn: number; mouthY: number }) => {
  const amount = design.beard ?? 0;
  if (amount <= 0.02) return null;
  const th = clamp(turn, -4, 4) * (Math.PI / 4);
  const centre = -th;
  const full = smooth((amount - 0.5) / 0.4);
  // Upper edge of the beard by angle: sideburn, cheek, corner of the mouth, under the nose.
  const edge = (phi: number) => {
    const d = Math.abs(phi) / (Math.PI / 180);
    const pts: [number, number][] = [[0, mouthY - 24], [18, mouthY - 22 - 6 * full], [34, mouthY - 30 - 14 * full], [55, mouthY - 62 - 20 * full], [75, mouthY - 100 - 10 * full], [92, mouthY - 120]];
    let y = pts[pts.length - 1][1];
    for (let i = 0; i < pts.length - 1; i++) if (d >= pts[i][0] && d <= pts[i + 1][0]) y = pts[i][1] + ((pts[i + 1][1] - pts[i][1]) * (d - pts[i][0])) / (pts[i + 1][0] - pts[i][0]);
    return d > 92 ? mouthY - 120 : y;
  };
  const arc: Pt[] = [];
  for (let k = -30; k <= 30; k++) {
    const phi = centre + k * 3 * (Math.PI / 180);
    const p = surface(shape, turn, phi, edge(phi), 0.6);
    if (p.v > 0.05 && Math.abs(phi - centre) < Math.PI / 2) arc.push([p.x, edge(phi)]);
  }
  if (arc.length < 2) return null;
  const ys = [shape.y0, shape.y1];
  void ys;
  const n = 60;
  const lower: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const y = arc[0][1] + ((190 - arc[0][1]) * i) / n;
    lower.push([edgesAt(shape, turn, y).l, y]);
  }
  const lowerR: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const y = 190 - ((190 - arc[arc.length - 1][1]) * i) / n;
    lowerR.push([edgesAt(shape, turn, y).r, y]);
  }
  const poly: Pt[] = [...arc, ...lowerR, ...[...lower].reverse().slice(0, 0)];
  // Down the right outline to the chin, along the chin, up the left outline back to the start.
  const leftUp: Pt[] = [];
  for (let i = 0; i <= n; i++) {
    const y = 190 - ((190 - arc[0][1]) * i) / n;
    leftUp.push([edgesAt(shape, turn, y).l, y]);
  }
  const d = `M ${[...poly, ...leftUp].map(([x, y]) => `${n2(x)} ${n2(y)}`).join(" L ")} Z`;
  const opacity = full > 0.5 ? 0.96 : clamp(amount * 1.0, 0, 0.9);
  const id = `beard${design.id}`;
  return (
    <g>
      <defs><filter id={id} x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={full > 0.5 ? 0.8 : 3} /></filter></defs>
      <path d={d} fill={design.hair} opacity={n2(full > 0.5 ? opacity : opacity * 0.8)} filter={`url(#${id})`} stroke={full > 0.5 ? mix(design.hair, "#000000", 0.4) : "none"} strokeWidth={2} strokeLinejoin="round" />
    </g>
  );
};

// ---- glasses ----------------------------------------------------------------------------------
const Glasses = ({ design, shape, turn }: { design: CharacterDesign; shape: Shape; turn: number }) => {
  if (!design.glasses) return null;
  const look = lookOf(design);
  const P = viewOf(shape, turn);
  const out: ReactElement[] = [];
  const hw = look.eyeRx * 1.5, hh = look.eyeRy * 1.55;
  for (const side of [-1, 1] as const) {
    const cx0 = side * look.eyeX;
    const see = P.see(cx0, look.eyeY);
    if (see < 0.05) continue;
    const pts: Pt[] = Array.from({ length: 28 }, (_, i) => {
      const a = (i / 28) * Math.PI * 2;
      const cx = Math.cos(a), cy = Math.sin(a);
      const sx = Math.sign(cx) * Math.pow(Math.abs(cx), 0.7), sy = Math.sign(cy) * Math.pow(Math.abs(cy), 0.7);
      const x0 = cx0 + sx * hw, y = look.eyeY + sy * hh;
      return [P.x(x0, y, 10), y];
    });
    out.push(<path key={side} d={`M ${pts.map(([x, y]) => `${n2(x)} ${n2(y)}`).join(" L ")} Z`} fill="#dff0ff" fillOpacity={0.14} stroke={design.glasses} strokeWidth={5} strokeLinejoin="round" opacity={n2(see)} />);
  }
  const bridge: Pt[] = [-1, 0, 1].map((u) => [P.x(u * 20, look.eyeY - 6 - (1 - Math.abs(u)) * 4, 14), look.eyeY - 6 - (1 - Math.abs(u)) * 4]);
  if (Math.abs(turn) < 1.6) out.push(<path key="b" d={`M ${bridge.map(([x, y]) => `${n2(x)} ${n2(y)}`).join(" L ")}`} fill="none" stroke={design.glasses} strokeWidth={4.5} strokeLinecap="round" />);
  // Arms go back to the ears; the far one is hidden by the head.
  for (const side of [-1, 1] as const) {
    const g = shape.at(look.earY - 6);
    const start: Pt = [P.x(side * (look.eyeX + hw), look.eyeY - 8, 10), look.eyeY - 8];
    const X = side * (g.a - 2), Z = -8;
    const end: Pt = [X * P.c + Z * P.s, look.earY - 6];
    const depth = Z * P.c - X * P.s;
    if (depth > -20 || Math.abs(turn) < 0.2) out.push(<path key={`a${side}`} d={`M ${n2(start[0])} ${n2(start[1])} L ${n2(end[0])} ${n2(end[1])}`} stroke={design.glasses} strokeWidth={4.5} strokeLinecap="round" opacity={depth > -20 ? 1 : 0.5} />);
  }
  return <g>{out}</g>;
};

// ---- the head ---------------------------------------------------------------------------------
/**
 * Everything above the neck: back hair, ears, skull, face, front hair. Give it to a character as
 * `head={(slot) => <Head {...slot} cues={...} expressions={...} />}`. Drawn as the viewer sees it.
 * `turn`: 0 front, 1 quarter, 2 side (a true profile), 3 back quarter, 4 back; negative to the left.
 */
export type HeadLight = { side: "left" | "right"; color: string; strength: number };

export const Head = ({ layer, hairAngle, outline, light, ...face }: HeadSlot & Omit<FaceProps, "turn" | "design" | "frame"> & {
  /** Light from a lamp or a window on one side: a warm edge and a warm cheek on that side, so skin does not turn grey in a dark shot. `strength` 0..1. */
  light?: HeadLight;
}) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const { design } = face;
  const turn = clamp(face.turn, -4, 4);
  const shape = skullOf(design);
  const look = lookOf(design);
  const swing = design.hairStyle === "long" ? 1.9 : design.hairStyle === "bob" ? 1.3 : 1;
  const hair = `rotate(${n2(hairAngle * swing)} ${NECK_PIVOT.x} ${NECK_PIVOT.y})`;
  // The tips of the hair swing later than the roots: the head's own movement plus a little life.
  const sway = hairAngle * 2.4 + Math.sin(face.frame / 38 + design.id.length * 1.7) * 1.5;
  // Laughing: the head goes back and rocks with the laugh.
  const laugh = expressionAt(face.expressions, face.frame).shake;
  const lean = laugh > 0.02 ? `rotate(${n2(-laugh * (3.2 + 1.4 * Math.sin(face.frame * 0.31)))} ${NECK_PIVOT.x} ${NECK_PIVOT.y})` : undefined;
  if (layer === "back") return <g transform={lean}><g transform={hair}><HairBack design={design} ow={outline} turn={turn} sway={sway} /></g><Hat design={design} ow={outline} turn={turn} layer="back" /></g>;

  const skin = design.skin;
  const shade = mix(design.skin, design.skinShade, 0.9);
  const earsOverHair = design.hairStyle !== "curlyShort" && design.hairStyle !== "messy";
  const path = outlinePath(shape, turn);
  const edge = edgesAt(shape, turn, 150);
  const jawShadow = `M ${n2(edge.l * 0.9)} 160 C ${n2(edge.l * 0.5)} 196 ${n2(edge.r * 0.5)} 204 ${n2(edge.r * 0.9)} 160 L ${n2(edge.r)} 176 C ${n2(edge.r * 0.5)} 226 ${n2(edge.l * 0.5)} 226 ${n2(edge.l)} 176 Z`;
  const ears = (over: boolean) => ([-1, 1] as const).map((side) => <Ear key={`${side}${over}`} design={design} shape={shape} turn={turn} side={side} ow={outline} over={over} />);
  return (
    <g transform={lean}>
      <defs>
        <linearGradient id={`${uid}-skin`} x1="0" y1="0" x2="1" y2="0.15">
          <stop offset="0" stopColor={mix(skin, "#ffffff", 0.07)} />
          <stop offset="0.5" stopColor={skin} />
          <stop offset="1" stopColor={shade} />
        </linearGradient>
        <clipPath id={`${uid}-clip`}><path d={path} /></clipPath>
        <radialGradient id={`${uid}-chin`} cx="0.5" cy="1" r="0.6">
          <stop offset="0" stopColor={design.skinShade} stopOpacity="0.5" />
          <stop offset="1" stopColor={design.skinShade} stopOpacity="0" />
        </radialGradient>
      </defs>
      {ears(false)}
      <path d={path} fill={`url(#${uid}-skin)`} stroke={design.line} strokeWidth={outline} strokeLinejoin="round" />
      <g clipPath={`url(#${uid}-clip)`}>
        <ellipse cx={0} cy={186} rx={Math.max(60, (edge.r - edge.l) * 0.55)} ry={46} fill={`url(#${uid}-chin)`} />
      </g>
      {light && light.strength > 0.01 ? (() => {
        const sd = light.side === "left" ? -1 : 1;
        const e = sd < 0 ? edge.l : edge.r;
        const k = clamp(light.strength, 0, 1);
        const P = viewOf(shape, turn);
        const cx = P.x(sd * 92, 44, 4), vis = P.see(sd * 92, 44);
        const warm = mix(light.color, "#ffffff", 0.12);
        return (
          <g clipPath={`url(#${uid}-clip)`}>
            <defs>
              <linearGradient id={`${uid}-rim`} gradientUnits="userSpaceOnUse" x1={e} y1={0} x2={e - sd * 70} y2={0}>
                <stop offset="0" stopColor={warm} stopOpacity={n2(0.62 * k)} />
                <stop offset="0.45" stopColor={warm} stopOpacity={n2(0.22 * k)} />
                <stop offset="1" stopColor={warm} stopOpacity="0" />
              </linearGradient>
              <radialGradient id={`${uid}-cheek`}>
                <stop offset="0" stopColor={light.color} stopOpacity={n2(0.4 * k * vis)} />
                <stop offset="1" stopColor={light.color} stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect x={Math.min(e, e - sd * 70)} y={-190} width={70} height={380} fill={`url(#${uid}-rim)`} />
            <ellipse cx={n2(cx)} cy={52} rx={64} ry={50} fill={`url(#${uid}-cheek)`} />
          </g>
        );
      })() : null}
      <g clipPath={`url(#${uid}-clip)`}><Beard design={design} shape={shape} turn={turn} mouthY={look.mouthY} /></g>
      <g clipPath={undefined}>
        <Face seed={design.id} {...face} />
      </g>
      {earsOverHair ? null : ears(true)}
      <g transform={hair}><HairFront design={design} ow={outline} turn={turn} sway={sway} /></g>
      {earsOverHair ? ears(true) : null}
      <Glasses design={design} shape={shape} turn={turn} />
      <Hat design={design} ow={outline} turn={turn} layer="front" sway={sway} />
      <path d={jawShadow} fill="none" />
    </g>
  );
};
