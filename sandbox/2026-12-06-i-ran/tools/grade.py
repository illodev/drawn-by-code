#!/usr/bin/env python3
"""The tone that takes a shot of the film to its reference still's palette: twelve numbers.

    python3 tools/grade.py --pair <frame.png> <still.png> [--mask fig.png] [--window x,y,w,h]
                           [--pair ...] [--look cel] [--sheet out.jpg]

<frame.png> is the film's frame of the shot as rendered (with the finish, without a tone);
<still.png> the shot's reference. The two are compared as paint (the finish taken back off both),
blurred so that a line a few pixels off does not count, and a 3 x 4 matrix is fitted by least
squares, twice: the second time without the quarter of the picture that fits worst (what the
still frames or draws differently). The matrix goes into the shot's post() as { tone: [...] }
(styles/cel-anime/film.js applies it to the picture before the look's grade); a figure taken from
the still is painted through its inverse (Plate.cel's paint: { look, tone }), so it lands on its
own colours.

Several pairs give ONE tone: shots of the same place under the same light share it, or the set
changes colour at the cut. --mask (one per pair, in order; white = a figure) leaves the figure out
of the fit: the tone is the set's. --window (one per pair): the part of the frame the still
shows, in the scene's 1440 x 1080, when the shot is framed wider or closer than its still.

A measurement of the still's colour and light, as a look's black and white points are: no picture
of the still is in it.
"""
import sys, argparse
import numpy as np, cv2

LOOKS = {  # styles/cel-anime/film.js LOOKS: ink, black, white
    'cel': ([0.1137, 0.1020, 0.1333], [0.062, 0.060, 0.062], [0.955, 0.865, 0.770]),
    'broadcast': ([0.1137, 0.1020, 0.1333], [0.128, 0.052, 0.069], [1.045, 0.893, 0.862]),
}

def unfinish(rgb, look):
    ink, black, white = (np.array(v, np.float32) for v in LOOKS[look])
    return ink + (1 - ink) * (rgb - black) / (white - black)

def finish(p, look):
    ink, black, white = (np.array(v, np.float32) for v in LOOKS[look])
    return black + (white - black) * np.clip((p - ink) / (1 - ink), 0, 1)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--pair', nargs=2, action='append', required=True, metavar=('FRAME', 'STILL'))
    ap.add_argument('--mask', action='append', default=[]); ap.add_argument('--window', action='append', default=[])
    ap.add_argument('--look', default='cel'); ap.add_argument('--sheet')
    ap.add_argument('--crop', type=int, default=4, help='pixels of the still left out at each side (its dark edge line)')
    a = ap.parse_args()
    W, H, k = 720, 540, 31
    load = lambda p: cv2.imread(p)[:, :, ::-1].astype(np.float32) / 255
    blur = lambda im: cv2.GaussianBlur(im, (k, k), 0)[::6, ::6].reshape(-1, 3)
    pairs = []
    for i, (fp, sp) in enumerate(a.pair):
        st = load(sp); c = a.crop; st = st[c - 1:-(c - 1), c:-c] if c > 1 else st
        fr = load(fp)
        if i < len(a.window) and a.window[i] != '-':
            x, y, w, h = [float(v) * fr.shape[1] / 1440 for v in a.window[i].split(',')]
            fr = fr[int(round(y)):int(round(y + h)), int(round(x)):int(round(x + w))]
        fr = cv2.resize(fr, (W, H), interpolation=cv2.INTER_AREA); st = cv2.resize(st, (W, H), interpolation=cv2.INTER_AREA)
        keep = np.ones((H, W), bool)
        if i < len(a.mask) and a.mask[i] != '-':
            m = cv2.resize(cv2.imread(a.mask[i], 0), (W, H), interpolation=cv2.INTER_AREA)
            keep = cv2.dilate((m > 40).astype(np.uint8), np.ones((15, 15), np.uint8)) == 0
        pairs.append((fr, st, keep[::6, ::6].reshape(-1)))
    x = np.concatenate([np.clip(unfinish(blur(fr), a.look), 0, 1) for fr, st, ok in pairs])
    y = np.concatenate([np.clip(unfinish(blur(st), a.look), 0, 1) for fr, st, ok in pairs])
    ok = np.concatenate([ok for fr, st, ok in pairs])
    A = np.concatenate([x, np.ones((len(x), 1), np.float32)], 1)
    M = np.linalg.lstsq(A[ok], y[ok], rcond=None)[0]
    e = np.abs(A @ M - y).sum(1); ok2 = ok & (e < np.percentile(e[ok], 75))
    M = np.linalg.lstsq(A[ok2], y[ok2], rcond=None)[0].T          # rows r, g, b: [from r, from g, from b, offset]
    print('tone: [' + ', '.join('[' + ', '.join('%.3f' % v for v in r) + ']' for r in M) + ']')
    rows = []
    for (fp, sp), (fr, st, okp) in zip(a.pair, pairs):
        out = finish(np.clip(np.clip(unfinish(fr, a.look), 0, 1).reshape(-1, 3) @ M[:, :3].T + M[:, 3], 0, 1), a.look).reshape(fr.shape)
        d = lambda im: 255 * np.abs(blur(im) - blur(st))[okp].mean()
        print('%s: the set, blurred, mean abs difference with the still: %.1f levels as rendered, %.1f with the tone' % (sp.split('/')[-1][:3], d(fr), d(out)))
        rows.append(np.hstack([st, fr, out]))
    if a.sheet:
        cv2.imwrite(a.sheet, (np.vstack(rows)[:, :, ::-1] * 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 88])

if __name__ == '__main__':
    main()
