// i-ran · intro A · «The counter» (29.5–34.5 s), drawn for real, on the held tone (Song.INTRO).
//
// The counter top as Riku sees it, standing at it (sets/videoshop.js, its `counter` view): the
// clerk across it, cut at the chest by the frame (cast/clerk.js), his forearms and hands on the
// counter. He stamps Riku's member card, gives it back across the mat, and puts the three tapes
// in the shop's paper bag: he holds the bag's mouth up with his right hand while his left drags
// the pile in, then pushes the bag over to Riku.
//
// Every move is a thing in the room's metres: the stamp is in his right hand and lands on the
// card's next free box; his left hand's fingertips hold the card down while it is stamped and
// slide it to Riku; the pile goes where his left hand drags it, and the bag's front sheet rises
// where his right hand lifts it. His hands come out of his arms, his arms out of his shoulders,
// and his chest comes forward when he reaches far (Clerk.shoulders). Hand3 draws each forearm
// and hand from the view's camera, whatever the pose.
//
// Needs Cel, CelPaint, Song, Seg/Stage, Sky, VideoShop, Hand3, Clerk.
(() => {
    const I = Song.INTRO, T0 = I.tone2, T1 = 34.5;
    const P = CelPaint, { clamp, ease } = Stage, lerp = (a, b, u) => a + (b - a) * u;
    const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
    const unit = (a) => mul(a, 1 / (Math.hypot(a[0], a[1], a[2]) || 1)), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const twos = (t, at = 0) => at + Math.floor((t - at) * 12 + 1e-6) / 12;
    const K = VideoShop.counter, TOP = K.CT.top, PILE_H = 3 * K.CASE.h, RAD = Math.PI / 180;

    // ---- where things are, over the shot (s: seconds into it)
    // a track of keys [s, value]: eased from one to the next (numbers or arrays)
    const track = (keys) => (s) => {
        if (s <= keys[0][0]) return keys[0][1];
        for (let i = 1; i < keys.length; i++) if (s <= keys[i][0]) {
            const [a, A] = keys[i - 1], [b, B] = keys[i], u = ease((s - a) / (b - a));
            return Array.isArray(A) ? A.map((x, j) => lerp(x, B[j], u)) : lerp(A, B, u);
        }
        return keys[keys.length - 1][1];
    };
    const CARD0 = { x: K.CARD.x, z: K.CARD.z, rot: K.CARD.rot }, CARD1 = { x: -1.495, z: -0.06, rot: 171 };
    const cardAt = (s) => { const [x, z, rot] = track([[0.95, [CARD0.x, CARD0.z, CARD0.rot]], [1.55, [CARD1.x, CARD1.z, CARD1.rot]]])(s); return { x, z, rot }; };
    const PILE0 = { x: K.REST.tapes.x, z: K.REST.tapes.z, rot: K.REST.tapes.rot }, PILE1 = { x: K.BAG.x + 0.0445, z: K.BAG.z, rot: 2 }, PUSH = 0.18;
    const BAG0 = { x: K.BAG.x, z: K.BAG.z, rot: K.BAG.rot };
    const bagAt = (s) => ({ ...BAG0, x: BAG0.x + PUSH * ease(clamp((s - 3.95) / 0.6)) });
    const pileAt = (s) => { const [x, z, rot] = track([[2.7, [PILE0.x, PILE0.z, PILE0.rot]], [3.55, [PILE1.x, PILE1.z, PILE1.rot]]])(s); return { x: x + (bagAt(s).x - BAG0.x), z, rot }; };
    // the bag's mouth, held up by his left hand on its side away from his right (its two sides
    // are glued: it opens in an arch from seam to seam, highest under his fingers); he lets it go
    // once the pile is half in, and the sheet comes down on the pile
    const LIFT_V = 0.74, LIFT_H = 0.12;
    const liftAt = (s) => track([[2.4, 0], [2.7, LIFT_H], [3.12, LIFT_H], [3.3, 0]])(s);
    const mouth = (s, h = 0) => { const B = bagAt(s), a = B.rot * RAD, q = (LIFT_V - 0.5) * K.BAG.wide, p = K.BAG.len / 2; return [B.x + p * Math.cos(a) - q * Math.sin(a), TOP + h, B.z + p * Math.sin(a) + q * Math.cos(a)]; };
    // the stamp: on its pad, or in his hand; the card's box it lands on
    const PADFOOT = [K.REST.stamp.x, K.REST.stamp.y, K.REST.stamp.z], BOX = K.cardBox(CARD0);
    const up = (p, h, dx = 0, dz = 0) => [p[0] + dx, p[1] + h, p[2] + dz];
    // a place on the card in its own shares (u across, v down it), wherever it lies
    const onCard = (at, u, v) => { const a = at.rot * RAD, p = (u - 0.5) * K.CARD.w, q = (v - 0.5) * K.CARD.d; return [at.x + p * Math.sin(a) + q * Math.cos(a), TOP + 0.004, at.z + p * Math.cos(a) - q * Math.sin(a)]; };
    // on the pile's top, a share of the way from its back (his side) to its front edge, at a share across
    const onPile = (at, f, w = 0.5, h = 0) => { const a = at.rot * RAD, p = (w - 0.5) * K.CASE.w, q = (f - 0.5) * K.CASE.d; return [at.x + p * Math.sin(a) + q * Math.cos(a), TOP + PILE_H + h, at.z + p * Math.cos(a) - q * Math.sin(a)]; };

    // ---- his hands: a key is { s, pose, by, at, yaw, pitch, roll, arc }
    //   by: which point of the hand goes to `at`: 'grip' the foot of the stamp it holds (Hand3.GRIP),
    //       'index' the index's pad, 'pinch' between the thumb's and the index's pads, 'palm' the
    //       palm's skin under the knuckles
    //   yaw: the fingers' way, from straight at Riku (+x) towards our right (+z), degrees; pitch:
    //   down; roll: the hand turned about its own length (the thumb's side up)
    const P_ = Hand3.POSES;
    const anchor = (pose, by) => {
        if (by === 'grip') return [Hand3.GRIP.u, Hand3.GRIP.v, Hand3.GRIP.w];
        if (by === 'palm') return [0.064, -0.002, -0.0135];
        const L = Hand3.local(pose);
        if (by === 'index') return L.pads.index;
        return mul(add(L.pads.index, L.pads.thumb), 0.5);
    };
    function handOf(k, side) {
        const y = k.yaw * RAD, p = (k.pitch ?? 0) * RAD, r = (k.roll ?? 0) * RAD * (side === 'left' ? -1 : 1);
        const u = [Math.cos(p) * Math.cos(y), -Math.sin(p), Math.cos(p) * Math.sin(y)], w0 = [Math.sin(p) * Math.cos(y), Math.cos(p), Math.sin(p) * Math.sin(y)];
        const sd = cross(u, w0), w = add(mul(w0, Math.cos(r)), mul(sd, Math.sin(r))), v = side === 'left' ? cross(w, u) : cross(u, w);
        const an = anchor(k.pose, k.by);
        return { wrist: sub(k.at, add(add(mul(u, an[0]), mul(v, an[1])), mul(w, an[2]))), u, w, pose: k.pose };
    }
    const nlerp = (a, b, u) => unit([lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)]);
    // the hand between its keys: the wrist eased along (lifted on an arc), the axes turned, the pose blended
    const handAt = (keys, side) => (s) => {
        const ks = keys(s);
        let i = ks.findIndex((k) => k.s > s);
        if (i < 0) return handOf(ks[ks.length - 1], side);
        if (i === 0) return handOf(ks[0], side);
        const A = handOf(ks[i - 1], side), B = handOf(ks[i], side), u = ease((s - ks[i - 1].s) / (ks[i].s - ks[i - 1].s)), arc = (ks[i].arc ?? 0) * Math.sin(Math.PI * u);
        return { wrist: add(add(mul(A.wrist, 1 - u), mul(B.wrist, u)), [0, arc, 0]), u: nlerp(A.u, B.u, u), w: nlerp(A.w, B.w, u), pose: Hand3.blend(A.pose, B.pose, u) };
    };
    // his right hand: the stamp from its pad to the card and back; then the pile dragged into the
    // bag by its front edge (the pile's half on our left), and the bag pushed over to Riku, the
    // palm on its back half and the fingers along it towards him
    const right = handAt((s) => [
        { s: 0, pose: P_.grip, by: 'grip', at: up(PADFOOT, 0.04), yaw: 10, roll: -90 },
        { s: 0.42, pose: P_.grip, by: 'grip', at: up(BOX, 0.035), yaw: 6, roll: -90, arc: 0.03 },
        { s: 0.54, pose: P_.grip, by: 'grip', at: BOX, yaw: 6, roll: -90 },
        { s: 0.84, pose: P_.grip, by: 'grip', at: BOX, yaw: 4, roll: -88 },
        { s: 1.04, pose: P_.grip, by: 'grip', at: up(BOX, 0.045), yaw: 6, roll: -90 },
        { s: 1.42, pose: P_.grip, by: 'grip', at: up(PADFOOT, 0.03), yaw: 10, roll: -90, arc: 0.02 },
        { s: 1.54, pose: P_.grip, by: 'grip', at: PADFOOT, yaw: 10, roll: -90 },
        { s: 1.76, pose: P_.open, by: 'grip', at: up(PADFOOT, 0.03, -0.03), yaw: 14, roll: -70 },
        { s: 2.26, pose: P_.drag, by: 'palm', at: onPile(PILE0, 0.66, 0.3, 0.035), yaw: 22, pitch: 4, arc: 0.03 },
        { s: 2.46, pose: P_.drag, by: 'palm', at: onPile(PILE0, 0.66, 0.3, 0.001), yaw: 22, pitch: 4 },
        { s: 2.7, pose: P_.drag, by: 'palm', at: onPile(PILE0, 0.66, 0.3, 0.001), yaw: 22, pitch: 4 },
        { s: 3.55, pose: P_.drag, by: 'palm', at: onPile(PILE1, 0.66, 0.3, 0.004), yaw: 18, pitch: 4 },
        { s: 3.74, pose: P_.open, by: 'palm', at: onPile(PILE1, 0.2, 0.42, 0.04), yaw: 14, pitch: 2 },
        { s: 3.96, pose: P_.flat, by: 'palm', at: onPile(PILE1, 0.22, 0.42, 0.004), yaw: 14, pitch: 2 },
        { s: 4.56, pose: P_.flat, by: 'palm', at: add(onPile(PILE1, 0.22, 0.42, 0.004), [PUSH, 0, 0]), yaw: 12, pitch: 2 },
        { s: 4.8, pose: P_.flat, by: 'palm', at: add(onPile(PILE1, 0.1, 0.42, 0.05), [PUSH, 0, 0]), yaw: 12, pitch: 4 },
    ], 'right');
    // his left hand: two fingertips on the card's corner while it is stamped, the card slid to
    // Riku; then the bag's mouth held up while the pile goes in (the bag is on his left); then
    // it rests on the counter beside the bag
    const corner = (at) => onCard(at, 0.15, 0.12);
    const left = handAt((s) => [
        { s: 0, pose: P_.press, by: 'index', at: corner(CARD0), yaw: -18, pitch: 14 },
        { s: 0.95, pose: P_.press, by: 'index', at: corner(CARD0), yaw: -18, pitch: 14 },
        { s: 1.55, pose: P_.press, by: 'index', at: corner(CARD1), yaw: -14, pitch: 14 },
        { s: 1.72, pose: P_.open, by: 'index', at: up(corner(CARD1), 0.035, -0.02), yaw: -12, pitch: 8 },
        { s: 2.24, pose: Hand3.blend(P_.open, P_.pinch, 0.5), by: 'pinch', at: up(mouth(s), 0.025, 0.012), yaw: -6, pitch: 30, roll: 20, arc: 0.03 },
        { s: 2.4, pose: P_.pinch, by: 'pinch', at: up(mouth(s), 0.003, 0.004), yaw: -6, pitch: 30, roll: 20 },
        { s: 2.7, pose: P_.pinch, by: 'pinch', at: up(mouth(s), LIFT_H, -0.01), yaw: -4, pitch: 38, roll: 20 },
        { s: 3.12, pose: P_.pinch, by: 'pinch', at: up(mouth(s), LIFT_H - 0.004, -0.012), yaw: -4, pitch: 38, roll: 20 },
        { s: 3.3, pose: P_.open, by: 'pinch', at: up(mouth(s), PILE_H + 0.05, -0.03), yaw: -4, pitch: 25, roll: 10 },
        { s: 3.9, pose: P_.flat, by: 'palm', at: [-1.85, TOP + 0.004, 0.405], yaw: -10, pitch: 2 },
    ], 'left');
    // his chest comes forward when a hand reaches far, and over towards it
    const leanAt = (R, L) => { const far = Math.max(R.wrist[0], L.wrist[0]); return { x: clamp((far + 1.79) * 0.5, 0, 0.1), z: clamp((R.wrist[2] + L.wrist[2]) * 0.5 - Clerk.AT.z, -0.06, 0.06) * 0.35 }; };
    const SWING = { right: [0.15, -1, -0.55], left: [0.15, -1, 0.55] };
    const armOf = (H, side, sh) => Hand3.place({ shoulder: sh, wrist: H.wrist, u: H.u, w: H.w, pose: H.pose, side, upper: Clerk.ARM.upper, fore: Clerk.ARM.fore, size: Clerk.ARM.size, swivel: SWING[side] });

    /** Everything that moves in the shot at s, in the room's metres (the dev sheets read it too). */
    function stateAt(s) {
        const R = right(s), L = left(s), lean = leanAt(R, L), [shR, shL] = Clerk.shoulders(lean);
        const held = s < 1.6, stampFoot = held ? add(R.wrist, add(add(mul(R.u, Hand3.GRIP.u), mul(cross(R.u, R.w), Hand3.GRIP.v)), mul(R.w, Hand3.GRIP.w))) : PADFOOT;
        return { s, held, lean, arms: { right: armOf(R, 'right', shR), left: armOf(L, 'left', shL) }, stamp: { x: stampFoot[0], y: Math.max(stampFoot[1], TOP + 0.003), z: stampFoot[2] }, stamped: s >= 0.6, card: cardAt(s), pile: pileAt(s), bag: bagAt(s), lift: liftAt(s) };
    }

    // ---- the shot
    const L = (col, k) => VideoShop.under(col, k);
    function counter(g, t, env) {
        const s = twos(t, T0) - T0, S = stateAt(s), c = K.cam();
        VideoShop.back(g, env, 'counter', t, { mid: (gg, cc) => Clerk.body(gg, cc, L, { lean: S.lean }), stamped: S.stamped, card: S.card, rest: false });
        // the bag, the pile going into it, the bag's front sheet over what is in
        const [u0, v0] = K.bagUV(S.bag, S.pile.x - K.CASE.d / 2, S.pile.z - K.CASE.w / 2), [u1, v1] = K.bagUV(S.bag, S.pile.x + K.CASE.d / 2, S.pile.z + K.CASE.w / 2);
        // (what is in it padded by a cell of the sheet's grid all round, or the sheet, drawn
        // between its grid's points, dips under the pile's top edges and the pile shows through)
        const inside = u0 < 1 ? { u0: Math.max(0, u0 - 0.08), u1: Math.min(1, u1), v0: v0 - 0.06, v1: v1 + 0.06, h: PILE_H + 0.003 } : null, lift = S.lift > 0 ? { v: LIFT_V, h: S.lift } : null;
        K.bag(g, c, S.bag, { part: 'under', lift, inside });
        K.tapes(g, env, c, S.pile, { shadow: !inside });
        K.bag(g, c, S.bag, { part: 'over', lift, inside });
        K.stamp(g, c, S.stamp, { fist: S.held && L(P.C(Clerk.C.skinShade), 0.3), shadow: { ...Clerk.SHADOW, floor: S.held ? TOP + 0.001 : S.stamp.y } });
        // his arms: the one further from us first. Each hand's shadow falls on what is under its
        // palm: the pile (in the bag or not) or the counter
        const floorOf = (A) => { const p = add(A.wrist, mul(A.frame.u, 0.06)), [pu, pv] = [(p[0] - S.pile.x) / K.CASE.d + 0.5, (p[2] - S.pile.z) / K.CASE.w + 0.5]; return pu > -0.1 && pu < 1.1 && pv > -0.05 && pv < 1.05 ? TOP + PILE_H + (inside ? 0.004 : 0) : TOP; };
        Clerk.arm(g, c, S.arms.right, L, { seed: 'cr', solid: S.held, floor: floorOf(S.arms.right) });
        Clerk.arm(g, c, S.arms.left, L, { seed: 'cl', floor: floorOf(S.arms.left) });
    }

    const SHOTS = [[T0, T1, 'The counter', counter]];
    Seg.counter = {
        from: T0, to: T1,
        shots: SHOTS.map(([a, b, name]) => [a, b, name]),
        draw(g, t, env) { counter(g, t, env); },
        post: () => ({}),
        stateAt,
    };
})();
