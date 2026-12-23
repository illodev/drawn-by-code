# «Un año más»: the edit. python film.py frames <a> <b> [--w 1080] [--plates out/plates] [--out out/frames] · python film.py at 5.2,31 …
# One photograph per Christmas; film.json says which and when. A frame is a pure function of its number.
import sys, os, json, math, heapq
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'blender'))
from comp import *
F = json.load(open(os.path.join(EXP, 'film.json'))); BPM, FPS, PH, M = F['bpm'], F['fps'], F['photos'], F['moments']; SPB = 60 / BPM; N = round(F['beats'] * SPB * FPS)
opt = lambda k, d: type(d)(sys.argv[sys.argv.index(k) + 1]) if k in sys.argv else d
W_ = opt('--w', 1080); H_ = W_ * 16 // 9; DIR = opt('--plates', 'out/plates'); BRAND = '--no-brand' not in sys.argv
seg = lambda x, a, b: min(1, max(0, (x - a) / (b - a))); io = lambda u: u * u * (3 - 2 * u); lerp = lambda a, b, u: a + (b - a) * u
iq = lambda u: .5 * (1 - math.cos(math.pi * u)); out3 = lambda u: 1 - (1 - u) ** 3
C_, E_, F_ = VIEWS['C'], VIEWS['E'], VIEWS['F']; tone, T = Tone(), Text(); _p = {}
YEAR, LINE = (-.0355, .0090), (-.0535, .0090)      # baseline and cap height on the drawer: above whatever the networks print over the foot of a video
DIES = {2017: 1, 2018: 2, 2019: 3, 2021: 4, 2022: 5, 2023: 6, 2024: 7, 2025: 8}; ORDER = [6, 1, 8, 3, 0, 5, 7, 2, 4]      # lamps gone by each Christmas; the one in the middle is the last
WARM = np.array([1.07, 1, .925], np.float32); COLD = np.array([.97, 1, 1.03], np.float32); EV = 2 ** .70


def plate(n, keep=3):
    if n not in _p:
        while len(_p) >= keep: _p.pop(next(iter(_p)))
        _p[n] = Plate(os.path.join(EXP, DIR, n + '.npz'))
    return _p[n]


def label(lin, cam, y, a=1.0): return ink(lin, T.mask((H_, W_), cam, str(y), *YEAR, track=.10), a * .94)


def line(lin, cam, txt, z, size, u, track=.02, a=1.0):
    # a line of ink that comes in from the left, like a hand passing over it
    if u <= 0: return lin
    m = T.mask((H_, W_), cam, txt, z, size, track=track)
    if u < 1:
        xs = np.where(m.max(0) > .02)[0]; l, r = xs[0], xs[-1]; soft = (r - l) * .30; e = l - soft + (r - l + 2 * soft) * u; m = m * np.clip((e - np.arange(W_)) / soft + .5, 0, 1)[None].astype(np.float32)
    return ink(lin, m, .94 * a)


_late = []
def flames(lin, cam, tops, t, amt=1.0, seed=0):
    for i, (x, h) in enumerate(tops):
        if amt > .02: s = flame_state(t, seed + i); s['h'] = max(s['h'] * amt ** .35, .0080 / (.0335 * (.30 + .70 * amt))); k = (cam, float(x), float(h), s, .30 + .70 * amt); flame_glow(lin, *k, .45 * min(1, amt * 1.4)); _late.append((*k, min(1, amt * 1.4)))


def smoke(lin, cam, tops, t):
    # after a flame: one thread that climbs, loosens and is gone in a second and a half
    if not 0 < t < 1.6: return lin
    vw, cx, cz = cam; ppm = W_ / vw; a = np.zeros((H_, W_), np.float32); yy = np.arange(H_, dtype=np.float32); xx = np.arange(W_, dtype=np.float32)[None]
    for i, (x, h) in enumerate(tops):
        X, Z = proj(float(x) + .0009, Y, float(h) + .0042); v = ((H_ / 2 - (Z - cz) * ppm) - yy) / ppm; head = .012 + .085 * t; ok = (v > 0) & (v < head); u = np.clip(v / .09, 0, 1.2)
        c = .0050 * u * np.sin(v * 95 - t * 5.5 + i * 2.1) + .0030 * u ** 2 * np.sin(v * 210 - t * 9 + i); w = .00060 + .0036 * u ** 1.3 + .0010 * t
        d = np.exp(-(((xx - W_ / 2) / ppm + cx - X - c[:, None]) / w[:, None]) ** 2) * (.00060 / w[:, None]) ** .50 * (ok * np.clip((head - v) / .03, 0, 1) * np.clip(v / .003, 0, 1))[:, None]; a = np.maximum(a, d)
    a = cv2.GaussianBlur(a, (0, 0), 1.6 * W_ / 1080); k = np.clip(a * 1.15 * (1 - seg(t, .6, 1.6)), 0, 1)[..., None]; return lin * (1 - k * np.array([.50, .46, .41], np.float32))      # against a white wall smoke is a shade, never a light


