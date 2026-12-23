# Agent 3, round 2: stage, camera, light and captions

## Summary
`src/scene/` now has a reusable `Stage` with three original sets (`livingRoom`, `kitchen`, `street`), a camera made of hard-cut shots with eased moves, four moods (`day`, `dusk`, `night`, `memory`), a `Caption` layer and a `Transition` with `dissolve` and slanted `wipe`. Layers move at different speeds (far 0.55, wall 0.94, floor and characters 1.0, foreground 1.18). The camera is clamped, so no empty edge is ever shown. Night is **34 % darker** than day and memory has **62 % less saturation**, both measured on rendered frames and inside the ranges of `docs/SPEC.md`. Everything is checked with `npm run check`, a unit test and contact sheets.

## What I delivered
- `src/scene/Stage.tsx`: `Stage` (implements `StageProps`). Draw order: far background, back wall, furniture, `children`, foreground, light, frame edge.
- `src/scene/geometry.ts`: world size, camera maths, `clampView`, `validateShots`, `resolveCamera`, `worldToScreen`. No imports, so it also runs in Node.
- `src/scene/sets/{livingRoom,kitchen,street}.tsx`: the sets. `sky.tsx`, `light.tsx`, `moods.tsx`, `draw.tsx`: shared parts.
- `src/scene/Caption.tsx`, `src/scene/Transition.tsx`.
- `src/scene/shots.test.ts`: 6 tests, run `npx tsx src/scene/shots.test.ts`.
- `src/scene/demos.tsx`: `scene-sets`, `scene-camera`, `scene-moods`, `scene-transitions` as asked, plus two check demos: `scene-edges` (camera sent to every extreme corner) and `scene-feet` (magenta crosses on floor points).
- Contact sheets (one per demo, `scene-*.jpg`; `scene-edges` has one sheet per set), `mood-measurements.json`, `feet-measurements.json`, the scripts `measure_moods.py`, `measure_feet.py`, `feet-predict.ts`.
- `clips/` (four videos), `showreel.json` and `showreel.mp4` (Bengali) for the user.

## Usage
```tsx
import { Stage, Caption, Transition } from "../scene";
import { GROUND_Y, NORA, PlaceholderCharacter } from "../shared";

const shots = [
  { durationInFrames: 144, from: { x: 960, y: 540, zoom: 1 }, to: { x: 960, y: 540, zoom: 1.24 } }, // push-in
  { durationInFrames: 84, from: { x: 800, y: 340, zoom: 1.7 } },                                      // punch-in cut
];
const Scene = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Stage set="livingRoom" mood="night" frame={frame} shots={shots}>
        <PlaceholderCharacter design={NORA} x={760} y={GROUND_Y} />   {/* stage px, feet on GROUND_Y */}
      </Stage>
      <Caption text="The sleepover" frame={frame} start={24} durationInFrames={100} />
    </AbsoluteFill>
  );
};
// <Transition kind="wipe" frame={frame} start={300} from={sceneA} to={sceneB} />
```
A shot is `{ durationInFrames, from, to? }`; `x, y` is the stage point shown at the middle of the frame. The default view is `{ x: 960, y: 540, zoom: 1 }` (the 1920x1080 area). Characters stand at `y = GROUND_Y` (960); the floor of every set is behind that line.

## Findings / design
All numbers are **measured** on rendered frames unless marked *estimated*.

**Set and layers.** The set is 2400x1320 stage px (x -240..2160, y -120..1200), centred on the default view. Because it is centred, the camera can be clamped symmetrically; a clamped camera also keeps every slower layer covered (a layer with parallax < 1 looks at a point between the default view and the camera). Far layers (sky, skyline) are wide bands; the wall has a real hole for each window, so the sky moves behind it. Foreground leaves are blurred a little (SVG blur, 2.2-2.4 px). Small life: clouds drift, curtains sway, steam rises from the pot, tree and bunting move, clock hands turn, lamps breathe by 1.5 %.

**Camera.** Hard cut at the first frame of the next shot; inside a shot an ease in-out cubic from `from` to `to` (it reaches `to` on the last frame). Zoom is interpolated on a log scale so a push-in feels even. After the last shot the last view is held. `validateShots` throws `Shot 1 is 5 frames long. A shot must be at least 12 whole frames...` (also for fractional lengths and NaN). The camera centre and zoom are clamped (zoom 0.82..4). Decision: **clamp, do not throw**, for views outside the set, because a long push-in toward a corner should still render.

