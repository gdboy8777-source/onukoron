# Progress: agent 2, round 6

State: IN PROGRESS

The next session knows only what is written here. Update this file before every save.

## Next step
Run `npm test` and `npm run check`; fix tests that assert the old skull; then look at face-spin sheet of 16 frames; then clips/reel/REPORT and submit (after Nora items 1-3).

## Steps
- [x] 0. Read code, baseline saved: reports/agent-2/round-6/before-heads-{0,20,40}.jpg
- [x] (first version, saved) 1. Nora skull + ears (hand-drawn closed curves per view: front, quarter, side, back, same point count, interpolated)
- [~] (first version) 2. Nora face (bigger eyes, thick upper lid, iris highlight, tapered brows, short nose line, lips as shapes)
- [~] (first version) 3. Hard-edged two-tone shadows (hair, nose, jaw); no wrinkles on young faces
- [ ] SUBMIT 1 (after 1-3): clips, showreel, REPORT.md, scripts/submit.sh
- [ ] 4. Sam, Rosa, Jess, Tyler, Leo, crowd (makePerson)
- [ ] 5. Feelings on new face (15)
- [ ] SUBMIT 2

## Where things are
- src/face/geometry.ts: new BASE table traced on the sheet (Nora cheek 108, jaw 85, side depths) + `bulge` (quarter cheat, fades above the brow, 0 at front/side/back).
- src/face/look.ts: feature places from the sheet (eyes +-58 at y 8, nose tip y 65, mouth y 117), bigger eyes, thinner brows.
- src/face/Head.tsx: new Ear (front 105..137, side -93..-38), flat skin + hard crescent shade + hair-shadow band.
- src/face/eye.tsx: thick tapered upper lid, two-tone iris with highlights, hard lid shadow.
- src/face/Face.tsx: tapered brows, hard nose plane, no soft shade ellipses, no forehead lines on young faces.

## Problems and errors
(none yet)

## Decisions
- Kept the solid (sections with zf/zb) for turning so hair of Agent 5 still fits (it calls surface/silhouettePoints/skullOf); retraced its tables by hand on the sheet instead of drawing 4 separate closed curves. Added `bulge` so the quarter view matches the drawn quarter (far edge 157, nose tip 150).
- Yaw stays linear (turn x 45 deg) because src/hair uses Math.PI/4 itself.
- Repo cloned to /tmp/onukoron (the tool sandbox root /app is a different project; images are copied to /app/zz only to view them).
