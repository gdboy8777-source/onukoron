import type { ComponentType, ReactNode } from "react";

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
  hairStyle: "curlyShort" | "bob" | "bun" | "short" | "ponytail";
  iris: string;
  lip: string;
  top: string;
  topShade: string;
  topPattern: "plain" | "stripes" | "dots";
  bottom: string;
  shoes: string;
  /** 0 = none, 1 = strong. All face wrinkles are drawn by the face, never by the character. */
  wrinkles: number;
  /** What makes this face different from the others. 1 = the standard size. */
  features?: { eyes: number; iris: number; brows: number; lashes: number; nose: number; lips: number };
  /** Drawn by the face. `beard`: 0 = none, 1 = full, in the hair colour. `glasses`: frame colour. */
  beard?: number;
  glasses?: string;
};

export type Expression =
  | "neutral" | "surprise" | "smile" | "delight"
  | "worry" | "anger" | "shout" | "sideEye"
  | "sad" | "laugh" | "think" | "sleepy";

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
  /** -1 = fully left, 0 = front, 1 = fully right (as the viewer sees it). */
  turn?: number;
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

export type Action = "stand" | "talk" | "point" | "hold" | "walk" | "sit";

/**
 * From `frame` on, do `action`. `speed` is for walking; `facing` turns the character.
 * `seat` is for sitting: height of the seat above the floor in stage px (default: a chair that fits).
 */
export type ActionKey = { frame: number; action: Action; speed?: number; facing?: "left" | "right"; seat?: number };

/** Returns SVG elements (a <g>), not an <svg>. */
export type CharacterProps = {
  design: CharacterDesign;
  frame: number;
  /** Stage position of the point between the feet. While walking this is the start position. */
  x: number;
  y: number;
  scale?: number;
  facing?: "left" | "right";
  turn?: number;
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
  /** Soft contact shadow on the floor under each foot. Default true. */
  shadow?: boolean;
  /** The character places this inside its head, between the head shape and the front hair. */
  face?: (head: { frame: number; turn: number; design: CharacterDesign }) => ReactNode;
};

export type Mood = "day" | "dusk" | "night" | "memory";

/** x and y are the stage point shown at the centre of the frame. */
export type CameraView = { x: number; y: number; zoom: number };

/** Hard cut between shots; inside a shot the camera moves from `from` to `to`. */
export type Shot = { durationInFrames: number; from: CameraView; to?: CameraView };

export type SetName = "livingRoom" | "kitchen" | "street" | "bedroom";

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
