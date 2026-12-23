# Progress: agent 3, round 3

State: SUBMITTED

The next session knows only what is written here. Update this file before every save.

## Next step
Nothing. The manager finished steps 7 and 8: new `film-cake` clip with the merged bodies and faces, reel, pull request.

Older note:
Clips are DONE (film-cake 2.7MB with sound, scene-moods, scene-sets, combined-sets; total 8.4MB). showreel.json and REPORT.md are written. Next: run `npm run reel -- reports/agent-3/round-3` (slow, background, log work/reel.log), look at frames, check <5MB, then save and run scripts/submit.sh. Then clean /app/view and do final validation in /app.
OLD: Step 5: look at contact sheet of film-cake (npm run sheet -- film-cake work/f.jpg 0 1515 24), fix what looks wrong; write src/film/film.test.ts (NOT YET WRITTEN); then clips, REPORT, showreel.

## Steps
- [x] 0. Install deps (npm ci), render "before" stills of combined-sets (60/250/420)
- [x] 1. Light/set fixes in src/scene (lamps behind people, soft beams, bunting, night blue, kitchen checkerboard)
- [x] 2. (types.ts, validate.ts, plan.ts done; film.test.ts done, 13 tests pass) src/film/types.ts (FilmScript + validation errors) + film.test.ts
- [x] 3. src/film/Film.tsx (plays script, audio, cues, listeners look at speaker)
- [x] 4. (first version, needs visual check) film-cake script (src/film/cake.script.json or .ts) + demo in src/film/demos.tsx, register in Root
- [x] 5. (sheets saved: film-cake-overview-48-frames.jpg, film-cake-dialogue-40-frames.jpg; clips pending) Contact sheets (40+ frames), before/after stills, film-cake.mp4 with sound (<5MB)
- [x] 6. REPORT.md (how to write a script, weak list)
- [ ] 7. (json written, mp4 pending) clips/ + showreel.json + npm run reel (Bengali)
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

- Decision: film-cake scene 1 uses `night` (shows the new light fixes); scene 3 uses `dusk`.
- Decision: Nora/Leo stand 660 px apart in scene 2: Nora's talk gesture reaches ~300 px and touched Leo's hair when 460 apart (agent 1's work will shorten reach).
- Decision: Film passes `actions` AND the old props; after a finished walk the list is rebased to start at the stopping place (plan.ts bodyAt) so old and new characters agree.
