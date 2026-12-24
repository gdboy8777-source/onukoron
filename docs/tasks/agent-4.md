# Agent 4: a new film from a new narration, speed, SKILL.md

Status: READY
Round: 8

## Goal
The test of the product: you get a narration nobody has worked with and direct the film with `SKILL.md`. The story is ready: `public/audio/basement.wav`, `.txt`, `.words.json`, `.cues.json` (58 s; checked
by the manager). Nora drives her sister Jess through the night, and there is a surprise at the diner. A quiet, strange comedy: serious faces, long looks.

## Build, in this order. Save after each
1. **`film-basement`** (`src/film/scripts/basement.ts`). At least 20 shots, four fifths of the time medium or closer. Places: `bedroom` (the phone rings), `car` (night, `state: { speed, rain }`), `diner` (night). Quoted lines
   get moving lips. The three pictures that must work: Jess wet and silent in the car; Tyler outside the window in the rain, seen past Nora's shoulder; the third cup pushed across the table. New things
   you need (cup that slides, suitcase, plate): draw them in `src/film/` as props. Nora's thoughts (noises in the pipes, missing cheese) are two quick pictures of their own: funny inserts.
   Agent 3 improves car and diner at the same time: use names and `state`, no positions of their furniture that you did not look up.
2. **Repair in the two old films** what the new framing left: `film-robot` 2026-2300 holds the same officer for 4 seconds, cut to what he sees and to Rosa; close-ups of one person leave half of the picture empty: move
   the head nearer to the middle (look room 0.18 instead of 0.33), or show the other person's shoulder.
3. **`SKILL.md`**: rewrite the chapter on shots with the helpers of round 7, add the 12-row table "sentence, feeling, shot, action", the rule "everything is drawn by code, never AI pictures or videos", and everything
   you had to find out in item 1.
4. **Speed.** You measured that the rim filter costs 68 of 176 ms a frame. Draw the rim light without a filter over the whole picture, or only over the people's area. Then the next most expensive layer.

## Acceptance
- [ ] `clips/film-basement.mp4` whole, with sound; `check-film` without warnings; every picture arrives with its word
- [ ] A sheet of 30 frames of the new film; you looked at 10 full-size frames
- [ ] Time of 120 frames of `film-thursday`, before and after, same machine
- [ ] `npm run check` and `npm test` pass. A test that asserts the old look may be changed: say which and why
- [ ] Looked at `film-thursday` and `film-robot` as sheets **and at three full-size frames of each**: that is what the user sees
- [ ] `REPORT.md`: what a viewer would still find odd, the worst first
- [ ] `clips/` and `showreel.mp4` (AGENTS.md, section 5), with `before` from round 7
- [ ] `REPORT.md` also for round 7 (framing), which was not submitted
- [ ] `scripts/submit.sh` succeeds. **Submit after item 1**, then go on and submit again

## Manager review of round 7
Your session ended before the submission; the manager merged your branch. Framing by name changed the films more than anything else: thursday went from 44% to 79% of the time in medium or
closer. Repaired: a child on a high chair was framed too low (`headOf`). `speed` and `rain` are now known states.
