import type { ReactNode } from "react";
import type { Mood } from "../../shared";

/** One drawing layer. `p` is its parallax factor (see PARALLAX in geometry.ts). */
export type Layer = { p: number; node: ReactNode };

/** What a set gives the Stage. All coordinates are stage px. Light goes on top of the mood grade. */
export type SetLayers = {
  /** Far background: sky, hills, skyline. */
  far: Layer[];
  /** Back wall and things hung on it. */
  wall: Layer[];
  /** Floor and furniture: same speed as the characters. */
  stage: ReactNode;
  /** In front of the characters, close to the lens. */
  foreground: Layer[];
  /**
   * Bulbs, flares, big glows and window beams. Drawn after the mood grade (so lights stay bright)
   * but BEHIND the characters: a light source must never lie on a person.
   */
  lights: ReactNode;
  /** Only a soft, weak glow. Drawn over the characters, so keep it faint: faces must stay readable. */
  veil?: ReactNode;
};

/** `state`: numbers the film sets for a scene, e.g. `doorOpen` (see FilmScene.state). */
export type SetArgs = { frame: number; mood: Mood; uid: string; state?: Record<string, number> };
export type SetBuilder = (args: SetArgs) => SetLayers;
