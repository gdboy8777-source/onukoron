# Agent 2, round 1: Face and expressions

## Summary
I studied eight shots spread over the whole video (0:26, 2:14, 2:26, 3:14, 5:02, 6:07, 8:31, 10:55) frame by frame at the native 60 fps. For each I took frame sheets, frame-difference curves and, where it mattered, face crops. I also measured the audio against the mouth. The faces are one 3/4-view head with a morphing mouth, thick brows, lid-covered eyes with sliding pupils and crease lines. They stay readable because the mouth follows the audio to within 2 frames, eyes and brows lead the emotion, and hair and head lag as secondary motion. All numbers are in `face.json`. Values marked *estimated* were judged by eye, not tracked.

## What I delivered
- `reports/agent-2/round-1/REPORT.md`: this report.
- `reports/agent-2/round-1/face.json`: the same values as data (units in key names, `sourceFps: 60`).
- `reports/agent-2/round-1/notes-raw.md`: my raw shot notes.
- `reports/agent-2/round-1/PROGRESS.md`: progress and decisions.

## How the faces work (read this first)
**Rig (estimated).** One head outline per character, with the features drawn on it:
- brows (2 thick dark paths)
- eye whites, iris+pupil (clipped to the eye shape), upper lids, lower lids
- nose, a single morphing mouth, crease lines (opacity), cheek blush
- hair back layer plus puffs or headband on their own layers
- body below, so the head can roll on the neck

That is about 13 layers; the full list is in `face.json > faceParts`.

**Eyes.** Whites show all round the iris in surprise (Ada, 27.90 s to 28.30 s). Anger uses half-covered flat lids, a raised lower lid and the pupils turned sideways.

**Brows.** In anger they sit in a V with the inner ends lowered (about -22°, estimated) and strong glabella lines (6:07, 5:02). In worry they tilt the other way (+12°, estimated; Ada, 3:14, 194.0 s).

**Mouth.** The lips morph over 2 to 3 frames. They are not swapped as sprites: the corners travel smoothly (26.42 s lips part, 26.45 s teeth). The mouth interior is dark with an upper teeth row and a tongue.

**Listening.** The listener holds a pose with mouth closed and eyes on the speaker. In the 2:26 two-shot, the first 0.15 s shows a whole-frame difference of only 0.21 to 0.40 gray levels.

**Head turns (estimated, medium confidence).** I saw no redrawn head inside a shot. Features slide over a fixed head outline, by up to about 10% of head width. The head rolls (up to about 15 to 25° in emphatic moments, 511.4 s). The hair puffs lag behind by about 2 to 4 frames. Bigger angle changes happen on cuts.

## Findings (timestamp, value, quality)
| # | Time | Finding | Value | Quality |
|---|---|---|---|---|
| 1 | 26.45 s | Mouth opens with teeth as speech starts; audio loudness jumps 0.006 to 0.132 in one frame, lips part 3 frames earlier (26.42) | mouth leads sound by ≤2 frames | measured |
| 2 | 26.40 s | Mouth closed during a 4-frame audio pause (loudness < 0.02) | 4 frames | measured |
| 3 | 28.52 s | Ada blink: closes 3 frames, closed 4, opens 4 | 11 frames (183 ms) | measured |
| 4 | 28.30 s | Wide eyes relax to neutral lids | 6 frames | measured |
| 5 | 134.0 s | Closed smile with a smooth sway; whole-image motion energy is a bell curve, peak at frame 26 of 38 (includes camera) | 38 frames (633 ms) | measured |
| 6 | 146.02 s | Listening two-shot: whole-frame difference 0.21 to 0.40 gray levels; a gesture peaks at 0.98 later; speaker close-up 0.5 to 1.2 | 0.21 to 0.40 | measured |
| 7 | 194.28 s | Cut to a 0.78 s billboard insert between two face shots, then a two-shot where only the speaker's mouth moves | 0.78 s | measured |
| 8 | 302.0 s | Mother's shout (teeth and tongue) closes to pressed lips | 8 frames (133 ms) | measured |
| 9 | 302.13 s | Anger pose held with sideways gaze, no blink | ≥0.8 s | measured |
| 10 | 367.0 s | Extreme close-up: pupils drift left to right with brows fixed in the V | 35 frames (583 ms) | measured |
| 11 | 512.4 s | Mother's speech: open/closed mouth cycle; closed lips at 512.98 | 12 frames (5 Hz) | measured |
| 12 | 511.6 s | Ada's head rolls while her puff lags; squint blink | 10 frames, 7 closed | measured |
| 13 | 655.0 s | Grandmother speaks wide-eyed for 3 s with no blink; picture static from about 657.6 | 0 blinks in 3.0 s | measured |
| 14 | 26.0 s | Frame difference non-zero on every frame of motion: motion is on ones at 60 fps, not on twos | 60 fps | measured |
| 15 | 194.0 s | 13 cuts in 24 s of sampled shots | 1.85 s per shot | measured |
| 16 | 512.4 s | Mouth interior vs audio loudness: best lag +1 frame, r 0.55; Ada teeth: best lag -2 frames, r 0.40 | ±2 frames | measured |
| 17 | 27.60 s | Ada's eyes widen from relaxed to whites showing all round the iris | 18 frames (300 ms) | measured |

