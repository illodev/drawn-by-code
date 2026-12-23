# «Un año más»: the edit. python film.py frames <a> <b> [--w 1080] [--plates out/plates] [--out out/frames] · python film.py at 5.2,31 …
# One photograph per Christmas; film.json says which and when. A frame is a pure function of its number.
import sys, os, json, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'blender'))
from comp import *
F = json.load(open(os.path.join(EXP, 'film.json'))); BPM, FPS, PH, M = F['bpm'], F['fps'], F['photos'], F['moments']; SPB = 60 / BPM; N = round(F['beats'] * SPB * FPS)
opt = lambda k, d: type(d)(sys.argv[sys.argv.index(k) + 1]) if k in sys.argv else d
W_ = opt('--w', 1080); H_ = W_ * 16 // 9; DIR = opt('--plates', 'out/plates'); BRAND = '--no-brand' not in sys.argv
seg = lambda x, a, b: min(1, max(0, (x - a) / (b - a))); io = lambda u: u * u * (3 - 2 * u); lerp = lambda a, b, u: a + (b - a) * u
iq = lambda u: .5 * (1 - math.cos(math.pi * u)); out3 = lambda u: 1 - (1 - u) ** 3
C_, E_, F_ = VIEWS['C'], VIEWS['E'], VIEWS['F']; tone, T = Tone(), Text(); _p = {}
WARM = np.array([1.07, 1, .925], np.float32); COLD = np.array([.97, 1, 1.03], np.float32); EV = 2 ** .70


def plate(n, keep=3):
    if n not in _p:
        while len(_p) >= keep: _p.pop(next(iter(_p)))
        _p[n] = Plate(os.path.join(EXP, DIR, n + '.npz'))
    return _p[n]


def label(lin, cam, y, a=1.0): return ink(lin, T.mask((H_, W_), cam, str(y), -.047, .0070, track=.11), a * .94)


def line(lin, cam, txt, z, size, u, track=.02):
    # a line of ink that comes in from the left, like a hand passing over it
    if u <= 0: return lin
    m = T.mask((H_, W_), cam, txt, z, size, track=track)
    if u < 1:
        xs = np.where(m.max(0) > .02)[0]; a, b = xs[0], xs[-1]; soft = (b - a) * .30; e = a - soft + (b - a + 2 * soft) * u; m = m * np.clip((e - np.arange(W_)) / soft + .5, 0, 1)[None].astype(np.float32)
    return ink(lin, m, .94)


_late = []
def flames(lin, cam, tops, t, amt=1.0, seed=0):
    for i, (x, h) in enumerate(tops):
        if amt > .02: s = flame_state(t, seed + i); s['h'] *= amt ** .35; k = (cam, float(x), float(h), s, .30 + .70 * amt); flame_glow(lin, *k, .45 * min(1, amt * 1.4)); _late.append((*k, min(1, amt * 1.4)))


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
    if era == 'blue': return {'G0': base * (.95 + .25 * s), 'G1': base * (.95 - .25 * s)}
    return {'G0': base * 1.15, 'G1': base * 1.15}


def photo(p, b, t):
    # one Christmas, as it is at beat b
    q = plate(p['plate']); era = q.spec.get('era', ''); n = p['n']; y = p['year']; g = garland(era, b, n); lit = 1.0; i = PH.index(p)
    amb = 1.95 * (1 + .05 * math.sin(y * 2.4)) * WARM
    if p['b'] >= 32 and not p.get('again') and y < 2026:                  # the empty years: a paler room, and one more dead bulb every winter
        u = (y - 2010) / 15; amb = (1.75 - .25 * u) * (WARM * (1 - .7 * u) + COLD * .7 * u); g = {k: v * ((1 - .45 * u) if k == 'G0' else max(0, 1 - 1.7 * u)) for k, v in g.items()}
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


