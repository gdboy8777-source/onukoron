# Agent 1: make the body believable

Status: READY
Round: 3

## Goal
The faces and rooms now look better than the bodies. Fix what the manager saw when all parts were
put together, and let a character play a whole performance. Look at the problems first:
`npm run sheet -- combined-talk work/a.jpg`, also `combined-sets` and `combined-walk`.
Then read your round 2 report and the new `actions`, `shadow` and `wrinkles` notes in
`src/shared/types.ts`.

## Fix, in this order
1. **Walk.** The knee of the leg on the ground is never straighter than 145 degrees (measured;
   119-145 for all three characters), so everyone walks crouched. Reach at least 165 at heel
   strike and in the middle of the stance; bend to 110-130 only in the swing. Keep planted feet
   still. Raise the hips, then tune the arms and the bob by eye.
2. **No jumps.** Leaving `talk` moves the hand up to 206 px in one frame (measured): `poseAt`
   evaluates the previous action at `t + 1000`, which is a different gesture. The blend must
   start from the pose that was really on screen in the frame before.
3. **`actions`.** A list of actions, including walk, stop, talk and turning round. After a walk the
   character stays where it stopped, with both feet planted. Export a function that returns the
   x position at a frame, so a camera can follow. The old props must keep working.
4. **Shoulders.** Sleeves are separate sausages on top of the shirt. Make one continuous
   silhouette from neck to sleeve, without an outline between sleeve and body, also with the arm raised.
5. **Hands.** They look like blocks. Tapered fingers of different lengths, a real thumb, a relaxed
   hand seen from the side; smaller for Leo, a few lines for Rosa.
6. **Talk gestures.** No fists and no pointing at people as a default. Hands stay near the
   character's own body (up to 60% of the arm's reach), so they do not hit a neighbour's face.
7. **Small things.** Remove your face wrinkles; the face draws them, and Rosa has them twice now.
   Neck lines are yours. Add the contact `shadow` under each foot; it fades while the foot is up.

Not now: sitting, running, new characters.

## Demos, in `src/character/demos.tsx`
Keep the four demos and their ids, so the user can compare rounds. Add `character-actions`:
walk in, stop, talk, turn round, walk out, in one take.

## Acceptance
- [ ] `npm run check` passes, and all demos render, `combined-*` too
- [ ] `walk.test.ts` also checks the knee: at least 165 degrees at heel strike and mid-stance,
      for three characters at two speeds; planted feet still move less than 2 px
- [ ] `motion.test.ts`: for every pair of actions, changed at 50 or more different frames, no hand,
      foot or hip moves more than 40 px in one frame
- [ ] Shoulder and hand checked on stills at zoom 2, with the arm down, forward and raised
- [ ] One contact sheet per demo in `reports/agent-1/round-3/`; `REPORT.md` with a usage example of
      `actions` and an honest list of what still looks weak
- [ ] `clips/` and `showreel.mp4` (AGENTS.md, section 5), with `before` from `../round-2/clips/` for
      the walk and the gestures
- [ ] `scripts/submit.sh` succeeds

## Manager review
Round 2 accepted. One rig for three characters, planted feet, idle motion and hair are good. Your
walk test proved that the feet stay still but not that the walk looks right; the crouch was
visible on your own contact sheet. Judge every sheet as a viewer, not only by numbers.
