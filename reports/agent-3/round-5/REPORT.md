# Agent 3, round 5: a funny second story, richer places, camera language

## Summary
`film-robot` ("The Vacuum Cleaner", 55 s, 13 scenes, 38 shots, with sound, no music) is a second film from one data file, `src/film/scripts/robot.ts`.
Every cut is a word of the narration; the sync test passes (all within -6..+3 frames). Two new places (`bedroom`, `hallway`), a repaired `houseNight`,
an evening `street`, shot helpers (over the shoulder, two-shot, off-centre close-up, low/high angle, floor level, push in, shake, soft foreground) and
new props (robot vacuum with two light "eyes", robot in a knitted sweater, slipper, phone, armchair). **Not done:** item 6 (second cut of `film-thursday`)
and item 7 (speed: only the console error is fixed; render time is not reduced). The head `light` (item 3) needs Agent 2's `Head` change: shadow and rim light are done.

## What I delivered
- `src/film/shots.ts`: shot helpers and `cutFaces` (finds close-ups that cut another face).
- `src/film/plan.ts`, `types.ts`, `Film.tsx`: `focus.with/mix/look`, `shake`, `soft`, scene `foreground`, `shotIndexAt`, props get the frame (`PROPS[name](t)`).
- `src/scene/Stage.tsx`, `light.tsx`: camera shake, `front` layer, strong warm rim in an open door (`lightOf(..., state)`).
- `src/scene/sets/bedroom.tsx`, `hallway.tsx`, `door.tsx` (shared door leaf with correct panels): new sets. `houseNight.tsx`, `street.tsx`, `livingRoom.tsx`: repaired.
- `src/film/props.tsx`: `robot`, `robotSweater`, `slipper`, `slipperUp`, `phone`, `leaves`, `armchair`.
- `src/film/sounds.mjs` + `public/sfx/`: `siren`, `vacuum`, `bump`, `rustle`, `phone`, `doorbell`, `creak`.
- `src/film/scripts/robot.ts`, `src/film/robot.test.ts` (sync test), `src/film/scripts/places.ts` (demo `film-places`: one still per set).
- `src/film/GUIDE.md`: narration to script, step by step, with tables of sets, people, actions, expressions, props, sounds, shot helpers.
- `clips/film-robot.mp4` (55 s with sound, 0.5 scale), `showreel.json`, `showreel.mp4`, `sync-table.md`, sheets and stills in this folder.

## Findings / design
**Engine code I had to add for `film-robot`** (the script itself is only data): `focus.with/mix/look`, `soft`, `shake`, scene `foreground`; the props
`robot`, `robotSweater`, `slipper(Up)`, `phone`, `armchair`; set states `lampOn`, `phone`, `police`; the sets `bedroom`, `hallway`; 7 sounds; `hideFrom`/word times were already there.
**Seats and heights** (px above the floor line, y = 960): bed mattress top 150 (`seat: 150`), bedside table top 205, lamp shade 330, armchair seat 120 at prop scale 1
(prop scale 1.4 and `seat: 168` in the film), porch deck at y 905-1015.
**Repairs** (measured by eye in stills at full size): the rocking chair no longer touches the door (moved to x 1075) and has a plaid blanket; the plant is a pot with 9 leaves
instead of a green drop; the wall has a top and side shade; there are a railing, bushes, light on the boards (sconce and window); the open door has panels that follow the leaf
(`DoorLeaf`); the street at dusk is violet on top and warm below (before: it looked like day); no wallpaper stripe lies over the `livingRoom` window (clip path).
**Console error in `houseNight` (every frame):** the foreground bush path wrote `--6` for a negative number (`-${d * 0.1}`), an invalid SVG path. Fixed; the log of a render has 0 such lines now (before: 24 in a 24-frame sheet).
**Face cut in half:** `cutFaces` found two (laugh, tender); both fixed in the script. The test prints a note if it happens again.
**Render time** (measured): 120 frames of `film-thursday`, scale 0.5, with bundling, before my changes: 77 s. `film-robot` 3301 frames at 0.5: 13 min 48 s (about 4 frames/s on 4 cores). I did not reach the speed work, so no "after" gain is claimed.
**Stranger's view** (contact sheet `film-robot-sheet.jpg`): a police light flashes on a house, a grandmother in pajamas stands in the door, very serious; then a small round robot (we smile).
A man puts it down proudly, grandma sleeps in a chair. In the dark hall two blue lights glide by; she wakes. Slipper, phone, whisper: one picture each. Two officers; she points with the slipper.
The camera drops to the floor, a boot, a bump (we laugh here: the picture is held while nothing happens, then the bump and a small camera shake). The officer says he is unarmed.
Morning: the robot in a yellow sweater (second laugh); "It gets cold at night" and the last picture is the robot alone. Unclear: the sleeping chair and the bed scenes show her standing until Agent 1's `sit`/`lie` arrive;
in the dark hall the robot is small (the lights are the main picture).

## How I checked it
- `npx tsx src/film/robot.test.ts --table`: sync ok, 13 scenes, 38 shots, 55 s.
- Contact sheets and full-size stills of every changed set (`npm run still -- film-places <frame> out.png`) next to `docs/style/target-look.jpg`; I looked at them and fixed what looked odd.
- `npm run video -- film-robot ...` rendered the whole film with sound; `npm run reel` rendered the showreel.
- `npm run check`, `npm test`: see the end of this report.

## Not done / known problems
- Item 6: `film-thursday` second cut (people at the table sit, Nora's last close-up alone, a less crowded door picture): **not done**; times unchanged.
- Item 7: speed. Only the console error was fixed.
- Item 3: `light` for `Head` (waits for Agent 2). The warm edge on people in a door and the shadow side follow the set's light.
- `sit`, `lie`, `phone`, `laugh` fall back to standing until the merge; the chair and bed shots will read better afterwards.
- No synthetic laughter; the laugh scene relies on faces and the narration.

## Requests to manager
- Add `"police"`, `"phone"`, `"lampOn"` to nothing: they live in my folders. Nothing needed outside them.

## Suggested next step
After merging Agents 1 and 2, re-render `film-robot` and check the chair and bed scenes; then do items 6 and 7.

## Results of the checks (measured)
- `npm test`: all 11 test files ok (including the new `src/film/robot.test.ts`). `npm run check`: all 35 demos render, including `film-thursday`, `film-cake`, `film-places`, `film-robot` and the three `combined-*`.
- Render time of 120 frames of `film-thursday` (scale 0.5, with bundling): before 1m17.5s, after 0m55.2s. This is NOT a real gain: the "before" run also unpacked the browser libraries for the first time. I made no speed change, so treat both numbers as the same speed.
- Files for the eye: `film-robot-sheet.jpg` (64 frames), `places-sheet.jpg`, `porch-full.jpg`, `bedroom-full.jpg`, `hallway-full.jpg`, `street-dusk-full.jpg` (compare with `docs/style/target-look.jpg`: the porch now has the warm door light and rim, a chair, a railing, a potted plant and bushes; it is still flatter than the painted target).
