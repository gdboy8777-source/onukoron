# Agent 3: a film from a script, and better light

Status: READY
Round: 3

## Goal
Make the first real film. Build `src/film/`: a component that turns a script (data) into a
video, using all three parts. This is the heart of the final engine: later, a new video should need
only a new script. Look first at `src/check/demos.tsx` and render `combined-talk`,
`combined-sets` and `combined-walk`: they show how the parts fit, and what is wrong with the light.

## 1. Light and set fixes, in `src/scene/`
- Lights are painted over the people: the hood lamp shines through Nora's arm and the street lamp
  bleaches Rosa's face. The bulb and its flare belong **behind** the characters; only a soft, weak
  glow and the mood may lie on top of them. Faces must stay readable in every mood.
- Window beams cross faces with a hard edge. Soften them, or keep them on wall and floor.
- The street bunting covers heads. Hang it higher or put it behind the people.
- Night walls look grey-lilac: use a deeper blue. The kitchen floor looks like bricks: draw a clean
  checkerboard in perspective.

## 2. The film engine, in `src/film/`
- `types.ts`: a `FilmScript` that can be saved as JSON. Scenes with set, mood, length, `shots`,
  transition and caption; for each character the start position, `actions`, expressions, turn, gaze
  and what is held; and lines: who speaks, audio file, cues and start frame.
- `Film.tsx`: plays a script, with the audio. The speaker gets the cues, the others listen.
  Useful defaults: listeners look at the speaker, and heads turn towards the speaker.
- Clear errors for bad scripts: unknown name, a line longer than its scene, a shot under 12 frames.
- `src/film/` may import from `../character`, `../face`, `../scene` and `../shared`, always through
  their `index.ts`. Do not edit the folders of agents 1 and 2.
- Agent 1 is building `actions` for the character now. Pass `actions`, **and** also the old props
  (`action`, `actionStartFrame`, `speed`, `fromAction`) for the current entry, so it works before
  and after that work is merged.

## 3. The film: `film-cake`, 20-30 seconds, in `src/film/demos.tsx`
"The last piece of cake", our own little story:
1. Kitchen, `memory` or night, caption "Last night": Leo looks at a cake on the counter and walks away.
2. Living room, day: Nora asks who ate it. Use the test line `public/audio/test-line-en.*`
   (Nora until frame 432, then Leo). Cut to the listener at least twice.
3. The twist: Rosa stands alone, looks left and right, smiles at us, and holds the empty plate.
Use the pacing in `docs/SPEC.md`. You draw the cake and the plate. No music.

Build in this order, saving after each: light fixes, script types and `Film`, the three scenes.

## Acceptance
- [ ] `npm run check` passes, and all demos render, `combined-*` too
- [ ] `combined-sets` at frames 60, 250 and 420: no light source in front of a person, and every
      face readable; before and after stills in the report
- [ ] `film-cake` is made only from a script file, without code of its own; changing a line, a set
      or a shot in the script changes the film
- [ ] `src/film/film.test.ts` shows the three script errors
- [ ] No hand or prop goes through another person; checked on a contact sheet with 40 or more frames
- [ ] Your existing demos keep their ids, so the user can compare rounds
- [ ] Contact sheets in `reports/agent-3/round-3/`, the film with sound as `clips/film-cake.mp4`
      (under 5 MB);
      `REPORT.md` with a short "how to write a script" and an honest list of what still looks weak
- [ ] `clips/` and `showreel.mp4` (AGENTS.md, section 5), with `before` from `../round-2/clips/` for
      the moods, and the film with its sound
- [ ] `scripts/submit.sh` succeeds

## Manager review
Round 2 accepted; the sets are the best looking part of the project, and your measurements were
honest and useful. The light problem was not visible with the grey puppets. In the showreel use
moving clips instead of pictures with many tiny frames.