The manager's survey said "motion looks smooth at 60 fps" and "about 326 cuts". I confirm the first (finding 14). My sample (finding 15) fits one cut about every 1.8 s.

## Expression recipes (all values estimated; full table in `face.json > expressions`)
| Expression | Brows | Lids | Mouth | Head | Seen |
|---|---|---|---|---|---|
| Neutral | level | 25% cover | closed | 0° | everywhere |
| Surprise | raised, level | 0% cover (whites all round) | small O or AH | -4° | Ada 27.6 to 28.3 |
| Pleased smile | slightly up | 15% cover, lower lid +20% | closed smile | +5° | Ada 134.0 |
| Delight squint | up | 60% cover, lower lid +50% | closed smile | +6° | Ada 135.5 |
| Worry | inner end up, +12° | 30% cover | closed, corners down | +3° | Ada 194.0 |
| Anger | V, inner end down, -22° | 40% cover, flat; lower lid +30% | pressed, corners down | 0° | mother 302.13, 367.0 |
| Angry shout | V, -18° | 35% cover | wide open, teeth, tongue | -3° | mother 302.0 |
| Side-eye | slightly V | 45% cover | closed | 0° | mother 302.2 |

**Order of parts in a change (measured at 302.0 s).** The mouth moves first and fastest. The brows and lids settle in the same 8 to 12 frames. The gaze turns sideways last and stays. In a surprise to neutral change (28.30 s), the lids drop first in 6 frames.

## Mouth shapes: the smallest set
Five speech shapes plus three emotional shapes, all as targets of one mouth path (8 morph targets):
- **M**: closed (m b p, pauses, rest)
- **slit**: small gap with top teeth (t d s n l, quiet speech)
- **AH**: open, dark inside, tongue
- **EE**: wide with upper and lower teeth
- **OO**: small and round
- **smileClosed**, **pressDown**, **shout**: the emotional shapes

Speech cycles open and closed about every 12 frames (5 Hz). Each shape is held for 2 to 4 frames, and cross-morphs take 2 to 3 frames.

## Techniques and Remotion methods
| # | Technique | Remotion method |
|---|---|---|
| 1 | Audio-synced mouth, 5 Hz cycle, closes in pauses | `@remotion/media-utils` `getAudioData` + `visualizeAudio`, or a Rhubarb phoneme JSON, mapped to viseme weights per frame. Add `-2..+1` frame offset by shifting the audio sample index. Mouth path via `interpolatePath` from `@remotion/paths`, or parametric points with `interpolate`. |
| 2 | Anger brow V, half lids, crease lines | Parametric brow path: `interpolate(progress, [0,1], [neutralTilt, angryTilt])`; lid cover with `clipPath`; crease opacity with `interpolate`. Anger onset `spring({config:{damping:200}})` over ~8 frames. |
| 3 | Surprise: wide eyes then relax | `spring({damping: 12})` for the wide pop (18 frames up), `interpolate` with `Easing.out(Easing.cubic)` back over 6 frames |
| 4 | Gaze drift | Pupil offset: `interpolate(frame, [a, a+35], [-1, 1], {easing: Easing.inOut(Easing.cubic)})` clipped to the eye shape |
| 5 | Blink | A schedule from Remotion's `random(seed)` with an interval of 2 to 4 s; closing 3, closed 4, opening 4 frames via `interpolate` on `upperLidCover`; skip it in angry stares and in wide-eyed rants |
| 6 | Head roll and sway | Whole-head SVG `transform: rotate()` with a 38-frame `Easing.inOut(Easing.cubic)` curve; small ±6° at rest |
| 7 | Hair and accessories lag | Same curve evaluated at `frame - 3` for hair layers (secondary motion) |
| 8 | Fake head turn | Slide eyes, nose and mouth by ≤10% of head width with `translateX`; shift shading overlay opacity; hair lags |
| 9 | Listening | A held pose (mouth M, eyes on speaker) plus a tiny sine drift of the head (well under 1 degree) and slow blinks |
| 10 | Holds | Optional full freeze of the face for 20 frames at the end of a line (seen at 657.6 s) |

