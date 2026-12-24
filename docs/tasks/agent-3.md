# Agent 3: old rooms with new materials, a better car

Status: READY
Round: 8

## Goal
The diner is a beautiful place and your material helpers are ready. Now use them everywhere, and make the car good enough for a whole scene: Agent 4 directs a new story in this
round that plays in the **car at night in the rain** and in the **diner at night** (`public/audio/basement.txt`: read it).

## Build, in this order. Save after each
1. **`car`.** The belts are two thick black bars that cross the picture in front of the faces: draw belts that lie on the chest, soft and narrow, behind the wheel. The orange light edge on dashboard, mirror and sun visors is
   wrong: no rim light on the car itself. The dashboard takes a third of the picture: lower it, so that people are seen from the chest up at zoom 1.6. Rain (`state.rain`) with drops that run, wipers, and
   light of lamps through the wet glass. The film may now use `speed` and `rain`.
2. **`diner` at night in the rain.** `state.rain` here too: rain on the window, wet street with reflections, a place outside behind the glass where a person can stand and be seen (tell the `x`, `y` and scale in `docs` of
   your report, and give a demo with somebody there). The mirrored sign must stay inside the glass. Seats closer to the table, so that hands reach the cups. Calm behind heads.
3. **`livingRoom` and `kitchen`** with your helpers: wood grain, sofa seams and dents, curtain folds, tile gloss, contact shadows.
4. **`diningRoom`** (often in close-ups): the wall is one flat orange, the chairs are flat boxes. Wood, wallpaper, light from the lamp.
5. If time is left: slow life in the background (curtain, clock, steam, a passing car), never next to a talking face.

## Acceptance
- [ ] Demos `places-car-rain` and `places-diner-rain`, and a person outside the window
- [ ] Each changed place at zoom 1, 1.6 and 2.4 with two people, before and after
- [ ] Render time of 60 frames of each changed place: at most 10% slower
- [ ] `npm run check` and `npm test` pass. A test that asserts the old look may be changed: say which and why
- [ ] Looked at `film-thursday` and `film-robot` as sheets **and at three full-size frames of each**: that is what the user sees
- [ ] `REPORT.md`: what a viewer would still find odd, the worst first
- [ ] `clips/` and `showreel.mp4` (AGENTS.md, section 5), with `before` from round 7
- [ ] `scripts/submit.sh` succeeds. **Submit after items 1 and 2**, then go on and submit again

## Manager review of round 7
Accepted. The diner is the best place we have. The car has depth, but bars and edges in front of the faces spoil it.
