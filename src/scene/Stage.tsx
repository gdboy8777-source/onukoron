import { useId } from "react";
import type { StageProps } from "../shared";
import { PARALLAX, SCREEN, layerTransform, resolveCamera } from "./geometry";
import { GRADE, MemoryDefs, Vignette } from "./moods";
import { sanitize } from "./draw";
import { livingRoom } from "./sets/livingRoom";
import { kitchen } from "./sets/kitchen";
import { street } from "./sets/street";
import type { SetBuilder } from "./sets/types";

const SETS: Record<StageProps["set"], SetBuilder> = { livingRoom, kitchen, street };

/**
 * A set seen through a camera. Draw order: far background, back wall, furniture, `children`,
 * foreground, then (after the colour grade, so lights stay bright) light, then the frame edge.
 * `children` are SVG elements in stage px; characters stand on GROUND_Y and move with the floor.
 * Layers move at different speeds when the camera moves (see PARALLAX); the camera is clamped so
 * the empty area outside the set is never visible. Throws if a shot is shorter than 12 frames.
 */
export const Stage = ({ set, frame, mood = "day", shots, children }: StageProps) => {
  const id = sanitize(useId());
  const { view } = resolveCamera(shots, frame);
  const layers = SETS[set]({ frame, mood, uid: id });
  const at = (p: number) => layerTransform(view, p);
  const grade = GRADE[mood];
  const memory = mood === "memory";
  const scene = (
    <g id={`${id}scene`} filter={memory ? `url(#${id}mem)` : undefined}>
      {layers.far.map((l, i) => <g key={`far${i}`} transform={at(l.p)}>{l.node}</g>)}
      {layers.wall.map((l, i) => <g key={`wall${i}`} transform={at(l.p)}>{l.node}</g>)}
      <g transform={at(PARALLAX.stage)}>
        {layers.stage}
        {children}
      </g>
      {layers.foreground.map((l, i) => <g key={`fg${i}`} transform={at(l.p)}>{l.node}</g>)}
    </g>
  );
  return (
    <svg width={SCREEN.w} height={SCREEN.h} viewBox={`0 0 ${SCREEN.w} ${SCREEN.h}`} style={{ display: "block", background: "#000" }}>
      {memory && <MemoryDefs id={id} />}
      {scene}
      {memory && <use href={`#${id}scene`} filter={`url(#${id}blur)`} mask={`url(#${id}edgeMask)`} />}
      {grade && <rect width={SCREEN.w} height={SCREEN.h} fill={grade.color} opacity={grade.opacity} style={{ mixBlendMode: "multiply" }} />}
      <g transform={at(PARALLAX.stage)}>{layers.lights}</g>
      <Vignette id={id} mood={mood} />
    </svg>
  );
};
