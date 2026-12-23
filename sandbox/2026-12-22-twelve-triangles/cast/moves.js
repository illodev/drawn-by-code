// THE MOVES: how the cast acts. Everything returns a pose P for cast/folk.js: plain data, so any
// field can be changed afterwards. Metres, radians, beats of the film (F.beat; beat 1 of a bar is a
// whole number divisible by 4). Nothing is random or kept: the same arguments, the same pose.
// What people are made of is not decided here: Q = Score.folk(name, F.t), as ever.
//
//   Film.folk(F, 'bell', Moves.dance('bell', F.beat, { p: [1, 0, 2], yaw: 0.3 }))
//
// DANCES, one per body and the only way its shape can; the strong picture falls on the beat
//   Moves.dance(name, beat, { p, yaw, amp: 1 })  → P       top bell egg skittle bobbin jug pear
//       drum bap taper; any other name does a step. amp 0..1: how big (0.4 for people at the back)
//
// THE BOW of Taper and Bap: always the same marks and the same camera
//   Moves.bow(kind, u, { at: [x, z], yaw, flat })  → { taper: P, bap: P }     u 0 upright .. 1 held
//       'fits'    her cheek lies on his round left cheek; at 1 their eyes are shut
//       'knocks'  up to Moves.KNOCK.knock (0.3) she meets a corner; .away to .across (0.44 to 0.74)
//                 they change places; at .touch (0.84) his other cheek, still round; then they laugh
//       'short'   a folded post stops a hand from his flat cheek, and both wait
//       flat: what the score says at that moment (Q.flat of either), so that paper meets paper
//   Moves.BOWCAM  { eye, at, fov } for the marks they have by default, Moves.BOW.at
//       const W = Moves.bow('fits', k); for (const n in W) Film.folk(F, n, W[n]);
//
// THE CROWD, for any name. These take a pose, change it and return it. Order: first what moves the
// body (look, tilt, squash, walk), last what the hands do, because it is measured on that body
//   P = Folk.stand(name, { p, yaw })
//   Moves.clap(P, beat, { on: [2, 4], q: 2, reach: 0.34, up: 0 })   the palms press on those beats
//       of the bar and stay 0.07 of a beat; q: the level of the hands (1 blocks, 2 or 3 fingers);
//       reach: metres each hand opens; up 1: over the head; u instead of the beat: 0 met .. 1 open
//   Moves.clapMiss(P, beat, { on, reach: 0.36, up })   no hands: on the beat the wrists cross and
//       go on past one another. u: 1 open .. 0 crossing .. -1 past
//   Moves.contact(P)  → [x, y, z]            where those hands meet, in the world
//   Moves.cheer(P, u, { wide: 0.16 })        u 0 arms hanging .. 1 straight up, on their toes
//   Moves.carryUp(P, { top, beat, w: 0.5, q: 2 })   both arms up under a load whose underside is
//       at height `top` (left out: as high as they reach); w 0..1 its weight; beat: they give a
//       little on each one; q 0: stumps. Moves.tall(name) → metres their palms reach, standing
//   Moves.steady(P, [x, y, z], n, { wide: 0.15, q })   two palms (or stumps) against a point of a
//       load in the world; n: the way they push
//   Moves.pay(P, u, { q: 2 })                an armful gathered (0.25), held out (0.5), let go
//       (0.55 to 0.67), a small bow and the arms down (1). Moves.armful(P) → where it is, world
//   Moves.backOff(P, metres, { bow: 1, stride: 0.42 })   walks backwards bowing; it moves P.p itself
//   Moves.turnAway(P, u, { by: Math.PI, n: 4 })   turns on the spot in n steps; by < 0: to the right
//   Moves.sit(P, { h: 0.42, x: 0, on: 'knees', deep: 0.25 })   P.p: middle of the seat, on the
//       ground, P.yaw: the way it faces; h: its height; x: metres along it to their left; deep: from
//       the middle to its front edge; on 'knees' (a round belly: on the belly) or 'under' them.
//       For the townspeople: the porters sit with Gang.sit
//   Moves.lean(P, { a: 0.16, foot: 0.2, cross: 0 })   P.p: a point at the foot of the wall, P.yaw:
//       away from it; the back comes to rest on the wall; cross 1: one foot over the other
//   Moves.leaf(P, u, seed, { from: 3, wide: 0.55 })   comes down like a sheet of paper from that
//       height and lies on P.p, face up (u 1). Only for people with Q.flat 1
//   Moves.look(P, [x, y, z], { k: 1, turn: 1.1 })   towards a point: pupils first, then the solid
//
// SHADOWS with nobody over them (bars 74 to 76), from any side, no light or level needed
//   Moves.shadow(F.people, name, P, { key: Look.at(F.bar).keyDir, Q, flat })   → triangles
//   Moves.shadowWalk(F.people, name, { p, yaw, s, key, pose, Q, flat })   s: metres walked from p;
//       pose: (P) => P changes the walk, e.g. (P) => Moves.clapMiss(P, F.beat, { up: 1 })
//
// TOOLS   Moves.mix(A, B, u) one pose into another, the hands turning the short way · Moves.mirror(P)
//   left for right · Moves.floor(P) the solid lifted or lowered until it touches the ground ·
//   Moves.arm(P, 'R', { out, fwd, len, palm }) an arm by its angles: out 0 hanging .. π straight
//   up · Moves.hand(P, 'R', [x, y, z], { fingers, palm }) a wrist in the person's own frame ·
//   Moves.step(P, 'R', [x, z], { lift, pitch, yaw }) a foot · Moves.steps(P, t => ({ p, yaw }), t, n)
//   a body along a path with n planted steps
const Moves = (() => {
    const { V, frame, mm, mp, md, basis } = EarlyCG, { clamp, mix } = Tris, PI = Math.PI;
    const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, bump = (u) => (u <= 0 || u >= 1 ? 0 : Math.sin(PI * u)), mod = (x, n) => ((x % n) + n) % n;
    const SIDES = [['R', -1], ['L', 1]], S = (P) => Folk.SPEC[P.who];
    // the inverse of a frame without scale
    const inv = (M) => { const t = [M[3], M[7], M[11]]; return [M[0], M[4], M[8], -(M[0] * t[0] + M[4] * t[1] + M[8] * t[2]), M[1], M[5], M[9], -(M[1] * t[0] + M[5] * t[1] + M[9] * t[2]), M[2], M[6], M[10], -(M[2] * t[0] + M[6] * t[1] + M[10] * t[2])]; };

    // ── limbs ──────────────────────────────────────────────────────────────────────────────
    // a hand in the person's root frame, or (in: 'body') in the frame of their hips, which tilts
    function hand(P, k, at, { fingers = [0, 0, 1], palm = [0, 1, 0], curl = 0.25, thumb = 0.3, space = 'root', ...o } = {}) {
        let m = Tris.palm(at, fingers, palm); if (space === 'body') m = mm(inv(Folk.root(P)), mm(Folk.rig(P).b0, m));
        P.hands = { ...P.hands, [k]: { m, curl, thumb, ...o } }; return P;
    }
    // an arm by its angles, from the shoulder and in the frame of the body: out 0 hanging, PI / 2
    // level, PI straight up; fwd 0 sideways .. PI / 2 forwards; len: share of the arm's length.
    // world: 1 measures them from the true vertical, however much the body leans
    function arm(P, k, { out = 0.2, fwd = 0, len = 0.96, palm, world = 0, fingers, ...o } = {}) {
        if (len > 0.985) o.reach = (S(P).arm[0] + S(P).arm[1]) * len; // straight: the elbow has nothing left
        const s = k === 'L' ? 1 : -1, C = S(P), L = (C.arm[0] + C.arm[1]) * len, az = o.round ?? 0, q = P.squash, iq = 1 / Math.sqrt(q), sh = [s * C.shoulder[0] * Math.cos(az) * iq, C.shoulder[1] * q, ((C.shoulder[2] ?? 0) + C.shoulder[0] * C.deep * Math.sin(az)) * iq];
        const least = Math.acos(clamp((mp(Folk.rig(P).b0, sh)[1] - P.p[1] - 0.05) / (L + 0.3 * C.handScale), -1, 1)); if (Math.abs(out) < least) out = out < 0 ? -least : least; // short people: the hands stay off the ground
        const d = [s * Math.sin(out) * Math.cos(fwd), -Math.cos(out), Math.sin(out) * Math.sin(fwd)], inw = [-s * Math.cos(out) * Math.cos(fwd), -Math.sin(out), -Math.cos(out) * Math.sin(fwd)];
        if (!world) return hand(P, k, V.add(sh, V.mul(d, L)), { fingers: fingers ?? d, palm: palm ?? inw, space: 'body', ...o });
        return hand(P, k, V.add(mp(inv(Folk.root(P)), mp(Folk.rig(P).b0, sh)), V.mul(d, L)), { fingers: fingers ?? d, palm: palm ?? inw, ...o });
    }
    const arms = (P, f) => { for (const [k, s] of SIDES) arm(P, k, typeof f === 'function' ? f(s, k) : f); return P; };
    // a foot by its ankle: `down` is where the sole looks, `toes` where the toes point (root frame)
    function kick(P, k, ankle, down = [0, -1, 0], toes = [0, 0, 1], space = 'root') {
        const y = V.norm(V.mul(down, -1)), z = V.norm(V.sub(toes, V.mul(y, V.dot(toes, y)))), M = basis(V.cross(y, z), y, z, [0, 0, 0]), o = mp(M, [0, 0.13, -0.02]);
        let m = basis(V.cross(y, z), y, z, V.sub(ankle, o)); if (space === 'body') m = mm(inv(Folk.root(P)), mm(Folk.rig(P).b0, m)); P.feet = { ...P.feet, [k]: { m } }; return P;
    }
    // where the hip joints are, in the root frame
    const hips = (P) => { const I = inv(Folk.root(P)), r = Folk.rig(P); return { R: mp(I, r.legs[0].hip), L: mp(I, r.legs[1].hip) }; };
    const legLength = (P) => S(P).hip * 1.05;
    // a foot flat on the ground at [x, z]; if the leg does not reach, the foot comes off the
    // ground after the hip, toes down
    function step(P, k, [x, z], { yaw = null, lift = 0, pitch = 0 } = {}) {
        const s = k === 'L' ? 1 : -1, h = hips(P)[k], L = legLength(P); let a = [x, Math.max(0.13, Math.min(0.13 + lift, h[1] - S(P).hip * 0.36)), z - 0.02]; // no ankle climbs into the body
        const d = V.sub(a, h), l = V.len(d); let p = pitch;
        if (l > L) { a = V.add(h, V.mul(d, L / l)); if (a[1] < 0.13) a[1] = 0.13; p += Math.min(0.9, (l - L) * 3); }
        P.feet = { ...P.feet, [k]: { p: [a[0], Math.max(0, a[1] - 0.13) + Folk.onToe(p, S(P).shoeScale), a[2] + 0.02], yaw: yaw ?? s * 0.25, pitch: p } }; return P;
    }
    // the lowest point of the solid, in the world: every ring is an ellipse
    function low(P) {
        const r = Folk.rig(P), B = r.S.body, M = r.body, d = r.S.deep; let m = 1e9;
        for (const [R, y] of B) m = Math.min(m, M[7] + M[5] * y - R * Math.hypot(M[4], M[6] * d)); return m;
    }
    const floor = (P, h = 0) => { P.y += h + Folk.root(P)[7] * 0 + P.p[1] - low(P); return P; };
    // the tilt that leans an upright thing by `a` towards the azimuth az (0 forwards, PI / 2 left)
    const lean3 = (a, az) => { const u = [Math.sin(a) * Math.sin(az), Math.cos(a), Math.sin(a) * Math.cos(az)]; return [Math.atan2(u[2], u[1]), 0, -Math.asin(clamp(u[0], -1, 1))]; };
    const face = (P, o) => Object.assign(P, o);
    // a rounded alternation: 1 on even beats, −1 on odd ones, resting there a little
    const swing = (b, k = 1.25) => { const c = Math.cos(PI * b); return Math.sign(c) * Math.abs(c) ** (1 / k); };
    const hit = (b, len = 0.5) => { const u = mod(b, 1); return u < len ? (1 - u / len) ** 2 : 0; };

    // from one frame of a hand to another by a way that goes round by `via` (metres, at half way)
    const carry = (A, B, u, via) => { const m = spin(A, B, u), k = bump(u); [3, 7, 11].forEach((i, j) => { m[i] += via[j] * k; }); return m; };

    // ── one pose into another ──────────────────────────────────────────────────────────────
    const toM = (P, h) => (h.M ? mm(inv(Folk.root(P)), h.M) : h.m ?? frame(h.p, h.r ?? [h.pitch ?? 0, h.yaw ?? 0, h.roll ?? 0]));
    function spin(A, B, u) { // between two frames: place in a line, turn the short way
        const at = (k) => [0, 1, 2].map((i) => A[i * 4 + k]), R = mm(inv([...A.slice(0, 3), 0, ...A.slice(4, 7), 0, ...A.slice(8, 11), 0]), [...B.slice(0, 3), 0, ...B.slice(4, 7), 0, ...B.slice(8, 11), 0]);
        const c = clamp((R[0] + R[5] + R[10] - 1) / 2, -1, 1), an = Math.acos(c); let ax = [R[9] - R[6], R[2] - R[8], R[4] - R[1]]; if (V.len(ax) < 1e-6) { ax = an < 1 ? [0, 1, 0] : [Math.sqrt(Math.max(0, (R[0] + 1) / 2)), Math.sqrt(Math.max(0, (R[5] + 1) / 2)), Math.sqrt(Math.max(0, (R[10] + 1) / 2))]; } ax = V.norm(ax);
        const C = Math.cos(an * u), Z = Math.sin(an * u), rot = (p) => V.add(V.add(V.mul(p, C), V.mul(V.cross(ax, p), Z)), V.mul(ax, V.dot(ax, p) * (1 - C)));
        const I = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((e) => { const q = rot(e); return V.add(V.add(V.mul(at(0), q[0]), V.mul(at(1), q[1])), V.mul(at(2), q[2])); });
        return basis(I[0], I[1], I[2], V.lerp([A[3], A[7], A[11]], [B[3], B[7], B[11]], u));
    }
    function blend(A, B, u) {
        if (u <= 0) return A; if (u >= 1) return B;
        const num = (a, b) => (typeof a === 'number' && typeof b === 'number' ? mix(a, b, u) : Array.isArray(a) && Array.isArray(b) && a.length === b.length ? a.map((x, i) => num(x, b[i])) : u < 0.5 ? a : b);
        const P = {}; for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) if (!['hands', 'feet', 'bend', 'over'].includes(k)) P[k] = k in A && k in B ? num(A[k], B[k]) : A[k] ?? B[k];
        if (A.bend || B.bend) { const a = A.bend ?? { ...B.bend, a: 0 }, b = B.bend ?? { ...A.bend, a: 0 }; P.bend = { a: mix(a.a, b.a, u), k: mix(a.k ?? 1, b.k ?? 1, u), at: mix(a.at ?? 0.4, b.at ?? 0.4, u), dir: mix(a.dir ?? 0, b.dir ?? 0, u) }; }
        if (A.over || B.over) P.over = num(A.over ?? [0, 0, 0], B.over ?? [0, 0, 0]);
        for (const part of ['hands', 'feet']) { P[part] = {}; for (const [k] of SIDES) { const a = A[part][k], b = B[part][k], o = {}; for (const x of ['curl', 'thumb', 'spread', 'round', 'reach']) if (x in a || x in b) o[x] = num(a[x] ?? (x === 'round' ? 0 : b[x]), b[x] ?? (x === 'round' ? 0 : a[x])); if (part === 'hands') { const s = k === 'L' ? 1 : -1, d = [s * 0.8, -0.6, -0.45]; o.pole = num(a.pole ?? d, b.pole ?? d); if (a.hang && b.hang) o.hang = 1; } P[part][k] = { ...o, m: spin(toM(A, a), toM(B, b), u) }; } }
        return P;
    }

    // ── the dances ─────────────────────────────────────────────────────────────────────────
    const DANCE = {
        // spins on her point, once a beat, and whips her face round to the front like a dancer
        top(P, b, A) {
            const n = Math.floor(b), u = mod(b, 1), sp = 2 * PI * (n + mix(u, ease((u - 0.1) / 0.8), 0.45)), yaw = P.yaw, az = PI * b * 0.5 + 0.6, a = 0.2 * A;
            P.yaw = yaw + sp; P.over = lean3(a, az - sp); P.y = 0.035 + 0.03 * bump(u); P.squash = 1 + 0.03 * hit(b);
            for (const [k, s] of SIDES) { const h = [s * 0.11, P.y + 0.03, 0], d = V.norm([s, 0.36, 0.1]); kick(P, k, V.add(h, V.mul(d, 0.46)), d, [0, 1, 0.5]); }
            arms(P, { out: 1.72, len: 0.98, palm: [0, -1, 0.2], curl: 0.1, thumb: 0 });
            return face(P, { mouth: 0.9, browLift: 0.5, open: 0.25 });
        },
        // hangs from her own crown and swings; one foot stays, the other leg is the clapper
        bell(P, b, A) {
            const ph = 0.42 * A * swing(b), H = 1.12, y0 = P.y + H + 0.02; P.tilt = [0, 0, ph]; P.shift = [H * Math.sin(ph), 0]; P.y = y0 - H * Math.cos(ph) + 0.0;
            const h = hips(P), lag = 0.42 * A * swing(b - 0.12), up = lag > 0 ? 'L' : 'R', dn = up === 'L' ? 'R' : 'L', k = Math.min(1, Math.abs(lag) / 0.36), s = Math.sign(lag) || 1;
            step(P, dn, [mix(dn === 'L' ? 0.14 : -0.14, s * 0.06, ease(k)), dn === 'L' ? 0.05 : -0.03]);
            const f = { p: P.feet[up].p }; const an = 0.95 * ease(k) * s, a = V.add(h[up], V.mul([Math.sin(an), -Math.cos(an), 0.1], legLength(P) * mix(0.86, 0.97, k)));
            if (a[1] < 0.14) a[1] = 0.14; kick(P, up, a, [Math.sin(an) * 0.8, -Math.cos(an), 0.15], [s * 0.3 * k, 0.1, 1]);
            for (const [q, sg] of SIDES) hand(P, q, [sg * 0.13, H - 0.02, 0.0], { fingers: [-sg * 0.25, 1, 0], palm: [-sg, 0, 0], curl: 0.45, thumb: 0.2, pole: [sg, 0.15, 0.1], space: 'body' });
            return face(P, { mouth: 0.6, open: 0.55 * hit(b), browLift: 0.5, look: [-0.5 * Math.sign(ph) * Math.min(1, Math.abs(ph) * 3), 0] });
        },
        // rocks on his round end, almost to the ground, and comes back every time
        egg(P, b, A) {
            const ph = -0.92 * A * swing(b, 1.4), r = 0.45; P.tilt = [-0.06, 0, ph]; P.shift = [-ph * r + r * Math.sin(ph), 0]; P.y = 0; floor(P);
            for (const [k, s] of SIDES) kick(P, k, [s * 0.17, 0.14 + 0.1 * s * Math.sin(ph) * 0, 0.45], [s * 0.12, -0.05, 1], [s * 0.35, 1, 0], 'body');
            arms(P, (s) => { const lo = clamp(-s * Math.sin(ph) / 0.8, -1, 1); return { out: 1.85 + 0.45 * Math.abs(lo) - 0.12 * lo, fwd: 0.15, len: 0.95, world: 1, palm: [0, -0.2, 1], curl: 0.1, thumb: 0 }; });
            const e = Math.abs(ph) / 0.92; return face(P, { mouth: mix(0.8, 0.1, e), open: 0.55 * e * e, browLift: e, look: [0.8 * Math.sign(ph) * e, 0.3] });
        },
        // hit by a ball that nobody threw: reels in a circle, staggers, does not fall
        skittle(P, b, A) {
            const m = mod(b, 4), near = bump((m - 2.2) / 1.6), a = (0.34 + 0.24 * near) * A, az = PI * b + PI / 2, d = [Math.sin(az), Math.cos(az)]; // on the beat she leans left, then right
            P.tilt = lean3(a, az); P.shift = [d[0] * 0.1, d[1] * 0.08]; P.y = P.y - 0.02 + 0.03 * Math.abs(d[0]);
            for (const [k, s] of SIDES) { const free = Math.max(0, -s * d[0]); step(P, k, [s * (0.17 + 0.16 * free * free) + d[0] * (0.1 + 0.1 * near), 0.06 * s * d[1]], { lift: 0.26 * free * free * (1 + near), pitch: 0.3 * free }); if (free > 0.5) P.feet[k].roll = s * 0.5 * (free - 0.5); }
            arms(P, (s) => ({ out: 1.65 - s * d[0] * 0.55, fwd: 0.4 * d[1], len: 0.95, world: 1, palm: [0, -1, 0.4], curl: 0.05, thumb: 0 }));
            return face(P, { mouth: -0.2, open: 0.35 + 0.4 * near, browLift: 0.7 + 0.3 * near, brow: 0.4, look: [d[0] * 0.9, -0.2] });
        },
        // thread: arms and legs wind round the body, whip out flat on the beat, wind the other way
        bobbin(P, b, A) {
            const s0 = Math.sin(PI * b), tw = 1.95 * A * Math.sign(s0) * Math.abs(s0) ** 1.5, w = Math.min(1, Math.abs(s0) ** 1.2 * 1.05), dir = Math.sign(s0) || 1;
            P.tilt = [0, tw, 0]; P.y -= 0.09 * w * A; P.squash = mix(1.05, 0.94, w);
            for (const [k, s] of SIDES) step(P, k, [s * mix(0.2, 0.12, w), 0.02], { yaw: s * 0.2 + tw * 0.12, pitch: 0.0 });
            // winding to the left the right arm comes across the front and the left one goes behind
            for (const [k, s] of SIDES) { const fr = s * dir < 0 ? 1 : -1, v = ease(w), az = mix(0, 1.95, v) * fr, L = mix(0.69, 0.5, v), sh = [s * 0.23, 0.5 * P.squash, 0]; hand(P, k, V.add(sh, V.mul([s * Math.cos(az), mix(0.12, -0.12, v), Math.sin(az)], L)), { fingers: [s * Math.cos(az + 0.5 * fr * v), 0.05, Math.sin(az + 0.5 * fr * v)], palm: V.norm(V.lerp([0, -1, 0], [-s * Math.cos(az), -0.2, -Math.sin(az)], ease(v * 1.3))), curl: mix(0.05, 0.4, v), thumb: 0.1, pole: [s * 0.8, -0.1, 0.9 * fr], space: 'body' }); }
            return face(P, { mouth: 0.7, blink: w > 0.85 ? 1 : 0, open: 0.3 * (1 - w), browLift: 0.4 });
        },
        // a hand on the hip is the handle; on even beats he pours himself out to his right
        jug(P, b, A) {
            const u = mod(b, 2), k = u < 1 ? 1 - ease((u - 0.25) / 0.6) : ease((u - 1.35) / 0.62), ph = (1.22 * k - 0.16 * (1 - k)) * A; P.tilt = [0.1 * k, 0, ph]; P.shift = [0.17 * k, 0]; P.y += 0.05 * k;
            step(P, 'R', [mix(-0.15, -0.02, k), 0.02]); const h = hips(P).L;
            if (k > 0.05) { const an = mix(0.12, 1.75, k), a = V.add(h, V.mul([Math.sin(an), -Math.cos(an), 0.12], legLength(P) * 0.97)); a[1] = Math.max(0.13, a[1]); kick(P, 'L', a, [Math.sin(an), -Math.cos(an), 0.1], [0.1, 0.3, 1]); } else step(P, 'L', [0.2, 0.04]);
            hand(P, 'L', [0.42, 0.24, 0.16], { fingers: [-0.45, -0.75, 0.35], palm: [-1, 0.1, -0.2], curl: 0.2, thumb: 0, pole: [1, 0.35, -0.1], space: 'body' });
            arm(P, 'R', { out: mix(0.55, 1.62, k), fwd: mix(0.25, 0.45, k), len: 0.95, world: 1, palm: [-0.2 * (1 - k), mix(-0.9, 1, k), 0.35], curl: 0.12, thumb: 0 });
            return face(P, { mouth: mix(0.5, 0.2, k), open: 0.7 * k, browLift: 0.6, look: [-0.8 * k, 0.4 * k] });
        },
        // all belly: it falls on one leg, then on the other, and the thin end stays behind
        pear(P, b, A) {
            const x = swing(b, 1.5), h = hit(b, 0.6), ph = 0.44 * x * A; P.shift = [0.34 * x * A, 0.05 * Math.sin(PI * b)]; P.tilt = [0, 0.18 * x, ph]; P.y += 0.05 * (1 - Math.abs(x)) - 0.05 * Math.abs(x) - 0.05 * h; P.squash = 1.04 - 0.13 * h;
            for (const [k, s] of SIDES) { const free = clamp(-s * x); step(P, k, [s * 0.27, 0.02], { lift: 0.1 * free, pitch: 0.25 * free, yaw: s * 0.4 }); }
            arms(P, (s) => ({ out: 0.8 + 0.3 * clamp(-s * x) + 0.12 * h, len: 0.94, world: 1, fingers: [s, 0.25, 0.3], palm: [0, -1, 0], curl: 0, thumb: 0 }));
            return face(P, { mouth: 0.8, blink: h > 0.55 ? 1 : 0, browLift: 0.3 + 0.4 * h, look: [x * 0.7, -0.2] });
        },
        // tipped on his rim and rolling round on it, like a coin that will not lie down
        drum(P, b, A) {
            const az = -PI * b + PI / 2, a = 0.52 * A, d = [Math.sin(az), Math.cos(az)]; P.tilt = lean3(a, az); P.shift = [-d[0] * 0.16, -d[1] * 0.16]; P.y = 0; floor(P);
            for (const [k, s] of SIDES) { const up = clamp(-s * d[0]); step(P, k, [s * 0.24 - d[0] * 0.1, 0.24 - d[1] * 0.12], { yaw: s * 0.35, lift: 0.05 * up }); }
            arms(P, (s) => ({ out: 1.8 + s * d[0] * 0.3, fwd: 0.25 + 0.2 * d[1], len: 0.95, world: 1, palm: [0, -0.4, 1], curl: 0.1, thumb: 0 }));
            return face(P, { mouth: 0.9, open: 0.3 + 0.25 * hit(b), browLift: 0.5, look: [d[0] * 0.7, 0.2 - 0.4 * d[1]] });
        },
        // a ball: he bounces, and lands on the beat as flat as a bun
        bap(P, b, A) {
            const u = mod(b, 1), air = clamp((u - 0.16) / 0.72), y = u > 0.16 && u < 0.88 ? 4 * air * (1 - air) : 0, q = u > 0.88 ? (u - 0.88) / 0.12 * 0.4 : u < 0.16 ? 1 - 0.6 * (Math.abs(u - 0.03) / 0.13) : 0, h = 0.34 * A * y;
            P.squash = 1 - 0.27 * A * clamp(q) + 0.06 * bump(air) * (y > 0 ? 1 : 0); P.y = P.y * mix(1, 0.72, clamp(q)) + h; P.tilt = [0, 0.12 * Math.sin(PI * b), 0.1 * Math.sin(PI * b)];
            for (const [k, s] of SIDES) { if (y > 0.02) { const t = hips(P)[k]; kick(P, k, V.add(t, [s * 0.07, -mix(legLength(P) * 0.97, 0.25, Math.min(1, y * 1.6)), 0.03]), [0, -1, 0.0], [s * 0.4, -0.35, 1]); if (P.feet[k].m[7] < 0) P.feet[k].m[7] = 0; } else step(P, k, [s * 0.22, 0.02], { yaw: s * 0.45 }); }
            arms(P, (s) => ({ out: mix(0.7, 1.95, bump(air)), len: 0.95, palm: [0, -1, 0.3], curl: 0.05, thumb: 0 }));
            return face(P, { mouth: 1, open: 0.5 * y, blink: q > 0.6 ? 1 : 0, browLift: 0.6 * y });
        },
        // a tall thing in no wind: she sways, all of her, in one curve
        taper(P, b, A) {
            const x = swing(b * 0.5, 1.15), l = Math.cos(PI * b * 0.5 - 0.35); P.bend = { a: 1.25 * x * A, k: 1, dir: PI / 2, at: 0.4 }; P.tilt = [0, 0.1 * l, 0.26 * x * A]; P.shift = [-0.09 * x * A, 0]; P.y -= 0.03 + 0.025 * Math.cos(2 * PI * b);
            for (const [k, s] of SIDES) step(P, k, [s * 0.13, 0.02]);
            // hands loose at the wrist, a little late
            for (const [k, s] of SIDES) { const sh = Folk.point(P, [s * 0.14, 1.06, 0]), I = inv(Folk.root(P)), p = mp(I, sh), o = 0.42 - s * 0.3 * l; hand(P, k, V.add(p, V.mul([s * Math.sin(o), -Math.cos(o), 0.12], 0.98)), { fingers: [s * 1.0, -0.35 + 0.3 * l * s, 0.2], palm: [0, -1, 0.1], curl: 0.12, thumb: 0.1, pole: [s, -0.2, -0.3] }); }
            return face(P, { mouth: 0.5, lid: 0.6, browLift: 0.3, look: [x * 0.4, -0.3] });
        },
        // anybody else, and the porters at bar 124: weight from foot to foot, a bob on the beat
        step(P, b, A) {
            const x = swing(b * 0.5, 1.4), h = hit(b, 0.6); P.shift = [0.07 * x * A, 0]; P.tilt = [0.02, 0.1 * x * A, 0.09 * x * A]; P.y -= 0.045 * h * A; P.squash = 1 - 0.05 * h * A;
            const w = S(P).stanceX ?? 0.2; for (const [k, s] of SIDES) { const f = clamp(-s * x * 1.2 - 0.2); step(P, k, [s * w, 0.02], { lift: 0.07 * f * A, pitch: 0.3 * f * A }); }
            arms(P, (s) => ({ out: 0.35 + 0.1 * h, fwd: 0.6 + 0.5 * s * x, len: 0.8, curl: 0.7, thumb: 0.6 })); return P;
        },
    };
    function dance(name, beat, { p = [0, 0, 0], yaw = 0, amp = 1, ...o } = {}) { const P = Folk.stand(name, { p: [...p], yaw, ...o }); return (DANCE[name] ?? DANCE.step)(P, beat, amp); }

    // ── left for right ─────────────────────────────────────────────────────────────────────
    const flip = (M) => M.map((v, i) => ((i >> 2 === 0) !== (i % 4 === 0) ? -v : v)), OTHER = { L: 'R', R: 'L' }, neg = ([a, b, c]) => [-a, b, c];
    function mirror(P) {
        const Q = { ...P, p: neg(P.p), yaw: -P.yaw, shift: [-P.shift[0], P.shift[1]], tilt: [P.tilt[0], -P.tilt[1], -P.tilt[2]], headTilt: [P.headTilt[0], -P.headTilt[1], -P.headTilt[2]], look: [-P.look[0], P.look[1]], hands: {}, feet: {} };
        if (P.bend) Q.bend = { ...P.bend, dir: -(P.bend.dir ?? 0) }; if (P.over) Q.over = [P.over[0], -P.over[1], -P.over[2]];
        for (const part of ['hands', 'feet']) for (const [k] of SIDES) { const { M, p, r, yaw, pitch, roll, ...h } = P[part][k]; Q[part][OTHER[k]] = { ...h, m: flip(toM(P, P[part][k])), ...(h.pole ? { pole: neg(h.pole) } : {}) }; }
        if (P.against) { Q.against = {}; for (const [k, v] of Object.entries(P.against)) Q.against[k.replace(/[LR]$/, (c) => OTHER[c])] = { ...v, c: neg(v.c), ax: neg(v.ax) }; }
        return Q;
    }
    // feet that walk under somebody whose place is path(t) → { p, yaw }, in n steps while t goes
    // 0..1: a planted foot stays on its stone, the other one swings to its next place
    function steps(P, path, t, n, { lift = 0.1, first = 'R' } = {}) {
        const now = path(clamp(t)); P.p = now.p; P.yaw = now.yaw; const x = clamp(t) * n, w = S(P).stanceX ?? S(P).hipX + 0.05, I = inv(Folk.root({ ...P, over: null }));
        for (const [k, s] of SIDES) {
            const o = k === first ? 0 : 1, plant = (a) => path(a <= 0 ? 0 : a >= n - 1 ? 1 : (a + 0.5) / n), home = (q) => mm(frame(q.p, [0, q.yaw, 0]), frame([s * w, 0, s * 0.02], [0, s * 0.25, 0]));
            const j = Math.floor((x - o) / 2), a = 2 * j + o, u = clamp(x - a), A = home(plant(a <= 0 ? 0 : a - 1)), B = home(plant(a + 1)), m = a < 0 ? home(path(0)) : a >= n ? home(path(1)) : spin(A, B, ease(u)), h = a < 0 || a >= n ? 0 : bump(u) * lift;
            const L = mm(I, m); L[7] += h; const c = Math.cos(h * 2.2), z = Math.sin(h * 2.2); P.feet[k] = { m: mm(L, [1, 0, 0, 0, 0, c, -z, 0, 0, z, c, 0]) };
        }
        return P;
    }

    // ── the bow of Taper and Bap ───────────────────────────────────────────────────────────
    // Everything is worked out round the middle of their two marks and then put in its place.
    // She stands on his left and bends to her right; faces to the camera, her cheek on his.
    const BOW = { at: [4.85, -4.6], bap: [-0.66, 0], taper: [0.78, 0.3] }, KNOCK = { knock: 0.3, away: 0.44, across: 0.74, touch: 0.84 };
    const CHEEK = { c: [0.3, 0.72, 0.53], a: [0.13, 0.12, 0.1], yaw: 0.5, box: [0.11, 0.1, 0.04] };
    // where a piece's furthest point towards n is
    function reach(P, n, flat, corner) {
        const r = Folk.rig(P), M = mm(r.body, frame(CHEEK.c, [0, CHEEK.yaw, 0])), R = Folk.root(P), z = [R[2], R[6], R[10]], pr = (v) => V.sub(v, V.mul(z, V.dot(v, z) * flat * 0.985)), O = pr(V.sub([M[3], M[7], M[11]], [R[3], R[7], R[11]]));
        let q = V.add(O, [R[3], R[7], R[11]]); const ax = [0, 1, 2].map((k) => pr([M[k], M[4 + k], M[8 + k]]));
        if (corner) ax.forEach((v, k) => { q = V.add(q, V.mul(v, Math.sign(V.dot(n, v)) * CHEEK.box[k])); });
        else { const s = Math.sqrt(ax.reduce((a, v, k) => a + (CHEEK.a[k] * V.dot(n, v)) ** 2, 0)); ax.forEach((v, k) => { q = V.add(q, V.mul(v, (CHEEK.a[k] ** 2 * V.dot(n, v)) / s)); }); }
        return q;
    }
    // moves Taper's hips until the side of her face at height y1 is `gap` from his cheek
    function meet(B, T, { y1 = 1.6, psi = 0.5, gap = -0.02, flat = 0, corner = false, sides = 24 } = {}) {
        const M = Folk.spine(T, y1), d = [M[1], M[5], M[9]], out = V.norm(V.sub([0, 1, 0], V.mul(d, d[1]))), fr = V.cross(out, d), f = fr[2] < 0 ? V.mul(fr, -1) : fr, a = psi * (1 - flat), n = V.add(V.mul(out, Math.cos(a)), V.mul(f, Math.sin(a)));
        const r = Folk.radius('taper', y1) * Math.cos(PI / sides), q = reach(B, n, flat, corner), A = V.add(q, V.mul(n, r + gap)), D = V.sub(A, [M[3], M[7], M[11]]), c = Math.cos(T.yaw), z = Math.sin(T.yaw), dz = flat > 0.98 ? 0 : D[2] * (1 - flat);
        T.shift = [T.shift[0] + D[0] * c - dz * z, T.shift[1] + D[0] * z + dz * c]; T.y += D[1]; return { c: A, ax: d, r, q, n };
    }
    // how she bends and how he offers his cheek: found by search, so that nothing goes through
    // anything, the cheek and all four eyes are seen from BOWCAM and her feet reach the ground
    const LADY = { fits: { th: 0.3, a: 1.3, k: 1, at: 0.3, y1: 1.75, psi: -0.1 }, short: { th: 0, a: 1.42, k: 0, at: 0.38, y1: 1.7, psi: 0 }, sheet: { th: 0.4, a: 1.3, k: 1, at: 0.3, y1: 1.65, psi: 0 } }, LAD = { roll: 0.4, yaw: 0.7, pitch: -0.15, turn: 0 }, SHEET = { roll: 0.5, yaw: 0, pitch: 0, turn: 0 };
    // the two of them, e: 0 upright .. 1 touching; `touch` false leaves a hand's breadth
    function pair(e, { kind = 'fits', flat = 0, corner = false, gap = -0.02, bounce = 0, offer = 1 } = {}) {
        const mixed = (a, b) => (flat > 0 ? Object.fromEntries(Object.keys(a).map((k) => [k, mix(a[k], b[k], flat)])) : a), K = mixed(LADY[kind], kind === 'fits' ? LADY.sheet : LADY[kind]), N = mixed(LAD, SHEET), psi = K.psi, g = 1 - flat, l = ease(clamp(e * 1.3)) * offer, B = Folk.stand('bap', { p: [BOW.bap[0], 0, BOW.bap[1]], yaw: N.yaw }), T = Folk.stand('taper', { p: [BOW.taper[0], 0, mix(0.03, BOW.taper[1], g)], yaw: -0.05 * g });
        B.tilt = [N.pitch * l, N.turn * l, N.roll * l]; B.y += 0.07 * l - 0.05 * bounce; B.squash = 1 - 0.07 * bounce; B.shift = [-0.02 * l, 0];
        for (const [k, s] of SIDES) B.feet[k] = { p: [s * 0.2, Folk.onToe(0.45 * l), 0.04 + 0.02 * l], yaw: s * 0.4, pitch: 0.45 * l };
        const posed = (x) => { const t = { ...T, tilt: [0, 0, K.th * x], bend: { a: K.a * x, k: K.k, at: K.at, dir: -PI / 2 }, shift: [0, 0] }; return t; };
        const full = posed(1), m = meet(B, full, { y1: K.y1, gap, flat, corner, psi }), P = posed(e);
        // on the way there every number goes its own share, the hips a little behind the head
        P.shift = full.shift.map((v) => v * e); P.y = mix(T.y, full.y, e ** 1.25); P.squash = 1;
        if (e > 0.6 && !corner && gap < 0) B.against = { cheekL: { c: m.c, ax: m.ax, r: m.r, k: e } };
        if (e < 1 && B.against) { const M = Folk.spine(P, K.y1); B.against.cheekL = { c: [M[3], M[7], M[11]], ax: [M[1], M[5], M[9]], r: m.r }; }
        for (const [k, s] of SIDES) step(P, k, [s * 0.13 + 0.03 * e, 0.02 - s * 0.05 * e], { yaw: s * 0.3 });
        // her left hand behind her back, as one does; the other keeps the balance
        const I = inv(Folk.root(P)), b = mp(I, Folk.point(P, [0.03, 0.62, -0.2])), h = Folk.stand('taper').hands.L, back = { m: Tris.palm(b, [-0.9, 0.35, -0.1], [0, 0.1, -1]), curl: 0.35, thumb: 0.3, pole: [1, -0.1, -0.7] }, sh = mp(I, Folk.point(P, [0.14, 1.06, 0]));
        P.hands.L = e > 0 ? { ...back, m: carry(frame(h.p, h.r), back.m, ease(e * 1.6), [0.2, 0.06, -0.12]), pole: [mix(0.8, 1, e), mix(-0.6, -0.1, e), mix(-0.45, -0.7, e)] } : h;
        const rs = mp(I, Folk.point(P, [-0.14, 1.06, 0])), o = 0.12 + 0.2 * e; P.hands.R = { m: Tris.palm(V.add(rs, [-Math.sin(o) * 0.96 * 0.9, -Math.cos(o) * 0.96, 0.1 + 0.1 * e]), [-0.2 * e, -1, 0.12], [0.9, 0.1, -0.3]), curl: 0.3, thumb: 0.4, pole: [-0.8, -0.3, -0.5] };
        // he holds his own two hands, for joy
        const w = l; for (const [k, s] of SIDES) { const h0 = B.hands[k]; B.hands[k] = { m: spin(frame(h0.p, h0.r), Tris.palm([s * mix(0.8, 0.98, w), 0.55 + 0.1 * w, 0.2], [s * 0.7, 0.45, 0.5], [0, -0.8, 0.5]), w * 0.9), curl: 0.2, thumb: 0.2, pole: [s, -0.6, -0.2] }; }
        P.lid = B.lid = 1; Object.assign(P, { mouth: mix(0.3, 1, e), browLift: 0.4 * e, look: [-0.5 * bump(e), -0.4 * bump(e)] }); Object.assign(B, { mouth: mix(0.5, 1, e), browLift: 0.6 * e, look: [0.8 * bump(e), 0.7 * bump(e)] });
        return { taper: P, bap: B };
    }
    const turnRound = (o) => ({ taper: mirror(o.taper), bap: mirror(o.bap) });
    function bow(kind, u, { at = BOW.at, yaw = 0, flat = 0 } = {}) {
        let o; u = clamp(u);
        if (kind === 'fits') { o = pair(ease(u), { flat }); const s = ease((u - 0.86) / 0.14); o.taper.lid = o.bap.lid = 1 - s; }
        else if (kind === 'short') { o = pair(ease(u), { kind, gap: 0.1, flat, offer: 0.55 }); const s = ease((u - 0.8) / 0.2); Object.assign(o.taper, { look: [-0.8 * s, -0.55 * s], mouth: mix(0.2, -0.15, s), brow: 0.5 * s, browLift: 0.3 }); Object.assign(o.bap, { look: [0.8 * s, 0.7 * s], mouth: mix(0.4, -0.1, s), brow: 0.6 * s, browLift: 0.5 * s }); }
        else if (kind === 'knocks') {
            const { knock, away, across, touch } = KNOCK;
            if (u <= knock) o = pair(ease(u / knock) , { corner: true, gap: 0 });
            else if (u < across) {
                // the knock throws her back up; they change places, he in front, and look at each other
                const r = clamp((u - knock) / (away - knock)), back = 1 - (r < 1 ? Math.sin(r * PI / 2) * 0.62 + 0.1 * bump(r) : 0.62), t = clamp((u - away) / (across - away)), A = pair(r < 1 ? back : 0.38 * (1 - ease(t * 1.6)), { corner: true, gap: 0 }), Z = turnRound(pair(0.38 * ease((t - 0.45) / 0.55), {})), e = ease(t);
                o = {}; for (const [n, z] of [['taper', -0.42], ['bap', 0.72]]) { const a = A[n], b = Z[n], P = blend(a, b, e); if (t > 0 && n === 'taper') { const q = t < 0.5 ? a : b, r0 = Folk.stand(n), w = ease(Math.abs(t - 0.5) * 2.4), v = [0.16, 0, 0]; for (const [k, s] of SIDES) { const h = q.hands[k]; P.hands[k] = { ...h, m: carry(frame(r0.hands[k].p, r0.hands[k].r), toM(q, h), w, [s * v[0], v[1], -0.06]) }; } } if (t > 0) steps(P, (v) => { const w = ease(v); return { p: [mix(a.p[0], b.p[0], w), 0, mix(a.p[2], b.p[2], w) + z * bump(w)], yaw: mix(a.yaw, b.yaw, w) + (n === 'bap' ? 0.5 : -0.35) * bump(w) }; }, t, 4, { lift: n === 'bap' ? 0.09 : 0.12, first: n === 'bap' ? 'L' : 'R' }); o[n] = P; P.y += (n === 'bap' ? 0.05 : 0.03) * Math.abs(Math.sin(t * PI * 4)) * (t > 0 ? 1 : 0); }
                const k = 1 - ease((r - 0.7) / 0.3) * (t > 0 ? ease(t * 2) : 0); Object.assign(o.taper, { brow: 0.7 * k, open: 0.7 * k, mouth: 0.3, blink: r < 0.35 ? 1 : 0, look: [mix(-0.6, 0.6, e), -0.6] }); Object.assign(o.bap, { brow: 0.7 * k, open: 0.8 * k, mouth: 0.3, blink: r < 0.35 ? 1 : 0, look: [mix(0.8, -0.8, e), 0.7] });
                if (r < 1) { const j = Math.sin(r * 22) * (1 - r) * 0.06; o.taper.tilt[2] += j; o.bap.squash *= 1 - 0.09 * (1 - r) ** 2; o.bap.shift[0] -= 0.05 * bump(r); }
            } else {
                const l = u > touch ? (u - touch) / (1 - touch) : 0, h = l > 0 ? Math.abs(Math.sin(l * PI * 3)) * Math.min(1, l * 6) : 0; o = turnRound(pair(mix(0.38, 1, ease((u - across) / (touch - across))), { bounce: h }));
                const k = ease(l * 4); for (const P of [o.taper, o.bap]) Object.assign(P, { mouth: 1, open: mix(0.1, 0.65 + 0.3 * h, k), lid: 1 - 0.9 * k, browLift: mix(0.4, 1, k) });
            }
        } else throw new Error('Moves.bow: fits, knocks or short');
        // into the square
        const G = frame([at[0], 0, at[1]], [0, yaw, 0]); for (const P of [o.taper, o.bap]) { P.p = mp(G, P.p); P.yaw += yaw; if (P.against) for (const [k, v] of Object.entries(P.against)) P.against[k] = { ...v, c: mp(G, v.c), ax: md(G, v.ax) }; }
        return o;
    }
    const BOWCAM = { eye: [4.55, 1.55, 0.95], at: [4.85, 1.42, -4.6], fov: 0.6 };

    // ── the crowd ──────────────────────────────────────────────────────────────────────────
    // where each of them can bring two hands together in front of the solid: height over the hips,
    // distance in front of the axis, radians the shoulders slide round. The round ones have to
    const SPOT = { quoin: [0.25, 0.49, 0.52], plinth: [0.05, 0.69, 0.91], shim: [0.35, 0.39, 0], lug: [0.05, 0.64, 0.78], bap: [0.35, 0.94, 1.17], taper: [1.05, 0.34, 0], top: [0.15, 0.49, 0.52], bell: [0.35, 0.49, 0.26], pear: [0.5, 0.59, 0.65], bobbin: [0.3, 0.39, 0], egg: [0.25, 0.59, 0.52], jug: [0.1, 0.59, 0.65], skittle: [0.7, 0.39, 0], drum: [0.1, 0.54, 0.39] };
    // and over their heads, where no arm goes through a crown or a lid
    const UP = { quoin: [1.74, 0.56, 1.1], plinth: [1.24, 0.6, 1.2], shim: [1.6, 0.05, 0], lug: [1.16, 0.68, 1.1], bap: [1.04, 0.68, 1.2], taper: [2.1, 0.36, 0.3], top: [1.25, 0.48, 1.2], bell: [1.28, 0.31, 0.7], pear: [1.32, 0.26, 0.5], bobbin: [1.18, 0.5, 0.6], egg: [1.2, 0.48, 1], jug: [1.18, 0.4, 1], skittle: [1.35, 0.4, 0.4], drum: [1.14, 0.48, 1] };
        // the same for wrists that will go by one another
    const MISS = { quoin: [0.35, 0.49, 1], plinth: [0.15, 0.69, 1.1], shim: [0.45, 0.34, 0.3], lug: [0.2, 0.69, 1], bap: [0.7, 0.94, 1.2], taper: [1.15, 0.24, 0], top: [0.25, 0.49, 0.9], bell: [0.5, 0.49, 0.9], pear: [0.65, 0.64, 0.9], bobbin: [0.4, 0.34, 0.4], egg: [0.4, 0.59, 1], jug: [0.2, 0.64, 1], skittle: [0.85, 0.29, 0.4], drum: [0.2, 0.54, 0.9] };
    const MISSUP = { quoin: [1.54, 0.6, 0.9], plinth: [0.94, 0.5, 0.8], shim: [1.7, 0.55, 0], lug: [1.06, 0.8, 1.2], bap: [0.89, 0.75, 1.2], taper: [2.2, 0.75, 0], top: [1.35, 0.75, 0.8], bell: [1.36, 0.7, 0.7], pear: [1.4, 0.45, 0.6], bobbin: [1.28, 0.65, 0.4], egg: [1.3, 0.75, 0.9], jug: [1.28, 0.55, 0.8], skittle: [1.42, 0.5, 0.3], drum: [1.24, 0.8, 0.7] };
    const spot = (P) => SPOT[P.who] ?? [S(P).shoulder[1] - 0.25, S(P).shoulder[0] * S(P).deep + 0.18, 0.2];
    const inBody = (P, at) => mp(mm(inv(Folk.root(P)), Folk.rig(P).b0), at);
    // how far the hands are open at this beat: 0 together .. 1; they stay together 0.07 of a beat
    // on either side, so that whatever the frame rate one frame shows them so
    const since = (beat, on) => { const x = mod(beat, 4) + 1, c = on.flatMap((b) => [b - 4, b, b + 4]).sort((a, b) => a - b), a = c.filter((b) => b <= x + 1e-9).pop(); return { t: x - a, G: c.find((v) => v > x + 1e-9) - a }; };
    function openness(beat, on, hold = 0.07) {
        const { t: t0, G } = since(beat, on), t = (t0 - hold) / (G - 2 * hold);
        if (t <= 0 || t >= 1) return 0; const top = Math.min(1, 0.55 + 0.225 * G); return top * (t < 0.6 ? Math.sin((t / 0.6) * PI / 2) : 1 - ((t - 0.6) / 0.4) ** 2.2);
    }
    // the place of the two hands: up 0 in front of them .. 1 over their heads
    function meeting(P, up, o, miss) {
        const [y, z, az] = (miss && MISS[P.who]) || spot(P), [Y, Z, AZ] = (miss ? MISSUP : UP)[P.who] ?? [Folk.height(P.who) + 0.15, z, 0.5], q = P.squash, iq = 1 / Math.sqrt(q);
        return { at: [0, mix(o.y ?? y, Y, up) * q, mix(o.z ?? z, Z, up) * iq + 0.25 * up * (1 - up)], az: mix(az, AZ, up) };
    }
    // both hands a distance d apart on either side of the meeting place
    function hold(P, d, M, { q = 2, fingers = [0, 0.8, 0.6], open = 0, twist = 0.2, curl = 0.075, thumb = -0.35, drop = 0 } = {}) {
        const g = S(P).handScale, flat = q >= 2 ? 0.042 : 0.044, half = flat * g; // the palms press: what is round on them lies flat
        for (const [k, s] of SIDES) {
            // turned a little against each other, so that the thumbs and the fingers cross
            const c = Math.cos(s * twist), z = Math.sin(s * twist), f = [0, fingers[1] * c - fingers[2] * z, fingers[1] * z + fingers[2] * c], o = open, F = V.norm([s * Math.sin(o), f[1] * Math.cos(o), f[2] * Math.cos(o)]), palm = [-s * Math.cos(o), Math.sin(o) * f[1], Math.sin(o) * f[2]];
            const at = V.add(M.at, V.add([s * (half + d), -drop, 0], V.mul(f, -0.095 * g))); hand(P, k, at, { fingers: F, palm, curl, thumb, ...(d < 0.02 ? { press: flat } : {}), space: 'body', round: M.az, pole: [s, -0.35, 0.25] });
        }
        P.met = M.at; return P;
    }
    const contact = (P) => mp(Folk.rig(P).b0, P.met ?? [0, spot(P)[0], spot(P)[1]]);
    function clap(P, beat, { on = [2, 4], reach = 0.34, q = 2, up = 0, u = null, ...o } = {}) {
        const v = u ?? openness(beat, on), g = 1 - v; if (P.mouth < 0.5) P.mouth = mix(P.mouth, 0.6, 0.8);
        P.squash *= 1 - 0.02 * (g > 0.99 ? 1 : 0); return hold(P, reach * v, meeting(P, up, o), { q, open: 0.55 * v, drop: 0.05 * v, fingers: up ? [0, 1, 0.15] : [0, 0.8, 0.6], curl: q >= 2 ? 0.11 + 0.05 * v : 0.03 + 0.1 * v, thumb: -0.35 + 0.3 * v });
    }
    // nobody has hands: the arms swing with all their might, and what should meet goes by. On the
    // beat the wrists cross, one over the other, and they are still going: as far again on the
    // other side a quarter of a beat later, and only then back. u: 1 open .. 0 crossing .. −1 past
    function clapMiss(P, beat, { on = [2, 4], reach = 0.36, up = 0, u = null, ...o } = {}) {
        const { t, G } = since(beat, on), top = Math.min(1, 0.55 + 0.225 * G), go = 0.45, w = clamp((t - go) / (G - go)), X = u !== null ? (u < 0 ? 0.15 * u : reach * u) : t < go ? -0.15 * bump(t / go) : reach * top * (w < 0.55 ? Math.sin((w / 0.55) * PI / 2) : 1 - ((w - 0.55) / 0.45) ** 2.2);
        const M = meeting(P, up, o, true), d = S(P).arm[2] * 0.74 + 0.012, c = clamp(X / 0.36, -0.42, 1);
        for (const [k, s] of SIDES) hand(P, k, V.add(M.at, [s * X, up ? 0 : -s * d + 0.05, up ? -s * d : -0.02]), { fingers: [s * (c - 0.35), 0.55, up ? 0 : 0.7], palm: [-s, 0, 0.2], space: 'body', round: M.az, pole: [s, -0.6, up ? 0.25 : -0.1], ...(P.who === 'bap' ? { reach: 0.68 } : {}) });
        P.met = M.at; return P;
    }
    function cheer(P, u, { wide = 0.16 } = {}) {
        const v = ease(u), C = S(P), L = C.arm[0] + C.arm[1], [x0, y0] = C.shoulder, hg = Folk.stand(P.who).hands.L.p, rest = Math.atan2(hg[0] - x0, y0 + C.hip - hg[1]), side = Math.max(wide, Math.asin(clamp((Folk.beside(P.who, y0 + L * 0.95) - x0) / L, 0, 0.9)));
        for (const [k, s] of SIDES) { const o = mix(rest, PI - side, v); arm(P, k, { out: o, fwd: 0.5 * bump(v), len: mix(Math.min(0.95, Math.hypot(hg[0] - x0, y0 + C.hip - hg[1]) / L), 0.998, v), palm: V.lerp([-s, 0, 0], [0, 0, 1], v), curl: mix(0.35, 0.06, v), thumb: mix(0.4, -0.1, v) }); }
        P.y += 0.05 * Math.min(1, v * 1.2) * (S(P).hip > 0.3 ? 1 : 0.5); for (const [k] of SIDES) { const f = P.feet[k]; if (f.p && !f.pitch) P.feet[k] = { ...f, pitch: 0.35 * v, p: [f.p[0], f.p[1] + Folk.onToe(0.35 * v, S(P).shoeScale), f.p[2]] }; }
        P.mouth = mix(P.mouth, 0.9, v); P.open = Math.max(P.open, 0.6 * v); P.browLift = Math.max(P.browLift, 0.6 * v); return P;
    }
    // how high a person's palms get, standing: what a load has to be under for them to carry it
    const tall = (who) => { const C = Folk.SPEC[who]; return C.hip + C.shoulder[1] + (C.arm[0] + C.arm[1]) + 0.05 * C.handScale; };
    function carryUp(P, { top = null, beat = null, w = 0.5, q = 2 } = {}) {
        const C = S(P), L = C.arm[0] + C.arm[1], h = beat === null ? 0 : hit(beat, 0.7) * w, half = q >= 1 ? 0.05 * C.handScale : 0.0; P.squash = Math.min(P.squash, 1 - 0.05 * w - 0.06 * h); P.y -= 0.07 * w * C.hip + 0.05 * h;
        const T = top ?? P.p[1] + P.y + C.shoulder[1] * P.squash + L * 0.995 + half, I = inv(Folk.root(P));
        for (const [k, s] of SIDES) { const sh = inBody(P, [s * C.shoulder[0] / Math.sqrt(P.squash), C.shoulder[1] * P.squash, 0]), y = T - P.p[1] - half, d = clamp(y - sh[1], 0.05, L * 0.998), out = Math.max(Math.min(0.12, Math.sqrt(Math.max(0, L * L - d * d)) * 0.35), Math.min(0.24, Folk.beside(P.who, C.shoulder[1] + d) - C.shoulder[0])); hand(P, k, [sh[0] + s * out, sh[1] + d, sh[2]], q >= 1 ? { fingers: [s * 0.35, 0, -1], palm: [0, 1, 0], curl: 0.03, thumb: -0.1, reach: L * 0.999, pole: [s, 0.2, 0.4] } : { fingers: [0, 1, 0], palm: [0, 0, 1], reach: L * 0.999, pole: [s, 0.2, 0.4] }); }
        P.look = [P.look[0], 0.7]; P.brow = 0.35; return P;
    }
    // two palms against a point of a load, n: the way they push (towards the load)
    function steady(P, at, n = [0, 0, 1], { wide = 0.15, q = 2 } = {}) {
        const N = V.norm(n), u = V.norm(V.cross([0, 1, 0], N)), g = 0.052 * S(P).handScale; for (const [k, s] of SIDES) { const sg = Math.sign(u[0] * Math.cos(P.yaw) - u[2] * Math.sin(P.yaw)) || 1, p = V.add(V.add(at, V.mul(u, s * sg * wide)), V.mul(N, q >= 1 ? -g : -0.02)); Folk.grab(P, k, V.add(p, [0, q >= 1 ? -0.09 : 0, 0]), { fingers: q >= 1 ? V.add([0, 1, 0], V.mul(u, s * sg * 0.15)) : N, palm: q >= 1 ? N : [0, 1, 0], curl: 0.06, thumb: 0, pole: [s, -0.6, -0.2] }); } return P;
    }
    // an armful: gathered (0.25), carried forward (0.5), let go (0.6) and back with a small bow
    function pay(P, u, { q = 2 } = {}) {
        const g = ease(u / 0.25), f = ease((u - 0.25) / 0.25), l = ease((u - 0.55) / 0.12), b = ease((u - 0.72) / 0.28), C = S(P), L = (C.arm[0] + C.arm[1]) * 0.95, [y, z, az] = spot(P), rest = Folk.stand(P.who);
        P.tilt = [P.tilt[0] + 0.16 * f * (1 - b) + 0.2 * bump((u - 0.62) / 0.38), P.tilt[1], P.tilt[2]];
        const x = 0.17, sx = C.shoulder[0] * Math.cos(az), sz = C.shoulder[0] * C.deep * Math.sin(az), dy = C.shoulder[1] - y - 0.06, far = sz + Math.sqrt(Math.max(0.01, L * L - dy * dy - (sx - x) ** 2)), Z = mix(z - 0.03, Math.max(z, far), f);
        for (const [k, s] of SIDES) {
            const o = l * (1 - b), m = Tris.palm(inBody(P, [s * (x + 0.13 * o), y + 0.06 * f - 0.03 * o, Z - 0.08]), [-s * mix(0.35, -0.35, o), 0.05 - 0.5 * o, 1], [-s * mix(0.45, -0.1, o), 1 - 0.4 * o, mix(0, 0.5, o)]), h = frame(rest.hands[k].p, rest.hands[k].r);
            const w = g * (1 - b); P.hands = { ...P.hands, [k]: { m: carry(h, m, w, [s * 0.12, 0, 0.08]), curl: mix(0.35, mix(0.45, 0.02, l), w), thumb: mix(0.4, 0.1, w), round: az * w, pole: [s, -0.5, 0.1] } };
        }
        P.met = [0, y + 0.12 + 0.06 * f, Z + 0.04]; P.mouth = Math.max(P.mouth, 0.5); P.look = [0, mix(0, -0.5, bump(u / 0.6))]; return P;
    }
    // backwards, bowing: one arm across the belly, the other one swept aside, the eyes on her
    function backOff(P, metres, { bow: b = 1, stride = 0.42 } = {}) {
        const c = Math.cos(P.yaw), z = Math.sin(P.yaw); P.p = [P.p[0] - z * metres, P.p[1], P.p[2] - c * metres]; Folk.walk(P, -metres, { stride, lift: 0.08, swing: 0 });
        const n = 0.5 + 0.5 * Math.cos((metres / stride) * PI * 2), [y, zz, az] = spot(P); P.tilt = [P.tilt[0] + b * (0.22 + 0.12 * n), P.tilt[1], P.tilt[2]]; P.shift = [P.shift[0], P.shift[1] - 0.1 * b];
        hand(P, 'R', [0.02, y * 0.95, zz + 0.05], { fingers: [1, 0.1, -0.1], palm: [0, 0.1, -1], curl: 0.2, thumb: 0.2, space: 'body', round: az, pole: [-1, -0.1, 0.2] }); arm(P, 'L', { out: 1.15 + 0.15 * n, fwd: -0.45, len: 0.94, palm: [0, 0.8, 0.6], curl: 0.12, thumb: 0 });
        P.look = [P.look[0], 0.6 * b]; P.mouth = Math.max(P.mouth, 0.4); return P;
    }
    // on the spot, with little steps: by π they show their back, by a little less their profile
    function turnAway(P, u, { by = PI, n = 4 } = {}) { const p = P.p, y0 = P.yaw; steps(P, (t) => ({ p, yaw: y0 + by * ease(t) }), u, n, { lift: 0.07 }); P.look = [Math.sign(by) * 0.8 * bump(u) + P.look[0] * (1 - bump(u)), P.look[1]]; return P; }
    function sit(P, { h = 0.42, x = 0, on = 'knees', deep = 0.25 } = {}) {
        const C = S(P), c = Math.cos(P.yaw), z = Math.sin(P.yaw); P.p = [P.p[0] + c * x, P.p[1], P.p[2] - z * x]; P.y = h + (on === 'under' ? 0.1 * C.handScale : 0); P.shift = [0, 0]; // on the bench, or on his own two hands
        const L = legLength(P), w = C.hipX + 0.05, front = Math.max(deep + 0.06, Folk.radius ? Folk.radius(P.who, 0.05) * C.deep + 0.08 : 0.3);
        for (const [k, s] of SIDES) { const hp = [s * C.hipX, h + 0.03, 0], a = [s * w, 0.13, front + 0.02], d = V.len(V.sub(a, hp)); if (d < L) P.feet[k] = { p: [a[0], 0, a[2] + 0.02], yaw: s * 0.2, pitch: 0 }; else { const e = V.norm([s * 0.12, -Math.max(0.12, 0.5 * (h - 0.13)), 1]); kick(P, k, V.add(hp, V.mul(e, L * 0.97)), [0, -0.75, 0.66], [s * 0.2, 0.8, 1]); } }
        const r = Folk.rig(P), I = inv(Folk.root(P)), [y, zz, az] = spot(P);
        for (const [k, s] of SIDES) {
            if (on === 'under') { hand(P, k, [s * Math.max(Folk.radius(P.who, 0.02) * 0.9, Math.min(Folk.beside(P.who, 0.06), C.shoulder[0] + C.arm[0])), h + 0.053 * C.handScale, 0.0], { fingers: [-s * 0.4, 0, 1], palm: [0, -1, 0], curl: 0.05, thumb: 0.1, pole: [s, 0.1, -0.6] }); continue; }
            const l = r.legs[s < 0 ? 0 : 1], kn = mp(I, V.lerp(l.hip, l.k, 0.92)), sh = inBody(P, [s * C.shoulder[0], C.shoulder[1] * P.squash, 0]); let at = [kn[0] + s * 0.02, kn[1] + C.leg + 0.052 * C.handScale, kn[2] - 0.06]; const R = Folk.radius(P.who, Math.max(0, at[1] - h)) + 0.07;
            if (Math.hypot(at[0], at[2] / C.deep) < R || V.len(V.sub(at, sh)) > (C.arm[0] + C.arm[1])) hand(P, k, [s * (C.shoulder[0] * 0.55), y * P.squash, zz * 0.98], { fingers: [-s, -0.2, 0.25], palm: [0, 0, -1], curl: 0.3, thumb: 0.2, space: 'body', round: az, pole: [s, -0.4, 0.2] }); // too round to reach: on the belly
            else hand(P, k, at, { fingers: [-s * 0.15, -0.25, 1], palm: [0, -1, -0.2], curl: 0.25, thumb: 0.3, pole: [s, -0.3, -0.3] });
        }
        return P;
    }
    // the back against a wall, the feet out in front of it
    function lean(P, { a = 0.16, foot = 0.2, cross = 0 } = {}) {
        P.tilt = [-a, P.tilt[1], P.tilt[2]]; P.shift = [0, 0]; const C = S(P), I = inv(Folk.root(P)), M = mm(I, Folk.rig(P).body); let back = 0; for (const [R, y] of C.body ?? [[0.3, 0.5]]) back = Math.min(back, M[9] * y + M[11] - R * Math.hypot(M[8], M[10] * C.deep));
        const f = -back + 0.004; P.p = [P.p[0] + Math.sin(P.yaw) * f, P.p[1], P.p[2] + Math.cos(P.yaw) * f]; P.y -= 0.04; for (const [k, s] of SIDES) step(P, k, [cross && k === 'R' ? 0.1 : s * (C.stanceX ?? 0.2), foot + (cross && k === 'R' ? 0.12 : 0)], { yaw: cross && k === 'R' ? 0.1 : s * 0.3 }); return P;
    }
    // flat as paper, coming down from side to side, and flat on the paving at the end, face up
    function leaf(P, u, seed = 0, { from = 3, wide = 0.55 } = {}) {
        const h = S(P).hip + Folk.height(P.who) * 0.45, k = 1 - ease((u - 0.8) / 0.2), t = clamp(u), ph = t * PI * 2 * 1.75 + seed * 2.4, sd = Math.sin(seed * 12.9898) , A = wide * k, sw = Math.sin(ph), cw = Math.cos(ph), y = from * (1 - t) ** 1.15 + 0.03 + 0.1 * k * (1 - Math.abs(cw)) * Math.min(1, (1 - t) * 4);
        const cy = Math.cos(P.yaw), sy = Math.sin(P.yaw), x = A * sw, z = A * 0.35 * Math.sin(ph * 0.5 + 1); P.p = [P.p[0] + cy * x + sy * z, P.p[1] + y - h, P.p[2] - sy * x + cy * z]; P.yaw += sd * 0.8 + (1 - t) * 1.1 * Math.sign(sd || 1);
        const room = (n) => Math.asin(clamp((y - 0.03) / n)); // near the ground there is no room to sway
        P.pivot = h; P.over = [-PI / 2 + Math.min(0.55 * k, room(h + 0.2)) * Math.sin(ph * 0.5), 0, 0]; P.over[1] = Math.min(0.75 * k, room(S(P).shoulder[0] + S(P).arm[0] + S(P).arm[1])) * cw; P.y = S(P).hip * 0.98;
        arms(P, (s) => ({ out: 1.5 + 0.5 * s * cw * k + 0.4 * k, len: 0.96, palm: [0, 0, 1], curl: 0.1, thumb: 0 })); for (const [f, s] of SIDES) kick(P, f, V.add(hips(P)[f], V.mul([s * (0.3 + 0.2 * k * sw), -1, 0], legLength(P) * 0.95)), [0, -1, 0.1], [s * 0.6, -0.3, 0.6]); return P;
    }
    // the pupils go first, as far as they go; then the whole solid turns on its feet
    function look(P, at, { k = 1, turn = 1.1 } = {}) {
        const r = Folk.rig(P), h = r.head, q = V.sub(at, [h[3], h[7], h[11]]), R = Folk.root(P), v = [0, 1, 2].map((i) => q[0] * R[i] + q[1] * R[4 + i] + q[2] * R[8 + i]);
        const yaw = Math.atan2(v[0], v[2]) - P.tilt[1], pit = Math.atan2(v[1], Math.hypot(v[0], v[2])) + P.tilt[0] + S(P).on.tilt, E = 0.42, ey = clamp(yaw / E, -1, 1), ep = clamp(pit / E, -1, 1), dy = clamp(yaw - ey * E * 0.8, -turn, turn), dp = clamp(pit - ep * E * 0.8, -0.3, 0.3);
        P.look = [mix(P.look[0], ey, k), mix(P.look[1], ep, k)]; P.tilt = [P.tilt[0] - dp * k, P.tilt[1] + dy * k, P.tilt[2]]; return P;
    }

    // ── a shadow and nobody ────────────────────────────────────────────────────────────────
    // The person is laid on the ground along the light and drawn a hand under it, looking down
    // and one-sided: no camera ever sees a triangle of it, and the shadow pass, which starts
    // from the paving, finds every one of them exactly where the shadow has to be
    function shadow(out, name, P, { key = Look.at(0).keyDir, Q = Folk.level(1), flat = 0, y = 0.006 } = {}) {
        const s = EarlyCG.soup(), r = Folk.rig(P), q = { ...Q, flat }, a = out.n, down = (p) => { const k = Math.max(0, p[1] - y) / key[1]; return [p[0] - key[0] * k, -0.05, p[2] - key[2] * k]; };
        for (const n of Folk.PIECES) if (n !== 'face' && n !== 'nose') Folk.part(n, P, q, r, s);
        out.color('#000000').look({}); for (let i = 0; i < s.n; i++) { const [b, c, d] = s.corners(i).map(down), up = (c[2] - b[2]) * (d[0] - b[0]) - (c[0] - b[0]) * (d[2] - b[2]); if (Math.abs(up) > 1e-9) up > 0 ? out.tri(b, d, c) : out.tri(b, c, d); }
        out.single(a); return out.n - a;
    }
    function shadowWalk(out, name, { p = [0, 0, 0], yaw = 0, s = 0, pose = null, ...o } = {}) { const P = Folk.walk(Folk.stand(name, { p: [p[0] + Math.sin(yaw) * s, 0, p[2] + Math.cos(yaw) * s], yaw }), s); return shadow(out, name, pose ? pose(P) ?? P : P, o); }

    return { dance, bow, BOWCAM, BOW, KNOCK, clap, clapMiss, contact, cheer, tall, carryUp, steady, pay, armful: contact, backOff, turnAway, sit, lean, leaf, look, shadow, shadowWalk, mirror, steps, hand, arm, arms, kick, step, low, floor, mix: blend, lean3, inv, DANCES: Object.keys(DANCE) };
})();
