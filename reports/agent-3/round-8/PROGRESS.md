# Progress: agent 3, round 8

State: IN PROGRESS

The next session knows only what is written here. Update this file before every save.

## Next step
Look at stills of places-livingroom, places-kitchen, places-diningroom (one render at a time!). Fix what looks odd. Then clips, reel, report, submit.

## Steps
- [x] 1. car: belts on chest, no orange rim (light.tsx), dashboard 715->810, rain+running drops+wipers+bokeh (draw.tsx GlassDrops, Bokeh)
- [x] 1b. demo places-car-rain (state rain 1, speed 0.5)
- [x] 2. diner night rain (code done, looked at stills): rain on window, wet street, standing place outside (x 880/1040, y 650, scale .5), mirrored sign inside glass, booth 40px closer, mist/blur calm behind heads
- [x] 2b. demo places-diner-rain (Tyler outside)
- [ ] SUBMIT after 1 and 2 (clips, reel, REPORT.md)
- [~] 3. (code written, not yet looked at) livingRoom + kitchen materials
- [~] 4. (code written, not yet looked at) diningRoom materials
- [ ] 5. background life
- [ ] before/after zoom images, render timing, film-thursday/film-robot checks

## Where things are
- src/scene/sets/car.tsx, diner.tsx, demos.tsx (mine). Reports in reports/agent-3/round-8/.

## Problems and errors
(none yet)

## Decisions
- Remote URL of the clone had the token by my mistake at first; reset to the plain URL. Token only in shell env.
- Car rim light: removed by returning rim null for set car in lightOf (src/scene/light.tsx). Stage applies the rim to the whole foreground group, so it cannot be limited to the people without editing Stage.tsx (agent 4's file). People in the car lose their warm edge; the dash glow is now cool blue.
- Wipers rest along the dash edge (angle -88) and sweep every ~130-250 frames when rain>0; drops they pass vanish and re-form.
- WARNING for a new session: the machine has 2 GB RAM. NEVER run two renders at once (still + video): it swaps, load 30, and even `echo` times out. Run them one by one.
- Items 3 and 4 are written in code (livingRoom, kitchen, diningRoom + demo places-diningroom) but NOT yet looked at in renders: do that first (stills at frames 10, 94, 200).
