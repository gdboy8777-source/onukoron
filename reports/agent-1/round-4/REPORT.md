# Report: agent 1, round 4 (real bodies, real clothes, natural movement)

## What I did
1. **Four real views.** The body is no longer one front drawing that is squeezed. Trunk, hips, neck and shoes are
   built from cross-sections (width, depth to the front, depth to the back) and drawn at an angle `yaw`
   (0 front, 90 side, 180 back) in `src/character/geometry.ts`. The chest and the hips have their own angle, so they turn against each other while walking.
   Legs and arms are limbs with form (thigh, knee, calf bulge to the back, elbow, wrist) with round joints.
2. **Clothes from `Outfit`**, all six people: tee, long sleeve, hoodie (hood, strings, pouch, rib), sweater, blouse (collar, buttons);
   flannel (plaid), denim jacket (pockets, seams, rolled cuffs, waistband), cardigan; jeans, chinos, leggings, joggers (cuffs), shorts;
   sneakers, boots, flats. The sleeve is one shape with the shoulder (its outline is drawn only outside the trunk).
   Folds appear at elbow and knee and get stronger when the joint bends. `figure` gives the feminine or masculine body.
3. **Walk.** Measured with `measure.ts` (real timeline, foot touches ground):

   | Person, speed | Before (round 3) | After |
   |---|---|---|
   | Nora, normal 671 px/s | step 143 px = 0.17 of height, 4.84 steps/s | **step 338 px = 0.39 of height, 2.04 steps/s** |
   | Rosa, normal 624 px/s | 133 px = 0.17, 4.83 steps/s | **314 px = 0.39, 2.04 steps/s** |
   | Leo (child), normal 484 px/s | 91 px = 0.15, 5.39 steps/s | **186 px = 0.30, 2.74 steps/s** (children quicker) |
   | Nora, slow 330 px/s | 142 px, 2.42 steps/s | 245 px = 0.28, 1.48 steps/s |

   (`measure-before.json`, `measure-after.json`; measured.) Cadence follows speed to the power 0.55, so slow walks have shorter and slower steps.
   Moods: `mood: "normal" | "tired" | "angry" | "careful"` (see below).
4. **Start, stop, turn.** A turn round goes from the old view through the **front view** to the new view in 52 frames (never a mirror in one frame; at the
   moment of the flip both halves are the same), the head leads by about 6 frames, feet shuffle. After a stop the feet stand apart, in all views.
   In every view the near foot stands a little behind the other, so the feet keep the left-to-right order of the hips and the legs never form an X.
5. **Acting.** `talk` follows the voice (`stress`): a phrase gets one of 9 gestures (palm, loose, both soft, both wide, explain, chest, offer, shrug, chop),
   the hand dips and the head nods on strong syllables (smoothed over 12 frames), the arms rest in pauses; the second hand is later, lower and narrower (never a twin).
   The path drawing shows the overlap: voice, then hand, then head, then chest.
6. **New actions** `knock` (side or quarter view: weight back, fist raised, three knocks with a pull-back before each, then waiting with head tilted) and
   `reach` (head first, then shoulder, arm, hand; the hand opens and then grips the handle or the object).

## How to use
```tsx
<Character design={NORA} frame={frame} x={x} y={GROUND_Y} head={head}
  view="quarter"                 // standing view: "front" | "quarter" (default) | "side" | "back"
  mood="tired"                   // walk mood
  stress={(f) => speechStress(cues, f, startFrame)}   // talk follows the voice
  actions={[
    { frame: 0,   action: "walk", speed: 560, facing: "right" },        // 560 px/s is a normal walk for an adult
    { frame: 150, action: "knock", view: "side" },
    { frame: 330, action: "stand", facing: "left", view: "quarter" },  // turns round through the front view
    { frame: 400, action: "talk" },
    { frame: 700, action: "walk", speed: 300, mood: "careful" },        // a mood for one walk (ActionKeyX)
  ]} />
```
- Views: `ActionKey.view` or the `view` prop. Walking is always a side view. `turn` (head only) still overrides the head.
- Outfits: only data in `CharacterDesign.outfit` (`Outfit` in `types.ts`); `demos`: `character-outfits`.
- Moods: `normal`, `tired` (slow, shuffling, head down, small arm swing), `angry` (quick, big stiff swing, forward lean), `careful` (short, slow, knees bent).
  `mood` lives in `src/character/moods.ts` and `ActionKeyX`; **request to manager:** move `mood` and `ActionKeyX` to `src/shared/types.ts`.
- `knock` and `reach` take `held` in the near hand like `hold`.

## Demos and sheets
`character-views` (all six people, four views), `character-outfits` (every garment), `character-acting` (walk in, stop, knock, react, turn, talk to the voice of
`test-line-en`). Sheets: `views.jpg`, `outfits.jpg`, `acting.jpg`, `combined-walk.jpg`, `paths-gesture-turn.jpg`.

## Tests (all pass: `npm test`)
- `walk.test.ts` (existing): planted foot moves less than 2 px.
- `stop.test.ts` (new): 144 cases (4 people, 3 views, both directions, 6 stop moments): legs never crossed from 26 frames after the walk ends, including the
  turn; feet at least 20 px apart at the end; the standing foot does not slide; knock and reach: biggest move of any part in one frame 34.6 px (limit 40).
- `motion.test.ts` now includes `knock` and `reach` in every action pair: worst 36.4 px in one frame (limit 40).

## Looking at it (what a viewer finds odd, per person; measured = seen at the frame named)
Seen in `character-views` frame 0 (Nora, Leo), frames 60 (Rosa, Sam), 120 (Jess, Tyler), full size, next to `docs/style/`:
- **Nora:** shoulders were square like pads (fixed: sloping trapezius, round sleeve cap); thighs too wide (slimmed); in the target the jeans are slimmer still.
  Hands look big and like claws. The jacket has no real wrinkles, only the elbow lines.
- **Sam:** the masculine shoulders and the plaid flannel read well; the open flannel shows a tee, but the chest is a flat slab in the front view.
- **Leo:** hoodie, pouch and strings read well; the hood in the side view is a plain oval; neck a bit long for a child.
- Heads in side and back views are still the old ones (agent 2 builds new heads), so in side and back views the faces look wrong; judge after the merge.
- Found by looking at the first path drawing: the gesture jumped between two variants **every frame** (phrase start was searched on a grid that moved with the frame). Fixed (fixed grid) and smoothed; the second drawing shows smooth overlap.

## What still looks weak (honest list)
- Hands: same old hand drawing, too large, fingers curled like a claw. Needs a new hand in round 5.
- The torso is a stack of ellipses: no shoulder blade, no collarbone, no real cloth folds; fabric does not hang or swing (no cloth simulation; the "layers move later" rule is only done for the sleeve folds, not for a hem swinging).
- Walking in front or back view (towards the camera) is not done; walking is always a side view.
- Hips do not rotate in the side view walking much (visible only as a small twist); the walk is believable, but a person who walks fast still looks a little stiff in the arms.
- `knock`: the door is not part of the body code; the hand just stops where the demo puts a door. `reach` is tested for jumps but I did not look at it in a film.
- Boots and flats: the shape is simple, the jeans cover the boot top with a cuff; no laces, no heel shape in front view.
- Showreel: no "after" clip of `character-actions` with the new turn; the old frames 219-568 fault was fixed (tests), but I did not render a new clip of it.

## Requests to manager
- Move `mood` and `ActionKeyX` to shared types.
- `Character` default view is now `quarter` for standing; films that give only `turn` to the head will see a quarter body.
- Round 5: a new hand.
