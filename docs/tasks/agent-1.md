# Agent 1, round 1: character structure and movement

Status: WAITING (reference video not added yet)
Branch: `agent-1/round-1`

## Goal
Study the reference video and explain how its characters are built and how they move so precisely that another agent
could rebuild it in Remotion (React + SVG) without seeing the video. Do not build it yet.

## Study
- Body parts, pivot points, layer order, proportions, outline style
- Idle motion, gestures, walk cycle (frames per step, contact and passing poses)
- Timing: easing, anticipation, overshoot, follow-through, held frames
- Whether motion is drawn on every frame, or on twos or threes

## Deliver
- `reports/agent-1/round-1.md`: the report
- `reports/agent-1/motion.json`: the same values as data, with units in the key names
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
