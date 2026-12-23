# Agent 3, round 1: colour, light, camera and transitions

> **Corrected by the manager after review.** The scene labels for 0-60 s were in the wrong order; the
> Nigerian half comes first (0-30.4 s), then the US half. `scenes.json`, `cuts.json` and `palettes.json`
> were regenerated. Also fixed: a missed wipe at 30.4 s, memory ranges, and the share of the six main sets.

## Summary
I downloaded the reference (verified by `scripts/get-reference.sh`), looked at all 707 s on 24 one-frame-per-second contact sheets, ran cut detection (**326 cuts**; one wipe added in review, so 327) and a per-frame analysis of every frame at 128x72. I then studied 9 named shots plus 7 more at native 60 fps (montages every 6-24 frames, optical tracking with ORB + RANSAC for camera moves, white-pixel and frame-difference counts for fades). The look is: flat cel-shaded sets with dark-brown outlines, one saturated palette per place, and moods made with global grades (night = blue multiply, memory = desaturate + lavender vignette). Almost everything is a hard cut, apart from a few short cross-dissolves and at least one wipe; the camera is almost always still, and "camera moves" are punch-in cuts on the same set.
Source: 1920x1080, **60 fps**, 42 391 frames. All timestamps below are of the full video (m:ss or seconds).

## What I delivered (all in `reports/agent-3/round-1/`)
- `REPORT.md`: this report.
- `look.json`: the same values as data (units in key names; source fps 60).
- `scenes.json`: 141 scenes covering 0-706.5 s: `startS/endS`, frames, `set`, `characters`, on-screen `chapter`, note, `cutsInside`. Also the 14 chapter starts.
- `cuts.json`: all 327 cuts with time, frame, peak frame difference, scene before/after, `sameScene`, chapter; summary with average shot length per chapter.
- `palettes.json`: 6-colour palette, mean colour, luma and saturation of the middle frame of each scene.
- Scripts that reproduce the numbers: `build_scenes.py`, `analyze_cuts.py`, `palettes.py`, `measure_cam.py`, `measure_timing.py`, `make_look.py`.

## Chapters
The file has 12 embedded YouTube-style chapters (0, 70, 173, 241, 309, 343, 431, 481, 516, 570, 596, 673 s) that do **not** match the on-screen cards. On-screen caption cards (lower left), start in s: The sleepover 110, Shopping 174, Sick days 201, Accidents 277, School 325, Report cards 344, Visitors 387, The door 432, The boyfriend 479, Leaving home 516, The phone call 570, Motherhood 596. Before them: cold open 0-61 and "two worlds" (map, title cards) 61-110.

### Shot length per chapter (measured, from detected cuts)
| Chapter | Shots | Avg shot (s) | Median (s) | Avg (frames) |
|---|---|---|---|---|
| Cold open | 34 | 1.80 | 1.47 | 108 |
| Two worlds | 24 | 2.07 | 1.55 | 125 |
| The sleepover | 35 | 1.85 | 1.52 | 111 |
| Shopping | 15 | 1.84 | 1.48 | 111 |
| Sick days | 34 | 2.18 | 1.90 | 131 |
| Accidents | 31 | 1.56 | 1.45 | 94 |
| School | 5 | 4.04 | 3.98 | 242 |
| Report cards | 14 | 3.25 | 2.63 | 195 |
| Visitors | 22 | 2.06 | 1.65 | 124 |
| The door | 21 | 2.39 | 1.63 | 143 |
| The boyfriend | 17 | 1.91 | 1.75 | 115 |
| Leaving home | 19 | 2.66 | 2.15 | 160 |
| The phone call | 11 | 2.48 | 2.13 | 149 |
| Motherhood | 46 | 2.37 | 1.85 | 142 |

Whole video: **328 shots, average 2.15 s (129 frames), median 1.73 s**, longest 13.75 s (at 473.3 s, door/hinge scene). **213 of 327 cuts (65 %) stay inside the same scene** (punch-in or reframe); 114 change scene. Caveat: the detector (scene > 0.25) misses cuts between similar frames, so "School" (5 shots in 19 s) is probably under-counted; short shots are in "Accidents" and the opening.

