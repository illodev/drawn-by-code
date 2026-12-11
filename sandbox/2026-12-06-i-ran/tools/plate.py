#!/usr/bin/env python3
"""Trace a shot's whole reference still into a plate: layers of flat paint the film draws and moves.

A plate is the still as a drawing: every layer is a stack of closed shapes of one colour each
(vtracer's stacked trace of the still, its grain taken off first), cut to the layer's outline. What has no
edge on the still (a sky's gradient, a lamp's glow, an aurora, a wall in soft light) cannot be traced as
flat shapes: it is kept as smooth fields, a grid of colours each, that those shapes are painted from.
The background is one layer, painted in behind whatever stands in front of it; the figures are
another (found by an anime segmentation model, corrected by hand where it misses); anything that
has to move on its own (a head, an arm, a train, a cloud) is split off as a layer of its own.
cast/plate.js decodes the file and paints it.

  python3 tools/plate.py ref.png out.js --name 010
      [--fig auto|none]                  the figures' layer `fig`: the model's cut (default), or none (a landscape)
      [--add "x,y;x,y;..."] ...          polygons that are figure whatever the model says
      [--sub "x,y;x,y;..."] ...          polygons that are not
      [--only "x,y;x,y;..."] ...         the figure is only what the model found inside these
      [--grow 2]                         the cut grown by this many pixels, so the outline stays with the figure
      [--split name:"x,y;..."] ...       the part of `fig` inside the polygon is a layer of its own, in front of it;
                                         `fig` goes on under it (painted in from its own colours)
      [--layer name:"x,y;..."] ...       a region of the still as a layer of its own, in front of the background
                                         (a train, a cloud, a sign); the background is painted in behind it
      [--wand name:"x,y,tol" ...]        the same, the region flooded by colour from a point
      [--detail bg=4,8,10,1 fig=4,8,10,2]  per layer: vtracer's filter_speckle, color_precision, layer_difference,
                                         and the enlargement the layer is traced at (default: those; a layer
                                         without its own takes fig's). Figures are traced at twice their size:
                                         at their own, the lines of a face (a mouth, the lashes, a nostril) are
                                         one or two pixels wide and the tracer drops or breaks them. A background
                                         with lettering or far figures can take 2 as well; more detail is a
                                         heavier file
      [--overlay out.jpg]                the layers tinted over the still, to check the cut before anything else
      [--mask-in dir] [--mask-out dir]   read / write the model's raw cut as <name>.png (the model takes seconds to load)
      [--mask-zoom x,y,w,h[,z]]          the model's cut made on that part of the still enlarged z times (4): a figure
                                         small in the frame, which the model does not find at the still's size
      [--figures-cut 1]                  in the figures file the cut is this many pixels INSIDE the model's edge (the
                                         plate's own is --grow outside it): on another set a rim of the still's
                                         background shows as a pale line round the figure
      [--figures-sub "x,y;...[@x,y]"] ... in the figures file, not figure: a piece of the still's set the model took
                                         with it (a poster behind the hair). With @x,y only what is unlike the paint
                                         at that point goes (the polygon may then run over the hair it lies against);
                                         with !x,y instead, only what is like the paint at that point (the set's own)
      [--figures out2.js]                also write the figures alone (`fig` and what is split off it): what the film
                                         takes from a still, played in a set drawn in code (Plate.cel)

A plate's whole command is kept beside it, one option a line, and run with
  python3 tools/plate.py @sandbox/2026-12-06-i-ran/plates/010.args

Coordinates are the still's pixels. Needs: opencv-python-headless numpy vtracer "rembg[cpu]".
"""
import sys, os, re, base64, shlex, argparse
import numpy as np, cv2

UNIT = 4  # coordinates are stored in quarters of a pixel


def recipe(path):
    out = []
    for line in open(path):
        line = line.strip()
        if line and not line.startswith('#'):
            out += shlex.split(line, comments=True)
    return out


def poly(s):
    return np.array([[float(v) for v in p.split(',')[:2]] for p in s.split(';') if p.strip()], np.float32)


def fill(shape, polys):
    m = np.zeros(shape, np.uint8)
    for p in polys:
        cv2.fillPoly(m, [np.round(p).astype(np.int32)], 255)
    return m > 0


