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
    const P = CelPaint, H = 1080, DEG = Math.PI / 180;
    let W = 1440;   // (the frame's width; a wider painting while crest's layers are made, see THE CREST, TRACKED)
    const WF = 1440;   // (the frame's own width, whatever W is while a wider painting is made)
    const { clamp, lerp, mix, mul, tone, css } = P, pc = Sky.pc;
    const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
    const twos = (t) => Math.floor(t * 12 + 1e-6) / 12;

    // ------------------------------------------------------------------ the plan
    const RIVER = 20, REV = { x: 22.6, y: 3.2 }, CREST = { x0: 26, x1: 29.5, y: 7.5 }, FOOT = 36, ROAD = 41, GROUND = 0.8, SHORE = 285;
    const RAIL = { z: 150, y: 12, top: 19, half: 2.7, end: 23, panel: 4.6, deck: 10.8 };
    const CHIMNEY = { x: -70, z: 110, h: 23 };
    // (the night views: see THE NIGHT below. marks: where the figures are, [x, z, y] in the
    // plan's metres, y the floor they stand or sit on. riku in 'under' is where his hips are as he
    // sits with his back against the machine's front (the tray on his left), run the line he runs
    // in along; on the ground akane stands on the pitcher's mound, riku at the top of the bank)
    const SIT = [-26.62, 146.66, 7.5], AKANE = [5.54, -199.8, 2.05], TOP = [-26.2, -204, 7.5];
    // (first light: RIKU_D a step from her towards home, facing her (PSI_D, the way he faces
    // once she has gone: atan2(dx, dz)); RIKU_IN where he steps into the column; HAND_D his right
    // hand at his chest, held out towards her)
    const RIKU_D = [4.83, -200.03, 2.05], RIKU_IN = [5.16, -199.92, 2.05], HAND_D = [5.16, -199.92, 3.25], PSI_D = Math.atan2(0.951, 0.309);
    // (chorus 2, bars 105–107, 'crest': he runs upstream along the left crest's path on x, from z0
    // (6 m short of TOP: he passes under the lamp at z −202 a second in), the camera off over the
    // river's slope (off), up from the path (up), a little ahead of him (ahead); see THE CREST, TRACKED)
    const CRUN = { x: -27.3, z0: -198, off: 4.6, up: 1.3, ahead: 0.45 };
    const VIEWS = {
        sky: { eye: [-27.5, 9.1, -60], yaw: -62, f: 1500, cy: 965 },
        mouth: { eye: [-6, 3.2, 40], yaw: 0, f: 1500, cy: 660 },
        bank: { eye: [-30, 15, 10], yaw: -5, f: 1500, cy: 470 },
        // bars 81–89: under the viaduct
        under: { eye: [-29.1, 8.5, 141.4], yaw: 46, f: 1000, cy: 680, night: true, marks: { riku: SIT, run: [[-27.9, 127, 7.5], [-26.7, 145.9, 7.5]] } },
        tray: { eye: [-26.24, 7.9, 146.12], yaw: 2, f: 1450, cy: 300, night: true, near: true, marks: { riku: SIT } },
        // (he rests against the machine, framed as the shot's still frames him: the ground he sits on
        // at the frame's foot; and the cut in as he drinks, the same eye on a lens 1.54 times as long,
        // looking at his head and shoulders: 1.6 times the drinking still's size about its point (720, 905))
        rest: { eye: [-26.95, 8.2, 144.7], yaw: 9, f: 1348, cy: 523.5, night: true, near: true, marks: { riku: SIT } },
        sip: { eye: [-26.95, 8.2, 144.7], yaw: 9, f: 2080, cy: 401, night: true, near: true, marks: { riku: SIT } },
        path: { eye: [-26.62, 8.3, 146.5], yaw: 176, f: 1100, cy: 560, night: true, marks: { riku: SIT } },
        // the tilt-up from 'under' (bars 87–89): the same eye and lens on a painting as tall as the
        // tilt, in a cylinder's projection (o.tilt 0…1 slides it TILT px)
        tilt: { eye: [-29.1, 8.5, 141.4], yaw: 46, f: 1000, cy: 680, night: true, cyl: true, top: -960, marks: { riku: SIT } },
        // bars 89–105: the ground
        ground: { eye: [-27.4, 9.3, -223], yaw: 38, f: 1000, cy: 430, night: true, marks: { akane: AKANE, riku: TOP } },
        ground2: { eye: [-3, 3.0, -208.5], yaw: 46, f: 1150, cy: 600, night: true, marks: { akane: AKANE, riku: TOP } },
        slope: { eye: [-28.9, 8.0, -207.4], yaw: 62, f: 1100, cy: 560, night: true, near: true, marks: { akane: AKANE, riku: TOP } },
        wide: { eye: [26, 32, -48], yaw: 196, f: 820, cy: 720, night: true, marks: { akane: AKANE, riku: TOP } },
        river: { eye: [-4.2, 2.6, -52], yaw: 60, f: 1100, cy: 160, night: true, marks: {} },
        viaduct: { eye: [-3, 2.8, 108], yaw: 6, f: 1000, cy: 640, night: true, train: true, marks: {} },
        feet: { eye: [-27.85, 7.73, -202.55], yaw: 132, f: 1300, cy: 420, night: true, near: true, marks: { riku: TOP, akane: AKANE } },
        // bars 105–107: the crest path side-on at night, tracked (run: the camera at o.z metres along
        // dir, a painting for each drawing of what is near). marks: run [x, z0] the line he runs on
        // (his z is z0 + dir·o.z), y the path's height, psi the way he faces, lamp the head of the
        // crest lamp he passes under ([x, y, z]: its light comes from there)
        crest: { eye: [CRUN.x + CRUN.off, CREST.y + CRUN.up, CRUN.z0 - CRUN.ahead], yaw: -90, f: 1000, cy: 660, night: true, run: { dir: -1, d0: -1, d1: 18 }, marks: { run: [CRUN.x, CRUN.z0], y: CREST.y, dir: -1, psi: Math.PI, lamp: [-CREST.x1 - 0.3 + 1.1, CREST.y + 5.35, -202] } },
        // bars 131–149: the ground at first light (the solo's end, verse 3), the night's plan in the
        // morning (FIRST LIGHT below). She on the mound (her verse 2 mark), he a step from her
        // towards home (the way he came down from the bank), the two facing. Every view but upBeam
        // looks down the river (yaw −18, the west, still blue, the last stars) from upstream of
        // them, square to the line between them: he on the left, she on the right, the sunrise's
        // glow behind the camera on their faces. pitch: degrees the camera looks up (down if
        // negative); fall rises with them (o.rise).
        groundDawn: { eye: [11.36, 3.2, -218.94], yaw: -18, f: 850, cy: 860, night: true, dawn: true, marks: { akane: AKANE, riku: RIKU_D, y: AKANE[2] } },
        twoDawn: { eye: [6.23, 3.55, -203.15], yaw: -18, f: 1700, cy: 560, night: true, dawn: true, near: true, marks: { akane: AKANE, riku: RIKU_D } },
        handDawn: { eye: [5.5, 2.95, -200.97], yaw: -18, f: 1500, cy: 900, night: true, dawn: true, near: true, marks: { riku: RIKU_D, hand: HAND_D } },
        upBeam: { eye: [1.5, 2.6, -201.11], yaw: 72, pitch: 45, f: 600, night: true, dawn: true, near: true, marks: { akane: AKANE, riku: RIKU_D, rikuPsi: PSI_D } },
        side: { eye: [5.91, 2.65, -203.36], yaw: -18, pitch: 18, f: 900, night: true, dawn: true, near: true, marks: { akane: AKANE, riku: RIKU_D, step: RIKU_IN, rikuPsi: PSI_D } },
        feetDawn: { eye: [6.06, 2.35, -200.99], yaw: -40, f: 1300, cy: 420, night: true, dawn: true, near: true, marks: { riku: RIKU_IN, akane: AKANE } },
        fall: { eye: [6.57, 6.2, -204.2], yaw: -18, pitch: -35, f: 750, night: true, dawn: true, rise: true, marks: { akane: AKANE, riku: RIKU_D } },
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
    // (fall: rise is how far the camera has risen with them, in metres, kept to a drawing's worth)
    const riseKey = (view, rise) => (VIEWS[view]?.rise && rise ? Math.round(rise * 100) / 100 : 0);
    // (crest: how far the camera has tracked with him, in metres, the same way)
    const runKey = (view, d) => { const R = VIEWS[view]?.run; return R && d ? Math.round(clamp(d, R.d0, R.d1) * 1000) / 1000 : 0; };
    function cam(view, rise = 0) {
        const rk = riseKey(view, rise), rn = runKey(view, rise), key = rk ? view + '@' + rk : rn ? view + '@r' + rn : view;
        if (!cams[key]) {
            const v = VIEWS[view], a = v.yaw * DEG, eye = rk ? [v.eye[0], v.eye[1] + rk, v.eye[2]] : rn ? [v.eye[0], v.eye[1], v.eye[2] + v.run.dir * rn] : v.eye;
            let c;
            if (v.cyl) c = cylinder(v);
            else if (v.pitch) c = pitched(v, eye);
            else c = P.camera({ eye, target: [eye[0] + Math.sin(a), eye[1], eye[2] + Math.cos(a)], f: v.f, cx: W / 2, cy: v.cy });
            c.view = { name: rk || rn ? key : view, yaw: v.yaw, f: v.f, cy: v.pitch ? c.horizon : v.cy };
            if (v.cyl) Object.assign(c.view, { proj: c.proj, dome: c.dome, top: v.top });
            if (v.pitch) Object.assign(c.view, { proj: c.proj, dome: c.dome, top: 0, pitched: true });
            if (v.night) { c.night = true; c.top = v.top ?? 0; c.marks = v.marks; c.wins = []; c.refl = []; c.lamps = []; }
            if (v.dawn) { c.dawn = true; c.rise = rk; }
            c.switches = [];   // windows that come on while we watch: { quad, at }
            c.lamps = [];      // street lamps: { x, y, s }
            c.perch = [];      // where a gull can sit: [x, y, scale]
            if (rk || rn) for (const k of Object.keys(cams)) if (k.startsWith(view + '@')) delete cams[k];   // (only the drawing in hand)
            cams[key] = c;
        }
        return cams[key];
    }
    // A camera that looks up or down (v.pitch degrees) with its frame's middle at the lens's axis:
    // the CelPaint pinhole, and the sky's dome through it (proj, dome) for Sky; c.horizon is where
    // the level horizon crosses the frame (off it when the camera looks steeply).
    function pitched(v, eye) {
        const a = v.yaw * DEG, e = v.pitch * DEG, d = [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)];
        const c = P.camera({ eye, target: [eye[0] + d[0], eye[1] + d[1], eye[2] + d[2]], level: false, f: v.f, cx: W / 2, cy: H / 2 });
        const r = c.right, u = c.up, f = c.fwd, F = v.f;
        c.horizon = H / 2 + F * Math.tan(e);
        c.proj = (az, el) => {
            const w = [Math.cos(el * DEG) * Math.sin(az * DEG), Math.sin(el * DEG), Math.cos(el * DEG) * Math.cos(az * DEG)];
            const z = w[0] * f[0] + w[1] * f[1] + w[2] * f[2];
            if (z < 1e-3) return [-1e5, -1e5];
            return [W / 2 + (F * (w[0] * r[0] + w[1] * r[1] + w[2] * r[2])) / z, H / 2 - (F * (w[0] * u[0] + w[1] * u[1] + w[2] * u[2])) / z];
        };
        c.dome = (X, Y) => {
            const p = (X - W / 2) / F, q = -(Y - H / 2) / F, w = [p * r[0] + q * u[0] + f[0], p * r[1] + q * u[1] + f[1], p * r[2] + q * u[2] + f[2]], l = Math.hypot(w[0], w[1], w[2]);
            return [Math.atan2(w[0], w[2]) / DEG, Math.asin(clamp(w[1] / l, -1, 1)) / DEG];
        };
        return c;
    }
    // The tilt's camera: a cylinder round the camera's level right-left axis, so that a frame
    // tilted up by e degrees is the strip of the painting e·f·DEG higher (the tall painting a
    // pan-up slides over). Verticals stay vertical, level lines bow. The same API as a pinhole
    // camera's; polygons are cut finely before they are projected, so their edges bow too.
    function cylinder(v) {
        const E = v.eye, F = v.f, cx = W / 2, cy = v.cy, near = 0.1, a = v.yaw * DEG;
        let SH = 0;   // (how far the tilt has slid the painting down: Town.back sets it)
        const fw = [Math.sin(a), 0, Math.cos(a)], rt = [Math.cos(a), 0, -Math.sin(a)], up = [0, 1, 0];
        const cc = (p) => { const x = p[0] - E[0], y = p[1] - E[1], z = p[2] - E[2]; return [x * rt[0] + z * rt[2], y, x * fw[0] + z * fw[2]]; };
        const proj = (q) => [cx + (F * q[0]) / Math.max(1e-6, Math.hypot(q[1], q[2])), cy + SH - F * Math.atan2(q[1], q[2])];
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
        const ray = (X, Y) => { const e = (cy + SH - Y) / F, q = (X - cx) / F, s = 1 / Math.hypot(q, 1), d = [q * s, s * Math.sin(e), s * Math.cos(e)]; return [d[0] * rt[0] + d[2] * fw[0], d[1], d[0] * rt[2] + d[2] * fw[2]]; };
        const ground = (X, Y, y0 = 0) => { const w = ray(X, Y), t = (y0 - E[1]) / w[1]; return [E[0] + w[0] * t, y0, E[2] + w[2] * t]; };
        const projAE = (az, el) => { const d = (az - v.yaw) * DEG, e = el * DEG; return proj([Math.cos(e) * Math.sin(d), Math.sin(e), Math.cos(e) * Math.cos(d)]); };
        const domeXY = (X, Y) => { const w = ray(X, Y); return [Math.atan2(w[0], w[2]) / DEG, Math.asin(clamp(w[1], -1, 1)) / DEG]; };
        return { setShift: (d) => { SH = d; }, eye: E, fwd: fw, right: rt, up, F, cx, cy, horizon: cy, near, cyl: true, pt, P: Pm, cc, depth, dist: (p) => Math.hypot(p[0] - E[0], p[1] - E[1], p[2] - E[2]), poly, seg, ground, proj: projAE, dome: domeXY, scaleAt: (p) => F / Math.max(1e-3, depth(p)) };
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
    const tgt = (hex) => P.C(typeof CelFilm !== 'undefined' && CelFilm.paint ? CelFilm.paint(hex, 'cel') : hex);
    const NIGHT_TINT = pc('#2e3656'), HAZE = 130;
    let NIGHT_HAZE = pc('#4b5478');
    // the lamps' fluorescent tubes green-white (the crossing's), the windows warm or cool, the
    // drinks machine's warm cream
    const LAMPC = tgt('#a6b898'), TUBE = tgt('#c0c4a2'), WINW = pc('#ffd796'), WINC = pc('#e6efd6'), POOLC = tgt('#9cb050'), POOLW = tgt('#b4c060');
    // (the drinks machine's light, as it must land after the finish: a warm cream, measured on the
    // shots' reference stills (the lit back of its window #fde8c9 and #d1ba9d, its header #d3b99f;
    // the set had it a cold green-white, #c3c7ab on the same spot, the first thing that read as
    // wrong behind him). VENDL the lit panels, VENDC what the light puts on the things round it.)
    const VENDC = tgt('#cdb294'), VENDL = tgt('#e7d1b3');
    const tgtA = (k) => tgt('#' + k.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join(''));   // (a colour as it must land after the finish)
    let LIGHTS = true;   // false while a night painting is made without its lights
    const NLIT = new WeakSet();
    function litN(c, col, n, p, k = 1) {
        col = P.C(col);
        if (DAWN) return litD(c, col, n, p, k);
        const d = Math.max(0.5, c.dist(p)), nl = Math.hypot(n[0], n[1], n[2]) || 1, ny = n[1] / nl, tw = (n[0] * SUNV[0] + n[2] * SUNV[2]) / (nl * 0.95);
        const kk = clamp(0.45 * ny + 0.16 * tw - (ny < -0.3 ? 0.3 : 0), -1, 1), hy = clamp(p[1] / 8);
        // (under the viaduct's deck the sky's light is mostly shut out)
        const oc = p[1] < RAIL.deck + 0.2 && p[0] > -37 && p[0] < -22.4 ? smooth(RAIL.z - RAIL.half - 2.2, RAIL.z - RAIL.half + 0.4, p[2]) * smooth(RAIL.z + RAIL.half + 2.2, RAIL.z + RAIL.half - 0.4, p[2]) : 0;
        const v0 = (0.4 + 0.07 * kk + 0.05 * hy + 0.05 * tw + 0.07 * Math.max(0, ny)) * k * (1 - 0.32 * oc);
        let v = mix([col[0] * v0 * 0.82, col[1] * v0 * 0.88, col[2] * v0 * 1.12], NIGHT_TINT, 0.36 - 0.06 * kk);
        if (LIGHTS) v = lampsOn(v, col, n, p, nl, ny);
        const out = mix(v, NIGHT_HAZE, 0.7 * (1 - Math.exp(-d / HAZE)));
        NLIT.add(out);
        return out;
    }
    // the lamps' light on a paint v (col its paint, n its normal) at p
    function lampsOn(v, col, n, p, nl, ny) {
        let lamp = 0, lc = LAMPC, best = 0;
        // (the machine does not light its own front, nor the ground as flat strips: its pool on
        // the ground is its washes, shaped, see machineLight)
        const own = (p[2] >= MACH.z - 0.06 && p[0] > MACH.x0 - 0.05 && p[0] < MACH.x1 + 0.05 && p[1] < MACH.y + MACH.h + 0.1) || ny > 0.9;
        for (const q of nightLights()) {
            if (own && q[5] === VENDC) continue;
            const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], d2 = dx * dx + dy * dy + dz * dz;
            if (d2 > q[3] * q[3] * 6) continue;
            const f = clamp(((n[0] * dx + n[1] * dy + n[2] * dz) / (nl * Math.sqrt(d2) + 1e-6)) * 0.75 + 0.25), e = q[4] * f * Math.exp(-d2 / (q[3] * q[3]));
            if (e > best) { best = e; lc = q[5]; }
            lamp += e;
        }
        if (lamp > 0.01) v = lc === VENDC ? mix(v, mul(mix(col, lc, 0.55), 0.8), clamp(lamp) * 0.78) : mix(v, mul(mix(col, lc, 0.3), 0.85), clamp(lamp) * 0.6);
        return v;
    }

    // ------------------------------------------------------------------ first light
    // (the solo's end and verse 3: bars 131–149) The night's plan in the morning twilight, the sun
    // still under the horizon upstream (Sky.DSUN, azimuth 158: where sets/air.js has it rise; the
    // sea is the other way, where it set): no shadows yet; the light is the sky's, blue-grey from
    // above and warmer from the glow low in the sunrise's direction; every paint a little under its
    // value with a cool slate in its shade; the morning air takes what is far into the horizon's
    // own colour that way, and a mist lies low over the water and the low ground. The lamps are
    // still on, weak against the morning; fewer windows lit. Painted, as the night is, without its
    // lights and with them, and what the lights add laid over it at DLIGHT (not graded: only the
    // night has the crossing's grade). While a view at first light is painted DAWN is set and the
    // night's paints for the air, the far hills, the water and the silhouettes are the morning's.
    let DAWN = false;
    const skyN = (az, el) => (DAWN ? Sky.dawnAt(az, el) : Sky.nightAt(az, el));
    const unitV = (az, el) => [Math.cos(el * DEG) * Math.sin(az * DEG), Math.sin(el * DEG), Math.cos(el * DEG) * Math.cos(az * DEG)];
    // (the morning's own paints are written as they must land after the print, tgt, as the night's
    // are: through the print's warm cast a cel paint's blue-grey lands a dead grey, its mist beige)
    const EASTV = unitV(Sky.DSUN ? Sky.DSUN.az : 158, 8), SLATE = tgt('#3d4664'), EGLOW = tgt('#d8b484'), SKYL = tgt('#7c869c'), MISTC = tgt('#9a9b9e'), DLIGHT = 0.36;
    const DAWNPAL = { haze: tgt('#7f8396'), hill: tgt('#5a6280'), water: tgt('#48516a'), sil: tgt('#353b54') };
    function litD(c, col, n, p, k = 1) {
        const d = Math.max(0.5, c.dist(p)), nl = Math.hypot(n[0], n[1], n[2]) || 1, ny = n[1] / nl, ne = (n[0] * EASTV[0] + n[1] * EASTV[1] + n[2] * EASTV[2]) / nl;
        const v0 = (0.7 + 0.07 * Math.max(0, ny) + 0.06 * Math.max(0, ne) - (ny < -0.3 ? 0.1 : 0)) * k;
        let v = mix(mul(col, v0), SLATE, 0.22 - 0.07 * Math.max(0, ny) - 0.06 * Math.max(0, ne));
        if (ny > 0) v = mix(v, mul(mix(col, SKYL, 0.45), 0.84), 0.18 * ny);
        if (ne > 0) v = mix(v, mul(mix(col, EGLOW, 0.4), 0.92), 0.32 * ne);
        if (LIGHTS) v = lampsOn(v, col, n, p, nl, ny);
        let out = mix(v, Sky.dawnAt(azOf(c, p), 1.2), 0.82 * (1 - Math.exp(-d / 420)));
        const low = 1 - smooth(0.6, 5, p[1]);
        if (low > 0) out = mix(out, MISTC, 0.32 * low * (1 - Math.exp(-d / 160)));
        NLIT.add(out);
        return out;
    }
    // paint at first light while fn runs
    function withDawn(fn) {
        if (DAWN) return fn();
        const keep = [NIGHT_HAZE, HILLN, WATERN, SILC, PYLONS];
        DAWN = true;
        NIGHT_HAZE = DAWNPAL.haze; HILLN = DAWNPAL.hill; WATERN = DAWNPAL.water; SILC = DAWNPAL.sil; PYLONS = PYLONS_D;
        try { return fn(); } finally { DAWN = false; [NIGHT_HAZE, HILLN, WATERN, SILC, PYLONS] = keep; }
    }
    // the painting with its lights laid over the one without them, at k of what they add
    function addLights(gg, lc, k) {
        const w = gg.canvas.width, h = gg.canvas.height, A = gg.getImageData(0, 0, w, h), a = A.data, b = lc.getContext('2d').getImageData(0, 0, w, h).data;
        for (let i = 0; i < a.length; i += 4) {
            const ab = a[i + 3], bb = b[i + 3];
            if (ab === 0) { if (bb) { a[i] = b[i]; a[i + 1] = b[i + 1]; a[i + 2] = b[i + 2]; a[i + 3] = Math.round(bb * k); } continue; }
            for (let j = 0; j < 3; j++) { const dl = b[i + j] - a[i + j]; if (dl > 0) a[i + j] = Math.min(255, a[i + j] + dl * k); }
            if (bb > ab) a[i + 3] = Math.round(ab + (bb - ab) * k);
        }
        gg.putImageData(A, 0, 0);
    }
    const projV = (v, az, el) => (v.pitched ? v.proj(az, el) : Sky.project(v, az, el));
    const domeV = (v, X, Y) => (v.pitched ? v.dome(X, Y) : Sky.dome(v, X, Y));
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
    // (the crest lamps: on the left crest from far upstream to the viaduct, and upstream of the
    // bend on the right's, their arms over the path towards the river)
    const CLAMPS = [-598, -562, -526, -490, -454, -418, -382, -346, -310, -274, -238, -202, -166, -130, -94, -50, -14, 14, 50, 86, 118].map((z) => ({ x: -(CREST.x1 + 0.3), z, dir: 1 }))
        .concat([-580, -544, -508, -472, -436, -400, -364, -328, -292, -256, -220, -184, -148].map((z) => ({ x: CREST.x1 + 0.3 + OFF(z), z, dir: -1 })));
    const MACH = { x0: -26.9, x1: -25.9, z: 147.0, d: 0.72, h: 1.83, y: CREST.y };
    const STAIR = { z: -201.4, w: 1.6, lamp: [-20.7, PLAIN, -200.2] };
    // (lamps along the low ground's footpath, up and down from the ball ground, their arms over the path)
    const PLAMPS = [-574, -514, -452, -392, -334, -276, -128, -70].map((z) => [-21.3, PLAIN, z]);
    let NLS = null;
    // the night's lights that light what stands near them: [x, y, z, reach (m), strength, colour]
    function nightLights() {
        if (NLS) return NLS;
        NLS = [];
        for (const L of LINES.concat(LINESN)) {
            if (!L.lamp) continue;
            for (let z = L.z[0], i = 0; z <= L.z[1] - (L.open ? 1 : 0); z += L.z[2], i++) if (i % L.lamp === 0) NLS.push([L.x + (L.x < 0 ? 1.3 : -1.3), GROUND + POLE - 4.3, z, 7, 0.9, LAMPC]);
        }
        for (const l of CLAMPS) NLS.push([l.x + l.dir, CREST.y + 4.5, l.z, 6.5, 0.9, LAMPC]);
        for (const L of [STAIR.lamp, ...PLAMPS]) NLS.push([L[0] + 0.9, PLAIN + 4.3, L[2], 7, 0.9, LAMPC]);
        NLS.push([(MACH.x0 + MACH.x1) / 2, MACH.y + 1.2, MACH.z - 0.35, 2.4, 2.2, VENDC]);
        for (let i = 0, n = Math.round((2 * RAIL.end) / RAIL.panel); i <= n; i += 2) NLS.push([-RAIL.end + i * RAIL.panel, RAIL.y + 1.2, RAIL.z - RAIL.half - 0.3, 2.2, 0.6, WINW]);
        for (let x = RBR.x0 + 10; x < RBR.x1 - 5; x += 22) NLS.push([x, RBR.y + 6, RBR.z, 3, 0.6, LAMPC]);
        return NLS;
    }
    // what stands on the right bank upstream goes with the river at night
    let TOWNN = null;
    const townOf = (c) => (c.night ? (TOWNN = TOWNN ?? build(true).concat(TOWN).map((b) => (b.x > 0 && b.z < -15 ? { ...b, x: b.x + OFF(b.z) } : b))) : TOWN);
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
    // (at night a line that runs from behind the camera is cut to the frame's neighbourhood first:
    // the rail beside us, the deck over us)
    const clipSeg = (a, b, m = 400) => {
        let t0 = 0, t1 = 1;
        const dx = b[0] - a[0], dy = b[1] - a[1];
        for (const [p, q] of [[-dx, a[0] + m], [dx, W + m - a[0]], [-dy, a[1] - FY0 + m], [dy, H + m - a[1]]]) {
            if (Math.abs(p) < 1e-9) { if (q < 0) return null; continue; }
            const r = q / p;
            if (p < 0) { if (r > t1) return null; if (r > t0) t0 = r; } else { if (r < t0) return null; if (r < t1) t1 = r; }
        }
        return [[a[0] + dx * t0, a[1] + dy * t0], [a[0] + dx * t1, a[1] + dy * t1]];
    };
    const line = (g, c, a3, b3, col, w, o) => { let s = c.seg(a3, b3); if (s && c.night) s = clipSeg(s[0], s[1]); if (s) rule(g, s[0], s[1], col, w, o); };
    const sees = (c, p, n) => (c.eye[0] - p[0]) * n[0] + (c.eye[1] - p[1]) * n[1] + (c.eye[2] - p[2]) * n[2] > 0;
    const inFrame = (c, p, m = 300) => { if (c.depth(p) < 6) return false; const q = c.pt(p); return q[0] > -m && q[0] < W + m && q[1] < H + m * 2; };

    // ------------------------------------------------------------------ the town's buildings
    // (up: the night's town upstream of the plan's, z −600 to −171, on its own seed)
    function build(up = false) {
        const out = [], r = P.rng(up ? 'town/plots-up' : 'town/plots'), zA = up ? -600 : -170, zB = up ? -171 : 276;
        for (const side of [-1, 1]) {
            for (let row = 0; row < 15; row++) {
                const xc = 47 + row * 12.5 + (row > 2 ? 3 : 0) + (row > 6 ? 3 : 0);
                for (let z = zA + r() * 6; z < zB;) {
                    const d = 6.6 + r() * 3, zc = z + d / 2, roll = r(), w = 7.2 + r() * 3.4, fl = r(), ax = r(), wl = r(), rf = r(), dx = (r() - 0.5) * 1.6;
                    z += d + 1.3 + r() * 2.6;
                    if (Math.abs(zc - RAIL.z) < 8.5 || zc + d / 2 > SHORE - 6 || (up && zc + d / 2 > zB)) continue;
                    if (side < 0 && zc < 0 && xc < 70) continue;                       // the plots under the bank
                    if (side < 0 && Math.hypot(xc + CHIMNEY.x, zc - CHIMNEY.z) < 11) continue; // the bath house's yard
                    if (roll < 0.07) { out.push({ tree: true, x: side * (xc + dx), z: zc, h: 5 + fl * 4, seed: out.length }); continue; }
                    const flat = roll > (zc > RAIL.z ? 0.72 : 0.9), floors = flat ? 3 + Math.floor(fl * 2.6) : fl < 0.86 ? 2 : 1;
                    out.push({ x: side * (xc + dx), z: zc, w, d, flat, floors, hgt: flat ? floors * 3 + 0.7 : floors * 2.8 + 0.4, axis: ax < 0.62 ? 'z' : 'x', wall: Math.floor(wl * T.walls.length), wood: !flat && wl > 0.86, roof: Math.floor(rf * T.roofs.length), seed: out.length });
                }
            }
        }
        // the bath house under its chimney: a long low hall with a big roof
        if (!up) out.push({ x: CHIMNEY.x - 9, z: CHIMNEY.z, w: 12, d: 11, flat: false, floors: 2, hgt: 6.4, axis: 'x', wall: 4, roof: 3, seed: 9001 });
        else for (const b of out) b.seed += 20000;
        for (const b of out) if (!b.tree && !b.flat) b.rise = ((b.axis === 'z' ? b.w : b.d) / 2) * 0.46;
        return out;
    }
    const TOWN = build();

    // how a window's curtains hang (spans of its width), and what they are made of
    const DRAPES = [[], [[0, 0.44]], [[0.56, 1]], [[0, 0.26], [0.74, 1]], [[0, 1]], [[0, 0.5]], [[0.5, 1]]];
    const CURTAIN = ['#f4ede6', '#f1cfd6', '#cfe6d8', '#d3dcf0', '#f3e2b4'].map(pc);
    function opening(g, q, u0, u1, v0, v1, o) {
        const L1 = o.lc ?? T.lit, L0 = o.lc ? mul(o.lc, 0.82) : T.litDeep;
        poly(g, rect(q, u0, u1, v0, v1), o.on ? mix(L0, L1, 0.45) : mul(o.glass, 0.84));
        if (o.s > 4.5) poly(g, rect(q, u0, u1, lerp(v0, v1, 0.45), v1), o.on ? L1 : o.glass);   // lighter above: the lamp, or the sky in the glass
        if (o.drape && o.s > 5.5) for (const [a, b] of o.drape.spans) poly(g, rect(q, lerp(u0, u1, a), lerp(u0, u1, b), lerp(v0, v1, 0.03), lerp(v0, v1, 0.97)), o.on ? mix(L0, o.drape.col, 0.3) : o.drape.col, o.on ? 0.62 : 0.85);
        if (o.s < 9) return;
        const w = clamp(o.s * 0.045, 0.9, 2.3);
        rule(g, q(u0, v1), q(u1, v1), o.frame, w);
        rule(g, q(u0, v0), q(u1, v0), o.frame, w * 1.5);
        rule(g, q(u0, v0), q(u0, v1), o.frame, w);
        rule(g, q(u1, v0), q(u1, v1), o.frame, w);
        rule(g, q((u0 + u1) / 2, v0), q((u0 + u1) / 2, v1), o.frame, w * 0.8);
        if (o.s > 18) {
            rule(g, q(u0, lerp(v0, v1, 0.52)), q(u1, lerp(v0, v1, 0.52)), o.frame, w * 0.6, { alpha: 0.7 });
            if (o.on) poly(g, rect(q, lerp(u0, u1, 0.04), lerp(u0, u1, 0.3), lerp(v0, v1, 0.04), lerp(v0, v1, 0.96)), L0, 0.55);   // a curtain drawn half across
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
                const skip = r() < (b.flat ? 0.06 : 0.2), j0 = r() * 0.08, j1 = r() * 0.08, tall = fl === 0 && r() < 0.34, on0 = r() < (c.night ? (c.dawn ? 0.16 : 0.5) : isLit), sw = r(), turns = !on0 && sw < 0.1 && s > 6.5, on = on0 || (turns && (c.litAll || c.night));
                const cv = x(), ck = x(), sb = x();
                if (skip) continue;
                const u0 = (i + 0.17 + j0) / nx, u1 = (i + 0.83 - j1) / nx, v0 = (fl * fh + (tall || balcony ? 0.22 : 0.95)) / hgt, v1 = (fl * fh + 2.12) / hgt;
                const lc = c.night && on ? winOf(b.seed * 131 + fl * 17 + i) : undefined;
                opening(g, q, u0, u1, v0, v1, { on, glass, frame, s, lc, drape: { spans: DRAPES[Math.floor(cv * DRAPES.length)], col: airy(c, mix(CURTAIN[Math.floor(ck * CURTAIN.length)], glass, 0.28), ctr) } });
                if (turns && !c.litAll && !c.night) c.switches.push({ quad: rect(q, u0 - 0.02, u1 + 0.02, v0 - 0.02, v1 + 0.02), at: sw / 0.1, part: c.part });
                if (lc && !LIGHTS) c.wins.push({ p: [f.o[0] + f.U[0] * (u0 + u1) / 2 + f.n[0] * 0.05, f.o[1] + hgt * (v0 + v1) / 2, f.o[2] + f.U[2] * (u0 + u1) / 2 + f.n[2] * 0.05], w: (u1 - u0) * len, h: (v1 - v0) * hgt, col: lc, n: f.n });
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
                        poly(g, rect(q, u0, lerp(u0, u1, 0.5), v0, v1), mix(nn(c, T.wood[1], ctr), col, 0.25));
                        if (s > 10) poly(g, rect(q, lerp(u0, u1, 0.1), lerp(u0, u1, 0.4), lerp(v0, v1, 0.55), lerp(v0, v1, 0.88)), on ? lc ?? T.lit : glass);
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
            poly(g, rect(q, u0, u1, v0, v1), mix(nn(c, T.glass, ctr), col, 0.2));
            poly(g, rect(q, u0, lerp(u0, u1, 0.45), lerp(v0, v1, 0.4), v1), nn(c, mix(T.glass, T.glint, 0.4), ctr), 0.7);
        }
        if (s > 6 && b.seed % 5 === 3 && pl.n[0] + pl.n[2] < 0.2) {   // the stove's flue with its cap
            const a = p3(0.7, 0.55), fc = airy(c, mix(T.frame, T.violet, 0.35), a), top = [a[0], a[1] + 1.1, a[2]], w = clamp(s * 0.14, 1, 4);
            line(g, c, a, top, fc, w, { taper: false });
            line(g, c, [top[0] - 0.28, top[1], top[2]], [top[0] + 0.28, top[1], top[2]], fc, w, { taper: false });
            for (const dx of [-0.28, 0.28]) line(g, c, [top[0] + dx, top[1] - 0.22, top[2]], [top[0] + dx, top[1] + 0.22, top[2]], fc, w * 0.9, { taper: false });
        }
        rule(g, q(0, 0), q(1, 0), mix(lt, nn(c, T.frame, ctr), 0.35), clamp(s * 0.09, 1, 3));             // the eaves' tile ends catch the sky
        rule(g, q(0, 0), q(0, 1), lt, clamp(s * 0.06, 0.9, 2.2));
        rule(g, q(1, 0), q(1, 1), lt, clamp(s * 0.06, 0.9, 2.2));
        // a solar water heater on a slope that looks at the sun: its dark glass and its tank
        if (s > 8 && pl.n[2] + pl.n[0] > 0.2 && b.seed % 4 === 1) {
            const u0 = 0.3, u1 = u0 + 2 / ul, v0 = 0.28, v1 = v0 + 1.25 / vl;
            poly(g, rect(q, u0, u1, v0, v1), mix(T.ink, col, 0.25));
            poly(g, rect(q, u0 + 0.1 / ul, u1 - 0.1 / ul, v0 + 0.08 / vl, lerp(v0, v1, 0.5)), mix(nn(c, T.glass, ctr), col, 0.3), 0.8);
            rule(g, q(u0, v1), q(u1, v1), mix(nn(c, T.frame, ctr), col, 0.2), clamp(s * 0.3, 1.5, 9), { taper: false });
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
                const facing = sees(c, P3(0, ya), [river, 0, 0]), neon = c.night && b.seed % 2 === 0, pcol = neon ? mix(T.sign[bg], WINW, 0.15) : lit(c, T.sign[bg], [river, 0, 0], ctr);
                poly(g, [P3(-half, ya), P3(half, ya), P3(half, yb), P3(-half, yb)].map((p) => c.pt(p)), facing ? pcol : mix(pcol, ink, 0.55));
                if (facing) {
                    const cell = (i) => { const u = -half + 0.3 + i * cw, o = c.pt(P3(u + cw * 0.08, yb - 0.25)), e = c.pt(P3(u + cw * 0.92, yb - 0.25)), d = c.pt(P3(u + cw * 0.08, ya + 0.25)); return { o, u: [e[0] - o[0], e[1] - o[1]], v: [d[0] - o[0], d[1] - o[1]] }; };
                    P.letter(g, txt, cell, { col: neon ? T.sign[fg] : airy(c, T.sign[fg], ctr), w: clamp(s * 0.11, 1, 4.2) });
                    if (neon && LIGHTS) { const m = c.pt(P3(0, (ya + yb) / 2)); P.glow(g, m[0], m[1], s * (half + 1.5), s * (cw + 1.6), mix(T.sign[bg], WINW, 0.3), 0.32, 'screen'); }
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
        line(g, c, e0, e1, c.night ? tone(rc, 0.1, -0.06) : mix(tone(rc, 0.12, -0.1), T.warm, 0.2), clamp(s * 0.13, 1, 4.5), { taper: false });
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
            if (s > 12 && r() < 0.4) P.dab(g, q[0], q[1] - s * 0.08, s * 0.09, s * 0.08, 0, nn(c, T.cloth[1 + Math.floor(r() * 3)], p), { seed: i + 50 });
        }
    }

    // what stands along the foot road: parked cars, vending machines lit from inside, a notice on the crest
    function street(g, c) {
        const things = [];
        for (const [x, z, hue] of [[-38.7, 52, 0], [-38.6, 77, 2], [-38.7, 104, 1], [-38.6, 128, 3], [38.7, 96, 1]]) things.push({ x, z, draw: () => {
            const p = [x, GROUND + 0.28, z], col = [pc('#f2efe9'), pc('#e58f8a'), pc('#9fc3c9'), pc('#f1dc9a')][hue], ink = airy(c, T.ink, p), s = c.scaleAt(p);
            for (const dz of [-1.05, 1.1]) for (const dx of [-0.72, 0.72]) { const w = c.pt([x + dx, GROUND + 0.3, z + dz]); P.dab(g, w[0], w[1], s * 0.3, s * 0.62, 0, ink); }
            solid(g, c, p, 1.5, 3.5, 0.72, col, (q, n) => { if (n[2] < 0) { for (const u of [0.14, 0.86]) { const l = q(u, 0.62); P.dab(g, l[0], l[1], s * 0.3, s * 0.18, 0, nn(c, T.red, p)); } poly(g, rect(q, 0.3, 0.7, 0.2, 0.5), nn(c, mix(T.frame, col, 0.3), p)); } });
            solid(g, c, [x, GROUND + 1, z - 0.25], 1.36, 1.9, 0.56, mix(T.glass, T.ink, 0.35), (q) => rule(g, q(0, 0), q(1, 0), col, Math.max(1, s * 0.1), { taper: false }));
            poly(g, [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => c.pt([x + i * 0.62, GROUND + 1.565, z - 0.25 + j * 0.8])), lit(c, col, [0, 1, 0], p));
        } });
        for (const [x, z, k] of [[-41.35, 64, 0], [-41.35, 65.2, 1], [-41.4, 118, 1], [41.4, 88, 0]]) things.push({ x, z, draw: () => {
            const p = [x, GROUND, z], s = c.scaleAt(p), vl = c.night ? VENDC : T.lit;
            solid(g, c, p, 0.72, 1.02, 1.84, k ? pc('#e9eef0') : pc('#f2d2d0'), (q, n) => {
                if (n[0] === 0) return;
                poly(g, rect(q, 0.08, 0.92, 0.42, 0.93), vl);
                for (let rr = 0; rr < 3; rr++) for (let i = 0; i < 6; i++) { const u = 0.14 + i * 0.13, v = 0.47 + rr * 0.155; poly(g, rect(q, u, u + 0.09, v, v + 0.11), T.sign[(i * 3 + rr * 5 + k) % 4], 0.9); }
                poly(g, rect(q, 0.2, 0.8, 0.1, 0.2), nn(c, mix(T.ink, T.frame, 0.3), p));
                const m = mid(q(0.5, 0.5), q(0.5, 0.9));
                if (!c.night) P.glow(g, m[0], m[1] + s * 0.7, s * 2.4, s * 2, T.lit, 0.42, 'screen');
                else if (LIGHTS) { pool(g, c, [x - Math.sign(x) * 0.9, GROUND, z], 2.2, VENDC, 0.8); P.glow(g, m[0], m[1] + s * 0.4, s * 2.2, s * 1.8, VENDC, 0.4, 'screen'); }
            });
        } });
        things.push({ x: -26.6, z: 41, draw: () => {
            const p = [-26.6, CREST.y, 41], s = c.scaleAt(p), ink = airy(c, T.ink, p);
            for (const dx of [-0.5, 0.5]) line(g, c, [p[0] + dx, CREST.y, 41], [p[0] + dx, CREST.y + 1.75, 41], ink, Math.max(1, s * 0.08), { taper: false });
            const q = map(c, [p[0] - 0.65, CREST.y + 0.95, 41], [1.3, 0, 0], [0, 0.82, 0]);
            poly(g, rect(q, 0, 1, 0, 1), lit(c, pc('#f4eee9'), [0, 0, -1], p));
            if (s > 12) {
                const cell = (i) => { const o = q(0.1 + i * 0.27, 0.86), e = q(0.1 + (i + 1) * 0.27, 0.86), d = q(0.1 + i * 0.27, 0.36); return { o, u: [e[0] - o[0], e[1] - o[1]], v: [d[0] - o[0], d[1] - o[1]] }; };
                P.letter(g, 'キケン', cell, { col: nn(c, T.sign[0], p), w: clamp(s * 0.045, 1, 2.6) });
                for (const v of [0.24, 0.13]) rule(g, q(0.12, v), q(0.88, v), ink, 1, { alpha: 0.6, dry: 0.3 });
            }
        } });
        // a light truck and a second van on the near stretch of the left road
        for (const [x, z, col] of [[-38.5, 31, '#cfe0e6'], [38.6, 122, '#f2efe9']]) things.push({ x, z, draw: () => {
            const p = [x, GROUND + 0.3, z], body = pc(col), ink = airy(c, T.ink, p), s = c.scaleAt(p);
            for (const dz of [-1.05, 1.0]) for (const dx of [-0.66, 0.66]) { const w = c.pt([x + dx, GROUND + 0.3, z + dz]); P.dab(g, w[0], w[1], s * 0.28, s * 0.6, 0, ink); }
            solid(g, c, [x, GROUND + 0.3, z - 0.45], 1.4, 2.2, 0.42, mix(body, T.concrete, 0.35), (q, n) => { if (n[2] < 0) for (const u of [0.12, 0.88]) { const l = q(u, 0.5); P.dab(g, l[0], l[1], s * 0.2, s * 0.16, 0, nn(c, T.red, p)); } });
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
            solid(g, c, [p[0], GROUND + 0.7, p[2]], 0.46, 0.5, 0.62, T.sign[0], (q, n) => { if (n[0] > 0) { poly(g, rect(q, 0.12, 0.88, 0.62, 0.74), nn(c, mix(T.ink, T.sign[0], 0.3), p)); poly(g, rect(q, 0.2, 0.8, 0.14, 0.42), nn(c, T.frame, p)); } });
        } });
        for (const [x, z] of [[-41.5, 66.4], [-41.55, 119.2], [41.5, 89.2]]) things.push({ x, z, draw: () => solid(g, c, [x, GROUND, z], 0.5, 0.5, 0.82, pc('#9fb7c9'), (q) => poly(g, rect(q, 0.2, 0.8, 0.7, 0.86), mix(T.ink, pc('#9fb7c9'), 0.4))) });
        for (const [x, z, w, k] of [[-41.9, 49.5, 1.3, 1], [-41.9, 62, 0.9, 2], [-41.95, 75.5, 1.6, 3], [-41.9, 95, 1.1, 4], [-41.9, 107.3, 1.4, 5], [-41.9, 131, 1.0, 6], [41.9, 80, 1.3, 7], [41.9, 104, 1.2, 8]]) things.push({ x, z, draw: () => planter(g, c, [x, GROUND, z], w, k) });
        // a street mirror where the lane comes out, and the bus stop under the bank with its bench
        things.push({ x: -41.3, z: 40.5, draw: () => { const p = [-41.3, GROUND, 40.5], s = c.scaleAt(p), top = plate(g, c, p, 2.7, 0.36, pc('#f2a45c'), mix(T.glass, T.glint, 0.45)); P.dab(g, top[0] - s * 0.08, top[1] - s * 0.08, s * 0.22, s * 0.14, -0.6, nn(c, T.glint, p), { alpha: 0.8 }); } });
        things.push({ x: -36.5, z: 96, draw: () => {
            const p = [-36.5, GROUND, 96], s = c.scaleAt(p), top = plate(g, c, p, 2.4, 0.3, T.frame, T.sign[1]);
            const q = map(c, [p[0], GROUND + 1.25, p[2] - 0.22], [0, 0, 0.44], [0, 0.62, 0]);
            poly(g, rect(q, 0, 1, 0, 1), airy(c, T.frame, p));
            if (s > 10) { for (const v of [0.25, 0.45, 0.65, 0.82]) rule(g, q(0.12, v), q(0.88, v), airy(c, T.ink, p), 0.9, { alpha: 0.6 }); P.dab(g, top[0], top[1], s * 0.2, s * 0.08, 0, nn(c, T.frame, p)); }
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
            solid(g, c, p, 0.2, 0.2, 0.85, T.frame, (q, n2) => { poly(g, rect(q, 0, 1, 0.8, 1), nn(c, T.sign[0], p)); if (s > 16 && n2[2] < 0) { const o = q(0.2, 0.7), e = q(0.8, 0.7), d = q(0.2, 0.3); P.letter(g, n, { o, u: [e[0] - o[0], e[1] - o[1]], v: [d[0] - o[0], d[1] - o[1]] }, { col: nn(c, T.ink, p), w: clamp(s * 0.03, 0.8, 1.6) }); } });
        } });
        for (const [side, z] of [[-1, 90], [1, 73]]) things.push({ x: side * 26.7, z, draw: () => {
            const p = [side * 26.7, CREST.y, z], s = c.scaleAt(p), top = c.pt([p[0], CREST.y + 1.25, z]);
            line(g, c, p, [p[0], CREST.y + 1.5, z], airy(c, T.frame, p), Math.max(1.1, s * 0.08), { taper: false });
            g.setLineDash([]);
            strokeOf(g, Array.from({ length: 16 }, (_, i) => [top[0] + Math.cos((i / 16) * 6.283) * s * 0.3, top[1] + Math.sin((i / 16) * 6.283) * s * 0.3]), airy(c, T.sign[0], p), Math.max(1.4, s * 0.15), true);
            if (s > 8) for (let k = 0; k < 4; k++) { const a = k * 1.5708 + 0.5; strokeOf(g, [0, 0.3].map((d) => [top[0] + Math.cos(a + d) * s * 0.3, top[1] + Math.sin(a + d) * s * 0.3]), nn(c, T.frame, p), Math.max(1.4, s * 0.15)); }
        } });
        return things;
    }
    // What lies on the ground of one bank before anything stands on it: the lanes between the
    // rows, the paint on the foot road, and every shadow in one fill.
    function ground(g, c, side, far, z0, z1) {
        // (at night the right bank's go with the river's bend, and the town goes on upstream)
        const sx = c.night && side > 0 ? OFF : () => 0;
        const lane = (xc, hw, col) => {
            for (let z = Math.max(z0, c.night ? -600 : -170); z < Math.min(z1, 276); z += 24) {
                const zb = Math.min(z + 24.2, z1), ctr = [side * xc + sx((z + zb) / 2), GROUND, (z + zb) / 2];
                if (c.depth(ctr) < 8 || !inFrame(c, ctr, 600)) continue;
                poly(g, c.poly([[side * (xc - hw) + sx(z), GROUND + 0.02, z], [side * (xc - hw) + sx(zb), GROUND + 0.02, zb], [side * (xc + hw) + sx(zb), GROUND + 0.02, zb], [side * (xc + hw) + sx(z), GROUND + 0.02, z]]), lit(c, col, [0, 1, 0], ctr));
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
        for (const b of c.night ? [] : TOWN) {
            if ((b.z > RAIL.z) !== far || Math.sign(b.x) !== side || !near([b.x, GROUND, b.z])) continue;
            if (b.tree) { const R = b.h * 0.36; sh.push(shadowOf(c, Array.from({ length: 8 }, (_, i) => [b.x + Math.cos(i * 0.785) * R, b.z + Math.sin(i * 0.785) * R]), b.h * 0.7)); continue; }
            const hw = b.w / 2, hd = b.d / 2;
            sh.push(shadowOf(c, [[b.x - hw, b.z - hd], [b.x + hw, b.z - hd], [b.x + hw, b.z + hd], [b.x - hw, b.z + hd]], b.hgt + (b.rise ?? 0) * 0.6));
        }
        for (const L of LINES) for (let z = L.z[0]; z <= L.z[1]; z += L.z[2]) if (Math.sign(L.x) === side && (z > RAIL.z) === far && near([L.x, GROUND, z])) sh.push(shadowOf(c, [[L.x - 0.14, z], [L.x + 0.14, z], [L.x, z + 0.2]], POLE));
        if (!far) for (const [x, z, w, d, h] of [[-38.7, 52, 1.5, 3.5, 1.4], [-38.6, 77, 1.5, 3.5, 1.4], [-38.7, 104, 1.5, 3.5, 1.4], [-38.6, 128, 1.5, 3.5, 1.4], [-38.5, 31, 1.4, 3.3, 1.4], [-41.35, 64.6, 0.72, 2.2, 1.84], [-41.4, 118, 0.72, 1, 1.84], [-36.5, 98, 0.44, 1.5, 0.8]]) if (side < 0 && near([x, GROUND, z])) sh.push(shadowOf(c, [[x - w / 2, z - d / 2], [x + w / 2, z - d / 2], [x + w / 2, z + d / 2], [x - w / 2, z + d / 2]], h));
        if (!far && side === Math.sign(CHIMNEY.x) && near([CHIMNEY.x, GROUND, CHIMNEY.z])) sh.push(shadowOf(c, [[CHIMNEY.x - 0.9, CHIMNEY.z], [CHIMNEY.x + 0.9, CHIMNEY.z], [CHIMNEY.x, CHIMNEY.z + 0.9]], CHIMNEY.h));
        if (c.night) return;
        shade(g, sh, 0.85);
        if (side < 0) for (let z = Math.max(z0, -170); z < Math.min(z1, 276); z += 24) {
            const zb = Math.min(z + 24.2, z1), ctr = [-(FOOT + 1), GROUND, (z + zb) / 2];
            if (c.depth(ctr) < 8 || !inFrame(c, ctr, 600)) continue;
            shade(g, [boxed(c.poly([[-FOOT + 0.3, GROUND + 0.03, z], [-FOOT + 0.3, GROUND + 0.03, zb], [-(FOOT + 1.7), GROUND + 0.03, zb], [-(FOOT + 1.7), GROUND + 0.03, z]]))], 0.6);
            shade(g, [boxed(c.poly([[-FOOT + 0.3, GROUND + 0.03, z], [-FOOT + 0.3, GROUND + 0.03, zb], [-(FOOT + 0.8), GROUND + 0.03, zb], [-(FOOT + 0.8), GROUND + 0.03, z]]))], 0.5);
        }
    }
    function tree(g, c, b) {
        const p = [b.x, b.y0 ?? GROUND, b.z];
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
    // (at night the town upstream has its lines too: along the left bank's road, and the right
    // bank's road where the bend has taken it)
    // (open: its last pole is the next line's first, so only its wires run there)
    const LINESN = [{ x: -66, z: [-592, -176, 26], lamp: 2, open: true }, { x: 104.2, z: [-588, -135, 27], lamp: 1 }];
    const linesOf = (c) => (c.night ? LINES.concat(LINESN) : LINES);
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
        if (s > 9) rule(g, [a[0] + w * 0.28, a[1]], [b[0] + w * 0.24, b[1]], c.night ? tone(col, 0.06) : mix(col, T.warm, 0.4), w * 0.3, { taper: false, wob: 0.1 });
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
            if (c.night) lampHead(g, c, h, dir);
            else P.dab(g, q[0], q[1], s * 0.6, s * 0.24, 0, airy(c, T.frame, top));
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
            for (let X = -30; X <= W + 30; X += 6) { const az = domeV(v, X, v.cy)[0]; pts.push([X, v.cy - v.f * Math.tan(hillEl(L, az) * DEG)]); }
            pts.push([W + 30, v.cy + 6]);
            if (pts.every((p) => p[1] > v.cy - 1.5)) return;
            const az = v.yaw, col = c.night ? mix(HILLN, skyN(az, 1), L.air * 0.45) : mix(T.hill, Sky.at(az, 1), L.air);
            grade(g, pts, [0, v.cy - 70], [0, v.cy], [tone(col, 0.02), col, mix(col, c.night ? skyN(az, 0.5) : Sky.at(az, 0.5), c.night ? 0.25 : 0.45)], { seed: 'hill' + li, wob: 0.4, dir: 0.2, streak: 0.5 });
            // woods on its flanks: darker dabs along the folds
            const r = P.rng('woods' + li);
            for (let i = 0; i < 70; i++) { const X = r() * W, az2 = domeV(v, X, v.cy)[0], hy = v.f * Math.tan(hillEl(L, az2) * DEG); if (hy < 8) continue; P.dab(g, X, v.cy - hy * (0.15 + r() * 0.7), 14 + r() * 26, 4 + r() * 6, 0.2, tone(col, -0.04, 0.05), { alpha: 0.6, seed: i + li * 100 }); }
        });
        // The town goes on to the foot of the hills: three rows of roofs and blocks, each smaller
        // and paler than the one before it, with their windows; a line of pylons strides over it.
        const tr = P.rng('fartown'), yb = v.cy + 2;
        for (let li = 0; li < 3; li++) {
            const air = [0.7, 0.56, 0.42][li], hmax = [12, 19, 29][li], wmin = [7, 10, 14][li];
            for (let X = -20; X < W + 20;) {
                const az = domeV(v, X, v.cy)[0], k = smooth(22, 38, Math.abs(az + 2)), w = wmin * (1 + tr() * 1.6), kind = tr(), hh = hmax * (0.35 + tr() * 0.65) * k, hue = tr(), x0 = X;
                X += w + tr() * 5;
                if (k < 0.15 || hh < 2.5) continue;
                const sky = c.night ? skyN(az, 1) : Sky.at(az, 1), col = c.night ? mix(mix(mix(T.walls[Math.floor(hue * 7) % 7], T.violet, 0.4), HILLN, 0.78), sky, air * 0.4) : mix(mix(T.walls[Math.floor(hue * 7) % 7], T.violet, 0.4), sky, air), win = c.night ? mix(HILLN, sky, air * 0.3) : mix(mix(T.glass, T.violet, 0.3), sky, air * 0.8), on = c.night ? mix(winOf(Math.round(X * 7 + li)), sky, air * 0.25) : mix(T.lit, sky, air * 0.35);
                if (kind < 0.55) {   // a house: its wall under a roof seen from the side
                    poly(g, [[x0, yb], [x0 + w, yb], [x0 + w, yb - hh * 0.55], [x0, yb - hh * 0.55]], col);
                    poly(g, [[x0 - 1.5, yb - hh * 0.5], [x0 + w + 1.5, yb - hh * 0.5], [x0 + w * 0.8, yb - hh], [x0 + w * 0.2, yb - hh]], c.night ? mix(mix(T.roofs[Math.floor(hue * 13) % 6], HILLN, 0.75), sky, air * 0.4) : mix(mix(T.roofs[Math.floor(hue * 13) % 6], T.violet, 0.3), sky, air));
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
        const pyl = [[-86, 72], [-77, 52], [-70, 38], [-64.5, 28], [-60.4, 21], [-57.4, 16]].map(([az, h]) => [projV(v, az, 0)[0], h, az]);
        if (Math.abs(-72 - v.yaw) < 60) {
            const arms = [[0.62, 0.21], [0.76, 0.25], [0.9, 0.17]];
            g.lineCap = 'round';
            pyl.forEach(([X, h, az], i) => {
                const col = c.night ? mix(HILLN, skyN(az, 1.5), 0.25 + 0.05 * i) : mix(T.ink, Sky.at(az, 1.5), 0.5 + 0.06 * i), w = clamp(h * 0.022, 0.7, 1.5);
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
        const mz = -64, mx = projV(v, mz, 0)[0], my = v.cy - v.f * Math.tan(hillEl(HILLS[1], mz) * DEG);
        if (Math.abs(mz - v.yaw) < 80 && mx > 0 && mx < W) {
            const col = c.night ? mix(HILLN, skyN(mz, 1), 0.3) : mix(T.ink, Sky.at(mz, 1), 0.5);
            rule(g, [mx, my + 2], [mx, my - 46], col, 1.6, { taper: false });
            for (let k = 0; k < 5; k++) { rule(g, [mx - 5 + k, my - k * 9], [mx + 5 - k, my - k * 9 - 9], col, 0.9); rule(g, [mx + 5 - k, my - k * 9], [mx - 5 + k, my - k * 9 - 9], col, 0.9); }
            c.mast = overBank(c, mx) ? null : [mx, my - 48];
        }
        // towards the sea: a cape on the left with its lighthouse, an island
        for (const [a0, a1, el, seed] of [[-47, -9, 0.95, 'cape'], [12.5, 19, 0.36, 'isle']]) {
            const x0 = projV(v, a0, 0)[0], x1 = projV(v, a1, 0)[0];
            if (x1 < -20 || x0 > W + 20 || Math.abs(a0 - v.yaw) > 80) continue;
            const pts = [[x0, v.cy + 3]], col = c.night ? mix(HILLN, skyN((a0 + a1) / 2, 0.6), 0.3) : mix(T.hill, Sky.at((a0 + a1) / 2, 0.6), 0.55);
            for (let i = 0; i <= 40; i++) { const u = i / 40, e = el * Math.sin(Math.PI * Math.min(1, u * 1.15)) ** 0.7 * (0.75 + 0.25 * P.n1(P.seedOf(seed), u * 7)) * (seed === 'cape' ? 1 - 0.55 * u : 1); pts.push([lerp(x0, x1, u), v.cy - v.f * Math.tan(e * DEG)]); }
            pts.push([x1, v.cy + 3]);
            grade(g, pts, [0, v.cy - 26], [0, v.cy + 2], [col, mix(col, c.night ? skyN(a1, 0.3) : Sky.at(a1, 0.3), c.night ? 0.3 : 0.5)], { seed, wob: 0.3, streak: 0.4, dir: 0 });
            if (seed === 'cape') { const lx = lerp(x0, x1, 0.93), ly = pts[38][1]; rule(g, [lx, ly + 2], [lx, ly - 15], c.night ? tone(col, 0.05) : mix(T.frame, col, 0.3), 2.6, { taper: false }); c.light = overBank(c, lx) ? null : [lx, ly - 16]; }
        }
        // out at sea: the port's quay across the bay with its cranes, a freighter going out, a sail
        if (Math.abs(v.yaw) < 40) {
            const sea = (az) => (c.night ? mix(HILLN, skyN(az, 0.6), 0.25) : mix(T.ink, Sky.at(az, 0.6), 0.6)), X = (az) => projV(v, az, 0)[0], y = v.cy + 0.5;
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
            poly(g, [[bx - 0.5, y - 2], [bx - 0.5, y - 11], [bx + 4.5, y - 2.4]], c.night ? mix(bc, skyN(4.6, 1), 0.3) : mix(T.frame, Sky.at(4.6, 1), 0.35));
            if (c.night) {   // the quay's lamps and the freighter's, little points of light
                for (let k = 0; k < 9; k++) P.dab(g, X(-2.7 + k * 0.27), y - 2.2 - (k % 3) * 0.5, 1.3, 1.3, 0, k % 4 ? WINW : LAMPC);
                for (const [dx, dy] of [[-20, -5], [-17, -9], [-14, -11], [-16.7, -16.8], [-4, -13.2], [9, -13.2], [20, -2.5], [-8, -2.5], [4, -2.5]]) P.dab(g, sx + dx, y + dy, 1.4, 1.4, 0, dy < -16 ? pc('#ff6a5c') : WINW);
            }
        }
    }
    // the water's paint at a point of the frame: the sky above it, turned over and deepened, and
    // the nearer the deeper (water seen steeply gives back little of the sky), so the river runs
    // from the glow out at the horizon to a dark slate at our feet
    function waterAt(c, X, Y) {
        if (c.night) { const v = c.view, [az, el] = (v.dome ?? ((a, b) => domeV(v, a, b)))(X, 2 * v.cy - Y), e = Math.max(0.2, el), k = clamp(e / 20); const w = mul(mix(skyN(az, e * 1.3 + 0.5), WATERN, 0.4 + 0.45 * k), 1 - 0.3 * k); return DAWN ? mix(w, MISTC, 0.28 * (1 - k)) : w; }
        const v = c.view, [az, el] = domeV(v, X, 2 * v.cy - Y), e = Math.max(0.2, el), k = clamp(e / 24);
        return mul(mix(Sky.at(az, e * 1.2 + 0.6), T.water, 0.16 + 0.5 * k), 1 - 0.3 * k);
    }
    // where on the frame the water's glitter gathers: under the sun's glow, or the frame's edge nearest it
    const sunX = (v) => projV(v, clamp(Sky.SUN, v.yaw - 21, v.yaw + 21), 0)[0];
    function water(g, c) {
        if (c.night) return waterN(g, c);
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
        if (c.night) {   // (at night: the banks follow the river's bend)
            const v = c.view, zs = [-2500, -700, -400, -260, -200, -160, -135, -115, -95, -75, -55, -40, -28, -15, SHORE];
            const pts = c.poly([...zs.map((z) => [side < 0 ? xL(z) : xR(z), 0.2, z]), [side * 7000, 0.2, SHORE], [side * 7000, 0.2, -2500]]);
            if (pts.length < 3) return;
            // (the land far off is dark, under a thin haze, and its town's lights: landLights)
            const base = litN(c, T.road, [0, 1, 0], [c.eye[0], 0, c.eye[2]], 1), hz = mix(NIGHT_HAZE, skyN(v.yaw + side * 20, 2), 0.22);
            grade(g, pts, [0, v.cy], [0, Math.min(H, v.cy + 620)], [mix(base, hz, 0.62), mix(base, hz, 0.4), mix(base, hz, 0.24), mix(base, hz, 0.1), base], { seed: 'land' + side + v.name, wob: 0, dir: 0, streak: 0.6 });
            landLights(g, c, side);
            return;
        }
        const v = c.view, pts = c.poly([[side * RIVER, 0.2, -2500], [side * RIVER, 0.2, SHORE], [side * 7000, 0.2, SHORE], [side * 7000, 0.2, -2500]]);
        if (pts.length < 3) return;
        const hz = Sky.at(v.yaw + side * 20, 0.6);
        grade(g, pts, [0, v.cy], [0, Math.min(H, v.cy + 620)], [mix(T.road, hz, 0.78), mix(T.road, hz, 0.55), mix(T.road, hz, 0.3), mix(T.road, T.violet, 0.2), T.road], { seed: 'land' + side + v.name, wob: 0, dir: 0, streak: 0.6 });
    }
    // The town beyond the plan's, at night: no houses, only its lights on the dark land — street
    // lamps in rows along its streets, windows in clusters between them — fewer and closer
    // together the farther off, and a glow over the nearest
    function landLights(g, c, side) {
        const v = c.view, E = c.eye;
        if (E[1] < 2) return;
        const inTown = (x, z) => z > -600 && z < SHORE && Math.abs(x - (z < -15 ? OFF(z) : 0)) < 248;
        const put = (x, z, col, k, sd) => {
            if (z > SHORE - 4 || side * (x - (z < -15 ? OFF(z) : 0)) < 52 || inTown(x, z)) return;
            if (DAWN && h01(sd + 91) > 0.3) return;   // (at first light most are out)
            const p = [x, GROUND + 3, z], d = c.depth(p);
            if (d < 30 || h01(sd + 77) < 0.8 * smooth(500, 2400, d)) return;   // (farther, fewer: the horizon not a solid band)
            const q = c.pt(p);
            if (q[0] < -10 || q[0] > W + 10 || q[1] < v.cy - 2 || q[1] > H + 10) return;
            const s = c.scaleAt(p), r = Math.max(0.65, s * 0.3 * k), a = (0.5 + 0.4 * h01(sd)) * (1 - 0.6 * smooth(700, 2600, d));
            g.globalAlpha = a;
            g.fillStyle = css(col);
            g.fillRect(q[0] - r, q[1] - r * 0.7, r * 2, r * 1.4);
            if (LIGHTS && k > 0.9 && s > 0.9) { g.globalAlpha = 1; P.glow(g, q[0], q[1], r * 7, r * 5, col, 0.22 * a, 'screen'); }
        };
        g.save();
        for (let z = -2500; z < SHORE; z += 38) {         // the streets across, their lamps
            for (let x = 40; x < 2600; x += 26) { const sd = Math.round(z * 31 + x * 7 + side * 5); if (h01(sd) < 0.18) continue; put(side * x + (h01(sd + 1) - 0.5) * 6, z + (h01(sd + 2) - 0.5) * 3, h01(sd + 3) < 0.7 ? LAMPC : WINW, 1, sd); }
        }
        for (let x = 60; x < 2600; x += 54) {             // and along
            for (let z = -2500; z < SHORE; z += 24) { const sd = Math.round(z * 13 + x * 17 + side * 3); if (h01(sd) < 0.3) continue; put(side * x + (h01(sd + 1) - 0.5) * 3, z + (h01(sd + 2) - 0.5) * 6, LAMPC, 0.9, sd); }
        }
        for (let i = 0; i < 3600; i++) {                  // windows, in clusters
            const sd = i * 977 + side * 13, cx = 60 + h01(sd) * 2500, cz = -2500 + h01(sd + 1) * (SHORE + 2500), n = 2 + Math.floor(h01(sd + 2) * 5);
            for (let k = 0; k < n; k++) put(side * (cx + (h01(sd + 10 + k) - 0.5) * 14), cz + (h01(sd + 20 + k) - 0.5) * 10, h01(sd + 30 + k) < 0.35 ? WINC : WINW, 0.55, sd + k);
        }
        g.restore();
    }
    const BOATS = [[84, -1, 0], [91.5, -1, 1], [99, -1, 2], [66, 1, 2], [112, 1, 0], [119.5, 1, 1]];   // moored under the banks: [z, side, hue]
    // The bank on one side between z0 and z1: revetment, grass, the path on the crest, the slope
    // down to the road. Painted in lengths, each its own patch of paint.
    // (part: 'all', or at night on the left bank 'plain' for the low ground's strips alone and
    // 'bank' for the rest, so that what stands on the low ground can go between them)
    function levee(g, c, side, z0, z1, riverOnly = false, part = 'all') {
        const strips = [
            { a: [RIVER, 0], b: [REV.x, REV.y], col: T.concrete, n: [-0.78, 0.62], kind: 'rev' },
            { a: [REV.x, REV.y], b: [CREST.x0, CREST.y], col: T.grass, n: [-0.78, 0.62], kind: 'grass' },
            { a: [CREST.x0, CREST.y], b: [CREST.x1, CREST.y], col: T.earth, n: [0, 1], kind: 'path' },
            { a: [CREST.x1, CREST.y], b: [FOOT, GROUND], col: T.grass, n: [0.72, 0.7], kind: 'grass', land: true },
            { a: [FOOT, GROUND], b: [ROAD, GROUND], col: T.road, n: [0, 1], kind: 'road', land: true },
        ];
        // (at night the right bank goes with the river's bend, and upstream of the bend the left
        // bank's levee stands back from the water behind the low ground: PLAIN)
        const shx = c.night && side > 0 ? OFF : () => 0, X = (u, z) => side * u + shx(z), ux = (v, z) => (typeof v === 'function' ? v(z) : v);
        const plain = c.night && side < 0 ? [
            { a: [(z) => RIVER - OFF(z), 0], b: [(z) => RIVER - OFF(z) + 1.6, PLAIN], col: T.concrete, n: [-0.76, 0.65], kind: 'rev', low: true },
            { a: [(z) => RIVER - OFF(z) + 1.6, PLAIN], b: [21.5, PLAIN], col: T.grass, n: [0, 1], kind: 'grass', flat: true },
            { a: [21.5, PLAIN], b: [CREST.x0, CREST.y], col: T.grass, n: [-0.78, 0.62], kind: 'grass' },
            ...strips.slice(2),
        ] : null;
        // (at night, where we stand on the bank, its lengths near us are cut finer)
        const segs = [], fine = c.night && Math.abs(Math.abs(c.eye[0] - shx(c.eye[2])) - 26) < 12;
        for (let z = z0; z < z1; z += 12) { if (fine && Math.abs(z + 6 - c.eye[2]) < 22) for (let j = 0; j < 12; j += 2) segs.push([z + j, 2, z]); else segs.push([z, 12, z]); }
        segs.sort((a, b) => Math.abs(b[0] + b[1] / 2 - c.eye[2]) - Math.abs(a[0] + a[1] / 2 - c.eye[2]));
        for (const [z, step, zh] of segs) {
            const head = z === zh;
            const za = z, zb = Math.min(z1, z + step) + 0.15, zm = (za + zb) / 2, onPlain = plain && zm < -15;
            for (const st of onPlain ? plain : strips) {
                if (part !== 'all' && (part === 'plain') !== (onPlain && !!(st.low || st.flat))) continue;
                const ax = ux(st.a[0], zm), bx = ux(st.b[0], zm), n = [side * st.n[0], st.n[1], 0], ctr = [X((ax + bx) / 2, zm), (st.a[1] + st.b[1]) / 2, (za + zb) / 2];
                if ((riverOnly && st.land) || !sees(c, ctr, n)) continue;
                if (st.flat && ax >= bx) continue;
                const pts = c.poly([[X(ux(st.a[0], za), za), st.a[1], za], [X(ux(st.a[0], zb), zb), st.a[1], zb], [X(ux(st.b[0], zb), zb), st.b[1], zb], [X(ux(st.b[0], za), za), st.b[1], za]]);
                if (pts.length < 3) continue;
                const bb = P.bbox(pts);
                if (bb.x > W + 40 || bb.x + bb.w < -40 || bb.y > H + 40 || bb.w * bb.h < 1) continue;
                const s = c.depth(ctr) > 2 ? c.scaleAt(ctr) : 60, col = lit(c, st.col, n, ctr, st.kind === 'grass' ? 0.35 : c.night && st.kind === 'path' ? 0.62 : 1), seed = st.kind + side + z, r = P.rng(seed);
                const q = (u, vv) => { const zz = lerp(za, zb, u); return c.pt([X(lerp(ux(st.a[0], zz), ux(st.b[0], zz), vv), zz), lerp(st.a[1], st.b[1], vv), zz]); };
                const safe = c.night ? [[st.a, za], [st.a, zb], [st.b, za], [st.b, zb]].every(([e, zz]) => c.depth([X(ux(e[0], zz), zz), e[1], zz]) > 0.25) : c.depth([ctr[0], ctr[1], za]) > 3;
                area(g, pts, col, { seed, wob: s > 10 ? 0.7 : 0.2, flat: s < 4, drift: st.kind === 'grass' ? 0.045 : 0.025, dir: 1.2 });
                if (!safe || s < 5) continue;
                if (st.kind === 'rev') {   // blocks: courses along the river, joints up the slope, the wet foot
                    for (const vv of [0.33, 0.66]) rule(g, q(0, vv), q(1, vv), tone(col, -0.08, 0.06), clamp(s * 0.05, 0.8, 2), { alpha: 0.6 });
                    if (s > 9) for (let k = 0; k < 6; k++) rule(g, q((k + 0.5 * (k % 2)) / 6, 0), q((k + 0.5 * (k % 2)) / 6, 1), tone(col, -0.07, 0.06), clamp(s * 0.04, 0.7, 1.6), { alpha: 0.45 });
                    poly(g, [q(0, 0), q(1, 0), q(1, 0.16), q(0, 0.13)], mix(col, T.leafDark, 0.45), 0.8);
                    rule(g, q(0, 1), q(1, 1), tone(col, 0.07), clamp(s * 0.08, 1, 3));
                    // the mark the high water leaves, what the rain washes down the blocks
                    const dk = tone(col, -0.08, 0.07), zi = head ? Math.round(zh / 12) : 0.5, ink = airy(c, T.ink, ctr), lw = clamp(s * 0.05, 0.8, 2);
                    const slope = st.low ? Math.hypot(1.6, PLAIN) : Math.hypot(REV.x - RIVER, REV.y), round = (u, vv, rad, n2 = 12) => Array.from({ length: n2 }, (_, i) => q(u + (Math.cos((i / n2) * 6.283) * rad) / (zb - za), vv + (Math.sin((i / n2) * 6.283) * rad) / slope));   // a round lying on the slope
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
                    if (c.night && st.flat) {   // (the low ground at night: the night's grade triples a small difference, so its patches are soft and near its own value)
                        for (let k = 0, n2 = Math.round(clamp(A / 1400, 6, 90)); k < n2; k++) { const p = q(r(), r()); P.dab(g, p[0], p[1], s * (0.8 + r() * 1.6), s * (0.05 + r() * 0.06), -0.05 + r() * 0.1, r() < 0.5 ? tone(col, -0.025, 0.02) : tone(col, 0.025), { alpha: 0.3, seed: k + z }); }
                    } else for (let k = 0, n2 = Math.round(clamp(A / 2600, 4, 40)); k < n2; k++) { const p = q(r(), r()); P.dab(g, p[0], p[1], s * (1.3 + r() * 2.2), s * (0.07 + r() * 0.1), -0.08 + r() * 0.1, r() < 0.5 ? dk : tone(col, 0.05), { alpha: 0.24, seed: k + z }); }
                    if (s > 9) for (let k = 0, n2 = Math.round(clamp(A / 420, 10, 300)); k < n2; k++) { const p = q(r(), r()), l = Math.min(13, s * (0.1 + r() * 0.2)), k2 = r(); P.stroke(g, [[p[0], p[1]], [p[0] + (r() - 0.5) * l * 1.3, p[1] - l]], clamp(s * 0.05, 1, 2.2), k2 < 0.4 ? dk : k2 < 0.8 ? tone(col, 0.06) : lt2, { t0: 0.9, t1: 0.1, alpha: 0.7, seed: k }); }
                    if (s > 14 && !(c.night && st.flat)) for (let k = 0; k < 12; k++) { const p = q(r(), r()); P.dab(g, p[0], p[1], s * 0.13, s * 0.11, 0, nn(c, T.cloth[k % 4], ctr), { seed: k }); }
                    if (s > 6) {
                        const zi = Math.round(zh / 12);
                        if (head && ((zi % 5) + 5) % 5 === (st.land ? 1 : 3)) {   // where people cut down the bank the grass is worn to the earth
                            const u0 = 0.15 + r() * 0.2, u1 = u0 + 0.45, w = 0.06, ec = lit(c, mix(T.earth, st.col, 0.3), n, ctr);
                            poly(g, [q(u0, 0), q(u0 + w, 0), q(lerp(u0, u1, 0.5) + w, 0.5), q(u1 + w, 1), q(u1, 1), q(lerp(u0, u1, 0.5) - w * 0.2, 0.5)], ec, 0.8);
                            for (let k = 0; k < 8; k++) { const v = r(), m = q(lerp(u0, u1, v) + (r() < 0.5 ? -0.01 : w + 0.01), v); P.dab(g, m[0], m[1], s * 0.5, s * 0.08, 0, col, { alpha: 0.8, seed: k + 70 }); }
                        }
                        for (let k = 0, nk = 2 + Math.floor(r() * 3); k < nk; k++) {   // clumps of taller weeds, some gone to seed
                            const m = q(r(), 0.1 + r() * 0.8), gd = airy(c, T.grassDark, ctr), gt = airy(c, mix(T.grassLit, T.warm, 0.25), ctr);
                            P.dab(g, m[0], m[1], s * 0.9, s * 0.2, 0, gd, { alpha: 0.5, seed: k + 90 });
                            for (let j = 0; j < 9; j++) { const bx = m[0] + (r() - 0.5) * s * 0.8, h = Math.min(26, s * (0.3 + r() * 0.45)), ln = (r() - 0.5) * h * 0.7; P.stroke(g, [[bx, m[1]], [bx + ln * 0.4, m[1] - h * 0.6], [bx + ln, m[1] - h]], clamp(s * 0.05, 0.9, 2.2), j % 3 ? gd : gt, { t0: 1, t1: 0.15, alpha: 0.9, seed: k * 20 + j }); if (s > 9 && j % 4 === 0) P.dab(g, bx + ln, m[1] - h, s * 0.1, s * 0.1, 0, nn(c, j % 8 ? T.cloth[3] : T.frame, ctr), { seed: j }); }
                        }
                    }
                } else if (st.kind === 'path') {   // two worn tracks and the grass creeping in
                    for (const vv of [0.3, 0.7]) rule(g, q(0, vv), q(1, vv), tone(col, 0.05), clamp(s * 0.35, 1, 14), { alpha: 0.5 });
                    const pk = c.night ? Math.min(1, 14 / s) : 1;   // (at night, near, the grit at its own size)
                    for (let k = 0; k < 14; k++) { const p = q(r(), r() < 0.5 ? r() * 0.1 : 1 - r() * 0.1), gc = airy(c, r() < 0.5 ? T.grass : T.grassDark, ctr); P.dab(g, p[0], p[1], s * (0.3 + r() * 0.5) * (c.night ? Math.sqrt(pk) : 1), s * (0.05 + r() * 0.05) * (c.night ? Math.sqrt(pk) : 1), 0, gc, { alpha: 0.75, seed: k }); if (s > 9) for (let j = 0; j < 3; j++) { const l = Math.min(11, s * (0.1 + r() * 0.14)), bx = p[0] + (r() - 0.5) * s * 0.4; P.stroke(g, [[bx, p[1]], [bx + (r() - 0.5) * l, p[1] - l]], clamp(s * 0.05, 1, 2), gc, { t0: 0.9, t1: 0.1, alpha: 0.8, seed: k * 3 + j }); } }
                    if (s > 11) for (let k = 0; k < 40; k++) { const m = q(r(), 0.08 + r() * 0.84); P.dab(g, m[0], m[1], s * 0.06 * pk, s * 0.04 * pk, 0, r() < 0.5 ? tone(col, 0.09) : tone(col, -0.1, 0.06), { alpha: c.night ? 0.45 : 0.7, seed: k + 30 }); }
                    if (side < 0 && s > 4 && !c.night) {   // the low sun lays the rail across the path
                        const y = CREST.y + 0.03, xr = side * (CREST.x0 + 0.25), dx = SHD[0] * SHK, dz = SHD[1] * SHK, sh = [];
                        for (const [h, w] of [[1, 0.09], [0.55, 0.07]]) sh.push(boxed(c.poly([[xr + dx * h, y, za + dz * h], [xr + dx * h, y, zb + dz * h], [xr + dx * h - w, y, zb + dz * h], [xr + dx * h - w, y, za + dz * h]])));
                        for (let zz = z; zz < z + step; zz += 2) sh.push(boxed(c.poly([[xr, y, zz], [xr + dx, y, zz + dz], [xr + dx - 0.1, y, zz + dz], [xr - 0.1, y, zz]])));
                        shade(g, sh, 0.75);
                    }
                } else if (s > 6) {   // the road: its white edge line, mended patches, a manhole
                    rule(g, q(0, 0.1), q(1, 0.1), mix(nn(c, T.frame, ctr), col, 0.4), clamp(s * 0.1, 0.8, 3), { alpha: 0.8, dry: 0.3 });
                    for (let k = 0; k < 2; k++) { const u = r() * 0.7, vv = 0.2 + r() * 0.5; poly(g, [q(u, vv), q(u + 0.1 + r() * 0.2, vv), q(u + 0.1 + r() * 0.2, vv + 0.25), q(u, vv + 0.25)], tone(col, k ? -0.04 : 0.035), 0.6); }
                    if (s > 9) { const m = q(0.3 + r() * 0.4, 0.55); P.dab(g, m[0], m[1], s * 0.7, s * 0.34, 0, tone(col, -0.07, 0.05)); P.dab(g, m[0], m[1], s * 0.5, s * 0.22, 0, tone(col, -0.02)); }
                    rule(g, q(0, 0.97), q(1, 0.97), tone(col, 0.07), clamp(s * 0.08, 0.8, 2.6), { alpha: 0.8 });
                    if (s > 8) for (const u of [0.2, 0.7]) poly(g, [q(u, 0.9), q(u + 0.05, 0.9), q(u + 0.05, 0.96), q(u, 0.96)], tone(col, -0.14, 0.08), 0.8);
                    if (s > 9) for (let k = 0; k < 3; k++) { const u = r(), v = 0.15 + r() * 0.7; rule(g, q(u, v), q(u + 0.08 + r() * 0.2, v + (r() - 0.5) * 0.2), tone(col, -0.1, 0.06), clamp(s * 0.03, 0.7, 1.4), { alpha: 0.5, wob: 0.6 }); }
                }
            }
            // the rail along the crest on the river's side, and a flight of steps every so often
            const pr = [X(CREST.x0 + 0.25, z + step / 2), CREST.y, z + step / 2];
            if (part !== 'plain' && c.depth(pr) > 4 && inFrame(c, pr, 100)) {
                const s = c.scaleAt(pr), col = airy(c, mix(T.frame, T.violet, 0.3), pr);
                if (s > 3.5 && c.night) {   // (at night: the rail follows the bend, and stops short of the drinks machine under the viaduct)
                    const xr = (zz) => X(CREST.x0 + 0.25, zz), gap = side < 0 ? [144.2, 153.4] : [1e9, 1e9], spans = [[z, Math.min(z + step, gap[0])], [Math.max(z, gap[1]), z + step]].filter(([a, b]) => b > a + 0.01);
                    for (const [a, b] of spans) for (const hh of [1, 0.55]) for (let k = 0, nk = OFF(a) !== OFF(b) && side > 0 ? 4 : 1; k < nk; k++) { const z2 = lerp(a, b, k / nk), z3 = lerp(a, b, (k + 1) / nk); line(g, c, [xr(z2), CREST.y + hh, z2], [xr(z3), CREST.y + hh, z3], col, clamp(s * 0.06, 0.8, 2.4), { taper: false }); }
                    for (let zz = z; zz < z + step; zz += 2) if (zz < gap[0] - 0.01 || zz > gap[1]) line(g, c, [xr(zz), CREST.y, zz], [xr(zz), CREST.y + 1, zz], col, clamp(s * 0.07, 0.8, 2.6), { taper: false });
                    if (z < gap[0] && z + step > gap[0]) line(g, c, [xr(gap[0]), CREST.y, gap[0]], [xr(gap[0]), CREST.y + 1.05, gap[0]], col, clamp(s * 0.1, 0.9, 3.4), { taper: false });
                } else if (s > 3.5) {
                    for (const hh of [1, 0.55]) line(g, c, [pr[0], CREST.y + hh, z], [pr[0], CREST.y + hh, z + step], col, clamp(s * 0.06, 0.8, 2.4), { taper: false });
                    for (let zz = z; zz < z + step; zz += 2) line(g, c, [pr[0], CREST.y, zz], [pr[0], CREST.y + 1, zz], col, clamp(s * 0.07, 0.8, 2.6), { taper: false });
                }
                if (head && ((Math.round(zh / 12) % 5) + 5) % 5 === 2 && s > 3 && !(c.night && side < 0 && z + step / 2 < -15)) {   // steps down the revetment to the water
                    const st2 = lit(c, T.concrete, [-side * 0.78, 0.62, 0], pr);
                    const qs = (u, vv) => c.pt([X(lerp(RIVER, CREST.x0, vv), z + 3 + u * 2.4), lerp(0, CREST.y, vv), z + 3 + u * 2.4]);
                    poly(g, [qs(0, 0), qs(1, 0), qs(1, 1), qs(0, 1)], tone(st2, 0.03));
                    for (let k = 1; k < 16; k++) rule(g, qs(0, k / 16), qs(1, k / 16), tone(st2, -0.1, 0.08), clamp(s * 0.05, 0.7, 1.8), { alpha: 0.7 });
                    const rz = z + 3 + (c.eye[2] < z ? 2.4 : 0);
                    line(g, c, [X(RIVER, rz), 0.9, rz], [X(CREST.x0, rz), CREST.y + 0.9, rz], col, clamp(s * 0.06, 0.8, 2.2), { taper: false });
                    for (const vv of [0, 0.33, 0.66, 1]) line(g, c, [X(lerp(RIVER, CREST.x0, vv), rz), lerp(0, CREST.y, vv), rz], [X(lerp(RIVER, CREST.x0, vv), rz), lerp(0, CREST.y, vv) + 0.9, rz], col, clamp(s * 0.06, 0.8, 2.2), { taper: false });
                }
                if (!riverOnly && head && ((Math.round(zh / 12) % 5) + 5) % 5 === 4 && s > 3) {   // and down the grass to the road, with a handrail
                    const st2 = lit(c, T.concrete, [side * 0.72, 0.7, 0], pr), ql = (u, vv) => c.pt([X(lerp(CREST.x1, FOOT, vv), z + 5 + u * 1.8), lerp(CREST.y, GROUND, vv), z + 5 + u * 1.8]);
                    poly(g, [ql(0, 0), ql(1, 0), ql(1, 1), ql(0, 1)], st2);
                    for (let k = 1; k < 18; k++) rule(g, ql(0, k / 18), ql(1, k / 18), tone(st2, -0.1, 0.08), clamp(s * 0.05, 0.7, 1.8), { alpha: 0.7 });
                    line(g, c, [X(CREST.x1, z + 5), CREST.y + 0.9, z + 5], [X(FOOT, z + 5), GROUND + 0.9, z + 5], col, clamp(s * 0.06, 0.8, 2.2), { taper: false });
                    for (const vv of [0, 0.5, 1]) line(g, c, [X(lerp(CREST.x1, FOOT, vv), z + 5), lerp(CREST.y, GROUND, vv), z + 5], [X(lerp(CREST.x1, FOOT, vv), z + 5), lerp(CREST.y, GROUND, vv) + 0.9, z + 5], col, clamp(s * 0.06, 0.8, 2.2), { taper: false });
                }
            }
        }
    }

    // ------------------------------------------------------------------ the railway
    const steel = (c, p, k = 1) => airy(c, mix(T.steelDark, T.steel, k), p);
    // one side of the truss (zp: its plane): chords, posts, diagonals, gussets
    function truss(g, c, zp, k) {
        const R = RAIL, s = c.depth([0, R.y, zp]) > 1 ? c.scaleAt([0, R.y, zp]) : 1, w = (m) => Math.max(1.1, s * m), n = Math.round((2 * R.end) / R.panel), col = steel(c, [0, R.y, zp], k), lt = c.night ? tone(col, 0.07, -0.04) : mix(col, T.warm, 0.35);
        for (let i = 0; i <= n; i++) {
            const x = -R.end + i * R.panel, pier = i === 0 || i === n || i === n / 2;
            line(g, c, [x, R.y - 0.6, zp], [x, R.top, zp], col, w(pier ? 0.46 : 0.3), { taper: false });
            if (i < n) { const up = (i + (i >= n / 2 ? 1 : 0)) % 2 === 0; line(g, c, [x, up ? R.y - 0.6 : R.top, zp], [x + R.panel, up ? R.top : R.y - 0.6, zp], col, w(0.26), { taper: false }); }
            if (s > 7 && (k < 1 || s < 8.5)) for (const y of [R.y - 0.6, R.top]) { const q = c.pt([x, y, zp]); P.dab(g, q[0], q[1], w(1.1), w(0.9), 0, col); }
            else if (s > 7) for (const [y, d] of [[R.y - 0.6, 1], [R.top, -1]]) {   // the gusset where the members meet, and its rivets
                const pl = [[-1.05, -0.3], [1.05, -0.3], [1.05, 0.4], [0.5, 1.1], [-0.5, 1.1], [-1.05, 0.4]].map(([dx, dy]) => c.pt([x + dx, y + dy * d, zp]));
                poly(g, pl, c.night ? tone(col, 0.03) : mix(col, T.warm, 0.14));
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
        // (s: the bridge's scale; a view that has the bridge behind it gets none of its fine
        // work, and no stroke as wide as a scale taken behind the camera)
        const R = RAIL, far = R.z + R.half, near = R.z - R.half, s = c.depth([0, R.y, R.z]) > 1 ? c.scaleAt([0, R.y, R.z]) : 1;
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
            for (const [px, wd] of c.night ? [[0, 2.4], [(TP.x0 + TP.x1) / 2, TP.x1 - TP.x0], [R.end + 1.2, 3.4]] : [[0, 2.4], [-R.end - 1.2, 3.4], [R.end + 1.2, 3.4]]) {   // (at night the left bank's is the slim pier the 'under' views stand by)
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
                if (side < 0) { P.dab(g, q[0], q[1] + ss * 0.35, ss * 0.3, ss * 0.3, 0, T.red); P.dab(g, q[0], q[1] - ss * 0.3, ss * 0.28, ss * 0.28, 0, nn(c, mix(ink, T.frame, 0.25), sp)); if (c.night && LIGHTS) P.glow(g, q[0], q[1] + ss * 0.35, ss * 1.6, ss * 1.6, T.red, 0.5, 'screen'); }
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
            P.dab(g, q[0] - rr * 0.25, q[1] - rr * 0.55, rr * 0.7, rr * 0.45, -0.5, c.night ? tone(col, 0.08) : mix(col, T.glint, 0.6), { seed: k + 20 });
        }
        if (a[1] > H || c.depth([0, 0, R.z]) < 1) return;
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
            P.dab(g, a[0], a[1] - h, Math.max(1.6, s * 0.3), Math.max(1.2, s * 0.16), 0, c.night ? tone(col, 0.08) : mix(col, T.warm, 0.5));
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

    // ------------------------------------------------------------------ the night's pieces
    const winOf = (n) => (h01(n >>> 0) < 0.32 ? WINC : WINW);
    let HILLN = tgt('#1d2142'), WATERN = tgt('#141731');
    // light laid on the ground as a shape of its own: a few soft rings one inside the other,
    // brightest under the light (only in the painting made with its lights)
    function pool(g, c, p, R, col, a, sz = 1) {
        if (!LIGHTS) return;
        const m = c.P({ x: p[0], y: p[1], z: p[2] });
        if (m.depth < 0.3) return;
        for (const [k, al] of [[1, 0.3], [0.74, 0.42], [0.5, 0.55], [0.28, 0.7]]) {
            const q = boxed(c.poly(Array.from({ length: 40 }, (_, i) => [p[0] + Math.cos((i / 40) * 6.283) * R * k, p[1] + 0.03, p[2] + Math.sin((i / 40) * 6.283) * R * k * sz])));
            if (q.length < 3) continue;
            P.soft(g, clamp(R * k * m.s * 0.1, 1.5, 60), (gg) => { P.path(gg, q); gg.fillStyle = css(col, a * al); gg.fill(); }, { op: 'screen' });
        }
    }
    // light on a wall (a quad in the world), soft, as a shape of its own
    function wash(g, c, pts3, col, a, blur) {
        if (!LIGHTS) return;
        const q = boxed(c.poly(pts3));
        if (q.length < 3) return;
        P.soft(g, blur, (gg) => { P.path(gg, q); gg.fillStyle = css(col, a); gg.fill(); }, { op: 'screen' });
    }
    // a street lamp's head at night: its cover, the green-white tube under it, its halo and its
    // pool on the ground (y0) under it
    function lampHead(g, c, h, dir, y0 = GROUND) {
        const s = c.scaleAt(h), q = c.pt(h);
        P.dab(g, q[0], q[1] - s * 0.05, s * 0.64, s * 0.2, 0, airy(c, mix(T.pole, T.frame, 0.2), h), { seed: 7 });
        P.dab(g, q[0], q[1] + s * 0.06, s * 0.5, Math.max(1.2, s * 0.1), 0, TUBE, { seed: 8 });
        if (!LIGHTS) return;
        P.glow(g, q[0], q[1] + s * 0.12, s * 2.6, s * 2, LAMPC, 0.4, 'screen');
        P.glow(g, q[0], q[1] + s * 0.08, s * 0.9, s * 0.5, TUBE, 0.5, 'screen');
        pool(g, c, [h[0] + dir * 0.3, y0, h[2]], 4.6, POOLC, 0.55);
        pool(g, c, [h[0] + dir * 0.15, y0, h[2]], 1.9, POOLW, 0.4);
    }
    // a lamp on the crest: a steel post at its landward edge, an arm over the path
    function crestLamp(g, c, l) {
        const d = l.dir, p = [l.x, CREST.y, l.z], top = [l.x, CREST.y + 5.6, l.z], h = [l.x + 1.1 * d, CREST.y + 5.35, l.z];
        if (!inFrame(c, top, 200) || c.depth(p) < 0.6) return;
        const s = c.scaleAt(p), col = airy(c, mix(T.pole, T.frame, 0.15), top), w = clamp(s * 0.12, 1, 24);
        line(g, c, p, top, col, w, { taper: false, wob: 0.1 });
        if (s > 8) line(g, c, [l.x + 0.04 * d, CREST.y, l.z], [l.x + 0.04 * d, CREST.y + 5.6, l.z], tone(col, 0.07), w * 0.3, { taper: false });
        line(g, c, [l.x, CREST.y + 5.5, l.z], h, col, w * 0.6, { taper: false });
        line(g, c, [l.x, CREST.y + 4.9, l.z], [l.x + 0.55 * d, CREST.y + 5.45, l.z], col, w * 0.4, { taper: false });
        if (s > 10) { const b = c.pt([l.x, CREST.y + 0.35, l.z]); P.dab(g, b[0], b[1], w * 1.8, w * 0.6, 0, tone(col, -0.05)); }   // its base plate
        if (s > 14) { const m = map(c, [l.x - 0.09, CREST.y + 1.6, l.z - 0.12], [0, 0, 0.24], [0, 0.34, 0]); poly(g, rect(m, 0, 1, 0, 1), airy(c, T.frame, p)); rule(g, m(0.15, 0.7), m(0.85, 0.7), airy(c, T.ink, p), 1, { alpha: 0.6 }); }   // the number plate
        lampHead(g, c, h, d, CREST.y);
        const q = c.pt(h);
        if (c.depth(h) > 1) c.lamps.push({ x: q[0], y: q[1] + s * 0.08, s: c.scaleAt(h), i: l.z });
    }
    // is p, on the low ground upstream, hidden from the eye by the left bank's crest and slope?
    const underCrest = (c, p) => {
        const E = c.eye, yL = (x) => (x < -CREST.x1 || x > -21.5 ? -1e9 : x < -CREST.x0 ? CREST.y : PLAIN + ((CREST.y - PLAIN) * (-21.5 - x)) / (CREST.x0 - 21.5));
        for (let i = 1; i < 40; i++) { const t = i / 40, x = E[0] + (p[0] - E[0]) * t, y = E[1] + (p[1] - E[1]) * t; if (y < yL(x) - 0.03) return true; }
        return false;
    };
    // the steps down the levee's river slope to the low ground, and the lamp at their foot
    function stair(g, c) {
        const z = STAIR.z, w = STAIR.w, top = [-CREST.x0, CREST.y, z], foot = [-21.5, PLAIN, z], ctr = [-23.8, 4.7, z];
        if (!inFrame(c, ctr, 300) || c.depth(ctr) < 1) return;
        const s = c.scaleAt(ctr), col = lit(c, T.concrete, [0.78, 0.62, 0], ctr), dk = tone(col, -0.1, 0.08), n = 14;
        const q = (u, v) => c.pt([lerp(top[0], foot[0], v), lerp(top[1], foot[1], v), z + u * w]);
        poly(g, [q(-0.08, 0), q(1.08, 0), q(1.08, 1), q(-0.08, 1)], tone(col, -0.05));
        for (let k = 0; k < n; k++) { const v0 = k / n, v1 = (k + 0.55) / n; poly(g, [q(0, v0), q(1, v0), q(1, v1), q(0, v1)], tone(col, 0.05)); rule(g, q(0, v0), q(1, v0), dk, clamp(s * 0.05, 0.8, 2), { alpha: 0.8 }); }
        const rc = airy(c, mix(T.frame, T.violet, 0.3), ctr);
        for (const u of [-0.05, 1.05]) { line(g, c, [top[0], top[1] + 0.85, z + u * w], [foot[0], foot[1] + 0.85, z + u * w], rc, clamp(s * 0.06, 0.8, 2.4), { taper: false }); for (const v of [0, 0.5, 1]) line(g, c, [lerp(top[0], foot[0], v), lerp(top[1], foot[1], v), z + u * w], [lerp(top[0], foot[0], v), lerp(top[1], foot[1], v) + 0.85, z + u * w], rc, clamp(s * 0.06, 0.8, 2.4), { taper: false }); }
        plainLamp(g, c, STAIR.lamp, 999);   // the lamp at their foot
    }
    // a lamp on the low ground: a post, an arm towards the river, its head and its pool
    function plainLamp(g, c, L, i) {
        const ph = [L[0], L[1] + 4.4, L[2]], hh = [L[0] + 0.95, L[1] + 4.2, L[2]];
        if (c.depth(L) < 1 || !inFrame(c, ph, 200)) return;
        const pc2 = airy(c, mix(T.pole, T.frame, 0.15), ph), ls = c.scaleAt(L);
        line(g, c, L, ph, pc2, clamp(ls * 0.12, 1, 20), { taper: false });
        line(g, c, [L[0], L[1] + 4.35, L[2]], hh, pc2, clamp(ls * 0.07, 1, 12), { taper: false });
        lampHead(g, c, hh, 1, PLAIN);
        if (c.depth(hh) > 1 && !underCrest(c, hh)) { const qq = c.pt(hh); c.lamps.push({ x: qq[0], y: qq[1] + ls * 0.08, s: c.scaleAt(hh), i }); }
    }

    // ------------------------------------------------------------------ the baseball ground
    // On the low ground under the left bank, upstream: the town's riverside ground, a diamond of
    // worn earth with its white lines faded and its bases, a chain-link backstop behind home, a
    // bench along each line, a scoreboard of painted boards on the third base side, the outfield
    // grass on to the water. Home is near the levee, the field opens towards the river.
    const HOME = [-12, -205.5], DIA = 72, BASE = 27.4;
    const dirOf = (a) => [Math.sin(a * DEG), Math.cos(a * DEG)];
    const fld = (d, a) => { const v = dirOf(a); return [HOME[0] + v[0] * d, HOME[1] + v[1] * d]; };
    const BASES = { home: HOME, first: fld(BASE, DIA + 45), second: fld(BASE * Math.SQRT2, DIA), third: fld(BASE, DIA - 45), mound: fld(18.44, DIA) };
    const FY = PLAIN + 0.02;
    // The rest of the low ground, upstream and down of the ball ground: a footpath along the
    // levee's foot, reeds in clumps along the water's edge, a few trees, and a football pitch
    // further up with its two goals and its worn lines. (Things standing up, the farthest first.)
    const PTREES = [[-15, -118, 6.5], [-17.5, -82, 5.5], [-14, -286, 7], [-16.5, -332, 6], [-9, -418, 7.5], [-17, -505, 6.5], [-12.5, -566, 7]];
    const PITCH = { x: 8, z0: -392, z1: -302, w: 46 };
    function plainN(g, c) {
        const up = [0, 1, 0], r = P.rng('plainN'), y = PLAIN + 0.02, items = [];
        const edge = (z) => OFF(z) - 21.6;   // where the grass meets the low revetment's top
        // the grass mown in long bands along the levee, every other band a shade lighter, and
        // rougher, darker grass left along the water (each a shade apart: the grade triples it)
        for (let z = -600; z < -30; z += 30) {
            const zb = Math.min(z + 30.5, -30), ctr = [0, y, (z + zb) / 2];
            if (c.depth([-20, y, zb]) < 3 && c.depth([edge(z), y, z]) < 3) continue;
            const gr = lit(c, T.grass, up, [(-21 + edge(z)) / 2, y, (z + zb) / 2]);
            for (let x0 = -21.2, b = 0; x0 < Math.max(edge(z), edge(zb)) - 9; x0 += 6.5, b++) {
                if (b % 2) continue;
                const xa = Math.min(x0 + 6.5, edge(z) - 9), xb = Math.min(x0 + 6.5, edge(zb) - 9);
                if (xa <= x0 + 0.5 && xb <= x0 + 0.5) continue;
                const q = [[x0, y, z], [x0, y, zb], [Math.max(x0, xb), y, zb], [Math.max(x0, xa), y, z]];
                if (!inFrame(c, [x0 + 3, y, (z + zb) / 2], 900)) continue;
                area(g, c.poly(q), tone(gr, 0.016, -0.01), { seed: 'mow' + z + '/' + b, wob: 0.3, flat: true, alpha: 0.7 });
            }
            const rq = [[edge(z) - 9, y, z], [edge(zb) - 9, y, zb], [edge(zb) - 1, y, zb], [edge(z) - 1, y, z]];
            if (inFrame(c, [edge(z) - 5, y, (z + zb) / 2], 900)) area(g, c.poly(rq), tone(gr, -0.018, 0.01), { seed: 'rough' + z, wob: 0.9, flat: true, alpha: 0.75 });
        }
        if (c.dawn) mist(g, c, 'plain');
        // the footpath: a pale band of trodden earth, its edges broken by the grass
        for (let z = -600; z < -24; z += 10) {
            const zb = Math.min(z + 10.2, -24), ctr = [-20.4, y, (z + zb) / 2];
            if (c.depth(ctr) < 3 || !inFrame(c, ctr, 300)) continue;
            const s = c.scaleAt(ctr), col0 = lit(c, mix(T.earth, T.grass, 0.25), up, ctr), col = s < 10 ? mix(col0, tone(col0, 0.05, -0.02), smooth(10, 5, s)) : col0;
            area(g, c.poly([[-21.15, y, z], [-21.15, y, zb], [-19.65, y, zb], [-19.65, y, z]]), col, { seed: 'fp' + z, wob: s > 8 ? 0.6 : 0.2, flat: s < 4 });
            if (s > 7) for (let k = 0; k < 10; k++) { const e = c.pt([r() < 0.5 ? -21.15 : -19.65, y, lerp(z, zb, r())]); P.dab(g, e[0], e[1], s * (0.2 + r() * 0.4), s * 0.06, 0, lit(c, T.grass, up, ctr), { alpha: 0.7, seed: k + z }); }
        }
        // the football pitch: its lines worn to a ghost, the goalmouths worn to the earth
        { const P2 = PITCH, ctr = [P2.x, y, (P2.z0 + P2.z1) / 2];
            if (c.depth(ctr) > 3 && inFrame(c, ctr, 800)) {
                const s = c.scaleAt(ctr), chalk = mix(lit(c, pc('#f4f0ea'), up, ctr), lit(c, T.grass, up, ctr), 0.45), w = clamp(s * 0.1, 1.1, 3);
                for (const zz of [P2.z0, P2.z1]) area(g, c.poly([[P2.x - 5, y, zz], [P2.x + 5, y, zz], [P2.x + 4, y, zz + (zz < -350 ? 7 : -7)], [P2.x - 4, y, zz + (zz < -350 ? 7 : -7)]]), lit(c, mix(T.earth, T.grass, 0.4), up, ctr), { seed: 'gm' + zz, wob: 0.6 });
                const X0 = P2.x - P2.w / 2, X1 = P2.x + P2.w / 2, zm = (P2.z0 + P2.z1) / 2;
                for (const [a, b] of [[[X0, P2.z0], [X1, P2.z0]], [[X1, P2.z0], [X1, P2.z1]], [[X1, P2.z1], [X0, P2.z1]], [[X0, P2.z1], [X0, P2.z0]], [[X0, zm], [X1, zm]]]) line(g, c, [a[0], y, a[1]], [b[0], y, b[1]], chalk, w, { taper: false, alpha: 0.55, dry: 0.6 });
                const ring = Array.from({ length: 24 }, (_, i) => [P2.x + Math.cos((i / 24) * 6.283) * 9, y, zm + Math.sin((i / 24) * 6.283) * 9]);
                for (let i = 0; i < 24; i++) line(g, c, ring[i], ring[(i + 1) % 24], chalk, w, { taper: false, alpha: 0.5, dry: 0.6 });
                for (const zz of [P2.z0, P2.z1]) items.push({ p: [P2.x, y, zz], draw: () => goal(g, c, P2.x, zz, zz < zm ? 1 : -1) });
            }
        }
        // reeds along the water, in clumps; none along the ball ground's outfield
        for (let z = -598; z < -30; z += 7) {
            const sd = Math.round(z * 7), k = h01(sd + 5);
            if (k < 0.3 || (z > -262 && z < -140)) continue;
            const x1 = edge(z), x0 = x1 - (1.5 + 3 * h01(sd + 6)), zl = 4 + 3 * h01(sd + 7);
            items.push({ p: [(x0 + x1) / 2, y, z + zl / 2], draw: () => reeds(g, c, x0, x1, z, z + zl, sd) });
        }
        for (const [x, z, h] of PTREES) items.push({ p: [x, y, z], draw: () => tree(g, c, { x, z, h, y0: PLAIN, seed: 7000 + Math.round(-z) }) });
        PLAMPS.forEach((L, i) => items.push({ p: L, draw: () => plainLamp(g, c, L, 900 + i) }));
        items.sort((a, b) => c.dist(b.p) - c.dist(a.p));
        for (const it of items) if (c.depth(it.p) > 1.5 && inFrame(c, it.p, 200)) it.draw();
    }
    // a clump of reeds on the low ground: its dark mass, and the stems and plumes along its top
    function reeds(g, c, x0, x1, z0, z1, sd) {
        const ctr = [(x0 + x1) / 2, PLAIN, (z0 + z1) / 2], s = c.scaleAt(ctr), hgt = 1.6 + 0.8 * h01(sd + 8), r = P.rng('reeds' + sd);
        const dk = lit(c, mix(T.grassDark, T.leafDark, 0.5), [0, 0.6, 0.4], ctr), md = lit(c, mix(T.grass, T.wood[0], 0.35), [0, 0.8, 0.2], ctr), lt = lit(c, mix(T.grassLit, T.wood[0], 0.4), [0, 1, 0], ctr);
        const n = 14, base = [], top = [];
        for (let i = 0; i <= n; i++) { const u = i / n, z = lerp(z0, z1, u), xm = lerp(x0, x1, 0.5), e = Math.sin(u * 3.1416) ** 0.6; base.push(c.pt([xm, PLAIN, z])); top.push(c.pt([xm + (h01(sd + 40 + i) - 0.5) * (x1 - x0) * 0.6, PLAIN + hgt * e * (i % 2 ? 0.55 + 0.3 * h01(sd + 20 + i) : 0.85 + 0.25 * h01(sd + 20 + i)), z])); }
        const mass = [...top, ...base.slice().reverse()];
        if (P.bbox(mass).w < 1) return;
        area(g, mass, mix(dk, md, 0.3), { seed: 'rd' + sd, wob: s > 6 ? 0.9 : 0.4 });
        const ns = Math.round(clamp(s * 1.2, 4, 46));
        for (let k = 0; k < ns; k++) {
            const u = r(), i = Math.min(n - 1, Math.floor(u * n)), f = u * n - i, b = mid(base[i], base[i + 1], f), t2 = mid(top[i], top[i + 1], f), h = (b[1] - t2[1]) * (0.8 + 0.45 * r()), ln = (r() - 0.5) * h * 0.35;
            P.stroke(g, [[b[0], b[1]], [b[0] + ln * 0.4, b[1] - h * 0.6], [b[0] + ln, b[1] - h]], clamp(s * 0.03, 0.6, 2), r() < 0.5 ? md : dk, { t0: 1, t1: 0.15, alpha: 0.85, seed: k });
            if (r() < 0.35) P.dab(g, b[0] + ln, b[1] - h, Math.max(1, s * 0.05), Math.max(1.6, s * 0.16), ln / Math.max(1, h), lt, { alpha: 0.8, seed: k + 100 });   // a plume
        }
    }
    // a football goal: posts and bar in white pipe, the net's frame running back to the ground
    function goal(g, c, x, z, dir) {
        const ctr = [x, PLAIN + 1.2, z], s = c.scaleAt(ctr), col = lit(c, pc('#eae6e2'), [0, 0.3, -dir], ctr), sh = tone(col, -0.12, 0.08), w = clamp(s * 0.12, 0.8, 4), hw = 3.66, y0 = PLAIN, y1 = PLAIN + 2.44, b = z - dir * 1.8;
        for (const xx of [x - hw, x + hw]) { line(g, c, [xx, y1, z], [xx, y1 - 0.4, b], sh, w * 0.6, { taper: false }); line(g, c, [xx, y1 - 0.4, b], [xx, y0, b], sh, w * 0.6, { taper: false }); }
        line(g, c, [x - hw, y1 - 0.4, b], [x + hw, y1 - 0.4, b], sh, w * 0.6, { taper: false });
        for (let k = 1; k < 8; k++) line(g, c, [x - hw + (2 * hw * k) / 8, y1, z], [x - hw + (2 * hw * k) / 8, y1 - 0.4, b], sh, w * 0.25, { taper: false, alpha: 0.5 });
        for (const xx of [x - hw, x + hw]) line(g, c, [xx, y0, z], [xx, y1, z], col, w, { taper: false });
        line(g, c, [x - hw - 0.06, y1, z], [x + hw + 0.06, y1, z], col, w, { taper: false });
    }
    // A high-tension line crossing the valley upstream (night only): lattice towers on either
    // bank and out over the land, their cables sagging across the river, a red light on each top.
    // And beyond it a road bridge over the river, its lamps in a row and in the water.
    const PYLONS_N = [[-266, 0], [-56, -160], [154, -320], [364, -480]];
    // (at first light the line stands 60 m further upstream: the cameras round the mound look up,
    // and the line would cross the sky right over the cloud; nothing sees both hours together)
    const PYLONS_D = PYLONS_N.map(([x, z]) => [x, z - 60]);
    let PYLONS = PYLONS_N;
    // (a silhouette against the night sky: darker than the sky behind it, a little of the haze far off)
    let SILC = tgt('#26263f');
    const silN = (c, p) => mix(SILC, NIGHT_HAZE, 0.4 * (1 - Math.exp(-c.dist(p) / 700)));
    const PYH = 58, PYARMS = [[0.66, 0.3], [0.78, 0.34], [0.9, 0.26]];   // (arms: height and half-span, of the tower's height)
    const pyAt = (i, side, a) => { const [x, z] = PYLONS[i], ang = Math.atan2(PYLONS[Math.min(3, i + 1)][1] - PYLONS[Math.max(0, i - 1)][1], PYLONS[Math.min(3, i + 1)][0] - PYLONS[Math.max(0, i - 1)][0]), nx = -Math.sin(ang), nz = Math.cos(ang); return [x + nx * side * a[1] * PYH, GROUND + a[0] * PYH, z + nz * side * a[1] * PYH]; };
    function pylon(g, c, i) {
        const [x, z] = PYLONS[i], foot = [x, GROUND, z], top = [x, GROUND + PYH, z];
        if (c.depth(foot) < 20 || !inFrame(c, top, 300)) return;
        const s = c.scaleAt(foot), col = silN(c, top), w = clamp(s * 0.25, 0.7, 3);
        const leg = (k, h) => { const b = 0.11 * PYH * (1 - h) ** 1.6 + 0.9; return [x + (k & 1 ? b : -b), GROUND + h * PYH, z + (k & 2 ? b : -b)]; };
        for (let k = 0; k < 4; k++) line(g, c, leg(k, 0), leg(k, 0.97), col, w, { taper: false });
        for (let j = 0; j < 9; j++) {   // the lattice: a cross on each face between two girths
            const h0 = j / 9 * 0.97, h1 = (j + 1) / 9 * 0.97;
            for (const [a, b] of [[0, 1], [1, 3], [3, 2], [2, 0]]) { line(g, c, leg(a, h0), leg(b, h1), col, w * 0.5, { taper: false }); line(g, c, leg(b, h0), leg(a, h1), col, w * 0.5, { taper: false }); line(g, c, leg(a, h1), leg(b, h1), col, w * 0.6, { taper: false }); }
        }
        for (const a of PYARMS) for (const sd of [-1, 1]) {   // the arms, with their strings of insulators
            const e = pyAt(i, sd, a), r0 = [x, e[1], z];
            line(g, c, r0, e, col, w * 0.9, { taper: false });
            line(g, c, [x, e[1] + PYH * 0.05, z], e, col, w * 0.5, { taper: false });
            line(g, c, e, [e[0], e[1] - 2.2, e[2]], col, w * 0.7, { taper: false });
        }
        line(g, c, [x, GROUND + PYH * 0.97, z], top, col, w * 0.8, { taper: false });
        const q = c.pt(top);
        P.dab(g, q[0], q[1], Math.max(1.6, s * 0.5), Math.max(1.6, s * 0.5), 0, T.red);
        if (LIGHTS) P.glow(g, q[0], q[1], Math.max(8, s * 4), Math.max(8, s * 4), T.red, 0.45, 'screen');
    }
    function cables(g, c, i) {
        const col = silN(c, [(PYLONS[i][0] + PYLONS[i + 1][0]) / 2, PYH, (PYLONS[i][1] + PYLONS[i + 1][1]) / 2]);
        g.save();
        g.strokeStyle = css(col, 0.9);
        g.lineCap = 'round';
        for (const a of PYARMS) for (const sd of [-1, 1]) {
            const A = pyAt(i, sd, a), B = pyAt(i + 1, sd, a);
            A[1] -= 2.2; B[1] -= 2.2;
            const pts = [];
            for (let k = 0; k <= 24; k++) { const u = k / 24, p = [lerp(A[0], B[0], u), lerp(A[1], B[1], u) - 4 * 11 * u * (1 - u), lerp(A[2], B[2], u)]; if (c.depth(p) > 2) pts.push(c.pt(p)); }
            if (pts.length < 2) continue;
            g.lineWidth = clamp(c.scaleAt([(A[0] + B[0]) / 2, A[1], (A[2] + B[2]) / 2]) * 0.05, 0.8, 1.8);
            g.beginPath();
            pts.forEach((q, k) => (k ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])));
            g.stroke();
        }
        g.restore();
    }
    const RBR = { z: -712, x0: -40, x1: 160, y: 10.5 };
    function roadBridge(g, c) {
        const { z, x0, x1, y } = RBR, m = [(x0 + x1) / 2, y, z];
        if (c.depth(m) < 30 || !inFrame(c, m, 900)) return;
        const s = c.scaleAt(m), deck = lit(c, T.concrete, [0, 0, 1], m), dk = tone(deck, -0.1, 0.08);
        const yf = (x) => y - 8 * (smooth(x0 + 40, x0, x) + smooth(x1 - 40, x1, x));   // (its ramps down to the roads)
        for (const xp of [24, 64, 104]) { const q = map(c, [OFF(z) + xp - 44 - 1.2, 0, z - 0.6], [2.4, 0, 0], [0, y - 1.2, 0]); poly(g, rect(q, 0, 1, 0, 1), dk); }   // piers (in the river and on the low ground)
        const pts = [], pb = [];
        for (let k = 0; k <= 40; k++) { const x = lerp(x0, x1, k / 40); pts.push(c.pt([x, yf(x) + 1.1, z])); pb.push(c.pt([x, yf(x) - 0.6, z])); }
        poly(g, pts.concat(pb.reverse()), deck);
        for (let k = 0; k <= 40; k++) { const x = lerp(x0, x1, k / 40); line(g, c, [x, yf(x) + 1.1, z], [x + (x1 - x0) / 40, yf(x + (x1 - x0) / 40) + 1.1, z], tone(deck, 0.06), Math.max(0.7, s * 0.12), { taper: false }); }
        for (let x = x0 + 10; x < x1 - 5; x += 22) {   // its lamps
            const h = [x, yf(x) + 6, z], q = c.pt(h);
            line(g, c, [x, yf(x) + 1.1, z], h, dk, Math.max(0.6, s * 0.1), { taper: false });
            P.dab(g, q[0], q[1], Math.max(1.3, s * 0.4), Math.max(1.1, s * 0.25), 0, TUBE);
            if (LIGHTS) P.glow(g, q[0], q[1] + 1, Math.max(6, s * 3), Math.max(5, s * 2.4), LAMPC, 0.35, 'screen');
        }
    }
    // The ground underfoot when we stand on the ball ground (ground2): the island's grass in
    // blades, the bare earth's grit and stones, footprints; each at its own size where it lies.
    const islandR = (x, z) => { const m = fld(15.5, DIA), a = Math.atan2(z - m[1], x - m[0]), u = (((a / 6.283) % 1) + 1) % 1 * 22, i = Math.floor(u), f = u - i, R = (k) => 8.2 + 1.2 * P.n1(3, (k % 22) * 0.7); return Math.hypot(x - m[0], z - m[1]) / lerp(R(i), R(i + 1), f); };
    // the ball ground's worn earth; at first light lighter than the grass it lies in (without the
    // night's grade the two would land at one value, and the print's soft colour blurs a line
    // between two paints of one value away)
    const earthOf = (c) => (c.dawn ? mix(mix(T.earth, pc('#c9a48c'), 0.5), pc('#efd9bd'), 0.45) : mix(T.earth, pc('#c9a48c'), 0.5));
    function plainNear(g, c) {
        const r = P.rng('plainnear/' + c.view.name), up = [0, 1, 0], y = PLAIN + 0.02, E = c.eye, F = c.fwd;
        const earth = lit(c, earthOf(c), up, [E[0], y, E[2]]), gr = mix(lit(c, T.grass, up, [E[0], y, E[2]]), earth, c.dawn ? 0.12 : 0.35);
        const kc = c.dawn ? 2.6 : 1;   // (at first light no grade triples the marks' difference)
        for (let k = 0; k < 5200; k++) {
            const d = 1.5 + r() ** 1.6 * 34, side = (r() - 0.5) * d * 1.6, x = E[0] + F[0] * d + F[2] * side, z = E[2] + F[2] * d - F[0] * side, p3 = [x, y, z];
            if (c.depth(p3) < 1) continue;
            const q = c.pt(p3);
            if (q[0] < -30 || q[0] > W + 30 || q[1] > H + 30 || q[1] < c.view.cy) continue;
            const sc = c.scaleAt(p3), dh = Math.hypot(x - HOME[0], z - HOME[1]), ang = Math.atan2(x - HOME[0], z - HOME[1]) / DEG, inFan = dh < 36 && Math.abs(ang - DIA) < 48, onIsle = islandR(x, z) < 0.97, onMound = Math.hypot(x - BASES.mound[0], z - BASES.mound[1]) < 2.8, kk = r();
            if (onMound) continue;
            if (!inFan || (onIsle && kk < 0.75)) {   // grass: a few blades together
                const h = sc * (0.03 + r() * 0.07), col = r() < 0.5 ? tone(gr, -0.025 * kc, 0.02 * kc) : tone(gr, 0.03 * kc);
                for (let j = 0; j < 3; j++) { const bx = q[0] + (r() - 0.5) * sc * 0.05, ln = (r() - 0.5) * h * 0.8; P.stroke(g, [[bx, q[1]], [bx + ln * 0.4, q[1] - h * 0.6], [bx + ln, q[1] - h]], clamp(sc * 0.006, 0.7, 2.4), col, { t0: 1, t1: 0.1, alpha: 0.75, seed: k * 3 + j }); }
            } else if (kk < 0.9) P.dab(g, q[0], q[1], sc * (0.006 + r() * 0.014), sc * (0.004 + r() * 0.008), r() * 3, r() < 0.5 ? tone(earth, -0.04 * kc, 0.03 * kc) : tone(earth, 0.04 * kc), { alpha: 0.7, seed: k });   // grit
            else { P.dab(g, q[0], q[1], sc * 0.022, sc * 0.013, r() * 3, tone(earth, 0.06 * kc), { seed: k }); P.dab(g, q[0] + sc * 0.004, q[1] + sc * 0.005, sc * 0.018, sc * 0.008, 0, tone(earth, -0.05 * kc, 0.03 * kc), { alpha: 0.6, seed: k + 1 }); }   // a stone and its shadow
        }
    }
    // The morning's mist (first light): soft veils standing on the river, across it every 16 m,
    // thick at the water and thinning upwards, more of it far off; and over the low ground
    // upstream, lower and thinner (the paint's own mist, litD, veils what stands low and far).
    function mist(g, c, where = 'river') {
        const r = P.rng('mist/' + where + '/' + c.view.name), riv = where === 'river';
        for (let z = -640; z < (riv ? 140 : -40); z += 16) {
            const zz = z + r() * 8, xa = riv ? xL(zz) - 0.5 : -21.2, xb = riv ? xR(zz) + 0.5 : OFF(zz) - 22, y0 = riv ? 0 : PLAIN, hgt = (riv ? 1.6 : 0.9) * (0.7 + 0.6 * r());
            if (xb - xa < 3) continue;
            const ctr = [(xa + xb) / 2, y0 + hgt / 2, zz], d = c.depth(ctr);
            if (d < 6 || !inFrame(c, ctr, 900)) continue;
            const a = (riv ? 0.5 : 0.32) * (0.25 + 0.75 * (1 - Math.exp(-d / 240))), s = c.scaleAt(ctr);
            const q = boxed(c.poly([[xa, y0, zz], [xb, y0, zz], [xb, y0 + hgt, zz], [xa, y0 + hgt, zz]]));
            if (q.length < 3) continue;
            const lo = c.pt([ctr[0], y0, zz]), hi = c.pt([ctr[0], y0 + hgt, zz]), col = mix(MISTC, Sky.dawnAt(azOf(c, ctr), 2), 0.3);
            P.soft(g, clamp(s * 0.5, 1.5, 30), (gg) => {
                const grd = gg.createLinearGradient(lo[0], lo[1], hi[0], hi[1]);
                grd.addColorStop(0, css(col, a));
                grd.addColorStop(0.45, css(col, a * 0.55));
                grd.addColorStop(1, css(col, 0));
                P.path(gg, q);
                gg.fillStyle = grd;
                gg.fill();
            }, { op: 'source-over' });
        }
    }
    // the pitcher's mound at first light, as it is: a low dome of earth (MOUNDH over the ground at
    // its top), its slab of white rubber on the top, the hole the pitchers have dug in front of it
    const MOUNDH = AKANE[2] - (PLAIN + 0.02), moundY = (x, z) => PLAIN + 0.02 + MOUNDH * smooth(2.7, 1.4, Math.hypot(x - BASES.mound[0], z - BASES.mound[1]));
    function moundD(g, c, earth) {
        const M = BASES.mound, segs = [], n = 40, up = [0, 1, 0], ctr = [M[0], AKANE[2], M[1]];
        for (let i = 0; i < n; i++) {
            const a0 = (i / n) * 6.283, a1 = ((i + 1) / n) * 6.283, am = (a0 + a1) / 2;
            const P4 = [[2.75, a0], [2.75, a1], [1.4, a1], [1.4, a0]].map(([R, a]) => [M[0] + Math.cos(a) * R, moundY(M[0] + Math.cos(a) * R, M[1] + Math.sin(a) * R), M[1] + Math.sin(a) * R]);
            const nrm = [Math.cos(am) * 0.12, 1, Math.sin(am) * 0.12], mid3 = [M[0] + Math.cos(am) * 2.1, PLAIN + 0.08, M[1] + Math.sin(am) * 2.1];
            segs.push({ d: c.dist(mid3), pts: P4, col: lit(c, earth, nrm, mid3) });
        }
        segs.sort((a, b) => b.d - a.d);
        for (const sg of segs) poly(g, c.poly(sg.pts), sg.col);
        const top = Array.from({ length: 32 }, (_, i) => [M[0] + Math.cos((i / 32) * 6.283) * 1.42, AKANE[2], M[1] + Math.sin((i / 32) * 6.283) * 1.42]);
        area(g, c.poly(top), lit(c, tone(earth, 0.025), up, ctr), { seed: 'moundtop', wob: 0.3, drift: 0.02 });
        // the hole in front of the rubber (towards home), dug by the pitchers' landing foot, and its rim of loose earth
        const u = [-Math.sin(DIA * DEG), -Math.cos(DIA * DEG)], v = [u[1], -u[0]], o = (a, b, y = AKANE[2] + 0.004) => [M[0] + u[0] * a + v[0] * b, y, M[1] + u[1] * a + v[1] * b];
        const hole = Array.from({ length: 18 }, (_, i) => { const t = (i / 18) * 6.283; return o(1.05 + Math.cos(t) * 0.38, Math.sin(t) * 0.26); });
        area(g, c.poly(hole), lit(c, tone(earth, -0.05, 0.03), [0.2, 0.9, 0], ctr), { seed: 'moundhole', wob: 0.6, flat: true });
        const hole2 = Array.from({ length: 14 }, (_, i) => { const t = (i / 14) * 6.283; return o(0.95 + Math.cos(t) * 0.22, Math.sin(t) * 0.15); });
        area(g, c.poly(hole2), lit(c, tone(earth, -0.09, 0.05), [0.3, 0.8, 0], ctr), { seed: 'moundhole2', wob: 0.6, flat: true });
        // the rubber, worn grey at its front edge, sunk in the earth
        const rub = [[-0.305, -0.076], [0.305, -0.076], [0.305, 0.076], [-0.305, 0.076]].map(([b, a]) => o(a, b, AKANE[2] + 0.012));
        const white = lit(c, pc('#efeae4'), up, ctr);
        const ecol = lit(c, earth, up, ctr);
        poly(g, c.poly(rub.map((p) => [p[0], p[1] - 0.012, p[2]])), tone(mix(white, ecol, 0.55), -0.16, 0.05));   // its side, in shade
        poly(g, c.poly(rub), mix(white, ecol, 0.16));
        poly(g, c.poly([o(0.05, -0.29, AKANE[2] + 0.013), o(0.05, 0.29, AKANE[2] + 0.013), o(0.072, 0.29, AKANE[2] + 0.013), o(0.072, -0.29, AKANE[2] + 0.013)]), mix(white, ecol, 0.45));
        // earth carried onto it by spikes and soles: smears along its front, a few crumbs
        const rr = P.rng('rubber');
        for (let k = 0; k < 22; k++) {
            const a = (rr() - 0.5) * 0.13, b = (rr() - 0.5) * 0.56, q = c.pt(o(a, b, AKANE[2] + 0.014)), sc = c.scaleAt(o(a, b));
            if (c.depth(o(a, b)) < 0.3) continue;
            const big = k < 9;
            P.dab(g, q[0], q[1], sc * (big ? 0.03 + rr() * 0.05 : 0.004 + rr() * 0.006), sc * (big ? 0.008 + rr() * 0.01 : 0.003 + rr() * 0.004), rr() * 0.4 - 0.2, big ? mix(white, ecol, 0.6) : tone(ecol, rr() < 0.5 ? -0.06 : 0.05), { alpha: big ? 0.35 + rr() * 0.25 : 0.8, seed: 300 + k });
        }
    }
    // the mound and the earth round it close up (the inserts at first light): grit, stones with
    // their shadows, the prints of studs and trainers, at their own sizes where they lie
    function moundNear(g, c) {
        const r = P.rng('moundnear/' + c.view.name), up = [0, 1, 0], E = c.eye, F = c.fwd, M = BASES.mound, ru = [-Math.sin(DIA * DEG), -Math.cos(DIA * DEG)];
        const fl = Math.hypot(F[0], F[2]) || 1, fx = F[0] / fl, fz = F[2] / fl;
        const earth = lit(c, earthOf(c), up, [M[0], AKANE[2], M[1]]);
        for (let k = 0; k < 2600; k++) {
            const d = 0.4 + r() ** 1.5 * 7, side = (r() - 0.5) * d * 1.7, x = E[0] + fx * d + fz * side, z = E[2] + fz * d - fx * side, y = moundY(x, z), p3 = [x, y + 0.003, z], kk = r();
            if (Math.hypot(x - M[0], z - M[1]) > 2.75 || c.depth(p3) < 0.3) continue;
            if (Math.abs((x - M[0]) * ru[0] + (z - M[1]) * ru[1]) < 0.1 && Math.abs((x - M[0]) * ru[1] - (z - M[1]) * ru[0]) < 0.34) continue;   // (not on the rubber)
            const q = c.pt(p3), sc = c.scaleAt(p3);
            if (q[0] < -30 || q[0] > W + 30 || q[1] > H + 30 || q[1] < -30) continue;
            if (kk < 0.8) P.dab(g, q[0], q[1], sc * (0.004 + r() * 0.01), sc * (0.003 + r() * 0.006), r() * 3, r() < 0.5 ? tone(earth, -0.08, 0.05) : tone(earth, 0.08), { alpha: 0.75, seed: k });   // grit
            else if (kk < 0.96) { const R = 0.006 + r() * 0.016; P.dab(g, q[0] + sc * R * 0.3, q[1] + sc * R * 0.35, sc * R * 1.1, sc * R * 0.45, 0, tone(earth, -0.13, 0.06), { alpha: 0.6, seed: k + 1 }); P.dab(g, q[0], q[1], sc * R, sc * R * 0.6, r() * 3, tone(earth, 0.1 + r() * 0.06, -0.03), { seed: k }); }   // a stone, its shadow
            else {   // a print of a sole: the heel and the ball, pressed in
                const a = r() * 6.283, ca = Math.cos(a), sa = Math.sin(a), pr = (u, w2) => c.pt([x + ca * u - sa * w2, y + 0.002, z + sa * u + ca * w2]);
                for (const [u0, rr] of [[-0.09, 0.042], [0.06, 0.05]]) { const m = pr(u0, 0); P.dab(g, m[0], m[1], sc * rr, sc * rr * 0.55, 0, tone(earth, -0.07, 0.035), { alpha: 0.5, seed: k + 7 }); }
                for (let j = 0; j < 5; j++) { const m = pr(0.02 + j * 0.025, (j % 2 - 0.5) * 0.03); P.dab(g, m[0], m[1], sc * 0.008, sc * 0.004, 0, tone(earth, -0.12, 0.05), { alpha: 0.55, seed: k + 20 + j }); }
            }
        }
    }
    function field(g, c) {
        const ctr = [BASES.mound[0], FY, BASES.mound[1]];
        // (inFrame wants a thing 6 m off: the views at first light stand on the mound itself)
        if (c.depth(ctr) < -40 || (!(c.dawn && c.dist(ctr) < 40) && !inFrame(c, ctr, 1400))) return;
        const P3 = (xz, y = FY) => [xz[0], y, xz[1]], s = c.scaleAt(ctr) || 1, up = [0, 1, 0], r = P.rng('field');
        // (at night the grade triples a small difference: the marks in the earth stay near its value)
        // (seen from far at night the haze would take the worn earth into the grass: it is kept apart)
        const fr = c.night ? smooth(10, 5, s) : 0, earth = mix(lit(c, earthOf(c), up, ctr), tone(lit(c, earthOf(c), up, ctr), 0.055, 0), fr), ed = c.night && !c.dawn ? tone(earth, -0.03, 0.025) : tone(earth, -0.08, 0.06), el = c.night && !c.dawn ? tone(earth, 0.03, -0.015) : tone(earth, 0.06, -0.04);
        // the worn earth: the infield's fan, a skin round home, the mound
        const fan = [P3(fld(4.5, DIA + 180))], fanR = (k) => (k === 0 || k === 24 ? 30 : 36.5 + 1.4 * P.n1(7, k * 0.6));
        if (c.dawn) for (let i = 0; i <= 96; i++) { const u = i / 4, k = Math.min(23, Math.floor(u)), f = u - k, e = f * f * (3 - 2 * f); fan.push(P3(fld(lerp(fanR(k), fanR(k + 1), e), DIA - 49 + (98 * i) / 96))); }   // (at first light, seen from over it, its edge eased)
        else for (let i = 0; i <= 24; i++) fan.push(P3(fld(fanR(i), DIA - 49 + (98 * i) / 24)));
        area(g, c.poly(fan), earth, { seed: 'infield', wob: 0.6, drift: 0.04, dir: 0.2 });
        const ring = (cxz, R, col, a = 1, k = 1) => poly(g, c.poly(Array.from({ length: 28 }, (_, i) => P3([cxz[0] + Math.cos((i / 28) * 6.283) * R, cxz[1] + Math.sin((i / 28) * 6.283) * R * k]))), col, a);
        ring(HOME, 4.6, earth);
        // grass creeping in: the infield's grass is long gone except a ragged island and tufts
        const gr = lit(c, T.grass, up, ctr);
        // (at first light seen from over it: its edge eased between the same 22 radii, and ragged)
        const isl = c.dawn
            ? Array.from({ length: 88 }, (_, i) => { const a = (i / 88) * 6.283, u = i / 4, i0 = Math.floor(u), f = u - i0, e = f * f * (3 - 2 * f), R = lerp(8.2 + 1.2 * P.n1(3, (i0 % 22) * 0.7), 8.2 + 1.2 * P.n1(3, ((i0 + 1) % 22) * 0.7), e) + 0.14 * P.n1(17, i * 0.9); const m = fld(15.5, DIA); return P3([m[0] + Math.cos(a) * R, m[1] + Math.sin(a) * R]); })
            : Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * 6.283, R = 8.2 + 1.2 * P.n1(3, i * 0.7); const m = fld(15.5, DIA); return P3([m[0] + Math.cos(a) * R, m[1] + Math.sin(a) * R]); });
        area(g, c.poly(isl), mix(gr, earth, c.dawn ? 0.12 : 0.35), { seed: 'isle', wob: 0.8, drift: 0.05 });
        if (c.dawn) {   // the island mown in stripes along the line from home, the last mowing's
            const ig = mix(gr, earth, 0.12), u = dirOf(DIA), v = [u[1], -u[0]], m = fld(15.5, DIA), iq = boxed(c.poly(isl));
            if (iq.length > 2) {
                g.save();
                P.path(g, iq);
                g.clip();
                for (let k = -7; k < 7; k += 2) {
                    const o = (a, b) => P3([m[0] + u[0] * a + v[0] * b, m[1] + u[1] * a + v[1] * b]);
                    poly(g, c.poly([o(-11, k * 1.5), o(11, k * 1.5), o(11, (k + 1) * 1.5), o(-11, (k + 1) * 1.5)]), tone(ig, 0.065, -0.015), 0.75);
                }
                g.restore();
            }
            // the grass's own grain: clumps a shade up or down, thinner and earthier where feet go
            const rg = P.rng('isle-grain');
            for (let k = 0; k < 1500; k++) {
                const a = rg() * 6.283, rr = Math.sqrt(rg()) * 9.4, x = m[0] + Math.cos(a) * rr, z = m[1] + Math.sin(a) * rr, kk = rg(), w = 0.07 + rg() * 0.16, h2 = 0.025 + rg() * 0.05;
                if (islandR(x, z) > 0.97 || Math.hypot(x - BASES.mound[0], z - BASES.mound[1]) < 2.85) continue;
                const p3 = P3([x, z]), q = c.pt(p3), sc = c.scaleAt(p3);
                if (c.depth(p3) < 0.5 || q[0] < -40 || q[0] > W + 40 || q[1] < -40 || q[1] > H + 40) continue;
                P.dab(g, q[0], q[1], sc * w, sc * h2, rg() * 3, kk < 0.45 ? tone(ig, -0.07, 0.03) : kk < 0.85 ? tone(ig, 0.06) : mix(ig, earth, 0.5), { alpha: 0.4, seed: 500 + k });
            }
        }
        if (c.dawn) moundD(g, c, earthOf(c));
        else { ring(BASES.mound, 2.7, el); ring(BASES.mound, 1.6, tone(el, 0.03)); }
        // footmarks, rake marks, the dug-in places round each base and at home
        for (let k = 0, nk = c.dawn ? 620 : 260; k < nk; k++) {
            const a = DIA - 46 + r() * 92, d = 3 + r() * 33, m = fld(d, a), p3 = P3(m), sc = c.scaleAt(p3);
            if (c.depth(p3) < 0.5 || sc < 0.8) continue;
            if (c.dawn && (Math.hypot(m[0] - BASES.mound[0], m[1] - BASES.mound[1]) < 2.8 || islandR(m[0], m[1]) < 0.98)) continue;
            const q = c.pt(p3);
            P.dab(g, q[0], q[1], sc * (0.15 + r() * 0.5), sc * (0.04 + r() * 0.1), r() * 0.3 - 0.15, r() < 0.55 ? ed : el, { alpha: 0.35 + r() * 0.3, seed: k });
        }
        // (at first light the infield was dragged last evening: the drag's arcs round the mound, faint
        // and broken, crossed by the morning's few prints)
        if (c.dawn) {
            const M = BASES.mound;
            for (let R = 3.4, i = 0; R < 19; R += 0.55 + 0.12 * P.n1(41, i), i++) {
                const n = Math.ceil(R * 3), col = i % 2 ? ed : el;
                for (let j = 0; j < n; j++) {
                    const a0 = (j / n) * 6.283, a1 = ((j + 1) / n) * 6.283, nz = P.n1(43 + i * 7, j * 0.45);
                    if (nz < -0.25) continue;
                    const A = [M[0] + Math.cos(a0) * R, FY + 0.005, M[1] + Math.sin(a0) * R], B2 = [M[0] + Math.cos(a1) * R, FY + 0.005, M[1] + Math.sin(a1) * R];
                    const mx = (A[0] + B2[0]) / 2, mz = (A[2] + B2[2]) / 2, dh = Math.hypot(mx - HOME[0], mz - HOME[1]), ang = Math.atan2(mx - HOME[0], mz - HOME[1]) / DEG;
                    if (!(dh < 35.5 && Math.abs(ang - DIA) < 47) || islandR(mx, mz) < 1.02 || c.depth(A) < 0.5 || c.depth(B2) < 0.5) continue;
                    line(g, c, A, B2, col, clamp(c.scaleAt(A) * 0.05, 0.7, 6), { taper: false, alpha: 0.32 + 0.28 * (0.5 + 0.5 * nz), dry: 0.6 });
                }
            }
        }
        for (const b of c.dawn ? [BASES.first, BASES.second, BASES.third, HOME] : [BASES.first, BASES.second, BASES.third, HOME, BASES.mound]) for (let k = 0; k < 18; k++) { const m = [b[0] + (r() - 0.5) * 3.2, b[1] + (r() - 0.5) * 3.2], p3 = P3(m), q = c.pt(p3), sc = c.scaleAt(p3); if (c.depth(p3) > 0.5) P.dab(g, q[0], q[1], sc * (0.2 + r() * 0.35), sc * (0.06 + r() * 0.1), r(), k % 3 ? ed : tone(ed, -0.04, 0.04), { alpha: c.night ? 0.3 : 0.5, seed: 90 + k }); }
        for (let k = 0; k < 14; k++) {
            const m = fld(6 + r() * 30, DIA + (r() - 0.5) * 80), p3 = P3(m), q = c.pt(p3), sc = c.scaleAt(p3), wd = sc * (0.4 + r() * 0.6), ht = sc * (0.1 + r() * 0.12);
            if (c.depth(p3) <= 0.5) continue;
            if (c.night && sc > 5) {   // (near, at night: a tuft of blades, not a blot)
                const tc = mix(gr, earth, 0.3);
                P.dab(g, q[0], q[1], wd * 0.8, ht * 0.5, 0, tc, { alpha: 0.45, seed: 200 + k });
                for (let j = 0; j < 14; j++) { const bx = q[0] + (r() - 0.5) * wd, h = sc * (0.05 + r() * 0.1), ln = (r() - 0.5) * h; P.stroke(g, [[bx, q[1] + (r() - 0.5) * ht * 0.4], [bx + ln * 0.4, q[1] - h * 0.6], [bx + ln, q[1] - h]], clamp(sc * 0.012, 0.8, 2.2), j % 3 ? tc : tone(tc, 0.04), { t0: 1, t1: 0.1, alpha: 0.85, seed: 220 + k * 20 + j }); }
            } else P.dab(g, q[0], q[1], wd, ht, 0, mix(gr, earth, 0.2), { alpha: 0.8, seed: 200 + k });
        }
        // the white lines, faded: the foul lines out to the grass and on, the batter's boxes, the catcher's
        const chalk = mix(lit(c, pc('#f4f0ea'), up, ctr), earth, 0.38), cw = (p3) => clamp(c.scaleAt(p3) * 0.07, 0.6, 9);
        const chalkLine = (a3, b3, seed) => {
            const n = 26;
            for (let i = 0; i < n; i++) {
                if (P.n1(P.seedOf(seed), i * 0.9) < -0.55) continue;   // worn through
                const u0 = i / n, u1 = (i + 1) / n, A = [lerp(a3[0], b3[0], u0), FY + 0.01, lerp(a3[2], b3[2], u0)], B2 = [lerp(a3[0], b3[0], u1), FY + 0.01, lerp(a3[2], b3[2], u1)];
                line(g, c, A, B2, chalk, cw(A), { taper: false, alpha: 0.5 + 0.3 * (0.5 + 0.5 * P.n1(P.seedOf(seed) + 1, i * 1.7)), dry: 0.5 });
            }
        };
        chalkLine(P3(fld(0.4, DIA + 45)), P3(fld(78, DIA + 45)), 'f1');
        chalkLine(P3(fld(0.4, DIA - 45)), P3(fld(78, DIA - 45)), 'f3');
        const bx = (dx, dz, w, d) => { const u = dirOf(DIA), v = [u[1], -u[0]], o = (a, b) => P3([HOME[0] + v[0] * a + u[0] * b, HOME[1] + v[1] * a + u[1] * b]); return [o(dx, dz), o(dx + w, dz), o(dx + w, dz + d), o(dx, dz + d)]; };
        for (const box of [bx(-1.95, -0.9, 1.2, 1.8), bx(0.75, -0.9, 1.2, 1.8), bx(-0.6, -3.2, 1.2, 1.9)]) for (let k = 0; k < 4; k++) if (k !== 3 || box !== null) line(g, c, box[k], box[(k + 1) % 4], chalk, cw(box[k]), { taper: false, alpha: 0.55, dry: 0.5 });
        // the plate, the bases, the pitcher's plate
        const plate = (xz, R, a, shape) => { const u = dirOf(a), v = [u[1], -u[0]]; return c.poly(shape.map(([i, j]) => P3([xz[0] + v[0] * i * R + u[0] * j * R, xz[1] + v[1] * i * R + u[1] * j * R], FY + 0.03))); };
        const white = lit(c, pc('#efeae4'), up, ctr), dirt = mix(white, earth, 0.3);
        poly(g, plate(HOME, 0.215, DIA, [[-1, 0], [1, 0], [1, 0.5], [0, 1], [-1, 0.5]]), dirt);
        poly(g, plate(HOME, 0.215, DIA, [[-0.9, 0.08], [0.9, 0.08], [0.9, 0.45], [0, 0.88], [-0.9, 0.45]]), white);
        for (const [k, b] of [['first', BASES.first], ['second', BASES.second], ['third', BASES.third]]) {
            const sq = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
            poly(g, plate(b, 0.2, DIA + 45, sq), tone(white, -0.12, 0.06));                                       // its side, in the dirt
            poly(g, plate([b[0], b[1] + 0.02], 0.19, DIA + 45, sq), mix(white, earth, k === 'second' ? 0.3 : 0.15));
            const q = c.pt(P3(b, FY + 0.05)), sc = c.scaleAt(P3(b));
            if (sc > 6) P.dab(g, q[0] + sc * 0.04, q[1] - sc * 0.02, sc * 0.18, sc * 0.05, 0, tone(white, -0.18, 0.08), { alpha: 0.5, seed: k.length });   // a scuff of earth across it
        }
        if (!c.dawn) poly(g, plate(BASES.mound, 0.3, DIA, [[-1, -0.25], [1, -0.25], [1, 0.25], [-1, 0.25]]), mix(white, earth, 0.2));
        // a ball nobody picked up, the rake left lying by the backstop
        for (const [m, sd] of [[fld(9, DIA + 70), 1], [fld(24, DIA - 38), 2]]) { const p3 = P3(m, FY + 0.04), q = c.pt(p3), sc = c.scaleAt(p3); if (c.depth(p3) > 0.5) { P.dab(g, q[0], q[1], sc * 0.075, sc * 0.075, 0, white, { seed: sd }); if (sc > 30) P.dab(g, q[0] - sc * 0.01, q[1] - sc * 0.015, sc * 0.03, sc * 0.03, 0, tone(white, 0.06)); } }
    }
    // the backstop: three panels of chain-link on steel pipes behind home, boards along its foot
    const STOP = (() => { const u = dirOf(DIA), v = [u[1], -u[0]], o = (a, b) => [HOME[0] + v[0] * a - u[0] * b, HOME[1] + v[1] * a - u[1] * b]; return [o(-8.5, 3.2), o(-3.6, 6.4), o(3.6, 6.4), o(8.5, 3.2)]; })();
    function backstop(g, c) {
        const H5 = 5.4, ctr = [HOME[0] - 4, FY + 2.5, HOME[1] - 4];
        if (!inFrame(c, ctr, 600) || c.depth(ctr) < 0.5) return;
        // (from far at night, a dark silhouette over the earth, as the pylons stand against the sky)
        const fr = c.night ? 0.55 * smooth(12, 5, c.scaleAt(ctr)) : 0, sil = (col) => (fr ? mix(col, tgt('#26263f'), fr) : col);
        const pipe = sil(airy(c, mix(T.frame, T.violet, 0.4), ctr)), mesh = sil(airy(c, mix(T.frame, T.violet, 0.25), ctr)), board = sil(lit(c, pc('#6f8a78'), [Math.sin((DIA + 180) * DEG) * -1, 0, Math.cos((DIA + 180) * DEG) * -1], ctr));
        for (let k = 0; k < 3; k++) {
            const a = STOP[k], b = STOP[k + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), s = c.scaleAt([(a[0] + b[0]) / 2, FY + 2, (a[1] + b[1]) / 2]);
            const q = map(c, [a[0], FY, a[1]], [b[0] - a[0], 0, b[1] - a[1]], [0, 1, 0]);   // u along, v metres up
            // the boards along its foot, their joints and the ball marks
            poly(g, rect(q, 0, 1, 0, 0.9), board);
            if (s > 5) for (let u = 1.2; u < L; u += 1.2) rule(g, q(u / L, 0), q(u / L, 0.9), tone(board, -0.1, 0.08), clamp(s * 0.04, 0.7, 2), { alpha: 0.6 });
            if (s > 8) { const rr = P.rng('bmarks' + k); for (let j = 0; j < 10; j++) { const m = q(0.1 + rr() * 0.8, 0.2 + rr() * 0.6); P.dab(g, m[0], m[1], s * 0.12, s * 0.1, 0, tone(board, -0.08, 0.06), { alpha: 0.6, seed: j }); } }
            rule(g, q(0, 0.9), q(1, 0.9), tone(board, 0.07), clamp(s * 0.06, 0.8, 3));
            // the chain-link: a lattice of fine diagonals, denser where it is seen edge-on
            const cell = 0.45, n = Math.ceil(L / cell), m = Math.ceil((H5 - 0.9) / cell), al = clamp(0.2 + 6 / Math.max(6, s * cell), 0.2, 0.5), lw = clamp(s * 0.012, 0.45, 1.6);
            g.save();
            g.beginPath();
            const mq = boxed(rect(q, 0, 1, 0.9, H5));
            if (mq.length > 2) P.path(g, mq);
            g.clip();
            g.strokeStyle = css(mesh, al);
            g.lineWidth = lw;
            g.beginPath();
            for (let i = -m; i <= n; i++) {
                const A = q((i * cell) / L, 0.9), B2 = q(((i + m) * cell) / L, 0.9 + m * cell), C2 = q(((i + m) * cell) / L, 0.9), D2 = q((i * cell) / L, 0.9 + m * cell);
                g.moveTo(A[0], A[1]); g.lineTo(B2[0], B2[1]); g.moveTo(C2[0], C2[1]); g.lineTo(D2[0], D2[1]);
            }
            g.stroke();
            g.restore();
            // where the net sags and is mended: darker patches of wire
            if (s > 5) { const rr = P.rng('mend' + k); for (let j = 0; j < 3; j++) { const u = 0.15 + rr() * 0.7, v = 1.5 + rr() * 3; poly(g, rect(q, u, u + 0.6 / L, v, v + 0.5), mesh, 0.12); } }
            // its rails: top, middle, the bottom one over the boards; the pipes at its ends
            for (const y of [H5, 3.1, 0.95]) rule(g, q(0, y), q(1, y), pipe, clamp(s * 0.07, 0.9, 5), { taper: false });
            for (const u of k === 2 ? [0, 0.5, 1] : [0, 0.5]) { rule(g, q(u, 0), q(u, H5 + 0.15), pipe, clamp(s * 0.11, 1, 8), { taper: false }); if (s > 6) rule(g, [q(u, 0)[0] + clamp(s * 0.03, 0.4, 2), q(u, 0)[1]], [q(u, H5)[0] + clamp(s * 0.03, 0.4, 2), q(u, H5)[1]], tone(pipe, 0.08), clamp(s * 0.03, 0.5, 2), { taper: false }); const cap = q(u, H5 + 0.15); P.dab(g, cap[0], cap[1], clamp(s * 0.14, 1.2, 9), clamp(s * 0.08, 1, 6), 0, tone(pipe, 0.05)); }
        }
        // the rake against it
        const a = STOP[1], s = c.scaleAt([a[0], FY, a[1]]), rk = airy(c, pc('#b98f86'), ctr);
        line(g, c, [a[0] + 1.2, FY, a[1] + 0.4], [a[0] + 1.5, FY + 1.6, a[1] + 0.1], rk, clamp(s * 0.04, 0.8, 3), { taper: false });
        line(g, c, [a[0] + 1.0, FY + 0.05, a[1] + 0.5], [a[0] + 1.5, FY + 0.05, a[1] + 0.3], airy(c, T.ink, ctr), clamp(s * 0.06, 0.8, 4), { taper: false });
    }
    // a bench with its shelter: a plank seat and back on legs, four pipes, a roof of corrugated sheet
    const BENCHES = [{ at: fld(9.5, DIA - 45), off: 5.2, ang: DIA - 45, face: 1 }, { at: fld(9.5, DIA + 45), off: 5.2, ang: DIA + 45, face: -1 }].map((b) => { const n = dirOf(b.ang + b.face * 90); return { ...b, c: [b.at[0] - n[0] * b.off, b.at[1] - n[1] * b.off], n }; });
    function bench(g, c, b) {
        const L = 5, u = dirOf(b.ang), ctr = [b.c[0], FY + 1, b.c[1]];
        if (!inFrame(c, ctr, 400) || c.depth(ctr) < 0.5) return;
        const s = c.scaleAt(ctr), P3 = (a, d, y) => [b.c[0] + u[0] * a + b.n[0] * d, FY + y, b.c[1] + u[1] * a + b.n[1] * d], n3 = [b.n[0], 0, b.n[1]];
        const pipe = airy(c, mix(T.frame, T.violet, 0.4), ctr), wood = lit(c, pc('#b98f86'), [0, 1, 0], ctr), woodF = lit(c, pc('#b98f86'), n3, ctr), roof = lit(c, pc('#9fb3c4'), [b.n[0] * 0.3, 0.95, b.n[1] * 0.3], ctr), lw = clamp(s * 0.05, 0.8, 4);
        // its back wall: boards of plywood to the roof, so it is a windbreak
        const wq = map(c, P3(-L / 2, -0.9, 0), [u[0] * L, 0, u[1] * L], [0, 1, 0]), wall = lit(c, pc('#7d9a8a'), n3, ctr);
        poly(g, rect(wq, 0, 1, 0, 1.9), sees(c, P3(0, -0.9, 1), n3) ? wall : tone(wall, -0.12, 0.08));
        if (s > 5) for (let k = 1; k < 4; k++) rule(g, wq(k / 4, 0), wq(k / 4, 1.9), tone(wall, -0.1, 0.06), lw * 0.7, { alpha: 0.6 });
        if (s > 7) { const rr = P.rng('bw' + b.ang); for (let k = 0; k < 6; k++) { const uu = rr() * 0.9; poly(g, rect(wq, uu, uu + 0.04 + rr() * 0.06, 0.4 + rr() * 0.8, 1.9), tone(wall, -0.07, 0.05), 0.35); } }
        // the roof: the sheet sloping to the front, its corrugations, its edge catching light
        const rq = (a, d) => c.pt(P3(a, d, d < 0 ? 2.25 : 2.0));
        const r4 = [rq(-L / 2 - 0.2, -1.05), rq(L / 2 + 0.2, -1.05), rq(L / 2 + 0.2, 0.65), rq(-L / 2 - 0.2, 0.65)];
        poly(g, r4, c.eye[1] > FY + 2.1 ? roof : tone(roof, -0.14, 0.1));
        if (s > 5) for (let k = 0; k <= 20; k++) { const a = -L / 2 - 0.2 + (k / 20) * (L + 0.4); rule(g, rq(a, -1.05), rq(a, 0.65), tone(roof, k % 2 ? -0.08 : 0.05, 0.05), clamp(s * 0.03, 0.6, 2.4), { alpha: 0.6 }); }
        rule(g, r4[3], r4[2], tone(roof, 0.08), clamp(s * 0.06, 0.8, 4), { taper: false });
        if (s > 7) { const rr = P.rng('rust' + b.ang); for (let k = 0; k < 5; k++) { const a = -L / 2 + rr() * L; P.dab(g, ...rq(a, 0.55), s * (0.2 + rr() * 0.3), s * 0.05, 0, lit(c, pc('#a67a6a'), [0, 1, 0], ctr), { alpha: 0.6, seed: k }); } }
        for (const a of [-L / 2, L / 2]) for (const d of [-0.9, 0.55]) line(g, c, P3(a, d, 0), P3(a, d, d < 0 ? 2.25 : 2.0), pipe, clamp(s * 0.06, 0.9, 5), { taper: false });
        // the seat and its back on their legs
        for (const a of [-2, 0, 2]) { line(g, c, P3(a, -0.3, 0), P3(a, -0.3, 0.42), airy(c, T.ink, ctr), lw, { taper: false }); line(g, c, P3(a, -0.62, 0), P3(a, -0.62, 0.9), airy(c, T.ink, ctr), lw, { taper: false }); }
        poly(g, [P3(-2.3, -0.55, 0.44), P3(2.3, -0.55, 0.44), P3(2.3, -0.12, 0.44), P3(-2.3, -0.12, 0.44)].map((p) => c.pt(p)), wood);
        poly(g, [P3(-2.3, -0.12, 0.44), P3(2.3, -0.12, 0.44), P3(2.3, -0.12, 0.38), P3(-2.3, -0.12, 0.38)].map((p) => c.pt(p)), woodF);
        for (const y of [0.62, 0.82]) poly(g, [P3(-2.3, -0.6, y), P3(2.3, -0.6, y), P3(2.3, -0.6, y + 0.1), P3(-2.3, -0.6, y + 0.1)].map((p) => c.pt(p)), woodF);
        if (s > 9) for (let k = 0; k < 4; k++) rule(g, c.pt(P3(-2.3 + k * 1.53, -0.5, 0.445)), c.pt(P3(-2.3 + k * 1.53 + 1.2, -0.2, 0.445)), tone(wood, -0.08, 0.05), 1, { alpha: 0.4 });
        // what is left on it: a plastic crate of balls and a water jug under the seat
        const cr = P3(1.3, -0.3, 0.44), cq = c.pt(cr);
        if (b.face > 0) { solid(g, c, cr, 0.42, 0.32, 0.3, pc('#5f8fb4')); if (s > 8) for (let k = 0; k < 4; k++) { const m = c.pt([cr[0] + (k - 1.5) * 0.08, cr[1] + 0.32, cr[2]]); P.dab(g, m[0], m[1], s * 0.065, s * 0.06, 0, lit(c, pc('#efeae4'), [0, 1, 0], cr), { seed: k }); } }
        else solid(g, c, P3(-1.4, -0.35, 0), 0.26, 0.26, 0.36, pc('#e8c58a'));
        void cq;
    }
    // the scoreboard: boards painted green with a white grid, the innings across the top, the two
    // sides' names down the left, plates with numbers hung on nails, on two posts
    const BOARD = { c: [-6, -165], ang: -120, w: 4.2, h: 1.5, y0: 1.1 };   // (ang: the way its face looks, to the bank where people watch from)
    function scoreboard(g, c) {
        const B2 = BOARD, u = dirOf(B2.ang - 90), n = dirOf(B2.ang), n3 = [n[0], 0, n[1]], ctr = [B2.c[0], FY + B2.y0 + B2.h / 2, B2.c[1]];
        if (!inFrame(c, ctr, 400) || c.depth(ctr) < 0.5) return;
        const s = c.scaleAt(ctr), front = sees(c, ctr, n3), o = [B2.c[0] - u[0] * B2.w / 2, FY, B2.c[1] - u[1] * B2.w / 2], q = map(c, o, [u[0] * B2.w, 0, u[1] * B2.w], [0, 1, 0]);
        const post = airy(c, mix(T.ink, T.wood[0], 0.5), ctr), paint = lit(c, pc('#3f6b5c'), n3, ctr), white = lit(c, pc('#f1ece2'), n3, ctr), lw = clamp(s * 0.03, 0.7, 3);
        for (const k of [0.12, 0.88]) { rule(g, q(k, 0), q(k, B2.y0 + B2.h + 0.35), post, clamp(s * 0.1, 1, 9), { taper: false }); }
        const y0 = B2.y0, y1 = B2.y0 + B2.h;
        poly(g, rect(q, 0, 1, y0, y1), front ? paint : tone(paint, -0.15, 0.08));
        if (!front) { for (let k = 1; k < 5; k++) rule(g, q(0, y0 + (k * B2.h) / 5), q(1, y0 + (k * B2.h) / 5), tone(paint, -0.22, 0.1), lw, { alpha: 0.7 }); return; }
        if (s > 4) for (let k = 1; k < 5; k++) rule(g, q(0, y0 + (k * B2.h) / 5), q(1, y0 + (k * B2.h) / 5), tone(paint, -0.12, 0.08), lw, { alpha: 0.8 });      // the boards' joints
        const rr = P.rng('sb');
        if (s > 6) for (let k = 0; k < 14; k++) { const uu = rr() * 0.95, vv = y0 + rr() * B2.h; poly(g, rect(q, uu, uu + (0.05 + rr() * 0.2) / B2.w, vv, vv + 0.03 + rr() * 0.08), rr() < 0.6 ? tone(paint, 0.08, -0.04) : mix(paint, pc('#b9a89a'), 0.5), 0.7); }   // where the paint has flaked to the wood
        // the grid: a column for the names, nine innings and the total; a row for the innings, two for the sides
        const c0 = 0.24, cols = 10, cw = (1 - c0 - 0.03) / cols, rows = [y1 - 0.34, y1 - 0.34 - 0.52, y1 - 0.34 - 1.04];
        for (let i = 0; i <= cols; i++) rule(g, q(c0 + i * cw, y0 + 0.08), q(c0 + i * cw, y1 - 0.06), white, lw * (i === cols - 1 ? 1.6 : 1), { alpha: 0.85, dry: 0.3 });
        for (const y of [rows[0], rows[1]]) rule(g, q(0.03, y), q(0.97, y), white, lw, { alpha: 0.85, dry: 0.3 });
        rule(g, q(0.03, y0 + 0.08), q(0.97, y0 + 0.08), white, lw, { alpha: 0.8 });
        if (s > 9) {
            const cellAt = (u0, u1, v0, v1) => { const o2 = q(u0, v1), e = q(u1, v1), d = q(u0, v0); return { o: o2, u: [e[0] - o2[0], e[1] - o2[1]], v: [d[0] - o2[0], d[1] - o2[1]] }; };
            for (let i = 0; i < cols; i++) P.letter(g, i === 9 ? 'ケイ' : String(i + 1), (j) => cellAt(c0 + i * cw + cw * 0.22 + j * cw * 0.3, c0 + i * cw + cw * (i === 9 ? 0.5 : 0.78) + j * cw * 0.3, rows[0] + 0.07, y1 - 0.08), { col: white, w: clamp(s * 0.022, 0.8, 2.4) });
            for (const [k, name] of [[0, 'カモメ'], [1, 'ヒガシ']]) P.letter(g, name, (j) => cellAt(0.04 + j * 0.06, 0.09 + j * 0.06, rows[k + 1] + 0.1, rows[k] - 0.1), { col: white, w: clamp(s * 0.024, 0.8, 2.6) });
            // the plates: white with black numbers, hung for the innings that were played
            const runs = [[0, 2, 1, 0, 0, 3], [1, 0, 0, 2, 0]];
            runs.forEach((row, k) => row.forEach((nv, i) => {
                const u0 = c0 + i * cw + cw * 0.14, u1 = c0 + (i + 1) * cw - cw * 0.14, v0 = rows[k + 1] + 0.08, v1 = rows[k] - 0.08, tilt = (rr() - 0.5) * 0.02;
                poly(g, [q(u0 + tilt, v0), q(u1 + tilt, v0), q(u1, v1), q(u0, v1)], tone(white, -0.03));
                P.letter(g, String(nv), cellAt(u0 + (u1 - u0) * 0.25, u1 - (u1 - u0) * 0.25, v0 + 0.05, v1 - 0.05), { col: lit(c, T.ink, n3, ctr), w: clamp(s * 0.03, 0.8, 3) });
                const nl = q((u0 + u1) / 2, v1 + 0.02); P.dab(g, nl[0], nl[1], clamp(s * 0.02, 0.8, 3), clamp(s * 0.02, 0.8, 3), 0, post);
            }));
        }
        // a little roof board over it, and its shade
        poly(g, rect(q, -0.02, 1.02, y1, y1 + 0.1), tone(paint, 0.06));
        poly(g, rect(q, 0, 1, y1 - 0.16, y1), tone(paint, -0.12, 0.08), 0.5);
    }

    // ------------------------------------------------------------------ under the viaduct
    // Where the path goes under the viaduct (at night only): the approach span over the crest
    // carried by a portal on the crest's river edge (two columns under its girders, a crosshead
    // under the deck: AB, the near column z0…z1, the far one z2…z3), the truss's slim pier down the
    // bank (TP), the deck's underside overhead, the first column across the path; the drinks
    // machine on the path with its side to the near column, its front up the path; a can bin
    // beside it. Painted for the views that stand there (under, rest, sip, tray, tilt).
    const AB = { x: -25.88, x1: -24.98, z0: 147.45, z1: 148.35, z2: 151.65, z3: 152.55, top: RAIL.deck };
    const TP = { x0: -23.6, x1: -22.4, z0: RAIL.z - RAIL.half, z1: RAIL.z + RAIL.half, top: RAIL.y - 0.6 };
    const slopeY = (x) => clamp(CREST.y - ((x + CREST.x0) * (CREST.y - REV.y)) / (CREST.x0 - REV.x), REV.y, CREST.y);
    function concrete(g, c, q, U, V, col, seed, s, o = {}) {
        // a concrete face (q: u 0…1 along, v 0…1 up; U, V its size in metres): the board-marked
        // formwork's panels and their tie holes, the stains the rain runs down, the damp at its foot
        const r = P.rng(seed), dk = tone(col, -0.09, 0.07), lt = tone(col, 0.05, -0.03), lw = clamp(s * 0.012, 0.7, 2.6);
        const shape = o.shape ? o.shape.map(([u, v]) => q(u, v)) : rect(q, 0, 1, 0, 1);
        area(g, shape, col, { seed, wob: 0.5, drift: 0.05 });
        const cl = boxed(shape);
        if (s < 4 || !cl.length) return;
        g.save();
        P.path(g, cl);
        g.clip();
        const pw = 1.8, ph = 0.9;
        for (let u = pw; u < U - 0.1; u += pw) rule(g, q(u / U, 0), q(u / U, 1), dk, lw, { alpha: 0.55, wob: 0.3 });
        for (let v = ph; v < V - 0.1; v += ph) rule(g, q(0, v / V), q(1, v / V), dk, lw * 0.9, { alpha: 0.45, wob: 0.3 });
        if (s > 12) for (let v = 0.15; v < V; v += 0.15) if (r() < 0.5) rule(g, q(0, v / V), q(1, v / V), r() < 0.5 ? dk : lt, lw * 0.5, { alpha: 0.18, wob: 0.6 });   // the boards' grain in it
        if (s > 9) for (let u = pw / 2; u < U; u += pw) for (let v = ph / 2; v < V; v += ph) for (const du of [-0.45, 0.45]) { const m = q((u + du) / U, v / V); P.dab(g, m[0], m[1], clamp(s * 0.03, 1, 6), clamp(s * 0.03, 1, 6), 0, tone(col, -0.14, 0.08), { alpha: 0.8 }); }
        for (let k = 0, n = Math.round(U * 1.6); k < n; k++) { const uu = r() * 0.97, wd = (0.06 + r() * 0.25) / U, dn = (0.3 + r() * (o.long ?? 1.6)) / V; poly(g, c.night ? [q(uu, 1), q(uu + wd, 1), q(uu + wd * 0.92, 1 - dn * 0.7), q(uu + wd * 0.7, 1 - dn), q(uu + wd * 0.25, 1 - dn * 0.9), q(uu + wd * 0.06, 1 - dn * 0.55)] : [q(uu, 1), q(uu + wd, 1), q(uu + wd * 0.6, 1 - dn), q(uu + wd * 0.3, 1 - dn * 0.8)], dk, c.night ? 0.1 + r() * 0.1 : 0.18 + r() * 0.14); }
        if (o.foot !== false) poly(g, [q(0, 0), q(1, 0), q(1, (0.25 + r() * 0.2) / V), q(0.5, (0.4 + r() * 0.3) / V), q(0, (0.3 + r() * 0.2) / V)], mix(dk, T.leafDark, 0.2), 0.35);
        if (s > 6) for (let k = 0; k < Math.round(U * 0.8); k++) { const m = q(r(), r()); P.dab(g, m[0], m[1], s * (0.05 + r() * 0.12), s * (0.04 + r() * 0.08), r() * 3, r() < 0.5 ? dk : lt, { alpha: 0.5, seed: k }); }   // chips, blowholes
        g.restore();
    }
    function abutment(g, c) {
        const ctr = [AB.x, 9, 150];
        if (c.depth(ctr) < -5 || c.dist(ctr) > 60) return;
        const s = c.scaleAt([AB.x, 9, AB.z0 + 1]) || 40, conc = (p, n) => lit(c, pc('#a9a5b0'), n, p);
        const near = RAIL.z - RAIL.half, far = RAIL.z + RAIL.half, XA = -35, X1 = TP.x0;
        // the first column across the path, and its shadow side
        const cx = -(RAIL.end + 9), cq = map(c, [cx - 0.8, GROUND, near + 0.6], [1.6, 0, 0], [0, RAIL.deck - GROUND, 0]);
        if (sees(c, [cx, 6, near + 0.6], [0, 0, -1])) concrete(g, c, cq, 1.6, RAIL.deck - GROUND, conc([cx, 9, 148], [0, 0, -1]), 'col1', c.scaleAt([cx, 9, 148]), { foot: false });
        const cs = map(c, [cx + 0.8, GROUND, near + 0.6], [0, 0, 4.2], [0, RAIL.deck - GROUND, 0]);
        if (sees(c, [cx + 0.8, 6, RAIL.z], [1, 0, 0])) concrete(g, c, cs, 4.2, RAIL.deck - GROUND, conc([cx + 0.8, 9, 150], [1, 0, 0]), 'col1s', c.scaleAt([cx + 0.8, 9, 150]), { foot: false });
        // the approach span's underside: its slab between two girders, the joints of its boards
        const dk = conc([-27, AB.top, 150], [0, -1, 0]);
        poly(g, c.poly([[XA, AB.top, near], [X1, AB.top, near], [X1, AB.top, far], [XA, AB.top, far]]), dk);
        const ul = (x0, z0, x1, z1, col, w) => line(g, c, [x0, AB.top - 0.01, z0], [x1, AB.top - 0.01, z1], col, w, { taper: false });
        for (let x = XA; x <= X1; x += 1.5) ul(x, near, x, far, tone(dk, -0.06, 0.05), clamp(c.scaleAt([x, AB.top, 150]) * 0.03, 0.7, 3));
        for (const z of [near + 1.1, far - 1.1]) {   // the girders: a deep beam under each rail
            poly(g, c.poly([[XA, AB.top, z - 0.3], [X1, AB.top, z - 0.3], [X1, AB.top - 0.7, z - 0.3], [XA, AB.top - 0.7, z - 0.3]]), tone(dk, -0.08, 0.05));
            poly(g, c.poly([[XA, AB.top - 0.7, z - 0.3], [X1, AB.top - 0.7, z - 0.3], [X1, AB.top - 0.7, z + 0.3], [XA, AB.top - 0.7, z + 0.3]]), tone(dk, -0.03, 0.03));
            for (const zz of [z - 0.3, z + 0.3]) line(g, c, [XA, AB.top - 0.7, zz], [X1, AB.top - 0.7, zz], tone(dk, -0.1, 0.06), clamp(c.scaleAt([-27, AB.top, z]) * 0.04, 0.8, 4), { taper: false });
        }
        // the truss's pier down the bank: its landward face under the deck, its upstream face
        const tl = conc([TP.x0, 7, 150], [-1, 0, 0]), tu = conc([TP.x0 + 0.6, 7, TP.z0], [0, 0, -1]);
        const bot = (x0, x1, n = 8) => Array.from({ length: n + 1 }, (_, i) => [lerp(x0, x1, i / n), slopeY(lerp(x0, x1, i / n)) - 0.3]);
        if (sees(c, [TP.x0, 8, 150], [-1, 0, 0])) {
            const q = map(c, [TP.x0, 0, far], [0, 0, TP.z0 - far], [0, 1, 0]), y0 = slopeY(TP.x0) - 0.3;
            concrete(g, c, map(c, [TP.x0, y0, far], [0, 0, TP.z0 - far], [0, AB.top - y0, 0]), TP.z1 - TP.z0, AB.top - y0, tl, 'tpland', c.scaleAt([TP.x0, 8, 150]), { foot: false });
            // what was sprayed on it, painted out in three greys that do not match; the water's
            // old line; the drain pipe from the deck down its far end, its brackets
            const pq = (z0, z1, y0, y1) => c.poly([[TP.x0 - 0.01, y0, z0], [TP.x0 - 0.01, y0, z1], [TP.x0 - 0.01, y1, z1], [TP.x0 - 0.01, y1, z0]]);
            poly(g, pq(148.1, 150.6, 6.3, 7.9), tone(tl, 0.035, -0.02), 0.85);
            poly(g, pq(149.6, 151.9, 5.9, 7.2), tone(tl, -0.03, 0.03), 0.8);
            poly(g, pq(150.9, 152.2, 7.0, 8.5), tone(tl, 0.02, 0.02), 0.7);
            const ink = tone(tl, -0.07, 0.05), rr = P.rng('tags');
            for (let k = 0; k < 5; k++) { const z = 148.3 + rr() * 3.4, y = 6.5 + rr() * 1.4; line(g, c, [TP.x0 - 0.02, y, z], [TP.x0 - 0.02, y + 0.3 + rr() * 0.4, z + 0.3 + rr() * 0.6], ink, clamp(c.scaleAt([TP.x0, y, z]) * 0.05, 1, 5), { alpha: 0.35, wob: 1.2 }); }
            const pz = far - 0.25, pp = lit(c, pc('#9aa7b4'), [-1, 0, 0], [TP.x0, 8, pz]);
            line(g, c, [TP.x0 - 0.12, AB.top, pz], [TP.x0 - 0.12, slopeY(TP.x0) + 0.2, pz], pp, clamp(c.scaleAt([TP.x0, 8, pz]) * 0.11, 1.2, 12), { taper: false });
            for (const y of [6.6, 8.2, 9.8]) line(g, c, [TP.x0, y, pz], [TP.x0 - 0.18, y, pz], tone(pp, -0.12, 0.06), clamp(c.scaleAt([TP.x0, y, pz]) * 0.04, 1, 4), { taper: false });
        }
        if (sees(c, [TP.x0 + 0.6, 8, TP.z0], [0, 0, -1])) {
            const y0 = REV.y - 0.4, V = TP.top - y0, uq = map(c, [TP.x0, y0, TP.z0], [TP.x1 - TP.x0, 0, 0], [0, V, 0]);
            const shape = [...bot(TP.x0, TP.x1).map(([x, y]) => [(x - TP.x0) / (TP.x1 - TP.x0), (y - y0) / V]), [1, 1], [0, 1]];
            concrete(g, c, uq, TP.x1 - TP.x0, V, tu, 'tpup', c.scaleAt([TP.x0 + 0.6, 8, TP.z0]), { shape, foot: false });
            // the bearing shelf under the truss's end, and the water's old mark on it
            line(g, c, [TP.x0 - 0.05, TP.top, TP.z0 - 0.05], [TP.x1 + 0.05, TP.top, TP.z0 - 0.05], tone(tu, 0.05), clamp(s * 0.08, 1, 8), { taper: false });
            poly(g, c.poly([[TP.x0, 4.6, TP.z0 - 0.01], [TP.x1, 4.6, TP.z0 - 0.01], [TP.x1, 5.4, TP.z0 - 0.01], [TP.x0, 5.4, TP.z0 - 0.01]]), tone(tu, -0.06, 0.05), 0.5);
        }
        // the deck's face over the path, from below: its soffit's edge and the drip groove
        const fq = map(c, [XA, AB.top, near], [X1 - XA, 0, 0], [0, RAIL.y + 1 - AB.top, 0]), fc = conc([-28, 12, near], [0, 0, -1]);
        if (sees(c, [-28, 12, near], [0, 0, -1])) concrete(g, c, fq, X1 - XA, RAIL.y + 1 - AB.top, fc, 'deckface', c.scaleAt([-28, 12, near]), { foot: false, long: 0.8 });
        line(g, c, [XA, AB.top - 0.02, near + 0.05], [X1, AB.top - 0.02, near + 0.05], tone(fc, 0.06), clamp(s * 0.02, 0.8, 3), { taper: false });
        // the portal that carries the span over the crest's river edge: two columns under the
        // girders and the crosshead between them, under the deck
        const pc2 = lit(c, pc('#9aa7b4'), [-0.7, 0, -0.7], [AB.x, 9, AB.z0]);
        const colm = (z0, z1, key) => {
            const ln = [-1, 0, 0], up = [0, 0, -1];
            if (sees(c, [AB.x, 9, (z0 + z1) / 2], ln)) {
                const y0 = slopeY(AB.x) - 0.1, V = AB.top - 0.75 - y0;
                concrete(g, c, map(c, [AB.x, y0, z1], [0, 0, z0 - z1], [0, V, 0]), z1 - z0, V, conc([AB.x, 9, z0], ln), key + 'l', c.scaleAt([AB.x, 9, z0]), { foot: false });
            }
            if (sees(c, [(AB.x + AB.x1) / 2, 9, z0], up)) {
                const y0 = slopeY(AB.x1) - 0.2, V = AB.top - 0.75 - y0, q = map(c, [AB.x, y0, z0], [AB.x1 - AB.x, 0, 0], [0, V, 0]);
                const shape = [...bot(AB.x, AB.x1, 4).map(([x, y]) => [(x - AB.x) / (AB.x1 - AB.x), (y + 0.2 - y0) / V]), [1, 1], [0, 1]];
                concrete(g, c, q, AB.x1 - AB.x, V, conc([AB.x + 0.45, 9, z0], up), key + 'u', c.scaleAt([AB.x + 0.45, 9, z0]), { shape, foot: false });
                line(g, c, [AB.x, slopeY(AB.x), z0], [AB.x, AB.top - 0.75, z0], tone(conc([AB.x, 9, z0], [-0.7, 0, -0.7]), 0.03), clamp(s * 0.03, 1, 4), { taper: false, alpha: 0.6 });
            }
        };
        colm(AB.z2, AB.z3, 'pdn');
        // the crosshead: its landward face and its end, under the deck
        const hy0 = AB.top - 0.75;
        if (sees(c, [AB.x, hy0 + 0.3, 150], [-1, 0, 0])) concrete(g, c, map(c, [AB.x, hy0, far], [0, 0, near - far], [0, 0.75, 0]), far - near, 0.75, conc([AB.x, hy0, 150], [-1, 0, 0]), 'head', c.scaleAt([AB.x, hy0, 150]), { foot: false });
        poly(g, c.poly([[AB.x, hy0, near], [AB.x1, hy0, near], [AB.x1, AB.top, near], [AB.x, AB.top, near]]), conc([AB.x + 0.45, hy0, near], [0, 0, -1]));
        poly(g, c.poly([[AB.x, hy0, near], [AB.x1, hy0, near], [AB.x1, hy0, far], [AB.x, hy0, far]]), tone(conc([AB.x, hy0, 150], [0, -1, 0]), -0.04, 0.03));
        // the cable trough along the deck's edge, its brackets
        line(g, c, [XA, AB.top - 0.25, near + 0.35], [AB.x, AB.top - 0.25, near + 0.35], tone(pc2, -0.05), clamp(s * 0.12, 1, 10), { taper: false });
        for (let x = XA + 1; x < AB.x; x += 2) line(g, c, [x, AB.top, near + 0.35], [x, AB.top - 0.25, near + 0.35], tone(pc2, -0.12), clamp(s * 0.03, 0.8, 3), { taper: false });
        colm(AB.z0, AB.z1, 'pup');
        // on the near column's face: the patch where something sprayed was painted out, a notice,
        // the drain pipe from the deck down its far edge with its brackets
        const up = [0, 0, -1], fc2 = conc([AB.x + 0.45, 9, AB.z0], up), sl = c.scaleAt([AB.x + 0.45, 9, AB.z0]);
        if (sees(c, [AB.x + 0.45, 9, AB.z0], up) && sl > 14) {
            const gq = map(c, [AB.x + 0.06, CREST.y + 0.7, AB.z0 - 0.01], [0.8, 0, 0], [0, 1.3, 0]);
            poly(g, rect(gq, 0, 1, 0, 1), tone(fc2, -0.035, 0.03), 0.85);
            poly(g, rect(gq, 0.1, 0.75, 0.2, 0.8), tone(fc2, -0.06, 0.05), 0.45);
            const nq = map(c, [AB.x + 0.2, CREST.y + 1.55, AB.z0 - 0.02], [0.5, 0, 0], [0, 0.36, 0]);
            poly(g, rect(nq, 0, 1, 0, 1), lit(c, pc('#f1ece2'), up, [AB.x + 0.45, 9, AB.z0]));
            poly(g, rect(nq, 0, 1, 0.74, 1), lit(c, T.sign[0], up, [AB.x + 0.45, 9, AB.z0]));
            for (const v of [0.56, 0.4, 0.24]) rule(g, nq(0.1, v), nq(v === 0.24 ? 0.6 : 0.9, v), lit(c, T.ink, up, [AB.x + 0.45, 9, AB.z0]), clamp(sl * 0.012, 0.8, 2.4), { alpha: 0.7 });
            for (const [u, v] of [[0.05, 0.94], [0.95, 0.94], [0.05, 0.06], [0.95, 0.06]]) { const m = nq(u, v); P.dab(g, m[0], m[1], 1.6, 1.6, 0, T.ink); }
            line(g, c, [AB.x1 - 0.12, AB.top, AB.z0 - 0.14], [AB.x1 - 0.12, slopeY(AB.x1 - 0.12) + 0.3, AB.z0 - 0.14], pc2, clamp(sl * 0.1, 1.2, 14), { taper: false });
            for (const y of [8.2, 9.6]) line(g, c, [AB.x1 - 0.12, y, AB.z0], [AB.x1 - 0.12, y, AB.z0 - 0.2], tone(pc2, -0.12), clamp(sl * 0.04, 1, 6), { taper: false });
            const m = c.pt([AB.x1 - 0.12, slopeY(AB.x1 - 0.12) + 0.3, AB.z0 - 0.14]);
            P.dab(g, m[0], m[1] + sl * 0.03, sl * 0.12, sl * 0.04, 0, tone(fc2, -0.1, 0.06), { alpha: 0.6 });   // the wet under its mouth
        }
        // the slope's grass round the columns' feet
        const gcol = lit(c, T.grass, [-0.78, 0.62, 0], [-24, 6, AB.z0]), rr = P.rng('abgrass');
        for (const z of [AB.z0 - 0.05, AB.z2 - 0.05]) for (let k = 0; k < 70; k++) {
            const x = lerp(AB.x - 0.1, AB.x1 + 0.3, rr()), p3 = [x, slopeY(x) + 0.02, z - rr() * 0.4], qq = c.pt(p3), sc = c.scaleAt(p3), h = sc * (0.1 + rr() * 0.3), ln = (rr() - 0.4) * h * 0.6, kk = rr();
            if (c.depth(p3) < 0.5 || sc < 8) continue;
            P.stroke(g, [[qq[0], qq[1]], [qq[0] + ln * 0.4, qq[1] - h * 0.6], [qq[0] + ln, qq[1] - h]], clamp(sc * 0.025, 1, 5), kk < 0.4 ? tone(gcol, -0.1, 0.06) : kk < 0.85 ? gcol : tone(gcol, 0.08), { t0: 1, t1: 0.1, alpha: 0.95, seed: k });
        }
    }
    // THE DRINKS MACHINE, our own (no maker's name on it): a white cabinet in a deep blue surround,
    // a lit header, the window with two rows of sample cans each over its price and its button,
    // a lit poster of the cider below on the left, the coin unit on the right, the tray at the
    // bottom behind its smoked flap (drawn live: o.can), the coin return cup, the kick plate.
    // u: 0…1 across its front from its left (x0) to its right (x1); v: metres up from its foot.
    const VM = { body: pc('#e9eef1'), blue: pc('#2d62a6'), navy: pc('#1f3f73'), steel: pc('#aeb8c2'), dark: pc('#2a3040'), led: pc('#ff5a48'), green: pc('#7de4b0') };
    const CANS = [
        { body: '#6cc3ea', band: '#f6f8fa', mark: '#1f3f73', name: 'サイダー' },   // the cider: sky blue, a white wave, navy letters
        { body: '#8a5a44', band: '#efe0c8', mark: '#2a1e18', name: 'コーヒー' },
        { body: '#3f8f5f', band: '#f2f4ea', mark: '#1e4a30', name: 'オチャ' },
        { body: '#f2a03c', band: '#fff4d6', mark: '#b2401c', name: 'オレンジ' },
        { body: '#f4f4f0', band: '#3d7fc4', mark: '#1f3f73', name: 'スポーツ' },
        { body: '#d9c2a2', band: '#7a4a7a', mark: '#4a2a4a', name: 'ミルクティー' },
        { body: '#7a4a8c', band: '#f0e6f4', mark: '#3a1f48', name: 'グレープ' },
        { body: '#d94a3c', band: '#f6f0e6', mark: '#5a1a14', name: 'ソーダ' },
    ].map((k) => ({ ...k, body: pc(k.body), band: pc(k.band), mark: pc(k.mark) }));
    const ROWS = [{ v0: 1.395, cans: [0, 1, 2, 3, 4, 5, 6, 7], price: ['120', '120', '110', '120', '120', '120', '120', '120'] }, { v0: 1.095, cans: [1, 0, 4, 2, 5, 3, 7, 6], price: ['120', '120', '120', '110', '120', '120', '120', '120'] }];
    // a sample can standing, in a box w × h on the screen at (x, y) (its foot's middle)
    function sampleCan(g, x, y, w, h, k, lift = 0) {
        const K = CANS[k], body = K.body, band = K.band, rim = pc('#dfe4ea');
        poly(g, [[x - w / 2, y], [x + w / 2, y], [x + w / 2, y - h], [x - w / 2, y - h]], body);
        if (k === 0) { P.stroke(g, [[x - w / 2, y - h * 0.42], [x, y - h * 0.5], [x + w / 2, y - h * 0.38]], h * 0.2, band, { t0: 0, t1: 0, seed: 3 }); }
        else poly(g, [[x - w / 2, y - h * 0.34], [x + w / 2, y - h * 0.34], [x + w / 2, y - h * 0.56], [x - w / 2, y - h * 0.56]], band);
        poly(g, [[x - w * 0.3, y - h * 0.4], [x + w * 0.3, y - h * 0.4], [x + w * 0.3, y - h * 0.5], [x - w * 0.3, y - h * 0.5]], K.mark, 0.85);
        if (w > 18) P.letter(g, K.name.slice(0, 3), (i) => ({ o: [x - w * 0.36 + i * w * 0.24, y - h * 0.53], u: [w * 0.2, 0], v: [0, h * 0.11] }), { col: k === 4 ? band : pc('#f6f8fa'), w: clamp(w * 0.03, 0.5, 1.4) });
        poly(g, [[x - w / 2, y - h], [x + w / 2, y - h], [x + w * 0.44, y - h - h * 0.06], [x - w * 0.44, y - h - h * 0.06]], rim);
        poly(g, [[x - w / 2, y], [x + w / 2, y], [x + w * 0.45, y + h * 0.03], [x - w * 0.45, y + h * 0.03]], tone(rim, -0.1));
        poly(g, [[x - w / 2, y], [x - w * 0.3, y], [x - w * 0.3, y - h], [x - w / 2, y - h]], tone(body, -0.1, 0.06), 0.55);    // round: its side away from the tube
        poly(g, [[x + w * 0.12, y], [x + w * 0.24, y], [x + w * 0.24, y - h], [x + w * 0.12, y - h]], pc('#ffffff'), 0.35 + lift);   // the tube's highlight down it
    }
    function machine(g, c) {
        const M = MACH, y = M.y, ctr = [(M.x0 + M.x1) / 2, y + 1, M.z];
        if (c.depth(ctr) < 0.2) return;
        const s = c.scaleAt([ctr[0], y + 0.9, M.z]), W1 = M.x1 - M.x0, fn = [0, 0, -1];
        const q = map(c, [M.x0, y, M.z], [W1, 0, 0], [0, 1, 0]);   // u across, v metres up
        const lw = clamp(s * 0.004, 0.6, 3), body = lit(c, VM.body, fn, ctr), blue = lit(c, VM.blue, fn, ctr), navy = lit(c, VM.navy, fn, ctr), dark = lit(c, VM.dark, fn, ctr);
        const R = (u0, u1, v0, v1) => rect(q, u0, u1, v0, v1);
        // its left side (from where we stand on the path we see it): white, a blue band, louvres, stickers
        if (sees(c, [M.x0, y + 1, M.z + M.d / 2], [-1, 0, 0])) {
            const sq = map(c, [M.x0, y, M.z + M.d], [0, 0, -M.d], [0, 1, 0]), sd = lit(c, VM.body, [-1, 0, 0], [M.x0, y + 1, M.z + 0.3]), ss = c.scaleAt([M.x0, y + 1, M.z + 0.3]);
            poly(g, rect(sq, 0, 1, 0, M.h), sd);
            poly(g, rect(sq, 0, 1, 1.02, 1.16), lit(c, VM.blue, [-1, 0, 0], [M.x0, y + 1, M.z]));
            poly(g, rect(sq, 0, 1, 0, 0.08), lit(c, VM.dark, [-1, 0, 0], [M.x0, y + 0.1, M.z]));
            if (ss > 30) {
                for (let k = 0; k < 7; k++) rule(g, sq(0.15, 0.16 + k * 0.035), sq(0.6, 0.16 + k * 0.035), tone(sd, -0.14, 0.08), clamp(ss * 0.006, 0.7, 2.4));   // the louvres
                poly(g, rect(sq, 0.68, 0.86, 1.3, 1.44), lit(c, pc('#f3d36a'), [-1, 0, 0], [M.x0, y + 1.4, M.z]));                             // a caution sticker
                rule(g, sq(0.7, 1.4), sq(0.84, 1.4), lit(c, T.ink, [-1, 0, 0], [M.x0, y + 1.4, M.z]), 1, { alpha: 0.7 });
                poly(g, rect(sq, 0.1, 0.34, 0.66, 0.78), lit(c, pc('#f6f6f2'), [-1, 0, 0], [M.x0, y + 0.7, M.z]));                           // the operator's plate
                for (const v of [0.75, 0.72, 0.69]) rule(g, sq(0.13, v), sq(0.31, v), lit(c, T.ink, [-1, 0, 0], [M.x0, y + 0.7, M.z]), 0.8, { alpha: 0.6 });
                const rr = P.rng('mside');
                for (let k = 0; k < 9; k++) { const u = rr(), v = rr() * 0.5; P.dab(g, ...sq(u, v), ss * (0.02 + rr() * 0.05), ss * 0.012, 0, tone(sd, -0.12, 0.08), { alpha: 0.5, seed: k }); }   // scuffs low down
                for (let k = 0; k < 4; k++) { const u = 0.1 + rr() * 0.8; poly(g, rect(sq, u, u + 0.01, 0.1, 0.1 + 0.3 + rr() * 0.6), tone(sd, -0.06, 0.05), 0.4); }   // rust from the foot up
            }
            rule(g, sq(1, 0), sq(1, M.h), tone(sd, 0.06), clamp(ss * 0.006, 0.8, 3), { taper: false });
        }
        // the front: the surround, the panels
        poly(g, R(0, 1, 0, M.h), blue);
        poly(g, R(0, 1, 0, 0.08), dark);                                                                // the kick plate
        poly(g, R(0.035, 0.965, 0.995, 1.6), mix(VENDL, VM.body, 0.2));                                   // the window's back, lit by its tube
        poly(g, R(0.035, 0.965, 1.64, 1.8), VENDL);                                                       // the header, lit
        poly(g, R(0.035, 0.965, 0.62, 0.97), body);                                                       // the lower panel
        // the header: a blue wave across its foot, the word over it
        P.stroke(g, [q(0.035, 1.665), q(0.3, 1.69), q(0.6, 1.66), q(0.965, 1.685)], s * 0.03, mix(VM.blue, VENDL, 0.15), { t0: 0, t1: 0, seed: 21 });
        if (s > 60) P.letter(g, 'ドリンク', (i) => { const o = q(0.27 + i * 0.12, 1.785), e = q(0.27 + i * 0.12 + 0.1, 1.785), d = q(0.27 + i * 0.12, 1.7); return { o, u: [e[0] - o[0], e[1] - o[1]], v: [d[0] - o[0], d[1] - o[1]] }; }, { col: VM.navy, w: clamp(s * 0.009, 1, 3.4) });
        // the window: two rows of samples on their shelves, each with its price and its button
        // (the window's back is brightest under the tube at its top, a little greyer down each row)
        if (s > 40) for (const row of ROWS) { const A = q(0.5, row.v0 + 0.2), B = q(0.5, row.v0 - 0.08), gr = g.createLinearGradient(A[0], A[1], B[0], B[1]); gr.addColorStop(0, css(VENDL, 0)); gr.addColorStop(1, css(tone(VENDL, -0.12, 0.04), 0.8)); g.save(); P.path(g, R(0.035, 0.965, row.v0 - 0.09, row.v0 + 0.2)); g.fillStyle = gr; g.fill(); g.restore(); }
        if (s > 40) poly(g, R(0.035, 0.965, 1.56, 1.6), tone(VM.body, -0.16, 0.05), 0.9);   // the tube's housing along the window's top
        for (const row of ROWS) {
            const shelf = row.v0 - 0.012, rail = tone(mix(VM.steel, VENDL, 0.25), -0.04, 0.03);
            poly(g, R(0.04, 0.96, shelf - 0.08, shelf), rail);                                        // the price rail
            rule(g, q(0.04, shelf), q(0.96, shelf), tone(rail, -0.2, 0.06), lw * 1.3, { taper: false });
            rule(g, q(0.04, shelf - 0.08), q(0.96, shelf - 0.08), tone(rail, -0.25, 0.06), lw * 1.3, { taper: false });
            row.cans.forEach((k, i) => {
                const um = 0.08 + i * 0.12, a = q(um, row.v0), sw = s * 0.064 * W1, sh = s * 0.124;
                if (s > 25) sampleCan(g, a[0], a[1], sw, sh, k); else poly(g, R(um - 0.03, um + 0.03, row.v0, row.v0 + 0.12), CANS[k].body);
                if (s > 40) {
                    poly(g, R(um - 0.045, um + 0.045, shelf - 0.042, shelf - 0.008), pc('#fbfbf6'));           // its price on a white tag
                    P.letter(g, row.price[i], (j) => { const o = q(um - 0.03 + j * 0.022, shelf - 0.012), e = q(um - 0.03 + j * 0.022 + 0.018, shelf - 0.012), d = q(um - 0.03 + j * 0.022, shelf - 0.038); return { o, u: [e[0] - o[0], e[1] - o[1]], v: [d[0] - o[0], d[1] - o[1]] }; }, { col: pc('#d8362e'), w: clamp(s * 0.0035, 0.6, 1.8) });
                    poly(g, R(um - 0.034, um + 0.034, shelf - 0.074, shelf - 0.046), tone(rail, -0.22, 0.06));   // the button's surround
                    poly(g, R(um - 0.028, um + 0.028, shelf - 0.07, shelf - 0.05), (row.v0 > 1.3 && i === 6) ? pc('#ff6a5c') : tgt('#8fb8c8'));   // the button (one sold out: its red lamp)
                    rule(g, q(um - 0.028, shelf - 0.05), q(um + 0.028, shelf - 0.05), VENDL, Math.max(0.6, lw * 0.6), { alpha: 0.8 });
                } else poly(g, R(um - 0.03, um + 0.03, shelf - 0.07, shelf - 0.05), pc('#d9f2ff'));
            });
        }
        // the glass over it: its frame, the tube's light lying across it in two long smears
        for (const [u0, u1] of [[0.1, 0.3], [0.52, 0.6]]) poly(g, [q(u0, 0.995), q(u0 + 0.06, 0.995), q(u1 + 0.06, 1.6), q(u1, 1.6)], pc('#ffffff'), 0.13);
        for (const [a, b] of [[[0.035, 0.995], [0.965, 0.995]], [[0.965, 0.995], [0.965, 1.6]], [[0.965, 1.6], [0.035, 1.6]], [[0.035, 1.6], [0.035, 0.995]]]) rule(g, q(...a), q(...b), tone(blue, -0.1, 0.06), clamp(s * 0.012, 1, 5), { taper: false });
        rule(g, q(0.035, 1.64), q(0.965, 1.64), tone(blue, -0.12, 0.06), clamp(s * 0.008, 0.8, 4), { taper: false });
        // the lower panel: the cider's poster lit from behind, the coin unit
        poly(g, R(0.06, 0.55, 0.65, 0.95), mix(pc('#bfe7f7'), VENDL, 0.25));
        if (s > 30) {
            const a = q(0.2, 0.68), sw = s * 0.12, sh = s * 0.23;
            P.dab(g, ...q(0.2, 0.8), sw * 1.3, sh * 0.9, 0, pc('#ffffff'), { alpha: 0.5, seed: 4 });
            sampleCan(g, a[0], a[1], sw, sh, 0, 0.2);
            const rr = P.rng('fizz');
            for (let k = 0; k < 14; k++) { const m = q(0.08 + rr() * 0.45, 0.66 + rr() * 0.28), rad = s * (0.004 + rr() * 0.01); P.dab(g, m[0], m[1], rad * 2, rad * 2, 0, pc('#ffffff'), { alpha: 0.75, seed: k }); }
            if (s > 60) P.letter(g, 'サイダー', (i) => { const o = q(0.33, 0.93 - i * 0.06), e = q(0.39, 0.93 - i * 0.06), d = q(0.33, 0.88 - i * 0.06); return { o, u: [e[0] - o[0], e[1] - o[1]], v: [d[0] - o[0], d[1] - o[1]] }; }, { col: VM.navy, w: clamp(s * 0.006, 0.8, 2.4), vertical: true });
        }
        const st = lit(c, VM.steel, fn, ctr);
        poly(g, R(0.6, 0.94, 0.65, 0.95), st);
        if (s > 25) {
            poly(g, R(0.83, 0.85, 0.84, 0.92), dark);                                                 // the coin slot
            poly(g, R(0.81, 0.87, 0.835, 0.925), tone(st, 0.08), 0.6);
            poly(g, R(0.83, 0.85, 0.84, 0.92), dark);
            poly(g, R(0.64, 0.79, 0.86, 0.9), pc('#160c0c'));                                         // the display: what has been put in
            if (s > 80) P.letter(g, '0', { o: q(0.765, 0.895), u: [s * 0.012 * W1, 0], v: [0, s * 0.03] }, { col: VM.led, w: clamp(s * 0.003, 0.6, 1.6) });
            poly(g, R(0.64, 0.8, 0.74, 0.78), dark);                                                  // the bill slot, its green lamp
            poly(g, R(0.645, 0.795, 0.755, 0.765), VM.green, 0.8);
            P.dab(g, ...q(0.88, 0.7), s * 0.025, s * 0.025, 0, tone(st, 0.1));                         // the return lever
            P.dab(g, ...q(0.88, 0.7), s * 0.016, s * 0.016, 0, tone(st, -0.08, 0.06));
        }
        // the tray's opening and its insides (the flap is drawn live over it), the coin return cup
        poly(g, R(0.42, 0.94, 0.085, 0.4), tone(blue, 0.04));                                           // its bezel
        poly(g, R(0.44, 0.92, 0.1, 0.38), lit(c, VM.dark, fn, ctr));
        poly(g, R(0.44, 0.92, 0.1, 0.17), lit(c, VM.steel, [0, 0.8, -0.6], ctr));                        // the floor it lands on, sloping down to us
        if (s > 120) for (let k = 1; k < 9; k++) rule(g, q(0.44 + k * 0.053, 0.1), q(0.44 + k * 0.053, 0.168), tone(lit(c, VM.steel, [0, 0.8, -0.6], ctr), -0.1, 0.05), Math.max(0.7, s * 0.002), { alpha: 0.7 });   // its ribs
        rule(g, q(0.44, 0.38), q(0.92, 0.38), tone(blue, 0.1), clamp(s * 0.006, 0.8, 3), { taper: false });   // the hinge's bar
        poly(g, R(0.08, 0.2, 0.28, 0.37), tone(blue, 0.05));
        poly(g, R(0.09, 0.19, 0.29, 0.345), lit(c, VM.dark, fn, ctr));
        if (s > 120) poly(g, R(0.09, 0.19, 0.29, 0.3), lit(c, VM.steel, [0, 1, 0], ctr));
        // at arm's length (the tray's insert): the light falling off down the panel away from the
        // window and the poster, its wear (scratches, the shoes' scuffs along its foot), the label
        // over the tray, a sticker, the kick plate's vents and its feet, the dark under it
        if (s > 300) {
            const shade = (pts, v0, v1, a0, a1) => { const A = q(0.5, v0), B = q(0.5, v1), gr = g.createLinearGradient(A[0], A[1], B[0], B[1]); gr.addColorStop(0, css(VM.dark, a0)); gr.addColorStop(1, css(VM.dark, a1)); g.save(); P.path(g, pts); g.fillStyle = gr; g.fill(); g.restore(); };
            // (the window's and the poster's light runs down the panel from above and dies out at its foot)
            { const A = q(0.5, 0.64), B = q(0.5, 0.08), gr = g.createLinearGradient(A[0], A[1], B[0], B[1]), hi = mix(blue, mul(mix(VM.blue, VENDC, 0.3), 0.85), 0.75);
              gr.addColorStop(0, css(hi)); gr.addColorStop(0.55, css(mix(hi, blue, 0.6))); gr.addColorStop(1, css(blue));
              g.save(); P.path(g, R(0.0, 1, 0.08, 0.64)); g.fillStyle = gr; g.fill(); g.restore();
              const cup = R(0.08, 0.2, 0.28, 0.37), tr = R(0.42, 0.94, 0.085, 0.4);
              poly(g, cup, tone(mix(hi, blue, 0.5), 0.05)); poly(g, R(0.09, 0.19, 0.29, 0.345), lit(c, VM.dark, fn, ctr)); poly(g, R(0.09, 0.19, 0.29, 0.3), mix(lit(c, VM.steel, [0, 1, 0], ctr), VENDC, 0.3));
              poly(g, tr, tone(mix(hi, blue, 0.45), 0.06)); poly(g, R(0.44, 0.92, 0.1, 0.38), lit(c, VM.dark, fn, ctr));
              // inside it, in depth: its floor sloping down to us with its ribs, its walls, its back
              // (the light that gets in from above falls on the floor's back half)
              const X0 = M.x0 + 0.44 * W1, X1 = M.x0 + 0.92 * W1, Zb = M.z + 0.24, fl = mix(lit(c, VM.steel, [0, 1, 0], ctr), VENDC, 0.12), wl = tone(lit(c, VM.dark, fn, ctr), 0.04);
              g.save(); P.path(g, R(0.44, 0.92, 0.1, 0.38)); g.clip();
              poly(g, c.poly([[X0, y + 0.38, Zb], [X1, y + 0.38, Zb], [X1, y + 0.13, Zb], [X0, y + 0.13, Zb]]), tone(wl, -0.05, 0.03));
              for (const [xa, xb] of [[X0, X0], [X1, X1]]) poly(g, c.poly([[xa, y + 0.1, M.z], [xb, y + 0.13, Zb], [xb, y + 0.38, Zb], [xa, y + 0.38, M.z]]), wl);
              poly(g, c.poly([[X0, y + 0.1, M.z], [X1, y + 0.1, M.z], [X1, y + 0.13, Zb], [X0, y + 0.13, Zb]]), fl);
              for (let k = 1; k < 10; k++) { const x = lerp(X0, X1, k / 10); line(g, c, [x, y + 0.101, M.z], [x, y + 0.131, Zb], tone(fl, -0.12, 0.05), Math.max(0.8, s * 0.0025), { taper: false, alpha: 0.75 }); line(g, c, [x + 0.006, y + 0.102, M.z], [x + 0.006, y + 0.132, Zb], tone(fl, 0.06), Math.max(0.6, s * 0.0012), { taper: false, alpha: 0.6 }); }
              const lp = c.poly([[X0, y + 0.115, M.z + 0.1], [X1, y + 0.115, M.z + 0.1], [X1, y + 0.13, Zb], [X0, y + 0.13, Zb]]);
              if (lp.length > 2) { P.path(g, lp); g.fillStyle = css(VENDL, 0.12); g.fill(); }
              g.restore();
              rule(g, q(0.42, 0.4), q(0.94, 0.4), tone(hi, 0.08), Math.max(1, s * 0.003), { taper: false, alpha: 0.8 });
              rule(g, q(0.42, 0.085), q(0.94, 0.085), tone(blue, -0.1, 0.05), Math.max(1, s * 0.003), { taper: false, alpha: 0.8 }); }
            const rr = P.rng('mclose'), lw2 = Math.max(0.8, s * 0.0016);
            for (let k = 0; k < 40; k++) {
                const u = rr(), v = 0.1 + rr() * 0.5, du = (rr() - 0.5) * 0.08, dv = (rr() - 0.5) * 0.025, lt = rr() < 0.55;
                if (u > 0.4 && u < 0.96 && v < 0.43) continue;
                rule(g, q(u, v), q(u + du, v + dv), lt ? tone(blue, 0.12, -0.03) : tone(blue, -0.14, 0.06), lw2 * (lt ? 0.8 : 1.2), { alpha: 0.55, seed: k });
            }
            for (let k = 0; k < 9; k++) { const u = 0.03 + rr() * 0.94, v = 0.085 + rr() * 0.05; if (u > 0.4 && u < 0.96) continue; P.dab(g, ...q(u, v), s * (0.012 + rr() * 0.03), s * (0.004 + rr() * 0.004), (rr() - 0.5) * 0.3, tone(blue, -0.2, 0.08), { alpha: 0.5, seed: k + 40 }); }
            for (let k = 0; k < 5; k++) { const u = 0.04 + rr() * 0.9, v = 0.4 + rr() * 0.18; P.dab(g, ...q(u, v), s * 0.006, s * 0.006, 0, tone(blue, -0.22, 0.1), { alpha: 0.7, seed: k + 60 }); P.dab(g, ...q(u, v - 0.003), s * 0.004, s * 0.003, 0, tone(blue, 0.12), { alpha: 0.5, seed: k + 70 }); }   // chips to the metal
            // the label over the tray: white letters on navy
            poly(g, R(0.57, 0.81, 0.418, 0.468), lit(c, VM.navy, fn, ctr));
            rule(g, q(0.57, 0.468), q(0.81, 0.468), tone(lit(c, VM.navy, fn, ctr), 0.1), lw2, { taper: false, alpha: 0.7 });
            P.letter(g, 'トリダシ', (i) => { const o = q(0.588 + i * 0.054, 0.46), e = q(0.588 + i * 0.054 + 0.042, 0.46), d = q(0.588 + i * 0.054, 0.426); return { o, u: [e[0] - o[0], e[1] - o[1]], v: [d[0] - o[0], d[1] - o[1]] }; }, { col: mix(lit(c, pc('#eef0ea'), fn, ctr), pc('#eef0ea'), 0.6), w: clamp(s * 0.0024, 1, 3) });
            // a sticker the operator left: a white card with a red bar and a few lines, its corner lifting
            const sk = lit(c, pc('#efece2'), fn, ctr);
            poly(g, [q(0.06, 0.47), q(0.3, 0.47), q(0.3, 0.56), q(0.075, 0.56), q(0.06, 0.545)], sk);
            poly(g, R(0.06, 0.3, 0.535, 0.56), lit(c, pc('#c8443a'), fn, ctr), 0.95);
            P.letter(g, 'コショウ', (i) => { const o = q(0.08 + i * 0.045, 0.557), e = q(0.08 + i * 0.045 + 0.034, 0.557), d = q(0.08 + i * 0.045, 0.538); return { o, u: [e[0] - o[0], e[1] - o[1]], v: [d[0] - o[0], d[1] - o[1]] }; }, { col: sk, w: clamp(s * 0.0014, 0.8, 2) });
            for (const v of [0.515, 0.497, 0.479]) rule(g, q(0.08, v), q(v === 0.479 ? 0.2 : 0.28, v), lit(c, T.ink, fn, ctr), lw2 * 0.8, { alpha: 0.6 });
            poly(g, [q(0.06, 0.545), q(0.075, 0.56), q(0.07, 0.548)], tone(sk, -0.15, 0.06));
            // the kick plate: its vents, its feet, the dark under the machine
            const kp = lit(c, VM.dark, fn, ctr);
            for (let k = 0; k < 9; k++) { const u = 0.12 + k * 0.085; poly(g, R(u, u + 0.055, 0.025, 0.05), tone(kp, -0.1, 0.05)); rule(g, q(u, 0.025), q(u + 0.055, 0.025), tone(kp, 0.08), lw2 * 0.7, { taper: false }); }
            rule(g, q(0, 0.08), q(1, 0.08), tone(kp, 0.1), lw2 * 1.4, { taper: false });
            for (const u of [0.03, 0.97]) poly(g, R(u - 0.025, u + 0.025, -0.01, 0.012), tone(lit(c, VM.steel, fn, ctr), -0.2, 0.05));
            // the tray's insides: the back wall dark, the light that gets in along the top, the ribbed floor
            const ins = lit(c, VM.dark, fn, ctr);
            poly(g, R(0.44, 0.92, 0.22, 0.38), tone(ins, -0.08, 0.04));
            const B1 = q(0.5, 0.38), B2 = q(0.5, 0.22), gr = g.createLinearGradient(B1[0], B1[1], B2[0], B2[1]);
            gr.addColorStop(0, css(VENDL, 0.22)); gr.addColorStop(1, css(VENDL, 0));
            g.save(); P.path(g, R(0.44, 0.92, 0.22, 0.38)); g.fillStyle = gr; g.fill(); g.restore();
            for (const u of [0.44, 0.92]) poly(g, [q(u, 0.1), q(u + (u < 0.5 ? 0.03 : -0.03), 0.14), q(u + (u < 0.5 ? 0.03 : -0.03), 0.36), q(u, 0.38)], tone(ins, 0.05), 0.9);   // its side walls going in
        }
        // its edges and its feet, the dirt along its foot
        for (const u of [0, 1]) rule(g, q(u, 0), q(u, M.h), tone(blue, -0.08, 0.05), clamp(s * 0.006, 0.8, 3), { taper: false });
        rule(g, q(0, M.h), q(1, M.h), tone(blue, 0.08), clamp(s * 0.008, 0.8, 3.5), { taper: false });
        if (s > 60) { const rr = P.rng('mfoot'); for (let k = 0; k < 10; k++) { const u = rr(); P.dab(g, ...q(u, 0.02 + rr() * 0.04), s * (0.01 + rr() * 0.03), s * 0.006, 0, tone(dark, 0.08), { alpha: 0.5, seed: k }); } }
    }
    // the bin for empty cans beside it: a blue box with a round mouth and its word
    function canBin(g, c) {
        const p = [-27.38, CREST.y, MACH.z + 0.2], s = c.scaleAt(p);
        if (c.depth(p) < 0.3 || !inFrame(c, p, 200)) return;
        const col = pc('#4f86c4');
        solid(g, c, p, 0.46, 0.4, 0.82, col, (q, n, ss) => {
            if (n[2] >= 0 || ss < 20) return;
            poly(g, rect(q, 0.08, 0.92, 0.42, 0.7), lit(c, pc('#f4f2ec'), n, p));
            P.letter(g, 'アキカン', (i) => { const o = q(0.13 + i * 0.2, 0.66), e = q(0.13 + i * 0.2 + 0.16, 0.66), d = q(0.13 + i * 0.2, 0.47); return { o, u: [e[0] - o[0], e[1] - o[1]], v: [d[0] - o[0], d[1] - o[1]] }; }, { col: lit(c, VM.navy, n, p), w: clamp(ss * 0.004, 0.7, 2) });
            const m = q(0.5, 0.86); P.dab(g, m[0], m[1], ss * 0.09, ss * 0.06, 0, lit(c, VM.dark, n, p)); P.dab(g, m[0], m[1] - ss * 0.01, ss * 0.11, ss * 0.075, 0, lit(c, tone(col, 0.1), n, p), { alpha: 0.4 });
            const rr = P.rng('bin'); for (let k = 0; k < 6; k++) { const u = rr(); poly(g, rect(q, u, u + 0.03, 0, 0.1 + rr() * 0.25), lit(c, tone(col, -0.15, 0.06), n, p), 0.5); }
        });
        // two cans that did not go in, lying on the path
        for (const [dx, dz, k, a] of [[0.38, -0.35, 1, 0.4], [0.2, -0.6, 3, -1.1]]) {
            const m = [p[0] + dx, CREST.y + 0.033, p[2] + dz], q = c.pt(m), sc = c.scaleAt(m);
            if (c.depth(m) < 0.3 || sc < 4) continue;
            g.save(); g.translate(q[0], q[1]); g.rotate(a * 0.3);
            const cc = lit(c, CANS[k].body, [0, 1, 0], m);
            poly(g, [[-sc * 0.06, -sc * 0.033], [sc * 0.06, -sc * 0.033], [sc * 0.06, sc * 0.02], [-sc * 0.06, sc * 0.02]], cc);
            poly(g, [[-sc * 0.06, -sc * 0.012], [sc * 0.06, -sc * 0.012], [sc * 0.06, sc * 0.002], [-sc * 0.06, sc * 0.002]], lit(c, CANS[k].band, [0, 1, 0], m));
            P.dab(g, sc * 0.06, -sc * 0.006, sc * 0.012, sc * 0.03, 0, lit(c, pc('#cfd6de'), [1, 0, 0], m));
            g.restore();
        }
    }
    // what the machine's light does: a fan of it up the path, on the abutment beside it, on the
    // deck's face and underside over it, the halo round its header and window (lights pass)
    function machineLight(g, c) {
        if (!LIGHTS) return;
        const M = MACH, y = M.y, s = c.scaleAt([(M.x0 + M.x1) / 2, y + 1, M.z]);
        for (const [reach, sp, al] of [[4.6, 1.5, 0.08], [3.2, 1.0, 0.12], [2.1, 0.55, 0.18], [1.1, 0.25, 0.28]]) {
            const fanq = [[M.x0 + 0.05, y + 0.02, M.z - 0.02], [M.x1 - 0.02, y + 0.02, M.z - 0.02], [Math.min(-25.95, M.x1 + sp * 0.2), y + 0.02, M.z - reach], [M.x0 - sp, y + 0.02, M.z - reach]];
            wash(g, c, fanq, VENDC, al, clamp(reach * s * 0.07, 2, 70));
        }
        wash(g, c, [[AB.x, slopeY(AB.x) + 0.05, AB.z0 - 0.01], [AB.x1, slopeY(AB.x1), AB.z0 - 0.01], [AB.x1, 9.4, AB.z0 - 0.01], [AB.x, 9.9, AB.z0 - 0.01]], VENDC, 0.16, clamp(s * 0.25, 3, 80));
        // on the truss pier's face across from it, on the crosshead over it (falling away with distance)
        for (const [dz, al] of [[3.2, 0.06], [2.0, 0.08], [1.0, 0.1]]) wash(g, c, [[TP.x0 - 0.01, slopeY(TP.x0), TP.z0], [TP.x0 - 0.01, slopeY(TP.x0), TP.z0 + dz], [TP.x0 - 0.01, AB.top, TP.z0 + dz * 0.6], [TP.x0 - 0.01, AB.top, TP.z0]], VENDC, al, clamp(s * 0.4, 3, 90));
        wash(g, c, [[AB.x - 0.01, AB.top - 0.75, RAIL.z - RAIL.half], [AB.x - 0.01, AB.top - 0.75, RAIL.z - RAIL.half + 2.4], [AB.x - 0.01, AB.top, RAIL.z - RAIL.half + 1.6], [AB.x - 0.01, AB.top, RAIL.z - RAIL.half]], VENDC, 0.14, clamp(s * 0.2, 3, 60));
        wash(g, c, [[M.x0 - 0.8, AB.top - 0.01, M.z - 1.6], [AB.x + 0.3, AB.top - 0.01, M.z - 1.6], [AB.x + 0.3, AB.top - 0.01, M.z + 0.6], [M.x0 - 0.8, AB.top - 0.01, M.z + 0.6]], VENDC, 0.22, clamp(s * 0.35, 3, 90));
        wash(g, c, [[M.x0 - 1.2, AB.top, RAIL.z - RAIL.half - 0.01], [AB.x + 0.3, AB.top, RAIL.z - RAIL.half - 0.01], [AB.x + 0.3, AB.top + 1.1, RAIL.z - RAIL.half - 0.01], [M.x0 - 1.2, AB.top + 1.1, RAIL.z - RAIL.half - 0.01]], VENDC, 0.25, clamp(s * 0.3, 3, 90));
        const hq = c.pt([(M.x0 + M.x1) / 2, y + 1.72, M.z - 0.02]), wq = c.pt([(M.x0 + M.x1) / 2, y + 1.3, M.z - 0.02]);
        P.glow(g, hq[0], hq[1], s * 0.85, s * 0.3, VENDL, 0.45, 'screen');
        P.glow(g, wq[0], wq[1], s * 0.9, s * 0.55, VENDC, 0.25, 'screen');
        P.glow(g, wq[0], wq[1] + s * 0.2, s * 1.7, s * 1.25, VENDC, 0.16, 'screen');   // the air round it, lit
    }
    // the rail's last panels before the machine (drawn again over it: they stand nearer)
    function railEnd(g, c, z0 = 136) {
        const x = -(CREST.x0 + 0.25), pr = [x, CREST.y, 143], s = c.scaleAt(pr), col = airy(c, mix(T.frame, T.violet, 0.3), pr), ze = 144.2;
        if (c.depth(pr) < 0.2) return;
        for (const hh of [1, 0.55]) line(g, c, [x, CREST.y + hh, z0], [x, CREST.y + hh, ze], col, clamp(s * 0.06, 0.8, 9), { taper: false });
        for (let zz = Math.ceil(z0 / 2) * 2; zz < ze; zz += 2) line(g, c, [x, CREST.y, zz], [x, CREST.y + 1, zz], col, clamp(s * 0.07, 0.8, 10), { taper: false });
        line(g, c, [x, CREST.y, ze], [x, CREST.y + 1.05, ze], col, clamp(s * 0.1, 0.9, 14), { taper: false });
        if (s > 40) { const t = c.pt([x, CREST.y + 1.05, ze]); P.dab(g, t[0], t[1], s * 0.06, s * 0.03, 0, tone(col, 0.06)); }
    }
    function underViaduct(g, c) {
        abutment(g, c);
        // the crest and the bank's slope this side of the machine stand in front of the piers' feet
        if (c.eye[2] < MACH.z) levee(g, c, -1, -330 + 12 * Math.floor((Math.max(-330, c.eye[2] - 40) + 330) / 12), MACH.z - 0.15);
        if (VIEWS[c.view.name].near) pathNear(g, c, 143, 147.8);
        else if (c.dist([-27.7, 7.5, 145]) < 9) pathNear(g, c, 138.5, 147.8);
        machineLight(g, c);
        canBin(g, c);
        machine(g, c);
        railEnd(g, c);
    }
    // the near path at full size: its earth, the grit, the grass along its edges (the close views)
    function pathNear(g, c, z0, z1, x0 = -CREST.x1, x1 = -CREST.x0) {
        const r = P.rng('pathnear/' + c.view.name), up = [0, 1, 0];
        const inFrame = (c, p3, m) => { const q = c.pt(p3); return q[0] > -m && q[0] < W + m && q[1] > FY0 - m && q[1] < H + m; };   // (near: the town's own wants 6 m)
        for (let k = 0; k < 2400; k++) {
            const p3 = [lerp(x0, x1, r()), CREST.y + 0.005, lerp(z0, z1, r())];
            if (c.depth(p3) < 0.25 || !inFrame(c, p3, 40)) continue;
            const q = c.pt(p3), sc = c.scaleAt(p3), col = lit(c, T.earth, up, p3), kk = r();
            if (sc < 30) continue;
            if (kk < 0.6) P.dab(g, q[0], q[1], sc * (0.006 + r() * 0.012), sc * (0.004 + r() * 0.008), r() * 3, kk < 0.3 ? tone(col, -0.12, 0.06) : tone(col, 0.07), { alpha: 0.8, seed: k });   // grit and small stones
            else if (kk < 0.68) { P.dab(g, q[0], q[1], sc * 0.02, sc * 0.012, r() * 3, tone(col, 0.1), { seed: k }); P.dab(g, q[0] + sc * 0.004, q[1] + sc * 0.004, sc * 0.016, sc * 0.008, 0, tone(col, -0.12, 0.05), { alpha: 0.6, seed: k + 1 }); }
            else if (kk < 0.72) P.dab(g, q[0], q[1], sc * (0.03 + r() * 0.05), sc * 0.006, r() * 3, lit(c, mix(T.wood[0], T.leafDark, 0.4), up, p3), { alpha: 0.8, seed: k });   // a twig, a dry leaf
        }
        // the grass that creeps in from its edges
        for (const xe of [x0, x1]) for (let k = 0; k < 240; k++) {
            const zz = lerp(z0, z1, r()), p3 = [xe + (xe < -27 ? 1 : -1) * r() ** 2 * 0.5, CREST.y, zz];
            if (c.depth(p3) < 0.25 || !inFrame(c, p3, 40) || (zz > MACH.z - 0.7 && p3[0] > MACH.x0 - 0.3)) continue;
            const q = c.pt(p3), sc = c.scaleAt(p3), h = sc * (0.03 + r() * 0.12), ln = (r() - 0.5) * h * 0.8, kk = r();
            if (sc < 25) continue;
            P.stroke(g, [[q[0], q[1]], [q[0] + ln * 0.4, q[1] - h * 0.6], [q[0] + ln, q[1] - h]], clamp(sc * 0.006, 0.8, 4), lit(c, kk < 0.4 ? T.grassDark : kk < 0.85 ? T.grass : T.grassLit, [0.3, 0.8, 0], p3), { t0: 1, t1: 0.1, alpha: 0.9, seed: k });
        }
    }
    // ------------------------------------------------------------------ the night's water
    // The river black: the night sky turned over in it and deepened, darkest at our feet; long
    // dark troughs and the sky's faint crests; and, in the painting made with its lights, every
    // light that stands over the water lying in it as a column of short level dashes broken by the
    // ripples, longer towards us, only where there is water under them.
    function waterN(g, c) {
        const v = c.view, q = 6, y0 = v.cy - 2, top = Math.max(y0, FY0), w = Math.ceil((W + 80) / q), h = Math.ceil((H + 40 - top) / q);
        if (h < 2) return;
        const t = document.createElement('canvas');
        t.width = w;
        t.height = h;
        const tg = t.getContext('2d'), im = tg.createImageData(w, h), d = im.data;
        for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { const col = waterAt(c, -40 + (x + 0.5) * q, top + (y + 0.5) * q); d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255; }
        tg.putImageData(im, 0, 0);
        g.imageSmoothingEnabled = true;
        g.drawImage(t, -40, top, w * q, h * q);
        const r = P.rng('nwater/' + v.name), span = H - v.cy;
        for (let i = 0; i < 1300; i++) {
            const u = r() ** 1.9, Y = v.cy + 3 + u * span, X = r() * (W + 200) - 100, l = (6 + u * 170) * (0.4 + r()), wd = 0.8 + u * 6 * r(), col = waterAt(c, X, Y), k = r();
            P.stroke(g, [[X - l / 2, Y], [X, Y + (r() - 0.5) * wd], [X + l / 2, Y]], wd, k < 0.55 ? tone(col, -0.05, 0.06) : tone(col, 0.05, -0.02), { t0: 0.05, t1: 0.05, alpha: 0.45 + r() * 0.35, seed: i });
        }
        for (let i = 0; i < 140; i++) {
            const u = 0.3 + r() * 0.7, Y = v.cy + 3 + u * span, X = r() * (W + 200) - 100, l = (60 + u * 200) * (0.5 + r()), wd = 2 + u * 5, col = waterAt(c, X, Y);
            P.stroke(g, [[X - l / 2, Y + wd], [X, Y + wd * 1.4], [X + l / 2, Y + wd]], wd * 1.3, tone(col, -0.06, 0.06), { t0: 0.2, t1: 0.2, alpha: 0.5, seed: i + 2000 });
            P.stroke(g, [[X - l * 0.4, Y], [X, Y - wd * 0.3], [X + l * 0.4, Y]], wd * 0.6, mix(col, skyN(v.yaw, 6), 0.5), { t0: 0.2, t1: 0.2, alpha: 0.5, seed: i + 2100 });
        }
        // the glow along the horizon lying on the far water
        for (let i = 0; i < 160; i++) {
            const u = r() ** 2 * 0.25, Y = v.cy + 2 + u * span, X = r() * (W + 100) - 50, l = (20 + u * 300) * (0.5 + r());
            P.stroke(g, [[X - l / 2, Y], [X + l / 2, Y]], 0.8 + u * 6, mix(waterAt(c, X, Y), skyN(v.yaw, 0.5), 0.6), { t0: 0.1, t1: 0.1, alpha: 0.35 + r() * 0.3, seed: i + 4000 });
        }
        if (LIGHTS) lightsInWater(g, c);
        rule(g, [-40, v.cy + 1], [W + 40, v.cy + 1], skyN(v.yaw, 0.3), 1.4, { alpha: 0.5, taper: false });
    }
    // whether the water at w is seen from the eye, past the banks' crests and slopes and the piers
    // under the viaduct (for what is drawn live over the painting: the lights' shimmer in it)
    const bankY = (x, z) => {
        const d = (x < OFF(z) ? -1 : 1) * (x - OFF(z));
        return d < RIVER ? 0 : d < REV.x ? (REV.y * (d - RIVER)) / (REV.x - RIVER) : d < CREST.x0 ? REV.y + ((CREST.y - REV.y) * (d - REV.x)) / (CREST.x0 - REV.x) : CREST.y;
    };
    function waterSeen(c, w) {
        const E = c.eye;
        for (let i = 1; i < 40; i++) {
            const t = i / 40, x = E[0] + (w[0] - E[0]) * t, y = E[1] + (w[1] - E[1]) * t, z = E[2] + (w[2] - E[2]) * t;
            if (y < bankY(x, z) - 0.05) return false;
            if (Math.abs(z - RAIL.z) < RAIL.half && y < RAIL.deck && ((x > TP.x0 && x < TP.x1) || (-x > TP.x0 && -x < TP.x1) || (x > AB.x && x < AB.x1 && ((z > AB.z0 && z < AB.z1) || (z > AB.z2 && z < AB.z3))))) return false;
        }
        return true;
    }
    function lightsInWater(g, c) {
        const v = c.view, r = P.rng('nrefl/' + v.name), out = [];
        const src = [];
        for (const q of nightLights()) if (q[5] !== VENDC) src.push([q[0], q[1], q[2], 0.5, q[5] === WINW ? mix(WINW, LAMPC, 0.4) : TUBE, 1]);
        for (const w of c.wins) src.push([w.p[0], w.p[1], w.p[2], Math.max(0.5, w.w * 0.6), w.col, 0.75]);
        for (const b of NAV) src.push([b[0], b[1], b[2], 0.3, b[3], 1.2]);
        for (const [x, y, z, sz, col, k] of src) {
            const M = [x, -y, z];
            if (c.depth(M) < 2 || c.depth([x, 0, z]) < 2) continue;
            const mq = c.pt(M), bq = c.pt([x, 0, z]), sc = c.scaleAt(M);
            if (mq[0] < -60 || mq[0] > W + 60 || bq[1] > H + 20) continue;
            const len = Math.max(4, (mq[1] - bq[1]) * 1.5), n = Math.round(clamp(len / Math.max(2, sc * 0.25), 3, 26)), sd = Math.round(x * 13 + z * 7);
            for (let i = 0; i < n; i++) {
                const u = r(), Y = bq[1] + len * (0.15 + 0.85 * u), X = mq[0] + (r() - 0.5) * sc * sz * 1.2, wd = sc * sz * (0.6 + 2.2 * r()) * (0.6 + u), th = Math.max(0.8, Math.min(6, len * 0.04) * (0.5 + r()));
                if (Y < v.cy + 1 || Y > H + 10) continue;
                const gq = c.ground(X, Y, 0);
                if (!gq || !onWater(gq[0], gq[2])) continue;
                const a = k * (0.35 + 0.5 * r()) * (1 - 0.6 * Math.abs(u - 0.45));
                P.stroke(g, [[X - wd / 2, Y], [X + wd / 2, Y + (r() - 0.5)]], th, mix(col, waterAt(c, X, Y), 0.2 + 0.3 * u), { t0: 0.15, t1: 0.15, alpha: a, seed: sd + i });
                if (out.length < 900 && r() < 0.35 && waterSeen(c, gq)) out.push([X, Y, wd, th, col]);
            }
        }
        c.refl = out;
    }
    // the bridge's lights at night: a lamp on every other post of its walkway, the channel's
    // lights under its spans (green in the middle of each, red at the pier) [x, y, z, colour]
    const NAV = [[-11.5, RAIL.y - 0.9, RAIL.z - RAIL.half - 0.2, pc('#7de4b0')], [11.5, RAIL.y - 0.9, RAIL.z - RAIL.half - 0.2, pc('#7de4b0')], [0, RAIL.y - 1.2, RAIL.z - RAIL.half - 0.6, pc('#ff6a5c')]];
    function bridgeLights(g, c) {
        const R = RAIL, near = R.z - R.half;
        for (let i = 0, n = Math.round((2 * R.end) / R.panel); i <= n; i += 2) {
            const x = -R.end + i * R.panel, p = [x, R.y + 1.15, near - 0.25];
            if (c.depth(p) < 1 || !inFrame(c, p, 40)) continue;
            const s = c.scaleAt(p), q = c.pt(p), col = airy(c, T.pole, p);
            line(g, c, [x, R.y + 0.55, near - 0.1], [x, R.y + 1.2, near - 0.1], col, Math.max(1, s * 0.06), { taper: false });
            P.dab(g, q[0], q[1], Math.max(1.6, s * 0.16), Math.max(1.4, s * 0.12), 0, WINW, { seed: i });
            if (LIGHTS) { P.glow(g, q[0], q[1], s * 1.6, s * 1.3, WINW, 0.4, 'screen'); c.lamps.push({ x: q[0], y: q[1], s: s * 0.5, i: 500 + i }); }
        }
        for (const [x, y, z, col] of NAV) {
            const p = [x, y, z];
            if (c.depth(p) < 1 || !inFrame(c, p, 40)) continue;
            const s = c.scaleAt(p), q = c.pt(p);
            P.dab(g, q[0], q[1], Math.max(2, s * 0.22), Math.max(2, s * 0.22), 0, col);
            if (LIGHTS) P.glow(g, q[0], q[1], s * 1.8, s * 1.8, col, 0.5, 'screen');
        }
    }

    // ------------------------------------------------------------------ the can (Town.can)
    // Our cider: a sky-blue can with a white wave round it and the word in navy, bubbles rising
    // in the blue, a deep blue foot with a white ring (the can he drinks from in the shot's still
    // has them), bare metal at both ends. Drawn lying on its side, its axis level on the screen:
    // (x, y) its middle, L its length, D its diameter in pixels, roll (radians) how far it has
    // turned about its axis (the label goes round), col(paint) → paint as it is lit where it lies.
    // It is seen a little from its top's side: the lid is a whole ellipse (its rim, the recess
    // inside it, the tab), every ring round the body is the half of an ellipse that bulges away
    // from the lid, and the foot's end bulges out. With flat ends and no line round it, it was a
    // pale box behind the flap: a cushion.
    function can(g, x, y, L, D, roll = 0, col = (k) => k, o = {}) {
        const K = CANS[0], r = D / 2, top = o.topRight ? 1 : -1, e = D * 0.13, xt = top * (L / 2 - e), xb = -top * (L / 2 - e);
        const body = col(K.body), band = col(K.band), mark = col(K.mark), foot = col(VM.blue), steel = col(pc('#cfd6de')), steelD = col(pc('#8f99a6')), ink = col(pc('#141a2c'));
        // a ring round the body, u of the way from the lid to the foot: (x, -r) → the bulge → (x, r)
        const ringX = (u) => xt + (xb - xt) * u;
        const arc = (xx, back = false) => g.ellipse(xx, 0, e, r, 0, back ? Math.PI / 2 : -Math.PI / 2, back ? -Math.PI / 2 : Math.PI / 2, top > 0 ? !back : back);
        const bandPath = (u0, u1) => { g.beginPath(); g.moveTo(ringX(u0), -r); arc(ringX(u0)); g.lineTo(ringX(u1), r); arc(ringX(u1), true); g.closePath(); };
        const sil = () => { g.beginPath(); g.moveTo(xt, -r); g.lineTo(xb, -r); arc(xb); g.lineTo(xt, r); g.ellipse(xt, 0, e, r, 0, Math.PI / 2, -Math.PI / 2, top < 0); g.closePath(); };
        const lw = clamp(D * 0.045, 0.8, 2.6);
        g.save();
        g.translate(x, y);
        if (o.tilt) g.rotate(o.tilt);
        g.save();
        sil(); g.clip();
        g.fillStyle = css(body); g.fillRect(-L / 2 - 1, -r - 1, L + 2, D + 2);
        // the label round it: a band at angle a (0 faces us) lies at y = r·sin(a) and shows while cos(a) > 0
        const at = (a) => -r * Math.sin(a + roll), x0 = ringX(0.1), x1 = ringX(0.6), xm = (x0 + x1) / 2, Lb = Math.abs(x1 - x0);
        for (let k = 0; k < 3; k++) {
            const ph = -0.25 + k * 2.1, y0 = at(ph), y1 = at(ph + 0.8);
            if (Math.cos(ph + roll) < -0.1 && Math.cos(ph + 0.8 + roll) < -0.1) continue;
            P.stroke(g, [[x0, y0], [xm - top * Lb * 0.1, y0 + (y1 - y0) * 0.6], [x1, y1]], Math.max(1, Math.abs(y1 - y0) * 0.9 + D * 0.08), band, { t0: 0, t1: 0, alpha: 0.95, seed: k });
        }
        const ym = at(1.2);
        if (Math.cos(1.2 + roll) > 0.15 && D > 18) {
            P.letter(g, K.name, (i) => ({ o: [Math.min(x0, x1) + Lb * (0.14 + i * 0.2), ym - D * 0.14], u: [Lb * 0.15, 0], v: [0, D * 0.26 * Math.cos(1.2 + roll)] }), { col: mark, w: clamp(D * 0.05, 0.8, 2.6) });
        }
        const rr = P.rng('canbub');
        for (let k = 0; k < 16; k++) { const a = rr() * 6.283, yy = at(a); if (Math.cos(a + roll) < 0.2) { rr(); continue; } const xx = xm + (rr() - 0.5) * Lb * 0.9; P.dab(g, xx, yy, D * 0.05, D * 0.05 * Math.max(0.3, Math.cos(a + roll)), 0, band, { alpha: 0.8, seed: k }); }
        // the foot: deep blue, a white ring in it; bare metal at the shoulder and at the foot's end
        bandPath(0.6, 1.02); g.fillStyle = css(foot); g.fill();
        bandPath(0.7, 0.79); g.fillStyle = css(band); g.fill();
        bandPath(-0.02, 0.085); g.fillStyle = css(steel); g.fill();
        bandPath(0.93, 1.02); g.fillStyle = css(steelD); g.fill();
        // round: dark along its foot, the machine's light along its top, the highlight
        const gr = g.createLinearGradient(0, -r, 0, r);
        const hl = o.hl ?? pc('#ffffff');
        gr.addColorStop(0, css(hl, 0.3)); gr.addColorStop(0.2, css(hl, 0.06)); gr.addColorStop(0.5, css(pc('#000000'), 0)); gr.addColorStop(1, css(pc('#0a0c18'), 0.6));
        g.fillStyle = gr; g.fillRect(-L / 2 - 1, -r - 1, L + 2, D + 2);
        g.fillStyle = css(hl, 0.6); g.fillRect(Math.min(x0, x1) + Lb * 0.04, -r * 0.74, Lb * 0.92, Math.max(1, D * 0.065));
        // (the rings' own lines: where the print ends and the metal begins)
        if (D > 14) for (const u of [0.085, 0.93]) { g.beginPath(); g.moveTo(ringX(u), -r); arc(ringX(u)); g.strokeStyle = css(ink, 0.55); g.lineWidth = lw * 0.7; g.stroke(); }
        g.restore();
        // the lid: its rim, the recess inside it, the tab
        g.beginPath(); g.ellipse(xt, 0, e, r, 0, 0, Math.PI * 2); g.fillStyle = css(steel); g.fill();
        g.beginPath(); g.ellipse(xt + top * e * 0.06, 0, e * 0.72, r * 0.8, 0, 0, Math.PI * 2); g.fillStyle = css(steelD); g.fill();
        g.beginPath(); g.ellipse(xt + top * e * 0.06, r * 0.06, e * 0.72, r * 0.8, 0, 0.15, Math.PI - 0.15); g.strokeStyle = css(tone(steel, 0.06), 0.9); g.lineWidth = lw * 0.8; g.stroke();   // (light caught on the recess's lower lip)
        if (D > 14) {
            g.beginPath(); g.ellipse(xt + top * e * 0.06, -r * 0.2, e * 0.3, r * 0.3, 0, 0, Math.PI * 2); g.fillStyle = css(tone(steelD, -0.12)); g.fill();
            g.beginPath(); g.ellipse(xt + top * e * 0.06, r * 0.34, e * 0.22, r * 0.16, 0, 0, Math.PI * 2); g.fillStyle = css(tone(steel, 0.04)); g.fill();
        }
        // the trace line: round the whole can and round the lid
        g.lineJoin = 'round'; g.strokeStyle = css(ink); g.lineWidth = lw;
        sil(); g.stroke();
        g.beginPath(); g.ellipse(xt, 0, e, r, 0, 0, Math.PI * 2); g.stroke();
        g.restore();
    }
    // the can's way (o.can.at is when it hits the tray's floor): it comes down the chute and
    // through the tray in three frames (the first still above the opening), on ones (it is out of the chute at about 2.5 m/s: on twos
    // it would be one drawing in the air), lands with a clunk, hops once, rocks on its side and
    // settles, on twos. Before those three frames the tray is empty: a cut straight onto a can
    // that has already landed shows no drop at all.
    function canPose(t, at) {
        const k = Math.ceil((at - t) * 24 - 1e-6);
        if (t < at - 1e-6) return k > 3 ? null : { tt: -1, fall: true, roll: 0.15 + 0.55 + 0.5 * k, dx: 0.55 * 0.033 + 0.004 * k, lift: 0.105 * k, tilt: -0.1 - 0.07 * k, jolt: 0 };
        const tt = Math.floor((t - at) * 12 + 1e-6) / 12;
        const rock = 0.55 * Math.exp(-4.2 * tt) * Math.cos(2 * Math.PI * 2.6 * tt);
        return { tt, roll: rock + 0.15, dx: rock * 0.033, lift: tt >= 1 / 12 && tt < 2 / 12 ? 0.012 : 0, tilt: tt < 1 / 12 ? -0.06 : tt < 2 / 12 ? 0.03 : 0, jolt: 0.012 * Math.exp(-7 * tt) * Math.cos(2 * Math.PI * 4 * tt) };
    }
    // a figure's or a live thing's paint as the night painting has it where it stands: the
    // painting's grade on it without the lights, and what the lights add over it
    function nightPaint(c, col, n, p, k = 1) {
        LIGHTS = false;
        let a;
        try { a = litN(c, col, n, p, k); } finally { LIGHTS = true; }
        const b = litN(c, col, n, p, k), X = XN(), ga = X ? X.nightCol(a) : a;
        return [0, 1, 2].map((j) => clamp(ga[j] + Math.max(0, b[j] - a[j]) * 1.1, 0, 255));
    }
    // the tray's live part: the can when it is there, and the smoked flap over it
    function trayLive(g, c, t, o) {
        const M = MACH, y = M.y, q = map(c, [M.x0, y, M.z], [M.x1 - M.x0, 0, 0], [0, 1, 0]), s = c.scaleAt([(M.x0 + M.x1) / 2, y + 0.25, M.z]);
        if (c.depth([(M.x0 + M.x1) / 2, y + 0.25, M.z]) < 0.2 || s < 30) return;
        const at = o.can?.at ?? (typeof Song !== 'undefined' && Song.B ? Song.B(83) : 0), pose = o.can === false ? null : canPose(t, at), gone = o.can?.taken !== undefined && t >= o.can.taken;
        const um = 0.46, cz = M.z + 0.12;
        if (pose && !gone) {
            const cx = M.x0 + 0.68 + pose.dx, cy = y + 0.12 + 0.033 + pose.lift, a = c.pt([cx, cy, cz]), sc = c.scaleAt([cx, cy, cz]);
            const L = sc * 0.122, D = sc * 0.066, col = (k) => mix(nightPaint(c, k, [0, 0.6, -0.8], [cx, cy, cz], 1.1), tgtA(mix(k, VENDL, 0.08)), 0.82);   // (lit by what comes into the tray from the window above)
            const fl = c.pt([cx, y + 0.12 + 0.033, cz]);
            P.dab(g, fl[0], fl[1] + D * 0.5, L * 0.6, D * 0.14, 0, nightPaint(c, VM.dark, [0, 1, 0], [cx, y + 0.12, cz]), { alpha: 0.8 * clamp(1 - pose.lift / 0.3) });   // its shadow on the tray's floor
            // (the can is inside the tray: what of it is above the opening is behind the machine's front)
            const cl = (u, v) => c.pt([M.x0 + (M.x1 - M.x0) * u, y + v, M.z - 0.004]);
            g.save(); P.path(g, [cl(0.445, 0.38), cl(0.915, 0.38), cl(0.915, -0.2), cl(0.445, -0.2)]); g.clip();
            can(g, a[0], a[1], L, D, pose.roll, col, { tilt: pose.tilt, hl: VENDL });
            g.restore();
        }
        // the flap: smoked plastic hung from its hinge, swinging a little when the can lands
        const j = pose && !gone ? pose.jolt : 0, top = 0.38, bot = 0.115, fz = M.z - 0.004 - j;
        const fq = (u, v) => c.pt([M.x0 + (M.x1 - M.x0) * u, y + v, v === top ? M.z - 0.004 : fz]);
        const smoke = nightPaint(c, pc('#3a4256'), [0, 0, -1], [M.x0 + 0.68, y + 0.25, M.z]), edge = nightPaint(c, pc('#7f8aa0'), [0, 0, -1], [M.x0 + 0.68, y + 0.25, M.z], 1.2);
        poly(g, [fq(0.445, top), fq(0.915, top), fq(0.915, bot), fq(0.445, bot)], smoke, 0.34);
        { const A = fq(0.6, top), B = fq(0.6, bot), gr = g.createLinearGradient(A[0], A[1], B[0], B[1]); gr.addColorStop(0, css(VENDL, 0.2)); gr.addColorStop(0.35, css(VENDL, 0.04)); gr.addColorStop(1, css(VENDL, 0)); g.save(); P.path(g, [fq(0.445, top), fq(0.915, top), fq(0.915, bot), fq(0.445, bot)]); g.fillStyle = gr; g.fill(); g.restore(); }   // the window's light caught along its top
        poly(g, [fq(0.48, top - 0.02), fq(0.58, top - 0.02), fq(0.52, bot + 0.02), fq(0.46, bot + 0.02)], VENDL, 0.13);   // the light lying across it
        poly(g, [fq(0.6, top - 0.02), fq(0.615, top - 0.02), fq(0.555, bot + 0.02), fq(0.54, bot + 0.02)], VENDL, 0.1);
        poly(g, [fq(0.72, top - 0.02), fq(0.75, top - 0.02), fq(0.69, bot + 0.02), fq(0.66, bot + 0.02)], VENDL, 0.1);
        rule(g, fq(0.445, top), fq(0.915, top), edge, clamp(s * 0.004, 0.8, 4), { taper: false });
        rule(g, fq(0.445, bot), fq(0.915, bot), edge, clamp(s * 0.005, 0.8, 5), { taper: false, alpha: 0.9 });
        if (s > 200) { const a = fq(0.63, bot + 0.035), b = fq(0.73, bot + 0.035); rule(g, a, b, edge, clamp(s * 0.006, 1, 6), { taper: false, alpha: 0.8 }); rule(g, [a[0], a[1] + s * 0.004], [b[0], b[1] + s * 0.004], smoke, clamp(s * 0.004, 1, 4), { taper: false }); }   // the finger's grip
        if (s > 120) { const rr = P.rng('flapdust'); for (let k = 0; k < 10; k++) { const m = fq(0.46 + rr() * 0.44, bot + 0.02 + rr() * 0.22); P.dab(g, m[0], m[1], s * 0.003, s * 0.003, 0, edge, { alpha: 0.4, seed: k }); } }   // scratches, dust
    }
    // moths round the header, on twos: pale flecks that bat at the light
    function moths(g, c, t) {
        const M = MACH, tt = twos(t), s = c.scaleAt([(M.x0 + M.x1) / 2, M.y + 1.7, M.z]);
        if (c.depth([(M.x0 + M.x1) / 2, M.y + 1.7, M.z]) < 0.3 || s < 25) return;
        const col = mix(VENDL, pc('#c9b9a2'), 0.35);
        for (let i = 0; i < 6; i++) {
            const ph = h01(i * 71 + 3) * 6.283, sp = 1.3 + h01(i * 13) * 1.6;
            const x = (M.x0 + M.x1) / 2 + 0.45 * Math.sin(tt * sp + ph) + 0.1 * Math.sin(tt * 7.1 + i), yy = M.y + 1.72 + 0.12 * Math.sin(tt * sp * 1.7 + ph * 2) + 0.05 * Math.sin(tt * 9.3 + i * 2), z = M.z - 0.05 - 0.18 * (0.5 + 0.5 * Math.sin(tt * sp * 0.7 + ph));
            const q = c.pt([x, yy, z]), sc = c.scaleAt([x, yy, z]), wing = Math.floor(tt * 12 + i) % 2 ? 1 : 0.45, r = Math.max(1.4, sc * 0.012);
            P.dab(g, q[0] - r * 0.9, q[1], r * 1.5, r * wing, -0.4, col, { alpha: 0.85, seed: i });
            P.dab(g, q[0] + r * 0.9, q[1], r * 1.5, r * wing, 0.4, col, { alpha: 0.85, seed: i + 9 });
            P.dab(g, q[0], q[1] + r * 0.2, r * 0.45, r * 0.9, 0, tone(col, -0.2, 0.05), { seed: i + 19 });
        }
    }

    // ------------------------------------------------------------------ one view's painting
    // part: 'back' (everything the train passes in front of), 'fore' (what it passes behind), or
    // 'all' for a view with no train in it.
    function paintView(g, view, part, litAll = false, rise = 0) {
        const c = cam(view, rise), back = part !== 'fore', fore = part !== 'back', items = [];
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
        // (at night: the farther bank first; a bank is a wall only seen from low over the river; the
        // low ground's things after the left bank's levee, whichever side we are on)
        const fromRiverN = (side) => side * c.eye[0] < CREST.x0 && c.eye[1] < CREST.y + 1.5;
        const onCrest = c.night && c.eye[0] > -CREST.x1 - 1.5 && c.eye[0] < -CREST.x0 + 0.5 && c.eye[1] > CREST.y - 0.1 && c.eye[1] < CREST.y + 3 && c.eye[2] < -15;
        const stageN = (far, z0, z1) => {
            const dL = Math.abs(c.eye[0] + 27.7), dR = Math.abs(c.eye[0] - 27.7 - OFF(c.eye[2]));
            for (const side of dL > dR ? [-1, 1] : [1, -1]) {
                const own = items.filter((it) => it.far === far && it.side === side && !it.plain);
                // (standing on the left bank's crest we look down over its edge: the low ground's
                // things go under the crest, which hides what lies close under it)
                if (side < 0 && !far && onCrest) {
                    levee(g, c, side, z0, z1, false, 'plain');
                    plainN(g, c);
                    field(g, c);
                    for (const it of items.filter((it) => it.plain)) it.draw();
                    levee(g, c, side, z0, z1, false, 'bank'); ground(g, c, side, far, z0, z1); for (const it of own) it.draw();
                    continue;
                }
                if (fromRiverN(side)) { for (const it of own) it.draw(); levee(g, c, side, z0, z1, true); } else { levee(g, c, side, z0, z1); ground(g, c, side, far, z0, z1); for (const it of own) it.draw(); }
                if (side < 0 && !far) { plainN(g, c); field(g, c); for (const it of items.filter((it) => it.plain)) it.draw(); }
            }
        };
        if (c.night && !LIGHTS && back) c.wins = [];
        for (const b of townOf(c)) put(b.x, b.z, () => (b.tree ? tree(g, c, b) : building(g, c, b)));
        if (c.night) {
            for (const l of CLAMPS) put(l.x, l.z, () => crestLamp(g, c, l));
            const pl = (x, z, draw) => items.push({ far: false, side: -1, plain: true, d: Math.hypot(x - c.eye[0], z - c.eye[2]), draw });
            pl(-24, STAIR.z, () => stair(g, c));
            pl(HOME[0] - 4, HOME[1] - 4, () => backstop(g, c));
            for (const b of BENCHES) pl(b.c[0], b.c[1], () => bench(g, c, b));
            pl(BOARD.c[0], BOARD.c[1], () => scoreboard(g, c));
            for (let i = 0; i < PYLONS.length; i++) {
                const [x, z] = PYLONS[i], k = i;
                put(x, z, () => pylon(g, c, k));
                if (i < PYLONS.length - 1) put((x + PYLONS[i + 1][0]) / 2, (z + PYLONS[i + 1][1]) / 2, () => cables(g, c, k), -40);
            }
            put(60, RBR.z, () => roadBridge(g, c), 30);
        }
        put(CHIMNEY.x, CHIMNEY.z, () => chimney(g, c));
        for (const th of street(g, c)) put(th.x, th.z, () => { if (inFrame(c, [th.x, GROUND, th.z], 80)) th.draw(); }, -4);
        for (const L of linesOf(c)) {
            let i = 0;
            for (let z = L.z[0]; z <= L.z[1]; z += L.z[2], i++) {
                const k = i, zz = z;
                if (!(L.open && zz + L.z[2] > L.z[1])) put(L.x, zz, () => pole(g, c, L, zz, k));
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
            if (c.night) stageN(true, RAIL.z + 6, SHORE); else stage(true, RAIL.z + 6, SHORE);
            railway(g, c, 'back');
            if (view !== 'sky') reflections(g, c);
            if (c.dawn) mist(g, c);
        }
        if (fore) {
            railway(g, c, 'fore');
            if (c.night) bridgeLights(g, c);
            if (c.night) stageN(false, -600, RAIL.z + 6); else stage(false, -330, RAIL.z + 6);
            if (view !== 'sky') harbour(g, c, false, fromRiver);   // seen from the river, a bank's boats lie in front of its wall
            if (c.night && c.dist([-26.4, 8.4, 147]) < 45) underViaduct(g, c);
            if (c.night && VIEWS[view].near && c.dist([TOP[0], 7.5, TOP[1]]) < 12) pathNear(g, c, TOP[1] - 6, TOP[1] + 8);
            if (c.night && c.eye[1] < PLAIN + 3.5 && c.dist([AKANE[0], PLAIN, AKANE[1]]) < 40) plainNear(g, c);
            if (c.dawn && c.dist([AKANE[0], AKANE[2], AKANE[1]]) < 6) moundNear(g, c);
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
        if (VIEWS[view]?.run) return backRun(g, env, view, t, o);
        const c = cam(view, o.rise ?? 0), box = { x: 0, y: 0, w: W, h: H };
        if (c.dawn) return backD(g, env, view, t, o);
        if (c.night) return backN(g, env, view, t, o);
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
        return c;
    }
    // ------------------------------------------------------------------ the night's views
    // a night view's painting: made without its lights and graded as the crossing's night is, then
    // what its lights add laid over it as light (Crossing.nightGrade; without crossing.js the
    // painting with its lights, ungraded)
    function nightSprite(env, view, part) {
        const c = cam(view), top = c.top ?? 0;
        return Motion.sprite('town/' + view + '/' + part + '/night', { x: 0, y: top, w: W, h: H - top }, env.k, (gg) => {
            FY0 = top;
            if (c.setShift) c.setShift(0);
            try {
                const lc = document.createElement('canvas');
                lc.width = gg.canvas.width;
                lc.height = gg.canvas.height;
                const lg = lc.getContext('2d');
                lg.setTransform(gg.getTransform());
                LIGHTS = false;
                try {
                    // (a view with the train in it is painted in two parts: the near part's windows
                    // must be known before the far part's water is painted with their lights in it)
                    if (part === 'back') { const sc = document.createElement('canvas'); sc.width = 8; sc.height = 8; paintView(gg, view, 'back'); const keep = c.wins; paintView(sc.getContext('2d'), view, 'fore'); c.wins = keep.concat(c.wins); }
                    else paintView(gg, view, part);
                } finally { LIGHTS = true; }
                P.gouache(gg, 1);
                paintView(lg, view, part);
                P.gouache(lg, 1);
                const X = XN();
                if (X) X.nightGrade(gg, undefined, lg);
                else { gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); gg.drawImage(lc, 0, 0); gg.restore(); }
            } finally { FY0 = 0; }
        });
    }
    // what stands in front of the figures, painted and graded the same way (Town.fore)
    function foreSprite(env, view) {
        const c = cam(view), top = c.top ?? 0;
        return Motion.sprite('town/' + view + '/front/night', { x: 0, y: top, w: W, h: H - top }, env.k, (gg) => {
            FY0 = top;
            if (c.setShift) c.setShift(0);
            try {
                const lc = document.createElement('canvas');
                lc.width = gg.canvas.width;
                lc.height = gg.canvas.height;
                const lg = lc.getContext('2d');
                lg.setTransform(gg.getTransform());
                LIGHTS = false;
                try { front(gg, c, view); } finally { LIGHTS = true; }
                front(lg, c, view);
                const X = XN();
                if (X) X.nightGrade(gg, undefined, lg);
                else { gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); gg.drawImage(lc, 0, 0); gg.restore(); }
            } finally { FY0 = 0; }
        });
    }
    // what is nearer than the figures: under the viaduct the rail's last panels (he sits beyond
    // them) and the machine's left edge; on the bank, tall grass at the frame's foot
    function front(g, c, view) {
        if (c.dist([-26.4, 8.4, 147]) < 45) { railEnd(g, c, 138); return; }
        const r = P.rng('front/' + view);
        if (view === 'ground' || view === 'slope' || view === 'feet') {
            for (let k = 0; k < (view === 'feet' ? 70 : 140); k++) {
                const X = r() * (W + 80) - 40, Y = H + 10 + r() * 20, h = (view === 'feet' ? 60 : 90) * (0.5 + r()), ln = (r() - 0.5) * h * 0.7, kk = r();
                const col = litN(c, kk < 0.45 ? T.grassDark : kk < 0.85 ? T.grass : T.grassLit, [0, 0.6, -0.4], [c.eye[0] + c.fwd[0] * 1.2, c.eye[1] - 0.8, c.eye[2] + c.fwd[2] * 1.2]);
                P.stroke(g, [[X, Y], [X + ln * 0.4, Y - h * 0.6], [X + ln, Y - h]], 3 + r() * 4, col, { t0: 1, t1: 0.1, alpha: 0.95, seed: k });
                if (r() < 0.15) P.dab(g, X + ln, Y - h, 5, 9, ln / h, litN(c, mix(T.grassLit, T.wood[0], 0.4), [0, 1, 0], [c.eye[0], c.eye[1] - 1, c.eye[2]]), { seed: k + 300 });
            }
        }
    }
    // the dust that lifts with his trainers off the mound (feetDawn, o.lift 0…1): puffs of the
    // earth's paint lit by the column above, rising and thinning, on twos
    function dust(g, c, t, lift) {
        const m = VIEWS[c.view.name.split('@')[0]]?.marks?.riku;
        if (!m) return;
        const tt = twos(t), earth = withDawn(() => lit(c, earthOf(c), [0, 1, 0], [m[0], m[2], m[1]])), lt = mix(earth, pc('#fff3dc'), 0.45);
        for (let i = 0; i < 22; i++) {
            const a = h01(i * 31 + 7) * 6.283, R = 0.08 + h01(i * 31 + 8) * 0.32, born = h01(i * 31 + 9) * 0.5, age = clamp((lift - born) / 0.5);
            if (age <= 0) continue;
            const x = m[0] + Math.cos(a) * R * (1 + age * 0.8), z = m[1] + Math.sin(a) * R * (1 + age * 0.8), y = m[2] + age * (0.12 + 0.3 * h01(i * 31 + 10)) + 0.02 * Math.sin(tt * 9 + i);
            const p3 = [x, y, z];
            if (c.depth(p3) < 0.2) continue;
            const q = c.pt(p3), sc = c.scaleAt(p3), rad = sc * (0.025 + 0.05 * age) * (0.6 + 0.8 * h01(i * 31 + 11));
            P.dab(g, q[0], q[1], rad * 1.5, rad, h01(i) * 3, i % 3 ? earth : lt, { alpha: 0.55 * (1 - age) ** 0.8, seed: i + Math.floor(tt * 12) });
        }
    }
    // the night's small life: a star on the near lamps, the buoys' and the bridge's lights, the
    // mast and the beacons, the moths round the machine, the can and its flap, the lights' columns
    // shivering in the water, the bath house's smoke
    function liveN(g, env, view, t, o, cc) {
        const c = cc ?? cam(view), tt = twos(t), d = Math.floor(t * 12 + 1e-6);
        for (const L of c.lamps) if (L.s > 1.3) CelFilm.sparkle(g, L.x, L.y, clamp(L.s * 1.7, 8, 70), t, { color: '#f2f6e4', alpha: c.dawn ? 0.22 : 0.5, twinkle: 0.35, seed: Math.round(L.i) });
        if (c.dawn && o.lift > 0) dust(g, c, t, o.lift);
        if (c.mast && Math.floor(t / 0.75) % 2 === 0) { P.glow(g, c.mast[0], c.mast[1], 10, 10, T.red, 0.9, 'screen'); P.dab(g, c.mast[0], c.mast[1], 3.2, 3.2, 0, T.red); }
        for (const [x, y, side] of c.beacons ?? []) if (Math.floor((t + (side > 0 ? 0.6 : 0)) / 0.5) % 4 === 0) { const col = side < 0 ? T.red : pc('#c4fcd8'); P.glow(g, x, y, 14, 14, col, 0.85, 'screen'); P.dab(g, x, y, 3.2, 3.2, 0, mix(col, T.glint, 0.5)); }
        if (c.light) { const ph = (t % 5) / 5, k = Math.max(0, 1 - Math.abs(ph - 0.5) * 9); if (k > 0) { P.glow(g, c.light[0], c.light[1], 10 + 30 * k, 6 + 10 * k, T.glint, 0.9 * k, 'screen'); P.dab(g, c.light[0], c.light[1], 3, 3, 0, T.glint, { alpha: k }); } }
        for (const [x, z, cone] of [[8.5, 86, false], [-7.5, 124, true]]) {   // the buoys' lights, each its own rhythm
            const p = [x, cone ? 1.9 : 1.6, z];
            if (c.depth(p) < 8 || !inFrame(c, p, 40) || Math.floor(t / (cone ? 0.9 : 1.3)) % 2) continue;
            const q = c.pt(p), sc = c.scaleAt(p), col = cone ? pc('#7de4b0') : T.red;
            P.glow(g, q[0], q[1], sc * 2.2, sc * 2.2, col, 0.7, 'screen'); P.dab(g, q[0], q[1], Math.max(2, sc * 0.2), Math.max(2, sc * 0.2), 0, mix(col, T.glint, 0.4));
        }
        if (c.smoke) {
            const [x, y, s] = c.smoke;
            for (let i = 0; i < 9; i++) {
                const age = (tt * 0.16 + i / 9) % 1, n = Math.floor(tt * 0.16 + i / 9), sd = i * 131 + n * 17;
                const px = x - s * (0.4 + age * 9) * (0.7 + 0.5 * h01(sd)) - s * 2.2 * age * age, py = y - s * (0.6 + age * 7.5), rad = s * (0.7 + age * 2.4);
                P.dab(g, px, py, rad * 1.5, rad, h01(sd + 3) * 3, mix(tgt('#4a4a74'), skyN(c.view.yaw, 8), 0.3 + 0.5 * age), { alpha: 0.6 * (1 - age) ** 1.2, seed: sd });
            }
        }
        // the lights' columns in the water shiver: some of their dashes flare and others go out, on threes
        const R = c.refl ?? [];
        for (let i = 0; i < R.length; i++) {
            const k = h01(i * 31 + Math.floor((d + (i % 3)) / 3) * 977);
            if (k > 0.22) continue;
            const [X, Y, wd, th, col] = R[i], dx = (h01(i * 7 + d) - 0.5) * wd * 0.6;
            P.stroke(g, [[X + dx - wd * 0.4, Y], [X + dx + wd * 0.4, Y]], th, k < 0.1 ? mix(col, T.glint, 0.4) : waterAt(c, X, Y), { t0: 0.15, t1: 0.15, alpha: 0.8, seed: i });
        }
        if (c.dist([-26.4, 8.4, 147]) < 45) { moths(g, c, t); trayLive(g, c, t, o); }
    }
    function backN(g, env, view, t, o) {
        const c = cam(view), dy = c.cyl ? TILT * clamp(o.tilt ?? 0) : 0;
        if (c.setShift) c.setShift(0);
        g.save();
        g.translate(0, dy);
        Sky.night(g, env, c.view, t, o);
        if (VIEWS[view].train) { nightSprite(env, view, 'back').draw(g); if (o.train !== undefined) train(g, env, view, o.train); nightSprite(env, view, 'fore').draw(g); }
        else nightSprite(env, view, 'all').draw(g);
        if (o.life !== false) liveN(g, env, view, t, o);
        g.restore();
        if (c.setShift) c.setShift(dy);
        c.dy = dy;
        return c;
    }
    // ------------------------------------------------------------------ THE CREST, TRACKED
    // (chorus 2, bars 105–107: 'crest') He runs upstream along the left bank's crest path, screen-
    // left, and the camera goes with him side-on from over the river's slope, level, a step ahead
    // (CRUN): beyond the path the town under the bank, its roofs and lit windows, the lane's poles
    // and wires, the hills; over them the sky (and the aurora's curtains, the sky's events'). o.z is
    // how far he has run, in metres; the camera's z is the eye's z + dir·o.z.
    // Painted as a cel pan is shot: the town in layers, each painted once from the run's middle as a
    // painting wider than the frame and slid by f·Δz/d at its own depth (the nearer the faster): the
    // hills, the land and the far town's lights; two depths of roofs; the near row of houses; the
    // lane's poles and wires. What is near (the path, its lamp, the rail, the slope's lip) is painted
    // again for each drawing as the camera stands, every mark in it seeded by where it lies, so that
    // it slides with the ground and does not boil. Each painting is made as the night's are (without
    // its lights and with them, through the crossing's night grade).
    const runMid = (v) => (v.run.d0 + v.run.d1) / 2;
    const RUNL = {};
    function runLayers(view) {
        if (RUNL[view]) return RUNL[view];
        const v = VIEWS[view], half = (v.run.d1 - v.run.d0) / 2;
        // (a card for each row of houses, at the row's own x, so that rows slide past each other as
        // they would; the rows beyond 133 m two cards, the land a card far off)
        RUNL[view] = [
            { name: 'hills', D: 700, hills: true },                                   // far(), the land and its lights, the lanes on it
            { name: 'far3', x0: -1e9, x1: -172, rx: -203, town: true, lines: true },
            { name: 'far2', x0: -172, x1: -133, rx: -153, town: true, lines: true },
            { name: 'row6', x0: -133, x1: -119, rx: -125, town: true, lines: true },
            { name: 'row5', x0: -119, x1: -106, rx: -112.5, town: true, lines: true },   // (and the line of poles at x −107)
            { name: 'row4', x0: -106, x1: -94, rx: -100, town: true, lines: true },
            { name: 'row3', x0: -94, x1: -80, rx: -87.5, town: true, lines: true },
            { name: 'row2', x0: -80, x1: -55, rx: -72, town: true },                     // the first row of houses past the plots
            { name: 'lane', x0: -70, x1: -55, rx: -66, lines: true },                    // the lane in front of it: poles, lamps, wires
        ].map((L) => { const D = L.D ?? v.eye[0] - L.rx; return { ...L, D, X0: Math.ceil((v.f * half) / D) + 30 }; });
        return RUNL[view];
    }
    // how far a layer at depth D has slid when the camera has run d (px, whole pixels of the output)
    const runShift = (view, L, d, k) => { const v = VIEWS[view], a = v.yaw * DEG, x = (v.f * Math.sin(a) * v.run.dir * (d - runMid(v))) / L.D; return Math.round(x * k) / k; };
    // the camera a layer is painted from: the run's middle, its frame X0 wider on each side
    function runStation(view, L) {
        const v = VIEWS[view], X0 = L.X0, a = v.yaw * DEG, eye = [v.eye[0], v.eye[1], v.eye[2] + v.run.dir * runMid(v)];
        const c = P.camera({ eye, target: [eye[0] + Math.sin(a), eye[1], eye[2] + Math.cos(a)], f: v.f, cx: W / 2 + X0, cy: v.cy });
        const sv = { name: view, yaw: v.yaw, f: v.f, cy: v.cy };
        c.view = { name: view + '/' + L.name, yaw: v.yaw, f: v.f, cy: v.cy, top: 0, pitched: true, proj: (az, el) => { const q = Sky.project(sv, az, el); return [q[0] + X0, q[1]]; }, dome: (X, Y) => Sky.dome(sv, X - X0, Y) };
        Object.assign(c, { night: true, top: 0, marks: v.marks, wins: [], refl: [], lamps: [], switches: [], perch: [], beacons: [], part: 'all', litAll: false });
        return c;
    }
    function runPaint(g, c, L) {
        c.lamps.length = c.perch.length = 0;
        c.beacons = [];
        c.mast = null;
        if (L.hills) { far(g, c); land(g, c, -1); ground(g, c, -1, false, -600, RAIL.z + 6); }
        const items = [], put = (x, z, draw, bias = 0) => items.push({ d: Math.hypot(x - c.eye[0], z - c.eye[2]) + bias, draw });
        if (L.town) for (const b of townOf(c)) if (b.x >= L.x0 && b.x < L.x1) put(b.x, b.z, () => (b.tree ? tree(g, c, b) : building(g, c, b)));
        if (L.lines) for (const Ln of linesOf(c)) {
            if (Ln.x < L.x0 || Ln.x >= L.x1) continue;
            let i = 0;
            for (let z = Ln.z[0]; z <= Ln.z[1]; z += Ln.z[2], i++) {
                const k = i, zz = z;
                if (!(Ln.open && zz + Ln.z[2] > Ln.z[1])) put(Ln.x, zz, () => pole(g, c, Ln, zz, k));
                if (zz + Ln.z[2] <= Ln.z[1]) put(Ln.x, zz + Ln.z[2] / 2, () => wires(g, c, Ln, zz, zz + Ln.z[2]), -2);
            }
        }
        items.sort((a, b) => b.d - a.d);
        for (const it of items) it.draw();
        if (L.town && L.x1 >= -55) for (const b of townOf(c)) if (!b.tree && b.x >= L.x0 && b.x < L.x1) rearFence(g, c, b);
        tooth(g, 'town/' + c.view.name, 9);
    }
    // What stands between a house of the first row and the plots under the bank, on its side to
    // the river (the side the crest looks at): a wall of blocks with a shrub over it, a fence of
    // boards, a mesh on posts with what grows behind it, or a hedge.
    function rearFence(g, c, b) {
        const sd = b.seed * 7 + 31, x = b.x + b.w / 2 + 1 + h01(sd) * 0.7, z0 = b.z - b.d / 2 - 0.4 - h01(sd + 1) * 0.5, z1 = b.z + b.d / 2 + 0.4 + h01(sd + 2) * 0.8, ctr = [x, GROUND + 0.7, (z0 + z1) / 2];
        if (c.depth(ctr) < 8 || !inFrame(c, ctr, 300)) return;
        const s = c.scaleAt(ctr), kind = Math.floor(h01(sd + 3) * 4), n = [1, 0, 0], L = z1 - z0, lw = clamp(s * 0.05, 0.7, 1.6);
        const q = map(c, [x, GROUND, z0], [0, 0, L], [0, 1, 0]);   // u along it, v metres up
        const shrubs = (k, v) => { for (let i = 0; i < k; i++) bush(g, c, [x - 0.5, GROUND + v + h01(sd + 40 + i) * 0.4, lerp(z0 + 0.6, z1 - 0.6, h01(sd + 50 + i))], 0.55 + h01(sd + 60 + i) * 0.35, b.seed * 9 + i); };
        if (kind === 0) {   // blocks, their courses, a coping on top, the rain's stains
            shrubs(1 + Math.floor(h01(sd + 4) * 2), 1.1);
            const col = litN(c, mix(T.concrete, T.walls[b.wall], 0.25), n, ctr), dk = tone(col, -0.1, 0.08), hh = 1.2;
            poly(g, rect(q, 0, 1, 0, hh), col);
            if (s > 9) for (let v = 0.2; v < hh; v += 0.2) rule(g, q(0, v), q(1, v), dk, lw * 0.6, { alpha: 0.35, taper: false });
            if (s > 14) for (let r2 = 0; r2 < 6; r2++) for (let u = (r2 % 2) * 0.2; u < L; u += 0.4) rule(g, q(u / L, r2 * 0.2), q(u / L, r2 * 0.2 + 0.2), dk, lw * 0.5, { alpha: 0.25, taper: false });
            for (let k = 0; k < 4; k++) { const u = h01(sd + 10 + k) * 0.95; poly(g, rect(q, u, u + (0.15 + h01(sd + 14 + k) * 0.3) / L, hh - 0.2 - h01(sd + 18 + k) * 0.7, hh), dk, 0.3); }
            poly(g, rect(q, -0.01, 1.01, hh, hh + 0.08), tone(col, 0.07));
        } else if (kind === 1) {   // boards on two rails, weathered, the posts showing at the joints
            const col = litN(c, mix(T.wood[0], T.walls[b.wall], 0.2), n, ctr), dk = tone(col, -0.12, 0.08), hh = 1.5;
            poly(g, rect(q, 0, 1, 0, hh), col);
            for (let u = 0.12; u < L; u += 0.12 + h01(sd + Math.round(u * 10)) * 0.04) rule(g, q(u / L, 0.03), q(u / L, hh - 0.02), dk, lw * 0.55, { alpha: 0.5, taper: false });
            for (let u = 0; u <= L; u += 1.8) poly(g, rect(q, u / L, (u + 0.09) / L, 0, hh + 0.06), tone(col, -0.06, 0.05));
            for (let k = 0; k < 3; k++) { const u = h01(sd + 20 + k) * 0.9; poly(g, rect(q, u, u + 0.08 / L, 0.1, hh - 0.1), tone(col, 0.05), 0.5); }
            rule(g, q(0, hh), q(1, hh), tone(col, 0.06), lw, { taper: false });
        } else if (kind === 2) {   // a mesh on posts, a rail along its top, the garden's green behind it
            shrubs(2 + Math.floor(h01(sd + 4) * 2), 0.5);
            const pc2 = litN(c, mix(T.frame, T.violet, 0.3), n, ctr), hh = 1.15;
            for (let u = 0; u <= L + 0.01; u += L / Math.max(1, Math.round(L / 2))) line(g, c, [x, GROUND, z0 + u], [x, GROUND + hh, z0 + u], pc2, clamp(s * 0.05, 0.8, 2), { taper: false });
            line(g, c, [x, GROUND + hh, z0], [x, GROUND + hh, z1], pc2, clamp(s * 0.04, 0.8, 1.6), { taper: false });
            if (s > 10) for (let u = 0; u <= L + 0.01; u += 0.25) { if (u + 0.5 <= L) rule(g, q(u / L, 0), q((u + 0.5) / L, hh), pc2, 0.6, { alpha: 0.18, taper: false }); if (u >= 0.5) rule(g, q(u / L, 0), q((u - 0.5) / L, hh), pc2, 0.6, { alpha: 0.18, taper: false }); }
        } else {   // a hedge, clipped square, its leaves and its gaps
            const dk = litN(c, mix(T.leafDark, T.violet, 0.2), n, ctr), md = litN(c, T.leaf, n, ctr), hh = 1.3 + h01(sd + 5) * 0.3;
            poly(g, rect(q, 0, 1, 0, hh), dk);
            for (let i = 0, nn2 = Math.round(L * 7); i < nn2; i++) { const u = h01(sd + 100 + i), v = h01(sd + 200 + i) * hh, p = q(u, v); P.dab(g, p[0], p[1], s * (0.3 + h01(sd + 300 + i) * 0.25), s * (0.22 + h01(sd + 400 + i) * 0.15), h01(sd + 500 + i) * 3, v > hh * 0.6 ? md : tone(dk, 0.03), { alpha: 0.9, seed: sd + i }); }
            poly(g, rect(q, 0, 1, hh - 0.08, hh + 0.04), tone(md, 0.04), 0.7);
        }
    }
    // a painting made as the night's are: without its lights and with them, graded (a painting wider
    // than the frame is graded a frame's width at a time, overlapped, so that its local contrast
    // reaches as far as a frame's does)
    function graded(gg, paint) {
        const lc = document.createElement('canvas');
        lc.width = gg.canvas.width;
        lc.height = gg.canvas.height;
        const lg = lc.getContext('2d');
        lg.setTransform(gg.getTransform());
        LIGHTS = false;
        try { paint(gg); } finally { LIGHTS = true; }
        P.gouache(gg, 1);
        paint(lg);
        P.gouache(lg, 1);
        const X = XN(), cv = gg.canvas, w = cv.width, h = cv.height, m0 = gg.getTransform(), fw = Math.round(WF * Math.hypot(m0.a, m0.b));
        if (!X) { gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); gg.drawImage(lc, 0, 0); gg.restore(); return; }
        if (w <= fw) { X.nightGrade(gg, undefined, lg); return; }
        const m = Math.ceil((12 * fw) / WF) + 2, s = fw - 2 * m, tc = document.createElement('canvas'), tl = document.createElement('canvas'), out = [];
        tc.width = tl.width = fw;
        tc.height = tl.height = h;
        const tg = tc.getContext('2d'), tlg = tl.getContext('2d');
        for (let x0 = 0; x0 < w; x0 += s) {
            const ws = clamp(x0 - m, 0, w - fw), x1 = Math.min(w, x0 + s);
            tg.clearRect(0, 0, fw, h);
            tlg.clearRect(0, 0, fw, h);
            tg.drawImage(cv, -ws, 0);
            tlg.drawImage(lc, -ws, 0);
            X.nightGrade(tg, undefined, tlg);
            out.push([tg.getImageData(x0 - ws, 0, x1 - x0, h), x0]);
        }
        for (const [d, x] of out) gg.putImageData(d, x, 0);
    }
    function runLayer(env, view, L) {
        const X0 = L.X0;
        return Motion.sprite('town/' + view + '/' + L.name + '/night', { x: -X0, y: 0, w: W + 2 * X0, h: H }, env.k, (gg) => {
            gg.translate(-X0, 0);   // (painted in the wide camera's own frame)
            const c = runStation(view, L), w0 = W;
            W = w0 + 2 * X0;
            try { graded(gg, (g2) => runPaint(g2, c, L)); } finally { W = w0; }
            L.lamps = c.lamps.map((m) => ({ ...m, x: m.x - X0 }));
            L.mast = c.mast ? [c.mast[0] - X0, c.mast[1]] : null;
        });
    }
    // what is near, for the drawing in hand: 'near' (behind him: the path, the verge, the lamp) or
    // 'front' (the rail, the stair's top, the slope's lip); only the drawing in hand is kept
    const RUNLAMPS = new Map();
    function runNear(env, view, d, part) {
        const c = cam(view, d), own = 'town/' + c.view.name + '/', key = own + part + '/night';
        for (const k of [...Motion.cache.keys()]) if (k.startsWith('town/' + view + '@') && !k.startsWith(own)) Motion.cache.delete(k);
        for (const k of [...RUNLAMPS.keys()]) if (!k.startsWith(own)) RUNLAMPS.delete(k);
        const sp = Motion.sprite(key, { x: 0, y: 0, w: W, h: H }, env.k, (gg) => {
            graded(gg, (g2) => { c.lamps.length = 0; if (part === 'near') crestNear(g2, c); else crestFront(g2, c); });
            RUNLAMPS.set(key, c.lamps.slice());
        });
        return { sp, lamps: RUNLAMPS.get(key) ?? [] };
    }
    function backRun(g, env, view, t, o) {
        const d = runKey(view, o.z ?? 0), base = cam(view), c = cam(view, d), k = env.k ?? 1;
        Sky.night(g, env, base.view, t, o);   // (the sky is at infinity: it does not slide)
        const Ls = runLayers(view), shifts = Ls.map((L) => runShift(view, L, d, k));
        Ls.forEach((L, i) => { const sp = runLayer(env, view, L); g.save(); g.translate(shifts[i], 0); sp.draw(g); g.restore(); });
        const near = runNear(env, view, d, 'near');
        near.sp.draw(g);
        if (o.life !== false) {
            const star = (m, dx) => { if (m.s > 1.3) CelFilm.sparkle(g, m.x + dx, m.y, clamp(m.s * 1.7, 8, 70), t, { color: '#f2f6e4', alpha: 0.5, twinkle: 0.35, seed: Math.round(m.i) }); };
            Ls.forEach((L, i) => {
                for (const m of L.lamps ?? []) star(m, shifts[i]);
                if (L.mast && Math.floor(t / 0.75) % 2 === 0) { const [x, y] = [L.mast[0] + shifts[i], L.mast[1]]; P.glow(g, x, y, 10, 10, T.red, 0.9, 'screen'); P.dab(g, x, y, 3.2, 3.2, 0, T.red, { seed: 3 }); }
            });
            for (const m of near.lamps) star(m, 0);
        }
        c.dy = 0;
        return c;
    }
    function foreRun(g, env, view, t, o) {
        runNear(env, view, runKey(view, o.z ?? 0), 'front').sp.draw(g);
    }
    // (in the frame's neighbourhood, however near: the town's inFrame wants 6 m)
    const nearIn = (c, p, m = 300) => { if (c.depth(p) < 0.3) return false; const q = c.pt(p); return q[0] > -m && q[0] < W + m && q[1] < H + m * 2; };
    // (the paint of a thing near, unlit: on the path the lamp's light is its pool, laid on after)
    const darkLit = (c, col, n, p) => { const k = LIGHTS; LIGHTS = false; try { return litN(c, col, n, p); } finally { LIGHTS = k; } };
    // the z the frame covers at depth dmax, with a margin of m px
    const zSpan = (c, dmax, m = 120) => { const h = ((W / 2 + m) * dmax) / c.F; return [c.eye[2] - h, c.eye[2] + h]; };
    // a patch lying on the ground at (x, z), radii rx (across) and rz (along), its edge broken
    const groundBlob = (g, c, x, z, y, rx, rz, col, a, seed) => {
        const n = 14, pts = [];
        for (let i = 0; i < n; i++) { const t = (i / n) * 6.283, k = 0.78 + 0.34 * h01(seed * 31 + i); pts.push([x + Math.cos(t) * rx * k, y, z + Math.sin(t) * rz * k]); }
        poly(g, c.poly(pts), col, a);
    };
    // (what grows on the path and its verge takes the lamp's light as the ground does, from its pool)
    const GN = [0.3, 0.8, 0];
    // the crest's two worn tracks: their middles and half-widths along z
    const TRACKS = [[-26.95, 0.3, 11], [-28.55, 0.32, 23]];
    const trackEdge = (tr, z, side) => tr[0] + 0.07 * P.n1(tr[2] + 3, z * 0.23) + side * (tr[1] + 0.06 * P.n1(tr[2] + side * 5, z * 0.7) + 0.02 * P.n1(tr[2] + side * 7, z * 3.7));
    const inTrack = (x, z) => TRACKS.some((tr) => x > trackEdge(tr, z, -1) && x < trackEdge(tr, z, 1));
    // a blade of grass from its root on the ground at p3, h metres tall, leaning (dx, dz)
    function blade(g, c, p3, h, dx, dz, col, seed, wk = 1) {
        const a = c.pt(p3), m = c.pt([p3[0] + dx * 0.35, p3[1] + h * 0.6, p3[2] + dz * 0.35]), b = c.pt([p3[0] + dx, p3[1] + h, p3[2] + dz]), s = c.scaleAt(p3);
        P.stroke(g, [a, m, b], clamp(s * 0.0065 * wk, 0.7, 4.5), col, { t0: 1, t1: 0.08, alpha: 0.95, seed });
    }
    // the path from close to: packed earth and gravel, two tracks worn smooth by wheels and feet,
    // loose stones on the crown and at the edges, grit, a leaf, a twig,
    // the grass that creeps in from the verge
    function crestPath(g, c) {
        const xa = -CREST.x0, xb = -CREST.x1, y = CREST.y + 0.003, up = [0, 1, 0], ez = c.eye[2], [za, zb] = zSpan(c, c.eye[0] - xb + 0.8);
        const L = (col, p) => darkLit(c, col, up, p);
        const e0 = L(T.earth, [-27.75, y, ez]);
        // the bed: lighter far off, where it takes more of the sky
        const A = c.pt([xb, y, ez]), B = c.pt([xa, y, ez]), gr = g.createLinearGradient(0, A[1], 0, B[1]);
        gr.addColorStop(0, css(tone(L(T.earth, [xb, y, ez]), 0.015)));
        gr.addColorStop(1, css(tone(L(T.earth, [xa, y, ez]), -0.01)));
        const bed = boxed(c.poly([[xa, y, za - 1], [xa, y, zb + 1], [xb, y, zb + 1], [xb, y, za - 1]]));
        if (bed.length < 3) return;
        P.path(g, bed);
        g.fillStyle = gr;
        g.fill();
        // the ground's own unevenness: soft patches a little lighter or darker, a metre or so across
        for (let j = Math.floor(za) - 1; j <= Math.ceil(zb); j++) for (let k = 0; k < 4; k++) {
            const sd = j * 97 + k * 13 + 5000, x = lerp(xb + 0.1, xa - 0.1, h01(sd)), z = j + h01(sd + 1);
            groundBlob(g, c, x, z, y, 0.15 + h01(sd + 2) * 0.35, 0.3 + h01(sd + 3) * 0.6, h01(sd + 4) < 0.5 ? tone(e0, 0.025) : tone(e0, -0.03, 0.02), 0.45, sd);
        }
        // the tracks: packed smooth and lighter, a paler line down the middle of each
        // (feathered: three widths, each a little lighter, so that a track has no edge you could draw)
        for (const tr of TRACKS) for (const [w, a] of [[1.25, 0.22], [1, 0.3], [0.6, 0.3]]) {
            const le = [], ri = [];
            for (let z = za - 1; z <= zb + 1; z += 0.12) { const l = trackEdge(tr, z, -1), r2 = trackEdge(tr, z, 1), m = (l + r2) / 2; le.push(c.pt([m + (l - m) * w, y, z])); ri.push(c.pt([m + (r2 - m) * w, y, z])); }
            poly(g, le.concat(ri.reverse()), tone(L(T.earth, [tr[0], y, ez]), 0.028), a);
        }
        // stones, a cell of half a metre at a time, each the same wherever the camera stands
        const pal = [tone(T.earth, 0.06), tone(T.earth, -0.09, 0.05), mix(T.earth, pc('#cbb69c'), 0.4), mix(T.earth, pc('#97a3b8'), 0.35), tone(T.earth, 0.15), mix(T.earth, pc('#a89082'), 0.4)];
        for (let i = Math.floor(za / 0.5); i <= Math.ceil(zb / 0.5); i++) {
            const cz = (i + 0.5) * 0.5, cols = pal.map((p) => L(p, [-27.75, y, cz])), sh = L(tone(T.earth, -0.16, 0.08), [-27.75, y, cz]);
            for (let k = 0; k < 110; k++) {
                const sd = i * 4111 + k * 7 + 17, x = lerp(xb - 0.02, xa + 0.02, h01(sd)), z = (i + h01(sd + 1)) * 0.5;
                const tk = inTrack(x, z), edge = Math.min(Math.abs(x - xa), Math.abs(x - xb)) < 0.35;
                if (tk && h01(sd + 2) < 0.62) continue;
                const big = h01(sd + 3) < (edge ? 0.07 : 0.035), rad = big ? 0.022 + h01(sd + 4) * 0.026 : 0.004 + h01(sd + 4) ** 2.6 * 0.02;
                const p3 = [x, y + rad * 0.5, z], q = c.pt(p3), s = c.scaleAt(p3), sx = rad * s, sy = sx * (0.5 + 0.22 * h01(sd + 5));
                if (sx < 0.45) continue;
                const col = cols[Math.floor(h01(sd + 6) * cols.length)], rot = (h01(sd + 7) - 0.5) * 0.8;
                P.dab(g, q[0] + sx * 0.25, q[1] + sy * 0.5, sx * 2.2, sy * 1.5, rot, sh, { alpha: 0.5, seed: sd });
                P.dab(g, q[0], q[1], sx * 2, sy * 2, rot, col, { seed: sd + 1 });
                if (sx > 1.4) P.dab(g, q[0] - sx * 0.3, q[1] - sy * 0.4, sx * 0.9, sy * 0.7, rot, tone(col, 0.09), { alpha: 0.85, seed: sd + 2 });
            }
            // grit: specks too small to have a shade
            for (let k = 0; k < 240; k++) {
                const sd = i * 7919 + k * 3 + 23, x = lerp(xb, xa, h01(sd)), z = (i + h01(sd + 1)) * 0.5, q = c.pt([x, y, z]), s = c.scaleAt([x, y, z]), r = Math.max(0.55, s * 0.0035 * (0.6 + h01(sd + 2)));
                g.fillStyle = css(h01(sd + 3) < 0.5 ? tone(cols[0], 0.03) : h01(sd + 3) < 0.8 ? sh : cols[3], 0.75);
                g.fillRect(q[0] - r, q[1] - r * 0.6, r * 2, r * 1.2);
            }
        }
        // what lies on it: a dry leaf, a twig; on the crown between the tracks a tuft or a plantain
        for (let j = Math.floor(za) - 1; j <= Math.ceil(zb); j++) {
            const sd = j * 613 + 77;
            if (h01(sd) < 0.16) {   // a leaf, curled, its stalk
                const x = lerp(xb + 0.2, xa - 0.2, h01(sd + 1)), z = j + h01(sd + 2), a = h01(sd + 3) * 6.283, l = 0.035 + h01(sd + 4) * 0.03, lc = L(mix(T.wood[0], pc(h01(sd + 5) < 0.5 ? '#c09a6c' : '#9c7a6a'), 0.6), [x, y, z]);
                const tip = [x + Math.cos(a) * l, y + 0.004, z + Math.sin(a) * l], tl = [x - Math.cos(a) * l, y + 0.004, z - Math.sin(a) * l];
                const pts = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const t = (i / 8) * 6.283, w = 0.45 * l * Math.abs(Math.sin(t)); return [x + Math.cos(a) * l * Math.cos(t) - Math.sin(a) * w * Math.sign(Math.sin(t)), y + 0.006, z + Math.sin(a) * l * Math.cos(t) + Math.cos(a) * w * Math.sign(Math.sin(t))]; });
                poly(g, c.poly(pts.map((p) => [p[0] + 0.006, y, p[2] + 0.004])), tone(e0, -0.12, 0.07), 0.45);
                poly(g, c.poly(pts), lc);
                const s = c.scaleAt([x, y, z]);
                rule(g, c.pt(tl), c.pt(tip), tone(lc, -0.1, 0.06), clamp(s * 0.003, 0.6, 1.6), { seed: sd + 6, taper: false });
                rule(g, c.pt(tl), c.pt([tl[0] - Math.cos(a) * 0.015, y + 0.004, tl[2] - Math.sin(a) * 0.015]), tone(lc, -0.14, 0.06), clamp(s * 0.003, 0.6, 1.4), { seed: sd + 7, taper: false });
            }
            if (h01(sd + 10) < 0.12) {   // a twig, forked
                const x = lerp(xb + 0.15, xa - 0.15, h01(sd + 11)), z = j + h01(sd + 12), a = h01(sd + 13) * 6.283, l = 0.08 + h01(sd + 14) * 0.18, tc = L(mix(T.wood[1], T.ink, 0.25), [x, y, z]), s = c.scaleAt([x, y, z]);
                const p0 = [x, y + 0.006, z], p1 = [x + Math.cos(a) * l * 0.55, y + 0.008, z + Math.sin(a) * l * 0.55], p2 = [x + Math.cos(a + 0.15) * l, y + 0.006, z + Math.sin(a + 0.15) * l], p3 = [p1[0] + Math.cos(a - 0.7) * l * 0.3, y + 0.006, p1[2] + Math.sin(a - 0.7) * l * 0.3];
                P.stroke(g, [c.pt([p0[0] + 0.008, y, p0[2] + 0.005]), c.pt([p2[0] + 0.008, y, p2[2] + 0.005])], clamp(s * 0.007, 0.8, 3), tone(e0, -0.12, 0.07), { t0: 0.8, t1: 0.6, alpha: 0.4, seed: sd + 15 });
                P.stroke(g, [c.pt(p0), c.pt(p1), c.pt(p2)], clamp(s * 0.007, 0.8, 3), tc, { t0: 0.9, t1: 0.4, seed: sd + 16 });
                P.stroke(g, [c.pt(p1), c.pt(p3)], clamp(s * 0.005, 0.7, 2.2), tc, { t0: 0.9, t1: 0.3, seed: sd + 17 });
            }
            if (h01(sd + 20) < 0.3) {   // a tuft on the crown
                const x = -27.75 + (h01(sd + 21) - 0.5) * 0.45, z = j + h01(sd + 22);
                for (let k = 0, n = 4 + Math.floor(h01(sd + 23) * 6); k < n; k++) { const kk = h01(sd + 30 + k); blade(g, c, [x + (h01(sd + 40 + k) - 0.5) * 0.06, y, z + (h01(sd + 50 + k) - 0.5) * 0.06], 0.03 + kk * 0.06, (h01(sd + 60 + k) - 0.5) * 0.05, (h01(sd + 70 + k) - 0.5) * 0.06, litN(c, kk < 0.4 ? T.grassDark : T.grass, GN, [x, y, z]), sd + k); }
            }
            if (h01(sd + 80) < 0.1) {   // a plantain's rosette pressed flat at the edge
                const xe = h01(sd + 81) < 0.5 ? xb + 0.12 : xa - 0.12, z = j + h01(sd + 82), lc = litN(c, mix(T.grassDark, T.leafDark, 0.5), up, [xe, y, z]);
                for (let k = 0; k < 6; k++) { const a = (k / 6) * 6.283 + h01(sd + 83), l = 0.05 + h01(sd + 84 + k) * 0.04; groundBlob(g, c, xe + Math.cos(a) * l * 0.55, z + Math.sin(a) * l * 0.55, y + 0.004, 0.018 + Math.abs(Math.cos(a)) * l * 0.35, 0.018 + Math.abs(Math.sin(a)) * l * 0.35, tone(lc, k % 2 ? 0.04 : 0), 1, sd + 90 + k); }
            }
        }
        // the edges: the gravel thins into a darker rim where the grass's roots hold the earth
        for (const [xe, dir] of [[xb, 1], [xa, -1]]) {
            const le = [], ri = [];
            for (let z = za - 1; z <= zb + 1; z += 0.1) { const w = 0.07 + 0.05 * (P.n1(dir > 0 ? 3 : 4, z * 2.3) * 0.5 + 0.5); le.push(c.pt([xe, y, z])); ri.push(c.pt([xe + dir * w, y, z])); }
            poly(g, le.concat(ri.reverse()), tone(L(T.earth, [xe, y, ez]), -0.05, 0.05), 0.55);
        }
    }
    // the far edge of the path: the grass of the landward slope's shoulder against the town beyond,
    // mown short, a taller weed here and there gone to seed, the odd fleabane in flower
    function crestVerge(g, c) {
        const xb = -CREST.x1, [za, zb] = zSpan(c, c.eye[0] - xb + 0.8), y = CREST.y;
        const yAt = (x) => (x > xb ? y : y - (xb - x) * 1.03);
        for (let j = Math.floor(za / 0.08); j <= Math.ceil(zb / 0.08); j++) {
            const sd = j * 131 + 4000;
            if (h01(sd) < 0.18) continue;
            const x = xb + 0.12 - h01(sd + 1) * 0.55, z = (j + h01(sd + 2)) * 0.08, p = [x, yAt(x), z];
            for (let k = 0, n = 2 + Math.floor(h01(sd + 3) * 5); k < n; k++) {
                const kk = h01(sd + 10 + k), h = 0.03 + h01(sd + 20 + k) ** 1.5 * 0.17;
                blade(g, c, [p[0] + (h01(sd + 30 + k) - 0.5) * 0.04, p[1], p[2] + (h01(sd + 40 + k) - 0.5) * 0.04], h, (h01(sd + 50 + k) - 0.5) * 0.05, (h01(sd + 60 + k) - 0.5) * h * 0.7, litN(c, kk < 0.35 ? T.grassDark : kk < 0.85 ? T.grass : T.grassLit, GN, p), sd + k);
            }
            if (h01(sd + 70) < 0.045) {   // a weed standing up out of it: its stem, two leaves, a head
                const h = 0.28 + h01(sd + 71) * 0.32, lean = (h01(sd + 72) - 0.5) * 0.12, gc = litN(c, mix(T.grassDark, T.grass, 0.5), GN, p), top = [p[0], p[1] + h, p[2] + lean], s = c.scaleAt(top);
                P.stroke(g, [c.pt(p), c.pt([p[0], p[1] + h * 0.55, p[2] + lean * 0.4]), c.pt(top)], clamp(s * 0.006, 0.8, 2.4), gc, { t0: 1, t1: 0.5, seed: sd + 73 });
                for (const sg of [-1, 1]) { const b = [p[0], p[1] + h * (0.3 + 0.12 * sg), p[2] + lean * 0.3]; P.stroke(g, [c.pt(b), c.pt([b[0], b[1] + 0.05, b[2] + sg * 0.06])], clamp(s * 0.012, 1, 4), gc, { t0: 0.5, t1: 0.1, seed: sd + 74 + sg }); }
                const q = c.pt(top), kind = h01(sd + 75);
                if (kind < 0.55) P.dab(g, q[0], q[1] - s * 0.02, s * 0.022, s * 0.06, lean * 3, litN(c, mix(T.grassLit, T.wood[0], 0.45), GN, top), { seed: sd + 76 });   // a foxtail's head
                else for (let k = 0; k < 4; k++) { const fq = c.pt([top[0], top[1] + h01(sd + 80 + k) * 0.03, top[2] + (k - 1.5) * 0.025]); P.dab(g, fq[0], fq[1], s * 0.018, s * 0.012, 0, litN(c, mix(T.frame, T.cloth[3], 0.2), GN, top), { seed: sd + 85 + k }); P.dab(g, fq[0], fq[1], s * 0.006, s * 0.005, 0, litN(c, T.cloth[3], GN, top), { seed: sd + 90 + k }); }   // fleabane's daisies
            }
        }
    }
    // a crest lamp from close to: a tapered steel post set behind the path's far edge, its seam, its
    // number plate and a weathered notice, rust run from the seam, the bracket going up out of the
    // frame to the head (its light: lampHead's halo and pool)
    function crestPost(g, c, l) {
        const x = l.x, z = l.z, y0 = CREST.y - 0.35, y1 = CREST.y + 5.6, h = [x + 1.1 * l.dir, CREST.y + 5.35, z], mid3 = [x, CREST.y + 2.5, z];
        if (!nearIn(c, mid3, 400)) return;
        const s = c.scaleAt(mid3), rad = (yy) => 0.078 - 0.022 * ((yy - y0) / (y1 - y0)), at = (yy, u) => c.pt([x, yy, z + (u * 2 - 1) * rad(yy)]);
        const body = litN(c, mix(T.pole, T.frame, 0.2), [1, 0.1, 0], mid3), seam = CREST.y + 2.45, ys = [y0, seam, y1];
        const band = (u0, u1, col, a, ya = y0, yb = y1) => poly(g, [at(ya, u0), at(yb, u0), at(yb, u1), at(ya, u1)], col, a);
        band(0, 1, body, 1);
        band(0.08, 0.3, tone(body, 0.07), 0.8);          // the sky on its rounded side
        band(0.7, 1, tone(body, -0.09, 0.07), 0.7);       // and its shade
        band(0.86, 1, tone(body, -0.14, 0.1), 0.5);
        // the seam where its two lengths meet: a collar a little wider, its shade under it
        poly(g, [c.pt([x, seam + 0.05, z - rad(seam) - 0.01]), c.pt([x, seam + 0.05, z + rad(seam) + 0.01]), c.pt([x, seam - 0.03, z + rad(seam) + 0.01]), c.pt([x, seam - 0.03, z - rad(seam) - 0.01])], tone(body, 0.03));
        band(0, 1, tone(body, -0.12, 0.08), 0.5, seam - 0.09, seam - 0.03);
        // rust run down from the seam, and from a bolt lower down
        const rust = litN(c, mix(body, pc('#8c6a5c'), 0.55), [1, 0, 0], mid3);
        for (let k = 0; k < 4; k++) { const u = 0.2 + h01(k * 7 + 300) * 0.6, len = 0.15 + h01(k * 7 + 301) * 0.55; band(u, u + 0.05 + h01(k * 7 + 302) * 0.05, rust, 0.35 + 0.2 * h01(k * 7 + 303), seam - 0.03 - len, seam - 0.03); }
        // the number plate, square to the river, and a notice gone pale under its tape
        const pl = map(c, [x + rad(CREST.y + 1.6) + 0.004, CREST.y + 1.6, z - 0.11], [0, 0, 0.22], [0, 0.3, 0]), pc0 = litN(c, T.frame, [1, 0, 0], mid3);
        poly(g, rect(pl, 0, 1, 0, 1), pc0);
        poly(g, rect(pl, 0, 1, 0, 0.06), tone(pc0, -0.1, 0.06), 0.8);
        for (const [u, v] of [[0.1, 0.12], [0.9, 0.12], [0.1, 0.88], [0.9, 0.88]]) { const q = pl(u, v); P.dab(g, q[0], q[1], s * 0.012, s * 0.012, 0, tone(pc0, -0.2, 0.1), { seed: 7 }); }
        const cell = (i) => { const o = pl(0.2 + i * 0.3, 0.78), e = pl(0.47 + i * 0.3, 0.78), d = pl(0.2 + i * 0.3, 0.28); return { o, u: [e[0] - o[0], e[1] - o[1]], v: [d[0] - o[0], d[1] - o[1]] }; };
        P.letter(g, '37', cell, { col: litN(c, T.ink, [1, 0, 0], mid3), w: clamp(s * 0.012, 1, 3) });
        const nt = map(c, [x + rad(CREST.y + 1.05) + 0.004, CREST.y + 0.95, z - 0.07], [0, 0, 0.14], [0, 0.2, 0]), ntc = litN(c, mix(T.cloth[3], T.frame, 0.55), [1, 0, 0], mid3);
        poly(g, rect(nt, 0, 1, 0, 1), ntc, 0.85);
        for (const v of [0.3, 0.45, 0.6]) rule(g, nt(0.15, v), nt(0.85, v), tone(ntc, -0.16, 0.08), clamp(s * 0.006, 0.7, 1.6), { seed: 40 + v * 10, alpha: 0.6 });
        poly(g, rect(nt, -0.05, 1.05, 0.88, 1.02), tone(ntc, 0.06), 0.7);
        // the bracket: up, then out over the path to the head, a stay under it
        const pw = clamp(s * 0.09, 1, 14), bc = litN(c, mix(T.pole, T.frame, 0.2), [1, 0.6, 0], [x, y1, z]);
        line(g, c, [x, y1 - 0.15, z], [x + 0.35 * l.dir, y1 + 0.02, z], bc, pw, { taper: false, seed: 61 });
        line(g, c, [x + 0.35 * l.dir, y1 + 0.02, z], h, bc, pw * 0.9, { taper: false, seed: 62 });
        line(g, c, [x, y1 - 0.75, z], [x + 0.55 * l.dir, y1 - 0.1, z], bc, pw * 0.55, { taper: false, seed: 63 });
        const hs = c.scaleAt(h), q = c.pt(h);   // its head (as lampHead's; its light is crestNear's)
        P.dab(g, q[0], q[1] - hs * 0.05, hs * 0.64, hs * 0.2, 0, airy(c, mix(T.pole, T.frame, 0.2), h), { seed: 7 });
        P.dab(g, q[0], q[1] + hs * 0.06, hs * 0.5, Math.max(1.2, hs * 0.1), 0, TUBE, { seed: 8 });
        if (c.depth(h) > 1) c.lamps.push({ x: q[0], y: q[1] + hs * 0.08, s: hs, i: l.z });
    }
    // (a crest lamp's head, where lampHead puts it)
    const headOf = (l) => [l.x + 1.1 * l.dir, CREST.y + 5.35, l.z];
    function crestNear(g, c) {
        const posts = CLAMPS.filter((l) => l.x < 0 && Math.abs(l.z - c.eye[2]) < 9);
        crestPath(g, c);
        for (const l of posts) crestPost(g, c, l);
        crestVerge(g, c);
        if (!LIGHTS || !posts.length) return;
        // the lamps' light (lampHead's): its pools only on what is painted here, the path, its verge
        // and the post's foot (past the path's far edge we see the town, forty metres off, which
        // the pool does not reach); then its halo, in the air
        const cv = g.canvas, mk = document.createElement('canvas');
        mk.width = cv.width;
        mk.height = cv.height;
        mk.getContext('2d').drawImage(cv, 0, 0);
        for (const l of posts) { const h = headOf(l); pool(g, c, [h[0] + l.dir * 0.3, CREST.y, h[2]], 4.6, POOLC, 0.55); pool(g, c, [h[0] + l.dir * 0.15, CREST.y, h[2]], 1.9, POOLW, 0.4); }
        g.save();
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.globalCompositeOperation = 'destination-in';
        g.drawImage(mk, 0, 0);
        g.restore();
        for (const l of posts) { const h = headOf(l), s = c.scaleAt(h), q = c.pt(h); if (c.depth(h) < 1) continue; P.glow(g, q[0], q[1] + s * 0.12, s * 2.6, s * 2, LAMPC, 0.4, 'screen'); P.glow(g, q[0], q[1] + s * 0.08, s * 0.9, s * 0.5, TUBE, 0.5, 'screen'); }
    }
    // the rail along the path's river side, from close to: posts of steel pipe, two rails clamped to
    // their river faces, painted and weathered (chips, rust at the clamps and the joints, a run down
    // from them), a gap where the steps go down to the low ground
    const SGAP = [STAIR.z - 0.2, STAIR.z + STAIR.w + 0.2];
    function crestRail(g, c) {
        const xr = -(CREST.x0 + 0.25), [za, zb] = zSpan(c, c.eye[0] - xr, 160), paint = mix(T.frame, T.violet, 0.3), y = CREST.y;
        const posts = [];
        for (let z = Math.ceil(za / 2) * 2; z <= zb; z += 2) if (z < SGAP[0] - 0.3 || z > SGAP[1] + 0.3) posts.push(z);
        for (const z of SGAP) if (z > za && z < zb) posts.push(z);
        posts.sort((a, b) => a - b);
        const P3 = (x, yy, z) => c.pt([x, yy, z]);
        // the posts: a cylinder each, its cap, a collar of concrete where it goes into the path
        for (const z of posts) {
            const r = 0.03, p = [xr, y + 0.5, z], s = c.scaleAt(p), body = litN(c, paint, [1, 0.15, 0], p), sd = Math.round(z * 10) + 9000;
            const cyl = (u0, u1, col, a, ya = y, yb = y + 1.04) => poly(g, [P3(xr, ya, z - r + 2 * r * u0), P3(xr, yb, z - r + 2 * r * u0), P3(xr, yb, z - r + 2 * r * u1), P3(xr, ya, z - r + 2 * r * u1)], col, a);
            const foot = litN(c, T.concrete, [0.5, 1, 0], [xr, y, z]), fq = P3(xr, y + 0.012, z);
            P.dab(g, fq[0], fq[1], s * 0.15, s * 0.04, 0, foot, { seed: sd });
            cyl(0, 1, body, 1);
            cyl(0.1, 0.32, tone(body, 0.07), 0.85);
            cyl(0.68, 1, tone(body, -0.1, 0.07), 0.7);
            for (let k = 0; k < 3; k++) { const v = h01(sd + k) * 0.8, u = 0.15 + h01(sd + 5 + k) * 0.6; cyl(u, u + 0.12, litN(c, mix(paint, pc('#8c6a5c'), 0.6), [1, 0, 0], p), 0.45, y + v, y + v + 0.04 + h01(sd + 9 + k) * 0.12); }   // rust, chips
            const cq = P3(xr, y + 1.045, z);
            P.dab(g, cq[0], cq[1], s * r * 2.3, s * r * 0.9, 0, litN(c, paint, [0.3, 1, 0], p), { seed: sd + 20 });   // its cap
            const gc = litN(c, T.grass, [0.55, 0.7, 0], [xr, y, z]);
            for (let k = 0; k < 5; k++) blade(g, c, [xr + 0.04 + h01(sd + 30 + k) * 0.05, y, z + (h01(sd + 40 + k) - 0.5) * 0.12], 0.04 + h01(sd + 50 + k) * 0.08, 0.01, (h01(sd + 60 + k) - 0.5) * 0.06, gc, sd + 70 + k);
        }
        // the two rails, in front of the posts, a length between each post and the next
        for (const [yb, r, nb] of [[y + 0.55, 0.024, 0], [y + 1.0, 0.024, 1]]) {
            const xb = xr + 0.055;
            for (let i = 0; i + 1 < posts.length; i++) {
                const z0 = posts[i], z1 = posts[i + 1];
                if (z0 >= SGAP[0] - 0.01 && z1 <= SGAP[1] + 0.01) continue;   // (the gap: the steps go down there)
                const p = [xb, yb, (z0 + z1) / 2], s = c.scaleAt(p), sd = Math.round(z0 * 10) * 3 + nb + 20000;
                const body = litN(c, paint, [1, 0.1, 0], p), top = litN(c, paint, [0.4, 1, 0], p), under = litN(c, paint, [0.6, -0.8, 0], p);
                const band = (v0, v1, col, a, ua = z0, ub = z1) => poly(g, [P3(xb, yb + r * v1, ua), P3(xb, yb + r * v1, ub), P3(xb, yb + r * v0, ub), P3(xb, yb + r * v0, ua)], col, a);
                band(-1, 1, body, 1);
                band(0.35, 1, top, 0.9);
                band(0.72, 0.95, tone(top, 0.06), 0.8);
                band(-1, -0.45, under, 0.85);
                band(-1, -0.82, tone(body, 0.02), 0.5);
                // chips and rust spots along it, and what has run down its underside
                for (let k = 0, n = Math.round((z1 - z0) * 5); k < n; k++) {
                    const u = lerp(z0, z1, h01(sd + k * 3)), w = 0.01 + h01(sd + k * 3 + 1) * 0.04, rusty = h01(sd + k * 3 + 2) < 0.45;
                    band(-0.6 + h01(sd + k * 5) * 1.2, -0.3 + h01(sd + k * 5) * 1.2, rusty ? litN(c, mix(paint, pc('#8c6a5c'), 0.65), [1, 0, 0], p) : tone(body, -0.08, 0.05), 0.55, u, u + w);
                }
                // the clamps where it meets a post: a band round it, its bolt
                for (const [zc, sg] of [[z0, 1], [z1, -1]]) {
                    if (zc === SGAP[0] && sg < 0 || zc === SGAP[1] && sg > 0) continue;
                    band(-1.25, 1.25, tone(body, -0.03), 1, zc - 0.035, zc + 0.035);
                    band(0.4, 1.25, tone(top, 0.02), 0.9, zc - 0.035, zc + 0.035);
                    const bq = P3(xb + r, yb, zc);
                    P.dab(g, bq[0], bq[1], s * 0.018, s * 0.018, 0, tone(body, -0.14, 0.08), { seed: sd + 7 });
                    band(-1, -0.4, litN(c, mix(paint, pc('#8c6a5c'), 0.6), [1, 0, 0], p), 0.5, zc - 0.05 * sg - 0.02, zc - 0.05 * sg + 0.02);
                }
                // a rail ends at the gap in a domed cap
                for (const zc of [z0, z1]) if (zc === SGAP[0] || zc === SGAP[1]) { const q = P3(xb, yb, zc + (zc === SGAP[0] ? -0.012 : 0.012)); P.dab(g, q[0], q[1], s * r * 1.4, s * r * 2.2, 0, tone(top, 0.03), { seed: sd + 11 }); }
            }
        }
    }
    // the steps' top: their handrails' first posts at the gap, the rails going down the slope out
    // of the frame, the concrete's top edge
    function crestStairTop(g, c) {
        const z0 = STAIR.z, z1 = STAIR.z + STAIR.w, top = -CREST.x0, ctr = [top, CREST.y, (z0 + z1) / 2];
        if (!nearIn(c, ctr, 500)) return;
        const s = c.scaleAt(ctr), col = litN(c, T.concrete, [0.78, 0.62, 0], ctr), rc = litN(c, mix(T.frame, T.violet, 0.3), [1, 0.2, 0], ctr);
        const q = (u, v) => c.pt([lerp(top, -21.5, v), lerp(CREST.y, PLAIN, v), lerp(z0, z1, u)]);
        poly(g, [q(-0.05, 0), q(1.05, 0), q(1.05, 0.3), q(-0.05, 0.3)], tone(col, -0.04));
        for (let k = 0; k < 5; k++) { const v0 = k / 14, v1 = (k + 0.55) / 14; poly(g, [q(0, v0), q(1, v0), q(1, v1), q(0, v1)], tone(col, 0.05)); rule(g, q(0, v0), q(1, v0), tone(col, -0.12, 0.08), clamp(s * 0.012, 0.8, 4), { seed: 500 + k, taper: false }); }
        for (const u of [-0.05, 1.05]) {
            const zz = lerp(z0, z1, u);
            line(g, c, [top, CREST.y, zz], [top, CREST.y + 0.88, zz], rc, clamp(s * 0.045, 1, 16), { taper: false, seed: 510 + u * 10 });
            line(g, c, [top, CREST.y + 0.85, zz], [-21.5, PLAIN + 0.85, zz], rc, clamp(s * 0.04, 1, 14), { taper: false, seed: 520 + u * 10 });
            const cq = c.pt([top, CREST.y + 0.885, zz]);
            P.dab(g, cq[0], cq[1], s * 0.06, s * 0.03, 0, tone(rc, 0.05), { seed: 530 + u * 10 });
        }
    }
    // the lip of the river's slope at the frame's foot: its grass, mown short and grown back, a
    // clover head, the odd stem that has been missed standing up in front of the path
    function crestLip(g, c) {
        const xa = -CREST.x0, [za, zb] = zSpan(c, c.eye[0] - xa, 200), yAt = (x) => (x < xa ? CREST.y : CREST.y - (x - xa) * ((CREST.y - PLAIN) / (-21.5 - xa)));
        const n = [0.78, 0.62, 0], gcol = litN(c, T.grass, n, [xa + 0.3, yAt(xa + 0.3), c.eye[2]]);
        // (where the steps go down there is concrete, not grass)
        const gap = (z) => z > STAIR.z - 0.08 && z < STAIR.z + STAIR.w + 0.08;
        for (const [a, b] of [[za - 1, STAIR.z - 0.08], [STAIR.z + STAIR.w + 0.08, zb + 1]]) if (b > a) poly(g, c.poly([[xa, CREST.y, a], [xa, CREST.y, b], [xa + 1.2, yAt(xa + 1.2), b], [xa + 1.2, yAt(xa + 1.2), a]]), gcol);
        for (let j = Math.floor(za / 0.04); j <= Math.ceil(zb / 0.04); j++) {
            const sd = j * 53 + 7000, z = (j + h01(sd)) * 0.04;
            if (gap(z)) continue;
            // (only what grows within a hand's breadth of the edge stands up into the frame: the slope
            // falls away under it faster than we look down)
            for (let k = 0; k < 5; k++) {
                const x = xa - 0.04 + h01(sd + 1 + k) ** 0.8 * 0.22, p = [x, yAt(x), z + (h01(sd + 5 + k) - 0.5) * 0.04], kk = h01(sd + 10 + k), h = 0.05 + h01(sd + 15 + k) ** 1.4 * 0.32;
                blade(g, c, p, h, -0.03 - h01(sd + 20 + k) * 0.06, (h01(sd + 25 + k) - 0.5) * h * 0.9, litN(c, kk < 0.4 ? T.grassDark : kk < 0.88 ? T.grass : T.grassLit, [0.5, 0.8, 0], p), sd + k * 3, 1.5);
            }
            if (h01(sd + 30) < 0.012) {   // a white clover's head on its stalk
                const p = [xa + 0.05, CREST.y - 0.04, z], top = [p[0] - 0.01, p[1] + 0.1, z], q = c.pt(top), s = c.scaleAt(top);
                blade(g, c, p, 0.1, -0.01, 0, gcol, sd + 31);
                P.dab(g, q[0], q[1], s * 0.022, s * 0.02, 0, litN(c, T.frame, GN, top), { seed: sd + 32 });
                P.dab(g, q[0] + s * 0.004, q[1] + s * 0.006, s * 0.012, s * 0.008, 0, litN(c, mix(T.frame, T.cloth[1], 0.4), GN, top), { seed: sd + 33 });
            }
            if (h01(sd + 40) < 0.006) {   // a stem the mower missed, gone to seed, standing up across the path's edge
                const p = [xa + 0.18, yAt(xa + 0.18), z], h = 0.55 + h01(sd + 41) * 0.35, lean = (h01(sd + 42) - 0.5) * 0.2, tip = [p[0] - 0.05, p[1] + h, z + lean], s = c.scaleAt(tip), sc = litN(c, mix(T.grassDark, T.grass, 0.4), [0.5, 0.8, 0], tip);
                P.stroke(g, [c.pt(p), c.pt([p[0] - 0.02, p[1] + h * 0.5, z + lean * 0.3]), c.pt(tip)], clamp(s * 0.007, 1, 4), sc, { t0: 1, t1: 0.4, seed: sd + 43 });
                const hq = c.pt(tip);
                P.dab(g, hq[0], hq[1] - s * 0.03, s * 0.03, s * 0.08, lean * 2, litN(c, mix(T.grassLit, T.wood[0], 0.5), [0.5, 0.8, 0], tip), { seed: sd + 44 });
                for (const sg of [-1, 1]) { const b = [p[0] - 0.01, p[1] + h * (0.35 + 0.1 * sg), z + lean * 0.35]; P.stroke(g, [c.pt(b), c.pt([b[0], b[1] + 0.06, b[2] + sg * 0.08])], clamp(s * 0.014, 1, 5), sc, { t0: 0.5, t1: 0.1, seed: sd + 45 + sg }); }
            }
        }
    }
    function crestFront(g, c) {
        crestRail(g, c);
        crestLip(g, c);
        crestStairTop(g, c);
    }
    // ------------------------------------------------------------------ the views at first light
    // a view's painting at first light: without its lights and with them, what they add at DLIGHT
    // (fall: a painting for each drawing, as the camera rises; only the one in hand is kept)
    function dawnSprite(env, view, part, rise = 0) {
        const c = cam(view, rise), key = 'town/' + c.view.name + '/' + part + '/dawn';
        if (VIEWS[view].rise) for (const k of [...Motion.cache.keys()]) if (k.startsWith('town/' + view + '@') && !k.startsWith(key + '@')) Motion.cache.delete(k);
        return Motion.sprite(key, { x: 0, y: 0, w: W, h: H }, env.k, (gg) => withDawn(() => {
            const lc = document.createElement('canvas');
            lc.width = gg.canvas.width;
            lc.height = gg.canvas.height;
            const lg = lc.getContext('2d');
            lg.setTransform(gg.getTransform());
            LIGHTS = false;
            try { paintView(gg, view, part, false, rise); } finally { LIGHTS = true; }
            P.gouache(gg, 1);
            paintView(lg, view, part, false, rise);
            P.gouache(lg, 1);
            addLights(gg, lc, DLIGHT);
        }));
    }
    function backD(g, env, view, t, o) {
        const rise = VIEWS[view].rise ? Math.max(0, o.rise ?? 0) : 0, c = cam(view, rise);
        return withDawn(() => {
            Sky.dawn(g, env, c.view, t, o);
            dawnSprite(env, view, 'all', rise).draw(g);
            if (o.life !== false) liveN(g, env, view, t, o, c);
            c.dy = 0;
            return c;
        });
    }
    /** What stands in front of the figures in a night view (the rail's end under the viaduct, near grass on the bank). */
    function fore(g, env, view, t = 0, o = {}) {
        if (VIEWS[view]?.run) return foreRun(g, env, view, t, o);
        const c = cam(view);
        if (!c.night || c.dawn) return;
        const dy = c.cyl ? TILT * clamp(o.tilt ?? 0) : 0;
        if (c.setShift) c.setShift(0);
        g.save();
        g.translate(0, dy);
        foreSprite(env, view).draw(g);
        g.restore();
        if (c.setShift) c.setShift(dy);
    }
    /**
     * How a figure is lit at night where it stands, on the same grade as the painting: (x, z) on
     * floor y in the view's camera; k −1…1, how much a part of it turns to the nearest light;
     * ev the sky's events (verse 2: the beam's light is the sky-events agent's to add).
     */
    function under(view, col, x, z, y = 7.5, t = 0, k = 0, ev) {
        const R = VIEWS[view]?.run, c = R ? cam(view, (z - VIEWS[view].marks.run[1]) * R.dir) : cam(view), p = [x, y + 0.9, z], cc = P.C(col);
        if (c.dawn) return withDawn(() => {
            // (at first light the light that turns is the sunrise's glow, low upstream)
            const te = [c.eye[0] - x, 0, c.eye[2] - z], tl = Math.hypot(te[0], te[2]) || 1, n = [te[0] / tl * 0.5 + EASTV[0] * k * 0.8, 0.45 + EASTV[1] * k * 0.8, te[2] / tl * 0.5 + EASTV[2] * k * 0.8];
            LIGHTS = false;
            let a;
            try { a = litD(c, cc, n, p); } finally { LIGHTS = true; }
            const b = litD(c, cc, n, p);
            return [0, 1, 2].map((j) => clamp(a[j] + Math.max(0, b[j] - a[j]) * DLIGHT, 0, 255));
        });
        let best = null, be = 0;
        for (const q of nightLights()) { const d2 = (q[0] - x) ** 2 + (q[1] - p[1]) ** 2 + (q[2] - z) ** 2, e = q[4] * Math.exp(-d2 / (q[3] * q[3])); if (e > be) { be = e; best = q; } }
        const te = [c.eye[0] - x, 0, c.eye[2] - z], tl = Math.hypot(te[0], te[2]) || 1, n = [te[0] / tl * 0.5, 0.45, te[2] / tl * 0.5];
        if (best) { const lx = best[0] - x, ly = best[1] - p[1], lz = best[2] - z, ll = Math.hypot(lx, ly, lz) || 1; n[0] += (lx / ll) * k * 0.8; n[1] += (ly / ll) * k * 0.8; n[2] += (lz / ll) * k * 0.8; }
        void ev;
        return nightPaint(c, cc, n, p);
    }
    // (where the round cloud waits in groundDawn, on the frame: 17 m over her mark, as sets/skyev.js
    // puts it, and its size for SkyEv.round in screen space: the 3 m cloud at that depth over its 34 px)
    {
        const c = cam('groundDawn'), p = [AKANE[0], PLAIN + 17, AKANE[1]], q = c.pt(p);
        VIEWS.groundDawn.marks.cloud = [Math.round(q[0]), Math.round(q[1])];
        VIEWS.groundDawn.marks.cloudSize = Math.round(((3 * VIEWS.groundDawn.f) / c.depth(p) / 34) * 100) / 100;
    }
    /** under() as a light for a figure standing at (x, y, z): (col, k) → colour. */
    const light = (view, x, y, z, t = 0, ev) => (col, k = 0) => under(view, col, x, z, y, t, k, ev);
    return { VIEWS, RAIL, CHIMNEY, TILT, MACH, BASES, cam, back, fore, under, light, train, can, T, moundY };
})();
