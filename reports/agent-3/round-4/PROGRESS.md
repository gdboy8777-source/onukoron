# Progress: agent 3, round 4

State: SUBMITTED (finished and merged by the manager; the session ended before the pull request)

## Next step
(latest) Tests pass (npm test: 9 ok incl. src/film/narration.test.ts, walk-stop.test.ts; sync-table.md written). Do now: timing of film-thursday, render clips (film-thursday, film-cake, houseNight/diningRoom stills), showreel.json, reel, REPORT.md, submit. film-cake 120 frames @0.67: before 84 s, after 75 s.

(updated) film-thursday renders (sheets in work/). Do now: tests (walk-stop test, narration test with changed word times, sync table), speed, stills of sets, clips + reel, REPORT.md, submit.

OLD next step:
Check `npm test`/`npm run check` still pass, then write `src/film/scripts/thursday.ts` (narrated script) and register `film-thursday` in `src/film/demos.tsx`.

## Steps
- [x] 1. (code written, test not yet) Walk and stop: pass whole actions list + start x, use `actionsX`; stress; PEOPLE
- [x] 2. (code `src/film/narration.ts` written, tests not yet) Narration in script format (word-based times, quotes, narration field)
- [ ] 3. Views (quarter / side), `turn` -4..4
- [x] 4. (sets written, not yet rendered/tuned) Sets `houseNight` and `diningRoom`
- [~] 5. (rim light + shadow code written; night grade softened) Light on people (shadow, rim light, night grade)
- [x] 6. film script src/film/scripts/thursday.ts renders; sounds done Film `film-thursday` + sounds (`src/film/sounds.mjs`, `public/sfx/`)
- [ ] 7. Moving props (keys for x, y, rotate, scale)
- [ ] 8. Speed (render time of 120 frames of film-cake before/after)
- [ ] Report, sheets, clips, showreel.mp4, submit

## Where things are
- src/film/narration.ts: compile narrated script to frames
- src/film/sounds.mjs + public/sfx: sounds done
- src/scene/sets/houseNight.tsx, diningRoom.tsx: written, untuned
- Baseline render film-cake 120 frames @0.67: 84 s (before any change)

## Problems and errors
(none yet)

## Decisions
- Order: 1, 2, 6 (film) first, then 4/5 sets and light, then props, speed; reel before extras.
