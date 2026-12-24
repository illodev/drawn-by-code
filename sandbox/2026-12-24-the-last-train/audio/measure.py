#!/usr/bin/env python3
"""Measures the score and the sound without anybody listening (numpy only).
  measure.py level FILE… [--step 0.75] [--from A --to B]   K-weighted loudness per beat of every file, side by side
  measure.py bands FILE [--step 3]                         share of each octave band, centroid, stereo correlation
  measure.py onsets FILE t1 t2 …                           the attack nearest to each time, and how far it is
  measure.py whistle FILE                                  narrow bands above 2 kHz that hold (shrill things)
  measure.py peaks FILE                                    where the ten loudest samples are
  measure.py clicks FILE                                   jumps between samples that the music around does not explain
"""
import sys, numpy as np
def read(f):
    b = open(f, 'rb').read(); i = 12; fmt = None
    while i < len(b):
        k, n = b[i:i+4], int.from_bytes(b[i+4:i+8], 'little')
        if k == b'fmt ': fmt = (int.from_bytes(b[i+8:i+10], 'little'), int.from_bytes(b[i+10:i+12], 'little'), int.from_bytes(b[i+12:i+16], 'little'), int.from_bytes(b[i+22:i+24], 'little'))
        if k == b'data': d = b[i+8:i+8+n]; break
        i += 8 + n + (n & 1)
    bits = fmt[3]
    if bits == 32: x = np.frombuffer(d, '<f4').astype(float)
    elif bits == 16: x = np.frombuffer(d, '<i2') / 32768
    else: q = np.frombuffer(d, 'u1').reshape(-1, 3).astype(np.int32); x = ((q[:, 0] | q[:, 1] << 8 | q[:, 2] << 16) ^ 0x800000) - 0x800000; x = x / 8388608
    return x.reshape(-1, fmt[1]), fmt[2]
def kweight(x, sr):
    n = len(x); f = np.fft.rfftfreq(n, 1 / sr); z = np.exp(-2j * np.pi * f / sr)
    H = (1.53512485958697 - 2.69169618940638 * z + 1.19839281085285 * z**2) / (1 - 1.69065929318241 * z + 0.73248077421585 * z**2) * (1 - 2 * z + z**2) / (1 - 1.99004745483398 * z + 0.99007225036621 * z**2)
    return np.fft.irfft(np.fft.rfft(x, axis=0) * H[:, None], n, axis=0)
def lufs(k): return -0.691 + 10 * np.log10(np.sum(np.mean(k**2, axis=0)) + 1e-12)
def stft(x, sr, w=4096, h=1024):
    win = np.hanning(w); fr = np.stack([x[i:i+w] * win for i in range(0, len(x) - w, h)]); return np.abs(np.fft.rfft(fr, axis=1)), np.fft.rfftfreq(w, 1 / sr), np.arange(len(fr)) * h / sr + w / 2 / sr
a = sys.argv[1:]; mode = a.pop(0)
def opt(k, d):
    if k in a: i = a.index(k); v = float(a[i+1]); del a[i:i+2]; return v
    return d
if mode == 'level':
    st, t0, t1 = opt('--step', 0.75), opt('--from', 0), opt('--to', 75); X = [kweight(*read(f)) for f in a]
    print('   sec ' + ' '.join(f.split('/')[-1][:7].rjust(7) for f in a))
    for t in np.arange(t0, t1 - 1e-6, st): print(f'{t:6.2f} ' + ' '.join(f'{max(-99, lufs(k[int(t*48000):int((t+st)*48000)])):7.1f}' for k in X))
if mode == 'bands':
    st = opt('--step', 3); x, sr = read(a[0]); E = [20, 63, 125, 250, 500, 1000, 2000, 4000, 8000, 20000]
    print('   sec ' + ' '.join(f'{e:>6}' for e in E[1:]) + '  centroid  corr   (dB relative to the total)')
    for t in np.arange(0, len(x) / sr - 0.01, st):
        s = x[int(t*sr):int((t+st)*sr)]; S = (np.abs(np.fft.rfft(s * np.hanning(len(s))[:, None], axis=0))**2).sum(1); f = np.fft.rfftfreq(len(s), 1 / sr); tot = S.sum() + 1e-20
        print(f'{t:6.2f} ' + ' '.join(f'{10*np.log10(S[(f>=E[i])&(f<E[i+1])].sum()/tot+1e-9):6.1f}' for i in range(9)) + f'  {np.sum(f*np.sqrt(S))/np.sum(np.sqrt(S)+1e-20):7.0f}  {np.corrcoef(s.T)[0,1]:5.2f}')
if mode == 'onsets':
    x, sr = read(a[0]); m = x.mean(1); w, h = 512, 96; win = np.hanning(w); n = (len(m) - w) // h; S = np.zeros((n, w // 2 + 1))
    for i in range(n): S[i] = np.abs(np.fft.rfft(m[i*h:i*h+w] * win))
    L = np.log10(S + 1e-5); D = np.maximum(0, L[3:] - L[:-3]).mean(1); T = (np.arange(len(D)) + 1.5) * h / sr + w / 2 / sr
    for t in map(float, a[1:]):
        k = np.where(np.abs(T - t) < 0.09)[0]; j = k[np.argmax(D[k])]; print(f'{t:7.3f}  attack at {T[j]:7.3f}  ({(T[j]-t)*1000:+5.0f} ms)  strength {D[j]:.3f}, median {np.median(D):.3f}')
if mode == 'whistle':
    x, sr = read(a[0]); S, f, T = stft(x.mean(1), sr, 2048, 512); P = S**2; tot = P.sum(1) + 1e-9; hi = np.where(f > 2000)[0]; run = 0; found = 0
    for i in range(len(T)):
        j = hi[np.argmax(P[i, hi])]; share = P[i, max(0, j-3):j+4].sum() / tot[i]; loud = 10 * np.log10(tot[i]) > 10 * np.log10(tot.max()) - 55
        if share > 0.25 and loud: run += 1
        else:
            if run * 512 / sr > 0.12: print(f'narrow band near {f[j]:.0f} Hz until {T[i]:.2f} s for {run*512/sr:.2f} s'); found = 1
            run = 0
    print('whistles found' if found else 'no narrow band above 2 kHz')
if mode == "peaks":
    x, sr = read(a[0]); n = sr // 4; m = len(x) // n; p = np.abs(x[:m*n]).max(1).reshape(m, n).max(1)
    for i in np.argsort(-p)[:10]: print(f"{i*n/sr:7.2f} s  {20*np.log10(p[i]):6.1f} dBFS")
if mode == "clicks":
    x, sr = read(a[0]); d = np.abs(np.diff(x, 3, axis=0)).max(1); n = 480; m = len(d) // n; D = d[:m*n].reshape(m, n); pk = D.max(1); rms = np.sqrt((D**2).mean(1)); near = np.array([np.median(pk[max(0, i-6):i+7]) for i in range(m)]); r = pk / (near + 1e-5)
    for i in np.argsort(-r)[:12]: print(f'{i*n/sr:7.2f} s  jump {pk[i]:.5f}, {r[i]:.1f}× its surroundings')
