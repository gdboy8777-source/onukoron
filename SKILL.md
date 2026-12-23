# SKILL: direct a narrated story film

You are the **director**. You get a narration (a `.wav` and the exact words in a `.txt`) and this repository. You return one finished
`.mp4`: pictures that show what the voice says *at that moment*. Everything is drawn by code; you write only a **script**, which is data.
Fictional stories only. Violence and sex stay off screen: show reactions, shadows and sound. English only (speech, text, code).

## 0. What you get

- Sound and text: `public/audio/<name>.wav` (16-bit PCM, mono) and `<name>.txt` (the spoken words, nothing else).
- A film engine: sets (rooms, house, street), people (cast + your own designs), props, camera helpers, sound effects, lip sync.
- Two finished films to copy from: `examples/README.md`. **Open `src/film/scripts/robot.ts` first.**
- Part names (sets, people, actions, feelings, props, sounds, shot helpers): `docs/skill/parts.md`. Open it when you choose.
- Machine: slow (about 0.15-0.25 s a frame on 4 cores). A 60-second film renders in 10-15 minutes. Run slow commands in the background.

## 1. Commands, in order

```bash
npm ci                                   # once. Needs Node 20+
python3 -m pip install --user --break-system-packages pocketsphinx numpy imageio-ffmpeg   # once: align + a modern ffmpeg
npm run align -- public/audio/<name>.wav # writes <name>.words.json: [{word,startS,endS}]  (add names to <name>.dict, see scripts/align.py)
npm run cues  -- public/audio/<name>.wav # writes <name>.cues.json: mouth shapes
# write src/film/scripts/<name>.ts and add it to src/film/scripts/index.ts (one line, this registers the film as "film-<name>")
npx tsx src/film/check-film.ts <name>    # sync + errors + director's warnings. Fix until it prints "OK". Add --table for the word table.
npm run sheet -- film-<name> work/a.jpg 0 <lastFrame> 24   # 24 frames in one picture: LOOK at it (image viewer)
npm run still -- film-<name> <frame> work/a.png            # one full frame, to look at faces
npm run video -- film-<name> out/<name>.mp4 0.5            # clip with sound; scale 1 = 1920x1080 (the final), 0.5 = test
npm run check && npm test                # all demos still render, all tests pass
```

`align` can be wrong about a word: print `<name>.words.json` as `word@second` and compare with what you hear in the text (a long word that
lasts 0.05 s is wrong). Write numbers as words ("two", "thirty five"). If `align` is missing, write `words.json` by hand with the same shape.
No ffmpeg on the machine? The pip package `imageio-ffmpeg` has one: `python3 -c "import imageio_ffmpeg as f;print(f.get_ffmpeg_exe())"`.
The engine's own ffmpeg has no `fps` or `tile` filter, so use this one for sheets and for joining clips.

## 2. Read the story (before any code)

Print the words as `word@second`. For each sentence write one line: **who** is there, **where**, **what happens**, **what each person feels**.
Mark three things: the *set-up* (we learn the situation), the *wait* (nothing happens, a face reacts), the *picture* (the joke, the shock, the tear).
Pictures are made for the picture; the rest is built to lead there. A drama has the same shape with a held shot at the end instead of a laugh.

## 3. Scenes and shots

- **Scene** = one place and one light (`set` + `mood`). A new place or a new time is a new scene. Start it at a word: `start: W("Ten")`.
  The scene lasts until the next one starts. Typical: one scene for every 2-6 sentences; 8-14 scenes in a minute.
- **Shot** = one camera picture, lasting until the next `at:` word. Use `{ at: W("pointed"), ...closeUp("rosa") }`. Typical: a shot every
  2-4 seconds. Something new must be seen every 2-4 seconds: a cut, a reaction, a camera move or an action.
- A picture arrives with its word, or up to 6 frames earlier, never more than 3 frames later (`plus` -6 .. +3). `check-film` tests this.
- **Hold** the picture that carries the feeling or the joke: 40-60 frames (0.7-1 s), longer for a sad or scary one. Do not cut away at the laugh.
- **Cut** when the subject changes: a new person speaks, a new thing is named, the place changes. Cut early, then hold.
- Rhythm: wide (where are we) -> two-shot or over-the-shoulder (who with whom) -> close-up (what they feel). Never two close-ups of the
  same person in a row without a change of size (zoom differs by 25 % or more) or of side. A shot is at least 12 frames, and at most about
  6 seconds unless it moves (`pushIn`). A close-up must not cut another person's face in half.
