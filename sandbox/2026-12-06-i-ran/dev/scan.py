#!/usr/bin/env python3
"""Every frame of a rendered film, scanned for what one still per shot does not show.

    python3 sandbox/2026-12-06-i-ran/dev/scan.py <video.mp4> [--start <s>]

Prints two kinds of frames, with their times:
  flat    almost nothing in the frame (a leader, a fade, or a paint filling the whole frame)
  flash   one to four frames that differ from the frame before them and from the frame after
          them, while those two are alike: something crossed the frame in a drawing or two
          (a figure passing through the camera's eye, a layer missing for a drawing)

Needs ffmpeg and numpy. --start is the film's time at the video's first frame (for a part).
Round 34 found «Out»'s four frames of flat shirt and jeans with it (Riku running past the
lens with no near plane), which the contact sheet showed as one odd cell and no still had hit.
"""
import subprocess, sys
import numpy as np

W, H, FPS = 160, 120, 24
FLAT, JUMP, SAME = 1.6, 18, 6


def frames(path):
    p = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-i', path, '-vf', f'scale={W}:{H}', '-pix_fmt', 'gray', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE)
    out = []
    while True:
        b = p.stdout.read(W * H)
        if len(b) < W * H:
            break
        out.append(np.frombuffer(b, np.uint8).astype(np.float32).reshape(H, W))
    return np.array(out)


def runs(idx):
    out = []
    for i in idx:
        if out and i == out[-1][1] + 1:
            out[-1][1] = i
        else:
            out.append([i, i])
    return out


def main():
    args = sys.argv[1:]
    if not args:
        sys.exit(__doc__)
    t0 = float(args[args.index('--start') + 1]) if '--start' in args else 0.0
    fr = frames(args[0])
    n = len(fr)
    edge = np.array([np.abs(np.diff(x, axis=1)).mean() + np.abs(np.diff(x, axis=0)).mean() for x in fr])
    d = np.array([0] + [np.abs(fr[i] - fr[i - 1]).mean() for i in range(1, n)])
    print(f'{args[0]}: {n} frames')
    for a, b in runs([i for i in range(n) if edge[i] < FLAT]):
        print(f'  flat   {t0 + a / FPS:7.2f}–{t0 + (b + 1) / FPS:7.2f} s ({b - a + 1} frames)')
    for i in range(1, n - 5):
        if d[i] > JUMP:
            for L in (1, 2, 3, 4):
                if np.abs(fr[i + L] - fr[i - 1]).mean() < SAME and d[i + L] > JUMP:
                    print(f'  flash  {t0 + i / FPS:7.2f} s, {L} frame{"s" if L > 1 else ""}')
                    break


if __name__ == '__main__':
    main()
