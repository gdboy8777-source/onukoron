# Progress: agent 2, round 2

State: IN PROGRESS

The next session knows only what is written here. Update this file before every save.

## Next step
All steps done; only `bash scripts/submit.sh 2 ...` is left (or finished). Old note: Steps 1-7 done (clips rendered, sheets saved, closures compared). Now: 9 run `npm run reel -- reports/agent-2/round-2` (showreel.json is written), 8 REPORT.md, then 10 submit.

## Steps
- [x] 1. Pure logic: mouth shapes + morph, 8 expressions with blend, lip-sync weights (closures kept), blink/gaze/listen state
- [x] 2. `Face.tsx` + `index.ts` (drawing: brows, eyes, lids, nose, mouth, cheeks, creases, wrinkles)
- [x] 3. `demos.tsx`: face-expressions, face-talk, face-listen, face-turn
- [x] 4. `npm run check` passes; look at contact sheets and tune by eye
- [x] 5. `lipsync.test.ts` (closures, never changes fully in one frame, outline at turn +-1, expression kept while speaking)
- [x] 6. Render face-talk with sound; compare frames around 3 closures
- [x] 7. Contact sheet per demo -> `reports/agent-2/round-2/<demo>.jpg`
- [x] 8. REPORT.md (usage example, honest weak list)
- [x] 9. clips/, showreel.json, showreel.mp4
- [x] 10. `scripts/submit.sh`

## Where things are
src/face/: color.ts, mouth.ts (shapes+paths), expressions.ts (8 expressions, blend), lipsync.ts (cue->weights, closures), state.ts (blink/gaze/listen), Face.tsx, demos.tsx (5 demos incl. face-expressions-plain), lipsync.test.ts (`npx tsx src/face/lipsync.test.ts`), outline.test.tsx (`npx tsx src/face/outline.test.tsx`). All finished first version; expressions grid looked at and tuned once.

## Problems and errors
(none yet)

## Decisions
- Work in the cloned repo at /tmp/onukoron (the sandbox's Next.js project is unrelated).
- Face is a pure function of props; all motion comes from `frame`, `seed`, `cues` (no Math.random).
- Closures: every Rhubarb "A" cue forces the mouth fully closed for at least one whole frame; ramps are 2 frames, so the mouth never jumps in one frame.
- LEAD_FRAMES = 0: Rhubarb A cues are already 1-3 frames earlier than the generator's m/b/p times; an extra lead made closures 2-3 frames early.
- Image viewer only reads inside /app, so copy renders to /app/.view/ to look at them (delete at end).
