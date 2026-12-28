#!/usr/bin/env python3
"""Blinks: a zone of the picture that changes and comes back within half a second while all round it keeps still (a shade that comes on and goes off, a line that is there for four drawings).
    python3 tools/blinks.py film.mp4 [first frame of the file in the film]
Works on the film as rendered at its final size (some shades blink at one size only), in shots that hold still. Look at each: an ear, a swinging lead or something that passes is no fault. tools/pops.py finds what lasts one drawing; this, what lasts 3 to 12 frames. Each line: frames, how much, where (of 1920 x 1080)."""
import subprocess, sys
import numpy as np
f, first = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 0
W, H = 384, 216
STILL = float(sys.argv[3]) if len(sys.argv) > 3 else 0.955   # how much of the picture has to be the same before and after
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-vf', f'scale={W}:{H}:flags=area', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
a = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3).astype(np.int16)
hits = []
for w in (4, 6, 8, 10, 12):
    for t in range(0, len(a) - w):
        p, q = a[t], a[t + w]
        same = np.abs(p - q).max(-1) < 14
        if same.mean() < STILL: continue                      # the camera or everything moves
        m = np.minimum(np.abs(a[t + w // 2] - p), np.abs(a[t + w // 2] - q)).max(-1) > 34
        m &= same
        if m.sum() < 30 or m.mean() > 0.05: continue         # nothing, or the light of the whole picture
        n = m.reshape(H // 8, 8, W // 8, 8).sum((1, 3)); z = np.pad(n, 1); z = sum(np.roll(z, (y, x), (0, 1)) for y in (-1, 0, 1) for x in (-1, 0, 1))[1:-1, 1:-1]; j, i = np.unravel_index(np.argmax(z), z.shape)   # counted in tiles of 8, each with the eight round it
        if z[j, i] < 30: continue
        x0, y0, x1, y1 = max(0, i - 1) * 8, max(0, j - 1) * 8, (i + 2) * 8, (j + 2) * 8; v, u = np.nonzero(m[y0:y1, x0:x1]); hits.append((first + t, first + t + w, int(z[j, i]), int(x0 + u.min()) * 5, int(y0 + v.min()) * 5, int(np.ptp(u) + 1) * 5, int(np.ptp(v) + 1) * 5))
hits.sort(); out = []
for h in hits:
    for o in out:
        if h[0] <= o[1] and h[3] < o[3] + o[5] and o[3] < h[3] + h[5] and h[4] < o[4] + o[6] and o[4] < h[4] + h[6]:
            o[1] = max(o[1], h[1])
            if h[2] > o[2]: o[2:7] = h[2:7]
            break
    else: out.append(list(h))
for o in out: print(f'{o[0]}-{o[1]}  {o[0] / 24:.2f} s  size {o[2]}  at {o[3]},{o[4]}  {o[5]}x{o[6]}')
