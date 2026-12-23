# Agent 3: a second story, only from a script

Status: READY
Round: 4

## Goal
`film-cake` works: a story written as data becomes a film. Prove that it was not luck. Fix the engine
where it disagrees with the character, add sound and moving props, and make a second film of another
kind with **no new code in the film's own file**. The manager finished your round 3 (reel and pull
request) and made the clip again with the new bodies and faces: look at
`reports/agent-3/round-3/clips/film-cake.mp4` first.

## Fix, in this order
1. **Walk and stop.** `bodyAt` in `src/film/plan.ts` cuts the list of actions after every walk. So
   the soft stop of the character is lost: the feet jump 88-106 px in one frame (measured), and the
   film believes she stands up to 150 px from where the character would stop. Always pass the
   **whole** list and the start `x`, and take the position from `actionsX` in `../character`
   (also for camera, looking and `follow`). Delete `walkDistance` and the old single-action props.
2. **Voice.** Pass `stress={(f) => speechStress(cues, f)}` (from `../face`) to the speaker. Agent 1
   builds the movement now; passing it early is harmless.
3. **People.** Names come from `PEOPLE` in `src/shared/cast.ts`, so Sam and Mia can be used.
4. **Night.** Everything is one saturated blue. Keep some colour of the things, darker corners, warm
   light near lamps; people must stand out. Remove the stripes in the dark living-room window.
5. **Shadows.** People look pasted on. Add a soft shadow that falls away from the main light of the
   set, and a thin light edge on the lamp side at night. It may not cost more than 20% render time.
6. **The plate** is flat and small: give it a rim, crumbs and a fork, and tilt it to the camera.

7. **Speed.** Measure `film-cake` took 16 minutes for 25 seconds at scale 0.67 on 2 CPUs.
   Find the slowest layers (blur and filters are likely), draw still layers once, and aim for half.

## New
8. **Moving props.** `props` get keys (`frame`, `x`, `y`, `rotate`, `scale`), eased, and may start in a
   hand and leave it.
9. **Sound.** `sounds: [{ sound, start, volume }]` in a scene, and quiet room tone per set. Make the
   sounds with your own script (`src/film/sounds.mjs`, plain math, no downloads) into `public/sfx/`:
   footsteps, whoosh, pop, door, birds, night. Footsteps come by themselves with a walk. Each file
   under 300 KB. Speech must always be louder.
10. **`bedroom`**, a new set as good as your others, with a bed one can sit on (state the seat height
   in the report). `Stage.tsx` has a stand-in by the manager; replace it.

## The film: `film-balloon`, 20-30 seconds, without words
1. Street, day: Leo walks in with a balloon; the camera follows. He stops and points at the bakery.
2. The balloon slips away and rises. Cut to his face; then the empty sky.
3. Rosa walks in, stops beside him, and holds something out: your own idea for a twist, a warm end.
Everyone must stop in view at least twice. Use pacing from `docs/SPEC.md`. No music. The feeling must
be clear without sound and without captions.

Order: 1-3, save; the film with sounds, save; then 4-7 and 10.

## Acceptance
- [ ] `npm run check` and `npm test` pass; `film-cake` still plays, `combined-*` too
- [ ] `film.test.ts`: position in the film equals `actionsX` at every frame of a walk-stop-turn-walk
      list, and no foot moves more than 40 px in one frame
- [ ] `film-balloon` is one script file; the report says which engine code you had to add for it
- [ ] Contact sheet of `film-balloon` with 40 or more frames, also looked at without sound: write
      what a stranger would understand
- [ ] Render time of 120 frames of `film-cake` before and after, in the report
- [ ] Night and shadows: before and after stills of `combined-sets` (420) and `film-cake` (184)
- [ ] Sheets in `reports/agent-3/round-4/`; `REPORT.md` with the updated "how to write a script" and an
      honest list of what still looks weak
- [ ] `clips/` and `showreel.mp4` (AGENTS.md, section 5): the film with sound, and `before` from
      `../round-3/clips/`
- [ ] `scripts/submit.sh` succeeds. **Keep time for this**: render the reel before you add extras

## Manager review
Round 3 accepted. The script format is clear, bad scripts give useful errors, and the light on faces
is fixed. The session ended before the reel and the pull request; your PROGRESS.md was good enough to
finish it from. Next time render clips one after another in the background and submit early.
