// Riku's arms raised: his two arms as things in space on Riku's rig (cast/riku.js, Riku.rig),
// drawn by cast/hand3.js from the camera the close-up is drawn by. Global: RikuArms. Needs Cel,
// Hand3, Riku.
//
// Riku.close draws them when st.arms = { near, far } is given (each a hand, or false for the arm
// hanging as the drawing has it). A hand is { wrist, u, w, pose } in the rig's metres (u the way
// the fingers go, w the way the back of the hand faces, pose a Hand3 pose), as Hand3.place takes
// it; the arm (shoulder, elbow) is found from his shoulder. The hands here:
//   RikuArms.cupHand(side, k, st)   the hand holding that cup at st.phones = k ('near': his right
//                                   hand on the near cup, 'far': his left on the far one)
//   RikuArms.rest(side)             hanging: the near hand by the walkman on his hip (out of the
//                                   frame), the far one down at the bag under his arm
//   RikuArms.mix(A, B, u, arc)      between two hands: the wrist eased along a bow of arc metres
//                                   (towards the camera), the axes turned, the poses blended
//   RikuArms.track(t, { k })        shot #08's provisional choreography (dev/riku-phones)
// What his far arm pins against his side, the video shop's flat kraft bag (three tapes in it),
// is drawn with that arm: st.arms.bag = false leaves it out.
//
// THE VIEW (worked out from the body and the camera, hands skill step 0). The camera is in front
// of him and a little to his right, at his eye's height; his body is turned 38° to our right, his
// head 35°. His right arm (the near one) is on our left, in front of his body: its shoulder is
// nearer the camera than his chest. His left (far) arm is on our right, its shoulder behind his
// chest's far edge.
//   The grip on a cup (both hands, mirrored): the palm flat on the cup's shell, the fingers
//   round its rim on the far side from the wrist, the thumb along its lower rim. Worn, the cup's
//   foam is on his ear and its shell faces out: the palm on the shell, the fingers going up and
//   back over the cup's back rim, the wrist at the cup's front and low, the forearm down and
//   forward to an elbow in front of his chest (as one covers one's ears). Round his neck (k 0) the
//   cups lie on his collarbones foam forward, so the same grip is a hand slid behind the cup,
//   palm forward against its shell, the fingers over its top rim towards his neck, the wrist at
//   its outer low side, the forearm down and out.
//   Handedness (Hand3: a right hand's thumb is at u × w, a left one's at w × u), worn: u = up and
//   back, w = his outward side. Right hand: (0.5 up − 0.85 forward) × right = −0.5 forward − 0.85
//   up, the thumb down and back, under the cup ✓ (a right palm on the right ear, fingers up: the
//   thumb points back). Left hand: left × (0.5 up − 0.85 forward) = the same, under the cup ✓.
//   At k 0: u = up and towards his neck, w = −n (back of the hand to his chest): the right thumb
//   at u × w = b/2 − 0.85 a, under the cup on its neck side ✓.
//   What the camera sees: the near hand worn is seen from the back of the hand (the knuckles'
//   row along the cup's back rim, the fingers going away over it, their tips hidden behind the
//   cup; the thumb under it); round his neck, the palm behind the cup with the fingertips over its
//   top rim towards us (nails) and the thumb under it. The far hand is behind his head and hair
//   worn (its fingers may show past the back of his head, its wrist under his jaw), and behind
//   the far cup round his neck.
// No reference of these views was at hand: the hands are Hand3's bodies seen from the shot's
// camera (hands skill step 4b).
const RikuArms = (() => {
    const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(a[0], a[1], a[2]), unit = (a) => mul(a, 1 / (len(a) || 1));
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const lerp = (a, b, u) => a + (b - a) * u, mix3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)], nlerp = (a, b, u) => unit(mix3(a, b, u));
    const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = (u) => { const c = clamp(u); return c * c * (3 - 2 * c); };
    const squareTo = (v, n) => unit(sub(v, mul(n, dot(v, n))));

    // his arms in the drawing's proportions (a big head on a slim boy): the upper arm from the
    // shoulder's joint to the elbow 0.25 m (the drawing's hanging arm has its elbow at the waist),
    // the forearm 0.215 (1.4 hands), the hand 0.153 m from the wrist to the middle fingertip, as
    // long as his face from the chin to the hairline (Hand3's 0.18 at 0.85); the T-shirt's sleeve
    // ends 0.095 m down the upper arm
    const ARM = { upper: 0.25, fore: 0.215, size: 0.85, hem: 0.095 };
    const NAIL = '#fbe3dc';
    // the light, the way towards it (Riku's: from the upper left of the screen and in front of him)
    const LIGHT_TO = unit([-0.4, 0.6, -0.7]);
    // (shadows are cast along a way nearer the camera's: Riku's SHADOW_TO; the light grazes his
    // chest's front, and the shadows it would throw there are long smears)
    const SHADOW_TO = unit([-0.25, 0.45, -0.86]);
    // The skin's shade side: the arms take the same light from further round to the left (as the
    // cel painter models a limb: from nearly in front Hand3's terminator is a sliver at the far
    // rim that its smoothing wipes out), and the shade from a little before the terminator. The
    // forearms get a shade side about a fifth of their width, the hands a shade down the side
    // of each finger and under the knuckles.
    const ARM_LIGHT = unit([-0.75, 0.5, -0.4]), SHADE_AT = 0.3;
    const R0 = Riku.rig(), { F: FB, R: RB, U: UP } = R0.body, SH = R0.shoulder;
    const MID = mul(add(SH.near, SH.far), 0.5);
    // his chest as a box (fitted to the drawing's torso: its sides land on the drawing's), what
    // the far arm goes behind; and the bag under his far arm, against his far side, its top edge
    // in his armpit
    // (its front face where the cups' backs lie on his collarbones: a hand on a cup is in front
    // of it; its far side face where the drawing's far side is)
    const TORSO = { c: add(add(add(MID, [0, -0.22, 0]), mul(FB, -0.045)), mul(RB, -0.01)), ax: [RB, UP, FB], h: [0.12, 0.24, 0.07] };
    const BAG = { c: add(add(add(MID, [0, -0.26, 0]), mul(RB, -0.1435)), mul(FB, -0.1)), ax: [RB, UP, FB], h: [0.0125, 0.15, 0.115] };
    // his chest's front as a plane (n · p = d), what the arms' shadows fall on
    const CHEST = { n: FB, d: dot(FB, add(TORSO.c, mul(FB, TORSO.h[2]))) };
    const SIDE = { near: { shoulder: SH.near, side: 'right', out: RB, sgn: 1 }, far: { shoulder: SH.far, side: 'left', out: mul(RB, -1), sgn: -1 } };
    // where each elbow goes when the arm folds (Hand3's swivel): with the hand low in front of
    // him, down at his side and a little out; with the hand at the cups and higher, the near one forward
    // and out (as one's is holding a phone) and the far one forward and down, tucked in against his
    // side (it pins the bag); between, by the wrist's height
    // (an elbow kept down at his side, a little back and out: the hanging arm's, the forearm swung)
    const DOWN = (S) => unit(add(add(mul(UP, -0.95), mul(FB, -0.25)), mul(S.out, 0.12)));
    const lowHigh = (W, S, lo, hi) => { const h = ease((W[1] - S[1] + 0.06) / 0.16); return unit(mix3(lo, hi, h)); };
    const SWIVEL = {
        near: (W) => lowHigh(W, SH.near, add(add(mul(FB, 0.2), mul(RB, 0.22)), mul(UP, -0.9)), add(add(mul(FB, 0.42), mul(RB, 0.7)), mul(UP, -0.55))),
        far: (W) => lowHigh(W, SH.far, add(add(mul(FB, 0.2), mul(RB, -0.22)), mul(UP, -0.9)), add(add(mul(FB, 0.55), mul(RB, 0.12)), mul(UP, -0.8))),
    };

    // --- the poses (Hand3's: [knuckle, middle, last joint, spread] per finger, degrees) -----------
    // The cup's grip: the palm flat on the shell's back, the knuckles' row at its rim, the fingers
    // bent over the rim (a hook round a disc 5 cm across and 1.8 cm deep), fanned along it; the
    // thumb out along the lower rim and in against it.
    const CUP = { index: [62, 48, 22, 10], middle: [66, 50, 22, 1], ring: [68, 50, 22, -8], little: [70, 48, 20, -17], thumb: { out: 48, down: 30, nail: [0.2, 0.55, 0.8], bend: [18, 24] } };
    // hanging, relaxed (the fingers a little more curled than Hand3's open hand)
    const HANG = { index: [16, 22, 10, 4], middle: [18, 26, 12, 0], ring: [20, 28, 12, -3], little: [22, 30, 12, -8], thumb: { out: 30, down: 30, nail: [0, 0.75, 0.66], bend: [12, 14] } };
    // The cup taken round his neck, from below: the palm on its foam, the knuckles' row at its
    // lower rim, the fingers up across the foam and hooked over its top rim (towards his neck),
    // the thumb out along its outer rim.
    const COVER = { index: [6, 72, 40, 7], middle: [6, 76, 40, 0], ring: [8, 76, 40, -6], little: [12, 72, 36, -12], thumb: { out: 46, down: 22, nail: [0.1, 0.6, 0.8], bend: [14, 20] } };
    // reaching (on the way up and down): the fingers together and bent a little at each joint
    const REACH = { index: [34, 44, 22, 1], middle: [38, 48, 24, 0], ring: [42, 50, 24, -2], little: [46, 50, 22, -5], thumb: { out: 24, down: 42, nail: [0.1, 0.7, 0.7], bend: [16, 20] } };
    const POSES = { cup: CUP, cover: COVER, hang: HANG, reach: REACH };
    // the point of the hand that lies on the cup's back: the palm's skin under the middle of the
    // palm (Hand3's own axes, metres at size 1)
    const PALM = [0.055, -0.004, -0.014], KNUCKLES = [0.08, -0.004, -0.017];

    const vOf = (side, u, w) => (side === 'left' ? cross(w, u) : cross(u, w));
    const wristFor = (at, u, w, side, anchor) => { const v = vOf(side, u, w), K = ARM.size; return sub(at, add(add(mul(u, anchor[0] * K), mul(v, anchor[1] * K)), mul(w, anchor[2] * K))); };

    /**
     * The hand holding a cup (side 'near' | 'far') at st.phones = k (st: the head's nod, tilt).
     * Round his neck the cup lies on his collarbone a hand's breadth from his shoulder: the hand
     * takes it from the front, the forearm across his chest from an elbow in front of it, the back
     * of the hand to us, the palm on the foam, the fingers up and out round the cup's outer rim.
     * As the cup goes up and turns its foam to his head, the hand turns the other way, a quarter
     * turn (the back of the hand from forward to his outward side) and the fingers from up-and-out
     * to up-and-back: the palm goes round the cup's outer rim onto its shell, and from two thirds
     * of the way up it is the worn grip (see above). The wrist stays in front of the cup, never
     * between it and his shoulder.
     */
    function cupHand(side, k, st = {}) {
        const F = Riku.cups(k, st)[side], S = SIDE[side], e = ease(k / 0.65);
        const w = nlerp(add(Riku.cups(0, st)[side].n, mul(S.out, 0.25)), S.out, e);
        const u = squareTo(nlerp(add(UP, mul(S.out, -0.12)), add(mul(UP, 0.5), mul(FB, -0.85)), e), w);
        // where the palm lies: the cup's outermost point the way the back of the hand faces (a
        // disc 1 cm thick: its face, its rim or its back)
        const Cc = sub(F.C, mul(F.n, 0.005)), wn = dot(w, F.n), wr = sub(w, mul(F.n, wn)), lr = len(wr);
        const at = add(add(add(Cc, mul(F.n, 0.005 * Math.sign(wn) * Math.min(1, Math.abs(wn) * 4))), lr > 1e-6 ? mul(wr, (F.rs * Math.min(1, lr * 1.6)) / lr) : [0, 0, 0]), mul(w, 0.0008));
        // (low on his neck the fingers lie across it from its near edge, the knuckles at the edge;
        // from halfway up the palm is on it)
        const p = ease((k - 0.45) / 0.3), anchor = PALM.map((a, i) => lerp(KNUCKLES[i], a, p));
        const ui = squareTo(u, F.n), at2 = sub(at, mul(ui, F.rs * 0.85 * (1 - p)));
        return { wrist: wristFor(at2, u, w, S.side, anchor), u, w, pose: Hand3.blend(COVER, CUP, p), cup: side };
    }
    /**
     * Hanging: the near hand down by the walkman on his near hip, the far one at the bag; with
     * o.hang, straight down at his sides as the drawing has them.
     */
    function rest(side, o = {}) {
        const S = SIDE[side], lift = o.lift ?? 0;
        if (o.hang) return { wrist: add(add(S.shoulder, mul(UP, -0.455)), mul(FB, 0.035)), u: unit(add(mul(UP, -1), mul(FB, 0.08))), w: S.out, pose: HANG, elbow: DOWN(S) };
        if (side === 'near') {
            // the forearm forward a little: the hand goes to the walkman clipped at his belt
            const wrist = add(add(add(S.shoulder, mul(UP, -0.43 + lift)), mul(FB, 0.09)), mul(RB, -0.015));
            return { wrist, u: unit(add(mul(UP, -1), mul(FB, 0.35))), w: unit(add(RB, mul(FB, 0.25))), pose: HANG, elbow: DOWN(S) };
        }
        const wrist = add(add(add(S.shoulder, mul(UP, -0.445 + lift)), mul(FB, 0.07)), mul(RB, 0.03));
        return { wrist, u: unit(add(mul(UP, -1), mul(FB, 0.25))), w: unit(add(mul(RB, -1), mul(FB, 0.2))), pose: HANG, elbow: DOWN(S) };
    }
    /**
     * On the way up from hanging to the cups: the forearm swung up from an elbow kept down at his
     * side, the fingers forward and up, loosely bent, the palm in (towards his middle).
     */
    function rise(side) {
        const S = SIDE[side], u = unit(add(mul(UP, 0.85), mul(FB, 0.5))), w = squareTo(add(S.out, mul(FB, 0.3)), u);
        const RE = globalThis.__RE && side === 'far' ? unit(add(add(mul(UP, globalThis.__RE[0]), mul(FB, globalThis.__RE[1])), mul(S.out, globalThis.__RE[2]))) : DOWN(S);
        return { wrist: add(add(add(S.shoulder, mul(UP, -0.16)), mul(FB, 0.15)), mul(S.out, -0.02)), u, w, pose: REACH, elbow: RE };
    }
    /**
     * On the way down from the ear: the hand let go of the cup and drops by his side, the elbow
     * down again, the fingers trailing down, the palm in (the near hand swings down out at his
     * side, not across his belly: a forearm pointing forward lies across him in this view).
     */
    function fall(side) {
        const S = SIDE[side], near = side === 'near';
        const u = unit(add(add(mul(UP, -1), mul(FB, near ? 0.2 : 0.15)), mul(S.out, near ? 0.35 : 0.1))), w = squareTo(add(S.out, mul(UP, near ? -0.3 : 0)), u);
        return { wrist: add(add(add(S.shoulder, mul(UP, -0.22)), mul(FB, near ? 0.03 : 0.03)), mul(S.out, near ? 0.1 : 0.075)), u, w, pose: near ? Hand3.blend(REACH, HANG, 0.5) : HANG, elbow: near ? unit(add(add(mul(UP, -0.9), mul(FB, -0.35)), mul(S.out, 0.1))) : DOWN(S) };
    }
    /**
     * Between two hands (of one side): the wrist eased along a bow of arc metres towards the
     * camera, the axes turned, the poses and the elbows' ways blended (lead > 1: the elbow gets
     * there first, as it does when the arm drops).
     */
    function mix(A, B, u, arc = 0, side, lead = 1) {
        const e = ease(u), bow = arc * Math.sin(Math.PI * e);
        const elb = (H) => H.elbow ?? (side ? SWIVEL[side](H.wrist) : null), eA = elb(A), eB = elb(B);
        return { wrist: add(mix3(A.wrist, B.wrist, e), mul(FB, bow)), u: nlerp(A.u, B.u, e), w: nlerp(A.w, B.w, e), pose: Hand3.blend(A.pose, B.pose, e), cup: e < 0.5 ? A.cup : B.cup, ...(eA && eB ? { elbow: nlerp(eA, eB, ease(u * lead)) } : {}) };
    }
    /**
     * Shot #08's provisional choreography at t (its own seconds, 0–3.8): both hands to the cups
     * round his neck (0–0.8), up with them over his ears (0.9–1.8, o.k the phones' k), held, then
     * the near hand down out of the frame to the walkman and the far one back to the bag (2.3–3.1).
     */
    function track(t, o = {}) {
        const k = o.k ?? 0, st = o.st ?? {};
        const at = (side) => {
            if (t < 0.4) return mix(rest(side, { hang: true }), rise(side), t / 0.4, 0.06, side);
            if (t < 0.8) return mix(rise(side), cupHand(side, 0, st), (t - 0.4) / 0.4, globalThis.__ARC ?? 0.02, side);
            if (t < 2.3) return cupHand(side, k, st);
            // (the near hand straight down and out of the frame, the fingers trailing; the far one
            // by his side to the bag)
            if (side === 'near') return t < 2.55 ? mix(cupHand(side, 1, st), fall(side), (t - 2.3) / 0.25, 0, side, 1.6) : mix(fall(side), rest(side), (t - 2.55) / 0.3, 0, side);
            if (t < 2.7) return mix(cupHand(side, 1, st), fall(side), (t - 2.3) / 0.4, 0.02, side, 1.6);
            return mix(fall(side), rest(side, { lift: 0.02 }), (t - 2.7) / 0.4, 0.01, side);
        };
        return { near: at('near'), far: at('far') };
    }

    // --- drawing -----------------------------------------------------------------------------
    // a box round a cup for Hand3 (what the hand goes behind): along its axis from the foam's
    // face to the shell's back, square across it with one side along the fingers' way (a box's
    // corners would cut fingertips off round the round rim)
    const cupBox = (F, u) => { const a = squareTo(u, F.n), b = cross(F.n, a); return { c: sub(F.C, mul(F.n, 0.0048)), ax: [F.n, a, b], h: [0.0052, F.rs * 0.96, F.rs * 0.96] }; };
    // the convex hull of points on the drawing
    function hull(pts) {
        const P = pts.map((p) => [p[0], p[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
        const lo = [], hi = [];
        for (const p of P) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
        for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; while (hi.length >= 2 && cr(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop(); hi.push(p); }
        return lo.slice(0, -1).concat(hi.slice(0, -1));
    }

    /**
     * The drawers Riku.close calls for st.arms (ctx: the drawing's g, x, y, s, st, k, L, rig, C).
     * Each arm: behind(g) (what is behind his chest: drawn before it), front(g) (the rest), and
     * cloth(g, 'shade' | 'lines') (what the raised arm does to the T-shirt), all in the drawing's
     * own units but for Hand3's, which draws in the frame's (Riku's transform is undone for it).
     */
    function prepare(arms, ctx) {
        const { x, y, s, st, k, L, rig, C } = ctx, U2 = rig.U2, cam = rig.cam, cups = Riku.cups(k, st);
        const out = {};
        for (const side of ['near', 'far']) {
            const H = arms[side];
            if (!H) continue;
            const S = SIDE[side];
            const arm = Hand3.place({ shoulder: S.shoulder, wrist: H.wrist, u: H.u, w: H.w, pose: H.pose, side: S.side, upper: ARM.upper, fore: ARM.fore, size: ARM.size, swivel: H.elbow ?? SWIVEL[side](H.wrist) });
            const E = arm.elbow, ua = unit(sub(E, S.shoulder));
            // how far the arm is raised from hanging (0 down, 1 level)
            const raise = clamp((dot(ua, UP) + 1) / 1);
            // --- the sleeve: from the armhole (on his side, fixed to the body) to the hem (round
            // the upper arm, square to it); the opening's inside shows when it faces us
            const hemC = add(S.shoulder, mul(ua, ARM.hem)), rH = 0.033;
            const hb = squareTo(Math.abs(dot(ua, FB)) < 0.8 ? FB : UP, ua), hc = cross(ua, hb);
            const hem = Array.from({ length: 24 }, (_, i) => { const t = (i / 24) * Math.PI * 2; return add(hemC, add(mul(hb, rH * Math.cos(t)), mul(hc, rH * Math.sin(t)))); });
            const holeC = add(add(S.shoulder, mul(UP, -0.014)), mul(S.out, -0.012));
            const hole = Array.from({ length: 24 }, (_, i) => { const t = (i / 24) * Math.PI * 2; return add(holeC, add(mul(UP, 0.042 * Math.cos(t)), mul(FB, 0.038 * Math.sin(t)))); });
            const tube = hull([...hem.map(U2), ...hole.map(U2)]);
            const toCam = unit(mul(hemC, -1)), opens = dot(ua, toCam) > 0.05;
            const hem2 = hem.map(U2);
            // (what of the arm is inside the sleeve: from behind the shoulder's joint to just short
            // of the hem, so the arm comes out from under it with no gap)
            const sleeveBox = { c: add(S.shoulder, mul(ua, (ARM.hem - 0.012) / 2)), ax: [ua, hb, hc], h: [(ARM.hem + 0.008) / 2, rH * 0.95, rH * 0.95] };
            const drawSleeve = (g) => {
                // the cloth's shade on the underside of the sleeve
                Cel.piece(g, { shape: tube, fill: C.shirt, seed: 'rs' + side, shade: [[shadeOf(tube, hem2, U2(add(S.shoulder, mul(UP, -0.06)))), C.shirtShade]] });
                if (L.mid) {
                    // the hem's stitching, a fold from the armpit
                    const lip = frontHalf(hem, hem2, toCam);
                    if (L.fine) stitchesAlong(g, lip, 'rh' + side);
                }
            };
            const inside = (g) => {
                if (!opens) return;
                Cel.piece(g, { shape: hem2, fill: '#4c6838', seed: 'ri' + side, line: { w: Cel.FINE } });
            };
            const lipOver = (g) => {
                if (!opens) return;
                // the hem's near edge passes in front of the arm coming out of it
                const lip = frontHalf(hem, hem2, toCam);
                if (lip.length > 2) Cel.line(g, lip, { w: Cel.LINE, seed: 'rl' + side, taper: [0.2, 0.2], tip: 0.3 });
            };
            const boxes = [sleeveBox];
            const F = cups[side];
            if (H.cup || dist(H.wrist, F.C) < 0.25) boxes.push(cupBox(F, H.u));
            if (side === 'far') { boxes.push(TORSO); if (arms.bag !== false) boxes.push(BAG); }
            // (Hand3 draws in the frame's units: Riku's transform is undone for it) the skin with
            // its shade side from the light, and its shadow on his chest's front (cast along the
            // light: computed with the drawing, laid by shadow() under the T-shirt's clip)
            const undo = (g, fn) => { g.save(); g.scale(1 / s, 1 / s); g.translate(-x, -y); fn(); g.restore(); };
            const armOf = (o) => ({ ...arm, bare: o.bare ?? Math.max(0.02, len(sub(hemC, E)) + 0.012) });
            const paint = (o) => ({ fill: C.skin, shade: C.skinShade, nail: NAIL, seed: 'rh' + side, light: ARM_LIGHT, shadeAt: SHADE_AT, behind: o.behind ?? boxes, shadow: { plane: CHEST, light: mul(SHADOW_TO, -1), alpha: 0 } });
            const hand = (g, o = {}) => undo(g, () => Hand3.draw(g, armOf(o), cam, paint(o)));
            const shadow = (g, col = C.shirtShade) => {
                const o = side === 'far' ? { bare: 0 } : {}, R = Hand3.drawing(armOf(o), cam, paint(o));
                if (!R.shadow || !R.shadow.length) return;
                const path = (loops, dx = 0, dy = 0) => { for (const sh of loops) { g.moveTo(sh[0][0] + dx, sh[0][1] + dy); for (let i = 1; i < sh.length; i++) g.lineTo(sh[i][0] + dx, sh[i][1] + dy); g.closePath(); } };
                undo(g, () => {
                    // only where it lies close under the arm (a hand on the cloth, a forearm
                    // across it): what is held far off his chest would throw its shadow far down
                    // it, a smear the drawing does not want. So it is clipped to the arm's own
                    // outline swept along the shadow's way for a few centimetres.
                    const reach = 0.035 * cam.f / 1.9, n = 8, sx = 0.49 * reach / n, sy = 0.87 * reach / n;
                    g.save();
                    g.beginPath();
                    for (let i = 0; i <= n; i++) path(R.skin, sx * i, sy * i);
                    g.clip('nonzero');
                    g.beginPath();
                    path(R.shadow);
                    g.fillStyle = col;
                    g.fill('nonzero');
                    g.restore();
                });
            };
            const cloth = (g, which) => clothOf(g, which, side, raise, L, arms.bag !== false);
            if (side === 'near') {
                out.near = {
                    arm, cloth, shadow,
                    front: (g) => {
                        if (opens) { drawSleeve(g); inside(g); hand(g); lipOver(g); } else { hand(g); drawSleeve(g); }
                    },
                };
            } else {
                out.far = {
                    arm, cloth, shadow,
                    // behind his chest: the bag, the sleeve and the whole arm (his chest covers
                    // what of them it is in front of)
                    behind: (g) => {
                        if (arms.bag !== false) bag(g, C, U2, L);
                        drawSleeve(g);
                        hand(g, { behind: boxes.filter((b) => b !== TORSO) });
                        if (globalThis.__OV) hand(g, { behind: boxes.filter((b) => b !== TORSO), bare: 0 });
                    },
                    // in front of his chest (under his head and hair): what of the arm is not
                    // behind the chest (the TORSO box hides the rest), drawn again over it, the
                    // same arm as behind so its shade is the same (Riku.close clips it to the
                    // drawn chest grown by its outline)
                    front: (g) => { hand(g); if (globalThis.__OV) hand(g, { bare: 0 }); },
                };
            }
        }
        return out;
    }
    const dist = (a, b) => len(sub(a, b));
    // the half of the hem ring nearer the camera, as points of the drawing (from one side of
    // the opening's outline to the other)
    function frontHalf(hem, hem2, toCam) {
        const c = mul(hem.reduce((a, p) => add(a, p), [0, 0, 0]), 1 / hem.length);
        const near = hem.map((p) => dot(sub(p, c), toCam) > 0);
        const s0 = near.findIndex((v, i) => v && !near[(i + hem.length - 1) % hem.length]);
        if (s0 < 0) return [];
        const out = [];
        for (let i = 0; i <= hem.length; i++) { const j = (s0 + i) % hem.length; if (!near[j] && i > 0) { out.push(hem2[j]); break; } out.push(hem2[j]); }
        return out;
    }
    // the tube's shade: the part of it below the line from the hem's middle to a point under the
    // shoulder (the underside of the sleeve)
    function shadeOf(tube, hem2, under) {
        const hc = hem2.reduce((a, p) => [a[0] + p[0] / hem2.length, a[1] + p[1] / hem2.length], [0, 0]);
        const dx = hc[0] - under[0], dy = hc[1] - under[1], dl = Math.hypot(dx, dy) || 1, nx = -dy / dl, ny = dx / dl;
        // (the side of the line further down the screen is the shade's)
        const sg = ny > 0 ? 1 : -1, off = 6;
        const a = [under[0] + nx * sg * off - dx * 0.5, under[1] + ny * sg * off - dy * 0.5], b = [hc[0] + nx * sg * off + dx * 0.6, hc[1] + ny * sg * off + dy * 0.6];
        return [[...a, 1], [...b, 1], [b[0] + nx * sg * 200, b[1] + ny * sg * 200, 1], [a[0] + nx * sg * 200, a[1] + ny * sg * 200, 1]];
    }
    function stitchesAlong(g, pts, seed) {
        const P = Cel.path(pts), n = 6;
        for (let i = 0; i < n; i++) {
            const a = Cel.along(P, (i + 0.2) / n), b = Cel.along(P, (i + 0.7) / n), d = 2.2;
            Cel.line(g, [[a[0] - a[2] * d, a[1] - a[3] * d], [(a[0] + b[0]) / 2 - a[2] * d, (a[1] + b[1]) / 2 - a[3] * d], [b[0] - b[2] * d, b[1] - b[3] * d]], { w: Cel.FINE * 0.8, seed: seed + i, taper: [0.3, 0.3], tip: 0.3, press: 0 });
        }
    }
    // What the arm does to the T-shirt on his side (raise: 0 hanging): hanging, the drawing's own
    // folds from the armpit; raised, the cloth pulled up from his side into the armpit (folds
    // fanning down from it, the side under the arm turned from the light) and, the higher it goes,
    // across his chest; on the far side, the bag pressed under the arm creases the cloth over it.
    function clothOf(g, which, side, raise, L, bag) {
        const r = ease((raise - 0.15) / 0.5);
        const f = (spec, seed, o) => Cel.line(g, spec, { w: Cel.FINE, seed, taper: [0.15, 0.6], tip: 0.12, ...o });
        if (side === 'near') {
            if (which === 'shade') {
                // the side of his chest under the raised arm, turned from the light; hanging, the
                // shade the arm throws down his side (the drawing's)
                if (r > 0) Cel.fill(g, [[-156, 205, 1], [-146, 214], [-141, 240], [-142, 300], [-139, 380], [-137, 510], [-170, 510, 1], [-170, 205, 1]], Riku.C.shirtShade);
                else Cel.fill(g, [[-152, 205, 1], [-140, 212.5], [-133.5, 240], [-134.5, 300], [-130, 400], [-128, 510], [-165, 510, 1], [-165, 240, 1]], Riku.C.shirtShade);
            } else if (L.mid) {
                if (r <= 0) {
                    f([[-147, 204], [-132, 197], [-116, 194.5]], 'f1');
                    f([[-145.5, 214], [-132, 216.5], [-120.5, 223]], 'f2', { taper: [0.15, 0.6] });
                    f([[-135, 177], [-113, 171.5], [-92, 174]], 'f3', { taper: [0.3, 0.5] });
                    f([[-128, 240], [-120.5, 268], [-122.5, 298]], 'f9', { taper: [0.3, 0.5] });
                    return;
                }
                f([[-150, 214], [-136, 226 - 6 * r], [-118, 246 - 10 * r]], 'rc1');
                f([[-152, 236], [-138, 256 - 6 * r], [-121, 284 - 8 * r]], 'rc2', { taper: [0.2, 0.6] });
                f([[-149, 200], [-140, 192], [-126, 190]], 'rc3', { taper: [0.1, 0.6] });
                // pulled across his chest towards the raised arm
                const q = ease((r - 0.35) / 0.5);
                if (q > 0) {
                    f([[-140, 206], [-120 + 6 * q, 214 - 4 * q], [-96 + 10 * q, 228 - 8 * q]], 'rc6', { taper: [0.15, 0.7] });
                    f([[-143, 258], [-128, 282 - 6 * q], [-114 + 4 * q, 312 - 12 * q]], 'rc7', { taper: [0.2, 0.7] });
                }
            }
            return;
        }
        if (which !== 'lines' || !L.mid) return;
        if (r <= 0) {
            f([[89, 209], [78, 201.5], [66, 199.5]], 'f4');
            f([[88.5, 218], [79, 222], [71.5, 230]], 'f5', { taper: [0.15, 0.6] });
        } else {
            f([[89, 214], [79, 206 - 4 * r], [66, 203 - 6 * r]], 'rc4');
            f([[88, 236], [79, 240 - 4 * r], [70, 248 - 6 * r]], 'rc5', { taper: [0.2, 0.6] });
        }
        if (bag) {
            // over the bag's top edge under his arm (less as the elbow comes off it)
            const p = 1 - 0.6 * r;
            f([[89, 262], [80, 264 + 2 * p], [69 + 4 * r, 263 + 4 * p]], 'rb1', { taper: [0.1, 0.7] });
            f([[88.5, 287], [81, 292 + 2 * p], [73 + 3 * r, 298 + 3 * p]], 'rb2', { taper: [0.1, 0.7] });
        }
    }
    // The video shop's flat kraft bag against his far side: what shows of it past his chest is
    // its edge and the strip of its face beyond his chest's far side; its top edge folded over.
    function bag(g, C, U2, L) {
        const B = BAG, corner = (a, b, c) => add(B.c, add(add(mul(B.ax[0], a * B.h[0]), mul(B.ax[1], b * B.h[1])), mul(B.ax[2], c * B.h[2])));
        const all = [];
        for (const a of [-1, 1]) for (const b of [-1, 1]) for (const c of [-1, 1]) all.push(U2(corner(a, b, c)));
        const KRAFT = '#c9a173', KRAFT_SHADE = '#a8804f';
        // its front edge (its face towards his chest is the rest of what shows)
        const edge = [corner(1, 1, 1), corner(-1, 1, 1), corner(-1, -1, 1), corner(1, -1, 1)].map(U2);
        Cel.piece(g, { shape: hull(all), fill: KRAFT, seed: 'bg', shade: [[edge.map((p) => [p[0], p[1], 1]), KRAFT_SHADE]] });
        if (L.mid) {
            // the fold along its top, and a crease across its face
            const fold = [corner(1, 0.86, -1), corner(1, 0.88, 0), corner(1, 0.86, 1)].map(U2);
            Cel.line(g, fold, { w: Cel.FINE, seed: 'bgf', taper: [0.2, 0.4], tip: 0.2 });
            Cel.line(g, [corner(1, 0.2, 0.4), corner(1, -0.1, 0.8), corner(1, -0.35, 1)].map(U2), { w: Cel.FINE, seed: 'bgc', taper: [0.4, 0.5], tip: 0.2 });
        }
    }
    return { ARM, POSES, TORSO, BAG, SWIVEL, cupHand, rise, fall, rest, mix, track, prepare };
})();
