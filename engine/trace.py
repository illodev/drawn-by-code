#!/usr/bin/env python3
"""Trace a flat-colour character out of a reference still into a drawing the cel kit paints.

A cel drawing is flat paints inside an inked outline. This measures both on the reference
instead of copying them by eye: every paint becomes a closed spec ([x, y] smooth, [x, y, 1] a
corner, as styles/cel-anime/cel.js reads them) and the ink becomes centre lines, so the kit
inks them with its own pencil at its own weight. The result is a JS file that registers the
drawing with CelTrace (styles/cel-anime/trace.js).

  python3 engine/trace.py ref.png out.js --name riku-close \
      [--exclude "x,y;x,y;x,y" ...]     polygons of the reference that are not the figure
      [--add "x,y;x,y;x,y" ...]         polygons that are the figure whatever the cut says (after --exclude)
      [--gap "x,y" "x,y,tol,back" ...]  a patch of the set left inside the cut (the seat between an arm and the body,
                                        the wall between two strands): flooded by colour from the point (within tol,
                                        default 14) and taken out; where it is as dark as the line it stops a line's
                                        width short of its edge (back: that distance in pixels, 0 for none)
      [--fence "x,y;x,y;x,y" ...]       a line no --gap crosses, where the set behind has the figure's own colour
                                        and no ink parts them (a brown girder against brown hair)
      [--include "x,y;x,y;x,y" ...]     keep only what is inside these polygons
      [--bg "x,y;x,y;..."]              points of the background, for a figure that runs off the
                                        top or the sides (default: the top, left and right borders)
      [--figure out.png]                the figure found, white on black, to check it before anything else
      [--cut x0,y0,x1,y1 --fg "x,y;..."] a figure in front of a painted set: cut out of its box by colour, from
                                        points inside it (--fg) and points of the set (--bg), then snapped
                                        to its own outline. A point may carry its radius ("x,y,r"): small
                                        for a thin part or for a gap between an arm and the body
      [--wall 45]                       the outline that stops the background, when it is brown rather than black
      [--reach 13]                      how far outside the colour cut its outline is looked for. A black outline is found
                                        from that far; a brown one with breaks in it lets the search out through every
                                        break, and the set is painted round the figure as a halo as wide as this: 3,
                                        and the cut's own edge stands
      [--group eyeL:480,375,640,510 ...] name what falls in a box (to move or hide it later); the paint round
                                        a named part is laid under it, so what it uncovers is never a hole
      [--eye eyeL:557,446,27,45 ...]    an iris as an ellipse (centre, radii) measured under a grid
                                        (engine/reference.mjs grid): it is traced apart, four times
                                        larger, as its own small drawing the kit can turn, shrink
                                        and fill with rings; name it like the eye's group
      [--ink 24] [--hat 6]              lightness under which a pixel is ink; black-hat threshold of a line
      [--inkmax 38]                     a line lighter than this keeps its own colour (a blush mark, a seam); lower it
                                        where folds are wedges of the cloth's shade, a little lighter than the ink
      [--tones 8] [--keep 0]            a large cell's first split, and the pixels from which one of its colours
                                        is a paint: a medium shot, where the eyes' whites are a few hundred
                                        pixels in a cell of skin of a hundred thousand, wants 12 and 120
      [--darktones 1]                   a large dark mass is one paint; 3 splits it like any cell (black hair
                                        whose strokes of light are as dark as a line)
      [--strokes 3]                     thin strokes of light drawn on a black mass (the shine of black hair, too
                                        fine to be paints): lines of their own colour, from this much lighter
                                        than the black round them
      [--fine x0,y0,x1,y1 ...]          boxes where two lines run a pixel apart (a pocket's double stitch):
                                        there they are not joined into one band
      [--linemax 5]                     the widest a line gets: anything wider and dark is black paint,
                                        anything wider and merely darker than its neighbours is a paint
      [--repaint "x,y>x2,y2" ...]       cleanup: the patch of paint at (x, y) takes the paint at (x2, y2)
                                        (an effect over the drawing: a ray across a lash, a glow on a white)
      [--erase x0,y0,x1,y1 ...]         cleanup: lines that lie whole inside a box are not the drawing's
      [--blank "x0,y0,x1,y1>x,y" ...]   small lettering does not survive a trace: the box takes the paint at (x, y),
                                        its lines go, and the film sets the words in type over it
      [--scale 3]                       a small figure (a head of 150 pixels, an eye of 20): the still is read
                                        enlarged this many times, so its lines and eyes are as large as a close
                                        shot's. Every coordinate and size in the options, and the drawing written,
                                        stay in the still's own pixels; --preview comes out enlarged
      [--peel 0.3]                      the cut ends a little outside the outline, and the set's colour between the
                                        two would be painted as a halo: a patch with more than this share of its
                                        own edge on the figure's edge lies outside the outline and is taken off (a
                                        paint inside it has ink all round). Default: off, or 0.3 with --scale,
                                        where that margin is wide enough to show
                                        With --darktones and a --wall under --ink it also takes off the set's own
                                        dark along a black mass (a night street beside black hair), which would be
                                        painted as one of the mass's tones: a rim of the set's colour round the hair
      [--preview out.png]               the trace painted back, to lay beside the reference

A drawing's whole command is kept beside it, one option a line, and run with
  python3 engine/trace.py @sandbox/<exp>/cast/cels/<name>.args

Needs: pip install opencv-python-headless scikit-image scipy (a scratch venv is enough).
How it reads the still:
  1. figure   what the frame's borders cannot reach without crossing ink (the outline is closed)
  2. ink      thick dark is a paint of its own colour (black hair, pupils); thin dark is line, found by
              black-hat so a dark green fold on a green shirt counts as much as a black one
  3. paints   every cell the lines enclose is split into its own few flat colours (a small cell
              such as a light in an eye keeps its colour), then all cells share one palette; a
              sliver narrower than a line is the soft edge between two paints, not a third
  4. shapes   each paint's outline, grown under the lines so neighbours meet, as a spec
  5. lines    the skeleton of the thin ink as polylines, with the measured width and whether
              each end is free (it tapers) or meets another line or a black shape (it does not)
  6. eyes     an iris is a few pixels of dark top, pupil, two tones and lights that the passes
              above cannot tell from the lash over it: inside each --eye ellipse the still is
              enlarged four times and split into its own tones, and the ellipse is left as eye
              white in the main drawing, so the lash ends where the iris begins
"""
import argparse, json, sys
import cv2, numpy as np
from scipy import ndimage as ndi
from skimage.morphology import skeletonize