- Open on a wide shot that shows the place. End on a held picture: a face, or the object of the last sentence.
- Use `pushIn(shot, 1.08)` for slow tension, `shaky(shot, 4)` for a bump, `floorLevel` for feet and things that roll.

## 4. People, feelings, posture: choose per sentence

1. **Who is in the picture?** Only the people the sentence is about. The narrator is *not* on screen and does not move lips. A person who is
   quoted ("..., he said") gets `quotes: [{ who, from: W("Ma'am,"), to: W("unarmed.") }]`: the lips follow the voice for those words.
2. **Place them.** Indoors `scale: 0.8` (`0.9` for a tall adult, `0.55` for far away), on a porch or street `0.62`. Floor line is `y = 960`.
   Different `x` (never two people within 250 px unless they touch) and, for depth, different `y` and `scale`.
   Two people who talk face each other: `facing: "right"` / `"left"`, quarter view. Do not line everyone up in a row.
3. **Feeling** (`expressions`): the face changes *on the word that carries it*, not at the sentence start. Quiet = `intensity` 0.3-0.5,
   peak = 0.8-1. Listeners react a little (`listen` is on by default); a person who must stay blank gets `listen: false`.
   Funny = serious faces (`neutral`, `anger` 0.5) around the silly thing. Fear = `worry` then `fear`. Love = `smile` 0.5 -> 0.8.
4. **Body** (`actions`, `rest`): a person never just stands if the sentence says what they do: `sit`, `lie`, `point`, `phone`, `reach`,
   `hold`, `laugh`, `shrug`. `rest` sets the posture between actions (`sad`, `tense`, `shy`, `proud`, `tired`).
   Back to `stand` after an action. Sitting needs `seat` (height of the seat in px, see parts).
5. **Eyes and head**: `gaze: { x, y }` (-1..1; `y` 0.5 = down) and `turn`. A person looks at what the sentence names.
6. **Things**: `held: [{ prop: "slipperUp" }]` for a hand; `props` for things on the set; `props[].keys` to move them with words.
7. **Sound**: one effect for each physical event (`bump`, `door-open`, `phone`) at its word, plus a room tone loop under each scene
   (`night`, `room`). Volumes 0.1-0.5. Never music.

## 5. Writing the script

Copy `src/film/scripts/robot.ts` to `src/film/scripts/<name>.ts` and *replace* its content (do not keep its scenes). Skeleton:

```ts
const W = (word: string, plus = 0, nth = 1): WordRef => ({ word, plus, nth });   // start of a word
const E = (word: string, plus = 0, nth = 1): WordRef => ({ word, plus, nth, end: true }); // end of a word
export const myScript: NarratedScript = {
  title: "...", narration: { audio: "audio/<name>.wav", words: words as WordTime[], cues: cueData as RhubarbCue[] },
  end: E("last-word", 60), designs: [/* own people */],
  scenes: [{ id: "x", set: "livingRoom", mood: "day", start: W("It"), shots: [...], characters: [...], props: [...], quotes: [...] }],
  sounds: [{ sound: "sfx/bump.wav", start: W("bumped"), volume: 0.5 }],
};
```

- **Words** (the most common mistake): `W("it")`, `W("It")` and `W("it.")` are the *same* word. Count how often it is spoken and give `nth`:
  `W("And", 0, 3)`. The error message names the word and how many times it exists. Never type frame numbers, except `0` and small offsets.
  Contractions count as one word with the apostrophe: `W("Ma'am,")`. Word times inside one scene must go forward (a later shot, a later word).
- A scene's `start` is a film word; everything *inside* the scene (`shots.at`, `actions.frame`, `keys.frame`) may also be a word (the compiler
  makes it scene-relative) or `0` for the start of the scene.
- The first scene needs no `start` (it is 0). `end` is where the film stops; the sound is cut there, so give it a moment after the last
  spoken word you need (`E("whispered,", 50)`). `sounds` belong to the top level of the script, not to a scene.
