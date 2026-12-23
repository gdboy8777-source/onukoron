# Agent 2: faces that feel, on the drawn heads

Status: READY
Round: 7

Read `docs/PUPPET.md` first, and watch `reports/manager/round-6/clips/puppet-porch.mp4` (as a sheet of frames). It replaces the way of
working of the earlier rounds.

## Goal
Your folder is now `src/puppet/face/`. Your round 6 session ended before the report; the work was merged, but the user will not see that face any more,
because the drawn head is much closer to the chosen picture. Now give the drawn heads a face that lives.

## Build, in this order. Save after each
1. **`feeling.ts`**: `faceAt(...)` with 12 feelings that can be told apart without sound: neutral, worry, fear, sad, tears, anger, disgust, surprise,
   smile, laugh, suspicion, embarrassed. Each has a strength; changes take 6 to 12 frames, eyes first, then brows, then mouth. Blinks, small eye
   movements, a look at a target. Use the timing data of `src/face/`.
2. **Lips**: `visemesAt` from `src/face/lipsync.ts` drives the new mouth. Lips close fully on m, b, p; teeth and tongue only where they belong; the chin
   follows. The feeling stays visible while the person speaks. Better shapes than now: compare with `docs/style/target-face.jpg`.
3. **More faces from data**: today `Features.tsx` has fixed numbers for Nora. Make a type `FacePlan` (corners of the eyes, brows, mouth, colours, thickness of
   brows, lashes, beard shade) and fill it for Nora, then for the heads of Sam, Rosa, Jess, Tyler and Leo in `docs/style/parts/<name>-head-quarter.jpg`.
4. **Nora from the side and the front**: trace `nora-head-side.jpg` and `nora-head-front.jpg` (paint over eyes, brows and mouth in the trace file) with their own plans.
   Keep these files in your folder.
5. **Shadow and wet eyes**: a hard shadow under the hair, tears that run, a blush.

## Acceptance
- [ ] `npm run check` and `npm test` pass; `puppet-porch` and `puppet-walk` look the same or better
- [ ] Demos `face-feelings` (12 feelings, large, with names), `face-talk` (`public/audio/porch.wav`, close, with sound), `face-plans` (all heads)
- [ ] You looked at full-size frames of every demo, and list in `REPORT.md` what still looks wrong, the worst first
- [ ] `clips/` and `showreel.mp4` (AGENTS.md, section 5). For `before` use `../../manager/round-6/clips/puppet-porch.mp4`,
      `puppet-walk.mp4` there, or your own clips of round 6
- [ ] `scripts/submit.sh` succeeds. **Submit after the first two items** (sessions end after about 25 minutes), then go on