**Edges.** `scene-edges` asks for each set at zoom 0.1 (clamped to 0.82, the whole set) and at zoom 1, 2 and 3 in all four corners with absurd coordinates (+-9000). Contact sheets `scene-edges-livingRoom.jpg`, `-kitchen.jpg`, `-street.jpg` show no empty edge in any of the 39 views; I looked at all of them. The shots of the other demos (see their sheets) are also full.

**Feet on the floor.** Children are drawn with the same transform as the floor and furniture. `scene-feet` draws magenta crosses on three floor points while the camera pushes in, pans and zooms out (zoom 1.0 to 1.8). Where a cross was fully on screen (9 measurements, frames 0-119, see `feet-measurements.json`), the cross was within **0.76 px worst case** of the position computed from the camera maths. The unit test checks the same maths, and `scene-feet.jpg` shows it. Only 9 of 24 possible measurements were usable because the other crosses were off screen or cut by the frame.

**Moods** (scene-moods, frame 20 of each block; mean luma and mean HSV saturation of the whole frame, characters included, `mood-measurements.json`):

| Mood | Luma | vs day | Saturation | vs day | Target (`docs/SPEC.md`) |
|---|---|---|---|---|---|
| day | 0.574 | | 0.417 | | |
| dusk | 0.529 | -7.9 % | 0.463 | +10.9 % | no target |
| night | 0.377 | **-34.4 %** | 0.320 | -23.3 % | 17-41 % lower: inside |
| memory | 0.674 | +17.4 % | 0.159 | **-61.9 %** | about 60 % lower, brighter: inside |

Night = navy multiply (opacity 0.52) + vignette, then light sources on top (so they stay bright): table lamp and floor lamp glow with a bright core (breathing), moonlight through the window with a pale beam; kitchen has under-cabinet lights and a hood lamp; the street has a street lamp, lit shop windows and a moon glow. Memory = saturation filter + lift + a lavender vignette + a blurred copy of the picture masked to the frame edge. Night saturation drops where the reference's rose slightly; I only matched the brightness target (the reference's saturation rise is a single measurement).

**Caption.** In 8 frames (ease out, slides up 34 px), out 12 frames; 20 or more frames needed. It is a separate top layer: in `scene-transitions` it stays over the hard cut at frame 70 and the dissolve is drawn under it. Checked on `scene-transitions.jpg` (frames 28-112 show it over two framings).

**Transitions.** `dissolve` 12-24 frames (default 18; other lengths throw). `wipe` default 11 frames, slanted edge (340 px lean), with a pale band along the edge. Checked on frames 144-176 (dissolve, ghosting visible at 153-162) and 298-314 (wipe edge at 303-309).

## How I checked it
- `npm run check`: types and all demos render (ran, passes).
- `npx tsx src/scene/shots.test.ts`: 6 tests pass, among them the 5-frame shot error and the clamping of 100+ extreme views.
- `python3 reports/agent-3/round-2/measure_moods.py` and `measure_feet.py`: numbers above.
- Looked at every contact sheet in this folder.

## Not done / known problems (honest list)
- The characters are the grey placeholders, so they look too large and flat against the detailed sets. Not a set problem, but the picture will change when the real rigs arrive.
- Night is a bit grey-lilac on the walls (the wallpaper is light); a deeper blue or a second, darker tone would be better.
- Lights pass over characters as a plain glow; there are no cast shadows or rim light yet.
- Memory edge blur is a blurred copy of the picture, which makes memory 2x slower to render.
- No people or cars in the street, no door/room variants (bedroom, hallway) yet. Only 3 sets, as asked.
- The kitchen floor reads as brick rather than checkers, because tile width grows by row and does not align between rows.
- Dusk has no target value in the spec; the look is my choice (-8 % luma).

## Requests to manager
None. (`scene-edges` and `scene-feet` are extra check demos in `demos.tsx`; they are also rendered by `npm run check`.)

## Suggested next step
Put the real `Character` and `Face` into the three sets and check scale: the set sizes assume the adult at 860 px. Add a bedroom and a hallway set, and cast shadows from the lamps.
