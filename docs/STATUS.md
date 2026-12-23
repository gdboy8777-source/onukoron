# Status

Only the manager edits this file. **Round 7: drawn puppets** ([PUPPET.md](PUPPET.md)).
The goal of the project is in [PLAN.md](PLAN.md).

| Agent | Task | Status |
|---|---|---|
| 1 | [Make the drawn people act](tasks/agent-1.md) | READY |
| 2 | [Faces that feel, on the drawn heads](tasks/agent-2.md) | READY |
| 3 | [Places that look like the picture, in layers](tasks/agent-3.md) | READY |
| 4 | [The first film with drawn people](tasks/agent-4.md) | READY |
| 5 | [The whole cast, drawn](tasks/agent-5.md) | READY |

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
- 2026-12-23: round 6 reviewed and merged (pull requests 21 to 24, and Agent 2's branch, whose session ended before its report). All checks
  pass on the joined code. Places, body and `SKILL.md` are better, but people were still far from the chosen look. The manager tested another
  way: a drawing traced into curves, with bones and a face drawn by code. It reached the look, so round 7 changes over to it.
  Agents 1, 2, 3 and 5 have new folders in `src/puppet/`; the old folders are frozen.
