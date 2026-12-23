# Agent 3: a film that follows a narration

Status: READY
Round: 4

## Goal
This is what the user will really make: a narrator tells a dramatic story, and the pictures follow the
voice, word by word. Build that into the film engine, and prove it with **`film-thursday`** (29.5 s).
Places must reach the level of `docs/style/target-look.jpg`. Read `docs/PLAN.md` first.

Sound and data are ready: `public/audio/thursday.wav`, `.txt`, `.words.json` (when each word is spoken) and
`.cues.json` (mouth shapes). Listen to it or read the word times before you plan.

## Build, in this order. Save after each

1. **Walk and stop.** `bodyAt` in `src/film/plan.ts` cuts the list of actions, so feet jump 88-106 px in one
   frame at a stop. Always pass the **whole** list and the start `x`; take positions from `actionsX` in
   `../character`. Pass `stress={(f) => speechStress(cues, f)}` to whoever speaks. Take people from `PEOPLE`.
2. **Narration in the script format.** `narration: { audio, words, cues }` on the film. Every time in a script
   (scene, shot, action, expression, turn, prop, sound, caption) may be a frame **or a word**:
   `{ word: "knocked", nth: 1, plus: -4 }`. Scenes and shots then last until the next one starts.
   A word that does not exist gives a clear error. No lips move for the narrator; a scene can mark a
   quote (`from` word, `to` word, `who`), and that person speaks it with the cues.
   Same script, other recording: everything still fits. Test this with changed word times.
3. **Views.** People who talk stand in `view: "quarter"`; walkers are in side view; `turn` goes from -4 to 4
   (`Turn`). Pass `view` through; the drawings come from Agents 1 and 2 at the same time.
   Do not wait for them, and do not judge their part.
4. **`houseNight`**: a North American street of houses in the evening, one small blue house with porch, steps,
   front door that **opens** and a lit window; a parked car. **`diningRoom`**: warm light, table for three.
   Seen through the window from outside, too. Half-realistic: perspective, wood siding, one clear light
   source, light that falls on the ground, depth in three planes. The other sets come later.
5. **Light on people.** They look pasted on. A soft shadow that falls away from the main light, a warm edge
   on the lamp side at night, a night grade that keeps some colour (now everything is one blue; SPEC:
   17-41% lower luma). No stripes in dark windows.
6. **The film `film-thursday`** (below), then **sound**: `sounds: [{ sound, start, volume }]`, made by your own
   script with plain math (`src/film/sounds.mjs`, files in `public/sfx/`, under 300 KB each): steps,
   knock, door, key, night, room tone. The narrator is always clearly louder.
7. **Moving props**: keys for `x`, `y`, `rotate`, `scale`; from a hand and into a hand. Key, door, plates.
   Give the cake plate a rim and crumbs.
8. **Speed.** 25 seconds took 16 minutes on 2 CPUs at scale 0.67. Find the slowest layers (blur and filters?),
   draw still things once, aim for half. Do this earlier if it slows you down.

If you run out of time, 1-6 done well beat all eight done badly.

## `film-thursday`: what we see
You are the director: 10 to 16 shots, your own ideas, close-ups for feelings. The words decide the cuts.

| Words | Picture |
|---|---|
| My husband says he works late every Thursday | Home: Sam puts on his jacket, a quick smile; Nora watches him, not sure |
| Last Thursday, I followed him ... office | Evening street: Sam walks, Nora far behind, careful |
| He parked outside a small blue house, took out a key, and walked right in | The house, the car; close on the key **on the word** "key"; the door closes |
| Through the window ... three. A woman. A little boy. | Nora's back in front of the lit window; one cut or move for **each** of the three |
| And my husband, laughing ... with me | Sam laughs, warm; then Nora's face, cold light |
| So I knocked. The woman opened the door, and she smiled at me | Knock on the word; door; Jess smiles, light falls on Nora |
| You must be Nora, she said. | Jess speaks this (lip sync) |
| He told us you were dead. | Jess speaks; slow push in to Nora; behind Jess, Sam stands still. Hold the silence |

The boy is `LEO` with other clothes and hair colour (a new design in the script, only data). Follow the
principles in `docs/ANIMATION.md`, above all staging, timing and reactions **after** the cause.
Restraint: this is a dark story, so few and small movements at the end.

## Acceptance
- [ ] `npm run check` and `npm test` pass; `film-cake` and `combined-*` still play
- [ ] Test: film position equals `actionsX` in every frame of walk, stop, turn, walk; no foot moves over 40 px
- [ ] Sync table in the report: 12 or more words, the frame of the word, the frame of the picture. Within
      -6 and +3 frames
- [ ] `film-thursday` is one data file; the report lists engine code you had to add for it
- [ ] Contact sheet with 40 or more frames; written as a stranger: what happens, and what is unclear?
- [ ] Render time of 120 frames of `film-cake` before and after
- [ ] Stills at full size of both new sets next to `docs/style/target-look.jpg`; write what still looks weak
- [ ] Sheets in `reports/agent-3/round-4/`; `REPORT.md` with "how to turn a narration into a script", so clear
      that another agent can do it. It becomes the base of our skill in round 6
- [ ] `clips/` and `showreel.mp4` (AGENTS.md, section 5): the film with sound; `before` from
      `../round-3/clips/` where it fits
- [ ] `scripts/submit.sh` succeeds. **Render the reel before you add extras**

## Manager review of round 3
Accepted. The script format is clear, wrong scripts give useful errors, the light on faces is fixed. The session
ended before the reel and pull request; your PROGRESS.md was good enough to finish from. Submit early.
