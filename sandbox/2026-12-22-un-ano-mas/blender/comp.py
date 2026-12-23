# The edit's darkroom: plates (separate lights, linear) + live flames + ink + lens → film. Everything is a function of t.
import os, math, json, glob
import numpy as np, cv2
import PyOpenColorIO as ocio
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); EXP = os.path.dirname(HERE); ROOT = os.path.dirname(os.path.dirname(EXP))
CAM_D, CAM_Z, REF, Y = 2.4, .24, -.0425, -.035
KNEE, GLASS = .12, .29
VIEWS = {'C': (.210, 0, .055), 'E': (.505, 0, -.030), 'F': (.090, 0, -.1153), 'R': (.210, 0, .0133), 'I': (.044, 0, .0790)}


def proj(x, y, z): k = (CAM_D + REF) / (CAM_D + y); return x * k, CAM_Z + (z - CAM_Z) * k


def _cfg():
    import site
    p = next(q for d in site.getsitepackages() for q in glob.glob(os.path.join(d, 'bpy/*/datafiles/colormanagement/config.ocio')))
    return ocio.Config.CreateFromFile(p)


class Tone:
    # the same film curve Blender shows (AgX), baked to a cube once: a frame costs a lookup
    def __init__(s, look='AgX - Medium High Contrast', N=64):
        c = _cfg(); v = ocio.LegacyViewingPipeline(); dv = ocio.DisplayViewTransform(src='scene_linear', display='sRGB', view='AgX'); v.setDisplayViewTransform(dv)
        v.setLooksOverrideEnabled(True); v.setLooksOverride(look); s.cpu = v.getProcessor(c, c.getCurrentContext()).getDefaultCPUProcessor()

    def __call__(s, lin, sat=1.0):
        a = np.ascontiguousarray(lin.astype(np.float32)); s.cpu.applyRGB(a)
        if sat != 1: l = a @ np.array([.2126, .7152, .0722], np.float32); a = l[..., None] + (a - l[..., None]) * np.float32(sat)
        return np.clip(a, 0, 1)


def noise1(t, seed):
    i = math.floor(t); f = t - i; f = f * f * (3 - 2 * f); h = lambda k: math.modf(math.sin((k + seed * 57.31) * 127.1) * 43758.5453)[0]; return h(i) * (1 - f) + h(i + 1) * f


def flame_state(t, seed=0):
    # how the flame breathes: slow sway, small quick shivers, never a step
    n = lambda f, k: noise1(t * f, seed * 10 + k)
    return dict(h=1 + .045 * n(1.7, 1) + .025 * n(5.1, 2), lean=.05 * n(.9, 3) + .03 * n(2.9, 4), wob=.018 * n(3.7, 5), gain=1 + .055 * n(1.7, 1) + .035 * n(6.3, 6))


PROF = np.array([(0, .02), (.05, .21), (.12, .37), (.22, .515), (.33, .59), (.43, .60), (.54, .535), (.66, .40), (.78, .25), (.88, .13), (.95, .055), (1, 0)])
_z = np.linspace(0, 1, 512); _r = np.interp(_z, PROF[:, 0], PROF[:, 1]); _r = np.convolve(np.pad(_r, 24, mode='reflect', reflect_type='odd'), np.hanning(49) / np.hanning(49).sum(), 'valid')[:512]; RAD = np.maximum(_r, 0)
sm = lambda a, b, x: (lambda u: u * u * (3 - 2 * u))(np.clip((x - a) / (b - a), 0, 1))


RAMP = np.array([(0, 1.0, .58, .20), (.22, 1.0, .70, .27), (.48, 1.0, .82, .38), (.74, 1.0, .925, .62), (1, 1.0, .985, .86)])


