# Agent 2: a face that matches the picture

Status: WAITING
Round: 6

## Goal
This is the most important task of the round: viewers look at faces. Our head is a wide block, with small features and soft
airbrush. **One aim: match the picture.** No new features. The hair is now Agent 5's work: you only make skull, ears and face.

First read **`docs/style/HEAD.md`** and look at `docs/style/model-sheet-heads.jpg` beside `model-sheet-heads-round-5.jpg`: every
target head and ours on the same grid. The demo is `match-heads` (`npm run still -- match-heads 20 work/h1.png`: the target over
our heads); also `match-face`, `match-front`, `match-sam`. All of `docs/style/` are our own pictures: measure and trace them,
as an animator does with a model sheet.

## How to work
Two rounds with a computed solid did not give appeal. You may throw it away for the drawing: **design the views by
hand** and let the computer only blend them. Draw front, quarter, side and back as closed curves with the **same number of points
in the same order**, traced on the grid, and interpolate between them for every turn. Eyes, nose and mouth get their
place, width and shape per view in the same way. Keep the exports listed in `HEAD.md`, because the hair uses them.

The hair you see in your renders is the old one and will not fit your new skull. That is expected: look at the grid, and
render once without `HairFront` and `HairBack` to judge the face.

## Build, in this order. Save after each
1. **Nora's skull and ears**, all views, on the numbers of the sheet: cheek ±108, jaw ±85, small chin; the ear in front of
   the hair as in rule 3 of the sheet; the profile with forehead, nose, lips and chin as in the side view.
2. **Nora's face**: larger eyes with a thick upper lid line, iris with a highlight, brows as tapered shapes, the short
   nose line of the target with a small shadow, lips as shapes.
3. **Hard-edged two-tone shadow** under the hair, nose and jaw. No soft gradients, no wrinkle strokes on young faces.
4. **The other five**, in this order: Sam (jaw, stubble as fine dots), Rosa (big open eyes; they look closed now), Jess, Tyler,
   Leo. Then the crowd of `makePerson`.
5. **Feelings on the new face**: fear as strong as `target-rosa.jpg`, sadness as in `target-face.jpg`. All 15.

The head must still turn, talk and blink as now: 8 of 8 mouth closures, no jumps while turning.

## Acceptance
- [ ] `npm run check` and `npm test` pass; you looked at `film-robot`, `film-thursday` and `combined-*`
- [ ] `match-heads` frames 0, 20 and 40, before and after, in `reports/agent-2/round-6/`
- [ ] The numbers of the sheet for skull, ears and features: target, before, after. Every after-value within 10 units
- [ ] `face-spin` as a sheet of 16 frames: every in-between view is a good drawing, not only the four key views
- [ ] `REPORT.md`: what still differs from the target, the worst first
- [ ] `clips/` and `showreel.mp4` (AGENTS.md, section 5): begin with target / before / after of `match-heads`
- [ ] `scripts/submit.sh` succeeds. **Submit after Nora is finished** (items 1 to 3), then go on and submit again

## Manager review of round 5
Accepted: hats, light, `makePerson`, stronger feelings, all usable in films. But the item that mattered most, the appeal of
the face, is not reached: beside the target the head still reads as a block. Your report said so honestly. Do only that this time.
