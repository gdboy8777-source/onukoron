# Agent 5: hair and hands that match the picture

Status: WAITING
Round: 6

## Goal
You are new in this project. Your folders are `src/hair/` (hair and hats) and `src/hands/` (hands and things held in them); Agents 2
and 1 made them until now. Next to the picture the user chose, our hair is a cap with stripes: wide on top, narrow at the
ends. The target is the other way round, in a few big soft shapes. **One aim: match the picture.**

First read **`docs/style/HEAD.md`** and look at `docs/style/model-sheet-heads.jpg` beside `model-sheet-heads-round-5.jpg`: every
target head and ours on the same grid. The demo is `match-heads` (`npm run still -- match-heads 20 work/h1.png`: the target
over our heads); also `match-face`, `match-back`, `match-sam`. All of `docs/style/` are our own pictures: measure and
trace them, as an animator does with a model sheet.

## How to work
Do not improve the old computed locks; **draw new hair by hand**. For each style draw front, quarter, side and back as closed curves
on the grid, with the **same number of points in the same order**, and blend between them for every turn (0 to 4 and 0 to
-4). The hair uses head space and its own curves, not the skull: Agent 2 changes the skull in the same round. Keep the names
and props of `HairBack`, `HairFront` (`design`, `ow`, `turn`, `sway`) and `Hat`; `Head.tsx` calls them.

The face you see in your renders is the old, too wide one and will stick out. That is expected: judge the hair on the grid.

## Build, in this order. Save after each
1. **Nora's bob**: 6 to 9 **big** clumps with one outline, side parting, volume above the skull, fullest at y 110, ends
   that curl inwards. One darker flat shape for shadow and one light shape for shine, hard edges. No parallel lines, no
   stripes, no net. The front lock falls over the temple. All views, also from behind.
2. **Movement**: tips follow the head 2 to 4 frames later (`sway`); no jumps while turning.
3. **Sam** (short, textured tufts, natural hairline and sideburn, never a bowl or cap) and **Rosa** (loose bun on top, wide strands,
   two loose curls).
4. **Hands** like `target-nora-front.jpg` and `target-rosa.jpg`: relaxed hand with the fingers together and slightly bent,
   the wrist narrower than the hand, a clear thumb, two flat tones, thin lines between the fingers. Then holding: phone, a
   thing gripped like the slipper, a mug, a real **pinch**. Keep `Hand`, `HANDS`, `GRIP` and the origin at the wrist.
5. **Jess, Tyler, Leo**, then ponytail, bald and the crowd (`face-crowd`), and **hats** that sit on the head with the right size.

## Acceptance
- [ ] `npm run check` and `npm test` pass; you looked at `film-robot`, `film-thursday` and `combined-*`
- [ ] `match-heads` frames 0, 20 and 40, before and after, in `reports/agent-5/round-6/`
- [ ] The hair numbers of the sheet: target, before, after. Every after-value within 10 units
- [ ] `face-hair` as a sheet of 16 frames: every in-between view is a good drawing, not only the four key views
- [ ] All heads 60 px high: the hair is still a clear shape
- [ ] `character-hands` before and after, and hands seen in a film shot
- [ ] `REPORT.md`: what still differs from the target, the worst first
- [ ] `clips/` and `showreel.mp4` (AGENTS.md, section 5): begin with target / before / after of `match-heads`. For `before` use
      `../../agent-2/round-5/clips/face-hair.mp4` and `../../agent-1/round-5/clips/character-hands.mp4`
- [ ] `scripts/submit.sh` succeeds. **Submit after items 1 and 2**, then go on and submit again

## Manager review of round 5
These parts were made by Agents 1 and 2. The hands no longer look like claws, with 12 poses from every side: keep that.
The hair has a parting and locks now, but beside the target it still reads as a striped cap.
