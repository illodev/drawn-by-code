// i-ran · Riku whole, built from the body up: the PLAY close-up's way of drawing him (cast/walkman.js)
// carried to the whole figure. Global: RikuFig. Needs Cel, CelPaint, Riku (his paints), Mob (his
// build and its walk), Hand3, Walkman.
//
// Every part of him is a SURFACE in his own metres ([right, up, forward] from his feet), laid on the
// crowd kit's skeleton (Mob.rig: the pelvis, hips, knees, shoulders and head go where the walk or the
// stance puts them) and seen through the shot's camera:
//   - a surface is a grid of points (rows along it, columns round it) with a normal at each;
//   - its outline is the edge of all its cells together: every cell stroked at twice the line's
//     weight, then all of them filled, so only the line round the whole is left, whatever the
//     camera sees of it (a sleeve's open end, an arm swung back at us, a head in lost profile);
//   - its shade is where the light turns from it, cut cell by cell where n·light crosses the
//     threshold (marching squares): a crisp edge that follows the form;
//   - folds are ridges raised on the surface, so they change its normals and the shade wraps
//     round them by itself; their crest is the drawn line;
//   - seams, stitching, pockets and hems are lines ON the surface, drawn where it faces us;
//   - cast shadows (sleeve on body, hair on nape, walkman on hip) are the caster carried along
//     the light onto the receiver.
// The walkman on his right hip is cast/walkman.js's, the same object at the same place as in the
// PLAY close-up, through this camera.
//
//   RikuFig.draw(g, cam, x, z, L, o)
//     cam: the shot's camera as a function (x, y, z) → [X, Y, s] with .eye (as Mob.draw's).
//     x, z: where he stands, in the set's metres. L(col, k): the set's light on a paint.
//     o: psi (heading), and either walk: { ph, stride } (walking) or Mob's stance (on, feet, tilt,
//        turn). bag: the shop's paper bag pinned under his left arm (with camera: the shot's
//        CelPaint camera, for the left hand under it, cast/hand3.js). light: the light's way in
//        the world. arm: { e, w, draw? } his right elbow and wrist in the world (the built arm of
//        cast/hand3.js; draw(g) paints its forearm and hand at its layer here).
//   RikuFig.shoulders / swing / pole: his right arm's numbers for a shot that builds it (as street.js).
const RikuFig = (() => {
    const P = CelPaint, TAU = Math.PI * 2;
    const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u;
    const smooth = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
    const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(a[0], a[1], a[2]), unit = (a) => mul(a, 1 / (len(a) || 1));
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const lerp3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
    const sg = (v) => (v < 0 ? -1 : 1);
    const perp = (v, ax) => unit(sub(v, mul(ax, dot(v, ax))));
    // a Catmull-Rom through a table's rows (u 0…1 over them), every column at once
    const crow = (rows, u) => {
        const n = rows.length - 1, f = clamp(u) * n, i = Math.min(n - 1, Math.floor(f)), t = f - i;
        const p0 = rows[Math.max(0, i - 1)], p1 = rows[i], p2 = rows[i + 1], p3 = rows[Math.min(n, i + 2)];
        return p1.map((_, j) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t * t * t));
    };
    // a piecewise-linear table [[x, y], …] read at x
    const tab = (T, x) => { let i = 0; while (i < T.length - 2 && T[i + 1][0] < x) i++; const [x0, y0] = T[i], [x1, y1] = T[i + 1]; return lerp(y0, y1, clamp((x - x0) / (x1 - x0 || 1))); };
    // a turn as a quaternion [w, x, y, z]: the one that takes x to n and y to a; a vector turned by
    // it; the way from one to another (a cup going from his neck to his ear)
    const qOf = (n, a) => {
        const b = cross(n, a), m00 = n[0], m01 = a[0], m02 = b[0], m10 = n[1], m11 = a[1], m12 = b[1], m20 = n[2], m21 = a[2], m22 = b[2], tr = m00 + m11 + m22;
        if (tr > 0) { const k = Math.sqrt(tr + 1) * 2; return [k / 4, (m21 - m12) / k, (m02 - m20) / k, (m10 - m01) / k]; }
        if (m00 > m11 && m00 > m22) { const k = Math.sqrt(1 + m00 - m11 - m22) * 2; return [(m21 - m12) / k, k / 4, (m01 + m10) / k, (m02 + m20) / k]; }
        if (m11 > m22) { const k = Math.sqrt(1 + m11 - m00 - m22) * 2; return [(m02 - m20) / k, (m01 + m10) / k, k / 4, (m12 + m21) / k]; }
        const k = Math.sqrt(1 + m22 - m00 - m11) * 2; return [(m10 - m01) / k, (m02 + m20) / k, (m12 + m21) / k, k / 4];
    };
    const qRot = ([w, x, y, z], v) => { const tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]); return [v[0] + w * tx + (y * tz - z * ty), v[1] + w * ty + (z * tx - x * tz), v[2] + w * tz + (x * ty - y * tx)]; };
    const slerp = (A, B, u) => {
        let d = A[0] * B[0] + A[1] * B[1] + A[2] * B[2] + A[3] * B[3];
        if (d < 0) { B = B.map((v) => -v); d = -d; }
        if (d > 0.9995) { const r = A.map((v, i) => v + (B[i] - v) * u), l = Math.hypot(...r); return r.map((v) => v / l); }
        const th = Math.acos(d), sn = Math.sin(th);
        return A.map((v, i) => (Math.sin((1 - u) * th) * v + Math.sin(u * th) * B[i]) / sn);
    };
    // a Catmull-Rom through points (a cord), n samples between each two
    const spline = (pts, n = 8) => { const out = []; for (let k = 0; k <= (pts.length - 1) * n; k++) out.push(crow(pts, k / ((pts.length - 1) * n))); return out; };

    // His paints: the model sheet's (cast/riku.js) for skin, hair, shirt and headphones; the jeans,
    // the belt and the threads the PLAY close-up's (cast/walkman.js).
    const R0 = Riku.C, HEX = {
        skin: R0.skin, hair: R0.hair, hairLight: R0.hairLight, hairDark: R0.hairDark, strand: R0.strand,
        shirt: R0.shirt, shirtShade: R0.shirtShade, rib: R0.rib, ribShade: R0.ribShade,
        foam: R0.foam, foamShade: R0.foamShade, shell: R0.shell, shellLight: R0.shellLight, steel: R0.band, steelShade: R0.bandShade,
        jeans: '#adc0d6', jeansShade: '#8fa3c3', jeansLight: '#cad7e6', jeansIn: '#6c7f9e', stitch: '#b46d28', rivet: '#b97b4c',
        belt: '#5c4038', beltShade: '#44302c', beltStitch: '#a28466', beltEdge: '#36272a',
        paper: '#c3a27c', paperShade: '#a1825f', paperEdge: '#6b5446', mark: '#dfa6ae', label: '#f4eee0', band: '#3e4a70',
    };
    HEX.sleeveIn = '#4f6a3a';
    Object.assign(HEX, { hairLine: R0.hairLine, mouth: R0.mouth, print: R0.print, printShade: R0.printShade, foamPore: R0.foamPore, foamLight: R0.foamLight, steelLight: '#e6e8ee' });

    // ------------------------------------------------------------------ the walk and the arms (street.js's numbers)
    const WALK = { stride: 1.38, sway: 0.03, list: 0.12, bounce: 1, lean: 0.02, swing: 0.34 };
    const opts = (o) => (o.walk ? { ...WALK, ...o.walk, psi: o.psi ?? 0 } : { ...o, psi: o.psi ?? 0 });
    // an arm swinging with the walk, against its leg: its elbow and wrist in his own frame
    function armSwing(B, K, i) {
        const sd = i ? 1 : -1, s0 = K.sho[i], U = B.upper, Fo = B.fore, A = K.swing ?? 0.46, al = -A * sd * Math.cos(TAU * (K.ph - 0.03)) - 0.03;
        const fw = Math.max(0, al / A), bk = Math.max(0, -al / A), be = 0.14 + 0.5 * smooth(-A, A, al);
        const e = add(s0, [sd * (0.03 + 0.03 * bk), -U * Math.cos(al), U * Math.sin(al)]);
        return { e, w: add(e, [-sd * 0.06 * fw + sd * 0.015 * bk, -Fo * Math.cos(al + be), Fo * Math.sin(al + be)]) };
    }
    /** His shoulders' joints in the world, [left, right] (o as draw's). */
    const shoulders = (x, z, o = {}) => Mob.shoulders('riku', x, z, opts(o));
    /** His arms swinging with the walk, [left, right]: { shoulder, e, w } in the world. */
    function swing(x, z, o = {}) {
        const q = opts(o), B = Mob.BUILD.riku, K = Mob.walk(B, q.ph ?? 0, q), c = Math.cos(q.psi), s = Math.sin(q.psi);
        const W = (p) => [x + p[0] * c + p[2] * s, p[1], z - p[0] * s + p[2] * c];
        return [0, 1].map((i) => { const a = armSwing(B, K, i); return { shoulder: W(K.sho[i]), e: W(a.e), w: W(a.w) }; });
    }
    /** Where his right elbow goes (Hand3's swivel) in the world: k 0 swinging, 1 pushing a door. */
    function pole(o = {}, k = 0) {
        const psi = o.psi ?? 0, c = Math.cos(psi), s = Math.sin(psi), d = [lerp(0.25, 0.7, k), lerp(-0.3, -1, k), lerp(-1, -0.15, k)];
        return [d[0] * c + d[2] * s, d[1], -d[0] * s + d[2] * c];
    }

    // ------------------------------------------------------------------ the build, in his own metres
    // Heights of the standing build the garments are authored on: the pelvis' joints, the shoulders'.
    const PEL_Y = 0.906, SHO_Y = 1.326;
    // The T-shirt's body, collar to the lip it blouses into over the belt: [y, half width, behind,
    // in front]. It drops from the collar over the shoulders' round, is loose to the armpits and
    // hangs straight from the shoulder blades to the tuck.
    const TEE = [[1.418, 0.061, 0.05, 0.056], [1.41, 0.087, 0.058, 0.061], [1.399, 0.114, 0.066, 0.067], [1.386, 0.138, 0.074, 0.073], [1.37, 0.157, 0.082, 0.081], [1.352, 0.17, 0.088, 0.089], [1.331, 0.178, 0.094, 0.096], [1.306, 0.181, 0.098, 0.102], [1.276, 0.179, 0.101, 0.107], [1.242, 0.173, 0.103, 0.111], [1.19, 0.167, 0.104, 0.112], [1.13, 0.162, 0.102, 0.109], [1.07, 0.158, 0.1, 0.104], [1.02, 0.157, 0.101, 0.103], [0.99, 0.161, 0.107, 0.107], [0.972, 0.159, 0.111, 0.106], [0.961, 0.151, 0.108, 0.102]];
    // The jeans' seat, the waistband's top to under the buttocks.
    const SEAT = [[0.975, 0.137, 0.102, 0.099], [0.955, 0.141, 0.107, 0.1], [0.93, 0.147, 0.113, 0.1], [0.905, 0.153, 0.12, 0.098], [0.87, 0.157, 0.127, 0.095], [0.835, 0.156, 0.126, 0.09], [0.8, 0.15, 0.116, 0.085]];
    const BELT = { top: 0.956, bot: 0.926, out: 0.0045 };
    // The shop's flat paper bag (VideoShop's counter BAG: 0.23 high, 0.30 across, three tape cases
    // in it) pinned under his left arm, in his metres from the body's axis: its inner sheet against
    // his side at x, from z0 behind his back to z1 past his belly; the cases from c0 to c1, up to top.
    const BAG = { x: -0.171, y0: 1.0, y1: 1.23, z0: -0.14, z1: 0.16, th: 0.092, top: 1.128, c0: -0.096, c1: 0.11 };
    // his left hand under the bag's front corner (the grip the film already has)
    const CUP_POSE = { index: [26, 62, 34, 3], middle: [28, 66, 36, 0], ring: [32, 68, 36, -3], little: [36, 70, 34, -7], thumb: { out: 46, down: 6, nail: [0, 0.55, 0.83], bend: [6, 10] } };
    const WL0 = [-0.232, 1.004, 0.074], UL0 = [0.12, 0.3, 0.95], BL0 = [-0.42, -0.9, 0.08];

    // The head, in metres from the kit's head centre (x his right, y up, z his face). The hair is a
    // mass a little bigger than the skull down to its hem (HEM: latitude by angle from the back: low
    // over the nape, at the ears' tops at the sides, high over the brow) and LOCKS laid over it.
    const HAIR = { c: [0, 0.024, -0.014], a: 0.113, b: 0.123, d: 0.119 };
    const HEM = [[0, -0.6], [0.5, -0.55], [1.0, -0.38], [1.45, -0.17], [1.75, -0.12], [2.2, -0.04], [2.7, 0.08], [Math.PI, 0.12]];
    // A lock: [θ of its root from the back (+ his right), its root's latitude, Δθ to its tip, its
    // tip (> 0: that far below the hem, m; < 0: a fall in latitude, ending on the head), half
    // width, how far its tip stands off, its curl, layer: o outer, u the darker one under it].
    // At the nape six of different sizes (a long one right of the middle, a short one left of it),
    // two dark ones showing between; over each ear three that flare; the crown's, ending on the head.
    const LOCKS = [
        [-1.07, 0.3, -0.16, 0.02, 0.04, 0.016, -0.09, 'o'], [-0.63, 0.34, -0.07, 0.036, 0.053, 0.008, -0.04, 'o'], [-0.2, 0.36, 0.0, 0.012, 0.036, 0.006, 0.01, 'o'],
        [0.21, 0.36, 0.06, 0.032, 0.058, 0.009, 0.04, 'o'], [0.67, 0.32, 0.13, 0.026, 0.047, 0.012, 0.08, 'o'], [1.06, 0.27, 0.17, 0.015, 0.034, 0.018, 0.11, 'o'],
        [-0.4, -0.25, 0.0, 0.014, 0.024, 0.004, 0, 'u'], [0.44, -0.27, 0.03, 0.02, 0.022, 0.004, 0, 'u'],
        [1.36, 0.42, 0.1, 0.03, 0.031, 0.03, 0.14, 'o'], [1.18, 0.62, 0.16, 0.016, 0.022, 0.034, 0.18, 'o'], [1.66, 0.5, 0.06, 0.024, 0.028, 0.028, 0.06, 'o'], [1.96, 0.46, 0.08, 0.016, 0.022, 0.014, 0.04, 'o'],
        [-1.38, 0.4, -0.11, 0.032, 0.033, 0.032, -0.13, 'o'], [-1.2, 0.6, -0.15, 0.014, 0.021, 0.03, -0.17, 'o'], [-1.69, 0.47, -0.05, 0.021, 0.026, 0.02, -0.05, 'o'], [-1.98, 0.43, -0.06, 0.015, 0.022, 0.012, -0.03, 'o'],
        [2.28, 0.64, 0.24, 0.012, 0.027, 0.02, 0.06, 'o'], [2.62, 0.71, 0.2, 0.024, 0.032, 0.025, 0.04, 'o'], [2.95, 0.74, 0.08, 0.017, 0.03, 0.027, 0.02, 'o'],
        [-2.9, 0.7, -0.1, 0.028, 0.03, 0.024, -0.03, 'o'], [-2.52, 0.67, -0.2, 0.014, 0.028, 0.02, -0.05, 'o'], [-2.18, 0.61, -0.2, 0.01, 0.026, 0.016, -0.05, 'o'],
        [0.9, 0.58, 0.12, 0.01, 0.024, 0.024, 0.16, 'o'], [-0.92, 0.56, -0.14, 0.012, 0.026, 0.022, -0.15, 'o'], [-0.66, 0.9, -0.2, -0.62, 0.05, 0.0, -0.06, 'o'], [-0.1, 0.96, -0.02, -0.7, 0.054, 0.0, 0.0, 'o'], [0.45, 0.93, 0.17, -0.64, 0.05, 0.0, 0.05, 'o'], [1.02, 0.84, 0.22, -0.52, 0.044, 0.0, 0.06, 'o'], [-1.16, 0.8, -0.25, -0.5, 0.044, 0.0, -0.06, 'o'],
        // the tousle: tufts high on each side and one at the back of the crown that will not lie
        // down, standing off the dome so its outline breaks (the approved head's tufts)
        [1.58, 0.98, 0.14, -0.5, 0.03, 0.028, 0.12, 'o'], [-1.62, 0.92, -0.16, -0.46, 0.027, 0.025, -0.12, 'o'], [0.3, 1.12, 0.12, -0.4, 0.028, 0.02, 0.06, 'o'], [-0.95, 1.05, -0.1, -0.38, 0.024, 0.018, -0.05, 'o'],
    ];
    // the light's band across the back of the head: where the clumps break it, its points' depths
    // the light on the hair: streaks along its fall in a band across the back of the head [θ, latitude, length, half width, lean]
    const SHINE = [[-1.3, 0.22, 0.46, 0.02, -0.1], [-1.1, 0.3, 0.7, 0.026, -0.08], [-0.86, 0.17, 0.34, 0.016, -0.07], [-0.6, 0.28, 0.78, 0.03, -0.05], [-0.42, 0.14, 0.3, 0.014, -0.04], [-0.12, 0.3, 0.86, 0.032, -0.01], [0.12, 0.18, 0.4, 0.017, 0.02], [0.38, 0.28, 0.74, 0.029, 0.04], [0.62, 0.16, 0.32, 0.015, 0.06], [0.88, 0.27, 0.62, 0.025, 0.08], [1.13, 0.2, 0.4, 0.018, 0.1]];
    const WHORL = [0.13, 1.05];
    const FACE = { c: [0, -0.012, 0.018], a: 0.07, b: 0.108, d: 0.09 };

    // His face, for the views from in front: cast/riku.js's approved three-quarter head, its numbers
    // as authored there (millimetres at the near eye, from its inner corner, y down, facing screen
    // right). Mine: the shade on the cheek away from the light and in the ear's bowl, and the jaw's
    // line the shadow on his neck follows.
    const lash = (u) => 0.42 + 0.58 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.05 + u * 0.72)), 0.8);
    const browW = (u) => (0.74 + 0.26 * Math.min(1, u / 0.22)) * (1 - 0.8 * Math.pow(Math.max(0, (u - 0.42) / 0.58), 1.25));
    const F2 = {
        near: {
            upper: [[-1, 7], [-4.5, -4.5], [-12.5, -14.8], [-24, -20.6], [-36, -20.6], [-45, -13], [-48.5, 2.5]],
            lower: [[-1, 7], [-5, 14.2], [-13, 20], [-25, 22.6], [-36, 21], [-44.5, 13.8], [-48.5, 2.5]],
            shut: [[-1, 7], [-6, 12], [-14, 16.5], [-25, 18.5], [-36, 17], [-44, 12], [-48.5, 6]],
            iris: { x: -24.2, y: 0.8, rx: 12.4, ry: 20.2 }, pupil: { rx: 0.46, ry: 0.46 }, shadow: 4.2,
            lights: [{ x: -4.6, y: -8.6, rx: 4.5, ry: 6.2, rot: -0.3 }, { x: 5, y: 9.6, rx: 2, ry: 2.6 }, { x: -7.6, y: 1.6, rx: 1.05, ry: 1.3 }],
            lash, lashW: 3.5, flickW: 1.4, flicks: [], shutLashes: [],
            lowerLine: [[-32, 22.5], [-40.5, 18.4], [-46.5, 10]], crease: [[-13, -23.2], [-24, -26.6], [-36, -26.5], [-45.5, -20.6]],
            brow: [[2, -26.2], [-10, -31.2], [-27, -33.2], [-42, -30], [-52.5, -23.2]], browW: 5.6,
        },
        far: {
            upper: [[31.5, 6], [34, -5], [39.5, -14.6], [46.5, -19.3], [53.5, -18.2], [58.5, -11], [60.5, 2.5]],
            lower: [[31.5, 6], [34, 13.2], [40, 19], [47, 21.5], [53.5, 19.8], [58, 13], [60.5, 2.5]],
            shut: [[31.5, 6], [35, 11], [40.5, 15.5], [47, 17.5], [53.5, 16], [58, 11], [60.5, 6]],
            iris: { x: 47.3, y: 0.6, rx: 8.4, ry: 19 }, pupil: { rx: 0.46, ry: 0.46 }, shadow: 4,
            lights: [{ x: -3.2, y: -8.2, rx: 3, ry: 5.8, rot: -0.3 }, { x: 3.4, y: 9.2, rx: 1.45, ry: 2.3 }, { x: -5, y: 1.6, rx: 0.8, ry: 1.1 }],
            lash, lashW: 3.2, flickW: 1.4, flicks: [], shutLashes: [],
            lowerLine: [[50, 21], [55.5, 17.3], [59.5, 9.5]], crease: [[38.5, -22.6], [46, -25.4], [53.5, -24.6], [58.8, -19.4]],
            brow: [[30, -26.2], [39, -31.2], [50, -32.6], [60, -28.4], [65, -22.6]], browW: 5,
        },
        face: [[58, -72], [71.5, -44], [74.5, -14], [74, 4], [70, 24], [62, 42], [52, 57.5], [41.5, 70], [31, 78.5], [21.5, 81.5], [12, 80.5], [-6, 76], [-30, 67], [-52.5, 52.5], [-62.5, 39], [-66.8, 22], [-69, 2], [-70, -30], [-52, -70], [0, -82]],
        ear: [[-66, 4, 1], [-73, -5], [-83, 0], [-87, 16], [-83, 33], [-74, 43], [-66, 37, 1]],
        earIn: [[[-71, 1.5], [-77.5, 2], [-82.5, 9], [-83.2, 21], [-80, 31]], [[-72.5, 9.5], [-77.5, 15.5], [-77.5, 25.5], [-73, 33.5]], [[-77.5, 15.5], [-78.9, 13.8], [-80.2, 12.2]], [[-68.5, 18], [-71.5, 21], [-69.8, 25.5]]],
        earShade: [[-70, 3, 1], [-76, 4], [-80.5, 11], [-80.8, 22], [-77.5, 31], [-71, 35, 1], [-72.5, 26], [-74.5, 16], [-73, 8]],
        farShade: [[66, -40, 1], [61, -22], [59.5, -4], [58.5, 12], [55, 28], [48.5, 44], [39.5, 59], [28.5, 72], [16, 81.5, 1], [31, 78.5], [41.5, 70], [52, 57.5], [62, 42], [70, 24], [74, 4], [74.5, -14], [71.5, -44, 1]],
        jaw: [[62, 42], [52, 57.5], [41.5, 70], [31, 78.5], [21.5, 81.5], [12, 80.5], [-6, 76], [-30, 67], [-52.5, 52.5], [-62.5, 39], [-66.8, 22]],
        nose: [[26.6, 30], [29.6, 35.6], [32.6, 41.2, 1], [30.2, 42.3], [27.6, 42.9]],
        // the fringe, from the tuft over the near ear to the far temple (its strands' tips the
        // corners), and the cap over the forehead it hangs from; the strands' partings; the shade
        // under the long strand and under the temple's
        fringe: [[-97, -36], [-93, -20], [-89.5, -8], [-87, 6, 1], [-83.5, -3], [-80.5, -13, 1], [-77.5, 0], [-73, 15], [-67, 31, 1], [-65, 15], [-63.5, -4], [-62.5, -22, 1], [-60.5, -21], [-56.5, -18.5, 1], [-54, -27], [-50.5, -39], [-47, -52, 1], [-44, -44], [-40, -38, 1], [-37.5, -46], [-33, -57, 1], [-29, -46], [-22, -35], [-13, -25, 1], [-12, -32.5], [-9.5, -40, 1], [-8, -31], [-4, -20, 1], [-3, -24], [-1.5, -28.5, 1], [0.5, -18], [5.5, -8], [13, 0, 1], [16, -9], [19, -21], [20.5, -33, 1], [22.5, -23], [27, -14, 1], [30, -25], [34.5, -41], [38, -56, 1], [41, -47], [45.5, -39.5, 1], [48.5, -46], [52, -52, 1], [55, -40], [57.5, -26], [61.5, -14, 1], [65.5, -22], [67.5, -31, 1], [68, -20], [70.5, -8], [76, 2, 1], [80.5, -9], [83.5, -24], [85, -40]],
        capTop: [[84, -46], [82, -78], [66, -106], [32, -127], [-10, -138], [-54, -130], [-84, -108], [-104, -72], [-102, -40]],
        strands: [[[-80.5, -13], [-83.5, -28], [-89, -42]], [[-62.5, -22], [-64.5, -38], [-69.5, -54]], [[-47, -52], [-50, -68], [-49.5, -86], [-44, -104]], [[-33, -57], [-35.5, -72], [-34, -90], [-28, -110]], [[-9.5, -40], [-13, -58], [-14, -78], [-11, -100]], [[-1.5, -28.5], [-2.5, -40], [-4.5, -52]], [[20.5, -33], [20, -52], [17, -72], [12, -90]], [[38, -56], [38, -72], [34, -90], [26, -106]], [[52, -52], [53, -66], [50, -82]], [[67.5, -31], [69, -48], [67, -64]]],
        fringeShade: [[[20.5, -33, 1], [20, -52], [17, -72, 1], [24.5, -55], [26.5, -38], [24, -24]], [[67.5, -31, 1], [69, -48], [67, -64, 1], [73, -50], [73.5, -33], [70, -22]]],
        mouth: { soft: [[8.5, 59.6], [13, 60.9], [18, 61.2], [26, 58.9]], smile: [[7.6, 57.4], [12.4, 60.4], [18, 61.6], [23.4, 60.4], [27.6, 56.6]], tick: [[27.4, 54.4], [28.9, 56.6], [28.3, 59]], lip: [[14, 66.4], [18, 67.1], [21.5, 66.2]], lipSmile: [[14, 67], [18, 67.8], [21.5, 66.8]] },
    };
    // the approved head's hair (cast/riku.js's three-quarter head, on the face's card): the mass,
    // the layer under the nape, each tuft's shade, where one tuft lies over the next, the light
    Object.assign(F2, {
        mass: [[70, -18], [84, -34], [87, -36, 1], [89.5, -28], [93, -20, 1], [92.8, -27], [92.6, -34, 1], [95, -31.5], [98.5, -25.5, 1], [98.2, -37], [95.6, -49], [92, -60], [89.8, -72], [85.5, -89], [79.5, -101], [73.5, -108.5, 1], [75, -115.5], [70.5, -122], [61, -128.5], [48, -134], [34, -138.5], [22, -141.5], [15.5, -142.5], [14.5, -148], [9.5, -154], [0, -158, 1], [5, -152.5], [7, -146.5], [6.5, -141.5, 1], [-10, -144.5], [-32, -144.5], [-52, -140], [-70, -133, 1], [-80, -135.6], [-91.5, -135, 1], [-84.5, -131.6], [-79.5, -128, 1], [-88, -124.8], [-98, -122.5, 1], [-91, -116.5], [-87, -110.5, 1], [-97, -108], [-110.5, -100], [-122, -88], [-130, -72, 1], [-120.5, -78.5], [-113.5, -76.5], [-109.5, -68, 1], [-116.5, -62], [-124, -52, 1], [-115.5, -52], [-112, -45, 1], [-119, -36], [-126, -22], [-128, -6, 1], [-120.5, -14], [-114.5, -16], [-110, -8, 1], [-113, 4], [-115.5, 17], [-117, 30, 1], [-110, 23], [-106, 17, 1], [-105, 30], [-102, 44], [-98, 57, 1], [-94.5, 46], [-92, 40, 1], [-89.5, 47], [-87, 52.5, 1], [-85, 45], [-83, 40, 1], [-81, 52], [-77, 66, 1], [-74, 52], [-71, 42, 1], [-64, 30], [-56, -10], [0, -50], [50, -40]],
        under: [[[-99, -16, 1], [-102, 6], [-100, 26], [-96.5, 44], [-92, 62, 1], [-66, 70], [-58, 40], [-62, 0], [-80, -20]]],
        tuftShade: [[[93, -20, 1], [91.5, -34], [89.5, -50], [86, -66, 1], [96, -60], [97, -30]], [[-98, -122.5, 1], [-88, -123.5], [-77, -121.5], [-64, -115.5, 1], [-76, -114], [-87, -110.5, 1], [-92, -110], [-99, -116]], [[-130, -72, 1], [-121, -82.5], [-110.5, -85], [-100, -80.5], [-92, -74, 1], [-101, -73], [-109.5, -68, 1], [-116, -66], [-126, -62]], [[-128, -6, 1], [-124.5, -19.5], [-117, -28.5], [-107, -32], [-99, -28, 1], [-105, -20], [-110, -8, 1], [-116, -6], [-124, -2]], [[-117, 30, 1], [-114.5, 17], [-110, 5], [-101, -3, 1], [-105, 6], [-106, 17, 1], [-107, 24], [-112, 32]]],
        tuftLines: [[[87, -36], [86.5, -50], [83, -64]], [[73.5, -108.5], [70.5, -97], [71.5, -84]], [[32, -128], [48, -113], [58, -95], [62, -76]], [[-24, -135.5], [-42, -131], [-57, -123.5]], [[6.5, -141.5], [4.5, -134], [7, -127]], [[-5, -139.5], [-11, -131], [-13.5, -121]], [[17.5, -138], [23.5, -130.5], [26, -122]], [[-87, -110.5], [-76, -114], [-64, -115.5]], [[-109.5, -68], [-101, -73], [-92, -74]], [[-112, -45], [-104, -52], [-96, -54]], [[-110, -8], [-105, -20], [-99, -28]], [[-106, 17], [-105, 6], [-101, -3]], [[-92, 40], [-93.5, 30], [-92.5, 21]], [[-83, 40], [-84.2, 35], [-84.5, 30]]],
        lights: [[[-58, -110.5, 1], [-73.5, -103.5], [-85.5, -92.5], [-92, -78.5, 1], [-83, -87], [-73, -96.5], [-64, -104.5]], [[-93.5, -70.5, 1], [-97.5, -62.5], [-97.8, -54.5, 1], [-95, -62.5]], [[-49, -107, 1], [-61, -99.5], [-69.5, -90.5, 1], [-63, -94]], [[-46.5, -106, 1], [-51.5, -94], [-53, -78, 1], [-56, -93]], [[-37, -103, 1], [-39, -94], [-39.5, -85, 1], [-41, -94]], [[-23, -109, 1], [-25.5, -93], [-25.5, -73, 1], [-32, -92]], [[-5, -102, 1], [-5.5, -86], [-3.5, -64, 1], [-12, -84]], [[4.5, -99, 1], [6, -90], [7, -81, 1], [3.5, -90]], [[17, -101, 1], [22.5, -89], [24.5, -75, 1], [17.5, -88]], [[36, -96, 1], [41, -87], [43.5, -78, 1], [38.5, -86.5]]],
    });
    // The seagull printed on his chest: cast/riku.js's wings and body, laid flat (its three-quarter
    // drawing opened out, the far wing more than the near): metres across his chest (his right +)
    // and down it, from the wings' join
    const GULL = (() => {
        const W1 = [[-15.7, 205.6, 1], [-29.5, 189.5], [-45.6, 182], [-61.7, 184.9], [-74.3, 195.3, 1], [-61.7, 191.8], [-47.9, 192.4], [-35.3, 199.3], [-23.8, 210.2, 1]];
        const W2 = [[-8.8, 203.3, 1], [0.4, 188.9], [11.9, 181.4], [23.4, 182.6], [32.6, 190.1, 1], [22.8, 188.3], [13.6, 189.5], [5, 196.4], [-3.1, 207.3, 1]];
        const BD = [[-31.8, 215.4, 1], [-22.6, 207.3], [-11.1, 202.7], [-0.8, 201], [4.4, 203.3, 1], [9.6, 205, 1], [3.8, 207.3, 1], [-4.2, 211.9], [-15.7, 215.9], [-26, 217.7]];
        return [W1, W2, BD].map((sh) => sh.map(([x, y, c]) => [(-(x + 12) * (x < -12 ? 1.2 : 1.6)) / 1000, ((y - 200) * 1.15) / 1000, c]));
    })();
    const PRINT = { y: 1.305, x: 0.004 };

    // ================================================================== the figure
    function draw(g, cam, x, z, L, o = {}) {
        const q = opts(o), psi = q.psi, Rg = Mob.rig('riku', cam, x, z, q), K = Rg.K, B = Rg.B;
        const cP = Math.cos(psi), sP = Math.sin(psi);
        const world = (p) => [x + p[0] * cP + p[2] * sP, p[1], z - p[0] * sP + p[2] * cP];
        const worldDir = (d) => [d[0] * cP + d[2] * sP, d[1], -d[0] * sP + d[2] * cP];
        const own = (p) => { const ax = p[0] - x, az = p[2] - z; return [ax * cP - az * sP, p[1], ax * sP + az * cP]; };
        const ownDir = (d) => [d[0] * cP - d[2] * sP, d[1], d[0] * sP + d[2] * cP];
        const eye = own(cam.eye), pj = (p) => cam(...world(p)), X = (p) => { const r = cam(...world(p)); return [r[0], r[1]]; };
        const Lo = unit(ownDir(o.light ?? [-0.8, 0.45, -0.4])), LW3 = unit(o.light ?? worldDir(Lo));
        const sc = pj(K.pel)[2];                                   // screen units a metre, at him
        // paints: lit and in shade (k −0.5, the close-up's), the skin's shade as his hands'
        const lit = (n, k = 0.3) => P.css(L(P.C(HEX[n]), k)), dim = (n, k = -0.5) => P.css(L(P.C(HEX[n]), k));
        const skinSh = P.css(L(P.C(HEX.skin), -0.9));
        const INK = P.css(P.mix(P.C(Cel.INK), L(P.C(Cel.INK), 0), 0.5)), LW = Cel.LINE * 0.9, FW = Cel.FINE * 0.9;
        const fine = (m = 1, col = INK) => ({ w: FW * m, color: col });
        const line = (pts, seed, m = 1, col = INK, taper = [0.3, 0.4]) => { if (pts.length > 1) Cel.line(g, pts, { ...fine(m, col), seed, taper, tip: 0.15 }); };
        const dashes = (pts, on, off, color, w, seed) => {
            if (pts.length < 2) return;
            let left = on, dr = true, a = pts[0], run = [a], k = 0;
            for (let i = 1; i < pts.length; i++) {
                const b = pts[i];
                let d = Math.hypot(b[0] - a[0], b[1] - a[1]);
                while (d > left) { const u = left / d, m = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; if (dr) { run.push(m); Cel.line(g, run, { w, color, taper: [0, 0], tip: 1, press: 0, seed: seed + k++ }); } a = m; run = [a]; d -= left; dr = !dr; left = dr ? on : off; }
                left -= d; a = b; if (dr) run.push(b);
            }
            if (dr && run.length > 1) Cel.line(g, run, { w, color, taper: [0, 0], tip: 1, press: 0, seed: seed + k });
        };
        const stitchT = P.css(L(P.mix(P.C(HEX.shirtShade), P.C(Cel.INK), 0.3), 0.3)), stitchJ = P.css(L(P.C(HEX.stitch), 0.45)), stitchB = P.css(L(P.C(HEX.beltStitch), 0.5));

        // ---------------------------------------------------------------- surfaces
        // f(u, v) → a point in his metres; the grid's normals from the surface itself (outward from
        // c(u), or `side` for a sheet); which cells face the camera; their screen points
        const mesh = (f, nu, nv, c = null, side = null) => {
            const e = 1e-3, p = [], n = [], s = [];
            for (let j = 0; j <= nu; j++) {
                const u = j / nu, rp = [], rn = [], rs = [];
                for (let i = 0; i <= nv; i++) {
                    const v = i / nv, a = f(u, v), du = sub(f(Math.min(1, u + e), v), f(Math.max(0, u - e), v)), dv = sub(f(u, v + e), f(u, v - e));
                    let nn = unit(cross(du, dv));
                    const ref = side ? side(u, v) : sub(a, c(u));
                    if (dot(nn, ref) < 0) nn = mul(nn, -1);
                    rp.push(a); rn.push(nn); const q2 = pj(a); rs.push([q2[0], q2[1]]);
                }
                p.push(rp); n.push(rn); s.push(rs);
            }
            const cf = [];
            for (let j = 0; j < nu; j++) { const r = []; for (let i = 0; i < nv; i++) { const nc = add(add(n[j][i], n[j][i + 1]), add(n[j + 1][i], n[j + 1][i + 1])), pc = mul(add(add(p[j][i], p[j][i + 1]), add(p[j + 1][i], p[j + 1][i + 1])), 0.25); r.push(dot(nc, sub(eye, pc)) > 0); } cf.push(r); }
            return { f, nu, nv, p, n, s, cf, front: (u, v, k = 0) => { const a = f(u, v), du = sub(f(Math.min(1, u + e), v), f(Math.max(0, u - e), v)), dv = sub(f(u, v + e), f(u, v - e)); let nn = unit(cross(du, dv)); const ref = side ? side(u, v) : sub(a, c(u)); if (dot(nn, ref) < 0) nn = mul(nn, -1); return dot(nn, unit(sub(eye, a))) > k; } };
        };
        const wound = (path, pts) => {
            let ar = 0;
            for (let k = 0; k < pts.length; k++) { const a = pts[k], b = pts[(k + 1) % pts.length]; ar += a[0] * b[1] - b[0] * a[1]; }
            if (Math.abs(ar) < 1e-4) return;
            (ar < 0 ? pts.slice().reverse() : pts).forEach(([px, py], k) => (k ? path.lineTo(px, py) : path.moveTo(px, py)));
            path.closePath();
        };
        const quad = (M, j, i) => [M.s[j][i], M.s[j][i + 1], M.s[j + 1][i + 1], M.s[j + 1][i]];
        const cells = (M, pick = () => true) => { const path = new Path2D(); for (let j = 0; j < M.nu; j++) for (let i = 0; i < M.nv; i++) if (pick(j, i)) wound(path, quad(M, j, i)); return path; };
        // the outline round it all (stroked twice as heavy, then the fill over it)
        const solid = (paths, fill) => {
            const U = new Path2D();
            for (const pth of paths) U.addPath(pth);
            g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = Cel.local(g, 2 * LW); g.strokeStyle = INK; g.stroke(U);
            if (fill) { g.fillStyle = fill; g.fill(U, 'nonzero'); }
            g.restore();
            return U;
        };
        const paint = (path, color, clip = null) => { g.save(); if (clip) g.clip(clip, 'nonzero'); g.fillStyle = color; g.fill(path, 'nonzero'); g.restore(); };
        // where val(j, i) < 0 on the cells that face us: cut along val = 0 inside each cell
        const field = (M, val, pick = (j, i) => M.cf[j][i]) => {
            const V = M.p.map((row, j) => row.map((_, i) => val(j, i))), path = new Path2D();
            for (let j = 0; j < M.nu; j++) for (let i = 0; i < M.nv; i++) {
                if (!pick(j, i)) continue;
                const ix = [[j, i], [j, i + 1], [j + 1, i + 1], [j + 1, i]], vs = ix.map(([a, b]) => V[a][b]), xs = ix.map(([a, b]) => M.s[a][b]);
                if (vs.every((v) => v >= 0)) continue;
                if (vs.every((v) => v < 0)) { wound(path, xs); continue; }
                const poly = [];
                for (let k = 0; k < 4; k++) { const a = k, b = (k + 1) % 4; if (vs[a] < 0) poly.push(xs[a]); if ((vs[a] < 0) !== (vs[b] < 0)) { const t = vs[a] / (vs[a] - vs[b]); poly.push([lerp(xs[a][0], xs[b][0], t), lerp(xs[a][1], xs[b][1], t)]); } }
                if (poly.length > 2) wound(path, poly);
            }
            return path;
        };
        const lightK = (M, k, wob = null) => field(M, (j, i) => dot(M.n[j][i], Lo) - k + (wob ? wob(j / M.nu, i / M.nv) : 0));
        // a line on a surface through (u, v) points (made dense), in runs where it faces us
        const onLine = (M, uv, k = 0.02, n = 6) => {
            const pts = [];
            for (let a = 0; a < uv.length - 1; a++) for (let b = 0; b < n; b++) pts.push([lerp(uv[a][0], uv[a + 1][0], b / n), lerp(uv[a][1], uv[a + 1][1], b / n)]);
            pts.push(uv[uv.length - 1]);
            const runs = [[]];
            for (const [u, v] of pts) { if (M.front(u, v, k)) runs[runs.length - 1].push(X(M.f(u, v))); else if (runs[runs.length - 1].length) runs.push([]); }
            return runs.filter((r) => r.length > 1);
        };
        // a shadow: points carried along the light by d onto what is behind them
        const castX = (pts, d) => P.hull(pts.map((p) => X(sub(p, mul(Lo, d))))).map((h) => [h[0], h[1]]);

        // ---------------------------------------------------------------- the body's axis
        // between the pelvis (to its joints' height) and the shoulders, leaning, listing and turning as
        // the walk or the stance turns them; T: a point authored on the standing build, [right, up,
        // forward] from the axis
        const sC = mul(add(K.sho[0], K.sho[1]), 0.5), sSl = (K.sho[1][1] - K.sho[0][1]) / (K.sho[1][0] - K.sho[0][0]);
        const pC = K.pel, pSl = (0.8 * (K.hip[1][1] - K.hip[0][1])) / (K.hip[1][0] - K.hip[0][0]);
        const axis = (py) => { const u = clamp((py - PEL_Y) / (SHO_Y - PEL_Y)); return { x: lerp(pC[0], sC[0], u), dy: lerp(pC[1] - PEL_Y, sC[1] - SHO_Y, u), z: lerp(pC[2], sC[2], u), sl: lerp(pSl, sSl, u), yaw: lerp(K.yawP, K.yawC, u) }; };
        const T = (px, py, pz) => { const A = axis(py), c = Math.cos(A.yaw), s = Math.sin(A.yaw); return [A.x + px * c - pz * s, py + A.dy + A.sl * px, A.z + px * s + pz * c]; };
        const turn = (py, d) => { const A = axis(py), c = Math.cos(A.yaw), s = Math.sin(A.yaw); return [d[0] * c - d[2] * s, d[1], d[0] * s + d[2] * c]; };
        // a section round the body: θ from the middle of the back towards his right; a little square
        // (a body, not a pipe); its outward normal in the section's plane
        const EX = 0.9;
        const secXZ = (a, bk, fr, th) => { const s = Math.sin(th), c = Math.cos(th), b = c >= 0 ? bk : fr; return [a * sg(s) * Math.abs(s) ** EX, -b * sg(c) * Math.abs(c) ** EX, b]; };
        const secN = (a, b, th) => { const s = Math.sin(th), c = Math.cos(th); return unit([(sg(s) * Math.abs(s) ** (2 - EX)) / a, 0, (-sg(c) * Math.abs(c) ** (2 - EX)) / b]); };

        // ---------------------------------------------------------------- the head's pose
        // turned (yaw), leaning (roll) and bowed (pitch, o.nod: a nod) about its pivot at the top of
        // the neck; rotInv takes his axes back to the head's (c2, s2: a pitch other than the nod's)
        const hy = 0.3 * (K.yawC ?? 0) + (o.turn ?? 0), rho = 1.5 * (K.drop ?? 0) - (o.tilt ?? 0), ch = Math.cos(hy), shy = Math.sin(hy), cr = Math.cos(rho), sr = Math.sin(rho);
        const pit = o.nod ?? 0, cp = Math.cos(pit), sp2 = Math.sin(pit);
        const rot = (p) => { const x1 = p[0] * ch - p[2] * shy, z1 = p[0] * shy + p[2] * ch, y1 = x1 * sr + p[1] * cr; return [x1 * cr - p[1] * sr, y1 * cp - z1 * sp2, y1 * sp2 + z1 * cp]; };
        const rotInv = (q, c2 = cp, s2 = sp2) => { const y2 = q[1] * c2 + q[2] * s2, z1 = -q[1] * s2 + q[2] * c2, x1 = q[0] * cr + y2 * sr, p1 = -q[0] * sr + y2 * cr; return [x1 * ch + z1 * shy, p1, -x1 * shy + z1 * ch]; };
        // (from in front the head sits 16 mm lower on the neck: the approved three-quarter head's
        // short neck, its chin near the collar; from behind the hair hides the difference)
        const KH = eye[2] > 0.2 ? add(K.head, [0, -0.016, 0]) : K.head;
        const PV = [0, -0.1, -0.02], at = (p) => add(add(KH, rot(sub(p, PV))), PV), atInv = (q) => add(rotInv(sub(sub(q, KH), PV)), PV);
        // the neck: from inside the collar up into the skull, leaning from the shoulders to the head
        const NB = [sC[0], sC[1] - SHO_Y + 1.39, sC[2] - 0.012], NT = at([0, -0.03, -0.03]);
        // where the near eye's inner corner is: the approved face (cast/riku.js's three-quarter
        // head) is laid there as a card square to the camera, its units millimetres
        const EC = [0.037, -0.01, 0.085];
        if (o.measure) return { eye: pj(at(EC)) };

        // ---------------------------------------------------------------- the headphones: where they are
        // Each cup: c where its foam meets its shell, n the way the foam faces, a the way to its
        // yoke (where the band goes in), b across. Round his neck (o.hp.k 0) they lie on his
        // collarbones, the foam up, the band behind his neck; worn (1) they are on his ears with the
        // band over his crown. Between, each cup turns from the one to the other (the shortest
        // turn) and swings out round his jaw, and the band goes up behind his head clear of the hair.
        const CUP = { x: 0.098, y: 1.386, z: 0.042, r: 0.025, foam: 0.0115, shell: 0.013 };
        // Worn, from in front, each cup goes where the approved face's card has that ear: on the
        // ray from the eye through the drawn ear, at the cup's depth behind the near eye's corner
        // (the near ear 26 mm behind it, the far one 150, behind the face). In the head's own axes,
        // so the cups bow with it.
        const CAMH = eye[2] > 0.2 && o.camera ? (() => { const R = rotInv(ownDir(o.camera.right), 1, 0), Uq = rotInv(ownDir(o.camera.up), 1, 0), F = rotInv(ownDir(o.camera.fwd), 1, 0); return { R, U: Uq, F, D: len(sub(at(EC), eye)) }; })() : null;
        const earOnCard = (near) => { const [cx, cy, dz] = near ? [-77, 19, 0.026] : [54, 24, 0.15], m = (0.001 * (CAMH.D + dz)) / CAMH.D; return add(add(EC, add(mul(CAMH.R, cx * m), mul(CAMH.U, -cy * m))), mul(CAMH.F, dz)); };
        const nearSd = eye[0] > 0 ? 1 : -1;
        const hpK = clamp(o.hp?.k ?? 0);
        const cupAt = (sd, k) => {
            const c0 = T(sd * CUP.x, CUP.y, CUP.z), n0 = unit(turn(CUP.y, [-sd * 0.35, 0.8, 0.5])), a0 = perp(turn(CUP.y, [0, 0.3, -1]), n0);
            if (k <= 0) return { c: c0, n: n0, a: a0, b: cross(n0, a0) };
            const c1 = at(CAMH ? earOnCard(sd === nearSd) : [sd * 0.101, -0.016, -0.004]), n1 = unit(rot([-sd, 0, 0])), a1 = perp(rot([sd * 0.1, 1, -0.06]), n1);
            const q = slerp(qOf(n0, a0), qOf(n1, a1), k), n = unit(qRot(q, [1, 0, 0])), a = perp(qRot(q, [0, 1, 0]), n), sw = Math.sin(Math.PI * k);
            return { c: add(lerp3(c0, c1, k), turn(1.45, [sd * 0.06 * sw, 0.015 * sw, -0.01 * sw])), n, a, b: cross(n, a) };
        };
        const cupsF = [cupAt(-1, hpK), cupAt(1, hpK)];
        const yoke = (C) => add(add(C.c, mul(C.a, CUP.r + 0.002)), mul(C.n, -CUP.shell * 0.45));
        // the band: half an ellipse from yoke to yoke in the plane of the cups and its top (behind
        // his neck, over his crown, between them turned from the one to the other), pushed out of
        // the hair where it would go in
        const inEgg = (q, E, m) => { const d = [(q[0] - E.c[0]) / (E.a + m), (q[1] - E.c[1]) / (E.b + m), (q[2] - E.c[2]) / (E.d + m)]; return Math.hypot(...d); };
        const band = (() => {
            const ends = (k) => { const L0 = yoke(cupAt(-1, k)), R0 = yoke(cupAt(1, k)); return { O: lerp3(L0, R0, 0.5), e1: unit(sub(R0, L0)), h: len(sub(R0, L0)) / 2 }; };
            const E0 = ends(0), E1 = ends(1), Ek = hpK > 0 ? ends(hpK) : E0;
            // (from in front the hair is the approved drawing's, lower than the egg: the band lies on it)
            const HB = eye[2] > 0.2 ? { ...HAIR, a: HAIR.a - 0.004, b: HAIR.b - 0.016 } : HAIR;
            const M0 = T(0, 1.408, -0.068), M1 = at([0, HB.c[1] + HB.b + 0.004, HB.c[2] - 0.012]);
            const d0 = perp(sub(M0, E0.O), E0.e1), d1 = perp(sub(M1, E1.O), E1.e1), dk = perp(lerp3(d0, d1, hpK), Ek.e1);
            let r = lerp(dot(sub(M0, E0.O), d0), dot(sub(M1, E1.O), d1), hpK);
            if (hpK > 0.02) for (let k = 0; k < 50 && inEgg(atInv(add(Ek.O, mul(dk, r))), HB, 0.01) < 1; k++) r += 0.004;
            const pts = [];
            for (let i = 0; i <= 40; i++) {
                const th = (i / 40) * Math.PI;
                let p = add(Ek.O, add(mul(Ek.e1, -Ek.h * Math.cos(th)), mul(dk, r * Math.sin(th))));
                if (hpK > 0.02) { const q = atInv(p), m = inEgg(q, HB, 0.006); if (m < 1) p = at(add(HB.c, mul(sub(q, HB.c), 1 / m))); }
                pts.push({ p, nr: unit(add(mul(Ek.e1, -Math.cos(th) / Ek.h), mul(dk, Math.sin(th) / r))) });
            }
            return { pts, Nb: unit(cross(Ek.e1, dk)) };
        })();
        // what is in front of a place, from the camera: the hair, the face, the neck, the chest (as
        // eggs; the head's in its own axes)
        const NECKE = { c: lerp3(NB, NT, 0.5), a: 0.038, b: len(sub(NT, NB)) / 2 + 0.01, d: 0.038 }, CHEST = { c: T(0, 1.2, 0), a: 0.165, b: 0.24, d: 0.1 };
        const crossesE = (e0, p1, E) => {
            const A0 = [(e0[0] - E.c[0]) / E.a, (e0[1] - E.c[1]) / E.b, (e0[2] - E.c[2]) / E.d], B0 = [(p1[0] - E.c[0]) / E.a, (p1[1] - E.c[1]) / E.b, (p1[2] - E.c[2]) / E.d], d = sub(B0, A0);
            const qa = dot(d, d), qb = 2 * dot(A0, d), qc = dot(A0, A0) - 1, D = qb * qb - 4 * qa * qc;
            if (D < 0) return false;
            const t = (-qb - Math.sqrt(D)) / (2 * qa);
            return t > 0 && t < 0.985;
        };
        const HAIRS = { c: HAIR.c, a: HAIR.a - 0.006, b: HAIR.b - 0.006, d: HAIR.d - 0.006 };
        const hidden = (p) => { const eh = atInv(eye), ph = atInv(p); return crossesE(eh, ph, HAIRS) || crossesE(eh, ph, FACE) || crossesE(eye, p, NECKE) || crossesE(eye, p, CHEST); };

        // ---------------------------------------------------------------- the arms' bones
        const U = B.upper, FO = B.fore, JL = K.sho[0], JR = K.sho[1];
        const arms = [null, null];
        let leftHand = null;
        const V = o.camera ? Hand3.view(o.camera) : null;
        if (o.bag) {
            const W = T(...WL0), A = Hand3.place({ shoulder: world(JL), wrist: world(W), u: worldDir(turn(1, unit(UL0))), w: worldDir(turn(1, unit(BL0))), pose: CUP_POSE, side: 'left', upper: U, fore: FO, size: 0.97, swivel: worldDir(turn(1.1, [-0.6, -0.1, -1])) });
            arms[0] = { i: 0, J: JL, E: own(A.elbow), W };
            leftHand = A;
        } else if (!o.walk) {
            // standing, his left hand in the front pocket of his jeans: the elbow out and back
            const W = [K.pel[0] - 0.122, K.pel[1] - 0.004, 0.085], d0 = sub(W, JL), d = Math.min(len(d0), (U + FO) * 0.99), dir = unit(d0), a = (U * U - FO * FO + d * d) / (2 * d), h = Math.sqrt(Math.max(0, U * U - a * a));
            arms[0] = { i: 0, J: JL, E: add(JL, add(mul(dir, a), mul(perp([-0.55, 0, -1], dir), h))), W, pocket: true };
        } else { const a = armSwing(B, K, 0); arms[0] = { i: 0, J: JL, E: a.e, W: a.w }; }
        if (o.arm) arms[1] = { i: 1, J: JR, E: own(o.arm.e), W: own(o.arm.w), draw: o.arm.draw };
        else if (!o.walk) arms[1] = { i: 1, J: JR, E: add(JR, [0.03, -0.28, 0.0]), W: add(JR, [0.04, -0.525, 0.03]) };
        else { const a = armSwing(B, K, 1); arms[1] = { i: 1, J: JR, E: a.e, W: a.w }; }
        // a shot that builds both arms (Hand3): their elbows and wrists, their forearms drawn by it
        if (o.arms) for (const i of [0, 1]) if (o.arms[i]) arms[i] = { i, J: K.sho[i], E: own(o.arms[i].e), W: own(o.arms[i].w), draw: o.arms[i].draw };
        // a shot that puts his hands on the headphones' cups: o.grip(the cups in the world, { shoulder,
        // left: the left arm the bag gives, at/dir: his body's points
        // and directions in the world }) → [left, right], each a cast/hand3.js arm or null
        if (o.grip) {
            const cw = cupsF.map((C) => ({ c: world(C.c), n: worldDir(C.n), a: worldDir(C.a), b: worldDir(C.b), r: CUP.r, shell: CUP.shell }));
            const got = o.grip(cw, { shoulder: [world(K.sho[0]), world(K.sho[1])], left: leftHand, at: (px, py, pz) => world(T(px, py, pz)), dir: (py, d) => worldDir(turn(py, unit(d))) });
            for (const i of [0, 1]) if (got[i]) { arms[i] = { i, J: K.sho[i], E: own(got[i].elbow), W: own(got[i].wrist), hand: got[i] }; if (i === 0) leftHand = null; }
        }
        const front = eye[2] > 0.2;                                  // the camera in front of him
        for (const A of arms) {
            A.sd = A.i ? 1 : -1;
            A.ua = unit(sub(A.E, A.J)); A.Lr = len(sub(A.E, A.J));
            const fd = unit(sub(A.W, A.E)), bis = sub(A.ua, fd);
            // the back of the arm: where the elbow's point is (straight: behind him)
            A.back = len(bis) > 0.3 ? perp(bis, A.ua) : perp([0, 0, -1], A.ua);
            A.side2 = cross(A.ua, A.back);
            A.raise = clamp((A.E[2] - A.J[2]) / U, -1, 1);
            // which way the cloth hangs off the bone
            const gd = sub([0, -1, 0], mul(A.ua, dot([0, -1, 0], A.ua)));
            A.gd = len(gd) > 0.05 ? unit(gd) : [0, 0, 0];
            // nearer the camera than his side there (swung back at us), or beyond it
            const Ty = clamp(A.E[1], 1.02, 1.28), Rw = crow(TEE, (1.418 - Ty) / (1.418 - 0.961)), side = T(A.sd * Rw[1], Ty, 0);
            A.over = dot(sub(A.E, side), unit(sub(eye, side))) > 0.01 && Math.abs(A.E[0] - side[0]) < 0.12;
        }

        // ---------------------------------------------------------------- the T-shirt
        // The back under the cloth: the shoulder blades (out and up as the arm goes forward) as
        // heights off the sections. Folds are ridges on it: from the armpit of an arm that goes
        // forward across the back towards the other hip, bunched at the armpit of one held back or
        // pinning the bag, the gathers above the tuck; [[y, across], …], height, half width.
        const blades = arms.map((A) => ({ px: A.sd * (0.084 + 0.016 * A.raise), y: 1.262 + 0.008 * A.raise, h: 0.012 + 0.005 * Math.max(0, A.raise) }));
        const folds = [];
        for (const A of arms) {
            const sd = A.sd, r = A.raise;
            if (r > 0.1) {
                const k = clamp((r - 0.1) / 0.5);
                folds.push({ pts: [[1.248, sd * 0.158], [1.2, sd * 0.11], [1.13, sd * 0.045], [1.07, -sd * 0.01]], h: 0.004 + 0.009 * k, w: 0.02, line: k > 0.15 });
                if (k > 0.35) folds.push({ pts: [[1.196, sd * 0.163], [1.15, sd * 0.132], [1.105, sd * 0.106]], h: 0.007 * k, w: 0.015, line: true });
            } else if (r < -0.08 || (o.bag && A.i === 0)) {
                folds.push({ pts: [[1.252, sd * 0.16], [1.232, sd * 0.138], [1.224, sd * 0.114]], h: 0.007, w: 0.013, line: true });
                folds.push({ pts: [[1.208, sd * 0.162], [1.176, sd * 0.146], [1.15, sd * 0.14]], h: 0.006, w: 0.014, line: true });
            } else folds.push({ pts: [[1.232, sd * 0.157], [1.17, sd * 0.142], [1.11, sd * 0.138]], h: 0.006, w: 0.016, line: true });
        }
        // the cloth hanging from each shoulder blade to the tuck: a long soft drape
        for (const sd of [-1, 1]) folds.push({ pts: [[1.2, sd * 0.098], [1.12, sd * 0.106], [1.04, sd * 0.1], [0.99, sd * 0.108]], h: 0.007, w: 0.024, line: sd > 0, from: 1 });
        for (const [px, hh, dx, a] of [[-0.098, 0.048, -0.008, 0.0042], [-0.024, 0.028, 0.003, 0.003], [0.09, 0.064, 0.011, 0.0046]]) folds.push({ pts: [[0.962, px], [0.962 + hh * 0.55, px + dx * 0.45], [0.962 + hh, px + dx]], h: a, w: 0.008, line: true, from: 0 });
        // a fold's height at a place on the back: the nearest point of its crest, tapered at both ends
        const foldAt = (F, y, px) => {
            let best = 1e9, sAt = 0, tot = 0, side = 0;
            const L2 = []; for (let k = 0; k < F.pts.length - 1; k++) { const l = Math.hypot(F.pts[k + 1][0] - F.pts[k][0], F.pts[k + 1][1] - F.pts[k][1]); L2.push(l); tot += l; }
            let acc = 0;
            for (let k = 0; k < F.pts.length - 1; k++) {
                const [y0, x0] = F.pts[k], [y1, x1] = F.pts[k + 1], dy = y1 - y0, dx = x1 - x0, t = clamp(((y - y0) * dy + (px - x0) * dx) / (dy * dy + dx * dx || 1)), d = Math.hypot(y - (y0 + dy * t), px - (x0 + dx * t));
                if (d < best) { best = d; sAt = (acc + t * L2[k]) / tot; side = (y - (y0 + dy * t)) * -dx + (px - (x0 + dx * t)) * dy; }
                acc += L2[k];
            }
            const taper = F.from === 0 ? (1 - sAt) ** 0.7 : Math.sin(Math.PI * sAt) ** 0.6;
            return F.h * taper * (Math.exp(-((best / F.w) ** 2)) - 0.5 * Math.exp(-(((best - 1.5 * F.w) / F.w) ** 2)) * (side < 0 ? 1 : 0));
        };
        const backH = (y, px) => {
            let h = 0;
            for (const b of blades) { const dx = (px - b.px) / 0.05, dy = (y - b.y) / (y < b.y ? 0.04 : 0.075); h += b.h * Math.exp(-dx * dx - dy * dy); }
            for (const F of folds) h += foldAt(F, y, px);
            return h;
        };
        // in front: arms raised to the neck pull the chest from each armpit in towards the collar
        const ffolds = [];
        for (const A of arms) if (A.W[1] > A.E[1] + 0.05) { ffolds.push({ pts: [[1.238, A.sd * 0.158], [1.27, A.sd * 0.11], [1.31, A.sd * 0.07]], h: 0.006, w: 0.016, line: true, front: true }); ffolds.push({ pts: [[1.2, A.sd * 0.16], [1.215, A.sd * 0.12], [1.235, A.sd * 0.085]], h: 0.004, w: 0.013, line: true, front: true }); }
        const lipWob = (th) => 0.0032 * Math.sin(th * 5.4 + 0.6) + 0.0018 * Math.sin(th * 13 + 2);
        const teeAt = (u, v, out = 0) => {
            const [y, a, bk, fr] = crow(TEE, u), th = v * TAU, [px, pz, b] = secXZ(a + out, bk + out, fr + out, th), c = Math.cos(th);
            const h = c > 0 ? backH(y, px) * smooth(0.05, 0.5, c) : ffolds.reduce((t2, F) => t2 + foldAt(F, y, px), 0) * smooth(0.05, 0.5, -c), n = secN(a, b, th);
            return T(px + n[0] * h, y + (u > 0.85 ? lipWob(th) * smooth(0.85, 1, u) : 0), pz + n[2] * h);
        };
        const teeC = (u) => T(0, crow(TEE, u)[0], 0);
        const tee = mesh(teeAt, 56, 96, teeC);

        // ---------------------------------------------------------------- the sleeves and the bare arms
        // a ring round an arm's bone: t down it, r across; `back` the side of the elbow's point
        const ringAt = (A, t, r, sag = 0) => (v) => { const a = v * TAU; return add(add(A.J, mul(A.ua, t)), add(mul(A.gd, sag), add(mul(A.back, r * Math.cos(a)), mul(A.side2, r * Math.sin(a))))); };
        // the sleeve: wide and short, over the shoulder's round to its hem, its underside hanging off
        // the arm a little more towards the hem; a fold from the armpit towards the hem's back
        const HEMT = 0.168, SLV = [[-0.04, 0.024, 0], [-0.022, 0.04, 0], [0.0, 0.05, 0.001], [0.04, 0.058, 0.004], [0.09, 0.063, 0.008], [0.14, 0.066, 0.011], [HEMT, 0.067, 0.013]];
        const sleeveAt = (A) => (u, v) => {
            const [t, r, sag] = crow(SLV, u), a = v * TAU, fold = 0.0035 * Math.exp(-(((a - (A.raise > 0.1 ? 2.3 : 2.0)) / 0.32) ** 2)) * smooth(0.25, 0.8, u);
            return ringAt(A, t, r + fold, sag)(v);
        };
        // the bare upper arm out of it to the elbow: the triceps round its back, the elbow's point
        const armAt = (A) => (u, v) => {
            const t = lerp(HEMT - 0.05, A.Lr + 0.028, u), a = v * TAU, c = Math.max(0, Math.cos(a));
            let r = tab([[0, 0.0395], [0.45, 0.0398], [0.75, 0.036], [0.92, 0.032], [1.0, 0.031]], clamp(t / A.Lr));
            r *= 1 + 0.12 * Math.exp(-(((t / A.Lr - 0.5) / 0.22) ** 2)) * c * c + 0.1 * Math.exp(-(((t - A.Lr) / 0.018) ** 2)) * c ** 5;
            if (t > A.Lr) r *= Math.sqrt(Math.max(0.02, 1 - ((t - A.Lr) / 0.03) ** 2));
            return ringAt(A, t, r)(v);
        };
        const boneC = (A, t0, t1) => (u) => add(A.J, mul(A.ua, lerp(t0, t1, u)));
        const armWhole = (A) => {
            if (A.draw && !front) A.draw(g);
            else if (A.pocket) pocketFore(A);
            const S = mesh(sleeveAt(A), 14, 40, boneC(A, -0.04, HEMT)), M = mesh(armAt(A), 18, 32, boneC(A, HEMT - 0.05, A.Lr + 0.028));
            const SU = cells(S), MU = cells(M);
            // the sleeve's outline and its inside, the arm out of it, then the sleeve's outside over it
            solid([SU], lit('sleeveIn', 0));
            solid([MU], lit('skin'));
            paint(lightK(M, 0.12), skinSh, MU);
            // the sleeve's shadow on the arm under the hem
            const hemR = Array.from({ length: 24 }, (_, k) => ringAt(A, HEMT, 0.067, 0.013)(k / 24)), shadowS = castX(hemR.concat(hemR.map((p) => add(p, mul(A.ua, -0.03)))), 0.02);
            paint(pathOf(shadowS), skinSh, MU);
            line(elbowLine(A), 'el' + A.i, 0.8);
            g.save(); g.clip(SU, 'nonzero');
            g.fillStyle = lit('shirt'); g.fill(cells(S, (j, i) => S.cf[j][i]), 'nonzero');
            g.fillStyle = dim('shirtShade'); g.fill(lightK(S, 0.15), 'nonzero');
            g.restore();
            // the hem: its edge where we see it, the turn-up pressed above it and its stitching
            for (const r of onLine(S, [[1, 0], [1, 0.25], [1, 0.5], [1, 0.75], [1, 1]], -0.05, 8)) line(r, 'hm' + A.i, 1.0, INK, [0.1, 0.1]);
            const uHem = (t) => { let lo = 0, hi = 1; for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2; if (crow(SLV, m)[0] < t) lo = m; else hi = m; } return (lo + hi) / 2; };
            const u2 = uHem(HEMT - 0.02), u3 = uHem(HEMT - 0.012);
            for (const r of onLine(S, [[u2, 0], [u2, 0.25], [u2, 0.5], [u2, 0.75], [u2, 1]], 0.05, 8)) line(r.slice(1, -1), 'ht' + A.i, 0.7);
            const st = S.f(u3, 0.25), sp = pj(st)[2];
            for (const r of onLine(S, [[u3, 0], [u3, 0.25], [u3, 0.5], [u3, 0.75], [u3, 1]], 0.08, 8)) dashes(r.slice(1, -1), 0.0024 * sp, 0.0014 * sp, stitchT, FW * 0.8, 'hs' + A.i);
            // the fold from the armpit
            const fa = A.raise > 0.1 ? 2.3 : 2.0;
            for (const r of onLine(S, [[0.3, fa / TAU], [0.6, (fa + 0.05) / TAU], [0.92, (fa + 0.12) / TAU]], 0.05)) line(r, 'sf' + A.i, 0.85);
        };
        // the line where an arm bends, into the elbow from the forearm's side
        const elbowLine = (A) => {
            const fd = unit(sub(A.W, A.E)), bend = len(sub(A.ua, fd));
            if (bend < 0.35) return [];
            const inner = mul(A.back, -1), c0 = add(A.E, mul(inner, 0.028)), w = perp(cross(A.ua, inner), A.ua);
            if (dot(inner, sub(eye, c0)) < 0) return [];
            return [add(c0, mul(w, 0.014)), add(add(c0, mul(A.ua, -0.006)), mul(inner, 0.002)), add(c0, mul(w, -0.012))].map(X);
        };
        const pathOf = (pts) => { const p = new Path2D(); pts.forEach(([a, b], k) => (k ? p.lineTo(a, b) : p.moveTo(a, b))); p.closePath(); return p; };
        // standing, his left forearm goes forward round his hip into the pocket
        const pocketFore = (A) => {
            const fd = unit(sub(A.W, A.E)), Lf = len(sub(A.W, A.E)), A2 = { J: A.E, ua: fd, back: perp(A.back, fd), gd: [0, 0, 0] };
            A2.side2 = cross(fd, A2.back);
            const M = mesh((u, v) => ringAt(A2, lerp(-0.01, Lf, u), lerp(0.03, 0.024, u ** 1.3))(v), 10, 24, (u) => add(A.E, mul(fd, lerp(-0.01, Lf, u))));
            const MU = cells(M);
            solid([MU], lit('skin'));
            paint(lightK(M, 0.12), skinSh, MU);
        };

        // ---------------------------------------------------------------- the bag
        const bagTh = (u, v) => {
            const zz = lerp(BAG.z0, BAG.z1, u), yy = lerp(BAG.y0, BAG.y1, v);
            const tz = zz < BAG.c0 ? (BAG.c0 - zz) / (BAG.c0 - BAG.z0) : zz > BAG.c1 ? (zz - BAG.c1) / (BAG.z1 - BAG.c1) : 0;
            const ty = yy > BAG.top ? (yy - BAG.top) / 0.05 : 0, tb = yy < BAG.y0 + 0.026 ? (BAG.y0 + 0.026 - yy) / 0.026 : 0;
            return 0.003 + BAG.th * (1 - smooth(0, 1, tz) ** 0.65) * (1 - smooth(0, 1, ty)) * Math.sqrt(Math.max(0, 1 - tb * tb));
        };
        // (its mouth folded over once and not quite straight: a paper bag, not a board)
        const bagP = (u, v, outer) => T(BAG.x - (outer ? bagTh(u, v) : -0.001), lerp(BAG.y0, BAG.y1, v) + v ** 6 * (0.004 * Math.sin(23 * u + 0.7) + 0.003 * Math.sin(9 * u)), lerp(BAG.z0, BAG.z1, u));
        const bag = () => {
            const Mo = mesh((u, v) => bagP(u, v, true), 22, 18, null, () => turn(1.1, [-1, 0, 0])), Mi = mesh((u, v) => bagP(u, v, false), 22, 18, null, () => turn(1.1, [1, 0, 0]));
            const UO = cells(Mo), UI = cells(Mi);
            solid([UO, UI], lit('paper'));
            paint(cells(Mi, (j, i) => Mi.cf[j][i]), lit('paperShade'));
            // (the face against his side, seen past him from in front: in his shadow down from under
            // his arm, the paper's lower edge lighter where the light gets under it)
            const MiU = cells(Mi, (j, i) => Mi.cf[j][i]), fold = (BAG.y1 - 0.03 - BAG.y0) / (BAG.y1 - BAG.y0);
            paint(field(Mi, (j, i) => Math.max(0.22 - i / Mi.nv, i / Mi.nv - fold)), dim('paperShade', -0.25), MiU);
            paint(cells(Mo, (j, i) => Mo.cf[j][i]), lit('paper'));
            paint(lightK(Mo, 0.02), lit('paperShade', 0.1));
            // the shop's print on the face we see: its mark in its pink ring, the name's band
            if (Mo.front(0.5, 0.5)) {
                const pr = (px, py) => X(bagP(lerp(0.2, 0.8, px), lerp(0.82, 0.22, py), true));
                const ring = Array.from({ length: 24 }, (_, k) => { const a = (k / 24) * TAU; return pr(0.5 + 0.16 * Math.cos(a), 0.3 + 0.21 * Math.sin(a)); });
                Cel.fill(g, ring, lit('mark'));
                Cel.fill(g, Array.from({ length: 16 }, (_, k) => { const a = (k / 16) * TAU; return pr(0.5 + 0.09 * Math.cos(a), 0.3 + 0.12 * Math.sin(a)); }), lit('paper'));
                Cel.fill(g, [pr(0.25, 0.62), pr(0.75, 0.62), pr(0.75, 0.72), pr(0.25, 0.72)], lit('label'));
                Cel.fill(g, [pr(0.3, 0.8), pr(0.7, 0.8), pr(0.7, 0.9), pr(0.3, 0.9)], lit('band'));
            }
            // the paper creased round the cases, from their corners out to the edges and the mouth
            const cz = (zz) => (zz - BAG.z0) / (BAG.z1 - BAG.z0), cy = (yy) => (yy - BAG.y0) / (BAG.y1 - BAG.y0);
            for (const [pts, seed] of [[[[BAG.c0 + 0.004, BAG.top - 0.01], [BAG.c0 - 0.02, BAG.top + 0.022], [BAG.z0 + 0.006, BAG.top + 0.05]], 'bc1'], [[[BAG.c0 + 0.002, BAG.y0 + 0.03], [BAG.c0 - 0.024, BAG.y0 + 0.016], [BAG.z0 + 0.004, BAG.y0 + 0.006]], 'bc2'], [[[BAG.c0 + 0.02, BAG.top + 0.004], [0.0, BAG.top + 0.014], [BAG.c1 - 0.02, BAG.top + 0.004]], 'bc4'], [[[BAG.c1 - 0.004, BAG.top - 0.01], [BAG.c1 + 0.02, BAG.top + 0.022], [BAG.z1 - 0.006, BAG.top + 0.05]], 'bc5']]) {
                for (const M of [Mo, Mi]) for (const r of onLine(M, pts.map(([zz, yy]) => [cz(zz), cy(yy)]), 0.02)) line(r, seed + (M === Mi ? 'i' : ''), 0.8, P.css(L(P.C(HEX.paperEdge), M === Mi ? -0.3 : 0)));
            }
            // the fold across the mouth, and the side's gusset crease near the front edge
            const fy = cy(BAG.y1 - 0.03), gz = cz(BAG.z1 - 0.016);
            for (const M of [Mo, Mi]) {
                for (const r of onLine(M, [[0.02, fy], [0.3, fy + 0.004], [0.6, fy - 0.003], [0.98, fy + 0.002]], 0.02, 10)) line(r, 'bfo' + (M === Mi ? 'i' : ''), 0.9, P.css(L(P.C(HEX.paperEdge), -0.2)));
                for (const r of onLine(M, [[gz, 0.04], [gz - 0.004, 0.5], [gz, fy - 0.02]], 0.02, 10)) line(r, 'bg' + (M === Mi ? 'i' : ''), 0.7, P.css(L(P.C(HEX.paperEdge), -0.2)), [0.4, 0.2]);
            }
        };
        const bagBox = () => { const c = T(BAG.x - BAG.th / 2, (BAG.y0 + BAG.top) / 2, (BAG.c0 + BAG.c1) / 2), ax = [turn(1.06, [1, 0, 0]), [0, 1, 0], turn(1.06, [0, 0, 1])]; return V.box({ c: world(c), ax: ax.map(worldDir), h: [BAG.th / 2 + 0.002, (BAG.top - BAG.y0) / 2 + 0.004, (BAG.c1 - BAG.c0) / 2 + 0.01] }); };
        const skinPaint = { fill: lit('skin'), shade: skinSh, nail: P.css(L(P.C('#f9e7e2'), 0.5)) };
        const leftHandDraw = () => { if (leftHand && V) Hand3.draw(g, V.arm(leftHand), V.cam, { ...skinPaint, seed: 'lh', light: V.dir(LW3), behind: [bagBox()] }); };

        // ---------------------------------------------------------------- the jeans
        const seatAt = (u, v, out = 0) => {
            const [y, a, bk, fr] = crow(SEAT, u), th = v * TAU, [px, pz] = secXZ(a + out, bk + out, fr + out, th);
            // under the buttocks the seat meets the legs lower at the sides than at the crotch
            const dy = u > 0.8 ? -0.022 * smooth(0.8, 1, u) * smooth(0.15, 0.9, Math.abs(Math.sin(th))) : 0;
            return T(px, y + dy, pz);
        };
        const seat = mesh(seatAt, 24, 72, (u) => T(0, crow(SEAT, u)[0], 0));
        // a leg: a tube down the thigh and the shin (the bend at the knee eased), room in the denim
        const legAt = (i) => {
            const H = K.hip[i], Kn = K.knee[i], An = K.ank[i], l1 = len(sub(Kn, H)), l2 = len(sub(An, Kn)), Lt = l1 + l2 + 0.06, sd = i ? 1 : -1;
            const along = (t) => { const tt = t - 0.06; if (tt < l1) return add(H, mul(unit(sub(Kn, H)), tt)); return add(Kn, mul(unit(sub(An, Kn)), tt - l1)); };
            const dirAt = (t) => unit(sub(along(Math.min(Lt, t + 0.04)), along(Math.max(0, t - 0.04))));
            const f = (u, v) => {
                const t = u * Lt, c = along(t), d = dirAt(t), e1 = perp([sd, 0, 0], d), e2 = cross(d, e1), a = v * TAU;
                const r = tab([[0, 0.088], [0.2, 0.084], [0.38, 0.076], [0.52, 0.068], [0.7, 0.064], [1, 0.062]], u);
                return add(c, add(mul(e1, r * Math.cos(a) * 1.02), mul(e2, r * Math.sin(a))));
            };
            return { f, c: (u) => along(u * Lt), Lt, l1 };
        };
        const jeans = () => {
            const legs = [0, 1].map((i) => { const Lg = legAt(i); return { i, Lg, M: mesh(Lg.f, 30, 36, Lg.c), d: pj(K.knee[i])[2] }; });
            const order = legs[0].d < legs[1].d ? [legs[0], legs[1]] : [legs[1], legs[0]];     // far (smaller) first
            const SU = cells(seat), LU = order.map((l) => cells(l.M));
            solid([SU, ...LU], null);
            const jn = lit('jeans'), jd = dim('jeansShade');
            order.forEach((l, k) => {
                if (k) solid([LU[k]], null);
                paint(LU[k], jn);
                paint(lightK(l.M, 0.06, (u, v) => 0.05 * Math.sin(u * 19 + l.i * 2) * Math.cos(v * TAU)), jd, LU[k]);
            });
            paint(SU, jn);
            paint(lightK(seat, 0.06), jd, SU);
            // the walkman's shadow on his hip (it stands off it a little; the light carries it over)
            if (wm) paint(pathOf(castX(wm.box, 0.018)), jd, SU);
            twill(SU, seat);
            // the seat seam, the yoke's V, the back pockets, the fold under each buttock
            const sv = (y, px) => { const R = crow(SEAT, 0); void R; let lo = 0, hi = 1; for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; if (crow(SEAT, m)[0] > y) lo = m; else hi = m; } const u = (lo + hi) / 2, a = crow(SEAT, u)[1]; return [u, (Math.asin(clamp(px / a, -1, 1)) / TAU + 1) % 1]; };
            const seamLine = (pts, seed, m = 1.0) => { for (const r of onLine(seat, pts.map(([y, px]) => sv(y, px)), 0.02)) line(r, seed, m); };
            const stitch = (pts, seed, out = 0) => { const sp = pj(K.pel)[2]; for (const r of onLine(seat, pts.map(([y, px]) => sv(y, px + out)), 0.04)) dashes(r, 0.0024 * sp, 0.0013 * sp, stitchJ, FW * 1.15, seed); };
            seamLine([[0.955, 0.0], [0.9, 0.0], [0.85, 0.001], [0.808, 0.0]], 'jss', 1.05);
            seamLine([[0.932, -0.15], [0.912, -0.08], [0.896, 0.0], [0.912, 0.08], [0.932, 0.15]], 'jy', 1.05);
            for (const d of [0.004, 0.0075]) { stitch([[0.932 - d, -0.15], [0.912 - d, -0.08], [0.896 - d, 0.0], [0.912 - d, 0.08], [0.932 - d, 0.15]], 'jys' + d); stitch([[0.888, d], [0.85, d], [0.812, d]], 'jsst' + d); }
            for (const sd of [-1, 1]) {
                const pk = [[0.889, 0.03], [0.894, 0.08], [0.9, 0.133], [0.84, 0.131], [0.802, 0.126], [0.788, 0.08], [0.8, 0.035], [0.84, 0.031], [0.889, 0.03]].map(([y, px]) => [y, sd * px]);
                seamLine(pk, 'pk' + sd, 1.1);
                seamLine([[0.875, sd * 0.032], [0.88, sd * 0.08], [0.886, sd * 0.132]], 'ph' + sd, 0.85);
                stitch([[0.872, sd * 0.036], [0.842, sd * 0.035], [0.806, sd * 0.038], [0.795, sd * 0.08], [0.807, sd * 0.121], [0.842, sd * 0.126], [0.882, sd * 0.127]], 'pks' + sd);
                stitch([[0.879, sd * 0.034], [0.884, sd * 0.08], [0.89, sd * 0.13]], 'pkh' + sd);
                for (const d of [0, 0.006]) stitch([[0.856 - d, sd * 0.042], [0.845 - d, sd * 0.06], [0.853 - d, sd * 0.08], [0.845 - d, sd * 0.1], [0.858 - d, sd * 0.119]], 'pka' + sd + d);
                seamLine([[0.812, sd * 0.012], [0.806, sd * 0.05], [0.802, sd * 0.09], [0.806, sd * 0.12]], 'gf' + sd, 0.9);
            }
            // the near leg's side seam and the creases behind its knee
            for (const l of order) {
                const sd = l.i ? 1 : -1, uk = (l.Lg.l1 + 0.06) / l.Lg.Lt;
                for (const r of onLine(l.M, [[0.12, 0.25], [0.4, 0.25], [0.7, 0.25], [1, 0.25]].map(([u, v]) => [u, sd > 0 ? v : 0.75]), 0.05)) line(r, 'jm' + l.i, 0.85);
                for (const [du, w] of [[-0.03, 0.1], [0.0, 0.13], [0.03, 0.08]]) for (const r of onLine(l.M, [[uk + du, 0.5 - w], [uk + du - 0.012, 0.5], [uk + du, 0.5 + w]].map(([u, v]) => [u, (v + 0.5) % 1]), 0.05)) line(r, 'jk' + l.i + du, 0.75);
            }
        };
        const twill = (clip, M) => {
            const R = Motion.rng('rft'), col = P.css(L(P.C(HEX.jeansLight), 0.5));
            g.save(); g.clip(clip, 'nonzero'); g.lineCap = 'round'; g.strokeStyle = col; g.globalAlpha = 0.4; g.lineWidth = Cel.local(g, 0.8);
            g.beginPath();
            for (let k = 0; k < 260; k++) { const u = R() * 0.95, v = R(); if (!M.front(u, v, 0.05)) continue; const a = X(M.f(u, v)), b = X(M.f(Math.min(1, u + 0.03), v + 0.006)); g.moveTo(a[0], a[1]); g.lineTo(lerp(a[0], b[0], 0.5), lerp(a[1], b[1], 0.5)); }
            g.stroke(); g.restore();
        };
        // the belt: a leather band on the waistband; its loops of denim over it
        const beltAt = (u, v) => { const y = lerp(BELT.top, BELT.bot, u), w = crow(SEAT, (0.975 - y) / (0.975 - 0.8)), th = v * TAU, [px, pz] = secXZ(w[1] + BELT.out, w[2] + BELT.out, w[3] + BELT.out, th); return T(px, y, pz); };
        const belt = () => {
            const M = mesh(beltAt, 4, 96, (u) => T(0, lerp(BELT.top, BELT.bot, u), 0)), MU = cells(M);
            solid([MU], lit('belt'));
            paint(lightK(M, 0.05), dim('beltShade'), MU);
            const sb = pj(T(0, 0.94, 0))[2];
            for (const uu of [0.17, 0.83]) for (const r of onLine(M, [[uu, 0], [uu, 0.25], [uu, 0.5], [uu, 0.75], [uu, 1]], 0.06, 16)) dashes(r.slice(1, -1), 0.0022 * sb, 0.0014 * sb, stitchB, FW * 0.95, 'bs' + uu);
            for (const r of onLine(M, [[0.96, 0], [0.96, 0.25], [0.96, 0.5], [0.96, 0.75], [0.96, 1]], 0.05, 16)) line(r.slice(1, -1), 'bl', 0.6, P.css(L(P.C(HEX.belt), 0.8)));
            // the loops: at the back seam and over each pocket
            for (const px of [-0.105, 0, 0.132]) {
                const th = Math.asin(px / 0.145), v = (th / TAU + 1) % 1;
                if (!M.front(0.5, v, 0.05)) continue;
                const lq = (dx, y) => { const w = crow(SEAT, (0.975 - y) / 0.175), t2 = Math.asin(clamp((px + dx) / (w[1] + 0.008), -1, 1)), [qx, qz] = secXZ(w[1] + 0.008, w[2] + 0.008, w[3] + 0.008, t2); return X(T(qx, y, qz)); };
                Cel.piece(g, { shape: [lq(-0.0065, 0.964), lq(0.0065, 0.964), lq(0.0065, 0.92), lq(-0.0065, 0.92)], fill: lit('jeans'), line: fine(1.05), seed: 'lp' + px, shade: [[[lq(0.002, 0.97), lq(0.012, 0.97), lq(0.012, 0.91), lq(0.002, 0.91)], dim('jeansShade')]] });
                for (const yy of [0.923, 0.9255]) Cel.line(g, [lq(-0.0048, yy), lq(0.0048, yy)], { w: FW * 1.1, color: stitchJ, taper: [0, 0], tip: 1, press: 0, seed: 'lb' + px + yy });
            }
        };

        // ---------------------------------------------------------------- the walkman (cast/walkman.js)
        // On the belt at the same place round his hip as in the PLAY close-up: its back's top on
        // the belt's face, its foot against the hip below; seen through this camera.
        let wm = null;
        if (typeof Walkman !== 'undefined') {
            const th = Walkman.PLACE.at, yT = Walkman.PLACE.top - 0.003, wT = crow(SEAT, (0.975 - yT) / 0.175), wF = crow(SEAT, (0.975 - (yT - 0.112)) / 0.175);
            const at = (w, y, out) => { const [px, pz] = secXZ(w[1] + out, w[2] + out, w[3] + out, th); return T(px, y, pz); };
            const top = at(wT, yT, BELT.out + 0.0026), foot = at(wF, yT - 0.112, 0.002), D = unit(sub(foot, top));
            const t0 = at(crow(SEAT, (0.975 - yT + 0.05) / 0.175), yT - 0.05, BELT.out), tq = (d) => { const [px, pz] = secXZ(wT[1] + BELT.out, wT[2] + BELT.out, wT[3] + BELT.out, th + d); return T(px, yT - 0.05, pz); };
            void t0;
            const Uu = perp(sub(tq(0.03), tq(-0.03)), D), N = unit(cross(Uu, D));
            const fr = { o: top, U: Uu, D, N };
            const corners = []; for (const [uu, vv, ww] of [[-0.044, 0, 0], [0.044, 0, 0], [-0.044, 0.112, 0], [0.044, 0.112, 0], [-0.044, 0.112, 0.03], [0.044, 0.112, 0.03], [-0.044, 0, 0.03], [0.044, 0, 0.03]]) corners.push(add(fr.o, add(mul(Uu, uu), add(mul(D, vv), mul(N, ww)))));
            wm = { fr, box: corners, faces: dot(N, sub(eye, add(top, mul(D, 0.056)))) > 0 };
        }
        const walkman = () => {
            if (!wm) return;
            const fr = { o: world(wm.fr.o), U: worldDir(wm.fr.U), D: worldDir(wm.fr.D), N: worldDir(wm.fr.N) };
            const c = { cc: (p) => { const r = cam(p[0], p[1], p[2]); return [r[0] / r[2], -r[1] / r[2], 1000 / r[2]]; }, cx: 0, cy: 0, F: 1000, eye: cam.eye };
            Walkman.draw(g, c, fr, { play: 0, spin: 0, t: 0, L, LV: LW3 });
        };

        // ---------------------------------------------------------------- the head
        const lagX = (K.lagX ?? 0) * 0.45, lagY = (K.lagY ?? 0) * 0.011;
        const egg = (M, th, v, out = 0) => [M.c[0] + (M.a + out) * Math.cos(v) * Math.sin(th), M.c[1] + (M.b + out) * Math.sin(v), M.c[2] - (M.d + out) * Math.cos(v) * Math.cos(th)];
        const eggN = (M, th, v) => unit([(Math.cos(v) * Math.sin(th)) / M.a, Math.sin(v) / M.b, (-Math.cos(v) * Math.cos(th)) / M.d]);
        const hemV = (th) => tab(HEM, Math.abs(Math.atan2(Math.sin(th), Math.cos(th))));
        const seesL = (p, n, k = 0) => dot(rot(n), unit(sub(eye, at(p)))) > k;
        const ltL = (n) => dot(rot(n), Lo);
        const XH = (p) => X(at(p));
        // the neck: from inside the collar up into the skull, leaning from the shoulders to the head
        const neckAt = (u, v) => { const c = lerp3(NB, NT, u), a = v * TAU, yaw = lerp(K.yawC, K.yawC * 0.4 + hy, u), rx = tab([[0, 0.058], [0.1, 0.049], [0.25, 0.04], [0.5, 0.037], [1, 0.037]], u), rz = tab([[0, 0.05], [0.2, 0.042], [1, 0.038]], u), lx = rx * Math.sin(a), lz = -rz * Math.cos(a); return add(c, [lx * Math.cos(yaw) - lz * Math.sin(yaw), 0, lx * Math.sin(yaw) + lz * Math.cos(yaw)]); };
        const neckM = mesh(neckAt, 16, 40, (u) => lerp3(NB, NT, u));
        // a lock: its middle down the hair (below the hem it hangs on, off the head), its edges
        const hairAt = (th, v) => {
            const vh = hemV(th) + 0.06;
            if (v >= vh) return { p: egg(HAIR, th, v), n: eggN(HAIR, th, v) };
            const p0 = egg(HAIR, th, vh), n0 = eggN(HAIR, th, vh), Td = unit(add(unit(sub(egg(HAIR, th, vh - 0.01), p0)), [0, -1.1, 0]));
            return { p: add(p0, mul(Td, (vh - v) * HAIR.b)), n: n0 };
        };
        const lockOf = (Lk, idx) => {
            const [th, v, dth, tip, w, lift, curl, layer] = Lk, n = 12, Cm = [], Nm = [], E0 = [], E1 = [];
            const dv = tip > 0 ? hemV(th + dth + curl) + 0.06 - tip / HAIR.b - v : tip;
            for (let k = 0; k <= n; k++) { const s = k / n, H = hairAt(th + dth * s + curl * s * s, v + dv * s); Cm.push(add(add(H.p, mul(H.n, 0.003 + lift * s * s)), [lagX * s * s, lagY * s * s, 0])); Nm.push(H.n); }
            for (let k = 0; k <= n; k++) {
                const s = k / n, dir = unit(sub(Cm[Math.min(n, k + 1)], Cm[Math.max(0, k - 1)])), ac = unit(cross(Nm[k], dir)), ww = w * Math.sin((Math.PI / 2) * Math.min(1, 0.1 + s / 0.3)) ** 0.7 * (1 - s ** 1.7) ** 0.85;
                E0.push(add(Cm[k], mul(ac, ww))); E1.push(add(Cm[k], mul(ac, -ww)));
            }
            const mid = Cm[6], nM = Nm[6], acM = unit(cross(nM, unit(sub(Cm[8], Cm[4]))));
            const poly = [XH(E0[0]), ...E0.slice(1, n).map(XH), XH(Cm[n]), ...E1.slice(1, n).reverse().map(XH), XH(E1[0])];
            const away = ltL(acM) < 0 ? 0 : 1;
            const half = [...(away ? E1 : E0).map(XH), ...Cm.slice().reverse().map(XH)];
            return { idx, layer, Cm, Nm, E: [E0, E1], poly, half, away, face: dot(rot(nM), unit(sub(eye, at(mid)))), lt: ltL(nM), depth: pj(at(mid))[2] };
        };
        const locks = LOCKS.map(lockOf);
        // the face's sides and jaw under the hair: seen beside the neck as he turns (a lost profile)
        const faceSide = () => {
            const fa = (v) => FACE.a * (1 - 0.55 * smooth(-0.05, -1.3, v));
            const M = mesh((u, t) => { const th = lerp(0.9, TAU - 0.9, u), v = lerp(-Math.PI / 2 + 0.05, 0.5, t); return at([FACE.c[0] + fa(v) * Math.cos(v) * Math.sin(th), FACE.c[1] + FACE.b * Math.sin(v), FACE.c[2] - FACE.d * Math.cos(v) * Math.cos(th)]); }, 24, 14, () => at(FACE.c));
            const MU = cells(M);
            solid([MU], lit('skin'));
            paint(lightK(M, 0.1), skinSh, MU);
        };
        // the ears: from behind their backs, as he turns the near one's bowl and rim
        const EAR = [[0.0, 0.028], [0.012, 0.036], [0.026, 0.035], [0.035, 0.024], [0.038, 0.008], [0.035, -0.009], [0.028, -0.024], [0.018, -0.036], [0.008, -0.043], [0.0, -0.04], [-0.003, -0.028]];
        const ears = () => {
            for (const sd of [-1, 1]) {
                const root = [sd * 0.07, -0.022, 0.006];
                if (dot(rot([sd, 0, 0]), unit(sub(eye, at(root)))) < 0.25) continue;
                const fl = 0.45, eA = [sd * Math.sin(fl), 0, -Math.cos(fl)], eU = unit([0, 1, 0.12]), nF = unit(cross(eA, eU).map((v) => v * sd)), front = seesL(root, nF);
                const E3 = (a, b, k) => { const p = XH(add(root, add(mul(eA, a), add(mul(eU, b), mul(nF, 0.004 * Math.sin((a / 0.035) * Math.PI)))))); return k ? [p[0], p[1], 1] : p; };
                const shape = EAR.map(([a, b], i) => E3(a, b, i === 0 || i === EAR.length - 1));
                const sh = front ? [[0.006, 0.02], [0.021, 0.023], [0.026, 0.006], [0.021, -0.015], [0.012, -0.028], [0.004, -0.025]].map(([a, b]) => E3(a, b)) : [[-0.01, 0.03], [0.012, 0.032], [0.016, 0.0], [0.012, -0.032], [-0.01, -0.042]].map(([a, b]) => E3(a, b));
                Cel.piece(g, { shape, fill: lit('skin'), line: { w: LW, color: INK }, seed: 'er' + sd, shade: [[sh, skinSh]] });
                if (front) line([E3(0.026, 0.022), E3(0.03, 0.004), E3(0.024, -0.017), E3(0.014, -0.029)], 'ei' + sd, 0.85);
                else line([E3(0.008, 0.024), E3(0.011, 0.0), E3(0.007, -0.028)], 'eb' + sd, 0.8);
            }
        };
        // the hair: the cap and the locks, one outline round all of them; one tone where the light
        // reaches, the hair's own darker one where it does not and on the layer under the nape's
        // locks; the light's broken band across the crown; the strands in the model's slate
        const cap = mesh((u, t) => { const th = -Math.PI + TAU * t, v = lerp(hemV(th), Math.PI / 2 - 0.002, u); return at(egg(HAIR, th, v)); }, 16, 56, () => at(HAIR.c));
        // (the views from behind and the side; from in front the hair is the approved drawing's, on
        // the face's card)
        const hair = () => {
            const vis = locks.filter((l) => l.face > -0.45), capU = cells(cap);
            const lockU = new Path2D(); for (const l of vis) wound(lockU, l.poly.map((p) => [p[0], p[1]]));
            const all = solid([capU, lockU], null);
            const base = lit('hair', 0.1), dark = lit('hairDark', 0), light = lit('hairLight', 0.45), strand = P.css(L(P.C(HEX.strand), 0.35));
            for (const l of vis) if (l.layer === 'u') Cel.fill(g, l.poly, dark);
            for (const l of vis) if (l.layer === 'o' && l.face < 0.06) Cel.fill(g, l.poly, base);
            paint(capU, base);
            paint(field(cap, (j, i) => dot(cap.n[j][i], Lo) + 0.12), dark, capU);
            const near = vis.filter((l) => l.layer === 'o' && l.face >= 0.06).sort((a, b) => a.depth - b.depth);
            for (const l of near) {
                Cel.fill(g, l.poly, l.lt < -0.12 ? dark : base);
                if (l.lt >= -0.12 && l.lt < 0.3) Cel.fill(g, l.half, dark);
            }
            // the band of light: one piece per clump, its top edge round, its lower edge pointed
            // down the clump; only where the light and we both reach
            g.save(); g.clip(all, 'nonzero');
            for (const [th0, vc, ln, w, lean] of SHINE) {
                const n0 = eggN(HAIR, th0, vc);
                if (!seesL(egg(HAIR, th0, vc), n0, 0.1) || ltL(n0) < 0.0) continue;
                const e0 = [], e1 = [];
                for (let k = 0; k <= 10; k++) {
                    const s2 = k / 10, th = th0 + lean * (s2 - 0.5), v = vc + ln * (0.5 - s2), ww = (w * Math.sin(Math.PI * s2 ** 0.8) ** 1.2 * (1 + 0.6 * (1 - s2))) / Math.max(0.4, Math.cos(v));
                    e0.push(XH(egg(HAIR, th + ww, v, 0.004))); e1.push(XH(egg(HAIR, th - ww, v, 0.004)));
                }
                Cel.fill(g, [...e0, ...e1.reverse()], light);
            }
            g.restore();
            // the strands: each near lock's edge that lies over the next, from its middle to its tip
            for (const l of near) { const E = l.E[l.away], run = []; for (let k = 4; k <= 11; k++) { if (seesL(E[k], l.Nm[k], 0.05)) run.push(XH(E[k])); else break; } line(run, 'hs' + l.idx, 1.25, strand, [0.25, 0.5]); }
            for (const [j, Lk] of LOCKS.entries()) {
                const [th, v, , , , , , layer] = Lk;
                if (layer !== 'o' || v < 0.2 || v > 0.85 || Math.abs(th) > 1.5) continue;
                const run = [];
                for (let k = 1; k <= 7; k++) { const s = k / 7, t2 = lerp(WHORL[0], th, s), vv = lerp(WHORL[1], v - 0.05, s), nL = eggN(HAIR, t2, vv); if (seesL(egg(HAIR, t2, vv), nL, 0.1)) run.push(XH(egg(HAIR, t2, vv, 0.004))); }
                line(run, 'hw' + j, 1.05, strand);
            }
            // the cowlick at the crown: two thin tips standing up and back
            for (const [dt, ln, w, bk] of [[0.0, 0.02, 0.0075, 0.016], [0.17, 0.014, 0.0055, 0.008]]) {
                const t0 = WHORL[0] + 0.15 + dt, r0 = egg(HAIR, t0, 1.2), up = eggN(HAIR, t0, 1.2), e0 = [], e1 = [];
                if (!seesL(r0, up, -0.3)) continue;
                for (let k = 0; k < 6; k++) { const s = k / 6, p = add(add(r0, mul(up, ln * s)), [0, 0, -(bk * s * s + 0.01 * s)]), ww = w * (1 - s); e0.push(XH(add(p, [ww, 0, 0]))); e1.push(XH(add(p, [-ww, 0, 0]))); }
                const c = [...e0, XH(add(add(r0, mul(up, ln)), [0, 0, -(bk + 0.01)])), ...e1.reverse()];
                Cel.line(g, c, { closed: true, w: LW * 2, color: INK, seed: 'cw' + dt });
                Cel.fill(g, c, base);
            }
        };
        // the hair's shadow on the nape: its lower edge column by column, carried down the neck along
        // the light and eased (a shadow is softer in shape than the locks that throw it)
        const napeShadow = () => {
            const polys = locks.filter((l) => l.face > -0.45 && Math.abs(LOCKS[l.idx][0]) < 1.8).map((l) => l.poly);
            polys.push(Array.from({ length: 41 }, (_, k) => { const th = lerp(-1.8, 1.8, k / 40); return XH(egg(HAIR, th, hemV(th))); }).concat([XH(egg(HAIR, 1.8, 0.6)), XH(egg(HAIR, -1.8, 0.6))]));
            let x0 = 1e9, x1 = -1e9;
            for (const pp of polys) for (const p of pp) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); }
            const N = 48, ys = [];
            for (let k = 0; k <= N; k++) {
                const xx = lerp(x0, x1, k / N);
                let best = -1e9;
                for (const pp of polys) for (let a = 0; a < pp.length; a++) { const p = pp[a], q2 = pp[(a + 1) % pp.length]; if ((p[0] - xx) * (q2[0] - xx) <= 0 && p[0] !== q2[0]) { const t = (xx - p[0]) / (q2[0] - p[0]); best = Math.max(best, lerp(p[1], q2[1], t)); } }
                ys.push(best);
            }
            const dl = ys.map((_, k) => { let m = -1e9; for (let d = -2; d <= 2; d++) m = Math.max(m, ys[clamp(k + d, 0, N)]); return m; }), sm = dl.map((y, k) => (y < -1e8 ? y : (dl[clamp(k - 1, 0, N)] + 2 * y + dl[clamp(k + 1, 0, N)]) / 4));
            const lift = 0.016 * sc, sx = -Lo[0] * 0.01 * sc;
            const curve = sm.map((y, k) => [lerp(x0, x1, k / N) + sx, y + lift]).filter((p) => p[1] > -1e8);
            return [...curve, [curve[curve.length - 1][0], curve[0][1] - 0.3 * sc], [curve[0][0], curve[0][1] - 0.3 * sc]];
        };
        const neck = () => {
            const NU = cells(neckM);
            solid([NU], lit('skin'));
            paint(lightK(neckM, 0.15), skinSh, NU);
            if (front) paint(jawShadow(), skinSh, NU);
            else paint(pathOf(napeShadow()), P.css(L(P.C(R0.skinShade), -0.9)), NU);
            // the collar's shadow round the neck's foot
            const ring = Array.from({ length: 25 }, (_, k) => k / 24), base = ring.map((v) => neckAt(0.06, v)), up = ring.map((v) => add(neckAt(0.06, v), [0, 0.012 + 0.004 * Math.sin(v * 11), 0]));
            paint(pathOf([...base.filter((_, k) => neckM.front(0.06, ring[k], -0.2)).map(X), ...up.filter((_, k) => neckM.front(0.06, ring[k], -0.2)).map(X).reverse()]), skinSh, NU);
            // the nape's groove between the cords
            if (!front) for (const r of onLine(neckM, [[0.32, 0], [0.45, 0.003], [0.6, 0]], 0.1)) line(r, 'ng', 0.7, P.css(L(P.C(HEX.skin), -1.2)));
        };

        // ---------------------------------------------------------------- the headphones, drawn
        // The band: a ribbon of steel 11 mm wide, in runs: what the head, the neck or the chest hides
        // (drawn before them) and what is in front (after them); the face of it we see lit, or its
        // inside in shade, the half away from the light darker, a glint along the lit half.
        const BW = 0.0055;
        const bandPart = (vis) => {
            const PT = band.pts, Nb = band.Nb, hid = PT.map((q) => hidden(q.p)), runs = [];
            let run = [];
            for (let k = 0; k < PT.length; k++) { if (!hid[k] === vis) run.push(k); else if (run.length) { runs.push(run); run = []; } }
            if (run.length) runs.push(run);
            const sdw = dot(Nb, Lo) > 0 ? -1 : 1, corner = (pts) => pts.map((q, k) => (k === 0 || k === pts.length - 1 ? [q[0], q[1], 1] : q));
            for (const r of runs) {
                if (r.length < 2) continue;
                const at2 = (k, m) => X(add(PT[k].p, mul(Nb, m * BW))), mid = PT[r[r.length >> 1]], outer = dot(mid.nr, sub(eye, mid.p)) > 0;
                const top = r.map((k) => at2(k, 1)), bot = r.map((k) => at2(k, -1)), half = r.map((k) => at2(k, 0)), dk = r.map((k) => at2(k, sdw));
                Cel.piece(g, { shape: [...corner(top), ...corner(bot.slice().reverse())], fill: outer ? lit('steel') : dim('steelShade', 0), line: fine(1.15), seed: 'hb' + vis + r[0], shade: [[[...half, ...dk.slice().reverse()], dim('steelShade', outer ? 0 : -0.5)]] });
                if (outer && r.length > 3) line(r.map((k) => at2(k, -sdw * 0.45)).slice(1, -1), 'hg' + vis + r[0], 0.5, lit('steelLight', 0.4), [0.3, 0.3]);
            }
        };
        // A cup: the foam cushion, its face rounded into its side, and the shell, its back domed,
        // each a surface round the cup's axis (profiles: along n, share of the radius); the foam's
        // open cells where we see it, the cloth over the driver in the middle of its face, a ring
        // pressed into the shell's back and its rim catching the light; the yoke where the band
        // goes in; the cord's sleeve at the right cup's foot.
        const FOAMP = [[0, 0.9], [0.0015, 1.01], [0.0045, 1.07], [0.008, 1.06], [0.0105, 0.97], [0.0115, 0.8], [0.0118, 0.45], [0.0118, 0]];
        const SHELLP = [[0, 0.95], [-0.002, 0.975], [-0.0075, 0.955], [-0.0105, 0.88], [-0.0125, 0.68], [-0.0132, 0.35], [-0.0133, 0]];
        const cupDraw = (C, sd) => {
            const ring = (prof) => (u, v) => { const [t, rr] = crow(prof, u), a = v * TAU; return add(add(C.c, mul(C.n, t)), add(mul(C.a, rr * CUP.r * Math.cos(a)), mul(C.b, rr * CUP.r * Math.sin(a)))); };
            const fF = ring(FOAMP), fS = ring(SHELLP), mF = add(C.c, mul(C.n, 0.004)), mS = add(C.c, mul(C.n, -0.005));
            const F = mesh(fF, 10, 40, null, (u, v) => sub(fF(u, v), mF)), S = mesh(fS, 10, 40, null, (u, v) => sub(fS(u, v), mS)), FU = cells(F), SU = cells(S), sp = pj(C.c)[2];
            const foam = () => {
                paint(FU, lit('foam'));
                paint(lightK(F, 0.05), dim('foamShade', 0), FU);
                paint(field(F, (j, i) => 0.62 - dot(F.n[j][i], Lo)), lit('foamLight', 0.2), FU);
                const R = Motion.rng('fp' + sd);
                g.save(); g.clip(FU, 'nonzero'); g.fillStyle = dim('foamPore', 0);
                for (let k = 0; k < 110; k++) { const u = 0.08 + 0.84 * R(), v = R(), rr = (0.00028 + 0.00028 * R()) * sp, a0 = R() * 3; if (!F.front(u, v, 0.2)) continue; const q = X(fF(u, v)); g.beginPath(); g.ellipse(q[0], q[1], rr, rr * 0.75, a0, 0, TAU); g.fill(); }
                g.restore();
                if (dot(C.n, sub(eye, C.c)) > 0) { const disc = Array.from({ length: 24 }, (_, k) => { const a = (k / 24) * TAU; return X(add(add(C.c, mul(C.n, 0.0119)), add(mul(C.a, 0.46 * CUP.r * Math.cos(a)), mul(C.b, 0.46 * CUP.r * Math.sin(a))))); }); Cel.fill(g, disc, dim('foamShade', -0.4)); }
            };
            const shell = () => {
                paint(SU, lit('shell', 0.1));
                paint(lightK(S, 0.2), P.css(L(P.C(HEX.shell), -0.7)), SU);
                paint(field(S, (j, i) => 0.6 - dot(S.n[j][i], Lo)), lit('shellLight', 0.2), SU);
                for (const r of onLine(S, [[0.76, 0], [0.76, 0.25], [0.76, 0.5], [0.76, 0.75], [0.76, 1]], 0.05, 10)) line(r, 'cr' + sd, 0.6, lit('shellLight', 0));
            };
            solid([FU, SU], null);
            if (dot(C.n, sub(eye, C.c)) < 0) { foam(); solid([SU], null); shell(); } else { shell(); solid([FU], null); foam(); }
            // the yoke: a little block of the shell's plastic across the cup's top, the band into it
            const Y0 = yoke(C), yk = mesh((u, v) => { const t = lerp(-0.0075, 0.0075, u), rr = 0.0047 * Math.sqrt(Math.max(0.04, 1 - (t / 0.0078) ** 8)), a = v * TAU; return add(add(Y0, mul(C.b, t)), add(mul(C.a, rr * Math.cos(a)), mul(C.n, rr * 1.15 * Math.sin(a)))); }, 6, 20, null, (u, v) => sub(add(add(Y0, mul(C.b, lerp(-0.0075, 0.0075, u))), add(mul(C.a, Math.cos(v * TAU)), mul(C.n, Math.sin(v * TAU)))), Y0));
            const YU = cells(yk);
            solid([YU], lit('shell', 0.1));
            paint(lightK(yk, 0.3), P.css(L(P.C(HEX.shell), -0.7)), YU);
        };
        // the cups the head, the neck or the chest hides (vis false) or those in front (true)
        const cupsPass = (vis, pick = () => true) => cupsF.forEach((C, k) => { if (hidden(C.c) !== vis && pick(C, k)) cupDraw(C, k ? 1 : -1); });
        // the collar: a ribbed band round the neckline, sewn to the shirt
        // (part 'front': only the side of it that faces us, over the neck once the neck is drawn)
        const collar = (part = 'all') => {
            const ca = (u, v) => { const th = v * TAU, y = lerp(1.412, 1.424, u) + (Math.cos(th) > 0 ? 0.004 * Math.cos(th) : 0.022 * Math.cos(th)), [px, pz] = secXZ(lerp(0.063, 0.058, u), lerp(0.053, 0.05, u), lerp(0.058, 0.055, u), th); return T(px, y, pz); };
            const M = mesh(ca, 3, 64, (u) => T(0, lerp(1.412, 1.424, u), 0)), MU = part === 'front' ? cells(M, (j, i) => M.cf[j][i]) : cells(M);
            solid([MU], lit('rib'));
            paint(lightK(M, 0.1), dim('ribShade'), MU);
            const ribC = P.css(L(P.mix(P.C(HEX.ribShade), P.C(Cel.INK), 0.2), 0.3));
            for (let k = 0; k < 64; k += 1) { const v = k / 64; if (!M.front(0.5, v, 0.15)) continue; Cel.line(g, [X(ca(0.15, v)), X(ca(0.85, v))], { w: FW * 0.5, color: ribC, taper: [0.2, 0.2], tip: 0.4, press: 0, seed: 'rb' + k }); }
            const sp = pj(T(0, 1.41, 0))[2];
            for (const r of onLine(tee, [[0.035, 0], [0.035, 0.25], [0.035, 0.5], [0.035, 0.75], [0.035, 1]], 0.1, 16)) dashes(r.slice(1, -1), 0.0022 * sp, 0.0014 * sp, stitchT, FW * 0.8, 'cst');
        };
        // the T-shirt itself: its shade from its form and its folds (KC: how far round from the light
        // it starts, the shot's), the folds' crests, the seams
        // (from behind, when the light meets the middle of his back at about that angle, its edge
        // would wander over the back's small bumps and leave a stain: then it starts further round,
        // a simple shade down the side away from the light)
        const KC0 = 0.4, nB = dot(turn(1.25, [0, 0, -1]), Lo), KC = o.kCloth ?? (!front && Math.abs(nB - KC0) < 0.2 ? nB - 0.25 : KC0);
        let shirtShade = null, shirtU = null;
        // a place on the shirt by its height and how far across his front (his right +)
        const uOfTee = (y) => { let lo = 0, hi = 1; for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; if (crow(TEE, m)[0] > y) lo = m; else hi = m; } return (lo + hi) / 2; };
        const vOfTee = (u, px) => { const a = crow(TEE, u)[1], sN = Math.abs(clamp(px / a, -1, 1)) ** (1 / EX); return (Math.PI - sg(px) * Math.asin(sN)) / TAU; };
        const onTee = (y, px, out = 0.0006) => { const u = uOfTee(y); return teeAt(u, vOfTee(u, px), out); };
        // the seagull printed on his chest, where it faces us; in the shirt's shade its own
        const print = () => {
            const u0 = uOfTee(PRINT.y);
            if (!tee.front(u0, vOfTee(u0, PRINT.x), 0.05)) return;
            for (const sh of GULL) {
                const spec = sh.map(([gx, gy, c]) => { const q = X(onTee(PRINT.y - gy, PRINT.x + gx)); return c ? [q[0], q[1], 1] : q; });
                Cel.fill(g, spec, lit('print'));
                Cel.within(g, spec, () => { g.fillStyle = dim('printShade', 0); g.fill(shirtShade, 'nonzero'); });
            }
        };
        const shirt = () => {
            const TU = cells(tee);
            solid([TU], lit('shirt'));
            const shd = dim('shirtShade');
            shirtShade = lightK(tee, KC, (u, v) => 0.035 * Math.sin(u * 8 + 0.7));
            shirtU = TU;
            paint(shirtShade, shd, TU);
            // in front: the folds the raised arms pull, their crests
            for (const [k, F] of ffolds.entries()) {
                if (!F.line) continue;
                const uv = F.pts.map(([y, px]) => { const u = uOfTee(y); return [u, vOfTee(u, px)]; });
                for (const r of onLine(tee, uv, 0.03)) line(r.slice(0, Math.max(2, r.length - 1)), 'ff' + k, 0.85);
            }
            if (front) print();
            // the lip of the blousing over the belt: its underside in shade
            const lip = []; for (let k = 0; k <= 48; k++) lip.push(k / 48);
            for (const r of onLine(tee, lip.map((v) => [0.985, v]), 0.0, 1)) line(r, 'lip', 1.0);
            // the folds' crests
            for (const [k, F] of folds.entries()) {
                if (!F.line) continue;
                const uv = F.pts.map(([y, px]) => { let lo = 0, hi = 1; for (let s = 0; s < 22; s++) { const m = (lo + hi) / 2; if (crow(TEE, m)[0] > y) lo = m; else hi = m; } const u = (lo + hi) / 2, a = crow(TEE, u)[1]; return [u, (Math.asin(clamp(px / a, -1, 1)) / TAU + 1) % 1]; });
                for (const r of onLine(tee, F.from === 0 ? uv : uv.slice(0, -1).concat([uv[uv.length - 1]]), 0.03)) line(F.from === 0 ? r : r.slice(0, Math.max(2, r.length - 2)), 'f' + k, 0.9);
            }
            // the side seams, from the armpit down, where we see them; the shoulder seams
            for (const sd of [-1, 1]) {
                for (const r of onLine(tee, [[0.38, sd > 0 ? 0.25 : 0.75], [0.6, sd > 0 ? 0.25 : 0.75], [0.95, sd > 0 ? 0.25 : 0.75]], 0.05)) line(r, 'ss' + sd, 0.8);
                for (const r of onLine(tee, [[0.0, sd > 0 ? 0.24 : 0.76], [0.2, sd > 0 ? 0.245 : 0.755], [0.4, sd > 0 ? 0.25 : 0.75]], 0.05)) line(r, 'sh' + sd, 0.7);
            }
        };

        // ---------------------------------------------------------------- the face (views from in front)
        // The approved face (F2) on a card square to the camera at the near eye's inner corner: its
        // axes are the camera's at rest carried into the head's own, so it turns and bows with the
        // head. M: the card's units on the screen (a canvas transform).
        const card = () => {
            const Rh = rotInv(ownDir(o.camera.right), 1, 0), Uh = rotInv(ownDir(o.camera.up), 1, 0), p0 = X(at(EC)), pu = X(at(add(EC, mul(Rh, 0.01)))), pv = X(at(add(EC, mul(Uh, -0.01))));
            return [(pu[0] - p0[0]) / 10, (pu[1] - p0[1]) / 10, (pv[0] - p0[0]) / 10, (pv[1] - p0[1]) / 10, p0[0], p0[1]];
        };
        const CM = front && o.camera ? card() : null;
        const onCard = (p) => [CM[0] * p[0] + CM[2] * p[1] + CM[4], CM[1] * p[0] + CM[3] * p[1] + CM[5]];
        const faceShape = () => { const p = new Path2D(); Cel.path(F2.face.map((q) => [q[0], q[1]])).forEach((q, k) => { const r = onCard(q); if (k) p.lineTo(r[0], r[1]); else p.moveTo(r[0], r[1]); }); p.closePath(); return p; };
        // the head's shadow under the jaw on the neck: the jaw's line carried down along the light
        const jawShadow = () => { const pts = F2.jaw.map(([a, b]) => onCard([a + 2.5, b + 15])); return pathOf([...pts, onCard([-70, -40]), onCard([66, -40])]); };
        const FC = o.face ?? {}, shut = clamp(FC.shut ?? 0);
        const eyeCol = Object.fromEntries(Object.entries(R0).map(([k, v]) => [k, typeof v === 'string' && v[0] === '#' ? P.css(L(P.C(v), 0.3)) : v]));
        // the ear, the face and their shades
        const faceSkin = () => {
            g.save(); g.transform(...CM);
            const ln = { w: LW, color: INK };
            Cel.piece(g, { shape: F2.ear, fill: lit('skin'), line: ln, seed: 'er', shade: [[F2.earShade, skinSh]] });
            F2.earIn.forEach((sp, i) => Cel.line(g, sp, { w: FW, color: INK, seed: 'ei' + i, taper: [[0.2, 0.35], [0.3, 0.3], [0.1, 0.6], [0.2, 0.4]][i], tip: 0.12 }));
            Cel.piece(g, { shape: F2.face, fill: lit('skin'), line: ln, seed: 'fc', shade: [[F2.farShade, skinSh]] });
            g.restore();
        };
        // the hair's shadow on his forehead: the cap and the locks over the face carried along the
        // light (the hair stands off the skin), inside the face
        const fringeCap = () => [...F2.capTop.map((q) => [q[0], q[1], 1]), ...F2.fringe];
        const hairOnFace = () => {
            const d = X(sub(at(EC), mul(Lo, 0.011))), d0 = X(at(EC));
            g.save(); g.clip(faceShape(), 'nonzero'); g.translate(d[0] - d0[0], d[1] - d0[1]); g.transform(...CM);
            Cel.fill(g, fringeCap(), skinSh);
            g.restore();
        };
        // The approved hair, on the card: the mass behind the face, the layer under the nape in the
        // hair's shade; over the face the cap and its fringe, each tuft's shade, the slate band of
        // light round the back of the head, the partings in the hair's line, the fringe's edge inked
        // against the skin (in the hair's line where it lies on the mass). The head's egg stays the
        // headphones' (what the hair hides of the band, where the band lies on it).
        const hairPaint = () => ({ base: lit('hair', 0.1), dark: lit('hairDark', 0), light: lit('hairLight', 0.45), hl: lit('hairLine', 0) });
        const hairBack = () => {
            const H = hairPaint();
            g.save(); g.transform(...CM);
            Cel.piece(g, { shape: F2.mass, fill: H.base, line: { w: LW, color: INK }, seed: 'hb', shade: F2.under.map((sh) => [sh, H.dark]) });
            g.restore();
        };
        const hairFront = () => {
            const H = hairPaint(), cp = fringeCap();
            g.save(); g.transform(...CM);
            Cel.fill(g, cp, H.base);
            Cel.within(g, F2.mass, () => F2.tuftShade.forEach((sh) => Cel.fill(g, sh, H.dark)));
            Cel.within(g, cp, () => F2.fringeShade.forEach((sh) => Cel.fill(g, sh, H.dark)));
            F2.lights.forEach((l) => Cel.fill(g, l, H.light));
            const fl = (sp, seed) => Cel.line(g, sp, { w: FW, color: H.hl, seed, taper: [0.02, 0.7], tip: 0.5 });
            F2.tuftLines.forEach((sp, i) => fl(sp, 'tl' + i));
            F2.strands.forEach((sp, i) => fl(sp, 'fs' + i));
            const e = F2.fringe, n = e.length;
            Cel.line(g, e.slice(0, 4), { w: LW, color: H.hl, seed: 'fra' });
            Cel.line(g, e.slice(3, n - 3), { w: LW, color: INK, seed: 'fr' });
            Cel.line(g, e.slice(n - 4), { w: LW, color: H.hl, seed: 'frb' });
            g.restore();
        };
        // the brows, the eyes (shut: the lids down to the lash's curve, the brows eased up), the
        // nose's tick, the mouth (soft, or a closed smile with the cheek's tick at its far corner)
        const faceFeatures = () => {
            g.save(); g.transform(...CM);
            const by = -2.2 * shut, open = 0.94 * (1 - shut);
            for (const E of [F2.far, F2.near]) Cel.line(g, Cel.move(E.brow, 0, by), { wLocal: Math.max(Cel.local(g, Cel.LINE), E.browW), profile: browW, color: lit('hairDark', 0), seed: 'bw', taper: [0.1, 0.3], tip: 0.18, press: 0.05 });
            Cel.line(g, F2.nose, { w: Cel.FINE, color: INK, seed: 'ns', taper: [0.45, 0.25], tip: 0.2 });
            const M2 = F2.mouth, mouthC = lit('mouth', 0);
            if ((FC.mouth ?? 'soft') === 'smile') {
                Cel.line(g, M2.smile, { w: Cel.FINE * 1.1, color: INK, seed: 'ms', taper: [0.25, 0.3], tip: 0.2 });
                Cel.line(g, M2.tick, { w: Cel.FINE * 0.8, color: INK, seed: 'mk', taper: [0.3, 0.5], tip: 0.12 });
                Cel.line(g, M2.lipSmile, { w: Cel.FINE * 0.85, color: mouthC, seed: 'ml', taper: [0.35, 0.35], tip: 0.12 });
            } else {
                Cel.line(g, M2.soft, { w: Cel.FINE * 1.1, color: INK, seed: 'mo', taper: [0.25, 0.3], tip: 0.2 });
                Cel.line(g, M2.lip, { w: Cel.FINE * 0.85, color: mouthC, seed: 'ml', taper: [0.35, 0.35], tip: 0.12 });
            }
            const look = FC.look ?? [0, 0];
            Cel.eye(g, { ...F2.far, col: eyeCol }, { noBrow: true, open, look: [look[0] * 0.7, look[1]] });
            Cel.eye(g, { ...F2.near, col: eyeCol }, { noBrow: true, open, look });
            g.restore();
        };
        // the cord out of the right cup's foot: its sleeve, then hanging to his chest and down it
        // towards the walkman on his hip; its shadow on the shirt
        const cord = () => {
            const C = cupsF[1], foot = add(add(C.c, mul(C.a, -CUP.r * 0.9)), mul(C.n, -CUP.shell * 0.5)), dn = mul(C.a, -1), k = hpK;
            const pts = [foot, add(foot, mul(dn, 0.012)), lerp3(add(foot, add(mul(dn, 0.03), [0, -0.012, 0.012])), add(foot, [0.006, -0.065, 0.014]), k), onTee(lerp(1.34, 1.385, k), lerp(0.072, 0.064, k), 0.007), onTee(1.27, 0.086, 0.007), onTee(1.19, 0.1, 0.006), onTee(1.1, 0.116, 0.006), onTee(1.0, 0.13, 0.006)];
            const dense = spline(pts, 10).map((q) => pj(q)), wd = 0.0021 * dense[12][2], pl = dense.map((q) => [q[0], q[1]]);
            const ds = X(sub(foot, mul(Lo, 0.006))), d0 = X(foot);
            if (shirtU) { g.save(); g.clip(shirtU, 'nonzero'); Cel.line(g, pl.slice(16).map(([a, b]) => [a + (ds[0] - d0[0]), b + (ds[1] - d0[1])]), { w: wd * 1.1, color: dim('shirtShade', -0.2), taper: [0.3, 0], tip: 0, press: 0, seed: 'cds' }); g.restore(); }
            Cel.line(g, pl, { w: wd + Cel.LINE * 1.1, color: INK, taper: [0, 0], tip: 1, press: 0, seed: 'cdo' });
            Cel.line(g, pl, { w: wd, color: lit('shell', 0.1), taper: [0, 0], tip: 1, press: 0, seed: 'cdp' });
            Cel.line(g, pl.slice(2), { w: wd * 0.3, color: lit('shellLight', 0.4), taper: [0.2, 0.2], tip: 0.3, press: 0.2, seed: 'cdl' });
            // the sleeve where it leaves the cup
            const sl = [foot, add(foot, mul(dn, 0.006)), add(foot, mul(dn, 0.013))].map(X);
            Cel.line(g, sl, { w: wd * 1.9 + Cel.LINE * 1.1, color: INK, taper: [0, 0.35], tip: 1, press: 0, seed: 'cso' });
            Cel.line(g, sl, { w: wd * 1.9, color: lit('shell', 0.1), taper: [0, 0.35], tip: 1, press: 0, seed: 'csp' });
        };
        const handDraw = (A) => {
            if (A.hand && V) Hand3.draw(g, V.arm(A.hand), V.cam, { ...skinPaint, seed: 'hg' + A.i, light: V.dir(LW3), behind: A.behind ?? [] });
            else if (A.draw) A.draw(g);
        };

        // ================================================================ in order, far to near
        if (front) {
            // the camera on one side of him: that side's arm the near one
            const ni = eye[0] > 0 ? 1 : 0, nearA = arms[ni], farA = arms[1 - ni], below = (y) => pj(T(0, y, 0))[1] > 1160;
            // a hand on its cup's shell is in front of the cup when the shell faces us
            // (and so is one holding it by the rim on the side nearer us)
            const onShell = (A) => !!A.hand && len(sub(A.W, cupsF[A.i].c)) < 0.09 && (dot(cupsF[A.i].n, sub(eye, cupsF[A.i].c)) < 0 || len(sub(eye, add(A.W, mul(ownDir(A.hand.frame.u), 0.05)))) < len(sub(eye, cupsF[A.i].c)));
            if (o.bag) { leftHandDraw(); bag(); }
            armWhole(farA);
            if (!below(1.0)) { if (wm && !wm.faces) walkman(); jeans(); belt(); if (wm && wm.faces) walkman(); }
            // (what the head, the neck or the chest hides goes in first: they are drawn over it)
            bandPart(false);
            cupsPass(false, (C) => crossesE(eye, C.c, CHEST));
            shirt();
            const nearLow = nearA.E[1] < 1.2;
            if (nearLow) armWhole(nearA);
            collar();
            hairBack();
            neck();
            collar('front');
            cord();
            if (farA.hand && !onShell(farA)) handDraw(farA);
            cupsPass(false, (C) => !crossesE(eye, C.c, CHEST));
            faceSkin();
            hairOnFace();
            faceFeatures();
            hairFront();
            bandPart(true);
            cupsPass(true, (C, k) => k !== ni);
            if (farA.hand && onShell(farA)) handDraw(farA);
            const nv = !hidden(cupsF[ni].c), over = onShell(nearA);
            if (nv && over) cupDraw(cupsF[ni], ni ? 1 : -1);
            if (!nearLow) armWhole(nearA);
            handDraw(nearA);
            if (nv && !over) cupDraw(cupsF[ni], ni ? 1 : -1);
            return { psi, K };
        }
        const bagBehind = o.bag && dot(turn(1.1, [-1, 0, 0]), sub(eye, T(BAG.x, 1.1, 0))) < 0;
        if (o.bag && bagBehind) { leftHandDraw(); bag(); }
        cupsPass(false);
        bandPart(false);
        for (const A of arms) if (!A.over) armWhole(A);
        if (wm && !wm.faces) walkman();
        jeans();
        belt();
        if (dot(rot([0, 0, 1]), unit(sub(eye, K.head))) > -0.72) faceSide();
        neck();
        shirt();
        collar();
        if (wm && wm.faces) walkman();
        if (o.bag && !bagBehind) { leftHandDraw(); bag(); }
        for (const A of arms) if (A.over) armWhole(A);
        bandPart(true);
        cupsPass(true);
        ears();
        hair();
        return { psi, K };
    }

    // ================================================================== #08 «Headphones on»
    // On the avenue's paving at [2.0, 0, 10.0], facing down it, close from his right front (the
    // avenue's 'pave' view, panned so his near eye's inner corner is at (600, 400)), in the PLAY
    // shot's light. s from the shot's start, on twos:
    //   0–0.8    both hands come up to the cups round his neck (the left from under the bag);
    //   0.9–1.8  he lifts the headphones over his ears with his right hand on its cup; the left
    //            steadies its cup as it starts up and goes back under the bag (with the bag pinned
    //            his left elbow cannot rise: a hand at his ear needs the elbow at shoulder height);
    //   2.1–3.0  his eyes shut, a soft smile, a small nod;
    //   2.3–3.1  the right hand drops out of the frame towards the walkman.
    // The hands' grips on a cup. Round his neck (CUPN): from in front and below, the fingers
    // curled over the cup's front edge onto its foam, the thumb under its rim, the back of the hand
    // forward and out. On his ear (CUPG): the palm on the shell, the fingers up its back over the
    // rim, the thumb down behind it.
    const CUPN = { index: [28, 52, 34, 4], middle: [30, 56, 34, 0], ring: [34, 58, 34, -4], little: [38, 58, 32, -9], thumb: { out: 14, down: 18, nail: [0, 0.8, 0.6], bend: [10, 14] } };
    const CUPG = { index: [16, 24, 12, 6], middle: [18, 26, 12, 0], ring: [22, 28, 14, -5], little: [26, 30, 14, -11], thumb: { out: 44, down: 24, nail: [0, 0.75, 0.66], bend: [8, 14] } };
    const twos = (t, at = 0) => at + Math.floor((t - at) * 12 + 1e-6) / 12;
    const camFn = (C) => { const f = (x, y, z) => { const q = C.P({ x, y, z }); return [q.x, q.y, q.s]; }; f.eye = C.eye; return f; };
    const PHONES = { x: 2.0, z: 10.0, stance: { on: 1, psi: 0, turn: -0.17 } };
    function phonesState(s) {
        const sp = (a, b) => smooth(a, b, s);
        return { reach: sp(0, 0.8), k: sp(0.9, 1.8), letL: sp(1.0, 1.6), shut: sp(2.1, 2.42), mouth: s > 2.35 ? 'smile' : 'soft', nod: 0.1 * (sp(2.2, 2.65) - 0.7 * sp(2.65, 3.1)), drop: sp(2.3, 3.1) };
    }
    /** Shot #08 at the film's time t (o.from: the shot's start, default the song's swell). */
    function phones(g, t, env, o = {}) {
        const T8 = o.from ?? Song.INTRO.swell, s = twos(t, T8) - T8, st = phonesState(s), B = Mob.BUILD.riku, ARM = { upper: B.upper, fore: B.fore, size: 0.97 };
        const v0 = Avenue.VIEWS.pave, camOf = (v) => P.camera({ eye: v.eye, target: v.target, level: v.level, f: v.f, cx: v.cx, cy: v.cy });
        if (!Avenue.VIEWS.phones) {
            const e = draw(null, camFn(camOf(v0)), PHONES.x, PHONES.z, (c) => c, { ...PHONES.stance, measure: true }).eye;
            Avenue.VIEWS.phones = { ...v0, cx: v0.cx + 600 - e[0], cy: v0.cy + 400 - e[1] };
        }
        Avenue.back(g, env, 'phones', t, { lit: 1 });
        const C = camOf(Avenue.VIEWS.phones);
        const blend = (A, Bq, u) => ({ wrist: lerp3(A.wrist, Bq.wrist, u), u: unit(lerp3(A.u, Bq.u, u)), w: unit(lerp3(A.w, Bq.w, u)) });
        // the hand on a cup's shell (on his ear): the palm on it, the fingers up and back over its rim
        const on = (i, Cp) => { const sd = i ? 1 : -1, u = unit(add(mul(Cp.a, 0.75), mul(Cp.b, sd * 0.66))); return { wrist: add(add(Cp.c, mul(Cp.n, -(Cp.shell + 0.018))), mul(u, -0.045)), u, w: mul(Cp.n, -1) }; };
        // the hand on a cup round his neck (the cup lies on his collarbone, its foam up, the yoke
        // behind): up the front of his chest, the fingers hooked over the cup's front rim onto the
        // foam, the thumb along its outer side, the back of the hand to the front
        const neckG = (i, Cp) => {
            const u = unit(add(mul(Cp.n, 0.85), mul(Cp.a, 0.5))), w = unit(add(mul(Cp.a, -0.85), mul(Cp.n, 0.45)));
            const touch = add(add(Cp.c, mul(Cp.a, -(Cp.r + 0.004))), mul(Cp.n, -0.003));
            return { wrist: add(add(touch, mul(u, -0.09)), mul(w, 0.015)), u, w };
        };
        // the hand on its cup as the cup goes up: the neck's grip turning into the ear's
        const kG = smooth(0.15, 0.85, st.k);
        const held = (i, cups) => blend(neckG(i, cups[i]), on(i, cups[i]), kG);
        const heldPose = Hand3.blend(CUPN, CUPG, kG);
        const grip = (cups, S) => {
            const out = [null, null], sh = S.shoulder[1];
            // right: from hanging at his side (swinging forward past his hip) to its cup, with it to
            // his ear, then down and out round his shoulder towards the walkman
            const rest = { wrist: add(sh, [0.045, -0.53, 0.035]), u: [0.05, -1, 0.12], w: [1, 0, 0.15] }, G = held(1, cups);
            const down = { wrist: add(sh, [0.07, -0.44, 0.1]), u: [0.1, -1, 0.25], w: [1, 0.05, -0.1] };
            let A = blend(rest, G, st.reach);
            A.wrist = add(A.wrist, mul(S.dir(1.2, [0.2, 0, 1]), 0.1 * Math.sin(Math.PI * st.reach)));
            if (st.drop > 0) { A = blend(G, down, st.drop); A.wrist = add(A.wrist, [0.07 * Math.sin(Math.PI * st.drop), 0, 0.05 * Math.sin(Math.PI * st.drop)]); }
            const pose = st.drop > 0 ? Hand3.blend(heldPose, Hand3.POSES.open, st.drop) : Hand3.blend(Hand3.POSES.open, heldPose, st.reach);
            // the elbow: down by his side at the neck, out and a little forward as the hand goes up
            // to his ear (low: the sleeve hangs from the shoulder, not ballooning), down again
            const swivel = lerp3(lerp3(S.dir(1.3, [0.5, -1, 0.15]), S.dir(1.3, [1, -0.5, 0.15]), kG), S.dir(1.3, [0.3, -1, -0.2]), st.drop);
            out[1] = Hand3.place({ shoulder: sh, wrist: A.wrist, u: A.u, w: A.w, pose, side: 'right', ...ARM, swivel });
            // left: from under the bag up the front of his chest to its cup (the elbow stays at his
            // side, the bag pinned under the upper arm), steadying it as it starts up, back under the bag
            if (S.left && st.reach > 0 && st.letL < 1) {
                const L0 = S.left, u2 = st.reach < 1 ? st.reach : 1 - st.letL, A2 = blend({ wrist: L0.wrist, u: L0.frame.u, w: L0.frame.w }, held(0, cups), u2);
                // (up the front of his chest, clear of it)
                A2.wrist = add(A2.wrist, mul(S.dir(1.2, [-0.1, 0, 1]), 0.09 * Math.sin(Math.PI * u2)));
                const sw = lerp3(S.dir(1.1, [-0.6, -0.1, -1]), S.dir(1.3, [-0.4, -1, 0.1]), smooth(0, 0.5, u2));
                out[0] = Hand3.place({ shoulder: S.shoulder[0], wrist: A2.wrist, u: A2.u, w: A2.w, pose: Hand3.blend(L0.pose, heldPose, u2), side: 'left', ...ARM, swivel: sw });
            }
            return out;
        };
        const L = (typeof Walkman !== 'undefined' && Walkman.LIGHT) || ((c) => c);
        return draw(g, camFn(C), PHONES.x, PHONES.z, L, { ...PHONES.stance, bag: true, camera: C, light: Walkman.LV, nod: st.nod, hp: { k: st.k }, face: { shut: st.shut, mouth: st.mouth }, grip, kCloth: o.kCloth ?? -0.1 });
    }

    return { draw, phones, phonesState, shoulders, swing, pole, WALK, BAG, HEX, CUPN, CUPG };
})();
