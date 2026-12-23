# Progress: agent 2, round 2

State: IN PROGRESS

The next session knows only what is written here. Update this file before every save.

## Next step
Step 1: write the pure logic (`src/face/mouth.ts`, `expressions.ts`, `lipsync.ts`, `state.ts`).

## Steps
- [ ] 1. Pure logic: mouth shapes + morph, 8 expressions with blend, lip-sync weights (closures kept), blink/gaze/listen state
- [ ] 2. `Face.tsx` + `index.ts` (drawing: brows, eyes, lids, nose, mouth, cheeks, creases, wrinkles)
- [ ] 3. `demos.tsx`: face-expressions, face-talk, face-listen, face-turn
- [ ] 4. `npm run check` passes; look at contact sheets and tune by eye
- [ ] 5. `lipsync.test.ts` (closures, never changes fully in one frame, outline at turn +-1, expression kept while speaking)
- [ ] 6. Render face-talk with sound; compare frames around 3 closures
- [ ] 7. Contact sheet per demo -> `reports/agent-2/round-2/<demo>.jpg`
- [ ] 8. REPORT.md (usage example, honest weak list)
- [ ] 9. clips/, showreel.json, showreel.mp4
- [ ] 10. `scripts/submit.sh`

## Where things are
(nothing yet)

## Problems and errors
(none yet)

## Decisions
- Work in the cloned repo at /tmp/onukoron (the sandbox's Next.js project is unrelated).
- Face is a pure function of props; all motion comes from `frame`, `seed`, `cues` (no Math.random).
- Closures: every Rhubarb "A" cue forces the mouth fully closed for at least one whole frame; ramps are 2 frames, so the mouth never jumps in one frame.
