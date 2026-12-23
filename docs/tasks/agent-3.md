# Agent 3: places that match the picture, and the director skill

Status: READY
Round: 6

## Goal
Two things. First the **places**: match `docs/style/target-look.jpg` (porch in the evening), `target-rosa.jpg` (bedroom at
night) and the street of houses in `target-side-view.jpg`. Second, the product itself: **`SKILL.md`**, so that the user can give this
repository and a narration to any AI agent, and that agent directs and renders the whole video.

First look at `npm run still -- match-porch 0 work/f1.png`: the target and our porch, same size. Frame 20 lays one over the
other, frame 40 is ours. People belong to Agents 1 and 2; judge only the place. The targets are our own pictures:
measure and trace them.

## Build, in this order. Save after each
1. **`houseNight` like the target.** Perspective: the porch is seen at an angle, with a floor that runs to the back, steps, a
   railing in front of the street, a corner post, a roof edge; a window with curtains; the door open into a room with
   depth (stairs, coat rack, picture). A street with lit houses, trees and a lamp far away, softer and bluer. Light: a
   warm pool from the lamp and the door on floor and wall, everything else blue. Objects have a light side and a dark
   side with a hard edge. Keep `doorOpen`, the walking line and all heights, so both films still play.
2. **`bedroom` at night like `target-rosa.jpg`**: real bed with a blanket with folds, pillows, dresser, curtains, a lamp
   that lights one half of the room.
3. **`suburb`** (new set, day and evening): the street of houses in `target-side-view.jpg`, lawn, pavement, depth. The name exists; `street` is the stand-in in `Stage.tsx`.
4. **`SKILL.md`** in the repository root (you own this file for this round), at most 200 lines, simple English, made from `src/film/GUIDE.md`:
   what the agent gets (sound and text), the commands in order (install, `align`, `cues`, script, check, sheet, render), how to
   break a story into scenes and shots, how to choose feelings, postures and pictures for each sentence, when to
   hold and when to cut, a list of all parts with their names, how to add a missing prop, person or place, and a **final checklist by
   eye**. Long tables go to `docs/skill/*.md`. Add `examples/`: links to the two finished scripts.
   Then **test it on yourself**: delete nothing, but write a new 20-second script for the first half of `robot.txt` with only
   `SKILL.md` open, and repair every place where you had to look into the code.
5. **Speed.** Rendering `film-thursday` (31 s) takes 13 minutes. Find the slowest layers (blur, blend modes, filters), draw
   what does not move once and reuse it, and give the time of 120 frames before and after on the same machine, bundle ready.
   Aim: half. The picture stays the same.
6. **Weak shots** in `film-robot`: the dark hall is too dark to read; Tyler does not hold the robot, it stands behind his legs; Rosa's
   first close-up is missing (we stay wide); at "why" half of Nora's face is cut by the edge.

## Acceptance
- [ ] `npm run check` and `npm test` pass; both films still play; sync tests stay green
- [ ] `match-porch` frames 0 and 20, before and after, in `reports/agent-3/round-6/`; the same for bedroom and suburb
      beside their targets
- [ ] `SKILL.md` with the self-test: which places were unclear and what you changed
- [ ] Time of 120 frames before and after, measured in the same way
- [ ] `REPORT.md`: what still differs from the targets, the worst first
- [ ] `clips/` and `showreel.mp4` (AGENTS.md, section 5): begin with target / before / after of the porch
- [ ] `scripts/submit.sh` succeeds. **Submit after items 1 and 4**, then go on and submit again

## Manager review of round 5
Accepted. `film-robot` is a real comedy with timing, the script is pure data, the shot helpers and the guide are what
the product needs. When all parts came together the camera missed a person who lies in bed, people sat down in
the first second of a scene, and the officers had no uniform; the manager fixed this in `plan.ts` and the scripts
(a pose at frame 0 is now already taken; a `focus` finds the head of a person who sits or lies; `rest` on a character;
`Head` gets the light). `film-thursday`: the family now sits at the table and the last picture is Nora alone.