def model_cut(img, name, a):
    """The figures, as the anime segmentation model sees them (isnet-anime through rembg)."""
    # (--mask-zoom: a figure too small in the frame for the model to find is cut on its own part of
    # the still, enlarged: the model sees it at the size of a close shot and cuts it as cleanly)
    zoom = [int(v) for v in a.mask_zoom.split(',')] if a.mask_zoom else None
    file = f'{name}-zoom.png' if zoom else f'{name}.png'
    if a.mask_in and os.path.exists(f'{a.mask_in}/{file}'):
        return cv2.imread(f'{a.mask_in}/{file}', 0)
    os.environ.setdefault('U2NET_HOME', os.path.expanduser('~/.u2net'))
    from rembg import new_session, remove
    from PIL import Image
    cut = lambda im: np.array(remove(Image.fromarray(cv2.cvtColor(im, cv2.COLOR_BGR2RGB)), session=new_session('isnet-anime'), only_mask=True))
    if zoom:
        x, y, w, h = zoom[:4]
        z = zoom[4] if len(zoom) > 4 else 4
        m = np.zeros(img.shape[:2], np.uint8)
        m[y:y + h, x:x + w] = cv2.resize(cut(cv2.resize(img[y:y + h, x:x + w], (w * z, h * z), interpolation=cv2.INTER_LANCZOS4)), (w, h), interpolation=cv2.INTER_AREA)
    else:
        m = cut(img)
    out = a.mask_out or (a.mask_in if zoom else None)
    if out:
        os.makedirs(out, exist_ok=True)
        cv2.imwrite(f'{out}/{file}', m)
    return m


def specks(mask, least=500, holes=None):
    """Drop the islands smaller than `least` pixels and fill the holes smaller than `holes` (`least` if not given)."""
    for inv in (False, True):
        m = (~mask if inv else mask).astype(np.uint8)
        n, lab, st, _ = cv2.connectedComponentsWithStats(m, connectivity=8)
        small = np.isin(lab, [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] < (holes if inv and holes is not None else least)])
        mask = mask | small if inv else mask & ~small
    return mask