- Field syntax, all with words as times (a full list with types is `src/film/types.ts`, `NarratedScene`):
  `state: { doorOpen: [{ frame: 0, value: 0 }, { frame: W("opened", -4), value: 1 }] }` (or a plain number),
  `held: [{ prop: "slipperUp", from: W("grabbed"), to: W("up", 0, 2) }]`, `gaze: { x: -0.7, y: 0 }` or a list of `{ frame, x, y }`,
  `turn: -1.2` (-4..4, 0 front, +-2 profile) or a list, `props: [{ prop, x, y, scale, front?, keys: [{ frame, x }] }]`.
- **Props are drawn behind people** unless you give `front: true`. A robot at somebody's feet needs `front: true` and `y` 985-990,
  or it hides behind the legs. A robot on the floor: `y` 978 (living room, hallway), scale `0.8 / 0.62` next to people of scale 0.8.
- An unused import or variable stops `npm run check` (strict TypeScript): remove it.
- A person that must not appear in the last picture: `hideFrom`. A person who arrives: `showFrom`.
- Pose at frame 0 is taken at once; for a person who is sitting or lying give the action at frame `0`.
- Typical sizes: a close-up is `zoom` 2.0-2.5; a two-shot 1.35-1.6; a wide 1.0-1.15. `look: 0.25` leaves room to look into.

## 6. Check, then look with a viewer's eyes

Run `npx tsx src/film/check-film.ts <name>`. It stops on errors (unknown word, set, prop or person, a shot under 12 frames) and prints
**director's warnings** in plain words: a head cut by the frame, two people overlapping, a shot longer than 6 s without change, nothing new
to see for 4 s, a cut that is more than 6 frames away from its word. Fix every warning, or write why you keep it in your report.

Then render a sheet (`npm run sheet`), open it, and answer by eye (a passed test is not a good picture):

**Final checklist by eye**
- [ ] Every picture shows what is said right then (open the table; spot-check 5 words against the sheet).
- [ ] The first picture says where we are; the last is held and means something.
- [ ] No head or face is cut by the edge (except an over-the-shoulder foreground person). No two bodies are merged.
- [ ] A person holding a thing really holds it (the thing is in the hand, not behind the legs or floating).
- [ ] Nobody stands in a row; no empty wall takes half the picture; close-ups have room to look into.
- [ ] Two close-ups in a row are not alike. A close-up is not held longer than 4 s without a change of face or camera.
- [ ] Faces change on the key words; at least one reaction shot of a listener in each scene with two people.
- [ ] The funny / sad picture is held at least 0.7 s. The sound effect hits at the same frame as the thing.
- [ ] It is not too dark: you can see the faces at night (`mood: "night"` is dark by design: use lamps/`state`).
- [ ] People stand on the floor (feet on the line, shadows under them) and do not slide when they stop walking.
- [ ] `npm run check` and `npm test` pass; the other films still render.
Look at 3 full-size stills (`npm run still`) at the most important words. Fix, re-render, and look again.

## 7. Missing prop, person, sound or place

See the end of `docs/skill/parts.md`. Short: a person = data in `designs`; a prop = one function in `src/film/props.tsx` + two name lists;
a sound = a function in `src/film/sounds.mjs`; a place = use the nearest set with `props` and tell the maintainers.
Prefer to change the *script* (another camera, another prop) before you change the engine. Do not edit other people's folders: see `OWNERS`.

## 8. Render and deliver

1. `npm run video -- film-<name> out/<name>.mp4 1` (final, 1920x1080) or scale 0.67 for a draft. Slow: use the background and poll.
2. Open frames from the mp4 (`$FF -ss 10 -i out/<name>.mp4 -frames:v 1 f.png`) to be sure that sound, pictures and size are right.
3. Report: what is on screen scene by scene, your warnings and what you left, the render time.

## 9. Do not

- Do not type frame numbers for story moments. Do not reuse the same `id` of a cast person with other clothes.
- Do not use real posts, real logos, real people; no downloaded music or footage.
- Do not use `Math.random()`, `Date` or CSS animation in any part (renders break). Use `seeded()`/`tween()` from `src/shared`.
- Do not claim a film is good because a test passed. Say what you looked at.
