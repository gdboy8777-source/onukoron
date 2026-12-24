import { useId } from "react";
import { NECK_PIVOT } from "../shared";
import type { FaceProps, HeadSlot } from "../shared";
import { seeded, smallness, useLens, type P } from "../shared";
import { Face } from "./Face";
import { bobShare, HairBack, HairFront, Hat } from "../hair";
import { mix, n2 } from "./color";
import { clamp, modelOf, smooth, viewOf } from "./model";
import { Beard, Defs, Ear, Glasses, op } from "./parts";
import { expressionAt } from "./expressions";

/**
 * Everything above the neck: back hair, ears, skull, face, front hair. Give it to a character as
 * `head={(slot) => <Head {...slot} cues={...} expressions={...} />}`. Drawn as the viewer sees it.
 * `turn`: 0 front, 1 quarter, 2 side (a true profile), 3 back quarter, 4 back; negative to the left.
 * The skull and the face are drawn like `src/check/study.tsx` (model.ts has the numbers; HEAD.md the sheet).
 */
export type HeadLight = { side: "left" | "right"; color: string; strength: number };

export const Head = ({ layer, hairAngle, outline, light, ...face }: HeadSlot & Omit<FaceProps, "turn" | "design" | "frame"> & {
  /** Light from a lamp or a window on one side: a warm edge and a warm cheek on that side, so skin does not turn grey in a dark shot. `strength` 0..1. */
  light?: HeadLight;
}) => {
  const uid = `h${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const { design } = face;
  const lens = useLens();
  const turn = clamp(face.turn, -4, 4);
  const swing = design.hairStyle === "long" ? 1.9 : design.hairStyle === "bob" ? 1.3 : 1;
  const hair = `rotate(${n2(hairAngle * swing)} ${NECK_PIVOT.x} ${NECK_PIVOT.y})`;
  // The tips of the hair swing later than the roots: the head's own movement plus a little life.
  const sway = hairAngle * 2.4 + Math.sin(face.frame / 38 + design.id.length * 1.7) * 1.5;
  // Laughing: the head goes back and rocks with the laugh.
  const laugh = expressionAt(face.expressions, face.frame).shake;
  const lean = laugh > 0.02 ? `rotate(${n2(-laugh * (3.2 + 1.4 * Math.sin(face.frame * 0.31)))} ${NECK_PIVOT.x} ${NECK_PIVOT.y})` : undefined;
  if (layer === "back") return <g transform={lean}><g transform={hair}><HairBack design={design} ow={outline} turn={turn} sway={sway} /></g><Hat design={design} ow={outline} turn={turn} layer="back" /></g>;

  const M = modelOf(design);
  const c = M.c;
  const V = viewOf(M, turn);
  const fine = smallness(outline, lens) > 5; // small on the screen: leave out the finest things
  const earsOverHair = design.hairStyle !== "curlyShort" && design.hairStyle !== "messy" && !(design.hairStyle === "bob" && bobShare(turn) > 0.5);
  const ears = (over: boolean) => ([-1, 1] as const).map((sd) => <Ear key={`${sd}${over}`} M={M} V={V} sd={sd} over={over} outline={outline} fine={fine} />);
  const edge0 = V.edge(0);
  const [mx] = V.at([0, 0, 100]);
  const m = V.m;
  const sw = Math.max(2.4, outline * 1.15);

  return (
    <g transform={lean}>
      <Defs id={uid} M={M} />
      <clipPath id={`${uid}clip`}><path d={V.path} /></clipPath>
      {ears(false)}
      <path d={V.path} fill={`url(#${uid}face)`} />
      <g clipPath={`url(#${uid}clip)`}>
        <ellipse cx={n2(edge0.l + 15)} cy={64} rx={56} ry={100} fill={`url(#${uid}soft)`} opacity={0.45} />
        <ellipse cx={n2(edge0.r - 9)} cy={56} rx={74} ry={130} fill={`url(#${uid}soft)`} opacity={0.95 * (1 - 0.55 * m)} />
        {m > 0.05 && <ellipse cx={n2(edge0.l + 26)} cy={40} rx={50} ry={130} fill={`url(#${uid}soft)`} opacity={0.5 * m} />}
        <ellipse cx={n2(mx)} cy={204} rx={120} ry={34} fill={`url(#${uid}soft)`} />
        <ellipse cx={n2(V.at([0, 0, 90])[0])} cy={-150} rx={150} ry={62} fill={`url(#${uid}soft)`} opacity={0.9} />
        <ellipse cx={n2(V.at([-14, 0, 95])[0])} cy={-76} rx={66} ry={34} fill={`url(#${uid}glow)`} opacity={0.5 * V.vis} />
        <ellipse cx={n2(V.at([-64, 0, 74])[0])} cy={44} rx={30} ry={16} fill={`url(#${uid}glow)`} opacity={0.55 * V.vis} />
        <ellipse cx={n2(mx)} cy={166} rx={24} ry={13} fill={`url(#${uid}glow)`} opacity={0.4 * V.vis} />
        {!fine && V.vis > 0.3 && Array.from({ length: 70 }, (_, i) => {
          const [x, y] = V.at([seeded(`${design.id}px${i}`, -108, 108), seeded(`${design.id}py${i}`, -120, 178), 60]);
          return <circle key={i} cx={n2(x)} cy={n2(y)} r={n2(seeded(`pr${i}`, 0.7, 1.6))} fill={i % 3 ? c.shade : c.light} opacity={0.12 * V.vis} />;
        })}
        {light && light.strength > 0.01 ? (() => {
          const sd = light.side === "left" ? -1 : 1;
          const e = sd < 0 ? edge0.l : edge0.r;
          const k = clamp(light.strength, 0, 1);
          const warm = mix(light.color, "#ffffff", 0.12);
          const cx = V.at([sd * 92, 44, 4])[0];
          return (
            <g>
              <defs>
                <linearGradient id={`${uid}rim`} gradientUnits="userSpaceOnUse" x1={e} y1={0} x2={e - sd * 70} y2={0}>
                  <stop offset="0" stopColor={warm} stopOpacity={n2(0.62 * k)} />
                  <stop offset="0.45" stopColor={warm} stopOpacity={n2(0.22 * k)} />
                  <stop offset="1" stopColor={warm} stopOpacity="0" />
                </linearGradient>
                <radialGradient id={`${uid}lc`}>
                  <stop offset="0" stopColor={light.color} stopOpacity={n2(0.4 * k * V.vis)} />
                  <stop offset="1" stopColor={light.color} stopOpacity="0" />
                </radialGradient>
              </defs>
              <rect x={Math.min(e, e - sd * 70)} y={-200} width={70} height={400} fill={`url(#${uid}rim)`} />
              <ellipse cx={n2(cx)} cy={52} rx={64} ry={50} fill={`url(#${uid}lc)`} />
            </g>
          );
        })() : null}
        {/* A warm undertone (blood under the skin): it keeps skin warm when the set is dark or blue; stronger when a lamp or window is near. */}
        <defs>
          <radialGradient id={`${uid}warm`} cx="0.5" cy="0.55" r="0.62">
            <stop offset="0" stopColor={mix(design.skin, "#e0703f", 0.55)} stopOpacity="0.9" />
            <stop offset="0.7" stopColor={mix(design.skin, "#e0703f", 0.55)} stopOpacity="0.55" />
            <stop offset="1" stopColor={mix(design.skin, "#e0703f", 0.55)} stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx={n2(edge0.l / 2 + edge0.r / 2)} cy={60} rx={n2((edge0.r - edge0.l) / 2 * 1.1)} ry={150} fill={`url(#${uid}warm)`} opacity={n2((0.34 + 0.3 * clamp(light?.strength ?? 0, 0, 1)) * V.vis)} />
        <Beard id={uid} M={M} V={V} fine={fine} />
      </g>
      <path d={V.path} fill="none" stroke={c.line} strokeWidth={sw} strokeLinejoin="round" />
      <Face seed={design.id} {...face} turn={turn} outline={outline} design={design} />
      {earsOverHair ? null : ears(true)}
      <g transform={hair}><HairFront design={design} ow={outline} turn={turn} sway={sway} /></g>
      {earsOverHair ? ears(true) : null}
      {design.glasses ? <Glasses M={M} V={V} color={design.glasses} /> : null}
      <Hat design={design} ow={outline} turn={turn} layer="front" sway={sway} />
    </g>
  );
};
export type { P };
void smooth; void op;
