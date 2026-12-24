# Plan

## What we are building

The user makes English story videos, narrated like popular online stories: **fictional** tales of
relationships, families and strange, dark or painful moments in life. Some are funny, some disturbing.
The style follows our own look, with techniques learned from the reference.

The finished product is a **skill**: the user gives an AI agent this project and a narration
(sound and text). The agent works as the **director** and returns a complete video:

1. The narration is read word by word: who, where, what happens, what they feel.
2. It is cut into scenes and shots. Every picture shows what is being said **at that moment**.
3. Sets, people, clothes and props are chosen, or drawn if they are missing.
4. The people act, with classic animation ([ANIMATION.md](ANIMATION.md)).
5. The video is rendered and checked: sync, readability, no strange pictures.

So everything we build must be reusable data and parts, not a trick for one film. The stories are our own:
never copy a real post. Keep violence and sex off screen; show it by reactions, shadows and sound.

**Everything is drawn by code (user's rule, 2026-12-23).** People, clothes, places and things are shapes and
numbers written in Remotion. No AI-generated pictures or videos anywhere: not in a film, not traced into
curves, not as a target to measure, not in reports. If a session has an image or video generator, do not use it.

## Rounds

| Round | Goal | Done when |
|---|---|---|
| 1-3 | Study, core parts, first film from a script | Done |
| 4. Look | People that look right from every side, everyday clothes; films timed by the words of a narration | Done: `film-thursday` |
| 5. Acting | Done: `film-robot`. Classic animation everywhere: a library of acting (sit, phone, laugh, cry, argue), better hair, hands and light, more places and people | The feeling of a scene is clear without sound |
| 6. Better drawing | Heads, hair, bodies and places; first version of `SKILL.md` | Done in part: places and `SKILL.md` good; people still stiff and flat |
| 7. Living people | Faces, hair, hands and clothes as good as `study-face`, for everybody; people framed closer; two new places | Done for faces, cloth and framing; hair, necks and hands follow |
| 8. Everybody, and a new film | Every person as good as Nora; a third film from a new narration, directed with `SKILL.md` | `film-basement` can be shown to the user from start to end (done) |
| 9. Critic | Every fault of the three films, with pictures | Done: `reports/agent-6/round-9/FINDINGS.md` |
| 10. Repair | One agent (7) repairs every finding, cause by cause | The critic looks again and finds no blocker |
| 11. Two minutes | Rendering twice as fast, people who act and do things, a film of two minutes with seven people | `film-chair` can be shown to the user from start to end |

Rounds repeat until the user is satisfied. Every round also ends with something the user can
**watch**: a showreel from each agent (`AGENTS.md`, section 5) and one from the manager.

## Areas

| Agent | Area | Folders |
|---|---|---|
| 1 | Body: silhouette, clothes, standing, walking, acting | `src/character/` |
| 2 | Face: skull, ears, eyes, nose, mouth, feelings, lip sync | `src/face/` |
| 3 | Places: rooms, houses, streets, light in them | `src/scene/sets/` and its light |
| 4 | Director: `SKILL.md`, film engine, story scripts, speed, sound | `src/film/`, `Stage` and camera |
| 5 | Hair, hats, hands and things in the hand | `src/hair/`, `src/hands/` |

Agent 6, the critic, judges the films before new tasks are written ([CRITIC.md](CRITIC.md)). Agent 7, the finisher, repairs what it finds; it owns all code while the others wait. There are five workers since round 6 (three before). Exact files are in `OWNERS`. Where two areas touch, a file
fixes the numbers: [style/HEAD.md](style/HEAD.md) for head and hair, `src/shared/types.ts` for everything else.

## Manager audit, for each pull request

0. Read the report of the critic. Every blocker in it goes into a task before anything new is built.
1. Only owned folders changed, and no secrets (`scripts/preflight.sh`).
2. The task's acceptance list is met.
3. Claims are checked against the reference, or by running and rendering the code. Merge all
   branches in a scratch clone and look at the `combined-*` demos.
4. Merge, or write a "Manager review" section in the agent's task file.
5. Watch every showreel and check that it matches the real renders.
6. Make the manager's own round video, comparing with the round before, and show it to the user.
7. Update `docs/STATUS.md` and write the next tasks.
