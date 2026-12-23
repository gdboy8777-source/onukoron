# Build spec

The agreed values for our engine. If a round 1 report says something else, this file wins.
Code contracts are in `src/shared/`: read `types.ts` and `head.ts` first.

**Language:** English only, for speech, lip sync and on-screen text (showreels for the user are
in Bengali). Keep text and audio as
input data, so another language can be added later without changing components.

## Coordinates and time

- 1920x1080, 60 fps, animation on every frame. Durations are in frames.
- Components are pure functions of their props. Pass `frame` in; do not call
  `useCurrentFrame()` inside `Character`, `Face` or `Stage`, only in a demo.
- No `Math.random()`, `Date` or CSS animation: they break renders. Use `seeded()` and `tween()`.
- All face wrinkles are drawn by the head; contact shadows under the feet by the character.
- Light sources and flares are drawn behind people. Only a weak glow and the mood lie over them.
- `Character` and `Face` return SVG elements. The head uses head space (`head.ts`):
  `Head` in `src/face/` draws everything above the neck and is never mirrored; the character draws
  the neck, places and rolls the head, and calls `head(slot)` for the back and the front layer.
- Components import from `../shared` only. Only `src/film/` puts the parts together (the head may import `../hair`, the
  body `../hands`, the hair `../face/geometry` and `../face/color`). **Demos and tests**
  may import the real parts of others through their `index.ts`; use them, not the placeholders.
- SVG ids (gradients, clips) must be unique per instance: use React `useId()`.

## Look

- **Half-realistic.** Believable proportions and faces, drawn cleanly: adults about 5.5 heads tall,
  children about 4.3 (`proportions.ts`). Heads have a jaw, cheekbones and a chin; no balls, tubes or capsules.
- **The model is `src/check/study.tsx`** (demo `study-face`): our own code, made in round 7 after looking at how the reference is
  drawn. Everything should look like it belongs in that picture. The rule of round 6, "two flat tones, no gradients", is **cancelled**.
- **Soft volume.** One light, from the upper left unless the set says otherwise. On top of the flat colour lies a gradient that gets darker where
  the form turns away, plus a few soft shadows where forms meet (under hair, nose, lip, jaw, collar). Gradients, not blur filters.
- **Fine texture** that says what a thing is made of: strands of hair, hairs in the brows, a little skin grain, weave and stitching, wood
  grain. Thin, low contrast, following the form; left out when the thing is small on the screen.
- **Small turns.** In a conversation the face is turned 0.6 of a step at most, with both eyes whole (`viewTurn`). The true side view
  is for people who walk past, and for a quick look away.
- **Big readable eyes**, at least a fifth of the head's height with the lids; the pupils show where a person looks.
- **Four real views**: front, quarter, side, back. `Turn` is in steps of 45 degrees (`types.ts`): 0 front,
  1 quarter, 2 side, 4 back. Two people who talk stand in quarter view, turned to each other, and their eyes meet.
- **Clothes** (`Outfit`): what people wear on a normal day in the USA or Canada: tees, hoodies, open
  flannel shirts, denim jackets, cardigans, jeans, joggers, leggings, sneakers, boots. No logos.
- Places look like North America too: suburban houses, apartments, diners, parking lots, offices.
- **Everything is drawn by code (user's rule, 2026-12-23).** People, clothes, places and things are shapes and
  numbers written in Remotion. No AI-generated pictures or videos anywhere: not in a film, not traced into
  curves, not as a target to measure, not in reports. If a session has an image or video generator, do not use it.
- Head and hair must fit together: the numbers are in [style/HEAD.md](style/HEAD.md).
- Outline: 2 px on characters, 3-4 px on props, always a darker tone of the fill, never black.
- Font: Rubik 800 for titles, 500 for labels (`FONT`).
- Use the original designs in `src/shared/cast.ts`. Nothing may resemble the reference cast,
  rooms, logo or posters.

## Motion

The rules are in [ANIMATION.md](ANIMATION.md). Measured and agreed values:

| What | Value | Source |
|---|---|---|
| Normal walk | about 1.7-2.1 steps a second, step about 0.38 of body height; bob twice per stride (the reference hurries: 22.5 frames for two steps) | our choice, more natural |
| Knee of the leg on the ground | at least 165 degrees at heel strike and mid-stance | our choice, after round 2 |
| Settle after a move | ease out, no large overshoot | measured |
| Hair follows the head | 2-4 frames later | estimated |
| Head turn | front to quarter 14-20 frames, with a small dip and often a blink; eyes first, body last | our choice |
| Stop after a walk | feet apart, never crossed; the character decides where it stops (`actionsX`) | our choice, after round 3 |
| Any body part | at most 40 px in one frame, except in a fast walk | our choice, checked by tests |
| Voice | hand beats and nods of 2-4 degrees on strong syllables (`stress`) | our choice |
| Blink | 3 closing, 4 closed, 4 opening frames; every 2-4 s | one blink measured; interval is our choice |
| Mouth change | 3-4 frames, always with in-between shapes | our choice, softer than the reference |
| Expression change | mouth first; brows and lids settle in 8-12 frames | measured on one shot |
| Lip sync | within 2-3 frames of the sound | weakly measured; our target |

## Scene

| What | Value | Source |
|---|---|---|
| Shot length | average 2.1 s, median 1.7 s | measured |
| Framing | most shots show people from the waist or chest up; the whole body only to say where we are, or when the legs act | seen in the survey of the reference |
| Same-scene cuts (punch-in) | 65% of cuts; zoom 1.2-2.5 | cuts measured, zoom partly estimated |
| Long push-in | 1.00 to 1.24 over 144 frames, ease in-out | measured |
| Night | navy multiply; brightness 17-41% lower | measured |
| Memory | saturation about 60% lower, brighter, lavender edges | measured |
| Dissolve | 12-24 frames | measured on two, others estimated |
| Wipe between places | slanted edge, 11 frames | measured |
| Caption | own top layer; in 8, out 12 frames; may cross a cut | measured |

## Narration

- `public/audio/<name>.wav` (16-bit PCM), `<name>.txt` (exactly the spoken words), then
  `npm run align` for `<name>.words.json` and `npm run cues` for mouth shapes.
- The narration is the clock. Scenes, cuts, actions and expressions are tied to **words**, not to
  frame numbers, so a new recording moves everything with it.
- A picture arrives with its word or up to 6 frames earlier, never later than 3 frames after it.
- The narrator is not on screen by default: nobody moves the lips to narration, except the person who is
  quoted ("..., she said"), who then speaks with the cues of those words.
- Something new to see every 2-4 seconds: a cut, a reaction, a camera move or an action.

## Sound

Speech first, always the loudest. Footsteps, room tone and small effects are made by our own script
into `public/sfx/`. No music and no downloaded sounds for now.

## Where we must be better than the reference

1. Bodies breathe and shift weight; they are never frozen.
2. Listeners react: small nods, brow and gaze changes, blinks.
3. Feet do not slide while walking.
4. Sets have depth: foreground and background move at different speeds.
5. Night has light sources, not only a blue tint.
6. No leftover 1-3 frame shots. The reference has three (26.05, 247.25 and 315.65 s).

## Open questions

- Is there real parallax in the reference walk? Reports disagree. We add it anyway.
- Hand-fan period: 78 frames reported, not confirmed.
