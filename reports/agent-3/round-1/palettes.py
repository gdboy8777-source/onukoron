"""Palette per scene (from the middle frame of each scene) + a few timing measurements on native-fps frames.
usage: python3 palettes.py <all128.rgb> <scenes.json> <out.json>"""
import sys, json, colorsys, numpy as np
from PIL import Image
W, H = 128, 72
raw = np.memmap(sys.argv[1], dtype=np.uint8, mode='r'); N = raw.size // (W * H * 3)
v = raw[:N * W * H * 3].reshape(N, H, W, 3)
sc = json.load(open(sys.argv[2]))['scenes']
def frame_stats(f):
    img = Image.fromarray(np.ascontiguousarray(v[min(f, N - 1)]))
    q = img.quantize(colors=6, method=Image.Quantize.MEDIANCUT)
    pal = q.getpalette()[:18]; cnt = np.bincount(np.array(q).ravel(), minlength=6)
    order = np.argsort(-cnt); tot = cnt.sum()
    cols = [dict(hex='#%02x%02x%02x' % tuple(pal[3 * i:3 * i + 3]), share=round(float(cnt[i] / tot), 3)) for i in order if cnt[i] > 0]
    a = v[min(f, N - 1)].astype(np.float32) / 255
    luma = float((a[..., 0] * .2126 + a[..., 1] * .7152 + a[..., 2] * .0722).mean())
    mx = a.max(2); mn = a.min(2); sat = float(np.where(mx > 0, (mx - mn) / np.maximum(mx, 1e-6), 0).mean())
    mean = a.reshape(-1, 3).mean(0)
    return dict(palette=cols, meanHex='#%02x%02x%02x' % tuple(int(x * 255) for x in mean), meanLuma=round(luma, 3), meanSaturation=round(sat, 3))
out = []
for s in sc:
    mid = int((s['startFrame'] + s['endFrame']) / 2)
    out.append(dict(sceneId=s['id'], set=s['set'], midFrame=mid, midS=round(mid / 60, 2), **frame_stats(mid)))
json.dump(out, open(sys.argv[3], 'w'), indent=1)
# summary per set: average luma / saturation, to compare day vs night vs memory
by = {}
for o in out: by.setdefault(o['set'], []).append(o)
print('set  n  luma  sat  mean')
for k, L in sorted(by.items()):
    print(k, len(L), round(np.mean([x['meanLuma'] for x in L]), 3), round(np.mean([x['meanSaturation'] for x in L]), 3), L[0]['meanHex'], [c['hex'] for c in L[0]['palette'][:4]])
