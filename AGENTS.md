# Rules for agents

You are worker agent 1, 2 or 3; your prompt says which. A manager reviews and merges your
work. Your session can end at any moment, and the next session will not see your chat.
**Only what is saved to GitHub survives.** The same prompt is used to start, to resume and
for every new round, so always begin with step 1.

## 1. Start or resume

```bash
git clone https://github.com/gdboy8777-source/onukoron.git && cd onukoron
export GH_TOKEN='...'              # from your prompt; keep it in the shell only
bash scripts/start.sh <N>
```

The script finds your task and branch and tells you which case you are in:

- **NEW**: nobody has worked on this yet. Start the task.
- **RESUMED**: an earlier session did part of it. Read the printed progress, check that the
  saved files match it, and continue from "Next step". Do not start over or redo ticked steps.
- **STOP**: do no work. Pass the message on to the user.

Then read `docs/tasks/agent-<N>.md`, `docs/STATUS.md` and `reference/README.md`.

## 2. Save often

```bash
bash scripts/save.sh <N> "What you did"
```

Save after every finished step, before anything slow or risky, and at least every 15 minutes.
Before each save, update your `PROGRESS.md`: tick steps, name half-done files, and write a
"Next step" that a stranger could follow. Do your first save as soon as you have listed the steps.

## 3. When something goes wrong

1. Write the exact error and what you tried in `PROGRESS.md`, then save.
2. Try another way. If it is still blocked, go on with the steps that do not depend on it.
3. If a save fails because of the network, run it again; your commit is still there.
4. If an earlier session's work is wrong, fix it and note why under "Decisions".
5. If everything left is blocked, save and tell the user what is blocking you.

## 4. Where things go

| What | Where |
|---|---|
| Progress notes | `reports/agent-<N>/round-<R>/PROGRESS.md` |
| Final report | `reports/agent-<N>/round-<R>/REPORT.md` (copy `reports/REPORT_TEMPLATE.md`) |
| Data files | `reports/agent-<N>/round-<R>/` |
| Code (from round 2) | your folder in `src/` |
| Downloads, frames, renders, experiments | `work/` (never uploaded, lost with the session) |

`OWNERS` lists the folders each agent may write to. The manager owns everything else. If you
need a change there, such as a dependency, ask under "Requests to manager" in your report.

## 5. Deliver

When every acceptance item is done:

```bash
bash scripts/save.sh <N> "Finish round <R>"
bash scripts/submit.sh <N> "Short title of the work"
```

This checks the work, opens the pull request and marks the task as submitted. Give the user
the link. If you cannot finish, save instead of submitting, and tell the user to paste the
same prompt into a new session.

Never push to `main`, force-push, merge a pull request, or touch another agent's branch.
You do not need GitHub Actions, Releases, Issues or Pages.

## 6. Token safety: this repository is PUBLIC

Never put the token in a file, commit, remote URL, report or pull request, and never print
it. If it leaks, tell the user at once to revoke it on GitHub.

## 7. Quality

- Do not claim something works unless you ran it. Say what you ran and what you saw.
- Mark each finding as **measured** (give the timestamp or frame) or **estimated**.
- Learn techniques and style from the reference. Do not copy its characters, artwork,
  logo, music or voice.
- Do not commit video, audio or reference frames.
