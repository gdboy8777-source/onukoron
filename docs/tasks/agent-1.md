# Agent 1: real bodies, real clothes, natural movement

Status: READY
Round: 4

## Goal
Your walk is technically right, but the user finds the side view creepy and the movement unnatural.
Now the bodies must look like people. First open `docs/style/target-side-view.jpg` and
`target-look.jpg` next to `npm run sheet -- combined-walk work/a.jpg`: that is the distance to go.

**Changed by the manager:** the head is no longer yours. `Head` in `src/face/` draws skull, ears, face
and hair; you only place it, roll it, and give `turn` (types: `HeadSlot`, `Turn`). Heads are smaller and
legs longer (`proportions.ts`, yours again from now on). Agent 2 builds new heads at the same time, so
judge heads only after the merge. `NECK_EDGES` in `head.ts` tells you where the neck meets the head.

## Build, in this order. Save after each

1. **Four real views** of neck, chest, hips, arms, legs, shoes: `front`, `quarter`, `side`, `back`.
   - Side: one narrow body with chest, back curve and seat; the neck leans forward; the near arm hangs from
     the middle of the shoulder; the far arm and leg are partly hidden and slightly darker.
   - Quarter: the far shoulder is shorter and overlaps correctly. This is the normal view for talking.
   - No squeezed front view, no capsules. Knees, calves, elbows and wrists have form.
2. **Clothes from `Outfit`** (`types.ts`, all six people in `cast.ts`): tee, long sleeve, hoodie, sweater,
   blouse; open flannel, denim jacket, cardigan; jeans, chinos, leggings, joggers, shorts; sneakers, boots,
   flats. Each has its real details: collar, cuffs, buttons, hood and strings, pockets, seams, folds at
   elbow and knee, rolled hem. Cloth hangs over the body; layers move a little later than the body.
   `figure` gives feminine and masculine bodies. The sleeve is one shape with the shoulder: no outline
   across the shirt (this was a fault in round 3).
3. **Walk like a person.** Adults now take steps of only 134 px and hurry 2.5 to 3.4 times a second.
   Aim for steps of about 0.38 of body height and 1.7 to 2.1 steps a second at normal speed; children
   quicker. Chest and hips turn against each other, arms swing from the shoulder with the elbow late,
   hands relaxed with the palm to the leg, small sway, head steady. Walks have moods: `normal`,
   `tired`, `angry`, `careful` (add an optional field to your props; the manager moves it to shared).
4. **Start, stop, turn round.** A start leans first. After a stop the feet are apart, never crossed
   (`character-actions`, frames 219-568, was wrong). Turning goes through quarter and front or back
   views with steps, never by mirroring in one frame; the stop does not snap to the front.
5. **`docs/ANIMATION.md` in every action**: anticipation, overlap (eyes, head, chest, arm, hand, cloth),
   arcs, settle, unequal arms. `talk` follows the voice with `stress`: beats on strong syllables, rest in
   pauses, at least six different gestures. Standing people shift weight and breathe.
6. **New actions**: `knock` (at a door, side or quarter view) and `reach` (door handle, giving something).
   The film of this round needs both. `sit`, phone and hugging come in round 5.

If you run out of time, 1-3 done well beat all six done badly.

## Demos, in `src/character/demos.tsx`
Keep the ids. Add `character-views` (all six `PEOPLE` in four views), `character-outfits`, and
`character-acting` (walk in, stop, turn, knock, react, talk to the voice of `test-line-en`).

## Acceptance
- [ ] `npm run check` and `npm test` pass; you looked at `combined-*` and `film-cake`
- [ ] Full-size stills of Nora, Sam and Leo in each view, next to `docs/style/`; write for each what still
      looks odd, and fix the worst
- [ ] Walk side by side, before and after; step length and steps per second **measured**
- [ ] Tests: planted foot still; feet not crossed after a stop, both directions; at most 40 px per frame
      for any part except in a fast walk
- [ ] A drawn path of hand and head for one gesture and one turn, showing arcs and overlap
- [ ] Sheets in `reports/agent-1/round-4/`; `REPORT.md`: how to use views, outfits, moods, new actions,
      and an honest list of what still looks weak
- [ ] `clips/` and `showreel.mp4` (AGENTS.md, section 5), with `before` from `../round-3/clips/`
- [ ] `scripts/submit.sh` succeeds

## Manager review of round 3
Accepted. Knees, planted feet and hands were a big step. But crossed legs were on your own sheet and not
in your report. After each sheet write down what a viewer would find odd.
