# Progress: agent 3, round 5

State: IN PROGRESS

## Next step
Items 6 (thursday second cut) and 7 (speed) are not done: do them next. Then re-render film-robot after Agents 1 and 2 are merged.

## Steps
- [x] 0. Set up: npm ci, renderer works
- [x] 1. Staging helpers (src/film/shots.ts): over-shoulder, two-shot, close-up off centre, low/high angle, foreground, push-in, shake
- [x] 2. Places (bedroom, hallway new; houseNight fixed; street dusk; livingRoom stripes clipped): bedroom, hallway, houseNight fixes, street evening, livingRoom stripes
- [~] 3. Light: rim light in doors and warm pools done; Head light waits for Agent 2
- [x] 4. Props (robot, robotSweater, slipper, slipperUp, phone, leaves, armchair; sounds siren/vacuum/bump/rustle/phone/doorbell/creak) that act: robot vacuum, slipper, phone, sweater; keys x/y/rotate/scale
- [x] 5. film-robot written (src/film/scripts/robot.ts), sync test src/film/robot.test.ts passes; contact sheet viewed
- [x] 5b. clips, showreel.mp4, REPORT.md done
- [ ] 6. film-thursday second cut
- [ ] 7. Speed: only the houseNight console error fixed (bush path "--6"); render time not reduced (NOT DONE)
- [x] 8. src/film/GUIDE.md

## Where things are
src/film/shots.ts helpers; src/scene/sets/{bedroom,hallway,door}.tsx; src/film/scripts/places.ts (demo film-places, look at every set); base render time 120 frames film-thursday at scale 0.5: 77 s (incl. bundling)

## Problems and errors
(none yet)

## Decisions
- Agent 1 and 2 work in parallel; use the new action/expression names (sit, lie, phone ...) even if they fall back to standing.
