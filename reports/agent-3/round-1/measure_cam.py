"""Estimate camera move (scale, translation) between consecutive frames of a shot.
usage: python3 measure_cam.py <frames_dir> <first_idx> <last_idx> [step]
Frames are 640x360 PNGs f-0001.png... at 60 fps. Prints cumulative zoom (x), pan (px of 640) per `step` frames.
"""
import sys, cv2, numpy as np, math
d, a, b = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
step = int(sys.argv[4]) if len(sys.argv) > 4 else 6
orb = cv2.ORB_create(1500)
bf = cv2.BFMatcher(cv2.NORM_HAMMING, crossCheck=True)
def load(i): return cv2.cvtColor(cv2.imread(f"{d}/f-{i:04d}.png"), cv2.COLOR_BGR2GRAY)
M = np.eye(3)
prev = load(a); kp0, ds0 = orb.detectAndCompute(prev, None)
rows = []
for i in range(a + 1, b + 1):
    cur = load(i); kp1, ds1 = orb.detectAndCompute(cur, None)
    T = np.eye(3)
    if ds0 is not None and ds1 is not None and len(kp0) > 8 and len(kp1) > 8:
        m = bf.match(ds0, ds1)
        if len(m) > 8:
            p0 = np.float32([kp0[x.queryIdx].pt for x in m]); p1 = np.float32([kp1[x.trainIdx].pt for x in m])
            A, inl = cv2.estimateAffinePartial2D(p0, p1, method=cv2.RANSAC, ransacReprojThreshold=2.0)
            if A is not None and inl.sum() >= 8: T[:2] = A
    M = T @ M
    kp0, ds0 = kp1, ds1
    if (i - a) % step == 0:
        s = math.sqrt(abs(np.linalg.det(M[:2, :2])))
        ang = math.degrees(math.atan2(M[1, 0], M[0, 0]))
        rows.append((i - a, round((i - a) / 60, 3), round(s, 4), round(M[0, 2], 1), round(M[1, 2], 1), round(ang, 2)))
print("frame_offset t_s scale tx_px ty_px angleDeg")
for r in rows: print(*r)
