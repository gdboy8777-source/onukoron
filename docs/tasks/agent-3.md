# Agent 3, round 1: colour, light, camera and transitions

Status: WAITING (reference video not added yet)
Branch: `agent-3/round-1`

## Goal
Study the reference video and explain its overall look and how shots are staged so precisely that another agent
could rebuild it in Remotion (React + SVG) without seeing the video. Do not build it yet.

## Study
- Palette for each scene as hex values, and how it changes with mood
- Light, shadow, gradients, glow, grain, texture, depth and parallax
- Shot list: start, end, framing, camera move and easing
- Transitions, on-screen text, and how cuts match the sound

## Deliver
- `reports/agent-3/round-1.md`: the report
- `reports/agent-3/look.json`: the same values as data, with units in the key names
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
