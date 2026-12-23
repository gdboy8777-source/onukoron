# Agent 1, round 6: a body that matches the picture (first submission: items 1 and 2, parts of 3 and 4)

## Summary
Nora's body now follows `target-nora-front.jpg` much more closely: round shoulders, slim arms, a short denim jacket with a
waistband and button of the jeans below it, no yellow band under the jacket, no striped cuffs, and a two-tone shade
(one flat colour, one darker flat colour, hard edge) instead of soft gradients. Both hands now hang beside the hips in the
front view. Not finished: boots seen from the front, hand in pocket (`pocket`), seated on the phone, hug.
`npm run check` and `npm test` pass (all 12 test files).

## What I delivered
- `src/character/Character.tsx`: slimmer arm and sleeve widths, round shoulder cap (the cap used to stick up 48 units), jacket hem
  and jacket fit, shirt cut short under a layer (no band, no cuff), open jacket shows shirt down to the waist and then the jeans
  waistband with button and fly, flat two-tone shade for trunk, sleeves, skin, legs and neck (all gradients removed), new boot
  shape (heel block, welt, toe-cap line, shaded half), far arm drawn in front of the leg in the front view (`yaw < 40`).
- `src/character/geometry.ts`: `limb(...).shade(side, frac)`: a hard-edged shade strip that follows the limb exactly.
- `src/character/proportions.ts`: arms shorter (adult 124+108, was 160+138), neck slimmer (46, was 54), hip 45 (was 46).
- `src/character/pose.ts`: shoulder joint 0.8 (was 0.86), resting arms hang slightly outward in the front view (`ax`), free foot
  closer (9 instead of 38), wider legs when seen from behind.
- `reports/agent-1/round-6/`: stills `match-*-before|after-frame0|20.jpg`, `clips/`, `showreel.json`, `showreel.mp4`.

## Landmark table (share of body height, top of hair = 0%)
Target measured on `target-nora-front.jpg` (730 px tall). "Before" is from main, "after" from this branch, measured on the render
of `match-front` frame 40 with `work/prof.py` (row widths). Heights marked (E) are estimated from the rig numbers.

| Landmark | Target | Before | After |
|---|---|---|---|
| Chin | 19 | 20 (E) | 20 (E) |
| Shoulder line | 22.7 | 21.6 (E) | 21.6 (E) |
| Waist (jeans band) | 42.6 | hidden under shirt | 43 (E) |
| Jacket hem | 47.4 | 51 (E) | 48.4 (E) |
| Crotch | 52 | 51.6 (E) | 51.6 (E) |
| Wrist | 48.8 | 55 (E) | 47 (E) |
| Knee | 70.7 | 75 (E) | 75 (E) |
| Boot top | 86.5 | 87 (E) | 87 (E) |
| Width incl. arms, row 27% | 23.4 | 27.8 | 24.2 (measured) |
| row 36% | 25.6 | 29.4 | 26.1 |
| row 45% | 27.8 | 29.8 | 25.6 |
| row 51% | 25.9 | 27.9 | 25.3 |
| row 63% | 19.0 | 24.3 | 25.4 (hands, free hand) |
| row 72% | 18.6 | 25.8 | 23.3 |
| row 81% | 19.7 | 25.3 | 22.1 |
| row 90% | 20.4 | 21.6 | 17.8 |

Result: the upper body (rows 27 to 51) is now within 3 points of the target (it was 2 to 4.5 off). **The legs are not yet within 3%**:
rows 63 to 81 are still 3.5 to 6.5 points too wide, because our legs are 8 to 10 points apart at the knee while the target legs touch.
The knee height (75% against 70.7%) was not changed.

## Findings
- Measured: in frame 20 of `match-front` our figure stands about 100 px (1920 scale) left of the target; the demo centres the target
  with `box.x = 671` while the target figure is around 690. Our torso also leans with the weight shift. Not edited (manager file).
- Measured: the old shoulder cap rose 48 rig units above the shoulder joint, the cause of the boxy corner. It is now 29.
- Estimated: arms were 20% too long (wrist at 55% instead of 49%). Shortened; hands now end beside the thigh as in the target.
- The shirt ended below the jacket (hem 30 against 16): that was the yellow band; the long-sleeve cuff under the jacket sleeve
  was the striped cuff. Both are gone for any outfit with a layer.

## How I checked it
`npx tsc --noEmit`, `npm run check` (all demos render, among them `film-robot`, `film-thursday`, `combined-*`), `npm test`
(12 of 12 ok). I looked at `match-front/back/sam` frames 0 and 20 at full size after every change and at the contact sheets of
`combined-walk` and `film-robot` (people read clearly; Nora's jacket and arms look right in the walk).

## Not done / known problems (worst first)
1. Legs are too wide apart and knees bow outward in the front view (see table). Next: bring the knees in, give the leg a visible
   knee and calf curve, narrow the pelvis so the free leg does not slant.
2. Boots are drawn as a side view squeezed to 72%; in the front view the toes should point at the viewer. Back view: feet still
   cross a little.
3. A lighter rectangle of jeans shows between the legs under the jacket hem (pelvis against far leg shade).
4. Item 3 only partly: pocket flaps are still small, collar still has sharp triangles, no folded hem, no pajama buttons.
5. Item 4: `pocket` is still a stand-in of `relaxed`. Item 5 (seated phone, `heldFar`) and item 6 not started.
6. The head and hair are Agents 2 and 5; the hands are Agent 5.
7. No gradient is left on clothes of the cast I rendered (Nora, Sam, and the police in `film-robot`). I did not look at all six
   people in four views.

## Requests to manager
None.

## Suggested next step
Legs: stations in `legSt` and `hipHalf`/foot spread in `posture()`; then boots from the front, `pocket`, and the phone pose.
