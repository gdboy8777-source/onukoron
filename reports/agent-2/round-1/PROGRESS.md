# Progress: agent 2, round 1

State: IN PROGRESS

The next session knows only what is written here. Update this file before every save.

## Next step
face.json is written and valid. Write REPORT.md (copy reports/REPORT_TEMPLATE.md structure), save, then run scripts/submit.sh 2 "Face and expressions study". Source: notes-raw.md and face.json hold all numbers.

## Steps
- [x] 1. Download reference video to work/reference.mp4 and get a recent ffmpeg
- [x] 2. Survey whole video (contact sheets, 1 fps)
- [x] 3. Study the named shots at 60 fps: 0:26, 2:14, 2:26, 3:14, 5:02, 6:07, 8:31, 10:55
- [x] 4. Study extra shots across the video (blink, listening, head turn)
- [x] 5. Write face.json (values with units in key names, source fps)
- [ ] 6. Write REPORT.md (10+ findings with timestamps, Remotion method per technique, top 5 ranked, 3 weaknesses)
- [ ] 7. Final save, then scripts/submit.sh 2

## Where things are
- reports/agent-2/round-1/PROGRESS.md: this file
- work/: video, frames (never uploaded)

## Problems and errors
(none yet)

## Decisions
- Token passed only through the GH_TOKEN env var; clone used a temporary http.extraheader so it is not stored in .git/config.

- Audio/mouth sync was measured with ffmpeg audio at 48 kHz (800 samples per frame) against mouth-crop pixels; frame-difference series came from work/shot.py (not uploaded).
- Shots studied: 0:26, 2:14, 2:26, 3:14, 5:02, 6:07, 8:31, 10:55 at 60 fps (sheets every 1-3 frames; crops for faces).