def spread(img, mask):
    """Every pixel outside the mask takes the colour of the nearest pixel inside it."""
    if not mask.any():
        return img.copy()
    _, lab = cv2.distanceTransformWithLabels((~mask).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    table = np.zeros((int(lab.max()) + 1, 3), img.dtype)
    table[lab[mask]] = img[mask]
    return table[lab]


NUM = re.compile(r'[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?')


def subpaths(d):
    """An SVG path as [[start, [segment, ...]], ...], absolute: a segment is ('L', x, y) or ('C', x1, y1, x2, y2, x, y)."""
    out, cur, x, y = [], None, 0.0, 0.0
    for cmd, body in re.findall(r'([MmLlCcHhVvZz])([^MmLlCcHhVvZz]*)', d):
        v = [float(n) for n in NUM.findall(body)]
        rel = cmd.islower()
        c = cmd.upper()
        if c == 'M':
            for i in range(0, len(v), 2):
                x, y = (x + v[i], y + v[i + 1]) if rel else (v[i], v[i + 1])
                if i == 0:
                    cur = [(x, y), []]
                    out.append(cur)
                else:
                    cur[1].append(('L', x, y))
        elif c == 'L':
            for i in range(0, len(v), 2):
                x, y = (x + v[i], y + v[i + 1]) if rel else (v[i], v[i + 1])
                cur[1].append(('L', x, y))
        elif c == 'H':
            for n in v:
                x = x + n if rel else n
                cur[1].append(('L', x, y))
        elif c == 'V':
            for n in v:
                y = y + n if rel else n
                cur[1].append(('L', x, y))
        elif c == 'C':
            for i in range(0, len(v), 6):
                p = [(x + v[i + j], y + v[i + j + 1]) if rel else (v[i + j], v[i + j + 1]) for j in (0, 2, 4)]
                cur[1].append(('C', *p[0], *p[1], *p[2]))
                x, y = p[2]
        elif c == 'Z' and cur:
            x, y = cur[0]
    return out


class Bytes:
    def __init__(self):
        self.b = bytearray()

    def u(self, v):
        v = int(v)
        while True:
            if v < 128:
                self.b.append(v)
                return
            self.b.append((v & 127) | 128)
            v >>= 7

    def z(self, v):
        v = int(v)
        self.u((v << 1) ^ (v >> 63))

    def text(self):
        return base64.b64encode(bytes(self.b)).decode()


def q(v):
    return int(round(v * UNIT))


def encode_paths(items):
    """[(rgb, subpaths)] as bytes: colour, subpaths; a subpath is its start, then runs of lines and of curves, each from the last point."""
    B = Bytes()
    B.u(len(items))
    for (r, g, b), subs in items:
        B.b += bytes([r, g, b])
        B.u(len(subs))
        for (sx, sy), segs in subs:
            px, py = q(sx), q(sy)
            B.z(px), B.z(py)
            i = 0
            while i < len(segs):
                j = i
                while j < len(segs) and segs[j][0] == segs[i][0]:
                    j += 1
                curve = segs[i][0] == 'C'
                B.u(((j - i) << 1) | (1 if curve else 0))
                for s in segs[i:j]:
                    pts = [q(n) for n in s[1:]]
                    for k in range(0, len(pts), 2):
                        B.z(pts[k] - px), B.z(pts[k + 1] - py)
                    px, py = pts[-2], pts[-1]
                i = j
            B.u(0)
    return B.text()


def encode_polys(polys):
    B = Bytes()
    B.u(len(polys))
    for p in polys:
        B.u(len(p))
        px = py = 0
        for x, y in p:
            B.z(q(x) - px), B.z(q(y) - py)
            px, py = q(x), q(y)
    return B.text()


def outline(mask):
    """A mask's edge as polygons, holes included (painted with the even-odd rule)."""
    cs, _ = cv2.findContours(mask.astype(np.uint8), cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    out = []
    for c in cs:
        if len(c) >= 8:
            p = cv2.approxPolyDP(c, 0.45, True)[:, 0, :]
            if len(p) >= 3:
                out.append(p.astype(float) + 0.5)
    return out


def trace(img, box, detail):
    """vtracer's stacked trace of a box of the image: [(rgb, subpaths)] in the still's coordinates.
    detail: filter_speckle, color_precision, layer_difference and, optionally, the enlargement the box is
    traced at (2: a line one pixel wide is two wide for the tracer, and comes through whole)."""
    import vtracer
    x0, y0, x1, y1 = box
    crop = np.ascontiguousarray(img[y0:y1, x0:x1])
    speckle, precision, diff = detail[:3]
    up = detail[3] if len(detail) > 3 else 1
    if up != 1:
        crop = cv2.resize(crop, None, fx=up, fy=up, interpolation=cv2.INTER_CUBIC)
    rgba = cv2.cvtColor(crop, cv2.COLOR_BGR2RGBA).tobytes()
    svg = vtracer.Config(hierarchical='stacked', mode='spline', path_precision=2, filter_speckle=speckle, color_precision=precision, layer_difference=diff).convert_pixels(rgba, crop.shape[1], crop.shape[0])
    items = []
    for tag in re.findall(r'<path[^>]*>', svg):
        d = re.search(r' d="([^"]*)"', tag).group(1)
        col = re.search(r'fill="#([0-9a-fA-F]{6})"', tag).group(1)
        tr = re.search(r'translate\(([-\d.]+)[ ,]([-\d.]+)\)', tag)
        ox, oy = (float(tr.group(1)), float(tr.group(2))) if tr else (0.0, 0.0)
        subs = [(((sx + ox) / up + x0, (sy + oy) / up + y0), [(s[0], *[(n + (ox if k % 2 == 0 else oy)) / up + (x0 if k % 2 == 0 else y0) for k, n in enumerate(s[1:])]) for s in segs]) for (sx, sy), segs in subpaths(d)]
        items.append((tuple(int(col[i:i + 2], 16) for i in (0, 2, 4)), subs))
    return items


def on_top(items, box):
    """Which shape is painted last at every pixel of the box (-1: none); curves taken as their chords."""
    x0, y0, x1, y1 = box
    idx = np.full((y1 - y0, x1 - x0), -1, np.int32)
    for i, (_, subs) in enumerate(items):
        cv2.fillPoly(idx, [np.round(np.array([s0] + [(s[-2], s[-1]) for s in segs]) - (x0, y0)).astype(np.int32) for s0, segs in subs], i)
    return idx


def fields(items, pic, box, step=10, most=8, least=2500):
    """A traced shape is one flat colour, and what has no edge has nothing to trace: a sky's gradient comes
    out as one shape of its mean colour or as bands, a lamp's glow as lumps. So every shape is measured again
    on the picture where it shows, against its flat colour and against the picture's smooth field (the
    picture blurred, its edges left out): where the field is much the closer of the two, the shape is painted
    with the field. A field is a grid of colours, one every `step` pixels, over one stretch of the picture
    that no edge crosses (a sky is one, a wall in soft light another: they do not bleed into each other).
    Returns ([{ box: [x0, y0, cols, rows], step, grid }], { shape index: field index })."""
    x0, y0, x1, y1 = box
    idx = on_top(items, box)
    tgt = pic[y0:y1, x0:x1].astype(np.float32)
    g = cv2.GaussianBlur(tgt, (0, 0), 1.0)
    edge = np.sqrt(cv2.Sobel(g, cv2.CV_32F, 1, 0, ksize=3) ** 2 + cv2.Sobel(g, cv2.CV_32F, 0, 1, ksize=3) ** 2).max(axis=2) / 8  # levels a pixel
    sig = step * 0.6

    def smooth(mask):
        w = mask.astype(np.float32)
        den = cv2.GaussianBlur(w, (0, 0), sig)
        f = cv2.GaussianBlur(tgt * w[..., None], (0, 0), sig) / np.maximum(den, 1e-4)[..., None]
        return f, den

    f0, _ = smooth(edge < 3.0)
    seen = idx >= 0
    lab = idx[seen]
    n = len(items)
    flat = np.array([it[0][::-1] for it in items], np.float32)
    count = np.bincount(lab, minlength=n)
    e_flat = np.bincount(lab, weights=np.abs(tgt[seen] - flat[lab]).mean(axis=1), minlength=n) / np.maximum(count, 1)
    e_soft = np.bincount(lab, weights=np.abs(tgt[seen] - f0[seen]).mean(axis=1), minlength=n) / np.maximum(count, 1)
    soft = (count >= 12) & (e_flat >= 1.2) & (e_soft <= 0.6 * e_flat)
    if not soft.any():
        return [], {}
    # the stretches: the soft shapes' pixels, cut apart wherever an edge runs
    softpix = np.zeros(idx.shape, bool)
    softpix[seen] = soft[lab]
    k, comp, stats, _ = cv2.connectedComponentsWithStats((softpix & (edge < 6.0)).astype(np.uint8), connectivity=4)
    owner = {}
    sel = softpix & (comp > 0)
    pairs, votes = np.unique(np.stack([idx[sel], comp[sel]]), axis=1, return_counts=True)
    for (i, c), v in sorted(zip(pairs.T.tolist(), votes.tolist()), key=lambda r: r[1]):
        owner[i] = c    # the stretch most of the shape lies in
    if not owner:
        return [], {}
    area = np.bincount(np.array(list(owner.values()), np.int64), weights=count[np.array(list(owner.keys()), np.int64)], minlength=k)
    keep = [c for c in np.argsort(-area)[:most] if area[c] >= least]
    out, which = [], {}
    for c in keep:
        mine = np.array([i for i, o in owner.items() if o == c], np.int64)
        m = np.isin(idx, mine)
        ys, xs = np.nonzero(m)
        bx0, by0 = max(0, xs.min() // step * step - step), max(0, ys.min() // step * step - step)
        cols, rows = -(-(xs.max() + 1 + step - bx0) // step), -(-(ys.max() + 1 + step - by0) // step)
        f, den = smooth(m & (edge < 6.0))
        f = spread(f, den > 0.08)
        pad = cv2.copyMakeBorder(f, 0, max(0, by0 + rows * step - f.shape[0]), 0, max(0, bx0 + cols * step - f.shape[1]), cv2.BORDER_REPLICATE)
        grid = cv2.resize(pad[by0:by0 + rows * step, bx0:bx0 + cols * step], (int(cols), int(rows)), interpolation=cv2.INTER_AREA)
        for i in mine:
            which[int(i)] = len(out)
        out.append({'box': [int(bx0 + x0), int(by0 + y0), int(cols), int(rows)], 'step': step, 'grid': np.clip(np.round(grid[..., ::-1]), 0, 255).astype(np.uint8)})
    return out, which


def encode_fields(fs, which):
    B = Bytes()
    for k in range(len(fs)):
        mine = sorted(i for i, f in which.items() if f == k)
        B.u(len(mine))
        last = 0
        for i in mine:
            B.u(i - last)
            last = i
    return ("[" + ', '.join(f"{{ box: [{', '.join(str(v) for v in f['box'])}], step: {f['step']}, rgb: '{base64.b64encode(f['grid'].tobytes()).decode()}' }}" for f in fs) + "]", B.text())


def main():
    argv = sys.argv[1:]
    if argv and argv[0].startswith('@'):
        argv = recipe(argv[0][1:]) + argv[1:]
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('ref'), ap.add_argument('out')
    ap.add_argument('--name', required=True)
    ap.add_argument('--fig', default='auto', choices=['auto', 'none'])
    for o in ('--add', '--sub', '--only', '--split', '--layer', '--wand', '--detail', '--figures-sub'):
        ap.add_argument(o, action='append', nargs='+', default=[])
    ap.add_argument('--grow', type=int, default=2)
    ap.add_argument('--figures-cut', type=int, default=1)
    ap.add_argument('--overlay'), ap.add_argument('--mask-in'), ap.add_argument('--mask-out'), ap.add_argument('--figures')
    ap.add_argument('--mask-zoom')
    a = ap.parse_args(argv)
    flat = lambda xs: [v for x in xs for v in x]
    named = lambda xs: [(s.split(':', 1)[0], s.split(':', 1)[1]) for s in flat(xs)]

    src = cv2.imread(a.ref)
    assert src is not None, a.ref
    H, W = src.shape[:2]
    # the still's grain and paper come off before tracing (the film lays its own): edges stay
    # (gently: a line one or two pixels wide and a smile's stroke must come through. A wider or stronger
    # filter takes them for grain: the first plates lost every mouth, lash and wire to it.)
    img = cv2.bilateralFilter(cv2.bilateralFilter(src, 7, 11, 4), 7, 11, 4)
    detail = {'bg': (4, 8, 10, 1), 'fig': (4, 8, 10, 2)}
    for s in flat(a.detail):
        k, v = s.split('=')
        detail[k] = tuple(int(n) for n in v.split(','))

    # ---- the layers' masks, back to front. A layer is { mask, parent }: a split part's parent goes on under it.
    layers = {}
    if a.fig == 'auto':
        m = model_cut(src, a.name, a) > 128
        if a.only:
            m &= fill((H, W), [poly(s) for s in flat(a.only)])
        m = specks(m)
        if a.grow:
            m = cv2.dilate(m.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * a.grow + 1,) * 2)) > 0
        m |= fill((H, W), [poly(s) for s in flat(a.add)])
        m &= ~fill((H, W), [poly(s) for s in flat(a.sub)])
        layers['fig'] = {'mask': m, 'parent': None}
    elif a.add:
        layers['fig'] = {'mask': fill((H, W), [poly(s) for s in flat(a.add)]) & ~fill((H, W), [poly(s) for s in flat(a.sub)]), 'parent': None}
    for name, s in named(a.layer):
        m = fill((H, W), [poly(p) for p in s.split('|')])
        for L in layers.values():
            L['mask'] &= ~m
        layers[name] = {'mask': layers.get(name, {'mask': np.zeros((H, W), bool)})['mask'] | m, 'parent': None}
    for name, s in named(a.wand):
        m = np.zeros((H, W), bool)
        for p in s.split('|'):
            x, y, tol = [float(v) for v in p.split(',')]
            ff = np.zeros((H + 2, W + 2), np.uint8)
            cv2.floodFill(img.copy(), ff, (int(x), int(y)), 0, (tol,) * 3, (tol,) * 3, 8 | cv2.FLOODFILL_MASK_ONLY | cv2.FLOODFILL_FIXED_RANGE | (255 << 8))
            m |= ff[1:-1, 1:-1] > 0
        m = cv2.dilate(m.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
        for L in layers.values():
            L['mask'] &= ~m
        layers[name] = {'mask': layers.get(name, {'mask': np.zeros((H, W), bool)})['mask'] | m, 'parent': None}
    for name, s in named(a.split):
        parent = 'fig'
        if '<' in name:
            name, parent = name.split('<')
        m = fill((H, W), [poly(p) for p in s.split('|')]) & layers[parent]['mask']
        layers[parent]['mask'] &= ~m
        layers[name] = {'mask': m, 'parent': parent}
    layers = {k: v for k, v in layers.items() if v['mask'].any()}

    # ---- every layer's picture: its own pixels, and painted in where a layer in front covers it
    front = np.zeros((H, W), bool)
    for L in layers.values():
        front |= L['mask']
    hole = cv2.dilate(front.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
    bg = cv2.inpaint(img, hole, 5, cv2.INPAINT_TELEA) if front.any() else img
    out = {'bg': {'box': [0, 0, W, H], 'paths': trace(bg, (0, 0, W, H), detail['bg'])}}
    out['bg']['fields'] = fields(out['bg']['paths'], bg, (0, 0, W, H))
    for name, L in layers.items():
        kids = np.zeros((H, W), bool)
        for k in layers.values():
            if k['parent'] == name:
                kids |= k['mask']
        clip = L['mask'] | kids
        pic = spread(img, L['mask'])
        if kids.any():  # what a part in front hides: this layer's own colours, softened; beside the cut the still's
            soft = cv2.GaussianBlur(pic, (0, 0), 3)   # own pixels go on a little way, so the cut does not show as a seam
            pic[kids] = soft[kids]
            near = kids & (cv2.dilate(L['mask'].astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (21, 21))) > 0)
            pic[near] = img[near]
        ys, xs = np.nonzero(clip)
        box = [max(0, int(xs.min()) - 14), max(0, int(ys.min()) - 14), min(W, int(xs.max()) + 15), min(H, int(ys.max()) + 15)]
        # away from the layer the picture is one flat colour: nothing to trace there (a dozen pixels away: a
        # traced edge is a smoothed curve, and nearer than that the flat colour leaks in along the cut)
        far = cv2.dilate(clip.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (25, 25))) == 0
        pic[far] = np.median(img[L['mask']], axis=0).astype(np.uint8)
        if os.environ.get('PLATE_DEBUG'):
            cv2.imwrite(f"{os.environ['PLATE_DEBUG']}/{a.name}-{name}.png", pic)
        out[name] = {'box': box, 'paths': trace(pic, box, detail.get(name, detail['fig'])), 'clip': outline(clip), 'parent': L['parent']}
        out[name]['fields'] = fields(out[name]['paths'], pic, box)

    if a.overlay:
        ov = (img * 0.45).astype(np.uint8)
        tints = [(80, 200, 255), (255, 160, 80), (120, 255, 120), (255, 110, 220), (90, 120, 255), (255, 255, 110)]
        for i, (name, L) in enumerate(layers.items()):
            t = np.array(tints[i % len(tints)], float)
            ov[L['mask']] = (img[L['mask']] * 0.6 + t * 0.4).astype(np.uint8)
            ys, xs = np.nonzero(L['mask'])
            cv2.putText(ov, name, (int(xs.min()), max(24, int(ys.min()) - 6)), cv2.FONT_HERSHEY_SIMPLEX, 0.9, tints[i % len(tints)], 2)
        for x in range(0, W, 100):
            cv2.line(ov, (x, 0), (x, H), (255, 255, 255) if x % 500 == 0 else (150, 150, 150), 1)
            cv2.putText(ov, str(x), (x + 3, 14), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (255, 255, 255), 1)
        for y in range(0, H, 100):
            cv2.line(ov, (0, y), (W, y), (255, 255, 255) if y % 500 == 0 else (150, 150, 150), 1)
            cv2.putText(ov, str(y), (3, y - 3), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (255, 255, 255), 1)
        cv2.imwrite(a.overlay, ov, [cv2.IMWRITE_JPEG_QUALITY, 88])

    # ---- the file
    def emit(path, order, what, clips=None):
        parts, total = [], 0
        for name in order:
            L = out[name] if not clips else {**out[name], 'clip': clips[name]}
            f = [f"box: [{', '.join(str(v) for v in L['box'])}]"]
            if L.get('parent'):
                f.append(f"parent: '{L['parent']}'")
            if 'clip' in L:
                f.append(f"clip: '{encode_polys(L['clip'])}'")
            if L.get('fields') and L['fields'][0]:
                fs, soft = encode_fields(*L['fields'])
                f.append(f"fields: {fs}")
                f.append(f"soft: '{soft}'")
            f.append(f"n: {len(L['paths'])}")
            f.append(f"paths: '{encode_paths(L['paths'])}'")
            total += len(L['paths'])
            parts.append(f"        {name}: {{ {', '.join(f)} }},")
        rel = os.path.relpath(a.out, os.path.join(os.path.dirname(os.path.abspath(a.out)), '..', '..', '..')) if 'sandbox' in os.path.abspath(a.out) else a.out
        js = (f"// Plate {a.name}: {what} by tools/plate.py (the still is private, not in the\n"
              f"// repo). Layers back to front: {', '.join(order)}. Made from {os.path.splitext(rel)[0]}.args; painted by cast/plate.js.\n"
              f"Plate.add('{a.name}', {{\n    w: {W}, h: {H}, unit: {UNIT}, order: [{', '.join(repr(n) for n in order)}],\n    layers: {{\n" + '\n'.join(parts) + "\n    },\n});\n")
        open(path, 'w').write(js)
        return js, total

    order = ['bg'] + list(layers.keys())
    js, total = emit(a.out, order, "the shot's reference still traced whole")
    if a.figures:
        # the figures alone (`fig` and what is split off it): what the film takes from a still. The set
        # is drawn in code; a still's set is its standard for look, never its source.
        def figure(name):
            while name and name != 'fig':
                name = layers[name]['parent']
            return name == 'fig'
        fo = [n for n in layers if figure(n)]
        # their cut, for a set that is not the still's: inside the model's edge (the frame's own edges
        # are not an edge of the figure: a leg that runs off the still runs off the frame), and
        # without the pieces of the still's set named in --figures-sub
        whole = np.zeros((H, W), bool)
        for n in fo:
            whole |= layers[n]['mask']
        r = (a.grow if a.fig == 'auto' else 0) + a.figures_cut
        tight = cv2.erode(whole.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1,) * 2), borderType=cv2.BORDER_CONSTANT, borderValue=1) > 0 if r > 0 else whole
        # (the model's own pinholes are filled before the cuts, and after them only their crumbs: a gap
        # between a chin, a can and a collar is a hole of two hundred pixels, and filling "small holes"
        # after the cut put the set's paint back in it without a word)
        tight = specks(tight)
        for sp in flat(a.figures_sub):
            pol, sep, at = sp.partition('@') if '@' in sp else sp.partition('!')
            m = fill((H, W), [poly(q) for q in pol.split('|')])
            if at:
                x, y = [int(float(v)) for v in at.split(',')]
                like = np.abs(img.astype(np.int32) - np.median(img[y - 2:y + 3, x - 2:x + 3].reshape(-1, 3), axis=0)).sum(2) < 70
                if sep == '@':     # only what is unlike the figure's paint there goes
                    m &= ~(cv2.morphologyEx(like.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)) > 0)
                else:              # only what is like the set's paint there goes
                    m &= cv2.dilate(like.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
            tight &= ~m
        tight = specks(tight, holes=24)
        clips = {}
        for n in fo:
            kids = np.zeros((H, W), bool)
            for k in layers.values():
                if k['parent'] == n:
                    kids |= k['mask']
            clips[n] = outline((layers[n]['mask'] | kids) & tight)
        fjs, fn = emit(a.figures, fo, "the figures of the shot's reference still, traced", clips)
        print(f"{a.name}: figures {', '.join(fo)} · {fn} shapes · {len(fjs) / 1e6:.2f} MB → {a.figures}")
    soft = sum(len(out[n]['fields'][1]) for n in order)
    print(f"{a.name}: {soft} shapes painted from {sum(len(out[n]['fields'][0]) for n in order)} smooth fields")
    print(f"{a.name}: layers {', '.join(f'{n} {len(out[n]['paths'])}' for n in order)} · {total} shapes · {len(js) / 1e6:.2f} MB → {a.out}")


if __name__ == '__main__':
    main()
