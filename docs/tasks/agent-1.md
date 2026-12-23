# Agent 1: a body that matches the picture

Status: WAITING
Round: 6

## Goal
The bodies act now. But next to the picture the user chose they look like cut paper: boxy shoulders, straight
tubes, soft airbrush shading. This round has **one aim: match the picture.** No new actions.

First look at `match-front`, `match-back`, `match-sam` and `match-porch`:
`npm run still -- match-front 0 work/f1.png` puts the target and our drawing side by side in the same pose and size,
frame 20 lays one over the other, frame 40 is ours alone. Targets: all of `docs/style/`, also `target-rosa.jpg` and
`target-side-view.jpg`. They are our own pictures: measure and trace them, as an animator does with a model sheet.

## How to work
1. Write a table of landmarks measured in the target, as a share of the body height: chin, neck width, shoulder line,
   shoulder width, armpit, waist, hem, crotch, knee, calf, ankle, wrist, foot length. Beside it: ours.
2. Change the numbers of the rig and the outlines until the overlay (frame 20) fits. Then look again.
3. Do Nora completely (front, quarter, side, back), then carry it over to the others with their own build.

## Build, in this order. Save after each
1. **Silhouette.** The shoulder slopes from the neck and is **round**; sleeves have no corner on top. Waist, hip, thigh,
   knee, calf and ankle have curves; the jeans fit. Our torso is too long and wide and the legs too short. The neck
   is slim. Feet and boots have a real shape (heel, ankle, toe). Men: broader chest, narrow hip.
2. **Two-tone shade instead of gradients.** One flat colour and one darker flat colour with a **hard edge**: under the
   jacket, inside of the sleeve, back of the far leg, folds at elbow, waist and knee. Take away the soft gradients.
   Outline: thin, dark, thicker outside than inside, tapered at the ends of folds.
3. **Clothes detail**: jacket with collar, seams, pocket flaps, folded cuff and hem; no yellow band under the jacket and no
   striped cuffs; plaid that follows the sleeve; pajama collar and buttons.
4. **Standing.** `match-back`: legs too close, knees bent inward. `match-sam`: he falls backwards. Knees nearly straight,
   weight on one leg, feet flat. In the front view a hand never disappears behind the hip. The pose `relaxed` with a hand in
   the pocket (Sam) is the new `rest`: `pocket` (a stand-in exists).
5. **Seated on the phone** like `target-rosa.jpg`: phone in one hand, a prop in the other (`held`, and `heldFar`, which is in the types but not drawn yet).
6. If time is left: hug, walking towards us.

**Not yours any more:** the drawing of the hand and of things in it is Agent 5's (`src/hands/`, used through `Hand` and `HANDS`),
the hair too. You still decide where the wrist is, how it turns and which hand pose is used.

Everything must still **move** as now: all tests stay green, no jumps, no sliding feet.
The manager changed in round 5: the phone pose (elbow down, wrist at the jaw), calm arms in `relaxed`
(nobody has a hand on the hip unless `proud`), `rest` and `heldRotates` in `shared/types.ts`, `neckAt` for the camera.

## Acceptance
- [ ] `npm run check` and `npm test` pass; you looked at `film-robot`, `film-thursday` and `combined-*`
- [ ] `match-front`, `match-back`, `match-sam`: frames 0 and 20, before and after, in `reports/agent-1/round-6/`
- [ ] The landmark table: target, before, after. Every after-value within 3% of the body height
- [ ] No gradient is left on clothes; the clothes of all six people seen in four views
- [ ] `REPORT.md`: what still differs from the target, the worst first
- [ ] `clips/` and `showreel.mp4` (AGENTS.md, section 5): begin with target / before / after of `match-front`
- [ ] `scripts/submit.sh` succeeds. **Submit after items 1 and 2**, then go on and submit again

## Manager review of round 5
Accepted. Hands, sitting, lying, laughing and the postures are a big step; the tests are excellent. After the
merge the phone was far from the ear with the elbow over the face, and everybody had a hand on the hip in every
scene; the manager fixed both. Look at your work inside a film, not only in your demo.