import shlex
ap = argparse.ArgumentParser(fromfile_prefix_chars='@')
ap.convert_arg_line_to_args = lambda line: [] if line.strip().startswith('#') else shlex.split(line)
ap.add_argument('src'); ap.add_argument('out')
ap.add_argument('--name', required=True)
ap.add_argument('--ink', type=float, default=24)
ap.add_argument('--hat', type=float, default=6)
ap.add_argument('--linemax', type=float, default=5, help='the widest a line gets in the reference, in pixels')
ap.add_argument('--inkmax', type=float, default=38, help='lightness up to which a line is ink; a lighter one keeps its own colour')
ap.add_argument('--exclude', nargs='*', default=[], action='extend')
ap.add_argument('--include', nargs='*', default=[], action='extend')
ap.add_argument('--add', nargs='*', default=[], action='extend')
ap.add_argument('--fence', nargs='*', default=[], action='extend', help='x,y;x,y;...: a line no --gap flood crosses')
ap.add_argument('--gap', nargs='*', default=[], action='extend', help='x,y[,tol]: the patch of the set at this point, flooded by colour and taken out of the figure')
ap.add_argument('--group', nargs='*', default=[], action='extend')
ap.add_argument('--eye', nargs='*', default=[], action='extend')
ap.add_argument('--repaint', nargs='*', default=[], action='extend'); ap.add_argument('--erase', nargs='*', default=[], action='extend')
ap.add_argument('--blank', nargs='*', default=[], action='extend')
ap.add_argument('--eps', type=float, default=0.9)
ap.add_argument('--minarea', type=int, default=14)
ap.add_argument('--split', type=float, default=9, help='two colours in one cell are two paints from this ΔE')
ap.add_argument('--merge', type=float, default=6, help='two cells share a paint under this ΔE')
ap.add_argument('--tones', type=int, default=8, help='how many colours a large cell is first split into (a whole figure in one cell of skin: 12)')
ap.add_argument('--darktones', type=int, default=1, help='how many colours a large dark mass is split into (black hair with its strokes of light: 3)')
ap.add_argument('--strokes', type=float, default=0, help='thin strokes of light on a black mass are lines of their own colour, from this much lighter than the black round them (3)')
ap.add_argument('--fine', nargs='*', default=[], action='extend', help='x0,y0,x1,y1: lines here are finer than a pixel apart (a double stitch) and are not joined')
ap.add_argument('--keep', type=float, default=0, help='a colour of a cell is a paint from this many pixels, however large the cell (0: from 1.2 % of the cell)')
ap.add_argument('--open-bottom', action='store_true', help='the figure does not run off the bottom edge')
ap.add_argument('--bg'); ap.add_argument('--figure')
ap.add_argument('--cut', help='x0,y0,x1,y1: the figure stands in front of a painted set and is cut out of this box by colour')
ap.add_argument('--fg', help='with --cut: points inside the figure')
ap.add_argument('--reach', type=float, default=13, help='with --cut: how far outside the colour cut the outline may lie, in pixels (a brown outline with breaks in it: 3)')
ap.add_argument('--wall', type=float, help='lightness under which the outline stops the background (default: --ink); raise it for a brown outline')
ap.add_argument('--preview'); ap.add_argument('--verbose', action='store_true')
ap.add_argument('--peel', type=float, help='a patch with more than this share of its edge on the figure\'s edge lies outside the outline and is taken off (default: off; 0.3 with --scale)')
ap.add_argument('--scale', type=float, default=1, help='read the still enlarged this many times (a small figure); options and output stay in the still\'s pixels')
a = ap.parse_args()

img = cv2.imread(a.src)
if img is None: sys.exit('cannot read ' + a.src)
H0, W0 = img.shape[:2]
ZOOM, OX, OY = a.scale, 0, 0
if ZOOM != 1:
    # A figure a few hundred pixels tall has lines of two pixels and eyes of twenty: under the sizes
    # every pass below works at. The still is enlarged (only round the cut's box, when there is one),
    # the options are taken to the enlarged pixels here, and the drawing is taken back to the still's
    # at the end.
    if a.cut:
        cx0, cy0, cx1, cy1 = [int(float(v)) for v in a.cut.split(',')]
        OX, OY = max(0, cx0 - 40), max(0, cy0 - 40); img = img[OY:min(H0, cy1 + 40), OX:min(W0, cx1 + 40)]
    img = cv2.resize(img, None, fx=ZOOM, fy=ZOOM, interpolation=cv2.INTER_CUBIC)
    def to(t, kinds):                                         # kinds: one letter a number — x, y, s (a size), n (left as it is)
        v = t.split(','); f = {'x': lambda q: (q - OX) * ZOOM, 'y': lambda q: (q - OY) * ZOOM, 's': lambda q: q * ZOOM, 'n': lambda q: q}
        return ','.join('%.2f' % f[kinds[i]](float(q)) for i, q in enumerate(v))
    pts_to = lambda t, kinds='xys': ';'.join(to(q, kinds) for q in t.split(';'))
    named = lambda t, kinds: t.split(':')[0] + ':' + to(t.split(':')[1], kinds)
    a.exclude, a.include, a.add, a.fence = [[pts_to(e) for e in l] for l in (a.exclude, a.include, a.add, a.fence)]
    a.fine, a.erase = [[to(e, 'xyxy') for e in l] for l in (a.fine, a.erase)]
    a.group = [named(e, 'xyxy') for e in a.group]; a.eye = [named(e, 'xyss') for e in a.eye]
    a.repaint = ['>'.join(to(h, 'xy') for h in e.split('>')) for e in a.repaint]
    a.blank = [to(e.split('>')[0], 'xyxy') + '>' + to(e.split('>')[1], 'xy') for e in a.blank]
    a.gap = [to(e, 'xyns') for e in a.gap]
    if a.bg: a.bg = pts_to(a.bg)
    if a.fg: a.fg = pts_to(a.fg)
    if a.cut: a.cut = to(a.cut, 'xyxy')
    if a.peel is None: a.peel = 0.3
    a.linemax *= ZOOM; a.keep *= ZOOM * ZOOM; a.minarea = int(a.minarea * ZOOM * ZOOM)
H, W = img.shape[:2]
ms = cv2.pyrMeanShiftFiltering(img, 7, 20)                    # flat paints, grain gone, edges kept
bil = cv2.bilateralFilter(img, 7, 30, 5)
lab = cv2.cvtColor(ms.astype(np.float32) / 255, cv2.COLOR_BGR2LAB)
Lm = lab[..., 0]
Lb = cv2.cvtColor(bil.astype(np.float32) / 255, cv2.COLOR_BGR2LAB)[..., 0]
poly = lambda s: np.array([[float(v) for v in p.split(',')] for p in s.split(';')], np.int32)
ell = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))

