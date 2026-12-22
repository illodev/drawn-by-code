# Follows the song's beats one by one (it breathes: about 134 BPM, not a fixed grid) and keeps
# them in private/beats.json, which sections.py turns into song.js. Dynamic programming over an onset curve (Ellis, 2007).
#   python3 sandbox/2026-12-22-twelve-triangles/tools/beats.py
import subprocess, os, sys, json
import numpy as np
here = os.path.dirname(os.path.abspath(__file__)); f = os.path.join(here, '..', 'private', 'song.mp3')
SR, H, N = 22050, 128, 1024
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32)
w = np.hanning(N); n = (len(x) - N) // H
S = np.abs(np.fft.rfft(np.lib.stride_tricks.sliding_window_view(x, N)[::H][:n] * w, axis=1)).astype(np.float32)
fr = np.fft.rfftfreq(N, 1 / SR); fps = SR / H; t = np.arange(n) / fps + N / 2 / SR
def flux(a, b):
    M = np.log1p(20 * S[:, (fr >= a) & (fr < b)]); d = np.maximum(0, M[3:] - M[:-3]).sum(1); d = np.concatenate([[0, 0, 0], d]); return d / (d.std() + 1e-9)
low, high, mid = flux(30, 160), flux(1500, 9000), flux(200, 1200)
on = low + 0.7 * high + 0.5 * mid
k = int(fps * 0.5); on = on - np.convolve(on, np.ones(k) / k, 'same'); on = np.maximum(0, on); on = np.convolve(on, np.hanning(7) / np.hanning(7).sum(), 'same')
P = 60 / 134.2 * fps; tight = 500
C, B = on.copy(), np.full(n, -1); lo, hi = int(P * 0.8), int(P * 1.25); lag = np.arange(lo, hi); pen = -tight * np.log(lag / P) ** 2
for i in range(hi, n):
    s = C[i - lag] + pen; j = s.argmax(); C[i] = on[i] + s[j]; B[i] = i - lag[j]
end = int(272 * fps); i = end - int(P) + C[end - int(P):end].argmax(); beats = []
while i > 0 and B[i] >= 0: beats.append(i); i = B[i]
beats = np.array(beats[::-1]); bt = t[beats]
# which beat is the one: the band's entry after the solo riff is a downbeat
E = np.sqrt((S[:, (fr >= 30) & (fr < 150)] ** 2).sum(1)); m = (t > 44) & (t < 49); thr = E[m].max() * 0.35; entry = t[m][np.argmax(E[m] > thr)]
k0 = int(np.abs(bt - entry).argmin()); print('band entry (bass band)', round(entry, 3), 'nearest beat', round(bt[k0], 3), 'phase', k0 % 4)
# strongest onsets round the seams
for a, b in [(9.5, 13), (18, 21), (31, 37.5), (45, 48), (268, 279)]:
    m = np.where((t >= a) & (t < b))[0]; pk = [q for q in m if on[q] == on[max(0, q - 8):q + 9].max() and on[q] > 2.2]; print(a, b, [f'{t[q]:.2f}:{on[q]:.1f}' for q in pk][:26])
for ph in range(4): sel = beats[(np.arange(len(beats)) % 4) == ph]; sel = sel[(t[sel] > 48) & (t[sel] < 265)]; W = np.arange(-3, 6); print('phase', ph, 'low', round(float(np.mean([low[s + W].max() for s in sel])), 2), 'high', round(float(np.mean([high[s + W].max() for s in sel])), 2))
iv = np.diff(bt); m = bt[1:] > 48; print('beats', len(bt), 'interval mean', iv[m].mean().round(4), 'sd', iv[m].std().round(4), 'BPM', (60 / iv[m].mean()).round(2))
json.dump({'beats': [round(float(v), 3) for v in bt], 'k0': k0}, open(os.path.join(here, '..', 'private', 'beats.json'), 'w'))
