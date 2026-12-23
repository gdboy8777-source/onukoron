# Agent 3, round 3: a film from a script, and better light

## Summary
`src/film/` now turns a script (plain data, can be saved as JSON) into a finished film with sound:
scenes, camera shots, transitions, captions, expressions, spoken lines with mouth shapes, held
props. `film-cake` ("The last piece of cake", 25.3 s, 3 scenes) is made only from
`src/film/scripts/cake.ts`; the component is the same one any film will use. In `src/scene/` all lights now sit
behind the people, window beams have soft edges, the bunting hangs higher and behind the people, night walls are
deep blue and the kitchen floor is a clean perspective checkerboard.

## What I delivered
- `src/film/types.ts`: `FilmScript` and its parts (JSON only).
- `src/film/validate.ts`: `validateFilm`, `FilmError`; the three required errors plus a few more.
- `src/film/plan.ts`: pure maths (timeline, where people stand, who looks at whom, mouth shapes per speaker, camera focus). No React.
- `src/film/Film.tsx`: plays a script with its audio. `src/film/props.tsx`: our own cake slice and plate.
- `src/film/scripts/cake.ts`: the story as data. `src/film/demos.tsx`: `film-cake` (one line of code per film).
- `src/film/film.test.ts`: 13 tests (`npx tsx src/film/film.test.ts`, output in `test-results.txt`).
- `src/scene/Stage.tsx`, `light.tsx`, `moods.tsx`, `sets/*.tsx`: light and set fixes. The old demo ids are unchanged.
- Pictures: `light-before-after-{60,250,420}.jpg` (left = before, right = after), `kitchen-floor-after.jpg`,
  `film-cake-overview-48-frames.jpg`, `film-cake-dialogue-40-frames.jpg`.
- `clips/film-cake.mp4` (with sound), `clips/scene-moods.mp4`, `clips/scene-sets.mp4`, `clips/combined-sets.mp4`, `showreel.json`, `showreel.mp4`.

## How to write a script
A script is `{ title, scenes: [...] }`. Frames are counted inside each scene, 60 per second. The stage is 1920x1080 and the floor is at y = 960.

```ts
const script: FilmScript = {
  title: "My film",
  scenes: [{
    set: "livingRoom",            // livingRoom | kitchen | street
    mood: "day",                  // day | dusk | night | memory
    durationInFrames: 300,
    transition: { kind: "dissolve", durationInFrames: 20 },   // how this scene comes in: cut | dissolve | wipe
    caption: { text: "Later", start: 10, durationInFrames: 90 },
    characters: [
      { who: "nora", x: 640 },                                 // nora | leo | rosa. Everything else has a default
      { who: "leo", x: 1300, expressions: [{ frame: 0, expression: "worry", intensity: 0.6 }] },
    ],
    lines: [{ who: "nora", audio: "audio/line.wav", start: 24, audioFrom: 0, audioTo: 200, cues /* from npm run cues */ }],
    shots: [
      { durationInFrames: 100, from: { x: 960, y: 540, zoom: 1 }, to: { x: 960, y: 520, zoom: 1.1 } },   // camera by numbers
      { durationInFrames: 120, focus: { who: "nora", zoom: 2, zoomTo: 2.2 } },                          // or on a person
    ],
  }],
};
```
Then add `filmDemo("film-mine", script)` to `src/film/demos.tsx`. Defaults:
- the speaker talks and gets the mouth shapes; everyone else listens (small nods, blinks);
- everyone turns the head and eyes towards whoever speaks; the speaker looks at the nearest other person;
- people face the nearest other person; override with `facing`, `turn`, `gaze`, `actions`, `held`, `listen: false`;
- one audio file can serve two speakers: each line plays its own part (`audioFrom` to `audioTo`);
- `props: [{ prop: "cake", x, y }]` puts a thing on the set; `held: [{ prop: "plate" }]` puts it in the near hand.

