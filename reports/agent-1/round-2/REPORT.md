# Agent 1, round 2: the character rig

## Summary
`Character` in `src/character/` is one rig that draws Nora, Leo and Rosa; only the design data and a table of body measurements (`proportions.ts`) differ. It breathes, shifts weight, gestures, points, holds an item and walks in side view with two-bone IK, so planted feet stay still on the stage. Hair follows the head 3 frames later. Four demos render: `character-cast`, `character-idle`, `character-gestures`, `character-walk`. Contact sheets, clips and a Bengali showreel are in this folder.

## What I delivered
- `src/character/Character.tsx`: the component (implements `CharacterProps`, plus optional `fromAction`).
- `src/character/pose.ts`: actions as parameter sets, blending, and the solver (IK for legs and arms).
- `src/character/gait.ts`: the walk cycle (heel strike, flat foot, toe-off, swing).
- `src/character/hands.tsx`: parametric hand: four finger curls, thumb, fan. Poses `relaxed`, `open`, `point`, `grip` (exported as `HANDS`).
- `src/character/hair.tsx`: `curlyShort`, `bob`, `bun`, back and front layers.
- `src/character/proportions.ts`, `math.ts`, `shapes.ts`: measurements, vector and IK helpers, capsule path.
- `src/character/demos.tsx`: the four demos. `walk.test.ts` and `idle.test.ts`: tests (`npx tsx <file>`).
- `character-*.jpg`: one contact sheet per demo. `clips/`, `showreel.json`, `showreel.mp4`.

## Usage
```tsx
import { Character } from "../character";
const frame = useCurrentFrame();
<Character
  design={NORA} frame={frame} x={600} y={GROUND_Y} facing="left"
  action="walk" actionStartFrame={30} speed={330}      // stage px per second
  face={({ design }) => <PlaceholderFace design={design} />}
  held={<Mug />} />                                     // drawn in stage px, origin = grip point
```
- Walking: `x` is the start position. The body travels `walkDistance(frame - actionStartFrame, speed)` px in the facing direction (exported from `gait.ts`); after the walk, pass the new `x` yourself.
- `fromAction="point"` makes a new action blend from that action instead of from standing (not "walk").
- `turn` is as the viewer sees it. While walking and without `turn`, the head turns 0.75 towards the walking direction. The face is drawn un-mirrored when `facing="left"`.

## Design (all by eye unless marked)
- The rig is 860 units tall and scaled to `BODY_HEIGHT[age] * scale`. Child: larger head, shorter legs; elder: a 5 degree stoop. Outline is 2 stage px, a darker tone of the fill.
- Layer order: back hair, neck, legs (one outline for the whole lower body, so hips have no seams), far arm, torso, ears and head, wrinkles, face, front hair, near arm, held item. Fingers are drawn in front of the held item so the grip reads.
- Blend: 10 frames, smoothstep, when an action starts.
- Idle: breath (period 210 frames), weight shift (330 and 137 frames), head drift; phases seeded from the design id so characters do not move together.
- Walk (measured values from round 1): stride 22.5 frames at fast speeds (**measured**). At slow speeds the cadence slows (up to 70 frames) so the stride keeps a comfortable length (our choice). The pelvis dips 4% of the leg length at each heel strike and is highest 1/4 of a step later (the highest point timing matches the reference, **measured**). The 84/39 px bob was not used; the dip size is chosen by eye. Arm swing 20-32 degrees is by eye.

## How I checked it
- `npm run check`: types pass, all demos render (cast, idle, gestures, walk plus the starters of the other agents).
- `npx tsx src/character/walk.test.ts`: Nora and Leo, speeds 220 and 560 px/s, scales 1 and 0.6. Result: planted heel and ball move 0.00 px (limit 2), the IK reaches every target (miss 0.00), the sole stays on the floor line. **Caveat:** the test uses the same gait formulas as the renderer, so it proves the maths and the IK reach, not how it looks. Leo at 560 px/s and scale 0.6 runs a stride of 13 frames (shorter than the 22.5 measured), because a longer stride would not reach.
- `npx tsx src/character/idle.test.ts`: over 1200 frames, the smallest movement between two frames 15 apart is 0.8 to 1.0 px (average about 3 px) for all three characters.
- I looked at `npm run sheet` images of all four demos and at full-size stills (frames 30, 90 and 150). I found and fixed: elbows bending the wrong way when the hand was raised, hands in a fist at rest, too dark far sleeves, bowed legs at rest, Rosa's arm crossing Leo.

## Not done / known problems
- Placeholder face only; turn sliding is up to the real face (agent 2).
- Walking turns the body from front to side in 10 frames by squeezing the torso; it looks like a quick turn, not a rotation. The shoes are plain shapes.
- The far leg is only a darker colour, with no outline between the legs, so crossing legs read less clearly.
- Hands: no hand wrinkles on Rosa; the thumb switches side mid-turn when blending to a walk.
- A `walk` cannot be a `fromAction`; walking to standing needs a cut or a `stand` blend by the caller.
- Talk gestures are chosen by a seeded schedule (190 frame cycle), so they do not follow the speech yet.
- Hair lag is rotation only; hair does not swing sideways when the body travels.

## Requests to manager
- None. (`BODY_HEIGHT` for elder is 800, so Rosa looks small beside Nora; I kept it.)

## Suggested next step
Put the real face from agent 2 on the rig and check the head turn in the walk; then drive gestures from the lip-sync cues.
