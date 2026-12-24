import type { ComponentType, ReactNode } from "react";

/**
 * Everyday North American clothes. The body draws them. A character can wear something else in
 * another scene: only this data changes.
 */
export type Outfit = {
  top: { kind: "tee" | "longSleeve" | "hoodie" | "sweater" | "blouse" | "uniform" | "pajamas"; color: string; shade: string; pattern?: "plain" | "stripes" | "dots" | "plaid" };
  /** Worn open over the top. */
  layer?: { kind: "flannel" | "denimJacket" | "cardigan" | "blazer"; color: string; shade: string; pattern?: "plain" | "plaid" };
  bottom: { kind: "jeans" | "chinos" | "leggings" | "joggers" | "shorts" | "pajamas"; color: string; shade: string };
  shoes: { kind: "sneakers" | "boots" | "flats" | "slippers"; color: string; shade: string };
};

/** Look of one character. Same rig for everyone; only this data changes. */
export type CharacterDesign = {
  id: string;
  age: "child" | "adult" | "elder";
  skin: string;
  skinShade: string;
  /** Outline: a darker tone of the fill, never black. */
  line: string;
  blush: string;
  hair: string;
  hairShade: string;
  hairStyle: "curlyShort" | "bob" | "bun" | "short" | "long" | "messy" | "ponytail" | "bald";
  iris: string;
  lip: string;
  top: string;
  topShade: string;
  topPattern: "plain" | "stripes" | "dots";
  bottom: string;
  shoes: string;
  /** Body shape under the clothes. Default "feminine". */
  figure?: "feminine" | "masculine";
  /** If given, it replaces `top`, `bottom` and `shoes` above. */
  outfit?: Outfit;
  /** Shape of the skull, 1 = standard: `width` of the head, `jaw` = width of the jaw, `chin` = length. */
  skull?: { width: number; jaw: number; chin: number };
  /** 0 = none, 1 = strong. All face wrinkles are drawn by the face, never by the character. */
  wrinkles: number;
  /** What makes this face different from the others. 1 = the standard size. */
  features?: { eyes: number; iris: number; brows: number; lashes: number; nose: number; lips: number };
  /** Drawn by the face. `beard`: 0 = none, 1 = full, in the hair colour. `glasses`: frame colour. */
  beard?: number;
  glasses?: string;
  /** Drawn by the head, over the hair. */
  hat?: { kind: "policeCap" | "baseballCap" | "beanie"; color: string; shade: string };
};

export type Expression =
  | "neutral" | "surprise" | "smile" | "delight"
  | "worry" | "anger" | "shout" | "sideEye"
  | "sad" | "cry" | "fear" | "suspicious" | "disgust" | "laugh" | "think"
  /** Eyes shut, brows and mouth slack: a person who sleeps. */
  | "asleep";

/**
 * Direction of a head as the viewer sees it. One step is 45 degrees: 0 = front, 1 = three-quarter
 * to the right, 2 = right profile, 4 = from behind; negative = to the left. Values between are real.
 */
export type Turn = number;

/** What the character hands to its `head`: draw everything above the neck, in head space (head.ts). */
export type HeadSlot = {
  /** Called twice: "back" lies behind the neck and body (long hair), "front" on top of them. */
  layer: "back" | "front";
  design: CharacterDesign;
  frame: number;
  turn: Turn;
  /** Extra angle of the hair in degrees, because hair follows the head a few frames later. */
  hairAngle: number;
  /** Width of the outline in head space, so that it matches the body. */
  outline: number;
};

/** Move to `expression`, starting at `frame`. `intensity` is 0..1, default 1. */
export type ExpressionKey = { frame: number; expression: Expression; intensity?: number };

export type MouthShape =
  | "M" | "slit" | "AH" | "EE" | "OO"
  | "smileClosed" | "pressDown" | "shout";

/** Raw output of `npm run cues`: Rhubarb shapes A-H and X (rest), in seconds. */
export type RhubarbCue = { startS: number; endS: number; shape: "A" | "B" | "C" | "D" | "E" | "F" | "G" | "H" | "X" };

/**
 * Drawn in head space: origin = head centre, y down, size = HEAD in head.ts.
 * Returns SVG elements (a <g>), not an <svg>. Draws features only: no head shape, no hair.
 */
