// s07, bars 33 to 43: the side nobody looks at. Every cut goes to the other side of what we have
// just seen. The light never moves: the sun is behind the bench, so whoever stands before her has
// it at their back and their shadow lies at her feet, and from the bench nothing else is left.
Film.segment((() => {
    const { V, frame, mm, mp } = EarlyCG, { E, seg, clamp, mix, hash } = Film, D = Math.PI / 180, PI = Math.PI;
    const CROWD = Score.CROWD, ORDER = ['bell', 'pear', 'egg', 'jug', 'drum', 'skittle', 'bobbin', 'top', 'bap', 'taper'];
    const face = (x, z, to = [0, 0]) => ({ p: [x, 0, z], yaw: Math.atan2(to[0] - x, to[1] - z) });
    const EYES = [0, 1.45, 0], dir = (h) => [Math.sin(h * D), 0, Math.cos(h * D)];
    const polar = (a, r) => face(Math.sin(a * D) * r, Math.cos(a * D) * r);

    // ── 33 to 35: from (degrees from the lens towards the right, metres from her), where each one
    // pays and where they have withdrawn to by the cut. No `from`: their mark. Those who start
    // out of the picture start nearer than their mark, on the way round behind the others
    const COURT = {
        bell: { pay: [20, 2.25], to: [22, 4.4], stay: 0.8 }, pear: { pay: [-36, 2.1], to: [-39, 4.0] }, egg: { pay: [-5, 2.5], to: [-6, 3.5] },
        jug: { pay: [-52, 2.6], to: [-51, 3.5] }, drum: { from: [62, 4.5], pay: [-24, 3.7], to: [-26, 4.3] }, skittle: { pay: [-44, 4.3], to: [-44, 5.0] },
        bobbin: { from: [66, 4.9], pay: [6, 4.4], to: [4, 5.0] }, top: { pay: [-58, 3.8], to: [-59, 4.4] }, bap: { pay: [-30, 4.7], to: [-30, 5.3] }, taper: { from: [70, 5.4], pay: [-16, 5.4], to: [-16, 5.9] },
    };
    // 35 to 37: the same court from the bench: metres from her towards the bench, metres to the
    // right of the picture, how high they clap. Two rows as wide as the picture, like a stalls
    // audience, so that not one of them has a side to show: hands on the sky, shadows on the ground
    const AXIS = -50, stall = (d, s, up) => ({ p: V.add(V.mul(dir(AXIS), d), V.mul(dir(AXIS + 90), s)), yaw: (AXIS + 180) * D, up });
    const BACKS = { skittle: stall(2.5, -2.55, 0.5), pear: stall(2.6, -1.6, 0.6), egg: stall(2.3, -0.72, 0.4), bap: stall(2.4, 0.95, 0.6), bobbin: stall(2.5, 1.78, 0.5), taper: stall(2.4, 2.6, 0.2), jug: stall(3.9, -1.72, 0.6), drum: stall(4.0, -0.78, 0.7), bell: stall(3.9, 0.98, 0.7), top: stall(3.8, 1.9, 0.6) };
    const SOLD = (n) => (Score.SELL[n] - 33) * 4; // the beat of the shot on which an armful is let go

    // what they pay: NB triangles off their own back, that come round their sides into their hands
    // and leave for the heap (the Bell's go to her eyes, which is where we are)
    const PAID = 46, bit = (n, i) => { const s = Film.memo('s07 back of ' + n, () => Folk.piece('back', Folk.stand(n), 3)), k = Math.floor(((i + 0.5) / PAID) * s.n); return { c: s.corners(k), col: Film.colorOf(s, k) }; };
    const seat = (c, i, s = 0.055) => { const h = hash(i, 21), g = hash(i, 22), a = h * 6.283, r = 0.16 * Math.sqrt(g), p = V.add(c, [Math.cos(a) * r, 0.02 + 0.13 * hash(i, 23) * (1.2 - g), Math.sin(a) * r]), m = V.norm([h - 0.5, 0.9, hash(i, 26) - 0.5]), u = V.norm(V.cross([0, 0, 1], m)), v = V.cross(m, u), t = hash(i, 25) * 6.283; return [0, 1, 2].map((k) => V.add(p, V.add(V.mul(u, Math.cos(t + k * 2.0944) * s), V.mul(v, Math.sin(t + k * 2.0944) * s)))); };
    // a triangle on its way: it has two sides, and what comes near the lens is no bigger in the picture
    // than what is far, so that no triangle ever hides a face
    const ONE = EarlyCG.soup(), fly = (F, ...a) => { ONE.n = 0; Film.fly(ONE, ...a); const m = ONE.centre(0), k = Math.min(1, V.len(V.sub(m, F.cam.eye)) / 1.9), c = ONE.corners(0).map((p) => V.lerp(m, p, k)), col = Film.colorOf(ONE, 0); F.air.color(col).look({ gloss: 0.3 }).tri(c[0], c[1], c[2]).color(col.map((v) => v * 0.9)).look({ gloss: 0.3, single: 1 }).tri(c[0], c[2], c[1]); };
    const put = (out, c, col) => out.color(col).look({ gloss: 0.3, single: 1 }).tri(c[0], c[1], c[2]).tri(c[0], c[2], c[1]);
    function purse(F, n, P, u, b, from) { // u: how far through their payment, b: the beat
        if (u <= 0.02) return; const c = Moves.armful(P), M = Folk.root(P), let1 = SOLD(n);
        for (let i = 0; i < PAID; i++) {
            const x = bit(n, i), g = 0.02 + (0.16 * i) / PAID, go = let1 - 0.1 + (0.45 * ((i * 0.618) % 1)), fl = 1.25 + 0.3 * hash(i, 30);
            if (u < g) continue; if (u < g + 0.14) { const h = Math.floor(hash(i, 31) * 2) * 2 - 1, away = V.mul([Math.cos(P.yaw), 0, -Math.sin(P.yaw)], 0.75 * h); fly(F, x.c.map((q) => mp(M, q)), seat(c, i), x.col, x.col, (u - g) / 0.14, hash(i, 32), { lift: 0.05, side: away, scatter: 0.3, size: 0.9 }); continue; }
            if (b < go) { put(F.loose, seat(c, i), x.col); continue; }
            if (n === 'bell' || b > go + fl) continue; const to = Props.coin(Math.floor(900 + 5200 * hash(i, 33) * (ORDER.indexOf(n) / 10))); fly(F, seat(from, i), to.c, x.col, to.col, (b - go) / fl, hash(i, 32), { lift: 0.12, scatter: 0.7, side: V.mul(dir(-18), 1.2), size: 0.8 });
        }
    }

    function payer(F, n, b) {
        const c = COURT[n], s = SOLD(n), long = s < 6.2 ? 2.8 : 2.4, u = clamp((b - (s - 0.6 * long)) / long), M = Marks.at(33)[n], A = c.from ?? [Math.atan2(M.p[0], M.p[2]) / D, Math.hypot(M.p[0], M.p[2])], t1 = s - 0.35 * long;
        const way = (A, B) => (k) => polar(mix(A[0], B[0], k), mix(A[1], B[1], k)), metres = (A, B) => Math.hypot(B[1] - A[1], (B[0] - A[0]) * D * (A[1] + B[1]) / 2);
        const t2 = s + 0.55 + (c.stay ?? 0), k0 = E.io(b / t1); let q = way(A, c.pay)(k0);
        let P = Folk.stand(n, { p: q.p, yaw: q.yaw }); if (b < t1) { const to = V.sub(polar(...c.pay).p, polar(...A).p), side = Math.atan2(to[0], to[2]) - P.yaw; Folk.walk(P, metres(A, c.pay) * k0 * Math.sign(Math.cos(side) + 0.3), { swing: 0.3 }); } Moves.look(P, EYES);
        if (u > 0) Moves.pay(P, u); const deep = 0.42 * E.bump((b - s - 0.2) / 1.7) + 0.4 * E.bump((b - 6.9) / 2.2) * (b > s + 1.6 ? 1 : 0);
        if (b > t2) { const k = clamp((b - t2) / Math.max(1, 8 - t2)), q = way(c.pay, c.to)(k), B = Folk.stand(n, { p: [...q.p], yaw: q.yaw }); Moves.backOff(B, 0.42 * (b - t2)); B.p = q.p; P.p = q.p; P.yaw = q.yaw; P = Moves.mix(P, B, E.io((b - t2) / 0.7)); }
        P.tilt = [P.tilt[0] + deep, P.tilt[1], P.tilt[2]]; P.mouth = 0.9; P.brow = 0.15; P.browLift = 0.5; return { P, u, s };
    }

    // a person sold to a front, drawn so that the last of them is one clean line and never crumbs:
    // as the eye goes round, the face slips behind the edge of the body, then arms and legs go, then
    // what looks up, and the outline of the body is what is left before there is nobody. Hands and
    // shadow stay
    const ST3 = EarlyCG.ST * 3, HAND = (p) => p.startsWith('hand'), FACE = (p) => p === 'face' || p === 'nose', LIMB = (p) => ['arms', 'legs', 'shoes'].includes(p), REST = (p) => !HAND(p) && !FACE(p) && !LIMB(p);
    function shell(F, P) {
        const R = Folk.root(P), e = V.sub(F.cam.eye, P.p); e[1] = 0; const N = V.norm(e), c = N[0] * R[2] + N[2] * R[10]; if (c > 0.9) return void Gang.show(F, P);
        Film.folk(F, P.who, P, { only: HAND }); const H = Folk.SPEC[P.who].hip + Folk.height(P.who), gone = clamp((-0.55 - c) / 0.2), slip = clamp((0.14 - c) / 0.17);
        // a triangle turned to look the other way still throws its shadow
        const W = EarlyCG.ST, turn = (s, i) => { const o = i * ST3, t = s.d.slice(o, o + W); s.d.copyWithin(o, o + W, o + 2 * W); s.d.set(t, o + W); };
        for (const [only, kind] of [[FACE, 1], [REST, 0], [LIMB, 2]]) {
            const s = EarlyCG.soup(), L = []; Film.folk(F, P.who, P, kind ? { only, out: s, Q: { front: 0 } } : { only, out: s }); let top = 0;
            if (kind === 1 && slip < 1) { const h = E.io(slip) * 0.42; for (let o = 0; o < s.n * ST3; o += W) { s.d[o] -= R[2] * h; s.d[o + 1] -= R[6] * h; s.d[o + 2] -= R[10] * h; } F.people.all(s); continue; }
            for (let i = 0; i < s.n; i++) { const [p, q, r] = s.corners(i), n = V.norm(V.cross(V.sub(q, p), V.sub(r, p))), l = Math.hypot(n[0], n[2]) || 1, d = (n[0] * N[0] + n[2] * N[2]) / l; if (V.dot(n, V.sub(F.cam.eye, p)) <= 0) continue; L.push([i, d, l, Math.max(p[1], q[1], r[1])]); if (l > 0.72) top = Math.max(top, d); }
            let m = kind === 1 ? 2 : kind === 2 ? (c < -0.15 ? 2 : -2) : c > -0.3 ? (0.1 - c) / 0.4 - 1 : Math.min(1.01, (-0.3 - c) / 0.42); if (!kind && gone < 1) m = Math.min(m, top - 0.12); // the line goes out from the feet up
            for (const [i, d, l, y] of L) if (d < m || (!kind && ((l < 0.72 && c < -0.04) || (gone > 0 && y < P.p[1] + H * gone)))) turn(s, i);
            if (kind) s.single(0); F.people.all(s);
        }
    }

    function trisAt(F, yaw, look = [0, 0], amp = 1) { const P = Tris.stand({ p: [0, 0, 0], yaw }); Tris.play(P, F.beat, { amp }); P.look = look; return P; }

    const purl = (F) => Purl.draw(F.people, Purl.stand({ ...Marks.at(33).purl, wag: Purl.wag(F.beat) }), Score.n('purl', F.t), { t: F.t });

    // ── the lamplighter: always his front to the square, both hands on the pole of his lamp ───
    function lighter(F, { x, z, up, walked, shade, yaw, reach = 2.42, warm = 1 }) {
        const y = Props.slope(x, z), P = Folk.stand('taper', { p: [x, y, z], yaw }), run = 1 - up; Folk.walk(P, walked, { stride: 0.8 }); P.tilt = [0.16 * run - 0.12 * up, 0.12 * run, 0]; P.mouth = 0.8; P.look = [0, 0.8 * up];
        const f = [Math.sin(P.yaw), 0, Math.cos(P.yaw)], l = [f[2], 0, -f[0]], o = V.add(P.p, V.add(V.mul(f, mix(0.66, 0.8, up)), [0, mix(1.5, reach, up) + 0.05 * run * Math.sin(walked * 5), 0])), M = frame(o, [0.12 + 0.1 * run, P.yaw, 0.1 * run]);
        const g = 0.055; Folk.grab(P, 'R', V.add(mp(M, [0, 0.27, 0]), V.mul(l, -g)), { fingers: V.add(f, V.mul(l, 0.15)), palm: l, curl: 0.9, pole: [-0.1, -1, 0] }); Folk.grab(P, 'L', V.add(mp(M, [0, -0.17, 0]), V.mul(l, g)), { fingers: V.add(f, V.mul(l, -0.15)), palm: V.mul(l, -1), curl: 0.9, pole: [0.1, -1, 0] });
        const a = F.people.n; shell(F, P); Props.lantern(F, M);
        // the lamp lights the hands that carry it, and his face
        const c = mp(M, [0, 1.15, 0]), W = EarlyCG.ST; for (let i = a; i < F.people.n; i++) { const d = V.sub(c, F.people.centre(i)), [p, q, r] = F.people.corners(i), w = 0.8 * warm * Math.max(0, V.dot(V.norm(V.cross(V.sub(q, p), V.sub(r, p))), V.norm(d)) + 0.25 * warm) / (0.35 + V.dot(d, d)); for (let k = 0; k < 3; k++) { const o = i * ST3 + k * W + 6; F.people.d[o] += 1.0 * w; F.people.d[o + 1] += 0.7 * w; F.people.d[o + 2] += 0.28 * w; } }
        if (!shade) return;
        // his shadow lies up the hillside towards us: every triangle of him sent down the light
        const K = V.norm(Look.at(F.bar).keyDir), out = F.loose, fall = (p) => { let u = 0, v; const h = (t) => p[1] - K[1] * t - Props.slope(p[0] - K[0] * t, p[2] - K[2] * t); while (u < 9 && h(u) > 0) u += 0.3; v = Math.max(0, u - 0.3); for (let i = 0; i < 6; i++) { const m = (u + v) / 2; if (h(m) > 0) v = m; else u = m; } return [p[0] - K[0] * u, p[1] - K[1] * u + 0.035, p[2] - K[2] * u]; };
        const S = EarlyCG.soup(), n = F.people.n; S.within(M, () => S.all(F.cast[F.cast.length - 1].s)); out.color('#3c4840').look({ glow: 1 });
        const lay = (s, i) => { const [p, q, r] = s.corners(i).map(fall), up = (q[2] - p[2]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[2] - p[2]); if (up > 0) out.tri(p, q, r); else out.tri(p, r, q); };
        for (let i = a; i < n; i++) lay(F.people, i); for (let i = 0; i < S.n; i++) lay(S, i);
    }

    // the town, whose heap grows `lag` seconds after the score says: what was let go is still flying
    const town = (F, lag, o) => { const G = Object.create(F, { t: { value: F.t - lag } }); Marks.town(lag > 0 ? G : F, o); };

    const SHOTS = [
        // 33  her view: they pay, they bow, they withdraw backwards
        (F, b) => {
            const o = E.io(b / 7.5), yaw = mix(0, -0.42, o), H = mix(20, -22, o) * D, nod = Math.cos(b * PI) * 0.008, eye = [Math.sin(yaw) * 0.04, 1.6 + nod, Math.cos(yaw) * 0.04];
            F.cam = { eye, at: [eye[0] + Math.sin(H) * 3, 1.24 + nod, eye[2] + Math.cos(H) * 3], fov: 0.95, roll: 0.012 * Math.sin(b * PI / 2) };
            F.style = { keyDir: V.norm([-0.72, 0.5, -0.62]), ambUp: [0.5, 0.47, 0.52], ambDn: [0.4, 0.36, 0.38] };
            town(F, 0.55 * (1 - seg(b, 6, 8)));
            for (const n of ORDER) { const { P, u, s } = payer(F, n, b); Gang.show(F, P); if (b < s + 2.2) purse(F, n, P, u, b, Moves.armful(payer(F, n, s).P)); }
            for (const n of ['quoin', 'plinth', 'shim', 'lug']) Gang.show(F, Moves.look(Marks.stand(33, n), [-1, 1, 2.2]));
            // our own hands on our own guitar; and what the Bell pays comes in at our eyes
            const T = trisAt(F, H, [0, 0], 0.35); T.guitar = 'world'; T.G = mm(frame([eye[0], nod, eye[2]], [0, H, 0]), frame([-0.1, 0.97, 0.98], [-1.62, 0.1, 0.12])); const HANDS = ['guitar', 'arms', 'handL', 'handR']; Film.tris(F, T, { only: (p) => HANDS.includes(p) });
            const d = Score.deals.find((x) => x.id === 'eyes2'), c = Moves.armful(payer(F, 'bell', 2).P); for (const f of Film.planOf(d)) { if (F.t < f.dep || F.t >= f.land) continue; const i = f.from, x = bit('bell', i % PAID), l = i % 2 ? 0.34 : -0.34, e = V.add(eye, [Math.cos(H) * l, 0.02 + 0.1 * (hash(i, 41) - 0.5), -Math.sin(H) * l]), B = seat(e, i, 0.04); fly(F, seat(c, i), B, x.col, x.col, (F.t - f.dep) / (f.land - f.dep), f.h, { lift: 0.62, scatter: 0.9, side: V.mul([Math.cos(H), 0, -Math.sin(H)], i % 2 ? 0.35 : -0.95), size: 1 }); }
        },
        // 35  the same moment from the bench: there is nobody
        (F, b) => {
            const side = Film.path([[-1, -0.5], [4, 0], [9, 0.55]], b), eye = V.add(V.mul(dir(AXIS), 6.95 - 0.05 * b), V.mul(dir(AXIS + 90), side));
            F.cam = { eye: [eye[0], 1.32, eye[2]], at: V.add(V.mul(dir(AXIS), 1.6), V.add(V.mul(dir(AXIS + 90), side * 0.55), [0, 1.22, 0])), fov: 0.84 };
            town(F, 0.55 * (1 - seg(b, 0, 1.2)));
            for (const n of ORDER) {
                const m = BACKS[n], P = Folk.stand(n, { p: [...m.p], yaw: m.yaw }), B = Folk.stand(n, { p: [...m.p], yaw: m.yaw }); Moves.clap(P, F.beat, { on: [2, 4], up: m.up });
                Moves.backOff(B, 0); shell(F, Moves.mix(B, P, seg(b, 0.15, 0.75))); if (SOLD(n) > 6.3) purse(F, n, B, 1, b + 8, Moves.armful(Moves.pay(Folk.stand(n, { p: [...m.p], yaw: m.yaw }), 0.6)));
            }
            const from = (i) => { const n = ORDER[i % 10], c = Film.memo('s07 back ' + n, (s) => Folk.piece('back', Folk.stand(n, { p: [...BACKS[n].p], yaw: BACKS[n].yaw }), 2)), k = Math.floor(hash(i, 9) * c.n); const m = c.centre(k); return { c: c.corners(k).map((p) => V.lerp(m, p, 0.4)), col: Film.colorOf(c, k) }; };
            purl(F);
            const T = trisAt(F, -0.75), bow = seg(b, 5.7, 6.4) * (1 - seg(b, 7, 7.9)); T.tilt = [T.tilt[0] + 0.42 * bow, T.tilt[1], T.tilt[2]]; T.lid = 1 - 0.5 * bow; T.blink = 0;
            Film.tris(F, T, { ends: { backs: from } });
        },
        // 37  Quoin goes round one of them, and the camera with him
        (F, b) => {
            const J = polar(-20, 4.2), th = Film.path([[0, -10], [0.7, 2], [3.7, 142], [4.5, 146], [6, 74], [8, 60]], b), r = Film.path([[0, 3.3], [4, 2.8], [6, 3.0], [8, 2.8]], b), y = Film.path([[0, 1.7], [4, 1.3], [8, 1.45]], b);
            // round him with his left shoulder to him, a look at the front of it, and back again
            const way = (h, q) => ({ p: V.add(J.p, V.mul(dir(h), q)), yaw: (h + 90) * D }), Q = Folk.stand('quoin'), go = seg(b, 0, 3.5, (u) => u), back = seg(b, 4.3, 5.5, (u) => u), H0 = -62, H1 = 58, H2 = -10;
            if (b < 4.3) Moves.steps(Q, (t) => way(mix(H0, H1, t), mix(1.6, 1.3, t)), go, 7); else Moves.steps(Q, (t) => way(mix(H1, H2, t), mix(1.3, 0.97, t)), back, 3);
            F.cam = { eye: V.add(J.p, V.add(V.mul(dir(th), r), [0, y, 0])), at: V.add(V.lerp(J.p, Q.p, 0.32), [0, 1.0, 0]), fov: 0.84 }; F.style = { ambUp: [0.58, 0.55, 0.6], ambDn: [0.45, 0.42, 0.46] };
            Marks.town(F);
            const turn = seg(b, 6.35, 7.2), P = Folk.stand('jug', { p: [...J.p], yaw: J.yaw }), feel = seg(b, 5.5, 5.9); P.mouth = 0.95; P.browLift = 0.6 + 0.4 * feel; P.squash = 1 + 0.05 * feel * Math.sin(b * 9) * (1 - turn); if (turn) Moves.turnAway(P, turn, { by: 100 * D, n: 3 }); Moves.clap(P, F.beat, { on: [2, 4] }); shell(F, P);
            const inn = seg(b, 5.1, 5.9), T = V.add(J.p, V.add(V.mul(dir(H2), mix(0.75, -0.02, inn) - 0.36 * seg(b, 7.1, 7.5)), [0, mix(1.25, 1.0, inn) + 0.2 * seg(b, 7.1, 7.5), 0])); if (b > 4.7) { const G = Folk.stand('quoin', { p: Q.p, yaw: Q.yaw, feet: Q.feet }); Folk.grab(G, 'L', T, { fingers: V.add(dir(H2 + 180), [0, -0.2, 0]), palm: [0, -1, 0], curl: 0.15 + 0.35 * Math.max(0, Math.sin((b - 7) * PI * 2)) * seg(b, 7, 7.2) }); Object.assign(Q, Moves.mix(Q, G, seg(b, 4.7, 5.1))); }
            const wow = seg(b, 3.3, 3.7) * (1 - seg(b, 4.5, 4.9)) + seg(b, 6.75, 7.05); Q.brow = mix(-0.35, 0.75, wow); Q.browLift = mix(-0.2, 1.5, wow); Q.lid = mix(0.72, 1.1, wow); Q.mouth = mix(-0.5, 0.1, wow); Q.open = 0.5 * wow; Q.tilt = [Q.tilt[0] - 0.1 * wow + 0.12 * inn * (1 - wow), Q.tilt[1], Q.tilt[2] + 0.1 * inn]; Moves.look(Q, b < 6.6 ? V.add(J.p, [0, 1.1, 0]) : V.add(T, [0, 0.1, 0]), { turn: 0.5 }); Gang.show(F, Q);
            [['pear', -3.6, 4.0], ['skittle', -4.5, 4.9], ['egg', -4.5, 3.0], ['drum', -5.4, 4.1], ['bell', -3.8, 5.9]].forEach(([n, x, z]) => { const C = Folk.stand(n, face(x, z)); C.mouth = 0.9; Moves.look(C, [0, 1.2, 0]); Moves.clap(C, F.beat, { on: [2, 4] }); shell(F, C); });
            purl(F); Film.tris(F, trisAt(F, -0.35));
        },
        // 39  the lit hill: we go along the street between the two rows with him, and at every beat
        // his lamp goes up to one more window
        (F, b) => {
            const W = [-12.75, -8.9, -5.5, -2.25, 1.0, 4.6], k = Math.floor(b), u = b - k, x = mix(W[k], W[k + 1], E.io((u - 0.14) / 0.72)), up = 1 - seg(u, 0.12, 0.34) * (1 - seg(u, 0.62, 0.84)), y = Props.windowAt(Props.LIT + Math.round(b))[1];
            F.cam = { eye: Film.path([[-1, [-15.4, 7.9, -12.7]], [0, [-13.8, 7.9, -12.7]], [2, [-4.8, 7.8, -12.7]], [4, [1.2, 7.7, -12.7]], [5, [3.6, 7.7, -12.7]]], b), at: Film.path([[-1, [-14, 6.1, -18.4]], [0, [-11.8, 6.1, -18.4]], [2, [-5, 6.1, -18.4]], [4, [1.0, 6.2, -18.4]], [5, [3.4, 6.2, -18.4]]], b), fov: 0.86 };
            Marks.town(F, { skip: ['hill', 'south'] }); Props.windows(F, Props.LIT + 1 + Math.floor(b + 1e-4)); lighter(F, { x, z: -18.35, up, walked: x, yaw: mix(0.95, 0.4, up), reach: clamp(y - 1.12 - Props.slope(x, -18.35), 1.5, 2.55), warm: 0.3 });
        },
        // 40  and its back: nobody, two hands and a lamp going along the ridge
        (F, b) => {
            const x = Film.path([[-1, 1.2], [0, 3.4], [1, 5.0], [2, 6.9], [3, 8.8]], b), z = -22.1, y = Props.slope(x, z);
            F.cam = { eye: Film.path([[-1, [2.6, 6.5, -25.5]], [3, [6.3, 6.4, -25.2]]], b), at: Film.path([[-1, [2.9, 7.5, -22]], [3, [7.0, 7.4, -22]]], b), fov: 0.84 }; F.style = { ambUp: [0.62, 0.58, 0.6], ambDn: [0.5, 0.44, 0.42] };
            Marks.town(F, { skip: ['hill', 'south'] }); Props.windows(F, Props.LIT + 5 + Math.floor(b + 1e-4)); lighter(F, { x, z, up: 0.55 + 0.45 * (1 - seg(Math.abs(b - Math.round(b)), 0.16, 0.42)), walked: x, shade: true, yaw: 0.05, warm: 2.6 });
            // down there they are, and he is not among them
            ORDER.forEach((n, i) => { if (n === 'taper') return; const [a, r] = [[-16, 2.7], [-35, 2.7], [38, 2.9], [-26, 3.7], [22, 3.7], [-54, 3.0], [56, 3.2], [42, 4.0], [-44, 3.9]][i], m = polar(a, r), P = Folk.stand(n, { p: m.p, yaw: Math.atan2(m.p[0] - 0.9, m.p[2] - 7.4) }); P.mouth = 0.9; Moves.clap(P, F.beat, { on: [2, 4] }); shell(F, P); });
            purl(F); Film.tris(F, trisAt(F, 0));
        },
        // 41  the arcade lets go of its nine balls: from under the parapet back between her boots
        (F, b) => {
            const eye = Film.path([[0, [-0.35, 0.42, -4.3]], [1.3, [0.1, 0.4, -3.1]], [2.3, [0, 0.3, -0.1]], [3.2, [0, 0.5, 1.15]], [4, [0, 0.66, 1.5]]], b), at = Film.path([[0, [-4.3, 2.35, -8.6]], [1.3, [-1.5, 2.1, -8.6]], [2.1, [0, 1.1, -6]], [3.1, [0, 0.12, -0.6]], [4, [0, 0.1, 0.3]]], b);
            F.cam = { eye, at, fov: Film.path([[0, 1.1], [2.3, 1.05], [4, 0.72]], b), near: 0.2 };
            // she stands up on straight legs, wide enough apart for a camera
            Marks.town(F, { skip: ['balls'] }); const T = trisAt(F, 0, [0, 0], 0.2); T.p = [0, 0.1, 0]; for (const [k, x, z] of [['R', -0.35, -0.03], ['L', 0.35, 0.05]]) T.feet[k] = { ...T.feet[k], p: [x, T.feet[k].p[1] - 0.1, z] }; Props.balls(F, { P: T });
            const RING = { bell: polar(-104, 2.9), drum: face(1.4, -5.3), pear: face(3.4, -1.9), skittle: polar(-80, 3.0), jug: polar(-52, 2.9), egg: polar(-24, 3.1), bobbin: polar(0, 3.4), top: polar(24, 3.1), bap: polar(52, 2.9), taper: polar(78, 3.1) };
            for (const n of CROWD) { const m = RING[n], j = { drum: 2.2, pear: 3 }[n], P = Folk.stand(n, { p: [m.p[0], j ? 0.2 * E.bump((b - j) / 0.7) : 0, m.p[2]], yaw: m.yaw }); P.mouth = 0.9; Moves.look(P, [0, 0.3, 0]); Gang.show(F, P); }
            Film.tris(F, T); F.mirrorAt = [0, 0.25, 0.4];
        },
        // 42  Quoin leans on the arcade, and it leans back
        (F, b) => {
            F.cam = { eye: [-8.6 + 0.05 * b, 1.2, -5.05], at: [-5.25, 1.68, -8.4], fov: 0.93 };
            const w = b - 0.5, tilt = w < 0 ? 0 : -0.4 * Math.exp(-0.8 * w) * Math.sin(w * 2.6), PIER = Plaza.X0 + Plaza.BAY, zf = Plaza.Z;
            Marks.town(F, { skip: ['arcade'] }); Props.arcade(F, { tilt });
            for (const n of CROWD) shell(F, Marks.pose(43, n, F.beat));
            // his right shoulder on the pier and his face to us; then there is nothing behind his shoulder.
            // He looks up at it, down at his rope, and calls the others with one jerk of the brow
            const M = Marks.at(43).quoin, ROPE = [-5.55, 0, -7.1], start = [PIER, 0, zf + 0.98], fall = seg(b, 0.5, 1.1), t = clamp((b - 1.2) / 2.7), up = seg(b, 1.5, 1.8) * (1 - seg(b, 2.05, 2.3)), down = seg(b, 2.05, 2.3) * (1 - seg(b, 2.7, 2.85)), jerk = E.bump((b - 2.85) / 0.45);
            const lean = Folk.stand('quoin', { p: start, yaw: -PI / 2 }), Q = Folk.stand('quoin'); lean.tilt = [0.02, 0, 0.44 + 0.24 * fall];
            Moves.steps(Q, (q) => ({ p: V.lerp(start, M.p, q), yaw: Film.path([[1.2, -90], [1.9, -72], [2.7, -28], [3.15, -30], [3.9, -180]], 1.2 + 2.7 * q) * D }), t, 7);
            const P = b < 1.2 ? lean : Moves.mix(lean, Q, seg(b, 1.2, 1.55)); if (b >= 1.2) { P.p = Q.p; P.yaw = Q.yaw; P.feet = Q.feet; }
            P.lid = mix(0.45, 1.1, seg(b, 0.6, 0.85)); P.brow = mix(0, 0.7, fall) - 0.9 * seg(b, 2, 2.3); P.browLift = mix(0.2, 1.4, fall) - 1.5 * seg(b, 2, 2.3) + 2.4 * jerk; P.mouth = mix(0.35, -0.3, fall); P.open = 0.6 * fall * (1 - seg(b, 1.9, 2.2));
            if (up > 0) Moves.look(P, [PIER, 3.4, zf], { k: up, turn: 0.55 }); if (down > 0) Moves.look(P, ROPE, { k: down }); P.tilt = [P.tilt[0] - 0.16 * jerk, P.tilt[1] + 0.25 * jerk, P.tilt[2] - 0.12 * jerk]; if (jerk > 0) P.look = [0.9, 0.2];
            const G0 = Marks.pose(43, 'quoin', F.beat); G0.yaw -= 2 * PI; Gang.show(F, Moves.mix(P, G0, seg(b, 3.6, 3.95))); Props.coil(F, { M: frame(ROPE), flat: true, r: 0.3, turns: 7 });
            for (const [n, yaw, at] of [['plinth', 0.5, 3.1], ['shim', -0.9, 3.2], ['lug', 1.2, 3.25]]) { const m = Marks.at(43)[n], G = Marks.stand(43, n); Moves.steps(G, (q) => ({ p: m.p, yaw: mix(yaw, yaw > 0 ? PI : -PI, q) }), clamp((b - at) / 0.65), 3); const E1 = Marks.pose(43, n, F.beat); if (yaw < 0) E1.yaw -= 2 * PI; Gang.show(F, Moves.mix(G, E1, seg(b, 3.75, 3.95))); }
            Film.tris(F, trisAt(F, 0)); F.mirrorAt = [0, 1.15, 0];
        },
    ];
    return {
        id: 's07', from: 33, to: 43,
        shots: [[33, 'They pay and leave backwards'], [35, 'From the other side there is nobody'], [37, 'Quoin walks round one of them'], [39, 'The lit hill'], [40, 'And its back'], [40.5, 'The arcade lets go of its balls'], [42, 'It leans back']],
        draw(F) { SHOTS[F.i](F, F.sb * 4); },
    };
})());
