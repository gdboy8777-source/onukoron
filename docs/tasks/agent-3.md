# Agent 3: a second story, and pictures with depth

Status: READY
Round: 5

## Goal
`film-thursday` proves it: the pictures follow the voice, and a stranger understands the story. Now show that the
system can also be **funny**, make places as rich as `docs/style/target-look.jpg`, and direct with more variety.
Watch `reports/agent-3/round-4/clips/film-thursday.mp4` first, with sound.

New narration: `public/audio/robot.wav` (53 s, `.txt`, `.words.json`, `.cues.json`). Agents 1 and 2 build, at the same
time, `sit`, `lie`, `phone`, `laugh`, `coverFace`, `crossArms`, `shrug`, uniforms, pajamas and hats (`types.ts`). Use
these names now; until the merge they fall back to standing. Do not judge their part.

## Build, in this order. Save after each

1. **Better staging in the engine.** People were in a row, all in quarter view, with half of the picture an empty wall.
   Add helpers for: over the shoulder, two-shot, close-up with the person off centre and space to look into, low and
   high angle feeling, foreground things (soft), a slow push in, a small camera shake. A close-up never shows another
   face cut in half. People stand at different depths.
2. **Places.** `bedroom` (night, a bed one can lie in, lamp, phone on the table) and `hallway` (day and night, front door
   that opens, porch light outside); stand-ins are in `Stage.tsx`. Then improve `houseNight`: the rocking chair is cut
   by the door, the plant is a green drop, the wall is flat; add railing, steps, bushes, light on the boards. The open
   door has broken panel lines. `street` in the evening must look like evening. No wallpaper stripes over the window
   (`livingRoom`). Seats and mattress heights in the report.
3. **Light.** Pass `light` to `Head` (Agent 2 adds it) and to the shadow. People in a door with light behind them
   have a warm edge and are never grey. At night darker corners, warm pools, a colour that is not one flat blue.
4. **Props that act** (task 7 of round 4): keys for `x`, `y`, `rotate`, `scale`, from hand to hand. Robot vacuum with
   two lights that look like eyes, slipper, phone, tiny knitted sweater for the robot.
5. **The film `film-robot`** (below), with sounds. No music.
6. **`film-thursday`, second cut**: people at the table sit; Nora's last close-up is alone in the frame; the
   picture of the door is less crowded. Keep the times.
7. **Speed.** `npm run video` still needs many minutes. Measure the slowest layers and halve the time. `houseNight` logs a
   console line in every frame (a wrong SVG attribute): find and fix it.
8. **`src/film/GUIDE.md`**: how a new agent turns a narration into a script, step by step, with a table of all sets,
   people, actions, expressions, props, sounds and shot helpers. It becomes our director skill in round 6.

If you run out of time, 1-5 and 8 done well beat all of it done badly.

## `film-robot`: what we see
About 20-28 shots. Comedy needs **timing**: set up, wait, then the picture. Hold the funny pictures 40-60 frames.

| Words | Picture |
|---|---|
| Last winter ... vacuum cleaner | Police light on the house; Rosa in pajamas at the door, very serious; then the small robot |
| It was a gift from my brother Tyler ... Nobody told Grandma | Tyler puts it on the floor, proud; Rosa sleeps in a chair |
| At two in the morning ... kitchen | Dark hallway, two small lights glide by. She opens her eyes |
| She sat up ... slipper ... phone ... whispered | One picture **on each word**; the slipper held like a sword |
| there is a man in my house, and he is humming | Rosa speaks (quote, lip sync), whispering; behind her the robot passes slowly |
| Ten minutes later, two officers ... Grandma pointed | Two officers, one tall, one short; she points with the slipper |
| looked at the robot ... bumped into his boot | Low camera at the floor. Silence. Bump |
| Ma'am, he said, I believe he is unarmed | The officer speaks (quote), completely calm |
| We laughed until we cried | Nora, Tyler and Rosa laugh |
| But the next morning ... sweater | Morning light; the robot turns the corner in its sweater. Hold it |
| I asked her why ... strange one | Nora; Rosa's look |
| It gets cold at night, she said. And he works so hard | Rosa speaks, tender; she pats the robot; last picture is the robot |

## Acceptance
- [ ] `npm run check` and `npm test` pass; `film-thursday`, `film-cake` and `combined-*` still play
- [ ] Sync test for `film-robot`: every picture within -6 and +3 frames of its word
- [ ] `film-robot` is one data file; the report lists engine code you had to add for it
- [ ] Contact sheet with 60 or more frames; written as a stranger: what happens, where do I laugh, what is unclear?
- [ ] Stills of all changed sets at full size beside `docs/style/target-look.jpg`
- [ ] Render time of 120 frames of `film-thursday` before and after
- [ ] Sheets in `reports/agent-3/round-5/`; `REPORT.md`; `src/film/GUIDE.md`
- [ ] `clips/` and `showreel.mp4` (AGENTS.md, section 5): the film with sound (scale 0.5 is enough)
- [ ] `scripts/submit.sh` succeeds. **Render the reel before you add extras**

## Manager review of round 4
Accepted; the best result of the round. Word times in the script, clear errors, a sync table, own sounds. The manager
finished it: Sam reaches for the door with the key, nobody fades in like a ghost, shadows touch the feet, and the
last seconds belong to Nora. Reel, report and pull request were missing.
