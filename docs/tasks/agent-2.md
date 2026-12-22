# Agent 2: face and expressions

Status: READY
Round: 1

## Goal
Study the reference video (`reference/README.md`). Explain how its characters' faces show emotion and speech
so precisely that another agent could rebuild it in Remotion (React + SVG) without seeing the
video. Do not build it yet.

## Study
- Each expression as a set of parts: brows, eyelids, pupils, mouth, head tilt
- How one expression changes to another: order of parts, duration, easing
- Blinks: length, frequency, what triggers them; where the eyes look
- Mouth shapes used for speech and how closely they follow the audio

## Deliver, in `reports/agent-2/round-1/`
- `REPORT.md`: the report
- `face.json`: the same values as data, with units in the key names (for example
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