def garland(era, b, n, base=1.25):
    # painted bulbs burn; rice lights trade places on the beat, as their little box made them; LEDs do not know how to rest
    k = b * 2; f = math.floor(k); s = 1 if (f % 2) else -1
    if era == 'old': return {f'G{i}': base * (1 + .06 * noise1(b * 1.3, 40 + i)) for i in range(8)}
    if era == 'rice': return {'G0': base * (1.35 + .5 * s), 'G1': base * (1.35 - .5 * s)}
    if era == 'wire': return {f'G{i}': base * 1.15 for i in range(9)}
    if era == 'blue': return {'G0': base * (.95 + .25 * s), 'G1': base * (.95 - .25 * s)}
    return {'G0': base * 1.15, 'G1': base * 1.15}


def photo(p, b, t):
    # one Christmas, as it is at beat b
    q = plate(p['plate']); era = q.spec.get('era', ''); n = p['n']; y = p['year']; g = garland(era, b, n); lit = 1.0; i = PH.index(p)
    amb = 1.95 * (1 + .05 * math.sin(y * 2.4)) * WARM
    if p['b'] >= 32 and not p.get('again') and y < 2026:                  # the empty years: a paler room, and one lamp fewer every winter
        u = (y - 2010) / 15; amb = (1.75 - .25 * u) * (WARM * (1 - .7 * u) + COLD * .7 * u); g = {k: v * (1 - .15 * u) * (int(k[1]) not in ORDER[:DIES.get(y, 0)]) for k, v in g.items()}
    if n == '1': amb = 1.55 * WARM
    fl = {}
    if n:
        t0 = p['b'] + (.5 if n == '1' else 0); amt = 1.0
        if n == '1': amt = out3(seg(b, t0, t0 + .8)) * (1 + .22 * math.sin(math.pi * seg(b, t0 + .15, t0 + 1.0)))
        if y == 2009: amt = 1 - io(seg(b, M['out'], M['out'] + .28))
        lit = amt
        for j in range(len(q.tops)): fl[f'F{j}'] = .66 * lit * flame_state(t, i * 3 + j)['gain']
    return q, g, amb, fl, lit, i


def film_(lin, sat=1.20): return (1 - (1 - tone(bloom(lin) * EV, sat)) ** 1.24) ** 1.03


def develop(lin, i):
    img = film_(lin)
    while _late: flame_paint(img, *_late.pop(0))
    return grain(img, i, .0085 * W_ / 1080)


def shutter(one, at, b, open_=.5):
    # half a frame of exposure: what moves is drawn along its way, in light, before the film sees it
    d = open_ / FPS / SPB; p, q = at(b - d / 2), at(b + d / 2); mv = abs(p[2] - q[2]) * W_ / p[0] + abs(math.log(p[0] / q[0])) * H_ / 2; n = 1 if mv < .3 else max(3, min(24, math.ceil(mv / 1.5)))
    return sum(one(at(b + d * ((j + .5) / n - .5))) for j in range(n)) / np.float32(n) if n > 1 else one(at(b))


