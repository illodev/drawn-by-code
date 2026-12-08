// i-ran · the film's figures seen whole: Mob. Needs Cel, CelPaint, CelFilm.
//
// The crowd of a background (people at the stalls, people going home), and Riku when a shot
// sees him whole and from behind (CAST.riku: his build measured on his close-up, his own
// paints, his tousled hair from behind, the headphones round his neck and the walkman on his
// belt with its lead). Each one is a body
// before it is a drawing: a skeleton in metres (a build measured in heads, its joints, the
// lengths of its bones), put in a pose (a stance with the weight on one leg, or a walk: feet
// that plant and roll from heel to toe, knees found from them, hips that drop on the side of
// the leg in the air, shoulders that turn against them), and projected by the SHOT'S OWN
// CAMERA. So the far foot of a stride is higher on the paving and smaller, a hem is the near
// half of a ring seen from above, a body turned three quarters is narrower, and the feet are
// on the floor the set draws. Then it is dressed: every limb a contour of its own (a calf
// swells higher on its outer side and lower on its inner one and thins to the ankle), every
// garment a tube of rings round the body that hangs from where it is held (a top blouses
// over a waistband, a skirt goes round both legs where they are), shoes as solids.
//
// The manner is the one of the film's reference for such figures (a still of customers seen
// from behind in a shop, given by the user in round 7): flat middle colours with ONE
// hard-edged second tone, a thin dark line, hair as one dark shape with a silhouette of its
// own, clothes that say they are loose with a few fold lines, a dark shadow on the floor.
// Every paint goes through the light the shot gives (the set's own at the figure's place).
//
// Hands: no near figure shows one. They are in the pockets, or in front of the body with
// what is carried (the forearm goes round the waist and the body hides it): that is staging,
// so that no grip is invented (skill hands: a grip is traced on a reference and approved on
// a sheet). Far walkers whose arms swing end in a mitt a few units long.
//
//   Mob.draw(g, cam, who, x, z, L, o)   who: a name of Mob.CAST, or its own options.
//       x, z: where it stands on the floor, in the set's metres. o: psi (its heading: 0 its
//       back to us, π its face), ph (the walk's phase in cycles; without it, it stands),
//       stride (m to a cycle), up (0…1: it lifts its head), turn (rad: its head turned to
//       its right), tilt (rad: its head leant to one side, in the back view), torso (rad: its
//       chest turned to its right on planted feet), blink (0…1), shade (−1 | 1: the screen
//       side its second tone is on), and anything of the cast's. Standing: on (−1…1: the leg
//       its weight is on) and feet ([[right, forward], …] in metres: where each foot is
//       planted, so that `on` can go from one leg to the other without the feet moving).
//       arms: a mode for both arms or one per arm ('swing', 'pocket', 'front', 'strap',
//       'carry', and 'shelf': the hand up at a shelf in front of the chest, with reach
//       [inwards, up, forward] in metres from the shoulder, and elbow: how far it drops).
//       armAt: [left, right], an arm solved outside in the world's metres ({ e, w, own }): the
//       figure hangs it from its shoulder (Mob.shoulders says where that is)
//   Mob.cat(g, cam, x, z, L, o)         a cat sitting on the floor, seen from behind.
//       o: coat ('calico'; a tabby without it), tail (its tip, 0…1), up (it looks up),
//       look (−1…1: its head turned to screen left … right), ear (±1: that ear turns)
//   Mob.sheetCam(X, Y, S, dist)         a camera for a model sheet: the floor point (0, 0) at
//       (X, Y), S units to the metre there, seen from eye height at dist metres
// cam: (x, y, z) → [X, Y, s] in the frame's units, with cam.eye = [x, y, z] (and cam.fwd, the
// unit direction it looks in, for a camera that does not look down +z).
// L: the light, (paint, k) → paint with k how the surface takes it (−1 turned away … 1
// facing), or a number for a sheet with no place in it (0 dusk … 1 lamps).
const Mob = (() => {
    const P = CelPaint, pc = (c) => P.C(c);   // the paints as they are: the print finish ages them (see Sky.pc)
    const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u;
    const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
    // vectors in a body's own frame: [to its right, up, forward], in metres
    const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(a[0], a[1], a[2]), unit = (a) => mul(a, 1 / (len(a) || 1)), mix3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
    const pt = (X, Y, k) => (k ? [X, Y, 1] : [X, Y]);
    // the reference's colours, measured on it, and their neighbours
    const C = Object.fromEntries(Object.entries({
        skin: '#efbda3', hair: '#2b272d', hairBrown: '#4f3a35', grey: '#c9c3c6',
        olive: '#807b52', jeans: '#aac5be', cream: '#f0e3d2', pink: '#d9a6b1', stone: '#bfc3bd', mustard: '#e4aa52', white: '#f1e9df',
        rust: '#b9685a', sage: '#9db091', navy: '#454c66', lilac: '#a78c91', sand: '#d8c39c', teal: '#6f9f99', denim: '#7f97b4',
        gakuran: '#373f4b', suit: '#878b9c', tie: '#b0505a', gold: '#dcb45e',
        belt: '#5c4038', sandal: '#6a3b34', shoe: '#70504a', shoeDark: '#3b3137', sole: '#cdb8a8', leather: '#7a5646', canvas: '#c6b188', paper: '#c9a77c', plastic: '#f1ece2', leek: '#8fb57c', leekPale: '#edf0da', red: '#c95f56',
        fur: '#b99872', furDark: '#735642', furWhite: '#f1e9dd', furRed: '#cf9a68', furBlack: '#51454a',
        walkman: '#c9cbd3', trim: '#e7e6e4', window: '#34343f', tape: '#7a5547', key: '#ec8a44',
        eyeWhite: '#fbf5ec', iris: '#6a4737', irisDark: '#33221f', pupil: '#221715',
    }).map(([k, v]) => [k, pc(v)]));
    const paint = (c) => (typeof c === 'string' ? (c[0] === '#' ? pc(c) : C[c]) : c);

    // ------------------------------------------------------------------ light, line
    const DUSK = pc('#4b729e'), LAMP = pc('#fff0cf'), FLOOR = P.css(pc('#67778c'));
    const plain = (e) => (c, k = 0) => P.mix(P.mix(P.mul(c, 0.64 + 0.12 * k), DUSK, 0.2 - 0.05 * k), P.mix(P.mul(c, 0.9 + 0.14 * k), LAMP, 0.07), clamp(e));
    let TONE = plain(1), INKC = Cel.INK, LW = 1, BIG = true, HUGE = true;
    // h: the figure's height on screen. The line is thin (the reference's is about a 300th of
    // a figure's height) and carries a little of the place's light, so a far figure's fades.
    const begin = (L, h) => {
        TONE = typeof L === 'function' ? L : plain(L ?? 1);
        INKC = P.css(P.mix(P.C(Cel.INK), TONE(P.C(Cel.INK), 0), 0.5));
        LW = clamp(h * 0.0062, 0.7, 2.2);
        BIG = h > 110;                               // small things (a knee's crease, a seam) only when they are more than a speck
        HUGE = h > 260;
    };
    const lit = (c, k = 0.3) => P.css(TONE(c, k)), shd = (c) => lit(c, -0.9);
    const pen = (m = 1) => ({ w: LW * m, color: INKC }), fine = (m = 1) => ({ w: LW * 0.7 * m, color: INKC });
    const fold = (g, pts, seed, m = 1) => Cel.line(g, pts, { ...fine(m), seed });
    // a row of stitches along a polyline: dashes `on` long, `off` apart
    const dashes = (g, pts, on, off, seed) => {
        let left = on, draw = true, a = pts[0], run = [a], k = 0;
        for (let i = 1; i < pts.length; i++) {
            let b = pts[i], d = Math.hypot(b[0] - a[0], b[1] - a[1]);
            while (d > left) {
                const u = left / d, m = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
                if (draw) { run.push(m); Cel.line(g, run, { w: LW * 0.6, color: INKC, taper: [0, 0], tip: 1, seed: seed + k++ }); }
                a = m; run = [a]; d -= left; draw = !draw; left = draw ? on : off;
            }
            left -= d; a = b; if (draw) run.push(b);
        }
    };
    const xy = (p) => [p[0], p[1]];

    // ------------------------------------------------------------------ builds
    // Heights of a body standing straight, half widths [across, deep], bone lengths. The
    // reference's people are about six and a half heads tall, the men of a street nearer seven.
    const BUILD = {
        woman: { H: 1.58, head: 0.23, headW: 0.166, neck: 0.05, neckY: 1.323, sh: 0.16, shY: 1.256, armY: 1.165, chest: [0.142, 0.1], waistY: 1.0, waist: [0.112, 0.085], hipY: 0.86, hip: [0.165, 0.115], hj: 0.068, crotchY: 0.76, thigh: 0.39, shin: 0.385, ank: 0.07, upper: 0.26, fore: 0.225, limb: 0.72, foot: 0.225 },
        girl: { H: 1.55, head: 0.235, headW: 0.17, neck: 0.047, neckY: 1.292, sh: 0.142, shY: 1.226, armY: 1.135, chest: [0.126, 0.09], waistY: 0.985, waist: [0.105, 0.08], hipY: 0.85, hip: [0.14, 0.102], hj: 0.062, crotchY: 0.75, thigh: 0.385, shin: 0.378, ank: 0.068, upper: 0.255, fore: 0.22, limb: 0.66, foot: 0.22 },
        boy: { H: 1.7, head: 0.262, headW: 0.186, neck: 0.056, neckY: 1.428, sh: 0.176, shY: 1.358, armY: 1.262, chest: [0.152, 0.1], waistY: 0.955, waist: [0.134, 0.095], hipY: 0.88, hip: [0.16, 0.112], hj: 0.082, crotchY: 0.795, thigh: 0.425, shin: 0.415, ank: 0.072, upper: 0.29, fore: 0.25, limb: 0.82, foot: 0.255 },
        man: { H: 1.72, head: 0.248, headW: 0.174, neck: 0.06, neckY: 1.447, sh: 0.192, shY: 1.382, armY: 1.282, chest: [0.166, 0.11], waistY: 1.08, waist: [0.146, 0.1], hipY: 0.94, hip: [0.16, 0.112], hj: 0.085, crotchY: 0.83, thigh: 0.43, shin: 0.42, ank: 0.075, upper: 0.295, fore: 0.255, limb: 0.9, foot: 0.265 },
        // Riku (cast/riku.js): seventeen and slim. His head with its hair is 0.71 of his shoulders'
        // span in his close-up: `head` is a quarter of a metre, and from the hair's top to the
        // chin is 1.26 of it in the lost profile's units. With his hair he stands 1.74 m.
        riku: { H: 1.69, head: 0.25, headW: 0.18, neck: 0.052, neckY: 1.408, sh: 0.164, shY: 1.338, armY: 1.242, chest: [0.14, 0.094], waistY: 0.955, waist: [0.118, 0.088], hipY: 0.88, hip: [0.15, 0.108], hj: 0.078, crotchY: 0.795, thigh: 0.425, shin: 0.415, ank: 0.072, upper: 0.285, fore: 0.248, limb: 0.8, foot: 0.255 },
        granny: { H: 1.47, head: 0.22, headW: 0.16, neck: 0.05, neckY: 1.22, sh: 0.162, shY: 1.153, armY: 1.065, chest: [0.158, 0.118], waistY: 0.93, waist: [0.148, 0.115], hipY: 0.8, hip: [0.178, 0.125], hj: 0.07, crotchY: 0.7, thigh: 0.36, shin: 0.35, ank: 0.068, upper: 0.25, fore: 0.215, limb: 0.8, foot: 0.215 },
        // a girl of six: 1.12 m, her head a larger share of her (five heads tall)
        child: { H: 1.12, head: 0.205, headW: 0.155, neck: 0.035, neckY: 0.905, sh: 0.11, shY: 0.86, armY: 0.79, chest: [0.095, 0.07], waistY: 0.68, waist: [0.088, 0.068], hipY: 0.59, hip: [0.1, 0.078], hj: 0.05, crotchY: 0.52, thigh: 0.27, shin: 0.25, ank: 0.05, upper: 0.18, fore: 0.155, limb: 0.48, foot: 0.16 },
    };
    // A limb's half widths down its bones, [share of the bone, outer side, inner side]: bare
    // legs (the reference's girl), trousers, arms.
    const THIGH = [[0, 0.086, 0.07], [0.3, 0.08, 0.072], [0.62, 0.066, 0.063], [0.88, 0.054, 0.052], [1, 0.05, 0.049]];
    const SHIN = [[0.1, 0.051, 0.048], [0.22, 0.055, 0.05], [0.34, 0.055, 0.054], [0.48, 0.048, 0.053], [0.64, 0.038, 0.042], [0.8, 0.03, 0.032], [0.92, 0.027, 0.028], [1, 0.029, 0.03]];
    const troT = (B) => { const w = B.hip[0] + 0.008 - B.hj; return [[-0.12, w, 0.05], [0.12, w * 1.03, 0.082], [0.5, w * 0.99, 0.08], [0.82, 0.08, 0.075], [1, 0.077, 0.073]]; };
    const TRO_S = [[0.2, 0.075, 0.072], [0.45, 0.073, 0.071], [0.7, 0.072, 0.07], [0.88, 0.073, 0.072], [0.985, 0.075, 0.074]];
    const ARM_U = [[0, 0.04, 0.04], [0.25, 0.041, 0.04], [0.6, 0.037, 0.036], [1, 0.032, 0.031]];
    const ARM_F = [[0.15, 0.034, 0.033], [0.45, 0.032, 0.031], [0.8, 0.025, 0.024], [1, 0.022, 0.021]];
    const SOLE = [[0, 0], [0.012, 0.024], [0.05, 0.033], [0.11, 0.04], [0.165, 0.047], [0.205, 0.04], [0.232, 0.018], [0.238, -0.005], [0.225, -0.028], [0.185, -0.04], [0.12, -0.03], [0.05, -0.03], [0.012, -0.022]];
    // a shoe's upper over the sole: [at the heel, at the instep, at the toe], the sole's thickness
    const SHOES = { flat: [0.052, 0.034, 0.02, 0.008], sneaker: [0.062, 0.054, 0.03, 0.014], loafer: [0.06, 0.05, 0.03, 0.012], sandal: [0.062, 0.05, 0.02, 0.009] };

    // ------------------------------------------------------------------ a place, a camera
    // A body at (x, z) on the floor, heading psi (0: its back to us, away down +z).
    function frame(cam, x, z, psi) {
        const c = Math.cos(psi), s = Math.sin(psi);
        const D = (p) => [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c];
        const W = (p) => { const d = D(p); return [x + d[0], d[1], z + d[2]]; };
        // (the 4th value is the depth that orders the parts: the world's z for a camera looking
        // down +z, or the distance along cam.fwd when the camera gives it, as one looking across does)
        const fw = cam.fwd, e = cam.eye;
        const S = fw ? (p) => { const w = W(p), q = cam(w[0], w[1], w[2]); return [q[0], q[1], q[2], (w[0] - e[0]) * fw[0] + (w[1] - e[1]) * fw[1] + (w[2] - e[2]) * fw[2]]; }
            : (p) => { const w = W(p), q = cam(w[0], w[1], w[2]); return [q[0], q[1], q[2], w[2]]; };
        // view: the heading as the camera sees it (0 its back to us, π its face), which picks the
        // drawings (back, lost profile, side, front); psi itself places it in the world
        const view = fw ? psi - Math.atan2(fw[0], fw[2]) : psi;
        return { W, D, S, eye: cam.eye, view };
    }
    function sheetCam(X0, Y0, S, dist = 9) {
        const cam = (x, y, z) => { const k = dist / (dist + z); return [X0 + S * k * x, Y0 - 1.5 * S + S * k * (1.5 - y), S * k]; };
        cam.eye = [0, 1.5, -dist];
        return cam;
    }

    // ------------------------------------------------------------------ chains and rings
    // stations down a limb: [[X, Y, s, depth], left, right] (half widths in metres to the
    // left and right of the way down it, on screen) → its two sides
    function chain(st) {
        const n = st.length, L = [], R = [];
        for (let i = 0; i < n; i++) {
            const a = st[Math.max(0, i - 1)][0], b = st[Math.min(n - 1, i + 1)][0], p = st[i][0];
            let dx = b[0] - a[0], dy = b[1] - a[1];
            const d = Math.hypot(dx, dy) || 1;
            dx /= d; dy /= d;
            L.push([p[0] - dy * st[i][1] * p[2], p[1] + dx * st[i][1] * p[2]]);
            R.push([p[0] + dy * st[i][2] * p[2], p[1] - dx * st[i][2] * p[2]]);
        }
        return { L, R };
    }
    // its closed outline; round: the far end is rounded off (bulge, in units) instead of cut
    const closed = ({ L, R }, o = {}) => {
        const n = L.length, out = [pt(L[0][0], L[0][1], !o.top), ...L.slice(1, n - 1), pt(L[n - 1][0], L[n - 1][1], 1)];
        if (o.bulge) { const dx = L[n - 1][0] - L[n - 2][0] + R[n - 1][0] - R[n - 2][0], dy = L[n - 1][1] - L[n - 2][1] + R[n - 1][1] - R[n - 2][1], d = Math.hypot(dx, dy) || 1; out.push([(L[n - 1][0] + R[n - 1][0]) / 2 + (dx / d) * o.bulge, (L[n - 1][1] + R[n - 1][1]) / 2 + (dy / d) * o.bulge]); }
        out.push(pt(R[n - 1][0], R[n - 1][1], 1), ...R.slice(1, n - 1).reverse(), pt(R[0][0], R[0][1], !o.top));
        return out;
    };
    const capOf = ({ L, R }, bulge) => { const n = L.length, dx = L[n - 1][0] - L[n - 2][0] + R[n - 1][0] - R[n - 2][0], dy = L[n - 1][1] - L[n - 2][1] + R[n - 1][1] - R[n - 2][1], d = Math.hypot(dx, dy) || 1; return [L[n - 1], [(L[n - 1][0] + R[n - 1][0]) / 2 + (dx / d) * bulge, (L[n - 1][1] + R[n - 1][1]) / 2 + (dy / d) * bulge], R[n - 1]]; };
    // the strip of it on one side (sd: −1 its left), frac of its width
    const band = ({ L, R }, sd, frac) => {
        const E = sd < 0 ? L : R, O = sd < 0 ? R : L;
        return [...E.map((p, i) => [p[0] + (p[0] - O[i][0]) * 0.3, p[1] + (p[1] - O[i][1]) * 0.3]), ...E.map((p, i) => [p[0] + (O[i][0] - p[0]) * frac, p[1] + (O[i][1] - p[1]) * frac]).reverse()];
    };
    // bones: [[A, B, [[t, outer, inner], …]], …] in the body's frame; side: 1 its right limb
    function stations(F, bones, k, side) {
        const out = [];
        for (const [A, B, prof] of bones) for (const [t, wo, wi] of prof) {
            const p = mix3(A, B, t), q = F.S(p), e = F.S([p[0] + side * 0.05, p[1], p[2]]), right = e[0] >= q[0];   // is its outer side to the right on screen?
            out.push([q, (right ? wi : wo) * k, (right ? wo : wi) * k]);
            out.right = right;
        }
        return out;
    }
    // A ring round the body at a height: c its centre, a across, b deep; o.yaw its own turn,
    // o.wave(θ) a factor on its radius, o.tilt how much higher its back is than its middle, o.list its slope up to the body's right. l, r: its ends on screen; near: the half we see, from
    // l to r; far: the other.
    function ring(F, c, a, b, o = {}) {
        const n = o.n ?? 24, pts = [], cy = Math.cos(o.yaw ?? 0), sy = Math.sin(o.yaw ?? 0);
        for (let i = 0; i < n; i++) {
            const th = (i / n) * TAU, k = o.wave ? o.wave(th) : 1, r0 = a * k * Math.cos(th), f0 = b * k * Math.sin(th);
            const lat = r0 * cy - f0 * sy;
            pts.push(F.S([c[0] + lat, c[1] - (o.tilt ?? 0) * Math.sin(th) + (o.list ?? 0) * lat, c[2] + r0 * sy + f0 * cy]));
        }
        let il = 0, ir = 0;
        pts.forEach((p, i) => { if (p[0] < pts[il][0]) il = i; if (p[0] > pts[ir][0]) ir = i; });
        const arc = (i0, i1) => { const out = []; for (let i = i0; ; i = (i + 1) % n) { out.push(pts[i]); if (i === i1) break; } return out; };
        const a1 = arc(il, ir), a2 = arc(ir, il).reverse(), zz = (q) => q.reduce((s, p) => s + p[3], 0) / q.length;
        const near = zz(a1) < zz(a2) ? a1 : a2;
        return { l: pts[il], r: pts[ir], near, far: near === a1 ? a2 : a1, pts, c: F.S(c) };
    }
    // a garment hanging round rings, top to bottom: its outline
    function tube(rings) {
        const top = rings[0].near, bot = rings[rings.length - 1].near.slice().reverse(), shape = [];
        top.forEach((p, i) => shape.push(pt(p[0], p[1], i === 0 || i === top.length - 1)));
        for (let i = 1; i < rings.length - 1; i++) shape.push(xy(rings[i].r));
        bot.forEach((p, i) => shape.push(pt(p[0], p[1], i === 0 || i === bot.length - 1)));
        for (let i = rings.length - 2; i >= 1; i--) shape.push(xy(rings[i].l));
        return shape;
    }
    const tubeBand = (rings, sd, frac) => {
        const E = rings.map((q) => (sd < 0 ? q.l : q.r)), O = rings.map((q) => (sd < 0 ? q.r : q.l));
        return [...E.map((p, i) => [p[0] + (p[0] - O[i][0]) * 0.2, p[1] + (i === 0 ? -6 : i === E.length - 1 ? 6 : 0)]), ...E.map((p, i) => [p[0] + (O[i][0] - p[0]) * frac, p[1] + (i === 0 ? -6 : i === E.length - 1 ? 6 : 0)]).reverse()];
    };
    const between = (r0, r1) => [...r0.near.map(xy), ...r1.near.map(xy).reverse()];      // the strip of surface between two rings

    // ------------------------------------------------------------------ poses
    // The knee of a leg from its hip to its ankle: it bends forward, and a little out.
    function kneeOf(h, a, l1, l2, out) {
        const d0 = sub(a, h), dm = (l1 + l2) * 0.999, d = Math.min(len(d0), dm), dir = unit(d0);
        const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), hh = Math.sqrt(Math.max(0, l1 * l1 - x * x));
        const fw = [out * 0.1, 0, 1], per = unit(sub(fw, mul(dir, dot(fw, dir))));
        return { knee: add(h, add(mul(dir, x), mul(per, hh))), ank: add(h, mul(dir, d)) };
    }
    // A walk at phase ph (in cycles; the right heel strikes at 0, the left at 0.5). Each foot
    // is planted while it carries (it goes back under the body at the body's speed), rolls
    // from its heel to its ball, and leaves from the toes. What makes it a person and not a
    // machine is everything above the feet: the weight goes over the leg that carries (the
    // hips sway to it and rise on its side, the other side drops), the shoulders slope and
    // turn against the hips, the body sinks as the weight lands and rises as it passes over
    // the leg, one smooth fall and rise a step, and what hangs from it (hair, hems, a bag)
    // follows late. o: stride, bounce (how deep it sinks), sway, list, swing (the arms), sink.
    function walk(B, ph, o = {}) {
        const Ls = (o.stride ?? 1.15) / 2, amp = Ls / 0.575, ST = 0.62, A0 = 0.3, A1 = -(0.5 + 0.75 * Ls), hip0 = B.thigh + B.shin + B.ank, legL = B.thigh + B.shin, live = o.bounce ?? 1, base = o.base ?? 0.055;
        const rot = (a, x, y) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
        const flat = (q) => Ls * ST * (1 - (2 * q) / ST) - 0.045 * amp;        // a leg reaches farther behind the body than ahead of it
        const heel = (q, a) => { const [x, y] = rot(a, 0.055, B.ank); return [flat(q) - 0.055 + x, y]; };
        const ball = (q, a) => { const [x, y] = rot(a, -0.13, B.ank); return [flat(q) + 0.13 + x, y]; };
        const leg = (p) => {
            p = ((p % 1) + 1) % 1;
            if (p < 0.1) { const a = A0 * (1 - p / 0.1); return { a, at: heel(p, a) }; }
            if (p < 0.4) return { a: 0, at: [flat(p), B.ank] };
            if (p < ST) { const u = (p - 0.4) / (ST - 0.4), a = A1 * u * u; return { a, at: ball(p, a) }; }
            const u = (p - ST) / (1 - ST), a0 = ball(ST, A1), a1 = heel(0, A0), m = -2 * Ls * (1 - ST);
            const h00 = 2 * u * u * u - 3 * u * u + 1, h10 = u * u * u - 2 * u * u + u, h01 = -2 * u * u * u + 3 * u * u, h11 = u * u * u - u * u;
            return { a: lerp(A1, A0, smooth(0.05, 0.9, u)), at: [h00 * a0[0] + h10 * m + h01 * a1[0] + h11 * m, lerp(a0[1], a1[1], smooth(0, 1, u)) + 0.04 * Math.sin(Math.PI * u)], air: true };
        };
        // the hips at a phase: over which leg, how they list and turn, and how high the legs let them be
        const hips = (p) => {
            const c1 = Math.cos(TAU * p), s1 = Math.sin(TAU * p), L2 = [leg(p + 0.5), leg(p)], sway = (o.sway ?? 0.032) * s1, list = (o.list ?? 0.14) * s1, yawP = 0.12 * c1 * amp;
            const at = (i, y) => { const sd = i ? 1 : -1; return [sway + sd * B.hj * Math.cos(yawP), y + sd * B.hj * list, sd * B.hj * Math.sin(yawP)]; };
            let reach = hip0 * 0.992;
            for (const i of [0, 1]) { const sd = i ? 1 : -1, h = at(i, 0), dx = L2[i].at[0] - h[2], dr = sd * base - h[0]; reach = Math.min(reach, L2[i].at[1] + Math.sqrt(Math.max(0.04, (legL * 0.992) ** 2 - dx * dx - dr * dr)) - h[1]); }
            return { c1, s1, L2, sway, list, yawP, at, reach };
        };
        const Q = hips(ph), low = hips(0).reach - 0.014 * live, high = Math.max(low, hip0 - 0.012 - (o.sink ?? 0));
        const pelY = Math.min(lerp(low, high, (1 - Math.cos(2 * TAU * (ph - 0.06))) / 2), Q.reach - 0.002);
        const lean = o.lean ?? 0.012, dy = pelY - hip0, yawC = -0.14 * Q.c1 * amp, listC = -0.55 * Q.list;
        const K = { B, dy, ph, pel: [Q.sway, pelY, 0], yawP: Q.yawP, yawC, list: Q.list, listC, drop: B.hj * Q.list, chest: [Q.sway * 0.55, lean], hip: [], knee: [], ank: [], foot: [], sho: [], top: [] };
        // what hangs from the body follows it late: to the side (m), and up as the body starts to fall (−1…1)
        K.lagX = (o.sway ?? 0.032) * 1.2 * Math.sin(TAU * (ph - 0.14)); K.lagY = -Math.cos(2 * TAU * (ph - 0.13)) * live; K.swing = o.swing;
        for (const i of [0, 1]) {
            const sd = i ? 1 : -1, h = Q.at(i, pelY), q = kneeOf(h, [sd * base, Q.L2[i].at[1], Q.L2[i].at[0]], B.thigh, B.shin, sd);
            K.hip.push(h); K.knee.push(q.knee); K.ank.push(q.ank); K.foot.push({ a: Q.L2[i].a, yaw: sd * 0.16, air: Q.L2[i].air });
            K.sho.push([Q.sway * 0.55 + sd * (B.sh - 0.03) * Math.cos(yawC), B.shY - 0.012 + dy + sd * (B.sh - 0.03) * listC, lean + sd * (B.sh - 0.03) * Math.sin(yawC)]);
            K.top.push(K.sho[i]);
        }
        K.head = [Q.sway * 0.35, B.H - B.head / 2 + dy, lean * 2.2];
        return bendUp(K, B, o.stoop);
    }

    // ------------------------------------------------------------------ the run
    // A run at phase ph, in cycles as the walk's: the right foot lands at 0, the left at 0.5. At
    // one step a beat a cycle is two beats, so ph = (beats since a right foot landed) / 2, and the
    // body goes o.stride metres a cycle (4.0: a step of 2.0 m, 4.9 m/s at the song's 147.7 bpm).
    // Unlike the walk there is a time with no foot down. Each foot is down for o.duty of a cycle:
    // it lands on its heel a little ahead of the hips with the knee a little bent, the knee gives
    // as the weight comes over it, the heel lifts and the foot leaves from its toes well behind,
    // in line with the shin. In the air the heel kicks up behind, the knee drives through and up
    // (o.lift), the shin swings out and the foot comes back down under the knee. The hips are
    // lowest as the knee gives and highest in the air between the steps; the body leans forward
    // from the feet (o.lean, rad), the head level on it; the shoulders turn against the hips; the
    // arms pump against the legs (o.pump), bent about square, the fists loose (K.armAt: each
    // arm's elbow, wrist and fist, which the figure's cast/hand3.js hands and the crowd's mitts
    // are drawn on).
    // Looked at (references, not kept in the repo):
    //   - Muybridge's runners on a zoopraxiscope disc (Descriptive Zoopraxography, 1893; Wikimedia
    //     Commons, «Descriptive Zoopraxography Athletes Running Animated 13»), every phase;
    //   - a man running on a red track, side-on (Unsplash photo-1728532483490-708f6562b738);
    //   - runners in an indoor race, three quarters from behind (photo-1771451835970-d586f2cf624a);
    //   - a road race from in front (photo-1613936360976-8f35cf0e5461) and from behind
    //     (photo-1760315972424-1637530daead).
    // What was taken from them:
    //   - in the air both feet are well off the ground and far apart: the one behind folded up,
    //     its heel high and its shin about level; the one in front with the knee up and the shin
    //     hanging from it, reaching out only just before it lands;
    //   - it lands on the heel a little ahead of the hips, under the knee, never far out in
    //     front, and leaves from the toes well behind them, the leg and the foot one straight line;
    //   - the elbows stay about square: in front the fist comes up to the chest and in towards
    //     the middle, behind the elbow goes up and back and a little out and the fist passes
    //     close by the hip;
    //   - the trunk tipped forward, the head level, the shoulders down.
    // And the 1990s TV anime's run, on twos: a few strong drawings a step (the contact, the down,
    // the push off, up in the air), the body lowest on the down and highest in the air, the foot
    // behind kicked up. At one step a beat (0.81 s a cycle) twos give about ten drawings a
    // cycle, five a step: two with the foot down, three in the air.
    // o.skid (0…1): from the run at ph into a skid (skid below); o.look (0…1): the shoulders
    // turned back to his left (the figure turns the head: runFig).
    // The leg in the air: [its share of the swing, the thigh (deg forward of straight down), the
    // knee's bend (deg), the foot (deg up from square to the shin), 1 where o.lift raises the knee].
    const RUN_AIR = [[0.18, -16, 80, -36, 0], [0.36, 4, 114, -32, 0], [0.56, 38, 108, -20, 1], [0.73, 56, 80, -6, 1], [0.87, 46, 36, 2, 1]];
    // a cubic through keys [[u, …values], …] at u, of value c (its slopes from the neighbours)
    const herm = (keys, u, c) => {
        let j = 0;
        while (j < keys.length - 2 && keys[j + 1][0] < u) j++;
        const k0 = keys[j], k1 = keys[j + 1], h = k1[0] - k0[0], t = clamp((u - k0[0]) / h), t2 = t * t, t3 = t2 * t;
        const slope = (m) => { const a = keys[Math.max(0, m - 1)], b = keys[Math.min(keys.length - 1, m + 1)]; return (b[c] - a[c]) / (b[0] - a[0]); };
        return (2 * t3 - 3 * t2 + 1) * k0[c] + (t3 - 2 * t2 + t) * slope(j) * h + (-2 * t3 + 3 * t2) * k1[c] + (t3 - t2) * slope(j + 1) * h;
    };
    // a direction turned about the vertical by a (as the chest's yaw turns the shoulders' line)
    const yawed = (v, a) => [v[0] * Math.cos(a) - v[2] * Math.sin(a), v[1], v[0] * Math.sin(a) + v[2] * Math.cos(a)];
    // an elbow between a shoulder and a wrist, towards sw (as cast/hand3.js's)
    const elbowAt = (S, W, U, F, sw) => {
        const d0 = sub(W, S), d = Math.min(len(d0), (U + F) * 0.995), dir = unit(d0), x = (U * U - F * F + d * d) / (2 * d), h = Math.sqrt(Math.max(0, U * U - x * x));
        return add(S, add(mul(dir, x), mul(unit(sub(sw, mul(dir, dot(sw, dir)))), h)));
    };
    function run(B, ph, o = {}) {
        if (o.skid > 0) return skid(B, ph, o);
        const S = o.stride ?? 4.0, D = o.duty ?? 0.22, lift = o.lift ?? 1, look = clamp(o.look ?? 0), bounce = o.bounce ?? 1;
        const LL = B.thigh + B.shin, hip0 = LL + B.ank, base = 0.035, DEG = Math.PI / 180;
        // the foot's pitch as it lands (toes up) and as it leaves (heel up); flat from PA to PB of
        // a cycle; the ball's place behind the hips as it leaves
        const A0 = 0.26, A1 = -1.0, PA = 0.03, PB = 0.08, BACK = o.back ?? -0.43;
        const rot = (a, x, y) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
        // the ankle of a foot that is down (q its time down), were the foot flat: it goes back
        // under the body at the body's speed; the foot rocks on its heel, then on its ball and on
        // over the trainer's rockered toe to its tip as the heel goes up (the shoe is drawn stiff:
        // turned on its ball alone, its toe would go into the ground)
        const flat = (q) => BACK - 0.13 + S * (D - q);
        const heel = (q, a) => { const [x, y] = rot(a, 0.055, B.ank); return [flat(q) - 0.055 + x, y]; };
        const ball = (q, a) => { const [x, y] = rot(a, -(0.13 + 0.075 * smooth(0.15, 0.9, -a)), B.ank); return [flat(q) + 0.13 + x, y]; };
        const down = (q) => {
            if (q < PA) { const a = A0 * (1 - q / PA) ** 2; return { a, at: heel(q, a) }; }
            if (q < PB) return { a: 0, at: [flat(q), B.ank] };
            const a = A1 * ((q - PB) / (D - PB)) ** 1.5;
            return { a, at: ball(q, a) };
        };
        // the hips at a phase: their turn (a leg going forward takes its hip with it), their list
        // (the side of the leg in the air drops) and a little sway over the foot that is down
        const hips = (p) => {
            const yawP = (o.twist ?? 0.1) * Math.cos(TAU * p) + 0.12 * look, m = Math.sin(TAU * (p + 0.14)), sway = 0.012 * m, list = 0.05 * m;
            return { yawP, sway, list, at: (i, y) => { const sd = i ? 1 : -1; return [sway + sd * B.hj * Math.cos(yawP), y + sd * B.hj * list, sd * B.hj * Math.sin(yawP)]; } };
        };
        const qOf = (i, p) => ((((p - (i ? 0 : 0.5)) % 1) + 1) % 1);       // a leg's own time from its landing
        // how high the pelvis can be over a foot that is down, the leg at k of its length
        const reach = (Hq, i, q, k) => { const sd = i ? 1 : -1, f = down(q), h = Hq.at(i, 0), dz = f.at[0] - h[2], dx = sd * base - h[0]; return f.at[1] + Math.sqrt(Math.max(0.04, (LL * k) ** 2 - dz * dz - dx * dx)) - h[1]; };
        // the pelvis: landing with the knee a little bent, sinking as it gives, rising to the push
        // off with the leg straight, then thrown up in the air and falling to the next landing
        const yTD = reach(hips(0), 1, 0, 0.985), yTO = reach(hips(D), 1, D, 0.996);
        const pelvis = (p) => {
            const s = (((2 * p) % 1) + 1) % 1, Hq = hips(p);
            let y;
            if (s < 2 * D) { const w = s / (2 * D); y = lerp(yTD, yTO, w) - 0.02 * bounce * Math.sin(Math.PI * w); }
            else { const w = (s - 2 * D) / (1 - 2 * D); y = lerp(yTO, yTD, w) + 0.24 * bounce * w * (1 - w); }
            for (const i of [0, 1]) { const q = qOf(i, p); if (q < D) y = Math.min(y, reach(Hq, i, q, 0.997)); }
            return y;
        };
        // a leg as angles in its own upright plane: the thigh from straight down (forward +), the
        // knee's bend, the foot from square to the shin (toes up +)
        const angles = (h, kn, an, a) => { const th = Math.atan2(kn[2] - h[2], h[1] - kn[1]), sg = Math.atan2(an[2] - kn[2], kn[1] - an[1]); return [th, th - sg, a - sg]; };
        const Hq = hips(ph), pelY = pelvis(ph), dy = pelY - hip0;
        const leg = (i) => {
            const sd = i ? 1 : -1, q = qOf(i, ph), h = Hq.at(i, pelY);
            if (q < D) { const f = down(q), k = kneeOf(h, [sd * base, f.at[1], f.at[0]], B.thigh, B.shin, sd); return { h, knee: k.knee, ank: k.ank, a: f.a, air: false }; }
            // in the air: from the angles it left the ground with to those it lands with, through RUN_AIR's
            const at = (pe, qe) => { const he = hips(pe).at(i, pelvis(pe)), f = down(qe), k = kneeOf(he, [sd * base, f.at[1], f.at[0]], B.thigh, B.shin, sd); return angles(he, k.knee, k.ank, f.a); };
            const keys = [[0, ...at(D + (i ? 0 : 0.5), D)], ...RUN_AIR.map(([u, th, kb, fa, l]) => [u, th * DEG * (l ? lift : 1), kb * DEG, fa * DEG]), [1, ...at(i ? 0 : 0.5, 0)]];
            const u = (q - D) / (1 - D), th = herm(keys, u, 1), kb = herm(keys, u, 2), sg = th - kb;
            const an = [sd * base, h[1] - B.thigh * Math.cos(th) - B.shin * Math.cos(sg), h[2] + B.thigh * Math.sin(th) + B.shin * Math.sin(sg)], k = kneeOf(h, an, B.thigh, B.shin, sd);
            return { h, knee: k.knee, ank: k.ank, a: sg + herm(keys, u, 3), air: true };
        };
        // the shoulders turn against the hips, and with the look back to his left
        const yawC = -(o.counter ?? 0.16) * Math.cos(TAU * ph) + (o.lookTwist ?? 0.55) * look, listC = -0.5 * Hq.list, fz = (y) => (y - B.hipY) * Math.tan(o.lean ?? 0.26), sw = B.sh - 0.03;
        const K = { B, dy, ph, run: true, pel: [Hq.sway, pelY, 0], yawP: Hq.yawP, yawC, list: Hq.list, listC, drop: B.hj * Hq.list, chest: [Hq.sway * 0.5, fz(B.armY)], hip: [], knee: [], ank: [], foot: [], sho: [], top: [] };
        // what hangs from the body follows it late: up as the body starts to fall, out to the side
        K.lagX = 0.014 * Math.sin(TAU * (ph - 0.1)); K.lagY = Math.cos(2 * TAU * (ph - 0.46)) * bounce;
        for (const i of [0, 1]) {
            const sd = i ? 1 : -1, L = leg(i);
            K.hip.push(L.h); K.knee.push(L.knee); K.ank.push(L.ank); K.foot.push({ a: L.a, yaw: sd * 0.07, air: L.air });
            K.sho.push([Hq.sway * 0.5 + sd * sw * Math.cos(yawC), B.shY - 0.012 + dy + sd * sw * listC, fz(B.shY) + sd * sw * Math.sin(yawC)]);
            K.top.push(K.sho[i]);
        }
        K.head = [Hq.sway * 0.3, B.H - B.head / 2 + dy, fz(B.shY) + 0.035 * (1 - look)];
        K.armAt = [0, 1].map((i) => armRun(B, K.sho[i], i, o.armPh ?? ph, yawC, o.pump ?? 1));
        return K;
    }
    // A running arm: forward against its leg (the right arm comes forward as the left foot lands),
    // the elbow about square, a little more closed in front (the fist up at the chest, in towards
    // the middle) and more open behind (the elbow up and back and out, the fist past the hip and
    // in under it, so from behind the bend shows: the elbow out, the forearm going in);
    // the fist loose, the back of the hand out to its side and a little up, the thumb's side up,
    // and at the back of the swing turned back too (the back of the hand half to a camera
    // behind him: edge on, a fist is a knot of finger lines), the wrist straight. The whole arm
    // swings in the chest's turn.
    function armRun(B, s, i, ph, yawC, pump) {
        const sd = i ? 1 : -1, c = -sd * Math.cos(TAU * (ph - 0.04)), f = Math.sign(c) * Math.abs(c) ** 0.75, fw = Math.max(0, f), bk = Math.max(0, -f);
        const al = -0.2 + 0.72 * pump * f, be = lerp(1.15, 1.62, smooth(0, 1, (f + 1) / 2)), ab = 0.1 + 0.26 * bk, fo = al + be, ga = 0.14 * fw + 0.1 * bk;
        const fa = yawed(unit([-sd * Math.sin(ga), -Math.cos(fo) * Math.cos(ga), Math.sin(fo) * Math.cos(ga)]), yawC);
        const e = add(s, mul(yawed([sd * Math.sin(ab), -Math.cos(al) * Math.cos(ab), Math.sin(al) * Math.cos(ab)], yawC), B.upper)), w = add(e, mul(fa, B.fore));
        const n0 = yawed(unit([sd * Math.cos(0.25), Math.sin(0.25), -0.9 * bk]), yawC), n = unit(sub(n0, mul(fa, dot(n0, fa))));
        return { e, w, fist: { u: fa, n, open: 0 } };
    }
    // A skid (bars 78 and 79): from the run at ph the foot in front plants far ahead and slides on
    // its heel, the leg nearly straight and out to its side, the other comes down wide of the hips
    // with its knee deep; the hips drop and turn, the lead foot's side forward (a skid turns the
    // body side-on to the way it slides), and the body is thrown back over them (about 30°) and
    // to the other side, the head kept up; the arms thrown out for balance, the elbows bent (the
    // lead foot's side forward and up, the other back and lower), the hands open. The legs spread wide and the arms out make its shape from any
    // side, from behind too, where the lean back is lost in depth. o.skid (0…1) goes from the
    // run's drawing to the skid's (two or three drawings on twos: 0.4, 0.75, 1, then it holds
    // while the body slides to a stop: the caller's x, z); o.lead: the foot in front (0 the left,
    // 1 the right; by default the one in front at ph).
    function skid(B, ph, o) {
        const k = smooth(0, 1, clamp(o.skid)), K0 = run(B, ph, { ...o, skid: 0 }), lead = o.lead ?? (K0.ank[1][2] > K0.ank[0][2] ? 1 : 0), sl = lead ? 1 : -1;
        const hip0 = B.thigh + B.shin + B.ank, pelY = 0.67, yawP = 0.42 * sl, yawC = 0.26 * sl, sw = B.sh - 0.03, back = -0.24, dy1 = pelY - hip0, lx = -0.05 * sl;
        // (the back as long as standing, leaning back: the shoulders lower than its upright height)
        const shY = pelY + Math.sqrt((B.shY - 0.012 - B.hipY) ** 2 - back * back);
        // the skid's own drawing: the front foot on its heel, toes up; the other flat, under the knee
        const feet = [0, 1].map((i) => (i === lead ? { at: [sl * 0.17, 0.089, 0.55], a: 0.5 } : { at: [-sl * 0.2, B.ank, 0.04], a: 0 }));
        const m = (a, b) => mix3(a, b, k);
        const K = { ...K0, skid: k, dy: lerp(K0.dy, dy1, k), pel: m(K0.pel, [0, pelY, 0]), yawP: lerp(K0.yawP, yawP, k), yawC: lerp(K0.yawC, yawC, k), list: K0.list * (1 - k), listC: K0.listC * (1 - k), drop: K0.drop * (1 - k), chest: [K0.chest[0] * (1 - k), lerp(K0.chest[1], back * 0.78, k)], hip: [], knee: [], ank: [], foot: [], sho: [], top: [] };
        K.lagX = K0.lagX * (1 - k); K.lagY = lerp(K0.lagY, -1, k);
        for (const i of [0, 1]) {
            const sd = i ? 1 : -1, h = m(K0.hip[i], [sd * B.hj * Math.cos(yawP), pelY, sd * B.hj * Math.sin(yawP)]), q = kneeOf(h, m(K0.ank[i], feet[i].at), B.thigh, B.shin, sd);
            K.hip.push(h); K.knee.push(q.knee); K.ank.push(q.ank); K.foot.push({ a: lerp(K0.foot[i].a, feet[i].a, k), yaw: sd * 0.07, air: k < 0.5 ? K0.foot[i].air : false });
            K.sho.push(m(K0.sho[i], [lx + sd * sw * Math.cos(yawC), shY, back + sd * sw * Math.sin(yawC)]));
            K.top.push(K.sho[i]);
        }
        K.head = m(K0.head, [lx * 1.2, shY + 0.228, back + 0.06]);
        // the arms thrown out for balance, never straight (a straight level pair is a T-pose, an
        // aeroplane): out to the sides, the lead foot's side forward, the other back and lower,
        // each with its elbow dropped below the line from the shoulder to the hand, so the bend
        // reads from behind and in front as well as from the side (bar 79's camera is low
        // behind him, and sees the arms nearly flat on the picture): the lead upper arm out,
        // forward and a little down, the elbow bent about 50° (it shows as 55–65° from any
        // side), the forearm going on forward and up to the hand at the shoulder's height; the
        // other upper arm out, back and down, the elbow bent about 45°, the forearm coming up
        // level and out; both turned with the chest (so from three quarters behind on the lead
        // side, the dev view at 4–6 s, the lead arm is hidden behind him); the hands open, the
        // fingers loose, palms down
        K.armAt = [0, 1].map((i) => {
            const sd = i ? 1 : -1, A = K0.armAt[i], ld = i === lead, s = K.sho[i];
            const u = yawed(unit(ld ? [sd * 0.4, 0.35, 0.85] : [sd * 0.75, 0.1, -0.65]), yawC), e1 = add(s, mul(yawed(unit(ld ? [sd * 0.8, -0.35, 0.5] : [sd * 0.7, -0.6, -0.4]), yawC), B.upper)), w1 = add(e1, mul(u, B.fore));
            // (the hand limp at the wrist, the fingers hanging 35° below the forearm's line: seen
            // from behind or beside, they hang across the view instead of pointing away end-on)
            const w = m(A.w, w1), e = elbowAt(s, w, B.upper, B.fore, sub(m(A.e, e1), s)), fa = unit(sub(w, e)), fu = unit(add(mul(fa, Math.cos(0.61 * k)), mul([0, -1, 0], Math.sin(0.61 * k)))), n0 = m(A.fist.n, [0, 1, 0]);
            return { e, w, fist: { u: fu, n: unit(sub(n0, mul(fu, dot(n0, fu)))), open: k } };
        });
        return K;
    }

    // A figure's pose from its options: sitting (o.sit: sit's options), running (o.run: { ph,
    // stride, … }, or true with o.ph), walking (o.ph) or standing.
    const poseOf = (B, o) => (o.kneel ? kneel(B, o.kneel) : o.sit ? sit(B, o.sit) : o.stance ? stance(B, o.stance) : o.run ? run(B, o.run.ph ?? o.ph ?? 0, o.run === true ? o : o.run) : o.ph === undefined ? stand(B, o) : walk(B, o.ph, o));

    // Standing, the weight on one leg (o.on: 1 the right): that hip is higher and out, the
    // other leg is easy, its knee a little bent and its foot ahead and turned out.
    function stand(B, o = {}) {
        const on = o.on ?? 1, hip0 = B.thigh + B.shin + B.ank, sway = 0.04 * on, drop = 0.02 * on, pelY = hip0 - 0.006, lean = o.lean ?? 0;
        // torso: the chest turned to its right on planted feet (rad); the hips follow a third of the way
        const tor = o.torso ?? 0, yawP = (o.twist ?? 0) - 0.35 * tor, yawC = (o.twist ?? 0) * 0.3 - tor, cP = Math.cos(yawP), sP = Math.sin(yawP), cC = Math.cos(yawC), sC = Math.sin(yawC);
        const K = { B, dy: pelY - hip0, ph: 0, still: true, pel: [sway, pelY, 0], yawP, yawC, drop, list: (0.6 * drop) / B.hj, listC: (-0.35 * drop) / B.hj, chest: [sway * 0.2, lean], hip: [], knee: [], ank: [], foot: [], sho: [], top: [] };
        for (const i of [0, 1]) {
            const sd = i ? 1 : -1, carries = sd * on > 0, h = [sway + sd * B.hj * cP, pelY + sd * drop, sd * B.hj * sP];
            // o.feet: where they are planted, [[to its right, forward], …] (then `on` is anywhere from −1 to 1: the weight going from one to the other)
            const q = kneeOf(h, o.feet ? [o.feet[i][0], B.ank, o.feet[i][1]] : carries ? [sd * 0.075, B.ank, -0.015] : [sd * 0.115, B.ank, 0.07], B.thigh, B.shin, sd);
            K.hip.push(h); K.knee.push(q.knee); K.ank.push(q.ank); K.foot.push({ a: 0, yaw: sd * (o.feet ? 0.26 : carries ? 0.2 : 0.42) });
            K.sho.push([sway * 0.2 + sd * (B.sh - 0.03) * cC, B.shY - 0.012 - sd * drop * 0.8, lean + sd * (B.sh - 0.03) * sC]);
            K.top.push([sway * 0.2 + sd * B.sh * 0.6 * cC, B.shY + 0.03 - sd * drop * 0.5, lean + sd * B.sh * 0.6 * sC]);
        }
        K.head = [sway * 0.35, B.H - B.head / 2, lean * 2];
        return bendUp(K, B, o.stoop);
    }
    // A stoop: everything above the waist leans forward by st (rad); the head sinks between
    // the shoulders.
    function bendUp(K, B, st) {
        if (!st) return K;
        const wy = B.waistY + K.dy, c = Math.cos(st), sn = Math.sin(st), f = (p) => (p[1] > wy ? [p[0], wy + (p[1] - wy) * c, p[2] + (p[1] - wy) * sn] : p);
        K.sho = K.sho.map(f); K.top = K.top.map(f); K.head = add(f(K.head), [0, -0.17 * st, 0]); K.stoop = st;
        return K;
    }
    // An arm: its elbow and wrist. swing: with the walk, against its leg; front: the forearm
    // goes round in front of the waist (carrying); strap: the hand up at a strap, at the
    // chest; pocket: the elbow out and back, the wrist into a front pocket.
    function armOf(B, K, i, mode, q = {}) {
        // (an arm the skeleton solved itself: the run's, the skid's, the look back's; a fist on it)
        if (K.armAt) return { e: K.armAt[i].e, w: K.armAt[i].w, hand: true, fist: !(K.armAt[i].fist.open > 0.5), bent: true };
        const sd = i ? 1 : -1, s0 = K.sho[i], U = B.upper, Fo = B.fore;
        // shelf: the hand up at a shelf in front of the chest, the elbow out to the side and
        // lower than the hand. From behind the body hides the forearm and the hand: only the
        // upper arm and the elbow show. q.reach: the wrist from the shoulder, [towards the
        // body's middle, up, forward].
        if (mode === 'shelf') {
            const r = q.reach ?? [0.09, -0.05, 0.3], d0 = [-sd * r[0], r[1], r[2]], d = Math.min(len(d0), (U + Fo) * 0.98), dir = unit(d0), x = (U * U - Fo * Fo + d * d) / (2 * d), hh = Math.sqrt(Math.max(0, U * U - x * x));
            const v = [sd, -(q.elbow ?? 0.6), 0], per = unit(sub(v, mul(dir, dot(v, dir))));
            return { e: add(s0, add(mul(dir, x), mul(per, hh))), w: add(s0, mul(dir, d)), bent: true };
        }
        if (mode === 'front') { const e = add(s0, [sd * 0.06, -U * 0.97, -0.03]); return { e, w: add(e, mul(unit([-sd * 0.14, 0.02, 0.2]), Fo)) }; }
        if (mode === 'strap') { const e = add(s0, [sd * 0.045, -U * 0.98, -0.01]); return { e, w: add(e, mul(unit([-sd * 0.07, 0.75, 0.6]), Fo)) }; }
        if (mode === 'pocket') { const e = add(s0, [sd * 0.075, -U * 0.94, -0.085]); return { e, w: add(e, mul(unit(sub([K.pel[0] + sd * (B.hip[0] - 0.025), K.pel[1] + 0.035, 0.07], e)), Fo)) }; }
        if (mode === 'carry') { const al = -0.12 * sd * Math.cos(TAU * (K.ph - 0.04)), e = add(s0, [sd * 0.035, -U * Math.cos(al), U * Math.sin(al)]); return { e, w: add(e, [0, -Fo * Math.cos(al * 0.4), Fo * Math.sin(al * 0.4) + 0.01]), hand: true, fist: true }; }
        const A = K.swing ?? 0.46, al = K.still ? -0.04 : -A * sd * Math.cos(TAU * (K.ph - 0.03)) - 0.03, fw = Math.max(0, al / A), bk = Math.max(0, -al / A), be = 0.14 + 0.5 * smooth(-A, A, al);
        const e = add(s0, [sd * (0.03 + 0.03 * bk), -U * Math.cos(al), U * Math.sin(al)]);
        return { e, w: add(e, [-sd * 0.06 * fw + sd * 0.015 * bk, -Fo * Math.cos(al + be), Fo * Math.sin(al + be)]), hand: true };
    }

    // ------------------------------------------------------------------ heads
    // In the head's own units (its height 1, its centre 0, 0; x to screen right, y up).
    const HAIR = {
        bob: [[-0.42, -0.36], [-0.47, -0.12], [-0.47, 0.14], [-0.4, 0.4], [-0.22, 0.56], [0, 0.61], [0.22, 0.56], [0.4, 0.4], [0.47, 0.14], [0.47, -0.12], [0.43, -0.36], [0.38, -0.47, 1], [0.27, -0.43], [0.17, -0.5, 1], [0.05, -0.45], [-0.06, -0.51, 1], [-0.17, -0.45], [-0.27, -0.5, 1], [-0.36, -0.44]],
        thick: [[-0.34, -0.3, 1], [-0.44, -0.1], [-0.48, 0.14], [-0.42, 0.4], [-0.24, 0.58], [0, 0.64], [0.24, 0.58], [0.42, 0.4], [0.48, 0.14], [0.44, -0.1], [0.34, -0.3, 1], [0.26, -0.22], [0.17, -0.36, 1], [0.08, -0.26], [0, -0.38, 1], [-0.08, -0.26], [-0.17, -0.36, 1], [-0.26, -0.22]],
        short: [[-0.3, -0.3, 1], [-0.37, -0.1], [-0.41, 0.12], [-0.36, 0.4], [-0.2, 0.56], [0, 0.6], [0.2, 0.56], [0.36, 0.4], [0.41, 0.12], [0.37, -0.1], [0.3, -0.3, 1], [0.2, -0.36], [0.1, -0.33, 1], [0, -0.4], [-0.1, -0.33, 1], [-0.2, -0.36]],
        cap: [[-0.3, -0.33, 1], [-0.38, -0.1], [-0.42, 0.14], [-0.37, 0.4], [-0.2, 0.56], [0, 0.6], [0.2, 0.56], [0.37, 0.4], [0.42, 0.14], [0.38, -0.1], [0.3, -0.33, 1], [0.15, -0.4], [0, -0.42], [-0.15, -0.4]],
        // from the front
        front: [[-0.38, -0.04, 1], [-0.42, 0.2], [-0.33, 0.46], [0, 0.6], [0.33, 0.46], [0.42, 0.2], [0.38, -0.04, 1], [0.33, 0.12], [0.22, 0.2, 1], [0.16, 0.1], [0.06, 0.19, 1], [-0.04, 0.08], [-0.14, 0.18, 1], [-0.24, 0.1], [-0.33, 0.16, 1]],
    };
    // Three quarters from behind (a lost profile): hair, the ear under its edge, the cheek's
    // line down to the chin, the jaw, the neck. Traced point by point on the reference's boy
    // at the magazines under a 10-pixel grid, in the tracing's units (90 of the reference's
    // pixels; from the hair's top to the chin is 1.22 of them; the face to +x), as he is
    // there: his head bowed. turned() sets the tracing upright; a bow turns the head back
    // about the collar. Of the traced neck only the two points nearest the head are used:
    // its foot is the body's (see headOf), so the head cannot leave the neck nor the neck
    // the collar.
    const BOW34 = 0.405, COLLAR34 = [-0.22, -0.7];
    const turned = (pts) => pts.map(([x, y, k]) => pt(x * Math.cos(BOW34) - y * Math.sin(BOW34), x * Math.sin(BOW34) + y * Math.cos(BOW34), k));
    const L34 = {
        pivot: [-0.08, -0.36],
        hair: turned([[-0.433, -0.211, 1], [-0.452, -0.1], [-0.472, 0.04], [-0.465, 0.2], [-0.389, 0.333], [-0.256, 0.444], [-0.1, 0.512], [-0.028, 0.538, 1], [0.0, 0.572, 1], [0.036, 0.541, 1], [0.108, 0.544, 1], [0.142, 0.575, 1], [0.17, 0.543, 1], [0.267, 0.533], [0.356, 0.444], [0.42, 0.33], [0.445, 0.16], [0.442, -0.02], [0.43, -0.14], [0.411, -0.233, 1], [0.344, -0.167], [0.278, -0.144], [0.178, -0.133], [0.078, -0.167], [0.011, -0.222], [-0.122, -0.267, 1], [-0.211, -0.233], [-0.322, -0.222]]),
        cheek: turned([[0.411, -0.233], [0.378, -0.356], [0.311, -0.456], [0.211, -0.544], [0.078, -0.611], [-0.044, -0.644], [-0.144, -0.622], [-0.2, -0.567]]),
        under: turned([[-0.2, -0.567, 1], [-0.31, -0.4], [-0.433, -0.211], [-0.3, -0.02], [0.05, 0.03], [0.36, -0.1]]),               // the skin's way back under the hair
        ear: turned([[0.26, -0.166], [0.212, -0.168], [0.149, -0.197], [0.093, -0.268], [0.078, -0.34], [0.1, -0.362], [0.141, -0.348], [0.212, -0.277], [0.252, -0.212]]),
        earIn: turned([[0.205, -0.2], [0.156, -0.243], [0.116, -0.312]]),
        jaw: turned([[0.03, -0.42], [-0.03, -0.5], [-0.11, -0.562]]),
        nape: turned([[-0.433, -0.211], [-0.533, -0.3], [-0.644, -0.378], [-0.711, -0.433], [-0.8, -0.5]]),
        throat: turned([[-0.2, -0.567], [-0.233, -0.689], [-0.25, -0.79]]),
        // the hair's one shade tone: its underside, from the fringe along its lower edge to the nape
        hairShade: turned([[0.56, 0.16], [0.328, 0.078], [0.2, -0.019], [-0.05, -0.08], [-0.328, -0.114], [-0.5, -0.1], [-0.5, -0.4], [0.56, -0.4]]),
        // one tone: under the hair's edge on the neck, and behind the jaw
        shade: turned([[0.1, -0.2], [0.011, -0.222], [-0.122, -0.267], [-0.211, -0.233], [-0.322, -0.222], [-0.433, -0.211], [-0.5, -0.27], [-0.32, -0.3], [-0.13, -0.335], [-0.15, -0.47], [-0.215, -0.575], [-0.167, -0.589], [-0.1, -0.556], [0, -0.467], [0.067, -0.356]]),
        // a bob over it: the hair hides the ear and half the cheek, and hangs to the jaw (upright already)
        bob: [[-0.47, -0.5, 1], [-0.535, -0.3], [-0.535, -0.02], [-0.489, 0.153], [-0.41, 0.307], [-0.283, 0.435], [-0.088, 0.542], [0.095, 0.597], [0.253, 0.568], [0.369, 0.437], [0.443, 0.263], [0.474, 0.107], [0.47, -0.052, 1], [0.39, -0.04], [0.335, -0.14], [0.3, -0.3], [0.25, -0.46], [0.21, -0.535, 1], [0.1, -0.49], [0.0, -0.56, 1], [-0.12, -0.5], [-0.23, -0.57, 1], [-0.35, -0.51]],
        lashes: [[[0.478, -0.186], [0.528, -0.168]], [[0.474, -0.214], [0.522, -0.212]]],      // a girl's, past the cheek's line
        bobShade: [[0.26, -0.44], [0.1, -0.49], [-0.12, -0.5], [-0.35, -0.51], [-0.5, -0.5], [-0.52, -0.6], [-0.3, -0.61], [-0.05, -0.62], [0.12, -0.6], [0.2, -0.66], [0.3, -0.6]],
    };
    // A head in profile (the face to +x, upright), in L34's units and on its collar. Nobody is
    // in profile in the reference, so it is built on the film's own heads (cast/riku.js,
    // cast/akane.js, measured on the user's frames) at a crowd's size: from the hair's top to
    // the chin 1.22, the eye line 0.8 under the top, the nose's point 0.17 under the eye line
    // and the mouth 0.28; a tall eye set back from the bridge, its lash the heaviest line of
    // the face; the ear behind the middle of the head, from the brow to the nose; the jaw up
    // to under its lobe. The F ones are a girl's: a smaller nose, a softer chin, a taller eye
    // with lashes at its corner, a thinner brow.
    const SIDE = {
        pivot: [-0.1, -0.33],
        // from under the hair down the face, round the chin, the jaw to the lobe; the rest is under the hair
        face: [[0.2, 0.25], [0.36, 0.14], [0.425, 0.03], [0.447, -0.07], [0.43, -0.15], [0.412, -0.205], [0.428, -0.27], [0.466, -0.348], [0.493, -0.387, 1], [0.458, -0.414], [0.425, -0.43, 1], [0.427, -0.464], [0.413, -0.493, 1], [0.42, -0.52], [0.405, -0.55], [0.406, -0.594], [0.371, -0.64], [0.29, -0.652], [0.17, -0.625], [0.06, -0.565], [0.0, -0.52], [-0.045, -0.47], [-0.07, -0.4, 1], [-0.3, -0.3], [-0.4, 0.0], [-0.2, 0.3]],
        faceF: [[0.2, 0.25], [0.36, 0.14], [0.425, 0.03], [0.442, -0.07], [0.428, -0.15], [0.413, -0.21], [0.426, -0.275], [0.456, -0.345], [0.48, -0.385, 1], [0.446, -0.412], [0.42, -0.427, 1], [0.425, -0.46], [0.409, -0.488, 1], [0.418, -0.515], [0.399, -0.545], [0.398, -0.588], [0.362, -0.634], [0.285, -0.645], [0.17, -0.615], [0.065, -0.555], [0.0, -0.51], [-0.045, -0.46], [-0.07, -0.4, 1], [-0.3, -0.3], [-0.4, 0.0], [-0.2, 0.3]],
        line: [2, 23],
        mouth: [[0.413, -0.493], [0.388, -0.5], [0.363, -0.496]], mouthF: [[0.409, -0.488], [0.386, -0.494], [0.366, -0.49]],
        ear: [[-0.02, -0.15, 1], [-0.06, -0.118], [-0.115, -0.13], [-0.15, -0.19], [-0.15, -0.27], [-0.125, -0.335], [-0.09, -0.378], [-0.062, -0.372], [-0.045, -0.33], [-0.03, -0.26, 1]],
        earIn: [[[-0.045, -0.168], [-0.085, -0.152], [-0.12, -0.19], [-0.124, -0.26], [-0.104, -0.32]], [[-0.048, -0.235], [-0.078, -0.252], [-0.082, -0.3]]],
        // (in profile the iris lies against the front of the eye, cut by it; the white is behind it)
        eye: {
            upper: [[0.372, -0.24], [0.372, -0.2], [0.364, -0.166], [0.342, -0.15], [0.314, -0.154], [0.288, -0.172], [0.268, -0.202]],
            lower: [[0.372, -0.24], [0.369, -0.268], [0.356, -0.286], [0.334, -0.293], [0.31, -0.283], [0.286, -0.254], [0.268, -0.202]],
            shut: [[0.372, -0.262], [0.366, -0.276], [0.351, -0.288], [0.328, -0.293], [0.304, -0.286], [0.283, -0.268], [0.268, -0.244]],
            iris: [0.35, -0.224, 0.026, 0.066], light: [0.352, -0.196, 0.008, 0.013],
            under: [[0.312, -0.292], [0.288, -0.27], [0.272, -0.242]],
            flicks: [],
            brow: [[0.405, -0.09], [0.37, -0.076], [0.32, -0.074], [0.275, -0.09], [0.248, -0.112]], browW: 0.024,
        },
        eyeF: {
            upper: [[0.374, -0.242], [0.374, -0.194], [0.364, -0.154], [0.34, -0.134], [0.308, -0.14], [0.28, -0.164], [0.26, -0.2]],
            lower: [[0.374, -0.242], [0.371, -0.276], [0.357, -0.3], [0.334, -0.31], [0.307, -0.298], [0.281, -0.264], [0.26, -0.2]],
            shut: [[0.374, -0.27], [0.368, -0.287], [0.352, -0.301], [0.329, -0.306], [0.304, -0.298], [0.281, -0.278], [0.262, -0.25]],
            iris: [0.35, -0.226, 0.029, 0.078], light: [0.353, -0.194, 0.009, 0.016],
            under: [[0.312, -0.31], [0.286, -0.284], [0.268, -0.25]],
            flicks: [[[0.278, -0.156], [0.252, -0.136]], [[0.266, -0.186], [0.238, -0.178]]],
            brow: [[0.4, -0.066], [0.364, -0.05], [0.316, -0.048], [0.274, -0.064], [0.252, -0.086]], browW: 0.014,
        },
        // a lot of short hair: tufts at the crown, a fringe of pointed strands that stands out past the forehead, a sideburn's point before the ear, short strands at the nape
        hair: [[-0.33, -0.385, 1], [-0.4, -0.29], [-0.475, -0.16], [-0.515, 0.0], [-0.505, 0.17], [-0.44, 0.33], [-0.33, 0.44], [-0.245, 0.49], [-0.228, 0.532, 1], [-0.183, 0.515, 1], [-0.118, 0.548, 1], [-0.098, 0.59, 1], [-0.058, 0.57, 1], [0.035, 0.598], [0.155, 0.56], [0.27, 0.495], [0.375, 0.385], [0.45, 0.25], [0.495, 0.11], [0.525, -0.02], [0.535, -0.1, 1], [0.487, -0.035], [0.455, -0.125, 1], [0.415, -0.03], [0.375, -0.115, 1], [0.335, -0.02], [0.27, -0.04], [0.16, -0.075], [0.075, -0.13], [0.04, -0.255, 1], [0.01, -0.165], [-0.03, -0.135], [-0.09, -0.125], [-0.145, -0.17], [-0.165, -0.27], [-0.175, -0.35], [-0.2, -0.425, 1], [-0.235, -0.355], [-0.265, -0.42, 1], [-0.3, -0.35]],
        hairShade: [[0.6, 0.1], [0.42, 0.02], [0.25, 0.03], [0.05, -0.02], [-0.15, -0.05], [-0.35, -0.02], [-0.56, 0.05], [-0.6, -0.5], [0.6, -0.5]],
        // a bob: the fringe, a lock down the cheek before the ear to the jaw, the hem in points
        bob: [[-0.44, -0.565, 1], [-0.505, -0.4], [-0.54, -0.2], [-0.54, 0.0], [-0.505, 0.2], [-0.425, 0.37], [-0.3, 0.495], [-0.15, 0.575], [0.02, 0.605], [0.18, 0.57], [0.31, 0.485], [0.41, 0.365], [0.475, 0.225], [0.51, 0.085], [0.52, -0.01], [0.51, -0.075, 1], [0.474, -0.02], [0.448, -0.09, 1], [0.408, -0.015], [0.372, -0.08, 1], [0.332, 0.0], [0.25, -0.02], [0.17, -0.1], [0.14, -0.26], [0.13, -0.42], [0.115, -0.53], [0.09, -0.6, 1], [0.03, -0.55], [-0.07, -0.59, 1], [-0.17, -0.548], [-0.27, -0.592, 1], [-0.36, -0.55]],
        nape: [[-0.3, -0.36], [-0.36, -0.5]], throat: [[0.1, -0.6], [0.065, -0.69]], under: [-0.1, -0.2],
        // one tone on the neck: under the jaw and the hair
        shade: [[0.22, -0.58], [0.06, -0.565], [-0.045, -0.47], [-0.07, -0.4], [-0.2, -0.36], [-0.4, -0.34], [-0.42, -0.5], [-0.2, -0.5], [-0.06, -0.57], [0.03, -0.66], [0.14, -0.7]],
    };
    // Riku's hair (cast/riku.js: a lot of it, tousled, in pointed strands, a lick standing at the
    // crown), designed on the two heads above. shape: its one dark silhouette; shade: its
    // underside, a darker tone with an edge in points; lights: a broken band across the skull,
    // each streak lying along the hair's own fall; lines: the strands, from the whorl outwards.
    const grown = (T, k) => Object.fromEntries(Object.entries(T).map(([key, v]) => [key, key === 'shape' || key === 'shade' ? v.map(([x, y, c]) => pt(x * k, y * k, c)) : v.map((q) => q.map(([x, y, c]) => pt(x * k, y * k, c)))]));
    const RIKU = {
        // from behind, in HAIR's units (the back view shows nothing but hair: it is as large as the lost profile's)
        back: grown({
            shape: [[-0.3, -0.36, 1], [-0.36, -0.24], [-0.485, -0.31, 1], [-0.455, -0.13], [-0.59, -0.12, 1], [-0.515, 0.03], [-0.535, 0.16], [-0.47, 0.35], [-0.34, 0.51], [-0.19, 0.6], [-0.1, 0.632], [-0.085, 0.7], [-0.02, 0.745, 1], [-0.03, 0.665], [0.0, 0.648], [0.1, 0.635], [0.25, 0.575], [0.39, 0.46], [0.485, 0.3], [0.53, 0.13], [0.52, 0.04], [0.61, -0.05, 1], [0.5, -0.09], [0.555, -0.25, 1], [0.43, -0.2], [0.41, -0.34, 1], [0.32, -0.25], [0.25, -0.38, 1], [0.17, -0.27], [0.1, -0.4, 1], [0.02, -0.29], [-0.07, -0.41, 1], [-0.14, -0.29], [-0.21, -0.39, 1], [-0.26, -0.28]],
            shade: [[-0.8, -0.7], [-0.8, -0.03], [-0.52, -0.13, 1], [-0.4, -0.03], [-0.27, -0.16, 1], [-0.13, -0.06], [0.0, -0.19, 1], [0.12, -0.07], [0.25, -0.17, 1], [0.37, -0.05], [0.5, -0.14, 1], [0.8, -0.03], [0.8, -0.7]],
            lights: [
                [[-0.3, 0.33, 1], [-0.375, 0.22], [-0.4, 0.09, 1], [-0.335, 0.2]],
                [[-0.2, 0.36, 1], [-0.275, 0.24], [-0.3, 0.07, 1], [-0.23, 0.22]],
                [[-0.11, 0.3, 1], [-0.15, 0.2], [-0.16, 0.11, 1], [-0.11, 0.2]],
                [[0.0, 0.19, 1], [-0.012, 0.1], [-0.03, 0.01, 1], [0.02, 0.09]],
                [[0.2, 0.28, 1], [0.262, 0.19], [0.28, 0.08, 1], [0.212, 0.17]],
                [[0.33, 0.33, 1], [0.405, 0.22], [0.425, 0.12, 1], [0.355, 0.21]],
            ],
            lines: [
                [[0.06, 0.33], [-0.1, 0.3], [-0.3, 0.15], [-0.44, -0.03]],
                [[0.03, 0.27], [-0.12, 0.12], [-0.25, -0.08], [-0.33, -0.22]],
                [[0.05, 0.22], [0.0, 0.02], [-0.07, -0.2], [-0.1, -0.34]],
                [[0.11, 0.24], [0.16, 0.04], [0.15, -0.16], [0.12, -0.33]],
                [[0.14, 0.3], [0.3, 0.16], [0.38, -0.02], [0.4, -0.2]],
                [[0.12, 0.36], [0.3, 0.33], [0.44, 0.2], [0.5, 0.05]],
                [[-0.2, 0.46], [-0.36, 0.33], [-0.455, 0.17]],
                [[0.0, 0.5], [-0.045, 0.57], [-0.065, 0.64]],
                [[-0.4, -0.08], [-0.43, -0.16], [-0.445, -0.22]],
                [[0.45, -0.02], [0.49, -0.1], [0.51, -0.17]],
            ],
        }, 1.085),
        // three quarters from behind, in L34's units, upright (the face to +x): the fringe's tips stand off the forehead, a point before the ear, strands down the nape
        lost: {
            shape: [[-0.3, -0.5, 1], [-0.36, -0.37], [-0.47, -0.45, 1], [-0.46, -0.28], [-0.6, -0.31, 1], [-0.535, -0.15], [-0.65, -0.1, 1], [-0.565, 0.02], [-0.575, 0.15], [-0.5, 0.33], [-0.38, 0.47], [-0.25, 0.55], [-0.16, 0.6], [-0.15, 0.67], [-0.085, 0.72, 1], [-0.09, 0.64], [-0.03, 0.635], [0.08, 0.63], [0.2, 0.58], [0.31, 0.49], [0.4, 0.36], [0.46, 0.2], [0.5, 0.07], [0.555, -0.07, 1], [0.49, -0.02], [0.505, -0.16, 1], [0.44, -0.04], [0.4, 0.0], [0.375, -0.2, 1], [0.335, -0.03], [0.26, -0.03], [0.19, -0.08], [0.15, -0.16], [0.13, -0.33, 1], [0.07, -0.22], [0.0, -0.4, 1], [-0.07, -0.3], [-0.14, -0.46, 1], [-0.21, -0.36]],
            shade: [[-0.9, -0.8], [-0.9, -0.1], [-0.6, -0.2, 1], [-0.47, -0.1], [-0.36, -0.25, 1], [-0.22, -0.14], [-0.1, -0.28, 1], [0.02, -0.15], [0.1, -0.2, 1], [0.17, -0.1], [0.3, -0.06], [0.36, -0.1], [0.42, -0.05], [0.7, -0.1], [0.7, -0.8]],
            lights: [
                [[-0.36, 0.32, 1], [-0.44, 0.2], [-0.48, 0.06, 1], [-0.41, 0.18]],
                [[-0.25, 0.3, 1], [-0.33, 0.17], [-0.37, 0.02, 1], [-0.29, 0.16]],
                [[-0.14, 0.24, 1], [-0.19, 0.12], [-0.22, 0.0, 1], [-0.155, 0.11]],
                [[0.0, 0.24, 1], [0.0, 0.13], [-0.02, 0.03, 1], [0.025, 0.12]],
                [[0.17, 0.3, 1], [0.24, 0.2], [0.27, 0.09, 1], [0.195, 0.19]],
                [[0.3, 0.33, 1], [0.37, 0.23], [0.4, 0.13, 1], [0.325, 0.22]],
            ],
            lines: [
                [[-0.1, 0.4], [-0.3, 0.3], [-0.45, 0.1], [-0.52, -0.08]],
                [[-0.08, 0.34], [-0.25, 0.18], [-0.38, -0.05], [-0.44, -0.27]],
                [[-0.03, 0.3], [-0.12, 0.1], [-0.2, -0.12], [-0.25, -0.33]],
                [[0.03, 0.3], [0.02, 0.1], [-0.02, -0.1], [-0.03, -0.27]],
                [[0.08, 0.34], [0.16, 0.2], [0.2, 0.05], [0.18, -0.07]],
                [[0.1, 0.4], [0.26, 0.3], [0.36, 0.14], [0.385, 0.02]],
                [[0.08, 0.46], [0.26, 0.42], [0.4, 0.26], [0.47, 0.1]],
                [[-0.06, 0.5], [-0.11, 0.57], [-0.12, 0.64]],
            ],
        },
    };
    const FACE = [[-0.34, 0.12], [-0.335, -0.14], [-0.25, -0.35], [-0.09, -0.48], [0, -0.5], [0.09, -0.48], [0.25, -0.35], [0.335, -0.14], [0.34, 0.12], [0.2, 0.4], [-0.2, 0.4]];
    // big curly hair down to the shoulders (the reference's far woman): its edge in curls
    const curly = () => {
        const base = [], N = 9;
        for (let i = 0; i <= N; i++) { const t = i / N; base.push([lerp(0.3, 0.62, smooth(0, 0.7, t)) * (1 - 0.3 * smooth(0.82, 1, t)), lerp(0.56, -0.9, t)]); }
        const ringPts = [[0, 0.64], ...base, [0, -0.86], ...base.slice().reverse().map(([x, y]) => [-x, y])], out = [];
        ringPts.forEach(([x0, y0], i) => { const [x1, y1] = ringPts[(i + 1) % ringPts.length], mx = (x0 + x1) / 2, my = (y0 + y1) / 2, d = Math.hypot(mx, my + 0.15) || 1; out.push([x0 * 0.96, (y0 + 0.15) * 0.96 - 0.15, 1], [mx + (mx / d) * 0.045, my + ((my + 0.15) / d) * 0.045]); });
        return out;
    };
    HAIR.curly = curly();

    // ------------------------------------------------------------------ a person
    function person(g, cam, x, z, L, o) {
        const B = BUILD[o.build ?? 'woman'], psi = o.psi ?? 0, F = frame(cam, x, z, psi), K = poseOf(B, o);
        const root = F.S([0, 0, 0]), s0 = root[2], sd = o.shade ?? -1, dy = K.dy, back = Math.cos(F.view) > 0;
        begin(L, B.H * s0);
        const col = (c, d) => paint(c ?? d);
        const depth = (p) => F.W(p)[2];
        // the body's middle line and its turn at a height (between the hips' and the chest's)
        const stp = K.stoop ?? 0, cS = Math.cos(stp), sS = Math.sin(stp);
        const ctr = (y) => { const u = clamp((y - B.hipY) / (B.armY - B.hipY)), h = Math.max(0, y - B.waistY); return { r: lerp(K.pel[0], K.chest[0], u), f: lerp(0, K.chest[1], u) + h * sS, y: y - h * (1 - cS) + dy, yaw: lerp(K.yawP, K.yawC, u), list: lerp(K.list ?? 0, K.listC ?? 0, u) }; };
        const R = (y, a, b, q = {}) => { const c = ctr(y); return ring(F, [c.r, c.y, c.f], a, b, { yaw: c.yaw, list: c.list, ...q }); };
        const rowAt = (rows, y) => { let i = 0; while (i < rows.length - 2 && rows[i + 1][0] > y) i++; const [y0, a0, b0] = rows[i], [y1, a1, b1] = rows[i + 1], u = clamp((y0 - y) / (y0 - y1 || 1)); return [lerp(a0, a1, u), lerp(b0, b1, u)]; };
        // a point on a garment's surface: th round the body (0 its right, π/2 its front, −π/2 its back)
        const surf = (rows, y, th) => { const [a, b] = rowAt(rows, y), c = ctr(y), cy = Math.cos(c.yaw), sy = Math.sin(c.yaw), r0 = a * Math.cos(th), f0 = b * Math.sin(th); return F.S([c.r + r0 * cy - f0 * sy, c.y, c.f + r0 * sy + f0 * cy]); };
        const sees = (rows, y, th) => { const c = ctr(y); return surf(rows, y, th)[3] < F.S([c.r, c.y, c.f])[3] - 0.004; };
        const rib = (rows, pts, seed, m = 1) => { if (pts.every(([y, th]) => sees(rows, y, th))) fold(g, pts.map(([y, th]) => xy(surf(rows, y, th))), seed, m); };

        // ---- the floor under it: a dark shape lying where it stands, and tighter under each foot that is down
        const mid = mul(add(K.ank[0], K.ank[1]), 0.5), dark = (c, a, b, al) => { g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = al; Cel.fill(g, ring(F, c, a, b, { n: 18 }).pts.map(xy), FLOOR); g.restore(); };
        if (!o.only) {
            dark([mid[0] + 0.05 * sd, 0.002, mid[2] - 0.04], 0.27 + Math.abs(K.ank[0][0] - K.ank[1][0]) * 0.3, 0.15 + Math.abs(K.ank[0][2] - K.ank[1][2]) * 0.4, 0.42);
            for (const i of [0, 1]) if (!K.foot[i].air) dark([K.ank[i][0], 0.002, K.ank[i][2] + 0.04], 0.075, 0.15, 0.3);
        }

        // ---- the arms' poses, and which half of each goes behind the body
        const mode = (i) => (Array.isArray(o.arms) ? o.arms[i] : o.arms) ?? 'swing';
        // (o.armAt[i]: an arm solved outside, { e, w } its elbow and wrist in the world's metres;
        // own: its forearm and hand are drawn outside too, by what solved it: cast/hand3.js)
        const toBody = (p) => { const c = Math.cos(psi), sn = Math.sin(psi), ax = p[0] - x, az = p[2] - z; return [ax * c - az * sn, p[1], ax * sn + az * c]; };
        const arms = [0, 1].map((i) => (o.armAt && o.armAt[i] ? { e: toBody(o.armAt[i].e), w: toBody(o.armAt[i].w), bent: true, own: !!o.armAt[i].own } : armOf(B, K, i, mode(i), o)));
        const chestZ = depth([K.chest[0], B.armY + dy, K.chest[1]]), pelZ = depth(K.pel);
        const upperOver = (i) => depth(arms[i].e) < chestZ + 0.02, foreOver = (i) => depth(arms[i].w) < pelZ + 0.01;
        const top = col(o.top, 'cream'), sleeve = o.sleeve ?? 'short', skin = col(o.skin, 'skin'), limb = B.limb;
        const sleeveEnd = o.sleeveLen ?? (sleeve === 'cap' ? 0.22 : sleeve === 'short' ? 0.5 : 1);
        // A hand at the end of an arm that swings, far off: a mitt, the fingers a little closed.
        function mitt(i) {
            const sdI = i ? 1 : -1, a = arms[i], dir = unit(add(unit(sub(a.w, a.e)), [-sdI * 0.1, -0.3, 0.14])), end = add(a.w, mul(dir, B.fore * (a.fist ? 0.4 : 0.54)));
            if (a.fist && o.case) {     // a briefcase hanging from the fist, its long side the way he walks
                const h0 = add(end, [0, -0.012, 0]), box = [];
                for (const r of [-0.045, 0.045]) for (const u of [-0.04, -0.33]) for (const f of [-0.2, 0.2]) box.push(F.S(add(h0, [r, u, f])));
                const hull = P.hull(box).map(xy), cc = paint(o.caseCol ?? 'leather'), x0 = Math.min(...hull.map((q) => q[0])), x1 = Math.max(...hull.map((q) => q[0])), y0 = Math.min(...hull.map((q) => q[1])), y1 = Math.max(...hull.map((q) => q[1]));
                Cel.line(g, [xy(F.S(add(h0, [0, -0.04, -0.06]))), xy(F.S(add(h0, [0, 0.004, -0.04]))), xy(F.S(add(h0, [0, 0.004, 0.04]))), xy(F.S(add(h0, [0, -0.04, 0.06])))], { w: LW * 1.6, color: INKC, taper: [0, 0], tip: 1, seed: 'ch' });
                Cel.piece(g, { shape: hull.map(([px, py]) => [px, py, 1]), fill: lit(cc), line: pen(), seed: 'cs', shade: [[[[x0 - 2, y0 - 2], [lerp(x0, x1, 0.45), y0 - 2], [lerp(x0, x1, 0.45), y1 + 2], [x0 - 2, y1 + 2]].map(([px, py]) => [sd < 0 ? px : x0 + x1 - px, py]), shd(cc)]] });
                if (BIG) fold(g, [[lerp(x0, x1, 0.2), lerp(y0, y1, 0.16)], [lerp(x0, x1, 0.8), lerp(y0, y1, 0.16)]], 'cl', 0.8);
            }
            if (!back && !a.fist) {     // the thumb, on the body's side of the hand
                const t0 = add(mix3(a.w, end, 0.1), [-sdI * 0.014, 0, 0.012]), t1 = add(mix3(a.w, end, 0.56), [-sdI * 0.036, 0, 0.03]), tc = chain(stations(F, [[t0, t1, [[0, 0.014, 0.014], [0.6, 0.014, 0.013], [1, 0.011, 0.01]]]], limb, sdI));
                Cel.piece(g, { shape: closed(tc, { bulge: 0.01 * s0 }), fill: lit(skin), line: pen(0.9), seed: 'tm' + i });
            }
            const prof = a.fist ? [[-0.06, 0.025, 0.024], [0.3, 0.038, 0.034], [0.75, 0.04, 0.036], [1, 0.03, 0.027]] : [[-0.05, 0.024, 0.023], [0.22, 0.034, 0.031], [0.5, 0.037, 0.032], [0.78, 0.032, 0.026], [1, 0.022, 0.017]];
            const st = stations(F, [[a.w, end, prof]], limb, sdI), ch = chain(st);
            Cel.piece(g, { shape: closed(ch, { bulge: (a.fist ? 0.02 : 0.016) * s0 }), fill: lit(skin), line: pen(0.9), seed: 'hd' + i, shade: [[band(ch, sd, 0.4), shd(skin)]] });
        }
        // An arm. Its sleeve is one cloth with the body's: it leaves the shoulder's slope at T
        // (a point of the garment's own outline), goes over the round of the shoulder and down
        // the arm, and is inked WITH the body as one outline (see tops): nothing parts them
        // but the seam, from the top of the shoulder in a curve to the armpit, and the arm's
        // inner side where it lies against the body. part: 'all', or 'upper' / 'fore' when the
        // body comes between its two halves (the elbow is then a rounded end).
        const profAt = (prof, t) => { let j = 0; while (j < prof.length - 2 && prof[j + 1][0] < t) j++; const [t0, p0, q0] = prof[j], [t1, p1, q1] = prof[j + 1], u = clamp((t - t0) / (t1 - t0 || 1)); return [t, lerp(p0, p1, u), lerp(q0, q1, u)]; };
        const sleeves = {};
        function sleeveOf(i, part) {
            const key = i + part;
            if (sleeves[key]) return sleeves[key];
            const sdI = i ? 1 : -1, a = arms[i], J = K.sho[i], long = sleeve === 'long', wide = o.wide ?? (long ? 1.13 : 1.22), W = (prof) => prof.map(([t, p, q]) => [t, p * wide + 0.004, q * wide + 0.004]);
            if (part === 'fore') { const ch = chain(stations(F, [[a.e, a.w, W(ARM_F)]], limb, sdI)); return (sleeves[key] = { fore: true, ch, shape: closed(ch, { bulge: 0.006 * s0 }) }); }
            const t1 = Math.min(0.3, sleeveEnd - 0.07), hemW = o.cuff ?? (sleeve === 'cap' ? 1.02 : 1.1);
            const up = long ? W(ARM_U).slice(1) : [[t1, 0.05 * wide, 0.046 * wide], [lerp(t1, sleeveEnd, 0.55), 0.05 * wide, 0.047 * wide], [sleeveEnd, 0.05 * wide * hemW, 0.049 * wide * hemW]];
            const st = stations(F, long && part === 'all' ? [[J, a.e, up], [a.e, a.w, W(ARM_F)]] : [[J, a.e, up]], limb, sdI), ch = chain(st), right = st.right, O = right ? ch.R : ch.L, I = right ? ch.L : ch.R, oS = right ? 1 : -1;
            // the joint on screen, the way down the arm there (dx, dy) and out from it (nx, ny)
            const j = F.S(J), e = F.S(a.e), sc = j[2], dl = Math.hypot(e[0] - j[0], e[1] - j[1]) || 1, dx = (e[0] - j[0]) / dl, dy1 = (e[1] - j[1]) / dl, nx = oS * dy1, ny = -oS * dx;
            const jp = (u, v) => [j[0] + sc * (u * nx - v * dx), j[1] + sc * (u * ny - v * dy1)], ju = (u, v) => [j[0] + sc * u * oS, j[1] - sc * v];
            const wo = up[0][1] * limb, wi = up[0][2] * limb, tr = R(rows[1][0], rows[1][1], rows[1][2]), T = xy(right ? tr.r : tr.l);
            const deep = t1 * len(sub(a.e, J)) > 0.06;      // it goes on down the arm past the shoulder's round
            const capO = [T, ju(0.013, 0.013), jp(0.68 * wo, -0.005), ...(deep ? [jp(0.97 * wo, -0.04)] : [])];
            const capI = [T, ju(-0.04, 0.008), jp(-0.85 * wi, -0.03), ...(deep ? [jp(-wi, -0.055)] : [])];
            const FO = [...capO, ...O], FI = [...capI, ...I], n = FO.length - 1, round = long && part === 'upper' ? 0.026 * s0 : long ? 0.006 * s0 : 0.007 * s0;
            const ex = FO[n][0] - FO[n - 1][0] + FI[n][0] - FI[n - 1][0], ey = FO[n][1] - FO[n - 1][1] + FI[n][1] - FI[n - 1][1], ed = Math.hypot(ex, ey) || 1, end = [(FO[n][0] + FI[n][0]) / 2 + (ex / ed) * round, (FO[n][1] + FI[n][1]) / 2 + (ey / ed) * round];
            const shape = [pt(T[0], T[1], 1), ...FO.slice(1, n), pt(FO[n][0], FO[n][1], 1), end, pt(FI[n][0], FI[n][1], 1), ...FI.slice(1, n).reverse()];
            const s0p = [lerp(T[0], capO[1][0], 0.72), lerp(T[1], capO[1][1], 0.72)];
            const seam = deep ? [s0p, ju(-0.006, -0.006), jp(-0.45 * wi, -0.036), jp(-0.82 * wi, -0.064), ...I] : [s0p, ju(-0.008, -0.006), jp(-0.62 * wi, -0.03), I[I.length - 1]];
            return (sleeves[key] = { shape, FO, FI, n, end, seam, right, kE: capO.length + up.length - 1 });
        }
        function arm(i, part, over) {
            const sdI = i ? 1 : -1, a = arms[i], J = K.sho[i], long = sleeve === 'long', elbow = 0.026 * s0;
            if (part !== 'upper' && a.hand) mitt(i);
            if (!long) {        // bare below the sleeve: it comes out from inside it, nothing of it shows above
                const t0 = sleeveEnd * 0.5, U = [profAt(ARM_U, t0), ...ARM_U.filter(([t]) => t > t0 + 0.05)];
                const st = stations(F, part === 'all' ? [[J, a.e, U], [a.e, a.w, ARM_F]] : part === 'upper' ? [[J, a.e, U]] : [[a.e, a.w, [[-0.03, 0.035, 0.034], ...ARM_F]]], limb, sdI), ch = chain(st), n = ch.L.length - 1;
                const sc = part === 'fore' ? null : chain(stations(F, [[J, a.e, [[sleeveEnd - 0.1, 0.07, 0.07], [sleeveEnd + 0.1, 0.07, 0.07], [sleeveEnd + 0.17, 0.07, -0.02]]]], limb, sdI));
                Cel.piece(g, { shape: closed(ch, { bulge: part === 'upper' ? elbow : 0 }), fill: lit(skin), line: false, shade: [[band(ch, sd, 0.4), shd(skin)], ...(sc ? [[closed(sc), shd(skin)]] : [])] });
                Cel.line(g, ch.L, { ...pen(), seed: 'al' + i }); Cel.line(g, ch.R, { ...pen(), seed: 'ar' + i });
                if (part === 'upper') Cel.line(g, capOf(ch, elbow), { ...pen(), seed: 'ae' + i });
                else if (!a.hand && part === 'all') Cel.line(g, [ch.L[n], ch.R[n]], { ...pen(), seed: 'aw' + i });
                if (part === 'fore') return;
            }
            const S = sleeveOf(i, part);
            if (S.fore) { Cel.piece(g, { shape: S.shape, fill: lit(top), line: pen(), seed: 'sl' + i + part, shade: [[band(S.ch, sd, 0.42), shd(top)]] }); return; }
            const chF = S.right ? { L: S.FI, R: S.FO } : { L: S.FO, R: S.FI };
            // over the body its outline was inked with the body's (tops); behind it, it has its own, and the body covers its top
            Cel.piece(g, { shape: S.shape, fill: lit(top), line: over ? false : pen(), seed: 'sl' + i + part, shade: [[band(chF, sd, 0.42), shd(top)]], inside: o.stripes && !long ? (gg) => stripesOn(gg, 1) : null });
            if (over) {
                Cel.line(g, [S.FO[S.n], S.end, S.FI[S.n]], { ...pen(), seed: 'sc' + i });
                Cel.line(g, S.seam, { ...fine(1.15), seed: 'si' + i });
            }
            if (o.knit && BIG && !long) {      // a T-shirt's hem: a row of stitches above it
                const n = S.n, up = 0.016 * s0, mx = (S.FO[n - 1][0] + S.FI[n - 1][0]) / 2 - S.end[0], my = (S.FO[n - 1][1] + S.FI[n - 1][1]) / 2 - S.end[1], ml = Math.hypot(mx, my) || 1;
                dashes(g, [S.FO[n], S.end, S.FI[n]].map(([px, py]) => [px + (mx / ml) * up, py + (my / ml) * up]), 0.011 * s0, 0.008 * s0, 'sh' + i);
            }
            if (BIG && long && part === 'all') {      // the cloth gathers inside the elbow
                const k = S.kE, mid = (jj, u) => [lerp(chF.L[jj][0], chF.R[jj][0], u), lerp(chF.L[jj][1], chF.R[jj][1], u)], e = sd < 0 ? 0 : 1;
                fold(g, [mid(k, e), mid(k, lerp(e, 0.5, 0.9))], 'se' + i, 0.9);
                fold(g, [mid(k + 1, e), mid(k, lerp(e, 0.5, 1.5))], 'sf' + i, 0.8);
            }
        }
        // An arm that swings stays whole, over the body or behind it with its elbow: only an arm
        // bent round the body (a hand in a pocket, at a strap, things carried in front) is
        // drawn in two halves with the body between them.
        const armLayer = (i) => { const u = upperOver(i), f = foreOver(i); return (u === f && !arms[i].bent) || arms[i].hand ? [[u, 'all']] : [[f, 'fore'], [u, 'upper']]; };
        const armsAt = (over) => { for (const i of [0, 1]) for (const [ov, part] of armLayer(i)) if (ov === over && !(part === 'fore' && arms[i].own)) arm(i, part, over); };

        // ---- the legs: bare, or in trousers; the shoes
        const trousers = o.legs === 'trousers', tro = col(o.trousers, 'jeans'), legC = col(o.legCol, 'skin'), order = [0, 1].sort((a, b) => depth(K.knee[b]) + depth(K.ank[b]) - depth(K.knee[a]) - depth(K.ank[a]));
        const taper = o.taper ?? 1, fit = o.fit ?? 1, troS = TRO_S.map(([t, p, q]) => [t, p * fit * lerp(1, taper, t), q * fit * lerp(1, taper, t)]);      // fit: how loose the trousers' legs are
        function shoe(i) {
            const sdI = i ? 1 : -1, ft = K.foot[i], kind = o.shoe ?? 'flat', [hh, hm, ht, sole] = SHOES[kind], k = B.foot / 0.238, a = ft.a, ty = ft.yaw;
            const d0 = [Math.sin(ty), 0, Math.cos(ty)], d = [d0[0] * Math.cos(a), Math.sin(a), d0[2] * Math.cos(a)], up = [-d0[0] * Math.sin(a), Math.cos(a), -d0[2] * Math.sin(a)], lat = [Math.cos(ty), 0, -Math.sin(ty)];
            const O = sub(sub(K.ank[i], mul(d, 0.055)), mul(up, B.ank)), at = (xi, eta, ze) => add(O, add(mul(d, xi * k), add(mul(lat, eta * k * sdI), mul(up, ze))));
            const hAt = (xi) => (xi < 0.05 ? hh : xi < 0.11 ? lerp(hh, hm, (xi - 0.05) / 0.06) : lerp(hm, ht, smooth(0.11, 0.24, xi)));      // high round the ankle, falling over the instep to the toes
            const low = SOLE.map(([xi, eta]) => { const q = F.S(at(xi, eta, 0)); q.b = 1; return q; }), high = SOLE.map(([xi, eta]) => F.S(at(0.012 + xi * 0.94, eta * 0.84, hAt(xi))));
            const collar = [[0.012, 0.026], [0.012, -0.024], [0.095, 0.031], [0.095, -0.028]].map(([xi, eta]) => F.S(at(xi, eta, hh + 0.012)));
            const hull = P.hull([...low, ...high, ...collar]), shape = hull.map((q) => pt(q[0], q[1], q.b));
            const c = col(o.shoeCol, kind === 'sandal' ? 'skin' : 'white'), sc = col(o.soleCol, kind === 'sandal' ? 'sandal' : 'sole');
            const seen = dot(F.D(mul(up, -1)), sub(F.eye, F.W(O))) > 0.06;      // the sole is turned to us: a foot leaving the floor
            // the lower side of its outline: where the sole's edge runs
            let il = 0, ir = 0;
            hull.forEach((q, j) => { if (q[0] < hull[il][0]) il = j; if (q[0] > hull[ir][0]) ir = j; });
            const walkTo = (i0, i1) => { const out = []; for (let j = i0; ; j = (j + 1) % hull.length) { out.push(xy(hull[j])); if (j === i1) break; } return out; };
            const c1 = walkTo(il, ir), c2 = walkTo(ir, il).reverse(), my = (q) => q.reduce((s, p) => s + p[1], 0) / q.length, under = my(c1) > my(c2) ? c1 : c2;
            const sx0 = hull[il][0], sx1 = hull[ir][0], sy0 = Math.min(...hull.map((q) => q[1])), sy1 = Math.max(...hull.map((q) => q[1]));
            Cel.piece(g, {
                shape, fill: lit(c), line: pen(), seed: 'sh' + i, shade: [[[[sx0, sy0 - 4], [sx0 + (sx1 - sx0) * 0.38, sy0 - 4], [sx0 + (sx1 - sx0) * 0.3, sy1 + 4], [sx0, sy1 + 4]].map(([px, py]) => [sd < 0 ? px - 2 : sx0 + sx1 - px + 2, py]), shd(c)]],
                inside: (gg) => {
                    if (kind === 'sandal') {      // a strap behind the heel and one over the instep
                        Cel.line(gg, [at(0.04, 0.042, 0.03), at(0.012, 0.03, 0.05), at(-0.004, 0, 0.054), at(0.012, -0.026, 0.05), at(0.04, -0.036, 0.03)].map((q) => xy(F.S(q))), { w: 0.011 * s0, color: lit(sc, 0), taper: [0, 0], tip: 1, seed: 'st' + i });
                        Cel.line(gg, [at(0.15, 0.052, 0.012), at(0.16, 0.03, 0.036), at(0.162, 0.0, 0.04), at(0.16, -0.028, 0.034), at(0.15, -0.044, 0.012)].map((q) => xy(F.S(q))), { w: 0.02 * s0, color: lit(sc, 0), taper: [0, 0], tip: 1, seed: 'su' + i });
                    }
                    if (!seen && under.length > 1) Cel.line(gg, under, { w: sole * 2 * s0, color: lit(sc, kind === 'sandal' ? -0.2 : 0), taper: [0, 0], tip: 1, seed: 'so' + i });
                },
            });
            if (seen) {
                const pts = SOLE.map(([xi, eta]) => xy(F.S(at(0.004 + xi * 0.985, eta * 0.94, 0))));
                Cel.piece(g, { shape: pts, fill: lit(sc, -0.5), line: fine(), seed: 'sl' + i });
                if (BIG && kind !== 'flat' && kind !== 'sandal') fold(g, [at(0.075, 0.034, 0), at(0.078, -0.03, 0)].map((q) => xy(F.S(q))), 'sx' + i, 0.8);
            } else if (BIG && kind === 'sneaker' && back) fold(g, [at(0, 0, hh + 0.004), at(0, 0, sole + 0.004)].map((q) => xy(F.S(q))), 'sq' + i, 0.8);
        }
        function leg(i, far) {
            const sdI = i ? 1 : -1;
            if (trousers) {
                const TRO_T = troT(B).map(([t, p, q]) => [t, p * lerp(1, fit, clamp(t * 2)), q * lerp(1, fit, clamp(t * 2))]), st = stations(F, [[K.hip[i], K.knee[i], TRO_T], [K.knee[i], K.ank[i], troS]], 1, sdI), ch = chain(st);
                shoe(i);
                Cel.piece(g, { shape: closed(ch, { bulge: 0.012 * s0 }), fill: lit(tro, far ? 0 : 0.3), line: pen(), seed: 'tl' + i, shade: [[band(ch, sd, far ? 0.6 : 0.34), shd(tro)]] });
                if (BIG) {
                    // behind the knee (or over it, from the front), and the break over the shoe
                    const kn = TRO_T.length, at = (j, u) => [lerp(ch.L[j][0], ch.R[j][0], u), lerp(ch.L[j][1], ch.R[j][1], u)], e = sd < 0 ? 0 : 1;
                    fold(g, [at(kn - 1, e), at(kn, lerp(e, 0.5, 0.5)), at(kn, lerp(e, 0.5, 1.1))], 'k1' + i);
                    fold(g, [at(kn, 1 - e), at(kn + 1, lerp(1 - e, 0.5, 0.45))], 'k2' + i, 0.8);
                    fold(g, [at(st.length - 2, e), at(st.length - 1, lerp(e, 0.5, 0.6)), at(st.length - 2, lerp(e, 0.5, 1.3))], 'k3' + i, 0.8);
                    if (o.seam) fold(g, ch[sdI * (F.S([1, 1, 0])[0] >= F.S([0, 1, 0])[0] ? 1 : -1) > 0 ? 'R' : 'L'].slice(1, -1).map((p, j) => { const q = ch[sdI * (F.S([1, 1, 0])[0] >= F.S([0, 1, 0])[0] ? 1 : -1) > 0 ? 'L' : 'R'][j + 1]; return [lerp(p[0], q[0], 0.12), lerp(p[1], q[1], 0.12)]; }), 'sm' + i, 0.7);
                }
                return;
            }
            const st = stations(F, [[K.hip[i], K.knee[i], THIGH], [K.knee[i], K.ank[i], SHIN]], limb, sdI), ch = chain(st);
            Cel.piece(g, { shape: closed(ch), fill: lit(legC, far ? 0 : 0.3), line: pen(), seed: 'lg' + i, shade: [[band(ch, sd, far ? 0.6 : 0.36), shd(legC)], ...(hemLine ? [[[...hemLine.map(([px, py]) => [px, py - 0.05 * s0]), ...hemLine.map(([px, py]) => [px, py + 0.045 * s0]).reverse()], shd(legC)]] : [])] });
            if (BIG) {
                const pk = F.S(K.knee[i]), pa = F.S(K.ank[i]), dl = Math.hypot(pa[0] - pk[0], pa[1] - pk[1]) || 1, dx = (pa[0] - pk[0]) / dl, dyy = (pa[1] - pk[1]) / dl;
                if (back) for (const off of [-0.015, 0.013]) fold(g, [[pk[0] - dyy * off * pk[2] + dx * 0.006 * pk[2], pk[1] + dx * off * pk[2] + dyy * 0.006 * pk[2]], [pk[0] - dyy * off * 1.15 * pk[2] + dx * 0.03 * pk[2], pk[1] + dx * off * 1.15 * pk[2] + dyy * 0.03 * pk[2]]], 'kn' + i + off, 0.9);   // the knee's hollow
                else fold(g, [[pk[0] - dyy * 0.022 * pk[2] + dx * 0.02 * pk[2], pk[1] + dx * 0.022 * pk[2] + dyy * 0.02 * pk[2]], [pk[0] + dx * 0.032 * pk[2], pk[1] + dyy * 0.032 * pk[2]], [pk[0] + dyy * 0.02 * pk[2] + dx * 0.022 * pk[2], pk[1] - dx * 0.02 * pk[2] + dyy * 0.022 * pk[2]]], 'kc' + i, 0.9);
            }
            if (o.socks) {
                const ss = stations(F, [[K.knee[i], K.ank[i], [[0.72, 0.037, 0.039], [0.82, 0.033, 0.035], [0.92, 0.031, 0.032], [1.03, 0.033, 0.034]]]], limb, sdI), sc = chain(ss);
                Cel.piece(g, { shape: closed(sc), fill: lit(C.white), line: fine(), seed: 'sk' + i, shade: [[band(sc, sd, 0.36), shd(C.white)]] });
            }
            shoe(i);
        }

        // ---- what the body wears: rows of [height, across, deep] from the top down
        const ease = o.loose ?? 0.012, kind = o.wear ?? 'blouse', neckA = o.neckline ?? B.neck + 0.014, neckY = B.neckY - (o.neckDrop ?? 0);
        // the neckline goes round the neck: higher at the nape, lower at the throat (a wide one dips at the back)
        const tilt = o.collarTilt ?? (o.neckline ? -0.012 : { tucked: 0.026, tee: 0.024, jacket: 0.03, blouse: 0.02, dress: 0.014 }[kind] ?? 0.02);
        const rows = [[neckY, neckA, 0.05], [B.shY + 0.03, Math.max(B.sh * 0.6, neckA + 0.004), B.chest[1] * 0.64], [B.shY + 0.004, B.sh - 0.022, B.chest[1] * 0.8], [B.armY, B.chest[0] + ease, B.chest[1] + ease], [B.waistY + 0.06, lerp(B.waist[0], B.chest[0], 0.35) + ease * 1.3, lerp(B.waist[1], B.chest[1], 0.35) + ease]];
        const hemY = o.hem ?? 0.52, flare = o.flare ?? 0.16, pleat = o.pleat ?? 0.03, nW = o.pleats ?? 7;
        const wave = (th) => 1 + pleat * Math.sin(nW * th + 1.3) + pleat * 0.4 * Math.sin(nW * 2 * th + 0.4);
        const legAtY = (i, y) => { const h = K.hip[i], k = K.knee[i], a = K.ank[i]; return y >= k[1] ? mix3(h, k, clamp((h[1] - y) / (h[1] - k[1] || 1))) : mix3(k, a, clamp((k[1] - y) / (k[1] - a[1] || 1))); };
        // a skirt's rings below the hips: it goes round both legs where they are at each height
        const skirtRings = (y0, y1, steps) => {
            const out = [];
            for (let j = 1; j <= steps; j++) {
                const u = j / steps, y = lerp(y0, y1, u) + dy, p0 = legAtY(0, y), p1 = legAtY(1, y), l = (B.hipY - lerp(y0, y1, u)) * flare, hipC = ctr(B.hipY);
                const c = [lerp(hipC.r, (p0[0] + p1[0]) / 2, u) + u * (K.lagX ?? 0) * 0.7, y + u * 0.012 * (K.lagY ?? 0), lerp(hipC.f, (p0[2] + p1[2]) / 2, u)];
                out.push(ring(F, c, Math.max(B.hip[0] + 0.012, Math.abs(p1[0] - p0[0]) / 2 + 0.06) + l, Math.max(B.hip[1] + 0.012, Math.abs(p1[2] - p0[2]) / 2 + 0.075) + l * 0.8, { yaw: K.yawP, list: (K.list ?? 0) * (1 - 0.4 * u), wave: j === steps ? wave : null, n: j === steps ? 42 : 24 }));
            }
            return out;
        };
        const skirtFolds = (rings, seed) => {
            const hem = rings[rings.length - 1], n = hem.pts.length, up = rings[Math.max(0, rings.length - 3)];
            for (let j = 0; j < nW; j++) {
                const th = (-Math.PI / 2 - 1.3 + TAU * j) / nW, i0 = Math.round((((th / TAU) % 1) + 1) % 1 * n) % n, p = hem.pts[i0];
                if (p[3] > hem.c[3] - 0.01) continue;
                const q = up.pts[Math.round((i0 / n) * up.pts.length) % up.pts.length], u = 0.5 + 0.3 * Math.sin(j * 2.4);
                fold(g, [[p[0], p[1] - 0.004 * s0], [lerp(p[0], q[0], u * 0.5) + 0.004 * s0 * Math.sin(j), lerp(p[1], q[1], u * 0.5)], [lerp(p[0], q[0], u), lerp(p[1], q[1], u)]], seed + j, 0.9);
            }
        };
        const stripesOn = (gg, m) => { const c = lit(col(o.stripes, 'pink'), 0.2); for (let y = B.shY + 0.03; y > B.waistY - 0.09; y -= 0.105) { const [a0, b0] = rowAt(rows, y), [a1, b1] = rowAt(rows, y - 0.05); Cel.fill(gg, between(R(y, a0 + 0.12 * m, b0 + 0.05), R(y - 0.05, a1 + 0.12 * m, b1 + 0.05)), c); } };
        let seat = null;
        function bottoms() {
            if (trousers) {
                // the seat: the trousers' top, one cloth with the legs
                const rs = [[B.waistY - 0.005, B.waist[0] + 0.012, B.waist[1] + 0.012], [B.hipY, B.hip[0] + 0.008, B.hip[1] + 0.01], [B.crotchY - 0.03, B.hip[0] * 0.9, B.hip[1]]], rings = rs.map(([y, a, b]) => R(y, a, b));
                seat = tube(rings);
                Cel.piece(g, { shape: seat, fill: lit(tro), line: false, shade: [[tubeBand(rings, sd, 0.3), shd(tro)]] });
                Cel.line(g, rings.slice(0, 2).map((q) => xy(q.l)), { ...pen(), seed: 'pl' }); Cel.line(g, rings.slice(0, 2).map((q) => xy(q.r)), { ...pen(), seed: 'pr' });
                const bk = -Math.PI / 2;
                rib(rs, [[B.waistY - 0.04, bk], [B.hipY, bk], [B.crotchY + 0.01, bk]], 'cs', 0.8);                                   // the seat's seam
                if (o.seam) {       // jeans: the yoke, the pockets
                    rib(rs, [[B.waistY - 0.05, bk - 1.2], [B.waistY - 0.085, bk - 0.5], [B.waistY - 0.1, bk], [B.waistY - 0.085, bk + 0.5], [B.waistY - 0.05, bk + 1.2]], 'yk', 0.8);
                    for (const k of [-1, 1]) { const c = bk + k * 0.72, y0 = B.hipY + 0.045; rib(rs, [[y0, c - 0.36], [y0, c + 0.36], [y0 - 0.09, c + 0.34], [y0 - 0.12, c], [y0 - 0.09, c - 0.34], [y0, c - 0.36]], 'pk' + k, 0.9); if (BIG) rib(rs, [[y0 - 0.022, c - 0.34], [y0 - 0.022, c + 0.34]], 'pq' + k, 0.7); }
                } else if (BIG) for (const k of [-1, 1]) rib(rs, [[B.hipY + 0.04, bk + k * 0.45], [B.hipY + 0.04, bk + k * 1.0]], 'wp' + k, 0.8);
                if (BIG) for (const k of [-1, 1]) rib(rs, [[B.crotchY + 0.045, bk + k * 0.3], [B.crotchY + 0.02, bk + k * 0.7], [B.crotchY + 0.04, bk + k * 1.1]], 'gl' + k, 0.8);   // under each buttock
                if (o.belt) {
                    const b0 = R(B.waistY + 0.004, B.waist[0] + 0.016, B.waist[1] + 0.016), b1 = R(B.waistY - 0.036, B.waist[0] + 0.016, B.waist[1] + 0.016);
                    Cel.piece(g, { shape: between(b0, b1), fill: lit(C.belt), line: pen(), seed: 'bt' });
                    if (BIG) for (const th of [bk - 0.9, bk, bk + 0.9]) if (sees(rs, B.waistY, th)) { const p0 = surf(rs, B.waistY + 0.01, th), p1 = surf(rs, B.waistY - 0.042, th), w = 0.009 * s0; Cel.piece(g, { shape: [[p0[0] - w, p0[1], 1], [p0[0] + w, p0[1], 1], [p1[0] + w, p1[1], 1], [p1[0] - w, p1[1], 1]], fill: lit(tro), line: fine(0.8), seed: 'lp' + th }); }
                }
                return;
            }
            if (kind === 'dress') return;
            const lowC = col(o.skirt, 'navy'), rings = [R(B.waistY, B.waist[0] + 0.01, B.waist[1] + 0.01), R(B.hipY, B.hip[0] + 0.012, B.hip[1] + 0.012), ...skirtRings(B.hipY, hemY, 3)];
            Cel.piece(g, { shape: tube(rings), fill: lit(lowC), line: pen(), seed: 'sk', shade: [[tubeBand(rings, sd, 0.3), shd(lowC)]] });
            skirtFolds(rings, 'sf');
            if (o.shorts) {      // shorts: wide legs, the cloth parted between them
                const hem = rings[rings.length - 1], m = hem.near[Math.round(hem.near.length / 2)], up = rings[rings.length - 3].c;
                fold(g, [[m[0], m[1]], [lerp(m[0], up[0], 0.5), lerp(m[1], up[1], 0.5)], [up[0], up[1] + 0.02 * s0]], 'sn');
            }
        }
        const hairFall = { bob: 0.03, curly: 0.15, pony: 0.02 }[o.hair ?? 'bob'] ?? 0;
        // a jacket from the front: a shirt and a tie between lapels, or a stand collar and buttons
        function front(rs, fr) {
            const at = (y, th) => xy(surf(rs, y, fr + th));
            if (o.lapels) {
                const y0 = neckY - 0.004, y1 = B.armY - 0.08;
                Cel.piece(g, { shape: [pt(...at(y0, -0.85), 1), pt(...at(y0, 0.85), 1), pt(...at(y1, 0), 1)], fill: lit(C.white), line: pen(), seed: 'sh' });
                Cel.piece(g, { shape: [pt(...at(y0, -0.16), 1), pt(...at(y0, 0.16), 1), pt(...at(lerp(y0, y1, 0.75), 0.1), 1), pt(...at(y1 + 0.006, 0), 1), pt(...at(lerp(y0, y1, 0.75), -0.1), 1)], fill: lit(C.tie), line: fine(), seed: 'ti' });
                if (BIG) for (const k of [-1, 1]) fold(g, [at(lerp(y0, y1, 0.45), k * 0.48), at(lerp(y0, y1, 0.4), k * 0.85), at(lerp(y0, y1, 0.62), k * 0.62)], 'lp' + k, 0.9);
                if (BIG) for (const y of [B.waistY + 0.06, B.waistY - 0.02]) Cel.piece(g, { shape: Cel.ellipse(...at(y, 0.1), 0.01 * s0, 0.01 * s0, 0, 6), fill: INKC, line: false });
            } else {
                const c0 = R(neckY + 0.018, neckA - 0.004, 0.05, { tilt }), c1 = R(neckY - 0.024, neckA + 0.012, 0.058, { tilt });
                Cel.piece(g, { shape: between(c0, c1), fill: lit(top, 0.6), line: pen(), seed: 'sc' });
                Cel.line(g, c0.near.map(xy), { w: LW * 1.1, color: lit(C.white), taper: [0, 0], tip: 1, seed: 'sw' });
                if (BIG) for (let y = B.armY + 0.05; y > B.hipY - 0.05; y -= 0.105) Cel.piece(g, { shape: Cel.ellipse(...at(y, 0), 0.011 * s0, 0.011 * s0, 0, 6), fill: lit(C.gold), line: false });
            }
        }
        function tops() {
            const rs = rows.slice();
            if (kind === 'dress') rs.push([B.waistY, B.waist[0] + ease * 2, B.waist[1] + ease * 1.5], [B.hipY, B.hip[0] + 0.014, B.hip[1] + 0.014]);
            else if (kind === 'blouse') rs.push([B.waistY + 0.012, B.waist[0] + ease + 0.01, B.waist[1] + ease + 0.01], [B.waistY - 0.03, B.waist[0] + 0.026 + ease, B.waist[1] + 0.024 + ease], [B.waistY - 0.062, B.waist[0] + 0.01, B.waist[1] + 0.012]);
            else if (kind === 'tucked') rs.push([B.waistY - 0.01, B.waist[0] + ease, B.waist[1] + ease]);
            else if (kind === 'tee') rs.push([B.waistY, B.waist[0] + ease * 2 + 0.01, B.waist[1] + ease * 1.5 + 0.01], [B.hipY + 0.04, B.hip[0] + ease, B.hip[1] + ease], [B.hipY - 0.01, B.hip[0] + ease + 0.004, B.hip[1] + ease]);
            else if (kind === 'jacket') rs.push([B.waistY, B.waist[0] + 0.03, B.waist[1] + 0.03], [B.hipY, B.hip[0] + 0.03, B.hip[1] + 0.035], [B.hipY - 0.1, B.hip[0] + 0.034, B.hip[1] + 0.04]);
            const waveT = kind === 'blouse' || kind === 'tee' ? (th) => 1 + 0.025 * Math.sin(5 * th + 0.7) : null;
            let rings = rs.map(([y, a, b], j) => R(y, a, b, j === rs.length - 1 && waveT ? { wave: waveT, n: 36 } : j === 0 ? { tilt } : {}));
            if (kind === 'dress') rings = rings.concat(skirtRings(B.hipY, hemY, 3));
            // the skin of the upper back, where a neckline is wide
            // (it never passes the garment's own outline; the neck's two lines run on down the
            // slope of the shoulders to the neckline)
            if (o.neckline) {
                const sk = [R(neckY + 0.05, B.neck + 0.002, 0.045), R(neckY + 0.022, B.neck + 0.014, 0.047), R(neckY - 0.002, neckA - 0.003, 0.05, { tilt }), R(B.shY, neckA - 0.003, 0.05)];
                Cel.piece(g, { shape: tube(sk), fill: lit(skin), line: false, shade: [[tubeBand(sk, sd, 0.35), shd(skin)]] });
                for (const k of ['l', 'r']) Cel.line(g, sk.slice(0, 3).map((q) => xy(q[k])), { ...pen(), taper: [0.3, 0.05], seed: 'ns' + k });
            }
            // One outline for the body and the sleeves that lie on it: every outline first, twice
            // as heavy, then the paint over them, so only the line round all of it is left.
            const torso = tube(rings), heavy = { closed: true, w: LW * 2, color: INKC };
            Cel.line(g, torso, { ...heavy, seed: 'tp' });
            for (const i of [0, 1]) for (const [ov, part] of armLayer(i)) if (ov && part !== 'fore') Cel.line(g, sleeveOf(i, part).shape, { ...heavy, seed: 'sl' + i + part });
            Cel.piece(g, {
                shape: torso, fill: lit(top), line: false,
                shade: [[tubeBand(rings, sd, 0.3), shd(top)], ...(back && hairFall ? [[between(R(neckY + 0.03, neckA + 0.05, 0.06), R(B.shY - hairFall, B.sh * (hairFall > 0.1 ? 0.98 : 0.8), 0.09)), shd(top)]] : [])],
                inside: o.stripes ? (gg) => stripesOn(gg, 0) : null,
            });
            const bk = back ? -Math.PI / 2 : Math.PI / 2;
            if (o.knit) {         // a T-shirt's neck: a ribbed band lying round the foot of the neck
                const c0 = R(neckY + 0.004, neckA + 0.001, 0.051, { tilt, n: 36 }), c1 = R(neckY - 0.02, neckA + 0.017, 0.06, { tilt, n: 36 });
                Cel.piece(g, { shape: between(c0, c1), fill: lit(col(o.ribCol, top), 0.1), line: fine(), seed: 'rb' });
                if (BIG) for (let j = 1; j < Math.min(c0.near.length, c1.near.length) - 1; j++) Cel.line(g, [xy(c0.near[j]), xy(c1.near[j])], { w: LW * 0.5, color: INKC, taper: [0, 0], tip: 1, seed: 'rt' + j });
            } else if (kind === 'tucked' || kind === 'tee') fold(g, R(neckY - 0.022, neckA + 0.016, 0.058, { tilt }).near.map(xy), 'cl', 0.9);        // the collar's band
            if (kind === 'jacket' && !back) front(rs, bk);
            if (o.collar) {       // a shirt's collar, folded down round the neck
                const c0 = R(neckY + 0.022, neckA - 0.008, 0.05, { tilt }), c1 = R(neckY - 0.028, neckA + 0.024, 0.066, { tilt });
                Cel.piece(g, { shape: between(c0, c1), fill: lit(top, 0.6), line: pen(), seed: 'co' });
                if (BIG) rib(rs, [[B.shY - 0.035, bk - 1.2], [B.shY - 0.07, bk - 0.5], [B.shY - 0.075, bk], [B.shY - 0.07, bk + 0.5], [B.shY - 0.035, bk + 1.2]], 'cy', 0.7);
            }
            if (kind === 'tucked') {      // it gathers into the waistband, and pulls from the arm on the shade side
                for (const [th, l] of [[bk - 1.0, 0.06], [bk - 0.45, 0.045], [bk + 0.2, 0.07], [bk + 0.8, 0.05]]) rib(rs, [[B.waistY + 0.004, th], [B.waistY + l, th + 0.05]], 'tk' + th, 0.85);
                if (BIG) rib(rs, [[B.armY + 0.02, bk + sd * 1.3], [B.armY - 0.07, bk + sd * 0.95], [B.armY - 0.13, bk + sd * 0.8]], 'tx', 0.8);
            }
            if (kind === 'dress') {
                skirtFolds(rings, 'df');
                if (BIG) rib(rs, [[neckY - 0.01, bk], [B.armY, bk], [B.waistY, bk], [B.hipY + 0.03, bk]], 'dz', 0.7);                    // its zip
                rib(rs, [[B.waistY + 0.03, bk - 1.35], [B.waistY + 0.012, bk - 0.9], [B.waistY + 0.02, bk - 0.5]], 'd1', 0.9);           // where it gives at the waist
                rib(rs, [[B.waistY + 0.04, bk + 1.3], [B.waistY + 0.018, bk + 0.85]], 'd2', 0.9);
            } else if (kind === 'blouse' || kind === 'tee') {
                const yb = rs[rs.length - 2][0];
                for (const [th, l] of [[bk - 0.95, 0.045], [bk - 0.3, 0.035], [bk + 0.45, 0.05], [bk + 1.05, 0.04]]) rib(rs, [[yb - 0.012, th], [yb + l, th + 0.04]], 'tb' + th, 0.85);   // it blouses over what holds it
                if (BIG) rib(rs, [[B.armY + 0.01, bk + sd * 1.35], [B.armY - 0.06, bk + sd * 1.0], [B.armY - 0.1, bk + sd * 0.75]], 'ta', 0.8);
            } else if (kind === 'jacket') {
                rib(rs, [[back || !o.lapels ? neckY - 0.02 : B.armY - 0.08, bk], [B.armY - 0.1, bk], [B.waistY, bk], [B.hipY - 0.09, bk]], 'jz', 0.8);                              // the seam down its back (or its front's closing)
                if (BIG && back) rib(rs, [[B.shY - 0.03, bk - 1.25], [B.shY - 0.07, bk - 0.6], [B.shY - 0.08, bk], [B.shY - 0.07, bk + 0.6], [B.shY - 0.03, bk + 1.25]], 'jy', 0.7);
            } else if (BIG && !o.knit) rib(rs, [[B.shY - 0.04, bk - 1.2], [B.shY - 0.075, bk], [B.shY - 0.04, bk + 1.2]], 'ty', 0.7);
            if (o.knit && BIG && back) {
                // soft cloth on a back: it pulls from each armpit towards the blade, hangs from the blades, and creases down the spine's hollow above the belt
                for (const k of [-1, 1]) {
                    rib(rs, [[B.armY - 0.015, bk + k * 1.3], [B.armY + 0.02, bk + k * 0.95], [B.armY + 0.065, bk + k * 0.62]], 'kf' + k, 0.9);
                    rib(rs, [[B.armY - 0.07, bk + k * 1.32], [B.armY - 0.06, bk + k * 1.0], [B.armY - 0.025, bk + k * 0.72]], 'kg' + k, 0.8);
                    rib(rs, [[B.shY - 0.085, bk + k * 0.62], [B.shY - 0.13, bk + k * 0.46], [B.shY - 0.2, bk + k * 0.38]], 'kb' + k, 0.8);
                    rib(rs, [[neckY - 0.034, bk + k * 0.42], [neckY - 0.058, bk + k * 0.5], [neckY - 0.075, bk + k * 0.64]], 'kn' + k, 0.7);
                }
                rib(rs, [[B.waistY + 0.21, bk + 0.05], [B.waistY + 0.13, bk + 0.015], [B.waistY + 0.065, bk - 0.03]], 'ks', 0.8);
            }
            return rs;
        }

        // ---- what goes behind the body: what it carries in front, the halves of the arms that are farther than it
        if (o.leeks) for (const [r0, r1, h] of [[0.1, 0.2, 0.02], [0.14, 0.27, -0.03]]) {     // out of the bag in its arms, past a shoulder
            const a = F.S([K.chest[0] + sd * -r0, B.armY + dy, 0.2]), b = F.S([K.chest[0] + sd * -r1 + (K.lagX ?? 0) * 0.7, B.H + h + dy + 0.012 * (K.lagY ?? 0), 0.22]), w = 0.016 * a[2], nx = (b[1] - a[1]), ny = -(b[0] - a[0]), nl = Math.hypot(nx, ny) || 1;
            const q = (p, u, k) => [lerp(a[0], b[0], u) + (nx / nl) * w * k, lerp(a[1], b[1], u) + (ny / nl) * w * k];
            Cel.piece(g, { shape: [pt(...q(a, 0, -1), 1), pt(...q(a, 0, 1), 1), pt(...q(a, 1, 1.3), 1), pt(...q(a, 0.97, -1.3), 1)], fill: lit(C.leek), line: fine(), seed: 'lk' + r0, shade: [[[q(a, 0, -2), q(a, 0, 2), q(a, 0.45, 2), q(a, 0.5, -2)], lit(C.leekPale)]] });
        }
        if (o.plastic) {        // a shopping bag hanging from the forearm, beside the hip
            const sw = 0.02 * Math.sin(TAU * K.ph * 2), c = [-sd * (B.hip[0] + 0.1) + sw, B.hipY - 0.16 + dy, 0.1], at = (r, u) => xy(F.S([c[0] + r, c[1] + u, c[2]]));
            Cel.piece(g, { shape: [at(-0.035, 0.3), at(0.03, 0.29), at(0.07, 0.17), at(0.1, 0.02), at(0.07, -0.1), at(0, -0.125), at(-0.08, -0.1), at(-0.105, 0.02), at(-0.075, 0.17)], fill: lit(C.plastic), line: pen(), seed: 'pb', shade: [[[at(-0.2, 0.4), at(-0.03, 0.4), at(-0.05, 0.1), at(-0.03, -0.2), at(-0.2, -0.2)].map((p) => [p[0] * 1, p[1]]), shd(C.plastic)], [[at(-0.2, -0.02), at(0.2, -0.035), at(0.2, -0.2), at(-0.2, -0.2)], lit(P.mix(C.plastic, C.rust, 0.3), -0.2)]] });
            fold(g, [at(-0.02, 0.28), at(-0.04, 0.16), at(-0.03, 0.05)], 'pf');
            fold(g, [at(0.02, 0.27), at(0.05, 0.14)], 'pg', 0.8);
        }
        // only: 'head', 'walkman' or both — those alone, on a body drawn by its own file (cast/rikuback.js)
        if (o.only) {
            if (o.only.includes('walkman')) walkman();
            if (o.only.includes('head')) headOf(g, F, B, K, o, { sd, dy, s0, psi: F.view, collar: R(neckY, neckA, 0.05, { tilt }) }).head();
            return;
        }
        armsAt(false);
        // ---- the legs, the far one first; then the clothes in the order they lie on each other
        const hemLine = trousers ? null : skirtRings(B.hipY, hemY, 3).pop().near.map(xy);
        order.forEach((i, j) => leg(i, j === 0));
        const HN = headOf(g, F, B, K, o, { sd, dy, s0, psi: F.view, collar: R(neckY, neckA, 0.05, { tilt }) });
        HN.neck();
        const sunk = stp > 0.3 && back;      // bent right over: the head is beyond the back
        if (sunk) HN.head();
        if (o.tuck) { tops(); bottoms(); } else { bottoms(); tops(); }
        armsAt(true);
        // ---- Riku's things. The headphones round his neck: from behind, only their steel band,
        // lying on the nape and going down over each shoulder to the cups on his chest.
        if (o.phones) {
            const q = { tilt: 0.012, n: 40 }, c0 = R(neckY + 0.034, B.neck + 0.012, 0.06, q), c1 = R(neckY + 0.02, B.neck + 0.014, 0.062, q), cm = R(neckY + 0.025, B.neck + 0.0135, 0.0615, q), steel = P.C('#b9bcc6'), steelDk = P.C('#7c8090');
            Cel.piece(g, { shape: between(c0, c1), fill: lit(steel, 0.4), line: fine(), seed: 'pb', shade: [[between(cm, c1), lit(steelDk, 0)]] });
        }
        // The walkman on his belt, behind his right hip: a box hanging from its clip against the
        // hip, its face out, and the lead from its top, slack, round his side to the front. The
        // same object as the close-up's (cast/walkman.js, the same metres, u towards his front):
        // four keys on its top from back to front, stop, rew, ff and the orange PLAY at the
        // front; the jack at the back end; the cassette standing on end behind a tall window,
        // its label down the front side; a badge and a lamp under the window.
        function walkman() {
            const hr = [[B.waistY + 0.04, B.waist[0] + 0.02, B.waist[1] + 0.02], [B.hipY, B.hip[0] + 0.012, B.hip[1] + 0.014], [B.crotchY, B.hip[0], B.hip[1]]];
            const onB = (y, th, out = 0) => { const [a, b] = rowAt(hr, y), c = ctr(y), cy = Math.cos(c.yaw), sy = Math.sin(c.yaw), r0 = (a + out) * Math.cos(th), f0 = (b + out) * Math.sin(th); return [c.r + r0 * cy - f0 * sy, c.y, c.f + r0 * sy + f0 * cy]; };
            const thW = -Math.PI / 2 + (o.walkmanAt ?? 0.55), yT = B.waistY + 0.004, T0 = onB(yT, thW, 0.006), B0 = onB(yT - 0.112, thW, 0.008), dn = unit(sub(B0, T0));
            const tn0 = sub(onB(yT - 0.05, thW + 0.02), onB(yT - 0.05, thW - 0.02)), tn = unit([tn0[0], 0, tn0[2]]), nr = unit([dn[1] * tn[2] - dn[2] * tn[1], dn[2] * tn[0] - dn[0] * tn[2], dn[0] * tn[1] - dn[1] * tn[0]].map((v) => -v));
            const at = (u, v, w) => add(T0, add(mul(tn, u * 0.044), add(mul(dn, v * 0.112), mul(nr, w * 0.03)))), S2 = (u, v, w = 1) => xy(F.S(at(u, v, w)));
            const box = [];
            for (const u of [-1, 1]) for (const v of [0, 1]) for (const w of [0, 1]) box.push(F.S(at(u, v, w)));
            const wc = C.walkman, face = [S2(-1, 0), S2(1, 0), S2(1, 1), S2(-1, 1)];
            const quad = (u0, v0, u1, v1, w = 1) => [S2(u0, v0, w), S2(u1, v0, w), S2(u1, v1, w), S2(u0, v1, w)], disc = (u0, v0, r) => Cel.ellipse(0, 0, 1, 1, 0, 10).map(([cx, cy]) => S2(u0 + (cx * r) / 0.044, v0 + (cy * r) / 0.112));
            // its keys, standing on its top (PLAY the taller, at the front), and the plug at the back
            for (const [j, [u0, u1]] of [[-0.58, -0.28], [-0.25, 0.045], [0.08, 0.375], [0.41, 0.78]].entries()) Cel.piece(g, { shape: quad(u0, j === 3 ? -0.065 : -0.05, u1, 0.02, 0.62), fill: lit(j === 3 ? C.key : C.trim, 0.3), line: fine(), seed: 'wk' + j });
            Cel.piece(g, { shape: quad(-0.82, -0.085, -0.6, 0.02, 0.5), fill: lit(C.window, 0), line: fine(), seed: 'wj' });
            Cel.piece(g, { shape: P.hull(box).map((q) => [q[0], q[1], 1]), fill: lit(wc, -0.6), line: pen(), seed: 'wb' });
            Cel.piece(g, {
                shape: face.map((q) => [q[0], q[1], 1]), fill: lit(wc, 0.4), line: fine(), seed: 'wf',
                shade: [[[S2(1.2, 1.2), S2(-1.2, 1.2), S2(-1.2, 0.86), S2(0.3, 0.8), S2(0.62, 0.3), S2(0.7, -0.2), S2(1.2, -0.2)], lit(wc, -0.4)]],
                inside: (gg) => {
                    Cel.fill(gg, quad(-1.1, -0.1, 1.1, 0.12), lit(C.trim, 0.5));                         // a brighter band along its top
                    // the cassette's window, tall, the cassette on end behind it as the close-up
                    // shows it at this size: the warm brown of the tape through the smoke, the
                    // label a pale strip down its front side, and the two hubs one above the other
                    // as white points in rings of darker tape (no dark opening with an outline: at
                    // 40 px that reads as a «0»; and two whole discs side by side are two eyes)
                    Cel.piece(gg, { shape: quad(-0.66, 0.17, 0.68, 0.795), fill: lit(C.tape, 0.25), line: fine(), seed: 'ww' });
                    Cel.within(gg, quad(-0.66, 0.17, 0.68, 0.795), (g3) => {
                        Cel.fill(g3, quad(0.24, 0.17, 0.68, 0.795), lit(C.trim, 0.05));
                        Cel.fill(g3, quad(0.42, 0.17, 0.5, 0.795), lit(C.key, -0.2));
                        for (const [v0, r] of [[0.36, 0.0105], [0.6, 0.0075]]) { Cel.fill(g3, disc(-0.2, v0, r), lit(C.tape, -0.3)); Cel.fill(g3, disc(-0.2, v0, 0.0035), lit(C.trim, 0.5)); }
                    });
                    for (const v0 of [0.86, 0.9]) Cel.line(gg, [S2(-0.62, v0), S2(-0.3, v0)], { w: LW * 0.5, color: INKC, taper: [0, 0], tip: 1, seed: 'wg' + v0 });      // the grooves under the window
                    Cel.fill(gg, disc(0.05, 0.88, 0.0042), lit(C.key, 0.3));                              // the badge
                    Cel.fill(gg, disc(0.42, 0.88, 0.002), lit(C.key, 0.6));                               // the lamp
                    Cel.line(gg, [S2(-1, 0.125), S2(1, 0.125)], { w: LW * 0.5, color: INKC, taper: [0, 0], tip: 1, seed: 'wl' });
                },
            });
            // the lead: up from the plug and round his side to the front, where it joins the two from the cups
            const J = at(-0.71, -0.085, 0.5), ctl = [J, add(J, add([0, 0.034, 0], mul(nr, 0.012))), onB(B.waistY + 0.075, thW + 0.04, 0.034), onB(B.waistY + 0.085, thW + 0.22, 0.034), onB(B.waistY + 0.1, thW + 0.55, 0.03), onB(B.waistY + 0.125, thW + 0.9, 0.022), onB(B.waistY + 0.17, thW + 1.25, 0.014), onB(B.waistY + 0.22, thW + 1.6, 0.01)];
            const cr = (p0, p1, p2, p3, u) => p1.map((_, k) => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * u + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * u * u + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * u * u * u));
            const cord = [];
            scan: for (let j = 0; j < ctl.length - 1; j++) for (let k = 0; k < 6; k++) {
                const q = cr(ctl[Math.max(0, j - 1)], ctl[j], ctl[j + 1], ctl[Math.min(ctl.length - 1, j + 2)], k / 6), c = ctr(q[1] - dy), sq = F.S(q);
                if (sq[3] > F.S([c.r, c.y, c.f])[3] + 0.015) break scan;
                cord.push(xy(sq));
            }
            if (cord.length > 2) Cel.line(g, cord, { w: Math.max(LW * 1.2, 0.0042 * s0), color: lit(C.window, 0), taper: [0, 0], tip: 1, seed: 'wc' });
        }
        if (o.walkman) walkman();
        // a bag on a long strap from a shoulder to the hip of the same side
        if (o.bag) {
            const k = o.bag, sw = (K.lagX ?? 0) * 0.9, a = F.S([K.chest[0] + k * (B.sh - 0.055), B.shY + 0.012 + dy + k * (B.sh - 0.055) * (K.listC ?? 0), K.chest[1] - 0.03]), b = F.S([K.pel[0] + k * (B.hip[0] - 0.03) + sw, B.hipY + 0.07 + dy + 0.014 * (K.lagY ?? 0), -B.hip[1] * 0.7]), w = 0.013 * s0, bc = col(o.bagCol, 'white');
            Cel.piece(g, { shape: [[a[0] - w, a[1], 1], [a[0] + w, a[1], 1], [b[0] + w, b[1], 1], [b[0] - w, b[1], 1]], fill: lit(bc), line: fine(), seed: 'bs' });
            const q = (r, u) => [b[0] + r * s0, b[1] - u * s0];
            Cel.piece(g, { shape: [q(-0.075, 0.012), q(0.07, 0.02), q(0.085, -0.05), q(0.08, -0.13), q(0.0, -0.15), q(-0.08, -0.135), q(-0.09, -0.05)], fill: lit(bc), line: pen(), seed: 'bg', shade: [[[q(-0.12, -0.085), q(0.12, -0.075), q(0.12, -0.2), q(-0.12, -0.2)], shd(bc)]] });
            fold(g, [q(-0.08, -0.04), q(0, -0.055), q(0.08, -0.035)], 'bf', 0.9);
        }
        // a hand in a front pocket: the trousers' cloth over it, the pocket's mouth
        for (const i of [0, 1]) if (mode(i) === 'pocket' && foreOver(i) && trousers) {
            const a = arms[i], e = F.S(a.e), w = F.S(a.w), dl = Math.hypot(w[0] - e[0], w[1] - e[1]) || 1, dx = (w[0] - e[0]) / dl, dyy = (w[1] - e[1]) / dl, u = w[2], q = (al, ac) => [w[0] + dx * al * u - dyy * ac * u, w[1] + dyy * al * u + dx * ac * u];
            if (seat) Cel.within(g, seat, (gg) => {
                Cel.piece(gg, { shape: [q(-0.035, -0.07), q(-0.02, 0.07), q(0.14, 0.09), q(0.15, -0.08)], fill: lit(tro), line: false });
                fold(gg, [q(-0.05, -0.075), q(-0.022, 0), q(-0.03, 0.078)], 'po' + i);
                if (BIG) { fold(gg, [q(-0.01, 0.03), q(0.05, 0.05)], 'pp' + i, 0.8); fold(gg, [q(-0.005, -0.03), q(0.06, -0.05)], 'pq' + i, 0.8); }
            });
        }

        // ---- the neck, the head
        if (!sunk) HN.head();
    }

    // The head: from behind hair is nearly all of it; turned, the cheek and the ear show;
    // from the front a face of the genre's crowd: two dark eyes low in it, a tick, a line.
    // Returns its two halves: neck() goes under the collar when the body's back is to us,
    // head() over everything.
    function headOf(g, F, B, K, o, { sd, dy, s0, psi, collar }) {
        const up = o.up ?? 0, yaw = psi - (K.still ? K.yawC ?? 0 : 0) + (o.turn ?? 0), bow = (o.bow ?? 0) * (1 - up) - (o.lift ?? 0.18) * up;
        const an = Math.atan2(Math.sin(yaw), Math.cos(yaw)), aa = Math.abs(an), view = aa < 0.5 ? 'back' : aa < 1.12 ? 'lost' : aa < 2.2 ? 'side' : 'front', away = view === 'lost' || view === 'side', mir = away && an < 0 ? -1 : 1;
        const hair = paint(o.hairCol ?? 'hair'), skin = paint(o.skin ?? 'skin'), style = o.hair ?? 'bob', soft = o.soft ?? !/boy|man/.test(o.build ?? 'woman');
        const stp = K.stoop ?? 0, hN = B.neckY - 0.05 - B.waistY, nb = [K.chest[0], B.waistY + hN * Math.cos(stp) + dy, K.chest[1] - 0.005 + hN * Math.sin(stp)];
        if (away) {
            // Everything in the drawing's own frame, its collar on the body's. A bow is the
            // neck's (the whole drawing turns on the collar, as the reference's bowed head was
            // traced); lifting the face is the head's, on the top of the neck.
            const V = view === 'side' ? SIDE : L34, bob = style === 'bob' || style === 'curly';
            const base = F.S(add(nb, [0, 0.05, 0])), hs = base[2] * B.head, full = bow * (view === 'side' ? 1 : BOW34 / 0.45), r1 = (Math.max(full, 0) + 0.25 * Math.min(full, 0)) * mir, r2 = 0.75 * Math.min(full, 0) * mir;
            const c1 = Math.cos(r1), s1 = Math.sin(r1), c2 = Math.cos(r2), s2 = Math.sin(r2), pv = [(V.pivot[0] - COLLAR34[0]) * mir, -(V.pivot[1] - COLLAR34[1])];
            const put = (X, Y, k) => pt(base[0] + (X * c1 - Y * s1) * hs, base[1] + (X * s1 + Y * c1) * hs, k);
            const NK = (pts) => pts.map(([hx, hy, k]) => put((hx - COLLAR34[0]) * mir, -(hy - COLLAR34[1]), k));                                  // what goes with the neck
            const HD = (pts) => pts.map(([hx, hy, k]) => { const X = (hx - COLLAR34[0]) * mir - pv[0], Y = -(hy - COLLAR34[1]) - pv[1]; return put(pv[0] + X * c2 - Y * s2, pv[1] + X * s2 + Y * c2, k); });
            const shade = view === 'side' ? SIDE.shade : bob ? L34.bobShade : L34.shade;
            // The neck's top goes with the head, its foot stays inside the collar, which is the
            // body's: a bowed head stretches the nape, it never swings the neck out of the shirt.
            const neck = () => {
                const c = collar.c, [nF, tF] = mir < 0 ? [collar.r, collar.l] : [collar.l, collar.r], drop = 0.014 * c[2];
                const foot = (q, k) => pt(lerp(q[0], c[0], k), lerp(q[1], c[1], k) + drop, 1);
                const half = (q) => { const a = HD([q])[0], b = NK([q])[0]; return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
                const nape = [HD([V.nape[0]])[0], half(V.nape[1]), foot(nF, 0.1)], thr = [HD([V.throat[0]])[0], half(V.throat[1]), foot(tF, 0.22)];
                Cel.piece(g, { shape: [pt(nape[0][0], nape[0][1], 1), nape[1], nape[2], pt(c[0], c[1] + 2.5 * drop, 1), thr[2], thr[1], pt(thr[0][0], thr[0][1], 1), ...HD([view === 'side' ? SIDE.under : L34.under[1]])], fill: lit(skin), line: false, shade: [[HD(shade), shd(skin)]] });
                Cel.line(g, nape, { ...pen(), seed: 'nn' }); Cel.line(g, thr, { ...pen(), seed: 'nt' });
            };
            const head = view === 'side' ? () => {
                const face = soft ? SIDE.faceF : SIDE.face;
                Cel.piece(g, { shape: HD(face), fill: lit(skin), line: false });
                Cel.line(g, HD(face.slice(...SIDE.line)), { ...pen(), seed: 'pf' });
                if (!bob) {
                    Cel.piece(g, { shape: HD(SIDE.ear), fill: lit(skin), line: pen(), seed: 'e5' });
                    SIDE.earIn.forEach((q, i) => fold(g, HD(q), 'e6' + i, 0.9));
                }
                fold(g, HD(soft ? SIDE.mouthF : SIDE.mouth), 'mo', 1.1);
                eyeOf(g, HD, hs, soft ? SIDE.eyeF : SIDE.eye, o.blink ?? 0, shd(hair));
                Cel.piece(g, { shape: HD(bob ? SIDE.bob : SIDE.hair), fill: lit(hair, 0.1), line: pen(), seed: 'h5', shade: bob ? [] : [[HD(SIDE.hairShade), shd(hair)]] });
            } : () => {
                Cel.piece(g, { shape: [...HD(L34.cheek), ...HD(L34.under)], fill: lit(skin), line: false, shade: [[HD(shade), shd(skin)]] });
                Cel.line(g, HD(L34.cheek), { ...pen(), seed: 'ck' });
                if (!bob) {      // the ear under the hair's edge, its fold; the jaw from under its lobe
                    Cel.piece(g, { shape: HD(L34.ear), fill: lit(skin), line: pen(), seed: 'e3' });
                    fold(g, HD(L34.earIn), 'e4', 0.9);
                    fold(g, HD(L34.jaw), 'jw', 0.9);
                }
                if (soft && aa > 0.52) for (const q of L34.lashes) Cel.line(g, HD(q), { w: LW * 1.2, color: INKC, taper: [0, 0.5], tip: 0.3, seed: 'll' + q[0][1] });
                if (style === 'riku') tousled(g, HD, RIKU.lost, hair, o);
                else Cel.piece(g, { shape: HD(bob ? L34.bob : L34.hair), fill: lit(hair, 0.1), line: pen(), seed: 'h3', shade: bob ? [] : [[HD(L34.hairShade), shd(hair)]] });
            };
            return { neck, head };
        }
        const hc = F.S(add(K.head, [0, -0.045 * Math.abs(bow), view === 'front' ? 0 : 0.05 * bow])), hs = hc[2] * B.head, roll = (K.drop ?? 0) * -1.5 + (o.tilt ?? 0), cr = Math.cos(roll), sr = Math.sin(roll), sq = view === 'back' ? 1 - 0.1 * Math.abs(bow) : 1;
        if (o.tilt) { hc[0] += 0.45 * hs * Math.sin(o.tilt); hc[1] += 0.45 * hs * (1 - Math.cos(o.tilt)); }      // o.tilt (rad): the head leans to screen right, on the top of the neck
        const HD = (pts) => pts.map(([hx, hy, k]) => { const X = hx * mir * hs, Y = -hy * hs * sq; return pt(hc[0] + X * cr - Y * sr, hc[1] + X * sr + Y * cr, k); });
        // the neck, from inside the collar into the head; it widens into the shoulders
        const neck = () => {
            const nt = add(K.head, [0, -0.2 * B.head, 0]), st = [[F.S(nb), B.neck * 1.7, B.neck * 1.7], [F.S(mix3(nb, nt, 0.26)), B.neck * 1.2, B.neck * 1.2], [F.S(mix3(nb, nt, 0.55)), B.neck, B.neck], [F.S(nt), B.neck * 1.05, B.neck * 1.05]], ch = chain(st);
            Cel.piece(g, { shape: closed(ch), fill: lit(skin), line: false, shade: [[band(ch, sd, 0.45), shd(skin)], [[...ch.L.slice(2).map(xy), ...ch.R.slice(2).map(xy).reverse()], shd(skin)]] });
            Cel.line(g, ch.L.slice(0, 3), { ...pen(), seed: 'nl' }); Cel.line(g, ch.R.slice(0, 3), { ...pen(), seed: 'nr' });
        };
        return { neck, head: () => face() };
        function face() {
        const w = B.headW / 2 / B.head;
        if (view === 'front') {
            for (const k of [-1, 1]) Cel.piece(g, { shape: HD(Cel.ellipse(k * (w + 0.015), -0.06, 0.05, 0.085, k * 0.15, 8)), fill: lit(skin), line: pen(), seed: 'er' + k });
            Cel.piece(g, { shape: HD(FACE), fill: lit(skin), line: pen(), seed: 'fc', shade: [[HD([[sd * 0.5, 0.5], [sd * 0.19, 0.5], [sd * 0.24, 0], [sd * 0.16, -0.3], [sd * 0.02, -0.6], [sd * 0.5, -0.6]]), shd(skin)]] });
            Cel.piece(g, { shape: HD(HAIR.front), fill: lit(hair, 0.1), line: pen(), seed: 'hf' });
            if (hs > 9) for (const k of [-1, 1]) Cel.piece(g, { shape: HD(Cel.ellipse(k * 0.16, -0.085, 0.042, 0.062, 0, 8)), fill: INKC, line: false });
            if (hs > 26) {
                for (const k of [-1, 1]) { Cel.line(g, HD([[k * 0.09, -0.012], [k * 0.165, -0.004], [k * 0.225, -0.03]]), { ...pen(1.1), seed: 'ld' + k }); fold(g, HD([[k * 0.085, 0.07], [k * 0.16, 0.085], [k * 0.235, 0.06]]), 'br' + k); }
                fold(g, HD([[0.012, -0.2], [0.03, -0.245], [0.005, -0.25]]), 'ns', 0.9);
                fold(g, HD([[-0.055, -0.345], [0, -0.355], [0.055, -0.342]]), 'mo', 0.9);
            }
            return;
        }
        if (style === 'short' || style === 'thick' || style === 'cap' || style === 'bun' || style === 'pony') for (const k of [-1, 1]) Cel.piece(g, { shape: HD(Cel.ellipse(k * (w + 0.035), -0.1, 0.045, 0.085, k * 0.2, 8)), fill: lit(skin, k === sd ? -0.9 : 0.3), line: pen(), seed: 'eb' + k });
        // hair that hangs follows the walk late: its ends lift as the body falls, and swing to the side
        const sw = ((K.lagX ?? 0) / B.head) * 0.45, lift = 0.045 * (K.lagY ?? 0), hang = style === 'curly' ? 1.4 : style === 'bob' ? 1 : 0;
        const loose = (pts) => (hang ? pts.map(([hx, hy, k]) => { const u = clamp((-hy - 0.1) / 0.5) * hang; return pt(hx + sw * 1.4 * u, hy + lift * u, k); }) : pts);
        if (style === 'riku') { tousled(g, HD, RIKU.back, hair, o); return; }
        const shape = HD(loose(style === 'pony' || style === 'bun' ? HAIR.cap : HAIR[style] ?? HAIR.bob));
        Cel.piece(g, { shape, fill: lit(hair, 0.1), line: pen(), seed: 'hr', shade: sheen(HD, hair) });
        if (style === 'pony' || style === 'bun') {
            if (BIG) for (const [x0, y0] of [[-0.3, 0.3], [-0.12, 0.45], [0.12, 0.45], [0.3, 0.3], [-0.3, -0.05], [0.3, -0.05]]) fold(g, HD([[x0, y0], [x0 * 0.45, lerp(y0, style === 'pony' ? -0.3 : 0.1, 0.6)]]), 'hp' + x0 + y0, 0.8);    // drawn back to where it is tied
            if (style === 'pony') {      // tied at the nape: it hangs down the back and swings with the walk
                Cel.piece(g, { shape: HD([[-0.07, -0.36], [0.07, -0.36], [0.125 + sw * 0.4, -0.54], [0.155 + sw, -0.8], [0.125 + sw * 1.5, -1.02], [0.05 + sw * 1.8, -1.16, 1], [-0.02 + sw * 1.7, -1.03], [-0.085 + sw * 1.6, -1.11, 1], [-0.135 + sw * 1.2, -0.85], [-0.13 + sw * 0.5, -0.56]]), fill: lit(hair, 0.1), line: pen(), seed: 'pt', shade: [[HD([[-0.3, -0.3], [-0.02, -0.3], [-0.02 + sw * 1.5, -1.2], [-0.3, -1.2]].map(([a, b]) => [a * -sd, b])), shd(hair)]] });
                if (BIG) fold(g, HD([[0.03, -0.5], [0.05 + sw, -0.78], [0.03 + sw * 1.5, -0.98]]), 'pu', 0.8);
                Cel.piece(g, { shape: HD(Cel.ellipse(0, -0.37, 0.1, 0.045, 0, 10)), fill: lit(paint(o.tie ?? 'red')), line: fine(), seed: 'sc' });
            }
            else Cel.piece(g, { shape: HD(Cel.ellipse(0, -0.02, 0.17, 0.155, 0, 12)), fill: lit(hair, 0.3), line: pen(), seed: 'bn', shade: [[HD([[sd * 0.3, 0.2], [sd * 0.05, 0.2], [sd * 0.08, -0.3], [sd * 0.3, -0.3]]), shd(hair)]] });
        }
        }
    }
    // Hair with a design of its own (RIKU): o.hairDark, o.hairLight, o.hairLine are its paints.
    function tousled(g, HD, T, hair, o) {
        const dark = o.hairDark ? lit(paint(o.hairDark), 0) : shd(hair), light = o.hairLight ? lit(paint(o.hairLight), 0.4) : lit(P.mix(hair, C.lilac, 0.22), 0.5), ln = o.hairLine ? lit(paint(o.hairLine), 0) : INKC;
        Cel.piece(g, { shape: HD(T.shape), fill: lit(hair, 0.1), line: pen(), seed: 'hk', shade: [[HD(T.shade), dark]], inside: (gg) => { if (BIG) for (const q of T.lights) Cel.fill(gg, HD(q), light); } });
        if (BIG) T.lines.forEach((q, i) => Cel.line(g, HD(q), { w: LW * 0.75, color: ln, taper: [0.25, 0.45], tip: 0.15, seed: 'hl' + i }));
    }
    // An eye of the film's heads at a crowd's size, in profile (E in the head's units, its lids
    // from the front of the eye to its outer corner): the white, a tall dark iris against the
    // front with one light in it, the upper lash the heaviest line of the face, lashes at the
    // corner (a girl's), the brow. shut 0…1: the lid comes down.
    const LASH = (u) => 0.3 + 0.7 * smooth(0.08, 0.34, u), BROW = (u) => 0.55 + 0.45 * smooth(0, 0.3, u) - 0.6 * smooth(0.55, 1, u);
    function eyeOf(g, HD, hs, E, shut, browCol) {
        const upper = shut > 0 ? Cel.mix(E.upper, E.shut, clamp(shut)) : E.upper, big = hs > 48;
        if (shut < 0.85) {
            const hole = [...upper.map(([x, y]) => [x, y]), ...E.lower.slice(1, -1).reverse().map(([x, y]) => [x, y])];
            hole[0].push(1); hole[upper.length - 1].push(1);
            const H = HD(hole), [ix, iy, rx, ry] = E.iris, [lx, ly, lrx, lry] = E.light;
            Cel.fill(g, H, lit(C.eyeWhite, 0.5));
            Cel.within(g, H, (gg) => {
                Cel.fill(gg, HD(Cel.ellipse(ix, iy, rx, ry, 0, 14)), lit(big ? C.iris : C.irisDark, 0));
                if (big) {
                    Cel.fill(gg, HD(Cel.ellipse(ix, iy + ry * 0.55, rx * 1.3, ry * 0.85, 0, 12)), lit(C.irisDark, 0));     // dark from the top, under the lid
                    Cel.fill(gg, HD(Cel.ellipse(ix, iy - ry * 0.05, rx * 0.5, ry * 0.45, 0, 10)), lit(C.pupil, 0));
                }
                Cel.fill(gg, HD(Cel.ellipse(lx, ly, lrx * (big ? 1 : 1.25), lry * (big ? 1 : 1.25), 0, 8)), lit(C.eyeWhite, 1));
            });
            if (big) fold(g, HD(E.under), 'eu', 0.85);
        }
        Cel.line(g, HD(upper), { w: Math.max(LW * 1.5, 0.027 * hs), color: INKC, profile: LASH, taper: [0.1, 0.1], tip: 0.4, press: 0.04, seed: 'la' });
        if (shut < 0.5) E.flicks.forEach((q, i) => Cel.line(g, HD(q), { w: Math.max(LW, 0.014 * hs), color: INKC, taper: [0, 0.5], tip: 0.25, seed: 'fk' + i }));
        Cel.line(g, HD(Cel.move(E.brow, 0, shut > 0 ? -0.012 * shut : 0)), { w: Math.max(LW * 1.15, E.browW * hs), color: browCol, profile: BROW, taper: [0.1, 0.3], tip: 0.3, press: 0.04, seed: 'bw' });
    }
    // hair's one light: a band across the crown, its lower edge in points
    const sheen = (HD, hair) => (HUGE ? [[HD([[-0.3, 0.3], [-0.15, 0.37], [0, 0.39], [0.15, 0.37], [0.3, 0.3], [0.25, 0.25, 1], [0.17, 0.31, 1], [0.08, 0.26, 1], [0, 0.32, 1], [-0.08, 0.26, 1], [-0.17, 0.31, 1], [-0.25, 0.25, 1]]), lit(P.mix(hair, C.lilac, 0.22), 0.5)]] : []);

    // ------------------------------------------------------------------ the cast
    const CAST = {
        // a boy at a stall, his hands in his pockets, his head bowed to what he is looking at
        boy: { build: 'boy', legs: 'trousers', trousers: 'jeans', seam: true, belt: true, wear: 'tucked', tuck: true, top: 'olive', loose: 0.02, sleeve: 'short', sleeveLen: 0.8, fit: 1.14, arms: 'pocket', hair: 'thick', shoe: 'sneaker', bow: 0.4, on: -1 },
        // a girl beside him: a striped top that blouses, wide shorts, a bag on a long strap, sandals
        girl: { build: 'girl', wear: 'blouse', top: 'cream', stripes: 'pink', neckline: 0.085, neckDrop: 0.02, sleeve: 'cap', puff: true, skirt: 'stone', shorts: true, hem: 0.62, flare: 0.12, pleat: 0.012, arms: 'front', bag: 1, hair: 'bob', shoe: 'sandal', on: 1 },
        // a woman going home with the shopping in her arms: leeks over her shoulder
        shopper: { build: 'woman', wear: 'dress', top: 'mustard', sleeve: 'cap', hem: 0.47, flare: 0.2, arms: 'front', leeks: true, hair: 'curly', shoe: 'flat', shoeCol: 'white' },
        // a woman in a blouse and a skirt, her bag on her shoulder, a hand at its strap
        clerk: { build: 'woman', wear: 'blouse', collar: true, top: 'cream', sleeve: 'short', skirt: 'navy', hem: 0.5, flare: 0.1, pleat: 0.02, arms: ['front', 'strap'], bag: 1, bagCol: 'leather', hair: 'pony', shoe: 'flat', shoeCol: 'shoeDark', soleCol: 'shoeDark' },
        // a schoolgirl: sailor-less, a cardigan and a pleated skirt, white socks
        student: { build: 'girl', wear: 'tee', top: 'sage', sleeve: 'long', skirt: 'navy', hem: 0.56, flare: 0.22, pleat: 0.045, pleats: 9, arms: 'front', hair: 'bob', socks: true, shoe: 'loafer', shoeCol: 'shoe', soleCol: 'shoeDark' },
        // an old woman, bent, her bag held in front of her, small steps
        granny: { build: 'granny', wear: 'tee', top: 'lilac', loose: 0.03, sleeve: 'long', skirt: 'navy', hem: 0.36, flare: 0.08, pleat: 0.015, arms: 'front', hair: 'bun', hairCol: 'grey', legCol: 'sand', shoe: 'flat', shoeCol: 'shoeDark', soleCol: 'shoeDark', stoop: 0.42, stride: 0.75 },
        // a schoolboy in his uniform
        schoolboy: { build: 'boy', legs: 'trousers', trousers: 'gakuran', wear: 'jacket', top: 'gakuran', sleeve: 'long', arms: 'swing', hair: 'short', shoe: 'loafer', shoeCol: 'shoeDark', soleCol: 'shoeDark', taper: 0.92 },
        // a man from the office, his briefcase in his hand
        salaryman: { build: 'man', legs: 'trousers', trousers: 'suit', wear: 'jacket', lapels: true, top: 'suit', sleeve: 'long', arms: ['swing', 'carry'], case: true, hair: 'short', shoe: 'loafer', shoeCol: 'shoeDark', soleCol: 'shoeDark', taper: 0.9 },
        // the old stationer closing his shop for the last time (intro B, bar 30): a beige cardigan
        // over a shirt, grey slacks, sandals, white hair cut short, a stoop; his arms are solved
        // outside (armAt) on the hooked pole he pulls the shutter down by, and his hands are the
        // shot's own (Hand3's grip round the pole)
        stationer: { build: 'man', legs: 'trousers', trousers: '#77726f', wear: 'jacket', top: 'sand', sleeve: 'long', loose: 0.03, hair: 'short', hairCol: 'grey', shoe: 'sandal', shoeCol: 'sandal', soleCol: 'shoeDark', taper: 0.95, stoop: 0.12 },
        // a mother going home the other way, her shopping bag on her arm
        mother: { build: 'woman', wear: 'blouse', collar: true, top: 'sage', sleeve: 'short', skirt: 'navy', hem: 0.45, flare: 0.12, pleat: 0.02, arms: ['swing', 'front'], bag: 1, bagCol: 'canvas', hair: 'pony', shoe: 'flat', shoeCol: 'shoe', soleCol: 'shoeDark' },
        // her girl, licking an ice lolly: its stick in her right fist at her mouth (armAt, Hand3's grip)
        child: { build: 'child', wear: 'dress', top: 'pink', sleeve: 'cap', hem: 0.36, flare: 0.22, arms: 'swing', hair: 'bob', socks: true, shoe: 'sandal', shoeCol: 'rust', stride: 0.6 },
    };
    // Riku, the film's boy, as the video shop shows him: from behind. His paints are his
    // close-up's (cast/riku.js), which are already the paints and not what they land on.
    CAST.riku = {
        build: 'riku', skin: P.C(Riku.C.skin), hair: 'riku', hairCol: P.C(Riku.C.hair), hairDark: P.C(Riku.C.hairDark), hairLight: P.C(Riku.C.hairLight), hairLine: P.C(Riku.C.hairLine),
        wear: 'tucked', tuck: true, knit: true, top: P.C(Riku.C.shirt), ribCol: P.C(Riku.C.rib), loose: 0.018, sleeve: 'short', sleeveLen: 0.62,
        legs: 'trousers', trousers: '#a9bdd4', seam: true, belt: true, fit: 1.1, shoe: 'sneaker',
        arms: ['pocket', 'shelf'], reach: [0.0, -0.08, 0.26], elbow: 1.6, phones: true, walkman: true, on: 1,
    };
    // What the two at the wagon do when the avenue lights up, as the options of its three
    // drawings (k: 0, a half, 1). He reads, his face to the books (we see it in profile, the
    // lids low), and lifts it to the lamps, his eyes shut on the way. She has her back to us
    // and turns to the neon behind her: her head first, her eyes shut, then her chest.
    const ACT = {
        boy: (k) => ({ up: k, turn: -0.25 - 0.35 * k, blink: k >= 1 ? 0 : k > 0 ? 1 : 0.55 }),
        girl: (k) => (k ? { torso: 0.3 + 0.4 * k, turn: 0.95 + 0.4 * k, up: 0.6 * k, blink: k < 1 ? 1 : 0 } : {}),
    };
    // ------------------------------------------------------------------ the cat
    // Its head from behind, in its own units (x to screen right, y up): the skull's outline
    // from its top round by screen right (the points of fur at the cheek are sharp), an ear
    // (the one on screen right: outer foot, outer side, tip, inner side, inner foot); and the
    // same head turned to screen left, point for point.
    const CAT = {
        skull: [[0, 0.52], [0.26, 0.48], [0.46, 0.33], [0.57, 0.1], [0.6, -0.08], [0.69, -0.2, 1], [0.58, -0.22], [0.62, -0.32, 1], [0.46, -0.39], [0.26, -0.47], [0, -0.5], [-0.26, -0.47], [-0.46, -0.39], [-0.62, -0.32, 1], [-0.58, -0.22], [-0.69, -0.2, 1], [-0.6, -0.08], [-0.57, 0.1], [-0.46, 0.33], [-0.26, 0.48]],
        left: [[-0.1, 0.52], [0.18, 0.5], [0.4, 0.38], [0.53, 0.17], [0.57, -0.03], [0.585, -0.15], [0.56, -0.25], [0.5, -0.33], [0.38, -0.4], [0.18, -0.47], [-0.06, -0.5], [-0.3, -0.48], [-0.5, -0.44], [-0.72, -0.36, 1], [-0.76, -0.24], [-0.68, -0.13, 1], [-0.66, 0.0], [-0.63, 0.16], [-0.52, 0.36], [-0.32, 0.49]],
        ear: [[0.6, 0.1], [0.61, 0.5], [0.5, 0.96], [0.27, 0.62], [0.08, 0.4]],
        // turned to screen left: the ear on screen right (it comes round to the middle), the one on screen left (it narrows)
        earLeft: { 1: [[0.5, 0.2], [0.49, 0.56], [0.34, 0.99], [0.12, 0.66], [-0.02, 0.45]], '-1': [[-0.66, 0.1], [-0.71, 0.5], [-0.67, 0.92], [-0.52, 0.62], [-0.4, 0.42]] },
    };
    // A tabby sitting on the paving, its back to us. Its body is a pear standing on the
    // floor: rings round an axis, the lowest of them ON the floor (its near half is the line
    // the cat meets the paving with, so it cannot float), the floor dark under it, its tail
    // lying on the paving round to its side, its head on top with the ears.
    function cat(g, cam, x, z, L, o = {}) {
        const psi = o.psi ?? 0, F = frame(cam, x, z, psi), s0 = F.S([0, 0, 0])[2], sd = o.shade ?? -1, up = o.up ?? 0, tl = o.tail ?? 0, er = o.ear ?? 0, k = o.size ?? 1, side = o.side ?? 1, back = Math.cos(F.view) > 0;
        begin(L, 1.05 * s0);
        BIG = s0 > 60;
        // coat: 'tabby' (bands across its back), or 'calico' (white, with a red patch and a black one: a shop's cat); look (−1…1): its head turned to screen left or right
        const calico = o.coat === 'calico', look = o.look ?? 0, red = paint(o.furRed ?? 'furRed');
        const fur = paint(o.fur ?? (calico ? 'furWhite' : 'fur')), dk = paint(o.furDark ?? (calico ? 'furBlack' : 'furDark')), u = s0 * k;
        // [height, across, deep, forward]: neck, shoulders, back, belly, haunches, the floor
        const headY = 0.382 + 0.022 * up;
        const rows = [[headY - 0.04, 0.048, 0.052, 0.052], [0.27, 0.075, 0.078, 0.04], [0.19, 0.096, 0.1, 0.022], [0.11, 0.109, 0.12, 0.006], [0.045, 0.118, 0.134, 0], [0, 0.106, 0.124, 0]].map((r) => r.map((v) => v * k));
        const rings = rows.map(([y, a, b, f]) => ring(F, [0, y, f], a, b, { n: 28 }));
        const rowAt = (y) => { let i = 0; while (i < rows.length - 2 && rows[i + 1][0] > y) i++; const t = clamp((rows[i][0] - y) / (rows[i][0] - rows[i + 1][0] || 1)); return rows[i].map((v, j) => lerp(v, rows[i + 1][j], t)); };
        const at = (y, th) => { const [, a, b, f] = rowAt(y * k); return F.S([a * Math.cos(th), y * k, f + b * Math.sin(th)]); };
        const bk = -Math.PI / 2, cz = F.S([0, 0.15 * k, 0])[3];
        const on = (pts, seed, m = 1) => { const q = pts.map(([y, th]) => at(y, th)); if (q.every((p) => p[3] < cz + 0.02 * k)) fold(g, q.map(xy), seed, m); };
        // the floor under it
        const dark = (c, a, b, al) => { g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = al; Cel.fill(g, ring(F, c, a, b, { n: 18 }).pts.map(xy), FLOOR); g.restore(); };
        dark([0.03 * sd * k, 0.002, -0.01 * k], 0.19 * k, 0.185 * k, 0.4);
        dark([0, 0.002, 0], 0.122 * k, 0.142 * k, 0.32);
        // the tail: on the floor from under its back, round to its side; its tip lifts and curls
        const tp = [[0, 0.03, -0.112], [0.075, 0.026, -0.158], [0.15, 0.024, -0.15], [0.205, 0.023, -0.092], [0.228, 0.023 + 0.01 * tl, -0.015 + 0.025 * tl], [0.215 - 0.025 * tl, 0.027 + 0.05 * tl, 0.055 + 0.04 * tl]].map(([a, b, c]) => [a * side * k, b * k, c * k]);
        const tw = [0.023, 0.024, 0.0235, 0.0225, 0.021, 0.0175];
        const tail = () => {
            const ch = chain(tp.map((p, i) => [F.S(p), tw[i] * k, tw[i] * k])), sh = chain(tp.map((p, i) => [F.S([p[0], 0.002, p[2]]), tw[i] * k * 1.5, tw[i] * k * 1.5]));
            g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.36; Cel.fill(g, closed(sh, { bulge: 0.02 * u }), FLOOR); g.restore();
            Cel.piece(g, {
                shape: closed(ch, { bulge: 0.02 * u }), fill: lit(calico ? dk : fur), line: pen(), seed: 'ct', shade: [[band(ch, 1, 0.4).map(([px, py]) => [px, py]), shd(calico ? dk : fur)]],
                inside: (gg) => { if (calico) { Cel.fill(gg, [ch.L[2], ch.R[2], ch.R[3], ch.L[3]], lit(red, 0)); return; } for (const j of [1, 2, 3, 4]) Cel.line(gg, [ch.L[j], ch.R[j]], { w: 0.017 * u, color: lit(dk, 0), taper: [0, 0], tip: 1, seed: 'tr' + j }); Cel.fill(gg, [ch.L[5], ch.R[5], [ch.R[5][0] + (ch.R[5][0] - ch.R[4][0]) * 2, ch.R[5][1] + (ch.R[5][1] - ch.R[4][1]) * 2], [ch.L[5][0] + (ch.L[5][0] - ch.L[4][0]) * 2, ch.L[5][1] + (ch.L[5][1] - ch.L[4][1]) * 2]], lit(dk, 0)); },
            });
        };
        const tailNear = tp.reduce((q, p) => q + F.W(p)[2], 0) / tp.length < F.W([0, 0, 0])[2];
        const body = () => {
            Cel.piece(g, {
                shape: tube(rings), fill: lit(fur), line: false, shade: [[tubeBand(rings, sd, 0.3), shd(fur)]],
                // a tabby's bands across its back, each the near half of a ring, thinning to its ends
                inside: (gg) => { if (calico) {       // two patches lying on its back, each with an uneven edge
                    const patch = (pts, c) => Cel.fill(gg, pts.map(([y, th]) => xy(at(y, th))), c);
                    patch([[0.3, bk - 1.3], [0.3, bk - 0.2], [0.25, bk + 0.12], [0.2, bk - 0.05], [0.165, bk + 0.1], [0.13, bk - 0.3], [0.15, bk - 0.75], [0.12, bk - 1.3]], lit(red, 0.2));
                    patch([[0.17, bk + 0.38], [0.185, bk + 0.8], [0.16, bk + 1.4], [0.06, bk + 1.4], [0.045, bk + 0.75], [0.08, bk + 0.5], [0.1, bk + 0.3]], lit(dk, 0.2));
                    return;
                } for (const [y, w] of [[0.268, 0.013], [0.222, 0.016], [0.172, 0.018], [0.118, 0.018], [0.064, 0.015]]) { const [, a, b, f] = rowAt(y * k), nr = ring(F, [0, y * k, f], a * 1.01, b * 1.01, { n: 28 }).near, n = nr.length, i0 = Math.round(n * 0.2), i1 = Math.round(n * 0.8); Cel.line(gg, nr.slice(i0, i1).map((p, i, q) => [p[0], p[1] + 0.018 * u * Math.abs(i / (q.length - 1) - 0.5) * 2]), { w: w * u, color: lit(dk, 0), taper: [1, 1], seed: 'cs' + y }); } },
            });
            Cel.line(g, [...rings.map((q) => xy(q.l)), ...rings[rings.length - 1].near.slice(1, -1).map(xy), ...rings.map((q) => xy(q.r)).reverse()], { ...pen(), seed: 'cb' });      // its sides and the line it meets the floor with
            // the haunches: the thighs folded at its sides
            for (const m of [-1, 1]) on([[0.135, bk + m * 1.32], [0.115, bk + m * 0.92], [0.06, bk + m * 0.66], [0.004, bk + m * 0.72]], 'ch' + m);
            if (BIG) on([[0.02, bk - 0.25], [0.03, bk], [0.02, bk + 0.25]], 'cu', 0.8);
        };
        const head = () => {
            const hc = F.S([0, headY * k, 0.056 * k]), hs = hc[2] * 0.15 * k, HD = (pts) => pts.map(([hx, hy, c]) => pt(hc[0] + hx * hs, hc[1] - hy * hs, c));
            const earOf = (m) => (calico ? (m < 0 ? red : dk) : P.mix(fur, dk, 0.55));
            // Two drawings of it, and what lies between them: from straight behind (a round
            // skull, a tuft of fur at each cheek, the backs of both ears), and turned to screen
            // left (the skull goes that way, the brow and the muzzle come out past the cheek,
            // the ear of that side narrows to its edge and the other comes round to the middle).
            const lk = clamp(Math.abs(look)), fl = look > 0 ? -1 : 1, n0 = CAT.skull.length;
            const mixed = (a, b) => a.map(([x0, y0, c], i) => pt(lerp(x0, b[i][0], lk), lerp(y0, b[i][1], lk), c));
            const sq = 1 - 0.06 * up, skull = mixed(CAT.skull, CAT.skull.map((_, i) => { const q = CAT.left[fl > 0 ? i : (n0 - i) % n0]; return [q[0] * fl, q[1]]; })).map(([hx, hy, c]) => pt(hx, hy * sq, c));
            for (const m of [-1, 1]) {      // the ears' backs; one turns to a sound
                // (looking up tips the skull back: the ears sink behind its top and shorten)
                const t = er * m > 0 ? Math.abs(er) : 0, eb = -0.1 * up, E = mixed(CAT.ear.map(([x0, y0]) => [x0 * m, y0]), CAT.earLeft[m * fl].map(([x0, y0]) => [x0 * fl, y0]));
                E[0][1] += eb; E[1][0] += m * 0.05 * t; E[1][1] += eb * 1.3; E[2][0] += m * (0.16 * t + 0.03 * up); E[2][1] -= 0.1 * t + 0.17 * up; E[3][1] += eb * 1.3; E[4][1] += eb;
                const e = E.map(([x0, y0], i) => pt(x0, y0, i === 0 || i === 2 || i === 4)), mm = Math.sign(E[0][0] - E[4][0]) || m;
                Cel.piece(g, { shape: HD(e), fill: lit(earOf(m)), line: pen(), seed: 'ce' + m, shade: [[HD([E[0], [E[2][0], E[2][1] + 0.05], [E[2][0] - mm * 0.14, E[2][1] - 0.25], [E[0][0] - mm * 0.24, E[0][1]]]), lit(calico ? P.mix(earOf(m), fur, 0.35) : fur)]] });
            }
            // The head is one fur with the neck: no line under it. Its outline runs from one
            // cheek over the skull to the other and stops where the neck comes out, so the
            // head can turn and lift without ever reading as a piece laid on the body.
            const sh = 0.1 * look;
            Cel.piece(g, {
                shape: HD(skull),
                fill: lit(fur), line: false, shade: [[HD([[sd * 0.9, 0.6], [sd * 0.26 + sh, 0.6], [sd * 0.34 + sh, 0.1], [sd * 0.2 + sh, -0.6], [sd * 0.9, -0.6]]), shd(fur)]],
                inside: (gg) => {
                    if (calico) {
                        Cel.fill(gg, HD([[-0.9, 0.2], [-0.7, 0.7], [-0.04 + sh, 0.7], [-0.06 + sh, 0.34], [-0.2 + sh, 0.12 - 0.2 * up], [-0.42 + sh, 0.2 - 0.2 * up], [-0.6 + sh, 0.0 - 0.2 * up], [-0.9, -0.05]]), lit(red, 0.2));
                        Cel.fill(gg, HD([[0.9, 0.12], [0.7, 0.7], [0.1 + sh, 0.7], [0.12 + sh, 0.38], [0.3 + sh, 0.22 - 0.2 * up], [0.45 + sh, 0.02 - 0.2 * up], [0.62 + sh, -0.08 - 0.2 * up], [0.9, -0.1]]), lit(dk, 0.2));
                        return;
                    }
                    for (const [x0, x1] of [[-0.2, -0.27], [0, 0], [0.2, 0.27]]) Cel.line(gg, HD([[x0 + sh, 0.52], [x1 + sh, 0.1 - 0.22 * up]]), { w: 0.085 * hs, color: lit(dk, 0), taper: [0, 1], seed: 'cm' + x0 });
                },
            });
            Cel.line(g, HD([...skull.slice(0, 9).reverse(), ...skull.slice(12).reverse()]), { ...pen(), seed: 'cf' });
            // whiskers: both sides from behind; turned, those of the side it looks to, longer, from the muzzle
            if (BIG) for (const m of [-1, 1]) {
                const near = m * look > 0 ? lk : 0, far = m * look < 0 ? lk : 0;
                if (far > 0.5) continue;
                for (const [y1, dy1] of [[-0.2, 0.06], [-0.26, -0.08], [-0.3, -0.2]].slice(0, near > 0.5 ? 3 : 2)) Cel.line(g, HD([[m * (0.66 + 0.04 * near), y1 - 0.08 * near], [m * (1.05 + 0.25 * near), y1 + dy1 - 0.06 * near]]), { w: LW * 0.55, color: lit(C.white), taper: [0, 1], seed: 'cw' + m + y1 });
            }
        };
        if (!tailNear) tail();
        body(); head();        // the neck's top is inside the head, and the head lies on it: nothing can part them
        if (tailNear) tail();
    }
    function draw(g, cam, who, x, z, L, o = {}) {
        person(g, cam, x, z, L, { ...(typeof who === 'string' ? CAST[who] : who), ...o });
    }
    /** Where a standing or walking figure's shoulders are, in the world's metres: [its left, its right]. An arm hangs from there. */
    function shoulders(who, x, z, o = {}) {
        const q = { ...(typeof who === 'string' ? CAST[who] : who), ...o }, B = BUILD[q.build ?? 'woman'], K = poseOf(B, q);
        return K.sho.map(frame({ eye: [0, 0, 0] }, x, z, q.psi ?? 0).W);
    }

    // ------------------------------------------------------------------ Riku running (cast/rikufig.js)
    // His hands running, as cast/hand3.js poses (per finger [knuckle, middle joint, last joint,
    // spread] in degrees; the thumb's inner bone out and down, the way its nail faces, its two
    // joints). The views first, from the body and the shot's camera (each arm swings in the
    // chest's upright plane, the forearm about square to the upper arm, the wrist straight, the
    // palm to his middle and the back of the hand out to his side and a little up):
    //   - side-on from his left (bars 74, 75: he runs screen-left): the near fist (his left) shows
    //     the back of the hand and the knuckles' row, the curled fingers' backs going down and
    //     under, the thumb on top along the index; the far one (his right) shows past his chest in
    //     front, its palm side: the fingertips curled into the palm, the thumb on top;
    //   - from in front (bar 77): the fists come at the camera at the front of their swing, the
    //     curled fingers' middle bones to us in a row, the thumb across the top; at the back of
    //     the swing they are beside the hips, by their thumb's side;
    //   - from behind (bar 78): the elbows come up at us, the fists at the back of their swing
    //     seen from under the little finger's side and the back of the hand; in front they are
    //     hidden by his back.
    // References of those views (looked at, not kept): side-on, a man running on a red track
    // (Unsplash photo-1728532483490-708f6562b738: the near fist behind, its back and knuckles;
    // the far fist in front of the chest, thumb on top, fingers curled into the palm); from in
    // front, a road race (photo-1613936360976-8f35cf0e5461: the fists at the waist and chest,
    // the curled fingers' middle bones to us, the thumbs on top); from behind, a road race
    // (photo-1760315972424-1637530daead) and an indoor race (photo-1771451835970-d586f2cf624a:
    // the elbow up behind, the fist below it from the little finger's side, the back of the hand).
    // Handedness, checked against a real right hand held so: the right hand, the forearm going
    // forward from the elbow, the palm to his left (his middle), the back of the hand to his
    // right: the thumb is on top. In the set's axes (x right, y up, z into the picture, which is
    // left-handed) that is cast/hand3.js's v = u × w for side 'right' (u the fingers, w the back of
    // the hand: forward × right = up), and the left hand is its mirror (v = w × u: up again).
    // RUN_FIST: loose, not clenched (a runner's): the fingers curled right in and closed up side
    // by side (their spread turned in towards the middle finger: a fist's fingers touch), their
    // tips resting lightly on the palm, the little finger curled the most; the thumb along the
    // index's side and across the front of its middle bone, its tip at the middle finger's and no further (past
    // the fist it reads as a pointing finger), its nail out to its side. Fitted so its outline has
    // no hole from any of the shots' views (from the side, in front, behind; checked on the
    // drawing's skin loops at 0.8, 3 and 6 m): a gap between the thumb and the index, or between
    // the fingertips and the palm, the size of a few pixels in the frame draws as an ink spot.
    const RUN_FIST = { index: [74, 110, 70, -2], middle: [78, 112, 74, 0], ring: [80, 112, 74, 2], little: [82, 112, 72, 5], thumb: { out: 20, down: 20, nail: [0, 0.8, 0.2], bend: [20, 40] } };
    // the skid's hands, thrown out: open and relaxed (the hands skill's row), the fingers a little
    // curled, the outer ones more, side by side with lines between them (apart, with the sky
    // between, they read as a tense claw), the middle the longest, the thumb lower and turned
    // (the spreads close the fingers up side by side as the fist's do; the thumb lies along the
    // index's side, out a little and nearly straight: bent towards the index it makes a ring
    // with it, a hole that is a dark spot at this size)
    const RUN_OPEN = { index: [18, 22, 12, -2], middle: [20, 24, 13, 0], ring: [24, 28, 14, 2], little: [28, 32, 14, 4], thumb: { out: 16, down: 30, nail: [0, 0.72, 0.7], bend: [4, 8] } };
    /**
     * Riku running, as cast/rikufig.js's draw options (RikuFig.run calls it): his figure on the
     * run's skeleton, his arms on its K.armAt with cast/hand3.js hands (RUN_FIST; the skid's
     * RUN_OPEN), the look back's head. x, z: where he is (his pelvis); o: ph (cycles: the right
     * foot lands at 0, the left at 0.5; at one step a beat ph = beats / 2), stride (metres a
     * cycle: 4.0), duty, lean, lift, pump, twist, counter, bounce, back (run), skid (0…1), lead
     * (skid), look (0…1), lookYaw (the head's turn from his way at look 1: 1.7), lookUp (0…0.4:
     * the head tilted up as it looks), lookTwist (the shoulders' share of the look: 0.55), mouth
     * ('open': running hard), hairWind (0…1: the hair streaming back, in profile), postcard (bar
     * 80's pose: mid-stride, the right arm pumped forward, the shoulders and the head twisted
     * round over the left shoulder and up, the face in lost profile from in front), and anything
     * RikuFig.draw takes (psi, camera — needed for the hands —, light, phones, walkman, nod, turn,
     * face, floor…).
     */
    function runFig(x, z, o = {}) {
        const pc0 = o.postcard ? { ph: 0.78, armPh: 0.54, pump: 1.6, look: 1, lookYaw: 2.3, lookUp: 0.3, lookTwist: 0.8, view: 'side', lost: 1, nearArm: 1, ...(typeof o.postcard === 'object' ? o.postcard : {}) } : {};
        const { ph = 0, armPh, stride, duty, lean, lift, pump, twist, counter, bounce, back, skid: sk, lead, look, lookYaw = 1.7, lookUp = 0, lookTwist, mouth, postcard, sweat, ...rest } = { ...o, ...pc0 };
        const R = { ph, armPh, stride, duty, lean, lift, pump, twist, counter, bounce, back, skid: sk, lead, look, lookTwist }, B = BUILD.riku, K = run(B, ph, R);
        const psi = o.psi ?? 0, c = Math.cos(psi), s = Math.sin(psi);
        const W = (p) => [x + p[0] * c + p[2] * s, p[1], z - p[0] * s + p[2] * c], Wd = (d) => [d[0] * c + d[2] * s, d[1], -d[0] * s + d[2] * c];
        // (both hands on the skeleton's arms, from his own shoulders: the elbow where the run put it)
        // (few: a running hand is small in its shots; cast/hand3.js inks it with few lines)
        const grip = (cups, at) => K.armAt.map((A, i) => ({ ...Hand3.place({
            shoulder: at.shoulder[i], wrist: W(A.w), u: Wd(A.fist.u), w: Wd(A.fist.n), pose: A.fist.open > 0 ? Hand3.blend(RUN_FIST, RUN_OPEN, A.fist.open) : RUN_FIST,
            side: i ? 'right' : 'left', upper: B.upper, fore: B.fore, size: 0.97, swivel: sub(W(A.e), at.shoulder[i]),
        }), few: true }));
        // the look back: the head turned on round to ~100° off his way over the left shoulder (the
        // figure turns it 0.3 of the chest's turn; this is the rest); in the skid it lifts a little
        const lk = clamp(look ?? 0);
        return { ...rest, psi, walk: { run: R }, grip, turn: (o.turn ?? 0) + lk * (lookYaw - 0.3 * K.yawC), nod: (o.nod ?? -0.1 * (K.skid ?? 0)) - lk * lookUp, face: mouth ? { ...(o.face ?? {}), mouth } : o.face };
    }

    // ------------------------------------------------------------------ Riku sitting (the link, bars 82–89)
    const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const ortho = (n, a) => unit(sub(n, mul(a, dot(n, a))));
    // his hands while he sits: slack on the path beside his hips, the fingers loosely curled and
    // together, the hand on its little finger's edge (the hands skill's «relaxed» row, more curled:
    // a spent hand); the can's grip (his LEFT hand, round the can's middle: the four fingers across
    // the can's front stacked one over the other, the index highest and the little finger lowest
    // and most curled, the tips at its far side; the thumb round its back, out of sight from in
    // front; the palm on its outer side). (reference: a young man in sunglasses drinking from a
    // green can, front view, Unsplash photo-1786052593720-a8ece78c358d: his right hand, the
    // fingers' backs across the can's front, the forearm up from below; mirrored for the left)
    const SIT_SLACK = { index: [26, 38, 20, 1], middle: [30, 42, 22, 0], ring: [34, 46, 22, -1.5], little: [38, 48, 22, -4], thumb: { out: 26, down: 22, nail: [0, 0.75, 0.66], bend: [10, 14] } };
    const CAN_GRIP = { index: [34, 52, 36, 1], middle: [36, 54, 38, 0], ring: [38, 56, 38, -1], little: [44, 58, 38, -3], thumb: { out: 44, down: 46, nail: [0, 0.4, 0.9], bend: [14, 20] } };
    // where the can is in the grip's hand (the hand's axes from the wrist: u along the fingers, v
    // across the palm to the index's side, w out of its back): its axis along v
    const CAN_AT = [0.072, 0.004, -0.046], CAN = { r: 0.033, h: 0.122 };
    // his left hand on its way into the tray: open, the fingers together and gently curved, the
    // thumb eased in beside the index (the hands skill's «open hand, relaxed», fingers closed up:
    // a hand going for something, not a spread one), the palm down to what it will take
    const REACH_OPEN = { index: [14, 20, 12, 0.5], middle: [16, 22, 12, 0], ring: [18, 24, 14, -0.5], little: [22, 26, 14, -1], thumb: { out: 18, down: 20, nail: [0, 0.75, 0.66], bend: [8, 12] } };
    /**
     * Sitting slumped against a wall behind him (the drinks machine's front under the viaduct):
     * o.drop 0…1 from standing with his back on it to sitting on the path at its foot, his hips
     * 0.34 m out from it (o.wall: its z in his frame, −0.34 by default; the origin is where his
     * hips end up); sliding down, his shoulders stay on it while his hips go forward and down
     * and his feet slide out. Sitting: the legs out, the right knee a little up, the feet on
     * their heels, toes up and turned out; the back on the wall (about 33° back), the head over
     * the shoulders, bowed a little; the arms slack, the hands on the path. o.pant 0…1: the
     * shoulders and the head heave up. o.headBack 0…1: the head laid back on the wall. o.home
     * 0…1, o.at [x, z]: standing free at o.at before he backs onto the wall. o.can { reach, lift }
     * (0…1 each): his left hand goes back into the tray (o.tray: the can's middle there), then
     * brings the can up to his left cheek. K.armAt carries each hand's pose and the can.
     */
    function sit(B, o = {}) {
        if (o.seat !== undefined) return seatK(B, o);
        if (o.ground) return groundK(B, o);
        const wz = o.wall ?? -0.34, s = smooth(0, 1, clamp(o.drop ?? 0)), p = clamp(o.pant ?? 0), hb = smooth(0, 1, clamp(o.headBack ?? 0)), home = smooth(0, 1, clamp(o.home ?? 1));
        const hip0 = B.thigh + B.shin + B.ank, Lt = B.shY - 0.012 - B.hipY, at = o.at ?? [0, wz + 0.15];
        const pel = [lerp(at[0], 0, home) * (1 - s), lerp(hip0 - 0.02, 0.105, s), lerp(lerp(at[1], wz + 0.15, home), wz + 0.34, s)];
        const shz = lerp(pel[2] + 0.02, wz + 0.1, home), dz = shz - pel[2], shY = pel[1] + Math.sqrt(Math.max(0.01, Lt * Lt - dz * dz)) + 0.022 * p;
        const K = { B, dy: pel[1] - hip0, ph: 0, still: true, sit: s, pel, yawP: 0, yawC: 0, drop: 0, list: 0, listC: 0, chest: [0, dz * 0.78], hip: [], knee: [], ank: [], foot: [], sho: [], top: [], lagX: 0, lagY: 0 };
        // the heel's back on the path, the foot pitched a (toes up): the ankle that high
        const fa = lerp(0, 1.0, s), ah = lerp(B.ank, 0.072 * (Math.sin(fa) + Math.cos(fa)), s), LL = (B.thigh + B.shin) * 0.985;
        for (const i of [0, 1]) {
            const sd = i ? 1 : -1, h = [pel[0] + sd * B.hj, pel[1], pel[2]];
            const standA = [pel[0] + sd * 0.13, B.ank, pel[2] + lerp(0.03, 0.3, home)], sitA = [sd * (i ? 0.17 : 0.14), ah, wz + 0.34 + (i ? 0.63 : 0.76)];
            let a = mix3(standA, sitA, s);
            const d = sub(a, h);
            if (len(d) > LL) a = add(h, mul(unit(d), LL));
            const kn = elbowAt(h, a, B.thigh, B.shin, mix3([sd * 0.12, 0, 1], [sd * 0.3, 1, 0.2], s));
            K.hip.push(h); K.knee.push(kn); K.ank.push(a); K.foot.push({ a: fa, yaw: sd * lerp(0.2, i ? 0.5 : 0.62, s) });
            K.sho.push([sd * (B.sh - 0.03), shY, shz]);
            K.top.push(K.sho[i]);
        }
        K.head = [0, shY + 0.235 - 0.03 * hb, shz + lerp(0.045, -0.03, hb)];
        // (o.meet, the roof: where her temple rests, his own frame: his left shoulder's top goes up
        // and over to it, at most 7 cm, the right a third as far, the head with them)
        if (o.meet) {
            const top = add(K.sho[0], MEET_TOP), dm = sub(o.meet.at, top), d = mul(len(dm) > 0.07 ? mul(unit(dm), 0.07) : dm, o.meet.k ?? 1);
            K.sho[0] = add(K.sho[0], d); K.top[0] = K.sho[0]; K.sho[1] = add(K.sho[1], mul(d, 0.33)); K.top[1] = K.sho[1]; K.head = add(K.head, mul(d, 0.5));
        }
        // the arms: hanging while he stands; slack, the hands on the path beside his hips, as he sits
        const U = B.upper, F = B.fore, S = K.sho.map((q, i) => [q[0] - (i ? 1 : -1) * 0.022, q[1], q[2]]);
        const reachTo = (Sh, w) => { const d = sub(w, Sh), m = (U + F) * 0.97; return len(d) > m ? add(Sh, mul(unit(d), m)) : w; };
        const slack = (i) => {
            const sd = i ? 1 : -1;
            const w = mix3(add(S[i], [sd * 0.05, -0.5, 0.05]), [sd * 0.25, 0.048, pel[2] - 0.02], s);
            return { w, u: unit(mix3([sd * 0.05, -1, 0.12], [sd * 0.3, -0.1, 1], s)), n: unit(mix3([sd, 0, -0.15], [sd, 0.45, -0.1], s)), sw: mix3([sd * 0.3, 0, -1], [sd * 0.7, -0.1, -0.7], s), pose: SIT_SLACK };
        };
        K.armAt = [0, 1].map((i) => {
            let h = slack(i), can = null;
            const c = i === 0 && o.can ? o.can : null;
            if (c && (c.reach > 0 || c.lift > 0)) {
                // (the hand is at the can by 0.8 of the reach and closes round it there: its last
                // drawing before the grab holds the can, so the hand reads as taking it)
                const r = smooth(0, 1, clamp((c.reach ?? 0) / 0.8)), l = smooth(0, 1, clamp(c.lift ?? 0)), shut = (c.reach ?? 0) >= 0.8 || l > 0;
                // in the tray: the hand in over the can, the palm on it, the fingers round its far side
                const Ct = o.tray ?? [-0.4, 0.153, wz - 0.12], ut = unit([0.05, -0.35, -1]), nt = ortho([0, 1, -0.3], ut);
                // at his cheek: the can upright against it, its top leaning in a little; the hand on
                // its outer side, the fingers across its front
                const Hd = K.head, Cc = add(Hd, [-0.122, -0.12, 0.07 - 0.04 * hb]), ax = unit([0.55, 1, -0.2]), nc = ortho([-0.85, 0, 0.5], ax), uc = cross3(ax, nc);
                const atW = (C, u, n) => sub(add(C, mul(n, -CAN_AT[2])), mul(u, CAN_AT[0]));
                if (l <= 0) { const u = unit(mix3(h.u, ut, r)), n = ortho(mix3(h.n, nt, r), u); h = { w: mix3(h.w, add(atW(Ct, ut, nt), [0, 0.06 * Math.sin(Math.PI * r), 0.05 * Math.sin(Math.PI * r)]), r), u, n, sw: mix3(h.sw, [-0.6, 0.25, 0.4], r), pose: shut ? CAN_GRIP : Hand3.blend(SIT_SLACK, REACH_OPEN, smooth(0, 0.6, r)) }; }
                else { const u = unit(mix3(ut, uc, l)), n = ortho(mix3(nt, nc, l), u); h = { w: add(mix3(atW(Ct, ut, nt), atW(Cc, uc, nc), l), [0, 0.05 * Math.sin(Math.PI * l), 0.12 * Math.sin(Math.PI * l)]), u, n, sw: mix3([-0.6, 0.25, 0.4], [-0.25, -1, 0.55], l), pose: CAN_GRIP }; }
                if (shut) can = true;
            }
            const w = reachTo(S[i], h.w), e = elbowAt(S[i], w, U, F, h.sw);
            const A = { e, w, fist: { u: h.u, n: h.n, open: 1 }, pose: h.pose };
            // (the can in the hand: its middle and its axis, the hand's v; a left hand's v is w × u)
            if (can) A.can = { c: add(w, add(mul(h.u, CAN_AT[0]), add(mul(cross3(h.n, h.u), CAN_AT[1]), mul(h.n, CAN_AT[2])))), a: cross3(h.n, h.u) };
            return A;
        });
        return K;
    }
    /**
     * Riku sitting, as cast/rikufig.js's draw options (RikuFig.sit calls it). x, z: where his hips
     * end up (the link's marks.riku, in front of the drinks machine); o: psi (the way he faces once
     * he has turned round), t (s), drop, pant, headBack (sit's), turn (0…1: turning round from
     * facing the machine, standing where he stopped, o.from [x, z] in the world, to backing onto
     * it), can { reach, grab, cheek } (times: his left hand goes into the tray from reach, has the
     * can at grab, holds it to his left cheek from cheek on; held: true at the cheek throughout),
     * eyes ('shut'|'open'), look (0…1: his head comes up and round to look back along the path the
     * way he came), and anything draw takes (camera for the hands; o.tilt, a camera's, is not his
     * head's). o.proj, o.paint: the shot's projection and light (RikuFig.sit passes them) to draw
     * the can in his hand.
     */
    function sitFig(x, z, o = {}) {
        const { t = 0, drop = 1, pant = 0, headBack = 0, turn = 1, can, eyes, look = 0, from, tilt, proj, paint, wall, seat, ground, shoulder = 0, shoulderAt, y0, ...rest } = o;
        const tt = Math.floor(t * 12 + 1e-6) / 12, B = BUILD.riku, psi = o.psi ?? 0;
        const toOwn = (p) => { const c = Math.cos(psi), s = Math.sin(psi), ax = p[0] - x, az = p[2] - z; return [ax * c - az * s, p[1], ax * s + az * c]; };
        // the machine's front and its tray, when he sits at its foot (sets/town.js's MACH)
        const M = typeof Town !== 'undefined' && Town.MACH, mz = M ? toOwn([x, 0, M.z]) : null, atM = M && Math.abs(mz[2] + 0.34) < 0.6 && Math.abs(toOwn([(M.x0 + M.x1) / 2, 0, M.z])[0]) < 1.2;
        const wz = wall ?? (atM ? mz[2] : -0.34), tray = atM ? toOwn([M.x0 + 0.68, 0.153, M.z + 0.12]) : undefined;
        const tr = clamp(typeof turn === 'number' ? turn : 1), lk = typeof look === 'number' ? smooth(0, 1, clamp(look)) : 0;
        // turning round where he stopped, then backing onto the machine
        const psiB = psi - Math.PI * (1 - tr), home = from ? clamp(0.5 * tr + 0.5 * smooth(0, 0.35, drop)) : 1;
        const fo = from ? toOwn([from[0], 0, from[1]]) : null;
        const cn = can ? (can.held ? { lift: 1 } : { reach: can.reach !== undefined ? clamp((tt - can.reach) / ((can.grab ?? can.reach + 0.4) - can.reach)) : 0, lift: can.grab !== undefined ? clamp((tt - can.grab) / ((can.cheek ?? can.grab + 0.8) - can.grab)) : 0 }) : null;
        const S = seat !== undefined ? { seat } : ground ? { ground: true } : { drop: from ? smooth(0.35, 1, drop) : drop, pant, headBack, home, at: fo ? [fo[0], fo[2]] : undefined, wall: wz, tray, can: cn };
        // (the roof: her temple's rest, o.shoulderAt (the world, at her lean 1): on the ground he
        // sits so that his left shoulder's top is under it all through the shot; slumped against a
        // wall, his shoulder goes up to it as her head comes down, o.shoulder)
        if (o.shoulderAt && seat === undefined && (ground || shoulder > 0)) { const q = toOwn([o.shoulderAt[0], o.shoulderAt[1] - (y0 ?? 0), o.shoulderAt[2]]); S.meet = { at: q, k: ground ? 1 : smooth(0, 1, clamp(shoulder)) }; }
        const K = sit(B, S), c = Math.cos(psiB), s = Math.sin(psiB);
        // (his frame turns with him while he turns round: the pose's points are about his hips' mark)
        const W = (p) => [x + p[0] * c + p[2] * s, p[1], z - p[0] * s + p[2] * c], Wd = (d) => [d[0] * c + d[2] * s, d[1], -d[0] * s + d[2] * c];
        const V = o.camera && Hand3.view(o.camera), held = K.armAt[0].can;
        // the can in his left hand: a box the hand goes behind, and its drawing before the hand
        const canW = held && { c: W(held.c), a: Wd(held.a) };
        const canBox = () => { const a = canW.a, toE = unit(sub(o.camera.eye, canW.c)), f = ortho(toE, a), r = cross3(a, f); return [V.box({ c: canW.c, ax: [a, r, f], h: [CAN.h / 2, CAN.r, CAN.r] })]; };
        const drawCan = (g) => {
            if (!proj || typeof Town === 'undefined' || !Town.can) return;
            const p0 = proj(...canW.c), p1 = proj(...add(canW.c, mul(canW.a, CAN.h / 2))), L = 2 * Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
            const col = (k) => (paint ? paint(k, 0.25) : k);
            Town.can(g, p0[0], p0[1], Math.max(L, p0[2] * CAN.r * 0.5), p0[2] * CAN.r * 2, 0.4, col, { tilt: Math.atan2(p1[1] - p0[1], p1[0] - p0[0]) + Math.PI, hl: col(CelPaint.C('#f4f7ff')) });
        };
        const grip = (cups, at) => K.armAt.map((A, i) => {
            const arm = Hand3.place({ shoulder: at.shoulder[i], wrist: W(A.w), u: Wd(A.fist.u), w: Wd(A.fist.n), pose: A.pose, side: i ? 'right' : 'left', upper: B.upper, fore: B.fore, size: 0.97, swivel: sub(W(A.e), at.shoulder[i]) });
            return A.can && V ? { ...arm, few: true, behind: canBox(), late: (g) => drawCan(g) } : { ...arm, few: true };
        });
        // the head: bowed a little, panting; into the can at his cheek (turned and leaning to it),
        // up and round to the path as he looks back; laid back on the machine
        const ck = cn ? smooth(0, 1, clamp(cn.lift ?? 0)) : 0;
        const nod = lerp(lerp(0.14 - 0.06 * clamp(pant), 0.08, ck), -0.04, lk) * (1 - smooth(0, 1, headBack)) - 0.7 * smooth(0, 1, headBack);
        const hTurn = lerp(0.08 * ck, -0.06, lk), hTilt = lerp(-0.16 * ck, 0, lk);
        const face = { ...(o.face ?? {}), ...(eyes === 'shut' ? { shut: 1 } : {}), ...(clamp(pant) > 0.2 && eyes !== 'shut' && !o.face?.mouth ? { mouth: 'open' } : {}) };
        // a look at a point or 'akane' (the solo's train: on the bench, turned to her); on the
        // roof (o.ground, o.shoulder 0…1: her head comes down on his left shoulder, which stays
        // still) his head tips to her a little, onto her hair
        const aim = typeof look === 'number' ? null : lookOf(frameAt(x, z, psiB), K.head, look, 0), sh = smooth(0, 1, clamp(shoulder));
        // (turned on the seat as far as the head does not go, up to a quarter turn: the pose's frame turns with him)
        const bodyT = aim ? clamp(aim.body, -0.45, 0.45) : 0, psiS = psiB - bodyT;
        // (laid back, the face card shortened down its height: RikuFig.draw's o.faceFS)
        return { ...rest, psi: psiS, walk: { sit: S }, grip: o.camera ? (bodyT ? (cups, at) => handsOn(B, K, frameAt(x, z, psiS).W, frameAt(x, z, psiS).Wd)(cups, at) : grip) : undefined, turn: aim ? aim.turn + clamp(aim.body - bodyT, -0.15, 0.15) : hTurn + 0.12 * sh, nod: aim ? aim.nod : nod + 0.05 * sh, tilt: hTilt - 0.15 * sh, face, faceFS: 1 - 0.42 * smooth(0, 1, headBack) };
    }

    // ------------------------------------------------------------------ Riku standing (verse 2) and the pivot (bar 104)
    // his hands hanging at his thighs: relaxed and loosely curled, the fingers together (the hands
    // skill's row; cast/rikufig.js's LOOSE: with RELAX's straighter fingers, seen from behind at
    // the pivot's camera, they hung apart as a rake), the palms to his thighs, the backs out
    // (each its own side: index [0] his left, [1] his right)
    // (cast/rikufig.js's RELAX, the approved hanging hand: the curls nearly even from the index to
    // the little finger, so the fingers stay together, no dark wedges of the ground between them)
    // the fingers drawn in a little towards the middle one (spreads −4.5, 0, +4, +8°: the knuckles'
    // row is wider than the tips, so parallel fingers leave a gap between them in a slim hand)
    const STAND_HAND = { index: [18, 24, 12, -4.5], middle: [17, 25, 12, 0], ring: [19, 26, 13, 4], little: [22, 27, 13, 8], thumb: { out: 22, down: 20, nail: [0, 0.75, 0.66], bend: [8, 10] } };
    const hangArms = (B, K) => [0, 1].map((i) => {
        const sd = i ? 1 : -1, S = [K.sho[i][0] - sd * 0.022, K.sho[i][1], K.sho[i][2]], w = add(S, [sd * 0.045, -0.505, 0.035]), u = unit([sd * 0.04, -1, 0.1]), n = ortho([sd, 0, -0.25], u);
        return { e: elbowAt(S, w, B.upper, B.fore, [sd * 0.25, 0, -1]), w, fist: { u, n, open: 1 }, pose: STAND_HAND };
    });
    /**
     * Standing (verse 2, at the top of the bank): the weight even, the arms hanging. o.step 0…0.7
     * (m): the caller has moved him that far back; his right foot steps back first (off the ground
     * at 0.1 of the way, down at 0.55, 0.78 m back), the left follows 0.4 m from 0.5, the weight
     * goes back onto the right. o.feet [[x, z], [x, z]] (his frame) instead; o.foot1 { ank, yaw, a }:
     * the right foot as given (the pivot's); o.torso, o.lean, o.on as stand's.
     */
    function stance(B, o = {}) {
        const back = o.step ?? 0, u = clamp(back / 0.7), rb = 0.78 * smooth(0.1, 0.55, u), lb = 0.4 * smooth(0.5, 1, u);
        // (o.stepIn 0…1, verse 3's step into the light: the right foot 0.42 m forward, the weight onto it)
        const inF = o.stepIn !== undefined && !o.feet, si = inF ? smooth(0, 1, clamp(o.stepIn)) : 0;
        const K = stand(B, { feet: o.feet ?? (inF ? [[-0.1, 0.02], [0.1, 0.42 * si]] : [[-0.1, 0.03 + back - lb], [0.1, back - rb]]), on: o.on ?? (inF ? 0.7 * smooth(0.5, 1, si) : 0.55 * smooth(0.4, 0.8, u)), torso: o.torso ?? 0, lean: o.lean ?? (inF ? 0.03 * si : -0.02 * Math.sin(Math.PI * u)) });
        // (the right foot in the air while it steps: up, its toes down a little going back, up a little going forward)
        const sw = inF ? clamp(si / 0.9) : clamp((u - 0.1) / 0.45), lift = o.feet ? 0 : (inF ? 0.08 : 0.07) * Math.sin(Math.PI * sw);
        if (lift > 0.002) { K.ank[1] = add(K.ank[1], [0, lift, 0]); K.foot[1] = { ...K.foot[1], a: (inF ? 0.25 : -0.35) * Math.sin(Math.PI * sw), air: true }; }
        // (the hips go on over the stepping foot, a little lower; o.shift, o.shear: the lean's)
        if (inF && si > 0) shiftUp(K, B, [0, -0.03 * si, 0.18 * si], [0, 0, 0]);
        if (o.shift || o.shear) shiftUp(K, B, o.shift ?? [0, 0, 0], o.shear ?? [0, 0, 0]);
        if (o.foot1) { K.ank[1] = o.foot1.ank; K.foot[1] = { a: o.foot1.a ?? 0, yaw: o.foot1.yaw ?? K.foot[1].yaw }; }
        if (o.foot0) { K.foot[0] = { ...K.foot[0], a: o.foot0.a ?? 0 }; K.ank[0] = add(K.ank[0], [0, o.foot0.lift ?? 0, 0]); }
        for (const i of [0, 1]) K.knee[i] = kneeOf(K.hip[i], K.ank[i], B.thigh, B.shin, i ? 1 : -1).knee;
        K.armAt = hangArms(B, K);
        return K;
    }
    // his hands on cast/hand3.js on a pose's K.armAt (each with its own pose), the shot's camera's
    const handsOn = (B, K, W, Wd) => (cups, at) => K.armAt.map((A, i) => ({ ...Hand3.place({ shoulder: at.shoulder[i], wrist: W(A.w), u: Wd(A.fist.u), w: Wd(A.fist.n), pose: A.pose, side: i ? 'right' : 'left', upper: B.upper, fore: B.fore, size: 0.97, swivel: sub(W(A.e), at.shoulder[i]) }), few: true }));
    const frameAt = (x, z, psi) => { const c = Math.cos(psi), s = Math.sin(psi); return { W: (p) => [x + p[0] * c + p[2] * s, p[1], z - p[0] * s + p[2] * c], Wd: (d) => [d[0] * c + d[2] * s, d[1], -d[0] * s + d[2] * c], O: (p) => { const ax = p[0] - x, az = p[2] - z; return [ax * c - az * s, p[1], ax * s + az * c]; } }; };
    /**
     * The pivot (bar 104, low at his trainers): what to draw at t, on twos. o.at: the beat it turns
     * on; o.pos [x, z], o.psi: where he stands and the way he faces (to her) after the step back.
     * Before at he stands as the step back left him; on it his right trainer turns on its ball in
     * the dust (two drawings: the heel up and swung out, the toes 0.6 then 1.25 rad further to his
     * right, the hips and the chest turning after them, the left heel coming up), then he is off
     * to his right (o.psi + π/2) on the run's drawings from ph 0.12, at a stride of 2.0 m a beat
     * reached in a beat and a half, from where the right trainer turned. Returns { run, x, z, o
     * (stance's or the run's options, with psi), dust: [{ at: [x, z], age, r }] }.
     */
    function pivotAt(t, o) {
        const beat = o.beat ?? 60 / 147.7, tt = Math.floor(t * 12 + 1e-6) / 12, d = tt - o.at, n = Math.floor(d * 12 + 1e-6), psi0 = o.psi, [x0, z0] = o.pos, B = BUILD.riku;
        const S0 = { step: 0.7 }, K0 = stance(B, S0), f0 = frameAt(x0, z0, psi0);
        const BALL = 0.135, yaw1 = K0.foot[1].yaw, ball = f0.W(add(K0.ank[1], [Math.sin(yaw1) * BALL, 0, Math.cos(yaw1) * BALL])), left = f0.W(K0.ank[0]);
        // (puffs of dust: where the ball turns, as each drawing grinds it round, and where it pushes off)
        const puffs = [[0, ball, 0.06], [1, ball, 0.08], [2, ball, 0.1]].filter(([k]) => n >= k).map(([k, p, r]) => ({ at: [p[0], p[2]], age: n - k, r }));
        if (n < 0) return { run: false, x: x0, z: z0, o: { psi: psi0, walk: { stance: S0 } }, dust: [] };
        if (n < 2) {
            const turnB = n ? 0.75 : 0.3, psiB = psi0 + turnB, f = frameAt(x0, z0, psiB), a = n ? -0.6 : -0.35, yaw = yaw1 + (n ? 1.25 : 0.6) - turnB;
            // (the ball stays where it was; the ankle over the heel goes up and swings out about it)
            const dir = [Math.sin(yaw), 0, Math.cos(yaw)], ballO = f.O(ball), ank = add(sub([ballO[0], 0, ballO[2]], mul(dir, BALL * Math.cos(a))), [0, B.ank + BALL * Math.sin(-a), 0]), lO = f.O(left);
            const S = { feet: [[lO[0], lO[2]], [ank[0], ank[2]]], foot1: { ank, yaw, a }, foot0: n ? { a: -0.25, lift: 0.02 } : undefined, torso: n ? 0.45 : 0.25, lean: n ? 0.06 : 0.02, on: 0.9 };
            return { run: false, x: x0, z: z0, o: { psi: psiB, walk: { stance: S } }, dust: puffs };
        }
        // off: the run from ph 0.12 (the right foot down, pushing), along psi1, its stride matched to the ground it covers
        const psi1 = psi0 + Math.PI / 2, V = 2.0 / beat, tau = d - 2 / 12, ramp = 1.5 * beat, s = tau < ramp ? (V * tau * tau) / (2 * ramp) : V * (tau - ramp / 2);
        const ph = 0.12 + s / 4.0, K = run(B, 0.12, {}), f1 = frameAt(0, 0, psi1), b1 = f1.W(add(K.ank[1], [0, 0, BALL]));
        const x = ball[0] - b1[0] + Math.sin(psi1) * s, z = ball[2] - b1[2] + Math.cos(psi1) * s;
        return { run: true, x, z, o: { psi: psi1, ph }, dust: puffs };
    }
    // the puffs: dust kicked up where the trainer grinds and pushes, a little cloud of round
    // lumps sitting on the ground and rising off it, one outline round them, lit on top and in
    // shade below; each grows, rises and thins out over four drawings (cam: the shot's
    // projection; paint: its light)
    const LUMPS = [[-0.95, 0.35, 0.45], [-0.4, 0.65, 0.6], [0.25, 0.55, 0.55], [0.85, 0.3, 0.42], [0.05, 1.0, 0.45], [-0.6, 0.1, 0.35], [0.55, 0.05, 0.35]];
    function dust(g, cam, puffs, paint) {
        const tone = (c, k) => P.css(paint ? paint(pc(c), k) : pc(c));
        for (const p of puffs) {
            if (p.age > 4) continue;
            const c0 = cam(p.at[0], 0, p.at[1]), s = c0[2], r = p.r * (1 + 0.5 * p.age), rise = 1 + 0.7 * p.age;
            const C = LUMPS.map(([dx, dy, rr], k) => [c0[0] + dx * r * s * (1 + 0.1 * Math.sin(k + p.age)), c0[1] - dy * r * s * rise, rr * r * s]);
            const cx = C.reduce((a, q) => a + q[0], 0) / C.length, cy = C.reduce((a, q) => a + q[1], 0) / C.length, shape = [];
            // (the lumps' outer edge: along each ray from their middle, the farthest of their circles)
            for (let k = 0; k < 48; k++) {
                const th = (k / 48) * TAU, ux = Math.cos(th), uy = Math.sin(th);
                let best = 0;
                for (const [x, y, rr] of C) { const ox = x - cx, oy = y - cy, b = ox * ux + oy * uy, q = b * b - (ox * ox + oy * oy - rr * rr); if (q >= 0) best = Math.max(best, b + Math.sqrt(q)); }
                shape.push([cx + best * ux, cy + best * uy]);
            }
            const lo = Math.max(...shape.map((q) => q[1])), shade = shape.map(([x, y]) => [x, Math.max(y, lerp(cy, lo, 0.35))]);
            g.save(); g.globalAlpha = 0.8 * (1 - p.age / 5);
            Cel.piece(g, { shape, fill: tone('#f3eadc', 0.7), line: { w: Cel.LINE * 0.5, color: tone('#a3978a', 0.4) }, seed: 'du' + p.r, shade: [[shade, tone('#cfc3b2', 0.4)]] });
            g.restore();
        }
    }

    // ------------------------------------------------------------------ the solo and verse 3
    // A look, o.look: at a world point [x, y, z] (y over his floor) or [x, z] (at his eyes' height);
    // 'up' (high into the sky ahead); 'akane' (to his right and a little down, where she is when no
    // point is given). From the head hd (his own frame) on frame f → { turn (+ the face to his left),
    // nod (+ down), torso (+ the chest to its right), body (+ the whole of him to his left) }: the
    // head turns up to half a radian (RikuFig.draw's head holds together to about there: turned
    // further, its neck and its card part), the chest a third of one more, the body the rest.
    function lookOf(f, hd, look, chest = 0.35) {
        if (!look) return null;
        if (look === 'up') return { turn: 0, nod: -0.75, torso: 0, body: 0 };
        if (look === 'akane') return { turn: -0.45, nod: 0.05, torso: 0, body: 0 };
        const P = look.length === 2 ? [look[0], hd[1], look[1]] : look, d = sub(f.O(P), hd), h = Math.hypot(d[0], d[2]);
        const yaw = Math.atan2(-d[0], d[2]), turn = clamp(yaw, -0.5, 0.5), tor = clamp(yaw - turn, -chest, chest);
        return { turn, nod: clamp(-Math.atan2(d[1], Math.max(0.05, h)), -0.9, 0.65), torso: -tor, body: yaw - turn - tor };
    }
    // The solo's and verse 3's hands (cast/hand3.js poses: each finger [knuckle, middle, last,
    // spread° to the thumb's side], the thumb's). References in the scratchpad, cited by each.
    // reaching to her face (verse 3, `hand`): open and soft, the fingers together, a little curled
    // (ref: a hand raised to touch someone's cheek, the palm leading, side-on)
    const REACH_SOFT = { index: [10, 14, 8, -1], middle: [11, 15, 8, 0], ring: [13, 17, 9, 1], little: [16, 19, 10, 2.5], thumb: { out: 26, down: 18, nail: [0, 0.78, 0.62], bend: [6, 8] } };
    // reaching up into the light (verse 3, `hand-2`): open, the fingers spread, the thumb well out
    // (ref: an arm raised overhead, the hand open and spread, the palm up and forward)
    const REACH_UP = { index: [6, 8, 5, 7], middle: [5, 7, 5, 0], ring: [7, 9, 5, -6], little: [9, 10, 6, -12], thumb: { out: 42, down: 12, nail: [0, 0.82, 0.57], bend: [3, 5] } };
    // round a lolly's stick, the stick upright through the fist with the thumb's side up: Hand3's
    // fitted stamp grip (POSES.grip) closed further for a stick 1 cm across instead of a handle's
    // 2.5 (ref: a hand holding an ice lolly by its stick, the thumb over the index's middle bone)
    const STICK_GRIP = { index: [76, 88, 74, 0], middle: [72, 84, 68, 0], ring: [66, 84, 68, 0], little: [54, 68, 74, 0], thumb: { out: 18, down: 52, nail: [0, 0.4, -0.9], bend: [40, 34] } };
    const STICK_AT = [0.08, 0, -0.026];   // the stick's axis through the fist, in the hand's u, v, w (cf. Hand3.GRIP)
    // the lolly: its stick from 4 cm under the fist's middle to 11.5 above; the ice from 5 to 14.5
    // cm up it, 5 cm wide and 1.9 thick (the soda bar of the store's chest)
    const LOLLY = { stick: [-0.04, 0.115], ice: [0.05, 0.145], w: 0.05, d: 0.019, sw: 0.0095 };
    // over the walkman's face, the fingers round its far edge, the thumb down its near one (ref: a
    // hand taking a cassette player from another's hands, from above)
    const WALKMAN_GRIP = { index: [24, 46, 30, -1], middle: [26, 50, 32, 0], ring: [28, 52, 32, 1.5], little: [32, 54, 30, 3.5], thumb: { out: 44, down: 52, nail: [0, 0.5, 0.86], bend: [10, 16] } };
    // flat on the boards, the fingers a little apart, the thumb out (ref: hands flat on a floor,
    // kneeling, the weight on them)
    const FLAT_HAND = { index: [5, 6, 3, 3], middle: [4, 6, 3, 0], ring: [5, 7, 3, -3], little: [7, 8, 4, -7], thumb: { out: 38, down: 8, nail: [0, 0.9, 0.42], bend: [4, 6] } };
    // an arm to a wrist w, the hand's u (to the knuckles) and n (the back's normal), its elbow out
    // towards sw (his own frame); what the arm cannot reach it reaches for along the line
    const armTo = (B, Sh, w, u, n, sw, pose) => { const m = (B.upper + B.fore) * 0.97, d = sub(w, Sh), W = len(d) > m ? add(Sh, mul(unit(d), m)) : w, uu = unit(u); return { e: elbowAt(Sh, W, B.upper, B.fore, sw), w: W, fist: { u: uu, n: ortho(n, uu), open: 1 }, pose }; };
    const armMix = (B, Sh, a, b, k, sw) => (k <= 0 ? a : k >= 1 ? armTo(B, Sh, b.w, b.fist.u, b.fist.n, sw, b.pose) : armTo(B, Sh, mix3(a.w, b.w, k), mix3(a.fist.u, b.fist.u, k), mix3(a.fist.n, b.fist.n, k), sw, Hand3.blend(a.pose, b.pose, k)));
    const shoOf = (K, i) => [K.sho[i][0] - (i ? 1 : -1) * 0.022, K.sho[i][1], K.sho[i][2]];
    // the body over the hips moved by d (the hips too) and sheared by sh at the shoulders (a lean)
    function shiftUp(K, B, d, sh) {
        const y0 = K.pel[1], H = Math.max(0.1, K.sho[0][1] - y0), at = (p) => add(p, add(d, mul(sh, Math.max(0, (p[1] - y0) / H))));
        K.pel = add(K.pel, d); K.hip = K.hip.map((p) => add(p, d)); K.sho = K.sho.map(at); K.top = K.top.map(at); K.head = at(K.head);
        K.chest = [K.chest[0] + d[0] + sh[0] * 0.6, K.chest[1] + d[2] + sh[2] * 0.6];
        for (const i of [0, 1]) K.knee[i] = kneeOf(K.hip[i], K.ank[i], B.thigh, B.shin, i ? 1 : -1).knee;
        return K;
    }

    /**
     * Kneeling (the solo's pier, bars 113–115; postcard 2, bar 112): on both knees on the boards,
     * the toes tucked under (the trainers upright on their toes, their soles back), the thighs up
     * from the knees. o.sitBack 0…1: the hips back and down towards the heels; o.fold (rad): bowed
     * forward from the waist (Mob's stoop). The arms hang (hangArms); kneelFig places the hands.
     */
    function kneel(B, o = {}) {
        const sb = smooth(0, 1, clamp(o.sitBack ?? 0)), KN = 0.058, th = lerp(0.06, 0.95, sb), Lt = B.shY - 0.012 - B.hipY;
        const pel = [0, KN + B.thigh * Math.cos(th), 0.015 - B.thigh * Math.sin(th)];
        const K = { B, dy: pel[1] - (B.thigh + B.shin + B.ank), ph: 0, still: true, kneeling: true, pel, yawP: 0, yawC: 0, drop: 0, list: 0, listC: 0, chest: [0, 0], hip: [], knee: [], ank: [], foot: [], sho: [], top: [], lagX: 0, lagY: 0 };
        // (the ankle 20 cm up: the trainer stands on its toe from there, its sole facing back)
        const AY = 0.2, back = Math.sqrt(B.shin * B.shin - (AY - KN) ** 2);
        const shz = pel[2] + 0.02 + 0.07 * sb, shY = pel[1] + Lt;
        for (const i of [0, 1]) {
            const sd = i ? 1 : -1, kn = [sd * 0.105, KN, i ? 0.0 : 0.03];
            K.hip.push([sd * B.hj, pel[1], pel[2]]); K.knee.push(kn); K.ank.push([sd * 0.12, AY, kn[2] - back]); K.foot.push({ a: -1.0, yaw: sd * 0.06 });
            K.sho.push([sd * (B.sh - 0.03), shY, shz]); K.top.push([sd * (B.sh - 0.03), shY, shz]);
        }
        K.head = [0, shY + 0.235, shz + 0.045]; K.chest = [0, (shz - pel[2]) * 0.78];
        bendUp(K, B, o.fold);
        K.armAt = hangArms(B, K);
        return K;
    }
    /**
     * Riku kneeling, as cast/rikufig.js's draw options (RikuFig.kneel calls it). x, z: his knees'
     * mark; o.psi: the way he faces (to her). The solo's pier (bars 113–115):
     *   take 0…1: his right hand goes out to the walkman she holds out (o.walkmanAt, a world point,
     *     AkaneFig.HELD's) and closes over it (from 0.85); at 1 it is his, in his hand.
     *   clip 0…1: his right hand carries it to his belt (on it from 0.65) and comes back to hang
     *     (without o.clip: on his belt as soon as take is 1).
     *   phonesTo 0…1: both hands up to the cups round his neck (to 0.3), then the headphones off his
     *     neck (spread, forward) and over her ears (o.phonesAt { l, r, crown }, world points,
     *     AkaneFig.EARS's), the band over her crown; at 1 they are hers (she draws them; his
     *     phones: false). Her head hides what of his far hand and cup is behind it.
     *   Without her points: the walkman and her head 0.4 m in front of him at her crouch's height.
     * Postcard 2 (bar 112): hands: 'boards': spent, sat back towards his heels, bowed, his arms
     * straight down to the boards, the hands flat on them, the head hanging. o.wear: passed on.
     * o.y0: the floor's height (the world points' y less it); o.proj, o.paint: the shot's projection
     * and light (to draw the walkman in his hand).
     */
    function kneelFig(x, z, o = {}) {
        const { t, take = 0, clip, walkmanAt, phonesTo = 0, phonesAt, hands, proj, paint, y0 = 0, look, ...rest } = o;
        const B = BUILD.riku, psi = o.psi ?? 0, f = frameAt(x, z, psi);
        const boards = hands === 'boards', tk = clamp(take), p = clamp(phonesTo), cl = clip !== undefined ? clamp(clip) : tk >= 1 ? 1 : 0;
        const S = boards ? { sitBack: 0.5, fold: 1.1 } : { sitBack: 0.22 * (1 - smooth(0, 0.6, tk)) * (1 - smooth(0, 0.3, p)) + 0.1 * smooth(0.2, 1, cl) * (1 - smooth(0, 0.3, p)), fold: 0.08 + 0.1 * Math.sin(Math.PI * tk) * (1 - cl) };
        const K = kneel(B, S), rig = (P) => [P[0], P[1] - y0, P[2]];
        const held = walkmanAt ? rig(walkmanAt) : f.W([0.02, 0.6, 0.38]);
        const ears = phonesAt ? [rig(phonesAt.l), rig(phonesAt.r)] : [f.W([-0.075, 0.86, 0.42]), f.W([0.075, 0.86, 0.42])], crown = phonesAt ? rig(phonesAt.crown) : f.W([0, 0.98, 0.42]);
        // (each of his hands to the ear on its side: his left to the one further to his left)
        const byS = f.O(ears[0])[0] < f.O(ears[1])[0] ? ears : [ears[1], ears[0]], headC = add(mul(add(byS[0], byS[1]), 0.5), [0, 0.03, 0]);
        if (boards) {
            // (ref: kneeling exhausted, the hands flat on the floor in front of the knees, the arms straight)
            K.armAt = [0, 1].map((i) => { const sd = i ? 1 : -1, Sh = shoOf(K, i); return armTo(B, Sh, [sd * 0.19, 0.035, 0.3], [sd * 0.18, 0, 1], [0, 1, 0], [sd, 0.1, -0.2], FLAT_HAND); });
        } else {
            // the right hand: out to the walkman, over it; to his belt with it; back to hang
            const Sr = shoOf(K, 1), hang = K.armAt[1];
            const Ho = f.O(held), uT = unit([-0.25, -0.3, 1]), nT = ortho([0, 1, 0.3], uT), atW = { w: sub(add(Ho, mul(nT, 0.03)), mul(uT, 0.065)), fist: { u: uT, n: nT }, pose: tk >= 0.85 ? WALKMAN_GRIP : REACH_SOFT };
            const Bo = [0.165, K.pel[1] + 0.03, 0.07], uB = unit([0.1, -1, 0.2]), nB = ortho([1, 0, 0.35], uB), atB = { w: sub(add(Bo, mul(nB, 0.03)), mul(uB, 0.065)), fist: { u: uB, n: nB }, pose: WALKMAN_GRIP };
            const sw = [1, -0.5, -0.4];
            let R = tk > 0 ? armMix(B, Sr, hang, atW, smooth(0, 1, tk), sw) : hang;
            if (tk >= 0.85 && R.pose !== WALKMAN_GRIP) R = { ...R, pose: WALKMAN_GRIP };
            if (cl > 0) R = cl < 0.65 ? armMix(B, Sr, atW, atB, smooth(0, 0.65, cl), sw) : armMix(B, Sr, atB, { ...hang, pose: hang.pose }, smooth(0.65, 1, cl), sw);
            K.armAt[1] = R;
        }
        const inHand = !boards && tk >= 1 && cl < 0.65, onBelt = boards ? rest.walkman : cl >= 0.65;
        // the head: on the walkman she holds out, then on her face; bowed and hanging on the boards
        const aim = lookOf(f, K.head, look ?? (tk < 1 && !boards ? held : headC));
        const V = o.camera && Hand3.view(o.camera);
        // her head as a box his far hand goes behind (Hand3's o.behind)
        const headBox = () => { const e1 = unit(sub(byS[1], byS[0])), up = ortho([0, 1, 0], e1); return V.box({ c: headC, ax: [e1, up, cross3(e1, up)], h: [0.1, 0.135, 0.115] }); };
        // (the hands up to the cups by 0.3, the headphones on her by 0.86, the hands away from them after)
        const hk = smooth(0, 0.3, p) * (1 - smooth(0.86, 1, p));
        // the walkman in his right hand: its back on his palm, its length along his fingers
        const walkmanHeld = (A) => (g) => {
            if (!proj || typeof Walkman === 'undefined') return;
            const u = A.fist.u, n = A.fist.n, v = cross3(u, n), Hc = sub(add(A.w, mul(u, 0.065)), mul(n, 0.03));
            const oo = sub(sub(Hc, mul(u, 0.056)), mul(n, 0.015)), c = { cc: (q) => { const r = proj(q[0], q[1], q[2]); return [r[0] / r[2], -r[1] / r[2], 1000 / r[2]]; }, cx: 0, cy: 0, F: 1000, eye: o.camera ? o.camera.eye : proj.eye };
            Walkman.draw(g, c, { o: f.W(oo), U: f.Wd(v), D: f.Wd(u), N: f.Wd(n) }, { play: 0, spin: 0, t: 0, L: paint ?? ((col) => col), LV: o.light ?? [-0.8, 0.45, -0.4] });
        };
        // the hands on the cups (cast/rikufig.js's «Headphones on» grips, RikuFig.CUPN and CUPG, the
        // same placings): round his neck the fingers hooked over the cup's front rim, the thumb
        // along its side; from his ears on the palm on the shell, the fingers up over its rim, the
        // back of the hand out; the hand's frame turning from the one to the other as the cup rises
        // (ref: Burst «woman wears headphones with one hand up smiling», the approved grip's; and
        // hands putting headphones on someone else's head, the scratchpad's refs/phones2/)
        const CUPN = { index: [28, 52, 34, 4], middle: [30, 56, 34, 0], ring: [34, 58, 34, -4], little: [38, 58, 32, -9], thumb: { out: 14, down: 18, nail: [0, 0.8, 0.6], bend: [10, 14] } };
        const CUPG = { index: [20, 30, 16, 4], middle: [22, 32, 16, 0], ring: [26, 34, 16, -3], little: [30, 36, 16, -7], thumb: { out: 30, down: 30, nail: [0, 0.75, 0.66], bend: [12, 18] } };
        const onG = (i, Cp) => { const sd = i ? 1 : -1, u = unit(add(mul(Cp.a, 0.75), mul(Cp.b, sd * 0.66))); return { w: add(add(Cp.c, mul(Cp.n, -(Cp.shell + 0.018))), mul(u, -0.05)), u, n: mul(Cp.n, -1) }; };
        const neckG = (i, Cp) => { const u = unit(add(mul(Cp.n, 0.85), mul(Cp.a, 0.5))), n = unit(add(mul(Cp.a, -0.85), mul(Cp.n, 0.45))), touch = add(add(Cp.c, mul(Cp.a, -(Cp.r + 0.004))), mul(Cp.n, -0.003)); return { w: add(add(touch, mul(u, -0.09)), mul(n, 0.015)), u, n }; };
        const mixG = (a, b, k) => ({ w: mix3(a.w, b.w, k), u: unit(mix3(a.u, b.u, k)), n: unit(mix3(a.n, b.n, k)) });
        // (the headphones' way: up onto his own ears by 0.4 (o.hp.k), off his head, onto hers by 1; RikuFig.draw's o.hp.to)
        const kk = clamp((p - 0.3) / 0.56);
        const grip = (cw, at) => K.armAt.map((A0, i) => {
            let G = { w: f.W(A0.w), u: f.Wd(A0.fist.u), n: f.Wd(A0.fist.n) }, pose = A0.pose, sw = f.Wd(sub(A0.e, shoOf(K, i)));
            if (p > 0 && !boards) {
                const sd = i ? 1 : -1, kG = smooth(0.02, 0.3, kk), H = mixG(neckG(i, cw[i]), onG(i, cw[i]), kG);
                G = mixG(G, H, hk); pose = Hand3.blend(A0.pose, Hand3.blend(CUPN, CUPG, kG), hk);
                sw = f.Wd(mix3([sd * 0.5, -1, 0.15], [sd, -0.5, 0.15], kG));
            }
            const arm = { ...Hand3.place({ shoulder: at.shoulder[i], wrist: G.w, u: G.u, w: G.n, pose, side: i ? 'right' : 'left', upper: B.upper, fore: B.fore, size: 0.97, swivel: sw }), few: true };
            if (p > 0 && p < 1 && V) arm.behind = [headBox()];
            if (i === 1 && inHand && p <= 0) arm.late = walkmanHeld(A0);
            return arm;
        });
        const nod = boards ? 0.6 : (aim ? aim.nod : 0.2) + 0.08;
        return {
            floor: 0.85, ...rest, psi, walk: { kneel: S }, grip: o.camera ? grip : undefined, turn: boards ? 0 : aim ? aim.turn : 0, nod, walkman: onBelt,
            phones: p >= 1 ? false : rest.phones, hp: p > 0 && p < 1 ? { k: smooth(0, 0.4, kk), kf: smooth(0, 0.4, kk), to: { ears: byS, crown, k: kk, occ: { c: headC, r: [0.1, 0.135] } }, neckSide: true } : { ...(rest.hp ?? {}), neckSide: true },
        };
    }

    // On a bench (o.seat: its top's height over his floor): sat upright, leaning back a little, the
    // thighs along the seat, the shins down to the floor, the feet flat, the hands loose on his
    // thighs (ref: a young man sitting on a train's bench seat, side-on).
    function seatK(B, o) {
        const sY = o.seat, pel = [0, sY + 0.085, 0.02], Lt = B.shY - 0.012 - B.hipY, shz = pel[2] - 0.035, shY = pel[1] + Lt * 0.995;
        const K = { B, dy: pel[1] - (B.thigh + B.shin + B.ank), ph: 0, still: true, sit: 1, pel, yawP: 0, yawC: 0, drop: 0, list: 0, listC: 0, chest: [0, (shz - pel[2]) * 0.78], hip: [], knee: [], ank: [], foot: [], sho: [], top: [], lagX: 0, lagY: 0 };
        for (const i of [0, 1]) {
            const sd = i ? 1 : -1, h = [sd * B.hj, pel[1], pel[2]], a = [sd * 0.13, B.ank, 0.5 + (i ? 0.03 : 0)];
            K.hip.push(h); K.knee.push(kneeOf(h, a, B.thigh, B.shin, sd).knee); K.ank.push(a); K.foot.push({ a: 0, yaw: sd * 0.18 });
            K.sho.push([sd * (B.sh - 0.03), shY, shz]); K.top.push([sd * (B.sh - 0.03), shY, shz]);
        }
        K.head = [0, shY + 0.235, shz + 0.045];
        K.armAt = [0, 1].map((i) => { const sd = i ? 1 : -1; return armTo(B, shoOf(K, i), [sd * 0.125, sY + 0.19, 0.3], [sd * 0.05, -0.35, 1], [sd * 0.25, 1, 0], [sd, -0.3, -0.6], SIT_SLACK); });
        return K;
    }

    // On the deck with his back to a post (the solo's roof: the tank stand's front right leg): sat
    // on his seat, the knees drawn up, the feet flat, the back leaning a little; the forearms
    // resting on his knees, the hands hanging loose in front of his shins, the approved hanging
    // hand (STAND_HAND) (ref: a young man sitting on the ground, knees up, forearms on his knees,
    // hands dangling; scratchpad refs/ground/). o.meet { at } (his own frame: her right temple
    // as she rests on him): he sits towards her, his hips at most 10 cm across, his shoulders
    // leaning after them at most 9 cm, his back's lean set by its depth (5° to 20°), his left
    // shoulder lifted or dropped at most 4 cm, so his left shoulder's top is under it: placed
    // so for the whole shot (he does not move as her head comes down)
    // (his left shoulder's top over its joint, 4 cm in towards the neck: the shirt's top there,
    // measured on him alone level with his shoulders, from in front and from behind)
    const MEET_TOP = [0.042, 0.081, 0];
    function groundK(B, o) {
        const Lt = B.shY - 0.012 - B.hipY, m = o.meet?.at, so = B.sh - 0.03;
        const dzT = m ? clamp(m[2], -Lt * Math.sin(0.35), -Lt * Math.sin(0.09)) : -Lt * Math.sin(0.17);
        const dx = m ? m[0] - (-so + MEET_TOP[0]) : 0, hx = clamp(dx * 0.6, -0.1, 0.1), sx = clamp(dx - hx, -0.09, 0.09);
        const pel = [hx, 0.105, 0], shY = pel[1] + Math.sqrt(Math.max(0.01, Lt * Lt - dzT * dzT - sx * sx)), shz = pel[2] + dzT;
        const K = { B, dy: pel[1] - (B.thigh + B.shin + B.ank), ph: 0, still: true, sit: 1, pel, yawP: 0, yawC: 0, drop: 0, list: 0, listC: 0, chest: [hx + sx * 0.6, dzT * 0.78], hip: [], knee: [], ank: [], foot: [], sho: [], top: [], lagX: 0, lagY: 0 };
        for (const i of [0, 1]) {
            const sd = i ? 1 : -1, h = [hx + sd * B.hj, pel[1], pel[2]], a = [hx + sd * (i ? 0.15 : 0.12), B.ank, i ? 0.5 : 0.54];
            K.hip.push(h); K.knee.push(elbowAt(h, a, B.thigh, B.shin, [sd * 0.15, 1, 0.3])); K.ank.push(a); K.foot.push({ a: 0, yaw: sd * 0.12 });
            // (leaning to a side drops that side's shoulder; half as far as the lean's turn would,
            // the back bending into it)
            K.sho.push([hx + sx + sd * so, shY - (0.5 * sd * sx * so) / Lt, shz]); K.top.push(K.sho[i]);
        }
        if (m) {
            const r = clamp(m[1] - (K.sho[0][1] + MEET_TOP[1]), -0.04, 0.04);
            K.sho[0] = add(K.sho[0], [0, r, 0]); K.top[0] = K.sho[0]; K.sho[1] = add(K.sho[1], [0, r * 0.33, 0]); K.top[1] = K.sho[1];
        }
        const sC = mul(add(K.sho[0], K.sho[1]), 0.5);
        K.head = [sC[0], sC[1] + 0.235, sC[2] + 0.045];
        // the forearms over the knees, the wrists just past them on their inner side, the hands
        // hanging, their backs forward and out, the elbows out and down beside the thighs
        K.armAt = [0, 1].map((i) => { const sd = i ? 1 : -1, kn = K.knee[i]; return armTo(B, shoOf(K, i), add(kn, [-sd * 0.03, 0.025, 0.05]), [-sd * 0.12, -0.9, 0.35], [sd * 0.3, 0.3, 0.9], [sd * 0.8, -0.4, -0.2], STAND_HAND); });
        return K;
    }

    // The lolly in his hand (the crossing): its stick, pale wood with its grain, into his fist; the
    // soda ice on it, a flat bar with round shoulders, a bite out of its top corner, frosted (pale
    // specks), a cold highlight down its lit edge. Lw: { c (the stick's middle in his fist), a (up
    // the stick), wd (across the bar) } in the world; proj, paint: the shot's projection and light.
    function lolly(g, proj, paint, Lw, eye) {
        const tone = (c, k) => P.css(paint ? paint(pc(c), k) : pc(c)), ink = tone('#4a3a3a', 0);
        const fN = unit(cross3(Lw.wd, Lw.a)), toE = eye ? dot(sub(eye, Lw.c), fN) : 1, nf = toE >= 0 ? fN : mul(fN, -1);
        const at = (s, h, side) => { const q = add(Lw.c, add(mul(Lw.a, h), add(mul(Lw.wd, s), mul(nf, side * LOLLY.d * 0.5)))), r = proj(q[0], q[1], q[2]); return [r[0], r[1]]; };
        // the stick
        const sw = LOLLY.sw / 2, st = [[-sw, LOLLY.stick[0]], [sw, LOLLY.stick[0]], [sw, LOLLY.ice[0] + 0.03], [-sw, LOLLY.ice[0] + 0.03]].map(([s, h]) => at(s, h, 0));
        Cel.piece(g, { shape: st, fill: tone('#e6cc98', 0.4), line: { w: Cel.LINE * 0.55, color: ink }, seed: 'lst' });
        Cel.line(g, [at(sw * 0.2, LOLLY.stick[0] + 0.01, 0), at(-sw * 0.1, LOLLY.ice[0], 0)], { w: Cel.LINE * 0.3, color: tone('#c39f68', 0), seed: 'lsg' });
        // the ice's outline across its face: the round shoulders, the bite out of the top's right corner
        const W2 = LOLLY.w / 2, h0 = LOLLY.ice[0], h1 = LOLLY.ice[1], rr = 0.013, bx = W2 - 0.006, by = h1 + 0.004, br = 0.0135;
        const top = (s) => { const ex = Math.abs(s) - (W2 - rr); let y = ex > 0 ? h1 - rr + Math.sqrt(Math.max(0, rr * rr - ex * ex)) : h1; if (Math.abs(s - bx) < br) y = Math.min(y, by - Math.sqrt(br * br - (s - bx) ** 2)); return y; };
        const outline = []; outline.push([-W2, h0 + 0.004], [W2, h0 + 0.004]);
        for (let k = 0; k <= 28; k++) { const s = W2 - (k / 28) * 2 * W2; outline.push([s, top(s)]); }
        const back = outline.map(([s, h]) => at(s, h, -1)), face = outline.map(([s, h]) => at(s, h, 1));
        Cel.piece(g, { shape: back, fill: tone('#5fa9cf', -0.4), line: { w: Cel.LINE * 0.55, color: ink }, seed: 'lbk' });
        const lit = [[-W2 + 0.004, h0 + 0.008], [-W2 + 0.011, h0 + 0.008], [-W2 + 0.011, h1 - 0.016], [-W2 + 0.004, h1 - 0.012]].map(([s, h]) => at(s, h, 1));
        Cel.piece(g, { shape: face, fill: tone('#8ed2ec', 0.5), line: { w: Cel.LINE * 0.55, color: ink }, seed: 'lfc', shade: [[outline.filter(([s]) => s > W2 * 0.35).map(([s, h]) => at(s, h, 1)).concat([at(W2 * 0.35, h0 + 0.004, 1)]), tone('#73bfe2', 0.1)], [lit, tone('#dff5fc', 0.9)]] });
        // the frost: pale specks over the face (fixed places on the bar)
        g.fillStyle = tone('#e8f8fd', 0.8);
        for (let k = 0; k < 14; k++) { const s = (((k * 0.618) % 1) - 0.5) * LOLLY.w * 0.8, h = h0 + 0.01 + ((k * 0.381) % 1) * (h1 - h0 - 0.025), q = at(s, h, 1), r = Math.max(0.6, Math.hypot(...sub([...at(0, 0.001, 1), 0], [...at(0, 0, 1), 0])) * 1.2); g.beginPath(); g.arc(q[0], q[1], r, 0, TAU); g.fill(); }
    }

    /**
     * Riku standing, as cast/rikufig.js's draw options (RikuFig.stand calls it): o.step and stance's
     * options, and anything draw takes (camera for the hands). The solo and verse 3:
     *   look: a world point [x, y, z] (y over his floor; the head turns and bows to it, the chest
     *     takes what the neck cannot), [x, z] (at his eyes' height), 'up', 'akane' (to his right).
     *   lookUp 0…1: the head laid back, the chest back a little (alone in the column).
     *   reach 0…1: the right hand up and out to her face, open, the palm leading (`hand`).
     *   reachUp 0…1: the right arm up into the light, the hand open and spread (`hand-2`); with it,
     *     step 0…1 is a step IN (forward): the right foot 0.42 m on, the weight and the hips onto it.
     *   lolly 0…1: eating an ice lolly in his right hand (to his mouth for a bite every bar, on t).
     */
    function standFig(x, z, o = {}) {
        const { step, feet, foot0, foot1, torso, lean, on, t, look, lookUp = 0, reach = 0, reachUp, lolly: lo = 0, proj, paint, y0, ...rest } = o, B = BUILD.riku;
        // (a look further round than the head and chest go turns him: psi less the look's body)
        const aim = lookOf(frameAt(x, z, o.psi ?? 0), [0, B.H - B.head / 2 - 0.03, 0], look), psi = (o.psi ?? 0) - (aim ? aim.body : 0), f = frameAt(x, z, psi);
        const up = reachUp !== undefined, lu = smooth(0, 1, clamp(lookUp));
        const S = { step: up ? undefined : step, stepIn: up ? clamp(step ?? 0) : undefined, feet, foot0, foot1, torso: torso ?? (aim && aim.torso ? aim.torso : undefined), lean: lean ?? (lu > 0 ? -0.025 * lu : undefined), on };
        const K = stance(B, S), Sr = shoOf(K, 1);
        let held = null, bite = 0;
        if (reach > 0) K.armAt[1] = armMix(B, Sr, K.armAt[1], { w: add(Sr, [-0.1, 0.03, 0.4]), fist: { u: [-0.2, 0.45, 1], n: [1, 0, -0.15] }, pose: REACH_SOFT }, smooth(0, 1, clamp(reach)), [1, -0.6, -0.5]);
        if (up && reachUp > 0) K.armAt[1] = armMix(B, Sr, K.armAt[1], { w: add(Sr, [-0.04, 0.5, 0.16]), fist: { u: [-0.04, 1, 0.3], n: [0.1, 0.05, -1] }, pose: REACH_UP }, smooth(0, 1, clamp(reachUp)), [1, 0.1, -0.2]);
        if (lo > 0) {
            // a bite at the top of every bar (on twos): the ice's top to his mouth, its stick
            // leaning in; between, held at his chin's height in front of him
            const bt = 60 / 147.7, tt = t !== undefined ? Math.floor(t * 12 + 1e-6) / 12 : 2 * bt, ph = (((tt / (4 * bt)) % 1) + 1) % 1;
            bite = ph < 0.4 ? Math.sin((Math.PI * ph) / 0.4) : 0;
            const mouth = add(K.head, [0, -0.07, 0.09]), ax = unit(mix3([-0.12, 1, -0.05], [-0.15, 1, -0.5], bite));
            const tip = mix3(add(K.head, [0.06, -0.14, 0.25]), add(mouth, [0.01, 0, 0.015]), bite), sc = sub(tip, mul(ax, LOLLY.ice[1])), u = ortho([-0.25, 0.1, 1], ax), n = cross3(ax, u);
            // (the forearm up from the elbow at his side, the knuckles forward, not across his chest)
            K.armAt[1] = armTo(B, Sr, sub(sc, add(mul(u, STICK_AT[0]), mul(n, STICK_AT[2]))), u, n, [1, -1, -0.15], STICK_GRIP);
            const A = K.armAt[1], ua = A.fist.u, na = A.fist.n, a = cross3(ua, na);
            held = { c: add(A.w, add(mul(ua, STICK_AT[0]), mul(na, STICK_AT[2]))), a, wd: unit(cross3([0, 0, 1], a)) };
        }
        const grip = (cups, at) => handsOn(B, K, f.W, f.Wd)(cups, at).map((arm, i) => (i === 1 && held && proj ? { ...arm, late: (g) => lolly(g, proj, paint, { c: f.W(held.c), a: f.Wd(held.a), wd: f.Wd(held.wd) }, o.camera ? o.camera.eye : null) } : arm));
        const head = {};
        if (aim) { head.turn = aim.turn; head.nod = aim.nod; }
        if (lu > 0) head.nod = lerp(head.nod ?? 0, -0.8, lu);
        if (bite > 0) head.nod = (head.nod ?? 0) + 0.06 * bite;
        return { ...head, ...rest, psi, walk: { stance: S }, grip: o.camera ? grip : undefined };
    }
    /**
     * Leaning (the video shop at night): his shoulder against an upright, watching her. o.lean
     * { upright: [x, z] (the world), y0, y1, side }: he leans the shoulder on the upright's side
     * (o.lean.side only where it is straight behind him) against it, 7 cm off its middle; the hips
     * go a quarter of the way, the feet stay out from under him. o.look as stand's. The arms hang.
     */
    function leanFig(x, z, o = {}) {
        const { t, look, lean: ln = {}, proj, paint, y0, ...rest } = o, B = BUILD.riku;
        const aim = lookOf(frameAt(x, z, o.psi ?? 0), [0, B.H - B.head / 2 - 0.03, 0], look), psi = (o.psi ?? 0) - (aim ? aim.body : 0), f = frameAt(x, z, psi);
        const U0 = ln.upright ? f.O([ln.upright[0], 0, ln.upright[1]]) : [-0.3, 0, -0.1], sd = Math.abs(U0[0]) > 0.04 ? Math.sign(U0[0]) : ln.side === 'right' ? 1 : -1;
        const sh0 = [sd * (B.sh - 0.03), B.shY - 0.012, 0], toU = [U0[0] - sh0[0], 0, U0[2] - sh0[2]], dU = len(toU), dl = dU > 0.07 ? mul(unit(toU), Math.min(0.3, dU - 0.07)) : [0, 0, 0];
        const S = { feet: [[-0.11 - dl[0] * 0.2, 0.05 - dl[2] * 0.35], [0.11 - dl[0] * 0.2, 0.0 - dl[2] * 0.35]], on: sd * 0.6, torso: aim && aim.torso ? aim.torso : 0, shift: mul(dl, 0.25), shear: mul(dl, 0.75) };
        const K = stance(B, S), head = aim ? { turn: aim.turn, nod: aim.nod } : {};
        return { ...head, phones: false, walkman: false, ...rest, psi, walk: { stance: S }, grip: o.camera ? handsOn(B, K, f.W, f.Wd) : undefined };
    }

    /** A standing or walking figure's skeleton (K: joints in its own frame) and its frame on the shot's camera (F.S: own frame → [X, Y, s, depth]): for a body drawn by its own file. */
    function rig(who, cam, x, z, o = {}) {
        const q = { ...(typeof who === 'string' ? CAST[who] : who), ...o }, B = BUILD[q.build ?? 'woman'], K = poseOf(B, q), F = frame(cam, x, z, q.psi ?? 0);
        return { B, K, F, s0: F.S([0, 0, 0])[2] };
    }

    return { draw, cat, shoulders, rig, sheetCam, CAST, ACT, C, BUILD, walk, run, runFig, RUN_FIST, RUN_OPEN, sit, sitFig, SIT_SLACK, CAN_GRIP, stance, standFig, pivotAt, dust, STAND_HAND, kneel, kneelFig, leanFig, lookOf, lolly, LOLLY };
})();
