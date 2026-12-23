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

## Rounds

| Round | Goal | Done when |
|---|---|---|
| 1-3 | Study, core parts, first film from a script | Done |
| 4. Look | People that look right from every side, everyday clothes; films timed by the words of a narration | Done: `film-thursday` |
| 5. Acting | Done: `film-robot`. Classic animation everywhere: a library of acting (sit, phone, laugh, cry, argue), better hair, hands and light, more places and people | The feeling of a scene is clear without sound |
| 6. Match the picture | Done, with a change of method: numbers alone did not reach the look, a traced drawing with bones did (`puppet-porch`) | |
| 7. Drawn puppets | The whole cast, five places, acting and faces in the new way ([PUPPET.md](PUPPET.md)); first film with them | `film-porch` looks like the chosen picture from the first to the last frame |
| 8. Director | `SKILL.md` tested by a fresh agent on a new narration with drawn people | A fresh agent makes a 2-3 minute video from a new narration alone |

Rounds 7 and 8 repeat until the user is satisfied. Every round also ends with something the user can
**watch**: a showreel from each agent (`AGENTS.md`, section 5) and one from the manager.

## Areas

| Agent | Area | Folders |
|---|---|---|
| 1 | Bones, walking, acting | `src/puppet/rig/` |
| 2 | Faces: eyes, brows, mouth, feelings, lip sync | `src/puppet/face/` |
| 3 | Places in layers, and their light | `src/puppet/places/`, `public/places/` |
| 4 | Director: `SKILL.md`, film engine, story scripts, speed, sound | `src/film/`, `Stage` and camera |
| 5 | People: tracing drawings, clothes, hands | `src/puppet/people/`, `scripts/trace.py` |

There are five agents since round 6 (three before). Exact files are in `OWNERS`. Where areas touch, [PUPPET.md](PUPPET.md) and
`src/puppet/types.ts` fix the names. The manager makes the drawings in `docs/style/parts/`.

## Manager audit, for each pull request

1. Only owned folders changed, and no secrets (`scripts/preflight.sh`).
2. The task's acceptance list is met.
3. Claims are checked against the reference, or by running and rendering the code. Merge all
   branches in a scratch clone and look at the `combined-*` demos.
4. Merge, or write a "Manager review" section in the agent's task file.
5. Watch every showreel and check that it matches the real renders.
6. Make the manager's own round video, comparing with the round before, and show it to the user.
7. Update `docs/STATUS.md` and write the next tasks.
