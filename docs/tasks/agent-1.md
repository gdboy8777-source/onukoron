# Agent 1: actions, phone, a blazer, better hands at work

Status: WAITING (the critic looks at the films first)
Round: 9

## Goal
Necks, shoulders and calm hands are much better (`waist-up` 40). Now people must **do** things: the new film `chair` (read `public/audio/chair.txt`) is a dinner, a search in a closet and a meeting of two old people.

## Build, in this order. Save after each
1. **The phone at the ear.** `film-robot` 1300: Rosa holds it behind her head with a bent wrist. Hand on the cheek side, phone along the jaw, elbow low, fingers seen from outside. Check front, quarter, side.
2. **The five actions** that are still stand-ins in `paramsFor`: `handOnChest`, `handToMouth`, `handOver` (give a thing to somebody), `leanIn`, `turnAway`. Each with anticipation, overshoot, settle.
3. **`blazer`**: a stand-in in `LAYERS`, worn by `WALTER` (`src/shared/cast.ts`): lapels, two buttons, breast pocket, a shirt collar under it. He is about seventy-five: slightly bent back, narrow shoulders.
4. **Eating**: a new action `eat` (a fork to the mouth and back, seated) and `putDown` (lays a spoon down). Tell the manager when the names are ready; add them to `Action` yourself (allowed for this).
5. `match-guests` 40, side view: two small skin-coloured triangles stick out of the shoulders, and the neck is a block. The far shoulder still has a corner in the quarter view (`waist-up` 40, Sam and Jess). Knees and hips in the front view.

## Acceptance
- [ ] The frames named above, before and after, in `reports/agent-1/round-9/`
- [ ] `npm run check` and `npm test` pass. A test that asserts the old look may be changed: say which and why
- [ ] Looked at `film-basement`, `film-thursday` and `film-robot` as sheets **and at two full-size frames of each**: that is what the user sees
- [ ] `REPORT.md`: what a viewer would still find odd, the worst first
- [ ] `showreel.mp4` (AGENTS.md, section 5) with "before" from round 8
- [ ] `scripts/submit.sh` succeeds

## Your session is short. Plan for it
Sessions end without warning, often after about 15 minutes of work; four of five were lost in round 8 before the submission. So: **item 1, then a small reel made of before and after stills, a short report, and submit. Only then item 2.**
Submit again after each further item. One render at a time.

## Manager review of round 8
Merged, though the session ended before the report. Neck, neckline and resting hands are a clear gain. Items 4 and 5 were not started: they lead this round.
