# Agent 1, round 7: cloth with volume

## Summary
Every garment now has soft volume instead of flat colour: light on the lit side, dark at both edges of a sleeve, creases at elbow, armpit
and waist, a fine weave per material, and topstitching. Plaid and stripes turn with each upper arm and forearm. Items 1 and 2 of the
task are done (Nora and the other five go through the same `Outfit` code). Item 3 (legs and feet) is done in a first version. Item 4 (acting) is only
partly done: no new upper-body poses, because `Action` lives in `src/shared/types.ts` (manager's file). Item 5: `pocket` is now its own rest pose, but it reads as hands on the hips.

## What I delivered
- `src/character/cloth.tsx` (new): material textures (denim twill, flannel twill, knit V-stitches, fleece grain, blouse weave, jersey), `TorsoVolume`
  (gradients across the trunk), `SleeveVolume` (gradients along the limb, elbow creases, wrist gathers, side-seam stitching), `Fold`, `Stitch`, `ribLines`.
- `src/character/Character.tsx`: uses them. Sleeve pattern per upper arm and forearm (plaid follows the bone); soft waist and armpit folds; collar flaps with curved edges,
  shade, weave and stitching; hoodie cords with eyelets and aglets; neck patch fades in (no hard rectangle); knit cuffs with ribs.
  Weave and stitching are left out when a person is under 450 px high (`small`).
- `src/character/demos.tsx`: new demos `cloth-front`, `cloth-quarter` (all six from the waist up at zoom 2), `cloth-close-front`, `cloth-close-quarter`, `cloth-close-soft`.
- `match-front-before-after-study.jpg`, `match-sam-before-after-study.jpg`: before (main), after, and the study bust side by side.
- `src/character/pose.ts`: narrower stance (`hipHalf * 0.84`), `pocket` rest pose. `Character.tsx`: narrower leg stations, `legVol`, `shoeFront` (front and back view shoes), demo `cloth-pocket`.
- `clips/`, `showreel.json`, `showreel.mp4`.

## Findings / design
- The study works because three things are stacked: flat colour, soft gradient, fine texture. Doing the same on the garment outlines (torso) and the limb
  paths (sleeves) gives the look without changing any pose maths, so every action and the walk still work (estimated from the frames of `combined-walk`, and tests pass).
- Gradients follow the limb: three stacked strokes along each sleeve edge give a soft edge without a blur filter (measured: no `filter` used anywhere in `cloth.tsx`).
- The light comes from the picture's left; it is flipped with `dir`, so a person who faces left is still lit from the left (seen in `cloth-quarter`).
- Plaid on sleeves: the pattern is attached to the shoulder (upper arm) and the elbow (forearm) with a `patternTransform`, so the checks turn with the arm and do not swim.

## How I checked it
- `npm run check` and `npm test`: all pass (14 test files). No test had to change.
- Looked at `cloth-front`, `cloth-quarter`, `cloth-close-*` at full size after each change; fixed a hard neck rectangle, flat collars and too strong flannel twill that I saw there.
- Compared `match-front`, `match-sam` with `main` (before) and `study-face` frame 112: `match-*-before-after-study.jpg`.

## Not done / known problems (the worst first, compared with `study-face`)
1. Legs: narrower (about 15% less wide), jeans have a topstitched seam, creases behind the knee and gathers at the ankle, and the front-view shoes now point at the viewer. Still weaker than the study: the legs are a little apart in the front view and the hips have no shape of their own.
2. The sleeve cap at the shoulder still puffs a little above the shoulder line, and in the front view there is a visible armhole seam; the study has none.
3. The neck is a plain column in the quarter view (head and neck belong to Agent 2; I only made its base fade into the collar).
4. Acting: shrug, crossArms, point, coverFace, laugh, phone already existed and now wear the new cloth. NOT built: hand on the chest, hand to the mouth, handing over, leaning in, turning away (they need new `Action` names, see Requests). `pocket` (hands at the hip) is a first version: the hands meet in front of the belt, not in a pocket. Seated with a phone: not done.
5. Torso is still symmetric left-right in its folds; the chest has no shape of its own, so a tee looks like a tube.
6. `film-robot` and `film-thursday` were not re-watched in full this round (check passes); no jumps expected because no pose maths changed.

## Requests to manager
- Please add to `Action` in `src/shared/types.ts`: `handOnChest`, `handToMouth`, `handOver`, `leanIn`, `turnAway`, so I can build them.

## Suggested next step
Smooth the shoulder joint (no cap above the shoulder line); the new acting poses once the `Action` names exist.
