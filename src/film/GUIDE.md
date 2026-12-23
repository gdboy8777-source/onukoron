# Director's guide: from a narration to a film script

This is how a new agent turns a narration (a `.wav`, its `.txt`, `.words.json`, `.cues.json` in `public/audio/`) into one data file,
like `src/film/scripts/robot.ts` (a comedy) or `thursday.ts` (a drama). Round 6 turns this page into the director skill.

## 1. Steps

1. **Read the text and the word times.** Print `public/audio/<name>.words.json` as `word@second`. Write down, for each sentence:
   who is there, where, what happens, what each person feels. Funny story: find the *set-up*, the *wait*, the *picture*.
2. **Cut it into scenes.** A scene is a place and a light (set + mood). New place or new time = new scene. Start each scene at a word:
   `start: W("Ten")`. The scene lasts until the next one starts.
3. **Cut each scene into shots.** A shot starts at a word (`at: W("pointed")`) and lasts to the next shot. Rules of thumb:
   - Every picture shows what is said *now*. Put the cut at the first word of the thing (-6 to +3 frames of it, see section 5).
   - Hold a funny or sad picture 40-60 frames. Comedy = set up, wait, then the picture.
   - Alternate wide, two-shot and close-up. Never two close-ups in a row of the same person. A shot is at least 12 frames.
   - A close-up never shows another face cut in half (`cutFaces` finds it; the test prints a note).
4. **Choose people.** Cast ids below; or a new design as data (`designs: [...]`: copy a cast person, change colours and `outfit`).
   Indoors use `scale` 0.8, on the porch and the street 0.62. Stand people at different `x` and, for depth, different `y` (960 = floor line).
5. **Act.** Per person: `actions` (what the body does), `expressions` (the face), `gaze`/`turn` (where they look), `held` (a prop in the hand).
   Quotes: `quotes: [{ who, from: W("there"), to: W("humming.") }]` makes the lips follow the narrator's voice for those words.
6. **Props that act.** `props: [{ prop, x, y, scale, keys: [{ frame: W("kitchen."), x: 1500 }] }]` moves a prop from key to key (x, y, rotate, scale, eased).
   A robot prop at person scale `s` is drawn with `scale: s / 0.62`.
7. **Sounds.** `sounds: [{ sound: "sfx/bump.wav", start: W("bumped"), volume: 0.5 }]`. No music. The narrator is always louder (volumes 0.1-0.5).
8. **Check.** `npx tsx src/film/<name>.test.ts`, `npm run check`, `npm test`; then `npm run sheet -- film-<name> work/a.jpg 0 <last> 48` and *look* at it.
   Then render clips with sound: `npm run video -- film-<name> out.mp4 0.5`.
9. Register it in `src/film/demos.tsx` as `filmDemo("film-<name>", script)`.

## 2. Words (the most common mistake)

`W("word", plus, nth)` is the start of a word, `E(...)` its end. Words are compared without capitals and punctuation:
`It`, `it` and `it.` are the *same* word, so count every time it is spoken and give `nth`. Examples from `robot.ts`: `W("And", 0, 3)`
(the 3rd "and"), `W("robot.", 0, 2)`. The error message names the word and how many times it exists. Never type frame numbers except for 0 and small offsets.

## 3. Tables

### Sets (`set:`) and moods (`mood: day | dusk | night | memory`)

| Set | What it is | Seats / heights (px above the floor line y=960) | `state` |
|---|---|---|---|
| `livingRoom` | peach wall, sofa, rug, window | sofa seat about 150 | |
| `kitchen` | kitchen with table | | |
| `diningRoom` | table for three | chair seat about 150 | |
| `street` | shops, lamp, bench. `dusk` = violet and warm evening | bench seat about 130 | |
| `houseNight` | small blue house, porch, lamp, door at x 1640-1900, street lamp left | porch deck at y 905-1015 | `doorOpen` 0..1, `police` 0..1 (red/blue flashes) |
| `bedroom` (new) | night or day, bed, lamp, phone on the bedside table | **mattress top 150** (use `seat: 150`), bedside table top 205, lamp shade 330 | `lampOn` 0..1, `phone` 1 = on table / 0 = taken |
| `hallway` (new) | stairs, mirror table, coat rack, window, **front door** x 1480-1780 with a porch behind it | door top is 444 px high at the wall | `doorOpen` 0..1, `lampOn` 0..1 (0 = dark hall, only window and porch light) |

