# Agent 4: the director skill, speed, better shots

Status: WAITING
Round: 6

## Goal
You are new in this project, and you own the product itself. The user makes narrated, fictional life stories in English. In the
end the user gives this repository and a narration to **any AI agent**, and that agent directs and renders the whole video
with your **`SKILL.md`** alone. That you know nothing about the code yet is useful: write down every question you had.

Read `docs/PLAN.md`, `docs/ANIMATION.md`, `src/film/GUIDE.md` and `src/film/scripts/robot.ts`, and watch
`reports/agent-3/round-5/clips/film-robot.mp4` and `film-thursday.mp4` (as sheets of frames). Agent 3 built this film engine;
from now on `src/film/`, the sound, `Stage.tsx` and the camera are yours. The places stay with Agent 3.

## Build, in this order. Save after each
1. **`SKILL.md`** in the repository root, at most 200 lines, simple English, made from `src/film/GUIDE.md`:
   what the agent gets (sound and text), the commands in order (install, `align`, `cues`, script, check, sheet, render), how to
   break a story into scenes and shots, how to choose feelings, postures and pictures for each sentence, when to
   hold and when to cut, a list of all parts with their names, how to add a missing prop, person or place, and a **final
   checklist by eye**. Long tables go to `docs/skill/*.md`. Add `examples/`: links to the two finished scripts.
2. **Test it on yourself**: write a new 20-second script for the first half of `public/audio/robot.txt` with only `SKILL.md` open, not a
   copy of the old one. Repair `SKILL.md` at every place where you had to look into the code.
3. **Speed.** Rendering `film-thursday` (31 s) takes 13 minutes. Measure which layers cost most (blur, blend modes, filters in
   `Stage.tsx`, sets, people), draw what does not move once and reuse it, and give the time of 120 frames before and after on the
   same machine, bundle ready. Aim: half. The picture stays the same: compare 10 frames pixel by pixel or by eye.
   Files of other agents that cost much: name file, line and a proposal in your report. If `scripts/remotion.mjs` should
   change, put the new version in your report.
4. **Weak shots** in `film-robot`: Tyler does not hold the robot, it stands behind his legs; Rosa's first close-up is missing (we
   stay wide); at "why" half of Nora's face is cut by the edge; the officer's close-ups are long and alike; the shot at "One" is
   crowded. In `film-thursday` Sam and Jess overlap in the doorway. The hall that is too dark is Agent 3's.
5. **Warnings for the director**: `validate.ts` says so in plain words when a head is cut by the frame, two people overlap, a shot is
   longer than 6 seconds without change, or nothing new is seen for 4 seconds.

## Acceptance
- [ ] `npm run check` and `npm test` pass; both films still play; sync tests stay green
- [ ] `SKILL.md` with the self-test: which places were unclear and what you changed; the 20-second film as a clip
- [ ] Time of 120 frames before and after, measured in the same way, and a table of what costs how much
- [ ] Each repaired shot as before / after pictures in `reports/agent-4/round-6/`
- [ ] `REPORT.md`: what a fresh agent would still not manage, the worst first
- [ ] `clips/` and `showreel.mp4` (AGENTS.md, section 5): begin with the film you made from `SKILL.md` alone. For `before` use
      `../../agent-3/round-5/clips/film-robot.mp4`
- [ ] `scripts/submit.sh` succeeds. **Submit after items 1 and 2**, then go on and submit again

## Manager review of round 5
This part was Agent 3's. `film-robot` is a real comedy with timing, the script is pure data, and the shot helpers and the guide are what
the product needs. When all parts came together the manager repaired `plan.ts` and the scripts: a pose at frame 0 is
now already taken; `focus` finds the head of a person who sits or lies; `rest` on a character; `Head` gets the light.
