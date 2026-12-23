"""Writes look.json (hand-collected + measured values; see REPORT.md for how each was measured)."""
import json
P = lambda *a: list(a)
look = dict(
 sourceFps=60, widthPx=1920, heightPx=1080, durationS=706.5, durationFrames=42391,
 note="Colours are quantised medians of the middle frame of a scene (128x72, PIL median cut), +-6 per channel. 'measured' = computed from frames; 'Est' in a key name = read by eye from native-fps montages.",
 palettes=dict(
  day=dict(kitchen_us=P('#3d2823','#759386','#a6513d','#8e3d31'), living_ng=P('#7a7e72','#89472e','#3f2824','#e1dfe3'), kitchen_ng=P('#953d2b','#b69675','#5a343e','#c3ccc4'),
           street_us=P('#5b92a0','#472a31','#766259','#f1e8da'), emma_bedroom=P('#b04e47','#44302b','#e3e0df','#5a7e79'), ada_bedroom=P('#adc0b1','#b5704a','#4a272d','#8a6150'), desk_insert_wood=P('#86482f','#915236','#713c2c','#fdfdfd')),
  night=dict(ada_bedroom_night=P('#485b77','#232b48','#644c5b','#4c6f8b'), living_ng_night=P('#562f36','#2e4962','#21213a','#555c68')),
  memory=dict(kitchen_us_memory=P('#b7b8a8','#61999c','#717077','#cdd7da'), living_ng_memory=P('#939797','#a2afb3','#4c434b','#6b6d77')),
  graphics=dict(map=P('#083f63','#ead9b8','#023659','#f9e7bf'), globe=P('#052448','#031535','#bec8ab','#2b5f7c'), infographic_grid=P('#17495c','#0d2e4e','#0b354f','#1c5a66'),
                silhouette_curtain=P('#402e3d','#f8ba83','#623841','#fdd79b'), snow_street=P('#81a5c7','#4a727f','#c4dcf4','#6d4958'))),
 moodGrade=dict(
  dayMeanLuma=dict(kitchen_us=0.571, living_ng=0.508, kitchen_ng=0.537, emma_bedroom=0.51, ada_bedroom=0.482),
  daySaturationMean=dict(kitchen_us=0.403, living_ng=0.408, kitchen_ng=0.429),
  nightMeanLuma=dict(ada_bedroom_night=0.402, living_ng_night=0.299), nightLumaChangeVsDayPercent=dict(ada_bedroom=-17, living_ng=-41),
  memoryMeanSaturation=dict(kitchen_us_memory=0.162, living_ng_memory=0.227), memorySaturationChangeVsDayPercent=dict(kitchen=-60, living=-44), memoryMeanLuma=dict(kitchen_us_memory=0.733, living_ng_memory=0.52),
  recipe="night = blue multiply tint + darker window with moon; memory = desaturate about 50 percent + lift luma + lavender-blue vignette (edges), stars in window"),
 camera=dict(
  mapPushIn=dict(atS=61.2, durationFrames=144, scaleFrom=1.0, scaleTo=1.242, panXPercentOfWidth=-9.0, panYPercentOfHeight=-13.9, easing='ease-in-out, speed peaks 1.0-1.4 s in', measured=True),
  holdDriftScalePercentPerSecond=dict(shot473s=0.65, shot266s=0.3, shot688s=0.1, meaning='dialogue holds are nearly static'),
  punchInScaleVsWide=dict(snowStreet595s=1.23, snowStreet595_5s=1.36),
  streetPushIn0s=dict(scaleFrom=1.0, scaleTo=1.06, durationFrames=48, note='noisy'),
  cutsAreHard=True, minPeakFrameDiff0to255=26),
 shotRhythm=dict(totalCuts=327, totalShots=328, avgShotLengthS=2.15, avgShotLengthFrames=129, medianShotLengthS=1.73, longestShotS=13.75, longestShotStartS=473.3,
  cutsInsideSameScenePercent=66.3, cutsBetweenScenesPercent=33.7, doubleCutFlashesAtS=[26.05, 247.25, 315.7]),
 transitions=dict(
  hardCutDescription='the 326 detected cuts change in one frame (peak diff >= 26 of 255)',
  crossDissolve=[dict(atS=593.0, durationFrames=21, measured=True, fromShot='sweater desk insert', toShot='snow street'), dict(atS=256.0, durationFramesEst='6-12', fromShot='bedroom day', toShot='bedroom night'),
                 dict(atS=198.2, durationFramesEst='6-12', toShot='kitchen_ng'), dict(atS=641.4, durationFramesEst='6-12', toShot='dim bedroom handbag shot'), dict(atS=268.6, durationFramesEst=14), dict(atS=384.4, note='paper into blurred bin insert')],
  wipe=[dict(atS=30.3, durationFrames=11, measured=True, note='slanted edge, new scene enters from the right')],
  captionOverlay=dict(font='bold geometric sans, white, about 4.5 percent of frame height', position='lower left, x about 2 percent, y about 83-95 percent', scrim='vertical gradient from transparent to dark navy/plum at bottom edge',
    fadeInFramesEst='6-9', visibleSEst=1.5, fadeOutFramesEst=12, crossesCuts=True, startsS=[109.5, 174, 201.5, 277.5, 325, 344, 387, 432, 479, 516.5, 570.5, 596]),
  inSceneTitle=dict(pepperSoup=dict(startS=241.1, endS=246, camera='static', extras='chili drops into bowl, steam wisps'), africanMomAmericanMom=dict(startS=67, endS=70, style='red italic script plus white block letters')),
  timeLabels=dict(atS=[259, 261, 262.5], text=['11:00 PM', '2:00 AM', '5:00 AM'], position='top right, white bold, small')),
 graphics=dict(
  map=dict(startS=61.2, endS=64.2, pins='circular face avatars with flag label', plane='white plane on dotted arc'), globe=dict(startS=79, endS=81),
  clock=dict(atS=[42, 559], note='round white clock, dark rim, red second hand'), papers='ruled sheets on wooden desk, top-down, hands enter from sides', phone='dark rounded phone, incoming call UI, blue glow on desk when ringing',
  infographic=dict(startS=369, endS=374, grid='dot grid 97 vs 3 with avatars', bg='dark navy to teal'), snow=dict(startS=593, particlesEst='30-40 small white dots, slow fall, 2-3 sizes')),
 setReuse=[dict(set='living_ng', scenes=32, totalS=210.9), dict(set='kitchen_us', scenes=21, totalS=97.8), dict(set='ada_bedroom', scenes=7, totalS=57.5), dict(set='emma_bedroom', scenes=9, totalS=44.8), dict(set='kitchen_ng', scenes=10, totalS=39.0), dict(set='street_us', scenes=5, totalS=22.2)],
 techniquesRanked=[
  dict(rank=1, name='One set, many framings (hard-cut punch-ins)', why='65 percent of cuts stay in the same set; 6 sets cover about 67 percent of runtime', remotion='one Set component with camera prop {scale,x,y}; one Sequence per shot; a cut = new camera prop, no tween'),
  dict(rank=2, name='Global mood grade per scene (day, dusk, night, memory)', why='the only thing that makes a re-used set read as another time or as a memory', remotion='AbsoluteFill overlays: mix-blend-mode multiply blue, SVG feColorMatrix saturate, radial-gradient vignette, interpolate() for the dissolve'),
  dict(rank=3, name='Top-down desk inserts and UI graphics (papers, phones, bills)', why='they carry story data and break the face-only rhythm every 8-10 s', remotion='SVG components on a wood plate; spring() for hands and papers entering; interpolate for stamps and counters'),
  dict(rank=4, name='Cut rhythm: 2.2 s average, holds of 8-13 s on dialogue', why='sets comic timing; cuts land on speech beats', remotion='shot list [{durationFrames, camera}]; at 60 fps the mean shot is 130 frames'),
  dict(rank=5, name='Caption system (lower-left white card, gradient scrim, persists across a cut)', why='the only structure device; makes 12 chapters readable', remotion='Caption in its own Sequence above all shots; interpolate opacity 8 frames in, 12 out; linearGradient scrim')],
 weaknesses=['Holds are near-static (0.1-0.7 percent scale drift per second) and sets are flat single plates: no parallax or depth. Improve: 3-4 SVG layers moving at different speeds plus an eased 1-2 percent breathing push on every hold.',
  'Night and memory are plain tints with no light sources, cast shadows or glow (only the ringing phone glows). Improve: radial light spill, rim light, grain and a consistent vignette as Remotion overlays.',
  'Living room is 213 s of 707 s (30 percent) with near-identical framings, and punch-ins are 1-frame jump cuts. Improve: more angles per set, match cuts, short eased pushes, props that change between visits.'])
json.dump(look, open('look.json', 'w'), indent=1)
