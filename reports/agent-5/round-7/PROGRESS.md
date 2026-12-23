# Progress: agent 5, round 7

State: IN PROGRESS

The next session knows only what is written here. Update this file before every save.

## Next step
Render showreel (npm run reel -- reports/agent-5/round-7), write REPORT.md, run scripts/submit.sh. Then: strands for Jess/Tyler/Leo (new ring data or derived), movement lag, phone/mug hands.

## Steps
- [x] 0. npm ci, render study-face 112 and match-heads 40 as "before" (work/ and reports/.../before images)
- [x] 1. Hair engine src/hair/strands.tsx (fall/radial flow, straight/wavy/curly/coily strokes) + Nora's bob strands in all views (ring data of round 6 kept; engine adds strands, shine gradient)
- [ ] 2. Movement (tips lag 2-4 frames, sway, stable strands)
- [x] 3. Hands (first pass): soft volume (shade crescent + light stripe), narrower wrist, clearer nails, thumb pad on palm side. NOT done: phone/mug/pinch poses redrawn, fingers of different bend
- [x] 3b. First clips (clips/, before-clips/, showreel.json written) + showreel + REPORT, submit (after items 1-3)
- [ ] 4. Other five styles (Sam, Rosa, Jess, Tyler, Leo)
- [ ] 5. Ponytail, bald, crowd, hats
- [ ] 6. 60 px check, timing of 60 frames match-heads before/after

## Where things are
src/hair/strands.tsx: engine (done). drawnData.ts: `strands` per style (BOB, SAM, ROSA). View images: copy to a NEW file name before viewing (viewer caches by path).

## Problems and errors
(none yet)

## Decisions
- Token is only used through the GH_TOKEN shell variable (clone used a one-off http header, no token in .git/config).
