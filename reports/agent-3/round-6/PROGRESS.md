# Progress: agent 3, round 6

State: IN PROGRESS

## Next step
Step 5 (diningRoom, livingRoom, kitchen, same hard-edged light) is NOT done. Next: do it, then rerender clips/reel and submit again. Before it: run npm run check and npm test again.
(Older note:) Step 3: bedroom night like target-rosa.jpg (src/scene/sets/bedroom.tsx). Then hallway. Demos for 3 zooms: places-suburb-day/-dusk, places-bedroom, places-hallway (src/scene/sets/placesDemo.tsx).

## Steps
- [x] 0. Baseline: render-time of 60 frames per set I change (before), stills of match-porch 0/20/40 (before)
- [x] 1. houseNight like target-look.jpg (perspective porch, lamp pool, street far away) -> submit
- [x] 2. suburb (first version done) (day + evening) like target-side-view.jpg
- [x] 3. bedroom night like target-rosa.jpg
- [x] 4. hallway night readable in film-robot
- [ ] 5. diningRoom, livingRoom, kitchen (if time)
- [x] 6. clips (first round), showreel.json, reel, REPORT.md, submit

## Where things are
- src/scene/sets/*.tsx: my sets (old versions until ticked above)

## Problems and errors
Baseline timings (60 frames film-places, scale 0.5, whole command incl. bundling): porch 16.6 s, bedroom 20.5 s, hallway 20.8 s. Script: work/timing.sh (not saved; uses TAG=x).

## Decisions
- houseNight: wall now starts at x=1110 (corner post), deck front edge slants (yf), lamp/mailbox/neighbours moved to the left so the street shows in the porch shot. Door, window, walking line, heights kept.
- Lights are flat shapes with hard edges plus gradients; no blur filters (old Beam/filters removed from houseNight).
- Needs `ln -s` trick only in my chat sandbox; not in repo.
