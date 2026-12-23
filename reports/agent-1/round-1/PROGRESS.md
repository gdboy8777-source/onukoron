# Progress: agent 1, round 1

State: IN PROGRESS

The next session knows only what is written here. Update this file before every save.

## Next step
Step 3 in progress: surveying contact sheets (viewed 1-8 so far). Then step 4.

## Steps
- [x] 1. Read AGENTS.md, task, STATUS, reference README
- [x] 2. Download video (get-reference.sh OK), ffmpeg 9.0.2 via `pip install --user --break-system-packages imageio-ffmpeg pillow numpy`; path in work/env.sh (FF=...)
- [ ] 3. Survey whole video with contact sheets (1 fps)
- [ ] 4. Study shots at 60 fps: 0:02, 2:50 (walk), 0:14 (hand-over), 4:26 (fan), 6:43 (mop), 8:19 (phone), 8:43 (two characters), 10:55 (older variant)
- [ ] 5. Study extra shots across the video (need >= 8 shots total, spread out)
- [ ] 6. Write motion.json
- [ ] 7. Write REPORT.md (>=10 findings, Remotion method each, top 5 ranked, 3 weaknesses)
- [ ] 8. Save, then run scripts/submit.sh

## Where things are
- /tmp/onukoron: clone of the repo (branch agent-1/round-1). work/ is never uploaded.

## Problems and errors
- python venv unavailable (no ensurepip); used pip --user --break-system-packages instead.
- The image viewer tool only reads from /app; copy PNGs to /app/work_view/ to look at them.

## Decisions
- Cloned into /tmp/onukoron because /app is not a git repo.

## Survey notes (contact sheets, 30 s each, sheet N = (N-1)*30 s..N*30 s)
- 0:00-1:30 Lagos living room (Mom in purple dress+yellow headband+afro, Ada pink polka-dot top+two puffs); goat hallway; remote hand-over at ~0:14.
- 1:30-2:20 US kitchen/bedroom (Mom teal dress+bun, Emma purple top+red hair). Map, title 'African Mom vs American Mom'.
- 2:20-4:00 sleepover, electricity bill, calendar, hallway walk Ada (~2:45), dad in green shirt, shopping, car, sick days, phone, test paper.
