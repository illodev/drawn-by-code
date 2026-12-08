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
//     covers to ±3.9, the lots' block walls at ±4.5; houses both sides to the T at z = −197.
//     Walking towards −z, x > 0 is the road's right (the station's side) and Riku keeps to
//     x = −0.6; traffic keeps left, so each approach's stop line and barrier are on its left
//   the railway: two tracks along x, centres z −118.25 and −121.75 (narrow gauge), on ballast
//     from z −123.7 to −116.3, a deck of boards where the road crosses; overhead wires; a
//     little station on the road's right (x > 0) just short of the crossing, its platform along
//     the far track from x 6 to 92, its end and steps beside the crossing
//   the crossing: an alarm on each corner (GATE): the X sign, two red lamps that blink in turn,
//     a bell, the arrows; a barrier on the left of each approach (the far one at x = −4.25 on
//     z −115.6, across Riku's lane; ours at x = +4.25 on z −124.4), its striped arm across the
//     lane coming in
//   the T: the road ends at a road across (kerbs z −197 and −203.4), and across it the
//     convenience store faces up the road: its front is sets/konbini.js's window wall turned
//     into this frame (x = kz − 5, z = −206 − kx: a rotation, so a camera here is the same
//     camera in the store's frame)
//   the town round it: a grid of lanes and houses, the river far off towards +x (where the
//     green light comes down, at x +2000, z −1000), hills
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
//   Crossing.alarmLight(view, X, t, o)  the red lamps on him while they blink: { col, k, side }
//   Crossing.under(view, col, x, z, t, k)  the light a figure takes where it stands (Mob's L)
//   o: { riku: [x, z] (where he is, for the light; the train's phase follows it), noTrain,
//        trainIn (when its nose comes in), speed, cars, doorAt (when the doors start to open),
//        night (overrides the clock), halos: false, life: false (the paintings alone) }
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
    const ST = { x0: 5.4, x1: 16.5, z0: -113.2, z1: -102.5, plat: [-116.75, -113.75], px: [5.6, 92], ph: 1.1, ramp: 4.7 };
    const LIGHT = { x: 2000, z: -1000 };
    // the dome's azimuth is the road's heading + DOME (the sun went down up the road, behind the
    // avenue; the green light came down inland, where the town's sky view looks)
    const DOME = 45.6;
    const KZ = (x) => x + 5, KX = (z) => -206 - z;   // road → the store's frame

    // eye, heading (degrees from +z towards +x), focal length and horizon (logical units)
    const VIEWS = {
        roofs: { eye: [1.0, 17, -66], yaw: 150, f: 760, cy: 470, marks: { riku: [-0.6, -95.5] } },
        crossing: { eye: [1.6, 4.0, -133.5], yaw: 0, f: 1900, cy: 300, marks: { riku: [-0.6, -114.6] } },
        night: { eye: [-2.6, 6.5, -97], yaw: 160, f: 900, cy: 430, marks: { riku: [-0.6, -116] } },
        road: { eye: [0.3, 1.5, -121.5], yaw: 180, f: 1150, cy: 560, marks: { riku: [-0.6, -129] } },
        front: { eye: [-4.4, 1.35, -200.2], yaw: 202, f: 1100, cy: 560, marks: { riku: [-8.15, -205.2] } },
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
    const NAVY = pc('#12203a'), SLATE = pc('#2a3548');
    // the night dome: deep navy overhead, a slate-blue horizon with the town's glow in it, and
    // where the sun went down the last of the light, a warm grey low over the roofs
    const NSTOP = [0, 2, 6, 12, 22, 38, 60];
    const NAWAY = ['#25334a', '#202d44', '#1a273d', '#152236', '#111c2f', '#0d1727', '#0a1220'].map(pc);
    const NSUN = ['#4f4a58', '#433f52', '#333a4f', '#273248', '#1b263c', '#111b2e', '#0b1424'].map(pc);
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
    // (lamps: how much of the local lamps it takes, 1 all; the train, painted once and moving
    // past them, takes a share of the crossing's floodlights spread along its length)
    function lit(c, mode, col, n, p, k = 1, lamps = 1) {
        col = C(col);
        const d = c.dist(p);
        if (!mode) {
            const s = clamp((n[0] * SUNV[0] + n[1] * SUNV[1] + n[2] * SUNV[2]) * 0.62 + 0.48);
            const v = mix(mix(mul(col, (0.5 + 0.52 * s) * k), DUSK, (1 - s) * 0.42), WARM, s * 0.24);
            return mix(v, Sky.at(azOf(c, p), 0.8), (1 - Math.exp(-d / 640)));
        }
        const up = clamp(n[1]), tw = clamp((n[0] * SUNV[0] + n[2] * SUNV[2]) / 0.95);
        let v = mul(col, (0.22 + 0.12 * up + 0.04 * tw) * k);
        v = mix(v, NAVY, 0.48 - 0.16 * up);
        // the lamps: what stands near one takes its light, more where it faces it
        const nl = Math.hypot(n[0], n[1], n[2]) || 1;
        let lamp = 0;
        for (const q of NLIGHTS) {
            const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], d2 = dx * dx + dy * dy + dz * dz;
            if (d2 > q[3] * q[3] * 6) continue;
            const f = clamp(((n[0] * dx + n[1] * dy + n[2] * dz) / (nl * Math.sqrt(d2) + 1e-6)) * 0.75 + 0.25);
            lamp += lamps * q[4] * f * Math.exp(-d2 / (q[3] * q[3]));
        }
        if (lamp > 0.01) v = mix(v, mul(mix(col, q5(lamp), 0.18), 0.9 * Math.min(1.25, k)), clamp(lamp) * 0.8);
        return mix(v, nightAt(azOf(c, p), 1.2), clamp((1 - Math.exp(-d / 320)) * 0.85));
    }
    const LAMPC = pc('#e9f5df'), WINW = pc('#ffd796'), WINC = pc('#e6efd6'), STOREC = pc('#f1f8ea');
    const q5 = () => LAMPC;
    // the night's lights that light what is near them: [x, y, z, reach (m), strength]
    let NLIGHTS = [];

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
        // lettering on a plane: o3 the first cell's top-left, u3 one cell right, v3 one cell down.
        // The camera is left-handed: on a face whose outward normal is n, the reader's right is
        // [-n.z, 0, n.x] (+x on a face looking towards −z, −x on one looking towards +z).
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
        // (in the views from above the roofs, 'roofs' and 'night', the halos are painted in place,
        // so that the roofs nearer the eye hide the lamps behind them; in the others they are laid
        // live, smooth over the paper)
        const halo = (p, rm, col, a = 0.5, o = {}) => {
            const m = c.P({ x: p[0], y: p[1], z: p[2] });
            if (m.depth <= 0.5) return;
            const h = { x: m.x, y: m.y, rx: rm * m.s * (o.sx ?? 1), ry: rm * m.s * (o.sy ?? 1), col, a, star: o.star ?? 0, seed: o.seed ?? 0 };
            if (c.name !== 'roofs' && c.name !== 'night') { c.glows[mode].push(h); return; }
            P.glow(g, h.x, h.y, h.rx, h.ry, h.col, h.a, 'screen');
            if (h.star && h.rx > 3) CelFilm.sparkle(g, h.x, h.y, Math.min(160, h.rx * 4), 0, { color: '#fffbe8', alpha: 0.35, twinkle: 0, seed: h.seed });
        };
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
                if (z <= -113.5 && z > -126.5) { z = -126.5; continue; }
                if (s > 0 && z < -100 && z > -113.5) { z = -113.5; continue; }   // the station
                const w = 7.5 + r() * 5.5, za = z, zb = Math.max(z - w, z > -113.5 ? -113.5 : -194.8);
                if (za - zb < 4) { z = zb - 0.3; continue; }
                const x0 = ROAD.lot, r1 = r();
                if (s < 0 && za < -99 && za > -113.5) {   // the car park opposite the station
                    out.push({ id: out.length, kind: 'park', x0: -19, x1: -4.5, z0: -113.4, z1: -98.5, seed: 'park' });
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
        const LX = [-106, -78, -50, -22, 20, 48, 76, 104, 132, 160, 188, 216, 244, 272, 300, 328, 356, 384, 412];
        const LZ = [];
        for (let z = 40; z > -420; z -= 40 + Math.floor(r() * 3) * 6) LZ.push(z);
        for (let i = 0; i < LX.length - 1; i++) {
            const xa = LX[i] + 2.2, xb = LX[i + 1] - 2.2;
            for (let j = 0; j < LZ.length - 1; j++) {
                const za = LZ[j] - 2.2, zb = LZ[j + 1] + 2.2;
                for (const half of [0, 1]) {
                    const hx0 = half ? (xa + xb) / 2 + 0.3 : xa, hx1 = half ? xb : (xa + xb) / 2 - 0.3;
                    if (Math.abs((hx0 + hx1) / 2) < 22 && za > -200) continue;   // the station road's own lots
                    if (hx0 < 1010 && hx1 > 890) continue;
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
        for (let x = -600; x < 2900; x += 26) for (let z = -2900; z < 900; z += 26) {
            if (Math.hypot(x + 40, z + 20) < 380 || (x > 890 && x < 1010) || r() < 0.18) continue;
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
            // the siding of half the houses: lap boards, a shadow line under each
            if (s > 12 && hv(11) < 0.5 && b.kind !== 'station' && b.kind !== 'apt') for (let v = 0.6; v < b.h - 0.1; v += 0.24) T.L3(q(0.05, v), q(f.len - 0.05, v), mul(col, 0.78), 0.012, { seed: 'sd' + b.id + sd + v.toFixed(2), alpha: 0.55, max: 1.4, wob: 0.1 });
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
            // its glow, painted in place so that the roofs nearer the eye cover it
            if (s > 5) { const m = c.P({ x: q((u0 + u1) / 2, 0)[0], y: (v0 + v1) / 2, z: q((u0 + u1) / 2, 0)[2] }); if (m.depth > 0.5) P.glow(g, m.x, m.y, (u1 - u0) * 0.6 * m.s, (u1 - u0) * 0.6 * m.s, lc, mode ? 0.12 : 0.05, 'screen'); }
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
        T.Q([[-800, -0.02, 1200], [3000, -0.02, 1200], [3000, -0.02, -3000], [-800, -0.02, -3000]], gl('#6c6a61', 40, -120), { seed: 'earth', drift: 0.05, wob: 0, streak: 0.6, len: 160 });
        // the lanes of the grid (only where a wide view sees them)
        if (o.lanes) {
            const LX = [-106, -78, -50, -22, 20, 48, 76, 104, 132, 160, 188, 216, 244, 272, 300, 328, 356, 384, 412];
            for (const x of LX) T.F([[x - 2, 0, 60], [x + 2, 0, 60], [x + 2, 0, -430], [x - 2, 0, -430]], gl(ASPH, x, -150));
            for (let z = 40, k = 0; z > -430; z -= 46, k++) T.F([[-120, 0, z + 2], [430, 0, z + 2], [430, 0, z - 2], [-120, 0, z - 2]], gl(ASPH, 150, z));
            // the river and its banks, far off
            T.Q([[890, 0.01, 1200], [1010, 0.01, 1200], [1010, 0.01, -3000], [890, 0.01, -3000]], mode ? pc('#2c3a52') : Sky.at(150, 4), { seed: 'river', drift: 0.06, wob: 0, streak: 1.4, dir: 0 });
            for (const x of [890, 1010]) T.L3([x, 0.4, 1200], [x, 0.4, -3000], gl('#9a9c8e', x, -600), 1.5, { n: 30, seed: 'bank' + x, max: 3 });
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
        T.Q([[-3.5, 0.013, -112.6], [0, 0.013, -112.6], [0, 0.013, -112.15], [-3.5, 0.013, -112.15]], gl('#e3e1d6', -2, -112, 1.1), { seed: 'stopF', wob: 0.4, drift: 0.05 });
        T.Q([[0, 0.013, -127.4], [3.5, 0.013, -127.4], [3.5, 0.013, -126.95], [0, 0.013, -126.95]], gl('#e3e1d6', 2, -127, 1.1), { seed: 'stopN', wob: 0.4, drift: 0.05 });
        // トマレ for the lane coming towards the crossing from our side, stretched as it is painted
        T.text3('トマレ', [0.45, 0.014, -129.3], [0.75, 0, 0], [0, 0, -1.9], gl('#e3e1d6', 1.5, -130, 1.08), { seed: 'tomare', gap: 0.18, wk: 0.1 });
        T.text3('トマレ', [-0.45, 0.014, -110.7], [-0.75, 0, 0], [0, 0, 1.9], gl('#e3e1d6', -1.5, -110, 1.08), { seed: 'tomare2', gap: 0.18, wk: 0.1 });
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
        { id: 'A', x: -GATE.x, z: GATE.far, face: 1, arm: 1 },     // Riku's side: its arm across his lane
        { id: 'B', x: GATE.x, z: GATE.far, face: 1, arm: 0 },      // by the station's end
        { id: 'C', x: GATE.x, z: GATE.near, face: -1, arm: -1 },   // ours
        { id: 'D', x: -GATE.x, z: GATE.near, face: -1, arm: 0 },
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
        // on the posts with an arm, a floodlight on a short bracket aimed down at the deck
        if (a.arm) {
            const lx = x - Math.sign(x) * 0.5, ly = 3.72;
            T.L3([x, 3.68, z], [lx, ly + 0.04, z], L('#8f938e'), 0.035, { seed: 'flb' + a.id, max: 4 });
            block(T, lx - 0.13, lx + 0.13, ly - 0.05, ly + 0.07, z - 0.09, z + 0.09, { top: L('#a9ada8', 1.1), x: L('#7d817d'), z: L('#8d918c') }, { seed: 'flh' + a.id, flat: true });
            T.F([[lx - 0.11, ly - 0.052, z + fz * 0.08], [lx + 0.11, ly - 0.052, z + fz * 0.08], [lx + 0.11, ly - 0.02, z + fz * 0.08], [lx - 0.11, ly - 0.02, z + fz * 0.08]], T.mode ? '#fff4d8' : L('#d9dcd2', 1.2), 1);
            T.halo([lx, ly - 0.08, z + fz * 0.1], 0.55, LAMPC, T.mode ? 0.4 : 0.1, { sy: 0.7, star: T.mode ? 1 : 0, seed: 600 + a.id.charCodeAt(0) });
        }
        // the bell on top: a grey drum with its grille
        block(T, x - 0.14, x + 0.14, 3.98, 4.22, z - 0.12, z + 0.12, { top: L('#9ea2a0', 1.2), x: L('#8a8e8c'), z: L('#9a9e9b') }, { seed: 'bell' + a.id });
        if (s > 30) for (let k = 0; k < 4; k++) T.L3([x - 0.1, 4.02 + k * 0.05, z + fz * 0.125], [x + 0.1, 4.02 + k * 0.05, z + fz * 0.125], '#4a4d4f', 0.008, { seed: 'gr' + a.id + k, max: 2 });
        // the barrier's housing beside it, towards the road
        if (a.arm) {
            const hx = x + a.arm * 0.42;
            block(T, hx - 0.17, hx + 0.17, 0.16, 1.18, z - 0.2, z + 0.2, { top: L('#c9c7b8', 1.2), x: L('#a8a69a'), z: L(YEL) }, { seed: 'hs' + a.id, flat: s < 25 });
            if (s > 18) for (let k = 0; k < 4; k++) T.F([[hx - 0.17, 0.3 + k * 0.22, z + fz * 0.205], [hx + 0.17, 0.3 + k * 0.22 + 0.1, z + fz * 0.205], [hx + 0.17, 0.3 + k * 0.22 + 0.2, z + fz * 0.205], [hx - 0.17, 0.3 + k * 0.22 + 0.1, z + fz * 0.205]], L(BLK), 1);
            T.text3('キケン', [hx + fz * 0.14, 1.12, z + fz * 0.21], [-fz * 0.09, 0, 0], [0, -0.1, 0], L('#b8402c', 1.2), { seed: 'hk' + a.id, gap: 0.05 });
        }
    }
    // the arm at an angle (degrees: 90 up, 0 down) about its pivot beside the housing
    function arm(T, a, deg, o = {}) {
        if (!a.arm) return;
        const { c } = T, x = a.x + a.arm * 0.42 + a.arm * 0.2, z = a.z, fz = c.eye[2] < z ? -1 : 1, an = deg * DEG, dir = a.arm;
        const at = (u, v) => [x + dir * (Math.cos(an) * u - Math.sin(an) * v * dir * dir), PIV + Math.sin(an) * u + Math.cos(an) * v, z + fz * 0.24];
        const L = (col, k = 1) => T.L(col, [0, 0, fz], [x, 1, z], k * (T.mode ? 2.1 : 1.2));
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
            const nn = [...txt].length, ch = Math.min(0.24, 0.92 / Math.max(1, nn));
            [...txt].forEach((w, i) => T.text3(w, [x + fz * ch * 0.5, 3.17 - i * ch * 1.08, z + fz * 0.19], [-fz * ch, 0, 0], [0, -ch * 0.92, 0], L(col, 1.1), { seed: 'adt' + p.i + i, gap: 0 }));
            if (nn && s > 14) T.text3('2' + (p.i % 9) + '-' + (40 + p.i * 7) % 100, [x + fz * 0.16, 2.36, z + fz * 0.19], [-fz * 0.06, 0, 0], [0, -0.09, 0], L('#3a3a42'), { seed: 'adn' + p.i, gap: 0.05 });
        }
        if (p.lamp) {   // the lamp on its arm out over the road: a white housing, a tube under it
            const ax = x - p.sd * 1.3, ay = 5.6;
            T.L3([x, 5.2, z], [ax, ay, z], L('#6b6e72'), 0.05, { seed: 'la' + p.i, max: 4 });
            T.Q([[ax - 0.36, ay + 0.02, z], [ax + 0.36, ay + 0.02, z], [ax + 0.33, ay + 0.12, z], [ax - 0.33, ay + 0.12, z]], L('#c9ccc2', 1.1), { seed: 'lh' + p.i, flat: true, wob: 0.1 });
            if (c.eye[1] < ay) T.Q([[ax - 0.33, ay, z - 0.09], [ax + 0.33, ay, z - 0.09], [ax + 0.33, ay, z + 0.09], [ax - 0.33, ay, z + 0.09]], LAMPC, { seed: 'ld' + p.i, flat: true, wob: 0.1 });
            T.L3([ax - 0.31, ay - 0.01, z], [ax + 0.31, ay - 0.01, z], '#ffffff', 0.05, { seed: 'lf' + p.i, max: 4, alpha: 0.9 });
            T.halo([ax, ay - 0.05, z], 1.3, LAMPC, T.mode ? 0.32 : 0.16, { sy: 0.8, seed: p.i });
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
        { x: 4.55, z: -147.45, face: [-1, 0, 0], word: 'コーヒー', body: '#3e5f8c', band: '#e9e2cf' },
        { x: -4.6, z: -178.2, face: [1, 0, 0], word: 'ドリンク', body: '#e9e6dc', band: '#3f7fb5' },
        { x: -4.95, z: -195.6, face: [0, 0, -1], word: 'ドリンク', body: '#e9e6dc', band: '#c94a3a' },
        { x: 4.75, z: -101.3, face: [-1, 0, 0], word: 'タバコ', body: '#8a3a32', band: '#e9e2cf' },
    ];
    NLIGHTS = [
        ...POLES.filter((p) => p.lamp).map((p) => [p.x - p.sd * 1.3, 5.4, p.z, 6.5, 0.9]),
        ...VENDS.map((v) => [v.x + v.face[0] * 0.8, 1.2, v.z + v.face[2] * 0.8, 2.6, 0.7]),
        ...[8.1, 12.6, 17.1, 21.6, 26.1].map((x) => [x, 3.6, -115.25, 3.6, 0.75]),
        [5.0, 2.9, -114.0, 3.2, 0.8], [4.6, 1.5, -108, 3.5, 0.7], [7.2, 2.0, -113.7, 2.6, 0.6],
        [-4, 1.2, -202.6, 6, 0.95], [-8, 1.0, -203.2, 3.6, 0.55],
        // the crossing's floodlights (on alarms A and C), on the deck and the road by it
        ...ALARMS.filter((a) => a.arm).map((a) => [a.x - Math.sign(a.x) * 0.5, 3.6, a.z, 6.5, 0.85]),
    ];
    function vend(T, v, k) {
        const { c } = T, n = v.face, w = 0.98, d = 0.72, h = 1.83;
        // its frame: o at the front-bottom-left (seen from the front), U along the front, V up, D back
        const U = [-n[2], 0, n[0]], D = [-n[0], 0, -n[2]];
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
        T.halo(at(w / 2, 1.4, -0.3), 0.95, '#e9f3f0', T.mode ? 0.3 : 0.15, { sy: 1.1, seed: k });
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
    // a shrub or a garden tree's crown: a dark mass with a scalloped edge, lit clumps on its
    // upper half (each with a lighter top), leaf flecks catching the light along its top edge
    function bush(T, p, R, seed) {
        const { c, g } = T, m = c.P({ x: p[0], y: p[1], z: p[2] });
        if (m.depth < 1) return;
        const r = P.rng(seed), Rs = R * m.s;
        if (Rs < 1.5) return;
        const base = T.L('#5f7f62', [0, 0.5, -0.5], p), dark = T.L('#3f5a4a', [0, 0, 1], p), light = T.L('#8aa577', [0, 1, 0], p);
        const blob = (cx, cy, rad, ph, col, id) => {
            if (rad < 7) { P.dab(g, cx, cy, rad * 2, rad * 1.64, 0, col, { seed: seed + id }); return; }
            const N = Math.round(clamp(rad * 0.7, 12, 44)), pts = [];
            for (let i = 0; i < N; i++) {
                const th = (i / N) * 6.283, rr = rad * (0.8 + 0.1 * Math.sin(4 * th + ph) + 0.1 * Math.abs(Math.sin(7 * th + ph * 2)));
                pts.push([cx + Math.cos(th) * rr, cy + Math.sin(th) * rr * 0.82]);
            }
            P.area(g, pts, col, { seed: seed + id, wob: 0.8, step: 8, drift: 0.04, streak: 0.5 });
        };
        blob(m.x, m.y, Rs, r() * 6, dark, 'm');
        const nC = Rs < 12 ? 2 : Rs < 40 ? 3 : 5;
        for (let k = 0; k < nC; k++) {
            const cx = m.x + (r() - 0.5) * Rs * 1.0, cy = m.y - Rs * (0.05 + r() * 0.3), rad = Rs * (0.36 + r() * 0.18);
            blob(cx, cy, rad, r() * 6, base, 'c' + k);
            blob(cx - rad * 0.12, cy - rad * 0.28, rad * 0.6, r() * 6, light, 'l' + k);
        }
        if (Rs > 14) for (let k = 0; k < Math.min(26, Rs * 0.3); k++) {
            const th = Math.PI * (1.08 + r() * 0.84), x = m.x + Math.cos(th) * Rs * (0.78 + r() * 0.12), y = m.y + Math.sin(th) * Rs * 0.66, sz = Rs * (0.05 + r() * 0.05);
            P.dab(g, x, y, sz * 1.4, sz, r() * 3, r() < 0.6 ? light : base, { seed: seed + 'f' + k, alpha: 0.9 });
        }
    }
    function park(T, b) {
        const { c } = T, sd = Math.sign(b.x0 + b.x1), xr = sd * (ROAD.lot + 0.2), n = [-sd, 0, 0];
        T.Q([[b.x0, 0.01, b.z0], [b.x1, 0.01, b.z0], [b.x1, 0.01, b.z1], [b.x0, 0.01, b.z1]], T.L(GRAVEL, [0, 1, 0], [b.x0, 0, b.z0]), { seed: 'park', drift: 0.07, streak: 0.8 });
        for (let z = b.z1 - 2.5; z > b.z0 + 1; z -= 2.5) T.L3([xr + sd * 2.6, 0.02, z], [sd > 0 ? b.x1 - 1 : b.x0 + 1, 0.02, z], T.L('#c9c6b8', [0, 1, 0], [xr, 0, z]), 0.08, { seed: 'pk' + z, max: 3, alpha: 0.7 });
        // two cars asleep, a chain on posts along the road, the sign on its post
        for (const [z, col] of [[-101.5, '#9fb0bf'], [-109, '#c8bfae']]) car(T, [xr + sd * 6.3, z], col, 'pc' + z);
        for (let z = b.z1; z > b.z0; z -= 2.2) T.L3([xr, 0, z], [xr, 0.7, z], T.L('#c9c8bf', n, [xr, 0, z]), 0.06, { seed: 'cp' + z, max: 4 });
        T.sag([xr, 0.65, b.z1], [xr, 0.65, b.z0], 0.25, '#3a3d42', 0.02, { seed: 'chain', n: 14, max: 2 });
        const pz = b.z1 - 1.2, L = (col, k) => T.L(col, n, [xr, 2, pz], k);
        T.L3([xr + sd * 0.3, 0, pz], [xr + sd * 0.3, 2.9, pz], L('#8a8e8c'), 0.07, { seed: 'pps', max: 5 });
        T.Q([[xr + sd * 0.25, 2.15, pz - 0.45], [xr + sd * 0.25, 2.15, pz + 0.45], [xr + sd * 0.25, 3.05, pz + 0.45], [xr + sd * 0.25, 3.05, pz - 0.45]], L('#2f5f9c', 1.2), { seed: 'ppb', flat: true, wob: 0.2 });
        T.text3('P', [xr + sd * 0.24, 2.95, pz + sd * 0.25], [0, 0, -sd * 0.5], [0, -0.7, 0], L('#f2f2ea', 1.3), { seed: 'P', gap: 0 });
        T.halo([xr + sd * 0.1, 2.6, pz], 0.6, '#cfe0ff', T.mode ? 0.18 : 0.08, { seed: 401 });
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
        // on the road's right (x > 0): the platform along the far track, its end and steps down
        // beside the crossing, the canopy, the name board facing the track, the house behind
        const { c } = T, [pz0, pz1] = ST.plat, [px0, px1] = ST.px, ph = ST.ph, s = T.S([px0, 1, pz0]);
        const L = (col, n, p, k) => T.L(col, n, p, k);
        T.Q([[px0, ph, pz0], [px1, ph, pz0], [px1, ph, pz1], [px0, ph, pz1]], L('#a7a59b', [0, 1, 0], [px0 + 10, ph, -115]), { seed: 'plt', drift: 0.04, streak: 0.8, dir: 0 });
        T.Q([[px0, 0, pz0], [px1, 0, pz0], [px1, ph, pz0], [px0, ph, pz0]], L('#8e8c84', [0, 0, -1], [px0 + 10, 0.5, pz0]), { seed: 'ple', drift: 0.05, dir: 0, streak: 0.8 });
        if (s > 25) for (let x = px0 + 0.9; x < Math.min(px1, px0 + 40); x += 0.9) T.L3([x, 0.1, pz0 - 0.002], [x, ph - 0.05, pz0 - 0.002], L('#77756e', [0, 0, -1], [x, 0.5, pz0]), 0.015, { seed: 'plj' + x.toFixed(1), alpha: 0.6, max: 1.6 });
        T.L3([px0, ph + 0.005, pz0 + 0.12], [px1, ph + 0.005, pz0 + 0.12], L('#ece9dc', [0, 1, 0], [px0, ph, pz0], 1.2), 0.08, { n: 20, seed: 'pwl', max: 5 });
        T.Q([[px0 + 0.6, ph + 0.006, pz0 + 0.8], [px1, ph + 0.006, pz0 + 0.8], [px1, ph + 0.006, pz0 + 1.1], [px0 + 0.6, ph + 0.006, pz0 + 1.1]], L('#d9b33a', [0, 1, 0], [px0, ph, pz0], 1.1), { seed: 'tact', flat: true, wob: 0 });
        // the end: the front half stops in a wall; the back half comes down to the road as a ramp
        // beside the crossing, a rail along its open side, a little gate at its foot
        const zr = pz0 + 1.45, xr0 = ST.ramp, Lr = (col, n, k) => L(col, n, [px0 - 1, 0.6, -115], k);
        if (c.eye[0] < px0) T.Q([[px0, 0, pz0], [px0, 0, zr], [px0, ph, zr], [px0, ph, pz0]], Lr('#9a988f', [-1, 0, 0]), { seed: 'plend', drift: 0.04, flat: s < 20 });
        const NS = 4;
        if (c.eye[2] < zr) T.Q([[xr0, 0, zr], ...Array.from({ length: NS }, (_, k) => [[lerp(xr0, px0, k / NS), (ph * (k + 1)) / NS, zr], [lerp(xr0, px0, (k + 1) / NS), (ph * (k + 1)) / NS, zr]]).flat(), [px0, 0, zr]], Lr('#8e8c84', [0, 0, -1]), { seed: 'rside', drift: 0.04, flat: true, wob: 0.2 });
        for (let k = 0; k < NS; k++) {   // the steps: riser and tread, a light nosing on each
            const xa = lerp(xr0, px0, k / NS), xb = lerp(xr0, px0, (k + 1) / NS), y0 = (ph * k) / NS, y1 = (ph * (k + 1)) / NS;
            if (c.eye[0] < xa) T.Q([[xa, y0, zr], [xa, y0, pz1], [xa, y1, pz1], [xa, y1, zr]], Lr('#9c9a91', [-1, 0, 0]), { seed: 'sr' + k, flat: true, wob: 0.15 });
            if (c.eye[1] > y1) T.Q([[xa, y1, zr], [xa, y1, pz1], [xb, y1, pz1], [xb, y1, zr]], Lr('#b5b3a9', [0, 1, 0], 1.05), { seed: 'st' + k, flat: true, wob: 0.15 });
            T.L3([xa, y1 + 0.005, zr], [xa, y1 + 0.005, pz1], Lr('#e2b93a', [0, 1, 0], 1.1), 0.035, { seed: 'sn' + k, max: 3, alpha: 0.9 });
        }
        for (const z of [zr + 0.05]) {
            T.L3([xr0 + 0.15, 0.9, z], [px0 + 1.2, ph + 0.9, z], Lr('#d2d6ce', [0, 0, -1], 1.4), 0.045, { seed: 'rr', max: 3.4 });
            for (const x of [xr0 + 0.15, px0, px0 + 1.2]) { const y = clamp((x - xr0) / (px0 - xr0)) * ph; T.L3([x, y, z], [x, y + 0.9, z], Lr('#c9ccc4', [0, 0, -1], 1.3), 0.04, { seed: 'rp' + x, max: 3 }); }
        }
        // the gate at its foot, swung open against the rail; a small lamp on a post over it
        T.L3([xr0 + 0.05, 0, zr + 0.1], [xr0 + 0.05, 1.05, zr + 0.1], Lr('#c9ccc4', [-1, 0, 0]), 0.04, { seed: 'gp1', max: 3 });
        T.L3([xr0 + 0.05, 0, pz1 - 0.05], [xr0 + 0.05, 1.05, pz1 - 0.05], Lr('#c9ccc4', [-1, 0, 0]), 0.04, { seed: 'gp2', max: 3 });
        T.L3([xr0 + 0.05, 1.0, zr + 0.1], [xr0 + 0.65, 1.0, zr + 0.12], Lr('#c9ccc4', [0, 0, -1]), 0.03, { seed: 'gg1', max: 2.6 });
        T.L3([xr0 + 0.05, 0.15, zr + 0.1], [xr0 + 0.65, 0.15, zr + 0.12], Lr('#c9ccc4', [0, 0, -1]), 0.03, { seed: 'gg2', max: 2.6 });
        T.L3([xr0 + 0.25, 0, pz1 - 0.2], [xr0 + 0.25, 3.1, pz1 - 0.2], Lr('#6a7078', [-1, 0, 0]), 0.06, { seed: 'rlp', max: 5 });
        T.L3([xr0 + 0.25, 3.05, pz1 - 0.2], [xr0 + 0.75, 3.05, pz1 - 0.2], Lr('#6a7078', [-1, 0, 0]), 0.04, { seed: 'rla', max: 4 });
        T.dab3([xr0 + 0.75, 2.97, pz1 - 0.2], 0.3, 0.08, LAMPC, { seed: 'rlb' });
        T.halo([xr0 + 0.75, 2.95, pz1 - 0.2], 0.8, LAMPC, T.mode ? 0.32 : 0.12, { sy: 0.8, seed: 79 });
        T.Q([[xr0 + 0.02, 1.35, zr + 0.055], [xr0 + 0.42, 1.35, zr + 0.055], [xr0 + 0.42, 1.68, zr + 0.055], [xr0 + 0.02, 1.68, zr + 0.055]], Lr('#eeece0', [0, 0, -1], 1.25), { seed: 'rgb', flat: true, wob: 0.2 });
        T.text3('カモメ', [xr0 + 0.07, 1.62, zr + 0.05], [0.11, 0, 0], [0, -0.12, 0], '#2b2c33', { seed: 'rgn', gap: 0.08 });
        // the fence along its back, the canopy on its posts, the lamps under it
        for (let x = px0; x < px1; x += 2.5) if (c.dist([x, 1, pz1]) < 90) T.L3([x, ph, pz1], [x, ph + 1.6, pz1], L('#7d827b', [0, 0, -1], [x, 1, pz1]), 0.05, { seed: 'pf' + x, max: 3 });
        T.L3([px0, ph + 1.55, pz1], [px1, ph + 1.55, pz1], L('#9aa096', [0, 0, -1], [px0, 2, pz1]), 0.04, { n: 20, seed: 'pfr', max: 3 });
        const cx0 = 6.6, cx1 = 42, cy = ph + 2.7, cz0 = pz0 + 0.5, cz1 = pz1 + 0.2;
        for (let x = cx0 + 1.5; x < cx1; x += 6) T.L3([x, ph, (cz0 + cz1) / 2 + 0.6], [x, cy, (cz0 + cz1) / 2 + 0.6], L('#5f6670', [0, 0, -1], [x, 2, -115]), 0.09, { seed: 'cp' + x, max: 6 });
        T.Q([[cx0, cy, cz0], [cx1, cy, cz0], [cx1, cy + 0.3, cz0], [cx0, cy + 0.3, cz0]], L('#c9c6b8', [0, 0, -1], [cx0, cy, cz0]), { seed: 'cfas', flat: s < 10, dir: 0, drift: 0.04 });
        if (c.eye[1] < cy) T.Q([[cx0, cy, cz0], [cx1, cy, cz0], [cx1, cy, cz1], [cx0, cy, cz1]], L('#8b8f8c', [0, -1, 0], [cx0, cy, -115], 0.9), { seed: 'csof', flat: true });
        else T.Q([[cx0, cy + 0.3, cz0], [cx1, cy + 0.3, cz0], [cx1, cy + 0.55, cz1], [cx0, cy + 0.55, cz1]], L('#6d747c', [0, 1, 0.4], [cx0, cy, -115]), { seed: 'croof', drift: 0.04 });
        if (c.eye[0] < cx0) T.Q([[cx0, cy, cz0], [cx0, cy, cz1], [cx0, cy + 0.55, cz1], [cx0, cy + 0.3, cz0]], L('#b9b6a8', [-1, 0, 0], [cx0, cy, -115]), { seed: 'cend', flat: true });
        for (let x = cx0 + 1.5; x < cx1; x += 4.5) {
            T.L3([x - 0.5, cy - 0.04, (cz0 + cz1) / 2], [x + 0.5, cy - 0.04, (cz0 + cz1) / 2], LAMPC, 0.06, { seed: 'pl' + x, max: 5 });
            T.halo([x, cy - 0.1, (cz0 + cz1) / 2], 0.7, LAMPC, T.mode ? 0.25 : 0.1, { sy: 0.6, seed: x });
        }
        // the name board near the platform's end, on two posts, facing the track
        const nx = 7.6, ny0 = ph + 1.3, ny1 = ph + 2.05, nz = pz0 + 0.9;
        for (const dx of [-0.75, 0.75]) T.L3([nx + dx, ph, nz], [nx + dx, ny1, nz], L('#5f6670', [0, 0, -1], [nx, 2, nz]), 0.05, { seed: 'nbp' + dx, max: 4 });
        T.Q([[nx - 0.85, ny0, nz - 0.03], [nx + 0.85, ny0, nz - 0.03], [nx + 0.85, ny1, nz - 0.03], [nx - 0.85, ny1, nz - 0.03]], L('#f1f0e6', [0, 0, -1], [nx, 2, nz], 1.3), { seed: 'nb', flat: true, wob: 0.2 });
        T.F([[nx - 0.85, ny0 + 0.06, nz - 0.035], [nx + 0.85, ny0 + 0.06, nz - 0.035], [nx + 0.85, ny0 + 0.16, nz - 0.035], [nx - 0.85, ny0 + 0.16, nz - 0.035]], L('#3f7f9a', [0, 0, -1], [nx, 2, nz], 1.2), 1);
        T.text3(ST.name, [nx - 0.62, ny1 - 0.08, nz - 0.04], [0.32, 0, 0], [0, -0.36, 0], '#2b2c33', { seed: 'stname', gap: 0.12 });
        T.halo([nx, ny1 + 0.2, nz - 0.2], 0.7, LAMPC, T.mode ? 0.22 : 0.1, { seed: 77 });
        // a bench and a bin under the canopy
        block(T, 12.2, 14, ph, ph + 0.45, pz1 - 0.9, pz1 - 0.45, { top: L('#7aa0b8', [0, 1, 0], [13, ph, -114]), x: L('#5f7f95', [-1, 0, 0], [13, ph, -114]), z: L('#6a8ca2', [0, 0, -1], [13, ph, -114]) }, { seed: 'bench' });
        block(T, 15.7, 16.2, ph, ph + 0.7, pz1 - 0.8, pz1 - 0.35, { top: L('#5a8a6c', [0, 1, 0], [16, ph, -114]), x: L('#4a7a5c', [-1, 0, 0], [16, ph, -114]), z: L('#55856a', [0, 0, -1], [16, ph, -114]) }, { seed: 'bin' });
        // the station's house behind the platform: a hipped roof of grey tiles, its front on the road
        const b = { id: 9001, x0: ST.x0, x1: ST.x1, z0: ST.z0, z1: ST.z1, h: 3.4, floors: 1, roof: 'hip', ridge: 'x', rise: 2.0, wall: pc('#e6dcc8'), roofc: pc('#55606f'), lit: 0, kind: 'station' };
        house(T, b);
        if (T.sees([10, 1.5, ST.z0], [0, 0, -1])) {   // its platform side: the door out, the office's windows, a clock
            const q = (x, y) => [x, y, ST.z0 - 0.01], n = [0, 0, -1], Lh = (col, k) => T.L(col, n, [10, 1.5, ST.z0], k);
            T.Q([q(6.4, ph), q(8.0, ph), q(8.0, ph + 2.1), q(6.4, ph + 2.1)], Lh('#f2d9a8', 1.7), { seed: 'pd', flat: true, wob: 0.2 });
            for (const x of [6.4, 7.2, 8.0]) T.L3(q(x, ph), q(x, ph + 2.1), Lh('#7a7f86'), 0.05, { seed: 'pdm' + x, max: 4 });
            for (const [x0, x1] of [[9.0, 10.6], [11.2, 12.8], [13.6, 15.2]]) {
                T.Q([q(x0, ph + 0.9), q(x1, ph + 0.9), q(x1, ph + 2.0), q(x0, ph + 2.0)], Lh(x0 < 12 ? '#e9efd6' : '#3a4656', x0 < 12 ? 1.6 : 1), { seed: 'pw' + x0, flat: true, wob: 0.2 });
                T.L3(q((x0 + x1) / 2, ph + 0.9), q((x0 + x1) / 2, ph + 2.0), Lh('#9aa09a'), 0.04, { seed: 'pwm' + x0, max: 3 });
            }
            T.Q([q(6.2, ph + 2.25), q(8.2, ph + 2.25), q(8.2, ph + 2.6), q(6.2, ph + 2.6)], Lh('#f1f0e6', 1.3), { seed: 'pds', flat: true, wob: 0.2 });
            T.text3('カイサツ', q(6.35, ph + 2.53), [0.38, 0, 0], [0, -0.26, 0], '#2b2c33', { seed: 'kaisatsu', gap: 0.1 });
            T.halo([7.2, ph + 1.2, ST.z0 - 0.4], 1.0, '#ffe3b0', T.mode ? 0.18 : 0.08, { seed: 80 });
            const m = c.P({ x: 8.9, y: ph + 2.45, z: ST.z0 - 0.15 });
            if (m.depth > 1) { P.dab(T.g, m.x, m.y, 0.42 * m.s, 0.42 * m.s, 0, Lh('#f4f2e8', 1.4), { seed: 'clk' }); P.rule(T.g, [m.x, m.y], [m.x, m.y - 0.13 * m.s], '#2b2c33', Math.max(0.7, 0.02 * m.s), { seed: 'ch' }); P.rule(T.g, [m.x, m.y], [m.x + 0.09 * m.s, m.y + 0.04 * m.s], '#2b2c33', Math.max(0.7, 0.025 * m.s), { seed: 'cm' }); }
        }
        if (T.sees([ST.x0, 1.5, -108], [-1, 0, 0])) {
            const q = (zz, y) => [ST.x0 - 0.01, y, zz], n = [-1, 0, 0];
            T.Q([q(-110.5, 0), q(-105.5, 0), q(-105.5, 2.4), q(-110.5, 2.4)], T.L('#f2d9a8', n, [ST.x0, 1, -108], 1.5), { seed: 'sti', flat: true });
            for (const zz of [-110.5, -109.25, -108, -106.75, -105.5]) T.L3(q(zz, 0), q(zz, 2.4), T.L('#7a7f86', n, [ST.x0, 1, -108]), 0.06, { seed: 'stm' + zz, max: 4 });
            T.Q([q(-110.2, 2.6), q(-105.8, 2.6), q(-105.8, 3.2), q(-110.2, 3.2)], T.L('#f1f0e6', n, [ST.x0, 3, -108], 1.4), { seed: 'stb', flat: true });
            T.text3(ST.name + 'エキ', [ST.x0 - 0.02, 3.1, -105.95], [0, 0, -0.6], [0, -0.42, 0], '#2b2c33', { seed: 'stn2', gap: 0.15 });
            T.halo([ST.x0 - 0.5, 1.4, -108], 1.2, '#ffe3b0', T.mode ? 0.2 : 0.08, { seed: 78 });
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
    // which: 'all', 'shell' (all but the props on the pavement) or 'props'
    function storeFront(T, which = 'all') {
        const { c, g, mode } = T, { WIN, DOOR, ENDWALL, POSTERS } = KP(), zs = XBAR.front, n = [0, 0, 1];
        const ctr = [-4, 1.5, zs], s = T.S(ctr), L = (col, k, p = ctr) => T.L(col, n, p, k);
        if (!T.on(ctr, 900)) return;
        const { panes, door } = storeGlass(), X0 = STORE.x0, X1 = STORE.x1, Hs = STORE.h;
        const wq = (xa, xb, ya, yb, dz = 0) => [[xa, ya, zs + dz], [xb, ya, zs + dz], [xb, yb, zs + dz], [xa, yb, zs + dz]];
        const dx0 = fromKz(DOOR.z0), dx1 = fromKz(DOOR.z1);
        if (which !== 'props') storeShell(T, { c, g, mode, WIN, DOOR, ENDWALL, POSTERS, zs, n, ctr, s, L, panes, door, X0, X1, Hs, wq, dx0, dx1 });
        if (which !== 'shell') storeProps(T, { c, g, WIN, zs, n, L, wq, X0, dx1 });
    }
    function storeShell(T, { c, g, mode, WIN, DOOR, ENDWALL, POSTERS, zs, n, ctr, s, L, panes, door, X0, X1, Hs, wq, dx0, dx1 }) {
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
            T.text3(w0, [xb - (xb - xa) * 0.08, y1 - (y1 - y0) * 0.14, zz - 0.001], [-cw, 0, 0], [0, -cw * 1.15, 0], ink, { seed: 'pw' + i, gap: 0.1 });
            if (ex) T.text3(ex, [xb - (xb - xa) * 0.2, y1 - (y1 - y0) * 0.14 - cw * 1.4, zz - 0.001], [-cw * 0.6, 0, 0], [0, -cw * 0.7, 0], '#5a5a66', { seed: 'pe' + i, gap: 0.08 });
            if (s > 40) for (const [yy, xx] of [[y1, xa], [y1, xb], [y0, xa], [y0, xb]]) { const m = c.P({ x: xx, y: yy, z: zz - 0.002 }); if (m.depth > 0.3) Konbini.tapeStrip(g, m.x, m.y, 0.062 * m.s, 0.02 * m.s, (xx === xa) === (yy === y1) ? 0.7 : -0.7, 'pt' + i + yy + xx); }
        });
        // the walls of the front round the glass: the corner pier, the pier at the far end
        const wallC = '#d7d6c6';
        T.Q(wq(X0, fromKz(ENDWALL + 0.7), 0, 2.3), L(wallC, 1.15), { seed: 'sp0', drift: 0.03, dir: Math.PI / 2 });
        T.Q(wq(fromKz(WIN.mull[WIN.mull.length - 1]), X1, 0, 2.3), L(wallC, 1.15), { seed: 'sp1', drift: 0.03, dir: Math.PI / 2 });
        T.Q(wq(X0, X1, 2.25, 2.78), L('#c2c6b0', 1.1), { seed: 'shead', drift: 0.03, dir: 0 });
        T.Q(wq(X0, X1, 3.62, Hs), L('#cfd0c0', 0.95), { seed: 'supper', drift: 0.03, dir: 0, streak: 0.8 });
        T.L3([X0, Hs, zs + 0.05], [X1, Hs, zs + 0.05], L('#e4e5d8', 1.05), 0.1, { seed: 'scope', n: 6, max: 5 });
        if (c.eye[0] < X0) T.Q([[X0, 0, zs], [X0, 0, STORE.z0], [X0, Hs, STORE.z0], [X0, Hs, zs]], T.L(wallC, [-1, 0, 0], [X0, 1.5, zs - 3]), { seed: 'sside', drift: 0.03, dir: Math.PI / 2 });
        // the fascia: a lightbox, jade over a mustard line, the name in jade on white, then 24 ジカン
        // at the corner; read from the street, so laid from high x towards low x
        const fz = zs + 0.32, fy0 = 2.78, fy1 = 3.62, fx0 = X0 - 0.1, fx1 = X1 + 0.1;
        T.Q([[fx0, fy0, fz], [fx1, fy0, fz], [fx1, fy1, fz], [fx0, fy1, fz]], L('#f4f6ea', mode ? 1.9 : 1.35), { seed: 'fas', drift: 0.02, wob: 0.2, streak: 0.4 });
        if (c.eye[1] < fy0) T.Q([[fx0, fy0, zs], [fx1, fy0, zs], [fx1, fy0, fz], [fx0, fy0, fz]], L('#8f938a', 0.8), { seed: 'fsof', flat: true, wob: 0.2 });
        T.Q([[fx0, fy0 + 0.05, fz + 0.002], [fx1, fy0 + 0.05, fz + 0.002], [fx1, fy0 + 0.27, fz + 0.002], [fx0, fy0 + 0.27, fz + 0.002]], L('#6aa08c', mode ? 1.6 : 1.2), { seed: 'fjade', flat: true, wob: 0.2 });
        T.F([[fx0, fy0 + 0.29, fz + 0.002], [fx1, fy0 + 0.29, fz + 0.002], [fx1, fy0 + 0.33, fz + 0.002], [fx0, fy0 + 0.33, fz + 0.002]], L('#d2a640', mode ? 1.5 : 1.15), 1);
        T.Q([[fx0 + 1.0, fy0 + 0.38, fz + 0.003], [fx0 + 1.7, fy0 + 0.38, fz + 0.003], [fx0 + 1.7, fy1 - 0.06, fz + 0.003], [fx0 + 1.0, fy1 - 0.06, fz + 0.003]], L('#d2a640', mode ? 1.5 : 1.15), { seed: 'f24', flat: true, wob: 0.15 });
        T.text3('24', [fx0 + 1.63, fy1 - 0.1, fz + 0.004], [-0.27, 0, 0], [0, -0.34, 0], '#f8f4e6', { seed: 'f24t', gap: 0.05, wk: 0.16 });
        T.text3('ミドリ', [fx0 + 5.3, fy1 - 0.08, fz + 0.004], [-0.62, 0, 0], [0, -0.42, 0], L('#3f8a70', 1.2), { seed: 'fname', gap: 0.3, wk: 0.15 });
        T.text3('ジカン', [fx0 + 0.88, fy1 - 0.12, fz + 0.004], [-0.17, 0, 0], [0, -0.2, 0], L('#3f8a70', 1.1), { seed: 'fjikan', gap: 0.05 });
        T.text3('ストア', [fx0 + 2.85, fy1 - 0.16, fz + 0.004], [-0.26, 0, 0], [0, -0.26, 0], L('#3f8a70', 1.1), { seed: 'fstore', gap: 0.12 });
        for (const yy of [fy0, fy1]) T.L3([fx0, yy, fz + 0.005], [fx1, yy, fz + 0.005], L('#9da49a'), 0.04, { seed: 'fe' + yy, n: 6, max: 4 });
        if (c.eye[0] < fx0) T.Q([[fx0, fy0, zs], [fx0, fy0, fz], [fx0, fy1, fz], [fx0, fy1, zs]], L('#b9bfb2', 1.1), { seed: 'fendL', flat: true });
        T.halo([lerp(fx0, fx1, 0.3), (fy0 + fy1) / 2, fz + 0.2], 2.6, STOREC, mode ? 0.22 : 0.1, { sx: 1.8, sy: 0.5, seed: 31 });
        T.halo([lerp(fx0, fx1, 0.75), (fy0 + fy1) / 2, fz + 0.2], 2.6, STOREC, mode ? 0.22 : 0.1, { sx: 1.8, sy: 0.5, seed: 32 });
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
        const fr = DOOR.frame;
        T.Q(wq(dx0 - fr, dx0, 0, DOOR.y1 + 0.05, 0.012), alu, { seed: 'dfl', flat: true, wob: 0.2 });
        T.Q(wq(dx1, dx1 + fr, 0, DOOR.y1 + 0.05, 0.012), alu, { seed: 'dfr', flat: true, wob: 0.2 });
        T.Q(wq(dx0 - fr, dx1 + fr, DOOR.y1, DOOR.y1 + 0.06, 0.012), alu, { seed: 'dft', flat: true, wob: 0.2 });
        T.Q(wq((dx0 + dx1) / 2 - 0.22, (dx0 + dx1) / 2 + 0.22, DOOR.y1 + 0.06, DOOR.y1 + 0.15, 0.04), L('#2d3134'), { seed: 'sensor', flat: true, wob: 0.15 });
        T.dab3([(dx0 + dx1) / 2 + 0.15, DOOR.y1 + 0.1, zs + 0.045], 0.02, 0.02, '#ff5a46', { seed: 'sensdot' });
        // the mat before the door, its name worn
        T.Q([[dx0 + 0.05, 0.035, zs + 0.05], [dx1 - 0.05, 0.035, zs + 0.05], [dx1 - 0.05, 0.035, zs + 0.95], [dx0 + 0.05, 0.035, zs + 0.95]], T.L('#4d5c55', [0, 1, 0], [dx0, 0, zs + 0.5]), { seed: 'mat', drift: 0.06, flat: false, streak: 0.6 });
        T.text3('ミドリ', [dx1 - 0.32, 0.036, zs + 0.3], [-0.3, 0, 0], [0, 0, 0.32], T.L('#8fb8a2', [0, 1, 0], [dx0, 0, zs + 0.5]), { seed: 'matn', gap: 0.12, alpha: 0.7 });
        // the light of each pane laid on the pavement, and the door's, a little brighter
        if (mode) {
            for (const p of [...panes, door]) {
                const xa = p[0][0] + 0.15, xb = p[1][0] - 0.15, a = c.pt([(xa + xb) / 2, 0.03, zs]), bq = c.pt([(xa + xb) / 2, 0.03, XBAR.kerbS + 0.3]);
                P.soft(g, 6, (gg) => P.veil(gg, boxed(c.poly([[xa, 0.035, zs], [xb, 0.035, zs], [xb + 0.4, 0.035, XBAR.kerbS + 0.3], [xa - 0.4, 0.035, XBAR.kerbS + 0.3]])), a, bq, STOREC, 0.3, 0.05), { op: 'screen' });
            }
        }
        {   // the green phone in its little hood on the pier by the door
            const x = X0 + 0.15, zc = zs + 0.22;
            T.Q(wq(x, x + 0.5, 0.95, 1.7, 0.3), L('#cfd2c4', 1.1), { seed: 'phh', flat: true });
            T.Q(wq(x + 0.08, x + 0.42, 1.0, 1.42, 0.32), L('#4f9a6a', 1.15), { seed: 'ph', flat: true });
            T.F(wq(x + 0.13, x + 0.2, 1.05, 1.38, 0.33), L('#2f5f45'), 1);
            T.F(wq(x + 0.25, x + 0.38, 1.25, 1.36, 0.33), L('#e9f3d8', 1.3), 1);
            T.text3('デンワ', [x + 0.44, 1.66, zs + 0.31], [-0.12, 0, 0], [0, -0.13, 0], L('#3f7a52'), { seed: 'phw', gap: 0.06 });
        }
        T.halo([dx0 - 0.4, 1.2, zs + 0.4], 1.8, STOREC, mode ? 0.18 : 0.08, { sx: 1.5, seed: 33 });
    }
    // outside, standing on the pavement before the glass: the bins, the ashtray, the capsule
    // machines, bicycles, a board
    function storeProps(T, { c, g, WIN, zs, n, L, wq, X0, dx1 }) {
        const bins = [['モエル', '#3f7f5c'], ['カン', '#c9443a'], ['ビン', '#3f6f9a']];
        bins.forEach(([w, col], i) => {
            const x = fromKz(WIN.mull[3]) + 0.2 + i * 0.52;
            block(T, x, x + 0.48, 0, 0.95, zs + 0.08, zs + 0.5, { top: T.L('#d9d9cc', [0, 1, 0], [x, 1, zs]), x: T.L('#bfbfb2', [1, 0, 0], [x, 0.5, zs]), z: T.L('#e2e2d6', n, [x, 0.5, zs], 1.1) }, { seed: 'bin' + i });
            T.F(wq(x + 0.04, x + 0.44, 0.62, 0.78, 0.505), L(col, 1.1), 1);
            T.text3(w, [x + 0.24 + (0.1 * ([...w].length * 1.06 - 0.06)) / 2, 0.76, zs + 0.51], [-0.1, 0, 0], [0, -0.12, 0], '#f6f2e4', { seed: 'binw' + i, gap: 0.06 });
            T.F(wq(x + 0.1, x + 0.38, 0.84, 0.9, 0.505), L('#2c2f33'), 1);
        });
        {   // the ashtray: a drum on a stem
            const x = fromKz(WIN.mull[3]) + 1.9, zc = zs + 0.6;
            T.Q([[x - 0.17, 0, zc], [x + 0.17, 0, zc], [x + 0.17, 0.82, zc], [x - 0.17, 0.82, zc]], T.L('#b9bec0', n, [x, 0.5, zc], 1.1), { seed: 'ash', flat: true });
            T.F([[x - 0.17, 0.7, zc + 0.01], [x + 0.17, 0.7, zc + 0.01], [x + 0.17, 0.82, zc + 0.01], [x - 0.17, 0.82, zc + 0.01]], L('#c9443a', 1.1), 1);
        }
        // the capsule machines and two bicycles along the front
        for (const [x, col] of [[fromKz(WIN.mull[1]) + 0.3, '#d9564a'], [fromKz(WIN.mull[1]) + 0.82, '#4a8fc9']]) {
            block(T, x, x + 0.46, 0, 0.75, zs + 0.06, zs + 0.5, { top: col, x: mul(C(col), 0.8), z: col }, { seed: 'gac' + x, k: 1.2 });
            const m = c.P({ x: x + 0.23, y: 0.98, z: zs + 0.28 });
            if (m.depth > 0.3) { P.dab(g, m.x, m.y, 0.45 * m.s, 0.45 * m.s, 0, T.L('#9aa6a4', n, [x, 1, zs]), { seed: 'rim' + x, alpha: 0.45 }); P.dab(g, m.x, m.y, 0.41 * m.s, 0.41 * m.s, 0, T.L('#e6eeec', n, [x, 1, zs], 1.25), { seed: 'dome' + x, alpha: 0.7 }); P.dab(g, m.x - 0.13 * m.s, m.y - 0.14 * m.s, 0.1 * m.s, 0.055 * m.s, -0.6, '#ffffff', { seed: 'dhl' + x, alpha: 0.75 }); for (let k = 0; k < 6; k++) P.dab(g, m.x + (P.h1(k, x) - 0.5) * 0.25 * m.s, m.y + (0.02 + P.h1(k, x + 1) * 0.12) * m.s, 0.09 * m.s, 0.09 * m.s, 0, ['#f1d34a', '#e96a5a', '#7ac0e9', '#f6f2e8'][k % 4], { seed: 'cap' + k + x }); }
            T.F(wq(x + 0.08, x + 0.38, 0.35, 0.55, 0.505), L('#f6f2e4', 1.2), 1);
            T.text3('100円', [x + 0.34, 0.52, zs + 0.507], [-0.055, 0, 0], [0, -0.07, 0], '#c9443a', { seed: 'gp' + x, gap: 0.08 });
            // the coin handle, a silver dial with its grip, and the chute under it
            const md = c.P({ x: x + 0.23, y: 0.24, z: zs + 0.51 });
            if (md.depth > 0.3 && md.s > 30) {
                P.dab(g, md.x, md.y, 0.15 * md.s, 0.15 * md.s, 0, L('#c9cdd0', 1.2), { seed: 'gd' + x });
                P.rule(g, [md.x - 0.06 * md.s, md.y], [md.x + 0.06 * md.s, md.y], L('#6d7275'), 0.025 * md.s, { seed: 'gg' + x });
            }
            T.F(wq(x + 0.15, x + 0.31, 0.05, 0.13, 0.505), L('#2a2c30'), 1);
        }
        bicycle(T, [fromKz(WIN.mull[0]) + 0.6, zs + 0.9], -0.08, '#7a9fb8', 'bk1');
        bicycle(T, [fromKz(WIN.mull[0]) + 1.25, zs + 0.95], 0.06, '#c9b28a', 'bk2');
        {   // a board on the pavement: oden, seventy yen
            const x = dx1 + 1.4, zc = zs + 1.5;
            T.Q([[x - 0.3, 0, zc], [x + 0.3, 0, zc], [x + 0.26, 0.9, zc - 0.15], [x - 0.26, 0.9, zc - 0.15]], T.L('#f2efe2', [0, 0.2, 1], [x, 0.5, zc], 1.1), { seed: 'board', flat: true, wob: 0.3 });
            T.text3('オデン', [x + 0.22, 0.82, zc - 0.13], [-0.15, 0, 0], [0, -0.16, 0.025], '#b8402c', { seed: 'oden', gap: 0.06 });
            T.text3('70円', [x + 0.17, 0.5, zc - 0.07], [-0.11, 0, 0], [0, -0.13, 0.02], '#2b2c33', { seed: 'oden70', gap: 0.06 });
        }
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
            const r = P.rng(cl.seed), pts = [], N = 40, ph = [r() * 6.3, r() * 6.3, r() * 6.3];
            for (let k = 0; k <= N; k++) {
                const u = k / N, env = Math.pow(Math.sin(Math.PI * u), 0.6), lump = 0.55 + 0.25 * Math.sin(u * 9 + ph[0]) + 0.15 * Math.sin(u * 23 + ph[1]) + 0.08 * Math.sin(u * 47 + ph[2]);
                pts.push([cx - sw / 2 + sw * u, cy - sh * env * Math.max(0.15, lump) * 1.25]);
            }
            for (let k = N; k >= 0; k--) { const u = k / N; pts.push([cx - sw / 2 + sw * u + sh * 0.6 * Math.sin(u * 5 + ph[2]), cy + sh * 0.18 * Math.pow(Math.sin(Math.PI * u), 0.5) * (0.6 + 0.4 * Math.sin(u * 13 + ph[0]))]); }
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
        if (part === 'props') { storeFront(T, 'props'); tooth(g, 'crossing/props' + mode, 9); return; }
        if (part !== 'back') {
            for (const a of ALARMS) if ((part === 'far' && a.id === 'A') || (part === 'near' && (a.id === 'C' || a.id === 'D'))) alarm(T, a);
            return;
        }
        c.glows[mode] = [];
        const wide = view === 'roofs';
        ground(T, { lanes: wide });
        if (wide) farTown(T);
        railway(T, { reach: wide ? 120 : 75, x0: wide ? -160 : -260, x1: wide ? 900 : 260 });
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
        put([ST.x0 + 2, 0, -112], () => station(T));
        for (const p of POLES) put([p.x, 0, p.z], () => pole(T, p), -0.5);
        VENDS.forEach((v, k) => put([v.x, 0, v.z], () => vend(T, v, k), -0.3));
        for (const a of ALARMS) if (view === 'crossing' ? a.id === 'B' : view === 'night' ? a.id !== 'A' : true) put([a.x, 0, a.z], () => alarm(T, a), -0.2);
        put([-4, 0, -207], () => storeFront(T, view === 'front' ? 'shell' : 'all'), 3);
        put([0, 6, RAIL.z], () => catenary(T, wide ? { masts: [-112, -62, -12.5, 37.5, 87.5, 137.5, 187.5, 237.5, 287.5, 337.5, 387.5] } : {}), 30);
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
        for (const p of POLES) if (p.lamp) pool(p.x - p.sd * 1.3, p.z, 5.5, LAMPC, 0.26);
        for (const v of VENDS) pool(v.x + v.face[0] * 1.2, v.z + v.face[2] * 1.2, 1.6, '#e3f0ec', 0.22);
        pool(-3.6, -203, 7, STOREC, 0.2);
        pool(-3.6, -199, 10, STOREC, 0.08);
        pool(5.5, -114.2, 3, LAMPC, 0.16);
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
                if (h.star && h.rx > 3) CelFilm.sparkle(g, h.x, h.y, Math.min(160, h.rx * 4), 0, { color: '#fffbe8', alpha: 0.35 * k, twinkle: 0, seed: h.seed });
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
        const m2 = c.P({ x: a.x - 0.14, y: 2.13, z: a.z + fz * 0.115 });
        if (m2.depth > 0.5) P.dab(g, m2.x, m2.y, 0.16 * m2.s, 0.1 * m2.s, 0, '#ff7a3a', { seed: a.id + 'ar', alpha: ph ? 0.95 : 0.8 });
    }
    function arms(g, c, t, ids) {
        const T = tk(g, c, 1), deg = armDeg(twos(t));
        for (const a of ALARMS) if (ids.includes(a.id)) arm(T, a, deg);
    }

    // ------------------------------------------------------------------ the train
    // A suburban commuter train of our own: four 20 m cars, ivory over a deep teal with a red
    // line between, three doors a side, long seats inside. It only passes in the crossing view,
    // whose camera looks square at it (yaw 0), so each side of a car is a flat plane facing
    // the lens: painted once as a sprite in metres at that plane's scale and only slid along.
    // The near side has its windows cut out; through them the far wall from inside (seats,
    // people, straps, its own windows cut out onto the night and Riku behind); the end faces
    // and the cab are drawn live in perspective. It moves on twos, 5.25 m a drawing.
    const TR = { car: 20, gap: 1, cars: 4, half: 1.4, y0: 1.0, side: 3.72, eave: 3.94, speed: 63, top: 4.55 };
    const ZN = RAIL.track[1] - TR.half, ZFO = RAIL.track[1] + TR.half, ZFI = ZFO - 0.07;   // near side, far side outside / inside
    // Three doors and three wide windows a side. The train is phase-locked so that a gap between
    // cars crosses the line from the eye to Riku every fourth drawing; on the three drawings
    // between, that line falls 4.75, 10.0 and 15.25 m along a car (GLIMPSE), so a window stands
    // on each of them, both sides, with no one sitting in it: he is glimpsed through the car.
    const DOORS = [[2.3, 3.6], [6.6, 7.9], [11.85, 13.15]];
    const WINS = [[4.0, 5.6], [9.2, 10.8], [14.45, 16.05]], ENDW = [0.5, 1.9];
    const GLIMPSE = [4.75, 10.0, 15.25];
    const SILL = 1.95, WTOP = 2.85, SASH = 2.64, DWIN = [1.98, 2.86];
    const IVORY = pc('#ece4d0'), TEAL = pc('#2c6a70'), TRED = pc('#c8543e'), TROOF = pc('#7a7d80');
    const TLIGHT = pc('#eef4e0');
    // the windows of a car of a kind: [u0, u1, y0, y1, cut (a hole) ]
    function carWindows(kind) {
        const out = [];
        for (const [a, b] of WINS) out.push([a, b, SILL, WTOP, 1]);
        if (kind !== 'cab') out.push([ENDW[0], ENDW[1], SILL, WTOP, 1]);
        if (kind !== 'tail') out.push([17.5, 19.3, SILL, WTOP, 1]);
        for (const [a, b] of DOORS) { const m = (a + b) / 2; out.push([a + 0.11, m - 0.09, DWIN[0], DWIN[1], 1], [m + 0.09, b - 0.11, DWIN[0], DWIN[1], 1]); }
        if (kind === 'cab') out.push([0.45, 1.35, 2.0, 2.86, 0], [1.62, 2.2, 2.05, 2.86, 0]);
        if (kind === 'tail') out.push([18.65, 19.55, 2.0, 2.86, 0], [17.8, 18.38, 2.05, 2.86, 0]);
        return out;
    }
    const rrect = (g, x0, y0, x1, y1, r) => {
        g.beginPath();
        g.moveTo(x0 + r, y0);
        g.arcTo(x1, y0, x1, y1, r);
        g.arcTo(x1, y1, x0, y1, r);
        g.arcTo(x0, y1, x0, y0, r);
        g.arcTo(x0, y0, x1, y0, r);
        g.closePath();
    };
    // the near side of a car, painted in its own frame: X = u·px, Y = (TR.top − y)·px
    function paintSide(g, kind, px, c) {
        const X = (u) => u * px, Y = (y) => (TR.top - y) * px, n = [0, 0, -1], p = [c.eye[0], 2, ZN];
        const L = (col, k = 1) => lit(c, 1, col, n, p, k * 1.35, 0.45);
        const seed = 'tr/' + kind, r = P.rng(seed);
        const quad = (u0, u1, y0, y1) => [[X(u0), Y(y1)], [X(u1), Y(y1)], [X(u1), Y(y0)], [X(u0), Y(y0)]];
        // the roof's things that peek over the eaves: the air conditioners, the ventilators
        for (const u of kind === 'mid' ? [3.5, 10, 16.5] : [5, 15]) P.area(g, [[X(u - 1.3), Y(TR.eave)], [X(u - 1.15), Y(4.32)], [X(u + 1.15), Y(4.32)], [X(u + 1.3), Y(TR.eave)]], L('#9a9c98', 0.8), { seed: seed + 'ac' + u, flat: true, wob: 0.3 });
        for (let u = 1.2; u < 19.5; u += 2.4) if (!(kind === 'mid' ? [3.5, 10, 16.5] : [5, 15]).some((v) => Math.abs(v - u) < 1.6)) P.area(g, [[X(u - 0.3), Y(TR.eave - 0.02)], [X(u - 0.24), Y(TR.eave + 0.1)], [X(u + 0.24), Y(TR.eave + 0.1)], [X(u + 0.3), Y(TR.eave - 0.02)]], L('#7f8380', 0.8), { seed: seed + 'vt' + u, flat: true, wob: 0.2 });
        // the body: ivory over teal, the red line, the eaves
        P.area(g, quad(0, TR.car, TR.y0, TR.side), L(IVORY), { seed: seed + 'b', flat: false, wob: 0, drift: 0.025, dir: 0, streak: 0.6, len: 260 });
        P.area(g, quad(0, TR.car, TR.y0, 1.8), L(TEAL), { seed: seed + 't', flat: false, wob: 0, drift: 0.03, dir: 0, streak: 0.6, len: 260 });
        P.area(g, quad(0, TR.car, 1.8, 1.86), L(TRED, 1.1), { seed: seed + 'r', flat: true, wob: 0 });
        P.area(g, quad(0, TR.car, TR.side, TR.eave), L(TROOF, 0.75), { seed: seed + 'e', flat: true, wob: 0 });
        P.rule(g, [X(0), Y(TR.side)], [X(TR.car), Y(TR.side)], L('#c9ccc6', 1.1), 0.035 * px, { seed: seed + 'gt', dry: 0.15 });
        P.rule(g, [X(0), Y(TR.side + 0.03)], [X(TR.car), Y(TR.side + 0.03)], L('#3a3d42'), 0.02 * px, { seed: seed + 'gt2', alpha: 0.8 });
        // the curve of the skirt catches the lamps; the body's ends are rounded posts
        P.rule(g, [X(0), Y(1.12)], [X(TR.car), Y(1.12)], L('#7fb0b2', 1.15), 0.05 * px, { seed: seed + 'hl', alpha: 0.55, dry: 0.4 });
        P.veil(g, quad(0, TR.car, TR.y0, 1.25), [0, Y(1.25)], [0, Y(TR.y0)], '#0c1218', 0, 0.45);
        P.veil(g, quad(0, TR.car, 3.3, TR.side), [0, Y(3.3)], [0, Y(TR.side)], '#f4f0e4', 0, 0.12);
        for (const u of [0.12, TR.car - 0.12]) P.rule(g, [X(u), Y(TR.y0)], [X(u), Y(TR.side)], L('#2a2d33'), 0.025 * px, { seed: seed + 'cp' + u, alpha: 0.7 });
        // the doors: their leaves, the seam, the step; the windows in them cut below
        for (const [a, b] of DOORS) {
            const m = (a + b) / 2;
            P.area(g, quad(a, b, TR.y0 + 0.04, 3.08), L(IVORY, 0.94), { seed: seed + 'dr' + a, flat: true, wob: 0 });
            P.area(g, quad(a, b, TR.y0 + 0.04, 1.8), L(TEAL, 0.94), { seed: seed + 'drt' + a, flat: true, wob: 0 });
            P.area(g, quad(a, b, 1.8, 1.86), L(TRED, 1.05), { seed: seed + 'drr' + a, flat: true, wob: 0 });
            for (const u of [a, b]) P.rule(g, [X(u), Y(TR.y0 + 0.04)], [X(u), Y(3.08)], '#15181c', 0.03 * px, { seed: seed + 'ds' + u, alpha: 0.9 });
            P.rule(g, [X(a), Y(3.08)], [X(b), Y(3.08)], '#15181c', 0.03 * px, { seed: seed + 'dt' + a, alpha: 0.9 });
            P.rule(g, [X(m), Y(TR.y0 + 0.04)], [X(m), Y(3.08)], '#101316', 0.035 * px, { seed: seed + 'dm' + a });
            P.area(g, quad(a + 0.05, b - 0.05, 3.1, 3.2), L('#9aa09c', 0.9), { seed: seed + 'drp' + a, flat: true, wob: 0 });
            P.area(g, quad(a - 0.05, b + 0.05, 0.9, TR.y0 + 0.04), L('#4a4e54', 0.8), { seed: seed + 'stp' + a, flat: true, wob: 0 });
        }
        // the emblem, a gull over a wave in a ring; the car's number
        {
            const u = kind === 'tail' ? 6.8 : 13.2, cx = X(u), cy = Y(1.42), R = 0.2 * px;
            g.save();
            g.strokeStyle = css(L('#e6e2d2', 1.3), 0.9);
            g.lineWidth = 0.025 * px;
            g.beginPath(); g.arc(cx, cy, R, 0, 6.283); g.stroke();
            g.beginPath(); g.moveTo(cx - R * 0.6, cy - R * 0.05); g.quadraticCurveTo(cx - R * 0.3, cy - R * 0.45, cx, cy - R * 0.05); g.quadraticCurveTo(cx + R * 0.3, cy - R * 0.45, cx + R * 0.6, cy - R * 0.05); g.stroke();
            g.beginPath(); g.moveTo(cx - R * 0.7, cy + R * 0.4); g.bezierCurveTo(cx - R * 0.35, cy + R * 0.15, cx - R * 0.1, cy + R * 0.65, cx + R * 0.2, cy + R * 0.35); g.quadraticCurveTo(cx + R * 0.45, cy + R * 0.15, cx + R * 0.7, cy + R * 0.4); g.stroke();
            g.restore();
            const num = (kind === 'mid' ? 'モハ' : 'クハ') + (kind === 'mid' ? '7' + (110 + r() * 80 | 0) : '7' + (10 + r() * 60 | 0)), nn = [...num].length, cw = 0.11 * px;
            P.letter(g, num, (i) => ({ o: [X(kind === 'tail' ? 17.0 : 2.45) + i * cw * 1.15, Y(1.62)], u: [cw, 0], v: [0, cw * 1.2] }), { col: L('#ecebe0', 1.3), w: 0.012 * px, seed: seed + 'num', alpha: 0.9 });
            void nn;
        }
        // grime run down from the windows' corners
        for (const [a, b, y0, , cut] of carWindows(kind)) {
            if (!cut || y0 > 1.99) { for (const u of [a + 0.05, b - 0.05]) if (r() < 0.7) P.rule(g, [X(u), Y(y0 - 0.02)], [X(u + (r() - 0.5) * 0.05), Y(y0 - 0.2 - r() * 0.25)], '#2a2620', 0.02 * px, { seed: seed + 'gr' + u, alpha: 0.18 + r() * 0.12, taper: 1 }); }
        }
        // the underframe: shade, the bogies with their wheels, the boxes of the equipment
        P.veil(g, quad(0.2, TR.car - 0.2, 0.25, TR.y0), [0, Y(TR.y0)], [0, Y(0.25)], '#0b0e14', 0.85, 0.5);
        for (const [a, b, y0] of [[5.0, 8.4, 0.42], [9.0, 11.6, 0.5], [12.1, 14.8, 0.46]]) {
            P.area(g, quad(a, b, y0, TR.y0 - 0.02), L('#3a4046', 0.85), { seed: seed + 'eq' + a, flat: true, wob: 0.3 });
            P.rule(g, [X(a + 0.1), Y(y0 + 0.08)], [X(b - 0.1), Y(y0 + 0.08)], L('#6a7076'), 0.02 * px, { seed: seed + 'eql' + a, alpha: 0.6 });
            for (let u = a + 0.5; u < b - 0.2; u += 0.9) P.area(g, quad(u, u + 0.32, y0 + 0.18, y0 + 0.36), L('#5c6268', 0.9), { seed: seed + 'eqd' + u, flat: true, wob: 0.2 });
        }
        for (const bu of [2.5, 17.5]) {
            P.area(g, quad(bu - 1.35, bu + 1.35, 0.48, 0.9), L('#2c3036', 0.9), { seed: seed + 'bg' + bu, flat: true, wob: 0.3 });
            P.area(g, quad(bu - 0.35, bu + 0.35, 0.42, 0.8), L('#3d4248'), { seed: seed + 'bgc' + bu, flat: true, wob: 0.2 });
            for (const du of [-1.05, 1.05]) {
                const wx = X(bu + du), wy = Y(0.6), R = 0.43 * px;
                g.fillStyle = css(L('#23262b', 0.9));
                g.beginPath(); g.arc(wx, wy, R, 0, 6.283); g.fill();
                g.fillStyle = css(L('#3c4148'));
                g.beginPath(); g.arc(wx, wy, R * 0.72, 0, 6.283); g.fill();
                g.strokeStyle = css(L('#aeb4b6', 1.3), 0.85);
                g.lineWidth = 0.025 * px;
                g.beginPath(); g.arc(wx, wy, R * 0.97, Math.PI * 0.15, Math.PI * 0.85); g.stroke();
                P.dab(g, wx, wy, 0.18 * px, 0.18 * px, 0, L('#c9a640', 0.9), { seed: seed + 'ax' + bu + du });
                P.area(g, quad(bu + du - 0.12, bu + du + 0.12, 0.72, 0.95), L('#4c5258'), { seed: seed + 'sp' + bu + du, flat: true, wob: 0.2 });
            }
        }
        // the windows: cut out (or dark glass in the cab), the frames, a faint pane of glass
        for (const [a, b, y0, y1, cut] of carWindows(kind)) {
            const rr = 0.07 * px;
            if (cut) { g.save(); g.globalCompositeOperation = 'destination-out'; rrect(g, X(a), Y(y1), X(b), Y(y0), rr); g.fill(); g.restore(); }
            else { rrect(g, X(a), Y(y1), X(b), Y(y0), rr); g.fillStyle = css(L('#1a2430')); g.fill(); }
            g.save();
            rrect(g, X(a), Y(y1), X(b), Y(y0), rr);
            g.strokeStyle = css(L('#aab0aa', cut ? 1.4 : 1.1));
            g.lineWidth = 0.06 * px;
            g.stroke();
            g.strokeStyle = css(TLIGHT, cut ? 0.55 : 0);
            g.lineWidth = 0.015 * px;
            rrect(g, X(a) + 0.03 * px, Y(y1) + 0.03 * px, X(b) - 0.03 * px, Y(y0) - 0.03 * px, rr * 0.7);
            g.stroke();
            g.restore();
            if (cut && y0 < 1.97) {   // the sash's bar across the upper pane
                P.area(g, quad(a, b, SASH - 0.03, SASH + 0.03), L('#aab0aa', 1.4), { seed: seed + 'sb' + a, flat: true, wob: 0 });
                P.rule(g, [X(a), Y(SASH - 0.03)], [X(b), Y(SASH - 0.03)], TLIGHT, 0.01 * px, { seed: seed + 'sbl' + a, alpha: 0.5 });
            }
            if (cut) {   // the glass: a breath of the night over it and two streaks of reflection
                g.save();
                rrect(g, X(a), Y(y1), X(b), Y(y0), rr);
                g.clip();
                g.fillStyle = css('#18243a', 0.1);
                g.fillRect(X(a), Y(y1), X(b - a), (y1 - y0) * px);
                for (let k = 0; k < 2; k++) { const u = a + (b - a) * (0.2 + 0.45 * k + r() * 0.15); g.fillStyle = css('#f2f4ec', 0.07); g.beginPath(); g.moveTo(X(u), Y(y0)); g.lineTo(X(u + 0.12), Y(y0)); g.lineTo(X(u + 0.42), Y(y1)); g.lineTo(X(u + 0.3), Y(y1)); g.fill(); }
                g.restore();
            }
        }
    }
    // the far wall from inside: lit white, the long seats and who sits on them, the doors, the
    // straps and the posters hung in the aisle; its windows cut out
    const COATS = ['#2f3a5a', '#5a5d63', '#b9a98a', '#6a4a3a', '#26262a', '#3f4f3f', '#7a6a5a', '#8a3a3a', '#c9c4b4'];
    const HAIR = ['#1c1a1e', '#2a2226', '#4a3426', '#8a8a88', '#1c1a1e'];
    function paintInside(g, kind, px) {
        const X = (u) => u * px, Y = (y) => (TR.top - y) * px, seed = 'tri/' + kind, r = P.rng(seed);
        const quad = (u0, u1, y0, y1) => [[X(u0), Y(y1)], [X(u1), Y(y1)], [X(u1), Y(y0)], [X(u0), Y(y0)]];
        const WALL = pc('#f3f5e6'), SEAT = pc('#c05a66'), POLE = pc('#dfe2da'), SKIN = pc('#f6d4ba');
        P.grade(g, quad(0, TR.car, 1.1, 3.6), [0, Y(3.6)], [0, Y(1.1)], [pc('#fdfdf4'), WALL, pc('#dadcc8')], { seed: seed + 'w' });
        // the doors on the far side, inside: stainless, a pole either side
        for (const [a, b] of DOORS) {
            P.area(g, quad(a, b, 1.15, 3.1), pc('#c3c7c1'), { seed: seed + 'd' + a, flat: true, wob: 0 });
            P.rule(g, [X((a + b) / 2), Y(1.15)], [X((a + b) / 2), Y(3.1)], '#6a6e70', 0.03 * px, { seed: seed + 'dm' + a });
            for (const u of [a - 0.18, b + 0.18]) { P.rule(g, [X(u), Y(1.15)], [X(u), Y(3.4)], POLE, 0.05 * px, { seed: seed + 'p' + u }); P.rule(g, [X(u - 0.012), Y(1.2)], [X(u - 0.012), Y(3.35)], '#ffffff', 0.012 * px, { seed: seed + 'pl' + u, alpha: 0.6 }); }
            P.area(g, quad(a + 0.12, a + 0.5, 2.0 - 0.15, 2.0 - 0.02), pc('#e8c24a'), { seed: seed + 'dk' + a, flat: true, wob: 0.2 });
            P.letter(g, 'ドア', (i) => ({ o: [X(a + 0.15) + i * 0.09 * px, Y(1.97)], u: [0.08 * px, 0], v: [0, 0.09 * px] }), { col: '#3a3232', w: 0.01 * px, seed: seed + 'dw' + a });
        }
        // the long seats between the doors and at the ends: the backs, the cushion's edge
        const runs = [[0.25, 2.1], [3.8, 6.4], [8.1, 11.65], [13.35, 19.75]];
        for (const [a, b] of runs) {
            P.area(g, quad(a, b, 1.58, 2.02), SEAT, { seed: seed + 's' + a, flat: false, wob: 0.15, drift: 0.04, dir: 0, streak: 0.5 });
            P.rule(g, [X(a), Y(1.6)], [X(b), Y(1.6)], tone(SEAT, 0.12), 0.04 * px, { seed: seed + 'se' + a, alpha: 0.8 });
            P.rule(g, [X(a), Y(2.0)], [X(b), Y(2.0)], tone(SEAT, -0.1), 0.03 * px, { seed: seed + 'st' + a, alpha: 0.8 });
            for (let u = a + 0.47; u < b - 0.2; u += 0.47) P.rule(g, [X(u), Y(1.62)], [X(u), Y(1.98)], tone(SEAT, -0.07), 0.012 * px, { seed: seed + 'sv' + u, alpha: 0.5 });
        }
        // the windows: the blinds rolled up at their heads, cut out
        const wins = [...WINS, ENDW, [17.5, 19.3]];
        for (const [a, b] of wins) P.area(g, quad(a - 0.05, b + 0.05, WTOP - 0.1, WTOP + 0.06), pc('#d9cdb0'), { seed: seed + 'bl' + a, flat: true, wob: 0 });
        for (const [a, b] of wins) { g.save(); g.globalCompositeOperation = 'destination-out'; rrect(g, X(a), Y(WTOP - 0.1), X(b), Y(SILL), 0.05 * px); g.fill(); g.restore(); rrect(g, X(a), Y(WTOP - 0.1), X(b), Y(SILL), 0.05 * px); g.strokeStyle = css('#b9bdb4'); g.lineWidth = 0.05 * px; g.stroke(); }
        for (const [a, b] of DOORS) { const m = (a + b) / 2; for (const [u0, u1] of [[a + 0.11, m - 0.09], [m + 0.09, b - 0.11]]) { g.save(); g.globalCompositeOperation = 'destination-out'; rrect(g, X(u0), Y(DWIN[1]), X(u1), Y(DWIN[0]), 0.05 * px); g.fill(); g.restore(); } }
        // the people: sitting along the seats, standing at the doors; no hands, nothing that holds
        const person = (u, ySeat, standing, k) => {
            const coat = pc(COATS[Math.floor(r() * COATS.length)]), hair = pc(HAIR[Math.floor(r() * HAIR.length)]);
            const sh = standing ? 2.5 + r() * 0.12 : 2.1 + r() * 0.08, hw = 0.2 + r() * 0.04, hy = sh + 0.17;
            const base = standing ? 1.15 : ySeat;
            P.area(g, [[X(u - hw), Y(base)], [X(u - hw - 0.02), Y(sh - 0.08)], [X(u - hw + 0.08), Y(sh)], [X(u + hw - 0.08), Y(sh)], [X(u + hw + 0.02), Y(sh - 0.08)], [X(u + hw), Y(base)]], coat, { seed: seed + 'c' + k, flat: true, wob: 0.3 });
            P.rule(g, [X(u), Y(sh)], [X(u), Y(sh - 0.35)], tone(coat, -0.1), 0.02 * px, { seed: seed + 'cl' + k, alpha: 0.6 });
            const tilt = (r() - 0.5) * 0.5, look = r();
            if (look < 0.25 && !standing) {   // a newspaper open in front of him
                P.area(g, [[X(u - 0.3), Y(1.75)], [X(u + 0.3), Y(1.75)], [X(u + 0.31), Y(2.3)], [X(u - 0.29), Y(2.3)]], pc('#e9e5d8'), { seed: seed + 'np' + k, flat: true, wob: 0.4 });
                for (let l = 0; l < 6; l++) P.rule(g, [X(u - 0.25), Y(2.22 - l * 0.075)], [X(u + 0.25), Y(2.22 - l * 0.075)], '#8a8a8a', 0.012 * px, { seed: seed + 'npl' + k + l, alpha: 0.6 });
                P.dab(g, X(u), Y(hy + 0.12), 0.2 * px, 0.12 * px, 0, hair, { seed: seed + 'nph' + k });
                return;
            }
            g.save();
            g.translate(X(u), Y(hy));
            g.rotate(tilt * (look < 0.6 ? 1 : 0.3));
            P.dab(g, 0, 0.01 * px, 0.19 * px, 0.25 * px, 0, SKIN, { seed: seed + 'f' + k });
            P.dab(g, 0, -0.06 * px, 0.22 * px, 0.17 * px, 0, hair, { seed: seed + 'h' + k });
            if (look > 0.6) { P.dab(g, -0.07 * px, -0.02 * px, 0.08 * px, 0.2 * px, 0, hair, { seed: seed + 'hs' + k }); P.dab(g, 0.07 * px, -0.02 * px, 0.08 * px, 0.2 * px, 0, hair, { seed: seed + 'hs2' + k }); }
            if (look > 0.45) for (const sd of [-1, 1]) P.rule(g, [sd * 0.045 * px, 0.03 * px], [sd * 0.065 * px, 0.03 * px], '#2a2226', 0.012 * px, { seed: seed + 'e' + k + sd });
            g.restore();
            if (!standing && r() < 0.3) P.area(g, quad(u - 0.17, u + 0.17, 1.6, 1.82), pc(['#7a5a3a', '#2a2a30', '#c9b28a'][k % 3]), { seed: seed + 'bag' + k, flat: true, wob: 0.3 });
        };
        let k = 0;
        for (const [a, b] of runs) for (let u = a + 0.26; u < b - 0.2; u += 0.47) if (r() < 0.62 && !GLIMPSE.some((q) => Math.abs(u - q) < 0.6)) person(u + (r() - 0.5) * 0.06, 1.58, false, k++);
        for (const [a, b] of DOORS) if (r() < 0.75) person(r() < 0.5 ? a + 0.28 : b - 0.28, 0, true, k++);
        // the straps over the seats and the posters hung in the aisle
        for (const [a, b] of runs) for (let u = a + 0.2; u < b - 0.1; u += 0.36) {
            const sw = (r() - 0.5) * 0.03;
            P.rule(g, [X(u), Y(3.05)], [X(u + sw), Y(2.68)], '#f1f2ea', 0.025 * px, { seed: seed + 'sr' + u, alpha: 0.9 });
            g.strokeStyle = css('#f6f6ee');
            g.lineWidth = 0.022 * px;
            g.beginPath(); g.ellipse(X(u + sw), Y(2.61), 0.06 * px, 0.065 * px, 0, 0, 6.283); g.stroke();
        }
        const ADW = [['セール', '#c94a3a'], ['ジュク', '#2f5f8c'], ['エイガ', '#3a7a5a'], ['リョコウ', '#d99a3a'], ['シンブン', '#5a4a7a'], ['カメラ', '#2f4f7a']];
        for (let u = 1.2, i = 0; u < 19; u += 2.15, i++) {
            if (DOORS.some(([a, b]) => u > a - 0.3 && u < b + 0.3)) continue;
            const [w, col] = ADW[(i + kind.length) % ADW.length], rot = (r() - 0.5) * 0.06;
            g.save();
            g.translate(X(u), Y(2.84));
            g.rotate(rot);
            P.area(g, [[-0.36 * px, -0.22 * px], [0.36 * px, -0.22 * px], [0.36 * px, 0.22 * px], [-0.36 * px, 0.22 * px]], pc('#f4f1e6'), { seed: seed + 'ad' + i, flat: true, wob: 0.2 });
            P.area(g, [[-0.36 * px, 0.08 * px], [0.36 * px, 0.08 * px], [0.36 * px, 0.22 * px], [-0.36 * px, 0.22 * px]], pc(col), { seed: seed + 'adb' + i, flat: true, wob: 0.2 });
            P.letter(g, w, (j) => ({ o: [-0.3 * px + j * 0.13 * px, -0.17 * px], u: [0.11 * px, 0], v: [0, 0.13 * px] }), { col, w: 0.014 * px, seed: seed + 'adw' + i });
            g.restore();
        }
        // the light of the tubes, strongest under the ceiling
        P.veil(g, quad(0, TR.car, 2.4, 3.6), [0, Y(3.6)], [0, Y(2.4)], '#ffffff', 0.35, 0);
    }
    const trainSprites = (env, kind) => {
        const c = cam('crossing'), pn = c.F / (ZN - c.eye[2]), pf = c.F / (ZFI - c.eye[2]);
        return {
            pn, pf,
            side: Motion.sprite('crossing/train/side/' + kind, { x: 0, y: 0, w: TR.car * pn, h: (TR.top - 0.15) * pn }, env.k, (gg) => paintSide(gg, kind, pn, c)),
            inside: Motion.sprite('crossing/train/inside/' + kind, { x: 0, y: 0, w: TR.car * pf, h: (TR.top - 0.15) * pf }, env.k, (gg) => paintInside(gg, kind, pf)),
        };
    };
    // where the train is: its nose (the lowest x) on the drawing that holds t, or null
    function trainAt(t, o = {}) {
        const c = cam('crossing'), ex = c.eye[0], ez = c.eye[2], v = o.speed ?? TR.speed, cars = o.cars ?? TR.cars, step = v / 12;
        const len = cars * TR.car + (cars - 1) * TR.gap, t0 = o.trainIn ?? B(50) - 0.04;
        const xin = ex + ((W / 2) * (ZFO - ez)) / c.F, xout = ex - ((W / 2) * (ZFO - ez)) / c.F;
        // the phase: the first gap between cars lines up with the eye and Riku on a drawing
        const [rx, rz] = o.riku ?? c.marks.riku, xs = (z) => ex + ((rx - ex) * (z - ez)) / (rz - ez);
        const gs = (xs(ZN) + xs(ZFO)) / 2 - TR.gap / 2;
        // the drawing before it comes in has it just out of the frame
        let A = gs - TR.car;   // gap 0 starts at nose + car: on some drawing d, A − step·d + car = gs
        while (A - step > xin) A -= step;
        while (A <= xin) A += step;
        const d = Math.floor((t - t0) * 12 + 1e-6);
        const out = t0 + Math.ceil((A + len - xout) / step) / 12;
        if (d < 0) return { nose: null, t0, A, len, cars, step, d, out, xin };
        const nose = A - step * d;
        return { nose: nose + len < xout ? null : nose, t0, A, len, cars, step, d, out, xin };
    }
    const kindOf = (k, n) => (k === 0 ? 'cab' : k === n - 1 ? 'tail' : 'mid');
    function train(g, env, t, o = {}) {
        const c = cam('crossing'), st = trainAt(t, o), ex = c.eye[0], ey = c.eye[1], ez = c.eye[2];
        // the headlights before it: the rails ahead catch them, a glare grows at the right edge
        const pre = clamp((t - (st.t0 - 0.7)) / 0.75);
        if (st.nose === null || st.nose > st.xin) {
            if ((st.d < 0 || st.nose > st.xin) && pre > 0) {
                const k = pre * pre;
                P.glow(g, W + 40, c.cy + (ey - 1.6) * (c.F / (ZN - ez)) * 0.9, 420 * k + 60, 260 * k + 40, '#fff1d0', 0.55 * k, 'screen');
                for (const z of [RAIL.track[1] - RAIL.half, RAIL.track[1] + RAIL.half]) { const a = c.pt([ex + 2, RAIL.top + 0.02, z]), b = c.pt([ex + 9, RAIL.top + 0.02, z]); g.save(); g.globalCompositeOperation = 'screen'; P.rule(g, a, b, '#fff4dc', 3, { seed: 'rl' + z, alpha: 0.55 * k }); g.restore(); }
            }
            return;
        }
        const nose = st.nose, X = (x, pxm) => W / 2 + (x - ex) * pxm, Y = (y, pxm) => c.cy - (y - ey) * pxm;
        const cars = Array.from({ length: st.cars }, (_, k) => ({ k, kind: kindOf(k, st.cars), x0: nose + k * (TR.car + TR.gap) }));
        const seen = cars.filter((cr) => X(cr.x0 + TR.car, c.F / (ZN - ez)) > -60 && X(cr.x0, c.F / (ZFO - ez)) < W + 60);
        // the end faces first (each car's end that looks at us), then each car's inside through
        // its near windows, then its near side; the smear of the last drawings behind it
        for (const cr of seen) endFaces(g, c, cr, t, st);
        for (const cr of seen) {
            const sp = trainSprites(env, cr.kind), pn = sp.pn, pf = sp.pf;
            // the inside, clipped to the near side's cut windows
            g.save();
            g.beginPath();
            for (const [a, b, y0, y1, cut] of carWindows(cr.kind)) if (cut) { const x0 = X(cr.x0 + a, pn), x1 = X(cr.x0 + b, pn); if (x1 < -10 || x0 > W + 10) continue; g.rect(x0, Y(y1, pn), x1 - x0, (y1 - y0) * pn); }
            g.clip();
            g.drawImage(sp.inside.canvas, X(cr.x0, pf), Y(TR.top, pf), sp.inside.box.w, sp.inside.box.h);
            g.restore();
            // the smear: the side as it was a drawing ago, faint, behind it in the direction it came from
            // (kept off the windows themselves, so that what is seen through them stays clear)
            g.save();
            g.beginPath();
            g.rect(-20, -20, W + 40, H + 40);
            for (const [a, b, y0, y1, cut] of carWindows(cr.kind)) if (cut) { const x0 = X(cr.x0 + a, pn), x1 = X(cr.x0 + b, pn); if (x1 < -10 || x0 > W + 10) continue; g.rect(x0, Y(y1, pn), x1 - x0, (y1 - y0) * pn); }
            g.clip('evenodd');
            for (const [dx, a] of [[st.step * 0.5, 0.16], [st.step * 0.25, 0.22]]) { g.save(); g.globalAlpha = a; g.drawImage(sp.side.canvas, X(cr.x0 + dx, pn), Y(TR.top, pn), sp.side.box.w, sp.side.box.h); g.restore(); }
            g.restore();
            g.drawImage(sp.side.canvas, X(cr.x0, pn), Y(TR.top, pn), sp.side.box.w, sp.side.box.h);
            // the windows' light breathing out onto the night
            for (const [a, b, y0, y1, cut] of carWindows(cr.kind)) {
                if (!cut) continue;
                const xm = X(cr.x0 + (a + b) / 2, pn);
                if (xm < -200 || xm > W + 200) continue;
                P.glow(g, xm, Y((y0 + y1) / 2, pn), (b - a) * pn * 0.9, (y1 - y0) * pn * 1.1, TLIGHT, 0.14, 'screen');
                const xa = X(cr.x0 + b, pn), xb = X(cr.x0 + b + st.step * 0.55, pn), ya = Y(y1 - 0.06, pn), yb = Y(y0 + 0.06, pn);
                if (xb > 0 && xa < W) { const gr = g.createLinearGradient(xa, 0, xb, 0); gr.addColorStop(0, css(TLIGHT, 0.26)); gr.addColorStop(1, css(TLIGHT, 0)); g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = gr; g.fillRect(xa, ya, xb - xa, yb - ya); g.restore(); }
            }
            if (cr.k === 1) pantograph(g, c, cr.x0 + 3.0, t, st);
        }
        // the crossing's red lamps catch the side, in turn; speed lines across it all
        const x0 = X(nose, c.F / (ZN - ez)), x1 = X(nose + st.len, c.F / (ZN - ez)), ya = Y(TR.side, c.F / (ZN - ez)), yb = Y(0.2, c.F / (ZN - ez));
        if (warn(t)) {
            const ph = Math.floor((twos(t) - B(49)) / BEAT() + 100) % 2;
            g.save();
            g.beginPath(); g.rect(Math.max(-10, x0), ya, Math.min(W + 10, x1) - Math.max(-10, x0), yb - ya); g.clip();
            for (const a of [ALARMS[2], ALARMS[3]]) { const m = c.P({ x: a.x + (ph ? 0.32 : -0.32), y: LAMPY, z: ZN }); P.glow(g, m.x, m.y, 340, 240, '#ff3a24', 0.4, 'screen'); }
            g.restore();
        }
        speedLines(g, c, st, Math.max(-10, x0), Math.min(W + 10, x1), ya, yb);
    }
    function speedLines(g, c, st, x0, x1, ya, yb) {
        if (x1 <= x0) return;
        const r = P.rng('spd' + st.d);
        g.save();
        g.lineCap = 'round';
        for (let i = 0; i < 26; i++) {
            const y = lerp(ya, yb, r()), len = 120 + r() * 520, xa = lerp(x0, x1, r()), al = 0.1 + r() * 0.22, w = 1 + r() * 2.4;
            g.strokeStyle = css(i % 4 ? '#e9eee2' : '#10151c', al);
            g.lineWidth = w;
            g.beginPath(); g.moveTo(Math.max(x0, xa), y); g.lineTo(Math.min(x1, xa + len), y + (r() - 0.5) * 2); g.stroke();
        }
        g.restore();
    }
    // the end faces: the cab's front when the train comes in, its back going out, the ends
    // between the cars (a door with its window, the couplers and cables) seen in the gaps
    function endFaces(g, c, cr, t, st) {
        const ex = c.eye[0], T = tk(g, c, 1);
        const face = (x, sd, cab) => {   // sd: −1 the face looks towards −x
            if ((ex - x) * sd <= 0) return;
            const n = [sd, 0, 0], p = [x, 2, RAIL.track[1]], L = (col, k = 1) => lit(c, 1, col, n, p, k * 1.3, 0.45);
            const q = (z, y) => [x, y, z], zc = RAIL.track[1];
            T.Q([q(ZN, TR.y0), q(ZFO, TR.y0), q(ZFO, TR.side), q(zc + 0.9, TR.eave + 0.08), q(zc - 0.9, TR.eave + 0.08), q(ZN, TR.side)], L(IVORY, cab ? 1 : 0.85), { seed: 'ef' + cr.k + sd, flat: true, wob: 0.2 });
            T.F([q(ZN, TR.y0), q(ZFO, TR.y0), q(ZFO, 1.8), q(ZN, 1.8)], L(TEAL, cab ? 1 : 0.85), 1);
            T.F([q(ZN, 1.8), q(ZFO, 1.8), q(ZFO, 1.86), q(ZN, 1.86)], L(TRED), 1);
            if (cab) {
                // the front: two windows and the door between, the board over it, the lamps
                T.F([q(ZN + 0.12, 2.0), q(zc - 0.42, 2.0), q(zc - 0.42, 2.95), q(ZN + 0.12, 2.95)], L('#1a2230'), 1);
                T.F([q(zc + 0.42, 2.0), q(ZFO - 0.12, 2.0), q(ZFO - 0.12, 2.95), q(zc + 0.42, 2.95)], L('#1a2230'), 1);
                T.F([q(zc - 0.36, 1.1), q(zc + 0.36, 1.1), q(zc + 0.36, 2.95), q(zc - 0.36, 2.95)], L(IVORY, 0.8), 1);
                T.F([q(zc - 0.25, 2.05), q(zc + 0.25, 2.05), q(zc + 0.25, 2.8), q(zc - 0.25, 2.8)], L('#1a2230'), 1);
                T.F([q(zc - 0.55, 3.08), q(zc + 0.55, 3.08), q(zc + 0.55, 3.42), q(zc - 0.55, 3.42)], '#101216', 1);
                T.text3('カイソク', q(zc - 0.48 * sd, 3.38), [0, 0, 0.23 * sd], [0, -0.26, 0], '#f4f6ea', { seed: 'dest', gap: 0.05 });
                const head = sd < 0;   // the front looks towards −x: the way it runs
                for (const z of [ZN + 0.42, ZFO - 0.42]) {
                    const m = c.P({ x, y: 1.5, z });
                    if (m.depth < 0.5) continue;
                    const R = 0.13 * m.s;
                    P.dab(g, m.x, m.y, R * 2, R * 2, 0, head ? '#fffbe8' : '#5a2a26', { seed: 'hl' + z });
                    const m2 = c.P({ x, y: 1.5, z: z + (z < zc ? 0.3 : -0.3) });
                    P.dab(g, m2.x, m2.y, R * 1.3, R * 1.3, 0, head ? '#5a2a26' : '#ff3a2a', { seed: 'tl' + z });
                    if (head) { P.glow(g, m.x, m.y, R * 14, R * 9, '#fff1d0', 0.8, 'screen'); CelFilm.sparkle(g, m.x, m.y, R * 22, t, { color: '#fff8e6', rot: 0.3, twinkle: 0.1, seed: z | 0 }); }
                    else P.glow(g, m2.x, m2.y, R * 6, R * 6, '#ff3a2a', 0.6, 'screen');
                }
                T.Q([q(ZN + 0.1, 0.35), q(ZFO - 0.1, 0.35), q(ZFO, TR.y0), q(ZN, TR.y0)], L('#33373d'), { seed: 'skirt' + sd, flat: true, wob: 0.2 });
                for (let k = 0; k < 5; k++) T.L3(q(lerp(ZN + 0.3, ZFO - 0.3, k / 4), 0.45), q(lerp(ZN + 0.3, ZFO - 0.3, k / 4), 0.85), '#15171b', 0.06, { seed: 'sk' + k, max: 6 });
                return;
            }
            // an end between cars: the gangway door with its lit window, couplers, cables
            T.F([q(zc - 0.42, TR.y0 + 0.1), q(zc + 0.42, TR.y0 + 0.1), q(zc + 0.42, 3.1), q(zc - 0.42, 3.1)], L('#8a8e8a', 0.9), 1);
            T.F([q(zc - 0.28, 2.0), q(zc + 0.28, 2.0), q(zc + 0.28, 2.8), q(zc - 0.28, 2.8)], TLIGHT, 0.95);
            T.F([q(ZN + 0.15, 2.0), q(ZN + 0.6, 2.0), q(ZN + 0.6, 2.8), q(ZN + 0.15, 2.8)], mix(TLIGHT, '#9aa0a0', 0.3), 0.9);
            T.F([q(ZFO - 0.6, 2.0), q(ZFO - 0.15, 2.0), q(ZFO - 0.15, 2.8), q(ZFO - 0.6, 2.8)], mix(TLIGHT, '#9aa0a0', 0.3), 0.9);
            T.F([q(zc - 0.3, 0.62), q(zc + 0.3, 0.62), q(zc + 0.3, 0.85), q(zc - 0.3, 0.85)], L('#2a2d32'), 1);
        };
        face(cr.x0, -1, cr.kind === 'cab');
        face(cr.x0 + TR.car, 1, cr.kind === 'tail');
        // the coupler and the cables across the gap to the next car
        if (cr.k < st.cars - 1) {
            const xa = cr.x0 + TR.car, xb = xa + TR.gap, zc = RAIL.track[1];
            T.L3([xa, 0.74, zc], [xb, 0.74, zc], '#1e2126', 0.12, { seed: 'cpl' + cr.k, max: 14 });
            for (const [dz, y, sag] of [[-0.9, 0.95, 0.25], [-0.6, 1.0, 0.3], [0.7, 0.95, 0.22]]) T.sag([xa, y, zc + dz], [xb, y, zc + dz], sag, '#15171b', 0.04, { seed: 'cab' + cr.k + dz, n: 6, max: 6 });
        }
    }
    // the pantograph on the second car: a diamond of thin arms up to the wire, now and then a spark
    function pantograph(g, c, x, t, st) {
        const z = RAIL.track[1], T = tk(g, c, 1), base = TR.eave + 0.12, head = RAIL.wire;
        T.Q([[x - 1.0, TR.eave, z], [x + 1.0, TR.eave, z], [x + 0.9, base, z], [x - 0.9, base, z]], '#2a2d32', { seed: 'pb', flat: true, wob: 0 });
        const mid = (base + head) / 2;
        for (const [a, b] of [[[x - 0.8, base], [x, mid]], [[x + 0.8, base], [x, mid]], [[x, mid], [x - 0.45, head - 0.06]], [[x, mid], [x + 0.45, head - 0.06]]]) T.L3([a[0], a[1], z], [b[0], b[1], z], '#25282d', 0.05, { seed: 'pa' + a + b, max: 5 });
        T.L3([x - 0.55, head - 0.05, z], [x + 0.55, head - 0.05, z], '#1d2025', 0.09, { seed: 'ph', max: 7 });
        if (P.h1(st.d, 91) < 0.3) {
            const m = c.P({ x: x + (P.h1(st.d, 92) - 0.5) * 0.8, y: head, z });
            P.glow(g, m.x, m.y, 80, 60, '#bfe4ff', 0.8, 'screen');
            P.dab(g, m.x, m.y, 9, 9, 0, '#ffffff', { seed: st.d });
            CelFilm.sparkle(g, m.x, m.y, 120, t, { color: '#dff2ff', rot: P.h1(st.d, 93), twinkle: 0, seed: st.d });
        }
    }
    // the windows' light on the ground either side of the train, moving with it
    function trainPatches(g, c, t, o, side) {
        const st = trainAt(t, o);
        if (st.nose === null) return;
        const zs = side < 0 ? [ZN - 0.25, ZN - 2.4] : [ZFO + 0.25, ZFO + 3.2];
        g.save();
        for (let k = 0; k < st.cars; k++) {
            const x0 = st.nose + k * (TR.car + TR.gap);
            for (const [a, b, y0, , cut] of carWindows(kindOf(k, st.cars))) {
                if (!cut || y0 > 1.97) continue;
                const pts = [[x0 + a - 0.1, 0.02, zs[0]], [x0 + b + 0.1, 0.02, zs[0]], [x0 + b + 0.5, 0.02, zs[1]], [x0 + a - 0.5, 0.02, zs[1]]];
                const q = boxed(c.poly(pts));
                if (q.length < 3) continue;
                const pa = c.pt([x0 + (a + b) / 2, 0, zs[0]]), pb = c.pt([x0 + (a + b) / 2, 0, zs[1]]);
                P.soft(g, 5, (gg) => P.veil(gg, q, pa, pb, TLIGHT, 0.2, 0), { op: 'screen' });
            }
        }
        g.restore();
    }

    // ------------------------------------------------------------------ the store's doors
    const doorOpen = (t, o = {}) => { const at = o.doorAt ?? B(57) - 0.45; return ease((twos(t, at) - at) / 0.45); };
    function doors(g, c, t, o) {
        const { DOOR } = KP(), zs = XBAR.front - 0.02, u = doorOpen(t, o), T = tk(g, c, 1);
        const dx0 = fromKz(DOOR.z0), dx1 = fromKz(DOOR.z1), w = (dx1 - dx0) / 2, y1 = DOOR.y1;
        // the opening: brighter once the glass is out of it, the light spilling over the pavement
        if (u > 0) {
            const a = dx0 + w - w * u * 1.0, b = dx0 + w + w * u * 1.0;
            const q = boxed(c.poly([[a, 0.02, zs], [b, 0.02, zs], [b, y1, zs], [a, y1, zs]]));
            if (q.length > 2) { g.save(); g.globalCompositeOperation = 'screen'; P.path(g, q); g.fillStyle = css(STOREC, 0.22 * u); g.fill(); g.restore(); }
            const sp = boxed(c.poly([[a, 0.03, zs], [b, 0.03, zs], [b + 0.6, 0.03, zs + 3.4], [a - 0.6, 0.03, zs + 3.4]]));
            if (sp.length > 2) { const ma = c.P({ x: (a + b) / 2, y: 0, z: zs }); P.soft(g, Math.max(3, 0.12 * ma.s), (gg) => P.veil(gg, sp, c.pt([(a + b) / 2, 0, zs]), c.pt([(a + b) / 2, 0, zs + 3.4]), STOREC, 0.4 * u, 0), { op: 'screen' }); }
            const m = c.P({ x: (a + b) / 2, y: 1.2, z: zs + 0.3 });
            P.glow(g, m.x, m.y, 1.2 * m.s, 1.1 * m.s, STOREC, 0.22 * u, 'screen');
        }
        // the two leaves: the left one slides behind the pier, the right one behind the first pane
        const leaf = (x0, x1, id) => {
            const alu = T.L('#9aa29a', [0, 0, 1], [x0, 1, zs], 1.1), fr = 0.045;
            T.F([[x0, 0.02, zs], [x1, 0.02, zs], [x1, y1, zs], [x0, y1, zs]], '#dfe9e2', 0.1);
            for (const [a, b, ya, yb] of [[x0, x0 + fr, 0.02, y1], [x1 - fr, x1, 0.02, y1], [x0, x1, 0.02, 0.14], [x0, x1, y1 - 0.06, y1]]) T.Q([[a, ya, zs], [b, ya, zs], [b, yb, zs], [a, yb, zs]], alu, { seed: 'lf' + id + a + ya, flat: true, wob: 0.15 });
            T.L3([x0 + 0.08, 0.3, zs], [x1 - 0.2, 2.0, zs], '#f4f8f0', 0.02, { seed: 'lr' + id, alpha: 0.25, max: 3 });
            T.text3('ジドウ', [x1 - 0.18, 1.42, zs - 0.002], [-0.1, 0, 0], [0, -0.11, 0], '#3a3a42', { seed: 'jd' + id, gap: 0.05, alpha: 0.85 });
        };
        const clipOut = () => { const q = boxed(c.poly([[dx0, 0, zs], [dx1 + 0.8, 0, zs], [dx1 + 0.8, y1 + 0.05, zs], [dx0, y1 + 0.05, zs]])); g.beginPath(); P.path(g, q); g.clip(); };
        g.save();
        clipOut();
        leaf(dx0 - w * u, dx0 + w - w * u, 'L');
        leaf(dx0 + w + w * u, dx1 + w * u, 'R');
        g.restore();
    }

    // ------------------------------------------------------------------ the small life
    const moth = (g, c, p, t, k) => {
        const dd = Math.floor(t * 12 + 1e-6), r = P.rng('moth' + k + '/' + dd), m = c.P({ x: p[0] + (r() - 0.5) * 0.9, y: p[1] - 0.2 + (r() - 0.5) * 0.6, z: p[2] + (r() - 0.5) * 0.9 });
        if (m.depth < 1) return;
        const s = Math.max(1.2, 0.025 * m.s);
        P.dab(g, m.x, m.y, s * 1.6, s, r() * 3, '#f4f1e2', { alpha: 0.85, seed: k });
    };
    function live(g, env, view, t, o, n) {
        const c = cam(view);
        if (view === 'crossing') {
            trainPatches(g, c, t, o, 1);
            signal(g, c, ALARMS[1], t, n);
        } else if (view === 'night') {
            for (const a of ALARMS) if (a.id !== 'A') signal(g, c, a, t, n);
            arms(g, c, t, ['C']);
        } else if (view === 'roofs') {
            for (const a of ALARMS) signal(g, c, a, t, n);
            arms(g, c, t, ['A', 'C']);
            green(g, c, t, 'roofs');
        } else if (view === 'road') {
            for (const p of POLES) if (p.lamp && c.dist([p.x, 5, p.z]) < 60) for (let k = 0; k < 3; k++) moth(g, c, [p.x - p.sd * 1.3, 5.5, p.z], t, p.i * 7 + k);
        } else if (view === 'front') {
            doors(g, c, t, o);
            for (let k = 0; k < 4; k++) moth(g, c, [-4 + (k - 1.5) * 2.4, 3.2, XBAR.front + 0.6], t, 900 + k);
        }
    }

    // ------------------------------------------------------------------ the layers
    const nightSprite = (env, c) => Motion.sprite('crossing/nsky/' + c.name, { x: -40, y: -40, w: W + 80, h: c.cy + 90 }, env.k, (gg) => nightSky(gg, c));
    function back(g, env, view, t, o = {}) {
        const c = cam(view), n = o.night ?? night(t), life = o.life !== false;
        if (n < 0.995) Sky.back(g, env, c.view, t);
        if (n > 0.005) { g.save(); g.globalAlpha = n; nightSprite(env, c).draw(g); g.restore(); }
        if (life) stars(g, c, t, smooth(0.75, 1, n));
        if (life) green(g, c, t, 'sky');
        lay(g, env, view, n);
        if (o.halos !== false) halos(g, c, n);
        if (life) live(g, env, view, t, o, n);
        // the front's props stand on the pavement before the glass: over the doors' leaves
        if (view === 'front') lay(g, env, view, n, 'props');
    }
    function fore(g, env, view, t, o = {}) {
        const c = cam(view), n = o.night ?? night(t), life = o.life !== false;
        if (view === 'crossing') {
            lay(g, env, view, n, 'far');
            if (life) { arms(g, c, t, ['A']); signal(g, c, ALARMS[0], t, n); }
            if (life && !o.noTrain) { trainPatches(g, c, t, o, -1); train(g, env, t, o); }
            lay(g, env, view, n, 'near');
            if (life) { arms(g, c, t, ['C']); signal(g, c, ALARMS[2], t, n); signal(g, c, ALARMS[3], t, n); }
        } else if (view === 'night') {
            lay(g, env, view, n, 'far');
            if (life) { arms(g, c, t, ['A']); signal(g, c, ALARMS[0], t, n); }
        }
    }

    // ------------------------------------------------------------------ light on Riku
    // where the ray through screen x meets the plane z = zr (the cameras are level)
    function worldX(c, X, zr) {
        const a = (X - c.cx) / c.F, wx = c.right[0] * a + c.fwd[0], wz = c.right[2] * a + c.fwd[2];
        const s = (zr - c.eye[2]) / wz;
        return { x: c.eye[0] + wx * s, ok: s > 0 };
    }
    // the train windows' light on him (the crossing view): { col, k } at screen x X; k 0…1
    function trainLight(view, X, t, o = {}) {
        if (view !== 'crossing') return { col: TLIGHT, k: 0 };
        const c = cam(view), st = trainAt(t, o), [, rz] = o.riku ?? c.marks.riku, x = worldX(c, X, rz).x;
        if (st.nose === null && st.d >= 0) return { col: TLIGHT, k: 0 };
        if (st.nose === null || st.nose > st.xin) {   // its headlights before it
            const pre = clamp((t - (st.t0 - 0.7)) / 0.75);
            return { col: pc('#fff1d0'), k: 0.45 * pre * pre * smooth(-6, 4, x) };
        }
        // each window of the far side lights a soft patch of the road behind
        let k = 0;
        const sg = 0.9 + Math.abs(rz - ZFO) * 0.12;
        for (let j = 0; j < st.cars; j++) {
            const x0 = st.nose + j * (TR.car + TR.gap);
            if (x < x0 - 4 || x > x0 + TR.car + 4) continue;
            for (const [a, b, y0, , cut] of carWindows(kindOf(j, st.cars))) {
                if (!cut || y0 > 1.97) continue;
                const ca = (x0 + a - x) / sg, cb = (x0 + b - x) / sg;
                k += (erf(cb) - erf(ca)) / 2;
            }
        }
        return { col: TLIGHT, k: clamp(k * 1.15) };
    }
    const erf = (x) => { const s = Math.sign(x), a = Math.abs(x), t = 1 / (1 + 0.3275911 * a); return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a)); };
    // the store's light on him as the doors open (the front view): { col, k } at screen x X
    function doorLight(view, X, t, o = {}) {
        if (view !== 'front') return { col: STOREC, k: 0 };
        const c = cam(view), { DOOR } = KP(), [, rz] = o.riku ?? c.marks.riku, x = worldX(c, X, rz).x, u = doorOpen(t, o);
        const xm = (fromKz(DOOR.z0) + fromKz(DOOR.z1)) / 2, half = ((fromKz(DOOR.z1) - fromKz(DOOR.z0)) / 2) * u, dz = Math.abs(rz - XBAR.front);
        const sg = 0.35 + dz * 0.35, k = (erf((xm + half - x) / sg) - erf((xm - half - x) / sg)) / 2;
        return { col: STOREC, k: clamp(k * 1.6 * Math.exp(-dz / 4)) };
    }
    // the crossing's red lamps on him while they blink (crossing and night views)
    function alarmLight(view, X, t, o = {}) {
        if (!warn(t) || (view !== 'crossing' && view !== 'night')) return { col: LAMPR, k: 0 };
        const ph = Math.floor((twos(t) - B(49)) / BEAT() + 100) % 2;
        return { col: LAMPR, k: 0.2, side: ph ? 1 : -1 };
    }

    // the light a figure takes where it stands (x, z), as Mob's L wants it: (paint, k) → paint,
    // k −1 turned away … 1 facing; the dusk and night of the views, the street lamps near it
    const LAMPS = [...POLES.filter((p) => p.lamp).map((p) => [p.x - p.sd * 1.3, 5.6, p.z]), [5.55, 2.95, -113.95], [12, 3.8, -115.3], [20, 3.8, -115.3]];
    function under(view, col, x, z, t, k = 0, y = 1) {
        const c = cam(view), n = night(t), p = [x, y, z], nrm = [SUNV[0] * k, 0.4, SUNV[2] * k];
        let v = mix(lit(c, 0, col, nrm, p), lit(c, 1, col, nrm, p), n);
        let lamp = 0;
        for (const q of LAMPS) lamp += Math.exp(-(((q[0] - x) ** 2 + (q[2] - z) ** 2) / 40));
        if (Math.abs(z - XBAR.front) < 9 && x > STORE.x0 - 3 && x < STORE.x1 + 3) lamp += 1.2 * Math.exp(-Math.abs(z - XBAR.front) / 3);
        return mix(v, mix(C(col), LAMPC, 0.15), clamp(lamp * 0.5 * n * (0.75 + 0.25 * k)));
    }

    return {
        VIEWS, under, PLAN: { ROAD, RAIL, GATE, XBAR, STORE, ST, LIGHT, ALARMS, POLES, VENDS, TR }, cam, back, fore,
        trainLight, doorLight, alarmLight, trainAt, night, armDeg, warn, doorOpen, greenAt, paintView,
    };
})();