def arrival():
    # when the lacquer reaches each point of an m: it starts at the foot beside the candle and runs through the wood, so it splits by itself where the strokes split
    S, w1, w2, H = .31, 1.04, .98, 2.08; U = .10 / 2.08; ex, z0, z1, g = .178, -.012, .116, 760; xs = np.linspace(-ex, ex, g); zs = np.linspace(z1, z0, int(g * (z1 - z0) / (2 * ex))); gx, gz = np.meshgrid(xs, zs); T_ = np.full(gx.shape, 9, np.float32); B_ = T_.copy()
    k = (CAM_D + REF) / (CAM_D - .05); px, pz = gx / k / U, (CAM_Z + (gz - CAM_Z) / k) / U; st = 2 * ex / (g - 1) / k / U      # back to the letter's own plane; st: one step of the grid in it
    for side, x0 in ((-1, -3.525), (1, .505)):
        r1, r2 = w1 / 2 + S / 2, w2 / 2 + S / 2; s1, s2 = H - r1 - S / 2, H - .02 - r2 - S / 2; c1 = x0 + S + w1 / 2; mid = x0 + S + w1 + .17; c2 = mid + .17 + w2 / 2
        a, b = ((c1, r1, s1), (c2, r2, s2)) if side > 0 else ((c2, r2, s2), (c1, r1, s1)); X = px * side; best = np.full(gx.shape, 9e9)
        for c, r_, sp in (a, b):
            c *= side; best = np.minimum(best, np.where(pz >= sp, np.abs(np.hypot(X - c, pz - sp) - r_), 9e9))
            for x in (c - r_, c + r_): best = np.minimum(best, np.hypot(X - x, np.maximum(0, np.maximum(-pz, pz - sp))))
        wood = best < S / 2 + .02; foot = a[0] * side - a[1]; h, w = wood.shape; T = np.full((h, w), np.inf); q = []; ok = np.zeros((h, w), bool); slow = 1 + .9 * np.clip(best / (S / 2), 0, 1) ** 3      # a little ahead in the middle of the stroke
        for j, i in zip(*np.where(wood & (np.abs(X - foot) < S / 2 + .02) & (pz < .02))): T[j, i] = 0; q.append((0., int(j), int(i)))
        heapq.heapify(q)
        while q:                                                           # fast marching: the shortest way through the wood
            t, j, i = heapq.heappop(q)
            if ok[j, i]: continue
            ok[j, i] = True
            for dj, di in ((0, 1), (0, -1), (1, 0), (-1, 0)):
                y, x = j + dj, i + di
                if 0 <= y < h and 0 <= x < w and wood[y, x] and not ok[y, x]:
                    u = min(T[y, x - 1] if x else np.inf, T[y, x + 1] if x < w - 1 else np.inf); v = min(T[y - 1, x] if y else np.inf, T[y + 1, x] if y < h - 1 else np.inf); f = st * slow[y, x]; n = min(u, v) + f if abs(u - v) >= f else (u + v + math.sqrt(2 * f * f - (u - v) ** 2)) / 2
                    if n < T[y, x]: T[y, x] = n; heapq.heappush(q, (n, y, x))
        _, lab = cv2.distanceTransformWithLabels((~np.isfinite(T)).astype(np.uint8), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); lut = np.zeros(lab.max() + 1); fin = np.isfinite(T); lut[lab[fin]] = T[fin]; sel = (gx > 0) if side > 0 else (gx < 0); T_[sel] = (lut[lab] / T[fin].max())[sel]; B_[sel] = best[sel]      # the sides of the wood take their time from its face
    return T_.astype(np.float32), np.clip((.31 / 2 + .10 - B_) / .03, 0, 1).astype(np.float32), ex, z0, z1


_run = {}
def lacquer(cam, u):
    # what is already black at u, and where there is any wood to paint
    if 'P' not in _run: _run['P'] = arrival()
    M_, W, ex, z0, z1 = _run['P']; ppm = W_ / cam[0]; f = 2 * ex * ppm / M_.shape[1]; A = np.array([[f, 0, (-ex - cam[1]) * ppm + W_ / 2], [0, f, H_ / 2 - (z1 - cam[2]) * ppm]], np.float32); on = lambda m, v: cv2.warpAffine(m, A, (W_, H_), flags=cv2.INTER_LINEAR, borderValue=v)
    return np.clip((u * 1.04 - on(M_, 9)) / .006 + .5, 0, 1)[..., None], on(W, 0)[..., None]


