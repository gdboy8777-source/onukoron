# Status

Only the manager edits this file. **Round 3: put the parts together.**

| Agent | Task | Status |
|---|---|---|
| 1 | [Body: walk, shoulders, hands, performances](tasks/agent-1.md) | READY |
| 2 | [Three different faces, clearer speech](tasks/agent-2.md) | READY |
| 3 | [Film from a script, better light](tasks/agent-3.md) | READY |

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
