# Agent 7, the finisher: repair what the critic found

Status: READY
Round: 10

You are **one** person who owns the whole picture: script, bodies, hands, faces, hair, props, places and camera. Agents 1 to 5 wait, so nobody
works beside you. Until now five people each made a good part, and the films still make no sense: people appear out of nothing, cups move by
themselves, nobody holds anything. You build **nothing new**. You take the list of the critic and repair it, picture by picture, until a stranger
could watch the films without laughing at the wrong moment.

## Read first

1. `reports/agent-6/round-9/FINDINGS.md`: every fault with its second, a marked picture (`marked/C-xxx.jpg`), the cause and "Done when". **Open the pictures.**
2. `reports/agent-6/round-9/REPORT.md`, sections 3 and 6 (root causes; what is good and must stay).
3. `SKILL.md` and `docs/skill/`: how the films are written. `docs/style/HEAD.md` and the demo `study-face`: the look.

The critic can be wrong. If the picture does not show the fault, write that in your table and go on.

## How you work: one fault at a time

1. Look at the marked picture. Say in one sentence what a real person would do there.
2. Repair the **cause**, once, for all films. A trick for one shot only is not a repair.
3. Render the same moment: `npm run -s still -- film-basement <atS x 60> work/C-001.png` (60 frames per second), and for a movement a sheet:
   `npm run -s sheet -- film-basement work/C-001.jpg <from> <to> 12`. **Look at it at full size.** Compare with the marked picture.
4. Ask the "Done when" of the fault. Not reached: go back to 2. Look also for something you broke next to it.
5. Reached: save the still as `reports/agent-7/round-10/after/C-001.jpg` (960 px wide), write a row in `FIXED.md` there
   (`id | what I changed | what I see now | done / partly / not a fault`), and run `scripts/save.sh`.

Never tick a fault because the code looks right. Only the picture counts.

## Order. One step is about one session. Save after each fault, submit after each step

**Step 1. Nobody appears, floats or moves by magic** (all blockers)
- **People enter.** `showFrom`/`hideFrom` in `Film.tsx` let a person fade in over 3 frames in full view: C-044, C-011. Allowed from now on only
  while the person is out of the picture; everybody else walks in, is uncovered by a door, or is there after a **cut**. Make `check-film` report an
  error when `showFrom` falls inside a shot that shows that place. Repair all uses in the three films.
- **Lying down**: C-003, C-007, C-062. Rewrite `lie` (`src/character/pose.ts`): back on the mattress, head in the pillow, blanket drawn **over** the body up to the
  chest, one arm on the blanket, eyes shut while asleep. Then waking up: eyes, head, elbow, sit up.
- **The third cup**: C-001. Nora's hand touches the cup, pushes it across the table and lets go. Cup and hand move together.
- **The pipes**: C-004. No loose pipes. A dark basement or a wall with a pipe on it, and somebody who listens. **He parked**: C-040, a car at the kerb.

**Step 2. Hands really hold and touch**
- Build one system in `src/character/`, `src/hands/` and `src/film/props.tsx`: each prop has a **grip point, an angle and a hand shape**; the thumb is drawn in front of the
  prop and the palm behind it; either hand can hold. An action can get a **target point on the stage**: the hand goes exactly there, and the elbow follows.
- With it the actions: hold a cup and drink, push, give, knock, turn a key, open a door, carry a case, phone at the ear, forearms resting on a table.
- A test: during contact, hand and thing are less than 6 px apart (at 1920 wide).
- Then C-002, C-005, C-019, C-027, C-046, C-047, C-048, C-064, C-071, C-072, C-074, C-075. The size of a prop always fits the hand: a key is as long as a finger.

**Step 3. The picture shows the sentence** (`film-basement` from start to end)
- For every sentence write in the script which **thing** it names and **who** does it; that is what the shot shows. C-006, C-008, C-012, C-013, C-020 to C-026, C-028, and the rest of `basement`.
- Never the same framing twice within 20 seconds. Between two faces there is a hand, a cup, a door, a whole room. In a shot longer than 2 seconds somebody does something.
- The listener's mouth stays shut: C-045. No mouth shape stays longer than 0.2 s inside a word: C-025.

**Step 4. Heads**: C-015 (hairline of all people), C-073 (laughing jaw), C-049 (neck of the boy), C-043 (a laugh that moves), and C-012 if the wet hair is still open.

**Step 5. `film-thursday`**, **Step 6. `film-robot`**: the rest of their lists, then every shot once more from start to end.

**Step 7. `SKILL.md`**: put the rules that came out of this into it, so that a new film does not make these mistakes again.

## Rules for you

- You may change everything in `src/`, also `src/shared/`, `src/Root.tsx`, `SKILL.md`, `docs/skill/`. Not: `scripts/`, `docs/tasks/`, the reports of others.
- Do not change the narration, the voice or the stories. The words fix the times.
- Keep what is good: list in the critic's report, section 6. Look at one shot of each film after every change of a shared part.
- **Do not render a whole film** (about 40 minutes): stills and sheets, and clips of 4 to 9 seconds for the reel. The manager renders the films.
- The reel shows only before and after of the same second: `"before": "../../agent-6/round-9/marked/C-001.jpg"`, `"src": "after/C-001.jpg"`, or a clip.
- Submit after step 1 already. Leave the later steps unticked in `PROGRESS.md`; the next session goes on with them.

## Acceptance

- [ ] Every blocker is done: C-001, C-003, C-004, C-007, C-040, C-044, C-062
- [ ] `FIXED.md` has a row for every finding, and `after/` a picture for each one that is done
- [ ] No person fades in or out inside a picture, and `check-film` fails if somebody tries
- [ ] No prop moves without a hand, and no hand holds a prop without closed fingers
- [ ] `npm run check` and `npm test` pass
- [ ] `showreel.mp4`: same second, before and after
- [ ] `scripts/submit.sh` succeeded
