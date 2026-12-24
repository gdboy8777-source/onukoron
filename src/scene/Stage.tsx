import { useId, type ReactNode } from "react";
import { LensProvider, type StageProps } from "../shared";
import { lightOf } from "./light";
import { PARALLAX, SCREEN, clampView, layerTransform, resolveCamera } from "./geometry";
import { GRADE, MemoryDefs, SET_HUE, Vignette } from "./moods";
import { sanitize } from "./draw";
import { livingRoom } from "./sets/livingRoom";
import { kitchen } from "./sets/kitchen";
import { street } from "./sets/street";
import { suburb } from "./sets/suburb";
import { diningRoom } from "./sets/diningRoom";
import { houseNight } from "./sets/houseNight";
import { bedroom } from "./sets/bedroom";
import { hallway } from "./sets/hallway";
import { diner } from "./sets/diner";
import { car } from "./sets/car";
import type { SetBuilder } from "./sets/types";

const SETS: Record<StageProps["set"], SetBuilder> = { livingRoom, kitchen, street, diningRoom, houseNight, bedroom, hallway, suburb, diner, car };

/** Layers that can be switched off to measure what they cost (`src/film/profile.ts`). Never set in a real render. */
export type Profile = { noSet?: boolean; noGrade?: boolean; noRim?: boolean; noLights?: boolean; noVeil?: boolean; noVignette?: boolean };

/** `state`: numbers a set understands (`doorOpen`, `window`). `lightDir`: which way shadows fall (+1 right, -1 left); it also decides the side of the rim light. */
export type StageExtras = {
  state?: Record<string, number>; lightDir?: 1 | -1;
  /** Soft things close to the lens, in front of the people (see FilmScene.foreground). Stage px; they move with the foreground layer. */
  front?: ReactNode;
  profile?: Profile;
};
/** A shot of the stage may also shake a little: `shake` in stage px. */
export type StagedShot = NonNullable<StageProps["shots"]>[number] & { shake?: number };

/** Hand-held shake: two slow waves per axis, so it never looks like a loop. */
export const shakeAt = (amount: number, frame: number) => ({
  x: amount * (Math.sin(frame * 1.7) + 0.6 * Math.sin(frame * 3.1 + 1.3)),
  y: amount * (Math.sin(frame * 2.3 + 2.1) + 0.5 * Math.sin(frame * 4.3)),
});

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
export const Stage = ({ set, frame, mood = "day", shots, children, state, lightDir, front, profile = {} }: StageProps & StageExtras) => {
  const id = sanitize(useId());
  const cam = resolveCamera(shots, frame);
  const amount = (shots as StagedShot[] | undefined)?.[cam.shotIndex]?.shake ?? 0;
  const jitter = amount ? shakeAt(amount, frame) : { x: 0, y: 0 };
  const view = amount ? clampView({ ...cam.view, x: cam.view.x + jitter.x, y: cam.view.y + jitter.y }) : cam.view;
  // Constant inside a shot, so that fine detail never pops in during a push-in.
  const shot = shots?.[cam.shotIndex];
  const lens = shot ? Math.max(shot.from.zoom, shot.to?.zoom ?? 0) : 1;
  const layers = SETS[set]({ frame, mood, uid: id, state });
  const lit = lightOf(set, mood, lightDir, state);
  const light = profile.noRim ? { ...lit, rim: undefined } : lit;
  const at = (p: number) => layerTransform(view, p);
  const grade = profile.noGrade ? undefined : GRADE[mood];
  const hue = profile.noGrade ? undefined : SET_HUE[mood];
  const memory = mood === "memory";
  // The same multiply as the grade rectangle, but as a filter, so it only touches drawn pixels.
  const k = grade ? [0, 1, 2].map((i) => 1 - grade.opacity + grade.opacity * channel(grade.color, i)) : null;
  const scene = (
    <g id={`${id}scene`} filter={memory ? `url(#${id}mem)` : undefined}>
      <g>
        {!profile.noSet && layers.far.map((l, i) => <g key={`far${i}`} transform={at(l.p)}>{l.node}</g>)}
        {!profile.noSet && layers.wall.map((l, i) => <g key={`wall${i}`} transform={at(l.p)}>{l.node}</g>)}
        {!profile.noSet && <g transform={at(PARALLAX.stage)}>{layers.stage}</g>}
        {grade && <rect width={SCREEN.w} height={SCREEN.h} fill={grade.color} opacity={grade.opacity} style={{ mixBlendMode: "multiply" }} />}
        {hue?.shade && <rect width={SCREEN.w} height={SCREEN.h} fill={hue.shade.color} opacity={hue.shade.opacity} style={{ mixBlendMode: "multiply" }} />}
        {hue && <rect width={SCREEN.w} height={SCREEN.h} fill={hue.color} opacity={hue.opacity} style={{ mixBlendMode: "color" }} />}
      </g>
      {!profile.noLights && <g transform={at(PARALLAX.stage)}>{layers.lights}</g>}
      <g filter={k || light.rim ? `url(#${id}grade)` : undefined}>
        <g transform={at(PARALLAX.stage)}><LensProvider value={lens}>{children}</LensProvider></g>
        {layers.foreground.map((l, i) => <g key={`fg${i}`} transform={at(l.p)}>{l.node}</g>)}
        {front && <g transform={at(PARALLAX.foreground)}>{front}</g>}
      </g>
      {layers.veil && !profile.noVeil && <g transform={at(PARALLAX.stage)}>{layers.veil}</g>}
    </g>
  );
  return (
    <svg width={SCREEN.w} height={SCREEN.h} viewBox={`0 0 ${SCREEN.w} ${SCREEN.h}`} style={{ display: "block", background: "#000" }}>
      {memory && <MemoryDefs id={id} />}
      {(k || light.rim) && (
        <defs>
          {/* One filter for everybody in the picture: the night grade that keeps some colour, and a thin warm edge on the side the lamp is on. */}
          <filter id={`${id}grade`} filterUnits="userSpaceOnUse" x={0} y={0} width={SCREEN.w} height={SCREEN.h} colorInterpolationFilters="sRGB">
            {k ? <feColorMatrix in="SourceGraphic" type="matrix" values={`${k[0]} 0 0 0 0  0 ${k[1]} 0 0 0  0 0 ${k[2]} 0 0  0 0 0 1 0`} result="graded" /> : <feOffset in="SourceGraphic" dx={0} result="graded" />}
            {light.rim && (
              <>
                <feOffset in="SourceAlpha" dx={light.dir * light.rim.width} dy={0} result="shifted" />
                <feComposite in="SourceAlpha" in2="shifted" operator="out" result="edge" />
                <feFlood floodColor={light.rim.color} floodOpacity={light.rim.opacity} result="paint" />
                <feComposite in="paint" in2="edge" operator="in" result="rim" />
                <feMerge><feMergeNode in="graded" /><feMergeNode in="rim" /></feMerge>
              </>
            )}
          </filter>
        </defs>
      )}
      {scene}
      {memory && <use href={`#${id}scene`} filter={`url(#${id}blur)`} mask={`url(#${id}edgeMask)`} />}
      {!profile.noVignette && <Vignette id={id} mood={mood} />}
    </svg>
  );
};
