# Agent 3, round 4: a film that follows a narration

Written by the manager from the code and PROGRESS.md; the agent's session ended before the report.

## Delivered
- `src/film/narration.ts`: every time in a script may be a word, `{ word, nth, plus, end }`; `compileFilm` turns it into frames
- `src/film/scripts/thursday.ts`: the film `film-thursday` (31 s), one data file
- Sets `houseNight` (door opens with `state.doorOpen`) and `diningRoom` (`state.window`: seen through the window)
- `src/film/sounds.mjs` and `public/sfx/`: steps, knock, door, key, night, room
- Walks use the whole action list and `actionsX`; tests for walk and stop, for sync, and for sounds

## Measured
- `sync-table.md`: all pictures between -6 and +3 frames of their word
- 120 frames of `film-cake` at 0.67: 84 s before, 75 s after (agent's measurement)
- `film-thursday` at 0.67 on 2 CPUs: 13 min 19 s, while other work was running

## Changed by the manager
Sam uses `reach` with the key; `FADE` 3 frames instead of 8; shadow closer to the feet; a last close-up of Nora.

## Still weak
People at the table stand; three people crowd the door; flat walls, simple plants; the evening street looks
like day; `houseNight` logs a console line (wrong SVG attribute); moving props and speed (tasks 7, 8) are not done.
