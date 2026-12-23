# Agent 2, round 2: Face and English lip sync

## Summary
`Face` is built in `src/face/` and implements `FaceProps`. It draws brows, eyes, lids, nose, one morphing mouth (dark inside, teeth, tongue), cheeks, creases and wrinkles, and no head shape or hair. It has 8 expressions blended from keyframes, blinks from `seed`, gaze, `turn`, a `listening` mode and lip sync from Rhubarb cues. All four demos render (`npm run check` passes). The tests pass: 8 of 8 closures, no mouth jump, no feature outside the head.

## What I delivered
- `src/face/Face.tsx`, `index.ts`: the component (exports `Face` and `demos`).
- `src/face/mouth.ts`: the 8 mouth shapes as numbers, the blend, and the lip/inside paths.
- `src/face/expressions.ts`: the 8 expressions as numbers, with intensity and timed blending.
- `src/face/lipsync.ts`: Rhubarb A-H, X mapped to our shapes, smoothing, closure rule, speech laid over expression.
- `src/face/state.ts`: blinks, gaze, nods, brow raises, idle drift, all from `seed` and `frame`.
- `src/face/demos.tsx`: `face-expressions` (and `face-expressions-plain`, the same without labels), `face-talk` (600 frames, with the audio), `face-listen`, `face-turn`.
- `src/face/lipsync.test.ts`, `src/face/outline.test.tsx`: the tests. Their output is in `test-results.txt`.
- Contact sheets: `face-talk.jpg`, `face-listen.jpg`, `face-turn.jpg`, `face-expressions.jpg`, `face-expressions-plain.jpg`; the closure comparison `face-talk-closures.jpg`.
- `clips/` (four mp4) and `showreel.json`, `showreel.mp4` for the user.

## Usage
```tsx
import { Face } from "../face";            // another folder may only import through the index
const frame = useCurrentFrame();
<PlaceholderHead design={NORA}>
  <Face
    design={NORA} frame={frame} seed="nora" turn={0.2} gaze={{ x: 0.4, y: 0 }}
    expressions={[{ frame: 0, expression: "neutral" }, { frame: 90, expression: "anger", intensity: 0.8 }]}
    cues={cues} cuesStartFrame={30}      // from `npm run cues`; the audio starts at frame 30
    listening={false}                    // true when someone else speaks
  />
</PlaceholderHead>
```
`Face` returns a `<g>` in head space. It has no hooks except `useId`, so it works inside `Character`'s `face` prop. Pass the shot's `frame` in; never `Math.random()`.

