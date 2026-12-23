# Progress: agent 1, round 1

State: IN PROGRESS

The next session knows only what is written here. Update this file before every save.

## Next step
Step 7: write REPORT.md (copy structure of reports/REPORT_TEMPLATE.md; numbers are in motion.json). Then step 8: save and run scripts/submit.sh 1 "Character structure and movement study".

## Steps
- [x] 1. Read AGENTS.md, task, STATUS, reference README
- [x] 2. Download video (get-reference.sh OK), ffmpeg 9.0.2 via `pip install --user --break-system-packages imageio-ffmpeg pillow numpy`; path in work/env.sh (FF=...)
- [x] 3. Survey whole video with contact sheets (1 fps) - all 24 sheets viewed
- [x] 4. Study shots at 60 fps: 0:02, 2:50 (walk), 0:14 (hand-over), 4:26 (fan), 6:43 (mop), 8:19 (phone), 8:43 (two characters), 10:55 (older variant)
- [x] 5. Study extra shots across the video (need >= 8 shots total, spread out)
- [x] 6. Write motion.json (saved)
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

## MEASURED DATA SO FAR (60 fps source; tools: work/analyze.py, work/track.py - work/ is lost, numbers kept here)
- Cadence: consecutive-frame mean abs diff is >0.12 on ~99% of frames in every shot tested (0:02, 0:14, 2:44-2:50, 4:26, 5:14, 6:42): motion is on ones (60 distinct poses/s), NOT on twos/threes. Few exact holds (4.5% of frames in mop shot <0.12, all at turnarounds of slow motion).
- 0:02-0:03.4 hallway: Ada leaps over goat, ~1.0 s airborne arc (every-2nd-frame strip shows 30 poses), camera pans with her; cut at 3.40 s (frame 84, diff 70).
- 0:14-0:15.9 remote hand-over (close-up): remote static 30 frames (0.5 s), slide starts ~frame 32 (14.53 s), ease-out (fast start, slow end) ~44 frames, reaches Ada's hand ~frame 76 (15.27 s), held until cut at 15.92 s (frame 115). Remote vertical travel at 640x360 scale: 133 -> 212 -> 167 px (dips then rises = arc).
- 2:44-2:50 hallway walk (Ada, side view): cuts at 164.67 165.42 166.62 167.38 168.62 169.10 169.57 (shots 0.5-1.25 s each). Stride (same foot to same foot) = 22-23 frames (0.375 s, 2.67 strides/s), step = ~11.3 frames; torso vertical bob 27-28 px of 360 (7.6% of frame height) with alternating big (28 px) and small (~13 px) dips = 2 contacts per stride of unequal depth; jeans bbox width 67-103 px of 640 (leg spread); Ada screen speed 294 px of 640 in 68 frames (4.3 px/frame @640 = ~780 px/s @1920), stride length ~97 px @640 (~0.75 of her body height).
- 4:26-4:29 night fan: fan centroid x 347..437 of 640 (90 px, 14% width), sinusoid period ~78-80 frames (1.3 s), y 212..223 (11 px) at double frequency (arc), smooth ease-in-out; shot ends in a cross-dissolve at ~4:29.
- 6:42-6:43.6 mopping: body sway x 424..431 of 640 (7 px), period 51 frames (0.85 s), vertical 2 px; camera static.

- CORRECTION: 3:25 is the US 'Sick days' bedroom scene (Emma in bed, Mom brings juice), not shopping (shopping is ~3:02-3:15). 5:14 silhouettes: frame-diff numbers only, strip not viewed.
- Shots studied with strips + 60 fps numbers: 0:02, 0:14, 2:44-2:50, 3:25, 4:26, 6:42, 8:19, 8:43, 9:55, 10:55, 11:02 (11 shots) + numbers-only 5:14 + full-res frames at 0:00.5, 1:38, 2:07 (electricity bill hands).
- More measured: fan->kitchen cross-dissolve ~13 frames; snow shot: motion eases to rest over 13 frames then hard cut, next shot holds ~10 frames then eases in over 5 frames; Mom standing idle: dress centroid moves <=3px of 360 in 2.2 s, 43% of frames nearly unchanged.
