export const FPS = 60;
export const WIDTH = 1920;
export const HEIGHT = 1080;

/** y of the floor line where feet stand, in stage pixels. */
export const GROUND_Y = 960;

/** Standing height in px, feet to top of the head without hair, at scale 1. */
export const BODY_HEIGHT = { child: 620, adult: 860, elder: 800 } as const;

/** Seconds to whole frames. */
export const sec = (seconds: number) => Math.round(seconds * FPS);

/** Loaded once in Root.tsx, in weights 500 and 800. */
export const FONT = "Rubik";
