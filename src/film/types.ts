import type { ActionKey, BodyView, CameraView, CharacterDesign, ExpressionKey, Mood, RestName, RhubarbCue, StageProps } from "../shared";

/**
 * A film is data. Everything here is plain JSON (numbers, strings, lists), so a script can be
 * saved to a file, edited and played again. All frames are in the scene they are written in
 * (frame 0 = first frame of that scene), at 60 fps. See `reports/agent-3/round-3/REPORT.md`.
 */

/** Things the film can draw. Held in a hand (`held`) or placed on a set (`props`). */
export type PropName = "cake" | "plate" | "key" | "robot" | "robotSweater" | "slipper" | "phone" | "leaves" | "armchair" | "slipperUp" | "cup" | "suitcase" | "pipes" | "cheese" | "rainGlass" | "blanket";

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
  focus?: {
    who: string;
    /** Stage zoom, the old way. Leave it out and give `size` instead: the camera then works out the zoom from the person's height. */
    zoom?: number; zoomTo?: number; at?: "face" | "body" | "hands" | "feet"; dx?: number; dy?: number; follow?: boolean;
    /** How close, by name: `tight` (face), `close` (head and chest), `medium` (waist up), `full` (whole body). Eyes go on the upper third. */
    size?: "tight" | "close" | "medium" | "full";
    /** With `size`: a slow push-in (1.1) or pull-out (0.9) over the shot. */
    grow?: number;
    /** Who `who` is talking or looking to: the space to look into is on that side. Default: the way `who` faces. */
    toward?: string;
    /** Also frame this person: the camera moves `mix` (0..1, default 0.5) of the way from `who` to `with`. A two-shot. */
    with?: string; mix?: number;
    /** Space to look into: the camera moves this fraction (0..0.5) of half a screen towards the way `who` faces, so `who` stands off centre. */
    look?: number;
  };
  /** A close picture of a thing, not a person: a prop of the scene (`thing` = its name) or a point `{ x, y }` in stage px. */
  insert?: { thing: string | { x: number; y: number }; zoom?: number; grow?: number; dx?: number; dy?: number; follow?: boolean };
  /** Small hand-held camera shake, in stage px (try 2 to 6). */
  shake?: number;
  /** People drawn out of focus (soft) in this shot: the near shoulder of an over-the-shoulder shot. */
  soft?: string[];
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
  /** Resting posture for every action that does not say its own: `sad`, `tense`, `shy`, `proud`, `tired`, `relaxed` (default). */
  rest?: RestName;
  /** Side of the body we see, for every action that does not say its own. Default: "side" walking, else "quarter". */
  view?: BodyView;
  /** The person is on screen from `showFrom` and until `hideFrom` (it fades over 3 frames). Default: always. */
  showFrom?: number;
  hideFrom?: number;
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
  /** Only the mouth moves: the sound is already playing (the narration). */
  silent?: boolean;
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
  /** Soft things close to the lens, in front of everybody (leaves, a lamp). `(x, y)` is in stage px; they move a bit faster than the floor when the camera moves. */
  foreground?: { prop: PropName; x: number; y: number; scale?: number; blur?: number; from?: number; to?: number; rotate?: number }[];
  /** Things standing on the set, in stage px; `(x, y)` is the base of the object. */
  props?: { prop: PropName; x: number; y: number; scale?: number; from?: number; to?: number; rotate?: number; k?: number; keys?: PropKey[]; /** Draw in front of the people (default: behind them). */ front?: boolean }[];
  lines?: FilmLine[];
  /**
   * Numbers a set understands: `doorOpen` (0 closed .. 1 wide), `window` (1 = the picture is seen
   * through a window pane). Either a number, or keys that ease over 10 frames.
   */
  state?: Record<string, number | Key<{ value: number }>[]>;
  /** Which way the main light falls: +1 shadows go to the right, -1 to the left. Default: the set's own. */
  lightDir?: 1 | -1;
};

