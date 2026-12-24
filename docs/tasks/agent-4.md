# Agent 4: speed first, then a two-minute film

Status: WAITING (the critic looks at the films first)
Round: 9

## Goal
`film-basement` is the best film so far, and `SKILL.md` is now good enough to give to somebody else. Two things stand in the way of the product: a minute of film takes more than half an hour to render, and no film is longer than a minute.

## Build, in this order. Save after each
1. **Speed.** Time 120 frames of `film-thursday` and of `film-basement` (car, diner). The rim filter costs about 68 ms of 180 per frame because it filters the whole picture: filter only the box around the people, or draw the edge without a filter. Look for other whole-picture filters and blurs
   (soft people, night grade, fog). Goal: half the time, and a still that a viewer cannot tell from the old one. **Submit this alone.**
2. **`film-chair`** from `public/audio/chair.wav` (118 s; words and cues are ready): 'The Seventh Chair'. A family comedy that becomes tender. Grandma = `rosa`, the narrator is `nora`, Leo is her son, Sam her husband; `walter` and `dot` are new people that films know by name.
   Agent 3 builds the table for seven and the closet, Agents 1, 2 and 5 finish Walter: write the script with what exists now, it gets better when their work arrives. Draw the props you miss (shoe box, letters, flowers, spoon, potatoes).
   **Submit when `check-film` says OK and the sheet looks right. Do not render the whole film in your session: the manager does that.** Render only 10 seconds for the reel.
3. **Acting.** The manager made the feelings in `film-basement` 1.6 times stronger: intensity 0.3 cannot be seen in a medium shot. Put that in `SKILL.md` (visible from 0.5; a peak 0.8 to 1) and correct the table. Every person changes posture or does something in every shot longer than 2 seconds.
4. **Test `SKILL.md` on yourself**: note every place where you had to look into the code. Those are its gaps: fill them. Add the seat positions of all sets to `docs/skill/parts.md`.

## Acceptance
- [ ] The frames named above, before and after, in `reports/agent-4/round-9/`
- [ ] `npm run check` and `npm test` pass. A test that asserts the old look may be changed: say which and why
- [ ] Looked at `film-basement`, `film-thursday` and `film-robot` as sheets **and at two full-size frames of each**: that is what the user sees
- [ ] `REPORT.md`: what a viewer would still find odd, the worst first
- [ ] `showreel.mp4` (AGENTS.md, section 5) with "before" from round 8
- [ ] `scripts/submit.sh` succeeds

## Your session is short. Plan for it
Sessions end without warning, often after about 15 minutes of work; four of five were lost in round 8 before the submission. So: **item 1, then a small reel made of before and after stills, a short report, and submit. Only then item 2.**
Submit again after each further item. One render at a time.

## Manager review of round 8
Merged, though the session ended before the report. The film is cinematic. The manager changed: rain only on the glass (`state.rain` of the diner instead of the prop `rainGlass`, which fell inside the room: delete the prop), Tyler stands at the place Agent 3 made, Nora sleeps in pajamas,
stronger feelings, and the framing test follows your new `look`.
