# Agent 1, round 1: character structure and movement

## Summary
I surveyed the whole video (24 contact sheets, one frame per second, 0:00-11:46) and studied 11 shots at the native 60 fps. I used frame-difference numbers on every frame, colour tracking of shirts, jeans, fan and remote, and frame strips. I also looked at three full-resolution frames. The characters are **layered cut-out rigs with very large heads** and thin, colour-matched outlines. They are animated **on ones** (a new pose every frame at 60 fps, not on twos or threes). The body stays almost rigid, and the face and the held props do most of the acting. Variants such as the older Mom are the same rig with a swapped hair layer, a wrinkle overlay and a head-wrap layer. All numbers are also in `motion.json`.

## What I delivered
- `reports/agent-1/round-1/REPORT.md`: this report.
- `reports/agent-1/round-1/motion.json`: the same values as data (units in the key names, `sourceFps: 60`; each block says whether it is measured or estimated).
- `reports/agent-1/round-1/PROGRESS.md`: notes, including the survey of the whole video.

## Corrections to the manager's quick survey
- "Dark outlines": **measured/estimated at full resolution**: character outlines are thin (about 1-2 px at 1920 wide) and a darker tone of the fill (dark brown on skin), not black. Props and furniture are thicker (3-4 px).
- "Motion smooth at 60 fps, not on twos": **confirmed** (measured, see F1).
- 3:25 is the US "Sick days" bedroom scene; shopping is about 3:02-3:15.
- "Characters return with other hair, clothes or age": **confirmed** (see F11 and the cast list below).

## How the characters are built (estimated, from full-resolution frames at 0:00.5, 1:38 and 2:07, plus the strips)
- **Proportions.** The head with hair is about 42% of the frame height in a close-up. The shoulders (puff sleeves included) are about 1.2 times the head width. Ada's head is about 0.84 of Mom's width at 1:38, so the same head template is used at a smaller scale. A full-body Ada is about 4.7 heads tall. The head is a flat egg shape wider than tall. The neck is short (about 4% of the frame height) and has two faint vertical strokes for tendons.
- **Layer order, back to front:** back hair (puffs or afro), neck with shadow, torso or dress, necklace, far arm, head egg with skin grain and cheek blush, face group (brows, eyes, nose, mouth), front hair / headband / clips / head wrap, near puff sleeve, near upper arm, forearm, hand, held prop.
- **Pivots:** head at the neck base under the chin; shoulder at the centre of the puff sleeve; elbow at a visible seam; wrist at the cuff; hip at the bodice-skirt seam.
- **Arms and hands.** Arms are thin straight tapered tubes with a long highlight stripe. The 2:07 frame shows a hand built from four stacked rounded finger shapes, a separate thumb and a cuff. There is a library of whole-hand poses: flat open palm (0:14), pinch hold (2:07), grip on a remote, a phone, a fan, a mop, and fingers forming a heart (8:43).
- **Texture.** Skin has grain and blush, hair has fine curl strokes, clothes have printed patterns (flowers, polka dots) and fold lines. Backgrounds are flatter than the characters.
- **Views.** Front and three-quarter views are used for talking. The three-quarter turn is made by **sliding the face features inside a fixed head shape**; at 1:38 the nose is about 8% of the head width off the centre. A real side view exists only as a separate full-body asset for walking (2:44, 0:02). Silhouettes (5:14) are flat dark shapes. I saw no back view. Big turns are done by cutting.
- **Cast.** Nigerian Mom (afro, yellow headband, purple flower dress, pearls), Ada (two puffs, pink polka-dot top; also teal top, dungarees, school uniform and an older braided-bun version), Dad (green shirt, beard), Aunt (orange head wrap, red dress), US Mom (teal flower dress, bun), Emma (purple top, red hair; also dungarees, red top, uniform). The same head, eye, nose and mouth template appears on all of them, with different skin tone, hair, clothes and wrinkles.

## Findings
Status: **M** = measured by script on the 60 fps frames (640x360 analysis, converted to 1920x1080 px), **E** = estimated by eye from strips or full-resolution frames.

