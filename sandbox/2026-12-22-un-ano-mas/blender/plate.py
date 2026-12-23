# One photograph of the shelf, as separate lights: python plate.py '<json>' OUT.npz [spp] [threads]
# The json: { n: '18' or '', year, h, flag, back, era, seed, star, age, black, view: 'C'|'E'|'F', scale, day }
import sys, os, json, time, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
import OpenEXR, pyoidn

VIEWS = {                             # width in metres, centre (x, z), pixels at scale 1
    'C': (.210, (0, .055), (1080, 1920)),
    'E': (.505, (0, -.030), (1080, 1920)),
    'F': (.090, (0, -.1153), (1080, 1920)),
    'R': (.210, (0, .0133), (1080, 2350)),                          # the close framing and what lies under it, for the rise
    'I': (.044, (0, .0790), (226, 924)),                            # the candle alone, for the last burn: same grid as E at scale 2.38
}


def denoise(raw, alb, nor):
    dev = denoise.dev = getattr(denoise, 'dev', None) or pyoidn.Device();
    if not getattr(denoise, 'ok', 0): dev.commit(); denoise.ok = 1
    f = pyoidn.Filter(dev, 'RT'); out = np.zeros_like(raw); f.set_image('color', raw, pyoidn.OIDN_FORMAT_FLOAT3, raw.shape[1], raw.shape[0]); f.set_image('albedo', alb, pyoidn.OIDN_FORMAT_FLOAT3, raw.shape[1], raw.shape[0])
    f.set_image('normal', nor, pyoidn.OIDN_FORMAT_FLOAT3, raw.shape[1], raw.shape[0]); f.set_image('output', out, pyoidn.OIDN_FORMAT_FLOAT3, raw.shape[1], raw.shape[0]); f.set_bool('hdr', True); f.commit(); f.execute(); return out


def build(p, spp=24, threads=4):
    s = Shelf(spp, threads); s.body(p.get('age', 0)); n = p.get('n', ''); mat = s.paint if p.get('black') else None; tops = []
    if n:
        ws = [(-W / 2, W / 2) if c == '1' else digit_width(c) for c in n]; back = p.get('back', False)
        gaps = [.0095 + (.0160 if n[i + 1] == '1' else 0) + (.0165 * p.get('flag', 1) if back and n[i] == '1' else 0) for i in range(len(n) - 1)]   # a flag needs its room
        tot = sum(b - a for a, b in ws) + sum(gaps); x = -tot / 2
        for i, (c, (a, b)) in enumerate(zip(n, ws)):
            w = b - a; cx = x + w / 2; x += w + (gaps[i] if i < len(gaps) else 0); red = c == '1' and i == 0
            if c == '1': tops.append(s.one(cx, p.get('h', .128) if red else DIGIT_H, p.get('flag', 1) if red else .9, RED if red else IVORY, back))
            else: tops.append(s.digit(c, cx, back=back))
        half = tot / 2
    else: half = W / 2
    s.arches(half + p.get('apart', 0), mat)
    if p.get('era'): s.lights(p['era'], p.get('seed', 1), **p.get('string', {}))
    for j, q in enumerate(p.get('more', [])): s.lights(q['era'], q['seed'], tag='H%d' % j, **q['string'])
    if p.get('star'): s.star(0, .2125)
    for i, t in enumerate(tops): s.flame(t[0], t[1], 'F%d' % i, .15 / len(tops) ** .6)
    s.world(.20, (.86, .92, 1), 'A'); s.lamp('AREA', (-.75, -.95, .62), 2.9, (1, .94, .86), 'A', .5, .6, (0, 0, .06)); s.lamp('AREA', (.9, -1.5, .35), 1.3, (.86, .92, 1), 'A', .9, .9, (0, 0, .05))
    if p.get('day'): s.lamp('AREA', (-.60, -.95, .42), 3.0, (1, .95, .88), 'D', .35, .55, (0, -.10, -.02)); s.lamp('AREA', (.5, -1.6, .5), 2.6, (.90, .95, 1), 'D', 1.4, 1.4, (0, -.05, 0))
    return s, tops


def render(p, out, spp=24, threads=4):
    t0 = time.time(); s, tops = build(p, spp, threads); vw, at, (w, h) = VIEWS[p.get('view', 'C')]; k = p.get('scale', 1); tmp = tempfile.mktemp(suffix='.exr')
    s.shoot(tmp, (int(w * k), int(h * k)), vw, at, region=p.get('region')); t1 = time.time()
    ch = {k: v for q in OpenEXR.File(tmp).parts for k, v in q.channels.items()}; names = list(ch); lay = 'ViewLayer'
    if '-v' in sys.argv: print({n: ch[n].pixels.shape for n in names})

    def get(n):
        for q in (f'{lay}.{n}', n):
            if q in ch: return ch[q].pixels.astype(np.float32)
            t = [f'{q}.{c}' for c in 'RGB'] if f'{q}.R' in ch else [f'{q}.{c}' for c in 'XYZ']
            if t[0] in ch: return np.stack([ch[c].pixels for c in t], -1).astype(np.float32)
        raise KeyError(n, names)
    alb, nor = np.ascontiguousarray(get('Denoising Albedo')[..., :3]), np.ascontiguousarray(get('Denoising Normal')[..., :3]); res = {}
    for g in s.groups: raw = np.ascontiguousarray(get('Combined_' + g)[..., :3]); res[g] = np.clip(denoise(raw, alb, nor), 0, 60000).astype(np.float16)
    os.remove(tmp); np.savez(out + '.part.npz', tops=np.array(tops, np.float32).reshape(-1, 2), spec=json.dumps(p), **res); os.replace(out + '.part.npz', out); print(f'{out}: {t1 - t0:.0f} s render, {time.time() - t1:.0f} s denoise, {list(res)}')


if __name__ == '__main__': render(json.loads(sys.argv[1]), sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 24, int(sys.argv[4]) if len(sys.argv) > 4 else 4)
