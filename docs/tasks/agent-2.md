# Agent 2: build the face and English lip sync

Status: READY
Round: 2

## Goal
Build a reusable `Face` in `src/face/`: expressive, alive, and speaking in time with English
audio. Read `docs/SPEC.md`, your round 1 report, and `FaceProps` in `src/shared/types.ts`.

## Build
1. `Face.tsx`, exported from `src/face/index.ts`, implementing `FaceProps`. It draws brows,
   eyes, lids, nose, mouth, cheeks, creases and wrinkles, but **not** the head shape or hair.
2. All 8 expressions, blended from keyframes, with `intensity`.
3. One mouth with a dark inside, teeth and tongue that morphs between the 8 mouth shapes.
4. Blinks from `seed`; gaze; `turn` that slides and slightly narrows the features.
5. `listening`: small nods of the features, brow and gaze changes. Never frozen.
6. Lip sync from `cues`:
   - `npm run cues -- public/audio/<name>.wav` already makes Rhubarb cues from speech plus a
     `.txt` with the words. Map shapes A-H and X to our mouth shapes.
   - Closed sounds (m, b, p) must really close. Very short cues need smoothing, but smoothing
     must not remove a closure.
   - Speech combines with the expression: an angry line keeps angry brows and mouth corners.

Test line, already in the repo: `public/audio/test-line-en.wav`, with `.txt`, `.cues.json` and
`.closures.json` (approximate times of every m, b and p, from the voice generator).

## Demos, in `src/face/demos.tsx` (replace the starter)
`face-expressions` (all 8 on one frame), `face-talk` (the test line with its audio, 600 frames),
`face-listen`, `face-turn`. Use `PlaceholderHead`, and show at least two cast members.

## Acceptance
- [ ] `npm run check` passes, and all four demos render
- [ ] Each expression is recognisable with the labels hidden
- [ ] A test (`src/face/lipsync.test.ts`, run with `npx tsx`) shows, for every entry in
      `.closures.json`, that the mouth is closed at some frame within 4 frames of the interval,
      and prints how many passed
- [ ] The mouth never changes fully in one frame
- [ ] At turn -1 and 1 no feature leaves the head outline
- [ ] `face-talk` rendered as video with sound, and compared frame by frame around three closures
- [ ] One contact sheet per demo saved as `reports/agent-2/round-2/<demo>.jpg`
- [ ] `REPORT.md` has a short usage example and an honest list of what still looks weak
- [ ] `clips/` and `showreel.mp4` made for the user (AGENTS.md, section 5). If your session is
      running out, submit without it and say so; the manager will make it
- [ ] `scripts/submit.sh` succeeds

## Manager review
None yet for round 2. Round 1 accepted. The blink timing was confirmed. The lip-sync evidence
was weak and most angles were estimates, so tune by eye and rely on the test above.
