import { useId } from "react";
import { HEAD_PATH, NECK_PIVOT } from "../shared";
import type { FaceProps, HeadSlot } from "../shared";
import { Face } from "./Face";
import { HairBack, HairFront } from "./hair";
import { mix } from "./color";

/**
 * Everything above the neck: back hair, ears, skull, face, front hair. Give it to a character as
 * `head={(slot) => <Head {...slot} cues={...} expressions={...} />}`. Drawn as the viewer sees it.
 * Moved here from the character by the manager. So far it knows only front and three-quarter views.
 */
export const Head = ({ layer, hairAngle, outline, ...face }: HeadSlot & Omit<FaceProps, "turn" | "design" | "frame">) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const { design } = face;
  const turn = Math.max(-1, Math.min(1, face.turn));
  const hair = `rotate(${hairAngle} ${NECK_PIVOT.x} ${NECK_PIVOT.y})`;
  if (layer === "back") return <g transform={hair}><HairBack design={design} ow={outline} turn={turn} /></g>;
  return (
    <g>
      <defs>
        <radialGradient id={`${uid}-skin`} cx="0.5" cy="0.42" r="0.62">
          <stop offset="0.55" stopColor={design.skin} />
          <stop offset="1" stopColor={mix(design.skin, design.skinShade, 0.75)} />
        </radialGradient>
      </defs>
      {([-1, 1] as const).map((side) => (
        <g key={side}>
          <ellipse cx={side * 194 - turn * 4} cy={6} rx={30} ry={40} fill={mix(design.skin, design.skinShade, 0.25)} stroke={design.line} strokeWidth={outline} />
          <ellipse cx={side * 194 - turn * 4} cy={8} rx={13} ry={21} fill={design.skinShade} opacity={0.55} />
        </g>
      ))}
      <path d={HEAD_PATH} fill={`url(#${uid}-skin)`} stroke={design.line} strokeWidth={outline} strokeLinejoin="round" />
      <Face seed={design.id} {...face} />
      <g transform={hair}><HairFront design={design} ow={outline} turn={turn} /></g>
    </g>
  );
};
