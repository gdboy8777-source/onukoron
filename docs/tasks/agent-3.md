# Agent 3: places that match the picture

Status: WAITING
Round: 6

## Goal
Match `docs/style/target-look.jpg` (porch in the evening), `target-rosa.jpg` (bedroom at night) and the street of houses in
`target-side-view.jpg`. Film, skill and speed are Agent 4's work now: you have the whole round for the places.

First look at `npm run still -- match-porch 0 work/f1.png`: the target and our porch, same size. Frame 20 lays one over the
other, frame 40 is ours. People belong to others; judge only the place. The targets are our own pictures:
measure and trace them.

## Build, in this order. Save after each
1. **`houseNight` like the target.** Perspective: the porch is seen at an angle, with a floor that runs to the back, steps, a
   railing in front of the street, a corner post, a roof edge; a window with curtains; the door open into a room with
   depth (stairs, coat rack, picture). A street with lit houses, trees and a lamp far away, softer and bluer. Light: a
   warm pool from the lamp and the door on floor and wall, everything else blue. Objects have a light side and a dark
   side with a hard edge. Keep `doorOpen`, the walking line and all heights, so both films still play.
2. **`suburb`** (new, day and evening): the street of houses in `target-side-view.jpg`, lawn, pavement, depth. Replace the stand-in
   `src/scene/sets/suburb.tsx`; it is already connected.
3. **`bedroom` at night like `target-rosa.jpg`**: real bed with a blanket with folds, pillows, dresser, curtains, a lamp
   that lights one half of the room.
4. **`hallway` at night** is too dark to read in `film-robot`: the robot on the floor must be seen at once. Light from the open
   door or a small lamp, floor lighter than the furniture.
5. If time is left, the same hard-edged light and depth for `diningRoom`, then `livingRoom` and `kitchen`.

**Keep it cheap to render:** no blur filters and no blend modes that you can replace by a drawn shape or a gradient. Soft things far away are
drawn paler and bluer, not blurred. Agent 4 makes the engine faster at the same time; `Stage.tsx`, the camera
and the captions are theirs. If you need a change there, ask in your report.

## Acceptance
- [ ] `npm run check` and `npm test` pass; both films still play, nobody stands in a wall or floats
- [ ] `match-porch` frames 0, 20 and 40, before and after, in `reports/agent-3/round-6/`; suburb and bedroom beside their targets
- [ ] Each place with people at three zooms (1, 1.4 and 2.2): no empty edges, no thin or blurry parts
- [ ] Render time of 60 frames of each place you changed, before and after, on the same machine: not slower than before
- [ ] `REPORT.md`: what still differs from the targets, the worst first
- [ ] `clips/` and `showreel.mp4` (AGENTS.md, section 5): begin with target / before / after of the porch
- [ ] `scripts/submit.sh` succeeds. **Submit after item 1**, then go on and submit again

## Manager review of round 5
Accepted. The bedroom, the hallway and the evening street made a whole story possible, and people stand in them at the right size.
Beside the target the porch is flat, like a stage wall seen from the front, and there is nothing far away to look at.
