# Agent 2: real heads from every side, half-realistic faces

Status: READY
Round: 4

## Goal
The user says: all noses look crooked since round 3, and the side view is a front view and "very creepy".
Both are true. **You now own the whole head**: `src/face/Head.tsx` (skull, ears, face, hair; `hair.tsx`
came from Agent 1). Rebuild it as half-realistic heads that turn like real ones. First open
`docs/style/target-face.jpg`, `target-look.jpg` and `target-side-view.jpg` next to
`npm run sheet -- face-turn work/a.jpg` and `film-cake`.

## Build, in this order. Save after each

1. **Nose, now.** `Nose` in `Face.tsx` draws two bridge lines from y = -36, and bridge, wings and nostrils
   shift by different amounts, so the long line leans. Draw it as one form: straight bridge shown by
   soft shade, a clear tip, wings and nostrils that belong together. Front: hardly any line. Quarter: one
   short line on the far side. Every nose stands straight on the face's centre line in every view.
2. **Head shapes.** `HEAD_PATH` is a ball. Draw an original outline per view with forehead, cheekbone, jaw and
   chin, changed by `skull` in the design, by age and by `figure`. Adults have longer faces and eyes at
   half height; children rounder. Keep head space and `NECK_EDGES`, `SIDE_HEAD` (`head.ts`); you may
   put your own outlines in `src/face/`.
3. **Real views.** `Turn`: 0 front, 1 quarter, 2 side, 4 back, negative to the left.
   - **Side**: a true profile. One eye (a wedge, iris narrow), one brow, one ear behind the middle, nose,
     lips and chin on the outline, a full back of the head.
   - **Quarter**: far cheek and eye socket shape the outline, far eye narrower, far ear gone.
   - **Back**: hair, nape, ears. No face.
   - Between views blend for 0 to 1; between 1 and 2 use good in-betweens, or swap the drawing inside a
     fast turn with a blink. No frame may look broken.
4. **Hair in every view**, for bob, curly, bun, `short` (Sam), `long` (Jess), `messy` (Tyler): a mass with
   a hairline, a few big locks and a shine, no helmet. `layer: "back"` is what falls behind the neck. Hair is
   late by a few frames (`hairAngle`) and long hair swings.
5. **Half-realistic finish.** Eyes a little smaller, with lids, lashes, soft white and a shadow from the upper
   lid; brows with form; lips with an upper and a lower plane; one soft shadow side for cheek, nose, neck side.
   `beard` works as stubble (0.35) and full; `glasses` turn with the head. Rosa's eyes stay visible
   when she smiles.
6. **Feelings in all views.** Lip sync in profile too: the mouth opens on the outline. Loud vowels must not look
   like yawns (`film-cake`, 589, 720, 762). Build `sad`, `cry` (wet eyes, tear, trembling lip), `fear`,
   `suspicious`, `disgust`, `laugh` (moves), `think`; stand-ins are in `expressions.ts`. Changes follow
   `docs/ANIMATION.md`: a small anticipation or blink, then mouth, brows and lids at different moments,
   then a micro-movement while holding. Left and right are never equal.

If you run out of time, 1-4 done well beat all six done badly.

## Demos, in `src/face/demos.tsx`
Keep the ids; draw with `Head`, not with the placeholder. Add `face-views` (six `PEOPLE`, five directions),
`face-spin` (one head turning slowly from left profile to right profile while talking) and `face-feelings`.

## Acceptance
- [ ] `npm run check` and `npm test` pass; you looked at `combined-*` and `film-cake`
- [ ] Turn sheet for all six people at large size: -2, -1, -0.5, 0, 0.5, 1, 2 and 4. No crooked nose, no front eye
      on a side head, no feature outside the outline (test adapted from `HEAD_PATH` to your outlines)
- [ ] `face-spin`: every frame from 1 to 2 looked at; write which is the worst
- [ ] 8 of 8 closures on the test line in front, quarter and side; average mouth opening above 28 px in front
- [ ] Each feeling can be named without a caption, front and quarter; write what makes it readable
- [ ] Full-size stills of Nora, Sam and Leo next to `docs/style/`; write what still looks odd, fix the worst
- [ ] Sheets in `reports/agent-2/round-4/`; `REPORT.md` with how to use `Head`, and an honest list of
      what still looks weak
- [ ] `clips/` and `showreel.mp4` (AGENTS.md, section 5), with `before` from `../round-3/clips/`
- [ ] `scripts/submit.sh` succeeds

## Manager review of round 3
Accepted: three different people, clear speech, an exact list of weak points. The new nose lines were a step
back in turned heads; you and I both saw them and should have stopped there.
