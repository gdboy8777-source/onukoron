# Agent 3: a table for seven, a closet, and life in the background

Status: WAITING (the critic looks at the films first)
Round: 9

## Goal
The rain in the diner and in the car is the most beautiful thing in the project. The living room, kitchen and dining room that you had not looked at yet are good too. The new film `chair` (read `public/audio/chair.txt`) plays at a **dinner table with seven chairs**, in a hallway with a closet and in the diner.

## Build, in this order. Save after each
1. **`diningRoom` for seven.** Now it has three chairs and a table that hides everybody below the chest. A long table seen a little from above, three people behind it, one at each end, two in front seen from behind or from the side; one chair stays empty (`state.empty` 0/1: a light falls on it).
   Plates, potatoes, glasses, spoons. State the `x`, `y`, seat height and scale of all seven places in the comment of the file. `state.guests` 0 = Sunday dinner, 1 = with flowers on the table.
2. **`hallway` with a closet**: `state.closet` 0..1 opens the door, coats inside, a shelf with a shoe box behind them. Materials as in the living room.
3. **The diner for two old people**: the back booth, `state.cups` 0..2 (the film wants to place its own cups), two plates (`state.plates`).
4. **Light**: a warm key light on faces at the dinner, soft shadow of heads and of the table on the wall and floor.
5. The old sets `street`, `houseNight`, `bedroom`, `suburb` with your materials (`film-thursday` 409: the shop front is flat).
6. Report the render time of every set: 60 frames, before and after.

## Acceptance
- [ ] The frames named above, before and after, in `reports/agent-3/round-9/`
- [ ] `npm run check` and `npm test` pass. A test that asserts the old look may be changed: say which and why
- [ ] Looked at `film-basement`, `film-thursday` and `film-robot` as sheets **and at two full-size frames of each**: that is what the user sees
- [ ] `REPORT.md`: what a viewer would still find odd, the worst first
- [ ] `showreel.mp4` (AGENTS.md, section 5) with "before" from round 8
- [ ] `scripts/submit.sh` succeeds

## Your session is short. Plan for it
Sessions end without warning, often after about 15 minutes of work; four of five were lost in round 8 before the submission. So: **item 1, then a small reel made of before and after stills, a short report, and submit. Only then item 2.**
Submit again after each further item. One render at a time.

## Manager review of round 8
Merged, though the session ended before the report. The drops on the glass, the wipers and the dark street with soft lamps are excellent. The manager looked at the three rooms you had not checked: fine.
