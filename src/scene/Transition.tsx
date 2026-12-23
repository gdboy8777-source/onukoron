import type { ReactNode } from "react";
import { Easing } from "remotion";
import { HEIGHT, WIDTH, tween } from "../shared";

export const DISSOLVE_FRAMES = { min: 12, max: 24, default: 18 } as const;
export const WIPE_FRAMES = 11;
/** How far the wipe edge leans, in px across the full height. */
const SLANT = 340;

/**
 * Goes from scene `from` to scene `to`, starting at `start`. Both are full-frame React nodes
 * (usually a Stage with its own frame count). `dissolve` is 12-24 frames (default 18), `wipe` has a
 * slanted edge and takes 11 frames by default. Before `start` only `from` shows; after the end only `to`.
 */
export const Transition = ({ kind, frame, start, durationInFrames, from, to }: { kind: "dissolve" | "wipe"; frame: number; start: number; durationInFrames?: number; from: ReactNode; to: ReactNode }) => {
  const d = durationInFrames ?? (kind === "dissolve" ? DISSOLVE_FRAMES.default : WIPE_FRAMES);
  if (kind === "dissolve" && (d < DISSOLVE_FRAMES.min || d > DISSOLVE_FRAMES.max)) {
    throw new Error(`A dissolve takes ${DISSOLVE_FRAMES.min}-${DISSOLVE_FRAMES.max} frames, not ${d}.`);
  }
  if (kind === "wipe" && d < 6) throw new Error(`A wipe takes at least 6 frames, not ${d}.`);
  const layer = { position: "absolute", inset: 0 } as const;
  if (frame < start) return <div style={layer}>{from}</div>;
  if (frame >= start + d) return <div style={layer}>{to}</div>;
  const t = (frame - start + 1) / d;

  if (kind === "dissolve") {
    const o = tween(frame - start + 1, [0, d], [0, 1], Easing.inOut(Easing.quad));
    return <div style={layer}><div style={layer}>{from}</div><div style={{ ...layer, opacity: o }}>{to}</div></div>;
  }
  // Slanted wipe: the new scene slides in from the left behind a leaning edge with a pale band.
  const e = Easing.inOut(Easing.cubic)(t) * (WIDTH + SLANT + 60);
  const top = e;
  const bottom = e - SLANT;
  const band = 36;
  const poly = (a: number, b: number) => `polygon(0 0, ${a}px 0, ${b}px ${HEIGHT}px, 0 ${HEIGHT}px)`;
  return (
    <div style={layer}>
      <div style={layer}>{from}</div>
      <div style={{ ...layer, background: "#fff4dc", clipPath: poly(top + band, bottom + band) }} />
      <div style={{ ...layer, clipPath: poly(top, bottom) }}>{to}</div>
    </div>
  );
};
