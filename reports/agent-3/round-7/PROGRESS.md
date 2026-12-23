# Progress: agent 3, round 7

State: IN PROGRESS

## Next step
Item 3: use the helpers of `src/scene/draw.tsx` (WoodGrain, Tufted, Curtain, Tiles, Weave, ContactShadow, Steam) in `livingRoom.tsx` and `kitchen.tsx`. Before-clips are in work/ only (lost with the session): re-make "before" from `git stash` or main with `npm run video -- places-livingroom` / `places-kitchen`. Then update showreel.json, REPORT.md, `npm run reel`, save, submit.

## Steps
- [x] 1. diner (+ demos places-diner-day, places-diner-night)
- [x] 2. car (+ demos places-car-day, places-car-night)
- [ ] submit (after 1 and 2): clips, showreel, REPORT, scripts/submit.sh
- [ ] 3. materials in livingRoom and kitchen (helpers in src/scene/draw.tsx)
- [ ] 4. life in background (curtain, clock, steam, leaves, passing car)
- [ ] 5. bedroom / hallway if time is left
- [ ] timing before/after, zoom sheets 1 / 1.6 / 2.4, report, submit again

## Where things are
- Session 1 started: repo cloned, npm ci done, rendering works (`npm run still` ~27 s).

## Problems and errors
(none yet)

## Decisions
- Seated people in a booth: use `seat: 190` and scale 0.62 like `diningRoom` / `film-thursday`.