| # | When | Finding | Value | Status | Remotion method |
|---|---|---|---|---|---|
| F1 | 0:02, 0:14, 2:44, 4:26, 5:14, 6:42, 8:43, 9:55, 11:02 | Motion is on ones. Frame-to-frame change is above the noise level on 95-100% of frames in every shot. | 95.5-100% of frames change; unchanged frames are only turn-arounds and the first ~10 frames of a shot | M | Animate every frame at `fps=60`. Never quantise time. |
| F2 | 0:02-0:03.4 | Ada leaps over the goat: 4-frame crouch, arc with a double hump (tucked legs), camera pans with her, cut at 3.40 s. | crouch 30 px down; vertical travel 258 px (24% of frame height); apex at frames 28-32; horizontal speed constant at 9.75 px/frame (585 px/s) | M | `x = interpolate(frame,[0,84],[x0,x1])` (linear); `y` with `interpolate` + `Easing.out`/`Easing.in`; crouch as the first keyframes; camera `translateX` follows `x`. |
| F3 | 0:14-0:15.9 | Remote handed over in close-up. Hold, slide with ease-out and no overshoot, shallow arc, hold again, cut. | hold 30 frames; slide starts frame 32 and lasts 44 frames; path y 399 -> 636 -> 501 px; second hold 39 frames; cut at 15.92 s. (The mask also caught sleeves, so treat the path as approximate.) | M + E | `interpolate(frame,[32,76],[0,1],{easing:Easing.out(Easing.cubic)})`, y by a 3-point keyframe; swap the hand component from palm to grip at the take. |
| F4 | 2:44-2:50 | Side-view walk. Stride is short and fast. | stride 22.5 frames (0.375 s, 2.67 strides/s); step 11.25 frames; 2 contacts per stride | M | `phase = frame/22.5*2*PI`; drive legs and bob from the phase. |
| F5 | 2:44-2:50 | The torso bob alternates deep and shallow dips. Highest point is 6 frames after the deep contact. | deep 84 px, shallow 39 px (7.8% of frame height) | M | `bobY = -84*max(0,cos(phase)) - 39*max(0,-cos(phase))` or two cosines; no easing needed. |
| F6 | 2:44-2:50 | Leg spread is widest at the deep contact. | jeans width 201-303 px | M | `legAngle = A*sin(phase)`; widest at phase 0. A is not measured; I suggest 28 degrees as a starting value (E). |
| F7 | 2:44-2:50 | Ada crosses the frame at constant speed, in both directions (the rig is mirrored). Background scrolls behind her. | 12.9 px/frame (780 px/s); stride 291 px (about 0.75 body height, body height estimated) | M + E | linear `interpolate`; `scaleX(-1)` for the other direction; two background layers with different scroll speeds for parallax. |
| F8 | 2:44-2:50, 5:14, 0:02 | Fast cutting in action montages. | 7 cuts in 5.0 s at 2:44 (shortest shot 0.47 s); 7 cuts in 3.2 s at 5:14 (shortest 0.05 s) | M | `<Series>` of `<Sequence durationInFrames={28..75}>`. |
| F9 | 4:26-4:29 | Hand fan swings as a smooth sine, on a shallow arc. | period 78 frames (1.3 s); x amplitude 270 px peak-to-peak (14% of width); y 33 px with half the period | M | `x = x0 + 135*sin(2*PI*frame/78)`; `y = y0 - 16*cos(2*PI*frame/39)`; rotate about the wrist. |
| F10 | 4:29 | The fan shot ends with the motion dying down, then a cross-dissolve to the next scene. | diff falls from 2.8 to 0.6 over 20 frames; dissolve 13 frames (0.22 s) | M | `Easing.out` on the last 20 frames; two overlapping `<Sequence>` with an opacity `interpolate` over 13 frames. |
| F11 | 6:42-6:43.6 | Mopping: a slow sweep with a small body sway and a soft floor shadow, camera static. | period 51 frames (0.85 s); body sway 21 px peak-to-peak, bob 6 px | M | `x = 10.5*sin(2*PI*frame/51)`; the mop angle is on the same phase (about 12 degrees, E). |
| F12 | 8:19-8:22.7 | Phone call. The arm and phone are held almost still while the face works. | 45% of frames change by less than 0.3; median change 0.48 | M | Treat arm + phone as one fixed group; animate only the face group. |
| F13 | 8:43-8:46 | Mom at the car window and Emma inside. Hands form a heart. Both drift slowly. | 0% still frames; Mom's torso drifts 153 px left and 81 px down over 180 frames (8% and 7.5% of the frame); the drift is almost linear | M | A slow camera push: `scale: interpolate(frame,[0,180],[1,1.04])` plus translate. |
| F14 | 1:37-1:39.5 | Idle standing: the body is almost rigid. | torso moves 9 px peak-to-peak (0.8% of frame height); 43% of frames nearly unchanged | M | Breath as `1.5*sin(2*PI*frame/180)` px on the torso only; do the rest with the face. |
| F15 | 10:55-10:58 | Older Mom is the same rig with a different hair layer, a head wrap, wrinkles and a lighter skin tone. The head hardly moves. | head drift 24 x 6 px; 24% of frames nearly unchanged; same dress print, necklace, eyes, nose and mouth set | M + E | `<Character rig="mom" age="old" hair="grey" headwear="gele" wrinkles={0.8}/>`; wrinkles as an SVG overlay clipped to the head path. |
| F16 | 9:55-9:57.4 | Snow sweater shot. The motion eases to rest over 13 frames, then a hard cut; the next shot holds about 10 frames, then eases in over 5. Snow is a foreground overlay. | diff 4.3 -> 0.6 (13 frames), then 0.0-0.2 (10 frames), then 0.6 -> 3.2 (5 frames) | M | `Easing.out` ending, 10-frame hold, `Easing.in` start; snow as circles with a seeded `random()`. |
| F17 | 11:02-11:04.4 | Hug. Heads tilt toward each other and touch, eyes closed, nonstop small motion. | 1 unchanged frame in 178; head tilt about 10-15 degrees (E); cut at 664.38 s | M + E | Rotate each head group about the neck base with `Easing.inOut(Easing.quad)`; swap z-order so one body overlaps the other. |
| F18 | 1:38 | The three-quarter turn is faked by moving the face group inside a fixed head. | feature offset about 8% of the head width (E) | E | `translateX(offset*headWidth)` on the face group; also make the far eye a little narrower. |

