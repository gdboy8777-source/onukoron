# Progress: agent 3, round 2

State: IN PROGRESS

The next session knows only what is written here. Update this file before every save.

## Next step
Step 9: render clips (npm run video -- <demo> reports/agent-3/round-2/clips/<demo>.mp4 0.67) for scene-sets, scene-camera, scene-moods, scene-transitions; write showreel.json (Bengali) and run npm run reel -- reports/agent-3/round-2. Then step 10: REPORT.md, save, submit.

## Steps
- [x] 1. Core: `geometry.ts` (world bounds, camera maths, shot validation), `draw.tsx` helpers, one set (`livingRoom`), `Stage.tsx`, `index.ts`
- [x] 2. Camera: shots, eased moves, clamping, `shots.test.ts` (5-frame shot must throw)
- [x] 3. Moods: day / dusk / night / memory, lamp + window light
- [x] 4. `Caption.tsx` and `Transition.tsx` (dissolve, slanted wipe)
- [x] 5. Sets `kitchen` and `street`
- [x] 6. Demos: scene-sets, scene-camera, scene-moods, scene-transitions; `npm run check`
- [x] 7. Contact sheets (one per demo) saved to the round folder and looked at; fix empty edges
- [x] 8. Measurements: night brightness, memory saturation, feet on the same floor point
- [ ] 9. Clips, `showreel.json`, `showreel.mp4` (Bengali text)
- [ ] 10. `REPORT.md`, final save, `scripts/submit.sh`

## Where things are
src/scene/: geometry.ts (camera, done, tested), draw.tsx, light.tsx, sky.tsx, moods.tsx, Stage.tsx, sets/livingRoom.tsx (done, looks good), shots.test.ts (passes). Caption.tsx, Transition.tsx, sets/kitchen.tsx, sets/street.tsx done. demos.tsx has 5 demos (4 required + scene-feet used for the floor-point measurement). npm run check passes.
Tip: image viewer can only read inside the sandbox root; copy renders to /home/user/sandbox/view/.

## Problems and errors
None yet.

## Decisions
- World ("set") is 2400x1320 stage px: x -240..2160, y -120..1200, centred on the default 1920x1080 view,
  so the camera can always be clamped symmetrically. Camera centre and zoom are CLAMPED so no edge is shown.
- Layers: far background p=0.55, wall p=0.94, furniture/floor/children p=1 (feet stay on the floor), foreground p=1.18.
- Mood order: scene layers -> grade (night multiply / memory desaturate) -> lights (additive glow, so they stay bright) -> vignette.

- Contact sheets saved (scene-*.jpg incl. scene-edges-<set>.jpg: camera at every extreme corner, no empty edge). Measurements saved: mood-measurements.json, feet-measurements.json (scripts measure_moods.py, measure_feet.py, feet-predict.ts).
- Added a 5th/6th demo: scene-edges and scene-feet (checks only).
- Tuned: night = navy multiply 0.52 + lamps; memory saturate 0.66 + lavender vignette + edge blur.
