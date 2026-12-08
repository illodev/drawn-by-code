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
//   coast      159–161  1.8 km up over the bay, side-on: the coast running off to the left, the
//                       river's mouth and the town small at the shore, the islands, the paddies
//   curve      161–163  the curve of the world from 600 km up: the limb a great arc, the day side
//                       on the right, the night side with its lights on the left, a slow push-in
//   morning    163–165, 181–185  the morning sky from the town by the store, looking up and away
//                       from the sun; for the outro's last shot it starts low on the roofs and
//                       their wires (o.rise) and tilts up to one small round cloud going away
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
//   Air.back(g, env, view, t, o)  everything behind them. o, for every view: z (metres run: the
//                              lead's runAt(t).d; by default SPEED · (t − the view's first bar)),
//                              between(g) (the figures, drawn where they stand among the layers).
//                              Per view: blur (roofs: 0…1, the slip's smear along the run, for the
//                              insert in bar 153), pass (wires: the time they pass over the street,
//                              when the sparrows burst; default bar 152), push (curve: 0…1, the
//                              push-in; default bars 161→163), rise (morning: 0 the roofs and wires at
//                              the frame's foot … 1 the open sky; without it, the open sky), soft
//                              (morning: out of focus, behind a close-up), cloud (morning: { away 0…1 }
//                              the round cloud going away, or { x, y, R } on the frame, or false)
//   Air.fore(g, env, view, t, o)  what is in front of them: the near wires and the sparrows that burst
//                              off them ('wires'), the pigeons and the landing's glint ('avenue'),
//                              wisps and lens ghosts ('aurora'), the kicks at their footfalls and
//                              shreds of cloud ('cloudtops'; o.kicks: false to leave the kicks to the
//                              caller); a no-op for the other views. o.z as for back
//   Air.VIEWS.aurora.ins       { f, cy, depth }: pass to SkyEv.inside(g, env, t, k, { ...ins, t0 })
//                              so the curtains are drawn with this view's lens
//   Air.VIEWS.curve.zoom(t, o) the push-in's scale (1 → 1.16) about the runners' middle, to scale
//                              the figures with the painting
//   Air.light(view, x, y, z, t)   (col, k = 0) → colour: a figure's paint in the view's light at that
//                              place; k −1 turned away from the sun … 1 facing it (a warm key from the
//                              sun's side, a cool fill from the sky; 'aurora' adds the curtains' wash)
//   Air.sunDir(view)           the unit vector to the sun in the view's plan (for a figure's shading)
//   Air.fall(t)                the walkman's fall in 'avenue', in screen space: { x, y, s (logical
//                              units a metre: Walkman.fall's s), rot (radians), lead: [dx, dy] (where
//                              the headphones' lead goes, from the walkman, in logical units; once
//                              landed, to where the headphones lie), landed, glint } or null before
//                              bar 153; it lands on the store's mat two frames before bar 155
//   Air.kick(g, x, y, s, age, o)  the wisp a foot tears off the cloud's top where it landed: screen
//                              x, y of the foot, s logical units a metre, age seconds since (0–0.9;
//                              drawn on twos), o.seed
//   Air.mark(view, t, o)       where the runners are on screen: { x, y, s } (their feet's middle)
//   Air.SPEED                  their running speed, metres a second (2.0 m a beat at chorus 3's tempo)
//   Air.SUN                    { az, el }: the morning sun on the dome, degrees
//   Air.dawnAt(az, el)         the dawn sky's colour at that azimuth and elevation (degrees)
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
    const sunDir = (view) => VIEWS[view]?.sun ?? sunVec((VIEWS[view] ?? {}).azOff ?? 0);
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
    const SHADE_T = pc('#3e4c68'), GOLD = pc('#ffbe72'), WARMSH = pc('#5f5560'), COOL = pc('#334063');
    // a face's paint at dawn: the shade is the paint taken down into a cool slate (more of the
    // sky's blue on what faces up), the sun's light a strong warm gold on what faces it; the air
    // takes it with distance into the horizon's own colour (gold towards the sun, peach across)
    function litTown(c, col, n, p, sun) {
        col = P.C(col);
        const ny = n[1], ndl = dot(n, WORLD.sv);
        let v = mix(mul(col, 0.56 + 0.12 * ny), mix(SHADE_T, WARMSH, 0.2), 0.34 - 0.1 * ny);
        if (WORLD.cool) v = mix(v, mix(mul(col, 0.5), COOL, 0.6), WORLD.cool * (1 - 0.4 * Math.max(0, ny)));   // (the road world from high up: the streets still in the night's blue)
        if (sun > 0 && ndl > 0) v = mix(v, mix(mul(col, 1.12 + 0.3 * (WORLD.cool ?? 0)), GOLD, 0.42 + 0.2 * (WORLD.cool ?? 0)), clamp(ndl * 3.2) * sun);
        const d = c.dist(p), az = Math.atan2(p[0] - c.eye[0], p[2] - c.eye[2]) / DEG + WORLD.azOff;
        // the air, and the morning's mist lying low in the streets (it lifts the far rows' feet
        // into the light, so each row of roofs stands dark against the one behind)
        const mist = (WORLD.mist ?? 0) * Math.exp(-Math.max(0, p[1] - 0.8) / 2.6) * smooth(25, 160, d);
        return mix(v, WORLD.hazeCol ?? dawnAt(az, 0.6), clamp(0.88 * (1 - Math.exp(-d / (WORLD.haze ?? 900))) + mist));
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
        const wallC = b.wallC ?? (b.wood ? TK.wood[b.seed % 2] : TW[b.wall]), roofC = b.roofC ?? TR[b.roof];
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
            if (s > 12) for (const E of [rA, rB]) { const p = c.pt(add(E, [0, 0.18, 0])); P.dab(g, p[0], p[1], s * 0.46, s * 0.52, 0, tone(capC, 0.03), { seed: b.seed }); P.dab(g, p[0], p[1] - s * 0.06, s * 0.2, s * 0.18, 0, tone(capC, 0.16), { seed: b.seed + 1 }); }   // (the end tiles: a shield with its boss, not a hole)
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
        const wallC = b.wallC ?? mix(TW[b.wall], TK.concrete, 0.45);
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
            if (opt.fan && s > 12 && n[1] === 0 && Math.abs(n[2]) > 0) { const m = c.pt(sc3(add(q[0], q[2]), 0.5)); P.dab(g, m[0] - s * 0.12, m[1], s * 0.4, s * 0.4, 0, tone(fc, -0.1, 0.05), { seed }); if (s > 20) for (let k = -1; k <= 1; k++) P.rule(g, [m[0] - s * 0.3, m[1] + k * s * 0.1], [m[0] + s * 0.06, m[1] + k * s * 0.1], tone(fc, 0.05), clamp(s * 0.02, 0.5, 1), { taper: false, alpha: 0.8 }); }
            if (opt.door && s > 8 && n[1] === 0) { const a = add(q[0], sc3(sub(q[1], q[0]), 0.3)), b2 = add(q[0], sc3(sub(q[1], q[0]), 0.68)); T.F([a, b2, add(b2, [0, 2, 0]), add(a, [0, 2, 0])], tone(fc, -0.12, 0.1)); }
        }
        if (opt.lid && s > 8) { const m = c.pt([x0 + w * 0.5, y1 + 0.02, z0 + d * 0.5]); P.dab(g, m[0], m[1], s * 0.6, s * 0.3, 0, tone(col, -0.2), { alpha: 0.6, seed }); }
    }
    function treeTop(T, b) {
        const { c, g } = T, s = c.scaleAt([b.x, b.h, b.z]);
        if (s < 0.6) return;
        // the trunk (a low view sees it), the crown's mass in its own shade, then the clumps of leaves
        // over its surface, lit by their own normals (from above this is still a round crown; from the
        // side a crown standing on its trunk, not a scatter of dabs in the air)
        const r = P.rng('tree' + b.seed), R = b.h * 0.42, C = [b.x, b.h - R * 0.75, b.z], n = Math.round(clamp(s * 5, 14, 220)), toEye = norm(sub(c.eye, C));
        T.R([b.x, TP.GROUND, b.z], [b.x, C[1] - R * 0.4, b.z], litTown(c, pc('#5c4c42'), [-1, 0, 0], [b.x, 1, b.z], 0), clamp(s * 0.22, 0.8, 7), { taper: false });
        const cq = c.pt(C);
        P.dab(g, cq[0], cq[1], s * R * 1.8, s * R * 1.5, 0, litTown(c, mix(TK.leaf, TK.leafDark, 0.6), toEye, C, 0), { seed: 'tm' + b.seed });
        for (let i = 0; i < n; i++) {
            const a = r() * 6.283, e = Math.asin(r() * 1.6 - 0.6), dir = [Math.cos(e) * Math.cos(a), Math.sin(e), Math.cos(e) * Math.sin(a)];
            if (dot(dir, toEye) < -0.15) continue;   // (the far side of the crown)
            const p3 = add(C, sc3(dir, R * (0.7 + 0.25 * r()))), q = c.pt(p3);
            const lit = dot(dir, WORLD.sv) > 0 && i % 3 === 0 ? sunlit(p3, WORLD.sv) : 0;
            const col = litTown(c, i % 4 === 0 ? TK.leafDark : TK.leaf, dir, p3, 0);
            P.dab(g, q[0], q[1], s * (0.6 + r() * 0.8), s * (0.45 + r() * 0.5), r() * 3, lit ? mix(col, litTown(c, TK.leafLit, dir, p3, 1), 0.8) : col, { seed: i + b.seed });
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
        // a smear along the run: the same strip laid many times along its own travel, each copy
        // weighted 1/(i + 1) so they average evenly (no comb of separate copies on a thin pole)
        const L = o.blur, n = Math.round(clamp(L / 2, 7, 28));
        for (let i = 0; i < n; i++) { g.globalAlpha = 1 / (i + 1); g.drawImage(sp.canvas, sp.box.x + dx - (L * i) / (n - 1), sp.box.y, sp.box.w, sp.box.h); }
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
        // (the levee's grass as the river offices keep it: mown twice a summer, so short and even,
        // with clover and dandelion in drifts, horsetail, and the taller foxtail and mugwort the
        // mower missed along the foot; a slope in its own shade with the low sun behind it lights
        // only the blade tips along its top edge)
        const at = (u, v) => add(add(quad[0], sc3(sub(quad[1], quad[0]), u)), sc3(sub(quad[3], quad[0]), v));
        const sp = quad.map((p) => c.pt(p));
        let A = 0;
        for (let i = 0; i < 4; i++) A += sp[i][0] * sp[(i + 1) % 4][1] - sp[(i + 1) % 4][0] * sp[i][1];
        A = quad.some((p) => c.depth(p) < c.near + 0.5) ? 0 : Math.abs(A) / 2;
        const deep = litTown(c, TK.grassDark, n, mid, 0), dry = litTown(c, pc('#a59c6c'), n, mid, 0);
        // the mower's passes along the bank: bands with the blades laid one way, then the other
        if (s > 3) for (let i = 1; i < 6; i += 2) T.F([at(0, i / 6), at(1, i / 6), at(1, (i + 1) / 6), at(0, (i + 1) / 6)], tone(base, 0.09, -0.04), 0.65);
        // the clumps: small flat dabs of the neighbouring greens, a few of last year's straw
        const n2 = Math.round(clamp(A / 38, 6, 4000));
        for (let i = 0; i < n2; i++) {
            const u = r(), v = r(), p = c.pt(at(u, v)), k = r();
            const col = k < 0.42 ? tone(base, -0.09, 0.08) : k < 0.74 ? tone(base, 0.07, -0.03) : k < 0.9 ? deep : dry;
            P.dab(g, p[0], p[1], clamp(s * (0.18 + r() * 0.3), 1.2, 14), clamp(s * (0.07 + r() * 0.12), 0.8, 7), (r() - 0.5) * 0.5, col, { alpha: 0.8, seed: i });
        }
        if (s > 5) {
            // blades: short upright flicks, dark at the root
            for (let i = 0, nb = Math.round(A / 70); i < nb; i++) {
                const q = c.pt(at(r(), r())), hgt = (0.1 + r() * 0.16) * s;
                P.rule(g, [q[0], q[1]], [q[0] + (r() - 0.6) * hgt * 0.6, q[1] - hgt], r() < 0.6 ? tone(base, -0.15, 0.08) : tone(base, 0.1, -0.04), clamp(s * 0.05, 0.6, 2), { alpha: 0.75, seed: i + 7 });
            }
            // clover in drifts (white heads over a bluer leaf), dandelions, a few horsetail spikes
            for (let i = 0, nd = Math.max(1, Math.round(A / 9000)); i < nd; i++) {
                const cu = r(), cv = r() * 0.8 + 0.1, R = 0.6 + r() * 1.2, leaf = tone(base, 0.03, 0.02, -6);
                const q0 = c.pt(at(cu, cv));
                P.dab(g, q0[0], q0[1], R * s * 0.9, R * s * 0.3, 0, leaf, { alpha: 0.6, seed: 'cl' + i });
                for (let j = 0, nf = Math.round(R * 14); j < nf; j++) {
                    const q = c.pt(at(clamp(cu + (r() - 0.5) * R * 0.22), clamp(cv + (r() - 0.5) * R * 0.2)));
                    P.dab(g, q[0], q[1], clamp(s * 0.07, 1.2, 4), clamp(s * 0.06, 1, 3.5), 0, litTown(c, pc('#efeadb'), [-0.5, 0.8, 0], mid, 0.3), { alpha: 0.9, seed: j });
                }
            }
            for (let i = 0, nd = Math.round(A / 2600); i < nd; i++) {
                const q = c.pt(at(r(), r()));
                P.dab(g, q[0], q[1], clamp(s * 0.08, 1.3, 4), clamp(s * 0.07, 1.1, 3.5), 0, litTown(c, pc('#f0c53c'), [-0.5, 0.8, 0], mid, 0.5), { alpha: 0.95, seed: 'dn' + i });
            }
            // what the mower missed along the foot: foxtail and mugwort in tufts, their tips paler
            for (let i = 0, nt = Math.round(A / 5000); i < nt; i++) {
                const q = c.pt(at(r(), r() * 0.12)), hgt = (0.45 + r() * 0.4) * s, m = 4 + Math.floor(r() * 4);
                for (let j = 0; j < m; j++) {
                    const a = (j / (m - 1) - 0.5) * 1.1 + (r() - 0.5) * 0.2, tip = [q[0] + Math.sin(a) * hgt, q[1] - Math.cos(a) * hgt];
                    P.stroke(g, [[q[0], q[1]], [q[0] + Math.sin(a) * hgt * 0.45, q[1] - Math.cos(a) * hgt * 0.55], tip], clamp(s * 0.06, 0.8, 2.4), j % 2 ? deep : tone(base, -0.06), { t0: 1, t1: 0.2, seed: 'ft' + i + j });
                    if (j % 2 === 0) P.dab(g, tip[0], tip[1], clamp(s * 0.05, 1, 3), clamp(s * 0.16, 1.5, 7), a, tone(dry, 0.1), { alpha: 0.9, seed: 'fh' + i + j });
                }
            }
        }
        // the tips along the top edge: lit from behind when the sun is beyond the face
        if (s > 4 && dot(n, WORLD.sv) < 0.05 && dot(WORLD.sv, c.fwd) > 0.1) {
            const gold = litTown(c, mix(TK.grassLit, GOLD, 0.35), WORLD.sv, mid, 1);
            for (let i = 0, nr = Math.round(Math.hypot(sp[1][0] - sp[0][0], sp[1][1] - sp[0][1]) / 2.2); i < nr; i++) {
                const q = c.pt(at(r(), 1 - r() * 0.06)), hgt = (0.06 + r() * 0.12) * s;
                P.rule(g, [q[0], q[1] + hgt * 0.3], [q[0] + (r() - 0.5) * hgt * 0.5, q[1] - hgt], gold, clamp(s * 0.05, 0.6, 1.8), { alpha: 0.8, seed: 'rim' + i });
            }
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
                // the revetment (after the river offices' standard: «kenchi» blocks, 35 cm faces set on the
                // diagonal, «tanizumi», so the joints run as a lattice of diamonds; weep pipes in a row a
                // third of the way up, each with the stain it leaves; the water-darkened foot with its
                // line of algae; a cast coping along the top), then the berm's grass, the crest
                const q = [[A('w', za), 0, za], [A('w', zb), 0, zb], [A('rev', zb), TP.REV.y, zb], [A('rev', za), TP.REV.y, za]], n = norm([-3.2, 2.6, 0]), base = litTown(c, TK.revet, n, q[0], 0);
                T.Q(q, base, { seed: 'rv' + sd, flat: false, drift: 0.05 });
                const s = c.scaleAt(q[0]), L = Math.hypot(A('rev', za) - A('w', za), TP.REV.y);
                const at = (z, v) => { const k = v / L; return [lerp(A('w', z), A('rev', z), k), lerp(0, TP.REV.y, k), z]; };
                const joint = mix(tone(base, -0.2, 0.04), TK.ink, 0.12);
                if (s > 3) {
                    if (s > 6) {
                        // the blocks: one in five a shade off (a newer block, a stained one), then the lattice
                        const h = 0.3, rb = P.rng('kb' + sd);
                        for (let p0 = Math.floor(za / h) - 1; p0 <= Math.ceil(zb / h) + 1; p0++) for (let q0 = 0; q0 <= Math.ceil(L / h); q0++) {
                            if ((p0 + q0) % 2 === 0) continue;
                            const k = P.h1(p0 * 7919 + q0 * 104729, 3);
                            if (k > 0.22) continue;
                            const uc = p0 * h, vc = q0 * h;
                            if (uc < za || uc >= zb) continue;
                            const pts = [[uc - h, vc], [uc, vc - h], [uc + h, vc], [uc, vc + h]].map(([u, v]) => at(clamp(u, za, zb), clamp(v, 0, L)));
                            T.F(pts, tone(base, k < 0.11 ? 0.06 : -0.07, rb() * 0.03), 0.85);
                        }
                        const w = clamp(s * 0.05, 0.6, 1.6);
                        for (const sg of [1, -1]) for (let kk = Math.floor((za - L) / (2 * h)) - 1; kk <= Math.ceil((zb + L) / (2 * h)) + 1; kk++) {
                            // the line u + sg·v = 2h·kk, cut to the face's u ∈ [za, zb], v ∈ [0, L]
                            const c0 = 2 * h * kk;
                            let v0 = 0, v1 = L;
                            const uOf = (v) => c0 - sg * v;
                            const lo = sg > 0 ? (c0 - zb) : (za - c0), hi = sg > 0 ? (c0 - za) : (zb - c0);
                            v0 = Math.max(v0, lo); v1 = Math.min(v1, hi);
                            if (v1 - v0 < 0.02) continue;
                            T.R(at(uOf(v0), v0), at(uOf(v1), v1), joint, w, { alpha: 0.75, taper: false, dry: 0.15 });
                        }
                    } else {
                        const nr = Math.round(TP.REV.y / 0.55);
                        for (let j = 1; j < nr; j++) T.R(add(q[0], sc3(sub(q[3], q[0]), j / nr)), add(q[1], sc3(sub(q[2], q[1]), j / nr)), joint, clamp(s * 0.05, 0.4, 1.2), { alpha: 0.55 });
                    }
                    // the weep pipes, every 2 m, and the rust-brown stain each leaves down to the water
                    for (let z = Math.ceil(za / 2) * 2 + 1; z < zb; z += 2) {
                        const k = P.h1(z * 37 + 11, 5), hp = at(z, L * 0.4), hq = c.pt(hp);
                        P.rule(g, hq, c.pt(at(z + (k - 0.5) * 0.3, 0.35)), litTown(c, pc('#7d6a55'), n, hp, 0), clamp(s * (0.1 + 0.1 * k), 0.8, 4), { alpha: 0.35 + 0.25 * k, t1: 0.1, dry: 0.4, seed: 'wp' + z });
                        P.dab(g, hq[0], hq[1], clamp(s * 0.12, 1, 4), clamp(s * 0.08, 0.8, 3), 0, litTown(c, pc('#2e2c33'), n, hp, 0), { alpha: 0.9, seed: 'wh' + z });
                        if (s > 10) P.dab(g, hq[0], hq[1] - clamp(s * 0.05, 0.5, 2), clamp(s * 0.14, 1, 5), clamp(s * 0.04, 0.5, 1.5), 0, litTown(c, pc('#d9d6cc'), n, hp, 0), { alpha: 0.8, seed: 'wr' + z });
                    }
                    // weeds rooted in the joints, more of them high up where the silt has settled
                    const rw = P.rng('jw' + sd);
                    if (s > 6) for (let i = 0; i < (zb - za) * 1.3; i++) {
                        const v = L * (0.35 + 0.65 * Math.sqrt(rw())), qq = c.pt(at(lerp(za, zb, rw()), v)), hh = s * (0.12 + rw() * 0.18), m = 3 + Math.floor(rw() * 3);
                        const leaf = litTown(c, rw() < 0.5 ? TK.grass : pc('#8c9a58'), n, q[0], 0);
                        for (let j = 0; j < m; j++) { const a = (j / (m - 1) - 0.5) * 1.4; P.rule(g, qq, [qq[0] + Math.sin(a) * hh, qq[1] - Math.cos(a) * hh], leaf, clamp(s * 0.05, 0.6, 1.8), { seed: 'jl' + i + j }); }
                    }
                    // the foot: wet and dark, the green line of algae, silt and weed along it
                    T.F([at(za, 0), at(zb, 0), at(zb, 0.55), at(za, 0.55)], litTown(c, pc('#5e665c'), n, q[0], 0), 0.6);
                    T.R(at(za, 0.5), at(zb, 0.5), litTown(c, pc('#6f7f52'), n, q[0], 0), clamp(s * 0.12, 1, 4), { alpha: 0.7, dry: 0.5, seed: 'al' + sd });
                    T.R(at(za, 0.15), at(zb, 0.15), litTown(c, pc('#4b5249'), n, q[0], 0), clamp(s * 0.2, 1, 6), { alpha: 0.75, dry: 0.3 });
                    // the coping along the top, cast in 10 m lengths
                    const cop = litTown(c, tone(TK.concrete, 0.04), [-0.3, 1, 0], q[3], 0);
                    T.F([at(za, L - 0.32), at(zb, L - 0.32), at(zb, L), at(za, L)], cop, 1);
                    T.R(at(za, L - 0.32), at(zb, L - 0.32), joint, clamp(s * 0.05, 0.5, 1.4), { alpha: 0.6, taper: false });
                    for (let z = Math.ceil(za / 10) * 10; z < zb; z += 10) T.R(at(z, L - 0.32), at(z, L), joint, clamp(s * 0.05, 0.5, 1.4), { taper: false });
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
        if (side > 0 && c.scaleAt([A('rev', (z0 + z1) / 2), TP.REV.y, (z0 + z1) / 2]) > 6) farBankThings(T, z0, z1);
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
    // the reeds at the far bank's foot (common reed, Phragmites, as it stands in early summer: green
    // stems to two metres, leaves held out at an angle and drooping at the ends, a few of last year's
    // straw stalks still standing among them with their old plumes), in clumps where silt has
    // settled against the blocks; lit from behind, so their edges catch the sun; their reflections
    // in the water broken into dashes
    const REEDS = [[-36, -25, 2.6], [3, 16, 2.8], [36, 45, 2.3], [73, 86, 2.7], [101, 111, 2.4]];
    function reeds(T, z0, z1) {
        const { c, g } = T, wx = TP.RIVER, n = [-1, 0.2, 0];
        for (const [za, zb, H0] of REEDS) {
            if (zb < z0 || za > z1) continue;
            const r = P.rng('reed' + za), p0 = [wx, 0, (za + zb) / 2], s = c.scaleAt(p0);
            if (s < 3) continue;
            const green = litTown(c, pc('#7f9a58'), n, p0, 0), dark = litTown(c, pc('#4f6a42'), n, p0, 0), straw = litTown(c, pc('#b7a57a'), n, p0, 0);
            const rim = litTown(c, mix(TK.grassLit, GOLD, 0.4), WORLD.sv, p0, 1), water = litTown(c, TK.water, [0, 1, 0], p0, 0);
            const stems = [];
            for (let z = za; z < zb; z += 0.05 + r() * 0.07) {
                const env = Math.sin(Math.PI * clamp((z - za) / (zb - za))) ** 0.6, old = r() < 0.12;
                const h = H0 * (0.25 + 0.75 * env) * (0.6 + 0.4 * r()) * (old ? 1.15 : 1), x = wx - 1.2 + r() * 1.4;
                if (h < 0.15) continue;
                stems.push({ z, x, h, old, lean: 0.08 + r() * 0.1, k: r() });
            }
            // the clump's body first, the shade inside it, as a mass of dark dabs up to two thirds of
            // its stems; its reflection a darker mass broken by the ripples
            for (const st of stems) {
                const b = c.pt([st.x, 0, st.z]), top = c.pt([st.x, st.h * 0.62, st.z + st.lean * st.h * 0.4]);
                P.dab(g, (b[0] + top[0]) / 2, (b[1] + top[1]) / 2, s * 0.32, Math.abs(b[1] - top[1]) + s * 0.1, 0, st.k < 0.5 ? tone(dark, -0.05) : dark, { alpha: 0.9, seed: 'rm' + st.z });
                for (let y = 0; y < st.h * 0.5; y += 2.5 / s) {
                    if (P.n1(13, y * 4 + st.z * 2) > 0.3) continue;
                    const q = c.pt([st.x, -y, st.z]), jx = P.n2(9, q[1] / 4, st.z) * s * 0.15;
                    P.rule(g, [q[0] + jx - s * 0.2, q[1]], [q[0] + jx + s * 0.2, q[1]], mix(tone(dark, -0.08), water, 0.3), clamp(s * 0.08, 1, 2.5), { alpha: 0.55, taper: false, dry: 0 });
                }
            }
            // the reflections of the stems (they lie on the water in front of the clump's foot)
            for (const st of stems) {
                const col = mix(st.old ? straw : dark, water, 0.35);
                for (let y = 0.05; y < st.h; y += 3 / s) {
                    const p = c.pt([st.x, -y, st.z + st.lean * y]), jx = P.n2(7, p[1] / 5, st.z) * s * 0.12;
                    if (P.n1(11, p[1] / 3 + st.z * 3) > 0.45) continue;
                    P.rule(g, [p[0] + jx - s * 0.06, p[1]], [p[0] + jx + s * 0.06, p[1]], col, clamp(s * 0.05, 0.8, 2), { alpha: 0.5, taper: false, dry: 0 });
                }
            }
            for (const st of stems) {
                const at = (u) => c.pt([st.x, st.h * u, st.z + st.lean * st.h * u * u]), w = clamp(s * (st.old ? 0.05 : 0.06), 1, 3);
                const col = st.old ? straw : st.k < 0.5 ? green : dark;
                P.stroke(g, [at(0), at(0.5), at(1)], w, col, { t0: 1, t1: 0.3, seed: 'rs' + st.z });
                if (!st.old) for (let j = 0; j < 3; j++) {
                    // a leaf: out from the stem, then over
                    const u = 0.25 + j * 0.2 + st.k * 0.1, b = at(u), side = (j + Math.round(st.k * 3)) % 2 ? 1 : -1, L = s * (0.35 + 0.25 * st.k);
                    P.stroke(g, [b, [b[0] + side * L * 0.55, b[1] - L * 0.35], [b[0] + side * L, b[1] - L * 0.05]], clamp(s * 0.1, 1.2, 4), j % 2 ? green : tone(green, 0.08, -0.03), { t0: 0.5, t1: 0.1, seed: 'rl' + st.z + j });
                } else {
                    const tip = at(1);
                    P.dab(g, tip[0] + s * 0.04, tip[1] + s * 0.08, clamp(s * 0.1, 1.5, 5), clamp(s * 0.22, 2, 9), 0.3, tone(straw, -0.06, 0.04), { alpha: 0.9, seed: 'rp' + st.z });
                }
                if (st.k > 0.45) P.rule(g, at(0.55), at(1), rim, clamp(s * 0.03, 0.7, 1.6), { alpha: 0.85, seed: 'rr' + st.z });
            }
        }
    }
    // the far bank's own things: worn paths down the berm, a sluice's outlet in the blocks, the
    // distance post on the crest's shoulder, the river office's warning board, a parked bicycle
    function farBankThings(T, z0, z1) {
        const { c, g } = T, CY = TP.CREST.y, A = (k, z) => bankAt(1, z)[k], ink = (p) => litTown(c, TK.ink, [-1, 0, 0], p, 0);
        // a path worn diagonally across the berm's grass by people going down to the water
        for (const z of [-20, 47, 101]) {
            if (z < z0 - 6 || z > z1 + 6) continue;
            const N = 10, le = [], ri = [], r = P.rng('path' + z);
            for (let i = 0; i <= N; i++) {
                const u = i / N, x = lerp(A('rev', z), A('c0', z), u), y = lerp(TP.REV.y, CY, u), zz = z + 5 * u + Math.sin(u * 3) * 0.6, w = 0.28 + 0.08 * Math.sin(i * 2.1);
                le.push([x, y + 0.01, zz - w]);
                ri.push([x, y + 0.01, zz + w]);
            }
            const p0 = [A('rev', z), TP.REV.y, z], s = c.scaleAt(p0), earth = litTown(c, TK.earth, norm([-4.3, 3.4, 0]), p0, 0);
            T.Q(le.concat(ri.reverse()), earth, { seed: 'pth' + z, flat: true, wob: 0.5 });
            for (let i = 0; i < 40; i++) {
                const u = r(), x = lerp(A('rev', z), A('c0', z), u), y = lerp(TP.REV.y, CY, u), q = c.pt([x, y, z + 5 * u + Math.sin(u * 3) * 0.6 + (r() - 0.5) * 0.7]);
                P.dab(g, q[0], q[1], clamp(s * 0.08, 1, 4), clamp(s * 0.05, 0.8, 3), 0, r() < 0.5 ? tone(earth, 0.08) : tone(earth, -0.1), { alpha: 0.85, seed: i });
            }
        }
        // the sluice's outlet: a concrete headwall in the blocks, the pipe's mouth behind its steel
        // flap, the rust it bleeds, a trickle
        for (const z of [30]) {
            if (z < z0 - 3 || z > z1 + 3) continue;
            const x0 = A('w', z) - 0.1, x1 = A('w', z) + 1.6, y1 = 2.0, s = c.scaleAt([x0, 1, z]);
            const fr = [[x0, 0, z - 1.6], [x0, 0, z + 1.6], [x0, y1, z + 1.6], [x0, y1, z - 1.6]], top = [[x0, y1, z - 1.6], [x0, y1, z + 1.6], [x1, y1, z + 1.6], [x1, y1, z - 1.6]];
            const sideZ = c.eye[2] < z ? z - 1.6 : z + 1.6, sd = [[x0, 0, sideZ], [x0, y1, sideZ], [x1, y1, sideZ], [A('w', z), 0, sideZ]];
            const conc = TK.concrete;
            T.F(sd, litTown(c, conc, [0, 0, Math.sign(sideZ - z)], sd[0], 0));
            T.Q(fr, litTown(c, conc, [-1, 0, 0], fr[0], 0), { seed: 'slf', flat: false, drift: 0.05 });
            T.F(top, litTown(c, tone(conc, 0.05), [0, 1, 0], top[0], 0));
            T.R([x0, y1, z - 1.6], [x0, y1, z + 1.6], litTown(c, tone(conc, 0.1), [0, 1, 0], top[0], 0), clamp(s * 0.06, 0.6, 2), { taper: false });
            const m = c.pt([x0, 0.72, z]), R = 0.5 * s;
            for (let k = 0; k < 4; k++) P.rule(g, c.pt([x0, 1.2, z - 0.4 + k * 0.27]), c.pt([x0, 0.04, z - 0.35 + k * 0.25]), litTown(c, TK.rust, [-1, 0, 0], fr[0], 0), clamp(s * 0.08, 0.7, 3), { alpha: 0.45, dry: 0.5, seed: 'sr' + k });
            g.fillStyle = css(litTown(c, pc('#26252c'), [-1, 0, 0], fr[0], 0));
            g.beginPath(); g.ellipse(m[0], m[1], R, R, 0, 0, 6.283); g.fill();
            g.fillStyle = css(litTown(c, pc('#5f6d66'), [-1, 0, 0], fr[0], 0));
            g.beginPath(); g.ellipse(m[0], m[1] + R * 0.08, R * 0.92, R * 0.86, 0, 0, 6.283); g.fill();
            P.rule(g, [m[0] - R * 1.05, m[1] - R * 0.95], [m[0] + R * 1.05, m[1] - R * 0.95], litTown(c, TK.steel, [-1, 0, 0], fr[0], 0), clamp(s * 0.07, 0.8, 3), { taper: false });
            P.rule(g, [m[0] - R * 0.6, m[1] + R * 0.3], [m[0] + R * 0.6, m[1] + R * 0.3], litTown(c, tone(pc('#5f6d66'), -0.08), [-1, 0, 0], fr[0], 0), clamp(s * 0.05, 0.6, 2), { alpha: 0.8 });
            P.rule(g, [m[0], m[1] + R * 0.9], c.pt([x0 - 0.05, 0.02, z + 0.05]), litTown(c, pc('#cfdbe2'), [0, 1, 0], fr[0], 0), clamp(s * 0.04, 0.6, 1.6), { alpha: 0.7 });
        }
        // the distance post (white, its plate giving the kilometres from the mouth)
        for (const z of [12]) {
            if (z < z0 || z > z1) continue;
            const x = A('c0', z) + 0.25, s = c.scaleAt([x, CY, z]), wcol = litTown(c, pc('#efebe2'), [-1, 0, 0], [x, CY, z], 0);
            T.R([x, CY, z], [x, CY + 0.95, z], wcol, clamp(s * 0.12, 1, 4), { taper: false, dry: 0 });
            const a = c.pt([x - 0.02, CY + 0.88, z - 0.16]), b = c.pt([x - 0.02, CY + 0.58, z + 0.16]);
            g.fillStyle = css(wcol); g.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
            for (let k = 0; k < 2; k++) P.rule(g, [a[0] + 1, lerp(a[1], b[1], 0.33 + k * 0.33)], [b[0] - 1, lerp(a[1], b[1], 0.33 + k * 0.33)], ink([x, CY, z]), clamp(s * 0.04, 0.6, 1.4), { taper: false });
        }
        // the warning board on the berm's shoulder (white, a blue border, a red head line, text)
        for (const z of [88]) {
            if (z < z0 - 2 || z > z1 + 2) continue;
            const x = A('rev', z) + 0.5, y = TP.REV.y + 0.4, s = c.scaleAt([x, y, z]), post = litTown(c, TK.steel, [-1, 0, 0], [x, y, z], 0);
            for (const dz of [-0.6, 0.6]) T.R([x, y, z + dz], [x, y + 1.7, z + dz], post, clamp(s * 0.06, 0.7, 2.4), { taper: false });
            const corner = (dz, yy) => c.pt([x - 0.05, y + yy, z + dz]), a = corner(0.75, 1.75), b = corner(-0.75, 0.95);
            g.fillStyle = css(litTown(c, pc('#2f5f9e'), [-1, 0, 0], [x, y, z], 0)); g.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
            const ins = clamp(s * 0.05, 0.8, 2);
            g.fillStyle = css(litTown(c, pc('#f1eee6'), [-1, 0, 0], [x, y, z], 0)); g.fillRect(a[0] + ins, a[1] + ins, b[0] - a[0] - 2 * ins, b[1] - a[1] - 2 * ins);
            const hy = lerp(a[1], b[1], 0.25);
            P.rule(g, [a[0] + ins * 2.5, hy], [b[0] - ins * 2.5, hy], litTown(c, TK.red, [-1, 0, 0], [x, y, z], 0), clamp(s * 0.12, 1, 4), { taper: false, dry: 0 });
            for (let k = 0; k < 3; k++) { const yy = lerp(a[1], b[1], 0.5 + k * 0.15); P.rule(g, [a[0] + ins * 2.5, yy], [lerp(a[0], b[0], 0.8 - 0.15 * (k === 2)), yy], ink([x, y, z]), clamp(s * 0.035, 0.6, 1.3), { taper: false, dry: 0.3 }); }
        }
        // a bicycle on its stand at the crest's edge (the fisherman's: a «mamachari», basket in front)
        for (const z of [52]) {
            if (z < z0 - 2 || z > z1 + 2) continue;
            const x = A('c0', z) + 0.7, s = c.scaleAt([x, CY, z]), f = litTown(c, pc('#9bb0c2'), [-1, 0, 0], [x, CY, z], 0), tyre = litTown(c, pc('#2d2b31'), [-1, 0, 0], [x, CY, z], 0), w = clamp(s * 0.045, 0.7, 2);
            const P3 = (dz, y) => c.pt([x, CY + y, z + dz]);
            for (const dz of [-0.55, 0.55]) { const q = P3(dz, 0.33); g.strokeStyle = css(tyre); g.lineWidth = w * 1.4; g.beginPath(); g.ellipse(q[0], q[1], s * 0.32, s * 0.32, 0, 0, 6.283); g.stroke(); }
            const bb = P3(0.05, 0.3), seat = P3(0.25, 0.92), head = P3(-0.4, 0.88), rear = P3(0.55, 0.33), front = P3(-0.55, 0.33);
            for (const [a, b] of [[rear, bb], [rear, seat], [bb, seat], [bb, head], [head, front], [seat, P3(0.3, 1.0)]]) P.rule(g, a, b, f, w, { taper: false, dry: 0 });
            P.rule(g, P3(-0.42, 1.02), P3(-0.3, 1.04), tyre, w * 1.2, { taper: false });
            P.dab(g, P3(0.32, 1.02)[0], P3(0.32, 1.02)[1], s * 0.22, s * 0.07, 0, tyre);
            const ba = P3(-0.75, 1.0), bk = P3(-0.45, 0.72);
            g.fillStyle = css(litTown(c, pc('#c9cbc6'), [-1, 0, 0], [x, CY, z], 0), 0.85); g.fillRect(ba[0], ba[1], bk[0] - ba[0], bk[1] - ba[1]);
            for (let k = 1; k < 4; k++) P.rule(g, [lerp(ba[0], bk[0], k / 4), ba[1]], [lerp(ba[0], bk[0], k / 4), bk[1]], f, 0.7, { taper: false, alpha: 0.6 });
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
        const y0 = o.y0 ?? 0, body = o.col ?? TK.water, q = o.q ?? 4, bb = P.bbox(pts);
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
            // (o.chop: the mirror tilted by the swell and by a chop long along the bank, short across
            // it, so what it shows breaks into the horizontal dashes a painter draws a reflection with)
            const rm = o.chop ? [r[0], r[1] - o.chop * (wob + 0.9 * P.n2(sd + 7, p[2] / 3.2, p[0] / 0.55)), r[2]] : r;
            const m = o.mirror ? o.mirror(p, rm, t) : null;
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
            const K = o.ripK ?? 0, col = up ? mix(dawnAt(az, el + 8 + r() * 14), pc('#f3e3c6'), 0.15 + 0.2 * K) : m ? mul(m, 0.85 - 0.12 * K) : mul(body, 0.72 - 0.1 * K);
            P.rule(g, [X - len / 2, Y], [X + len / 2, Y + (r() - 0.5) * 0.6], col, clamp(s * 0.06, 0.7, 3.5), { alpha: (up ? 0.6 : 0.5) + 0.25 * K, dry: 0.25, seed: i });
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
        domeBed(g, c, { azOff, x0: o.x0, y0: o.y0, x1: o.x1, y1: o.y1, seed: o.seed, at: o.at });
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
        ['B2', 47.6, 57.5, 53], ['B1', 30, 48, 48],   // (B1's water slides with the bank it mirrors, and with the reeds)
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
            waterBed(g, c, pts, { col: TK.water, mirror, seed: 'river', q: 3, chop: 0.03, rip: 55, ripK: 1 });
            reeds(T, zr[0], zr[1]);
            return;
        }
        if (name === 'B2') levee(T, 1, zr[0], zr[1]);
    }
    function roofsBack(g, env, t, o) {
        const v = VIEWS.roofs, s = clamp(runOf('roofs', t, o), v.sMid - v.sMar, v.sMid + v.sMar), cm = cam('roofs', v.sMid);
        const blur = o.blur ? o.blur * 0.8 * SPEED * v.f : 0;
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
        // a spot-billed duck and her four ducklings working upstream along the far bank, paddling
        // on twos, each with its V of wake
        {
            const tt = tw - B(149);
            for (let i = 0; i < 5; i++) {
                const big = i === 0, z = 34 - 0.32 * tt + i * 0.55 + (i ? 0.4 : 0), x = 17.2 + Math.sin(i * 2.3) * 0.25, p = [x, 0, z], s = c.scaleAt(p);
                if (s < 2) continue;
                const q = c.pt(p), bob = (Math.floor(tw * 12) + i) % 2 ? 0 : s * 0.015, L = big ? 0.5 : 0.18, wk = litTown(c, pc('#e6ecee'), [0, 1, 0], p, 0);
                for (const sg of [-1, 1]) P.rule(g, [q[0] + s * L * 0.4, q[1] + s * 0.02], c.pt([x + sg * L * 2.4, 0.01, z + L * 7]), wk, Math.max(1, s * 0.045), { alpha: 0.75, t1: 0.1, seed: 'dw' + i + sg });
                const body = litTown(c, big ? pc('#6d5c49') : pc('#9a8458'), [-1, 0.3, 0], p, 0), face = litTown(c, big ? pc('#d3c3a2') : pc('#e2cd8a'), [-1, 0.3, 0], p, 0);
                P.dab(g, q[0], q[1] - s * L * 0.18 - bob, s * L * 1.05, s * L * 0.42, 0.05, body, { seed: 'db' + i });
                if (big) P.dab(g, q[0] + s * L * 0.18, q[1] - s * L * 0.26 - bob, s * L * 0.5, s * L * 0.16, 0.1, tone(body, -0.12), { seed: 'dwing' });
                const hq = [q[0] - s * L * 0.48, q[1] - s * L * 0.55 - bob];
                P.dab(g, hq[0], hq[1], s * L * 0.38, s * L * 0.32, 0, face, { seed: 'dh' + i });
                if (big) {
                    P.rule(g, [hq[0] - s * L * 0.15, hq[1] - s * L * 0.12], [hq[0] + s * L * 0.18, hq[1] - s * L * 0.12], tone(body, -0.1), Math.max(0.7, s * L * 0.1), { taper: false });
                    P.rule(g, [hq[0] - s * L * 0.2, hq[1] + s * L * 0.02], [hq[0] - s * L * 0.42, hq[1] + s * L * 0.06], litTown(c, pc('#2c2b30'), [-1, 0, 0], p, 0), Math.max(0.8, s * L * 0.1), { taper: false });
                    P.dab(g, hq[0] - s * L * 0.42, hq[1] + s * L * 0.06, Math.max(1, s * L * 0.08), Math.max(0.8, s * L * 0.06), 0, litTown(c, pc('#e8c23c'), [-1, 0, 0], p, 0));
                }
                P.rule(g, [q[0] - s * L * 0.6, q[1] + s * 0.01], [q[0] + s * L * 0.6, q[1] + s * 0.01], mul(body, 0.7), Math.max(0.6, s * 0.03), { alpha: 0.5 });
            }
        }
        // a man fishing from the coping of the far bank by his bicycle: cap, vest, the rod held out
        // over the water, its tip nodding on twos, the line's sag; his cool box and bucket
        {
            const x = 22.45, y = TP.REV.y, z = 52.3, p = [x, y, z], s = c.scaleAt(p);
            if (s > 4) {
                const L = (col, k = 0) => litTown(c, pc(col), [-1, 0.2, 0], p, k), q = (dx, dy, dz) => c.pt([x + dx, y + dy, z + dz]), w = Math.max(0.7, s * 0.05);
                const nod = (Math.floor(tw * 12) % 6) < 3 ? 0 : 0.06;
                // the cool box and bucket beside him
                const cb = q(0, 0, -0.75), cb2 = q(0, 0.32, -0.45);
                g.fillStyle = css(L('#d7dde3')); g.fillRect(cb[0], cb2[1], cb2[0] - cb[0], cb[1] - cb2[1]);
                g.fillStyle = css(L('#3d7bb0')); g.fillRect(cb[0], cb2[1], cb2[0] - cb[0], Math.max(1, s * 0.07));
                const bk = q(0, 0, 0.6);
                P.dab(g, bk[0], bk[1] - s * 0.13, s * 0.24, s * 0.26, 0, L('#c5543e'));
                // the stool, the legs drawn up, the body
                P.rule(g, q(0.05, 0, -0.15), q(0.05, 0.38, 0.15), L('#4a4c55'), w, { taper: false });
                P.rule(g, q(0.05, 0, 0.15), q(0.05, 0.38, -0.15), L('#4a4c55'), w, { taper: false });
                for (const dz of [-0.12, 0.12]) {
                    P.stroke(g, [q(0, 0.42, dz), q(-0.38, 0.5, dz * 1.4), q(-0.42, 0.05, dz * 1.5)], s * 0.14, L('#2f3546'), { t0: 1, t1: 0.8, seed: 'fl' + dz });
                    const ft = q(-0.46, 0.04, dz * 1.5);
                    P.dab(g, ft[0], ft[1], s * 0.16, s * 0.08, 0, L('#2f2e33'));
                }
                const hip = q(0, 0.45, 0), chest = q(-0.06, 0.95, 0);
                P.stroke(g, [hip, chest], s * 0.38, L('#e2ddcf'), { t0: 1, t1: 0.85, seed: 'fv' });   // (a pale work jacket: at this size only a value tells against the grass)
                P.rule(g, q(-0.05, 0.98, 0.14), q(0, 0.5, 0.17), L('#f2e3c0', 1), Math.max(0.8, s * 0.04), { alpha: 0.8 });   // (the sun along his back)
                P.rule(g, q(-0.1, 0.62, -0.12), q(-0.1, 0.62, 0.12), L('#8f8a78'), Math.max(0.6, s * 0.04), { taper: false, alpha: 0.8 });
                const hd = q(-0.08, 1.12, 0);
                P.dab(g, hd[0], hd[1], s * 0.2, s * 0.22, 0, L('#d6b597'));
                P.dab(g, hd[0], hd[1] - s * 0.1, s * 0.36, s * 0.11, 0, L('#3a3f52'));
                P.dab(g, hd[0], hd[1] - s * 0.16, s * 0.24, s * 0.11, 0, L('#3a3f52'));   // (a dark cap)
                // the rod from his hands out over the river, the line hanging from its tip
                const hand = q(-0.3, 0.8, 0.05), tip = [x - 4.2, y + 2.4 + nod, z - 1.0], tq = c.pt(tip);
                P.rule(g, hand, tq, L('#2c2c33'), Math.max(1.3, s * 0.05), { t1: 0.4, dry: 0, seed: 'rod' });
                P.dab(g, hand[0], hand[1], s * 0.1, s * 0.08, 0, L('#d6b597'));
                const fl = c.pt([x - 6.0, 0, z - 1.2]), mid = [lerp(tq[0], fl[0], 0.5), lerp(tq[1], fl[1], 0.5) + s * 0.15];
                g.strokeStyle = css(L('#eeece4'), 0.7); g.lineWidth = 0.9; g.beginPath(); g.moveTo(tq[0], tq[1]); g.quadraticCurveTo(mid[0], mid[1], fl[0], fl[1]); g.stroke();
                P.dab(g, fl[0], fl[1] - 1, Math.max(1.2, s * 0.05), Math.max(1.6, s * 0.08), 0, L('#e24a32'));
                P.rule(g, [fl[0] - s * 0.15, fl[1] + 0.5], [fl[0] + s * 0.15, fl[1] + 0.5], pc('#e6ecee'), 0.7, { alpha: 0.6 });
            }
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


    // ==================================================================================== WIRES
    // Over a street of the left bank that runs from the river inland (along x, at z = WIRE.z),
    // low over the roofs beside it (the eye 10 m up, over a lane between two rows of houses),
    // looking along it inland (+x) and up: the street's poles both sides carry their 6.6 kV lines,
    // the low-voltage racks, the telephone cables, the drops to every house, and the town's lines
    // along z cross it. They run across it (+z, screen-left) 4.5 m over our heads, the camera with
    // them, so the whole web of wires sweeps past; the sparrows on the wires burst off as they pass.
    const WS = { z: WIRE.z, south: WIRE.z - 3.4, north: WIRE.z + 3.4, H: 13.6, step: 26 };
    VIEWS.wires = {
        name: 'wires', bars: [151, 153], world: 'town', eye: [-93.8, 10.2, 49], yaw: 90, pitch: 20, f: 1050, cy: 540, run: [0, 0, 1], azOff: 0,
        marks: { run: [-86.5, 50, 14.6] }, pass: 152, sMid: 8, sMar: 9.5, figHaze: 0.04,
    };
    // the street's poles: [x, z, side]; the town's lines along z that cross it
    const WPOLES = [];
    for (let x = -46; x > -330; x -= WS.step) WPOLES.push([x, WS.south, -1]);
    for (let x = -59; x > -330; x -= WS.step) WPOLES.push([x, WS.north, 1]);
    const ZLINES = [{ x: -78.5, zs: [14, 43, 72, 101, 130] }, { x: -66, zs: [-24, 4, 30, 56, 82] }, { x: -40.2, zs: [8, 35, 62, 89] }, { x: -107, zs: [5, 36, 67, 98] }];
    // the wires of the street, each a list of [a, b, sag, width-k] spans (computed once)
    let WIRES = null;
    function wireSpans() {
        if (WIRES) return WIRES;
        const out = [], G = TP.GROUND, Hp = WS.H;
        for (const side of [-1, 1]) {
            const ps = WPOLES.filter((p) => p[2] === side).map((p) => p[0]).sort((a, b) => b - a), z = side < 0 ? WS.south : WS.north;
            for (let i = 0; i < ps.length - 1; i++) {
                const xa = ps[i], xb = ps[i + 1];
                for (const [dz, dy, sag, k, kind] of [[-0.8, -0.25, 0.5, 1, 'hv'], [0, -0.18, 0.48, 1, 'hv'], [0.8, -0.25, 0.52, 1, 'hv'], [-0.4, -1.7, 0.6, 1.1, 'lv'], [0.4, -1.7, 0.62, 1.1, 'lv'], [0, -2.6, 0.7, 1.3, 'lv'], [0.25 * side, -4.9, 0.9, 2.2, 'tel'], [-0.2 * side, -5.4, 1.0, 1.5, 'tel']])
                    out.push({ a: [xa, G + Hp + dy, z + dz], b: [xb, G + Hp + dy, z + dz], sag, k, kind, side, i });
                // the drops: from the rack to the houses on its side, three or four a span
                const r = P.rng('wdrop' + side + i);
                for (let j = 0, n = 3 + Math.floor(r() * 2); j < n; j++) {
                    const u = (j + 0.3 + r() * 0.4) / n, x = lerp(xa, xb, u), from = r() < 0.5 ? [xa, G + Hp - 1.7, z] : [xb, G + Hp - 1.7, z];
                    out.push({ a: from, b: [x + (r() - 0.5) * 3, G + 5.8 + r() * 1.2, z + side * (4.2 + r() * 1.5)], sag: 0.4, k: 0.9, kind: 'drop', side, i });
                }
            }
        }
        // spans across the street from pole to pole, and to the town's lines that cross it
        for (const [x, z] of WPOLES.filter((p) => p[2] < 0).slice(0, 8)) {
            const n = WPOLES.find((p) => p[2] > 0 && Math.abs(p[0] - (x - 13)) < 1);
            if (n) out.push({ a: [x, G + WS.H - 1.7, z], b: [n[0], G + WS.H - 1.7, n[1]], sag: 0.5, k: 1, kind: 'lv', side: 0 });
        }
        for (const L of ZLINES) for (let i = 0; i < L.zs.length - 1; i++) {
            const za = L.zs[i], zb = L.zs[i + 1];
            for (const [dx, dy, sag, k] of [[-0.75, -0.25, 0.45, 1], [0, -0.18, 0.42, 1], [0.75, -0.25, 0.46, 1], [-0.35, -1.55, 0.55, 1.1], [0.35, -1.55, 0.55, 1.1], [0.15, -4.6, 0.75, 1.9]])
                out.push({ a: [L.x + dx, G + 11.6 + dy, za], b: [L.x + dx, G + 11.6 + dy, zb], sag, k, kind: 'z', side: 0 });
        }
        return (WIRES = out);
    }
    // a wire's points (a catenary's sag as a parabola), cut where it passes the eye's depth
    const wirePt = (w, u) => [lerp(w.a[0], w.b[0], u), lerp(w.a[1], w.b[1], u) - w.sag * 4 * u * (1 - u), lerp(w.a[2], w.b[2], u)];
    function drawWires(g, c, near, far, t) {
        const sv = WORLD.sv;
        g.lineCap = 'round';
        for (const w of wireSpans()) {
            const N = 24, pts = [];
            for (let k = 0; k <= N; k++) pts.push(wirePt(w, k / N));
            let path = [];
            const flush = () => {
                if (path.length > 1) {
                    const mid = path[path.length >> 1], s = c.scaleAt(mid.p);
                    const col = mix(litTown(c, w.kind === 'drop' ? pc('#2f2e36') : TK.wire, [0, 1, 0], mid.p, 0), litTown(c, pc('#c79a6a'), [0, 1, 0], mid.p, 1), 0.28);
                    g.strokeStyle = css(col, 0.95);
                    g.lineWidth = clamp(s * 0.016 * w.k, 0.7, 7 * w.k);
                    g.beginPath();
                    path.forEach((q, i) => (i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)));
                    g.stroke();
                    // the sunlit top of a near wire
                    if (s > 60) { g.strokeStyle = css(litTown(c, pc('#e0b27c'), [0, 1, 0], mid.p, 1), 0.7); g.lineWidth = clamp(s * 0.005 * w.k, 0.5, 2.2); g.beginPath(); path.forEach((q, i) => (i ? g.lineTo(q.x, q.y - s * 0.006) : g.moveTo(q.x, q.y - s * 0.006))); g.stroke(); }
                }
                path = [];
            };
            // (cut exactly where the wire crosses the depth that splits back from fore, or the eye's plane)
            const lo = Math.max(near, c.near * 4), inside = (d) => d >= lo && d < far, push = (p) => { const q = c.pt(p); path.push({ x: q[0], y: q[1], p }); };
            let dPrev = null;
            for (let k = 0; k <= N; k++) {
                const d = c.depth(pts[k]);
                if (dPrev !== null && inside(d) !== inside(dPrev)) {
                    const edge = (dPrev < lo) !== (d < lo) ? lo : far, u = (edge - dPrev) / (d - dPrev), p = add(pts[k - 1], sc3(sub(pts[k], pts[k - 1]), clamp(u)));
                    push(p);
                    if (!inside(d)) flush();
                }
                if (inside(d)) push(pts[k]);
                dPrev = d;
            }
            flush();
        }
    }
    // a pole of the street (or of a line along z) with its arms, insulators, transformer
    function wirePole(T, x, z, along, Hp, i) {
        const { c, g } = T, G = TP.GROUND, top = [x, G + Hp, z], s = c.scaleAt(top), ax = along === 'x' ? [0, 0, 1] : [1, 0, 0];
        if (c.depth(top) < 1.5 || s < 0.5) return;
        const col = litTown(c, TK.pole, [-1, 0, 0], top, 0), w = clamp(s * 0.32, 1, 40), lit = sunlit([x, G + Hp - 0.4, z - 0.25], WORLD.sv);
        T.R([x, G, z], top, col, w, { taper: false, dry: 0, wob: 0.1 });
        if (s > 5) {
            let y0 = G + Hp;
            for (let y = G + Hp - 0.3; y > G; y -= 0.4) { if (!sunlit([x, y, z - 0.2], WORLD.sv)) break; y0 = y; }
            if (y0 < G + Hp - 0.2) T.R([x, y0, z - 0.13], [x, G + Hp, z - 0.13], litTown(c, TK.pole, [0, 0, -1], top, 1), w * 0.4, { taper: false, wob: 0.1 });
            for (let y = G + 2.4; y < G + Hp - 1; y += 0.9) { const sg = Math.round(y / 0.9) % 2 ? 1 : -1; T.R([x, y, z].map((v, k) => v + ax[k] * sg * 0.18), [x, y, z].map((v, k) => v + ax[k] * sg * 0.4), tone(col, -0.15), clamp(s * 0.04, 0.5, 3), { taper: false }); }
            // the bands: its number plate, an advertisement wrapped round it at eye height
            if (s > 12) for (let y = G + 1.8; y < G + 3.1; y += 1.3) { const a = [x - 0.18, y, z - 0.18], b2 = [x - 0.18, y + 0.9, z + 0.18]; T.F([a, [x - 0.18, y, z + 0.18], b2, [x - 0.18, y + 0.9, z - 0.18]], litTown(c, y < 2.5 ? pc('#e9e4d6') : pc('#d9a43a'), [-1, 0, 0], a, 0)); }
        }
        for (const [dy, hl, kind] of [[-0.3, 1.0, 'pin'], [-1.7, 0.6, 'rack'], [-2.6, 0.35, 'rack']]) {
            const a = add(top, add(sc3(ax, -hl), [0, dy, 0])), b = add(top, add(sc3(ax, hl), [0, dy, 0])), ac = litTown(c, TK.steel, [0, 0, -1], a, lit);
            T.R(a, b, ac, clamp(s * 0.1, 0.8, 12), { taper: false, dry: 0 });
            if (s > 2.5) for (const k of kind === 'pin' ? [-0.8, 0, 0.8] : [-0.6, 0.6]) {
                const p = add(top, add(sc3(ax, hl * k), [0, dy + (kind === 'pin' ? 0.13 : -0.04), 0])), q = c.pt(p), ic = litTown(c, TK.insul, [0, -0.3, -1], p, lit), r0 = clamp(s * 0.09, 1, 16);
                P.dab(g, q[0], q[1], r0 * 1.7, r0 * 2.3, 0, ic);
                if (s > 14) { P.dab(g, q[0] - r0 * 0.3, q[1] - r0 * 0.5, r0 * 0.6, r0 * 0.7, 0, tone(ic, 0.12), { alpha: 0.8 }); for (const yy of [-0.35, 0.2]) P.rule(g, [q[0] - r0 * 0.9, q[1] + yy * r0], [q[0] + r0 * 0.9, q[1] + yy * r0], tone(ic, -0.2), Math.max(0.6, r0 * 0.12), { alpha: 0.6 }); }
            }
            if (kind === 'pin' && s > 5) for (const sg of [-1, 1]) T.R(add(top, add(sc3(ax, sg * hl * 0.75), [0, dy, 0])), add(top, [0, dy - 0.75, 0]), ac, clamp(s * 0.04, 0.5, 4), { taper: false });
        }
        if (i % 2 === 0) {   // the transformer and its cutouts
            const tc = add(top, add(sc3(ax, 0.1), [0.45, -3.6, 0])), tw = (dx, dy) => add(tc, [0, dy, 0].map((v, k) => v + ax[k] * dx));
            const body = litTown(c, TK.trans, [-1, 0, 0], tc, sunlit(tw(0, 0.6), WORLD.sv));
            T.Q([tw(-0.32, -0.6), tw(0.32, -0.6), tw(0.32, 0.6), tw(-0.32, 0.6)], body, { flat: true });
            if (s > 4) {
                T.F([tw(-0.32, -0.6), tw(-0.12, -0.6), tw(-0.12, 0.6), tw(-0.32, 0.6)], tone(body, -0.08, 0.1));
                for (const yy of [-0.35, -0.1, 0.15]) T.R(tw(-0.32, yy), tw(0.32, yy), tone(body, -0.12), clamp(s * 0.02, 0.4, 2), { alpha: 0.5 });
                T.R(tw(-0.36, 0.64), tw(0.36, 0.64), tone(body, 0.12), clamp(s * 0.08, 0.6, 6), { taper: false });
                T.R(tw(-0.25, -0.15), tw(-0.25, -0.15).map((v, k) => v - [1, 0, 0][k] * 0.5), litTown(c, TK.steel, [-1, 0, 0], tc, 0), clamp(s * 0.06, 0.5, 4), { taper: false });   // its bracket to the pole
                for (const k of [-0.15, 0.15]) { const q = c.pt(tw(k, 0.82)); P.dab(g, q[0], q[1], s * 0.08, s * 0.15, 0, litTown(c, TK.insul, [-1, 0, 0], tc, 0)); }
                for (const k of [-0.55, 0.55]) { const ct = add(top, add(sc3(ax, k), [0, -1.1, 0])); T.R(ct, add(ct, [0, -0.5, 0]), litTown(c, pc('#d7cfbd'), [-1, 0, 0], ct, lit), clamp(s * 0.07, 0.6, 6), { taper: false }); T.R(add(ct, [0, -0.5, 0]), tw(k * 0.3, 0.82), litTown(c, TK.wire, [-1, 0, 0], ct, 0), clamp(s * 0.02, 0.5, 2)); }
            }
        }
        if (s > 6) {   // the guy wire's yellow guard, a lamp on every third
            if (i % 3 === 0) { const h = add(top, [0, -5.2, 0].map((v, k) => v + ax[k] * 0)), arm = add(h, [-1.4, 0, 0]); T.R(h, arm, col, clamp(s * 0.07, 0.6, 6), { taper: false }); const q = c.pt(arm); P.dab(g, q[0], q[1], s * 0.55, s * 0.22, 0, litTown(c, pc('#dcd8ce'), [0, -1, 0], arm, 0)); }
        }
    }
    // the sparrows: rows on the near wires; when the two of them pass (bar 152 by default), each
    // takes off in turn, nearest first, and flies up and away in a curve, flapping on twos
    function sparrows(view, t, o) {
        const c = cam(view, 0), tPass = o.pass ?? B(VIEWS[view].pass), out = [], r = P.rng('sparrows');
        const runX = VIEWS[view].marks.run[0];
        for (const w of wireSpans()) {
            if (w.kind === 'drop' || w.kind === 'z') continue;
            if (Math.abs(lerp(w.a[0], w.b[0], 0.5) - runX) > 30 || w.side === 0) continue;
            const n = w.kind === 'tel' ? 5 : w.kind === 'lv' ? 4 : 2;
            for (let i = 0; i < n; i++) {
                const u = 0.12 + r() * 0.76, p = wirePt(w, u), d = Math.hypot(p[0] - runX, p[2] - WS.z), seed = out.length;
                out.push({ p, w, dir: r() < 0.5 ? -1 : 1, t0: tPass - 0.1 + d * 0.035 + r() * 0.12, seed, face: r() < 0.5 ? -1 : 1, kind: r() < 0.15 ? 'tree' : 'house' });
            }
        }
        return out;
    }
    let SPARROWS = null;
    function drawSparrows(g, view, t, o, near, far) {
        const s = runOf(view, t, o), c = cam(view, s), list = SPARROWS ?? (SPARROWS = sparrows(view, t, o)), tw = twos(t);
        for (const b of list) {
            const dt = tw - b.t0;
            let p = b.p, fl = 0, perch = dt < 0;
            if (!perch) {
                // up and away from the runners, then levelling off
                const k = Math.min(dt, 2.2), hd = b.dir;
                p = add(b.p, [hd * 4.5 * k + 1.2 * k * k, 5.5 * k - 1.0 * k * k, 2.5 * k * b.face]);
                fl = Math.sin(dt * 12 * Math.PI * 1.0 + b.seed);
            }
            const d = c.depth(p);
            if (d < near || d >= far || d < 0.6) continue;
            const q = c.pt(p), sc = c.scaleAt(p), L = (col, k) => litTown(c, col, [0, 1, 0], p, k);
            const len = sc * 0.15;
            if (len < 0.8) continue;
            if (perch) {
                // a round brown body on the wire, its tail down, its head turned on twos
                const look = (Math.floor(tw * 2 + b.seed) % 3) - 1;
                P.dab(g, q[0], q[1] - len * 0.42, len * 0.62, len * 0.55, 0, L(pc('#7a5a44'), 0));
                P.dab(g, q[0] + b.face * len * 0.08, q[1] - len * 0.28, len * 0.4, len * 0.3, 0, L(pc('#d6c7b0'), 0));   // its pale breast
                P.dab(g, q[0] + b.face * len * 0.22 + look * len * 0.05, q[1] - len * 0.78, len * 0.36, len * 0.34, 0, L(pc('#6a4636'), 0));
                P.dab(g, q[0] + b.face * len * 0.28 + look * len * 0.05, q[1] - len * 0.72, len * 0.14, len * 0.1, 0, L(pc('#efe7dc'), 0));   // its white cheek
                P.rule(g, [q[0] - b.face * len * 0.2, q[1] - len * 0.3], [q[0] - b.face * len * 0.45, q[1] + len * 0.15], L(pc('#5a4030'), 0), Math.max(0.8, len * 0.14));
                if (len > 6) P.dab(g, q[0] + b.face * len * 0.3 + look * len * 0.05, q[1] - len * 0.8, Math.max(0.8, len * 0.06), Math.max(0.8, len * 0.06), 0, pc('#1d1a20'));
                continue;
            }
            // in flight: the body and two wings up or down
            const wing = len * 0.9, up = fl > 0, ang = Math.atan2(-5.5, b.dir * 4.5);
            const body = L(pc('#7a5a44'), 0.3);
            P.dab(g, q[0], q[1], len * 0.7, len * 0.38, ang * 0.3, body);
            for (const sg of [-1, 1]) P.stroke(g, [[q[0], q[1]], [q[0] + sg * wing * 0.5, q[1] + (up ? -wing * 0.55 : wing * 0.25)], [q[0] + sg * wing, q[1] + (up ? -wing * 0.35 : wing * 0.45)]], Math.max(1, len * 0.28), L(pc('#6a4c3a'), 0.4), { t0: 0.8, t1: 0.2 });
        }
    }
    function wiresRow(g, bx, c, x0, x1) {
        const T = tools(g, c, bx), zr = zSpan(c, Math.max(8, x1 - c.eye[0]), (bx[2] - bx[0] - W) / 2);
        WORLD.sv = SV_TOWN; WORLD.azOff = 0; WORLD.grid = () => grid(); WORLD.haze = 520; WORLD.mist = 0.3;
        const d0 = x0 - c.eye[0], d1 = x1 - c.eye[0];
        // the street's tarmac where it shows between the rows
        const st = [[x0, TP.GROUND, WS.south - 0.2], [x0, TP.GROUND, WS.north + 0.2], [x1, TP.GROUND, WS.north + 0.2], [x1, TP.GROUND, WS.south - 0.2]];
        T.Q(st, litTown(c, TK.asphalt, [0, 1, 0], st[0], 0), { seed: 'wst' + x0, flat: true });
        townBand(T, d0, d1, zr, {});
    }
    function wiresFar(g, bx, c) {
        const T = tools(g, c, bx), zr = zSpan(c, 200, (bx[2] - bx[0] - W) / 2);
        WORLD.sv = SV_TOWN; WORLD.azOff = 0; WORLD.grid = () => grid(); WORLD.haze = 520; WORLD.mist = 0.3;
        fields(T, 380, 2400, zr[0] - 600, zr[1] + 600);
        townBand(T, 40 - c.eye[0], 480 - c.eye[0], [zr[0] - 200, zr[1] + 200], { via: true });
        levee(T, 1, zr[0], zr[1]);
        const pts = boxed(c.poly([[-20, 0, zr[0]], [-20, 0, zr[1]], [20.2, 0, zr[1]], [20.2, 0, zr[0]]]), ...bx);
        if (pts.length > 2) waterBed(g, c, pts, { col: TK.water, seed: 'wriver' });
        const strip0 = [[-40.5, TP.GROUND, zr[0]], [-40.5, TP.GROUND, zr[1]], [-36, TP.GROUND, zr[1]], [-36, TP.GROUND, zr[0]]];
        T.Q(strip0, litTown(c, TK.asphalt, [0, 1, 0], strip0[0], 0), { seed: 'wfoot', flat: true });
        levee(T, -1, zr[0], zr[1]);
    }
    function wiresBack(g, env, t, o) {
        const v = VIEWS.wires, s = clamp(runOf('wires', t, o), v.sMid - v.sMar, v.sMid + v.sMar), cm = cam('wires', v.sMid), c = cam('wires', s);
        WORLD.sv = SV_TOWN; WORLD.azOff = 0; WORLD.grid = () => grid(); WORLD.haze = 520; WORLD.mist = 0.3;
        const sky = Motion.sprite('air/wires/sky', { x: -20, y: -20, w: W + 40, h: H + 40 }, env.k, (gg) => {
            skyPaint(gg, cm, 0, { x0: -20, y0: -20, x1: W + 20, y1: H + 20, seed: 'wires' });
            hills(tools(gg, cm, [-60, -60, W + 60, H + 60]), cm.eye[2] - 9000, cm.eye[2] + 9000);
            P.gouache(gg, 1);
        });
        sky.draw(g);
        // the rows of houses, far to near, each its own strip at its depth (the levee, the river and
        // the right bank in one strip on the horizon)
        for (const [xn, xf] of [[-40, 600], [-53, -40], [-69, -53], [-82, -69], [-93, -82]]) {
            const dref = xn > -41 ? 120 : (xn + xf) / 2 - cm.eye[0];
            const sp = strip(env, 'wires/row' + xn, cm, dref, v.sMar, -20, H + 20, (gg, bx) => (xn > -41 ? wiresFar(gg, bx, cm) : wiresRow(gg, bx, cm, xn, xf)));
            slideDraw(g, sp, (v.f * (s - v.sMid)) / dref);
        }
        // the poles and the wires behind the two of them, live (they sweep past at every depth)
        const T = tools(g, c), rd = v.marks.run[0] - c.eye[0];
        const poles = WPOLES.map(([x, z, side], i) => ({ d: c.depth([x, 8, z]), f: () => wirePole(T, x, z, 'x', WS.H, i) }))
            .concat(ZLINES.flatMap((L) => L.zs.map((z, i) => ({ d: c.depth([L.x, 8, z]), f: () => wirePole(T, L.x, z, 'z', 11.6, i) }))));
        poles.filter((p) => p.d >= rd + 1).sort((a, b) => b.d - a.d).forEach((p) => p.f());
        drawWires(g, c, rd + 1, 1e9, t);
        drawSparrows(g, 'wires', t, o, rd + 1, 1e9);
        if (o.between) o.between(g);
    }
    function wiresFore(g, env, t, o) {
        const v = VIEWS.wires, s = clamp(runOf('wires', t, o), v.sMid - v.sMar, v.sMid + v.sMar), c = cam('wires', s), rd = v.marks.run[0] - c.eye[0];
        WORLD.sv = SV_TOWN; WORLD.azOff = 0; WORLD.grid = () => grid();
        const T = tools(g, c);
        const poles = WPOLES.map(([x, z, side], i) => ({ d: c.depth([x, 8, z]), f: () => wirePole(T, x, z, 'x', WS.H, i) }))
            .concat(ZLINES.flatMap((L) => L.zs.map((z, i) => ({ d: c.depth([L.x, 8, z]), f: () => wirePole(T, L.x, z, 'z', 11.6, i) }))));
        poles.filter((p) => p.d < rd + 1).sort((a, b) => b.d - a.d).forEach((p) => p.f());
        drawWires(g, c, 0, rd + 1, t);
        drawSparrows(g, 'wires', t, o, 0, rd + 1);
    }


    // ==================================================================================== AVENUE
    // The road's plan (sets/avenue.js, road.js, crossing.js: x across the road, +x on the right of
    // whoever looks up the avenue, z along it from the avenue's near mouth, +z into the avenue; its
    // +z at the dome's azimuth AZ_ROAD), from high over the store's back, looking up the road at
    // the avenue and down: the store's forecourt at the bottom left, the road up the frame past
    // the crossing and the station to the avenue's arched roof at the top right, lit by the sun
    // behind us on the right. Nothing moves the camera; the walkman falls (Air.fall).
    const RD = {
        HALF: 3.6, AV: { z0: 3, z1: 61.5, eave: 6.2, apex: 8.4, R: 4.045, bay: 4.5, deep: 8.5 }, RAIL: { z: -120, tracks: [-118.25, -121.75], bed: [-123.7, -116.3] },
        T: { n: -197, s: -203.4 }, STORE: { x0: -9.7, x1: 1.75, z0: -212.4, z1: -206, h: 4.3 }, MAT: [-7.8, -204.55], PLAT: { x0: 5.6, x1: 92, z0: -116.75, z1: -113.75 },
        STATION: { x0: 6.2, x1: 14.2, z0: -96.6, z1: -88.6, h: 3.0 }, FOOT: { x0: -20.4, x1: -18.6, z0: -127.8, z1: -112.2, y: 6.75 },
    };
    VIEWS.avenue = {
        name: 'avenue', bars: [154, 155], world: 'road', eye: [-6, 90, -228], yaw: -8, pitch: -50, roll: 40, f: 1000, cy: 540, run: [0, 0, 0], azOff: AZ_ROAD,
        marks: { run: [-5, -226, 86] }, figHaze: 0.1,
    };
    // the crossing's town grid, built as sets/crossing.js builds it (same seed, same order), then
    // the road's lots (road.js's and the crossing's), the avenue's shops, and the town beyond
    const XWALLS = ['#e4dccb', '#d8cdb9', '#c8ccc8', '#b9a68f', '#dedfd5', '#a8b3b6', '#cbb698', '#d6c4b4', '#bfc6bd', '#e6d7c8'].map(pc);
    const XROOFS = ['#5a6370', '#4b5261', '#76584b', '#5d6c66', '#40474f', '#866657', '#64707e', '#566a7c'].map(pc);
    let RDH = null, RDG = null;
    function roadHouses() {
        if (RDH) return RDH;
        const out = [], r = P.rng('crossing/lots'), pick = (a) => a[Math.floor(r() * a.length)];
        const LZ = [], rg = P.rng('crossing/grid');
        for (let z = 40; z > -420; z -= 40 + Math.floor(rg() * 3) * 6) LZ.push(z);
        const LX = [-106, -78, -50, -22, 20, 48, 76, 104, 132, 160, 188, 216, 244, 272, 300, 328, 356, 384, 412];
        const house = (x0, x1, z0, z1, face, o = {}) => {
            const floors = o.floors ?? (r() < 0.12 ? 1 : r() < 0.88 ? 2 : 3), flat = o.flat ?? (floors >= 3 && r() < 0.7);
            const roof = flat ? 'flat' : r() < 0.3 ? 'hip' : 'gable', ridge = o.ridge ?? (r() < 0.65 ? (face[0] === 'x' ? 'z' : 'x') : face[0] === 'x' ? 'x' : 'z'), rise = 1.4 + r() * 0.9;
            const wall = pick(XWALLS), roofc = pick(XROOFS), lit = r(), tree = r() < 0.35;
            out.push({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, w: x1 - x0, d: z1 - z0, floors, flat, hgt: floors * 2.85 + 0.35, axis: ridge, riseAbs: rise, wallC: wall, roofC: roofc, kind: o.kind ?? 'house', treeNext: tree, seed: 30000 + out.length });
        };
        for (let x = -16, k = 0; x > -60; k++) { const w = 6 + r() * 5; house(x - w, x - 0.3, -194.8 + (k % 2 ? 4 : 0) - 9, -194.8, 'z-', { kind: 'shop', floors: 2 + (k % 2), flat: k % 3 === 0 }); x -= w; }
        for (let x = 15, k = 0; x < 60; k++) { const w = 6 + r() * 5; house(x + 0.3, x + w, -194.8 - 9, -194.8, 'z-', { kind: 'shop', floors: 2, flat: k % 2 === 0 }); x += w; }
        house(2.4, 9.4, -213, -206.6, 'z+', { kind: 'shop', floors: 2, ridge: 'x' });
        house(-17.5, -10.6, -214, -206.8, 'z+', { kind: 'house', floors: 2, ridge: 'x' });
        for (let i = 0; i < LX.length - 1; i++) {
            const xa = LX[i] + 2.2, xb = LX[i + 1] - 2.2;
            for (let j = 0; j < LZ.length - 1; j++) {
                const za = LZ[j] - 2.2, zb = LZ[j + 1] + 2.2;
                for (const half of [0, 1]) {
                    const hx0 = half ? (xa + xb) / 2 + 0.3 : xa, hx1 = half ? xb : (xa + xb) / 2 - 0.3;
                    if (Math.abs((hx0 + hx1) / 2) < 22 && za > -200) continue;
                    if (hx0 < 1010 && hx1 > 890) continue;
                    let z = za;
                    while (z > zb + 4) {
                        const w = 8 + r() * 6, z0 = Math.max(z - w, zb);
                        if (z0 < -112 && z > -128) { z = -128; continue; }
                        if (z - z0 < 4) break;
                        const big = r() < 0.07;
                        house(hx0 + 0.6, hx1 - 0.6, z0 + 0.4, z - 0.4, half ? 'x+' : 'x-', big ? { floors: 3 + Math.floor(r() * 2), flat: true, kind: 'apt' } : {});
                        z = z0;
                    }
                }
            }
        }
        // (beyond the crossing's grid: west of its first lane and north of its first street, the same rule)
        const r2 = P.rng('air/roadgrid');
        const more = (xa, xb, za, zb) => {
            for (const half of [0, 1]) {
                const hx0 = half ? (xa + xb) / 2 + 0.3 : xa, hx1 = half ? xb : (xa + xb) / 2 - 0.3;
                for (let z = za; z > zb + 4;) {
                    const w = 8 + r2() * 6, z0 = Math.max(z - w, zb);
                    if (z0 < -112 && z > -128) { z = -128; continue; }
                    if (z - z0 < 4) break;
                    const floors = r2() < 0.12 ? 1 : r2() < 0.9 ? 2 : 3, flat = floors >= 3 && r2() < 0.7;
                    out.push({ x: (hx0 + hx1) / 2, z: (z0 + z - 0.8) / 2 + 0.4 - 0.4, w: hx1 - hx0 - 1.2, d: z - z0 - 0.8, floors, flat, hgt: floors * 2.85 + 0.35, axis: r2() < 0.6 ? 'z' : 'x', riseAbs: 1.4 + r2() * 0.9, wallC: XWALLS[Math.floor(r2() * 10)], roofC: XROOFS[Math.floor(r2() * 8)], kind: 'house', seed: 40000 + out.length });
                    z = z0;
                }
            }
        };
        for (const [xa, xb] of [[-134, -110], [-162, -138], [-190, -166], [-218, -194]]) for (let j = 0; j < LZ.length - 1; j++) more(xa, xb, LZ[j] - 2.2, LZ[j + 1] + 2.2);
        const LZN = [220, 176, 134, 88, 40];
        for (let i = 0; i < LX.length - 1; i++) for (let j = 0; j < LZN.length - 1; j++) {
            const xa = LX[i] + 2.2, xb = LX[i + 1] - 2.2;
            if (xb > -22 && xa < 20) continue;   // the avenue's own block
            more(xa, xb, LZN[j] - 2.2, LZN[j + 1] + 2.2);
        }
        for (const [xa, xb] of [[-134, -110], [-162, -138]]) for (let j = 0; j < LZN.length - 1; j++) more(xa, xb, LZN[j] - 2.2, LZN[j + 1] + 2.2);
        // the station road's lots (road.js's, and the crossing's beyond it)
        const lotsR = typeof Road !== 'undefined' && Road.PLAN ? Road.PLAN : [];
        const lotsX = typeof Crossing !== 'undefined' && Crossing.PLAN ? Crossing.PLAN.LOTS : [];
        const r3 = P.rng('air/roadlots');
        for (const L of lotsR.concat(lotsX)) {
            const s = L.s, za = Math.min(L.z0, L.z1), zb = Math.max(L.z0, L.z1), w = zb - za;
            if (w < 2) continue;
            const wallC = XWALLS[(L.wall ?? Math.floor(r3() * 10)) % 10], roofC = XROOFS[(L.roof ?? Math.floor(r3() * 8)) % 8], seed = 50000 + out.length;
            if (L.kind === 'home') { const x0 = RD.HALF + (L.back ?? 2), x1 = x0 + (L.deep ?? 8); out.push({ x: (s * x0 + s * x1) / 2, z: (za + zb) / 2, w: x1 - x0, d: w - 0.8, floors: L.floors ?? 2, flat: false, hgt: (L.floors ?? 2) * 2.85 + 0.35, axis: r3() < 0.6 ? 'z' : 'x', riseAbs: 1.6, wallC, roofC, kind: 'home', lot: L, seed }); }
            else if (L.kind === 'shop' || L.kind === 'flats') { const x0 = RD.HALF + 0.1, x1 = x0 + 9; out.push({ x: s * (x0 + x1) / 2, z: (za + zb) / 2, w: 9, d: w - 0.4, floors: L.kind === 'flats' ? 2 : 2, flat: L.kind === 'flats' || r3() < 0.4, hgt: 6.1, axis: 'x', riseAbs: 1.5, wallC, roofC, kind: L.kind, lot: L, seed }); }
            else if (L.kind === 'garage') { const x0 = RD.HALF + 0.3, x1 = x0 + 6; out.push({ x: s * (x0 + x1) / 2, z: (za + zb) / 2, w: 6, d: w - 0.6, floors: 1, flat: true, hgt: 2.9, axis: 'x', riseAbs: 0, wallC, roofC, kind: 'garage', lot: L, seed }); }
            else if (L.kind === 'station') out.push({ x: (RD.STATION.x0 + RD.STATION.x1) / 2 + 2, z: (RD.STATION.z0 + RD.STATION.z1) / 2, w: 12, d: 8, floors: 1, flat: false, hgt: 3.2, axis: 'z', riseAbs: 1.7, wallC: pc('#e8e0cc'), roofC: pc('#5d6c66'), kind: 'station', lot: L, seed });
            else if (L.kind === 'bikes') out.push({ x: s * (RD.HALF + 4), z: (za + zb) / 2, w: 3.2, d: w - 1, floors: 1, flat: false, hgt: 2.2, axis: 'z', riseAbs: 0.4, wallC, roofC: pc('#8d9aa0'), kind: 'shed', lot: L, seed });
        }
        // the avenue's shop houses, two floors, behind the arcade's roof
        const shops = typeof Avenue !== 'undefined' && Avenue.SHOPS ? Avenue.SHOPS : [];
        for (const S of shops) { const x0 = RD.HALF, x1 = x0 + RD.AV.deep; out.push({ x: S.side * (x0 + x1) / 2, z: (S.z0 + S.z1) / 2, w: RD.AV.deep, d: S.z1 - S.z0 - 0.1, floors: 2, flat: S.i % 3 === 2, hgt: 6.6, axis: 'x', riseAbs: 1.5, wallC: XWALLS[(S.wall ?? 0) % 10], roofC: XROOFS[(S.i * 3 + (S.side > 0 ? 1 : 0)) % 8], kind: 'avshop', seed: 60000 + out.length }); }
        for (const b of out) {
            b.rise = b.flat ? 0 : b.riseAbs ?? 1.5;
            const k = P.rng('air/rh/' + b.seed);
            b.r = [k(), k(), k(), k(), k(), k(), k(), k()];
            b.wall = 0; b.roof = 0;
        }
        return (RDH = out);
    }
    function roadGrid() {
        if (RDG) return RDG;
        const cell = 8, map = new Map(), key = (i, j) => i * 100003 + j;
        for (const b of roadHouses()) {
            const hw = b.w / 2 + 0.6, hd = b.d / 2 + 0.6;
            for (let i = Math.floor((b.x - hw) / cell); i <= Math.floor((b.x + hw) / cell); i++) for (let j = Math.floor((b.z - hd) / cell); j <= Math.floor((b.z + hd) / cell); j++) { const k = key(i, j); if (!map.has(k)) map.set(k, []); map.get(k).push(b); }
        }
        return (RDG = { cell, map, key });
    }
    // the arcade's barrel of panels on its ribs, gold on the half that faces the sun
    function arcade(T) {
        const { c, g } = T, A = RD.AV, ctr = A.apex - A.R, N = 16, sv = WORLD.sv;
        const at = (a, z) => [Math.sin(a) * RD.HALF, ctr + Math.cos(a) * A.R * 1.0 + (A.eave - (ctr + Math.cos(Math.asin(RD.HALF / A.R)) * A.R)), z];
        const a0 = -Math.asin(Math.min(1, RD.HALF / A.R));
        for (let i = 0; i < N; i++) {
            const u0 = a0 + ((-2 * a0) * i) / N, u1 = a0 + ((-2 * a0) * (i + 1)) / N, n = norm([Math.sin((u0 + u1) / 2), Math.cos((u0 + u1) / 2), 0]);
            const q = [at(u0, A.z0), at(u0, A.z1), at(u1, A.z1), at(u1, A.z0)], ndl = dot(n, sv);
            // (translucent panels: the lit half glows gold through, the other takes the sky's blue)
            const base = pc('#c4d0d2'), col = ndl > 0.05 ? mix(litTown(c, base, n, q[0], 1), pc('#ffe2a8'), 0.5 * clamp(ndl * 4)) : mix(litTown(c, base, n, q[0], 0), pc('#8b9bc4'), 0.3);
            T.Q(q, col, { flat: true, seed: 'arc' + i });
        }
        // the ribs every bay, the purlins along it, the gutters each side
        for (let z = A.z0; z <= A.z1 + 0.01; z += A.bay) {
            const pts = [];
            for (let i = 0; i <= N; i++) pts.push(c.pt(at(a0 + ((-2 * a0) * i) / N, z)));
            g.strokeStyle = css(litTown(c, TK.steel, [0, 1, 0], [0, 7, z], 1));
            g.lineWidth = clamp(c.scaleAt([0, 7, z]) * 0.25, 0.8, 4);
            g.beginPath(); pts.forEach((p, k) => (k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke();
        }
        for (let i = 1; i < N; i += 2) T.R(at(a0 + ((-2 * a0) * i) / N, A.z0), at(a0 + ((-2 * a0) * i) / N, A.z1), litTown(c, TK.steel, [0, 1, 0], [0, 7, 30], 0), 0.8, { alpha: 0.5 });
        for (const sx of [-1, 1]) T.R([sx * RD.HALF, A.eave, A.z0], [sx * RD.HALF, A.eave, A.z1], litTown(c, TK.steel, [sx, 0.3, 0], [sx * 3.6, 6, 30], sx > 0 ? 1 : 0), 1.6, { taper: false });
        // the gate at its near mouth: a sign board on the first arch
        const gq = [[-3.4, 7.0, A.z0 - 0.1], [3.4, 7.0, A.z0 - 0.1], [3.4, 8.5, A.z0 - 0.1], [-3.4, 8.5, A.z0 - 0.1]];
        T.F(gq, litTown(c, pc('#c6463a'), [0, 0, -1], gq[0], 1));
    }
    function roadGround(T) {
        const { c, g } = T, G = 0;
        // the land under everything: lanes and yards in the long shadows
        T.Q([[-400, G, -420], [-400, G, 300], [500, G, 300], [500, G, -420]], litTown(c, TK.lane, [0, 1, 0], [0, 0, -100], 0), { flat: false, seed: 'rg', drift: 0.05 });
        // the crossing's lanes, a shade lighter
        const LX = [-106, -78, -50, -22, 20, 48, 76, 104, 132, 160, 188, 216, 244, 272, 300, 328, 356, 384, 412, -134, -162, -190];
        for (const x of LX) T.F([[x - 2, 0.01, -420], [x + 2, 0.01, -420], [x + 2, 0.01, 300], [x - 2, 0.01, 300]], litTown(c, TK.asphalt, [0, 1, 0], [x, 0, -100], 0.3));
        // the station road and the T
        T.Q([[-RD.HALF, 0.02, RD.T.n], [RD.HALF, 0.02, RD.T.n], [RD.HALF, 0.02, 0], [-RD.HALF, 0.02, 0]], litTown(c, TK.asphalt, [0, 1, 0], [0, 0, -100], 0.6), { flat: false, seed: 'road', drift: 0.04, dir: Math.PI / 2 });
        T.Q([[-300, 0.02, RD.T.s], [300, 0.02, RD.T.s], [300, 0.02, RD.T.n], [-300, 0.02, RD.T.n]], litTown(c, TK.asphalt, [0, 1, 0], [0, 0, -200], 0.6), { flat: false, seed: 'troad', drift: 0.04 });
        for (const sx of [-1, 1]) T.R([sx * 2.95, 0.03, RD.T.n], [sx * 2.95, 0.03, 0], litTown(c, pc('#f6efe6'), [0, 1, 0], [0, 0, -100], 0.6), 1.2, { alpha: 0.85 });
        T.R([-300, 0.03, (RD.T.n + RD.T.s) / 2], [300, 0.03, (RD.T.n + RD.T.s) / 2], litTown(c, pc('#f6efe6'), [0, 1, 0], [0, 0, -200], 0.6), 1.2, { alpha: 0.7, dry: 0.5 });
        // the forecourt, its parking bays, the mat by the doors
        const fq = [[RD.STORE.x0 - 2, 0.03, RD.STORE.z1], [RD.STORE.x1 + 1, 0.03, RD.STORE.z1], [RD.STORE.x1 + 1, 0.03, RD.T.s], [RD.STORE.x0 - 2, 0.03, RD.T.s]];
        T.Q(fq, litTown(c, TK.concrete, [0, 1, 0], fq[0], 1), { flat: true, seed: 'fc' });
        for (let x = RD.STORE.x0 - 1; x < RD.STORE.x1; x += 2.5) T.R([x, 0.04, RD.STORE.z1 - 0.2], [x, 0.04, RD.T.s + 0.4], litTown(c, pc('#f4f1e8'), [0, 1, 0], fq[0], 1), 0.8, { alpha: 0.8 });
        // the railway: its ballast, sleepers, rails catching the sun, the level crossing
        const R = RD.RAIL;
        T.Q([[-400, 0.05, R.bed[0]], [500, 0.05, R.bed[0]], [500, 0.05, R.bed[1]], [-400, 0.05, R.bed[1]]], litTown(c, pc('#9b9088'), [0, 1, 0], [0, 0, R.z], 0.6), { flat: false, seed: 'bed', drift: 0.06 });
        for (const tz of R.tracks) {
            for (let x = -400; x < 500; x += 0.6) { const s = c.scaleAt([x, 0.1, tz]); if (s < 0.6) continue; T.R([x, 0.1, tz - 1.1], [x, 0.1, tz + 1.1], litTown(c, pc('#6e5e52'), [0, 1, 0], [x, 0, tz], 0), Math.max(0.5, s * 0.18), { alpha: 0.8, taper: false }); }
            for (const dz of [-0.535, 0.535]) T.R([-400, 0.2, tz + dz], [500, 0.2, tz + dz], mix(litTown(c, pc('#8c8a8a'), [0, 1, 0], [0, 0, tz], 1), pc('#fff0d0'), 0.55), 1.2, { taper: false, dry: 0 });
        }
        // the platform and its canopy along the line, the station on the road
        const PL = RD.PLAT;
        T.Q([[PL.x0, 1.1, PL.z0], [PL.x1, 1.1, PL.z0], [PL.x1, 1.1, PL.z1], [PL.x0, 1.1, PL.z1]], litTown(c, TK.concrete, [0, 1, 0], [30, 1, PL.z0], 1), { flat: true, seed: 'plat' });
        T.R([PL.x0, 1.12, PL.z0 + 0.2], [PL.x1, 1.12, PL.z0 + 0.2], litTown(c, pc('#e8c84a'), [0, 1, 0], [30, 1, PL.z0], 1), 1, { alpha: 0.9 });
        T.Q([[PL.x0 + 4, 4, PL.z0 + 0.4], [PL.x0 + 40, 4, PL.z0 + 0.4], [PL.x0 + 40, 4, PL.z1 + 0.2], [PL.x0 + 4, 4, PL.z1 + 0.2]], litTown(c, pc('#7d8a8e'), [0, 1, 0], [30, 4, PL.z0], sunlit([20, 4.1, PL.z0], WORLD.sv)), { flat: true, seed: 'canopy' });
        // the footbridge's deck across the line
        const F = RD.FOOT;
        T.Q([[F.x0, F.y, F.z0], [F.x1, F.y, F.z0], [F.x1, F.y, F.z1], [F.x0, F.y, F.z1]], litTown(c, pc('#9fa9ab'), [0, 1, 0], [F.x0, F.y, F.z0], 1), { flat: true, seed: 'foot' });
        // the coin parking on the T's west corner: white bays, three cars
        const PK = [[-11, 0.03, -194.8], [-3.6, 0.03, -194.8], [-3.6, 0.03, -186], [-11, 0.03, -186]];
        T.Q(PK, litTown(c, TK.asphalt, [0, 1, 0], PK[0], 0.8), { flat: true, seed: 'park' });
        for (let z = -194.5; z < -186; z += 2.6) T.R([-11, 0.04, z], [-6.5, 0.04, z], litTown(c, pc('#f4f1e8'), [0, 1, 0], PK[0], 1), 0.8);
        [['#c94a3a', -192.9], ['#e8e4da', -187.6]].forEach(([col, z]) => carTop(T, -8.6, z, pc(col)));
        carTop(T, -18, -200.2, pc('#3f6f8f'), 'x');
        carTop(T, 40, -199, pc('#e8e4da'), 'x');
    }
    // a small car seen from above: its body, its windows, its roof, its long shadow
    function carTop(T, x, z, col, along = 'z') {
        const { c, g } = T, hl = 2.0, hw = 0.85, q = (dx, dz, y) => (along === 'z' ? [x + dx, y, z + dz] : [x + dz, y, z + dx]);
        const sh = [q(-hw, -hl, 0.03), q(hw, -hl, 0.03), q(hw + 1.2, hl + 6, 0.03), q(-hw + 1.2, hl + 6, 0.03)].map((p) => [p[0] - 2 * WORLD.sv[0] / 1, p[1], p[2]]);
        T.F([q(-hw, -hl, 0.03), q(hw, -hl, 0.03), q(hw, hl, 0.03), q(-hw, hl, 0.03)], litTown(c, pc('#3c3f4c'), [0, 1, 0], q(0, 0, 0), 0), 0.6);
        T.F([q(-hw, -hl, 1.0), q(hw, -hl, 1.0), q(hw, hl, 1.0), q(-hw, hl, 1.0)], litTown(c, col, [0, 1, 0], q(0, 0, 1), 1));
        T.F([q(-hw * 0.8, -hl * 0.45, 1.35), q(hw * 0.8, -hl * 0.45, 1.35), q(hw * 0.8, hl * 0.4, 1.35), q(-hw * 0.8, hl * 0.4, 1.35)], litTown(c, pc('#56657a'), [0, 1, 0], q(0, 0, 1), 0));
        T.F([q(-hw * 0.72, -hl * 0.25, 1.4), q(hw * 0.72, -hl * 0.25, 1.4), q(hw * 0.72, hl * 0.3, 1.4), q(-hw * 0.72, hl * 0.3, 1.4)], litTown(c, col, [0, 1, 0], q(0, 0, 1), 1));
    }
    // the store from above: its flat roof, its units and sign box, its walls, its front's canopy
    function storeTop(T) {
        const S = RD.STORE, b = { x: (S.x0 + S.x1) / 2, z: (S.z0 + S.z1) / 2, w: S.x1 - S.x0, d: S.z1 - S.z0, floors: 1, flat: true, hgt: S.h, wall: 0, seed: 777, r: [0.9, 0.5, 0.5, 0.2, 0.75, 0.9, 0.9, 0.2] };
        flatBlock(T, { ...b, wallC: pc('#efece4') });
        const { c } = T;
        // the canopy over its front: the chain's stripes (orange, green, cream)
        const cz = S.z1 + 0.9, y = 3.1;
        [['#e46f2c', 0], ['#f2efe6', 0.33], ['#3f9a63', 0.66]].forEach(([col, k]) => T.F([[S.x0, y + 0.1, S.z1 + k * 0.9], [S.x1, y + 0.1, S.z1 + k * 0.9], [S.x1, y, S.z1 + (k + 0.33) * 0.9], [S.x0, y, S.z1 + (k + 0.33) * 0.9]], litTown(c, pc(col), [0, 1, -0.3], [b.x, y, cz], 1)));
        for (let i = 0; i < 3; i++) box(T, [S.x0 + 1 + i * 1.6, S.h + 0.55, S.z0 + 0.8], 1.0, 0.7, 0.8, TK.ac, 'sac' + i, { fan: true });
    }
    // the night's lights not yet out: the street lamps with their pools on the road, a window
    // here and there (somebody up early), the station's platform lamps, the level crossing's red
    function roadLamps(T) {
        const { c, g } = T, warm = pc('#ffd9a0'), pool = pc('#ffcf8f');
        const lamp = (x, z, h = 6, side = 1) => {
            const foot = [x, 0, z], head = [x - side * 1.0, h, z], q = c.pt(head), s = c.scaleAt(head);
            if (!T.on(head, 40)) return;
            T.R(foot, [x, h, z], litTown(c, TK.pole, [-side, 0, 0], foot, 0), Math.max(0.8, s * 0.12), { taper: false });
            T.R([x, h, z], head, litTown(c, TK.pole, [0, 1, 0], foot, 0), Math.max(0.8, s * 0.09), { taper: false });
            const gp = c.pt([x - side * 1.0, 0.05, z]);
            P.glow(g, gp[0], gp[1], s * 3.2, s * 2.4, pool, 0.32, 'screen');
            P.glow(g, q[0], q[1], s * 0.9 + 2, s * 0.9 + 2, warm, 0.8, 'screen');
            P.dab(g, q[0], q[1], Math.max(1.6, s * 0.35), Math.max(1.2, s * 0.22), 0, pc('#fff6e4'));
        };
        // the station road's lamps where road.js and crossing.js put them (on their poles, the arm over the road)
        const L = (typeof Crossing !== 'undefined' && Crossing.PLAN && Crossing.PLAN.LAMPS) || [];
        const LR = typeof Road !== 'undefined' && Road.LAMPS ? Road.LAMPS : [];
        const seen = new Set();
        for (const l of LR.concat(L)) { if (seen.has(l.z)) continue; seen.add(l.z); lamp(l.x, l.z, l.y, Math.sign(l.x) || 1); }
        if (!seen.size) for (let z = -192; z < 0; z += 23) lamp(4.6, z, 4.25, 1);
        for (let x = -120; x < 140; x += 26) lamp(x, RD.T.n + 0.6, 6, 1);
        for (const x of [-106, -78, -50, -22, 20, 48, 76, 104]) for (let z = -180; z < 40; z += 48) lamp(x + 1.8, z, 5, 1);
        for (let x = RD.PLAT.x0 + 4; x < RD.PLAT.x0 + 60; x += 8) { const p = [x, 3.8, (RD.PLAT.z0 + RD.PLAT.z1) / 2], q = c.pt(p), s = c.scaleAt(p); P.glow(g, q[0], q[1], s * 2.2, s * 1.6, pc('#e8f4ff'), 0.4, 'screen'); P.dab(g, q[0], q[1], Math.max(1.4, s * 0.5), Math.max(1, s * 0.16), 0, pc('#f4fbff')); }
        for (const sx of [-1, 1]) { const p = [sx * 4.6, 2.8, RD.RAIL.bed[0] - 0.4], q = c.pt(p), s = c.scaleAt(p); P.glow(g, q[0], q[1], s * 1.4, s * 1.4, pc('#ff5a3c'), 0.5, 'screen'); P.dab(g, q[0], q[1], Math.max(1.4, s * 0.3), Math.max(1.4, s * 0.3), 0, pc('#ff8a6a')); }
        // the store open all night: its glass front's white light spilling over the forecourt
        {
            const S = RD.STORE, fp = c.pt([(S.x0 + S.x1) / 2, 0.05, S.z1 + 1.8]), s = c.scaleAt([(S.x0 + S.x1) / 2, 0.05, S.z1 + 1.8]);
            P.glow(g, fp[0], fp[1], s * 7.5, s * 3.2, pc('#e6f6ff'), 0.45, 'screen', -0.7);
            P.glow(g, fp[0], fp[1], s * 4, s * 1.6, pc('#ffffff'), 0.35, 'screen', -0.7);
            T.R([S.x0, 3.05, S.z1 + 0.95], [S.x1, 3.05, S.z1 + 0.95], pc('#fbfff8'), Math.max(1, s * 0.12), { taper: false, dry: 0 });
            const sg = c.pt([S.x1 - 0.4, 5.4, S.z1 - 0.2]); P.glow(g, sg[0], sg[1], s * 1.2, s * 1.2, pc('#ffe9c8'), 0.6, 'screen');   // (the sign on its pole)
        }
        // windows lit behind their curtains, on the walls that face us
        for (const b of roadHouses()) {
            if (b.r[5] < 0.84 || !T.on([b.x, 2, b.z])) continue;
            const fl = b.r[6] < 0.5 || b.floors < 2 ? 1.6 : 4.4, x = b.x + (b.r[7] - 0.5) * b.w * 0.6, z = b.z - b.d / 2 - 0.06;
            if (!T.sees([0, 0, -1], [x, fl, z])) continue;
            const win = [[x - 0.45, fl - 0.5, z], [x + 0.45, fl - 0.5, z], [x + 0.45, fl + 0.55, z], [x - 0.45, fl + 0.55, z]];
            T.F(win, pc(b.r[4] < 0.5 ? '#ffd48e' : '#ffe8bd'));
            const q = c.pt([x, fl, z]), s = c.scaleAt([x, fl, z]);
            P.glow(g, q[0], q[1], s * 1.6, s * 1.3, pc('#ffc879'), 0.35, 'screen');
        }
    }
    function avenueBack(g, env, t, o) {
        const v = VIEWS.avenue, c = cam('avenue');
        const sp = Motion.sprite('air/avenue/all', { x: -20, y: -20, w: W + 40, h: H + 40 }, env.k, (gg) => {
            WORLD.sv = sunVec(AZ_ROAD); WORLD.azOff = AZ_ROAD; WORLD.grid = () => roadGrid(); WORLD.haze = 1100; WORLD.mist = 0.12; WORLD.top = 16; WORLD.cool = 0.7; WORLD.hazeCol = pc('#7d86a8');
            const T = tools(gg, c, [-80, -80, W + 80, H + 80]);
            roadGround(T);
            const items = roadHouses().filter((b) => T.on([b.x, b.hgt, b.z], 120)).map((b) => ({ d: c.depth([b.x, b.hgt, b.z]), draw: () => (b.flat ? flatBlock(T, { ...b, wallC: b.wallC }) : gableHouse(T, { ...b, roofC: b.roofC, wallC: b.wallC })) }));
            for (const b of roadHouses()) if (b.treeNext || b.r[3] > 0.78) { const tb = { x: b.x + (b.r[1] - 0.5) * b.w * 0.5, z: b.z - b.d / 2 - 1.6, h: 5 + b.r[2] * 4, seed: 'rt' + b.seed }; if (T.on([tb.x, tb.h, tb.z], 40)) items.push({ d: c.depth([tb.x, tb.h, tb.z]), draw: () => treeTop(T, tb) }); }
            items.push({ d: c.depth([0, 7, 30]) - 20, draw: () => arcade(T) });
            items.push({ d: c.depth([-4, 4, -209]), draw: () => storeTop(T) });
            items.sort((a, b) => b.d - a.d);
            for (const it of items) it.draw();
            roadLamps(T);
            // the air between us and the far rows: the morning's haze, warm where the sun comes in (right)
            const hz = gg.createLinearGradient(W * 0.25, H, W * 0.85, -H * 0.1);
            hz.addColorStop(0, css(pc('#7d86a8'), 0)); hz.addColorStop(0.55, css(pc('#a99ab4'), 0.12)); hz.addColorStop(1, css(pc('#f3c9a4'), 0.42));
            gg.fillStyle = hz; gg.fillRect(-40, -40, W + 80, H + 80);
            WORLD.sv = SV_TOWN; WORLD.azOff = 0; WORLD.grid = () => grid(); WORLD.top = 18; WORLD.cool = 0; WORLD.mist = 0.18; WORLD.haze = 900; WORLD.hazeCol = null;
            P.gouache(gg, 1);
        });
        sp.draw(g);
        avenueLive(g, t, c);
        if (o.between) o.between(g);
    }


    // ---------------------------------------------------------------- the walkman's fall
    // It slips off his belt in bar 153 and falls from their height; in bar 154 we see it from
    // above: it passes a few metres under the lens (big, tumbling, the headphones whipping on
    // their lead behind it), drops away down the frame and lands on the store's mat (where the
    // outro finds it: Crossing.PLAN.WALKMAN, the headphones at PHONES) two frames before bar 155.
    // (drawn as an animator would: its way on the screen a curve from the frame's top edge to the
    // mat, its distance from the lens growing as a fall's, so it is big and fast going past us
    // and small and slow far down; the point in the world is the one on that ray at that distance)
    const FALLK = { near: 0.75, spin: 6.4, pow: 3.0, S: [1060, -30], C: [820, 360] };   // (near: it passes within a metre of the lens, so it reads as a walkman before it shrinks away)
    function fallAt(t) {
        if (t < B(153)) return null;
        const c = cam('avenue'), X = typeof Crossing !== 'undefined' && Crossing.PLAN ? Crossing.PLAN : null;
        const mat = X && X.WALKMAN ? [X.WALKMAN.x, 0.04, X.WALKMAN.z] : [RD.MAT[0], 0.04, RD.MAT[1]], ph = X && X.PHONES ? [X.PHONES.x, 0.03, X.PHONES.z] : [-7.45, 0.03, -205.1];
        const t0 = B(154), tL = B(155) - 2 / 12, T = tL - t0, tw = twos(t, t0);
        const E = c.pt(mat), dE = c.depth(mat), S = FALLK.S, C = FALLK.C;
        const at = (tt) => {
            const u = (tt - t0) / T;
            if (u >= 1) return { q: E, d: dE, p: mat };
            if (u < 0) return { q: [S[0] + u * 900, S[1] + u * 1800], d: FALLK.near, p: null };   // (in bar 153: still above the frame)
            const k = 1 - Math.pow(1 - u, 1.7), d = FALLK.near + (dE - FALLK.near) * Math.pow(u, FALLK.pow);
            const q = [(1 - k) * (1 - k) * S[0] + 2 * k * (1 - k) * C[0] + k * k * E[0], (1 - k) * (1 - k) * S[1] + 2 * k * (1 - k) * C[1] + k * k * E[1]];
            return { q, d, p: null };
        };
        const A = at(tw), q = A.q, sc = c.f / A.d, landed = tw >= tL - 1e-6;
        let rot = landed ? -0.6 : 1.1 + FALLK.spin * (tw - t0), lead;
        if (landed) { const r2 = c.pt(ph); lead = [r2[0] - q[0], r2[1] - q[1]]; }
        else {
            // the headphones trail on their lead behind its way down, whipping from side to side
            const q2 = at(tw + 0.05).q, vx = q2[0] - q[0], vy = q2[1] - q[1], vl = Math.hypot(vx, vy) || 1, L = Math.min(0.22 * sc, 170), wob = Math.sin((tw - t0) * 11) * 0.45;
            lead = [(-vx / vl) * L + (-vy / vl) * L * wob, (-vy / vl) * L + (vx / vl) * L * wob];
        }
        const glint = landed ? Math.max(0, 1 - (tw - tL) * 6) : Math.max(0, Math.cos(rot * 2)) ** 8;
        return { x: q[0], y: q[1], s: sc, rot, lead, landed, glint };
    }
    // the avenue's life: pigeons wheeling over the station, a scooter on the road, the landing
    function avenueLive(g, t, c) {
        const tw = twos(t);
        WORLD.sv = sunVec(AZ_ROAD); WORLD.azOff = AZ_ROAD;
        for (let i = 0; i < 9; i++) {
            const a = (tw - B(154)) * 1.1 + i * 0.32, R = 14 + (i % 3) * 1.5, p = [16 + Math.cos(a) * R, 18 + Math.sin(a * 1.7 + i) * 1.2 + (i % 2) * 1.5, -100 + Math.sin(a) * R * 0.7], q = c.pt(p), sc = c.scaleAt(p);
            const fl = Math.sin(tw * 12 * Math.PI * 0.5 + i * 1.3) > 0, w = sc * 0.35, col = litTown(c, pc('#9aa0aa'), [0, 1, 0], p, 1);
            P.rule(g, [q[0] - w, q[1] + (fl ? -w * 0.5 : w * 0.2)], [q[0], q[1]], col, Math.max(1, sc * 0.1));
            P.rule(g, [q[0], q[1]], [q[0] + w, q[1] + (fl ? -w * 0.5 : w * 0.2)], col, Math.max(1, sc * 0.1));
            P.dab(g, q[0], q[1], sc * 0.3, sc * 0.2, 0, litTown(c, pc('#6e7482'), [0, 1, 0], p, 0));
            // its shadow on the roofs, long towards the far side
        }
        // a newspaper scooter coming down the road, its rider in a white helmet
        {
            const z = -40 - (tw - B(154)) * 6.5, p = [1.6, 0.6, z], q = c.pt(p), sc = c.scaleAt(p);
            P.dab(g, q[0], q[1], sc * 0.6, sc * 1.6, 0.7, litTown(c, pc('#c8463a'), [0, 1, 0], p, 1));
            const h = c.pt([1.6, 1.4, z + 0.2]);
            P.dab(g, h[0], h[1], sc * 0.34, sc * 0.34, 0, litTown(c, pc('#f2efe6'), [0, 1, 0], p, 1));
            const bx = c.pt([1.6, 0.9, z + 0.9]);
            P.dab(g, bx[0], bx[1], sc * 0.5, sc * 0.45, 0, litTown(c, pc('#e9e0c8'), [0, 1, 0], p, 1));
        }
        // the landing: a puff of dust and a glint where it comes down
        const f = fallAt(t);
        if (f && f.landed && f.glint > 0) {
            const k = f.glint;
            P.glow(g, f.x, f.y, 26 * k + 6, 12 * k + 3, pc('#fff1d0'), 0.6 * k, 'screen');
            for (let i = 0; i < 5; i++) { const a = i * 1.26 + 0.3; P.dab(g, f.x + Math.cos(a) * (1 - k) * 14, f.y + Math.sin(a) * (1 - k) * 7, 5 * k + 1, 3 * k + 1, 0, pc('#d9d0c2'), { alpha: 0.5 * k }); }
        }
        WORLD.sv = SV_TOWN; WORLD.azOff = 0;
    }
    function avenueFore(g, env, t, o) {
        // the sun catching the walkman's chrome as it turns: a little star on it
        const f = fallAt(t);
        if (!f || o.glints === false) return;
        const k = f.landed ? f.glint : f.glint * clamp(f.s / 30, 0.3, 1);
        if (k < 0.05) return;
        const L = clamp(f.s * 0.25, 8, 60) * k;
        P.glow(g, f.x, f.y, L * 1.3, L * 1.3, pc('#ffe9c4'), 0.5 * k, 'screen');
        for (const [dx, dy, w] of [[1, 0, 1], [0, 1, 1], [0.7, 0.7, 0.55], [0.7, -0.7, 0.55]]) P.rule(g, [f.x - dx * L * w, f.y - dy * L * w], [f.x + dx * L * w, f.y + dy * L * w], pc('#fffaf0'), Math.max(0.8, L * 0.06), { alpha: 0.9 * k, taper: true, dry: 0 });
    }


    // ==================================================================================== THE SEA OF CLOUD
    // A layer of cumulus tops far under the eye, to the horizon (the view from an aircraft over a
    // stratocumulus deck at sunrise: rounded heads packed in rows, each row half hiding the one
    // behind, smaller and greyer with distance, merging into one textured floor near the horizon,
    // where the air's haze takes them; the faces turned to the low sun gold, the rest lilac-grey
    // with the sky's blue in their shade; under the sun a glare on the tops). Built as rows of
    // rounds in the world (a head every R metres, R growing with distance so the far rows merge
    // into the floor they become), projected, and lit as one surface (volume()).
    //   o: { H (m under the eye), R (m, a head's radius near), d0, d1 (m), seed, azOff, curve (true:
    //   the Earth's drop, d²/2R), k (sprite scale), box, warm (how much of the near side the sun
    //   reaches: 0 backlit, 1 side lit) }
    const REARTH = 6.371e6;
    function seaOfCloud(g, c, o) {
        const r = P.rng(o.seed ?? 'air/sea'), H0 = o.H ?? 900, R0 = o.R ?? 120, azOff = o.azOff ?? 0, puffs = [];
        const d0 = o.d0 ?? 1500, d1 = o.d1 ?? Math.min(90000, Math.sqrt(2 * REARTH * H0) * 0.95), box = o.box ?? { x: -20, y: 0, w: W + 40, h: H + 20 };
        const L = o.L ?? cloudLight(c, azOff), hz = (az) => dawnAt(az, 0.4), flat = o.flat ?? 1.25;
        for (let d = d0, row = 0; d < d1; row++) {
            const R = R0 * Math.max(1, d / (o.grow ?? 3500)), span = d * ((W / 2 + 80) / c.f) * 1.15, n = Math.ceil((2 * span) / (R * 1.5));
            for (let i = 0; i <= n; i++) {
                const x = c.eye[0] - span + (2 * span * (i + 0.5 * (row % 2) + (r() - 0.5) * 0.7)) / n, z = d + (r() - 0.5) * R * 0.9, drop = o.curve === false ? 0 : (z * z) / (2 * REARTH);
                const rad = R * (0.6 + 0.7 * r()), y = c.eye[1] - H0 - drop + rad * (0.25 * r() - 0.1) + R * 0.5 * P.n2(7, x / (R * 9), z / (R * 9));
                const ctr = [x, y, c.eye[2] + z], q = c.pt(ctr), sc = c.scaleAt(ctr), rx = rad * sc * flat, ry = rad * sc;
                if (q[0] + rx < box.x || q[0] - rx > box.x + box.w || q[1] + ry < box.y || q[1] - ry > box.y + box.h) continue;
                const az = Math.atan2(x - c.eye[0], z) / DEG + azOff, da = Math.abs(((az - SUN.az + 540) % 360) - 180);
                const pal = o.pal ?? seaPaints(da, o.warm ?? 0), zz = -c.f * Math.log(d / 1000) * 1.0;
                const air = clamp((1 - Math.exp(-d / (o.haze ?? 30000))) * 1.05), rim = (o.rimK ?? 1) * (0.25 + 0.75 * (1 - smooth(8, 70, da)));
                const base = { c: pal, air: hz(az), airK: air, rim, hs: R * sc * 3 };
                puffs.push({ x: q[0], y: q[1], rx, ry, rz: ry, z: zz, ...base });
                // a head or two on it (the cauliflower tops)
                const heads = rx > 6 && o.heads !== false ? 1 + Math.floor(r() * 2.4) : 0;
                for (let k = 0; k < heads; k++) {
                    const a = (r() - 0.5) * 2.4, hr = rad * (0.35 + 0.25 * r()), hp = [x + Math.sin(a) * rad * 0.6, y + rad * (0.45 + 0.2 * r()), c.eye[2] + z + (r() - 0.6) * rad * 0.4], hq = c.pt(hp), hsc = c.scaleAt(hp);
                    puffs.push({ x: hq[0], y: hq[1], rx: hr * hsc * 1.2, ry: hr * hsc, rz: hr * hsc, z: zz + rad * sc * 0.3, ...base });
                }
            }
            d += R * (0.95 + 0.25 * r());
        }
        // (far first: volume() sorts by z itself; the order only breaks ties)
        volume(g, puffs, box, { k: o.k ?? 1, L, c: cloudPaints(SUN.az + 90, -1), seed: o.seed ?? 'air/sea', h: o.h ?? 160, rim: o.rim ?? 0.4, shd: 0.18, th: o.th ?? [0.24, 0.42, 0.62, 0.86] });
        return puffs.length;
    }
    // the sea's five paints: its shade takes the zenith's blue (lilac-grey, never lilac), its light
    // the low sun's gold, warmest towards the sun (da: degrees from the sun's azimuth)
    function seaPaints(da, warm = 0) {
        const k = Math.max(1 - smooth(10, 80, da), warm);
        return [mix(pc('#6f7590'), pc('#7a6f86'), k * 0.6), mix(pc('#959bb4'), pc('#a993a2'), k), mix(pc('#cdbfc4'), pc('#e8b48f'), k), mix(pc('#f2dcc4'), pc('#ffcf92'), k), mix(pc('#fff4e2'), pc('#fff0cc'), k)];
    }
    // the glare of the low sun on the cloud tops under it, and the haze along the horizon
    function seaGlare(g, c, azOff, H0) {
        const sp = domePt(c, SUN.az, SUN.el, azOff), hy = c.cy + c.f * Math.sqrt((2 * H0) / REARTH) * 1.0;
        if (sp[0] < -900 || sp[0] > W + 900) return;
        P.glow(g, sp[0], hy + 30, 520, 120, pc('#ffd9a8'), 0.5, 'screen');
        P.glow(g, sp[0], hy + 14, 240, 40, pc('#fff1d6'), 0.55, 'screen');
        P.glow(g, sp[0], hy + 140, 180, 220, pc('#ffcf96'), 0.22, 'screen');
    }

    // A field of cumulus seen from above (o.H0: the eye's height over their feet, o.Hd: over the deck
    // they stand on): heaps of every size in jittered cells that grow with the distance, each a pile()
    // standing in world metres (so the near ones are big at the frame's foot and the far ones close
    // into a carpet towards the horizon), their feet in the deck's mist, the far ones in the horizon's
    // haze; between them the deck shows, lower and bluer. o: { z0, z1, cell, fill: [near, far],
    // clump, h: [lo, hi], Hd, seed, azOff, L, towers: [[x, z, w, h]] }. (Fair-weather cumulus over a stratocumulus deck from
    // a climbing airliner: heads from a few hundred metres to a kilometre and a half, in clumps.)
    function heapField(g, c, o) {
        const r = P.rng(o.seed), sdF = P.seedOf(o.seed), heaps = [], azOff = o.azOff ?? 0, L = o.L ?? cloudLight(c, azOff), Hd = o.Hd;
        for (let z = o.z0; z < o.z1;) {
            // (the cells grow slower than the distance: far off the heaps close up into a carpet)
            const cell = o.cell * Math.pow(z / o.z0, o.grow ?? 0.3), span = z * ((W / 2 + 260) / c.f) + cell, big = Math.pow(z / o.z0, o.swell ?? 0.15);
            for (let x = -span - r() * cell; x < span; x += cell * (0.75 + 0.55 * r())) {
                // (in clumps, with clearings between them where the deck shows; fewer clearings far off)
                const fill = lerp(o.fill[0], o.fill[1], smooth(o.z0, o.z1 * 0.6, z)) + (o.clump ?? 0.5) * P.n2(sdF, x / 6500, z / 5200);
                if (r() > fill) continue;
                // (mostly middling heaps, a few big ones; a big one carries a clump of small ones at its side)
                const h = lerp(o.h[0], o.h[1], Math.pow(r(), 1.7)) * big, w = h * (1.35 + 1.2 * r()), zz = z + (r() - 0.5) * cell * 0.7;
                heaps.push({ x: x + (r() - 0.5) * cell * 0.4, z: zz, w, h, sd: heaps.length });
                if (h > lerp(o.h[0], o.h[1], 0.45) * big && r() < 0.7) for (let k = 0, n = 1 + Math.floor(r() * 3); k < n; k++) {
                    const hh = h * (0.3 + 0.3 * r()), sd = r() < 0.5 ? -1 : 1;
                    heaps.push({ x: x + sd * w * (0.45 + 0.35 * r()), z: zz + (r() - 0.3) * w * 0.6, w: hh * (1.4 + r()), h: hh, sd: heaps.length });
                }
            }
            z += cell * (0.5 + 0.3 * r());
        }
        for (const [x, z, w, h] of o.towers ?? []) heaps.push({ x, z, w, h, sd: 'tw' + x, tower: true });
        heaps.sort((a, b) => b.z - a.z);
        for (const hp of heaps) {
            const drop = (hp.z * hp.z) / (2 * REARTH), p = [c.eye[0] + hp.x, c.eye[1] - Hd + (o.lift ?? 180) - drop, c.eye[2] + hp.z];
            const q = c.pt(p), sc = c.scaleAt(p), W2 = hp.w * sc, H2 = hp.h * sc;
            if (q[0] + W2 * 0.6 < -40 || q[0] - W2 * 0.6 > W + 40 || q[1] - H2 * 1.1 > H + 20 || W2 < 3) continue;
            const az = Math.atan2(hp.x, hp.z) / DEG + azOff, da = Math.abs(((az - SUN.az + 540) % 360) - 180), toSun = 1 - smooth(8, 60, da);
            // (the air between: the horizon's glow paled, so the far heads go light, never brown)
            const hz = mix(dawnAt(az, 2.5), pc('#cbc8da'), 0.55), far = clamp((1 - Math.exp(-hp.z / (o.haze ?? 40000))) * (hp.tower ? 0.5 : 0.8)), mist = o.mist ?? AUR_DECK[3];
            const puffs = pile(W2, H2, 'air/hf/' + o.seed + hp.sd, hp.tower ? { floor: 0.22, wide: 0.3, base: false } : { floor: 0.32, wide: 0.36, base: true, heads: [[(r() - 0.5) * 0.6, 1], [(r() - 0.5) * 1.4, 0.45 + r() * 0.35], [(r() - 0.5) * 1.6, 0.25 + r() * 0.25]] });
            for (const u of puffs) {
                // (the foot in the deck's mist: the lowest fifth goes over to the deck's paint)
                const foot = 1 - smooth(0, 0.28 * H2, -u.y + u.ry * 0.3);
                u.air = mix(hz, mist, foot * (1 - far));
                u.airK = clamp(far + 0.7 * foot * (1 - far));
                u.rim = 0.3 + 0.55 * toSun;
            }
            // (the cloudtops' paints: lilac-grey shade, gold light; the light warmer towards the sun)
            const pal = TOPPAL.map((col, j) => (j < 2 ? col : mix(col, [0, 0, pc('#f0bf98'), pc('#ffd498'), pc('#fff2d6')][j], toSun * 0.6)));
            // (a tall narrow tower's rounds stand out past its width: the box allows for them)
            const bw = W2 * 0.56 + H2 * 0.3, box = { x: -bw, y: -H2 * 1.15, w: bw * 2, h: H2 * 1.4 };
            g.save(); g.translate(q[0], q[1]);
            volume(g, puffs, box, { k: clamp(260 / Math.max(W2, H2), 0.45, 2), L, c: pal, seed: 'air/hf' + hp.sd, h: H2, rim: 0.35, shd: 0.22, th: o.th ?? [0.2, 0.37, 0.53, 0.74] });
            g.restore();
        }
        return heaps.length;
    }
    // the deck under the heaps: stratocumulus in the heaps' shade, lilac-blue, its rolls flat and soft
    const AUR_DECK = ['#636c8f', '#727c9d', '#8891ae', '#9fa5c0', '#b7b9ce'].map(pc);

    // ==================================================================================== AURORA
    // They run towards us from the front at their height, through the aurora's last curtains at
    // sunrise. The curtains are sets/skyev.js's (SkyEv.inside, called with this view's lens: o =
    // VIEWS.aurora.ins); here: the camera in front of them and a little under their eyes (1.1 m
    // over their feet), a 45 mm-equivalent lens (f 1800 on the 1440 frame), the two at 4.6 m (full
    // figure, about 60% of the frame's height); the sky behind them with the sun just risen behind
    // them on the left, out of the frame (its glow and the lens's ghosts in), over a sea of cloud
    // far below (they run 2 km over its tops); their light: the low sun
    // behind them on the left as a rim, the curtains' green and magenta as the fill on their fronts.
    // (The view from an airliner over a stratocumulus deck at sunrise; the aurora's colours as
    // SkyEv has them: NPS «The Colors of the Aurora».)
    VIEWS.aurora = {
        name: 'aurora', bars: [155, 157], world: 'sky', eye: [0, 1.1, 0], yaw: 0, pitch: 0, f: 1800, cy: 500, run: [0, 0, 0], azOff: 186,
        marks: { run: [0.25, 4.6, 0] }, figHaze: 0.03, keyK: 1.15, sea: 2000, deck: 2500,
        ins: { f: 1800, cy: 500, depth: 4.6 },
        wash(t) {
            const k = 1 - smooth(B(155), B(157), t);
            // (capped: as a curtain passes through them it tints their fronts, it never turns a face green)
            if (typeof SkyEv !== 'undefined' && SkyEv.insideLight) { const w = SkyEv.insideLight(t, k, { depth: 4.6 }); return { col: mix(pc(w.col), pc(w.mag), 0.3), k: clamp(0.18 * k + w.a, 0, 0.42) }; }
            return { col: mix(pc('#62cc9c'), pc('#c4609c'), 0.3 + 0.2 * Math.sin(t * 3)), k: 0.3 * k };
        },
    };
    function auroraBack(g, env, t, o) {
        const v = VIEWS.aurora, c = cam('aurora');
        Motion.sprite('air/aurora/sky', { x: -20, y: -20, w: W + 40, h: H + 40 }, env.k, (gg) => {
            // (the sky a little bluer up and away from the sun than the town's dome has it: we are 2 km up)
            const at = (az, el) => { const da = Math.abs(((az - SUN.az + 540) % 360) - 180); return mix(dawnAt(az, el), pc('#9db2cf'), 0.45 * smooth(3, 15, el) * smooth(18, 60, da)); };
            skyPaint(gg, c, v.azOff, { seed: 'aur', clouds: AURORA_CLOUDS, at });
            // the deck far below (its rolls flat, soft and low in contrast), then the heaps standing on
            // it, far to near, with the towers among them; the light from the low sun ahead on the left,
            // kept a little to the side so their faces to us read as vapour, not as a wall of shade
            const L = norm([-0.7, -0.6, -0.42]), box = { x: -20, y: c.cy + 10, w: W + 40, h: H - c.cy + 20 };
            seaOfCloud(gg, c, { H: v.deck, R: 110, d0: 5200, seed: 'air/aur/deck', azOff: v.azOff, pal: AUR_DECK, flat: 2.3, heads: false, L, k: 0.6, haze: 24000, rimK: 0.4, th: [0.2, 0.38, 0.58, 0.82], box });
            heapField(gg, c, { seed: 'aur', z0: 2900, z1: 45000, cell: 1300, fill: [0.42, 0.8], clump: 0.6, h: [260, 1450], Hd: v.deck, azOff: v.azOff, L, towers: AUR_TOWERS });
            seaGlare(gg, c, v.azOff, v.sea);
            P.gouache(gg, 1);
        }).draw(g);
        // the sun: its disc burning through the haze, and its light breathing on the tops (on twos)
        const sp = domePt(c, SUN.az, SUN.el, v.azOff), tw = twos(t), br = 0.92 + 0.08 * Math.sin(tw * 5.3);
        P.glow(g, sp[0], sp[1], 300, 230, pc('#ffd59a'), 0.35 * br, 'screen');
        P.glow(g, sp[0], sp[1], 46, 46, pc('#fff8ea'), 0.95, 'screen');
        P.dab(g, sp[0], sp[1], 26, 26, 0, pc('#fffaf0'));
        if (o.between) o.between(g);
    }
    // the towers of cumulus standing out of the field: [x across, z ahead, w, h] in metres (one on
    // either side of the pair, one small and far on the right)
    const AUR_TOWERS = [[-9400, 26000, 2000, 3300], [5600, 15500, 1500, 3000], [9800, 47000, 2600, 3500]];
    // the far cumulus on the horizon and the high cloud (az, el in the dome; the sun at 158)
    const AURORA_CLOUDS = [
        { kind: 'bar', az: 196, el: 1.2, w: 14, h: 0.7, warm: 0.5 }, { kind: 'bar', az: 214, el: 2.1, w: 10, h: 0.6, warm: 0.3 }, { kind: 'bar', az: 150, el: 1.4, w: 16, h: 0.9, warm: 0.9 },
        { kind: 'bar', az: 170, el: 6.5, w: 12, h: 0.9, warm: 0.8 }, { kind: 'cirrus', az: 176, el: 14, w: 22, h: 4 }, { kind: 'cirrus', az: 152, el: 19, w: 18, h: 3 },
    ];
    // in front of the lens: wisps of cloud streaming past us out of the frame's middle, and the
    // sun's ghosts in the lens (the period's flare: rounds of tint strung through the middle)
    function auroraFore(g, env, t, o) {
        const v = VIEWS.aurora, c = cam('aurora'), tw = twos(t), sp = domePt(c, SUN.az, SUN.el, v.azOff);
        for (let i = 0; i < 6; i++) {
            const ph = (tw - B(155)) * 0.55 + i / 6, u = ph - Math.floor(ph), seed = Math.floor(ph) * 7 + i, rr = P.rng('aw' + seed);
            const ang = rr() * 6.283, dist = 0.08 + 1.2 * u * u, sz = 40 + 900 * u * u;
            const x = W / 2 + Math.cos(ang) * dist * W * 0.7, y = c.cy + 120 + Math.sin(ang) * dist * H * 0.6, a = 0.22 * Math.sin(Math.PI * u) * (0.6 + 0.4 * rr());
            P.glow(g, x, y, sz * (1.4 + rr()), sz * 0.45, mix(pc('#fde3cf'), pc('#c9d4ea'), rr()), a, 'source-over', ang * 0.25);
        }
        const dx = W / 2 - sp[0], dy = H / 2 - sp[1];
        [[0.45, 34, '#a9e8c8', 0.1], [0.8, 18, '#ffd4a0', 0.14], [1.25, 60, '#d9a6d6', 0.07], [1.55, 26, '#bfe9d4', 0.1], [1.9, 90, '#ffe4b8', 0.05]].forEach(([k, R, col, a]) => {
            P.glow(g, sp[0] + dx * k, sp[1] + dy * k, R, R, pc(col), a, 'screen');
            g.save(); g.globalCompositeOperation = 'screen'; g.strokeStyle = css(pc(col), a * 0.8); g.lineWidth = 1.5; g.beginPath(); g.arc(sp[0] + dx * k, sp[1] + dy * k, R * 0.8, 0, 6.283); g.stroke(); g.restore();
        });
    }


    // ==================================================================================== CLOUDTOPS
    // Side-on, at their height, along the top of a bank of cumulus they run on: its billows gold on
    // the faces the low sun finds (behind us on the left), lilac-grey in their shade, rolling past
    // under their feet at running speed; they run along its rim, and past the rim the air drops away
    // to the sea of cloud far below, with the towers of cumulus rising out of it here and there
    // (cumulus congestus at sunrise seen from a mountain or a cockpit: rounded heads, sharp lit
    // edges, soft shaded bellies, the far ones bluer). The camera goes with them (o.z: the run's
    // distance, as the lead's runAt(t).d); the bank's top slides at their speed, the towers slowly,
    // the sea and the sky stay. Air.kick: the wisp a foot tears off the top as it lands.
    VIEWS.cloudtops = {
        name: 'cloudtops', bars: [157, 159], world: 'sky', eye: [-4.5, 1.0, 0], yaw: 90, pitch: 0, f: 1000, cy: 498, run: [0, 0, 1], azOff: 198,
        marks: { run: [0, 0.4, 0] }, sMid: 72, sMar: 10, sea: 1500, figHaze: 0.02,
    };
    const TOPPAL = ['#8a86a2', '#b2a5b8', '#e8c4aa', '#ffd9a4', '#fff4e0'].map(pc);
    // the bank's top under the run line: its billows (world rounds, x across, y up, z along)
    function bankBillows(z0, z1, seed) {
        const r = P.rng(seed), out = [];
        for (let z = z0; z < z1;) {
            const R = 0.45 + 0.75 * r(), rimTop = -0.12 - 0.25 * r() + 0.12 * Math.sin(z * 0.7);
            // the rim's head (they run on it) and the slope down towards us, row by row
            out.push({ c: [0.55 + 0.4 * r(), rimTop - R, z], R });
            for (let k = 1, x = 0.4 - R, y = rimTop - R * 0.4; k < 5; k++) {
                const rr = R * (0.7 + 0.6 * r());
                out.push({ c: [x - rr * 0.5, y - rr * (0.9 + 0.3 * r()), z + (r() - 0.5) * R], R: rr });
                x -= rr * 1.1; y -= rr * (0.55 + 0.3 * r());
            }
            // small heads on the top (the cauliflower)
            for (let k = 0, n = 1 + Math.floor(r() * 3); k < n; k++) { const rr = R * (0.28 + 0.2 * r()); out.push({ c: [0.2 + (r() - 0.5) * R, rimTop - rr * 0.55, z + (r() - 0.5) * R * 1.4], R: rr }); }
            z += R * (1.05 + 0.4 * r());
        }
        // every head carries smaller heads on its upper side, and those smaller still (a cumulus is
        // rounds on rounds: the cauliflower; none of it a smooth ball)
        const n0 = out.length;
        for (let i = 0; i < n0; i++) {
            const b = out[i];
            for (let k = 0, n = 7 + Math.floor(r() * 5); k < n; k++) {
                const a = -Math.PI * (0.04 + 0.92 * ((k + r() * 0.8) / n)), rr = b.R * (0.24 + 0.24 * r()), tz = (r() - 0.5) * 1.2;
                const h = { c: [b.c[0] - Math.abs(Math.cos(tz)) * b.R * 0.35, b.c[1] - Math.sin(a) * b.R * 0.82, b.c[2] + Math.cos(a) * b.R * 0.85], R: rr, wide: 1.15 };
                out.push(h);
                if (rr > 0.22 && r() < 0.7) out.push({ c: [h.c[0] - rr * 0.3, h.c[1] + rr * 0.75, h.c[2] + (r() - 0.5) * rr], R: rr * (0.35 + 0.2 * r()), wide: 1.2 });
            }
        }
        return out;
    }
    function paintRounds(g, c, rounds, box, o = {}) {
        const L = cloudLight(c, o.azOff ?? 0), puffs = [];
        for (const b of rounds) {
            if (c.depth(b.c) < 0.3) continue;
            const q = c.pt(b.c), sc = c.scaleAt(b.c), rx = b.R * sc * (b.wide ?? 1.08), ry = b.R * sc;
            if (q[0] + rx < box.x || q[0] - rx > box.x + box.w || q[1] + ry < box.y || q[1] - ry > box.y + box.h) continue;
            puffs.push({ x: q[0], y: q[1], rx, ry, rz: ry, z: -c.f * Math.log(c.depth(b.c)), c: b.pal ?? o.pal ?? TOPPAL, air: o.air, airK: b.airK ?? o.airK ?? 0, rim: o.rim ?? 0.35, hs: (o.hs ?? 3) * sc });
        }
        if (puffs.length) volume(g, puffs, box, { k: o.k ?? 1, L, c: o.pal ?? TOPPAL, seed: o.seed ?? 'air/rounds', h: o.h ?? 120, rim: o.rim ?? 0.35, shd: 0.2, th: [0.22, 0.4, 0.6, 0.84] });
    }
    // a tower of cumulus (pile()) standing at world point p, w × h metres, lit as the view's sun
    function tower(g, c, p, w, h, seed, o = {}) {
        const q = c.pt(p), sc = c.scaleAt(p), W2 = w * sc, H2 = h * sc;
        if (q[0] + W2 < -200 || q[0] - W2 > W + 200) return;
        const puffs = pile(W2, H2, seed, { floor: 0.25, wide: 0.34, base: false });
        const box = { x: -W2 * 0.6, y: -H2 * 1.15, w: W2 * 1.2, h: H2 * 1.35 };
        for (const u of puffs) { u.air = o.air; u.airK = o.airK ?? 0; }
        g.save(); g.translate(q[0], q[1]);
        volume(g, puffs, box, { k: clamp(300 / Math.max(W2, H2), 0.6, 2), L: cloudLight(c, o.azOff ?? 0), c: o.pal ?? TOPPAL, seed, h: H2, rim: 0.3, shd: 0.22 });
        g.restore();
    }
    // the towers past the rim: [x (m across), z (m along), y of their foot, w, h]
    const CT_TOWERS = [[420, -153, -380, 280, 440], [900, -95, -600, 600, 770], [650, 339, -500, 380, 530], [1400, 264, -800, 800, 910], [320, 261, -300, 160, 280], [1100, -686, -700, 600, 740]];
    function cloudtopsBack(g, env, t, o) {
        const v = VIEWS.cloudtops, s = clamp(runOf('cloudtops', t, o), v.sMid - v.sMar, v.sMid + v.sMar), cm = cam('cloudtops', v.sMid), hz = dawnAt(v.azOff + 90, 0.5);
        // the sky, the far towers on the horizon, the sea of cloud (they are too far to move)
        Motion.sprite('air/cloudtops/sky', { x: -20, y: -20, w: W + 40, h: H + 40 }, env.k, (gg) => {
            skyPaint(gg, cm, v.azOff, { seed: 'ctop', clouds: CT_CLOUDS });
            seaOfCloud(gg, cm, { H: v.sea, R: 90, d0: 1800, seed: 'air/ct/sea', azOff: v.azOff, warm: 0.5, box: { x: -20, y: cm.cy - 30, w: W + 40, h: H - cm.cy + 50 } });
            P.gouache(gg, 1);
        }).draw(g);
        // the towers, sliding slowly (painted with the camera at the shot's middle)
        const tw = strip(env, 'cloudtops/towers', cm, 300, v.sMar, -20, H + 20, (gg) => {
            for (const [x, z, y, w, h] of CT_TOWERS.slice().sort((a, b) => b[0] - a[0])) tower(gg, cm, [x, y + cm.eye[1], cm.eye[2] + z - 40], w, h, 'air/ct/tw' + x, { azOff: v.azOff, air: hz, airK: clamp(x / 1400) });
        });
        slideDraw(g, tw, (v.f * (s - v.sMid)) / 300);
        // the bank's top: the rim they run on and its billows down to us
        const bk = strip(env, 'cloudtops/bank', cm, 4.5, v.sMar, cm.cy + 60, H + 20, (gg, bx) => {
            const zr = zSpan(cm, 6, (bx[2] - bx[0] - W) / 2);
            paintRounds(gg, cm, bankBillows(zr[0] - 2, zr[1] + 2, 'air/ct/bank'), { x: bx[0], y: bx[1], w: bx[2] - bx[0], h: bx[3] - bx[1] }, { azOff: v.azOff, seed: 'air/ct/bank', h: 260, hs: 2 });
        });
        slideDraw(g, bk, (v.f * (s - v.sMid)) / 4.5);
        if (o.between) o.between(g);
    }
    const CT_CLOUDS = [
        { kind: 'heap', az: 280, el: 1.6, w: 9, h: 3.0 }, { kind: 'heap', az: 300, el: 1.2, w: 6, h: 2.2 }, { kind: 'heap', az: 262, el: 1.4, w: 7, h: 2.6, warm: 0.4 },
        { kind: 'bar', az: 292, el: 5, w: 22, h: 1.2 }, { kind: 'cirrus', az: 286, el: 16, w: 30, h: 5 }, { kind: 'cirrus', az: 262, el: 21, w: 24, h: 4 },
    ];
    // the kick: where a foot lands on the cloud's top it tears a wisp off that curls up and back and
    // thins out (screen x, y of the foot, s px a metre, age s since it landed; drawn on twos)
    function kick(g, x, y, s, age, o = {}) {
        if (age < 0 || age > 0.9) return;
        const u = Math.floor(age * 12) / 12 / 0.9, r = P.rng('kick' + (o.seed ?? 0)), back = o.back ?? 1;
        for (let i = 0; i < 7; i++) {
            const a = (r() - 0.5) * 1.4, sp = 0.4 + r() * 0.8, px = x + back * (0.25 + 1.2 * u * sp) * s * (0.6 + Math.cos(a) * 0.4), py = y - (0.08 + 0.55 * Math.sqrt(u) * sp) * s + Math.sin(a) * 0.1 * s;
            const R = (0.1 + 0.25 * u + 0.1 * r()) * s, al = (1 - u) * (0.55 + 0.3 * r());
            // (each tuft a little volume: its shaded belly first, then its lit top, an airbrushed halo)
            P.glow(g, px, py, R * 1.5, R * 0.9, mix(TOPPAL[4], TOPPAL[3], r()), al * 0.5, 'source-over', a * 0.3);
            P.dab(g, px + R * 0.12, py + R * 0.2, R * 0.75, R * 0.5, a * 0.3, TOPPAL[1], { alpha: al * 0.75, seed: 'ks' + i + (o.seed ?? 0) });
            P.dab(g, px - R * 0.06, py - R * 0.08, R * 0.62, R * 0.42, a * 0.3, TOPPAL[r() < 0.5 ? 4 : 3], { alpha: al * 0.95, seed: 'kd' + i + (o.seed ?? 0) });
        }
        // the first drawing: a little crown of spray round the foot
        if (u < 0.2) for (let i = 0; i < 5; i++) { const a = -Math.PI * (0.15 + 0.7 * (i / 4)); P.rule(g, [x + Math.cos(a) * 0.08 * s, y + Math.sin(a) * 0.05 * s], [x + Math.cos(a) * 0.3 * s, y + Math.sin(a) * 0.22 * s], TOPPAL[4], Math.max(1, 0.03 * s), { alpha: 0.8 * (1 - u * 5), taper: true }); }
    }
    function cloudtopsFore(g, env, t, o) {
        const v = VIEWS.cloudtops, c = cam('cloudtops'), s = clamp(runOf('cloudtops', t, o), v.sMid - v.sMar, v.sMid + v.sMar), m = v.marks.run;
        const beat = (B(153) - B(149)) / 16, tw = twos(t), sc = c.scaleAt([m[0], 0, m[1]]);
        // their footfalls (his on the beat, hers half a beat before; she runs half a metre nearer the rim)
        if (o.kicks !== false) for (const [dx, lead, sd] of [[0, 0, 1], [-0.5, 0.5, 2]]) {
            const k0 = Math.floor((tw - B(149)) / beat + lead);
            for (let k = k0 - 1; k <= k0; k++) {
                const t0 = B(149) + (k - lead) * beat, age = tw - t0;
                if (age < 0 || t0 < B(157) - 0.5) continue;
                const foot = c.pt([m[0] + dx * 0.4, -0.12, m[1] + 0.15]), slid = (v.f * SPEED * age) / 4.5;
                kick(g, foot[0] + slid, foot[1], sc, age, { seed: k * 3 + sd });
            }
        }
        // shreds of cloud going past the lens, out of focus
        for (let i = 0; i < 3; i++) {
            const ph = (s * 0.11 + i / 3) % 1, x = -300 + ph * (W + 600), y = H - 80 - i * 90, rr = P.rng('ctf' + i);
            P.glow(g, x, y, 260 + 120 * rr(), 70 + 40 * rr(), TOPPAL[4], 0.18, 'source-over');
        }
    }


    // ==================================================================================== COAST
    // Very wide and very high (1.8 km up): the coast at sunrise as from an aircraft's window. The
    // view's own plan, in metres (x ahead, z to the left: they run screen-left, as in every
    // side-on view): the bay in the foreground and to the left with its islands, the open sea to the
    // horizon on the left; the shore from under us up to the left; the river's mouth in the middle
    // distance with the town round it, small (the river town of the other views: its river, its
    // levees, its railway's viaduct across the plain), the river winding back to the right through
    // flooded rice fields that mirror the sky, the hills behind in layers of haze. The sun just
    // risen ahead on the left, out of the frame: the sea's sheen spreads under it towards the left
    // horizon, the hills' faces turned to it gold, the river and the paddies shining. Under us the
    // last of the sea of cloud breaking up, sliding slowly by (they run 4.8 m/s, 300 m above it).
    // (Looked at: aerial photographs of the Japanese coast at sunrise, e.g. the Sagami bay and the
    // Boso coast from a descending airliner; how a river plain's paddies flash in a low sun.)
    // The two run 22 m ahead of the lens and 0.4 m under it (about 83 px tall: at 60 m they were a
    // speck), their feet on the far hills' haze and their bodies against the bright sky over the
    // horizon; their key kept low (keyK), so they read darker than the sky, with the ring of light
    // under their feet.
    VIEWS.coast = {
        name: 'coast', bars: [159, 161], world: 'sky', eye: [0, 1800, 0], yaw: 90, pitch: -20, f: 1000, cy: 540, run: [0, 0, 1], azOff: 113,
        marks: { run: [22, 1, 1799.6] }, sMid: 88, sMar: 10, figHaze: 0, keyK: 0.7,
    };
    const CO = {
        shore: (x) => -400 + 0.55 * (x - 1500) - 1800 * Math.exp(-(((x - 5600) / 2300) ** 2)) + 1400 * Math.exp(-(((x - 10800) / 1600) ** 2)) + 140 * P.n1(91, x / 700) + 60 * P.n1(92, x / 170),
        mouth: [6200, 0],
        river: null,
        islands: [[3300, 1500, 240, 70], [4400, 2900, 150, 45], [8600, 3600, 460, 160], [12800, 6800, 700, 240], [2500, 2700, 90, 30], [16500, 9800, 900, 300], [9900, 2300, 120, 40]],
        ridges: [{ x: 14500, h: 520, s: 3, span: 2600 }, { x: 21000, h: 900, s: 5, span: 3600 }, { x: 31000, h: 1400, s: 7, span: 5200 }, { x: 48000, h: 2100, s: 9, span: 8000 }],
    };
    CO.mouth[1] = CO.shore(CO.mouth[0]);
    {
        const [mx, mz] = CO.mouth, pts = [];
        const key = [[mx, mz], [6900, mz - 700], [7600, mz - 1400], [8900, mz - 2000], [10400, mz - 2300], [12200, mz - 3300], [14500, mz - 4300], [17000, mz - 5600], [22000, mz - 7400]];
        for (let i = 0; i < key.length - 1; i++) for (let k = 0; k < 12; k++) {
            const u = k / 12, a = key[i], b = key[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / len, nz = (b[0] - a[0]) / len, mw = 0.18 * len * Math.sin(u * Math.PI * 2 + i * 1.7) * (i > 0 ? 1 : 0.3);
            pts.push([lerp(a[0], b[0], u) + nx * mw, lerp(a[1], b[1], u) + nz * mw]);
        }
        pts.push(key[key.length - 1]);
        CO.river = pts;
    }
    // distance from (x, z) to the river's line, and how far up it is (0 at the mouth)
    function riverAt(x, z) {
        let best = 1e9, up = 0, acc = 0;
        const R = CO.river;
        for (let i = 0; i < R.length - 1; i++) {
            const a = R[i], b = R[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz, u = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / L2), px = a[0] + u * dx, pz = a[1] + u * dz, d = Math.hypot(x - px, z - pz);
            if (d < best) { best = d; up = acc + u * Math.sqrt(L2); }
            acc += Math.sqrt(L2);
        }
        return { d: best, up };
    }
    const ridgeY = (Rg, z) => Rg.h * (0.45 + 0.35 * (0.5 + 0.5 * P.n1(Rg.s, z / Rg.span)) + 0.2 * (0.5 + 0.5 * P.n1(Rg.s + 1, z / (Rg.span * 0.27))));
    // the plain and the sea, sampled every q units of the frame (a ray to the ground, the Earth's curve in)
    function coastBed(g, c, azOff, o = {}) {
        const q = 3, x0 = -20, y0 = Math.floor(o.y0 ?? 100), w = Math.ceil((W + 40) / q), h = Math.ceil((H + 20 - y0) / q), cv = document.createElement('canvas');
        cv.width = w; cv.height = h;
        const tg = cv.getContext('2d'), im = tg.createImageData(w, h), d = im.data, sv = sunVec(azOff), Hh = c.eye[1];
        const FIELD = ['#6f7f55', '#7d8a5a', '#8a7f62', '#65775a', '#93896a', '#71815f', '#7a8a62', '#857c5e', '#5f714f'].map(pc), SEA = pc('#3f5a78'), SEAD = pc('#33496a'), SAND = pc('#d8c7a8'), TOWN = pc('#9a948c');
        for (let j = 0, i = 0; j < h; j++) for (let k = 0; k < w; k++, i += 4) {
            const X = x0 + (k + 0.5) * q, Y = y0 + (j + 0.5) * q, r = c.ray(X, Y), dh = Math.hypot(r[0], r[2]), tn = -r[1] / dh;
            const disc = tn * tn - (2 * Hh) / REARTH;
            if (tn <= 0 || disc <= 0) { d[i + 3] = 0; continue; }
            const dist = REARTH * (tn - Math.sqrt(disc)), x = c.eye[0] + (r[0] / dh) * dist, z = c.eye[2] + (r[2] / dh) * dist;
            const az = Math.atan2(r[0], r[2]) / DEG + azOff, el = Math.atan(tn) / DEG, sc = c.f / Math.max(1, dist);
            let col;
            const sh = CO.shore(x), isl = CO.islands.find((I) => Math.hypot(x - I[0], z - I[1]) < I[2] * (1 + 0.25 * P.n1(I[0], Math.atan2(z - I[1], x - I[0]) * 2)));
            if (z > sh && !isl) {
                // the sea: its body, the sky in it (more at a grazing look), the sun's sheen spread by the chop
                const wob = 0.6 * P.n2(13, x / 260, z / 90) + 0.4 * P.n2(14, x / 60, z / 25);
                const F = 0.04 + 0.96 * Math.pow(1 - Math.sin(Math.atan(tn)), 5);
                // (the wind's slicks: long calm streaks that hold more of the sky; the chop between them darker)
                const slick = smooth(0.25, 0.7, P.n2(15, x / 2600, z / 520) + 0.25 * P.n2(16, x / 700, z / 160));
                col = mix(mix(SEA, SEAD, smooth(0, 3000, z - sh) * 0.6 + 0.25 * (1 - slick)), dawnAt(az, el * 0.6 + 2 + wob * 2), clamp(0.16 + F * 1.1 + 0.08 * wob + 0.18 * slick));
                if (z - sh < 400) col = mix(col, pc('#5d7f86'), 0.35 * (1 - (z - sh) / 400));   // (the shallows, greener)
                const rv = [r[0], -r[1], r[2]], ang = Math.acos(clamp(dot(norm(rv), sv), -1, 1)) / DEG;
                col = mix(col, pc('#ffe2b0'), clamp(0.6 * Math.exp(-((ang / 22) ** 2)) * (0.7 + 0.3 * slick) + 0.5 * Math.exp(-((ang / 5) ** 2)) * (0.5 + 0.5 * wob)));
                if (z - sh < 25 + 10 * wob) col = mix(col, pc('#f4efe4'), 0.7);   // (the surf along the shore)
            } else if (isl) {
                const rr = Math.hypot(x - isl[0], z - isl[1]) / isl[2], nrm = norm([(x - isl[0]) / isl[2], 1.2 * (1 - rr) + 0.3, (z - isl[1]) / isl[2]]), lit = Math.max(0, dot(nrm, sv));
                col = mix(mix(pc('#40584a'), pc('#5d6b4a'), 0.5 + 0.5 * P.n2(isl[0], x / 60, z / 60)), pc('#e0b87e'), clamp(lit * 2.2) * 0.7);
                if (rr > 0.9) col = mix(col, pc('#efe8dc'), 0.6);
            } else {
                const rv = riverAt(x, z), rw = 45 + 90 * Math.exp(-rv.up / 1500);
                const tdist = Math.hypot((x - CO.mouth[0]) / 1500, (z - (CO.mouth[1] - 700)) / 1150);
                if (rv.d < rw) {
                    const rvv = [r[0], -r[1], r[2]], ang = Math.acos(clamp(dot(norm(rvv), sv), -1, 1)) / DEG;
                    col = mix(mix(dawnAt(az, el + 3), pc('#f6d6a6'), 0.4), pc('#fff0cc'), clamp(Math.exp(-((ang / 30) ** 2)) * 0.95));
                } else if (rv.d < rw + 30) col = mix(pc('#a7ae84'), pc('#c9c09a'), 0.5);   // (the levees' grass and their crest roads)
                else if (z > sh - 60) col = SAND;
                else if (tdist < 1 + 0.25 * P.n1(5, Math.atan2(z - CO.mouth[1], x - CO.mouth[0]) * 3)) {
                    // the town: blocks of roofs between streets, a glint where a roof turns to the sun
                    const bx = Math.floor(x / 34), bz = Math.floor(z / 26), hsh = P.h1(bx * 7 + 3, bz * 13 + 1);
                    col = hsh < 0.25 ? pc('#5f5f68') : hsh < 0.5 ? pc('#8a6e62') : hsh < 0.8 ? pc('#b6aea2') : pc('#d8cfc0');
                    if ((Math.abs((x % 34 + 34) % 34) < 6 || Math.abs((z % 26 + 26) % 26) < 5)) col = mix(col, pc('#6e6a70'), 0.7);
                    if (hsh > 0.9) col = mix(col, pc('#ffe2b4'), 0.85);   // (a roof turned to the sun)
                    col = mix(col, pc('#c9b9b0'), 0.25 * smooth(0.6, 1, tdist));   // (the mist round its edge)
                } else {
                    // the paddies: a patchwork of fields, a third of them flooded (they hold the sky)
                    const u = x * 0.86 + z * 0.5, fi = Math.floor(u / 110), v = -x * 0.5 + z * 0.86 + P.h1(fi, 9) * 70, fj = Math.floor(v / (55 + 40 * P.h1(fi, 4))), hh = P.h1(fi * 31 + 5, fj * 17 + 3);
                    const vi = Math.floor(x / 650), vj = Math.floor(z / 650), vh = P.h1(vi * 5 + 1, vj * 9 + 2), vd = Math.hypot(x - (vi + 0.5) * 650, z - (vj + 0.5) * 650);
                    if (vh < 0.22 && vd < 110 + 60 * P.h1(vi, vj)) {   // a village: its roofs in their trees
                        const hv = P.h1(Math.floor(x / 18) * 3, Math.floor(z / 14) * 7);
                        col = hv < 0.35 ? pc('#3f5243') : hv < 0.6 ? pc('#6c6366') : hv < 0.92 ? pc('#a89c90') : pc('#ffdcb0');
                    } else if (hh < 0.2) {
                        const rvv = [r[0], -r[1], r[2]], ang = Math.acos(clamp(dot(norm(rvv), sv), -1, 1)) / DEG;
                        col = mix(mix(mix(dawnAt(az, el + 4), pc('#c9b39a'), 0.35), FIELD[0], 0.42), pc('#ffdcaa'), clamp(Math.exp(-((ang / 18) ** 2)) * 0.8));
                    } else col = mix(FIELD[Math.floor(hh * 977) % FIELD.length], FIELD[Math.floor(hh * 131) % FIELD.length], 0.5 + 0.5 * P.n2(3, x / 40, z / 40));
                    const fv = v / (55 + 40 * P.h1(fi, 4)), edge = Math.min((u / 110 - fi), 1 - (u / 110 - fi)) * 110 < 4 || Math.min(fv - fj, 1 - (fv - fj)) * 60 < 3;
                    if (edge && sc > 0.08) col = mix(col, P.h1(fi, fj * 3) < 0.15 ? pc('#33473a') : pc('#4f5a44'), 0.5);   // (the dikes, some with a line of trees)
                    col = mix(col, mix(SHADE_T, FIELD[1], 0.4), 0.18);
                }
            }
            // the air: to the horizon's colour
            col = mix(col, dawnAt(az, 0.3), clamp((1 - Math.exp(-dist / 26000)) * 1.02));
            d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255;
        }
        tg.putImageData(im, 0, 0);
        g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
        g.drawImage(cv, x0, y0, w * q, h * q);
    }
    // the hills: ridges standing on the plain, far to near, each hazier than the one before it
    function coastRidges(g, c, azOff) {
        const sv = sunVec(azOff);
        CO.ridges.slice().reverse().forEach((Rg, li) => {
            const pts = [], zs = [];
            const half = Rg.x * 0.95;
            for (let z = -half; z <= half; z += Rg.span / 22) {
                if (z > CO.shore(Rg.x) - 400) break;
                const drop = (Rg.x * Rg.x) / (2 * REARTH);
                pts.push(c.pt([Rg.x, ridgeY(Rg, z) * smooth(CO.shore(Rg.x) - 300, CO.shore(Rg.x) - 4000, z) - drop, z])); zs.push(z);
            }
            if (pts.length < 3) return;
            const base = c.pt([Rg.x, -(Rg.x * Rg.x) / (2 * REARTH) - 40, zs[zs.length - 1]]), base0 = c.pt([Rg.x, -(Rg.x * Rg.x) / (2 * REARTH) - 40, zs[0]]);
            const poly = pts.concat([[base[0], base[1] + 6], [base0[0], base0[1] + 6]]);
            const az = 90 + azOff, air = clamp(1 - Math.exp(-Rg.x / 24000)), body = mix(pc('#44544f'), dawnAt(az, 0.6), air), lo = mix(body, dawnAt(az, 0.1), 0.45);
            P.grade(g, poly, [0, Math.min(...pts.map((p) => p[1]))], [0, base[1]], [tone(body, -0.02), body, lo], { seed: 'cr' + li, wob: 0.3, dir: 0.1, streak: 0.5 });
            // the faces turned to the sun (to the left, ahead): gold along the ridge where it falls leftwards
            g.save(); P.path(g, poly); g.clip();
            for (let i = 0; i < pts.length - 1; i++) {
                const a = pts[i], b = pts[i + 1];
                if (a[1] > b[1] + 0.2) { const gl = mix(body, GOLD, 0.55 * (1 - air * 0.6)); P.rule(g, [a[0], a[1] + 1.5], [b[0], b[1] + 1.5], gl, 2.4, { alpha: 0.75, seed: i + li * 50 }); P.dab(g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 7, Math.abs(b[0] - a[0]) * 0.45 + 2, 5, 0, gl, { alpha: 0.3 }); }
            }
            // the mist lying in its feet
            P.glow(g, (base[0] + base0[0]) / 2, base[1] - 4, W * 0.7, 26, dawnAt(az, 0.4), 0.55, 'source-over');
            g.restore();
        });
    }
    // the town's lines over the bed: the levees along the river, the viaduct across the plain, a road along the shore
    function coastLines(g, c, azOff) {
        const T = tools(g, c, [-40, 0, W + 40, H + 40]);
        const R = CO.river;
        for (const side of [-1, 1]) {
            const pts = [];
            for (let i = 0; i < 40 && i < R.length - 1; i++) { const a = R[i], b = R[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / len, nz = (b[0] - a[0]) / len, rw = 30 + 70 * Math.exp(-(i * 120) / 1500) + 25; pts.push(c.pt([a[0] + nx * rw * side, 4, a[1] + nz * rw * side])); }
            P.stroke(g, pts, 1.6, mix(pc('#9aa47c'), GOLD, 0.3), { alpha: 0.8, seed: 'lev' + side, t0: 0, t1: 0 });
        }
        // the railway on its viaduct, a straight line across the plain through the town
        const ry = (x) => CO.mouth[1] - 900 + (x - CO.mouth[0]) * -0.15;
        // (only where it is over the land: out at sea it would be a scratch across the water)
        for (let x = 2500, run = []; x <= 14000; x += 100) {
            const land = ry(x) < CO.shore(x) - 80;
            if (land) run.push(c.pt([x, 8, ry(x)]));
            if ((!land || x + 100 > 14000) && run.length > 1) { P.stroke(g, run, 1.4, pc('#cfc6b6'), { alpha: 0.8, seed: 'rail' + x, t0: 0, t1: 0 }); run = []; }
            else if (!land) run = [];
        }
        // the coast road along the shore
        const rp = [];
        for (let x = 1700; x < 16000; x += 150) rp.push(c.pt([x, 1, CO.shore(x) - 160]));
        P.stroke(g, rp, 1.1, pc('#b8ae9e'), { alpha: 0.7, seed: 'croad', t0: 0, t1: 0 });
        // the breakwater and the harbour at the mouth, a lighthouse's white dot
        const [mx, mz] = CO.mouth;
        T.R([mx - 300, 3, mz + 40], [mx - 120, 3, mz + 420], pc('#e6e0d4'), 1.6, { taper: false });
        T.R([mx + 260, 3, mz + 30], [mx + 60, 3, mz + 380], pc('#e6e0d4'), 1.6, { taper: false });
        const lh = c.pt([mx - 120, 12, mz + 420]); P.dab(g, lh[0], lh[1], 1.6, 2.2, 0, pc('#fbf6ec'));
        // the sea's ripples: short strokes lighter (the sky higher up in them) and darker, finer far off
        {
            const r = P.rng('co/rip'), sv = sunVec(azOff);
            for (let i = 0; i < 2600; i++) {
                const X = r() * W, Y = c.cy - c.f * Math.tan(-VIEWS.coast.pitch * DEG) + 6 + r() * (H - 160), ry = c.ray(X, Y);
                if (ry[1] >= -1e-3) continue;
                const t = -c.eye[1] / ry[1], x = c.eye[0] + ry[0] * t, z = c.eye[2] + ry[2] * t;
                if (z < CO.shore(x) + 30 || CO.islands.some((I) => Math.hypot(x - I[0], z - I[1]) < I[2] * 1.3)) continue;
                const sc = c.f / t, len = clamp(sc * (20 + r() * 50), 2, 40), up = r() < 0.55, az = Math.atan2(ry[0], ry[2]) / DEG + azOff;
                const col = up ? mix(dawnAt(az, 12 + r() * 20), pc('#ffe6c0'), 0.2) : pc('#2f4362');
                P.rule(g, [X - len / 2, Y], [X + len / 2, Y + (r() - 0.5) * 0.5], col, clamp(sc * 3, 0.6, 2.2), { alpha: (up ? 0.45 : 0.35) * (1 - clamp(t / 30000)), dry: 0.3, seed: i });
            }
        }
        // islands: wooded cones in contour layers, lit on the sun's side (ahead, left), rock and surf at the waterline
        const svh = norm([sunVec(azOff)[0], 0, sunVec(azOff)[2]]);
        for (const I of CO.islands) {
            const s0 = c.scaleAt([I[0], 0, I[1]]);
            if (I[2] * s0 < 2) continue;
            const air = clamp(1 - Math.exp(-I[0] / 26000)), hz = dawnAt(90 + azOff, 0.6), ring = (k, y, sh = [0, 0]) => {
                const out = [];
                for (let a = 0; a < 6.2832; a += 0.2) { const w = 1 + 0.22 * P.n1(I[0], a * 2); out.push(c.pt([I[0] + Math.cos(a) * I[2] * k * w + sh[0], y, I[1] + Math.sin(a) * I[2] * k * w + sh[1]])); }
                return out;
            };
            // the surf, then the rock, then the woods ring on ring up to the top
            P.path(g, ring(1.12, 0)); g.fillStyle = css(mix(pc('#e9ece6'), hz, air), 0.55); g.fill();
            P.path(g, ring(1.0, 0)); g.fillStyle = css(mix(pc('#8c7f6e'), hz, air)); g.fill();
            for (let k = 0; k < 6; k++) {
                const kk = 0.96 - k * 0.15, y = I[3] * (1 - kk * kk) + 4, base = mix(mix(pc('#2f4638'), pc('#41573f'), k / 6), hz, air);
                const pts = ring(kk, y);
                P.path(g, pts); g.fillStyle = css(base); g.fill();
                g.save(); P.path(g, pts); g.clip();
                const lit = ring(kk, y, [svh[0] * I[2] * 0.35, svh[2] * I[2] * 0.35]);
                g.globalCompositeOperation = 'source-atop';
                P.path(g, ring(kk, y).map((p, i) => [p[0] * 2 - lit[i][0], p[1] * 2 - lit[i][1]]));
                g.fillStyle = css(mix(mix(pc('#c7a26b'), pc('#8f9a5c'), 0.3), hz, air), 0.85); g.fill('evenodd');
                g.restore();
            }
        }
    }
    // the clouds under us: the sea of cloud breaking up into heaps 300 m under them, sliding by
    const CO_PUFFS = (() => {
        const r = P.rng('air/co/puffs'), out = [];
        for (let i = 0; out.length < 11 && i < 200; i++) {
            const x = 1600 + r() * 3600, z = (r() - 0.5) * 5200, y = 850 + r() * 250, t = (1800 - y) / 1800;
            if (Math.hypot(x - 6200 * t, z - 505 * t) < 900 + 500 * t) continue;   // (keep the town and the mouth clear)
            out.push([x, z, y, 35 + r() * 70]);
        }
        return out;
    })();
    function coastBack(g, env, t, o) {
        const v = VIEWS.coast, s = clamp(runOf('coast', t, o), v.sMid - v.sMar, v.sMid + v.sMar), cm = cam('coast', v.sMid);
        Motion.sprite('air/coast/all', { x: -20, y: -20, w: W + 40, h: H + 40 }, env.k, (gg) => {
            const hz = cm.cy - cm.f * Math.tan((Math.atan(Math.sqrt((2 * cm.eye[1]) / REARTH)) - v.pitch * DEG * -1) * -1);
            skyPaint(gg, cm, v.azOff, { seed: 'coast', clouds: CO_CLOUDS, y1: H * 0.45 });
            coastBed(gg, cm, v.azOff, { y0: 60 });
            coastRidges(gg, cm, v.azOff);
            coastLines(gg, cm, v.azOff);
            P.gouache(gg, 1);
        }).draw(g);
        // the heaps under us (painted once at the shot's middle; they are near enough to slide)
        const sp = strip(env, 'coast/puffs', cm, 1800, v.sMar, 0, H + 20, (gg, bx) => {
            for (const [x, z, y, R] of CO_PUFFS.slice().sort((a, b) => b[0] - a[0])) {
                const rounds = [], r = P.rng('cop' + x);
                for (let k = 0; k < 9; k++) rounds.push({ c: [x + (r() - 0.5) * R, y + r() * R * 0.5, cm.eye[2] + z + (r() - 0.5) * R * 2.2], R: R * (0.35 + 0.35 * r()), wide: 1.2 });
                for (let k = 0; k < 7; k++) rounds.push({ c: [x - R * 0.2 + (r() - 0.5) * R, y + R * 0.6 + r() * R * 0.25, cm.eye[2] + z + (r() - 0.5) * R * 1.6], R: R * (0.18 + 0.15 * r()), wide: 1.15 });
                paintRounds(gg, cm, rounds, { x: bx[0], y: bx[1], w: bx[2] - bx[0], h: bx[3] - bx[1] }, { azOff: v.azOff, seed: 'cop' + x, h: 160, hs: R * 0.02, pal: TOPPAL, rim: 0.5 });
            }
        });
        slideDraw(g, sp, (v.f * (s - v.sMid)) / 1800);
        coastLive(g, t, cm, v);
        if (o.between) o.between(g);
    }
    const CO_CLOUDS = [{ kind: 'bar', az: 150, el: 2.2, w: 26, h: 1.4, warm: 0.9 }, { kind: 'bar', az: 205, el: 1.2, w: 24, h: 1.0, warm: 0.3 }, { kind: 'cirrus', az: 190, el: 10, w: 30, h: 4 }, { kind: 'heap', az: 230, el: 1.0, w: 6, h: 2 }];
    // boats on the bay drawing their wakes (moving: the second thing that moves), gulls far under us
    function coastLive(g, t, c, v) {
        const tw = twos(t);
        [[2600, -100, 0.9, 6], [4200, 1200, -0.6, 4], [7100, 900, 1.2, 8], [3600, 600, 0.4, 3]].forEach(([x, z, dir, spd], i) => {
            const zz = z + (tw - B(159)) * spd * 5 * Math.sign(dir), p = [x + (tw - B(159)) * spd * 3 * dir, 0, zz], q = c.pt(p), sc = c.scaleAt(p);
            if (z > CO.shore(x) + 100 || true) {
                // its wake: a V opening behind it, 120 m long
                const back = c.pt([p[0] - 120 * dir * 0.5, 0, zz - 120 * Math.sign(dir)]), vx = back[0] - q[0], vy = back[1] - q[1], vl = Math.hypot(vx, vy) || 1;
                for (const sd of [-1, 1]) P.rule(g, q, [back[0] + (sd * -vy / vl) * vl * 0.3, back[1] + (sd * vx / vl) * vl * 0.3], pc('#e9eef0'), 0.8, { alpha: 0.55, taper: true });
                P.rule(g, q, back, pc('#dfe8ea'), 1.2, { alpha: 0.4, taper: true });
                P.dab(g, q[0], q[1], Math.max(1.4, sc * 14), Math.max(1, sc * 5), Math.atan2(vy, vx), pc('#f4f1ea'));
            }
        });
    }


    // ==================================================================================== CURVE
    // The curve of the world: so high (600 km) that the Earth is a body under them, its limb a
    // great arc across the frame. The sun out of the frame on the right and a little behind, low:
    // the sunlit side on the right (the ocean's blue, the land, the cloud in swirls and bands), the
    // terminator crossing the disc (warm along it: the last of the dawn), the night side on the left
    // with the cities' lights strung along the coasts; the atmosphere a thin line of blue along the
    // limb, orange where the terminator meets it, the night's airglow a faint green line over the
    // dark limb; black above with the stars. (Looked at: the ISS crews' photographs of orbital
    // sunrise and of city lights along the terminator; NASA's Earth Observatory «Black Marble».)
    // o.push 0…1 (default: from bar 161 to 163): the slow push-in, a zoom of the whole painting
    // about the runners' middle (the lead may scale the figures by VIEWS.curve.zoom(t) to go with it).
    VIEWS.curve = {
        name: 'curve', bars: [161, 163], world: 'space', eye: [0, 6e5, 0], yaw: 90, pitch: -17, roll: -6, f: 1250, cy: 540, run: [0, 0, 1], azOff: 0,
        marks: { run: [7, 0, 6e5 - 0.95] }, sun: norm([-0.3, 0.1, -0.95]), keyK: 1.1,
        wash: () => ({ col: pc('#5d7fb6'), k: 0.22 }),
        zoom: (t, o = {}) => 1 + 0.16 * (o.push ?? smooth(B(161), B(163), t)),
    };
    const sunDirOf = (view) => VIEWS[view]?.sun ?? sunVec((VIEWS[view] ?? {}).azOff ?? 0);
    function noise3(n, k, s0) { return (P.n2(s0, n[0] * k, n[1] * k) + P.n2(s0 + 1, n[1] * k + 3.1, n[2] * k) + P.n2(s0 + 2, n[2] * k + 7.3, n[0] * k)) / 3; }
    // the Earth's face at unit normal n (a frame turned so the camera is over the middle latitudes)
    function earthAt(n) {
        const m = [n[0] * 0.8 - n[1] * 0.6, n[0] * 0.6 + n[1] * 0.8, n[2]];
        // (the visible cap is about 0.3 across in n: features from a continent down to a few km)
        const landN = noise3(m, 14, 41) + 0.5 * noise3(m, 38, 44) + 0.28 * noise3(m, 100, 47) + 0.15 * noise3(m, 260, 48) + 0.08 * noise3(m, 700, 49);
        const land = landN > 0.08, coast = Math.abs(landN - 0.08);
        // (cloud: fronts in long bands, cells and streets of small cumulus over the sea)
        const band = Math.sin(m[1] * 60 + m[2] * 25 + noise3(m, 18, 67) * 7), cells = noise3(m, 420, 69) + 0.5 * noise3(m, 1100, 70);
        const cloud = clamp(smooth(0.15, 0.5, noise3(m, 26, 61) + 0.5 * noise3(m, 70, 64) + 0.3 * noise3(m, 190, 65) + 0.3 * band) + 0.6 * smooth(0.2, 0.55, cells) * smooth(-0.3, 0.3, band) * (land ? 0.4 : 1));
        return { land, coast, cloud, landN, m };
    }
    function planetPaint(g, c, v, o = {}) {
        const q = o.q ?? 2, x0 = -20, y0 = -20, w = Math.ceil((W + 40) / q), h = Math.ceil((H + 40) / q), cv = document.createElement('canvas');
        cv.width = w; cv.height = h;
        const tg = cv.getContext('2d'), im = tg.createImageData(w, h), d = im.data, sv = v.sun, A = c.eye[1], ocY = A + REARTH;
        const OCEAN = pc('#1d4a86'), OCEAN2 = pc('#2f6aa8'), LAND = pc('#6c7a4c'), DESERT = pc('#a58f68'), CLOUD = pc('#f1efe9'), NIGHT = pc('#0a1326'), DUSK = pc('#ff9a5c'), SKYB = pc('#04060d');
        const ATM = pc('#74abff'), ATMD = pc('#ff8c4c'), ATMN = pc('#1b2f66'), GLOWG = pc('#58cf8f');
        for (let j = 0, i = 0; j < h; j++) for (let k = 0; k < w; k++, i += 4) {
            const X = x0 + (k + 0.5) * q, Y = y0 + (j + 0.5) * q, r = c.ray(X, Y), b = ocY * r[1], cc = ocY * ocY - REARTH * REARTH, disc = b * b - cc;
            let col;
            // the atmosphere along the ray: its closest approach to the ground, and whether that is in the sun
            const tc = Math.max(0, -b), pc0 = [r[0] * tc, ocY + r[1] * tc, r[2] * tc], dm = Math.hypot(pc0[0], pc0[1], pc0[2]), hh = dm - REARTH, nc = sc3(pc0, 1 / dm), ns = dot(nc, sv);
            if (disc > 0 && -b - Math.sqrt(disc) > 0) {
                const t = -b - Math.sqrt(disc), p = [r[0] * t, ocY + r[1] * t, r[2] * t], n = sc3(p, 1 / REARTH), mu = dot(n, sv), E = earthAt(n), view = -dot(n, r);
                const day = smooth(-0.02, 0.3, mu);
                let surf = E.land ? mix(LAND, DESERT, smooth(0.2, 0.45, E.landN)) : mix(OCEAN, OCEAN2, smooth(0, 0.12, -E.coast + 0.12) * 0.5);
                if (!E.land) { const rf = sub(sc3(n, 2 * dot(n, sv)), sv), gl = Math.pow(Math.max(0, -dot(rf, r)), 60); surf = mix(surf, pc('#fff1d6'), gl * 0.8 * day); }   // (the sun's glint on the ocean)
                surf = mix(surf, CLOUD, E.cloud * 0.92);
                surf = mix(surf, mix(ATM, pc('#cfe2ff'), 0.3), 0.55 * Math.pow(1 - view, 2.2));   // (the air seen slant towards the limb)
                col = mix(mix(NIGHT, mix(NIGHT, CLOUD, 0.08), E.cloud), mul(surf, 0.55 + 0.45 * day), day);
                col = mix(col, DUSK, 0.7 * Math.exp(-(((mu - 0.025) / 0.045) ** 2)) * (0.55 + 0.45 * E.cloud));   // (the terminator: the dawn's band)
                col = mix(col, mix(ATMN, ATM, smooth(-0.1, 0.2, mu)), 0.5 * Math.pow(1 - view, 6));
            } else {
                col = SKYB;
                if (hh < 260000 && -b > 0) {
                    const k = Math.exp(-Math.max(0, hh) / 26000), dayK = smooth(-0.12, 0.25, ns), duskK = Math.exp(-(((ns - 0.02) / 0.09) ** 2));
                    let a = mix(ATMN, ATM, dayK);
                    a = mix(a, ATMD, duskK * 0.8);
                    col = mix(col, a, clamp(k * (0.35 + 0.65 * Math.max(dayK, duskK * 0.9))));
                    col = mix(col, GLOWG, 0.35 * Math.exp(-(((hh - 95000) / 9000) ** 2)) * (1 - dayK));   // (the airglow over the night)
                }
            }
            d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255;
        }
        tg.putImageData(im, 0, 0);
        g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
        g.drawImage(cv, x0, y0, w * q, h * q);
        // the stars (only where it is black), the bright ones with their cross
        const r = P.rng('air/stars');
        for (let i = 0; i < 900; i++) {
            const X = r() * W, Y = r() * H, ry = c.ray(X, Y), b = ocY * ry[1], disc = b * b - (ocY * ocY - REARTH * REARTH), tc = Math.max(0, -b), dm = Math.hypot(ry[0] * tc, ocY + ry[1] * tc, ry[2] * tc);
            if ((disc > 0 && -b > 0) || dm - REARTH < 180000) continue;
            const m = r(), sz = 0.5 + m * m * 1.8, col = mix(pc('#dfe7ff'), pc('#ffe9cf'), r());
            P.dab(g, X, Y, sz, sz, 0, col, { alpha: 0.5 + 0.5 * m });
            if (m > 0.93) { P.glow(g, X, Y, sz * 5, sz * 5, col, 0.35, 'screen'); P.rule(g, [X - sz * 6, Y], [X + sz * 6, Y], col, 0.7, { alpha: 0.6, taper: true }); P.rule(g, [X, Y - sz * 6], [X, Y + sz * 6], col, 0.7, { alpha: 0.6, taper: true }); }
        }
        // the cities' lights on the night side: strung along the coasts, thicker in clusters
        for (let i = 0; i < 40000; i++) {
            const X = r() * W, Y = r() * H, ry = c.ray(X, Y), b = ocY * ry[1], disc = b * b - (ocY * ocY - REARTH * REARTH);
            if (!(disc > 0 && -b - Math.sqrt(disc) > 0)) continue;
            const t = -b - Math.sqrt(disc), n = sc3([ry[0] * t, ocY + ry[1] * t, ry[2] * t], 1 / REARTH), mu = dot(n, sv);
            if (mu > 0.02) continue;
            const E = earthAt(n);
            if (!E.land) continue;
            const cl = noise3(E.m, 160, 81) + 0.5 * noise3(E.m, 500, 82), p = smooth(0.05, 0.0, E.coast) * 0.6 + smooth(0.15, 0.5, cl) * 0.7;
            if (r() > p) continue;
            const night = smooth(0.02, -0.08, mu), br = (0.45 + 0.55 * r()) * night * (1 - E.cloud * 0.7), sz = 0.8 + 1.5 * r() * br;
            P.dab(g, X, Y, sz, sz * 0.8, 0, mix(pc('#ffb35c'), pc('#fff0c8'), r() * br), { alpha: clamp(br * 1.4) });
            if (br > 0.6 && r() < 0.35) P.glow(g, X, Y, 9, 7, pc('#ffb760'), 0.35 * br, 'screen');
        }
    }
    function curveBack(g, env, t, o) {
        const v = VIEWS.curve, c = cam('curve'), z = v.zoom(t, o), m = v.marks.run, mid = c.pt([m[0], m[2] + 0.8, m[1]]);
        const sp = Motion.sprite('air/curve/all', { x: -20, y: -20, w: W + 40, h: H + 40 }, env.k * 1.2, (gg) => { planetPaint(gg, c, v, { q: 1.6 }); P.gouache(gg, 0.6); });
        g.save();
        g.translate(mid[0], mid[1]); g.scale(z, z); g.translate(-mid[0], -mid[1]);
        sp.draw(g);
        curveLive(g, t, c, v);
        g.restore();
        if (o.between) o.between(g);
    }
    // what moves: a meteor burning through the night's air, the stars' twinkle, the sun's glare on the right
    function curveLive(g, t, c, v) {
        const tw = twos(t), r = P.rng('air/tw' + Math.floor(tw * 12));
        for (let i = 0; i < 14; i++) { const X = r() * W, Y = r() * H * 0.4; P.glow(g, X, Y, 4, 4, pc('#e8eeff'), 0.4 * r(), 'screen'); }
        const u = (tw - B(161.6)) / 0.6;
        if (u > 0 && u < 1) {
            const a = [380, 690], b2 = [120, 760], hx = lerp(a[0], b2[0], u), hy = lerp(a[1], b2[1], u), tx = lerp(a[0], b2[0], Math.max(0, u - 0.35)), ty = lerp(a[1], b2[1], Math.max(0, u - 0.35));
            P.rule(g, [tx, ty], [hx, hy], pc('#d9ffe6'), 1.6, { alpha: 0.8 * Math.sin(Math.PI * u), taper: true, dry: 0 });
            P.glow(g, hx, hy, 6, 6, pc('#f2fff6'), 0.8 * Math.sin(Math.PI * u), 'screen');
        }
        const sx = c.pt(add(c.eye, sc3(v.sun, 1e9)));
        P.glow(g, W + 60, clamp(sx[1], 100, H - 100), 420, 420, pc('#ffe2b8'), 0.35 + 0.04 * Math.sin(tw * 6), 'screen');
    }


    // ==================================================================================== MORNING
    // The morning sky (bars 163–165 behind the laughs and the white; the outro's last shot, 181–185):
    // from the ground by the store, looking up and away from the sun (it is on the right, low): the
    // clear blue of the morning high up, paler and warmer down to the roofs, a few small fair-weather
    // cumulus drifting with the wind, combed cirrus high up, a line of birds; and one small round
    // cloud going away. Painted as the period painted a tilt: one tall background slid up the frame
    // (o.rise 0…1: from the roofs' tops and their wires at the frame's foot up into the open sky);
    // without o.rise the camera looks up into the open sky. o.soft: the sky out of focus (behind a
    // close-up). o.cloud: { away 0…1 (the round cloud going away: smaller, hazier, higher) } or
    // { x, y, R } (where it is on the frame, R its radius) or false (no round cloud).
    VIEWS.morning = { name: 'morning', bars: [163, 165], world: 'road', eye: [0, 1.6, 0], yaw: 0, pitch: 40, f: 1000, cy: 540, azOff: 72, run: [0, 0, 0], marks: { run: [0, 6, 0] } };
    // a camera that maps directions linearly in angle (a pan background: straight up the frame is up the sky)
    function panoCam(azView, f, cx = W / 2, cy = H / 2) {
        const dirOf = (X, Y) => { const az = azView * DEG + (X - cx) / f, el = (cy - Y) / f; return [Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)]; };
        const E = [0, 0, 0];
        const pt = (p) => { const d = norm(sub(p, E)), az = Math.atan2(d[0], d[2]) - azView * DEG, el = Math.asin(clamp(d[1], -1, 1)); const a = ((az + Math.PI * 3) % (Math.PI * 2)) - Math.PI; return [cx + a * f, cy - el * f]; };
        return { eye: E, F: f, f, cx, cy, ray: dirOf, pt, depth: (p) => { const d = norm(sub(p, E)); return Math.cos(Math.atan2(d[0], d[2]) - azView * DEG) > 0 ? 1 : -1; }, scaleAt: (p) => f / Math.max(1e-3, Math.hypot(...sub(p, E))), up: [0, 1, 0], right: [Math.cos(azView * DEG), 0, -Math.sin(azView * DEG)], fwd: [Math.sin(azView * DEG), 0, Math.cos(azView * DEG)] };
    }
    const MN = { top: -740, bot: 1000 };
    const MORN_CLOUDS = [
        { kind: 'cirrus', az: 64, el: 56, w: 22, h: 3 }, { kind: 'cirrus', az: 98, el: 47, w: 16, h: 2.4 },
        { kind: 'bar', az: 30, el: 6, w: 22, h: 1.2 }, { kind: 'bar', az: 110, el: 4.5, w: 18, h: 1.0, warm: 0.5 },
    ];
    // the small heaps that drift (each its own sprite, moved by the wind): az, el, w, h (degrees)
    const MORN_HEAPS = [[50, 22, 7, 2.6], [84, 30, 5, 2.0], [104, 16, 8, 2.8], [66, 12, 6, 2.2], [34, 40, 4, 1.6]];
    function morningPaint(gg, c, o) {
        const v = VIEWS.morning;
        // the morning a little later than the run's: the sky higher and bluer overhead
        const at = (az, el) => mix(dawnAt(az, el), pc('#6f9cd0'), 0.35 * smooth(10, 50, el));
        domeBed(gg, c, { azOff: 0, x0: -40, y0: MN.top - 40, x1: W + 40, y1: MN.bot + 40, seed: 'morning', at });
        MORN_CLOUDS.forEach((q, i) => domeCloud(gg, c, q, 0, 'air/mn/' + i));
        // the moon still up in the day (a waning gibbous sets west-north-west in the morning, the way
        // we look): pale, the sky's blue through it, lit on the right where the sun is, its seas faint
        {
            const m = c.pt([Math.sin(50 * DEG) * Math.cos(54 * DEG), Math.sin(54 * DEG), Math.cos(50 * DEG) * Math.cos(54 * DEG)]), R = 15, sky = at(50, 54);
            gg.save();
            gg.beginPath(); gg.arc(m[0], m[1], R, 0, 6.283); gg.clip();
            gg.fillStyle = css(mix(sky, pc('#f4f1ea'), 0.62)); gg.fillRect(m[0] - R, m[1] - R, 2 * R, 2 * R);
            for (const [dx, dy, rx, ry] of [[-3, -4, 6, 4], [3, 2, 4, 5], [-5, 5, 3, 3], [5, -6, 3, 2]]) P.dab(gg, m[0] + dx, m[1] + dy, rx * 2, ry * 2, 0.3, mix(sky, pc('#cdd2d8'), 0.5), { alpha: 0.6, seed: 'mare' + dx });
            // (the dark part, the sky's own blue: the crescent between the left limb and the terminator)
            gg.fillStyle = css(sky, 0.82);
            gg.beginPath(); gg.arc(m[0], m[1], R + 1, -Math.PI / 2, Math.PI / 2, true); gg.ellipse(m[0], m[1], R * 0.42, R + 1, 0, Math.PI / 2, -Math.PI / 2, false); gg.closePath(); gg.fill();
            gg.restore();
        }
        // birds: a loose line of them far off, crossing
        if (!o.soft) {
            // the town at the frame's foot while the camera is still low (morningTown), then the
            // pole and the wires that cross the sky the camera tilts up into
            morningTown(gg);
            const yH = c.cy, WL = pc('#e7b98c');
            // the pole at the right (a concrete one, tapering, in the shade with the sun along its right
            // edge): its step bolts, the number plate, the crossarm and its insulators, the transformer
            // can on its bracket with its three bushings and the drops, a wire's yellow guard sleeve
            const PX = 1188, top = yH - 262, bot = MN.bot + 40, PD = pc('#86828b'), PL = mix(WL, pc('#c9c2c4'), 0.3), ink = pc('#3b3a42');
            const half = (y) => lerp(7, 15, (y - top) / (bot - top));
            P.area(gg, [[PX - 7, top], [PX + 7, top], [PX + 15, bot], [PX - 15, bot]], PD, { seed: 'mpole', wob: 0.1, flat: true });
            P.area(gg, [[PX + 3, top], [PX + 7, top], [PX + 15, bot], [PX + 7, bot]], PL, { seed: 'mpolel', wob: 0.1, flat: true });
            P.rule(gg, [PX - 6, top + 4], [PX - 13, bot], tone(PD, -0.08), 2, { taper: false, alpha: 0.6 });
            for (let y = top + 60; y < bot; y += 120) P.rule(gg, [PX - half(y), y], [PX + half(y), y], tone(PD, 0.06), 1.6, { taper: false, alpha: 0.7 });   // (the sections' joints)
            for (let y = top + 70, k = 0; y < yH + 260; y += 26, k++) { const sd = k % 2 ? 1 : -1, hw = half(y); P.rule(gg, [PX + sd * hw, y], [PX + sd * (hw + 9), y - 1], tone(PD, -0.15), 2.4, { taper: false }); }   // the step bolts
            for (let k = 0; k < 6; k++) P.rule(gg, [PX - 4 + k * 1.6, yH + 40], [PX - 6 + k * 2, yH + 140 + 40 * P.h1(3, k)], tone(PD, -0.1), 1.4, { alpha: 0.35 });   // the rain's streaks
            const pl = [PX - 11, yH - 30];
            P.area(gg, [[pl[0], pl[1]], [pl[0] + 22, pl[1]], [pl[0] + 22, pl[1] + 34], [pl[0], pl[1] + 34]], pc('#eeeae0'), { seed: 'mplate', wob: 0.1, flat: true });
            P.rule(gg, [pl[0] + 2, pl[1] + 5], [pl[0] + 20, pl[1] + 5], pc('#3f6f8f'), 3, { taper: false });
            for (let k = 0; k < 3; k++) P.rule(gg, [pl[0] + 4, pl[1] + 13 + k * 7], [pl[0] + 18 - 4 * (k === 2), pl[1] + 13 + k * 7], ink, 1.3, { taper: false, alpha: 0.8 });
            P.rule(gg, [1110, yH - 230], [1270, yH - 230], pc('#5a5866'), 6, { taper: false });
            P.rule(gg, [1112, yH - 233], [1268, yH - 233], PL, 1.4, { taper: false, alpha: 0.7 });
            for (const x of [1120, 1160, 1220, 1260]) { P.dab(gg, x, yH - 242, 6, 10, 0, pc('#eae6dc')); for (let k = 0; k < 3; k++) P.rule(gg, [x - 3.5, yH - 246 + k * 3.5], [x + 3.5, yH - 246 + k * 3.5], pc('#b9b4aa'), 1, { taper: false }); }
            // the transformer can: a grey drum, lit along its right, three bushings, its drops
            const tx0 = 1136, tx1 = 1176, ty0 = yH - 196, ty1 = yH - 116;
            P.rule(gg, [tx1, ty0 + 12], [PX - 6, ty0 + 12], ink, 3, { taper: false }); P.rule(gg, [tx1, ty1 - 12], [PX - 7, ty1 - 12], ink, 3, { taper: false });
            P.area(gg, [[tx0, ty0], [tx1, ty0], [tx1, ty1], [tx0, ty1]], pc('#8f979c'), { seed: 'mtr', wob: 0.15, flat: true });
            P.area(gg, [[tx1 - 9, ty0], [tx1, ty0], [tx1, ty1], [tx1 - 9, ty1]], mix(WL, pc('#c3c8cb'), 0.4), { seed: 'mtrl', wob: 0.1, flat: true });
            P.dab(gg, (tx0 + tx1) / 2, ty0, (tx1 - tx0) * 1.05, 9, 0, pc('#a5adb2'));
            for (let k = 0; k < 4; k++) P.rule(gg, [tx0 + 2, ty0 + 18 + k * 14], [tx1 - 2, ty0 + 18 + k * 14], pc('#6f777d'), 1.2, { taper: false, alpha: 0.7 });   // (its fins)
            for (const x of [tx0 + 9, (tx0 + tx1) / 2, tx1 - 9]) { P.rule(gg, [x, ty0 - 2], [x, ty0 - 16], pc('#7c5a4e'), 4, { taper: false }); P.dab(gg, x, ty0 - 17, 6, 4, 0, pc('#8f6a5a')); P.stroke(gg, [[x, ty0 - 17], [x + 18, ty0 - 60], [x + 30, yH - 236]], 1.5, ink, { t0: 1, t1: 1, seed: 'mdrop' + x }); }
            P.stroke(gg, [[tx0 + 4, ty1 - 6], [tx0 - 60, ty1 + 30], [-40, ty1 + 70]], 2, ink, { t0: 1, t1: 1, seed: 'mdropl' });
            P.area(gg, [[PX - 8, yH - 150], [PX + 8, yH - 150], [PX + 8, yH - 128], [PX - 8, yH - 128]], pc('#e6c445'), { seed: 'msleeve', wob: 0.1, flat: true });
            P.rule(gg, [PX, yH - 140], [W + 60, yH + 140], ink, 1.6, { taper: false, alpha: 0.9 });   // the guy wire, down to its anchor out of frame
            // the wires, sagging across the frame, a few sparrows sitting on the lowest
            const wire = (y0, y1, sag) => { const pts = []; for (let k = 0; k <= 30; k++) { const u = k / 30; pts.push([-40 + u * (W + 80), lerp(y0, y1, u) + sag * 4 * u * (1 - u)]); } return pts; };
            [[yH - 238, yH - 230, 36], [yH - 250, yH - 240, 48], [yH - 160, yH - 175, 60]].forEach(([a, b, sg], i) => P.stroke(gg, wire(a, b, sg), 2.2, pc('#3b3a42'), { t0: 0, t1: 0, alpha: 0.95, seed: 'mwire' + i }));
            const low = wire(yH - 160, yH - 175, 60);
            [0.18, 0.21, 0.27, 0.55].forEach((u, i) => { const k = Math.round(u * 30), p0 = low[k]; P.dab(gg, p0[0], p0[1] - 7, 7, 6, 0, pc('#5c4a42')); P.dab(gg, p0[0] + 5, p0[1] - 12, 4, 4, 0, pc('#5c4a42')); P.rule(gg, [p0[0] - 6, p0[1] - 5], [p0[0] - 13, p0[1] + 2], pc('#5c4a42'), 2); });
        }
    }
    // the town under the morning's sky while the camera is still low (the outro's last shot starts
    // here and tilts up into the sky): the road world's houses round the crossing seen from 9.5 m
    // over the crossing's street (a third floor's window), looking up the station road (az 72),
    // the sun far off to the right: the near roofs at the frame's foot with their upper floors, the
    // rows going off to the horizon in the haze, painted by the painters every other view uses;
    // past the plan, the far town as a band of roofs and blocks in the haze along the horizon
    const MORN_EYE = [-6, 26, -206];
    function morningTown(gg) {
        const KEYS = ['sv', 'azOff', 'grid', 'haze', 'mist', 'top', 'cool', 'hazeCol'], save = KEYS.map((k) => WORLD[k]);
        WORLD.sv = sunVec(AZ_ROAD); WORLD.azOff = AZ_ROAD; WORLD.grid = () => roadGrid(); WORLD.haze = 650; WORLD.mist = 0.1; WORLD.top = 16; WORLD.cool = 0.2; WORLD.hazeCol = null;
        const v = VIEWS.morning, c = camera({ eye: MORN_EYE, yaw: v.azOff - AZ_ROAD, pitch: 0, f: v.f, cx: W / 2, cy: v.cy });
        const T = tools(gg, c, [-80, MN.top - 80, W + 80, MN.bot + 80]);
        // the far town past the plan: roofs and blocks in the haze, a chimney, a pylon line
        {
            const r = P.rng('mn/far'), hz = (az, el) => mix(dawnAt(az, el), pc('#7a7488'), 0.28);
            // (rows of them from the horizon down to where the plan's own houses take over, each row
            // a little bigger, nearer and clearer: gables, flat tops, a block standing up out of them)
            for (let row = 0; row < 7; row++) {
                const y0 = c.cy + 2 + row * row * 2.2, k = 1 + row * 0.35, haze = 0.28 - row * 0.03;
                for (let x = -60 + r() * 20; x < W + 60;) {
                    const w = (8 + r() * 20) * k, h = (2 + r() * 6 + (r() < 0.06 ? 14 : 0)) * k, az = v.azOff + (x - W / 2) / v.f / DEG, col = mix(dawnAt(az, 0.3 + r() * 0.4), pc('#6a6478'), haze + 0.1 * row), lit = mix(col, dawnAt(az + 40, 1.5), 0.45);
                    if (r() < 0.62) {
                        P.area(gg, [[x, y0 + 30], [x, y0 - h * 0.55], [x + w / 2, y0 - h], [x + w, y0 - h * 0.55], [x + w, y0 + 30]], col, { seed: 'mf' + row + x, wob: 0.2, flat: true });
                        P.area(gg, [[x + w / 2, y0 - h], [x + w, y0 - h * 0.55], [x + w, y0 - h * 0.4], [x + w / 2, y0 - h + 1.2]], lit, { seed: 'mfl' + row + x, wob: 0.1, flat: true });
                    } else {
                        P.area(gg, [[x, y0 + 30], [x, y0 - h], [x + w, y0 - h], [x + w, y0 + 30]], tone(col, 0.04), { seed: 'mf' + row + x, wob: 0.2, flat: true });
                        if (row > 2) for (let wx = x + 2 * k; wx < x + w - 3 * k; wx += 5 * k) P.rule(gg, [wx, y0 - h + 3 * k], [wx + 2 * k, y0 - h + 3 * k], tone(col, -0.08), 1.2, { taper: false, alpha: 0.7 });
                    }
                    x += w * (0.55 + r() * 0.4);
                }
            }
            const ch = W * 0.16;
            P.rule(gg, [ch, c.cy + 4], [ch, c.cy - 58], tone(hz(v.azOff - 20, 1), -0.04), 4, { taper: false });
            for (let k = 0; k < 3; k++) P.rule(gg, [ch - 2, c.cy - 52 + k * 5], [ch + 2, c.cy - 52 + k * 5], pc('#b9706a'), 1.6, { taper: false, alpha: 0.7 });
            P.glow(gg, ch + 30, c.cy - 66, 40, 9, dawnAt(v.azOff - 18, 2), 0.35, 'source-over', -0.15);   // (its smoke, lying over)
        }
        roadGround(T);
        const items = roadHouses().filter((b) => c.depth([b.x, b.hgt, b.z]) > 3 && c.dist([b.x, 0, b.z]) < 430 && T.on([b.x, b.hgt, b.z], 160))
            .map((b) => ({ d: c.depth([b.x, b.hgt, b.z]), draw: () => (b.flat ? flatBlock(T, { ...b, wallC: b.wallC }) : gableHouse(T, { ...b, roofC: b.roofC, wallC: b.wallC })) }));
        for (const b of roadHouses()) if (b.treeNext || b.r[3] > 0.78) {
            const tb = { x: b.x + (b.r[1] - 0.5) * b.w * 0.5, z: b.z - b.d / 2 - 1.6, h: 5 + b.r[2] * 4, seed: 'rt' + b.seed };
            if (c.depth([tb.x, tb.h, tb.z]) > 3 && c.dist([tb.x, 0, tb.z]) < 430 && T.on([tb.x, tb.h, tb.z], 60)) items.push({ d: c.depth([tb.x, tb.h, tb.z]), draw: () => treeTop(T, tb) });
        }
        items.sort((a, b) => b.d - a.d);
        for (const it of items) it.draw();
        // the air: the morning's haze lying in the streets, warm towards the sun (right)
        const hz = gg.createLinearGradient(0, c.cy - 40, 0, c.cy + 260);
        hz.addColorStop(0, css(dawnAt(v.azOff + 30, 0.5), 0.35)); hz.addColorStop(0.3, css(dawnAt(v.azOff + 30, 0.5), 0.12)); hz.addColorStop(1, css(dawnAt(v.azOff + 30, 0.5), 0));
        gg.fillStyle = hz; gg.fillRect(-40, c.cy - 40, W + 80, 300);
        KEYS.forEach((k, i) => { WORLD[k] = save[i]; });
    }
    function morningBack(g, env, t, o) {
        const v = VIEWS.morning, tw = twos(t), soft = !!o.soft, at0 = (az, el) => mix(dawnAt(az, el), pc('#6f9cd0'), 0.35 * smooth(10, 50, el));
        const pitch = o.rise !== undefined ? lerp(6, 40, o.rise) : v.pitch, dy = v.f * pitch * DEG;
        const c = panoCam(v.azOff, v.f, W / 2, v.cy);
        const sp = Motion.sprite('air/morning/' + (soft ? 'soft' : 'sharp'), { x: -20, y: MN.top - 20, w: W + 40, h: MN.bot - MN.top + 40 }, env.k, (gg) => {
            morningPaint(gg, c, { soft });
            P.gouache(gg, 1);
            if (soft) { const cv = gg.canvas, cp = document.createElement('canvas'); cp.width = cv.width; cp.height = cv.height; cp.getContext('2d').drawImage(cv, 0, 0); gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); gg.filter = 'blur(' + Math.round(9 * env.k) + 'px)'; gg.drawImage(cp, 0, 0); gg.restore(); }
        });
        g.save();
        g.translate(0, dy);
        sp.draw(g);
        // the heaps drifting with the wind (slowly, left to right), on twos
        MORN_HEAPS.forEach(([az, el, w, h], i) => {
            const hs = Motion.sprite('air/morning/heap' + i + (soft ? 's' : ''), { x: -w * 17.5 * 0.7, y: -h * 17.5 * 1.4, w: w * 17.5 * 1.4, h: h * 17.5 * 1.7 }, env.k, (gg) => {
                gg.save(); gg.translate(w * 17.5 * 0.7, h * 17.5 * 1.4); gg.translate(-w * 17.5 * 0.7, -h * 17.5 * 1.4);
                domeCloud(gg, { ...c, pt: () => [0, 0], depth: () => 1 }, { kind: 'heap', az, el, w, h }, 0, 'air/mnh/' + i);
                gg.restore();
                if (soft) gg.filter = 'none';
            });
            const p = c.pt([Math.sin(az * DEG) * Math.cos(el * DEG), Math.sin(el * DEG), Math.cos(az * DEG) * Math.cos(el * DEG)]);
            g.save(); g.translate(p[0] + (tw - B(163)) * (6 + i * 1.5), p[1]); if (soft) g.filter = 'blur(6px)'; hs.draw(g); g.restore();
        });
        // a jet very high, its contrail catching the sun (gold on the side towards it), lengthening on
        // twos and spreading and fading behind
        if (!soft) {
            const head = [W * 0.92 - (tw - B(163)) * 9, MN.top + 240 + (tw - B(163)) * 1.2], dir = [0.985, -0.17], L = 520;
            for (let k = 0; k < 10; k++) {
                const u0 = k / 10, u1 = (k + 1) / 10, a = [head[0] + dir[0] * L * u0, head[1] + dir[1] * L * u0], b = [head[0] + dir[0] * L * u1, head[1] + dir[1] * L * u1];
                P.rule(g, a, b, mix(pc('#f6efe4'), at0(72, 60), 0.25 + 0.5 * u0), 2.2 + u0 * 5, { alpha: 0.75 * (1 - u0 * 0.85), taper: false, dry: 0.3, seed: 'ct' + k });
                if (k < 6) P.rule(g, [a[0], a[1] + 1.2 + u0 * 2], [b[0], b[1] + 1.2 + u1 * 2], pc('#ffdcae'), 1 + u0, { alpha: 0.5 * (1 - u0), taper: false });
            }
            P.glow(g, head[0], head[1], 5, 3, pc('#fff8ec'), 0.8, 'screen');
            P.rule(g, [head[0] - 3, head[1]], [head[0] + 3, head[1] - 0.5], pc('#e9e6e0'), 1.6, { taper: false });
        }
        // a line of birds far off, crossing from the left
        if (!soft) for (let i = 0; i < 7; i++) {
            const x = -80 + ((tw - B(163)) * 45 + i * 26) % (W + 200), y = v.cy - 520 + Math.sin(i * 1.7) * 14 + i * 5, fl = Math.floor(tw * 12 + i) % 2;
            P.rule(g, [x - 7, y + (fl ? -4 : 2)], [x, y], pc('#4d4a58'), 1.6); P.rule(g, [x, y], [x + 7, y + (fl ? -4 : 2)], pc('#4d4a58'), 1.6);
        }
        // the round cloud going away
        if (o.cloud !== false) {
            const cl = o.cloud ?? {}, away = clamp(cl.away ?? 0), base = c.pt([Math.sin(80 * DEG) * Math.cos(36 * DEG), Math.sin(36 * DEG), Math.cos(80 * DEG) * Math.cos(36 * DEG)]);
            const R = cl.R ?? 64 * (1 - 0.82 * smooth(0, 1, away)), x = cl.x ?? base[0] - 60 * away, y = cl.y !== undefined ? cl.y - dy : base[1] - 130 * away;
            const ps = Motion.sprite('air/morning/round', { x: -100, y: -95, w: 200, h: 190 }, env.k * 1.5, (gg) => {
                const col = { deep: pc('#93a3c4'), sh: pc('#b4bfd4'), mid: pc('#dfdde3'), lit: pc('#fbefe0'), hi: pc('#fffaf2'), rim: pc('#ffe9cf') };
                if (typeof Sky !== 'undefined' && Sky.puff) Sky.puff(gg, 64, { seed: 'air/round', k: 1.5, c: col, L: [0.75, -0.35, 0.55], wide: 1.2 });
                else P.glow(gg, 0, 0, 70, 55, pc('#fbf4ea'), 0.9, 'source-over');
            });
            g.save(); g.translate(x, y); g.scale(R / 64, R / 64); g.globalAlpha = 1 - 0.55 * smooth(0.4, 1, away); if (soft) g.filter = 'blur(5px)'; ps.draw(g); g.restore();
        }
        g.restore();
        if (o.between) o.between(g);
    }

    // ==================================================================================== DISPATCH
    const BACKS = { roofs: roofsBack, wires: wiresBack, avenue: avenueBack, aurora: auroraBack, cloudtops: cloudtopsBack, coast: coastBack, curve: curveBack, morning: morningBack };
    const FORES = { wires: wiresFore, avenue: avenueFore, aurora: auroraFore, cloudtops: cloudtopsFore };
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
    return { VIEWS, SUN, SPEED, cam, at, back, fore, light: figLight, sunDir, mark, dawnAt, fall: fallAt, kick };
})();
