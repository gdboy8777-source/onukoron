# Drawn puppets: how we make pictures since round 7

Until round 6 people and places were built from numbers. After three rounds they still did not look like the picture the
user chose. The manager's test at the end of round 6 did: **draw first, then trace, then move by code**.
Look at `reports/manager/round-6/clips/puppet-porch.mp4` before anything else. That is the new standard.

## The method

1. **Drawing** (`docs/style/parts/`): one person on a plain green ground, arms and legs apart, flat colours, dark lines.
   Also heads, large, and empty places. All are our own pictures in the chosen look.
2. **Trace** (`python3 scripts/trace.py <file>.trace.json`; `pip install vtracer pillow numpy scipy resvg-py` in a venv): the
   drawing becomes curves in layers. The `.trace.json` file says where to cut, what to paint over, and which colours exist. Colours
   can be exchanged there: another jacket, hair or skin without a new drawing. Places become one large sharp picture.
3. **Bones** (`src/puppet/rig/`): every point follows two neighbouring bones, so elbows and knees bend without seams.
4. **Face** (`src/puppet/face/`): eyes, brows and mouth are not in the traced head. Code draws them, so they can move.
5. **Light**: `Tint` colours a person from cool to warm, as the place is lit.

To read coordinates from a drawing: put a grid with numbers over it with pillow, enlarge a part, and look at it.

## Who gives what to whom

Shared types are in `src/puppet/types.ts` (manager). Keep these names, so that five people can build at once. If the part of
another agent is not there yet, use what is in `main`, or a small stand-in of your own in a demo.

| Agent | Gives | Form |
|---|---|---|
| 1 | acting | `src/puppet/rig/acting.ts`: `poseAt(keys: { frame, move, ... }[], frame): Omit<Pose, "face">` |
| 2 | feelings and lips | `src/puppet/face/feeling.ts`: `faceAt({ feelings, cues, cuesStart, look }, frame): FaceState` |
| 3 | places | `src/puppet/places/Place.tsx`: `<Place name view frame state>people</Place>`, and `PLACES[name]` with size, ground line, person scale, `Tint` |
| 4 | films | `src/film/`: a script (data) becomes a film with the parts above |
| 5 | people | `src/puppet/people/index.ts`: `PUPPETS[name][view]`, view = `quarter`, later `side`, `front`, `back` |

The type `Pose` or `Person` may need more fields. Add them in your own folder as an extra type (`Pose & { ... }`), and ask for
them under "Requests to manager".

## Rules
- The old folders `src/character/`, `src/face/`, `src/hair/`, `src/hands/`, `src/scene/sets/` are **frozen**: use good code from them (gait,
  lip sync, acting data), but do not improve them. They stay until the films no longer need them.
- Never draw a face or a body from ovals again. If something is missing, trace a drawing.
- Drawings listed in a task but not in `docs/style/parts/`: go on with the others and say so in the report. If your session can
  generate images, you may make one yourself: use `nora-body-quarter.jpg` or `porch-empty.jpg` as the style reference, and save it in
  your report folder. Never use pictures from the reference video or from the internet.
- Under 1 MB per traced person, and under 0.25 s per frame.
- `puppet-porch` and `puppet-walk` (`src/check/puppet.tsx`) are the manager's; they must stay as good as they are now, or get better.

## Known faults of the test (round 6)
Knees bend a little too much while walking; a thin line shows between neck and collar; stitch lines on the jacket break in places;
the far shoulder has a small notch when the arm is raised; the crossed near arm crumples at the elbow; the background shows
flat colour patches in close-ups. Only one person, one side, one place.
