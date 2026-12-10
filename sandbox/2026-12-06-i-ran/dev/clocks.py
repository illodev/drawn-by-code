#!/usr/bin/env python3
"""Every frame of a rendered film, scanned for two clocks in one shot.

    python3 sandbox/2026-12-06-i-ran/dev/clocks.py <video.mp4> [--start <s>] [--all]

A film on twos holds each drawing for two frames. When a figure and the set behind it are
both on twos but counted from different frames, the set jumps on the frames the figure
holds and the figure changes on the frames the set holds: the ground slides a whole
drawing's worth under a planted foot and comes back, twelve times a second. A still does
not show it, and neither does a contact sheet at twelve frames a second: it samples one
clock only.

For every pair of consecutive frames this measures the share of the picture that changed
(in blocks), and prints the stretches where every frame changes something but alternate
frames change much more than the others:
  split   two clocks: a large part moves on one frame, a smaller part on the next
With --all it also prints, for every stretch of 12 frames or more, how it is shot:
  twos    one frame in two is a hold (the whole picture on one clock)
  ones    every frame changes about as much (a pan on ones, or a figure on ones)

Needs ffmpeg and numpy. --start is the film's time at the video's first frame (for a part).
Round 35 found the journey's runs with it: his legs counted from bar 105 and the camera
from each bar's own start, one frame apart in three bars out of five.
"""
import subprocess, sys
import numpy as np

W, H, FPS, BLK = 320, 240, 24, 16
CHANGED = 3.0          # a block's mean difference (of 255) above which it changed: over the grain and the encoder
HOLD = 0.015           # share of blocks under which a frame is a hold
MIN = 8                # frames a stretch must last to be printed


def frames(path):
    p = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-i', path, '-vf', f'scale={W}:{H}', '-pix_fmt', 'gray', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE)
    prev = None
    while True:
        b = p.stdout.read(W * H)
        if len(b) < W * H:
            break
        f = np.frombuffer(b, np.uint8).astype(np.float32).reshape(H, W)
        if prev is not None:
            d = np.abs(f - prev).reshape(H // BLK, BLK, W // BLK, BLK).mean(axis=(1, 3))
            yield float((d > CHANGED).mean()), float(d.mean())
        prev = f


def stretches(flags):
    out, a = [], None
    for i, v in enumerate(list(flags) + [False]):
        if v and a is None:
            a = i
        elif not v and a is not None:
            out.append((a, i - 1)); a = None
    return out


def main():
    args = sys.argv[1:]
    if not args:
        sys.exit(__doc__)
    start = float(args[args.index('--start') + 1]) if '--start' in args else 0.0
    f = np.array([x[0] for x in frames(args[0])])   # f[i]: frame i -> i + 1
    n = len(f)
    t = lambda i: start + (i + 1) / FPS
    # a pair (i, i + 1) is split when both frames change something and one changes at least twice the other's share
    lo, hi = np.minimum(f[:-1], f[1:]), np.maximum(f[:-1], f[1:])
    pair = (lo > HOLD) & (hi > 2.0 * lo) & (hi > 0.12)
    # and the larger change stays on the same parity down the stretch
    big = np.where(f[:-1] > f[1:], np.arange(n - 1) % 2, (np.arange(n - 1) + 1) % 2)
    found = []
    for a, b in stretches(pair):
        # cut the stretch where the parity of the larger change flips (a cut, a new shot's clock)
        s = a
        for i in range(a + 1, b + 2):
            if i > b or big[i] != big[s]:
                if i - s >= MIN:
                    found.append((s, i))
                s = i
    for a, b in found:
        print(f'split  {t(a):7.2f}–{t(b):7.2f} s  ({b - a + 1} frames)  the larger change {hi[a:b].mean():.2f} of the picture, the smaller {lo[a:b].mean():.2f}')
    if '--all' in args:
        hold = f < HOLD
        twos = np.array([hold[i] != hold[i + 1] for i in range(n - 1)])
        for a, b in stretches(twos):
            if b - a >= 12:
                print(f'twos   {t(a):7.2f}–{t(b):7.2f} s')
        ones = (lo > HOLD) & (hi <= 2.0 * lo)
        for a, b in stretches(ones):
            if b - a >= 12:
                print(f'ones   {t(a):7.2f}–{t(b):7.2f} s  {f[a:b].mean():.2f} of the picture a frame')
    print(f'{n + 1} frames, {len(found)} split stretches')


main()
