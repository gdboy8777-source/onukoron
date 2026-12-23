import { useId } from "react";
import type { StageProps } from "../shared";
import { PARALLAX, SCREEN, layerTransform, resolveCamera } from "./geometry";
import { GRADE, MemoryDefs, SET_HUE, Vignette } from "./moods";
import { sanitize } from "./draw";
import { livingRoom } from "./sets/livingRoom";
import { kitchen } from "./sets/kitchen";
import { street } from "./sets/street";
import type { SetBuilder } from "./sets/types";

const SETS: Record<StageProps["set"], SetBuilder> = { livingRoom, kitchen, street, diningRoom: livingRoom, houseNight: street /* stand-ins until round 4 builds them */ };

const channel = (hex: string, i: number) => parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255;

/**
 * A set seen through a camera. Draw order:
 *  1. the set (far background, back wall, floor and furniture), then the mood grade on it,
 *  2. light sources, beams and flares (so they lie BEHIND people),
 *  3. `children` (the characters) and the foreground, with the same mood grade applied by a filter,
 *  4. a weak glow `veil` over everything, then the frame edge.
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
  const hue = SET_HUE[mood];
  const memory = mood === "memory";
  // The same multiply as the grade rectangle, but as a filter, so it only touches drawn pixels.
  const k = grade ? [0, 1, 2].map((i) => 1 - grade.opacity + grade.opacity * channel(grade.color, i)) : null;
  const scene = (
    <g id={`${id}scene`} filter={memory ? `url(#${id}mem)` : undefined}>
      <g>
        {layers.far.map((l, i) => <g key={`far${i}`} transform={at(l.p)}>{l.node}</g>)}
        {layers.wall.map((l, i) => <g key={`wall${i}`} transform={at(l.p)}>{l.node}</g>)}
        <g transform={at(PARALLAX.stage)}>{layers.stage}</g>
        {grade && <rect width={SCREEN.w} height={SCREEN.h} fill={grade.color} opacity={grade.opacity} style={{ mixBlendMode: "multiply" }} />}
        {hue?.shade && <rect width={SCREEN.w} height={SCREEN.h} fill={hue.shade.color} opacity={hue.shade.opacity} style={{ mixBlendMode: "multiply" }} />}
        {hue && <rect width={SCREEN.w} height={SCREEN.h} fill={hue.color} opacity={hue.opacity} style={{ mixBlendMode: "color" }} />}
      </g>
      <g transform={at(PARALLAX.stage)}>{layers.lights}</g>
      <g filter={k ? `url(#${id}grade)` : undefined}>
        <g transform={at(PARALLAX.stage)}>{children}</g>
        {layers.foreground.map((l, i) => <g key={`fg${i}`} transform={at(l.p)}>{l.node}</g>)}
      </g>
      {layers.veil && <g transform={at(PARALLAX.stage)}>{layers.veil}</g>}
    </g>
  );
  return (
    <svg width={SCREEN.w} height={SCREEN.h} viewBox={`0 0 ${SCREEN.w} ${SCREEN.h}`} style={{ display: "block", background: "#000" }}>
      {memory && <MemoryDefs id={id} />}
      {k && (
        <defs>
          <filter id={`${id}grade`} filterUnits="userSpaceOnUse" x={0} y={0} width={SCREEN.w} height={SCREEN.h} colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values={`${k[0]} 0 0 0 0  0 ${k[1]} 0 0 0  0 0 ${k[2]} 0 0  0 0 0 1 0`} />
          </filter>
        </defs>
      )}
      {scene}
      {memory && <use href={`#${id}scene`} filter={`url(#${id}blur)`} mask={`url(#${id}edgeMask)`} />}
      <Vignette id={id} mood={mood} />
    </svg>
  );
};
