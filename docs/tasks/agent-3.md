# Agent 3: materials, a diner, a car

Status: READY
Round: 7

## Goal
Your places are the best part of the project. Now people get soft volume and fine texture (look at the demo `study-face`), so the places must
have the same richness, and stories need more places. Shots come closer: a set is mostly seen at zoom 1.5 to 2.5, from the waist of
a person upwards. Rules: `docs/SPEC.md`, "Look". The round 6 rule "no gradients" is cancelled. No blur filters.

## Build, in this order. Save after each
1. **`diner`** (stand-in in `src/scene/sets/diner.tsx`, already connected): an American diner, day, dusk and night. A booth by a big window with two
   benches and a table, so that two people sit opposite each other in front of the window; counter, stools, pie case, menu board, hanging lamps, coffee
   cups, street and parked cars outside. Table and seats are in the same scale and height as in `diningRoom`, so sitting people fit.
2. **`car`** (stand-in too): the inside seen from the front through the windscreen, two seats, driver on the right side of the picture as in
   North America, steering wheel, mirror, belts. The world outside moves: `state.speed` 0 to 1; at night lights slide over seats and
   people. The dashboard is in `foreground`, so it covers people from the chest down. `state.rain` 0 to 1 with wipers if time is left.
3. **Materials** in `livingRoom` and `kitchen`, the oldest sets: wood with grain, sofa with seams and soft dents, curtains with folds, tiles with a
   gloss, contact shadows where things stand. Look at them at zoom 2.2: is the back wall behind a head still interesting and calm?
4. **More life in the background**: curtain in the wind, clock, steam, leaves, a passing car. Slow and small, never next to a talking face.
5. If time is left: the same for `bedroom` and `hallway`; at night the people must stand out from the wall.

Put a helper for each material in `src/scene/draw.tsx`, so that every later set can use it.

## Acceptance
- [ ] Demos `places-diner-day`, `places-diner-night`, `places-car-day`, `places-car-night`, each with two people sitting and talking
- [ ] Each place at zoom 1, 1.6 and 2.4 in `reports/agent-3/round-7/`: no empty edge, nobody floats or stands in a table
- [ ] Living room and kitchen before and after, beside a frame of `study-face`
- [ ] Render time of 60 frames of each changed place, before and after: at most 10% slower
- [ ] `npm run check` and `npm test` pass. A test that asserts the old look may be changed: say which and why
- [ ] `REPORT.md`: what is still weaker than `study-face`, the worst first
- [ ] `clips/` and `showreel.mp4` (AGENTS.md, section 5), with `before` from round 5 or 6
- [ ] `scripts/submit.sh` succeeds. **Submit after items 1 and 2**, then go on and submit again

## Manager review of round 6
Accepted, the best work of the round: porch, suburb and bedroom have depth and light. The dark hallway is readable now.
