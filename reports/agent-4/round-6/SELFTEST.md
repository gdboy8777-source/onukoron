# Self-test of SKILL.md (round 6)

**Task:** a new ~20 s script for the first half of `public/audio/robot.txt`, using `SKILL.md` and `docs/skill/parts.md`, not a copy of the old script.
**Result:** `src/film/scripts/vacuum-first-half.ts`, 6 scenes, 15 shots, 21.9 s, `check-film` says "OK: no warnings",
clip `clips/film-vacuum-first-half.mp4`, sheet `vacuum-first-half-sheet.jpg`. I looked at the sheet of 24 frames (measured: frames 0-1316).

**An honest limit.** I wrote SKILL.md myself after reading `GUIDE.md`, `robot.ts` and the engine, so I was not a blank agent. I could not forget that.
What I could do: write down every moment when SKILL.md alone did not answer the question I had while writing, and repair it. A real blank
agent (round 7) will find more. The places, in the order I met them:

| # | Where I got stuck | What I had to read | What I changed in SKILL.md |
|---|---|---|---|
| 1 | How is a scene's `state` written with words (door opens at a word)? | `robot.ts` scene 1 | Section 5: "Field syntax" with `state`, `held`, `gaze`, `turn`, `props` |
| 2 | Does the first scene need `start`? Where do `sounds` go? What does `end` do? | `narration.ts` | Section 5: first scene is 0, `end`, `sounds` at the top level (I first put `sounds` inside a scene; the type checker caught it) |
| 3 | A robot next to a person hides behind the legs, although its `y` is bigger | `Film.tsx` (props are always drawn first) | New engine flag `front: true` on a prop; written in SKILL.md section 5 |
| 4 | What `y` has a robot on the floor, and which scale? | `robot.ts` (`FLOOR_ROBOT = 978`, `R = S / 0.62`) | Section 5 says 978 and the scale rule |
| 5 | `npm run check` fails on an unused import | tsc message | Section 5 says so |
| 6 | The outfit names for a new person (`pajamas`, `slippers`, `uniform`) | `src/shared/types.ts` | `docs/skill/parts.md`: outfit list (fixed to the real names) |
| 7 | Which frame is "last frame" for `sheet`? | `check-film` prints it now ("last frame 1316") | Section 1 command list uses `<lastFrame>`; `check-film` prints the number |
| 8 | pip refused to install (system Python, PEP 668), and the engine ffmpeg has no `fps`/`tile` filters | error text | Section 1: `--user --break-system-packages`, use the pip ffmpeg for sheets |

**What went well (measured):** no frame number typed except 0; one registration line; `check-film` found no sync problem; the first render of the
sheet took 25 s for 24 frames; the whole 21.9 s film renders in about 4 minutes at scale 0.67.

**What a viewer sees that SKILL.md does not yet prevent (estimated, from the sheet):**
- Tyler's close-up (frame 343) crops the top of his hair; `check-film` did not warn (head box is estimated, hair is taller). Fixed in the warning code later.
- The "slipper" is a pink fan shape; the prop needs a better drawing (not my area: props are in `src/film/props.tsx`, mine, see round plan).
- The grandmother in the chair looks awake and smiling in the "Nobody told Grandma" shot; `expressions` `neutral 0.2` is not "asleep". There is no
  sleeping face yet (Agent 2's area): requested in the report.
