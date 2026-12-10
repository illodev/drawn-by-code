#!/usr/bin/env python3
"""The grain of a rendered frame against the grain of its reference still, band by band.

    python3 tools/platenoise.py <reference.png> <our frame.png>

Both are measured on the calm blocks of the picture (64 px squares where the reference, its grain
taken off, has no edge and almost no slope): the std of the luma in five bands (what a Gaussian of
sigma 0.7 takes away, then 0.7 to 1.4, 1.4 to 2.8, 2.8 to 5.6, 5.6 to 11 px), in levels of 255, and
the std of the two colour differences under sigma 4. One number for a grain hides its size: the
plates' first finish had the references' overall std with the bands the other way round (0.35 at
the pixel, 1.1 at 3 to 6 px against the stills' 0.9 and 0.35), and it read as blotches on every sky.
cast/plate.js's LOOK was set with this. Needs opencv-python-headless and numpy.
"""
import sys, cv2, numpy as np
ref = cv2.imread(sys.argv[1]); ours = cv2.imread(sys.argv[2])
ref = cv2.resize(ref, (ours.shape[1], ours.shape[0]), interpolation=cv2.INTER_AREA) if ref.shape != ours.shape else ref
def luma(im): return (im.astype(np.float32) @ np.array([0.114, 0.587, 0.299], np.float32))
R, O = luma(ref), luma(ours)
den = cv2.bilateralFilter(cv2.bilateralFilter(ref, 9, 28, 7), 9, 22, 7)
g = cv2.GaussianBlur(luma(den), (0, 0), 2)
e = np.hypot(cv2.Sobel(g, cv2.CV_32F, 1, 0), cv2.Sobel(g, cv2.CV_32F, 0, 1)) / 8
B = 64
calm = [(y, x) for y in range(0, R.shape[0] - B, B) for x in range(0, R.shape[1] - B, B) if e[y:y + B, x:x + B].max() < 0.6]
sig = [0, 0.7, 1.4, 2.8, 5.6, 11]
def bands(L):
    lv = [L] + [cv2.GaussianBlur(L, (0, 0), s) for s in sig[1:]]
    return [np.sqrt(np.mean([((lv[k] - lv[k + 1])[y:y + B, x:x + B] ** 2).mean() for y, x in calm])) for k in range(len(sig) - 1)]
print(len(calm), 'calm blocks; bands (sigma 0-.7, .7-1.4, 1.4-2.8, 2.8-5.6, 5.6-11)')
print(' ref ', ' '.join('%.2f' % v for v in bands(R)))
print(' ours', ' '.join('%.2f' % v for v in bands(O)))
# chroma grain
def chroma(im):
    f = im.astype(np.float32); return f[..., 2] - f[..., 1], f[..., 0] - f[..., 1]
for name, im in (('ref', ref), ('ours', ours)):
    print(' chroma', name, ' '.join('%.2f' % np.sqrt(np.mean([((c - cv2.GaussianBlur(c, (0, 0), 4))[y:y + B, x:x + B] ** 2).mean() for y, x in calm])) for c in chroma(im)))
