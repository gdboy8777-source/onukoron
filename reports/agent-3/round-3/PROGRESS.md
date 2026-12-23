# Progress: agent 3, round 3

State: IN PROGRESS

The next session knows only what is written here. Update this file before every save.

## Next step
Step 5: look at contact sheet of film-cake (npm run sheet -- film-cake work/f.jpg 0 1515 24), fix what looks wrong; write src/film/film.test.ts (NOT YET WRITTEN); then clips, REPORT, showreel.

## Steps
- [x] 0. Install deps (npm ci), render "before" stills of combined-sets (60/250/420)
- [x] 1. Light/set fixes in src/scene (lamps behind people, soft beams, bunting, night blue, kitchen checkerboard)
- [x] 2. (types.ts, validate.ts, plan.ts done; film.test.ts done, 13 tests pass) src/film/types.ts (FilmScript + validation errors) + film.test.ts
- [x] 3. src/film/Film.tsx (plays script, audio, cues, listeners look at speaker)
- [x] 4. (first version, needs visual check) film-cake script (src/film/cake.script.json or .ts) + demo in src/film/demos.tsx, register in Root
- [ ] 5. Contact sheets (40+ frames), before/after stills, film-cake.mp4 with sound (<5MB)
- [ ] 6. REPORT.md (how to write a script, weak list)
- [ ] 7. clips/ + showreel.json + npm run reel (Bengali)
- [ ] 8. save + scripts/submit.sh

## Where things are
- src/scene/Stage.tsx: rewritten draw order (set + grade, then `lights` behind people, then characters+foreground with grade as an SVG filter, then `veil`). DONE
- src/scene/sets/types.ts: new optional `veil` layer. src/scene/light.tsx: Beam is blurred. src/scene/moods.tsx: SET_HUE (night walls deep blue). DONE
- kitchen floor = perspective checkerboard; street bunting moved behind people and higher. DONE
- reports/agent-3/round-3/light-before-after-{60,250,420}.jpg (left = before, right = after), kitchen-floor-after.jpg. DONE
- src/film/: types.ts, validate.ts (FilmError), plan.ts (pure timeline/looks/camera), props.tsx (cake slice, plate), Film.tsx, scripts/cake.ts (the story as data), demos.tsx (film-cake). Film is 1516 frames (25.3 s).
- Viewing images: read_file works only inside /app, so copy JPGs to /app/view/ (delete at end, not part of repo). Use NEW file names each time (cache).

## Problems and errors
(none yet)

## Decisions
(none yet)
