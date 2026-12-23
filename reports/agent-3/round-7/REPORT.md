# Agent 3, round 7: a diner, a car, materials

## Summary
Two new places are drawn: `diner` (day, dusk, night) and `car` (inside, seen through the windscreen). Both have two seated people talking in the demos
(`places-diner-day`, `places-diner-night`, `places-car-day`, `places-car-night`). A set of material helpers was added to `src/scene/draw.tsx`
(wood grain, tufted padding, chrome, checker floor, glossy tiles, fabric weave, curtain with folds, steam, contact shadow). Items 3 to 5 (living room, kitchen, background life, bedroom, hallway) are listed in `PROGRESS.md`: see "Not done" below for what is finished.

## What I delivered
- `src/scene/sets/diner.tsx`: the diner. Booth with two benches and a table (seat 190, people at scale 0.62 at x 700 and x 1220, as `diningRoom`), big window onto a car park and street with shops, a car that drives past every ~50 s, chrome, tiled wall, checker floor, jukebox, clock with moving hands, menu board, counter with stools, pie case, coffee machine, hanging lamps with glow, steam from the cups. Day, dusk and night.
- `src/scene/sets/car.tsx`: the car. Two front seats, rear bench, console, doors, rear and side windows. Driver on the right of the picture. Foreground (covers people from the chest down): dashboard with seam and grain, steering wheel, instrument hood, screen, belts, mirror, pillars, visors, a cup with steam. Outside moves with `state.speed` (default 0.6): road dashes, trees and lamp posts in perspective in the rear window, a car that follows, houses and trees that slide past the side windows. At dusk and night, bands of light slide over the seats and faintly over the people (`veil`), lamp glows pass in the rear window. `state.rain` 0..1: drops on all glass and two wipers (written, not yet shown in a clip).
- `src/scene/sets/carParts.tsx`: `CarSide`, a car seen from the side (parked cars and the passing car of the diner).
- `src/scene/draw.tsx`: `GradRect`, `ContactShadow`, `WoodGrain`, `Stitch`, `Tufted`, `Chrome`, `PerspectiveFloor`, `Tiles`, `Weave`, `Curtain`, `Steam`.
- `src/scene/sets/demos.tsx`: the four new demos (420 frames, shots at zoom 1, 1.6 and 2.4, two people with the test recording), and `places-livingroom`, `places-kitchen` for before/after.
- `zooms-places-*.jpg`: each new place at zoom 1, 1.6 and 2.4 (frames 0, 84, 168, 251, 335, 419).
- `clips/`, `showreel.json`, `showreel.mp4`.

## Findings / design
- Seat heights: in the diner a seat is `seat: 190`; in the car `seat: 120`, scale 0.8, view `front`. Measured by eye in stills at full size: the hips rest on the cushion, feet on the floor, knees not inside the table.
- The diner booth seats are 310 px deep (first try 350 was too deep: the knees did not reach the front edge). Measured in the frame-0 still.
- The car's dashboard top is y 715: it covers the chest and the hands of both people (measured in `zooms-places-car-night.jpg`).
- Render time of 60 frames, whole command including about 20 s of bundling, scale 0.5 (so differences are hard to see): see "How I checked it".

## How I checked it
- `npm run still` and `npm run sheet` of every new place; `npm run video` for the four clips; `npx tsc --noEmit` passes.
- Looked at frame 0 and frame 200 of `places-diner-day`, frame 0 of `places-diner-night`, frames 0 and 100 of the car stills and the sheets at full size.
- Before timing (60 frames, scale 0.5, incl. bundling): living room 27 s, kitchen 27 s.

## Not done / known problems (worst first)
1. Living room and kitchen materials (item 3), background life (item 4), bedroom and hallway (item 5): see `PROGRESS.md` for the state. The helpers they need are written.
2. The car dashboard is a big, smooth area: only a seam, grain, vents, a glove box line and a cup. Still weaker than `study-face`.
3. The buildings outside the diner window are flat shapes; fine at zoom 1, plain at zoom 2.4.
4. Rain and wipers in the car are written but I did not render them.
5. In the diner, the back wall behind the heads is the window: bright sky and a busy street. People stand out, but it is not calm; a half curtain would help.

## Requests to manager
- `src/film/validate.ts`: add `"speed"` and `"rain"` to `KNOWN_STATE`, so a film can set `state: { speed: 0, rain: 1 }` for the car. Until then the car always moves at speed 0.6 (my default) and has no rain.
- `docs/skill` / `SKILL.md`: the new sets and heights can be mentioned (diner seat 190 at scale 0.62; car seat 120 at scale 0.8, view front).

## Suggested next step
Finish items 3 to 5; add a curtain to the diner window; render rain.