def _body(img, cam, x, h, st, size):
    # one flame's own pixels: across (q, -1…1), up (v, 0…1), and where they go in the frame
    H_, W_ = img.shape[:2]; vw, cx, cz = cam; ppm = W_ / vw; X, Z = proj(x + .0004, Y, h + .0012); FH = .0335 * size * st['h']; FR = .0110 * size * (1 + .3 * (1 - st['h']))
    px, py = (X - cx) * ppm + W_ / 2, H_ / 2 - (Z - cz) * ppm; ss = 2 if ppm > 3500 else 4; hw, hh = int(.013 * size * ppm) + 6, int(FH * ppm * 1.12) + 6
    x0, y0 = int(px) - hw, int(py) - hh; n, m = hw * 2, hh + 12; yy, xx = np.mgrid[0:m * ss, 0:n * ss].astype(np.float32); u = (x0 + (xx + .5) / ss - px) / ppm; v = (py - (y0 + (yy + .5) / ss)) / ppm / FH
    vc = np.clip(v, 0, 1); R = np.interp(vc, _z, RAD) * FR + 1e-7; ctr = (st['lean'] * vc ** 1.8 + st['wob'] * np.sin(vc * 5.5) * vc) * FH + .0006 * np.exp(-((vc - .1) / .15) ** 2)
    q = (u - ctr) / R; inside = (np.abs(q) < 1) & (v > 0) & (v < 1); ch = np.sqrt(np.maximum(0, 1 - q * q)) * inside
    ya, yb, xa, xb = max(0, y0), min(H_, y0 + m), max(0, x0), min(W_, x0 + n); down = lambda a: a.reshape(m, ss, n, ss, -1).mean((1, 3))
    return q, vc, ch, (u, v * FH), down, (slice(ya, yb), slice(xa, xb)), (slice(ya - y0, yb - y0), slice(xa - x0, xb - x0))


def flame_glow(lin, cam, x, h, st, size=1.0, power=1.0):
    # its energy, in linear light: only there so that the lens has something to bloom with
    q, vc, ch, _, down, F, L = _body(lin, cam, x, h, st, size); d = ch ** 1.15 * sm(.05, .42, vc) * (1 - .45 * sm(.72, 1.0, vc)); lin[F] += down(d[..., None] * np.array([1.0, .52, .125], np.float32) * 5.2 * power)[L]


def flame_paint(img, cam, x, h, st, size=1.0, a=1.0):
    # the flame as film shows it, laid on the developed frame: blue and clear at the wick, orange at the edge, pale gold in the heart
    q, vc, ch, (du, dv), down, F, L = _body(img, cam, x, h, st, size); wick = np.exp(-(q / .55) ** 2) * (1 - sm(.10, .34, vc))
    heat = np.clip(ch ** 1.35 * (1 - .55 * wick) * (.35 + .65 * sm(.02, .34, vc)) * (1 - .42 * sm(.62, 1.0, vc)) * 1.08, 0, 1); col = np.stack([np.interp(heat, RAMP[:, 0], RAMP[:, k]) for k in (1, 2, 3)], -1)
    al = np.clip(ch ** 1.05 * 1.12, 0, 1) * (.18 + .82 * sm(.02, .30, vc)) * (1 - .45 * wick); blue = (1 - sm(.03, .17, vc)) * np.clip(np.abs(q), 0, 1) ** 1.5 * (ch > 0); col = col * (1 - .75 * blue[..., None]) + np.array([.42, .55, 1.0]) * .75 * blue[..., None]; al = np.maximum(al, blue * .38 * np.minimum(1, ch * 3))
    uw = np.interp(dv, (-.0012, .0008, .0030, .0052), (-.0004, -.0004, -.00005, .0007)); wk = (.88 * np.exp(-((du - uw) / .00058) ** 4) * sm(-.0015, -.0010, dv) * (1 - sm(.0048, .0056, dv)))[..., None]      # the wick is drawn back over the glow, charred, and only its end glows
    em = np.exp(-((du - .0006) / .00050) ** 2 - ((dv - .0048) / .0008) ** 2)[..., None]; col = col * (1 - wk) + np.array([.13, .070, .050]) * wk; col = col * (1 - em) + np.array([1.0, .45, .12]) * em; al = np.maximum(np.maximum(al, wk[..., 0]), .92 * em[..., 0])
    aa = np.maximum(al * a, wk[..., 0] * min(1, 5 * a)); A = down(aa[..., None].astype(np.float32)); K = down((col * aa[..., None]).astype(np.float32)); A, K = (cv2.GaussianBlur(z.reshape(z.shape[0], z.shape[1], -1), (0, 0), 1.15 * max(.5, img.shape[1] / 1080)) for z in (A, K)); A = A.reshape(*A.shape[:2], 1); img[F] = img[F] * (1 - A[L]) + K[L]


