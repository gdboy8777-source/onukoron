# Progress: agent 3, round 3

State: IN PROGRESS

The next session knows only what is written here. Update this file before every save.

## Next step
Step 2: write src/film/types.ts (FilmScript + validate) and src/film/film.test.ts, then Film.tsx.

## Steps
- [x] 0. Install deps (npm ci), render "before" stills of combined-sets (60/250/420)
- [x] 1. Light/set fixes in src/scene (lamps behind people, soft beams, bunting, night blue, kitchen checkerboard)
- [ ] 2. src/film/types.ts (FilmScript + validation errors) + film.test.ts
- [ ] 3. src/film/Film.tsx (plays script, audio, cues, listeners look at speaker)
- [ ] 4. film-cake script (src/film/cake.script.json or .ts) + demo in src/film/demos.tsx, register in Root
- [ ] 5. Contact sheets (40+ frames), before/after stills, film-cake.mp4 with sound (<5MB)
- [ ] 6. REPORT.md (how to write a script, weak list)
- [ ] 7. clips/ + showreel.json + npm run reel (Bengali)
- [ ] 8. save + scripts/submit.sh

## Where things are
- src/scene/Stage.tsx: rewritten draw order (set + grade, then `lights` behind people, then characters+foreground with grade as an SVG filter, then `veil`). DONE
- src/scene/sets/types.ts: new optional `veil` layer. src/scene/light.tsx: Beam is blurred. src/scene/moods.tsx: SET_HUE (night walls deep blue). DONE
- kitchen floor = perspective checkerboard; street bunting moved behind people and higher. DONE
- reports/agent-3/round-3/light-before-after-{60,250,420}.jpg (left = before, right = after), kitchen-floor-after.jpg. DONE
- Viewing images: read_file works only inside /app, so copy JPGs to /app/view/ (delete at end, not part of repo). Use NEW file names each time (cache).

## Problems and errors
(none yet)

## Decisions
(none yet)