Bad scripts stop with a plain message, for example (from `test-results.txt`):
- `Scene 1 ("who-ate-it"): line 0 names "norah", but there is no such character. Known names: nora, leo, rosa.`
- `Scene 1 ("who-ate-it"), line 1 ("leo") runs from frame 456 to 622, but the scene is only 500 frames long. Make the scene at least 622 frames ...`
- `Scene 0 ("last-night"), shot 1 is 7 frames long. A shot must be at least 12 whole frames ...`

## Findings / design
- **Light (measured on stills, `combined-sets` frames 60, 250, 420, see the before/after images).** Before: the hood glow lay on Nora's arm (f250), the street lamp bleached Rosa's face and hair (f420), a hard window beam crossed three faces (f250), bunting covered heads (f420). After: bulbs, flares and beams are drawn behind the people; over them lies only a faint veil (about 10 % of the old strength). No light source is in front of a person and all nine faces are readable in all three moods. How: `Stage` now draws set, then grade, then lights, then the people (mood colour applied to them by an SVG filter, so it only touches drawn pixels), then the veil.
- **Night walls.** Extra blue for the set only (`SET_HUE`, `color` blend plus a darker multiply). Walls are now blue instead of grey-lilac. This is judged by eye; I did not repeat the round 2 brightness measurement (estimated: the walls are somewhat darker than before, not re-measured).
- **Kitchen floor.** Rows are equal steps of depth and the column lines run to one vanishing point; no outlines. Checked on `combined-sets` frame 160.
- **Contact check, 40 and 48 frames** (`film-cake-dialogue-40-frames.jpg`, frames 390-1030, and the 48-frame overview). At 460 px apart Nora's talking hand touched Leo's hair (frames 439-505 and 817-833, measured by eye on the first sheet). In the script I put them 660 px apart; afterwards no hand or prop crosses another person. This is a script fix: the arm reach itself belongs to agent 1 (their task limits it to 60 %).
- **Character interface.** `Film` passes `actions` and also `action`, `actionStartFrame`, `speed`, `fromAction`. After a finished walk the list is started again at the place where the person stopped, so a character that knows `actions` and one that only knows the old props stand in the same place (tested in `film.test.ts`). The walk distance formula is a copy of `walkDistance` in `character/gait.ts` (10 frame ramp); if agent 1 changes it, `plan.ts` must follow (see requests).
- **Pacing in `film-cake`** (measured from the script): 16 shots, shortest 50 frames (0.8 s), average 1.6 s; scene 2 cuts to the listener 2 times (Leo while Nora talks, Nora while Leo talks); dissolves 20 and 24 frames; caption crosses the first cut.

## How I checked it
- `npx tsx src/film/film.test.ts`: 13 tests passed; also the older tests of the scene, character and face.
- `npm run check`: all 19 demos render, `combined-*` and `film-cake` too.
- Stills and contact sheets looked at one by one (frames named above).
- `npm run video -- film-cake ...` renders with sound; the file is checked in `clips/`.
- Final: `tsc`, build and preview server of the platform.

## Not done / known problems
- Characters are agent 1's: the talk gesture often points a fist at the listener, hands are blocks, shoulders show seams. In the film this is the weakest part.
- Mouth shape and sound match as well as the face part makes them; I did not measure them in the film.
- Scene 3: Rosa's look to the left and right is small in the wide shot (head turn 0.7). It is better seen on the close-up.
- The plate in her hand is small and flat; the "empty plate" shows a few crumbs and a smear only.
- No footsteps, room tone or music (the task said no music).
- Night is a strong, even blue; shop colours are less distinct than in the day.
- `walkDistance` is copied (see above); a second walk after a first one is tested only in maths, not in a picture.
- `film.test.ts` is run by hand (`npx tsx`), there is no test script in `package.json`.

## Requests to manager
- Export `walkDistance` from `src/character/index.ts` (or tell me its final formula) so `src/film/plan.ts` does not need a copy.
- Please keep `RigProps` exported (the film imports its type).

## Suggested next step
Merge agent 1's `actions` and reduce the reach of the talk gesture, then put a second film through the same engine (a walk across the street, with `follow` camera) to prove that a new video needs only a new script.
