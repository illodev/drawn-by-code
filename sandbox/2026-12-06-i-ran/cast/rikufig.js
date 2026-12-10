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
//   Verse 1, in the store (sets/konbini.js; segments/verse1.js):
//   RikuFig.store(g, cam, x, z, L, { view: 'enter' | 'stop', t, d, psi, take, env }): up the aisle,
//     the take and the opening ('enter'); stood reading with time stopped ('stop').
//   RikuFig.overHands(g, Konbini.cam(view), Konbini.held(lower), L): his two hands on the open
//     magazine, after Konbini.fore in 'over' and 'eyes'.
//   RikuFig.eyes(g, cam, x, z, L, { t, from, lower }): his face over the magazine, his eyes to her and back.
//   RikuFig.slip(g, cam, x, z, L, { t, from }): the trainer that slides and the bead of sweat ('feet').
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
        // the trainers: white leather, a cream cupsole on a grey rubber outsole, a navy heel tab
        trainer: '#f4f0e9', trainerShade: '#c2c3d2', midsole: '#efe4d0', midsoleShade: '#c6b79c', outsole: '#a9a4a6', outsoleShade: '#7f7a80', heelTab: '#3e4a70', lace: '#f8f5ef',
    };
    HEX.sleeveIn = '#5d7c45';
    Object.assign(HEX, { hairLine: R0.hairLine, mouth: R0.mouth, print: R0.print, printShade: R0.printShade, foamPore: R0.foamPore, foamLight: R0.foamLight, steelLight: '#e6e8ee' });

    // ------------------------------------------------------------------ the walk and the arms (street.js's numbers)
    const WALK = { stride: 1.38, sway: 0.03, list: 0.12, bounce: 1, lean: 0.02, swing: 0.34 };
    const opts = (o) => (o.walk ? { ...WALK, ...o.walk, psi: o.psi ?? 0 } : { ...o, psi: o.psi ?? 0 });
    // an arm swinging with the walk, against its leg: its elbow and wrist in his own frame
    function armSwing(B, K, i) {
        if (K.armAt) return K.armAt[i];      // (an arm the skeleton solved itself: Mob's run, skid, look back)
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
    const PEL_Y = 0.906, SHO_Y = 1.326, SHO_IN = 0.022;
    // How much lower than the crowd kit's (Mob) his head sits on his shoulders, and how far forward:
    // the model sheet's short neck (cast/riku.js: the collar half the near eye's width under the chin)
    const FIT = { drop: 0.03, fwd: 0.025 };
    // The neckline: the collar's ring and the shirt's edge under it, tilted round the neck (θ from
    // the middle of the back): up at the nape, down at the front
    const COL = { y: 1.413, h: 0.012, back: 0.004, front: -0.008 };
    const neckDip = (th) => { const c = Math.cos(th); return c > 0 ? COL.back * c : -COL.front * c; };
    // The T-shirt's body, collar to the lip it blouses into over the belt: [y, half width, behind,
    // in front]. It drops from the collar over the shoulders' round, is loose to the armpits and
    // hangs straight from the shoulder blades to the tuck.
    const TEE = [[1.418, 0.061, 0.05, 0.056], [1.412, 0.087, 0.058, 0.061], [1.404, 0.109, 0.066, 0.067], [1.394, 0.127, 0.074, 0.073], [1.38, 0.141, 0.082, 0.081], [1.362, 0.151, 0.088, 0.089], [1.34, 0.157, 0.094, 0.096], [1.312, 0.16, 0.098, 0.102], [1.276, 0.161, 0.101, 0.107], [1.242, 0.162, 0.103, 0.111], [1.19, 0.162, 0.104, 0.112], [1.13, 0.162, 0.102, 0.109], [1.07, 0.158, 0.1, 0.104], [1.02, 0.157, 0.101, 0.103], [0.99, 0.161, 0.107, 0.107], [0.972, 0.159, 0.111, 0.106], [0.961, 0.151, 0.108, 0.102]];
    // The shirt's gathers over the belt from behind: [across (his right +), height, lean] (m).
    const BLOUSE = [[-0.118, 0.046, -0.01], [-0.066, 0.068, -0.004], [-0.014, 0.042, 0.002], [0.04, 0.072, 0.008], [0.094, 0.05, 0.012]];
    // The jeans' seat, the waistband's top to under the buttocks.
    const SEAT = [[0.975, 0.137, 0.102, 0.099], [0.955, 0.141, 0.107, 0.1], [0.93, 0.147, 0.113, 0.1], [0.905, 0.153, 0.12, 0.098], [0.87, 0.157, 0.127, 0.095], [0.835, 0.156, 0.126, 0.09], [0.8, 0.15, 0.116, 0.085]];
    const BELT = { top: 0.956, bot: 0.926, out: 0.0045 };
    // The shop's flat paper bag (VideoShop's counter BAG: 0.23 high, 0.30 across, three tape cases
    // in it) pinned under his left arm, in his metres from the body's axis: its inner sheet against
    // his side at x, from z0 behind his back to z1 past his belly; the cases from c0 to c1, up to top.
    const BAG = { x: -0.171, y0: 1.0, y1: 1.23, z0: -0.14, z1: 0.16, th: 0.092, top: 1.128, c0: -0.096, c1: 0.11 };
    // His left hand hooked round the bag's bottom edge from outside: the palm flat on the bag's
    // outer side low down, the back of the hand out, the fingers down over the edge and curled in
    // under it, the thumb forward along the side; the forearm down along the bag to it from the
    // elbow, which is back and out, the upper arm pinning the bag to his ribs.
    // (reference: a surfer from behind carrying a board under his arm, Unsplash «topless man
    // carrying white surfboard in beach during daytime», _UmLYV_9gR0,
    // https://images.unsplash.com/photo-1486432155089-343c871b640f : the forearm along the board's
    // outer face, the wrist bent in at its lower rail, the fingers curled round under it; the
    // back of the hand and the knuckles are what shows from behind, the thumb hidden in front)
    const CUP_POSE = { index: [20, 84, 52, 2], middle: [22, 88, 54, 0], ring: [25, 88, 52, -2], little: [29, 84, 50, -5], thumb: { out: 26, down: 12, nail: [0, 0.55, 0.83], bend: [8, 16] } };
    const WL0 = [-0.279, 1.07, -0.03], UL0 = [0.16, -1, 0.26], BL0 = [-1, 0.14, 0.02];
    // the hand swinging with the walk (see the walking arm in draw): a loose fist, the fingers
    // together and curled under (the knuckles and the backs of the first joints show, the tips
    // tucked toward the palm, as in the reference), each a little more than the one before, the
    // thumb easy along the index
    const WALK_HAND = { index: [32, 66, 30, 1], middle: [36, 72, 32, 0], ring: [40, 76, 32, -1], little: [44, 78, 30, -2.5], thumb: { out: 16, down: 22, nail: [0, 0.75, 0.66], bend: [12, 16] } };

    // The head, in metres from the kit's head centre (x his right, y up, z his face). The hair is a
    // mass a little bigger than the skull down to its hem (HEM: latitude by angle from the back: low
    // over the nape, at the ears' tops at the sides, high over the brow) and CLUMPS laid over it.
    const HAIR = { c: [0, 0.024, -0.014], a: 0.113, b: 0.123, d: 0.119 };
    const HEM = [[0, -0.74], [0.5, -0.68], [1.0, -0.46], [1.45, -0.2], [1.75, -0.12], [2.2, -0.04], [2.7, 0.08], [Math.PI, 0.12]];
    const hemOf = (th) => tab(HEM, Math.abs(Math.atan2(Math.sin(th), Math.cos(th))));
    // The hair from behind and from the side, as pointed clumps walked over the head's egg from
    // their roots, in three layers, each over the one before:
    //   0 the nape's short tufts and the ones over the ears, hanging past the hem nearly to the
    //     collar (the ears' flaring out);
    //   1 the back's long clumps from under the crown down past the hem, fanning out round it;
    //   2 the crown's, spiralling out of the whorl over all of them, ending on the head.
    // A clump: [θ of its root (from the back, + his right; 'w' the whorl), its root's latitude (from
    // the whorl: the way it leaves it), heading (0 straight down the head, + to his right), length
    // along the head (m), how far past the hem it hangs (m), half width, how far its tip stands off,
    // its turn along it (rad), layer].
    const WHORL = [0.13, 1.05];
    const CLUMPS = (() => {
        const out = [], jit = (k, a) => a * Math.sin(k * 12.9898 + 4.1), dv = (th, v) => Math.max(0.01, (v - hemOf(th)) * 0.121);
        for (let k = 0; k < 11; k++) {
            const th = -2.4 + k * 0.48 + jit(k, 0.06), side = Math.abs(th) > 1.15, v = hemOf(th) + (side ? 0.45 : 0.36);
            const hang = side ? 0.014 + jit(k + 5, 0.006) : 0.032 + jit(k + 9, 0.01) + (k % 3 === 1 ? 0.012 : 0);
            out.push([th, v, side ? sg(th) * (0.75 + jit(k + 2, 0.12)) : th * 0.22 + jit(k + 3, 0.16), dv(th, v), side ? hang + 0.01 : hang, side ? 0.022 : 0.024 + jit(k + 4, 0.004), side ? 0.042 : 0.008, jit(k + 11, 0.35), 0]);
        }
        for (let k = 0; k < 8; k++) {
            const th = -2.25 + k * 0.643 + jit(k + 20, 0.07), v = 0.78 - 0.08 * Math.abs(th) + jit(k + 21, 0.05);
            out.push([th, v, th * 0.24 + jit(k + 22, 0.12), dv(th, v), 0.012 + jit(k + 23, 0.007) + (Math.abs(th) > 1.4 ? 0.008 : 0), 0.04 + jit(k + 24, 0.004), Math.abs(th) > 1.4 ? 0.02 : 0.009, jit(k + 25, 0.3) + 0.12 * th, 1]);
        }
        for (let k = 0; k < 10; k++) out.push(['w', k / 10 * TAU + 0.25 + jit(k + 40, 0.12), 0, 0.085 + jit(k + 41, 0.014) + (Math.cos(k / 10 * TAU + 0.25) > 0.3 ? 0.025 : 0), 0, 0.022 + jit(k + 42, 0.003), Math.cos(k / 10 * TAU + 0.25) < 0.2 ? 0.014 + jit(k + 43, 0.004) : 0.005, 0.7, 2]);
        return out;
    })();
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

    // His head in PROFILE, his right side (the walk's pans): a drawing of its own, in the approved
    // head's units (millimetres; the near eye of the three-quarter head is 47 wide) and on its
    // landmarks (cast/riku.js: the eye line, the nose's point 40 under it, the mouth 58, the chin
    // 82, the hair's top 150 over it, the ear from just over the eye line to the nose's point),
    // built on the film's own profile (cast/mob.js SIDE) at the hero's size. x forward from the
    // ear's middle, y down from the eye line. It lies in the head's own middle plane, so it bows
    // and turns with the head, and the cups and the band (3D) sit where its ear is.
    //   - the face: forehead, a brow ridge, the bridge's notch, a nose of one small point, the
    //     lips, the notch under them, a small chin, the jaw straight back to under the lobe;
    //   - the eye a WEDGE open to the front, the iris against its front edge, under the heaviest
    //     line of the face (the lash, its tail flicked back past the corner), a crease, a brow;
    //   - the ear behind the middle of the head, its rim, its fold and its bowl;
    //   - the neck from the jaw (the throat, a hint of the larynx) and the nape, into the collar;
    //   - the hair its own shape: the fringe in pointed strands standing off the forehead, a
    //     sideburn's point before the ear, the hair round the ear's top, the back in pointed tufts
    //     flicking out and down to the nape, a lick at the crown; the underside's dark, the slate
    //     band of light across the crown in needles along the hair's fall, the partings.
    const SIDEH = {
        face: [[62, -96], [80, -78], [91, -58], [96, -40], [97.5, -30], [96, -21], [92.5, -12], [89.5, -5, 1], [91, 4], [95, 15], [100, 27], [104.5, 36], [107.5, 41, 1], [103, 44.6], [97, 46.4, 1], [96.6, 50], [97.6, 53.8, 1], [95.2, 57], [92.8, 58.6, 1], [95.2, 61.4], [95.8, 64.4, 1], [93, 67.8], [90.2, 70.4, 1], [91.4, 75], [89.6, 80], [84, 84.6], [74, 86.8], [58, 85], [42, 79], [28, 70.5], [16, 58.5], [8, 46, 1], [-6, 30], [-14, 0], [-8, -60], [20, -100]],
        // where the outline is drawn: from the forehead under the fringe to the jaw's end
        line: [1, 32],
        neck: [[42, 76, 1], [33, 90], [24, 103], [19.5, 110], [17.5, 115, 1], [14, 122], [6, 140], [0, 158], [-108, 158], [-100, 128], [-88, 100], [-72, 70], [-58, 44, 1], [-30, 30], [0, 40]],
        // (its two lines: the throat with the larynx's bump, the nape)
        throat: [[38, 80], [30, 92], [24.5, 101.5], [21, 108], [17.6, 114], [14.4, 121], [8, 136]], nape: [[-60, 42], [-74, 70], [-89, 100], [-98, 126]],
        jawShade: [[74, 86.8], [58, 85], [42, 79], [28, 70.5], [16, 58.5], [8, 46], [-4, 52], [-2, 78], [12, 96], [30, 102], [48, 98], [62, 93]],
        napeShade: [[-58, 44], [-72, 70], [-88, 100], [-100, 128], [-108, 158], [-86, 158], [-78, 120], [-66, 84], [-48, 54]],
        ear: [[9, -6, 1], [3, -11.5], [-6, -12.5], [-13, -7], [-16.5, 3.5], [-17, 16], [-14.5, 28], [-8.5, 37], [-1.5, 42.5], [5, 41.5], [8.6, 35, 1]],
        earIn: [[[3.5, -5.5], [-5.5, -6.5], [-11, 0.5], [-12.5, 13], [-10.2, 25], [-5.5, 32.5]], [[1.5, 1], [-4.5, 6.5], [-6.8, 16], [-4, 25.5], [0.5, 29]], [[7.4, 12], [3.6, 15], [3.8, 20.5], [7.2, 22.5]], [[-2.5, 35.5], [2.5, 37]]],
        earShade: [[2.5, 2.5, 1], [-3.5, 8.5], [-5.6, 17.5], [-2.6, 25.6], [3, 27.5, 1], [5.4, 20.5], [4.6, 10]],
        eye: {
            upper: [[85.7, 5.8], [85.9, -5], [84.6, -15], [79, -20], [72, -19.5], [65.5, -14], [60.5, -5.5]],
            lower: [[85.7, 5.8], [85, 13.5], [82, 18.6], [76.6, 21], [70.8, 18.4], [65, 10], [60.5, -5.5]],
            shut: [[85.7, 8.5], [84.8, 12.4], [82.4, 15.6], [78, 17.6], [72, 16.6], [66, 11.6], [60.5, 3.5]],
            iris: { x: 80.4, y: 1.2, rx: 6.6, ry: 18.6 }, pupil: { rx: 0.42, ry: 0.46 }, shadow: 4,
            lights: [{ x: 0.6, y: -7.6, rx: 2.4, ry: 4.4, rot: -0.2 }, { x: -1.8, y: 9.4, rx: 1.1, ry: 1.5 }],
            lash: (u) => 0.5 + 0.5 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.08 + u * 0.8)), 0.7), lashW: 3.6, flickW: 1.5,
            flicks: [[[61, -5.2], [56.5, -9.6], [52.5, -11.6]]], shutLashes: [[[61, 3.6], [56.5, 5.4], [53, 5.2]]],
            lowerLine: [[73, 20.6], [67, 15], [62.6, 7]], crease: [[83.6, -23.6], [77, -26.4], [69.6, -25.8], [63.4, -21.2]],
        },
        brow: [[96.5, -31], [88, -34.8], [77, -35.8], [66, -32.8], [57.5, -27.4]], browW: 5.2,
        nostril: [[100.6, 37.6], [97.8, 39.2], [97.4, 42.6]],
        mouth: [[92.8, 58.6], [89, 59.3], [85.4, 58.9]], lip: [[94.6, 63.2], [91.8, 64]],
        // the hair, from the fringe's top strand round the front, under the temple, the sideburn,
        // over the ear, down behind it to the nape, up the back and over the crown. Few strands and
        // big ones, as the three-quarter head has them: four in the fringe, standing off the
        // forehead and falling to the brow and the eye's top; a sideburn's point before the ear;
        // two at the nape lying on the neck; four flicking back off the back of the head, each
        // larger than the one under it; a lick at the crown.
        mass: [[112, -64, 1], [102, -56], [107, -42, 1], [97, -40], [99, -25, 1], [90, -36], [85, -21, 1], [79, -36], [70, -27, 1], [64, -42], [52, -45], [40, -41], [30, -33], [24, -21], [20, -4], [18, 15, 1], [12, -4], [7, -14], [-1, -20], [-11, -20], [-19, -12], [-23, 4], [-26, 22], [-31, 42], [-38, 62], [-46, 82, 1], [-56, 60], [-66, 70], [-78, 96, 1], [-84, 66], [-94, 58], [-116, 72, 1], [-106, 38], [-138, 30, 1], [-119, 2], [-144, -24, 1], [-121, -46], [-138, -82, 1], [-111, -100], [-96, -122], [-72, -140], [-44, -153], [-17, -159], [-9, -175, 1], [2, -160], [22, -158], [46, -150], [68, -136], [88, -116], [102, -96], [110, -80]],
        // the underside's dark: behind the ear and at the nape, under the lowest tufts, its upper
        // edge in points
        under: [[[-21, -4, 1], [-23, 4], [-26, 22], [-31, 42], [-38, 62], [-46, 82, 1], [-56, 60], [-66, 70], [-78, 96, 1], [-84, 66], [-94, 58], [-116, 72, 1], [-106, 38], [-118, 26, 1], [-98, 24], [-92, 6, 1], [-78, 18], [-66, 2, 1], [-54, 14], [-42, -6, 1], [-34, 6]],
            [[52, -45, 1], [40, -41], [30, -33], [24, -21], [20, -4], [18, 15, 1], [26, -6], [34, -22], [44, -30, 1]]],
        // each strand's side away from the light: the fringe's, the back tufts' undersides
        tuftShade: [[[107, -42, 1], [97, -40], [99, -25, 1], [90, -36], [85, -21, 1], [82, -36], [92, -50], [101, -54]], [[-138, 30, 1], [-119, 2], [-144, -24, 1], [-124, -34], [-112, -10], [-108, 12]], [[-138, -82, 1], [-111, -100], [-104, -88], [-114, -72]]],
        // the partings, out from the crown's whorl along the fall to the valleys between strands
        lines: [[[-30, -142], [-64, -120], [-98, -86], [-121, -46]], [[-26, -136], [-60, -102], [-90, -50], [-119, 2]], [[-20, -132], [-44, -92], [-66, -40], [-94, 58]], [[-14, -134], [-26, -96], [-40, -50], [-56, 60]], [[-8, -142], [22, -138], [56, -118], [86, -88], [97, -40]], [[-4, -134], [26, -116], [56, -84], [79, -36]], [[64, -66], [70, -44]], [[92, -76], [99, -56]]],
        // the slate band of light across the crown, a needle along each lock
        lights: [[[-40, -136, 1], [-62, -120], [-80, -100], [-92, -80, 1], [-74, -98], [-56, -116]], [[-14, -140, 1], [-24, -124], [-30, -104, 1], [-20, -122]], [[10, -142, 1], [8, -126], [6, -106, 1], [3, -124]], [[30, -138, 1], [36, -122], [38, -102, 1], [31, -121]], [[52, -128, 1], [62, -112], [68, -94, 1], [58, -111]], [[72, -114, 1], [84, -98], [90, -84, 1], [80, -97]]],
        // where the cups sit worn (the ear's middle) and the card's place on the head (metres)
        earAt: [0, 16],
    };
    // the card's point → the head's own metres (x his right; the card lies on the near side)
    // His head from IN FRONT (the title, the crossing: the camera within 22° of his face): a
    // drawing of its own on the approved head's landmarks and units (millimetres; the eye line y 0,
    // the nose's point 41 under it, the mouth 60, the chin 86, the hair's top 160 over it), x to
    // the screen's right from the face's middle. Its eyes are the approved near eye (F2.near), the
    // one on the screen's right mirrored, 30 apart; the brows the same. It is a card square to the
    // camera at the bridge of his nose; each part is set off by its depth (dz, millimetres behind
    // the bridge) as the head turns, so the cheeks and the hair slide against the nose.
    //   - the face: a wide round face narrowing to a small chin, the shade on the cheek away from
    //     the light, the fringe's shadow across the forehead;
    //   - the hair: a dome a little wider than the face, tufts sticking out over the cups and down
    //     past them by the jaw, a lick at the crown; the fringe over the forehead in eight pointed
    //     strands to the brows, one between the eyes longer; the slate needles of light on the
    //     crown, the partings.
    const FRONTH = (() => {
        const half = [[0, -96], [36, -92], [60, -74], [70, -48], [72, -20], [72, 2], [70, 22], [64, 40], [55, 55], [43, 68], [29, 78], [15, 84], [6, 86.6]];
        const face = [...half, ...half.slice(1).reverse().map(([x, y]) => [-x, y])];
        const mir = (pts, dx = 0) => pts.map((q) => [-q[0] + dx, ...q.slice(1)]);
        const mv = (pts, dx) => pts.map((q) => [q[0] + dx, ...q.slice(1)]);
        const E = F2.near, eyeL = { ...E, upper: mv(E.upper, -14), lower: mv(E.lower, -14), shut: mv(E.shut, -14), lowerLine: mv(E.lowerLine, -14), crease: mv(E.crease, -14), brow: mv(E.brow, -14), iris: { ...E.iris, x: E.iris.x - 14 } };
        const eyeR = { ...E, upper: mir(E.upper, 14), lower: mir(E.lower, 14), shut: mir(E.shut, 14), lowerLine: mir(E.lowerLine, 14), crease: mir(E.crease, 14), brow: mir(E.brow, 14), iris: { ...E.iris, x: -E.iris.x + 14 } };
        return {
            face, eyes: [eyeL, eyeR],
            // the cheek away from the light (for the light from the screen's left; mirrored)
            shade: [[70, -48, 1], [72, -20], [72, 2], [70, 22], [64, 40], [55, 55], [43, 68], [29, 78], [15, 84, 1], [30, 70], [42, 54], [52, 34], [58, 12], [60, -12], [62, -40]],
            nose: [[3.5, 33], [5.5, 38.5], [2, 41.5]], noseShade: [[1, 30], [5.5, 38.5], [2, 41.5], [0.5, 37]],
            mouth: { soft: [[-9, 60.5], [-3, 61.6], [3, 61.6], [9, 60.5]], smile: [[-11.5, 57.4], [-5.5, 60.8], [0, 61.6], [5.5, 60.8], [11.5, 57.4]], lip: [[-4, 67.5], [0, 68], [4, 67.5]] },
            jaw: half.slice(6).concat(half.slice(7).reverse().map(([x, y]) => [-x, y])),
            mass: [[0, -160], [26, -157], [52, -148], [74, -132], [92, -110], [104, -84], [110, -58], [126, -42, 1], [109, -32], [112, -8], [128, 6, 1], [106, 10], [104, 30], [113, 54, 1], [96, 40], [88, 56], [86, 72, 1], [78, 50], [72, 30], [60, 40], [0, 52], [-60, 40], [-72, 30], [-78, 50], [-85, 74, 1], [-90, 54], [-98, 38], [-115, 50, 1], [-104, 28], [-108, 8], [-129, 1, 1], [-112, -10], [-110, -34], [-127, -45, 1], [-108, -60], [-104, -86], [-92, -112], [-72, -134], [-50, -149], [-26, -157], [-11, -160], [-4, -177, 1], [3, -161]],
            under: [[[104, 30, 1], [113, 54], [96, 40], [88, 56], [86, 72], [78, 50], [72, 30], [86, 20]], [[-72, 30, 1], [-78, 50], [-85, 74], [-90, 54], [-98, 38], [-115, 50], [-104, 28], [-88, 20]]],
            fringe: [[-80, -40], [-86, -78], [-72, -112], [-40, -136], [0, -144], [40, -136], [72, -112], [86, -78], [80, -40], [79, -22, 1], [70, -42], [62, -16, 1], [55, -40], [44, -22, 1], [35, -44], [22, -17, 1], [12, -40], [1, -2, 1], [-7, -40], [-19, -16, 1], [-29, -42], [-41, -21, 1], [-51, -42], [-62, -15, 1], [-71, -40], [-80, -25, 1]],
            fringeShade: [[[1, -2, 1], [12, -40], [22, -17, 1], [18, -36], [10, -46], [5, -30]], [[-41, -21, 1], [-29, -42], [-19, -16, 1], [-24, -34], [-31, -48], [-37, -36]], [[62, -16, 1], [70, -42], [79, -22, 1], [74, -40], [68, -50], [64, -34]]],
            lines: [[[-6, -150], [-2, -112], [6, -72], [12, -40]], [[24, -148], [40, -116], [50, -80], [55, -40]], [[-36, -144], [-38, -110], [-32, -74], [-29, -42]], [[70, -120], [86, -94], [96, -64]], [[-70, -122], [-84, -96], [-94, -64]]],
            lights: [[[-54, -128, 1], [-46, -114], [-40, -98, 1], [-50, -112]], [[-28, -136, 1], [-24, -120], [-22, -102, 1], [-30, -118]], [[-4, -140, 1], [-2, -124], [0, -106, 1], [-6, -122]], [[20, -138, 1], [24, -122], [26, -104, 1], [18, -120]], [[44, -130, 1], [50, -116], [54, -100, 1], [44, -114]]],
        };
    })();
    const sideP = (X, Y, sd = 1) => [sd * 0.068, -0.01 - Y / 1000, 0.006 + X / 1000];

    // ================================================================== the bare arm
    // The arm out of the sleeve is drawn the way cast/hand3.js draws a hand (whose steps it keeps to
    // itself): pieces in the camera's metres melted into one skin, a ray cast for every unit of the
    // frame, the outline and the lines where one part passes in front of another traced from the
    // samples, the shade one shape where the light, smoothed over a few centimetres of skin, turns
    // from it. Its pieces are an arm's, not tubes (see limbOf in draw). They come in two groups, the
    // upper arm and the forearm with the olecranon, each melted within itself and the two only a
    // little into each other: the fold's crease and the elbow's point stay sharp.
    const Limb = (() => {
        const KU = 0.018, KF = 0.015, KJ = 0.005, BIG = 1e3;
        const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
        // a round cone from a (radius ra) to b (rb)
        const cone = (a, b, ra, rb, grp) => {
            const ba = sub(b, a), l2 = dot(ba, ba) || 1e-12, rr = ra - rb, a2 = l2 - rr * rr, il2 = 1 / l2, [ax, ay, az] = a, [bx, by, bz] = ba, sr = Math.sign(rr);
            const d = (x, y, z) => {
                const px = x - ax, py = y - ay, pz = z - az, yy = px * bx + py * by + pz * bz, zz = yy - l2;
                const vx = px * l2 - bx * yy, vy = py * l2 - by * yy, vz = pz * l2 - bz * yy, x2 = vx * vx + vy * vy + vz * vz, y2 = yy * yy * l2, z2 = zz * zz * l2, k = sr * rr * rr * x2;
                if (Math.sign(zz) * a2 * z2 > k) return Math.sqrt(x2 + z2) * il2 - rb;
                if (Math.sign(yy) * a2 * y2 < k) return Math.sqrt(x2 + y2) * il2 - ra;
                return (Math.sqrt(x2 * a2 * il2) + yy * rr) * il2 - ra;
            };
            return { d, grp, c: mul(add(a, b), 0.5), R: Math.sqrt(l2) / 2 + Math.max(ra, rb), key: [a, b, ra, rb] };
        };
        // an ellipsoid (a muscle's belly): centre c, axes ax (three units), half sizes r
        const ell = (c, ax, r, grp) => {
            const [u, v, w] = ax;
            const d = (x, y, z) => {
                const px = x - c[0], py = y - c[1], pz = z - c[2], q0 = px * u[0] + py * u[1] + pz * u[2], q1 = px * v[0] + py * v[1] + pz * v[2], q2 = px * w[0] + py * w[1] + pz * w[2];
                const k0 = Math.hypot(q0 / r[0], q1 / r[1], q2 / r[2]), k1 = Math.hypot(q0 / (r[0] * r[0]), q1 / (r[1] * r[1]), q2 / (r[2] * r[2]));
                return (k0 * (k0 - 1)) / (k1 || 1e-9);
            };
            return { d, grp, c, R: Math.max(...r), key: [c, u, v, r] };
        };
        const M = { g: 0 };
        const map = (P, list, x, y, z) => {
            let du = BIG, df = BIG;
            for (let q = 0; q < list.length; q++) { const p = P[list[q]], d = p.d(x, y, z); if (p.grp) df = smin(df, d, KF); else du = smin(du, d, KU); }
            M.g = du < df ? 0 : 1;
            return smin(du, df, KJ);
        };
        // the samples: id 1 skin (g its group) or 0 nothing, how far, the light (smoothed), the
        // way the skin faces us; and where between two samples their difference lies
        // (boxes: things the limb goes behind, { c, ax, h } in the camera's metres; a ray that meets
        // one before the skin sees no skin there, so the limb's outline follows the thing's edge)
        const boxHit = (b, dx, dy, dz, E) => {
            let lo = 0, hi = 1e9;
            for (let k = 0; k < 3; k++) {
                const a = b.ax[k], o = (E[0] - b.c[0]) * a[0] + (E[1] - b.c[1]) * a[1] + (E[2] - b.c[2]) * a[2], d = dx * a[0] + dy * a[1] + dz * a[2];
                if (Math.abs(d) < 1e-9) { if (Math.abs(o) > b.h[k]) return 1e9; continue; }
                let t0 = (-b.h[k] - o) / d, t1 = (b.h[k] - o) / d;
                if (t0 > t1) [t0, t1] = [t1, t0];
                lo = Math.max(lo, t0); hi = Math.min(hi, t1);
                if (lo > hi) return 1e9;
            }
            return lo;
        };
        function picture(P, cam, Lt, frame, boxes = []) {
            const E = cam.eye, f = cam.f, [fx0, fy0, fx1, fy1] = frame ?? [-12, -12, 1452, 1092];
            let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
            const scr = P.map((p) => {
                const c = p.c, R = p.R + 0.006, z = c[2] - E[2], dz = Math.max(0.05, z - R * 0.5), X = cam.cx + (f * (c[0] - E[0])) / z, Y = cam.cy - (f * (c[1] - E[1])) / z, rr = R * (f / dz) * 1.08 + 2, dc = len(sub(c, E));
                x0 = Math.min(x0, X - rr); x1 = Math.max(x1, X + rr); y0 = Math.min(y0, Y - rr); y1 = Math.max(y1, Y + rr);
                return { X, Y, rr, near: dc - R, far: dc + R };
            });
            x0 = Math.floor(Math.max(x0, fx0)); y0 = Math.floor(Math.max(y0, fy0)); x1 = Math.ceil(Math.min(x1, fx1)); y1 = Math.ceil(Math.min(y1, fy1));
            const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0), TS = 12, tw = Math.ceil(w / TS), th = Math.ceil(h / TS);
            const tiles = Array.from({ length: tw * th }, () => []);
            scr.forEach((p, i) => {
                const a = Math.max(0, Math.floor((p.X - p.rr - x0) / TS)), b = Math.min(tw - 1, Math.floor((p.X + p.rr - x0) / TS)), c = Math.max(0, Math.floor((p.Y - p.rr - y0) / TS)), d = Math.min(th - 1, Math.floor((p.Y + p.rr - y0) / TS));
                for (let j = c; j <= d; j++) for (let k = a; k <= b; k++) tiles[k + j * tw].push(i);
            });
            const bounds = tiles.map((list) => { let near = 1e9, far = 0; for (const i of list) { near = Math.min(near, scr[i].near); far = Math.max(far, scr[i].far); } return [near, far]; });
            const id = new Uint8Array(w * h), grp = new Uint8Array(w * h), depth = new Float32Array(w * h), lit = new Float32Array(w * h), nv = new Float32Array(w * h);
            const C = { t: 0, g: 0, dx: 0, dy: 0, dz: 0 }, e = 0.0003;
            const cast = (X, Y, tile) => {
                const list = tiles[tile];
                if (!list.length) return 0;
                const [near, far] = bounds[tile];
                let dx = (X - cam.cx) / f, dy = -(Y - cam.cy) / f, dz = 1;
                const dl = Math.hypot(dx, dy, 1);
                dx /= dl; dy /= dl; dz /= dl;
                C.dx = dx; C.dy = dy; C.dz = dz;
                let t = Math.max(0.01, near);
                for (let st = 0; st < 96 && t < far; st++) {
                    const d = map(P, list, E[0] + dx * t, E[1] + dy * t, E[2] + dz * t);
                    if (d < 0.00012) { for (const b of boxes) if (boxHit(b, dx, dy, dz, E) < t) return 0; C.t = t; C.g = M.g; return 1; }
                    t += d * 0.9;
                }
                return 0;
            };
            const tileOf = (i, j) => Math.min(tw - 1, Math.floor(i / TS)) + Math.min(th - 1, Math.floor(j / TS)) * tw;
            for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
                const q = i + j * w, tile = tileOf(i, j);
                if (!cast(x0 + i + 0.5, y0 + j + 0.5, tile)) continue;
                const list = tiles[tile], t = C.t, px = E[0] + C.dx * t, py = E[1] + C.dy * t, pz = E[2] + C.dz * t;
                id[q] = 1; grp[q] = C.g; depth[q] = t;
                const gx = map(P, list, px + e, py, pz) - map(P, list, px - e, py, pz), gy = map(P, list, px, py + e, pz) - map(P, list, px, py - e, pz), gz = map(P, list, px, py, pz + e) - map(P, list, px, py, pz - e), gl = Math.hypot(gx, gy, gz) || 1;
                lit[q] = (gx * Lt[0] + gy * Lt[1] + gz * Lt[2]) / gl;
                nv[q] = -(gx * C.dx + gy * C.dy + gz * C.dz) / gl;
            }
            // the light smoothed over about a centimetre of skin, each group on its own (a cel painter's
            // one shape for the shade, not a wave on every swell)
            let ds = 0, dn = 0;
            for (let q = 0; q < w * h; q++) if (id[q]) { ds += depth[q]; dn++; }
            if (dn) {
                const r = Math.max(2, Math.round((0.012 * f) / (ds / dn))), out = new Float32Array(w * h);
                for (const gg of [0, 1]) {
                    const val = new Float32Array(w * h), cnt = new Float32Array(w * h);
                    for (let q = 0; q < w * h; q++) if (id[q] && grp[q] === gg) { val[q] = lit[q]; cnt[q] = 1; }
                    const pass = (horiz) => {
                        const lines = horiz ? h : w, n = horiz ? w : h, st = horiz ? 1 : w, v2 = new Float32Array(w * h), c2 = new Float32Array(w * h);
                        for (let l = 0; l < lines; l++) {
                            const base = horiz ? l * w : l;
                            let sv = 0, sc = 0;
                            for (let k = 0; k < Math.min(n, r + 1); k++) { sv += val[base + k * st]; sc += cnt[base + k * st]; }
                            for (let k = 0; k < n; k++) {
                                v2[base + k * st] = sv; c2[base + k * st] = sc;
                                const a1 = k + r + 1, s1 = k - r;
                                if (a1 < n) { sv += val[base + a1 * st]; sc += cnt[base + a1 * st]; }
                                if (s1 >= 0) { sv -= val[base + s1 * st]; sc -= cnt[base + s1 * st]; }
                            }
                        }
                        val.set(v2); cnt.set(c2);
                    };
                    pass(true); pass(false); pass(true); pass(false);
                    for (let q = 0; q < w * h; q++) if (id[q] && grp[q] === gg && cnt[q] > 0) out[q] = val[q] / cnt[q];
                }
                lit.set(out);
            }
            // where, between two neighbouring samples that differ, the change is (found by halving)
            const tv = new Float32Array(w * h).fill(-1), thz = new Float32Array(w * h).fill(-1);
            const between = (a, b, vert) => {
                const fa = id[a] === 1, fb = id[b] === 1, ta = depth[a], tb = depth[b], i = a % w, j = (a - i) / w, tile = tileOf(i, j);
                let lo = 0, hi = 1;
                for (let k = 0; k < 5; k++) {
                    const m = (lo + hi) / 2, c = cast(x0 + i + 0.5 + (vert ? 0 : m), y0 + j + 0.5 + (vert ? m : 0), tile);
                    const likeA = fa !== fb ? (c === 1) === fa : c === 1 && Math.abs(C.t - ta) < Math.abs(C.t - tb);
                    if (likeA) lo = m; else hi = m;
                }
                return (lo + hi) / 2;
            };
            const same = (a, b) => id[a] === id[b] && Math.abs(depth[a] - depth[b]) < 0.0012;
            const tauV = (i, j) => { const q = i + j * w; if (tv[q] < 0) tv[q] = same(q, q + 1) ? 0.5 : between(q, q + 1, false); return tv[q]; };
            const tauH = (i, j) => { const q = i + j * w; if (thz[q] < 0) thz[q] = same(q, q + w) ? 0.5 : between(q, q + w, true); return thz[q]; };
            return { x0, y0, w, h, id, grp, depth, lit, nv, foot: (z) => z / f, tauV, tauH };
        }
        // ink between two neighbouring samples: where the skin stops, where one part passes in front of another
        const inkBetween = (B, a, b) => {
            const fa = B.id[a] === 1, fb = B.id[b] === 1;
            if (!fa && !fb) return 0;
            if (fa !== fb) return 1;
            const za = B.depth[a], zb = B.depth[b], slope = B.foot((za + zb) / 2) / Math.max(0.12, Math.min(B.nv[a], B.nv[b]));
            return Math.abs(za - zb) > 0.0022 + 2.4 * slope ? 1 : 0;
        };
        const soften = (pts, closed, passes) => {
            let Pp = pts;
            for (let k = 0; k < passes; k++) {
                const n = Pp.length, Q = new Array(n);
                for (let i = 0; i < n; i++) {
                    if (!closed && (i === 0 || i === n - 1)) { Q[i] = Pp[i]; continue; }
                    const a = Pp[(i - 1 + n) % n], b = Pp[(i + 1) % n];
                    Q[i] = [(a[0] + 2 * Pp[i][0] + b[0]) / 4, (a[1] + 2 * Pp[i][1] + b[1]) / 4];
                }
                Pp = Q;
            }
            return Pp;
        };
        const thin = (pts, closed) => pts.filter((p, i) => i % 2 === 0 || (!closed && i === pts.length - 1));
        // the lines: paths along the lattice between samples, from the ends and junctions, then the rings
        function inkOf(B) {
            const { w, h } = B, W1 = w + 1, Vv = new Uint8Array(W1 * h), Hz = new Uint8Array(w * (h + 1));
            for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
                const q = i + j * w;
                if (i + 1 < w && inkBetween(B, q, q + 1)) Vv[i + 1 + j * W1] = 1;
                if (j + 1 < h && inkBetween(B, q, q + w)) Hz[i + (j + 1) * w] = 1;
            }
            const has = (i, j, d) => (d === 0 ? j > 0 && Vv[i + (j - 1) * W1] : d === 1 ? i < w && Hz[i + j * w] : d === 2 ? j < h && Vv[i + j * W1] : i > 0 && Hz[i - 1 + j * w]);
            const take = (i, j, d) => { if (d === 0) Vv[i + (j - 1) * W1] = 0; else if (d === 1) Hz[i + j * w] = 0; else if (d === 2) Vv[i + j * W1] = 0; else Hz[i - 1 + j * w] = 0; };
            const deg = (i, j) => (has(i, j, 0) ? 1 : 0) + (has(i, j, 1) ? 1 : 0) + (has(i, j, 2) ? 1 : 0) + (has(i, j, 3) ? 1 : 0);
            const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0], paths = [], deg0 = new Uint8Array(W1 * (h + 1));
            for (let j = 0; j <= h; j++) for (let i = 0; i <= w; i++) deg0[i + j * W1] = deg(i, j);
            const mid = (i, j, d) => (d === 0 ? [i - 0.5 + B.tauV(i - 1, j - 1), j - 0.5] : d === 2 ? [i - 0.5 + B.tauV(i - 1, j), j + 0.5] : d === 1 ? [i + 0.5, j - 0.5 + B.tauH(i, j - 1)] : [i - 0.5, j - 0.5 + B.tauH(i - 1, j - 1)]);
            const walk = (i, j, d) => {
                const i0 = i, j0 = j, pts = deg0[i + j * W1] > 2 ? [[i, j]] : [];
                for (;;) {
                    pts.push(mid(i, j, d));
                    take(i, j, d);
                    i += DX[d]; j += DY[d];
                    const n = deg(i, j);
                    if (n !== 1 || deg0[i + j * W1] !== 2) {
                        if (deg0[i + j * W1] > 2) pts.push([i, j]);
                        return { pts, free: [deg0[i0 + j0 * W1] === 1, deg0[i + j * W1] === 1], closed: i === i0 && j === j0 && deg0[i + j * W1] === 2 };
                    }
                    d = has(i, j, 0) ? 0 : has(i, j, 1) ? 1 : has(i, j, 2) ? 2 : 3;
                }
            };
            for (let pass = 0; pass < 2; pass++) for (let j = 0; j <= h; j++) for (let i = 0; i <= w; i++) {
                if (!deg(i, j) || (pass === 0 && deg0[i + j * W1] === 2)) continue;
                for (let d = 0; d < 4; d++) if (has(i, j, d)) paths.push(walk(i, j, d));
            }
            return paths.filter((p) => p.pts.length > 7).map((p) => ({ ...p, pts: thin(soften(p.pts, p.closed, 2), p.closed).map(([x, y]) => [B.x0 + x, B.y0 + y]) }));
        }
        // the outline of a set of samples as closed paths
        function shapesOf(B, inside, tau) {
            const { w, h } = B, W1 = w + 1, next = new Map(), key = (i, j) => i + j * W1, inq = (i, j) => i >= 0 && j >= 0 && i < w && j < h && inside(i + j * w);
            const T = (i, j, vert) => (i < 0 || j < 0 || (vert ? j + 1 >= h : i + 1 >= w) ? 0.5 : tau(i, j, vert));
            const put = (a, b, x, y) => { const l = next.get(a); if (l) l.push([b, x, y]); else next.set(a, [[b, x, y]]); };
            for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
                if (!inside(i + j * w)) continue;
                if (!inq(i, j - 1)) put(key(i, j), key(i + 1, j), i + 0.5, j - 0.5 + T(i, j - 1, true));
                if (!inq(i + 1, j)) put(key(i + 1, j), key(i + 1, j + 1), i + 0.5 + T(i, j, false), j + 0.5);
                if (!inq(i, j + 1)) put(key(i + 1, j + 1), key(i, j + 1), i + 0.5, j + 0.5 + T(i, j, true));
                if (!inq(i - 1, j)) put(key(i, j + 1), key(i, j), i - 0.5 + T(i - 1, j, false), j + 0.5);
            }
            const out = [];
            for (const [start] of next) {
                for (;;) {
                    const l0 = next.get(start);
                    if (!l0 || !l0.length) break;
                    const pts = [];
                    let at = start;
                    for (;;) {
                        const l = next.get(at);
                        if (!l || !l.length) break;
                        const [to, x, y] = l.pop();
                        pts.push([x, y]);
                        at = to;
                        if (at === start) break;
                    }
                    if (pts.length > 5) out.push(thin(soften(pts, true, 2), true).map(([x, y]) => [B.x0 + x, B.y0 + y]));
                }
            }
            return out;
        }
        const kept = new Map(), rnd = (v) => (Array.isArray(v) ? v.map(rnd) : Math.round(v * 2e4) / 2e4);
        function drawing(P, cam, Lt, o = {}) {
            const key = JSON.stringify([P.map((p) => [p.grp, rnd(p.key)]), cam.f, cam.cx, cam.cy, rnd(Lt), o.frame, o.shadeAt, rnd((o.behind ?? []).map((b) => [b.c, b.ax, b.h]))]);
            if (kept.has(key)) return kept.get(key);
            const B = picture(P, cam, Lt, o.frame, o.behind ?? []);
            const th = o.shadeAt ?? 0.08, edge = (i, j, v) => (v ? B.tauH(i, j) : B.tauV(i, j));
            const R = {
                skin: shapesOf(B, (q) => B.id[q] === 1, edge),
                shade: shapesOf(B, (q) => B.id[q] === 1 && B.lit[q] < th, (i, j, v) => { const a = i + j * B.w, b = v ? a + B.w : a + 1; return B.id[a] && B.id[b] ? clamp((th - B.lit[a]) / (B.lit[b] - B.lit[a] || 1)) : edge(i, j, v); }),
                ink: inkOf(B),
            };
            if (kept.size > 24) kept.delete(kept.keys().next().value);
            kept.set(key, R);
            return R;
        }
        const trace = (g, shapes) => { g.beginPath(); for (const s of shapes) { g.moveTo(s[0][0], s[0][1]); for (let i = 1; i < s.length; i++) g.lineTo(s[i][0], s[i][1]); g.closePath(); } };
        /** Draws the pieces P (camera metres) from cam ({ eye, f, cx, cy }); o: light, fill, shade, ink, seed. */
        function draw(g, P, cam, o = {}) {
            const R = drawing(P, cam, unit(o.light ?? [-0.35, 0.8, -0.5]), o);
            trace(g, R.skin); g.fillStyle = o.fill; g.fill('evenodd');
            g.save(); trace(g, R.skin); g.clip('evenodd'); trace(g, R.shade); g.fillStyle = o.shade; g.fill('evenodd'); g.restore();
            R.ink.forEach((p, i) => Cel.stroke(g, p.closed ? p.pts.concat([p.pts[0]]) : p.pts, { w: Cel.LINE, color: o.ink, seed: (o.seed ?? 'lb') + i, taper: [p.free[0] ? 0.16 : 0, p.free[1] ? 0.16 : 0], tip: 0.3 }));
            return R;
        }
        return { cone, ell, draw };
    })();

    // ================================================================== the figure
    // The line of a small figure is thin, as the crowd kit's is (cast/mob.js: about a 160th of the
    // figure's height, never under 0.7): his drawn at the hero's weight down to 380 px tall and
    // thinner below it (the title's 108 px figure, the crossing's), or the outline eats the face.
    // (Cel.optical scales every line drawn in screen terms; the frame is 1440 logical wide.)
    function draw(g, cam, x, z, L, o = {}) {
        const h = cam(x, 0.9, z)[2] * 1.69, k = clamp((h * 0.0062) / (Cel.LINE * 0.9), 0.3, 1);
        if (!g || k > 0.999 || !g.canvas) return drawFig(g, cam, x, z, L, o);
        const m = g.getTransform(), opt0 = (Cel.local(g, 1) * Math.hypot(m.a, m.b)) / (g.canvas.width / 1440);
        Cel.optical(opt0 * k);
        try { return drawFig(g, cam, x, z, L, o); } finally { Cel.optical(opt0); }
    }
    // Running (chorus 1): his figure on the crowd rig's run, skid and look back, his fists on its
    // arms (cast/mob.js, Mob.runFig: o.ph, stride, skid, look… and anything draw takes; o.camera for the hands)
    // (o.sweat: seconds since a bead of sweat flew off his near temple, bar 74's close: sweatBead)
    const run = (g, cam, x, z, L, o = {}) => {
        const q = Mob.runFig(x, z, o), R = draw(g, cam, x, z, L, q);
        if (g && o.sweat !== undefined && R && R.K) {
            const c = Math.cos(q.psi), s = Math.sin(q.psi), world = (p) => [x + p[0] * c + p[2] * s, p[1], z - p[0] * s + p[2] * c], sd = (cam.eye[0] - x) * c - (cam.eye[2] - z) * s > 0 ? 1 : -1;
            sweatBead(g, cam, world, add(R.K.head, [sd * 0.075, 0.02, 0.02]), o.sweat, P.css(L(P.C(Cel.INK), 0)));
        }
        return R;
    };
    // An open mouth (running hard, panting), in a face card's own units: the mouth's line is its
    // top edge, the lower lip dropped under it (prof(u) along the line: in front, deepest in the
    // middle; in profile, open at the lips and closing to the corner), dark inside, one outline
    function openMouth(g, line, ink, fill, w, seed, prof = (u) => Math.sin(Math.PI * u)) {
        const n = 10, at = (u) => { const f = u * (line.length - 1), i = Math.min(line.length - 2, Math.floor(f)), v = f - i; return [lerp(line[i][0], line[i + 1][0], v), lerp(line[i][1], line[i + 1][1], v)]; };
        const top = Array.from({ length: n + 1 }, (_, k) => at(k / n)), wd = Math.hypot(top[n][0] - top[0][0], top[n][1] - top[0][1]);
        const low = top.map(([x, y], k) => [x, y + 0.42 * wd * prof(k / n)]).reverse();
        Cel.piece(g, { shape: [...top, ...low.slice(1, -1)], fill, line: { w, color: ink }, seed });
    }
    // The jaw dropped in profile (bar 74's close, running hard): the profile card's lower lip,
    // chin and jaw turned down about the jaw's hinge under the ear (th radians; the points under
    // the mouth's line, fading out towards the hinge), and the mouth a wedge between the upper
    // lip's line and that line turned down with them, open at the lips and closed at its corner.
    const JAW_PIVOT = [8, 22];
    function jawOpen(S, th) {
        const turnP = ([x, y, ...r], a) => { const dx = x - JAW_PIVOT[0], dy = y - JAW_PIVOT[1]; return [JAW_PIVOT[0] + dx * Math.cos(a) - dy * Math.sin(a), JAW_PIVOT[1] + dx * Math.sin(a) + dy * Math.cos(a), ...r]; };
        const jaw = (p) => (p[1] > 58.7 ? turnP(p, th * smooth(18, 45, p[0])) : p), n = S.mouth.length - 1;
        return { ...S, face: S.face.map(jaw), lip: S.lip.map(jaw), mouthLow: S.mouth.map((p, k) => turnP(p, th * (1 - k / n))) };
    }
    // The lost profile (his head turned on past his profile, away from the camera: bar 80's look
    // back): the profile card (SIDEH, x forward, y down) cut along his cheek's line, so the nose,
    // the mouth and the front of the eye go behind the cheek; its line, the jaw and the lashes'
    // tail standing out past it are what is seen. k 0…1 from the profile (no cut) to the lost one.
    const LOST_CHEEK = [[70, -110], [74, -44], [69, -24], [66, -8], [68, 12], [73, 34], [72, 56], [64, 74], [52, 84], [40, 90]];
    const cheekOf = (k) => LOST_CHEEK.map(([x, y]) => [x + (1 - k) * 60, y]);
    function lostClip(g, k) {
        if (!(k > 0)) return;
        const c = cheekOf(k);
        g.beginPath(); g.moveTo(-400, -400); g.lineTo(c[0][0], -400);
        for (const [x, y] of c) g.lineTo(x, y);
        g.lineTo(c[c.length - 1][0], 400); g.lineTo(-400, 400); g.closePath(); g.clip();
    }
    function lostLines(g, k, w, ink, seed) {
        if (!(k > 0.5)) return;
        const c = cheekOf(k), xAt = (y) => { for (let i = 0; i < c.length - 1; i++) if (y >= c[i][1] && y <= c[i + 1][1]) return lerp(c[i][0], c[i + 1][0], (y - c[i][1]) / (c[i + 1][1] - c[i][1])); return c[0][0]; };
        Cel.line(g, c.slice(2, 9), { w, color: ink, seed: seed + 'c', taper: [0.35, 0.2], tip: 0.2 });
        // (the lashes' tail: two flicks out past the cheek, up and forward)
        // (at the upper lid's height, below the fringe's tips, so they stand clear of the hair)
        // (long and thick enough to survive the film's softening at a head 70 px tall: each about
        // a fifth of the face's width, the upper one a lash's mass more than a hair)
        Cel.line(g, [[xAt(-16) - 6, -14], [xAt(-16) + 14, -19], [xAt(-16) + 30, -30]], { w: w * 3.4, color: ink, seed: seed + 'l1', taper: [0, 0.75], tip: 0.35 });
        Cel.line(g, [[xAt(-4) - 6, -4], [xAt(-4) + 12, -7], [xAt(-4) + 25, -14]], { w: w * 2.6, color: ink, seed: seed + 'l2', taper: [0, 0.75], tip: 0.35 });
    }
    // The hair streaming back in the run's wind (bar 74's close, in profile): the card's hair
    // pulled back behind the crown and the fringe's tips laid back, k the wind, ph the run's phase
    // (it flutters with each drawing, on twos)
    const windHair = (k, ph) => (pts) => (k > 0 ? pts.map(([x, y, c]) => { const back = Math.min(0, x - 30), fl = 1 + 0.22 * Math.sin(TAU * ph * 2 + y * 0.07), tip = smooth(40, 100, x) * smooth(-40, -95, y); const p = [x + k * (0.2 * back * fl - 14 * tip * fl), y - k * (0.06 * back * Math.sin(TAU * ph * 2 + x * 0.05) + 6 * tip)]; return c ? [p[0], p[1], c] : p; }) : pts);
    // A bead of sweat flying off his temple (bar 74's close): s seconds since it left; it goes
    // back from him (he runs on, the camera with him) and falls; a drop with its light, two
    // short streaks behind it. At (own, the near temple) on cam.
    function sweatBead(g, cam, world, temple, s, ink) {
        if (!(s >= 0) || s > 0.42) return;
        const tt = Math.floor(s * 12 + 1e-6) / 12, p = world(add(temple, [0, 0.35 * tt - 4.9 * tt * tt, -1.6 * tt])), v = world(add(temple, [0, 0.35 * (tt + 0.03) - 4.9 * (tt + 0.03) ** 2, -1.6 * (tt + 0.03)]));
        const a = cam(...p), b = cam(...v), r = Math.max(2.6, 0.0075 * a[2]), dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
        const shape = Array.from({ length: 16 }, (_, k) => { const th = (k / 16) * TAU, tail = Math.max(0, -Math.cos(th)) ** 3 * 1.6; const c = Math.cos(th) * (1 + tail), q = Math.sin(th); return [a[0] + c * r * ux - q * r * uy, a[1] + c * r * uy + q * r * ux]; });
        Cel.piece(g, { shape, fill: 'rgba(214,236,248,0.92)', line: { w: Cel.LINE * 0.7, color: ink }, seed: 'sw' });
        Cel.fill(g, Array.from({ length: 8 }, (_, k) => [a[0] + ux * r * 0.3 + r * 0.32 * Math.cos((k / 8) * TAU), a[1] + uy * r * 0.3 - r * 0.25 + r * 0.32 * Math.sin((k / 8) * TAU)]), '#ffffff');
        for (const o of [-1, 1]) Cel.line(g, [[a[0] - ux * r * 2.2 + o * uy * r * 0.7, a[1] - uy * r * 2.2 - o * ux * r * 0.7], [a[0] - ux * r * 4.6 + o * uy * r * 0.7, a[1] - uy * r * 4.6 - o * ux * r * 0.7]], { w: Cel.LINE * 0.6, color: ink, seed: 'sws' + o, taper: [0.5, 0.5], tip: 0.3 });
    }
    // A set's camera for his hands and his face's card on the figure's rig, which stands at y 0: its
    // eye lowered by the floor's height (cam.y0, the town's camOf); a tilt's cylinder as the pinhole
    // it is at its middle. With none given, the level camera the projection cam (with its eye and
    // fwd) is.
    const onRig = (c, cam) => {
        const y0 = cam.y0 ?? 0;
        if (c) return { eye: [c.eye[0], c.eye[1] - y0, c.eye[2]], right: c.right, up: c.up, fwd: c.fwd, F: c.F, cx: c.cx, cy: c.cyl ? c.pt([c.eye[0] + c.fwd[0], c.eye[1], c.eye[2] + c.fwd[2]])[1] : c.cy };
        if (!cam.eye || !cam.fwd) return undefined;
        const E = [cam.eye[0], cam.eye[1] - y0, cam.eye[2]], fw = unit(cam.fwd), rt = unit([fw[2], 0, -fw[0]]), q = cam(E[0] + fw[0] * 10, E[1] + fw[1] * 10, E[2] + fw[2] * 10);
        return { eye: E, right: rt, up: cross(fw, rt), fwd: fw, F: q[2] * 10, cx: q[0], cy: q[1] };
    };
    // Sitting (the link): slumped against the drinks machine, the can (cast/mob.js, Mob.sitFig:
    // o.drop, turn, pant, can, eyes, look, headBack… and anything draw takes; o.camera for the hands)
    // (a segment's projection that lifts his floor without saying by how much (no .y0), or a bare
    // one (no .eye): the lift measured on the shot's camera o.camera, its eye and fwd taken from it;
    // a look's world point brought down by it)
    const rigCam = (cam, c, x, z) => {
        if (!c || (cam.eye && cam.y0 !== undefined)) return cam;
        const Py = (y) => (c.pt ? c.pt([x, y, z])[1] : c.P({ x, y, z }).y), want = cam(x, 0, z)[1];
        let a = 0, fa = Py(0) - want, b = 1, fb = Py(1) - want;
        for (let k = 0; k < 8 && Math.abs(fb) > 1e-3 && fb !== fa; k++) { const n = b - (fb * (b - a)) / (fb - fa); a = b; fa = fb; b = n; fb = Py(b) - want; }
        const f = (X, Y, Z) => cam(X, Y, Z);
        f.eye = cam.eye ?? c.eye; f.fwd = cam.fwd ?? c.fwd; f.y0 = Math.abs(Py(0) - want) < 1e-3 ? 0 : b;
        return f;
    };
    const lookIn = (look, y0) => (Array.isArray(look) && look.length === 3 ? [look[0], look[1] - y0, look[2]] : look);
    // (dir: the light's direction is the shot's paint's, L.dir, where it has one: the video shop's screens)
    const figOn = (fig, dir = false) => (g, cam, x, z, L, o = {}) => {
        const cm = rigCam(cam, o.camera, x, z), y0 = cm.y0 ?? 0;
        return draw(g, cm, x, z, L, fig(x, z, { ...o, look: lookIn(o.look, y0), y0, camera: onRig(o.camera, cm), proj: cm, paint: L, light: o.light ?? (dir ? L.dir : undefined) }));
    };
    // (o.seat: on a bench, its top's height; o.look: a world point, 'akane'; o.ground, o.shoulder,
    // o.shoulderAt: the roof, her head coming down on his left shoulder)
    const sit = figOn(Mob.sitFig);
    // Standing (verse 2, the top of the bank): the hands hanging; o.step 0…0.7 m his step back; the
    // solo's and verse 3's look, lookUp, reach, reachUp (step then forward), lolly (Mob.standFig)
    const stand = figOn(Mob.standFig);
    // Kneeling (the solo's pier, bars 113–115: take, clip, walkmanAt, phonesTo, phonesAt; postcard 2:
    // hands 'boards') (Mob.kneelFig)
    const kneel = figOn(Mob.kneelFig);
    // Leaning his shoulder on an upright, watching her (the video shop at night: o.lean { upright,
    // y0, y1, side }, o.look) (Mob.leanFig)
    const lean = figOn(Mob.leanFig, true);
    // The pivot (bar 104), low at his trainers (the town's 'feet' view, c): standing where the
    // step back left him (marks.riku, 0.7 m back from it, facing her), his right trainer turns
    // in the dust on o.at and he is off to his right on the run (Mob.pivotAt); the dust on twos.
    // o.lightAt(x, z, y): the shot's light where he is.
    function pivot(g, c, t, o = {}) {
        const v = typeof Town !== 'undefined' && Town.VIEWS.feet, m = v ? v.marks : {}, R = m.riku ?? [0, 0, 0], A = m.akane ?? [R[0] + 1, R[1]], y0 = R[2] ?? 0;
        const psi = o.psi ?? Math.atan2(A[0] - R[0], A[1] - R[1]), pos = [R[0] - Math.sin(psi) * 0.7, R[1] - Math.cos(psi) * 0.7];
        const cam = (x, y, z) => { const p = c.P({ x, y: y + y0, z }); return [p.x, p.y, p.s]; };
        cam.eye = c.eye; cam.fwd = c.fwd; cam.y0 = y0;
        const P0 = Mob.pivotAt(t, { at: o.at ?? 0, pos, psi }), L = o.lightAt ? o.lightAt(P0.x, P0.z, y0) : (col) => col, camera = onRig(c, cam);
        Mob.dust(g, cam, P0.dust.filter((d) => d.at), L);
        const q = { phones: false, walkman: false, camera, ...P0.o };
        if (P0.run) run(g, cam, P0.x, P0.z, L, q);
        else draw(g, cam, P0.x, P0.z, L, { ...q, grip: Mob.standFig(P0.x, P0.z, { psi: q.psi, camera, ...q.walk.stance }).grip });
        return P0;
    }
    function drawFig(g, cam, x, z, L, o = {}) {
        const q = opts(o), psi = q.psi, Rg = Mob.rig('riku', cam, x, z, q), B = Rg.B;
        // (his shoulders 2.2 cm narrower each side than the crowd kit's: the joints in towards the
        // neck along the shoulder line; the shirt's TEE is cut to match)
        const K = (() => { const K0 = Rg.K, m = mul(add(K0.sho[0], K0.sho[1]), 0.5); return { ...K0, sho: K0.sho.map((p) => { const d = sub(m, p), h = Math.hypot(d[0], d[2]) || 1; return [p[0] + (d[0] / h) * SHO_IN, p[1], p[2] + (d[2] / h) * SHO_IN]; }) }; })();
        const cP = Math.cos(psi), sP = Math.sin(psi);
        const world = (p) => [x + p[0] * cP + p[2] * sP, p[1], z - p[0] * sP + p[2] * cP];
        const worldDir = (d) => [d[0] * cP + d[2] * sP, d[1], -d[0] * sP + d[2] * cP];
        const own = (p) => { const ax = p[0] - x, az = p[2] - z; return [ax * cP - az * sP, p[1], ax * sP + az * cP]; };
        const ownDir = (d) => [d[0] * cP - d[2] * sP, d[1], d[0] * sP + d[2] * cP];
        const eye = own(cam.eye), pj = (p) => cam(...world(p)), X = (p) => { const r = cam(...world(p)); return [r[0], r[1]]; };
        const Lo = unit(ownDir(o.light ?? [-0.8, 0.45, -0.4])), LW3 = unit(o.light ?? worldDir(Lo));
        const sc = pj(K.pel)[2];                                   // screen units a metre, at him
        // the floor under him (o.floor), as the crowd's in cast/mob.js so he stands on the same
        // paving: a dark shape where he stands and a tighter one under each foot that is down,
        // multiplied onto the floor before he is drawn
        if (o.floor && g && !o.measure) {
            const ell = (c, a, b, al) => {
                const pts = []; for (let i = 0; i < 18; i++) { const th = (i / 18) * TAU; pts.push(X([c[0] + a * Math.cos(th), 0.002, c[2] + b * Math.sin(th)])); }
                g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = al * (o.floor === true ? 1 : o.floor); Cel.fill(g, pts, FLOOR_SH); g.restore();
            };
            const mid = mul(add(K.ank[0], K.ank[1]), 0.5);
            // (kneeling, Mob's kneel: under his knees, his shins and the toes he is on)
            if (K.kneeling) {
                const km = mul(add(add(K.knee[0], K.knee[1]), add(K.ank[0], K.ank[1])), 0.25);
                ell([km[0], 0, km[2]], 0.24, 0.3, 0.4);
                for (const i of [0, 1]) { ell([K.knee[i][0], 0, K.knee[i][2] - 0.01], 0.06, 0.075, 0.35); ell([K.ank[i][0], 0, K.ank[i][2] + 0.03], 0.045, 0.05, 0.3); }
            } else {
                ell([mid[0], 0, mid[2] - 0.04], 0.27 + Math.abs(K.ank[0][0] - K.ank[1][0]) * 0.3, 0.15 + Math.abs(K.ank[0][2] - K.ank[1][2]) * 0.4, 0.42);
                for (const i of [0, 1]) if (!(K.foot && K.foot[i] && K.foot[i].air)) ell([K.ank[i][0], 0, K.ank[i][2] + 0.04], 0.075, 0.15, 0.3);
            }
        }
        // paints: lit and in shade (k −0.5, the close-up's), the skin's shade as his hands'
        const lit = (n, k = 0.3) => P.css(L(P.C(HEX[n]), k)), dim = (n, k = -0.5) => P.css(L(P.C(HEX[n]), k));
        const skinSh = P.css(L(P.C(R0.skinShade), 0.3));          // the model sheet's and the PLAY hand's
        const INK = P.css(P.mix(P.C(Cel.INK), L(P.C(Cel.INK), 0), 0.5)), LW = Cel.LINE * 0.9, FW = Cel.FINE * 0.9;
        const fine = (m = 1, col = INK) => ({ w: FW * m, color: col });
        const line = (pts, seed, m = 1, col = INK, taper = [0.3, 0.4]) => { if (pts.length > 1) Cel.line(g, pts, { ...fine(m, col), seed, taper, tip: 0.15 }); };
        const dashes = (pts, on, off, color, w, seed) => {
            // (a point projected to infinity, or dashes far too short for the run, would never end:
            // non-finite points are skipped and a run gets at most 4000 dashes)
            if (pts.length < 2 || !(on > 0) || !(off > 0)) return;
            let left = on, dr = true, a = pts[0], run = [a], k = 0, n = 0;
            for (let i = 1; i < pts.length; i++) {
                const b = pts[i];
                let d = Math.hypot(b[0] - a[0], b[1] - a[1]);
                if (!Number.isFinite(d)) { a = b; run = [a]; continue; }
                while (d > left) {
                    if (++n > 4000) return; const u = left / d, m = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; if (dr) { run.push(m); Cel.line(g, run, { w, color, taper: [0, 0], tip: 1, press: 0, seed: seed + k++ }); } a = m; run = [a]; d -= left; dr = !dr; left = dr ? on : off; }
                left -= d; a = b; if (dr) run.push(b);
            }
            if (dr && run.length > 1) Cel.line(g, run, { w, color, taper: [0, 0], tip: 1, press: 0, seed: seed + k });
        };
        // The jeans' paints: the hip close-up's (its lit and shade values, cast/walkman.js under the
        // avenue's light) run through this shot's light (its tint, its passing glow; not its shading
        // again), so the same grey-blue jeans in every shot, as each shot lights the shirt; on the
        // avenue, its own light.
        // (the avenue's light is told by what it does to a grey: within a few levels of the hip
        // view's, it is the same light, and the jeans take it once, not twice)
        const hipL = typeof Walkman !== 'undefined' && Walkman.LIGHT, gq = [128, 128, 128];
        const sameL = !hipL || L === hipL || (() => { const a = L(gq, 0.3), b = hipL(gq, 0.3); return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) < 30; })();
        const jC = (n, k) => { const c = P.C(HEX[n]); return sameL ? L(c, k) : L(hipL(c, k), 0); }, jPaint = (n, k) => P.css(jC(n, k));
        const jLit = (n, k = 0.3) => jPaint(n, k), jDim = (n, k = -0.5) => jPaint(n, k);
        const stitchT = P.css(L(P.mix(P.C(HEX.shirtShade), P.C(Cel.INK), 0.3), 0.3)), stitchJ = jPaint('stitch', 0.45), stitchB = P.css(L(P.C(HEX.beltStitch), 0.5));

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
        // Pieces of cloth that are one garment share one outline: each piece's line is the part of
        // its cells' outline (stroked twice as heavy) that lies outside `outs` (itself and the pieces
        // it is sewn to), so where a sleeve meets the body there is no line, only the seam; `clip`
        // keeps only what lies on something (a sleeve's edge where it hangs in front of the body)
        let OFF = null;
        const outer = (strokes, outs, clip = null, w = 2 * LW) => {
            const cv = g.canvas, Wc = cv.width, Hc = cv.height;
            if (!OFF || OFF.width !== Wc || OFF.height !== Hc) OFF = new OffscreenCanvas(Wc, Hc);
            const o2 = OFF.getContext('2d');
            o2.setTransform(1, 0, 0, 1, 0, 0); o2.globalCompositeOperation = 'source-over'; o2.clearRect(0, 0, Wc, Hc);
            o2.setTransform(g.getTransform()); o2.lineJoin = 'round'; o2.lineCap = 'round'; o2.lineWidth = Cel.local(g, w); o2.strokeStyle = INK;
            for (const p of strokes) o2.stroke(p);
            o2.globalCompositeOperation = 'destination-out'; o2.fillStyle = '#000';
            for (const p of outs) o2.fill(p, 'nonzero');
            o2.globalCompositeOperation = 'source-over';
            g.save(); if (clip) g.clip(clip, 'nonzero'); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(OFF, 0, 0); g.restore();
        };
        // where val(j, i) < 0 on the cells that face us: cut along val = 0 inside each cell
        // (isle: a shape smaller than that share of the mesh's points, cut off from the rest, is
        // dropped: a cel shade is one shape with a hard edge, never a stray blot)
        const field = (M, val, pick = (j, i) => M.cf[j][i], isle = 0) => {
            const V = M.p.map((row, j) => row.map((_, i) => val(j, i))), path = new Path2D();
            if (isle > 0) {
                // (joined only through the points we see: round the back, out of sight, two shapes
                // can meet that are apart on the screen)
                const nj = V.length, ni = V[0].length, seen = V.map((r) => r.map(() => false)), lim = isle * nj * ni;
                const pk = (a, b) => a >= 0 && a < M.nu && pick(a, ((b % M.nv) + M.nv) % M.nv), shown = (a, b) => pk(a - 1, b - 1) || pk(a - 1, b) || pk(a, b - 1) || pk(a, b);
                for (let j0 = 0; j0 < nj; j0++) for (let i0 = 0; i0 < ni; i0++) {
                    if (seen[j0][i0] || V[j0][i0] >= 0 || !shown(j0, i0)) continue;
                    const comp = [[j0, i0]]; seen[j0][i0] = true;
                    for (let q = 0; q < comp.length; q++) { const [a, b] = comp[q]; for (const [c, d] of [[a + 1, b], [a - 1, b], [a, (b + 1) % ni], [a, (b - 1 + ni) % ni]]) if (c >= 0 && c < nj && !seen[c][d] && V[c][d] < 0 && shown(c, d)) { seen[c][d] = true; comp.push([c, d]); } }
                    if (comp.length < lim) for (const [a, b] of comp) V[a][b] = 1e-4;
                }
            }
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
        // the cells that face us, with the small patches turned away inside them counted in: a
        // dent the arm presses into a sleeve turns a few cells from us, and through the hole they
        // leave its inside would show as a dark blot (cloth there is still its outside to the eye;
        // the inside shows only through the opening at the mesh's last row, the hem)
        const faced = (M, share = 0.03) => {
            const seen = M.cf.map((r) => r.map(() => false)), fill = M.cf.map((r) => r.slice()), nu = M.nu, nv = M.nv;
            for (let j0 = 0; j0 < nu; j0++) for (let i0 = 0; i0 < nv; i0++) {
                if (seen[j0][i0] || M.cf[j0][i0]) continue;
                const comp = [[j0, i0]]; let edge = false; seen[j0][i0] = true;
                for (let q = 0; q < comp.length; q++) { const [a, b] = comp[q]; if (a === nu - 1) edge = true; for (const [c, d] of [[a + 1, b], [a - 1, b], [a, (b + 1) % nv], [a, (b - 1 + nv) % nv]]) if (c >= 0 && c < nu && !seen[c][d] && !M.cf[c][d]) { seen[c][d] = true; comp.push([c, d]); } }
                if (!edge && comp.length < share * nu * nv) for (const [a, b] of comp) fill[a][b] = true;
            }
            return (j, i) => fill[j][i];
        };
        const lightK = (M, k, wob = null, isle = 0, pick = undefined) => field(M, (j, i) => dot(M.n[j][i], Lo) - k + (wob ? wob(j / M.nu, i / M.nv) : 0), pick, isle);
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
        // (the head sits FIT.drop lower on the neck than the crowd kit's and FIT.fwd forward: the approved
        // three-quarter head's short neck, its chin half an eye's width over the collar, and from
        // behind the nape's hair nearly down to the collar)
        const KH = add(K.head, turn(1.5, [0, -FIT.drop, FIT.fwd]));
        const PV = [0, -0.1, -0.02], at = (p) => add(add(KH, rot(sub(p, PV))), PV), atInv = (q) => add(rotInv(sub(sub(q, KH), PV)), PV);
        // the neck: from inside the collar up into the skull, leaning from the shoulders to the head
        const NB = [sC[0], sC[1] - SHO_Y + 1.39, sC[2] - 0.007], NT = at([0, -0.03, -0.03]);
        // where the near eye's inner corner is: the approved face (cast/riku.js's three-quarter
        // head) is laid there as a card square to the camera, its units millimetres
        const EC = [0.037, -0.01, 0.085];
        if (o.measure) return { eye: pj(at(EC)) };
        // The head's view from this camera, by its own yaw (a head has one drawing a view): from in
        // front under 22°, the approved three-quarter to 60°, the profile to 126°, from behind past
        // that (o.view forces one)
        const hF0 = rot([0, 0, 1]), toE0 = sub(eye, at([0, 0, 0])), yawE = Math.acos(clamp(dot(unit([hF0[0], 0, hF0[2]]), unit([toE0[0], 0, toE0[2]])), -1, 1));
        const HV = o.view ?? (yawE < 0.38 ? 'front' : yawE < 1.05 ? 'q' : yawE < 2.2 ? 'side' : 'back');
        // (the three-quarter card is his right side's; from his left it is drawn mirrored, at his
        // left eye's inner corner)
        const MIR = eye[0] < 0 ? -1 : 1, ECs = [MIR * EC[0], EC[1], EC[2]];

        // ---------------------------------------------------------------- the headphones: where they are
        // Each cup: c where its foam meets its shell, n the way the foam faces, a the way to its
        // yoke (where the band goes in), b across. Round his neck (o.hp.k 0) they lie on his
        // collarbones, the foam up, the band behind his neck; worn (1) they are on his ears with the
        // band over his crown. Between, each cup turns from the one to the other (the shortest
        // turn) and swings out round his jaw, and the band goes up behind his head clear of the hair.
        const CUP = { x: 0.098, y: 1.39, z: 0.042, r: 0.025, foam: 0.0115, shell: 0.013 };
        // Worn, from in front, each cup goes where the approved face's card has that ear: on the
        // ray from the eye through the drawn ear, at the cup's depth behind the near eye's corner
        // (the near ear 26 mm behind it, the far one 150, behind the face). In the head's own axes,
        // so the cups bow with it.
        const CAMH = eye[2] > 0.2 && o.camera ? (() => { const R = rotInv(ownDir(o.camera.right), 1, 0), Uq = rotInv(ownDir(o.camera.up), 1, 0), F = rotInv(ownDir(o.camera.fwd), 1, 0); return { R, U: Uq, F, D: len(sub(at(EC), eye)) }; })() : null;
        const earOnCard = (near) => { const [cx, cy, dz] = near ? [-77, 19, 0.026] : [54, 24, 0.15], m = (0.001 * (CAMH.D + dz)) / CAMH.D; return add(add(ECs, add(mul(CAMH.R, MIR * cx * m), mul(CAMH.U, -cy * m))), mul(CAMH.F, dz)); };
        const nearSd = eye[0] > 0 ? 1 : -1;
        const hpK = clamp(o.hp?.k ?? 0);
        // (the far cup is not held: the band drags it up after the near hand, a drawing or two
        // behind, o.hp.kf; each cup's k by its side)
        const hpKf = clamp(o.hp?.kf ?? hpK), cupK = (sd) => (sd === nearSd ? hpK : hpKf);
        const cupAt0 = (sd, k) => {
            const c0 = T(sd * CUP.x, CUP.y, CUP.z), n0 = unit(turn(CUP.y, [-sd * 0.35, 0.8, 0.5])), a0 = perp(turn(CUP.y, [0, 0.3, -1]), n0);
            if (k <= 0) return { c: c0, n: n0, a: a0, b: cross(n0, a0) };
            const c1 = at(HV === 'side' ? (() => { const q = sideP(SIDEH.earAt[0], SIDEH.earAt[1]); return [sd * 0.099, q[1], q[2]]; })() : CAMH && HV === 'q' ? earOnCard(sd === nearSd) : [sd * 0.101, -0.016, -0.004]), n1 = unit(rot([-sd, 0, 0])), a1 = perp(rot([sd * 0.1, 1, -0.06]), n1);
            const q = slerp(qOf(n0, a0), qOf(n1, a1), k), n = unit(qRot(q, [1, 0, 0])), a = perp(qRot(q, [0, 1, 0]), n), sw = Math.sin(Math.PI * k);
            return { c: add(lerp3(c0, c1, k), turn(1.45, [sd * 0.06 * sw, 0.015 * sw, -0.01 * sw])), n, a, b: cross(n, a) };
        };
        // Carried off his head onto someone else's (o.hp.to { ears: [the one on his left, on his right]
        // (world points), crown, k 0…1 }, the solo's pier): up onto his own ears as o.hp.k puts them
        // there (k to 0.4), lifted up and forward off his head (0.4 to 0.6), then out and down to
        // hers, each cup turning from his ear to hers and closing on it from just outside (0.55 to 1)
        const HT = o.hp?.to;
        const cupTo = (sd, C) => {
            const kk = clamp(HT.k), k2 = smooth(0.4, 0.6, kk), k3 = smooth(0.55, 1, kk);
            if (k2 <= 0) return C;
            const up = add(cupAt0(sd, 1).c, [sd * 0.035, 0.13, 0.14]);
            const E = own(HT.ears[sd < 0 ? 0 : 1]), Eo = own(HT.ears[sd < 0 ? 1 : 0]), n1 = unit(sub(Eo, E)), a1 = perp(sub(own(HT.crown), E), n1), c1 = sub(E, mul(n1, 0.012)), cO = add(sub(c1, mul(n1, 0.04)), [0, 0.03, 0]);
            const cA = lerp3(C.c, up, k2), c = k3 < 0.8 ? lerp3(cA, cO, smooth(0, 0.8, k3)) : lerp3(cO, c1, smooth(0.8, 1, k3));
            const q = slerp(qOf(C.n, C.a), qOf(n1, a1), k3), n = unit(qRot(q, [1, 0, 0])), a = perp(qRot(q, [0, 1, 0]), n);
            return { c, n, a, b: cross(n, a) };
        };
        const cupAt = (sd, k, home = false) => (HT && !home ? cupTo(sd, cupAt0(sd, k)) : cupAt0(sd, k));
        const cupsF = [cupAt(-1, cupK(-1)), cupAt(1, cupK(1))];
        const yoke = (C) => add(add(C.c, mul(C.a, CUP.r + 0.002)), mul(C.n, -CUP.shell * 0.45));
        // (seen from in front, what is on the far side of the head's mid-plane, the plane through its
        // axis square to the camera, and above the collar, is behind the head and the neck: the far
        // cup, its yoke, its band end and its lead are drawn before them, so only what is beyond
        // their outline shows, on every drawing of its way up as well as at the ear)
        const HC = at([0, -0.02, 0]), vF = unit([eye[0] - HC[0], 0, eye[2] - HC[2]]), farCup = cupsF[nearSd > 0 ? 0 : 1];
        const behindHead = (p) => eye[2] > 0.2 && dot(sub(p, HC), vF) < 0 && p[1] > COL.y - 0.012;
        const farBehind = (C) => C === farCup && behindHead(C.c);
        // the band: half an ellipse from yoke to yoke in the plane of the cups and its top (behind
        // his neck, over his crown, between them turned from the one to the other), pushed out of
        // the hair where it would go in
        // the shirt's top over a place (its shoulders, from the TEE's sections; the neck's opening
        // counts as the collar's top)
        const shoTop = (p) => {
            const A = axis(1.42), c = Math.cos(A.yaw), s = Math.sin(A.yaw), dx = p[0] - A.x, dz = p[2] - A.z, px = dx * c + dz * s, pz = -dx * s + dz * c;
            let prev = null;
            for (const [y, a, bk, fr] of TEE) {
                const v = Math.abs(px / a) ** (2 / EX) + Math.abs(pz / (pz < 0 ? bk : fr)) ** (2 / EX);
                if (v <= 1) return (prev ? lerp(prev[0], y, (prev[1] - 1) / (prev[1] - v)) : y + COL.h) + A.dy + A.sl * px;
                prev = [y, v];
            }
            return -1;
        };
        const BW = 0.00225;
        const inEgg = (q, E, m) => { const d = [(q[0] - E.c[0]) / (E.a + m), (q[1] - E.c[1]) / (E.b + m), (q[2] - E.c[2]) / (E.d + m)]; return Math.hypot(...d); };
        const band = (() => {
            const ends = (k, kf = k, home = false) => { const L0 = yoke(cupAt(-1, nearSd < 0 ? k : kf, home)), R0 = yoke(cupAt(1, nearSd > 0 ? k : kf, home)); return { O: lerp3(L0, R0, 0.5), e1: unit(sub(R0, L0)), h: len(sub(R0, L0)) / 2 }; };
            const E0 = ends(0, 0, true), E1 = ends(1, 1, true), Ek = HT || hpK > 0 || hpKf > 0 ? ends(hpK, hpKf) : E0;
            // (from in front the hair is the approved drawing's, lower than the egg: the band lies on it)
            const HB = eye[2] > 0.2 ? { ...HAIR, a: HAIR.a - 0.004, b: HAIR.b - 0.016 } : HAIR;
            const M0 = T(0, 1.424, -0.063), M1 = at([0, HB.c[1] + HB.b + 0.004, HB.c[2] - 0.012]);
            const d0 = perp(sub(M0, E0.O), E0.e1), d1 = perp(sub(M1, E1.O), E1.e1);
            let dk = perp(lerp3(d0, d1, hpK), Ek.e1);
            let r = lerp(dot(sub(M0, E0.O), d0), dot(sub(M1, E1.O), d1), hpK);
            if (hpK > 0.02) for (let k = 0; k < 50 && inEgg(atInv(add(Ek.O, mul(dk, r))), HB, 0.01) < 1; k++) r += 0.004;
            // (carried off to someone else: its top lifted off his crown, then over theirs)
            if (HT) { const kk = clamp(HT.k), k2 = smooth(0.4, 0.6, kk), k3 = smooth(0.55, 1, kk); if (k2 > 0) { const Mb = add(Ek.O, mul(dk, r)), M = lerp3(lerp3(Mb, add(Mb, [0, 0.13, 0.14]), k2), add(own(HT.crown), [0, 0.014, 0]), k3); dk = perp(sub(M, Ek.O), Ek.e1); r = dot(sub(M, Ek.O), dk); } }
            const pts = [];
            for (let i = 0; i <= 40; i++) {
                const th = (i / 40) * Math.PI;
                let p = add(Ek.O, add(mul(Ek.e1, -Ek.h * Math.cos(th)), mul(dk, r * Math.sin(th))));
                if (hpK > 0.02) { const q = atInv(p), m = inEgg(q, HB, 0.006); if (m < 1) p = at(add(HB.c, mul(sub(q, HB.c), 1 / m))); }
                pts.push({ p, nr: unit(add(mul(Ek.e1, -Math.cos(th) / Ek.h), mul(dk, Math.sin(th) / r))) });
            }
            // (it lies on his shoulders, never in them: lifted onto the shirt where it would go in,
            // climbing there out of each yoke)
            const arc = [0]; for (let k = 1; k < pts.length; k++) arc.push(arc[k - 1] + len(sub(pts[k].p, pts[k - 1].p)));
            pts.forEach((q, k) => { const lift = shoTop(q.p) + BW + 0.004 - q.p[1], w = smooth(0.004, 0.03, Math.min(arc[k], arc[arc.length - 1] - arc[k])); if (lift > 0) q.p = add(q.p, [0, lift * w, 0]); });
            return { pts, Nb: unit(cross(Ek.e1, dk)), arc };
        })();
        // what is in front of a place, from the camera: the hair, the face, the neck, the chest (as
        // eggs; the head's in its own axes)
        const NECKE = { c: lerp3(NB, NT, 0.5), a: 0.038, b: len(sub(NT, NB)) / 2 + 0.01, d: 0.038 }, CHEST = { c: T(0, 1.2, 0), a: 0.165, b: 0.24, d: 0.1 };
        // (for the band lying on the shoulders: the chest without them)
        const CHESTB = { c: T(0, 1.18, 0), a: 0.16, b: 0.21, d: 0.095 }, COLE = { c: T(0, COL.y + 0.004, 0), a: 0.067, b: 0.014, d: 0.06 };
        const crossesE = (e0, p1, E) => {
            const A0 = [(e0[0] - E.c[0]) / E.a, (e0[1] - E.c[1]) / E.b, (e0[2] - E.c[2]) / E.d], B0 = [(p1[0] - E.c[0]) / E.a, (p1[1] - E.c[1]) / E.b, (p1[2] - E.c[2]) / E.d], d = sub(B0, A0);
            const qa = dot(d, d), qb = 2 * dot(A0, d), qc = dot(A0, A0) - 1, D = qb * qb - 4 * qa * qc;
            if (D < 0) return false;
            const t = (-qb - Math.sqrt(D)) / (2 * qa);
            return t > 0 && t < 0.985;
        };
        const HAIRS = { c: HAIR.c, a: HAIR.a - 0.006, b: HAIR.b - 0.006, d: HAIR.d - 0.006 };
        const hidden = (p, chest = CHEST) => { const eh = atInv(eye), ph = atInv(p); return crossesE(eh, ph, HAIRS) || crossesE(eh, ph, FACE) || crossesE(eye, p, NECKE) || crossesE(eye, p, chest) || (chest === CHESTB && crossesE(eye, p, COLE)); };

        // ---------------------------------------------------------------- the jeans' seat
        const seatAt = (u, v, out = 0) => {
            const [y, a, bk, fr] = crow(SEAT, u), th = v * TAU, [px, pz] = secXZ(a + out, bk + out, fr + out, th);
            // under the buttocks the seat meets the legs lower at the sides than at the crotch
            const dy = u > 0.8 ? -0.022 * smooth(0.8, 1, u) * smooth(0.15, 0.9, Math.abs(Math.sin(th))) : 0;
            return T(px, y + dy, pz);
        };
        const seat = mesh(seatAt, 24, 72, (u) => T(0, crow(SEAT, u)[0], 0));
        // (a place on it: its height and how far across from the middle of the back)
        const sv = (y, px) => { let lo = 0, hi = 1; for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; if (crow(SEAT, m)[0] > y) lo = m; else hi = m; } const u = (lo + hi) / 2, a = crow(SEAT, u)[1]; return [u, (Math.asin(clamp(px / a, -1, 1)) / TAU + 1) % 1]; };
        const onSeat = (y, px, out = 0) => seatAt(...sv(y, px), out);

        // The left back pocket (the jeans' own: its mouth from 3 cm off the seam, y 0.889, to 13.3 cm,
        // y 0.9; its bottom at 0.79) with the hand in it: n the seat's way out there, up and across
        // along it; the middle knuckle on the mouth's hem 1.1 cm out (the fingers' depth over the
        // seat), the fingers down it and in (u), the back of the hand out (n).
        const PKT = { in: [0.889, -0.03], out: [0.9, -0.133], bot: 0.79, knuck: [0.899, -0.088] };
        const seatFrame = (y, px) => {
            const p = onSeat(y, px), up = unit(sub(onSeat(y + 0.01, px), onSeat(y - 0.01, px))), ac = unit(sub(onSeat(y, px + 0.01), onSeat(y, px - 0.01)));
            return { p, up, ac, n: unit(cross(up, ac)) };
        };
        const pocketHand = () => {
            const Fr = seatFrame(0.86, -0.08), n = dot(Fr.n, [0, 0, -1]) > 0 ? Fr.n : mul(Fr.n, -1);
            const u = perp(add(mul(Fr.up, -1), mul(Fr.ac, 0.16)), n), v = cross(n, u), sz = 0.97;
            const Mk = onSeat(PKT.knuck[0], PKT.knuck[1], 0.011);
            return { n, u, v, Mk, W: sub(Mk, add(add(mul(u, 0.086 * sz), mul(v, 0.0065 * sz)), mul(n, 0.005 * sz))) };
        };
        // the pocket's panel as a box the fingers go behind: along the mouth, from it down to the
        // bottom, from 1.5 cm inside the seat's face to 2.2 cm out
        const pocketBox = () => {
            const a = onSeat(...PKT.in), b = onSeat(...PKT.out), ac = unit(sub(b, a)), Fr = seatFrame(0.85, -0.082), n = dot(Fr.n, [0, 0, -1]) > 0 ? Fr.n : mul(Fr.n, -1);
            const ax0 = perp(ac, n), ax1 = cross(n, ax0), up = dot(ax1, [0, 1, 0]) > 0 ? ax1 : mul(ax1, -1), mid = lerp3(a, b, 0.5), hh = (mid[1] - PKT.bot) / 2;
            const c = add(add(mid, mul(up, -hh)), mul(n, 0.012));
            return V.box({ c: world(c), ax: [ax0, up, n].map(worldDir), h: [len(sub(b, a)) / 2 - 0.001, hh, 0.028] });
        };
        // ---------------------------------------------------------------- the arms' bones
        const U = B.upper, FO = B.fore, JL = K.sho[0], JR = K.sho[1];
        const arms = [null, null];
        let leftHand = null;
        // (a set's plain view, { eye, f, cx, cy } looking down +z as cast/hand3.js draws with, works
        // as well as a CelPaint camera)
        const V = o.camera ? Hand3.view(o.camera.right ? o.camera : { eye: o.camera.eye, right: [1, 0, 0], up: [0, 1, 0], fwd: [0, 0, 1], F: o.camera.f, cx: o.camera.cx, cy: o.camera.cy }) : null;
        if (o.bag) {
            const W = T(...WL0), A = Hand3.place({ shoulder: world(JL), wrist: world(W), u: worldDir(turn(1, unit(UL0))), w: worldDir(turn(1, unit(BL0))), pose: CUP_POSE, side: 'left', upper: U, fore: FO, size: 0.97, swivel: worldDir(turn(1.1, [-0.5, -0.25, -1])) });
            arms[0] = { i: 0, J: JL, E: own(A.elbow), W };
            leftHand = A;
            // (from behind the arm and its hand round the bag's bottom edge are one skin, drawn with the arm)
            if (V && eye[2] <= 0.2) { arms[0].hand = A; arms[0].behind = () => [bagBox()]; }
        } else if (!o.walk) {
            // standing, his left hand is in his back pocket: the four fingers in it to the knuckles,
            // the back of the hand out, the fingers pointing down and in towards the seat seam, the
            // thumb outside along the pocket's outer edge; the wrist over the yoke and the belt, the
            // forearm going back up and out to the elbow, bent out to his side. One skin from the
            // sleeve to the knuckles; the pocket's panel hides the fingers (a box they go behind).
            // (reference: a Madewell jeans still by Anna Wolf, «anna-wolf-124806» on visie.io,
            // https://cdn.visie.io/public/profile/2330/image/anna-wolf-124806_large.webp : from
            // behind, the back of the hand to the camera, the fingers going down and in into the
            // pocket's mouth, the wrist above it on the yoke, the forearm up and out to the side)
            // (Without a camera for the hand, the old way: the hand in his front pocket.)
            if (V) {
                const PH = pocketHand();
                const A = Hand3.place({ shoulder: world(JL), wrist: world(PH.W), u: worldDir(PH.u), w: worldDir(PH.n), pose: POCKET_POSE, side: 'left', upper: U, fore: FO, size: 0.97, swivel: worldDir(turn(1.1, [-1, -0.35, -0.75])) });
                arms[0] = { i: 0, J: JL, E: own(A.elbow), W: own(A.wrist), hand: A, behind: () => [pocketBox()], pocketBack: PH };
            } else {
                const W = [K.pel[0] - 0.122, K.pel[1] - 0.004, 0.085], d0 = sub(W, JL), d = Math.min(len(d0), (U + FO) * 0.99), dir = unit(d0), a = (U * U - FO * FO + d * d) / (2 * d), h = Math.sqrt(Math.max(0, U * U - a * a));
                arms[0] = { i: 0, J: JL, E: add(JL, add(mul(dir, a), mul(perp([-0.55, 0, -1], dir), h))), W, pocket: true };
            }
        } else { const a = armSwing(B, K, 0); arms[0] = { i: 0, J: JL, E: a.e, W: a.w }; }
        if (o.arm) arms[1] = { i: 1, J: JR, E: own(o.arm.e), W: own(o.arm.w), draw: o.arm.draw, hand: o.arm.hand };
        else if (!o.walk) arms[1] = { i: 1, J: JR, E: add(JR, [0.03, -0.28, 0.0]), W: add(JR, [0.04, -0.525, 0.03]) };
        else if (V) {
            // walking: his right arm swings free against its leg, round his hip and the walkman on
            // it (the elbow and the wrist a little out from his side), the hand relaxed: the
            // fingers loosely curled and together, the thumb along the index, the palm to his
            // thigh, the back of the hand out and a little back, so from his side its back and its
            // thumb's side show; the wrist eased forward
            // (reference: a young man walking past a peeling wall, seen from his side, Unsplash «Man
            // walks beside a textured wall with a red sign», https://images.unsplash.com/photo-1781765751641-34ae7bf28014 :
            // the near hand at the back of its swing, the forearm hanging, the back of the hand and
            // the knuckles to us, the fingers curled under, the thumb tucked along the front)
            const a = armSwing(B, K, 1), out = [0.034, 0, 0], Wr = add(add(a.w, out), [0.022, 0, 0]), fa = unit(sub(Wr, add(a.e, out)));
            const A = Hand3.place({ shoulder: world(JR), wrist: world(Wr), u: worldDir(unit(add(fa, [0, 0, 0.14]))), w: worldDir(unit([1, 0, -0.36])), pose: WALK_HAND, side: 'right', upper: U, fore: FO, size: 0.97, swivel: worldDir([0.35, -0.25, -1]) });
            arms[1] = { i: 1, J: JR, E: own(A.elbow), W: own(A.wrist), hand: A };
        } else { const a = armSwing(B, K, 1); arms[1] = { i: 1, J: JR, E: a.e, W: a.w }; }
        // a shot that builds both arms (Hand3): their elbows and wrists, their forearms drawn by it
        if (o.arms) for (const i of [0, 1]) if (o.arms[i]) arms[i] = { i, J: K.sho[i], E: own(o.arms[i].e), W: own(o.arms[i].w), draw: o.arms[i].draw };
        // a shot that puts his hands on the headphones' cups: o.grip(the cups in the world, { shoulder,
        // left: the left arm the bag gives, at/dir: his body's points
        // and directions in the world }) → [left, right], each a cast/hand3.js arm or null (an arm's
        // .behind: boxes in the camera's axes its hand goes behind, Hand3's o.behind)
        if (o.grip) {
            const cw = cupsF.map((C) => ({ c: world(C.c), n: worldDir(C.n), a: worldDir(C.a), b: worldDir(C.b), r: CUP.r, shell: CUP.shell }));
            const got = o.grip(cw, { shoulder: [world(K.sho[0]), world(K.sho[1])], left: leftHand, at: (px, py, pz) => world(T(px, py, pz)), dir: (py, d) => worldDir(turn(py, unit(d))) });
            for (const i of [0, 1]) if (got[i]) { arms[i] = { i, J: K.sho[i], E: own(got[i].elbow), W: own(got[i].wrist), hand: got[i], behind: got[i].behind, late: got[i].late }; if (i === 0) leftHand = null; }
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
            // (a hand in the back pocket: from behind, the forearm and the hand lie on his back)
            if (A.pocketBack && eye[2] <= 0.2) A.over = true;
        }

        // ---------------------------------------------------------------- the T-shirt
        // The back under the cloth: the shoulder blades (out and up as the arm goes forward) as
        // heights off the sections. Folds are ridges on it: from the armpit of an arm that goes
        // forward across the back towards the other hip, bunched at the armpit of one held back or
        // pinning the bag, the gathers above the tuck; [[y, across], …], height, half width.
        const blades = arms.map((A) => ({ px: A.sd * (0.084 + 0.016 * A.raise), y: 1.262 + 0.008 * A.raise, h: 0.012 + 0.005 * Math.max(0, A.raise) }));
        const folds = [];
        // (each drawn one, `line`, gets its crest in ink and beside it, on the side turned from the
        // light, a hard-edged wedge of the shirt's shade `wd` wide at its widest)
        for (const A of arms) {
            const sd = A.sd, r = A.raise;
            if (r > 0.1) {
                // an arm raised (the reach to the shelf): the cloth drawn up from the armpit in towards
                // the shoulder blade, two drapes, and the long pull down across the back
                const k = clamp((r - 0.1) / 0.5);
                folds.push({ pts: [[1.236, sd * 0.166], [1.252, sd * 0.13], [1.262, sd * 0.1]], h: 0.005 + 0.003 * k, w: 0.012, line: true, wd: 0.007 });
                folds.push({ pts: [[1.2, sd * 0.164], [1.212, sd * 0.13], [1.214, sd * 0.098]], h: 0.004 + 0.003 * k, w: 0.011, line: true, wd: 0.006 });
                folds.push({ pts: [[1.17, sd * 0.15], [1.13, sd * 0.09], [1.08, sd * 0.02], [1.05, -sd * 0.03]], h: 0.004 + 0.006 * k, w: 0.018, line: k > 0.15, wd: 0.006 });
            } else if (r < -0.08 || (o.bag && A.i === 0)) {
                // pinning the bag (the elbow out round it): drapes from the armpit up in to the blade,
                // and the cloth bunched under the armpit
                folds.push({ pts: [[1.24, sd * 0.166], [1.254, sd * 0.132], [1.26, sd * 0.104]], h: 0.006, w: 0.012, line: true, wd: 0.007 });
                folds.push({ pts: [[1.208, sd * 0.164], [1.214, sd * 0.13], [1.21, sd * 0.106]], h: 0.005, w: 0.012, line: true, wd: 0.006 });
                folds.push({ pts: [[1.18, sd * 0.16], [1.15, sd * 0.146], [1.11, sd * 0.14]], h: 0.005, w: 0.014, line: true, wd: 0.005 });
            } else folds.push({ pts: [[1.232, sd * 0.157], [1.17, sd * 0.142], [1.11, sd * 0.138]], h: 0.006, w: 0.016, line: true, wd: 0.005 });
        }
        // the sleeve's weight: a short fold from the back of each armpit in over the shoulder blade
        for (const A of arms) folds.push({ pts: [[1.292, A.sd * 0.16], [1.256, A.sd * 0.13], [1.222, A.sd * 0.11]], h: 0.004, w: 0.012, line: true, wd: 0.005 });
        // the cloth hanging from each shoulder blade's lower point to the tuck: a long soft drape
        for (const sd of [-1, 1]) folds.push({ pts: [[1.19, sd * 0.094], [1.12, sd * 0.1], [1.05, sd * 0.098], [1.0, sd * 0.104]], h: 0.006, w: 0.02, line: true, from: 1, wd: 0.005 });
        // an arm reaching forward (the door's bar) pulls the back from its armpit in towards the spine
        // (and a second, higher one across the shoulder blade towards the other side's, the cloth
        // drawn taut over the blade)
        for (const A of arms) if (A.W[2] - A.J[2] > 0.12 && A.raise <= 0.1) {
            folds.push({ pts: [[1.236, A.sd * 0.152], [1.19, A.sd * 0.1], [1.14, A.sd * 0.05], [1.1, A.sd * 0.02]], h: 0.0065, w: 0.016, line: true, wd: 0.006 });
            folds.push({ pts: [[1.262, A.sd * 0.148], [1.232, A.sd * 0.092], [1.198, A.sd * 0.034], [1.168, -A.sd * 0.024]], h: 0.0048, w: 0.013, line: true, wd: 0.005 });
        }
        // the blousing over the belt: five gathers rising from the lip where the cloth bunches, of
        // different heights, leaning out towards the sides
        for (const [px, hh, dx] of BLOUSE) folds.push({ pts: [[0.962, px], [0.962 + hh * 0.55, px + dx * 0.45], [0.962 + hh, px + dx]], h: 0.0045, w: 0.009, line: true, from: 0, wd: 0.016 });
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
        const backH = (y, px, withFolds = true) => {
            let h = 0;
            for (const b of blades) { const dx = (px - b.px) / 0.05, dy = (y - b.y) / (y < b.y ? 0.04 : 0.075); h += b.h * Math.exp(-dx * dx - dy * dy); }
            if (withFolds) for (const F of folds) h += foldAt(F, y, px);
            return h;
        };
        // in front: arms raised to the neck pull the chest from each armpit in towards the collar
        const ffolds = [];
        // and whatever the arms do, the cloth gathers a little under each armpit and falls in a soft
        // fold from the near one across the chest
        for (const sd of [-1, 1]) { ffolds.push({ pts: [[1.236, sd * 0.163], [1.214, sd * 0.142], [1.2, sd * 0.126]], h: 0.004, w: 0.011, line: true, front: true }); ffolds.push({ pts: [[1.2, sd * 0.16], [1.15, sd * 0.13], [1.09, sd * 0.118]], h: 0.0045, w: 0.016, line: sd > 0, front: true }); }
        for (const A of arms) if (A.W[1] > A.E[1] + 0.05) { ffolds.push({ pts: [[1.238, A.sd * 0.158], [1.27, A.sd * 0.11], [1.31, A.sd * 0.07]], h: 0.006, w: 0.016, line: true, front: true }); ffolds.push({ pts: [[1.2, A.sd * 0.16], [1.215, A.sd * 0.12], [1.235, A.sd * 0.085]], h: 0.004, w: 0.013, line: true, front: true }); }
        const lipWob = (th) => 0.0032 * Math.sin(th * 5.4 + 0.6) + 0.0018 * Math.sin(th * 13 + 2);
        const teeAt = (u, v, out = 0, plain = false) => {
            const [y, a, bk, fr] = crow(TEE, u), th = v * TAU, [px, pz, b] = secXZ(a + out, bk + out, fr + out, th), c = Math.cos(th);
            const h = c > 0 ? backH(y, px, !plain) * smooth(0.05, 0.5, c) : plain ? 0 : ffolds.reduce((t2, F) => t2 + foldAt(F, y, px), 0) * smooth(0.05, 0.5, -c), n = secN(a, b, th);
            return T(px + n[0] * h, y + (u > 0.85 ? lipWob(th) * smooth(0.85, 1, u) : 0) + (u < 0.3 ? neckDip(th) * (1 - smooth(0, 0.3, u)) : 0), pz + n[2] * h);
        };
        const teeC = (u) => T(0, crow(TEE, u)[0], 0);
        const tee = mesh(teeAt, 56, 96, teeC);
        // (the same cloth without its folds: the big shade's edge follows the body's form, the
        // shoulder blades' round included; the folds then add their own shade where they turn from
        // the light)
        const teeP = mesh((u, v) => teeAt(u, v, 0, true), 56, 96, teeC);

        // ---------------------------------------------------------------- the sleeves and the bare arms
        // a ring round an arm's bone: t down it, r across; `back` the side of the elbow's point
        const ringAt = (A, t, r, sag = 0) => (v) => { const a = v * TAU; return add(add(A.J, mul(A.ua, t)), add(mul(A.gd, sag), add(mul(A.back, r * Math.cos(a)), mul(A.side2, r * Math.sin(a))))); };
        // How far an upper arm is raised: 0 hanging, 1 out level or higher.
        const raised = (A) => smooth(0.5, 1.45, Math.acos(clamp(-A.ua[1], -1, 1)));
        const angD = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
        // The sleeve: cloth round the arm, not a bell. Over the shoulder its cap rounds the deltoid
        // into the body's shoulder (one outline with it); down to its hem it keeps two fingers' room
        // round the arm, its underside hanging off it; as the arm goes up the sleeve slides back
        // towards the shoulder and gathers: rings pushed together towards the hem, and the cloth
        // under the arm falling from the armpit in two long folds (their crests drawn).
        // Rows: [t as a share of the hem's (inside the shoulder: of the hanging hem's), radius, sag].
        const HEMT = 0.158, SLV = [[-0.36, 0.012, 0], [-0.3, 0.028, 0], [-0.2, 0.0385, 0], [-0.1, 0.0435, 0], [0, 0.0455, 0.001], [0.24, 0.0465, 0.003], [0.54, 0.046, 0.006], [0.8, 0.045, 0.009], [1, 0.045, 0.011]];
        const slvOf = (A) => { const rz = raised(A); return { rz, hem: lerp(HEMT, 0.13, rz), ag: Math.atan2(dot(A.gd, A.side2), dot(A.gd, A.back)) }; };
        const sleeveAt = (A) => {
            const Sv = slvOf(A);
            return (u, v) => {
                const [f, r, sag] = crow(SLV, u), t = f * (f > 0 ? Sv.hem : HEMT), a = v * TAU, dg = angD(a, Sv.ag), env = smooth(-0.09, 0.59, f), uo = 0.333 + 0.667 * f;
                const long = (0.0022 + 0.003 * Sv.rz) * env * (Math.exp(-(((dg - 0.6) / 0.32) ** 2)) + Math.exp(-(((dg + 0.55) / 0.3) ** 2)));
                const rings = 0.0026 * Sv.rz * smooth(-0.03, 0.4, f) * (0.5 + 0.5 * Math.cos(TAU * (uo * 2.6 - 0.15))) * (0.55 + 0.45 * Math.cos(dg));
                const hem = f > 0.88 ? 0.0012 * Math.sin(a * 3 + 0.5) * smooth(0.88, 1, f) : 0;
                return ringAt(A, t, r + long + rings + hem, sag * (0.6 + 0.8 * Sv.rz))(v);
            };
        };
        // (u down the sleeve's grid for a t down the arm)
        const uOfS = (A, t) => { const hem = slvOf(A).hem; let lo = 0, hi = 1; for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2, f = crow(SLV, m)[0]; if (f * (f > 0 ? hem : HEMT) < t) lo = m; else hi = m; } return (lo + hi) / 2; };
        const sleeveMesh = (A) => A.S ?? (A.S = mesh(sleeveAt(A), 24, 48, boneC(A, -0.36 * HEMT, slvOf(A).hem)));
        // The armhole's seam: sewn on the shirt, so tilted to the arm. Its top is where the shoulder
        // seam ends (the shirt's own point over the arm's top, about 1 cm up the arm's line from the
        // joint), its bottom 6.5 cm down the arm on the opposite side (the armpit); seen from in
        // front a curve from the shoulder's top to the armpit.
        const SHO_SEAM = [[0.02, 0.246], [0.17, 0.249], [0.33, 0.252]];
        // the shoulder seam on the shirt's mesh (both sides share it: drawn by shirt() and again over
        // a sleeve's cap, clipped to it, with the same seed, so it runs on over the cap unbroken)
        const shoSeam = (sd) => { for (const r of onLine(tee, SHO_SEAM.map(([u, v]) => [u, sd > 0 ? v : 1 - v]), 0.02)) line(r, 'sh' + sd, 0.75); };
        const shoSide = (A) => (len(sub(teeAt(SHO_SEAM[2][0], SHO_SEAM[2][1]), A.J)) < len(sub(teeAt(SHO_SEAM[2][0], 1 - SHO_SEAM[2][1]), A.J)) ? 1 : -1);
        const seamT = (A) => {
            const ends = [SHO_SEAM[2][1], 1 - SHO_SEAM[2][1]].map((v) => teeAt(SHO_SEAM[2][0], v)), P = len(sub(ends[0], A.J)) < len(sub(ends[1], A.J)) ? ends[0] : ends[1];
            const d = sub(P, A.J), t0 = dot(d, A.ua), q = sub(d, mul(A.ua, t0)), a0 = Math.atan2(dot(q, A.side2), dot(q, A.back)), m = (t0 + 0.065) / 2, h = (0.065 - t0) / 2;
            return (v) => m - h * Math.cos(v * TAU - a0);
        };
        // where a sleeve hangs free of the body (under the armpit): its grid's rows from there down
        const freeRow = (A) => Math.ceil(uOfS(A, 0.07) * sleeveMesh(A).nu);
        // the bare upper arm out of it (where no cast/hand3.js arm draws it): round, the biceps' swell
        // on its front and the triceps' on its back, narrowing to the elbow, whose point rounds it off;
        // it starts deep in the sleeve (its top never shows through the opening)
        const armAt = (A) => (u, v) => {
            const t = lerp(0.02, A.Lr + 0.018, u), a = v * TAU, c = Math.cos(a), x = clamp(t / A.Lr);
            let r = tab([[0, 0.0265], [0.4, 0.0272], [0.62, 0.0265], [0.8, 0.0242], [0.93, 0.0222], [1, 0.0212]], x);
            r *= 1 + 0.1 * Math.exp(-(((x - 0.66) / 0.16) ** 2)) * Math.max(0, -c) ** 2 + 0.06 * Math.exp(-(((x - 0.55) / 0.2) ** 2)) * Math.max(0, c) ** 2;
            if (t > A.Lr) r *= Math.sqrt(Math.max(0.02, 1 - ((t - A.Lr) / 0.019) ** 2));
            return ringAt(A, t, r)(v);
        };
        const boneC = (A, t0, t1) => (u) => add(A.J, mul(A.ua, lerp(t0, t1, u)));
        // The bare arm's pieces (Limb), built in his metres and carried into the camera's. J the
        // shoulder, E the elbow, W the wrist; ua down the upper arm, fa down the forearm; out the
        // side of the elbow's point square to the upper arm, outF the forearm's back (away from the
        // fold), inn and innF the fold's side; v0 the forearm's side towards the thumb at the wrist.
        //   - the upper arm: its core narrowing to the elbow, the biceps' belly in front running
        //     into the fold's crease by its tendon, the triceps' behind flattening into the tendon
        //     that ends on the olecranon;
        //   - the elbow's point: the olecranon, just past the joint on the forearm's back, where
        //     the upper arm's back line and the forearm's meet (a corner, rounded by a centimetre);
        //   - the forearm: the ulna's straight back line from that point to the wrist's
        //     little-finger side; in front, the flexors' bulk swelling just past the elbow inside
        //     the fold, then the radius' side tapering to the wrist's thumb side. Widest about 4 cm
        //     past the elbow (6.4 cm deep there), about 0.65 of that at the wrist, where its last
        //     22 % is cast/hand3.js's own forearm, so its hand joins it as one skin.
        const limbOf = (A, foreOnly = false) => {
            const H = A.hand, K3 = H.size ?? 1, E = A.E, W = A.W, J = A.J, ua = A.ua, Lr = A.Lr, fa = unit(sub(W, E)), Lf = len(sub(W, E));
            const out = A.back, inn = mul(out, -1), outF = perp(add(ua, mul(out, 0.5)), fa), innF = mul(outF, -1), hU = unit(cross(ua, out)), hF = unit(cross(fa, outF));
            const v0 = ownDir(H.frame.v0), cp = (p) => V.pt(world(p)), cd = (d) => V.dir(worldDir(d));
            const P3 = (...t) => t.reduce((s, [d, k]) => add(s, mul(d, k)), [0, 0, 0]);
            const cn = (a, b, ra, rb, gp) => Limb.cone(cp(a), cp(b), ra, rb, gp), el = (c, ax, r, gp) => Limb.ell(cp(c), ax.map(cd), r, gp);
            // (slim, as Mob.BUILD.riku's arm: the upper arm 2.6 cm across its belly at the most, the
            // forearm 2.7 under the elbow to 1.8 at the wrist; each piece one straight cone or one
            // long swell, melted softly, so its outlines are long strokes: the ulna's ridge straight
            // from the elbow's point to the wrist, the flexors one swell inside, the biceps one in
            // front, the triceps one behind)
            const top = 0.03, O = P3([E, 1], [fa, -0.01], [outF, 0.0145]);
            const Ud = P3([E, 1], [fa, 0.78 * Lf], [v0, -0.0038 * K3]), Rd = P3([E, 1], [fa, 0.78 * Lf], [v0, 0.0038 * K3]);
            // (built, not a stick: under the elbow the flexors' belly inside and the
            // brachioradialis' along the thumb's side make the forearm's widest part, a third wider
            // than the wrist, then it tapers into cast/hand3.js's wrist)
            const fore = [
                cn(O, Ud, 0.0085, 0.0166 * K3, 1),
                el(P3([E, 1], [fa, 0.078], [innF, 0.008]), [fa, innF, hF], [0.086, 0.0192, 0.0222], 1),
                el(P3([E, 1], [fa, 0.065], [v0, 0.005], [outF, 0.001]), [fa, perp(v0, fa), unit(cross(fa, perp(v0, fa)))], [0.07, 0.0145, 0.0172], 1),
                cn(P3([E, 1], [fa, 0.03], [innF, 0.003]), Rd, 0.0175, 0.0166 * K3, 1),
                cn(Rd, P3([W, 1], [v0, 0.004 * K3]), 0.0166 * K3, 0.015 * K3, 1), cn(Ud, P3([W, 1], [v0, -0.004 * K3]), 0.0166 * K3, 0.015 * K3, 1),
            ];
            if (foreOnly) return fore;
            // (the deltoid fills the sleeve: the arm comes out of the hem as thick as the sleeve
            // allows, the biceps and the triceps carry that down to above the elbow)
            return [
                cn(P3([J, 1], [ua, top]), P3([E, 1], [ua, -0.02], [inn, 0.003]), 0.0245, 0.0145, 0),
                el(P3([J, 1], [ua, 0.055], [out, 0.004]), [ua, out, hU], [0.075, 0.029, 0.03], 0),
                el(P3([J, 1], [ua, 0.58 * Lr], [inn, 0.007]), [ua, inn, hU], [0.085, 0.019, 0.021], 0),
                cn(P3([J, 1], [ua, Lr - 0.05], [inn, 0.009]), P3([E, 1], [ua, -0.004], [inn, 0.005]), 0.011, 0.008, 0),
                el(P3([J, 1], [ua, 0.42 * Lr], [out, 0.006]), [ua, out, hU], [0.105, 0.0205, 0.0225], 0),
                cn(P3([J, 1], [ua, Lr - 0.07], [out, 0.01]), O, 0.0145, 0.0085, 0),
                ...fore,
            ];
        };
        // boxes round cast/hand3.js's own forearm up to its last quarter: it goes behind them, so
        // only its hand and that quarter (the same skin as the Limb's there) are drawn over the Limb
        const foreBoxes = (A) => {
            const H = A.hand, E = H.elbow, W = H.wrist, fa = unit(sub(W, E)), L = len(sub(W, E)), v0 = H.frame.v0, w0 = H.frame.w0;
            const box = (t0, t1, hv, hw) => V.box({ c: add(E, mul(fa, (t0 + t1) / 2)), ax: [fa, v0, w0], h: [(t1 - t0) / 2, hv, hw] });
            return [box(-0.04, 0.45 * L, 0.031, 0.029), box(0.45 * L, 0.76 * L, 0.0275, 0.025)];
        };
        // the bare arm (or its forearm alone) and its hand
        const handArm = (A, foreOnly = false) => {
            const things = typeof A.behind === 'function' ? A.behind() : A.behind ?? [];
            Limb.draw(g, limbOf(A, foreOnly), V.cam, { fill: skinPaint.fill, shade: skinPaint.shade, shadeAt: skinPaint.shadeAt, light: V.dir(LW3), seed: 'lb' + A.i + (foreOnly ? 'f' : ''), behind: things });
            Hand3.draw(g, V.arm({ ...A.hand, bare: 0 }), V.cam, { ...skinPaint, nail: nailAt(V, A.hand, skinPaint.nail), seed: 'hg' + A.i, light: V.dir(LW3), behind: [...things, ...foreBoxes(A)] });
        };
        // A sleeve and the arm out of it. Its inside first (where the camera sees into it, between
        // the rim and the arm), the arm coming out from deep inside it, its outside over the arm;
        // no line of its own where it is sewn to the body (the shirt's outline and its are one), its
        // edge where it hangs in front of the body (drawn after the shirt), the rim over the arm,
        // the seam, the hem's turn-up and stitching, the folds.
        const armWhole = (A, withHand = false) => {
            const Sv = slvOf(A), whole = withHand && A.hand && V, S = sleeveMesh(A), SU = cells(S), sf = faced(S), SF = cells(S, sf);
            // (swung across his chest at us, as in the postcard's twist, o.nearArm: the sleeve and
            // the arm cast a shadow on the shirt under them, so they stand off his chest)
            const across = A.afterTee && front && o.nearArm !== undefined, Mq = across ? mesh(armAt(A), 12, 16, boneC(A, 0.02, A.Lr + 0.018)) : null;
            if (across && shirtU) {
                const d = 0.012 * sc;
                g.save(); g.clip(shirtU, 'nonzero'); g.translate(d * 0.35, d); g.fillStyle = P.css(L(P.mix(P.C(HEX.shirtShade), P.C(Cel.INK), 0.35), -0.5));
                g.fill(SU, 'nonzero'); g.fill(cells(Mq), 'nonzero'); g.restore();
            }
            if (!whole) { if (A.draw && !front) A.draw(g); else if (A.pocket) pocketFore(A); }
            // its outline against what is behind it (not where it is sewn on: the shirt's own goes on there)
            outer([SU], [SU, cells(tee)]);
            // (its inside is seen only through the hem's opening, the ring of its edge on the screen;
            // anywhere else, as through the armhole the body fills, the cloth is its outside)
            paint(SU, lit('shirt'));
            paint(SU, lit('sleeveIn', 0), pathOf(Array.from({ length: 48 }, (_, k) => X(S.f(1, k / 48)))));
            if (whole) handArm(A);
            else {
                const M = mesh(armAt(A), 22, 32, boneC(A, 0.02, A.Lr + 0.018)), MU = cells(M);
                solid([MU], lit('skin'));
                paint(lightK(M, 0.12), skinSh, MU);
            }
            paint(SF, lit('shirt'));
            // (from behind, the sleeve on the light's side keeps its light: its inner half, turned
            // to the body, would be a dark column between his lit back and its lit outside)
            paint(lightK(S, front ? KC - 0.12 : KC + 0.05 - (A.sd * Lo[0] > 0 ? 0.55 : 0), (u, v) => 0.03 * Math.sin(u * 9 + v * 4), 0.02, sf), dim('shirtShade'), SF);
            // hanging in front of the body: its edge there, from under the armpit down
            // (swung across his chest at us, as in the postcard's twist, o.nearArm: its whole edge
            // over the shirt from the shoulder's cap down, the half of it turned to his body in
            // the shirt's shade, so it reads as a tube, and a crease down that inner side)
            // (its edge round the hem's far side, behind the arm coming out at us, is under the arm)
            if (A.afterTee && shirtU) outer([cells(S, (j) => j >= (across ? 3 : freeRow(A)))], across ? [SU, cells(Mq)] : [SU], shirtU);
            if (across) {
                const cc = T(0, 1.2, 0), inw = (j, i) => dot(S.n[j][i], unit(sub(cc, S.p[j][i])));
                paint(field(S, (j, i) => 0.1 - inw(j, i), undefined, 0.02), dim('shirtShade'), SF);
                const jm = Math.round(S.nu * 0.5); let ib = 0;
                for (let i = 0; i < S.nv; i++) if (S.cf[jm][i] && inw(jm, i) > inw(jm, ib)) ib = i;
                const vb = ib / S.nv, va = vb - 0.09 * Math.sign(0.5 - vb || 1);
                for (const r of onLine(S, [[uOfS(A, 0.012), va], [uOfS(A, Sv.hem * 0.45), (va + vb) / 2], [uOfS(A, Sv.hem * 0.8), vb]], 0.02, 8)) line(r.slice(1, -1), 'cz' + A.i, 0.75, INK, [0.3, 0.5]);
            }
            // the hem: its edge where we see it, the turn-up pressed above it and its stitching
            for (const r of onLine(S, [[1, 0], [1, 0.25], [1, 0.5], [1, 0.75], [1, 1]], across ? 0.05 : -0.05, 8)) line(r, 'hm' + A.i, 0.9, INK, [0.1, 0.1]);
            const uOf = (t) => uOfS(A, t);
            const u2 = uOf(Sv.hem - 0.019), u3 = uOf(Sv.hem - 0.012), u4 = uOf(Sv.hem - 0.016), sp = pj(S.f(u3, 0.25))[2];
            for (const r of onLine(S, [[u2, 0], [u2, 0.25], [u2, 0.5], [u2, 0.75], [u2, 1]], 0.05, 8)) line(r.slice(1, -1), 'ht' + A.i, 0.6);
            for (const uu of Sv.rz > 0.3 ? [u3] : [u3, u4]) for (const r of onLine(S, [[uu, 0], [uu, 0.25], [uu, 0.5], [uu, 0.75], [uu, 1]], 0.08, 8)) dashes(r.slice(1, -1), 0.0022 * sp, 0.0013 * sp, stitchT, FW * 0.75, 'hs' + A.i + uu);
            // the armhole's seam: from the top of the shoulder in a curve to the armpit
            const sT = seamT(A);
            if (A.afterTee) { g.save(); g.clip(SU, 'nonzero'); shoSeam(shoSide(A)); g.restore(); }
            for (const r of onLine(S, Array.from({ length: 65 }, (_, k) => [uOf(sT(k / 64)), k / 64]), 0.03, 1)) line(r.slice(1, -1), 'ah' + A.i, 0.7);
            // the folds' crests: the two long ones under the arm, the gathered rings when it is up
            for (const [k, dd] of [[0, 0.6], [1, -0.55]].slice(0, Sv.rz > 0.15 ? 2 : 1)) { const v0 = ((((Sv.ag + dd) / TAU) % 1) + 1) % 1; for (const r of onLine(S, [[uOf(sT(v0) + 0.006), (Sv.ag + dd) / TAU], [uOf(Math.max(sT(v0) + 0.02, 0.4 * Sv.hem)), (Sv.ag + dd * 1.05) / TAU], [uOf(0.87 * Sv.hem), (Sv.ag + dd * 1.12) / TAU]].map(([u, v]) => [u, ((v % 1) + 1) % 1]), 0.05)) line(r, 'sf' + A.i + k, 0.8); }
            if (Sv.rz > 0.3) for (const uu of [uOf(0.42 * Sv.hem)]) for (const r of onLine(S, [-0.9, -0.45, 0, 0.45, 0.9].map((d) => [uu, (((Sv.ag + d) / TAU) % 1 + 1) % 1]), 0.1, 6)) line(r.slice(1, -1), 'sg' + A.i + uu, 0.7, INK, [0.4, 0.4]);
            // the forearm or the hand in front of the sleeve: over it again
            // (the forearm alone, from 6 cm past the elbow to the fingertips: the elbow's own
            // drawing, melted into the upper arm, is kept)
            if (whole) {
                const fm = lerp3(A.E, A.W, 0.6), sc0 = add(A.J, mul(A.ua, Sv.hem * 0.6));
                if (len(sub(eye, fm)) < len(sub(eye, sc0)) - 0.005) {
                    const fa = unit(sub(A.W, A.E)), c0 = X(add(A.E, mul(fa, 0.06))), c1 = X(add(A.E, mul(fa, 0.2))), d = unit([c1[0] - c0[0], c1[1] - c0[1], 0]), nx = [-d[1], d[0]], B = 1e4;
                    g.save(); g.clip(pathOf([[c0[0] + nx[0] * B, c0[1] + nx[1] * B], [c0[0] + nx[0] * B + d[0] * B, c0[1] + nx[1] * B + d[1] * B], [c0[0] - nx[0] * B + d[0] * B, c0[1] - nx[1] * B + d[1] * B], [c0[0] - nx[0] * B, c0[1] - nx[1] * B]]), 'nonzero');
                    handArm(A, true);
                    g.restore();
                }
            }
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
            // (tapering as an arm does: the flexors' swell under the elbow, 1.7 cm across at the wrist;
            // the elbow's point behind where it leaves the upper arm)
            const rOf = (t, c) => tab([[-0.012, 0.012], [0, 0.0205], [0.04, 0.0245], [0.09, 0.0255], [0.16, 0.0235], [0.24, 0.0185], [0.3, 0.0172]], t) * (1 + 0.12 * Math.exp(-(((t - 0.07) / 0.05) ** 2)) * Math.max(0, -c) ** 2);
            const M = mesh((u, v) => { const t = lerp(-0.012, Lf, u); return ringAt(A2, t, rOf(t, Math.cos(v * TAU)))(v); }, 14, 28, (u) => add(A.E, mul(fd, lerp(-0.012, Lf, u))));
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
        // (o.skinShadeAt: the light under which his skin takes its shade, the arms' and the hands' alike;
        // o.frontInk: a hand's outline also where it lies on a thing that hides the rest of it, Hand3's)
        const skinPaint = { fill: lit('skin'), shade: skinSh, nail: P.css(L(P.C('#f9e7e2'), 0.5)), shadeAt: o.skinShadeAt, frontInk: o.frontInk };
        const leftHandDraw = () => { if (leftHand && V && !arms[0].hand) Hand3.draw(g, V.arm(leftHand), V.cam, { ...skinPaint, nail: nailAt(V, leftHand, skinPaint.nail), seed: 'lh', light: V.dir(LW3), behind: [bagBox()] }); };

        // ---------------------------------------------------------------- the trainers
        // White leather low-tops on a cream cupsole, each on its foot as the walk plants, rolls and
        // lifts it (Mob's foot: pitched by a about its heel or its ball, turned out by yaw). In the
        // foot's own frame: s along it from the heel's back (0) to the toe (1), w across from the
        // inner sole edge (−1) over the top (0) to the outer one (+1). The pieces: the outsole (grey
        // rubber, the tread's ticks on its edge), the midsole (cream, its stitching, the toe spring),
        // the upper over the last (the heel counter, the quarters, the eyestay with five eyelets a
        // side and the laces across it, the toe cap with its perforations, a navy heel tab); the
        // shade a cool grey; the jeans' hem stacks over the collar.
        const TR = { L: 0.285, back: -0.017, spring: 0.014 };
        const TRW_L = [[0, 0.036], [0.3, 0.039], [0.5, 0.042], [0.68, 0.049], [0.85, 0.046], [1, 0.034]], TRW_M = [[0, 0.033], [0.3, 0.031], [0.45, 0.029], [0.66, 0.046], [0.85, 0.045], [1, 0.036]];
        const TR_TH = [[0, 0.03], [0.4, 0.026], [0.75, 0.02], [1, 0.019]], TR_H = [[0, 0.083], [0.1, 0.087], [0.2, 0.08], [0.3, 0.09], [0.38, 0.098], [0.5, 0.088], [0.65, 0.071], [0.8, 0.057], [0.92, 0.047], [1, 0.035]];
        const trainer = (i) => {
            const sdI = i ? 1 : -1, ft = K.foot[i], a = ft.a, ty = ft.yaw;
            const d0 = [Math.sin(ty), 0, Math.cos(ty)], d = [d0[0] * Math.cos(a), Math.sin(a), d0[2] * Math.cos(a)], up = [-d0[0] * Math.sin(a), Math.cos(a), -d0[2] * Math.sin(a)], lat = [sdI * Math.cos(ty), 0, -sdI * Math.sin(ty)];
            const O = sub(sub(K.ank[i], mul(d, 0.055)), mul(up, B.ank)), at = (xi, eta, ze) => add(O, add(mul(d, xi), add(mul(lat, eta), mul(up, ze))));
            const xiS = (s) => TR.back + s * TR.L;
            const rnd = (s) => Math.sqrt(Math.max(0, 1 - (1 - Math.min(1, s / 0.11)) ** 2)) * Math.sqrt(Math.max(0, 1 - Math.max(0, (s - 0.84) / 0.16) ** 2));
            const hwL = (s) => tab(TRW_L, s) * rnd(s), hwM = (s) => tab(TRW_M, s) * rnd(s);
            const zb = (s) => TR.spring * smooth(0.7, 1, s) ** 1.4 + 0.004 * (1 - smooth(0, 0.07, s)), zt = (s) => zb(s) + tab(TR_TH, s);
            const ctr = at(xiS(0.5), 0, 0.03), side = (f) => (u, v) => sub(f(u, v), ctr);
            // the sole's wall: round the outline (v: the heel, out along the outer side to the toe,
            // back along the inner), from the ground (u 0) to its top edge (u 1), a little full
            const loop = (v) => { const lt = v < 0.5, q = lt ? v * 2 : 2 - v * 2, s = (1 - Math.cos(Math.PI * q)) / 2; return { s, e: lt ? 1 : -1 }; };
            const soleF = (u, v) => { const { s, e } = loop(v), hw = e > 0 ? hwL(s) : hwM(s); return at(xiS(s), e * (hw + 0.0015 * Math.sin(Math.PI * u)), lerp(zb(s), zt(s), u)); };
            // the upper: s along, v across (w = 2v − 1) over the top, a little in from the sole's edge
            const upF = (u, v) => { const s = u, an = (v * 2 - 1) * (Math.PI / 2), sn = Math.sin(an), cs = Math.cos(an), hw = Math.max(0, (sn > 0 ? hwL(s) : hwM(s)) - 0.0028); return at(xiS(s), sn * hw * (1 - 0.1 * cs ** 3), zt(s) + (tab(TR_H, s) - zt(s)) * cs ** 0.75); };
            const SM = mesh(soleF, 6, 64, null, side(soleF)), UM = mesh(upF, 28, 24, null, side(upF));
            const sp = sc * TR.L, big = sp > 60, huge = sp > 150;
            const wv = (w) => (w + 1) / 2, onUp = (pts, k = 0.05) => onLine(UM, pts.map(([s, w]) => [s, wv(w)]), k);
            // the sole: the outsole's band and the midsole over it, each lit and shaded
            const SU = solid([cells(SM)], lit('midsole'));
            paint(lightK(SM, 0.12), dim('midsoleShade'), SU);
            const OU = cells(SM, (j) => j < 2);
            paint(OU, lit('outsole', 0.2), SU);
            paint(lightK(SM, 0.12, null, 0, (j, i2) => j < 2 && SM.cf[j][i2]), dim('outsoleShade'), OU);
            // (its underside, when the foot lifts it towards us)
            const bot = Array.from({ length: 40 }, (_, k) => SM.f(0, k / 40)), bn = mul(up, -1);
            if (dot(bn, sub(eye, at(xiS(0.5), 0, 0))) > 0.02) { const bp = pathOf(bot.map(X)); solid([bp], dim('outsoleShade')); if (big) for (let k = 1; k < 6; k++) line([X(at(xiS(k / 6), -hwM(k / 6) * 0.8, 0)), X(at(xiS(k / 6 + 0.02), hwL(k / 6) * 0.8, 0))], 'trt' + i + k, 0.6); }
            if (big) {
                for (const r of onLine(SM, Array.from({ length: 33 }, (_, k) => [0.333, k / 32]), 0.04, 3)) line(r, 'tro' + i, 0.7);
                // the midsole's stitching, the tread's ticks on the outsole's edge
                const dOn = Math.max(0.0035 * sc, 2.4), dOff = Math.max(0.0022 * sc, 1.6);
                for (const r of onLine(SM, Array.from({ length: 33 }, (_, k) => [0.68, k / 32]), 0.04, 3)) dashes(r, dOn, dOff, dim('midsoleShade', -0.3), Math.max(FW, Cel.local(g, 1.1)), 'trs' + i);
                if (huge) for (let k = 0; k < 48; k++) { const v = (k + 0.5) / 48; if (SM.front(0.15, v, 0.1)) line([X(SM.f(0.02, v)), X(SM.f(0.3, v))], 'trk' + i + k, 0.45); }
            }
            // the upper
            const UU = solid([cells(UM)], lit('trainer'));
            paint(lightK(UM, 0.1), dim('trainerShade'), UU);
            // the heel tab, navy, on the counter's top at the back
            const tab3 = [];
            for (let k = 0; k <= 8; k++) tab3.push([0.0, lerp(-0.34, 0.34, k / 8)]);
            for (let k = 8; k >= 0; k--) tab3.push([0.07, lerp(-0.22, 0.22, k / 8)]);
            if (UM.front(0.03, 0.5, -0.3)) { g.save(); g.clip(UU, 'nonzero'); Cel.piece(g, { shape: tab3.map(([s, w]) => X(upF(s, wv(w)))), fill: lit('heelTab'), line: fine(0.8), seed: 'trh' + i }); g.restore(); }
            if (!big) return;
            const seam = (pts, seed, m = 0.8) => { for (const r of onUp(pts)) line(r, seed + i, m); };
            // the toe cap, the eyestay (its front's U), the quarters' seams, the heel counter's
            seam([[0.7, -1], [0.75, -0.62], [0.795, 0], [0.75, 0.62], [0.7, 1]], 'trc', 0.85);
            seam([[0.33, -0.46], [0.5, -0.43], [0.63, -0.38], [0.675, 0], [0.63, 0.38], [0.5, 0.43], [0.33, 0.46]], 'tre', 0.8);
            for (const e of [-1, 1]) { seam([[0.33, e * 0.47], [0.3, e * 0.75], [0.31, e * 1]], 'trq' + e, 0.7); seam([[0.06, e * 0.36], [0.13, e * 0.62], [0.2, e * 0.98]], 'trb' + e, 0.75); }
            // the eyelets and the laces across them (lifted off the tongue a little)
            const lift = (s, w, h) => add(upF(s, wv(w)), mul(up, h));
            const EY = [0.37, 0.43, 0.49, 0.55, 0.61];
            EY.forEach((s, k) => {
                if (!UM.front(s, 0.5, 0.05)) return;
                const s2 = s + (k % 2 ? -0.008 : 0.008), bar = [[s - 0.009, -0.31], [s2 - 0.009, 0.31], [s2 + 0.009, 0.31], [s + 0.009, -0.31]].map(([a2, w]) => X(lift(a2, w, 0.0035)));
                Cel.piece(g, { shape: bar, fill: lit('lace'), line: fine(0.7), seed: 'trl' + i + k, shade: [[[bar[0], bar[1], lerp2(bar[1], bar[2], 0.45), lerp2(bar[0], bar[3], 0.45)], dim('trainerShade')]] });
                for (const e of [-1, 1]) if (UM.front(s, wv(e * 0.36), 0.05)) { const c = X(upF(s, wv(e * 0.36))), rr = Math.max(Cel.local(g, 1.1), 0.0028 * sc); Cel.piece(g, { shape: Array.from({ length: 8 }, (_, q) => [c[0] + rr * Math.cos((q / 8) * TAU), c[1] + rr * 0.8 * Math.sin((q / 8) * TAU)]), fill: dim('trainerShade', -0.6), line: fine(0.5), seed: 'trey' + i + k + e }); }
            });
            // the toe cap's perforations, in rows
            if (huge) for (const [s, ws] of [[0.85, [-0.5, -0.25, 0, 0.25, 0.5]], [0.9, [-0.38, -0.13, 0.13, 0.38]], [0.945, [-0.25, 0, 0.25]]]) for (const w of ws) { if (!UM.front(s, wv(w), 0.1)) continue; const c = X(upF(s, wv(w))), rr = Math.max(Cel.local(g, 0.8), 0.0014 * sc); Cel.fill(g, Array.from({ length: 6 }, (_, q) => [c[0] + rr * Math.cos((q / 6) * TAU), c[1] + rr * Math.sin((q / 6) * TAU)]), dim('trainerShade', -0.4)); }
        };
        const lerp2 = (a2, b2, u) => [lerp(a2[0], b2[0], u), lerp(a2[1], b2[1], u)];

        // ---------------------------------------------------------------- the jeans
        // a leg: a tube down the thigh and the shin (the bend at the knee eased), room in the denim
        // (the hem 2 cm past the ankle, so it breaks over the trainer's collar)
        const HEM_PAST = 0.02;
        const legAt = (i) => {
            const H = K.hip[i], Kn = K.knee[i], An = K.ank[i], l1 = len(sub(Kn, H)), l2 = len(sub(An, Kn)), Lt = l1 + l2 + 0.06 + HEM_PAST, sd = i ? 1 : -1;
            const along = (t) => { const tt = t - 0.06; if (tt < l1) return add(H, mul(unit(sub(Kn, H)), tt)); return add(Kn, mul(unit(sub(An, Kn)), tt - l1)); };
            const dirAt = (t) => unit(sub(along(Math.min(Lt, t + 0.04)), along(Math.max(0, t - 0.04))));
            const f = (u, v) => {
                const t = u * Lt, c = along(t), d = dirAt(t), e1 = perp([sd, 0, 0], d), e2 = cross(d, e1), a = v * TAU;
                // (not a tube: full at the seat, tapering to the knee, the calf a little fuller, the
                // hem a little wider again where it breaks on the shoe; wider across than deep at the
                // thigh)
                const r = tab([[0, 0.091], [0.12, 0.088], [0.28, 0.078], [0.44, 0.0675], [0.54, 0.061], [0.64, 0.0625], [0.76, 0.064], [0.9, 0.0615], [0.96, 0.066], [1, 0.07]], u), wx = 1 + 0.06 * (1 - smooth(0, 0.5, u));
                return add(c, add(mul(e1, r * Math.cos(a) * wx), mul(e2, r * Math.sin(a))));
            };
            return { f, c: (u) => along(u * Lt), Lt, l1 };
        };
        const jeans = () => {
            const legs = [0, 1].map((i) => { const Lg = legAt(i); return { i, Lg, M: mesh(Lg.f, 30, 36, Lg.c), d: pj(K.knee[i])[2] }; });
            const order = legs[0].d < legs[1].d ? [legs[0], legs[1]] : [legs[1], legs[0]];     // far (smaller) first
            const SU = cells(seat), LU = order.map((l) => cells(l.M));
            // (the far trainer under everything; the near one over the far leg, under its own hem)
            if (o.shoes !== false) trainer(order[0].i);
            solid([SU, ...LU], null);
            // (as the hip close-up paints them: the lit denim flat, and the shade one hard-edged cel
            // shape a tone down, its edge straight down each leg's side away from the light with a few
            // sharp teeth where the cloth folds; on the seat the round of each buttock; no fades, no
            // soft patches)
            const jn = jLit('jeans'), jd = jDim('jeansShade');
            const teeth = (u, i) => { const f = (u * 5.3 + i * 0.41) % 1; return 0.13 * Math.max(0, 1 - Math.abs(f - 0.5) / 0.06) ** 1.5 - 0.02 * Math.sin(u * 3.1 + i); };
            order.forEach((l, k) => {
                if (k && o.shoes !== false) trainer(l.i);
                if (k) solid([LU[k]], null);
                paint(LU[k], jn);
                paint(lightK(l.M, 0.08, (u) => teeth(u, l.i)), jd, LU[k]);
            });
            paint(SU, jn);
            paint(lightK(seat, 0.06), jd, SU);
            order.forEach((l, k) => twill(LU[k], l.M));
            // the walkman's shadow on his hip (it stands off it a little; the light carries it over)
            if (wm) paint(pathOf(castX(wm.box, 0.018)), jd, SU);
            twill(SU, seat);
            // the seat seam, the yoke's V, the back pockets, the fold under each buttock
            const seamLine = (pts, seed, m = 1.0) => { for (const r of onLine(seat, pts.map(([y, px]) => sv(y, px)), 0.02)) line(r, seed, m); };
            // (the genre's stitching: a dashed thread of the gold, heavier than a real thread, and
            // never under 3 px a dash, or at a small size it melts into the seam's line)
            const spJ = pj(K.pel)[2], dOn = Math.max(0.0024 * spJ, 3), dOff = Math.max(0.0013 * spJ, 2), dW = Math.max(FW * 1.15, Cel.local(g, 1.3));
            const stitch = (pts, seed, out = 0) => { for (const r of onLine(seat, pts.map(([y, px]) => sv(y, px + out)), 0.04)) dashes(r, dOn, dOff, stitchJ, dW, seed); };
            seamLine([[0.955, 0.0], [0.9, 0.0], [0.85, 0.001], [0.808, 0.0]], 'jss', 1.05);
            seamLine([[0.932, -0.15], [0.912, -0.08], [0.896, 0.0], [0.912, 0.08], [0.932, 0.15]], 'jy', 1.05);
            for (const d of [0.004, 0.0075]) { stitch([[0.932 - d, -0.15], [0.912 - d, -0.08], [0.896 - d, 0.0], [0.912 - d, 0.08], [0.932 - d, 0.15]], 'jys' + d); stitch([[0.888, d], [0.85, d], [0.812, d]], 'jsst' + d); }
            for (const sd of [-1, 1]) {
                const pk = [[0.889, 0.03], [0.894, 0.08], [0.9, 0.133], [0.84, 0.131], [0.802, 0.126], [0.788, 0.08], [0.8, 0.035], [0.84, 0.031], [0.889, 0.03]].map(([y, px]) => [y, sd * px]);
                seamLine(pk, 'pk' + sd, 1.1);
                seamLine([[0.875, sd * 0.032], [0.88, sd * 0.08], [0.886, sd * 0.132]], 'ph' + sd, 0.85);
                // (double rows, far enough apart to stay two lines at this size)
                const gp = Math.max(0.0042, 2.6 / spJ);
                for (const [d, e] of [[0, 'a'], [gp, 'b']]) {
                    stitch([[0.872, sd * (0.036 + d)], [0.842, sd * (0.035 + d)], [0.806 + d * 0.6, sd * (0.038 + d)], [0.795 + d, sd * 0.08], [0.807 + d * 0.6, sd * (0.121 - d)], [0.842, sd * (0.126 - d)], [0.881, sd * (0.127 - d)]], 'pks' + sd + e);
                    stitch([[0.8785 + d * 0.9, sd * 0.034], [0.8835 + d * 0.9, sd * 0.08], [0.8895 + d * 0.9, sd * 0.13]], 'pkh' + sd + e);
                }
                // (the arcuate's two rows only where they stay two; small, one row, a step finer)
                for (const d of spJ > 700 ? [0, 0.006] : [0.003]) stitch([[0.856 - d, sd * 0.042], [0.845 - d, sd * 0.06], [0.853 - d, sd * 0.08], [0.845 - d, sd * 0.1], [0.858 - d, sd * 0.119]], 'pka' + sd + d);
                seamLine([[0.812, sd * 0.012], [0.806, sd * 0.05], [0.802, sd * 0.09], [0.806, sd * 0.12]], 'gf' + sd, 0.9);
                // the rivets at the pocket's top corners (copper, a spark of light on each)
                for (const px of [0.033, 0.131]) { const q = seat.f(...sv(px > 0.1 ? 0.897 : 0.886, sd * px)); if (!seat.front(...sv(0.89, sd * px), 0.05)) continue; const c = X(q), rr = Math.max(Cel.local(g, 1.6), 0.0022 * spJ); Cel.piece(g, { shape: Array.from({ length: 10 }, (_, k) => [c[0] + rr * Math.cos((k / 10) * TAU), c[1] + rr * Math.sin((k / 10) * TAU)]), fill: lit('rivet'), line: fine(0.6), seed: 'rv' + sd + px }); }
            }
            // Each leg from behind, as the genre draws jeans: the outer seam with its stitching; under
            // the seat the curved crease of each buttock with the seat's round in shade over it; the
            // inner thigh in shade from the crotch down (the other leg is beside it); behind the knee
            // three folds, each an ink crest with a hard wedge of shade under it; the hem stacking on
            // the shoe. (Places on a leg: u down it, v round it; which v is its back, its inside,
            // worked out from the mesh itself.)
            const jSh = jDim('jeansShade'), allJ = new Path2D(); allJ.addPath(SU); LU.forEach((p2) => allJ.addPath(p2));
            const dense = (pts, k = 5) => { const out = []; for (let a = 0; a < pts.length - 1; a++) for (let b = 0; b < k; b++) out.push([lerp(pts[a][0], pts[a + 1][0], b / k), lerp(pts[a][1], pts[a + 1][1], b / k)]); out.push(pts[pts.length - 1]); return out; };
            const legFold = (M, crest, wMax, prof, clip, seed, m = 0.8, taper = [0.3, 0.4], col = jSh) => {
                const P2 = dense(crest), n = P2.length - 1, mid = P2[n >> 1];
                if (!M.front(mid[0], mid[1], 0.05)) return;
                if (wMax) { const A2 = P2.map(([u, v]) => X(M.f(u, v))), B2 = P2.map(([u, v], j) => X(M.f(u + wMax * prof(j / n), v))); paint(pathOf([...A2, ...B2.reverse()]), col, clip); }
                for (const r of onLine(M, P2, 0.05, 1)) line(r, seed, m, INK, taper);
            };
            for (const [k, l] of order.entries()) {
                const M = l.M, f = l.Lg.f, vb = f(0.5, 0.25)[2] < f(0.5, 0.75)[2] ? 0.25 : 0.75, vi = Math.abs(f(0.5, 0)[0]) < Math.abs(f(0.5, 0.5)[0]) ? 0 : 0.5, vo = vi ? 0 : 0.5;
                const si = sg(((vi - vb + 1.5) % 1) - 0.5), uk = (l.Lg.l1 + 0.06) / l.Lg.Lt;
                const uAt = (y) => { let lo = 0, hi = 1; for (let s2 = 0; s2 < 22; s2++) { const m2 = (lo + hi) / 2; if (l.Lg.c(m2)[1] > y) lo = m2; else hi = m2; } return (lo + hi) / 2; };
                // the outer seam and its stitching, a little round towards the back
                const vs = vo - si * 0.03;
                for (const r of onLine(M, [[0.16, vs], [0.4, vs], [0.7, vs], [0.97, vs]], 0.05)) line(r, 'jm' + l.i, 0.85);
                for (const r of onLine(M, [[0.17, vs - si * 0.018], [0.5, vs - si * 0.018], [0.95, vs - si * 0.018]], 0.05)) dashes(r, dOn, dOff, stitchJ, dW, 'jms' + l.i);
                // the inner thigh in shade, widest at the crotch, gone by the knee
                const uc = uAt(0.772), IN1 = [], IN2 = [];
                for (let j = 0; j <= 16; j++) { const u = lerp(uc, uk + 0.02, j / 16), w = 0.1 * Math.min(1, j / 2.5) ** 0.6 * (1 - j / 16) ** 0.8 + 0.01 * Math.sin(j * 1.7) * (1 - j / 16); IN1.push(X(f(u, vi))); IN2.push(X(f(u, vi - si * Math.max(0, w)))); }
                paint(pathOf([...IN1, ...IN2.reverse()]), jSh, LU[k]);
                // the buttock's crease: a smile under the seat, its round in shade over it
                const u0 = uAt(0.788);
                legFold(M, [[u0 + 0.004, vb + si * 0.17], [u0 + 0.011, vb + si * 0.06], [u0 + 0.006, vb - si * 0.05], [u0 - 0.012, vb - si * 0.13]], -0.016, (s2) => Math.sin(Math.PI * s2) ** 0.7, allJ, 'jg' + l.i, 0.9);
                // behind the knee: three folds, a hard wedge of shade under each
                for (const [du, a0, a1, dip] of [[-0.04, 0.11, -0.12, 0.008], [-0.008, 0.14, -0.1, 0.014], [0.03, 0.08, -0.09, 0.009]]) legFold(M, [[uk + du, vb + si * a0], [uk + du + dip, vb + si * (a0 + a1) * 0.4], [uk + du + 0.002, vb + si * a1]], 0.016, (s2) => Math.sin(Math.PI * s2) ** 0.75, LU[k], 'jk' + l.i + du, 0.8);
                // the hem stacking on the shoe: short folds
                for (const [u0h, w, ph] of [[0.93, 0.14, 0], [0.955, 0.1, 0.3], [0.975, 0.12, 0.6]]) for (const r of onLine(M, [[u0h, ph - w], [u0h - 0.008, ph], [u0h, ph + w]].map(([u, v]) => [u, ((v % 1) + 1) % 1]), 0.05)) line(r, 'jh' + l.i + u0h, 0.7);
            }
        };
        const twill = (clip, M) => {
            const R = Motion.rng('rft'), col = jPaint('jeansLight', 0.5);
            g.save(); g.clip(clip, 'nonzero'); g.lineCap = 'round'; g.strokeStyle = col; g.globalAlpha = 0.3; g.lineWidth = Cel.local(g, 0.8);
            g.beginPath();
            for (let k = 0; k < 260; k++) { const u = R() * 0.95, v = R(); if (!M.front(u, v, 0.05)) continue; const a = X(M.f(u, v)), b = X(M.f(Math.min(1, u + 0.03), v + 0.006)); g.moveTo(a[0], a[1]); g.lineTo(lerp(a[0], b[0], 0.5), lerp(a[1], b[1], 0.5)); }
            g.stroke(); g.restore();
        };
        // The back pocket round the hand in it. Under the hand (before it): the mouth pulled open,
        // a dark slit between its hem and the seat either side of the wrist, and the denim pulled
        // into creases from the pocket's corners towards the fingers. Over it (after): the hem band
        // stretched across the fingers, lifted off the seat by their thickness, with its edge in
        // ink and its double stitching; under it the fingers' shapes through the panel (an ink
        // crease between each two, the shade on each one's side away from the light) down to the
        // tips, where the panel goes back to the seat in a crease.
        const pocketBits = (A) => {
            const H = A.hand, PH = A.pocketBack, sz = H.size ?? 1, loc = Hand3.local(H.pose, sz);
            const fingers = ['index', 'middle', 'ring', 'little'].map((f) => ({ k: own(Hand3.onHand(H, Hand3.FINGERS[f].at.map((q) => q * sz))), t: own(Hand3.onHand(H, loc.tips[f].at)) }));
            // (where a point of the hand is on the seat: its height and how far across)
            const onS = (p) => [p[1], (() => { const A2 = axis(p[1]), c = Math.cos(A2.yaw), s2 = Math.sin(A2.yaw); return (p[0] - A2.x) * c + (p[2] - A2.z) * s2; })()];
            const xs = fingers.map((f) => onS(f.k)[1]), x0 = Math.min(...xs) - 0.012, x1 = Math.max(...xs) + 0.012, xc = (x0 + x1) / 2, hw = (x1 - x0) / 2;
            const bow = (px) => 0.017 * Math.max(0, 1 - Math.abs((px - xc) / (hw + 0.012)) ** 2.2) ** 0.7;
            const hemY = (px) => lerp(PKT.in[0], PKT.out[0], (px - PKT.in[1]) / (PKT.out[1] - PKT.in[1]));
            const xsA = Array.from({ length: 25 }, (_, k) => lerp(PKT.in[1], PKT.out[1], k / 24));
            const at = (y, px, out) => X(onSeat(y, px, out));
            const away = -sg(Lo[0] || -1);          // the side of a bulge turned from the light (+1: his right)
            return { fingers, onS, xc, hw, bow, hemY, xsA, at, away };
        };
        const pocketUnder = (A) => {
            const B2 = pocketBits(A), { bow, hemY, xsA, at } = B2;
            // the slit: the hem lifted (bow) over the seat's own line a little higher
            const top = xsA.map((px) => at(hemY(px) + 0.0045 * bow(px) / 0.017, px, 0)), low = xsA.map((px) => at(hemY(px), px, bow(px)));
            Cel.fill(g, [...top, ...low.reverse()], jPaint('jeansIn', -0.8));
        };
        const pocketOver = (A) => {
            const B2 = pocketBits(A), { bow, hemY, xsA, at, fingers, onS, away } = B2, jn = jLit('jeans'), sh = jDim('jeansShade');
            // the fingers through the panel: where it leaves the hem band it lies over them, a short
            // crease down between each two, with a sliver of shade on its side away from the light
            const yb = (px) => hemY(px) - 0.0135, F2 = fingers.map((f) => ({ k: onS(f.k), t: onS(f.t) })).sort((a, b) => a.k[1] - b.k[1]);
            for (let k = 0; k < F2.length - 1; k++) {
                const a2 = F2[k], b2 = F2[k + 1], dir = (q) => [q.t[0] - q.k[0], q.t[1] - q.k[1]], d = [(dir(a2)[0] + dir(b2)[0]) / 2, (dir(a2)[1] + dir(b2)[1]) / 2], dl = Math.hypot(...d);
                const x0 = (a2.k[1] + b2.k[1]) / 2, y0 = yb(x0) - 0.001, L2 = 0.022 - 0.004 * Math.abs(k - 1), pts = [0, 0.5, 1].map((q) => [y0 + (d[0] / dl) * L2 * q, x0 + (d[1] / dl) * L2 * q]);
                paint(pathOf([...pts.map(([y, px]) => at(y, px, 0.008)), ...pts.slice().reverse().map(([y, px], j) => at(y, px + away * 0.0032 * Math.sin((Math.PI * (2 - j)) / 2.4) ** 0.6, 0.008))]), sh);
                line(pts.map(([y, px]) => at(y, px, 0.008)), 'pf' + k, 0.6, INK, [0.1, 0.7]);
            }
            // the hem band stretched across the hand: denim, its shade under the fold, its edges, its stitching
            const hb = xsA.map((px) => at(hemY(px), px, bow(px))), lb = xsA.map((px) => at(yb(px), px, bow(px) * 0.7));
            Cel.fill(g, [...hb, ...lb.slice().reverse()], jn);
            Cel.fill(g, [...xsA.map((px) => at(hemY(px) - 0.0035, px, bow(px) * 0.95)), ...lb.slice().reverse()], P.css(P.mix(jC('jeans', 0.3), jC('jeansShade', -0.5), 0.4)));
            line(hb, 'phb', 1.1, INK, [0.05, 0.05]);
            line(lb, 'phl', 0.8, INK, [0.1, 0.1]);
            const spJ = pj(K.pel)[2], dOn = Math.max(0.0024 * spJ, 3), dOff = Math.max(0.0013 * spJ, 2), dW = Math.max(FW * 1.15, Cel.local(g, 1.3)), gap = Math.max(0.0042, 2.6 / spJ);
            for (const d of [0.0032, 0.0032 + gap]) dashes(xsA.map((px) => at(hemY(px) - Math.min(d, 0.012), px, bow(px) * 0.9)), dOn, dOff, stitchJ, dW, 'phs' + d);
            // the band pulled taut over the knuckles: a crease either side, from its corner in
            for (const [px0, px1, seed] of [[PKT.in[1] - 0.006, B2.xc + B2.hw + 0.002, 'pb1'], [PKT.out[1] + 0.007, B2.xc - B2.hw - 0.002, 'pb2']]) line([at(hemY(px0) - 0.009, px0, bow(px0)), at(hemY(px1) - 0.004, px1, bow(px1) * 0.95)], seed, 0.55, INK, [0.6, 0.2]);
            // the rivets at its ends, on it again
            for (const px of [PKT.in[1] - 0.003, PKT.out[1] + 0.002]) { const c = at(hemY(px) - 0.0035, px, 0.001), rr = Math.max(Cel.local(g, 1.6), 0.0022 * spJ); Cel.piece(g, { shape: Array.from({ length: 10 }, (_, k) => [c[0] + rr * Math.cos((k / 10) * TAU), c[1] + rr * Math.sin((k / 10) * TAU)]), fill: lit('rivet'), line: fine(0.6), seed: 'prv' + px }); }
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
                Cel.piece(g, { shape: [lq(-0.0065, 0.964), lq(0.0065, 0.964), lq(0.0065, 0.92), lq(-0.0065, 0.92)], fill: jLit('jeans'), line: fine(1.05), seed: 'lp' + px, shade: [[[lq(0.002, 0.97), lq(0.012, 0.97), lq(0.012, 0.91), lq(0.002, 0.91)], jDim('jeansShade')]] });
                for (const yy of [0.923, 0.9255]) Cel.line(g, [lq(-0.0048, yy), lq(0.0048, yy)], { w: FW * 1.1, color: stitchJ, taper: [0, 0], tip: 1, press: 0, seed: 'lb' + px + yy });
            }
        };

        // ---------------------------------------------------------------- the walkman (cast/walkman.js)
        // On the belt at the same place round his hip as in the PLAY close-up: its back's top on
        // the belt's face, its foot against the hip below; seen through this camera.
        let wm = null;
        if (typeof Walkman !== 'undefined' && o.walkman !== false) {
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
        const hemV = hemOf;
        const seesL = (p, n, k = 0) => dot(rot(n), unit(sub(eye, at(p)))) > k;
        const ltL = (n) => dot(rot(n), Lo);
        const XH = (p) => X(at(p));
        // the neck: from inside the collar up into the skull, leaning from the shoulders to the head
        const neckAt = (u, v) => { const c = lerp3(NB, NT, u), a = v * TAU, yaw = lerp(K.yawC, K.yawC * 0.4 + hy, u), rx = tab([[0, 0.057], [0.22, 0.05], [0.45, 0.045], [0.7, 0.042], [1, 0.04]], u), rz = tab([[0, 0.048], [0.25, 0.045], [0.5, 0.042], [1, 0.04]], u), lx = rx * Math.sin(a), lz = -rz * Math.cos(a); return add(c, [lx * Math.cos(yaw) - lz * Math.sin(yaw), 0, lx * Math.sin(yaw) + lz * Math.cos(yaw)]); };
        const neckM = mesh(neckAt, 16, 40, (u) => lerp3(NB, NT, u));
        // a clump: walked over the egg from its root along its heading, turning as it goes; past the
        // hem it leaves the head and falls (a little out from it); lifted off the hair under it by
        // its layer and towards its tip; its edges a leaf's (narrow at the root, widest a third of
        // the way, a point at the tip); the walk swings its tip
        const eggNp = (q) => unit([(q[0] - HAIR.c[0]) / HAIR.a ** 2, (q[1] - HAIR.c[1]) / HAIR.b ** 2, (q[2] - HAIR.c[2]) / HAIR.d ** 2]);
        const eggProj = (p) => { const d = sub(p, HAIR.c), m = Math.hypot(d[0] / HAIR.a, d[1] / HAIR.b, d[2] / HAIR.d) || 1; return add(HAIR.c, mul(d, 1 / m)); };
        const thv = (q) => { const d = sub(q, HAIR.c); return [Math.atan2(d[0] / HAIR.a, -d[2] / HAIR.d), Math.asin(clamp(d[1] / HAIR.b, -1, 1))]; };
        const turnAbout = (v, ax, a) => { const c = Math.cos(a), sn = Math.sin(a); return add(add(mul(v, c), mul(cross(ax, v), sn)), mul(ax, dot(ax, v) * (1 - c))); };
        const leaf = (s) => Math.sin((Math.PI / 2) * Math.min(1, 0.12 + s / 0.32)) ** 0.8 * (1 - s ** 1.8) ** 0.8;
        const clumpOf = (Cl, idx) => {
            const [th0, v0, hd0, Ln, hang, w, lift, tw, layer] = Cl, n = 16;
            const root = th0 === 'w' ? egg(HAIR, WHORL[0], WHORL[1]) : egg(HAIR, th0, v0), hd = th0 === 'w' ? v0 : hd0;
            let p = root, nn = eggNp(p), off = false, left = Ln + hang;
            const dn = perp([0, -1, 0.0001], nn), sd = cross(dn, nn);
            let d = unit(add(mul(dn, Math.cos(hd)), mul(sd, Math.sin(hd))));
            const Cm = [], Nm = [], ds = (Ln + hang) / n;
            for (let k = 0; k <= n; k++) {
                Cm.push(p); Nm.push(nn);
                if (k === n) break;
                let q = add(p, mul(d, ds));
                if (!off) { const [tq, vq] = thv(q); if (vq < hemOf(tq) + 0.03 || left < hang) off = true; }
                if (!off) { q = eggProj(q); const n2 = eggNp(q); d = turnAbout(unit(perp(sub(q, p), n2)), n2, tw / n); nn = n2; }
                else d = unit(add(d, mul(unit(add([0, -1, 0], mul(nn, 0.35))), 0.3)));
                p = q; left -= ds;
            }
            const C = Cm.map((q, k) => { const s = k / n; return add(add(q, mul(Nm[k], 0.0025 + 0.0022 * layer + lift * s * s)), [lagX * s * s, lagY * s * s, 0]); });
            const E0 = [], E1 = [];
            for (let k = 0; k <= n; k++) {
                const s = k / n, dir = unit(sub(C[Math.min(n, k + 1)], C[Math.max(0, k - 1)])), ac = unit(cross(Nm[k], dir)), ww = w * leaf(s);
                E0.push(add(C[k], mul(ac, ww))); E1.push(add(C[k], mul(ac, -ww)));
            }
            const m = n >> 1, nM = Nm[Math.round(n * 0.4)], acM = unit(cross(nM, unit(sub(C[m + 2], C[m - 2]))));
            const poly = [XH(E0[0]), ...E0.slice(1, n).map(XH), XH(C[n]), ...E1.slice(1, n).reverse().map(XH), XH(E1[0])];
            const away = ltL(acM) < 0 ? 0 : 1;
            const half = [...(away ? E1 : E0).map(XH), ...C.slice().reverse().map(XH)];
            return { idx, layer, C, Nm, E: [E0, E1], poly, half, away, th: th0 === 'w' ? WHORL[0] : th0, face: dot(rot(nM), unit(sub(eye, at(C[m])))), lt: ltL(nM), depth: pj(at(C[m]))[2] };
        };
        const clumps = CLUMPS.map(clumpOf);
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
        // the hair: the cap (the under-layer's dark between the clumps) and the clumps, one outline
        // round all of them; layer by layer, far to near in each, every clump whole: its tone (lit,
        // or the hair's darker one when it turns from the light), the half of it away from the
        // light in the darker one, its piece of the light's broken band across the back of the head,
        // its edges in the hair's line from a third of the way to the tip (where it lies over the
        // next); the cowlick at the crown
        // (over the nape the under-layer stops higher than the locks: their points hang over the skin
        // with the nape showing between them)
        const capHem = (th) => hemV(th) + 0.13 * smooth(1.5, 0.3, Math.abs(Math.atan2(Math.sin(th), Math.cos(th))));
        const cap = mesh((u, t) => { const th = -Math.PI + TAU * t, v = lerp(capHem(th), Math.PI / 2 - 0.002, u); return at(egg(HAIR, th, v)); }, 16, 56, () => at(HAIR.c));
        const hair = () => {
            const vis = clumps.filter((l) => l.face > -0.4), capU = cells(cap);
            const lockU = new Path2D(); for (const l of vis) wound(lockU, l.poly.map((p) => [p[0], p[1]]));
            const all = solid([capU, lockU], null);
            const H = { base: lit('hair', 0.1), dark: lit('hairDark', 0), light: lit('hairLight', 0.45), hl: lit('hairLine', 0) };
            paint(capU, H.dark);
            for (const layer of [0, 1, 2]) {
                for (const l of vis.filter((c) => c.layer === layer).sort((a, b) => a.depth - b.depth)) {
                    const shade = l.lt < -0.2;
                    Cel.fill(g, l.poly, shade ? H.dark : H.base);
                    if (!shade && l.lt < 0.6) Cel.fill(g, l.half, H.dark);
                    // the shine, as the front view's: where a lit clump of the crown or the back crosses
                    // the band of light round the back of the head, a blue-grey needle along it on its
                    // lit side, pointed at both ends; each clump its own, so the band is a ring of
                    // separate needles following the locks
                    if (layer >= 1) {
                        const ks = [], n1 = l.C.length - 1, j1 = 0.05 * Math.sin(l.idx * 3.1), j2 = 0.05 * Math.sin(l.idx * 1.7 + 1);
                        for (let k = 2; k < n1 - 2; k++) { const [, vq] = thv(l.C[k]), inBand = layer === 2 ? k > n1 * (0.3 + j1) && k < n1 * (0.74 + j2) : vq > 0.2 + j1 && vq < 0.62 + j2; if (inBand && ltL(l.Nm[k]) > -0.55 && seesL(l.C[k], l.Nm[k], 0.0)) ks.push(k); else if (ks.length) break; }
                        if (ks.length >= 3) {
                            const k0 = ks[0], k1 = ks[ks.length - 1], E = l.E[1 - l.away], e0 = [], e1 = [], wd = layer === 2 ? 0.3 : 0.24;
                            for (let k = k0; k <= k1; k++) { const u = (k - k0) / (k1 - k0), wv = Math.sin(Math.PI * u) ** 0.9; e0.push(XH(lerp3(l.C[k], E[k], 0.52 - wd * wv))); e1.push(XH(lerp3(l.C[k], E[k], 0.52 + wd * wv))); }
                            Cel.fill(g, [...e0, ...e1.reverse()], H.light);
                        }
                    }
                    for (const E of l.E) { const run = []; for (let k = Math.round(l.C.length * 0.3); k < l.C.length - 1; k++) run.push(XH(E[k])); run.push(XH(l.C[l.C.length - 1])); line(run, 'hl' + l.idx + run.length, 0.95, H.hl, [0.35, 0.05]); }
                }
            }
            // the cowlick at the crown: two thin tips standing up and back
            for (const [dt, ln, w, bk] of [[0.0, 0.03, 0.009, 0.022], [0.2, 0.021, 0.0068, 0.012], [-0.16, 0.016, 0.0055, 0.008]]) {
                const t0 = WHORL[0] + 0.15 + dt, r0 = egg(HAIR, t0, 1.2), up = eggN(HAIR, t0, 1.2), e0 = [], e1 = [];
                if (!seesL(r0, up, -0.3)) continue;
                for (let k = 0; k < 6; k++) { const s2 = k / 6, p = add(add(r0, mul(up, ln * s2)), [0, 0, -(bk * s2 * s2 + 0.01 * s2)]), ww = w * (1 - s2); e0.push(XH(add(p, [ww, 0, 0]))); e1.push(XH(add(p, [-ww, 0, 0]))); }
                const c = [...e0, XH(add(add(r0, mul(up, ln)), [0, 0, -(bk + 0.01)])), ...e1.reverse()];
                Cel.line(g, c, { closed: true, w: LW * 2, color: INK, seed: 'cw' + dt });
                Cel.fill(g, c, H.base);
            }
        };
        // the hair's shadow on the nape: its lower edge column by column, carried down the neck along
        // the light and eased (a shadow is softer in shape than the locks that throw it)
        const napeShadow = () => {
            const polys = clumps.filter((l) => l.face > -0.4 && Math.abs(l.th) < 1.8).map((l) => l.poly);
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
            g.save(); g.clip(overCollar(), 'nonzero'); g.clip(underCollar(), 'evenodd');
            solid([NU], lit('skin'));
            paint(lightK(neckM, 0.15), skinSh, NU);
            if (front) paint(jawShadow(), skinSh, NU);
            else paint(pathOf(napeShadow()), skinSh, NU);
            // the collar's shadow on the neck over it (the ring stands off the skin)
            paint(beyond(nearArc((v) => add(collarAt(1, v), [0, 0.007 + 0.002 * Math.sin(v * 17), 0])), false), skinSh, NU);
            // the nape's groove between the cords
            if (!front) for (const r of onLine(neckM, [[0.32, 0], [0.45, 0.003], [0.6, 0]], 0.1)) line(r, 'ng', 0.7, P.css(L(P.C(HEX.skin), -1.2)));
            g.restore();
        };

        // ---------------------------------------------------------------- the headphones, drawn
        // The band: a ribbon of steel 11 mm wide, in runs: what the head, the neck or the chest hides
        // (drawn before them) and what is in front (after them); the face of it we see lit, or its
        // inside in shade, the half away from the light darker, a glint along the lit half.
        // (the model sheet's: a strip of spring steel 4.5 mm wide; at each end the slider's housing it
        // runs into, a block of the shells' plastic on the cup's hinge, and the notches the slider
        // clicks along, ticks across the steel; round his neck its shadow on the collar and his back)
        const SLIDE = 0.024;
        const bandPart = (vis) => {
            if (o.phones === false) return;
            // (its ends go with their cups; between, what the neck, the head or the chest hides)
            const PT = band.pts, Nb = band.Nb, hid = PT.map((q, k) => { const end = Math.min(band.arc[k], band.arc[PT.length - 1] - band.arc[k]) < SLIDE + 0.012, C = cupsF[band.arc[k] < band.arc[PT.length - 1] / 2 ? 0 : 1]; return end && hpK < 0.5 ? cupHid(C) : (end && farBehind(C)) || hidden(q.p, CHESTB); }), runs = [];
            const arcL = [0]; for (let k = 1; k < PT.length; k++) arcL.push(arcL[k - 1] + len(sub(PT[k].p, PT[k - 1].p)));
            const Lt = arcL[arcL.length - 1], inSlide = (k) => arcL[k] < SLIDE - 0.004 || Lt - arcL[k] < SLIDE - 0.004;
            let run = [];
            for (let k = 0; k < PT.length; k++) { if (!hid[k] === vis && !inSlide(k)) run.push(k); else if (run.length) { runs.push(run); run = []; } }
            if (run.length) runs.push(run);
            const sdw = dot(Nb, Lo) > 0 ? -1 : 1, corner = (pts) => pts.map((q, k) => (k === 0 || k === pts.length - 1 ? [q[0], q[1], 1] : q));
            // its shadow where it lies on him (round his neck), carried along the light
            if (vis && hpK < 0.35 && shirtU) {
                g.save(); g.clip(shirtU, 'nonzero');
                for (const r of runs) if (r.length > 1) Cel.line(g, r.map((k) => X(sub(PT[k].p, mul(Lo, 0.008)))), { w: Cel.local(g, 1) * BW * 2.4 * pj(PT[r[0]].p)[2], color: dim('shirtShade', -0.2), taper: [0.2, 0.2], tip: 0.5, press: 0, seed: 'hbs' + r[0] });
                g.restore();
            }
            for (const r of runs) {
                if (r.length < 2) continue;
                const at2 = (k, m) => X(add(PT[k].p, mul(Nb, m * BW))), mid = PT[r[r.length >> 1]], outer = dot(mid.nr, sub(eye, mid.p)) > 0;
                const top = r.map((k) => at2(k, 1)), bot = r.map((k) => at2(k, -1)), half = r.map((k) => at2(k, 0)), dk = r.map((k) => at2(k, sdw));
                Cel.piece(g, { shape: [...corner(top), ...corner(bot.slice().reverse())], fill: outer ? lit('steel') : dim('steelShade', 0), line: fine(0.9), seed: 'hb' + vis + r[0], shade: [[[...half, ...dk.slice().reverse()], dim('steelShade', outer ? 0 : -0.5)]] });
                if (outer && r.length > 3) line(r.map((k) => at2(k, -sdw * 0.4)).slice(1, -1), 'hg' + vis + r[0], 0.45, lit('steelLight', 0.5), [0.3, 0.3]);
                // the notches next to each slider
                for (const k of r) { const dd = Math.min(arcL[k], Lt - arcL[k]); if (dd > SLIDE - 0.003 && dd < SLIDE + 0.012) line([at2(k, 0.8), at2(k, -0.8)], 'nt' + vis + k, 0.5, dim('steelShade', -0.3), [0, 0]); }
            }
            // the sliders' housings
            for (const end of [0, 1]) {
                const ks = PT.map((_, k) => k).filter((k) => (end ? Lt - arcL[k] : arcL[k]) < SLIDE + 0.002);
                if (ks.length < 2 || !hid[ks[ks.length >> 1]] !== vis) continue;
                const ctr = (k) => add(PT[k].p, mul(PT[k].nr, 0.0012)), S2 = (k, m) => X(add(ctr(k), mul(Nb, m * BW * 1.9)));
                const shape = [...ks.map((k) => S2(k, 1)), ...ks.slice().reverse().map((k) => S2(k, -1))].map((q, i, A) => (i === 0 || i === ks.length - 1 || i === ks.length || i === A.length - 1 ? [q[0], q[1], 1] : q));
                Cel.piece(g, { shape, fill: lit('shell', 0.1), line: fine(1.0), seed: 'sl' + end, shade: [[[...ks.map((k) => S2(k, 0)), ...ks.slice().reverse().map((k) => S2(k, sdw))], P.css(L(P.C(HEX.shell), -0.6))]] });
                line(ks.slice(1, -1).map((k) => S2(k, -sdw * 0.55)), 'sll' + end, 0.45, lit('shellLight', 0.3), [0.2, 0.2]);
            }
        };
        // A cup (the model sheet's): the orange foam pad, its face rounded into its side, bulging
        // out of the shell that holds it; the shell a shallow drum of dark plastic a little wider
        // than the pad, so a ring of it shows round the foam with the light along its rim; its back
        // a grille, a ring of vents round a boss; on its top the hinge where the slider's housing
        // sits. Each a surface round the cup's axis (profiles: along n, share of the radius). The
        // foam's shade a crisp crescent away from the light, its light a smaller one, its pores.
        const FOAMP = [[0, 0.86], [0.002, 0.95], [0.0045, 1.0], [0.0075, 0.99], [0.0098, 0.92], [0.0112, 0.78], [0.0118, 0.45], [0.0118, 0]];
        const SHELLP = [[0.0022, 1.0], [0.0012, 1.08], [-0.0012, 1.1], [-0.005, 1.08], [-0.0088, 1.0], [-0.0115, 0.84], [-0.0128, 0.55], [-0.0132, 0]];
        const cupDraw0 = (C, sd) => {
            if (o.phones === false) return;
            const ring = (prof) => (u, v) => { const [t, rr] = crow(prof, u), a = v * TAU; return add(add(C.c, mul(C.n, t)), add(mul(C.a, rr * CUP.r * Math.cos(a)), mul(C.b, rr * CUP.r * Math.sin(a)))); };
            const fF = ring(FOAMP), fS = ring(SHELLP), mF = add(C.c, mul(C.n, 0.004)), mS = add(C.c, mul(C.n, -0.005));
            const F = mesh(fF, 10, 40, null, (u, v) => sub(fF(u, v), mF)), S = mesh(fS, 10, 40, null, (u, v) => sub(fS(u, v), mS)), FU = cells(F), SU = cells(S), sp = pj(C.c)[2];
            const onC = (t, rr, a) => X(add(add(C.c, mul(C.n, t)), add(mul(C.a, rr * CUP.r * Math.cos(a)), mul(C.b, rr * CUP.r * Math.sin(a)))));
            const disc = (t, rr, n = 28) => Array.from({ length: n }, (_, k) => onC(t, rr, (k / n) * TAU));
            const foam = () => {
                paint(FU, lit('foam'));
                paint(lightK(F, 0.12), dim('foamShade', 0), FU);
                paint(field(F, (j, i) => 0.7 - dot(F.n[j][i], Lo)), lit('foamLight', 0.2), FU);
                const R = Motion.rng('fp' + sd);
                g.save(); g.clip(FU, 'nonzero');
                for (let k = 0; k < 130; k++) { const u = 0.06 + 0.88 * R(), v = R(), rr = (0.00022 + 0.0003 * R() * R()) * sp, a0 = R() * 3, q = X(fF(u, v)), lt = dot(F.n[Math.round(u * 10)][Math.round(v * 40)], Lo); if (!F.front(u, v, 0.15)) continue; g.fillStyle = lt < 0.12 ? dim('foamPore', 0) : R() < 0.25 ? lit('foamLight', 0.3) : dim('foamShade', 0); g.beginPath(); g.ellipse(q[0], q[1], rr * 1.2, rr * 0.8, a0, 0, TAU); g.fill(); }
                g.restore();
            };
            const shell = () => {
                paint(SU, lit('shell', 0.1));
                paint(lightK(S, 0.25), P.css(L(P.C(HEX.shell), -0.6)), SU);
                paint(field(S, (j, i) => 0.55 - dot(S.n[j][i], Lo)), lit('shellLight', 0.15), SU);
                // the back, where it faces us: the grille (a ring of vents round a raised boss)
                const bk = add(C.c, mul(C.n, -0.0132));
                if (dot(mul(C.n, -1), sub(eye, bk)) > 0.02) {
                    const vent = dim('shell', -0.5), rimL = lit('shellLight', 0.2);
                    for (let k = 0; k < 18; k++) { const a = (k / 18) * TAU + 0.1; Cel.line(g, [onC(-0.0131, 0.48, a), onC(-0.0128, 0.74, a)], { w: Cel.local(g, 1) * 0.0016 * sp, color: vent, taper: [0.2, 0.2], tip: 1, press: 0, seed: 'gv' + sd + k }); }
                    Cel.line(g, disc(-0.0127, 0.84).concat([disc(-0.0127, 0.84)[0]]), { w: FW * 0.6, color: P.css(L(P.C(HEX.shell), -0.8)), taper: [0, 0], tip: 1, press: 0, seed: 'gr' + sd });
                    const al = Math.atan2(dot(Lo, C.b), dot(Lo, C.a)), halfAway = Array.from({ length: 10 }, (_, k) => onC(-0.0137, 0.3, al + Math.PI / 2 + (k / 9) * Math.PI));
                    Cel.piece(g, { shape: disc(-0.0136, 0.3, 18), fill: lit('shell', 0.15), line: fine(0.7), seed: 'gb' + sd, shade: [[halfAway, P.css(L(P.C(HEX.shell), -0.6))]] });
                    line(Array.from({ length: 7 }, (_, k) => onC(-0.0137, 0.22, al + (k - 3) * 0.3)), 'gbl' + sd, 0.5, rimL, [0.3, 0.3]);
                }
                // the rim's lip round the pad, lit along the side the light reaches
                for (const r of onLine(S, [[0.12, 0], [0.12, 0.25], [0.12, 0.5], [0.12, 0.75], [0.12, 1]], 0.05, 10)) line(r, 'cr' + sd, 0.55, lit('shellLight', 0.1));
            };
            solid([FU, SU], null);
            if (dot(C.n, sub(eye, C.c)) < 0) { foam(); solid([SU], null); shell(); } else { shell(); solid([FU], null); foam(); }
            // the hinge on the shell's top, the slider's housing over it (drawn with the band)
            const Y0 = yoke(C), yk = mesh((u, v) => { const t = lerp(-0.0075, 0.0075, u), rr = 0.0047 * Math.sqrt(Math.max(0.04, 1 - (t / 0.0078) ** 8)), a = v * TAU; return add(add(Y0, mul(C.b, t)), add(mul(C.a, rr * Math.cos(a)), mul(C.n, rr * 1.15 * Math.sin(a)))); }, 6, 20, null, (u, v) => sub(add(add(Y0, mul(C.b, lerp(-0.0075, 0.0075, u))), add(mul(C.a, Math.cos(v * TAU)), mul(C.n, Math.sin(v * TAU)))), Y0));
            const YU = cells(yk);
            solid([YU], lit('shell', 0.1));
            paint(lightK(yk, 0.3), P.css(L(P.C(HEX.shell), -0.6)), YU);
        };
        // the cups the head, the neck or the chest hides (vis false) or those in front (true)
        // (from behind, round his neck, his shoulders hide them)
        // (a cup on the far side of someone's head, o.hp.to.occ { c (world), r [across, up] }: their
        // head, drawn before him, goes over it)
        const occPath = (C) => {
            const oc = HT && HT.occ;
            if (!oc) return null;
            const hc = own(oc.c);
            if (len(sub(eye, C.c)) <= len(sub(eye, hc))) return null;
            const p0 = pj(hc), P2 = new Path2D();
            P2.rect(-1e4, -1e4, 2e4, 2e4); P2.ellipse(p0[0], p0[1], oc.r[0] * p0[2], oc.r[1] * p0[2], 0, 0, TAU);
            return P2;
        };
        const cupDraw = (C, sd) => { const oc = occPath(C); if (!oc) return cupDraw0(C, sd); g.save(); g.clip(oc, 'evenodd'); cupDraw0(C, sd); g.restore(); };
        // (o.hp.neckSide: from his side, the kneel's, the near cup round his neck shows on his collarbone)
        const cupHid = (C) => hidden(C.c) || farBehind(C) || (!front && hpK < 0.3 && !(o.hp?.neckSide && eye[2] > -0.15));
        const cupsPass = (vis, pick = () => true) => cupsF.forEach((C, k) => { if (cupHid(C) !== vis && pick(C, k)) cupDraw(C, k ? 1 : -1); });
        // the collar: a ribbed band round the neckline, sewn to the shirt
        // (part 'front': only the side of it that faces us, over the neck once the neck is drawn)
        const collarAt = (u, v) => { const th = v * TAU, y = COL.y + COL.h * u + neckDip(th), [px, pz] = secXZ(lerp(0.063, 0.058, u), lerp(0.053, 0.05, u), lerp(0.058, 0.055, u), th); return T(px, y, pz); };
        const collarM = mesh(collarAt, 3, 64, (u) => T(0, COL.y + COL.h * u, 0));
        // the neck shows only above the collar's near side: the region over its lower edge where it
        // faces us (the neck goes down inside the ring; the shirt is in front of it below)
        // (a ring round the neck seen from here: its half nearer us, from its leftmost point on the
        // screen to its rightmost; the region over that, or under it)
        const nearIdx = (f) => {
            const E = Array.from({ length: 96 }, (_, k) => pj(f(k / 96)));
            let iL = 0, iR = 0;
            E.forEach((p, k) => { if (p[0] < E[iL][0]) iL = k; if (p[0] > E[iR][0]) iR = k; });
            const arc = (a, b, st) => { const out = []; for (let k = a; ; k = (k + st + 96) % 96) { out.push(k); if (k === b) break; } return out; };
            const A1 = arc(iL, iR, 1), A2 = arc(iL, iR, -1), near = (A) => A.reduce((t, k) => t + E[k][2], 0) / A.length;
            return { E, A: near(A1) > near(A2) ? A1 : A2 };
        };
        const nearArc = (f) => { const { E, A } = nearIdx(f); return A.map((k) => [E[k][0], E[k][1]]); };
        const beyond = (pts, up) => { const pad = 0.06 * sc, a = pts[0], b = pts[pts.length - 1], far = up ? -1e4 : 1e4, d = up ? -pad : pad; return pathOf([...pts, [b[0] + pad, b[1] + d], [b[0] + pad, far], [a[0] - pad, far], [a[0] - pad, a[1] + d]]); };
        const overCollar = () => beyond(nearArc((v) => collarAt(0, v)), true);
        // (half: cut at the half of the neckline nearer the camera, as cast/akanesolo.js does for her.
        // The neck's cylinder starts inside the shirt, so the region under the near half of the
        // collar's top edge, carried 0.6 m down his body and widening, is cut out of it: it goes into
        // the shirt instead of standing over the collar as a pale box when the head turns or bows.
        // Used with 'evenodd': everything but that region)
        const underCollar = () => {
            const { E, A } = nearIdx((v) => collarAt(1, v));
            const dn = (k) => { const th = (k / 96) * TAU, [px, pz] = secXZ(0.058, 0.05, 0.055, th); return X(T(px * 1.8, COL.y + COL.h + neckDip(th) - 0.6, pz)); };
            const poly = [...A.map((k) => [E[k][0], E[k][1]]), dn(A[A.length - 1]), dn(A[0])], ex = new Path2D();
            ex.rect(-1e5, -1e5, 2e5, 2e5);
            poly.forEach(([px, py], k) => (k ? ex.lineTo(px, py) : ex.moveTo(px, py))); ex.closePath();
            return ex;
        };
        const collar = (part = 'all') => {
            const ca = collarAt, M = collarM, MU = part === 'front' ? cells(M, (j, i) => M.cf[j][i]) : cells(M);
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
        const KC0 = 0.4, nB = dot(turn(1.25, [0, 0, -1]), Lo), KC = o.kCloth ?? (!front ? nB - 0.09 : KC0);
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
        // From behind, the back of the shirt as a 90s TV cel is painted: places on it by height and
        // how far across (his right +); one shade down the side away from the light, its edge round
        // that side's shoulder blade, in under it and on down to the tuck; each fold an ink crest
        // with a hard wedge of shade beside it on the side turned from the light; the spine's soft
        // groove from the collar to between the blades; the blousing's lower lip in shade over the
        // belt, rising a little at each gather.
        const tBk = (y, px) => { const u = uOfTee(y), a = crow(TEE, u)[1]; return [u, (sg(px) * Math.asin(Math.min(1, Math.abs(px / a)) ** (1 / EX))) / TAU]; };
        const onBk = (y, px, out = 0.0006) => { const [u, v] = tBk(y, px); return teeAt(u, v, out); };
        const XB = (y, px) => X(onBk(y, px));
        const farSide = () => -sg(Lo[0] || -1);
        const backShade = () => {
            const far = farSide(), fb = blades.find((b) => sg(b.px) === far) ?? { px: far * 0.084, y: 1.262 }, bx = Math.abs(fb.px), by = fb.y;
            const edge = spline([[1.378, 0.15], [1.35, bx + 0.036], [1.316, bx + 0.016], [by + 0.016, bx + 0.004], [by - 0.014, bx - 0.008], [by - 0.036, bx - 0.03], [by - 0.054, bx - 0.052], [by - 0.072, bx - 0.048], [by - 0.098, bx - 0.032], [1.1, bx - 0.028], [1.04, bx - 0.022], [0.99, bx - 0.028], [0.958, bx - 0.02]], 5);
            const side = []; for (let k = 0; k <= 12; k++) side.push([lerp(0.958, 1.374, k / 12), 0.4]);
            return pathOf([...edge, ...side].map(([y, ax]) => XB(y, far * ax)));
        };
        // a fold from behind: its crest [[y, across], …] in ink, a wedge of shade beside it (wd at
        // its widest: at the root for one rising from the tuck, else in its middle)
        const bkFold = (F, k, TU, shd) => {
            const P2 = []; for (let a = 0; a < F.pts.length - 1; a++) for (let b = 0; b < 6; b++) P2.push([lerp(F.pts[a][0], F.pts[a + 1][0], b / 6), lerp(F.pts[a][1], F.pts[a + 1][1], b / 6)]);
            P2.push(F.pts[F.pts.length - 1]);
            const n = P2.length - 1, mid = tBk(...P2[n >> 1]);
            if (!tee.front(mid[0], mid[1], 0.03)) return;
            const ty = P2[n][0] - P2[0][0], tx = P2[n][1] - P2[0][1], tl = Math.hypot(ty, tx) || 1;
            let ny = -tx / tl, nx = ty / tl;
            if (nx * Lo[0] + ny * Lo[1] > 0) { ny = -ny; nx = -nx; }
            const prof = (s2) => (F.from === 0 ? (1 - s2) ** 0.85 * Math.min(1, 0.6 + s2 / 0.12) : Math.sin(Math.PI * Math.min(1, s2 * 1.15)) ** 0.6);
            if (F.wd) {
                const A2 = P2.map(([y, px]) => XB(y, px)), B2 = P2.map(([y, px], j) => { const w = F.wd * prof(j / n); return XB(y + ny * w, px + nx * w); });
                paint(pathOf([...A2, ...B2.reverse()]), shd, TU);
            }
            const uv = P2.map(([y, px]) => tBk(y, px));
            for (const r of onLine(tee, uv, 0.03, 1)) line(r, 'bf' + k, F.from === 0 ? 0.95 : 0.85, INK, F.from === 0 ? [0.05, 0.55] : [0.35, 0.45]);
        };
        const backCloth = (TU, shd) => {
            const far = farSide();
            // the blousing's lip over the belt, its lower round in shade, higher at each gather
            const bump = (px) => BLOUSE.reduce((t2, [bx]) => t2 + Math.exp(-(((px - bx) / 0.013) ** 2)), 0);
            const top = [], bot = [];
            for (let k = 0; k <= 48; k++) { const px = lerp(-0.2, 0.2, k / 48); top.push(XB(0.9765 + 0.0014 * Math.sin(px * 140 + 1) + 0.0045 * bump(px), px)); bot.push(XB(0.955, px)); }
            paint(pathOf([...top, ...bot.reverse()]), shd, TU);
            // the spine's groove: a soft valley from the collar to between the blades
            const sp = [[1.398, 0.0], [1.35, far * 0.0015], [1.3, far * 0.0025], [1.26, far * 0.001], [1.23, 0.0]];
            const S1 = [], S2 = [];
            for (let k = 0; k <= 24; k++) { const u2 = k / 24, q = crow(sp, u2), w = 0.0055 * Math.sin(Math.PI * u2) ** 0.8; S1.push(XB(q[0], q[1])); S2.push(XB(q[0], q[1] + far * w)); }
            paint(pathOf([...S1, ...S2.reverse()]), shd, TU);
            line(S1.slice(2, 15), 'spn', 0.55, P.css(L(P.mix(P.C(HEX.shirtShade), P.C(Cel.INK), 0.45), -0.2)), [0.5, 0.7]);
            // the collar's shadow on the back under it (the ribbed ring stands off the cloth)
            const CS1 = [], CS2 = [];
            for (let k = 0; k <= 32; k++) { const v = lerp(-0.2, 0.2, k / 32), q = collarAt(0, v), w = Math.sin(Math.PI * (k / 32)) ** 0.5; CS1.push(X(q)); CS2.push(X(add(q, [far * 0.003 * w, -0.0065 * w, -0.001 * w]))); }
            paint(pathOf([...CS1, ...CS2.reverse()]), shd, TU);
            // the near shoulder blade's lower edge: a soft crescent of shade under it, its edge drawn
            // thin (the blade's round under the cloth, seen in the light)
            const nb = blades.find((b) => sg(b.px) === -far);
            if (nb) {
                const nx = -far, bx = Math.abs(nb.px), by = nb.y, cr = [[by - 0.012, nx * (bx + 0.034)], [by - 0.036, nx * (bx + 0.012)], [by - 0.046, nx * (bx - 0.012)], [by - 0.04, nx * (bx - 0.036)]];
                const E1 = [], E2 = [];
                for (let k = 0; k <= 20; k++) { const u2 = k / 20, q = crow(cr, u2), w = 0.005 * Math.sin(Math.PI * u2) ** 0.9; E1.push(XB(q[0], q[1])); E2.push(XB(q[0] - w, q[1] - nx * w * 0.3)); }
                const m = tBk(...cr[1]);
                if (tee.front(m[0], m[1], 0.05)) { paint(pathOf([...E1, ...E2.reverse()]), shd, TU); line(E1.slice(2, 18), 'nbl', 0.55, P.css(L(P.mix(P.C(HEX.shirtShade), P.C(Cel.INK), 0.45), -0.2)), [0.5, 0.6]); }
            }
            for (const [k, F] of folds.entries()) if (F.line) bkFold(F, k, TU, shd);
        };
        const shirt = () => {
            const TU = cells(tee), SUs = arms.map((A) => cells(sleeveMesh(A)));
            // one outline with the sleeves: none across where they are sewn on
            outer([TU], [TU, ...SUs]);
            paint(TU, lit('shirt'));
            const shd = dim('shirtShade');
            // the big shade on the plain body (a crisp edge round its form), and each fold's side
            // turned from the light, a pointed shape along it
            // (from behind, the half of the back turned to the light's side keeps its light: one shade,
            // down the far side, not a column down each)
            const guard = (n, v) => (front ? 0 : 0.6 * Math.max(0, n[0] * sg(Lo[0])) + 0.5 * smooth(-0.1, 0.35, Math.sin(v * TAU) * sg(Lo[0])));
            // (from behind the big shade is drawn as a cel painter lays it, backShade(): the field
            // would leave spots where a fold's side turns from the light)
            shirtShade = front ? field(tee, (j, i) => guard(teeP.n[j][i], i / tee.nv) + Math.min(dot(teeP.n[j][i], Lo) - KC + 0.03 * Math.sin((j / tee.nu) * 8 + 0.7), dot(tee.n[j][i], Lo) - dot(teeP.n[j][i], Lo) + 0.13), undefined, 0.0027) : backShade();
            shirtU = TU;
            paint(shirtShade, shd, TU);
            if (!front) backCloth(TU, shd);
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
            // the folds' crests (from behind backCloth draws them, with their wedges)
            for (const [k, F] of folds.entries()) {
                if (!F.line || !front) continue;
                const uv = F.pts.map(([y, px]) => { let lo = 0, hi = 1; for (let s = 0; s < 22; s++) { const m = (lo + hi) / 2; if (crow(TEE, m)[0] > y) lo = m; else hi = m; } const u = (lo + hi) / 2, a = crow(TEE, u)[1]; return [u, (sg(px) * Math.asin(Math.abs(clamp(px / a, -1, 1)) ** (1 / EX))) / TAU]; });
                for (const r of onLine(tee, F.from === 0 ? uv : uv.slice(0, -1).concat([uv[uv.length - 1]]), 0.03)) line(F.from === 0 ? r : r.slice(0, Math.max(2, r.length - 2)), 'f' + k, 0.9);
            }
            // the side seams, from the armpit down, where we see them; the shoulder seams
            for (const sd of [-1, 1]) {
                for (const r of onLine(tee, [[0.38, sd > 0 ? 0.25 : 0.75], [0.6, sd > 0 ? 0.25 : 0.75], [0.95, sd > 0 ? 0.25 : 0.75]], 0.05)) line(r, 'ss' + sd, 0.8);
                // (along the top of the shoulder a little towards the back, from the collar to the
                // shoulder's point where the sleeve is sewn on)
                shoSeam(sd);
            }
            // a sleeve behind the body (drawn before it): the body's edge over it, under the armpit
            const ja = Math.ceil(uOfTee(1.24) * tee.nu);
            arms.forEach((A, k) => { if (!A.afterTee) outer([cells(tee, (j) => j >= ja)], [TU], SUs[k]); });
        };

        // ---------------------------------------------------------------- the face (views from in front)
        // The approved face (F2) on a card square to the camera at the near eye's inner corner: its
        // axes are the camera's at rest carried into the head's own, so it turns and bows with the
        // head. M: the card's units on the screen (a canvas transform).
        const card = () => {
            const Rh = mul(rotInv(ownDir(o.camera.right), 1, 0), MIR), Uh = rotInv(ownDir(o.camera.up), 1, 0), p0 = X(at(ECs)), pu = X(at(add(ECs, mul(Rh, 0.01)))), pv = X(at(add(ECs, mul(Uh, -0.01))));
            // (o.faceFS: the card shortened down its height, a head laid back seen from in front:
            // the face's plane turned away from us, its features closer together, the chin up)
            const fs = o.faceFS ?? 1;
            return [(pu[0] - p0[0]) / 10, (pu[1] - p0[1]) / 10, ((pv[0] - p0[0]) / 10) * fs, ((pv[1] - p0[1]) / 10) * fs, p0[0], p0[1]];
        };
        const CM = (front || yawE < 1.05) && o.camera ? card() : null;
        const onCard = (p) => [CM[0] * p[0] + CM[2] * p[1] + CM[4], CM[1] * p[0] + CM[3] * p[1] + CM[5]];
        const faceShape = () => { const p = new Path2D(); Cel.path(F2.face.map((q) => [q[0], q[1]])).forEach((q, k) => { const r = onCard(q); if (k) p.lineTo(r[0], r[1]); else p.moveTo(r[0], r[1]); }); p.closePath(); return p; };
        // the head's shadow under the jaw on the neck: the jaw's line carried down along the light
        const jawShadow = () => {
            if (HV === 'front' && CMf) { const oc = (q) => [CMf[0] * q[0] + CMf[2] * q[1] + CMf[4], CMf[1] * q[0] + CMf[3] * q[1] + CMf[5]], pts = dzF(FRONTH.jaw, cheekZ).map(([a, b]) => oc([a - awayF * 3, b + 14])); return pathOf([...pts, oc([-70, -40]), oc([70, -40])]); }
            const pts = F2.jaw.map(([a, b]) => onCard([a + 2.5, b + 15])); return pathOf([...pts, onCard([-70, -40]), onCard([66, -40])]);
        };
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
        // (o.lock: [dx, dy] on the card, the long lock over his near cheek swung by the step; its
        // neighbours go a little with it)
        const FRG = !o.lock ? F2.fringe : F2.fringe.map((q, i) => { const k = [0, 0, 0, 0, 0, 0, 0.2, 0.55, 1, 0.55, 0.2][i] ?? 0; return k ? [q[0] + o.lock[0] * k, q[1] + o.lock[1] * k, ...q.slice(2)] : q; });
        const fringeCap = () => [...F2.capTop.map((q) => [q[0], q[1], 1]), ...FRG];
        const hairOnFace = () => {
            const d = X(sub(at(ECs), mul(Lo, 0.011))), d0 = X(at(ECs));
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
            const e = FRG, n = e.length;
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
            if (FC.mouth === 'open') openMouth(g, M2.soft, INK, lit('mouth', -0.6), Cel.FINE * 1.1, 'mop');
            else if ((FC.mouth ?? 'soft') === 'smile') {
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
        // The leads (the model sheet's): one out of each cup's foot through its strain relief, hanging
        // to a bead on his chest where they join, and one cord from the bead down his front to the
        // walkman on his right hip (the PLAY close-up's cord). Where his head, neck or chest hides a
        // lead it is drawn before them (pass false); its shadow on the shirt.
        const leadPts = (i) => {
            const C = cupsF[i], foot = add(add(C.c, mul(C.a, -CUP.r * 1.02)), mul(C.n, -CUP.shell * 0.5)), dn = mul(C.a, -1), k = hpK, sd = i ? 1 : -1;
            const bead = onTee(lerp(1.25, 1.27, k), lerp(0.035, 0.05, k), 0.008);
            // (worn, it hangs from the cup clear of the jaw to the collar; then down the shirt in one
            // easy curve to the bead)
            const f2 = add(foot, mul(dn, 0.014)), yF = Math.min(1.38, f2[1] - 0.02), xF = clamp(own(world(f2))[0], -0.09, 0.09);
            const hang = k > 0.3 ? [add(foot, [sd * 0.004, -0.06 * k, 0.02 * k])] : [];
            const via = onTee(lerp(yF, 1.25, 0.45), lerp(xF, 0.035, 0.55) + sd * 0.012, 0.008);
            return { foot, bead, pts: [foot, f2, ...hang, onTee(yF, xF * 0.9, 0.008), via, bead] };
        };
        const cordStroke = (pl, seed, wd) => {
            Cel.line(g, pl, { w: wd + Cel.LINE * 1.1, color: INK, taper: [0, 0], tip: 1, press: 0, seed: seed + 'o' });
            Cel.line(g, pl, { w: wd, color: lit('shell', 0.1), taper: [0, 0], tip: 1, press: 0, seed: seed + 'p' });
            if (pl.length > 4) Cel.line(g, pl.slice(2), { w: wd * 0.3, color: lit('shellLight', 0.4), taper: [0.2, 0.2], tip: 0.3, press: 0.2, seed: seed + 'l' });
        };
        const cord = (vis = true) => {
            if (o.phones === false) return;
            const wd = 0.0021 * pj(T(0, 1.3, 0.1))[2], ds = X(sub([0, 0, 0], mul(Lo, 0.006))), d0 = X([0, 0, 0]), sh = (pl) => pl.map(([a, b]) => [a + ds[0] - d0[0], b + ds[1] - d0[1]]);
            for (const i of [0, 1]) {
                const hidL = (q) => hidden(q) || (cupsF[i] === farCup && behindHead(q));
                const Ld = leadPts(i), dense = spline(Ld.pts, 10), hid = dense.map(hidL), runs = [];
                let run = [];
                dense.forEach((q, k) => { if (!hid[k] === vis) run.push(X(q)); else if (run.length) { runs.push(run); run = []; } });
                if (run.length) runs.push(run);
                for (const [k, r] of runs.entries()) {
                    if (r.length < 2) continue;
                    if (vis && shirtU) { g.save(); g.clip(shirtU, 'nonzero'); Cel.line(g, sh(r), { w: wd * 1.1, color: dim('shirtShade', -0.2), taper: [0.3, 0], tip: 0, press: 0, seed: 'lds' + i + k }); g.restore(); }
                    cordStroke(r, 'ld' + i + k, wd);
                }
                // the strain relief where it leaves the cup
                if (!hidL(Ld.foot) === vis) {
                    const dn = mul(cupsF[i].a, -1), sl = [Ld.foot, add(Ld.foot, mul(dn, 0.006)), add(Ld.foot, mul(dn, 0.013))].map(X);
                    Cel.line(g, sl, { w: wd * 1.9 + Cel.LINE * 1.1, color: INK, taper: [0, 0.35], tip: 1, press: 0, seed: 'cso' + i });
                    Cel.line(g, sl, { w: wd * 1.9, color: lit('shell', 0.1), taper: [0, 0.35], tip: 1, press: 0, seed: 'csp' + i });
                }
            }
            if (!vis) return;
            // from the bead down his front to the walkman
            const bead = leadPts(1).bead, down = spline([bead, onTee(1.19, 0.1, 0.006), onTee(1.1, 0.116, 0.006), onTee(1.0, 0.13, 0.006)], 10).map(X);
            if (shirtU) { g.save(); g.clip(shirtU, 'nonzero'); Cel.line(g, sh(down), { w: wd * 1.1, color: dim('shirtShade', -0.2), taper: [0, 0], tip: 0, press: 0, seed: 'cds' }); g.restore(); }
            cordStroke(down, 'cd', wd * 1.15);
            const bq = X(bead), r0 = 0.0033 * pj(bead)[2];
            Cel.piece(g, { shape: Array.from({ length: 12 }, (_, k) => [bq[0] + r0 * 0.8 * Math.cos((k / 12) * TAU), bq[1] + r0 * 1.15 * Math.sin((k / 12) * TAU)]), fill: lit('shell', 0.1), line: fine(0.9), seed: 'bd' });
            Cel.fill(g, Array.from({ length: 8 }, (_, k) => [bq[0] - r0 * 0.3 + r0 * 0.25 * Math.cos((k / 8) * TAU), bq[1] - r0 * 0.4 + r0 * 0.35 * Math.sin((k / 8) * TAU)]), lit('shellLight', 0.3));
        };
        const handDraw = (A) => {
            if (A.hand && V) Hand3.draw(g, V.arm(A.hand), V.cam, { ...skinPaint, nail: nailAt(V, A.hand, skinPaint.nail), seed: 'hg' + A.i, light: V.dir(LW3), behind: A.behind ?? [] });
            else if (A.draw) A.draw(g);
        };

        // ---------------------------------------------------------------- the head in profile (SIDEH)
        // The card in the head's middle plane on the side we see: its units on the screen as a
        // canvas transform (x forward, y down), so it bows and turns with the head.
        const CMs = HV === 'side' ? (() => { const p0 = X(at(sideP(0, 0, nearSd))), px = X(at(sideP(10, 0, nearSd))), py = X(at(sideP(0, 10, nearSd))); return [(px[0] - p0[0]) / 10, (px[1] - p0[1]) / 10, (py[0] - p0[0]) / 10, (py[1] - p0[1]) / 10, p0[0], p0[1]]; })() : null;
        // the neck from the jaw and the nape into the collar, the jaw's shadow on it, its side away
        // from the light (the collar's ring hides its foot)
        // ---------------------------------------------------------------- the face from in front
        // FRONTH on its card square to the camera at the bridge (CMf), each part set off by its
        // depth as the head turns (par: the card's millimetres a point 50 mm behind the bridge
        // moves by)
        const BR = [0, -0.01, 0.094];
        const CMf = HV === 'front' && o.camera ? (() => { const Rh = rotInv(ownDir(o.camera.right), 1, 0), Uh = rotInv(ownDir(o.camera.up), 1, 0), p0 = X(at(BR)), pu = X(at(add(BR, mul(Rh, 0.01)))), pv = X(at(add(BR, mul(Uh, -0.01)))), fs = o.faceFS ?? 1; return [(pu[0] - p0[0]) / 10, (pu[1] - p0[1]) / 10, ((pv[0] - p0[0]) / 10) * fs, ((pv[1] - p0[1]) / 10) * fs, p0[0], p0[1]]; })() : null;
        const parF = CMf ? (() => { const a = X(at(BR)), b = X(at(add(BR, [0, 0, -0.05]))), dx = b[0] - a[0], dy = b[1] - a[1], det = CMf[0] * CMf[3] - CMf[1] * CMf[2]; return [(CMf[3] * dx - CMf[2] * dy) / det, (-CMf[1] * dx + CMf[0] * dy) / det]; })() : [0, 0];
        // (a part dz millimetres behind the bridge; a face outline's points by how far out they are)
        const dzF = (pts, dz) => pts.map((q) => { const z = typeof dz === 'function' ? dz(q) : dz; return [q[0] + (parF[0] * z) / 50, q[1] + (parF[1] * z) / 50, ...q.slice(2)]; });
        const cheekZ = (q) => 8 + 44 * Math.min(1, Math.abs(q[0]) / 72) ** 2;
        const hairZ = (q) => 30 + 40 * Math.min(1, Math.abs(q[0]) / 110) ** 2;
        // (the side of the face away from the light: +1 the screen's right)
        const awayF = CMf ? (() => { const a = X(at(BR)), b = X(at(add(BR, mul(Lo, 0.05)))); return b[0] > a[0] ? -1 : 1; })() : 1;
        const frontBack = () => {
            if (!CMf) return;
            const H = hairPaint(), F = FRONTH, m = dzF(F.mass, hairZ);
            g.save(); g.transform(...CMf);
            Cel.piece(g, { shape: m, fill: H.base, line: { w: LW, color: INK }, seed: 'fhm', shade: F.under.map((u) => [dzF(u, hairZ), H.dark]) });
            g.restore();
        };
        const frontFace = () => {
            if (!CMf) return;
            const H = hairPaint(), F = FRONTH, fc = dzF(F.face, cheekZ), shut2 = shut, by = -2.2 * shut2, open = 0.94 * (1 - shut2), look = FC.look ?? [0, 0];
            g.save(); g.transform(...CMf);
            Cel.fill(g, fc, lit('skin'));
            Cel.within(g, fc, () => {
                Cel.fill(g, dzF(F.shade.map((q) => [awayF * q[0], ...q.slice(1)]), cheekZ), skinSh);
                // the fringe's shadow on the forehead, carried down along the light
                Cel.fill(g, dzF(F.fringe, 2).map((q) => [q[0] - awayF * 3, q[1] + 7, ...q.slice(2)]), skinSh);
            });
            Cel.line(g, fc.slice(4, fc.length - 3), { w: LW, color: INK, seed: 'ffo', taper: [0.2, 0.2], tip: 0.2 });
            // the features (each at its depth). A small head (under 70 px from crown to chin, the
            // title's and the crossing's) has the crowd kit's small eyes: the white, a dark iris, a
            // glint and the lash as one dark cap, no crease, brow or lower line; no nose; the mouth
            // only past 45 px.
            const hpx = Math.hypot(CMf[0], CMf[1]) * 250;
            if (hpx < 70) {
                const ink = INK, dk = lit('hairDark', 0), wh = P.css(L(P.C(R0.white), 0.5)), ir = P.css(L(P.C(R0.irisDark), 0.2));
                F.eyes.forEach((E) => {
                    const up = dzF(shut ? Cel.mix(E.upper, E.shut, shut) : E.upper, 10), lo = dzF(E.lower, 10), I = E.iris, ix = I.x + (parF[0] * 10) / 50, iy = I.y + (parF[1] * 10) / 50;
                    if (shut < 0.85) {
                        const hole = [...up, ...lo.slice(1, -1).reverse()];
                        Cel.fill(g, hole, wh);
                        Cel.within(g, hole, () => { Cel.fill(g, Cel.ellipse(ix, iy, I.rx * 1.05, I.ry, 0, 12), ir); Cel.fill(g, Cel.ellipse(ix - I.rx * 0.35, iy - I.ry * 0.4, I.rx * 0.45, I.ry * 0.32, 0, 8), wh); });
                    }
                    // the lash: a cap along the upper lid, thickest at its outer end
                    const cap = up.map((q, j) => [q[0], q[1] - 2.5 - 3 * (j / (up.length - 1))]);
                    Cel.fill(g, [...up, ...cap.reverse()], ink);
                });
                if (hpx > 45) Cel.line(g, dzF(F.mouth.soft, 0), { w: Cel.FINE, color: INK, seed: 'fmo', taper: [0.3, 0.3], tip: 0.2 });
                // (the fringe's strands shorter, to the brows: at this size the face is the skin
                // that shows under them, and it must show)
                const fr = dzF(F.fringe.map((q) => [q[0], q[1] < -40 ? q[1] : -40 + (q[1] + 40) * 0.45, ...q.slice(2)]), -4);
                Cel.piece(g, { shape: fr, fill: H.base, line: { w: LW, color: INK }, seed: 'ffr' });
                Cel.within(g, fr, () => F.lights.forEach((l) => Cel.fill(g, dzF(l, 0), H.light)));
                g.restore();
                return;
            }
            F.eyes.forEach((E, k) => {
                Cel.line(g, Cel.move(dzF(E.brow, 6), 0, by), { wLocal: Math.max(Cel.local(g, Cel.LINE), E.browW), profile: browW, color: lit('hairDark', 0), seed: 'fbw' + k, taper: [0.1, 0.3], tip: 0.18, press: 0.05 });
                const Ez = { ...E, upper: dzF(E.upper, 10), lower: dzF(E.lower, 10), shut: dzF(E.shut, 10), lowerLine: dzF(E.lowerLine, 10), crease: dzF(E.crease, 10), iris: { ...E.iris, x: E.iris.x + (parF[0] * 10) / 50, y: E.iris.y + (parF[1] * 10) / 50 } };
                Cel.eye(g, { ...Ez, col: eyeCol }, { noBrow: true, open, look });
            });
            Cel.fill(g, dzF(F.noseShade.map((q) => [awayF * q[0], q[1]]), -6), skinSh);
            Cel.line(g, dzF(F.nose.map((q) => [awayF * q[0], q[1]]), -6), { w: Cel.FINE, color: INK, seed: 'fns', taper: [0.45, 0.25], tip: 0.2 });
            const mouthC = lit('mouth', 0), sm = (FC.mouth ?? 'soft') === 'smile';
            if (FC.mouth === 'open') openMouth(g, dzF(F.mouth.soft, 0), INK, lit('mouth', -0.6), Cel.FINE * 1.1, 'fmop');
            else {
                Cel.line(g, dzF(sm ? F.mouth.smile : F.mouth.soft, 0), { w: Cel.FINE * 1.1, color: INK, seed: 'fmo', taper: [0.25, 0.25], tip: 0.2 });
                Cel.line(g, dzF(F.mouth.lip, -1), { w: Cel.FINE * 0.85, color: mouthC, seed: 'fml', taper: [0.35, 0.35], tip: 0.12 });
            }
            // the fringe over it all
            const fr = dzF(F.fringe, -4);
            Cel.piece(g, { shape: fr, fill: H.base, line: { w: LW, color: INK }, seed: 'ffr', shade: F.fringeShade.map((u) => [dzF(u.map((q) => (awayF < 0 ? q : q)), -4), H.dark]) });
            Cel.within(g, fr, () => F.lights.forEach((l) => Cel.fill(g, dzF(l, 0), H.light)));
            F.lines.forEach((sp, k) => Cel.line(g, dzF(sp, sp[sp.length - 1][1] < -60 ? 30 : 0), { w: FW, color: H.hl, seed: 'fpl' + k, taper: [0.02, 0.7], tip: 0.5 }));
            g.restore();
        };
        const sideNeck = () => {
            g.save(); g.clip(overCollar(), 'nonzero'); g.clip(underCollar(), 'evenodd'); g.transform(...CMs);
            Cel.fill(g, SIDEH.neck, lit('skin'));
            Cel.within(g, SIDEH.neck, () => { Cel.fill(g, SIDEH.jawShade, skinSh); Cel.fill(g, SIDEH.napeShade, skinSh); });
            Cel.line(g, SIDEH.throat, { w: LW, color: INK, seed: 'sth', taper: [0.05, 0.1], tip: 0.2 });
            Cel.line(g, SIDEH.nape, { w: LW, color: INK, seed: 'snp', taper: [0.05, 0.1], tip: 0.2 });
            g.restore();
            g.save(); g.clip(cells(neckM), 'nonzero'); g.clip(underCollar(), 'evenodd'); paint(beyond(nearArc((v) => add(collarAt(1, v), [0, 0.007 + 0.002 * Math.sin(v * 17), 0])), false), skinSh); g.restore();
        };
        // the face, the ear, the features, the hair; then (the caller) the band and the near cup
        const sideHead = () => {
            const H = hairPaint(), S2 = FC.mouth === 'open' ? jawOpen(SIDEH, 0.15) : SIDEH;
            // (turned on past the profile, the lost profile: the card cut along the cheek, lostClip;
            // o.hairWind: the hair streaming back, windHair)
            const LOST = o.lost ?? smooth(1.8, 2.2, yawE), WH = windHair(o.hairWind ?? 0, K.ph ?? 0);
            // (the hair's shadow on the forehead and the temple: its shape carried along the light,
            // inside the face)
            const d = X(sub(at([0, 0, 0.09]), mul(Lo, 0.01))), d0 = X(at([0, 0, 0.09]));
            g.save(); g.transform(...CMs); lostClip(g, LOST);
            Cel.fill(g, S2.face, lit('skin'));
            g.restore();
            g.save();
            g.translate(d[0] - d0[0], d[1] - d0[1]); g.transform(...CMs); lostClip(g, LOST);
            Cel.within(g, S2.face, () => Cel.fill(g, S2.mass, skinSh));
            g.restore();
            g.save(); g.transform(...CMs);
            g.save(); lostClip(g, LOST);
            Cel.line(g, S2.face.slice(S2.line[0], S2.line[1] + 1), { w: LW, color: INK, seed: 'sfo', taper: [0.25, 0.15], tip: 0.2 });
            g.restore();
            // the ear: its rim's outline (its front runs into the cheek, no line), its bowl
            Cel.fill(g, S2.ear, lit('skin'));
            Cel.within(g, S2.ear, () => Cel.fill(g, S2.earShade, skinSh));
            Cel.line(g, S2.ear, { w: LW, color: INK, seed: 'sea', taper: [0.3, 0.3], tip: 0.2 });
            S2.earIn.forEach((sp, i) => Cel.line(g, sp, { w: FW, color: INK, seed: 'sei' + i, taper: [[0.2, 0.35], [0.3, 0.3], [0.2, 0.3], [0.3, 0.3]][i], tip: 0.12 }));
            // the features
            const by = -2.2 * shut, open = 0.94 * (1 - shut);
            g.save(); lostClip(g, LOST);
            Cel.line(g, Cel.move(S2.brow, 0, by), { wLocal: Math.max(Cel.local(g, Cel.LINE), S2.browW), profile: (u) => browW(1 - u), color: lit('hairDark', 0), seed: 'sbw', taper: [0.1, 0.3], tip: 0.18, press: 0.05 });
            Cel.line(g, S2.nostril, { w: FW * 0.9, color: INK, seed: 'sns', taper: [0.3, 0.4], tip: 0.2 });
            if (FC.mouth === 'open') {
                // (the wedge, its tongue low in it, the upper teeth a sliver under the upper lip)
                const wedge = [...S2.mouth, ...S2.mouthLow.slice(0, -1).reverse()];
                Cel.piece(g, { shape: wedge, fill: lit('mouth', -0.8), line: { w: FW, color: INK }, seed: 'smop' });
                Cel.within(g, wedge, () => { Cel.fill(g, [[S2.mouthLow[0][0] + 2, S2.mouthLow[0][1] - 3.5], [S2.mouthLow[1][0], S2.mouthLow[1][1] - 2.5], [S2.mouthLow[2][0] - 1, S2.mouthLow[2][1] + 1], [S2.mouthLow[0][0] + 2, S2.mouthLow[0][1] + 2]], lit('mouth', 0.1)); Cel.fill(g, [[S2.mouth[0][0] + 1, S2.mouth[0][1] - 1], [S2.mouth[1][0], S2.mouth[1][1] - 1], [S2.mouth[1][0], S2.mouth[1][1] + 1.6], [S2.mouth[0][0] - 1, S2.mouth[0][1] + 2]], P.css(L(P.C('#f1ece6'), 0))); });
            }
            else Cel.line(g, S2.mouth, { w: FW, color: INK, seed: 'smo', taper: [0.1, 0.5], tip: 0.2 });
            if (FC.mouth !== 'open') Cel.line(g, S2.lip, { w: FW * 0.85, color: lit('mouth', 0), seed: 'sml', taper: [0.35, 0.35], tip: 0.12 });
            Cel.eye(g, { ...S2.eye, col: eyeCol }, { noBrow: true, open, look: FC.look ?? [0, 0] });
            g.restore();
            // the hair (in the wind, its still shape's fill under it behind the fringe: where the
            // wind pulls its edge back from the ear the scalp stays covered)
            if (o.hairWind > 0) { g.save(); g.beginPath(); g.rect(-400, -400, 440, 800); g.clip(); Cel.fill(g, S2.mass, H.base); g.restore(); }
            Cel.piece(g, { shape: WH(S2.mass), fill: H.base, line: { w: LW, color: INK }, seed: 'shm', shade: S2.under.map((sh) => [WH(sh), H.dark]) });
            Cel.within(g, WH(S2.mass), () => S2.tuftShade.forEach((sh) => Cel.fill(g, WH(sh), H.dark)));
            S2.lights.forEach((l) => Cel.fill(g, WH(l), H.light));
            S2.lines.forEach((sp, i) => Cel.line(g, WH(sp), { w: FW, color: H.hl, seed: 'sl' + i, taper: [0.02, 0.7], tip: 0.5 }));
            // (the lost profile's cheek and lashes over the fringe's edge: they stand out past it)
            lostLines(g, LOST, LW, INK, 'slo');
            g.restore();
        };

        // (a probe for the shot's checks: the chin, the collar under it, the near eye's width, in pixels)
        if (o.probe && CM) {
            // (the chin's lowest point; the collar's top edge at the front of the neck, its lowest on
            // the screen, and its far part where it passes under the chin)
            const chin = onCard([21.5, 81.5]), arc = nearArc((v) => collarAt(1, v)), eyeW = Math.hypot(...[0, 1].map((k) => onCard([-48.5, 2.5])[k] - onCard([-1, 7])[k]));
            const ring = Array.from({ length: 97 }, (_, k) => X(collarAt(1, k / 96))), ys = [];
            for (let k = 0; k < 96; k++) { const a = ring[k], b = ring[k + 1]; if ((a[0] - chin[0]) * (b[0] - chin[0]) <= 0) ys.push(lerp(a[1], b[1], (chin[0] - a[0]) / (b[0] - a[0] || 1))); }
            const front = Math.max(...arc.map((p) => p[1])), far = Math.min(...ys);
            return { chin, eyeW, frontW: (front - chin[1]) / eyeW, farW: (far - chin[1]) / eyeW, pxm: sc };
        }
        // ================================================================ in order, far to near
        // From his side (the camera within 40° of it): the far arm, then the bag pinned between it
        // and his side, the legs, the shirt, the walkman on the near hip and its lead, the neck and
        // the collar, the near arm swinging in front of all of it, the head and the headphones.
        if (Math.abs(eye[0]) > Math.abs(eye[2]) * 1.2) {
            const ni = eye[0] > 0 ? 1 : 0, nearA = arms[ni], farA = arms[1 - ni];
            nearA.afterTee = true; farA.afterTee = false;
            // (his left arm, clamping the bag to his ribs, is all behind his body from his right:
            // only the bag's corners show, before and behind him)
            if (o.bag && ni === 1) bag(); else armWhole(farA, true);
            cupsPass(false);
            bandPart(false);
            cord(false);
            if (wm && !wm.faces) walkman();
            jeans();
            belt();
            shirt();
            if (wm && wm.faces) walkman();
            collar();
            if (HV === 'side') sideNeck(); else neck();
            collar('front');
            cord();
            if (o.bag && ni === 0) { leftHandDraw(); bag(); }
            armWhole(nearA, true);
            // (the head turned back to a camera behind his side, as the run's look back turns it: its face, not its back)
            if (HV === 'side') sideHead(); else if (HV === 'front') { frontBack(); frontFace(); } else { if (front || yawE < 1.05) { faceSkin(); hairOnFace(); faceFeatures(); hairFront(); } else { faceSide(); } }
            bandPart(true);
            cupsPass(true);
            if (HV !== 'side' && !front && yawE >= 1.05) { ears(); hair(); }
            return { psi, K };
        }
        if (front) {
            // the camera on one side of him: that side's arm the near one
            // (o.nearArm: a pose that twists one shoulder round at us, the run's postcard, names it)
            const ni = o.nearArm ?? (eye[0] > 0 ? 1 : 0), nearA = arms[ni], farA = arms[1 - ni], below = (y) => pj(T(0, y, 0))[1] > 1160;
            nearA.afterTee = true; farA.afterTee = false;
            // a hand on its cup's shell is in front of the cup when the shell faces us
            // (and so is one holding it by the rim on the side nearer us)
            const onShell = (A) => !!A.hand && len(sub(A.W, cupsF[A.i].c)) < 0.09 && (dot(cupsF[A.i].n, sub(eye, cupsF[A.i].c)) < 0 || len(sub(eye, add(A.W, mul(ownDir(A.hand.frame.u), 0.05)))) < len(sub(eye, cupsF[A.i].c)));
            if (o.bag) { leftHandDraw(); bag(); }
            // (an arm with .late, a hand up at his face holding something, goes over the face whole:
            // .late(g) first draws what it holds)
            if (!farA.late) armWhole(farA);
            // (a far hand the chest hides, swung back behind him, goes in with its arm: the shirt over it)
            const farBack = !!farA.hand && !farA.late && crossesE(eye, farA.W, CHEST);
            if (farBack) handDraw(farA);
            if (!below(1.0)) { if (wm && !wm.faces) walkman(); jeans(); belt(); if (wm && wm.faces) walkman(); }
            // (what the head, the neck or the chest hides goes in first: they are drawn over it)
            bandPart(false);
            cupsPass(false, (C) => crossesE(eye, C.c, CHEST));
            shirt();
            cord(false);
            const nearLow = nearA.E[1] < 1.2, nearWhole = !!(nearA.hand && V);
            if (nearLow && !nearWhole) armWhole(nearA);
            collar();
            if (HV === 'front') frontBack(); else if (HV !== 'side') hairBack();
            // (the far cup behind the head's mid-plane: the neck, the face and the hair go over it)
            cupsPass(false, (C) => farBehind(C) && !crossesE(eye, C.c, CHEST));
            if (HV === 'side') sideNeck(); else neck();
            collar('front');
            cord();
            if (farA.hand && !onShell(farA) && !farA.late && !farBack) handDraw(farA);
            cupsPass(false, (C) => !farBehind(C) && !crossesE(eye, C.c, CHEST));
            if (HV === 'side') sideHead();
            else if (HV === 'front') frontFace();
            else { faceSkin(); hairOnFace(); faceFeatures(); hairFront(); }
            // (from in front the band shows only over the hair: the egg it is fitted to is fuller
            // than the drawing's dome, and outside it the band would hang in the air)
            if (HV === 'front' && CMf) { const pth = new Path2D(); Cel.path(dzF(FRONTH.mass, hairZ)).forEach((q, k) => { const r = [CMf[0] * q[0] + CMf[2] * q[1] + CMf[4], CMf[1] * q[0] + CMf[3] * q[1] + CMf[5]]; if (k) pth.lineTo(r[0], r[1]); else pth.moveTo(r[0], r[1]); }); pth.closePath(); g.save(); g.clip(pth); bandPart(true); g.restore(); }
            else bandPart(true);
            cupsPass(true, (C, k) => k !== ni);
            if (farA.late) { farA.late(g); armWhole(farA, true); }
            if (nearA.late) nearA.late(g);
            if (farA.hand && onShell(farA)) handDraw(farA);
            const nv = !hidden(cupsF[ni].c), over = onShell(nearA);
            if (nv && over) cupDraw(cupsF[ni], ni ? 1 : -1);
            if (nearWhole) armWhole(nearA, true);
            else { if (!nearLow) armWhole(nearA); handDraw(nearA); }
            if (nv && !over) cupDraw(cupsF[ni], ni ? 1 : -1);
            return { psi, K };
        }
        for (const A of arms) A.afterTee = !!A.over;
        const bagBehind = o.bag && dot(turn(1.1, [-1, 0, 0]), sub(eye, T(BAG.x, 1.1, 0))) < 0;
        if (o.bag && bagBehind) { leftHandDraw(); bag(); }
        cupsPass(false);
        bandPart(false);
        // (an arm's .late, what its hand holds, goes in just before it: the hand over it)
        for (const A of arms) if (!A.over) { if (A.late) A.late(g); armWhole(A, true); }
        if (wm && !wm.faces) walkman();
        jeans();
        belt();
        const pocketA = arms.find((A) => A.pocketBack && A.hand && V);
        if (pocketA) pocketUnder(pocketA);
        if (HV !== 'side' && dot(rot([0, 0, 1]), unit(sub(eye, K.head))) > -0.72) faceSide();
        shirt();
        // (from behind only the collar's back half shows, over the nape: its front half is behind
        // the neck and the head)
        if (HV === 'side') sideNeck(); else neck();
        collar('front');
        if (wm && wm.faces) walkman();
        if (o.bag && !bagBehind) { leftHandDraw(); bag(); }
        for (const A of arms) if (A.over) { if (A.late) A.late(g); armWhole(A, true); }
        if (pocketA) pocketOver(pocketA);
        if (HV === 'side') sideHead();
        bandPart(true);
        cupsPass(true);
        if (HV !== 'side') { ears(); hair(); }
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
    // (the fingers lie over the shell's top rim, eased, their tips on the hair above the ear)
    const CUPG = { index: [20, 30, 16, 4], middle: [22, 32, 16, 0], ring: [26, 34, 16, -3], little: [30, 36, 16, -7], thumb: { out: 30, down: 30, nail: [0, 0.75, 0.66], bend: [12, 18] } };
    // the left hand going back down to the bag: loose, the fingers down and a little forward
    const LOOSE = { index: [24, 34, 18, 1], middle: [28, 38, 20, 0], ring: [32, 42, 20, -1.5], little: [36, 44, 20, -4], thumb: { out: 30, down: 22, nail: [0, 0.75, 0.66], bend: [10, 14] } };
    // a relaxed hand hanging: the fingers together in an easy curl, each a little more than the
    // one before it, the thumb easy along the index
    const RELAX = { index: [16, 24, 12, 0.5], middle: [17, 25, 12, 0], ring: [18, 26, 13, -0.5], little: [20, 27, 13, -1], thumb: { out: 22, down: 20, nail: [0, 0.75, 0.66], bend: [8, 10] } };
    // the hand in a back pocket: the fingers together and straight, a little curled round the
    // buttock; the thumb out of the pocket along its outer edge, flat on the denim
    // the hand let go as the arm drops: the fingers together, curled a little more than hanging
    const SLACK = { index: [24, 32, 16, 0.5], middle: [26, 34, 16, 0], ring: [28, 36, 17, -0.5], little: [30, 37, 18, -1], thumb: { out: 18, down: 24, nail: [0, 0.75, 0.66], bend: [10, 14] } };
    const POCKET_POSE = { index: [16, 22, 12, 1], middle: [16, 22, 12, 0], ring: [18, 24, 12, -1.5], little: [20, 26, 14, -3], thumb: { out: 46, down: -8, nail: [0, 0.4, 0.9], bend: [4, 8] } };
    const twos = (t, at = 0) => at + Math.floor((t - at) * 12 + 1e-6) / 12;
    const camFn = (C) => { const f = (x, y, z) => { const q = C.P({ x, y, z }); return [q.x, q.y, q.s]; }; f.eye = C.eye; return f; };
    // ------------------------------------------------------------------ intro B: the walk on the song
    // A step on every MEASURED beat (Song.barAt: the beats as the track has them, which wander a
    // few hundredths of a second from any one tempo), 0.62 m a step, so a cycle (two steps) is
    // 1.24 m and his right heel strikes on bar `from`'s downbeat and on every other beat after it.
    // Whatever slides behind him must slide by the same dist (not by a constant speed), or his
    // planted foot slips on the paving by the beats' wander (up to 8 cm by bar 41).
    //   walkAt(t, from = 25) → { beats, ph, dist, stride }: draw(…, { walk: { ph, stride } })
    const STEP = 0.62;
    function walkAt(t, from = 25) { const beats = 4 * (Song.barAt(t) - from); return { beats, ph: beats / 2, dist: STEP * beats, stride: 2 * STEP }; }
    // The nod on the beat: the head lowest on each beat (a little after it, the weight of it) and
    // up between; amp in radians (0.05 walking, 0.1 in the close-up). nodAt(t, amp) → draw's o.nod.
    function nodAt(t, amp = 0.05) { const b = 4 * Song.barAt(t), u = b - Math.floor(b) - 0.06; return amp * Math.pow(0.5 + 0.5 * Math.cos(TAU * u), 1.6); }

    // The title (bars 25–29, the avenue's 'title' view): he stands where he pressed PLAY, facing
    // down the avenue towards us, the headphones on, nodding on every beat with his weight easing
    // from leg to leg; on bar `setoff`'s downbeat he sets off towards `to`, a step on every beat
    // (walkAt: the right heel on the set-off's downbeat, the distance from the beats, so his
    // planted feet stay put). Drawn on twos (the camera is still).
    //   walker(g, cam, o) → { x, z, psi, ph }
    //     cam: (x, y, z) → [X, Y, s] with .eye; o: { t, camera (the shot's CelPaint camera),
    //     L(x, z) → his light there ((col, k) → rgb), light (its way), from [x, z] (default where he
    //     pressed PLAY, Walkman.RIKU), to [x, z] (default [−0.6, −0.3]), setoff (a bar, default 28),
    //     nod (its amp, default 0.07 standing, 0.04 walking), and any of draw's options }
    function walker(g, cam, o = {}) {
        const T0 = Song.B(25), tt = Song.twos(o.t, T0), set = Song.B(o.setoff ?? 28);
        const from = o.from ?? [Walkman.RIKU.x, Walkman.RIKU.z], to = o.to ?? [-0.6, -0.3];
        const Lp = Math.hypot(to[0] - from[0], to[1] - from[1]), psi = o.psi ?? Math.atan2(to[0] - from[0], to[1] - from[1]);
        const walking = tt >= set - 1e-6, w = walkAt(tt, 25), d = walking ? Math.max(0, w.dist - walkAt(set, 25).dist) : 0, u = Math.min(1, d / Lp);
        const x = from[0] + (to[0] - from[0]) * u, z = from[1] + (to[1] - from[1]) * u;
        // (standing: his weight eases from his right leg towards the middle and back over two bars)
        const bars = Song.barAt(tt), on = 0.7 + 0.3 * Math.cos(Math.PI * (bars - 25));
        const pose = walking && u < 1 ? { walk: { ph: w.ph, stride: w.stride } } : { on, turn: 0 };
        const nod = nodAt(tt, o.nod ?? (walking ? 0.04 : 0.07));
        const { t: _t, from: _f, to: _to, setoff: _s, L: Lf, ...rest } = o;
        draw(g, cam, x, z, Lf ? Lf(x, z) : (c) => c, { bag: true, hp: { k: 1 }, light: [-0.4, 0.75, -0.55], floor: true, ...rest, ...pose, psi, nod });
        return { x, z, psi, ph: walking ? w.ph : undefined };
    }

    // Riku in a set's view, as segments/introb.js calls him (its `walker`): RikuFig.walk(g, c, x, z,
    // L, { psi, dist, view, t }). c is the set's camera (Avenue's, Road's or Crossing's kind:
    // c.P({ x, y, z }) → { x, y, s }, c.eye, c.fwd, c.right); dist the metres he has walked (its
    // phase: a step each 0.62 m, his right heel down at dist 0, 1.24, …), or null: he stands, his
    // weight easing between his legs over two bars. Either way the headphones are on and he nods
    // on every beat (on twos), the walkman's lead to his ear, the bag at his left hip.
    // A view's light (VIEWS_LIGHT: its way in the world, for his cels' shade, and whether a rim):
    //   the dusk walk (side, low, lamps, roofs): the avenue's roof and the lit fronts ahead
    //   the crossing and the night wide: the floodlights and lamps overhead
    //   the road and the store's front: the store's white light ahead of him, so from behind he
    //   is in his shade with a thin light rim on his outline on the side towards it (o.rim: 0…1
    //   to set it, 0 for none; the rim is inside his line, which stays)
    const VIEWS_LIGHT = {
        side: { light: [-0.5, 0.75, -0.3] }, low: { light: [-0.5, 0.75, -0.3] }, lamps: { light: [-0.3, 0.8, -0.4] }, roofs: { light: [-0.3, 0.8, -0.4] },
        crossing: { light: [0.25, 0.9, -0.3] }, night: { light: [0.1, 0.9, -0.35] },
        // (no rim by default any more: laid along his back it covered his ink line with a pale one,
        // a sticker's edge round him, «a halo»; the stills the film follows have no rim light at all)
        road: { light: [0.1, 0.5, -1], rim: 0, store: () => [-4, 2.2, -206.5] }, front: { light: [0.25, 0.45, -1], rim: 0, store: (x, z) => [x, 1.5, z - 4] },
    };
    const RIM = { col: [236, 243, 255] }, NIGHT = ['crossing', 'night', 'road', 'front'];
    const FLOOR_SH = 'rgb(103, 119, 140)';   // the crowd's floor shade (cast/mob.js FLOOR)
    let rimCv = null;   // (scratch canvases, cleared and drawn afresh every frame: nothing carried over)
    function walk(g, c, x, z, L, o = {}) {
        const cam = (X, Y, Z) => { const p = c.P({ x: X, y: Y, z: Z }); return [p.x, p.y, p.s]; };
        cam.eye = c.eye; cam.fwd = c.fwd;
        const t = o.t ?? 0, V = VIEWS_LIGHT[o.view] ?? VIEWS_LIGHT.side, standing = o.dist === null || o.dist === undefined;
        const bars = Song.barAt(Song.twos(t)), on = 0.7 + 0.3 * Math.cos(Math.PI * (bars - 25));
        const pose = standing ? { on, turn: 0 } : { walk: { ph: o.dist / (2 * STEP), stride: 2 * STEP } };
        // (his shadow on the floor in the dusk views; at night, where the lead lights him through a
        // mask of the figure, none: o.floor sets it)
        const opt = { bag: true, hp: { k: 1 }, light: V.light, camera: c, ...pose, psi: o.psi ?? Math.PI, nod: nodAt(Song.twos(t), standing ? 0.07 : 0.04), floor: o.floor ?? !NIGHT.includes(o.view) };
        const rim = o.rim ?? V.rim ?? 0;
        if (!rim || !g || !g.canvas || typeof document === 'undefined') return draw(g, cam, x, z, L, opt);
        // the figure on a canvas of its own, its rim cut from it, both laid on g
        const cv = g.canvas, Wd = cv.width, Hd = cv.height;
        if (!rimCv || rimCv[0].width !== Wd || rimCv[0].height !== Hd) rimCv = [0, 1, 2].map(() => { const n = document.createElement('canvas'); n.width = Wd; n.height = Hd; return n; });
        const [fc, rc, tc] = rimCv, fg = fc.getContext('2d'), rg = rc.getContext('2d'), tg = tc.getContext('2d');
        for (const q of [fg, rg, tg]) { q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.clearRect(0, 0, Wd, Hd); }
        fg.setTransform(g.getTransform());
        const out = draw(fg, cam, x, z, L, opt);
        // its size and the way to the store's light on the screen (device pixels)
        const M = g.getTransform(), dev = (p) => [M.a * p[0] + M.c * p[1] + M.e, M.b * p[0] + M.d * p[1] + M.f];
        const ft = dev(cam(x, 0, z)), hd = dev(cam(x, 1.6, z)), hpx = Math.hypot(hd[0] - ft[0], hd[1] - ft[1]);
        const st = V.store ? V.store(x, z) : null, sp = st ? c.P({ x: st[0], y: st[1], z: st[2] }) : null, sd = sp ? dev([sp.x, sp.y]) : [hd[0], hd[1] - 100];
        let d = [sd[0] - hd[0], sd[1] - hd[1]]; const dl = Math.hypot(d[0], d[1]) || 1; d = [d[0] / dl, d[1] / dl];
        // (backlit: the rim runs round the top and both sides, widest towards the light)
        const rot = (v, a) => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)];
        const lw = Math.max(0.8, Math.min(2.2, hpx * 0.0062)), inset = lw * 0.9, r = Math.max(1.1, Math.min(3, hpx * 0.0075));
        const dirs = [[d, 1], [rot(d, 0.9), 0.6], [rot(d, -0.9), 0.6]];
        tg.drawImage(fc, -(inset + r) * d[0], -(inset + r) * d[1]);
        tg.globalCompositeOperation = 'destination-in';
        for (const [v, k] of dirs.slice(1)) tg.drawImage(fc, -(inset + r * k) * v[0], -(inset + r * k) * v[1]);
        rg.fillStyle = `rgb(${RIM.col.join(',')})`; rg.fillRect(0, 0, Wd, Hd);
        rg.globalCompositeOperation = 'destination-in'; rg.drawImage(fc, 0, 0); rg.drawImage(fc, -inset * d[0], -inset * d[1]);
        rg.globalCompositeOperation = 'destination-out'; rg.drawImage(tc, 0, 0);
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(fc, 0, 0); g.globalAlpha = Math.min(1, rim) * 0.75; g.drawImage(rc, 0, 0); g.restore();
        return out;
    }

    // Bar 35: his face close as he walks along the station road, eyes shut, a small smile, nodding
    // on every beat (down on the beat, up between, on twos); #08's three-quarter head, from his
    // right and in front (40° round from his front), the camera riding with him and taking two
    // thirds of his step's bob, so his head still bobs a little a step a beat in the frame (its
    // yaw held still against his shoulders' swing, as a walker's head keeps to his way); the
    // long lock of his fringe over his near cheek swung by each step, late (it drops after the
    // heel strike, springs back through the passing).
    // o: { from (default Song.B(35)), x, z (where he walks; default the pans': −0.6, Road.Z(t)),
    // L ((col, k) → rgb; default the road's light there), back(g, env, t): the street behind him
    // (default: none, the caller paints it) }. Returns the camera (CelPaint.camera).
    const CLOSE = { yaw: 40, d: 1.05, y: 1.54, f: 2000, cx: 640, cy: 380 };
    function face(g, env, t, o = {}) {
        const from = o.from ?? Song.B(35), tt = Song.twos(t, from), w = walkAt(tt, 25);
        const x = o.x ?? -0.6, z = o.z ?? (typeof Road !== 'undefined' && Road.Z ? Road.Z(t) : 0), a = (CLOSE.yaw * Math.PI) / 180;
        // (the operator keeps his face in frame: the camera takes two thirds of the head's bob)
        const RK = Mob.rig('riku', (X, Y, Z) => [X, Y, 1], x, z, { psi: Math.PI, ph: w.ph, stride: w.stride }).K, hy = RK.head[1], y = CLOSE.y + 0.65 * (hy - 1.525);
        const C = P.camera({ eye: [x - CLOSE.d * Math.sin(a), y, z - CLOSE.d * Math.cos(a)], target: [x, y - 0.03, z], f: CLOSE.f, cx: CLOSE.cx, cy: CLOSE.cy });
        const L = o.L ?? (typeof Road !== 'undefined' && Road.light ? Road.light(x, z, 1.5, t) : (c) => c);
        if (o.back) o.back(g, env, t, C);
        // the lock: down and in after each heel strike, back out through the passing
        const u = w.beats - Math.floor(w.beats), b = Math.sin(TAU * (u - 0.18)) * Math.exp(-1.2 * u);
        draw(g, camFn(C), x, z, L, { psi: Math.PI, walk: { ph: w.ph, stride: w.stride }, bag: true, camera: C, light: [-0.5, 0.75, -0.3], hp: { k: 1 }, nod: nodAt(tt, 0.1), turn: -0.3 * (RK.yawC ?? 0), face: { shut: 1, mouth: 'smile' }, lock: [-2.5 * b, 7 * b] });
        return C;
    }

    const PHONES = { x: 2.0, z: 10.0, stance: { on: 1, psi: 0, turn: -0.17 } };
    function phonesState(s) {
        const sp = (a, b) => smooth(a, b, s);
        return { reach: sp(0, 0.8), k: sp(0.9, 1.8), kf: sp(1.03, 1.96), letL: sp(1.0, 1.6), shut: sp(2.1, 2.42), mouth: s > 2.35 ? 'smile' : 'soft', nod: 0.1 * (sp(2.2, 2.65) - 0.7 * sp(2.65, 3.1)), drop: sp(2.3, 3.1) };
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
        // (reference: Burst stock photo «woman wears headphones with one hand up smiling»,
        // https://burst.shopifycdn.com/photos/woman-wears-headphones-with-one-hand-up-smiling.jpg ,
        // front three-quarters: the right hand cradles the cup on the ear from below and behind,
        // the palm to the shell, the fingers along its back towards the band, the wrist straight
        // under it; the back of the hand turned out, away from the head)
        // (the palm over the shell's back, the fingers curled up over its top rim to the hair
        // above the ear, the thumb along its front rim)
        const on = (i, Cp) => { const sd = i ? 1 : -1, u = unit(add(mul(Cp.a, 0.75), mul(Cp.b, sd * 0.66))); return { wrist: add(add(Cp.c, mul(Cp.n, -(Cp.shell + 0.018))), mul(u, -0.05)), u, w: mul(Cp.n, -1) }; };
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
        // (from the one grip to the other by the shortest turn of the hand, never through a palm
        // turned to the camera: the hand's frame turns as one, the wrist within its range)
        const turnTo = (A, Bq, u) => { const q = slerp(qOf(A.u, perp(A.w, A.u)), qOf(Bq.u, perp(Bq.w, Bq.u)), u); return { wrist: lerp3(A.wrist, Bq.wrist, u), u: unit(qRot(q, [1, 0, 0])), w: unit(qRot(q, [0, 1, 0])) }; };
        // (halfway the hand holds the cup from its outer side, the fingers up towards the band, the
        // palm to the cup and his head, the back of the hand out: never the palm to the camera)
        const midG = (i, cups) => { const Cp = cups[i], outw = unit(sub(Cp.c, lerp3(cups[0].c, cups[1].c, 0.5))), u = unit(add([0, 1, 0], mul(Cp.a, 0.5))), N = neckG(i, Cp), O = on(i, Cp); return { wrist: lerp3(N.wrist, O.wrist, 0.5), u, w: perp(outw, u) }; };
        const held = (i, cups) => (kG < 0.5 ? turnTo(neckG(i, cups[i]), midG(i, cups), kG / 0.5) : turnTo(midG(i, cups), on(i, cups[i]), (kG - 0.5) / 0.5));
        const heldPose = Hand3.blend(CUPN, CUPG, kG);
        const grip = (cups, S) => {
            const out = [null, null], sh = S.shoulder[1];
            // right: from hanging at his side (swinging forward past his hip) to its cup, with it to
            // his ear, then down and out round his shoulder towards the walkman
            const rest = { wrist: add(sh, [0.045, -0.53, 0.035]), u: [0.05, -1, 0.12], w: [1, 0, 0.15] }, G = held(1, cups);
            let A = turnTo(rest, G, st.reach);
            A.wrist = add(A.wrist, mul(S.dir(1.2, [0.2, 0, 1]), 0.1 * Math.sin(Math.PI * st.reach)));
            // the elbow: down by his side at the neck, out and a little forward as the hand goes up
            // to his ear (low: the sleeve hangs from the shoulder, not ballooning)
            const swUp = lerp3(S.dir(1.3, [0.5, -1, 0.15]), S.dir(1.3, [1, -0.5, 0.15]), kG);
            const pose = Hand3.blend(Hand3.POSES.open, heldPose, st.reach);
            out[1] = Hand3.place({ shoulder: sh, wrist: A.wrist, u: A.u, w: A.w, pose, side: 'right', ...ARM, swivel: swUp });
            // Dropping (st.drop): the arm comes down from the ear in an arc out to his side, never
            // across his chest or up past his ear. The wrist runs on one curve from the cup out past
            // his shoulder and down to his hip (its height only ever falls); the elbow leads, swung
            // down and back first, so the forearm trails it and falls out and down. The hand goes
            // slack as it leaves the cup: the fingers together in an easy curl, the wrist bent a
            // little so they droop below the forearm's line, the back of the hand out; it turns from
            // its grip on the cup by the shortest turn over the first drawings, so it never swings
            // its fingers across his face.
            if (st.drop > 0) {
                const A0 = out[1], sd = S.dir(1.3, [1, 0, 0]), fw = S.dir(1.3, [0, 0, 1]), up = [0, 1, 0], reach = (ARM.upper + ARM.fore) * 0.985;
                const W0 = A0.wrist, W1 = add(sh, mul(unit(add(add(mul(sd, 0.12), mul(up, -1)), mul(fw, 0.05))), reach));
                const out_ = unit(sub(sd, mul(fw, 0.35))), Cw = add(add(sh, mul(out_, 0.27)), mul(up, -0.1));
                const t = smooth(0, 0.75, st.drop), Wd = add(add(mul(W0, (1 - t) * (1 - t)), mul(Cw, 2 * t * (1 - t))), mul(W1, t * t));
                const sw = unit(lerp3(swUp, add(add(mul(up, -1), mul(sd, 0.35)), mul(fw, -0.35)), smooth(0, 0.3, st.drop)));
                const B0 = Hand3.place({ shoulder: sh, wrist: Wd, u: A.u, w: A.w, pose: RELAX, side: 'right', ...ARM, swivel: sw }), fa = unit(sub(B0.wrist, B0.elbow));
                const uT = unit(add(fa, mul(perp(add(mul(out_, 0.8), mul(up, -1)), fa), 1.25))), H = turnTo({ wrist: Wd, u: A.u, w: A.w }, { wrist: Wd, u: uT, w: perp(add(out_, mul(fw, 0.25)), uT) }, smooth(0.03, 0.34, st.drop));
                out[1] = Hand3.place({ shoulder: sh, wrist: Wd, u: H.u, w: H.w, pose: Hand3.blend(heldPose, SLACK, smooth(0, 0.14, st.drop)), side: 'right', ...ARM, swivel: sw });
            }
            // left: it keeps the bag under his arm, pressed to his side, the whole shot: only the
            // right hand handles the headphones (one-handed, the far cup comes up with the band)
            return out;
        };
        const L = (typeof Walkman !== 'undefined' && Walkman.LIGHT) || ((c) => c);
        return draw(g, camFn(C), PHONES.x, PHONES.z, L, { ...PHONES.stance, bag: true, camera: C, light: Walkman.LV, nod: st.nod, hp: { k: st.k, kf: st.kf }, face: { shut: st.shut, mouth: st.mouth }, grip, kCloth: o.kCloth ?? -0.1, probe: o.probe });
    }

    // ================================================================== the hip close-up: bars 33 and 45
    // His right arm in the walkman's hip view (Walkman.cam(): from his right side level with the
    // walkman, his front to the screen's right), built as street.js's pressArm is: Hand3 from his
    // right shoulder (Mob.shoulders('riku', at Walkman.RIKU, Walkman.POSE)[1]) with his build's
    // upper arm and forearm; the green sleeve's hem round the upper arm; drawn over the walkman,
    // which it passes in front of (outside it: the arm hangs out from the shoulder far enough to
    // clear the walkman's face by 3 cm).
    // HANDEDNESS: his RIGHT hand seen from his right. Swinging, it hangs with the palm to his
    // thigh, so the back of the hand faces us (w: out of his side, +x, towards the camera), the
    // fingers point down and the thumb's side (v = u × w for a right hand) is towards his front,
    // +z, the screen's right. (From the walkman's camera the hand stays under the frame's bottom
    // edge all through the swing: the wrist is at 0.79–0.84 m, the frame's bottom at the arm's
    // depth about 0.84 m; what shows is the upper arm and the forearm, cut by the frame.) Tapping,
    // the elbow comes forward and the hand back onto the walkman from in front: the back of the
    // hand still to us, the fingers pointing down and back (towards his back, the screen's left)
    // onto the door, so the thumb's side is down and to his front, the thumb tucked under there.
    // References: for the swing, Unsplash «Man walks beside a textured wall with a red sign»
    // (https://images.unsplash.com/photo-1781765751641-34ae7bf28014, mirrored: the hand at each end
    // of its swing, forearm hanging, back of the hand and the knuckles to us, the fingers loosely
    // curled under, the thumb along the index at the front); for the tap, Unsplash «person tapping
    // on traditional drum instrument» (https://images.unsplash.com/photo-1551752480-6ecf175fcd51,
    // the player's left hand mirrored: the back of the hand, the fingers bent down at the knuckles
    // onto the skin, each finger's two joint creases, the nails nearly face on where the tips meet
    // it, the thumb along the side).
    // The sleeve: from the walkman's low camera (0.92 m, 0.55 m from the arm) the hem (1.18 m) is
    // just above the frame's top at the arm's depth (1.17 m): at the top edge we see up into the
    // sleeve, its inside round the arm; when the elbow comes forward for the tap the sleeve's
    // cloth and hem enter at the top right.
    const HIPSLV = { hem: 0.158, r: 0.047, sag: 0.01 };
    // tapping: index and middle out, bent down at the knuckles and a little at the joints, the ring
    // and little fingers curled under out of the way, the thumb tucked along the index
    const TAP = { index: [45, 20, 8, 2], middle: [47, 22, 10, -2], ring: [70, 84, 46, -3], little: [72, 86, 46, -7], thumb: { out: 6, down: 46, nail: [0, 0.8, 0.6], bend: [28, 34] } };
    const hipBody = () => { const B = Mob.BUILD.riku; return { B, sh: Mob.shoulders('riku', Walkman.RIKU.x, Walkman.RIKU.z, Walkman.POSE)[1] }; };
    const faceOf = (fr) => { const n = fr.N[0] >= 0 ? fr.N : mul(fr.N, -1), S = Walkman.SIZE; return { n, at: (u, v) => add(add(add(fr.o, mul(fr.U, u)), mul(fr.D, v)), mul(n, S.d)) }; };
    const rotX = (d, a) => [d[0], d[1] * Math.cos(a) - d[2] * Math.sin(a), d[1] * Math.sin(a) + d[2] * Math.cos(a)];
    // The swing at walk phase ph (the pans' convention: his right heel on ph's integers, the right
    // arm back then and forward on the halves), ±18° about the shoulder, the elbow a little more
    // bent at the forward end, the hand following through late at each end
    function hipSwing(fr, ph) {
        const { B, sh } = hipBody(), A = 0.314, al = (p) => -A * Math.cos(TAU * (p - 0.03)) - 0.03, a = al(ph), be = 0.1 + 0.3 * smooth(-A, A, a);
        const F = faceOf(fr), clear = F.at(0, 0.056)[0] + 0.045;
        const E0 = add(sh, [0.02, -B.upper * Math.cos(a), B.upper * Math.sin(a)]), W0 = add(E0, [0.03, -B.fore * Math.cos(a + be), B.fore * Math.sin(a + be)]);
        const W = [Math.max(W0[0], clear), W0[1], W0[2]], fa = unit(sub(W, E0));
        // (the follow-through: the hand behind the forearm's swing by a few frames' worth, and the
        // fingers easing towards the thigh)
        const lag = 0.9 * (al(ph - 0.07) - a), u = unit(add(rotX(fa, lag), [-0.07, 0, 0])), w = [1, 0.05 * Math.sign(-a), 0];
        return { sh, B, wrist: W, u, w, swivel: [0.35, -0.15, -1] };
    }
    // The tap's hand: the index and middle fingertips' pads on the door's window, the fingers bent
    // down at the knuckles onto it (45°), the hand in line with the forearm, its back out to us,
    // pointing down and back along the door; the elbow forward of his hip at his lowest rib
    // (1.14 m, 23 cm in front of the shoulder), the forearm across his front to the walkman
    // (D: { uf: the hand's way in the walkman's frame [out, down, along], at: the door's point,
    // swivel }). Chosen by a search over the hand's ways with the wrist within its range
    // (flexion −40…60°, deviation ±20°), the pads on the door and the fingers at most 45° off it
    // (so they read from the camera), the elbow outside his body, lowest elbow first: with the
    // fingers straight down onto the door the elbow goes up level with the shoulder; from behind
    // (a hand to a back pocket) the fingers point into the door and read as a fist.
    function hipTap(fr, lift, B, sh, D = {}) {
        const F = faceOf(fr), n = F.n, [a, b, c] = D.uf ?? [0.494, 0.59, -0.633], u = unit(add(add(mul(n, a), mul(fr.D, b)), mul(fr.U, c)));
        const w = unit(sub(n, mul(u, dot(n, u)))), v = cross(u, w);
        const tip = Hand3.local(TAP, 0.97).tips.index, end = tip.at, on = F.at(...(D.at ?? [0.004, 0.05])), to = add(on, mul(n, tip.r * 0.9 + lift));
        const wrist = sub(to, add(add(mul(u, end[0]), mul(v, end[1])), mul(w, end[2])));
        return { sh, B, wrist, u, w, swivel: D.swivel ?? [-0.36, 0, 0.93] };
    }
    // the arm and its sleeve, drawn: placed (Hand3.place's input), the pose
    // the arm's cel shade at the hip: the light comes from his front, above and our side
    // (Walkman.LV), so on the arm hanging at his side the line between light and shade runs round
    // its far half, out of sight, and the arm would be one flat band. A cel painter puts the shade
    // on the side turned from the light as a band down the arm whatever the light's height and
    // depth (his arms in the phones shot): the arm (not the hand) is shaded by that light laid
    // nearly flat across the picture (Hand3's o.armLight), and a third of it is in shade whichever
    // way the swing turns it (o.armBand), the band on the side away from the light
    const hipArmLight = (d) => unit([d[0], d[1] * 0.15, d[2] * 0.3]);
    function hipDraw(g, o, H, pose) {
        const cam = o.cam, V = Hand3.view(cam), Lc = o.L ?? Walkman.LIGHT, css = (c, k) => P.css(Lc(P.C(c), k));
        const A = Hand3.place({ shoulder: H.sh, wrist: H.wrist, u: H.u, w: H.w, pose, side: 'right', upper: H.B.upper, fore: H.B.fore, size: 0.97, swivel: H.swivel });
        const pj = (p) => { const q = cam.fn(...p); return [q[0], q[1]]; };
        const ua = unit(sub(A.elbow, H.sh)), e1 = unit(sub([0, 0, 1], mul(ua, ua[2]))), e2 = cross(ua, e1);
        const ring = (t, r, sag) => Array.from({ length: 33 }, (_, k) => { const a = (k / 32) * TAU, c = Math.cos(a), sn = Math.sin(a); return add(add(H.sh, mul(ua, t)), add(mul(e1, r * c), mul(e2, r * sn - sag * Math.max(0, -sn)))); });
        const hemR = ring(HIPSLV.hem, HIPSLV.r, HIPSLV.sag), topR = ring(-0.03, HIPSLV.r + 0.004, 0);
        const LW = Cel.LINE * 0.9, INK = P.css(P.mix(P.C(Cel.INK), Lc(P.C(Cel.INK), 0), 0.5));
        // The sleeve, seen from below (the camera is at his hip): its hem's near edge is the higher
        // on the screen, and through the opening under it we see up the sleeve, its far wall's inside
        // round the arm coming out. So: the sleeve's outline and that inside first, then the arm
        // (which hides the hem's far edge where it comes out past it), then the cloth over the arm's
        // top with the hem's near edge along its bottom.
        const hull = P.hull([...hemR, ...topR].map(pj)).map((q) => [q[0], q[1]]), hp = hemR.map(pj);
        const body = new Path2D(); hull.forEach(([x, y], k) => (k ? body.lineTo(x, y) : body.moveTo(x, y))); body.closePath();
        const open = new Path2D(); hp.forEach(([x, y], k) => (k ? open.lineTo(x, y) : open.moveTo(x, y))); open.closePath();
        const cloth = new Path2D(); cloth.addPath(body); cloth.addPath(open);
        g.save(); g.lineJoin = 'round'; g.lineWidth = Cel.local(g, 2 * LW); g.strokeStyle = INK; g.stroke(body); g.restore();
        Cel.fill(g, hp, css(HEX.sleeveIn, -0.4));
        // the arm: bare from the hem down, one skin
        const bare = len(sub(A.elbow, add(H.sh, mul(ua, HIPSLV.hem)))) + 0.03;
        Hand3.draw(g, V.arm({ ...A, bare }), V.cam, { fill: css(Riku.C.skin, 0.3), shade: css(Riku.C.skinShade, 0.3), nail: nailAt(V, A, css('#f9e7e2', 0.5)), seed: 'hpa', light: V.dir(Walkman.LV), armLight: hipArmLight(V.dir(Walkman.LV)), armBand: 0.32 });
        g.save(); g.fillStyle = css(HEX.shirt, 0.3); g.fill(cloth, 'evenodd');
        // its shade: the side turned from the light, a hard cel edge along the arm
        const Lw = unit(Walkman.LV), sh = [];
        for (let k = 0; k <= 32; k++) { const a = (k / 32) * TAU, nrm = add(mul(e1, Math.cos(a)), mul(e2, Math.sin(a))); if (dot(nrm, Lw) < -0.05) sh.push(k); }
        if (sh.length > 1) { const S2 = [...sh.map((k) => pj(topR[k])), ...sh.slice().reverse().map((k) => pj(hemR[k]))]; g.save(); g.clip(cloth, 'evenodd'); Cel.fill(g, S2, css(HEX.shirtShade, -0.5)); g.restore(); }
        g.restore();
        // the hem's near edge (the cloth's bottom over the opening), its fold and its stitching
        const toE = (p) => sub(cam.eye, p), mid = add(H.sh, mul(ua, HIPSLV.hem)), facing = (k) => dot(sub(hemR[k], mid), toE(hemR[k])) > 0;
        const near = [], k0 = Array.from({ length: 32 }, (_, k) => k).find((k) => facing(k) && !facing((k + 31) % 32)) ?? 0;
        for (let j = 0; j <= 32 && facing((k0 + j) % 32); j++) near.push((k0 + j) % 32);
        if (near.length > 1) Cel.line(g, near.map((k) => pj(hemR[k])), { w: LW, color: INK, seed: 'hsn', taper: [0.15, 0.15], tip: 0.3 });
        const hemB = ring(HIPSLV.hem - 0.02, HIPSLV.r + 0.0008, HIPSLV.sag * 0.8), fold = near.map((k) => pj(hemB[k]));
        if (fold.length > 2) Cel.line(g, fold, { w: Cel.FINE * 0.8, color: INK, seed: 'hsb', taper: [0.4, 0.4], tip: 0.2 });
        const stR = ring(HIPSLV.hem - 0.012, HIPSLV.r + 0.001, HIPSLV.sag * 0.9), st = near.map((k) => pj(stR[k]));
        for (let k = 0; k < st.length - 1; k += 2) Cel.line(g, [st[k], st[k + 1]], { w: Cel.FINE * 0.9, color: css(HEX.shirtShade, -0.7), taper: [0, 0], tip: 1, press: 0, seed: 'hss' + k });
        return A;
    }
    /** Bar 33, the reels: his right arm swinging past between us and the walkman (o: { frame, cam, L, beats (since from, on twos), from }). */
    // The arm's beats: on twos (the shot's, o.beats) at the ends of the swing, on ones through the
    // middle of it, where the arm crosses the walkman fastest (an in-between drawing on every
    // frame there, so it never jumps the width of the walkman in one drawing)
    function armBeats(t, o, from) {
        const two = o.beats ?? 4 * (Song.barAt(Song.twos(t, from)) - Song.barAt(from)), bl = (Song.bar(Song.barAt(from) + 1) - Song.bar(Song.barAt(from))) / 4;
        const one = two + (t - Song.twos(t, from)) / bl, ph1 = (4 * (Song.barAt(from) - 25) + one) / 2;
        return Math.abs(Math.sin(TAU * (ph1 - 0.03))) > 0.55 ? one : two;
    }
    function reelsArm(g, env, t, o = {}) {
        const fr = o.frame ?? Walkman.frame(), from = o.from ?? Song.B(33), beats = armBeats(t, o, from);
        const ph = (4 * (Song.barAt(from) - 25) + beats) / 2;
        return hipDraw(g, { ...o, cam: o.cam ?? Walkman.cam() }, hipSwing(fr, ph), WALK_HAND);
    }
    /**
     * Bar 45, the tape: from the swing his hand comes over the walkman and taps its door twice with
     * the index and middle fingertips (o.taps: in beats from o.from, default the third and fourth
     * beats, [2, 3]), then goes back to the swing. o as reelsArm's.
     */
    function tapArm(g, env, t, o = {}) {
        const fr = o.frame ?? Walkman.frame(), from = o.from ?? Song.B(45), two = o.beats ?? 4 * (Song.barAt(Song.twos(t, from)) - Song.barAt(from)), taps = o.taps ?? [2, 3];
        // (on ones while it swings, as reelsArm, and all the way while it comes in to the walkman
        // and goes back out, as it crosses his outline; on twos while the hand is at the walkman)
        const last0 = taps[taps.length - 1], bl = (Song.bar(Song.barAt(from) + 1) - Song.bar(Song.barAt(from))) / 4, one = two + (t - Song.twos(t, from)) / bl;
        const travel = (one >= taps[0] - 1.05 && one <= taps[0] - 0.35) || (one >= last0 + 0.3 && one <= last0 + 1.2);
        const b1 = armBeats(t, o, from), beats = travel ? one : two < taps[0] - 1.05 || two > last0 + 0.3 ? b1 : two;
        const phAt = (b) => (4 * (Song.barAt(from) - 25) + b) / 2, ph = phAt(beats), last = taps[taps.length - 1];
        // in from the forward end of the swing a beat before the first tap (the swing held there
        // while the elbow bends and the hand comes back onto the walkman), out after the last back
        // into the swing (the shot is cut on the bar: the default taps leave as it ends)
        const phF = Math.floor(phAt(taps[0] - 0.5) - 0.53) + 0.53, k = smooth(taps[0] - 1.05, taps[0] - 0.35, beats) * (1 - smooth(last + 0.3, last + 1.2, beats));
        const S = hipSwing(fr, beats < taps[0] ? Math.min(ph, phF) : ph);
        if (k <= 0.001) return hipDraw(g, { ...o, cam: o.cam ?? Walkman.cam() }, S, WALK_HAND);
        // the fingertips 2.5 cm off the door between the taps, on it at each
        const dt = Math.min(...taps.map((b) => Math.abs(beats - b))), lift = 0.025 * Math.pow(smooth(0, 0.42, dt), 0.8);
        const Tp = hipTap(fr, lift, S.B, S.sh, o.dev), q = slerp(qOf(unit(S.u), perp(S.w, unit(S.u))), qOf(Tp.u, perp(Tp.w, Tp.u)), k);
        // (the elbow goes from where the swing has it, behind the arm's line, to where the tap has
        // it, in front of him: its place is blended, not the side it bends to, so it never flips)
        const elbow = (H) => Hand3.place({ shoulder: H.sh, wrist: H.wrist, u: H.u, w: H.w, pose: WALK_HAND, side: 'right', upper: H.B.upper, fore: H.B.fore, size: 0.97, swivel: H.swivel }).elbow;
        const E = lerp3(elbow(S), elbow(Tp), k);
        const H = { sh: S.sh, B: S.B, wrist: lerp3(S.wrist, Tp.wrist, k), u: unit(qRot(q, [1, 0, 0])), w: unit(qRot(q, [0, 1, 0])), swivel: sub(E, S.sh) };
        return hipDraw(g, { ...o, cam: o.cam ?? Walkman.cam() }, H, Hand3.blend(WALK_HAND, TAP, smooth(0, 0.8, k)));
    }


    // ================================================================ verse 1: the store
    // segments/verse1.js (bars 57–73), in the views of sets/konbini.js. cam is the view's camera as
    // the lead's camOf gives it ((x, y, z) → [X, Y, s] with .eye); the hands are drawn through the
    // view's own CelPaint camera, Konbini.cam(view).
    //   store(g, cam, x, z, L, { view, t, d, psi, take, env })   'enter' (the walk, the take, the
    //                                                             opening) and 'stop' (held, still)
    //   eyes(g, cam, x, z, L, { t, from })                      'eyes': his face over the magazine
    //   overHands(g, c, pose, L, o)                              his hands on the magazine he holds,
    //                                                             drawn after Konbini.fore
    //   slip(g, cam, x, z, L, { t, from })                      'feet': the trainer slides back
    // Where he reads: his eye where the view 'over' has it (Konbini.VIEWS.over.eye: 0.78, 1.6,
    // 1.62), facing down the aisle to her (+z, psi 0). Konbini.held(lower) is the magazine in his
    // hands there and Konbini.fallen starts from held(1), so 'over', 'eyes', 'stop' and 'feet' are
    // one pose seen four ways. The headphones are round his neck in the store (chorus 1 tears them
    // off his neck at the door) and the shop's bag is under his left arm, as on the walk.
    const READ = { x: 0.77, z: 1.535, psi: 0 }, READ_STANCE = { psi: 0, on: 0.55, turn: 0 };
    // The store's light: the tubes over the aisle (x 0.95, a row every 1.5 m: the nearest just ahead
    // of him and a little to his right), so his lit side is up, ahead and towards the gondola and his
    // shade towards the window. If the caller's L does not take k (it gives the paint as it is), the
    // store's own: the lit side the paint itself, the side turned away darker and a little cool (the
    // tubes' white come back off the cream walls).
    const STORE = { light: [0.3, 0.9, 0.45], cool: [176, 190, 190] };
    function storeL(L) {
        const a = L([150, 150, 150], 0.3), b = L([150, 150, 150], -0.5);
        if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) > 3) return L;
        return (col, k = 0) => { const kk = clamp(k, -1, 1), v = kk >= 0 ? 1 + 0.03 * kk : 1 + 0.3 * kk; return P.mix(col.map((c) => c * v), STORE.cool, kk < 0 ? -0.2 * kk : 0); };
    }
    const nowK = (g) => (g && g.getTransform ? Math.hypot(g.getTransform().a, g.getTransform().b) : 1);
    // A nail only where a fingertip is 14 px across or more in the 1440 frame: smaller, its outline
    // closes into a dark mark (V: Hand3.view of the shot's camera, A: the arm in the world, col: the
    // nail's paint). (A tip is 1.1 cm across.)
    const nailAt = (V, A, col) => { const z = V.pt(A.wrist)[2]; return z > 0 && (0.011 * V.cam.f) / z >= 14 ? col : undefined; };

    // THE HOLD: his two hands on the open magazine (the grips table's «holding a flat thing by its
    // lower corner to read it», .claude/skills/hands, and its study, cast/hands.js EDGE_HOLD). Each
    // hand holds its half by the lower outer corner as for a handshake: the palm to the half's
    // fore-edge, the knuckles' row beside the edge just above the corner; the index (on top, lifted
    // a little) and the middle finger bent at the knuckle across the half's outside (the cover),
    // their backs out; the ring and little fingers folded under the foot edge, the little finger in
    // front of the ring finger's tip; the thumb over the edge and across the page he reads.
    // Handedness: he faces +z, so his right is +x; Konbini's half R (E_R ≈ +x) is on his right and
    // his RIGHT hand holds it, his LEFT hand half L. For a right hand cast/hand3.js puts the thumb at
    // v = u × w: with u (the hand's way) through the page away from him and up the edge, and w (the
    // back of the hand) out along E_R, v comes out up the edge: the thumb up, as the study's (a LEFT
    // hand seen from in front, its thumb up too). The left hand is the mirror (v = w × u, w along E_L).
    // Seen from in front of him ('eyes') the index and middle lie across the cover with their backs
    // to us and the folded two show under the edge, the thumb hidden behind the page; from behind
    // him ('stop') the thumb on the page and the edge of the hand, the fingers hidden.
    // References: the study EDGE_HOLD (a left hand, from in front); from in front, a man reading a
    // newspaper (Unsplash, https://images.unsplash.com/photo-1603614486387-276f74fcbe2a: his left
    // hand on our right, the fingers round the edge onto the outside, their backs and knuckles to
    // us, the thumb inside); from the reader's eye, Burst's «two hands hold a book open to read»
    // (the thumbs across the pages towards the spine, the fingers behind).
    // The numbers, in the half's own frame (Konbini.spreadAt: E out to the fore-edge, S up the
    // spine, N off the page towards him), fitted by a search (every pad on its face, no bone in the
    // paper): the hand's way u = −N + 1.0 S; the index knuckle 3.5 cm up the edge from the corner,
    // 1.2 cm out from it and 0.6 cm off the cover. The index and middle are arched at their middle
    // joints (40° and 34°: a finger straight from the knuckle reads, from in front, as one pointing
    // at the cover), their knuckles bent until the pads touch: the index's pad lies on the cover 7 cm
    // in from the edge and 3.7 cm up, the middle's 7 cm in along the foot edge, the ring and little
    // under it, the thumb lying across the page towards the spine, its pad 7 cm in and 4 cm up (as
    // the Burst reader's thumbs: seen from behind him a thumb that rises up the edge reads as a
    // thumbs-up).
    const HOLD = { index: [58, 40, 20, 5], middle: [78, 34, 16, 0], ring: [86, 96, 58, -2], little: [84, 96, 52, -6], thumb: { out: 28, down: 54, nail: [-0.9, 0, 0.4], bend: [4, 8] } };
    const HOLD_AT = { u: 1.0, up: 0.035, out: 0.012, off: 0.006 };
    // the hold on any edge of a flat thing: at (where the index knuckle goes along the edge), out
    // (from the thing out past the edge), along (the edge's way the thumb goes), face (the normal of
    // the face the thumb lies on), t (the thing's thickness); the thumb's side is the hand's own
    // (v = u × w for a right hand, w × u for a left one), so if it comes out against `along` the
    // edge is taken the other way
    function edgeGrip(at, out, along, face, side, t = Konbini.MAG.t) {
        const way = (al) => { const u = perp(add(mul(face, -1), mul(al, HOLD_AT.u)), out); return { u, v: side === 'right' ? cross(u, out) : cross(out, u) }; };
        let { u, v } = way(along);
        if (dot(v, along) < 0) ({ u, v } = way(mul(along, -1)));
        const kn = mul(Hand3.FINGERS.index.at, 0.97), k = add(add(at, mul(out, HOLD_AT.out)), mul(face, -(t + HOLD_AT.off)));
        return { wrist: sub(k, add(add(mul(u, kn[0]), mul(v, kn[1])), mul(out, kn[2]))), u, w: out, side };
    }
    function holdHand(geo, i, up = HOLD_AT.up) {
        const hf = geo.halves[i], S = unit(geo.S);
        return edgeGrip(add(geo.at(hf, 1, 0, 0), mul(S, up)), unit(hf.E), S, hf.N, i ? 'right' : 'left');
    }
    // the arms to it, [left, right]: the elbows down by his sides, out a little and not back (an
    // elbow back past his side plane puts the arm over his back from behind, and its hand with it)
    const yawDir = (d, psi) => { const c = Math.cos(psi), s = Math.sin(psi); return [d[0] * c + d[2] * s, d[1], -d[0] * s + d[2] * c]; };
    function holdArms(geo, sho, psi = 0, pose = HOLD, boxes, grips) {
        return [0, 1].map((i) => armTo(grips?.[i] ?? holdHand(geo, i), sho[i], psi, pose, boxes));
    }
    function armTo(h, sh, psi, pose, boxes) {
        const B = Mob.BUILD.riku, sd = h.side === 'right' ? 1 : -1;
        const A = Hand3.place({ shoulder: sh, wrist: h.wrist, u: h.u, w: h.w, pose: h.pose ?? pose, side: h.side, upper: B.upper, fore: B.fore, size: 0.97, swivel: h.swivel ?? yawDir([sd * 0.7, -1, 0.12], psi) });
        if (boxes) A.behind = boxes;
        return A;
    }
    // his shoulders where he stands, as the figure has them (the crowd rig's, in by SHO_IN)
    function shouldersAt(x, z, o) {
        const q = opts(o), K0 = Mob.rig('riku', (X, Y) => [X, Y, 1], x, z, q).K, m = mul(add(K0.sho[0], K0.sho[1]), 0.5);
        return K0.sho.map((p) => { const d = sub(m, p), h = Math.hypot(d[0], d[2]) || 1, q2 = [p[0] + (d[0] / h) * SHO_IN, p[1], p[2] + (d[2] / h) * SHO_IN], w = yawDir([q2[0], 0, q2[2]], q.psi); return [x + w[0], q2[1], z + w[2]]; });
    }
    // the magazine's halves as boxes the hands go behind (Hand3's o.behind), three to a half so the
    // pages' bow is followed
    function magBoxes(geo, V) {
        const M = Konbini.MAG, out = [];
        for (const hf of geo.halves) {
            const E = unit(hf.E), S = unit(geo.S), N = hf.N;
            for (const [s0, s1] of [[0, 0.45], [0.45, 0.75], [0.75, 1]]) out.push(V.box({ c: geo.at(hf, (s0 + s1) / 2, 0.5, M.t / 2), ax: [E, S, N], h: [((s1 - s0) / 2) * M.w + 0.002, M.h / 2 + 0.001, M.t / 2 + 0.0008] }));
        }
        return out;
    }
    // drawn on a canvas of its own and laid on g softened (out of focus as the magazine is: Konbini
    // blurs it 10 px in 'over' and 5 in 'eyes'); the scratch canvas is cleared and drawn afresh
    let softCv = null;
    function softly(g, px, fn) {
        if (!px || !g || !g.canvas || typeof document === 'undefined') return fn(g);
        const cv = g.canvas;
        if (!softCv || softCv.width !== cv.width || softCv.height !== cv.height) { softCv = document.createElement('canvas'); softCv.width = cv.width; softCv.height = cv.height; }
        const sg = softCv.getContext('2d');
        sg.setTransform(1, 0, 0, 1, 0, 0); sg.filter = 'none'; sg.globalAlpha = 1; sg.globalCompositeOperation = 'source-over'; sg.clearRect(0, 0, cv.width, cv.height);
        sg.setTransform(g.getTransform());
        const out = fn(sg);
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = `blur(${(px * nowK(g)).toFixed(2)}px)`; g.drawImage(softCv, 0, 0); g.restore();
        return out;
    }
    const SOFT = { over: 10, eyes: 5 };
    // a layer drawn on a canvas of its own (cleared, in g's transform) and laid on g as it is
    const scratchCv = {};
    function scratch(g, id, fn) {
        if (!g || !g.canvas || typeof document === 'undefined') return;
        const cv = g.canvas;
        let sc = scratchCv[id];
        if (!sc || sc.width !== cv.width || sc.height !== cv.height) { sc = scratchCv[id] = document.createElement('canvas'); sc.width = cv.width; sc.height = cv.height; }
        const sg = sc.getContext('2d');
        sg.setTransform(1, 0, 0, 1, 0, 0); sg.globalCompositeOperation = 'source-over'; sg.globalAlpha = 1; sg.filter = 'none'; sg.clearRect(0, 0, sc.width, sc.height);
        sg.setTransform(g.getTransform());
        sg.save(); fn(sg); sg.restore();
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(sc, 0, 0); g.restore();
    }
    /**
     * His two hands on the magazine he holds open (the hold above), for a view that sees the hands
     * in front of the magazine: call it after Konbini.fore. c: the view's camera (Konbini.cam(view),
     * or the lead's camOf of it with o.view); pose: the magazine's (Konbini.held(lower)); L: the
     * store's light on a paint. Each forearm and hand is one skin; where the magazine is between the
     * camera and the hand (the thumbs, seen from in front) it is hidden. Softened as the magazine is
     * in that view (o.soft overrides). Returns the two arms (Hand3's), [left, right].
     */
    function overHands(g, c, pose, L, o = {}) {
        const C = c && c.right ? c : Konbini.cam(o.view ?? (c && c.view) ?? 'over'), V = Hand3.view(C), Ls = storeL(L ?? ((col) => col)), geo = Konbini.spreadAt(pose ?? Konbini.held(C.view === 'eyes' ? 0.7 : 1));
        const arms = holdArms(geo, shouldersAt(READ.x, READ.z, READ_STANCE), READ.psi, o.hand ?? HOLD), boxes = magBoxes(geo, V);
        const css = (col, k) => P.css(Ls(P.C(col), k));
        const paint = (A) => ({ fill: css(HEX.skin, 0.3), shade: css(R0.skinShade, 0.3), nail: nailAt(V, A, css('#f9e7e2', 0.5)), seed: 'mh' + A.side, light: V.dir(STORE.light) });
        const foot = footBand(g, C, geo);
        softly(g, o.soft ?? SOFT[C.view] ?? 0, (gg) => {
            // where the magazine's corner is in front of the crook of a hand (the thumb and its root
            // behind the page) the back cover's white foot shows inside the hand's outline, and its
            // barcode there reads as a hole through the hand: the foot is laid there plain, in its own
            // paint (read off the painted magazine), under the hand as it shows
            if (foot) scratch(gg, 'foot', (pg) => {
                for (const A of arms) Hand3.draw(pg, V.arm(A), V.cam, { ...paint(A), nail: undefined });
                pg.globalCompositeOperation = 'source-in'; pg.fillStyle = foot.col;
                pg.beginPath(); foot.quad.forEach(([x, y], i) => (i ? pg.lineTo(x, y) : pg.moveTo(x, y))); pg.closePath(); pg.fill();
                // the cover's foot edge and fore-edge, inked where they cross in front of the hand
                pg.globalCompositeOperation = 'source-atop';
                Cel.line(pg, foot.edge, { w: Cel.FINE, color: P.css(Ls(P.C(Cel.INK), 0)), taper: [0, 0], tip: 1, seed: 'mh/foot' });
            });
            for (const A of arms) Hand3.draw(gg, V.arm(A), V.cam, { ...paint(A), behind: boxes });
        });
        return arms;
    }
    // The back cover's white foot (Konbini: half L's outside, its lower 18 %, the barcode at its outer
    // end) as the camera sees it near the fore-edge, where his left hand holds it: its outline on the
    // screen and its paint as painted (a pixel of it half way along, clear of the hand and of the
    // print). None if the camera sees the pages of that half, or the frame cannot be read.
    function footBand(g, C, geo) {
        const hf = geo.halves[0], M = Konbini.MAG;
        if (!g || !g.getImageData || dot(hf.N, sub(C.eye, geo.at(hf, 0.5, 0.5))) > 0) return null;
        const pt = (s, v) => C.pt(geo.at(hf, s, v, M.t)), quad = [pt(0.55, -0.01), pt(1.01, -0.01), pt(1.01, 0.18), pt(0.55, 0.18)];
        const edge = [...Array.from({ length: 10 }, (_, i) => pt(0.55 + (0.45 * i) / 9, 0)), ...Array.from({ length: 6 }, (_, i) => pt(1, (0.2 * (i + 1)) / 6))];
        const q = pt(0.5, 0.15), m = g.getTransform(), X = Math.round(m.a * q[0] + m.c * q[1] + m.e), Y = Math.round(m.b * q[0] + m.d * q[1] + m.f);
        if (X < 0 || Y < 0 || X >= g.canvas.width || Y >= g.canvas.height) return null;
        const d = g.getImageData(X, Y, 1, 1).data;
        return { quad, edge, col: `rgb(${d[0]}, ${d[1]}, ${d[2]})` };
    }
    // 'eyes' (bars 62–64, 102.13–105.42 s): close on his face from his front right, over the top of
    // the magazine (held at 0.7). His eyes go up to her, back down to the page, up again and held:
    // on twos, each look two drawings (the irises half way, then there), the lids lowered on the
    // page, the head a little less bowed when he looks up. (The hands are drawn after Konbini.fore:
    // overHands.) o.lower / o.pose: the magazine's, as the lead gives Konbini.held (0.7 by default).
    const LOOK = { page: { look: [2, 9], shut: 0.45, nod: 0.2 }, her: { look: [-0.5, -2], shut: 0, nod: 0.14 }, at: [[0, 0], [1, 1], [3, 0], [5, 1]] };
    function gazeAt(b, bl) {
        const dr = 1 / 12 / bl;   // (a drawing on twos, in beats)
        let k = 0;
        for (const [at, to] of LOOK.at) { if (b < at) break; k = b < at + dr ? (k + to) / 2 : to; }
        return k;
    }
    function eyes(g, cam, x, z, L, o = {}) {
        const from = o.from ?? Song.B(62), t = o.t ?? from, tt = Song.twos(t, from), bl = (Song.B(63) - Song.B(62)) / 4, k = gazeAt((tt - from) / bl, bl);
        const A = LOOK.page, Bq = LOOK.her, pose = o.pose ?? Konbini.held(o.lower ?? 0.7), geo = Konbini.spreadAt(pose), C = Konbini.cam('eyes'), V = Hand3.view(C);
        return draw(g, cam, READ.x, READ.z, storeL(L), {
            ...READ_STANCE, camera: C, light: STORE.light, hp: { k: 0 }, bag: true, nod: lerp(A.nod, Bq.nod, k),
            face: { look: [lerp(A.look[0], Bq.look[0], k), lerp(A.look[1], Bq.look[1], k)], shut: lerp(A.shut, Bq.shut, k) },
            grip: (cw, Bd) => holdArms(geo, Bd.shoulder, 0, HOLD, magBoxes(geo, V)),
        });
    }

    // 'stop' (bars 70–72): time stopped, nothing moves: he stands where he reads, the magazine open
    // in both hands under his chin (held(1)), looking at her down the aisle; seen from by the
    // gondola's near end, from behind him and a little to his right (the view's camera sees his
    // back, the magazine's right fore-edge past his side, his right thumb on its page). Konbini paints
    // no magazine in 'stop': it is painted here, before him (o.env: the scene's env, for the
    // magazine's sprite; without it the scale is read off g).
    // In 'stop' (from behind him, his right hand some 25 px tall) the hold at the corner showed the
    // ring and little fingers curled under the page's foot, and from behind the hand read as a lump:
    // there his right hand holds the fore-edge higher (its index knuckle 9 cm up it, not 3.5), so the
    // fingers round the edge are behind the page and the hand reads as one shape from behind: the
    // wrist, the knuckles' edge along the fore-edge, the thumb lying on the page from its root. (Time
    // is stopped in that shot and it comes after a cut: the hand need not match 'eyes' to the cm.)
    // At 1× that hand is some 30 px and its thumb 4 px across, over a page Konbini lights by how far
    // it looks up (held up to read, 0.87 of the paper's white): under the print finish the page and
    // the skin came out the same warm beige and the hand read as an outline on paper. So here the
    // page is laid as white as the pages lying open in 'feet' (page: a filter on its sprite) with
    // its columns of text as grey bands (Konbini's print), his skin takes its shade wherever it is
    // turned from the tubes by more than a little (shadeAt: the tubes are ahead of him and above,
    // so from behind him the light is on the thumb's top and the hand's upper edge, the rest of it
    // in the shade tone), and the hand's outline is inked where the thumb lies on the page with the
    // rest of the hand behind the page beside it (Hand3's frontInk: without it the thumb's upper
    // edge had no line, and at 1× its tip curled into a hook). The fingers stay out of sight: they
    // lie on the cover, on the far side of the page from this camera.
    const STOP_AT = { up: 0.09, shadeAt: 0.45, page: 'brightness(1.2)' };
    function stopped(g, cam, L, o) {
        const C = Konbini.cam('stop'), V = Hand3.view(C), pose = Konbini.held(1), geo = Konbini.spreadAt(pose);
        g.save(); g.filter = STOP_AT.page;
        Konbini.magazine(g, o.env ?? { k: nowK(g) }, 'stop', { pose, print: true });
        g.restore();
        return draw(g, cam, READ.x, READ.z, storeL(L), { ...READ_STANCE, camera: C, light: STORE.light, hp: { k: 0 }, bag: true, nod: 0.1, floor: true, skinShadeAt: STOP_AT.shadeAt, frontInk: true, grip: (cw, B) => holdArms(geo, B.shoulder, 0, HOLD, magBoxes(geo, V), [null, holdHand(geo, 1, STOP_AT.up)]) });
    }
    /**
     * Riku in the store's views of verse 1, as segments/verse1.js calls him (its riku()):
     * store(g, cam, x, z, L, { view, t, d, psi, still, take, env }).
     *   'enter' (bars 57–59): x, z, d (metres walked), psi as the segment's rikuAt has them; take: the
     *           time he takes the magazine (bar 58's third beat, Song.B(58, 2): B counts beats from 0).
     *   'stop'  (bars 70–72): where he reads (x, z, psi are not used).
     */
    function store(g, cam, x, z, L, o = {}) {
        if (o.view === 'stop') return stopped(g, cam, L, o);
        return enterShot(g, cam, x, z, L, o);
    }

    // ---- 'enter' (bars 57–59, 93.92–97.17 s), from in front of her mark back down the aisle. He
    // comes up the aisle towards us from the doors a step a beat (from ENTER.in along the line to
    // ENTER.to, as the segment's rikuAt), the fifth step shorter and slower: he slows at the rack. He
    // turns to it (to his left), stoops a little, and his right hand takes the monthly (Konbini's
    // copy, its spine at the +z edge: the rack's front copy at z = ENTER.copy.z) by its top on bar
    // 58's third beat (o.take); he lifts it out of the tier upright, its cover to him, and turns back
    // up the aisle with it before his chest; his left hand takes its left edge low, the front cover
    // is turned over to the right (a magazine bound on the right opens to the right: his right hand
    // leaves the top and catches the cover's edge low) and by the cut he holds it open in both
    // hands, reading (held(0)), as 'over' opens on.
    // The take: THE TAKE below (by the top, near the spine corner).
    // The rack's front copy stays painted in the tier (the copy behind it is the same cover).
    // (references: for the hold, as above; for the cover turned over, Burst's «hands hold a novel
    // and turn the page» (https://burst.shopifycdn.com/photos/hands-hold-a-novel-and-turn-the-page.jpg:
    // the turning hand's thumb under the leaf's edge, the leaf curving over); none found for taking a
    // magazine off a sloping tier, so that hand is built as a body (the hands skill, 4b): THE TAKE.)
    const ENTER = { in: [0.6, -1.6], to: [0.8, 1.7], last: 0.4, take: [0.76, 1.56], copy: { z: 1.611, D: 0.026, a: 19.6 * Math.PI / 180, t: 0.013 } };
    const STEPM = 0.62;
    // the copy on the tier: its cover's lower corner at the spine (o), up its face (up), its normal (n)
    function rackCopy() {
        const R = ENTER.copy, c1 = Math.cos(R.a), s1 = Math.sin(R.a), M = Konbini.MAG;
        return { o: [0.194 + c1 * R.D, 0.797 + s1 * R.D, R.z + M.w / 2], up: [-s1, c1, 0], n: [c1, s1, 0], t: R.t };
    }
    // THE TAKE: his right hand takes the copy off the tier by its top, near the spine corner, as one
    // takes a magazine from a sloping rack: the web of the hand on the top edge, the thumb flat down
    // the cover (its pad 6 cm under the top and 7 cm in from the spine), the four fingers spread
    // over the top edge and down behind the copy (in the 2.6 cm between it and the copy behind it;
    // the index's, middle's and ring's pads 5 cm down, the little's 2.5); the hand square into the
    // copy along the cover's normal (20° below level) and the forearm along it: the wrist straight
    // (14° off), as he stands back from the tier (ENTER.take x 0.76) and reaches with his arm nearly
    // straight, stooped a little. Handedness: he faces −x at the rack, so his right is +z, the
    // spine's side; with u into the copy and w (the back of the hand) up the copy, a right hand's
    // thumb (v = u × w) comes out at −z, away from the spine, which puts the little finger by the
    // spine. Seen from the 'enter' camera (up the aisle, from the spine's side, above): the arm
    // straight to the copy's top, the thumb along the cover, the back of the hand on the top edge,
    // the index and middle out of sight behind the copy (copyBox), the ring's and little's tips
    // showing past the spine's edge behind it. No photograph of this grip was found; it is worked
    // out from the grip's anatomy and the tier's measurements (the index knuckle 6 cm in from the
    // spine, 3 cm over the top edge, 4 mm behind the cover; each finger's knuckle bent until its pad
    // is just behind the copy, the thumb turned until its pad lies on the cover, no bone through the
    // copy), and its look checked from the camera bone by bone. (It was a handshake grip on the
    // spine edge before, then a pinch from above with the wrist bent 60°: from this camera, the
    // back of a fist with the thumb hooked over, then a claw.) He lifts it so, by the top
    // (takeGrip on the magazine's own cover, magFrame), and carries it so to his chest.
    const TAKE = { index: [60, 24, 10, 12], middle: [64, 22, 10, 2], ring: [58, 24, 12, -10], little: [27, 44, 22, -18], thumb: { out: 16, down: 60, nail: [-0.95, 0, -0.3], bend: [4, 6] } };
    const TAKE_AT = { al: 0, s: 0.06, h: 0.03, d: -0.004 };
    // F: the closed magazine's cover as a frame: o its lower corner at the spine, up, across (from the
    // spine to the fore-edge), n (out of the cover). The thumb comes out along across: up × n = across.
    function takeGrip(F) {
        const M = Konbini.MAG, u = unit(add(mul(F.n, -Math.cos(TAKE_AT.al)), mul(F.up, -Math.sin(TAKE_AT.al)))), w = perp(F.up, u), v = cross(u, w);
        const kn = mul(Hand3.FINGERS.index.at, 0.97), k = add(add(add(F.o, mul(F.across, TAKE_AT.s)), mul(F.up, M.h + TAKE_AT.h)), mul(F.n, TAKE_AT.d));
        return { wrist: sub(k, add(add(mul(u, kn[0]), mul(v, kn[1])), mul(w, kn[2]))), u, w, side: 'right', pose: TAKE };
    }
    // the cover's frame of the copy on the tier, and of the magazine in his hand (spreadAt: the cover is
    // half R's outside; closed, the two halves lie together along N)
    const rackFrame = (R) => ({ o: R.o, up: R.up, n: R.n, across: [0, 0, -1] });
    const magFrame = (geo) => { const R = geo.halves[1], M = Konbini.MAG; return { o: geo.at(R, 0, 0, M.t), up: unit(geo.S), n: mul(R.N, -1), across: unit(R.E) }; };
    // the copy on the tier as a box the hand goes behind (its fingers behind it)
    function copyBox(R, V) {
        const M = Konbini.MAG, across = [0, 0, -1];
        return V.box({ c: add(add(add(R.o, mul(across, M.w / 2)), mul(R.up, M.h / 2)), mul(R.n, -R.t / 2)), ax: [across, R.up, R.n], h: [M.w / 2, M.h / 2, R.t / 2] });
    }
    const qq = (h) => qOf(unit(h.u), perp(h.w, unit(h.u)));
    function mixGrip(a, b, k) {
        if (k <= 0) return a;
        if (k >= 1) return b;
        const q = slerp(qq(a), qq(b), k);
        return { wrist: lerp3(a.wrist, b.wrist, k), u: unit(qRot(q, [1, 0, 0])), w: unit(qRot(q, [0, 1, 0])), side: b.side, pose: Hand3.blend(a.pose ?? HOLD, b.pose ?? HOLD, k), swivel: a.swivel && b.swivel ? lerp3(a.swivel, b.swivel, k) : b.swivel ?? a.swivel };
    }
    const gripOf = (A) => A && { wrist: A.wrist, u: A.frame.u, w: A.frame.w, side: A.side, pose: A.pose, swivel: sub(A.elbow, A.shoulder) };
    // his right hand hanging at his side, easy (RELAX): the palm in, the thumb forward
    const hangR = (sh, psi) => ({ wrist: add(sh, yawDir([0.035, -0.525, 0.035], psi)), u: yawDir([0.04, -1, 0.08], psi), w: yawDir([1, 0, -0.15], psi), side: 'right', pose: RELAX, swivel: yawDir([0.3, -1, -0.25], psi) });
    // the closed magazine upright before his chest, its cover to him, the spine on his right
    // (spreadAt with open 0: the halves both along N from the spine; psi = his heading + 90° turns the
    // cover, half R's outside, to face him), turned CARRY (−0.3 rad) about the spine, its fore-edge
    // a little towards him: as he turns from the rack to the aisle the 'enter' camera sees first its
    // front, then its back, and it is edge-on once on the way; square to him that fell on a drawing
    // (the hand pinching a line), turned so it falls between two (each sees it 17° or more open). Low (its top at 1.24 m, below his chin; his eye is at 1.50): he carries
    // it by its top (THE TAKE) with his forearm level and looks down at the cover; it rises to his
    // eyes as it opens. (At 1.3 his hand on the top was before his mouth and his arm went over his
    // face.)
    const CARRY = -0.3;
    // (open a hair, 0.003: shut flat its two halves are equally far from the camera and
    // Konbini's paintSpread, painting the far half first, lays the pages of half R over the back
    // cover when its back is to the camera; the hair puts the nearer half last, as it should be)
    function chestPose(x, z, psi) { const f = yawDir([0.09, 0, 0.3], psi); return { C: [x + f[0], 1.1, z + f[2]], beta: Math.PI / 2, psi: psi + Math.PI / 2 + CARRY, open: 0.003, bow: 0 }; }
    function enterState(t, o) {
        const T0 = Song.B(57), take = o.take ?? Song.B(58, 2), bl = (Song.B(58) - Song.B(57)) / 4, tt = Song.twos(t, T0);
        const bb = (tt - T0) / bl, b = (tt - take) / bl;
        const [ix, iz] = ENTER.in, [rx, rz] = ENTER.to, Lp = Math.hypot(rx - ix, rz - iz), psiW = Math.atan2(rx - ix, rz - iz);
        // a step a beat to the fourth, then the fifth, shorter, eased out
        const e = smooth(4, 5.2, bb), d = bb <= 4 ? STEPM * bb : 4 * STEPM + ENTER.last * e, ph = bb <= 4 ? bb / 2 : 2 + 0.5 * e;
        const u = Math.min(1, d / Lp), at = [ix + (rx - ix) * u, iz + (rz - iz) * u];
        if (bb < 5.2 - 1e-6) return { walk: true, x: at[0], z: at[1], psi: psiW, ph, b };
        // turned to the rack and stepped in to it; then back to where he reads
        const kIn = smooth(-0.9, -0.25, b), kOut = smooth(0.3, 1.05, b);
        const p0 = lerp3([at[0], 0, at[1]], [ENTER.take[0], 0, ENTER.take[1]], kIn), p = lerp3(p0, [READ.x, 0, READ.z], kOut);
        return { walk: false, x: p[0], z: p[2], psi: -Math.PI / 2 * kIn * (1 - kOut), b };
    }
    function enterShot(g, cam, x0, z0, L, o) {
        const C = Konbini.cam('enter'), V = Hand3.view(C), Ls = storeL(L), t = o.t ?? 0, s = enterState(t, o), b = s.b;
        const base = { camera: C, light: STORE.light, hp: { k: 0 }, bag: true, floor: true };
        if (s.walk) return draw(g, cam, s.x, s.z, Ls, { ...base, walk: { ph: s.ph, stride: 2 * STEPM }, psi: s.psi });
        // the magazine: in the tier until the take, then in his right hand, then opened
        const kLift = smooth(0, 0.4, b), kOpen = smooth(1.05, 1.7, b), chest = chestPose(s.x, s.z, s.psi);
        let pose = null;
        if (b > 0.01) {
            const R = rackCopy(), spine0 = add(add(R.o, mul(R.up, Konbini.MAG.h / 2)), mul(R.n, 0.03)), from = { ...chest, C: spine0 };
            pose = { ...chest, C: lerp3(from.C, chest.C, kLift) };
            if (kOpen > 0) { const h0 = Konbini.held(0); pose = { C: lerp3(chest.C, h0.C, kOpen), beta: lerp(Math.PI / 2, h0.beta, kOpen), psi: s.psi + (1 - kOpen) * (Math.PI / 2 + CARRY), open: lerp(chest.open, h0.open, kOpen), bow: h0.bow * kOpen }; }
        }
        const geo = pose && Konbini.spreadAt(pose);
        // the right hand: hanging, reaching to the copy's top by the spine (from a beat before the
        // take), taking it by the top (THE TAKE), lifting it so, then off it to the turned half's
        // lower corner (THE HOLD) as it opens
        const R = rackCopy(), rackGrip = { ...takeGrip(rackFrame(R)), swivel: yawDir([0.55, -0.6, -0.6], s.psi) };
        const grips = (Bd) => {
            const sh = Bd.shoulder;
            let right = mixGrip(hangR(sh[1], s.psi), rackGrip, smooth(-0.75, -0.05, b));
            if (geo) right = mixGrip({ ...takeGrip(magFrame(geo)), swivel: yawDir([0.6, -1, -0.3], s.psi) }, holdHand(geo, 1), smooth(0.1, 0.9, kOpen));
            const kL = smooth(0.55, 1.05, b), left = kL > 0 && geo ? mixGrip(gripOf(Bd.left) ?? holdHand(geo, 0), holdHand(geo, 0), kL) : null;
            return [left, right];
        };
        const lean = 0.04 * smooth(-0.9, -0.2, b) * (1 - smooth(0.1, 0.5, b)), stoop = 0.12 * smooth(-0.9, -0.2, b) * (1 - smooth(0.1, 0.6, b));
        const boxes = geo ? magBoxes(geo, V) : [copyBox(R, V)];
        const fig = { ...base, psi: s.psi, on: 0.6, turn: 0, lean, stoop, nod: 0.1 + 0.1 * kOpen, grip: (cw, Bd) => grips(Bd).map((h) => h && armTo(h, h.side === 'right' ? Bd.shoulder[1] : Bd.shoulder[0], s.psi, HOLD, boxes)) };
        if (!geo) return draw(g, cam, s.x, s.z, Ls, fig);
        // the magazine before or behind him as it is nearer the camera than his chest or not, and the
        // hands drawn again over it where they are in front of it
        const env = o.env ?? { k: nowK(g) }, chestP = [s.x + yawDir([0, 0, 0.12], s.psi)[0], 1.25, s.z + yawDir([0, 0, 0.12], s.psi)[2]];
        const front = len(sub(C.eye, geo.at(geo.halves[0], 0.5, 0.5))) < len(sub(C.eye, chestP));
        if (!front) Konbini.magazine(g, env, 'enter', { pose });
        let arms = null;
        const out = draw(g, cam, s.x, s.z, Ls, { ...fig, grip: (cw, Bd) => (arms = fig.grip(cw, Bd)) });
        if (front) {
            Konbini.magazine(g, env, 'enter', { pose });
            const css = (col, k) => P.css(Ls(P.C(col), k));
            for (const A of arms ?? []) if (A) Hand3.draw(g, V.arm(A), V.cam, { fill: css(HEX.skin, 0.3), shade: css(R0.skinShade, 0.3), nail: nailAt(V, A, css('#f9e7e2', 0.5)), seed: 'eh' + A.side, light: V.dir(STORE.light), behind: boxes });
        }
        return out;
    }

    // 'feet' (bar 72, 118.54–120.21 s): low on the floor in front of his trainers. Time runs again:
    // his right trainer slides back on the waxed floor (0.32 m in under a beat, fast at first, from
    // just after the downbeat), his weight goes onto the left leg and he stoops; the magazine leaves his
    // hands (Konbini.fallen at fall 0.2, painted in Konbini.fore) and lands open in front of him; a
    // bead of sweat falls past, near the lens (in at the frame's top a beat in, on the floor two
    // drawings before the bar's third beat), and splashes.
    const SWEAT = { x: 0.93, z: 2.25, y0: 0.34, from: 1.0, to: 1.8, r: 0.0065 };
    // The drop. Until the magazine leaves him (Konbini's DROP[0], fall 0.2: a third of a beat
    // after the slip starts) both hands hold it as he reads (HOLD, on held(1), which is where
    // Konbini.fallen starts it). Then they spring open where they let it go, in a drawing and a
    // half (fall 0.2 → 0.27, 0.12 s), a start, not a reach: each wrist comes up 3 cm and out
    // 3.5 cm (the elbows stay by his sides), turns back so the fingers point up and the palm faces
    // away from him, where the page was, and every finger straightens and fans out, each a little
    // more curled than the one before it, the thumb out off the page. (Left open as it was, the
    // hand's fingers point at whoever is in front of him and, foreshortened, two of them read as a
    // V sign.) Handedness as HOLD's: [0] his left hand on half L, [1] his right on half R; with
    // the fingers up and the palm away from him each thumb points in, to the other hand. Seen in no
    // shot of the film (in 'feet' his hands are above the frame); o.view gives another of the
    // store's views to see it in (the dev sheets: 'enter' from in front, 'stop' from behind), and
    // slip then paints the magazine too, as Konbini.fore paints it only in 'feet'.
    const LETGO = { index: [8, 12, 6, 7], middle: [10, 14, 7, 0], ring: [12, 17, 8, -6], little: [15, 20, 9, -13], thumb: { out: 42, down: 16, nail: [0, 0.75, 0.66], bend: [8, 8] } };
    const DROP_AT = 0.2, DROP_OPEN = 0.07;
    function dropArms(fall, sho, V) {
        const geo = Konbini.spreadAt(Konbini.fallen(Math.min(fall, DROP_AT))), k = smooth(DROP_AT, DROP_AT + DROP_OPEN, fall);
        const boxes = fall < DROP_AT ? magBoxes(geo, V) : null;
        return [0, 1].map((i) => {
            const h = { ...holdHand(geo, i), pose: HOLD }, sd = i ? 1 : -1;
            const open = { wrist: add(h.wrist, yawDir([sd * 0.035, 0.03, -0.01], READ.psi)), u: unit(yawDir([sd * 0.3, 1, 0.15], READ.psi)), w: yawDir([0, 0, -1], READ.psi), side: h.side, pose: LETGO };
            return armTo(mixGrip(h, open, k), sho[i], READ.psi, HOLD, boxes);
        });
    }
    function slip(g, cam, x, z, L, o = {}) {
        const from = o.from ?? Song.B(72), t = o.t ?? from, tt = Song.twos(t, from), bl = (Song.B(73) - Song.B(72)) / 4, b = (tt - from) / bl, fall = clamp((tt - from) / (Song.B(73) - from));
        const u = clamp((b - 0.1) / 0.8), k = 1 - (1 - u) * (1 - u), Ls = storeL(L);   // (fast away, easing to a stop)
        const view = o.view ?? 'feet', C = Konbini.cam(view), V = Hand3.view(C);
        // (another view: the magazine as Konbini.fore paints it in 'feet', before him or over him as
        // it is further from the camera than his chest or not, and while it is in his hands and in
        // front of him the hands over it again, hidden where it is in front of them)
        const other = view !== 'feet', mpose = other && Konbini.fallen(fall), mgeo = other && Konbini.spreadAt(mpose), env = o.env ?? { k: nowK(g) };
        const front = other && len(sub(C.eye, mpose.C)) < len(sub(C.eye, [READ.x, 1.25, READ.z + 0.12]));
        if (other && !front) Konbini.magazine(g, env, view, { pose: mpose });
        let arms = null;
        const out = draw(g, cam, READ.x, READ.z, Ls, { psi: 0, feet: [[-0.1, 0.03], [0.105 + 0.03 * k, -0.01 - 0.32 * k]], on: lerp(0.3, -0.9, k), turn: 0, stoop: 0.12 * k, camera: C, light: STORE.light, hp: { k: 0 }, bag: true, floor: true, grip: (cw, Bd) => (arms = dropArms(fall, Bd.shoulder, V)) });
        if (front) {
            Konbini.magazine(g, env, view, { pose: mpose });
            const css = (col, kk) => P.css(Ls(P.C(col), kk)), boxes = magBoxes(mgeo, V);
            for (const A of arms ?? []) if (A) Hand3.draw(g, V.arm(A), V.cam, { fill: css(HEX.skin, 0.3), shade: css(R0.skinShade, 0.3), nail: nailAt(V, A, css('#f9e7e2', 0.5)), seed: 'dh' + A.side, light: V.dir(STORE.light), behind: fall < DROP_AT ? boxes : undefined });
        }
        if (!other) sweat(g, cam, b);
        return out;
    }
    // the bead: a drop of water with a light in it and a streak over it as it falls, then a splash
    function sweat(g, cam, b) {
        const S = SWEAT, u = (b - S.from) / (S.to - S.from);
        if (u < 0 || u > 1.25) return;
        const INK = P.css(P.mix(P.C(Cel.INK), [120, 150, 160], 0.4)), y = S.y0 * (1 - Math.min(1, u) ** 1.6);
        const p = cam(S.x, Math.max(0.004, y), S.z), r = S.r * p[2];
        if (u <= 1) {
            const top = cam(S.x, y + 0.05, S.z), tail = [p[0], p[1] - r * 2.6];
            Cel.line(g, [[top[0], top[1]], [p[0], p[1] - r]], { w: Cel.FINE * 0.7, color: 'rgba(225, 240, 244, 0.55)', taper: [0.9, 0], tip: 0.2, seed: 'sw/s' });
            const pts = [];
            for (let i = 0; i <= 20; i++) { const a = (i / 20) * TAU, sy = Math.sin(a), cx = Math.cos(a); pts.push([p[0] + r * cx * (sy < 0 ? 1 + 0.7 * sy : 1), sy < 0 ? p[1] + (tail[1] - p[1]) * -sy * 0.95 + r * sy * 0.05 : p[1] + r * sy]); }
            Cel.fill(g, pts, 'rgba(214, 236, 242, 0.85)');
            Cel.line(g, pts, { w: Cel.FINE * 0.8, color: INK, taper: [0, 0], tip: 1, seed: 'sw/o' });
            Cel.fill(g, Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * TAU; return [p[0] - r * 0.35 + r * 0.22 * Math.cos(a), p[1] - r * 0.1 + r * 0.3 * Math.sin(a)]; }), '#ffffff');
        } else {
            // the splash: a flattened ring on the floor and three drops thrown up
            const q = (u - 1) / 0.25, ring = [];
            for (let i = 0; i <= 20; i++) { const a = (i / 20) * TAU, c = cam(S.x + 0.012 * (1 + q) * Math.cos(a), 0.002, S.z + 0.012 * (1 + q) * Math.sin(a)); ring.push([c[0], c[1]]); }
            Cel.line(g, ring, { w: Cel.FINE * 0.7, color: INK, taper: [0, 0], tip: 1, seed: 'sw/r' });
            for (const [dx, h] of [[-0.012, 0.012], [0.004, 0.018], [0.014, 0.01]]) { const c = cam(S.x + dx * (1 + q), h * Math.sin(Math.PI * Math.min(1, 0.35 + q)), S.z); Cel.fill(g, Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * TAU; return [c[0] + r * 0.3 * Math.cos(a), c[1] + r * 0.3 * Math.sin(a)]; }), 'rgba(214, 236, 242, 0.9)'); }
        }
    }

    return { draw, run, sit, stand, kneel, lean, pivot, walk, face, CLOSE, store, eyes, overHands, slip, HOLD, READ, phones, phonesState, walkAt, nodAt, walker, reelsArm, tapArm, TAP, STEP, shoulders, swing, pole, WALK, BAG, HEX, CUPN, CUPG, LOOSE, RELAX, POCKET_POSE, FIT, COL };
})();
