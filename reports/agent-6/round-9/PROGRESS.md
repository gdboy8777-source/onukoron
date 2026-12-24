# Progress: agent 6, round 9

State: IN PROGRESS

## Next step
1. Wait for work/robot-full.mp4 (npm run video -- film-robot, scale 0.67, started 04:09), shrink it with ffmpeg (crf 32, under 4 MB) into reports/agent-6/round-9/clips/film-robot.mp4.
2. Check C-065 (officer mouth closed 34-38 s), C-060, C-063 against that video. Remove what cannot be shown.
3. python3 scripts/audit.py report reports/agent-6/round-9  -> marked/, FINDINGS.md, showreel.json
4. REPORT.md (7 parts), npm run reel, save, submit.

## Steps
- [x] Setup (npm ci, ffmpeg via imageio-ffmpeg, reference downloaded)
- [x] Loop 0 reference: contact sheet of the first 2 minutes
- [x] basement loop 1: 37 shots seen (2 s sheets, one frame per cut, crops of key, suitcase, sign, clock, forehead, lip strips)
- [x] thursday loop 1: 1.5 s sheets, one frame per cut (29), crops
- [x] robot loop 1: sheet of 48 frames over 55 s
- [x] findings.json: 50 findings (C-001..C-006 manager, C-007..C-028 basement, C-040..C-050 thursday, C-060..C-070 robot)
- [x] SHOTS.md (every shot of basement and thursday)
- [ ] robot video + check
- [ ] audit.py report, marked pictures
- [ ] REPORT.md, reel, submit
- [ ] loop 2 (other frames, doubt findings), final loop with no new blocker/major

## Where things are
reports/agent-6/round-9/findings.json (finished draft), SHOTS.md (finished), work/ (not uploaded) holds frames.
The script that builds findings is work/gen.py (not saved): edit findings.json directly in a later session.

## Problems and errors
- No ffmpeg in the sandbox: pip install --break-system-packages imageio-ffmpeg pillow numpy.
- The audio cannot be heard by me. Sync findings use word times and cue files plus frames, so they are 'measured on pictures', not by ear.

## Decisions
- Token only in the shell variable.
- Robot film is judged from the sheet frames of the code render; clip rendered at 0.67 scale.
- Basement clip: reports/manager/round-8/showreel.mp4 0 to 59.8 s.
