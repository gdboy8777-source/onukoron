# Agent 2, round 3: three different people, clearer speech

## Summary
The face now draws Nora, Leo and Rosa as three different faces (eye size and shape, lids, brows, lashes, nose, lips, feature height, freckles, age lines), all computed from `design.features` and `design.age`. The resting face is friendly, `sideEye` is awake, speech opens the mouth about 1.8 times wider (and the jaw side follows), the head turn is a real 3/4 view built from a rotation of a round head, and the eyes have a lower lid, a soft lid shadow and pupils that meet on a near point. `speechStress(cues, frame)` is exported. `npm run check` passes with every demo, `combined-*` included, and both old tests still pass (8 of 8 closures; 0 of 960 faces outside the head).

## What I delivered
- `src/face/look.ts`: one `Look` per design from `features` + `age`: eye size, iris, brow thickness and softness, lashes, heavy lids, lower-lid thickness, nose size, lip thickness and width, feature heights (children's features sit lower and wider), freckles (child).
- `src/face/turn.ts`: the 3/4 maths. Each feature has a depth, and is moved to `x*cos(yaw) + depth*sin(yaw)` and squeezed by the slope of that curve (yaw 41 degrees at turn 1).
- `src/face/Face.tsx`: rewritten around those two. Eyes, nose, mouth, brows, cheeks, jaw lines.
- `src/face/mouth.ts`: left and right half-widths (so the mouth follows the curve of a turned head); bigger open shapes; `MOUTH_REST`, the friendly resting mouth.
- `src/face/expressions.ts`: new neutral and sideEye.
- `src/face/lipsync.ts`: bigger opening, driven by stress, with a soft limit; upper lip takes 30% of the extra, the jaw 70%.
- `src/face/stress.ts`: `speechStress`. `src/face/index.ts` exports it.
- `src/face/measure.ts`: measures the mouth opening on the test line (`npx tsx src/face/measure.ts`).
- `src/face/lipsync.test.ts`: 7 new checks (opening, rests rest, stress). `src/face/outline.test.tsx`: now also prints which shape is the closest to the edge.
- `src/face/demos.tsx`: new demo `face-people`. The other demo ids are unchanged.
- Contact sheets: `face-people.jpg` (5 moments; colour row and grey row), `face-people-rest.jpg` (one full-size frame), `face-expressions(.jpg, -plain.jpg)`, `face-talk.jpg`, `face-listen.jpg`, `face-turn.jpg`, `combined-talk.jpg`, `combined-sets.jpg`, `combined-walk.jpg`, `compare-wide-talk-before-after.jpg`.
- `clips/`, `showreel.json`, `showreel.mp4` for the user.

## Findings / design
1. **Different faces.** Numbers used (all in `cast.ts`, unchanged): Leo eyes 1.2 and iris 1.15 give an eye 41 px wide and 37 px tall (Nora 36 x 27, Rosa 34 x 22; half sizes, at rest); Leo has no lash points (lashes 0.3), soft light brows, a button nose (0.8) and freckles. Rosa has heavy lids (the upper lid always covers 12% more and shows a fold), a long nose (1.15), thin lips (0.85 makes the lip thickness 0.76 x), light grey brows, and eye bags and laugh lines. Nora has three lashes and a flick on each eye, full lips (1.18 x) and darker brows. Children's eyes sit 15 px lower and 7 px wider than an adult's. **Measured:** `face-people.jpg`, bottom row: one flat grey for skin, hair, eyes and lips, and the three are still told apart by eyes, brows, nose and lips (**estimated by eye**, no automatic test).
2. **Friendly at rest.** The old grumpy look came from brow geometry: the inner end sat 9 px lower than the outer end at rest. Now the brows are level, inner ends 2 px up, the eyes a little open and lifted, the mouth corners 4.5 px up (`MOUTH_REST`). Rosa's frown lines (glabella) are almost gone at rest; her forehead lines are lighter. `sideEye`: lids 10% (was 42%), one brow up, the iris all the way to the corner.
3. **Bigger speech.** See the table. In the wide shot (`compare-wide-talk-before-after.jpg`, frame 50, zoom 1) the mouth was a small slot and is now an open mouth that can be seen from across the room. The jaw side follows: the mouth moves down by 12% of the opening (up to 9 px), the jaw lines and chin shadow move with it.
4. **Head turn.** At +-1 the nose points to the side, the far eye is 33% narrower and partly hidden behind the nose bridge (it is clipped by the bridge line), the far brow is shorter, the mouth is narrower on the far side, the near cheek has a faint line and the far cheek is shaded. Features travel up to about 75 px (was 40 px). It is more than the 10% in SPEC, because the task asked for a 3/4 view; the character's head outline does not turn.
5. **Eyes.** The lower lid is a band 3-5.5 px thick (child to elder) with a soft edge; a soft shadow lies under the upper lid; the sclera is shaded to its corners and has a tear duct; a lid fold above the lashes gets deeper for heavy lids; pupils lean 4 px towards the nose (more when looking down), and go parallel when looking far to the side. Wide eyes (surprise) look round, not cut out: see `face-people.jpg`, "surprise".
6. **`speechStress(cues, frame, cuesStartFrame = 0)`**. It is **estimated from the mouth shapes**, not from the loudness of the audio: open vowels (D) count most, then C, H, E, F, G, B; it is averaged over about 80 ms, compared with the voiced part of the 1.2 s around, and long vowels get extra. On the test line: 0 in pauses and closures, about 0.3 on ordinary sounds, peaks up to 0.96, above 0.7 on 89 of 608 frames (15%). Round 4 can nod when it rises above 0.7.

### Mouth opening on the test line (measured, `src/face/measure.ts`, neutral expression, inner lip gap in head px)
| | Before | After |
|---|---|---|
| Average over frames with the mouth open | 18.7 px | **34.4 px** (1.84 x) |
| Average over all speaking frames | 16.7 px | 30.7 px |
| Largest | 38.4 px (frame 204) | **69.5 px** (frame 310) |
Raw output: `baseline.txt` and `after.txt`.

## How I checked it
| Check | Result |
|---|---|
| `npm run check` | passes: all demos render, `face-people` and `combined-talk`, `combined-sets`, `combined-walk` included |
| `npx tsx src/face/lipsync.test.ts` | **8 of 8 closures**, same for the 7 other expressions; largest mouth change in one frame 50% of the range (limit 75%); the mouth is closed on 41 of 41 frames inside the 4 long pauses; 7 new checks pass (see `test-results.txt`) |
| `npx tsx src/face/outline.test.tsx` | 960 faces (5 turns x 3 characters x 8 expressions x 8 frames): **0 outside the head**, smallest margin 7.2 px (was 12.1 px; the shouting mouth with the jaw down, turn -1, Nora, frame 515). I found one failing shape first (the chin shadow, -8.9 px) and one at 0.7 px (a cheek line); both were moved |
| Looked at | `face-people` stills at rest and in surprise, `face-turn` at +-1 at full size, `combined-talk` frames 0-599 and a close-up at 205, and the before/after wide shot |
| Rendered video | clips with `npm run video` (7.2 MB together); `showreel.mp4` with `npm run reel`: 49.5 s, 3.7 MB, 1280x720, 5 items; I looked at five frames of it (title, items, the weak/next page) |

## Not done / known problems (honest list)
- The faces are only 3 people because the 3 designs differ; a fourth person would use the same code but I have not tried it.
- **The turn only changes the face.** The head outline and hair do not turn, so at +-1 the far eye sits close to the head edge and the face can look like a mask on a ball. That needs the character (Agent 1) to turn the head shape too.
- The bridge clip makes a hard vertical cut on the far eye and brow. It reads as the nose in front, but a soft cut would be better.
- The eyes are still simple shapes. Wide eyes are better but the white is a plain lens.
- The mouth of a loud vowel (60-70 px) is large next to the small head in a wide shot. It is what the task asked for, but the loudest vowel can look like a yawn: the stress curve is estimated from mouth shapes, not from the audio.
- The mouth changes faster than before (largest change in one frame 50% of the range, was 31%). Still below the limit; it is a result of the bigger opening.
- Rosa's and Nora's jaw lines are faint on purpose; at zoom 1 they are hardly visible.
- No tongue-tip/L shape yet; the mouth gap on worry never opens.
- Both tests were written by me. The grey-version check is by eye.

## Requests to manager
- Numbers: I used `cast.ts` unchanged. If you want stronger differences, I would use: Leo `eyes 1.25, brows 0.6, lashes 0`, Rosa `eyes 0.85, lips 0.8`. Then also set Rosa `wrinkles` to 0.65: at 0.8 her face reads older than the hair shows.
- Agent 1: please let the head outline and hair follow `turn` (narrower on the far side) so the 3/4 face is not a mask on a round head. Face features sit at `x*cos(yaw) + depth*sin(yaw)` with yaw 0.72 rad at turn 1 (`src/face/turn.ts`), so a head that narrows by `cos(yaw)` = 0.75 fits.
- `speechStress` is exported from `src/face/index.ts`; `src/film/` can use it for nods.

## Suggested next step
Make the head turn together with the face (Agent 1's head shape), then use `speechStress` for head nods and hand beats in round 4.
