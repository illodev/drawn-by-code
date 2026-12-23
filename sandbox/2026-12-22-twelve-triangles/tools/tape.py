#!/usr/bin/env python3
"""tape.py: a finished film seen on an old music channel.

    python3 tools/tape.py in.mp4 out.mp4 --look air|vhs|tube [--from 99.5 --to 111.5]
        [--hits 104,108.2] [--power 281.25] [--jobs 4] [--crf 19] [--at 101.8 (a PNG instead)]

Not a filter laid on top: every frame is coded as an NTSC composite signal (4 samples per
cycle of the colour carrier, 754 × 486), damaged the way each link damaged it, and decoded
like a set of the time did. Dot crawl on coloured edges, rainbow on fine detail, colour that
arrives late and wide, and ghosts come out of that by themselves.
  air   the channel on a good aerial: composite, a faint ghost, fine snow
  vhs   the same, taped at home: softer, noisier, jitter, dropouts, tracking slips on --hits
  tube  the tape played on a tube set: all that, scanlines, glow, curved glass
A pure function of the frame number: the same frame always comes out the same.
"""
import argparse, os, subprocess, sys, tempfile
from concurrent.futures import ProcessPoolExecutor
os.environ.setdefault('OPENBLAS_NUM_THREADS', '1'); os.environ.setdefault('OMP_NUM_THREADS', '1')
import numpy as np

FPS, W, H, OW, OH = 24, 754, 486, 1440, 1080
MHZ = 14.31818                                    # samples per microsecond
PAD = 55                                          # 754 + 2 × 55 = 864, a length the transform likes
F = np.fft.rfftfreq(W + 2 * PAD, 1 / MHZ).astype(np.float32)
L = {
    #        luma MHz  colour MHz  late  noise  colour noise  jitter  ghost  sharp  notch
    'air':  dict(y=4.2, c=0.75, late=1.0, n=0.020, cn=0.020, jit=0.10, ghost=0.045, sharp=0.35, drop=0.00, band=0.0, tube=0, scan=0.06),
    'vhs':  dict(y=3.0, c=0.42, late=4.5, n=0.040, cn=0.036, jit=0.45, ghost=0.025, sharp=0.75, drop=0.35, band=1.0, tube=0, scan=0.05),
    'tube': dict(y=3.3, c=0.48, late=4.0, n=0.048, cn=0.036, jit=0.40, ghost=0.060, sharp=0.65, drop=0.35, band=1.0, tube=1, scan=0.20),
}
low = lambda f0, k=6: 1 / (1 + (F / f0) ** k)
bump = lambda f0, w: np.exp(-((F - f0) / w) ** 2)

def filt(x, h):
    """Filters every line; the edges are held so that nothing wraps round."""
    p = np.pad(x, ((0, 0), (PAD, PAD)), mode='edge')
    return np.fft.irfft(np.fft.rfft(p, axis=1) * h, n=W + 2 * PAD, axis=1)[:, PAD:-PAD].astype(np.float32)

def slip(x, dx):
    """Moves each line sideways by its own fraction of a sample."""
    at = np.clip(np.arange(W, dtype=np.float32)[None] - dx[:, None], 0, W - 1.001)
    i = at.astype(np.int32); f = at - i
    return np.take_along_axis(x, i, 1) * (1 - f) + np.take_along_axis(x, i + 1, 1) * f

