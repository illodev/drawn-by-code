#!/usr/bin/env python3
"""A plate shot beside its reference: renders the shot's first, middle and last frames and lays them
in one sheet with the reference still (left), then says how far the first frame is from it.

  python3 tools/platecheck.py <scene.js> <key> [--out dir] [--at t1,t2,...] [--crop x0,y0,x1,y1] [--run a,b]
      --at     these seconds of the film instead of first / middle / last
      --crop   the sheet shows this box of the still (the still's pixels) at full size instead of whole frames
      --run    six consecutive frames from second a of the shot (default: none), as a second sheet <key>-run.jpg:
               what changes on twos must change every second frame, and nothing may jump
The sheet is <out>/<key>.jpg (default out: sandbox/2026-12-06-i-ran/out/platecheck).
"""
import sys, os, re, glob, subprocess, argparse
import numpy as np, cv2

E = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ap = argparse.ArgumentParser()
ap.add_argument('scene'), ap.add_argument('key')
ap.add_argument('--out', default=os.path.join(E, 'out', 'platecheck'))
ap.add_argument('--at'), ap.add_argument('--crop'), ap.add_argument('--run')
a = ap.parse_args()
m = re.search(r"'%s': \[([\d.]+), ([\d.]+), \"([^\"]*)\", '(\w+)'\]" % re.escape(a.key), open(os.path.join(E, 'plates', 'timeline.js')).read())
assert m, 'no such key in plates/timeline.js: ' + a.key
t0, t1, name, plate = float(m.group(1)), float(m.group(2)), m.group(3), m.group(4)
ref = cv2.imread(glob.glob(os.path.join(E, 'private', 'refs', 'full', plate + '_*.png'))[0])
ref = ref[3:-3, 4:-4]    # the film never shows a still's outer 4 px (cast/plate.js, shot)
times = [float(v) for v in a.at.split(',')] if a.at else [t0 + 1 / 48, (t0 + t1) / 2, t1 - 1.5 / 24]
os.makedirs(a.out, exist_ok=True)
tmp = os.path.join(a.out, '_' + a.key)


def stills(ts, size):
    for f in glob.glob(tmp + '/*.png'):
        os.remove(f)
    r = subprocess.run(['node', 'engine/render.mjs', a.scene, '--at', ','.join('%.4f' % t for t in ts), '--size', str(size), '--out', tmp], capture_output=True, text=True, cwd=os.path.join(E, '..', '..'))
    fs = sorted(glob.glob(tmp + '/*.png'), key=lambda f: float(re.search(r't_([\d.]+)s', f).group(1)))   # by time, not by name: 102 s is after 97 s
    assert len(fs) == len(ts), 'render failed:\n' + r.stdout[-1500:] + r.stderr[-1500:]
    return [cv2.imread(f) for f in fs]


times = [t for i, t in enumerate(times) if round(t * 24) not in [round(u * 24) for u in times[:i]]]   # one still a frame
ims = stills(times, 1440 if a.crop else 960)
H, W = ref.shape[:2]
full = [cv2.resize(i, (W, H), interpolation=cv2.INTER_AREA) for i in ims]
d = cv2.absdiff(cv2.GaussianBlur(ref, (0, 0), 1.5), cv2.GaussianBlur(full[0], (0, 0), 1.5)).astype(float).mean()
if a.crop:
    x0, y0, x1, y1 = [int(v) for v in a.crop.split(',')]
    tiles = [i[y0:y1, x0:x1] for i in [ref] + full]
else:
    tiles = [cv2.resize(i, (480, 360), interpolation=cv2.INTER_AREA) for i in [ref] + full]
for i, lab in enumerate(['reference'] + ['t %.2f' % t for t in times]):
    cv2.rectangle(tiles[i], (0, 0), (150, 22), (0, 0, 0), -1)
    cv2.putText(tiles[i], lab, (4, 16), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 255, 255), 1)
cv2.imwrite(os.path.join(a.out, a.key + '.jpg'), np.hstack(tiles), [cv2.IMWRITE_JPEG_QUALITY, 88])
print('%s «%s» %.2f–%.2f s (plate %s): first frame against the reference, mean abs diff %.2f → %s' % (a.key, name, t0, t1, plate, d, os.path.join(a.out, a.key + '.jpg')))
if a.run:
    s = t0 + float(a.run.split(',')[0])
    fr = stills([s + k / 24 for k in range(6)], 960)
    ch = [cv2.absdiff(fr[k], fr[k + 1]).astype(float).mean() for k in range(5)]
    tiles = [cv2.resize(i, (480, 360), interpolation=cv2.INTER_AREA) for i in fr]
    cv2.imwrite(os.path.join(a.out, a.key + '-run.jpg'), np.vstack([np.hstack(tiles[:3]), np.hstack(tiles[3:])]), [cv2.IMWRITE_JPEG_QUALITY, 85])
    print('  six frames from %.2f s: change frame to frame %s' % (s, ' '.join('%.2f' % c for c in ch)))
