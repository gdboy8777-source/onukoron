"""Timing of caption fades and cross-dissolves on native-fps 640x360 frames (work/shots/<name>/f-NNNN.png, 60 fps).
usage: python3 measure_timing.py   (run from repo root after work/shot.sh made the shots)"""
import cv2, numpy as np, glob
def load(n, i): return cv2.imread(f"work/shots/{n}/f-{i:04d}.png")
def caption(n, a, b, name):
    # fraction of near-white pixels in the lower-left caption box (x 2-30 %, y 83-95 %) and its mean alpha-like level
    vals = []
    for i in range(a, b + 1):
        im = load(n, i); r = im[int(.83 * 360):int(.95 * 360), int(.02 * 640):int(.30 * 640)]
        vals.append(float(((r.min(axis=2)) > 235).mean()))
    mx = max(vals); on = [i for i, x in zip(range(a, b + 1), vals) if x > .5 * mx]
    print(f"{name}: caption pixels peak {mx:.3f}; >50% of peak from frame {on[0]} to {on[-1]} (start offset {(on[0]-1)/60:.2f}s, end {(on[-1]-1)/60:.2f}s, visible {(on[-1]-on[0]+1)/60:.2f}s)")
    return vals
def dissolve(n, ref, a, b, name):
    r = load(n, ref).astype(np.float32); d = [float(np.abs(load(n, i).astype(np.float32) - r).mean()) for i in range(a, b + 1)]
    d0 = d[0]; done = next((i for i, x in zip(range(a, b + 1), d) if x < .1 * d0), None)
    print(f"{name}: diff to clean frame {ref}: start {d0:.1f}, falls below 10% at frame {done} -> dissolve ~{(done - a + 1) / 60 if done else float('nan'):.2f}s ({(done - a + 1) if done else '?'} frames)")
    print('   diff every 4 frames:', [round(x, 1) for x in d[::4]][:12])
caption('sleepover', 1, 216, 'The sleepover (109.4 s clip)')
caption('acc', 1, 180, 'Accidents (276.0 s clip)')
dissolve('night1', 40, 1, 36, 'night dissolve 256 s')
dissolve('snow', 40, 1, 36, 'snow dissolve 593 s')
dissolve('mem2', 40, 1, 36, 'memory dissolve 641.4 s')
