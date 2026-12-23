# Measures the song the film is cut to (private/song.mp3, never committed): tempo, beat phase
# over time, and the level of four bands per bar. Needs numpy and ffmpeg only.
#   python3 sandbox/2026-12-22-twelve-triangles/tools/measure-song.py
import subprocess, sys, os
import numpy as np
here = os.path.dirname(os.path.abspath(__file__))
f = sys.argv[1] if len(sys.argv) > 1 else os.path.join(here, '..', 'private', 'song.mp3')
SR = 22050
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
H, N = 256, 1024
w = np.hanning(N)
n = (len(x) - N) // H
S = np.abs(np.fft.rfft(np.lib.stride_tricks.sliding_window_view(x, N)[::H][:n] * w, axis=1)).astype(np.float32)
fr = np.fft.rfftfreq(N, 1 / SR); fps = SR / H; T0 = N / 2 / SR
band = lambda a, b: S[:, (fr >= a) & (fr < b)]
flux = lambda M: np.maximum(0, np.diff(np.log1p(20 * M), axis=0, prepend=np.log1p(20 * M[:1]))).sum(1)
on = flux(band(30, 160)) * 1.5 + flux(band(1500, 9000)) * 0.3
on -= np.convolve(on, np.ones(87) / 87, 'same'); on = np.maximum(on, 0)
t = np.arange(n) / fps + T0
def comb(a, b, bpms, step=0.004):
    m = (t >= a) & (t < b); tt, oo = t[m], on[m]; best = (0, 0, 0)
    for bpm in bpms:
        P = 60 / bpm; ph = (tt % P); k = max(8, int(P / 0.012)); h = np.bincount((ph / P * k).astype(int) % k, oo, k)
        h = h + 0.5 * (np.roll(h, 1) + np.roll(h, -1)); i = h.argmax()
        if h[i] > best[0]: best = (h[i], bpm, (i + 0.5) / k * P)
    return best
D = len(x) / SR
g = comb(105, D - 30, np.arange(125, 145, 0.02)); print(f'length {D:.2f} s · tempo {g[1]:.2f} BPM · phase {g[2]:.3f}')
print('tempo and phase in windows of 24 s:')
for a in range(0, int(D) - 24, 24):
    b = comb(a, a + 24, np.arange(g[1] - 3, g[1] + 3, 0.05)); print(f'  {a:4d} s  {b[1]:.2f} BPM  offset against the global grid {(((b[2] - g[2]) + 30 / g[1]) % (60 / g[1]) - 30 / g[1]) * 1000:+.0f} ms')
BAR = 240 / g[1]; print(f'bar {BAR:.4f} s'); rows = []
for i in range(int(D / BAR)):
    m = (t >= i * BAR) & (t < (i + 1) * BAR); db = lambda M: 20 * np.log10(np.sqrt((M[m] ** 2).sum(1).mean()) + 1e-6)
    rows.append([db(band(30, 150)), db(band(150, 700)), db(band(700, 3000)), db(band(4000, 10000))])
R = np.array(rows); R -= R.max(0)
print('bar   time   bass  lowmid  mid  high')
for i, r in enumerate(R): print(f'{i:3d} {i * BAR:6.1f}  ' + '  '.join(f'{v:5.0f}' for v in r) + '  ' + '#' * int(max(0, 30 + r[[0, 2, 3]].mean())))