def lockup(lin, cam, u):
    p = os.path.join(EXP, 'private/brand.js')
    if u <= 0 or not BRAND or not os.path.exists(p): return lin
    import re
    if 'B' not in _run:
        t = open(p).read(); G = json.loads(re.search(r'glyphs: (\[.*?\]) }', t, re.S).group(1)); BX = json.loads(re.search(r'box: (\[\[.*?\]\])', t, re.S).group(1)); k = .10 / 2.08 / 100; X_ = [float(q) for d, b in zip(G, BX) if b[2] >= 330 for q in re.findall(r'([-\d.]+) [-\d.]+', d)]; mid = (min(X_) + max(X_)) / 2      # on the axis of the candle and the knob
        _run['B'] = [[[(float(a) * k - mid * k, 316 * k - float(c) * k) for a, c in re.findall(r'([-\d.]+) ([-\d.]+)', l)] for l in d.split('Z') if l.strip()] for d, b in zip(G, BX) if b[2] >= 330]
    vw, cx, cz = cam; ppm = W_ / vw; SS = 4; m = np.zeros((H_, W_), np.float32); ex = [q for g in _run['B'] for l in g for q in l]; za, zb = max(q[1] for q in ex), min(q[1] for q in ex); y0 = int(H_ / 2 - (proj(0, -.112, za)[1] - cz) * ppm) - 3; y1 = int(H_ / 2 - (proj(0, -.112, zb)[1] - cz) * ppm) + 3; big = np.zeros(((y1 - y0) * SS, W_ * SS), np.uint8)
    for g in _run['B']:
        polys = [np.array([(((proj(x, -.112, z)[0] - cx) * ppm + W_ / 2) * SS * 16, ((H_ / 2 - (proj(x, -.112, z)[1] - cz) * ppm) - y0) * SS * 16) for x, z in l]).round().astype(np.int32) for l in g]; cv2.fillPoly(big, polys, 255, cv2.LINE_AA, 4)
    s = cv2.resize(big, (W_, y1 - y0), interpolation=cv2.INTER_AREA).astype(np.float32) / 255; ya, yb = max(0, y0), min(H_, y1); m[ya:yb] = s[ya - y0:yb - y0]
    xs = np.arange(W_); e = -.15 * W_ + 1.3 * W_ * u; return ink(lin, m * np.clip((e - xs) / (.15 * W_), 0, 1)[None].astype(np.float32), .97)


def frame(i):
    t = i / FPS; b = t / SPB + 1e-6
    if b < M['rise'][1]:                                                   # the page, the drawer, the shelf
        def at(b):
            u = iq(seg(b, *M['rise'])); vw = math.exp(lerp(math.log(F_[0]), math.log(C_[0]), u)); return (vw, 0, lerp(F_[2], C_[2], (vw - F_[0]) / (C_[0] - F_[0]))) if u < 1 else C_
        cam = at(b); day = lerp(1.0, .0, io(seg(b, 2.4, 4))) * (1 + 1.1 * (1 - io(seg(b, 1.5, 3)))); g = {'A': 1.95 * WARM * lerp(.45, 1, io(seg(b, 2.2, 4))), 'D': 2.7 * day, '_': i}; r = plate('1982r')

        def one(cam):
            lin = r.see(g, cam, W_, H_); vw = cam[0]
            if vw < .20:                                                   # the drawer again, rendered closer, laid over itself
                f = plate('F'); hi = f.see(g, cam, W_, H_); fw, fx, fz = f.view; ppm = W_ / vw; dx = np.clip((fw / 2 - np.abs((np.arange(W_) - W_ / 2 + .5) / ppm)) / .004, 0, 1); z = cam[2] - (np.arange(H_) - H_ / 2 + .5) / ppm; dz = np.clip((fw * 8 / 9 - np.abs(z - fz)) / .004, 0, 1)
                if cam == F_: dx[:] = 1; dz[:] = 1
                m = (dx[None] * dz[:, None])[..., None].astype(np.float32); lin = lin * (1 - m) + hi * m
            return label(lin, cam, 1982, io(seg(b, 2.2, 3.2)))
        img = film_(shutter(one, at, b)); s = seg(b, .97, 1.8); vw = cam[0]
        if s < 1:                                                          # flat ink on paper until the bell; then daylight comes in from the left
            ppm = W_ / vw; X, Z = proj(0, -.130, -.105); r_ = .0089 * (CAM_D + REF) / (CAM_D - .130); yy, xx = np.mgrid[0:H_, 0:W_].astype(np.float32); d = np.hypot((xx - W_ / 2 + .5) / ppm + cam[1] - X, cam[2] - (yy - H_ / 2 + .5) / ppm - Z)
            dot = np.clip((r_ - d) * ppm + .5, 0, 1)[..., None]; flat = np.array([.955, .949, .937], np.float32) * (1 - dot) + np.array([.055, .055, .060], np.float32) * dot
            e = -.20 + 1.65 * (s * (1.6 - .6 * s)); q = (xx / W_ * .8 + yy / H_ * .2); m = np.clip((e - q) / .45 + .5, 0, 1)[..., None] if s > 0 else 0
            if s > 0: flat = flat + (1 - flat) * (np.exp(-((q - e - .14) / .20) ** 2)[..., None] * min(1, s * 5) * (1 - dot))      # the front of the light is brighter than the page
            img = flat * (1 - m) + img * m
        return grain(img, i, .0085 * W_ / 1080 * min(1, max(0, b - .8)))
    if b >= M['pull'][0] - 1.5:
        return finale(i, t, b)
    k = max(j for j, p in enumerate(PH) if p['b'] <= b + .5 / FPS / SPB); p = PH[k]; q, g, amb, fl, lit, i_ = photo(p, b, t); cam = C_
    for key, y0 in (('lights82', 0), ('lights26', len(PH) - 2)):           # one lamp at a time, on eight notes
        if k == y0:
            a, z = M[key]; st = (z - a) / 7
            for j in range(8): on = a + (min(j, 6) if key == 'lights82' else j) * st; u = seg(b, on - .02, on + .10); g[f'G{j}'] = g.get(f'G{j}', 1.25) * (out3(u) * (1 + .7 * (1 - seg(b, on, on + .9)) if u > 0 else 0))      # in 1982 the last two come together: the next photograph is already here
            if key == 'lights26': amb = lerp(1.15, 1.55, io(seg(b, 40, 42))) * WARM
            else: amb = lerp(1.95, 1.75, io(seg(b, 4, 5.5))) * WARM
    lin = mix(q.at(cam, W_, H_), {'A': amb, 'G': 0, **g, **fl}); flames(lin, cam, q.tops, t, lit, seed=i_ * 3)
    if p['year'] == 2009: lin = smoke(lin, cam, q.tops, (b - M['out'] - .12) * SPB)
    lin = label(lin, cam, p['year'])
    if p['n'] == '1': lin = line(lin, cam, 'Su primera Navidad', *LINE, iq(seg(b, M['text26' if p.get('again') else 'text92'][0], M['text26' if p.get('again') else 'text92'][0] + 1.4)))
    for y, txt, key in ((2004, 'No quiere fotos', 'text04'), (2010, 'Su primera Navidad fuera', 'text10')):
        if p['year'] == y: lin = line(lin, cam, txt, *LINE, iq(seg(b, *M[key])))
    return develop(lin, i)


