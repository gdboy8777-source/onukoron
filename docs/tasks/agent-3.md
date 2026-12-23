# Agent 3: build the stage, camera, light and captions

Status: READY
Round: 2

## Goal
Build reusable scenes in `src/scene/`: sets with depth, camera shots, moods, captions and
transitions. Read `docs/SPEC.md`, your round 1 report **with its corrections**, and
`StageProps` and `Shot` in `src/shared/types.ts`.

## Build
1. `Stage.tsx`, exported from `src/scene/index.ts`, implementing `StageProps`.
   - Order: far background, back wall, furniture, `children`, foreground, light, mood.
   - Layers move at slightly different speeds when the camera moves.
   - Characters stand on `GROUND_Y` and stay in place relative to the floor.
2. Three original sets: `livingRoom`, `kitchen`, `street`. Each needs enough detail to stay
   attractive at zoom 2, and different framings that work.
3. Camera from `shots`: hard cuts between shots, eased moves inside a shot. It must never show
   the area outside the set. Reject shots shorter than 12 frames with a clear error.
4. Moods `day`, `dusk`, `night`, `memory`. Night has light sources: a lamp glow, window light.
5. `Caption.tsx`: chapter title over everything, in 8 frames, out 12.
6. `Transition.tsx`: `dissolve` and slanted `wipe` between any two scenes.

Build in this order, saving after each: one set, camera, moods, captions and transitions,
other sets.

## Demos, in `src/scene/demos.tsx` (replace the starter)
`scene-sets`, `scene-camera` (a push-in plus two punch-in cuts), `scene-moods` (all four on one
set), `scene-transitions` (caption, dissolve, wipe). Use `PlaceholderCharacter`.

## Acceptance
- [ ] `npm run check` passes, and all four demos render
- [ ] No empty edge is visible at any camera position used, checked on contact sheets
- [ ] A character's feet stay on the same floor point during a camera move
- [ ] Average brightness of night and saturation of memory, measured on rendered frames, are
      close to `docs/SPEC.md`; put the numbers in the report
- [ ] A 5-frame shot gives an error (`src/scene/shots.test.ts`, run with `npx tsx`)
- [ ] One contact sheet per demo saved as `reports/agent-3/round-2/<demo>.jpg`
- [ ] `REPORT.md` has a short usage example and an honest list of what still looks weak
- [ ] `clips/` and `showreel.mp4` made for the user (AGENTS.md, section 5). If your session is
      running out, submit without it and say so; the manager will make it
- [ ] `scripts/submit.sh` succeeds

## Manager review
None yet for round 2. Round 1 accepted with corrections: the first minute of `scenes.json` was in
the wrong order (you read two contact sheets in reverse), and a wipe and a few memory times were
missed. The manager fixed the files. Before reporting a correction to someone else's times, check
it on an extracted frame.