export type FaceProps = {
  design: CharacterDesign;
  frame: number;
  /** See `Turn`. */
  turn?: Turn;
  /** Where the eyes look, each axis -1..1. */
  gaze?: { x: number; y: number };
  expressions?: ExpressionKey[];
  cues?: RhubarbCue[];
  /** Frame at which the audio of `cues` starts. */
  cuesStartFrame?: number;
  /** Listening: small reactions instead of a frozen face. */
  listening?: boolean;
  /** Changes blink timing, so two characters never blink together. */
  seed?: string;
};

export type Action = "stand" | "talk" | "point" | "hold" | "walk" | "knock" | "reach"
  | "sit" | "lie" | "phone" | "crossArms" | "coverFace" | "laugh" | "shrug"
  // Round 8, Agent 1 builds them; until then they look like the nearest old action.
  | "handOnChest" | "handToMouth" | "handOver" | "leanIn" | "turnAway";

/** How someone walks: timing and posture change, the cycle stays. */
export type WalkMood = "normal" | "tired" | "angry" | "careful";

/** Resting posture while standing or sitting: weight, line of the back and arms follow the feeling. */
export type RestName = "proud" | "shy" | "sad" | "tense" | "relaxed" | "tired" | "pocket";

export type BodyView = "front" | "quarter" | "side" | "back";

/**
 * From `frame` on, do `action`. `speed` is for walking; `facing` turns the character.
 * `view` is the side of the body we see: people who talk to each other stand in "quarter" view.
 * `seat` is for `sit` and `lie`: height of the seat or mattress above the floor in stage px.
 * `mood` is for walking. `rest` is the resting posture; it stays until another key changes it.
 */
export type ActionKey = { frame: number; action: Action; speed?: number; facing?: "left" | "right"; view?: BodyView; seat?: number; mood?: WalkMood; rest?: RestName };

/** Returns SVG elements (a <g>), not an <svg>. */
export type CharacterProps = {
  design: CharacterDesign;
  frame: number;
  /** Stage position of the point between the feet. While walking this is the start position. */
  x: number;
  y: number;
  scale?: number;
  facing?: "left" | "right";
  /** Turn of the head. */
  turn?: Turn;
  action?: Action;
  /** Frame at which `action` starts. */
  actionStartFrame?: number;
  /** Walking speed in stage px per second. */
  speed?: number;
  /**
   * A whole performance. If given, it replaces `action`, `actionStartFrame` and `speed`.
   * The character blends between the entries and, after a walk, stays where the walk ended.
   */
  actions?: ActionKey[];
  /**
   * How strongly this person speaks at a frame, 0..1 (`speechStress` of the face). If given, the
   * hands and the head follow the voice while `talk` is running. Must be a pure function.
   */
  stress?: (frame: number) => number;
  /** Extra head roll in degrees. */
  headRoll?: number;
  /** Item drawn in the near hand; origin = grip point. */
  held?: ReactNode;
  /** Item drawn in the far hand; origin = grip point. */
  heldFar?: ReactNode;
  /** The held item turns with the hand (a phone at the ear) instead of staying upright (a mug). */
  heldRotates?: boolean;
  /** Soft contact shadow on the floor under each foot. Default true. */
  shadow?: boolean;
  /**
   * Draws the whole head: skull, ears, face and hair (`Head` in src/face). It is drawn as the
   * viewer sees it, never mirrored, whatever `facing` is.
   */
  head?: (slot: HeadSlot) => ReactNode;
};

export type Mood = "day" | "dusk" | "night" | "memory";

/** x and y are the stage point shown at the centre of the frame. */
export type CameraView = { x: number; y: number; zoom: number };

/** Hard cut between shots; inside a shot the camera moves from `from` to `to`. */
export type Shot = { durationInFrames: number; from: CameraView; to?: CameraView };

export type SetName = "livingRoom" | "kitchen" | "street" | "diningRoom" | "houseNight" | "bedroom" | "hallway" | "suburb" | "diner" | "car";

/** `children` are SVG elements in stage px, drawn between the set and its foreground. */
export type StageProps = {
  set: SetName;
  frame: number;
  mood?: Mood;
  shots?: Shot[];
  children?: ReactNode;
};

/** A test composition. Each area exports `demos: Demo[]` from its demos.tsx. */
export type Demo = {
  id: string;
  component: ComponentType;
  durationInFrames: number;
};
