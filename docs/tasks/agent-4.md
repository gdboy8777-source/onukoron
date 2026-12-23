# Agent 4: closer shots, speed, SKILL.md

Status: READY
Round: 7

## Goal
Two things from the reference that we do not do: it shows people **from the chest or waist up** nearly all the time, and it cuts every two seconds
between such pictures. Our films stand far away and show stiff legs. And the new faces, hair and clothes (demo `study-face`) have many
fine lines, so rendering must get faster now.

## Build, in this order. Save after each
1. **Framing by name.** Helpers so that the director writes *who* and *how close*, never numbers: `closeUp(who)`, `medium(who)`,
   `twoShot(a, b)`, `overShoulder(a, b)`, `insert(thing)`, `wide()`. They find the head by themselves, leave space in the direction of the look, put the eyes on
   the upper third, never cut a head or a joint, and follow a person who sits down or stands up. Tests for these rules.
2. **Stage both films again** with them: `film-thursday` and `film-robot`. At least two thirds of the time medium or closer; wide only to say where we are.
   Two people who talk look at each other (eyes meet), the listener reacts. Repair the weak shots of the last round: Tyler really holds the robot, the
   missing close-up of Rosa, the "why" shot. A small slow push-in where a feeling grows.
3. **Speed.** Measure which layer costs what with `src/film/profile.ts` and `reports/agent-4/round-6/bench.mjs`, also for `study-face`: that is what people will cost
   soon. Then make it cheaper without a visible change: draw what does not move once, no layer that is outside the frame, no filter over the
   whole picture. Aim: half the time for `film-thursday`. A change in a file of others goes into your report with file, line and proposal.
4. **`SKILL.md`**: rewrite the chapter on shots with the new helpers; a table "sentence, feeling, shot, action" with 12 examples from our
   two films; and the user's rule: everything drawn by code, never AI-generated pictures or videos.
5. If time is left: a new 20-second film of your own with `diner` or `car` (stand-ins until Agent 3's are merged), silent, times written by hand.

## Acceptance
- [ ] A sheet of both films before and after; the share of time in close, medium and wide shots, before and after
- [ ] No warning from `check-film` for both films; sync tests stay green
- [ ] Time of 120 frames of `film-thursday`, before and after, same machine, and a table of what costs how much
- [ ] `clips/film-thursday.mp4` whole, or its first 15 seconds if time is short
- [ ] `npm run check` and `npm test` pass. A test that asserts the old look may be changed: say which and why
- [ ] `REPORT.md`: what is still weaker than `study-face`, the worst first
- [ ] `clips/` and `showreel.mp4` (AGENTS.md, section 5), with `before` from round 5 or 6
- [ ] `scripts/submit.sh` succeeds. **Submit after items 1 and 2**, then go on and submit again

## Manager review of round 6
Accepted: `SKILL.md`, the warnings and the self-test are a very good start. Speed and the weak shots were not reached; they are in this task.
