# Agent 2, round 1: face and expressions

Status: WAITING (reference video not added yet)
Branch: `agent-2/round-1`

## Goal
Study the reference video and explain how its characters' faces show emotion and speech so precisely that another agent
could rebuild it in Remotion (React + SVG) without seeing the video. Do not build it yet.

## Study
- Each expression as a set of parts: brows, eyelids, pupils, mouth, head tilt
- How one expression changes to another: order of parts, duration, easing
- Blinks: length, frequency, what triggers them; where the eyes look
- Mouth shapes used for speech and how closely they follow the audio

## Deliver
- `reports/agent-2/round-1.md`: the report
- `reports/agent-2/face.json`: the same values as data, with units in the key names
  (for example `durationFrames`, `angleDeg`) and the source fps

## Acceptance
- [ ] Watched the whole video; every shot is covered or listed as not covered
- [ ] At least 10 findings with a timestamp and a measured value
- [ ] Each technique has a proposed Remotion method (for example `spring`, `interpolate`, SVG path)
- [ ] The five techniques that matter most to the look are ranked, with reasons
- [ ] Three weaknesses of the reference that we could improve on
- [ ] JSON file parses; `scripts/submit.sh` succeeds

## Manager review
None yet.