def arrival():
    # when the lacquer reaches each point of an m: it starts at the foot beside the candle, climbs, and splits where the strokes split
    S, w1, w2, H = .31, 1.04, .98, 2.08; U = .10 / 2.08; ex, z0, z1, g = .178, -.012, .116, 1500; xs = np.linspace(-ex, ex, g); zs = np.linspace(z1, z0, int(g * (z1 - z0) / (2 * ex))); gx, gz = np.meshgrid(xs, zs); T_ = np.full(gx.shape, 9, np.float32)
    k = (CAM_D + REF) / (CAM_D - .05); px, pz = gx / k / U, (CAM_Z + (gz - CAM_Z) / k) / U                                  # back to the letter's own plane
    for side, x0 in ((-1, -3.525), (1, .505)):
        r1, r2 = w1 / 2 + S / 2, w2 / 2 + S / 2; s1, s2 = H - r1 - S / 2, H - .02 - r2 - S / 2; c1 = x0 + S + w1 / 2; mid = x0 + S + w1 + .17; c2 = mid + .17 + w2 / 2
        a, b = ((c1, r1, s1), (c2, r2, s2)) if side > 0 else ((c2, r2, s2), (c1, r1, s1)); X = px * side; best = np.full(gx.shape, 9e9); arr = np.zeros(gx.shape)
        def leg(x, top, t0, up):
            d = np.hypot(X - x, np.maximum(0, np.maximum(-pz, pz - top))); t = t0 + (np.clip(pz, 0, top) if up else top - np.clip(pz, 0, top)); m = d < best; best[m] = d[m]; arr[m] = t[m]
        def bow(c, r, sp, t0):
            d = np.where(pz >= sp, np.abs(np.hypot(X - c, pz - sp) - r), 9e9); t = t0 + r * (math.pi - np.arctan2(np.maximum(0, pz - sp), X - c)); m = d < best; best[m] = d[m]; arr[m] = t[m]
        (ca, ra, sa), (cb, rb, sb) = [(c * side, r, sp) for c, r, sp in (a, b)]; t1 = sa + math.pi * ra; leg(ca - ra, sa, 0, True); bow(ca, ra, sa, sa); leg(ca + ra, sa, t1, False); bow(cb, rb, sb, t1); leg(cb + rb, sb, t1 + math.pi * rb, False)
        end = t1 + math.pi * rb + sb; sel = (gx > 0) if side > 0 else (gx < 0); T_[sel] = ((arr + .35 * best ** 2 / S) / end)[sel]
    return T_.astype(np.float32), ex, z0, z1


_run = {}
def lacquer(cam, u):
    # what is already black at u: a wet front, a little ahead in the middle of the stroke
    if 'P' not in _run: _run['P'] = arrival()
    M_, ex, z0, z1 = _run['P']; ppm = W_ / cam[0]; f = 2 * ex * ppm / M_.shape[1]; A = np.array([[f, 0, (-ex - cam[1]) * ppm + W_ / 2], [0, f, H_ / 2 - (z1 - cam[2]) * ppm]], np.float32)
    return np.clip((u * 1.04 - cv2.warpAffine(M_, A, (W_, H_), flags=cv2.INTER_LINEAR, borderValue=9)) / .006 + .5, 0, 1)[..., None]


