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
- **Reuse:** list every set (living room, kitchen, hallway, ...) and how one set yields many
  framings and a night version
- Graphics: chapter titles, map, clock, papers, phone, photos
- The rhythm of cuts: average shot length, and when a cut is a punch-in on the same set

**Start with these shots:** 1:02 (map), 1:50 and 4:38 (chapter titles), 4:02 (steam, title graphic),
4:26 and 9:19 (night), 5:14 (silhouettes), 9:55 (snow), 10:43 (memory look).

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
- [ ] `scenes.json`: every scene of the whole video with start, end, set, characters, chapter
- [ ] List of detected cuts (`select='gt(scene,0.25)',showinfo` in ffmpeg finds about 326), with
      average shot length per chapter
- [ ] `scripts/submit.sh` succeeds

## Manager review
None yet.
