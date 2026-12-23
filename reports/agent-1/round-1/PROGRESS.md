# Progress: agent 1, round 1

State: IN PROGRESS

The next session knows only what is written here. Update this file before every save.

## Next step
Step 4: write work/analyze.py (frame diffs + frame strips), study shots at 60 fps. Shots chosen: 0:02, 0:14, 2:44-2:50 walk, 3:25 shopping, 4:26 fan, 5:14 silhouettes, 6:43 mop, 8:19 phone, 8:43 car, 9:55 snow, 10:55 older variant, 11:02 hug.

## Steps
- [x] 1. Read AGENTS.md, task, STATUS, reference README
- [x] 2. Download video (get-reference.sh OK), ffmpeg 9.0.2 via `pip install --user --break-system-packages imageio-ffmpeg pillow numpy`; path in work/env.sh (FF=...)
- [x] 3. Survey whole video with contact sheets (1 fps) - all 24 sheets viewed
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
- 2:20-4:00 as above; 4:00-5:00 pepper soup, night fan (11PM/2AM/5AM), rice bowl, accidents (plate, goat in kitchen), silhouettes behind curtain ~5:14, bolt on door.
- 5:20-6:30 school bus, report cards (C vs 97), '97 vs 3' dot-grid infographic, bin.
- 6:30-7:30 visitors (red dress+orange headwrap aunt, US neighbour in red dress), mopping ~6:42, N1000 note, door hinge scene, 'The boyfriend' US/Nigeria (Ada in dungarees).
- 8:00-9:00 phone calls with security check, 'Leaving home' suitcases, car (Emma in car window, Mom on kerb), yam/clothes packing.
- 9:00-10:30 newspaper dad, bowl of rice, sweater with heart 'I love you', phone call Mom, socks pile, snow house, 'Motherhood' title.
- 10:30-11:46 desaturated memory look, grandma (older Mom: same rig + grey hair, purple headwrap, wrinkles) ~10:55, hug, 'More from Moralisa' end card.
- Characters seen: Nigerian Mom, Ada (pink polka dot top, two puffs; also teal top/dungarees variants, older teen with braided bun), Dad (green shirt, beard), Aunt (orange head wrap+red dress), US Mom (teal floral, bun), Emma (purple top, red hair; dungarees; red top; school uniform), US boy, Dad-2 (blue). Variants = same rig, new hair/clothes/lines.
