# Progress: agent 3, round 5

State: IN PROGRESS

## Next step
Write src/film/scripts/robot.ts (narrated), register 'film-robot' in src/film/demos.tsx, render sheet, fix, then sync test, clips, reel, REPORT, submit.

## Steps
- [x] 0. Set up: npm ci, renderer works
- [x] 1. Staging helpers (src/film/shots.ts): over-shoulder, two-shot, close-up off centre, low/high angle, foreground, push-in, shake
- [x] 2. Places (bedroom, hallway new; houseNight fixed; street dusk; livingRoom stripes clipped): bedroom, hallway, houseNight fixes, street evening, livingRoom stripes
- [ ] 3. Light (rim light on people in doors, warm pools at night)
- [x] 4. Props (robot, robotSweater, slipper, slipperUp, phone, leaves, armchair; sounds siren/vacuum/bump/rustle/phone/doorbell/creak) that act: robot vacuum, slipper, phone, sweater; keys x/y/rotate/scale
- [ ] 5. film-robot (src/film/scripts/robot.ts) + sounds + sync test
- [ ] 5b. First clips + showreel + REPORT, then scripts/submit.sh  (do this BEFORE 6, 7)
- [ ] 6. film-thursday second cut
- [ ] 7. Speed: measure, fix houseNight console line
- [ ] 8. src/film/GUIDE.md

## Where things are
src/film/shots.ts helpers; src/scene/sets/{bedroom,hallway,door}.tsx; src/film/scripts/places.ts (demo film-places, look at every set); base render time 120 frames film-thursday at scale 0.5: 77 s (incl. bundling)

## Problems and errors
(none yet)

## Decisions
- Agent 1 and 2 work in parallel; use the new action/expression names (sit, lie, phone ...) even if they fall back to standing.