# 1 · the figure
wall = cv2.dilate((Lm < (a.wall or a.ink)).astype(np.uint8), np.ones((3, 3), np.uint8))
ff = (1 - wall).astype(np.uint8); m = np.zeros((H + 2, W + 2), np.uint8)
if a.bg: seeds = [(int(float(p.split(',')[0])), int(float(p.split(',')[1]))) for p in a.bg.split(';')]
else: seeds = [(x, 0) for x in range(0, W, 4)] + [(0, y) for y in range(0, H - 8, 4)] + [(W - 1, y) for y in range(0, H - 8, 4)]
if a.open_bottom: seeds += [(x, H - 1) for x in range(0, W, 4)]
for s in seeds:
    if ff[s[1], s[0]] == 1: cv2.floodFill(ff, m, s, 2)
fig = 1 - cv2.dilate((ff == 2).astype(np.uint8), np.ones((3, 3), np.uint8))   # (back over the wall's margin, no further: the outline is the figure's)
if a.cut:
    # A figure in front of a painted set has no plain ground to flood. It is cut out by colour
    # (GrabCut: its box, points inside it with --fg, points of the set with --bg), and then the
    # cut's edge is put on the drawing's own outline: from just inside the cut, everything that
    # can be reached without crossing ink, no further than a few pixels out, plus that ink.
    # (a seed is "x,y" or "x,y,r": a small radius for a thin part, or a gap between an arm and the body)
    pts = lambda t, r: [((int(float(v[0])), int(float(v[1]))), int(float(v[2])) if len(v) > 2 else r) for v in (q.split(',') for q in t.split(';'))] if t else []
    x0, y0, x1, y1 = [int(float(v)) for v in a.cut.split(',')]
    gm = np.full((H, W), cv2.GC_BGD, np.uint8); gm[y0:y1, x0:x1] = cv2.GC_PR_FGD
    for q, r in pts(a.fg, int(9 * ZOOM)): cv2.circle(gm, q, r, cv2.GC_FGD, -1)
    for q, r in pts(a.bg, int(14 * ZOOM)): cv2.circle(gm, q, r, cv2.GC_BGD, -1)
    seeded = np.zeros((H, W), np.uint8)
    for q, r in pts(a.bg, int(14 * ZOOM)): cv2.circle(seeded, q, 2, 1, -1)
    def filled(m):
        # holes are the figure's, except one a point of the set was given in (the gap inside an arm akimbo)
        f = ndi.binary_fill_holes(m).astype(np.uint8)
        n, hc = cv2.connectedComponents(((f == 1) & (m == 0)).astype(np.uint8), connectivity=4)
        gaps = np.unique(hc[(seeded == 1) & (hc > 0)])
        f[np.isin(hc, gaps)] = 0
        return f
    cv2.grabCut(img, gm, None, np.zeros((1, 65)), np.zeros((1, 65)), 8, cv2.GC_INIT_WITH_MASK)
    g = cv2.morphologyEx(((gm == cv2.GC_FGD) | (gm == cv2.GC_PR_FGD)).astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    n, cc, st, _ = cv2.connectedComponentsWithStats(g, 8)
    # (the largest piece, and any other a point of the figure is in: a forearm beyond its cuff, a calf
    # under a hem, which the colour cut parts from the body along the line between them)
    own = {1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))} | {int(cc[q[1], q[0]]) for q, r in pts(a.fg, 1) if 0 <= q[1] < H and 0 <= q[0] < W and cc[q[1], q[0]]}
    g = filled(np.isin(cc, list(own)).astype(np.uint8))
    # (a shade as dark as the line, a strand of hair in shadow, is not a wall: only the rim of a
    # dark mass is, as deep as a line is wide, so the shade's inside can be reached like any paint)
    dk = (Lm < (a.wall or a.ink)).astype(np.uint8)
    rim = cv2.dilate((dk & (cv2.distanceTransform(dk, cv2.DIST_L2, 3) <= a.linemax / 2 + 1)).astype(np.uint8), np.ones((3, 3), np.uint8))
    near = lambda n: ell(int(n * ZOOM) // 2 * 2 + 1)                # (sizes in the still's pixels)
    band = cv2.dilate(g, near(a.reach)); free = ((1 - rim) & band).astype(np.uint8)
    n, cc = cv2.connectedComponents(free, connectivity=4)
    ids = np.unique(cc[(cv2.erode(g, near(5)) == 1) & (free == 1)])
    reach = np.isin(cc, ids[ids > 0]).astype(np.uint8)
    fig = filled((reach | (rim & cv2.dilate(reach, near(7)) & band)).astype(np.uint8))
    for q, r in pts(a.bg, int(14 * ZOOM)): cv2.circle(fig, q, r, 0, -1)   # (and a point of the set is never the figure)
for e in a.exclude: cv2.fillPoly(fig, [poly(e)], 0)
for e in a.gap:
    # A patch of the set the cut kept: every pixel within tol of the point's colour that the point
    # reaches. A light patch stops at the ink by itself. A patch as dark as the ink (a seat in shadow
    # between an arm and the body) runs on along the lines, so it is opened by a line's width, only
    # the part the point is in is kept, and it is pulled back so the outline stays the figure's.
    v = [float(q) for q in e.split(',')]; gx, gy, tol = int(v[0]), int(v[1]), (v[2] if len(v) > 2 else 14)
    back = int(v[3]) if len(v) > 3 else (int(round(a.linemax / 2 + 0.5)) if Lm[gy, gx] < (a.wall or a.ink) + 4 else 0)
    fm = np.zeros((H + 2, W + 2), np.uint8)
    for f in a.fence: cv2.polylines(fm, [poly(f) + 1], False, 1, max(2, int(round(ZOOM))))
    cv2.floodFill(ms.copy(), fm, (gx, gy), 0, (tol,) * 3, (tol,) * 3, 4 | cv2.FLOODFILL_FIXED_RANGE | cv2.FLOODFILL_MASK_ONLY | (1 << 8))
    patch = (fm[1:-1, 1:-1] == 1).astype(np.uint8)
    for f in a.fence: cv2.polylines(patch, [poly(f)], False, 0, max(2, int(round(ZOOM))))
    if back:
        k = int(round(a.linemax)) | 1
        n, pc = cv2.connectedComponents(cv2.morphologyEx(patch, cv2.MORPH_OPEN, ell(k + 2)), connectivity=4)
        patch = cv2.erode((pc == pc[gy, gx]).astype(np.uint8), ell(2 * back + 1)) if pc[gy, gx] else np.zeros_like(patch)
    if a.figure: print('  gap %d,%d: %s, %d px of the cut' % (gx / ZOOM + OX, gy / ZOOM + OY, '#%02x%02x%02x' % tuple(int(c) for c in ms[gy, gx][::-1]), int((patch & fig).sum() / ZOOM / ZOOM)), file=sys.stderr)
    fig[patch == 1] = 0
    if not back:                                              # (a flood runs into the soft side of a line: the ink that borders what is left stays the figure's)
        fig |= ((patch == 1) & (Lm < (a.wall or a.ink)) & (cv2.dilate(fig, ell(int(a.linemax * 0.7) // 2 * 2 + 1)) == 1)).astype(np.uint8)
for e in a.add: cv2.fillPoly(fig, [poly(e)], 1)            # (drawn by hand where the still gives no edge: black hair on a black shadow)
if a.include:
    keep = np.zeros_like(fig)
    for e in a.include: cv2.fillPoly(keep, [poly(e)], 1)
    fig &= keep
def dark_rim(fig):
    # (--peel, with --darktones and a --wall under --ink) A black mass against a dark set, black
    # hair on a night street: the cut keeps a few pixels of the set along the mass's edge, as dark
    # as ink and a little lighter than the black, and they would be painted as one of the mass's
    # tones, a rim of the set's colour round the hair. A patch of that lighter dark with more than
    # `peel` of its edge on the figure's edge is the set's; a stroke of light inside the hair has
    # black all round it and stays.
    lim = a.wall or a.ink
    soft = ((Lm >= lim) & (Lb < a.ink) & (fig == 1)).astype(np.uint8)
    if not (a.peel and a.darktones > 1 and soft.any()): return np.zeros(fig.shape, bool)
    n, sc = cv2.connectedComponents(soft, connectivity=4)
    edge_of = (soft == 1) & (cv2.erode(soft, np.ones((3, 3), np.uint8)) == 0)
    outer = edge_of & (cv2.dilate(1 - fig, np.ones((3, 3), np.uint8)) == 1)
    ids = np.arange(1, n)
    share = ndi.sum(outer, sc, ids) / np.maximum(1, ndi.sum(edge_of, sc, ids))
    return np.isin(sc, ids[share > a.peel])
fig[dark_rim(fig)] = 0
n, cc, st, _ = cv2.connectedComponentsWithStats(fig, 8)
fig = (cc == 1 + np.argmax(st[1:, cv2.CC_STAT_AREA])).astype(np.uint8)
if a.figure:                                                  # (at the still's size: it is laid over the still)
    whole = np.zeros((H0, W0), np.uint8); small = cv2.resize(fig * 255, (int(round(W / ZOOM)), int(round(H / ZOOM))), interpolation=cv2.INTER_NEAREST)
    whole[OY:OY + small.shape[0], OX:OX + small.shape[1]] = small; cv2.imwrite(a.figure, whole)

# the irises: traced apart (6), so here their ellipses hold neither ink nor paint
eyes = []
for e in a.eye:
    nm, v = e.split(':'); eyes.append((nm, *[float(x) for x in v.split(',')]))
def ellipse_mask(grow, shape=None, scale=1, off=(0, 0), only=None):
    mk = np.zeros(shape or (H, W), np.uint8)
    for nm, cx, cy, rx, ry in eyes:
        if only and nm != only: continue
        cv2.ellipse(mk, (int(round((cx - off[0]) * scale * 16)), int(round((cy - off[1]) * scale * 16))), (int(round((rx + grow) * scale * 16)), int(round((ry + grow) * scale * 16))), 0, 0, 360, 1, -1, cv2.LINE_8, 4)
    return mk
iris_in, iris_ink = ellipse_mask(0.5), ellipse_mask(2)

# 2 · the ink
odd = lambda v: int(v) // 2 * 2 + 1
dark = ((Lb < a.ink) & (fig == 1)).astype(np.uint8)
core = cv2.morphologyEx(dark, cv2.MORPH_OPEN, ell(odd(a.linemax + 2)))
black = cv2.dilate(core, ell(odd(a.linemax))) & dark & (1 - iris_in)
# (the black-hat's disc is just wider than a line: a thin band of paint between two lighter
# ones, the ring of an iris, is wider than that and stays a paint)
hat = cv2.morphologyEx(Lb, cv2.MORPH_CLOSE, ell(odd(a.linemax + 2))) - Lb
line = (((hat > a.hat) | (dark == 1)) & (fig == 1) & (black == 0)).astype(np.uint8)
joined = cv2.morphologyEx(line, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
for bx in a.fine:                                             # (a double stitch closed is one band the colour of the cloth between its threads)
    x0, y0, x1, y1 = [int(float(v)) for v in bx.split(',')]; joined[y0:y1, x0:x1] = line[y0:y1, x0:x1]
line = joined
n, cc, st, _ = cv2.connectedComponentsWithStats(line, 8)
line[np.isin(cc, np.nonzero(st[:, cv2.CC_STAT_AREA] < 14)[0])] = 0     # grain is not ink
line &= (1 - black) & (1 - iris_ink)
glint = np.zeros_like(line)
if a.strokes:
    # The shine on black hair is a few strokes thinner than a line and hardly lighter than the black:
    # no paint survives at that size. A white top-hat finds them as the black-hat finds the ink, and
    # they are written as lines that keep their colour.
    top = Lb - cv2.morphologyEx(Lb, cv2.MORPH_OPEN, ell(odd(a.linemax + 2)))
    glint = ((top > a.strokes) & (cv2.erode(black, ell(odd(a.linemax))) == 1)).astype(np.uint8)
    n, cc, st, _ = cv2.connectedComponentsWithStats(glint, 8)
    glint[np.isin(cc, np.nonzero(st[:, cv2.CC_STAT_AREA] < 14 * ZOOM * ZOOM)[0])] = 0
    line |= glint

# 3 · the paints, cell by cell
free = ((fig == 1) & (black == 0) & (line == 0) & (iris_ink == 0)).astype(np.uint8)   # (an iris's own outline is nobody's paint)
n, cells, st, _ = cv2.connectedComponentsWithStats(free, 4)
if a.peel:
    # The cut ends a little outside the outline. What lies between is the set's colour, in a patch
    # that has the figure's edge along one whole side (a paint inside the outline has ink all round,
    # and reaches the edge at most through a break in a line): it would be painted as a halo.
    edge_of = (free == 1) & (cv2.erode(free, np.ones((3, 3), np.uint8)) == 0)
    outer = edge_of & (cv2.dilate(1 - fig, np.ones((3, 3), np.uint8)) == 1)
    ids = np.arange(1, n)
    share = ndi.sum(outer, cells, ids) / np.maximum(1, ndi.sum(edge_of, cells, ids))
    strip = np.isin(cells, ids[share > a.peel])
    if strip.any():
        fig[strip] = 0; free[strip] = 0
        rim = dark_rim(fig)                                   # (the soft edge between a black mass and the halo that went)
        fig[rim] = 0; black[rim] = 0
        line &= cv2.dilate(fig, np.ones((3, 3), np.uint8))
        n, cells, st, _ = cv2.connectedComponentsWithStats(free, 4)
dE = lambda p, q: float(np.linalg.norm(p - q))
local = []                                                    # (lab centre, pixel count)
LL = np.full((H, W), -1, np.int32)
crit = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 30, 0.3)
cv2.setRNGSeed(7)
def tones_of(px, k, area):
    """The colours of one cell: k-means, then the two nearest merged until they differ and the smallest is large enough."""
    few = max(10, min(0.012 * area, a.keep) if a.keep else 0.012 * area)   # (in a medium shot the whites are 0.4 % of the skin's cell)
    _, lb, c = cv2.kmeans(px, k, None, crit, 4, cv2.KMEANS_PP_CENTERS)
    lb = lb.ravel(); cen = [c[j] for j in range(k)]; cnt = [int((lb == j).sum()) for j in range(k)]
    alive = [j for j in range(k) if cnt[j] > 0]
    while len(alive) > 1:                                     # merge the two nearest until they differ
        best = min(((dE(cen[p], cen[q]), p, q) for ii, p in enumerate(alive) for q in alive[ii + 1:]), key=lambda t: t[0])
        small = min(alive, key=lambda j: cnt[j])
        if best[0] >= a.split and cnt[small] >= few: break
        if best[0] < a.split: _, p, q = best
        else: q = small; p = min((j for j in alive if j != q), key=lambda j: dE(cen[j], cen[q]))
        cen[p] = (cen[p] * cnt[p] + cen[q] * cnt[q]) / (cnt[p] + cnt[q]); cnt[p] += cnt[q]; lb[lb == q] = p; alive.remove(q)
    remap = {j: ii for ii, j in enumerate(alive)}
    return [cen[j] for j in alive], np.vectorize(remap.get)(lb).astype(np.int32)
for i in range(1, n):
    x, y, w, h, area = st[i]
    if area < 4: continue
    sub = cells[y:y + h, x:x + w] == i
    px = lab[y:y + h, x:x + w][sub]
    if area < 40:
        cen = [np.median(px, 0)]; lb = np.zeros(len(px), np.int32)
    else:
        k = min(a.tones if area > 4000 else 5, max(2, area // 40))   # (a face is one cell with the eyes' whites, the shade and the blush in it)
        cen, lb = tones_of(px, k, area)
    base = len(local)
    for j, c in enumerate(cen): local.append((np.asarray(c, np.float32), int((lb == j).sum())))
    blk = LL[y:y + h, x:x + w]; blk[sub] = base + lb
# the thick darks are cells too, each with the colour it has (black hair, a brown shade in red hair)
n, cc, st, _ = cv2.connectedComponentsWithStats(black, 8)
for i in range(1, n):
    x, y, w, h, area = st[i]
    sub = cc[y:y + h, x:x + w] == i
    px = lab[y:y + h, x:x + w][sub]
    if a.darktones > 1 and area > 4000:                       # (black hair: its strokes of light are as dark as a line, and a paint all the same)
        cen, lb = tones_of(px, a.darktones, area)
        base = len(local)
        for j, c in enumerate(cen): local.append((np.asarray(c, np.float32), int((lb == j).sum())))
        blk = LL[y:y + h, x:x + w]; blk[sub] = base + lb
        continue
    local.append((np.median(px, 0).astype(np.float32), int(area)))
    LL[y:y + h, x:x + w][sub] = len(local) - 1
# one palette for all cells: biggest first, each joins the first paint near enough
order = sorted(range(len(local)), key=lambda j: -local[j][1])
pal, pcnt, to = [], [], {}
for j in order:
    c, cnt = local[j]
    hit = next((p for p in range(len(pal)) if dE(pal[p], c) < a.merge), None)
    if hit is None: pal.append(c.copy()); pcnt.append(cnt); to[j] = len(pal) - 1
    else: pal[hit] = (pal[hit] * pcnt[hit] + c * cnt) / (pcnt[hit] + cnt); pcnt[hit] += cnt; to[j] = hit
lut = np.array([to[j] for j in range(len(local))] + [-1], np.int32)
L = lut[LL]
K = len(pal)
eye_white = {}
for nm, cx, cy, rx, ry in eyes:                               # an iris's ellipse is eye white: the paint at its two sides
    one = ellipse_mask(0.5, only=nm)
    side = (cv2.dilate(one, ell(11)) == 1) & (one == 0) & (L >= 0) & (black == 0) & (np.abs(np.arange(H)[:, None] - cy) < ry * 0.45)
    if side.any(): eye_white[nm] = int(np.bincount(L[side]).argmax()); L[one == 1] = eye_white[nm]
for c in range(K):                                            # specks go to their neighbour
    n, cc, st, _ = cv2.connectedComponentsWithStats((L == c).astype(np.uint8), 4)
    small = np.nonzero(st[:, cv2.CC_STAT_AREA] < a.minarea)[0]
    if len(small): L[np.isin(cc, small[small > 0])] = -1
    if n > 1:                                                 # a sliver narrower than a line is the soft edge between two paints, not a third
        idxs = np.arange(n)                                   # (a thin dark one is drawing: a lash, the tip of a strand)
        wide = ndi.maximum(cv2.distanceTransform((L == c).astype(np.uint8), cv2.DIST_L2, 3), cc, idxs)
        inked = ndi.mean(black.astype(np.float32), cc, idxs)
        thin = np.nonzero((wide < a.linemax / 2 - 0.3) & (inked < 0.5))[0]
        if len(thin): L[np.isin(cc, thin[thin > 0]) & (L == c)] = -1
idx = ndi.distance_transform_edt(L < 0, return_distances=False, return_indices=True)
L = L[idx[0], idx[1]]                                         # the paints grow under the lines
best = np.zeros((H, W), np.float32); mode = np.full((H, W), -1, np.int32)
for c in range(K):                                            # a mode filter rounds the pixel stairs
    v = cv2.blur((L == c).astype(np.float32), (3, 3)); up = v > best; best[up] = v[up]; mode[up] = c
L = mode; L[fig == 0] = -1
for rp in a.repaint:                                          # cleanup by hand, kept in the command
    (x, y), (x2, y2) = [[int(float(v)) for v in q.split(',')] for q in rp.split('>')]
    n, cc = cv2.connectedComponents((L == L[y, x]).astype(np.uint8), connectivity=4)
    patch = cc == cc[y, x]
    if a.verbose or patch.sum() > 4000: print('  repaint %s: %d px of paint %d -> %d%s' % (rp, patch.sum(), L[y, x], L[y2, x2], '  (a patch this large is the paint itself: check the point)' if patch.sum() > 4000 else ''))
    if patch.sum() <= 4000: L[patch] = L[y2, x2]
for bl in a.blank:                                            # lettering: the film sets it in type over the blank label
    box, pt = bl.split('>'); x0, y0, x1, y1 = [int(float(v)) for v in box.split(',')]; x, y = [int(float(v)) for v in pt.split(',')]
    blk = L[y0:y1, x0:x1]; blk[blk >= 0] = L[y, x]; a.erase.append(box)
bgr = cv2.cvtColor(np.array(pal, np.float32).reshape(1, -1, 3), cv2.COLOR_LAB2BGR)[0] * 255
cols = ['#%02x%02x%02x' % tuple(int(round(float(np.clip(v, 0, 255)))) for v in c[::-1]) for c in bgr]

def spec(cnt, area):
    """A contour as a spec: simplified, with the sharp turns marked as corners."""
    eps = min(a.eps, 0.3 + 0.02 * area ** 0.5)
    q = cnt.reshape(-1, 2).astype(np.float32)
    if len(q) > 12: q = (np.roll(q, 1, 0) + q + np.roll(q, -1, 0)) / 3       # the pixel stairs, averaged
    p = cv2.approxPolyDP(q.reshape(-1, 1, 2), eps, True).reshape(-1, 2)
    out = []
    for i in range(len(p)):
        u, v = p[i] - p[i - 1], p[(i + 1) % len(p)] - p[i]
        lu, lv = np.linalg.norm(u), np.linalg.norm(v)
        turn = np.arccos(np.clip(np.dot(u, v) / ((lu * lv) or 1), -1, 1))
        xy = [round(float(p[i][0]), 1), round(float(p[i][1]), 1)]
        out.append(xy + [1] if turn > 1.0 else xy)
    return out

groups = []
for gdef in a.group:
    nm, box = gdef.split(':'); groups.append((nm, [float(v) for v in box.split(',')]))
def group_of(pts):
    """The group whose box holds all of these points."""
    p = np.asarray(pts, np.float32).reshape(-1, 2)
    for nm, (x0, y0, x1, y1) in groups:
        if p[:, 0].min() >= x0 and p[:, 0].max() <= x1 and p[:, 1].min() >= y0 and p[:, 1].max() <= y1: return nm
    return None

regions = []
under = {}                                                   # each named part's paints as one mask
for c in range(K):
    mk = cv2.dilate((L == c).astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_CROSS, (3, 3)))
    cs, hier = cv2.findContours(mk, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    if hier is None: continue
    for i, cnt in enumerate(cs):
        if hier[0][i][3] != -1: continue
        ar = cv2.contourArea(cnt)
        if ar < a.minarea: continue
        holes = []; j = hier[0][i][2]
        while j != -1:                                        # a hole stays a hole only where the background shows through
            har = cv2.contourArea(cs[j])
            if har >= a.minarea:
                hm = np.zeros((H, W), np.uint8); cv2.fillPoly(hm, [cs[j]], 1)
                if fig[hm == 1].mean() < 0.5: holes.append(spec(cs[j], har))
            j = hier[0][j][0]
        r = {'c': c, 'a': int(ar), 'o': spec(cnt, ar)}
        if holes: r['h'] = holes
        g = group_of(cnt)
        if g:
            r['g'] = g
            cv2.fillPoly(under.setdefault(g, np.zeros((H, W), np.uint8)), [cnt], 1)
        regions.append(r)
# What lies under a named part is the paint round it (an eye is on the skin): the part can then
# shut, move or go without leaving a hole. It is painted before the part's own paints (larger).
for nm, gm in under.items():
    ringm = (cv2.dilate(gm, ell(17)) == 1) & (cv2.dilate(gm, ell(5)) == 0) & (fig == 1) & (L >= 0)
    if not ringm.any(): continue
    c = int(np.bincount(L[ringm]).argmax())
    cs, _ = cv2.findContours(gm, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    for cnt in cs:
        ar = cv2.contourArea(cnt)
        if ar >= a.minarea: regions.append({'c': c, 'a': int(ar) + 1, 'o': spec(cnt, ar), 'u': 1})
    if a.verbose: print(f'  under {nm}: paint {c}')
regions.sort(key=lambda r: -r['a'])

# 5 · the lines
sk = skeletonize(line.astype(bool)).astype(np.uint8)
dt = cv2.distanceTransform(line, cv2.DIST_L2, 3)
nb = cv2.filter2D(sk, -1, np.ones((3, 3), np.float32)).astype(np.int32) * sk - sk
near_black = cv2.dilate(black, ell(7))
ys, xs = np.nonzero(sk)
node = set((int(y), int(x)) for y, x in zip(ys, xs) if nb[y, x] != 2)
seen = np.zeros_like(sk)
N8 = [(-1, 0), (1, 0), (0, -1), (0, 1), (-1, -1), (-1, 1), (1, -1), (1, 1)]
inb = lambda q: 0 <= q[0] < H and 0 <= q[1] < W
def walk(p0, p1):
    path = [p0, p1]
    if p1 not in node: seen[p1] = 1
    while path[-1] not in node:
        y, x = path[-1]; nxt = None
        for dy, dx in N8:
            q = (y + dy, x + dx)
            if inb(q) and sk[q] and q != path[-2] and (q in node or not seen[q]): nxt = q; break
        if nxt is None: break
        path.append(nxt)
        if nxt not in node: seen[nxt] = 1
    return path
free_end = lambda p: 1 if (nb[p] <= 1 and not near_black[p]) else 0
# (a junction is a few pixels wide and every one of them is a node: lines that meet there end on
# the cluster's middle, so they join instead of stopping a pixel short of each other)
nodemap = np.zeros((H, W), np.uint8)
for y, x in node: nodemap[y, x] = 1
ncl, clus, _, cent = cv2.connectedComponentsWithStats(nodemap, 8)
joint = lambda p: [float(cent[clus[p]][0]), float(cent[clus[p]][1])] if nodemap[p] else [float(p[1]), float(p[0])]
lines = []
def emit(path):
    if len(path) < 3 or (len(path) < 6 and (free_end(path[0]) or free_end(path[-1]))): return   # a hair of the skeleton
    q = np.array([[x, y] for y, x in path], np.float32)
    q[0], q[-1] = joint(path[0]), joint(path[-1])
    if len(q) > 6:                                            # the skeleton's stairs, averaged (the ends stay)
        k = np.ones(5, np.float32) / 5
        sm = np.stack([np.convolve(np.pad(q[:, j], 2, mode='edge'), k, mode='valid') for j in (0, 1)], 1)
        sm[0], sm[-1] = q[0], q[-1]; q = sm
    p = cv2.approxPolyDP(q.reshape(-1, 1, 2), 0.6, False).reshape(-1, 2)
    wd = np.array([dt[y, x] for y, x in path]) * 2
    col = np.median(bil[[y for y, x in path], [x for y, x in path]], axis=0)
    cl = cv2.cvtColor(np.array(col, np.float32).reshape(1, 1, 3) / 255, cv2.COLOR_BGR2LAB)[0, 0]
    pts = []
    for i in range(len(p)):                                   # a sharp turn inside a line is a corner (the nose, a fold's hook)
        corner = False
        if 0 < i < len(p) - 1:
            u, v = (p[i] - p[i - 1]).astype(np.float32), (p[i + 1] - p[i]).astype(np.float32)
            corner = np.arccos(np.clip(np.dot(u, v) / ((np.linalg.norm(u) * np.linalg.norm(v)) or 1), -1, 1)) > 1.0
        xy = [round(float(p[i][0]), 1), round(float(p[i][1]), 1)]
        pts.append(xy + [1] if corner else xy)
    ln = {'w': round(float(np.median(wd)), 1), 'e': [free_end(path[0]), free_end(path[-1])], 'p': pts}
    # a line that is not dark keeps its own colour (a blush mark, a seam in a lighter thread)
    lit = np.mean([glint[y, x] for y, x in path]) > 0.5      # (a stroke of light on black: its colour is all it is)
    if cl[0] > a.inkmax or lit: ln['c'] = '#%02x%02x%02x' % (int(col[2]), int(col[1]), int(col[0]))
    if lit: ln['e'] = [1, 1]                                  # (and it is a stroke of the brush: both ends taper)
    g = group_of(p)
    if g: ln['g'] = g
    for bx in a.erase:
        x0, y0, x1, y1 = [float(v) for v in bx.split(',')]
        if p[:, 0].min() >= x0 and p[:, 0].max() <= x1 and p[:, 1].min() >= y0 and p[:, 1].max() <= y1: return
    lines.append(ln)
for p0 in sorted(node):
    for dy, dx in N8:
        q = (p0[0] + dy, p0[1] + dx)
        if inb(q) and sk[q] and q not in node and not seen[q]: emit(walk(p0, q))
for y, x in zip(ys, xs):                                      # closed loops with no node on them
    p0 = (int(y), int(x))
    if not seen[p0] and p0 not in node:
        node.add(p0)
        for dy, dx in N8:
            q = (p0[0] + dy, p0[1] + dx)
            if inb(q) and sk[q] and not seen[q]: emit(walk(p0, q)); break

# 6 · the irises
UP = 4
hexof = lambda bgr: '#%02x%02x%02x' % tuple(int(round(float(np.clip(v, 0, 255)))) for v in bgr[::-1])
eyedoc = {}
for nm, cx, cy, rx, ry in eyes:
    x0, y0 = int(cx - rx - 4), int(cy - ry - 4); x1, y1 = int(cx + rx + 5), int(cy + ry + 5)
    big = cv2.resize(bil[y0:y1, x0:x1], None, fx=UP, fy=UP, interpolation=cv2.INTER_CUBIC)
    big = cv2.bilateralFilter(big, 9, 24, 5)
    bl = cv2.cvtColor(big.astype(np.float32) / 255, cv2.COLOR_BGR2LAB)
    hh, ww = big.shape[:2]
    inner = ellipse_mask(-2, (hh, ww), UP, (x0, y0), nm) == 1            # inside the iris's own outline
    full = ellipse_mask(0.5, (hh, ww), UP, (x0, y0), nm) == 1
    px = bl[inner]
    k = 7
    _, lb, c = cv2.kmeans(px, k, None, crit, 4, cv2.KMEANS_PP_CENTERS)
    lb = lb.ravel(); cen = [c[j] for j in range(k)]; cnt = [int((lb == j).sum()) for j in range(k)]
    alive = [j for j in range(k) if cnt[j] > 0]
    while len(alive) > 2:                                     # the nearest two tones are one until they differ
        d, p, q = min(((dE(cen[p], cen[q]), p, q) for ii, p in enumerate(alive) for q in alive[ii + 1:]), key=lambda t: t[0])
        if d >= a.split * 0.6: break                          # (finer than the figure's paints: the pupil in the dark top of the iris)
        cen[p] = (cen[p] * cnt[p] + cen[q] * cnt[q]) / (cnt[p] + cnt[q]); cnt[p] += cnt[q]; lb[lb == q] = p; alive.remove(q)
    lab2 = np.full((hh, ww), -1, np.int32); lab2[inner] = lb
    for j in alive:                                           # specks go to their neighbour
        n, cc, st, _ = cv2.connectedComponentsWithStats((lab2 == j).astype(np.uint8), 4)
        small = np.nonzero(st[:, cv2.CC_STAT_AREA] < 10 * UP * UP)[0]
        if len(small): lab2[np.isin(cc, small[small > 0])] = -1
        if n > 1 and cen[j][0] < 68:                          # and so does a streak across it (a cross-filter's ray is an effect, not the eye's paint)
            wide = ndi.maximum(cv2.distanceTransform((lab2 == j).astype(np.uint8), cv2.DIST_L2, 3), cc, np.arange(n))
            thin = np.nonzero(wide < max(1.6, 0.075 * rx) * UP)[0]
            if len(thin): lab2[np.isin(cc, thin[thin > 0]) & (lab2 == j)] = -1
    idx = ndi.distance_transform_edt(lab2 < 0, return_distances=False, return_indices=True)
    lab2 = lab2[idx[0], idx[1]]
    best = np.zeros((hh, ww), np.float32); mode = np.full((hh, ww), -1, np.int32)
    for j in alive:                                           # (a wide mode filter: an iris's tones meet on clean edges)
        v = cv2.GaussianBlur((lab2 == j).astype(np.float32), (0, 0), 1.1 * UP); up = v > best; best[up] = v[up]; mode[up] = j
    lab2 = mode; lab2[~full] = -1
    area = {j: int((lab2 == j).sum()) for j in alive}
    base = max((j for j in alive if cen[j][0] < 68), key=lambda j: area[j])   # the ground tone: the largest that is not a light
    tone = lambda j: hexof(cv2.cvtColor(np.asarray(cen[j], np.float32).reshape(1, 1, 3), cv2.COLOR_LAB2BGR)[0, 0] * 255)
    shapes = []
    for j in alive:
        if j == base: continue
        cs, _ = cv2.findContours((lab2 == j).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        for cnt_ in cs:
            ar = cv2.contourArea(cnt_)
            if ar < (6 if cen[j][0] >= 68 else 14) * UP * UP: continue
            q = cnt_.reshape(-1, 2).astype(np.float32)
            for _ in range(2): q = (np.roll(q, 2, 0) + np.roll(q, 1, 0) + q + np.roll(q, -1, 0) + np.roll(q, -2, 0)) / 5
            p = cv2.approxPolyDP(q.reshape(-1, 1, 2), 1.6, True).reshape(-1, 2)
            if cen[j][0] >= 68 and len(q) >= 5:               # a light that is an ellipse is drawn as one
                (ex, ey), (ew, eh), ang = cv2.fitEllipse(q)
                fit = np.zeros((hh, ww), np.uint8); cv2.ellipse(fit, ((ex, ey), (ew, eh), ang), 1, -1)
                own = np.zeros((hh, ww), np.uint8); cv2.fillPoly(own, [cnt_], 1)
                if (fit & own).sum() / max(1, (fit | own).sum()) > 0.86:
                    th = np.deg2rad(ang); n = 10 if ar > 60 * UP * UP else 8
                    p = np.array([[ex + ew / 2 * np.cos(t) * np.cos(th) - eh / 2 * np.sin(t) * np.sin(th), ey + ew / 2 * np.cos(t) * np.sin(th) + eh / 2 * np.sin(t) * np.cos(th)] for t in np.arange(n) * 2 * np.pi / n], np.float32)
            o = []
            for i in range(len(p)):
                u, v = p[i] - p[i - 1], p[(i + 1) % len(p)] - p[i]
                turn = np.arccos(np.clip(np.dot(u, v) / ((np.linalg.norm(u) * np.linalg.norm(v)) or 1), -1, 1))
                xy = [round(float(p[i][0] / UP + x0 - cx), 1), round(float(p[i][1] / UP + y0 - cy), 1)]   # from the iris's centre
                o.append(xy + [1] if turn > 1.0 else xy)
            sh = {'c': tone(j), 'a': int(ar / UP / UP), 'o': o}
            if cen[j][0] >= 68: sh['l'] = 1                   # a light: it sits on the eye's surface
            shapes.append(sh)
    shapes.sort(key=lambda r: (r.get('l', 0), -r['a']))
    eyedoc[nm] = {'x': cx, 'y': cy, 'rx': rx, 'ry': ry, 'base': tone(base), 'white': eye_white.get(nm, -1), 'shapes': shapes}

doc = {'w': W, 'h': H, 'cols': cols, 'regions': regions, 'lines': lines}
if eyedoc: doc['eyes'] = eyedoc
if ZOOM != 1:                                                    # back to the still's pixels
    back = lambda pts: [[round(q[0] / ZOOM + OX, 2), round(q[1] / ZOOM + OY, 2)] + q[2:] for q in pts]
    rel = lambda pts: [[round(q[0] / ZOOM, 2), round(q[1] / ZOOM, 2)] + q[2:] for q in pts]
    doc = {'w': W0, 'h': H0, 'cols': cols,
           'regions': [{**r, 'a': int(r['a'] / ZOOM / ZOOM), 'o': back(r['o']), **({'h': [back(h) for h in r['h']]} if 'h' in r else {})} for r in regions],
           'lines': [{**l, 'w': round(l['w'] / ZOOM, 2), 'p': back(l['p'])} for l in lines]}
    if eyedoc: doc['eyes'] = {nm: {**E, 'x': round(E['x'] / ZOOM + OX, 2), 'y': round(E['y'] / ZOOM + OY, 2), 'rx': round(E['rx'] / ZOOM, 2), 'ry': round(E['ry'] / ZOOM, 2),
                                   'shapes': [{**sh, 'a': int(sh['a'] / ZOOM / ZOOM), 'o': rel(sh['o'])} for sh in E['shapes']]} for nm, E in eyedoc.items()}
src = json.dumps(doc, separators=(',', ':'))
with open(a.out, 'w') as f:
    f.write('// Traced by engine/trace.py from a reference still (the still itself is not in the repo).\n')
    f.write('// %d paints in %d shapes, %d lines. Coordinates are the reference\'s pixels (%d × %d).\n' % (len(cols), len(regions), len(lines), W0, H0))
    f.write('(() => {\n    CelTrace.add(%s, %s);\n})();\n' % (json.dumps(a.name), src))

if a.preview:
    pv = np.full((H, W, 3), (205, 190, 200), np.uint8)
    hexbgr = lambda c: (int(c[5:7], 16), int(c[3:5], 16), int(c[1:3], 16))
    for r in regions:
        tmp = np.zeros((H, W), np.uint8)
        cv2.fillPoly(tmp, [np.array([q[:2] for q in r['o']], np.int32)], 1)
        for h in r.get('h', []): cv2.fillPoly(tmp, [np.array([q[:2] for q in h], np.int32)], 0)
        pv[tmp == 1] = hexbgr(cols[r['c']])
    for nm, E in eyedoc.items():
        ctr = (int(round(E['x'] * 16)), int(round(E['y'] * 16)))
        cv2.ellipse(pv, ctr, (int(E['rx'] * 16), int(E['ry'] * 16)), 0, 0, 360, hexbgr(E['base']), -1, cv2.LINE_AA, 4)
        for sh in E['shapes']: cv2.fillPoly(pv, [np.array([[(q[0] + E['x']) * 16, (q[1] + E['y']) * 16] for q in sh['o']], np.int32)], hexbgr(sh['c']), cv2.LINE_AA, 4)
        cv2.ellipse(pv, ctr, (int(E['rx'] * 16), int(E['ry'] * 16)), 0, 0, 360, (43, 38, 51), 2, cv2.LINE_AA, 4)
    for l in lines: cv2.polylines(pv, [np.array([q[:2] for q in l['p']], np.int32)], False, hexbgr(l.get('c', '#33262b')), max(1, int(round(l['w'] * 0.8))), cv2.LINE_AA)
    cv2.imwrite(a.preview, pv)
npts = sum(len(r['o']) + sum(len(h) for h in r.get('h', [])) for r in regions) + sum(len(l['p']) for l in lines)
print('%s: %d paints, %d shapes, %d lines, %d points, %d KB' % (a.name, len(cols), len(regions), len(lines), npts, len(src) // 1024))
if '--verbose' in sys.argv:
    for i, c in enumerate(cols): print(' ', i, c, int((L == i).sum()))
