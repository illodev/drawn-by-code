// i-ran · the town at the river's mouth, painted as a 1990s anime background. Global: Town.
// Needs CelPaint, CelFilm and sets/sky.js (Sky) loaded first.
//
// One plan in metres seen by several cameras, as sets/konbini.js is: the bridge, the banks and
// the roofs are the same in every view. The manner is the store's (opaque paint that drifts,
// edges ruled by hand, many small things each its own painting), in the pastel family measured
// on the user's reference of a street (see sets/sky.js): walls between cream and lilac, roofs
// in blue-violet tile, nothing grey, nothing black. Colours are written as they land on screen.
//
// THE PLAN (x across the river, positive to the right bank; y up from the water; z down the
// river to the sea):
//   the river: water between x = −20 and 20, straight, to the shore at z = 285; training
//     walls run on into the sea to z = 345, a beacon on each tip
//   the banks: a revetment from the water up to y = 3.2 (x 20…22.6), grass up to the crest
//     at y = 7.5 (x 26…29.5, a path on it, a rail on the river's side), a grass slope down
//     to the road at the bank's foot (x 36…41, y = 0.8): the town lies under the bank
//   the town: rows of houses parallel to the river from x = 47 outwards on both banks, two
//     floors under tiled gable roofs, now and then a flat-roofed block with its water tank;
//     upstream of z = 0 the left bank keeps vegetable plots under the bank, houses from x = 72
//   the railway: crosses at z = 150, rails at y = 12: a concrete viaduct over the town and a
//     red steel truss of two spans over the water (x −23…23, one pier at x = 0, top chord at 19)
//   the bath house: a chimney 23 m high at (−70, 110); poles and wires along the foot road
//     (x = ±40.2) and along the lane in front of the upstream houses (x = −66)
//   far away: the sea to the horizon, a cape on the left with a lighthouse, an island;
//     inland, two ranges of hills, a mast with a red light on the nearer one
//
// THE VIEWS: 'sky' (from the left bank's crest, upstream, looking inland over the plots at
// the roofs: nearly all sky), 'mouth' (from low over the water, down the river at the bridge
// and the sea), 'bank' (from above the left bank, down the river: the roofs under the bank,
// the viaduct and the bridge across the frame). Each is painted once into a sprite; what the
// train passes behind (the near truss, whatever stands nearer than the railway) is a second
// sprite laid over it. The small life (lit windows coming on, lamps, beacons, smoke, glints,
// the train) is drawn live on top: Town.back(g, env, view, t, o).
const Town = (() => {
    const P = CelPaint, W = 1440, H = 1080, DEG = Math.PI / 180;
    const { clamp, lerp, mix, mul, tone, css } = P, pc = Sky.pc;
    const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
    const twos = (t) => Math.floor(t * 12 + 1e-6) / 12;

    // ------------------------------------------------------------------ the plan
    const RIVER = 20, REV = { x: 22.6, y: 3.2 }, CREST = { x0: 26, x1: 29.5, y: 7.5 }, FOOT = 36, ROAD = 41, GROUND = 0.8, SHORE = 285;
    const RAIL = { z: 150, y: 12, top: 19, half: 2.7, end: 23, panel: 4.6, deck: 10.8 };
    const CHIMNEY = { x: -70, z: 110, h: 23 };
    // (the night views: see THE NIGHT below. marks: where the figures are, [x, z, y] in the
    // plan's metres, y the floor they are on; riku in 'under' is where his hips are as he sits
    // with his back against the machine's front, and run the line he runs in along)
    const SIT = [-26.08, 146.66, 7.5], AKANE = [5.5, -185.2, 2.05], TOP = [-26.2, -204, 7.5];
    const VIEWS = {
        sky: { eye: [-27.5, 9.1, -60], yaw: -62, f: 1500, cy: 965 },
        mouth: { eye: [-6, 3.2, 40], yaw: 0, f: 1500, cy: 660 },
        bank: { eye: [-30, 15, 10], yaw: -5, f: 1500, cy: 470 },
        under: { eye: [-29.1, 8.5, 141.4], yaw: 32, f: 1000, cy: 610, night: true, marks: { riku: SIT, run: [[-27.9, 127, 7.5], [-26.3, 145.9, 7.5]] } },
        under2: { eye: [-26.78, 8.2, 144.75], yaw: 12, f: 1300, cy: 590, night: true, marks: { riku: SIT } },
        tray: { eye: [-26.47, 7.86, 146.12], yaw: 4, f: 1450, cy: 470, night: true, marks: { riku: SIT } },
        path: { eye: [-26.08, 8.34, 146.62], yaw: 174, f: 1100, cy: 560, night: true, marks: {} },
        ground: { eye: [-28, 9.4, -212.5], yaw: 30, f: 1000, cy: 470, night: true, marks: { akane: AKANE, riku: TOP } },
        ground2: { eye: [-4.1, 3.3, -191.2], yaw: 59, f: 1150, cy: 640, night: true, marks: { akane: AKANE, riku: TOP } },
        // the tilt-up from 'under' (bars 87–89): the same eye and lens on a painting as tall as the
        // tilt, in a cylinder's projection (TILT px slid by o.tilt 0…1)
        tilt: { eye: [-29.1, 8.5, 141.4], yaw: 32, f: 1000, cy: 610, night: true, cyl: true, top: -960, marks: { riku: SIT } },
    };
    const TILT = 905;
    const T = {
        walls: ['#f3d9cf', '#ecd3b8', '#d6dbd3', '#e7dadc', '#f2e4d6', '#c5cdd9', '#e9c6b6'].map(pc),
        wood: ['#a58a93', '#967a80'].map(pc),
        roofs: ['#76869d', '#8e747a', '#7b9196', '#596a82', '#9b8085', '#6f7fa6'].map(pc),
        violet: pc('#7289a7'), warm: pc('#ffd9c2'),
        glass: pc('#99aac2'), lit: pc('#ffdca6'), litDeep: pc('#f7b56e'), frame: pc('#efe4ea'), ink: pc('#455972'),
        concrete: pc('#d5cbd6'), road: pc('#98a2b2'), earth: pc('#b8aaad'), pole: pc('#5f6f86'),
        grass: pc('#8fae8e'), grassDark: pc('#6f9186'), grassLit: pc('#c3cf9f'), leaf: pc('#6f8f85'), leafDark: pc('#55747a'), leafLit: pc('#a9c191'),
        water: pc('#6c7f9e'), glint: pc('#ffeedd'),
        steel: pc('#bd737c'), steelDark: pc('#866068'),
        cloth: ['#f6eef0', '#eabcc8', '#b9c9ea', '#f3dfa6', '#bfe0cf'].map(pc),
        sign: ['#d9606a', '#4f8f9c', '#f1d37a', '#f4ede6'].map(pc),
        hill: pc('#9badc7'), red: pc('#ff6a5c'),
    };

    // ------------------------------------------------------------------ cameras, air, light
    const cams = {};
    function cam(view) {
        if (!cams[view]) {
            const v = VIEWS[view], a = v.yaw * DEG;
            const c = v.cyl ? cylinder(v) : P.camera({ eye: v.eye, target: [v.eye[0] + Math.sin(a), v.eye[1], v.eye[2] + Math.cos(a)], f: v.f, cx: W / 2, cy: v.cy });
            c.view = { name: view, yaw: v.yaw, f: v.f, cy: v.cy };
            if (v.cyl) Object.assign(c.view, { proj: c.proj, dome: c.dome, top: v.top });
            if (v.night) { c.night = true; c.top = v.top ?? 0; c.marks = v.marks; c.wins = []; c.refl = []; c.moths = null; }
            c.switches = [];   // windows that come on while we watch: { quad, at }
            c.lamps = [];      // street lamps: { x, y, s }
            c.perch = [];      // where a gull can sit: [x, y, scale]
            cams[view] = c;
        }
        return cams[view];
    }
    // The tilt's camera: a cylinder round the camera's level right-left axis, so that a frame
    // tilted up by e degrees is the strip of the painting e·f·DEG higher (the tall painting a
    // pan-up slides over). Verticals stay vertical, level lines bow. The same API as a pinhole
    // camera's; polygons are cut finely before they are projected, so their edges bow too.
    function cylinder(v) {
        const E = v.eye, F = v.f, cx = W / 2, cy = v.cy, near = 0.1, a = v.yaw * DEG;
        const fw = [Math.sin(a), 0, Math.cos(a)], rt = [Math.cos(a), 0, -Math.sin(a)], up = [0, 1, 0];
        const cc = (p) => { const x = p[0] - E[0], y = p[1] - E[1], z = p[2] - E[2]; return [x * rt[0] + z * rt[2], y, x * fw[0] + z * fw[2]]; };
        const proj = (q) => [cx + (F * q[0]) / Math.max(1e-6, Math.hypot(q[1], q[2])), cy - F * Math.atan2(q[1], q[2])];
        const pt = (p) => { const q = cc(p); if (q[2] < 1e-3) q[2] = 1e-3; return proj(q); };
        const depth = (p) => { const q = cc(p); return q[2] < 0 ? q[2] : Math.hypot(q[1], q[2]); };
        const Pm = (p) => { const q = cc([p.x, p.y ?? 0, p.z]), s = proj(q), d = Math.hypot(q[1], q[2]); return { x: s[0], y: s[1], s: F / d, depth: q[2] < 0 ? q[2] : d }; };
        function poly(pts3) {
            const cs = pts3.map(cc), cl = [], out = [];
            for (let i = 0; i < cs.length; i++) {
                const A = cs[i], B = cs[(i + 1) % cs.length], ia = A[2] >= near, ib = B[2] >= near;
                if (ia) cl.push(A);
                if (ia !== ib) { const t = (near - A[2]) / (B[2] - A[2]); cl.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, near]); }
            }
            for (let i = 0; i < cl.length; i++) {
                const A = cl[i], B = cl[(i + 1) % cl.length], pa = proj(A), pb = proj(B), n = Math.min(48, Math.max(1, Math.ceil(Math.hypot(pb[0] - pa[0], pb[1] - pa[1]) / 24)));
                out.push(pa);
                for (let k = 1; k < n; k++) out.push(proj([lerp(A[0], B[0], k / n), lerp(A[1], B[1], k / n), lerp(A[2], B[2], k / n)]));
            }
            return out;
        }
        function seg(a3, b3) {
            let A = cc(a3), B = cc(b3);
            if (A[2] < near && B[2] < near) return null;
            if (A[2] < near) A = [A[0] + (B[0] - A[0]) * ((near - A[2]) / (B[2] - A[2])), A[1] + (B[1] - A[1]) * ((near - A[2]) / (B[2] - A[2])), near];
            if (B[2] < near) B = [B[0] + (A[0] - B[0]) * ((near - B[2]) / (A[2] - B[2])), B[1] + (A[1] - B[1]) * ((near - B[2]) / (A[2] - B[2])), near];
            return [proj(A), proj(B)];
        }
        // the ray through a point of the painting, in the world
        const ray = (X, Y) => { const e = (cy - Y) / F, q = (X - cx) / F, s = 1 / Math.hypot(q, 1), d = [q * s, s * Math.sin(e), s * Math.cos(e)]; return [d[0] * rt[0] + d[2] * fw[0], d[1], d[0] * rt[2] + d[2] * fw[2]]; };
        const ground = (X, Y, y0 = 0) => { const w = ray(X, Y), t = (y0 - E[1]) / w[1]; return [E[0] + w[0] * t, y0, E[2] + w[2] * t]; };
        const projAE = (az, el) => { const d = (az - v.yaw) * DEG, e = el * DEG; return proj([Math.cos(e) * Math.sin(d), Math.sin(e), Math.cos(e) * Math.cos(d)]); };
        const domeXY = (X, Y) => { const w = ray(X, Y); return [Math.atan2(w[0], w[2]) / DEG, Math.asin(clamp(w[1], -1, 1)) / DEG]; };
        return { eye: E, fwd: fw, right: rt, up, F, cx, cy, horizon: cy, near, cyl: true, pt, P: Pm, cc, depth, dist: (p) => Math.hypot(p[0] - E[0], p[1] - E[1], p[2] - E[2]), poly, seg, ground, proj: projAE, dome: domeXY, scaleAt: (p) => F / Math.max(1e-3, depth(p)) };
    }
    const azOf = (c, p) => Math.atan2(p[0] - c.eye[0], p[2] - c.eye[2]) / DEG;
    const airy = (c, col, p, k = 1) => (c.night ? (NLIT.has(col) ? col : litN(c, col, [0, 0, 0], p)) : mix(col, Sky.at(azOf(c, p), 0.8), (1 - Math.exp(-c.dist(p) / 640)) * k));
    // (a paint used as it is at dusk, through the night's light at night)
    const nn = (c, col, p) => (c.night ? airy(c, col, p) : col);
    // Designed, not computed: a face is lighter and warmer the more it looks at where the sun
    // went down, and the more it looks away the deeper it goes, into a dusk brown (not a
    // lavender: a pale violet shade is what dates a background to the 2010s; a 90s dusk puts the
    // backs of the houses in a deep warm grey against the sky); then the air takes it.
    const SUNV = [Math.sin(Sky.SUN * DEG) * 0.95, 0.3, Math.cos(Sky.SUN * DEG) * 0.95];
    const DUSK = pc('#4a3b3d');
    function lit(c, col, n, p, vk = 1) {
        if (c.night) return litN(c, col, n, p);
        const k = clamp((n[0] * SUNV[0] + n[1] * SUNV[1] + n[2] * SUNV[2]) * 0.62 + 0.48);
        return airy(c, mix(mix(mul(col, 0.5 + 0.52 * k), DUSK, (1 - k) * 0.42 * vk), T.warm, k * 0.24), p);
    }

    // ------------------------------------------------------------------ the night
    // (the link and verse 2: bars 81–105) The same plan at night, painted as sets/crossing.js
    // paints its night so that the two are one night: every paint at 0.4–0.5 of its value,
    // cooled, an indigo tint over it and a blue-violet haze with distance (a wall turned to where
    // the sun went down keeps a little more, what faces up takes the sky's); the lamps' light on
    // what stands near them (NL); the painting made twice, without its lights and with them, the
    // first put through the crossing's night grade (Crossing.nightGrade: the value onto a ramp of
    // blue-greys, the bright kept as painted) and what the lights add laid over it as light. So a
    // night view needs sets/crossing.js loaded (without it the painting is left ungraded). Only
    // the views marked night use any of this: the dusk views are painted as they always were.
    const XN = () => (typeof Crossing !== 'undefined' && Crossing.nightGrade ? Crossing : null);
    const tgt = (hex) => P.C(typeof CelFilm !== 'undefined' && CelFilm.paint ? CelFilm.paint(hex, 'print') : hex);
    const NIGHT_TINT = pc('#2e3656'), NIGHT_HAZE = pc('#4b5478'), HAZE = 130;
    // the lamps' fluorescent tubes green-white (the crossing's), the windows warm or cool, the
    // drinks machine's cold white-green
    const LAMPC = tgt('#a6b898'), TUBE = tgt('#c0c4a2'), WINW = pc('#ffd796'), WINC = pc('#e6efd6'), POOLC = tgt('#9cb050'), POOLW = tgt('#b4c060');
    const VENDC = pc('#e3f0ec'), VENDL = pc('#dcf5ee');
    let LIGHTS = true;   // false while a night painting is made without its lights
    const NLIT = new WeakSet();
    function litN(c, col, n, p, k = 1) {
        col = P.C(col);
        const d = Math.max(0.5, c.dist(p)), nl = Math.hypot(n[0], n[1], n[2]) || 1, ny = n[1] / nl, tw = (n[0] * SUNV[0] + n[2] * SUNV[2]) / (nl * 0.95);
        const kk = clamp(0.45 * ny + 0.16 * tw - (ny < -0.3 ? 0.3 : 0), -1, 1), hy = clamp(p[1] / 8);
        const v0 = (0.4 + 0.07 * kk + 0.05 * hy + 0.05 * tw + 0.07 * Math.max(0, ny)) * k;
        let v = mix([col[0] * v0 * 0.82, col[1] * v0 * 0.88, col[2] * v0 * 1.12], NIGHT_TINT, 0.36 - 0.06 * kk);
        if (LIGHTS) {
            let lamp = 0, lc = LAMPC, best = 0;
            for (const q of nightLights()) {
                const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], d2 = dx * dx + dy * dy + dz * dz;
                if (d2 > q[3] * q[3] * 6) continue;
                const f = clamp(((n[0] * dx + n[1] * dy + n[2] * dz) / (nl * Math.sqrt(d2) + 1e-6)) * 0.75 + 0.25), e = q[4] * f * Math.exp(-d2 / (q[3] * q[3]));
                if (e > best) { best = e; lc = q[5]; }
                lamp += e;
            }
            if (lamp > 0.01) v = mix(v, mul(mix(col, lc, 0.3), 0.85), clamp(lamp) * 0.6);
        }
        const out = mix(v, NIGHT_HAZE, 0.7 * (1 - Math.exp(-d / HAZE)));
        NLIT.add(out);
        return out;
    }
    // THE NIGHT'S PLAN. What stands only at night (no dusk view sees any of it): the river bends
    // to the right upstream of z −15 (by OFF(z), 64 m from z −125 on), its right bank and the
    // houses on it going with it, and the low ground left between the water and the left bank's
    // levee (y 1.9) holds the town's baseball ground; a lamp on the left crest every 36 m or so
    // upstream of z 20, a flight of steps down to the ground with a lamp at its foot; under the
    // viaduct, a drinks machine against the abutment's landward face, its back to the wall, its
    // front to the path upstream (the path's rail stops short of it).
    const OFF = (z) => 64 * smooth(-15, -125, z), PLAIN = 1.9;
    const xL = (z) => -RIVER + OFF(z), xR = (z) => RIVER + OFF(z);
    const onWater = (x, z) => (z < SHORE ? x > xL(z) && x < xR(z) : z < SHORE + 60 ? Math.abs(x) < RIVER : true);
    const CLAMPS = [-238, -202, -166, -130, -94, -50, -14, 14].map((z) => ({ x: -(CREST.x1 + 0.3), z }));
    const MACH = { x0: -26.9, x1: -25.9, z: 147.0, d: 0.72, h: 1.83, y: CREST.y };
    const STAIR = { z: -201.4, w: 1.6, lamp: [-20.7, PLAIN, -200.2] };
    let NLS = null;
    // the night's lights that light what stands near them: [x, y, z, reach (m), strength, colour]
    function nightLights() {
        if (NLS) return NLS;
        NLS = [];
        for (const L of LINES) {
            if (!L.lamp) continue;
            for (let z = L.z[0], i = 0; z <= L.z[1]; z += L.z[2], i++) if (i % L.lamp === 0) NLS.push([L.x + (L.x < 0 ? 1.3 : -1.3), GROUND + POLE - 4.3, z, 7, 0.9, LAMPC]);
        }
        for (const l of CLAMPS) NLS.push([l.x + 1, CREST.y + 4.5, l.z, 6.5, 0.9, LAMPC]);
        NLS.push([STAIR.lamp[0] + 0.9, PLAIN + 4.3, STAIR.lamp[2], 7, 0.9, LAMPC]);
        NLS.push([(MACH.x0 + MACH.x1) / 2, MACH.y + 1.2, MACH.z - 0.35, 2.6, 1.7, VENDC]);
        for (let i = 0, n = Math.round((2 * RAIL.end) / RAIL.panel); i <= n; i += 2) NLS.push([-RAIL.end + i * RAIL.panel, RAIL.y + 1.2, RAIL.z - RAIL.half - 0.3, 2.2, 0.6, WINW]);
        return NLS;
    }
    // what stands on the right bank upstream goes with the river at night
    let TOWNN = null;
    const townOf = (c) => (c.night ? (TOWNN = TOWNN ?? TOWN.map((b) => (b.x > 0 && b.z < -15 ? { ...b, x: b.x + OFF(b.z) } : b))) : TOWN);
    // the frame the painting covers (the tilt's painting is taller than a frame)
    let FY0 = 0;
    // A polygon cut to the frame's neighbourhood: a corner behind the camera lands millions of
    // units away, and a brush that walks an edge that long never comes back.
    function boxed(pts, m = 400) {
        let out = pts;
        for (const [ax, k, sg] of [[0, -m, 1], [0, W + m, -1], [1, FY0 - m, 1], [1, H + m, -1]]) {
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
    const area = (g, pts, col, o) => P.area(g, boxed(pts), col, o);
    const grade = (g, pts, a, b, cols, o) => P.grade(g, boxed(pts), a, b, cols, o);
    const poly = (g, pts, col, a = 1) => {
        pts = boxed(pts);
        if (pts.length < 3) return;
        P.path(g, pts);
        g.fillStyle = css(col, a);
        g.fill();
    };
    const map = (c, o, U, V) => (u, v) => c.pt([o[0] + U[0] * u + V[0] * v, o[1] + U[1] * u + V[1] * v, o[2] + U[2] * u + V[2] * v]);
    const rect = (q, u0, u1, v0, v1) => [q(u0, v0), q(u1, v0), q(u1, v1), q(u0, v1)];
    const mid = (a, b, u = 0.5) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
    // a ruled line, unless one of its ends is a point behind the camera thrown far off the frame
    const rule = (g, a, b, col, w, o) => { if (Math.abs(a[0]) + Math.abs(a[1]) + Math.abs(b[0]) + Math.abs(b[1]) < 3e4) P.rule(g, a, b, col, w, o); };
    const line = (g, c, a3, b3, col, w, o) => { const s = c.seg(a3, b3); if (s) rule(g, s[0], s[1], col, w, o); };
    const sees = (c, p, n) => (c.eye[0] - p[0]) * n[0] + (c.eye[1] - p[1]) * n[1] + (c.eye[2] - p[2]) * n[2] > 0;
    const inFrame = (c, p, m = 300) => { if (c.depth(p) < 6) return false; const q = c.pt(p); return q[0] > -m && q[0] < W + m && q[1] < H + m * 2; };

    // ------------------------------------------------------------------ the town's buildings
    function build() {
        const out = [], r = P.rng('town/plots');
        for (const side of [-1, 1]) {
            for (let row = 0; row < 15; row++) {
                const xc = 47 + row * 12.5 + (row > 2 ? 3 : 0) + (row > 6 ? 3 : 0);
                for (let z = -170 + r() * 6; z < 276;) {
                    const d = 6.6 + r() * 3, zc = z + d / 2, roll = r(), w = 7.2 + r() * 3.4, fl = r(), ax = r(), wl = r(), rf = r(), dx = (r() - 0.5) * 1.6;
                    z += d + 1.3 + r() * 2.6;
                    if (Math.abs(zc - RAIL.z) < 8.5 || zc + d / 2 > SHORE - 6) continue;
                    if (side < 0 && zc < 0 && xc < 70) continue;                       // the plots under the bank
                    if (side < 0 && Math.hypot(xc + CHIMNEY.x, zc - CHIMNEY.z) < 11) continue; // the bath house's yard
                    if (roll < 0.07) { out.push({ tree: true, x: side * (xc + dx), z: zc, h: 5 + fl * 4, seed: out.length }); continue; }
                    const flat = roll > (zc > RAIL.z ? 0.72 : 0.9), floors = flat ? 3 + Math.floor(fl * 2.6) : fl < 0.86 ? 2 : 1;
                    out.push({ x: side * (xc + dx), z: zc, w, d, flat, floors, hgt: flat ? floors * 3 + 0.7 : floors * 2.8 + 0.4, axis: ax < 0.62 ? 'z' : 'x', wall: Math.floor(wl * T.walls.length), wood: !flat && wl > 0.86, roof: Math.floor(rf * T.roofs.length), seed: out.length });
                }
            }
        }
        // the bath house under its chimney: a long low hall with a big roof
        out.push({ x: CHIMNEY.x - 9, z: CHIMNEY.z, w: 12, d: 11, flat: false, floors: 2, hgt: 6.4, axis: 'x', wall: 4, roof: 3, seed: 9001 });
        for (const b of out) if (!b.tree && !b.flat) b.rise = ((b.axis === 'z' ? b.w : b.d) / 2) * 0.46;
        return out;
    }
    const TOWN = build();

    // how a window's curtains hang (spans of its width), and what they are made of
    const DRAPES = [[], [[0, 0.44]], [[0.56, 1]], [[0, 0.26], [0.74, 1]], [[0, 1]], [[0, 0.5]], [[0.5, 1]]];
    const CURTAIN = ['#f4ede6', '#f1cfd6', '#cfe6d8', '#d3dcf0', '#f3e2b4'].map(pc);
    function opening(g, q, u0, u1, v0, v1, o) {
        poly(g, rect(q, u0, u1, v0, v1), o.on ? mix(T.litDeep, T.lit, 0.45) : mul(o.glass, 0.84));
        if (o.s > 4.5) poly(g, rect(q, u0, u1, lerp(v0, v1, 0.45), v1), o.on ? T.lit : o.glass);   // lighter above: the lamp, or the sky in the glass
        if (o.drape && o.s > 5.5) for (const [a, b] of o.drape.spans) poly(g, rect(q, lerp(u0, u1, a), lerp(u0, u1, b), lerp(v0, v1, 0.03), lerp(v0, v1, 0.97)), o.on ? mix(T.litDeep, o.drape.col, 0.3) : o.drape.col, o.on ? 0.62 : 0.85);
        if (o.s < 9) return;
        const w = clamp(o.s * 0.045, 0.9, 2.3);
        rule(g, q(u0, v1), q(u1, v1), o.frame, w);
        rule(g, q(u0, v0), q(u1, v0), o.frame, w * 1.5);
        rule(g, q(u0, v0), q(u0, v1), o.frame, w);
        rule(g, q(u1, v0), q(u1, v1), o.frame, w);
        rule(g, q((u0 + u1) / 2, v0), q((u0 + u1) / 2, v1), o.frame, w * 0.8);
        if (o.s > 18) {
            rule(g, q(u0, lerp(v0, v1, 0.52)), q(u1, lerp(v0, v1, 0.52)), o.frame, w * 0.6, { alpha: 0.7 });
            if (o.on) poly(g, rect(q, lerp(u0, u1, 0.04), lerp(u0, u1, 0.3), lerp(v0, v1, 0.04), lerp(v0, v1, 0.96)), T.litDeep, 0.55);   // a curtain drawn half across
        }
    }
    // One wall. f: { n, o, U } its outward normal, its bottom-left corner seen from outside and
    // its run. The detail follows s, the wall's size on screen in logical units a metre.
    // (r decides the windows and which are lit, as it always did; x decides the furniture.)
    function wall(g, c, b, f, s) {
        const key = 'w' + b.seed + '/' + f.n[0] + f.n[2], r = P.rng(key), x = P.rng(key + '+'), hgt = b.hgt, len = Math.hypot(f.U[0], f.U[2]);
        const q = map(c, f.o, f.U, [0, hgt, 0]), ctr = [f.o[0] + f.U[0] / 2, f.o[1] + hgt / 2, f.o[2] + f.U[2] / 2];
        // a point u along the wall, y metres up it and out metres off it
        const q3 = (u, y, out = 0) => c.pt([f.o[0] + f.U[0] * u + f.n[0] * out, f.o[1] + y, f.o[2] + f.U[2] * u + f.n[2] * out]);
        const col = lit(c, b.wood ? T.wood[b.seed % 2] : b.flat ? mix(T.walls[b.wall], T.concrete, 0.5) : T.walls[b.wall], f.n, ctr);
        const gable = !b.flat && (b.axis === 'z') === (f.n[2] !== 0);
        const shape = [q(0, 0), q(1, 0), q(1, 1)];
        if (gable) shape.push(q(0.5, 1 + b.rise / hgt));
        shape.push(q(0, 1));
        area(g, shape, col, { seed: key, wob: s > 12 ? 0.6 : 0.25, flat: s < 9, drift: 0.022 });
        if (s < 3.2) return;
        const dark = tone(col, -0.1, 0.12), frame = airy(c, mix(T.frame, col, 0.25), ctr), glass = airy(c, lit(c, T.glass, f.n, ctr), ctr, 0.3), ink = mix(airy(c, T.ink, ctr), col, 0.2);
        const Um = 1 / len, Vm = 1 / hgt, thin = clamp(s * 0.035, 0.7, 1.5), front = f.n[0] === -Math.sign(b.x);
        if (s > 6 && !gable) poly(g, rect(q, 0, 1, 1 - 0.5 / hgt, 1), dark, 0.75);          // the eaves' shade
        if (s > 6 && gable) poly(g, [q(0, 1), q(0.5, 1 + b.rise / hgt), q(1, 1), q(1, 1 - 0.3 * Vm), q(0.5, 1 + (b.rise - 0.42) / hgt), q(0, 1 - 0.3 * Vm)], dark, 0.6);   // the verge's
        if (s > 9) poly(g, rect(q, 0, 1, 0, 0.4 / hgt), tone(col, -0.07), 0.9);            // the footing
        if (b.wood && s > 11) for (let y = 0.5; y < hgt; y += 0.36) rule(g, q(0, y / hgt), q(1, y / hgt), dark, 0.9, { alpha: 0.45 });
        // what the rain leaves: streaks down from the top, the splash along the ground
        if (s > 7 && !gable) for (let k = 0, n = Math.round(len * (b.flat ? 0.8 : 0.4)); k < n; k++) { const us = 0.02 + x() * 0.94, wd = (0.1 + x() * 0.26) * Um, dn = (0.5 + x() * (b.flat ? 2.8 : 1.1)) * Vm; poly(g, rect(q, us, Math.min(1, us + wd), 1 - dn, 1), dark, 0.12 + 0.1 * x()); }
        if (s > 9) for (let k = 0, n = Math.round(len * 0.6); k < n; k++) { const us = x() * 0.92, wd = (0.3 + x() * 0.9) * Um; poly(g, rect(q, us, Math.min(1, us + wd), 0, (0.25 + x() * 0.5) * Vm), dark, 0.2); }
        if (b.flat && s > 5) for (let fl = 1; fl < b.floors; fl++) rule(g, q(0, fl * 3 * Vm), q(1, fl * 3 * Vm), dark, clamp(s * 0.05, 0.8, 1.8), { alpha: 0.5 });   // the floors' slabs
        const fh = b.flat ? 3 : 2.8, nx = Math.max(1, Math.round(len / (b.flat ? 2.7 : 3.2))), isLit = b.flat ? 0.34 : 0.3;
        for (let fl = 0; fl < b.floors; fl++) {
            const balcony = fl > 0 && (b.flat ? f.n[2] !== 0 || r() < 0.5 : r() < 0.4) && s > 5;
            for (let i = 0; i < nx; i++) {
                const skip = r() < (b.flat ? 0.06 : 0.2), j0 = r() * 0.08, j1 = r() * 0.08, tall = fl === 0 && r() < 0.34, on0 = r() < isLit, sw = r(), turns = !on0 && sw < 0.1 && s > 6.5, on = on0 || (turns && c.litAll);
                const cv = x(), ck = x(), sb = x();
                if (skip) continue;
                const u0 = (i + 0.17 + j0) / nx, u1 = (i + 0.83 - j1) / nx, v0 = (fl * fh + (tall || balcony ? 0.22 : 0.95)) / hgt, v1 = (fl * fh + 2.12) / hgt;
                opening(g, q, u0, u1, v0, v1, { on, glass, frame, s, drape: { spans: DRAPES[Math.floor(cv * DRAPES.length)], col: airy(c, mix(CURTAIN[Math.floor(ck * CURTAIN.length)], glass, 0.28), ctr) } });
                if (turns && !c.litAll) c.switches.push({ quad: rect(q, u0 - 0.02, u1 + 0.02, v0 - 0.02, v1 + 0.02), at: sw / 0.1, part: c.part });
                if (s > 9 && !balcony && !tall) {   // the sill, and the stains that run from its ends
                    rule(g, q(u0 - 0.1 * Um, v0), q(u1 + 0.1 * Um, v0), frame, clamp(s * 0.07, 1, 3.2));
                    for (const us of [u0 - 0.1 * Um, u1 + 0.02 * Um]) poly(g, rect(q, us, us + 0.09 * Um, v0 - (0.35 + sb * 0.6) * Vm, v0 - 0.04 * Vm), dark, 0.3);
                }
                if (!b.flat && s > 9 && !balcony && !tall && sb < 0.45) {   // the box the storm shutters slide into
                    const a0 = u0 - 0.5 * Um, a1 = u0 - 0.04 * Um;
                    poly(g, rect(q, a0, a1, v0, v1), mix(frame, col, 0.5));
                    for (let k = 1; k < 4; k++) rule(g, q(lerp(a0, a1, k / 4), v0), q(lerp(a0, a1, k / 4), v1), dark, thin * 0.8, { alpha: 0.5 });
                }
                if (!b.flat && tall && s > 6) {   // a door: its leaf, its step, a little tiled roof over it
                    poly(g, rect(q, u0 - 0.12 * Um, u1 + 0.12 * Um, 0, 0.2 * Vm), tone(col, 0.07, -0.04));
                    if (ck < 0.55) {
                        poly(g, rect(q, u0, lerp(u0, u1, 0.5), v0, v1), mix(T.wood[1], col, 0.25));
                        if (s > 10) poly(g, rect(q, lerp(u0, u1, 0.1), lerp(u0, u1, 0.4), lerp(v0, v1, 0.55), lerp(v0, v1, 0.88)), on ? T.lit : glass);
                    }
                    const ya = 2.5, yb = 2.24, o = 0.62, a0 = u0 - 0.2 * Um, a1 = u1 + 0.2 * Um, rc = lit(c, T.roofs[b.roof], [f.n[0] * 0.4, 0.9, f.n[2] * 0.4], ctr);
                    poly(g, [q3(a0, ya), q3(a1, ya), q3(a1, yb, o), q3(a0, yb, o)], rc);
                    if (s > 12) for (let k = 1, n = Math.round(((a1 - a0) * len) / 0.3); k < n; k++) rule(g, q3(lerp(a0, a1, k / n), ya), q3(lerp(a0, a1, k / n), yb, o), tone(rc, -0.09, 0.1), thin * 0.8, { alpha: 0.5 });
                    rule(g, q3(a0, yb, o), q3(a1, yb, o), mix(tone(rc, 0.08), T.frame, 0.3), clamp(s * 0.07, 1, 2.6));
                }
                if (s > 13 && !balcony && r() < 0.3) {   // the air conditioner's box under the window
                    const a0 = lerp(u0, u1, 0.15), a1 = a0 + 0.8 / len, y0 = (fl * fh + 0.12) / hgt, y1 = y0 + 0.55 / hgt;
                    poly(g, rect(q, a0, a1, y0, y1), mix(frame, col, 0.3));
                    P.dab(g, ...mid(q(a0, y0), q(a1, y1), 0.45), s * 0.36, s * 0.36, 0, ink, { alpha: 0.5 });
                }
            }
            if (balcony) {   // a rail or a parapet across the floor, and the washing above it
                const y0 = (fl * fh + 0.1) / hgt, y1 = (fl * fh + 1.05) / hgt, u0 = b.flat ? 0.02 : 0.08 + r() * 0.2, u1 = b.flat ? 0.98 : u0 + 0.5 + r() * 0.3;
                if (b.flat) poly(g, rect(q, u0, u1, y0, y1), tone(col, 0.03, -0.05));
                else if (s > 9) for (let u = u0; u <= u1 + 1e-6; u += 0.16 / len) rule(g, q(u, y0), q(u, y1), frame, clamp(s * 0.03, 0.7, 1.4), { alpha: 0.85 });
                rule(g, q(u0, y1), q(u1, y1), frame, clamp(s * 0.07, 1, 2.6));
                rule(g, q(u0, y0), q(u1, y0), dark, clamp(s * 0.06, 1, 2.2));
                if (b.flat && s > 6) {   // the shade of the slab above, the screens between one flat's and the next
                    poly(g, rect(q, u0, u1, (fl * fh + 2.6) * Vm, (fl * fh + 2.95) * Vm), dark, 0.5);
                    for (let i = 0; i <= nx; i++) rule(g, q(clamp(i / nx, u0, u1), y0), q(clamp(i / nx, u0, u1), (fl * fh + 2.95) * Vm), frame, clamp(s * 0.06, 0.9, 2.4), { alpha: 0.85 });
                }
                if (s > 8 && r() < 0.7) {
                    const yl = (fl * fh + 1.95) / hgt, n = 2 + Math.floor(r() * 4), a0 = lerp(u0, u1, 0.1 + r() * 0.2);
                    rule(g, q(a0 - 0.15 / len, yl), q(a0 + (n * 0.62) / len, yl), ink, clamp(s * 0.03, 0.7, 1.3));
                    for (let k = 0; k < n; k++) {
                        const ua = a0 + (k * 0.6) / len, wd = (0.3 + r() * 0.22) / len, dr = (0.5 + r() * 0.5) / hgt;
                        poly(g, rect(q, ua, ua + wd, yl - dr, yl), airy(c, mul(T.cloth[Math.floor(r() * T.cloth.length)], 0.93), ctr));
                    }
                }
                for (let i = 0; i < nx; i++) {   // bedding aired over the rail
                    const fa = x(), fb = x(), fc = x(), ua = Math.max(u0, Math.min(u1 - 1.3 * Um, (i + 0.12 + fb * 0.4) / nx)), wd = 1.25 * Um;
                    if (s < 6 || fa > 0.32 || ua + wd > u1) continue;
                    const fcol = airy(c, mix(T.cloth[Math.floor(fc * T.cloth.length)], T.frame, 0.5), ctr);
                    poly(g, rect(q, ua, ua + wd, y1 - 0.8 * Vm, y1 + 0.07 * Vm), fcol);
                    poly(g, rect(q, ua, ua + wd, y1 - 0.8 * Vm, y1 - 0.62 * Vm), tone(fcol, -0.09, 0.08));
                    if (s > 7) { rule(g, q(ua + wd * 0.5, y1 - 0.8 * Vm), q(ua + wd * 0.5, y1 + 0.07 * Vm), tone(fcol, -0.1, 0.08), thin * 0.8, { alpha: 0.6 }); rule(g, q(ua, y1 + 0.07 * Vm), q(ua + wd, y1 + 0.07 * Vm), tone(fcol, 0.06), thin); }
                }
            }
        }
        if (s > 10 && !gable) rule(g, q(0.03, 0), q(0.03, 1), ink, clamp(s * 0.05, 0.9, 2), { alpha: 0.7 });   // the downpipe
        if (s > 6 && b.flat) { rule(g, q(0.975, 0), q(0.975, 1), ink, clamp(s * 0.05, 0.8, 2), { alpha: 0.6 }); if (s > 10) for (let y = 1.4; y < hgt; y += 3) rule(g, q(0.965, y * Vm), q(0.985, y * Vm), ink, clamp(s * 0.07, 1, 2.4), { alpha: 0.7 }); }
        if (gable && s > 9) {   // the vent under the ridge
            const vy = 1 + (b.rise * 0.45) / hgt;
            poly(g, rect(q, 0.5 - 0.32 * Um, 0.5 + 0.32 * Um, vy - 0.24 * Vm, vy + 0.24 * Vm), mix(frame, col, 0.35));
            for (const k of [-0.12, 0, 0.12]) rule(g, q(0.5 - 0.26 * Um, vy + k * Vm), q(0.5 + 0.26 * Um, vy + k * Vm), dark, thin, { alpha: 0.7 });
        }
        if (!b.flat && !gable && s > 10) {   // the meter's box and its conduit up to the eaves
            const mu = 0.93 - 0.4 * Um;
            poly(g, rect(q, mu, mu + 0.4 * Um, 1.15 * Vm, 1.7 * Vm), mix(frame, col, 0.3));
            rule(g, q(mu + 0.2 * Um, 1.7 * Vm), q(mu + 0.2 * Um, 1), ink, thin, { alpha: 0.5 });
        }
        const gas = x(), dish = x();
        if (!b.flat && gable && s > 8 && gas < 0.6) for (const k of [0, 1]) {   // gas bottles against the side wall
            const u = 0.08 + k * 0.38 * Um, a = q3(u, 0, 0.24), t = q3(u, 1.12, 0.24), gc = lit(c, mix(T.frame, T.violet, 0.3), f.n, ctr);
            strokeOf(g, [a, t], tone(gc, -0.06, 0.06), s * 0.36);              // a cylinder standing: its side, its domed top, the valve
            P.dab(g, t[0], t[1], s * 0.36, s * 0.3, 0, tone(gc, 0.05), { seed: k });
            P.dab(g, t[0], t[1] - s * 0.05, s * 0.13, s * 0.12, 0, mix(gc, T.ink, 0.55), { seed: k + 2 });
        }
        if (!b.flat && !gable && s > 7 && dish < 0.3 && b.floors > 1) {   // a dish for the satellite, on its arm
            const d = q3(0.94, fh + 1.5, 0.5), a = q3(0.94, fh + 1.1, 0);
            rule(g, a, d, ink, thin * 1.2);
            P.dab(g, d[0], d[1], s * 0.62, s * 0.56, -0.3, airy(c, mix(T.frame, T.violet, 0.12), ctr), { seed: 5 });
            P.dab(g, d[0] + s * 0.04, d[1] + s * 0.03, s * 0.34, s * 0.3, -0.3, airy(c, mix(T.frame, T.violet, 0.3), ctr), { seed: 6 });
        }
        if (b.flat && front && s > 5) {   // the way in: glass doors on a lit hall, a slab out over them
            const ue = 0.5, hw = 1.3 * Um, a0 = ue - hw * 1.35, a1 = ue + hw * 1.35, above = c.eye[1] > f.o[1] + 2.6;
            poly(g, rect(q, a0, a1, 0, 2.8 * Vm), col);
            poly(g, rect(q, ue - hw, ue + hw, 0.16 * Vm, 2.25 * Vm), mul(glass, 0.82));
            poly(g, rect(q, ue - hw * 0.55, ue + hw * 0.55, 0.16 * Vm, 2.25 * Vm), mix(T.litDeep, T.lit, 0.55), 0.9);
            if (s > 8) for (const u of [ue - hw, ue - hw * 0.55, ue, ue + hw * 0.55, ue + hw]) rule(g, q(u, 0.16 * Vm), q(u, 2.25 * Vm), frame, clamp(s * 0.05, 0.9, 2.2));
            poly(g, rect(q, a0, a1, 0, 0.16 * Vm), tone(col, 0.08, -0.04));
            poly(g, rect(q, a0, a1, 2.25 * Vm, 2.55 * Vm), dark, 0.7);
            poly(g, [q3(a0, 2.6), q3(a1, 2.6), q3(a1, 2.6, 1.3), q3(a0, 2.6, 1.3)], above ? lit(c, T.concrete, [0, 1, 0], ctr) : tone(col, -0.14, 0.12));
            poly(g, [q3(a0, 2.6, 1.3), q3(a1, 2.6, 1.3), q3(a1, 2.36, 1.3), q3(a0, 2.36, 1.3)], tone(col, 0.05));
        }
        if (s > 5 && f.sign) {   // a shop: its striped awning out over the pavement
            const sc = f.sign[1] === 3 ? 0 : f.sign[1], ya = 2.5, yb = 2.1, o = 1.05, a0 = 0.05, a1 = 0.95, n = Math.max(4, Math.round((len * 0.9) / 0.55)), up = [f.n[0] * 0.4, 0.9, f.n[2] * 0.4];
            for (let k = 0; k < n; k++) poly(g, [q3(lerp(a0, a1, k / n), ya), q3(lerp(a0, a1, (k + 1) / n) + 0.002, ya), q3(lerp(a0, a1, (k + 1) / n) + 0.002, yb, o), q3(lerp(a0, a1, k / n), yb, o)], lit(c, k % 2 ? T.sign[3] : T.sign[sc], up, ctr));
            poly(g, [q3(a0, yb, o), q3(a1, yb, o), q3(a1, yb - 0.24, o), q3(a0, yb - 0.24, o)], lit(c, mix(T.sign[sc], T.ink, 0.12), f.n, ctr));
        }
        if (s > 7 && f.sign) {   // a shop's sign across the wall, lettered by hand
            const [txt, sc, ic] = f.sign, y0 = Math.min(0.78, 2.5 / hgt), y1 = y0 + 0.78 / hgt, n = [...txt].length, cu = Math.min(0.8 / n, 0.72 / len), ua = 0.5 - (n * cu) / 2;
            poly(g, rect(q, 0.07, 0.93, y0, y1), airy(c, T.sign[sc], ctr));
            const cell = (i) => { const o = q(ua + i * cu, y1 - 0.08 / hgt), e = q(ua + (i + 1) * cu, y1 - 0.08 / hgt), d = q(ua + i * cu, y0 + 0.08 / hgt); return { o, u: [e[0] - o[0], e[1] - o[1]], v: [d[0] - o[0], d[1] - o[1]] }; };
            P.letter(g, txt, cell, { col: airy(c, T.sign[ic], ctr), w: clamp(s * 0.075, 1, 3.2) });
        }
    }
    // One plane of a tiled roof: o its eaves' corner, U along the eaves, V up the fall line to the ridge.
    function roofPlane(g, c, b, pl, s) {
        const q = map(c, pl.o, pl.U, pl.V), ctr = [pl.o[0] + (pl.U[0] + pl.V[0]) / 2, pl.o[1] + pl.V[1] / 2, pl.o[2] + (pl.U[2] + pl.V[2]) / 2];
        const col = lit(c, T.roofs[b.roof], pl.n, ctr), a0 = q(0.5, 0), a1 = q(0.5, 1), key = 'r' + b.seed + '/' + Math.round(pl.n[0] * 3) + Math.round(pl.n[2] * 3);
        area(g, rect(q, 0, 1, 0, 1), col, { seed: key, dir: Math.atan2(a1[1] - a0[1], a1[0] - a0[0]), drift: 0.035, flat: s < 8, wob: s > 12 ? 0.5 : 0.2 });
        if (s < 5) return;
        const ul = Math.hypot(pl.U[0], pl.U[2]), vl = Math.hypot(pl.V[0], pl.V[1], pl.V[2]), dk = tone(col, -0.09, 0.1), lt = tone(col, 0.07, -0.05);
        // the tiles: ribs down the fall line, courses across it
        const n = Math.round(ul / (s > 21 ? 0.28 : s > 12 ? 0.56 : 1.12)), w = clamp(s * 0.035, 0.7, 1.6);
        for (let i = 1; i < n; i++) rule(g, q(i / n, 0.015), q(i / n, 0.985), i % 2 ? dk : lt, w, { alpha: i % 2 ? 0.72 : 0.52, seed: key + i });
        if (s > 9) { const m = Math.round(vl / (s > 21 ? 0.32 : 0.8)); for (let j = 1; j < m; j++) rule(g, q(0, j / m), q(1, j / m), dk, w * 0.9, { alpha: 0.4, seed: key + 'c' + j }); }
        // patches where tiles were replaced
        if (s > 12) { const r = P.rng(key + 'p'); for (let k = 0; k < 3; k++) { const u = r() * 0.8, v = r() * 0.75; poly(g, rect(q, u, u + 0.06 + r() * 0.1, v, v + 0.1 + r() * 0.12), k % 2 ? lt : dk, 0.35); } }
        if (s > 7) {   // weather: tiles replaced one by one, the rain's tracks down from the ridge, the ridge's shade
            const r = P.rng(key + 'w');
            for (let k = 0, nk = Math.round(ul * vl * 0.22); k < nk; k++) { const u = Math.floor(r() * n) / n, v = r() * 0.9, wd = (1 + Math.floor(r() * 2)) / n; poly(g, rect(q, u, Math.min(1, u + wd), v, Math.min(1, v + (0.3 + r() * 0.5) / vl)), r() < 0.5 ? lt : dk, 0.2 + r() * 0.2); }
            for (let k = 0, nk = Math.round(ul * 0.5); k < nk; k++) { const u = r() * 0.96; poly(g, rect(q, u, u + (0.12 + r() * 0.3) / ul, 1 - (0.25 + r() * 0.6), 1), dk, 0.14); }
            poly(g, rect(q, 0, 1, 1 - 0.34 / vl, 1), dk, 0.4);
        }
        const p3 = (u, v, up = 0) => [pl.o[0] + pl.U[0] * u + pl.V[0] * v, pl.o[1] + pl.V[1] * v + up, pl.o[2] + pl.U[2] * u + pl.V[2] * v];
        if (s > 6 && b.seed % 5 === 2) {   // a skylight
            const u0 = 0.56, u1 = u0 + 1.1 / ul, v0 = 0.36, v1 = v0 + 1.0 / vl;
            poly(g, rect(q, u0 - 0.1 / ul, u1 + 0.1 / ul, v0 - 0.1 / vl, v1 + 0.1 / vl), mix(T.frame, col, 0.35));
            poly(g, rect(q, u0, u1, v0, v1), mix(T.glass, col, 0.2));
            poly(g, rect(q, u0, lerp(u0, u1, 0.45), lerp(v0, v1, 0.4), v1), mix(T.glass, T.glint, 0.4), 0.7);
        }
        if (s > 6 && b.seed % 5 === 3 && pl.n[0] + pl.n[2] < 0.2) {   // the stove's flue with its cap
            const a = p3(0.7, 0.55), fc = airy(c, mix(T.frame, T.violet, 0.35), a), top = [a[0], a[1] + 1.1, a[2]], w = clamp(s * 0.14, 1, 4);
            line(g, c, a, top, fc, w, { taper: false });
            line(g, c, [top[0] - 0.28, top[1], top[2]], [top[0] + 0.28, top[1], top[2]], fc, w, { taper: false });
            for (const dx of [-0.28, 0.28]) line(g, c, [top[0] + dx, top[1] - 0.22, top[2]], [top[0] + dx, top[1] + 0.22, top[2]], fc, w * 0.9, { taper: false });
        }
        rule(g, q(0, 0), q(1, 0), mix(lt, T.frame, 0.35), clamp(s * 0.09, 1, 3));             // the eaves' tile ends catch the sky
        rule(g, q(0, 0), q(0, 1), lt, clamp(s * 0.06, 0.9, 2.2));
        rule(g, q(1, 0), q(1, 1), lt, clamp(s * 0.06, 0.9, 2.2));
        // a solar water heater on a slope that looks at the sun: its dark glass and its tank
        if (s > 8 && pl.n[2] + pl.n[0] > 0.2 && b.seed % 4 === 1) {
            const u0 = 0.3, u1 = u0 + 2 / ul, v0 = 0.28, v1 = v0 + 1.25 / vl;
            poly(g, rect(q, u0, u1, v0, v1), mix(T.ink, col, 0.25));
            poly(g, rect(q, u0 + 0.1 / ul, u1 - 0.1 / ul, v0 + 0.08 / vl, lerp(v0, v1, 0.5)), mix(T.glass, col, 0.3), 0.8);
            rule(g, q(u0, v1), q(u1, v1), mix(T.frame, col, 0.2), clamp(s * 0.3, 1.5, 9), { taper: false });
        }
    }
    // A TV aerial: a mast and a yagi. Every aerial in town points at the same transmitter.
    const AER = [Math.sin(-128 * DEG), 0, Math.cos(-128 * DEG)], AERP = [AER[2], 0, -AER[0]];
    function aerial(g, c, p, hgt, s, seed) {
        const top = [p[0], p[1] + hgt, p[2]], col = airy(c, T.ink, top), w = clamp(s * 0.035, 0.8, 1.7);
        line(g, c, p, top, col, w * 1.2, { taper: false });
        const at = (k, dy = 0) => [top[0] + AER[0] * k, top[1] + dy, top[2] + AER[2] * k];
        line(g, c, at(-0.55, -0.15), at(0.85, -0.15), col, w, { taper: false });
        for (let i = 0; i < 7; i++) { const k = -0.5 + i * 0.22, hl = 0.52 - i * 0.045, a = at(k, -0.15); line(g, c, [a[0] - AERP[0] * hl, a[1], a[2] - AERP[2] * hl], [a[0] + AERP[0] * hl, a[1], a[2] + AERP[2] * hl], col, w * 0.8, { taper: false }); }
        if (seed % 3 === 0) { line(g, c, at(-0.4, -0.9), at(0.4, -0.9), col, w, { taper: false }); for (let i = 0; i < 3; i++) { const a = at(-0.35 + i * 0.35, -0.9); line(g, c, [a[0] - AERP[0] * 0.8, a[1], a[2] - AERP[2] * 0.8], [a[0] + AERP[0] * 0.8, a[1], a[2] + AERP[2] * 0.8], col, w * 0.8, { taper: false }); } }
    }
    // An upright sign in the plane that looks up the river at us: p its top corner at the wall
    // (or the pole), dir which way it stands out, w its width, the glyphs stacked down it.
    function plaque(g, c, p, dir, w, txt, bg, fg, s) {
        const n = [...txt].length, ch = w * 1.05, h = n * ch + 0.3, x0 = Math.min(p[0], p[0] + dir * w), q = (u, v) => c.pt([x0 + u * w, p[1] - v * h, p[2]]);
        const col = lit(c, bg, [0, 0, -1], p);
        for (const v of [0.12, 0.88]) line(g, c, [p[0] - dir * 0.05, p[1] - v * h, p[2]], [p[0] + dir * 0.2, p[1] - v * h, p[2]], airy(c, T.ink, p), clamp(s * 0.06, 0.8, 2), { taper: false });
        poly(g, [q(0, 0), q(1, 0), q(1, 1), q(0, 1)], col);
        if (s > 5) {
            const cell = (i) => { const o = q(0.14, (0.15 + i * ch) / h), e = q(0.86, (0.15 + i * ch) / h), d = q(0.14, (0.15 + (i + 0.9) * ch) / h); return { o, u: [e[0] - o[0], e[1] - o[1]], v: [d[0] - o[0], d[1] - o[1]] }; };
            P.letter(g, txt, cell, { col: airy(c, fg, p), w: clamp(s * w * 0.09, 0.9, 3.4), vertical: true });
        }
        for (const [u0, v0, u1, v1] of [[0, 0, 1, 0], [1, 0, 1, 1], [1, 1, 0, 1], [0, 1, 0, 0]]) rule(g, q(u0, v0), q(u1, v1), tone(col, -0.12, 0.1), clamp(s * 0.04, 0.7, 1.6));
    }
    // What a house keeps on the side we see of it: a wall of blocks with shrubs over it, a hedge,
    // the washing on its poles, a shed and a bicycle, a young tree and its pots; the flats, their
    // bicycles in a row.
    // a shrub, or a bough of a small tree: its dark mass, the body of its green, leaves in the light on top
    function bush(g, c, p3, R, seed) {
        const p = c.pt(p3), s = c.scaleAt(p3) * R, r = P.rng('bush' + seed), dk = airy(c, mix(T.leafDark, T.violet, 0.25), p3), md = airy(c, T.leaf, p3), lt = airy(c, T.leafLit, p3);
        P.dab(g, p[0], p[1], s * 2, s * 1.5, r() * 3, dk, { seed });
        for (let k = 0; k < 6; k++) { const a = (k / 6) * 6.283 + r(); P.dab(g, p[0] + Math.cos(a) * s * 0.8, p[1] + Math.sin(a) * s * 0.55, s * (0.5 + r() * 0.3), s * (0.4 + r() * 0.25), r() * 3, dk, { seed: seed * 7 + k }); }
        for (let k = 0; k < 5; k++) P.dab(g, p[0] + (r() - 0.45) * s * 1.3, p[1] - s * (0.1 + r() * 0.5), s * (0.5 + r() * 0.3), s * (0.36 + r() * 0.2), r() * 3, md, { seed: seed * 11 + k });
        if (s > 5) for (let k = 0; k < 6; k++) P.dab(g, p[0] + (r() - 0.4) * s * 1.2, p[1] - s * (0.35 + r() * 0.4), s * (0.2 + r() * 0.14), s * (0.13 + r() * 0.09), -0.4 + r() * 0.5, lt, { alpha: 0.9, seed: seed * 13 + k });
    }
    function yard(g, c, b) {
        const hw = b.w / 2, z = b.z - b.d / 2 - 0.75, ctr = [b.x, GROUND + 1, z];
        if (c.depth(ctr) < 8 || !inFrame(c, ctr, 200)) return;
        const s = c.scaleAt(ctr);
        if (s < 4.5) return;
        const r = P.rng('yd' + b.seed), kind = b.flat ? 5 : b.seed % 5, x0 = b.x - hw, ink = airy(c, T.ink, ctr), lw = clamp(s * 0.05, 0.8, 1.8), L = b.w - 0.4;
        const leaf = (p3, k, i) => { const p = c.pt(p3); P.dab(g, p[0], p[1], s * (0.5 + 0.4 * r()) * k, s * (0.4 + 0.3 * r()) * k, r() * 3, airy(c, [T.leafDark, T.leaf, T.leafLit][i % 3], ctr), { seed: i }); };
        const q = map(c, [x0 + 0.2, GROUND, z], [L, 0, 0], [0, 1, 0]);   // u along the plot, v metres up
        if (kind === 0) {
            for (let i = 0, n = 2 + Math.floor(r() * 3); i < n; i++) bush(g, c, [x0 + 0.9 + r() * (b.w - 1.8), GROUND + 1.05 + r() * 0.3, z + 0.55], 0.6 + r() * 0.3, b.seed * 5 + i);
            const col = lit(c, T.concrete, [0, 0, -1], ctr), dk = tone(col, -0.1, 0.08);
            poly(g, rect(q, 0, 1, 0, 1.25), col);
            if (s > 9) { for (const v of [0.42, 0.84]) rule(g, q(0, v), q(1, v), dk, lw * 0.7, { alpha: 0.5 }); for (let u = 0.9; u < L; u += 0.9) rule(g, q(u / L, 0), q(u / L, 1.25), dk, lw * 0.6, { alpha: 0.35 }); }
            for (let k = 0; k < 5; k++) { const u = r() * 0.95; poly(g, rect(q, u, u + (0.15 + r() * 0.3) / L, 1.25 - 0.3 - r() * 0.7, 1.25), dk, 0.25); }
            rule(g, q(0, 1.25), q(1, 1.25), tone(col, 0.09), clamp(s * 0.1, 1, 3.2), { taper: false });
        } else if (kind === 1) {
            poly(g, rect(q, 0, 1, 0, 1.3), mix(airy(c, T.leafDark, ctr), T.violet, 0.22));
            for (let i = 0, n = Math.round(b.w * 6); i < n; i++) leaf([x0 + 0.3 + r() * (b.w - 0.6), GROUND + 0.15 + r() ** 0.6 * 1.3, z], 0.62, i);
        } else if (kind === 2) {
            const xa = x0 + 0.8 + r() * 1.2, xb = Math.min(xa + 3.8, b.x + hw - 0.5), pole = airy(c, mix(T.frame, T.violet, 0.3), ctr);
            for (const x of [xa, xb]) { line(g, c, [x, GROUND, z], [x, GROUND + 2.15, z], pole, lw * 1.3, { taper: false }); line(g, c, [x, GROUND + 2.05, z - 0.3], [x, GROUND + 2.05, z + 0.3], pole, lw, { taper: false }); }
            line(g, c, [xa - 0.2, GROUND + 1.95, z], [xb + 0.2, GROUND + 1.95, z], ink, lw * 0.8, { taper: false });
            for (let x = xa + 0.2; x < xb - 0.6;) { const wd = 0.35 + r() * 0.75, dr = 0.5 + r() * 0.85, cc = airy(c, mix(T.cloth[Math.floor(r() * T.cloth.length)], T.frame, 0.35), ctr); poly(g, [[x, GROUND + 1.95, z], [x + wd, GROUND + 1.95, z], [x + wd, GROUND + 1.95 - dr, z], [x, GROUND + 1.95 - dr, z]].map((p) => c.pt(p)), cc); if (s > 10) rule(g, c.pt([x, GROUND + 1.95 - dr, z]), c.pt([x + wd, GROUND + 1.95 - dr, z]), tone(cc, -0.12, 0.1), lw * 0.7); x += wd + 0.1; }
        } else if (kind === 3) {
            const sc = pc(['#b9c4c0', '#c9b7a8'][b.seed % 2]);
            solid(g, c, [x0 + 1.3, GROUND, z + 0.1], 1.9, 1.0, 1.9, sc, (qq, n, ss) => { if (ss > 8) for (let k = 1; k < 8; k++) rule(g, qq(k / 8, 0.04), qq(k / 8, 0.96), tone(lit(c, sc, n, ctr), -0.1, 0.08), 0.9, { alpha: 0.45 }); if (n[2]) for (const u of [0.5]) rule(g, qq(u, 0.04), qq(u, 0.9), ink, lw * 0.8, { alpha: 0.7 }); });
            bike(g, c, [Math.min(x0 + 4, b.x + hw - 1), GROUND, z], 1.5708, T.sign[b.seed % 2]);
        } else if (kind === 4) {
            const tx = x0 + 1.2 + r() * (b.w - 2.4), hgt = 2.6 + r() * 1.2;
            line(g, c, [tx, GROUND, z], [tx + 0.1, GROUND + hgt * 0.7, z], airy(c, mix(T.ink, T.wood[0], 0.5), ctr), Math.max(1, s * 0.12), { taper: false });
            for (let i = 0; i < 3; i++) bush(g, c, [tx + (i - 1) * 0.7 + (r() - 0.5) * 0.4, GROUND + hgt * (0.72 + (i % 2) * 0.2), z], 0.7 + r() * 0.3, b.seed * 5 + i);
            for (let k = 0; k < 3; k++) planter(g, c, [x0 + 0.8 + ((k * 1.9 + r()) % (b.w - 1.6)), GROUND, z - 0.1], 0.4, b.seed * 3 + k);
        } else {
            for (let k = 0, n = 2 + Math.floor(r() * 3); k < n; k++) bike(g, c, [x0 + 1.2 + k * 2, GROUND, z + (k % 2) * 0.3], 1.5708 + (r() - 0.5) * 0.3, [T.sign[0], T.sign[1], pc('#e9e2ee')][k % 3]);
            solid(g, c, [b.x + hw - 0.9, GROUND, z], 1.2, 0.7, 1.0, pc('#9fb7c9'));   // the bins
        }
    }
    const FLATS = ['コーポ', 'ハイツ', 'メゾン', 'ビラ'];
    const SIGNS = [['クスリ', 3, 0], ['カメラ', 1, 3], ['パン', 2, 0], ['タバコ', 0, 3], ['コーヒー', 3, 1], ['サケ', 1, 2]];
    const ROOFSIGNS = [['サウナ', 1, 3], ['ホテル', 0, 3], ['カラオケ', 2, 0], ['ヤキニク', 3, 0], ['ボウリング', 1, 2]];
    function building(g, c, b) {
        const ctr = [b.x, GROUND + b.hgt / 2, b.z];
        if (!inFrame(c, ctr)) return;
        const s = c.scaleAt(ctr), hw = b.w / 2, hd = b.d / 2, river = -Math.sign(b.x);
        house(g, c, b);
        if (c.depth([b.x, GROUND, b.z - hd - 1]) < 8) return;
        yard(g, c, b);
        // a block of flats' name down a sign that stands out from its corner; a shop's banner on a pole
        if (b.flat && s > 4.5) plaque(g, c, [b.x + river * hw, GROUND + b.hgt - 0.9, b.z - hd + 0.45], river, 0.85, FLATS[b.seed % FLATS.length], T.sign[3], T.sign[b.seed % 2], s);
        if (!b.flat && Math.abs(b.x) < 52 && b.seed % 3 === 0 && s > 6) {
            const sg = SIGNS[b.seed % SIGNS.length], px = b.x + river * (hw + 1.15), pz = b.z + hd - 0.6;
            line(g, c, [px, GROUND, pz], [px, GROUND + 3.2, pz], airy(c, T.frame, ctr), clamp(s * 0.05, 0.9, 2), { taper: false });
            plaque(g, c, [px, GROUND + 3.1, pz], river, 0.5, sg[0], T.sign[sg[1]], T.sign[sg[2]], s);
            for (let k = 0; k < 3; k++) solid(g, c, [b.x + river * (hw + 0.5), GROUND + (k === 2 ? 0.34 : 0), b.z - hd + 0.9 + (k % 2) * 0.62], 0.5, 0.56, 0.34, [pc('#e8c58a'), pc('#8fb3c9'), pc('#e8c58a')][k]);
        }
    }
    function house(g, c, b) {
        const y0 = GROUND, hw = b.w / 2, hd = b.d / 2, ctr = [b.x, y0 + b.hgt / 2, b.z];
        const s = c.scaleAt(ctr);
        const faces = [
            { n: [0, 0, -1], o: [b.x - hw, y0, b.z - hd], U: [b.w, 0, 0] },
            { n: [0, 0, 1], o: [b.x + hw, y0, b.z + hd], U: [-b.w, 0, 0] },
            { n: [-1, 0, 0], o: [b.x - hw, y0, b.z + hd], U: [0, 0, -b.d] },
            { n: [1, 0, 0], o: [b.x + hw, y0, b.z - hd], U: [0, 0, b.d] },
        ];
        // the shops are on the foot road and look at the bank
        if (Math.abs(b.x) < 52 && b.seed % 3 === 0) faces[b.x < 0 ? 3 : 2].sign = SIGNS[b.seed % SIGNS.length];
        for (const f of faces) if (sees(c, [f.o[0] + f.U[0] / 2, y0 + b.hgt / 2, f.o[2] + f.U[2] / 2], f.n)) wall(g, c, b, f, s);
        const top = y0 + b.hgt;
        if (b.flat) {
            const x = P.rng('fx' + b.seed), ink = airy(c, T.ink, ctr), lw = clamp(s * 0.05, 0.8, 1.6), steelc = airy(c, mix(T.frame, T.violet, 0.3), ctr), river = -Math.sign(b.x);
            if (c.eye[1] > top) {   // the roof from above: a parapet's rim round a slab, its joints, where the water stands
                const q = map(c, [b.x - hw, top, b.z - hd], [b.w, 0, 0], [0, 0, b.d]), col = lit(c, T.concrete, [0, 1, 0], [b.x, top, b.z]);
                area(g, rect(q, 0, 1, 0, 1), tone(col, -0.05), { seed: 'ft' + b.seed, flat: s < 8 });
                if (s > 6) { for (let u = 2.5; u < b.w; u += 2.5) rule(g, q(u / b.w, 0.03), q(u / b.w, 0.97), tone(col, -0.12, 0.08), lw * 0.8, { alpha: 0.35 }); for (let k = 0; k < 3; k++) { const m = q(0.15 + x() * 0.7, 0.15 + x() * 0.7); P.dab(g, m[0], m[1], s * (1 + x() * 1.4), s * (0.3 + x() * 0.3), 0, tone(col, -0.1, 0.08), { alpha: 0.4, seed: k }); } }
                if (s > 5) for (const [u0, v0, u1, v1] of [[0, 0, 1, 0], [1, 0, 1, 1], [1, 1, 0, 1], [0, 1, 0, 0]]) rule(g, q(u0, v0), q(u1, v1), tone(col, 0.06), clamp(s * 0.1, 1, 3));
            }
            // the rail round the roof: the far sides before what stands on it, the near ones after
            const edges = [[[0, 0, -1], [b.x - hw, b.z - hd], [b.x + hw, b.z - hd]], [[0, 0, 1], [b.x - hw, b.z + hd], [b.x + hw, b.z + hd]], [[-1, 0, 0], [b.x - hw, b.z - hd], [b.x - hw, b.z + hd]], [[1, 0, 0], [b.x + hw, b.z - hd], [b.x + hw, b.z + hd]]];
            const rail = (near) => {
                if (s < 4.5) return;
                for (const [n, e0, e1] of edges) {
                    if (sees(c, [(e0[0] + e1[0]) / 2, top, (e0[1] + e1[1]) / 2], n) !== near) continue;
                    const L = Math.hypot(e1[0] - e0[0], e1[1] - e0[1]), np = Math.max(2, Math.round(L / 1.5));
                    for (const y of s > 9 ? [1.05, 0.55] : [1.05]) line(g, c, [e0[0], top + y, e0[1]], [e1[0], top + y, e1[1]], steelc, clamp(s * 0.05, 0.7, 1.8), { taper: false, alpha: near ? 1 : 0.7 });
                    for (let k = 0; k <= np; k++) { const px = lerp(e0[0], e1[0], k / np), pz = lerp(e0[1], e1[1], k / np); line(g, c, [px, top, pz], [px, top + 1.05, pz], steelc, clamp(s * 0.045, 0.7, 1.6), { taper: false, alpha: near ? 1 : 0.7 }); }
                }
            };
            rail(false);
            // on it: the stair's hut and a water tank on its stand
            const r = P.rng('ft' + b.seed), hx = b.x + (r() - 0.5) * hw, hz = b.z + (r() - 0.5) * hd;
            if (s > 3.5) {
                const side = r() < 0.5 ? -1 : 1, tx = hx + side * 2.4, tk = airy(c, mix(T.frame, T.violet, 0.22), ctr), base = [tx, top, hz];
                // the washing on the roof: two posts, a bar, sheets that hang from it
                const lx = clamp(hx - side * 3.4, b.x - hw + 0.8, b.x + hw - 0.8), lz0 = clamp(hz - 1.9, b.z - hd + 0.6, b.z + hd - 3.4);
                if (s > 5 && Math.abs(lx - hx) > 1.8) {
                    for (const z of [lz0, lz0 + 3.2]) { line(g, c, [lx, top, z], [lx, top + 2, z], steelc, lw * 1.2, { taper: false }); line(g, c, [lx - 0.3, top + 2, z], [lx + 0.3, top + 2, z], steelc, lw, { taper: false }); }
                    line(g, c, [lx, top + 1.95, lz0 - 0.2], [lx, top + 1.95, lz0 + 3.4], ink, lw * 0.8, { taper: false });
                    for (let k = 0, z = lz0 + 0.15; k < 4 && z < lz0 + 2.7; k++) { const wd = 0.5 + x() * 0.7, dr = 0.7 + x() * 0.7, cc = airy(c, mix(T.cloth[Math.floor(x() * T.cloth.length)], T.frame, 0.55), ctr); poly(g, [[lx, top + 1.95, z], [lx, top + 1.95, z + wd], [lx, top + 1.95 - dr, z + wd], [lx, top + 1.95 - dr, z]].map((p) => c.pt(p)), cc); z += wd + 0.12; }
                }
                // the stair's hut: its door on the side we see, the lamp over it, its slab
                const hc = lit(c, mix(T.walls[b.wall], T.concrete, 0.5), [0, 0, -1], ctr);
                boxOf(g, c, [hx, top, hz], 2.6, 2.4, 3, hc, s);
                if (s > 7) {
                    const q = map(c, [hx - 1.3, top, hz - 1.2], [2.6, 0, 0], [0, 3, 0]);
                    for (const [u0, v0, u1, v1] of [[0.3, 0, 0.3, 0.7], [0.7, 0, 0.7, 0.7], [0.3, 0.7, 0.7, 0.7]]) rule(g, q(u0, v0), q(u1, v1), tone(hc, 0.1), lw);
                    P.dab(g, ...q(0.63, 0.36), s * 0.1, s * 0.1, 0, tone(hc, 0.12));
                    P.dab(g, ...q(0.5, 0.8), s * 0.3, s * 0.16, 0, mix(T.lit, T.frame, 0.35));
                    rule(g, q(-0.06, 1), q(1.06, 1), tone(hc, 0.09), clamp(s * 0.12, 1, 3.4), { taper: false });
                }
                // the tank: its stand braced, its bands, the lid, a ladder up its side, the pipe down
                for (const dx of [-0.6, 0.6]) line(g, c, [tx + dx, top, hz], [tx + dx, top + 1.5, hz], ink, lw, { taper: false });
                if (s > 6) { line(g, c, [tx - 0.6, top + 0.15, hz], [tx + 0.6, top + 1.4, hz], ink, lw * 0.7, { taper: false }); line(g, c, [tx + 0.6, top + 0.15, hz], [tx - 0.6, top + 1.4, hz], ink, lw * 0.7, { taper: false }); line(g, c, [tx - 0.95, top + 1.5, hz], [tx + 0.95, top + 1.5, hz], ink, lw * 1.5, { taper: false }); }
                const a = c.pt([tx - 0.85, top + 1.5, hz]), bb = c.pt([tx + 0.85, top + 3.1, hz]);
                poly(g, [[a[0], a[1]], [bb[0], a[1]], [bb[0], bb[1]], [a[0], bb[1]]], tk);
                poly(g, [[a[0], a[1]], [mid(a, bb, 0.3)[0], a[1]], [mid(a, bb, 0.3)[0], bb[1]], [a[0], bb[1]]], tone(tk, -0.08, 0.08));
                if (s > 6) {
                    poly(g, [[mid(a, bb, 0.8)[0], a[1]], [mid(a, bb, 0.9)[0], a[1]], [mid(a, bb, 0.9)[0], bb[1]], [mid(a, bb, 0.8)[0], bb[1]]], tone(tk, 0.07, -0.05), 0.8);
                    for (const k of [0.33, 0.66]) rule(g, [a[0], mid(a, bb, k)[1]], [bb[0], mid(a, bb, k)[1]], ink, 1, { alpha: 0.5 });
                    P.dab(g, mid(a, bb)[0], bb[1], (bb[0] - a[0]) * 0.36, s * 0.2, 0, tone(tk, -0.1, 0.08));
                    const lx2 = bb[0] + s * 0.14, ya = c.pt([tx, top, hz])[1];
                    for (const dx of [0, s * 0.3]) rule(g, [lx2 + dx, ya], [lx2 + dx, bb[1] - s * 0.25], ink, lw * 0.8, { taper: false });
                    if (s > 9) for (let y = ya - s * 0.3; y > bb[1]; y -= s * 0.34) rule(g, [lx2, y], [lx2 + s * 0.3, y], ink, lw * 0.7, { taper: false });
                    line(g, c, [tx - 0.3, top + 1.5, hz], [tx - 0.3, top + 0.12, hz], steelc, lw * 1.3, { taper: false });
                    line(g, c, [tx - 0.3, top + 0.12, hz], [hx + side * 1.3, top + 0.12, hz], steelc, lw * 1.3, { taper: false });
                } else if (s > 8) rule(g, [a[0], mid(a, bb)[1]], [bb[0], mid(a, bb)[1]], ink, 1, { alpha: 0.5 });
                c.perch.push([mid(a, bb)[0], bb[1], s, base]);
                // the air conditioners' boxes in a row, each with its fan
                if (s > 5) for (let k = 0, n = 2 + Math.floor(x() * 2); k < n; k++) {
                    const p = [clamp(hx + side * (0.2 - k * 1.25), b.x - hw + 0.7, b.x + hw - 0.7), top, clamp(hz - 2.2, b.z - hd + 0.5, b.z + hd - 0.5)];
                    solid(g, c, p, 0.95, 0.42, 0.72, mix(T.frame, T.violet, 0.14), (q, n2) => { if (n2[2] && s > 7) { const m = q(0.42, 0.5); P.dab(g, m[0], m[1], s * 0.5, s * 0.5, 0, mix(ink, T.frame, 0.35), { alpha: 0.7 }); } });
                }
            }
            if (s > 5 && b.seed % 2) aerial(g, c, [b.x + hw * 0.6, top, b.z - hd * 0.5], 2.6, s, b.seed);
            rail(true);
            // a sign on a steel frame at the roof's edge, turned to the river
            if (s > 4 && b.seed % 3 !== 1) {
                const [txt, bg, fg] = ROOFSIGNS[b.seed % ROOFSIGNS.length], n = [...txt].length, cw = Math.min(1.35, (b.d - 1.6) / n), half = (n * cw) / 2 + 0.3, px = b.x + river * (hw - 0.35), ya = top + 1.1, yb = ya + cw + 0.5, dz = b.x < 0 ? 1 : -1;
                const P3 = (u, y) => [px, y, b.z + dz * u];
                for (let u = -half; u <= half + 1e-6; u += (2 * half) / Math.max(2, Math.round(half))) { line(g, c, P3(u, top), P3(u, yb), ink, lw * 1.1, { taper: false }); line(g, c, P3(u, ya), [px - river * 1.1, top, b.z + dz * u], ink, lw * 0.8, { taper: false }); }
                if (s > 7) { line(g, c, P3(-half, top + 0.55), P3(half, top + 0.55), ink, lw * 0.8, { taper: false }); for (let u = -half; u < half - 0.1; u += (2 * half) / Math.max(2, Math.round(half))) line(g, c, P3(u, top), P3(u + (2 * half) / Math.max(2, Math.round(half)), ya), ink, lw * 0.6, { taper: false }); }
                const facing = sees(c, P3(0, ya), [river, 0, 0]), pcol = lit(c, T.sign[bg], [river, 0, 0], ctr);
                poly(g, [P3(-half, ya), P3(half, ya), P3(half, yb), P3(-half, yb)].map((p) => c.pt(p)), facing ? pcol : mix(pcol, ink, 0.55));
                if (facing) {
                    const cell = (i) => { const u = -half + 0.3 + i * cw, o = c.pt(P3(u + cw * 0.08, yb - 0.25)), e = c.pt(P3(u + cw * 0.92, yb - 0.25)), d = c.pt(P3(u + cw * 0.08, ya + 0.25)); return { o, u: [e[0] - o[0], e[1] - o[1]], v: [d[0] - o[0], d[1] - o[1]] }; };
                    P.letter(g, txt, cell, { col: airy(c, T.sign[fg], ctr), w: clamp(s * 0.11, 1, 4.2) });
                    for (const y of [ya, yb]) line(g, c, P3(-half, y), P3(half, y), airy(c, mix(T.sign[fg], T.sign[bg], 0.3), ctr), clamp(s * 0.06, 0.8, 2.2), { taper: false });
                }
            }
            return;
        }
        const ov = 0.55, og = 0.4, rise = b.rise, k = rise / (b.axis === 'z' ? hw : hd), yE = top - ov * k, yR = top + rise, nl = Math.hypot(1, k);
        const planes = b.axis === 'z' ? [
            { n: [k / nl, 1 / nl, 0], o: [b.x + hw + ov, yE, b.z - hd - og], U: [0, 0, b.d + 2 * og], V: [-(hw + ov), rise + ov * k, 0] },
            { n: [-k / nl, 1 / nl, 0], o: [b.x - hw - ov, yE, b.z + hd + og], U: [0, 0, -(b.d + 2 * og)], V: [hw + ov, rise + ov * k, 0] },
        ] : [
            { n: [0, 1 / nl, k / nl], o: [b.x + hw + og, yE, b.z + hd + ov], U: [-(b.w + 2 * og), 0, 0], V: [0, rise + ov * k, -(hd + ov)] },
            { n: [0, 1 / nl, -k / nl], o: [b.x - hw - og, yE, b.z - hd - ov], U: [b.w + 2 * og, 0, 0], V: [0, rise + ov * k, hd + ov] },
        ];
        const pc3 = (pl) => [pl.o[0] + (pl.U[0] + pl.V[0]) / 2, pl.o[1] + pl.V[1] / 2, pl.o[2] + (pl.U[2] + pl.V[2]) / 2];
        planes.sort((a, bb) => c.dist(pc3(bb)) - c.dist(pc3(a)));
        for (const pl of planes) if (sees(c, pc3(pl), pl.n)) roofPlane(g, c, b, pl, s);
        // the ridge: a course of round tiles, lighter where the sky is on it, with its end pieces
        const e0 = b.axis === 'z' ? [b.x, yR, b.z - hd - og] : [b.x - hw - og, yR, b.z], e1 = b.axis === 'z' ? [b.x, yR, b.z + hd + og] : [b.x + hw + og, yR, b.z];
        const rc = lit(c, T.roofs[b.roof], [0, 1, 0], e0);
        line(g, c, [e0[0], e0[1] - 0.12, e0[2]], [e1[0], e1[1] - 0.12, e1[2]], tone(rc, -0.12, 0.1), clamp(s * 0.26, 1.2, 9), { taper: false });
        line(g, c, e0, e1, mix(tone(rc, 0.12, -0.1), T.warm, 0.2), clamp(s * 0.13, 1, 4.5), { taper: false });
        if (s > 10) for (const e of [e0, e1]) { const p = c.pt(e); P.dab(g, p[0], p[1] - s * 0.06, s * 0.27, s * 0.32, 0, tone(rc, -0.14, 0.1)); }
        if (s > 4.5 && b.seed % 10 < 7) { const u = 0.25 + (b.seed % 5) * 0.12; aerial(g, c, [lerp(e0[0], e1[0], u), yR, lerp(e0[2], e1[2], u)], 2.4 + (b.seed % 3) * 0.5, s, b.seed); }
        if (s > 4) c.perch.push([...c.pt([lerp(e0[0], e1[0], 0.7), yR, lerp(e0[2], e1[2], 0.7)]), s]);
    }
    // a plain box standing on p (its base's centre): the two walls that look at us and nothing else
    function boxOf(g, c, p, w, d, h, col, s) {
        for (const [n, o, U] of [[[0, 0, -1], [p[0] - w / 2, p[1], p[2] - d / 2], [w, 0, 0]], [[0, 0, 1], [p[0] + w / 2, p[1], p[2] + d / 2], [-w, 0, 0]], [[-1, 0, 0], [p[0] - w / 2, p[1], p[2] + d / 2], [0, 0, -d]], [[1, 0, 0], [p[0] + w / 2, p[1], p[2] - d / 2], [0, 0, d]]]) {
            if (!sees(c, [o[0] + U[0] / 2, p[1] + h / 2, o[2] + U[2] / 2], n)) continue;
            const q = map(c, o, U, [0, h, 0]);
            poly(g, rect(q, 0, 1, 0, 1), n[0] ? tone(col, -0.07, 0.06) : col);
            if (s > 7 && n[2]) poly(g, rect(q, 0.3, 0.7, 0, 0.7), tone(col, -0.16, 0.1));
        }
    }
    // a small solid standing on p (the middle of its base): the walls that look at us and its top
    function solid(g, c, p, w, d, h, col, face) {
        const s = c.scaleAt(p);
        for (const [n, o, U] of [[[0, 0, -1], [p[0] - w / 2, p[1], p[2] - d / 2], [w, 0, 0]], [[0, 0, 1], [p[0] + w / 2, p[1], p[2] + d / 2], [-w, 0, 0]], [[-1, 0, 0], [p[0] - w / 2, p[1], p[2] + d / 2], [0, 0, -d]], [[1, 0, 0], [p[0] + w / 2, p[1], p[2] - d / 2], [0, 0, d]]]) {
            if (!sees(c, [o[0] + U[0] / 2, p[1] + h / 2, o[2] + U[2] / 2], n)) continue;
            const q = map(c, o, U, [0, h, 0]);
            poly(g, rect(q, 0, 1, 0, 1), lit(c, col, n, p));
            if (face) face(q, n, s);
        }
        if (c.eye[1] > p[1] + h) poly(g, [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => c.pt([p[0] + (i * w) / 2, p[1] + h, p[2] + (j * d) / 2])), lit(c, mix(col, T.frame, 0.25), [0, 1, 0], p));
    }
    // ------------------------------------------------------------------ shadows and small props
    // The sun is low, down the river and to its right: what stands throws its shadow up the river
    // and to the left. Designed: SHK metres of shadow for a metre of height (the true ones are
    // twice as long and would put the whole street in the dark).
    const SHD = [-SUNV[0] / Math.hypot(SUNV[0], SUNV[2]), -SUNV[2] / Math.hypot(SUNV[0], SUNV[2])], SHK = 1.7, SHADE = mix([255, 255, 255], DUSK, 0.62);
    // the shadow on the ground (y) of a footprint [[x, z], …] h metres high: its polygon on screen
    function shadowOf(c, foot, h, y = GROUND + 0.03) {
        const far = foot.map(([x, z]) => [x + SHD[0] * SHK * h, z + SHD[1] * SHK * h]);
        return boxed(c.poly(P.hull([...foot, ...far]).map(([x, z]) => [x, y, z])));
    }
    // shade laid over what is already painted: it darkens and cools it and keeps its marks
    function shade(g, polys, a = 1) {
        g.save();
        g.globalCompositeOperation = 'multiply';
        g.globalAlpha = a;
        g.beginPath();
        for (const pts of polys) { if (pts.length < 3) continue; g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); }
        g.fillStyle = css(SHADE);
        g.fill();
        g.restore();
    }
    const strokeOf = (g, pts, col, w, close) => { g.beginPath(); pts.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); if (close) g.closePath(); g.strokeStyle = css(col); g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(); };
    // a bicycle on its stand at p (the ground under its middle), pointing along ang (0: down the river)
    function bike(g, c, p, ang, col) {
        const s = c.scaleAt(p), ink = airy(c, T.ink, p), w = clamp(s * 0.035, 0.8, 1.8), dx = Math.sin(ang), dz = Math.cos(ang);
        const at = (d, y) => c.pt([p[0] + dx * d + dz * 0.1 * y, p[1] + y, p[2] + dz * d - dx * 0.1 * y]);
        if (s < 6) { const a = at(0, 0.45); P.dab(g, a[0], a[1], s * 1.4, s * 0.8, 0, ink, { alpha: 0.75 }); return; }
        for (const d of [-0.52, 0.52]) strokeOf(g, Array.from({ length: 14 }, (_, i) => at(d + Math.cos((i / 14) * 6.283) * 0.33, 0.34 + Math.sin((i / 14) * 6.283) * 0.33)), ink, w * 1.15, true);
        const fr = airy(c, col, p);
        strokeOf(g, [at(-0.52, 0.34), at(-0.12, 0.3), at(0.3, 0.76), at(-0.22, 0.78), at(-0.52, 0.34)], fr, w * 1.3);
        strokeOf(g, [at(-0.12, 0.3), at(-0.24, 0.9)], fr, w * 1.3);
        strokeOf(g, [at(0.52, 0.34), at(0.3, 0.76), at(0.27, 1.02), at(0.14, 1.05)], ink, w);
        const sd = at(-0.26, 0.93), bk = at(0.5, 0.82);
        P.dab(g, sd[0], sd[1], s * 0.3, s * 0.11, 0, ink);
        if (s > 11) { P.dab(g, bk[0], bk[1], s * 0.3, s * 0.24, 0, airy(c, T.frame, p)); strokeOf(g, [at(-0.5, 0.72), at(-0.86, 0.72)], ink, w); }
    }
    // a scooter on its stand at p, pointing along ang: small wheels, the leg shield, the seat on its cowl
    function scooter(g, c, p, ang, col) {
        const s = c.scaleAt(p), ink = airy(c, T.ink, p), body = airy(c, col, p), dx = Math.sin(ang), dz = Math.cos(ang);
        const at = (d, y) => c.pt([p[0] + dx * d, p[1] + y, p[2] + dz * d]);
        if (s < 6) { const a = at(0, 0.45); P.dab(g, a[0], a[1], s * 1.3, s * 0.8, 0, body, { alpha: 0.9 }); return; }
        for (const d of [-0.58, 0.58]) { const w = at(d, 0.22); P.dab(g, w[0], w[1], s * 0.46, s * 0.46, 0, ink); P.dab(g, w[0], w[1], s * 0.2, s * 0.2, 0, airy(c, T.frame, p)); }
        poly(g, [at(-0.78, 0.36), at(-0.72, 0.74), at(-0.2, 0.8), at(0.02, 0.5), at(0.3, 0.46), at(0.42, 0.92), at(0.56, 0.96), at(0.66, 0.4), at(0.5, 0.24), at(-0.4, 0.24)], body);
        poly(g, [at(-0.74, 0.74), at(-0.18, 0.8), at(-0.2, 0.9), at(-0.72, 0.86)], ink);
        strokeOf(g, [at(0.5, 0.94), at(0.44, 1.12), at(0.3, 1.14)], ink, Math.max(1, s * 0.05));
        const l = at(0.62, 0.86);
        P.dab(g, l[0], l[1], s * 0.16, s * 0.16, 0, airy(c, T.frame, p));
        if (s > 12) { const pl = at(-0.8, 0.52); P.dab(g, pl[0], pl[1], s * 0.14, s * 0.1, 0, airy(c, T.frame, p)); }
    }
    // a post with a round plate on it (a bus stop, a street mirror): p its foot, h its height
    function plate(g, c, p, h, r, rim, face) {
        const s = c.scaleAt(p), top = c.pt([p[0], p[1] + h, p[2]]), col = airy(c, T.pole, p);
        line(g, c, p, [p[0], p[1] + h, p[2]], col, Math.max(1, s * 0.07), { taper: false });
        P.dab(g, top[0], top[1], s * r * 2, s * r * 2, 0, airy(c, rim, p), { seed: 3 });
        P.dab(g, top[0], top[1], s * r * 1.5, s * r * 1.5, 0, airy(c, face, p), { seed: 4 });
        return top;
    }
    // a pot or a trough of plants at p: w along the wall (z), with flowers now and then
    function planter(g, c, p, w, seed) {
        const s = c.scaleAt(p), r = P.rng('pl' + seed);
        solid(g, c, p, 0.34, w, 0.3, mix(pc('#d9a08c'), T.concrete, 0.3 + 0.5 * r()));
        if (s < 6) return;
        for (let i = 0, n = Math.max(3, Math.round(w * 5)); i < n; i++) {
            const q = c.pt([p[0] + (r() - 0.5) * 0.3, p[1] + 0.34 + r() * 0.5, p[2] + (r() - 0.5) * w]);
            P.dab(g, q[0], q[1], s * (0.2 + r() * 0.16), s * (0.16 + r() * 0.12), r() * 3, airy(c, [T.leafDark, T.leaf, T.leafLit][i % 3], p), { seed: i });
            if (s > 12 && r() < 0.4) P.dab(g, q[0], q[1] - s * 0.08, s * 0.09, s * 0.08, 0, T.cloth[1 + Math.floor(r() * 3)], { seed: i + 50 });
        }
    }

    // what stands along the foot road: parked cars, vending machines lit from inside, a notice on the crest
    function street(g, c) {
        const things = [];
        for (const [x, z, hue] of [[-38.7, 52, 0], [-38.6, 77, 2], [-38.7, 104, 1], [-38.6, 128, 3], [38.7, 96, 1]]) things.push({ x, z, draw: () => {
            const p = [x, GROUND + 0.28, z], col = [pc('#f2efe9'), pc('#e58f8a'), pc('#9fc3c9'), pc('#f1dc9a')][hue], ink = airy(c, T.ink, p), s = c.scaleAt(p);
            for (const dz of [-1.05, 1.1]) for (const dx of [-0.72, 0.72]) { const w = c.pt([x + dx, GROUND + 0.3, z + dz]); P.dab(g, w[0], w[1], s * 0.3, s * 0.62, 0, ink); }
            solid(g, c, p, 1.5, 3.5, 0.72, col, (q, n) => { if (n[2] < 0) { for (const u of [0.14, 0.86]) { const l = q(u, 0.62); P.dab(g, l[0], l[1], s * 0.3, s * 0.18, 0, T.red); } poly(g, rect(q, 0.3, 0.7, 0.2, 0.5), mix(T.frame, col, 0.3)); } });
            solid(g, c, [x, GROUND + 1, z - 0.25], 1.36, 1.9, 0.56, mix(T.glass, T.ink, 0.35), (q) => rule(g, q(0, 0), q(1, 0), col, Math.max(1, s * 0.1), { taper: false }));
            poly(g, [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => c.pt([x + i * 0.62, GROUND + 1.565, z - 0.25 + j * 0.8])), lit(c, col, [0, 1, 0], p));
        } });
        for (const [x, z, k] of [[-41.35, 64, 0], [-41.35, 65.2, 1], [-41.4, 118, 1], [41.4, 88, 0]]) things.push({ x, z, draw: () => {
            const p = [x, GROUND, z], s = c.scaleAt(p);
            solid(g, c, p, 0.72, 1.02, 1.84, k ? pc('#e9eef0') : pc('#f2d2d0'), (q, n) => {
                if (n[0] === 0) return;
                poly(g, rect(q, 0.08, 0.92, 0.42, 0.93), T.lit);
                for (let rr = 0; rr < 3; rr++) for (let i = 0; i < 6; i++) { const u = 0.14 + i * 0.13, v = 0.47 + rr * 0.155; poly(g, rect(q, u, u + 0.09, v, v + 0.11), T.sign[(i * 3 + rr * 5 + k) % 4], 0.9); }
                poly(g, rect(q, 0.2, 0.8, 0.1, 0.2), mix(T.ink, T.frame, 0.3));
                const m = mid(q(0.5, 0.5), q(0.5, 0.9));
                P.glow(g, m[0], m[1] + s * 0.7, s * 2.4, s * 2, T.lit, 0.42, 'screen');
            });
        } });
        things.push({ x: -26.6, z: 41, draw: () => {
            const p = [-26.6, CREST.y, 41], s = c.scaleAt(p), ink = airy(c, T.ink, p);
            for (const dx of [-0.5, 0.5]) line(g, c, [p[0] + dx, CREST.y, 41], [p[0] + dx, CREST.y + 1.75, 41], ink, Math.max(1, s * 0.08), { taper: false });
            const q = map(c, [p[0] - 0.65, CREST.y + 0.95, 41], [1.3, 0, 0], [0, 0.82, 0]);
            poly(g, rect(q, 0, 1, 0, 1), lit(c, pc('#f4eee9'), [0, 0, -1], p));
            if (s > 12) {
                const cell = (i) => { const o = q(0.1 + i * 0.27, 0.86), e = q(0.1 + (i + 1) * 0.27, 0.86), d = q(0.1 + i * 0.27, 0.36); return { o, u: [e[0] - o[0], e[1] - o[1]], v: [d[0] - o[0], d[1] - o[1]] }; };
                P.letter(g, 'キケン', cell, { col: T.sign[0], w: clamp(s * 0.045, 1, 2.6) });
                for (const v of [0.24, 0.13]) rule(g, q(0.12, v), q(0.88, v), ink, 1, { alpha: 0.6, dry: 0.3 });
            }
        } });
        // a light truck and a second van on the near stretch of the left road
        for (const [x, z, col] of [[-38.5, 31, '#cfe0e6'], [38.6, 122, '#f2efe9']]) things.push({ x, z, draw: () => {
            const p = [x, GROUND + 0.3, z], body = pc(col), ink = airy(c, T.ink, p), s = c.scaleAt(p);
            for (const dz of [-1.05, 1.0]) for (const dx of [-0.66, 0.66]) { const w = c.pt([x + dx, GROUND + 0.3, z + dz]); P.dab(g, w[0], w[1], s * 0.28, s * 0.6, 0, ink); }
            solid(g, c, [x, GROUND + 0.3, z - 0.45], 1.4, 2.2, 0.42, mix(body, T.concrete, 0.35), (q, n) => { if (n[2] < 0) for (const u of [0.12, 0.88]) { const l = q(u, 0.5); P.dab(g, l[0], l[1], s * 0.2, s * 0.16, 0, T.red); } });
            for (let k = 0; k < 3; k++) solid(g, c, [x - 0.3 + k * 0.3, GROUND + 0.72, z - 0.9 + k * 0.5], 0.5, 0.42, 0.34, [pc('#e8c58a'), pc('#bfd3c0'), pc('#e8c58a')][k]);   // crates on its bed
            solid(g, c, [x, GROUND + 0.3, z + 1.05], 1.4, 1.0, 1.25, body, (q, n) => { if (n[2] < 0 || n[0]) poly(g, rect(q, 0.1, 0.9, 0.52, 0.9), mix(T.glass, T.ink, 0.3)); });
        } });
        // bicycles nose-in to the house fronts, one against the rail on each crest
        for (const [x, z, ang, hue] of [[-42.1, 44.5, 1.5, 0], [-42.1, 45.4, 1.62, 1], [-42.2, 59.3, 1.5, 2], [-42.1, 83, 1.45, 1], [-42.1, 83.9, 1.6, 0], [-42.2, 110.5, 1.5, 2], [-36.6, 71.5, 0.12, 0], [42.1, 92, -1.5, 1]]) things.push({ x, z, draw: () => bike(g, c, [x, GROUND, z], ang, [T.sign[0], T.sign[1], pc('#e9e2ee')][hue]) });
        for (const [x, z, hue] of [[-26.75, 57, 1], [-26.75, 81.5, 0], [26.75, 99, 2], [26.75, 127, 0]]) things.push({ x, z, draw: () => bike(g, c, [x, CREST.y, z], 0.06, [T.sign[0], T.sign[1], pc('#e9e2ee')][hue]) });
        for (const [x, z, ang, hue] of [[-42.0, 56.6, 1.45, 0], [-42.1, 101.4, 1.6, 1], [-42.0, 123.5, 1.5, 2], [41.9, 96.5, -1.5, 1]]) things.push({ x, z, draw: () => scooter(g, c, [x, GROUND, z], ang, [pc('#e9e2ee'), T.sign[1], T.sign[2]][hue]) });
        // a post box of the town's own, a bin beside each vending machine, troughs of plants
        things.push({ x: -41.75, z: 71, draw: () => {
            const p = [-41.75, GROUND, 71], s = c.scaleAt(p);
            line(g, c, p, [p[0], GROUND + 0.7, p[2]], airy(c, T.pole, p), Math.max(1.2, s * 0.14), { taper: false });
            solid(g, c, [p[0], GROUND + 0.7, p[2]], 0.46, 0.5, 0.62, T.sign[0], (q, n) => { if (n[0] > 0) { poly(g, rect(q, 0.12, 0.88, 0.62, 0.74), mix(T.ink, T.sign[0], 0.3)); poly(g, rect(q, 0.2, 0.8, 0.14, 0.42), T.frame); } });
        } });
        for (const [x, z] of [[-41.5, 66.4], [-41.55, 119.2], [41.5, 89.2]]) things.push({ x, z, draw: () => solid(g, c, [x, GROUND, z], 0.5, 0.5, 0.82, pc('#9fb7c9'), (q) => poly(g, rect(q, 0.2, 0.8, 0.7, 0.86), mix(T.ink, pc('#9fb7c9'), 0.4))) });
        for (const [x, z, w, k] of [[-41.9, 49.5, 1.3, 1], [-41.9, 62, 0.9, 2], [-41.95, 75.5, 1.6, 3], [-41.9, 95, 1.1, 4], [-41.9, 107.3, 1.4, 5], [-41.9, 131, 1.0, 6], [41.9, 80, 1.3, 7], [41.9, 104, 1.2, 8]]) things.push({ x, z, draw: () => planter(g, c, [x, GROUND, z], w, k) });
        // a street mirror where the lane comes out, and the bus stop under the bank with its bench
        things.push({ x: -41.3, z: 40.5, draw: () => { const p = [-41.3, GROUND, 40.5], s = c.scaleAt(p), top = plate(g, c, p, 2.7, 0.36, pc('#f2a45c'), mix(T.glass, T.glint, 0.45)); P.dab(g, top[0] - s * 0.08, top[1] - s * 0.08, s * 0.22, s * 0.14, -0.6, T.glint, { alpha: 0.8 }); } });
        things.push({ x: -36.5, z: 96, draw: () => {
            const p = [-36.5, GROUND, 96], s = c.scaleAt(p), top = plate(g, c, p, 2.4, 0.3, T.frame, T.sign[1]);
            const q = map(c, [p[0], GROUND + 1.25, p[2] - 0.22], [0, 0, 0.44], [0, 0.62, 0]);
            poly(g, rect(q, 0, 1, 0, 1), airy(c, T.frame, p));
            if (s > 10) { for (const v of [0.25, 0.45, 0.65, 0.82]) rule(g, q(0.12, v), q(0.88, v), airy(c, T.ink, p), 0.9, { alpha: 0.6 }); P.dab(g, top[0], top[1], s * 0.2, s * 0.08, 0, T.frame); }
            solid(g, c, [p[0] + 0.1, GROUND, p[2] + 2], 0.42, 1.5, 0.42, pc('#8fb3b0'));
            solid(g, c, [p[0] - 0.14, GROUND + 0.42, p[2] + 2], 0.07, 1.5, 0.42, pc('#8fb3b0'));
        } });
        // on the crest: a bench that looks at the river, the kilometre post, a lifebuoy on its stand
        for (const [side, z, x0] of [[-1, 49, 28.9], [1, 88, 28.9], [-1, 104, 27.3], [1, 119, 27.3]]) things.push({ x: side * x0, z, draw: () => {
            const x = side * x0, wood = pc('#b98f86'), leg = airy(c, T.ink, [x, CREST.y, z]), s = c.scaleAt([x, CREST.y, z]);
            for (const dz of [-0.6, 0.6]) line(g, c, [x, CREST.y, z + dz], [x, CREST.y + 0.4, z + dz], leg, Math.max(1, s * 0.07), { taper: false });
            solid(g, c, [x, CREST.y + 0.34, z], 0.44, 1.6, 0.08, wood);
            for (const y of [0.56, 0.74]) solid(g, c, [x + side * 0.22, CREST.y + y, z], 0.05, 1.6, 0.12, wood);
            for (const dz of [-0.6, 0.6]) line(g, c, [x + side * 0.22, CREST.y + 0.4, z + dz], [x + side * 0.24, CREST.y + 0.86, z + dz], leg, Math.max(1, s * 0.06), { taper: false });
        } });
        for (const [x, z] of [[-26.75, 96.5], [-26.8, 112]]) things.push({ x, z, draw: () => bike(g, c, [x, CREST.y, z], 0.06, z > 100 ? T.sign[0] : pc('#e9e2ee')) });
        // a board that forbids fishing; the town's loudspeakers on their pole, the cabinet at its foot
        things.push({ x: -26.7, z: 124, draw: () => {
            const p = [-26.7, CREST.y, 124], s = c.scaleAt(p), q = map(c, [-26.7, CREST.y + 1.2, 122.9], [0, 0, 2.2], [0, 1.1, 0]);
            for (const dz of [-0.9, 0.9]) line(g, c, [p[0], CREST.y, 124 + dz], [p[0], CREST.y + 2.3, 124 + dz], airy(c, T.ink, p), Math.max(1, s * 0.07), { taper: false });
            poly(g, rect(q, 0, 1, 0, 1), airy(c, T.sign[3], p));
            for (const [u0, v0, u1, v1] of [[0, 0, 1, 0], [1, 0, 1, 1], [1, 1, 0, 1], [0, 1, 0, 0]]) rule(g, q(u0, v0), q(u1, v1), airy(c, T.sign[0], p), Math.max(0.9, s * 0.06));
            if (s > 7) for (const [txt, v] of [['ツリ', 0.94], ['キンシ', 0.48]]) { const n = [...txt].length, cell = (i) => { const u = 0.5 - n * 0.14 + i * 0.28, o = q(u + 0.03, v), e = q(u + 0.25, v), d = q(u + 0.03, v - 0.4); return { o, u: [e[0] - o[0], e[1] - o[1]], v: [d[0] - o[0], d[1] - o[1]] }; }; P.letter(g, txt, cell, { col: airy(c, T.sign[0], p), w: clamp(s * 0.05, 0.9, 2.4) }); }
        } });
        things.push({ x: -29.2, z: 100, draw: () => {
            const p = [-29.2, CREST.y, 100], s = c.scaleAt(p), col = airy(c, mix(T.frame, T.violet, 0.35), p), top = CREST.y + 7.4;
            solid(g, c, [p[0], CREST.y, 100.6], 0.5, 0.42, 1.15, pc('#b9c4c0'));
            line(g, c, p, [p[0], top, 100], col, Math.max(1.2, s * 0.16), { taper: false });
            for (const [dx, dz, dy] of [[1, 0.35, 0], [-1, -0.35, 0], [0.4, -1, -0.75], [-0.4, 1, -0.75]]) {   // each horn: its throat at the pole, its bell wide open
                const a = c.pt([p[0], top - 0.35 + dy, 100]), b2 = c.pt([p[0] + dx * 0.75, top - 0.3 + dy, 100 + dz * 0.75]), w0 = s * 0.12, w1 = s * 0.42;
                poly(g, [[a[0], a[1] - w0], [b2[0], b2[1] - w1], [b2[0], b2[1] + w1], [a[0], a[1] + w0]], col);
                P.dab(g, b2[0], b2[1], Math.max(1.5, s * 0.22), w1 * 2, 0, tone(col, -0.12, 0.1));
            }
            line(g, c, [p[0] - 0.5, top - 1.3, 100], [p[0] + 0.5, top - 1.3, 100], col, Math.max(1, s * 0.08), { taper: false });
        } });
        for (const [side, z, n] of [[-1, 63, '3'], [1, 111, '3']]) things.push({ x: side * 26.6, z, draw: () => {
            const p = [side * 26.6, CREST.y, z], s = c.scaleAt(p);
            solid(g, c, p, 0.2, 0.2, 0.85, T.frame, (q, nn) => { poly(g, rect(q, 0, 1, 0.8, 1), T.sign[0]); if (s > 16 && nn[2] < 0) { const o = q(0.2, 0.7), e = q(0.8, 0.7), d = q(0.2, 0.3); P.letter(g, n, { o, u: [e[0] - o[0], e[1] - o[1]], v: [d[0] - o[0], d[1] - o[1]] }, { col: T.ink, w: clamp(s * 0.03, 0.8, 1.6) }); } });
        } });
        for (const [side, z] of [[-1, 90], [1, 73]]) things.push({ x: side * 26.7, z, draw: () => {
            const p = [side * 26.7, CREST.y, z], s = c.scaleAt(p), top = c.pt([p[0], CREST.y + 1.25, z]);
            line(g, c, p, [p[0], CREST.y + 1.5, z], airy(c, T.frame, p), Math.max(1.1, s * 0.08), { taper: false });
            g.setLineDash([]);
            strokeOf(g, Array.from({ length: 16 }, (_, i) => [top[0] + Math.cos((i / 16) * 6.283) * s * 0.3, top[1] + Math.sin((i / 16) * 6.283) * s * 0.3]), airy(c, T.sign[0], p), Math.max(1.4, s * 0.15), true);
            if (s > 8) for (let k = 0; k < 4; k++) { const a = k * 1.5708 + 0.5; strokeOf(g, [0, 0.3].map((d) => [top[0] + Math.cos(a + d) * s * 0.3, top[1] + Math.sin(a + d) * s * 0.3]), T.frame, Math.max(1.4, s * 0.15)); }
        } });
        return things;
    }
    // What lies on the ground of one bank before anything stands on it: the lanes between the
    // rows, the paint on the foot road, and every shadow in one fill.
    function ground(g, c, side, far, z0, z1) {
        const lane = (xc, hw, col) => {
            for (let z = Math.max(z0, -170); z < Math.min(z1, 276); z += 24) {
                const zb = Math.min(z + 24.2, z1), ctr = [side * xc, GROUND, (z + zb) / 2];
                if (c.depth(ctr) < 8 || !inFrame(c, ctr, 600)) continue;
                poly(g, c.poly([[side * (xc - hw), GROUND + 0.02, z], [side * (xc - hw), GROUND + 0.02, zb], [side * (xc + hw), GROUND + 0.02, zb], [side * (xc + hw), GROUND + 0.02, z]]), lit(c, col, [0, 1, 0], ctr));
            }
        };
        lane(42.3, 1.3, mix(T.concrete, T.road, 0.35));                                   // the pavement under the house fronts
        for (let row = 0; row < 6; row++) lane(47 + row * 12.5 + (row > 2 ? 3 : 0) + 6.25, 1.25, mix(T.road, T.concrete, 0.3));
        // paint on the road: where it must stop (トマレ, read as we drive down the river), a crossing
        if (!far && side < 0) {
            const paint = lit(c, mix(T.frame, T.road, 0.25), [0, 1, 0], [-38.5, GROUND, 60]), gp = (x, z) => c.pt([x, GROUND + 0.03, z]);
            if (c.depth([-38.5, GROUND, 44]) > 8) {
                poly(g, [gp(-40.7, 52.6), gp(-38.6, 52.6), gp(-38.6, 53.05), gp(-40.7, 53.05)], paint, 0.85);
                const cell = (i) => { const zt = 51.6 - i * 2.3, o = gp(-40.45, zt), e = gp(-38.85, zt), d = gp(-40.45, zt - 2); return { o, u: [e[0] - o[0], e[1] - o[1]], v: [d[0] - o[0], d[1] - o[1]] }; };
                P.letter(g, 'トマレ', cell, { col: paint, w: clamp(c.scaleAt([-39.6, GROUND, 49]) * 0.16, 1.2, 7), alpha: 0.85 });
            }
            if (c.depth([-38.5, GROUND, 99]) > 8) for (let k = 0; k < 6; k++) { const x = -40.6 + k * 0.84; poly(g, [gp(x, 99.2), gp(x + 0.45, 99.2), gp(x + 0.45, 102.2), gp(x, 102.2)], paint, 0.8); }
        }
        // the shadows
        const sh = [], near = (p, m = 600) => c.depth(p) > 8 && inFrame(c, p, m) && c.scaleAt(p) > 2.6;
        for (const b of TOWN) {
            if ((b.z > RAIL.z) !== far || Math.sign(b.x) !== side || !near([b.x, GROUND, b.z])) continue;
            if (b.tree) { const R = b.h * 0.36; sh.push(shadowOf(c, Array.from({ length: 8 }, (_, i) => [b.x + Math.cos(i * 0.785) * R, b.z + Math.sin(i * 0.785) * R]), b.h * 0.7)); continue; }
            const hw = b.w / 2, hd = b.d / 2;
            sh.push(shadowOf(c, [[b.x - hw, b.z - hd], [b.x + hw, b.z - hd], [b.x + hw, b.z + hd], [b.x - hw, b.z + hd]], b.hgt + (b.rise ?? 0) * 0.6));
        }
        for (const L of LINES) for (let z = L.z[0]; z <= L.z[1]; z += L.z[2]) if (Math.sign(L.x) === side && (z > RAIL.z) === far && near([L.x, GROUND, z])) sh.push(shadowOf(c, [[L.x - 0.14, z], [L.x + 0.14, z], [L.x, z + 0.2]], POLE));
        if (!far) for (const [x, z, w, d, h] of [[-38.7, 52, 1.5, 3.5, 1.4], [-38.6, 77, 1.5, 3.5, 1.4], [-38.7, 104, 1.5, 3.5, 1.4], [-38.6, 128, 1.5, 3.5, 1.4], [-38.5, 31, 1.4, 3.3, 1.4], [-41.35, 64.6, 0.72, 2.2, 1.84], [-41.4, 118, 0.72, 1, 1.84], [-36.5, 98, 0.44, 1.5, 0.8]]) if (side < 0 && near([x, GROUND, z])) sh.push(shadowOf(c, [[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2]], h));
        if (!far && side === Math.sign(CHIMNEY.x) && near([CHIMNEY.x, GROUND, CHIMNEY.z])) sh.push(shadowOf(c, [[CHIMNEY.x - 0.9, CHIMNEY.z], [CHIMNEY.x + 0.9, CHIMNEY.z], [CHIMNEY.x, CHIMNEY.z + 0.9]], CHIMNEY.h));
        shade(g, sh, 0.85);
        if (side < 0) for (let z = Math.max(z0, -170); z < Math.min(z1, 276); z += 24) {
            const zb = Math.min(z + 24.2, z1), ctr = [-(FOOT + 1), GROUND, (z + zb) / 2];
            if (c.depth(ctr) < 8 || !inFrame(c, ctr, 600)) continue;
            shade(g, [boxed(c.poly([[-FOOT + 0.3, GROUND + 0.03, z], [-FOOT + 0.3, GROUND + 0.03, zb], [-(FOOT + 1.7), GROUND + 0.03, zb], [-(FOOT + 1.7), GROUND + 0.03, z]]))], 0.6);
            shade(g, [boxed(c.poly([[-FOOT + 0.3, GROUND + 0.03, z], [-FOOT + 0.3, GROUND + 0.03, zb], [-(FOOT + 0.8), GROUND + 0.03, zb], [-(FOOT + 0.8), GROUND + 0.03, z]]))], 0.5);
        }
    }
    function tree(g, c, b) {
        const p = [b.x, GROUND, b.z];
        if (!inFrame(c, p)) return;
        const s = c.scaleAt(p), a = c.pt(p), R = b.h * 0.42 * s, cy = a[1] - b.h * 0.62 * s, r = P.rng('tree' + b.seed);
        const dk = airy(c, mix(T.leafDark, T.violet, 0.3), p), md = airy(c, T.leaf, p), lt = airy(c, T.leafLit, p);
        rule(g, a, [a[0] + s * 0.2, cy], airy(c, mix(T.ink, T.wood[0], 0.5), p), Math.max(1, s * 0.3));
        // the crown is a few boughs, each a mass of leaves: its dark with a broken edge, the body
        // of its colour towards the light, and leaves in the light along its upper rim
        const boughs = Array.from({ length: 7 }, (_, i) => { const an = (i / 6) * 6.283 + r(), d = i === 6 ? 0 : R * (0.5 + r() * 0.3); return [a[0] + Math.cos(an) * d * 1.05, cy + Math.sin(an) * d * 0.8, R * (0.46 + r() * 0.2)]; });
        boughs.forEach(([bx, by, br], i) => {
            P.dab(g, bx, by, br * 2, br * 1.75, r() * 3, dk, { seed: b.seed * 31 + i });
            for (let k = 0; k < 9; k++) { const an = (k / 9) * 6.283 + r(); P.dab(g, bx + Math.cos(an) * br * 0.92, by + Math.sin(an) * br * 0.8, br * (0.36 + r() * 0.3), br * (0.3 + r() * 0.24), r() * 3, dk, { seed: b.seed * 33 + i * 9 + k }); }
        });
        boughs.forEach(([bx, by, br], i) => { for (let k = 0; k < 7; k++) P.dab(g, bx + br * (0.22 + (r() - 0.5) * 1.1), by - br * (0.24 + (r() - 0.5) * 0.9), br * (0.4 + r() * 0.34), br * (0.3 + r() * 0.26), r() * 3, md, { seed: b.seed * 37 + i * 7 + k }); });
        if (s > 3) boughs.forEach(([bx, by, br], i) => { for (let k = 0; k < 6; k++) P.dab(g, bx + br * (0.34 + (r() - 0.5) * 1.0), by - br * (0.52 + (r() - 0.5) * 0.6), br * (0.17 + r() * 0.14), br * (0.12 + r() * 0.09), -0.4 + r() * 0.5, lt, { alpha: 0.9, seed: b.seed * 41 + i * 6 + k }); });
    }

    // ------------------------------------------------------------------ poles and wires
    // A line of poles along z at x: [z0, z1, step]. arm: which way the crossarms lie.
    const LINES = [
        { x: -40.2, z: [8, 146, 27], lamp: 1 }, { x: 40.2, z: [8, 146, 27], lamp: 1 }, { x: -40.2, z: [160, 280, 27] }, { x: 40.2, z: [160, 280, 27] },
        { x: -66, z: [-176, 4, 26], lamp: 2 }, { x: -78.5, z: [14, 140, 29] }, { x: -107, z: [-150, 130, 31] },
    ];
    const POLE = 11.6;
    // is something far off on the horizon, at X on screen, hidden by a bank we look along from the river?
    function overBank(c, X) {
        const az = (c.view.yaw * DEG) + Math.atan((X - c.cx) / c.F);
        return [-1, 1].some((side) => {
            const ex = side * c.eye[0], sx = side * Math.sin(az);
            if (ex >= CREST.x0 || sx <= 0.02) return false;
            const tt = (CREST.x0 - ex) / sx;
            return c.eye[2] + tt * Math.cos(az) < SHORE && c.eye[1] < CREST.y;
        });
    }
    // is p, on the land behind a bank, hidden by that bank's crest from where we stand?
    function behindCrest(c, p) {
        const side = Math.sign(p[0]), ex = side * c.eye[0], px = side * p[0];
        if (ex >= CREST.x0 || px <= CREST.x1) return false;
        return [CREST.x0, CREST.x1].some((X) => c.eye[1] + (p[1] - c.eye[1]) * ((X - ex) / (px - ex)) < CREST.y + 0.25);
    }
    function pole(g, c, L, z, i) {
        const x = L.x, p = [x, GROUND, z], top = [x, GROUND + POLE, z];
        if (!inFrame(c, top, 200)) return;
        const s = c.scaleAt(p), col = airy(c, T.pole, top), w = Math.max(1.1, s * 0.3), a = c.pt(p), b = c.pt(top);
        rule(g, a, b, col, w, { taper: false, wob: 0.15, dry: 0 });
        if (s > 9) rule(g, [a[0] + w * 0.28, a[1]], [b[0] + w * 0.24, b[1]], mix(col, T.warm, 0.4), w * 0.3, { taper: false, wob: 0.1 });
        for (const [dy, hl] of [[-0.3, 0.85], [-1.45, 0.6]]) {
            line(g, c, [x - hl, top[1] + dy, z], [x + hl, top[1] + dy, z], col, Math.max(1, s * 0.12), { taper: false });
            if (s > 8) for (const k of [-0.8, 0, 0.8]) { const q = c.pt([x + hl * k, top[1] + dy + 0.16, z]); P.dab(g, q[0], q[1], s * 0.16, s * 0.24, 0, mix(T.frame, col, 0.3)); }
        }
        if (i % 2 === 0 && s > 4) {   // the transformer: a grey can hung under the arms
            const q = c.pt([x + 0.42, top[1] - 2.9, z]), tw = s * 0.62, th = s * 0.95, tc = airy(c, mix(T.frame, T.violet, 0.45), top);
            poly(g, [[q[0] - tw / 2, q[1] - th / 2], [q[0] + tw / 2, q[1] - th / 2], [q[0] + tw / 2, q[1] + th / 2], [q[0] - tw / 2, q[1] + th / 2]], tc);
            poly(g, [[q[0] - tw / 2, q[1] - th / 2], [q[0] - tw * 0.1, q[1] - th / 2], [q[0] - tw * 0.1, q[1] + th / 2], [q[0] - tw / 2, q[1] + th / 2]], tone(tc, -0.09, 0.1));
            if (s > 9) rule(g, [q[0] - tw / 2, q[1] - th * 0.2], [q[0] + tw / 2, q[1] - th * 0.2], col, 1, { alpha: 0.6 });
        }
        if (L.lamp && i % L.lamp === 0) {   // a street lamp on an arm over the road
            const dir = x < 0 ? 1 : -1, h = [x + dir * 1.3, top[1] - 4.3, z], q = c.pt(h);
            line(g, c, [x, top[1] - 4.6, z], h, col, Math.max(1, s * 0.09), { taper: false });
            P.dab(g, q[0], q[1], s * 0.6, s * 0.24, 0, airy(c, T.frame, top));
            if (!behindCrest(c, h)) c.lamps.push({ x: q[0], y: q[1] + s * 0.1, s, i });
        }
        if (s > 5) c.perch.push([b[0], b[1], s]);
    }
    function wires(g, c, L, z0, z1) {
        const x = L.x, y = GROUND + POLE, m = [x, y, (z0 + z1) / 2];
        if (c.depth([x, y, z0]) < 4 || c.depth([x, y, z1]) < 4) return;
        const s = c.scaleAt(m), col = airy(c, T.ink, m, 1.6);
        g.strokeStyle = css(col, 0.8);
        g.lineCap = 'round';
        for (const [dx, dy, sag, th] of [[-0.8, -0.2, 0.42, 1], [0, -0.14, 0.4, 1], [0.8, -0.2, 0.45, 1], [-0.5, -1.36, 0.5, 1], [0.5, -1.36, 0.48, 1], [0.1, -4.4, 0.7, 1.7]]) {
            g.lineWidth = clamp(s * 0.03 * th, 0.5, 1.5 * th);
            g.beginPath();
            for (let k = 0; k <= 10; k++) { const u = k / 10, q = c.pt([x + dx, y + dy - sag * 4 * u * (1 - u), lerp(z0, z1, u)]); if (k) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); }
            g.stroke();
        }
    }

    // ------------------------------------------------------------------ far away
    // The land's skyline by azimuth, in degrees of elevation: hills inland, none towards the sea.
    const HILLS = [{ base: 1.5, amp: 1.5, span: 13, s: 11, air: 0.8 }, { base: 0.5, amp: 1.2, span: 7, s: 23, air: 0.62 }];
    const hillEl = (L, az) => smooth(33, 62, Math.abs(az + 2)) * (L.base + L.amp * (0.5 + 0.5 * P.n1(L.s, az / L.span)) + 0.12 * P.n1(L.s + 4, az / 1.3));
    function far(g, c) {
        const v = c.view;
        HILLS.forEach((L, li) => {
            const pts = [[-30, v.cy + 6]];
            for (let X = -30; X <= W + 30; X += 6) { const az = Sky.dome(v, X, v.cy)[0]; pts.push([X, v.cy - v.f * Math.tan(hillEl(L, az) * DEG)]); }
            pts.push([W + 30, v.cy + 6]);
            if (pts.every((p) => p[1] > v.cy - 1.5)) return;
            const az = v.yaw, col = mix(T.hill, Sky.at(az, 1), L.air);
            grade(g, pts, [0, v.cy - 70], [0, v.cy], [tone(col, 0.02), col, mix(col, Sky.at(az, 0.5), 0.45)], { seed: 'hill' + li, wob: 0.4, dir: 0.2, streak: 0.5 });
            // woods on its flanks: darker dabs along the folds
            const r = P.rng('woods' + li);
            for (let i = 0; i < 70; i++) { const X = r() * W, az2 = Sky.dome(v, X, v.cy)[0], hy = v.f * Math.tan(hillEl(L, az2) * DEG); if (hy < 8) continue; P.dab(g, X, v.cy - hy * (0.15 + r() * 0.7), 14 + r() * 26, 4 + r() * 6, 0.2, tone(col, -0.04, 0.05), { alpha: 0.6, seed: i + li * 100 }); }
        });
        // The town goes on to the foot of the hills: three rows of roofs and blocks, each smaller
        // and paler than the one before it, with their windows; a line of pylons strides over it.
        const tr = P.rng('fartown'), yb = v.cy + 2;
        for (let li = 0; li < 3; li++) {
            const air = [0.7, 0.56, 0.42][li], hmax = [12, 19, 29][li], wmin = [7, 10, 14][li];
            for (let X = -20; X < W + 20;) {
                const az = Sky.dome(v, X, v.cy)[0], k = smooth(22, 38, Math.abs(az + 2)), w = wmin * (1 + tr() * 1.6), kind = tr(), hh = hmax * (0.35 + tr() * 0.65) * k, hue = tr(), x0 = X;
                X += w + tr() * 5;
                if (k < 0.15 || hh < 2.5) continue;
                const sky = Sky.at(az, 1), col = mix(mix(T.walls[Math.floor(hue * 7) % 7], T.violet, 0.4), sky, air), win = mix(mix(T.glass, T.violet, 0.3), sky, air * 0.8), on = mix(T.lit, sky, air * 0.35);
                if (kind < 0.55) {   // a house: its wall under a roof seen from the side
                    poly(g, [[x0, yb], [x0 + w, yb], [x0 + w, yb - hh * 0.55], [x0, yb - hh * 0.55]], col);
                    poly(g, [[x0 - 1.5, yb - hh * 0.5], [x0 + w + 1.5, yb - hh * 0.5], [x0 + w * 0.8, yb - hh], [x0 + w * 0.2, yb - hh]], mix(mix(T.roofs[Math.floor(hue * 13) % 6], T.violet, 0.3), sky, air));
                    if (hh > 5) for (let i = 0, n = Math.max(1, Math.round(w / 6)); i < n; i++) poly(g, [[x0 + (i + 0.25) * (w / n), yb - hh * 0.42], [x0 + (i + 0.75) * (w / n), yb - hh * 0.42], [x0 + (i + 0.75) * (w / n), yb - hh * 0.2], [x0 + (i + 0.25) * (w / n), yb - hh * 0.2]], tr() < 0.4 ? on : win);
                } else {             // a block of flats: its floors of windows, the hut and the tank on its roof
                    const top = yb - hh * 1.25, fl = Math.max(2, Math.round((hh * 1.25) / 4.2)), nx = Math.max(2, Math.round(w / 4.5));
                    poly(g, [[x0, yb], [x0 + w, yb], [x0 + w, top], [x0, top]], col);
                    poly(g, [[x0, yb], [x0 + w * 0.3, yb], [x0 + w * 0.3, top], [x0, top]], tone(col, -0.05, 0.05));
                    poly(g, [[x0 + w * 0.55, top], [x0 + w * 0.8, top], [x0 + w * 0.8, top - 3 - li], [x0 + w * 0.55, top - 3 - li]], tone(col, -0.04, 0.04));
                    for (let j = 0; j < fl; j++) for (let i = 0; i < nx; i++) { const lt = tr() < 0.35, wx = x0 + (i + 0.22) * (w / nx), wy = top + (j + 0.25) * ((yb - top) / fl); poly(g, [[wx, wy], [wx + (w / nx) * 0.56, wy], [wx + (w / nx) * 0.56, wy + ((yb - top) / fl) * 0.5], [wx, wy + ((yb - top) / fl) * 0.5]], lt ? on : win); }
                }
            }
        }
        const pyl = [[-86, 72], [-77, 52], [-70, 38], [-64.5, 28], [-60.4, 21], [-57.4, 16]].map(([az, h]) => [Sky.project(v, az, 0)[0], h, az]);
        if (Math.abs(-72 - v.yaw) < 60) {
            const arms = [[0.62, 0.21], [0.76, 0.25], [0.9, 0.17]];
            g.lineCap = 'round';
            pyl.forEach(([X, h, az], i) => {
                const col = mix(T.ink, Sky.at(az, 1.5), 0.5 + 0.06 * i), w = clamp(h * 0.022, 0.7, 1.5);
                for (const sg of [-1, 1]) rule(g, [X + sg * h * 0.13, yb], [X + sg * h * 0.03, yb - h], col, w, { taper: false });
                for (let k = 0; k < 6; k++) { const a = k / 6, b2 = (k + 1) / 6, wa = lerp(0.13, 0.03, a) * h, wb = lerp(0.13, 0.03, b2) * h; rule(g, [X - wa, yb - h * a], [X + wb, yb - h * b2], col, w * 0.7, { taper: false }); rule(g, [X + wa, yb - h * a], [X - wb, yb - h * b2], col, w * 0.7, { taper: false }); }
                for (const [ay, aw] of arms) { rule(g, [X - h * aw, yb - h * ay], [X + h * aw, yb - h * ay], col, w * 1.2, { taper: false }); for (const sg of [-1, 1]) rule(g, [X + sg * h * aw, yb - h * ay], [X + sg * h * 0.04, yb - h * (ay + 0.07)], col, w * 0.7, { taper: false }); }
                const nx = pyl[i + 1];
                if (!nx) return;
                g.strokeStyle = css(col, 0.75);
                g.lineWidth = w * 0.8;
                for (const [ay, aw] of arms) for (const sg of [-1, 1]) {
                    const a = [X + sg * h * aw, yb - h * ay + h * 0.03], b2 = [nx[0] + sg * nx[1] * aw, yb - nx[1] * ay + nx[1] * 0.03], sag = Math.abs(b2[0] - a[0]) * 0.07;
                    g.beginPath();
                    g.moveTo(a[0], a[1]);
                    g.quadraticCurveTo((a[0] + b2[0]) / 2, (a[1] + b2[1]) / 2 + sag * 2, b2[0], b2[1]);
                    g.stroke();
                }
            });
        }
        // the mast on the nearer hill
        const mz = -64, mx = Sky.project(v, mz, 0)[0], my = v.cy - v.f * Math.tan(hillEl(HILLS[1], mz) * DEG);
        if (Math.abs(mz - v.yaw) < 80 && mx > 0 && mx < W) {
            const col = mix(T.ink, Sky.at(mz, 1), 0.5);
            rule(g, [mx, my + 2], [mx, my - 46], col, 1.6, { taper: false });
            for (let k = 0; k < 5; k++) { rule(g, [mx - 5 + k, my - k * 9], [mx + 5 - k, my - k * 9 - 9], col, 0.9); rule(g, [mx + 5 - k, my - k * 9], [mx - 5 + k, my - k * 9 - 9], col, 0.9); }
            c.mast = overBank(c, mx) ? null : [mx, my - 48];
        }
        // towards the sea: a cape on the left with its lighthouse, an island
        for (const [a0, a1, el, seed] of [[-47, -9, 0.95, 'cape'], [12.5, 19, 0.36, 'isle']]) {
            const x0 = Sky.project(v, a0, 0)[0], x1 = Sky.project(v, a1, 0)[0];
            if (x1 < -20 || x0 > W + 20 || Math.abs(a0 - v.yaw) > 80) continue;
            const pts = [[x0, v.cy + 3]], col = mix(T.hill, Sky.at((a0 + a1) / 2, 0.6), 0.55);
            for (let i = 0; i <= 40; i++) { const u = i / 40, e = el * Math.sin(Math.PI * Math.min(1, u * 1.15)) ** 0.7 * (0.75 + 0.25 * P.n1(P.seedOf(seed), u * 7)) * (seed === 'cape' ? 1 - 0.55 * u : 1); pts.push([lerp(x0, x1, u), v.cy - v.f * Math.tan(e * DEG)]); }
            pts.push([x1, v.cy + 3]);
            grade(g, pts, [0, v.cy - 26], [0, v.cy + 2], [col, mix(col, Sky.at(a1, 0.3), 0.5)], { seed, wob: 0.3, streak: 0.4, dir: 0 });
            if (seed === 'cape') { const lx = lerp(x0, x1, 0.93), ly = pts[38][1]; rule(g, [lx, ly + 2], [lx, ly - 15], mix(T.frame, col, 0.3), 2.6, { taper: false }); c.light = overBank(c, lx) ? null : [lx, ly - 16]; }
        }
        // out at sea: the port's quay across the bay with its cranes, a freighter going out, a sail
        if (Math.abs(v.yaw) < 40) {
            const sea = (az) => mix(T.ink, Sky.at(az, 0.6), 0.6), X = (az) => Sky.project(v, az, 0)[0], y = v.cy + 0.5;
            const qc = sea(-1.6);
            poly(g, [[X(-2.7), y + 1], [X(-0.55), y + 1], [X(-0.55), y - 2.6], [X(-2.7), y - 2.6]], mix(qc, Sky.at(-1.6, 0.6), 0.25));
            for (const az of [-2.2, -1.55, -0.95]) {
                const x = X(az);
                for (const dx of [-4.5, 4.5]) rule(g, [x + dx, y - 2], [x + dx, y - 15], qc, 1.3, { taper: false });
                rule(g, [x - 6.5, y - 15], [x + 6.5, y - 15], qc, 1.6, { taper: false });
                rule(g, [x - 4.5, y - 9], [x + 4.5, y - 9], qc, 1, { taper: false });
                rule(g, [x - 5.5, y - 15], [x + 13, y - 24], qc, 1.4, { taper: false });
                rule(g, [x, y - 15], [x, y - 21], qc, 1.2, { taper: false });
                rule(g, [x, y - 21], [x + 13, y - 24], qc, 0.8, { taper: false });
                rule(g, [x + 12, y - 23.5], [x + 12, y - 12], qc, 0.7, { taper: false });
            }
            const sx = X(1.35), sc = sea(1.35);
            poly(g, [[sx - 24, y - 4.6], [sx + 22, y - 4.6], [sx + 26, y - 6.2], [sx + 23, y + 0.6], [sx - 22, y + 0.6]], sc);
            poly(g, [[sx - 22, y - 4.6], [sx - 12, y - 4.6], [sx - 12, y - 12], [sx - 22, y - 12]], mix(sc, T.frame, 0.25));
            poly(g, [[sx - 18.5, y - 12], [sx - 15, y - 12], [sx - 15, y - 16.5], [sx - 18.5, y - 16.5]], mix(sc, T.sign[0], 0.4));
            for (const dx of [-4, 9]) { rule(g, [sx + dx, y - 4.6], [sx + dx, y - 13], sc, 1, { taper: false }); rule(g, [sx + dx, y - 12], [sx + dx + 7, y - 8], sc, 0.8, { taper: false }); }
            rule(g, [sx - 24, y - 2], [sx + 24, y - 2], mix(sc, T.sign[0], 0.35), 1, { taper: false, alpha: 0.8 });
            const bx = X(4.6), bc = sea(4.6);
            poly(g, [[bx - 5, y - 1.6], [bx + 5, y - 1.6], [bx + 4, y + 0.6], [bx - 4, y + 0.6]], bc);
            poly(g, [[bx - 0.5, y - 2], [bx - 0.5, y - 11], [bx + 4.5, y - 2.4]], mix(T.frame, Sky.at(4.6, 1), 0.35));
        }
    }
    // the water's paint at a point of the frame: the sky above it, turned over and deepened, and
    // the nearer the deeper (water seen steeply gives back little of the sky), so the river runs
    // from the glow out at the horizon to a dark slate at our feet
    function waterAt(c, X, Y) {
        const v = c.view, [az, el] = Sky.dome(v, X, 2 * v.cy - Y), e = Math.max(0.2, el), k = clamp(e / 24);
        return mul(mix(Sky.at(az, e * 1.2 + 0.6), T.water, 0.16 + 0.5 * k), 1 - 0.3 * k);
    }
    // where on the frame the water's glitter gathers: under the sun's glow, or the frame's edge nearest it
    const sunX = (v) => Sky.project(v, clamp(Sky.SUN, v.yaw - 21, v.yaw + 21), 0)[0];
    function water(g, c) {
        const v = c.view, q = 6, y0 = v.cy - 2, w = Math.ceil((W + 80) / q), h = Math.ceil((H + 40 - y0) / q);
        if (h < 2) return;
        const t = document.createElement('canvas');
        t.width = w;
        t.height = h;
        const tg = t.getContext('2d'), im = tg.createImageData(w, h), d = im.data;
        for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { const col = waterAt(c, -40 + (x + 0.5) * q, y0 + (y + 0.5) * q); d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255; }
        tg.putImageData(im, 0, 0);
        g.imageSmoothingEnabled = true;
        g.drawImage(t, -40, y0, w * q, h * q);
        const r = P.rng('water/' + v.name), span = H - v.cy;
        // a breath of wind far out: long bands where the surface is ruffled and holds less sky
        for (let i = 0; i < 11; i++) { const u = 0.02 + r() * 0.42, Y = v.cy + 3 + u * span, X = r() * W, l = 260 + r() * 620, col = waterAt(c, X, Y); P.stroke(g, [[X - l / 2, Y], [X, Y + 1], [X + l / 2, Y]], 2 + u * 16, tone(col, -0.04, 0.07), { t0: 0.3, t1: 0.3, alpha: 0.5, seed: i + 40 }); }
        // the clouds in it, upside down and broken by the ripples into smears that lie level
        for (const cl of Sky.CLOUDS) {
            const q = cl.kind === 'cirrus' ? null : Sky.place(v, cl, 8);
            if (!q) continue;
            const base = 2 * v.cy - q.y, bar = cl.kind === 'bar';
            if (base > H + 20) continue;
            const tn = Sky.tones(cl.az, cl.el), n = Math.round(clamp((q.w * Math.min(q.h, H + 20 - base)) / (bar ? 420 : 900), 8, 220)), sd = P.seedOf(cl.seed);
            for (let i = 0; i < n; i++) {
                const u = r() ** (bar ? 1 : 0.85), hw = bar ? q.w / 2 : (q.w / 2) * Math.sqrt(Math.max(0, 1 - u ** 1.7)) * (0.8 + 0.2 * P.n1(sd, u * 5)), Y = base + u * q.h, X = q.x + (r() * 2 - 1) * hw, k = r(), a = 0.34 + r() * 0.3;
                if (Y > H + 10 || Y < v.cy + 4) continue;
                const d = (Y - v.cy) / span, l = (26 + d * 240) * (0.5 + r()), wd = 1.4 + d * 10 * (0.4 + r());
                const cc = bar ? tn.lit : u < 0.22 ? tn.sh : u < 0.45 ? (k < 0.5 ? tn.mid : tn.sh) : k < 0.6 ? tn.lit : tn.hi;
                P.stroke(g, [[X - l / 2, Y], [X, Y + (r() - 0.5) * wd * 0.5], [X + l / 2, Y]], wd, mix(waterAt(c, X, Y), cc, 0.55), { t0: 0.25, t1: 0.25, alpha: a, seed: i + sd % 977 });
            }
        }
        // ripples: level strokes that lengthen and fatten towards us, lighter and darker than the water under them
        for (let i = 0; i < 1500; i++) {
            const u = r() ** 1.9, Y = v.cy + 3 + u * span, X = r() * (W + 200) - 100, l = (6 + u * 170) * (0.4 + r()), wd = 0.8 + u * 6 * r(), col = waterAt(c, X, Y), k = r();
            P.stroke(g, [[X - l / 2, Y], [X, Y + (r() - 0.5) * wd], [X + l / 2, Y]], wd, k < 0.5 ? tone(col, -0.05, 0.08) : k < 0.86 ? tone(col, 0.045) : mix(col, T.glint, 0.6), { t0: 0.05, t1: 0.05, alpha: 0.5 + r() * 0.35, seed: i });
        }
        // far out they are a fine grain of short strokes
        for (let i = 0; i < 700; i++) {
            const u = r() ** 3 * 0.4, Y = v.cy + 3 + u * span, X = r() * (W + 100) - 50, l = (5 + u * 110) * (0.5 + r()), col = waterAt(c, X, Y), k = r();
            P.stroke(g, [[X - l / 2, Y], [X + l / 2, Y]], 0.8 + u * 5, k < 0.55 ? tone(col, -0.06, 0.09) : mix(col, Sky.at(v.yaw + 15, 3), 0.7), { t0: 0.1, t1: 0.1, alpha: 0.5 + r() * 0.3, seed: i + 3000 });
        }
        // near us each ripple has a dark trough under a light crest
        for (let i = 0; i < 150; i++) {
            const u = 0.3 + r() * 0.7, Y = v.cy + 3 + u * span, X = r() * (W + 200) - 100, l = (60 + u * 200) * (0.5 + r()), wd = 2 + u * 5, col = waterAt(c, X, Y);
            P.stroke(g, [[X - l / 2, Y + wd], [X, Y + wd * 1.4], [X + l / 2, Y + wd]], wd * 1.3, tone(col, -0.085, 0.11), { t0: 0.2, t1: 0.2, alpha: 0.55, seed: i + 2000 });
            P.stroke(g, [[X - l * 0.4, Y], [X, Y - wd * 0.3], [X + l * 0.4, Y]], wd * 0.7, mix(col, Sky.at(v.yaw + 20, 4), 0.7), { t0: 0.2, t1: 0.2, alpha: 0.65, seed: i + 2100 });
            if (i % 3 === 0) P.stroke(g, [[X - l * 0.2, Y - wd * 0.25], [X + l * 0.12, Y - wd * 0.3]], Math.max(1, wd * 0.22), T.glint, { t0: 0.2, t1: 0.2, alpha: 0.55, seed: i + 2200 });
        }
        // what the tide carries: lines of foam and bits of weed that string out along the current
        for (let i = 0; i < 9; i++) {
            const u = 0.25 + r() * 0.7, Y0 = v.cy + 3 + u * span, X0 = r() * W, n = 6 + Math.floor(r() * 9), sp = 14 + u * 60;
            for (let k = 0; k < n; k++) { const X = X0 + k * sp * (0.6 + r() * 0.8), Y = Y0 + (r() - 0.5) * (3 + u * 14), sz = (1.5 + u * 5) * (0.5 + r()); P.dab(g, X, Y, sz * 2.4, sz * 0.7, 0, k % 5 === 4 ? mix(T.leafDark, waterAt(c, X, Y), 0.4) : mix(T.frame, waterAt(c, X, Y), 0.25), { alpha: 0.8, seed: i * 20 + k }); }
        }
        // the last light lying on it towards where the sun went: a path of glitter that widens towards us
        const sx = sunX(v);
        for (let i = 0; i < 520; i++) {
            const u = r() ** 1.8, Y = v.cy + 2 + u * span * 0.95, X = sx + (r() + r() - 1) * (70 + u * 520) - u * 200, l = (4 + u * 52) * (0.5 + r());
            P.stroke(g, [[X - l / 2, Y], [X + l / 2, Y]], 0.9 + u * 3.6 * r(), i % 4 ? T.glint : mix(T.glint, T.warm, 0.5), { t0: 0.1, t1: 0.1, alpha: 0.45 + r() * 0.5, seed: i + 700 });
        }
        // the banks in the water: the blocks and the grass, darker, lying along each shore and broken at their edge
        for (const side of [-1, 1]) {
            const rb = P.rng('bankrefl' + side + c.view.name), tint = airy(c, mix(mix(T.concrete, T.grass, 0.45), T.violet, 0.3), [side * RIVER, 0, 120]);
            for (let z = -300; z < SHORE; z += 12) {
                const m = [side * (RIVER - 3), 0, z + 6];
                if (c.depth(m) < 6 || !inFrame(c, m, 300)) continue;
                const wd = 6.5, pts = c.poly([[side * RIVER, 0, z], [side * RIVER, 0, z + 12.2], [side * (RIVER - wd), 0, z + 12.2], [side * (RIVER - wd), 0, z]]), q = c.pt(m), sc = c.scaleAt(m), wc = waterAt(c, q[0], Math.max(q[1], c.view.cy + 4));
                poly(g, pts, mix(wc, tint, 0.34), 0.75);
                for (let k = 0; k < 7; k++) { const e = c.pt([side * (RIVER - wd * (0.75 + rb() * 0.5)), 0, z + rb() * 12]), l = sc * (1 + rb() * 2.5); P.stroke(g, [[e[0] - l, e[1]], [e[0] + l, e[1] + 0.5]], Math.max(1, sc * (0.08 + rb() * 0.14)), k % 2 ? wc : mix(wc, tint, 0.4), { t0: 0.15, t1: 0.15, alpha: 0.8, seed: k + z }); }
            }
        }
        rule(g, [-40, v.cy + 1], [W + 40, v.cy + 1], mix(Sky.at(v.yaw, 0), T.glint, 0.5), 1.6, { alpha: 0.7, taper: false });
    }
    // the land, to the horizon: one graded wash from the air into the ground's own colour
    function land(g, c, side) {
        const v = c.view, pts = c.poly([[side * RIVER, 0.2, -2500], [side * RIVER, 0.2, SHORE], [side * 7000, 0.2, SHORE], [side * 7000, 0.2, -2500]]);
        if (pts.length < 3) return;
        const hz = Sky.at(v.yaw + side * 20, 0.6);
        grade(g, pts, [0, v.cy], [0, Math.min(H, v.cy + 620)], [mix(T.road, hz, 0.78), mix(T.road, hz, 0.55), mix(T.road, hz, 0.3), mix(T.road, T.violet, 0.2), T.road], { seed: 'land' + side + v.name, wob: 0, dir: 0, streak: 0.6 });
    }
    const BOATS = [[84, -1, 0], [91.5, -1, 1], [99, -1, 2], [66, 1, 2], [112, 1, 0], [119.5, 1, 1]];   // moored under the banks: [z, side, hue]
    // The bank on one side between z0 and z1: revetment, grass, the path on the crest, the slope
    // down to the road. Painted in lengths, each its own patch of paint.
    function levee(g, c, side, z0, z1, riverOnly = false) {
        const strips = [
            { a: [RIVER, 0], b: [REV.x, REV.y], col: T.concrete, n: [-0.78, 0.62], kind: 'rev' },
            { a: [REV.x, REV.y], b: [CREST.x0, CREST.y], col: T.grass, n: [-0.78, 0.62], kind: 'grass' },
            { a: [CREST.x0, CREST.y], b: [CREST.x1, CREST.y], col: T.earth, n: [0, 1], kind: 'path' },
            { a: [CREST.x1, CREST.y], b: [FOOT, GROUND], col: T.grass, n: [0.72, 0.7], kind: 'grass', land: true },
            { a: [FOOT, GROUND], b: [ROAD, GROUND], col: T.road, n: [0, 1], kind: 'road', land: true },
        ];
        const step = 12, segs = [];
        for (let z = z0; z < z1; z += step) segs.push(z);
        segs.sort((a, b) => Math.abs(b + step / 2 - c.eye[2]) - Math.abs(a + step / 2 - c.eye[2]));
        for (const z of segs) {
            const za = z, zb = Math.min(z1, z + step) + 0.15;
            for (const st of strips) {
                const n = [side * st.n[0], st.n[1], 0], ctr = [side * (st.a[0] + st.b[0]) / 2, (st.a[1] + st.b[1]) / 2, (za + zb) / 2];
                if ((riverOnly && st.land) || !sees(c, ctr, n)) continue;
                const pts = c.poly([[side * st.a[0], st.a[1], za], [side * st.a[0], st.a[1], zb], [side * st.b[0], st.b[1], zb], [side * st.b[0], st.b[1], za]]);
                if (pts.length < 3) continue;
                const bb = P.bbox(pts);
                if (bb.x > W + 40 || bb.x + bb.w < -40 || bb.y > H + 40 || bb.w * bb.h < 1) continue;
                const s = c.depth(ctr) > 2 ? c.scaleAt(ctr) : 60, col = lit(c, st.col, n, ctr, st.kind === 'grass' ? 0.35 : 1), seed = st.kind + side + z, r = P.rng(seed);
                const q = (u, vv) => c.pt([side * lerp(st.a[0], st.b[0], vv), lerp(st.a[1], st.b[1], vv), lerp(za, zb, u)]);
                const safe = c.depth([ctr[0], ctr[1], za]) > 3;
                area(g, pts, col, { seed, wob: s > 10 ? 0.7 : 0.2, flat: s < 4, drift: st.kind === 'grass' ? 0.045 : 0.025, dir: 1.2 });
                if (!safe || s < 5) continue;
                if (st.kind === 'rev') {   // blocks: courses along the river, joints up the slope, the wet foot
                    for (const vv of [0.33, 0.66]) rule(g, q(0, vv), q(1, vv), tone(col, -0.08, 0.06), clamp(s * 0.05, 0.8, 2), { alpha: 0.6 });
                    if (s > 9) for (let k = 0; k < 6; k++) rule(g, q((k + 0.5 * (k % 2)) / 6, 0), q((k + 0.5 * (k % 2)) / 6, 1), tone(col, -0.07, 0.06), clamp(s * 0.04, 0.7, 1.6), { alpha: 0.45 });
                    poly(g, [q(0, 0), q(1, 0), q(1, 0.16), q(0, 0.13)], mix(col, T.leafDark, 0.45), 0.8);
                    rule(g, q(0, 1), q(1, 1), tone(col, 0.07), clamp(s * 0.08, 1, 3));
                    // the mark the high water leaves, what the rain washes down the blocks
                    const dk = tone(col, -0.08, 0.07), zi = Math.round(z / step), ink = airy(c, T.ink, ctr), lw = clamp(s * 0.05, 0.8, 2);
                    const slope = Math.hypot(REV.x - RIVER, REV.y), round = (u, vv, rad, n2 = 12) => Array.from({ length: n2 }, (_, i) => q(u + (Math.cos((i / n2) * 6.283) * rad) / (zb - za), vv + (Math.sin((i / n2) * 6.283) * rad) / slope));   // a round lying on the slope
                    poly(g, [q(0, 0.13), q(1, 0.16), q(1, 0.27 + r() * 0.07), q(0.5, 0.25 + r() * 0.07), q(0, 0.3)], dk, 0.4);
                    for (let k = 0; k < 6; k++) { const u = r() * 0.95, w = 0.012 + r() * 0.03, v0 = 0.3 + r() * 0.45; poly(g, [q(u, 1), q(u + w, 1), q(u + w * 0.7, v0), q(u + w * 0.2, v0)], dk, 0.28); }
                    if (((zi % 3) + 3) % 3 === 1 && s > 6) {   // a drain's mouth, and the long green stain under it
                        const u = 0.3 + r() * 0.4;
                        poly(g, [q(u - 0.018, 0.5), q(u + 0.018, 0.5), q(u + 0.04, 0.02), q(u - 0.04, 0.02)], mix(col, T.leafDark, 0.42), 0.6);
                        poly(g, round(u, 0.52, 0.5), tone(col, 0.07));
                        poly(g, round(u, 0.51, 0.36), mix(ink, col, 0.2));
                    }
                    if (s > 7) for (let k = 0; k < 2; k++) {   // rings to moor to
                        const u = (k + 0.3 + r() * 0.4) / 2;
                        poly(g, round(u, 0.42, 0.13, 6), dk);
                        strokeOf(g, round(u, 0.36, 0.17, 10), ink, lw * 0.8, true);
                    }
                    if (((zi % 4) + 4) % 4 === 3 && s > 6) {   // an iron ladder down to the water
                        const u = 0.12 + r() * 0.2, du = 0.5 / step;
                        for (const uu of [u, u + du]) rule(g, q(uu, 0.02), q(uu, 1.02), ink, lw, { taper: false });
                        for (let k = 1; k < 13; k++) rule(g, q(u, k / 13), q(u + du, k / 13), ink, lw * 0.8, { taper: false });
                    }
                    for (const [bz, sd] of BOATS) if (sd === side && bz >= za - 2 && bz < zb + 2 && s > 5) for (const dz of [-1.3, 1.5]) {   // old tyres where the boats lie against it
                        const u = (bz + dz - za) / (zb - za);
                        rule(g, q(u, 0.5), q(u, 0.2), ink, lw * 0.7, { alpha: 0.8 });
                        strokeOf(g, round(u, 0.15, 0.32), mix(ink, T.violet, 0.15), Math.max(1.3, s * 0.11), true);
                    }
                    // reeds standing in the water at its foot, and their dark in it
                    if (s > 4) for (let k = 0, nk = 1 + Math.floor(r() * 3); k < nk; k++) {
                        const u0 = r() * 0.9, wd = 0.04 + r() * 0.1, gd = airy(c, mix(T.grassDark, T.leafDark, 0.5), ctr), gl = airy(c, T.grass, ctr), gt = airy(c, mix(T.grassLit, T.warm, 0.3), ctr);
                        const a = q(u0, 0), b2 = q(u0 + wd, 0);
                        const wy = Math.max(a[1], b2[1]) + Math.max(1.5, s * 0.07), wl = Math.abs(b2[0] - a[0]) * 0.5 + s * 0.5;
                        if (!st.dry) P.stroke(g, [[mid(a, b2)[0] - wl, wy], [mid(a, b2)[0] + wl, wy + 1]], Math.max(1.2, s * 0.1), tone(waterAt(c, a[0], Math.max(a[1], c.view.cy + 4)), -0.07, 0.08), { t0: 0.3, t1: 0.3, alpha: 0.45, seed: k });
                        for (let j = 0, nj = Math.round(clamp(wd * step * 15, 9, 40)); j < nj; j++) {
                            const f = q(u0 + r() * wd, r() * 0.03), h = s * (0.6 + r() * 1.2), lean = (r() - 0.5) * h * 0.55, kk = r(), bend = kk < 0.3 ? (r() - 0.5) * h * 0.9 : 0;
                            P.stroke(g, [[f[0], f[1]], [f[0] + lean * 0.4, f[1] - h * 0.6], [f[0] + lean + bend, f[1] - h * (bend ? 0.8 : 1)]], clamp(s * (bend ? 0.05 : 0.065), 0.9, 2.6), kk < 0.4 ? gd : kk < 0.8 ? gl : gt, { t0: 1, t1: 0.15, alpha: 0.95, seed: k * 40 + j });
                            if (s > 8 && kk > 0.78) P.dab(g, f[0] + lean, f[1] - h, s * 0.09, s * 0.3, lean / h, airy(c, mix(T.wood[0], T.warm, 0.2), ctr), { seed: j });
                        }
                    }
                } else if (st.kind === 'grass') {   // patches of longer and shorter grass, blades where we stand near, a few flowers
                    const A = bb.w * bb.h, dk = airy(c, T.grassDark, ctr), lt2 = airy(c, T.grassLit, ctr);
                    for (let k = 0, n2 = Math.round(clamp(A / 2600, 4, 40)); k < n2; k++) { const p = q(r(), r()); P.dab(g, p[0], p[1], s * (1.3 + r() * 2.2), s * (0.07 + r() * 0.1), -0.08 + r() * 0.1, r() < 0.5 ? dk : tone(col, 0.05), { alpha: 0.24, seed: k + z }); }
                    if (s > 9) for (let k = 0, n2 = Math.round(clamp(A / 420, 10, 300)); k < n2; k++) { const p = q(r(), r()), l = Math.min(13, s * (0.1 + r() * 0.2)), k2 = r(); P.stroke(g, [[p[0], p[1]], [p[0] + (r() - 0.5) * l * 1.3, p[1] - l]], clamp(s * 0.05, 1, 2.2), k2 < 0.4 ? dk : k2 < 0.8 ? tone(col, 0.06) : lt2, { t0: 0.9, t1: 0.1, alpha: 0.7, seed: k }); }
                    if (s > 14) for (let k = 0; k < 12; k++) { const p = q(r(), r()); P.dab(g, p[0], p[1], s * 0.13, s * 0.11, 0, T.cloth[k % 4], { seed: k }); }
                    if (s > 6) {
                        const zi = Math.round(z / step);
                        if (((zi % 5) + 5) % 5 === (st.land ? 1 : 3)) {   // where people cut down the bank the grass is worn to the earth
                            const u0 = 0.15 + r() * 0.2, u1 = u0 + 0.45, w = 0.06, ec = lit(c, mix(T.earth, st.col, 0.3), n, ctr);
                            poly(g, [q(u0, 0), q(u0 + w, 0), q(lerp(u0, u1, 0.5) + w, 0.5), q(u1 + w, 1), q(u1, 1), q(lerp(u0, u1, 0.5) - w * 0.2, 0.5)], ec, 0.8);
                            for (let k = 0; k < 8; k++) { const v = r(), m = q(lerp(u0, u1, v) + (r() < 0.5 ? -0.01 : w + 0.01), v); P.dab(g, m[0], m[1], s * 0.5, s * 0.08, 0, col, { alpha: 0.8, seed: k + 70 }); }
                        }
                        for (let k = 0, nk = 2 + Math.floor(r() * 3); k < nk; k++) {   // clumps of taller weeds, some gone to seed
                            const m = q(r(), 0.1 + r() * 0.8), gd = airy(c, T.grassDark, ctr), gt = airy(c, mix(T.grassLit, T.warm, 0.25), ctr);
                            P.dab(g, m[0], m[1], s * 0.9, s * 0.2, 0, gd, { alpha: 0.5, seed: k + 90 });
                            for (let j = 0; j < 9; j++) { const bx = m[0] + (r() - 0.5) * s * 0.8, h = Math.min(26, s * (0.3 + r() * 0.45)), ln = (r() - 0.5) * h * 0.7; P.stroke(g, [[bx, m[1]], [bx + ln * 0.4, m[1] - h * 0.6], [bx + ln, m[1] - h]], clamp(s * 0.05, 0.9, 2.2), j % 3 ? gd : gt, { t0: 1, t1: 0.15, alpha: 0.9, seed: k * 20 + j }); if (s > 9 && j % 4 === 0) P.dab(g, bx + ln, m[1] - h, s * 0.1, s * 0.1, 0, j % 8 ? T.cloth[3] : T.frame, { seed: j }); }
                        }
                    }
                } else if (st.kind === 'path') {   // two worn tracks and the grass creeping in
                    for (const vv of [0.3, 0.7]) rule(g, q(0, vv), q(1, vv), tone(col, 0.05), clamp(s * 0.35, 1, 14), { alpha: 0.5 });
                    for (let k = 0; k < 14; k++) { const p = q(r(), r() < 0.5 ? r() * 0.1 : 1 - r() * 0.1), gc = airy(c, r() < 0.5 ? T.grass : T.grassDark, ctr); P.dab(g, p[0], p[1], s * (0.3 + r() * 0.5), s * (0.05 + r() * 0.05), 0, gc, { alpha: 0.75, seed: k }); if (s > 9) for (let j = 0; j < 3; j++) { const l = Math.min(11, s * (0.1 + r() * 0.14)), bx = p[0] + (r() - 0.5) * s * 0.4; P.stroke(g, [[bx, p[1]], [bx + (r() - 0.5) * l, p[1] - l]], clamp(s * 0.05, 1, 2), gc, { t0: 0.9, t1: 0.1, alpha: 0.8, seed: k * 3 + j }); } }
                    if (s > 11) for (let k = 0; k < 40; k++) { const m = q(r(), 0.08 + r() * 0.84); P.dab(g, m[0], m[1], s * 0.06, s * 0.04, 0, r() < 0.5 ? tone(col, 0.09) : tone(col, -0.1, 0.06), { alpha: 0.7, seed: k + 30 }); }
                    if (side < 0 && s > 4) {   // the low sun lays the rail across the path
                        const y = CREST.y + 0.03, xr = side * (CREST.x0 + 0.25), dx = SHD[0] * SHK, dz = SHD[1] * SHK, sh = [];
                        for (const [h, w] of [[1, 0.09], [0.55, 0.07]]) sh.push(boxed(c.poly([[xr + dx * h, y, za + dz * h], [xr + dx * h, y, zb + dz * h], [xr + dx * h - w, y, zb + dz * h], [xr + dx * h - w, y, za + dz * h]])));
                        for (let zz = z; zz < z + step; zz += 2) sh.push(boxed(c.poly([[xr, y, zz], [xr + dx, y, zz + dz], [xr + dx - 0.1, y, zz + dz], [xr - 0.1, y, zz]])));
                        shade(g, sh, 0.75);
                    }
                } else if (s > 6) {   // the road: its white edge line, mended patches, a manhole
                    rule(g, q(0, 0.1), q(1, 0.1), mix(T.frame, col, 0.4), clamp(s * 0.1, 0.8, 3), { alpha: 0.8, dry: 0.3 });
                    for (let k = 0; k < 2; k++) { const u = r() * 0.7, vv = 0.2 + r() * 0.5; poly(g, [q(u, vv), q(u + 0.1 + r() * 0.2, vv), q(u + 0.1 + r() * 0.2, vv + 0.25), q(u, vv + 0.25)], tone(col, k ? -0.04 : 0.035), 0.6); }
                    if (s > 9) { const m = q(0.3 + r() * 0.4, 0.55); P.dab(g, m[0], m[1], s * 0.7, s * 0.34, 0, tone(col, -0.07, 0.05)); P.dab(g, m[0], m[1], s * 0.5, s * 0.22, 0, tone(col, -0.02)); }
                    rule(g, q(0, 0.97), q(1, 0.97), tone(col, 0.07), clamp(s * 0.08, 0.8, 2.6), { alpha: 0.8 });
                    if (s > 8) for (const u of [0.2, 0.7]) poly(g, [q(u, 0.9), q(u + 0.05, 0.9), q(u + 0.05, 0.96), q(u, 0.96)], tone(col, -0.14, 0.08), 0.8);
                    if (s > 9) for (let k = 0; k < 3; k++) { const u = r(), v = 0.15 + r() * 0.7; rule(g, q(u, v), q(u + 0.08 + r() * 0.2, v + (r() - 0.5) * 0.2), tone(col, -0.1, 0.06), clamp(s * 0.03, 0.7, 1.4), { alpha: 0.5, wob: 0.6 }); }
                }
            }
            // the rail along the crest on the river's side, and a flight of steps every so often
            const pr = [side * (CREST.x0 + 0.25), CREST.y, z + step / 2];
            if (c.depth(pr) > 4 && inFrame(c, pr, 100)) {
                const s = c.scaleAt(pr), col = airy(c, mix(T.frame, T.violet, 0.3), pr);
                if (s > 3.5) {
                    for (const hh of [1, 0.55]) line(g, c, [pr[0], CREST.y + hh, z], [pr[0], CREST.y + hh, z + step], col, clamp(s * 0.06, 0.8, 2.4), { taper: false });
                    for (let zz = z; zz < z + step; zz += 2) line(g, c, [pr[0], CREST.y, zz], [pr[0], CREST.y + 1, zz], col, clamp(s * 0.07, 0.8, 2.6), { taper: false });
                }
                if (((Math.round(z / step) % 5) + 5) % 5 === 2 && s > 3) {   // steps down the revetment to the water
                    const st2 = lit(c, T.concrete, [-side * 0.78, 0.62, 0], pr);
                    const qs = (u, vv) => c.pt([side * lerp(RIVER, CREST.x0, vv), lerp(0, CREST.y, vv), z + 3 + u * 2.4]);
                    poly(g, [qs(0, 0), qs(1, 0), qs(1, 1), qs(0, 1)], tone(st2, 0.03));
                    for (let k = 1; k < 16; k++) rule(g, qs(0, k / 16), qs(1, k / 16), tone(st2, -0.1, 0.08), clamp(s * 0.05, 0.7, 1.8), { alpha: 0.7 });
                    const rz = z + 3 + (c.eye[2] < z ? 2.4 : 0);
                    line(g, c, [side * RIVER, 0.9, rz], [side * CREST.x0, CREST.y + 0.9, rz], col, clamp(s * 0.06, 0.8, 2.2), { taper: false });
                    for (const vv of [0, 0.33, 0.66, 1]) line(g, c, [side * lerp(RIVER, CREST.x0, vv), lerp(0, CREST.y, vv), rz], [side * lerp(RIVER, CREST.x0, vv), lerp(0, CREST.y, vv) + 0.9, rz], col, clamp(s * 0.06, 0.8, 2.2), { taper: false });
                }
                if (!riverOnly && ((Math.round(z / step) % 5) + 5) % 5 === 4 && s > 3) {   // and down the grass to the road, with a handrail
                    const st2 = lit(c, T.concrete, [side * 0.72, 0.7, 0], pr), ql = (u, vv) => c.pt([side * lerp(CREST.x1, FOOT, vv), lerp(CREST.y, GROUND, vv), z + 5 + u * 1.8]);
                    poly(g, [ql(0, 0), ql(1, 0), ql(1, 1), ql(0, 1)], st2);
                    for (let k = 1; k < 18; k++) rule(g, ql(0, k / 18), ql(1, k / 18), tone(st2, -0.1, 0.08), clamp(s * 0.05, 0.7, 1.8), { alpha: 0.7 });
                    line(g, c, [side * CREST.x1, CREST.y + 0.9, z + 5], [side * FOOT, GROUND + 0.9, z + 5], col, clamp(s * 0.06, 0.8, 2.2), { taper: false });
                    for (const vv of [0, 0.5, 1]) line(g, c, [side * lerp(CREST.x1, FOOT, vv), lerp(CREST.y, GROUND, vv), z + 5], [side * lerp(CREST.x1, FOOT, vv), lerp(CREST.y, GROUND, vv) + 0.9, z + 5], col, clamp(s * 0.06, 0.8, 2.2), { taper: false });
                }
            }
        }
    }

    // ------------------------------------------------------------------ the railway
    const steel = (c, p, k = 1) => airy(c, mix(T.steelDark, T.steel, k), p);
    // one side of the truss (zp: its plane): chords, posts, diagonals, gussets
    function truss(g, c, zp, k) {
        const R = RAIL, s = c.scaleAt([0, R.y, zp]), w = (m) => Math.max(1.1, s * m), n = Math.round((2 * R.end) / R.panel), col = steel(c, [0, R.y, zp], k), lt = mix(col, T.warm, 0.35);
        for (let i = 0; i <= n; i++) {
            const x = -R.end + i * R.panel, pier = i === 0 || i === n || i === n / 2;
            line(g, c, [x, R.y - 0.6, zp], [x, R.top, zp], col, w(pier ? 0.46 : 0.3), { taper: false });
            if (i < n) { const up = (i + (i >= n / 2 ? 1 : 0)) % 2 === 0; line(g, c, [x, up ? R.y - 0.6 : R.top, zp], [x + R.panel, up ? R.top : R.y - 0.6, zp], col, w(0.26), { taper: false }); }
            if (s > 7 && (k < 1 || s < 8.5)) for (const y of [R.y - 0.6, R.top]) { const q = c.pt([x, y, zp]); P.dab(g, q[0], q[1], w(1.1), w(0.9), 0, col); }
            else if (s > 7) for (const [y, d] of [[R.y - 0.6, 1], [R.top, -1]]) {   // the gusset where the members meet, and its rivets
                const pl = [[-1.05, -0.3], [1.05, -0.3], [1.05, 0.4], [0.5, 1.1], [-0.5, 1.1], [-1.05, 0.4]].map(([dx, dy]) => c.pt([x + dx, y + dy * d, zp]));
                poly(g, pl, mix(col, T.warm, 0.14));
                strokeOf(g, pl, tone(col, -0.1, 0.08), Math.max(0.8, s * 0.04), true);
                if (s > 10) for (const [dx, dy] of [[-0.75, 0.05], [-0.25, 0.05], [0.25, 0.05], [0.75, 0.05], [-0.3, 0.6], [0.3, 0.6]]) { const q = c.pt([x + dx, y + dy * d, zp]); P.dab(g, q[0], q[1], Math.max(1.3, s * 0.11), Math.max(1.3, s * 0.11), 0, tone(col, -0.14, 0.1)); }
            }
        }
        for (const [y, m] of [[R.top, 0.5], [R.y - 0.6, 0.62]]) {
            line(g, c, [-R.end, y, zp], [R.end, y, zp], col, w(m), { taper: false });
            line(g, c, [-R.end, y + m * 0.3, zp], [R.end, y + m * 0.3, zp], lt, w(m * 0.3), { taper: false, alpha: 0.8 });
            if (k === 1 && s > 11) for (let x = -R.end + 0.4; x < R.end; x += 0.7) { const q = c.pt([x, y - m * 0.18, zp]); P.dab(g, q[0], q[1], 1.5, 1.5, 0, tone(col, -0.13, 0.1), { alpha: 0.8 }); }   // rivets along the chords
        }
    }
    // What of the railway lies behind the train (part 'back') and in front of it ('fore').
    function railway(g, c, part) {
        const R = RAIL, far = R.z + R.half, near = R.z - R.half, s = c.scaleAt([0, R.y, R.z]);
        const conc = (p, n) => lit(c, T.concrete, n, p);
        if (part === 'back') {
            // the viaduct's columns and the masts of the overhead line, far side
            for (const side of [-1, 1]) for (let x = R.end + 9; x < 640; x += 12) {
                const px = side * x, p = [px, GROUND, R.z];
                if (!inFrame(c, [px, R.y, R.z], 60)) continue;
                const q = map(c, [px - 0.8, GROUND, near + 0.6], [1.6, 0, 0], [0, R.deck - GROUND, 0]);
                poly(g, rect(q, 0, 1, 0, 1), conc(p, [0, 0, -1]));
                poly(g, rect(q, 0, 0.3, 0, 1), tone(conc(p, [0, 0, -1]), -0.07, 0.06));
                if (Math.round(x / 12) % 2 === 0) { const col = airy(c, T.ink, [px, R.top, far]); line(g, c, [px, R.y, far + 0.4], [px, R.y + 6.4, far + 0.4], col, Math.max(1, s * 0.16), { taper: false }); line(g, c, [px, R.y + 5.6, far + 0.4], [px, R.y + 5.6, R.z - 0.6], col, Math.max(0.8, s * 0.1), { taper: false }); }
            }
            // the pier in the river and the two abutments on the banks
            for (const [px, wd] of [[0, 2.4], [-R.end - 1.2, 3.4], [R.end + 1.2, 3.4]]) {
                const p = [px, 5, R.z], q = map(c, [px - wd / 2, px ? 2.5 : 0, near - 0.5], [wd, 0, 0], [0, R.deck - (px ? 2.5 : 0), 0]), col = conc(p, [0, 0, -1]);
                area(g, rect(q, 0, 1, 0, 1), col, { seed: 'pier' + px, wob: 0.4 });
                poly(g, rect(q, 0, 0.28, 0, 1), tone(col, -0.08, 0.07));
                poly(g, rect(q, -0.12, 1.12, 0.9, 1), tone(col, 0.04));
                if (s > 6) for (let y = 1.5; y < R.deck - (px ? 2.5 : 0) - 1; y += 1.5) rule(g, q(0, y / (R.deck - (px ? 2.5 : 0))), q(1, y / (R.deck - (px ? 2.5 : 0))), tone(col, -0.09, 0.06), Math.max(0.8, s * 0.05), { alpha: 0.4 });
                if (!px && s > 6) {   // the gauge that reads the water's height
                    poly(g, rect(q, 0.56, 0.8, 0.06, 0.4), airy(c, T.frame, p));
                    for (let k2 = 0; k2 < 9; k2++) rule(g, q(0.56, 0.08 + k2 * 0.036), q(k2 % 2 ? 0.66 : 0.72, 0.08 + k2 * 0.036), airy(c, k2 % 4 ? T.ink : T.sign[0], p), Math.max(0.8, s * 0.05), { taper: false });
                }
                if (!px) { poly(g, rect(q, -0.2, 1.2, 0, 0.1), tone(col, -0.14, 0.1)); for (let k = 0; k < 5; k++) rule(g, q(0.2 + k * 0.15, 0.9), q(0.2 + k * 0.15, 0.3 + 0.1 * (k % 3)), tone(col, -0.1, 0.05), Math.max(1, s * 0.12), { alpha: 0.35 }); }
            }
            truss(g, c, far, 0.35);
            // the bracing overhead, between the two sides
            const col = steel(c, [0, R.top, R.z], 0.2), n = Math.round((2 * R.end) / R.panel);
            for (let i = 0; i < n; i++) { const x = -R.end + i * R.panel; line(g, c, [x, R.top, near], [x + R.panel, R.top, far], col, Math.max(0.9, s * 0.14), { taper: false }); line(g, c, [x, R.top, far], [x + R.panel, R.top, near], col, Math.max(0.9, s * 0.14), { taper: false }); line(g, c, [x, R.top, near], [x, R.top, far], col, Math.max(1, s * 0.2), { taper: false }); }
            // the overhead line
            line(g, c, [-640, R.y + 5.2, R.z], [640, R.y + 5.2, R.z], airy(c, T.ink, [0, R.top, R.z]), Math.max(0.7, s * 0.05), { taper: false, alpha: 0.8 });
            return;
        }
        // the viaduct's deck and parapet on our side, with the stains under its drains
        for (const side of [-1, 1]) {
            const x0 = side * R.end, x1 = side * 640, p = [side * 120, R.y, near], col = conc(p, [0, 0, -1]);
            const q = map(c, [Math.min(x0, x1), R.deck, near], [Math.abs(x1 - x0), 0, 0], [0, R.y + 1 - R.deck, 0]);
            const pts = c.poly([[x0, R.deck, near], [x1, R.deck, near], [x1, R.y + 1, near], [x0, R.y + 1, near]]);
            area(g, pts, col, { seed: 'deck' + side, wob: 0.3, dir: 0 });
            const hh = R.y + 1 - R.deck;
            poly(g, c.poly([[x0, R.deck, near], [x1, R.deck, near], [x1, R.deck + hh * 0.3, near], [x0, R.deck + hh * 0.3, near]]), tone(col, -0.09, 0.08), 0.85);
            line(g, c, [x0, R.y + 1, near], [x1, R.y + 1, near], tone(col, 0.07), Math.max(1, s * 0.14), { taper: false });
            line(g, c, [x0, R.deck + hh * 0.55, near], [x1, R.deck + hh * 0.55, near], tone(col, -0.06), Math.max(0.8, s * 0.07), { taper: false, alpha: 0.6 });
            if (s > 4) for (let x = 6; x < 616; x += 12) { const u = x / 617; if (c.depth([Math.min(x0, x1) + x, R.y, near]) < 8) continue; rule(g, q(u, 0.5), q(u, 0.05), tone(col, -0.1, 0.05), Math.max(1, s * 0.22), { alpha: 0.3 }); rule(g, q(u + 0.008, 1), q(u + 0.008, 0), tone(col, -0.05), Math.max(0.7, s * 0.05), { alpha: 0.5 }); }
        }
        // the floor of the bridge and the truss on our side
        const fl = steel(c, [0, R.y, near], 0.75);
        const pts = c.poly([[-R.end, R.deck + 0.2, near], [R.end, R.deck + 0.2, near], [R.end, R.y - 0.3, near], [-R.end, R.y - 0.3, near]]);
        poly(g, pts, tone(fl, -0.05));
        truss(g, c, near, 1);
        const ink = airy(c, T.ink, [0, R.top, near]), stl = steel(c, [0, R.y, near], 0.4), lw = Math.max(0.8, s * 0.07);
        // the walkway's rail along the bridge, the bridge's name on its girder
        if (s > 6) {
            line(g, c, [-R.end, R.y + 0.55, near - 0.1], [R.end, R.y + 0.55, near - 0.1], stl, lw, { taper: false });
            for (let x = -R.end; x <= R.end + 0.01; x += R.panel / 2) line(g, c, [x, R.y - 0.3, near - 0.1], [x, R.y + 0.55, near - 0.1], stl, lw * 0.9, { taper: false });
            const q = map(c, [-2.5, R.deck + 0.22, near - 0.05], [5, 0, 0], [0, 0.86, 0]);
            poly(g, rect(q, 0, 1, 0, 1), airy(c, T.sign[3], [0, R.y, near]));
            for (const [u0, v0, u1, v1] of [[0, 0, 1, 0], [1, 0, 1, 1], [1, 1, 0, 1], [0, 1, 0, 0]]) rule(g, q(u0, v0), q(u1, v1), stl, Math.max(0.8, s * 0.05));
            const cell = (i) => { const o = q(0.06 + i * 0.18, 0.88), e = q(0.06 + (i + 0.82) * 0.18, 0.88), d = q(0.06 + i * 0.18, 0.12); return { o, u: [e[0] - o[0], e[1] - o[1]], v: [d[0] - o[0], d[1] - o[1]] }; };
            P.letter(g, 'カモメバシ', cell, { col: airy(c, T.ink, [0, R.y, near]), w: clamp(s * 0.075, 0.9, 2.6) });
        }
        // on the viaduct: the masts on our side with their arms and insulators, the cables' trough, a signal
        for (const side of [-1, 1]) {
            for (let x = R.end + 9; x < 640; x += 24) {
                const px = side * (x + 12 * ((Math.round(x / 12) % 2 === 0) ? 0 : 1)), m = [px, R.y + 3, near];
                if (c.depth(m) < 8 || !inFrame(c, m, 80)) continue;
                const ms = c.scaleAt(m), mc = airy(c, T.ink, m), mw = Math.max(1, ms * 0.16);
                line(g, c, [px, R.y + 1, near - 0.35], [px, R.y + 6.6, near - 0.35], mc, mw, { taper: false });
                line(g, c, [px, R.y + 5.9, near - 0.35], [px, R.y + 5.9, R.z + 0.5], mc, mw * 0.6, { taper: false });
                line(g, c, [px, R.y + 6.5, near - 0.35], [px, R.y + 5.9, R.z - 0.4], mc, mw * 0.4, { taper: false });
                if (ms > 4) for (const dz of [0.9, 2.2]) { const q = c.pt([px, R.y + 5.75, near - 0.35 + dz]); P.dab(g, q[0], q[1], Math.max(1.6, ms * 0.14), Math.max(2, ms * 0.3), 0, airy(c, T.frame, m)); }
            }
            const x0 = side * R.end, x1 = side * 640, tc = tone(conc([side * 120, R.y, near], [0, 0, -1]), -0.12, 0.08);
            line(g, c, [x0, R.y + 0.42, near - 0.12], [x1, R.y + 0.42, near - 0.12], tc, Math.max(1, s * 0.16), { taper: false });
            if (s > 5) for (let x = R.end + 3; x < 400; x += 6) { const px = side * x; if (c.depth([px, R.y, near]) > 8 && inFrame(c, [px, R.y, near], 40)) line(g, c, [px, R.y + 0.5, near - 0.12], [px, R.y + 0.15, near - 0.12], tc, Math.max(1, s * 0.1), { taper: false }); }
            const sp = [side * (R.end + 14), R.y + 1, near - 0.3], q = c.pt([sp[0], R.y + 4.4, sp[2]]), ss = c.scaleAt(sp);
            if (c.depth(sp) > 8 && inFrame(c, sp, 60) && ss > 4) {
                line(g, c, sp, [sp[0], R.y + 4.9, sp[2]], ink, Math.max(1, ss * 0.12), { taper: false });
                poly(g, [[q[0] - ss * 0.3, q[1] - ss * 0.75], [q[0] + ss * 0.3, q[1] - ss * 0.75], [q[0] + ss * 0.3, q[1] + ss * 0.75], [q[0] - ss * 0.3, q[1] + ss * 0.75]], ink);
                if (side < 0) { P.dab(g, q[0], q[1] + ss * 0.35, ss * 0.3, ss * 0.3, 0, T.red); P.dab(g, q[0], q[1] - ss * 0.3, ss * 0.28, ss * 0.28, 0, mix(ink, T.frame, 0.25)); }
            }
        }
        for (let i = 0, n = Math.round((2 * R.end) / R.panel); i <= n; i += 2) c.perch.push([...c.pt([-R.end + i * R.panel + 1.3, R.top + 0.25, near]), s]);
    }
    // the bridge in the water under it: the pier's dark smear broken by the ripples, the truss a faint band
    function reflections(g, c) {
        const R = RAIL, a = c.pt([0, 0, R.z - R.half]), s = c.scaleAt([0, 0, R.z]);
        // two buoys mark the channel: a red can and a green cone, each with its number and its dark in the water
        for (const [x, z, cone, n] of [[8.5, 86, false, '4'], [-7.5, 124, true, '3']]) {
            const p = [x, 0, z];
            if (c.depth(p) < 8 || !inFrame(c, p, 60)) continue;
            const q = c.pt(p), sc = c.scaleAt(p), col = airy(c, cone ? pc('#5fae8f') : T.sign[0], p), wc = waterAt(c, q[0], q[1]), w = sc * 0.42, h = sc * 1.25;
            P.stroke(g, [[q[0], q[1]], [q[0] + sc * 0.15, q[1] + h * 0.55], [q[0] - sc * 0.1, q[1] + h * 1.1]], w * 1.5, mix(wc, col, 0.45), { t0: 1, t1: 0.2, alpha: 0.6, seed: z });
            P.dab(g, q[0], q[1], w * 3.4, Math.max(2, sc * 0.3), 0, tone(wc, -0.1, 0.1), { alpha: 0.7, seed: z + 1 });
            poly(g, cone ? [[q[0] - w, q[1]], [q[0] + w, q[1]], [q[0] + w * 0.25, q[1] - h], [q[0] - w * 0.25, q[1] - h]] : [[q[0] - w, q[1]], [q[0] + w, q[1]], [q[0] + w, q[1] - h * 0.8], [q[0] - w, q[1] - h * 0.8]], col);
            poly(g, cone ? [[q[0] - w, q[1]], [q[0] - w * 0.3, q[1]], [q[0] - w * 0.08, q[1] - h], [q[0] - w * 0.25, q[1] - h]] : [[q[0] - w, q[1]], [q[0] - w * 0.3, q[1]], [q[0] - w * 0.3, q[1] - h * 0.8], [q[0] - w, q[1] - h * 0.8]], tone(col, -0.1, 0.1));
            rule(g, [q[0], q[1] - h * (cone ? 1 : 0.8)], [q[0], q[1] - h * 1.5], airy(c, T.ink, p), Math.max(1, sc * 0.06), { taper: false });
            P.dab(g, q[0], q[1] - h * 1.5, Math.max(2, sc * 0.2), Math.max(2, sc * 0.2), 0, airy(c, T.frame, p));
            if (sc > 9) P.letter(g, n, { o: [q[0] - w * 0.45, q[1] - h * 0.68], u: [w * 0.9, 0], v: [0, h * 0.42] }, { col: airy(c, T.frame, p), w: clamp(sc * 0.06, 0.9, 2.4) });
        }
        // a set net's floats strung in a bow off the left bank
        for (let k = 0; k < 11; k++) {
            const u = k / 10, p = [-16.5 + u * 7.5 + Math.sin(u * 3.1416) * 1.6, 0, 55 + u * 15];
            if (c.depth(p) < 8 || !inFrame(c, p, 40)) continue;
            const q = c.pt(p), sc = c.scaleAt(p), col = airy(c, k % 5 === 0 ? pc('#f2a45c') : T.frame, p), rr = Math.max(1.6, sc * (k % 5 === 0 ? 0.26 : 0.15));
            P.stroke(g, [[q[0] - rr, q[1] + rr * 0.6], [q[0] + rr, q[1] + rr * 0.7]], Math.max(1, rr * 0.5), tone(waterAt(c, q[0], q[1]), -0.1, 0.1), { t0: 0.2, t1: 0.2, alpha: 0.6, seed: k });
            if (k < 10) { const p2 = [-16.5 + (u + 0.1) * 7.5 + Math.sin((u + 0.1) * 3.1416) * 1.6, 0, 55 + (u + 0.1) * 15]; if (c.depth(p2) > 8) { const q2 = c.pt(p2); rule(g, q, [(q[0] + q2[0]) / 2, (q[1] + q2[1]) / 2 + sc * 0.12], tone(waterAt(c, q[0], q[1]), -0.14, 0.1), Math.max(0.8, sc * 0.04), { alpha: 0.5 }); rule(g, [(q[0] + q2[0]) / 2, (q[1] + q2[1]) / 2 + sc * 0.12], q2, tone(waterAt(c, q[0], q[1]), -0.14, 0.1), Math.max(0.8, sc * 0.04), { alpha: 0.5 }); } }   // the rope between them, just under the water
            P.dab(g, q[0], q[1] - rr * 0.2, rr * 2, rr * 1.7, 0, col, { seed: k + 10 });
            P.dab(g, q[0] + rr * 0.12, q[1] + rr * 0.2, rr * 1.6, rr * 0.8, 0, tone(col, -0.13, 0.1), { alpha: 0.85, seed: k + 15 });
            P.dab(g, q[0] - rr * 0.25, q[1] - rr * 0.55, rr * 0.7, rr * 0.45, -0.5, mix(col, T.glint, 0.6), { seed: k + 20 });
        }
        if (a[1] > H) return;
        const col = tone(waterAt(c, a[0], a[1] + 30), -0.13, 0.12), len = s * (R.deck + 2);
        P.stroke(g, [[a[0], a[1]], [a[0] + 2, a[1] + len * 0.5], [a[0] - 3, a[1] + len]], s * 2.5, col, { t0: 1, t1: 0.2, alpha: 0.6 });
        const r = P.rng('refl' + c.view.name), zp = R.z - R.half, red = mix(steel(c, [0, R.y, R.z], 0.7), waterAt(c, a[0], a[1] + s * 15), 0.4);
        // the truss upside down, member by member, as the ripples break it: slivers lying level
        const sliver = (x, y, wide) => {
            const q = c.pt([x, -y, zp]);
            if (q[1] > H + 10 || q[0] < -40 || q[0] > W + 40) return;
            const l = s * wide * (0.5 + r()), dx = (r() - 0.5) * s * 0.45;
            P.stroke(g, [[q[0] + dx - l / 2, q[1]], [q[0] + dx + l / 2, q[1] + (r() - 0.5) * 1.5]], Math.max(1, s * (0.1 + r() * 0.12)), red, { t0: 0.1, t1: 0.1, alpha: 0.26 + r() * 0.34, seed: Math.round(q[0] * 3 + q[1] * 7) });
        };
        const member = (p0, p1, wide, every) => { const n = Math.max(2, Math.round(Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) / every)); for (let i = 0; i <= n; i++) if (r() < 0.8) sliver(lerp(p0[0], p1[0], i / n), lerp(p0[1], p1[1], i / n), wide); };
        member([-R.end, R.y - 0.6], [R.end, R.y - 0.6], 2.2, 0.9);
        member([-R.end, R.top], [R.end, R.top], 2, 0.9);
        for (let i = 0, n = Math.round((2 * R.end) / R.panel); i <= n; i++) {
            const x = -R.end + i * R.panel, up = (i + (i >= n / 2 ? 1 : 0)) % 2 === 0;
            member([x, R.y - 0.6], [x, R.top], 0.55, 0.42);
            if (i < n) member([x, up ? R.y - 0.6 : R.top], [x + R.panel, up ? R.top : R.y - 0.6], 0.5, 0.42);
        }
        for (let i = 0; i < 16; i++) { const Y = a[1] + len * r(), l = s * (1.5 + r() * 2.5); P.stroke(g, [[a[0] - l, Y], [a[0] + l, Y + 1]], 1 + s * 0.12 * r(), waterAt(c, a[0], Y), { t0: 0.1, t1: 0.1, alpha: 0.85, seed: i + 300 }); }
    }
    // the sea walls beyond the shore and what is moored under the bank
    // (walls: the sea walls and their beacons too; pick(side): which bank's boats to paint now)
    function harbour(g, c, walls, pick) {
        for (const side of walls ? [-1, 1] : []) {
            const p = [side * (RIVER + 1.5), 1, SHORE + 30], col = lit(c, T.concrete, [0, 0.4, -0.9], p), s = c.scaleAt(p);
            const pts = c.poly([[side * RIVER, 0, SHORE], [side * (RIVER + 3), 0, SHORE], [side * (RIVER + 3), 0, SHORE + 60], [side * RIVER, 0, SHORE + 60]]);
            const up = c.poly([[side * RIVER, 0, SHORE - 2], [side * (RIVER + 3), 0, SHORE - 2], [side * (RIVER + 3), 2.2, SHORE - 2], [side * RIVER, 2.2, SHORE - 2]]);
            poly(g, pts, tone(col, -0.05));
            poly(g, up, col);
            const tip = c.pt([side * (RIVER + 1.5), 2.2, SHORE + 58]), base = c.pt([side * (RIVER + 1.5), 0, SHORE + 58]);
            line(g, c, [side * RIVER, 2.2, SHORE], [side * RIVER, 2.2, SHORE + 60], tone(col, 0.08), Math.max(1, s * 0.5), { taper: false });
            rule(g, base, [tip[0], tip[1] - s * 5], side < 0 ? airy(c, T.sign[0], p) : airy(c, T.frame, p), Math.max(1.6, s * 0.9), { taper: false });
            (c.beacons = c.beacons || []).push([tip[0], tip[1] - s * 5.4, side]);
        }
        // boats moored under the banks, and the piles they are tied to
        for (const [z, sd, hue] of BOATS) {
            const x = sd * (RIVER - 2), p = [x, 0, z];
            if (!pick(sd) || !inFrame(c, p, 60)) continue;
            const s = c.scaleAt(p), col = airy(c, [T.frame, mix(T.sign[1], T.frame, 0.45), mix(T.sign[2], T.frame, 0.4)][hue], p), ink = airy(c, T.ink, p);
            const top = [[-0.8, -2.5], [0.8, -2.5], [0.86, 0.9], [0.5, 2.1], [0, 2.75], [-0.5, 2.1], [-0.86, 0.9]].map(([dx, dz]) => [x + dx, 0.62, z + dz]);
            const wl = [[-0.62, -2.4], [0.62, -2.4], [0.68, 0.9], [0.38, 2], [0, 2.5], [-0.38, 2], [-0.68, 0.9]].map(([dx, dz]) => [x + dx, 0, z + dz]);
            const T2 = top.map((q) => c.pt(q)), W2 = wl.map((q) => c.pt(q));
            poly(g, W2.map((q) => [q[0], q[1] + s * 0.5]), tone(waterAt(c, T2[0][0], T2[0][1]), -0.12, 0.1), 0.6);   // its dark in the water
            const near = c.eye[0] > x ? [1, 2, 3, 4] : [0, 6, 5, 4];     // the flank that looks at us
            poly(g, near.map((i) => T2[i]).concat(near.slice().reverse().map((i) => W2[i])), tone(col, -0.07, 0.05));
            poly(g, [T2[0], T2[1], W2[1], W2[0]], col);                    // the transom
            poly(g, T2, tone(col, 0.04));
            poly(g, T2.map((q, i) => mid(q, mid(T2[0], T2[4]), 0.22)), mix(col, ink, 0.45));   // the well
            for (const k of [0.3, 0.58]) rule(g, mid(mid(T2[0], T2[6], k * 1.2), mid(T2[0], T2[4]), 0.2), mid(mid(T2[1], T2[2], k * 1.2), mid(T2[0], T2[4]), 0.2), tone(col, 0.03), Math.max(1, s * 0.22), { taper: false });
            rule(g, near.map((i) => T2[i])[0], near.map((i) => T2[i])[1], airy(c, T.sign[hue ? 0 : 1], p), Math.max(1, s * 0.12), { taper: false });
            const m = c.pt([x, 0.62, z - 2.6]);
            poly(g, [[m[0] - s * 0.22, m[1] - s * 0.75], [m[0] + s * 0.22, m[1] - s * 0.75], [m[0] + s * 0.16, m[1] + s * 0.25], [m[0] - s * 0.16, m[1] + s * 0.25]], ink);   // the outboard
            line(g, c, [x, 0.6, z + 2.7], [sd * RIVER, 0.9, z + 4.2], ink, Math.max(0.7, s * 0.04), { alpha: 0.8 });   // its rope to the bank
        }
        for (const sd of [-1, 1]) for (let k = 0; k < 9; k++) {
            const x = sd * (RIVER - 0.7 - (k % 2) * 2.7), z = (sd < 0 ? 80 : 62) + k * 4.3, p = [x, 0, z];
            if (!pick(sd) || !inFrame(c, p, 40)) continue;
            const s = c.scaleAt(p), a = c.pt(p), col = airy(c, mix(T.ink, T.wood[0], 0.6), p), h = s * (1.5 + (k % 3) * 0.3);
            P.stroke(g, [[a[0], a[1]], [a[0] + 1, a[1] + h * 0.7], [a[0] - 1, a[1] + h * 1.2]], Math.max(1, s * 0.2), tone(waterAt(c, a[0], a[1]), -0.1, 0.1), { t0: 1, t1: 0.15, alpha: 0.55 });
            rule(g, a, [a[0], a[1] - h], col, Math.max(1.2, s * 0.24), { taper: false });
            P.dab(g, a[0], a[1] - h, Math.max(1.6, s * 0.3), Math.max(1.2, s * 0.16), 0, mix(col, T.warm, 0.5));
        }
    }
    // the bath house's chimney: a tapering shaft, its dark mouth, two bands
    function chimney(g, c) {
        const { x, z, h } = CHIMNEY, p = [x, GROUND + h / 2, z];
        if (!inFrame(c, p)) return;
        const s = c.scaleAt(p), a = c.pt([x, GROUND, z]), b = c.pt([x, GROUND + h, z]), col = lit(c, T.concrete, [0.3, 0, -0.9], p), w0 = s * 1.9, w1 = s * 1.15;
        poly(g, [[a[0] - w0 / 2, a[1]], [a[0] + w0 / 2, a[1]], [b[0] + w1 / 2, b[1]], [b[0] - w1 / 2, b[1]]], col);
        poly(g, [[a[0] - w0 / 2, a[1]], [a[0] - w0 * 0.12, a[1]], [b[0] - w1 * 0.12, b[1]], [b[0] - w1 / 2, b[1]]], tone(col, -0.09, 0.08));
        poly(g, [[b[0] - w1 * 0.62, b[1]], [b[0] + w1 * 0.62, b[1]], [b[0] + w1 * 0.62, b[1] + s * 0.7], [b[0] - w1 * 0.62, b[1] + s * 0.7]], airy(c, T.ink, p));
        for (const k of [0.16, 0.24]) { const m = mid(b, a, k), wm = lerp(w1, w0, k); rule(g, [m[0] - wm / 2, m[1]], [m[0] + wm / 2, m[1]], airy(c, T.sign[0], p), Math.max(1.2, s * 0.5), { taper: false }); }
        if (s > 5) for (let k = 0; k < 14; k++) { const m = mid(b, a, 0.3 + k * 0.05); rule(g, [m[0] + lerp(w1, w0, 0.3 + k * 0.05) * 0.2, m[1]], [m[0] + lerp(w1, w0, 0.3 + k * 0.05) * 0.38, m[1]], airy(c, T.ink, p), 1, { alpha: 0.6 }); }
        c.smoke = [b[0], b[1], s];
    }

    // ------------------------------------------------------------------ one view's painting
    // part: 'back' (everything the train passes in front of), 'fore' (what it passes behind), or
    // 'all' for a view with no train in it.
    function paintView(g, view, part, litAll = false) {
        const c = cam(view), back = part !== 'fore', fore = part !== 'back', items = [];
        c.part = part;
        c.litAll = litAll;
        if (!litAll) c.switches = c.switches.filter((w) => w.part !== part);
        // everything that stands on the land, the farthest first
        const put = (x, z, draw, bias = 0) => items.push({ far: z > RAIL.z, side: x < 0 ? -1 : 1, d: Math.hypot(x - c.eye[0], z - c.eye[2]) + bias, draw });
        const fromRiver = (side) => side * c.eye[0] < CREST.x0;
        const stage = (far, z0, z1) => {
            for (const side of [-1, 1]) {
                const own = items.filter((it) => it.far === far && it.side === side);
                if (fromRiver(side)) { for (const it of own) it.draw(); levee(g, c, side, z0, z1, true); } else { levee(g, c, side, z0, z1); ground(g, c, side, far, z0, z1); for (const it of own) it.draw(); }
            }
        };
        for (const b of TOWN) put(b.x, b.z, () => (b.tree ? tree(g, c, b) : building(g, c, b)));
        put(CHIMNEY.x, CHIMNEY.z, () => chimney(g, c));
        for (const th of street(g, c)) put(th.x, th.z, () => { if (inFrame(c, [th.x, GROUND, th.z], 80)) th.draw(); }, -4);
        for (const L of LINES) {
            let i = 0;
            for (let z = L.z[0]; z <= L.z[1]; z += L.z[2], i++) {
                const k = i, zz = z;
                put(L.x, zz, () => pole(g, c, L, zz, k));
                if (zz + L.z[2] <= L.z[1]) put(L.x, zz + L.z[2] / 2, () => wires(g, c, L, zz, zz + L.z[2]), -2);
            }
        }
        items.sort((a, b) => b.d - a.d);
        if (back) {
            c.lamps.length = c.perch.length = 0;
            c.beacons = [];
            far(g, c);
            if (view !== 'sky') water(g, c);
            land(g, c, -1);
            land(g, c, 1);
            if (view !== 'sky') harbour(g, c, true, (sd) => !fromRiver(sd));
            stage(true, RAIL.z + 6, SHORE);
            railway(g, c, 'back');
            if (view !== 'sky') reflections(g, c);
        }
        if (fore) {
            railway(g, c, 'fore');
            stage(false, -330, RAIL.z + 6);
            if (view !== 'sky') harbour(g, c, false, fromRiver);   // seen from the river, a bank's boats lie in front of its wall
        }
        tooth(g, 'town/' + view + part, 9);
    }
    // the paint's tooth, only where something is painted (the sky shows through the rest)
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

    // ------------------------------------------------------------------ the small life
    const h01 = (n) => { n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d); n = Math.imul(n ^ (n >>> 12), 0x297a2d39); return ((n ^ (n >>> 15)) >>> 0) / 4294967296; };
    // o.t0: when the shot began (windows and lamps come on counted from it); o.dur: how long it lasts
    function live(g, env, view, t, o = {}) {
        const c = cam(view), dt = t - (o.t0 ?? 0), dur = o.dur ?? 6, tt = twos(t);
        // street lamps: each flickers twice and stays on
        for (const L of c.lamps) {
            const on = dt - (0.9 + h01(L.i * 77 + 5) * (dur - 2.2)), f = on < 0 ? 0 : on < 0.34 ? [1, 0, 0.6, 0][Math.floor(on * 12 + 1e-6) % 4] : 1;
            if (f <= 0) continue;
            P.glow(g, L.x, L.y + L.s * 0.5, L.s * 2.6, L.s * 2.2, T.lit, 0.5 * f, 'screen');
            P.dab(g, L.x, L.y, L.s * 0.5, L.s * 0.2, 0, mix(T.lit, T.glint, 0.6), { alpha: f, seed: L.i });
        }
        // the red light on the mast and the beacons at the river's mouth, the lighthouse's turn
        if (c.mast && Math.floor(t / 0.75) % 2 === 0) { P.glow(g, c.mast[0], c.mast[1], 9, 9, T.red, 0.9, 'screen'); P.dab(g, c.mast[0], c.mast[1], 3.4, 3.4, 0, T.red); }
        for (const [x, y, side] of c.beacons ?? []) if (Math.floor((t + (side > 0 ? 0.6 : 0)) / 0.5) % 4 === 0) { const col = side < 0 ? T.red : pc('#c4fcd8'); P.glow(g, x, y, 12, 12, col, 0.85, 'screen'); P.dab(g, x, y, 3.2, 3.2, 0, mix(col, T.glint, 0.5)); }
        if (c.light) { const ph = (t % 5) / 5, k = Math.max(0, 1 - Math.abs(ph - 0.5) * 9); if (k > 0) { P.glow(g, c.light[0], c.light[1], 8 + 26 * k, 5 + 9 * k, T.glint, 0.9 * k, 'screen'); P.dab(g, c.light[0], c.light[1], 3, 3, 0, T.glint, { alpha: k }); } }
        // smoke from the bath house: rounds that rise, lean with the wind and thin out, on twos
        if (c.smoke) {
            const [x, y, s] = c.smoke;
            for (let i = 0; i < 9; i++) {
                const age = (tt * 0.16 + i / 9) % 1, n = Math.floor(tt * 0.16 + i / 9), sd = i * 131 + n * 17;
                const px = x - s * (0.4 + age * 9) * (0.7 + 0.5 * h01(sd)) - s * 2.2 * age * age, py = y - s * (0.6 + age * 7.5), rad = s * (0.7 + age * 2.4);
                P.dab(g, px, py, rad * 1.5, rad, h01(sd + 3) * 3, mix(pc('#e9dbe6'), Sky.at(c.view.yaw, 8), 0.3 + 0.5 * age), { alpha: 0.75 * (1 - age) ** 1.2, seed: sd });
            }
        }
        // glints on the water: short lights that change places on threes
        if (view !== 'sky') {
            const v = c.view, sx = sunX(v), d = Math.floor(t * 8 + 1e-6);
            for (let i = 0; i < 46; i++) {
                const life = Math.floor((d + i * 3) / 3), sd = i * 97 + life * 13, u = h01(sd) ** 2, Y = v.cy + 4 + u * (H - v.cy) * 0.8, X = sx + (h01(sd + 1) + h01(sd + 2) - 1) * (70 + u * 520) - u * 200;
                const q = c.ground(X, Y, 0);
                if (Math.abs(q[0]) > RIVER - 0.5 && q[2] < SHORE) continue;      // only on the water
                const l = 4 + u * 40;
                P.stroke(g, [[X - l / 2, Y], [X + l / 2, Y]], 1.2 + u * 3, T.glint, { t0: 0.1, t1: 0.1, alpha: 0.9, seed: sd });
            }
        }
    }

    // ------------------------------------------------------------------ the train
    // A local train of four cars, a cel: flat colours and a thin line. x: where its nose is.
    const CAR = 20, CARS = 4, TC = { body: pc('#f3e8da'), band: pc('#5f9f9a'), roof: pc('#9ea7b5'), under: pc('#5a6b83'), line: pc('#455972') };
    function train(g, env, view, x) {
        const c = cam(view), R = RAIL, zs = R.z - 1.45, y0 = R.y + 0.95, y1 = R.y + 3.75;
        for (let k = 0; k < CARS; k++) {
            const xa = x - (k + 1) * CAR + 0.25, xb = x - k * CAR - 0.25;
            if (c.depth([xa, y0, zs]) < 5 || !inFrame(c, [(xa + xb) / 2, y0, zs], 400)) continue;
            const q = map(c, [xa, y0, zs], [xb - xa, 0, 0], [0, y1 - y0, 0]), s = c.scaleAt([(xa + xb) / 2, y0, zs]);
            const P3 = [(xa + xb) / 2, y1, zs], body = airy(c, mul(TC.body, 0.9), P3), ln = airy(c, TC.line, P3);
            poly(g, rect(q, 0.01, 0.99, -0.3, 0), airy(c, TC.under, P3));
            poly(g, rect(q, 0, 1, 0, 1), body);
            poly(g, rect(q, 0, 1, 0.9, 1.08), airy(c, TC.roof, P3));
            poly(g, rect(q, 0, 1, 0.2, 0.34), airy(c, TC.band, P3));
            for (let i = 0; i < 9; i++) {
                const door = i === 2 || i === 6, u0 = 0.05 + i * 0.102, u1 = u0 + (door ? 0.05 : 0.082);
                poly(g, rect(q, u0, u1, door ? 0.42 : 0.44, 0.8), T.lit);
                poly(g, rect(q, u0, u1, 0.7, 0.8), mix(T.lit, T.glint, 0.6));
                if (door) { g.strokeStyle = css(ln, 0.8); g.lineWidth = Math.max(0.8, s * 0.04); g.beginPath(); const a = q(u0 - 0.008, 0.02), b = q(u0 - 0.008, 0.86), a2 = q(u1 + 0.008, 0.02), b2 = q(u1 + 0.008, 0.86); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.moveTo(a2[0], a2[1]); g.lineTo(b2[0], b2[1]); g.stroke(); }
            }
            g.strokeStyle = css(ln);
            g.lineWidth = Math.max(1, s * 0.07);
            g.lineJoin = 'round';
            P.path(g, rect(q, 0, 1, 0, 1.08));
            g.stroke();
            if (k === 1) { const a = q(0.3, 1.08), b = q(0.42, 1.5), d = q(0.54, 1.08); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(d[0], d[1]); g.moveTo(b[0] - s * 1.1, b[1]); g.lineTo(b[0] + s * 1.1, b[1]); g.stroke(); }
        }
        const nose = c.pt([x, R.y + 1.6, zs]), tail = c.pt([x - CARS * CAR, R.y + 1.6, zs]), s = c.scaleAt([x, R.y, zs]);
        if (c.depth([x, R.y, zs]) > 5) { P.glow(g, nose[0] + s, nose[1], s * 5, s * 2.4, T.glint, 0.8, 'screen'); P.dab(g, nose[0], nose[1], s * 0.5, s * 0.5, 0, T.glint); }
        if (c.depth([x - CARS * CAR, R.y, zs]) > 5) P.dab(g, tail[0], tail[1], s * 0.4, s * 0.4, 0, T.red);
        // its lights in the river while it is over the water
        const y = c.pt([0, 0, R.z - R.half])[1] + s * (R.y + 1.5);
        for (let i = 0; i < 12; i++) { const xx = x - 4 - i * 6.4; if (Math.abs(xx) > RIVER) continue; const p = c.pt([xx, 0, R.z]); P.stroke(g, [[p[0] - s * 1.6, y + (i % 3) * s * 1.3], [p[0] + s * 1.6, y + (i % 3) * s * 1.3]], Math.max(1, s * 0.2), T.lit, { t0: 0.1, t1: 0.1, alpha: 0.5, seed: i }); }
    }

    /**
     * A view of the town at t, sky and all. o:
     *   t0, dur   the shot's start and length (the windows and lamps that come on are timed in it)
     *   train     where the train's nose is, in metres across the river (x); omit for no train
     *   between   (g) => {} drawn in the sky behind the near clouds (Sky.back)
     *   life      false for the painting alone
     */
    function back(g, env, view, t = 0, o = {}) {
        const c = cam(view), box = { x: 0, y: 0, w: W, h: H };
        Sky.back(g, env, c.view, t, o);
        const sp = (part, on) => Motion.sprite('town/' + view + '/' + part + (on ? '/lit' : ''), box, env.k, (gg) => { paintView(gg, view, part, on); P.gouache(gg, 1); });
        // a window that has come on shows the same painting with its lamp lit, through its own hole
        const dt = t - (o.t0 ?? 0), dur = o.dur ?? 6;
        const lights = (part) => {
            const on = o.life === false ? [] : c.switches.filter((w) => w.part === part && dt >= 0.6 + w.at * (dur - 1.4));
            if (!on.length) return;
            g.save();
            g.beginPath();
            for (const w of on) { g.moveTo(w.quad[0][0], w.quad[0][1]); for (let i = 1; i < 4; i++) g.lineTo(w.quad[i][0], w.quad[i][1]); g.closePath(); }
            g.clip();
            sp(part, true).draw(g);
            g.restore();
        };
        if (view === 'bank') {
            sp('back', false).draw(g);
            lights('back');
            if (o.train !== undefined) train(g, env, view, o.train);
            sp('fore', false).draw(g);
            lights('fore');
        } else { sp('all', false).draw(g); lights('all'); }
        if (o.life !== false) live(g, env, view, t, o);
    }
    return { VIEWS, RAIL, CHIMNEY, cam, back, train, T };
})();