def lockup(lin, cam, u):
    p = os.path.join(EXP, 'private/brand.js')
    if u <= 0 or not BRAND or not os.path.exists(p): return lin
    import re
    if 'B' not in _run:
        t = open(p).read(); G = json.loads(re.search(r'glyphs: (\[.*?\]) }', t, re.S).group(1)); BX = json.loads(re.search(r'box: (\[\[.*?\]\])', t, re.S).group(1)); k = .10 / 2.08 / 100
        _run['B'] = [[[(float(a) * k - 521.5 * k, 316 * k - float(c) * k) for a, c in re.findall(r'([-\d.]+) ([-\d.]+)', l)] for l in d.split('Z') if l.strip()] for d, b in zip(G, BX) if b[2] >= 330]
    vw, cx, cz = cam; ppm = W_ / vw; SS = 4; m = np.zeros((H_, W_), np.float32); ex = [q for g in _run['B'] for l in g for q in l]; za, zb = max(q[1] for q in ex), min(q[1] for q in ex); y0 = int(H_ / 2 - (proj(0, -.112, za)[1] - cz) * ppm) - 3; y1 = int(H_ / 2 - (proj(0, -.112, zb)[1] - cz) * ppm) + 3; big = np.zeros(((y1 - y0) * SS, W_ * SS), np.uint8)
    for g in _run['B']:
        polys = [np.array([(((proj(x, -.112, z)[0] - cx) * ppm + W_ / 2) * SS * 16, ((H_ / 2 - (proj(x, -.112, z)[1] - cz) * ppm) - y0) * SS * 16) for x, z in l]).round().astype(np.int32) for l in g]; cv2.fillPoly(big, polys, 255, cv2.LINE_AA, 4)
    s = cv2.resize(big, (W_, y1 - y0), interpolation=cv2.INTER_AREA).astype(np.float32) / 255; ya, yb = max(0, y0), min(H_, y1); m[ya:yb] = s[ya - y0:yb - y0]
    xs = np.arange(W_); e = -.15 * W_ + 1.3 * W_ * u; return ink(lin, m * np.clip((e - xs) / (.15 * W_), 0, 1)[None].astype(np.float32), .97)


def frame(i):
    t = i / FPS; b = t / SPB + 1e-6
    if b < M['rise'][1]:                                                   # the page, the drawer, the shelf
        u = iq(seg(b, *M['rise'])); vw = math.exp(lerp(math.log(F_[0]), math.log(C_[0]), u)); cam = (vw, 0, lerp(F_[2], C_[2], (vw - F_[0]) / (C_[0] - F_[0]))) if u < 1 else C_
        day = lerp(1.0, .0, io(seg(b, 2.4, 4))); g = {'A': 1.95 * WARM * lerp(.45, 1, io(seg(b, 2.2, 4))), 'D': 2.7 * day}; r = plate('1982r'); lin = r.see(g, cam, W_, H_) if 0 < u else mix(r.at(cam, W_, H_), g)
        if vw < .20:                                                       # the drawer again, rendered closer, laid over itself
            f = plate('F'); hi = f.see(g, cam, W_, H_) if 0 < u else mix(f.at(cam, W_, H_), g); fw, fx, fz = f.view; ppm = W_ / vw; dx = np.clip((fw / 2 - np.abs((np.arange(W_) - W_ / 2 + .5) / ppm)) / .004, 0, 1); z = cam[2] - (np.arange(H_) - H_ / 2 + .5) / ppm; dz = np.clip((fw * 8 / 9 - np.abs(z - fz)) / .004, 0, 1)
            if u == 0: dx[:] = 1; dz[:] = 1
            m = (dx[None] * dz[:, None])[..., None].astype(np.float32); lin = lin * (1 - m) + hi * m
        lin = label(lin, cam, 1982, io(seg(b, 2.2, 3.2))); img = film_(lin); s = seg(b, 1.0, 1.9)
        if s < 1:                                                          # flat ink on paper until the bell; then the light crosses it
            ppm = W_ / vw; X, Z = proj(0, -.130, -.105); r_ = .009 * (CAM_D + REF) / (CAM_D - .130); yy, xx = np.mgrid[0:H_, 0:W_].astype(np.float32); d = np.hypot((xx - W_ / 2 + .5) / ppm + cam[1] - X, cam[2] - (yy - H_ / 2 + .5) / ppm - Z)
            dot = np.clip((r_ - d) * ppm + .5, 0, 1)[..., None]; flat = np.array([.985, .980, .970], np.float32) * (1 - dot) + np.array([.055, .055, .060], np.float32) * dot
            e = io(s) * 1.9 - .45; m = np.clip((e - (xx / W_ * .8 + yy / H_ * .2)) / .45 + .5, 0, 1)[..., None] if s > 0 else 0; img = flat * (1 - m) + img * m
        return grain(img, i, .0085 * W_ / 1080 * min(1, max(0, b - .8)))
    if b >= M['pull'][0] - 1.5:
        return finale(i, t, b)
    k = max(j for j, p in enumerate(PH) if p['b'] <= b + 1e-3); p = PH[k]; q, g, amb, fl, lit, i_ = photo(p, b, t); cam = C_
    for key, y0 in (('lights82', 0), ('lights26', len(PH) - 2)):           # one lamp at a time, on eight notes
        if k == y0:
            a, z = M[key]; st = (z - a) / 7
            for j in range(8): u = seg(b, a + j * st - .02, a + j * st + .10); g[f'G{j}'] = g.get(f'G{j}', 1.25) * (out3(u) * (1 + .7 * (1 - seg(b, a + j * st, a + j * st + .9)) if u > 0 else 0))
            if key == 'lights26': amb = lerp(1.15, 1.55, io(seg(b, 40, 42))) * WARM
            else: amb = lerp(1.95, 1.75, io(seg(b, 4, 5.5))) * WARM
    lin = mix(q.at(cam, W_, H_), {'A': amb, 'G': 0, **g, **fl}); flames(lin, cam, q.tops, t, lit, seed=i_ * 3)
    if p['year'] == 2009: lin = smoke(lin, cam, q.tops, (b - M['out'] - .12) * SPB)
    lin = label(lin, cam, p['year'])
    if p['n'] == '1': lin = line(lin, cam, 'Su primera Navidad', -.0690, .0090, iq(seg(b, M['text26' if p.get('again') else 'text92'][0], M['text26' if p.get('again') else 'text92'][0] + 1.4)))
    return develop(lin, i)


