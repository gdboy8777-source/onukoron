# Agent 2: strong feelings, two new faces, warm skin at night

Status: WAITING (the critic looks at the films first)
Round: 9

## Goal
You can now tell who is who, how old, man or woman (`face-six`). The next step is **acting**. In `film-basement` most faces are calm for a whole minute. Look at `film-basement` 943, 2483, 2329 and `film-robot` 700.

## Build, in this order. Save after each
1. **Feelings that read in a medium shot.** All 15 at intensity 0.5 and 1 on Nora, Sam and the boy, with the head 180 px high: a stranger must name the feeling. Brows, lids, cheeks and mouth work together, a little more on one side.
   Add small ones the stories need: `guilty`, `relieved`, `awkward` (looks away, tight lips), `tender`. You may add these names to `Expression` yourself (allowed for this), also in `src/film/validate.ts`.
2. **Skin at night**: Jess turns grey-violet in `film-thursday` 1546. Keep skin warm.
3. **`WALTER` and `DOT`** (`src/shared/cast.ts`, stand-ins): Walter about seventy-five, thin, kind, glasses, big ears, white brows, deep but soft folds. Dot about fifty, tired eyelids, bored mouth. Demo: `match-guests`. Change their data and your drawing.
4. **The eye in the side view** still looks painted on (`film-thursday` 409). The jaw runs to the ear.
5. The boy's eyes are too big in the front view (`face-six`): about 12 % smaller. A gap-toothed smile for children.
6. `swayLate` to the hair (the props know it now), and delete `geometry.ts` and what only it needs, if nobody imports it any more (`src/hair/hat.tsx` still does: Agent 5 removes that first).

## Acceptance
- [ ] The frames named above, before and after, in `reports/agent-2/round-9/`
- [ ] `npm run check` and `npm test` pass. A test that asserts the old look may be changed: say which and why
- [ ] Looked at `film-basement`, `film-thursday` and `film-robot` as sheets **and at two full-size frames of each**: that is what the user sees
- [ ] `REPORT.md`: what a viewer would still find odd, the worst first
- [ ] `showreel.mp4` (AGENTS.md, section 5) with "before" from round 8
- [ ] `scripts/submit.sh` succeeds

## Your session is short. Plan for it
Sessions end without warning, often after about 15 minutes of work; four of five were lost in round 8 before the submission. So: **item 1, then a small reel made of before and after stills, a short report, and submit. Only then item 2.**
Submit again after each further item. One render at a time.

## Manager review of round 8
Merged, though the session ended before the report. Children, men and small talking mouths are right now: very good work.
