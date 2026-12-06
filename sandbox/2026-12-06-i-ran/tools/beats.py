"""The song's bar lines, measured (step 1 of the clock in song.js).

Beat times by dynamic programming (Ellis): beats about 0.41 s apart on the strongest onsets of
kick and snare, then the bar lines from those beats, numbered so that verse 1 starts on bar 57
and counted back through the faster intro. Writes private/beats.json and private/bargrid.json
(the track is third-party: nothing measured from it is committed except what make-song.py
puts in song.js).

    ffmpeg -i private/song.mp3 -ac 2 -ar 22050 -f f32le private/st.f32
    python3 -I tools/beats.py            # from the experiment's folder
"""
import numpy as np, json
sr = 22050
x = np.fromfile('private/st.f32', dtype=np.float32).reshape(-1, 2).mean(1)
hop = 128; win = 1024
n = (len(x) - win) // hop
P = 60 / 145.71; OFF = 0.031
fps = sr / hop
env = np.zeros(n)
f = np.fft.rfftfreq(win, 1 / sr)
lo = (f < 180); sn = (f > 1500) & (f < 6000)
prev = None
B = 4096
for i0 in range(0, n, B):
    idx = np.arange(win)[None, :] + hop * np.arange(i0, min(n, i0 + B + 1))[:, None]
    idx = np.minimum(idx, len(x) - 1)
    S = np.log1p(30 * np.abs(np.fft.rfft(x[idx] * np.hanning(win), axis=1)))
    d = np.maximum(0, np.diff(S, axis=0))
    e = 2.5 * d[:, lo].sum(1) / lo.sum() + d[:, sn].sum(1) / sn.sum()
    env[i0 + 1:i0 + 1 + len(e)] = e[:min(len(e), n - i0 - 1)]
env = env / (np.convolve(env, np.ones(int(4 * fps)) / int(4 * fps), 'same') + 1e-3)   # local normalisation
T0 = 40.0                                   # drums from 41.2 s
i_start = int(T0 * fps); Pn = P * fps
lam = 600.0
C = np.full(n, -1e18); back = np.zeros(n, dtype=np.int64) - 1
C[i_start:i_start + int(Pn) + 1] = env[i_start:i_start + int(Pn) + 1]
lo_i, hi_i = int(round(Pn * 0.9)), int(round(Pn * 1.1))
lags = np.arange(lo_i, hi_i + 1); pen = -lam * (np.log(lags / Pn)) ** 2
for t in range(i_start + int(Pn) + 1, n):
    cand = C[t - lags] + pen
    j = int(np.argmax(cand)); C[t] = env[t] + cand[j]; back[t] = t - lags[j]
t_end = int(300.5 * fps)
t = t_end - int(Pn) + int(np.argmax(C[t_end - int(Pn):t_end]))
beats = []
while t >= 0 and t >= i_start:
    beats.append((t * hop + win / 2) / sr); t = back[t]
beats = np.array(beats[::-1])
# which nominal beat index each belongs to
k = np.round((beats - OFF) / P).astype(int)
print('beats', len(beats), 'first', beats[0], 'k', k[0], 'last', beats[-1], 'k', k[-1], ' unique steps:', np.unique(np.diff(k)))
off = beats - (OFF + k * P)
# measured tempo by 16-bar stretches
for a in range(0, len(beats) - 64, 64):
    print('  beats %3d-%3d (bars %5.1f…): %.2f BPM, offset %+4.0f ms' % (k[a], k[a + 64], k[a] / 4, 60 * 64 / (beats[a + 64] - beats[a]), off[a] * 1000))
# downbeats: smooth the beat times a little (3-beat mean of offsets), then take every k % 4 == 0
sm = np.convolve(np.pad(off, 2, mode='edge'), np.ones(5) / 5, 'valid')
bar_t = {}
for kk, o in zip(k, sm):
    if kk % 4 == 0: bar_t[kk // 4] = OFF + kk * P + o
nbars = 185
first = min(bar_t); last = max(bar_t)
bars = []
for b in range(nbars):
    if b in bar_t: bars.append(bar_t[b])
    elif b < first: bars.append(bar_t[first] - (first - b) * 4 * P)
    else: bars.append(bar_t[last] + (b - last) * 4 * P)
json.dump({'k': k.tolist(), 't': [round(v, 3) for v in beats]}, open('private/beats.json', 'w'))
print('bar offsets (ms):', ' '.join('%d:%+.0f' % (b, (bars[b] - (OFF + b * 4 * P)) * 1000) for b in range(0, nbars, 3)))

# ---- the bar lines
t = np.array(beats.tolist())
anchor = int(np.argmin(np.abs(t - (OFF + 57 * 4 * P))))
print('anchor beat', anchor, t[anchor])
# smooth beat times lightly: each beat as the mean of itself and the two halves around it
ts = t.copy()
ts[1:-1] = 0.5 * t[1:-1] + 0.25 * (t[:-2] + t[2:])
bars = {}
for i in range(len(ts)):
    d = i - anchor
    if d % 4 == 0: bars[57 + d // 4] = ts[i]
first, last = min(bars), max(bars)
print('first tracked bar', first, bars[first], 'last', last, bars[last])
# extend: before the drums at the intro's own tempo, after the last at the last tempo
per0 = (bars[first + 8] - bars[first]) / 8; per1 = (bars[last] - bars[last - 8]) / 8
b = first
while bars[b] - per0 > -per0: bars[b - 1] = bars[b] - per0; b -= 1
b = last
while bars[b] + per1 < 304.4: bars[b + 1] = bars[b] + per1; b += 1
lo, hi = min(bars), max(bars)
print('bars', lo, '…', hi, ' bar', lo, 'at', round(bars[lo], 3))
arr = [round(bars[i], 3) for i in range(lo, hi + 1)]
json.dump({'first': lo, 'bars': arr}, open('private/bargrid.json', 'w'))
for i in range(lo, hi + 1, 4): print(i, ' '.join('%7.2f' % bars[j] for j in range(i, min(hi + 1, i + 4))))
