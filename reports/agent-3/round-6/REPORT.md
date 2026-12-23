# Agent 3, round 6: places that match the picture

## Summary
The evening porch (`houseNight`) is rebuilt with perspective, depth and hard-edged light; the street of houses (`suburb`) is new, in day and evening; the night bedroom and the dark hallway are redone. Items 1 to 4 of the task are done; item 5 (dining room, living room, kitchen) is **not** done. Both films still use the same door, window position, walking line and heights. Render times are the same as before or a little faster (table below).

## What I delivered
- `src/scene/sets/houseNight.tsx`: new porch. Sloped deck front edge, boards that run to the back, front-left railing and post, steps, roof underside and fascia, window with curtains and a deep sill, door with a hall behind it (side wall, back wall with a picture, stairs, coat rack, floor boards), sconce with a hard-edged light cone on the wall, light pools on the deck, a street with neighbours, a tall lamp, mailbox, tree, far roofs and stars. `doorOpen` and `police` still work. No blur filters (old `Beam` with a blur is gone from this set).
- `src/scene/sets/suburb.tsx`: new set (before it was the `street` stand-in). Two rows of houses (light face, shaded right part, shaded half of roof), lawn, road, pavement with perspective joints, trees, shrubs, sky from the mood. Lit windows at dusk and night.
- `src/scene/sets/bedroom.tsx`: blue night walls, thick blanket with folds (light top, dark hem), plump pillows, dresser with a mirror, nightstand with a book, moonlight as a hard shape on the floor, lamp cones on the wall. Heights unchanged: the mattress top is still 150 and the table 205.
- `src/scene/sets/hallway.tsx`: with `lampOn: 0` the floor is paler, moonlight lies on it as a hard-edged shape, a small night light throws a warm pool, and the baseboard line shows. The dark veil is weaker (0.18 instead of 0.28).
- `src/scene/sets/placesDemo.tsx` and `src/scene/demos.tsx`: demos `places-suburb-day`, `places-suburb-dusk`, `places-bedroom`, `places-hallway`, `places-hallway-dark`: each has people at zoom 1, 1.4 and 2.2 (frames 0-39, 40-79, 80-119).
- Pictures in this folder: `porch-before-{0,20,40}.jpg` and `porch-after-{0,20,40}.jpg` (`match-porch`), `suburb-vs-target.jpg`, `bedroom-vs-target.jpg`, `zooms-places-*.jpg` (three zooms of each place), `clips/`, `showreel.mp4`.

## Render time, 60 frames, same machine, scale 0.5 (whole command, includes starting the bundler)
| Place | Before | After |
|---|---|---|
| porch (`film-places` 300-359) | 16.6 s | 16.4 s |
| bedroom (0-59) | 20.5 s | 18.2 s |
| hallway night (180-239) | 20.8 s | 21.3 s |

Measured once each. The hallway is 0.5 s (2 %) slower, which is inside the run-to-run noise I saw, but I did not repeat it.

## Findings / design (all measured on the stills in this folder)
- The target porch is a close shot: Nora at x = 1192 and Jess at x = 1744 in stage px match our film positions, so I kept them and moved the street and the corner post to where the target shows them (post at x = 1110, lamp 812, mailbox 886).
- A layer problem I fixed: things in the `lights` layer move at the speed of the floor, things in the mid layer at 0.8. The street lamp was drawn in two layers and its glow slid off it when the camera moved; now the whole lamp is in `lights`.
- The deck front edge was too low: in the porch shot it left the frame. It now slants from y = 1040 (x = 800) to 955 (x = 2500). People at y 935-975 stand on it everywhere from x = 850 to 2500.
- Three zooms (`zooms-places-*.jpg`): no empty edges, no thin parts seen, in all five demos.

## How I checked it
- `npm run check`: all 13 demos render. `npm test`: all test files ok (run after the porch and suburb; I ran both again at the end, see PROGRESS.md).
- `npm run still` and `npm run sheet` on `match-porch`, `film-places` and my five `places-*` demos; I looked at every picture at full size.
- Before and after were rendered from a clean copy of `main` and from my branch on the same machine.

## What still differs from the targets, the worst first
1. **Porch roof and wind chime**: in the target the roof corner and the chime are in the frame; in the `match-porch` camera they are above the frame (camera is Agent 4's). In a wide shot the roof underside is a flat dark band with only a few lines.
2. **Porch deck and rail**: the target has a rail along the whole front and the side; ours has only a short front-left piece. The deck wood has no light/dark board tops, only lines.
3. **Neighbours across the street** in the porch shot are simpler than the target: no porch, no hedges with lit tops, no second row.
4. **Suburb**: houses are flat fronts, there is no house seen at an angle as in the target, the lawn has few details, the far end of the street is too empty, and the road is a thin band.
5. **Bedroom**: no door, no thick carpet; the bed is still seen from the side and not from a corner angle; the mirror is a plain oval glass.
6. **Hallway**: only the dark-night look was changed. The stairs and door are as before.
7. **Not done**: `diningRoom`, `livingRoom`, `kitchen` (item 5).

## Not done / known problems
- Item 5 of the task. The `film-robot` dark-hall scene was checked only with my `places-hallway-dark` demo (same set and state), not as a frame of the film itself.
- In `film-places`, `hall` timing is within noise but not lower.

## Requests to manager
- `Stage.tsx`/camera (Agent 4): the porch shot (`match-porch`) cuts off the roof; a wider or higher camera at y = 480 would show the roof edge and the chime.
- `match-porch`: Nora's feet are at y = 975 and the deck front edge is at y = 1020 there, only 45 px below her; if the film moves her lower, she will stand on the edge.

## Suggested next step
Dining room, living room and kitchen with the same hard-edged light; a longer front rail and a side view of the porch; a second row of houses and a house seen at an angle in `suburb`.
