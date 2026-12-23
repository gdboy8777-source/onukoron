# Plan

| Round | Goal | Done when |
|---|---|---|
| 1. Study | Each agent analyses one part of the reference | Another agent could rebuild each technique from the report alone |
| 2. Core | Manager adds the Remotion project, shared types and [SPEC.md](SPEC.md); agents build their modules | Each module has a demo composition that renders |
| 3. Combine | One short original film, made from a script, uses all modules; faults seen in the combined renders are fixed | Film renders and is compared with the reference |
| 4. Improve | Repeat: manager audits, writes tasks, agents fix | User is satisfied with the result |
| 5. Skill | `SKILL.md`, templates, examples | A fresh agent makes a new video from `SKILL.md` alone |

Every round also ends with something the user can **watch**: a showreel from each agent
(`AGENTS.md`, section 5) and one from the manager.

## Areas

| Agent | Area |
|---|---|
| 1 | Character: structure, rig, poses, walking, body motion |
| 2 | Face: expressions, eyes, blinking, mouth, lip sync |
| 3 | Scene: colour, light, backgrounds, camera, transitions |

## Manager audit, for each pull request

1. Only owned folders changed, and no secrets (`scripts/preflight.sh`).
2. The task's acceptance list is met.
3. Claims are checked against the reference, or by running and rendering the code. Merge all
   branches in a scratch clone and look at the `combined-*` demos.
4. Merge, or write a "Manager review" section in the agent's task file.
5. Watch every showreel and check that it matches the real renders.
6. Make the manager's own round video, comparing with the round before, and show it to the user.
7. Update `docs/STATUS.md` and write the next tasks.
