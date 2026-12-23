# Agent 1: character structure and movement

Status: READY
Round: 1

## Goal
Study the reference video (`reference/README.md`). Explain how its characters are built and how they move
so precisely that another agent could rebuild it in Remotion (React + SVG) without seeing the
video. Do not build it yet.

## Study
- Body parts, pivot points, layer order, proportions, outline style
- Idle motion, gestures, walk cycle (frames per step, contact and passing poses)
- Timing: easing, anticipation, overshoot, follow-through, held frames
- Whether motion is drawn on every frame, or on twos or threes
- **Reuse:** which parts are shared between characters, and how a variant (older, other
  clothes or hair) is made from the same rig
- Which views exist (front, three-quarter, side) and how a character turns
- How hands hold and pass objects

**Start with these shots:** 0:02 and 2:50 (walk), 0:14 (hand-over), 4:26 (fanning), 6:43 (mopping),
8:19 (phone), 8:43 (two characters interacting), 10:55 (older variant).

## Deliver, in `reports/agent-1/round-1/`
- `REPORT.md`: the report
- `motion.json`: the same values as data, with units in the key names (for example
  `durationFrames`, `angleDeg`), plus the source fps

## Acceptance
- [ ] Whole video surveyed; at least 8 shots, spread across it, studied at native frame rate
- [ ] At least 10 findings with a timestamp and a measured value
- [ ] Each technique has a proposed Remotion method (`spring`, `interpolate`, SVG path, ...)
- [ ] The five techniques that matter most to the look are ranked, with reasons
- [ ] Three weaknesses of the reference that we could improve on
- [ ] `scripts/submit.sh` succeeds

## Manager review
None yet.
