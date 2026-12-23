"""Measures mean brightness (luma) and mean saturation of the four moods on rendered frames.
Run from the repo root:  python3 reports/agent-3/round-2/measure_moods.py
Frames 20, 110, 200, 290 of scene-moods are day, dusk, night, memory (local frame 20 of each 90-frame block)."""
import json, subprocess, sys
import numpy as np
from PIL import Image

def still(comp, frame, out):
    subprocess.run(["npm", "run", "still", "--", comp, str(frame), out], check=True, capture_output=True)

def stats(path):
    im = np.asarray(Image.open(path).convert("RGB")).astype(float) / 255
    luma = (0.2126 * im[..., 0] + 0.7152 * im[..., 1] + 0.0722 * im[..., 2]).mean()
    mx, mn = im.max(-1), im.min(-1)
    sat = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-9), 0).mean()
    return float(luma), float(sat)

res = {}
for name, frame in [("day", 20), ("dusk", 110), ("night", 200), ("memory", 290)]:
    p = f"work/m-{name}.png"
    still("scene-moods", frame, p)
    res[name] = stats(p)
d_l, d_s = res["day"]
out = {k: {"luma": round(l, 3), "saturation": round(s, 3), "luma_vs_day_pct": round((l / d_l - 1) * 100, 1), "saturation_vs_day_pct": round((s / d_s - 1) * 100, 1)} for k, (l, s) in res.items()}
print(json.dumps(out, indent=1))
if "--save" in sys.argv:
    json.dump(out, open("reports/agent-3/round-2/mood-measurements.json", "w"), indent=1)
