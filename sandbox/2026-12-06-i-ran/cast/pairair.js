// i-ran · the two of them in the air (chorus 3, bars 149–165): running hand in hand, the walkman
// slipping off his belt, the laughs. Loaded after cast/mob.js, cast/rikufig.js, cast/akanefig.js
// (and cast/hand3.js, cast/walkman.js, sets/air.js); it adds to RikuFig and AkaneFig and changes
// none of their own drawing.
//
// HANDEDNESS (worked out from the story and the cameras, as the hands skill asks). She runs on
// HIS RIGHT: in bar 141 he reaches up with his right hand and in 143–145 her hand takes it, so
// HIS RIGHT HAND HOLDS HER LEFT. She is half a step ahead (0.8 m ahead, 0.6 m to his right)
// and pulls him: her left arm reaches back, his right arm reaches forward, and the two hands
// meet at one point between them, HANDS_JOIN.
//   - Side-on (roofs, wires, cloud tops: they run screen-left, the camera on their LEFT): he is
//     the nearer, she the farther; his holding arm is his FAR arm (drawn behind his body), hers
//     her NEAR arm (over her body). The joined hands are just past his front, at his hip.
//   - From the front (aurora, psi π): his right is screen-left, so she is screen-left and nearer
//     the camera (ahead); the knot of hands between them at hip height, his hand coming at us.
//
// THE GRIP (references looked up, kept out of the repo: «follow me» photographs of a woman
// leading a man by the hand, her hand reaching back to him palm back and down, his coming from
// below with the fingers curled up round hers; side views of a couple, one pulling the other by
// the hand up a hill, the arms long and meeting at hip height; couples running at the camera
// hand in hand, the hands a knot between them): a pulling grip, the fingers hooked into each
// other. Her left hand on top, palm down, the fingers back towards him and curled down; his
// right under it, palm up, the fingers forward and curled up; the middle bones of the two sets
// of fingers stand side by side, pad against pad (his behind hers), each hook inside the other.
// So from their left side her hand shows its thumb's side and his its little finger's: two
// hooks linked, read in silhouette; from the front, her hand going away from us over his, his
// fingertips curled up round hers.
//
//   AkaneFig.airRun(g, cam, x, z, L, o)   Akane running in the air beside him. x, z: HIS mark (the
//       pair's: she is placed from it, ahead and to his right along o.psi). o: ph (his run phase,
//       cycles: his right foot lands on whole numbers; hers is a quarter cycle on), t, psi, view
//       (an Air view: its camera, its sun, its height), camera (a CelPaint camera, else Air's),
//       hand ('riku': her left hand in his right), hair (0…1 the wind in the hair, 1).
//   RikuFig.run(g, cam, x, z, L, o)       with o.hand === 'akane': his run (Mob.runFig) with his
//       right hand in hers, drawn through RikuFig.draw; anything else goes to the run as before.
//   RikuFig.HANDS_JOIN(ph, x, z, psi) = AkaneFig.HANDS_JOIN: where the hands join, in the world
//       and in his frame, and the two hands (Hand3 arms) holding there.
//   RikuFig.hipSlip(g, env, t, { k, ph, back })   bars 153–154, see there.
//   RikuFig.laugh(g, env, t, { k, look, back }) and AkaneFig.laugh(g, env, t, { k, back })   163–164.
(() => {
    if (typeof RikuFig === 'undefined' || typeof AkaneFig === 'undefined' || typeof Mob === 'undefined' || typeof Hand3 === 'undefined') return;
    const P = CelPaint, TAU = Math.PI * 2;
    const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u;
    const smooth = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
    const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(a[0], a[1], a[2]), unit = (a) => mul(a, 1 / (len(a) || 1));
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const lerp3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
    const perp = (a, n) => unit(sub(a, mul(n, dot(a, n))));
    // the convex hull of points on the picture (monotone chain)
    const hull2 = (P0) => {
        const P = P0.map((q) => [q[0], q[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
        const lo = [], hi = [];
        for (const p of P) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
        for (const p of P.slice().reverse()) { while (hi.length > 1 && cr(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop(); hi.push(p); }
        return lo.slice(0, -1).concat(hi.slice(0, -1));
    };
    const twos = typeof Song !== 'undefined' ? Song.twos : (t, at = 0) => at + Math.floor((t - at) * 12 + 1e-6) / 12;

    // ------------------------------------------------------------------ frames
    // a figure's own frame ([right, up, forward] from between its feet) at (x, z) facing psi
    const frameAt = (x, z, psi) => {
        const c = Math.cos(psi), s = Math.sin(psi);
        return {
            x, z, psi,
            world: (p) => [x + p[0] * c + p[2] * s, p[1], z - p[0] * s + p[2] * c],
            dir: (d) => [d[0] * c + d[2] * s, d[1], -d[0] * s + d[2] * c],
            own: (p) => { const ax = p[0] - x, az = p[2] - z; return [ax * c - az * s, p[1], ax * s + az * c]; },
            ownDir: (d) => [d[0] * c - d[2] * s, d[1], d[0] * s + d[2] * c],
        };
    };
    // where she runs from his mark: ahead of him and to his right
    const PAIR = { ahead: 0.8, right: 0.6, lag: 0.25 };
    const herMark = (x, z, psi, st = null) => { const F = frameAt(x, z, psi), p = F.world([st?.right ?? PAIR.right, 0, st?.ahead ?? PAIR.ahead]); return [p[0], p[2]]; };
    // The staging for the shot's camera. From their side she is PAIR's distance ahead and the run
    // is the rig's. From in front (the camera ahead of them: the aurora) a run reads only by what
    // comes at the camera, so: she is 0.45 m ahead (nearer the camera she is lower in the frame:
    // her feet stay in it); the knees lift higher (the thighs come up at us, the heel kicks up
    // behind), the arms pump harder and the shoulders turn further against the hips (the fists
    // cross in front of the chest), the body leans further into the run; and both are lit from in
    // front (above, a little from the left), as her face's card is, so her figure's hair and her
    // card's are one paint.
    function stageOf(R, x, z, psi) {
        const e = R?.fn?.eye ? frameAt(x, z, psi).own(R.fn.eye) : null, front = !!e && e[2] > Math.abs(e[0]);
        if (!front) return { front, ahead: PAIR.ahead, right: PAIR.right, his: {}, her: {} };
        return { front, ahead: 0.45, right: 0.6, hair: 0.6, his: { lift: 1.5, pump: 1.55, lean: 0.36, counter: 0.3, twist: 0.18, duty: 0.17, bounce: 1.3 }, her: { lift: 1.5, pump: 1.0, lean: 0.32, counter: 0.26, twist: 0.14, body: 0.3, duty: 0.17, bounce: 1.3 } };
    }
    // the light from in front of them: towards the camera, up, a little from the screen's left
    const frontLight = (C, eye, at) => unit(add(add(mul(unit(sub(eye, at)), 0.7), [0, 0.65, 0]), mul(C?.right ?? [1, 0, 0], -0.35)));

    // ------------------------------------------------------------------ the camera
    // The block hands a camera function lifted to the view's height (the runners' feet at y = 0)
    // and the view's own CelPaint camera (Air.cam(view)). The figures need both on the same
    // footing: the function's eye and the camera Hand3 sees through, lowered by that height. The
    // height is found by projecting one point both ways (so either kind of camera works).
    function rig(cam, o, x, z) {
        const C0 = o.camera ?? (o.view && typeof Air !== 'undefined' && Air.VIEWS?.[o.view] ? Air.cam(o.view) : null);
        if (!C0) return { fn: cam, C: null };
        let y0 = o.y0 ?? cam.y0;
        if (y0 == null) {
            const q = cam(x, 1, z), tryY = (y) => { const r = C0.P({ x, y: 1 + y, z }); return Math.hypot(r.x - q[0], r.y - q[1]); };
            const cand = [0, o.view && typeof Air !== 'undefined' ? Air.VIEWS?.[o.view]?.marks?.run?.[2] ?? 0 : 0];
            y0 = cand.reduce((b, y) => (tryY(y) < tryY(b) ? y : b), cand[0]);
        }
        const eye = [C0.eye[0], C0.eye[1] - y0, C0.eye[2]];
        const C = { eye, right: C0.right, up: C0.up, fwd: C0.fwd, F: C0.F ?? C0.f, f: C0.F ?? C0.f, cx: C0.cx, cy: C0.cy };
        const fn = (X, Y, Z) => cam(X, Y, Z);
        fn.eye = eye; fn.fwd = C0.fwd; fn.y0 = 0;
        return { fn, C, y0 };
    }
    const lightOf = (o) => o.light ?? (o.view && typeof Air !== 'undefined' && Air.sunDir ? Air.sunDir(o.view) : [-0.4, 0.7, -0.5]);

    // ------------------------------------------------------------------ the two runs
    // his: the crowd rig's run on his build (what Mob.runFig hands RikuFig.draw)
    const RB = () => Mob.BUILD.riku;
    const hisRun = (ph, o = {}) => Mob.run(RB(), ph, { ph, stride: o.stride ?? 4.0, lean: o.lean, pump: o.pump, lift: o.lift, counter: o.counter, twist: o.twist, duty: o.duty, bounce: o.bounce });
    // hers: the same run on her build (cast/akanefig.js: 1.58 m, the hip joints 0.085 out at
    // 0.84, her bones), a quarter cycle on (her steps half a step before his); a lighter arm
    const AB = () => ({ ...Mob.BUILD.girl, H: 1.58, hipY: 0.84, hj: 0.085, thigh: 0.39, shin: 0.378, ank: 0.072, sh: 0.14, shY: 1.3, armY: 1.2, head: 0.23, upper: 0.265, fore: 0.232 });
    const herRun = (ph, o = {}, h = {}) => Mob.run(AB(), ph + PAIR.lag, { ph: ph + PAIR.lag, stride: o.stride ?? 4.0, lean: h.lean ?? 0.22, pump: h.pump ?? 0.85, twist: h.twist ?? 0.08, counter: h.counter ?? 0.12, lift: h.lift, duty: h.duty, bounce: h.bounce });
    // her body's pose from the rig (the 'pose' AkaneFig's figure takes), and the transform it
    // makes of her standing body (her figure's TB: lowered, swung, twisted, leaned about the hips)
    function herPose(K, h = {}) {
        const pelY = (K.hip[0][1] + K.hip[1][1]) / 2;
        return { drop: 0.84 - pelY, dx: K.pel[0], dz: 0, lean: h.body ?? 0.2, side: 0, twist: -0.7 * K.yawC };
    }
    function herTB(PO) {
        const PIV = [0, 0.84, 0], PIV1 = [PO.dx ?? 0, 0.84 - (PO.drop ?? 0), PO.dz ?? 0], tw = PO.twist ?? 0, sd = PO.side ?? 0, ln = PO.lean ?? 0;
        const rB = (d) => {
            const x1 = d[0] * Math.cos(tw) + d[2] * Math.sin(tw), z1 = -d[0] * Math.sin(tw) + d[2] * Math.cos(tw), y1 = d[1];
            const x2 = x1 * Math.cos(sd) - y1 * Math.sin(sd), y2 = x1 * Math.sin(sd) + y1 * Math.cos(sd);
            return [x2, y2 * Math.cos(ln) - z1 * Math.sin(ln), y2 * Math.sin(ln) + z1 * Math.cos(ln)];
        };
        return { TB: (p) => add(PIV1, rB(sub(p, PIV))), rB };
    }
    const HER_SHO = (sd) => [sd * 0.11, 1.29, -0.008];   // her shoulder joints (AkaneFig's BUILD)
    const HER_ARM = { upper: 0.265, fore: 0.232, hand: 0.92 };

    // ------------------------------------------------------------------ the grip
    // Palm to palm, crossed: her hand on top, palm down, the fingers back towards him and a little
    // to his left; his under it, palm up, the fingers forward and a little to her right (each
    // wrist turned some 20° to its thumb's side, inside what a wrist does). Her fingers close down
    // round the little finger's edge of his hand (the side the camera sees from their left), his
    // fold up round the far edge of hers, her thumb lies along the near side of his palm, his along
    // the far side of hers. The poses and the hands' places were found by a search over the two
    // hands' bones (scratch work, not kept): no bone of one inside the other, every fingertip of
    // hers on him, his last bones and both thumbs on her.
    const HOLD = (m, p, d, th) => ({ index: [m - 2, p - 2, d, 2], middle: [m, p, d, 0], ring: [m + 2, p + 2, d, -2], little: [m + 4, p, d - 4, -4], thumb: { out: th[0], down: th[1], nail: [0.2, 0.7, 0.6], bend: [th[2], th[2] + 6] } });
    const GRIP = {
        his: { gh: 19.8, rh: 1.4, th: -0.128, pose: HOLD(0, 82.8, 21.1, [9, 13.7, 40]) },
        her: { ga: 25, ra: -0.3, ta: 0.121, pose: HOLD(43.8, 75.3, 34.9, [7.3, 1.7, 40]) },
        p: [0.0312, 0.0389, 0.1686],   // her wrist from his: [to his right, up, forward] in the grip's axes
    };
    const RAD = Math.PI / 180;
    const rot = (v, axis, ang) => { const k = unit(axis), c = Math.cos(ang), s = Math.sin(ang); return add(add(mul(v, c), mul(cross(k, v), s)), mul(k, dot(k, v) * (1 - c))); };
    // a hand's frame from u (fingers) and w (back), its v by its side (Hand3.place's)
    const vOf = (u, w, side) => (side === 'left' ? cross(w, u) : cross(u, w));

    /**
     * Where the hands join and how they hold there, for his run phase ph at his mark (x, z) facing psi:
     * { at (world), own (his frame), his, her (Hand3.place options for each: shoulder, wrist, u, w,
     * pose, side, upper, fore, size, swivel, in the world), e (the grip's axes) }.
     */
    function HANDS_JOIN(ph, x, z, psi = 0, o = {}) {
        const st = o.stage ?? stageOf(null, x, z, psi), Fh = frameAt(x, z, psi), am = herMark(x, z, psi, st), Fa = frameAt(am[0], am[1], psi);
        const Kh = hisRun(ph, { ...o, ...st.his }), Ka = herRun(ph, o, st.her), PO = herPose(Ka, st.her), { TB } = herTB(PO);
        const Sh = Fh.world(Kh.sho[1]), Sa = Fa.world(TB(HER_SHO(-1)));
        // the grip's axes: e1 from his shoulder towards hers (her pull), flattened; e2 up
        const d = sub(Sa, Sh), e1 = unit([d[0], d[1] * 0.35, d[2]]), e2 = perp([0, 1, 0], e1), e3 = cross(e1, e2);
        const B = RB(), size = 0.97, sizeA = HER_ARM.hand, Gh = GRIP.his, Ga = GRIP.her;
        // (e3 is to their left: his fingers go forward and right, hers back and left)
        const uh0 = add(mul(e1, Math.cos(Gh.gh * RAD)), mul(e3, -Math.sin(Gh.gh * RAD))), wh0 = rot(mul(e2, -1), uh0, Gh.rh * RAD);
        const ua0 = add(mul(e1, -Math.cos(Ga.ga * RAD)), mul(e3, Math.sin(Ga.ga * RAD))), wa0 = rot(e2, ua0, Ga.ra * RAD);
        const uh = unit(add(uh0, mul(e2, Gh.th))), wh = perp(wh0, uh), ua = unit(add(ua0, mul(e2, Ga.ta))), wa = perp(wa0, ua);
        const pp = add(add(mul(e3, -GRIP.p[0]), mul(e2, GRIP.p[1])), mul(e1, GRIP.p[2]));
        // the join: between the shoulders, a little nearer hers, low enough for both arms to reach
        // with the elbows easy (each wrist at most 0.9 of its arm's length from its shoulder)
        const wristsAt = (J) => ({ h: sub(J, mul(pp, 0.5)), a: add(J, mul(pp, 0.5)) });
        const J0 = lerp3(Sh, Sa, 0.47);
        let lo = 0.1, hi = 0.75;
        for (let k = 0; k < 24; k++) {
            const m = (lo + hi) / 2, W = wristsAt(add(J0, [0, -m, 0]));
            if (len(sub(W.h, Sh)) > 0.9 * (B.upper + B.fore) || len(sub(W.a, Sa)) > 0.92 * (HER_ARM.upper + HER_ARM.fore)) hi = m; else lo = m;
        }
        // (a little lower than the most the arms allow: the elbows bent, never locked)
        const J = add(J0, [0, -Math.max(0.1, lo - 0.035), 0]), W = wristsAt(J);
        return {
            at: J, own: Fh.own(J), her: { shoulder: Sa, wrist: W.a, u: ua, w: wa, pose: Ga.pose, side: 'left', upper: HER_ARM.upper, fore: HER_ARM.fore, size: sizeA, swivel: Fh.dir([-0.15, 0.55, -0.5]) },
            his: { shoulder: Sh, wrist: W.h, u: uh, w: wh, pose: Gh.pose, side: 'right', upper: B.upper, fore: B.fore, size, swivel: Fh.dir([0.5, -0.8, -0.4]) },
            e: [e1, e2, e3], Kh, Ka, PO, herAt: am, stage: st,
        };
    }
    // a hand's bones as boxes (for the other hand to go behind where they are in front of it)
    function handBoxes(arm, inset = 0.85) {
        const n = Hand3.local(arm.pose, arm.size).bones.length, prims = Hand3.build(arm).prims.slice(0, n), out = [];
        for (const p of prims) {
            const ab = sub(p.b, p.a), l = len(ab), r = Math.max(p.ra, p.rb) * inset;
            if (l < 1e-4) continue;
            const a1 = unit(ab), a2 = perp(Math.abs(a1[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], a1), a3 = cross(a1, a2);
            out.push({ c: mul(add(p.a, p.b), 0.5), ax: [a1, a2, a3], h: [l / 2 + r * 0.5, r, r] });
        }
        return out;
    }

    // ------------------------------------------------------------------ him
    const baseRun = RikuFig.run;
    function handRun(g, cam, x, z, L, o = {}) {
        const psi = o.psi ?? 0, R = rig(cam, o, x, z), C = R.C, st = stageOf(R, x, z, psi), J = HANDS_JOIN(o.ph ?? 0, x, z, psi, { ...o, stage: st });
        // (o.view is an Air view here; RikuFig.draw reads its own o.view as the head's: not passed on)
        const { view, hand, y0, ...rest } = o;
        const light = o.light ?? (st.front ? frontLight(C, R.fn.eye, J.at) : lightOf(o));
        const q = Mob.runFig(x, z, { ...rest, ...st.his, camera: C ?? o.camera, psi, light });
        const grip0 = q.grip, V = C ? Hand3.view(C) : null;
        const herArm = Hand3.place(J.her), herBox = handBoxes(herArm);
        q.grip = (cups, at) => {
            const arms = grip0(cups, at);
            const A = Hand3.place({ ...J.his, shoulder: at.shoulder[1] });
            arms[1] = { ...A, few: true, behind: V ? herBox.map((b) => V.box(b)) : [] };
            return arms;
        };
        return RikuFig.draw(g, R.fn, x, z, L, q);
    }
    RikuFig.run = (g, cam, x, z, L, o = {}) => (o.hand === 'akane' ? handRun(g, cam, x, z, L, o) : baseRun(g, cam, x, z, L, o));
    HANDS_JOIN.boxes = handBoxes;
    RikuFig.HANDS_JOIN = HANDS_JOIN;
    AkaneFig.HANDS_JOIN = HANDS_JOIN;

    // ---- copied from cast/akanefig.js (keep in step with it): the turn's profile keys K3 and K2,
    // the side eye, the time stop's front drawing and its small eye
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
    const TK3 = {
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
    const TK2 = {
        ...TK3, th: 105, eye: null, mouth: [[-59.5, 54.5], [-56.5, 55.4]],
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

    // ------------------------------------------------------------------ her
    // her skin keeps its hue in the dawn's light, as her close-up's does (the sun is behind them:
    // backlit, a plain shade would turn it grey): the lit paint's brightness on the paint's own hue,
    // lifted a little
    const WARMS = new Set(['skin', 'skinShade', 'nail', 'blush', 'mouth'].map((n) => P.C(Akane.C[n]).map(Math.round).join()));
    const keepSkin = (L) => (col, k) => {
        const c = typeof col === 'string' ? P.C(col) : col;
        if (!Array.isArray(c) || !WARMS.has(c.slice(0, 3).map(Math.round).join())) return L(col, k);
        // (its shade is the shade paint itself, a little darkened, as his skin's is: not the
        // place's shade on it, which turns a cel shade grey)
        const v = L(col, Math.max(k, 0.45)), Y = (a) => 0.299 * a[0] + 0.587 * a[1] + 0.114 * a[2], s = clamp(Y(v) / Math.max(1, Y(c)), 0.9, 1.04);
        return c.slice(0, 3).map((x, i) => Math.min(255, x * s + (v[i] - x * s) * 0.2));
    };
    // her head as her figure poses it: bowed, rolled and turned about the top of the neck, in the
    // body's lean and twist (AkaneFig's figure(): hdDir, hd)
    function headOf(H, o) {
        const bow = o.bow ?? 0, roll = o.roll ?? 0, yaw = o.yaw ?? 0, cb = Math.cos(bow), sb = Math.sin(bow), cr = Math.cos(roll), sr = Math.sin(roll), cy = Math.cos(yaw), sy = Math.sin(yaw);
        const PIVH = [0, 1.392, -0.02], PV = H.TB(PIVH);
        const hdDir = (d) => {
            const x1 = d[0] * cr + d[1] * sr, y1 = -d[0] * sr + d[1] * cr, z1 = d[2];
            const y2 = y1 * cb - z1 * sb, z2 = y1 * sb + z1 * cb;
            return H.rB([x1 * cy - z2 * sy, y2, x1 * sy + z2 * cy]);
        };
        return { hd: (p) => add(PV, hdDir(sub(p, PIVH))), hdDir };
    }
    // a card on her head: the 2D drawing's units (≈ 1 mm) carried onto the screen by where three
    // points of her head land (origin, +x, +y of the drawing in her head's metres)
    const cardOn = (g, pj, o3, x3, y3, ox = 0) => {
        const A = pj(o3), X1 = pj(x3), Y1 = pj(y3), fx = [(X1[0] - A[0]) / 10, (X1[1] - A[1]) / 10], fy = [(Y1[0] - A[0]) / 10, (Y1[1] - A[1]) / 10];
        g.transform(fx[0], fx[1], fy[0], fy[1], A[0] - ox * fx[0], A[1] - ox * fx[1]);
        return Math.hypot(fx[0], fx[1]);
    };
    // Her face from the side (the figure draws none): the turn's profile drawings (K3 at the side,
    // K2 past it to the back) on the side of her head, turned with it. The head's hair is the
    // drawing's down to the nape; the long hair under it is the figure's, streaming back. The
    // drawing's x = 8 is the head's turning axis (z 0.009 in her head's frame: the ear's middle at
    // x 15 is the figure's ear at z 0.002), its y = 0 the eye line; +x is back along her head.
    function profileCard(g, pj, Hd, L, eyeH, o) {
        const sd = eyeH[0] < 0 ? -1 : 1, behind = Math.atan2(-eyeH[2], Math.abs(eyeH[0])) * 180 / Math.PI, K = behind > 12 ? TK2 : TK3, mir = sd > 0;
        const lit = (c, k = 0.3) => P.css(L(P.C(c), k)), C = Akane.C, ink = P.css(P.mix(P.C(Cel.INK), L(P.C(Cel.INK), 0), 0.5));
        const pc = (shape, fill, seed, more = {}) => Cel.piece(g, { shape, fill: lit(fill), seed: 'pa' + seed, line: { w: Cel.LINE, color: ink }, ...more });
        const ln = (pts, seed, w = Cel.FINE, color = ink, more = {}) => Cel.line(g, pts, { w, color, seed: 'pl' + seed, taper: [0.3, 0.4], tip: 0.15, ...more });
        g.save();
        const s = cardOn(g, (p) => pj(Hd.hd(p)), [sd * 0.071, 1.432, 0.009], [sd * 0.071, 1.432, -0.001], [sd * 0.071, 1.422, 0.009], 8);
        const small = s * 230 < 90;
        // (the head's hair down to the nape: under it the figure's long hair goes on)
        const keep = new Path2D(); [[-300, -300], [420, -300], [420, 24], [80, 34], [40, 90], [-300, 90]].forEach(([x, y], i) => (i ? keep.lineTo(x, y) : keep.moveTo(x, y))); keep.closePath();
        g.clip(keep);
        pc(K.skin, C.skin, 'sk');
        if (K.lash) ln(K.lash, 'la', Cel.LINE * 1.5, ink, { taper: [0.2, 0.9], tip: 0.1 });
        if (K.brow) Cel.line(g, K.brow, { wLocal: Math.max(Cel.local(g, Cel.FINE), 1.4), profile: (u) => 0.55 + 0.6 * Math.sin(Math.PI * Math.min(1, 0.1 + u)), color: lit(C.strand, 0), seed: 'pabw', taper: [0.15, 0.4], tip: 0.3 });
        // the mouth a little open (running, laughing): a small dark wedge at the lips
        if (K === TK3) Cel.piece(g, { shape: [[-70.5, 50.5, 1], [-63, 53.6], [-60.8, 55, 1], [-63.5, 56.6], [-69.5, 56.5, 1]], fill: lit(C.mouth, 0), seed: 'pamo', line: { w: Cel.FINE * 0.8, color: ink } });
        else if (K.mouth) ln(K.mouth, 'mo');
        if (K.eye) Cel.eye(g, K.eye, { noBrow: true, open: o.open ?? 0.86, look: o.look ?? [-3, 1], lightT: o.t ?? 0 });
        if (K.blush && !small) Cel.blush(g, K.blush[0], K.blush[1], { color: lit(C.blush, 0), n: K.blush[2], len: 5.5, gap: 4.5, wLocal: Math.max(Cel.local(g, Cel.FINE * 1.15), 0.95) });
        pc(K.tuft, C.hair, 'tf', { line: { w: Cel.FINE, color: ink } });
        pc(K.hair, C.hair, 'hr', {
            shade: [...K.hairShade.map((q) => [q, lit(C.hairDark, 0)]), ...K.hairLight.map((q) => [q, lit(C.hairLight, 0.4)])],
            inside: (gg) => { if (!small) K.hairLines.forEach((l, i) => Cel.line(gg, l, { w: Cel.FINE, color: lit(C.strand, 0), seed: 'ph' + i, taper: [0.3, 0.3], tip: 0.2 })); },
        });
        pc(K.ear, C.skin, 'er');
        if (!small) K.earLines.forEach((l, i) => ln(l, 'er' + i));
        if (K.wisp) pc(K.wisp, C.hair, 'wp');
        // (the clip is on her left temple: from her right it is on the far side)
        if (!mir) pc(K.clip, C.clip, 'cp', { line: { w: Cel.FINE, color: ink }, shade: [[Cel.move([[60, -31], [72, -29.5], [91, -33], [91, -22], [60, -22]], K.clipDx ?? -112, 0), lit(C.clipShade, 0)]] });
        g.restore();
    }
    // Her face from the front (the figure draws none): the time stop's drawing of her head on the
    // front of her head (its origin the near eye's inner corner, 16 mm to her left of the face's
    // middle and 75 mm forward), the fringe lifted by the run's wind (on twos); the long hair is
    // the figure's.
    // her figure's hair paints as her face card paints its hair (from in front: one paint, lit as the card is)
    const oneHair = (L) => {
        const HX = AkaneFig.HEX ?? {}, key = (c) => c.slice(0, 3).map(Math.round).join(), hair = P.C(HX.hair ?? Akane.C.hair);
        const same = new Set(['hair', 'hairIn'].filter((n) => HX[n]).map((n) => key(P.C(HX[n]))));
        return (col, k) => { const c = typeof col === 'string' ? P.C(col) : col; return Array.isArray(c) && same.has(key(c)) ? L(hair, 0.3) : L(col, k); };
    };
    function frontCard(g, pj, Hd, L, o) {
        const S = STOP, C = Akane.C, ph = twos(o.t ?? 0) * (TAU / 3.2);
        const col = (n, k = 0.3) => P.css(L(P.C(C[n] ?? n), k)), ink = P.css(P.mix(P.C(Cel.INK), L(P.C(Cel.INK), 0), 0.5));
        const pc = (shape, fill, seed, more = {}) => Cel.piece(g, { shape, fill: col(fill), seed: 'pf' + seed, line: { w: Cel.LINE, color: ink }, ...more });
        const ln = (pts, seed, w = Cel.FINE, color = ink, taper = [0.3, 0.4], tip = 0.15) => Cel.line(g, pts, { w, color, seed: 'pfl' + seed, taper, tip });
        const fl = (spec, y0, len0, k = 1) => float(spec, y0, len0, -8, 130, ph, 10 * k, 46 * k);
        g.save();
        const s = cardOn(g, (p) => pj(Hd.hd(p)), [-0.016, 1.432, 0.075], [-0.026, 1.432, 0.075], [-0.016, 1.422, 0.075]);
        const small = s * 230 < 120;
        pc(S.ear, 'skin', 'er');
        if (!small) ln(S.earIn, 'ei', Cel.FINE * 0.7);
        pc(S.face, 'skin', 'fc');
        ln(S.nose, 'ns', Cel.FINE * 0.85, ink, [0.4, 0.2]);
        // the mouth open in a laugh as she runs: the upper lip's line, the lower one dropped under it
        Cel.piece(g, { shape: [[-26.5, 53.2, 1], [-21, 55.2], [-16, 56], [-11, 55], [-6.5, 52.6, 1], [-9, 59], [-16, 62.5], [-23, 59.5]], fill: col('mouth', 0), seed: 'pfmo', line: { w: Cel.FINE * 0.9, color: ink } });
        if (!small) Cel.blush(g, 34, 40, { color: col('blush'), n: 2, len: 9, gap: 6, w: Cel.FINE * 0.8 });
        if (!small) Cel.blush(g, -62, 40, { color: col('blush'), n: 2, len: 9, gap: 6, w: Cel.FINE * 0.8 });
        const est = { look: o.look ?? [-1, 0], mir: false }, ecc = (c) => P.css(L(P.C(c), 0.3));
        eyeSmall(g, SEF, est, ink, ecc);
        eyeSmall(g, SE, est, ink, ecc);
        // the hair in front: the far lock, the wisp, the cap and its fringe, the clip, then the lock
        // over her near shoulder (her figure's own drawing from in front, stopFig's)
        pc(fl(S.lockFar, -46, 120, 0.4), 'hair', 'lf');
        pc(fl(S.wisp, -40, 76, 0.5), 'hair', 'wp');
        const edge = fl(S.fringe, -64, 70, 1);
        Cel.fill(g, [...fl(S.tuft, -150, 30, 0.3).map((p) => [p[0], p[1], 1])], col('hair'));
        Cel.line(g, fl(S.tuft, -150, 30, 0.3).slice(1, -1), { w: Cel.FINE, color: ink, seed: 'pftf', taper: [0.05, 0.05] });
        Cel.fill(g, [...S.cap.map((p) => [p[0], p[1], 1]), ...edge], col('hair'));
        S.strandShade.forEach((q) => Cel.fill(g, fl(q, -64, 70, 1), col('hairDark')));
        S.lights.forEach((l) => Cel.fill(g, l, col('hairLight')));
        Cel.line(g, edge, { w: Cel.LINE, color: ink, seed: 'pffr' });
        // the head's outline over the top (the cap's own edge)
        Cel.line(g, S.cap, { w: Cel.LINE, color: ink, seed: 'pfcp', taper: [0.1, 0.1] });
        if (!small) S.flow.forEach((l, i) => ln(fl(l, -64, 70, 1), 'fw' + i, Cel.FINE * 0.75, col('strand'), [0.35, 0.5], 0.12));
        pc(S.clip, 'clip', 'cp', { line: { w: Cel.FINE, color: ink }, shade: [[[[60, -31], [72, -29.5], [91, -33], [91, -22], [60, -22]], col('clipShade')]] });
        const lk = fl(S.lockNear, 30, 230, 0.6);
        pc(lk, 'hair', 'ln', { shade: [[fl(S.lockNearShade, 30, 230, 0.6), col('hairDark')]] });
        if (!small) ln(fl(S.lockNearLine, 30, 230, 0.6), 'lnl', Cel.FINE * 0.75, col('strand'), [0.3, 0.5]);
        g.restore();
    }

    // Her run built from her figure (AkaneFig.draw, a posed body): the legs from the rig's run on
    // her build, the body leaned into it and turned against the hips; her right arm pumping, her
    // left reaching back to his hand; the skirt and the long hair streaming back (the air of the
    // run), all on twos. Her face is a card on her head (profileCard, frontCard).
    let OVER = null;
    function airRun(g, cam, x, z, L0, o = {}) {
        const psi = o.psi ?? 0, t = o.t ?? 0, R = rig(cam, o, x, z), C = R.C, ph = o.ph ?? 0, L = keepSkin(L0);
        const st = stageOf(R, x, z, psi), J = HANDS_JOIN(ph, x, z, psi, { ...o, stage: st }), [xa, za] = J.herAt, Fa = frameAt(xa, za, psi), Ka = J.Ka, PO = J.PO, H = herTB(PO), { TB } = H;
        const tw = twos(t), wind = (o.hair ?? 1) * (st.hair ?? 1);
        // the legs: the rig's joints; the toes along the foot's pitch, a little out
        const legs = [1, 0].map((i) => {
            const sd = i ? 1 : -1, a = Ka.foot[i].a, yw = sd * 0.07;
            const toe = [Math.sin(yw) * Math.cos(a), Math.sin(a), Math.cos(yw) * Math.cos(a)], top = [-Math.sin(yw) * Math.sin(a), Math.cos(a), -Math.cos(yw) * Math.sin(a)];
            return { hip: Ka.hip[i], knee: Ka.knee[i], ankle: Ka.ank[i], toe, top };
        });
        // her right arm: the rig's pumping arm, carried to her shoulder; the hand loose, half open
        const A1 = Ka.armAt[1], S0 = TB(HER_SHO(1)), Wr = add(S0, sub(A1.w, Ka.sho[1]));
        const right = { W: Wr, hand: { u: A1.fist.u, w: A1.fist.n, pose: Hand3.blend(Mob.RUN_FIST, Mob.RUN_OPEN, 0.55), swivel: sub(add(S0, sub(A1.e, Ka.sho[1])), S0), size: HER_ARM.hand, few: true } };
        // her left: reaching back to the join (in her own frame for the figure)
        const left = { W: Fa.own(J.her.wrist), hand: { u: Fa.ownDir(J.her.u), w: Fa.ownDir(J.her.w), pose: J.her.pose, swivel: Fa.ownDir(J.her.swivel), size: J.her.size, few: true } };
        // his hand: what her hand goes behind (and her body, for her right arm behind it)
        const hisArm = Hand3.place(J.his), hisBox = handBoxes(hisArm);
        const torso = { c: Fa.world(TB([0, 1.12, 0.0])), ax: [Fa.dir([1, 0, 0]), Fa.dir(unit(sub(TB([0, 1.3, 0]), TB([0, 0.9, 0])))), Fa.dir(unit(sub(TB([0, 1, 1]), TB([0, 1, 0]))))], h: [0.1, 0.2, 0.065] };
        // (each arm's top goes in under its puffed sleeve and the sleeve's white band: the bare arm
        // Hand3 draws from the band down would otherwise be drawn over them; ax: the upper arm's way)
        const upperOf = (i, A) => {
            const sd = i === 0 ? 1 : -1, S = TB(HER_SHO(sd)), h = A.hand, arm = Hand3.place({ shoulder: Fa.world(S), wrist: Fa.world(A.W), u: Fa.dir(unit(h.u)), w: Fa.dir(unit(h.w)), pose: h.pose, side: i === 0 ? 'right' : 'left', upper: HER_ARM.upper, fore: HER_ARM.fore, size: h.size, swivel: Fa.dir(h.swivel) });
            const ax = unit(sub(Fa.own(arm.elbow), S)), n1 = perp(Math.abs(ax[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], ax), n2 = cross(ax, n1);
            return { S, ax, n1, n2 };
        };
        // (two boxes inside the sleeve's shape, AkaneFig's SLV: the puff to t 0.085, then the band to
        // 0.106, its own radius; one box the puff's width all the way down hid the arm under the band
        // where it goes back from the camera, and the arm came out of the air below the sleeve)
        const sleeveBox = (i, A) => {
            const U = upperOf(i, A), bx = (t0, t1, r) => ({ c: Fa.world(add(U.S, mul(U.ax, (t0 + t1) / 2))), ax: [Fa.dir(U.ax), Fa.dir(U.n1), Fa.dir(U.n2)], h: [(t1 - t0) / 2, r, r] });
            return [bx(-0.02, 0.085, 0.038), bx(0.085, 0.106, 0.029)];
        };
        left.hand.behind = [...hisBox, ...sleeveBox(1, left)];
        right.hand.behind = [torso, ...sleeveBox(0, right)];
        const sw = 0.5 + 0.5 * Math.sin(tw * 9.1), sw2 = Math.sin(tw * 6.3 + 1);
        const pose = { ...PO, legs, arms: [right, left], skirt: { swing: [0.012 * sw2, -(0.08 + 0.04 * sw)] }, hang: -3.2, part: 0, camera: C, noBox: true };
        // side-on, a camera a little behind her side is taken as at her side (the figure then draws
        // her body in its front order: the near arm over the body, the hair behind it; its order
        // from behind hides the arm that reaches back to him); the face is the card's
        const eyeOwn = Fa.own(R.fn.eye), side = Math.abs(eyeOwn[0]) > 2.2 * Math.abs(eyeOwn[2]);
        let fn = R.fn;
        if (side && eyeOwn[2] < 0.02) { fn = (X, Y, Z) => R.fn(X, Y, Z); fn.eye = Fa.world([eyeOwn[0], eyeOwn[1], 0.02]); fn.fwd = R.fn.fwd; }
        const ho = { bow: -0.12, roll: 0, yaw: o.yaw ?? 0 };
        const fo = { view: 'air', t, psi, light: o.light ?? (st.front ? frontLight(C, R.fn.eye, J.at) : lightOf(o)), breathe: 0, draught: 0, stopped: false, hairWind: 2.2 * wind, ...ho };
        // (from in front her figure's hair, its outside and its underside, is the card's one paint)
        const out = AkaneFig.draw(g, fn, xa, za, st.front ? oneHair(L) : L, { ...fo, pose });
        // Side-on from her left, her far (right) sleeve is behind her body, but the figure draws
        // both sleeves over the bodice: its white band would sit on her chest. So the picture round
        // that sleeve's lower half is drawn again with the far arm raised the other way (its sleeve
        // turned up and back over the shoulder, out of there): there her body (or her hair) covers
        // the band, and where nothing of her is in front of it the first drawing stays.
        if (g && side && eyeOwn[0] < 0) {
            const U = upperOf(0, right), pts = [];
            for (const tt of [0.05, 0.07, 0.09, 0.105, 0.118]) for (let k = 0; k < 18; k++) {
                const a = (k / 18) * TAU, p = add(add(U.S, mul(U.ax, tt)), add(mul(U.n1, 0.048 * Math.cos(a)), mul(U.n2, 0.048 * Math.sin(a))));
                pts.push(R.fn(...Fa.world(p)));
            }
            const clip = new Path2D();
            hull2(pts).forEach((q, k) => (k ? clip.lineTo(q[0], q[1]) : clip.moveTo(q[0], q[1])));
            clip.closePath();
            const out2 = { W: add(U.S, mul(U.ax, -0.4)), hand: { u: mul(U.ax, -1), w: U.n1, pose: right.hand.pose, swivel: U.n2, size: HER_ARM.hand, few: true } };
            out2.hand.behind = [torso, ...sleeveBox(0, out2)];
            // (drawn aside, kept inside that region with a soft edge, laid over the first drawing)
            const cv = g.canvas, W0 = cv.width, H0 = cv.height;
            if (!OVER || OVER.width !== W0 || OVER.height !== H0) OVER = new OffscreenCanvas(W0, H0);
            const o2 = OVER.getContext('2d');
            o2.setTransform(1, 0, 0, 1, 0, 0); o2.globalCompositeOperation = 'source-over'; o2.globalAlpha = 1; o2.filter = 'none'; o2.clearRect(0, 0, W0, H0);
            o2.setTransform(g.getTransform());
            AkaneFig.draw(o2, fn, xa, za, L, { ...fo, pose: { ...pose, arms: [out2, left] } });
            o2.globalCompositeOperation = 'destination-in'; o2.filter = 'blur(2px)'; o2.fillStyle = '#000'; o2.fill(clip, 'nonzero');
            o2.filter = 'none'; o2.globalCompositeOperation = 'source-over';
            g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(OVER, 0, 0); g.restore();
        }
        if (g) {
            const Hd = headOf(H, ho), pj = (p) => R.fn(...Fa.world(p)), eyeH = Fa.own(R.fn.eye);
            // (the eye in her head's frame, near enough: her head turns little)
            const hRel = sub(Fa.own(R.fn.eye), Hd.hd([0, 1.432, 0]));
            if (side || eyeOwn[2] < 0) profileCard(g, pj, Hd, L, hRel, { t, look: o.look });
            else frontCard(g, pj, Hd, L, { t, look: o.look });
            void eyeH;
        }
        return out;
    }
    AkaneFig.airRun = airRun;

    // ------------------------------------------------------------------ the walkman slips (153–154)
    // An insert at his hip mid-run. The walkman is on his RIGHT hip (cast/rikufig.js, cast/walkman.js:
    // the same object at the same place round his belt as in the PLAY close-up), so the camera runs
    // at his right side, level with the belt, and he runs screen-right (the insert's own side; the
    // block's background is laid mirrored to match). k (0…1 over the slip, the block's): the clip
    // rides up the belt with his steps, clears it and the walkman tips out off his hip, then drops
    // away under the frame; the lead goes taut and tugs the headphones off his neck (above the
    // frame); they come down past his hip on the end of it and are gone. After it the belt is empty.
    // The headphones are the ones the next shot's fall trails (Crossing.phones), the walkman
    // Walkman.draw. o: k, ph (his run phase), back(g) (what is behind him, drawn mirrored), t.
    const SEAT = [[0.975, 0.137, 0.102, 0.099], [0.955, 0.141, 0.107, 0.1], [0.93, 0.147, 0.113, 0.1], [0.905, 0.153, 0.12, 0.098], [0.87, 0.157, 0.127, 0.095], [0.835, 0.156, 0.126, 0.09], [0.8, 0.15, 0.116, 0.085]];
    const crow = (rows, u) => {
        const n = rows.length - 1, f = clamp(u) * n, i = Math.min(n - 1, Math.floor(f)), t = f - i;
        const p0 = rows[Math.max(0, i - 1)], p1 = rows[i], p2 = rows[i + 1], p3 = rows[Math.min(n, i + 2)];
        return p1.map((_, j) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t * t * t));
    };
    // the walkman's frame on his belt for a run pose K, in his own metres (rikufig.js's own way:
    // its body axis between the pelvis and the narrowed shoulders, the belt's section, Walkman.PLACE)
    function beltFrame(K0) {
        const PEL_Y = 0.906, SHO_Y = 1.326, SHO_IN = 0.022, EX = 0.9, sg = (v) => (v < 0 ? -1 : 1);
        const m0 = mul(add(K0.sho[0], K0.sho[1]), 0.5), sho = K0.sho.map((p) => { const d = sub(m0, p), h = Math.hypot(d[0], d[2]) || 1; return [p[0] + (d[0] / h) * SHO_IN, p[1], p[2] + (d[2] / h) * SHO_IN]; });
        const sC = mul(add(sho[0], sho[1]), 0.5), sSl = (sho[1][1] - sho[0][1]) / (sho[1][0] - sho[0][0]), pC = K0.pel, pSl = (0.8 * (K0.hip[1][1] - K0.hip[0][1])) / (K0.hip[1][0] - K0.hip[0][0]);
        const axis = (py) => { const u = clamp((py - PEL_Y) / (SHO_Y - PEL_Y)); return { x: lerp(pC[0], sC[0], u), dy: lerp(pC[1] - PEL_Y, sC[1] - SHO_Y, u), z: lerp(pC[2], sC[2], u), sl: lerp(pSl, sSl, u), yaw: lerp(K0.yawP, K0.yawC, u) }; };
        const T = (px, py, pz) => { const A = axis(py), c = Math.cos(A.yaw), s = Math.sin(A.yaw); return [A.x + px * c - pz * s, py + A.dy + A.sl * px, A.z + px * s + pz * c]; };
        const secXZ = (a, bk, fr, th) => { const s = Math.sin(th), c = Math.cos(th), b = c >= 0 ? bk : fr; return [a * sg(s) * Math.abs(s) ** EX, -b * sg(c) * Math.abs(c) ** EX]; };
        const th = Walkman.PLACE.at, yT = Walkman.PLACE.top - 0.003, OUT = 0.0045, wT = crow(SEAT, (0.975 - yT) / 0.175), wF = crow(SEAT, (0.975 - (yT - 0.112)) / 0.175);
        const at = (w, y, out) => { const [px, pz] = secXZ(w[1] + out, w[2] + out, w[3] + out, th); return T(px, y, pz); };
        const top = at(wT, yT, OUT + 0.0026), foot = at(wF, yT - 0.112, 0.002), D = unit(sub(foot, top));
        const tq = (d) => { const [px, pz] = secXZ(wT[1] + OUT, wT[2] + OUT, wT[3] + OUT, th + d); return T(px, yT - 0.05, pz); };
        const U = perp(sub(tq(0.03), tq(-0.03)), D), N = unit(cross(U, D));
        return { o: top, U, D, N };
    }
    // a frame turned about an axis through a point
    const turnFr = (fr, c, ax, an) => ({ o: add(c, rot(sub(fr.o, c), ax, an)), U: rot(fr.U, ax, an), D: rot(fr.D, ax, an), N: rot(fr.N, ax, an) });
    const shift = (fr, d) => ({ ...fr, o: add(fr.o, d) });
    function hipSlip(g, env, t, o = {}) {
        if (typeof Walkman === 'undefined') return null;
        const k = clamp(o.k ?? 0), ph = o.ph ?? 0, v = 'roofs', T2 = typeof Song !== 'undefined' ? (Song.B(153) - Song.B(149)) / 8 : 0.825;
        // (the block's k is eased; the fall wants its own seconds)
        // (k's ease undone: u goes on with the time; past k = 1 the fall goes on on the shot's own
        // clock, o.t0 its start, bar 153 by default, so what falls leaves the frame and stays out)
        const t0 = o.t0 ?? (typeof Song !== 'undefined' ? Song.B(153) : null), uT = t0 != null ? (twos(t, t0) - t0) / T2 : 0;
        const u = Math.max(0.5 - Math.sin(Math.asin(clamp(1 - 2 * k, -1, 1)) / 3), k >= 1 ? uT : 0);
        const hasAir = typeof Air !== 'undefined' && Air.VIEWS?.[v], m = (hasAir && Air.VIEWS[v].marks?.run) || [0, 0, 0], x = m[0], z = m[1], y0 = m[2] ?? 0;
        const L = hasAir && Air.light ? keepSkin(Air.light(v, x, y0, z, t)) : (c) => c, LV = hasAir && Air.sunDir ? Air.sunDir(v) : [-0.4, 0.7, -0.5];
        const F = frameAt(x, z, 0), K = hisRun(ph), fr0 = beltFrame(K);
        // the camera at his right, level with the belt, running with him (half his bob)
        const bob = 0.6 * (K.pel[1] - 0.9);
        const C = P.camera({ eye: F.world([0.8, 0.95 + bob, -0.01]), target: F.world([0, 0.93 + bob, -0.01]), f: 1500, cx: 720, cy: 540 });
        const cam = (X, Y, Z) => { const q = C.P({ x: X, y: Y, z: Z }); return [q.x, q.y, q.s]; };
        cam.eye = C.eye; cam.fwd = C.fwd; cam.y0 = 0;
        if (o.back) { g.save(); g.translate(1440, 0); g.scale(-1, 1); o.back(g); g.restore(); }
        // the walkman: riding up, tipping out, falling (his frame; the fall's seconds tau)
        const step = Math.abs(Math.sin(TAU * ph)), rel = 0.4, tau = Math.max(0, u - rel) * T2;
        let fr = shift(fr0, mul(fr0.D, -(0.034 * smooth(0, 0.3, u) + 0.006 * step * (1 - smooth(0.3, 0.4, u)))));
        const mid = (f) => add(f.o, add(mul(f.D, 0.056), mul(f.N, 0.015)));
        fr = turnFr(fr, fr.o, fr.U, -0.5 * smooth(0.28, rel, u));
        fr = shift(fr, mul(fr0.N, 0.025 * smooth(0.28, rel, u)));
        if (tau > 0) {
            const c0 = mid(fr);
            fr = turnFr(fr, c0, unit(add(fr.U, mul(fr.N, 0.4))), -7.5 * tau);
            fr = shift(fr, [0.22 * tau, -4.9 * tau * tau, -(0.25 * tau + 2.4 * tau * tau)]);
        }
        // where the lead lies on him (his frame, from the run's pose): round the front of his right
        // hip, up the right of his chest, to the headphones round his neck (above the frame)
        const shoM = mul(add(K.sho[0], K.sho[1]), 0.5);
        const HIPF = [K.pel[0] + 0.13, K.pel[1] + 0.1, K.pel[2] + 0.105], CHEST = [shoM[0] + 0.1, shoM[1] - 0.17, shoM[2] + 0.085], NECK = [shoM[0] + 0.06, shoM[1] + 0.06, shoM[2] + 0.07];
        // the headphones: tugged off his neck once the lead is taut, then down past his hip on its
        // end (slower than a free fall: three drawings in the frame)
        const tp = 0.06, tq = Math.max(0, tau - tp);
        const php = tau > tp ? add(NECK, [0.16 * smooth(0, 0.12, tq), -(0.6 * tq + 3.0 * tq * tq), -(0.4 * tq + 2.4 * tq * tq)]) : null;
        // him: the run with his right hand forward in hers (she is out of the frame)
        RikuFig.run(g, cam, x, z, L, { ph, t, camera: C, hand: 'akane', walkman: false, phones: false, psi: 0, light: LV });
        const W = (p) => F.world(p), wfr = { o: W(fr.o), U: F.dir(fr.U), D: F.dir(fr.D), N: F.dir(fr.N) };
        // the lead: out of the plug, round his hip and up his chest, slack; as the walkman drops it
        // goes taut and slides off his hip, then straight from his chest; once the headphones are
        // off, from the walkman to them, both falling
        const pl = Walkman.plug(wfr), at0 = F.own(pl.at), out0 = F.ownDir(pl.dir ?? [0, 1, 0]);
        const taut = smooth(0, 0.1, tau), off = php ? smooth(0, 0.06, tq) : 0;
        const onSeg = (A, B, u) => lerp3(A, B, u);
        let pts = [at0, add(at0, mul(out0, 0.03)), lerp3(HIPF, onSeg(at0, CHEST, 0.45), taut), CHEST, php ?? NECK];
        if (php) pts = pts.map((q, i) => (i === 0 ? q : lerp3(q, onSeg(at0, php, i / (pts.length - 1)), off)));
        // (a little slack between the points: it hangs a little)
        const sagK = 0.02 * (1 - taut) + 0.03 * off;
        const lead = [];
        for (let i = 0; i < pts.length - 1; i++) {
            const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
            for (let k2 = i ? 1 : 0; k2 <= 8; k2++) {
                const u2 = k2 / 8, u3 = u2 * u2, u4 = u3 * u2;
                const q = [0, 1, 2].map((j) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * u2 + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * u3 + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * u4));
                q[1] -= sagK * Math.sin(Math.PI * u2);
                lead.push(C.pt(W(q)));
            }
        }
        const wd = 0.0021 * C.P({ x: pl.at[0], y: pl.at[1], z: pl.at[2] }).s, plugCol = P.css(L(P.C('#3a3a44'), 0.2));
        Cel.line(g, lead, { w: wd + Cel.LINE * 1.1, color: Cel.INK, taper: [0, 0], tip: 1, press: 0, seed: 'hsl' });
        Cel.line(g, lead, { w: wd, color: plugCol, taper: [0, 0], tip: 1, press: 0, seed: 'hsl2' });
        Walkman.draw(g, C, wfr, { play: 0, spin: 0, t, L, LV });
        if (php && typeof Crossing !== 'undefined' && Crossing.phones) {
            try { Crossing.phones(g, C, W(php), 0.9 + 5 * tq, 1, 0, L, 'hsp', { gy: -9, sh: false }); } catch (e) { /* (an older crossing.js) */ }
        }
        return { cam: C, walkman: wfr, phones: php && W(php) };
    }
    RikuFig.hipSlip = hipSlip;
})();
