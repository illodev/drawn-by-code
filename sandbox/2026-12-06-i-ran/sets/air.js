// i-ran · the air: the places of chorus 3 (bars 149–165), where the two of them run hand in hand
// on nothing across the sky at sunrise, and the empty morning sky of the white and of the outro's
// last rise. Global: Air. Needs CelPaint, CelFilm, Song and sets/sky.js (Sky: its pc and its puff);
// the avenue's view reads the plans of sets/avenue.js, sets/road.js and sets/crossing.js when they
// are loaded (and keeps its own copy of their numbers when they are not).
//
// THE MORNING. The sun rises where a summer sun rises against the one that set in the town's dome
// (Sky.SUN = 38 is a summer sunset, about 300° by the compass, so the dome's azimuth is the compass
// less 262): at azimuth 158 (ENE), 4° up. They run away from it, west, down the river and out over
// the sea, so the sun is behind them in every shot: in the side-on shots (running screen-left) it is
// off the frame's right edge and the low sky there is gold; from the front ('aurora') it is behind
// them on the screen's left. Every view's light comes from that one sun (Air.SUN, Air.sunDir).
//
// THE PLACES. Each view is a camera on a plan in metres, as the town's views are:
//   roofs      149–151  the town's plan (sets/town.js: x across the river, y up, z down it to the
//                       sea): 20 m up over the left bank's houses, looking across the river to the
//                       right bank (+x); they run down the river (+z), the camera with them
//   wires      151–153  the town's plan: a street of the left bank that runs from the river inland
//                       (along x, at z = WIRE.z), seen low from a roof beside it, up along its poles
//   avenue     154–155  the road's plan (sets/avenue.js, road.js, crossing.js: x across the road, z
//                       along it from the avenue's near mouth, the store at its far end): from high
//                       above, nearly straight down, the avenue at the top right, the store at the
//                       bottom left; Air.fall(t) is the walkman's way down to the forecourt
//   aurora     155–157  above the sea of cloud, from the front: they run at us (the curtains are
//                       SkyEv's; this paints the morning sky behind them and the cloud far below)
//   cloudtops  157–159  side-on along the top of a tower of cumulus, the sea of cloud below it
//   coast      159–161  the town's plan seen from 1.6 km up and 3 km out: the coast running north,
//                       the river's mouth and the town small at the shore, the bay, its islands
//   curve      161–163  the curve of the world from 250 km up, looking north along the line
//                       between night and day: the night side (west) on the left with its lights
//   morning    164–165, 181–185  the empty morning sky (a dome; o.el, o.az aim it), one small
//                       round cloud placed by the caller (o.cloud: { x, y, R } in screen space)
//
// THE MANNER is the town's: opaque gouache from a plan (CelPaint), many small things each its own
// painting, colours as they land on screen (Sky.pc), the darks down to the print's black, earthy
// 90s paints (slate and warm grey shade, never lavender). The views that track are painted as the
// genre paints a follow pan: a strip per depth band, each painted once into a sprite at the run's
// middle and slid at its own rate (the near roofs fast, the far hills hardly), the small life
// drawn live through the exact camera.
//
// REFERENCES (looked up, described here, never committed): aerial photographs of Japanese coastal
// towns at sunrise (grey ibushi, red-brown sekishu and blue glazed tile, the slopes that face the
// sun gold and everything under the ridges already in the blue shade, water tanks and laundry
// platforms on the roofs, a river at the foot of its levee catching the sun); Japanese streets'
// forests of utility poles (concrete poles with a top crossarm of three 6.6 kV wires on white pin
// insulators, grey pole transformers on brackets with their cutouts, low-voltage racks under them,
// a black telephone cable lowest, service drops fanning to every house, yellow-and-black guards,
// sparrows in rows on the wires); covered shopping arcades from above (a long barrel of translucent
// panels on steel arches between two rows of shop houses, its side streets, flat roofs with units);
// cumulus tops and seas of stratocumulus from an aircraft at dawn (gold tops, long blue shadows on
// the deck, towers standing out of it, a hazy horizon under a blue sky); and the Earth's terminator
// photographed from the space station (a soft line, the day side's clouds and blue sea, the night
// side black with orange clusters of lights, the thin blue limb with an orange band where the
// line between night and day meets it).
//
//   Air.VIEWS[view]            { name, bars, world, f, …, marks: { run: [x, z, y] } }: the camera's
//                              numbers and where the two of them run (their feet), in the view's plan
//   Air.cam(view, s = 0)       the camera when they have run s metres (the CelPaint kind: pt, P, poly,
//                              seg, depth, scaleAt, ground; .fn = (x, y, z) → [X, Y, s] with .eye and
//                              .fwd, for Mob and RikuFig). The runners stay where marks.run puts them
//                              in cam(view): the camera runs with them.
//   Air.at(view, p, s = 0)     a point fixed in the plan, [x, y, z], on screen when they have run s:
//                              [X, Y, scale] (for a ring of light left where a foot landed)
//   Air.back(g, env, view, t, o)  everything behind them. o: z (metres run since the shot began; by
//                              default SPEED · (t − the view's first bar)), between(g) (the figures:
//                              drawn where they stand among the layers), push (curve: 0…1),
//                              pass (wires: when they pass over the street), el, az, cloud (morning)
//   Air.fore(g, env, view, t, o)  what is in front of them: the wires and the sparrows that burst off
//                              them ('wires'), wisps along the cloud and the kicks ('cloudtops'), the
//                              near cloud's veil ('aurora')
//   Air.light(view, x, y, z, t)   (col, k = 0) → colour: a figure's paint in the view's light at that
//                              place; k −1 turned away from the sun … 1 facing it (a warm key from the
//                              sun's side, a cool fill from the sky; 'aurora' adds the curtains' wash)
//   Air.sunDir(view)           the unit vector to the sun in the view's plan (for a figure's shading)
//   Air.fall(t)                the walkman's fall in 'avenue': { x, y, s (logical units a metre),
//                              rot (radians), lead: [dx, dy] (where the headphones trail, from the
//                              walkman, in logical units), landed } or null before bar 154
//   Air.kick(x, t)             wisps kicked up from the cloud where a foot landed at screen x at time t:
//                              a painter (g, now, o) => void; fore draws one for every footfall by
//                              itself (o.kicks: false to leave them to the caller)
//   Air.mark(view, t, o)       where the runners are on screen: { x, y, s } (their feet's middle)
const Air = (() => {
    const P = CelPaint, W = 1440, H = 1080, DEG = Math.PI / 180;
    const { clamp, lerp, mix, mul, tone, css } = P;
    const pc = (c) => (typeof Sky !== 'undefined' && Sky.pc ? Sky.pc(c) : P.C(c));
    const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
    const B = (n, k = 0) => (typeof Song !== 'undefined' ? Song.B(n, k) : 245.42 + (n - 149) * 1.66);
    const twos = (t, at = 0) => at + Math.floor((t - at) * 12 + 1e-6) / 12;
    const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    const sc3 = (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

    // ------------------------------------------------------------------ the sun and the run
    const SUN = { az: 158, el: 4.2 };
    // (the road's plan: its +z is at the dome's azimuth AZ_ROAD, the avenue's AZ_Z)
    const AZ_ROAD = (typeof Sky !== 'undefined' ? Sky.SUN : 38) - 6;
    const sunVec = (azOff = 0) => { const a = (SUN.az - azOff) * DEG, e = SUN.el * DEG; return [Math.cos(e) * Math.sin(a), Math.sin(e), Math.cos(e) * Math.cos(a)]; };
    // one step of 2.0 m a beat, at chorus 3's measured tempo
    const SPEED = 2.0 / ((B(157) - B(149)) / 32);

    // ------------------------------------------------------------------ the camera
    // A pinhole with a heading (yaw: degrees from +z towards +x), a pitch (up positive) and a roll;
    // the CelPaint camera's API, so the town's and the cast's helpers can use it.
    function camera(o) {
        const E = o.eye.slice(), F = o.f, cx = o.cx ?? W / 2, cy = o.cy ?? H / 2, near = o.near ?? 0.05;
        const ya = o.yaw * DEG, pi = (o.pitch ?? 0) * DEG, ro = (o.roll ?? 0) * DEG;
        const fw = [Math.cos(pi) * Math.sin(ya), Math.sin(pi), Math.cos(pi) * Math.cos(ya)];
        let rt = [Math.cos(ya), 0, -Math.sin(ya)], up = cross(fw, rt);
        if (ro) { const c = Math.cos(ro), s = Math.sin(ro), r2 = add(sc3(rt, c), sc3(up, s)), u2 = add(sc3(up, c), sc3(rt, -s)); rt = r2; up = u2; }
        const cc = (p) => { const x = p[0] - E[0], y = p[1] - E[1], z = p[2] - E[2]; return [x * rt[0] + y * rt[1] + z * rt[2], x * up[0] + y * up[1] + z * up[2], x * fw[0] + y * fw[1] + z * fw[2]]; };
        const proj = (c) => [cx + (F * c[0]) / c[2], cy - (F * c[1]) / c[2]];
        const pt = (p) => { const c = cc(p); if (c[2] < 1e-3) c[2] = 1e-3; return proj(c); };
        const Pm = (p) => { const c = cc([p.x, p.y ?? 0, p.z]), z = Math.max(1e-3, c[2]); return { x: cx + (F * c[0]) / z, y: cy - (F * c[1]) / z, s: F / z, depth: c[2] }; };
        const depth = (p) => cc(p)[2];
        function poly(pts3) {
            const cs = pts3.map(cc), out = [];
            for (let i = 0; i < cs.length; i++) {
                const a = cs[i], b = cs[(i + 1) % cs.length], ia = a[2] >= near, ib = b[2] >= near;
                if (ia) out.push(proj(a));
                if (ia !== ib) { const t = (near - a[2]) / (b[2] - a[2]); out.push(proj([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, near])); }
            }
            return out;
        }
        function seg(a3, b3) {
            let a = cc(a3), b = cc(b3);
            if (a[2] < near && b[2] < near) return null;
            if (a[2] < near) a = [a[0] + (b[0] - a[0]) * ((near - a[2]) / (b[2] - a[2])), a[1] + (b[1] - a[1]) * ((near - a[2]) / (b[2] - a[2])), near];
            if (b[2] < near) b = [b[0] + (a[0] - b[0]) * ((near - b[2]) / (a[2] - b[2])), b[1] + (a[1] - b[1]) * ((near - b[2]) / (a[2] - b[2])), near];
            return [proj(a), proj(b)];
        }
        const ray = (X, Y) => norm(add(add(sc3(rt, (X - cx) / F), sc3(up, (cy - Y) / F)), fw));
        const ground = (X, Y, y0 = 0) => { const d = ray(X, Y), t = (y0 - E[1]) / d[1]; return [E[0] + d[0] * t, y0, E[2] + d[2] * t]; };
        const fn = (x, y, z) => { const q = Pm({ x, y, z }); return [q.x, q.y, q.s]; };
        fn.eye = E;
        fn.fwd = fw;
        return { eye: E, fwd: fw, right: rt, up, F, f: F, cx, cy, horizon: cy, near, cc, pt, P: Pm, depth, dist: (p) => Math.hypot(p[0] - E[0], p[1] - E[1], p[2] - E[2]), poly, seg, ray, ground, fn, scaleAt: (p) => F / Math.max(1e-3, depth(p)) };
    }
    // a polygon cut to the frame's neighbourhood (a corner far behind the eye lands millions of
    // units away, and a brush that walks an edge that long never comes back)
    function boxed(pts, x0 = -400, y0 = -400, x1 = W + 400, y1 = H + 400) {
        let out = pts;
        for (const [ax, k, sg] of [[0, x0, 1], [0, x1, -1], [1, y0, 1], [1, y1, -1]]) {
            const inp = out, n = inp.length;
            out = [];
            for (let i = 0; i < n; i++) {
                const a = inp[i], b = inp[(i + 1) % n], ia = (a[ax] - k) * sg >= 0, ib = (b[ax] - k) * sg >= 0;
                if (ia) out.push(a);
                if (ia !== ib) { const t = (k - a[ax]) / (b[ax] - a[ax]); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
            }
            if (out.length < 3) return [];
        }
        return out;
    }

    // ------------------------------------------------------------------ the morning dome
    // The sky a few minutes after sunrise, by elevation, in three profiles round the dome: towards
    // the sun (gold and orange along the horizon, cream, then the morning blue), at right angles to it
    // (peach low) and away from it (the Earth's shadow, a blue-grey band on the horizon, under the
    // dusty rose of the anti-twilight arch). The zenith a clear morning blue, a little greyed as the
    // period's paint is; nothing lilac.
    const EL = [-3, 0, 1.5, 4, 8, 14, 22, 34, 50, 90];
    const PROF = [
        ['#c99a6e', '#eea257', '#f2b465', '#f5c785', '#f1d6a6', '#e3d9be', '#c3cfcb', '#9fb6cb', '#7f9fc2', '#628ab7'],
        ['#c3a597', '#e0b09a', '#e6bda4', '#e8c9b1', '#e0d2c1', '#cfd4cf', '#b3c5d2', '#95afcc', '#7a9cc3', '#628ab7'],
        ['#8a95a7', '#8d9aae', '#98a4b6', '#c5a7a3', '#d2b5ac', '#cac2bf', '#b1c0cf', '#94adca', '#7a9cc3', '#628ab7'],
    ].map((r) => r.map(pc));
    const GLOW = pc('#fff2d0'), AUREOLE = pc('#ffd28e');
    const angTo = (az, el) => { const a = el * DEG, b = SUN.el * DEG; return Math.acos(clamp(Math.sin(a) * Math.sin(b) + Math.cos(a) * Math.cos(b) * Math.cos((az - SUN.az) * DEG), -1, 1)) / DEG; };
    /** The morning sky's paint at a point of the town's dome (azimuth, elevation in degrees). */
    function dawnAt(az, el) {
        const da = Math.abs(((az - SUN.az + 540) % 360) - 180), e = clamp(el, EL[0], 90);
        let i = 0;
        while (i < EL.length - 2 && EL[i + 1] < e) i++;
        const u = (e - EL[i]) / (EL[i + 1] - EL[i]), row = (k) => mix(PROF[k][i], PROF[k][i + 1], u);
        let c = da < 90 ? mix(row(0), row(1), smooth(0, 90, da)) : mix(row(1), row(2), smooth(90, 180, da));
        const psi = angTo(az, el);
        c = mix(c, AUREOLE, 0.42 * Math.exp(-psi / 16) * Math.exp(-Math.max(0, el) / 9));
        return mix(c, GLOW, 0.92 * Math.exp(-((psi / 5.5) ** 2)));
    }
    // the dome bed of a camera (azOff: the dome's azimuth of the plan's +z), into a sprite: an
    // airbrushed bed sampled every q units and dragged over with a wide dry brush
    function domeBed(g, c, o = {}) {
        const azOff = o.azOff ?? 0, q = 6, x0 = o.x0 ?? -40, y0 = o.y0 ?? -40, x1 = o.x1 ?? W + 40, y1 = o.y1 ?? H + 40, at = o.at ?? dawnAt;
        const w = Math.ceil((x1 - x0) / q), h = Math.ceil((y1 - y0) / q), cv = document.createElement('canvas');
        cv.width = w;
        cv.height = h;
        const tg = cv.getContext('2d'), im = tg.createImageData(w, h), d = im.data;
        const dirOf = (X, Y) => { const r = c.ray(X, Y); return [Math.atan2(r[0], r[2]) / DEG + azOff, Math.asin(clamp(r[1], -1, 1)) / DEG]; };
        for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
            const [az, el] = dirOf(x0 + (x + 0.5) * q, y0 + (y + 0.5) * q), col = at(az, el);
            d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255;
        }
        tg.putImageData(im, 0, 0);
        g.imageSmoothingEnabled = true;
        g.imageSmoothingQuality = 'high';
        g.drawImage(cv, x0, y0, w * q, h * q);
        // the brush: long strokes of the neighbouring tones
        P.streaks(g, { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }, {
            seed: 'air/dome/' + (o.seed ?? ''), n: Math.round(((x1 - x0) * (y1 - y0)) / 4200), len: 380, w: 14, dir: o.dir ?? 0, spread: 0.02, a: 0.24,
            cols: (x, y, r) => { const [az, el] = dirOf(x, y + (r() - 0.5) * 60); return tone(at(az, el), (r() - 0.5) * 0.025); },
        });
        P.mottle(g, 'air/dome/' + (o.seed ?? ''), { amp: 6 });
    }
    // where a direction of the dome is on a camera's frame
    const domePt = (c, az, el, azOff = 0) => { const a = (az - azOff) * DEG, e = el * DEG; return c.pt(add(c.eye, sc3([Math.cos(e) * Math.sin(a), Math.sin(e), Math.cos(e) * Math.cos(a)], 1e6))); };
    const domeDir = (c, X, Y, azOff = 0) => { const r = c.ray(X, Y); return [Math.atan2(r[0], r[2]) / DEG + azOff, Math.asin(clamp(r[1], -1, 1)) / DEG]; };

    // ------------------------------------------------------------------ clouds
    // Cumulus as sets/sky.js piles them (its cumulus, rounds in columns up to a profile, lit point by
    // point as one surface and read off in five paints), with the morning's paints. Also the
    // general form: any field of rounds in screen space ({ x, y, rx, ry, rz, z }: z towards the eye)
    // lit as one surface, for a sea of cloud whose rows lie one behind another (volume).
    function volume(g, puffs, box, o) {
        const K = o.k ?? 1, L = o.L, c = o.c, sd = P.seedOf(o.seed), h = o.h ?? 100;
        const pw = Math.max(2, Math.ceil(box.w * K)), ph = Math.max(2, Math.ceil(box.h * K)), N = pw * ph;
        const zb = new Float32Array(N).fill(-1e9), cov = new Float32Array(N), ax = new Float32Array(N), ay = new Float32Array(N), az = new Float32Array(N), id = new Int32Array(N).fill(-1);
        const each = (fn) => {
            for (let n = 0; n < puffs.length; n++) {
                const p = puffs[n];
                const x0 = Math.max(0, Math.floor((p.x - p.rx - box.x) * K)), x1 = Math.min(pw - 1, Math.ceil((p.x + p.rx - box.x) * K));
                const y0 = Math.max(0, Math.floor((p.y - p.ry - box.y) * K)), y1 = Math.min(ph - 1, Math.ceil((p.y + p.ry - box.y) * K));
                for (let py = y0; py <= y1; py++) {
                    const dy = (box.y + (py + 0.5) / K - p.y) / p.ry;
                    for (let px = x0; px <= x1; px++) {
                        const dx = (box.x + (px + 0.5) / K - p.x) / p.rx, d2 = dx * dx + dy * dy;
                        if (d2 < 1) fn(p, py * pw + px, dx, dy, Math.sqrt(1 - d2), d2, n);
                    }
                }
            }
        };
        each((p, i, dx, dy, s, d2, n) => {
            const z = p.z + p.rz * s, e = (1 - Math.sqrt(d2)) * Math.min(p.rx, p.ry) * K + 0.5;
            if (z > zb[i]) { zb[i] = z; id[i] = n; }
            if (e > cov[i]) cov[i] = e;
        });
        each((p, i, dx, dy, s) => {
            const sig = (p.sig ?? Math.min(p.rx, p.ry) * 0.12) + 0.5, wt = Math.exp((p.z + p.rz * s - zb[i]) / sig);
            ax[i] += (wt * dx * p.rz) / p.rx;
            ay[i] += (wt * dy * p.rz) / p.ry;
            az[i] += wt * s;
        });
        const t = document.createElement('canvas');
        t.width = pw;
        t.height = ph;
        const tg = t.getContext('2d'), im = tg.createImageData(pw, ph), d = im.data;
        const TH = o.th ?? [0.2, 0.4, 0.6, 0.84], SW = o.sw ?? 0.03;
        const l2 = Math.hypot(L[0], L[1]) || 1, ux = L[0] / l2, uy = L[1] / l2, rise = L[2] / l2;
        const zAt = (X, Y) => { const px = Math.floor((X - box.x) * K), py = Math.floor((Y - box.y) * K); return px < 0 || py < 0 || px >= pw || py >= ph ? -1e9 : zb[py * pw + px]; };
        const shadeLen = o.shadow ?? [0.05, 0.11, 0.2, 0.34];
        for (let py = 0, i = 0; py < ph; py++) {
            for (let px = 0; px < pw; px++, i++) {
                if (cov[i] <= 0) continue;
                const X = box.x + (px + 0.5) / K, Y = box.y + (py + 0.5) / K, p = puffs[id[i]] ?? puffs[0];
                const nl = Math.hypot(ax[i], ay[i], az[i]) || 1, nx = ax[i] / nl, ny = ay[i] / nl, nz = az[i] / nl;
                const hh = p.hs ?? h;   // the scale of the shade test: the size of the cloud this round belongs to
                let shd = 0;
                for (const sp of shadeLen) shd = Math.max(shd, smooth(0, hh * 0.045, zAt(X + ux * sp * hh, Y + uy * sp * hh) - (zb[i] + rise * sp * hh)));
                const edge = 1 - nz, face = Math.max(0, nx * ux + ny * uy), rim = p.rim ?? o.rim ?? 0;
                let T = 0.5 + 0.5 * (nx * L[0] + ny * L[1] + nz * L[2]) - (o.shd ?? 0.26) * shd + (p.dT ?? 0)
                    + rim * (0.8 * smooth(0.14, 0.62, edge) * face + 0.18 * smooth(0.55, 0.95, edge)) + 0.055 * P.n2(sd, X / (hh * 0.11), Y / (hh * 0.07)) + 0.012 * P.n2(sd + 5, X / (hh * 0.03), Y / (hh * 0.03));
                if (p.base !== undefined) T -= 0.2 * (1 - smooth(0.0, p.base, p.y + p.ry * 0.2 - Y + p.ry));
                const R = p.c ?? c;
                let col = R[0];
                for (let j = 0; j < 4; j++) { const u = smooth(TH[j] - SW, TH[j] + SW, T); if (u > 0) col = mix(col, R[j + 1], u); }
                if (p.air) col = mix(col, p.air, p.airK ?? 0);
                const br = 1 + (T - 0.5) * 0.035, a = clamp(cov[i] + 1.2 * P.n2(sd + 3, X / 9, Y / 9)) * (p.alpha ?? 1), j4 = i * 4;
                d[j4] = col[0] * br;
                d[j4 + 1] = col[1] * br;
                d[j4 + 2] = col[2] * br;
                d[j4 + 3] = Math.round(255 * a);
            }
        }
        tg.putImageData(im, 0, 0);
        g.imageSmoothingEnabled = true;
        g.imageSmoothingQuality = 'high';
        g.drawImage(t, box.x, box.y, box.w, box.h);
    }
    // A cumulus w wide and h high standing on y = 0 about x = 0 (sets/sky.js's pile): its rounds.
    function pile(w, h, seed, o = {}) {
        const r = P.rng(seed), puffs = [];
        const heads = o.heads ?? [[(r() - 0.5) * 0.7, 1], [(r() - 0.5) * 1.3, 0.5 + r() * 0.3], [(r() - 0.5) * 1.6, 0.3 + r() * 0.2]];
        const top = (u) => {
            let k = o.floor ?? 0.26;
            for (const [hu, hh] of heads) k = Math.max(k, hh * Math.exp(-(((u - hu) / (o.wide ?? 0.32)) ** 2)));
            return h * k * Math.max(0, 1 - Math.abs(u) ** 2.6) ** 0.5;
        };
        const cols = Math.round(clamp(o.cols ?? w / h * 4.5, 5, 40));
        const rimOf = (p, n) => {
            for (let k = 0; k < n; k++) {
                const a = -Math.PI * (0.06 + 0.88 * ((k + 0.2 + 0.6 * r()) / n)), rad = p.ry * (0.22 + 0.26 * r());
                puffs.push({ x: p.x + Math.cos(a) * p.rx * 0.84, y: p.y + Math.sin(a) * p.ry * 0.84, rx: rad * 1.2, ry: rad, rz: rad, z: p.z + p.rz * 0.25 });
            }
        };
        for (let i = 0; i < cols; i++) {
            const u = -0.93 + (1.86 * (i + 0.5 + (r() - 0.5) * 0.6)) / cols, tp = top(u), col = [];
            for (let y = 0, k = 0; y < tp * 0.86 && k < 12; k++) {
                const rad = clamp(lerp(0.19, 0.075, y / h) * h * (0.75 + 0.6 * r()), h * 0.045, Math.max(h * 0.05, tp * 0.7));
                const p = { x: (u * w) / 2 + (r() - 0.5) * rad * 0.8, y: -(y + rad * 0.72), rx: rad * (1.1 + 0.45 * r()), ry: rad * (0.9 + 0.2 * r()) };
                p.rz = (p.rx + p.ry) * 0.42;
                p.z = h * (0.2 * (1 - y / h) + 0.1 * (r() - 0.5));
                col.push(p);
                y += rad * (0.7 + 0.35 * r());
            }
            puffs.push(...col);
            for (const p of col) {
                if (p.ry < h * 0.07) continue;
                for (let k = 0, n = 1 + Math.floor(r() * 3); k < n; k++) {
                    const a = r() * 6.2832, dd = 0.15 + 0.6 * r(), rad = p.ry * (0.26 + 0.22 * r());
                    puffs.push({ x: p.x + Math.cos(a) * dd * p.rx, y: p.y + Math.sin(a) * dd * p.ry * 0.9, rx: rad * (1.05 + 0.3 * r()), ry: rad, rz: rad * 0.9, z: p.z + p.rz * Math.sqrt(1 - dd * dd) - rad * 0.52 });
                }
            }
            col.forEach((p, k) => { const fromTop = col.length - 1 - k; if (fromTop === 0) rimOf(p, 4); else if (p.ry > h * 0.09 && r() < 0.6) rimOf(p, 3); });
        }
        if (o.base !== false) for (let i = 0, n = Math.round(cols * 0.9); i < n; i++) {
            const rx = w * (0.05 + r() * 0.09), ry = h * (0.03 + r() * 0.03);
            puffs.push({ x: (r() * 2 - 1) * w * 0.46, y: -ry * (0.5 + r()), rx, ry, rz: ry * 1.6, z: h * (0.12 + 0.12 * r()) });
        }
        return puffs;
    }
    // the five paints of a morning cloud where it hangs (rim → 1 towards the sun: lit from behind)
    function cloudPaints(az, el, o = {}) {
        const da = Math.abs(((az - SUN.az + 540) % 360) - 180), rim = 1 - smooth(14, 75, da), air = clamp(1 - el / 16) * 0.38, sky = dawnAt(az, el + 1.5);
        const m = (cool, warm, k = 1) => mix(mix(pc(cool), pc(warm), Math.max(rim, o.warm ?? 0)), sky, air * k);
        return [m('#7f8ea8', '#8a8098'), m('#9fadc2', '#b49a98'), m('#dcc6c0', '#f0b98e'), m('#f8e4cc', '#ffd59a', 0.5), m('#fff6e6', '#fff0c8', 0.3)].map((c) => c);
    }
    // the light on a cloud seen by camera c, as [right, down, towards the eye], kept to the side and
    // above (lit square on, a cloud has no forms left: sets/sky.js)
    function cloudLight(c, azOff = 0) {
        const s = sunVec(azOff), x = dot(s, c.right), y = -dot(s, c.up), z = -dot(s, c.fwd);
        const l = [x, Math.min(y, -0.25), z * 0.6];
        return norm(l);
    }

    // ------------------------------------------------------------------ light on the figures
    const KEY = pc('#ffc988'), FILL = pc('#8ea3bf'), SLATE = pc('#4f5a70');
    // (col, k) → colour: k from −1 (turned from the sun) to 1 (facing it). Shade is the paint taken
    // down into a cool slate with the sky's blue in it; light is the paint warmed by the low sun.
    function figLight(view, x, y, z, t) {
        const v = VIEWS[view] ?? VIEWS.roofs, haze = v.figHaze ?? 0, wash = v.wash ? v.wash(t) : null;
        return (col, k = 0) => {
            col = P.C(typeof col === 'string' ? pc(col) : col);
            const lit = smooth(-0.15, 0.55, k), rimK = smooth(0.55, 0.95, k);
            const shade = mix(mul(col, 0.66), mix(SLATE, FILL, 0.45), 0.2);
            let out = mix(shade, mix(mul(col, 1.04), KEY, 0.2 + 0.12 * rimK), lit * (v.keyK ?? 1));
            if (wash) out = mix(out, mix(out, wash.col, 0.55), wash.k * (1 - 0.6 * lit));
            if (haze) out = mix(out, v.hazeCol ?? FILL, haze);
            return out;
        };
    }

    // ------------------------------------------------------------------ views
    // (filled in below, view by view: each has cam numbers, marks and its painters)
    const VIEWS = {};
    const cams = {};
    function cam(view, s = 0) {
        const v = VIEWS[view];
        if (!v) throw new Error('Air: no view ' + view);
        const key = view + '@' + (Math.round(s * 1000) / 1000) + (v.camKey ? v.camKey() : '');
        if (!cams[key]) {
            const run = v.run ?? [0, 0, 0], eye = add(v.eye, sc3(run, s));
            const c = camera({ ...v, eye });
            c.view = { name: view, ...v };
            c.marks = v.marks;
            c.s = s;
            cams[key] = c;
            const keys = Object.keys(cams);
            if (keys.length > 64) delete cams[keys[0]];
        }
        return cams[key];
    }
    const at = (view, p, s = 0) => { const c = cam(view, s), q = c.P({ x: p[0], y: p[1], z: p[2] }); return [q.x, q.y, q.s]; };
    const sunDir = (view) => sunVec((VIEWS[view] ?? {}).azOff ?? 0);
    const runOf = (view, t, o) => (o && o.z !== undefined ? o.z : SPEED * Math.max(0, t - B((VIEWS[view] ?? {}).bars?.[0] ?? 149)));

    // ==================================================================================== ROOFS
    // ---------------------------------------------------------------- the town's plan at dawn
    // The river and its banks are sets/town.js's (the night plan: upstream of z −15 the river bends
    // right, by OFF(z), and the right bank's houses go with it). The houses are its plots, drawn the
    // same way from the same seed (build() in sets/town.js), so they stand where the town's views
    // have them; beyond what it builds (upstream of z −170, outside x ±240) the same rule goes on
    // with a seed of its own, then rice fields to the hills.
    const TP = { RIVER: 20, REV: { x: 22.6, y: 3.2 }, CREST: { x0: 26, x1: 29.5, y: 7.5 }, FOOT: 36, ROAD: 41, GROUND: 0.8, SHORE: 285, RAILZ: 150, CHIM: { x: -70, z: 110, h: 23 } };
    const OFF = (z) => 64 * smooth(-15, -125, z);
    const xL = (z) => -TP.RIVER + OFF(z), xR = (z) => TP.RIVER + OFF(z);
    // the paints (as they land, before the light): walls, tiles, iron
    const TW = ['#e6d9c4', '#dccab0', '#cdd0c4', '#d8c6b8', '#e8dfcc', '#bcc2c0', '#d8b8a0'].map(pc);
    const TR = ['#6e737c', '#8b5946', '#4f6a85', '#5b5047', '#7a868c', '#5d7861'].map(pc);
    const TK = {
        wood: ['#8a6d5b', '#76604f'].map(pc), concrete: pc('#c9c2b5'), slab: pc('#a9a597'), stain: pc('#8a867b'), parapet: pc('#d2cbbd'),
        tank: pc('#ddd5bd'), tankBlue: pc('#97afc0'), steel: pc('#6e6f74'), rust: pc('#8d5a44'), ink: pc('#33303a'), ac: pc('#e3dfd4'),
        asphalt: pc('#6f6b68'), lane: pc('#8b857d'), grass: pc('#78946a'), grassDark: pc('#566f55'), grassLit: pc('#c3b976'), earth: pc('#a08a73'),
        leaf: pc('#4f6e55'), leafDark: pc('#36503f'), leafLit: pc('#a9a464'), water: pc('#5a7390'), waterDeep: pc('#3f566f'), revet: pc('#b9b2a6'), joint: pc('#8d877e'),
        pole: pc('#b4b1ac'), poleDark: pc('#7c7a7a'), wire: pc('#3b3a42'), insul: pc('#eae6dc'), trans: pc('#9fa3a6'),
        solar: pc('#34404f'), solarLit: pc('#8fa2b8'), cloth: ['#f4efe6', '#d9e2ea', '#efd5cf', '#e9dfb8', '#c8d9cc', '#9fb6d3'].map(pc),
        field: pc('#7e9b5c'), fieldWet: pc('#8fa6a8'), plastic: pc('#dfe3df'), red: pc('#c24a3a'), sign: ['#c74a3b', '#3f6f8f', '#e5c45b', '#f2ece0'].map(pc),
    };
    function townHouses() {
        const out = [], r = P.rng('town/plots');
        for (const side of [-1, 1]) {
            for (let row = 0; row < 15; row++) {
                const xc = 47 + row * 12.5 + (row > 2 ? 3 : 0) + (row > 6 ? 3 : 0);
                for (let z = -170 + r() * 6; z < 276;) {
                    const d = 6.6 + r() * 3, zc = z + d / 2, roll = r(), w = 7.2 + r() * 3.4, fl = r(), ax = r(), wl = r(), rf = r(), dx = (r() - 0.5) * 1.6;
                    z += d + 1.3 + r() * 2.6;
                    if (Math.abs(zc - TP.RAILZ) < 8.5 || zc + d / 2 > TP.SHORE - 6) continue;
                    if (side < 0 && zc < 0 && xc < 70) continue;
                    if (side < 0 && Math.hypot(xc + TP.CHIM.x, zc - TP.CHIM.z) < 11) continue;
                    if (roll < 0.07) { out.push({ tree: true, x: side * (xc + dx), z: zc, h: 5 + fl * 4, seed: out.length }); continue; }
                    const flat = roll > (zc > TP.RAILZ ? 0.72 : 0.9), floors = flat ? 3 + Math.floor(fl * 2.6) : fl < 0.86 ? 2 : 1;
                    out.push({ x: side * (xc + dx), z: zc, w, d, flat, floors, hgt: flat ? floors * 3 + 0.7 : floors * 2.8 + 0.4, axis: ax < 0.62 ? 'z' : 'x', wall: Math.floor(wl * 7), wood: !flat && wl > 0.86, roof: Math.floor(rf * 6), seed: out.length });
                }
            }
        }
        out.push({ x: TP.CHIM.x - 9, z: TP.CHIM.z, w: 12, d: 11, flat: false, floors: 2, hgt: 6.4, axis: 'x', wall: 4, roof: 3, seed: 9001 });
        // beyond the town's own plots: the same rule upstream and further out (a seed of its own)
        const r2 = P.rng('air/plots');
        for (const side of [-1, 1]) {
            for (let row = 0; row < 26; row++) {
                const xc = 47 + row * 12.5 + (row > 2 ? 3 : 0) + (row > 6 ? 3 : 0) + (row > 14 ? 6 : 0);
                const zA = row < 15 ? -560 : -560, zB = row < 15 ? -170 : 276;
                for (let z = zA + r2() * 6; z < zB;) {
                    const d = 6.6 + r2() * 3, zc = z + d / 2, roll = r2(), w = 7.2 + r2() * 3.4, fl = r2(), ax = r2(), wl = r2(), rf = r2(), dx = (r2() - 0.5) * 1.6;
                    z += d + 1.3 + r2() * 2.6 + (row > 15 ? r2() * 8 : 0);
                    if (Math.abs(zc - TP.RAILZ) < 8.5 || zc + d / 2 > TP.SHORE - 6) continue;
                    if (side < 0 && zc < 0 && xc < 70) continue;
                    if (row > 18 && r2() < 0.45) continue;
                    if (roll < 0.08) { out.push({ tree: true, x: side * (xc + dx), z: zc, h: 5 + fl * 4, seed: 20000 + out.length }); continue; }
                    const flat = roll > 0.9, floors = flat ? 3 + Math.floor(fl * 2.6) : fl < 0.86 ? 2 : 1;
                    out.push({ x: side * (xc + dx), z: zc, w, d, flat, floors, hgt: flat ? floors * 3 + 0.7 : floors * 2.8 + 0.4, axis: ax < 0.62 ? 'z' : 'x', wall: Math.floor(wl * 7), wood: !flat && wl > 0.86, roof: Math.floor(rf * 6), seed: 20000 + out.length });
                }
            }
        }
        for (const b of out) {
            if (b.x > 0 && b.z < -15) b.x += OFF(b.z);   // the right bank goes with the river (the night plan)
            if (!b.tree && !b.flat) b.rise = ((b.axis === 'z' ? b.w : b.d) / 2) * 0.46;
            const k = P.rng('air/h/' + b.seed);
            b.r = [k(), k(), k(), k(), k(), k(), k(), k()];   // what is on it: antenna, solar heater, laundry, tank…
        }
        // (a street of the left bank from the foot road inland, for 'wires': its houses stand back from it)
        return out.filter((b) => !(b.x < -44 && Math.abs(b.z - WIRE.z) < WIRE.half + (b.d ?? 6) / 2 + 0.4));
    }
    // 'wires' street: along x at z = WIRE.z, from the foot road inland; its poles both sides
    const WIRE = { z: 58, half: 3.2, x0: -44, x1: -330, span: 26 };
    let HOUSES = null, GRID = null;
    const houses = () => HOUSES ?? (HOUSES = townHouses());
    // a bucket grid for the shadow test
    function grid() {
        if (GRID) return GRID;
        const cell = 8, map = new Map(), key = (i, j) => i * 100003 + j;
        for (const b of houses()) {
            const hw = (b.w ?? b.h * 0.7) / 2 + 0.6, hd = (b.d ?? b.h * 0.7) / 2 + 0.6;
            for (let i = Math.floor((b.x - hw) / cell); i <= Math.floor((b.x + hw) / cell); i++) for (let j = Math.floor((b.z - hd) / cell); j <= Math.floor((b.z + hd) / cell); j++) {
                const k = key(i, j);
                if (!map.has(k)) map.set(k, []);
                map.get(k).push(b);
            }
        }
        return (GRID = { cell, map, key });
    }
    // the height of what stands at (x, z): a roof, a tank, a tree
    function heightAt(b, x, z) {
        if (b.tree) { const d = Math.hypot(x - b.x, z - b.z), R = b.h * 0.42; return d < R ? b.h - (d * d) / (R * 1.6) : -1; }
        const ex = Math.abs(x - b.x) - b.w / 2 - (b.flat ? 0 : 0.45), ez = Math.abs(z - b.z) - b.d / 2 - (b.flat ? 0 : 0.45);
        if (ex > 0 || ez > 0) return -1;
        if (b.flat) {
            let h = b.hgt + 0.55;   // the parapet
            if (b.r[0] < 0.85 && Math.abs(x - (b.x + (b.r[1] - 0.5) * b.w * 0.4)) < 1.2 && Math.abs(z - (b.z + (b.r[2] - 0.5) * b.d * 0.4)) < 1.1) h = b.hgt + 3.4;   // the tank on its stand
            return h;
        }
        const half = (b.axis === 'z' ? b.w : b.d) / 2 + 0.45, off = b.axis === 'z' ? Math.abs(x - b.x) : Math.abs(z - b.z);
        return b.hgt - 0.2 + b.rise * (1 - off / half) * (half / (half - 0.45));
    }
    // Is (x, y, z) in the sun? The ray to the sun climbs tan(4.2°) a metre: march it through the
    // buckets until it is higher than anything in the town.
    const SUNT = Math.tan(SUN.el * DEG);
    function sunlit(p, sv) {
        const G = WORLD.grid(), hx = sv[0], hz = sv[2], hl = Math.hypot(hx, hz), ux = hx / hl, uz = hz / hl;
        const top = WORLD.top;
        for (let d = 0.7; d < 300; d += d < 40 ? 0.7 : 1.2) {
            const y = p[1] + d * SUNT;
            if (y > top) return 1;
            const x = p[0] + ux * d, z = p[2] + uz * d, list = G.map.get(G.key(Math.floor(x / G.cell), Math.floor(z / G.cell)));
            if (!list) continue;
            for (const b of list) if (heightAt(b, x, z) > y) return 0;
        }
        return 1;
    }
    const SV_TOWN = sunVec(0);
    // the world being painted: its sun in its plan, its plan's azimuth, its houses' shadow grid
    const WORLD = { sv: SV_TOWN, azOff: 0, grid: () => grid(), top: 18 };

    // ---------------------------------------------------------------- the light on the town
    const SHADE_T = pc('#3e4c68'), GOLD = pc('#ffbe72'), WARMSH = pc('#5f5560');
    // a face's paint at dawn: the shade is the paint taken down into a cool slate (more of the
    // sky's blue on what faces up), the sun's light a strong warm gold on what faces it; the air
    // takes it with distance into the horizon's own colour (gold towards the sun, peach across)
    function litTown(c, col, n, p, sun) {
        col = P.C(col);
        const ny = n[1], ndl = dot(n, WORLD.sv);
        let v = mix(mul(col, 0.56 + 0.12 * ny), mix(SHADE_T, WARMSH, 0.2), 0.34 - 0.1 * ny);
        if (sun > 0 && ndl > 0) v = mix(v, mix(mul(col, 1.12), GOLD, 0.42), clamp(ndl * 3.2) * sun);
        const d = c.dist(p), az = Math.atan2(p[0] - c.eye[0], p[2] - c.eye[2]) / DEG + WORLD.azOff;
        // the air, and the morning's mist lying low in the streets (it lifts the far rows' feet
        // into the light, so each row of roofs stands dark against the one behind)
        const mist = (WORLD.mist ?? 0) * Math.exp(-Math.max(0, p[1] - 0.8) / 2.6) * smooth(25, 160, d);
        return mix(v, dawnAt(az, 0.6), clamp(0.88 * (1 - Math.exp(-d / (WORLD.haze ?? 900))) + mist));
    }
    // a rim of the low sun along an edge whose other face is lit and turned from us
    const rimCol = (c, col, p) => litTown(c, mix(P.C(col), GOLD, 0.5), WORLD.sv, p, 1);

    // ---------------------------------------------------------------- painting tools for a camera
    function tools(g, c, bx = [-600, -300, W + 600, H + 300]) {
        const Q = (pts3, col, o = {}) => {
            const pts = boxed(c.poly(pts3), ...bx);
            if (pts.length < 3) return null;
            if (o.flat === undefined) o.flat = true;
            return P.area(g, pts, col, { wob: 0.25, ...o });
        };
        const F = (pts3, col, a = 1) => {
            const pts = boxed(c.poly(pts3), ...bx);
            if (pts.length < 3) return;
            P.path(g, pts);
            g.fillStyle = css(col, a);
            g.fill();
        };
        const R = (a3, b3, col, w, o = {}) => { const s = c.seg(a3, b3); if (s) P.rule(g, s[0], s[1], col, w, o); };
        const sees = (n, p) => dot(n, sub(c.eye, p)) > 0;
        const on = (p3, m = 0) => { const q = c.pt(p3); return c.depth(p3) > c.near && q[0] > bx[0] - m && q[0] < bx[2] + m && q[1] > bx[1] - m && q[1] < bx[3] + m; };
        return { g, c, Q, F, R, sees, on, bx };
    }

    // ---------------------------------------------------------------- a house seen from above
    // Walls, then the roof: gable slopes with their eaves 45 cm out, tile rolls and courses, the
    // ridge cap with its end tiles, the gutter; or a flat roof with its parapet, puddle stains, the
    // water tank on its stand, the stair hut, the units. What stands on a roof is chosen by the
    // house's own numbers (b.r): a TV mast with its Yagis turned to the transmitter, a solar water
    // heater on the south slope (−x), a laundry platform. Each face's light: sampled across it, the
    // part the sun reaches above the shadow of the houses towards it painted in the gold.
    const TX = [-0.62, 0, -0.78];   // the way every aerial in the town points (the transmitter, inland)
    function litPoly(T, corners, n, col, s, seed) {
        // corners: [a (u0,v0), b (u1,v0), c (u1,v1), d (u0,v1)], v up the face; returns the paints
        const { c } = T, [A, Bq, Cq, Dq] = corners, at = (u, v) => add(add(A, sc3(sub(Bq, A), u)), sc3(sub(Dq, A), v));
        const ctr = at(0.5, 0.5), ndl = dot(n, WORLD.sv);
        const shade = litTown(c, col, n, ctr, 0);
        T.Q([A, Bq, Cq, Dq], shade, { seed, flat: s < 14, drift: 0.025, wob: 0.2 });
        if (ndl <= 0.02) return { shade, lit: shade, k: 0 };
        const lit = litTown(c, col, n, ctr, 1);
        // the lit part: in each column, from the top down to where the shadow begins
        const nu = s > 30 ? 9 : s > 10 ? 5 : 2, nv = s > 30 ? 10 : s > 10 ? 6 : 3, top = [];
        let any = 0;
        for (let i = 0; i <= nu; i++) {
            const u = i / nu;
            let v = 1.02;
            for (let j = nv; j >= 0; j--) { const vv = j / nv, p = add(at(u, vv), sc3(n, 0.05)); if (sunlit(p, WORLD.sv)) v = vv; else break; }
            top.push(v);
            if (v <= 1) any++;
        }
        if (!any) return { shade, lit, k: 0 };
        const pts = [];
        for (let i = 0; i <= nu; i++) pts.push(at(i / nu, Math.min(1, top[i] - 0.5 / nv)));
        for (let i = nu; i >= 0; i--) pts.push(at(i / nu, top[i] <= 1 ? 1 : Math.min(1, top[i] - 0.5 / nv)));
        T.Q(pts, lit, { seed: seed + 'L', flat: true, wob: 0.3 });
        return { shade, lit, k: any / (nu + 1) };
    }
    // the gold along an edge where the face beyond it is in the sun and turned from us: sampled
    // along it, ruled where the sun reaches (n: the lit face's normal)
    function rimEdge(T, a, b, n, base, w, o = {}) {
        if (dot(n, WORLD.sv) <= 0.05) return;
        const { c } = T, N = o.n ?? 8, col = rimCol(c, base, a);
        let run = null;
        const flush = (k) => { if (run !== null && k > run) T.R(add(a, sc3(sub(b, a), run / N)), add(a, sc3(sub(b, a), k / N)), col, w, { alpha: o.alpha ?? 0.95, dry: 0.15 }); run = null; };
        for (let k = 0; k < N; k++) {
            const p = add(add(a, sc3(sub(b, a), (k + 0.5) / N)), sc3(n, 0.08));
            if (sunlit(p, WORLD.sv)) { if (run === null) run = k; } else flush(k);
        }
        flush(N);
    }
    function gableHouse(T, b) {
        const { c, g } = T, x0 = b.x - b.w / 2, x1 = b.x + b.w / 2, z0 = b.z - b.d / 2, z1 = b.z + b.d / 2, e = b.hgt, gy = TP.GROUND, ov = 0.45;
        const ctr = [b.x, e, b.z], s = c.scaleAt(ctr);
        if (s < 0.6) return;
        const wallC = b.wood ? TK.wood[b.seed % 2] : TW[b.wall], roofC = TR[b.roof];
        const zr = b.axis === 'z', rise = b.rise, k = rise / ((zr ? b.w : b.d) / 2);
        // walls that face us: [normal, corners (bottom-left, bottom-right, top-right, top-left), gable?]
        const walls = [
            [[-1, 0, 0], [[x0, gy, z1], [x0, gy, z0], [x0, e, z0], [x0, e, z1]], !zr],
            [[1, 0, 0], [[x1, gy, z0], [x1, gy, z1], [x1, e, z1], [x1, e, z0]], !zr],
            [[0, 0, -1], [[x0, gy, z0], [x1, gy, z0], [x1, e, z0], [x0, e, z0]], zr],
            [[0, 0, 1], [[x1, gy, z1], [x0, gy, z1], [x0, e, z1], [x1, e, z1]], zr],
        ];
        for (const [n, q, gab] of walls) {
            const mid = add(sc3(add(q[0], q[2]), 0.5), [0, 0, 0]);
            if (!T.sees(n, mid)) continue;
            const L = litPoly(T, q, n, wallC, s, 'w' + b.seed + n.join(''));
            if (gab) {   // the gable's triangle
                const apex = zr ? [b.x, e + rise, q[2][2]] : [q[2][0], e + rise, b.z];
                T.Q([q[3], q[2], apex], L.k > 0.5 ? L.lit : L.shade, { flat: true, seed: 'gb' + b.seed });
            }
            if (s > 7) {   // windows, a floor slab line, the rain's streaks
                const dark = tone(L.shade, -0.12, 0.1), glass = litTown(c, pc('#6f8299'), n, mid, 0), sky = litTown(c, pc('#c3cfd8'), n, mid, 0);
                const len = Math.hypot(q[1][0] - q[0][0], q[1][2] - q[0][2]), r = P.rng('win' + b.seed + n.join(''));
                for (let f = 0; f < b.floors; f++) {
                    const y0 = gy + 0.9 + f * 2.8, nw = Math.max(1, Math.floor(len / 2.6));
                    for (let i = 0; i < nw; i++) {
                        if (r() < 0.25) continue;
                        const u0 = (i + 0.25 + r() * 0.15) / nw, u1 = u0 + (0.4 + r() * 0.2) / nw, w0 = (a, v) => add(add(q[0], sc3(sub(q[1], q[0]), a)), [n[0] * 0.02, v, n[2] * 0.02]);
                        const k = r(), pane = k < 0.06 ? litTown(c, pc('#f4cf8c'), [0, 1, 0], mid, 0) : k < 0.3 ? litTown(c, TK.cloth[Math.floor(r() * 6)], n, mid, 0) : glass;
                        T.F([w0(u0, y0 - gy), w0(u1, y0 - gy), w0(u1, y0 - gy + 1.2), w0(u0, y0 - gy + 1.2)], pane);
                        if (s > 6 && pane === glass) T.F([w0(u0, y0 - gy + 0.75), w0(u1, y0 - gy + 0.75), w0(u1, y0 - gy + 1.2), w0(u0, y0 - gy + 1.2)], sky, 0.55);   // the sky in the glass
                        if (s > 8) T.R(w0((u0 + u1) / 2, y0 - gy), w0((u0 + u1) / 2, y0 - gy + 1.2), dark, clamp(s * 0.04, 0.6, 1.4), { alpha: 0.7 });   // the sash
                        if (s > 10) T.R(w0(u0 - 0.02, y0 - gy - 0.05), w0(u1 + 0.02, y0 - gy - 0.05), tone(L.shade, 0.08), clamp(s * 0.06, 0.6, 1.8));   // the sill
                        if (s > 12 && k > 0.85) { const a = w0(u0 - 0.02, y0 - gy + 0.3), b2 = w0(u1 + 0.02, y0 - gy + 0.3); T.R(a, b2, litTown(c, TK.steel, n, mid, 0), clamp(s * 0.05, 0.6, 1.4)); }   // a rail
                    }
                    if (f > 0 && s > 12) T.R(add(q[0], [0, y0 - gy - 0.5, 0]), add(q[1], [0, y0 - gy - 0.5, 0]), dark, clamp(s * 0.04, 0.5, 1.4), { alpha: 0.6 });
                }
            }
        }
        // the sun's rims: the corners and the eaves of the walls that face it, where we cannot see them
        if (s > 2.5) for (const [n, q] of walls) {
            if (T.sees(n, sc3(add(q[0], q[2]), 0.5)) || dot(n, WORLD.sv) <= 0.05) continue;
            const w = clamp(s * 0.09, 0.8, 3.2);
            for (const k of [0, 1]) { const corner = q[k], top = q[k === 0 ? 3 : 2]; if (T.sees([corner[0] - b.x, 0, corner[2] - b.z], corner)) rimEdge(T, corner, top, n, wallC, w, { n: 6 }); }
            rimEdge(T, q[3], q[2], n, wallC, w, { n: 8 });
        }
        // the roof: the slope away from us first
        const sl = zr
            ? [{ n: norm([-k, 1, 0]), q: [[x0 - ov, e - ov * k, z0 - ov], [x0 - ov, e - ov * k, z1 + ov], [b.x, e + rise, z1 + ov], [b.x, e + rise, z0 - ov]], south: true },
               { n: norm([k, 1, 0]), q: [[x1 + ov, e - ov * k, z1 + ov], [x1 + ov, e - ov * k, z0 - ov], [b.x, e + rise, z0 - ov], [b.x, e + rise, z1 + ov]] }]
            : [{ n: norm([0, 1, -k]), q: [[x1 + ov, e - ov * k, z0 - ov], [x0 - ov, e - ov * k, z0 - ov], [x0 - ov, e + rise, b.z], [x1 + ov, e + rise, b.z]] },
               { n: norm([0, 1, k]), q: [[x0 - ov, e - ov * k, z1 + ov], [x1 + ov, e - ov * k, z1 + ov], [x1 + ov, e + rise, b.z], [x0 - ov, e + rise, b.z]] }];
        sl.sort((a, bb) => c.dist(sc3(add(a.q[0], a.q[2]), 0.5)) < c.dist(sc3(add(bb.q[0], bb.q[2]), 0.5)) ? 1 : -1);
        const iron = b.roof === 5;
        for (const S of sl) {
            if (!T.sees(S.n, sc3(add(S.q[0], S.q[2]), 0.5))) continue;
            const L = litPoly(T, S.q, S.n, roofC, s, 'r' + b.seed + S.n[0].toFixed(1) + S.n[2].toFixed(1));
            const at = (u, v) => add(add(S.q[0], sc3(sub(S.q[1], S.q[0]), u)), sc3(sub(S.q[3], S.q[0]), v));
            const len = Math.hypot(S.q[1][0] - S.q[0][0], S.q[1][2] - S.q[0][2]), run = Math.hypot(...sub(S.q[3], S.q[0]));
            const dk = tone(L.shade, -0.13, 0.12), lt = tone(mix(L.shade, L.lit, L.k), 0.08, -0.05);
            // tile rolls down the slope (corrugations for iron), then the courses across them
            if (s > 3) {
                const step = iron ? 0.22 : 0.3, n = Math.floor(len / step), w = clamp(s * 0.06, 0.8, 2.2), r = P.rng('tl' + b.seed);
                const every = s > 22 ? 1 : s > 11 ? 2 : s > 6 ? 3 : 5;
                for (let i = 1; i < n; i += every) {
                    const u = i / n;
                    T.R(at(u, 0.02), at(u, 0.97), dk, w, { alpha: 0.4 + 0.25 * r(), dry: 0.3 });
                    if (s > 9) T.R(at(u + (0.4 * every) / n, 0.03), at(u + (0.4 * every) / n, 0.96), lt, w * 0.7, { alpha: 0.35, dry: 0.4 });
                }
                if (!iron && s > 7) { const m = Math.floor(run / 0.28); for (let j = 1; j < m; j += s > 20 ? 1 : s > 11 ? 2 : 3) T.R(at(0.01, j / m), at(0.99, j / m), dk, w * 0.7, { alpha: 0.3, dry: 0.35 }); }
                if (s > 6) T.R(at(0, 0.005), at(1, 0.005), tone(L.shade, 0.1, -0.1), clamp(s * 0.06, 0.6, 2.4), { alpha: 0.85 });   // the gutter
                // patches of older tiles, lichen, rust on iron
                if (s > 8) for (let k2 = 0, m2 = Math.round(len * run * 0.08); k2 < m2; k2++) { const u = r(), v = r(), p = c.pt(at(u, v)); P.dab(g, p[0], p[1], s * (0.4 + r() * 0.9), s * (0.2 + r() * 0.4), 0, iron ? tone(TK.rust, -0.1) : tone(L.shade, r() < 0.5 ? -0.06 : 0.05, 0.1), { alpha: 0.3, seed: k2 + b.seed }); }
            }
            // the solar water heater: a dark panel on the south slope with its tank along the top
            if (S.south && b.r[1] < 0.22 && s > 2.5 && len > 6) {
                const u0 = 0.25 + b.r[2] * 0.3, u1 = u0 + 2.2 / len, v0 = 0.25, v1 = 0.78, lift = [0, 0.25, 0];
                const pan = [add(at(u0, v0), lift), add(at(u1, v0), lift), add(at(u1, v1), lift), add(at(u0, v1), lift)];
                T.F(pan, litTown(c, TK.solar, S.n, ctr, 0));
                if (s > 8) for (let i = 1; i < 6; i++) { const u = lerp(u0, u1, i / 6); T.R(add(at(u, v0), lift), add(at(u, v1), lift), litTown(c, TK.solarLit, S.n, ctr, 0), clamp(s * 0.03, 0.4, 1.2), { alpha: 0.6 }); }
                const tA = add(at(u0, v1 + 0.04), [0, 0.5, 0]), tB = add(at(u1, v1 + 0.04), [0, 0.5, 0]);
                const pA = c.pt(tA), pB = c.pt(tB);
                g.lineCap = 'round';
                g.strokeStyle = css(litTown(c, TK.tank, [0, 1, 0], tA, sunlit(tA, WORLD.sv)));
                g.lineWidth = Math.max(1, s * 0.5);
                g.beginPath(); g.moveTo(pA[0], pA[1]); g.lineTo(pB[0], pB[1]); g.stroke();
                if (s > 6) { g.strokeStyle = css(litTown(c, TK.tank, [0, 1, 0], tA, 1), 0.8); g.lineWidth = Math.max(0.6, s * 0.14); g.beginPath(); g.moveTo(pA[0], pA[1] - s * 0.16); g.lineTo(pB[0], pB[1] - s * 0.16); g.stroke(); }
            }
        }
        // the verges at the gable end that faces the sun: the barge boards in the gold
        if (s > 2.5) {
            const w = clamp(s * 0.1, 0.8, 3.4);
            if (zr) for (const [zz, nz] of [[z0 - ov, -1], [z1 + ov, 1]]) { rimEdge(T, [x0 - ov, e - ov * k, zz], [b.x, e + rise, zz], [0, 0, nz], roofC, w, { n: 6 }); rimEdge(T, [x1 + ov, e - ov * k, zz], [b.x, e + rise, zz], [0, 0, nz], roofC, w, { n: 6 }); }
            else for (const [xx, nx] of [[x0 - ov, -1], [x1 + ov, 1]]) { rimEdge(T, [xx, e - ov * k, z0 - ov], [xx, e + rise, b.z], [nx, 0, 0], roofC, w, { n: 6 }); rimEdge(T, [xx, e - ov * k, z1 + ov], [xx, e + rise, b.z], [nx, 0, 0], roofC, w, { n: 6 }); }
        }
        // the ridge cap and its end tiles
        const rA = zr ? [b.x, e + rise + 0.08, z0 - ov] : [x0 - ov, e + rise + 0.08, b.z], rB = zr ? [b.x, e + rise + 0.08, z1 + ov] : [x1 + ov, e + rise + 0.08, b.z];
        if (s > 2) {
            const lit = sunlit(add(sc3(add(rA, rB), 0.5), [0, 0.3, 0]), WORLD.sv);
            const capC = litTown(c, tone(roofC, -0.08, 0.05), [0, 1, 0], rA, lit);
            T.R(rA, rB, capC, clamp(s * 0.28, 1, 9), { taper: false, dry: 0.05 });
            if (lit && s > 5) T.R(add(rA, [0, 0.12, 0]), add(rB, [0, 0.12, 0]), litTown(c, tone(roofC, 0.15), [0, 1, 0], rA, 1), clamp(s * 0.09, 0.6, 3), { alpha: 0.9 });
            if (s > 12) for (const E of [rA, rB]) { const p = c.pt(add(E, [0, 0.18, 0])); P.dab(g, p[0], p[1], s * 0.5, s * 0.55, 0, tone(capC, -0.1), { seed: b.seed }); }
        }
        // the TV mast on the ridge with its Yagis, turned to the transmitter
        if (b.r[0] < 0.6 && s > 1.5) {
            const base = add(sc3(add(rA, rB), b.r[3] < 0.5 ? 0.82 : 0.18), [0, 0, 0]), hm = 2.4 + b.r[4] * 1.8, top = add(base, [0, hm, 0]);
            const lit = sunlit(top, WORLD.sv), col = litTown(c, TK.steel, [0.3, 0.2, -0.9], top, lit), w = clamp(s * 0.07, 1.0, 2.2);
            T.R(base, top, col, w, { taper: false, dry: 0 });
            const yagi = (y, L2, n2, el) => {
                const o0 = add(base, [0, y, 0]), a = add(o0, sc3(TX, L2 * 0.35)), bb = add(o0, sc3(TX, -L2 * 0.65)), side = [TX[2], 0, -TX[0]];
                T.R(a, bb, col, w * 0.9, { taper: false, dry: 0 });
                for (let i = 0; i < n2; i++) { const p = add(bb, sc3(sub(a, bb), i / (n2 - 1))), hl = el * (i === 0 ? 1.15 : 1 - i * 0.03); T.R(add(p, sc3(side, -hl / 2)), add(p, sc3(side, hl / 2)), col, w * 0.7, { taper: false, dry: 0 }); }
            };
            if (s > 3) { yagi(hm - 0.15, 1.9, 9, 0.36); if (b.r[5] < 0.6) yagi(hm - 0.9, 1.4, 4, 1.25); }
            if (s > 6) for (const sx of [-1, 1]) T.R(add(top, [0, -0.6, 0]), add(base, [sx * 1.6, -0.2, sx * 0.9]), col, w * 0.4, { alpha: 0.5, taper: false });
        }
        // a laundry platform over the slope that faces us, its poles, what hangs on them
        if (b.r[6] < 0.24 && s > 3 && !iron) {
            const fs = sl.find((S) => T.sees(S.n, sc3(add(S.q[0], S.q[2]), 0.5))) ?? sl[0];
            const at = (u, v) => add(add(fs.q[0], sc3(sub(fs.q[1], fs.q[0]), u)), sc3(sub(fs.q[3], fs.q[0]), v));
            const u0 = 0.3 + b.r[7] * 0.3, u1 = u0 + 2.6 / Math.hypot(fs.q[1][0] - fs.q[0][0], fs.q[1][2] - fs.q[0][2]), y = e + rise * 0.75;
            const D = [at(u0, 0.35), at(u1, 0.35), at(u1, 0.85), at(u0, 0.85)].map((p) => [p[0], y, p[2]]);
            const wd = litTown(c, TK.wood[0], [0, 1, 0], D[0], sunlit(add(D[0], [0, 0.1, 0]), WORLD.sv));
            for (const p of D) T.R([p[0], fs.q[0][1] + (p[1] - fs.q[0][1]) * 0.6, p[2]], p, tone(wd, -0.1), clamp(s * 0.05, 0.5, 1.5), { taper: false });
            T.F(D, wd);
            if (s > 7) for (let i = 1; i < 5; i++) T.R(add(D[0], sc3(sub(D[3], D[0]), i / 5)), add(D[1], sc3(sub(D[2], D[1]), i / 5)), tone(wd, -0.14), clamp(s * 0.03, 0.4, 1), { alpha: 0.6 });
            const pole = (a, bb) => T.R(add(a, [0, 1.4, 0]), add(bb, [0, 1.4, 0]), litTown(c, TK.steel, [0, 1, 0], a, 1), clamp(s * 0.05, 0.5, 1.4), { taper: false });
            for (const p of [D[0], D[1], D[2], D[3]]) T.R(p, add(p, [0, 1.45, 0]), tone(wd, -0.05), clamp(s * 0.05, 0.5, 1.4), { taper: false });
            pole(D[0], D[1]);
            pole(D[3], D[2]);
            // towels and a shirt on the near pole, a futon over the rail
            const r = P.rng('wash' + b.seed);
            for (let i = 0; i < 4; i++) {
                if (r() < 0.25) continue;
                const u = 0.1 + i * 0.22, a = add(add(D[0], sc3(sub(D[1], D[0]), u)), [0, 1.38, 0]), bb = add(add(D[0], sc3(sub(D[1], D[0]), u + 0.15)), [0, 1.38, 0]), hgt = 0.5 + r() * 0.4;
                const col = litTown(c, TK.cloth[Math.floor(r() * TK.cloth.length)], [-0.9, 0, 0.4], a, sunlit(a, WORLD.sv));
                T.F([a, bb, add(bb, [0, -hgt, 0]), add(a, [0, -hgt * 0.95, 0])], col);
                if (s > 10) T.R(add(a, [0, -hgt * 0.95, 0]), add(bb, [0, -hgt, 0]), tone(col, -0.15), clamp(s * 0.03, 0.4, 1), { alpha: 0.7 });
            }
        }
    }
    function flatBlock(T, b) {
        const { c, g } = T, x0 = b.x - b.w / 2, x1 = b.x + b.w / 2, z0 = b.z - b.d / 2, z1 = b.z + b.d / 2, e = b.hgt, gy = TP.GROUND, pa = 0.55;
        const ctr = [b.x, e, b.z], s = c.scaleAt(ctr);
        if (s < 0.6) return;
        const wallC = mix(TW[b.wall], TK.concrete, 0.45);
        const walls = [
            [[-1, 0, 0], [[x0, gy, z1], [x0, gy, z0], [x0, e + pa, z0], [x0, e + pa, z1]]],
            [[1, 0, 0], [[x1, gy, z0], [x1, gy, z1], [x1, e + pa, z1], [x1, e + pa, z0]]],
            [[0, 0, -1], [[x0, gy, z0], [x1, gy, z0], [x1, e + pa, z0], [x0, e + pa, z0]]],
            [[0, 0, 1], [[x1, gy, z1], [x0, gy, z1], [x0, e + pa, z1], [x1, e + pa, z1]]],
        ];
        for (const [n, q] of walls) {
            const mid = sc3(add(q[0], q[2]), 0.5);
            if (!T.sees(n, mid)) continue;
            const L = litPoly(T, q, n, wallC, s, 'fw' + b.seed + n.join(''));
            if (s > 4) {   // the floors: slab lines, windows in rows, balconies with their screens
                const dark = tone(L.shade, -0.14, 0.1), glass = litTown(c, pc('#8da0b5'), n, mid, 0), len = Math.hypot(q[1][0] - q[0][0], q[1][2] - q[0][2]), r = P.rng('fwin' + b.seed + n.join(''));
                const w0 = (a, v) => add(add(q[0], sc3(sub(q[1], q[0]), a)), [n[0] * 0.03, v, n[2] * 0.03]);
                for (let f = 0; f < b.floors; f++) {
                    const y0 = 0.9 + f * 3, nw = Math.max(1, Math.floor(len / 3));
                    T.R(w0(0, y0 + 2.35), w0(1, y0 + 2.35), dark, clamp(s * 0.05, 0.5, 1.5), { alpha: 0.6 });
                    for (let i = 0; i < nw; i++) {
                        const u0 = (i + 0.18) / nw, u1 = (i + 0.82) / nw;
                        T.F([w0(u0, y0), w0(u1, y0), w0(u1, y0 + 1.5), w0(u0, y0 + 1.5)], r() < 0.12 ? litTown(c, pc('#f4d39a'), n, mid, 0) : glass);
                        if (s > 10 && r() < 0.35) { const col = litTown(c, TK.cloth[Math.floor(r() * 6)], n, mid, 0); T.F([w0(u0 + 0.05, y0 + 0.2), w0(u0 + 0.3, y0 + 0.2), w0(u0 + 0.3, y0 + 1.2), w0(u0 + 0.05, y0 + 1.3)], col); }   // laundry in a window
                    }
                }
                if (s > 8) for (let k2 = 0, n2 = Math.round(len * 0.7); k2 < n2; k2++) { const us = r() * 0.95, wd = (0.1 + r() * 0.3) / len; T.F([w0(us, e + pa - gy), w0(us + wd, e + pa - gy), w0(us + wd, e + pa - gy - 0.8 - r() * 2.4), w0(us, e + pa - gy - 0.6 - r() * 1.6)], dark, 0.14); }   // rain streaks
            }
        }
        if (s > 2) for (const [n, q] of walls) {
            if (T.sees(n, sc3(add(q[0], q[2]), 0.5)) || dot(n, WORLD.sv) <= 0.05) continue;
            const w = clamp(s * 0.09, 0.8, 3.2);
            for (const k of [0, 1]) rimEdge(T, q[k], q[k === 0 ? 3 : 2], n, wallC, w, { n: 10 });
            rimEdge(T, q[3], q[2], n, wallC, w * 1.2, { n: 10 });
        }
        // the roof: its slab inside the parapet, the parapet's inner faces and its coping
        const top = [[x0 + 0.15, e, z0 + 0.15], [x1 - 0.15, e, z0 + 0.15], [x1 - 0.15, e, z1 - 0.15], [x0 + 0.15, e, z1 - 0.15]];
        if (c.eye[1] > e) {
            const L = litPoly(T, top, [0, 1, 0], TK.slab, s, 'ft' + b.seed);
            const r = P.rng('puddle' + b.seed);
            if (s > 3) for (let k2 = 0; k2 < 5; k2++) { const p = c.pt([lerp(x0 + 1, x1 - 1, r()), e + 0.01, lerp(z0 + 1, z1 - 1, r())]); P.dab(g, p[0], p[1], s * (1 + r() * 2.5), s * (0.4 + r() * 0.9) * 0.6, r() * 0.3, tone(L.shade, -0.08, 0.08), { alpha: 0.45, seed: k2 + b.seed }); }
            // the parapet's inner faces on the far sides, the coping all round
            const inner = [[[x1 - 0.15, e, z0 + 0.15], [x1 - 0.15, e, z1 - 0.15], [-1, 0, 0]], [[x0 + 0.15, e, z1 - 0.15], [x0 + 0.15, e, z0 + 0.15], [1, 0, 0]], [[x0 + 0.15, e, z1 - 0.15], [x1 - 0.15, e, z1 - 0.15], [0, 0, -1]], [[x1 - 0.15, e, z0 + 0.15], [x0 + 0.15, e, z0 + 0.15], [0, 0, 1]]];
            for (const [a, bb, n] of inner) if (T.sees(n, sc3(add(a, bb), 0.5))) T.F([a, bb, add(bb, [0, pa, 0]), add(a, [0, pa, 0])], litTown(c, TK.parapet, n, a, 0));
            const cop = litTown(c, tone(TK.parapet, 0.08), [0, 1, 0], ctr, sunlit([b.x, e + pa + 0.1, b.z], WORLD.sv) * 0.6);
            for (const [a, bb] of [[[x0, e + pa, z0], [x1, e + pa, z0]], [[x1, e + pa, z0], [x1, e + pa, z1]], [[x1, e + pa, z1], [x0, e + pa, z1]], [[x0, e + pa, z1], [x0, e + pa, z0]]]) T.R(a, bb, cop, clamp(s * 0.2, 0.8, 6), { taper: false, dry: 0.05 });
        }
        // the stair hut
        if (b.r[5] < 0.7 && s > 1.2) box(T, [x0 + 0.6, e, z1 - 3.2], 2.6, 2.6, 2.4, mix(wallC, TK.concrete, 0.3), 'hut' + b.seed, { door: true });
        // the water tank on its steel stand, a ladder up its side
        if (b.r[0] < 0.85 && s > 1) {
            const tx = b.x + (b.r[1] - 0.5) * b.w * 0.4, tz = b.z + (b.r[2] - 0.5) * b.d * 0.4, legH = 1.5;
            const lc = litTown(c, TK.steel, [0, 0, -1], [tx, e + 1, tz], 0);
            for (const [dx, dz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) T.R([tx + dx * 0.95, e, tz + dz * 0.85], [tx + dx * 0.95, e + legH, tz + dz * 0.85], lc, clamp(s * 0.08, 0.6, 2.4), { taper: false, dry: 0 });
            if (s > 5) { T.R([tx - 0.95, e + 0.5, tz - 0.85], [tx + 0.95, e + 0.5, tz - 0.85], lc, clamp(s * 0.04, 0.4, 1.2), { taper: false }); T.R([tx - 0.95, e + 0.5, tz - 0.85], [tx + 0.95, e + legH, tz - 0.85], lc, clamp(s * 0.03, 0.4, 1), { taper: false }); }
            box(T, [tx - 1.05, e + legH, tz - 0.95], 2.1, 1.9, 1.8, b.r[3] < 0.3 ? TK.tankBlue : TK.tank, 'tank' + b.seed, { panels: 1, lid: true });
            if (s > 6) { const lx = tx + 1.1; for (let y = e + 0.2; y < e + legH + 1.8; y += 0.3) T.R([lx, y, tz - 0.2], [lx, y, tz + 0.2], lc, clamp(s * 0.025, 0.4, 1), { taper: false, alpha: 0.8 }); T.R([lx, e, tz - 0.2], [lx, e + legH + 1.9, tz - 0.2], lc, clamp(s * 0.03, 0.4, 1.1), { taper: false }); T.R([lx, e, tz + 0.2], [lx, e + legH + 1.9, tz + 0.2], lc, clamp(s * 0.03, 0.4, 1.1), { taper: false }); }
        }
        // the condenser units, in a row by the parapet
        if (s > 2) { const r = P.rng('ac' + b.seed), n = 1 + Math.floor(b.r[4] * 4); for (let i = 0; i < n; i++) box(T, [x0 + 0.5 + i * 1.1 + r() * 0.2, e, z0 + 0.5], 0.85, 0.32, 0.62, TK.ac, 'ac' + b.seed + i, { fan: true }); }
        // a sign on a frame on the shops' blocks; an aerial
        if (b.r[6] < 0.18 && s > 2) {
            const sx = b.x, sz = z0 + 0.6, wS = Math.min(b.w - 1, 5), hS = 1.6, y0 = e + 1.2, q = [[sx - wS / 2, y0, sz], [sx + wS / 2, y0, sz], [sx + wS / 2, y0 + hS, sz], [sx - wS / 2, y0 + hS, sz]];
            const lc = litTown(c, TK.steel, [0, 0, -1], q[0], 0);
            for (const xx of [sx - wS * 0.4, sx + wS * 0.4]) T.R([xx, e, sz + 0.3], [xx, y0 + 0.1, sz], lc, clamp(s * 0.06, 0.5, 2), { taper: false });
            const bg = TK.sign[Math.floor(b.r[7] * 4)], face = T.sees([0, 0, 1], q[0]) ? [0, 0, 1] : [0, 0, -1];
            T.F(q, litTown(c, bg, face, q[0], 0));
            if (s > 6 && face[2] > 0) P.letter(g, ['クスリ', 'ホテル', 'ビル', 'ソバ'][Math.floor(b.r[7] * 4)], (i) => { const n = 4, a = c.pt(add(q[3], [((i + 0.15) / n) * wS, -0.2, 0])), bq = c.pt(add(q[3], [((i + 0.85) / n) * wS, -0.2, 0])), d = c.pt(add(q[3], [((i + 0.15) / n) * wS, -hS + 0.25, 0])); return { o: a, u: [bq[0] - a[0], bq[1] - a[1]], v: [d[0] - a[0], d[1] - a[1]] }; }, { col: litTown(c, bg === TK.sign[3] ? TK.red : TK.sign[3], face, q[0], 0), w: clamp(s * 0.12, 0.8, 3) });
        }
    }
    // a small box on a roof (a hut, a tank, a unit): the faces that look at us, each in its light
    function box(T, o, w, d, h, col, seed, opt = {}) {
        const { c, g } = T, [x0, y0, z0] = o, x1 = x0 + w, y1 = y0 + h, z1 = z0 + d, s = c.scaleAt([x0, y0, z0]);
        const faces = [
            [[-1, 0, 0], [[x0, y0, z1], [x0, y0, z0], [x0, y1, z0], [x0, y1, z1]]], [[1, 0, 0], [[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]]],
            [[0, 0, -1], [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]]], [[0, 0, 1], [[x1, y0, z1], [x0, y0, z1], [x0, y1, z1], [x1, y1, z1]]],
            [[0, 1, 0], [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]]],
        ];
        for (const [n, q] of faces) {
            const mid = sc3(add(q[0], q[2]), 0.5);
            if (!T.sees(n, mid)) continue;
            const lit = dot(n, WORLD.sv) > 0.02 ? sunlit(add(mid, sc3(n, 0.05)), WORLD.sv) : 0, fc = litTown(c, col, n, mid, lit);
            T.F(q, fc);
            if (s > 7) T.R(q[3], q[2], tone(fc, 0.1), clamp(s * 0.03, 0.4, 1.2), { alpha: 0.7 });
            if (opt.panels && s > 9 && n[1] === 0) { const L = Math.hypot(q[1][0] - q[0][0], q[1][2] - q[0][2]); for (let i = 1; i < Math.round(L); i++) T.R(add(q[0], sc3(sub(q[1], q[0]), i / Math.round(L))), add(q[3], sc3(sub(q[2], q[3]), i / Math.round(L))), tone(fc, -0.1), clamp(s * 0.025, 0.4, 1), { alpha: 0.6 }); T.R(sc3(add(q[0], q[3]), 0.5), sc3(add(q[1], q[2]), 0.5), tone(fc, -0.1), clamp(s * 0.025, 0.4, 1), { alpha: 0.6 }); }
            if (opt.fan && s > 12 && n[1] === 0 && Math.abs(n[2]) > 0) { const m = c.pt(sc3(add(q[0], q[2]), 0.5)); P.dab(g, m[0] - s * 0.12, m[1], s * 0.42, s * 0.42, 0, tone(fc, -0.2, 0.1), { seed }); }
            if (opt.door && s > 8 && n[1] === 0) { const a = add(q[0], sc3(sub(q[1], q[0]), 0.3)), b2 = add(q[0], sc3(sub(q[1], q[0]), 0.68)); T.F([a, b2, add(b2, [0, 2, 0]), add(a, [0, 2, 0])], tone(fc, -0.12, 0.1)); }
        }
        if (opt.lid && s > 8) { const m = c.pt([x0 + w * 0.5, y1 + 0.02, z0 + d * 0.5]); P.dab(g, m[0], m[1], s * 0.6, s * 0.3, 0, tone(col, -0.2), { alpha: 0.6, seed }); }
    }
    function treeTop(T, b) {
        const { c, g } = T, s = c.scaleAt([b.x, b.h, b.z]);
        if (s < 0.6) return;
        const r = P.rng('tree' + b.seed), R = b.h * 0.42, n = Math.round(clamp(s * 1.5, 6, 70));
        for (let i = 0; i < n; i++) {
            const a = r() * 6.283, rr = Math.sqrt(r()) * R, y = b.h - R * 0.5 + (r() - 0.3) * R * 0.8, p3 = [b.x + Math.cos(a) * rr, y, b.z + Math.sin(a) * rr], q = c.pt(p3);
            const nrm = norm([Math.cos(a), 0.6 + (y - (b.h - R)) / R, Math.sin(a)]), lit = dot(nrm, WORLD.sv) > 0 && i % 3 === 0 ? sunlit(p3, WORLD.sv) : 0;
            const col = litTown(c, i % 4 === 0 ? TK.leafDark : TK.leaf, nrm, p3, 0);
            P.dab(g, q[0], q[1], s * (0.7 + r() * 0.9), s * (0.5 + r() * 0.6), r() * 3, lit ? mix(col, litTown(c, TK.leafLit, nrm, p3, 1), 0.8) : col, { seed: i + b.seed });
        }
    }

    // ---------------------------------------------------------------- strips that slide
    // A depth band painted once into a sprite with the camera at the run's middle (sMid), wide
    // enough to slide ±sMar metres at its depth dref, then drawn shifted by f·(s − sMid)/dref.
    function strip(env, key, c, dref, sMar, y0, y1, paint) {
        const m = dref > 0 ? Math.ceil((c.F * sMar) / dref) + 60 : 60, box = { x: -m, y: y0, w: W + 2 * m, h: y1 - y0 };
        return Motion.sprite('air/' + key, box, env.k, (gg) => { paint(gg, [box.x - 30, box.y - 30, box.x + box.w + 30, box.y + box.h + 30]); P.gouache(gg, 1); });
    }
    function slideDraw(g, sp, dx, o = {}) {
        if (!o.blur) { g.drawImage(sp.canvas, sp.box.x + dx, sp.box.y, sp.box.w, sp.box.h); return; }
        // a smear along the run: the same strip laid several times along its own travel
        const n = 7, L = o.blur;
        for (let i = 0; i < n; i++) { g.globalAlpha = i === 0 ? 1 : 0.5 / (1 + i * 0.25); g.drawImage(sp.canvas, sp.box.x + dx - (L * i) / (n - 1), sp.box.y, sp.box.w, sp.box.h); }
        g.globalAlpha = 1;
    }
    // the z span a strip must cover at depth d
    const zSpan = (c, d, m) => [c.eye[2] - ((W / 2 + m + 80) * d) / c.F, c.eye[2] + ((W / 2 + m + 80) * d) / c.F];

    // ---------------------------------------------------------------- the levee, the river, the poles
    // the bank's section at side (−1 near, +1 far) and z: [x, y] from the water out to the foot
    const bankAt = (side, z) => { const o = side < 0 ? xL(z) + TP.RIVER : xR(z) - TP.RIVER; return { w: side * TP.RIVER + o, rev: side * TP.REV.x + o, c0: side * TP.CREST.x0 + o, c1: side * TP.CREST.x1 + o, foot: side * TP.FOOT + o, road: side * TP.ROAD + o }; };
    function grassFace(T, quad, n, seed, o = {}) {
        const { c, g } = T, mid = sc3(add(quad[0], quad[2]), 0.5), s = c.scaleAt(mid), r = P.rng('grass' + seed);
        const lit = o.lit ?? 0, base = litTown(c, o.col ?? TK.grass, n, mid, lit);
        T.Q(quad, base, { seed: 'gq' + seed, flat: false, drift: 0.05, dir: 0, wob: 0.3 });
        // mown stripes along the bank, tufts, horsetail and clover in drifts, dew catching the sky
        const at = (u, v) => add(add(quad[0], sc3(sub(quad[1], quad[0]), u)), sc3(sub(quad[3], quad[0]), v));
        for (let i = 1; i < 6; i++) T.R(at(0, i / 6), at(1, i / 6 + 0.02), tone(base, i % 2 ? 0.03 : -0.03, 0.05), clamp(s * 0.5, 1, 12), { alpha: 0.35, dry: 0.4 });
        const n2 = Math.round(clamp(Math.hypot(...sub(quad[1], quad[0])) * s * 0.06, 6, 900));
        for (let i = 0; i < n2; i++) {
            const u = r(), v = r(), p = c.pt(at(u, v)), k = r();
            const col = k < 0.5 ? tone(base, -0.07, 0.08) : k < 0.8 ? tone(base, 0.05) : k < 0.9 ? litTown(c, TK.grassDark, n, mid, 0) : litTown(c, pc('#d9d2b9'), n, mid, 0);
            P.dab(g, p[0], p[1], clamp(s * (0.25 + r() * 0.5), 1, 14), clamp(s * (0.15 + r() * 0.3), 0.8, 9), (r() - 0.5) * 0.6, col, { alpha: 0.75, seed: i });
        }
        if (s > 6) for (let i = 0; i < n2 * 0.4; i++) {   // blades at the foot of the slope, darker, upright
            const u = r(), p = at(u, r() * 0.25), q = c.pt(p), hgt = (0.25 + r() * 0.35) * s;
            P.rule(g, [q[0], q[1]], [q[0] + (r() - 0.5) * hgt * 0.5, q[1] - hgt], tone(base, -0.12, 0.1), clamp(s * 0.04, 0.5, 1.6), { alpha: 0.7 });
        }
        return base;
    }
    function levee(T, side, z0, z1, o = {}) {
        const { c, g } = T, G = TP.GROUND, CY = TP.CREST.y, zs = [];
        for (let z = z0; z <= z1 + 1e-6; z += 4) zs.push(z);
        const A = (k, z) => bankAt(side, z)[k];
        for (let i = 0; i < zs.length - 1; i++) {
            const za = zs[i], zb = zs[i + 1], sd = side + '/' + Math.round(za);
            if (side < 0) {
                // the landside slope (towards us), the crest
                grassFace(T, [[A('foot', za), G, za], [A('foot', zb), G, zb], [A('c1', zb), CY, zb], [A('c1', za), CY, za]], norm([-6.7, 6.5, 0]), 'L' + sd);
            } else {
                // the revetment's blocks from the water up, the berm's grass, the crest
                const q = [[A('w', za), 0, za], [A('w', zb), 0, zb], [A('rev', zb), TP.REV.y, zb], [A('rev', za), TP.REV.y, za]], n = norm([-3.2, 2.6, 0]), base = litTown(c, TK.revet, n, q[0], 0);
                T.Q(q, base, { seed: 'rv' + sd, flat: false, drift: 0.04 });
                const s = c.scaleAt(q[0]);
                if (s > 3) {
                    const nr = Math.round(TP.REV.y / 0.55), nc = Math.round((zb - za) / 0.6);
                    for (let j = 1; j < nr; j++) T.R(add(q[0], sc3(sub(q[3], q[0]), j / nr)), add(q[1], sc3(sub(q[2], q[1]), j / nr)), tone(base, -0.08, 0.05), clamp(s * 0.05, 0.4, 1.2), { alpha: 0.55 });
                    if (s > 6) for (let j = 0; j < nc; j++) for (let k2 = 0; k2 < nr; k2++) { const u = (j + (k2 % 2) * 0.5) / nc, v0 = k2 / nr, v1 = (k2 + 1) / nr, a = add(add(q[0], sc3(sub(q[1], q[0]), u)), sc3(sub(q[3], q[0]), v0)), b = add(add(q[0], sc3(sub(q[1], q[0]), u)), sc3(sub(q[3], q[0]), v1)); T.R(a, b, tone(base, -0.08, 0.05), clamp(s * 0.04, 0.4, 1), { alpha: 0.4 }); }
                    // the water line's dark band, weed and silt along it
                    T.R([A('w', za) + 0.1, 0.25, za], [A('w', zb) + 0.1, 0.25, zb], litTown(c, pc('#59605a'), n, q[0], 0), clamp(s * 0.4, 1, 6), { alpha: 0.7, dry: 0.3 });
                }
                grassFace(T, [[A('rev', za), TP.REV.y, za], [A('rev', zb), TP.REV.y, zb], [A('c0', zb), CY, zb], [A('c0', za), CY, za]], norm([-4.3, 3.4, 0]), 'B' + sd);
            }
            // the crest's road: asphalt, its white edge line, the kerb towards the river
            const cr = [[A(side < 0 ? 'c1' : 'c0', za), CY, za], [A(side < 0 ? 'c1' : 'c0', zb), CY, zb], [A(side < 0 ? 'c0' : 'c1', zb), CY, zb], [A(side < 0 ? 'c0' : 'c1', za), CY, za]];
            const lit = sunlit([cr[0][0] + side * 1.5, CY + 0.05, (za + zb) / 2], WORLD.sv), road = litTown(c, TK.asphalt, [0, 1, 0], cr[0], lit * 0.6);
            T.Q(cr, road, { seed: 'cr' + sd, flat: false, drift: 0.04, dir: 0 });
            const s = c.scaleAt(cr[0]);
            if (s > 4) {
                const e = side * 0.25;
                T.R([cr[0][0] - e, CY + 0.01, za], [cr[1][0] - e, CY + 0.01, zb], litTown(c, pc('#e8e2d4'), [0, 1, 0], cr[0], lit), clamp(s * 0.1, 0.6, 2.4), { alpha: 0.85, dry: 0.3 });
                T.R([cr[3][0] + e, CY + 0.01, za], [cr[2][0] + e, CY + 0.01, zb], litTown(c, pc('#e8e2d4'), [0, 1, 0], cr[0], lit), clamp(s * 0.1, 0.6, 2.4), { alpha: 0.85, dry: 0.3 });
                // patches, cracks sealed in tar
                const r = P.rng('crk' + sd);
                for (let k = 0; k < 3; k++) { const a = [lerp(cr[0][0], cr[3][0], r()), CY + 0.01, lerp(za, zb, r())]; T.R(a, add(a, [(r() - 0.5) * 2, 0, (r() - 0.5) * 3]), tone(road, -0.1), clamp(s * 0.04, 0.4, 1), { alpha: 0.6 }); }
            }
        }
        // on the far bank: concrete steps down the berm to the water every 70 m, wild flowers in the grass
        if (side > 0) {
            for (let z = Math.ceil(z0 / 70) * 70 - 12; z <= z1; z += 70) {
                const zA = z - 1.2, zB = z + 1.2, n = 9;
                for (let k = 0; k < n; k++) {
                    const u0 = k / n, u1 = (k + 1) / n, xa = lerp(A('rev', z), A('c0', z), u0), xb = lerp(A('rev', z), A('c0', z), u1), ya = lerp(TP.REV.y, CY, u0), yb = lerp(TP.REV.y, CY, u1);
                    const riser = [[xa, ya, zA], [xa, ya, zB], [xa, yb, zB], [xa, yb, zA]], tread = [[xa, yb, zA], [xa, yb, zB], [xb, yb, zB], [xb, yb, zA]];
                    T.F(riser, litTown(c, TK.concrete, [-1, 0, 0], riser[0], 0));
                    T.F(tread, litTown(c, tone(TK.concrete, 0.06), [0, 1, 0], tread[0], sunlit(add(tread[0], [0.2, 0.05, 0.6]), WORLD.sv)));
                }
                for (const zz of [zA - 0.15, zB + 0.15]) T.R([A('rev', z), TP.REV.y + 0.9, zz], [A('c0', z), CY + 0.9, zz], litTown(c, TK.steel, [-1, 0, 0], [A('rev', z), CY, zz], 0), clamp(c.scaleAt([A('rev', z), CY, z]) * 0.05, 0.6, 1.6), { taper: false });
            }
            const r = P.rng('flowers' + Math.round(z0));
            for (let i = 0, n = Math.round((z1 - z0) * 1.4); i < n; i++) {
                const z = lerp(z0, z1, r()), u = r(), x = lerp(A('rev', z), A('c0', z), u), y = lerp(TP.REV.y, CY, u), q = c.pt([x, y + 0.1, z]), sc = c.scaleAt([x, y, z]);
                const col = r() < 0.6 ? pc('#efe8d8') : r() < 0.6 ? pc('#e9cf5a') : pc('#c9a3c0');
                P.dab(g, q[0], q[1], clamp(sc * 0.12, 1, 4), clamp(sc * 0.1, 0.8, 3), 0, litTown(c, col, [-0.6, 0.8, 0], [x, y, z], 0.4), { alpha: 0.85, seed: i });
            }
        }
        // the guard rail along the crest's landside edge (posts and two rails), on the far bank
        if (side > 0) {
            const x = (z) => A('c1', z) - 0.2, s = c.scaleAt([x(z0), CY, (z0 + z1) / 2]);
            const col = litTown(c, pc('#d8d4c8'), [-1, 0, 0], [x(z0), CY, (z0 + z1) / 2], 0), lit = litTown(c, pc('#efe7d4'), [0, 1, 0], [x(z0), CY, z0], 1);
            for (let z = Math.ceil(z0 / 2) * 2; z <= z1; z += 2) T.R([x(z), CY, z], [x(z), CY + 1.0, z], col, clamp(s * 0.08, 0.6, 2), { taper: false });
            for (const y of [0.55, 0.95]) { T.R([x(z0), CY + y, z0], [x(z1), CY + y, z1], col, clamp(s * 0.07, 0.6, 2), { taper: false, dry: 0 }); if (s > 6) T.R([x(z0), CY + y + 0.04, z0], [x(z1), CY + y + 0.04, z1], lit, clamp(s * 0.025, 0.4, 0.9), { taper: false, alpha: 0.5 }); }
        }
    }
    // the town's lamps and bikes on the near crest
    function crestThings(T, z0, z1) {
        const { c, g } = T, CY = TP.CREST.y;
        for (const z of [-14, 14, 50, 86, 118]) {
            if (z < z0 || z > z1) continue;
            const x = -(TP.CREST.x1 + 0.3), base = [x, CY, z], top = [x, CY + 4.5, z], s = c.scaleAt(base);
            const lit = sunlit(top, WORLD.sv), col = litTown(c, TK.pole, [-1, 0, 0], top, 0);
            T.R(base, top, col, clamp(s * 0.12, 1, 5), { taper: false, dry: 0 });
            if (lit) T.R(add(base, [0, 1.5, -0.05]), add(top, [0, 0, -0.05]), litTown(c, TK.pole, [0, 0, -1], top, 1), clamp(s * 0.04, 0.5, 2), { taper: false, alpha: 0.85 });
            const head = [x + 1.0, CY + 4.35, z];
            T.R(top, head, col, clamp(s * 0.07, 0.6, 3), { taper: false });
            const q = c.pt(head);
            P.dab(g, q[0], q[1] + s * 0.05, s * 0.75, s * 0.28, 0, litTown(c, pc('#dcd8ce'), [0, 1, 0], head, lit));
            if (s > 10) P.dab(g, q[0], q[1] + s * 0.14, s * 0.5, s * 0.12, 0, litTown(c, pc('#f2efe2'), [0, -1, 0], head, 0), { alpha: 0.8 });
        }
        for (const [x, z, col] of [[-26.75, 57, TK.sign[0]], [-26.75, 81.5, pc('#e9e2ee')], [-26.75, 96.5, pc('#e9e2ee')]]) {
            if (z < z0 || z > z1) continue;
            const s = c.scaleAt([x, CY, z]), w = clamp(s * 0.05, 0.6, 2), fc = litTown(c, col, [-1, 0, 0], [x, CY, z], 0), ink = litTown(c, TK.ink, [-1, 0, 0], [x, CY, z], 0);
            for (const dz of [-0.55, 0.55]) { const q = c.pt([x, CY + 0.33, z + dz]); g.strokeStyle = css(ink); g.lineWidth = w; g.beginPath(); g.ellipse(q[0], q[1], s * 0.33, s * 0.33, 0, 0, 6.283); g.stroke(); }
            T.R([x, CY + 0.33, z - 0.55], [x, CY + 0.75, z - 0.1], fc, w * 1.4);
            T.R([x, CY + 0.75, z - 0.1], [x, CY + 0.72, z + 0.45], fc, w * 1.4);
            T.R([x, CY + 0.72, z + 0.45], [x, CY + 0.33, z + 0.55], fc, w * 1.4);
            T.R([x, CY + 0.33, z - 0.55], [x, CY + 0.35, z], fc, w * 1.2);
            T.R([x, CY + 0.35, z], [x, CY + 0.72, z + 0.45], fc, w * 1.2);
            T.R([x, CY + 0.75, z - 0.1], [x, CY + 1.0, z - 0.2], ink, w);
            T.R([x - 0.25, CY + 1.0, z - 0.2], [x + 0.25, CY + 1.0, z - 0.2], ink, w);
        }
    }
    // a line of concrete poles along z at x, with its wires: the 6.6 kV three on the top arm, the
    // low-voltage rack, the telephone cable, a transformer every other pole, drops to the houses
    function poleLine(T, x, zs, o = {}) {
        const { c, g } = T, G = TP.GROUND, Hp = 11.6;
        const wires = [[-0.75, -0.25, 0.42], [0, -0.18, 0.4], [0.75, -0.25, 0.45], [-0.35, -1.55, 0.5], [0.35, -1.55, 0.5], [0.15, -4.6, 0.7, 1.8]];
        for (let i = 0; i < zs.length - 1; i++) {
            const za = zs[i], zb = zs[i + 1], mid = [x, G + Hp, (za + zb) / 2], s = c.scaleAt(mid);
            for (const [dx, dy, sag, th] of wires) {
                const pts = [];
                for (let k = 0; k <= 12; k++) { const u = k / 12; pts.push([x + dx, G + Hp + dy - sag * 4 * u * (1 - u), lerp(za, zb, u)]); }
                const lit = sunlit(pts[6], WORLD.sv), col = mix(litTown(c, TK.wire, [0, 1, 0], mid, 0), litTown(c, pc('#c7a27a'), [0, 1, 0], mid, 1), lit * 0.35);
                g.strokeStyle = css(col, 0.9);
                g.lineCap = 'round';
                g.lineWidth = clamp(s * 0.022 * (th ?? 1), 0.6, 2.6 * (th ?? 1));
                g.beginPath();
                pts.forEach((p, k) => { const q = c.pt(p); if (k) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); });
                g.stroke();
            }
        }
        zs.forEach((z, i) => {
            const p = [x, G, z], top = [x, G + Hp, z], s = c.scaleAt(top);
            if (s < 0.8) return;
            const lit = sunlit([x, G + Hp - 0.5, z], WORLD.sv), col = litTown(c, TK.pole, [-1, 0, 0], top, 0), w = clamp(s * 0.3, 1, 14);
            T.R(p, top, col, w, { taper: false, dry: 0, wob: 0.1 });
            // the sun's stripe down its sunward side, from where the roofs' shadow ends
            if (s > 4) {
                let y0 = G + Hp;
                for (let y = G + Hp - 0.3; y > G; y -= 0.5) { if (!sunlit([x, y, z - 0.2], WORLD.sv)) break; y0 = y; }
                if (y0 < G + Hp - 0.2) T.R([x, y0, z - 0.12], [x, G + Hp, z - 0.12], litTown(c, TK.pole, [0, 0, -1], top, 1), w * 0.42, { taper: false, wob: 0.1 });
                // the climbing steps, the number plate, the yellow-and-black guard at the foot
                for (let y = G + 2.4; y < G + Hp - 1; y += 0.9) T.R([x, y, z + (Math.round(y / 0.9) % 2 ? 0.18 : -0.18)], [x, y, z + (Math.round(y / 0.9) % 2 ? 0.38 : -0.38)], tone(col, -0.15), clamp(s * 0.04, 0.5, 1.5), { taper: false });
                if (s > 10) { const q = [[x - 0.17, G + 1.6, z - 0.12], [x - 0.17, G + 1.6, z + 0.12], [x - 0.17, G + 2.0, z + 0.12], [x - 0.17, G + 2.0, z - 0.12]]; T.F(q, litTown(c, pc('#e9e4d6'), [-1, 0, 0], q[0], 0)); }
                if (s > 6) for (let k = 0; k < 4; k++) { const q = [[x - 0.17, G + k * 0.4, z - 0.17], [x - 0.17, G + k * 0.4, z + 0.17], [x - 0.17, G + k * 0.4 + 0.2, z + 0.17], [x - 0.17, G + k * 0.4 + 0.2, z - 0.17]]; T.F(q, litTown(c, k % 2 ? TK.ink : pc('#e2c048'), [-1, 0, 0], q[0], 0)); }
            }
            // the arms: the top one with three pin insulators, the rack below with its spools
            for (const [dy, hl, kind] of [[-0.3, 0.95, 'pin'], [-1.6, 0.55, 'rack']]) {
                const a = [x - hl, G + Hp + dy, z], b = [x + hl, G + Hp + dy, z], ac = litTown(c, TK.steel, [0, 0, -1], a, lit);
                T.R(a, b, ac, clamp(s * 0.1, 0.8, 4.5), { taper: false, dry: 0 });
                if (s > 3) for (const k of kind === 'pin' ? [-0.78, 0, 0.78] : [-0.35, 0.35]) {
                    const q = c.pt([x + hl * k / 0.95 * (kind === 'pin' ? 0.95 : 1), G + Hp + dy + (kind === 'pin' ? 0.12 : -0.05), z]);
                    const ic = litTown(c, TK.insul, [0, 0, -1], a, lit);
                    P.dab(g, q[0], q[1], clamp(s * 0.16, 1.2, 7), clamp(s * 0.24, 1.4, 10), 0, ic);
                    if (s > 14) { P.dab(g, q[0] + s * 0.03, q[1] - s * 0.04, s * 0.07, s * 0.08, 0, tone(ic, 0.12), { alpha: 0.8 }); g.strokeStyle = css(tone(ic, -0.25), 0.7); g.lineWidth = 0.8; g.beginPath(); g.moveTo(q[0] - s * 0.08, q[1]); g.lineTo(q[0] + s * 0.08, q[1]); g.stroke(); }
                }
                if (s > 6 && kind === 'pin') { T.R([x - hl * 0.7, G + Hp + dy, z], [x, G + Hp + dy - 0.65, z], ac, clamp(s * 0.04, 0.5, 1.5), { taper: false }); T.R([x + hl * 0.7, G + Hp + dy, z], [x, G + Hp + dy - 0.65, z], ac, clamp(s * 0.04, 0.5, 1.5), { taper: false }); }
            }
            // the transformer, its cutouts, its leads
            if (i % 2 === 0 && s > 2) {
                const tc = [x + 0.45, G + Hp - 3.1, z];
                const tr = (dx, dy) => add(tc, [dx, dy, 0]);
                const body = litTown(c, TK.trans, [0, 0, -1], tc, sunlit(tr(0, 0.5), WORLD.sv));
                T.F([tr(-0.3, -0.55), tr(0.3, -0.55), tr(0.3, 0.55), tr(-0.3, 0.55)], body);
                if (s > 6) {
                    T.F([tr(-0.3, -0.55), tr(-0.1, -0.55), tr(-0.1, 0.55), tr(-0.3, 0.55)], tone(body, -0.08, 0.1));
                    for (const yy of [-0.3, 0, 0.3]) T.R(tr(-0.3, yy), tr(0.3, yy), tone(body, -0.1), clamp(s * 0.02, 0.4, 1), { alpha: 0.5 });
                    T.R(tr(-0.32, 0.6), tr(0.32, 0.6), tone(body, 0.1), clamp(s * 0.08, 0.6, 3), { taper: false });
                    for (const k of [-0.15, 0.15]) { const q = c.pt(tr(k, 0.78)); P.dab(g, q[0], q[1], s * 0.08, s * 0.14, 0, litTown(c, TK.insul, [0, 0, -1], tc, 0)); }
                    for (const k of [-0.5, 0.5]) { const ct = [x + k, G + Hp - 1.0, z]; T.R(ct, add(ct, [0, -0.5, 0]), litTown(c, pc('#d7cfbd'), [0, 0, -1], ct, 0), clamp(s * 0.07, 0.6, 2.4), { taper: false }); T.R(add(ct, [0, -0.5, 0]), tr(k * 0.3, 0.78), litTown(c, TK.wire, [0, 0, -1], ct, 0), clamp(s * 0.02, 0.5, 1.2)); }
                }
            }
            // the service drops fanning to the houses on its side
            if (o.drops && s > 3) {
                const r = P.rng('drop' + x + z);
                for (let k = 0; k < 3; k++) {
                    const tz = z + (r() - 0.5) * 22, tx = x + o.drops * (5 + r() * 4), ty = G + 5.5 + r() * 1.5, a = [x, G + Hp - 1.6, z], b = [tx, ty, tz];
                    const pts = [];
                    for (let j = 0; j <= 8; j++) { const u = j / 8; pts.push(add(add(a, sc3(sub(b, a), u)), [0, -0.5 * 4 * u * (1 - u), 0])); }
                    g.strokeStyle = css(litTown(c, TK.wire, [0, 1, 0], a, 0), 0.75);
                    g.lineWidth = clamp(s * 0.015, 0.5, 1.4);
                    g.beginPath();
                    pts.forEach((p, j) => { const q = c.pt(p); if (j) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); });
                    g.stroke();
                }
            }
        });
    }

    // ---------------------------------------------------------------- water
    // A water surface at y0 seen by c: the sky it mirrors (Fresnel: more of it the flatter we look),
    // the water's own green-slate under it, painted cell by cell then dragged over in ripples.
    // o: { col (the water's body), y0, mirror(X, Y, d) → paint or null (a bank's reflection), seed, box }
    function waterBed(g, c, pts, o = {}) {
        const y0 = o.y0 ?? 0, body = o.col ?? TK.water, q = 4, bb = P.bbox(pts);
        const x0 = Math.floor(bb.x), y1 = Math.floor(bb.y), w = Math.ceil(bb.w / q) + 1, h = Math.ceil(bb.h / q) + 1;
        if (w < 1 || h < 1) return;
        const cv = document.createElement('canvas');
        cv.width = w;
        cv.height = h;
        const tg = cv.getContext('2d'), im = tg.createImageData(w, h), d = im.data, sd = P.seedOf(o.seed ?? 'water');
        for (let j = 0, i = 0; j < h; j++) for (let k = 0; k < w; k++, i += 4) {
            const X = x0 + (k + 0.5) * q, Y = y1 + (j + 0.5) * q, r = c.ray(X, Y);
            if (r[1] >= -1e-4) { d[i + 3] = 0; continue; }
            const t = (y0 - c.eye[1]) / r[1], p = add(c.eye, sc3(r, t));
            // the ripples tilt the mirror a little: a slow swell and a fine chop
            const wob = 0.6 * P.n2(sd, p[2] / 9, p[0] / 3) + 0.35 * P.n2(sd + 3, p[2] / 2.2, p[0] / 0.7);
            const cosT = -r[1], F = 0.02 + 0.98 * Math.pow(1 - cosT, 5), el = Math.asin(cosT) / DEG + wob * 1.2, az = Math.atan2(r[0], r[2]) / DEG + WORLD.azOff + wob * 1.5;
            let col = mix(mul(body, 0.92 + 0.08 * wob), dawnAt(az, el), clamp(0.25 + F * 1.15 + 0.08 * wob));
            const m = o.mirror ? o.mirror(p, r, t) : null;
            if (m) col = mix(col, m, 0.8);
            col = mix(col, dawnAt(az, 0.6), 0.85 * (1 - Math.exp(-t / (WORLD.haze ?? 900))));
            d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255;
        }
        tg.putImageData(im, 0, 0);
        g.save();
        P.path(g, pts);
        g.clip();
        g.imageSmoothingEnabled = true;
        g.drawImage(cv, x0, y1, w * q, h * q);
        // the ripples: short horizontal strokes of a lighter and a darker tone, finer with distance
        const r = P.rng('rip' + (o.seed ?? '')), n = Math.round((bb.w * bb.h) / (o.rip ?? 90));
        for (let i = 0; i < n; i++) {
            const X = bb.x + r() * bb.w, Y = bb.y + r() * bb.h, ry = c.ray(X, Y);
            if (ry[1] >= -1e-4) continue;
            const t = (y0 - c.eye[1]) / ry[1], s = c.F / t, len = clamp(s * (0.6 + r() * 2.4), 2, 90), up = r() < 0.5;
            const p = add(c.eye, sc3(ry, t)), az = Math.atan2(ry[0], ry[2]) / DEG + WORLD.azOff, el = Math.asin(-ry[1]) / DEG;
            // the light side of a ripple mirrors the sky higher up, the dark side the water's body (or the bank)
            const m = o.mirror ? o.mirror(p, ry, t) : null;
            const col = up ? mix(dawnAt(az, el + 8 + r() * 14), pc('#f3e3c6'), 0.15) : m ? mul(m, 0.85) : mul(body, 0.72);
            P.rule(g, [X - len / 2, Y], [X + len / 2, Y + (r() - 0.5) * 0.6], col, clamp(s * 0.06, 0.7, 3.5), { alpha: up ? 0.6 : 0.5, dry: 0.25, seed: i });
        }
        g.restore();
    }

    // ---------------------------------------------------------------- the far land
    // Fields beyond the town (rice in summer, a few vegetable plots, plastic tunnels), farmhouses in
    // their windbreaks, a line of pylons; the bay beyond the shore; the hills along the horizon.
    function fields(T, x0, x1, z0, z1) {
        const { c, g } = T, r = P.rng('fields'), G = 0.6;
        const rows = [];
        for (let x = x0; x < x1;) { const d = 30 + r() * 50; rows.push([x, x + d]); x += d + 3; }
        // back to front
        for (const [xa, xb] of rows.reverse()) {
            for (let z = z0 - (r() * 40); z < Math.min(z1, TP.SHORE - 20);) {
                const d = 40 + r() * 70, k = r(), zb = Math.min(z + d, TP.SHORE - 20), q = [[xa, G, z], [xa, G, zb], [xb, G, zb], [xb, G, z]];
                const col = k < 0.62 ? mix(TK.field, pc('#6e8f55'), r()) : k < 0.78 ? TK.fieldWet : k < 0.9 ? pc('#9c9a63') : TK.earth;
                const fc = litTown(c, col, [0, 1, 0], q[0], 0.3);
                T.F(q, fc);
                const s = c.scaleAt(q[0]);
                if (s > 1.5) T.R([xa, G, z], [xa, G, zb], tone(fc, 0.07), clamp(s * 0.6, 0.6, 2), { alpha: 0.6 });   // the bund between paddies
                if (k > 0.94 && s > 0.8) {   // plastic tunnels
                    for (let i = 0; i < 4; i++) { const zz = z + 6 + i * 9; T.F([[xa + 4, G, zz], [xa + 4, G, zz + 5], [xa + 4, G + 2.2, zz + 4], [xa + 4, G + 2.2, zz + 1]], litTown(c, TK.plastic, [-1, 0, 0], q[0], 0)); T.F([[xa + 4, G + 2.2, zz + 1], [xa + 4, G + 2.2, zz + 4], [xb - 6, G + 2.2, zz + 4], [xb - 6, G + 2.2, zz + 1]], litTown(c, TK.plastic, [0, 1, 0], q[0], 1)); }
                }
                if (k > 0.86 && k < 0.9) {   // a farmhouse in its trees
                    const hx = (xa + xb) / 2, hz = z + d / 2, s2 = c.scaleAt([hx, 4, hz]);
                    for (let i = 0; i < 9; i++) { const p = c.pt([hx + (r() - 0.2) * 14, 3 + r() * 6, hz - 12 + r() * 24]); P.dab(g, p[0], p[1], s2 * (4 + r() * 4), s2 * (3 + r() * 3), 0, litTown(c, i % 3 ? TK.leafDark : TK.leaf, [-1, 0.5, 0], [hx, 5, hz], 0)); }
                    T.F([[hx - 5, G, hz - 6], [hx - 5, G, hz + 6], [hx - 5, 5, hz + 6], [hx - 5, 5, hz - 6]], litTown(c, TW[0], [-1, 0, 0], [hx, 3, hz], 0));
                    T.F([[hx - 6, 5, hz - 7], [hx - 6, 5, hz + 7], [hx, 8.5, hz + 7], [hx, 8.5, hz - 7]], litTown(c, TR[0], [-0.5, 0.8, 0], [hx, 6, hz], 0));
                }
                z = zb + 2;
            }
        }
        // a line of pylons across the plain, its wires catching the sun
        const PY = [[x0 + 120, -420], [x0 + 300, -150], [x0 + 480, 120]];
        for (let i = 0; i < PY.length; i++) {
            const [px, pz] = PY[i], base = [px, G, pz], top = [px, G + 48, pz], s = c.scaleAt(top), col = litTown(c, pc('#8c8f96'), [-1, 0, 0], top, 0);
            if (!T.on(top, 300)) continue;
            T.R([px, G, pz - 4], [px, G + 40, pz - 1], col, clamp(s * 0.6, 0.8, 3), { taper: false });
            T.R([px, G, pz + 4], [px, G + 40, pz + 1], col, clamp(s * 0.6, 0.8, 3), { taper: false });
            T.R([px, G + 40, pz - 1], top, col, clamp(s * 0.5, 0.7, 2), { taper: false });
            for (const [y, hl] of [[32, 7], [38, 6], [44, 5]]) T.R([px, G + y, pz - hl], [px, G + y, pz + hl], col, clamp(s * 0.35, 0.6, 2), { taper: false });
            if (i < PY.length - 1) { const [qx, qz] = PY[i + 1]; for (const [y, hl] of [[32, 7], [38, 6], [44, 5]]) for (const sg of [-1, 1]) { const a = [px, G + y - 1, pz + sg * hl], b = [qx, G + y - 1, qz + sg * hl], pts = []; for (let k = 0; k <= 10; k++) { const u = k / 10; pts.push(c.pt(add(add(a, sc3(sub(b, a), u)), [0, -6 * 4 * u * (1 - u), 0]))); } g.strokeStyle = css(litTown(c, pc('#c9a77e'), [0, 1, 0], a, 1), 0.6); g.lineWidth = 0.7; g.beginPath(); pts.forEach((p, k) => (k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); } }
        }
    }
    // the hills: two ranges round the horizon (the far one blue with air, the near one green-slate
    // with its sunward faces catching the gold), woods in its folds, a mast with its red light
    const HILLR = [
        { d: 6200, h: 520, span: 900, s: 31, air: 0.72 },
        { d: 3400, h: 260, span: 520, s: 17, air: 0.48 },
    ];
    function hillY(L, z) { return L.h * (0.35 + 0.45 * (0.5 + 0.5 * P.n1(L.s, z / L.span)) + 0.2 * (0.5 + 0.5 * P.n1(L.s + 2, z / (L.span * 0.31)))) * (0.4 + 0.6 * smooth(TP.SHORE + 2500, TP.SHORE - 400, z)); }
    function hills(T, z0, z1) {
        const { c, g } = T;
        HILLR.forEach((L, li) => {
            const pts = [], step = 40;
            for (let z = z0; z <= z1; z += step) pts.push(c.pt([c.eye[0] + L.d, hillY(L, z), z]));
            pts.push(c.pt([c.eye[0] + L.d, -40, z1]), c.pt([c.eye[0] + L.d, -40, z0]));
            const pp = boxed(pts, T.bx[0], T.bx[1], T.bx[2], T.bx[3]);
            if (pp.length < 3) return;
            const az = 90 + WORLD.azOff, sky = dawnAt(az, 0.8), base = mix(li ? pc('#5c6e6c') : pc('#6f7d93'), sky, L.air);
            const lo = mix(base, dawnAt(az, 0.2), 0.35);
            P.grade(g, pp, [0, c.cy - 90], [0, c.cy + 4], [tone(base, -0.02), base, lo], { seed: 'hill' + li, wob: 0.3, dir: 0.15, streak: 0.6 });
            // the sunward faces: where the ridge line falls towards the sun (screen right), a gold rim
            g.save();
            P.path(g, pp);
            g.clip();
            const r = P.rng('hillw' + li);
            for (let i = 1; i < pts.length - 3; i++) {
                const a = pts[i], b = pts[i + 1];
                if (b[1] > a[1] + 0.3) P.rule(g, [a[0], a[1] + 1.2], [b[0], b[1] + 1.2], mix(base, GOLD, li ? 0.45 : 0.3), li ? 2.2 : 1.6, { alpha: 0.7, seed: i });
                if (li && r() < 0.6) { const x = (a[0] + b[0]) / 2 + (r() - 0.5) * 6, y = Math.max(a[1], b[1]) + 4 + r() * 30; for (let k = 0; k < 5; k++) P.dab(g, x + (k - 2) * 3.2 + (r() - 0.5) * 2, y + (r() - 0.5) * 2, 3 + r() * 2.5, 3.5 + r() * 3, 0, tone(base, -0.035 - r() * 0.03, 0.04), { alpha: 0.55 }); }   // woods in the folds: clumps of crowns
            }
            g.restore();
            if (li === 1) {   // the mast on the highest summit near the frame's middle, its red light
                let best = null;
                for (let z = c.eye[2] - 900; z <= c.eye[2] + 300; z += 10) { const y = hillY(L, z); if (!best || y > best[1]) best = [z, y]; }
                const b0 = c.pt([c.eye[0] + L.d, best[1] - 4, best[0]]), b1 = c.pt([c.eye[0] + L.d, best[1] + 60, best[0]]);
                P.rule(g, b0, b1, mix(base, pc('#6b6e78'), 0.5), 1.2, { taper: false });
                for (let k = 1; k < 4; k++) P.rule(g, [b0[0] - 2, lerp(b0[1], b1[1], k / 4)], [b0[0] + 2, lerp(b0[1], b1[1], k / 4)], mix(base, pc('#6b6e78'), 0.5), 0.7);
                MAST.at = b1;
            }
        });
    }
    const MAST = { at: null };
    // the bay beyond the shore at z = SHORE: the sea, a line of foam, the sea wall
    function bay(T, xa, xb) {
        const { c, g } = T;
        const pts = boxed(c.poly([[xa, 0, TP.SHORE], [xb, 0, TP.SHORE], [xb, 0, 9000], [xa, 0, 9000]]), ...T.bx);
        if (pts.length < 3) return;
        waterBed(g, c, pts, { col: pc('#4f6d8c'), seed: 'bay' });
        T.R([xa, 0.3, TP.SHORE], [xb, 0.3, TP.SHORE], litTown(c, pc('#efe9dc'), [0, 1, 0], [xa, 0, TP.SHORE], 0), 1.4, { alpha: 0.8 });
        T.F([[xa, 0, TP.SHORE - 1], [xb, 0, TP.SHORE - 1], [xb, 2.4, TP.SHORE - 1], [xa, 2.4, TP.SHORE - 1]], litTown(c, pc('#cbc4b4'), [0, 0, -1], [xa, 0, TP.SHORE], 0));
    }

    // ---------------------------------------------------------------- clouds in a dome
    // A cloud placed by direction (az, el in the world's dome, w and h in degrees): 'bar' a
    // stratocumulus bar (a flat row of rounds, its belly lit gold by the sun under the horizon's
    // rim), 'heap' a small cumulus, 'cirrus' combed streaks high up.
    function domeCloud(g, c, q, azOff, seed) {
        const p = domePt(c, q.az, q.el, azOff), sc = c.F * DEG, w = q.w * sc, h = q.h * sc;
        if (c.depth(add(c.eye, sc3([Math.sin((q.az - azOff) * DEG), Math.sin(q.el * DEG), Math.cos((q.az - azOff) * DEG)], 100))) < 1) return;
        if (p[0] < -w || p[0] > W + w || p[1] < -h * 2 || p[1] > H + h) return;
        const cols = cloudPaints(q.az, q.el, { warm: q.warm ?? 0 }), L = cloudLight(c, azOff), r = P.rng(seed);
        if (q.kind === 'cirrus') {
            const lit = mix(dawnAt(q.az, q.el + 6), pc('#f6d7b4'), 0.55 + 0.4 * (1 - smooth(20, 90, Math.abs(q.az - SUN.az))));
            for (let i = 0; i < 18; i++) {
                const x0 = p[0] + (r() - 0.5) * w, y0 = p[1] + (r() - 0.5) * h, l = w * (0.2 + r() * 0.35), b = (r() - 0.5) * h * 0.6;
                P.stroke(g, [[x0 - l / 2, y0 + b], [x0, y0], [x0 + l / 2, y0 - b * 0.6]], Math.max(1, h * (0.05 + r() * 0.1)), lit, { t0: 0.05, t1: 0.05, alpha: 0.32 + r() * 0.3, seed: seed + i });
            }
            return;
        }
        const puffs = [];
        if (q.kind === 'bar') {
            // a ribbon of rounds of every size along a wavering flat base, thicker in its middle,
            // broken into two or three clumps
            const n = Math.max(10, Math.round((w / Math.max(3, h * 0.45)) * 1.6)), gaps = [r() * 0.6 - 0.3, r() * 0.6 - 0.3];
            for (let i = 0; i < n; i++) {
                const u = (i + 0.5 + (r() - 0.5) * 0.8) / n - 0.5;
                if (gaps.some((gp) => Math.abs(u - gp) < 0.025)) continue;
                const fat = (1 - 0.75 * Math.abs(u * 2) ** 1.6) * (0.75 + 0.5 * (0.5 + 0.5 * Math.sin(u * 19 + r())));
                const rad = h * (0.18 + 0.3 * r()) * fat, base = (r() - 0.5) * h * 0.12 + Math.sin(u * 7) * h * 0.1;
                puffs.push({ x: u * w, y: base - rad * 0.55, rx: rad * (1.4 + 0.9 * r()), ry: rad, rz: rad * 0.8, z: h * 0.1 * r(), hs: h * 2.5 });
                if (r() < 0.7) puffs.push({ x: u * w + (r() - 0.5) * rad * 1.4, y: base - rad * (1.0 + 0.4 * r()), rx: rad * (0.6 + 0.3 * r()), ry: rad * (0.5 + 0.2 * r()), rz: rad * 0.6, z: h * 0.2, hs: h * 2.5 });
            }
        } else puffs.push(...pile(w, h, seed, { floor: 0.3, wide: 0.36 }));
        const box = { x: -w * 0.65, y: -h * 1.35, w: w * 1.3, h: h * 1.6 };
        g.save();
        g.translate(p[0], p[1]);
        // the light comes from under the horizon near the sun: a bar is lit on its belly
        const Lb = q.kind === 'bar' ? norm([L[0], 0.55, 0.35]) : L;
        volume(g, puffs, box, { k: clamp(260 / Math.max(w, h), 1, 3), L: Lb, c: cols, seed, h: Math.max(h, 8), rim: q.kind === 'bar' ? 0.5 : 0.25, shd: 0.2 });
        g.restore();
    }
    // the clouds of the morning (their places in the town's dome)
    const MORNING_CLOUDS = [
        { kind: 'bar', az: 126, el: 2.6, w: 30, h: 1.6, warm: 0.7 }, { kind: 'bar', az: 104, el: 4.6, w: 20, h: 1.3, warm: 0.45 },
        { kind: 'bar', az: 146, el: 7.0, w: 24, h: 1.8, warm: 0.8 }, { kind: 'bar', az: 84, el: 2.4, w: 14, h: 1.0, warm: 0.2 },
        { kind: 'heap', az: 66, el: 8.5, w: 11, h: 4.6 }, { kind: 'heap', az: 88, el: 13, w: 7, h: 3.0 }, { kind: 'heap', az: 50, el: 5.0, w: 8, h: 3.2 },
        { kind: 'cirrus', az: 100, el: 24, w: 34, h: 6 }, { kind: 'cirrus', az: 70, el: 32, w: 26, h: 5 }, { kind: 'cirrus', az: 135, el: 17, w: 30, h: 4 },
        { kind: 'heap', az: 34, el: 6.5, w: 9, h: 3.6 }, { kind: 'bar', az: 18, el: 3.5, w: 20, h: 1.3 }, { kind: 'heap', az: 176, el: 10, w: 9, h: 3.4, warm: 0.7 },
        { kind: 'cirrus', az: 200, el: 20, w: 34, h: 6 }, { kind: 'heap', az: 228, el: 8, w: 10, h: 3.8 }, { kind: 'heap', az: 300, el: 7, w: 8, h: 3.0 },
        { kind: 'bar', az: 262, el: 3, w: 24, h: 1.4 }, { kind: 'cirrus', az: 320, el: 26, w: 30, h: 5 }, { kind: 'heap', az: 345, el: 10, w: 6, h: 2.4 },
    ];
    function skyPaint(g, c, azOff, o = {}) {
        domeBed(g, c, { azOff, x0: o.x0, y0: o.y0, x1: o.x1, y1: o.y1, seed: o.seed });
        // the sun's aureole when it is near the frame
        const sp = domePt(c, SUN.az, SUN.el, azOff);
        if (sp[0] > -600 && sp[0] < W + 600 && c.depth(add(c.eye, sc3(sunVec(azOff), 100))) > 0) {
            P.glow(g, sp[0], sp[1], 420, 260, pc('#ffd9a0'), 0.35, 'screen');
            P.glow(g, sp[0], sp[1], 120, 90, pc('#fff3d8'), 0.6, 'screen');
        }
        (o.clouds ?? MORNING_CLOUDS).forEach((q, i) => domeCloud(g, c, q, azOff, 'air/cl/' + (o.seed ?? '') + i));
    }

    // ---------------------------------------------------------------- the right bank's town
    function viaduct(T, xa, xb) {
        const { c, g } = T, z0 = TP.RAILZ - 4.5, y0 = 6.2, y1 = 8.2;
        if (xb <= xa) return;
        const fc = [[xa, y0, z0], [xb, y0, z0], [xb, y1, z0], [xa, y1, z0]], n = [0, 0, -1];
        // the piers under the deck, then the deck's sunlit face, its cornice, the parapet, the masts
        for (let x = Math.ceil(xa / 20) * 20; x <= xb; x += 20) {
            const q = [[x - 1, 0.8, z0 + 1.5], [x + 1, 0.8, z0 + 1.5], [x + 1, y0, z0 + 1.5], [x - 1, y0, z0 + 1.5]];
            T.F(q, litTown(c, TK.concrete, n, q[0], sunlit(add(q[2], [0, -0.6, -0.2]), WORLD.sv) * 0.5));
        }
        const lit = 1, deck = litTown(c, TK.concrete, n, fc[0], lit);
        T.Q(fc, deck, { seed: 'via' + xa, flat: true });
        T.R([xa, y0 + 0.05, z0], [xb, y0 + 0.05, z0], tone(deck, -0.2, 0.1), 1.2, { alpha: 0.7 });
        T.R([xa, y1, z0], [xb, y1, z0], tone(deck, 0.12), 1.4, { alpha: 0.9 });
        T.F([[xa, y1, z0], [xb, y1, z0], [xb, y1, z0 + 9], [xa, y1, z0 + 9]], litTown(c, TK.slab, [0, 1, 0], fc[0], 0.5));
        for (let x = Math.ceil(xa / 50) * 50; x <= xb; x += 50) {
            const a = [x, y1, z0 + 0.4], b = [x, y1 + 6.5, z0 + 0.4], col = litTown(c, TK.steel, n, a, 1);
            T.R(a, b, col, clamp(c.scaleAt(a) * 0.15, 0.6, 2), { taper: false });
            T.R(b, [x, y1 + 6.2, z0 + 5], col, clamp(c.scaleAt(a) * 0.08, 0.5, 1.4), { taper: false });
        }
        for (const dy of [5.6, 5.0]) { const pts = []; for (let x = xa; x <= xb; x += 10) pts.push(c.pt([x, y1 + dy - 0.3 * Math.sin(((x % 50) / 50) * Math.PI), z0 + 3.5])); g.strokeStyle = css(litTown(c, TK.wire, [0, 1, 0], fc[0], 0), 0.7); g.lineWidth = 0.8; g.beginPath(); pts.forEach((p, k) => (k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); }
    }
    function townBand(T, d0, d1, zr, o = {}) {
        const { c } = T, ex = c.eye[0], G = TP.GROUND, xa = ex + d0, xb = ex + d1;
        const items = houses().filter((b) => { const d = b.x - ex; return d >= d0 && d < d1 && b.z > zr[0] - 12 && b.z < zr[1] + 12; })
            .map((b) => ({ d: c.depth([b.x, 4, b.z]), draw: () => (b.tree ? treeTop(T, b) : b.flat ? flatBlock(T, b) : gableHouse(T, b)) }));
        // the viaduct in 20 m pieces among them
        if (o.via) for (let x = Math.max(30, Math.floor(xa / 20) * 20); x < xb; x += 20) { const x0 = Math.max(x, xa, 30), x1 = Math.min(x + 20, xb); if (x1 > x0) items.push({ d: c.depth([x0, 6, TP.RAILZ - 4.5]), draw: () => viaduct(T, x0, x1) }); }
        if (o.poles) for (const L of o.poles) items.push({ d: c.depth([L.x, 6, c.eye[2]]) + 0.5, draw: () => poleLine(T, L.x, L.zs, { drops: L.drops }) });
        items.sort((a, b) => b.d - a.d);
        // the land under them: lanes and gardens in the shade
        const ground = [[xa, G, zr[0]], [xa, G, zr[1]], [xb, G, zr[1]], [xb, G, zr[0]]];
        T.Q(ground, litTown(c, TK.lane, [0, 1, 0], [xa, G, (zr[0] + zr[1]) / 2], 0), { seed: 'gr' + d0, flat: false, drift: 0.05 });
        for (const it of items) it.draw();
    }

    // ---------------------------------------------------------------- ROOFS: the view
    // 20 m over the town's roofs (their feet 28 m up, the eye at their middles), above the left
    // bank's levee, 4 m to their side, looking across the river (+x) at the right bank's roofs;
    // they run down the river (+z, screen-left), the camera with them. The river glints along the
    // bottom of the frame, the far levee over it, the roofs to the horizon, the hills. Bars
    // 149–151, and the slip's insert (153–154) behind his hip, smeared (o.blur).
    VIEWS.roofs = {
        name: 'roofs', bars: [149, 151], world: 'town', eye: [-28, 28.9, 36], yaw: 90, pitch: 0, f: 1000, cy: 320, run: [0, 0, 1], azOff: 0,
        marks: { run: [-24, 37, 28] }, sMid: 20.5, sMar: 21,
    };
    // the bands: [name, near d, far d, dref] (d: depth from the eye, across the river)
    const ROOF_BANDS = [
        ['E', 330, 2600, 800], ['D', 170, 330, 235], ['C2', 110, 170, 136], ['C1b', 80, 110, 94], ['C1a', 57.5, 80, 68],
        ['B2', 47.6, 57.5, 53], ['B1', 30, 48, 43],
    ];
    function roofsBand(g, bx, c, name, d0, d1) {
        const T = tools(g, c, bx), zr = zSpan(c, d1, (bx[2] - bx[0] - W) / 2);
        WORLD.sv = SV_TOWN; WORLD.azOff = 0; WORLD.grid = () => grid(); WORLD.haze = 520; WORLD.mist = 0.42;
        const ex = c.eye[0];
        if (name === 'E') {
            bay(T, ex + d0, ex + d1);
            fields(T, Math.max(ex + d0, 380), ex + d1, zr[0], zr[1]);
            townBand(T, d0, Math.min(d1, 420 - ex), zr, { via: true });
            return;
        }
        if (name === 'D' || name === 'C2' || name === 'C1b') { townBand(T, d0, d1, zr, { via: true }); return; }
        if (name === 'C1a') {
            // the right bank's road at the levee's foot, its poles, then the first rows
            const rd = [[29.5, TP.GROUND, zr[0]], [29.5, TP.GROUND, zr[1]], [43.5, TP.GROUND, zr[1]], [43.5, TP.GROUND, zr[0]]];
            T.Q(rd, litTown(c, TK.asphalt, [0, 1, 0], rd[0], 0), { seed: 'rroad', flat: true });
            const zs = [];
            for (let z = 8 - 27 * 6; z <= 146 + 27 * 4; z += 27) if (z >= zr[0] - 30 && z <= zr[1] + 30) zs.push(z);
            townBand(T, d0, d1, zr, { via: true, poles: [{ x: 40.2, zs, drops: 1 }] });
            return;
        }
        if (name === 'B1') {
            const pts = boxed(c.poly([[-20, 0, zr[0]], [-20, 0, zr[1]], [20.2, 0, zr[1]], [20.2, 0, zr[0]]]), ...bx);
            // the far bank in the water: its revetment, its grass and the roofs over it, upside down
            const mirror = (p, r) => {
                const rr = [r[0], -r[1], r[2]], hit = (X) => p[1] + rr[1] * ((X - p[0]) / Math.max(1e-4, rr[0]));
                if (hit(20) < TP.REV.y) return mul(mix(TK.revet, TK.water, 0.3), 0.82);
                if (hit(TP.CREST.x0) < TP.CREST.y) return mul(mix(TK.grass, TK.water, 0.25), 0.72);
                if (hit(TP.CREST.x1 + 50) < TP.CREST.y + 2.5) return mul(mix(TR[0], TK.water, 0.3), 0.75);   // the roofs over the crest
                return null;
            };
            waterBed(g, c, pts, { col: TK.water, mirror, seed: 'river' });
            return;
        }
        if (name === 'B2') levee(T, 1, zr[0], zr[1]);
    }
    function roofsBack(g, env, t, o) {
        const v = VIEWS.roofs, s = clamp(runOf('roofs', t, o), v.sMid - v.sMar, v.sMid + v.sMar), cm = cam('roofs', v.sMid);
        const blur = o.blur ? o.blur * 0.15 * SPEED * v.f : 0;
        // the sky, the hills (fixed: they are too far to move)
        const sky = Motion.sprite('air/roofs/sky', { x: -20, y: -20, w: W + 40, h: v.cy + 90 }, env.k, (gg) => {
            skyPaint(gg, cm, 0, { x0: -20, y0: -20, x1: W + 20, y1: v.cy + 70, seed: 'roofs' });
            hills(tools(gg, cm, [-60, -60, W + 60, v.cy + 120]), cm.eye[2] - 9000, cm.eye[2] + 9000);
            P.gouache(gg, 1);
        });
        sky.draw(g);
        if (MAST.at && Math.floor(t * 1.2) % 2 === 0) P.glow(g, MAST.at[0], MAST.at[1] - 1, 4, 4, pc('#ff5a3c'), 0.9, 'screen');
        const live = () => roofsLive(g, env, t, s, cm);
        for (const [name, d0, d1, dref] of ROOF_BANDS) {
            const y0 = name === 'E' ? v.cy - 50 : v.cy - 30;
            const sp = strip(env, 'roofs/' + name, cm, dref, v.sMar, y0, H + 20, (gg, bx) => roofsBand(gg, bx, cm, name, d0, d1));
            slideDraw(g, sp, (v.f * (s - v.sMid)) / dref, { blur: blur / dref });
            if (name === 'B1') live();   // (the glints, the boat, the crows: over the water)
        }
        if (o.between) o.between(g);
    }
    // the life of the roofs: the river's glints towards the sun, a boat going up it, crows, gulls
    function roofsLive(g, env, t, s, cm) {
        const c = cam('roofs', s), tw = twos(t);
        // the glitter: little stars on the water where its ripples turn the sun to us (the right of the frame)
        for (let i = 0; i < 90; i++) {
            const k = P.h1(17, i), z = c.eye[2] - 6 - P.h1(23, i) * 60, x = 10.5 + P.h1(29, i) * 9.2, ph = Math.floor(tw * 12 + i * 7.3) % 5;
            if (ph > 1) continue;
            const p = c.pt([x, 0, z]), sc = c.scaleAt([x, 0, z]), a = (0.5 + 0.5 * k) * (ph === 0 ? 1 : 0.5);
            if (p[0] < W * 0.45 || p[0] > W + 20) continue;
            const L = sc * (0.25 + 0.6 * k) * (0.4 + 0.6 * smooth(W * 0.45, W, p[0]));
            P.glow(g, p[0], p[1], L * 1.6, L * 0.45, pc('#ffe6b8'), 0.55 * a, 'screen');
            P.rule(g, [p[0] - L, p[1]], [p[0] + L, p[1]], pc('#fff6e2'), Math.max(0.8, sc * 0.05), { alpha: 0.85 * a, taper: true, dry: 0 });
            if (k > 0.75) P.rule(g, [p[0], p[1] - L * 0.45], [p[0], p[1] + L * 0.45], pc('#fff6e2'), Math.max(0.6, sc * 0.03), { alpha: 0.6 * a, dry: 0 });
        }
        // a small boat going upstream, its wake spreading behind it
        const bz = 120 - 1.6 * (t - B(149)), bx = 6.5, bp = [bx, 0, bz], bs = c.scaleAt(bp);
        if (bs > 1) {
            for (let k = 1; k < 9; k++) {
                const zz = bz + k * 2.2, spread = 0.5 + k * 0.55, a = 0.5 * (1 - k / 9);
                for (const sg of [-1, 1]) { const q0 = c.pt([bx + sg * (spread - 0.4), 0.02, zz - 1]), q1 = c.pt([bx + sg * spread, 0.02, zz + 1]); P.rule(g, q0, q1, pc('#e9eef0'), Math.max(0.6, bs * 0.08), { alpha: a, seed: k * 3 + sg }); }
            }
            const L = (col, k) => litTown(c, col, [-1, 0, 0], bp, k);
            const hull = [[bx - 0.9, 0.1, bz - 2.6], [bx - 0.9, 0.1, bz + 2.2], [bx - 0.9, 0.75, bz + 2.4], [bx - 0.9, 0.85, bz - 3.0]];
            T0(g, c).F(hull, L(pc('#e6e1d6'), 0));
            T0(g, c).R([bx - 0.92, 0.5, bz - 2.8], [bx - 0.92, 0.5, bz + 2.3], L(pc('#3f6f8f'), 0), Math.max(0.8, bs * 0.12), { taper: false });
            T0(g, c).F([[bx - 0.6, 0.85, bz + 0.6], [bx - 0.6, 0.85, bz + 1.9], [bx - 0.6, 2.0, bz + 1.8], [bx - 0.6, 2.0, bz + 0.7]], L(pc('#d7d2c4'), 0));
            T0(g, c).F([[bx - 0.6, 2.0, bz + 0.5], [bx - 0.6, 2.0, bz + 2.0], [bx + 0.6, 2.0, bz + 2.0], [bx + 0.6, 2.0, bz + 0.5]], L(pc('#e8c48a'), 1));
            const fig = c.pt([bx, 0.9, bz - 0.5]);
            P.dab(g, fig[0], fig[1] - bs * 0.55, bs * 0.4, bs * 1.0, 0, L(pc('#40506a'), 0));
            P.dab(g, fig[0], fig[1] - bs * 1.25, bs * 0.32, bs * 0.32, 0, L(pc('#e2c9b0'), 0));
            P.dab(g, fig[0], fig[1] - bs * 1.38, bs * 0.38, bs * 0.16, 0, L(pc('#f0ede4'), 0));   // a towel round his head
        }
        // a grey heron at the water's edge under the far bank, turning its head on twos
        {
            const hz = 70, hx = 19.4, hp = [hx, 0.05, hz], hs = c.scaleAt(hp);
            if (hs > 2) {
                const L = (col) => litTown(c, col, [-1, 0.3, 0], hp, 0), q = (dx, dy, dz = 0) => c.pt([hx + dx, dy, hz + dz]);
                const look = Math.floor(tw * 1.5) % 3, body = q(0, 0.62), neck = q(0, 0.95, look === 1 ? -0.08 : 0.06), head = q(0, 1.05, look === 1 ? -0.16 : 0.15);
                for (const dz of [-0.06, 0.06]) P.rule(g, q(0, 0, dz), q(0, 0.5, dz * 0.5), L(pc('#8c7f6e')), Math.max(0.6, hs * 0.03), { taper: false });
                P.dab(g, body[0], body[1], hs * 0.5, hs * 0.26, look === 1 ? 0.25 : -0.25, L(pc('#9aa3ad')));
                P.dab(g, body[0] + (look === 1 ? 1 : -1) * hs * 0.12, body[1] + hs * 0.04, hs * 0.3, hs * 0.14, 0, L(pc('#6e7682')));
                P.rule(g, [body[0] + (look === 1 ? -1 : 1) * hs * 0.12, body[1] - hs * 0.05], neck, L(pc('#e4e2dc')), Math.max(0.8, hs * 0.07));
                P.rule(g, neck, head, L(pc('#e4e2dc')), Math.max(0.8, hs * 0.06));
                P.dab(g, head[0], head[1], hs * 0.1, hs * 0.08, 0, L(pc('#e4e2dc')));
                P.rule(g, head, [head[0] + (look === 1 ? -1 : 1) * hs * 0.2, head[1] + hs * 0.02], L(pc('#d9b35a')), Math.max(0.6, hs * 0.025));
                const rf = q(0, -0.05);
                P.rule(g, [rf[0] - hs * 0.3, rf[1] + hs * 0.02], [rf[0] + hs * 0.3, rf[1] + hs * 0.02], pc('#e9eef0'), Math.max(0.6, hs * 0.03), { alpha: 0.6 });
            }
        }
        // people on the far crest: an old man walking, a girl on a bicycle, at their own paces
        if (typeof Mob !== 'undefined') {
            const fc = (X, Y, Z) => { const q = c.P({ x: X, y: Y + TP.CREST.y, z: Z }); return [q.x, q.y, q.s]; };
            fc.eye = [c.eye[0], c.eye[1] - TP.CREST.y, c.eye[2]];
            fc.fwd = c.fwd;
            const Lf = figLight('roofs', 27.7, TP.CREST.y, 60, t), tt = tw - B(149);
            Mob.draw(g, fc, 'granny', 27.2, 95 - tt * 1.1, Lf, { psi: Math.PI, ph: tt * 0.9, stride: 1.1 });
            Mob.draw(g, fc, 'salaryman', 28.2, 18 + tt * 1.3, Lf, { psi: 0, ph: tt * 1.0, stride: 1.3 });
        }
        // crows crossing far over the right bank, flapping on twos
        for (let i = 0; i < 5; i++) {
            const tt = tw - B(149), x = 140 + i * 9, z = c.eye[2] + 60 - tt * 7 - i * 5 + (i % 2) * 3, y = 22 + (i % 3) * 2 + Math.sin(i * 1.7) * 1.5, p = c.pt([x, y, z]), sc = c.scaleAt([x, y, z]);
            const fl = Math.sin(tt * 12 * 2 + i * 2.1), w2 = sc * 0.6, col = litTown(c, pc('#2c2a33'), [0, 1, 0], [x, y, z], 0);
            P.rule(g, [p[0] - w2, p[1] - fl * w2 * 0.5], [p[0], p[1]], col, Math.max(1, sc * 0.12), { taper: true });
            P.rule(g, [p[0], p[1]], [p[0] + w2, p[1] - fl * w2 * 0.5], col, Math.max(1, sc * 0.12), { taper: true });
            P.dab(g, p[0], p[1], sc * 0.35, sc * 0.18, 0, col);
        }
    }
    const T0 = (g, c) => tools(g, c);

    // ==================================================================================== DISPATCH
    const BACKS = { roofs: roofsBack };
    const FORES = {};
    function back(g, env, view, t, o = {}) {
        const f = BACKS[view];
        if (!f) throw new Error('Air: no view ' + view);
        f(g, env, t, o);
    }
    function fore(g, env, view, t, o = {}) {
        const f = FORES[view];
        if (f) f(g, env, t, o);
    }
    /** Where the runners' feet are on screen in a view at t: { x, y, s (logical units a metre) }. */
    function mark(view, t, o = {}) {
        const v = VIEWS[view], m = v.marks.run, c = cam(view), q = c.P({ x: m[0], y: m[2] ?? 0, z: m[1] });
        return { x: q.x, y: q.y, s: q.s };
    }
    return { _: { sunlit, houses, WORLD, heightAt, litTown, TW, TR },  VIEWS, SUN, SPEED, cam, at, back, fore, light: figLight, sunDir, mark, dawnAt, fall: (t) => (typeof FALL !== 'undefined' ? FALL(t) : null), kick: (x, t) => (typeof KICK !== 'undefined' ? KICK(x, t) : () => {}) };
})();
