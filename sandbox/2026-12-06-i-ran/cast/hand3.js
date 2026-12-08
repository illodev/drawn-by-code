// A hand built from its body. Global: Hand3. Needs Cel.
//
// A hand comes out of an arm and the arm out of a body, and a shot sees it from where its
// camera stands: its view is never chosen, and never borrowed from a drawing of another view.
// So this hand is a thing in the set's own metres. It hangs from the figure's shoulder (upper
// arm, forearm, wrist), every digit has its bones and joints, and the drawing is what the
// shot's camera sees of it: the outline, the lines where one part passes in front of another
// or two fingers lie against each other, the nails where the back of a fingertip shows, one
// shade tone. Turn the body, move the camera or bend a finger and the drawing follows.
//
// The plan (metres; a RIGHT hand, a left one is its mirror): u towards the fingertips, v
// towards the thumb's side, w out of the back of the hand; the origin is the wrist.
// A slim boy's hand, 0.18 m from the wrist to the middle fingertip, in the cel manner: long
// fingers that taper to a small round tip, the middle finger longer than the back of the hand.
//
// The world is the sets': x to the right, y up, z into the picture.
const Hand3 = (() => {
    const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(a[0], a[1], a[2]), unit = (a) => mul(a, 1 / (len(a) || 1));
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const comb = (a, ka, b, kb) => [a[0] * ka + b[0] * kb, a[1] * ka + b[1] * kb, a[2] * ka + b[2] * kb];
    const lerp = (a, b, u) => a + (b - a) * u, RAD = Math.PI / 180;

    // ------------------------------------------------------------------ the bones
    // Each finger: its knuckle on the hand, the lengths of its three bones, its half
    // thickness at the knuckle's head, at its root, at its two joints and at its tip.
    const FINGERS = {
        index: { at: [0.084, 0.0265, 0.003], long: [0.039, 0.024, 0.0195], r: [0.0100, 0.0090, 0.0080, 0.0067, 0.0056] },
        middle: { at: [0.086, 0.0065, 0.005], long: [0.042, 0.027, 0.0195], r: [0.0102, 0.0092, 0.0082, 0.0069, 0.0058] },
        ring: { at: [0.081, -0.0125, 0.003], long: [0.039, 0.025, 0.019], r: [0.0096, 0.0087, 0.0077, 0.0065, 0.0054] },
        little: { at: [0.072, -0.030, -0.001], long: [0.030, 0.019, 0.017], r: [0.0088, 0.0077, 0.0068, 0.0057, 0.0048] },
    };
    const ORDER = ['index', 'middle', 'ring', 'little'];
    // The thumb: its root at the heel of the hand, its bone inside the hand and its two free bones.
    const THUMB = { at: [0.016, 0.021, -0.011], long: [0.040, 0.030, 0.0245], r: [0.0140, 0.0104, 0.0088, 0.0066] };
    // The bones of the back of the hand, from the wrist to each knuckle, and the two pads of the palm.
    const ROOTS = [[0.010, 0.014, 0.001], [0.010, 0.004, 0.002], [0.010, -0.006, 0.001], [0.010, -0.016, -0.001]], ROOT_R = 0.0122;
    const PADS = [[[0.014, -0.017, -0.010], [0.056, -0.029, -0.008], 0.0125, 0.0098]];
    // The forearm: half widths [share of it from the elbow, across, deep], a slim boy's (the figure kit's, Mob)
    const FORE = [[0, 0.0275, 0.0255], [0.4, 0.0258, 0.0232], [0.78, 0.0204, 0.0166], [1, 0.019, 0.015]];

    // ------------------------------------------------------------------ the poses
    // A finger: how far each of its joints is bent [knuckle, middle, last] and how far it is
    // spread to the thumb's side, in degrees. The thumb: where its inner bone goes from the
    // wrist (out: to its side, down: under the palm), which way its nail faces (a hint in the
    // hand's u, v, w), and its two joints.
    const POSES = {
        // an open hand at rest
        open: { index: [12, 16, 8, 4], middle: [14, 18, 9, 0], ring: [16, 20, 10, -3], little: [18, 22, 10, -8], thumb: { out: 38, down: 26, nail: [0, 0.75, 0.66], bend: [10, 12] } },
        // reading along a row with a fingertip: the index out, its tip pressed on the thing (it
        // bows back at the last joint); the other three folded easily under the hand, their
        // middle knuckles forward (a wall in front leaves them no room to hang open); the
        // thumb easy at the index's side
        read: { index: [12, 8, -8, 3], middle: [52, 92, 44, 0], ring: [56, 94, 46, -2], little: [60, 92, 44, -5], thumb: { out: 20, down: 16, nail: [0, 0.82, 0.57], bend: [8, 12] } },
        // the index hooked over the top of something, to pull it down and out; the others fold out of its way
        hook: { index: [-4, 46, 36, 3], middle: [58, 94, 46, 0], ring: [62, 96, 48, -2], little: [66, 94, 46, -5], thumb: { out: 24, down: 20, nail: [0, 0.82, 0.57], bend: [10, 16] } },
        // pointing: the index out, the other three folded into the palm, the thumb closed along them
        point: { index: [10, 5, -4, 3], middle: [80, 104, 72, 0], ring: [83, 106, 72, -1], little: [86, 104, 68, -3], thumb: { out: 2, down: 14, nail: [0, 0.95, 0.3], bend: [8, 18] } },
        // a fist round a date stamp's turned handle, held upright with the thumb's side up (as
        // one stamps): the handle runs across the palm (GRIP: where it is in the hand's axes),
        // the index round its top under the cap, the middle round the bulb, the ring round the
        // bulb's lower half, the little finger round the neck; the brass body and the rubber
        // stand out under the little finger, and the thumb closes the fist round the handle's
        // far side (from above, the handle's top shows in the gap between it and the index).
        // Fitted to the handle's profile by a search: every finger's bones touch it or stand
        // off it by less than their own width, none goes into it
        grip: { index: [68, 80, 80, 0], middle: [64, 75, 70, 0], ring: [56, 75, 70, 0], little: [40, 55, 75, 0], thumb: { out: 18, down: 50, nail: [0, 0.4, -0.9], bend: [40, 32] } },
        // two fingertips holding a card down: index and middle out and a little curved, their
        // pads on the thing; the ring and little fingers easy and higher; the thumb in, easy
        // along the index's side (out of the way of whatever the other hand does on the card)
        press: { index: [24, 26, 8, 4], middle: [26, 28, 10, 0], ring: [36, 46, 24, -3], little: [42, 52, 26, -8], thumb: { out: 14, down: 30, nail: [0, 0.8, 0.6], bend: [12, 16] } },
        // thumb and index closing on an edge (a sheet, a bag's mouth): the index curved, its
        // pad on the thumb's; the other three folded easily behind it
        pinch: { index: [44, 60, 10, 4], middle: [52, 66, 36, 0], ring: [58, 74, 40, -3], little: [64, 78, 40, -7], thumb: { out: 14, down: 27, nail: [0.25, 0.75, 0.6], bend: [10, 10] } },
        // a hand laid flat on something to push it along, or resting on the counter: the palm
        // and the fingers on it, a little apart and easy; the thumb out at the index's side and
        // lying on it too (an open hand's thumb hangs a hand's depth under the palm: on a
        // surface that is through it, and from above it is gone)
        flat: { index: [6, 8, 4, 5], middle: [6, 8, 4, 0], ring: [8, 10, 5, -4], little: [10, 12, 6, -9], thumb: { out: 44, down: -3, nail: [0, 0.5, 0.86], bend: [4, 6] } },
        // a hand laid on a box to drag it: the palm on its top, the fingers over its edge and
        // down the side they pull by; the thumb along the other side
        drag: { index: [16, 48, 34, 4], middle: [18, 50, 36, 0], ring: [20, 50, 34, -4], little: [24, 48, 30, -9], thumb: { out: 34, down: 30, nail: [0, 0.8, 0.6], bend: [8, 10] } },
    };
    // where the grip holds: the handle's axis runs along +v (towards the thumb's side, the
    // knob's way) through (u, w); the stamp's foot (its rubber) is at v
    const GRIP = { u: 0.08, v: -0.078, w: -0.028 };
    const blend = (A, B, u) => {
        const out = {};
        for (const k of ORDER) out[k] = A[k].map((a, i) => lerp(a, B[k][i], u));
        out.thumb = { out: lerp(A.thumb.out, B.thumb.out, u), down: lerp(A.thumb.down, B.thumb.down, u), nail: A.thumb.nail.map((a, i) => lerp(a, B.thumb.nail[i], u)), bend: A.thumb.bend.map((a, i) => lerp(a, B.thumb.bend[i], u)) };
        return out;
    };

    // The hand in its own axes: every bone as [from, to, half thickness at each end], with
    // the digit it belongs to (0: the hand itself, 1–4: index to little finger, 5: the thumb),
    // which of the digit's bones it is, and the way its back faces (for the nail).
    function skeleton(pose, size = 1) {
        const B = [], tips = {}, K = size;
        const bone = (a, b, ra, rb, g, s, q = {}) => B.push({ a: mul(a, K), b: mul(b, K), ra: ra * K, rb: rb * K, g, s, ...q });
        ORDER.forEach((name, i) => {
            const F = FINGERS[name], [m, p, d, sp] = pose[name].map((x) => x * RAD);
            bone(ROOTS[i], F.at, ROOT_R, F.r[0], 0, 0);
            let dir = [Math.cos(sp), Math.sin(sp), 0], dn = [0, 0, 1], at = F.at;
            // the knuckle: a round of the finger's own on the head of its bone. The skin near
            // it is that knuckle's, and where the skin of two knuckles meets there is ink: the
            // short marks between the knuckles of a hand seen from its back
            bone(add(F.at, [0, 0, 0.0009]), add(F.at, [0.0006, 0, 0.0009]), F.r[0] + 0.0005, F.r[0] + 0.0005, i + 1, 3);
            [m, p, d].forEach((th, s) => {
                const c = Math.cos(th), sn = Math.sin(th), nd = comb(dir, c, dn, -sn), nn = comb(dn, c, dir, sn), to = add(at, mul(nd, F.long[s]));
                bone(at, to, F.r[s + 1], F.r[s + 2], i + 1, s, s === 2 ? { last: true, dir: nd, dn: nn } : {});
                at = to; dir = nd; dn = nn;
            });
            tips[name] = { at: mul(at, K), dir, dn, r: F.r[4] * K };
        });
        {
            const T = pose.thumb, o = T.out * RAD, dw = T.down * RAD;
            let dir = [Math.cos(o) * Math.cos(dw), Math.sin(o) * Math.cos(dw), -Math.sin(dw)], dn = unit(sub(T.nail, mul(dir, dot(T.nail, dir)))), at = add(THUMB.at, mul(dir, THUMB.long[0]));
            bone(THUMB.at, at, THUMB.r[0], THUMB.r[1], 0, 0);
            // the web: skin from the thumb's knuckle to the side of the hand under the index's
            bone(add(at, mul(dir, -0.006)), [0.058, 0.021, -0.004], 0.0068, 0.0062, 0, 0);
            T.bend.forEach((b, s) => {
                const th = b * RAD, c = Math.cos(th), sn = Math.sin(th), nd = comb(dir, c, dn, -sn), nn = comb(dn, c, dir, sn), to = add(at, mul(nd, THUMB.long[s + 1]));
                bone(at, to, THUMB.r[s + 1], THUMB.r[s + 2], 5, s === 0 ? 0 : 2, s === 1 ? { last: true, dir: nd, dn: nn } : {});
                at = to; dir = nd; dn = nn;
            });
            tips.thumb = { at: mul(at, K), dir, dn, r: THUMB.r[3] * K };
        }
        for (const [a, b, ra, rb] of PADS) bone(a, b, ra, rb, 0, 0);
        return { bones: B, tips };
    }
    /** Where a fingertip's pad touches, in the hand's own axes. */
    const padOf = (sk, name) => { const t = sk.tips[name]; return add(t.at, comb(t.dn, -0.78 * t.r, t.dir, 0.42 * t.r)); };

    // ------------------------------------------------------------------ the arm
    // The hand's axes at the end of a forearm that points along fa. roll: 0 the palm down, 90
    // the thumb up (degrees); ext: the wrist bent back; dev: the hand turned to the thumb's side.
    function frameOf(fa, o = {}) {
        const up = Math.abs(fa[1]) > 0.97 ? [0, 0, -1] : [0, 1, 0], d0 = unit(sub(up, mul(fa, dot(up, fa))));
        // a right hand, palm down, pointing away from us has its thumb on our left
        const r0 = o.side === 'left' ? cross(d0, fa) : cross(fa, d0), ro = (o.roll ?? 0) * RAD, ex = (o.ext ?? 0) * RAD, dv = (o.dev ?? 0) * RAD;
        const r1 = comb(r0, Math.cos(ro), d0, Math.sin(ro)), d1 = comb(d0, Math.cos(ro), r0, -Math.sin(ro));
        const f2 = comb(fa, Math.cos(ex), d1, Math.sin(ex)), d2 = comb(d1, Math.cos(ex), fa, -Math.sin(ex));
        const f3 = comb(f2, Math.cos(dv), r1, Math.sin(dv)), r3 = comb(r1, Math.cos(dv), f2, -Math.sin(dv));
        return { u: f3, v: r3, w: d2, v0: r1, w0: d1 };
    }
    const elbowOf = (S, W, U, F, sw) => {
        const d0 = sub(W, S), d = Math.min(len(d0), (U + F) * 0.995), dir = unit(d0), x = (U * U - F * F + d * d) / (2 * d), h = Math.sqrt(Math.max(0, U * U - x * x));
        return add(S, comb(dir, x, unit(sub(sw, mul(dir, dot(sw, dir)))), h));
    };
    /**
     * An arm that puts a fingertip on a place. o:
     *   shoulder, to (the place, in the world's metres), tip ('index'), upper, fore (the bones' lengths)
     *   pose, size, side ('right'), roll, ext, dev (frameOf), swivel (where the elbow goes: a direction)
     * Returns the arm: { shoulder, elbow, wrist, frame, pose, size, side }.
     */
    function reach(o) {
        const sk = skeleton(o.pose, o.size ?? 1), pad = padOf(sk, o.tip ?? 'index'), sw = o.swivel ?? [o.side === 'left' ? -0.35 : 0.35, -1, -0.15];
        let fa = unit(sub(o.to, o.shoulder)), E, W, fr;
        for (let i = 0; i < 16; i++) {
            fr = frameOf(fa, o);
            W = sub(o.to, add(add(mul(fr.u, pad[0]), mul(fr.v, pad[1])), mul(fr.w, pad[2])));
            E = elbowOf(o.shoulder, W, o.upper, o.fore, sw);
            fa = unit(sub(W, E));
        }
        W = add(E, mul(fa, o.fore));    // (a place out of reach: the arm is straight and the finger short of it)
        return { shoulder: o.shoulder, elbow: E, wrist: W, frame: frameOf(fa, o), pose: o.pose, size: o.size ?? 1, side: o.side ?? 'right' };
    }
    /** An arm held as given: the wrist's place, u the way the fingers go, w the way the back of the hand faces. */
    function held(o) {
        const u = unit(o.u), w = unit(sub(o.w, mul(u, dot(o.w, u)))), v = o.side === 'left' ? cross(w, u) : cross(u, w);
        return { shoulder: null, elbow: sub(o.wrist, mul(u, o.fore ?? 0.248)), wrist: o.wrist, frame: { u, v, w, v0: v, w0: w }, pose: o.pose, size: o.size ?? 1, side: o.side ?? 'right' };
    }
    /**
     * An arm whose hand is placed as a whole (a grip on a handle, a palm on a box): the wrist's
     * place, u the way the fingers go, w the way the back of the hand faces; the elbow is
     * found from the shoulder (upper, fore, swivel as in reach).
     */
    function place(o) {
        const u = unit(o.u), w = unit(sub(o.w, mul(u, dot(o.w, u)))), v = o.side === 'left' ? cross(w, u) : cross(u, w);
        const sw = o.swivel ?? [o.side === 'left' ? -0.35 : 0.35, -1, -0.15], E = elbowOf(o.shoulder, o.wrist, o.upper, o.fore, sw), fa = unit(sub(o.wrist, E));
        // (the forearm's own sides: the hand's, square to the forearm)
        const v0 = unit(sub(v, mul(fa, dot(v, fa)))), w0 = o.side === 'left' ? cross(fa, v0) : cross(v0, fa);
        return { shoulder: o.shoulder, elbow: E, wrist: o.wrist, frame: { u, v, w, v0, w0 }, pose: o.pose, size: o.size ?? 1, side: o.side ?? 'right' };
    }
    /** A place in the hand's own axes (u, v, w from the wrist, metres) put in the world for an arm. */
    const onHand = (arm, p) => { const fr = arm.frame; return add(arm.wrist, add(add(mul(fr.u, p[0]), mul(fr.v, p[1])), mul(fr.w, p[2]))); };
    /** The hand of a pose in its own axes: every bone, and each digit's tip and pad. */
    const local = (pose, size = 1) => { const sk = skeleton(pose, size), pads = {}; for (const k in sk.tips) pads[k] = padOf(sk, k); return { bones: sk.bones, tips: sk.tips, pads }; };

    /** The arm's pieces in the world: the forearm from the elbow, the hand, every digit. */
    function build(arm) {
        const sk = skeleton(arm.pose, arm.size), fr = arm.frame, W = arm.wrist, at = (p) => add(W, add(add(mul(fr.u, p[0]), mul(fr.v, p[1])), mul(fr.w, p[2]))), vec = (p) => add(add(mul(fr.u, p[0]), mul(fr.v, p[1])), mul(fr.w, p[2]));
        const prims = sk.bones.map((b) => ({ a: at(b.a), b: at(b.b), ra: b.ra, rb: b.rb, g: b.g, s: b.s, last: !!b.last, dir: b.dir && vec(b.dir), dn: b.dn && vec(b.dn) }));
        // the forearm: two rails side by side (it is wider than deep, most of all at the wrist)
        const fa = unit(sub(W, arm.elbow)), L = len(sub(W, arm.elbow)), K = arm.size;
        for (let i = 0; i < FORE.length - 1; i++) for (const sd of [-1, 1]) {
            const [t0, a0, b0] = FORE[i], [t1, a1, b1] = FORE[i + 1];
            prims.push({ a: add(add(arm.elbow, mul(fa, t0 * L)), mul(fr.v0, sd * (a0 - b0) * K)), b: add(add(arm.elbow, mul(fa, t1 * L)), mul(fr.v0, sd * (a1 - b1) * K)), ra: b0 * K, rb: b1 * K, g: 0, s: 0 });
        }
        // the bare upper arm above the elbow (arm.bare metres of it, towards the shoulder): one
        // round piece that melts into the forearm, so the elbow is a joint and not two shapes
        // meeting at a corner (a sleeve over the rest is the figure's, passed as a box it goes behind)
        if (arm.bare && arm.shoulder) {
            const ua = unit(sub(arm.shoulder, arm.elbow));
            prims.push({ a: arm.elbow, b: add(arm.elbow, mul(ua, arm.bare)), ra: 0.0275 * K, rb: 0.032 * K, g: 0, s: 0 });
        }
        // the bone at the wrist, on the little finger's side of its back
        prims.push({ a: at([-0.012 * K, -0.0142 * K, 0.0085 * K]), b: at([-0.006 * K, -0.0152 * K, 0.009 * K]), ra: 0.0072 * K, rb: 0.0068 * K, g: 0, s: 0 });
        const tips = {};
        for (const k in sk.tips) tips[k] = { at: at(sk.tips[k].at), pad: at(padOf(sk, k)), dir: vec(sk.tips[k].dir), dn: vec(sk.tips[k].dn), r: sk.tips[k].r };
        return { prims, tips, arm };
    }

    // ------------------------------------------------------------------ what the camera sees
    // The pieces are round cones that melt into each other where skin is one (a finger's
    // bones, a finger's root into the hand); two digits never melt: between them is a line.
    const KP = 0.011, KW = 0.0065, KC = 0.0028, BIG = 1e3;
    const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
    const N = 20;       // numbers kept for a piece
    function pack(prims) {
        const D = new Float64Array(prims.length * N);
        prims.forEach((p, i) => {
            const o = i * N, ba = sub(p.b, p.a), l2 = dot(ba, ba) || 1e-12, rr = p.ra - p.rb, c = mul(add(p.a, p.b), 0.5);
            D.set([p.a[0], p.a[1], p.a[2], ba[0], ba[1], ba[2], l2, 1 / l2, p.ra, p.rb, rr, l2 - rr * rr, p.g, p.s, c[0], c[1], c[2], Math.sqrt(l2) / 2 + Math.max(p.ra, p.rb) + KP], o);
        });
        return D;
    }
    // the distance from (x, y, z) to the skin, among the pieces of `list`; M.id: 0 the hand, or 8 × digit + bone
    const M = { id: 0, kn: 0 }, dP = new Float64Array(6), dM = new Float64Array(6), dD = new Float64Array(6), dK = new Float64Array(6), NEAR_KNUCKLE = 0.0024;
    function map(D, list, n, x, y, z) {
        let palm = BIG;
        dP.fill(BIG); dM.fill(BIG); dD.fill(BIG); dK.fill(BIG);
        for (let q = 0; q < n; q++) {
            const o = list[q] * N, pax = x - D[o], pay = y - D[o + 1], paz = z - D[o + 2], bx = D[o + 3], by = D[o + 4], bz = D[o + 5], l2 = D[o + 6], il2 = D[o + 7], r1 = D[o + 8], rr = D[o + 10], a2 = D[o + 11];
            const yy = pax * bx + pay * by + paz * bz, zz = yy - l2, vx = pax * l2 - bx * yy, vy = pay * l2 - by * yy, vz = paz * l2 - bz * yy, x2 = vx * vx + vy * vy + vz * vz, y2 = yy * yy * l2, z2 = zz * zz * l2, k = Math.sign(rr) * rr * rr * x2;
            let d;
            if (Math.sign(zz) * a2 * z2 > k) d = Math.sqrt(x2 + z2) * il2 - D[o + 9];
            else if (Math.sign(yy) * a2 * y2 < k) d = Math.sqrt(x2 + y2) * il2 - r1;
            else d = (Math.sqrt(x2 * a2 * il2) + yy * rr) * il2 - r1;
            const g = D[o + 12], s = D[o + 13];
            if (g === 0) palm = smin(palm, d, KP);
            else if (s === 0) dP[g] = d;
            else if (s === 3) dK[g] = d;
            else if (s === 1) dM[g] = d;
            else dD[g] = d;
        }
        let best = palm, id = 0, kn = 0, kd = NEAR_KNUCKLE;
        for (let g = 1; g < 6; g++) {
            if (dK[g] < kd) { kd = dK[g]; kn = g; }
            const p = Math.min(dP[g], dK[g]), m = dM[g], e = dD[g], raw = Math.min(p, m, e);
            if (raw > 0.03) { if (raw < best) best = raw; continue; }
            const d = smin(smin(smin(palm, p, KW), m, KC), e, KC);
            if (d < best) { best = d; id = palm < raw ? 0 : g * 8 + (raw === p ? 0 : raw === m ? 1 : 2); }
        }
        M.id = id; M.kn = kn;
        return best;
    }
    // a box in the way (something the hand goes behind): c its centre, ax its three axes (unit), h its half sizes
    const boxD = (b, x, y, z) => {
        const px = x - b.c[0], py = y - b.c[1], pz = z - b.c[2];
        const qx = Math.abs(px * b.ax[0][0] + py * b.ax[0][1] + pz * b.ax[0][2]) - b.h[0], qy = Math.abs(px * b.ax[1][0] + py * b.ax[1][1] + pz * b.ax[1][2]) - b.h[1], qz = Math.abs(px * b.ax[2][0] + py * b.ax[2][1] + pz * b.ax[2][2]) - b.h[2];
        return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0);
    };

    /**
     * The camera's picture of the pieces, a sample per unit of the frame: for each sample what
     * it hits (255: nothing, 254: something in the way), how far, the light on it, a nail.
     * cam: { eye, f, cx, cy } looking down +z (the sets' views); o.light: the way to the light;
     * o.behind: boxes it goes behind; o.frame: [x0, y0, x1, y1] the part of the picture wanted.
     */
    function picture(model, cam, o = {}) {
        const prims = model.prims, D = pack(prims), E = cam.eye, f = cam.f, Lt = unit(o.light ?? [-0.35, 0.8, -0.5]), boxes = o.behind ?? [];
        const [fx0, fy0, fx1, fy1] = o.frame ?? [-12, -12, 1452, 1092];
        let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
        const scr = prims.map((p, i) => {
            const c = [D[i * N + 14], D[i * N + 15], D[i * N + 16]], R = D[i * N + 17], dz = Math.max(0.05, c[2] - E[2] - R * 0.5), s = f / dz, X = cam.cx + (f * (c[0] - E[0])) / (c[2] - E[2]), Y = cam.cy - (f * (c[1] - E[1])) / (c[2] - E[2]), rr = R * s * 1.08 + 2;
            x0 = Math.min(x0, X - rr); x1 = Math.max(x1, X + rr); y0 = Math.min(y0, Y - rr); y1 = Math.max(y1, Y + rr);
            return { X, Y, rr, near: len(sub(c, E)) - R, far: len(sub(c, E)) + R };
        });
        x0 = Math.floor(Math.max(x0, fx0)); y0 = Math.floor(Math.max(y0, fy0)); x1 = Math.ceil(Math.min(x1, fx1)); y1 = Math.ceil(Math.min(y1, fy1));
        const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0), TS = 12, tw = Math.ceil(w / TS), th = Math.ceil(h / TS);
        const tiles = Array.from({ length: tw * th }, () => []);
        scr.forEach((p, i) => {
            const a = Math.max(0, Math.floor((p.X - p.rr - x0) / TS)), b = Math.min(tw - 1, Math.floor((p.X + p.rr - x0) / TS)), c = Math.max(0, Math.floor((p.Y - p.rr - y0) / TS)), d = Math.min(th - 1, Math.floor((p.Y + p.rr - y0) / TS));
            for (let j = c; j <= d; j++) for (let k = a; k <= b; k++) tiles[k + j * tw].push(i);
        });
        const id = new Uint8Array(w * h).fill(255), depth = new Float32Array(w * h), lit = new Float32Array(w * h), nv = new Float32Array(w * h), nail = new Uint8Array(w * h), kn = new Uint8Array(w * h), nx = new Float32Array(w * h), ny = new Float32Array(w * h), nz = new Float32Array(w * h);
        const e = 0.0003, C = { t: 0, kn: 0, dx: 0, dy: 0, dz: 0 }, bounds = tiles.map((list) => { let near = 1e9, far = 0; for (const i of list) { near = Math.min(near, scr[i].near); far = Math.max(far, scr[i].far); } return [near, far]; });
        // what the ray through (X, Y) of the frame hits: 255 nothing, 254 something in the way, or the skin (C.t: how far)
        const cast = (X, Y, tile) => {
            const list = tiles[tile], n = list.length, [near, far] = bounds[tile];
            let dx = (X - cam.cx) / f, dy = -(Y - cam.cy) / f, dz = 1;
            const dl = Math.hypot(dx, dy, 1);
            dx /= dl; dy /= dl; dz /= dl;
            C.dx = dx; C.dy = dy; C.dz = dz;
            let t = Math.max(0.01, near);
            for (let st = 0; st < 90 && t < far; st++) {
                const px = E[0] + dx * t, py = E[1] + dy * t, pz = E[2] + dz * t;
                let d = map(D, list, n, px, py, pz), box = false;
                for (const b of boxes) { const db = boxD(b, px, py, pz); if (db < d) { d = db; box = true; } }
                if (d < 0.00012) {
                    C.t = t;
                    if (!box) { map(D, list, n, px, py, pz); C.kn = M.kn; return M.id; }
                    // a thing in the way: it hides the skin only where there is skin behind
                    // it. With none behind, the ray has left the hand (the thing is behind
                    // the hand there, and the hand's own outline is inked against it).
                    for (; st < 90 && t < far; st++) {
                        const ds = map(D, list, n, E[0] + dx * t, E[1] + dy * t, E[2] + dz * t);
                        if (ds < 0.00012) return 254;
                        t += ds * 0.92;
                    }
                    return 255;
                }
                t += d * 0.92;
            }
            return 255;
        };
        for (let tj = 0; tj < th; tj++) for (let ti = 0; ti < tw; ti++) {
            const tile = ti + tj * tw, list = tiles[tile], n = list.length;
            if (!n) continue;
            for (let j = tj * TS; j < Math.min(h, tj * TS + TS); j++) for (let i = ti * TS; i < Math.min(w, ti * TS + TS); i++) {
                const q = i + j * w, hid = cast(x0 + i + 0.5, y0 + j + 0.5, tile);
                // (a thing in the way keeps how far it is: o.frontInk compares it with the skin beside it)
                if (hid >= 250) { id[q] = hid; if (hid === 254) depth[q] = C.t; continue; }
                kn[q] = C.kn;
                const t = C.t, dx = C.dx, dy = C.dy, dz = C.dz, px = E[0] + dx * t, py = E[1] + dy * t, pz = E[2] + dz * t;
                const gx = map(D, list, n, px + e, py, pz) - map(D, list, n, px - e, py, pz), gy = map(D, list, n, px, py + e, pz) - map(D, list, n, px, py - e, pz), gz = map(D, list, n, px, py, pz + e) - map(D, list, n, px, py, pz - e), gl = Math.hypot(gx, gy, gz) || 1;
                id[q] = hid; depth[q] = t; nx[q] = gx / gl; ny[q] = gy / gl; nz[q] = gz / gl;
                lit[q] = (gx * Lt[0] + gy * Lt[1] + gz * Lt[2]) / gl;
                nv[q] = -(gx * dx + gy * dy + gz * dz) / gl;
                // a nail: the back of a digit's last bone, from a round base to the fingertip's end
                if (hid >= 8 && (hid & 7) === 2) {
                    let P = null;
                    for (const k of list) if (prims[k].last && prims[k].g === hid >> 3) P = prims[k];
                    if (P) {
                        const L = len(sub(P.b, P.a)), rel = [px - P.a[0], py - P.a[1], pz - P.a[2]], al = dot(rel, P.dir) / L, ax = comb(rel, 1, P.dir, -al * L), rl = len(ax) || 1, up = dot(ax, P.dn) / rl, sdv = Math.sqrt(Math.max(0, 1 - up * up));
                        if (up > 0.5 && al > 0.36 + 0.3 * sdv * sdv && al < 1 + (0.62 * P.rb) / L) nail[q] = 1;
                    }
                }
            }
        }
        // The forearm's shade is one simple shape, as a cel painter draws it. Under a grazing
        // light the terminator follows every swell of the elbow and of the muscles, and close to
        // the camera that is a row of waves along the arm. So the light on the arm (from 5 cm
        // above the wrist, all of it from 9 cm) is smoothed over about 3 cm of its own skin.
        // The hand's light is left as it is.
        const A = model.arm;
        if (A && A.elbow && A.wrist) {
            const ax = unit(sub(A.elbow, A.wrist)), wt = new Float32Array(w * h), on = new Uint8Array(w * h);
            let dsum = 0, dn = 0;
            for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
                const q = i + j * w;
                if (id[q] >= 250) continue;
                const rx = (x0 + i + 0.5 - cam.cx) / f, ry = -(y0 + j + 0.5 - cam.cy) / f, rl = Math.hypot(rx, ry, 1), t = depth[q];
                const a = dot([E[0] + (rx / rl) * t - A.wrist[0], E[1] + (ry / rl) * t - A.wrist[1], E[2] + t / rl - A.wrist[2]], ax);
                if (a > 0.02) on[q] = 1;
                const u = Math.min(1, Math.max(0, (a - 0.05) / 0.04));
                wt[q] = u * u * (3 - 2 * u);
                if (wt[q] > 0) { dsum += t; dn++; }
            }
            // (o.armLight: the arm's own light for its cel shade, the hand keeping o.light: a light
            // from our side and above leaves a hanging arm one flat band, where a painter still puts
            // a band of shade on its side away from the light)
            if (o.armLight) {
                const La = unit(o.armLight);
                for (let q = 0; q < w * h; q++) if (wt[q] > 0) lit[q] += (nx[q] * La[0] + ny[q] * La[1] + nz[q] * La[2] - lit[q]) * wt[q];
            }
            if (dn) {
                // a box blur of the arm's samples only, twice across and twice down (about a Gaussian)
                const r = Math.max(2, Math.round((0.03 * f) / (dsum / dn))), val = new Float32Array(w * h), cnt = new Float32Array(w * h);
                for (let q = 0; q < w * h; q++) if (on[q]) { val[q] = lit[q]; cnt[q] = 1; }
                const pass = (horiz) => {
                    const lines = horiz ? h : w, n = horiz ? w : h, st = horiz ? 1 : w, v2 = new Float32Array(w * h), c2 = new Float32Array(w * h);
                    for (let l = 0; l < lines; l++) {
                        const base = horiz ? l * w : l;
                        let sv = 0, sc = 0;
                        for (let k = 0; k < Math.min(n, r + 1); k++) { sv += val[base + k * st]; sc += cnt[base + k * st]; }
                        for (let k = 0; k < n; k++) {
                            v2[base + k * st] = sv; c2[base + k * st] = sc;
                            const add1 = k + r + 1, sub1 = k - r;
                            if (add1 < n) { sv += val[base + add1 * st]; sc += cnt[base + add1 * st]; }
                            if (sub1 >= 0) { sv -= val[base + sub1 * st]; sc -= cnt[base + sub1 * st]; }
                        }
                    }
                    val.set(v2); cnt.set(c2);
                };
                pass(true); pass(false); pass(true); pass(false);
                for (let q = 0; q < w * h; q++) if (wt[q] > 0 && cnt[q] > 0) lit[q] += (val[q] / cnt[q] - lit[q]) * wt[q];
                // (o.armBand: the share of the arm's skin in shade, kept the same as the arm turns
                // under the light, as a painter keeps the band's width from drawing to drawing: the
                // arm's light is moved so that share of it falls under the shade's mark)
                if (o.armBand) {
                    const vals = [];
                    for (let q = 0; q < w * h; q++) if (wt[q] > 0.99) vals.push(lit[q]);
                    if (vals.length > 20) {
                        vals.sort((p1, p2) => p1 - p2);
                        const s2 = (o.shadeAt ?? 0.08) - vals[Math.min(vals.length - 1, Math.floor(vals.length * o.armBand))];
                        for (let q = 0; q < w * h; q++) if (wt[q] > 0) lit[q] += s2 * wt[q];
                    }
                }
            }
        }
        // Where, between two neighbouring samples that differ, the change is: the share of the
        // way from the first to the second, found by halving (the ink and the paint then run
        // between the samples, not on their grid).
        const tv = new Float32Array(w * h).fill(-1), thz = new Float32Array(w * h).fill(-1);
        const between = (a, b, vert) => {
            const A = id[a], Bb = id[b], fa = A < 250, fb = Bb < 250, ta = depth[a], tb = depth[b], jump = fa && fb && Math.abs(ta - tb) > 0.0012;
            const i = a % w, j = (a - i) / w, tile = Math.min(tw - 1, Math.floor(i / TS)) + Math.min(th - 1, Math.floor(j / TS)) * tw;
            let lo = 0, hi = 1;
            for (let k = 0; k < 5; k++) {
                const m = (lo + hi) / 2, c = cast(x0 + i + 0.5 + (vert ? 0 : m), y0 + j + 0.5 + (vert ? m : 0), tile);
                const likeA = fa !== fb ? (c < 250) === fa : c >= 250 ? false : jump ? Math.abs(C.t - ta) < Math.abs(C.t - tb) : c >> 3 === A >> 3;
                if (likeA) lo = m; else hi = m;
            }
            return (lo + hi) / 2;
        };
        // (from sample (i, j) to the one on its right; to the one under it)
        const same = (a, b) => (id[a] === id[b] || (id[a] < 250 && id[b] < 250 && id[a] >> 3 === id[b] >> 3)) && Math.abs(depth[a] - depth[b]) < 0.0012;
        const tauV = (i, j) => { const q = i + j * w; if (tv[q] < 0) tv[q] = same(q, q + 1) ? 0.5 : between(q, q + 1, false); return tv[q]; };
        const tauH = (i, j) => { const q = i + j * w; if (thz[q] < 0) thz[q] = same(q, q + w) ? 0.5 : between(q, q + w, true); return thz[q]; };
        return { x0, y0, w, h, id, depth, lit, nv, nail, kn, nx, ny, nz, foot: (z) => z / f, tauV, tauH, front: !!o.frontInk };
    }

    // ------------------------------------------------------------------ from samples to lines
    // Is there ink between two neighbouring samples? Where the skin stops, where one part
    // passes in front of another (a jump in depth that the skin's own slope does not
    // explain), where two digits touch, where a folded finger lies on the palm.
    function inkBetween(B, a, b) {
        const A = B.id[a], C = B.id[b], fa = A < 250, fb = C < 250;
        if (!fa && !fb) return 0;
        // (2: the outline, against what is round it. Against a thing in the way, none: its own edge
        // cuts the skin there and it inks that, unless (o.frontInk) the skin is in front of it there,
        // as a thumb lying on a page with the rest of the hand behind the page beside it: that is the
        // skin's own outline, against the page)
        if (fa !== fb) return (fa ? C : A) === 254 ? (B.front && (fa ? B.depth[a] : B.depth[b]) < (fa ? B.depth[b] : B.depth[a]) - 0.002 ? 2 : 0) : 2;
        const za = B.depth[a], zb = B.depth[b], foot = B.foot((za + zb) / 2), slope = foot / Math.max(0.12, Math.min(B.nv[a], B.nv[b]));
        if (Math.abs(za - zb) > 0.0022 + 2.4 * slope) return 1;
        const ga = A >> 3, gb = C >> 3;
        if (ga !== gb && ga && gb) return 1;
        if (B.kn[a] && B.kn[b] && B.kn[a] !== B.kn[b]) return 1;
        if (ga !== gb && ((ga && (A & 7)) || (gb && (C & 7))) && B.nx[a] * B.nx[b] + B.ny[a] * B.ny[b] + B.nz[a] * B.nz[b] < 0.55) return 1;
        return 0;
    }
    // Laplacian smoothing of a path that runs on a square lattice
    function soften(pts, closed, passes = 5) {
        let P = pts;
        for (let k = 0; k < passes; k++) {
            const n = P.length, Q = new Array(n);
            for (let i = 0; i < n; i++) {
                if (!closed && (i === 0 || i === n - 1)) { Q[i] = P[i]; continue; }
                const a = P[(i - 1 + n) % n], b = P[(i + 1) % n];
                Q[i] = [(a[0] + 2 * P[i][0] + b[0]) / 4, (a[1] + 2 * P[i][1] + b[1]) / 4];
            }
            P = Q;
        }
        return P;
    }
    const thin = (pts, closed) => pts.filter((p, i) => i % 2 === 0 || (!closed && i === pts.length - 1));
    /** The ink of a picture: paths in the frame's units, each { pts, closed, free: [start, end] (does it end in the open?) }. */
    function inkOf(B) {
        const { w, h } = B, W1 = w + 1, V = new Uint8Array(W1 * h), Hz = new Uint8Array(w * (h + 1));
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
            const q = i + j * w;
            if (i + 1 < w) V[i + 1 + j * W1] = inkBetween(B, q, q + 1);
            if (j + 1 < h) Hz[i + (j + 1) * w] = inkBetween(B, q, q + w);
        }
        // the lattice's corners: (i, j) with its four ways out: 0 up, 1 right, 2 down, 3 left
        const has = (i, j, d) => (d === 0 ? j > 0 && V[i + (j - 1) * W1] : d === 1 ? i < w && Hz[i + j * w] : d === 2 ? j < h && V[i + j * W1] : i > 0 && Hz[i - 1 + j * w]);
        const take = (i, j, d) => { if (d === 0) V[i + (j - 1) * W1] = 0; else if (d === 1) Hz[i + j * w] = 0; else if (d === 2) V[i + j * W1] = 0; else Hz[i - 1 + j * w] = 0; };
        const deg = (i, j) => (has(i, j, 0) ? 1 : 0) + (has(i, j, 1) ? 1 : 0) + (has(i, j, 2) ? 1 : 0) + (has(i, j, 3) ? 1 : 0);
        const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0], paths = [], deg0 = new Uint8Array(W1 * (h + 1));
        for (let j = 0; j <= h; j++) for (let i = 0; i <= w; i++) deg0[i + j * W1] = deg(i, j);
        // the place of change on the piece of lattice that leaves corner (i, j) the way d
        const mid = (i, j, d) => (d === 0 ? [i - 0.5 + B.tauV(i - 1, j - 1), j - 0.5] : d === 2 ? [i - 0.5 + B.tauV(i - 1, j), j + 0.5] : d === 1 ? [i + 0.5, j - 0.5 + B.tauH(i, j - 1)] : [i - 0.5, j - 0.5 + B.tauH(i - 1, j - 1)]);
        const at = (i, j, d) => (d === 0 ? V[i + (j - 1) * W1] : d === 1 ? Hz[i + j * w] : d === 2 ? V[i + j * W1] : Hz[i - 1 + j * w]);
        const walk = (i, j, d) => {
            const i0 = i, j0 = j, pts = deg0[i + j * W1] > 2 ? [[i, j]] : [];
            let pieces = 0, rim = 0;            // (its pieces, and how many of them are the outline)
            for (;;) {
                pts.push(mid(i, j, d));
                pieces++; if (at(i, j, d) === 2) rim++;
                take(i, j, d);
                i += DX[d]; j += DY[d];
                const n = deg(i, j);
                // (it goes on only through a corner that never was a junction)
                if (n !== 1 || deg0[i + j * W1] !== 2) {
                    if (deg0[i + j * W1] > 2) pts.push([i, j]);
                    return { pts, free: [deg0[i0 + j0 * W1] === 1, deg0[i + j * W1] === 1], closed: i === i0 && j === j0 && deg0[i + j * W1] === 2, outline: rim / pieces };
                }
                d = has(i, j, 0) ? 0 : has(i, j, 1) ? 1 : has(i, j, 2) ? 2 : 3;
            }
        };
        // from the ends and the junctions first, then what is left is rings
        for (let pass = 0; pass < 2; pass++) for (let j = 0; j <= h; j++) for (let i = 0; i <= w; i++) {
            if (!deg(i, j) || (pass === 0 && deg0[i + j * W1] === 2)) continue;
            for (let d = 0; d < 4; d++) if (has(i, j, d)) paths.push(walk(i, j, d));
        }
        return paths.filter((p) => p.pts.length > 7).map((p) => ({ ...p, pts: thin(soften(p.pts, p.closed, 2), p.closed).map(([x, y]) => [B.x0 + x, B.y0 + y]) }));
    }
    /** The outline of a set of samples as closed paths (the paint's shapes). */
    function shapesOf(B, inside, tau) {
        const { w, h } = B, W1 = w + 1, next = new Map(), key = (i, j) => i + j * W1, inq = (i, j) => i >= 0 && j >= 0 && i < w && j < h && inside(i + j * w);
        // tau(i, j, vert): the share of the way from sample (i, j) to its right (or lower) neighbour where the shape's edge is
        const T = (i, j, vert) => (i < 0 || j < 0 || (vert ? j + 1 >= h : i + 1 >= w) ? 0.5 : tau ? tau(i, j, vert) : 0.5);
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

    // A small hand's gaps closed (arm.few): the skin's mask grown by r pixels and shrunk back,
    // so a gap between two fingers, or the thumb and the index, narrower than 2r is skin (at
    // that size it is no gap but a dark knot of ink). A closed sample takes the piece, depth and
    // light of the nearest skin sample (the line between two fingers is then drawn where they
    // meet, one line); its edges sit half-way between the samples.
    function closeGaps(B, r) {
        const { w, h, id } = B, n = w * h, skin = (q) => id[q] < 250;
        // the nearest sample of a set to every sample (two sweeps, each passing on its neighbours' nearest)
        const nearest = (inSet) => {
            const src = new Int32Array(n).fill(-1), d2 = new Float64Array(n).fill(Infinity);
            for (let q = 0; q < n; q++) if (inSet(q)) { src[q] = q; d2[q] = 0; }
            const try1 = (q, p) => { const s = src[p]; if (s < 0) return; const dx = (q % w) - (s % w), dy = ((q / w) | 0) - ((s / w) | 0), d = dx * dx + dy * dy; if (d < d2[q]) { d2[q] = d; src[q] = s; } };
            for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const q = i + j * w; if (i) try1(q, q - 1); if (j) { try1(q, q - w); if (i) try1(q, q - w - 1); if (i < w - 1) try1(q, q - w + 1); } }
            for (let j = h - 1; j >= 0; j--) for (let i = w - 1; i >= 0; i--) { const q = i + j * w; if (i < w - 1) try1(q, q + 1); if (j < h - 1) { try1(q, q + w); if (i < w - 1) try1(q, q + w + 1); if (i) try1(q, q + w - 1); } }
            return { src, d2 };
        };
        const S = nearest(skin), grown = (q) => S.d2[q] <= r * r, O = nearest((q) => !grown(q));
        const filled = new Uint8Array(n);
        for (let q = 0; q < n; q++) {
            if (skin(q) || id[q] === 254 || O.d2[q] <= r * r || S.src[q] < 0) continue;
            const s = S.src[q];
            filled[q] = 1; id[q] = id[s]; B.depth[q] = B.depth[s]; B.lit[q] = B.lit[s]; B.nv[q] = B.nv[s]; B.kn[q] = B.kn[s]; B.nx[q] = B.nx[s]; B.ny[q] = B.ny[s]; B.nz[q] = B.nz[s]; B.nail[q] = 0;
        }
        const tV = B.tauV, tH = B.tauH;
        B.tauV = (i, j) => (filled[i + j * w] || filled[i + 1 + j * w] ? 0.5 : tV(i, j));
        B.tauH = (i, j) => (filled[i + j * w] || filled[i + (j + 1) * w] ? 0.5 : tH(i, j));
        return B;
    }

    // ------------------------------------------------------------------ the drawing
    const kept = new Map();
    const round = (v) => Math.round(v * 2e4) / 2e4;
    /**
     * A drawing of the arm from a camera: the paint's shapes, the shade's, the nails', the
     * ink. Kept by what it is of (the same arm from the same camera is the same drawing).
     */
    function drawing(arm, cam, o = {}) {
        const key = JSON.stringify([arm.elbow.map(round), arm.wrist.map(round), arm.bare ?? 0, arm.bare && arm.shoulder ? arm.shoulder.map(round) : 0, arm.frame.u.map(round), arm.frame.v.map(round), arm.pose, arm.size, arm.side, arm.few ?? 0, cam.eye, cam.f, cam.cx, cam.cy, o.light, o.armLight, o.armBand, o.behind, o.frame, o.shadeAt, o.frontInk ?? 0, o.shadow && [o.shadow.on, o.shadow.plane, o.shadow.light, o.shadow.solid]]);
        if (kept.has(key)) return kept.get(key);
        // (Lh: the hand's length on the screen, px; a small hand's gaps are closed, up to 15% of
        // it across, less as it grows, none from 130 px: an open hand's fingers then part by one
        // line each, as a drawn mitten's, not by slivers of sky drawn as two lines each, which
        // makes the fingers so thin they read as claws, nor by holes and rings)
        const open = arm.pose && ORDER.reduce((s, k) => s + arm.pose[k][0] + arm.pose[k][1], 0) / (2 * ORDER.length) < 60;
        const Lh = (cam.f * 0.18 * (arm.size ?? 1)) / Math.max(0.05, arm.wrist[2] - (cam.eye?.[2] ?? 0)), kx = Math.min(1, Math.max(0, (Lh - 50) / 80)), rc = arm.few ? 0.15 * Lh * (1 - kx * kx * (3 - 2 * kx)) : 0;
        const model = build(arm), B0 = picture(model, cam, o), B = rc >= 1 ? closeGaps(B0, rc) : B0, th = o.shadeAt ?? 0.08, edge = (i, j, v) => (v ? B.tauH(i, j) : B.tauV(i, j));
        const R = {
            model, box: [B.x0, B.y0, B.w, B.h],
            skin: shapesOf(B, (q) => B.id[q] < 250, edge),
            // (the shade's edge on the skin is where the light crosses its mark between two samples)
            shade: shapesOf(B, (q) => B.id[q] < 250 && B.lit[q] < th, (i, j, v) => { const a = i + j * B.w, b = v ? a + B.w : a + 1; return B.id[a] < 250 && B.id[b] < 250 ? Math.min(1, Math.max(0, (th - B.lit[a]) / (B.lit[b] - B.lit[a] || 1))) : edge(i, j, v); }),
            nails: shapesOf(B, (q) => B.nail[q] === 1, (i, j, v) => { const a = i + j * B.w, b = v ? a + B.w : a + 1; return B.id[a] < 250 && B.id[b] < 250 ? 0.5 : edge(i, j, v); }),
            ink: inkOf(B),
        };
        // a hand small in the frame (arm.few, set by the figure that holds it): its outline and
        // only its longest lines inside, by its size on the screen (a fist a few dozen pixels
        // across inked crease by crease is a dark knot), no small holes through it, no specks of
        // shade and no nails (at that size a gap, a speck or a nail is an ink spot)
        if (arm.few) {
            const lenOf = (p) => { let l = 0; for (let k = 1; k < p.length; k++) l += Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]); return l; };
            const area = (q) => { let a = 0; for (let k = 0; k < q.length; k++) { const p = q[k], r = q[(k + 1) % q.length]; a += p[0] * r[1] - r[0] * p[1]; } return a / 2; };
            const A0 = R.skin.reduce((m, q) => (Math.abs(area(q)) > Math.abs(m) ? area(q) : m), 0);
            R.skin = R.skin.filter((q) => { const a = area(q); return Math.sign(a) === Math.sign(A0) || Math.abs(a) > (0.2 * Lh) ** 2; });
            // (an open hand keeps the three lines between its four fingers, side by side)
            const keep = open ? (Lh < 180 ? 4 : 99) : Lh < 50 ? 1 : Lh < 100 ? 2 : Lh < 180 ? 4 : 99;
            // (a line that curls back on itself is a dot; one that runs beside a longer one, closer
            // than a twenty-fifth of the hand, makes a dark band with it)
            const chord = (p) => Math.hypot(p[0][0] - p[p.length - 1][0], p[0][1] - p[p.length - 1][1]), m = 0.04 * Lh;
            const boxOf = (p) => p.reduce((b, [x, y]) => [Math.min(b[0], x - m), Math.min(b[1], y - m), Math.max(b[2], x + m), Math.max(b[3], y + m)], [1e9, 1e9, -1e9, -1e9]);
            const meets = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
            const inner = [];
            for (const p of R.ink.filter((p) => p.outline < 0.5 && !p.closed && lenOf(p.pts) >= (open ? 0.2 : 0.12) * Lh && chord(p.pts) >= 0.5 * lenOf(p.pts)).sort((a, b) => lenOf(b.pts) - lenOf(a.pts))) {
                if (inner.length >= keep) break;
                if (Lh < 100 && !open && inner.some((q) => meets(boxOf(q.pts), boxOf(p.pts)))) continue;
                // (an open hand's lines between its fingers lie side by side a finger apart; one that
                // runs within 6% of the hand of a longer one for most of its length is a wedge)
                if (open && inner.some((q) => p.pts.filter(([x, y]) => q.pts.some(([a, b]) => (a - x) ** 2 + (b - y) ** 2 < (0.06 * Lh) ** 2)).length > 0.5 * p.pts.length)) continue;
                inner.push(p);
            }
            R.ink = R.ink.filter((p) => (p.outline >= 0.5 && !(p.closed && lenOf(p.pts) < 0.6 * Lh)) || inner.includes(p));
            R.shade = R.shade.filter((q) => Math.abs(area(q)) > (0.08 * Lh) ** 2);
            if (Lh < 200) R.nails = [];
        }
        if (o.shadow) {
            // its shadow on the wall behind it: every sample goes along the light to the wall and back to the screen
            const S = o.shadow, Ls = unit(S.light ?? [0.3, -0.62, 0.72]), E = cam.eye, pad = 260, w = B.w + 2 * pad, h = B.h + 2 * pad, m = new Uint8Array(w * h);
            for (let j = 0; j < B.h; j++) for (let i = 0; i < B.w; i++) {
                const q = i + j * B.w;
                if (B.id[q] >= 250) continue;
                const rx = (B.x0 + i + 0.5 - cam.cx) / cam.f, ry = -(B.y0 + j + 0.5 - cam.cy) / cam.f, rl = Math.hypot(rx, ry, 1), t = B.depth[q], px = E[0] + (rx / rl) * t, py = E[1] + (ry / rl) * t, pz = E[2] + t / rl;
                // along the light to the plane: a wall z = on, or any plane n · p = d
                const k = S.plane ? (S.plane.d - (S.plane.n[0] * px + S.plane.n[1] * py + S.plane.n[2] * pz)) / (S.plane.n[0] * Ls[0] + S.plane.n[1] * Ls[1] + S.plane.n[2] * Ls[2]) : (S.on - pz) / Ls[2];
                if (k <= 0.004) continue;
                const qx = px + Ls[0] * k, qy = py + Ls[1] * k, qz = S.plane ? pz + Ls[2] * k : S.on, sx = Math.round(cam.cx + (cam.f * (qx - E[0])) / (qz - E[2]) - B.x0) + pad, sy = Math.round(cam.cy - (cam.f * (qy - E[1])) / (qz - E[2]) - B.y0) + pad;
                // (a sample near the camera is spread on the wall: it lays as many samples there as it is nearer than the wall)
                const n = Math.ceil((qz - E[2]) / Math.max(0.05, pz - E[2])) + 1;
                for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) { const X = sx + a, Y = sy + b; if (X > 0 && Y > 0 && X < w - 1 && Y < h - 1) m[X + Y * w] = 1; }
            }
            // (samples at the hand's rim lie far apart in depth and land apart on the wall: the
            // mask is closed over those gaps, grown and shrunk by the same few samples)
            const pass = (src, grow, horiz) => {
                const out = new Uint8Array(w * h), R = 4, far = horiz ? w : h, lines = horiz ? h : w, step = horiz ? 1 : w, row = horiz ? w : 1;
                for (let l = 0; l < lines; l++) {
                    let run = R + 1;                    // samples since the last one of the kind that spreads
                    for (let a = 0; a < far; a++) { const q = l * row + a * step; run = (src[q] === 1) === grow ? 0 : run + 1; out[q] = run <= R ? (grow ? 1 : 0) : src[q]; }
                    run = R + 1;
                    for (let a = far - 1; a >= 0; a--) { const q = l * row + a * step; run = (src[q] === 1) === grow ? 0 : run + 1; if (run <= R) out[q] = grow ? 1 : 0; }
                }
                return out;
            };
            const closed = pass(pass(pass(pass(m, true, true), true, false), false, true), false, false);
            // a solid shadow (a fist round something: the light through its gaps is stopped by
            // what it holds): every hole the mask has is filled, all that the border cannot reach
            if (S.solid) {
                const out = new Uint8Array(w * h), stack = [];
                for (let a = 0; a < w; a++) stack.push(a, a + (h - 1) * w);
                for (let b = 0; b < h; b++) stack.push(b * w, b * w + w - 1);
                while (stack.length) { const q = stack.pop(); if (out[q] || closed[q]) continue; out[q] = 1; const a = q % w; if (a > 0) stack.push(q - 1); if (a < w - 1) stack.push(q + 1); if (q >= w) stack.push(q - w); if (q < w * (h - 1)) stack.push(q + w); }
                for (let q = 0; q < w * h; q++) if (!out[q]) closed[q] = 1;
            }
            R.shadow = shapesOf({ w, h, x0: B.x0 - pad, y0: B.y0 - pad }, (q) => closed[q] === 1).map((loop) => soften(loop, true, 10));
        }
        if (kept.size > 160) kept.delete(kept.keys().next().value);
        kept.set(key, R);
        return R;
    }
    const trace = (g, shapes, dx = 0, dy = 0) => { g.beginPath(); for (const s of shapes) { g.moveTo(s[0][0] + dx, s[0][1] + dy); for (let i = 1; i < s.length; i++) g.lineTo(s[i][0] + dx, s[i][1] + dy); g.closePath(); } };
    /**
     * Draws an arm as the camera sees it. o: fill, shade, nail (the paints), ink, seed,
     * light, behind, frame (picture), move [dx, dy] (the drawing slid as a cel is),
     * shadow { on: z of the wall behind it, color, alpha, light } (laid first), shadeAt (the
     * light under which the skin takes the shade, 0.08), frontInk (the outline also where the
     * skin lies in front of a thing in `behind` that hides more of the hand beside it).
     */
    function draw(g, arm, cam, o = {}) {
        const R = drawing(arm, cam, o), [dx, dy] = o.move ?? [0, 0];
        if (o.shadow) {
            g.save();
            g.globalAlpha = o.shadow.alpha ?? 0.26;
            g.fillStyle = o.shadow.color ?? '#2f2540';
            trace(g, R.shadow, dx, dy);
            g.fill('nonzero');
            g.restore();
        }
        trace(g, R.skin, dx, dy);
        g.fillStyle = o.fill ?? '#f0d1ca';
        g.fill('evenodd');
        g.save();
        trace(g, R.skin, dx, dy);
        g.clip('evenodd');
        if (o.shade) { trace(g, R.shade, dx, dy); g.fillStyle = o.shade; g.fill('evenodd'); }
        if (o.nail) { trace(g, R.nails, dx, dy); g.fillStyle = o.nail; g.fill('evenodd'); }
        g.restore();
        if (o.nail) R.nails.forEach((s, i) => Cel.stroke(g, s.concat([s[0]]).map(([x, y]) => [x + dx, y + dy]), { w: Cel.FINE * 0.5, color: o.ink, seed: (o.seed ?? 'h3') + 'n' + i, taper: [0, 0], tip: 1 }));
        R.ink.forEach((p, i) => {
            const pts = (p.closed ? p.pts.concat([p.pts[0]]) : p.pts).map(([x, y]) => [x + dx, y + dy]);
            Cel.stroke(g, pts, { w: Cel.LINE, color: o.ink, seed: (o.seed ?? 'h3') + i, taper: [p.free[0] ? 0.16 : 0, p.free[1] ? 0.16 : 0], tip: 0.3 });
        });
        return R;
    }
    /**
     * A camera that does not look down +z (CelPaint.camera: eye, right, up, fwd, F, cx, cy):
     * the drawing is made in the camera's own axes. view(c) gives the camera to draw with
     * ({ eye: 0, f, cx, cy }), arm(a) the arm carried into its axes, pt(p) a place, dir(d) a
     * way (a light), plane(n, p0) a plane of the world as { n, d } for a cast shadow.
     */
    function view(c) {
        const R = [c.right, c.up, c.fwd], E = c.eye;
        const dir = (d) => [dot(d, R[0]), dot(d, R[1]), dot(d, R[2])], pt = (p) => dir(sub(p, E));
        const arm = (a) => ({ ...a, shoulder: a.shoulder && pt(a.shoulder), elbow: pt(a.elbow), wrist: pt(a.wrist), frame: { u: dir(a.frame.u), v: dir(a.frame.v), w: dir(a.frame.w), v0: dir(a.frame.v0), w0: dir(a.frame.w0) } });
        const box = (b) => ({ c: pt(b.c), ax: b.ax.map(dir), h: b.h });
        const plane = (n, p0) => { const nn = dir(n); return { n: nn, d: dot(nn, pt(p0)) }; };
        return { cam: { eye: [0, 0, 0], f: c.F, cx: c.cx, cy: c.cy }, arm, pt, dir, box, plane };
    }

    /** A place of the arm on a camera's screen: [X, Y, units a metre there]. */
    const see = (cam, p) => { const dz = p[2] - cam.eye[2]; return [cam.cx + (cam.f * (p[0] - cam.eye[0])) / dz, cam.cy - (cam.f * (p[1] - cam.eye[1])) / dz, cam.f / dz]; };

    return { POSES, GRIP, blend, reach, held, place, onHand, local, build, frameOf, drawing, draw, see, view, FINGERS, THUMB };
})();
