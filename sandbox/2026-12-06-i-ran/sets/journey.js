// i-ran · the journey: the places chorus 2's run passes through (bars 108–112), painted as 1990s
// anime backgrounds for the run's side camera. Global: Journey. Needs CelPaint, CelFilm, Song,
// sets/sky.js (Sky), sets/town.js (Town) and sets/avenue.js (Avenue: its kit and its rigs) loaded
// first; sets/crossing.js (Crossing: the night's grade) is used when it is there.
//
// THE CAMERA. Chorus 1's road shot, as it is (sets/road.js 'pan' on Avenue's rig 'side'): level, the
// eye 1.2 m up, f 1000, the horizon on the frame's middle line (cx 720, cy 540), looking +x across
// the line he runs on. He runs on x = −0.6 (LINE.x), 2.4 m from the eye (x −3.0), towards +z, which
// is screen-left, at 4.9 m/s (a step of 2.0 m on every beat): one world's bar is 8.2 m of z. Each
// world is its own plan in metres in that frame (y up from the ground he runs on, z along his way)
// and Avenue's machinery paints it: every thing of the plan is a PIECE painted once from the station
// where it is in the middle of the frame and slid by f·Δz/d (the nearer the faster); a flat that
// lies along his way (the water, a bank, a road at another height) is sheared as its rows' depths
// say (mv.plane); a face square to his way (a bridge's truss, a breakwater) turns about the frame's
// middle (mv.zw); the ground he runs on is painted in strips and sheared row by row. So a world is
// a long painting slid on ones, its layers at their own speeds, as a cel pan is. Each world is its
// own rig ('journey-dawn' …): RIGS.side's lens with only that world in it.
//
// THE WORLDS (each one bar, each its own hour and light; the cloud's corner, upper right, is left
// clear sky in all of them: nothing tall stands there but what passes close by):
//   'dawn'      the river at dawn, before the sun is up: the left bank's crest path in sets/town.js's
//               plan (x_town = x + 26.9, y_town = y + 7.5, z_town = z + 126: he runs downstream
//               along the crest, 20 m short of the railway), looking across the river at the right
//               bank. The path, the river's rail, the water with mist lying on it, the far bank's
//               revetment and grass, the roofs under it, the red truss's far span and its pier on
//               the left, the viaduct going off over the roofs, the hills inland; the sky pale gold
//               low on the right where the sun will come up, rose higher, a greyed blue overhead.
//   'rice'      rice fields at noon: a raised earth road between flooded paddies, young rice in rows
//               standing in water that gives back the sky, blue mountains, a heat shimmer over the
//               far fields; a line of telegraph poles across the paddies, one on the road; a country
//               bus stop: a wooden shelter with a bench, its round sign on a post, a timetable.
//   'sea'       the coast road at sunset: a white guard rail on the sea's side, the single track of
//               a coastal line beyond it, a level crossing where a lane crosses the track to the
//               shore, the sea to the horizon with the sun on it on the left, a breakwater with its
//               light, waves breaking on it.
//   'mountain'  a mountain road at night: the outer edge of a hairpin's upper leg, its white guard
//               rail, a lamp on a wooden pole with moths, the convex mirror and the hairpin's sign
//               where the road turns away on the left, the lower leg below, cedars dark against
//               the stars.
//   'pier'      postcard 2 (bar 112): the end of a wooden pier at night over black water, from low
//               and a little above: one fixed camera, Journey.cam('pier').
//
// THE API
//   Journey.back(g, env, world, t, o)   everything behind the runner. o: z (the camera's z, which
//       keeps him in the middle: his own z; default LINE.z0 + 4.9·t), part ('all' | 'far' | 'near':
//       'far' is the sky, the ground and everything deeper than FAR m, 'near' the rest, so that the
//       round cloud is drawn between them), smear (seconds of exposure: the layers smeared along
//       the run as chorus 1's road is, the nearer the longer; 0 or absent: none), between(g, c)
//       (drawn after the far part when part is 'all': the cloud). Returns the camera (a CelPaint
//       camera, as Avenue.sideBack's) for the figures. 'pier' ignores z and smear.
//   Journey.fore(g, env, world, t, o)   what stands between the camera and him (o as back)
//   Journey.cam(world, z)               the camera (the pier's is fixed)
//   Journey.light(world, x, z, y, t)    (col, k) → paint: a figure's light where it stands (k: how
//       the surface takes it, −1 turned away … 1 facing): dawn's soft gold from the bright sky on
//       the right, noon's white light from above (shade side: shade 1 or −1 as the figure likes,
//       the sun is overhead and a little behind the camera), sunset's orange from the left (the
//       second tone on the right: Mob's shade 1), the night's blue through the crossing's grade
//       with the lamp's pool, the pier's lamp
//   Journey.SUN[world]                  { dir (towards the light, world axes), col, shadow: { dx, dz,
//       a } a cast shadow's direction and length per metre of height on the ground, and its alpha }
//   Journey.MARKS[world]                { riku: [x, z] (where he is at the bar's middle), akane:
//       [x, z] (rice, sea: where she stands, he passes her at the bar's middle), … }
//   Journey.LINE                        { x, z0, z1, speed, stride }: his line, the bar's z
//   Journey.prepare(env, world)         paints the pieces now (else on the first drawing)
//
// REFERENCES looked at (photos, not kept; traits taken are in each world's comments): Japanese
// rice-field bus stops (wooden or tin shelters, benches with cushions left by locals, round stop
// signs on a pipe post with a weighted base, timetable boards with a few times an hour); coastal
// level crossings of single-track lines (the yellow-and-black crossbuck, the two red lamps in black
// hoods back to back, the striped arm standing up beside its box, the rubber deck between the
// rails); mountain hairpins (the orange-rimmed convex mirror on an orange pole at the bend, the
// yellow diamond with the hairpin arrow, white W-beam guard rails with round reflectors on their
// posts, rust run from the bolts); wooden piers (planks across stringers with gaps, two nails at
// every crossing, piles with weed at the waterline, a mooring post with turns of rope).
const Journey = (() => {
    const K = Avenue.kit, P = CelPaint;
    const { pc, mix, mul, tone, css, clamp, lerp, smooth, W, H, tools, boxed, area, grade, poly, rule, rect, mid, sideCam, RIGS, WORLDS } = K;
    const RIG = RIGS.side, EX = RIG.x, EY = RIG.y, F = RIG.f, CX = RIG.cx, CY = RIG.cy, DEG = Math.PI / 180;
    const LINE = { x: -0.6, z0: 0, z1: 8.2, speed: 4.9, stride: 4.0 };
    const SPAN = [-4, 13];           // the camera's z the pieces cover (the bar's 0…8.2 and room either side)
    const FAR = 40;                  // the depth that parts 'far' from 'near'
    const twos = (t) => Math.floor(t * 12 + 1e-6) / 12;
    const hsh = (s) => P.rng(String(s))();
    const dep = (x) => x - EX;       // depth of a place at x (the camera looks +x)
    const scAt = (x) => F / Math.max(0.05, dep(x));

    // ------------------------------------------------------------------ light
    // Designed, as the other sets' is: k is how a surface takes the light (−1 turned away … 1
    // facing it); the light sets the value and the cast, the shade goes into the period's warm grey,
    // dusk brown or slate (never a lilac), and the air takes what is far by its depth.
    function lightMaker(o) {
        const tint = o.tint, warm = pc(o.warm), shade = pc(o.shade), haze = typeof o.haze === 'function' ? o.haze : () => pc(o.haze);
        return (col, p, k = 0) => {
            col = pc(col);
            const kk = clamp(k, -1.3, 1.2), v = o.v0 + o.vk * kk;
            let out = [col[0] * v * tint[0], col[1] * v * tint[1], col[2] * v * tint[2]];
            out = kk > 0 ? mix(out, warm, o.warmK * kk) : mix(out, shade, o.shadeK * -kk);
            const d = Math.max(0, p[0] - EX), hz = o.hazeMax * (1 - Math.exp(-d / o.hazeD));
            return hz > 0.002 ? mix(out, haze(p, d), hz) : out;
        };
    }

    // ------------------------------------------------------------------ the painter's kit for one camera
    function kitFor(g, c, light) {
        const S = {
            light: (col, z, k = 0, y = 1.2, x = 0) => light(col, [x ?? 0, y, z], k),
            inside: (col, z, k = 0, x = 0, y = 1.2) => light(col, [x, y, z], k - 0.6),
            glowing: (col) => pc(col),
            sAt: (z, x = 0, y = 1.2) => c.F / Math.max(0.3, c.depth([x, y, z])),
            dz: (z, x = 0, y = 1.2) => c.depth([x, y, z]),
            unit: () => {}, live: () => {},
        };
        const E = tools(g, c, S);
        E.Lf = light;
        // a stroke through points of the plan, cut where it passes behind the near plane
        E.stroke3 = (pts3, wd, col, so) => {
            const nr = Math.max(c.near, 0.05), runs = [];
            let run = [];
            for (let i = 0; i < pts3.length; i++) {
                const p = pts3[i], d = c.depth(p);
                if (i > 0) {
                    const q = pts3[i - 1], dq = c.depth(q);
                    if ((d >= nr) !== (dq >= nr)) { const u = (nr - dq) / (d - dq); run.push(c.pt([q[0] + (p[0] - q[0]) * u, q[1] + (p[1] - q[1]) * u, q[2] + (p[2] - q[2]) * u])); if (d < nr) { runs.push(run); run = []; } }
                }
                if (d >= nr) run.push(c.pt(p));
            }
            runs.push(run);
            for (const r of runs) if (r.length > 1) P.stroke(g, r, wd, col, so);
        };
        // a dab at a point of the plan, sized in metres
        E.dab3 = (p, wm, hm, rot, col, o = {}) => { const q = c.pt(p), s = E.sc(p); P.dab(g, q[0], q[1], Math.max(0.6, wm * s), Math.max(0.6, hm * s), rot, col, o); };
        // a face at x = const facing the camera: u from screen-left (z1) to screen-right (z0), v up
        E.faceX = (x, z0, z1, y0, y1) => (u, v) => c.pt([x, lerp(y0, y1, v), lerp(z1, z0, u)]);
        // a plane y = const: u screen-left → right (z1 → z0), v away (x0 → x1)
        E.flatY = (y, x0, x1, z0, z1) => (u, v) => c.pt([lerp(x0, x1, v), y, lerp(z1, z0, u)]);
        E.items = [];
        E.put = (id, p, draw, box, opt = {}) => {
            if (!c.shows(box, 80)) return;
            E.items.push({ id, p, draw, box, first: opt.first ?? 0, mv: opt.mv, at: opt.at, tag: null, zkey: false, x0: 0, z: c.depth(p), light: opt.light });
        };
        return E;
    }
    const wdt = (E, p, m, lo = 0.6, hi = 40) => clamp(E.sc(p) * m, lo, hi);

    // ------------------------------------------------------------------ small painters
    // Blades of grass standing on the ground along a line (z0 → z1 at x, ±xw): n per metre, h tall
    // (metres), in the paints cols (dark, mid, lit), leaning lean; o.seed, o.dew (glints), o.flowers
    function tufts(E, x, xw, z0, z1, y, h, cols, o = {}) {
        const r = P.rng(o.seed ?? 'tf' + x + '/' + z0), n = Math.round((z1 - z0) * (o.n ?? 14)), pm = [x, y, (z0 + z1) / 2], sc = E.sc(pm);
        const [dk, md, lt] = cols.map((cc) => E.L(cc, pm, 0));
        // the clumps' dark bases first
        for (let k = 0; k < n / 4; k++) { const z = lerp(z0, z1, r()), xx = x + (r() - 0.5) * 2 * xw; E.dab3([xx, y + h * 0.12, z], h * (0.5 + r() * 0.6), h * 0.22, 0, mix(dk, pc('#2e2a2c'), 0.25), { alpha: 0.7, seed: k }); }
        for (let k = 0; k < n; k++) {
            const z = lerp(z0, z1, r()), xx = x + (r() - 0.5) * 2 * xw, hh = h * (0.45 + r() * 0.75), ln = (o.lean ?? 0) + (r() - 0.5) * 0.5, kk = r();
            const a = [xx, y, z], b = [xx, y + hh * 0.55, z + ln * hh * 0.25], e = [xx, y + hh, z + ln * hh * 0.6 + (r() - 0.5) * hh * 0.15];
            E.stroke3([a, b, e], clamp(sc * h * 0.06, 0.8, 5), kk < 0.35 ? dk : kk < 0.8 ? md : lt, { t0: 1, t1: 0.1, alpha: 0.95, seed: k });
            if (o.dew && kk > 0.86 && sc > 60) E.dab3(e, 0.012, 0.012, 0, E.L(pc('#fffaf0'), e, 1), { alpha: 0.9, seed: k + 7 });
            if (o.seedHeads && kk > 0.9) { const q = c3(E, e); P.dab(E.g, q[0], q[1], Math.max(1, sc * 0.02), Math.max(1.4, sc * 0.07), ln * 0.4, E.L(pc(o.seedHeads), e, 0.3), { seed: k }); }
        }
        if (o.flowers && sc > 30) for (let k = 0; k < (z1 - z0) * o.flowers; k++) { const z = lerp(z0, z1, r()), p = [x + (r() - 0.5) * xw, y + h * (0.3 + r() * 0.5), z]; E.dab3(p, 0.03, 0.026, 0, E.L(pc(o.flowerCol ?? '#f2ead2'), p, 0.4), { seed: k + 40 }); }
    }
    const c3 = (E, p) => E.c.pt(p);
    // A pipe between two points of the plan, r its radius: body, a dark underside, a light along its top
    function pipe(E, a, b, r, col, o = {}) {
        const pm = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], w = Math.max(0.8, E.sc(pm) * r * 2);
        const A = E.c.pt(a), B = E.c.pt(b);
        rule(E.g, A, B, E.L(col, pm, o.k ?? 0), w, { dry: 0, over: 0, taper: false, seed: o.seed });
        if (w > 2.5) {
            const off = (p, d) => [p[0], p[1] + d];
            rule(E.g, off(A, w * 0.28), off(B, w * 0.28), E.L(col, pm, -0.9), w * 0.4, { dry: 0, over: 0, taper: false, alpha: 0.7, seed: (o.seed ?? 1) + 3 });
            rule(E.g, off(A, -w * 0.24), off(B, -w * 0.24), E.L(o.hi ?? pc('#fffaf0'), pm, 0.8), w * 0.22, { dry: 0.25, over: 0, taper: false, alpha: 0.75, seed: (o.seed ?? 1) + 5 });
        }
    }
    // a hand-ruled line between two points of the plan
    const line3 = (E, a, b, col, w, o = {}) => { const s = E.c.seg(a, b); if (s) rule(E.g, s[0], s[1], col, w, { dry: 0.1, ...o }); };

    // ------------------------------------------------------------------ the sky (a frame, painted once)
    // A bed laid from a function of the frame's point (u, v) at low resolution, then dragged over with
    // a wide level brush in the neighbouring tones and mottled: as sets/sky.js lays its own.
    function skyBed(g, colAt, seed, o = {}) {
        const q = 6, x0 = -40, y0 = -40, w = Math.ceil((W + 80) / q), h = Math.ceil(((o.bottom ?? CY + 60) + 40) / q);
        const t = document.createElement('canvas');
        t.width = w; t.height = h;
        const tg = t.getContext('2d'), im = tg.createImageData(w, h), d = im.data;
        for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
            const c = colAt(x0 + (x + 0.5) * q, y0 + (y + 0.5) * q);
            d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
        }
        tg.putImageData(im, 0, 0);
        g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
        g.drawImage(t, x0, y0, w * q, h * q);
        P.streaks(g, { x: x0, y: y0, w: W + 80, h: (o.bottom ?? CY + 60) + 40 }, {
            seed: 'jsky/' + seed, n: o.n ?? 320, len: 420, w: 15, dir: 0, spread: 0.015, a: o.a ?? 0.26,
            cols: (x, y, r) => tone(colAt(x, y + (r() - 0.5) * 60), (r() - 0.5) * 0.02),
        });
        P.mottle(g, 'jsky/' + seed, { amp: o.mottle ?? 7 });
    }
    // a ramp of stops [[at, colour]…] read at u (0…1), with soft joins
    const ramp = (stops, u) => {
        if (u <= stops[0][0]) return pc(stops[0][1]);
        for (let i = 1; i < stops.length; i++) if (u <= stops[i][0]) { const a = stops[i - 1], b = stops[i], s = (u - a[0]) / (b[0] - a[0]); return mix(pc(a[1]), pc(b[1]), s * s * (3 - 2 * s)); }
        return pc(stops[stops.length - 1][1]);
    };

    // ---- clouds, as sets/sky.js paints them (its cumulus, bar and cirrus, ported: a cloud there is
    // a lit volume; the tones and the light are each world's own)
    function cumulus(g, w, h, o) {
        const r = P.rng(o.seed), L = o.L, c = o.c, Kk = o.k ?? 1, box = o.box, sd = P.seedOf(o.seed);
        const heads = [[(r() - 0.5) * 0.7, 1], [(r() - 0.5) * 1.3, 0.5 + r() * 0.3], [(r() - 0.5) * 1.6, 0.3 + r() * 0.2]];
        const top = (u) => { let k = 0.26; for (const [hu, hh] of heads) k = Math.max(k, hh * Math.exp(-(((u - hu) / 0.32) ** 2))); return h * k * Math.max(0, 1 - Math.abs(u) ** 2.6) ** 0.5; };
        const cols = Math.round(clamp(o.wd * 0.9, 5, 20)), puffs = [];
        const rimOf = (p, n) => { for (let k = 0; k < n; k++) { const a = -Math.PI * (0.06 + 0.88 * ((k + 0.2 + 0.6 * r()) / n)), rad = p.ry * (0.22 + 0.26 * r()); puffs.push({ x: p.x + Math.cos(a) * p.rx * 0.84, y: p.y + Math.sin(a) * p.ry * 0.84, rx: rad * 1.2, ry: rad, rz: rad, z: p.z + p.rz * 0.25 }); } };
        for (let i = 0; i < cols; i++) {
            const u = -0.93 + (1.86 * (i + 0.5 + (r() - 0.5) * 0.6)) / cols, tp = top(u), col = [];
            for (let y = 0, k = 0; y < tp * 0.86 && k < 10; k++) {
                const rad = clamp(lerp(0.19, 0.075, y / h) * h * (0.75 + 0.6 * r()), h * 0.045, Math.max(h * 0.05, tp * 0.7));
                const p = { x: (u * w) / 2 + (r() - 0.5) * rad * 0.8, y: -(y + rad * 0.72), rx: rad * (1.1 + 0.45 * r()), ry: rad * (0.9 + 0.2 * r()) };
                p.rz = (p.rx + p.ry) * 0.42; p.z = h * (0.2 * (1 - y / h) + 0.1 * (r() - 0.5));
                col.push(p); y += rad * (0.7 + 0.35 * r());
            }
            puffs.push(...col);
            for (const p of col) { if (p.ry < h * 0.07) continue; for (let k = 0, n = 1 + Math.floor(r() * 3); k < n; k++) { const a = r() * 6.2832, dd = 0.15 + 0.6 * r(), rad = p.ry * (0.26 + 0.22 * r()); puffs.push({ x: p.x + Math.cos(a) * dd * p.rx, y: p.y + Math.sin(a) * dd * p.ry * 0.9, rx: rad * (1.05 + 0.3 * r()), ry: rad, rz: rad * 0.9, z: p.z + p.rz * Math.sqrt(1 - dd * dd) - rad * 0.52 }); } }
            col.forEach((p, k) => { const fromTop = col.length - 1 - k; if (fromTop === 0) rimOf(p, 4); else if (p.ry > h * 0.09 && r() < 0.6) rimOf(p, 3); });
        }
        for (let i = 0, n = Math.round(cols * 0.9); i < n; i++) { const rx = w * (0.05 + r() * 0.09), ry = h * (0.03 + r() * 0.03); puffs.push({ x: (r() * 2 - 1) * w * 0.46, y: -ry * (0.5 + r()), rx, ry, rz: ry * 1.6, z: h * (0.12 + 0.12 * r()) }); }
        const pw = Math.max(2, Math.ceil(box.w * Kk)), ph = Math.max(2, Math.ceil(box.h * Kk)), N = pw * ph, sig = h * 0.02;
        const zb = new Float32Array(N).fill(-1e9), cov = new Float32Array(N), ax = new Float32Array(N), ay = new Float32Array(N), az = new Float32Array(N);
        const each = (fn) => { for (const p of puffs) { const x0 = Math.max(0, Math.floor((p.x - p.rx - box.x) * Kk)), x1 = Math.min(pw - 1, Math.ceil((p.x + p.rx - box.x) * Kk)), y0 = Math.max(0, Math.floor((p.y - p.ry - box.y) * Kk)), y1 = Math.min(ph - 1, Math.ceil((p.y + p.ry - box.y) * Kk)); for (let py = y0; py <= y1; py++) { const dy = (box.y + (py + 0.5) / Kk - p.y) / p.ry; for (let px = x0; px <= x1; px++) { const dx = (box.x + (px + 0.5) / Kk - p.x) / p.rx, d2 = dx * dx + dy * dy; if (d2 < 1) fn(p, py * pw + px, dx, dy, Math.sqrt(1 - d2), d2); } } } };
        each((p, i, dx, dy, s, d2) => { const z = p.z + p.rz * s, e = (1 - Math.sqrt(d2)) * Math.min(p.rx, p.ry) * Kk + 0.5; if (z > zb[i]) zb[i] = z; if (e > cov[i]) cov[i] = e; });
        each((p, i, dx, dy, s) => { const wt = Math.exp((p.z + p.rz * s - zb[i]) / sig); ax[i] += (wt * dx * p.rz) / p.rx; ay[i] += (wt * dy * p.rz) / p.ry; az[i] += wt * s; });
        const t = document.createElement('canvas'); t.width = pw; t.height = ph;
        const tg = t.getContext('2d'), im = tg.createImageData(pw, ph), d = im.data;
        const R = [c.deep, c.sh, c.mid, c.lit, c.hi], TH = [0.2, 0.4, 0.6, 0.85], SW = 0.028;
        const l2 = Math.hypot(L[0], L[1]) || 1, ux = L[0] / l2, uy = L[1] / l2, rise = L[2] / l2;
        const zAt = (X, Y) => { const px = Math.floor((X - box.x) * Kk), py = Math.floor((Y - box.y) * Kk); return px < 0 || py < 0 || px >= pw || py >= ph ? -1e9 : zb[py * pw + px]; };
        for (let py = 0, i = 0; py < ph; py++) for (let px = 0; px < pw; px++, i++) {
            if (cov[i] <= 0) continue;
            const X = box.x + (px + 0.5) / Kk, Y = box.y + (py + 0.5) / Kk, yb = Y / h, nl = Math.hypot(ax[i], ay[i], az[i]) || 1, nx = ax[i] / nl, ny = ay[i] / nl, nz = az[i] / nl;
            let shd = 0;
            for (const sp of [0.05, 0.11, 0.2]) shd = Math.max(shd, smooth(0, h * 0.045, zAt(X + ux * sp * h, Y + uy * sp * h) - (zb[i] + rise * sp * h)));
            const edge = 1 - nz, face = Math.max(0, nx * ux + ny * uy);
            const T = 0.5 + 0.5 * (nx * L[0] + ny * L[1] + nz * L[2]) - 0.26 * shd - 0.2 * (1 - smooth(0.03, 0.38, -yb)) + c.rim * (0.85 * smooth(0.14, 0.62, edge) * face + 0.2 * smooth(0.55, 0.95, edge)) + 0.055 * P.n2(sd, X / (h * 0.11), Y / (h * 0.07)) + 0.012 * P.n2(sd + 5, X / (h * 0.03), Y / (h * 0.03));
            let col = R[0];
            for (let j = 0; j < 4; j++) { const u = smooth(TH[j] - SW, TH[j] + SW, T); if (u > 0) col = mix(col, R[j + 1], u); }
            if (T < 0.5) col = mix(col, c.sky, 0.3 * smooth(0.5, 1, edge) * (1 - face));
            const br = 1 + (T - 0.5) * 0.035, fade = smooth(0.035, -0.06, yb + 0.045 * P.n2(sd + 9, X / (h * 0.16), 0.5) + 0.02 * P.n2(sd + 11, X / (h * 0.045), Y / (h * 0.045)));
            const a = clamp(cov[i] + 1.2 * P.n2(sd + 3, X / 9, Y / 9)) * fade, j4 = i * 4;
            d[j4] = col[0] * br; d[j4 + 1] = col[1] * br; d[j4 + 2] = col[2] * br; d[j4 + 3] = Math.round(255 * a);
        }
        tg.putImageData(im, 0, 0);
        g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
        g.drawImage(t, box.x, box.y, box.w, box.h);
        for (let i = 0; i < 8; i++) { const x0 = (r() * 2 - 1.1) * w * 0.5, l = w * (0.08 + r() * 0.18), y = h * (-0.035 + r() * 0.07); P.stroke(g, [[x0, y], [x0 + l * 0.5, y + h * 0.012 * (r() - 0.5)], [x0 + l, y + h * 0.014 * (r() - 0.5)]], h * (0.012 + r() * 0.02), i % 3 ? c.sh : c.deep, { t0: 0.05, t1: 0.05, alpha: 0.45 + r() * 0.3, seed: o.seed + 'w' + i }); }
    }
    // a bar of cloud low over the horizon, w long and th thick about y = 0: the light under it (c.lit) or over it
    function cbar(g, w, th, o) {
        const r = P.rng(o.seed), c = o.c, n = 3 + Math.floor(r() * 3), under = o.under ?? 1;
        for (let k = 0; k < n; k++) {
            const x0 = -w / 2 + r() * w * 0.34, x1 = w / 2 - r() * w * 0.34, y = (r() - 0.5) * th * 1.5;
            const pts = [[x0, y], [(x0 + x1) / 2, y + (r() - 0.5) * th * 0.6], [x1, y + (r() - 0.5) * th * 0.5]], tw = th * (0.5 + r() * 0.8);
            P.stroke(g, pts.map((q) => [q[0], q[1] - tw * 0.22]), tw * 0.8, c.sh, { t0: 0.04, t1: 0.04, seed: o.seed + 's' + k });
            P.stroke(g, pts, tw, c.mid, { t0: 0.04, t1: 0.04, seed: o.seed + k });
        }
        for (let k = 0; k < 4; k++) {
            const x0 = -w * 0.44 + r() * w * 0.4, l = w * (0.18 + r() * 0.3), y = under * th * (0.2 + r() * 0.6);
            P.stroke(g, [[x0, y], [x0 + l / 2, y + th * 0.1], [x0 + l, y - th * 0.05]], th * (0.25 + r() * 0.2), c.lit, { t0: 0.04, t1: 0.04, seed: o.seed + 'l' + k });
        }
        if (c.hi) for (let k = 0; k < 3; k++) { const x0 = -w * 0.3 + r() * w * 0.4, l = w * (0.1 + r() * 0.2), y = under * th * (0.45 + r() * 0.4); P.stroke(g, [[x0, y], [x0 + l, y + th * 0.04]], th * 0.12, c.hi, { t0: 0.04, t1: 0.04, alpha: 0.85, seed: o.seed + 'h' + k }); }
    }

    // ------------------------------------------------------------------ the worlds
    const WD = {};   // name → { light, sky(g), ground(E, z0, z1), items(E), live(rig, zc, t), marks, sun, night }

    // =================================================================== DAWN
    // The river at dawn, from sets/town.js's plan (its left bank: RIVER 20, REV 22.6/3.2, CREST 26…29.5
    // at 7.5; the railway at z 150: rails 12, top chord 19, half 2.7, truss x −23…23, pier x 0).
    // Before sunrise: no sun on anything yet, no cast shadows; the light is the sky's, brightest low on
    // the right (the sun comes up there, beyond the frame: the plan's sunset was at azimuth 38°, a
    // summer sunrise 120° round from it). So the far bank and its roofs are against the light: cool
    // and soft, the mist on the water pale rose-gold, the near things warm-lit from the bright sky.
    const TX = 26.9, TY = 7.5, TZ = 126;            // town = ours + (TX, TY, TZ)
    const DW = {
        water: -7.5, revFoot: 20 + TX, revTop: 22.6 + TX, revY: 3.2 - TY, crest0: 26 + TX, crest1: 29.5 + TX, foot: 36 + TX, road: 41 + TX, ground: 0.8 - TY, town: 47 + TX,
        rail: { x: 0.65, ys: [0.55, 1.0], step: 2 },
        truss: { zn: 150 - 2.7 - TZ, zf: 150 + 2.7 - TZ, x0: -23 + TX, x1: 23 + TX, pier: TX, yb: 12 - TY - 0.9, yt: 19 - TY, panel: 4.6 },
    };
    const DP = {   // dawn's paints (the town's family, the 90s values)
        path: pc('#b9a596'), pathWet: pc('#8f8186'), grit: pc('#d8c8b6'), grass: pc('#86a08a'), grassDark: pc('#566f6c'), grassLit: pc('#d6cfa0'),
        rail: pc('#e6dcd6'), railRust: pc('#a5715e'), concrete: pc('#cbbdbd'), water: pc('#5d6d84'), mist: pc('#f7e2d4'),
        steel: pc('#c0646c'), steelDark: pc('#7d4a55'), deck: pc('#4f4652'), roofs: ['#6f7c93', '#7d6c74', '#6c8288', '#5a667c', '#866f72'].map(pc), walls: ['#d9c4bc', '#cfc6bb', '#c6c9c6', '#d8c2c0'].map(pc),
        hill: pc('#93a0b8'), hillFar: pc('#b4b4c2'), lit: pc('#ffd59a'), ink: pc('#4a4452'),
    };
    // the sky's paint at a point of the frame: pale gold low on the right (the sunrise beyond the
    // frame's right edge), peach, rose, a warm pale grey and a greyed blue overhead (no lilac)
    const DAWN_STOPS = [[0, '#fae2b4'], [0.035, '#f6d1ac'], [0.09, '#eebba9'], [0.17, '#dcb0aa'], [0.28, '#cdb7b0'], [0.42, '#b5b7c0'], [0.62, '#93a3ba'], [1, '#7489a8']];
    const dawnSky = (u, v) => {
        const e = (CY - v) / F, a = (u - CX) / F, near = Math.exp(-(((a - 1.6) / 1.1) ** 2));
        const c = ramp(DAWN_STOPS, clamp(e / (0.62 - 0.22 * near)));
        return mix(c, pc('#fff0c8'), 0.55 * near * Math.exp(-Math.max(0, e) / 0.05));
    };
    WD.dawn = {
        light: lightMaker({ tint: [1.0, 0.95, 0.9], v0: 0.86, vk: 0.12, warm: '#ffd9a6', warmK: 0.14, shade: '#6f6c7a', shadeK: 0.2, hazeMax: 0.62, hazeD: 160, haze: (p, d) => mix(pc('#e6c9bc'), pc('#f2d6b4'), clamp((p[2] - 4) / -80 + 0.3)) }),
        sun: { dir: [0.37, 0.05, -0.93], col: pc('#ffd9a6'), shadow: null },
        marks: { riku: [LINE.x, 4.1] },
        sky(g) {
            skyBed(g, dawnSky, 'dawn');
            // a waning moon, pale, high on the left (it is in the west at dawn)
            const mx = 260, my = 150, mr = 17;
            P.path(g, P.oval(mx, my, mr, mr, 24)); g.fillStyle = css(pc('#f6eadf'), 0.85); g.fill();
            g.save(); P.path(g, P.oval(mx, my, mr, mr, 24)); g.clip();
            P.path(g, P.oval(mx - mr * 0.75, my - 2, mr * 1.05, mr * 1.1, 24)); g.fillStyle = css(dawnSky(mx - mr, my), 0.92); g.fill();
            for (const [dx, dy, rr] of [[4, -5, 3], [8, 4, 2.4], [2, 7, 1.8]]) P.dab(g, mx + dx, my + dy, rr * 2, rr * 1.6, 0, pc('#d9cfcf'), { alpha: 0.5 });
            g.restore();
            // long bars of stratus low over the far bank, lit from under by the coming sun; one high streak
            const tc = (k) => ({ sh: mix(pc('#9c98a6'), pc('#b0a3a6'), k), mid: mix(pc('#c7aaa8'), pc('#d9b2a6'), k), lit: mix(pc('#f4c9a6'), pc('#ffe0b0'), k), hi: pc('#fff1cc') });
            for (const [x, y, w, th, k, s] of [[330, 430, 520, 9, 0.2, 'b1'], [610, 470, 380, 6, 0.4, 'b2'], [140, 395, 300, 7, 0.1, 'b3'], [880, 488, 300, 5, 0.75, 'b4'], [520, 330, 420, 5, 0.15, 'b5'], [200, 255, 260, 4, 0.05, 'b6']]) {
                g.save(); g.translate(x, y); cbar(g, w, th, { seed: 'jd/' + s, c: tc(k) }); g.restore();
            }
            P.gouache(g, 1);
        },
        ground: (E, z0, z1) => dawnGround(E, z0, z1),
        items: (E) => dawnItems(E),
        live: (rig, zc, t) => dawnLive(zc, t),
    };
    // the crest path (y 0, x −3.2 … 0.95): packed earth and grit, two worn tracks, last night's
    // puddles giving back the gold, the grass creeping in from the river's edge, a fallen leaf
    function dawnGround(E, z0, z1) {
        const { g } = E, r = P.rng('jdg' + z0), pm = [0.2, 0, (z0 + z1) / 2];
        const q = E.flatY(0, -3.2, 0.95, z0, z1);
        area(g, rect(q, 0, 1, 0, 1), E.L(DP.path, pm, 0.3), { seed: 'jdg/a' + z0, drift: 0.04, dir: 0, wob: 0.3 });
        // the worn tracks: paler and smoother where feet and wheels go
        for (const [x, w] of [[-1.55, 0.5], [-0.35, 0.45]]) { const qq = E.flatY(0, x - w / 2, x + w / 2, z0, z1); area(g, rect(qq, 0, 1, 0, 1), E.L(mix(DP.path, DP.grit, 0.35), pm, 0.4), { seed: 'jdg/t' + x + z0, drift: 0.03, wob: 1.2, streak: 0.6 }); }
        // grit, pebbles, the odd stone with its shade side
        for (let k = 0; k < (z1 - z0) * 70; k++) {
            const p = [lerp(-3.2, 0.9, r()), 0, lerp(z0, z1, r())], s = E.sc(p), big = r() < 0.12;
            const w = (big ? 0.04 + r() * 0.05 : 0.008 + r() * 0.018);
            E.dab3(p, w, w * 0.45, 0, E.L(r() < 0.5 ? DP.grit : tone(DP.path, -0.12, 0.05), p, 0.3), { alpha: 0.85, seed: k });
            if (big && s * w > 6) { const q2 = E.c.pt(p); P.dab(g, q2[0] + s * w * 0.15, q2[1] + s * w * 0.12, s * w * 0.7, s * w * 0.22, 0, E.L(DP.pathWet, p, -0.8), { alpha: 0.6, seed: k + 3 }); }
        }
        // puddles from the night's shower, each with the sky's gold in it and a rim of wet earth
        for (let zz = Math.floor(z0 / 3) * 3; zz < z1; zz += 3) {
            const rr = P.rng('jdp' + zz);
            if (rr() < 0.45) continue;
            const x = -2.4 + rr() * 2.6, z = zz + rr() * 2.5, a = 0.25 + rr() * 0.35, b = 0.12 + rr() * 0.14, ring = [];
            for (let i = 0; i < 16; i++) { const t = (i / 16) * Math.PI * 2, k = 0.8 + 0.35 * P.n1(P.seedOf('pd' + zz), i * 0.7); ring.push([x + Math.sin(t) * b * k, 0.002, z + Math.cos(t) * a * k]); }
            E.fill(ring.map((p) => [x + (p[0] - x) * 1.25, 0.001, z + (p[2] - z) * 1.2]), E.L(DP.pathWet, [x, 0, z], 0), 0.6);
            const pts = E.c.poly(ring), bb = P.bbox(pts);
            if (pts.length < 3) continue;
            g.save(); P.path(g, pts); g.clip();
            // the puddle gives back the sky above the far bank (rows near it: the bright band low on the right)
            P.veil(g, [[bb.x, bb.y], [bb.x + bb.w, bb.y], [bb.x + bb.w, bb.y + bb.h], [bb.x, bb.y + bb.h]], [0, bb.y], [0, bb.y + bb.h], mix(pc('#f6cfae'), pc('#b9b4bc'), 0.2), 1, 0.9, { mid: 0.95 });
            P.veil(g, [[bb.x, bb.y], [bb.x + bb.w, bb.y], [bb.x + bb.w, bb.y + bb.h], [bb.x, bb.y + bb.h]], [bb.x, 0], [bb.x + bb.w, 0], pc('#fbe3b6'), 0, 0.6);
            for (let k = 0; k < 3; k++) { const y = bb.y + bb.h * (0.25 + k * 0.25); rule(g, [bb.x + bb.w * 0.15, y], [bb.x + bb.w * (0.6 + rr() * 0.3), y], pc('#fff3d6'), Math.max(0.8, bb.h * 0.06), { alpha: 0.55, dry: 0.3 }); }
            g.restore();
            P.path(g, pts); g.lineWidth = Math.max(0.8, E.sc([x, 0, z]) * 0.012); g.strokeStyle = css(E.L(tone(DP.pathWet, -0.15), [x, 0, z], -0.5), 0.7); g.stroke();
        }
        // the grass creeping onto the path from the river's edge, flat clumps and runners
        for (let k = 0; k < (z1 - z0) * 10; k++) { const p = [0.55 + r() * 0.4, 0.002, lerp(z0, z1, r())]; E.dab3(p, 0.15 + r() * 0.3, 0.05 + r() * 0.05, 0, E.L(r() < 0.5 ? DP.grass : DP.grassDark, p, 0.1), { alpha: 0.8, seed: k + 300 }); }
        for (let k = 0; k < (z1 - z0) * 4; k++) { const p = [-3.1 + r() * 0.6, 0.002, lerp(z0, z1, r())]; E.dab3(p, 0.2 + r() * 0.3, 0.06, 0, E.L(DP.grassDark, p, 0), { alpha: 0.75, seed: k + 500 }); }
        // a fallen cherry leaf or two
        for (let k = 0; k < (z1 - z0) * 0.6; k++) { const p = [-2.5 + r() * 3, 0.003, lerp(z0, z1, r())]; E.dab3(p, 0.05, 0.025, r() * 3, E.L(pc(r() < 0.5 ? '#c98a5e' : '#b6a05e'), p, 0.4), { seed: k + 700 }); }
    }
    function dawnItems(E) {
        const { g, c } = E;
        // ---- the hills inland, across the river: two ranges in the haze, a mast with its red light on the nearer
        E.put('d/hills', [2600, 60, 4], () => {
            for (const [d, top, col, seed, amp] of [[5200, 70, mix(DP.hillFar, pc('#e9cfc0'), 0.25), 'hf', 0.7], [2700, 40, DP.hill, 'hn', 1]]) {
                const pts = [], r = P.rng('jdh' + seed);
                for (let u = -260; u <= W + 260; u += 12) { const z = 4 - ((u - CX) * d) / F, y = top * (0.55 + 0.45 * (0.6 * P.n1(P.seedOf(seed), z / 900) + 0.3 * P.n1(P.seedOf(seed) + 3, z / 260) + 0.1 * P.n1(P.seedOf(seed) + 5, z / 60))) * amp - TY; pts.push(c.pt([d, y, z])); }
                pts.push(c.pt([d, -40, 4 - ((W + 260 - CX) * d) / F]), c.pt([d, -40, 4 - ((-260 - CX) * d) / F]));
                area(g, pts, E.L(col, [d, 0, 4], -0.6), { seed: 'jdh/' + seed, drift: 0.02, streak: 0.4, wob: 0.3 });
                // the ridge's trees against the light: a fringe of dabs on its top line
                for (let i = 0; i < pts.length - 2; i += 1) { const p = pts[i]; if (r() < 0.5) P.dab(g, p[0], p[1] + 1, 3 + r() * 4, 2 + r() * 2, 0, E.L(tone(col, -0.06), [d, 0, 4], -0.7), { alpha: 0.8, seed: i }); }
                // the light coming over it from the right: its right flanks paler
                if (seed === 'hn') P.veil(g, pts, [CX, 0], [W + 200, 0], pc('#f4d2b4'), 0, 0.35);
            }
            // the mast on the nearer range (its red light is live)
            const mb = c.pt([2700, 38, 4 - (420 * 2700) / F]), mt = c.pt([2700, 96, 4 - (420 * 2700) / F]);
            rule(g, mb, mt, E.L(pc('#6c6878'), [2700, 0, 4], -0.6), 1.2, { dry: 0 });
            for (let k = 1; k < 5; k++) { const y = lerp(mb[1], mt[1], k / 5); rule(g, [mb[0] - 2.5 + k * 0.4, y], [mb[0] + 2.5 - k * 0.4, y], E.L(pc('#6c6878'), [2700, 0, 4], -0.6), 0.7, { dry: 0 }); }
        }, [[2500, -60, -4000], [2800, 120, 4000]], { at: 4 });
        // ---- the town on the right bank: roofs and blocks behind the far crest, the foot road's poles
        dawnTown(E);
        // ---- the viaduct going away over the roofs from the truss's far end, its masts
        E.put('d/viaduct', [120, 4, DW.truss.zn], () => dawnViaduct(E), [[DW.truss.x1, -8, DW.truss.zn - 0.2], [700, 12, DW.truss.zf]], { at: 4, mv: { zw: DW.truss.zn } });
        // ---- the far bank: its crest with a rail and lamps, the grass slope, the revetment
        for (let z = -60; z < 70; z += 26) E.put('d/bank' + z, [DW.revTop, -4, z + 13], () => dawnBank(E, z, z + 26), [[DW.revFoot, -8, z], [DW.crest1 + 1, 2, z + 26]], { at: clamp(z + 13, SPAN[0], SPAN[1]) });
        // ---- the bridge: the far truss, the deck, the near truss (faces square to his way), the pier
        const T = DW.truss;
        E.put('d/truss-far', [T.x0 + 10, 7, T.zf], () => truss(E, T.zf, true), [[T.x0, T.yb - 1.5, T.zf - 0.1], [T.x1, T.yt + 1, T.zf + 0.1]], { at: 4, mv: { zw: T.zf } });
        E.put('d/deck', [T.x0 + 10, 4, 150 - TZ], () => deckUnder(E), [[T.x0, T.yb - 1.6, T.zn], [T.x1, T.yb + 1, T.zf]], { at: 4, mv: { plane: [0, 1, T.yb - 0.6] } });
        E.put('d/pier', [T.pier - 2.2, -2, 150 - TZ], () => bridgePier(E), [[T.pier - 2.4, DW.water - 0.5, T.zn - 1.4], [T.pier + 2.4, T.yb + 0.5, T.zf + 1.4]], { at: 9 });
        E.put('d/truss-near', [T.x0 + 10, 7, T.zn], () => truss(E, T.zn, false), [[T.x0, T.yb - 1.5, T.zn - 0.1], [T.x1, T.yt + 1, T.zn + 0.1]], { at: 4, mv: { zw: T.zn } });
        // ---- the water, with the far bank in it, the mist lying on it
        E.put('d/water', [30, DW.water, 4], () => dawnWater(E), [[24.2, DW.water, -60], [DW.revFoot, DW.water + 0.1, 70]], { at: 4, mv: { plane: [0, 1, DW.water] } });
        // ---- our side: the river's rail with its webs, the grass at the path's edge
        for (let z = SPAN[0] - 6; z < SPAN[1] + 8; z += 4) {
            E.put('d/edge' + z, [0.75, 0.2, z + 2], () => tufts(E, 0.78, 0.2, z, z + 4, 0, 0.32, [DP.grassDark, DP.grass, DP.grassLit], { seed: 'jde' + z, n: 34, dew: true, lean: -0.1, flowers: 1.5, flowerCol: '#f4e8cf', seedHeads: '#d8c28e' }), [[0.5, 0, z], [1.05, 0.7, z + 4]]);
            E.put('d/rail' + z, [DW.rail.x, 0.6, z + 2], () => dawnRail(E, z, z + 4), [[DW.rail.x - 0.1, 0, z - 0.1], [DW.rail.x + 0.1, 1.15, z + 4.1]]);
        }
    }
    // the right bank's town under its levee: the rows of houses (only their roofs show over the crest),
    // a few flat-roofed blocks with their water tanks, aerials and washing poles, the foot road's poles and wires
    function dawnTown(E) {
        const { g, c } = E, r0 = P.rng('jdtown');
        const rows = [];
        for (let row = 0; row < 5; row++) {
            const x = DW.town + 4 + row * 15 + r0() * 4;
            for (let z = -120 + r0() * 6; z < 140; z += 8 + r0() * 5) {
                if (Math.abs(z - (150 - TZ)) < 9) continue;   // the viaduct's line
                const flat = r0() < (row ? 0.16 : 0.1), w = flat ? 10 + r0() * 6 : 6.5 + r0() * 3, floors = flat ? 3 + Math.floor(r0() * 2) : r0() < 0.85 ? 2 : 1;
                rows.push({ x, z, w, d: 7 + r0() * 3, flat, h: floors * 2.9 + 0.3, rise: flat ? 0 : 1.4 + r0() * 0.9, roof: DP.roofs[Math.floor(r0() * DP.roofs.length)], wall: DP.walls[Math.floor(r0() * DP.walls.length)], seed: row * 1000 + Math.round(z * 10), tank: flat && r0() < 0.7, lit: r0() < 0.12 });
                z += flat ? 6 : 0;
            }
        }
        // by rows, the farthest first, each row one piece (a face to us: they slide by their depth)
        for (let row = 4; row >= 0; row--) {
            const list = rows.filter((b) => Math.abs(b.x - (DW.town + 4 + row * 15)) < 5);
            if (!list.length) continue;
            const x = list[0].x;
            E.put('d/row' + row, [x, 0, 4], () => { for (const b of list) dawnHouse(E, b); }, [[x - 1, DW.ground - 1, -140], [x + 12, 14, 150]], { at: 4 });
        }
        // the foot road's poles (x_town 40.2) and their wires sagging between them, over the crest
        E.put('d/poles', [40.2 + TX, 3, 4], () => {
            const xp = 40.2 + TX, col = E.L(pc('#6d6878'), [xp, 0, 4], -0.6), top = DW.ground + 10;
            const zs = []; for (let z = -96; z < 120; z += 32) zs.push(z);
            for (const z of zs) {
                line3(E, [xp, DW.ground + 4, z], [xp, top, z], col, wdt(E, [xp, 5, z], 0.3, 0.8, 3), { taper: false });
                line3(E, [xp, top - 0.4, z - 0.9], [xp, top - 0.4, z + 0.9], col, wdt(E, [xp, 5, z], 0.12, 0.6, 2), { taper: false });
                for (const dz of [-0.7, 0, 0.7]) E.dab3([xp, top - 0.25, z + dz], 0.12, 0.16, 0, mix(col, pc('#f0e6e0'), 0.3), { seed: z + dz });
            }
            for (let i = 0; i < zs.length - 1; i++) for (const [dz, dy] of [[-0.7, -0.4], [0.7, -0.4], [0, -1.6]]) {
                const a = [xp, top + dy, zs[i] + dz], b = [xp, top + dy, zs[i + 1] + dz], pts = [];
                for (let k = 0; k <= 12; k++) { const u = k / 12; pts.push([xp, lerp(a[1], b[1], u) - 0.6 * 4 * u * (1 - u), lerp(a[2], b[2], u)]); }
                E.stroke3(pts, 0.9, mix(col, pc('#8c8590'), 0.3), { t0: 1, t1: 1, alpha: 0.75 });
            }
        }, [[39 + TX, DW.ground, -100], [41.4 + TX, DW.ground + 11, 124]], { at: 4 });
    }
    function dawnHouse(E, b) {
        const { g, c } = E, x = b.x, y0 = DW.ground, y1 = y0 + b.h, z0 = b.z, z1 = b.z + b.w, pm = [x, y1, (z0 + z1) / 2], s = E.sc(pm), r = P.rng('jdhs' + b.seed);
        // (against the light: the faces to us in the cool shade of the dawn, the roofs' slopes catching the sky)
        const wallC = E.L(mix(b.wall, pc('#9c95a3'), 0.35), pm, -0.6), roofC = E.L(b.roof, pm, -0.2), ink = E.L(DP.ink, pm, -0.5);
        if (b.flat) {
            E.fill([[x, y0, z1], [x, y1, z1], [x, y1, z0], [x, y0, z0]], wallC);
            // the floors' slabs, the balconies' rails, a futon, the windows (one lit: someone up early)
            for (let f = 1; f * 2.9 < b.h; f++) line3(E, [x - 0.02, y0 + f * 2.9, z1], [x - 0.02, y0 + f * 2.9, z0], tone(wallC, 0.08), Math.max(0.8, s * 0.12));
            for (let f = 0; f * 2.9 < b.h - 1; f++) for (let z = z0 + 0.8; z < z1 - 1.2; z += 2.2) {
                const wy = y0 + f * 2.9 + 0.9, lit = b.lit && f === 1 && Math.abs(z - z0 - 3) < 1.2;
                E.fill([[x - 0.02, wy, z + 1.3], [x - 0.02, wy + 1.2, z + 1.3], [x - 0.02, wy + 1.2, z], [x - 0.02, wy, z]], lit ? DP.lit : E.L(pc('#7d8aa4'), pm, -0.4));
                if (lit) P.glow(g, ...c.pt([x, wy + 0.6, z + 0.65]), s * 1.4, s * 1.1, DP.lit, 0.35, 'screen');
            }
            E.fill([[x - 0.05, y1, z1 + 0.1], [x - 0.05, y1 + 0.5, z1 + 0.1], [x - 0.05, y1 + 0.5, z0 - 0.1], [x - 0.05, y1, z0 - 0.1]], tone(wallC, 0.06));
            if (b.tank) {   // the water tank on its stand, its ladder
                const tz = z0 + b.w * (0.3 + r() * 0.4), tb = [x + 2, y1 + 0.5, tz];
                for (const dz of [-0.6, 0.6]) line3(E, [x + 2, y1 + 0.5, tz + dz], [x + 2, y1 + 1.6, tz + dz], ink, Math.max(0.7, s * 0.06));
                const tp = c.pt([x + 2, y1 + 2.8, tz]), tq = c.pt([x + 2, y1 + 1.6, tz]), tw = s * 0.9;
                P.area(g, [[tp[0] - tw, tp[1]], [tp[0] + tw, tp[1]], [tq[0] + tw, tq[1]], [tq[0] - tw, tq[1]]], E.L(pc('#c9c1c2'), tb, -0.3), { flat: true, wob: 0.3 });
                P.path(g, P.oval(tp[0], tp[1], tw, tw * 0.22, 12)); g.fillStyle = css(E.L(pc('#e6dcd6'), tb, 0.5)); g.fill();
                rule(g, [tp[0] + tw * 0.55, tp[1]], [tp[0] + tw * 0.55, tq[1] + s * 0.6], ink, Math.max(0.6, s * 0.04), { dry: 0 });
            }
            // washing poles on the roof, a sheet hung out
            if (r() < 0.6) { const wz = z0 + 1 + r() * (b.w - 3); for (const dz of [0, 2.2]) line3(E, [x + 1, y1 + 0.5, wz + dz], [x + 1, y1 + 1.9, wz + dz], ink, Math.max(0.6, s * 0.04)); line3(E, [x + 1, y1 + 1.8, wz], [x + 1, y1 + 1.8, wz + 2.2], ink, Math.max(0.5, s * 0.03)); E.fill([[x + 1, y1 + 1.8, wz + 0.3], [x + 1, y1 + 1.0, wz + 0.4], [x + 1, y1 + 1.05, wz + 1.2], [x + 1, y1 + 1.8, wz + 1.2]], E.L(pc('#eee6e0'), pm, 0.3)); }
        } else {
            // a two-storey house: its gable roof's slope to us (tiles in courses, the ridge's light), its wall's top
            const yr = y1 + b.rise, ov = 0.5;
            E.fill([[x, y0, z1], [x, y1, z1], [x, y1, z0], [x, y0, z0]], wallC);
            const slope = [[x - ov, y1 - 0.2, z1 + ov], [x + b.d / 2, yr, z1 + ov], [x + b.d / 2, yr, z0 - ov], [x - ov, y1 - 0.2, z0 - ov]];
            E.fill(slope, roofC);
            if (s > 4) for (let k = 1; k < 5; k++) { const u = k / 5; line3(E, [lerp(x - ov, x + b.d / 2, u), lerp(y1 - 0.2, yr, u), z1 + ov], [lerp(x - ov, x + b.d / 2, u), lerp(y1 - 0.2, yr, u), z0 - ov], tone(roofC, -0.08), 0.8, { alpha: 0.7 }); }
            line3(E, [x + b.d / 2, yr + 0.04, z1 + ov], [x + b.d / 2, yr + 0.04, z0 - ov], mix(roofC, pc('#f6d8c0'), 0.45), Math.max(1, s * 0.12), { alpha: 0.9 });
            line3(E, [x - ov, y1 - 0.2, z1 + ov], [x - ov, y1 - 0.2, z0 - ov], tone(roofC, -0.2), Math.max(0.8, s * 0.08));
            if (r() < 0.55) { const az = z0 + 1 + r() * (b.w - 2), ab = [x + b.d / 2, yr, az]; line3(E, ab, [ab[0], yr + 1.6, az], ink, Math.max(0.6, s * 0.03)); for (const [h, l] of [[1.2, 0.9], [1.45, 0.7], [1.6, 0.5]]) line3(E, [ab[0], yr + h, az - l / 2], [ab[0], yr + h, az + l / 2], ink, Math.max(0.5, s * 0.025)); }
            if (b.lit) { const wz = z0 + b.w * 0.4; E.fill([[x - 0.02, y1 - 1.6, wz + 1], [x - 0.02, y1 - 0.7, wz + 1], [x - 0.02, y1 - 0.7, wz], [x - 0.02, y1 - 1.6, wz]], DP.lit); }
        }
    }
    function dawnViaduct(E) {
        const { g, c } = E, T = DW.truss, zn = T.zn, top = T.yb + 1.4, deckB = T.yb - 0.4;
        const col = E.L(pc('#c8bcc0'), [200, 3, zn], -0.4), dark = E.L(pc('#8a7f8c'), [200, 3, zn], -0.8), ink = E.L(DP.ink, [200, 3, zn], -0.6);
        // its near face: the parapet and the deck's edge as one band going away to the vanishing point
        E.fill([[T.x1, deckB, zn], [T.x1, top, zn], [700, top, zn], [700, deckB, zn]], col);
        line3(E, [T.x1, deckB + 0.05, zn - 0.01], [700, deckB + 0.05, zn - 0.01], dark, 1.2);
        line3(E, [T.x1, top, zn - 0.01], [700, top, zn - 0.01], tone(col, 0.1), 1);
        // its columns down to the roofs (the parts over the far crest show), stains under the drains
        for (let x = T.x1 + 9; x < 700; x += 11) {
            const s = E.sc([x, 0, zn]);
            E.fill([[x, DW.ground, zn], [x, deckB, zn], [x + 1.2, deckB, zn], [x + 1.2, DW.ground, zn]], dark);
            if (s > 8) line3(E, [x + 0.6, deckB, zn - 0.02], [x + 0.6, deckB - 1.8, zn - 0.02], tone(dark, -0.1), Math.max(0.6, s * 0.15), { alpha: 0.6 });
        }
        // the overhead line's masts on the viaduct and the wire between them
        let last = null;
        for (let x = T.x1 + 4; x < 700; x += 48) {
            const a = [x, top, zn + 0.4], b = [x, top + 5.2, zn + 0.4], s = E.sc(a);
            line3(E, a, b, ink, Math.max(0.6, s * 0.18), { taper: false });
            line3(E, [x, top + 4.6, zn + 0.4], [x, top + 4.6, zn + 2.6], ink, Math.max(0.5, s * 0.1));
            if (last) line3(E, [last, top + 4.2, zn + 2.2], [x, top + 4.2, zn + 2.2], ink, 0.7, { alpha: 0.7 });
            last = x;
        }
    }
    // A Warren truss with verticals, in its plane z = zw: top and bottom chords, diagonals, verticals,
    // the end posts sloping in; rivets and gussets where they meet; rust run down from them; the
    // morning's light along the members' upper edges (the near truss) or the far one seen through it.
    function truss(E, zw, far) {
        const { g, c } = E, T = DW.truss, pm = [T.pier + 10, 7, zw];
        const k0 = far ? -0.5 : 0.25, body = E.L(DP.steel, pm, k0), dark = E.L(DP.steelDark, pm, k0 - 0.6), lite = E.L(mix(DP.steel, pc('#ffd8b8'), 0.5), pm, 0.8);
        const P3 = (x, y) => [x, y, zw];
        const member = (a, b, wm, o = {}) => {
            const s = E.sc([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, zw]), w = Math.max(1, s * wm), A = c.pt(a), B = c.pt(b);
            if (!isFinite(A[0]) || !isFinite(B[0])) return;
            rule(g, A, B, body, w, { dry: 0, over: 0, taper: false, wob: 0.2 });
            if (w > 2.4) {
                rule(g, [A[0], A[1] + w * 0.3], [B[0], B[1] + w * 0.3], dark, w * 0.35, { dry: 0, over: 0, taper: false, alpha: 0.85 });
                if (!far) rule(g, [A[0], A[1] - w * 0.32], [B[0], B[1] - w * 0.32], lite, w * 0.18, { dry: 0.3, over: 0, taper: false, alpha: 0.8 });
            }
        };
        for (const [x0, x1] of [[T.x0, T.pier], [T.pier, T.x1]]) {
            const n = Math.round((x1 - x0) / T.panel), dx = (x1 - x0) / n, ends = 1.4;
            // the chords
            member(P3(x0 + ends, T.yt), P3(x1 - ends, T.yt), 0.6);
            member(P3(x0, T.yb), P3(x1, T.yb), 0.75);
            member(P3(x0, T.yb), P3(x0 + ends, T.yt), 0.6);
            member(P3(x1, T.yb), P3(x1 - ends, T.yt), 0.6);
            for (let i = 0; i < n; i++) {
                const xa = x0 + i * dx, xb = xa + dx, up = (x) => clamp(x, x0 + ends, x1 - ends);
                member(P3(xa, T.yb), P3(up(xa + dx / 2), T.yt), 0.34);
                member(P3(up(xa + dx / 2), T.yt), P3(xb, T.yb), 0.34);
                if (i > 0) member(P3(xa, T.yb), P3(xa, T.yt), 0.22);
                // gussets and rivets at the joints, rust run down from the lower ones
                const j = c.pt(P3(xa, T.yb)), s = E.sc(P3(xa, T.yb, zw));
                if (s > 14) {
                    P.dab(g, j[0], j[1], s * 0.9, s * 0.7, 0, body, { seed: xa });
                    for (let k = 0; k < 4; k++) P.dab(g, j[0] + (k - 1.5) * s * 0.16, j[1] - s * 0.1, Math.max(1, s * 0.05), Math.max(1, s * 0.05), 0, dark, { seed: xa + k });
                    rule(g, [j[0] + s * 0.1, j[1] + s * 0.3], [j[0] + s * 0.12, j[1] + s * (1.2 + hsh('rs' + xa) * 1.6)], E.L(pc('#8a5a4e'), pm, k0), Math.max(0.8, s * 0.06), { alpha: 0.45, dry: 0.5 });
                }
            }
        }
        // the lattice's portal bracing over the track (the far truss only: seen through the near one), the walkway's railing
        if (far) for (let x = T.x0 + 2; x < T.x1; x += T.panel) member(P3(x, T.yt - 0.3), P3(x + T.panel, T.yt - 0.3), 0.1);
        else for (let x = T.x0; x < T.x1; x += 1.2) member(P3(x, T.yb + 1.1), P3(x, T.yb + 0.15), 0.035);
        if (!far) member(P3(T.x0, T.yb + 1.1), P3(T.x1, T.yb + 1.1), 0.06);
        // the navigation lights still on under the deck (green each side of the channel, red in its middle): live
    }
    function deckUnder(E) {
        const T = DW.truss, y = T.yb - 0.6, col = E.L(DP.deck, [T.pier, y, 150 - TZ], -0.9);
        E.fill([[T.x0, y, T.zn], [T.x1, y, T.zn], [T.x1, y, T.zf], [T.x0, y, T.zf]], col);
        // the cross girders under the deck, every panel
        for (let x = T.x0; x <= T.x1; x += T.panel) line3(E, [x, y - 0.02, T.zn], [x, y - 0.02, T.zf], tone(col, -0.08), Math.max(1, E.sc([x, y, 150 - TZ]) * 0.25));
    }
    function bridgePier(E) {
        const { g, c } = E, T = DW.truss, x0 = T.pier - 2, zA = T.zn - 1.2, zB = T.zf + 1.2, y0 = DW.water, y1 = T.yb - 0.5, pm = [x0, (y0 + y1) / 2, zA];
        const face = E.L(DP.concrete, pm, -0.4), side = E.L(DP.concrete, pm, -0.75);
        // the upstream nose (its face to us is the cutwater's), and the face across the river
        E.fill([[x0, y0, zA], [x0, y1, zA], [x0 + 4, y1, zA], [x0 + 4, y0, zA]], side);
        E.fill([[x0, y0, zB], [x0, y1, zB], [x0, y1, zA], [x0, y0, zA]], face);
        const q = E.faceX(x0, zA, zB, y0, y1), s = E.sc(pm), r = P.rng('jdpier');
        // its courses, the stains down it, the weed and the dark band where the water reaches
        for (let k = 1; k < 9; k++) rule(g, q(0, k / 9), q(1, k / 9), tone(face, -0.06, 0.05), Math.max(0.7, s * 0.03), { alpha: 0.6 });
        for (let k = 0; k < 7; k++) { const u = r(); rule(g, q(u, 0.98), q(u, 0.4 + r() * 0.4), tone(face, -0.12, 0.08), Math.max(0.8, s * 0.12), { alpha: 0.35, dry: 0.4 }); }
        poly(g, [q(0, 0), q(1, 0), q(1, 0.1), q(0.5, 0.12), q(0, 0.09)], E.L(pc('#4f5a52'), pm, -0.6), 0.85);
        // the bearings and the truss's shoe on top
        P.area(g, [q(0.1, 0.96), q(0.9, 0.96), q(0.9, 1), q(0.1, 1)], tone(face, 0.08), { flat: true });
    }
    function dawnBank(E, z0, z1) {
        const { g, c } = E, r = P.rng('jdb' + z0), pm = [DW.revTop, DW.revY, (z0 + z1) / 2], s = E.sc(pm);
        // the grass slope (against the light, dewy) from the crest down to the revetment
        const slope = [[DW.revTop, DW.revY, z1], [DW.crest0, 0, z1], [DW.crest0, 0, z0], [DW.revTop, DW.revY, z0]];
        const sq = (u, v) => c.pt([lerp(DW.revTop, DW.crest0, v), lerp(DW.revY, 0, v), lerp(z1, z0, u)]);
        const gC = E.L(DP.grass, pm, -0.55), gD = E.L(DP.grassDark, pm, -0.7), gL = E.L(mix(DP.grassLit, DP.grass, 0.4), pm, -0.2);
        area(g, c.poly(slope), gC, { seed: 'jdb/s' + z0, drift: 0.05, dir: 0.1 });
        for (let k = 0; k < 40; k++) { const p = sq(r(), r()); P.dab(g, p[0], p[1], s * (0.8 + r() * 1.6), s * (0.12 + r() * 0.12), 0, r() < 0.6 ? gD : gL, { alpha: 0.4, seed: k }); }
        for (let k = 0; k < 120; k++) { const p = sq(r(), r() * 0.95), l = s * (0.15 + r() * 0.2); P.stroke(g, [[p[0], p[1]], [p[0] + (r() - 0.5) * l, p[1] - l]], Math.max(0.7, s * 0.04), r() < 0.5 ? gD : gL, { t0: 0.9, t1: 0.1, alpha: 0.7, seed: k }); }
        // the crest's lip catching the sky, its rail, the lamps along it (one still on), a notice board
        rule(g, sq(0, 1), sq(1, 1), E.L(mix(DP.grassLit, pc('#f6dcc0'), 0.4), pm, 0.4), Math.max(1, s * 0.12), { alpha: 0.85 });
        const rc = E.L(DP.rail, [DW.crest0 + 0.25, 0.5, z0], -0.3);
        for (const h of [0.55, 1]) line3(E, [DW.crest0 + 0.25, h, z0], [DW.crest0 + 0.25, h, z1], rc, Math.max(0.6, s * 0.05), { taper: false });
        for (let z = z0; z < z1; z += 2) line3(E, [DW.crest0 + 0.25, 0, z], [DW.crest0 + 0.25, 1, z], rc, Math.max(0.6, s * 0.05), { taper: false });
        if (Math.round(z0) % 52 === 0 || r() < 0.3) {
            const lz = z0 + 6 + r() * 12, lb = [DW.crest0 + 0.6, 0, lz];
            line3(E, lb, [lb[0], 4.2, lz], E.L(pc('#6a6778'), lb, -0.5), Math.max(0.7, s * 0.1), { taper: false });
            line3(E, [lb[0], 4.1, lz], [lb[0] - 0.5, 4.2, lz], E.L(pc('#6a6778'), lb, -0.5), Math.max(0.6, s * 0.07));
            E.dab3([lb[0] - 0.55, 4.05, lz], 0.28, 0.12, 0, E.L(pc('#e6e0d6'), lb, 0.2), { seed: lz });
        }
        // the revetment: blocks in courses, the dark band the water reached, drains with their stains, rings, a ladder
        const rv = (u, v) => c.pt([lerp(DW.revFoot, DW.revTop, v), lerp(DW.water, DW.revY, v), lerp(z1, z0, u)]);
        const cC = E.L(DP.concrete, pm, -0.5), cD = tone(cC, -0.1, 0.06);
        P.area(g, [rv(0, 0), rv(1, 0), rv(1, 1), rv(0, 1)], cC, { seed: 'jdb/r' + z0, drift: 0.03, dir: 0 });
        for (const v of [0.33, 0.66]) rule(g, rv(0, v), rv(1, v), cD, Math.max(0.6, s * 0.03), { alpha: 0.6 });
        for (let k = 0; k <= 26; k++) { const u = (k + 0.5 * (k % 2)) / 26; rule(g, rv(u, 0), rv(u, 1), cD, Math.max(0.5, s * 0.025), { alpha: 0.4 }); }
        poly(g, [rv(0, 0), rv(1, 0), rv(1, 0.22), rv(0.5, 0.2 + r() * 0.06), rv(0, 0.25)], E.L(pc('#5e665e'), pm, -0.7), 0.7);
        for (let k = 0; k < 2; k++) { const u = 0.2 + r() * 0.6; poly(g, [rv(u - 0.01, 0.55), rv(u + 0.01, 0.55), rv(u + 0.02, 0.05), rv(u - 0.02, 0.05)], E.L(pc('#5d6a5a'), pm, -0.6), 0.6); P.dab(g, ...rv(u, 0.58), s * 0.4, s * 0.3, 0, E.L(DP.ink, pm, -0.6), { seed: k }); }
        if (r() < 0.5) { const u = 0.1 + r() * 0.7; for (const uu of [u, u + 0.4 / (z1 - z0)]) rule(g, rv(uu, 0), rv(uu, 1.02), E.L(DP.ink, pm, -0.6), Math.max(0.6, s * 0.03), { taper: false }); for (let k = 1; k < 10; k++) rule(g, rv(u, k / 10), rv(u + 0.4 / (z1 - z0), k / 10), E.L(DP.ink, pm, -0.6), Math.max(0.5, s * 0.025), { taper: false }); }
        // reeds at its foot, in the mist
        for (let k = 0; k < 4; k++) { const u = r(), b = rv(u, 0.02); for (let j = 0; j < 10; j++) { const h = s * (0.5 + r() * 0.9), bx = b[0] + (r() - 0.5) * s * 1.2; P.stroke(g, [[bx, b[1]], [bx + (r() - 0.5) * h * 0.3, b[1] - h]], Math.max(0.6, s * 0.04), r() < 0.5 ? gD : gC, { t0: 1, t1: 0.15, alpha: 0.85, seed: k * 20 + j }); } }
        // a boat tied at the foot now and then: a small white skiff, its rope up to a ring
        if (r() < 0.35) {
            const bz = z0 + 5 + r() * 14, bx = DW.revFoot - 1.4, hull = [[bx, DW.water + 0.55, bz + 2.4], [bx + 0.2, DW.water + 0.05, bz + 2.0], [bx + 0.2, DW.water + 0.05, bz - 1.9], [bx, DW.water + 0.5, bz - 2.3]];
            E.fill(hull, E.L(pc('#e9e2dc'), [bx, 0, bz], -0.3));
            line3(E, [bx, DW.water + 0.5, bz + 2.3], [bx, DW.water + 0.5, bz - 2.3], E.L(pc('#5a7d96'), [bx, 0, bz], -0.2), Math.max(0.8, s * 0.1));
            line3(E, [bx, DW.water + 0.15, bz + 2.0], [bx, DW.water + 0.15, bz - 1.9], E.L(pc('#a5524e'), [bx, 0, bz], -0.3), Math.max(0.6, s * 0.06));
            line3(E, [bx, DW.water + 0.55, bz + 2.2], [DW.revFoot + 1, DW.water + 1.6, bz + 3.2], E.L(DP.ink, pm, -0.5), 0.8, { alpha: 0.8 });
        }
    }
    function dawnRail(E, z0, z1) {
        const x = DW.rail.x, pm = [x, 0.7, (z0 + z1) / 2], s = E.sc(pm), r = P.rng('jdr' + z0);
        for (let z = Math.ceil(z0 / 2) * 2; z < z1; z += 2) {
            // the post: a pipe with a cap, rust at its foot and where the rails meet it
            pipe(E, [x, 0, z], [x, 1.04, z], 0.03, DP.rail, { k: 0.3, seed: z });
            E.dab3([x, 1.05, z], 0.075, 0.03, 0, E.L(tone(DP.rail, 0.06), [x, 1.05, z], 0.6), { seed: z + 1 });
            E.stroke3([[x, 0.02, z], [x, 0.16 + r() * 0.12, z]], s * 0.055, E.L(DP.railRust, pm, -0.2), { alpha: 0.6, t0: 1, t1: 0.3 });
            for (const y of DW.rail.ys) { E.dab3([x, y, z], 0.07, 0.08, 0, E.L(tone(DP.rail, -0.06), [x, y, z], 0), { seed: z + y }); E.stroke3([[x - 0.01, y - 0.02, z + 0.01], [x - 0.01, y - 0.12 - r() * 0.2, z + 0.01]], s * 0.018, E.L(DP.railRust, pm, -0.3), { alpha: 0.5, t0: 1, t1: 0.2 }); }
        }
        for (const y of DW.rail.ys) pipe(E, [x, y, z1 + 0.02], [x, y, z0 - 0.02], 0.024, DP.rail, { k: 0.4, seed: y * 10 + z0 });
        // dew in a spider's web between a post and the rail, now and then
        if (r() < 0.45) {
            const z = Math.ceil(z0 / 2) * 2 + 0.06, cx0 = [x, 0.8, z + 0.28], rr = 0.22, ctr = c3(E, cx0), sp = s * rr, col = E.L(pc('#fff4e4'), cx0, 0.8);
            for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; rule(E.g, ctr, [ctr[0] + Math.cos(a) * sp, ctr[1] + Math.sin(a) * sp], col, 0.6, { alpha: 0.45, dry: 0.2 }); }
            for (let ring = 1; ring < 5; ring++) { const pts = []; for (let k = 0; k <= 8; k++) { const a = (k / 8) * Math.PI * 2; pts.push([ctr[0] + Math.cos(a) * sp * ring / 5, ctr[1] + Math.sin(a) * sp * ring / 5]); } P.path(E.g, pts, false); E.g.lineWidth = 0.55; E.g.strokeStyle = css(col, 0.4); E.g.stroke(); }
            for (let k = 0; k < 9; k++) { const a = r() * 6.28, d = r() * sp; P.dab(E.g, ctr[0] + Math.cos(a) * d, ctr[1] + Math.sin(a) * d, 1.6, 1.6, 0, col, { alpha: 0.9, seed: k }); }
        }
    }
    // The river: the far bank given back upside down and broken by the ripples, the sky's light in
    // the ripples' faces, and the mist lying on it, thicker towards the far bank.
    function dawnWater(E) {
        const { g, c } = E, y = DW.water, zA = -70, zB = 80, pm = [36, y, 4];
        const q = (u, v) => c.pt([lerp(24.2, DW.revFoot, v), y, lerp(zB, zA, u)]), base = c.poly([[24.2, y, zB], [24.2, y, zA], [DW.revFoot, y, zA], [DW.revFoot, y, zB]]);
        if (base.length < 3) return;
        const bb = P.bbox(base), vF = q(0.5, 1)[1], vN = q(0.5, 0)[1];
        // the bed: the reflection of the far bank: its revetment (just under its foot), then its
        // grass slope, darker and cooler than the bank itself; the sky low in it nearer to us
        P.grade(g, base, [0, vF], [0, vN], [E.L(mix(DP.concrete, DP.water, 0.55), pm, -0.6), E.L(mix(DP.grassDark, DP.water, 0.45), pm, -0.7), E.L(mix(DP.grassDark, DP.water, 0.6), pm, -0.8), E.L(mix(pc('#9a90a0'), DP.water, 0.5), pm, -0.5)], { seed: 'jdw/b', join: 0.6, dir: 0, streak: 0.8 });
        g.save(); P.path(g, base); g.clip();
        const r = P.rng('jdw');
        // the ripples: level strokes, light where they face the sky, darker in their troughs
        for (let k = 0; k < 900; k++) {
            const u = r() * 1.2 - 0.1, v = Math.pow(r(), 0.8), p = q(u, v), s = E.sc([lerp(24.2, DW.revFoot, v), y, 4]), l = s * (0.6 + r() * 2.2), up = r() < 0.4;
            P.stroke(g, [[p[0] - l / 2, p[1]], [p[0] + l / 2, p[1] + (r() - 0.5) * 0.6]], Math.max(0.7, s * 0.03), up ? E.L(mix(pc('#f1cdb0'), pc('#c5b6bc'), r()), pm, 0.6) : E.L(tone(DP.water, -0.12), pm, -0.9), { t0: 0.2, t1: 0.2, alpha: up ? 0.5 : 0.4, seed: k });
        }
        // a few long glints where a wind band catches the bright sky on the right
        for (let k = 0; k < 18; k++) { const u = 0.45 + r() * 0.55, v = r() * 0.8, p = q(u, v), l = 30 + r() * 120; rule(g, [p[0] - l / 2, p[1]], [p[0] + l / 2, p[1]], pc('#ffe9c4'), 1 + r() * 1.5, { alpha: 0.55, dry: 0.4 }); }
        // a line of foam and drift where the current runs
        for (let k = 0; k < 40; k++) { const u = r() * 1.1 - 0.05, v = 0.35 + 0.08 * P.n1(77, u * 9), p = q(u, v); P.dab(g, p[0], p[1], 3 + r() * 8, 1 + r() * 1.4, 0, E.L(pc('#e6d8d2'), pm, 0.3), { alpha: 0.6, seed: k }); }
        // the mist: soft level sheets lying on the water, thick under the far bank, thin towards us
        for (let k = 0; k < 14; k++) {
            const v0 = 0.55 + r() * 0.45, p = q(0.5, v0), hh = 8 + r() * 22;
            P.soft(g, 10, (gg) => { gg.fillStyle = css(DP.mist, 0.25 + 0.3 * v0); gg.fillRect(bb.x - 50, p[1] - hh / 2, bb.w + 100, hh); }, { alpha: 1 });
        }
        g.restore();
        // the mist risen over the far revetment's foot (it veils the bank's lowest metre)
        const top = c.pt([DW.revFoot, y + 1.6, 4])[1], foot = c.pt([DW.revFoot, y, 4])[1];
        P.soft(g, 14, (gg) => {
            const gr = gg.createLinearGradient(0, top - 10, 0, foot + 30);
            gr.addColorStop(0, css(DP.mist, 0)); gr.addColorStop(0.45, css(DP.mist, 0.55)); gr.addColorStop(1, css(DP.mist, 0.75));
            gg.fillStyle = gr; gg.fillRect(bb.x - 60, top - 10, bb.w + 120, foot - top + 40);
        });
    }
    // live: the mist's wisps drifting on the water, the mast's red light, the bridge's lights, glints on twos
    function dawnLive(zc, t) {
        const out = [];
        out.push({ d: 2690, draw: (g, c) => { const on = Math.floor(t * 1.2) % 2 === 0, p = c.pt([2700, 96 - TY, 4 - (420 * 2700) / F]); if (on) { P.glow(g, p[0], p[1], 9, 9, pc('#ff6a5c'), 0.5, 'screen'); P.dab(g, p[0], p[1], 2.4, 2.4, 0, pc('#ff8a70')); } } });
        out.push({ d: 30, draw: (g, c) => {
            const T = DW.truss;
            for (const [x, col] of [[T.pier - 11.5, '#7de4b0'], [T.pier + 11.5, '#7de4b0'], [T.pier, '#ff6a5c']]) { const p = c.pt([x, T.yb - 0.9, T.zn - 0.2]); if (p[0] > -20 && p[0] < W + 20) { P.glow(g, p[0], p[1], 7, 7, pc(col), 0.45, 'screen'); P.dab(g, p[0], p[1], 2.2, 2.2, 0, pc(col)); } }
        } });
        // the mist's wisps, drifting slowly downstream (screen-left) over the water and the far foot
        out.push({ d: 26, draw: (g, c) => {
            const tt = twos(t), r = P.rng('jdmist');
            for (let k = 0; k < 9; k++) {
                const x = lerp(30, DW.revFoot - 0.5, r()), z0 = -10 + r() * 30 + tt * (0.35 + r() * 0.3), yy = DW.water + 0.2 + r() * 1.2, p = c.pt([x, yy, z0]), s = c.F / Math.max(1, c.depth([x, yy, z0]));
                if (p[0] < -300 || p[0] > W + 300) continue;
                P.glow(g, p[0], p[1], s * (3 + r() * 4), s * (0.35 + r() * 0.3), DP.mist, 0.22, 'source-over');
            }
        } });
        return out;
    }

    // =================================================================== registration
    const NAMES = ['dawn'];
    for (const name of NAMES) {
        const wd = WD[name], rigName = 'journey-' + name, wName = 'journey/' + name;
        RIGS[rigName] = { ...RIG, name: rigName, worlds: [wName], chunk: 6, step: 1 };
        WORLDS.push({
            name: wName,
            span: () => SPAN,
            items: (g, c, L, units, sink) => { const E = kitFor(g, c, wd.light); wd.items(E); sink(E.items, E); },
            ground: (g, c, L, z0, z1) => { const E = kitFor(g, c, wd.light); wd.ground(E, z0 - 0.15, z1 + 0.15); },
            mix: () => (wd.night ? 1 : 0),
            grade: wd.night ? gradeNight : undefined,
            sky: (g, env, rig, c, t) => {
                Motion.sprite('journey/sky/' + name, { x: 0, y: 0, w: W, h: H }, env.k, (gg) => wd.sky(gg, env)).draw(g);
                wd.skyLive?.(g, c, t);
            },
            live: (rig, zc, t) => (wd.live ? wd.live(rig, zc, t) : []),
        });
    }
    function gradeNight() {}

    // ------------------------------------------------------------------ the API
    const camOf = (world, z) => sideCam(RIGS['journey-' + world], z);
    function back(g, env, world, t = 0, o = {}) {
        const rig = 'journey-' + world, z = o.z ?? LINE.z0 + LINE.speed * t, part = o.part ?? 'all';
        if (part === 'far') return Avenue.sideBack(g, env, rig, t, { z, layer: 'back', band: [FAR, 1e9] });
        if (part === 'near') return Avenue.sideBack(g, env, rig, t, { z, layer: 'back', band: [0, FAR], noSky: true, noGround: true });
        const c = Avenue.sideBack(g, env, rig, t, { z, layer: 'back', band: [FAR, 1e9] });
        o.between?.(g, c);
        Avenue.sideBack(g, env, rig, t, { z, layer: 'back', band: [0, FAR], noSky: true, noGround: true });
        return c;
    }
    function fore(g, env, world, t = 0, o = {}) {
        const z = o.z ?? LINE.z0 + LINE.speed * t;
        return Avenue.sideBack(g, env, 'journey-' + world, t, { z, layer: 'fore' });
    }
    function light(world, x, z, y = 1, t = 0) {
        const wd = WD[world], L = wd.light;
        return (col, k = 0) => L(col, [x, y, z], k);
    }
    const prepare = (env, world) => Avenue.sidePrepare(env, 'journey-' + world, WD[world].night ? 1 : 0);
    const MARKS = {}, SUN = {};
    for (const n of NAMES) { MARKS[n] = WD[n].marks; SUN[n] = WD[n].sun; }
    return { back, fore, cam: camOf, light, prepare, MARKS, SUN, LINE, SPAN, FAR, WORLDS: NAMES };
})();
