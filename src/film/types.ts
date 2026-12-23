import type { ActionKey, CameraView, ExpressionKey, Mood, RhubarbCue, StageProps } from "../shared";

/**
 * A film is data. Everything here is plain JSON (numbers, strings, lists), so a script can be
 * saved to a file, edited and played again. All frames are in the scene they are written in
 * (frame 0 = first frame of that scene), at 60 fps. See `reports/agent-3/round-3/REPORT.md`.
 */

/** Things the film can draw. Held in a hand (`held`) or placed on a set (`props`). */
export type PropName = "cake" | "plate";

/** A value that changes over time: `value` from `frame` on, eased over a few frames. */
export type Key<T> = { frame: number } & T;

/**
 * One camera shot. Either give `from` (and optionally `to`) in stage px, or `focus` on a character:
 * the camera then finds the person for you. `focus.zoomTo` makes a slow push-in or pull-out;
 * `focus.follow` also follows a walking person to the end of the shot.
 */
export type FilmShot = {
  durationInFrames: number;
  from?: CameraView;
  to?: CameraView;
  focus?: { who: string; zoom: number; zoomTo?: number; at?: "face" | "body" | "hands" | "feet"; dx?: number; dy?: number; follow?: boolean };
};

/** One person in a scene. `who` is a cast id: "nora", "leo", "rosa".... */
export type FilmCharacter = {
  who: string;
  /** Start position in stage px. A walk starts here. */
  x: number;
  y?: number;
  scale?: number;
  /** Default: towards the nearest other person. */
  facing?: "left" | "right";
  /**
   * What the body does. Default: stand, and talk while this person has a line.
   * Give your own list to take control (walk, point, hold ...).
   */
  actions?: ActionKey[];
  expressions?: ExpressionKey[];
  /** Head turn, -1 (viewer's left) to 1 (viewer's right). Default: turn towards whoever speaks. */
  turn?: number | Key<{ value: number }>[];
  /** Where the eyes look. Default: look at whoever speaks. */
  gaze?: { x: number; y: number } | Key<{ x: number; y: number }>[];
  /** What is in the near hand, from `from` (default 0) until `to` (default the end of the scene). */
  held?: { prop: PropName; from?: number; to?: number }[];
  /** Small listening reactions while others speak. Default true. */
  listen?: boolean;
};

/**
 * A spoken line. `audio` is a file in `public/`. The sound from `audioFrom` to `audioTo` (frames of
 * the audio file) is played from scene frame `start`; `cues` are the mouth shapes of the whole
 * audio file (output of `npm run cues`), and only those inside the played part are used.
 * So one audio file can be shared by two speakers: each line plays its own part.
 */
export type FilmLine = {
  who: string;
  audio: string;
  start: number;
  audioFrom?: number;
  /** Default: end of the last cue. */
  audioTo?: number;
  cues?: RhubarbCue[];
  /** What is said. Not played, only for reading the script. */
  text?: string;
};

export type FilmTransition = { kind: "cut" | "dissolve" | "wipe"; durationInFrames?: number };

export type FilmScene = {
  id?: string;
  set: StageProps["set"];
  mood?: Mood;
  durationInFrames: number;
  /** Hard cuts between shots. Each shot is at least 12 frames. */
  shots: FilmShot[];
  /** How this scene comes in. The first scene always starts with a cut. */
  transition?: FilmTransition;
  /** Title on its own top layer. `start` is a scene frame. */
  caption?: { text: string; sub?: string; start: number; durationInFrames: number };
  characters: FilmCharacter[];
  /** Things standing on the set, in stage px; `(x, y)` is the base of the object. */
  props?: { prop: PropName; x: number; y: number; scale?: number; from?: number; to?: number }[];
  lines?: FilmLine[];
};

export type FilmScript = { title: string; scenes: FilmScene[] };