## Findings (each with time and value)
1. **Map, 61.2-64.2 s (measured).** Starts on a hard cut from the Emma birthday cake. Camera pushes in from scale 1.000 to 1.242 over 144 frames (2.4 s) with ease-in-out (0.2 s: 1.009, 1.0 s: 1.099, 2.0 s: 1.225, 2.4 s: 1.241) while panning -9.0 % of width and -13.9 % of height. Pins (circular face + flag label) pop in, a white plane flies a dotted arc. Palette: ocean #083f63 / #023659, land #ead9b8 / #f9e7bf, US highlighted teal. Then a hard cut to the kitchen at 64.2 s.
2. **Chapter card "The sleepover", 109.5 s (est. from 12-frame montage).** White bold sans, lower left, over a dark navy-plum gradient scrim that covers the bottom ~25 % of the frame; visible about 1.5 s, fades out over ~12 frames. It sits over the first shot of the chapter (Emma packing a bag; teddy bear animation underneath).
3. **Caption "Accidents", 277.5 s (measured).** Fades in within 6-9 frames over the falling-vase insert and **stays across a hard cut** (278.5 s) onto the mother close-up: white pixels in the caption box stay above half of peak from clip frame 97 to 175 (1.3 s) over two different shots. The caption is a separate top layer.
4. **Title graphic "Nigerian Pepper Soup", 241.1-246 s (est.).** Camera completely static on the kitchen with a bowl. The title appears in the window with a quick fade/scale, red-cream script with white outline and small chilis at both ends; chili pods fall into the bowl in a loop (one about every 0.5 s), faint white steam wisps rise from the bowl. Steam = 2-3 semi-transparent wavy white lines, slow upward drift (est.).
5. **Night in the bedroom, 256-264 s (est. + measured luma).** Day shot cross-dissolves (ghost visible only in the first 12-frame sample, so 6-12 frames) to the same bed in blue: whole frame multiplied toward navy (#485b77, #232b48), window shows a white moon on dark blue, bed sheet keeps its teal check. Mean luma 0.402 vs 0.482 day (-17 %), saturation rises slightly (0.48). White bold time labels top right: 11:00 PM (~259 s), 2:00 AM (~261 s), 5:00 AM (~262.5 s). Slow hand-fan swing, static camera.
6. **Night in the living room, 557-562 s (measured luma).** Darkest shot of the video: mean luma 0.299 vs 0.508 day (-41 %); palette #562f36, #2e4962, #21213a. The only real light effect: when the phone rings (~561 s) a soft blue radial glow spreads over the table. A round white clock insert with red second hand sits at 11:55 on the wall.
7. **Silhouettes, 312.0-315.0 s (est.).** Hard cut from the kitchen to a backlit curtain window: gradient from #fdd79b to #f8ba83 with vertical stripes, two flat plum shadows (#402e3d) with a faint fabric pattern, red-orange side curtains, teal wall and dark leaves in the corners. The shadows animate arm and belt (the threat is shown only as shadow). No camera move.
8. **Snow, 593-596 s (measured).** Starts as a 21-frame (0.35 s) cross-dissolve from the sweater desk insert. Pale sky #81a5c7 / #c4dcf4, white snow caps on roofs, ground pale blue; about 30-40 small white dots fall slowly in 2-3 sizes (est.). Hold on a wide shot at scale 1.00 for ~1.5 s (drift -0.8 % in 1.5 s), then two jump-cut punch-ins to 1.23x and 1.36x of the wide (ORB tracking across the cuts).
9. **Memory look, 603-606.8 s, 610-615 s, 622-630 s and 648.4-651.4 s (measured values).** The first one ends in a white fade near 606.6 s. Kitchen: saturation drops from 0.403 to 0.162 (-60 %), luma rises from 0.571 to 0.733; skin goes to grey-beige, a soft lavender/blue vignette blurs the frame edges, the window shows a pale moon with stars. At ~643 s (grandma with handbag) the **background is grey while the character keeps her colours** (a separate look, `bedroom_dim`); the shot comes in by cross-dissolve and then cuts to a full-colour desk insert (the 97 paper).
10. **Same-set camera holds (measured).** ORB tracking on four long shots (266.2, 374, 473.5, 688 s) gives drift of 0.1-0.65 % scale per second (0.998 -> 1.023 in 3.5 s at 473.5 s); the rest is character animation. So holds are essentially a locked camera.
11. **Cuts are mostly hard.** The 326 detected cuts change completely in one frame (peak frame difference 26-87 of 255, minimum 26). Cross-dissolves are rare (about 5-10 in the video: 198.2, 256, 268.6, 384, 593, 641) and always 6-21 frames. Three "double cuts" within 7 frames (26.05, 247.25, 315.7 s) are shots of 1-3 frames, probably editing leftovers. A slanted **wipe** of about 11 frames moves from Nigeria to the US at 30.4 s (measured).
12. **Shot length by genre (measured).** Dialogue close-ups 1.4-1.9 s, wide shots 2-4 s, inserts 1-2 s, informational graphics 2-4 s, longest holds in emotional scenes (13.75 s at 473.3 s).
13. **Light and colour by place (measured, mean luma / saturation):** kitchen_us 0.571 / 0.403 (teal cabinets, warm counter #a6513d); living_ng 0.508 / 0.408 (teal sofa, yellow-orange cushions, blue window of the bridge); kitchen_ng 0.537 / 0.429 (brown cabinets #953d2b, white tile); street_us 0.538 / 0.430. Warm (brown, orange) for Nigeria, cool teal/green for the US kitchen, so the two worlds can be told apart by colour alone.
14. **Title cards "African Mom" / "American Mom", 67-70 s (est.).** Red italic script + white block letters with dark outline slide in beside the character over the kitchen, with a small "vs".
15. **Depth and texture.** There is no film grain and no parallax: sets are flat plates; depth comes from overlapping layers, a soft drop shadow under objects (vase 276 s, plate 295 s), and a darker band at the bottom of the frame under captions. Character skin has a soft airbrushed cheek blush and hair has a fine line texture (est.).

## Sets and reuse (measured from `scenes.json`)
Six sets give about 67 % of the runtime: **living_ng 213 s in 33 scenes** (30 %), kitchen_us 99 s / 21, ada_bedroom 58 s / 7, emma_bedroom 47 s / 8, kitchen_ng 39 s / 10, street_us 22 s / 5. Other sets: hallway_ng (goat, dancing), hallway_ng_door, emma_hall_door, bus_ng, supermarket_us, school_street_ng, car_us, yam_market, hall_us, study_boy, curtain_peek.
One set gives many framings: wide (two characters), medium, close-up on one character (1.6-2.5x, est.), a corridor angle in living_ng (plant table), an insert on a prop (remote with "11 cm" ruler, plate, clock). Variants: **day**, **dusk/night** (kitchen_us 42-45 s, bedrooms 256-268 s, living_ng 557-562 s), **memory** (603-606.8, 610-615, 622-630, 648.4-651.4 s), **snow** exterior (593-596 s). Characters return with another hair, clothes or age.

## Graphics
Chapter captions (12); map (61-64 s) and globe (79-81 s); clock (42 s, 559 s); papers on a wood desk, top-down, hands entering from the sides (bill 127 s, test paper 235, 374, 641 s); phone UI (incoming call 570 s, "Ada calling" 493 s, weather 237 s); dot-grid infographic 97 vs 3 (369-374 s); "Security check" checklist (497 s); calendar flip (141 s); newspaper (542 s); sweaters with heart (554 s); polaroids and chat bubbles (690 s); YouTube-style end cards (20 s, 697 s).

## Proposed Remotion method per technique
| Technique | Method |
|---|---|
| Map push-in | `interpolate(frame,[0,144],[1,1.242],{easing:Easing.inOut(Easing.cubic)})` on a `<g transform>`; pins with `spring({fps:60,config:{damping:12}})`; plane along an SVG `<path>` with `getPointAtLength` and `strokeDasharray` for the dotted trail |
| Punch-in cut | same Set component, new `camera={{scale,x,y}}` in the next `<Sequence>`; no tween |
| Locked hold with life | `interpolate(frame,[0,d],[1,1.01])` on the camera plus 3-4 parallax layers (x speeds 0.2/0.5/1.0) |
| Night grade | overlay `<div style={{background:'#1c2d5a',mixBlendMode:'multiply',opacity:.55}}/>` + moon window variant; dissolve with `interpolate` over 8 frames |
| Memory grade | SVG `<filter><feColorMatrix type="saturate" values=".45"/></filter>` + radial-gradient vignette (lavender) + lift with `feComponentTransfer` |
| Cross-dissolve | two `<Sequence>` overlapping by N frames, opacity `interpolate` 0..1 (21 frames for snow) |
| Caption card | separate top-level `<Sequence from durationInFrames={90}>`, opacity in 8 / out 12 frames, `linearGradient` scrim, font Rubik-like bold |
| Time labels | text with `interpolate` crossfade at the cut |
| Steam, snow | SVG paths with `strokeDashoffset` wave and `translateY` loop; snow = 40 circles with `random(seed)` x, speed and size |
| Silhouette | SVG with the same rigs filled #402e3d over a linearGradient (#fdd79b->#f8ba83) and a curtain-stripe pattern |
| Glow (phone) | `radialGradient` with `mixBlendMode:'screen'`, opacity from `spring` |
| Desk inserts | SVG wood plate (3 browns) + paper component; hands enter by `spring` x-offset |

## The five techniques that matter most for the look (ranked)
1. **One set, many framings by hard-cut punch-ins**: 65 % of cuts; six sets give 67 % of runtime; the cheapest way to get variety.
2. **Global mood grade per scene** (day / dusk / night / memory): numbers above (-17 % to -41 % luma for night; -60 % saturation for memory): the only thing that turns a re-used set into another time or a memory.
3. **Desk inserts and UI graphics**: carry the story data (bill, marks, phone) and break the rhythm every 8-10 s.
4. **Cut rhythm**: 2.16 s average with long holds on dialogue; cuts land on beats.
5. **Persistent caption layer**: the only structure device, works across cuts.

## Three weaknesses we can improve on
1. No parallax or depth and a locked camera (0.1-0.65 %/s drift): add layered sets and eased 1-2 % breathing.
2. Night/memory are plain tints with no light sources, cast shadows or grain: add radial light spill, rim light, grain, consistent vignette.
3. Living room is 30 % of the runtime with near-identical framings and the punch-ins are bare jump cuts: more angles per set, match cuts, short eased pushes, props that change.

## How I checked it
- `bash scripts/get-reference.sh` printed "Ready: work/reference.mp4" (md5 verified). `ffmpeg 9.0.2` (imageio-ffmpeg) decoded the AV1 file.
- `ffmpeg -vf "scale=480:-1,select='gt(scene,0.25)',showinfo"`: **326 cuts**. `ffmpeg -vf fps=1,scale=320:-1,tile=6x5`: 24 sheets, all viewed.
- Whole video decoded at 128x72 / 60 fps (42 391 frames) for `analyze_cuts.py` (peak differences), `palettes.py` (palette, luma, saturation per scene).
- Native-fps frames (640x360, 60 fps) extracted for: 0 s, 16 s, 61 s, 75 s, 109.4 s, 240.8 s, 256 s, 266.2 s, 276 s, 311.6 s, 374 s, 473.5 s, 557 s, 592.8 s, 602.4 s, 641.4 s, 688 s. Looked at montages; `measure_cam.py` (ORB + RANSAC similarity transform, chained per frame) gave scale and pan; `measure_timing.py` gave caption and dissolve durations. Tracking is unreliable across cuts and on moving characters, so I only quote values from windows without cuts, except where I say "across the cut".

## Not done / known problems
- `scenes.json` was written by hand from 1 fps sheets and snapped to detected cuts within 1 s: boundaries are good to about 1 s; some character lists are approximate (e.g. extra relatives, the boyfriend's father). Scenes 369-374 and 617-690 are the least precise.
- Fade lengths of captions and the night/memory dissolves are estimated from 12-frame steps (marked "est."); only the snow dissolve (21 frames) and the map push-in are fully measured. The "School" chapter has few detected cuts (probably missed ones).
- The 12-frame-step montages cannot show the exact easing of title pop-ins (pepper soup).
- (Removed in review: the manager's times for the goat, 0:02, and the hand-over, 0:14, were right.)

## Requests to manager
None. For the build round, a `src/scene/` Set component with `camera` and `mood` props is the first thing to build.

## Suggested next step
Build `Set`, `Camera`, `MoodGrade`, `Caption` and `Dissolve` components in `src/scene/` using the numbers in `look.json`, and rebuild the map shot (61-64 s) and the night bedroom (256-264 s) as proofs.
