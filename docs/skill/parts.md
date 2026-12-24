# All parts, by name

Everything a script may name. The checker (`src/film/validate.ts`) lists the same names in its error messages.

## Sets (`set:`) and moods (`mood: day | dusk | night | memory`)

| Set | What it is | Heights above the floor line (y = 960) | `state` |
|---|---|---|---|
| `livingRoom` | peach wall, sofa, rug, window | sofa seat about 150 | |
| `kitchen` | kitchen with table | | |
| `diningRoom` | table for three | chair seat about 150 | |
| `street` | shops, lamp, bench; `dusk` = violet, warm evening | bench seat about 130 | |
| `suburb` | street of houses | | |
| `diner` | booths, counter, window to the street (stand-in until round 7 is merged) | | |
| `car` | inside of a car, two seats (stand-in until round 7 is merged) | | |
| `houseNight` | small blue house, porch, lamp, door at x 1640-1900 | porch deck y 905-1015 | `doorOpen` 0..1, `police` 0..1 |
| `bedroom` | bed, lamp, phone on the bedside table | mattress top 150 (`seat: 150`), table top 205 | `lampOn` 0..1, `phone` 1 on table / 0 taken |
| `hallway` | stairs, mirror, coat rack, window, front door x 1480-1780 | door top 444 | `doorOpen` 0..1, `lampOn` 0..1 |

`lightDir: 1 | -1` on a scene flips the side of the main light. At night and at dusk people get a warm edge on the lamp side.

## People (`who:`)

Cast: `nora` (adult woman, denim jacket), `leo` (child), `rosa` (elder woman, grey bun), `sam` (adult man, flannel),
`jess` (adult woman, green cardigan), `tyler` (young man, hoodie). Faces and bodies are in `src/shared/cast.ts`.
A new person is data: copy a cast person, change colours and `outfit` (see `ROSA_PJ`, `COP1` in `robot.ts`, `BOY` in `thursday.ts`),
and list it in `designs: [...]`. Never reuse a cast `id` with other clothes.

Outfit kinds (`outfit: { top, layer?, bottom, shoes }`, each `{ kind, color, shade, pattern? }`, `src/shared/types.ts`):
top `tee longSleeve hoodie sweater blouse uniform pajamas`; layer `flannel denimJacket cardigan`;
bottom `jeans chinos leggings joggers shorts pajamas`; shoes `sneakers boots flats slippers`. `pattern`: `plain stripes dots plaid`.
Hats: `hat: { kind: "policeCap" | "baseballCap" | "beanie", color, shade }`. Hair: `hairStyle` (see cast: `short`, `bob`, `messy` ...), `hair`, `hairShade`.

## Actions (`actions: [{ frame, action, view?, seat? }]`)

`stand`, `talk` (automatic while the person is quoted), `walk` (`speed`, `mood`), `point`, `hold`, `knock`, `reach`,
`sit` / `lie` (with `seat` = height of the seat), `phone`, `crossArms`, `coverFace`, `laugh`, `shrug`.
`view`: `front | quarter | side | back`. An action the body does not have yet falls back to `stand`.
`rest` (posture between actions): `sad tense shy proud tired relaxed`.

## Expressions (`expressions: [{ frame, expression, intensity }]`)

`neutral surprise smile delight worry anger shout sideEye sad cry fear suspicious disgust laugh think`.
`intensity` 0..1. Use 0.3-0.6 for quiet feelings, 0.8-1 only for the peak.

## Props (`props` on the set, `held` in a hand, `foreground` near the lens)

| Name | Origin | Notes |
|---|---|---|
| `cake`, `plate` | base | |
| `key` | the grip | hangs from the hand |
| `robot` | middle of the underside, on the floor | 105 px wide at scale 1; two lights are the eyes. At person scale `s` draw at `s / 0.62` |
| `robotSweater` | same | knitted sweater |
| `slipper` | middle of the sole | on the floor |
| `slipperUp` | the fist | held like a sword |
| `phone` | the palm | screen glow |
| `armchair` | middle of the floor | seat 120 px at scale 1; use scale 1.4 with `seat: 168` |
| `leaves` | base | soft dark leaves; put in `foreground` with `blur` |
| `cup` | middle of the saucer | 84 px wide, steam; slides with `keys` |
| `suitcase` | the grip | hangs from the hand, 150 x 105 px |
| `pipes` | middle of the floor | old pipes that clank, a drip; 420 x 440 px |
| `cheese` | middle of the board | a board with a bite of cheese, crumbs, a wrapper and a knife |
| `rainGlass` | top left of the window | rain on a window 1320 x 520 px: x 300, y 150 in the diner |

Prop keys: `keys: [{ frame: W("kitchen."), x: 1500 }]` moves x, y, rotate, scale from key to key (eased).

## Sounds (`public/sfx/`, made by `node src/film/sounds.mjs`)

`step`, `knock`, `door-open`, `door-close`, `key`, `car-door`, `night` (loop), `room` (loop), `dread` (loop), `siren`, `vacuum` (loop),
`bump`, `rustle`, `phone`, `doorbell`, `creak`. Footsteps of walks are added by the engine. Volumes 0.1-0.5; the narrator is always louder.

## Shot helpers (`src/film/shots.ts`), used as `{ at: W("pointed"), ...closeUp("rosa") }`

| Helper | Picture |
|---|---|
| `wide({x,y,zoom})` | everybody; zoom 1 = whole stage |
| `closeUp(who, {zoom, look, at, dy})` | one person, off centre with space to look into (`look` 0.3); `at`: face/body/hands/feet |
| `twoShot(a, b, {zoom, mix})` | camera between two people |
| `overShoulder(who, over)` | `over` is soft at the edge; give `over` a bigger `y`, `scale` x 1.1, `view: "back"` |
| `lowAngle(who)` / `highAngle(who)` | looming / small person |
| `floorLevel(x, {zoom, toX})` | camera on the floor: feet, boots, a robot |
| `pushIn(shot, 1.15)` / `pullOut` | slow zoom |
| `shaky(shot, px)` | hand-held shake (2 nervous, 4 bump) |

Low-level (`FilmShot`): `focus {who, zoom, zoomTo, at, dx, dy, follow, with, mix, look}`, `from`/`to` camera views `{x, y, zoom}`, `shake`, `soft`.
The stage is 1920 x 1080 px; zoom 2 shows 960 x 540 px.

## How to add something that is missing

- **A prop**: add a draw function to `PROPS` in `src/film/props.tsx` (pure SVG, origin as in the table, 3-4 px outline of a darker tone),
  add its name to `PropName` in `src/film/types.ts` and `KNOWN_PROPS` in `src/film/validate.ts`.
- **A person**: data only, in `designs` (above).
- **A sound**: write a function in `src/film/sounds.mjs`, run `node src/film/sounds.mjs`, commit the `.wav` and `manifest.json`.
- **A place**: `src/scene/sets/` belongs to another agent. Use the nearest set and dress it with `props` and `foreground`; write the wish in the report.
