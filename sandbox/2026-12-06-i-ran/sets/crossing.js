// i-ran · the level crossing, the night road and the convenience store's front, painted as a
// 1990s anime background. Global: Crossing. Needs CelPaint, CelFilm, Song, sets/sky.js (Sky)
// and sets/konbini.js (Konbini) loaded first.
//
// One plan in metres seen by five cameras, as sets/town.js and sets/konbini.js are: the station
// road, the railway, the houses, the poles and the store are the same in every view. The manner
// is the town's and the store's: opaque paint that drifts, edges ruled by hand, many small true
// things each its own painting; at night the period's darks (deep navy and slate, never a
// violet), the lights warm in the houses and green-white in the store and the lamps.
//
// THE PLAN (the road's frame, as the road and the avenue use it: x across the road, y up, z
// along it; the avenue's near mouth is z = 0, the road runs towards −z):
//   the station road: asphalt x −3.5…3.5 with white edge lines at ±3.05, a gutter of concrete
//     covers to ±3.9, the lots' block walls at ±4.5; houses both sides to the T at z = −197
//   the railway: two tracks along x, centres z −118.25 and −121.75 (narrow gauge), on ballast
//     from z −123.7 to −116.3, a deck of boards where the road crosses; overhead wires; a
//     little station on the road's left (x < 0) just short of the crossing, its platform along
//     the far track from x −5.6 to −92
//   the crossing: an alarm on each corner (GATE): the X sign, two red lamps that blink in turn,
//     a bell, the arrows; a barrier on the left of each approach (the far one at x = +4.25 on
//     z −115.6, ours at x = −4.25 on z −124.4), its striped arm across the lane coming in
//   the T: the road ends at a road across (kerbs z −197 and −203.4), and across it the
//     convenience store faces up the road: its front is sets/konbini.js's window wall turned
//     into this frame (x = kz − 5, z = −206 − kx: a rotation, so a camera here is the same
//     camera in the store's frame)
//   the town round it: a grid of lanes and houses, the river far off towards −x, hills
//
// THE VIEWS (VIEWS; marks: where Riku is put by default, for the dev scene and the light):
//   'roofs'    bar 47: wide over the roofs, the green light sinking over the town
//   'crossing' bars 49–51: across the tracks, looking back up the road at him at the barrier;
//              the train comes through between us and him
//   'night'    bars 51–53: wide down the road over the crossing; the barriers rise
//   'road'     bars 53–55: down the road from behind him to the store at its end
//   'front'    bars 55–57: the store's front; the doors open on 93.91
//
// THE CLOCK: night(t) = smoothstep(B(32), B(51), t). Each view is painted twice, at dusk and at
// night (each one cached sprite, the sky left out), and the two are laid one over the other as
// the clock says; the sky is the town's dusk dome (Sky) under a night dome of our own.
//
//   Crossing.back(g, env, view, t, o)   everything behind Riku, with its small life
//   Crossing.fore(g, env, view, t, o)   what stands in front of him (crossing: his side's
//                                       barrier, the train, our side's barrier and alarm)
//   Crossing.trainLight(view, X, t, o)  the train windows' light on him: { col, k } at screen x
//   Crossing.doorLight(view, X, t, o)   the store's light on him when the doors open
//   o: { riku: [x, z] (where he is, for the light), noTrain, trainIn, trainOut, cars,
//        doorAt (when the doors start to open), life: false (the paintings alone) }
const Crossing = (() => {
    const P = CelPaint, W = 1440, H = 1080, DEG = Math.PI / 180;
    const { clamp, lerp, mix, mul, tone, css } = P, pc = Sky.pc;
    const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
    const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
    const B = (n) => Song.B(n);
    const twos = (t, at = 0) => Song.twos(t, at);
    const night = (t) => smooth(B(32), B(51), t);
    const C = P.C;

    // ------------------------------------------------------------------ the plan
    const ROAD = { half: 3.5, line: 3.05, gutter: 3.9, lot: 4.5, end: -197 };
    const RAIL = { z: -120, track: [-118.25, -121.75], half: 0.535, top: 0.17, bed: [-123.7, -116.3], deck: [-123.1, -116.9], wire: 5.2 };
    const GATE = { far: -115.6, near: -124.4, x: 4.25 };
    const XBAR = { far: -194.8, kerbN: -197, kerbS: -203.4, front: -206 };
    const STORE = { x0: -9.7, x1: 1.75, z0: -212.4, h: 4.3 };
    const ST = { x0: -16.5, x1: -5.4, z0: -113.2, z1: -102.5, plat: [-116.75, -113.75], px: [-92, -5.6], ph: 1.1 };
    const LIGHT = { x: -2000, z: -1000 };
    // the dome's azimuth is the road's heading + DOME (the sun went down up the road, behind the
    // avenue; the green light came down inland, where the town's sky view looks)
    const DOME = 45.6;
    const KZ = (x) => x + 5, KX = (z) => -206 - z;   // road → the store's frame

    // eye, heading (degrees from +z towards +x), focal length and horizon (logical units)
    const VIEWS = {
        roofs: { eye: [40, 26, -20], yaw: -135, f: 1100, cy: 560, marks: { riku: [0.6, -104] } },
        crossing: { eye: [-2.2, 3.4, -133.5], yaw: 0, f: 1900, cy: 380, marks: { riku: [1.2, -114.6] } },
        night: { eye: [2.6, 6.5, -97], yaw: 200, f: 1000, cy: 430, marks: { riku: [1.0, -116] } },
        road: { eye: [0.9, 1.5, -121.5], yaw: 180, f: 1150, cy: 560, marks: { riku: [0.8, -129] } },
        front: { eye: [-4.4, 1.35, -200.2], yaw: 202, f: 1100, cy: 560, marks: { riku: [-7.95, -204.5] } },
    };
    const cams = {};
    function cam(view) {
        if (!cams[view]) {
            const v = VIEWS[view], a = v.yaw * DEG;
            const c = P.camera({ eye: v.eye, target: [v.eye[0] + Math.sin(a), v.eye[1], v.eye[2] + Math.cos(a)], f: v.f, cx: W / 2, cy: v.cy });
            c.name = view;
            c.view = { name: 'crossing/' + view, yaw: v.yaw + DOME, f: v.f, cy: v.cy };
            c.marks = v.marks;
            c.glows = { 0: [], 1: [] };   // halos laid live over each painting
            cams[view] = c;
        }
        return cams[view];
    }

    // ------------------------------------------------------------------ air and light
    const SUNH = Sky.SUN - DOME, SUNV = [Math.sin(SUNH * DEG) * 0.95, 0.3, Math.cos(SUNH * DEG) * 0.95];
    const azOf = (c, p) => Math.atan2(p[0] - c.eye[0], p[2] - c.eye[2]) / DEG + DOME;
    const DUSK = pc('#4a3b3d'), WARM = pc('#ffd9c2');
    const NAVY = pc('#16223a'), SLATE = pc('#2a3548');
    // the night dome: deep navy overhead, a slate-blue horizon with the town's glow in it, and
    // where the sun went down the last of the light, a warm grey low over the roofs
    const NSTOP = [0, 2, 6, 12, 22, 38, 60];
    const NAWAY = ['#33435a', '#2b3b52', '#23334b', '#1c2c44', '#16243b', '#111d31', '#0d1729'].map(pc);
    const NSUN = ['#6d6670', '#5d5d6c', '#465166', '#33435b', '#212f47', '#141f34', '#0e182a'].map(pc);
    function nightAt(az, el) {
        let da = Math.abs(((az - Sky.SUN + 540) % 360) - 180);
        const k = Math.exp(-((da / 58) ** 2)), e = clamp(el, 0, 60);
        let i = 0;
        while (i < NSTOP.length - 2 && NSTOP[i + 1] < e) i++;
        const u = (e - NSTOP[i]) / (NSTOP[i + 1] - NSTOP[i]);
        return mix(mix(NAWAY[i], NAWAY[i + 1], u), mix(NSUN[i], NSUN[i + 1], u), k);
    }
    // Designed, not computed. At dusk (mode 0) as the town paints it: a face is lighter and warmer
    // the more it looks where the sun went down, deeper (a dusk brown, never a lavender) the more
    // it looks away. At night (mode 1): the sky's light from above, a little of the afterglow, the
    // rest a deep navy; the air takes both towards the horizon's colour.
    function lit(c, mode, col, n, p, k = 1) {
        col = C(col);
        const d = c.dist(p);
        if (!mode) {
            const s = clamp((n[0] * SUNV[0] + n[1] * SUNV[1] + n[2] * SUNV[2]) * 0.62 + 0.48);
            const v = mix(mix(mul(col, (0.5 + 0.52 * s) * k), DUSK, (1 - s) * 0.42), WARM, s * 0.24);
            return mix(v, Sky.at(azOf(c, p), 0.8), (1 - Math.exp(-d / 640)));
        }
        const up = clamp(n[1]), tw = clamp((n[0] * SUNV[0] + n[2] * SUNV[2]) / 0.95);
        let v = mul(col, (0.36 + 0.18 * up + 0.06 * tw) * k);
        v = mix(v, NAVY, 0.34 - 0.12 * up);
        return mix(v, nightAt(azOf(c, p), 1.2), clamp((1 - Math.exp(-d / 320)) * 0.85));
    }
    const LAMPC = pc('#e9f5df'), WINW = pc('#ffd796'), WINC = pc('#e6efd6'), STOREC = pc('#f1f8ea');

    // ------------------------------------------------------------------ drawing tools
    // a polygon cut to the frame's neighbourhood (a corner behind the camera lands far away)
    function boxed(pts, m = 400) {
        let out = pts;
        for (const [ax, k, sg] of [[0, -m, 1], [0, W + m, -1], [1, -m, 1], [1, H + m, -1]]) {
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
    // a segment cut to the frame's neighbourhood
    function clipSeg(a, b, m = 300) {
        let t0 = 0, t1 = 1;
        const dx = b[0] - a[0], dy = b[1] - a[1];
        for (const [p, q] of [[-dx, a[0] + m], [dx, W + m - a[0]], [-dy, a[1] + m], [dy, H + m - a[1]]]) {
            if (p === 0) { if (q < 0) return null; continue; }
            const r = q / p;
            if (p < 0) { if (r > t1) return null; if (r > t0) t0 = r; } else { if (r < t0) return null; if (r < t1) t1 = r; }
        }
        return [[a[0] + dx * t0, a[1] + dy * t0], [a[0] + dx * t1, a[1] + dy * t1]];
    }
    const lerp3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
    const add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
    function tk(g, c, mode) {
        const L = (col, n, p, k) => lit(c, mode, col, n, p, k);
        const S = (p) => c.scaleAt(p);
        const Q = (pts3, col, o = {}) => { const q = boxed(c.poly(pts3)); if (q.length > 2) P.area(g, q, col, o); return q; };
        const F = (pts3, col, a = 1) => { const q = boxed(c.poly(pts3)); if (q.length > 2) { P.path(g, q); g.fillStyle = css(col, a); g.fill(); } return q; };
        const G = (pts3, a3, b3, cols, o = {}) => { const q = boxed(c.poly(pts3)); if (q.length > 2) P.grade(g, q, c.pt(a3), c.pt(b3), cols, o); return q; };
        // a line ruled in the world, wm metres wide (thicker where it is nearer)
        const L3 = (a, b, col, wm, o = {}) => {
            const n = o.n ?? 1;
            for (let i = 0; i < n; i++) {
                const p = lerp3(a, b, i / n), q = lerp3(a, b, (i + 1) / n), s0 = c.seg(p, q);
                if (!s0) continue;
                const s = clipSeg(s0[0], s0[1]);
                if (!s) continue;
                const d = Math.max(c.near, c.depth(lerp3(p, q, 0.5)));
                P.rule(g, s[0], s[1], col, clamp((wm * c.F) / d, o.min ?? 0.6, o.max ?? 9), { seed: (o.seed ?? 'l') + '/' + i, alpha: o.alpha, dry: o.dry, wob: o.wob, over: n > 1 ? 0.5 : o.over, taper: o.taper });
            }
        };
        // a sagging line from a to b (a wire), drop metres at its middle
        const sag = (a, b, drop, col, wm, o = {}) => {
            const n = o.n ?? 10;
            let prev = null;
            for (let i = 0; i <= n; i++) {
                const u = i / n, p = lerp3(a, b, u);
                p[1] -= drop * 4 * u * (1 - u);
                if (prev) {
                    const s0 = c.seg(prev, p);
                    const s = s0 && clipSeg(s0[0], s0[1]);
                    if (s) P.rule(g, s[0], s[1], col, clamp((wm * c.F) / Math.max(c.near, c.depth(p)), o.min ?? 0.6, o.max ?? 4), { seed: (o.seed ?? 'w') + i, alpha: o.alpha ?? 1, dry: 0.04, wob: 0.15, over: 0.4, taper: false });
                }
                prev = p;
            }
        };
        const sees = (p, n) => (c.eye[0] - p[0]) * n[0] + (c.eye[1] - p[1]) * n[1] + (c.eye[2] - p[2]) * n[2] > 0;
        const on = (p, m = 200) => { if (c.depth(p) < 0.3) return false; const q = c.pt(p); return q[0] > -m && q[0] < W + m && q[1] > -m && q[1] < H + m; };
        // lettering on a plane: o3 the first cell's top-left, u3 one cell right, v3 one cell down
        const text3 = (str, o3, u3, v3, col, lo = {}) => {
            const gap = lo.gap ?? 0.08, n = [...str].length;
            if (c.depth(o3) < 0.3 || c.depth(add3(o3, u3, n * (1 + gap))) < 0.3) return 0;
            const cell = (i) => {
                const o = add3(o3, u3, i * (1 + gap)), a = c.pt(o), b = c.pt(add3(o, u3)), d = c.pt(add3(o, v3));
                return { o: a, u: [b[0] - a[0], b[1] - a[1]], v: [d[0] - a[0], d[1] - a[1]] };
            };
            const c0 = cell(0), hgt = Math.hypot(c0.v[0], c0.v[1]);
            if (hgt < 4) {
                const e = cell(n - 1);
                P.rule(g, [c0.o[0] + c0.v[0] * 0.5, c0.o[1] + c0.v[1] * 0.5], [e.o[0] + e.u[0] + e.v[0] * 0.5, e.o[1] + e.u[1] + e.v[1] * 0.5], col, Math.max(0.6, hgt * 0.45), { seed: lo.seed ?? str, alpha: (lo.alpha ?? 1) * 0.7 });
                return hgt;
            }
            P.letter(g, str, cell, { col, w: clamp(hgt * (lo.wk ?? 0.13), 0.6, 9), seed: lo.seed ?? str, alpha: lo.alpha });
            return hgt;
        };
        const dab3 = (p, wm, hm, col, o = {}) => { const m = c.P({ x: p[0], y: p[1], z: p[2] }); if (m.depth < 0.3) return null; P.dab(g, m.x, m.y, Math.max(o.min ?? 0.8, wm * m.s), Math.max(o.min ?? 0.8, hm * m.s), o.rot ?? 0, col, { alpha: o.alpha, seed: o.seed }); return m; };
        // a halo laid live over the painting (a lamp, a lit sign): world point, radius in metres
        const halo = (p, rm, col, a = 0.5, o = {}) => { const m = c.P({ x: p[0], y: p[1], z: p[2] }); if (m.depth > 0.5) c.glows[mode].push({ x: m.x, y: m.y, rx: rm * m.s * (o.sx ?? 1), ry: rm * m.s * (o.sy ?? 1), col, a, star: o.star ?? 0, seed: o.seed ?? 0 }); };
        return { g, c, mode, L, S, Q, F, G, L3, sag, sees, on, text3, dab3, halo };
    }
    // a box in the world: o its low corner (x0, y0, z0), sizes; paints the faces that look at
    // the camera, each through the light (col, or cols { top, x, z })
    function block(T, x0, x1, y0, y1, z0, z1, col, o = {}) {
        const { c } = T, cols = typeof col === 'string' || Array.isArray(col) ? { top: col, x: col, z: col } : col, op = { flat: o.flat ?? true, wob: o.wob ?? 0.3, seed: o.seed };
        const fx = c.eye[0] < x0 ? [x0, -1] : c.eye[0] > x1 ? [x1, 1] : null, fz = c.eye[2] < z0 ? [z0, -1] : c.eye[2] > z1 ? [z1, 1] : null;
        const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, mz = (z0 + z1) / 2;
        if (fx) T.Q([[fx[0], y0, z0], [fx[0], y0, z1], [fx[0], y1, z1], [fx[0], y1, z0]], T.L(cols.x, [fx[1], 0, 0], [fx[0], my, mz], o.k), { ...op, seed: (o.seed ?? 'b') + 'x' });
        if (fz) T.Q([[x0, y0, fz[0]], [x1, y0, fz[0]], [x1, y1, fz[0]], [x0, y1, fz[0]]], T.L(cols.z, [0, 0, fz[1]], [mx, my, fz[0]], o.k), { ...op, seed: (o.seed ?? 'b') + 'z' });
        if (c.eye[1] > y1 && o.top !== false) T.Q([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], T.L(cols.top, [0, 1, 0], [mx, y1, mz], o.k), { ...op, seed: (o.seed ?? 'b') + 't' });
    }

    // ------------------------------------------------------------------ the town's lots
    const WALLS = ['#e4dccb', '#d8cdb9', '#c8ccc8', '#b9a68f', '#dedfd5', '#a8b3b6', '#cbb698', '#d6c4b4', '#bfc6bd', '#e6d7c8'].map(pc);
    const ROOFS = ['#5a6370', '#4b5261', '#76584b', '#5d6c66', '#40474f', '#866657', '#64707e', '#566a7c'].map(pc);
    const SIGNS = [['クスリ', '#3e8a5c', '#f2efe2'], ['サカヤ', '#b8402c', '#f6efe0'], ['トコヤ', '#2f5f8c', '#f4efe2'], ['パン', '#d9a640', '#4a2c22'], ['デンキ', '#2f4f7a', '#f6f0dc'], ['ソバ', '#6d3a2c', '#f6ecd2'], ['コメ', '#e9e2cf', '#7a2a26']];
    function build() {
        const out = [], r = P.rng('crossing/lots');
        const pick = (a) => a[Math.floor(r() * a.length)];
        const house = (x0, x1, z0, z1, face, o = {}) => {
            const floors = o.floors ?? (r() < 0.12 ? 1 : r() < 0.88 ? 2 : 3), flat = o.flat ?? (floors >= 3 && r() < 0.7);
            const b = {
                x0, x1, z0, z1, face, floors, h: floors * 2.85 + 0.35, flat, roof: flat ? 'flat' : r() < 0.3 ? 'hip' : 'gable',
                ridge: o.ridge ?? (r() < 0.65 ? (face[0] === 'x' ? 'z' : 'x') : face[0] === 'x' ? 'x' : 'z'), rise: 1.4 + r() * 0.9,
                wall: pick(WALLS), roofc: pick(ROOFS), lit: r(), seed: out.length, sign: o.sign ?? null, kind: o.kind ?? 'house', fence: o.fence ?? false, tree: r() < 0.35,
            };
            b.id = out.length;
            out.push(b);
            return b;
        };
        // the station road: lots along both sides, a house set back behind its block wall,
        // now and then a shop up to the pavement, a car park, a small block of flats
        for (const s of [-1, 1]) {
            let z = -1.5;
            while (z > -194.5) {
                if (z < -113.5 && z > -126.5) { z = -126.5; continue; }
                if (s < 0 && z < -100 && z > -113.5) { z = -113.5; continue; }   // the station
                const w = 7.5 + r() * 5.5, za = z, zb = Math.max(z - w, z > -113.5 ? -113.5 : -194.8);
                if (za - zb < 4) { z = zb - 0.3; continue; }
                const x0 = ROAD.lot, r1 = r();
                if (s > 0 && za < -99 && za > -114) {   // the car park opposite the station
                    out.push({ id: out.length, kind: 'park', x0: 4.5, x1: 19, z0: -113.4, z1: -98.5, seed: 'park' });
                    z = -113.5;
                    continue;
                }
                if (r1 < 0.14 && zb < -128) {   // a shop up to the pavement, its sign over the shutter
                    const b = house(s > 0 ? x0 + 0.2 : -(x0 + 10 + r() * 3), s > 0 ? x0 + 10 + r() * 3 : -(x0 + 0.2), zb, za, s > 0 ? 'x-' : 'x+', { kind: 'shop', sign: pick(SIGNS), floors: 2, ridge: 'x' });
                    b.fence = false;
                } else if (r1 < 0.24) {   // a small block of flats, side on to the road
                    house(s > 0 ? x0 + 1.5 : -(x0 + 16), s > 0 ? x0 + 16 : -(x0 + 1.5), zb + 0.5, za - 0.5, s > 0 ? 'x-' : 'x+', { kind: 'apt', floors: 2, flat: false, ridge: 'x', fence: true });
                } else {
                    const set = 1.2 + r() * 1.8, dep = 7.5 + r() * 3;
                    house(s > 0 ? x0 + set : -(x0 + set + dep), s > 0 ? x0 + set + dep : -(x0 + set), zb + 0.6, za - 0.6, s > 0 ? 'x-' : 'x+', { fence: true });
                }
                z = zb - 0.3;
            }
        }
        // the corners at the T, the store's neighbours across the road and beside it
        house(-16, -4.6, -194.8, -184.6, 'x+', { kind: 'shop', sign: SIGNS[0], floors: 3, flat: true });
        house(4.6, 15, -194.8, -185.4, 'x-', { kind: 'shop', sign: SIGNS[6], floors: 2, ridge: 'x' });
        for (let x = -16, k = 0; x > -60; k++) { const w = 6 + r() * 5; house(x - w, x - 0.3, -194.8 + (k % 2 ? 4 : 0) - 9, -194.8, 'z-', { kind: 'shop', floors: 2 + (k % 2), flat: k % 3 === 0 }); x -= w; }
        for (let x = 15, k = 0; x < 60; k++) { const w = 6 + r() * 5; house(x + 0.3, x + w, -194.8 - 9, -194.8, 'z-', { kind: 'shop', floors: 2, flat: k % 2 === 0 }); x += w; }
        house(2.4, 9.4, -213, -206.6, 'z+', { kind: 'shop', floors: 2, ridge: 'x', sign: SIGNS[3] });
        house(-17.5, -10.6, -214, -206.8, 'z+', { kind: 'house', floors: 2, ridge: 'x' });
        // the grid beyond: lanes every 28 m across, every 40–55 m along; lots back to back
        const LX = [-412, -384, -356, -328, -300, -272, -244, -216, -188, -160, -132, -104, -76, -48, -20, 22, 50, 78, 106];
        const LZ = [];
        for (let z = 40; z > -420; z -= 40 + Math.floor(r() * 3) * 6) LZ.push(z);
        for (let i = 0; i < LX.length - 1; i++) {
            const xa = LX[i] + 2.2, xb = LX[i + 1] - 2.2;
            for (let j = 0; j < LZ.length - 1; j++) {
                const za = LZ[j] - 2.2, zb = LZ[j + 1] + 2.2;
                for (const half of [0, 1]) {
                    const hx0 = half ? (xa + xb) / 2 + 0.3 : xa, hx1 = half ? xb : (xa + xb) / 2 - 0.3;
                    if (Math.abs((hx0 + hx1) / 2) < 22 && za > -200) continue;   // the station road's own lots
                    if (hx0 < -890 && hx1 > -1010) continue;
                    let z = za;
                    while (z > zb + 4) {
                        const w = 8 + r() * 6, z0 = Math.max(z - w, zb);
                        if (z0 < -112 && z > -128) { z = -128; continue; }   // the railway's strip
                        if (z - z0 < 4) break;
                        const big = r() < 0.07;
                        house(hx0 + 0.6, hx1 - 0.6, z0 + 0.4, z - 0.4, half ? 'x+' : 'x-', big ? { floors: 3 + Math.floor(r() * 2), flat: true, kind: 'apt' } : {});
                        z = z0;
                    }
                }
            }
        }
        return out;
    }
    const LOTS = build();
    // the far town: a house to every cell of 26 m from 380 m out to the hills, painted small
    const FARTOWN = (() => {
        const out = [], r = P.rng('crossing/fartown');
        for (let x = -2900; x < 600; x += 26) for (let z = -2900; z < 900; z += 26) {
            if (Math.hypot(x - 40, z + 20) < 380 || (x > -1010 && x < -890) || r() < 0.18) continue;
            const w = 7 + r() * 9, d = 6 + r() * 7;
            out.push({ x: x + r() * 12, z: z + r() * 12, w, d, h: 5 + r() * 5 + (r() < 0.06 ? 10 : 0), wall: WALLS[Math.floor(r() * WALLS.length)], roofc: ROOFS[Math.floor(r() * ROOFS.length)], flat: r() < 0.2, lit: r() });
        }
        return out;
    })();

    // ------------------------------------------------------------------ a house
    const CURT = ['#f4ede6', '#f1cfd6', '#cfe6d8', '#d3dcf0', '#f3e2b4', '#e9d9c4'].map(pc);
    // the face of a wall: o its foot at u = 0, U along it (unit), its length, its normal
    function faceOf(b, side) {
        if (side === 'x-') return { o: [b.x0, 0, b.z1], U: [0, 0, -1], len: b.z1 - b.z0, n: [-1, 0, 0] };
        if (side === 'x+') return { o: [b.x1, 0, b.z0], U: [0, 0, 1], len: b.z1 - b.z0, n: [1, 0, 0] };
        if (side === 'z-') return { o: [b.x0, 0, b.z0], U: [1, 0, 0], len: b.x1 - b.x0, n: [0, 0, -1] };
        return { o: [b.x1, 0, b.z1], U: [-1, 0, 0], len: b.x1 - b.x0, n: [0, 0, 1] };
    }
    function houseLit(b, mode) { return mode ? b.lit < 0.78 : b.lit < 0.3; }
    function house(T, b) {
        const { c, g, mode } = T, ctr = [(b.x0 + b.x1) / 2, b.h / 2, (b.z0 + b.z1) / 2], s = T.S(ctr);
        if (!T.on(ctr, 400 + s * 12)) return;
        const r = P.rng('h' + b.id), hv = (k) => P.h1(b.id * 31 + 7, k);
        const gable = b.roof === 'gable', hip = b.roof === 'hip', ridgeZ = b.ridge === 'z';
        const sides = ['x-', 'x+', 'z-', 'z+'].map((sd) => ({ sd, f: faceOf(b, sd) })).filter((e) => T.sees(e.f.o, e.f.n));
        const thin = clamp(s * 0.03, 0.5, 1.6);
        // the walls
        for (const { sd, f } of sides) {
            const isEnd = gable && (ridgeZ ? sd[0] === 'z' : sd[0] === 'x');
            const q = (u, v) => [f.o[0] + f.U[0] * u, v, f.o[2] + f.U[2] * u];
            const pts = [q(0, 0), q(f.len, 0), q(f.len, b.h), ...(isEnd ? [q(f.len / 2, b.h + b.rise)] : []), q(0, b.h)];
            const col = T.L(b.wall, f.n, ctr);
            T.Q(pts, col, { seed: 'hw' + b.id + sd, drift: 0.035, dir: Math.PI / 2, wob: s > 8 ? 0.5 : 0, flat: s < 5, streak: 0.8 });
            if (s < 2.2) continue;
            // a darker band at the foot (the splash of the rain), the eaves' shade along the top
            if (s > 5) T.F([q(0, 0), q(f.len, 0), q(f.len, 0.45), q(0, 0.45)], mul(col, 0.82), 0.7);
            if (s > 3) {
                const a = c.pt(q(f.len / 2, b.h)), bb = c.pt(q(f.len / 2, b.h - 0.7));
                P.veil(g, boxed(c.poly([q(0, b.h - 0.7), q(f.len, b.h - 0.7), q(f.len, b.h), q(0, b.h)])), a, bb, mul(col, 0.55), 0.55, 0);
            }
            // the windows, floor by floor
            const on = houseLit(b, mode), nx = Math.max(1, Math.floor(f.len / 3.1));
            for (let fl = 0; fl < b.floors; fl++) {
                for (let i = 0; i < nx; i++) {
                    const k = P.h1(b.id * 977 + fl * 31 + i, sd.charCodeAt(1) + sd.charCodeAt(0));
                    if (k < 0.22 && !(b.kind === 'apt')) continue;
                    const tall = fl === 0 && k > 0.85 && !b.sign, w = b.kind === 'apt' ? 1.5 : 0.8 + P.h1(b.id, i * 3 + fl) * 0.9, uc = ((i + 0.5) * f.len) / nx;
                    const u0 = uc - w / 2, u1 = uc + w / 2, v0 = fl * 2.85 + (tall ? 0.15 : 0.95), v1 = fl * 2.85 + 2.15;
                    if (b.kind === 'shop' && fl === 0 && sd === b.face) continue;
                    const lamp = on && P.h1(b.id * 13 + fl * 7 + i, 5) < (mode ? 0.55 : 0.3);
                    window_(T, q, u0, u1, v0, v1, lamp, s, b.id * 100 + fl * 10 + i, f.n, ctr);
                }
            }
            // the downpipe, the meter, an air conditioner's box on its bracket
            if (s > 7) {
                T.L3(q(0.12, 0), q(0.12, b.h), mul(col, 0.62), 0.07, { seed: 'dp' + b.id + sd, alpha: 0.8, max: 4 });
                if (hv(2) < 0.5) {
                    const u = f.len * (0.3 + hv(3) * 0.4);
                    T.F([q(u, 2.95), q(u + 0.75, 2.95), q(u + 0.75, 3.5), q(u, 3.5)], T.L('#d8d8cc', f.n, ctr), 1);
                    if (s > 14) T.dab3(q(u + 0.37, 3.22), 0.4, 0.4, mul(col, 0.4), { seed: 'ac' + b.id });
                }
            }
        }
        // the roof
        roof(T, b, ctr, s);
        // a shop's front: the shutter down, its sign over it, a lamp in a little window above
        if (b.kind === 'shop') shopFront(T, b, ctr, s);
    }
    function window_(T, q, u0, u1, v0, v1, lamp, s, id, n, ctr) {
        const { g, c, mode } = T, frame = T.L('#c9cbc4', n, ctr), glass = T.L(mode ? '#2a3a52' : '#8b9cb3', n, ctr);
        const pts = [q(u0, v0), q(u1, v0), q(u1, v1), q(u0, v1)];
        if (s < 3) { T.F(pts, lamp ? WINW : glass, lamp ? 0.85 : 0.6); return; }
        T.F([q(u0 - 0.05, v0 - 0.05), q(u1 + 0.05, v0 - 0.05), q(u1 + 0.05, v1 + 0.05), q(u0 - 0.05, v1 + 0.05)], frame, 0.9);
        const warm = P.h1(id, 9) < 0.45, lc = warm ? WINW : WINC;
        if (lamp) {
            const sc = boxed(c.poly(pts));
            if (sc.length > 2) P.grade(g, sc, c.pt(q((u0 + u1) / 2, v1)), c.pt(q((u0 + u1) / 2, v0)), [lc, mix(lc, warm ? '#f2a95e' : '#c6d6bb', 0.35)], { seed: 'wl' + id, flat: s < 12, wob: 0.3 });
            // curtains drawn to the sides, one of them half across
            const cc = mix(CURT[Math.floor(P.h1(id, 3) * CURT.length)], lc, 0.35), k = P.h1(id, 4);
            T.F([q(u0, v0), q(u0 + (u1 - u0) * (0.18 + k * 0.25), v0), q(u0 + (u1 - u0) * (0.12 + k * 0.2), v1), q(u0, v1)], cc, 0.85);
            if (k > 0.4) T.F([q(u1 - (u1 - u0) * 0.22, v0), q(u1, v0), q(u1, v1), q(u1 - (u1 - u0) * 0.16, v1)], cc, 0.85);
            if (s > 9 && P.h1(id, 6) < 0.35) T.dab3(q((u0 + u1) / 2 + 0.1, (v0 + v1) / 2), 0.25, 0.5, mix(lc, '#5a4636', 0.6), { seed: 'fig' + id, alpha: 0.5 });
            T.halo(q((u0 + u1) / 2, (v0 + v1) / 2), Math.max(0.9, (u1 - u0) * 0.9), lc, mode ? 0.22 : 0.1);
        } else {
            const sc = boxed(c.poly(pts));
            if (sc.length > 2) P.grade(g, sc, c.pt(q(u0, v1)), c.pt(q(u1, v0)), [mix(glass, '#6f7f96', 0.2), glass, mul(glass, 0.8)], { seed: 'wg' + id, flat: s < 12, wob: 0.3 });
            if (s > 10 && P.h1(id, 7) < 0.5) T.F([q(u0, v0), q(u1, v0), q(u1, v1), q(u0, v1)], mix(glass, CURT[Math.floor(P.h1(id, 3) * CURT.length)], 0.25), 0.5);
        }
        if (s > 6) {   // the sash: the meeting rails of the two panes, the sill
            T.L3(q((u0 + u1) / 2, v0), q((u0 + u1) / 2, v1), frame, 0.045, { seed: 'sm' + id, max: 3, alpha: 0.9 });
            T.L3(q(u0 - 0.08, v0 - 0.06), q(u1 + 0.08, v0 - 0.06), mul(frame, 0.9), 0.06, { seed: 'ss' + id, max: 3.5 });
        }
        if (s > 11 && v0 > 2) {   // the storm shutters' box beside the upstairs window
            T.F([q(u0 - 0.55, v0), q(u0 - 0.06, v0), q(u0 - 0.06, v1), q(u0 - 0.55, v1)], mul(frame, 0.85), 0.9);
            for (let k = 1; k < 4; k++) T.L3(q(u0 - 0.55 + k * 0.12, v0), q(u0 - 0.55 + k * 0.12, v1), mul(frame, 0.6), 0.015, { seed: 'sb' + id + k, alpha: 0.5, max: 1.4 });
        }
    }
    function roof(T, b, ctr, s) {
        const { c, g } = T, o = 0.45, y = b.h, rc = b.roofc;
        if (b.roof === 'flat') {
            const pts = [[b.x0, y, b.z0], [b.x1, y, b.z0], [b.x1, y, b.z1], [b.x0, y, b.z1]];
            if (c.eye[1] > y) T.Q(pts, T.L(mix(b.wall, '#8a8f8f', 0.4), [0, 1, 0], ctr), { seed: 'rf' + b.id, flat: s < 5, drift: 0.04, wob: 0.3 });
            if (s > 3) for (const [a, bb] of [[pts[0], pts[1]], [pts[1], pts[2]], [pts[2], pts[3]], [pts[3], pts[0]]]) T.L3([a[0], y + 0.35, a[2]], [bb[0], y + 0.35, bb[2]], T.L(b.wall, [0, 1, 0], ctr, 1.05), 0.12, { seed: 'pp' + b.id + a[0], max: 5 });
            if (s > 4 && b.id % 3 === 0) {   // the water tank on its stand
                const tx = lerp(b.x0, b.x1, 0.7), tz = lerp(b.z0, b.z1, 0.3);
                block(T, tx - 0.9, tx + 0.9, y + 1, y + 2.6, tz - 0.9, tz + 0.9, { top: '#9aa6a8', x: '#b7c1c1', z: '#a9b3b3' }, { seed: 'tank' + b.id });
                T.L3([tx - 0.7, y, tz - 0.7], [tx - 0.7, y + 1, tz - 0.7], '#5a6068', 0.08, { seed: 'tl' + b.id, max: 3 });
                T.L3([tx + 0.7, y, tz + 0.7], [tx + 0.7, y + 1, tz + 0.7], '#5a6068', 0.08, { seed: 'tr' + b.id, max: 3 });
            }
            return;
        }
        const ridgeZ = b.ridge === 'z', planes = [];
        const X0 = b.x0 - o, X1 = b.x1 + o, Z0 = b.z0 - o, Z1 = b.z1 + o, top = y + b.rise, ye = y - 0.25;
        if (b.roof === 'gable') {
            if (ridgeZ) {
                const xm = (b.x0 + b.x1) / 2;
                planes.push({ pts: [[X0, ye, Z0], [X0, ye, Z1], [xm, top, Z1], [xm, top, Z0]], n: [-(top - ye), xm - X0, 0] });
                planes.push({ pts: [[X1, ye, Z1], [X1, ye, Z0], [xm, top, Z0], [xm, top, Z1]], n: [top - ye, X1 - xm, 0] });
            } else {
                const zm = (b.z0 + b.z1) / 2;
                planes.push({ pts: [[X1, ye, Z0], [X0, ye, Z0], [X0, top, zm], [X1, top, zm]], n: [0, zm - Z0, -(top - ye)] });
                planes.push({ pts: [[X0, ye, Z1], [X1, ye, Z1], [X1, top, zm], [X0, top, zm]], n: [0, Z1 - zm, top - ye] });
            }
        } else {
            const xm = (b.x0 + b.x1) / 2, zm = (b.z0 + b.z1) / 2, hw = Math.min(b.x1 - b.x0, b.z1 - b.z0) / 2;
            const ra = ridgeZ ? [xm, top, Math.min(zm, b.z0 + hw)] : [Math.min(xm, b.x0 + hw), top, zm];
            const rb = ridgeZ ? [xm, top, Math.max(zm, b.z1 - hw)] : [Math.max(xm, b.x1 - hw), top, zm];
            const k = top - ye;
            planes.push({ pts: [[X0, ye, Z0], [X0, ye, Z1], ridgeZ ? rb : rb, ra].map((p) => p), n: [-k, (ra[0] - X0) || 1, 0], side: 'x-' });
            planes.push({ pts: [[X1, ye, Z1], [X1, ye, Z0], ra, rb], n: [k, (X1 - rb[0]) || 1, 0], side: 'x+' });
            planes.push({ pts: [[X1, ye, Z0], [X0, ye, Z0], ra], n: [0, (ra[2] - Z0) || 1, -k], side: 'z-' });
            planes.push({ pts: [[X0, ye, Z1], [X1, ye, Z1], rb], n: [0, (Z1 - rb[2]) || 1, k], side: 'z+' });
            if (!ridgeZ) { planes[0].pts = [[X0, ye, Z0], [X0, ye, Z1], ra]; planes[1].pts = [[X1, ye, Z1], [X1, ye, Z0], rb]; planes[2].pts = [[X1, ye, Z0], [X0, ye, Z0], ra, rb]; planes[3].pts = [[X0, ye, Z1], [X1, ye, Z1], rb, ra]; }
        }
        for (const pl of planes) {
            const nl = Math.hypot(...pl.n), n = pl.n.map((v) => v / nl);
            const m = pl.pts.reduce((a, p) => [a[0] + p[0] / pl.pts.length, a[1] + p[1] / pl.pts.length, a[2] + p[2] / pl.pts.length], [0, 0, 0]);
            if (!T.sees(m, n)) continue;
            const col = T.L(rc, n, ctr), sc = boxed(c.poly(pl.pts));
            if (sc.length < 3) continue;
            P.area(g, sc, col, { seed: 'rp' + b.id + pl.pts[0][0], drift: 0.04, flat: s < 4, wob: s > 8 ? 0.5 : 0, streak: 0.7 });
            if (s > 4.5) {   // the rows of tiles, ruled down the fall line, and their courses
                const [e0, e1] = [pl.pts[0], pl.pts[1]], apexA = pl.pts[pl.pts.length - 1], apexB = pl.pts[2] ?? apexA, len = Math.hypot(e1[0] - e0[0], e1[2] - e0[2]);
                const n2 = Math.min(90, Math.round(len / 0.3)), courses = Math.round(Math.hypot(apexA[0] - e0[0], apexA[1] - e0[1], apexA[2] - e0[2]) / 0.3);
                g.save();
                P.path(g, sc);
                g.clip();
                const dark = mul(col, 0.8), light = mix(col, '#ffffff', 0.08);
                if (s > 9) for (let k = 1; k < n2; k++) { const u = k / n2, a = lerp3(e0, e1, u), bq = lerp3(apexA, apexB, u); T.L3(a, bq, dark, 0.03, { seed: 'tr' + b.id + k, alpha: 0.45, max: 1.6, dry: 0.2 }); }
                for (let k = 1; k < courses; k++) { const u = k / courses; T.L3(lerp3(e0, apexA, u), lerp3(e1, apexB, u), k % 2 ? dark : light, 0.035, { seed: 'tc' + b.id + k, alpha: 0.5, max: 1.8, dry: 0.25 }); }
                g.restore();
            }
            if (s > 2.5) T.L3(pl.pts[0], pl.pts[1], mul(col, 0.55), 0.1, { seed: 'ev' + b.id + pl.pts[0][0], max: 3.4 });
        }
        if (s > 3 && b.roof === 'gable') {   // the ridge's capping tiles
            const a = planes[0].pts[2], bb = planes[0].pts[3];
            T.L3(a, bb, T.L(mul(rc, 0.75), [0, 1, 0], ctr), 0.2, { seed: 'rg' + b.id, max: 5 });
        }
        if (s > 6 && b.id % 4 === 1) {   // a television aerial on a mast
            const p = [lerp(b.x0, b.x1, 0.3), top, lerp(b.z0, b.z1, 0.6)];
            T.L3([p[0], top - 0.4, p[2]], [p[0], top + 2.4, p[2]], '#3c4350', 0.04, { seed: 'am' + b.id, max: 2.2 });
            for (let k = 0; k < 4; k++) T.L3([p[0] - 0.7 + k * 0.1, top + 2.2 - k * 0.12, p[2] - 0.4], [p[0] + 0.7 - k * 0.1, top + 2.2 - k * 0.12, p[2] + 0.4], '#3c4350', 0.02, { seed: 'ae' + b.id + k, max: 1.6 });
        }
    }
    function shopFront(T, b, ctr, s) {
        const f = faceOf(b, b.face);
        if (!T.sees(f.o, f.n) || s < 2) return;
        const { c } = T, q = (u, v) => [f.o[0] + f.U[0] * u, v, f.o[2] + f.U[2] * u];
        const sh = T.L('#9aa0a2', f.n, ctr);
        T.Q([q(0.3, 0), q(f.len - 0.3, 0), q(f.len - 0.3, 2.5), q(0.3, 2.5)], sh, { seed: 'sh' + b.id, drift: 0.03, flat: s < 6, streak: 0.3 });
        if (s > 5) for (let v = 0.12; v < 2.5; v += 0.12) T.L3(q(0.3, v), q(f.len - 0.3, v), mul(sh, 0.72), 0.012, { seed: 'shl' + b.id + v.toFixed(2), alpha: 0.7, max: 1.4 });
        T.F([q(0.2, 2.5), q(f.len - 0.2, 2.5), q(f.len - 0.2, 2.82), q(0.2, 2.82)], mul(sh, 0.5), 1);
        if (b.sign) {
            const [txt, bg, fg] = b.sign, n = [...txt].length, w = Math.min(f.len - 1, n * 0.9 + 0.6), u0 = (f.len - w) / 2;
            const sc = T.L(bg, f.n, ctr, 1.5);
            T.Q([q(u0, 3.0), q(u0 + w, 3.0), q(u0 + w, 3.85), q(u0, 3.85)], sc, { seed: 'sg' + b.id, flat: s < 8 });
            T.text3(txt, add3(q(u0 + 0.3, 3.75), [0, 0, 0]), f.U.map((v) => v * 0.68), [0, -0.66, 0], T.L(fg, f.n, ctr, 1.6), { seed: 'sgt' + b.id, gap: 0.2 });
        }
    }
    // the far town: boxes with a roof's colour on top, drawn small
    function farTown(T) {
        const { c } = T, list = FARTOWN.map((h) => ({ h, d: c.dist([h.x, 0, h.z]) })).filter((e) => e.d > 360 && c.depth([e.h.x, 0, e.h.z]) > 50).sort((a, b) => b.d - a.d);
        for (const { h } of list) {
            const p = c.pt([h.x, 0, h.z]);
            if (p[0] < -60 || p[0] > W + 60) continue;
            const x0 = h.x - h.w / 2, x1 = h.x + h.w / 2, z0 = h.z - h.d / 2, z1 = h.z + h.d / 2, ctr = [h.x, h.h / 2, h.z];
            const nx = c.eye[0] < x0 ? -1 : 1, nz = c.eye[2] < z0 ? -1 : 1, fx = nx < 0 ? x0 : x1, fz = nz < 0 ? z0 : z1;
            T.F([[fx, 0, z0], [fx, 0, z1], [fx, h.h, z1], [fx, h.h, z0]], T.L(h.wall, [nx, 0, 0], ctr));
            T.F([[x0, 0, fz], [x1, 0, fz], [x1, h.h, fz], [x0, h.h, fz]], T.L(h.wall, [0, 0, nz], ctr, 0.9));
            if (h.flat) T.F([[x0, h.h, z0], [x1, h.h, z0], [x1, h.h, z1], [x0, h.h, z1]], T.L(mix(h.wall, '#888c8c', 0.4), [0, 1, 0], ctr));
            else T.F([[x0 - 0.4, h.h, z0 - 0.4], [x1 + 0.4, h.h, z0 - 0.4], [x1 + 0.4, h.h, z1 + 0.4], [x0 - 0.4, h.h, z1 + 0.4], [h.x, h.h + 2.2, h.z]].slice(0, 4).concat([]), T.L(h.roofc, [0, 1, 0], ctr));
            if (T.mode && h.lit < 0.5) {
                const w = c.P({ x: fx, y: h.h * 0.45, z: h.z });
                if (w.depth > 1) { const sz = Math.max(0.9, w.s * 1.1); P.dab(T.g, w.x, w.y, sz, sz * 0.8, 0, h.lit < 0.25 ? WINW : WINC, { alpha: 0.85, seed: Math.round(h.x * 7 + h.z) }); }
            }
        }
    }

    // ------------------------------------------------------------------ the ground
    // the station road, its gutters and walls' feet, markings; the lanes of the grid
    const ASPH = pc('#5d6168'), PAVE = pc('#8e8f88'), GRAVEL = pc('#7b766b');
    function ground(T, o = {}) {
        const { c, g, mode } = T, up = [0, 1, 0];
        const at = (x, z) => [x, 0, z], gl = (col, x, z) => T.L(col, up, at(x, z));
        // the earth under everything (yards, the gaps between houses)
        T.Q([[-3000, -0.02, 1200], [800, -0.02, 1200], [800, -0.02, -3000], [-3000, -0.02, -3000]], gl('#6c6a61', -40, -120), { seed: 'earth', drift: 0.05, wob: 0, streak: 0.6, len: 160 });
        // the lanes of the grid (only where a wide view sees them)
        if (o.lanes) {
            const LX = [-412, -384, -356, -328, -300, -272, -244, -216, -188, -160, -132, -104, -76, -48, -20, 22, 50, 78, 106];
            for (const x of LX) T.F([[x - 2, 0, 60], [x + 2, 0, 60], [x + 2, 0, -430], [x - 2, 0, -430]], gl(ASPH, x, -150));
            for (let z = 40, k = 0; z > -430; z -= 46, k++) T.F([[-430, 0, z + 2], [120, 0, z + 2], [120, 0, z - 2], [-430, 0, z - 2]], gl(ASPH, -150, z));
            // the river and its banks, far off
            T.Q([[-1010, 0.01, 1200], [-890, 0.01, 1200], [-890, 0.01, -3000], [-1010, 0.01, -3000]], mode ? pc('#2c3a52') : Sky.at(-80, 4), { seed: 'river', drift: 0.06, wob: 0, streak: 1.4, dir: 0 });
            for (const x of [-1010, -890]) T.L3([x, 0.4, 1200], [x, 0.4, -3000], gl('#9a9c8e', x, -600), 1.5, { n: 30, seed: 'bank' + x, max: 3 });
        }
        // the station road from the avenue to the T, and the road along the T
        const road = (pts, seed) => T.Q(pts, gl(ASPH, pts[0][0], pts[0][2]), { seed, drift: 0.045, wob: 0, streak: 1.2, len: 140, dir: 0.02 });
        road([[-ROAD.lot, 0, 30], [ROAD.lot, 0, 30], [ROAD.lot, 0, -RAIL.bed[0] * 0 - 197], [-ROAD.lot, 0, -197]], 'road');
        road([[-400, 0, -194.8], [400, 0, -194.8], [400, 0, -206], [-400, 0, -206]], 'xbar');
        // the store's pavement, its tiles; the far pavement of the T
        T.Q([[-60, 0.03, XBAR.kerbS], [60, 0.03, XBAR.kerbS], [60, 0.03, XBAR.front], [-60, 0.03, XBAR.front]], gl(PAVE, -4, -205), { seed: 'spave', drift: 0.04, wob: 0, streak: 0.7 });
        T.Q([[-60, 0.03, XBAR.far], [-4.5, 0.03, XBAR.far], [-4.5, 0.03, XBAR.kerbN], [-60, 0.03, XBAR.kerbN]], gl(PAVE, -10, -196), { seed: 'fpave1', drift: 0.04, wob: 0 });
        T.Q([[4.5, 0.03, XBAR.far], [60, 0.03, XBAR.far], [60, 0.03, XBAR.kerbN], [4.5, 0.03, XBAR.kerbN]], gl(PAVE, 10, -196), { seed: 'fpave2', drift: 0.04, wob: 0 });
        const s0 = T.S([0, 0, -150]);
        // the gutters' concrete covers and the edge lines
        for (const sd of [-1, 1]) {
            T.Q([[sd * ROAD.half, 0.01, 30], [sd * ROAD.gutter, 0.01, 30], [sd * ROAD.gutter, 0.01, -195], [sd * ROAD.half, 0.01, -195]], gl('#8c8b83', sd * 3.7, -100), { seed: 'gut' + sd, drift: 0.04, wob: 0, streak: 0.4 });
            T.Q([[sd * ROAD.gutter, 0.02, 30], [sd * ROAD.lot, 0.02, 30], [sd * ROAD.lot, 0.02, -195], [sd * ROAD.gutter, 0.02, -195]], gl('#77766e', sd * 4.2, -100), { seed: 'strip' + sd, drift: 0.05, wob: 0, streak: 0.4 });
            for (const [za, zb] of [[30, -113], [-127.5, -194.5]]) {
                T.Q([[sd * (ROAD.line - 0.08), 0.012, za], [sd * (ROAD.line + 0.08), 0.012, za], [sd * (ROAD.line + 0.08), 0.012, zb], [sd * (ROAD.line - 0.08), 0.012, zb]], gl('#e3e1d6', sd * 3, -100, 1.1), { seed: 'el' + sd + za, drift: 0.06, wob: 0.5, flat: false, streak: 0.5 });
                // the covers' joints every 0.6 m, near the eye only
                for (let z = za; z > zb; z -= 0.6) {
                    if (c.dist([sd * 3.7, 0, z]) > 45) continue;
                    T.L3([sd * ROAD.half, 0.015, z], [sd * ROAD.gutter, 0.015, z], gl('#5d5c56', sd * 3.7, z), 0.025, { seed: 'gj' + sd + z.toFixed(1), alpha: 0.7, max: 2 });
                    if (Math.round(z / 0.6) % 7 === 0) for (let k = 0; k < 4; k++) T.L3([sd * (ROAD.half + 0.06 + k * 0.08), 0.016, z - 0.1], [sd * (ROAD.half + 0.06 + k * 0.08), 0.016, z - 0.5], gl('#3d3c38', sd * 3.7, z), 0.03, { seed: 'gr' + sd + z.toFixed(1) + k, max: 2 });
                }
            }
            T.L3([sd * ROAD.half, 0.02, 30], [sd * ROAD.half, 0.02, -195], gl('#4a4c50', sd * 3.5, -100), 0.04, { n: 30, seed: 'kerb' + sd, alpha: 0.8, max: 3 });
        }
        // the dashed centre line, the stop lines and トマレ before the crossing, patches, cracks
        for (const [za, zb] of [[30, -112], [-128, -194]]) for (let z = za; z > zb; z -= 9) T.Q([[-0.07, 0.012, z], [0.07, 0.012, z], [0.07, 0.012, z - 4], [-0.07, 0.012, z - 4]], gl('#d9d7cc', 0, z, 1.05), { seed: 'cl' + z, wob: 0.4, flat: true, alpha: 0.85 });
        T.Q([[0, 0.013, -112.6], [3.5, 0.013, -112.6], [3.5, 0.013, -112.15], [0, 0.013, -112.15]], gl('#e3e1d6', 2, -112, 1.1), { seed: 'stopF', wob: 0.4, drift: 0.05 });
        T.Q([[-3.5, 0.013, -127.4], [0, 0.013, -127.4], [0, 0.013, -126.95], [-3.5, 0.013, -126.95]], gl('#e3e1d6', -2, -127, 1.1), { seed: 'stopN', wob: 0.4, drift: 0.05 });
        // トマレ for the lane coming towards the crossing from our side, stretched as it is painted
        T.text3('トマレ', [-3.0, 0.014, -129.3], [0.75, 0, 0], [0, 0, -1.9], gl('#e3e1d6', -1.5, -130, 1.08), { seed: 'tomare', gap: 0.18, wk: 0.1 });
        T.text3('トマレ', [3.0, 0.014, -110.7], [-0.75, 0, 0], [0, 0, 1.9], gl('#e3e1d6', 1.5, -110, 1.08), { seed: 'tomare2', gap: 0.18, wk: 0.1 });
        const rr = P.rng('road/wear');
        for (let k = 0; k < 40; k++) {
            const x = -3.2 + rr() * 6.4, z = -100 - rr() * 95, a = rr() * 3.1, l = 0.4 + rr() * 1.4;
            if (z > -128 && z < -112) continue;
            if (c.dist([x, 0, z]) > 60) continue;
            T.L3([x, 0.012, z], [x + Math.cos(a) * l * 0.4, 0.012, z + Math.sin(a) * l], gl(rr() < 0.5 ? '#45494f' : '#73767b', x, z), 0.03, { seed: 'rc' + k, alpha: 0.6, dry: 0.5, max: 2.4, n: 2 });
        }
        for (const [x, z, w, l] of [[-1.6, -135.5, 1.8, 2.6], [1.2, -158, 2.2, 1.6], [-0.4, -176, 1.4, 3.2], [1.4, -104, 1.6, 2.2]]) T.Q([[x, 0.011, z], [x + w, 0.011, z], [x + w, 0.011, z - l], [x, 0.011, z - l]], gl(mul(ASPH, 0.86), x, z), { seed: 'pt' + z, drift: 0.04, wob: 0.8, alpha: 0.8, flat: true });
        for (const [x, z] of [[0.6, -150], [-0.8, -182], [0.4, -88]]) {   // manholes
            const ring = (R) => Array.from({ length: 18 }, (_, i) => [x + Math.cos((i / 18) * 6.283) * R, 0.014, z + Math.sin((i / 18) * 6.283) * R]);
            T.F(ring(0.36), gl('#787a7c', x, z));
            T.F(ring(0.3), gl('#4f5256', x, z));
            if (T.S([x, 0, z]) > 30) for (let k = -2; k <= 2; k++) T.L3([x + k * 0.1, 0.015, z - 0.25], [x + k * 0.1, 0.015, z + 0.25], gl('#6e7175', x, z), 0.02, { seed: 'mh' + z + k, alpha: 0.8, max: 2 });
        }
        // the T's markings: the stop line before it, the zebra the store's window sees
        T.Q([[-3.5, 0.013, -194.6], [0, 0.013, -194.6], [0, 0.013, -194.15], [-3.5, 0.013, -194.15]], gl('#e3e1d6', -2, -194, 1.1), { seed: 'stopT', wob: 0.4 });
        for (let x = -4.75 + 0.45, k = 0; x <= -1.75; x += 0.9, k++) {
            // (konbini.js: stripes from kz 0.25 for 3 m, every 0.9 from kx −8.75 to −2.9)
            const kx0 = -8.75 + k * 0.9, z0 = -206 - kx0, z1 = z0 - 0.45;
            T.Q([[-4.75, 0.014, z0], [-1.75, 0.014, z0], [-1.75, 0.014, z1], [-4.75, 0.014, z1]], gl('#dcdbd0', -3, z0, 1.08), { seed: 'zb' + k, wob: 0.5, drift: 0.05, flat: false, streak: 0.7, dir: 0 });
        }
        T.L3([-400, 0.03, XBAR.kerbS], [400, 0.03, XBAR.kerbS], gl('#9b9b93', 0, -203), 0.12, { n: 40, seed: 'kS', max: 5 });
        T.L3([-400, 0.03, XBAR.kerbN], [-4.5, 0.03, XBAR.kerbN], gl('#9b9b93', -6, -197), 0.12, { n: 30, seed: 'kN1', max: 5 });
        T.L3([4.5, 0.03, XBAR.kerbN], [400, 0.03, XBAR.kerbN], gl('#9b9b93', 6, -197), 0.12, { n: 30, seed: 'kN2', max: 5 });
        for (let x = -60; x < 60; x += 5.2) T.Q([[x, 0.012, -200.12], [x + 2.4, 0.012, -200.12], [x + 2.4, 0.012, -200.28], [x, 0.012, -200.28]], gl('#c9c8bf', x, -200, 1.05), { seed: 'xl' + x, wob: 0.4, flat: true, alpha: 0.8 });
    }

    // ------------------------------------------------------------------ the railway
    const BALLAST = pc('#8a857b'), SLEEPER = pc('#a9a59b'), RAILC = pc('#5b5552'), BOARD = pc('#6f5f50');
    function railway(T, o = {}) {
        const { c, g, mode } = T, up = [0, 1, 0], [zb0, zb1] = RAIL.bed, near = (p) => c.dist(p) < (o.reach ?? 70);
        const gl = (col, x, z, k) => T.L(col, up, [x, 0, z], k);
        const X0 = o.x0 ?? -260, X1 = o.x1 ?? 260;
        // the bed: ballast either side of the road, its shoulders, the crossing's boards
        for (const [xa, xb] of [[X0, -ROAD.half - 0.15], [ROAD.half + 0.15, X1]]) {
            T.Q([[xa, 0.12, zb0], [xb, 0.12, zb0], [xb, 0.12, zb1], [xa, 0.12, zb1]], gl(BALLAST, (xa + xb) / 2, RAIL.z), { seed: 'bal' + xa, drift: 0.08, wob: 0, streak: 1.3, len: 60, bw: 4 });
            for (const z of [zb0, zb1]) T.Q([[xa, 0.12, z], [xb, 0.12, z], [xb, -0.02, z + (z < RAIL.z ? -0.45 : 0.45)], [xa, -0.02, z + (z < RAIL.z ? -0.45 : 0.45)]], gl(mul(BALLAST, 0.9), (xa + xb) / 2, z), { seed: 'sh' + xa + z, drift: 0.08, wob: 0, streak: 1 });
            // the stones: dabs of light and dark, near the eye
            const rs = P.rng('stones' + xa);
            for (let k = 0; k < 2600; k++) {
                const x = lerp(Math.max(xa, -40), Math.min(xb, 40), rs()), z = lerp(zb0 - 0.4, zb1 + 0.4, rs()), p = [x, 0.13, z];
                const m = c.P({ x, y: 0.13, z });
                if (m.depth < 1 || m.s < 14 || m.x < -20 || m.x > W + 20 || m.y > H + 20) continue;
                const sz = (0.05 + rs() * 0.05) * m.s;
                P.dab(g, m.x, m.y, sz, sz * 0.7, rs() * 3, gl(rs() < 0.5 ? '#a6a196' : rs() < 0.5 ? '#635f57' : '#8f8a80', x, z, 0.9 + rs() * 0.3), { seed: k, alpha: 0.85 });
            }
        }
        // the deck: boards along the rails from one side of the road to the other
        const [zd0, zd1] = RAIL.deck;
        T.Q([[-ROAD.half - 0.15, 0.14, zd0], [ROAD.half + 0.15, 0.14, zd0], [ROAD.half + 0.15, 0.14, zd1], [-ROAD.half - 0.15, 0.14, zd1]], gl(BOARD, 0, RAIL.z), { seed: 'deck', drift: 0.06, wob: 0, streak: 1.3, dir: 0, len: 120 });
        for (let z = zd0, k = 0; z < zd1 - 0.05; z += 0.3, k++) {
            const zz = z + 0.3, col = gl(tone(BOARD, (P.h1(k, 3) - 0.5) * 0.12), 0, z);
            T.Q([[-ROAD.half - 0.15, 0.141, z + 0.015], [ROAD.half + 0.15, 0.141, z + 0.015], [ROAD.half + 0.15, 0.141, zz - 0.015], [-ROAD.half - 0.15, 0.141, zz - 0.015]], col, { seed: 'bd' + k, drift: 0.07, wob: 0.3, streak: 1.4, dir: 0, len: 90, bw: 2 });
            T.L3([-ROAD.half - 0.15, 0.142, z], [ROAD.half + 0.15, 0.142, z], gl('#3a3029', 0, z), 0.02, { seed: 'bj' + k, alpha: 0.8, max: 2.2 });
            if (T.S([0, 0, z]) > 40) for (let x = -3.3; x < 3.6; x += 1.15) {   // the bolts, a split, a worn hollow
                T.dab3([x + P.h1(k, x * 3) * 0.2, 0.143, z + 0.15], 0.035, 0.03, gl('#2f2823', x, z), { seed: 'bb' + k + x });
                if (P.h1(k, x * 7) < 0.25) T.L3([x, 0.143, z + 0.08 + P.h1(k, 5) * 0.1], [x + 0.6, 0.143, z + 0.1 + P.h1(k, 6) * 0.1], gl('#4a3d33', x, z), 0.012, { seed: 'bs' + k + x, alpha: 0.7, max: 1.6 });
            }
        }
        // the sleepers on the ballast, the rails over everything, the flangeways in the deck
        for (const tz of RAIL.track) {
            for (let x = X0; x < X1; x += 0.62) {
                if (Math.abs(x) < ROAD.half + 0.3 || !near([x, 0, tz])) continue;
                const p = [x, 0.14, tz], s = T.S(p);
                if (s < 4 || !T.on(p)) continue;
                block(T, x - 0.1, x + 0.1, 0.12, 0.17, tz - 1.0, tz + 1.0, { top: SLEEPER, x: mul(SLEEPER, 0.8), z: mul(SLEEPER, 0.7) }, { seed: 'sl' + tz + x.toFixed(1), flat: true });
            }
            for (const sd of [-1, 1]) {
                const z = tz + sd * RAIL.half;
                if (Math.abs(sd) && c.eye[1] > 0) T.L3([X0, RAIL.top, z], [X1, RAIL.top, z], gl(RAILC, 0, z), 0.075, { n: 40, seed: 'rl' + z, max: 12, wob: 0.05, dry: 0, taper: false });
                // the head polished by the wheels, catching the light
                T.L3([X0, RAIL.top + 0.012, z - 0.012], [X1, RAIL.top + 0.012, z - 0.012], mode ? pc('#b9c3c8') : pc('#efe4dc'), 0.022, { n: 40, seed: 'rh' + z, max: 3.4, wob: 0.04, dry: 0.15, taper: false });
                T.L3([-ROAD.half - 0.15, 0.143, z - sd * 0.06], [ROAD.half + 0.15, 0.143, z - sd * 0.06], gl('#231d19', 0, z), 0.05, { n: 4, seed: 'fw' + z, max: 6, taper: false });
            }
        }
        // the low fences along the line, the cable trough, a relay box by the crossing
        for (const zf of [-115.4, -124.6]) {
            for (const [xa, xb] of [[X0, -5.2], [5.2, X1]]) {
                if (zf > -116 && xa < 0) continue;   // the platform is on that side
                for (let x = Math.ceil(xa / 2) * 2; x < xb; x += 2) if (near([x, 0, zf])) T.L3([x, 0, zf], [x, 1.1, zf], gl('#8a8f86', x, zf), 0.05, { seed: 'fp' + zf + x, max: 4 });
                T.L3([xa, 1.05, zf], [xb, 1.05, zf], gl('#9aa096', 0, zf), 0.04, { n: 20, seed: 'fr1' + zf + xa, max: 3 });
                T.L3([xa, 0.6, zf], [xb, 0.6, zf], gl('#7d8279', 0, zf), 0.03, { n: 20, seed: 'fr2' + zf + xa, max: 2.4 });
            }
        }
        block(T, 4.8, 5.5, 0, 1.3, -124.3, -123.9, { top: '#aab0a8', x: '#8f958d', z: '#9ea49c' }, { seed: 'relay' });
        T.text3('キケン', [4.9, 1.0, -124.31], [0.14, 0, 0], [0, -0.16, 0], '#b8402c', { seed: 'kiken' });
    }
    // the overhead line: masts every 50 m beside the tracks, their arms, the wires
    function catenary(T, o = {}) {
        const { c } = T, up = [0, 1, 0], gl = (col, x, z) => T.L(col, [0, 0, -1], [x, 3, z]);
        const MASTS = o.masts ?? [-162, -112, -62, -12.5, 37.5, 87.5, 137.5];
        for (const mx of MASTS) {
            for (const zm of [-115.1, -124.9]) {
                const p = [mx, 0, zm];
                if (!T.on([mx, 3, zm], 600)) continue;
                const w = 0.16;
                T.Q([[mx - w, 0, zm], [mx + w, 0, zm], [mx + w * 0.8, 7.6, zm], [mx - w * 0.8, 7.6, zm]], gl('#8f948c', mx, zm), { seed: 'mast' + mx + zm, flat: T.S(p) < 8, drift: 0.04, dir: Math.PI / 2 });
                const inward = zm > RAIL.z ? -1 : 1;
                T.L3([mx, 6.6, zm], [mx, 6.3, RAIL.track[zm > RAIL.z ? 0 : 1]], '#59605e', 0.06, { seed: 'arm' + mx + zm, max: 5 });
                T.L3([mx, 5.55, zm], [mx, 5.5, RAIL.track[zm > RAIL.z ? 0 : 1] + inward * 0.2], '#59605e', 0.05, { seed: 'arm2' + mx + zm, max: 4 });
                T.dab3([mx, 6.0, zm + inward * 0.4], 0.12, 0.25, '#c5c9bf', { seed: 'ins' + mx });
            }
        }
        for (const tz of RAIL.track) {
            for (let i = 0; i < MASTS.length - 1; i++) {
                const a = MASTS[i], b = MASTS[i + 1];
                T.sag([a, 6.3, tz], [b, 6.3, tz], 0.5, '#2d3440', 0.025, { seed: 'msg' + tz + a, n: 8, max: 2.4 });
                T.L3([a, RAIL.wire, tz + (i % 2 ? 0.15 : -0.15)], [b, RAIL.wire, tz + (i % 2 ? -0.15 : 0.15)], '#2d3440', 0.022, { seed: 'cw' + tz + a, n: 8, max: 2.2, dry: 0, wob: 0.05, taper: false });
                for (let k = 1; k < 6; k++) { const x = lerp(a, b, k / 6), dy = 0.5 * 4 * (k / 6) * (1 - k / 6); T.L3([x, 6.3 - dy, tz], [x, RAIL.wire, tz], '#2d3440', 0.01, { seed: 'dr' + tz + x.toFixed(1), max: 1.2, alpha: 0.8 }); }
            }
        }
        // the feeder along the masts' tops
        for (const zm of [-115.1, -124.9]) for (let i = 0; i < MASTS.length - 1; i++) T.sag([MASTS[i], 7.5, zm], [MASTS[i + 1], 7.5, zm], 0.9, '#2d3440', 0.03, { seed: 'fd' + zm + i, n: 8, max: 2.6 });
    }

    // ------------------------------------------------------------------ the crossing's gear
    // An alarm: a pole striped at its foot, the X of yellow and black boards (its back plain grey
    // from behind), the two red lamps in their hoods on a black board (on both faces), the arrows'
    // box under them, the bell on top. Its barrier stands beside it on the road's side: a housing
    // and the striped arm (drawn live: arm()).
    const YEL = pc('#e8c232'), BLK = pc('#2a2a2e'), LAMPR = pc('#ff4a3a'), LENS = pc('#6a2a28');
    const ALARMS = [
        { id: 'A', x: GATE.x, z: GATE.far, face: 1, arm: -1 },
        { id: 'B', x: -GATE.x, z: GATE.far, face: 1, arm: 0 },
        { id: 'C', x: -GATE.x, z: GATE.near, face: -1, arm: 1 },
        { id: 'D', x: GATE.x, z: GATE.near, face: -1, arm: 0 },
    ];
    const LAMPY = 2.52, XY = 3.3, PIV = 0.98, ARM = 4.2;
    function alarm(T, a) {
        const { c } = T, x = a.x, z = a.z, fz = c.eye[2] < z ? -1 : 1;
        const seesFront = (c.eye[2] - z) * a.face > 0;   // do we see the face the X looks at?
        const n = [0, 0, fz], L = (col, k) => T.L(col, n, [x, 2, z], k);
        const s = T.S([x, 2, z]);
        // the footing, the pole and its stripes
        block(T, x - 0.3, x + 0.3, 0, 0.16, z - 0.3, z + 0.3, '#9c9a92', { seed: 'ft' + a.id });
        const pr = 0.075;
        T.Q([[x - pr, 0.16, z], [x + pr, 0.16, z], [x + pr * 0.85, 4.0, z], [x - pr * 0.85, 4.0, z]], L('#b8bab4'), { seed: 'pole' + a.id, flat: s < 30, drift: 0.04, dir: Math.PI / 2, wob: 0.2 });
        for (let y = 0.18; y < 1.7; y += 0.24) T.F([[x - pr - 0.004, y, z + fz * 0.08], [x + pr + 0.004, y, z + fz * 0.08], [x + pr + 0.004, y + 0.12, z + fz * 0.08], [x - pr - 0.004, y + 0.12, z + fz * 0.08]], L(BLK), 0.95);
        T.F([[x - pr, 0.16, z + fz * 0.075], [x + pr, 0.16, z + fz * 0.075], [x + pr, 1.7, z + fz * 0.075], [x - pr, 1.7, z + fz * 0.075]], L(YEL), 0);
        for (let y = 0.18; y < 1.7; y += 0.24) {
            T.F([[x - pr, y + 0.12, z + fz * 0.08], [x + pr, y + 0.12, z + fz * 0.08], [x + pr, y + 0.24, z + fz * 0.08], [x - pr, y + 0.24, z + fz * 0.08]], L(YEL), 1);
            T.F([[x - pr, y, z + fz * 0.08], [x + pr, y, z + fz * 0.08], [x + pr, y + 0.12, z + fz * 0.08], [x - pr, y + 0.12, z + fz * 0.08]], L(BLK), 1);
        }
        if (s > 20) T.L3([x - pr * 0.5, 0.2, z + fz * 0.085], [x - pr * 0.4, 3.95, z + fz * 0.085], '#e9ece4', 0.012, { seed: 'pl' + a.id, alpha: 0.6, max: 3 });
        // the arrows' box and the lamp board
        const box2 = (x0, x1, y0, y1, dz, col, seed, o = {}) => T.Q([[x0, y0, z + fz * dz], [x1, y0, z + fz * dz], [x1, y1, z + fz * dz], [x0, y1, z + fz * dz]], col, { seed, flat: true, wob: o.wob ?? 0.25 });
        box2(x - 0.3, x + 0.3, 2.02, 2.24, 0.1, L(BLK), 'arb' + a.id);
        for (const sd of [-1, 1]) {   // the arrows, dark until lit
            const ax = x + sd * 0.14, ay = 2.13, w = 0.1;
            T.F([[ax + sd * w, ay, z + fz * 0.11], [ax - sd * w * 0.2, ay + 0.07, z + fz * 0.11], [ax - sd * w * 0.2, ay - 0.07, z + fz * 0.11]], L(LENS, 0.9), 1);
        }
        box2(x - 0.52, x + 0.52, LAMPY - 0.2, LAMPY + 0.2, 0.1, L(BLK), 'lb' + a.id);
        T.L3([x - 0.52, LAMPY + 0.2, z + fz * 0.105], [x + 0.52, LAMPY + 0.2, z + fz * 0.105], L('#7d7f86', 1.3), 0.012, { seed: 'lbl' + a.id, max: 2.4 });
        for (const sd of [-1, 1]) {
            const lx = x + sd * 0.32, ring = (R, dz) => Array.from({ length: 18 }, (_, i) => [lx + Math.cos((i / 18) * 6.283) * R, LAMPY + Math.sin((i / 18) * 6.283) * R, z + fz * dz]);
            T.F(ring(0.17, 0.12), L('#1d1d22'));
            T.Q(ring(0.135, 0.13), L(LENS, 1.1), { seed: 'lens' + a.id + sd, flat: true, wob: 0.15 });
            if (s > 25) {   // the lens's rings and its glint, the hood over it
                T.L3([lx - 0.08, LAMPY + 0.07, z + fz * 0.135], [lx - 0.02, LAMPY + 0.1, z + fz * 0.135], '#c98a80', 0.018, { seed: 'gl' + a.id + sd, alpha: 0.7, max: 3 });
                const hood = [];
                for (let i = 0; i <= 8; i++) { const an = Math.PI * (i / 8); hood.push([lx + Math.cos(an) * 0.18, LAMPY + Math.sin(an) * 0.18, z + fz * 0.13]); }
                for (let i = 8; i >= 0; i--) { const an = Math.PI * (i / 8); hood.push([lx + Math.cos(an) * 0.18, LAMPY + Math.sin(an) * 0.18 * 0.55, z + fz * 0.36]); }
                T.Q(hood, L('#25252a'), { seed: 'hood' + a.id + sd, flat: true, wob: 0.2 });
            }
        }
        // the X: two boards crossed, striped in front, plain grey behind
        const xb = (sg) => {
            const an = sg * 0.6, ca = Math.cos(an), sa = Math.sin(an), hl = 0.66, hw = 0.1, dz = z + fz * 0.09;
            const at = (u, v) => [x + ca * u - sa * v, XY + sa * u + ca * v, dz];
            if (!seesFront) { T.Q([at(-hl, -hw), at(hl, -hw), at(hl, hw), at(-hl, hw)], L('#a9ada9'), { seed: 'xb' + a.id + sg, flat: true, wob: 0.2 }); return; }
            T.Q([at(-hl, -hw), at(hl, -hw), at(hl, hw), at(-hl, hw)], L(YEL, 1.05), { seed: 'xy' + a.id + sg, flat: s < 30, wob: 0.2, drift: 0.03 });
            for (let k = -3; k <= 3; k++) {
                const u = k * 0.2;
                T.F([at(u - 0.05, -hw), at(u + 0.05, -hw), at(u + 0.12, hw), at(u + 0.02, hw)], L(BLK), 1);
            }
            T.L3(at(-hl, hw), at(hl, hw), L('#fbf0c4', 1.1), 0.012, { seed: 'xl' + a.id + sg, alpha: 0.7, max: 2.4 });
        };
        xb(1);
        xb(-1);
        T.dab3([x, XY, z + fz * 0.1], 0.07, 0.07, L('#55565a'), { seed: 'xc' + a.id });
        // the bell on top: a grey drum with its grille
        block(T, x - 0.14, x + 0.14, 3.98, 4.22, z - 0.12, z + 0.12, { top: L('#9ea2a0', 1.2), x: L('#8a8e8c'), z: L('#9a9e9b') }, { seed: 'bell' + a.id });
        if (s > 30) for (let k = 0; k < 4; k++) T.L3([x - 0.1, 4.02 + k * 0.05, z + fz * 0.125], [x + 0.1, 4.02 + k * 0.05, z + fz * 0.125], '#4a4d4f', 0.008, { seed: 'gr' + a.id + k, max: 2 });
        // the barrier's housing beside it, towards the road
        if (a.arm) {
            const hx = x + a.arm * 0.42;
            block(T, hx - 0.17, hx + 0.17, 0.16, 1.18, z - 0.2, z + 0.2, { top: L('#c9c7b8', 1.2), x: L('#a8a69a'), z: L(YEL) }, { seed: 'hs' + a.id, flat: s < 25 });
            if (s > 18) for (let k = 0; k < 4; k++) T.F([[hx - 0.17, 0.3 + k * 0.22, z + fz * 0.205], [hx + 0.17, 0.3 + k * 0.22 + 0.1, z + fz * 0.205], [hx + 0.17, 0.3 + k * 0.22 + 0.2, z + fz * 0.205], [hx - 0.17, 0.3 + k * 0.22 + 0.1, z + fz * 0.205]], L(BLK), 1);
            T.text3('キケン', [hx - 0.14, 1.12, z + fz * 0.21], [0.09, 0, 0], [0, -0.1, 0], L('#b8402c', 1.2), { seed: 'hk' + a.id, gap: 0.05 });
        }
    }
    // the arm at an angle (degrees: 90 up, 0 down) about its pivot beside the housing
    function arm(T, a, deg, o = {}) {
        if (!a.arm) return;
        const { c } = T, x = a.x + a.arm * 0.42 + a.arm * 0.2, z = a.z, fz = c.eye[2] < z ? -1 : 1, an = deg * DEG, dir = a.arm;
        const at = (u, v) => [x + dir * (Math.cos(an) * u - Math.sin(an) * v * dir * dir), PIV + Math.sin(an) * u + Math.cos(an) * v, z + fz * 0.24];
        const L = (col, k) => T.L(col, [0, 0, fz], [x, 1, z], k);
        const s = T.S([x, 1, z]);
        // the counterweight behind the pivot, the hub
        T.Q([at(-0.62, -0.1), at(-0.12, -0.1), at(-0.12, 0.1), at(-0.62, 0.1)], L('#4a4c50'), { seed: 'cw' + a.id, flat: true, wob: 0.2 });
        // the arm: stripes of yellow and black, tapering to its tip
        const n = 10, seg = ARM / n;
        for (let k = 0; k < n; k++) {
            const u0 = k * seg, u1 = (k + 1) * seg, w0 = lerp(0.07, 0.042, u0 / ARM), w1 = lerp(0.07, 0.042, u1 / ARM);
            T.Q([at(u0, -w0), at(u1 + 0.01, -w1), at(u1 + 0.01, w1), at(u0, w0)], L(k % 2 ? BLK : YEL, k % 2 ? 1 : 1.05), { seed: 'as' + a.id + k, flat: true, wob: s > 40 ? 0.25 : 0 });
        }
        T.L3(at(0, 0.06), at(ARM, 0.038), L('#fff2c2', 1.2), 0.008, { seed: 'al' + a.id, alpha: 0.55, max: 2.2 });
        T.L3(at(0, -0.065), at(ARM, -0.04), '#151517', 0.008, { seed: 'ad' + a.id, alpha: 0.5, max: 2.2 });
        // the tip's red tag, the hub's disc and its bolt
        T.Q([at(ARM - 0.12, -0.06), at(ARM + 0.02, -0.06), at(ARM + 0.02, 0.06), at(ARM - 0.12, 0.06)], L('#d8443a', 1.2), { seed: 'at' + a.id, flat: true, wob: 0.1 });
        const hub = Array.from({ length: 14 }, (_, i) => at(Math.cos((i / 14) * 6.283) * 0.11, Math.sin((i / 14) * 6.283) * 0.11));
        T.Q(hub, L('#6f7276', 1.1), { seed: 'hub' + a.id, flat: true, wob: 0.1 });
        T.dab3(at(0, 0), 0.04, 0.04, L('#2b2c30'), { seed: 'hb' + a.id });
        return at;
    }

    // ------------------------------------------------------------------ poles, wires, lamps
    // concrete poles along the road: a striped guard at the foot, step bolts, a crossarm with
    // its insulators, now and then a transformer, a plate with an advert, a lamp on an arm
    const POLES = [
        ...[-4, -34, -64, -94, -131, -161, -190.5].map((z, i) => ({ x: 4.2, z, sd: 1, i, lamp: [-34, -94, -131, -161].includes(z), tr: i % 3 === 1 })),
        ...[-19, -49, -79, -138, -167].map((z, i) => ({ x: -4.2, z, sd: -1, i: i + 10, lamp: [-19, -79, -167].includes(z), tr: i % 3 === 2 })),
    ];
    const ADS = [['ハリ', '#2f5f8c'], ['ジュク', '#b8402c'], ['イシャ', '#3e7a5a'], ['ソバ', '#6d3a2c'], ['カメラ', '#2f4f7a']];
    function pole(T, p) {
        const { c } = T, x = p.x, z = p.z, s = T.S([x, 4, z]), n = [-p.sd, 0, 0], L = (col, k) => T.L(col, n, [x, 4, z], k);
        if (!T.on([x, 5, z], 400)) return;
        const r0 = 0.17, r1 = 0.11, top = 10.6, fz = c.eye[2] < z ? -1 : 1;
        const side = (y, r) => [x - r, y, z], side2 = (y, r) => [x + r, y, z];
        T.G([side(0, r0), side2(0, r0), side2(top, r1), side(top, r1)], [x, 5, z], [x + 0.5, 5, z], [L('#bdbbb2', 1.08), L('#a3a198'), L('#8c8a83', 0.92)], { seed: 'pole' + p.i, dir: Math.PI / 2, flat: s < 10, streak: 0.6 });
        if (s > 5) for (let y = 0.1; y < 1.8; y += 0.3) T.F([[x - r0, y, z + fz * 0.17], [x + r0, y + 0.15, z + fz * 0.17], [x + r0, y + 0.3, z + fz * 0.17], [x - r0, y + 0.15, z + fz * 0.17]], L(k2(y) ? YEL : BLK), 1);
        if (s > 9) for (let y = 2.6; y < 9; y += 0.45) T.L3([x + (y * 2.2 % 1 < 0.5 ? -1 : 1) * r0 * 0.9, y, z + fz * 0.17], [x + (y * 2.2 % 1 < 0.5 ? -1 : 1) * (r0 + 0.12), y, z + fz * 0.17], '#55575a', 0.025, { seed: 'sb' + p.i + y.toFixed(2), max: 3 });
        // the crossarm, its insulators, the transformer
        T.L3([x, top - 0.4, z - 0.9], [x, top - 0.4, z + 0.9], L('#5c5f63'), 0.07, { seed: 'ca' + p.i, max: 6 });
        for (const dz of [-0.8, 0, 0.8]) T.dab3([x, top - 0.28, z + dz], 0.1, 0.16, L('#d8d9cf', 1.1), { seed: 'in' + p.i + dz });
        if (p.tr) {
            for (const dz of [-0.35, 0.35]) {
                const tz = z + dz;
                T.Q([[x - p.sd * 0.25 - 0.22, 7.2, tz], [x - p.sd * 0.25 + 0.22, 7.2, tz], [x - p.sd * 0.25 + 0.22, 8.2, tz], [x - p.sd * 0.25 - 0.22, 8.2, tz]], L('#9fa5a3'), { seed: 'tr' + p.i + dz, flat: true, wob: 0.2 });
            }
            T.L3([x, 7.1, z - 0.6], [x, 7.1, z + 0.6], L('#5c5f63'), 0.05, { seed: 'trb' + p.i, max: 4 });
        }
        // the plate with an advert on it, facing up and down the road
        if (s > 6) {
            const [txt, col] = ADS[p.i % ADS.length];
            T.Q([[x - 0.2, 2.2, z + fz * 0.18], [x + 0.2, 2.2, z + fz * 0.18], [x + 0.2, 3.6, z + fz * 0.18], [x - 0.2, 3.6, z + fz * 0.18]], L('#e9e4d2', 1.15), { seed: 'ad' + p.i, flat: true, wob: 0.25 });
            T.F([[x - 0.2, 3.25, z + fz * 0.185], [x + 0.2, 3.25, z + fz * 0.185], [x + 0.2, 3.6, z + fz * 0.185], [x - 0.2, 3.6, z + fz * 0.185]], L(col, 1.1), 1);
            const nn = [...txt].length;
            T.text3(txt, [x - 0.14, 3.15, z + fz * 0.19], [0.28, 0, 0], [0, -0.26, 0], L(col, 1.1), { seed: 'adt' + p.i, gap: 0.1 });
            if (nn && s > 14) T.text3('2' + (p.i % 9) + '-' + (40 + p.i * 7) % 100, [x - 0.16, 2.5, z + fz * 0.19], [0.06, 0, 0], [0, -0.1, 0], L('#3a3a42'), { seed: 'adn' + p.i, gap: 0.05 });
        }
        if (p.lamp) {   // the lamp on its arm out over the road: a white housing, a tube under it
            const ax = x - p.sd * 1.3, ay = 5.6;
            T.L3([x, 5.2, z], [ax, ay, z], L('#6b6e72'), 0.05, { seed: 'la' + p.i, max: 4 });
            T.Q([[ax - 0.35, ay, z - 0.12], [ax + 0.35, ay, z - 0.12], [ax + 0.35, ay, z + 0.12], [ax - 0.35, ay, z + 0.12]].map((q) => q), L('#e9ebe2', 1.2), { seed: 'lh' + p.i, flat: true });
            T.L3([ax - 0.35, ay + 0.05, z], [ax + 0.35, ay + 0.05, z], L('#dfe2d6', 1.2), 0.08, { seed: 'lt' + p.i, max: 5 });
            T.L3([ax - 0.3, ay - 0.03, z], [ax + 0.3, ay - 0.03, z], LAMPC, 0.05, { seed: 'lf' + p.i, max: 4 });
            T.halo([ax, ay - 0.05, z], 2.2, LAMPC, T.mode ? 0.55 : 0.3, { sy: 0.8, seed: p.i });
            T.halo([ax, ay - 0.05, z], 0.7, '#ffffff', T.mode ? 0.6 : 0.35, { star: 1, seed: p.i });
        }
    }
    const k2 = (y) => Math.round((y - 0.1) / 0.3) % 2 === 0;
    function wires(T) {
        const sides = [1, -1];
        for (const sd of sides) {
            const ps = POLES.filter((p) => p.sd === sd).sort((a, b) => b.z - a.z);
            for (let i = 0; i < ps.length - 1; i++) {
                const a = ps[i], b = ps[i + 1];
                if (!T.on([a.x, 8, (a.z + b.z) / 2], 900)) continue;
                for (const [dz, y, w] of [[-0.8, 10.2, 0.025], [0, 10.25, 0.025], [0.8, 10.2, 0.025]]) T.sag([a.x, y, a.z + dz * 0], [b.x, y, b.z], 0.45, '#262c36', w, { seed: 'pw' + sd + i + dz, n: 12, max: 2.6 });
                T.sag([a.x + sd * 0.15, 7.0, a.z], [b.x + sd * 0.15, 7.0, b.z], 0.7, '#262c36', 0.04, { seed: 'tw' + sd + i, n: 12, max: 3.4 });
                T.sag([a.x + sd * 0.15, 6.4, a.z], [b.x + sd * 0.15, 6.4, b.z], 0.6, '#262c36', 0.03, { seed: 'tw2' + sd + i, n: 12, max: 3 });
            }
        }
        // service drops to the houses and a line across the road
        for (const p of POLES) {
            const h = LOTS.find((b) => b.kind !== 'park' && b.z0 < p.z && b.z1 > p.z - 6 && Math.sign(b.x0 + b.x1) === p.sd);
            if (h && T.on([p.x, 6, p.z], 600)) T.sag([p.x, 6.6, p.z], [p.sd > 0 ? h.x0 : h.x1, h.h - 0.6, (h.z0 + h.z1) / 2], 0.3, '#262c36', 0.02, { seed: 'sd' + p.i, n: 8, max: 2 });
        }
        for (const [za, zb] of [[-94, -79], [-161, -167], [-34, -19]]) T.sag([4.2, 7.0, za], [-4.2, 7.0, zb], 0.5, '#262c36', 0.03, { seed: 'xr' + za, n: 12, max: 3 });
    }

    // ------------------------------------------------------------------ vending machines
    const VENDS = [
        { x: 4.55, z: -146.4, face: [-1, 0, 0], word: 'ジュース', body: '#e9e6dc', band: '#c94a3a' },
        { x: 5.6, z: -146.4, face: [-1, 0, 0], word: 'コーヒー', body: '#3e5f8c', band: '#e9e2cf' },
        { x: -4.6, z: -178.2, face: [1, 0, 0], word: 'ドリンク', body: '#e9e6dc', band: '#3f7fb5' },
        { x: -4.95, z: -195.6, face: [0, 0, -1], word: 'ドリンク', body: '#e9e6dc', band: '#c94a3a' },
        { x: -5.35, z: -99.2, face: [1, 0, 0], word: 'タバコ', body: '#8a3a32', band: '#e9e2cf' },
    ];
    function vend(T, v, k) {
        const { c } = T, n = v.face, w = 0.98, d = 0.72, h = 1.83;
        // its frame: o at the front-bottom-left (seen from the front), U along the front, V up, D back
        const U = n[0] ? [0, 0, n[0] > 0 ? -1 : 1] : [n[2] > 0 ? 1 : -1, 0, 0], D = [-n[0], 0, -n[2]];
        const o = [v.x - U[0] * w / 2, 0, v.z - U[2] * w / 2];
        const at = (u, y, dd = 0) => [o[0] + U[0] * u + D[0] * dd, y, o[2] + U[2] * u + D[2] * dd];
        const L = (col, kk) => T.L(col, n, at(w / 2, 1, 0), kk);
        if (!T.on(at(w / 2, 1), 300)) return;
        const s = T.S(at(w / 2, 1));
        // the sides and the top, then the front
        for (const u of [0, w]) { const nn = [U[0] * (u ? 1 : -1), 0, U[2] * (u ? 1 : -1)]; if (T.sees(at(u, 1, d / 2), nn)) T.Q([at(u, 0, 0), at(u, 0, d), at(u, h, d), at(u, h, 0)], T.L(v.body, nn, at(u, 1), 0.85), { seed: 'vs' + k + u, flat: true, wob: 0.2 }); }
        if (c.eye[1] > h) T.Q([at(0, h, 0), at(w, h, 0), at(w, h, d), at(0, h, d)], T.L(v.body, [0, 1, 0], at(0.5, h), 0.9), { seed: 'vt' + k, flat: true, wob: 0.2 });
        if (!T.sees(at(w / 2, 1), n)) return;
        T.Q([at(0, 0), at(w, 0), at(w, h), at(0, h)], L(v.body), { seed: 'vf' + k, flat: s < 25, drift: 0.03, wob: 0.25 });
        // the lit window of samples: three rows of cans on little shelves
        const lit = T.mode ? 1.55 : 1.25;
        T.Q([at(0.07, 1.06), at(w - 0.07, 1.06), at(w - 0.07, 1.72), at(0.07, 1.72)], T.L('#f4f6ec', n, at(0.5, 1.4), lit), { seed: 'vw' + k, flat: true, wob: 0.2 });
        const CANS = ['#c94a3a', '#e9c44c', '#3f7fb5', '#f1efe6', '#5aa06f', '#7a4a2c', '#e98a3a', '#2c3e6a'];
        for (let row = 0; row < 3; row++) for (let i = 0; i < 7; i++) {
            const u = 0.12 + i * 0.118, y = 1.1 + row * 0.205, col = CANS[(i * 3 + row * 5 + k) % CANS.length];
            T.F([at(u, y, -0.005), at(u + 0.07, y, -0.005), at(u + 0.07, y + 0.13, -0.005), at(u, y + 0.13, -0.005)], T.L(col, n, at(u, y), lit * 0.75), 1);
            if (s > 50) T.F([at(u + 0.012, y + 0.04, -0.006), at(u + 0.058, y + 0.04, -0.006), at(u + 0.058, y + 0.075, -0.006), at(u + 0.012, y + 0.075, -0.006)], T.L('#f6f2e4', n, at(u, y), lit * 0.8), 0.9);
            if (s > 25) T.dab3(at(u + 0.035, y - 0.025, -0.006), 0.025, 0.014, row === 0 && i === 3 ? '#ff6a4a' : T.L('#9fd5a8', n, at(u, y), lit), { seed: 'bt' + k + row + i, min: 0.5 });
        }
        // the band with its word, the coin slot and the panel, the slot for the can at its foot
        T.Q([at(0.04, 1.74), at(w - 0.04, 1.74), at(w - 0.04, 1.8), at(0.04, 1.74)], L(v.band, 1.2), { seed: 'vb' + k, flat: true });
        T.F([at(0.05, 1.735), at(w - 0.05, 1.735), at(w - 0.05, 1.81), at(0.05, 1.81)], L(v.band, 1.25), 1);
        T.text3(v.word, at(0.12, 1.805, -0.006), [U[0] * 0.16, 0, U[2] * 0.16], [0, -0.065, 0], L('#f8f4e8', 1.3), { seed: 'vword' + k, gap: 0.06 });
        T.F([at(0.66, 0.78), at(0.9, 0.78), at(0.9, 1.0), at(0.66, 1.0)], L(mix(v.body, '#555a60', 0.5)), 1);
        T.F([at(0.12, 0.2), at(0.6, 0.2), at(0.6, 0.42), at(0.12, 0.42)], L('#22252c'), 1);
        T.halo(at(w / 2, 1.4, -0.3), 1.6, '#e9f3f0', T.mode ? 0.5 : 0.28, { sy: 1.2, seed: k });
    }

    // ------------------------------------------------------------------ walls and yards
    // the block wall along a lot's road side: a gate with its pillars, a mailbox and a plate,
    // a shrub over the top, pots at its foot
    function lotWall(T, b) {
        if (!b.fence) return;
        const { c } = T, sd = b.x0 > 0 ? 1 : -1, x = sd * ROAD.lot, z0 = b.z0 - 0.6, z1 = b.z1 + 0.6, n = [-sd, 0, 0];
        const ctr = [x, 0.6, (z0 + z1) / 2], s = T.S(ctr), L = (col, k) => T.L(col, n, ctr, k);
        if (!T.on(ctr, 300) || !T.sees(ctr, n)) return;
        const gz = lerp(z0, z1, 0.25 + P.h1(b.id, 11) * 0.5), gw = 1.1, hgt = 1.15 + (b.id % 3) * 0.15;
        const seg = (za, zb) => {
            T.Q([[x, 0, za], [x, 0, zb], [x, hgt, zb], [x, hgt, za]], L('#b4b3a8'), { seed: 'bw' + b.id + za, drift: 0.04, dir: Math.PI / 2, flat: s < 6, streak: 0.5 });
            T.L3([x - sd * 0.02, hgt, za], [x - sd * 0.02, hgt, zb], L('#d2d1c6', 1.1), 0.06, { seed: 'bc' + b.id + za, max: 4 });
            if (s > 14) {
                for (let y = 0.2; y < hgt - 0.05; y += 0.2) T.L3([x - sd * 0.005, y, za], [x - sd * 0.005, y, zb], L('#8f8e85'), 0.01, { seed: 'bj' + b.id + y.toFixed(1) + za, alpha: 0.55, max: 1.4 });
                for (let y = 0, k = 0; y < hgt - 0.1; y += 0.2, k++) for (let z = zb - (k % 2) * 0.2; z > za; z -= 0.4) T.L3([x - sd * 0.005, y, z], [x - sd * 0.005, y + 0.2, z], L('#8f8e85'), 0.01, { seed: 'bv' + b.id + k + z.toFixed(1), alpha: 0.45, max: 1.2 });
            }
            if (s > 8) {   // a stain where the rain runs off the cap
                const zz = lerp(za, zb, P.h1(b.id, 13));
                T.F([[x - sd * 0.004, hgt - 0.05, zz], [x - sd * 0.004, hgt - 0.05, zz + 0.3], [x - sd * 0.004, hgt - 0.6, zz + 0.2], [x - sd * 0.004, hgt - 0.6, zz + 0.1]], L('#8a897f'), 0.35);
            }
        };
        seg(z0, gz - gw / 2);
        seg(gz + gw / 2, z1);
        for (const pz of [gz - gw / 2, gz + gw / 2]) block(T, sd > 0 ? x : x - 0.3, sd > 0 ? x + 0.3 : x, 0, hgt + 0.25, pz - 0.15, pz + 0.15, { top: L('#d8d6cc', 1.1), x: L('#c9c7bc'), z: L('#bdbbb0') }, { seed: 'gp' + b.id + pz });
        if (s > 6) {   // the gate: dark metal bars; a plate with the family's name, the mailbox
            T.Q([[x + sd * 0.4, 0.05, gz - gw / 2 + 0.15], [x + sd * 0.4, 0.05, gz + gw / 2 - 0.15], [x + sd * 0.4, 1.0, gz + gw / 2 - 0.15], [x + sd * 0.4, 1.0, gz - gw / 2 + 0.15]], L('#4a4c52'), { seed: 'gt' + b.id, flat: true, alpha: 0.75 });
            for (let k = 1; k < 8; k++) T.L3([x + sd * 0.39, 0.05, gz - gw / 2 + 0.15 + k * 0.1], [x + sd * 0.39, 1.0, gz - gw / 2 + 0.15 + k * 0.1], L('#6a6d72'), 0.015, { seed: 'gb' + b.id + k, max: 1.6 });
            const pz = gz + gw / 2 + 0.16;
            T.F([[x - sd * 0.01, hgt - 0.2, pz - 0.1], [x - sd * 0.01, hgt - 0.2, pz + 0.1], [x - sd * 0.01, hgt, pz + 0.1], [x - sd * 0.01, hgt, pz - 0.1]], L('#e8e2cc', 1.1), 1);
            const mz = gz - gw / 2 - 0.25;
            block(T, sd > 0 ? x - 0.18 : x, sd > 0 ? x : x + 0.18, 0.75, 1.05, mz - 0.15, mz + 0.15, L(['#c9443a', '#3f6f9a', '#8a8f86'][b.id % 3]), { seed: 'mb' + b.id });
        }
        // the yard's shrubs over the wall and pots along its foot
        if (b.tree) bush(T, [x + sd * 1.4, hgt + 0.6, lerp(z0, z1, 0.3 + P.h1(b.id, 17) * 0.4)], 1.4 + P.h1(b.id, 19), 'tr' + b.id);
        if (s > 9) for (let k = 0; k < 3; k++) {
            if (P.h1(b.id, 30 + k) < 0.5) continue;
            const pz = lerp(z0 + 0.4, z1 - 0.4, P.h1(b.id, 40 + k)), px = x - sd * 0.22;
            block(T, px - 0.14, px + 0.14, 0, 0.26, pz - 0.14, pz + 0.14, L('#a7684e'), { seed: 'pot' + b.id + k });
            bush(T, [px, 0.45, pz], 0.32, 'pp' + b.id + k);
        }
    }
    // a shrub or a tree's crown: dabs of leaf from dark to lit, an edge that breaks up
    function bush(T, p, R, seed) {
        const { c, g } = T, m = c.P({ x: p[0], y: p[1], z: p[2] });
        if (m.depth < 1) return;
        const r = P.rng(seed), Rs = R * m.s;
        if (Rs < 1.5) return;
        const base = T.L('#5f7f62', [0, 0.5, -0.5], p), dark = T.L('#3f5a4a', [0, 0, 1], p), light = T.L('#8aa577', [0, 1, 0], p);
        P.dab(g, m.x, m.y, Rs * 2, Rs * 1.6, 0, dark, { seed: seed + 'b' });
        for (let k = 0; k < Math.min(40, 6 + Rs * 0.6); k++) {
            const a = r() * 6.283, d = Math.sqrt(r()) * Rs * 0.85, x = m.x + Math.cos(a) * d, y = m.y + Math.sin(a) * d * 0.8, sz = Rs * (0.25 + r() * 0.3);
            P.dab(g, x, y, sz, sz * 0.8, r() * 3, y < m.y - Rs * 0.2 ? light : y < m.y + Rs * 0.2 ? base : dark, { seed: seed + k, alpha: 0.95 });
        }
    }
    function park(T, b) {
        const { c } = T, s = T.S([(b.x0 + b.x1) / 2, 0, (b.z0 + b.z1) / 2]);
        T.Q([[b.x0, 0.01, b.z0], [b.x1, 0.01, b.z0], [b.x1, 0.01, b.z1], [b.x0, 0.01, b.z1]], T.L(GRAVEL, [0, 1, 0], [b.x0, 0, b.z0]), { seed: 'park', drift: 0.07, streak: 0.8 });
        for (let z = b.z1 - 2.5; z > b.z0 + 1; z -= 2.5) T.L3([b.x0 + 3, 0.02, z], [b.x1 - 1, 0.02, z], T.L('#c9c6b8', [0, 1, 0], [b.x0, 0, z]), 0.08, { seed: 'pk' + z, max: 3, alpha: 0.7 });
        // two cars asleep, a chain on posts along the road
        for (const [z, col] of [[-101.5, '#9fb0bf'], [-109, '#c8bfae']]) car(T, [b.x0 + 6.5, z], col, 'pc' + z);
        for (let z = b.z1; z > b.z0; z -= 2.2) T.L3([ROAD.lot + 0.2, 0, z], [ROAD.lot + 0.2, 0.7, z], T.L('#c9c8bf', [-1, 0, 0], [5, 0, z]), 0.06, { seed: 'cp' + z, max: 4 });
        T.sag([ROAD.lot + 0.2, 0.65, b.z1], [ROAD.lot + 0.2, 0.65, b.z0], 0.25, '#3a3d42', 0.02, { seed: 'chain', n: 14, max: 2 });
        T.text3('P', [b.x0 + 1, 2.6, b.z1 - 0.5], [0, 0, -0.6], [0, -0.6, 0], '#e9e6dc', { seed: 'P' });
    }
    // a small car parked, nose to the road: a body, its glass, wheels' shadows
    function car(T, p, col, seed) {
        const [x, z] = p, ctr = [x, 0.7, z];
        if (!T.on(ctr, 200)) return;
        block(T, x - 1.9, x + 1.9, 0.25, 0.85, z - 0.8, z + 0.8, T.L(col, [0, 0.6, 0.4], ctr), { seed: seed + 'b' });
        block(T, x - 0.9, x + 1.0, 0.85, 1.35, z - 0.72, z + 0.72, { top: T.L(col, [0, 1, 0], ctr), x: T.L('#33415a', [1, 0, 0], ctr, 1.2), z: T.L('#33415a', [0, 0, 1], ctr, 1.2) }, { seed: seed + 'g' });
    }

    // ------------------------------------------------------------------ the station
    function station(T) {
        const { c } = T, [pz0, pz1] = ST.plat, [px0, px1] = ST.px, ph = ST.ph, s = T.S([px1, 1, pz0]);
        const L = (col, n, p, k) => T.L(col, n, p, k);
        // the platform: its top, the edge over the track, its end and the ramp down to the road
        T.Q([[px0, ph, pz0], [px1, ph, pz0], [px1, ph, pz1], [px0, ph, pz1]], L('#a7a59b', [0, 1, 0], [px1 - 10, ph, -115]), { seed: 'plt', drift: 0.04, streak: 0.8, dir: 0 });
        T.Q([[px0, 0, pz0], [px1, 0, pz0], [px1, ph, pz0], [px0, ph, pz0]], L('#8e8c84', [0, 0, -1], [px1 - 10, 0.5, pz0]), { seed: 'ple', drift: 0.05, dir: 0, streak: 0.8 });
        T.L3([px0, ph + 0.005, pz0 + 0.12], [px1, ph + 0.005, pz0 + 0.12], L('#ece9dc', [0, 1, 0], [px1, ph, pz0], 1.2), 0.08, { n: 20, seed: 'pwl', max: 5 });
        T.Q([[px0, ph + 0.006, pz0 + 0.8], [px1 - 0.6, ph + 0.006, pz0 + 0.8], [px1 - 0.6, ph + 0.006, pz0 + 1.1], [px0, ph + 0.006, pz0 + 1.1]], L('#d9b33a', [0, 1, 0], [px1, ph, pz0], 1.1), { seed: 'tact', flat: true, wob: 0 });
        if (c.eye[0] > px1) {
            T.Q([[px1, 0, pz0], [px1, 0, pz1], [px1, ph, pz1], [px1, ph, pz0]], L('#9a988f', [1, 0, 0], [px1, 0.5, -115]), { seed: 'plend', drift: 0.04 });
            // the ramp, its rail, the gate across it closed with a chain
            T.Q([[px1, ph, pz0 + 1.4], [px1 + 2.6, 0.05, pz0 + 1.4], [px1 + 2.6, 0.05, pz1], [px1, ph, pz1]], L('#a2a097', [0.3, 1, 0], [px1, 0.5, -115]), { seed: 'ramp', flat: true });
            T.L3([px1 + 2.6, 0.9, pz0 + 1.4], [px1, ph + 0.9, pz0 + 1.4], L('#c9ccc4', [0, 0, -1], [px1, 1.5, -115]), 0.04, { seed: 'rr', max: 3 });
            for (const u of [0, 0.5, 1]) T.L3([lerp(px1 + 2.6, px1, u), lerp(0.05, ph, u), pz0 + 1.4], [lerp(px1 + 2.6, px1, u), lerp(0.05, ph, u) + 0.9, pz0 + 1.4], L('#c9ccc4', [0, 0, -1], [px1, 1.5, -115]), 0.035, { seed: 'rp' + u, max: 3 });
        }
        // the fence along its back, the canopy on its posts, the lamps under it
        for (let x = px0; x < px1; x += 2.5) if (c.dist([x, 1, pz1]) < 90) T.L3([x, ph, pz1], [x, ph + 1.6, pz1], L('#7d827b', [0, 0, -1], [x, 1, pz1]), 0.05, { seed: 'pf' + x, max: 3 });
        T.L3([px0, ph + 1.55, pz1], [px1, ph + 1.55, pz1], L('#9aa096', [0, 0, -1], [px1, 2, pz1]), 0.04, { n: 20, seed: 'pfr', max: 3 });
        const cx0 = -42, cx1 = -9.5, cy = ph + 2.7, cz0 = pz0 + 0.5, cz1 = pz1 + 0.2;
        for (let x = cx0 + 1.5; x < cx1; x += 6) T.L3([x, ph, (cz0 + cz1) / 2 + 0.6], [x, cy, (cz0 + cz1) / 2 + 0.6], L('#5f6670', [0, 0, -1], [x, 2, -115]), 0.09, { seed: 'cp' + x, max: 6 });
        T.Q([[cx0, cy, cz0], [cx1, cy, cz0], [cx1, cy + 0.3, cz0], [cx0, cy + 0.3, cz0]], L('#c9c6b8', [0, 0, -1], [cx1, cy, cz0]), { seed: 'cfas', flat: s < 10, dir: 0, drift: 0.04 });
        if (c.eye[1] < cy) T.Q([[cx0, cy, cz0], [cx1, cy, cz0], [cx1, cy, cz1], [cx0, cy, cz1]], L('#8b8f8c', [0, -1, 0], [cx1, cy, -115], 0.9), { seed: 'csof', flat: true });
        else T.Q([[cx0, cy + 0.3, cz0], [cx1, cy + 0.3, cz0], [cx1, cy + 0.55, cz1], [cx0, cy + 0.55, cz1]], L('#6d747c', [0, 1, 0.4], [cx1, cy, -115]), { seed: 'croof', drift: 0.04 });
        if (c.eye[0] > cx1) T.Q([[cx1, cy, cz0], [cx1, cy, cz1], [cx1, cy + 0.55, cz1], [cx1, cy + 0.3, cz0]], L('#b9b6a8', [1, 0, 0], [cx1, cy, -115]), { seed: 'cend', flat: true });
        for (let x = cx0 + 3; x < cx1; x += 4.5) {
            T.L3([x - 0.5, cy - 0.04, (cz0 + cz1) / 2], [x + 0.5, cy - 0.04, (cz0 + cz1) / 2], LAMPC, 0.06, { seed: 'pl' + x, max: 5 });
            T.halo([x, cy - 0.1, (cz0 + cz1) / 2], 2.4, LAMPC, T.mode ? 0.42 : 0.2, { sy: 0.6, seed: x });
        }
        // the name board at the platform's end, on two posts, facing the track
        const nx = -9.2, ny0 = ph + 1.3, ny1 = ph + 2.05, nz = pz0 + 0.9;
        for (const dx of [-0.75, 0.75]) T.L3([nx + dx, ph, nz], [nx + dx, ny1, nz], L('#5f6670', [0, 0, -1], [nx, 2, nz]), 0.05, { seed: 'nbp' + dx, max: 4 });
        T.Q([[nx - 0.85, ny0, nz - 0.03], [nx + 0.85, ny0, nz - 0.03], [nx + 0.85, ny1, nz - 0.03], [nx - 0.85, ny1, nz - 0.03]], L('#f1f0e6', [0, 0, -1], [nx, 2, nz], 1.3), { seed: 'nb', flat: true, wob: 0.2 });
        T.F([[nx - 0.85, ny0 + 0.06, nz - 0.035], [nx + 0.85, ny0 + 0.06, nz - 0.035], [nx + 0.85, ny0 + 0.16, nz - 0.035], [nx - 0.85, ny0 + 0.16, nz - 0.035]], L('#3f7f9a', [0, 0, -1], [nx, 2, nz], 1.2), 1);
        T.text3(ST.name, [nx - 0.62, ny1 - 0.08, nz - 0.04], [0.32, 0, 0], [0, -0.36, 0], '#2b2c33', { seed: 'stname', gap: 0.12 });
        T.halo([nx, ny1 + 0.2, nz - 0.2], 1.2, LAMPC, T.mode ? 0.3 : 0.12, { seed: 77 });
        // a bench, a bin, the clock on its post at the canopy's end
        block(T, -14, -12.2, ph, ph + 0.45, pz1 - 0.9, pz1 - 0.45, { top: L('#7aa0b8', [0, 1, 0], [-13, ph, -114]), x: L('#5f7f95', [1, 0, 0], [-13, ph, -114]), z: L('#6a8ca2', [0, 0, -1], [-13, ph, -114]) }, { seed: 'bench' });
        block(T, -16.2, -15.7, ph, ph + 0.7, pz1 - 0.8, pz1 - 0.35, { top: L('#5a8a6c', [0, 1, 0], [-16, ph, -114]), x: L('#4a7a5c', [1, 0, 0], [-16, ph, -114]), z: L('#55856a', [0, 0, -1], [-16, ph, -114]) }, { seed: 'bin' });
        // the station's house behind the platform: a hipped roof of grey tiles, lit windows
        const b = { id: 9001, x0: ST.x0, x1: ST.x1, z0: ST.z0, z1: ST.z1, h: 3.4, floors: 1, roof: 'hip', ridge: 'x', rise: 2.0, wall: pc('#e6dcc8'), roofc: pc('#55606f'), lit: 0, kind: 'station' };
        house(T, b);
        if (T.sees([ST.x1, 1.5, -108], [1, 0, 0])) {   // its front on the road: the way in, the ticket windows' glow, its name
            const q = (zz, y) => [ST.x1 + 0.01, y, zz];
            T.Q([q(-110.5, 0), q(-105.5, 0), q(-105.5, 2.4), q(-110.5, 2.4)], T.L('#f2d9a8', [1, 0, 0], [ST.x1, 1, -108], 1.5), { seed: 'sti', flat: true });
            for (const zz of [-110.5, -109.25, -108, -106.75, -105.5]) T.L3(q(zz, 0), q(zz, 2.4), T.L('#7a7f86', [1, 0, 0], [ST.x1, 1, -108]), 0.06, { seed: 'stm' + zz, max: 4 });
            T.Q([q(-110.2, 2.6), q(-105.8, 2.6), q(-105.8, 3.2), q(-110.2, 3.2)], T.L('#f1f0e6', [1, 0, 0], [ST.x1, 3, -108], 1.4), { seed: 'stb', flat: true });
            T.text3(ST.name + 'エキ', [ST.x1 + 0.02, 3.1, -110.0], [0, 0, 0.6], [0, -0.42, 0], '#2b2c33', { seed: 'stn2', gap: 0.15 });
            T.halo([ST.x1 + 0.5, 1.4, -108], 3.0, '#ffe3b0', T.mode ? 0.35 : 0.15, { seed: 78 });
        }
    }
    ST.name = 'カモメ';

    // ------------------------------------------------------------------ the store from the street
    // The front is sets/konbini.js's window wall seen from outside: its panes and mullions, the
    // door at its near end, the band and the lit fascia over them; the inside is Konbini's own
    // painting through a camera in the store's frame. Outside: the pavement with the light of
    // each pane on it, the bins, the ashtray, the phone, the capsule machines, bicycles.
    const KP = () => Konbini.PLAN;
    const toK = (p) => [KX(p[2]), p[1], KZ(p[0])];
    const fromKz = (kz) => kz - 5;
    function kcam(c) {
        if (!c.k) {
            const f = c.fwd, E = c.eye, t = [E[0] + f[0], E[1], E[2] + f[2]];
            c.k = P.camera({ eye: toK(E), target: toK(t), f: c.F, cx: c.cx, cy: c.cy });
        }
        return c.k;
    }
    // the panes, the door's opening, in the road's frame
    function storeGlass() {
        const { WIN, DOOR } = KP(), M = WIN.mull, zs = XBAR.front, panes = [];
        for (let i = 0; i < M.length - 1; i++) panes.push([[fromKz(M[i]) + 0.03, WIN.y0, zs], [fromKz(M[i + 1]) - 0.03, WIN.y0, zs], [fromKz(M[i + 1]) - 0.03, WIN.y1, zs], [fromKz(M[i]) + 0.03, WIN.y1, zs]]);
        const door = [[fromKz(DOOR.z0), 0.02, zs], [fromKz(DOOR.z1), 0.02, zs], [fromKz(DOOR.z1), DOOR.y1, zs], [fromKz(DOOR.z0), DOOR.y1, zs]];
        return { panes, door };
    }
    function storeFront(T) {
        const { c, g, mode } = T, { WIN, DOOR, ENDWALL, POSTERS } = KP(), zs = XBAR.front, n = [0, 0, 1];
        const ctr = [-4, 1.5, zs], s = T.S(ctr), L = (col, k, p = ctr) => T.L(col, n, p, k);
        if (!T.on(ctr, 900)) return;
        const { panes, door } = storeGlass(), X0 = STORE.x0, X1 = STORE.x1, Hs = STORE.h;
        // the inside, through the glass
        const clipTo = (polys) => {
            g.beginPath();
            for (const p3 of polys) { const q = boxed(c.poly(p3)); if (q.length < 3) continue; g.moveTo(q[0][0], q[0][1]); for (let i = 1; i < q.length; i++) g.lineTo(q[i][0], q[i][1]); g.closePath(); }
        };
        g.save();
        clipTo([...panes, door]);
        g.clip();
        if (s > 6) Konbini.interior(g, kcam(c));
        else { P.path(g, [[0, 0], [W, 0], [W, H], [0, H]]); g.fillStyle = css(STOREC, 0.95); g.fill(); }
        // the glass: the street's dark in its top, a sheen across it
        const top = c.pt([-4, WIN.y1, zs]), bot = c.pt([-4, WIN.y0, zs]);
        P.veil(g, [[-50, top[1] - 50], [W + 50, top[1] - 50], [W + 50, bot[1]], [-50, bot[1]]], top, bot, mode ? '#1a2638' : '#6d7a90', mode ? 0.32 : 0.4, 0.02);
        for (const [x0, w] of [[-6.6, 0.35], [-4.1, 0.2], [-1.9, 0.4], [-0.4, 0.15]]) T.F([[x0, 0.3, zs], [x0 + w, 0.3, zs], [x0 + w + 0.6, 2.2, zs], [x0 + 0.6, 2.2, zs]], '#eef3ea', 0.07);
        g.restore();
        // the posters taped inside, read from the street
        const words = [['セール', '#b8402c', '100円'], ['アルバイト', '#2f4f8a', null], ['新発売', '#b8402c', '198円']];
        POSTERS.forEach(([z0, z1, y0, y1], i) => {
            const xa = fromKz(z1), xb = fromKz(z0), zz = zs - 0.01;
            T.Q([[xa, y0, zz], [xb, y0, zz], [xb, y1, zz], [xa, y1, zz]], mix('#efeadb', STOREC, 0.3), { seed: 'po' + i, drift: 0.03, wob: 0.6, streak: 0.5 });
            const [w0, ink, ex] = words[i], nn = [...w0].length, cw = Math.min(((xb - xa) * 0.84) / (nn * 1.1), (y1 - y0) * 0.36);
            T.text3(w0, [xa + (xb - xa) * 0.08, y1 - (y1 - y0) * 0.14, zz - 0.001], [cw, 0, 0], [0, -cw * 1.15, 0], ink, { seed: 'pw' + i, gap: 0.1 });
            if (ex) T.text3(ex, [xa + (xb - xa) * 0.2, y1 - (y1 - y0) * 0.14 - cw * 1.4, zz - 0.001], [cw * 0.6, 0, 0], [0, -cw * 0.7, 0], '#5a5a66', { seed: 'pe' + i, gap: 0.08 });
            if (s > 40) for (const [yy, xx] of [[y1, xa], [y1, xb], [y0, xa], [y0, xb]]) { const m = c.P({ x: xx, y: yy, z: zz - 0.002 }); if (m.depth > 0.3) Konbini.tapeStrip(g, m.x, m.y, 0.062 * m.s, 0.02 * m.s, (xx === xa) === (yy === y1) ? 0.7 : -0.7, 'pt' + i + yy + xx); }
        });
        // the walls of the front round the glass: the corner pier, the pier at the far end
        const wallC = '#d7d6c6', wq = (xa, xb, ya, yb, dz = 0) => [[xa, ya, zs + dz], [xb, ya, zs + dz], [xb, yb, zs + dz], [xa, yb, zs + dz]];
        T.Q(wq(X0, fromKz(ENDWALL + 0.7), 0, 2.3), L(wallC, 1.15), { seed: 'sp0', drift: 0.03, dir: Math.PI / 2 });
        T.Q(wq(fromKz(WIN.mull[WIN.mull.length - 1]), X1, 0, 2.3), L(wallC, 1.15), { seed: 'sp1', drift: 0.03, dir: Math.PI / 2 });
        T.Q(wq(X0, X1, 2.25, 2.78), L('#c2c6b0', 1.1), { seed: 'shead', drift: 0.03, dir: 0 });
        T.Q(wq(X0, X1, 3.62, Hs), L('#cfd0c0', 0.95), { seed: 'supper', drift: 0.03, dir: 0, streak: 0.8 });
        T.L3([X0, Hs, zs + 0.05], [X1, Hs, zs + 0.05], L('#e4e5d8', 1.05), 0.1, { seed: 'scope', n: 6, max: 5 });
        if (c.eye[0] < X0) T.Q([[X0, 0, zs], [X0, 0, STORE.z0], [X0, Hs, STORE.z0], [X0, Hs, zs]], T.L(wallC, [-1, 0, 0], [X0, 1.5, zs - 3]), { seed: 'sside', drift: 0.03, dir: Math.PI / 2 });
        // the fascia: a lightbox, jade over a mustard line, the name in jade on white, 24
        const fz = zs + 0.32, fy0 = 2.78, fy1 = 3.62, fx0 = X0 - 0.1, fx1 = X1 + 0.1;
        T.Q([[fx0, fy0, fz], [fx1, fy0, fz], [fx1, fy1, fz], [fx0, fy1, fz]], L('#f4f6ea', mode ? 1.9 : 1.35), { seed: 'fas', drift: 0.02, wob: 0.2, streak: 0.4 });
        if (c.eye[1] < fy0) T.Q([[fx0, fy0, zs], [fx1, fy0, zs], [fx1, fy0, fz], [fx0, fy0, fz]], L('#8f938a', 0.8), { seed: 'fsof', flat: true, wob: 0.2 });
        T.Q([[fx0, fy0 + 0.05, fz + 0.002], [fx1, fy0 + 0.05, fz + 0.002], [fx1, fy0 + 0.27, fz + 0.002], [fx0, fy0 + 0.27, fz + 0.002]], L('#6aa08c', mode ? 1.6 : 1.2), { seed: 'fjade', flat: true, wob: 0.2 });
        T.F([[fx0, fy0 + 0.29, fz + 0.002], [fx1, fy0 + 0.29, fz + 0.002], [fx1, fy0 + 0.33, fz + 0.002], [fx0, fy0 + 0.33, fz + 0.002]], L('#d2a640', mode ? 1.5 : 1.15), 1);
        T.Q([[fx0 + 0.25, fy0 + 0.38, fz + 0.003], [fx0 + 0.95, fy0 + 0.38, fz + 0.003], [fx0 + 0.95, fy1 - 0.06, fz + 0.003], [fx0 + 0.25, fy1 - 0.06, fz + 0.003]], L('#d2a640', mode ? 1.5 : 1.15), { seed: 'f24', flat: true, wob: 0.15 });
        T.text3('24', [fx0 + 0.32, fy1 - 0.1, fz + 0.004], [0.27, 0, 0], [0, -0.34, 0], '#f8f4e6', { seed: 'f24t', gap: 0.05, wk: 0.16 });
        T.text3('ミドリ', [fx0 + 3.2, fy1 - 0.08, fz + 0.004], [0.62, 0, 0], [0, -0.42, 0], L('#3f8a70', 1.2), { seed: 'fname', gap: 0.3, wk: 0.15 });
        T.text3('ジカン', [fx0 + 1.1, fy1 - 0.12, fz + 0.004], [0.17, 0, 0], [0, -0.2, 0], L('#3f8a70', 1.1), { seed: 'fjikan', gap: 0.05 });
        T.text3('ストア', [fx1 - 2.4, fy1 - 0.16, fz + 0.004], [0.26, 0, 0], [0, -0.26, 0], L('#3f8a70', 1.1), { seed: 'fstore', gap: 0.12 });
        for (const yy of [fy0, fy1]) T.L3([fx0, yy, fz + 0.005], [fx1, yy, fz + 0.005], L('#9da49a'), 0.04, { seed: 'fe' + yy, n: 6, max: 4 });
        if (c.eye[0] < fx0) T.Q([[fx0, fy0, zs], [fx0, fy0, fz], [fx0, fy1, fz], [fx0, fy1, zs]], L('#b9bfb2', 1.1), { seed: 'fendL', flat: true });
        T.halo([lerp(fx0, fx1, 0.3), (fy0 + fy1) / 2, fz + 0.2], 3.4, STOREC, mode ? 0.42 : 0.2, { sx: 1.8, sy: 0.6, seed: 31 });
        T.halo([lerp(fx0, fx1, 0.75), (fy0 + fy1) / 2, fz + 0.2], 3.4, STOREC, mode ? 0.42 : 0.2, { sx: 1.8, sy: 0.6, seed: 32 });
        // the aluminium: the rails, the mullions, the door's frame and its sensor
        const alu = L('#9aa29a', 1.05), aluD = L('#5d625e'), aluL = L('#d3dbd0', 1.2);
        for (const [y0, y1] of [[WIN.y0 - 0.06, WIN.y0], [WIN.y1, WIN.y1 + 0.05]]) {
            T.Q(wq(fromKz(WIN.mull[0]), fromKz(WIN.mull[WIN.mull.length - 1]), y0, y1, 0.01), alu, { seed: 'rail' + y0, flat: true, wob: 0.2 });
            T.L3([fromKz(WIN.mull[0]), y1, zs + 0.011], [fromKz(WIN.mull[WIN.mull.length - 1]), y1, zs + 0.011], aluL, 0.008, { seed: 'raill' + y0, n: 4, max: 3 });
        }
        for (const m of WIN.mull) {
            const x = fromKz(m);
            T.Q(wq(x - 0.035, x + 0.035, WIN.y0 - 0.06, WIN.y1 + 0.05, 0.012), alu, { seed: 'mul' + m, flat: s < 40, wob: 0.2, drift: 0.03, dir: Math.PI / 2 });
            T.L3([x - 0.03, WIN.y0, zs + 0.013], [x - 0.03, WIN.y1, zs + 0.013], aluL, 0.006, { seed: 'mull' + m, max: 2.6 });
            T.L3([x + 0.032, WIN.y0, zs + 0.013], [x + 0.032, WIN.y1, zs + 0.013], aluD, 0.006, { seed: 'muld' + m, max: 2.6 });
        }
        const dx0 = fromKz(DOOR.z0), dx1 = fromKz(DOOR.z1), fr = DOOR.frame;
        T.Q(wq(dx0 - fr, dx0, 0, DOOR.y1 + 0.05, 0.012), alu, { seed: 'dfl', flat: true, wob: 0.2 });
        T.Q(wq(dx1, dx1 + fr, 0, DOOR.y1 + 0.05, 0.012), alu, { seed: 'dfr', flat: true, wob: 0.2 });
        T.Q(wq(dx0 - fr, dx1 + fr, DOOR.y1, DOOR.y1 + 0.06, 0.012), alu, { seed: 'dft', flat: true, wob: 0.2 });
        T.Q(wq((dx0 + dx1) / 2 - 0.22, (dx0 + dx1) / 2 + 0.22, DOOR.y1 + 0.06, DOOR.y1 + 0.15, 0.04), L('#2d3134'), { seed: 'sensor', flat: true, wob: 0.15 });
        T.dab3([(dx0 + dx1) / 2 + 0.15, DOOR.y1 + 0.1, zs + 0.045], 0.02, 0.02, '#ff5a46', { seed: 'sensdot' });
        // the mat before the door, its name worn
        T.Q([[dx0 + 0.05, 0.035, zs + 0.05], [dx1 - 0.05, 0.035, zs + 0.05], [dx1 - 0.05, 0.035, zs + 0.95], [dx0 + 0.05, 0.035, zs + 0.95]], T.L('#4d5c55', [0, 1, 0], [dx0, 0, zs + 0.5]), { seed: 'mat', drift: 0.06, flat: false, streak: 0.6 });
        T.text3('ミドリ', [dx0 + 0.32, 0.036, zs + 0.3], [0.3, 0, 0], [0, 0, 0.32], T.L('#8fb8a2', [0, 1, 0], [dx0, 0, zs + 0.5]), { seed: 'matn', gap: 0.12, alpha: 0.7 });
        // the light of each pane laid on the pavement, and the door's, a little brighter
        if (mode) {
            for (const p of [...panes, door]) {
                const xa = p[0][0] + 0.15, xb = p[1][0] - 0.15, a = c.pt([(xa + xb) / 2, 0.03, zs]), bq = c.pt([(xa + xb) / 2, 0.03, XBAR.kerbS + 0.3]);
                P.soft(g, 6, (gg) => P.veil(gg, boxed(c.poly([[xa, 0.035, zs], [xb, 0.035, zs], [xb + 0.4, 0.035, XBAR.kerbS + 0.3], [xa - 0.4, 0.035, XBAR.kerbS + 0.3]])), a, bq, STOREC, 0.42, 0.05), { op: 'screen' });
            }
        }
        // outside: the bins, the ashtray, the phone, the capsule machines, bicycles, a board
        const bins = [['モエル', '#3f7f5c'], ['カン', '#c9443a'], ['ビン', '#3f6f9a']];
        bins.forEach(([w, col], i) => {
            const x = fromKz(WIN.mull[3]) + 0.2 + i * 0.52;
            block(T, x, x + 0.48, 0, 0.95, zs + 0.08, zs + 0.5, { top: T.L('#d9d9cc', [0, 1, 0], [x, 1, zs]), x: T.L('#bfbfb2', [1, 0, 0], [x, 0.5, zs]), z: T.L('#e2e2d6', n, [x, 0.5, zs], 1.1) }, { seed: 'bin' + i });
            T.F(wq(x + 0.04, x + 0.44, 0.62, 0.78, 0.505), L(col, 1.1), 1);
            T.text3(w, [x + 0.07, 0.76, zs + 0.51], [0.1, 0, 0], [0, -0.12, 0], '#f6f2e4', { seed: 'binw' + i, gap: 0.06 });
            T.F(wq(x + 0.1, x + 0.38, 0.84, 0.9, 0.505), L('#2c2f33'), 1);
        });
        {   // the ashtray: a drum on a stem
            const x = fromKz(WIN.mull[3]) + 1.9, zc = zs + 0.6;
            T.Q([[x - 0.17, 0, zc], [x + 0.17, 0, zc], [x + 0.17, 0.82, zc], [x - 0.17, 0.82, zc]], T.L('#b9bec0', n, [x, 0.5, zc], 1.1), { seed: 'ash', flat: true });
            T.F([[x - 0.17, 0.7, zc + 0.01], [x + 0.17, 0.7, zc + 0.01], [x + 0.17, 0.82, zc + 0.01], [x - 0.17, 0.82, zc + 0.01]], L('#c9443a', 1.1), 1);
        }
        {   // the green phone in its little hood on the pier by the door
            const x = X0 + 0.15, zc = zs + 0.22;
            T.Q(wq(x, x + 0.5, 0.95, 1.7, 0.3), L('#cfd2c4', 1.1), { seed: 'phh', flat: true });
            T.Q(wq(x + 0.08, x + 0.42, 1.0, 1.42, 0.32), L('#4f9a6a', 1.15), { seed: 'ph', flat: true });
            T.F(wq(x + 0.13, x + 0.2, 1.05, 1.38, 0.33), L('#2f5f45'), 1);
            T.F(wq(x + 0.25, x + 0.38, 1.25, 1.36, 0.33), L('#e9f3d8', 1.3), 1);
            T.text3('デンワ', [x + 0.06, 1.66, zs + 0.31], [0.12, 0, 0], [0, -0.13, 0], L('#3f7a52'), { seed: 'phw', gap: 0.06 });
        }
        // the capsule machines and two bicycles along the front
        for (const [x, col] of [[fromKz(WIN.mull[1]) + 0.3, '#d9564a'], [fromKz(WIN.mull[1]) + 0.82, '#4a8fc9']]) {
            block(T, x, x + 0.46, 0, 0.75, zs + 0.06, zs + 0.5, { top: col, x: mul(C(col), 0.8), z: col }, { seed: 'gac' + x, k: 1.2 });
            const m = c.P({ x: x + 0.23, y: 0.98, z: zs + 0.28 });
            if (m.depth > 0.3) { P.dab(g, m.x, m.y, 0.42 * m.s, 0.42 * m.s, 0, T.L('#dfe8e6', n, [x, 1, zs], 1.2), { seed: 'dome' + x, alpha: 0.75 }); for (let k = 0; k < 6; k++) P.dab(g, m.x + (P.h1(k, x) - 0.5) * 0.25 * m.s, m.y + (0.02 + P.h1(k, x + 1) * 0.12) * m.s, 0.09 * m.s, 0.09 * m.s, 0, ['#f1d34a', '#e96a5a', '#7ac0e9', '#f6f2e8'][k % 4], { seed: 'cap' + k + x }); }
            T.F(wq(x + 0.08, x + 0.38, 0.35, 0.55, 0.505), L('#f6f2e4', 1.2), 1);
        }
        bicycle(T, [fromKz(WIN.mull[0]) + 0.6, zs + 0.9], -0.08, '#7a9fb8', 'bk1');
        bicycle(T, [fromKz(WIN.mull[0]) + 1.25, zs + 0.95], 0.06, '#c9b28a', 'bk2');
        {   // a board on the pavement: oden, seventy yen
            const x = dx1 + 1.4, zc = zs + 1.5;
            T.Q([[x - 0.3, 0, zc], [x + 0.3, 0, zc], [x + 0.26, 0.9, zc - 0.15], [x - 0.26, 0.9, zc - 0.15]], T.L('#f2efe2', [0, 0.2, 1], [x, 0.5, zc], 1.1), { seed: 'board', flat: true, wob: 0.3 });
            T.text3('オデン', [x - 0.22, 0.82, zc - 0.13], [0.15, 0, 0], [0, -0.16, 0.025], '#b8402c', { seed: 'oden', gap: 0.06 });
            T.text3('70円', [x - 0.17, 0.5, zc - 0.07], [0.11, 0, 0], [0, -0.13, 0.02], '#2b2c33', { seed: 'oden70', gap: 0.06 });
        }
        T.halo([dx0 - 0.4, 1.2, zs + 0.4], 2.6, STOREC, mode ? 0.3 : 0.12, { sx: 1.6, seed: 33 });
    }
    // a bicycle standing on its stand: two rings, its frame, a basket
    function bicycle(T, p, lean, col, seed) {
        const { c, g } = T, [x, z] = p, wr = 0.33, n = [0, 0, 1];
        const at = (u, y) => [x + u, y, z + y * lean * 0.1];
        if (!T.on(at(0, 0.5), 100)) return;
        const L = (cc, k) => T.L(cc, n, at(0, 0.5), k);
        for (const u of [-0.52, 0.52]) {
            const ring = Array.from({ length: 20 }, (_, i) => at(u + Math.cos((i / 20) * 6.283) * wr, wr + Math.sin((i / 20) * 6.283) * wr));
            for (let i = 0; i < 20; i++) T.L3(ring[i], ring[(i + 1) % 20], L('#2a2c30'), 0.025, { seed: seed + u + i, max: 3 });
            T.L3(at(u, wr - 0.02), at(u, wr + 0.02), L('#8a8f96'), 0.03, { seed: seed + 'hub' + u, max: 3 });
        }
        for (const [a, b] of [[[-0.52, wr], [0, 0.72]], [[0, 0.72], [0.52, wr]], [[-0.52, wr], [0, wr]], [[0, wr], [0, 0.72]], [[0, wr], [0.5, 0.78]], [[0.5, 0.78], [0.52, wr]]]) T.L3(at(...a), at(...b), L(col, 1.1), 0.03, { seed: seed + a + b, max: 3.4 });
        T.L3(at(-0.05, 0.84), at(-0.25, 0.86), L('#2b2c30'), 0.06, { seed: seed + 'saddle', max: 5 });
        T.L3(at(0.5, 0.78), at(0.45, 1.02), L('#9aa0a6'), 0.025, { seed: seed + 'stem', max: 3 });
        T.L3(at(0.32, 1.02), at(0.6, 1.02), L('#9aa0a6'), 0.025, { seed: seed + 'bar', max: 3 });
        T.Q([at(0.6, 0.82), at(0.9, 0.82), at(0.92, 1.05), at(0.58, 1.05)], L('#a9afb1', 0.95), { seed: seed + 'bsk', flat: true, alpha: 0.85 });
    }

    // ------------------------------------------------------------------ the night sky
    // A bed laid from nightAt over the view's own part of the dome, dragged over with a wide dry
    // brush; long dark bars of cloud low down, their undersides lit by the town; the stars live.
    function nightSky(g, c) {
        const v = c.view, q = 6, x0 = -40, y0 = -40, w = Math.ceil((W + 80) / q), h = Math.ceil((v.cy + 90) / q);
        const t = document.createElement('canvas');
        t.width = w;
        t.height = h;
        const tg = t.getContext('2d'), im = tg.createImageData(w, h), d = im.data;
        for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
            const [az, el] = Sky.dome(v, x0 + (x + 0.5) * q, y0 + (y + 0.5) * q), col = nightAt(az, el);
            d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255;
        }
        tg.putImageData(im, 0, 0);
        g.save();
        g.imageSmoothingEnabled = true;
        g.imageSmoothingQuality = 'high';
        g.drawImage(t, x0, y0, w * q, h * q);
        g.restore();
        const box = { x: x0, y: y0, w: W + 80, h: v.cy + 90 };
        g.save();
        P.path(g, [[box.x, box.y], [box.x + box.w, box.y], [box.x + box.w, box.y + box.h], [box.x, box.y + box.h]]);
        g.clip();
        P.streaks(g, box, { seed: 'nsky/' + v.name, n: 420, len: 220, w: 9, dir: 0.02, spread: 0.04, a: 0.32, cols: (X, Y, r) => { const [az, el] = Sky.dome(v, X, Y); return tone(nightAt(az, el + (r() - 0.5) * 3), (r() - 0.5) * 0.04); } });
        // the bars of cloud: dark slate, a lit underside where the town's glow catches them
        for (const cl of NCLOUDS) {
            const [cx, cy] = Sky.project(v, cl.az, cl.el), sw = cl.w * v.f * DEG, sh = cl.h * v.f * DEG;
            if (cx + sw < -100 || cx - sw > W + 100 || Math.abs(((cl.az - v.yaw + 540) % 360) - 180) > 80) continue;
            const r = P.rng(cl.seed), pts = [];
            for (let k = 0; k <= 16; k++) pts.push([cx - sw / 2 + (sw * k) / 16, cy - sh * (0.35 + 0.65 * Math.sin((Math.PI * k) / 16) * (0.6 + r() * 0.5))]);
            for (let k = 16; k >= 0; k--) pts.push([cx - sw / 2 + (sw * k) / 16, cy + sh * 0.12 * (r() - 0.3)]);
            const base = mix(nightAt(cl.az, cl.el), '#0b1322', 0.45);
            P.area(g, pts, base, { seed: cl.seed, wob: 2, step: 10, drift: 0.05, dir: 0, streak: 1.2 });
            P.rule(g, [cx - sw * 0.45, cy - sh * 0.02], [cx + sw * 0.42, cy - sh * 0.04], mix(nightAt(cl.az, 1), '#6a6670', 0.4), Math.max(1.2, sh * 0.12), { seed: cl.seed + 'l', alpha: 0.7, dry: 0.3 });
        }
        g.restore();
    }
    const NCLOUDS = [
        { az: -70, el: 3.2, w: 40, h: 1.6, seed: 'nc1' }, { az: -20, el: 5.5, w: 26, h: 1.2, seed: 'nc2' }, { az: 30, el: 2.4, w: 34, h: 1.0, seed: 'nc3' },
        { az: 95, el: 4.2, w: 30, h: 1.4, seed: 'nc4' }, { az: 150, el: 6.5, w: 36, h: 1.6, seed: 'nc5' }, { az: -125, el: 7.5, w: 28, h: 1.3, seed: 'nc6' },
        { az: -160, el: 3.0, w: 44, h: 1.2, seed: 'nc7' }, { az: 200, el: 2.6, w: 30, h: 1.0, seed: 'nc8' },
    ];
    const NSTARS = (() => { const r = P.rng('crossing/stars'); return Array.from({ length: 420 }, (_, i) => ({ az: r() * 360 - 180, el: Math.asin(0.05 + r() * 0.95) / DEG, s: 0.6 + r() * r() * 1.6, i })); })();
    function stars(g, c, t, a) {
        if (a < 0.02) return;
        const v = c.view, dd = Math.floor(t * 12 + 1e-6);
        for (const s of NSTARS) {
            const da = ((s.az - v.yaw + 540) % 360) - 180;
            if (Math.abs(da) > 70) continue;
            const [x, y] = Sky.project(v, s.az, s.el);
            if (x < -10 || x > W + 10 || y < -10 || y > v.cy - 4) continue;
            const out = smooth(4, 16, s.el) * (0.35 + 0.65 * smooth(20, 90, Math.abs(((s.az - Sky.SUN + 540) % 360) - 180)));
            const tw = P.rng('ntw' + s.i + '/' + dd)() < 0.16 ? 0.35 : 1, al = a * out * tw;
            if (al < 0.04) continue;
            P.dab(g, x, y, 3.2 * s.s, 3.2 * s.s, 0, '#f4f1e6', { alpha: 0.9 * al, seed: s.i });
            if (s.s > 1.75) CelFilm.sparkle(g, x, y, 13 * s.s, t, { color: '#fff4ea', alpha: 0.7 * al, twinkle: 0.5, seed: s.i });
        }
    }

    // ------------------------------------------------------------------ the green light
    // It hangs low over the roofs, then on bar 47 sinks over the town towards the river; by bar
    // 48 it is just over the far roofs and goes down behind them; its glow lingers and fades.
    const GREEN = '#7de4b0', PALE = '#d9ffe6';
    function greenAt(t) {
        const y = t < B(47) ? 300 : t < B(48) ? lerp(300, 40, ease((t - B(47)) / (B(48) - B(47)))) : lerp(40, -120, clamp((t - B(48)) / (B(50) - B(48))));
        return { p: [LIGHT.x, y, LIGHT.z], glow: 1 - smooth(B(51), B(53) + 0.6, t) * 0.85 };
    }
    function green(g, c, t, phase) {
        const L = greenAt(twos(t)), m = c.P({ x: L.p[0], y: L.p[1], z: L.p[2] });
        if (m.depth < 10 || m.x < -900 || m.x > W + 900) return;
        const br = 1 + 0.07 * Math.sin(t * 5.2), hor = c.cy - (Math.max(0, 8 - c.eye[1]) * c.F) / m.depth;
        if (phase === 'sky') {
            // behind the roofs: its halo on the sky; once it is down, a glow from below the roofs
            const y = Math.min(m.y, hor + 6);
            P.glow(g, m.x, y, 520 * L.glow, 300 * L.glow, GREEN, 0.22 * L.glow, 'source-over');
            P.glow(g, m.x, y, 190 * br, 160 * br, GREEN, 0.32 * L.glow, 'source-over');
            if (m.y < hor + 10) {
                P.glow(g, m.x, m.y, 70 * br, 70 * br, GREEN, 0.9, 'source-over');
                P.dab(g, m.x, m.y, 14, 14, 0, PALE, { seed: 1 });
                CelFilm.sparkle(g, m.x, m.y, 92, t, { color: '#b4ffd6', rot: 0.5 + 0.2 * Math.sin(t * 1.3), twinkle: 0.35, seed: 3 });
                // the sparks it sheds as it sinks
                for (let k = 0; k < 18; k++) {
                    const tb = B(47) + k * 0.09, age = t - tb, r = P.rng('gsp' + k), life = 0.7 + r() * 0.6;
                    if (age < 0 || age > life) continue;
                    const q = c.P({ x: LIGHT.x, y: greenAt(tb).p[1], z: LIGHT.z }), k2 = 1 - age / life, sz = (2.5 + r() * 3) * k2 + 1;
                    P.dab(g, q.x + (r() - 0.5) * 30, q.y - 12 * age + (r() - 0.5) * 20, sz, sz, 0, k % 3 ? GREEN : PALE, { alpha: 0.3 + 0.7 * k2, seed: k });
                }
            }
        } else if (phase === 'roofs') {
            // its light on the roofs under it, laid over the painting
            P.glow(g, m.x, hor + 20, 700 * L.glow, 160 * L.glow, GREEN, 0.18 * L.glow, 'screen');
        }
    }

    // ------------------------------------------------------------------ painting a view
    // mode 0: dusk, 1: night. The sky is left out (transparent). part: 'back' everything, or
    // the crossing's gear that stands in front of Riku ('far' A's post, 'near' C and D).
    function paintView(g, view, mode, part = 'back') {
        const c = cam(view), T = tk(g, c, mode);
        if (part !== 'back') {
            for (const a of ALARMS) if ((part === 'far' && a.id === 'A') || (part === 'near' && (a.id === 'C' || a.id === 'D'))) alarm(T, a);
            return;
        }
        c.glows[mode] = [];
        const wide = view === 'roofs';
        ground(T, { lanes: wide });
        if (wide) farTown(T);
        railway(T, { reach: wide ? 120 : 75, x0: wide ? -900 : -260, x1: wide ? 160 : 260 });
        // the night's pools of light on the ground, before anything stands on it
        if (mode) pools(T);
        const items = [], put = (p, draw, bias = 0) => items.push({ d: c.dist(p) + bias, draw });
        const range = wide ? 330 : view === 'crossing' ? 160 : 140;
        for (const b of LOTS) {
            const ctr = [(b.x0 + b.x1) / 2, 0, (b.z0 + b.z1) / 2];
            if (c.dist(ctr) > range && !(b.kind === 'shop' && view !== 'roofs' && Math.abs(ctr[2] + 195) < 20)) continue;
            if (c.depth(ctr) < -12) continue;
            if (b.kind === 'park') put(ctr, () => park(T, b), 40);
            else { put(ctr, () => house(T, b)); if (b.fence) put([Math.sign(ctr[0]) * ROAD.lot, 0, ctr[2]], () => lotWall(T, b), -1); }
        }
        put([(ST.x0 + ST.x1) / 2, 0, -112], () => station(T));
        for (const p of POLES) put([p.x, 0, p.z], () => pole(T, p), -0.5);
        VENDS.forEach((v, k) => put([v.x, 0, v.z], () => vend(T, v, k), -0.3));
        for (const a of ALARMS) if (view !== 'crossing' || a.id === 'B') put([a.x, 0, a.z], () => alarm(T, a), -0.2);
        put([-4, 0, -207], () => storeFront(T), 3);
        put([0, 6, RAIL.z], () => catenary(T, wide ? { masts: [-412, -362, -312, -262, -212, -162, -112, -62, -12.5, 37.5, 87.5] } : {}), 30);
        put([0, 8, -60], () => wires(T), view === 'road' || view === 'night' ? 60 : 0);
        items.sort((a, b) => b.d - a.d);
        for (const it of items) it.draw();
        tooth(g, 'crossing/' + view + mode, 9);
    }
    // the lamps' pools, the store's, the vending machines': soft light laid on the ground
    function pools(T) {
        const { c, g } = T;
        const pool = (x, z, R, col, a) => {
            const ring = Array.from({ length: 24 }, (_, i) => [x + Math.cos((i / 24) * 6.283) * R, 0.02, z + Math.sin((i / 24) * 6.283) * R * 1.1]);
            const q = boxed(c.poly(ring));
            if (q.length < 3) return;
            const m = c.P({ x, y: 0, z });
            if (m.depth < 0.5) return;
            P.soft(g, Math.max(2, R * m.s * 0.35), (gg) => { P.path(gg, q); gg.fillStyle = css(col, a); gg.fill(); }, { op: 'screen' });
        };
        for (const p of POLES) if (p.lamp) pool(p.x - p.sd * 1.3, p.z, 4.5, LAMPC, 0.2);
        for (const v of VENDS) pool(v.x + v.face[0] * 1.2, v.z + v.face[2] * 1.2, 1.6, '#e3f0ec', 0.22);
        pool(-3.6, -203, 7, STOREC, 0.2);
        pool(-3.6, -199, 10, STOREC, 0.12);
        pool(-9, -114.5, 4, LAMPC, 0.14);
    }
    function tooth(g, seed, amp) {
        const cv = g.canvas, t = document.createElement('canvas');
        t.width = cv.width;
        t.height = cv.height;
        const tg = t.getContext('2d');
        P.mottle(tg, seed, { amp, k: cv.width / W });
        tg.globalCompositeOperation = 'destination-in';
        tg.drawImage(cv, 0, 0);
        g.save();
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.globalCompositeOperation = 'soft-light';
        g.drawImage(t, 0, 0);
        g.restore();
    }
    const BOX = { x: 0, y: 0, w: W, h: H };
    const painting = (env, view, mode, part = 'back') => Motion.sprite('crossing/' + view + '/' + part + '/' + mode, BOX, env.k, (gg) => { paintView(gg, view, mode, part); P.gouache(gg, 1); });
    // lay a painting at dusk and at night as the clock says
    function lay(g, env, view, n, part = 'back') {
        if (n < 0.998) painting(env, view, 0, part).draw(g);
        if (n > 0.002) { g.save(); g.globalAlpha = n < 0.998 ? n : 1; painting(env, view, 1, part).draw(g); g.restore(); }
    }
    function halos(g, c, n) {
        for (const [mode, k] of [[0, 1 - n], [1, n]]) {
            if (k < 0.01) continue;
            for (const h of c.glows[mode]) {
                P.glow(g, h.x, h.y, h.rx, h.ry, h.col, h.a * k, 'screen');
                if (h.star && h.rx > 3) CelFilm.sparkle(g, h.x, h.y, h.rx * 6, 0, { color: '#fffbe8', alpha: 0.45 * k, twinkle: 0, seed: h.seed });
            }
        }
    }

    // ------------------------------------------------------------------ the crossing at work
    // the warning runs from before bar 49 till the train is gone; the lamps change on the beat;
    // the arms come down over bar 49 (a little bounce at the bottom) and rise after the train
    const BEAT = () => (B(50) - B(49)) / 4;
    const warn = (t) => t > B(49) - 0.6 && t < B(51) + 0.25;
    function armDeg(t) {
        const d0 = B(49) + 0.2, d1 = B(49) + 1.15, u0 = B(51) + 0.45, u1 = B(51) + 1.7;
        if (t < d0) return 90;
        if (t < d1) { const u = (t - d0) / (d1 - d0); return 90 * (1 - ease(u)); }
        if (t < u0) { const k = t - d1; return Math.max(0, 3.5 * Math.exp(-k * 5) * Math.sin(k * 18)); }
        return 90 * ease((t - u0) / (u1 - u0));
    }
    function signal(g, c, a, t, n) {
        if (!warn(t)) return;
        const T = tk(g, c, 1), ph = Math.floor((twos(t) - B(49)) / BEAT() + 100) % 2, fz = c.eye[2] < a.z ? -1 : 1;
        for (const sd of [-1, 1]) {
            if ((sd < 0) !== (ph === 0)) continue;
            const p = [a.x + sd * 0.32, LAMPY, a.z + fz * 0.14], m = c.P({ x: p[0], y: p[1], z: p[2] });
            if (m.depth < 0.5) continue;
            const R = 0.135 * m.s;
            P.dab(g, m.x, m.y, R * 2, R * 2, 0, '#ff5a40', { seed: a.id + sd });
            P.dab(g, m.x - R * 0.2, m.y - R * 0.2, R * 1.1, R * 1.1, 0, '#ffd0b0', { seed: a.id + sd + 1, alpha: 0.9 });
            P.glow(g, m.x, m.y, R * 9, R * 9, '#ff4a30', 0.55, 'screen');
            P.glow(g, m.x, m.y, R * 3, R * 3, '#ff9a70', 0.7, 'screen');
            if (R > 4) CelFilm.sparkle(g, m.x, m.y, R * 7, t, { color: '#ffb8a0', alpha: 0.7, twinkle: 0.2, seed: a.id.charCodeAt(0) + sd });
        }
        // the arrow pointing the way the train runs (towards −x)
        const arx = a.x + (c.eye[2] < a.z ? -1 : 1) * 0.14 * (fz < 0 ? 1 : -1), m2 = c.P({ x: a.x - 0.14 * (fz < 0 ? 1 : -1) * 0 - 0.14, y: 2.13, z: a.z + fz * 0.115 });
        if (m2.depth > 0.5) P.dab(g, m2.x, m2.y, 0.16 * m2.s, 0.1 * m2.s, 0, '#ff7a3a', { seed: a.id + 'ar', alpha: ph ? 0.95 : 0.8 });
        void arx;
    }
    function arms(g, c, t, ids) {
        const T = tk(g, c, 1), deg = armDeg(twos(t));
        for (const a of ALARMS) if (ids.includes(a.id)) arm(T, a, deg);
    }
