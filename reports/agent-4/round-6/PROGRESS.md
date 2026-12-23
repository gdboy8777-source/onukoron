# Progress: agent 4, round 6

State: IN PROGRESS

The next session knows only what is written here. Update this file before every save.

## Next step
Step 2: self-test. Write src/film/scripts/vacuum-first-half.ts (20 s, first half of public/audio/robot.txt, up to 'humming.') with only SKILL.md + docs/skill/parts.md open; register in scripts/index.ts; note every place where code had to be read in reports/agent-4/round-6/SELFTEST.md; fix SKILL.md; render clip.

## Steps
- [x] 0. npm ci, read GUIDE, robot.ts, look at film-robot/film-thursday sheets
- [x] 1. SKILL.md (137 lines) + docs/skill/parts.md + examples/README.md; also src/film/director.ts (warnings = step 5 done in code), src/film/check-film.ts, src/film/scripts/index.ts (registry), src/film/scripts.test.ts
- [ ] 2. Self-test: new 20 s script for first half of public/audio/robot.txt, using SKILL.md only; repair SKILL.md; render clip
- [ ] 2b. First clips + showreel + REPORT.md, then submit (scripts/submit.sh)
- [ ] 3. Speed: measure 120 frames before/after, table of layer costs, halve the time
- [ ] 4. Weak shots in film-robot / film-thursday, before/after pictures
- [x] 5. (director.ts, not validate.ts) validate.ts warnings (cut head, overlap, shot >6 s, nothing new for 4 s)
- [ ] 6. Final reel, REPORT.md, submit again

## Where things are
- SKILL.md, docs/skill/parts.md, examples/README.md: first version, finished (to be repaired by self-test).
- src/film/director.ts: warnings (cut head, overlap, long shot, nothing new 4 s, sync). check-film.ts is the command.
- reports/agent-4/round-6/bench.mjs: speed bench: `node reports/agent-4/round-6/bench.mjs film-thursday 600 120` (baseline 19.7 s = 164 ms/frame, 4 cores).
- Thursday doorway: Jess x 1770->1710, Sam x 1860->1850 (overlap warning gone); not yet looked at by eye.

## Problems and errors
- No system ffmpeg filters fps/tile: use `python3 -m pip install --user --break-system-packages imageio-ffmpeg`; FF path in work/ff.sh.
- Image viewer is rooted in /app, copy images to /app/.view to look at them.

## Decisions
(none yet)
