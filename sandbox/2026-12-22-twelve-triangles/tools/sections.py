# Finds where the song changes: every bar (from the tracked beats) as a timbre + harmony vector,
# compared with the others. Prints the novelty peaks and how alike the stretches are, and
# writes song.js (times only, nothing of the song itself).
import subprocess, os, json
import numpy as np
here = os.path.dirname(os.path.abspath(__file__)); X = os.path.join(here, '..')
b = json.load(open(os.path.join(X, 'private', 'beats.json'))); B = np.array(b['beats']); k0 = b['k0']
SR, H, N = 22050, 512, 4096
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', os.path.join(X, 'private', 'song.mp3'), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
n = (len(x) - N) // H; S = np.abs(np.fft.rfft(np.lib.stride_tricks.sliding_window_view(x, N)[::H][:n] * np.hanning(N), axis=1)).astype(np.float32)
fr = np.fft.rfftfreq(N, 1 / SR); t = np.arange(n) * H / SR + N / 2 / SR
edges = np.geomspace(40, 10000, 25); T = np.stack([np.log(1e-3 + (S[:, (fr >= a) & (fr < c)] ** 2).mean(1)) for a, c in zip(edges[:-1], edges[1:])], 1)
pc = np.round(12 * np.log2(np.maximum(fr, 1) / 440)).astype(int) % 12; ok = (fr > 80) & (fr < 2000)
Cc = np.stack([(S[:, ok & (pc == p)] ** 1).sum(1) for p in range(12)], 1); Cc /= np.linalg.norm(Cc, axis=1, keepdims=True) + 1e-6
bars = B[k0 % 4::4]; i0 = k0 // 4; V = []; Q = []
for a, c in zip(bars[:-1], bars[1:]):
    m = (t >= a) & (t < c); V.append(T[m].mean(0)); Q.append(Cc[m].mean(0))
V = np.array(V); V = (V - V.mean(0)) / V.std(0); Q = np.array(Q); Q = (Q - Q.mean(0)) / Q.std(0)
F = np.concatenate([V / np.sqrt(24), Q / np.sqrt(12)], 1); G = F / np.linalg.norm(F, axis=1, keepdims=True); M = G @ G.T; L = len(M)
for K in (4, 8):
    nov = np.zeros(L)
    for i in range(K, L - K): nov[i] = M[i-K:i, i-K:i].mean() + M[i:i+K, i:i+K].mean() - 2 * M[i-K:i, i:i+K].mean()
    pk = [i for i in range(K, L - K) if nov[i] == nov[max(0, i-3):i+4].max() and nov[i] > np.percentile(nov, 65)]
    print('kernel', K, [(i - i0, round(float(bars[i]), 2), round(float(nov[i]), 2)) for i in pk])
def rms(lo, hi, a, c): m = (t >= a) & (t < c); return 10 * np.log10((S[m][:, (fr >= lo) & (fr < hi)] ** 2).sum(1).mean())
print('bar  start  bass  voice-band  air   (dB, 4-bar means from the entry)')
for i in range(i0, L - 3, 4): a, c = bars[i], bars[i + 4]; print(f'{i - i0:4d} {a:7.2f} {rms(30,150,a,c):6.1f} {rms(300,3000,a,c):6.1f} {rms(4000,10000,a,c):6.1f}')
print('total bars from entry', L - i0, 'last beat', B[-1])
open(os.path.join(X, 'song.js'), 'w').write('// The song as numbers: every beat, tracked (tools/beats.py). It breathes round 134.18 BPM, so\n// nothing is timed on a fixed grid. Beat 0 is the band\'s entry (47.253 s); bars are 4 beats.\n// The track is 279.09 s long; the picture stays 2.2 s more, in silence, on the signature.\n// No audio, no words: the track itself lives in private/ and is never committed.\nconst Song = (() => {\n    const K0 = ' + str(k0) + ';\n    const T = [' + ', '.join(f'{v:.3f}' for v in B) + '];\n    const P = 60 / 134.18, n = T.length;\n    // second of beat b (fractions allowed), and the beat at a second\n    const beat = (b) => { const i = b + K0; if (i <= 0) return T[0] + i * P; if (i >= n - 1) return T[n - 1] + (i - n + 1) * P; const f = Math.floor(i); return T[f] + (T[f + 1] - T[f]) * (i - f); };\n    const at = (t) => { if (t <= T[0]) return (t - T[0]) / P - K0; if (t >= T[n - 1]) return n - 1 + (t - T[n - 1]) / P - K0; let a = 0, b = n - 1; while (b - a > 1) { const m = (a + b) >> 1; if (T[m] <= t) a = m; else b = m; } return a + (t - T[a]) / (T[b] - T[a]) - K0; };\n    const snap = (t, fps = 24) => Math.round(t * fps) / fps;\n    const bar = (b) => snap(beat(b * 4));            // the frame a bar starts on\n    return { beat, at, bar, snap, end: 277, length: 281.25 };\n})();\n')
