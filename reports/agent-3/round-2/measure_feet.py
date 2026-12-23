"""Floor-point check. Renders scene-feet (magenta crosses on floor points, a moving camera) and compares
where the crosses really are on screen with where the camera maths says the floor points are.
Run from the repo root: python3 reports/agent-3/round-2/measure_feet.py [--save]"""
import json, subprocess, sys
import numpy as np
from PIL import Image

frames = [0, 20, 40, 59, 60, 80, 100, 119]
pred = json.loads(subprocess.run(["npx", "tsx", "reports/agent-3/round-2/feet-predict.ts", *map(str, frames)], capture_output=True, text=True, check=True).stdout.strip().splitlines()[-1])
rows, worst = [], 0.0
for f in frames:
    path = f"work/feet-{f}.png"
    subprocess.run(["npm", "run", "still", "--", "scene-feet", str(f), path], check=True, capture_output=True)
    im = np.asarray(Image.open(path).convert("RGB")).astype(int)
    mag = (im[..., 0] > 200) & (im[..., 1] < 90) & (im[..., 2] > 200)
    for i, p in enumerate(pred[str(f)]["points"]):
        x0, x1, y0, y1 = int(p["x"]) - 40, int(p["x"]) + 40, int(p["y"]) - 40, int(p["y"]) + 40
        if x1 < 0 or y1 < 0 or x0 >= 1920 or y0 >= 1080:
            continue  # marker is off screen in this frame
        win = mag[max(0, y0):min(1080, y1), max(0, x0):min(1920, x1)]
        ys, xs = np.nonzero(win)
        if len(xs) < 20 or x0 < 0 or y0 < 0 or x1 > 1920 or y1 > 1080:
            continue  # cut by the screen edge: skip
        ox, oy = xs.mean() + max(0, x0), ys.mean() + max(0, y0)
        err = float(np.hypot(ox - p["x"], oy - p["y"]))
        worst = max(worst, err)
        rows.append({"frame": f, "point": i, "zoom": round(pred[str(f)]["view"]["zoom"], 3), "predicted": [round(p["x"], 1), round(p["y"], 1)], "observed": [round(float(ox), 1), round(float(oy), 1)], "error_px": round(err, 2)})
print(json.dumps(rows, indent=0))
print("measurements:", len(rows), " worst error px:", round(worst, 2))
if "--save" in sys.argv:
    json.dump({"rows": rows, "worst_error_px": round(worst, 2)}, open("reports/agent-3/round-2/feet-measurements.json", "w"), indent=1)
