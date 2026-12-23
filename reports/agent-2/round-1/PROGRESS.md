# Progress: agent 2, round 1

State: IN PROGRESS

The next session knows only what is written here. Update this file before every save.

## Next step
Shots studied so far: 0:26, 2:14, 2:26, 3:14, 5:02, 6:07, 8:31, 10:55 (see notes-raw.md). Next: detail crops (anger brow, head turn, blink frequency), then face.json and REPORT.md.

## Steps
- [x] 1. Download reference video to work/reference.mp4 and get a recent ffmpeg
- [x] 2. Survey whole video (contact sheets, 1 fps)
- [ ] 3. Study the named shots at 60 fps: 0:26, 2:14, 2:26, 3:14, 5:02, 6:07, 8:31, 10:55
- [ ] 4. Study extra shots across the video (blink, listening, head turn)
- [ ] 5. Write face.json (values with units in key names, source fps)
- [ ] 6. Write REPORT.md (10+ findings with timestamps, Remotion method per technique, top 5 ranked, 3 weaknesses)
- [ ] 7. Final save, then scripts/submit.sh 2

## Where things are
- reports/agent-2/round-1/PROGRESS.md: this file
- work/: video, frames (never uploaded)

## Problems and errors
(none yet)

## Decisions
- Token passed only through the GH_TOKEN env var; clone used a temporary http.extraheader so it is not stored in .git/config.