def bloom(lin, k=.055):
    # what a lens does with a flame: a tight glow and a wide one
    H_, W_ = lin.shape[:2]; b = np.minimum(np.maximum(lin - 1.0, 0), 14); s = cv2.resize(b, (W_ // 4, H_ // 4), interpolation=cv2.INTER_AREA); g = 0
    for r, w in ((3, .50), (10, .30), (34, .20)): g = g + cv2.GaussianBlur(s, (0, 0), r) * w
    return lin + cv2.resize(g, (W_, H_), interpolation=cv2.INTER_LINEAR) * k * 6


class Text:
    # ink on the drawer front, set in metres so that it belongs to the furniture
    def __init__(s, font='fonts/JosefinSans-SemiBold-latin.woff2'):
        from fontTools.ttLib import TTFont
        p = os.path.join(EXP, 'out/josefin.ttf')
        if not os.path.exists(p): f = TTFont(os.path.join(ROOT, font)); f.flavor = None; f.save(p)
        s.path = p; s.cache = {}

    def mask(s, shape, cam, txt, z, size, x=0, track=0.0, y=-.1121):
        # size: cap height in metres; z: the baseline
        H_, W_ = shape; vw, cx, cz = cam; ppm = W_ / vw; k = (CAM_D + REF) / (CAM_D + y); X, Z = proj(x, y, z); px = size * k * ppm / .70; key = (txt, round(px, 3), round(track, 4)); SS = 3
        if key not in s.cache:
            f = ImageFont.truetype(s.path, max(4, px * SS)); tr = track * px * SS; ws = [f.getlength(c) for c in txt]; kern = [f.getlength(txt[i:i + 2]) - ws[i] - ws[i + 1] if i + 1 < len(txt) else 0 for i in range(len(txt))]
            tot = sum(ws) + sum(kern) + tr * (len(txt) - 1); im = Image.new('L', (int(tot) + 40 * SS, int(px * SS * 1.8))); d = ImageDraw.Draw(im); xx = 20 * SS; base = int(px * SS * 1.25)
            for c, w, q in zip(txt, ws, kern): d.text((xx, base), c, font=f, fill=255, anchor='ls'); xx += w + q + tr
            s.cache[key] = (np.asarray(im, np.float32) / 255, tot / SS, base / SS, 20)
            if len(s.cache) > 60: s.cache.pop(next(iter(s.cache)))
        m, tot, base, pad = s.cache[key]; ox = (X - cx) * ppm + W_ / 2 - tot / 2 - pad; oy = H_ / 2 - (Z - cz) * ppm - base
        M = np.array([[1 / SS, 0, ox], [0, 1 / SS, oy]], np.float32); return cv2.warpAffine(cv2.GaussianBlur(m, (0, 0), SS * .42), M, (W_, H_), flags=cv2.INTER_LINEAR)


def ink(lin, mask, a=1.0, col=(.014, .014, .016), alb=(.82, .805, .765)):
    if a <= 0: return lin
    k = np.array(col, np.float32) / np.array(alb, np.float32); m = (mask * a)[..., None]; return lin * (1 - m) + lin * k * m


class Plate:
    def __init__(s, path): z = np.load(path); s.tops = z['tops']; s.spec = json.loads(str(z['spec'])); s.L = {k: z[k].astype(np.float32) for k in z.files if k not in ('tops', 'spec')}; s.view = VIEWS[s.spec.get('view', 'C')]; s.key = None; s.mips = {}; s.mixed = {}; s.retouch()

    def retouch(s):
        # what any catalogue photograph goes through before it is used
        h, w = next(iter(s.L.values())).shape[:2]; pv, px, pz = s.view; ppm = w / pv; at = lambda *p: (lambda X, Z: ((X - px) * ppm + w / 2, h / 2 - (Z - pz) * ppm))(*proj(*p))
        def box(u, v, l, r, t, b): return slice(max(0, int(v - t * ppm)), max(0, min(h, int(v + b * ppm) + 1))), slice(max(0, int(u - l * ppm)), max(0, min(w, int(u + r * ppm) + 1)))
        for x, z in s.tops:                                                # a wick inside a flame is charred: the flame's own light must not paint it orange
            q = box(*at(float(x), Y, float(z)), .0014, .0026, .0078, 0); A = s.L['A'][q].max(-1)
            if A.size: ref = np.percentile(A, 85); k = np.clip((.62 * ref - A) / (.34 * ref), 0, 1)[..., None]; [s.L.__setitem__(n, a) or a.__setitem__(q, a[q] * (1 - .97 * k)) for n, a in s.L.items() if n[0] == 'F']
        if s.spec.get('star'):                                             # sparks one pixel wide are the renderer's, not the foil's
            q = box(*at(0, -.019, .2125), .029, .029, .029, .029)
            u, v = at(0, -.004, .2645); rp = .0011 * ppm; e = slice(max(0, int(v) - 9), int(v) + 10), slice(max(0, int(u) - 9), int(u) + 10)
            if v > 9: yy, xx = np.mgrid[e]; k = np.clip(rp - np.hypot(xx + .5 - u, yy + .5 - v) + .5, 0, 1)[..., None].astype(np.float32); hi = np.exp(-np.hypot(xx + .5 - u + .4 * rp, yy + .5 - v + .4 * rp) ** 2 / (.35 * rp) ** 2)[..., None]; [a.__setitem__(e, a[e] * (1 - k * (.80 - .55 * hi))) for a in s.L.values()]      # and a pin for its thread
            if q[0].stop > q[0].start:
                for a in s.L.values():
                    c = np.ascontiguousarray(a[q]); m = cv2.medianBlur(c, 5 if ppm > 3500 else 3); hot = np.clip((c.max(-1) - 1.30 * m.max(-1)) / (.30 * m.max(-1) + 1e-5), 0, 1)[..., None]; a[q] = cv2.GaussianBlur(c * (1 - hot) + m * hot, (0, 0), .5 * ppm / 5143 + .05)
        if s.view[2] - h / ppm / 2 < -.12:                                 # the knob's own side mirrors the white wall and reads as a second disc: it is black too
            SS = 4; q = box(*at(0, -.130, -.105), .013, .013, .013, .013); m = np.zeros(((q[0].stop - q[0].start) * SS, (q[1].stop - q[1].start) * SS), np.uint8); f = m.copy(); a_ = np.linspace(0, 2 * math.pi, 181); P = []
            for y in (-.1285, -.121): P += [((at(.0091 * math.cos(t), y, -.105 + .0091 * math.sin(t))[0] - q[1].start) * SS, (at(.0091 * math.cos(t), y, -.105 + .0091 * math.sin(t))[1] - q[0].start) * SS) for t in a_]
            cv2.fillConvexPoly(m, cv2.convexHull(np.array(P, np.float32)).round().astype(np.int32), 255); cv2.fillPoly(f, [np.array([((at(.0089 * math.cos(t), -.130, -.105 + .0089 * math.sin(t))[0] - q[1].start) * SS, (at(.0089 * math.cos(t), -.130, -.105 + .0089 * math.sin(t))[1] - q[0].start) * SS) for t in a_]).round().astype(np.int32)], 255)
            k = cv2.resize(cv2.subtract(m, f), None, fx=1 / SS, fy=1 / SS, interpolation=cv2.INTER_AREA).astype(np.float32) / 255; c = at(0, -.130, -.105); vv = np.arange(k.shape[0])[:, None] + q[0].start; uu = np.arange(k.shape[1])[None] + q[1].start; k = (cv2.GaussianBlur(k, (0, 0), .6) * sm(.12, .5, (c[1] - vv) / (.0089 * ppm)))[..., None]; disc = np.hypot(uu - c[0], vv - c[1]) < .0055 * ppm      # its side shows above it only: we look down on it
            for a in s.L.values(): a[q] = a[q] * (1 - k) + (.72 * a[q][disc].mean(0) * k if disc.any() else 0)
        if s.spec.get('era') == 'old':                                     # painted glass keeps its paint when it is lit; the wall round it keeps its glow
            for n, a in s.L.items():
                if n[0] == 'G': m = a.max(-1, keepdims=True); g = a * (a / np.maximum(m, 1e-6)) ** .7 * (KNEE + (GLASS - KNEE) * (1 - np.exp(-np.maximum(m - KNEE, 0) / (GLASS - KNEE)))) / np.maximum(m, 1e-6); w = sm(.40, .95, m).astype(np.float32); s.L[n] = (a * (1 - w) + g * w).astype(np.float32)      # from nothing on the wall to all of it in the glass: a threshold leaves a stain

    def level(s, n):
        # half, quarter…: a picture seen from farther away than it was taken is averaged first, never skipped over
        if n == 0: return s.L
        if n not in s.mips: s.mips[n] = {k: cv2.resize(a[:a.shape[0] // 2 * 2, :a.shape[1] // 2 * 2], None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA) for k, a in s.level(n - 1).items()}
        return s.mips[n]

    def warp(s, a, cam, W_, H_, n, shape):
        # a layer (or a mix of them) at mip n, onto the frame of cam; shape: the full-size layer's. Resampled as film would hold it: a lamp a thousand times the wall leaves no black ring
        vw, cx, cz = cam; pv, px, pz = s.view; h, w = shape[0] / 2 ** n, shape[1] / 2 ** n; q = W_ / vw; f = q / (w / pv); tx = (px - cx) * q + W_ / 2 - w / 2 * f; ty = H_ / 2 - (pz - cz) * q - h / 2 * f
        if abs(f - 1) < 1e-6 and abs(tx) < 1e-3 and abs(ty) < 1e-3 and a.shape[:2] == (H_, W_): return a
        o = np.clip(cv2.warpAffine(a / (1 + a), np.array([[f, 0, tx + .5 * f - .5], [0, f, ty + .5 * f - .5]], np.float32), (W_, H_), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE), 0, .9998); return o / (1 - o)

    def mip(s, cam, W_): a = next(iter(s.L.values())); return max(0., math.log2(max(1e-6, (a.shape[1] / s.view[0]) / (W_ / cam[0])))), a.shape

    def at(s, cam, W_=1080, H_=1920):
        # every light on its own: for a camera that keeps still
        key = (cam, W_, H_)
        if s.key != key: n, sh = s.mip(cam, W_); n = int(n + .25); s.out = {k: s.warp(a, cam, W_, H_, n, sh) for k, a in s.level(n).items()}; s.key = key
        return s.out

    def see(s, g, cam, W_=1080, H_=1920):
        # the lights already mixed: for a camera that moves. Between two sizes, a share of each, so that nothing snaps on the way
        l, sh = s.mip(cam, W_); n = int(l); fr = l - n; fr = 0 if fr < .02 else fr; tok = g.get('_')
        if tok is None or tok not in s.mixed: s.mixed = {k: v for k, v in list(s.mixed.items())[-1:] if tok is not None}; s.mixed[tok] = {}
        M = s.mixed[tok]; o = 0
        for k, w in ((n, 1 - fr), (n + 1, fr)):
            if w > 0:
                if k not in M: M[k] = mix(s.level(k), g)
                o = o + s.warp(M[k], cam, W_, H_, k, sh) * np.float32(w)
        return o


def mix(L, g):
    out = None
    for k, a in L.items():
        v = g.get(k, g.get(k[0], 0))
        if np.any(v): out = a * np.float32(v) if out is None else out + a * np.float32(v)
    return np.zeros_like(next(iter(L.values()))) if out is None else out


_g = {}
def grain(img, i, k=.011):
    H_, W_ = img.shape[:2]
    if (H_, W_) not in _g: r = np.random.default_rng(1982); a = r.standard_normal((H_ + 64, W_ + 64)).astype(np.float32); _g[H_, W_] = cv2.GaussianBlur(a, (0, 0), .75) * 1.6
    ox, oy = (i * 37) % 64, (i * 23) % 64; n = _g[H_, W_][oy:oy + H_, ox:ox + W_][..., None]; l = img.mean(-1, keepdims=True); return img + n * k * (.35 + 1.3 * np.sqrt(np.clip(l * (1 - l), 0, 1)))


def save(img, path, i=0): Image.fromarray((np.clip(grain(img, i), 0, 1) * 255 + .5).astype(np.uint8)).save(path, quality=96)
