# Progress: agent 4, round 7

State: IN PROGRESS

The next session knows only what is written here. Update this file before every save.

## Next step
Items 1 and 2 are coded and green (npm test). Next: look at work/after-*.jpg sheets, render clips (film-thursday), write REPORT.md + showreel.json, run `npm run reel`, then scripts/submit.sh. After that: speed (item 3: rim filter in Stage.tsx costs 68 of 176 ms/frame), SKILL.md (item 4).

## Steps
- [x] 0. Baseline: bench of 120 frames of film-thursday (before), sheet + shot-size shares of both films (before)
- [x] 1. Framing by name: closeUp / medium / twoShot / overShoulder / insert / wide, finds head, look room, thirds, no cut joints, follows sit/stand; tests
- [x] 2. Stage film-thursday and film-robot with them (2/3 of time medium or closer); repair Tyler-holds-robot, Rosa close-up, "why" shot; slow push-ins
- [ ] 2b. REPORT + clips + showreel, then scripts/submit.sh (submit after items 1 and 2)
- [ ] 3. Speed: profile layers (also study-face), make cheaper, table in REPORT
- [ ] 4. SKILL.md: shots chapter, 12-example table, "everything drawn by code" rule
- [ ] 5. Optional: 20 s film with diner or car

## Where things are
src/film/framing.ts (+framing.test.ts): sizes, heads, paths, sizeShare. src/film/shots.ts: closeUp/medium/full/twoShot/overShoulder/insert. check-film prints shot sizes (--table lists shots). Both films restaged, no warnings. Baseline bench (film-thursday 600-719, 4 cores): 176-194 ms/frame; noPeople 76, noRim 108, noSet 153, noGrade 157, noShadow 163. Before share medium-or-closer: thursday 44%, robot 67%; after: 79%, 80%.

## Problems and errors
(none yet)

## Decisions
- Work copy is /tmp/onukoron; GH_TOKEN is exported per command only.
