# Agent 3: places that look like the picture, in layers

Status: READY
Round: 7

Read `docs/PUPPET.md` first, and watch `reports/manager/round-6/clips/puppet-porch.mp4` (as a sheet of frames). It replaces the way of
working of the earlier rounds.

## Goal
Your folders are now `src/puppet/places/` and `public/places/`. The traced porch already looks like the chosen picture, but it is one flat picture: the door
cannot move, a person cannot stand behind the railing, and the camera shows no depth. Make places that live.

## Build, in this order. Save after each
1. **`Place.tsx`**: `<Place name view frame state>`; `PLACES` with size, ground line, person scale at the front and the back, light (`Tint`), and shots that look good.
   The camera moves the layers at different speeds.
2. **The porch in layers** from `docs/style/parts/porch-empty.jpg`: sky and far houses, railing and post, wall, open door, hall, plants in front. Cut with polygons and fill what
   was hidden behind (paint, or stretch the neighbouring boards). A person can come up the steps, stand behind the post, and stand in the doorway.
   States: door open or closed, window dark or lit. Smoother colours: no blotches on the wall or steps in the sky in close-ups.
3. **Life**: lamp glow that flickers a little, moths, wind in the leaves, chair that rocks, a car light that passes. Soft shadow under people from the lamp.
4. **The other places**, the same way, from `livingroom-empty.jpg`, `kitchen-empty.jpg`, `bedroom-empty.jpg`, `street-empty.jpg` in `docs/style/parts/`: at least two layers each, one thing that
   moves, a second light (day or night).
5. **Sharpness**: a close-up at zoom 4 must still look drawn, not blurred. Files under 2 MB for each layer.

## Acceptance
- [ ] `npm run check` and `npm test` pass; `puppet-porch` and `puppet-walk` look the same or better
- [ ] Demos `places-<name>`: slow camera move, then a close shot, with the drawn Nora in it for size
- [ ] You looked at full-size frames of every demo, and list in `REPORT.md` what still looks wrong, the worst first
- [ ] `clips/` and `showreel.mp4` (AGENTS.md, section 5). For `before` use `../../manager/round-6/clips/puppet-porch.mp4`,
      `puppet-walk.mp4` there, or your own clips of round 6
- [ ] `scripts/submit.sh` succeeds. **Submit after the first two items** (sessions end after about 25 minutes), then go on

