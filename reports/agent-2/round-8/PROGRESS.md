# Progress: agent 2, round 8

State: IN PROGRESS

## Next step
Run `npm run check` and `npm test`; make clips (face-six, face-six-talk, film frames) and the showreel; REPORT.md; submit.
Then: step 4 (profile eye still a little "painted"), step 5 (night skin), step 7 (swayLate, only if hair props know it: they do not yet).

## Steps
- [x] 0. baseline frames saved as before-*.jpg
- [x] 1. Children: skin-tone lips, no lashes/liner, no folds, round cheeks (model.ts, eyes.tsx, Face.tsx)
- [x] 2. Men: no lashes, thin upper lip, heavy brows, jaw angle, soft stubble (parts.tsx Beard)
- [x] 3. Talking small, only laugh/fear wide (lipsync.ts TALK_BASE, parts.tsx FrontMouth `wide`); lipsync.test.ts thresholds changed (they asserted the old big mouth)
- [~] 4. Side view: short straight nose (model.ts ptip), stubble no longer a hard patch before the ear. Eye in profile not redrawn yet.
- [ ] 5. Night skin warm (Head.tsx)
- [x] 6. Folds only with strong feeling or for Rosa (Face.tsx `young`, `strong`)
- [ ] 7. swayLate (hair props do not know it yet: not added)
- [ ] clips, showreel, REPORT.md, submit

## Where things are
src/face/: all code. New demos face-six, face-six-talk, face-six-laugh in src/face/demos.tsx.
reports/agent-2/round-8/: before-*/after-*.jpg, six-faces.jpg

## Problems and errors
Image viewing: project root of the file tool is /app; copy PNG to /app/public/_v to look at them (not part of the repo).

## Decisions
- Lip colour of children and men is mixed toward skin inside model.ts, so every design gets it without changing cast data.
- Men get a baseline soft stubble 0.12 (a shade, not dots).
