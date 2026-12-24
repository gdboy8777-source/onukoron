# Agent 5: hats, two new hairstyles, hands that hold things

Status: WAITING (the critic looks at the films first)
Round: 9

## Goal
One engine for all hair: exactly right. The manager only changed data in `styles.ts`: lower hairlines, a fringe and some height on one side (`fringe`, `top` of `cap`), a style for boys, and bob and long hair no longer cover the eye in the side view. Look at `match-heads` 40 and `waist-up` 40.

## Build, in this order. Save after each
1. **Hands that hold things**: phone at the ear, phone in front, cup, fork, spoon, letter, handle of a suitcase, and a flat hand on a table. Now they look like the wooden hand of a drawing school: soften the joints, fingers taper, thumb with a ball, no hard lines on the back of the hand. Agent 1 decides where the hands are.
2. **Hats**: `film-robot` 2100: only hair below the edge of the cap is drawn; the cap sits on the hair with a small shadow.
3. **Walter and Dot** (`src/shared/cast.ts`, demo `match-guests`: from the side both wear a mushroom that floats behind the skull): Walter has thin white hair, high at the temples, combed to the side, bald spot at the back; Dot a red ponytail with loose strands and a pencil in it.
4. **Jess is too straight**: soft waves, uneven tips, a few strands over the shoulder. Wet hair for the rain (`film-basement` 943): strands that stick together, `design.id` ending in `Wet` or a new optional field `wet` (allowed for this).
5. **Side view**: Sam's hair is too big at the back (`film-thursday` 409), the bob is one closed curtain. An ear that shows.
6. No import of `../face/geometry` in `src/hair` (then tell Agent 2).

## Acceptance
- [ ] The frames named above, before and after, in `reports/agent-5/round-9/`
- [ ] `npm run check` and `npm test` pass. A test that asserts the old look may be changed: say which and why
- [ ] Looked at `film-basement`, `film-thursday` and `film-robot` as sheets **and at two full-size frames of each**: that is what the user sees
- [ ] `REPORT.md`: what a viewer would still find odd, the worst first
- [ ] `showreel.mp4` (AGENTS.md, section 5) with "before" from round 8
- [ ] `scripts/submit.sh` succeeds

## Your session is short. Plan for it
Sessions end without warning, often after about 15 minutes of work; four of five were lost in round 8 before the submission. So: **item 1, then a small reel made of before and after stills, a short report, and submit. Only then item 2.**
Submit again after each further item. One render at a time.

## Manager review of round 8
Accepted, the only complete submission of the round, thank you. The engine is the right way: a new hairstyle is now a few numbers.
