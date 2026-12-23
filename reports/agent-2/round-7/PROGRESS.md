# Progress: agent 2, round 7

State: IN PROGRESS

The next session knows only what is written here. Update this file before every save.

## Next step
Item 1: write `src/face/model.ts` (shape data per person, colours) and `src/face/portrait.tsx` (the study face as the new
Face/Head renderer). Keep the old `geometry.ts` exports (the hair uses them).

## Steps
- [ ] 1. Nora, turn -1..1: new face in `Head` / `Face` (study look, 15 expressions, gaze, blink, lip sync, tears, `light`), ear, clean hairline
- [ ] 2. Side view (2) and back (4) from the depths in HEAD.md, blend 1 -> 2; sheet of 12 frames. SUBMIT after this
- [ ] 3. Sam, Rosa, Jess, Tyler, Leo with own shapes and eyes; `makePerson`
- [ ] 4. Feelings stronger and finer, asymmetric; 15 on Nora and Sam as a sheet
- [ ] 5. Small life: eye micro movement, swallow, breath before speaking
- [ ] Clips, showreel.json, showreel.mp4, REPORT.md, before/after images

## Where things are
- Work dir used by session 1: a clone in /tmp (lost with the session). Only GitHub survives.
- `src/check/study.tsx` is the model (manager's, do not edit).

## Problems and errors
(none yet)

## Decisions
- Keep `faceStateAt` (state.ts) and all expression/mouth numbers: the new renderer maps them to the study's drawing, so lip sync tests stay valid.
- Keep `geometry.ts` unchanged because `src/hair` imports it until agent 5's new hair is merged.
