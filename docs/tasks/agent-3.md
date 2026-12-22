# Agent 3: colour, light, camera and transitions

Status: READY
Round: 1

## Goal
Study the reference video (`reference/README.md`). Explain its overall look and how shots are staged
so precisely that another agent could rebuild it in Remotion (React + SVG) without seeing the
video. Do not build it yet.

## Study
- Palette for each scene as hex values, and how it changes with mood
- Light, shadow, gradients, glow, grain, texture, depth and parallax
- Framing, camera moves and easing
- Transitions, on-screen text, and how cuts match the sound

## Deliver, in `reports/agent-3/round-1/`
- `REPORT.md`: the report
- `look.json`: the same values as data, with units in the key names (for example
  `durationFrames`, `angleDeg`), plus the source fps

## Acceptance
- [ ] Whole video surveyed; at least 8 shots, spread across it, studied at native frame rate
- [ ] At least 10 findings with a timestamp and a measured value
- [ ] Each technique has a proposed Remotion method (`spring`, `interpolate`, SVG path, ...)
- [ ] The five techniques that matter most to the look are ranked, with reasons
- [ ] Three weaknesses of the reference that we could improve on
- [ ] Shot list of the whole video: start, end, scene, framing, camera move
- [ ] `scripts/submit.sh` succeeds

## Manager review
None yet.
