# Rules for agents

You are worker agent 1, 2, 3, 4 or 5, the critic, agent 6 ([docs/CRITIC.md](docs/CRITIC.md)), or the finisher, agent 7; your prompt says which. A manager reviews and merges your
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

Then read `docs/tasks/agent-<N>.md`, `docs/PLAN.md`, `docs/SPEC.md`, `docs/ANIMATION.md` and
`docs/STATUS.md`. For the reference video,
see `reference/README.md`.

For code tasks, install once per session with `npm ci`, then:

| Command | What it does |
|---|---|
| `npm run check` | Checks types and test-renders the middle frame of every demo |
| `npm test` | Runs all test files |
| `npm run sheet -- <id> work/a.jpg [from] [to] [count]` | Many frames in one image. **Look at it** after each change |
| `npm run still -- <id> <frame> work/a.png` | One full-size frame |
| `npm run video -- <id> work/a.mp4 [scale] [from] [to]` | Video, or a part of it; scale 0.5 is faster |
| `npm run align -- public/audio/x.wav` | When each word of a narration is spoken |
| `npm run cues -- public/audio/x.wav` | Mouth shapes from English speech |
| `npm run reel -- reports/agent-<N>/round-<R>` | Showreel for the user, see section 5 |

If the browser does not start, set `REMOTION_BROWSER` to a Chrome headless shell.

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
| Code | your folders in `src/` |
| Showreel and its clips | `reports/agent-<N>/round-<R>/showreel.mp4`, `clips/` |
| Preview images of your own demos | `reports/agent-<N>/round-<R>/`, JPG, under 500 KB each |
| Downloads, frames, renders, experiments | `work/` (never uploaded, lost with the session) |

`OWNERS` lists the folders each agent may write to. The manager owns everything else. If you
need a change there, such as a dependency, ask under "Requests to manager" in your report.

**Agent 7 works alone** and may repair every part; the next lines are for agents 1 to 5.

**Five agents work at the same time.** All start from the same `main`, so in your renders the parts of the others are
still the old ones. Do not wait for them and do not repair their parts; keep the names, props and exports that others
use. The manager joins everything at the end of the round.

## 5. Show the user your work

The user does not read code, so every round ends with a short video that shows what you did
and what got better. It is required from round 3, and wanted in round 2.

1. Render each thing worth showing as a clip into your round folder:
   `npm run video -- <demo-id> reports/agent-<N>/round-<R>/clips/<demo-id>.mp4 0.67`.
   Keep the demo id the same in every round, so the next round can compare with it.
   `before` may point into the folder of another agent, for example `../../agent-2/round-5/clips/face-hair.mp4`.
2. Write `showreel.json` in the same folder:

```json
{
  "who": "এজেন্ট ১",
  "title": "রাউন্ড ৩: হাঁটা এখন স্বাভাবিক",
  "subtitle": "এই রাউন্ডে কী বদলেছে",
  "items": [
    { "title": "পা আর পিছলায় না", "note": "পায়ের দিকে তাকান।", "seconds": 6,
      "before": "../round-2/clips/character-walk.mp4", "src": "clips/character-walk.mp4",
      "steps": [{ "atS": 0, "text": "সাধারণ গতি" }] }
  ],
  "weak": ["হাতের আঙুল এখনও শক্ত দেখায়"],
  "next": ["দৌড়ানো যোগ করা"]
}
```

   All options are in `src/showreel/Showreel.tsx`: `rate` (slow motion), `startS`, `sound`, images.
3. **Render clips and reel early**; an agent was cut off here in round 3. If time is left,
   improve and render again.
   Run `npm run reel -- reports/agent-<N>/round-<R>`. It takes several minutes, so save first
   and run it in the background if your commands time out. Then watch it, or look at frames of it.

Rules:
- 30 to 60 seconds, 4 to 8 items, under 5 MB; all clips together under 10 MB.
- Text is short, simple **Bengali**, with no technical words. This is the only place for Bengali.
- Use `before` whenever an earlier round has the same demo. For something new, leave it out.
- Show real renders only, and be honest in `weak`. If something did not improve, say so.
- Never use footage, images or sound from the reference: this repository is public.
- With the pull request link, also give the user the `showreel.mp4` file itself in the chat,
  and one or two simple sentences about it.

## 6. Deliver

When the first items are done, and again after every later one:

```bash
bash scripts/save.sh <N> "Finish round <R>"
bash scripts/submit.sh <N> "Short title of the work"
```

**Submit in the middle, not at the end.** In round 4 all three sessions stopped about 25 minutes after the
start, without a video or pull request. So: build the first two or three items, then make clips, reel and a short
report, and submit. Then go on with the next items, and run both commands again: the same pull request is updated.
Say in the report which items are not done yet, and leave them unticked in `PROGRESS.md`: then a new session
can go on with them.

This checks the work, opens the pull request and marks the task as submitted. Give the user
the link. If you cannot finish, save instead of submitting, and tell the user to paste the
same prompt into a new session.

Never push to `main`, force-push, merge a pull request, or touch another agent's branch.
You do not need GitHub Actions, Releases, Issues or Pages.

## 7. Token safety: this repository is PUBLIC

Never put the token in a file, commit, remote URL, report or pull request, and never print
it. If it leaks, tell the user at once to revoke it on GitHub.

## 8. Quality

**Everything is drawn by code (user's rule, 2026-12-23).** People, clothes, places and things are shapes and
numbers written in Remotion. No AI-generated pictures or videos anywhere: not in a film, not traced into
curves, not as a target to measure, not in reports. If a session has an image or video generator, do not use it.

- **Look with the eyes of a viewer.** After each change render it, open the picture at full size, and
  ask: does anything look odd, crooked, stiff or creepy? The user judges only by eye. A passed test
  does not make an ugly picture good. Compare with `study-face`, the reference video and the round before.
- **How to use the reference (user's choice for the look):** look at its frames in `work/` and ask *how* it is drawn: where is it dark, how fine
  are the lines, how far does a head turn. Then draw our own people with our own numbers. Do not trace it and do not copy its designs.
- Work in passes: get one thing really good before you start the next, and save. Three finished
  things are better than eight half-finished ones; say honestly what you did not reach.
- Do not claim something works unless you ran it. Say what you ran and what you saw.
- Mark each finding as **measured** (give the timestamp or frame) or **estimated**.
- Learn techniques and style from the reference. Do not copy its characters, artwork,
  logo, music or voice.
- Do not commit videos other than your clips and showreel, nor any audio or frames from the reference.
- English is the main language: code, comments, reports, speech and on-screen text.