## The five techniques that matter most to the look (ranked)
1. **One layered cut-out rig that is reused for everyone.** The big egg head, the shared eye, nose and mouth template and the swap-able hair, clothes, wrinkles, head wear and hands give a consistent look at low cost, and one rig makes the whole cast (F15). Remotion: a `<Character>` component made of SVG groups with props for hair, clothes, age, hands and pose.
2. **Smooth motion on ones with eased starts and ends.** Every frame is a new pose at 60 fps (F1), with ease-out into rest and no overshoot (F3, F9, F16). This gives the polished, "weighty" feel. Remotion: `interpolate` with `Easing` at `fps=60`; use `spring` only with high damping, since overshoot is not in the reference.
3. **A rigid body with an expressive face and held props.** Bodies barely move (F12, F14), and the face and props carry the acting. It is cheap and still reads as alive. Remotion: separate face group, torso breath and prop groups.
4. **Periodic cycles built from a single phase, plus camera and parallax.** The walk (F4-F7) and the sine motions (F9, F11) all come from one `phase`. The camera pan and the slow push (F2, F13) add life to otherwise rigid poses. Remotion: one `phase` variable per action, and a camera `<div>` with a `translate`/`scale` interpolation.
5. **Textured, thin-outline rendering.** Skin grain, hair curl strokes, printed fabric and colour-matched hairline outlines make flat cut-outs look hand-finished. Remotion: SVG `feTurbulence` filter for grain, `<pattern>` for prints, 1-2 px strokes in a darker tone of the fill.

Close behind: cut rhythm and dissolves (F8, F10, F16).

## Three weaknesses of the reference that we could improve on
1. **Stiff bodies.** Arms hang straight, the torso does not breathe or turn (F14: 9 px of movement in 2 s), and 24-45% of the frames in talking shots are nearly identical (F12, F15). *Improvement:* add a light breath, weight shift and arm overlap animation with `spring`, while keeping the same rig.
2. **Faked turns and few views.** Turns are a sliding face on a fixed head (F18). There is no back view and the real side view exists only for walking. Big turns are hidden by cuts. *Improvement:* a small set of head views (front, three-quarter left/right, profile) that are blended by a `turn` value from -1 to 1.
3. **Cuts and dissolves hide motion problems.** There are about 326 cuts, some every 0.5-1.2 s (the 2:44 walk montage, F8) and many repeated close-ups of the same set. I did not find a cut in mid-move at 0:02: Ada is back at ground level when the shot ends at 3.40 s. The walk is a quick short-stride trot (2.67 strides/s with a 0.75-body-height stride, F4/F7), so the feet may look like they slide. *Improvement:* hold shots through the action, use one longer take for walking, and compute stride length from the speed so that the feet match the ground.

## How I checked it
- `bash scripts/get-reference.sh`: the file downloaded and passed the checksum. ffmpeg 9.0.2 from `imageio-ffmpeg` decoded the AV1 video.
- Contact sheets: `ffmpeg -vf "fps=1,scale=320:-1,tile=6x5"` gave 24 sheets, and I looked at all of them.
- Native frame rate: I decoded each studied shot at 60 fps to 480x270 grayscale for the frame-difference numbers, and to 640x360 RGB for the colour tracking. Strips use every 2nd to 8th frame, so I read the poses at 7.5-30 fps.
- Shots studied: 0:02, 0:14, 2:44-2:50, 3:25, 4:26, 6:42, 8:19, 8:43, 9:55, 10:55, 11:02. The 5:14 shot has frame-difference numbers only (I did not view its strip). I also looked at full-resolution frames at 0:00.5, 1:38 and 2:07.
- The scripts (`work/analyze.py`, `work/track.py`, `work/track2.py`) are not committed because `work/` is never uploaded. The method is described above and the numbers are in `motion.json`.

## Not done / known problems
- **Colour tracking is approximate.** The remote path (F3) also caught sleeve pixels, and the car (F13) mixes a lean with a possible camera drift; I could not separate them.
- **Joint angles are not measured.** The leg, mop, fan and head-tilt angles are estimates by eye (marked E).
- **Cadence of mouth shapes and blinks** belongs to Agent 2, so I did not measure them.
- **Layer order, pivots and proportions** are read from frames and have not been tested in code.
- The numbers come from a few seconds of each shot, so the periods may vary elsewhere in the video.

## Requests to manager
- None for dependencies. For round 2 I suggest one shared `phase`/`easing` helper, and a shared `Hand` component with the seven poses in `motion.json` (`handLibrary`).

## Suggested next step
Build a `Character` rig in `src/character/` with the layer order above, then the side-view walk from F4-F7 (stride 22.5 frames, deep and shallow bob), and check it against the 2:44 shot frame by frame.