## Design (how it works)
- **One mouth, numbers not pictures.** 9 numbers per mouth (width, corner height, inner upper/lower lip height, lip thickness, teeth, lower teeth, tongue). The 8 shapes are 8 sets of numbers; blending numbers gives every in-between mouth. Upper and lower lip are drawn from the same curve family, so a closed mouth is really a line with two lips meeting.
- **Expressions** are sets of 30 numbers. Each keyframe starts from where the face is at that moment, so an interrupted change never jumps. The mouth starts at once and takes 7 frames; brows and lids start 2 frames later and take 11 (from SPEC: mouth first, 8-12 frames). Easing is gentle at the start, long at the end, no overshoot.
- **Lip sync.** Rhubarb shapes map to mixes (A = M, B = slit, C = AH+slit, D = AH, E = OO+AH, F = OO, G = EE+slit, H = AH+slit, X = the expression's own mouth). Step 1 smooths them over 5 taps (about 4 frames). Step 2 lays every A cue on top: it is fully closed on at least one whole frame and takes 2 frames to close and open. So smoothing cannot remove a closure, and the mouth still never jumps.
- **Speech over expression.** While speaking, corner height, mouth width and how far it opens are taken from the expression. Brow and lid numbers are never touched by speech (except a 3.5 px brow lift on loud open mouths).
- **Blink**: 3 closing, 4 closed, 4 opening frames; every 2-4 s from `seed`; 14% are a quick double blink.
- **Turn**: features slide up to `TURN_SLIDE` (40 px), the nose a little more (1.15x), the mouth a little less; everything narrows 8%; the eye on the far side narrows 18% more. The eyes follow the turn by 30%.
- **Listening / idle**: nods (35% double), brow raises, eye wandering, tiny roll, all on seeded timers. When not listening the same things happen at about a third of the size, so a face is never frozen.

## How I checked it (what I ran, what I saw)
| Check | Result |
|---|---|
| `npm run check` | passes; all demos test-render |
| `npx tsx src/face/lipsync.test.ts` | **8 of 8 closures** pass: the mouth is shut within 0-2 frames of each interval (frames 99 vs 100-102; 181 vs 183-186; 234 vs 236-240, others inside) |
| same test, 7 other expressions | 8 of 8 closures close in every expression |
| same test, anger | mouth corners stay at least 6 px lower than neutral on 416 of 416 speaking frames; brow tilt 21, height 9 stay |
| same test, step size | largest change of the mouth in one frame is 31% of the full range (limit 75%), so it never changes fully in one frame |
| same test, blink | same seed gives same blinks; two seeds differ; gaps 2.7-3.7 s (plus quick double blinks) |
| `npx tsx src/face/outline.test.tsx` | renders the real `Face` to SVG and reads every shape: 960 faces (turn -1, -0.5, 0, 0.5, 1 x 3 characters x 8 expressions x 8 frames, speaking and listening). Smallest margin to the head outline 12.1 px; 0 faces outside. Control: shifting the face 70 px makes 576 of 960 fail, so the test can fail |
| Video with sound | `face-talk` rendered to mp4 (AAC audio, 10.0 s). I cut the audio from the mp4 and measured its level per frame next to the frames (`face-talk-closures.jpg`) |

Frame by frame, three closures, **measured on the rendered video**:
- **p, "piece" (frame 99-102):** audio level is 1 and 0 on frames 97 and 98, then 207 on frame 99 and 4273 on frame 104. The mouth is shut on frames 96-99 and starts to open on 100. Mouth and silence agree within 1 frame.
- **p, "put" (frame 181-186):** audio drops 812, 6, 0 on frames 180-182. The mouth is shut on 179-181 and opens on 182, one frame before the sound returns (398 on frame 183).
- **b, "table" (frame 236-240):** audio dips to 493 and 467 on frames 236-237. The mouth is shut on 231-234 and opens on 235: it leads the dip by 1-2 frames.
So the mouth leads the sound by 0-2 frames, which matches round 1 (finding 1, 16).

Looked at by eye (sheets, **estimated**): the 8 expressions read without labels (`face-expressions-plain.jpg`); anger, shout and sideEye are the strongest, worry and smile are the quietest.

## Findings that changed a decision
- Rhubarb's A cues sit 1-3 frames before the voice generator's m/b/p times (**measured**: frames 99 vs 100, 181 vs 183, 234 vs 236). With 1 extra frame of lead, closures came 2-3 frames early, so `LEAD_FRAMES = 0`.
- Nora's line has pauses at 0.45, 2.5, 4.12, 5.46, 6.59, 7.17 and 8.2 s (long X cues). `face-talk` uses these to give Nora the first 7.2 s and Leo the rest.

## Not done / known problems (honest list)
- The head is `PlaceholderHead`: a plain circle with no hair or ears. Features have only been seen on it. On a real head (agent 1) they may need a small position change.
- The mouth opens a bit small in normal speech. Smoothing averages a few frames; a loud "D" rarely reaches the full AH shape. Easy to scale up in `lipsync.ts` (`RHUBARB_MAP`).
- Turn is only a slide plus narrowing: the face looks flat at +-1, not like a rotated head. That is what the reference does (round 1, estimated) but a rounded 3/4 view would be nicer.
- Eye lids use a simple arch; very wide eyes look slightly "cut out" and the lower lid has no thickness.
- The "closed smile" and "worry" are subtle; the mouth gap on worry never opens.
- No tongue-tip/L shape: H just shows an open mouth.
- The `shout` mouth is wide for a child's head (Leo); not scaled by age.
- Pupils do not converge when looking near.
- Closures are tested against `.closures.json` (approximate times); they are not tested against any other voice.

## Requests to manager
- Add `@types/react-dom` if you want the test to be fully typed; for now `src/face/react-dom-server.d.ts` declares the one function it uses.
- When the character exists: pass `<Face .../>` through the `face` prop; check the eye distance on the real head.

## Suggested next step
Put the face into agent 1's `Character`, then run `face-talk` with real heads. Then make a scene with two speakers using the same cues/closure rule.
