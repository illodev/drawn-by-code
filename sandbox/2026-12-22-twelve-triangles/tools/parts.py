# Where the song's parts come back: every bar's harmony against every other's. A chorus has its
# own chords, so the stretches like the first one are the other choruses. Prints, no files.
import subprocess, os, json
import numpy as np
here = os.path.dirname(os.path.abspath(__file__)); X = os.path.join(here, '..')
b = json.load(open(os.path.join(X, 'private', 'beats.json'))); B = np.array(b['beats']); k0 = b['k0']
SR, H, N = 22050, 512, 8192
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(X, 'private', 'song.mp3'), '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).reshape(-1, 2)
def spec(y): n = (len(y) - N) // H; return np.abs(np.fft.rfft(np.lib.stride_tricks.sliding_window_view(y, N)[::H][:n] * np.hanning(N), axis=1)).astype(np.float32)
M, D = spec(x.mean(1)), spec((x[:, 0] - x[:, 1]) / 2); fr = np.fft.rfftfreq(N, 1 / SR); t = np.arange(len(M)) * H / SR + N / 2 / SR
pc = np.round(12 * np.log2(np.maximum(fr, 1) / 440)).astype(int) % 12
names = ['A', 'A#', 'B', 'C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#']
def chroma(lo, hi, a, c): m = (t >= a) & (t < c); ok = (fr >= lo) & (fr < hi); v = np.array([(M[m][:, ok & (pc == p)] ** 2).sum() for p in range(12)]); return v / v.sum()
bars = [B[k0 + 4 * i] if k0 + 4 * i < len(B) else None for i in range(125)]; bars = [v for v in bars if v is not None]
half = lambda i, h: (B[k0 + 4 * i + 2 * h], B[k0 + 4 * i + 2 * h + 2]) if k0 + 4 * i + 2 * h + 2 < len(B) else (bars[-1], bars[-1] + .9)
root = lambda i: '/'.join(names[int(chroma(55, 200, *half(i, h)).argmax())] for h in (0, 1))
R = [root(i) for i in range(len(bars) - 1)]
C = np.array([np.concatenate([chroma(55, 200, *half(i, h)) for h in (0, 1)]) for i in range(len(R))]); C /= np.linalg.norm(C, axis=1, keepdims=True)
air = [10 * np.log10(((D[(t >= bars[i]) & (t < bars[i + 1])][:, (fr > 300) & (fr < 4000)] ** 2).sum() + 1e-9) / (M[(t >= bars[i]) & (t < bars[i + 1])][:, (fr > 300) & (fr < 4000)] ** 2).sum()) for i in range(len(R))]
for i in range(0, len(R), 4): print(f'{i:4d} {bars[i]:7.2f}  ' + '  '.join(f'{r:6s}' for r in R[i:i + 4]) + '   wide ' + ' '.join(f'{a:4.0f}' for a in air[i:i + 4]))
for a, L in [(25, 8), (24, 8), (21, 8)]:
    s = [np.mean([C[a + k] @ C[i + k] for k in range(L)]) for i in range(len(R) - L)]
    print('like bars', a, a + L, sorted([(round(float(v), 2), i) for i, v in enumerate(s) if v == max(s[max(0, i - 3):i + 4])], reverse=True)[:9])
