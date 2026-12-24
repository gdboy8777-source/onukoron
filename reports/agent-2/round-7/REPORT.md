# Agent 2, round 7: living faces

## Summary
The face of `study-face` is now the real face of everybody: `Head` and `Face` draw skull, ears, brows, eyes, nose, mouth, soft folds and tears from numbers
in the style of the study (soft volume, hairs in the brows, strands in the iris, lips with a gradient). It works from turn -4 to 4: a quarter view shows the
face 0.6 of a step round (both eyes whole, nose inside the face), a true side view and the back are drawn from the depths of `HEAD.md` and blend with the
quarter view. All 15 feelings, gaze, blink, lip sync, tears and `light` are connected; the old curves of skull and face are gone.

## What I delivered
- `src/face/model.ts`: the head of one person as numbers: ring of 26 points (front), the same ring in profile and from behind, eye/brow/nose/mouth/ear numbers, colours calculated from `cast.ts` skin tones, and `viewOf` (the turn) and `eyeFit`.
- `src/face/Face.tsx`, `eyes.tsx`, `parts.tsx`, `profileMouth.tsx`, `Head.tsx`: the new drawing (rewritten; the old `geometry.ts` stays only because `src/hair` imports it).
- `src/face/state.ts`: small life: tiny eye jumps and drift, a swallow every 7-15 s, a breath in before speech (`breath`).
- `src/face/portrait.test.ts`: new test (see below). New demos: `face-feelings-pair` (15 feelings on Nora and Sam), `face-size-small`, `face-size-big`.
- `reports/agent-2/round-7/`: `before-heads-40.jpg`, `after-heads-40.jpg`, `clips/`, `showreel.json`, `showreel.mp4`.

## Findings / design
- The turn is a blend of points with the same order, so nothing jumps (measured: no outline point moves more than 14 units between two steps of 0.05 turn from -4 to 4; test).
- The edge of the face turns like an ellipse (depth 0.8 of the half width), not like a flat mask; otherwise the far eye is cut at the quarter view (measured on frame 376 of `face-spin`, first try). A big eye is shrunk so its outer corner stays inside the face (`eyeFit`; Leo's eyes failed the test before this).
- In the side view the eye is a narrow wedge (width 0.44, height 0.84) pushed back by 8 units, with the iris at the front; the profile of lips is the old `ProfileMouth` (kept).
- Each person has an own shape from `skull`, `features`, `age`, `figure`: Sam has a squarer jaw and stubble, Rosa soft cheeks and soft folds (dark band with a light edge, never a hard line), Jess a narrow face and high eyes, Tyler a lean one, Leo round cheeks, low big eyes and almost no folds. Estimated from the sheet `face-people` and `face-feelings-pair`.
- Left and right are never the same: crooked mouth (a little by nature, more when one brow is higher), small difference of the two eyes and brows.
- Small heads (outline > 5 in head units, about under 130 px): no pores, iris fibres, brow hairs, lashes. Looked at 60 px and 700 px (`face-size-small`, `face-size-big`): all six read well.

## How I checked it
- `npm run check`: all demos render. `npm test`: all test files pass, including the lip-sync tests (8 of 8 mouth closures) and the new `portrait.test.ts` (eyes whole and nose and mouth inside the face from -1 to 1 for 8 people; no jumps from -4 to 4; ring, profile and back have the same number of points).
- Looked at full size: `match-heads` frame 40 (before/after in this folder), `face-spin` frames 0-480 as a sheet of 16 and zoomed frames 376 and 400, `face-expressions` frame 120, `face-people` frame 60, `face-feelings-pair` frame 70, `match-face` frame 40.
- Tests changed: none had to be changed; `outline.test.tsx` still passes but now only checks the old geometry that the hair uses (it no longer tests the new face; `portrait.test.ts` does).

## Not done / known problems (worst first, compared with `study-face`)
1. The hair is the old one (expected): it covers the far side of the face and the forehead, so the head looks smaller and the quarter view loses its far eye behind the hair.
2. Side view: the eye is still a little thin and flat; the study has no side view to compare. The turn from 1 to 2 is smooth in the sheet but the near cheek is a bit flat in the middle frames (turn about 1.5).
3. The neck is a plain rectangle (agent 1's) and meets the new chin hard.
4. Stubble of Sam is a soft two-step tint, not individual hairs at large size.
5. The 15 feelings are stronger and asymmetric, but the reference's very wide eyes and crooked grins go further; fear and surprise are the closest.
6. Ears are simple; the hair of the other agent will decide whether they show.
7. Item 5 (small life) is in: eye jumps, swallow and breath were checked in numbers and in the sheets, but not as a slow close-up clip.

## Requests to manager
- `src/hair/` should stop importing `../face/geometry` when the new hair is merged; then `geometry.ts`, `eye.tsx`, `mouthView.tsx`, `outline.test.tsx` can be deleted.

## Suggested next step
Fit the new hair on the new skull (the `ring`, `profile` and `back` arrays of `modelOf`), then look again at the side view with real hair.
