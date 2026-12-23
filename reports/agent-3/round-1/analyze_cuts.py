"""Per-frame analysis of the whole video from work/all128.rgb (128x72 RGB, 60 fps, raw).
Makes cuts.json: every cut with time, frame, transition kind, whether the set stays the same (punch-in / reframe).
usage: python3 analyze_cuts.py <all128.rgb> <cuts_times.json> <out.json>
"""
import sys, json, numpy as np
W, H = 128, 72
raw = np.memmap(sys.argv[1], dtype=np.uint8, mode='r')
N = raw.size // (W * H * 3)
v = raw[:N * W * H * 3].reshape(N, H, W, 3)
cuts = json.load(open(sys.argv[2]))
diff = np.zeros(N, np.float32)
def g(a, b):
    x = v[a:b].astype(np.float32)
    return x[..., 0] * 0.299 + x[..., 1] * 0.587 + x[..., 2] * 0.114
for i in range(1, N, 500):
    j = min(N, i + 500)
    diff[i:j] = np.abs(g(i, j) - g(i - 1, j - 1)).mean(axis=(1, 2))
def hist(i0, i1):
    f = v[i0:i1].reshape(-1, 3) // 64
    idx = f[:, 0] * 16 + f[:, 1] * 4 + f[:, 2]
    h = np.bincount(idx, minlength=64).astype(np.float32)
    return h / h.sum()
out = []
for t in cuts:
    f = int(round(t * 60))
    lo, hi = max(1, f - 3), min(N - 1, f + 4)
    k = lo + int(np.argmax(diff[lo:hi]))
    peak = float(diff[k])
    # width of the change: frames around k with diff above 1.2 (a hard cut has width 1; a dissolve many)
    w = 1; a = k - 1
    while a > 0 and diff[a] > 1.2 and w < 90: w += 1; a -= 1
    b = k + 1
    while b < N and diff[b] > 1.2 and w < 90: w += 1; b += 1
    pre = hist(max(0, k - 8), max(1, k - 3)); post = hist(min(N - 1, k + 3), min(N, k + 8))
    same = float(np.minimum(pre, post).sum())
    out.append(dict(timeS=round(k / 60, 3), frame=k, peakDiff=round(peak, 2), widthFrames=w, setSimilarity=round(same, 3)))
json.dump(dict(fps=60, frames=int(N), cuts=out), open(sys.argv[3], 'w'))
w = np.array([c['widthFrames'] for c in out]); s = np.array([c['setSimilarity'] for c in out]); p = np.array([c['peakDiff'] for c in out])
print('frames', N, 'cuts', len(out))
print('width quantiles', np.percentile(w, [10, 50, 75, 90, 95, 100]))
print('peak quantiles', np.percentile(p, [5, 25, 50, 75, 95]))
print('similarity quantiles', np.percentile(s, [10, 25, 50, 75, 90]))
print('hard (w<=2):', int((w <= 2).sum()), ' soft (w>=6):', int((w >= 6).sum()))