Light: in the evening and at night people get a warm edge on the side of the main light; in an open door it is strong (`lightOf` in `scene/light.tsx`).
`lightDir: 1 | -1` on a scene flips the side.

### People (cast ids)

`nora` (adult woman, denim jacket), `leo` (child), `rosa` (elder woman, grey bun), `sam` (adult man, flannel), `jess` (adult woman, green cardigan),
`tyler` (young man, hoodie). Own people: see `thursday.ts` (`BOY`) and `robot.ts` (`ROSA_PJ`, `COP1`, `COP2`): spread a cast person, change `id`, colours, `outfit`.

### Actions (`actions: [{ frame, action, view?, seat? }]`)

`stand`, `talk` (automatic while a line is spoken), `walk` (with `speed`, `mood`), `point`, `hold`, `knock`, `reach`,
`sit` / `lie` (with `seat` = height of the seat), `phone`, `crossArms`, `coverFace`, `laugh`, `shrug`.
Until the body agent has built an action it falls back to `stand`. `view`: `front | quarter | side | back`.

### Expressions (`expressions: [{ frame, expression, intensity }]`)

`neutral surprise smile delight worry anger shout sideEye sad cry fear suspicious disgust laugh think`. `intensity` 0..1; use 0.3-0.6 for quiet feelings.

### Props (`props` on the set, `held` in a hand, `foreground` close to the lens)

| Name | Origin | Notes |
|---|---|---|
| `cake`, `plate` | base | |
| `key` | the grip | hangs from the hand |
| `robot` | middle of the underside on the floor | 105 px wide at scale 1; two lights are the "eyes"; blinks |
| `robotSweater` | same | knitted sweater, sleeves, face looks out of the neck |
| `slipper` | middle of the sole | on the floor |
| `slipperUp` | the fist | held like a sword |
| `phone` | the palm | screen glow |
| `armchair` | middle of the floor | seat 120 px at scale 1, 270 px wide; use scale 1.4 and `seat: 168` |
| `leaves` | base | soft dark leaves; put in `foreground` with `blur` |

### Sounds (`public/sfx/`, made by `node src/film/sounds.mjs`)

`step`, `knock`, `door-open`, `door-close`, `key`, `car-door`, `night` (loop), `room` (loop), `dread` (loop), `siren`, `vacuum` (loop), `bump`, `rustle`, `phone`, `doorbell`, `creak`.
Footsteps of every walk are added by the engine. Add a sound: write a function in `sounds.mjs`, run it, commit the `.wav` and `manifest.json`.

### Shot helpers (`src/film/shots.ts`), used as `{ at: W("x"), ...closeUp("rosa") }`

| Helper | Picture |
|---|---|
| `wide({x,y,zoom})` | everybody; `zoom` 1 = whole stage |
| `closeUp(who, {zoom, look, at, dy})` | one person, off centre with space to look into (`look` 0.3) |
| `twoShot(a, b, {zoom, mix})` | the camera between two people |
| `overShoulder(who, over)` | `over` is soft (blurred) at the edge; give `over` a bigger `y`, `scale` x 1.1 and `view: "back"` |
| `lowAngle(who)` / `highAngle(who)` | looming / small person |
| `floorLevel(x, {zoom, toX})` | camera on the floor: feet, boots, a robot |
| `pushIn(shot, 1.15)` / `pullOut` | slow zoom |
| `shaky(shot, px)` | hand-held shake (2 = nervous, 4 = bump) |
| scene `foreground: [{ prop: "leaves", x, y, blur }]` | soft things in front of everybody |

Low-level shot fields (`FilmShot`): `focus {who, zoom, zoomTo, at, dx, dy, follow, with, mix, look}`, `from`/`to` camera views, `shake`, `soft`.

## 4. Mistakes to avoid

- Everybody in a row in quarter view and half the picture an empty wall: use `twoShot`, `closeUp` with `look`, different `y` and `scale`.
- A laugh, a stare or an object that needs time: cut early, then hold. Do not cut away at the funny moment.
- Persons that are off screen in the last picture: `hideFrom` the cut frame, so they do not appear in the robot's last shot.
- Do not reuse the same `id` of a cast person with different clothes: make a new design id.

## 5. Checks every film needs

`src/film/robot.test.ts` is the template: it resolves the script, checks that every scene start, shot start, quote and sound is within
-6 and +3 frames of its word, compiles and validates the film, and lists close-ups that cut a face. `--table` prints the sync table.
