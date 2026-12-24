# Agent 6, the critic: first full audit

Status: READY
Round: 9

Your job, tools and the form of the report are in [CRITIC.md](../CRITIC.md). Read it completely first.

## Films to judge

| Film | Video | Notes |
|---|---|---|
| `film-basement` "The Third Cup" | `reports/manager/round-8/showreel.mp4`, **only 0 to 59.8 s** (use `--to 59.8`) | The newest film, with sound. The rest of that file is a comparison |
| `film-thursday` "Thursday" | `reports/manager/round-9/clips/film-thursday.mp4` | 31 s, rendered with today's code |
| `film-robot` "Grandma and the robot" | no video: `npm run -s sheet -- film-robot work/robot.jpg 0 3290 48`, then `still` at full size | 55 s. Judge story, logic and drawings; for a finding, render only the seconds you need with `video` and set that file as the video of the film |

The words are in `public/audio/<film>.txt`, the scripts in `src/film/scripts/`.
Video used in `findings.json` must be in the repository: short own clips go to `reports/agent-6/round-9/clips/`.

## Order. Save after each

1. Loop 0 (reference). If the download fails, write it down and go on.
2. `basement`, loop 1. Then `report`, `reel`, a first `REPORT.md`, and **submit**. Sessions can end without warning.
3. `basement`, loops 2 and 3. Then `thursday`, all loops. Then `robot`.
4. Root causes, plan, "one agent or five", scores. Final `report`, `reel`, and submit again.

`reports/agent-6/round-9/findings.json` already holds six examples from the manager. They took a few minutes to find: expect many more.

## Acceptance

- [ ] `SHOTS.md` has a row for every shot of `basement` and `thursday`
- [ ] Every finding has a marked picture in which the problem can be seen
- [ ] A whole last loop without a new blocker or major problem, noted in `PROGRESS.md`
- [ ] `REPORT.md` has all seven parts, and the plan can be turned into tasks without asking you
- [ ] `showreel.mp4`, the worst problems first, in simple Bengali
- [ ] `scripts/submit.sh` succeeds; nothing outside `reports/agent-6/` changed