/** A sound effect. `start` is a FILM frame. Files are in `public/`, made by `src/film/sounds.mjs`. */
export type FilmSound = { sound: string; start: number; volume?: number; loop?: boolean; durationInFrames?: number };

/** The narrator: one recording for the whole film, played from film frame 0 (or `offset`). */
export type FilmNarration = { audio: string; volume?: number };

export type FilmScript = {
  title: string;
  scenes: FilmScene[];
  /** People that are not in the shared cast: only data, e.g. the boy = LEO with other hair and clothes. */
  designs?: CharacterDesign[];
  narration?: FilmNarration;
  sounds?: FilmSound[];
  /** Footsteps of every walk are added by the engine. Default true. */
  autoSteps?: boolean;
};

// ---------- a film timed by a narration ----------
export type WordTime = { word: string; startS: number; endS: number };

/**
 * A moment named by a spoken word: `{ word: "knocked" }` is the start of "knocked";
 * `nth` picks the 2nd, 3rd ... time the word is spoken (default 1); `plus` moves it by frames
 * (negative = earlier); `end` means the end of the word.
 */
export type WordRef = { word: string; nth?: number; plus?: number; end?: boolean };
/** A frame, or a word. */
export type When = number | WordRef;

export type Narration = {
  audio: string;
  words: WordTime[];
  cues: RhubarbCue[];
  volume?: number;
  /** Frame at which the recording starts. Default 0. */
  offset?: number;
};

type Timed<T extends { frame: number }> = Omit<T, "frame"> & { frame: When };

export type NarratedCharacter = Omit<FilmCharacter, "actions" | "expressions" | "turn" | "gaze" | "held" | "showFrom" | "hideFrom"> & {
  showFrom?: When;
  hideFrom?: When;
  actions?: Timed<ActionKey>[];
  expressions?: Timed<ExpressionKey>[];
  turn?: number | Timed<Key<{ value: number }>>[];
  gaze?: { x: number; y: number } | Timed<Key<{ x: number; y: number }>>[];
  held?: { prop: PropName; from?: When; to?: When }[];
};

/** A shot starts at `at` (a frame of the scene, or a word) and lasts until the next one starts. */
export type NarratedShot = Omit<FilmShot, "durationInFrames"> & { at?: When; durationInFrames?: number };

/** `who` speaks the narration from the word `from` to the end of the word `to`: the lips follow the voice. */
export type Quote = { who: string; from: WordRef; to: WordRef };

export type NarratedScene = Omit<FilmScene, "durationInFrames" | "shots" | "characters" | "props" | "caption" | "lines" | "state" | "foreground"> & {
  foreground?: (Omit<NonNullable<FilmScene["foreground"]>[number], "from" | "to"> & { from?: When; to?: When })[];
  /** FILM time: a frame, or the word at which the scene starts. Default for the first scene: 0. The scene lasts until the next one starts. */
  start?: When;
  shots: NarratedShot[];
  characters: NarratedCharacter[];
  props?: (Omit<NonNullable<FilmScene["props"]>[number], "from" | "to" | "keys"> & { from?: When; to?: When; keys?: Timed<PropKey>[] })[];
  caption?: { text: string; sub?: string; start: When; durationInFrames: number };
  quotes?: Quote[];
  state?: Record<string, number | Timed<Key<{ value: number }>>[]>;
};

export type NarratedScript = {
  title: string;
  narration: Narration;
  /** FILM time at which the film ends. Default: a moment after the last word. */
  end?: When;
  designs?: CharacterDesign[];
  scenes: NarratedScene[];
  sounds?: (Omit<FilmSound, "start"> & { start: When })[];
  autoSteps?: boolean;
};

/** `k` is a free number 0..1 that a prop may use for its own shape (the blanket: 0 = pulled up to the chest, 1 = slid down to the lap). */
export type PropKey = { frame: number; x?: number; y?: number; rotate?: number; scale?: number; k?: number };
