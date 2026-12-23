# Agent 4, round 6: SKILL.md, the director's warnings, speed, better shots (first submission)

## Summary
First submission, after items 1 and 2 of the task. `SKILL.md` (about 150 lines) lets an agent go from narration to film; I tested it by directing
the first half of the robot story again from scratch (21.9 s, `film-vacuum-first-half`). The film engine now has a registry
(`src/film/scripts/index.ts`), one check command (`npx tsx src/film/check-film.ts <name>`) and the director's warnings in plain words.
Speed and the weak shots are not done yet (see "Not done"); they are the next submission.

## What I delivered
- `SKILL.md`: the director skill. `docs/skill/parts.md`: all part names, tables, how to add a prop, person or sound. `examples/README.md`: links.
- `src/film/director.ts`: warnings for a head cut by the frame (sides and top/bottom), two people overlapping, a shot over 6 s with nothing changing,
  nothing new for 4 s, a cut that is not within -6..+3 frames of its word.
- `src/film/check-film.ts`, `src/film/scripts/index.ts` (one line registers a film as `film-<name>`), `src/film/scripts.test.ts` (runs for every film).
- `src/film/scripts/vacuum-first-half.ts`: the self-test film. `reports/agent-4/round-6/SELFTEST.md`: where SKILL.md was unclear and what I changed.
- Engine: props have `front: true` (drawn in front of people; before this a robot at a person's feet always hid behind the legs).
- `film-thursday`: Jess and Sam no longer overlap in the doorway (Jess x 1770 -> 1710, Sam x 1860 -> 1850): the warning that found it is now silent.
- `reports/agent-4/round-6/bench.mjs`: the speed bench.

## Findings / design
- The overlap warning found exactly the doorway of `film-thursday` (scene "door", 90 px apart where 114 are needed) (measured).
- The head warning finds the "why" shot of `film-robot` (Nora's head cut by the top edge, scene frame 0:03.9) (measured), and with the first threshold
  it also fired on ordinary close-ups; I set it to "more than about a fifth of the head is outside" (estimated threshold).
- Baseline speed: 120 frames of film-thursday (frames 600-719) take 19.7 s on this 4-core machine with the bundle ready, 164 ms a frame (measured).

## How I checked it
`npx tsc --noEmit`; `npx tsx src/film/scripts.test.ts` (all films ok); `npm run sheet -- film-vacuum-first-half work/vfh.jpg 0 1316 24` and looked at it;
`npm run video` for the clip (re-encoded smaller with ffmpeg).

## Not done / known problems
- Item 3 (speed), item 4 (weak shots of film-robot), the rest of item 5 (tuning). `npm run check` not yet run for this submission.
- SKILL.md was tested by its author, not by a blank agent (see SELFTEST.md).

## Requests to manager
None yet.

## Suggested next step
Round 7: give SKILL.md and a new narration to a blank agent.