def smooth(rng, n, step):
    """A slow random curve, -1..1 or so."""
    k = rng.standard_normal(n // step + 3).astype(np.float32)
    return np.interp(np.arange(n) / step, np.arange(len(k)), k).astype(np.float32)

def up(n, m):
    """n lines or samples drawn as m, by cubic."""
    c = (np.arange(m) + 0.5) * n / m - 0.5; i = np.floor(c).astype(int); f = c - i
    M = np.zeros((m, n), np.float32)
    for k in range(-1, 3):
        d = np.abs(f - k); w = np.where(d < 1, 1.5 * d**3 - 2.5 * d**2 + 1, np.where(d < 2, -0.5 * d**3 + 2.5 * d**2 - 4 * d + 2, 0))
        np.add.at(M, (np.arange(m), np.clip(i + k, 0, n - 1)), w)
    return M

class Set:
    def __init__(s, look, hits, power=0):
        s.o, s.hits, s.power = L[look], hits, power
        s.UX, s.UY = up(W, OW).T, up(H, OH)
        n = np.arange(W) % 4
        s.cos = np.array([1, 0, -1, 0], np.float32)[n][None]; s.sin = np.array([0, 1, 0, -1], np.float32)[n][None]
        s.line = np.where(np.arange(H) % 2, -1, 1).astype(np.float32)[:, None]   # the carrier turns over line by line
        y = (np.arange(OH) + 0.5) / OH
        s.scan = (0.5 + 0.5 * np.cos(2 * np.pi * y * H / 2)).astype(np.float32)[:, None, None]
        if s.o['tube']:
            X, Y = np.meshgrid(((np.arange(OW) + 0.5) / OW * 2 - 1).astype(np.float32), (y * 2 - 1).astype(np.float32))
            r = X * X + Y * Y; k = (1 + 0.055 * r) * 0.950
            px, py = np.clip((X * k * 0.5 + 0.5) * OW - 0.5, 0, OW - 1.01), np.clip((Y * k * 0.5 + 0.5) * OH - 0.5, 0, OH - 1.01)
            s.ix, s.iy = px.astype(np.int32), py.astype(np.int32); s.fx, s.fy = (px - s.ix)[..., None], (py - s.iy)[..., None]
            ax, ay = np.abs(X), np.abs(Y)                                        # the glass: edges that bow, round corners
            ex, ey = ax - (0.985 - 0.035 * ay**2.5), ay - (0.985 - 0.035 * ax**2.5)
            c = 0.07; d = np.hypot(np.maximum(ex + c, 0), np.maximum(ey + c, 0)) + np.minimum(np.maximum(ex, ey) + c, 0) - c
            s.mask = np.clip(0.5 - d / 0.007, 0, 1)[..., None]
            s.lens = (1 - 0.10 * r - 0.10 * np.exp(np.minimum(d, 0) / 0.05))[..., None]

    def frame(s, rgb, f):
        o, t = s.o, f / FPS; rng = np.random.default_rng([1981, f])
        c = rgb.astype(np.float32) / 255
        Y = c @ np.array([.299, .587, .114], np.float32); I = c @ np.array([.596, -.274, -.322], np.float32); Q = c @ np.array([.211, -.523, .312], np.float32)
        # the channel: one wire for everything
        ph = s.line * (1 if f % 2 else -1)
        sig = filt(Y, low(5.0, 10)) + ph * (filt(I, low(1.3)) * s.cos + filt(Q, low(0.7)) * s.sin)
        if o['ghost']: sig = sig + o['ghost'] * (np.roll(sig, 27, 1) - 0.35)
        # the receiver: a notch takes the colour out of the picture, and leaves some
        base = filt(sig, low(o['y'], 8) * (1 - 0.94 * bump(3.58, 0.55)))
        d = (sig - filt(sig, low(2.3, 8))) * ph * 2
        late = np.exp(-2j * np.pi * F * o['late'] / MHZ).astype(np.complex64)
        I, Q = filt(d * s.cos, low(o['c'], 4) * late), filt(d * s.sin, low(o['c'], 4) * late)
        if o['band']:                                                            # tape: colour is shared by two lines
            I, Q = (0.5 * (v + np.roll(v, 1, 0)) for v in (I, Q))
        Y = filt(base, 1 + o['sharp'] * bump(2.2, 1.0))
        # snow: thin streaks in the picture, slow blotches in the colour; dark parts show more
        g = rng.standard_normal((H, W)).astype(np.float32)
        g = filt(g, low(3.2, 4) * (0.7 + 0.9 * low(0.7, 2)))
        Y = Y + o['n'] * 1.35 * g * (1.15 - 0.45 * np.clip(Y, 0, 1))
        for v in (I, Q):
            q = rng.standard_normal((H // 2, W)).astype(np.float32); v += o['cn'] * 3.0 * np.repeat(filt(q, low(0.35, 4)), 2, 0)
        # time base: every line starts a hair early or late, and the top leans
        k = np.arange(H, dtype=np.float32)
        dx = o['jit'] * (0.35 * rng.standard_normal(H).astype(np.float32) + 1.1 * smooth(rng, H, 24))
        snow = np.zeros((H, 1), np.float32)
        if o['band']:
            slow = np.random.default_rng([7, f // 6]).standard_normal(2) * (1 - f % 6 / 6) + np.random.default_rng([7, f // 6 + 1]).standard_normal(2) * (f % 6 / 6)
            dx += (2.5 + 2.0 * slow[0]) * np.exp(-k / 14)
            hs = np.clip((k - (H - 9 - slow[1])) / 2, 0, 1); dx += hs * (18 + 10 * rng.random(H)); snow[:, 0] = 0.30 * hs   # the heads change over
            for h in s.hits:                                                     # tracking slips: the tape loses its place, and finds it
                a = t - h
                if -0.05 <= a < 0.6:
                    e = np.clip((a + 0.05) / 0.05, 0, 1) * np.clip(1 - a / 0.6, 0, 1) ** 0.7; at = (0.86 - 1.05 * a / 0.6) * H
                    b = np.exp(-((k - at) / (8 + 12 * e)) ** 2) * e
                    dx += b * (20 * np.sin(k / 7 + f) + 13 * rng.standard_normal(H)) + e * 2.5 * np.sin(k / 60 + f * 1.7)
                    snow[:, 0] = np.maximum(snow[:, 0], np.clip(b * 0.7, 0, 0.6)); I *= 1 - 0.35 * e; Q *= 1 - 0.35 * e
        Y, I, Q = slip(Y, dx), slip(I, dx), slip(Q, dx)
        if o['band']:
            sp = filt(rng.random((H, W)).astype(np.float32), low(1.6, 4)); m = (sp > 1 - snow * 0.62).astype(np.float32) * np.minimum(1, snow * 6)
            m = filt(m, low(2.5, 4)); Y = Y * (1 - m) + (0.55 + 0.5 * rng.random((H, 1)).astype(np.float32)) * m; I *= 1 - np.clip(snow * 1.1, 0, 1); Q *= 1 - np.clip(snow * 1.1, 0, 1)
            for _ in range(rng.poisson(o['drop'])):                              # a flake of oxide missing
                l, x, n = rng.integers(20, H - 20), rng.integers(0, W - 90), rng.integers(14, 80); w = np.exp(-np.arange(n) / (n * 0.45)).astype(np.float32)
                Y[l, x:x + n] += 0.75 * w; Y[l + 1, x:x + n] += 0.35 * w
        if s.power and t < 1.05:                                                 # no channel yet: only snow
            m = np.clip((1.05 - t) / 0.42, 0, 1); Y = Y * (1 - m) + (0.10 + 0.80 * np.clip(filt(rng.random((H, W)).astype(np.float32) - 0.5, low(3.5, 4)) * 1.5 + 0.42, 0, 1)) * m; I *= 1 - m; Q *= 1 - m
        # colour a little hot, black that is never black, white that gives way
        Y = Y * 0.93 + 0.035 + 0.006 * np.float32(rng.standard_normal()); I *= 1.10; Q *= 1.10
        Y = np.where(Y > 0.85, 0.85 + 0.15 * np.tanh((Y - 0.85) / 0.15), Y)
        yiq = [s.UY @ (v @ s.UX) for v in (Y, I, Q)]
        y, i, q = yiq; out = np.stack([y + .956 * i + .621 * q, y - .272 * i - .647 * q, y - 1.106 * i + 1.703 * q], -1)
        out *= 1 - o['scan'] * (1 - s.scan) * (1.15 - 0.55 * np.clip(y, 0, 1))[..., None]
        if s.power: out = s.switch(out, t)
        if o['tube']:
            sm = np.clip(out[:, :].reshape(OH // 8, 8, OW // 8, 8, 3).mean((1, 3)), 0, 1)      # light spreads in the glass
            for _ in range(3):
                for ax in (0, 1): sm = (np.roll(sm, 1, ax) + np.roll(sm, -1, ax) + np.roll(sm, 2, ax) + np.roll(sm, -2, ax) + sm) / 5
            gl = np.stack([UPG_Y @ (sm[..., j] @ UPG_X) for j in range(3)], -1)
            out = out * 1.06 + 0.16 * gl
            a, b = out[s.iy, s.ix], out[s.iy, s.ix + 1]; c2, d2 = out[s.iy + 1, s.ix], out[s.iy + 1, s.ix + 1]
            out = (a * (1 - s.fx) + b * s.fx) * (1 - s.fy) + (c2 * (1 - s.fx) + d2 * s.fx) * s.fy
            out = out * s.lens * s.mask + 0.018 * (1 - s.mask)
        return (np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8)

    def switch(s, out, t):
        """The set comes on as a line that opens, and goes off as a line that shuts to one triangle."""
        off = t - (s.power - 0.92)
        if t < 0.08: return out * 0
        if t < 0.30: v, h, glow = max(0.004, np.clip((t - 0.08) / 0.20, 0, 1) ** 2.2), 1.0, np.clip((0.30 - t) / 0.2, 0, 1)
        elif off >= 0: v, h, glow = max(0.004, np.exp(-off / 0.032)), np.clip(1 - (off - 0.13) / 0.14, 0, 1) ** 1.5, np.clip(1 - (off - 0.27) / 0.05, 0, 1)
        else: return out
        y, x = (np.arange(OH) + 0.5) / OH - 0.5, (np.arange(OW) + 0.5) / OW - 0.5
        yy, xx = y / v, x / max(h, 0.002)
        pic = out[np.clip(((yy + 0.5) * OH).astype(int), 0, OH - 1)][:, np.clip(((xx + 0.5) * OW).astype(int), 0, OW - 1)] * ((np.abs(yy) < 0.5)[:, None, None] * (np.abs(xx) < 0.5)[None, :, None])
        line = np.exp(-(y * OH / (2.2 + 260 * v)) ** 2)[:, None] * np.exp(-(x / (0.52 * h + 0.004)) ** 8)[None]
        pic = pic + (line * glow * (0.95 if v < 0.1 else 0.95 * (0.1 / v) ** 0.8))[..., None] * np.array([0.92, 0.97, 1.0], np.float32)
        if off > 0.20:                                                           # and that is all that is left
            X, Y = x[None] * OW, y[:, None] * OH; d = np.maximum(Y - 13, np.abs(X) * 0.866 - Y * 0.5 - 13 * 0.77)
            pic = pic + ((np.clip(0.5 - d / 5, 0, 1) + 0.22 * np.exp(-(X * X + Y * Y) / 34**2)) * np.clip((off - 0.20) / 0.06, 0, 1) * np.exp(-max(0, off - 0.42) / 0.16))[..., None] * np.array([1.35, 0.62, 0.32], np.float32)
        return pic.astype(np.float32)

UPG_X, UPG_Y = up(OW // 8, OW).T, up(OH // 8, OH)

def run(a):
    src, dst, f0, n, look, hits, crf, power = a
    dec = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-threads', '1', '-ss', f'{max(0, f0 / FPS - 0.01):.4f}', '-i', src, '-frames:v', str(n), '-vf', f'scale={W}:{H}:flags=area', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
    one = dst.endswith('.png')
    enc = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{OW}x{OH}', '-r', str(FPS), '-i', '-', *(['-frames:v', '1'] if one else ['-threads', '1', '-c:v', 'libx264', '-preset', 'fast', '-crf', str(crf), '-pix_fmt', 'yuv420p']), dst], stdin=subprocess.PIPE)
    st = Set(look, hits, power)
    for i in range(n):
        b = dec.stdout.read(W * H * 3)
        if len(b) < W * H * 3: raise SystemExit(f'frame {f0 + i} is missing')
        enc.stdin.write(st.frame(np.frombuffer(b, np.uint8).reshape(H, W, 3), f0 + i).tobytes())
    enc.stdin.close(); dec.stdout.close(); dec.wait(); return enc.wait()

if __name__ == '__main__':
    p = argparse.ArgumentParser(); p.add_argument('src'); p.add_argument('dst'); p.add_argument('--look', default='vhs', choices=L); p.add_argument('--from', dest='a', type=float, default=0)
    p.add_argument('--to', type=float); p.add_argument('--hits', default=''); p.add_argument('--jobs', type=int, default=4); p.add_argument('--crf', type=float, default=19); p.add_argument('--at', type=float)
    p.add_argument('--power', type=float, default=0, help='length of the film: the set is switched on at 0 and off at the end')
    o = p.parse_args(); hits = [float(x) for x in o.hits.split(',') if x]
    if o.at is not None: sys.exit(run((o.src, o.dst, round(o.at * FPS), 1, o.look, hits, o.crf, o.power)))
    total = int(subprocess.check_output(['ffprobe', '-v', 'error', '-count_packets', '-select_streams', 'v', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', o.src]).strip().strip(b','))
    f0, f1 = round(o.a * FPS), min(total, round(o.to * FPS) if o.to else total); step = max(48, min(150, -(-(f1 - f0) // o.jobs)))
    with tempfile.TemporaryDirectory(dir=os.path.dirname(os.path.abspath(o.dst))) as d:
        jobs = [(o.src, f'{d}/{f:06d}.mp4', f, min(step, f1 - f), o.look, hits, o.crf, o.power) for f in range(f0, f1, step)]
        with ProcessPoolExecutor(o.jobs) as ex:
            if any(ex.map(run, jobs)): sys.exit('a part failed')
        open(f'{d}/l.txt', 'w').write(''.join(f"file '{j[1]}'\n" for j in jobs))
        subprocess.check_call(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', f'{d}/l.txt', '-c', 'copy', '-movflags', '+faststart', o.dst])
    print(o.dst, f1 - f0, 'frames')
