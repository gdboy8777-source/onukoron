/** The drawn puppet: what the five areas agree on. Only the manager edits this file. */
export type P = { x: number; y: number };
/** A drawn part: closed lines of cubic curves, made by scripts/trace.py (first line = shape, others = holes). */
export type Piece = { f: string; p: number[][] };
export type Drawing = { size: number[]; layers: Record<string, Piece[]> };

/** Arm, in degrees: 0 = hanging straight down, + = to the right on screen (forward). Every part has its own absolute angle. */
export type Arm = { upper: number; fore: number; hand: number };
/** Foot, relative to its place in the drawing. */
export type Foot = { x: number; lift: number; turn: number };
/** All 0 to 1, except `look` (-1 to 1). */
export type FaceState = {
  blink: number; look: P; worry: number; anger: number; wide: number;
  open: number; round: number; smile: number;
};
/** Everything that moves in one frame. */
export type Pose = {
  lean: number; drop: number; shift: number; breath: number; nod: number; hair: number;
  near: Arm; far: Arm; nearFoot: Foot; farFoot: Foot; face: FaceState;
};
/** Light of the scene, as factors for red, green, blue: `cool` on the left side of a person, `warm` on the right. */
export type Tint = { cool: [number, number, number]; warm: [number, number, number] };

/** One person seen from one side. Coordinates are pixels of the body drawing, except where it says head. */
export type Person = {
  id: string;
  body: Drawing; // layers farArm, farLeg, nearLeg, torso, nearArm
  head: Drawing; // layers neck, head (without eyes, brows and mouth)
  /** Head drawing to body drawing: x = at.x + k * headX. */
  headAt: P & { k: number };
  hip: P; neck: P; sole: number;
  /** shoulder, elbow, wrist; `sewn` = a point of the chest that the sleeve is sewn to. */
  nearArm: P[]; farArm: P[]; sewnNear: P; sewnFar: P;
  /** hip, knee, ankle */
  nearLeg: P[]; farLeg: P[];
  colors: { ink: string; skin: string; shade: string; brow: string; lipTop: string; lipLow: string; iris: string };
};