## The five techniques that matter most, ranked
1. **Audio-synced mouth with a dark mouth interior, teeth and tongue.** It is the first thing the eye reads in dialogue. The reference stays within 2 frames of the audio (finding 16), and closes lips in pauses (finding 2). A mouth that lags more than ~3 frames looks wrong at once.
2. **Brow V, flat half lids and crease lines for anger.** Anger reads before the audio does (5:02, 6:07). The angle, the lids and the lines carry it, even with a still mouth.
3. **Eye state: wide-eyed pops, slow pupil drifts, sideways looks.** The eyes lead each emotion change and show who is listening. A 600 ms pupil drift under fixed brows (finding 10) adds a lot of life for little work.
4. **Secondary motion: head roll with lagging hair, ease-in-out sways.** Every frame of movement changes the picture (finding 14). Smooth 0.6 s sways and 2 to 4 frame hair lag give the 60 fps look.
5. **Blink timing and its absence.** An 11-frame blink at 2 to 4 s intervals keeps faces alive. Skipping blinks during stares and rants (findings 9 and 13) adds intensity. Cheap and very effective.

## Three weaknesses of the reference we could improve on
1. **Listeners are nearly frozen.** In the 2:26 two-shot, the listener changes by only 0.21 to 0.40 gray levels, with no blinks, nods or brow reactions, and a 0.35 s full freeze occurs at 657.6 s. Improvement: give listeners small reactions (brow flick, nod, blink, gaze shifts to the speaker) timed to the speaker's stress peaks.
2. **Mouth pops and teeth-heavy shapes.** At 26.43 to 26.45 the mouth jumps from lips parted to full teeth in one to two frames, and the 5 Hz cycle repeats the same shapes. Improvement: use a longer 3 to 4 frame cross-morph and more variety (slit, EE, OO, AH) plus slight asymmetry, with a spring overshoot on stressed vowels.
3. **Anger and other strong emotions are held as one still pose for ≥0.8 s.** The anger pose at 302.13 s is almost static after 8 frames, apart from the gaze. Improvement: add a slow tension build (brow tilt from -15° to -25°, nostril flare, tiny lid twitch) and an eased release, so the hold keeps changing.

## How I checked it
- `bash scripts/get-reference.sh` downloaded the video (md5 verified). I used ffmpeg 9.0.2 from `imageio-ffmpeg`.
- I built contact sheets of the whole video, one frame every 3 s (5 sheets), and looked at all of them.
- For each of the 8 shots I extracted 180 frames at 60 fps. I computed mean absolute frame difference per frame (cut spikes of 5000 to 9000 are in the series) and viewed frame sheets every 1 to 3 frames, plus face crops at every frame for 0:26 (26.40 to 27.2, and the blink 28.30 to 28.70), 5:02 (301.98 to 302.56), 6:07 (367.00 to 367.58) and 8:31 (511.0 to 512.0).
- For lip-sync I extracted the audio at 48 kHz mono and computed loudness (RMS) per 800-sample frame. I compared it with pixel counts of dark mouth interior and bright teeth in a mouth crop, over lags of -12 to +12 frames (0:26 and 8:32).
- The crops for 0:26 and 8:31 were cut slightly off the face, so I read mouth shapes from the full-face sheets of the same frames as well.
- Blink counts are from 20 fps sampling of 3 s windows. A 4-frame closure would show; shorter ones would not.

## Not done / known problems
- Pixel-accurate tracking of brows, eyelids and pupils is not done. Angles and fractions in the expression table are by eye (estimated).
- The correlation values (r 0.40 and 0.55) are from two short windows; the sync claim (±2 frames) rests on them and on the pause/onset check at 26.4 s.
- Only one blink was timed frame by frame in detail (plus one squint blink), so the 2 to 4 s interval is a proposal.
- Head-turn method is estimated; I did not find a clear full turn inside a single shot.
- Contact sheets are at 3 s spacing, so shots between them were not all seen.

## Requests to manager
None. `OWNERS` covers what I wrote. Rig code in `src/face/` can start from `face.json`.

## Suggested next step
Build the face component in `src/face/`: one SVG head with the parts in `face.json > faceParts`, a mouth that morphs between the 8 targets driven by audio loudness (with a ±2 frame offset), parametric brows and lids, and the blink schedule. Then recreate the 5:02 anger beat and the 28.52 s blink to compare frame by frame against the reference.
