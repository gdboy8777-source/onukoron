# Agent 2: living faces

Status: READY
Round: 7

## Goal
The most important task of the round. Compare `npm run still -- study-face 112 work/s.png` with `npm run still -- match-heads 40 work/h.png`: the same
Nora, drawn in two ways. The study (`src/check/study.tsx`, our own code) is **the new face**. Bring it into `src/face/`, make it work for all people and all
feelings, and then make it better than the study. Read `docs/style/HEAD.md` first: numbers, turn, fit with the hair.

The old curves of skull and face were measured on pictures the user rejected. Replace them; do not adjust them.

## Build, in this order. Save after each
1. **Nora from turn -1 to 1.** Move the face of the study into `Head` / `Face`, with `viewTurn`, `turned` and `widthAt` from `src/shared`. Connect
   what exists: 15 expressions, gaze, blink, lip sync, tears, light from the side (`light`). Eyes, brows and lips as in the study, or better.
   Without its hair the study needs an ear and a clean hairline: draw them.
2. **Side view (2) and back (4)** from the depths in `HEAD.md`: a natural profile, straight nose of normal length (the old one is far too long and
   pointed), the eye seen from the side. A turn from 1 to 2 is short; judge it as a sheet of 12 frames.
3. **The other five**, each with an own shape and own eyes: Sam (jaw, soft stubble), Rosa (gentle wrinkles as soft folds, not lines), Jess,
   Tyler, Leo (child). Then `makePerson`. Skin colours stay as in `cast.ts`; light and shadow tones are calculated from them.
4. **Feelings, stronger and finer**: brows, lids, cheeks and mouth work together and never left and right the same. The reference
   is good at big eyes, a raised brow and a crooked mouth; look how far it goes. All 15 on Nora and Sam as a sheet.
5. Small life: tiny eye movements while someone looks, a swallow, a breath before speaking.

The hair in your renders is the old one and will not fit. That is expected (`HEAD.md`, Fit).

## Acceptance
- [ ] `match-heads` frame 40 and `face-expressions`, before and after, in `reports/agent-2/round-7/`
- [ ] In every view from -1 to 1 both eyes are whole, and the nose stays inside the face
- [ ] `face-spin` as a sheet of 16 frames: every frame is a good drawing
- [ ] 8 of 8 mouth closures, no jumps while turning (the tests)
- [ ] All six faces at a head height of 60 px and of 700 px: readable and beautiful in both
- [ ] `npm run check` and `npm test` pass. A test that asserts the old look may be changed: say which and why
- [ ] `REPORT.md`: what is still weaker than `study-face`, the worst first
- [ ] `clips/` and `showreel.mp4` (AGENTS.md, section 5), with `before` from round 5 or 6
- [ ] `scripts/submit.sh` succeeds. **Submit after items 1 and 2**, then go on and submit again

## Manager review of round 6
Merged, although the session ended before the report. The front view was better, but quarter and side view were not: the far eye was cut off and the nose
too long. Those numbers came from my wrong model sheet, not from you. This round make clips and reel right after item 2.