def finale(i, t, b):
    # one picture, bigger than the frame: the 1 burns its last bit of flag away, the arches take their black, and there is a word
    u = iq(seg(b, *M['pull'])) ; vw = math.exp(lerp(math.log(C_[0]), math.log(E_[0]), u)); cam = (vw, 0, lerp(C_[2], E_[2], (vw - C_[0]) / (E_[0] - C_[0]))) if 0 < u < 1 else (C_ if u == 0 else E_)
    w = io(seg(b, 48, 51.4)); A, B = plate('E0', 8), plate('E1', 8); night = io(seg(b, 48, 52)); g = garland('old', b, '1', lerp(1.25, 1.7, night)); g.update({f'H{j}': 1.5 * out3(seg(b, 49 + j, 49.4 + j)) * (1 + .5 * (1 - seg(b, 49 + j, 50.2 + j))) if b > 49 + j else 0 for j in range(3)}); st = flame_state(t, (len(PH) - 1) * 3); g['A'] = lerp(1.55, 1.68, night) * (WARM * (1 - night) + np.array([1.10, .995, .895], np.float32) * night); g['F'] = .66 * st['gain'] * lerp(1, 1.12, night)
    near = 1 - io(seg(vw, .40, .485)); ppm = W_ / vw; zz = cam[2] - (np.arange(H_) - H_ / 2 + .5) / ppm; xx = np.abs((np.arange(W_) - W_ / 2 + .5) / ppm)

    def both(far, close):
        # the wide picture, and the close one laid on its own place while it still has something to add
        if u == 0: return mix(close.at(cam, W_, H_), g)
        base = far.see(g, cam, W_, H_)
        if near > 0: cw, _, cz = close.view; m = np.clip((cw / 2 - xx) / .010, 0, 1)[None] * np.clip((cw * 8 / 9 - np.abs(zz - cz)) / .010, 0, 1)[:, None] * near; m = m[..., None].astype(np.float32); base = base * (1 - m) + close.see(g, cam, W_, H_) * m
        return base
    la = both(A, plate('2026b', 8)) if w < 1 else None; lb = both(B, plate('2026k', 8)) if b >= M['black'][0] else None
    if la is not None and lb is not None:                                  # the arches themselves: wherever only the paint makes the difference
        ma, mb = la.mean(-1), lb.mean(-1); ar = np.clip((.62 - mb / np.maximum(ma, 1e-4)) / .42, 0, 1)[..., None]; m = lacquer(cam, iq(seg(b, *M['black']))); base = (la * (1 - w) + lb * w) * (1 - ar) + (la * (1 - m) + lb * m) * ar
    else: base = lb if la is None else la
    K = 24; kf = w * K; k0 = int(kf); fr = kf - k0; tops = []
    if w < 1:                                                              # the candle: twenty-five states of the same wax, on the same pixels
        for k, a in ((k0, 1 - fr), (min(K, k0 + 1), fr)): tops.append((plate(f'I{k:02d}', 8).tops[0], a))
        I, J = plate(f'I{k0:02d}', 8), plate(f'I{min(K, k0 + 1):02d}', 8); c = I.see(g, cam, W_, H_) * (1 - fr) + J.see(g, cam, W_, H_) * fr; iw, ix, iz = I.view; ppm = W_ / vw; ih = iw * 924 / 226; dx = np.clip((iw / 2 - .0012 - np.abs((np.arange(W_) - W_ / 2 + .5) / ppm)) / .0035, 0, 1); z = cam[2] - (np.arange(H_) - H_ / 2 + .5) / ppm; dz = np.clip((ih / 2 - .001 - np.abs(z - iz)) / .010, 0, 1)
        if 0 < w: mm = (dx[None] * dz[:, None])[..., None].astype(np.float32); base = base * (1 - mm) + c * mm
        top = sum(np.array(x) * a for x, a in tops)
    else: top = B.tops[0]
    lin = base; flames(lin, cam, [top], t, 1.0, seed=(len(PH) - 1) * 3)
    lin = label(lin, cam, 2026, 1 - io(seg(b, 47.6, 48.6)))
    if b < 48.6: lin = ink(lin, T.mask((H_, W_), cam, 'Su primera Navidad', -.0690, .0090, track=.02), .94 * (1 - io(seg(b, 47.6, 48.6))))
    lin = lockup(lin, cam, iq(seg(b, M['lockup'], M['lockup'] + 1.2)))
    lin = line(lin, cam, 'Gracias por acompañarnos', -.161, .0200, iq(seg(b, M['thanks'], M['thanks'] + 1.6))); lin = line(lin, cam, 'un año más.', -.201, .0200, iq(seg(b, M['thanks'] + 1.3, M['thanks'] + 2.3)))
    lin = line(lin, cam, 'Feliz Navidad', -.326, .0265, iq(seg(b, M['feliz'], M['feliz'] + 1.2))); return develop(lin, i)


def write(img, path): Image.fromarray((np.clip(img, 0, 1) * 255 + .5).astype(np.uint8)).save(path, quality=97, subsampling=0) if path.endswith('.jpg') else Image.fromarray((np.clip(img, 0, 1) * 255 + .5).astype(np.uint8)).save(path)


if __name__ == '__main__':
    cv2.setNumThreads(1); d = os.path.join(EXP, opt('--out', 'out/frames')); os.makedirs(d, exist_ok=True)
    if sys.argv[1] == 'at':
        for s in sys.argv[2].split(','): write(frame(round(float(s) * FPS)), os.path.join(d, f't_{float(s):05.2f}.png'))
    else:
        a, z = int(sys.argv[2]), min(N, int(sys.argv[3])); i, n = map(int, opt('--part', '0/1').split('/')); span = math.ceil((z - a) / n)
        for k in range(a + i * span, min(z, a + (i + 1) * span)): write(frame(k), os.path.join(d, f'{k:04d}.jpg'))
