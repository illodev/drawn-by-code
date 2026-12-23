# Oak by its own geometry: a tree of rings round a wandering pith, sawn by a plane; pores in the early wood.
import numpy as np, sys
from scipy.ndimage import zoom, gaussian_filter, map_coordinates
from PIL import Image
def noise(shape, cell, seed, oct=1, gain=.5):
    out = np.zeros(shape, np.float32); amp = 1; tot = 0
    for o in range(oct):
        c = [max(1.0, q / 2 ** o) for q in cell]; g = [int(np.ceil(s / q)) + 4 for s, q in zip(shape, c)]
        r = np.random.default_rng(seed * 97 + o).standard_normal(g).astype(np.float32)
        ys = np.arange(shape[0], dtype=np.float32) / c[0] + 1; xs = np.arange(shape[1], dtype=np.float32) / c[1] + 1
        z = map_coordinates(r, np.meshgrid(ys, xs, indexing='ij'), order=3 if min(c) > 2 else 1, mode='nearest').astype(np.float32)
        out += amp * z; tot += amp; amp *= gain
    return out / tot
def oak(w, h, seed, ppm=2500, pith=(0.05, 0.09), ring=.0034, wander=.018, name=None, tone=(.70, .565, .42)):
    W, H = int(w * ppm), int(h * ppm); y = np.arange(H, dtype=np.float32)[:, None] / ppm; x = np.arange(W, dtype=np.float32)[None, :] / ppm - w / 2
    ax = pith[0] * w + wander * noise((H, 1), (ppm * .55, 9), seed + 1); d = pith[1] * (1 + .55 * noise((H, 1), (ppm * .8, 9), seed + 2)); d = np.maximum(.004, d)
    r = np.sqrt((x - ax) ** 2 + d ** 2) + .0028 * noise((H, W), (ppm * .16, ppm * .03), seed + 3) + .0007 * noise((H, W), (ppm * .05, ppm * .006), seed + 4)
    k = r / ring + 1.3 * noise((1, 1), (9, 9), seed)[0, 0]; year = np.floor(k); f = k - year
    ry = np.random.default_rng(seed + 9).uniform(0, 1, 400); yv = ry[np.clip(year.astype(int) % 400, 0, 399)]
    early = np.exp(-((f - .10) / (.10 + .06 * yv)) ** 2) + np.exp(-((f - 1.1) / .1) ** 2)
    late = np.clip((f - .35) / .6, 0, 1) ** 1.6 * (.55 + .45 * yv)
    fib = noise((H, W), (ppm * .03, 1.6), seed + 5, 2); fib2 = noise((H, W), (ppm * .012, 1.1), seed + 6)
    pn = noise((H, W), (ppm * .0065, 1.05), seed + 7); pore = np.clip((pn + 1.5 * early - 1.95) * 1.5, 0, 1); pore = np.maximum(pore, .6 * np.clip((noise((H, W), (ppm * .008, 1.05), seed + 8) - 1.75) * 1.6, 0, 1))
    fleck = np.clip(noise((H, W), (ppm * .004, ppm * .0018), seed + 11) - 1.7, 0, 1) * .5
    blot = noise((H, W), (ppm * .22, ppm * .05), seed + 12, 2)
    v = 1 - .20 * late - .07 * early + .035 * fib + .02 * fib2 + .028 * blot + .10 * fleck
    c = np.stack([v * tone[0], v ** 1.18 * tone[1], v ** 1.45 * tone[2]], -1); c *= (1 - pore[..., None] * np.array([.42, .50, .58]))
    hgt = -1.0 * pore - .14 * early + .05 * fib + .03 * fib2
    if name:
        Image.fromarray((np.clip(c, 0, 1) * 255 + np.random.default_rng(1).uniform(-.5, .5, c.shape)).clip(0, 255).astype(np.uint8)).save(f'tex/{name}_c.png')
        Image.fromarray((np.clip(.8 + hgt * .55, 0, 1) * 65535).astype(np.uint16)).save(f'tex/{name}_h.png')
    return c, hgt
if __name__ == '__main__':
    import multiprocessing as mp
    jobs = [(.385, 2.0, 11, dict(name='oakL', pith=(-.18, .035))), (.345, 2.0, 23, dict(name='oakR', pith=(.12, .05), tone=(.695, .555, .41))), (.31, 2.0, 41, dict(name='lacq', pith=(.32, .05))), (.62, .9, 57, dict(name='rail', pith=(.1, .06)))]
    ps = [mp.Process(target=oak, args=j[:3], kwargs=j[3]) for j in jobs]; [p.start() for p in ps]; [p.join() for p in ps]
    im = [Image.open(f'tex/{n}_c.png') for n in ('oakL', 'oakR', 'lacq')]; s = Image.new('RGB', (1500, 1000)); x = 0
    for i in im: q = i.resize((i.width // 5, i.height // 5), Image.LANCZOS); s.paste(q, (x, 0)); x += q.width + 6
    s.paste(im[0].crop((200, 1200, 1100, 2200)), (x + 10, 0)); s.save('tex/check.png')