def candle(k, black):
    # one of twenty-five states of the same wax, beside white arches or beside black ones
    return plate(('I' if (k > 12) == black else 'K' if black else 'W') + f'{k:02d}', 9)


def finale(i, t, b):
    # one picture, bigger than the frame: the 1 burns its last bit of flag away, the arches take their black, and there is a word
    def at(b): u = iq(seg(b, *M['pull'])); vw = math.exp(lerp(math.log(C_[0]), math.log(E_[0]), u)); return (vw, 0, lerp(C_[2], E_[2], (vw - C_[0]) / (E_[0] - C_[0]))) if 0 < u < 1 else (C_ if u == 0 else E_)
    cam = at(b); w = io(seg(b, 48, 51.4)); wb = w if BRAND else 0; night = io(seg(b, 48, 52)); wet = iq(seg(b, *M['black']))              # without the brand the arches stay white: black, they are its name
    g = garland('old', b, '1', lerp(1.25, 1.7, night)); g.update({f'H{j}': 1.5 * out3(seg(b, 49 + j, 49.4 + j)) * (1 + .5 * (1 - seg(b, 49 + j, 50.2 + j))) if b > 49 + j else 0 for j in range(3)}); st = flame_state(t, (len(PH) - 1) * 3); g['A'] = lerp(1.55, 1.68, night) * (WARM * (1 - night) + np.array([1.10, .995, .895], np.float32) * night); g['F'] = .66 * st['gain'] * lerp(1, 1.12, night); g['_'] = i
    A, B = plate('E0', 9), plate('E1' if BRAND else 'E2', 9); K = 24; kf = w * K; k0 = min(K - 1, int(kf)); fr = kf - k0

    def both(cam, far, close):
        # the wide picture, and the close one laid on its own place while it still has something to add
        if cam == C_: return close.see(g, cam, W_, H_)
        vw = cam[0]; near = 1 - io(seg(vw, .40, .485)); ppm = W_ / vw; zz = cam[2] - (np.arange(H_) - H_ / 2 + .5) / ppm; xx = np.abs((np.arange(W_) - W_ / 2 + .5) / ppm); base = far.see(g, cam, W_, H_)
        if near > 0: cw, _, cz = close.view; m = np.clip((cw / 2 - xx) / .010, 0, 1)[None] * np.clip((cw * 8 / 9 - np.abs(zz - cz)) / .010, 0, 1)[:, None] * near; m = m[..., None].astype(np.float32); base = base * (1 - m) + close.see(g, cam, W_, H_) * m
        return base

    def one(cam):
        la = both(cam, A, plate('2026b', 9)) if w < 1 else None; lb = both(cam, B, plate('2026k' if BRAND else '2026w', 9)) if b >= M['black'][0] else None
        if la is not None and lb is not None and not BRAND: base = la * (1 - w) + lb * w
        elif la is not None and lb is not None:                              # the arches themselves: wherever only the paint makes the difference
            m, wood = lacquer(cam, wet); ma, mb = la.mean(-1), lb.mean(-1); ar = np.clip((.62 - mb / np.maximum(ma, 1e-4)) / .42, 0, 1)[..., None] * wood; base = (la * (1 - w) + lb * w) * (1 - ar) + (la * (1 - m) + lb * m) * ar
        else: base = lb if la is None else la
        if 0 < w < 1:                                               # the candle, on the same pixels
            c = sum(candle(k, bk).see(g, cam, W_, H_) * np.float32(a * q) for k, a in ((k0, 1 - fr), (k0 + 1, fr)) for bk, q in ((False, 1 - wb), (True, wb)) if a * q > 0)
            iw, ix, iz = VIEWS['I']; ppm = W_ / cam[0]; ih = iw * 924 / 226; dx = np.clip((iw / 2 - .0012 - np.abs((np.arange(W_) - W_ / 2 + .5) / ppm)) / .0035, 0, 1); z = cam[2] - (np.arange(H_) - H_ / 2 + .5) / ppm; dz = np.clip((ih / 2 - .001 - np.abs(z - iz)) / .010, 0, 1); mm = (dx[None] * dz[:, None] * io(seg(b, 48, 48.27)) * (1 - io(seg(b, 51, 51.4))))[..., None].astype(np.float32)
            if b > 49: h = {k: v if k[0] == 'H' else 0 for k, v in g.items()}; h['_'] = f'H{i}'; c = c + B.see(h, cam, W_, H_)      # the strings above were not up when the candle was taken
            base = base * (1 - mm) + c * mm
        return base
    lin = shutter(one, at, b); top = sum(np.array(candle(k, k > 12).tops[0]) * a for k, a in ((k0, 1 - fr), (k0 + 1, fr))) if w > 0 else plate('2026b', 9).tops[0]
    flames(lin, cam, [top], t, 1.0, seed=(len(PH) - 1) * 3)
    lin = label(lin, cam, 2026, 1 - io(seg(b, 47.6, 48.6)))
    if b < 48.6: lin = ink(lin, T.mask((H_, W_), cam, 'Su primera Navidad', *LINE, track=.02), .94 * (1 - io(seg(b, 47.6, 48.6))))
    lin = lockup(lin, cam, iq(seg(b, M['lockup'], M['lockup'] + 1.2)))
    lin = line(lin, cam, 'Gracias por acompañarnos', -.161, .0200, iq(seg(b, M['thanks'], M['thanks'] + 1.6))); lin = line(lin, cam, 'un año más.', -.201, .0200, iq(seg(b, M['thanks'] + 1.3, M['thanks'] + 2.3)))
    lin = line(lin, cam, 'Feliz Navidad', -.2935, .0265, iq(seg(b, M['feliz'], M['feliz'] + 1.2))); return develop(lin, i)


def write(img, path): Image.fromarray((np.clip(img, 0, 1) * 255 + .5).astype(np.uint8)).save(path, quality=97, subsampling=0) if path.endswith('.jpg') else Image.fromarray((np.clip(img, 0, 1) * 255 + .5).astype(np.uint8)).save(path)


if __name__ == '__main__':
    cv2.setNumThreads(1); d = os.path.join(EXP, opt('--out', 'out/frames')); os.makedirs(d, exist_ok=True)
    if sys.argv[1] == 'at':
        for s in sys.argv[2].split(','): write(frame(round(float(s) * FPS)), os.path.join(d, f't_{float(s):05.2f}.png'))
    else:
        a, z = int(sys.argv[2]), min(N, int(sys.argv[3])); i, n = map(int, opt('--part', '0/1').split('/')); span = math.ceil((z - a) / n)
        for k in range(a + i * span, min(z, a + (i + 1) * span)): write(frame(k), os.path.join(d, f'{k:04d}.jpg'))
