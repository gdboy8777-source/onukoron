# Status

Only the manager edits this file. **Only Agent 7, the finisher, works now. All others wait.**
The goal of the project is in [PLAN.md](PLAN.md).

| Agent | Task | Status |
|---|---|---|
| 1 | [Phone, five new actions, a blazer, eating](tasks/agent-1.md) | WAITING |
| 2 | [Strong feelings, two new faces](tasks/agent-2.md) | WAITING |
| 3 | [A table for seven, a closet, warm light](tasks/agent-3.md) | WAITING |
| 4 | [Speed, then the two-minute film `film-chair`](tasks/agent-4.md) | WAITING |
| 5 | [Hands that hold things, hats, two new hairstyles](tasks/agent-5.md) | WAITING |
| 6 | [The critic: first full audit of all films](tasks/agent-6.md) | DONE |
| 7 | [The finisher: repair what the critic found, alone](tasks/agent-7.md) | READY |

- **WAITING**: do not start. **READY**: start or resume.
- **CHANGES REQUESTED**: fix what "Manager review" lists. **DONE**: accepted.

Live progress of an unfinished task is in that agent's branch, in `PROGRESS.md`.

## Log
- 2026-12-22: rules, plan and scripts created; reference video added; round 1 opened.
- 2026-12-22: manager surveyed the video; shots and format notes added to the tasks.
- 2026-12-22: round 1 reviewed and merged (pull requests 2, 3, 4). Agent 3's first minute was
  mislabelled; the manager corrected it. Agreed values are in [SPEC.md](SPEC.md).
- 2026-12-22: English is the only language for now. Others may be added later.
- 2026-12-22: shared Remotion project added; round 2 opened. All three agents can work at once.
- 2026-12-22: every round now ends with a showreel for the user (`npm run reel`): optional in
  round 2, required from round 3.
- 2026-12-23: round 2 reviewed and merged (pull requests 7, 8, 9): all checks and tests pass, also
  with the three parts together. The combined renders showed crouched walking, a hand that jumps
  when talking stops, lights in front of people and doubled wrinkles; these are the round 3 tasks.
- 2026-12-23: `combined-*` demos added in `src/check/`; the manager keeps them the same every round.
- 2026-12-23: round 3 reviewed. Agents 1 and 2 merged (pull requests 11, 12). Agent 3's session ended
  before its reel and pull request; the manager merged the branch, made the film clip again with the
  new bodies and faces, and rendered the reel. All tests pass on the merged code. The renders
  showed crossed legs after a stop, a head that does not turn with the face, and feet that jump
  in the film when a walk ends; these lead the round 4 tasks.
- 2026-12-23: the user described the product: narrated, fictional life stories in English. They found the
  side view creepy and the noses crooked, and want everyday North American clothes, half-realistic faces
  and places, and classic animation. Nobody had started round 4, so its tasks were rewritten.
- 2026-12-23: the user chose the look (`docs/style/`) and the voice of the narrator (`public/audio/thursday.wav`).
- 2026-12-23: groundwork by the manager: the whole head moved to `src/face/Head.tsx` (Agent 2);
  smaller heads and longer bodies; `Turn`, `Outfit`, `figure`, `skull`; new people `SAM`, `JESS`, `TYLER`;
  `npm run align` (words of a narration) and `npm test`.
- 2026-12-23: round 4 reviewed. All three did the main work, but their sessions ended before the pull
  requests. The manager merged the branches, fixed the ears, the key and door, the fading people and the
  floor shadows, and made the videos. Film: `reports/agent-3/round-4/clips/film-thursday.mp4`.
- 2026-12-23: round 5 opened with a new narration, `public/audio/robot.wav`.
- 2026-12-23: round 5 reviewed and merged (pull requests 16, 17, 18): all three finished, with reels. With the parts
  together the manager repaired the phone pose, hands on every hip, the camera for people who sit or lie, police clothes,
  grey faces at night, and staged `film-thursday` again.
- 2026-12-23: `match-*` demos and four more target pictures added. Side by side the heads, hair, shoulders and shading are
  still far from the chosen look, so round 6 does only that, plus the first `SKILL.md`.
- 2026-12-23: the user now runs **five agents**. Nobody had started round 6, so it was split again: hair, hats and hands
  moved out to `src/hair/` and `src/hands/` (Agent 5); film, skill and speed are Agent 4; Agent 3 keeps the places. The
  model sheet `docs/style/HEAD.md` and the demo `match-heads` fix how face and hair fit together.
- 2026-12-23: round 6 reviewed and merged (pull requests 21 to 24, and Agent 2's branch, whose session ended before its report).
- 2026-12-23: **manager's mistake, undone.** Without asking, the manager made people and a porch with an image generator, traced them
  into curves and planned round 7 around that. The user rejects AI-generated pictures completely. The method, its code, pictures, videos and
  tasks are removed. The older target pictures of `docs/style/` were AI-generated too, and are removed as well. No film ever used one.
- 2026-12-23: the user chose the **reference video** as the yardstick for the look, everything in our own code. The manager looked at it again: small
  turns, big eyes, soft volume, fine texture, close framing. Our rules "two flat tones" and the wide quarter turn came from the AI pictures; both
  are cancelled. The study `src/check/study.tsx` proves the new way in code only. Shared helpers: `src/shared/solid.ts`. `HEAD.md` is written
  new from the study, and head and hair are redrawn from it. Stand-ins for `diner` and `car` added. Round 7 opened.
- 2026-12-23: round 7 reviewed and merged (pull requests 28 to 31, and Agent 4's branch, whose session ended before its report). All tests pass
  together. The faces, the cloth, the diner and the close framing changed the films completely. The manager put the bob of the study into
  `src/hair/bob.tsx`, made fine detail and outlines follow the camera (`src/shared/lens.ts`), and repaired the framing of a seated child.
- 2026-12-23: round 8 opened with a new narration, `public/audio/basement.wav` (car, diner, rain).
- 2026-12-24: round 8 reviewed and merged. Only Agent 5 submitted (pull request 33); the sessions of the others ended before that, their saved branches were merged. Third film: `film-basement`.
  The manager kept the rain on the glass, gave Tyler his place outside, Nora pajamas and everybody a natural hairline.
- 2026-12-24: round 9 opened: shorter tasks with an early submission, new people `walter` and `dot`, a layer `blazer`, and a two-minute narration, `public/audio/chair.wav`.
- 2026-12-24: the user finds the films still full of mistakes and illogical things, and suspects that five agents make the result uneven. New role: Agent 6, the critic
  ([CRITIC.md](CRITIC.md)), with tools that print the spoken words below each picture and mark every problem. Nobody had started round 9, so agents 1 to 5 wait: the manager
  writes their tasks again from the report, for one agent or for several.
- 2026-12-24: report of the critic reviewed (`reports/agent-6/round-9/`; its session ended before the pictures and the reel, the manager made them and rendered `film-robot`).
  Every finding was checked against its picture; two were wrong and are removed (C-014, C-041), nine corrected. New among the root causes: people fade in inside the picture.
- 2026-12-24: **one agent instead of five** for the repair. Almost half of the faults sit between the parts or in the choice of the shot, and a hand on a cup needs body, hand, prop, script
  and table at once: with five owners nobody could repair it. New role: Agent 7, the finisher, owns all of `src/`. Agents 1 to 5 come back for separate new parts, when the critic finds no blocker any more.
