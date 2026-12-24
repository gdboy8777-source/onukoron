# Progress: agent 4, round 8

State: IN PROGRESS

## Next step
film-basement script is written, check-film says OK (81% medium or closer, 38 shots, 59.8 s). Render the clip (`npm run video -- film-basement reports/agent-4/round-8/clips/film-basement.mp4 0.67`), look at it, save, make short REPORT + showreel, and SUBMIT. Then items 2-4.

## Steps
- [x] 1a. film-basement script + props (cup, suitcase, pipes, cheese, rainGlass) + check-film OK + sheet looked at
- [ ] 1b. clip with sound rendered and looked at -> save -> SUBMIT
- [x] 2. (done, check-film OK for robot/thursday; need full-size frame look) Repair film-robot 2026-2300 (officer held 4 s; close-ups half empty: look 0.18)
- [x] 3. SKILL.md rewrite (shots chapter, 12-row table, "drawn by code" rule, findings)
- [ ] 4. Speed: rim filter without whole-picture filter; time 120 frames film-thursday before/after
- [ ] 5. REPORT.md round 8 + REPORT.md round 7 (framing); clips + showreel (before = round 7)
- [ ] 6. Submit again

## Where things are
- framing.ts default look 0.33 -> 0.18; robot hall-point shots 1,3 and thursday dining last shot keep look 0.33 (second person must stay in picture)
- robot scene `bump`: Rosa added, 2 new shots (what he sees, Rosa)
- SKILL.md: chapter 3 rewritten, 12-row table, section 10 findings
- src/film/scripts/basement.ts: the film (finished, tuned by eye)
- src/film/props.tsx: new props cup, suitcase, pipes, cheese, rainGlass (names added in types.ts and validate.ts)

## Problems and errors
(none yet)

## Decisions
- The third cup slides in front of the set's own cups (diner set draws two cups + pie itself; request to agent 3: a `cups` state).
- Thought inserts use mood memory/night; pipes on `hallway`, cheese on `kitchen` counter.
- Car wipers/belts of the car set cross faces in some close-ups (agent 3's area): noted for the report.
- Work clone in /tmp/onukoron; token only in shell variable.
