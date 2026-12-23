# Agent 1, round 3: a believable body, and a whole performance

## Summary
The walk is now upright: the leg on the ground is almost straight (167.5 degrees, measured) at heel strike and through the stance, and bends to 111-115 degrees only in the swing. Changing action no longer makes any hand, foot or hip jump: the new action fades in from the pose that was really on screen (largest move 35 px in one frame, limit 40, measured over 1500 cases per character). `Character` takes a list of `actions` (walk, stop, talk, turn round) and `actionsX()` returns where the character stands, for a camera. Shirt and sleeves are one silhouette, hands have tapered fingers and a real thumb, talk gestures are calm and stay near the body, face wrinkles are gone from the body code, and each foot has a contact shadow.

## What I delivered
- `src/character/actions.ts` (new): the timeline of a performance, `buildTimeline`, `actionsX`, `TURN_FRAMES`.
- `src/character/gait.ts`: pelvis height from a knee limit (`pelvisHeight`, `STANCE_KNEE`), `walkUnits`, `MID_STANCE`.
- `src/character/pose.ts`: phase-driven walk, calmer talk gestures (`VARIANTS`, `TALK_REACH`), hand poses `soft` and `loose`, `swap` flag for the standing feet, shoulder joint lowered by 28 units. `poseAt` is gone; `actions.ts` replaces it.
- `src/character/Character.tsx`: `actions`, `shadow`, `fromActionStartFrame` props; one silhouette for shirt and sleeves; foot shadows; no head wrinkles.
- `src/character/hands.tsx`: new hand (tapered palm, thumb mound, four fingers of different length with three parts each, merged outlines, lines on Rosa's hand).
- `src/character/math.ts`: `ik2` chooses the bending side softly (no flip in one frame).
- `src/character/demos.tsx`: the four old demos with the same ids, plus `character-actions` and `character-zoom` (zoom on shoulders and hands).
- `src/character/walk.test.ts`, `motion.test.ts`, `idle.test.ts`.
- This folder: one contact sheet per demo (`character-*.jpg`), `clips/`, `showreel.json`, `showreel.mp4`, `PROGRESS.md`.

## Usage of `actions`
```tsx
import { Character, actionsX } from "../character";
const NORA_ACTIONS: ActionKey[] = [
  { frame: 0,   action: "walk", speed: 300, facing: "right" }, // walk in
  { frame: 170, action: "stand" },                             // stop
  { frame: 200, action: "talk" },                              // talk
  { frame: 560, action: "stand", facing: "left" },             // turn round (a different facing)
  { frame: 600, action: "walk", speed: 300, facing: "left" },  // walk out
];
const frame = useCurrentFrame();
<Character design={NORA} frame={frame} x={-160} y={GROUND_Y} actions={NORA_ACTIONS} face={face} />
const cameraX = actionsX(NORA, NORA_ACTIONS, frame, { x: -160 }); // body centre on the stage
```
Rules: a key is the frame where the previous action ends. A walk slows down and stops at the next moment the standing foot is under the hip, between a quarter and one and a quarter strides later; the next action starts after that. In `character-actions` the stop key is at frame 170, the stop is finished at frame 205.7 (36 frames, measured), so the talk key at 200 really starts at 205.7. Give the next action room. After a stop the character stays where it stopped with both feet planted, and the body centre sits half a foot-spacing (about 55 px for adults) away from the last step, so that the standing foot does not slide. A different `facing` is a turn round of 36 frames, mirrored at frame 26 in a symmetric pose; with `walk` it turns and then walks. A walk followed by a walk stops in between. Old props (`action`, `actionStartFrame`, `speed`, `fromAction`) work as before; add `fromActionStartFrame` (default 0) to say when the earlier action started, so the fade starts from the right pose.

## Findings / design
- **Walk crouch** (measured): before, knee 119-145 degrees. Now 167.5 at heel strike, in mid-stance and over the first 40% of the stance, for all three characters, speeds 220 and 560 px/s, scales 1 and 0.6 (`walk.test.ts`). Pelvis height follows from a knee limit on both legs, so it sinks only as far as the feet spread (about 2% of the body height at 330 px/s, estimated from the sheets). Swing knee 111-115 (lift 42 x foot scale).
- **Planted feet** (measured): 0.00 px movement, IK miss 0.00, after the 22-frame fade into the walk. During that fade a foot can slide a little: that is the start of the walk.
- **Jump when leaving talk** (measured before: up to 206 px in one frame, in `combined-talk`). Now the largest move of a hand, foot or hip in one frame is 34.6 px (Nora), 23.6 (Leo), 31.3 (Rosa), at 60 different switch frames for each of 20 ordered pairs of actions plus a turn round after each action (`motion.test.ts`). To get there the fades are longer: 16 frames between idle actions, 22 into a walk, 24 after a walk, 18 into a turn.
- **Soft elbows and knees** (measured by the test, estimated as the cause): the bending side of a limb used to flip in one frame when the direction passed through zero; now it goes through a straight limb.
- **Talk gestures**: no fists, no pointing; the hand stays at most 52% of the arm length sideways from the shoulder (limit 60%, measured over 3000 frames). The rest pose of `point` and `hold` is unchanged and still available as an action.
- **Shoulders**: seen on `character-zoom` (zoom 2, frames 30, 100, 160: arm down, forward holding a mug, raised pointing). Outlines of torso and both sleeves are drawn first as one wide stroke, the fills after, so no line remains between sleeve and body; the cuff keeps its own end line. A soft shadow on the body next to the near sleeve keeps the arm readable.
- **Hands**: seen on the same stills. Fingers 38-54 units long, tapered, three bending parts, the thumb has a mound and two bones; Leo's hand is 80% of the adult size; Rosa has a few lines on the back of the hand.
- **Small things**: face wrinkles removed from the head code (the face draws them; Rosa had them twice). Neck lines stay. Contact shadow under each foot, fades and shrinks while the foot is up (check `character-walk` at 0.4x).
- **Combined** (`combined-talk` sheet looked at): Nora stands upright, gestures stay near her body, no hand near Leo's face, and the hand does not jump when she stops talking at frame 432.

## How I checked it
- `npm run check`: types pass and all 20 demos render, `combined-*` too.
- `npx tsx src/character/walk.test.ts`: 12 PASS lines (see numbers above). `npx tsx src/character/motion.test.ts`: 3 PASS lines. `npx tsx src/character/idle.test.ts`: 3 PASS lines.
- Sheets looked at: `character-walk`, `character-actions`, `character-gestures`, `combined-talk`, `character-zoom` stills. Found and fixed from them: puffy shoulder pads (torso shoulders widened, sleeve smaller), fingers like claws (curve towards the thumb, longer fingers), a scarecrow pose with both hands (smaller reach, more bent elbow), Rosa's stoop mirrored in the turn (jump of 40 px, now straightens in the middle of the turn).
- Showreel: rendered, 45.5 s, 2.2 MB; I looked at frames of it.

## Not done / known problems
- Turning round does not turn the body: the character stands symmetric, the head and shoulders turn a little and the picture is mirrored in the middle. It reads as a quick pivot, not a real rotation.
- The body centre moves about 55 px when a walk stops, so that the standing foot does not slide. Slow motion shows it.
- Walking from the side still squeezes the torso (side view); the far leg has no outline against the near leg.
- Fingers have no small folds, the thumb nail is only a highlight, the far hand is a darker copy.
- A walk cannot change speed or direction without a stop; the camera function follows the body centre only.
- Talk gestures still follow a seeded schedule, not the speech (same as round 2).
- The stage at zoom 2 shows the hand outlines at 2 stage px, so they look thin next to the thicker neighbours.

## Requests to manager
- None. Note `combined-walk` still uses `action="walk"` without `actions`; it works unchanged.

## Suggested next step
Drive the gesture schedule from the lip-sync cues, and add a real turn (a back view) and sitting.
