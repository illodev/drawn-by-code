// i-ran · Akane whole, built from the body up and seen from each shot's camera: her close-up's
// way of drawing her (cast/akane.js: the paints, the hair's tones and streaks, the dress's one shade,
// the collar's stitching, the puffed sleeve's gathers and white band) carried to the whole figure,
// the way cast/rikufig.js carries the boy's. Global: AkaneFig. Needs Cel, CelPaint, Akane (her
// paints and her close-up), Hands (her left hand on the box, seen from in front); for 'mat' and
// 'bridge' it reads the marks of Crossing.VIEWS when the set is there.
//
// Every part of her is a SURFACE in her own metres ([right, up, forward] from between her feet),
// seen through the shot's camera:
//   - a surface is a grid of points (rows down it, columns round it) with a normal at each;
//   - its outline is the edge of all its cells together (every cell stroked at twice the line's
//     weight, then all filled), so only the line round the whole is left; pieces that are one
//     garment (the bodice and its sleeves) share that outline and keep only their seam;
//   - its shade is where the light turns from it, cut cell by cell where n·light crosses the
//     threshold: one hard-edged tone that follows the form;
//   - gathers and folds are ridges raised on the surface (the shade wraps round them by itself);
//     seams, stitching and strand lines are lines ON the surface, drawn where it faces us;
//   - what overhangs something casts its shadow on it (the sleeve's band on the arm, the skirt's
//     hem on the calves).
// Her face is never built in 3D: from in front, and through the turn, she is drawn in 2D on her
// close-up's construction ('akane', 'stop'); from behind only the cheek's edge, her left ear and the
// end of a lash show past her hair.
//
//   AkaneFig.draw(g, cam, x, z, L, o)
//     cam: the shot's camera, (x, y, z) → [X, Y, s] in the frame's units (s: px a metre there),
//          with cam.eye (and cam.fwd if it has one). x, z: her mark in the set's metres.
//          L(col, k) → [r, g, b]: the place's light on a paint (k −1 turned from it … 1 facing it).
//     o:
//       view       'over'  her back to us, reading the box at her chest, her head bent over it
//                          (the whole figure from the body up, seen from cam);
//                  'akane' the turn (bars 64–65): authored drawings on her close-up's construction,
//                          drawn where her close-up stands as the gust takes her up
//                          (AkaneFig.at('akane')); the hold until 16 frames before 107.08 s, then a
//                          new drawing every two frames landing on gaze.js's close-up. See 'the turn'.
//                  'stop'  time stopped (bars 70–72), facing him: her whole figure drawn for its
//                          size (about 350 px tall). See 'stop'.
//                  'crossing', 'bridge', 'ground', 'ground2': the same figure from in front,
//                          standing with his walkman in both hands at her waist (o.hold 'walkman'
//                          or o.walkman), facing o.psi; hair and skirt stir in the night air on
//                          twos; below 300 px the fine inner lines go, the line thins with her size.
//                          'bridge' stands her on the footbridge's deck (marks.akaneY) when cam is
//                          the set's own (eye above the ground), and lifts her hair.
//                  'mat'   bar 76 (o.kneel 0…1 on twos): out of the doors, kneeling for the
//                          walkman, her left hand closing on it, the look up the road. See 'mat'.
//                  anything else: the 'over' pose seen from wherever cam is.
//       t          the film's time (s): hair, breath and the turn change drawing on twos (the
//                  breath on threes) on their own clocks from it.
//       key        'akane': the drawing to show (0 the hold … 7, 8 the close-up), for a model sheet.
//       at         'akane': [x, y, s] where that close-up stands, if not (880, 415, 1.75).
//       face       'akane': the close-up's options over its defaults (lids 0.52, eyes on the box).
//       to         'stop': the point on the floor she faces ([x, z], default [0.7, 1.7]: him).
//       hairWind   0…1, 'stop' (default 1): her hair alone moves, in slow waves down its strands
//                  (on twos, as if under water); 0 still.
//       draught    0…1 (1 in 'over' and the hold): the fridges' cold draught on the hair's ends.
//       breathe    0…1 (default 1): the rise of her shoulders, on threes.
//       stopped    true: time has stopped (no breath, no draught).
//       psi        her heading (rad, 0 facing +z, the fridges): overrides the view's.
//       bow, roll, yaw, lockOff, letGo: the 3D pose's parts (the head bowed forward, rolled, turned
//                  to her left; the lock 0 on her shoulder … 1 slid off; her right hand 0 on the
//                  box … 1 hanging); for a model sheet.
//       light      the way to the light in the world (default: the tubes, from above and behind her).
//       y          the front views: the height of the floor she stands on (m), if cam is not lowered.
//       lift       0…1, the front views: the beam's updraft lifting her hair and skirt (verse 2).
//       look       the front views: her irises' offset (default [-2, 0]; 'bridge' [-2, 3.5], down to him).
//       kneel      'mat': 0…1 over bar 76. walkmanAt: 'mat', where the walkman lies if the set has no mark.
//       camera     'mat': the set's own camera (a CelPaint camera; default Crossing.cam('mat')), which
//                  Hand3 sees her arms through.
//       pose       the whole body posed (built by 'mat' for each of its drawings; see figure()):
//                  { drop, dx, dz, lean, side, twist, legs, arms, skirt: { swing | drape, tuck,
//                  floor, clear }, hang, part, camera, noBox }.
//   In 'crossing', 'bridge' and 'mat' her warm paints (skin, nails, the sandals' soles) keep their
//   hue in the set's night light, cooled a little (skinKept), as her close-up's skin does.
//   Returns { psi, h } (h: her height in px); in 'akane' { key } ({ close: true } on the close-up).
//   AkaneFig.at(view): where the close-up stands in that view. AkaneFig.BUILD, HEX.
//   AkaneFig.face(g, env, t, { open, back, lift }): her face in the beam's light (verse 2, bars
//     94–96); lift 0…1 (default o.events.beam, else 1): the updraft lifting her fringe, side locks
//     and long hair, in twelfths, on twos.
//   AkaneFig.soloBack(g, env, t, { back: 'night' | 'dawn' }): what is behind her in the solo's
//     close-ups, alone (for the traced close-up, cast/akanecel.js); AkaneFig.soloLight(name, t):
//     that hour's light on the rig's paints, (hex, k) => hex.
//   AkaneFig.MAT.gone: when her hand has the walkman (the set's lying one goes then).
//   AkaneFig.MAT.held(t): from MAT.gone, the walkman's world frame in her hand { o, U, D, N, ctr }
//     (the kind Crossing.walkmanFrame gives), for the set to run the lead to it; else null.
const AkaneFig = (() => {
    const P = CelPaint, TAU = Math.PI * 2;
    const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u;
    const smooth = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
    const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(a[0], a[1], a[2]), unit = (a) => mul(a, 1 / (len(a) || 1));
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const lerp3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
    const sg = (v) => (v < 0 ? -1 : 1);
    // a Catmull-Rom through a table's rows (u 0…1 over them), every column at once
    const crow = (rows, u) => {
        const n = rows.length - 1, f = clamp(u) * n, i = Math.min(n - 1, Math.floor(f)), t = f - i;
        const p0 = rows[Math.max(0, i - 1)], p1 = rows[i], p2 = rows[i + 1], p3 = rows[Math.min(n, i + 2)];
        return p1.map((_, j) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t * t * t));
    };
    // a table [[x, y…], …] read at x (linear between rows)
    const tab = (T, x) => { let i = 0; while (i < T.length - 2 && T[i + 1][0] < x) i++; const r0 = T[i], r1 = T[i + 1], u = clamp((x - r0[0]) / (r1[0] - r0[0] || 1)); return r0.length > 2 ? r0.slice(1).map((v, j) => lerp(v, r1[j + 1], u)) : lerp(r0[1], r1[1], u); };
    // a deterministic jitter in −1…1
    const jit = (k, s = 0) => Math.sin(k * 12.9898 + s * 78.233) * 43758.5453 % 1;
    // a turn of v about the unit axis ax by a
    const turnAbout = (v, ax, a) => { const c = Math.cos(a), s = Math.sin(a); return add(add(mul(v, c), mul(cross(ax, v), s)), mul(ax, dot(ax, v) * (1 - c))); };

    // ------------------------------------------------------------------ her paints
    // The close-up's own (cast/akane.js), so the same girl in every shot; the sandals' white is the
    // collar's, their soles a cream with a tan edge.
    const AC = Akane.C;
    const HEX = {
        skin: AC.skin, skinShade: AC.skinShade, hair: AC.hair, hairLight: AC.hairLight, hairDark: AC.hairDark, strand: AC.strand,
        dress: AC.dress, dressShade: AC.dressShade, collar: AC.collar, collarShade: AC.collarShade, ribbon: AC.ribbon, ribbonShade: AC.ribbonShade,
        clip: AC.clip, clipShade: AC.clipShade, mouth: AC.mouth, blush: AC.blush, nail: AC.nail,
        box: AC.box, boxShade: AC.boxShade, boxBand: AC.boxBand, boxInk: AC.boxInk, berry: AC.berry, berryShade: AC.berryShade, leaf: AC.leaf,
        sandal: '#fbf7ee', sandalShade: '#d5d7e3', sole: '#efe3cf', soleShade: '#c9b597', soleEdge: '#a98f74',
        dressIn: '#7cc9bc',      // the inside of the skirt and the sleeves, where the eye sees into them
        hairIn: '#6c3027',       // the hair's underside, seen behind her from in front
    };

    // ------------------------------------------------------------------ her build, in her own metres
    // 1.58 m to the top of her hair. Her head on her close-up's numbers (1 unit there ≈ 1 mm): the
    // hair's top 152 above the eye line, the chin 72 under it, the collar 27 under the chin (a short
    // neck), the hair well beyond the face on both sides (252 across at the shoulders). The body
    // under it measured as the skill asks: shoulders with their sleeves about 1.4 times the head
    // with its hair seen square on (her close-up, in three quarters, has 304 against 252); a bare
    // upper arm 0.9 W across (W = 50), a forearm about 1 W, a wrist 0.75 W.
    const BUILD = {
        H: 1.58,
        eyeY: 1.432,
        skull: { c: [0, 1.466, -0.01], a: 0.068, b: 0.097, d: 0.09 },      // the cranium
        jaw: { c: [0, 1.405, 0.022], a: 0.06, b: 0.056, d: 0.064 },        // the face under it
        hair: { c: [0, 1.47, -0.018], a: 0.112, b: 0.112, d: 0.116 },      // the hair's shell over it
        pivot: [0, 1.392, -0.02],                                           // the top of the neck: the head bows about it
        neck: { y0: 1.305, y1: 1.42, rx: 0.029, rz: 0.028, z: -0.006 },
        sho: 0.11, shoY: 1.29,                                             // the shoulder joints
        hip: 0.062, knee: 0.45, ankle: [0.07, 0.072, -0.01],
    };
    // her arm for Hand3 (a posed arm, o.pose.arms): the bones' lengths, the hand's size (Hand3's is a
    // slim boy's, 0.18 m from the wrist to the middle fingertip: hers is 0.165)
    const ARM = { upper: 0.265, fore: 0.232, hand: 0.92 };
    // The bodice: [y, half width, behind, in front] from the neckline to the waist seam. Sloping
    // shoulders, a girl's chest, a slim waist.
    const BODICE = [
        [1.352, 0.047, 0.042, 0.045], [1.343, 0.07, 0.05, 0.05], [1.332, 0.092, 0.058, 0.056], [1.318, 0.108, 0.065, 0.062], [1.3, 0.118, 0.071, 0.068],
        [1.276, 0.122, 0.075, 0.075], [1.245, 0.12, 0.077, 0.085], [1.21, 0.116, 0.077, 0.094], [1.175, 0.111, 0.075, 0.095], [1.14, 0.104, 0.072, 0.085],
        [1.105, 0.098, 0.069, 0.076], [1.07, 0.094, 0.067, 0.071], [1.035, 0.092, 0.066, 0.069], [1.0, 0.093, 0.067, 0.07],
    ];
    // The skirt, gathered at the waist seam and falling in an A to the knee:
    // [y, half width, behind, in front, how deep its folds stand].
    const SKIRT = [
        [1.0, 0.095, 0.069, 0.072, 0.001], [0.97, 0.106, 0.078, 0.08, 0.004], [0.93, 0.122, 0.092, 0.091, 0.006], [0.88, 0.138, 0.105, 0.101, 0.008],
        [0.81, 0.152, 0.117, 0.11, 0.01], [0.73, 0.165, 0.128, 0.12, 0.012], [0.65, 0.176, 0.138, 0.13, 0.014], [0.565, 0.186, 0.147, 0.138, 0.016],
        [0.475, 0.195, 0.155, 0.145, 0.018],
    ];
    // a section round the body: θ from the middle of the back towards her right; a little square
    // (a body, not a pipe)
    const EX = 0.88;
    const secXZ = (a, bk, fr, th) => { const s = Math.sin(th), c = Math.cos(th), b = c >= 0 ? bk : fr; return [a * sg(s) * Math.abs(s) ** EX, -b * sg(c) * Math.abs(c) ** EX]; };
    // The calf, from under the knee to the ankle: [y, outer, inner, behind, in front] (it swells
    // higher on its outer side and lower on its inner one, and thins to a slim ankle).
    const CALF = [
        [0.55, 0.042, 0.042, 0.043, 0.042], [0.47, 0.037, 0.036, 0.04, 0.039], [0.42, 0.043, 0.038, 0.048, 0.035], [0.37, 0.046, 0.043, 0.052, 0.032],
        [0.31, 0.04, 0.042, 0.046, 0.029], [0.25, 0.031, 0.034, 0.036, 0.026], [0.19, 0.024, 0.025, 0.028, 0.022], [0.13, 0.019, 0.02, 0.022, 0.019],
        [0.095, 0.02, 0.021, 0.023, 0.02], [0.068, 0.022, 0.022, 0.026, 0.024],
    ];
    const CALF_BY = CALF.map((r) => [-r[0], ...r.slice(1)]);
    const calfAt = (y) => tab(CALF_BY, -y);   // [outer, inner, behind, in front] at a height

    // ------------------------------------------------------------------ poses, one per view
    // the box's middle, the wrists and the elbows (her metres), the head's bow (rad, forward), roll
    const POSE = {
        // reading the back of the box held at her chest in both hands, her head bent over it
        read: {
            box: { c: [0.015, 1.15, 0.165], w: 0.095, h: 0.1, d: 0.03, tilt: 0.45 },
            wrist: [[0.06, 1.09, 0.15], [-0.04, 1.09, 0.15]], elbow: [[0.142, 1.045, -0.012], [-0.142, 1.045, -0.012]],
            bow: 0.4, roll: 0.03,
        },
    };

    // ------------------------------------------------------------------ the drawing
    // Where her close-up stands in 'akane' as the gust takes her up (segments/gaze.js at 107.08 s):
    // the turn's drawings are drawn there
    // (traced: where the back view stands when the turn lands on the traced cel, whose figure is
    // half as large again as the authored close-up's)
    const AT = { akane: [880, 415, 1.75], traced: [880, 485, 2.62] };
    const at = (view) => AT[view];
    function draw(g, cam, x, z, L, o = {}) {
        const view = o.view ?? 'over';
        // (at the crossing and on the footbridge too, her skin stays skin in the night's light)
        if (view === 'crossing' || view === 'bridge') L = skinKept(L);
        if (view === 'akane') return turnFig(g, cam, x, z, L, o);
        if (view === 'mat') return matFig(g, cam, x, z, L, o);
        if (view === 'stop') return stopFig(g, cam, x, z, L, o);
        // the line of a small figure is thin, as rikufig's: its full weight down to 380 px tall
        const h = cam(x, (o.y ?? 0) + 0.9, z)[2] * 1.62, k = clamp((h * 0.0062) / (Cel.LINE * 0.9), 0.3, 1);
        const run = FRONT[view] ? () => stopFig(g, cam, x, z, L, { ...o, view, small: h < 300, tiny: h < 80 }) : () => figure(g, cam, x, z, L, o, view);
        if (!g || k > 0.999 || !g.canvas) return run();
        const m = g.getTransform(), opt0 = (Cel.local(g, 1) * Math.hypot(m.a, m.b)) / (g.canvas.width / 1440);
        Cel.optical(opt0 * k);
        try { return run(); } finally { Cel.optical(opt0); }
    }
    // the views that draw her from in front (stopFig): the time stop, and standing with his
    // walkman at the crossing, on the footbridge and on the baseball ground
    const FRONT = { stop: 1, crossing: 1, bridge: 1, ground: 1, ground2: 1 };

    function figure(g, cam, x, z, L, o, view) {
        const t = o.t ?? 0, Q = POSE.read;
        // ---------------------------------------------------------------- a pose of the whole body (o.pose)
        // (none: she stands reading the box.) drop: the pelvis lowered (m); lean: the upper body
        // forward about the hips, side: its top to her left, twist: turned to her right (rad);
        // legs: [right, left], each { hip, knee, ankle, toe, top }: the joints in her metres, the way
        // the toes point and the way the instep faces; arms: [right, left], each { E, W } (her
        // metres) and hand (a Hand3 arm in the world: the forearm and the hand drawn by it, one
        // skin with the bare upper arm); skirt: { swing: [dx, dz] at the hem, drape: 0…1 lying
        // over the folded legs and on the floor }; noBox: the box is not in her hands
        const PO = o.pose ?? null, PIV = [0, 0.84, 0];
        const PIV1 = PO ? [PO.dx ?? 0, PIV[1] - (PO.drop ?? 0), PO.dz ?? 0] : PIV;
        const tw0 = PO?.twist ?? 0, sd0 = PO?.side ?? 0, ln0 = PO?.lean ?? 0;
        const rB = (d) => {
            if (!PO) return d;
            const x1 = d[0] * Math.cos(tw0) + d[2] * Math.sin(tw0), z1 = -d[0] * Math.sin(tw0) + d[2] * Math.cos(tw0), y1 = d[1];
            const x2 = x1 * Math.cos(sd0) - y1 * Math.sin(sd0), y2 = x1 * Math.sin(sd0) + y1 * Math.cos(sd0);
            return [x2, y2 * Math.cos(ln0) - z1 * Math.sin(ln0), y2 * Math.sin(ln0) + z1 * Math.cos(ln0)];
        };
        const TB = (p) => (PO ? add(PIV1, rB(sub(p, PIV))) : p);
        // a frame (a along a bone, b its front) carried onto another: the turn that does it
        const frameMap = (a0, b0, a1, b1) => {
            const x0 = unit(a0), y0 = unit(sub(b0, mul(x0, dot(b0, x0)))), z0 = cross(x0, y0);
            const x1 = unit(a1), y1 = unit(sub(b1, mul(x1, dot(b1, x1)))), z1 = cross(x1, y1);
            return (d) => { const p = dot(d, x0), q = dot(d, y0), r = dot(d, z0); return add(add(mul(x1, p), mul(y1, q)), mul(z1, r)); };
        };
        // each leg posed: the thigh's part about the knee with the thigh, the shin with the shin,
        // the foot about the ankle (blended over the joints, so a knee and an ankle bend round)
        const LEG0 = (sd) => ({ H: [sd * 0.085, 0.84, 0], K: [sd * 0.064, BUILD.knee, -0.003], A: [sd * BUILD.ankle[0], BUILD.ankle[1], BUILD.ankle[2]] });
        const frontOf = (bone, other, fb) => {
            // a bone's front: away from the other bone of the joint, square to it (straight: fb)
            const b = unit(bone), vp = sub(other, mul(b, dot(other, b))), m = len(vp), w = smooth(0.004, 0.03, m), f2 = sub(fb, mul(b, dot(fb, b)));
            return unit(add(mul(unit(vp), -w), mul(unit(f2), 1 - w)));
        };
        const RIG = PO?.legs ? [1, -1].map((sd, i) => {
            const L0 = LEG0(sd), Lp = PO.legs[i], fb = Lp.front ?? [0, 0, 1];
            const th = sub(Lp.knee, Lp.hip), sh = sub(Lp.ankle, Lp.knee);
            const Rt = frameMap(sub(L0.K, L0.H), [0, 0, 1], th, frontOf(th, sh, fb));
            const Rs = frameMap(sub(L0.A, L0.K), [0, 0, 1], sh, frontOf(sh, mul(th, -1), fb));
            const out = sd * 0.16, Rf = frameMap([Math.sin(out), 0, Math.cos(out)], [0, 1, 0], Lp.toe, Lp.top);
            const leg = (p) => {
                const r = sub(p, L0.K), wt = smooth(0.43, 0.52, p[1]), a = add(Lp.knee, lerp3(Rs(r), Rt(r), wt));
                const wf = smooth(0.088, 0.06, p[1]);
                return wf > 0 ? lerp3(a, add(Lp.ankle, Rf(sub(p, L0.A))), wf) : a;
            };
            return { leg, foot: (p) => add(Lp.ankle, Rf(sub(p, L0.A))) };
        }) : null;
        const legP = (sd, p) => (RIG ? RIG[sd > 0 ? 0 : 1].leg(p) : p);
        const footP = (sd, p) => (RIG ? RIG[sd > 0 ? 0 : 1].foot(p) : p);
        const psi = o.psi ?? 0;
        const cP = Math.cos(psi), sP = Math.sin(psi);
        const world = (p) => [x + p[0] * cP + p[2] * sP, p[1], z - p[0] * sP + p[2] * cP];
        const worldDir = (d) => [d[0] * cP + d[2] * sP, d[1], -d[0] * sP + d[2] * cP];
        const own = (p) => { const ax = p[0] - x, az = p[2] - z; return [ax * cP - az * sP, p[1], ax * sP + az * cP]; };
        const ownDir = (d) => [d[0] * cP - d[2] * sP, d[1], d[0] * sP + d[2] * cP];
        const eye = own(cam.eye);
        const pj = (p) => cam(...world(p)), X = (p) => { const r = cam(...world(p)); return [r[0], r[1]]; };
        const fromBehind = eye[2] < 0;
        // the light: the tubes over the aisle, a little from the window's side and from behind her
        const LW3 = unit(o.light ?? [-0.3, 0.85, -0.42]), Lo = unit(ownDir(LW3));
        const sc = pj([0, 1.0, 0])[2];
        const lit = (n, k = 0.3) => P.css(L(P.C(HEX[n]), k)), dim = (n, k = -0.5) => P.css(L(P.C(HEX[n]), k));
        const INK = P.css(P.mix(P.C(Cel.INK), L(P.C(Cel.INK), 0), 0.5)), LW = Cel.LINE * 0.9, FW = Cel.FINE * 0.9;
        const line = (pts, seed, m = 1, col = INK, taper = [0.3, 0.4], tip = 0.15) => { if (pts.length > 1) Cel.line(g, pts, { w: FW * m, color: col, seed, taper, tip }); };

        // ---------------------------------------------------------------- breathing and the clocks
        const still = !!o.stopped;
        const tw = Cel.twos(t), th3 = Cel.threes(t);
        const br = still ? 0 : (o.breathe ?? 1) * (0.5 - 0.5 * Math.cos((TAU * th3) / 3.6));   // a breath every 3.6 s
        const rise = 0.0028 * br;                                                                 // the shoulders up by 3 mm at most

        // ---------------------------------------------------------------- surfaces (rikufig's)
        const mesh = (f, nu, nv, c = null, side = null) => {
            const e = 1e-3, p = [], n = [], s = [];
            for (let j = 0; j <= nu; j++) {
                const u = j / nu, rp = [], rn = [], rs = [];
                for (let i = 0; i <= nv; i++) {
                    const v = i / nv, a = f(u, v), du = sub(f(Math.min(1, u + e), v), f(Math.max(0, u - e), v)), dv = sub(f(u, Math.min(1, v + e)), f(u, Math.max(0, v - e)));
                    let nn = unit(cross(du, dv));
                    const ref = side ? side(u, v) : sub(a, c(u));
                    if (dot(nn, ref) < 0) nn = mul(nn, -1);
                    rp.push(a); rn.push(nn); const q2 = pj(a); rs.push([q2[0], q2[1]]);
                }
                p.push(rp); n.push(rn); s.push(rs);
            }
            const cf = [];
            for (let j = 0; j < nu; j++) { const r = []; for (let i = 0; i < nv; i++) { const nc = add(add(n[j][i], n[j][i + 1]), add(n[j + 1][i], n[j + 1][i + 1])), pc = mul(add(add(p[j][i], p[j][i + 1]), add(p[j + 1][i], p[j + 1][i + 1])), 0.25); r.push(dot(nc, sub(eye, pc)) > 0); } cf.push(r); }
            return { f, nu, nv, p, n, s, cf };
        };
        const wound = (path, pts) => {
            let ar = 0;
            for (let k = 0; k < pts.length; k++) { const a = pts[k], b = pts[(k + 1) % pts.length]; ar += a[0] * b[1] - b[0] * a[1]; }
            if (Math.abs(ar) < 1e-5) return;
            (ar < 0 ? pts.slice().reverse() : pts).forEach(([px, py], k) => (k ? path.lineTo(px, py) : path.moveTo(px, py)));
            path.closePath();
        };
        const quad = (M, j, i) => [M.s[j][i], M.s[j][i + 1], M.s[j + 1][i + 1], M.s[j + 1][i]];
        const cells = (M, pick = () => true) => { const path = new Path2D(); for (let j = 0; j < M.nu; j++) for (let i = 0; i < M.nv; i++) if (pick(j, i)) wound(path, quad(M, j, i)); return path; };
        const pathOf = (pts) => { const p = new Path2D(); wound(p, pts); return p; };
        // the outline round it all (stroked twice as heavy, then the fill over it)
        const solid = (paths, fill, w = 2 * LW) => {
            const U = new Path2D();
            for (const pth of paths) U.addPath(pth);
            g.save(); g.lineJoin = 'round'; g.lineCap = 'round'; g.lineWidth = Cel.local(g, w); g.strokeStyle = INK; g.stroke(U);
            if (fill) { g.fillStyle = fill; g.fill(U, 'nonzero'); }
            g.restore();
            return U;
        };
        const paint = (path, color, clip = null) => { g.save(); if (clip) g.clip(clip, 'nonzero'); g.fillStyle = color; g.fill(path, 'nonzero'); g.restore(); };
        // a piece's line only where it lies outside `outs` (itself and what it is sewn to): one
        // outline for one garment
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
        // where val(j, i) < 0 on the cells picked: cut along val = 0 inside each cell (a hard
        // edge that follows the form)
        const field = (M, val, pick = (j, i) => M.cf[j][i]) => {
            const V = M.p.map((row, j) => row.map((_, i) => val(j, i))), path = new Path2D();
            for (let j = 0; j < M.nu; j++) for (let i = 0; i < M.nv; i++) {
                if (!pick(j, i)) continue;
                const ix = [[j, i], [j, i + 1], [j + 1, i + 1], [j + 1, i]], vs = ix.map(([a, b]) => V[a][b]), xs = ix.map(([a, b]) => M.s[a][b]);
                if (vs.every((v) => v >= 0)) continue;
                if (vs.every((v) => v < 0)) { wound(path, xs); continue; }
                const poly = [];
                for (let q = 0; q < 4; q++) { const a = q, b = (q + 1) % 4; if (vs[a] < 0) poly.push(xs[a]); if ((vs[a] < 0) !== (vs[b] < 0)) { const tt = vs[a] / (vs[a] - vs[b]); poly.push([lerp(xs[a][0], xs[b][0], tt), lerp(xs[a][1], xs[b][1], tt)]); } }
                if (poly.length > 2) wound(path, poly);
            }
            return path;
        };
        const lightK = (M, k, wob = null, pick) => field(M, (j, i) => dot(M.n[j][i], Lo) - k + (wob ? wob(j / M.nu, i / M.nv) : 0), pick);
        // a line on a surface through (u, v) points (made dense), in runs where it faces us
        // (ref: a centre function c(u), or a function (u, v) → the way out)
        const frontAt = (f, u, v, c, k = 0.02) => { const e = 1e-3, a = f(u, v), du = sub(f(Math.min(1, u + e), v), f(Math.max(0, u - e), v)), dv = sub(f(u, Math.min(1, v + e)), f(u, Math.max(0, v - e))); let nn = unit(cross(du, dv)); const r = c.length >= 2 ? c(u, v) : sub(a, c(u)); if (dot(nn, r) < 0) nn = mul(nn, -1); return dot(nn, unit(sub(eye, a))) > k; };
        const onLine = (f, c, uv, k = 0.02, n = 6) => {
            const pts = [];
            for (let a = 0; a < uv.length - 1; a++) for (let b = 0; b < n; b++) pts.push([lerp(uv[a][0], uv[a + 1][0], b / n), lerp(uv[a][1], uv[a + 1][1], b / n)]);
            pts.push(uv[uv.length - 1]);
            const runs = [[]];
            for (const [u, v] of pts) { if (frontAt(f, u, v, c, k)) runs[runs.length - 1].push(X(f(u, v))); else if (runs[runs.length - 1].length) runs.push([]); }
            return runs.filter((r) => r.length > 1);
        };

        // ---------------------------------------------------------------- the body's axis and the head's pose
        // (the chest rises with the breath; the head rides on it, bowed over the box)
        const up0 = (p, k = 1) => [p[0], p[1] + rise * k * smooth(1.0, 1.3, p[1]), p[2]], up = (p, k = 1) => TB(up0(p, k));
        // the head's pose: bowed (forward), rolled (its top to her right) and turned (to her left),
        // in that order, about the top of the neck
        const HP = { bow: o.bow ?? Q.bow, roll: o.roll ?? Q.roll, yaw: o.yaw ?? 0 };
        const cb = Math.cos(HP.bow), sb = Math.sin(HP.bow), cr = Math.cos(HP.roll), sr = Math.sin(HP.roll), cy = Math.cos(HP.yaw), sy = Math.sin(HP.yaw), PV = up(BUILD.pivot);
        const hdDir = (d) => {
            const x1 = d[0] * cr + d[1] * sr, y1 = -d[0] * sr + d[1] * cr, z1 = d[2];
            const y2 = y1 * cb - z1 * sb, z2 = y1 * sb + z1 * cb;
            return rB([x1 * cy - z2 * sy, y2, x1 * sy + z2 * cy]);
        };
        const hd = (p) => add(PV, hdDir(sub(p, BUILD.pivot)));   // a point of the head (authored upright) in its pose

        // ---------------------------------------------------------------- the legs and the sandals
        const legs = [1, -1].map((sd) => {
            const top = [sd * BUILD.hip, 0.6, 0], ank = [sd * BUILD.ankle[0], BUILD.ankle[1], BUILD.ankle[2]];
            const axisAt = (y) => lerp3(ank, top, clamp((y - ank[1]) / (top[1] - ank[1])));
            const f = (u, v) => {
                const y = lerp(CALF[0][0], CALF[CALF.length - 1][0], u), [ou, inn, bk, fr] = calfAt(y);
                const th = v * TAU, s = Math.sin(th), c = Math.cos(th), a = s * sd > 0 ? ou : inn, b = c >= 0 ? bk : fr;
                const A = axisAt(y);
                return [A[0] + a * sg(s) * Math.abs(s) ** 0.92, y, A[2] - b * sg(c) * Math.abs(c) ** 0.92];
            };
            return { sd, f: RIG ? (u, v) => legP(sd, f(u, v)) : f, c: (u) => legP(sd, axisAt(lerp(CALF[0][0], CALF[CALF.length - 1][0], u))), M: null };
        });
        legs.forEach((l) => (l.M = mesh(l.f, 22, 28, l.c)));
        // The foot in its sandal: a sole (cream, a tan edge) under a slim foot, an ankle strap with a
        // small buckle on the outer side, a strap up the back of the heel, and two straps across the
        // foot in front. Feet a little apart, toes a little out.
        const feet = [1, -1].map((sd) => {
            const out = sd * 0.16, cf = Math.cos(out), sf = Math.sin(out), hx = sd * 0.088, hz = -0.045;
            const F = (a, y, b) => footP(sd, [hx + a * cf + b * sf, y, hz - a * sf + b * cf]);   // a across (her right +), b forward from the heel
            return { sd, F, cf, sf };
        });
        // the foot's shape: [b forward from the heel, half width, top height]
        const FOOT = [[0, 0.027, 0.045], [0.03, 0.032, 0.07], [0.07, 0.036, 0.062], [0.12, 0.041, 0.045], [0.165, 0.043, 0.034], [0.2, 0.038, 0.026], [0.222, 0.026, 0.018], [0.23, 0.01, 0.012]];
        const SOLE = { h: 0.016, out: 0.006 };
        const footF = (ft, out = 0) => (u, v) => {
            const [hw, ht] = tab(FOOT, u * 0.23), b = u * 0.23, th = v * TAU, s = Math.sin(th), c = Math.cos(th);
            // a section round the foot: flat underneath (on the sole), round on top
            const yy = c < 0 ? SOLE.h + 0.004 : SOLE.h + 0.004 + (ht - 0.004 + out) * Math.abs(c) ** 0.7;
            return ft.F((hw + out) * s * (c < 0 ? 1 : 0.96), yy, b + (u < 0.05 ? 0.012 * (1 - Math.abs(c)) * (1 - u / 0.05) : 0) + (u > 0.97 ? out : 0));
        };
        const footSide = (ft) => (u, v) => { const th = v * TAU, d = ft.F(Math.sin(th), Math.cos(th), u < 0.08 ? -1 : u > 0.9 ? 1 : 0), o0 = ft.F(0, 0, 0); return sub(d, o0); };
        const footMesh = (ft) => mesh(footF(ft), 14, 24, null, footSide(ft));
        const soleMesh = (ft) => mesh((u, v) => {
            const b = lerp(-SOLE.out, 0.23 + SOLE.out, u), hw = tab(FOOT, clamp(b, 0, 0.23))[0] + SOLE.out, side = v < 0.5 ? -1 : 1, vv = (v < 0.5 ? v : 1 - v) * 6;
            // round the sole's rim: its top face (vv 0…1), its edge down to the floor (1…2) and its
            // underside back in (2…3: seen when the foot is folded under her)
            const rr = u < 0.06 ? Math.sin((u / 0.06) * Math.PI / 2) : u > 0.94 ? Math.sin(((1 - u) / 0.06) * Math.PI / 2) : 1;
            const yy = vv < 1 ? SOLE.h : vv < 2 ? SOLE.h * (2 - vv) : 0;
            return ft.F(side * hw * rr * (vv < 1 ? vv : vv < 2 ? 1 : 3 - vv), yy, b);
        }, 18, 24, null, (u, v) => { const vv = (v < 0.5 ? v : 1 - v) * 6; return sub(vv < 1 ? ft.F(0, 1, 0) : vv < 2 ? ft.F(v < 0.5 ? -1 : 1, 0, u < 0.5 ? -1 : 1) : ft.F(0, -1, 0), ft.F(0, 0, 0)); });

        // ---------------------------------------------------------------- the skirt
        // Soft folds from the gathers at the waist seam down to the hem: ten round her, each its own
        // depth (one amplitude that wanders round her), leaning a little as they fall.
        const NF = 10;
        const foldPh = (th, u) => NF * th + 0.5 * Math.sin(3 * th + 0.4) + 0.6 * u;
        const skirtFolds = (th, u) => (1 + 0.35 * Math.sin(4 * th + 1.3)) * Math.sin(foldPh(th, u));
        // where the k-th trough lies at u (the fold's inner line)
        const troughAt = (k, u) => { let th = (2 * Math.PI * k - Math.PI / 2) / NF; for (let i = 0; i < 4; i++) th -= (foldPh(th, u) - (2 * Math.PI * k - Math.PI / 2)) / (NF + 1.5 * Math.cos(3 * th + 0.4)); return th; };
        const SKY = SKIRT.map((r) => r[0]);
        const skirtAt = (u, v, out = 0) => {
            const y0 = SKY[0], y1 = SKY[SKY.length - 1], [y, a, bk, fr, fd] = crow(SKIRT, u), th = v * TAU;
            const [px, pz] = secXZ(a + out, bk + out, fr + out, th), rr = Math.hypot(px, pz) || 1, f = skirtFolds(th, u) * fd;
            // the hem rises a little over each fold's crest and dips in its trough
            const hemW = u > 0.85 ? (u - 0.85) / 0.15 : 0;
            return [px * (1 + f / rr), y + (u > 0.85 ? 0.005 * skirtFolds(th, 1) * hemW : 0) + (u < 0.06 ? 0 : 0) + (lerp(y0, y1, u) - y) * 0, pz * (1 + f / rr) + 0.004];
        };
        // ---- the skirt posed (o.pose.skirt): carried by the hips, swung by the legs as she walks, or
        // draped: lying over the folded legs, tucked under her seat at the back, its sides down to
        // the floor beside her (the cloth falls from the waist under its own weight, slides over
        // what it meets and keeps its folds)
        const SKP = PO?.skirt ?? {}, DRP = clamp(SKP.drape ?? 0);
        // (each leg's push on the hem: where the leg is at the hem's height against where it stood)
        const hemPush = RIG ? [1, -1].map((sd) => { const q = [sd * 0.0645, SKIRT[SKIRT.length - 1][0], -0.003], a = legP(sd, q); return [a[0] - q[0], 0, a[2] - q[2]]; }) : null;
        const swungAt = (u, v, out = 0) => {
            const p = TB(skirtAt(u, v, out));
            if (!PO) return p;
            const th = v * TAU, w = Math.pow(u, 1.4), sw = SKP.swing ?? [0, 0];
            let dx = sw[0] * Math.pow(u, 1.6), dz = sw[1] * Math.pow(u, 1.6);
            if (hemPush) [Math.PI / 2, -Math.PI / 2].forEach((tl, i) => { const k = (0.5 + 0.5 * Math.cos(th - tl)) ** 2 * 0.85 * w; dx += hemPush[i][0] * k; dz += hemPush[i][2] * k; });
            return [p[0] + dx, p[1], p[2] + dz];
        };
        let DT = null;
        if (DRP > 0 && PO?.legs) {
            const NT = 160, NS = 44;
            // The cloth falls from the waist under its own weight: at each height it stands out as
            // far as the widest of what is under it there and above (it slides over the seat, the
            // thighs, the knees, and drops straight from them), never closer in than the skirt
            // hangs on its own; at the floor it runs out a little way and the rest of its length
            // is taken up in folds. At the back, tucked under her (o.pose.skirt.tuck), it follows
            // her seat round under it and ends there, so the soles of her feet show beneath.
            const hipC = lerp3(PO.legs[0].hip, PO.legs[1].hip, 0.5), seat = { c: add(hipC, [0, -0.012, -0.045]), r: [0.152, 0.098, 0.112] };
            const caps = [];
            for (const Lp of PO.legs) caps.push([Lp.hip, Lp.knee, 0.075, 0.052], [Lp.knee, Lp.ankle, 0.048, 0.03], [Lp.ankle, add(Lp.ankle, mul(unit(Lp.toe), 0.17)), 0.036, 0.024]);
            const CLR = 0.011, FLOOR = SKP.floor ?? 0.06, YF = CLR;
            const Cw = TB([0, SKY[0], 0]);
            // how far out (from the waist's middle, along r) the seat reaches at the height y, and the legs
            const seatAt = (r, y) => {
                const s = 1 - ((y - seat.c[1]) / seat.r[1]) ** 2;
                if (s <= 0) return -1;
                const a = seat.r[0] * Math.sqrt(s), b = seat.r[2] * Math.sqrt(s);
                return (seat.c[0] - Cw[0]) * r[0] + (seat.c[2] - Cw[2]) * r[2] + Math.hypot(a * r[0], b * r[2]);
            };
            const legsAt = (r, y) => {
                let m = -1;
                for (const [a, b, ra, rb] of caps) for (let k = 0; k <= 14; k++) {
                    const t2 = k / 14, cy = lerp(a[1], b[1], t2), rr = lerp(ra, rb, t2), dy = y - cy;
                    if (Math.abs(dy) >= rr) continue;
                    m = Math.max(m, (lerp(a[0], b[0], t2) - Cw[0]) * r[0] + (lerp(a[2], b[2], t2) - Cw[2]) * r[2] + Math.sqrt(rr * rr - dy * dy));
                }
                return m;
            };
            // a line of cloth down from the waist: its points, laid out again evenly along it
            // (o.pose.skirt.clear: { c: [x, z], r }, a thing on the floor beside her the cloth stops
            // short of, not lying over it: the walkman under her hand)
            const CL = SKP.clear, rhoMax = (r) => {
                if (!CL) return Infinity;
                const rx = CL.c[0] - Cw[0], rz = CL.c[1] - Cw[2], t2 = rx * r[0] + rz * r[2], pd = Math.abs(rx * r[2] - rz * r[0]), R = CL.r;
                return t2 > 0 && pd < R ? t2 - Math.sqrt(R * R - pd * pd) : Infinity;
            };
            const column = (W0, r, Ls, standR, tuck) => {
                const pts = [W0.slice()], DY = 0.003, RM = rhoMax(r);
                let s = 0, y = W0[1], rho = Math.hypot(W0[0] - Cw[0], W0[2] - Cw[2]), m = -1, prev = W0;
                const yEnd = tuck ? seat.c[1] - 0.8 * seat.r[1] : -1;
                while (s < Ls && y > YF) {
                    const y2 = Math.max(YF, y - DY);
                    m = Math.max(m, seatAt(r, y2), tuck ? -1 : legsAt(r, y2));
                    // tucked: round under the seat, not straight down from it
                    const under = tuck && y2 < seat.c[1] ? seatAt(r, y2) : m;
                    const rho2 = Math.min(RM, Math.max(standR(s), under + CLR, tuck && y2 < seat.c[1] ? 0 : rho));
                    const q = [Cw[0] + rho2 * r[0], y2, Cw[2] + rho2 * r[2]], d = len(sub(q, prev));
                    if (s + d > Ls) { pts.push(lerp3(prev, q, (Ls - s) / d)); s = Ls; break; }
                    s += d; pts.push(q); prev = q; rho = rho2; y = y2;
                    if (tuck && y2 <= yEnd) break;
                }
                // on the floor: out a little way along it, the rest of its length in folds
                if (!tuck && s < Ls) { const run = Math.max(0, Math.min(Ls - s, FLOOR, RM - rho)), q = [prev[0] + r[0] * run, YF, prev[2] + r[2] * run]; if (run > 1e-3) pts.push(q); }
                const cum = [0];
                for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + len(sub(pts[i], pts[i - 1])));
                const T = cum[cum.length - 1] || 1, out = [];
                let j = 0;
                for (let i = 0; i <= NS; i++) {
                    const want = (i / NS) * T;
                    while (j < pts.length - 2 && cum[j + 1] < want) j++;
                    const seg = cum[j + 1] - cum[j] || 1;
                    out.push(lerp3(pts[j], pts[j + 1] ?? pts[j], clamp((want - cum[j]) / seg)));
                }
                return out;
            };
            const cols = [];
            for (let it = 0; it < NT; it++) {
                const v = it / NT, th = v * TAU;
                // the column's length and how far out it hangs on its own: the standing skirt's
                let Ls = 0, q0 = skirtAt(0, v);
                const sR = [[0, Math.hypot(...secXZ(SKIRT[0][1], SKIRT[0][2], SKIRT[0][3], th))]];
                for (let k = 1; k <= 12; k++) { const q1 = skirtAt(k / 12, v), [, a, bk, fr] = crow(SKIRT, k / 12); Ls += len(sub(q1, q0)); q0 = q1; sR.push([Ls, Math.hypot(...secXZ(a, bk, fr, th))]); }
                const standR = (s) => { let i = 0; while (i < sR.length - 2 && sR[i + 1][0] < s) i++; return lerp(sR[i][1], sR[i + 1][1], clamp((s - sR[i][0]) / (sR[i + 1][0] - sR[i][0] || 1))); };
                const W0 = TB(skirtAt(0, v)), rh = [W0[0] - Cw[0], 0, W0[2] - Cw[2]], r = len(rh) > 1e-4 ? unit(rh) : unit([Math.sin(th), 0, -Math.cos(th)]);
                const free = column(W0, r, Ls, standR, false);
                // at the back the cloth is tucked under her as she sits back on her heels
                const wt = smooth(1.25, 0.35, Math.abs(Math.atan2(Math.sin(th), Math.cos(th)))) * (SKP.tuck ?? 1);
                const tk = wt > 0.001 ? column(W0, r, Ls, standR, true) : null;
                cols.push(tk ? free.map((q, i) => lerp3(q, tk[i], wt)) : free);
            }
            // smoothed round her (neighbouring lines that met the body differently)
            for (let pass = 0; pass < 2; pass++) {
                const prev = cols.map((c) => c.map((q) => q.slice()));
                for (let it = 0; it < NT; it++) for (let i = 1; i <= NS; i++) {
                    const a = prev[(it + NT - 1) % NT][i], b = prev[it][i], c2 = prev[(it + 1) % NT][i];
                    cols[it][i] = [(a[0] + 2 * b[0] + c2[0]) / 4, (a[1] + 2 * b[1] + c2[1]) / 4, (a[2] + 2 * b[2] + c2[2]) / 4];
                }
            }
            DT = { NT, NS, cols };
        }
        const drapeCore = (u, v) => {
            const { NT, NS, cols } = DT, f = (((v % 1) + 1) % 1) * NT, i0 = Math.floor(f), tt = f - i0;
            const col = (k) => crow(cols[((i0 + k) % NT + NT) % NT], u);
            return crow([col(-1), col(0), col(1), col(2)], (1 + tt) / 3);
        };
        // the draped cloth's way out (for the folds and the side the cells face)
        const drapeOut = (u, v) => {
            const e = 0.004, a = drapeCore(Math.max(0, u - e), v), b = drapeCore(Math.min(1, u + e), v), c1 = drapeCore(u, v - e), c2 = drapeCore(u, v + e);
            let n = unit(cross(sub(b, a), sub(c2, c1)));
            const th = v * TAU, ref = add(rB([Math.sin(th), 0, -Math.cos(th)]), [0, 0.6, 0]);
            return dot(n, ref) < 0 ? mul(n, -1) : n;
        };
        const skirtP = (u, v, out = 0) => {
            if (!DT) return swungAt(u, v, out);
            const th = v * TAU, fd = crow(SKIRT, u)[4], f = skirtFolds(th, u) * fd * (1 + 0.6 * smooth(0.5, 1, u)) + out;
            const dp = add(drapeCore(u, v), mul(drapeOut(u, v), f));
            return DRP >= 1 ? dp : lerp3(swungAt(u, v, out), dp, DRP);
        };
        const skirtSide = (u, v) => (DT ? drapeOut(u, v) : sub(skirtP(u, v), TB([0, crow(SKIRT, u)[0], 0.004])));
        const skirt = PO ? mesh(skirtP, DT ? 34 : 26, 128, null, skirtSide) : mesh(skirtAt, 26, 128, (u) => [0, crow(SKIRT, u)[0], 0.004]);

        // ---------------------------------------------------------------- the bodice
        const bodiceAt = (u, v, out = 0) => {
            const [y, a, bk, fr] = crow(BODICE, u), th = v * TAU, [px, pz] = secXZ(a + out, bk + out, fr + out, th);
            return up([px, y, pz]);
        };
        const bodice = mesh(bodiceAt, 30, 96, (u) => up([0, crow(BODICE, u)[0], 0]));
        // the bodice's surface height over a place (for what lies on the shoulders: the collar)
        const bodiceTop = (px, pz) => {
            let prev = null, best = [1e9, BODICE[0][0]];
            for (const [y, a, bk, fr] of BODICE) {
                const v = Math.abs(px / a) ** (2 / EX) + Math.abs(pz / (pz < 0 ? bk : fr)) ** (2 / EX);
                if (v <= 1) return (prev ? lerp(prev[0], y, (prev[1] - 1) / (prev[1] - v)) : y) + rise;
                if (v < best[0]) best = [v, y];
                prev = [y, v];
            }
            return best[1] + rise;   // past the body's reach: where it comes nearest
        };

        // ---------------------------------------------------------------- the arms
        // Each arm one tube along a smooth bone from inside the sleeve to the wrist, the elbow a
        // soft round where the bones meet (its point to the back), the forearm thinning to the wrist.
        const arms = [0, 1].map((i) => {
            // (o.letGo 0…1: her right hand leaves the box and hangs at her side)
            const lg2 = i === 0 ? clamp(o.letGo ?? 0) : 0;
            const sd = i === 0 ? 1 : -1, S = up([sd * BUILD.sho, BUILD.shoY, -0.008]);
            let E = up(lerp3(Q.elbow[i], [0.15, 1.06, -0.012], lg2), 0.6), W = lerp3(Q.wrist[i], [0.165, 0.84, 0.005], lg2), H3 = null;
            // (a posed arm: its wrist, and its hand built by Hand3 from her shoulder, the elbow its)
            const AP = PO?.arms?.[i];
            if (AP) {
                W = AP.W;
                if (AP.hand && typeof Hand3 !== 'undefined') {
                    const h = AP.hand;
                    H3 = Hand3.place({ shoulder: world(S), wrist: world(W), u: worldDir(unit(h.u)), w: worldDir(unit(h.w)), pose: typeof h.pose === 'string' ? Hand3.POSES[h.pose] : h.pose, side: i === 0 ? 'right' : 'left', upper: ARM.upper, fore: ARM.fore, size: h.size ?? ARM.hand, swivel: worldDir(h.swivel ?? [sd * 0.35, -1, -0.15]) });
                    E = own(H3.elbow);
                } else E = AP.E;
            }
            // the bone: shoulder → elbow → wrist, rounded at the elbow
            const ctrl = [S, lerp3(S, E, 0.55), lerp3(S, E, 0.92), E, lerp3(E, W, 0.1), lerp3(E, W, 0.5), W];
            const bone = (s) => crow(ctrl, s);
            const tan = (s) => unit(sub(bone(Math.min(1, s + 0.01)), bone(Math.max(0, s - 0.01))));
            const bend = unit(cross(sub(E, S), sub(W, E)));
            const ref = (s) => { const T = tan(s); let b = sub(mul(unit(sub(S, W)), 1), mul(T, dot(unit(sub(S, W)), T))); b = unit(add(b, mul(unit([sd, 0, 0]), 0.0001))); return b; };
            // radius along it (s 0 shoulder … 1 wrist; the elbow near s 0.5)
            const RAD = [[0, 0.03], [0.15, 0.028], [0.32, 0.026], [0.45, 0.023], [0.5, 0.024], [0.56, 0.0245], [0.68, 0.024], [0.86, 0.02], [1, 0.0172]];
            const f = (u, v) => {
                const s = lerp(0.12, 1, u), c = bone(s), T = tan(s), N1 = unit(cross(bend, T)), N2 = unit(cross(T, N1)), a = v * TAU;
                let r = tab(RAD, s);
                // the elbow's point: a soft bump on its outer side
                const pt = Math.exp(-(((s - 0.5) / 0.05) ** 2)), outw = Math.max(0, -Math.cos(a));
                r += 0.005 * pt * outw ** 2;
                return add(c, add(mul(N1, r * Math.cos(a)), mul(N2, r * Math.sin(a) * 0.92)));
            };
            return { i, sd, S, E, W, bone, tan, f, c: (u) => bone(lerp(0.12, 1, u)), M: null, H3, hand: AP?.hand };
        });
        arms.forEach((A) => (A.M = mesh(A.f, 30, 26, A.c)));

        // ---------------------------------------------------------------- the puffed sleeves
        // From the armhole over the shoulder, ballooning out round the upper arm, gathered into a
        // white band: [t down the upper arm from the shoulder joint, radius]; gathers stand at the
        // top (where it is set into the armhole) and at the band.
        const SLV = [[-0.04, 0.01], [-0.03, 0.028], [-0.014, 0.04], [0.008, 0.046], [0.032, 0.048], [0.055, 0.045], [0.075, 0.039], [0.088, 0.033], [0.096, 0.031]];
        const sleeves = arms.map((A) => {
            const ax = unit(sub(A.E, A.S)), side = unit(rB([A.sd, 0.35, 0])), N1 = unit(sub(side, mul(ax, dot(side, ax)))), N2 = cross(ax, N1);
            const f = (u, v) => {
                const t2 = lerp(SLV[0][0], SLV[SLV.length - 1][0], u), r0 = tab(SLV, t2), a = v * TAU;
                const gat = Math.sin(a * 12 + 0.5) * (0.0025 * smooth(0.45, 0.0, u) + 0.002 * smooth(0.7, 1, u));
                const r = r0 + gat, inward = Math.cos(a) < 0 ? 1 - 0.22 * Math.cos(a) ** 2 * smooth(0.0, 0.5, u) : 1;
                return add(add(A.S, mul(ax, t2)), add(mul(N1, r * Math.cos(a) * inward), mul(N2, r * Math.sin(a))));
            };
            const c = (u) => add(A.S, mul(ax, lerp(SLV[0][0], SLV[SLV.length - 1][0], u)));
            const band = (u, v) => { const t2 = lerp(0.094, 0.108, u), a = v * TAU, r = 0.0315; return add(add(A.S, mul(ax, t2)), add(mul(N1, r * Math.cos(a)), mul(N2, r * Math.sin(a)))); };
            const bc = (u) => add(A.S, mul(ax, lerp(0.094, 0.108, u)));
            return { A, ax, N1, N2, f, c, M: mesh(f, 18, 56, c), band, bc, B: mesh(band, 3, 40, bc) };
        });

        // ---------------------------------------------------------------- the collar
        // A round collar in two halves that meet at the front, lying on her shoulders round the
        // whole neck; at the back it is one piece. th from the middle of the back; w across it from
        // the neckline (0) to its outer edge (1). Its width rounds off at the two front corners.
        const NECKR = { a: 0.05, bk: 0.046, fr: 0.047, y: 1.352 };
        const colW = (th) => { const f = Math.abs(Math.atan2(Math.sin(th), Math.cos(th))) / Math.PI, w = lerp(0.03, 0.044, smooth(0.05, 0.45, f)); return w * (f < 0.82 ? 1 : Math.sqrt(Math.max(0, 1 - ((f - 0.82) / 0.18) ** 2))) + 0.001; };
        const collarAt0 = (u, v, lift = 0.0035) => {
            const th = lerp(-Math.PI + 0.02, Math.PI - 0.02, v), [nx, nz] = secXZ(NECKR.a, NECKR.bk, NECKR.fr, th), rr = Math.hypot(nx, nz), d = [nx / rr, nz / rr];
            const w = colW(th) * u, px = nx + d[0] * w, pz = nz + d[1] * w;
            let y = bodiceTop(px, pz);
            if (u < 0.08) y = Math.max(y, NECKR.y + rise + 0.004 - u * 0.04);
            return [px, y + lift, pz];
        };
        const collarAt = (u, v, lift) => TB(collarAt0(u, v, lift));
        const collar = mesh(collarAt, 8, 120, null, () => rB([0, 1, 0]));

        // ---------------------------------------------------------------- the neck and the head
        const neckAt = (u, v) => {
            const y = lerp(BUILD.neck.y0, BUILD.neck.y1, u), a = v * TAU, k = smooth(0.3, 1, u);
            const p = [BUILD.neck.rx * Math.sin(a) * (1 + 0.15 * (1 - u)), y, BUILD.neck.z - BUILD.neck.rz * Math.cos(a)];
            return lerp3(up(p), hd(p), k);
        };
        const neck = mesh(neckAt, 10, 32, (u) => lerp3(up([0, lerp(BUILD.neck.y0, BUILD.neck.y1, u), BUILD.neck.z]), hd([0, lerp(BUILD.neck.y0, BUILD.neck.y1, u), BUILD.neck.z]), smooth(0.3, 1, u)));
        const egg = (M, th, v, out = 0) => [M.c[0] + (M.a + out) * Math.cos(v) * Math.sin(th), M.c[1] + (M.b + out) * Math.sin(v), M.c[2] - (M.d + out) * Math.cos(v) * Math.cos(th)];

        // ---------------------------------------------------------------- the hair
        // The long hair is one sheet from the crown down the back to her waist: its columns are
        // strands round the back of the head (a, from her left ear's tuck round the back to her
        // right temple), its rows run down them. Over the head it lies on the hair's shell (with
        // the head's turn and bow); past the nape it falls on its own, behind the shoulders and
        // down the back, out to its widest over the shoulder blades, and parts into seven locks of
        // their own widths and lengths, each narrowing to a point that curls a little its own way.
        // On her left the hair is tucked behind the ear under the clip (the ear shows) and a lock
        // goes forward over the shoulder; on her right it falls over the ear.
        const HS = BUILD.hair, A0 = -1.62, A1 = 1.95;
        const LOCKB = [0, 0.115, 0.25, 0.405, 0.56, 0.705, 0.86, 1];        // where the locks part (v)
        const LOCKL = [0.05, 0.08, 0.098, 0.118, 0.088, 0.104, 0.056];      // each one's point past the notches (m)
        const LOCKC = [-0.009, 0.005, -0.006, 0.002, 0.007, -0.004, 0.01];   // the way its point curls (m, + her right)
        const lockOf = (v) => { let k = 0; while (k < LOCKL.length - 1 && v > LOCKB[k + 1]) k++; return [k, clamp((v - LOCKB[k]) / (LOCKB[k + 1] - LOCKB[k]))]; };
        const notchY = (v) => 1.003 + 0.04 * (2 * v - 1) ** 2;
        const tipY = (v) => { const [k, f] = lockOf(v), d = Math.abs(f - 0.5) * 2; return notchY(v) - LOCKL[k] * (1 - d) ** 1.15; };
        // the draught and the time stop's wind move the hair's lower half (on twos)
        const dr = still ? 0 : (o.draught ?? (view === 'over' ? 1 : 0));
        const wind = o.hairWind ?? 0;
        const sway = (u, v) => {
            const kk = smooth(0.34, 1, u) ** 1.15, [lk, lf] = lockOf(v), q = lk + lf, ph = tw * 3.1 + lk * 1.9;
            let dx = 0, dz = 0, dy = 0;
            if (dr) {
                // the cold air falling out of the fridges' doors pushes the ends back towards us and
                // lifts them a little, each lock on its own beat
                dx += dr * 0.0065 * kk * Math.sin(ph) + dr * 0.003 * kk * Math.sin(tw * 5.3 + q * 0.7);
                dz += -dr * 0.016 * kk * (0.55 + 0.45 * Math.sin(ph * 0.7 + 1 + lk));
                dy += dr * 0.004 * kk * kk * (0.5 + 0.5 * Math.sin(ph * 0.9 + lk * 2.3));
            }
            if (wind) {
                // long slow waves down the strands, as under water: the hair spreads and lifts
                const w2 = smooth(0.25, 1, u), ph2 = tw * 1.6 - u * 5.5 + q * 0.45;
                dx += wind * (0.05 * (2 * v - 1) * w2 + 0.022 * w2 * Math.sin(ph2));
                dz += -wind * (0.05 * w2 + 0.025 * w2 * Math.sin(ph2 + 1.2));
                dy += wind * 0.06 * w2 * w2;
            }
            return [dx, dy, dz];
        };
        // Leaning forward, the hair's free part hangs from her nape (its weight, not her back): the
        // locks at her sides slide off her shoulders and fall straight past them, the middle ones
        // stay lying on her back (o.pose.hang: how much, 1 by default)
        // Bowing further, it parts down her back at the cleft nearest the middle (PART_V) and each
        // half slides away to its side, so the back of her dress shows between them.
        const NAPE = TB(up0([0, 1.36, -0.085]));
        const PART_V = 0.405, PART = PO ? smooth(0.2, 0.6, ln0) * (PO.part ?? 1) : 0, sideW = rB([1, 0, 0]);
        const hang = (p, s, w, v) => {
            if (!PO || ln0 < 0.03) return p;
            const side = smooth(0.42, 0.9, Math.abs(s)), k = ln0 * (PO.hang ?? 1) * (0.2 + 0.8 * side) * smooth(0.04, 0.45, w);
            const r = sub(p, NAPE), c = Math.cos(k), sn = Math.sin(k);
            const q = add(NAPE, [r[0], r[1] * c + r[2] * sn, -r[1] * sn + r[2] * c]);
            if (!PART || v == null) return q;
            return add(q, mul(sideW, (v < PART_V ? -1 : 1) * PART * 0.04 * (1 - 0.6 * smooth(0.3, 0.8, Math.abs(s))) * smooth(0.16, 0.5, w)));
        };
        const UH = 0.3;                                            // the share of the rows over the head
        const LAT0 = -0.3;                                         // where the fall leaves the shell
        // the shell's surface a little uneven where strands part (the outline bumps, never an egg)
        const shellOut = (a, lat) => 0.003 + 0.0035 * Math.max(0, Math.sin(a * 5.2 + 0.7)) * Math.cos(lat) + 0.002 * Math.sin(a * 9 + 2) * Math.cos(lat);
        const tuckK = (a, w) => smooth(-0.95, -1.5, a) * w;     // pulled in behind her left ear
        const sheetAt = (u, v) => {
            const a = lerp(A0, A1, v);
            if (u <= UH) {
                const lat = lerp(Math.PI / 2 - 0.04, LAT0, u / UH), p = egg(HS, a, lat, shellOut(a, lat)), tk = tuckK(a, smooth(0.25, 1, u / UH));
                return hd([p[0] * (1 - 0.14 * tk), p[1], p[2] - 0.016 * tk]);
            }
            const w = (u - UH) / (1 - UH), [k, f] = lockOf(v), vc = lerp(LOCKB[k], LOCKB[k + 1], 0.5);
            // each lock narrows to its point: its columns gather towards its middle
            const ve = lerp(v, vc, 0.3 * smooth(0.74, 1, w) ** 1.6), ae = lerp(A0, A1, ve), s = Math.sin(ae);
            const top = egg(HS, ae, LAT0, shellOut(ae, LAT0)), y1 = tipY(v), y = lerp(top[1], y1, w);
            // across: out to its widest over the shoulder blades, a little in again at the waist
            const half = tab([[0.95, 0.13], [1.1, 0.136], [1.24, 0.134], [1.32, 0.127], [1.4, 0.119], [1.46, 0.113]], y);
            const sx = s * Math.abs(s) ** -0.2 * (ae < 0 ? 0.94 : 1);
            const x2 = lerp(top[0] * (1 - 0.14 * tuckK(ae, 1)), sx * half, smooth(0, 0.42, w)) + LOCKC[k] * smooth(0.62, 1, w) ** 2;
            // depth: off the back of the head, then lying on the shoulder blades
            const back = tab([[0.95, -0.106], [1.1, -0.104], [1.2, -0.102], [1.28, -0.099], [1.36, -0.098], [1.46, -0.105]], y);
            const sideZ = smooth(0.75, 1, Math.abs(s));
            const z2 = lerp(top[2] - 0.016 * tuckK(ae, 1), back + 0.055 * sideZ, smooth(0, 0.45, w));
            const top2 = hd(top), kd = 1 - smooth(0, 0.32, w), sw = sway(u, v);
            // (carried by the upper body as it lies on her back; the head's own turn and bow carry its top)
            const pT = TB([x2, up0([0, y, 0], 1)[1], z2]), tT = TB(top);
            return hang([pT[0] + (top2[0] - tT[0]) * kd + sw[0], pT[1] + (top2[1] - tT[1]) * kd + sw[1], pT[2] + (top2[2] - tT[2]) * kd + sw[2]], s, w, v);
        };
        const sheetSide = (u, v) => { const a = lerp(A0, A1, v); return hdDir([Math.sin(a), u < UH ? 0.7 : 0, -Math.cos(a) - 0.25]); };
        const sheet = mesh(sheetAt, 58, 112, null, sheetSide);
        // the cap over the crown and the forehead (under the sheet from behind; from in front it is
        // the fringe's root)
        // (its lower edge is the hairline: the fringe's points over the brows, longer strands down
        // the temples, straight round the back where the sheet covers it)
        const hairline = (a) => { const fr = smooth(1.75, 2.3, Math.abs(a)), q = (Math.abs(a) * 9.5) % 1, tooth = (1 - Math.abs(q - 0.5) * 2) ** 1.5; return -0.3 + fr * (0.18 - 0.2 * tooth) - 0.22 * smooth(2.1, 1.75, Math.abs(a)) * smooth(1.45, 1.75, Math.abs(a)) * (0.5 + tooth); };
        const cap = mesh((u, v) => { const a = lerp(-Math.PI, Math.PI, v), lat = lerp(Math.PI / 2 - 0.01, hairline(a), u); return hd(egg(HS, a, lat, shellOut(a, lat) - 0.001)); }, 12, 120, () => hd(HS.c));
        // the tuft at the crown: one strand that stands up from above her left eye and curls back
        // (her close-up's TUFTS), as a flat ribbon
        const tuft = (() => {
            const r = egg(HS, -2.75, 1.18, 0.002);
            const C = [r, add(r, [0.002, 0.016, -0.004]), add(r, [0.004, 0.028, -0.016]), add(r, [0.006, 0.031, -0.031])].map(hd);
            return { C, w: [0.0075, 0.0068, 0.0045, 0] };
        })();
        // her left ear, the hair tucked behind it (a shallow shell, its rim out from the head)
        const EARC = [-0.071, 1.413, 0.002];
        const ear = mesh((u, v) => {
            const a = v * TAU, r = 1 - 0.25 * u;
            return hd([EARC[0] - 0.006 - 0.005 * u - 0.002 * Math.cos(a), EARC[1] + 0.024 * r * Math.sin(a) + 0.003, EARC[2] - 0.004 + 0.012 * r * Math.cos(a)]);
        }, 3, 24, null, () => hdDir([-1, 0, -0.2]));
        // the clip above it: a little white cloud lying on the hair
        const clipC = egg(HS, -1.6, 0.16, 0.004), clipN = unit([-1, 0.12, 0.02]), clipT = unit(cross([0, 1, 0], clipN)), clipU = cross(clipN, clipT);
        const CLIPS = [[-14, 0], [-12, -6], [-6, -9], [-1, -5], [5, -8], [12, -4], [13, 2], [7, 5], [-1, 6], [-8, 5], [-13, 3]];
        const clipPts = CLIPS.map(([a2, b2]) => hd(add(clipC, add(mul(clipT, -a2 * 0.001), mul(clipU, -b2 * 0.001)))));
        // the lock that comes from in front of her left ear and falls forward over the shoulder;
        // o.lockOff 0…1 slides it back off the shoulder
        const lockOff = clamp(o.lockOff ?? 0);
        const lockCtl = [
            hd(egg(HS, -1.42, -0.12, 0.004)), hd([-0.098, 1.37, -0.004]),
            TB(lerp3([-0.1, 1.335 + rise, 0.045], [-0.112, 1.335 + rise, -0.055], lockOff)),
            TB(lerp3([-0.09, 1.235, 0.096], [-0.122, 1.225, -0.094], lockOff)),
            TB(lerp3([-0.083, 1.12, 0.1], [-0.118, 1.11, -0.104], lockOff)),
        ];
        const lockAt = (u, v) => {
            const c = crow(lockCtl, u), T = unit(sub(crow(lockCtl, Math.min(1, u + 0.01)), crow(lockCtl, Math.max(0, u - 0.01))));
            const out = unit(sub([c[0], c[1], c[2]], [0, c[1], 0])), B = unit(cross(T, out)), N = unit(cross(B, T)), a = v * TAU;
            const wd = 0.019 * Math.sin(Math.PI * Math.min(1, 0.12 + u * 0.92)) ** 0.6, th = 0.007 * (1 - u * 0.6);
            return add(c, add(mul(B, wd * Math.cos(a)), mul(N, th * Math.sin(a))));
        };
        const lockM = mesh(lockAt, 20, 16, (u) => crow(lockCtl, u));

        // ---------------------------------------------------------------- her face, from behind and the side
        // Only what shows past the hair when she turns her head from us: the cheek and the jaw
        // round to a small chin (the close-up's wide round face: 136 mm across, the chin 72 under
        // the eye line), flat skin; the outer end of her left eye's upper lash past the cheek.
        const FACE = { c: [0, 1.428, 0.014], a: 0.066, b: 0.07, d: 0.068 };
        const faceM = mesh((u, v) => {
            const a = lerp(-Math.PI * 0.95, Math.PI * 0.95, v) + Math.PI, lat = lerp(0.35, -Math.PI / 2 + 0.05, u);
            const p = egg(FACE, a, lat, 0);
            // the jaw narrows to the chin under the cheeks
            const k = smooth(-0.3, -1.4, lat);
            return hd([p[0] * (1 - 0.3 * k * k), p[1], p[2] + 0.006 * k]);
        }, 16, 40, () => hd(FACE.c));
        const LASH = [[-0.05, 1.44, 0.061], [-0.06, 1.446, 0.05], [-0.07, 1.452, 0.04]];
        // the box of biscuits she reads: its back to her, its printed front away
        const BX = Q.box, bxR = (p) => { const c2 = Math.cos(BX.tilt), s2 = Math.sin(BX.tilt); return [p[0], p[1] * c2 - p[2] * s2, p[1] * s2 + p[2] * c2]; };
        const bxP = (ax, ay, az) => up(add(BX.c, bxR([ax * BX.w / 2, ay * BX.h / 2, az * BX.d / 2])), 0.5);

        // ---------------------------------------------------------------- order and paint
        const sk = (k = 0.3) => lit('skin', k), skSh = lit('skinShade', 0);
        const D = { base: lit('dress', 0.2), sh: lit('dressShade', 0), in: lit('dressIn', -0.3) };
        const H = { base: lit('hair', 0.1), dark: lit('hairDark', 0), light: lit('hairLight', 0.4), strand: lit('strand', 0), in: lit('hairIn', -0.4) };

        // a calf and its foot in the sandal (from behind: the heel, the strap up it, the ankle strap)
        const drawLeg = (l, ft) => {
            const SM = soleMesh(ft), FM = footMesh(ft);
            const SU = cells(SM, (j, i) => SM.cf[j][i]);
            solid([SU], lit('sole', 0.3));
            paint(lightK(SM, 0.25), lit('soleShade', 0), SU);
            // the sole's edge: its lower half a tan line
            const FU = cells(FM, (j, i) => FM.cf[j][i]), LU = cells(l.M, (j, i) => l.M.cf[j][i]);
            solid([FU, LU], sk());
            paint(lightK(FM, 0.15), skSh, FU);
            paint(lightK(l.M, 0.12), skSh, LU);
            // the skirt's hem casts its shadow on the top of the calf, its edge following the folds
            const hemY = SKIRT[SKIRT.length - 1][0];
            if (!PO) paint(field(l.M, (j, i) => { const q = l.M.p[j][i]; return hemY - 0.04 - 0.008 * Math.sin(Math.atan2(q[0], q[2]) * NF) - q[1]; }), skSh, LU);
            if (PO) {
                // posed (the walk seen from low behind, the legs large): the inner side of each leg,
                // towards the other, in shade, and the crease behind the knee
                paint(field(l.M, (j, i) => 0.55 - dot(l.M.n[j][i], unit([-l.sd, 0, 0.15]))), skSh, LU);
                for (const r of onLine(l.f, l.c, [[0.19, -0.08], [0.18, 0], [0.19, 0.08]], 0.04, 6)) line(r, 'kn' + l.sd, 0.7, INK, [0.4, 0.4]);
            }
            // the straps: round the ankle, up the back of the heel, two across the foot
            const strapRing = (y, r0, w, lean = 0) => (u, v) => {
                const a = v * TAU, yy = y + lerp(-w / 2, w / 2, u) + lean * Math.cos(a), [hw] = calfAt(yy);
                const ax = lerp3([l.sd * BUILD.ankle[0], 0, BUILD.ankle[2]], [l.sd * BUILD.hip, 0, 0], clamp(yy / 0.6));
                const s = Math.sin(a), c = Math.cos(a);
                return legP(l.sd, [ax[0] + (r0 + hw) * s, yy, ax[2] - (r0 + hw + (c > 0 ? 0.003 : 0)) * c]);
            };
            const strap = (f, seed, nu = 2, nv = 40) => {
                const M = mesh(f, nu, nv, (u) => l.c(1).map((q, k) => (k === 1 ? f(u, 0)[1] : q)));
                const U = cells(M, (j, i) => M.cf[j][i]);
                solid([U], lit('sandal', 0.4), 2 * LW * 0.8);
                paint(lightK(M, 0.2), lit('sandalShade', 0), U);
                return M;
            };
            strap(strapRing(0.066, 0.004, 0.01, -0.004), 'ank');
            // up the back of the heel from the sole to the ankle strap
            const hs = mesh((u, v) => { const yy = lerp(SOLE.h, 0.062, u), b = lerp(-0.004, 0.0, u) - 0.001; const p = ft.F(lerp(-0.0055, 0.0055, v), yy, b - 0.002 - 0.006 * Math.sin(u * Math.PI)); return p; }, 4, 3, null, () => sub(ft.F(0, 0, -1), ft.F(0, 0, 0)));
            const HU = cells(hs, (j, i) => hs.cf[j][i]);
            if (fromBehind) { solid([HU], lit('sandal', 0.4), 2 * LW * 0.8); paint(lightK(hs, 0.2), lit('sandalShade', 0), HU); }
            // two straps across the foot, and the toes past them
            for (const b0 of [0.128, 0.168]) {
                const fs = footF(ft, 0.0028), M = mesh((u, v) => fs(lerp(b0, b0 + 0.012, u) / 0.23, (((lerp(-0.27, 0.27, v)) % 1) + 1) % 1), 2, 16, null, (u, v) => { const th = lerp(-0.27, 0.27, v) * TAU; return sub(ft.F(Math.sin(th), Math.cos(th) + 0.3, 0), ft.F(0, 0, 0)); });
                if (!M.cf.some((r) => r.some(Boolean))) continue;
                const U = cells(M, (j, i) => M.cf[j][i]);
                solid([U], lit('sandal', 0.4), 2 * LW * 0.8);
                paint(lightK(M, 0.2), lit('sandalShade', 0), U);
            }
            if (!fromBehind) for (const [k, dv] of [[0, -0.07], [1, -0.02], [2, 0.03]]) for (const r of onLine(footF(ft), footSide(ft), [[0.9, (dv * ft.sd + 1) % 1], [0.985, (dv * ft.sd * 1.1 + 1) % 1]], 0.05, 3)) line(r, 'toe' + ft.sd + k, 0.55, INK, [0.2, 0.4]);
        };

        const drawSkirt = () => {
            const U = cells(skirt, (j, i) => skirt.cf[j][i]);
            // the inside of the far hem, where we see into it from above
            // (posed, from low behind as she walks past: all of its inside, where the eye sees up into
            // it between the hems, in its shade over the legs)
            const IU = cells(skirt, (j, i) => !skirt.cf[j][i] && (PO || j > skirt.nu - 4));
            solid([U, IU], D.in);
            paint(U, D.base);
            paint(lightK(skirt, 0.05), D.sh, U);
            // the fold lines: from the hem up each fold's inner line a way, of their own lengths
            for (let k = 0; k < NF; k++) {
                const len2 = 0.3 + 0.32 * (0.5 + 0.5 * jit(k, 5)), uv = [];
                for (let q = 0; q <= 8; q++) { const u = lerp(1, 1 - len2, q / 8); uv.push([u, (((troughAt(k, u) / TAU) % 1) + 1) % 1]); }
                for (const r of PO ? onLine(skirtP, skirtSide, uv, 0.05, 3) : onLine(skirtAt, (u) => [0, crow(SKIRT, u)[0], 0], uv, 0.05, 3)) line(r, 'sf' + k, 0.8, INK, [0.05, 0.7]);
            }
            // the placket of the bodice's buttons, on down the front of the skirt (the close-up's two lines)
            if (!fromBehind) for (const dv of [-0.011, 0.011]) for (const r of PO ? onLine(skirtP, skirtSide, [[0.012, 0.5 + dv], [0.5, 0.5 + dv * 1.1], [0.98, 0.5 + dv * 1.2]], 0.05, 8) : onLine(skirtAt, (u) => [0, crow(SKIRT, u)[0], 0], [[0.012, 0.5 + dv], [0.5, 0.5 + dv * 1.1], [0.98, 0.5 + dv * 1.2]], 0.05, 8)) line(r, 'pk' + dv, 0.7, INK, [0.02, 0.1]);
            // the waist seam round her
            for (const r of PO ? onLine(skirtP, skirtSide, Array.from({ length: 33 }, (_, i) => [0.012, i / 32]), 0.02) : onLine(skirtAt, () => [0, 1, 0], Array.from({ length: 33 }, (_, i) => [0.012, i / 32]), 0.02)) line(r, 'ws', 0.9, INK, [0.05, 0.05]);
        };

        const drawArm = (A) => {
            const U = cells(A.M, (j, i) => A.M.cf[j][i]);
            solid([U], sk());
            paint(lightK(A.M, 0.12), skSh, U);
            // the sleeve's white band casts its shadow on the arm under it
            paint(field(A.M, (j) => lerp(0.12, 1, j / A.M.nu) - 0.255), skSh, U);
        };

        // an arm Hand3 builds (o.pose.arms[i].hand): the forearm, the hand and the bare upper arm up
        // under the sleeve's band are one skin, seen from the shot's own camera (o.pose.camera);
        // hand.behind: things it goes behind (Hand3 boxes in the world), hand.before(g): what it holds,
        // drawn first
        const drawHand3 = (A) => {
            const C3 = PO.camera, h = A.hand;
            if (!C3) return drawArm(A);
            const V = Hand3.view(C3);
            if (h.before) h.before(g);
            Hand3.draw(g, V.arm({ ...A.H3, bare: ARM.upper - 0.1, few: h.few }), V.cam, {
                fill: sk(), shade: skSh, nail: lit('nail', 0.5), ink: INK, seed: 'ah3' + A.i, light: V.dir(LW3),
                behind: (h.behind ?? []).map((b) => V.box(b)), armBand: h.band ?? 0.3,
            });
        };

        const drawBodice = () => {
            const BU = cells(bodice, (j, i) => bodice.cf[j][i]);
            const SUs = sleeves.map((S) => cells(S.M, (j, i) => S.M.cf[j][i]));
            outer([BU], [BU, ...SUs]);
            paint(BU, D.base);
            paint(lightK(bodice, 0.08), D.sh, BU);
            return { BU, SUs };
        };
        const drawSleeve = (S, SU, BU) => {
            outer([SU], [SU, BU]);
            paint(SU, D.base);
            paint(lightK(S.M, 0.1), D.sh, SU);
            // the gathers' lines: short ones from the armhole seam and up from the band
            for (let k = 0; k < 14; k++) {
                const v = (k + 0.5) / 14, l1 = 0.18 + 0.12 * (0.5 + 0.5 * jit(k, 7)), l2 = 0.16 + 0.1 * (0.5 + 0.5 * jit(k, 9));
                for (const r of onLine(S.f, S.c, [[0.08, v], [0.08 + l1, v + 0.004]], 0.08)) line(r, 'sg' + S.A.i + k, 0.7, INK, [0.1, 0.6]);
                for (const r of onLine(S.f, S.c, [[1, v + 0.018], [1 - l2, v + 0.014]], 0.08)) line(r, 'sb' + S.A.i + k, 0.7, INK, [0.1, 0.6]);
            }
            // the band
            const BBU = cells(S.B, (j, i) => S.B.cf[j][i]);
            solid([BBU], lit('collar', 0.4), 2 * LW * 0.85);
            paint(lightK(S.B, 0.15), lit('collarShade', 0), BBU);
        };

        const drawCollar = () => {
            const U = cells(collar, (j, i) => collar.cf[j][i]);
            solid([U], lit('collar', 0.4), 2 * LW * 0.9);
            paint(lightK(collar, 0.3), lit('collarShade', 0), U);
            // its stitching, a little in from the outer edge
            for (const r of onLine(collarAt, (u, v) => rB([0, 1, 0]), Array.from({ length: 61 }, (_, i) => [0.78, i / 60]), 0.0, 1)) line(r, 'cs', 0.6, lit('collarShade', -0.2), [0.05, 0.05], 0.5);
        };

        // (half: cut at the half of the neckline nearer the camera. The neck's cylinder starts 5 cm under
        // the neckline, so below that half of the collar's inner edge it is cut away: it goes into
        // the dress instead of standing over the collar as a box)
        const drawNeck = (half) => {
            const U = cells(neck, (j, i) => neck.cf[j][i]);
            g.save();
            if (half) {
                const wv = (v) => ((v % 1) + 1) % 1, ringP = (v) => TB(collarAt0(0, wv(v), 0.002));
                let v0 = 0, best = 1e9;
                for (let q = 0; q < 48; q++) { const d = Math.hypot(...sub(ringP(q / 48), eye)); if (d < best) { best = d; v0 = q / 48; } }
                const vs = []; for (let q = 0; q <= 24; q++) vs.push(v0 - 0.25 + q / 48);
                const ring = vs.map((v) => X(ringP(v)));
                const dn = (v) => { const c0 = collarAt0(0, wv(v), 0); return X(TB([c0[0] * 1.8, c0[1] - 0.6, c0[2]])); };
                const poly = [...ring, dn(vs[vs.length - 1]), dn(vs[0])], ex = new Path2D();
                ex.rect(-1e5, -1e5, 2e5, 2e5);
                poly.forEach(([px, py], k) => (k ? ex.lineTo(px, py) : ex.moveTo(px, py))); ex.closePath();
                g.clip(ex, 'evenodd');
            }
            solid([U], sk());
            paint(lightK(neck, 0.2), skSh, U);
            g.restore();
        };

        // the hair: the sheet (its back), then over it the clefts between its locks, the head's
        // shadow on the fall, the light across the back of the head, the strands
        const ribbon = (C, wd, seed, fill, sh) => {
            // a flat strand in the line's weight: its middle line through C (world points), its
            // half widths wd, to a point
            const S = C.map((p) => X(p)), L2 = [], R2 = [];
            for (let i = 0; i < S.length; i++) {
                const a2 = S[Math.max(0, i - 1)], b2 = S[Math.min(S.length - 1, i + 1)], dx = b2[0] - a2[0], dy = b2[1] - a2[1], l = Math.hypot(dx, dy) || 1, k2 = wd[i] * pj(C[i])[2];
                L2.push([S[i][0] - (dy / l) * k2, S[i][1] + (dx / l) * k2]); R2.push([S[i][0] + (dy / l) * k2, S[i][1] - (dx / l) * k2]);
            }
            const shape = [...L2.map((q, i) => (i === 0 ? [q[0], q[1], 1] : q)), ...R2.reverse().map((q, i) => (i === 0 ? [q[0], q[1], 1] : i === R2.length - 1 ? [q[0], q[1], 1] : q))];
            Cel.piece(g, { shape, fill, seed, line: { w: FW * 1.1, color: INK }, shade: sh ? [[sh(L2, R2), H.dark]] : undefined });
        };
        const drawTuft = () => ribbon(tuft.C, tuft.w, 'tuft', H.base, (L2) => [...L2.slice(1), ...L2.slice(1).reverse().map((q, i, arr) => q)]);
        const drawEar = () => {
            const U = cells(ear, (j, i) => ear.cf[j][i]);
            // only where it is seen from its side: edge-on behind the cheek it reads as a stray line
            if (dot(hdDir([-1, 0, -0.2]), unit(sub(eye, hd(EARC)))) < 0.35) return;
            solid([U], sk(), 2 * FW * 1.2);
            // the rim's inner line (the close-up's two lines in the ear)
            const rim = (a2) => hd([EARC[0] - 0.012, EARC[1] + 0.017 * Math.sin(a2) + 0.003, EARC[2] - 0.004 + 0.0085 * Math.cos(a2)]);
            const pts = []; for (let q = 0; q <= 10; q++) pts.push(X(rim(lerp(0.5, 2.6, q / 10))));
            if (dot(hdDir([-1, 0, -0.2]), unit(sub(eye, hd(EARC)))) > 0.55) line(pts, 'ear', 0.8, INK, [0.3, 0.4]);
        };
        const drawClip = () => {
            const n = hdDir(clipN), c0 = hd(clipC);
            if (dot(n, unit(sub(eye, c0))) < 0.25) return;   // edge-on it would read as a dark bar
            Cel.piece(g, { shape: clipPts.map((p) => X(p)), fill: lit('clip', 0.4), seed: 'clip', line: { w: FW, color: INK }, shade: [[clipPts.slice(5, 11).map((p) => X(p)).concat([X(clipPts[0])]), lit('clipShade', 0)]] });
        };
        const drawLock = () => {
            const U = cells(lockM, (j, i) => lockM.cf[j][i]);
            solid([U], H.base, 2 * FW * 1.1);
            paint(lightK(lockM, 0.3), H.dark, U);
            for (const r of onLine(lockAt, (u) => crow(lockCtl, u), [[0.08, 0.02], [0.85, 0.06]], 0.05, 10)) line(r, 'lk', 0.75, H.strand, [0.3, 0.6]);
        };
        const drawFace = () => {
            const U = cells(faceM, (j, i) => faceM.cf[j][i]);
            if (!faceM.cf.some((r) => r.some(Boolean))) return;
            solid([U], lit('skin', 0.3));
            // the lashes' end, where the eye has turned just past the cheek's edge
            const L0 = hd(LASH[0]), n0 = unit(sub(L0, hd(FACE.c))), fc = dot(n0, unit(sub(eye, L0)));
            if (o.lash && fc > -0.12 && fc < 0.12) {
                // the upper lash's outer end, a dark point out past the cheek's line, and one flick
                const P2 = LASH.map((q) => X(hd(q))), dx = P2[2][0] - P2[0][0], dy = P2[2][1] - P2[0][1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, wd = 0.004 * pj(LASH[0])[2];
                Cel.piece(g, { shape: [[P2[0][0] + nx * wd, P2[0][1] + ny * wd, 1], [P2[1][0] + nx * wd * 0.6, P2[1][1] + ny * wd * 0.6], [P2[2][0], P2[2][1], 1], [P2[1][0] - nx * wd * 0.3, P2[1][1] - ny * wd * 0.3], [P2[0][0] - nx * wd, P2[0][1] - ny * wd, 1]], fill: INK, seed: 'lash', line: { w: FW * 0.6 } });
            }
        };
        const drawBox = () => {
            const F6 = [
                [[0, 0, 1], [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]], 'box'], [[0, 0, -1], [[-1, -1, -1], [-1, 1, -1], [1, 1, -1], [1, -1, -1]], 'box'],
                [[1, 0, 0], [[1, -1, -1], [1, 1, -1], [1, 1, 1], [1, -1, 1]], 'boxShade'], [[-1, 0, 0], [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1]], 'boxShade'],
                [[0, 1, 0], [[-1, 1, -1], [-1, 1, 1], [1, 1, 1], [1, 1, -1]], 'boxShade'], [[0, -1, 0], [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1]], 'boxShade'],
            ];
            for (const [n, q, col] of F6) {
                const nw = bxR(n), c0 = bxP(n[0], n[1], n[2]);
                if (dot(nw, sub(eye, c0)) <= 0) continue;
                const pts = q.map((r) => X(bxP(...r)));
                Cel.piece(g, { shape: pts.map((p2) => [p2[0], p2[1], 1]), fill: lit(col, 0.3), seed: 'bx' + n.join(''), line: { w: FW, color: INK } });
                if (n[2] === 1) Cel.fill(g, [[-1, 0.5, 1], [1, 0.5, 1], [1, 1, 1], [-1, 1, 1]].map((r) => { const p2 = X(bxP(...r)); return [p2[0], p2[1], 1]; }), lit('boxBand', 0.3));
            }
        };
        const drawSheet = () => {
            // (parted: the cells across the parting are not hair)
            const gap = (j, i) => PART > 0.02 && i === Math.floor(PART_V * sheet.nv) && j >= Math.ceil((UH + 0.17 * (1 - UH)) * sheet.nu);
            const front = (j, i) => sheet.cf[j][i] && !gap(j, i), backF = (j, i) => !sheet.cf[j][i] && !gap(j, i);
            const U = cells(sheet, front), UB = cells(sheet, backF);
            const capU = cells(cap, (j, i) => cap.cf[j][i]);
            solid([U, UB, capU], H.base);
            paint(UB, H.in);
            paint(capU, H.base);
            // the one shade: where the hair turns from the light, and the clefts between the locks
            // (on the side of each cleft away from the light)
            // (lit by the form's broad normal, the shell's and then the fall's, so small kinks in
            // the sheet leave no stray patches)
            const nS = (u, v) => {
                const a2 = lerp(A0, A1, v), lat = u <= UH ? lerp(Math.PI / 2 - 0.04, LAT0, u / UH) : LAT0, w = u <= UH ? 0 : (u - UH) / (1 - UH);
                return unit(lerp3(hdDir([Math.sin(a2) * Math.cos(lat), Math.sin(lat), -Math.cos(a2) * Math.cos(lat)]), [Math.sin(a2), 0, -Math.cos(a2)], smooth(0, 0.3, w)));
            };
            paint(field(sheet, (j, i) => dot(nS(j / sheet.nu, i / sheet.nv), Lo) - 0.3, front), H.dark, U);
            // each cleft's shade: a wedge on the side of the lock beside it, widening to the ends
            const CL = [0.34, 0.5, 0.3, 0.44, 0.36, 0.28];   // how far up from its notch each cleft runs
            paint(field(sheet, (j, i) => { const u = j / sheet.nu, [k, f] = lockOf(i / sheet.nv); return k === 0 ? 1 : f - 0.22 * smooth(1 - CL[k - 1], 1, u) ** 1.2 + 0.006; }, front), H.dark, U);
            paint(lightK(cap, 0.3), H.dark, capU);
            // the light: streaks across the back of the head, along the strands, each with a thin
            // companion under it (the close-up's LIGHTS)
            const LT = [[0.2, 0.08, 0.06], [0.31, 0.1, 0.075], [0.43, 0.09, 0.07], [0.55, 0.11, 0.08], [0.67, 0.085, 0.065], [0.79, 0.07, 0.05]];
            LT.forEach(([v, u0, l], i) => {
                for (const r of onLine(sheetAt, sheetSide, [[u0, v], [u0 + l, v + 0.006]], 0.12, 5)) Cel.line(g, r, { w: LW * 1.9, color: H.light, seed: 'hl' + i, taper: [0.45, 0.45], tip: 0.1 });
                for (const r of onLine(sheetAt, sheetSide, [[u0 + l * 0.75, v - 0.012], [u0 + l * 1.25, v - 0.01]], 0.12, 4)) Cel.line(g, r, { w: LW * 0.8, color: H.light, seed: 'hm' + i, taper: [0.5, 0.5], tip: 0.1 });
            });
            // the clefts: from each notch up between the locks
            for (let k = 1; k < LOCKB.length - 1; k++) {
                const v = LOCKB[k], uv = [];
                for (let q = 0; q <= 10; q++) uv.push([lerp(1, 1 - CL[k - 1], q / 10), v + 0.002 * q / 10]);
                for (const r of onLine(sheetAt, sheetSide, uv, 0.04, 2)) line(r, 'cl' + k, 0.85, INK, [0.7, 0.04], 0.1);
            }
            // strands: thin lines from the crown down the back, each its own length
            const STR = [[0.06, 0.05, 0.42], [0.17, 0.12, 0.7], [0.29, 0.04, 0.55], [0.335, 0.2, 0.86], [0.47, 0.03, 0.62], [0.505, 0.24, 0.9], [0.63, 0.06, 0.5], [0.655, 0.22, 0.8], [0.77, 0.1, 0.66], [0.93, 0.08, 0.58]];
            // a big picture of her (the turn) gets more of them, as the close-up has
            if (sc > 900) for (let k = 0; k < 22; k++) STR.push([((k * 0.381 + 0.05) % 0.96) + 0.02, 0.03 + 0.18 * (0.5 + 0.5 * jit(k, 11)), 0.35 + 0.5 * (0.5 + 0.5 * jit(k, 13))]);
            STR.forEach(([v, u0, u1], i) => {
                const uv = []; for (let q = 0; q <= 12; q++) uv.push([lerp(u0, u1, q / 12), v + 0.01 * Math.sin(q / 12 * 3 + i)]);
                for (const r of onLine(sheetAt, sheetSide, uv, 0.06, 2)) line(r, 'hs' + i, 0.7, H.strand, [0.35, 0.55], 0.12);
            });
        };

        // ---------------------------------------------------------------- the picture, back to front
        if (fromBehind) {
            if (!PO?.noBox) drawBox();
            for (const A of arms) (A.H3 ? drawHand3(A) : drawArm(A));
            const lg = legs.map((l, i) => [l, feet[i]]).sort((a, b) => len(sub(eye, a[0].c(0.5))) < len(sub(eye, b[0].c(0.5))) ? 1 : -1);
            for (const [l, ft] of lg) drawLeg(l, ft);
            drawSkirt();
            drawLock();
            const { BU, SUs } = drawBodice();
            sleeves.forEach((S, i) => drawSleeve(S, SUs[i], BU));
            drawCollar();
            drawNeck(true);
            drawFace();
            drawTuft();
            drawEar();
            drawSheet();
            drawClip();
        } else {
            drawSheet();
            const lg = legs.map((l, i) => [l, feet[i]]);
            for (const [l, ft] of lg) drawLeg(l, ft);
            drawSkirt();
            const { BU, SUs } = drawBodice();
            sleeves.forEach((S, i) => drawSleeve(S, SUs[i], BU));
            drawCollar();
            drawNeck(true);
            for (const A of arms) (A.H3 ? drawHand3(A) : drawArm(A));
            drawEar();
            drawClip();
            drawLock();
            drawTuft();
        }
        return { psi, h: sc * BUILD.H };
    }


    // ================================================================== 'stop': her whole figure, drawn for its size
    // Time has stopped and she faces him (bars 70–72, the view 'stop'): about 350 px tall, so she
    // is one drawing of her own at that size, not the close-up made small (the line keeps its one
    // weight at every size, so a small close-up reads heavy and its details pile up). Authored
    // point by point in the close-up's units (about a millimetre; the origin on the eye line at
    // the near eye's inner corner, y down), on its construction (W = 50: the eye 1.16 W tall, the
    // nose 0.7 W, the mouth 1.05 W, the chin 1.45 W under the eye line, the hair 3 W above it),
    // and on her build (BUILD: shoulders at 1.29 m, the waist seam at 1.0, the hem at 0.475, the
    // ankles at 0.07). The camera sees her from about 11° to her left, so the face's middle (the
    // nose, the mouth, the chin) sits a little to screen-left of the skull's and the body's.
    // At this size: fewer strands (three between the eyes, two at each temple, four flow lines),
    // one lash flick, no crease, no stitching; the eyes keep their two lights and the iris's ring.
    const SX = -1;                       // the body's middle (her spine) on screen
    const fx = (x) => -16 - (x + 16) * 0.92;   // the far eye: the near one mirrored about the face's middle, a little narrower
    const farOf = (spec) => spec.map((p) => [fx(p[0]), p[1], p[2]]);
    const SE = Akane.EYE_NEAR, SEF = {
        upper: farOf(SE.upper), lower: farOf(SE.lower), brow: farOf(SE.brow), lowerLine: farOf(SE.lowerLine),
        iris: { ...SE.iris, x: fx(SE.iris.x), rx: SE.iris.rx * 0.92 }, flicks: SE.flicks.map(farOf),
    };
    const STOP = {
        // the long hair behind her: past the face on both sides, down behind the shoulders and
        // beside the arms, its ends in points at the small of her back
        back: [[-10, -152], [30, -148], [66, -132], [92, -106], [108, -70], [114, -30], [116, 10], [114, 50], [118, 90], [124, 140], [128, 200], [131, 270], [131, 340], [129, 400],
            [126, 452], [122, 508, 1], [110, 472], [100, 524, 1], [88, 478], [72, 512, 1], [58, 470], [-20, 462], [-80, 470], [-94, 516, 1], [-106, 476], [-119, 527, 1], [-130, 480],
            [-142, 510, 1], [-145, 452], [-147, 400], [-148, 340], [-147, 270], [-144, 200], [-139, 140], [-133, 90], [-129, 50], [-130, 10], [-128, -30], [-120, -72], [-100, -110], [-70, -136], [-40, -149]],
        backShade: [[-104, 44], [-108, 120], [-116, 250], [-128, 540], [114, 540], [110, 250], [104, 120], [100, 44], [60, 20], [-60, 28]],
        backLight: [[104, -22, 1], [110, 24], [106, 68, 1], [100, 24]],
        backLines: [[[-136, 70], [-139, 170], [-138, 270], [-141, 380], [-137, 470]], [[121, 70], [124, 170], [123, 280], [122, 400], [116, 480]], [[-121, 200], [-124, 300], [-126, 420]]],
        tuft: [[-12, -149, 1], [-11, -161], [-4, -171], [9, -175, 1], [0, -166], [-5, -157], [-5, -149, 1]],
        // the cap over the forehead and the fringe's edge, from the far temple to the near one:
        // the hairline arches over each eye, three pointed strands hang between the eyes, two at
        // each temple
        cap: [[112, -42], [113, -70], [94, -108], [60, -136], [20, -148], [-12, -150], [-52, -140], [-90, -112], [-114, -72], [-122, -42]],
        fringe: [[-118, -48], [-110, -30], [-101, -8, 1], [-96, -30], [-90, -46], [-84, -24, 1], [-78, -42], [-70, -56], [-58, -64, 1],
            [-48, -46], [-41, -26], [-37, -11, 1], [-32, -25], [-29, -36, 1], [-25, -20], [-18, -1, 1], [-13, -20], [-10, -34, 1], [-6, -22], [-2, -9, 1],
            [6, -28], [14, -48], [22, -64, 1], [34, -50], [42, -34], [48, -20, 1], [52, -32], [56, -42, 1], [60, -26], [64, -12, 1], [68, -28], [74, -40], [84, -38]],
        strandShade: [[[-37, -11, 1], [-33.5, -22], [-29, -36, 1], [-33, -27], [-35.5, -18]], [[-18, -1, 1], [-14, -18], [-10, -34, 1], [-14.5, -24], [-17, -10]], [[-2, -9, 1], [4.5, -24], [14, -46], [22, -64, 1], [10, -44], [1, -24]]],
        lights: [[[-112, -74, 1], [-98, -104], [-70, -128, 1], [-80, -108], [-95, -86]], [[-40, -138, 1], [-12, -146], [22, -142, 1], [-10, -133]], [[40, -136, 1], [70, -120], [92, -94, 1], [72, -106], [56, -120]]],
        flow: [[[-44, -124], [-50, -96], [-50, -70]], [[-18, -130], [-20, -100], [-19, -66], [-18, -36]], [[30, -126], [32, -98], [30, -70], [28, -48]], [[74, -104], [72, -80], [66, -56], [62, -36]]],
        lockFar: [[-92, -46, 1], [-102, -22], [-108, 8], [-108, 34], [-103, 54], [-96, 68, 1], [-93, 44], [-90, 20], [-88, -4], [-86, -30, 1]],
        wisp: [[56, -40, 1], [58, -12], [60, 12], [63, 34, 1], [66, 10], [68, -14], [70, -40, 1]],
        clip: [[64, -37], [67, -44], [74, -46], [79, -41], [85, -43], [90, -37], [88, -30], [80, -27], [72, -26], [65, -28], [62, -32]],
        // the lock from behind her left ear, forward over her shoulder onto her chest
        lockNear: [[72, 22, 1], [81, 60], [88, 110], [91, 160], [89, 204], [85, 238, 1], [82, 222, 1], [78, 246], [73, 262, 1], [72, 218], [69, 170], [63, 120], [58, 78], [54, 40, 1]],
        lockNearShade: [[88, 110], [91, 160], [89, 204], [85, 238, 1], [83.5, 204], [84, 160], [81, 112]],
        lockNearLine: [[64, 60], [72, 110], [77, 162], [79, 210]],
        // the face: round and wide at the cheeks, a small chin a little to screen-left (the turn)
        face: [[-60, -82], [-80, -56], [-88, -20], [-88, 10], [-84, 32], [-74, 50], [-56, 64], [-34, 72.5], [-12, 75.5], [10, 71], [32, 62], [50, 48], [62, 30], [66, 6], [66, -30], [50, -72], [0, -86]],
        ear: [[62, 2, 1], [67, -6], [75, -2], [78, 14], [74, 31], [67, 40], [62, 34, 1]],
        earIn: [[68, 4], [73, 13], [70, 26]],
        nose: [[-18, 32.5], [-21.5, 39.5, 1], [-17.5, 41]],
        mouth: [[-24, 54.5], [-16, 56.2], [-8.5, 54]],
        neck: [[-32, 58, 1], [-30, 80], [-34, 101, 1], [-25, 124], [-22, 134, 1], [-19, 124], [30, 101, 1], [27, 80], [26, 54, 1]],
        neckShade: [[-32, 58], [26, 54], [22, 70], [-2, 82], [-30, 72]],
        // the dress: its bodice to the waist seam, the puffed sleeves with a white band, the
        // round white collar, the ribbon
        torso: [[-34, 100, 1], [-62, 108], [-92, 120], [-112, 136], [-120, 170], [-122, 210, 1], [-118, 260], [-111, 330], [-105, 392], [-103, 434, 1],
            [101, 434, 1], [103, 392], [109, 330], [116, 260], [120, 210, 1], [118, 170], [110, 136], [90, 120], [60, 108], [30, 100, 1]],
        torsoShade: [
            [[58, 172], [68, 250], [66, 340], [62, 440], [140, 440], [140, 140]],                                   // down her side away from the light
            [[-102, 262, 1], [-80, 279], [-52, 283], [-30, 275, 1], [-48, 292], [-82, 294]],                       // under the bust
            [[-84, 128], [-62, 140], [-30, 142], [-14, 138], [14, 143], [42, 141], [62, 130], [64, 150], [30, 156], [-14, 152], [-60, 154], [-86, 142]], // the collar's shadow
        ],
        placket: [[-11, 150], [-12, 230], [-11, 330], [-10, 432]],
        folds: [[[-112, 214], [-96, 236], [-86, 252]], [[110, 214], [94, 236], [84, 252]], [[-98, 300], [-90, 322]], [[96, 302], [88, 324]]],
        sleeve: [[-90, 116, 1], [-118, 112], [-142, 124], [-160, 148], [-168, 180], [-166, 212], [-159, 236, 1], [-118, 243, 1], [-114, 214], [-116, 180], [-110, 148]],
        sleeveShade: [[-150, 150], [-160, 180], [-160, 214], [-155, 236], [-128, 240], [-140, 214], [-146, 182]],
        gathers: [[[-108, 120], [-118, 132]], [[-128, 120], [-136, 134]], [[-146, 132], [-150, 144]], [[-150, 222], [-150, 234]], [[-136, 226], [-134, 238]], [[-122, 226], [-121, 238]]],
        cuff: [[-160, 228, 1], [-118, 236, 1], [-118, 248, 1], [-160, 240, 1]],
        collarL: [[-40, 96, 1], [-62, 103], [-80, 116], [-84, 130], [-66, 139], [-42, 141], [-23, 133, 1], [-29, 114]],
        collarR: [[22, 96, 1], [40, 103], [56, 116], [58, 130], [42, 140], [14, 142], [-21, 133, 1], [-8, 114]],
        collarRShade: [[-14, 134], [10, 140], [42, 138], [58, 132], [56, 142], [14, 145], [-16, 140]],
        knot: [-22, 136],
        bow: [[[-2, 0, 1], [-24, -12], [-32, 2], [-22, 15, 1]], [[2, 0, 1], [23, -11], [30, 4], [19, 16, 1]],
            [[-3, 3, 1], [-9, 22], [-15, 38, 1], [-10, 36, 1], [-6, 42, 1], [-1, 24], [1, 6, 1]], [[2, 4, 1], [7, 23], [11, 39, 1], [15, 34, 1], [20, 35, 1], [11, 20], [4, 5, 1]]],
        // the skirt: gathered at the waist seam, falling in an A to below the knee; its hem is the
        // front of a ring seen from a little above, waved by the folds the gathers make
        hemY: 920, hemDrop: 34, hemW: 196, waistW: 102,
        // the folds' troughs at the hem: [x, how far up the trough goes (mm), where its line starts]
        troughs: [[-160, 7, 640], [-121, 4, 520], [-74, 8, 700], [-33, 5, 560], [9, 9, 470], [55, 4, 690], [98, 7, 560], [145, 5, 640]],
        // between them, how far each ridge swells under the ring
        ridges: [6, 10, 7, 11, 6, 9, 8, 10, 6],
        gathers: [[-70, 440, 520], [-42, 442, 486], [18, 442, 540], [46, 441, 500], [80, 440, 470]],
        // the legs: [y, outer, inner] half widths about each leg's line, from under the hem to the ankle
        leg: [[880, 33, 30], [960, 32, 29], [990, 31, 30.5], [1030, 35, 30], [1075, 38.5, 33.5], [1120, 36, 34], [1180, 29, 28], [1250, 23, 22], [1310, 19.5, 19], [1352, 20.5, 20]],
        legX: [[880, -58, 56], [1352, -70, 66]],   // each leg's line: [y, far, near]
    };
    // a long thing floating as under water: points move with their distance down it (y0 its root,
    // len its length), each side outwards from the middle xc, a slow wave running down it
    // (up: an updraft's lift, in mm at the tips, the ends rising and spreading as they go)
    const float = (spec, y0, len0, xc, hw, ph, amp, up = 0) => spec.map((p) => {
        const d = clamp((p[1] - y0) / len0, 0, 1.4), k = Math.pow(d, 1.35), side = clamp((p[0] - xc) / hw, -1, 1);
        const w = Math.sin(ph - d * 2.6 + side * 0.8);
        return [p[0] + amp * k * (side * (0.55 + 0.25 * w) + 0.3 * Math.sin(ph * 0.7 - d * 3.1)) + up * k * side * 0.28, p[1] - amp * k * d * (0.3 + 0.12 * w) - up * k * (0.8 + 0.2 * w), p[2]];
    });
    // a small eye: the white, the iris (dark under the lid, a light crescent, the pupil, its
    // ring), two lights, the lash (the face's heaviest line), one flick, a short lower line
    function eyeSmall(g, E, st, ink, cc = (c) => c) {
        // (cc: the colours in the place's light; the eye's own paints are Akane.C's)
        const look = st.look ?? [0, 0], C0 = Akane.C, C = new Proxy(C0, { get: (o, k) => cc(o[k]) });
        const hole = [...E.upper.map((p) => [p[0], p[1]]), ...[...E.lower].reverse().slice(1, -1).map((p) => [p[0], p[1]])];
        hole[0][2] = 1; hole[E.upper.length - 1][2] = 1;
        Cel.fill(g, hole, C.white);
        Cel.within(g, hole, () => {
            Cel.fill(g, [...E.upper.map((p) => [p[0], p[1] - 30]), ...E.upper.map((p) => [p[0], p[1] + 8]).reverse()], C.whiteShade);
            const I = E.iris, ix = I.x + look[0], iy = I.y + look[1], iris = Cel.ellipse(ix, iy, I.rx, I.ry, 0, 14);
            Cel.fill(g, iris, C.iris);
            Cel.within(g, iris, () => {
                Cel.fill(g, Cel.ellipse(ix, iy - I.ry * 0.6, I.rx * 1.25, I.ry * 0.95, 0, 14), C.irisDark);
                Cel.fill(g, Cel.ellipse(ix, iy + I.ry * 0.66, I.rx * 0.8, I.ry * 0.36, 0, 12), C.irisLight);
                Cel.fill(g, Cel.ellipse(ix, iy + I.ry * 0.04, I.rx * 0.45, I.ry * 0.45, 0, 12), C.pupil);
            });
            Cel.line(g, iris, { closed: true, w: Cel.FINE * 0.55, color: C.ring, press: 0, seed: 'ir' });
            // the lights come from the upper left on both eyes
            // (st.mir: the drawing is mirrored, so the lights are drawn the other way round to stay upper left)
            const q = st.mir ? -1 : 1;
            Cel.fill(g, Cel.ellipse(ix - q * I.rx * 0.42, iy - I.ry * 0.42, I.rx * 0.46, I.ry * 0.34, -0.3 * q, 10), cc('#ffffff'));
            Cel.fill(g, Cel.ellipse(ix + q * I.rx * 0.4, iy + I.ry * 0.46, I.rx * 0.22, I.ry * 0.14, 0, 8), cc('#ffffff'));
        });
        Cel.line(g, E.lowerLine.slice(1), { w: Cel.FINE * 0.7, color: ink, seed: 'lo', taper: [0.3, 0.3], tip: 0.2 });
        Cel.line(g, E.upper, { w: Cel.LINE, color: ink, profile: (u) => 0.45 + 0.85 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.06 + u * 0.82)), 0.6), seed: 'lash', taper: [0.1, 0.05], tip: 0.35, press: 0.05 });
        Cel.line(g, E.flicks[0], { w: Cel.LINE, color: ink, profile: (u) => 1.1 * (1 - u * 0.7), taper: [0, 0.4], tip: 0.2, seed: 'fl' });
        Cel.line(g, E.brow, { w: Cel.FINE * 0.7, color: C.strand, seed: 'bw', taper: [0.2, 0.4], tip: 0.3 });
    }
    // the box of biscuits at her chest, its front to us, in the figure's units (w, h: its size)
    function boxSmall(g, bx, by, w, h, d, rot, ink) {
        const C = Akane.C;
        g.save(); g.translate(bx, by); g.rotate(rot);
        const hw = w / 2, hh = h / 2;
        Cel.piece(g, { shape: [[-hw + 2, -hh - 6, 1], [hw + d, -hh - 6, 1], [hw, -hh, 1], [-hw, -hh, 1]], fill: C.boxShade, seed: 'sbt', line: { w: Cel.FINE, color: ink } });
        Cel.piece(g, { shape: [[hw, -hh, 1], [hw + d, -hh - 6, 1], [hw + d, hh - 5, 1], [hw, hh, 1]], fill: C.boxShade, seed: 'sbs', line: { w: Cel.FINE, color: ink }, shade: [[[[hw, -hh], [hw + d, -hh - 6], [hw + d, -hh + 22], [hw, -hh + 28]], C.boxInk]] });
        Cel.piece(g, {
            shape: [[-hw, -hh, 1], [hw, -hh, 1], [hw, hh, 1], [-hw, hh, 1]], fill: C.box, seed: 'sbx', line: { w: Cel.LINE, color: ink },
            shade: [[[[-hw, -hh], [hw, -hh], [hw, -hh + 28], [-hw, -hh + 28]], C.boxBand], [[[-hw, hh - 10], [hw, hh - 10], [hw, hh], [-hw, hh]], C.boxBand]],
            inside: (gg) => {
                // the name as a pale stroke in the band, the berry and its leaf, a splash of milk
                Cel.line(gg, [[-hw + 9, -hh + 14], [-hw + 52, -hh + 14]], { w: Cel.FINE * 0.9, color: '#fff6e6', seed: 'snm', taper: [0.1, 0.1] });
                Cel.fill(gg, [[-40, 8], [-30, -2], [-18, 1], [-8, -6], [4, 2], [8, 12], [0, 22], [-16, 25], [-34, 22]], '#fffaf0');
                Cel.fill(gg, Cel.ellipse(-19, 8, 10, 12, 0, 10), C.berry);
                Cel.fill(gg, [[-27, -3, 1], [-19, -7, 1], [-11, -3, 1], [-19, 0, 1]], C.leaf);
            },
        });
        g.restore();
    }
    // ---- his walkman held at her waist (views crossing, bridge, ground, ground2)
    // The hands skill, step by step. The view, from her body and the cameras: she faces the
    // camera within 10° (the crossing's is 4° to her left and 10° above; ground2's 10° to her
    // right, level; the footbridge's 46° to her right and 38° below), the walkman at her waist,
    // upright, its face (the window, the PLAY key on top) out towards him, its foot in her two
    // cupped hands: both palms up under it, the fingers curled round its foot onto its face, the
    // thumbs up its sides. The reference is the grip «holding a round object» (fingers cupping
    // under it, the thumb on the near side, more hand than object) with the object a small box;
    // from in front a hand cupping from below shows the backs of its curled fingers along the
    // foot of the face, their tips meeting the other hand's in the middle, the heel and the wrist
    // at the side, the thumb along the side edge, the palm hidden under. Handedness, she facing
    // us: her left hand is on screen right, the forearm from her left elbow, the thumb along
    // the walkman's right edge, the fingers pointing to screen-left; her right hand the mirror
    // (N × F and F × N agree with the mirror). At 175 px tall a hand is about 9 px: a contour,
    // the thumb's line and two partings of the fingers, no nails (handcheck.jpg in dev/akane-v2/).
    const WKA = {
        sh: (sd) => [SX + sd * 114, 150], el: (sd) => [SX + sd * 136, 404], wr: (sd) => [SX + sd * 66, 522],
        box: { y0: 424, y1: 536, hw: 44 },
        // her left hand (screen right), from the wrist's top round the thumb, the curled fingers
        // along the foot of the face, under the palm and back to the wrist (u across from SX)
        hand: [[76, 506, 1], [60, 500], [50, 488], [46, 476], [41, 472, 1], [38, 480], [39, 496], [43, 510, 1], [30, 513], [16, 515], [7, 518], [3, 525],
            [6, 533], [16, 541], [30, 548], [48, 553], [66, 549], [80, 534, 1]],
        thumb: [[42, 510], [45, 496], [44, 482]],
        parts: [[[7, 525], [22, 525], [33, 523]], [[12, 534], [26, 537], [38, 538]]],
        shade: [[16, 541], [30, 548], [48, 553], [66, 549], [80, 534], [70, 540], [50, 545], [28, 541]],
    };
    // a limb from a to b: half widths w0 at a and w1 at b, a round end at b
    function limb(a, b, w0, w1, sd) {
        const d = unit([b[0] - a[0], b[1] - a[1], 0]), n = [-d[1], d[0]];
        const at = (u, w) => [a[0] + (b[0] - a[0]) * u + n[0] * w, a[1] + (b[1] - a[1]) * u + n[1] * w];
        const L0 = [at(0, -w0), at(0.5, -(w0 + w1) / 2), at(1, -w1)], L1 = [at(1, w1), at(0.5, (w0 + w1) / 2), at(0, w0)];
        const cap = [[b[0] + d[0] * w1 * 0.7 - n[0] * w1 * 0.7, b[1] + d[1] * w1 * 0.7 - n[1] * w1 * 0.7], [b[0] + d[0] * w1, b[1] + d[1] * w1], [b[0] + d[0] * w1 * 0.7 + n[0] * w1 * 0.7, b[1] + d[1] * w1 * 0.7 + n[1] * w1 * 0.7]];
        const shp = [...L0, ...cap, ...L1];
        return sd < 0 ? shp : shp.reverse();
    }
    // the walkman, upright, its face to us: the body, its shaded edge, the tall window with the
    // cassette on end (two hubs one above the other), the keys on top, PLAY orange
    function walkmanSmall(g, col, ink, tiny) {
        const B = WKA.box, x0 = SX - B.hw, x1 = SX + B.hw, y0 = B.y0, y1 = B.y1;
        const keys = [[-36, -20], [-17, -2], [1, 14]];
        keys.forEach(([a, b], i) => Cel.piece(g, { shape: [[SX + a, y0 + 2, 1], [SX + a, y0 - 5, 1], [SX + b, y0 - 5, 1], [SX + b, y0 + 2, 1]], fill: col('#e7e6e4'), seed: 'wk' + i, line: { w: Cel.FINE * 0.8, color: ink } }));
        Cel.piece(g, { shape: [[SX + 17, y0 + 2, 1], [SX + 17, y0 - 9, 1], [SX + 36, y0 - 9, 1], [SX + 36, y0 + 2, 1]], fill: col('#ec8a44'), seed: 'wkp', line: { w: Cel.FINE * 0.8, color: ink } });
        const body = [[x0 + 6, y0, 1], [x1 - 6, y0, 1], [x1, y0 + 6, 1], [x1, y1 - 6, 1], [x1 - 6, y1, 1], [x0 + 6, y1, 1], [x0, y1 - 6, 1], [x0, y0 + 6, 1]];
        Cel.piece(g, {
            shape: body, fill: col('#c9cbd3'), seed: 'wkb', line: { w: Cel.LINE, color: ink },
            shade: [[[[x1 - 11, y0], [x1, y0], [x1, y1], [x1 - 11, y1]], col('#9a9dab')]],
            inside: (gg) => {
                const wx0 = SX - 31, wx1 = SX + 15, wy0 = y0 + 14, wy1 = y1 - 18;
                Cel.fill(gg, [[wx0, wy0, 1], [wx1 - 9, wy0, 1], [wx1, wy0 + 9, 1], [wx1, wy1, 1], [wx0, wy1, 1]], col('#34343f'));
                if (tiny) return;
                Cel.fill(gg, [[wx0 + 6, wy0 + 8, 1], [wx0 + 16, wy0 + 8, 1], [wx0 + 16, wy1 - 8, 1], [wx0 + 6, wy1 - 8, 1]], col('#e8dcc6'));
                for (const hy of [wy0 + 20, wy1 - 20]) Cel.fill(gg, Cel.ellipse(SX - 4, hy, 7, 7, 0, 10), col('#7a5547'));
                Cel.line(gg, [[SX + 24, y0 + 16], [SX + 24, y1 - 16]], { w: Cel.FINE * 0.6, color: ink, seed: 'wks', taper: [0.1, 0.1] });
            },
        });
    }
    // one cupping hand under the walkman (sd 1: her left, on screen right)
    function cradle(g, sd, col, ink, small) {
        const m = (spec) => spec.map((p) => [SX + sd * p[0], p[1], p[2]]), H = WKA;
        Cel.piece(g, { shape: sd > 0 ? m(H.hand) : m(H.hand).reverse(), fill: col('skin'), seed: 'wh' + sd, line: { w: Cel.LINE * 0.85, color: ink }, shade: [[m(H.shade), col('skinShade')]] });
        Cel.line(g, m(H.thumb), { w: Cel.FINE * 0.75, color: ink, seed: 'wt' + sd, taper: [0.3, 0.5], tip: 0.2 });
        if (!small) H.parts.forEach((l, i) => Cel.line(g, m(l), { w: Cel.FINE * 0.6, color: ink, seed: 'wp' + sd + i, taper: [0.2, 0.6], tip: 0.2 }));
        else Cel.line(g, m(H.parts[0]), { w: Cel.FINE * 0.6, color: ink, seed: 'wp' + sd, taper: [0.2, 0.6], tip: 0.2 });
    }
    function stopFig(g, cam, x, z, L, o) {
        const t = o.t ?? 0, tw = Cel.twos(t), view = o.view ?? 'stop';
        // which way she faces: o.to (a point on the ground), else o.psi (outside the time stop)
        const to = o.to ?? (view !== 'stop' && o.psi != null ? [x + Math.sin(o.psi), z + Math.cos(o.psi)] : [0.7, 1.7]);
        // (on the footbridge she stands on its deck: with the set's own camera, not the one lowered
        // for her (Crossing.cam('bridge', akaneY), whose eye is below the ground), lift her there)
        const deck = view === 'bridge' && o.y == null && cam.eye && cam.eye[1] > 0 && typeof Crossing !== 'undefined' ? Crossing.VIEWS?.bridge?.marks?.akaneY ?? 0 : 0;
        const f = unit([to[0] - x, 0, to[1] - z]), R = [f[2], 0, -f[0]], y0 = o.y ?? deck;
        // the near eye's inner corner on her eye line: 16 mm to her left of her face's middle, 7.5 cm forward
        const O = cam(x - 0.016 * R[0] + 0.075 * f[0], y0 + BUILD.eyeY, z - 0.016 * R[2] + 0.075 * f[2]), F0 = cam(x, y0, z);
        const s = O[2] / 1000, sy = (F0[1] - O[1]) / (BUILD.eyeY * 1000);
        const col = (n) => P.css(L(P.C(HEX[n] ?? n), 0.3)), ink = P.css(P.mix(P.C(Cel.INK), L(P.C(Cel.INK), 0), 0.5));
        const C = Akane.C, small = !!o.small, tiny = !!o.tiny;
        // her hair moves slowly, as under water (the time stop), or stirs in the night air: on
        // twos, a wave every 4.6 s. o.lift (0…1): the beam's updraft lifts her hair and her skirt
        const lift = clamp(o.lift ?? 0), hl = o.lift == null && view === 'bridge' ? 0.3 : lift, wind = o.hairWind ?? (view === 'stop' ? 1 : view === 'bridge' ? 0.8 : 0.45);
        const ph = wind || hl ? tw * (TAU / (4.6 - 1.6 * hl)) : 0, amp = 38 * wind + 40 * hl, up = 210 * hl;
        const fl = (spec, y0, len0, k = 1) => float(spec, y0, len0, -8, 130, ph, amp * k, up * k);
        // the skirt: in the updraft its hem rises a little and flares into a bell, waving on twos
        // (outside the time stop the night air stirs it a little: sl's floor)
        const sl = Math.min(1, lift + (view === 'stop' ? 0 : 0.15)), S = sl ? {
            ...STOP, hemY: STOP.hemY - 48 * sl, hemW: STOP.hemW * (1 + 0.42 * sl), hemDrop: STOP.hemDrop * (1 + 0.8 * sl),
            troughs: STOP.troughs.map((q, i) => [q[0] * (1 + 0.3 * sl), q[1] * (1 + 1.6 * sl), q[2] - 40 * sl + 30 * sl * Math.sin(ph * 1.3 + i * 1.9)]),
            ridges: STOP.ridges.map((r, i) => r * (1 + 1.4 * sl) + 6 * sl * Math.sin(ph * 1.3 + i * 1.7)),
        } : STOP;
        g.save();
        g.translate(O[0], O[1]);
        g.scale(s, sy);
        // A camera on her right (ground, ground2: about 10°; the footbridge) sees her turned the
        // other way: the drawing mirrored about her middle, all but what has a side of its own:
        // her clip stays on her left temple (here the far one), the walkman keeps its face, the
        // eyes' lights stay upper left
        const cd = cam.eye ? [cam.eye[0] - x, cam.eye[2] - z] : [f[0], f[2]], mir = view !== 'stop' && cd[0] * R[0] + cd[1] * R[2] > 0.05 * Math.hypot(cd[0], cd[1]);
        const unMir = (fn) => { if (!mir) return fn(); g.save(); g.translate(2 * SX, 0); g.scale(-1, 1); try { return fn(); } finally { g.restore(); } };
        if (mir) { g.translate(2 * SX, 0); g.scale(-1, 1); }
        const pc = (shape, fill, seed, more = {}) => Cel.piece(g, { shape, fill: col(fill), seed: 'sf' + seed, line: { w: Cel.LINE, color: ink }, ...more });
        const ln = (pts, seed, w = Cel.FINE, color = ink, taper = [0.3, 0.4], tip = 0.15) => Cel.line(g, pts, { w, color, seed: 'sl' + seed, taper, tip });

        // the floor's shadow under her feet
        g.save(); g.globalAlpha = 0.22; Cel.fill(g, Cel.ellipse(SX, 1468, 150, 20, 0, 18), '#3a3f44'); g.restore();
        // the long hair behind her
        const back = fl(S.back, 40, 470);
        pc(back, 'hair', 'bh', { shade: [[fl(S.backShade, 40, 470), col('hairDark')], [S.backLight, col('hairLight')]],
            inside: (gg) => !small && S.backLines.forEach((l, i) => Cel.line(gg, fl(l, 40, 470), { w: Cel.FINE * 0.8, color: col('strand'), seed: 'sbl' + i, taper: [0.3, 0.3], tip: 0.2 })) });
        // Her hands hold the box by its lower corners, the box at her chest facing us. The hands
        // skill, step by step: the view, from her body and the camera, is from in front and a
        // little (11°) to her left, the hands at chest height under the eye line, so we see the
        // backs of the fingers across the box's front, the thumbs behind it. The reference for that
        // grip from that side is Hands.EDGE_HOLD (traced on a study of hands holding a book: a left
        // hand seen from in front, holding a flat thing by its lower corner); her left hand is it
        // at the box's lower right corner, her right hand its mirror at the lower left. Handedness:
        // left hand, forearm from below-right, palm on the box (away from us), fingers across its
        // front to screen-left: thumb behind the box, hidden; right hand, forearm from below-left,
        // palm on the box, fingers to screen-right: thumb behind, hidden (N × F and F × N agree with
        // the mirror). At 37 px a hand keeps its contour, the knuckle line and no nails, under a
        // lighter line (see handcheck.jpg in dev/akane-v1/).
        const WK = o.hold === 'walkman' || !!o.walkman;
        const BOX = { x: SX, y: 214, w: 102, h: 107, d: 7, rot: 0 };
        const kH = (140 / 128) * 1.075, H = Hands.EDGE_HOLD, cr = [H.corner[0] - H.at[0], H.corner[1] - H.at[1]];
        const hands = WK ? [] : [1, -1].map((sd) => {
            const corner = [BOX.x + sd * BOX.w / 2, BOX.y + BOX.h / 2];
            const T = { to: [corner[0] - sd * cr[0] * kH, corner[1] - cr[1] * kH], k: kH, turn: 0, flip: sd < 0 };
            const m = Hands.carry(H, T), e0 = m([H.fills[0][0]])[0], e1 = m([H.fills[0][H.fills[0].length - 1]])[0];
            return { sd, T, elbow: [(e0[0] + e1[0]) / 2, (e0[1] + e1[1]) / 2], cut: [e0, e1] };
        });
        // the upper arms, from under the sleeves to round elbows
        for (const h of hands) {
            const sh = [SX + h.sd * 107, 142], e = h.elbow, d = unit([e[0] - sh[0], e[1] - sh[1], 0]), n = [-d[1] * h.sd, d[0] * h.sd];
            const at = (u, w2) => [sh[0] + (e[0] - sh[0]) * u + n[0] * w2, sh[1] + (e[1] - sh[1]) * u + n[1] * w2];
            const arm = [at(0.25, -21), at(0.6, -21.5), at(0.92, -22.5), [e[0] + d[0] * 18 + n[0] * -12, e[1] + d[1] * 18 + n[1] * -12], [e[0] + d[0] * 22, e[1] + d[1] * 22], [e[0] + d[0] * 18 + n[0] * 12, e[1] + d[1] * 18 + n[1] * 12], at(0.92, 22), at(0.6, 21), at(0.25, 20.5)];
            pc(h.sd < 0 ? arm : arm.reverse(), 'skin', 'ua' + h.sd);
        }
        // holding the walkman, her upper arms hang by her sides to the elbows (the forearms come
        // forward over the dress: drawn after it)
        if (WK) for (const sd of [-1, 1]) pc(limb(WKA.sh(sd), WKA.el(sd), 21, 19, sd), 'skin', 'ua' + sd);
        // the legs and the sandals
        for (const sd of [-1, 1]) {
            const lx = (y) => tab(S.legX.map((r) => [r[0], sd < 0 ? r[1] : r[2]]), y);
            const outer = S.leg.map(([y, ou]) => [lx(y) + sd * ou, y]), inner = S.leg.map(([y, , inn]) => [lx(y) - sd * inn, y]);
            const ax = lx(1352);
            const foot = [[ax + sd * 21, 1350], [ax + sd * 24, 1376], [ax + sd * 30, 1406], [ax + sd * 36, 1432], [ax + sd * 32, 1450], [ax + sd * 18, 1458], [ax, 1460], [ax - sd * 18, 1456], [ax - sd * 30, 1446], [ax - sd * 32, 1428], [ax - sd * 27, 1402], [ax - sd * 22, 1376], [ax - sd * 20, 1350]];
            const legShape = [...outer.map((p, i) => (i === 0 ? [p[0], p[1], 1] : p)), ...foot.slice(1, -1), ...inner.reverse().map((p, i, a) => (i === a.length - 1 ? [p[0], p[1], 1] : p))];
            // the sole under the foot, its edge a darker tan
            pc([[ax + sd * 40, 1436], [ax + sd * 38, 1462], [ax + sd * 22, 1472], [ax, 1475], [ax - sd * 22, 1471], [ax - sd * 36, 1460], [ax - sd * 37, 1438]], 'sole', 'so' + sd,
                { shade: [[[[ax + sd * 44, 1458], [ax + sd * 22, 1466], [ax, 1469], [ax - sd * 22, 1466], [ax - sd * 42, 1456], [ax - sd * 42, 1490], [ax + sd * 44, 1490]], col('soleEdge')]] });
            pc(legShape, 'skin', 'lg' + sd);
            // the knee and the ankle's bone: light marks, the toes' partings
            if (!small) ln([[lx(995) - sd * 13, 994], [lx(1004) - sd * 18, 1004], [lx(1014) - sd * 15, 1015]], 'kn' + sd, Cel.FINE * 0.7);
            if (!small) ln([[ax - sd * 17, 1340], [ax - sd * 13, 1348]], 'ab' + sd, Cel.FINE * 0.6);
            if (!small) for (const k of [-0.5, 0, 0.45]) ln([[ax + sd * k * 30, 1446], [ax + sd * k * 31, 1456]], 'to' + sd + k, Cel.FINE * 0.6);
            // the straps: one across the toes, one round the ankle
            pc([[ax - sd * 31, 1408, 1], [ax + sd * 31, 1410, 1], [ax + sd * 35, 1428, 1], [ax - sd * 33, 1426, 1]], 'sandal', 'st' + sd, { line: { w: Cel.FINE, color: ink }, shade: [[[[ax + sd * 10, 1409], [ax + sd * 31, 1410], [ax + sd * 35, 1428], [ax + sd * 12, 1427]], col('sandalShade')]] });
            pc([[ax - sd * 22, 1338, 1], [ax + sd * 23, 1336, 1], [ax + sd * 24, 1347, 1], [ax - sd * 23, 1349, 1]], 'sandal', 'sa' + sd, { line: { w: Cel.FINE, color: ink } });
        }
        // the skirt
        const hy = (xx) => S.hemY + S.hemDrop * Math.sqrt(Math.max(0, 1 - (xx / S.hemW) ** 2));
        const hem = [];
        const TR = S.troughs, xs = [-S.hemW, ...TR.map((q) => q[0]), S.hemW];
        for (let i = 0; i < xs.length - 1; i++) {
            const a = xs[i], b = xs[i + 1];
            if (i > 0) hem.push([a, hy(a) - TR[i - 1][1], 1]);
            for (const u of [0.22, 0.5, 0.78]) { const xx = lerp(a, b, u); hem.push([xx, hy(xx) + S.ridges[i] * Math.sin(Math.PI * u) ** 0.7]); }
        }
        const sideX = (y, sd) => sd * (S.waistW + (S.hemW - S.waistW) * Math.pow(clamp((y - 434) / (S.hemY - 434)), 0.8)) + SX + sd * 8 * Math.sin(Math.PI * clamp((y - 434) / (S.hemY - 434)));
        const sideL = [434, 520, 620, 720, 820].map((y) => [sideX(y, -1), y]), sideR = [820, 720, 620, 520, 434].map((y) => [sideX(y, 1), y]);
        const skirt = [[sideL[0][0], 434, 1], ...sideL.slice(1), [-S.hemW + SX, hy(-S.hemW) - 4, 1], ...hem.map((p) => [p[0] + SX, p[1], p[2]]), [S.hemW + SX, hy(S.hemW) - 4, 1], ...sideR.slice(0, -1), [sideR[4][0], 434, 1]];
        // a fold: from its trough at the hem up the skirt, leaning in towards the waist's gathers
        const foldAt = ([xt, up, top]) => { const lean = (y) => xt * (0.62 + 0.38 * clamp((y - 434) / (S.hemY - 434))); return [[lean(top) + SX, top], [lean((top + 2 * hy(xt)) / 3) + SX, (top + 2 * hy(xt)) / 3], [xt + SX, hy(xt) - up]]; };
        pc(skirt, 'dress', 'sk', {
            shade: [
                [[[60, 436], [72, 540], [92, 680], [112, 820], [128, 990], [260, 990], [260, 436]], col('dressShade')],
                // the turned side of each fold, widening down to its trough
                ...TR.map((q) => { const f2 = foldAt(q); return [[f2[0], f2[1], f2[2], [f2[2][0] - 13, f2[2][1] + 12], [f2[1][0] - 6, f2[1][1]]], col('dressShade')]; }),
            ],
            inside: (gg) => {
                TR.forEach((q, i) => Cel.line(gg, foldAt(q), { w: Cel.FINE * 0.75, color: ink, seed: 'sfd' + i, taper: [0.85, 0.05], tip: 0.1 }));
                // short folds out of the gathers under the waist seam
                if (!small) S.gathers.forEach(([gx, y0, y1], i) => Cel.line(gg, [[gx + SX, y0], [gx * 1.08 + SX, (y0 + y1) / 2], [gx * 1.16 + SX, y1]], { w: Cel.FINE * 0.65, color: ink, seed: 'sga' + i, taper: [0.1, 0.8], tip: 0.15 }));
            },
        });
        // the bodice
        pc(S.torso, 'dress', 'bd', { shade: S.torsoShade.map((q) => [q, col('dressShade')]) });
        ln(S.placket, 'pl', Cel.FINE * 0.75, ink, [0.2, 0.1]);
        if (!small) S.folds.forEach((l, i) => ln(l, 'fo' + i, Cel.FINE * 0.7, ink, [0.2, 0.6]));
        ln([[-103, 434], [-50, 438], [0, 439], [50, 438], [101, 434]], 'ws', Cel.FINE * 0.85, ink, [0.05, 0.05]);
        // the sleeves (the far one drawn, the near one its mirror about her middle)
        for (const sd of [-1, 1]) {
            const m = (spec) => spec.map((p) => [sd < 0 ? p[0] : 2 * SX - p[0], p[1], p[2]]);
            pc(m(S.sleeve), 'dress', 'sv' + sd, { shade: sd > 0 ? [[m([[-150, 112], [-170, 160], [-170, 236], [-112, 246], [-112, 200], [-124, 150]]), col('dressShade')]] : [[m(S.sleeveShade), col('dressShade')]] });
            if (!small) S.gathers.forEach((l, i) => ln(m(l), 'ga' + sd + i, Cel.FINE * 0.7));
            pc(m(S.cuff), 'collar', 'cu' + sd, { line: { w: Cel.FINE, color: ink } });
        }
        // the neck, the collar, the ribbon
        pc(S.neck, 'skin', 'nk', { shade: [[S.neckShade, col('skinShade')]] });
        pc(S.collarL, 'collar', 'cl');
        pc(S.collarR, 'collar', 'cr', { shade: [[S.collarRShade, col('collarShade')]] });
        g.save(); g.translate(S.knot[0], S.knot[1]);
        S.bow.forEach((b, i) => Cel.piece(g, { shape: b, fill: col(i > 1 ? 'ribbonShade' : 'ribbon'), seed: 'sbw' + i, line: { w: Cel.FINE, color: ink } }));
        Cel.piece(g, { shape: Cel.ellipse(0, 1, 4.5, 5, 0, 8), fill: col('ribbon'), seed: 'skn', line: { w: Cel.FINE, color: ink } });
        g.restore();
        // the face
        pc(S.ear, 'skin', 'er');
        if (!small) ln(S.earIn, 'ei', Cel.FINE * 0.7);
        pc(S.face, 'skin', 'fc');
        ln(S.nose, 'ns', Cel.FINE * 0.85, ink, [0.4, 0.2]);
        ln(S.mouth, 'mo', Cel.FINE * 0.85, ink, [0.25, 0.25]);
        if (!small) Cel.blush(g, 34, 40, { color: col('blush'), n: 2, len: 9, gap: 6, w: Cel.FINE * 0.8 });
        if (!small) Cel.blush(g, -62, 40, { color: col('blush'), n: 2, len: 9, gap: 6, w: Cel.FINE * 0.8 });
        const est = { look: o.look ?? (view === 'bridge' ? [-2, 3.5] : [-2, 0]), mir };
        const ecc = view === 'stop' ? undefined : (c) => P.css(L(P.C(c), 0.3));
        eyeSmall(g, SEF, est, ink, ecc);
        eyeSmall(g, SE, est, ink, ecc);
        // the hair in front: the far lock, the wisp, the cap and its fringe, the clip
        pc(fl(S.lockFar, -46, 120, 0.4), 'hair', 'lf');
        pc(fl(S.wisp, -40, 76, 0.5), 'hair', 'wp');
        const edge = fl(S.fringe, -64, 70, 0.12);
        Cel.fill(g, [...fl(S.tuft, -150, 30, 0.15).map((p) => [p[0], p[1], 1])], col('hair'));
        Cel.line(g, fl(S.tuft, -150, 30, 0.15).slice(1, -1), { w: Cel.FINE, color: ink, seed: 'stf', taper: [0.05, 0.05] });
        Cel.fill(g, [...S.cap.map((p) => [p[0], p[1], 1]), ...edge], col('hair'));
        S.strandShade.forEach((q) => Cel.fill(g, fl(q, -64, 70, 0.12), col('hairDark')));
        S.lights.forEach((l) => Cel.fill(g, l, col('hairLight')));
        Cel.line(g, edge, { w: Cel.LINE, color: ink, seed: 'sfr' });
        if (!small) S.flow.forEach((l, i) => ln(fl(l, -64, 70, 0.12), 'fw' + i, Cel.FINE * 0.75, col('strand'), [0.35, 0.5], 0.12));
        // the outline of the head over the top (the mass's own line is behind the cap)
        if (mir) pc(Cel.move(S.clip.map((p) => [62 + (p[0] - 62) * 0.8, p[1]]), -166, 2), 'clip', 'cpm', { line: { w: Cel.FINE, color: ink } });
        else pc(S.clip, 'clip', 'cp', { line: { w: Cel.FINE, color: ink }, shade: [[[[60, -31], [72, -29.5], [91, -33], [91, -22], [60, -22]], col('clipShade')]] });
        // the lock over her near shoulder
        const lk = fl(S.lockNear, 30, 230, 0.6);
        pc(lk, 'hair', 'ln', { shade: [[fl(S.lockNearShade, 30, 230, 0.6), col('hairDark')]] });
        if (!small) ln(fl(S.lockNearLine, 30, 230, 0.6), 'lnl', Cel.FINE * 0.75, col('strand'), [0.3, 0.5]);
        if (WK) {
            // the forearms, the walkman, the hands under it
            for (const sd of [-1, 1]) pc(limb(WKA.el(sd), WKA.wr(sd), 19, 15, sd), 'skin', 'fa' + sd);
            unMir(() => walkmanSmall(g, col, ink, tiny));
            for (const sd of [-1, 1]) cradle(g, sd, col, ink, small);
            g.restore();
            return { psi: Math.atan2(f[0], f[2]), h: s * 1580, s, origin: [O[0], O[1]], hands: [-1, 1].map((sd) => ({ wrist: [O[0] + WKA.wr(sd)[0] * s, O[1] + WKA.wr(sd)[1] * sy] })) };
        }
        // the box, and the hands over it
        boxSmall(g, BOX.x, BOX.y, BOX.w, BOX.h, BOX.d, BOX.rot, ink);
        const lean = { ...H, lines: H.lines.filter((l) => !l.fine || l === H.lines[5]), nails: [] };
        // (a hand 37 px long: its traced lines at three quarters of the line's weight, or its
        // four fingers are four dark bars)
        const m0 = g.getTransform(), opt = (Cel.local(g, 1) * Math.hypot(m0.a, m0.b)) / (g.canvas ? g.canvas.width / 1440 : 1);
        Cel.optical(opt * 0.72);
        for (const h of hands) Hands.draw(g, lean, h.T, { fill: col('skin'), nail: col('nail'), ink, seed: 'sh' + h.sd });
        Cel.optical(opt);
        g.restore();
        return { psi: Math.atan2(f[0], f[2]), h: s * 1580, s, origin: [O[0], O[1]], hands: hands.map((h) => ({ wrist: [O[0] + h.T.to[0] * s, O[1] + h.T.to[1] * sy] })) };
    }


    // ------------------------------------------------------------------ 'akane': the turn
    // Bars 64–65. She holds, reading, her back to us (three quarters from behind), then turns to us
    // on twos over the bar's last 16 frames, her head leading and her body following, and lands on
    // her close-up exactly as segments/gaze.js draws it at 107.08 s (Akane.close at (880, 415, 1.75),
    // lids 0.52, eyes on the box, the box in her left hand). Every drawing is authored here on the
    // close-up's construction and in its units (1 ≈ 1 mm; the origin the near eye's inner corner in
    // the close-up; the head turns about the vertical through x = 8).
    //
    // The drawings, each on screen for two frames from 16 frames before 107.08 s (her head's angle
    // from facing us / her body's):
    //   K0  the hold   137° / 137°  her head bowed over the box; her cheek's edge and her ear only;
    //                               the draught in the hair's ends (on twos)
    //   K1  back 3/4   122° / 134°  head lifting; the ear a third of the way across the skull, the
    //                               jaw a line from the lobe down to the chin, the tip of a lash past
    //                               the cheek, the fringe's tips standing past the forehead
    //   K2  lost prof. 105° / 128°  the brow and the nose's point on the contour, the eye behind the
    //                               cheek with only its lashes past it, the jaw from the ear to the
    //                               chin; the ear halfway across the head
    //   K3  profile     88° / 118°  the eye a wedge, half shut, looking down, set back from the nose;
    //                               the ear behind the middle of the head; the hair swings out behind
    //   K4  3/4         66° / 100°  a blink; the far eye hidden behind the bridge, the nose's point
    //                               and the lips still on the far contour; the hair at its widest
    //   K5  3/4         48° /  55°  the far eye a narrow slit past the bridge, the nose's tick under
    //                               its inner corner; the box rising into the frame
    //   K6–K8 close-up  35° /  12°  the head and body have landed, the box is up; the long hair swings
    //                               back (the close-up's own gust drawing, 34, 16, 6 at its tips)
    //   (107.08 s: gaze.js's close-up)
    // The body lags the head until K4 and squares up after it (the close-up's body is more
    // frontal than its head). K1–K3 are drawn point by point; K4–K5 are the close-up's head turned
    // (see headWarp) on bodies drawn for their angle.
    // Where the ear goes, when the far eye shows and how the jaw and the fringe move were read off
    // a head scan turned through these angles (the LeePerrySmith scan rendered at 137, 122, 105, 88,
    // 66, 48 and 35°) and set on the close-up's measures; the profile's line is a girl's (mob.js).
    // Her left hand and the box are low, under the frame, until K5 (from behind they are hidden
    // by her and her hair anyway): she brings the box up to read as she squares up to it, so the
    // only grip in the turn is the close-up's own (Hands.EDGE_HOLD from in front), and in K5 only
    // the box's top shows, the hand still under the frame's edge.
    const C = Akane.C;
    // the head bowed: the drawing above the neck turned about its top, the long hair's fall
    // straight below
    const PIV = [0, 82];
    const bowPts = (spec, a) => (a ? spec.map((p) => {
        const w = clamp((150 - p[1]) / 90), c = Math.cos(a * w), s = Math.sin(a * w), dx = p[0] - PIV[0], dy = p[1] - PIV[1];
        return [PIV[0] + dx * c - dy * s, PIV[1] + dx * s + dy * c, p[2]];
    }) : spec);
    // the fridges' draught in the hair's ends (on twos): the points move with their depth down the fall
    const drift = (spec, y0, L, amt, ph) => (amt ? spec.map((p) => {
        const d = clamp((p[1] - y0) / L), k = d * d;
        return [p[0] + amt * k * Math.sin(ph - d * 2.2), p[1], p[2]];
    }) : spec);
    const TK = {};
    // ---- K1: three quarters from behind
    TK[1] = {
        th: 122, bow: -0.1,
        hair: [[-14, -152], [20, -151], [56, -142], [90, -118], [112, -80], [123, -34], [127, 10], [128, 60], [131, 120], [136, 200], [143, 300], [150, 430, 1],
            [-44, 430, 1], [-45, 330], [-43, 240], [-40, 170], [-33, 122], [-24, 92], [-19, 62], [-20, 42], [-22, 22], [-24, 2], [-27, -10], [-34, -22], [-46, -29], [-58, -30],
            [-62, -14, 1], [-66, -26], [-72, -34], [-80, -8, 1], [-84, -24], [-92, -40], [-102, -52], [-104, -76], [-90, -112], [-54, -142]],
        hairShade: [[[38, -40], [84, -20], [124, 30], [150, 430], [70, 430], [52, 240], [30, 100], [8, 40]]],
        hairLight: [[[-82, -110, 1], [-52, -136], [-12, -146, 1], [-48, -128]], [[34, -142, 1], [74, -124], [98, -96, 1], [72, -114]], [[-96, -62, 1], [-92, -86], [-84, -98, 1], [-88, -80]]],
        hairLines: [[[-30, -60], [-34, 20], [-30, 120], [-34, 260], [-38, 400]], [[6, -110], [4, 10], [10, 150], [6, 300], [10, 420]], [[48, -100], [50, 40], [58, 200], [60, 360]],
            [[86, -80], [92, 40], [100, 180], [106, 330]], [[114, -40], [118, 80], [124, 220], [132, 380]], [[-14, 60], [-12, 180], [-18, 330]], [[-62, -70], [-70, -40]]],
        tuft: [[-6, -143, 1], [-7.5, -156], [-15, -166], [-28, -170, 1], [-19.5, -162.5], [-14.5, -153], [-13.5, -143, 1]],
        torso: [[-18, 94], [-46, 102], [-70, 112], [-82, 134], [-84, 220], [-82, 320], [-80, 430, 1], [40, 430, 1], [40, 94, 1]],
        torsoShade: [[[-52, 118], [-40, 170], [-44, 240], [-46, 430], [-62, 430], [-60, 240], [-58, 170]]],
        sleeve: [[-56, 104, 1], [-80, 108], [-104, 124], [-120, 152], [-124, 184], [-119, 214, 1], [-96, 222], [-74, 228, 1], [-66, 206], [-62, 170], [-58, 136]],
        sleeveShade: [[[-74, 228], [-66, 206], [-62, 170], [-72, 174], [-84, 202], [-100, 222]]],
        sleeveLines: [[[-66, 112], [-88, 118], [-106, 136]], [[-114, 196], [-116, 210]], [[-102, 204], [-102, 218]], [[-88, 210], [-87, 222]], [[-122, 170], [-120, 186]]],
        cuff: [[-120, 210, 1], [-73, 224, 1], [-72, 236, 1], [-121, 222, 1]],
        arm: [[-117, 220, 1], [-118, 280], [-117, 340], [-114, 400], [-110, 440, 1], [-80, 440, 1], [-80, 400], [-78, 340], [-76, 280], [-76, 230, 1]],
        armShade: [[[-118, 222], [-76, 234], [-76, 246], [-118, 236]]],
        lock: [[-22, 48, 1], [-36, 78], [-56, 100], [-82, 112], [-108, 136], [-122, 170], [-124, 220], [-121, 258, 1], [-116, 236], [-114, 196], [-110, 164], [-96, 140], [-72, 126], [-50, 116], [-32, 98], [-19, 72, 1]],
        lockShade: [[[-124, 200], [-121, 258], [-118, 236], [-117, 200]]],
        lockLines: [[[-40, 96], [-72, 118], [-104, 146], [-116, 186], [-118, 226]]],
        collar: [[[-16, 88, 1], [-30, 96], [-48, 104], [-58, 116], [-50, 124], [-30, 118], [-14, 108, 1]]],
        skin: [[-50, -40], [-61, -22], [-63, -4], [-61, 14], [-57, 30], [-50, 46], [-42, 59], [-35, 68], [-30, 73, 1], [-25, 80], [-20, 92], [-17, 110, 1], [20, 110, 1], [20, -40, 1]],
        jaw: [[-22, 46], [-24, 57], [-27, 66], [-30, 72]],
        neckShade: [[-22, 46], [-24, 57], [-30, 72], [-24, 80], [-20, 92], [-12, 98], [0, 60], [-6, 40]],
        ear: [[-25, 2, 1], [-30, -1], [-35, 6], [-36.5, 19], [-34, 31], [-29, 39], [-23.5, 35, 1]],
        earLines: [[[-30, 7], [-32, 17], [-30, 28]]],
        lash: [[-52, 3], [-59, 6], [-67, 11]],
        blush: [-49, 36, 2],
        wisp: null,                          // (in front of the ear, so from behind it is hidden by it)
        clip: Cel.move([[64, -37], [67, -44], [74, -46], [79, -41], [85, -43], [90, -37], [88, -30], [80, -27], [72, -26], [65, -28], [62, -32]], -112, 0),
    };
    // ---- K0: the hold, K1 with the head bowed over the box and turned a little further away
    TK[0] = { ...TK[1], th: 137, bow: -0.3, lash: null, blush: null, jaw: null,
        skin: [[-46, -40], [-55, -22], [-57, -4], [-55, 14], [-51, 30], [-45, 44], [-37, 56], [-30, 64, 1], [-24, 74], [-19, 90], [-17, 110, 1], [20, 110, 1], [20, -40, 1]],
    };


    // ---- K3: profile (her head 88°, her body 118°). The face's line is a girl's profile measured
    // like the mob's (cast/mob.js SIDE.faceF) and set on the close-up's measures (the nose's point 37
    // under the eye line, the mouth 54, the chin 72); the eye in profile is the close-up's height, its
    // front edge upright and the iris against it, set back from the nose.
    const EYE_SIDE = {
        upper: [[-62.5, 4], [-62.5, -11.2], [-60.1, -21.6], [-53.7, -27.2], [-44.9, -25.6], [-36.9, -19.2], [-32.1, -9.6]],
        lower: [[-62.5, 4], [-61.7, 16.8], [-57.7, 26.4], [-52.1, 29.6], [-44.9, 25.6], [-37.7, 11.2], [-32.1, -9.6]],
        shut: [[-62.5, 12], [-61, 19], [-57, 24.5], [-50.5, 26.5], [-44, 24], [-37.5, 16], [-32.1, 5]],
        iris: { x: -54, y: 1, rx: 7.5, ry: 21.5 }, pupil: { rx: 0.5, ry: 0.5 }, col: Akane.C, shadow: 0,
        lights: [{ x: -2.5, y: -10, rx: 2.4, ry: 6, rot: -0.2 }, { x: 2, y: 10, rx: 1.2, ry: 2.2 }],
        lash: (u) => 0.45 + 0.55 * Math.sin(Math.PI * Math.min(1, 0.15 + u * 0.75)), lashW: 4.4, flickW: 1.5,
        flicks: [[[-36, -20], [-27, -26]], [[-33, -12], [-24, -14]]],
        shutLashes: [[[-36, 14], [-29, 18]]],
        lowerLine: [[-55, 28.5], [-45, 25], [-38, 14]],
    };
    TK[3] = {
        th: 88, bow: 0,
        hair: [[-60, -120], [-20, -148], [20, -152], [60, -142], [96, -118], [122, -80], [134, -34], [136, 10], [141, 60], [151, 130], [170, 200], [198, 262], [232, 320, 1], [206, 326], [214, 380, 1], [190, 384], [196, 430, 1],
            [60, 430, 1], [48, 340], [36, 250], [28, 170], [22, 110], [21, 62], [27, 40], [30, 18], [29, 0], [25, -12], [12, -26], [-6, -34], [-22, -38], [-44, -40],
            [-62, -19, 1], [-66, -38], [-80, -25, 1], [-82, -46], [-91, -40, 1], [-88, -66], [-80, -96]],
        hairShade: [[[100, -20], [134, -34], [136, 10], [141, 60], [152, 130], [172, 200], [200, 262], [232, 320], [206, 326], [214, 380], [190, 384], [196, 430], [124, 430], [112, 300], [100, 150], [88, 40]]],
        hairLight: [[[-56, -118, 1], [-14, -142], [26, -145, 1], [-12, -134]], [[50, -136, 1], [88, -116], [112, -86, 1], [86, -106]], [[-82, -78, 1], [-74, -100], [-62, -112, 1], [-70, -96]]],
        hairLines: [[[-40, -110], [-62, -72], [-74, -48]], [[0, -128], [-22, -88], [-32, -50]], [[60, -122], [48, -72], [38, -34]], [[100, -92], [98, -30], [104, 40], [116, 140], [136, 250], [166, 340]],
            [[62, -36], [60, 60], [70, 180], [88, 300], [106, 420]], [[34, 120], [44, 240], [62, 380]], [[124, 0], [132, 100], [152, 190], [182, 270]]],
        tuft: [[-6, -143, 1], [-7.5, -156], [-15, -166], [-28, -170, 1], [-19.5, -162.5], [-14.5, -153], [-13.5, -143, 1]],
        torso: [[-36, 96], [-60, 104], [-78, 120], [-87, 150], [-86, 190], [-80, 235], [-75, 300], [-76, 360], [-78, 430, 1], [100, 430, 1], [100, 96, 1]],
        torsoShade: [[[-86, 190], [-80, 235], [-76, 262], [-58, 250], [-60, 214], [-72, 200]], [[22, 120], [40, 200], [50, 300], [60, 430], [40, 430], [30, 300], [22, 200]]],
        collar: [[[-14, 92, 1], [-32, 97], [-52, 104], [-70, 114], [-76, 125], [-58, 129], [-38, 121], [-18, 110, 1]]],
        sleeve: [[-10, 100, 1], [-36, 102], [-60, 114], [-76, 140], [-80, 176], [-75, 204, 1], [-46, 214], [-16, 209, 1], [-8, 180], [-6, 140]],
        sleeveShade: [[[-16, 209], [-8, 180], [-6, 140], [-20, 152], [-30, 190], [-42, 212]]],
        sleeveLines: [[[-14, 108], [-40, 110], [-62, 126]], [[-70, 188], [-71, 200]], [[-56, 198], [-56, 210]], [[-40, 199], [-39, 211]], [[-78, 158], [-78, 174]]],
        cuff: [[-77, 198, 1], [-16, 204, 1], [-15, 216, 1], [-78, 210, 1]],
        arm: [[-66, 208, 1], [-68, 280], [-66, 350], [-62, 440, 1], [-29, 440, 1], [-28, 350], [-25, 280], [-18, 212, 1]],
        armShade: [[[-68, 210], [-18, 214], [-18, 226], [-68, 224]]],
        lock: [[24, 34, 1], [10, 64], [-14, 90], [-44, 102], [-72, 114], [-92, 134], [-100, 170], [-101, 215], [-95, 260, 1], [-90, 236], [-89, 200], [-88, 168], [-80, 144], [-62, 128], [-36, 116], [-8, 104], [14, 82], [30, 50, 1]],
        lockShade: [[[-101, 200], [-95, 260], [-92, 236], [-92, 200]]],
        lockLines: [[[14, 62], [-20, 98], [-60, 120], [-88, 150], [-94, 200], [-94, 236]]],
        neck: [[-40, 64, 1], [-38, 84], [-42, 102], [-48, 114, 1], [16, 114, 1], [18, 30, 1]],
        neckShade: [[-44, 70], [-28, 68], [-10.5, 62], [8, 49.5], [12.5, 39], [24, 40], [24, 72], [0, 80], [-30, 80]],
        skin: [[-56, -70], [-71, -43.5], [-74, -26.5], [-71.5, -13], [-69, -2.5], [-71.5, 12], [-76.5, 28], [-80.5, 36, 1], [-75, 41.5], [-70.5, 44, 1], [-71, 49.5], [-68.5, 53.5, 1], [-70, 57], [-67, 61], [-66.5, 65.5], [-60.5, 70], [-47.5, 71], [-28, 68], [-10.5, 62], [0.5, 56.5], [8, 49.5], [12.5, 39, 1], [30, 0], [20, -70]],
        eye: EYE_SIDE, look: [-2, 5],
        brow: [[-72, -33], [-63, -38.5], [-52, -39.5], [-42, -36]],
        mouth: [[-69, 53.8], [-65, 55], [-61.5, 54.4]],
        blush: [-46, 34, 3],
        ear: [[4, -5, 1], [10.5, -10.5], [20, -8], [26, 2], [26, 18.5], [21.5, 33.5], [16, 43], [11, 41.5], [8, 32.5], [5.5, 16.5, 1]],
        earLines: [[[8, -2], [15, -4.5], [21, 2], [21.5, 16.5], [18, 30.5]], [[8.5, 10], [14, 14.5], [14.5, 26]]],
        wisp: [[-14, -36, 1], [-12, -8], [-9, 16], [-4, 36, 1], [-2, 14], [0, -10], [4, -34, 1]],
        clip: Cel.move([[64, -37], [67, -44], [74, -46], [79, -41], [85, -43], [90, -37], [88, -30], [80, -27], [72, -26], [65, -28], [62, -32]], -58, 0),
        clipDx: -58,
    };


    // ---- K2: lost profile (her head 105°, her body 128°): the brow and the nose's point on the
    // contour, the eye behind the cheek with only its lashes past it, a long jaw line from the ear
    // down to the chin; the ear halfway across the head
    TK[2] = {
        ...TK[3], th: 105, eye: null, mouth: [[-59.5, 54.5], [-56.5, 55.4]],
        lash: [[-53, -1], [-61, 1.5], [-70, 6]], lash2: [[-56, -7], [-66, -9.5]],
        brow: [[-62, -36], [-55, -39.5], [-46, -38.5]], blush: [-46, 32, 2],
        hair: [[-60, -120], [-20, -148], [20, -152], [60, -142], [96, -118], [122, -80], [132, -34], [134, 10], [137, 60], [144, 130], [156, 200], [172, 262], [194, 318, 1], [176, 326], [182, 380, 1], [164, 384], [170, 430, 1],
            [30, 430, 1], [24, 340], [16, 250], [10, 170], [6, 110], [4, 62], [6, 42], [8, 20], [8, 0], [4, -12], [-8, -26], [-24, -34], [-38, -38], [-50, -38],
            [-60, -18, 1], [-64, -36], [-76, -22, 1], [-80, -44], [-92, -38, 1], [-92, -62], [-84, -96]],
        hairShade: [[[100, -20], [132, -34], [134, 10], [137, 60], [144, 130], [156, 200], [172, 262], [194, 318], [176, 326], [182, 380], [164, 384], [170, 430], [110, 430], [100, 300], [90, 150], [80, 40]]],
        hairLines: [[[-40, -110], [-62, -72], [-74, -48]], [[0, -128], [-22, -88], [-32, -50]], [[60, -122], [46, -72], [30, -34]], [[100, -92], [98, -30], [104, 40], [112, 140], [128, 250], [150, 340]],
            [[50, -36], [48, 60], [56, 180], [70, 300], [86, 420]], [[20, 120], [28, 240], [42, 380]], [[124, 0], [128, 100], [142, 190], [164, 270]]],
        torso: [[-30, 94], [-56, 102], [-76, 116], [-88, 140], [-92, 180], [-88, 235], [-84, 300], [-84, 360], [-86, 430, 1], [100, 430, 1], [100, 94, 1]],
        torsoShade: [[[-92, 184], [-88, 235], [-84, 258], [-66, 248], [-70, 210], [-80, 198]], [[-10, 120], [4, 200], [14, 300], [24, 430], [6, 430], [-4, 300], [-12, 200]]],
        collar: [[[-12, 90, 1], [-30, 96], [-50, 104], [-66, 114], [-70, 124], [-52, 127], [-34, 119], [-16, 108, 1]]],
        sleeve: [[-28, 102, 1], [-54, 104], [-80, 118], [-98, 144], [-102, 178], [-96, 206, 1], [-66, 216], [-36, 210, 1], [-28, 182], [-26, 142]],
        sleeveShade: [[[-36, 210], [-28, 182], [-26, 142], [-40, 152], [-50, 190], [-62, 214]]],
        sleeveLines: [[[-32, 108], [-58, 110], [-80, 126]], [[-90, 188], [-91, 200]], [[-76, 198], [-76, 210]], [[-60, 199], [-59, 211]], [[-100, 158], [-100, 174]]],
        cuff: [[-98, 200, 1], [-36, 206, 1], [-35, 218, 1], [-99, 212, 1]],
        arm: [[-93, 210, 1], [-95, 280], [-93, 350], [-89, 440, 1], [-56, 440, 1], [-55, 350], [-51, 280], [-42, 214, 1]],
        armShade: [[[-95, 212], [-42, 216], [-42, 228], [-95, 226]]],
        lock: [[2, 34, 1], [-10, 62], [-32, 88], [-60, 104], [-86, 120], [-104, 146], [-110, 190], [-108, 240], [-102, 264, 1], [-98, 236], [-97, 196], [-96, 160], [-86, 138], [-62, 122], [-36, 108], [-14, 90], [4, 72], [10, 46, 1]],
        lockShade: [[[-110, 200], [-102, 264], [-99, 236], [-99, 200]]],
        lockLines: [[[-8, 62], [-40, 98], [-80, 124], [-102, 160], [-104, 210], [-104, 240]]],
        neck: [[-34, 66, 1], [-32, 84], [-36, 102], [-44, 114, 1], [16, 114, 1], [16, 30, 1]],
        neckShade: [[-38, 70], [-30, 68], [-18, 60], [-8, 50], [-4, 42], [16, 42], [16, 72], [-4, 80], [-30, 80]],
        skin: [[-50, -70], [-62, -44], [-65, -28], [-62, -14], [-59, -4], [-61, 8], [-64, 20], [-69, 32, 1], [-64, 37], [-62, 44], [-60, 52], [-56, 60], [-50, 67], [-42, 72, 1], [-30, 68], [-18, 60], [-8, 50], [-4, 42, 1], [14, 0], [6, -70]],
        ear: [[4, -5, 1], [10.5, -10.5], [20, -8], [26, 2], [26, 18.5], [21.5, 33.5], [16, 43], [11, 41.5], [8, 32.5], [5.5, 16.5, 1]].map((p) => [-5 + (p[0] - 15) * 0.85, p[1], p[2]]),
        earLines: [[[8, -2], [15, -4.5], [21, 2], [21.5, 16.5], [18, 30.5]], [[8.5, 10], [14, 14.5], [14.5, 26]]].map((l) => l.map((p) => [-5 + (p[0] - 15) * 0.85, p[1]])),
        wisp: [[-32, -36, 1], [-30, -8], [-27, 16], [-22, 36, 1], [-20, 14], [-18, -10], [-14, -34, 1]],
        clip: Cel.move([[64, -37], [67, -44], [74, -46], [79, -41], [85, -43], [90, -37], [88, -30], [80, -27], [72, -26], [65, -28], [62, -32]], -83, 0), clipDx: -83,
    };

    // one drawing of the turn, in the close-up's units (g already set where the close-up stands)
    function turnKey(g, K, st) {
        const b = (spec) => bowPts(spec, K.bow ?? 0);
        const dr = (spec) => drift(spec, 120, 310, st.draught ?? 0, st.ph ?? 0);
        const hairOf = (spec) => dr(b(spec));
        const pc = (shape, fill, seed, more = {}) => Cel.piece(g, { shape, fill, seed: 'tk' + seed, ...more });
        const ln = (pts, seed, o = {}) => Cel.line(g, pts, { w: Cel.FINE, seed: 'tl' + seed, taper: [0.3, 0.4], ...o });
        // the neck (and from behind the face's edge with it) under the dress's neckline
        pc(b(K.neck ?? K.skin), C.skin, 'nk', { shade: K.neckShade ? [[b(K.neckShade), C.skinShade]] : [] });
        // the body: her left arm and its sleeve on our side, the collar
        pc(K.torso, C.dress, 'to', { shade: K.torsoShade.map((s) => [s, C.dressShade]) });
        pc(K.arm, C.skin, 'ar', { shade: (K.armShade ?? []).map((s) => [s, C.skinShade]) });
        pc(K.sleeve, C.dress, 'sl', { shade: (K.sleeveShade ?? []).map((s) => [s, C.dressShade]) });
        K.sleeveLines.forEach((l, i) => ln(l, 'sl' + i));
        pc(K.cuff, C.collar, 'cu', { line: { w: Cel.FINE } });
        K.collar.forEach((s, i) => pc(s, C.collar, 'co' + i, { line: { w: Cel.FINE } }));
        // the neck, the face and what is on it
        if (K.neck) pc(b(K.skin), C.skin, 'sk');
        if (K.jaw) ln(b(K.jaw), 'jw', { taper: [0.5, 0.2] });
        if (K.lash) ln(b(K.lash), 'la', { w: Cel.LINE * 1.5, color: Cel.INK, taper: [0.2, 0.9], tip: 0.1 });
        if (K.lash2) ln(b(K.lash2), 'la2', { w: Cel.LINE, color: Cel.INK, taper: [0.2, 0.9], tip: 0.1 });
        if (K.brow) Cel.line(g, b(K.brow), { wLocal: Math.max(Cel.local(g, Cel.FINE), 1.9), profile: (u) => 0.55 + 0.6 * Math.sin(Math.PI * Math.min(1, 0.1 + u)), color: C.strand, seed: 'tkbw', taper: [0.15, 0.4], tip: 0.3 });
        if (K.mouth) ln(b(K.mouth), 'mo', { taper: [0.25, 0.25] });
        if (K.eye) Cel.eye(g, K.eye, { noBrow: true, open: 0.91 - 0.4 * st.wind, look: K.look ?? [0, 5], lightT: st.t });
        if (K.blush) Cel.blush(g, ...b([K.blush.slice(0, 2)])[0], { color: C.blush, n: K.blush[2], len: 5.5, gap: 4.5, wLocal: Math.max(Cel.local(g, Cel.FINE * 1.15), 0.95) });
        // the lock over her shoulder, from under the hair
        pc(dr(b(K.lock)), C.hair, 'lk', { shade: K.lockShade.map((s) => [dr(b(s)), C.hairDark]) });
        K.lockLines.forEach((l, i) => ln(dr(b(l)), 'lk' + i, { color: C.strand, tip: 0.15 }));
        // the hair: the crown's strand, then the mass with the long hair falling from it
        pc(b(K.tuft), C.hair, 'tf', { line: { w: Cel.FINE } });
        // The ends clear her shoulder before she faces the lens. One lock
        // breaks away from the crown and two from behind the ear.
        if (K.th === 88 || K.th === 105) {
            const wind = K.th === 88 ? st.wind : 0.2;
            for (const [j, width] of [1, 0.78, 0.5].entries()) {
                const end = 155 + wind * width * 62, h = 75 + 54 * j;
                pc([[95, -65], [121, -36], [144, 9 + j * 8], [end, h],
                    [end - 3, h + 62, 1], [end - 10, h + 14], [136, 52], [89, -12]],
                    j === 1 ? C.hairDark : C.hair, 'wind' + j, { line: { w: Cel.FINE } });
            }
        }
        pc(hairOf(K.hair), C.hair, 'hr', {
            shade: [...K.hairShade.map((s) => [hairOf(s), C.hairDark]), ...K.hairLight.map((s) => [b(s), C.hairLight])],
            inside: (gg) => K.hairLines.forEach((l, i) => Cel.line(gg, hairOf(l), { w: Cel.FINE, color: C.strand, seed: 'th' + i, taper: [0.3, 0.3], tip: 0.2 })),
        });
        if (K.th === 88 || K.th === 105) {
            // Forehead and lashes are in profile. The fringe is staggered
            // against the upper lid, leaving the iris visible.
            for (const [j, x] of [-96, -81, -65, -44].entries()) {
                const u = x - st.wind * (7 - j);
                const lock = [[x + 25, -101], [x, -66], [u, -35], [u + 16, -8 - j * 4, 1], [x + 12, -43], [x + 22, -68]];
                Cel.fill(g, lock, C.hair);
                ln(lock.slice(0, 5), 'curl' + j, { color: C.strand });
                Cel.fill(g, [[x + 9, -72], [x + 22, -96, 1], [x + 14, -75], [x + 19, -82, 1], [x + 4, -59, 1]], C.hairLight);
            }
        }
        // her ear in front of the hair tucked behind it, the wisp before it, the clip
        pc(b(K.ear), C.skin, 'er');
        K.earLines.forEach((l, i) => ln(b(l), 'er' + i, { taper: [0.3, 0.3] }));
        if (K.wisp) pc(b(K.wisp), C.hair, 'wp');
        pc(b(K.clip), C.clip, 'cp', { line: { w: Cel.FINE }, shade: [[b(Cel.move([[60, -31], [72, -29.5], [91, -33], [91, -22], [60, -22]], K.clipDx ?? -112, 0)), C.clipShade]] });
    }

    // ---- K4 … K5: the close-up's own head (cast/akane.js, carried here; keep in step with it)
    // turned away from us about the vertical through x = 8. Each part of the face lies on its own
    // surface, measured on the close-up (the eyes' inner corners at (±20.5, depth 43), their outer
    // ones at (±71, 26.5), the nose's point 64.5 forward, the ear at (81, −5): x to her left, depth
    // forward), so a turn moves each point by what its depth says; the hair is a shell 130 round,
    // the far cheek's line a silhouette 83 round.
    const CUH = (() => {
        const wideN = (spec) => spec.map((q) => (q[0] > 99 ? [99 + (q[0] - 99) * 1.3, q[1], q[2]] : q));
        const FACE = [[-58, -72], [-72, -44], [-75, -12], [-74.5, 8], [-70, 30], [-58, 50], [-39, 65.5], [-18, 72.5], [4, 69.5], [29, 61], [52, 48], [65, 34], [70, 8], [70, -32], [52, -70], [0, -82]];
        const EAR = [[66, 4, 1], [73, -5], [83, 0], [87, 16], [83, 33], [74, 43], [66, 37, 1]];
        const BACK_SHADE = [[-70, 44], [-74, 120], [-84, 220], [-92, 430], [110, 430], [102, 220], [94, 120], [96, 40], [60, 20], [-40, 30]];
        const LOCK_FAR = [[-74, -46, 1], [-86, -22], [-93, 8], [-94, 34], [-89, 54], [-81, 66, 1], [-77, 44], [-73, 20], [-70, -4], [-68, -30, 1]];
        const WISP = [[54, -40, 1], [56.5, -12], [59.5, 12], [63, 34, 1], [66.5, 10], [69.5, -14], [72, -40, 1]];
        const CLIP = [[64, -37], [67, -44], [74, -46], [79, -41], [85, -43], [90, -37], [88, -30], [80, -27], [72, -26], [65, -28], [62, -32]];
        const FRINGE_EDGE = [
                [-80, -52], [-73, -38], [-64.5, -21, 1],
                [-58, -34], [-54, -50], [-52, -61, 1],
                [-45, -44], [-39, -26], [-36, -12, 1], [-32, -24], [-30, -36, 1], [-26.5, -20], [-21, -3, 1], [-15.5, -20], [-13, -35, 1], [-9, -22], [-4, -9, 1],
                [3, -24], [12, -46], [20, -65, 1],
                [32, -52], [41, -36], [46, -20, 1], [50, -32], [53, -45, 1], [57.5, -28], [61, -12, 1], [65, -28], [70, -40], [80, -36],
            ];
        const CAP_TOP = [[112, -42], [113, -70], [94, -110], [58, -139], [20, -149], [-14, -150], [-56, -139], [-90, -108], [-106, -66], [-104, -44]];
        const STRANDS = [
                [[-52, -61], [-53, -84], [-45, -108]], [[-30, -36], [-31, -58], [-27, -80]],
                [[-13, -35], [-12, -58], [-9, -80]], [[20, -65], [22, -90], [27, -113]], [[53, -45], [61, -68], [64, -92]],
            ];
        const LIGHTS = [
                [[-95, -78, 1], [-83, -108], [-56, -132, 1], [-65, -111], [-79, -88]],
                [[-36, -134, 1], [-8, -143], [26, -139, 1], [-6, -130]],
                [[45, -135, 1], [76, -121], [99, -93, 1], [77, -107], [60, -121]],
                [[108, -30, 1], [114, 20], [110, 74, 1], [104, 20]],
            ];
        const LIGHTS2 = [
                [[-88, -64, 1], [-80, -85], [-66, -101, 1], [-73, -87], [-82, -70]],
                [[-20, -124, 1], [0, -128.5], [18, -125, 1], [0, -122.5]],
                [[65, -107, 1], [82, -97], [93, -80, 1], [81, -91], [70, -100]],
            ];
        const FLOW = [
                [[-40, -122], [-46, -94], [-45, -70]], [[-21, -128], [-23, -100], [-21.5, -66], [-21, -34]],
                [[40, -124], [43, -96], [45.5, -66], [46, -44]], [[70, -106], [69, -82], [64, -56], [61.5, -36]],
                [[-33, -30], [-35, -22], [-35.5, -16]], [[-7, -28], [-5.5, -20], [-4.5, -14]], [[43, -40], [45, -31], [45.5, -25]],
                [[88, -86], [92, -64], [90, -48]], [[-86, -70], [-90, -52], [-87, -42]],
            ];
        const STRAND_SHADE = [
                [[-36, -12, 1], [-32.5, -23], [-30, -36, 1], [-33.6, -27], [-35.6, -18]],
                [[-21, -3, 1], [-16, -19], [-13, -35, 1], [-17.2, -24], [-20.2, -10]],
                [[-4, -9, 1], [2.5, -23], [12, -46], [20, -65, 1], [8.5, -44], [-0.5, -24]],
                [[46, -20, 1], [49.6, -31], [53, -45, 1], [49, -36], [46.6, -26]],
                [[61, -12, 1], [64.6, -27], [70, -40], [80, -36, 1], [69, -34.5], [64, -24]],
            ];
        const TUFTS = [
                [[19, -143, 1], [20.5, -156], [28, -166], [41, -170, 1], [32.5, -162.5], [27.5, -153], [26.5, -143, 1]],
            ];
        const BACK_LINES = [
                [[112, -30], [116, 40], [112, 110], [116, 190], [124, 262], [130, 340]], [[101, 28], [104, 86], [101, 150], [104, 214]],
                [[-101, -18], [-105, 44], [-100, 104], [-104, 176], [-110, 262]], [[-92, 64], [-95, 124], [-99, 204]], [[-84, 150], [-88, 220], [-93, 300]],
            ];
        const BACK_TOP = [[-14, -152], [20, -151], [56, -142], [90, -118], [112, -80]], BACK_FAR = [[-110, 10], [-112, -24], [-108, -66], [-90, -112], [-54, -142]];
        const BACK_REST = [...BACK_TOP,
                [122, -34], [125, 10], [124, 34], [123, 56, 1], [122.5, 64], [122, 72, 1], [120, 104], [120, 150, 1], [120, 158], [120.5, 168, 1], [123, 210], [127, 256, 1], [128, 266], [129, 284, 1], [132.5, 345], [134, 430, 1],
                [-118, 430, 1], [-116, 320], [-110, 220], [-104, 150], [-104, 100], [-107, 50], ...BACK_FAR];
        const BACK_GUST = [...BACK_TOP,
                [124, -34], [131, 8], [156, 36], [194, 50, 1], [162, 72], [134, 74, 1], [172, 116], [240, 146, 1], [190, 170], [146, 174, 1], [192, 226], [264, 246, 1], [214, 276], [166, 290, 1], [200, 352], [240, 430, 1],
                [-58, 430, 1], [-64, 320], [-76, 220], [-88, 150], [-98, 100], [-106, 50], ...BACK_FAR];
        const TIPS = [8, 12, 16];
        const NECK = [[-7, 60, 1], [-6, 80], [-9, 98, 1], [42, 100, 1], [39, 80], [38, 50, 1]];
        const TORSO = [[-17, 168, 1], [-44, 177], [-70, 188], [-86, 200, 1], [-80, 236], [-74, 270, 1], [-78, 298], [-73, 330], [-60, 372], [-52, 410], [-50, 470], [-52, 600, 1], [96, 600, 1], [92, 470], [90, 410], [96, 360], [104, 300, 1], [108, 250], [112, 204, 1], [80, 188], [38, 172, 1]];
        const SLEEVE_NEAR = wideN([[80, 188, 1], [104, 195], [127, 211], [141, 238], [143, 268], [137, 292, 1], [100, 301, 1], [97, 272], [101, 242], [99, 214]]);
        const CUFF_NEAR = wideN([[139, 288, 1], [99, 297.5, 1], [100, 309, 1], [140, 299.5, 1]]);
        const ARM_NEAR = wideN([[135, 300, 1], [137, 360], [135, 430], [129, 500], [125, 600, 1], [97, 600, 1], [99, 500], [101, 430], [103, 360], [103, 304, 1]]);
        const ARM_NEAR_HOLD = [[145.8, 300, 1], [149, 350], [156, 410], [166, 462], [172, 492, 1], [126, 502, 1], [122, 462], [112, 410], [106, 350], [104.2, 304, 1]];
        const LOCK_NEAR = [[78, 22, 1], [88, 60], [97, 110], [101, 160], [99, 200], [95, 232, 1], [92, 214, 1], [88, 236], [83, 256, 1], [82, 215], [79, 170], [73, 122], [65, 80], [58, 44, 1]];
        const LOCK_NEAR_SHADE = [[97, 110], [101, 160], [99, 200], [95, 232, 1], [93.5, 200], [94, 160], [90.5, 112]];
        const LOCK_NEAR_LINES = [[[70, 58], [78, 108], [84, 162], [86, 214]], [[80, 52], [88, 100], [91, 140]]];
        const COLLAR_L = [[-18, 164, 1], [-38, 172], [-56, 186], [-60, 200], [-44, 208], [-20, 210], [-4, 204, 1], [-12, 186]];
        const COLLAR_R = [[38, 170, 1], [60, 178], [80, 194], [82, 210], [58, 220], [22, 220], [-4, 204, 1], [20, 190]];
        const BOW = [
        [[-5, 207, 1], [-24, 196], [-31, 208], [-23, 220, 1]], [[-3, 207, 1], [18, 198], [25, 210], [16, 222, 1]],
        [[-7, 210, 1], [-12, 226], [-17, 240, 1], [-12.5, 238, 1], [-9, 245, 1], [-5, 228], [-2, 214, 1]], [[-2, 211, 1], [3, 228], [8, 243, 1], [11.5, 238, 1], [16, 238, 1], [9, 224], [3, 212, 1]],
        ];
        return { FACE, EAR, BACK_SHADE, LOCK_FAR, WISP, CLIP, FRINGE_EDGE, CAP_TOP, STRANDS, LIGHTS, LIGHTS2, FLOW, STRAND_SHADE, TUFTS, BACK_LINES, BACK_REST, BACK_GUST, TIPS,
            NECK, TORSO, SLEEVE_NEAR, CUFF_NEAR, ARM_NEAR, ARM_NEAR_HOLD, LOCK_NEAR, LOCK_NEAR_SHADE, LOCK_NEAR_LINES, COLLAR_L, COLLAR_R, BOW };
    })();
    const DEG = Math.PI / 180, TH0 = 35 * DEG;
    const SURF = {
        eyeN: (xo) => 43 - 0.327 * (xo - 20.5), eyeF: (xo) => 43 - 0.327 * (-xo - 20.5),
        browN: (xo) => 48 - 0.327 * (xo - 20.5), browF: (xo) => 48 - 0.327 * (-xo - 20.5),
        nose: () => 62, mouth: () => 45, face: (xo) => 50 * Math.sqrt(Math.max(0, 1 - (xo / 90) ** 2)) - 10,
        ear: () => -5, clip: () => -10, wisp: () => 10, fringe: (xo) => 62 - 0.0045 * xo * xo,
    };
    // the warp from the close-up (35°) to th degrees: w(group, spec), group a surface's name, 'shell',
    // 'farc', or a function of the point giving one
    function headWarp(thDeg) {
        const th = thDeg * DEG, c = Math.cos(th), s = Math.sin(th), d = th - TH0;
        const cyl = (x, R) => 8 + R * Math.sin(Math.asin(clamp((x - 8) / R, -1, 1)) - d);
        // the hair's shell: an ellipse 132 across and 113 deep about (−10, −14.5), fitted on the close-up
        // and the profile; its outline is carried to the new one, the points inside it in proportion
        const shellC = 8 - 10.2 * c + 14.5 * s, shellK = Math.sqrt(132 * 132 * c * c + 113.5 * 113.5 * s * s) / 126;
        const px = (x, grp) => {
            if (!d) return x;
            if (grp === 'shell') return shellC + (x - 8) * shellK;
            if (grp === 'farc') return cyl(x, 83);
            const zf = SURF[grp];
            let xo = (x - 8) / Math.cos(TH0);
            for (let i = 0; i < 10; i++) xo = (x - 8 + zf(xo) * Math.sin(TH0)) / Math.cos(TH0);
            return 8 + xo * c - zf(xo) * s;
        };
        const w = (grp, spec) => (d ? spec.map((p) => [px(p[0], typeof grp === 'function' ? grp(p) : grp), p[1], p[2]]) : spec);
        w.x = px;
        // the front hair: on the forehead in the middle, on the shell at the sides
        w.front = (spec) => spec.map((p) => { const u = clamp((Math.abs(p[0] - 8) - 58) / 28); return [lerp(px(p[0], 'fringe'), px(p[0], 'shell'), u), p[1], p[2]]; });
        // an eye and its brow
        w.eye = (E, ge, gb) => {
            const m = (sp) => sp && w(ge, sp), k = (px(E.iris.x + 3, ge) - px(E.iris.x - 3, ge)) / 6;
            return { ...E, upper: m(E.upper), lower: m(E.lower), shut: m(E.shut), lowerLine: m(E.lowerLine), crease: m(E.crease), brow: E.brow && w(gb, E.brow),
                flicks: E.flicks?.map(m), shutLashes: E.shutLashes?.map(m), iris: { ...E.iris, x: px(E.iris.x, ge), rx: E.iris.rx * k },
                lights: E.lights?.map((h) => ({ ...h, x: h.x * k, rx: h.rx * Math.max(0.6, k) })) };
        };
        return w;
    }
    // the long hair's fall: points below the neck carried sideways (far edge by L, near by R), and
    // the swing behind the turn (the close-up's gust drawing, its locks out to screen-right)
    const fall = (spec, L, R, yL = [30, 220]) => spec.map((p) => { const u = p[0] < 10 ? smooth(yL[0], yL[1], p[1]) : smooth(30, 220, p[1]); return [p[0] + u * (p[0] < 10 ? L : R), p[1], p[2]]; });
    function cuHair(g, w, st) {
        const a = st.swing ? Math.min(1.15, st.swing / 60) : 0, ph = st.ph ?? 0;
        const top = (p) => (p[1] < 60 ? 'shell' : null);
        const wb = (spec) => fall(w((p) => top(p) ?? 'shell', spec).map((q, i) => (spec[i][1] < 60 ? q : [lerp(q[0], spec[i][0], smooth(40, 110, spec[i][1])), q[1], q[2]])), st.fallL ?? 0, st.fallR ?? 0, st.fallY);
        CUH.TUFTS.forEach((t, i) => Cel.piece(g, { shape: w('shell', t), fill: C.hair, seed: 'ctf' + i, line: { w: Cel.FINE } }));
        let shape = Cel.mix(CUH.BACK_REST, CUH.BACK_GUST, a);
        if (a) CUH.TIPS.forEach((k, i) => {
            const dx = a * 9 * Math.sin(ph + i * 2.1), dy = a * 13 * Math.sin(ph * 0.8 + i * 1.3 + 1);
            shape[k] = [shape[k][0] + dx, shape[k][1] + dy, 1];
            for (const j of [k - 1, k + 1]) shape[j] = [shape[j][0] + dx * 0.5, shape[j][1] + dy * 0.5];
        });
        shape = wb(shape);
        Cel.piece(g, {
            shape, fill: C.hair, seed: 'cbh',
            shade: [[wb(CUH.BACK_SHADE), C.hairDark], [wb(CUH.LIGHTS[3]), C.hairLight]],
            inside: (gg) => CUH.BACK_LINES.forEach((l, i) => Cel.line(gg, wb(l), { w: Cel.FINE, color: C.strand, seed: 'cbs' + i, taper: [0.3, 0.3], tip: 0.2 })),
        });
        Cel.fill(g, w('shell', [[19.6, -143, 1], [19.9, -149, 1], [26.6, -149, 1], [25.9, -143, 1]]), C.hair);
        return shape;
    }
    function cuFace(g, w, st) {
        const fg = (p) => (p[1] < -40 ? 'fringe' : p[0] > -17 ? 'face' : 'farc');
        Cel.piece(g, { shape: w('ear', CUH.EAR), fill: C.skin, seed: 'cer' });
        Cel.line(g, w('ear', [[73, 3], [80, 10], [80, 24], [73, 33]]), { w: Cel.FINE, seed: 'cer1', taper: [0.25, 0.3] });
        Cel.line(g, w('ear', [[75, 13], [77, 20], [74.5, 27]]), { w: Cel.FINE, seed: 'cer2', taper: [0.4, 0.4] });
        const face = st.face ?? w(fg, CUH.FACE);
        Cel.piece(g, { shape: face, fill: C.skin, seed: 'cfc' });
        g.save();
        Cel.within(g, face, () => {
            const bw = Math.max(Cel.local(g, Cel.FINE), 1.9), prof = (u) => 0.55 + 0.6 * Math.sin(Math.PI * Math.min(1, 0.1 + u));
            if (!st.noFar) Cel.line(g, w('browF', Akane.EYE_FAR.brow), { wLocal: bw, profile: prof, color: C.strand, seed: 'cbwf', taper: [0.15, 0.4], tip: 0.3 });
            else if (st.farBrow) Cel.line(g, st.farBrow, { wLocal: bw, profile: prof, color: C.strand, seed: 'cbwf', taper: [0.4, 0.15], tip: 0.3 });
            Cel.line(g, w('browN', Akane.EYE_NEAR.brow), { wLocal: bw, profile: prof, color: C.strand, seed: 'cbwn', taper: [0.15, 0.4], tip: 0.3 });
            if (!st.noNose) Cel.line(g, w('nose', [[-27, 32.5], [-31, 39.5, 1], [-27, 40.8]]), { w: Cel.FINE, seed: 'cns', taper: [0.4, 0.2] });
            Cel.line(g, st.mouth ?? w('mouth', [[-24, 54], [-17, 55.8], [-10, 53.6]]), { w: Cel.FINE, seed: 'cmo', taper: [0.25, 0.25] });
            Cel.line(g, w('mouth', [[-19.5, 61.4], [-16.6, 62.2], [-13.6, 61.2]]), { w: Cel.FINE * 0.8, color: C.mouth, seed: 'clp', taper: [0.4, 0.4] });
            const bw2 = Math.max(Cel.local(g, Cel.FINE * 1.15), 0.95);
            Cel.blush(g, w.x(37, 'face'), 41, { color: C.blush, n: 3, len: 7, gap: 5 * (st.blushK ?? 1), wLocal: bw2 });
            if (!st.noFar) Cel.blush(g, w.x(-58, 'farc'), 38, { color: C.blush, n: 2, len: 6.5, gap: 4.5, wLocal: bw2 });
            const es = { noBrow: true, open: st.open ?? 0.52, look: st.look ?? [1.5, 5], lightT: st.t };
            if (!st.noFar) Cel.eye(g, w.eye(Akane.EYE_FAR, 'eyeF', 'browF'), { ...es, look: [es.look[0] * 0.7, es.look[1]] });
            Cel.eye(g, w.eye(Akane.EYE_NEAR, 'eyeN', 'browN'), es);
        });
        g.restore();
    }
    function cuFront(g, w, st) {
        const f = w.front;
        if (!st.noFar) Cel.piece(g, { shape: w('shell', CUH.LOCK_FAR), fill: C.hair, seed: 'clf' });
        Cel.piece(g, { shape: w('wisp', CUH.WISP), fill: C.hair, seed: 'cwp' });
        const edge = f(CUH.FRINGE_EDGE);
        Cel.fill(g, [...w('shell', CUH.CAP_TOP).map((p) => [p[0], p[1], 1]), ...edge], C.hair);
        CUH.STRAND_SHADE.forEach((sh) => Cel.fill(g, f(sh), C.hairDark));
        CUH.LIGHTS.slice(0, 3).forEach((l) => Cel.fill(g, f(l), C.hairLight));
        CUH.LIGHTS2.forEach((l) => Cel.fill(g, f(l), C.hairLight));
        Cel.line(g, edge, { seed: 'cfr' });
        CUH.STRANDS.forEach((s, i) => Cel.line(g, f(s), { w: Cel.FINE, color: C.strand, seed: 'cfs' + i, taper: [0.05, 0.7], tip: 0.15 }));
        CUH.FLOW.forEach((s, i) => Cel.line(g, f(s), { w: Cel.FINE, color: C.strand, seed: 'cfl' + i, taper: [0.35, 0.5], tip: 0.12 }));
        Cel.piece(g, { shape: w('clip', CUH.CLIP), fill: C.clip, shade: [[w('clip', [[60, -31], [72, -29.5], [91, -33], [91, -22], [60, -22]]), C.clipShade]], seed: 'ccp', line: { w: Cel.FINE } });
    }

    // the close-up's body parts (its own units) in the head's, moved by dx and narrowed by kx about cx
    const inHead = (spec, dx = 0, kx = 1, cx = 0) => spec.map((p) => { const x = p[0] * 1.075 + 6.25; return [cx + (x - cx) * kx + dx, p[1] * 1.075 - 87.2, p[2]]; });
    // the lock over her near shoulder: its root goes with her head (r), its fall with her body (b)
    const lockAt = (spec, r, bdx) => spec.map((p) => [p[0] + lerp(r, bdx, clamp((p[1] - 40) / 120)), p[1], p[2]]);
    const PK = {};
    // ---- K4: three quarters, 66° (her body 100°): a blink; the far eye behind the bridge, the end
    // of its brow showing; the nose's point and the lips on the far contour; the hair at the end of
    // its swing
    PK[4] = {
        th: 66, swing: 50, fallL: 140, fallR: 50, fallY: [-40, 60], open: 0, noFar: true, noNose: true,
        faceFar: [[-50, -72], [-56, -44], [-58, -28], [-55, -14], [-51, -2], [-52, 12], [-55, 26], [-59, 35, 1], [-54, 40], [-51, 44, 1], [-52, 49], [-49, 53, 1], [-50, 57], [-47, 62], [-45, 67], [-39, 72], [-28, 75]],
        mouth: [[-48.5, 53.6], [-42, 55.2], [-36, 54]],
        body: {
            torso: [[-30, 92], [-54, 100], [-72, 114], [-84, 140], [-86, 180], [-80, 230], [-74, 300], [-75, 360], [-78, 430, 1], [72, 430, 1], [70, 330], [66, 240], [66, 170], [56, 118], [34, 98]],
            torsoShade: [[[-86, 184], [-80, 230], [-76, 256], [-56, 246], [-58, 210], [-70, 196]], [[40, 120], [58, 130], [66, 170], [66, 240], [70, 330], [72, 430], [50, 430], [48, 300], [44, 200]]],
            collar: [[[-4, 90, 1], [-24, 95], [-46, 102], [-66, 112], [-74, 124], [-56, 129], [-34, 121], [-10, 108, 1]]],
            ribbon: [[-70, 117], [-80, 121], [-85, 134], [-79, 141], [-71, 131]],
            sleeve: [[20, 100, 1], [-6, 102], [-30, 114], [-46, 140], [-50, 176], [-45, 204, 1], [-16, 214], [14, 209, 1], [22, 180], [24, 140]],
            sleeveShade: [[[14, 209], [22, 180], [24, 140], [10, 152], [0, 190], [-12, 212]]],
            sleeveLines: [[[16, 108], [-10, 110], [-32, 126]], [[-40, 188], [-41, 200]], [[-26, 198], [-26, 210]], [[-10, 199], [-9, 211]], [[-48, 158], [-48, 174]]],
            cuff: [[-47, 198, 1], [14, 204, 1], [15, 216, 1], [-48, 210, 1]],
            arm: [[-43, 208, 1], [-45, 280], [-43, 350], [-39, 440, 1], [-6, 440, 1], [-5, 350], [-1, 280], [8, 212, 1]],
            armShade: [[[-45, 210], [8, 214], [8, 226], [-45, 224]]],
            neck: [[-30, 66, 1], [-28, 84], [-32, 102], [-38, 114, 1], [44, 114, 1], [46, 30, 1]],
            neckShade: [[-34, 72], [-10, 70], [20, 60], [40, 46], [46, 40], [46, 70], [10, 82], [-26, 82]],
            lock: [[46, 30, 1], [32, 62], [8, 88], [-24, 100], [-54, 112], [-78, 130], [-90, 166], [-92, 214], [-88, 258, 1], [-84, 234], [-82, 196], [-80, 164], [-70, 140], [-46, 122], [-16, 110], [16, 94], [40, 72], [54, 46, 1]],
            lockShade: [[[-92, 200], [-88, 258], [-85, 236], [-85, 200]]],
            lockLines: [[[36, 62], [0, 96], [-44, 116], [-78, 150], [-86, 200], [-86, 236]]],
        },
    };
    // ---- K5: three quarters, 48° (her body 55°): the far eye a narrow slit past the bridge
    PK[5] = {
        th: 48, open: 0, swing: 45, fallL: 30, fallR: 0, fallY: [-30, 60], box: [-34, 118],
        body: {
            farSleeve: [[-50, 102, 1], [-68, 108], [-86, 124], [-95, 146], [-90, 162, 1], [-80, 150], [-70, 130], [-58, 116]],
            torso: [[-20, 92], [-40, 96], [-62, 106], [-80, 124], [-88, 156], [-88, 200], [-82, 250], [-76, 300], [-74, 360], [-76, 430, 1], [112, 430, 1], [112, 140], [92, 106], [50, 94]],
            torsoShade: [[[48, 140], [56, 200], [52, 300], [56, 430], [112, 430], [112, 140]], [[-88, 204], [-66, 216], [-46, 220], [-34, 212], [-44, 230], [-74, 234]]],
            torsoLines: [[[-26, 144], [-40, 190], [-50, 240], [-50, 320], [-48, 430]], [[-16, 146], [-28, 190], [-38, 250], [-38, 430]], [[-40, 150], [-56, 200], [-62, 260], [-60, 430]]],
            buttons: [[-34, 194], [-48, 241], [-50, 289]],
            collar: [[[-22, 130, 1], [-40, 134], [-56, 128], [-60, 114], [-50, 100], [-32, 93], [-24, 110, 1]], [[-22, 130, 1], [8, 145], [46, 145], [66, 135], [64, 120], [46, 104], [26, 95], [-2, 112, 1]]],
            collarShade: [[-4, 139], [40, 139], [62, 130], [66, 135], [46, 145], [8, 145]],
            bow: { dx: -24, kx: 0.8 },
            sleeve: inHead(CUH.SLEEVE_NEAR, -45, 0.85, 125), sleeveShade: [inHead(CUH.SLEEVE_NEAR.length ? [[112, 212], [125, 250], [119, 280], [99, 301], [142, 298], [148, 240], [130, 204]].map((q) => (q[0] > 99 ? [99 + (q[0] - 99) * 1.3, q[1]] : q)) : [], -45, 0.85, 125)],
            sleeveLines: [[[102, 204], [120, 222], [127, 246]], [[128, 277], [130, 289]], [[114, 283], [115, 294]], [[104, 286], [104.5, 296]], [[112, 200], [124, 214], [133, 232]]].map((l) => inHead(l, -45, 0.85, 125)),
            cuff: inHead(CUH.CUFF_NEAR, -45, 0.85, 125), arm: inHead(CUH.ARM_NEAR, -45, 0.85, 125),
            neck: [[-19, 60, 1], [-18, 80], [-21, 98, 1], [31, 100, 1], [28, 80], [27, 50, 1]],
            lock: lockAt(CUH.LOCK_NEAR, -11, -42), lockShade: [lockAt(CUH.LOCK_NEAR_SHADE, -11, -42)], lockLines: CUH.LOCK_NEAR_LINES.map((l) => lockAt(l, -11, -42)),
        },
    };
    function portBody(g, B) {
        const pc = (shape, fill, seed, more = {}) => Cel.piece(g, { shape, fill, seed: 'pb' + seed, ...more });
        const ln = (pts, seed, o = {}) => Cel.line(g, pts, { w: Cel.FINE, seed: 'pl' + seed, taper: [0.3, 0.4], ...o });
        pc(B.neck, C.skin, 'nk', { shade: B.neckShade ? [[B.neckShade, C.skinShade]] : [] });
        if (B.farSleeve) pc(B.farSleeve, C.dress, 'fs', { shade: [[B.farSleeve.slice(3, 7), C.dressShade]] });
        pc(B.torso, C.dress, 'to', { shade: B.torsoShade.map((s) => [s, C.dressShade]) });
        (B.torsoLines ?? []).forEach((l, i) => ln(l, 'tl' + i, { taper: [0.2, 0], color: i ? C.dressShade : Cel.INK }));
        (B.buttons ?? []).forEach(([bx, by], i) => { pc(Cel.ellipse(bx, by, 3, 4.2, 0, 8), C.collar, 'bt' + i, { line: { w: Cel.FINE } }); });
        pc(B.arm, C.skin, 'ar', { shade: (B.armShade ?? []).map((s) => [s, C.skinShade]) });
        pc(B.sleeve, C.dress, 'sl', { shade: (B.sleeveShade ?? []).map((s) => [s, C.dressShade]) });
        B.sleeveLines.forEach((l, i) => ln(l, 'sl' + i));
        pc(B.cuff, C.collar, 'cu', { line: { w: Cel.FINE } });
        B.collar.forEach((s, i) => pc(s, C.collar, 'co' + i, { shade: i === 1 && B.collarShade ? [[B.collarShade, C.collarShade]] : [] }));
        if (B.ribbon) pc(B.ribbon, C.ribbon, 'rb', { line: { w: Cel.FINE } });
        if (B.bow) {
            const bw = (sp) => inHead(sp, B.bow.dx, B.bow.kx, 2);
            CUH.BOW.forEach((bb, i) => pc(bw(bb), i > 1 ? C.ribbonShade : C.ribbon, 'bw' + i, { line: { w: Cel.FINE } }));
            const k = bw([[-4, 208]])[0];
            pc(Cel.ellipse(k[0], k[1], 4.5 * B.bow.kx * 1.075, 5.4, 0, 8), C.ribbon, 'kn', { line: { w: Cel.FINE } });
        }
        pc(B.lock, C.hair, 'lk', { shade: B.lockShade.map((s) => [s, C.hairDark]) });
        B.lockLines.forEach((l, i) => ln(l, 'lk' + i, { color: C.strand, tip: 0.15 }));
    }

    // the box of biscuits in her left hand (cast/akane.js's holdBox, carried: keep in step with it),
    // without the hand, moved by (dx, dy) in the close-up's body units: in K5 it is still rising,
    // its top coming into the frame from below, the hand under the frame's edge
    function boxRising(g, dx, dy) {
        const H = { to: [72 + dx, 396 + dy], k: 140 / 128, turn: 0 }, B0 = { rot: -0.07, w: 95, h: 100, deep: 7 };
        const [c] = Hands.carry(Hands.EDGE_HOLD, H)([Hands.EDGE_HOLD.corner]);
        const cr0 = Math.cos(B0.rot), sr0 = Math.sin(B0.rot);
        const boxAt = () => ({ ...B0, x: c[0] - (B0.w / 2 * cr0 - B0.h / 2 * sr0), y: c[1] - (B0.w / 2 * sr0 + B0.h / 2 * cr0) });
        g.save();
        g.translate(6.25, -87.2);
        g.scale(1.075, 1.075);
        const BOX = boxAt();
        // the box: its front to us, its top and its right side showing its thickness
        g.save();
        g.translate(BOX.x, BOX.y);
        g.rotate(BOX.rot);
        const w = BOX.w / 2, h = BOX.h / 2, d = BOX.deep;
        Cel.piece(g, { shape: [[-w + 2.5, -h - 6, 1], [w + d, -h - 6, 1], [w, -h, 1], [-w, -h, 1]], fill: C.boxShade, seed: 'bxt', line: { w: Cel.FINE } });
        Cel.piece(g, {
            shape: [[w, -h, 1], [w + d, -h - 6, 1], [w + d, h - 5, 1], [w, h, 1]], fill: C.boxShade, seed: 'bxs', line: { w: Cel.FINE },
            shade: [[[[w, -h], [w + d, -h - 6], [w + d, -h + 20], [w, -h + 27]], C.boxInk], [[[w, h - 9], [w + d, h - 13], [w + d, h - 5], [w, h]], C.boxInk]],
        });
        Cel.piece(g, {
            shape: [[-w, -h, 1], [w, -h, 1], [w, h, 1], [-w, h, 1]], fill: C.box, seed: 'bx',
            shade: [[[[-w, -h], [w, -h], [w, -h + 27], [-w, -h + 27]], C.boxBand], [[[-w, h - 9], [w, h - 9], [w, h], [-w, h]], C.boxBand]],
            inside: (gg) => {
                // the name in the band, a strawberry, a splash of milk and a small line of print
                if (typeof CelPaint !== 'undefined') {
                    CelPaint.letter(gg, 'イチゴ', { o: [-w + 7, -h + 4.5], u: [18, 0], v: [0, 18] }, { col: '#fff6e6', w: 2.3, seed: 'ichigo', gap: 0.1 });
                }
                Cel.fill(gg, [[-44, 10], [-34, -1], [-22, 2], [-12, -7], [0, 1], [6, 12], [-2, 23], [-18, 26], [-36, 23]], '#fffaf0');
                Cel.piece(gg, { shape: [[-34, -6, 1], [-24, -10], [-14, -6, 1], [-12, 6], [-17, 17], [-24, 22], [-31, 17], [-36, 6]], fill: C.berry, seed: 'by', line: { w: Cel.FINE }, shade: [[[[-17, -6], [-12, 6], [-17, 17], [-24, 22], [-21, 12], [-19, 2]], C.berryShade]] });
                for (const [sx, sy] of [[-29, 0], [-23, 3], [-27, 9], [-21, 12], [-31, 7], [-25, 16]]) Cel.fill(gg, Cel.ellipse(sx, sy, 0.9, 1.3, 0.2, 6), '#ffe9a8');
                Cel.piece(gg, { shape: [[-24, -9, 1], [-32, -12], [-29, -6, 1], [-24, -7.5, 1], [-19, -6, 1], [-16, -12], [-24, -9, 1]], fill: C.leaf, seed: 'lf', line: { w: Cel.FINE * 0.8 } });
                Cel.line(gg, [[-24, -9], [-23, -14]], { w: Cel.FINE, color: C.leaf, seed: 'stk' });
                if (typeof CelPaint !== 'undefined') CelPaint.letter(gg, 'ビスケット', { o: [-w + 7, h - 21], u: [9.5, 0], v: [0, 10] }, { col: C.boxInk, w: 1.2, seed: 'bisuketto', gap: 0.08 });
            },
        });
        g.restore();
        g.restore();
    }
    function portKey(g, P, st) {
        const w = headWarp(P.th);
        cuHair(g, w, { swing: P.swing, ph: st.ph, fallL: P.fallL, fallR: P.fallR, fallY: P.fallY });
        portBody(g, P.body);
        const fg = (p) => (p[1] < -40 ? 'fringe' : p[0] > -17 ? 'face' : 'farc');
        const face = P.faceFar ? [...P.faceFar, ...w('face', [[4, 69.5], [29, 61], [52, 48], [65, 34], [70, 8], [70, -32]]), ...w('fringe', [[52, -70], [0, -82]])] : null;
        cuFace(g, w, { face, open: P.open, noFar: P.noFar, noNose: P.noNose, farBrow: P.farBrow, mouth: P.mouth, t: st.t });
        cuFront(g, w, { noFar: P.noFar });
        if (P.box) boxRising(g, P.box[0], P.box[1]);
    }

    // Expose the change of silhouette before the final cel. The weight
    // stays over the back shoulder for three drawings at the first profile.
    const T65 = () => (typeof Song !== 'undefined' ? Song.B(65) : 2570 / 24);
    const turnIndex = (t) => {
        const f = Math.round((t - T65()) * 24);
        return [-30, -26, -22, -16, -14, -12, -10, -8, -6, -4, -2].filter(at => f >= at).length;
    };
    function turnFig(g, cam, x, z, L, o) {
        const t = o.t ?? 0, i = o.key ?? turnIndex(t), tw = Cel.twos(t);
        // Where a scene loads her traced cel (cast/akanecel.js), the turn lands on it: the back
        // view and its first move are the authored drawings, at the cel's size, and from the
        // drawing in which she faces us she is the cel (AkaneCel.arrive).
        const traced = !o.at && !o.face && typeof AkaneCel !== 'undefined' && AkaneCel.boxReady();
        if (traced && i >= 6) {
            AkaneCel.arrive(g, Math.min(6, i - 4), t);
            return { close: true, key: i };
        }
        const A3 = o.at ?? (traced ? AT.traced : AT.akane);
        const face = { open: 0.52, look: [1.5, 5], lightT: t, hold: 'box', ...(o.face ?? {}) };
        // the hair swinging back behind the turn as it settles (the close-up's own gust drawing)
        const SETTLE = { 6: 34, 7: 16, 8: 6 };
        if (i >= 6 || (!TK[i] && !PK[i])) {
            Akane.close(g, A3[0], A3[1], A3[2], SETTLE[i] ? { ...face, hair: { amt: SETTLE[i], phase: 1.2 + i * 0.9 } } : face);
            return { close: true, key: i };
        }
        g.save();
        g.translate(A3[0], A3[1]);
        g.scale(A3[2], A3[2]);
        if (PK[i]) portKey(g, PK[i], { ph: 1.2 + i * 0.9, t });
        else turnKey(g, TK[i], { wind: clamp(1 + (t - T65() + 16 / 24) * 3),
            draught: i === 0 ? (o.draught ?? 1) * 7 : 15, t, ph: tw * (TAU / 2.3), t });
        g.restore();
        return { key: i };
    }
    // ------------------------------------------------------------------ her face in the light
    // Verse 2, bars 94–96 (segments/verse2.js: AkaneFig.face(g, env, t, { light: 'beam', open,
    // back })). The approved close-up (Akane.close, as the turn lands on it: 880, 415, scale 1.75)
    // in the beam: a cold white-violet light from straight above. Every paint of hers, the skin's
    // too, goes cold and pale in it (beamCol); the fringe's shade lies across her forehead and lids
    // and her chin's on her neck; a rim of the light runs along the top of her head, her shoulders
    // and the tops of her sleeves (Akane.close's st.top). The updraft lifts her fringe, side locks
    // and long hair (the long hair goes on down out of the frame, its outer locks curl out and up:
    // Akane.close's hair.lift). Motes rise in the column behind her. Her eyes are shut; from o.open (bar 95)
    // they open on twos in four drawings and look up to screen-left, to him at the top of the bank.
    // o.back(g) paints what is behind her (the block paints the column there, out of focus).
    const BEAM = {
        // (the film's print turns white to a cream, #daba9f, and holds blue lowest: for her to land
        // cold and violet on it the paints go blue well past what looks cold before the finish)
        tint: [0.8, 0.82, 1.18], white: [215, 212, 255], k: 0.38,
        // the shades of a light from above (multiplied over what is there): violet, not brown
        shade: [0.8, 0.75, 0.92], chin: [0.8, 0.76, 0.9], rim: [248, 245, 255],
    };
    const hex2 = (c) => '#' + c.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
    // a paint in the beam: tinted by its cold light and washed towards its white-violet
    function beamCol(c, k = BEAM.k) {
        if (typeof c !== 'string' || c[0] !== '#') return c;
        const a = P.C(c);
        return hex2(a.map((v, i) => { const m = v * BEAM.tint[i]; return m + (BEAM.white[i] - m) * k; }));
    }
    const mulHex = (m) => hex2(m.map((v) => v * 255));
    const OPEN = [0.12, 0.26, 0.4, 0.52];
    function face(g, env, t, o = {}) {
        if (o.light === 'night' || o.light === 'dawn' || o.phones != null || o.giveBack != null) return SOLO.face(g, env, t, o);
        const tw = Cel.twos(t), X = 880, Y = 415, SC = 1.75;
        if (o.back) o.back(g);
        // motes rising in the column behind her, slowly, on twos
        for (let i = 0; i < 18; i++) {
            const h1 = Math.sin(i * 12.9898) * 43758.5453, h2 = Math.sin(i * 78.233) * 12345.678;
            const fx = h1 - Math.floor(h1), fy = h2 - Math.floor(h2);
            const mx = X - 430 + fx * 860 + 14 * Math.sin(tw * 0.9 + i), my = 1080 - ((fy * 1180 + tw * (26 + 18 * fx)) % 1180);
            Cel.fill(g, Cel.ellipse(mx, my, 2.2 + 2.4 * fx, 2.2 + 2.4 * fx, 0, 8), `rgba(246,244,255,${(0.35 + 0.45 * fy).toFixed(2)})`);
        }
        const t0 = o.open ?? Infinity, k = Math.floor((tw - t0) * 12 + 1e-6);
        const open = tw < t0 ? 0 : OPEN[Math.min(OPEN.length - 1, k)];
        const C0 = Akane.C, keep = { ...C0 };
        // the updraft (o.lift, else the beam's own strength): the fringe, the side locks and the
        // long hair rise and spread from her face's middle, on twos, on a slow wave
        const lift = Math.floor(clamp(o.lift ?? o.events?.beam ?? 1) * 12 + 1e-6) / 12;   // (in twelfths: as it grows, a step at most every two frames)
        const HL = { amt: 7 * Math.sin(tw * 1.1), phase: tw * 1.6, lift: lift * (72 + 12 * Math.sin(tw * 1.3)) };
        try {
            for (const n of Object.keys(C0)) C0[n] = beamCol(C0[n]);
            const rimOf = (n) => hex2(P.C(C0[n]).map((v, i) => v + (BEAM.rim[i] - v) * 0.8));
            Akane.close(g, X, Y, SC, { open, look: [-5, -3.5], lightT: t, mouth: 'soft', hair: HL, top: { hair: rimOf('hairLight'), dress: rimOf('dress'), w: 9 } });
        } finally { Object.assign(C0, keep); }
        g.save(); g.translate(X, Y); g.scale(SC, SC);
        // the light from straight above: the fringe's shade on her forehead and lids, the shade
        // under her chin (multiplied, so the lids' and lashes' lines stay)
        g.globalCompositeOperation = 'multiply';
        // (the fringe's shade follows the fringe as the updraft lifts it: cast/akane.js's sway)
        const hf = { amt: HL.amt * 0.2, phase: HL.phase, lift: HL.lift * 0.45 };
        const E = CUH.FRINGE_EDGE.map((p) => {
            const d = Math.max(0, (p[1] + 62) / 60), k = Math.pow(d, 1.5), up = hf.lift * k, side = clamp((p[0] + 17) / 100, -1, 1), w = Math.sin(hf.phase - d * 2.4);
            return [p[0] + hf.amt * k * (0.75 + 0.25 * w) + up * side * 0.45, p[1] - Math.abs(hf.amt) * 0.22 * k * d - up * (0.75 + 0.25 * w), p[2]];
        }), band = [...E.map((p) => [p[0], p[1] - 4]), ...[...E].reverse().map((p) => [p[0] + 1, p[1] + 13 + (p[2] ? 2 : 0)])];
        Cel.within(g, CUH.FACE, () => Cel.fill(g, band, mulHex(BEAM.shade)));
        Cel.within(g, CUH.NECK, () => Cel.fill(g, [[-20, 72.5], [4, 69.5], [29, 61], [52, 48], [52, 104], [-20, 104]], mulHex(BEAM.chin)));
        g.restore();
        return { open };
    }
    // ================================================================== her face in the solo
    // The solo's two close-ups (segments/solo.js), the approved close-up (Akane.close) with his
    // headphones on her: AkaneFig.face(g, env, t, o) with o.light 'night' or 'dawn' (or o.phones /
    // o.giveBack given) comes here.
    //   bars 115–117, «Her first music»: { light: 'night', phones: 1, wide, rings, lockBeat, back: 'night' }
    //     at night by the pier, the headphones on (the band over her hair, the near pad on her ear,
    //     the far one hidden behind her head): on the solo's first note her eyes go wide (the lids
    //     right up, the irises and pupils drawn in, the brows up, the mouth a little open); the
    //     'hypnotize' rings travel once out through her irises (o.rings 0→1: they come up, run out
    //     to the iris's edge and go); a lock of her hair lifts on every beat (o.lockBeat, beats
    //     since the shot began: the near lock, the far lock, the near lock, the tuft at her crown,
    //     each one flung up on its beat and falling back over it, in drawings on twos), and all of
    //     it stirs a little in time.
    //   bars 132–133, «First light»: { light: 'dawn', phones: 1 − k, giveBack: k, two: true, back: 'dawn' }
    //     close on the two of them at first light: she takes the headphones off with both hands
    //     on the cups (up off her ears, up over her fringe, forward and down to her chest) and
    //     holds them out to him, the band towards him. two: true frames her right of the middle,
    //     smaller, with room on the left for him, and draws his right shoulder from behind at the
    //     frame's left edge (two: 'room' leaves him out for whoever draws him).
    //     AkaneFig.GIVE(t, k): where the headphones are on the frame, for his hand to come to.
    // o.back: 'night' (the sky over the sea at night, the aurora in it, the horizon low behind
    // her), 'dawn' (the ground at first light: the town's 'twoDawn' painting, as close as the
    // lens is long), or (g) => {} to paint it.
    //
    // THE RIG. The close-up is a drawing, but headphones that come off and arms that rise are
    // things in space, so the drawing is given a body its own points sit on (as cast/riku.js's
    // close-up is): the camera at the origin looking down +z (x right, y up), the near eye's inner
    // corner RIG_D in front of it, where a unit of the drawing is a millimetre (her head is 228
    // units from the crown to the chin, a girl's 0.23 m). W3(u, v, z) is the drawing's point (u, v)
    // put at the depth z. Her head is turned 35° from the camera to the left of the screen, her
    // body 30°: FH, FB the ways they face, LH, LB her left (the near side). The near ear is the
    // drawing's ear; the far one is behind her head. Her hair is an ellipsoid fitted to the
    // drawing's outline round her head (what the band lies on and goes behind).
    //
    // THE HANDS (hands skill). The view, from the body: she faces screen-left towards him, three
    // quarters to the camera, which is in front of her and to her left at her eyes' height. Both
    // hands hold the cups from outside, the same grip from the first drawing to the last: the palm
    // flat on the cup's shell, the fingers over its front rim (towards her face when it is on her
    // ear, towards him when she holds it out), the thumb behind on its back rim. Handedness (Hand3:
    // a right hand's thumb at u × w, a left one's at w × u): her left hand on the near cup, w = her
    // left (the back of the hand outwards), u = forward and up: w × u = up and back, the thumb on
    // the cup's back rim, hidden behind it from here ✓; her right hand on the far cup, w = her
    // right, the same u: u × w = up and back ✓. So the camera sees the back of her left hand and
    // its fingers curling round the near cup's front rim towards her cheek, and of her right hand,
    // beyond her head, the fingers round the far cup's rim. Held out, the cups face each other at
    // her chest with the band up and towards him, the fingers round their front rims (towards him
    // and us), the thumbs behind.
    // References (kept outside the repo): on her ears, Burst's «Woman adjusting headphones at
    // mic» (a woman in three quarters facing screen-left, both hands on the cups, the near hand's
    // back to us, its fingers over the cup towards her face, the far hand's fingers round the far
    // cup beside her temple); held out, Pexels 7681111 and 8866819 (a headset held by both cups in
    // front of the chest, the band up, the fingers wrapped round the cups' front rims, the thumbs
    // behind). Those are seen from in front of the holder, this shot from 35° to her side: the
    // hands are Hand3's bodies (cast/hand3.js) in that grip, seen from the shot's own camera.
    const SOLO = (() => {
        const RIG_D = 1.8, F_U = 1000 * RIG_D, RD = Math.PI / 180, UP = [0, 1, 0];
        const W3 = (u, v, z) => [(u * z) / F_U, (-v * z) / F_U, z];
        const U2 = (p) => [(F_U * p[0]) / p[2], (-F_U * p[1]) / p[2]];
        const yawed = (deg) => { const a = deg * RD; return { F: [-Math.sin(a), 0, -Math.cos(a)], L: [Math.cos(a), 0, -Math.sin(a)] }; };
        const { F: FH, L: LH } = yawed(35), { F: FB, L: LB } = yawed(30);
        const sq = (v, n) => unit(sub(v, mul(n, dot(v, n))));
        const nlerp = (a, b, u) => unit(lerp3(a, b, u));
        const ease = (u) => smooth(0, 1, u);
        // the head: its middle between the ears, the ears 0.136 m apart; the hair round it
        const ZH = RIG_D + 0.077, HALF = 0.068;
        const EARN = W3(77, 18, ZH - HALF * Math.sin(35 * RD)), HC = sub(EARN, mul(LH, HALF)), EARF = sub(HC, mul(LH, HALF));
        const HAIR = { c: add(HC, [0, 0.03, 0.004]), ax: [LH, UP, FH], r: [0.106, 0.13, 0.118] };
        // the body: the shoulders' joints 0.3 m apart under the sleeves' tops; the chest a box
        // (what the far arm goes behind)
        const MID = W3(14, 150, RIG_D + 0.1), SHO = { near: add(MID, mul(LB, 0.15)), far: sub(MID, mul(LB, 0.15)) };
        const ARM = { upper: 0.265, fore: 0.232, size: 0.92, hem: 0.088 };   // (her figure's: akanefig's ARM)
        const TORSO = { c: add(MID, [0, -0.2, 0]), ax: [LB, UP, FB], h: [0.118, 0.2, 0.08] };
        // her head with its hair as a box a hand goes behind (inside the hair's ellipsoid, HAIR below)
        const HEAD = { c: add(HC, [0, 0.03, 0.004]), ax: [LH, UP, FH], h: [0.082, 0.1, 0.09] };
        // his headphones (cast/riku.js's): a foam pad's face of radius r at C, the pad 8 mm thick
        // behind it, the shell's rim 3 mm and its back 9.5 mm behind the face
        const CUP = { r: 0.0224, rs: 0.0251, pad: 0.008, rim: 0.003, back: 0.0095 };
        const PH0 = { foam: '#f08c3a', foamShade: '#c9642a', foamLight: '#f9b168', foamPore: '#a14c1f', shell: '#3a3a44', shellLight: '#6f7180', band: '#b9bcc6', bandShade: '#7c8090' };
        const phPaints = () => (typeof Riku !== 'undefined' && Riku.C ? Riku.C : PH0);

        // ---------------------------------------------------------------- the hair the band lies on
        const inHair = (p, k = 1) => { const q = sub(p, HAIR.c); return Math.hypot(...HAIR.ax.map((e, i) => dot(q, e) / (HAIR.r[i] * k))); };
        const onHair = (p, k) => { const rho = inHair(p, k); return rho < 1 ? add(HAIR.c, mul(sub(p, HAIR.c), 1 / rho)) : p; };
        // hidden: the sight line from the camera to p goes through the hair first
        function hidden(p) {
            const Ax = HAIR.ax.map((e, i) => mul(e, 1 / (HAIR.r[i] * 0.985))), P = Ax.map((e) => dot(p, e)), Cs = Ax.map((e) => dot(HAIR.c, e));
            const pp = dot(P, P), pc = dot(P, Cs), D = pc * pc - pp * (dot(Cs, Cs) - 1);
            return D > 0 && (pc - Math.sqrt(D)) / pp < 1 - 0.004 / len(p);
        }

        // ---------------------------------------------------------------- where the headphones are
        // The headphones as one thing: M the middle between the cups' faces, X from the far cup to
        // the near one, sep (each face that far from M), d the way the band stands from the line
        // between the hinges, hb how far. Worn: the faces on her ears, the band over her hair,
        // leaning back a little. The give-back (k), in her head's axes [left, up, forward] from the
        // middle of her head:
        //   0 → .12   worn; her hands come up to the cups
        //   .12 → .3  off her ears: pulled apart and up
        //   .3 → .46  up over her fringe (the band clears her hair)
        //   .46 → .62 forward, past her face on her far side
        //   .62 → .8  down to her chest, in front of her
        //   .8 → 1    held out to him at her chest, the band up and towards him, her elbows at her
        //             sides
        const KEYS = [
            // k, left, up, forward, sep, d (left, up, forward), hb
            [0, 0, 0, 0, HALF + 0.005, 0, 0.978, -0.208, 0.13],
            [0.12, 0, 0, 0, HALF + 0.005, 0, 0.978, -0.208, 0.13],
            [0.3, 0, 0.06, -0.01, 0.093, 0, 0.99, -0.12, 0.12],
            [0.46, -0.01, 0.13, 0.1, 0.092, 0, 0.96, 0.28, 0.12],
            [0.62, -0.05, 0.19, 0.2, 0.086, 0, 0.92, 0.38, 0.12],
            [0.8, -0.04, -0.2, 0.3, 0.082, 0, 0.8, 0.6, 0.12],
            [1, 0.01, -0.235, 0.4, 0.082, 0, 0.74, 0.67, 0.12],
        ];
        const headDir = (l, u, f) => add(add(mul(LH, l), mul(UP, u)), mul(FH, f));
        function phonesAt(k) {
            k = clamp(k);
            let i = 0;
            while (i < KEYS.length - 2 && KEYS[i + 1][0] <= k) i++;
            const u = (k - KEYS[i][0]) / (KEYS[i + 1][0] - KEYS[i][0] || 1);
            // (along a Catmull-Rom through the keys, eased between each two)
            const row = crow(KEYS.map((r) => r.slice(1)), (i + ease(u)) / (KEYS.length - 1));
            const [l, up, f, sep, dl, du, df, hb] = row;
            return { M: add(HC, headDir(l, up, f)), X: LH, sep, d: unit(headDir(dl, du, df)), hb, k };
        }
        // the cups' frames: C the foam's face, n out of the foam (towards the other cup), a towards
        // the hinge (the band's way), b = n × a
        function cupsOf(Q) {
            const out = {};
            for (const [side, s] of [['near', 1], ['far', -1]]) {
                const C = add(Q.M, mul(Q.X, s * Q.sep)), n = mul(Q.X, -s), a = sq(Q.d, n);
                out[side] = { C, n, a, b: cross(n, a), r: CUP.r, rs: CUP.rs, side };
            }
            return out;
        }
        // the band from hinge to hinge, on the hair where it would go into it; split into runs seen
        // and hidden
        function bandOf(Q, F) {
            const hinge = (c) => add(add(c.C, mul(c.n, -0.006)), mul(c.a, c.rs + 0.0115));
            const Hn = hinge(F.near), Hf = hinge(F.far), M = lerp3(Hn, Hf, 0.5), ax = sub(Hn, M), d = sq(Q.d, unit(ax));
            const pts = [];
            for (let i = 0; i <= 48; i++) {
                const f = (i / 48) * Math.PI;
                pts.push(onHair(add(add(M, mul(ax, Math.cos(f))), mul(d, Q.hb * Math.sin(f))), 1.03));
            }
            const runs = [];
            pts.forEach((p, i) => {
                const front = !hidden(p), q = U2(p), last = runs[runs.length - 1];
                if (!last || last.front !== front) { if (last) last.pts.push(q); runs.push({ front, pts: last ? [last.pts[last.pts.length - 2], q] : [q] }); } else last.pts.push(q);
            });
            return { pts, runs, apex: pts[24] };
        }

        // ---------------------------------------------------------------- drawing the headphones
        // (cast/riku.js's drawing of the same headphones, carried over: the paints and marks are its)
        const ring = (F, c, r, m = 20) => Array.from({ length: m }, (_, i) => { const t = (i / m) * TAU; return U2(add(c, add(mul(F.a, r * Math.cos(t)), mul(F.b, r * Math.sin(t))))); });
        function ellipseOf(F, c, r) {
            const o = U2(c), A0 = U2(add(c, mul(F.a, r))), B0 = U2(add(c, mul(F.b, r))), pa = [A0[0] - o[0], A0[1] - o[1]], pb = [B0[0] - o[0], B0[1] - o[1]];
            const A = pa[0] * pa[0] + pb[0] * pb[0], B = pa[0] * pa[1] + pb[0] * pb[1], D = pa[1] * pa[1] + pb[1] * pb[1];
            const tr = (A + D) / 2, df = Math.sqrt(Math.max(0, ((A - D) / 2) ** 2 + B * B)), rot = 0.5 * Math.atan2(2 * B, A - D);
            return { x: o[0], y: o[1], rx: Math.sqrt(tr + df), ry: Math.sqrt(Math.max(0, tr - df)), rot };
        }
        function hull(pts) {
            const Pp = pts.map((p) => [p[0], p[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
            const lo = [], hi = [];
            for (const p of Pp) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
            for (let i = Pp.length - 1; i >= 0; i--) { const p = Pp[i]; while (hi.length >= 2 && cr(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop(); hi.push(p); }
            return lo.slice(0, -1).concat(hi.slice(0, -1));
        }
        const drum = (F, c0, r0, c1, r1) => hull([...ring(F, c0, r0, 24), ...ring(F, c1, r1, 24)]);
        const sliver = (a, b) => { const s = [...a.map((p) => [p[0], p[1]]), ...[...b].reverse().map((p) => [p[0], p[1]])]; s[0][2] = 1; s[a.length - 1][2] = 1; s[a.length][2] = 1; s[s.length - 1][2] = 1; return s; };
        const seg = (x0, y0, x1, y1) => [[x0, y0], [(x0 + x1) / 2, (y0 + y1) / 2], [x1, y1]];
        function cup3(g, F, C, L, seed, o = {}) {
            const toCam = unit(mul(F.C, -1)), facing = dot(F.n, toCam);
            const at = (dd) => add(F.C, mul(F.n, -dd));
            const yoke = () => {
                // the slider's housing and the hinge on the shell's top
                const top = add(at(0.006), mul(F.a, F.rs - 0.002)), w2 = 0.0042, d2 = 0.0035, hgt = 0.013, cs = [];
                for (const sa of [0, hgt]) for (const sb of [-w2, w2]) for (const sn of [-d2, d2]) cs.push(U2(add(add(top, mul(F.a, sa)), add(mul(F.b, sb), mul(F.n, sn)))));
                Cel.piece(g, { shape: hull(cs), fill: C.shell, shade: [[hull(cs.filter((_, i) => i % 2 === (facing > 0 ? 1 : 0))), C.shellLight]], seed: seed + 'h', line: { w: Cel.FINE } });
            };
            const relief = () => {
                // the strain relief under the cup, where the lead comes out
                const bot = add(at(0.005), mul(F.a, -F.rs + 0.001)), tip = add(bot, mul(F.a, -0.008));
                const p = [U2(add(bot, mul(F.b, -0.0024))), U2(add(bot, mul(F.b, 0.0024))), U2(add(tip, mul(F.b, 0.0017))), U2(add(tip, mul(F.b, -0.0017)))];
                Cel.piece(g, { shape: [[...p[0], 1], [...p[1], 1], p[2], p[3]], fill: C.shell, seed: seed + 'r', line: { w: Cel.FINE } });
            };
            const shell = drum(F, at(CUP.rim), F.rs, at(CUP.back), F.rs * 0.97), pad = drum(F, F.C, F.r, at(CUP.pad), F.r * 0.98), E = ellipseOf(F, F.C, F.r);
            const foam = (shape) => Cel.piece(g, {
                shape, fill: C.foam, seed: seed + 'f', line: { w: Cel.FINE },
                shade: [
                    [Cel.ellipse(E.x + E.rx * 0.62, E.y + E.ry * 0.6, E.rx * 1.02, E.ry * 0.92, E.rot + 0.5, 14), C.foamShade],
                    [Cel.ellipse(E.x - E.rx * 0.36, E.y - E.ry * 0.4, E.rx * 0.36, E.ry * 0.25, E.rot - 0.6, 10), C.foamLight],
                ],
                inside: () => {
                    if (!L.fine || facing < 0.08) return;
                    // the foam's pores: small uneven dabs, darker where the pad turns from the light
                    const r = Motion.rng(seed), c = Math.cos(E.rot + 0.5), s = Math.sin(E.rot + 0.5), n = Math.round(46 * clamp(facing * 1.6));
                    for (let i = 0; i < n; i++) {
                        const a = r() * TAU, dd = Math.sqrt(r()) * 0.93, px = E.x + Math.cos(a) * E.rx * dd, py = E.y + Math.sin(a) * E.ry * dd, q = 0.45 + r() * r() * 1.1;
                        const ex = px - (E.x + E.rx * 0.62), ey = py - (E.y + E.ry * 0.6);
                        const inShade = Math.pow((ex * c + ey * s) / (E.rx * 1.02), 2) + Math.pow((-ex * s + ey * c) / (E.ry * 0.92), 2) < 1;
                        g.fillStyle = inShade ? C.foamPore : r() < 0.22 ? C.foamLight : C.foamShade;
                        g.beginPath();
                        g.ellipse(px, py, q * 1.15 * clamp(E.rx / E.ry + 0.2), q * 0.8, r() * 3.1, 0, TAU);
                        g.fill();
                    }
                },
            });
            // the shell's light: a sliver inside its rim on the side towards the light (upper left)
            const rimLight = (c, rr) => {
                const pts = ring(F, c, rr * 0.93, 32), q = ring(F, c, rr * 0.8, 32), litv = (p) => -(p[0] - E.x) * 0.55 - (p[1] - E.y) * 0.83;
                const idx = pts.map((p) => litv(p) > (E.rx + E.ry) * 0.18), s0 = idx.findIndex((v, i) => v && !idx[(i + 31) % 32]);
                if (s0 < 0) return null;
                const run = [], inn = [];
                for (let i = 0; i < 32; i++) { const j = (s0 + i) % 32; if (!idx[j]) break; run.push(pts[j]); inn.push(q[j]); }
                return run.length > 2 ? sliver(run, inn) : null;
            };
            if (facing >= 0) {
                yoke();
                const lt = rimLight(at(CUP.rim), F.rs);
                Cel.piece(g, { shape: shell, fill: C.shell, seed: seed + 's', shade: lt ? [[lt, C.shellLight]] : [] });
                relief();
                foam(pad);
            } else {
                // from behind: the pad's orange round the shell, then the shell's back with its boss and vents
                foam(pad);
                relief();
                const rimBack = ring(F, at(CUP.back), F.rs * 0.97, 24), boss = ring(F, at(CUP.back + 0.0015), F.rs * 0.42, 16), bossE = ellipseOf(F, at(CUP.back + 0.0015), F.rs * 0.42);
                const lt = rimLight(at(CUP.back), F.rs * 0.97);
                Cel.piece(g, {
                    shape: shell, fill: C.shell, seed: seed + 's',
                    shade: [...(lt ? [[lt, C.shellLight]] : []), [Cel.ellipse(bossE.x + bossE.rx * 0.25, bossE.y + bossE.ry * 0.3, bossE.rx, bossE.ry, bossE.rot, 12), C.shellLight]],
                    inside: () => {
                        if (!L.mid) return;
                        Cel.line(g, rimBack, { closed: true, w: Cel.FINE * 0.8, color: C.shellLight, seed: seed + 'be', taper: [0, 0], tip: 1, press: 0 });
                        if (L.fine) for (let i = 0; i < 12; i++) {
                            const a = (i / 12) * TAU + 0.2, rr = (k) => U2(add(at(CUP.back + 0.0005), add(mul(F.a, F.rs * k * Math.cos(a)), mul(F.b, F.rs * k * Math.sin(a)))));
                            const p0 = rr(0.55), p1 = rr(0.76);
                            Cel.line(g, seg(p0[0], p0[1], p1[0], p1[1]), { w: Cel.FINE * 0.9, color: '#1c1c22', seed: seed + 'v' + i, taper: [0.25, 0.25], tip: 0.5, press: 0 });
                        }
                    },
                });
                Cel.line(g, boss, { closed: true, w: Cel.FINE * 0.9, seed: seed + 'bb', press: 0 });
                yoke();
            }
        }
        // a run of the band as a strip of steel on the drawing (its slider by the hinge, notched)
        function bandStrip(g, C, L, Pts, seed, o = {}) {
            if (Pts.length < 2) return;
            const W = o.w ?? 4.2, Q = Cel.path(Pts.map((p) => [p[0], p[1]]));
            const off = (side, k) => Q.map((p, i) => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(Q.length - 1, i + 1)], tx = b[0] - a[0], ty = b[1] - a[1], tl = Math.hypot(tx, ty) || 1; return [p[0] - (ty / tl) * side * W * k, p[1] + (tx / tl) * side * W * k]; });
            const A = off(1, 0.5), B = off(-1, 0.5), shape = [...A.map((p, i) => [p[0], p[1], i === 0 || i === A.length - 1 ? 1 : 0]), ...B.reverse().map((p, i) => [p[0], p[1], i === 0 || i === B.length - 1 ? 1 : 0])];
            // its lower side in the steel's shade, its upper side catching the light
            const lowSide = off(1, 0)[0][1] > A[0][1] ? 1 : -1, sh = off(lowSide, 0.5), mid = off(lowSide, 0.05);
            Cel.piece(g, { shape, fill: C.band, shade: [[[...sh, ...mid.reverse()].map((p, i, r) => [p[0], p[1], i === 0 || i === r.length - 1 || i === sh.length - 1 || i === sh.length ? 1 : 0]), C.bandShade]], seed, line: { w: Cel.FINE } });
            if (!L.mid) return;
            const litl = off(-lowSide, 0.16);
            if (litl.length > 6) Cel.line(g, litl.filter((_, i) => i % 3 === 0 || i === litl.length - 1), { w: Cel.FINE * 0.8, color: '#ffffff', seed: seed + 'l', taper: [0.3, 0.4], tip: 0.1, press: 0 });
            if (L.fine && o.notches) {
                const pl = Cel.path(Pts.map((p) => [p[0], p[1]]));
                for (let i = 0; i < o.notches; i++) {
                    const u = (0.1 + i * 0.075 + (i % 2) * 0.012) * (o.slider ?? 1), q = Cel.along(pl, o.from === 'end' ? 1 - u : u);
                    Cel.line(g, seg(q[0] - q[2] * W * 0.45, q[1] - q[3] * W * 0.45, q[0] + q[2] * W * 0.45, q[1] + q[3] * W * 0.45), { w: Cel.FINE * 0.8, seed: seed + 'n' + i, taper: [0.2, 0.3], tip: 0.4 });
                }
            }
        }
        // Where the band lies on her hair the hair bulges round it: a few locks lie over its edges
        // from under it, and the hair just beside it catches the light as it rises.
        function pressed(g, C, L, run, w, worn) {
            if (!run || run.length < 8 || worn <= 0) return;
            const Pp = Cel.path(run.map((p) => [p[0], p[1]]));
            const at = (t) => Cel.along(Pp, t), hw = w / 2, mid = at(0.5), cx = [10, -40], outer = Math.sign((mid[0] - cx[0]) * mid[2] + (mid[1] - cx[1]) * mid[3]) || 1;
            const lock = (q, side, len, lean, seed) => {
                const nx = q[2] * side, ny = q[3] * side, tx = -q[3], ty = q[2];
                const b0 = [q[0] + nx * (hw + 3.5) - tx * 5, q[1] + ny * (hw + 3.5) - ty * 5], b1 = [q[0] + nx * (hw + 3.5) + tx * 5, q[1] + ny * (hw + 3.5) + ty * 5];
                const tip = [q[0] + nx * (hw - len * worn) + tx * lean, q[1] + ny * (hw - len * worn) + ty * lean];
                const shp = [[...b0, 1], [lerp(b0[0], tip[0], 0.6) + tx * 0.6, lerp(b0[1], tip[1], 0.6) + ty * 0.6], [...tip, 1], [lerp(b1[0], tip[0], 0.55) - tx * 0.4, lerp(b1[1], tip[1], 0.55) - ty * 0.4], [...b1, 1]];
                Cel.fill(g, shp, C.hair);
                Cel.line(g, shp.slice(1, 4), { w: Cel.FINE, seed, taper: [0.15, 0.15], tip: 0.3 });
            };
            if (L.mid) {
                const a = [], b = [];
                for (let i = 0; i <= 10; i++) {
                    const q = at(0.15 + (i / 10) * 0.65), sw = Math.sin((i / 10) * Math.PI);
                    a.push([q[0] + q[2] * outer * (hw + 0.8), q[1] + q[3] * outer * (hw + 0.8)]);
                    b.push([q[0] + q[2] * outer * (hw + 0.8 + 2.6 * sw * worn), q[1] + q[3] * outer * (hw + 0.8 + 2.6 * sw * worn)]);
                }
                Cel.fill(g, [...a.map((p, i) => [p[0], p[1], i === 0 || i === a.length - 1 ? 1 : 0]), ...b.reverse().map((p, i, r) => [p[0], p[1], i === 0 || i === r.length - 1 ? 1 : 0])], C.hairLight);
            }
            lock(at(0.34), -outer, hw * 0.9, -4, 'pk0');
            lock(at(0.58), outer, hw * 1.1, 3, 'pk1');
            lock(at(0.8), -outer, hw, -4.5, 'pk2');
        }
        // the leads: from each cup's strain relief, joining at a bead, on down to his walkman
        // (towards him, out of the frame at the bottom left: to, on the drawing)
        function leads(g, C, F, to, sw, part) {
            const foot = (c) => U2(add(add(c.C, mul(c.n, -0.005)), mul(c.a, -c.rs - 0.008)));
            const a = foot(F.near), b = foot(F.far), bead = [lerp(a[0], b[0], 0.45) - 10, Math.max(a[1], b[1]) + 70 + 14 * sw];
            const cord = (spec, seed) => Cel.line(g, spec, { wLocal: 1.9, color: C.shell, press: 0, taper: [0, 0], tip: 1, seed });
            if (part === 'far') { cord([b, [b[0] + 2, lerp(b[1], bead[1], 0.45)], [lerp(b[0], bead[0], 0.7), lerp(b[1], bead[1], 0.85)], bead], 'ld1'); return; }
            cord([a, [a[0] - 2, lerp(a[1], bead[1], 0.45)], [lerp(a[0], bead[0], 0.7), lerp(a[1], bead[1], 0.85)], bead], 'ld0');
            cord([bead, [lerp(bead[0], to[0], 0.3), lerp(bead[1], to[1], 0.5) + 30], [lerp(bead[0], to[0], 0.7), lerp(bead[1], to[1], 0.8) + 18], to], 'ld2');
            Cel.piece(g, { shape: Cel.ellipse(bead[0], bead[1], 3.3, 4.5, 0.6, 10), fill: C.shell, seed: 'ldb', line: { w: Cel.FINE } });
        }

        // ---------------------------------------------------------------- her arms
        // Hand3's poses. On her ears and over her head, the cup's grip (cast/rikuarms.js's): the
        // palm flat on the shell's back, the knuckles at its rim, the fingers bent over the rim and
        // fanned along it, the thumb in along the cup's top and back. Held out, the cups lie in her
        // open hands, palms up under them, the fingers a little curled up round the cups' rims, the
        // thumbs up along their outer shells (they are small cups: a hand round one from outside
        // hides it, so she presents them, and he takes them by the band). Hanging: relaxed.
        const GRIP = { index: [58, 46, 22, 10], middle: [62, 48, 22, 1], ring: [64, 48, 22, -8], little: [66, 46, 20, -17], thumb: { out: 18, down: 58, nail: [0.2, 0.45, 0.87], bend: [22, 30] } };
        const OFFER = { index: [18, 26, 12, 7], middle: [20, 28, 12, 1], ring: [24, 30, 14, -5], little: [28, 32, 14, -11], thumb: { out: 34, down: -8, nail: [0, 0.6, 0.8], bend: [10, 14] } };
        const HANG = { index: [16, 22, 10, 4], middle: [18, 26, 12, 0], ring: [20, 28, 12, -3], little: [22, 30, 12, -8], thumb: { out: 30, down: 30, nail: [0, 0.75, 0.66], bend: [12, 14] } };
        const REACH = { index: [24, 30, 14, 4], middle: [26, 32, 16, 0], ring: [30, 34, 16, -4], little: [34, 36, 16, -9], thumb: { out: 28, down: 34, nail: [0.1, 0.7, 0.7], bend: [12, 16] } };
        // the point of the palm that lies on the cup (Hand3's own axes, metres at size 1)
        const PALM = [0.05, -0.002, -0.014];
        const vOf = (side, u, w) => (side === 'left' ? cross(w, u) : cross(u, w));
        const SIDE = { near: { S: SHO.near, side: 'left', out: LB, sg: 1 }, far: { S: SHO.far, side: 'right', out: mul(LB, -1), sg: -1 } };
        const wristFor = (side, at, u, w) => { const v = vOf(SIDE[side].side, u, w), K = ARM.size; return sub(at, add(add(mul(u, PALM[0] * K), mul(v, PALM[1] * K)), mul(w, PALM[2] * K))); };
        // the hand on a cup from outside: the back of the hand outwards; the fingers up over its rim
        // and a little forward while it is on her ear (up her temple, as the reference's: forward,
        // they would come over her cheek and her eye), level and forward once it is off her head
        function onCup(side, c, Q, k) {
            const w = unit(mul(c.n, -1)), lv = smooth(0.3, 0.62, k), u = sq(add(mul(FH, lerp(0.3, 1, lv)), mul(Q.d, lerp(0.9, 0.12, lv))), w);
            return { wrist: wristFor(side, add(c.C, mul(c.n, -CUP.back - 0.0008)), u, w), u, w, pose: GRIP };
        }
        // the cup in her open hand: the palm up under its rim, the fingers forward (towards him)
        function underCup(side, c) {
            const w = mul(UP, -1), u = sq(add(FH, mul(SIDE[side].out, 0.12)), w);
            return { wrist: wristFor(side, add(add(c.C, mul(UP, -c.rs - 0.004)), mul(c.n, -0.004)), u, w), u, w, pose: OFFER };
        }
        function hanging(side) {
            const Sd = SIDE[side];
            // (straight down at her side, as the drawing's arm hangs: the elbow all but straight)
            return { wrist: add(add(Sd.S, mul(UP, -0.488)), mul(FB, 0.012)), u: unit(add(mul(UP, -1), mul(FB, 0.06))), w: Sd.out, pose: HANG };
        }
        // the elbow's way (Hand3's swivel): hanging, down; the hands at her head, out to her sides
        // and down; held out at her chest, down at her sides and a little back
        const swivelOf = (side, W) => {
            const Sd = SIDE[side], h = ease((W[1] - Sd.S[1] + 0.02) / 0.16);
            // (raised to her ear, the near elbow goes forward: straight out to her side it would
            // stand out of the frame towards us. Above her head it goes out and up: forward, it
            // would come across her face)
            const up = side === 'near' ? add(add(mul(UP, -0.5), mul(Sd.out, 0.4)), mul(FB, 0.9)) : add(add(mul(UP, -0.55), mul(Sd.out, 0.85)), mul(FB, 0.05));
            const over = side === 'near' ? add(add(mul(UP, -0.2), mul(Sd.out, 0.95)), mul(FB, 0.1)) : up, h2 = ease((W[1] - Sd.S[1] - 0.16) / 0.12);
            return unit(lerp3(lerp3(add(add(mul(UP, -1), mul(Sd.out, 0.22)), mul(FB, -0.16)), up, h), over, h2));
        };
        function mixHand(A, B, u, arc = 0) {
            const e = ease(u);
            return { wrist: add(lerp3(A.wrist, B.wrist, e), mul(FB, arc * Math.sin(Math.PI * e))), u: nlerp(A.u, B.u, e), w: nlerp(A.w, B.w, e), pose: Hand3.blend(A.pose, B.pose, e) };
        }
        // both hands at k: up from hanging to the cups by .12 (up the outside of each shoulder,
        // never across her face, and the far one never through her head to the cup behind it), on
        // the cups to .62, turning under them by .8
        function handsAt(k, F, Q) {
            const out = {};
            for (const side of ['near', 'far']) {
                const Sd = SIDE[side], c = F[side];
                if (k >= 0.8) { out[side] = underCup(side, c); continue; }
                if (k >= 0.62) { out[side] = mixHand(onCup(side, c, Q, k), underCup(side, c), (k - 0.62) / 0.18); continue; }
                const on = onCup(side, c, Q, k);
                if (k >= 0.12) { out[side] = on; continue; }
                const mid = { wrist: add(add(Sd.S, mul(UP, side === 'near' ? -0.03 : -0.02)), add(mul(FB, side === 'near' ? 0.03 : 0), mul(Sd.out, side === 'near' ? 0.13 : 0.16))), u: unit(add(mul(UP, 0.9), mul(FB, 0.25))), w: Sd.out, pose: REACH };
                out[side] = k < 0.06 ? mixHand(hanging(side), mid, k / 0.06, 0.03) : mixHand(mid, on, (k - 0.06) / 0.06, 0);
            }
            return out;
        }
        // the puffed sleeve round the top of a raised arm: from the armhole (fixed to her body) out
        // along the upper arm, gathered into the white cuff (ARM.hem down the arm)
        function sleeveOf(side, E) {
            const Sd = SIDE[side], S = Sd.S, ua = unit(sub(E, S));
            const hb = sq(Math.abs(dot(ua, FB)) < 0.85 ? FB : UP, ua), hc = cross(ua, hb);
            const ringAt = (c, r, rb = r) => Array.from({ length: 28 }, (_, i) => { const t = (i / 28) * TAU; return add(c, add(mul(hb, rb * Math.cos(t)), mul(hc, r * Math.sin(t)))); });
            const holeC = add(add(S, mul(UP, 0.006)), mul(Sd.out, -0.008));
            const hole = Array.from({ length: 28 }, (_, i) => { const t = (i / 28) * TAU; return add(holeC, add(mul(UP, 0.048 * Math.cos(t)), mul(FB, 0.042 * Math.sin(t)))); });
            const puff = ringAt(add(S, mul(ua, 0.045)), 0.05, 0.047), hemC = add(S, mul(ua, ARM.hem)), hem = ringAt(hemC, 0.037), cuff = ringAt(add(hemC, mul(ua, 0.012)), 0.036);
            return { ua, hb, hc, hole, puff, hem, cuff, hemC, box: { c: add(S, mul(ua, (ARM.hem + 0.006) / 2)), ax: [ua, hb, hc], h: [(ARM.hem + 0.016) / 2, 0.034, 0.034] } };
        }
        function drawSleeve(g, side, SL, D, L) {
            const toCam = unit(mul(SL.hemC, -1)), opens = dot(SL.ua, toCam) > 0.1;
            const body = hull([...SL.hole.map(U2), ...SL.puff.map(U2), ...SL.hem.map(U2)]), band = hull([...SL.hem.map(U2), ...SL.cuff.map(U2)]);
            // the shade: the underside of the puff (below the line from the armhole to the cuff)
            const a = U2(SL.hole[0]), b = U2(SL.hemC), under = U2(add(SL.hemC, mul(UP, -0.05)));
            const dx = b[0] - a[0], dy = b[1] - a[1], dl = Math.hypot(dx, dy) || 1, nx = -dy / dl, ny = dx / dl, sg = (under[0] - b[0]) * nx + (under[1] - b[1]) * ny > 0 ? 1 : -1;
            const sh = [[a[0] - dx + nx * sg * 4, a[1] - dy + ny * sg * 4, 1], [b[0] + dx + nx * sg * 4, b[1] + dy + ny * sg * 4, 1], [b[0] + dx + nx * sg * 200, b[1] + dy + ny * sg * 200, 1], [a[0] - dx + nx * sg * 200, a[1] - dy + ny * sg * 200, 1]];
            Cel.piece(g, { shape: body, fill: D.dress, shade: [[sh, D.dressShade]], seed: 'sl' + side });
            if (L.mid) {
                // the gathers: short lines from the armhole and up from the cuff
                const H2 = SL.hem.map(U2), P2 = SL.puff.map(U2);
                for (let i = 0; i < 28; i += 4) {
                    const p = SL.hem[i];
                    if (dot(sub(p, SL.hemC), toCam) < 0.004) continue;
                    const q = H2[i], r = P2[(i + 1) % 28];
                    Cel.line(g, [q, [lerp(q[0], r[0], 0.45), lerp(q[1], r[1], 0.45)]], { w: Cel.FINE, seed: 'sg' + side + i, taper: [0.1, 0.6], tip: 0.3 });
                }
            }
            if (opens) Cel.piece(g, { shape: SL.cuff.map(U2), fill: D.dressShade, seed: 'si' + side, line: { w: Cel.FINE } });
            Cel.piece(g, { shape: band, fill: D.collar, shade: [[[...SL.cuff.map(U2)].map((p) => [p[0], p[1] + 1.2]), D.collarShade]], seed: 'cb' + side, line: { w: Cel.FINE } });
        }

        // ---------------------------------------------------------------- the lights
        // her paints (cast/akane.js's) relit: 'night' as the pier's lamp lights her where she
        // crouches in the shot before (Journey.light at its mark), 'dawn' as the town's first light
        // lights her on the ground (Town.light, 'twoDawn', at her mark); her skin keeps its warmth
        // (skinKept). Without the sets, the paints as they are.
        function lightOf(name, t) {
            let L = null;
            if (name === 'night' && typeof Journey !== 'undefined' && Journey.light && Journey.MARKS?.pierClose) {
                const m = Journey.MARKS.pierClose.akane ?? [0.3, 5.3];
                L = Journey.light('pierClose', m[0], m[1], 0, t);
            } else if (name === 'dawn' && typeof Town !== 'undefined' && Town.light && Town.VIEWS?.twoDawn) {
                const m = Town.VIEWS.twoDawn.marks.akane;   // ([x, z, y]: y the ground under her)
                L = Town.light('twoDawn', m[0], m[2] ?? 0, m[1], t, { dawn: 1 });
            }
            if (!L) return (hex) => hex;
            const K = skinKept(L);
            return (hex, k = 0.35) => (typeof hex === 'string' && hex[0] === '#' ? hex2(K(hex, k)) : hex);
        }

        // ---------------------------------------------------------------- what is behind her
        // 'night': the sky over the sea from the pier, the camera low and tipped up so the sky
        // stands behind her head: the night dome (sets/sky.js) with the aurora's curtains in it
        // (SkyEv.aurora), the sea's black water under the horizon. 'dawn': the wide's own place,
        // the ground at first light (Town 'twoDawn', where the two of them stand), seen through a
        // longer lens from the same side: the set painted into a scratch canvas, the point above
        // her mark at her head's height put where her head is, magnified and out of focus (as
        // segments/verse2.js's close-ups keep the wide behind the figure); a sky of that hour if
        // the town is not there.
        const VIEW = { night: { name: 'akaneMusic', yaw: 196, f: 1250, cy: 760 }, dawn: { name: 'akaneGive', yaw: -18, f: 1700, cy: 880 } };
        let SOFT = null;
        function soft(g, env, paint, from, to, s, px) {
            const k = env.k ?? 1, Wc = Math.round(1440 * k), Hc = Math.round(1080 * k);
            if (!SOFT) SOFT = document.createElement('canvas');
            if (SOFT.width !== Wc || SOFT.height !== Hc) { SOFT.width = Wc; SOFT.height = Hc; }
            const sg = SOFT.getContext('2d');
            sg.setTransform(1, 0, 0, 1, 0, 0);
            sg.clearRect(0, 0, Wc, Hc);
            sg.setTransform(k, 0, 0, k, 0, 0);
            paint(sg);
            const sx = clamp(from[0], to[0] / s, 1440 - (1440 - to[0]) / s), sy = clamp(from[1], to[1] / s, 1080 - (1080 - to[1]) / s);
            g.save();
            g.filter = `blur(${(px * k).toFixed(1)}px)`;
            g.translate(to[0], to[1]);
            g.scale(s, s);
            g.translate(-sx, -sy);
            g.drawImage(SOFT, 0, 0, 1440, 1080);
            g.restore();
        }
        function backOf(g, env, t, o) {
            if (typeof o.back === 'function') return o.back(g);
            if (o.back === 'night') {
                // the sky behind her a little out of focus (a long lens on a close-up), the aurora in
                // it held back to a glow behind her head (she is the shot, not the sky), the sea
                // under the horizon dark blue with the curtains broken in it
                const v = VIEW.night, S = typeof SkyEv !== 'undefined' ? SkyEv : null;
                soft(g, env, (sg) => {
                    if (typeof Sky !== 'undefined' && Sky.night) {
                        Sky.night(sg, env, v, t, { round: false, between: (gg) => { if (S && S.aurora) S.aurora(gg, env, v, t, 1, { cut: false, a: 0.55, glow: 0.6 }); } });
                    } else { sg.fillStyle = '#1d2140'; sg.fillRect(0, 0, 1440, 1080); }
                    const gr = sg.createLinearGradient(0, v.cy, 0, 1080);
                    gr.addColorStop(0, '#34355a'); gr.addColorStop(0.25, '#23243f'); gr.addColorStop(1, '#1a1b31');
                    sg.fillStyle = gr;
                    sg.fillRect(-10, v.cy, 1460, 1080 - v.cy + 10);
                    if (S && S.auroraRefl) { sg.save(); sg.globalAlpha = 0.5; S.auroraRefl(sg, env, Object.assign(() => [0, 0, 1], { view: v }), t, 1, [0, v.cy, 1440, 1080 - v.cy]); sg.restore(); }
                }, [720, 540], [720, 540], 1, 3.5);
                return;
            }
            if (o.back === 'dawn') {
                if (typeof Town !== 'undefined' && Town.VIEWS?.twoDawn && Town.back && Town.cam) {
                    const S = typeof SkyEv !== 'undefined' ? SkyEv : null, ev = { cloud: { k: 1, glow: 1, to: 0 }, beam: 0, aurora: 0, hour: 'dawn', t: Cel.twos(t) };
                    const m = Town.VIEWS.twoDawn.marks.akane, c = Town.cam('twoDawn'), q = c.pt([m[0], (m[2] ?? 0) + 1.42, m[1]]);
                    soft(g, env, (sg) => Town.back(sg, env, 'twoDawn', t, S && S.sky ? S.sky(env, 'twoDawn', t, ev, { dawn: 1, events: ev }) : { dawn: 1 }), q, o.at, 2.6, 9);
                    return;
                }
                const v = VIEW.dawn;
                if (typeof Sky !== 'undefined' && Sky.dawn) Sky.dawn(g, env, v, t, {});
                else { g.fillStyle = '#a99aa6'; g.fillRect(0, 0, 1440, 1080); }
            }
        }

        // ---------------------------------------------------------------- his shoulder
        // From behind his right shoulder at the frame's left edge (two: true): the olive T-shirt
        // over the shoulder and the top of his arm, the ribbed collar's edge, his nape's hair. Out
        // of the frame's left edge; out of focus it is not: the period drew a foreground figure
        // in line like the rest.
        const SHOULDER = { at: [-40, 1080], top: [172, 740] };
        function hisShoulder(g, lit) {
            const C0 = { shirt: '#86a766', shirtShade: '#6c8e50', rib: '#75965b', hair: '#16161d', hairDark: '#0b0b10', skin: '#f2d3c4', skinShade: '#dcb2a2', ...(typeof Riku !== 'undefined' && Riku.C ? Riku.C : {}) };
            const shirt = lit(C0.shirt), shade = lit(C0.shirtShade, -0.3), rib = lit(C0.rib), hair = lit(C0.hair, 0.2), skin = lit(C0.skin);
            // (nearer the lens than she is, a little larger than her: the back of his head about 330 px
            // tall to her 300, cut by the frame's edge.) His neck and nape, his right ear, the hair
            // over them (a round skull, the crown's tufts, the nape in points), then the shoulder's
            // round in front of all of it and the T-shirt's ribbed collar
            const skSh = lit(C0.skinShade, -0.2);
            Cel.piece(g, { shape: [[-60, 600, 1], [60, 608], [130, 618], [156, 672], [166, 770, 1], [-60, 770, 1]], fill: skin, seed: 'rkn', shade: [[[[-60, 600], [60, 608], [130, 618], [150, 650], [90, 662], [20, 652], [-60, 660]], skSh], [[[132, 640], [156, 672], [166, 770], [140, 770]], skSh]] });
            Cel.piece(g, { shape: [[158, 488, 1], [176, 478], [190, 500], [187, 538], [172, 566], [156, 562, 1]], fill: skin, seed: 'rke', shade: [[[[158, 520], [176, 512], [182, 540], [170, 562], [156, 562]], skSh]] });
            Cel.line(g, [[168, 496], [178, 512], [174, 540]], { w: Cel.FINE, seed: 'rke1', taper: [0.3, 0.5] });
            const HAIR = [[-60, 332, 1], [-4, 318], [48, 320], [78, 298, 1], [90, 326], [122, 346], [152, 334, 1], [148, 372], [166, 420], [172, 470], [166, 528], [160, 572], [148, 604], [138, 640, 1], [122, 612], [104, 652, 1], [86, 618], [66, 656, 1], [48, 620], [26, 650, 1], [8, 618], [-60, 632, 1]];
            Cel.piece(g, { shape: HAIR, fill: hair, seed: 'rkh', shade: [[[[96, 330], [122, 346], [148, 372], [166, 420], [172, 470], [166, 528], [160, 572], [148, 604], [138, 640], [122, 612], [104, 652], [86, 618], [110, 540], [120, 440]], lit(C0.hairDark, -0.2)]] });
            // a few strands in the light, combed down the back of the head
            [[[20, 350], [30, 420], [26, 500]], [[60, 340], [76, 420], [80, 520]], [[-30, 360], [-24, 440], [-30, 540]]].forEach((l, i) => Cel.line(g, l, { w: Cel.FINE, color: lit(C0.hairLight ?? '#3a3a4a', 0.2), seed: 'rkst' + i, taper: [0.3, 0.6], tip: 0.2 }));
            Cel.piece(g, { shape: [[-60, 776, 1], [70, 740], [180, 748], [270, 792], [330, 870], [362, 980], [372, 1090, 1], [-60, 1090, 1]], fill: shirt, seed: 'rks', shade: [[[[-60, 796], [90, 776], [200, 832], [290, 940], [330, 1090], [-60, 1090]], shade]] });
            Cel.piece(g, { shape: [[-60, 766, 1], [70, 730], [172, 736, 1], [166, 752], [72, 748], [-60, 784, 1]], fill: rib, seed: 'rkr', line: { w: Cel.FINE } });
            Cel.line(g, [[252, 814], [290, 880], [306, 950]], { w: Cel.FINE, seed: 'rkf', taper: [0.2, 0.6], tip: 0.2 });
        }

        // ---------------------------------------------------------------- the shot
        const LAYOUT = { one: [880, 415, 1.75], two: [935, 470, 1.42] };
        function lockLift(b) {
            // a lock flung up on every beat, falling back over it, in drawings on twos
            if (b == null || b < 0) return null;
            const i = Math.floor(b + 1e-6), u = b - i, k = Math.exp(-2.6 * u) * (1 - Math.exp(-40 * (u + 0.04)));
            return { which: ['near', 'far', 'near', 'tuft'][i % 4], k, i, u };
        }
        function face(g, env, t, o = {}) {
            const tw = Cel.twos(t), two = !!o.two, [X, Y, SC] = two ? LAYOUT.two : LAYOUT.one;
            const give = clamp(o.giveBack ?? 0), worn = clamp(o.phones ?? (o.giveBack != null ? 1 - give : 1));
            backOf(g, env, t, { ...o, at: [X, Y] });
            const lit = lightOf(o.light ?? 'night', t);
            // ---- her paints, relit for the hour
            const C0 = Akane.C, keep = { ...C0 };
            const PC = phPaints(), PL = {};
            for (const n of Object.keys(PH0)) PL[n] = lit(PC[n] ?? PH0[n], /Shade|Pore/.test(n) ? -0.2 : 0.35);
            PL.hair = lit(C0.hair); PL.hairLight = lit(C0.hairLight);
            const DL = { dress: lit(C0.dress), dressShade: lit(C0.dressShade, -0.2), collar: lit(C0.collar), collarShade: lit(C0.collarShade, -0.2) };
            // ---- the headphones: on her (worn), or on their way off (the give-back)
            const Q = o.giveBack != null ? phonesAt(give) : phonesAt(0), F = cupsOf(Q), band = bandOf(Q, F);
            const arms = o.giveBack != null;
            const H = arms ? handsAt(give, F, Q) : null;
            const zl = 1 / Cel.local(g, 1);
            // ---- her face: the eyes wide on the first note, the rings, the hair on the beat
            const wide = clamp(o.wide ?? 0), rg = o.rings, beat = lockLift(o.lockBeat);
            const st = {
                open: lerp(o.light === 'dawn' ? 0.6 : 0.56, 1, wide), wide: wide * 0.8, look: two ? [-4, 0.5] : [lerp(-1.5, -2.5, wide), lerp(0, -1.5, wide)], lightT: t,
                brow: [0, -5.5 * wide], mouth: wide > 0.5 ? 'open' : 'soft',
                hair: { amt: (o.lockBeat != null ? 3 : 1.5) * Math.sin(tw * 1.7), phase: tw * 1.4, lift: o.lockBeat != null ? 4 * (beat ? beat.k : 0) : 0 },
            };
            if (rg != null && rg > 0 && rg < 1) {
                // the rings: they come up from the pupil, run out once through the iris and go
                st.rings = Math.min(1, Math.sin(Math.PI * rg) * 1.6);
                st.ringT = rg * 2.6;
            }
            if (beat) {
                const L0 = { near: { amt: 12 * beat.k, phase: tw * 1.4 + 0.6, lift: 120 * beat.k }, far: { amt: -10 * beat.k, phase: tw * 1.4, lift: 90 * beat.k }, tuft: { amt: 6 * beat.k, phase: tw * 2, lift: 28 * beat.k } };
                st.locks = { [beat.which]: L0[beat.which] };
            }
            const SL = {}, A3 = {};
            if (arms) {
                st.noArms = { near: true, far: true };
                for (const side of ['near', 'far']) {
                    const h = H[side];
                    A3[side] = Hand3.place({ shoulder: SIDE[side].S, wrist: h.wrist, u: h.u, w: h.w, pose: h.pose, side: SIDE[side].side, upper: ARM.upper, fore: ARM.fore, size: ARM.size, swivel: swivelOf(side, h.wrist) });
                    SL[side] = sleeveOf(side, A3[side].elbow);
                }
            }
            const cam = { eye: [0, 0, 0], f: F_U * SC, cx: X, cy: Y };
            const skinP = { fill: lit(C0.skin), shade: lit(C0.skinShade, -0.2), nail: lit(C0.nail), ink: Cel.INK };
            const L = { z: zl * SC, mid: zl * SC >= 0.8, fine: zl * SC >= 1.5 };
            const cupBox = (c) => ({ c: add(c.C, mul(c.n, -0.005)), ax: [c.n, c.a, c.b], h: [0.0065, c.rs, c.rs] });
            // (Hand3 draws in the frame's units: called from inside the drawing's, it is undone)
            const drawArm = (gg, side, behind) => {
                gg.save();
                gg.scale(1 / SC, 1 / SC);
                gg.translate(-X, -Y);
                Hand3.draw(gg, { ...A3[side], bare: Math.max(0.02, len(sub(SL[side].hemC, A3[side].elbow)) + 0.01) }, cam, { ...skinP, seed: 'ag' + side, light: unit([-0.6, 0.6, -0.5]), shadeAt: 0.2, behind });
                gg.restore();
            };
            // Her layers. Worn (and up to the top of her head) the far cup is behind her head: drawn
            // after her body, before her face and hair. From there on it is in front of her, as the
            // near one always is. Each raised arm's puffed sleeve takes the place of the drawing's
            // (the far one before the dress, the near one before her neck and the lock on her near
            // shoulder); the arms themselves are drawn over all of her, going behind her chest, her
            // head and the cups where those are in front of them.
            const farFront = give >= 0.46, lead = { to: two ? [-50, 560] : [-60, 470], sw: Math.sin(tw * 2.1) };
            st.over = {
                far: arms ? (gg) => drawSleeve(gg, 'far', SL.far, DL, L) : null,
                near: arms ? (gg) => drawSleeve(gg, 'near', SL.near, DL, L) : null,
                back: (gg) => { if (!farFront) leads(gg, PL, F, lead.to, lead.sw, 'far'); },
                // (and while the far cup is behind her head, the far arm too: its hand at her far ear
                // is behind her face and her hair, which cover it where they are in front of it)
                // (behind her head it goes behind all of her head and hair: a box as big as the hair's
                // round, or a fringe's gap shows the forearm through it)
                body: (gg) => { if (!farFront) { cup3(gg, F.far, PL, L, 'pf'); if (arms) drawArm(gg, 'far', [TORSO, { ...HEAD, h: [0.098, 0.115, 0.104] }, SL.far.box, cupBox(F.far)]); } },
            };
            try {
                for (const n of Object.keys(C0)) C0[n] = lit(C0[n], /Shade|Dark|strand|pupil|ring/.test(n) ? -0.2 : 0.35);
                Akane.close(g, X, Y, SC, st);
                g.save();
                g.translate(X, Y);
                g.scale(SC, SC);
                // the band: what of it is seen, over her hair; the locks it presses down
                const bw = 4.6;
                band.runs.forEach((r, i) => { if (r.front && r.pts.length > 1) bandStrip(g, PL, L, r.pts, 'bd' + i, { w: bw, notches: i === 0 ? 6 : 0, slider: 0.5 }); });
                const r0 = band.runs[0];
                if (r0 && r0.front) pressed(g, PL, L, r0.pts, bw, ease((worn - 0.6) / 0.4));
                // the far cup in front of her once it is, the far arm, the leads, the near cup, the
                // near arm: back to front
                if (farFront) { leads(g, PL, F, lead.to, lead.sw, 'far'); cup3(g, F.far, PL, L, 'pf'); }
                if (arms && farFront) drawArm(g, 'far', [TORSO, HEAD, SL.far.box, cupBox(F.far)]);
                leads(g, PL, F, lead.to, lead.sw, 'near');
                cup3(g, F.near, PL, L, 'pn');
                if (arms) drawArm(g, 'near', [HEAD, SL.near.box, cupBox(F.near)]);
                g.restore();
                if (two && o.two !== 'room') hisShoulder(g, lit);
            } finally { Object.assign(C0, keep); }
            const ap = U2(band.apex);
            return { open: st.open, give: [X + SC * ap[0], Y + SC * ap[1]] };
        }
        /**
         * AkaneFig.GIVE(t, k): where the headphones are on the frame at the give-back's k (the shot
         * as solo.js frames it, two: true): { x, y } the band's middle (where his hand takes them),
         * s the frame's pixels a metre there, near / far the cups' middles, band the band's points.
         */
        function GIVE(t, k) {
            const [X, Y, SC] = LAYOUT.two, Q = phonesAt(clamp(k)), F = cupsOf(Q), B = bandOf(Q, F);
            const S = (p) => { const q = U2(p); return [X + SC * q[0], Y + SC * q[1]]; };
            const ap = S(B.apex);
            return { x: ap[0], y: ap[1], s: (F_U * SC) / B.apex[2], near: S(F.near.C), far: S(F.far.C), band: B.pts.map(S), shoulder: SHOULDER };
        }
        const FACE = { beam: { light: 'beam' }, night: { light: 'night', back: 'night', at: LAYOUT.one }, dawn: { light: 'dawn', back: 'dawn', at: LAYOUT.two } };
        return { face, GIVE, FACE, phonesAt, cupsOf, bandOf, U2, W3, HC, HAIR, SHO, LAYOUT, back: backOf, lightOf };
    })();
    // ------------------------------------------------------------------ 'mat': she kneels for the walkman
    // Chorus 1, bar 76 (125.17–126.83 s; o.kneel 0…1 over the bar, on twos: a drawing every 0.05).
    // The camera is low (0.4 m) in the store's open doorway looking up the road: she comes out of
    // the doors past it, her back to us, and kneels for the walkman on the mat. All of her is the
    // figure posed (o.pose: the legs' joints, the upper body's lean, side bend and turn, the skirt
    // swung by the legs or draped over them, the hair's free part hanging as she leans, the arms
    // built by Hand3 to her hands), so every drawing is her at the bar of her standing figures. She
    // kneels 25 cm to the walkman's right and 20 cm nearer us (MAT.from) and picks it up with her
    // left hand, the nearer one, seen past her side. The drawings (k):
    //   0 … .15       the walk out of the doors, in quick short steps (she hurries after him):
    //                 contact (right heel down), passing (the left foot lifted, swinging
    //                 through), contact (left heel down), passing (the right foot through); the
    //                 skirt swings with the legs, the arms against them, the hair's ends bounce
    //   .2            stopping, the right foot down beside the left
    //   .25           going down: squatting on her toes, leaning over her knees, the skirt falling
    //   .3            knelt on her heels, the skirt half tucked under her and spread on the mat
    //                 at her sides (the draped skirt: the cloth falls from the waist over her
    //                 seat, thighs and knees and runs out on the mat); looking down at it
    //   .35           leaning to it, bowed far over to her left (her hair parts down her back and
    //                 falls past her shoulders, the soles of her sandals show under her seat),
    //                 her left hand open over it; the skirt stops short of the walkman
    //   .4            the hand on it, the fingers closed over its far edge
    //   .45           lifting it (MAT.gone: the set's lying walkman goes; hers is in her hand,
    //                 where MAT.held(t) says, for the set to run the lead to the headphones)
    //   .5            upright on her heels, holding it at her left side, looking at it
    //   .6 · .7       the look up the road after him: her upper body comes up out of the bow and
    //                 turns to her right, her head tilts back, the hair swings (she stays on her
    //                 heels: risen on her knees her head would leave the top of the frame)
    //   .8 → 1        held there, the hair settling on twos
    //
    // Her left hand, by the hands skill. The view, from the body: she kneels facing up the road
    // (psi 0.2) with the walkman 29 cm to her left and 13 cm forward of her hips; the camera is
    // 1.1 m behind her and 0.4 m up. So it sees her left arm from behind and outside: the upper
    // arm out of the puffed sleeve going down and forward past her side, the elbow out and back,
    // the forearm going away from us down to the mat, the BACK of the hand with its knuckles, and
    // the fingers going over the walkman's far long edge and down out of sight behind it.
    // Handedness: a left hand, palm down on the walkman's face, the fingers along its U (to our
    // left and away): its thumb is towards D (away and to our right, the walkman's bottom end),
    // behind the hand from here (only its tip may show past the far end). Reference: no photograph
    // of a left hand picking a small box up off a floor, seen from behind and above, was found, so
    // (hands skill, step 4b) the hand is built as a body (cast/hand3.js) and seen from the shot's
    // own camera, in Hand3's 'drag' grip, the grip of picking a flat box up off a floor: the palm
    // on its top, the four fingers over its far edge and down its side, the thumb along its end.
    // The walkman it takes is the set's own (Crossing.matState, the frame the set draws it with),
    // so the hand lands on it exactly; from MAT.gone the hand carries it, the grip unchanged.
    const MAT = { from: [0.25, -0.2], psi: 0.2, light: [0.1, 0.55, -0.83] };
    MAT.gone = typeof Song !== 'undefined' ? Song.B(76) + 0.44 * (Song.B(77) - Song.B(76)) : Infinity;
    // a leg from angles: the hip joint's place, the thigh forward of straight down, the knee's
    // bend, the foot's pitch (toes up +), in degrees
    const legAng = (sd, H, th, kn, be) => {
        const a = th * DEG, b = (th - kn) * DEG, p = be * DEG, o2 = sd * 0.16;
        const K = add([sd * 0.066, H[1], H[2]], [0, -0.39 * Math.cos(a), 0.39 * Math.sin(a)]), A = add([sd * 0.07, K[1], K[2]], [0, -0.378 * Math.cos(b), 0.378 * Math.sin(b)]);
        return { hip: H, knee: K, ankle: A, toe: [Math.sin(o2) * Math.cos(p), Math.sin(p), Math.cos(o2) * Math.cos(p)], top: [-Math.sin(o2) * Math.sin(p), Math.cos(p), -Math.cos(o2) * Math.sin(p)] };
    };
    // the floor points of a posed foot: the heel's, the ball's, the toes' (her metres)
    const footOn = (Lg) => {
        const be = Math.asin(clamp(Lg.toe[1], -1, 1)), rel = (y, z) => [Lg.ankle[0], Lg.ankle[1] + y * Math.cos(be) + z * Math.sin(be), Lg.ankle[2] - y * Math.sin(be) + z * Math.cos(be)];
        return { heel: rel(-0.072, -0.035), ball: rel(-0.072, 0.13), toe: rel(-0.062, 0.186) };
    };
    // both legs from their angles, the pelvis' height set so that the stance foot is on the
    // floor; both: the other foot pitched so that its toes are on it too (the heel up)
    const lowOf = (Lg) => { const f = footOn(Lg); return Math.min(f.heel[1], f.ball[1], f.toe[1]); };
    const walkLegs = (R, Lf, stance, both = false) => {
        const mk = (hy, r = R, l = Lf) => [legAng(1, [0.085, hy, 0], ...r), legAng(-1, [-0.085, hy, 0], ...l)];
        const si = stance === 'R' ? 0 : 1, hy = 0.84 - lowOf(mk(0.84)[si]);
        let r = R, l = Lf;
        if (both) {
            const q0 = si ? R : Lf;
            let lo = -80, hi = 30;
            for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2, q = [q0[0], q0[1], m], L2 = si ? mk(hy, q, Lf)[0] : mk(hy, R, q)[1]; if (lowOf(L2) < 0) lo = m; else hi = m; }
            if (si) r = [R[0], R[1], hi]; else l = [Lf[0], Lf[1], hi];
        }
        return { hy, legs: mk(hy, r, l) };
    };
    // an arm hanging and swinging (a forward, rad) from the shoulder: the wrist's place from it,
    // the hand easy, the palm to the thigh, the back of the hand out and a little back
    const hangArm = (sd, a, bend = 0.22) => {
        const E = [sd * 0.016, -0.265 * Math.cos(a), 0.265 * Math.sin(a)], W = add(E, [sd * 0.008, -0.232 * Math.cos(a + bend), 0.232 * Math.sin(a + bend)]);
        return { Wrel: W, hand: { u: unit(add(sub(W, E), [0, 0, 0.05])), w: [sd, 0, -0.3], pose: 'open', swivel: [sd * 0.3, -0.3, -1] } };
    };
    // seiza: knelt on her heels, the shins on the mat, the feet's tops on it and their soles up,
    // the toes in a little
    const SEIZA = (sd, hy = 0.22, hz = 0) => ({ hip: [sd * 0.085, hy, hz], knee: [sd * 0.07, 0.055, 0.36], ankle: [sd * 0.072, 0.078, -0.02], toe: unit([-sd * 0.1, -0.2, -0.97]), top: unit([0, -0.98, 0.2]) });
    const SQUAT = (sd) => ({ hip: [sd * 0.085, 0.36, -0.02], knee: [sd * 0.08, 0.32, 0.36], ankle: [sd * 0.075, 0.14, 0.03], toe: [Math.sin(sd * 0.12) * Math.cos(-28 * DEG), Math.sin(-28 * DEG), Math.cos(sd * 0.12) * Math.cos(-28 * DEG)], top: [0, Math.cos(28 * DEG), Math.sin(28 * DEG)] });
    const HANDS_LAP = [{ W: [0.1, 0.29, 0.2], hand: { u: [0.05, -0.35, 1], w: [0.15, 1, 0.3], pose: 'flat', swivel: [0.5, -0.2, -1] } }, { W: [-0.1, 0.29, 0.2], hand: { u: [-0.05, -0.35, 1], w: [-0.15, 1, 0.3], pose: 'flat', swivel: [-0.5, -0.2, -1] } }];
    // the drawings: k at which each starts, its pose (o.pose and the head's), where the left
    // hand is (hold: on the walkman, its grip 0 open … 1 closed; lift: the walkman carried)
    const MK = (() => {
        // quick short steps (she hurries out after him): 20 cm a step, a step every three drawings
        const W1 = walkLegs([12, 3, 10], [-9, 22, -20], 'R', true), W2 = walkLegs([-1, 5, 0], [13, 52, -14], 'R'), W3 = walkLegs([-9, 22, -20], [12, 3, 10], 'L', true), W4 = walkLegs([13, 52, -14], [-1, 5, 0], 'L'), W5 = walkLegs([4, 10, 0], [4, 10, 0], 'L');
        const walk = (W, tw, aR, aL, sw, dr) => ({ pose: { drop: 0.84 - W.hy, lean: 0.05, twist: tw, legs: W.legs, skirt: { swing: sw }, arms: [hangArm(1, aR), hangArm(-1, aL)] }, bow: 0.12, yaw: 0, draught: dr, W });
        const list = [
            [0, walk(W1, 0.06, -0.2, 0.18, [0, -0.02], 0.7)],
            [0.05, walk(W2, 0.0, -0.02, 0.02, [0.004, -0.03], 0.9)],
            [0.1, walk(W3, -0.06, 0.18, -0.2, [0, -0.02], 0.7)],
            [0.15, walk(W4, 0.0, 0.02, -0.02, [-0.004, -0.03], 0.9)],
            [0.2, walk(W5, 0.0, 0.04, 0.04, [0, 0.025], 0.5)],
            [0.25, { pose: { part: 0, drop: 0.84 - 0.36, dz: -0.02, lean: 0.62, side: 0.04, legs: [SQUAT(1), SQUAT(-1)], skirt: { drape: 1, tuck: 0, floor: 0.04 }, arms: [{ W: [0.1, 0.34, 0.36], hand: { u: [0.1, -0.6, 1], w: [0.3, 1, 0.3], pose: 'open', swivel: [0.6, -0.3, -1] } }, { W: [-0.1, 0.34, 0.36], hand: { u: [-0.1, -0.6, 1], w: [-0.3, 1, 0.3], pose: 'open', swivel: [-0.6, -0.3, -1] } }] }, bow: 0.25, yaw: 0.1, draught: 0.8 }],
            [0.3, { pose: { drop: 0.62, lean: 0.22, side: 0.03, twist: -0.06, legs: [SEIZA(1), SEIZA(-1)], skirt: { drape: 1, tuck: 0.45 }, arms: HANDS_LAP }, bow: 0.48, yaw: 0.28, draught: 0.4 }],
            [0.35, { pose: { drop: 0.6, lean: 0.68, side: 0.36, twist: -0.27, legs: [SEIZA(1, 0.24), SEIZA(-1, 0.24)], skirt: { drape: 1, tuck: 0.45 }, arms: [HANDS_LAP[0], { hold: 0.2, lift: 0, over: 0.04 }] }, bow: 0.38, yaw: 0.3, draught: 0.3 }],
            [0.4, { pose: { drop: 0.6, lean: 0.75, side: 0.4, twist: -0.3, legs: [SEIZA(1, 0.24), SEIZA(-1, 0.24)], skirt: { drape: 1, tuck: 0.45 }, arms: [HANDS_LAP[0], { hold: 1, lift: 0, over: 0 }] }, bow: 0.36, yaw: 0.3, draught: 0.2 }],
            [0.45, { pose: { drop: 0.61, lean: 0.6, side: 0.3, twist: -0.25, legs: [SEIZA(1, 0.23), SEIZA(-1, 0.23)], skirt: { drape: 1, tuck: 0.45 }, arms: [HANDS_LAP[0], { hold: 1, lift: 1 }] }, bow: 0.38, yaw: 0.3, draught: 0.3 }],
            [0.5, { pose: { drop: 0.62, lean: 0.1, side: 0.02, twist: -0.1, legs: [SEIZA(1), SEIZA(-1)], skirt: { drape: 1, tuck: 0.45 }, arms: [HANDS_LAP[0], { hold: 1, lift: 2 }] }, bow: 0.5, yaw: 0.36, draught: 0.4 }],
            [0.6, { pose: { drop: 0.6, lean: 0.04, side: -0.03, twist: 0.22, legs: [SEIZA(1, 0.24), SEIZA(-1, 0.24)], skirt: { drape: 1, tuck: 0.45 }, arms: [{ ...HANDS_LAP[0], W: [0.12, 0.3, 0.2] }, { hold: 1, lift: 3 }] }, bow: -0.12, yaw: -0.3, draught: 1.1, lash: true }],
            [0.7, { pose: { drop: 0.59, lean: -0.07, side: -0.05, twist: 0.34, legs: [SEIZA(1, 0.25), SEIZA(-1, 0.25)], skirt: { drape: 1, tuck: 0.45 }, arms: [{ ...HANDS_LAP[0], W: [0.13, 0.31, 0.21] }, { hold: 1, lift: 4 }] }, bow: -0.38, yaw: -0.42, draught: 1.3, lash: true }],
            [0.8, { pose: { drop: 0.59, lean: -0.07, side: -0.05, twist: 0.34, legs: [SEIZA(1, 0.25), SEIZA(-1, 0.25)], skirt: { drape: 1, tuck: 0.45 }, arms: [{ ...HANDS_LAP[0], W: [0.13, 0.31, 0.21] }, { hold: 1, lift: 4 }] }, bow: -0.38, yaw: -0.42, draught: 0.7, lash: true }],
        ];
        // the walk's places (along her heading, m behind the knelt spot): each stance foot stays
        // where it was put down (the right heel from contact to passing, its ball to the next
        // contact, then the left heel)
        const zAt = (W, sd, pt) => footOn(W.legs[sd > 0 ? 0 : 1])[pt][2];
        const o5 = -0.03, o4 = o5 + zAt(W5, -1, 'ball') - zAt(W4, -1, 'ball'), o3 = o4 + zAt(W4, -1, 'heel') - zAt(W3, -1, 'heel'), o2 = o3 + zAt(W3, 1, 'ball') - zAt(W2, 1, 'ball'), o1 = o2 + zAt(W2, 1, 'heel') - zAt(W1, 1, 'heel');
        [o1, o2, o3, o4, o5].forEach((d, i) => (list[i][1].back = d));
        return list;
    })();
    const matKey = (k) => { let i = 0; while (i < MK.length - 1 && k >= MK[i + 1][0] - 1e-6) i++; return i; };
    // where she kneels, her heading, and her own metres in the world
    const matSpot = (o = {}) => {
        const marks = typeof Crossing !== 'undefined' && Crossing.VIEWS?.mat?.marks, wm = o.walkmanAt ?? marks?.walkman ?? [-7.8, -204.55];
        const kp = [wm[0] + MAT.from[0], wm[1] + MAT.from[1]], psi = MAT.psi, c = Math.cos(psi), s = Math.sin(psi);
        const W = (p, back = 0) => [kp[0] + p[0] * c + (p[2] + back) * s, p[1], kp[1] - p[0] * s + (p[2] + back) * c];
        const own = (q) => { const ax = q[0] - kp[0], az = q[2] - kp[1]; return [ax * c - az * s, q[1], ax * s + az * c]; };
        return { kp, psi, W, own, dir: (d) => [d[0] * c + d[2] * s, d[1], -d[0] * s + d[2] * c], ownDir: (d) => [d[0] * c - d[2] * s, d[1], d[0] * s + d[2] * c] };
    };
    // the walkman as the set lays it on the mat (its frame: sets/crossing.js walkmanFrame)
    const wmFrame = (p, yaw) => {
        const SZ = typeof Walkman !== 'undefined' && Walkman.SIZE ? Walkman.SIZE : { w: 0.088, h: 0.112, d: 0.03 };
        const D = [Math.sin(yaw), 0, Math.cos(yaw)], U = [-Math.cos(yaw), 0, Math.sin(yaw)], N = [0, 1, 0], th = 0.1;
        const D2 = unit(add(mul(D, Math.cos(th)), mul(N, -Math.sin(th)))), N2 = cross(U, D2);
        const ctr = [p[0], p[1] + (SZ.h / 2) * Math.sin(th) + (SZ.d / 2) * Math.cos(th), p[2]];
        return { ctr, U, D: D2, N: N2, SZ };
    };
    const lying = () => {
        const st = typeof Crossing !== 'undefined' && Crossing.matState ? Crossing.matState(Song.B(76), { walkman: {} }) : null;
        const P0 = st?.wp ?? [-7.8, 0.036, -204.55];
        return wmFrame(P0, st?.wyaw ?? 0.55);
    };
    // a frame turned about its middle (by the turn R of directions) and put at ctr
    const frameTo = (F, ctr, R) => ({ ...F, ctr, U: R(F.U), D: R(F.D), N: R(F.N) });
    // where the walkman is in her hand: carried up from the mat (lift 1), held at her left side
    // (2), and as she rises (3, 4); her metres for the places
    const LIFT = [null, { up: 0.09, tilt: 0.25 }, { at: [-0.31, 0.46, 0.06], tilt: 0.6 }, { at: [-0.29, 0.42, 0.1], tilt: 0.55 }, { at: [-0.25, 0.42, 0.19], tilt: 0.55 }];
    function heldFrame(lift, S) {
        const F = lying();
        if (!lift) return F;
        const L1 = LIFT[lift], to = unit(S.dir([0.6, 0, -0.35]));   // (the way its face tips: towards her)
        const R = (d) => turnAbout(d, unit(cross([0, 1, 0], to)), L1.tilt);
        const ctr = L1.at ? S.W(L1.at) : add(F.ctr, [0, L1.up, 0]);
        return frameTo(F, ctr, R);
    }
    // the hand on it: the wrist, the way the fingers go and the way the back of the hand faces,
    // in the walkman's own axes (the 'drag' grip: the palm on its face, the knuckles at its far
    // long edge, the fingers over it)
    const GRIP = { wrist: [-0.071, 0.004, 0.021], u: [1, 0, -0.14], w: [0.14, 0, 1] };
    const inWm = (F, p) => add(F.ctr, add(add(mul(F.U, p[0] + F.SZ.w / 2), mul(F.D, p[1])), mul(F.N, p[2] + F.SZ.d / 2)));
    const dirWm = (F, d) => add(add(mul(F.U, d[0]), mul(F.D, d[1])), mul(F.N, d[2]));
    /** The walkman in her hand at t (its world frame { o, U, D, N, ctr }), from MAT.gone; else null. */
    MAT.held = (t, o = {}) => {
        if (typeof Song === 'undefined' || t < MAT.gone) return null;
        const B0 = Song.B(76), B1 = Song.B(77), k = clamp((Song.twos(t, B0) - B0) / (B1 - B0)), D = MK[matKey(k)][1];
        const A = D.pose.arms[1];
        if (!A || !A.lift) return null;
        const F = heldFrame(A.lift, matSpot(o));
        return { o: sub(sub(F.ctr, mul(F.D, F.SZ.h / 2)), mul(F.N, F.SZ.d / 2)), U: F.U, D: F.D, N: F.N, ctr: F.ctr };
    };
    // Her skin in the store's light out of the doors: as light as the set's light makes it, but
    // still skin (warm, cooled a little towards the light), not the lavender the night grade turns
    // a pale paint (the close-up's rule, beamCol); the same for the cream soles of her sandals
    const WARM = new Set(['skin', 'skinShade', 'nail', 'blush', 'mouth', 'sole', 'soleShade', 'soleEdge'].map((n) => P.C(HEX[n]).map(Math.round).join()));
    const skinKept = (L) => (col, k) => {
        const v = L(col, k), c = typeof col === 'string' ? P.C(col) : col;
        if (!Array.isArray(c) || !WARM.has(c.slice(0, 3).map(Math.round).join())) return v;
        const Y = (a) => 0.299 * a[0] + 0.587 * a[1] + 0.114 * a[2], s = Y(v) / Math.max(1, Y(c));
        return c.slice(0, 3).map((x, i) => x * s + (v[i] - x * s) * 0.18);
    };
    function matFig(g, cam, x, z, L, o) {
        const k = clamp(o.kneel ?? 0), D = MK[matKey(k)][1], S = matSpot(o);
        const C3 = o.camera ?? (typeof Crossing !== 'undefined' ? Crossing.cam('mat') : null);
        const pose = { ...D.pose, camera: C3, noBox: true, arms: D.pose.arms.map((A) => (A ? { ...A } : A)) };
        // (the skirt stops short of the walkman on the mat while her hand is on it)
        const A1 = D.pose.arms[1];
        if (A1 && A1.hold != null && (A1.lift ?? 0) <= 1 && pose.skirt) { const wc = S.own(lying().ctr); pose.skirt = { ...pose.skirt, clear: { c: [wc[0], wc[2]], r: 0.11 } }; }
        const at = S.W([0, 0, 0], D.back ?? 0);
        // the arms: wrists given from the shoulder (Wrel) are put on it; the left hand on the walkman
        const sho = (sd) => {
            const p = [sd * BUILD.sho, BUILD.shoY, -0.008], PIV0 = [0, 0.84, 0], PV1 = [pose.dx ?? 0, 0.84 - (pose.drop ?? 0), pose.dz ?? 0];
            const tw = pose.twist ?? 0, sdv = pose.side ?? 0, ln = pose.lean ?? 0, d = sub(p, PIV0);
            const x1 = d[0] * Math.cos(tw) + d[2] * Math.sin(tw), z1 = -d[0] * Math.sin(tw) + d[2] * Math.cos(tw), y1 = d[1];
            const x2 = x1 * Math.cos(sdv) - y1 * Math.sin(sdv), y2 = x1 * Math.sin(sdv) + y1 * Math.cos(sdv);
            return add(PV1, [x2, y2 * Math.cos(ln) - z1 * Math.sin(ln), y2 * Math.sin(ln) + z1 * Math.cos(ln)]);
        };
        // (the figure's own metres here are at `at`: the walk's places are along her heading)
        const own = (q) => { const c = Math.cos(S.psi), s = Math.sin(S.psi), ax = q[0] - at[0], az = q[2] - at[2]; return [ax * c - az * s, q[1], ax * s + az * c]; };
        pose.arms = pose.arms.map((A, i) => {
            if (!A) return A;
            const sd = i === 0 ? 1 : -1;
            if (A.Wrel) return { W: add(sho(sd), A.Wrel), hand: A.hand };
            if (A.hold == null) return A;
            // the left hand on the walkman: open over it, closing, carrying it
            const F = heldFrame(A.lift ?? 0, S), w0 = inWm(F, GRIP.wrist), back = dirWm(F, GRIP.w);
            const W = add(add(w0, mul(F.N, A.over ?? 0)), mul(F.U, -(A.over ?? 0) * 0.6));
            const pose3 = Hand3.blend(Hand3.POSES.open, Hand3.POSES.drag, A.hold);
            const box = { c: F.ctr, ax: [F.U, F.D, F.N], h: [F.SZ.w / 2, F.SZ.h / 2, F.SZ.d / 2] };
            const before = A.lift ? (gg) => drawWalkman(gg, C3, F, o.t ?? 0) : null;
            return { W: own(W), hand: { u: S.ownDir(dirWm(F, GRIP.u)), w: S.ownDir(back), pose: pose3, swivel: (A.lift ?? 0) >= 2 ? [-0.4, -1, -0.55] : [-0.9, 0.05, -0.45], behind: [box], before, few: true } };
        });
        return {
            ...figure(g, cam, at[0], at[2], skinKept(L), { t: o.t, psi: S.psi, pose, bow: D.bow, yaw: D.yaw, roll: D.roll ?? 0.02, draught: D.draught, light: MAT.light, lash: D.lash }, 'mat'),
            key: matKey(k), gone: MAT.gone,
        };
    }
    // the walkman in her hand: the set's drawing of it (cast/walkman.js), in the mat's light
    function drawWalkman(g, c, F, t) {
        if (typeof Walkman === 'undefined' || !Walkman.draw || !c) return;
        const L = (col, k) => (typeof Crossing !== 'undefined' && Crossing.under ? Crossing.under('mat', col, F.ctr[0], F.ctr[2], t, k, 0.4) : P.C(col));
        const o = sub(sub(F.ctr, mul(F.D, F.SZ.h / 2)), mul(F.N, F.SZ.d / 2));
        Walkman.draw(g, c, { o, U: F.U, D: F.D, N: F.N }, { L, LV: [0.15, 0.75, -0.65], t, play: 0, spin: 0 });
    }
    return { draw, face, at, BUILD, HEX, MAT, FACE: SOLO.FACE, GIVE: SOLO.GIVE, soloBack: SOLO.back, soloLight: SOLO.lightOf };
})();
