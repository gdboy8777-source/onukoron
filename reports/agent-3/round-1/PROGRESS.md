# Progress: agent 3, round 1

State: IN PROGRESS

The next session knows only what is written here. Update this file before every save.

## Next step
Step 3-4: write `reports/agent-3/round-1/build_scenes.py` (scene list by hand from the survey, snapped to cuts), run it to make scenes.json. Then measure the key shots (needs `pip install --break-system-packages pillow numpy opencv-python-headless imageio-ffmpeg`; ffmpeg path is in work/env.sh after step 1).

## Steps
- [x] 1. Video downloaded (scripts/get-reference.sh worked) + ffmpeg v9 via imageio-ffmpeg (pip needs --break-system-packages)
- [x] 2. Whole-video survey: 24 contact sheets (1 frame/s, sheet N = seconds (N-1)*30 .. N*30, cell index = second)
- [x] 3a. Cut detection run: exactly 326 cuts at scene>0.25 (scaled to 480 px). List lives in work/cuts.log (lost with session; re-run: ffmpeg -i work/reference.mp4 -vf "scale=480:-1,select='gt(scene,0.25)',showinfo" -an -f null -  takes ~4.5 min)
- [ ] 3b. cuts.json + avg shot length per chapter (in report)
- [ ] 4. Study named shots at native fps: 1:02, 1:50, 4:38, 4:02, 4:26, 9:19, 5:14, 9:55, 10:43
- [ ] 5. Extra shots (>= 8 total spread over video)
- [ ] 6. scenes.json, look.json, REPORT.md
- [ ] 7. save, then submit

## Where things are
- reports/agent-3/round-1/PROGRESS.md: this file

## Survey facts (from contact sheets, measured at 1 s resolution)
- File has 12 embedded YouTube-style chapters (0-70-173-241-309-343-431-481-516-570-596-673-707 s) but they do NOT match the on-screen chapter cards. Video is 707 s (11:47), 60 fps, 1920x1080.
- On-screen white lower-left caption cards (approx start, s): The sleepover 110, Shopping 174, Sick days 201, Accidents 277, School 325, Report cards 344, Visitors 387, The door 432, The boyfriend 479, Leaving home 516, The phone call 570, Motherhood 596. In-scene title graphics: "African Mom"/"American Mom" 67-69, "Nigerian Pepper Soup" 241-245.
- Manager table corrections: hallway-with-goat is at ~0:32 (not 0:02); remote handover at ~0:40-0:44 (not 0:14). 1:02 map, 1:50, 4:02, 4:26, 4:38, 5:14, 5:26, 9:19, 9:31, 9:55 all confirmed.
- Sets: US = exterior street (houses 24/26), kitchen_us (teal cabinets, window, fridge with "Mom & me" drawing), emma_bedroom (planet poster), emma door/hall, supermarket, car, school street. Nigeria = living_ng (Lagos bus poster, bridge window, teal sofa, corridor with plant table), hallway_ng (doors, goat), kitchen_ng (brown cabinets, white tile, orange curtains), ada_bedroom (checked blanket), bus_ng, yam market, primary school street.
- Memory/desaturated look with vignette: ~603-612 and ~620-625, ~642-650 (to confirm by frame).
- Cyan flash on left edge of frame at ~27 s (glitch or wipe) to check.

## Problems and errors
- read_file tool can only see files under /app; copy PNGs to /app/.viewer/ to look at them (delete afterwards, not part of repo).
- pip needs --break-system-packages.

## Decisions
- Scenes in scenes.json are hand-listed from the 1 fps survey and snapped to the nearest detected cut within 1 s; each scene = one continuous set/location block (several shots).
