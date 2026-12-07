// i-ran · the avenue's people: Mob. Needs Cel, CelPaint, CelFilm.
//
// The crowd of a background: people at the stalls and people going home. Each one is a body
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
//       stride (m to a cycle), up (0…1: it lifts its head), look (−1…1: it turns its head),
//       shade (−1 | 1: the screen side its second tone is on), and anything of the cast's.
//   Mob.cat(g, cam, x, z, L, o)         a tabby sitting on the floor, seen from behind.
//       o: tail (its tip, 0…1), up (it looks up), ear (±1: that ear turns)
//   Mob.sheetCam(X, Y, S, dist)         a camera for a model sheet: the floor point (0, 0) at
//       (X, Y), S units to the metre there, seen from eye height at dist metres
// cam: (x, y, z) → [X, Y, s] in the frame's units, with cam.eye = [x, y, z].
// L: the light, (paint, k) → paint with k how the surface takes it (−1 turned away … 1
// facing), or a number for a sheet with no place in it (0 dusk … 1 lamps).
const Mob = (() => {
    const P = CelPaint, pc = (c) => P.C(CelFilm.paint(c));
    const TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u;
    const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
    // vectors in a body's own frame: [to its right, up, forward], in metres
    const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(a[0], a[1], a[2]), unit = (a) => mul(a, 1 / (len(a) || 1)), mix3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
    const pt = (X, Y, k) => (k ? [X, Y, 1] : [X, Y]);
    // the reference's colours, measured on it, and their neighbours
    const C = Object.fromEntries(Object.entries({
        skin: '#efbda3', hair: '#2b272d', hairBrown: '#4f3a35', grey: '#c9c3c6',
        olive: '#807b52', jeans: '#aac5be', cream: '#f0e3d2', pink: '#e2a2b0', stone: '#bfc3bd', mustard: '#e4aa52', white: '#f1e9df',
        rust: '#b9685a', sage: '#9db091', navy: '#454c66', lilac: '#a48aa6', sand: '#d8c39c', teal: '#6f9f99', denim: '#7f97b4',
        gakuran: '#3b3d52', suit: '#878b9c', tie: '#b0505a', gold: '#dcb45e',
        belt: '#5c4038', sandal: '#6a3b34', shoe: '#70504a', shoeDark: '#3b3137', sole: '#cdb8a8', leather: '#7a5646', canvas: '#c6b188', paper: '#c9a77c', plastic: '#f1ece2', leek: '#8fb57c', leekPale: '#edf0da', red: '#c95f56',
        fur: '#b99872', furDark: '#735642',
    }).map(([k, v]) => [k, pc(v)]));
    const paint = (c) => (typeof c === 'string' ? (c[0] === '#' ? pc(c) : C[c]) : c);

    // ------------------------------------------------------------------ light, line
    const DUSK = pc('#6c66b4'), LAMP = pc('#fff0cf'), FLOOR = P.css(pc('#7a7096'));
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
    const xy = (p) => [p[0], p[1]];

    // ------------------------------------------------------------------ builds
    // Heights of a body standing straight, half widths [across, deep], bone lengths. The
    // reference's people are about six and a half heads tall, the men of a street nearer seven.
    const BUILD = {
        woman: { H: 1.58, head: 0.23, headW: 0.166, neck: 0.05, neckY: 1.323, sh: 0.16, shY: 1.268, armY: 1.165, chest: [0.142, 0.1], waistY: 1.0, waist: [0.112, 0.085], hipY: 0.86, hip: [0.165, 0.115], hj: 0.08, crotchY: 0.76, thigh: 0.39, shin: 0.385, ank: 0.07, upper: 0.26, fore: 0.225, limb: 0.9, foot: 0.225 },
        girl: { H: 1.55, head: 0.235, headW: 0.17, neck: 0.047, neckY: 1.292, sh: 0.15, shY: 1.238, armY: 1.135, chest: [0.132, 0.092], waistY: 0.985, waist: [0.105, 0.08], hipY: 0.85, hip: [0.155, 0.108], hj: 0.076, crotchY: 0.75, thigh: 0.385, shin: 0.378, ank: 0.068, upper: 0.255, fore: 0.22, limb: 0.86, foot: 0.22 },
        boy: { H: 1.7, head: 0.24, headW: 0.172, neck: 0.056, neckY: 1.428, sh: 0.19, shY: 1.372, armY: 1.262, chest: [0.165, 0.105], waistY: 1.07, waist: [0.135, 0.095], hipY: 0.93, hip: [0.158, 0.11], hj: 0.082, crotchY: 0.82, thigh: 0.425, shin: 0.415, ank: 0.072, upper: 0.29, fore: 0.25, limb: 0.95, foot: 0.255 },
        man: { H: 1.72, head: 0.235, headW: 0.165, neck: 0.06, neckY: 1.455, sh: 0.205, shY: 1.398, armY: 1.285, chest: [0.18, 0.115], waistY: 1.08, waist: [0.155, 0.105], hipY: 0.94, hip: [0.168, 0.115], hj: 0.085, crotchY: 0.83, thigh: 0.43, shin: 0.42, ank: 0.075, upper: 0.295, fore: 0.255, limb: 1.05, foot: 0.265 },
        granny: { H: 1.47, head: 0.22, headW: 0.16, neck: 0.05, neckY: 1.22, sh: 0.162, shY: 1.165, armY: 1.065, chest: [0.158, 0.118], waistY: 0.93, waist: [0.148, 0.115], hipY: 0.8, hip: [0.178, 0.125], hj: 0.08, crotchY: 0.7, thigh: 0.36, shin: 0.35, ank: 0.068, upper: 0.25, fore: 0.215, limb: 1.0, foot: 0.215 },
    };
    // A limb's half widths down its bones, [share of the bone, outer side, inner side]: bare
    // legs (the reference's girl), trousers, arms.
    const THIGH = [[0, 0.086, 0.07], [0.3, 0.08, 0.072], [0.62, 0.066, 0.063], [0.88, 0.054, 0.052], [1, 0.05, 0.049]];
    const SHIN = [[0.1, 0.051, 0.048], [0.22, 0.055, 0.05], [0.34, 0.055, 0.054], [0.48, 0.048, 0.053], [0.64, 0.038, 0.042], [0.8, 0.03, 0.032], [0.92, 0.027, 0.028], [1, 0.029, 0.03]];
    const troT = (B) => { const w = B.hip[0] + 0.008 - B.hj; return [[-0.12, w, 0.05], [0.12, w * 1.03, 0.082], [0.5, w * 0.99, 0.08], [0.82, 0.08, 0.075], [1, 0.077, 0.073]]; };
    const TRO_S = [[0.2, 0.075, 0.072], [0.45, 0.073, 0.071], [0.7, 0.072, 0.07], [0.88, 0.073, 0.072], [0.985, 0.075, 0.074]];
    const ARM_U = [[0, 0.046, 0.046], [0.25, 0.047, 0.046], [0.6, 0.042, 0.041], [1, 0.036, 0.035]];
    const ARM_F = [[0.15, 0.039, 0.038], [0.45, 0.036, 0.035], [0.8, 0.028, 0.027], [1, 0.025, 0.024]];
    const SOLE = [[0, 0], [0.012, 0.024], [0.05, 0.033], [0.11, 0.04], [0.165, 0.047], [0.205, 0.04], [0.232, 0.018], [0.238, -0.005], [0.225, -0.028], [0.185, -0.04], [0.12, -0.03], [0.05, -0.03], [0.012, -0.022]];
    // a shoe's upper over the sole: [at the heel, at the instep, at the toe], the sole's thickness
    const SHOES = { flat: [0.052, 0.034, 0.02, 0.008], sneaker: [0.062, 0.054, 0.03, 0.014], loafer: [0.06, 0.05, 0.03, 0.012], sandal: [0.062, 0.05, 0.02, 0.009] };

    // ------------------------------------------------------------------ a place, a camera
    // A body at (x, z) on the floor, heading psi (0: its back to us, away down +z).
    function frame(cam, x, z, psi) {
        const c = Math.cos(psi), s = Math.sin(psi);
        const D = (p) => [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c];
        const W = (p) => { const d = D(p); return [x + d[0], d[1], z + d[2]]; };
        const S = (p) => { const w = W(p), q = cam(w[0], w[1], w[2]); return [q[0], q[1], q[2], w[2]]; };
        return { W, D, S, eye: cam.eye };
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
    // o.wave(θ) a factor on its radius. l, r: its ends on screen; near: the half we see, from
    // l to r; far: the other.
    function ring(F, c, a, b, o = {}) {
        const n = o.n ?? 24, pts = [], cy = Math.cos(o.yaw ?? 0), sy = Math.sin(o.yaw ?? 0);
        for (let i = 0; i < n; i++) {
            const th = (i / n) * TAU, k = o.wave ? o.wave(th) : 1, r0 = a * k * Math.cos(th), f0 = b * k * Math.sin(th);
            pts.push(F.S([c[0] + r0 * cy - f0 * sy, c[1], c[2] + r0 * sy + f0 * cy]));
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
    // from its heel to its ball, and leaves from the toes; the hips are as high as the legs
    // that stand allow.
    function walk(B, ph, o = {}) {
        const Ls = (o.stride ?? 1.15) / 2, ST = 0.62, A0 = 0.3, A1 = -(0.5 + 0.75 * Ls), hip0 = B.thigh + B.shin + B.ank, legL = B.thigh + B.shin;
        const rot = (a, x, y) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
        const flat = (q) => Ls * ST * (1 - (2 * q) / ST);
        const heel = (q, a) => { const [x, y] = rot(a, 0.055, B.ank); return [flat(q) - 0.055 + x, y]; };
        const ball = (q, a) => { const [x, y] = rot(a, -0.13, B.ank); return [flat(q) + 0.13 + x, y]; };
        const leg = (p) => {
            p = ((p % 1) + 1) % 1;
            if (p < 0.1) { const a = A0 * (1 - p / 0.1); return { a, at: heel(p, a) }; }
            if (p < 0.4) return { a: 0, at: [flat(p), B.ank] };
            if (p < ST) { const u = (p - 0.4) / (ST - 0.4), a = A1 * u * u; return { a, at: ball(p, a) }; }
            const u = (p - ST) / (1 - ST), a0 = ball(ST, A1), a1 = heel(0, A0), m = -2 * Ls * (1 - ST);
            const h00 = 2 * u * u * u - 3 * u * u + 1, h10 = u * u * u - 2 * u * u + u, h01 = -2 * u * u * u + 3 * u * u, h11 = u * u * u - u * u;
            return { a: lerp(A1, A0, smooth(0.05, 0.9, u)), at: [h00 * a0[0] + h10 * m + h01 * a1[0] + h11 * m, lerp(a0[1], a1[1], smooth(0, 1, u)) + 0.03 * Math.sin(Math.PI * u)], air: true };
        };
        const L2 = [leg(ph + 0.5), leg(ph)], c1 = Math.cos(TAU * ph), s1 = Math.sin(TAU * ph), amp = Ls / 0.575;
        const sway = 0.02 * s1, yawP = 0.1 * c1 * amp, yawC = -0.12 * c1 * amp, drop = 0.012 * s1, base = 0.065;
        const hipAt = (i, y) => { const sd = i ? 1 : -1; return [sway + sd * B.hj * Math.cos(yawP), y + sd * drop, sd * B.hj * Math.sin(yawP)]; };
        let pelY = hip0 * 0.985;
        for (const i of [0, 1]) { const sd = i ? 1 : -1, h = hipAt(i, 0), dx = L2[i].at[0] - h[2], dr = sd * base - h[0]; pelY = Math.min(pelY, L2[i].at[1] + Math.sqrt(Math.max(0.04, (legL * 0.992) ** 2 - dx * dx - dr * dr)) - sd * drop); }
        const lean = o.lean ?? 0.012, dy = pelY - hip0, K = { B, dy, ph, pel: [sway, pelY, 0], yawP, yawC, drop, chest: [sway * 0.5, lean], hip: [], knee: [], ank: [], foot: [], sho: [], top: [] };
        for (const i of [0, 1]) {
            const sd = i ? 1 : -1, h = hipAt(i, pelY), q = kneeOf(h, [sd * base, L2[i].at[1], L2[i].at[0]], B.thigh, B.shin, sd);
            K.hip.push(h); K.knee.push(q.knee); K.ank.push(q.ank); K.foot.push({ a: L2[i].a, yaw: sd * 0.16, air: L2[i].air });
            K.sho.push([sway * 0.5 + sd * (B.sh - 0.03) * Math.cos(yawC), B.shY - 0.012 + dy - sd * drop * 0.8, lean + sd * (B.sh - 0.03) * Math.sin(yawC)]);
            K.top.push([sway * 0.5 + sd * (B.sh - 0.08) * Math.cos(yawC), B.shY + 0.04 + dy - sd * drop * 0.5, lean + sd * (B.sh - 0.08) * Math.sin(yawC)]);
        }
        K.head = [sway * 0.3, B.H - B.head / 2 + dy, lean * 2.2];
        return bendUp(K, B, o.stoop);
    }
    // Standing, the weight on one leg (o.on: 1 the right): that hip is higher and out, the
    // other leg is easy, its knee a little bent and its foot ahead and turned out.
    function stand(B, o = {}) {
        const on = o.on ?? 1, hip0 = B.thigh + B.shin + B.ank, sway = 0.04 * on, drop = 0.02 * on, pelY = hip0 - 0.006, lean = o.lean ?? 0;
        const K = { B, dy: pelY - hip0, ph: 0, pel: [sway, pelY, 0], yawP: o.twist ?? 0, yawC: (o.twist ?? 0) * 0.3, drop, chest: [sway * 0.2, lean], hip: [], knee: [], ank: [], foot: [], sho: [], top: [] };
        for (const i of [0, 1]) {
            const sd = i ? 1 : -1, carries = sd === on, h = [sway + sd * B.hj, pelY + sd * drop, 0];
            const q = kneeOf(h, carries ? [sd * 0.075, B.ank, -0.015] : [sd * 0.115, B.ank, 0.07], B.thigh, B.shin, sd);
            K.hip.push(h); K.knee.push(q.knee); K.ank.push(q.ank); K.foot.push({ a: 0, yaw: sd * (carries ? 0.2 : 0.42) });
            K.sho.push([sway * 0.2 + sd * (B.sh - 0.03), B.shY - 0.012 - sd * drop * 0.8, lean]);
            K.top.push([sway * 0.2 + sd * (B.sh - 0.08), B.shY + 0.04 - sd * drop * 0.5, lean]);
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
    function armOf(B, K, i, mode) {
        const sd = i ? 1 : -1, s0 = K.sho[i], U = B.upper, Fo = B.fore;
        if (mode === 'front') { const e = add(s0, [sd * 0.06, -U * 0.97, -0.03]); return { e, w: add(e, mul(unit([-sd * 0.14, 0.02, 0.2]), Fo)) }; }
        if (mode === 'strap') { const e = add(s0, [sd * 0.045, -U * 0.98, -0.01]); return { e, w: add(e, mul(unit([-sd * 0.07, 0.75, 0.6]), Fo)) }; }
        if (mode === 'pocket') { const e = add(s0, [sd * 0.075, -U * 0.94, -0.085]); return { e, w: add(e, mul(unit(sub([K.pel[0] + sd * (B.hip[0] - 0.025), K.pel[1] + 0.035, 0.07], e)), Fo)) }; }
        if (mode === 'carry') { const al = -0.07 * sd * Math.cos(TAU * K.ph), e = add(s0, [sd * 0.035, -U * Math.cos(al), U * Math.sin(al)]); return { e, w: add(e, [0, -Fo * Math.cos(al * 0.4), Fo * Math.sin(al * 0.4) + 0.01]), hand: true, fist: true }; }
        const A = 0.36, al = -A * sd * Math.cos(TAU * K.ph) - 0.04, be = 0.2 + 0.3 * smooth(-A, A, al);
        const e = add(s0, [sd * 0.035, -U * Math.cos(al), U * Math.sin(al)]);
        return { e, w: add(e, [-sd * 0.045 * Math.max(0, al / A), -Fo * Math.cos(al + be), Fo * Math.sin(al + be)]), hand: true };
    }

    // ------------------------------------------------------------------ heads
    // In the head's own units (its height 1, its centre 0, 0; x to screen right, y up).
    const HAIR = {
        bob: [[-0.42, -0.36], [-0.47, -0.12], [-0.47, 0.14], [-0.4, 0.4], [-0.22, 0.56], [0, 0.61], [0.22, 0.56], [0.4, 0.4], [0.47, 0.14], [0.47, -0.12], [0.43, -0.36], [0.38, -0.47, 1], [0.27, -0.43], [0.17, -0.5, 1], [0.05, -0.45], [-0.06, -0.51, 1], [-0.17, -0.45], [-0.27, -0.5, 1], [-0.36, -0.44]],
        thick: [[-0.34, -0.3, 1], [-0.44, -0.1], [-0.48, 0.14], [-0.42, 0.4], [-0.24, 0.58], [0, 0.64], [0.24, 0.58], [0.42, 0.4], [0.48, 0.14], [0.44, -0.1], [0.34, -0.3, 1], [0.26, -0.22], [0.17, -0.36, 1], [0.08, -0.26], [0, -0.38, 1], [-0.08, -0.26], [-0.17, -0.36, 1], [-0.26, -0.22]],
        short: [[-0.3, -0.3, 1], [-0.37, -0.1], [-0.41, 0.12], [-0.36, 0.4], [-0.2, 0.56], [0, 0.6], [0.2, 0.56], [0.36, 0.4], [0.41, 0.12], [0.37, -0.1], [0.3, -0.3, 1], [0.2, -0.36], [0.1, -0.33, 1], [0, -0.4], [-0.1, -0.33, 1], [-0.2, -0.36]],
        cap: [[-0.3, -0.33, 1], [-0.38, -0.1], [-0.42, 0.14], [-0.37, 0.4], [-0.2, 0.56], [0, 0.6], [0.2, 0.56], [0.37, 0.4], [0.42, 0.14], [0.38, -0.1], [0.3, -0.33, 1], [0.15, -0.4], [0, -0.42], [-0.15, -0.4]],
        // three quarters from behind, the face to screen right
        bob34: [[-0.4, -0.38], [-0.47, -0.14], [-0.48, 0.12], [-0.42, 0.38], [-0.24, 0.56], [0, 0.61], [0.2, 0.57], [0.38, 0.44], [0.47, 0.24], [0.47, 0.1, 1], [0.4, 0.14], [0.34, 0.0], [0.33, -0.2], [0.3, -0.4], [0.26, -0.49, 1], [0.16, -0.44], [0.06, -0.51, 1], [-0.06, -0.45], [-0.16, -0.51, 1], [-0.27, -0.45], [-0.34, -0.49, 1]],
        thick34: [[-0.36, -0.37, 1], [-0.46, -0.12], [-0.5, 0.14], [-0.43, 0.42], [-0.24, 0.6], [0, 0.66], [0.24, 0.62], [0.43, 0.48], [0.52, 0.3], [0.56, 0.1, 1], [0.48, 0.17], [0.45, 0.02, 1], [0.38, 0.13], [0.33, -0.03, 1], [0.27, 0.08], [0.21, 0.03], [0.18, -0.07, 1], [0.13, 0.03], [0.05, 0.045], [-0.02, -0.02], [-0.05, -0.14], [-0.07, -0.31, 1], [-0.14, -0.22], [-0.2, -0.37, 1], [-0.28, -0.26]],
        // from the front
        front: [[-0.38, -0.04, 1], [-0.42, 0.2], [-0.33, 0.46], [0, 0.6], [0.33, 0.46], [0.42, 0.2], [0.38, -0.04, 1], [0.33, 0.12], [0.22, 0.2, 1], [0.16, 0.1], [0.06, 0.19, 1], [-0.04, 0.08], [-0.14, 0.18, 1], [-0.24, 0.1], [-0.33, 0.16, 1]],
    };
    const FACE34 = [[0.2, 0.15], [0.42, 0.14], [0.49, 0.04], [0.5, -0.1], [0.45, -0.26], [0.34, -0.4], [0.2, -0.47], [0.05, -0.44], [-0.1, -0.5], [-0.32, -0.45], [-0.36, -0.2], [-0.2, 0.0]];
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
        const B = BUILD[o.build ?? 'woman'], psi = o.psi ?? 0, F = frame(cam, x, z, psi), K = o.ph === undefined ? stand(B, o) : walk(B, o.ph, o);
        const root = F.S([0, 0, 0]), s0 = root[2], sd = o.shade ?? -1, dy = K.dy, back = Math.cos(psi) > 0;
        begin(L, B.H * s0);
        const col = (c, d) => paint(c ?? d);
        const depth = (p) => F.W(p)[2];
        // the body's middle line and its turn at a height (between the hips' and the chest's)
        const stp = K.stoop ?? 0, cS = Math.cos(stp), sS = Math.sin(stp);
        const ctr = (y) => { const u = clamp((y - B.hipY) / (B.armY - B.hipY)), h = Math.max(0, y - B.waistY); return { r: lerp(K.pel[0], K.chest[0], u), f: lerp(0, K.chest[1], u) + h * sS, y: y - h * (1 - cS) + dy, yaw: lerp(K.yawP, K.yawC, u) }; };
        const R = (y, a, b, q = {}) => { const c = ctr(y); return ring(F, [c.r, c.y, c.f], a, b, { yaw: c.yaw, ...q }); };
        const rowAt = (rows, y) => { let i = 0; while (i < rows.length - 2 && rows[i + 1][0] > y) i++; const [y0, a0, b0] = rows[i], [y1, a1, b1] = rows[i + 1], u = clamp((y0 - y) / (y0 - y1 || 1)); return [lerp(a0, a1, u), lerp(b0, b1, u)]; };
        // a point on a garment's surface: th round the body (0 its right, π/2 its front, −π/2 its back)
        const surf = (rows, y, th) => { const [a, b] = rowAt(rows, y), c = ctr(y), cy = Math.cos(c.yaw), sy = Math.sin(c.yaw), r0 = a * Math.cos(th), f0 = b * Math.sin(th); return F.S([c.r + r0 * cy - f0 * sy, c.y, c.f + r0 * sy + f0 * cy]); };
        const sees = (rows, y, th) => { const c = ctr(y); return surf(rows, y, th)[3] < F.S([c.r, c.y, c.f])[3] - 0.004; };
        const rib = (rows, pts, seed, m = 1) => { if (pts.every(([y, th]) => sees(rows, y, th))) fold(g, pts.map(([y, th]) => xy(surf(rows, y, th))), seed, m); };

        // ---- the floor under it: a dark shape lying where it stands, and tighter under each foot that is down
        const mid = mul(add(K.ank[0], K.ank[1]), 0.5), dark = (c, a, b, al) => { g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = al; Cel.fill(g, ring(F, c, a, b, { n: 18 }).pts.map(xy), FLOOR); g.restore(); };
        dark([mid[0] + 0.05 * sd, 0.002, mid[2] - 0.04], 0.27 + Math.abs(K.ank[0][0] - K.ank[1][0]) * 0.3, 0.15 + Math.abs(K.ank[0][2] - K.ank[1][2]) * 0.4, 0.42);
        for (const i of [0, 1]) if (!K.foot[i].air) dark([K.ank[i][0], 0.002, K.ank[i][2] + 0.04], 0.075, 0.15, 0.3);

        // ---- the arms' poses, and which half of each goes behind the body
        const mode = (i) => (Array.isArray(o.arms) ? o.arms[i] : o.arms) ?? 'swing';
        const arms = [0, 1].map((i) => armOf(B, K, i, mode(i)));
        const chestZ = depth([K.chest[0], B.armY + dy, K.chest[1]]), pelZ = depth(K.pel);
        const upperOver = (i) => depth(arms[i].e) < chestZ + 0.02, foreOver = (i) => depth(arms[i].w) < pelZ + 0.01;
        const top = col(o.top, 'cream'), sleeve = o.sleeve ?? 'short', skin = C.skin, limb = B.limb;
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
        // An arm: its skin in one contour from the shoulder to the wrist, and its sleeve, which
        // starts on the shoulder's slope and goes down it. part: 'all', or 'upper' / 'fore'
        // when the body comes between its two halves (the elbow is then a rounded end).
        function arm(i, part) {
            const sdI = i ? 1 : -1, a = arms[i], s1 = K.sho[i], long = sleeve === 'long', wide = o.wide ?? (long ? 1.13 : 1.22), W = (prof) => prof.map(([t, p, q]) => [t, p * wide + 0.004, q * wide + 0.004]);
            const elbow = 0.026 * s0;
            if (part !== 'upper' && a.hand) mitt(i);
            if (!long) {
                const st = stations(F, part === 'all' ? [[s1, a.e, ARM_U], [a.e, a.w, ARM_F]] : part === 'upper' ? [[s1, a.e, ARM_U]] : [[a.e, a.w, ARM_F]], limb, sdI), ch = chain(st), n = ch.L.length - 1;
                const sc = part === 'fore' ? null : chain(stations(F, [[s1, a.e, [[sleeveEnd - 0.1, 0.07, 0.07], [sleeveEnd + 0.1, 0.07, 0.07], [sleeveEnd + 0.17, 0.07, -0.02]]]], limb, sdI));
                Cel.piece(g, { shape: closed(ch, { bulge: part === 'upper' ? elbow : 0 }), fill: lit(skin), line: false, shade: [[band(ch, sd, 0.4), shd(skin)], ...(sc ? [[closed(sc), shd(skin)]] : [])] });
                Cel.line(g, ch.L, { ...pen(), seed: 'al' + i }); Cel.line(g, ch.R, { ...pen(), seed: 'ar' + i });
                if (part === 'upper') Cel.line(g, capOf(ch, elbow), { ...pen(), seed: 'ae' + i });
                else if (!a.hand && part === 'all') Cel.line(g, [ch.L[n], ch.R[n]], { ...pen(), seed: 'aw' + i });
                if (part === 'fore') return;
            }
            const cap = [K.top[i], K.top[i], [[0, 0.003, 0.003]]];
            const up = long ? W(ARM_U) : [[0, 0.05 * wide, 0.046 * wide], [0.14, 0.05 * wide, 0.046 * wide], [lerp(0.14, sleeveEnd, 0.6), 0.049 * wide, 0.047 * wide], [sleeveEnd, 0.05 * wide, 0.049 * wide]];
            const bones = part === 'fore' ? [[a.e, a.w, W(ARM_F)]] : long && part === 'all' ? [cap, [s1, a.e, up], [a.e, a.w, W(ARM_F)]] : [cap, [s1, a.e, up]];
            const st = stations(F, bones, limb, sdI), ch = chain(st), n = ch.L.length - 1, round = long && part === 'upper' ? elbow : long ? 0.006 * s0 : 0.007 * s0;
            Cel.piece(g, { shape: closed(ch, { top: part !== 'fore', bulge: round }), fill: lit(top), line: part === 'fore' ? pen() : false, seed: 'sl' + i + part, shade: [[band(ch, sd, 0.42), shd(top)]], inside: o.stripes && !long ? (gg) => stripesOn(gg, 1) : null });
            if (part !== 'fore') {      // its outer side from the shoulder's slope, its end, the seam from the joint down
                const out = st.right ? ch.R : ch.L, inn = st.right ? ch.L : ch.R;
                Cel.line(g, out, { ...pen(), seed: 'so' + i }); Cel.line(g, capOf(ch, round), { ...pen(), seed: 'sc' + i }); Cel.line(g, [xy(F.S(add(s1, [sdI * 0.03, 0.03, 0]))), ...inn.slice(2)], { ...pen(), seed: 'si' + i });
            }
            if (BIG && long && part === 'all') {      // the cloth gathers inside the elbow
                const k = 1 + ARM_U.length - 1, mid = (j, u) => [lerp(ch.L[j][0], ch.R[j][0], u), lerp(ch.L[j][1], ch.R[j][1], u)], e = sd < 0 ? 0 : 1;
                fold(g, [mid(k, e), mid(k, lerp(e, 0.5, 0.9))], 'se' + i, 0.9);
                fold(g, [mid(k + 1, e), mid(k, lerp(e, 0.5, 1.5))], 'sf' + i, 0.8);
            }
        }
        const armLayer = (i) => { const u = upperOver(i), f = foreOver(i); return u === f ? [[u, 'all']] : [[f, 'fore'], [u, 'upper']]; };
        const armsAt = (over) => { for (const i of [0, 1]) for (const [ov, part] of armLayer(i)) if (ov === over) arm(i, part); };

        // ---- the legs: bare, or in trousers; the shoes
        const trousers = o.legs === 'trousers', tro = col(o.trousers, 'jeans'), legC = col(o.legCol, 'skin'), order = [0, 1].sort((a, b) => depth(K.knee[b]) + depth(K.ank[b]) - depth(K.knee[a]) - depth(K.ank[a]));
        const taper = o.taper ?? 1, troS = TRO_S.map(([t, p, q]) => [t, p * lerp(1, taper, t), q * lerp(1, taper, t)]);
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
                const TRO_T = troT(B), st = stations(F, [[K.hip[i], K.knee[i], TRO_T], [K.knee[i], K.ank[i], troS]], 1, sdI), ch = chain(st);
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
        const rows = [[neckY, neckA, 0.05], [B.shY + 0.004, B.sh + 0.006, B.chest[1] * 0.8], [B.armY, B.chest[0] + ease, B.chest[1] + ease], [B.waistY + 0.06, lerp(B.waist[0], B.chest[0], 0.35) + ease * 1.3, lerp(B.waist[1], B.chest[1], 0.35) + ease]];
        const hemY = o.hem ?? 0.52, flare = o.flare ?? 0.16, pleat = o.pleat ?? 0.03, nW = o.pleats ?? 7;
        const wave = (th) => 1 + pleat * Math.sin(nW * th + 1.3) + pleat * 0.4 * Math.sin(nW * 2 * th + 0.4);
        const legAtY = (i, y) => { const h = K.hip[i], k = K.knee[i], a = K.ank[i]; return y >= k[1] ? mix3(h, k, clamp((h[1] - y) / (h[1] - k[1] || 1))) : mix3(k, a, clamp((k[1] - y) / (k[1] - a[1] || 1))); };
        // a skirt's rings below the hips: it goes round both legs where they are at each height
        const skirtRings = (y0, y1, steps) => {
            const out = [];
            for (let j = 1; j <= steps; j++) {
                const u = j / steps, y = lerp(y0, y1, u) + dy, p0 = legAtY(0, y), p1 = legAtY(1, y), l = (B.hipY - lerp(y0, y1, u)) * flare, hipC = ctr(B.hipY);
                const c = [lerp(hipC.r, (p0[0] + p1[0]) / 2, u), y, lerp(hipC.f, (p0[2] + p1[2]) / 2, u)];
                out.push(ring(F, c, Math.max(B.hip[0] + 0.012, Math.abs(p1[0] - p0[0]) / 2 + 0.072) + l, Math.max(B.hip[1] + 0.012, Math.abs(p1[2] - p0[2]) / 2 + 0.085) + l * 0.8, { yaw: K.yawP, wave: j === steps ? wave : null, n: j === steps ? 42 : 24 }));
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
                const c0 = R(neckY + 0.018, neckA - 0.004, 0.05), c1 = R(neckY - 0.024, neckA + 0.012, 0.058);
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
            let rings = rs.map(([y, a, b], j) => R(y, a, b, j === rs.length - 1 && waveT ? { wave: waveT, n: 36 } : {}));
            if (kind === 'dress') rings = rings.concat(skirtRings(B.hipY, hemY, 3));
            // the skin of the upper back, where a neckline is wide
            if (o.neckline) { const sk = [R(B.neckY + 0.01, B.neck + 0.004, 0.045), R(B.shY + 0.004, B.sh - 0.01, B.chest[1] * 0.7), R(B.armY + 0.03, B.chest[0] - 0.01, B.chest[1] * 0.8)]; Cel.piece(g, { shape: tube(sk), fill: lit(skin), line: false, shade: [[tubeBand(sk, sd, 0.35), shd(skin)]] }); }
            Cel.piece(g, {
                shape: tube(rings), fill: lit(top), line: pen(), seed: 'tp',
                shade: [[tubeBand(rings, sd, 0.3), shd(top)], ...(back && hairFall ? [[between(R(neckY + 0.03, neckA + 0.05, 0.06), R(B.shY - hairFall, B.sh * (hairFall > 0.1 ? 0.98 : 0.8), 0.09)), shd(top)]] : [])],
                inside: o.stripes ? (gg) => stripesOn(gg, 0) : null,
            });
            const bk = back ? -Math.PI / 2 : Math.PI / 2;
            if (kind === 'tucked' || kind === 'tee') fold(g, R(neckY - 0.022, neckA + 0.016, 0.058).near.map(xy), 'cl', 0.9);        // the collar's band
            if (kind === 'jacket' && !back) front(rs, bk);
            if (o.collar) {       // a shirt's collar, folded down round the neck
                const c0 = R(neckY + 0.022, neckA - 0.008, 0.05), c1 = R(neckY - 0.028, neckA + 0.024, 0.066);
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
            } else if (BIG) rib(rs, [[B.shY - 0.04, bk - 1.2], [B.shY - 0.075, bk], [B.shY - 0.04, bk + 1.2]], 'ty', 0.7);
            return rs;
        }

        // ---- what goes behind the body: what it carries in front, the halves of the arms that are farther than it
        if (o.leeks) for (const [r0, r1, h] of [[0.1, 0.2, 0.02], [0.14, 0.27, -0.03]]) {     // out of the bag in its arms, past a shoulder
            const a = F.S([sd * -r0, B.armY + dy, 0.2]), b = F.S([sd * -r1, B.H + h + dy, 0.22]), w = 0.016 * a[2], nx = (b[1] - a[1]), ny = -(b[0] - a[0]), nl = Math.hypot(nx, ny) || 1;
            const q = (p, u, k) => [lerp(a[0], b[0], u) + (nx / nl) * w * k, lerp(a[1], b[1], u) + (ny / nl) * w * k];
            Cel.piece(g, { shape: [pt(...q(a, 0, -1), 1), pt(...q(a, 0, 1), 1), pt(...q(a, 1, 1.3), 1), pt(...q(a, 0.97, -1.3), 1)], fill: lit(C.leek), line: fine(), seed: 'lk' + r0, shade: [[[q(a, 0, -2), q(a, 0, 2), q(a, 0.45, 2), q(a, 0.5, -2)], lit(C.leekPale)]] });
        }
        if (o.plastic) {        // a shopping bag hanging from the forearm, beside the hip
            const sw = 0.02 * Math.sin(TAU * K.ph * 2), c = [-sd * (B.hip[0] + 0.1) + sw, B.hipY - 0.16 + dy, 0.1], at = (r, u) => xy(F.S([c[0] + r, c[1] + u, c[2]]));
            Cel.piece(g, { shape: [at(-0.035, 0.3), at(0.03, 0.29), at(0.07, 0.17), at(0.1, 0.02), at(0.07, -0.1), at(0, -0.125), at(-0.08, -0.1), at(-0.105, 0.02), at(-0.075, 0.17)], fill: lit(C.plastic), line: pen(), seed: 'pb', shade: [[[at(-0.2, 0.4), at(-0.03, 0.4), at(-0.05, 0.1), at(-0.03, -0.2), at(-0.2, -0.2)].map((p) => [p[0] * 1, p[1]]), shd(C.plastic)], [[at(-0.2, -0.02), at(0.2, -0.035), at(0.2, -0.2), at(-0.2, -0.2)], lit(P.mix(C.plastic, C.rust, 0.3), -0.2)]] });
            fold(g, [at(-0.02, 0.28), at(-0.04, 0.16), at(-0.03, 0.05)], 'pf');
            fold(g, [at(0.02, 0.27), at(0.05, 0.14)], 'pg', 0.8);
        }
        armsAt(false);
        // ---- the legs, the far one first; then the clothes in the order they lie on each other
        const hemLine = trousers ? null : skirtRings(B.hipY, hemY, 3).pop().near.map(xy);
        order.forEach((i, j) => leg(i, j === 0));
        if (stp && back) head(g, F, B, K, o, { sd, dy, s0, psi });
        if (o.tuck) { tops(); bottoms(); } else { bottoms(); tops(); }
        armsAt(true);
        // a bag on a long strap from a shoulder to the hip of the same side
        if (o.bag) {
            const k = o.bag, sw = 0.012 * Math.sin(TAU * K.ph), a = F.S([K.chest[0] + k * (B.sh - 0.055), B.shY + 0.012 + dy, K.chest[1] - 0.03]), b = F.S([K.pel[0] + k * (B.hip[0] - 0.03) + sw, B.hipY + 0.07 + dy, -B.hip[1] * 0.7]), w = 0.013 * s0, bc = col(o.bagCol, 'white');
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
        if (!(stp && back)) head(g, F, B, K, o, { sd, dy, s0, psi });
    }

    // The head: from behind hair is nearly all of it; turned, the cheek and the ear show;
    // from the front a face of the genre's crowd: two dark eyes low in it, a tick, a line.
    function head(g, F, B, K, o, { sd, dy, s0, psi }) {
        const up = o.up ?? 0, look = o.look ?? 0, yaw = psi + (o.headYaw ?? 0) + look * 0.75, bow = (o.bow ?? 0) * (1 - up) - 0.18 * up;
        const an = Math.atan2(Math.sin(yaw), Math.cos(yaw)), view = Math.abs(an) < 0.3 ? 'back' : Math.abs(an) < 2.2 ? '34' : 'front', mir = view === '34' && an < 0 ? -1 : 1;
        const hc = F.S(add(K.head, [0, -0.045 * Math.abs(bow), view === 'front' ? 0 : 0.05 * bow])), hs = hc[2] * B.head, roll = view === '34' ? bow * 0.8 * mir : (K.drop ?? 0) * -1.5, cr = Math.cos(roll), sr = Math.sin(roll), sq = view === 'back' ? 1 - 0.1 * Math.abs(bow) : 1;
        const HD = (pts) => pts.map(([hx, hy, k]) => { const X = hx * mir * hs, Y = -hy * hs * sq; return pt(hc[0] + X * cr - Y * sr, hc[1] + X * sr + Y * cr, k); });
        const hair = paint(o.hairCol ?? 'hair'), skin = C.skin, style = o.hair ?? 'bob';
        // the neck, from the collar into the head
        const stp = K.stoop ?? 0, hN = B.neckY - 0.02 - B.waistY, nb = [K.chest[0], B.waistY + hN * Math.cos(stp) + dy, K.chest[1] - 0.005 + hN * Math.sin(stp)], nt = add(K.head, [0, -0.2 * B.head, 0]), st = [[F.S(nb), B.neck * 1.12, B.neck * 1.12], [F.S(mix3(nb, nt, 0.5)), B.neck, B.neck], [F.S(nt), B.neck * 1.05, B.neck * 1.05]], ch = chain(st);
        Cel.piece(g, { shape: closed(ch), fill: lit(skin), line: false, shade: [[band(ch, sd, 0.45), shd(skin)], [[...ch.L.slice(1).map(xy), ...ch.R.slice(1).map(xy).reverse()], shd(skin)]] });
        Cel.line(g, ch.L.slice(0, 2), { ...pen(), seed: 'nl' }); Cel.line(g, ch.R.slice(0, 2), { ...pen(), seed: 'nr' });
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
        if (view === '34') {
            Cel.piece(g, { shape: HD(FACE34), fill: lit(skin), line: pen(), seed: 'f3', shade: [[HD([[-0.45, 0.05], [0.02, 0.05], [0.0, -0.22], [-0.06, -0.36], [-0.12, -0.6], [-0.45, -0.6]]), shd(skin)], [HD([[0.16, 0.2], [0.56, 0.2], [0.53, -0.02], [0.45, -0.07], [0.36, -0.03], [0.3, -0.1], [0.2, -0.08]]), shd(skin)]] });
            if (style !== 'bob' && style !== 'curly') {       // the ear under the hair's edge, its rim; the jaw from under it
                Cel.piece(g, { shape: HD([[0.06, -0.02], [0.13, -0.01], [0.17, -0.08], [0.165, -0.17], [0.12, -0.25], [0.075, -0.24], [0.06, -0.15]]), fill: lit(skin), line: pen(), seed: 'e3' });
                fold(g, HD([[0.085, -0.055], [0.125, -0.05], [0.14, -0.1], [0.125, -0.16], [0.1, -0.18]]), 'e4', 0.9);
            }
            fold(g, HD([[0.14, -0.28], [0.22, -0.38], [0.33, -0.41]]), 'jw', 0.9);
            Cel.piece(g, { shape: HD(style === 'bob' ? HAIR.bob34 : HAIR.thick34), fill: lit(hair, 0.1), line: pen(), seed: 'h3', shade: sheen(HD, hair) });
            return;
        }
        if (style === 'short' || style === 'thick' || style === 'cap' || style === 'bun' || style === 'pony') for (const k of [-1, 1]) Cel.piece(g, { shape: HD(Cel.ellipse(k * (w + 0.035), -0.1, 0.045, 0.085, k * 0.2, 8)), fill: lit(skin, k === sd ? -0.9 : 0.3), line: pen(), seed: 'eb' + k });
        const sw = 0.05 * Math.sin(TAU * K.ph + 1) * (o.ph === undefined ? 0 : 1);
        const shape = HD(style === 'pony' || style === 'bun' ? HAIR.cap : HAIR[style] ?? HAIR.bob);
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
    // hair's one light: a band across the crown, its lower edge in points
    const sheen = (HD, hair) => (HUGE ? [[HD([[-0.3, 0.3], [-0.15, 0.37], [0, 0.39], [0.15, 0.37], [0.3, 0.3], [0.25, 0.25, 1], [0.17, 0.31, 1], [0.08, 0.26, 1], [0, 0.32, 1], [-0.08, 0.26, 1], [-0.17, 0.31, 1], [-0.25, 0.25, 1]]), lit(P.mix(hair, C.lilac, 0.22), 0.5)]] : []);

    // ------------------------------------------------------------------ the cast
    const CAST = {
        // a boy at a stall, his hands in his pockets, his head bowed to what he is looking at
        boy: { build: 'boy', legs: 'trousers', trousers: 'jeans', seam: true, belt: true, wear: 'tucked', tuck: true, top: 'olive', loose: 0.02, sleeve: 'short', arms: 'pocket', hair: 'thick', shoe: 'sneaker', bow: 0.45, on: -1 },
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
    };
    // ------------------------------------------------------------------ the cat
    // A tabby sitting on the paving, its back to us. Its body is a pear standing on the
    // floor: rings round an axis, the lowest of them ON the floor (its near half is the line
    // the cat meets the paving with, so it cannot float), the floor dark under it, its tail
    // lying on the paving round to its side, its head on top with the ears.
    function cat(g, cam, x, z, L, o = {}) {
        const psi = o.psi ?? 0, F = frame(cam, x, z, psi), s0 = F.S([0, 0, 0])[2], sd = o.shade ?? -1, up = o.up ?? 0, tl = o.tail ?? 0, er = o.ear ?? 0, k = o.size ?? 1, side = o.side ?? 1, back = Math.cos(psi) > 0;
        begin(L, 1.05 * s0);
        BIG = s0 > 60;
        const fur = paint(o.fur ?? 'fur'), dk = paint(o.furDark ?? 'furDark'), u = s0 * k;
        // [height, across, deep, forward]: neck, shoulders, back, belly, haunches, the floor
        const rows = [[0.31, 0.05, 0.055, 0.05], [0.262, 0.068, 0.072, 0.04], [0.19, 0.09, 0.096, 0.022], [0.11, 0.109, 0.12, 0.006], [0.045, 0.118, 0.134, 0], [0, 0.106, 0.124, 0]].map((r) => r.map((v) => v * k));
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
                shape: closed(ch, { bulge: 0.02 * u }), fill: lit(fur), line: pen(), seed: 'ct', shade: [[band(ch, 1, 0.4).map(([px, py]) => [px, py]), shd(fur)]],
                inside: (gg) => { for (const j of [1, 2, 3, 4]) Cel.line(gg, [ch.L[j], ch.R[j]], { w: 0.017 * u, color: lit(dk, 0), taper: [0, 0], tip: 1, seed: 'tr' + j }); Cel.fill(gg, [ch.L[5], ch.R[5], [ch.R[5][0] + (ch.R[5][0] - ch.R[4][0]) * 2, ch.R[5][1] + (ch.R[5][1] - ch.R[4][1]) * 2], [ch.L[5][0] + (ch.L[5][0] - ch.L[4][0]) * 2, ch.L[5][1] + (ch.L[5][1] - ch.L[4][1]) * 2]], lit(dk, 0)); },
            });
        };
        const tailNear = tp.reduce((q, p) => q + F.W(p)[2], 0) / tp.length < F.W([0, 0, 0])[2];
        const body = () => {
            Cel.piece(g, {
                shape: tube(rings), fill: lit(fur), line: false, shade: [[tubeBand(rings, sd, 0.3), shd(fur)]],
                // a tabby's bands across its back, each the near half of a ring, thinning to its ends
                inside: (gg) => { for (const [y, w] of [[0.268, 0.013], [0.222, 0.016], [0.172, 0.018], [0.118, 0.018], [0.064, 0.015]]) { const [, a, b, f] = rowAt(y * k), nr = ring(F, [0, y * k, f], a * 1.01, b * 1.01, { n: 28 }).near, n = nr.length, i0 = Math.round(n * 0.2), i1 = Math.round(n * 0.8); Cel.line(gg, nr.slice(i0, i1).map((p, i, q) => [p[0], p[1] + 0.018 * u * Math.abs(i / (q.length - 1) - 0.5) * 2]), { w: w * u, color: lit(dk, 0), taper: [1, 1], seed: 'cs' + y }); } },
            });
            Cel.line(g, [...rings.map((q) => xy(q.l)), ...rings[rings.length - 1].near.slice(1, -1).map(xy), ...rings.map((q) => xy(q.r)).reverse()], { ...pen(), seed: 'cb' });      // its sides and the line it meets the floor with
            // the haunches: the thighs folded at its sides
            for (const m of [-1, 1]) on([[0.135, bk + m * 1.32], [0.115, bk + m * 0.92], [0.06, bk + m * 0.66], [0.004, bk + m * 0.72]], 'ch' + m);
            if (BIG) on([[0.02, bk - 0.25], [0.03, bk], [0.02, bk + 0.25]], 'cu', 0.8);
        };
        const head = () => {
            const hc = F.S([0, (0.382 + 0.022 * up) * k, 0.056 * k]), hs = hc[2] * 0.15 * k, HD = (pts) => pts.map(([hx, hy, c]) => pt(hc[0] + hx * hs, hc[1] - hy * hs, c));
            const earC = P.mix(fur, dk, 0.55);
            for (const m of [-1, 1]) {      // the ears' backs; one turns to a sound
                const t = er * m > 0 ? Math.abs(er) : 0, tip = [m * (0.5 + 0.16 * t - 0.04 * up), 0.96 - 0.1 * t + 0.05 * up];
                Cel.piece(g, { shape: HD([[m * 0.6, 0.1, 1], [m * (0.61 + 0.05 * t), 0.5], [tip[0], tip[1], 1], [m * 0.27, 0.62], [m * 0.08, 0.4, 1]]), fill: lit(earC), line: pen(), seed: 'ce' + m, shade: [[HD([[m * 0.6, 0.1], [tip[0], tip[1] + 0.05], [tip[0] - m * 0.14, tip[1] - 0.25], [m * 0.36, 0.1]]), lit(fur)]] });
            }
            Cel.piece(g, {
                shape: HD([[0, 0.52], [0.26, 0.48], [0.47, 0.32], [0.58, 0.08], [0.62, -0.1], [0.68, -0.22, 1], [0.5, -0.33], [0.28, -0.46], [0, -0.5], [-0.28, -0.46], [-0.5, -0.33], [-0.68, -0.22, 1], [-0.62, -0.1], [-0.58, 0.08], [-0.47, 0.32], [-0.26, 0.48]]),
                fill: lit(fur), line: pen(), seed: 'cf', shade: [[HD([[sd * 0.8, 0.6], [sd * 0.26, 0.6], [sd * 0.34, 0.1], [sd * 0.2, -0.6], [sd * 0.8, -0.6]]), shd(fur)]],
                inside: (gg) => { for (const [x0, x1] of [[-0.2, -0.27], [0, 0], [0.2, 0.27]]) Cel.line(gg, HD([[x0, 0.52], [x1, 0.1]]), { w: 0.085 * hs, color: lit(dk, 0), taper: [0, 1], seed: 'cm' + x0 }); },
            });
            if (BIG) for (const m of [-1, 1]) for (const [y1, dy1] of [[-0.2, 0.06], [-0.26, -0.08]]) Cel.line(g, HD([[m * 0.66, y1], [m * 1.05, y1 + dy1]]), { w: LW * 0.55, color: lit(C.white), taper: [0, 1], seed: 'cw' + m + y1 });
        };
        if (!tailNear) tail();
        if (back) { head(); body(); } else { body(); head(); }
        if (tailNear) tail();
    }
    function draw(g, cam, who, x, z, L, o = {}) {
        person(g, cam, x, z, L, { ...(typeof who === 'string' ? CAST[who] : who), ...o });
    }

    return { draw, cat, sheetCam, CAST, C, BUILD };
})();
