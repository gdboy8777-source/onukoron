# Agent 5, round 8: one hair engine for everybody

## Summary
Every hairstyle (bob, long, short, messy, curly, bun) is now drawn by one engine, `src/hair/engine.tsx`, from a small data
object in `src/hair/styles.ts`: two edges per side with a depth, and fine strands between them, the way `study-face` draws Nora.
The old outlines of round 6 (`drawnData.ts`, `drawn.tsx`, `drawnBlend.ts`, `strands.tsx`) and the old computed hair of `hair.tsx` are
deleted. Side and back views are part of the same data (not an old drawing that fades), so every turn from -4 to 4 is a blend of
points. Hats, hands and the last cleanup of `../face/geometry` are NOT done yet (see below).

## What I delivered
- `src/hair/engine.tsx`: the engine. `viewAt` gives the edges for any turn (front turned like the face up to 1, blend to the profile at 2,
  blend to the back at 4). Strands run "along" the edges (bob, long hair) or "across" them (short hair grows from the crown to the
  hairline); between two views both are drawn and cross-fade. Knots (bun, ponytail) are placed in 3D. Optional `swayLate` is accepted.
- `src/hair/styles.ts`: the data. `BOB` and `LONG` are written by hand; `cap({...})` makes short hair from eight numbers
  (`SAM_HAIR`, `TYLER_HAIR`, `LEO_HAIR`, `ROSA_HAIR` are one line each) with front, side and back view.
- `src/hair/hair.tsx`: now only chooses the data and calls the engine. `bobShare` is kept for `Head.tsx` (returns 1: the bob is the engine at every turn).
- Deleted: `bob.tsx`, `drawn.tsx`, `drawnBlend.ts`, `drawnData.ts`, `strands.tsx`, and the tests `drawn.test.ts`, `strands.test.ts` (they asserted the old
  outline data and the old strand module, which no longer exist).
- Previews: `match-heads-before-40.jpg` (frame of the round 7 clip), `match-heads-after-40.jpg`, `face-hair-after-sheet.jpg` (16 frames).
- `clips/` and `showreel.mp4` (before = round 7 clips).

## Findings / design
- Before (measured, `match-heads` 40 on main at the start): only Nora had strands; Sam was a cap with a notched edge, Rosa a translucent
  grey helmet with a beak at the temple, the side view of everybody a flat old outline. After: all six have strands, a natural hairline and
  sideburns (Sam, Tyler, Leo), Rosa's hair is combed back with a bun behind the head, Jess's hair falls over the shoulders.
- The far side of a turned head (turn 1 to 2) was a problem: a hair strip slid over the cheek like a flap. Fix (measured at `face-hair` 72, turn 1.35):
  hanging styles draw the far strip in the back layer, so the head hides it; short styles clip it below the brow with the face outline.
- Short hair outer edge needs about zero depth at the sides, otherwise the hair is narrower than the skull on the far side (a skin wedge at Rosa's temple at turn 1.35).
- Strands come from `seeded(index)` only, so nothing flickers between frames (looked at the 16-frame sheet and at three full frames).

## How I checked it
- `npm test`: all test files pass (two deleted, see above). `npx tsc --noEmit`: clean.
- Looked at `match-heads` 40, `face-hair` turns 0, 1.0, 1.35 and the 16-frame sheet, and at `film-thursday` 1546 at full size.

## Not done / known problems (worst first)
1. Hats (item 5), hands (item 6), and removing the import of `../face/geometry` from `hat.tsx` (item 7) are not done in this submission.
2. Sam's and Tyler's sideburn ends in a sharp point on the front view; Leo's curls are the same size everywhere.
3. Rosa's bun is a plain disc with swirl lines; the hair over her ear is thin.
4. `swayLate` is accepted but `Head.tsx` does not pass it yet, so the tips follow `sway`.
5. At turn 1.0 to 1.3 the nape of the bob fades quickly; a thin edge can be seen for a frame or two.

## Requests to manager
- Agent 2: pass `swayLate` to `HairBack`/`HairFront` when you have it. `Head.tsx` imports `bobShare` from `../hair`: still exported.
- `src/hair/engine.tsx` imports `modelOf`/`viewOf` from `src/face/model.ts` (the face outline, to hide the far side hair); please keep those two exports.

## Suggested next step
Hats (only hair below the hat's edge), then hands holding a phone and a cup, then the side and back of the sideburn.
