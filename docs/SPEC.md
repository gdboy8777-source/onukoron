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
- All face wrinkles are drawn by the face; contact shadows under the feet by the character.
- Light sources and flares are drawn behind people. Only a weak glow and the mood lie over them.
- `Character` and `Face` return SVG elements. The head uses head space (`head.ts`):
  the character draws head shape, neck, hair and head roll; the face draws features only.
- Import from `../shared` only, never from another agent's folder. Only `src/film/` puts the parts
  together, through their `index.ts`. Use the placeholders in your own demos, and look at your part
  on the real thing with the `combined-*` demos (`src/check/`).
- SVG ids (gradients, clips) must be unique per instance: use React `useId()`.

## Look

- Large heads, simple cut-out bodies, soft shading, skin and fabric detail.
- Outline: 2 px on characters, 3-4 px on props, always a darker tone of the fill, never black.
- Font: Rubik 800 for titles, 500 for labels (`FONT`).
- Use the original designs in `src/shared/cast.ts`. Nothing may resemble the reference cast,
  rooms, logo or posters.

## Motion

| What | Value | Source |
|---|---|---|
| Walk stride (two steps) | 22.5 frames; bob twice per stride | measured, checked by manager |
| Knee of the leg on the ground | at least 165 degrees at heel strike and mid-stance | our choice, after round 2 |
| Settle after a move | ease out, no large overshoot | measured |
| Hair follows the head | 2-4 frames later | estimated |
| Head turn | a rotation of up to 41 degrees at turn 1; the outline turns too (`HEAD_TURN`) | our choice, after round 3 |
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
| Same-scene cuts (punch-in) | 65% of cuts; zoom 1.2-2.5 | cuts measured, zoom partly estimated |
| Long push-in | 1.00 to 1.24 over 144 frames, ease in-out | measured |
| Night | navy multiply; brightness 17-41% lower | measured |
| Memory | saturation about 60% lower, brighter, lavender edges | measured |
| Dissolve | 12-24 frames | measured on two, others estimated |
| Wipe between places | slanted edge, 11 frames | measured |
| Caption | own top layer; in 8, out 12 frames; may cross a cut | measured |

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
