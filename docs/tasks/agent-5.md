# Agent 5: hair for the other five, then hands

Status: READY
Round: 8

## Goal
The manager put the bob of the study into `src/hair/bob.tsx` for turns from -1 to 1, because round 7 had kept the old outline with new lines on it. Look at `match-heads` 40 and `film-thursday` 1546:
Nora is right, everybody else wears a helmet. **Same method for all**: two edges per side with a depth, strands between them. No old outlines, no flat shine band.

## Build, in this order. Save after each
1. **Make `bob.tsx` the engine**: a style is data (edges, depth, parting, stroke, colours), so that a new hairstyle is about 30 lines. The outlines of round 6 (`drawnData.ts`) came from pictures the user
   rejected: when a style is redrawn, delete its old data.
2. **Jess** (long, softly wavy, over the shoulders) and **Rosa** (grey hair combed back softly into a bun; now it is a helmet with a beak at the temple).
3. **Sam, Tyler, the boy, Leo**: short hair grows from a natural hairline with sideburns, short strokes in the direction of growth, soft edge instead of zigzag peaks. Curls for Leo.
4. **Side and back of all**, also of the bob (now still the old one; `bobShare` hides the change). People who walk are seen from the side.
5. **Hats**: the officer's hair pokes through the cap (`film-robot` 2100). Under a hat only hair below its edge is drawn.
6. **Hands**: the ones films show most: holding a phone, holding a cup, hand on a table, pointing. Fingers with different bend, thumb clear, no thick outline between fingers. Agent 1 decides where the hands are.

7. **Free yourself from `../face/geometry`**: copy the helpers you still need into `src/hair/`, so that Agent 2 can delete that old file in round 9.

Your request for a delayed `swayLate` is with Agent 2 (`src/face/Head.tsx`). Give the hair props an optional `swayLate` now; without it use `sway`.

## Acceptance
- [ ] `match-heads` 40 and `face-hair`, before and after, in `reports/agent-5/round-8/`
- [ ] `face-hair` as a sheet of 16 frames: every in-between view is a good drawing; strands do not flicker
- [ ] Heads 60 px high: a clear shape, no strands
- [ ] `npm run check` and `npm test` pass. A test that asserts the old look may be changed: say which and why
- [ ] Looked at `film-thursday` and `film-robot` as sheets **and at three full-size frames of each**: that is what the user sees
- [ ] `REPORT.md`: what a viewer would still find odd, the worst first
- [ ] `clips/` and `showreel.mp4` (AGENTS.md, section 5), with `before` from round 7
- [ ] `scripts/submit.sh` succeeds. **Submit after items 1 and 2**, then go on and submit again

## Manager review of round 7
Accepted, with one repair. The strands and the hand volume are good, but the task said to replace the old outline, not to draw on it, and your comparison with `study-face` should have shown it. Please look at both pictures
side by side before you submit.
