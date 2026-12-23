import type { Mood } from "../shared";
import { HOME, SCREEN } from "./geometry";

/** Colour grade laid over the whole picture. `multiply` darkens and tints, like a navy filter. */
export type Grade = { color: string; opacity: number } | null;
export const GRADE: Record<Mood, Grade> = {
  day: null,
  dusk: { color: "#f2a07a", opacity: 0.3 },
  night: { color: "#4b5fae", opacity: 0.5 },
  memory: null,
};

/**
 * Extra blue for the set only (not the people), laid on with the `color` blend: it keeps the light
 * and dark of the walls but turns their hue to deep blue, so night walls are not grey-lilac.
 */
export const SET_HUE: Record<Mood, { color: string; opacity: number; shade?: { color: string; opacity: number } } | null> = {
  day: null, dusk: null, night: { color: "#2d46a8", opacity: 0.34, shade: { color: "#2b3a85", opacity: 0.34 } }, memory: null,
};

/** Soft darker or lavender frame edge. */
export const VIGNETTE: Record<Mood, { color: string; opacity: number }> = {
  day: { color: "#5a3320", opacity: 0.12 },
  dusk: { color: "#3a1f3f", opacity: 0.2 },
  night: { color: "#050a24", opacity: 0.34 },
  memory: { color: "#a994e6", opacity: 0.62 },
};

/** Memory look: about 60 % less colour, a little brighter and softer. */
export const MEMORY = { saturate: 0.66, slope: 0.86, intercept: 0.13 } as const;

/** Defs for the grade of the whole picture. Returns the filter id to put on the scene group. */
export const MemoryDefs = ({ id }: { id: string }) => (
  <defs>
    <filter id={`${id}mem`} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
      <feColorMatrix type="saturate" values={String(MEMORY.saturate)} />
      <feComponentTransfer>
        <feFuncR type="linear" slope={MEMORY.slope} intercept={MEMORY.intercept} />
        <feFuncG type="linear" slope={MEMORY.slope} intercept={MEMORY.intercept} />
        <feFuncB type="linear" slope={MEMORY.slope} intercept={MEMORY.intercept + 0.02} />
      </feComponentTransfer>
    </filter>
    <filter id={`${id}blur`} x="0" y="0" width="100%" height="100%">
      <feGaussianBlur stdDeviation={9} />
    </filter>
    <radialGradient id={`${id}edge`} cx="50%" cy="50%" r="72%">
      <stop offset="0.5" stopColor="#000" />
      <stop offset="1" stopColor="#fff" />
    </radialGradient>
    <mask id={`${id}edgeMask`} maskUnits="userSpaceOnUse" x={0} y={0} width={SCREEN.w} height={SCREEN.h}>
      <rect width={SCREEN.w} height={SCREEN.h} fill={`url(#${id}edge)`} />
    </mask>
  </defs>
);

export const Vignette = ({ id, mood }: { id: string; mood: Mood }) => {
  const v = VIGNETTE[mood];
  return (
    <g>
      <defs>
        <radialGradient id={`${id}vig`} cx="50%" cy="50%" r="75%">
          <stop offset="0.55" stopColor={v.color} stopOpacity={0} />
          <stop offset="1" stopColor={v.color} stopOpacity={v.opacity} />
        </radialGradient>
      </defs>
      <rect width={SCREEN.w} height={SCREEN.h} fill={`url(#${id}vig)`} />
      {mood === "memory" && <rect width={SCREEN.w} height={SCREEN.h} fill="#efe6ff" opacity={0.1} style={{ mixBlendMode: "screen" }} />}
    </g>
  );
};

export const homeCentre = HOME;
