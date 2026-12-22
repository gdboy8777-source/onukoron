# Rules for agents

You are one of three worker agents (1, 2 or 3). A manager reviews and merges your work.
You get **one session**: nobody can answer questions or ask you for edits later, and the
next agent will not see your chat. Anything that is not in your pull request is lost.

## 1. Before you start, read in this order

1. This file
2. `docs/STATUS.md`: where the project is now
3. `docs/tasks/agent-<N>.md`: **your task**. If it says `Status: WAITING`, stop and tell the user.
4. `reference/README.md`: the reference video
5. The latest files in `reports/`

## 2. Set up

```bash
git clone https://github.com/gdboy8777-source/onukoron.git && cd onukoron
git config user.name  "agent-<N>"
git config user.email "agent-<N>@users.noreply.github.com"
git switch -c agent-<N>/round-<R>        # R is the round in your task file
export GH_TOKEN='...'                    # the token from your prompt; shell only
```

If `agent-<N>/round-<R>` already exists on GitHub, an earlier session started this task.
Read the "Manager review" section of your task file on `main` first (your old branch has an
older copy), then continue on the branch: `git switch agent-<N>/round-<R>`.

## 3. Where you may write

`OWNERS` lists the folders each agent owns. Write only in yours. All other files belong to
the manager. If you need a change elsewhere (a new dependency, a shared type), describe it
under "Requests to manager" in your report.

## 4. Token safety: this repository is PUBLIC

- Never put the token in a file, commit, remote URL, report or pull request.
- Never print it.
- If it leaks, tell the user at once to revoke it on GitHub.

## 5. Deliver

1. Write `reports/agent-<N>/round-<R>.md` from `reports/TEMPLATE.md`.
2. Commit in small steps with clear messages.
3. Run:

   ```bash
   bash scripts/submit.sh <N> "Short title of the work"
   ```

   It checks your work, pushes your branch and opens the pull request.
4. Give the user the pull request link.

If you are running out of session, submit what you have and list what is missing.
Partial work that is submitted is useful; finished work that is not submitted is lost.

Never push to `main`, force-push, merge a pull request, or touch another agent's branch.

## 6. Quality

- Do not claim something works unless you ran it. Say what you ran and what you saw.
- Mark each finding as **measured** (give the timestamp or frame) or **estimated**.
- Learn techniques and style from the reference. Do not copy its characters, artwork,
  logo, music or voice.
- Do not commit video, audio or reference frames. Put a public link in the report instead.
