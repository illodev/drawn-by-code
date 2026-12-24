"""Finds the frames of a film where the picture jumps inside a shot: a drawing that flips, a figure that
appears whole, a head turned in one frame. The film is animated on twos, so a frame's change is compared
with the changes round it in the same shot, block by block (a small thing that pops changes few blocks a lot).

    python3 -I tools/pops.py out/draft.mp4 out/shots.json [--top 60]        (shots.json: [[id, start, end], …])
"""
import json, subprocess, sys
import numpy as np
film, shots = sys.argv[1], json.load(open(sys.argv[2])); top = int(sys.argv[sys.argv.index('--top') + 1]) if '--top' in sys.argv else 60
W, H, B, FPS = 320, 180, 20, 24
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', film, '-vf', f'scale={W}:{H}:flags=area,format=gray', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE).stdout
F = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.int16); n = len(F)
D = np.zeros((n, H // B, W // B), np.float32)
for i in range(1, n): D[i] = np.abs(F[i] - F[i - 1]).reshape(H // B, B, W // B, B).mean((1, 3))
out = []
for sid, a, b in shots:
    i0, i1 = int(round(a * FPS)) + 1, min(n, int(round(b * FPS)))   # the cut itself is no pop
    if i1 - i0 < 8: continue
    d = D[i0:i1]
    for j in range(len(d)):
        near = np.concatenate([d[max(0, j - 10):max(0, j - 1)], d[j + 2:j + 11]])
        if len(near) < 5: continue
        usual = np.percentile(near, 85, axis=0) + 2.0; r = d[j] / usual; hit = (r > 2.6) & (d[j] > 9)
        if hit.sum() >= 2:
            ys, xs = np.nonzero(hit); out.append((float((np.log(r[hit]) * d[j][hit]).sum()), sid, (i0 + j) / FPS, int(hit.sum()), int(xs.mean() * B * 5), int(ys.mean() * B * 5)))
out.sort(reverse=True); seen = []
for s, sid, t, k, x, y in out:
    if any(q[1] == sid and abs(q[2] - t) < 0.2 for q in seen): continue
    seen.append((s, sid, t, k, x, y))
    if len(seen) >= top: break
for s, sid, t, k, x, y in seen: print(f'{sid} {int(t // 60)}:{t % 60:05.2f}  force {s:6.0f}  blocks {k:3d}  about ({x}, {y})')
