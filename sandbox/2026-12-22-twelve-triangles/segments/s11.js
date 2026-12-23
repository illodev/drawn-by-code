// 11 · FROM BELOW (bars 69 to 87). One thing moves at a time and the camera holds.
//   69 she sinks out of her own portrait · 72 she waits for the applause, seen from among those
//   in front, who from behind are not there: only their shadows have arms · 74 the shadows go home
//   alone · 75 to the foot of the wall · 76 Quoin's hands remember a neck · 78 the porters rope her, and this load does
//   not move · 80 he leans on the rope and it sings · 82 two people play one rope · 85 four backs
(() => {
    const { V, frame, mm, mp } = EarlyCG, { clamp, mix, seg, E, pulse, hash } = Film, PI = Math.PI, DEG = PI / 180;
    const W = Plaza.WELL, C = [W.x, 0, W.z], bump = E.bump, lin = (x, a, b) => clamp((x - a) / (b - a));
    const T0 = (b) => Film.T0(b);
    const FLAT = ['bell', 'pear', 'egg', 'jug', 'bobbin', 'drum', 'skittle', 'top', 'bap', 'taper'];
    // the round and she on it: it lands with a knock 0.18 of a bar after each fall
    const well = (F) => Score.well(F.bar), knock = (F) => { const b = Math.floor(F.bar); return b < 69 || b > 71 ? 0 : clamp(1 - (F.bar - b - 0.17) / 0.12) * (F.bar - b > 0.15 ? 1 : 0); };
    const at = (P, k, p, o) => Folk.grab(P, k, p, o);
    const purl = (F, p = [4.6, 0, -4.4], yaw = -0.7) => Purl.draw(F.people, Purl.stand({ p, yaw }), Score.n('purl', F.t), { t: F.t });
    const fist = (P) => { P.hands.L = { ...P.hands.L, curl: 1, thumb: 0.9 }; return P; };
    const her = (F, P) => { F.mirrorAt = [P.p[0], P.p[1] + 1.15, P.p[2]]; return Film.tris(F, P); };

    // ── 69 · the portrait stays; only she goes ─────────────────────────────────────────────
    function sinks(F) {
        F.cam = { ...Marks.CAM[69] }; const w = well(F); Marks.town(F); Props.name(F); purl(F);
        const live = seg(F.bar, 69, 69.4);
        for (const n of [...FLAT, 'plinth', 'shim', 'lug', 'quoin']) {
            const m = Marks.at(69)[n], h = hash(FLAT.indexOf(n) + 3, 2), P = Folk.stand(n, { p: [...m.p], yaw: m.yaw }), low = Score.well(F.bar - 0.06 - 0.1 * h);
            Moves.cheer(Moves.look(P, [0, 1.5 + low, 0]), 1);
            P.y += live * 0.05 * bump(((F.beat + h * 0.5) % 1)) ; P.tilt[2] += live * 0.05 * Math.sin((F.beat * 0.5 + h) * PI); Film.folk(F, n, P);
        }
        const P = Tris.play(Tris.stand({ p: [0, w, 0] }), F.beat), k = knock(F); P.lid = 1 - 0.5 * seg(F.bar, 69.2, 69.8); P.brow = 0.15 * live; P.y -= 0.07 * k; P.squash = 1 - 0.05 * k; P.lockSwing = [P.lockSwing[0], P.lockSwing[1] + 0.12 * bump(lin(F.bar % 1, 0.0, 0.18)) - 0.06 * k];
        her(F, P);
    }

    // ── 72 · she waits ─────────────────────────────────────────────────────────────────────
    // The lens stands among those in front, who from behind are not there. What is there is
    // their shadow: each stands so far off that the hands of it meet on the stone at the rim.
    const BACK = ['bell', 'pear', 'egg', 'jug', 'bobbin'], FORE = ['taper', 'bap', 'skittle', 'drum', 'top'];
    const SUN = Math.atan2(-0.5, 0.78), LONG = Math.hypot(0.5, 0.78) / 0.62, S = [Math.sin(SUN), 0, Math.cos(SUN)], X = [Math.cos(SUN), 0, -Math.sin(SUN)];
    const REACH = { taper: 3.12, bap: 1.95, skittle: 2.2, drum: 1.72, top: 1.92 }; // how high the raised hands of each get
    const fore = (n) => { const i = FORE.indexOf(n), x = [-1.95, -0.98, 0, 1.0, 1.95][i], rim = Math.sqrt(Math.max(0, 1.95 ** 2 - x * x)), p = V.add(C, V.add(V.mul(X, x), V.mul(S, rim + REACH[n] * LONG))); return { p, yaw: SUN + PI }; };
    // both arms up and out, and on 2 and 4 together with all their might: they go through
    function swing(P, beat, big = 1) {
        const x = (((beat + 1) % 2) + 2) % 2, n = Folk.SPEC[P.who], y = REACH[P.who] ?? n.hip + n.body.at(-1)[1] + 0.2, wide = 0.52 * big;
        const k = Film.path([[0, 0], [0.16, -0.5], [0.45, -0.3], [0.95, 0.9], [1.3, 1], [1.62, 1.08], [2, 0]], x), dip = 0.1 * bump(lin(x, 0.3, 1.1));
        for (const [h, d] of [['R', -1], ['L', 1]]) Moves.hand(P, h, [d * k * wide, y - dip - 0.12 * Math.abs(k) ** 3, 0.12], { fingers: [d * (k - 0.2) * 0.7, 1, 0], palm: [-d, 0, 0], reach: 1.25, pole: [d, -0.2, 0.1] });
        P.y += 0.05 * bump(lin(x, 1.5, 2)) + 0.05 * bump(lin(x, 0, 0.5)); return P;
    }
    const key = (x, K) => Film.path(K, x);
    function waits(F) {
        const b = F.bar, e = V.add(C, V.add(V.mul(S, 5.5), V.mul(X, 0.1))); F.cam = { eye: [e[0], 2.6, e[2]], at: V.add(V.add(C, V.mul(S, 1.1)), [0, -0.75, 0]), fov: 0.84 }; Marks.town(F); purl(F);
        for (const n of BACK) { const m = Marks.at(69)[n], P = Folk.stand(n, { p: [...m.p], yaw: m.yaw }); swing(P, F.beat); Film.folk(F, n, P); }
        for (const n of FORE) { const P = Folk.stand(n, fore(n)); swing(P, F.beat); Film.folk(F, n, P); }
        // she shuts her eyes to hear it better; then one side, then the other
        const P = Tris.play(Tris.stand({ p: [0, -1.5, 0], yaw: SUN * 0.8 }), 0, { amp: 0, strum: 1 });
        P.lid = key(b, [[72, 1], [72.1, 1], [72.18, 0.04], [72.42, 0.04], [72.5, 1], [73.7, 1], [73.85, 0.72], [74, 0.72]]);
        P.brow = key(b, [[72, 0.2], [72.2, 0.5], [72.45, 0.5], [72.55, 0.1], [73.3, 0.4], [73.8, 0.9]]);
        P.look = [key(b, [[72, 0], [72.55, 0], [72.64, 0.9], [73.0, 0.9], [73.1, -0.9], [73.5, -0.9], [73.6, 0], [74, 0]]), key(b, [[72, 0.2], [72.2, 0.5], [72.55, 0], [74, -0.1]])];
        P.tilt = [key(b, [[72, -0.05], [72.2, -0.2], [72.42, -0.2], [72.55, 0.06], [73.6, 0.06], [73.85, -0.02]]), 0.32 * P.look[0], -0.06 * P.look[0]];
        P.y += key(b, [[72, 0], [72.42, 0.02], [72.6, 0.07], [73.55, 0.07], [73.85, -0.05], [74, -0.05]]); P.lockSwing = [0.04 * P.look[0], -0.06 * (P.tilt[0] + 0.05)]; her(F, P);
    }

    // ── 74 · the shadows go home alone ─────────────────────────────────────────────────────
    // First from behind her: two a beat, each turns to go, is a line, and is not there.
    const GO = [['bell', 74.25, -2.75], ['pear', 74.25, -2.85], ['egg', 74.5, -2.95], ['jug', 74.5, -2.95], ['bobbin', 74.75, -2.8]];
    function home(F) {
        const b = F.bar, x = F.sb; F.cam = { eye: [0.2, 1.72, 4.35], at: [0.5, 0.55, -3.2], fov: 0.82 };
        Marks.town(F); Props.name(F); purl(F); const sun = Look.at(b).keyDir;
        GO.forEach(([n, t0, way], i) => {
            const m = Marks.at(69)[n], u = lin(b, t0 - 0.06, t0 + 0.16), P = Folk.stand(n, { p: [...m.p], yaw: m.yaw }), by = ((way - m.yaw + 5 * PI) % (2 * PI)) - PI;
            if (u < 0.75) { const down = 1 - seg(x, 0.02 + 0.07 * hash(i, 1), 0.16 + 0.07 * hash(i, 1)); if (u > 0) Moves.turnAway(P, u, { by, n: 3 }); else Moves.look(P, [0, 0.1, 0]); if (down > 0) Moves.cheer(P, 0.9 * down); P.mouth = mix(P.mouth, 0.05, 1 - down); Film.folk(F, n, P); return; }
            shade(F, n, { p: m.p, yaw: way, s: 1.35 * Math.max(0, F.t - T0(t0 + 0.12)), flat: 1 - seg(u, 0.75, 1), sun });
        });
        const P = Tris.play(Tris.stand({ p: [0, -1.5, 0], yaw: PI }), 0, { amp: 0, strum: 1 }); P.tilt = [-0.12, -0.2 * seg(x, 0.2, 0.5) + 0.35 * seg(x, 0.5, 0.9), 0]; P.brow = 0.8; P.y += 0.06 * seg(x, 0.3, 0.9); her(F, P);
    }
    // somebody's shadow with nobody over it, s metres on from p
    function shade(F, n, { p, yaw, s, flat = 0, sun, stride = 0.62, pose }) {
        const P = Folk.walk(Folk.stand(n, { p: [p[0] + Math.sin(yaw) * s, 0, p[2] + Math.cos(yaw) * s], yaw }), s, { stride }); pose?.(P); return Moves.shadow(F.people, n, P, { key: sun, Q: Folk.level(1), flat });
    }
    // Then over the clear stone to the foot of the wall, five abreast, long and sociable
    // (abreast as the light sees them: k metres across it, back metres behind the first)
    const ABREAST = [['bap', -2.35, 0.2], ['taper', -1.3, 1.5], ['drum', 0.15, 0], ['skittle', 1.1, 0.55], ['top', 0.2, 4.1]];
    function wall(F) {
        const b = F.bar, u = F.sb; F.cam = Film.cam(u, { eye: [[0, [-8.3, 3.1, 1.9]], [0.85, [-8.0, 3.5, -0.3]], [1, [-7.98, 3.5, -0.4]]], at: [[0, [-5.6, 0, -4.4]], [0.85, [-5.35, 0, -6.6]], [1, [-5.33, 0, -6.7]]], fov: 0.84 });
        Marks.town(F); Props.name(F); purl(F); const sun = Look.at(b).keyDir, way = PI - 0.32, s = 1.62 * F.st;
        ABREAST.forEach(([n, k, back], i) => { const p = V.add(V.add([-6.6, 0, -2.75], V.mul(X, k)), V.mul(S, back)); shade(F, n, { p, yaw: way, s: s + 0.31 * i, sun, pose: (q) => {
            const sway = 0.07 * Math.sin(F.beat * PI + i);
            if (n === 'bap') { q.tilt[2] -= 0.1 + sway; } if (n === 'taper') { q.tilt[2] += 0.1 + sway; Moves.arm(q, 'L', { out: 1.0, fwd: 0, len: 1 }); }
            if (n === 'drum') { q.tilt[2] -= 0.1 + sway; Moves.arm(q, 'R', { out: 1.75, fwd: 0, len: 1.15 }); } if (n === 'skittle') q.tilt[2] += 0.08 - sway;
            if (n === 'top') swing(q, F.beat, 0.9);
        } }); });
        her(F, Tris.stand({ p: [0, -1.5, 0], yaw: PI }));
    }

    // ── 76 · his hands remember without him ────────────────────────────────────────────────
    function neck(F) {
        const u = F.sb / 2; F.cam = { eye: [-9.0, 1.3, 5.9], at: [-3.9, 1.1, 1.5], fov: 0.58 }; Marks.town(F); Props.name(F);
        const N = Splice.neck(F.beat, u, { p: [-5.6, 0, 2.7], yaw: -PI / 2 }); Film.folk(F, 'quoin', N.P);
        // the turns end inside his fist: from this side their ends would come out of the back of it
        if (u < 0.845) N.rope.slice(0, -3).forEach((l) => { l.pts = l.pts.map((q) => V.add(q, V.mul(N.at.dir, Math.max(0, 0.015 - V.dot(V.sub(q, N.at.low), N.at.dir))))); });
        Splice.rope(F.lines, N.rope);
        her(F, Tris.play(Tris.stand({ p: [0, -1.5, 0], yaw: -0.55 }), F.beat));
    }

    // ── 78 · this load does not move ───────────────────────────────────────────────────────
    // d along the rope from the fountain to Plinth, f across it towards the sun and the lens
    const DIR = V.norm(V.sub(Chip.ROPE.b, Chip.ROPE.a)), D = V.norm([DIR[0], 0, DIR[2]]), FV = [-D[2], 0, D[0]], loc = (d, f, y = 0) => [D[0] * d + FV[0] * f, y, D[2] * d + FV[2] * f];
    // my own rope: the fountain's rim to the place where Plinth ends up sitting on it
    const R = { a: Chip.ROPE.a, b: [2.25, 0.15, 1.85] }, on = (s) => V.lerp(R.a, R.b, s), GOLD = '#ffe2a0';
    const MEN = ['plinth', 'lug', 'quoin', 'shim'], RA = loc(2.75, -0.32, 0.5), RB = loc(7.0, -0.32, 0.72), POP = 79.5, BACKWARDS = Math.atan2(-D[0], -D[2]);
    const heave = (n, i, beat) => { // the loop low on their waists, never across a face
        const P = Gang.heave(n, { rope: [RA, RB], p: loc(3.35 + 0.85 * i, -0.32), beat: beat - 312, per: 2, bare: n !== 'quoin', slip: 0.15, k: i, side: i % 2 ? -1 : 1 }), knot = V.lerp(RA, RB, clamp((V.dot(P.p, D) - 2.75 - 0.75) / 4.25));
        if (P.ropes) { P.ropes = []; Gang.noose(P, knot, { q: 0, y: n === 'plinth' ? 0.12 : 0.1 }); } return P;
    };
    const strand = (J, u) => { const L = [0]; for (let i = 1; i < J.length; i++) L.push(L[i - 1] + V.len(V.sub(J[i], J[i - 1]))); const l = u * L.at(-1); let i = 1; while (i < J.length - 1 && L[i] < l) i++; return V.lerp(J[i - 1], J[i], (l - L[i - 1]) / (L[i] - L[i - 1] || 1)); };
    function rope(F) {
        const b = F.bar, v = lin(b, POP, POP + 0.15), tug = Math.max(0, 1 - Math.min(...[78, 78.5, 79, 79.5].map((h) => (b >= h ? (b - h) / 0.3 : 9)))) * (v ? 0 : 1);
        F.cam = { eye: loc(-2.3, 1.85, 2.25), at: loc(2.1, -0.4, 0.06), fov: 0.72 }; Marks.town(F); Props.name(F);
        const P = Tris.play(Tris.stand({ p: [0, -1.5, 0], yaw: -0.75 }), F.beat, { amp: 0.6 }); P.look = [0.95, 0.35]; P.tilt[2] -= 0.05 * tug; P.shift[0] += 0.04 * tug;
        if (v > 0) { P.look = [0.1, 1]; P.brow = 0.5; P.tilt[0] -= 0.12 * E.io(v); P.lockSwing[1] += 0.12 * bump(v); } her(F, P);
        MEN.forEach((n, i) => {
            const H = heave(n, i, Math.min(F.beat, POP * 4 + 0.2)), w = lin(b, POP + 0.03, POP + 0.13 + 0.015 * i); if (w <= 0) return void Gang.show(F, H);
            const at = n === 'plinth' ? [R.b[0], 0, R.b[2]] : V.add([H.p[0], 0, H.p[2]], V.mul(D, 0.3)), Z = Gang.sit(n, { at, yaw: BACKWARDS, beat: F.beat, hang: false, bare: n !== 'quoin', k: i }), q = Moves.mix(H, Z, w * w); delete q.ropes; delete q.grips;
            const k = b - (POP + 0.13 + 0.015 * i); if (k > 0) { q.squash *= 1 - 0.16 * Math.exp(-k * 14) * Math.cos(k * 40); q.browLift = 0.6; q.brow = 0.6 * Math.exp(-k * 3); } q.open = 0.6 * bump(w); Film.folk(F, n, q);
        });
        // under her arms, round the solid; when it slips off it goes up over the curl and falls tight
        const r = Tris.rig(P), L = (x, z) => mp(r.body, [x, -0.16, z]), c = [L(-0.56, -0.43), L(-0.56, 0.43), L(0.56, 0.43), L(0.56, -0.43)], e = E.io(v * 1.15), end = V.lerp(RA, R.b, e);
        if (v < 1) for (const J of [[R.a, c[0], c[1], c[2], RA], [R.a, c[0], c[3], c[2], RA]]) { let q = null; for (let i = 0; i <= 40; i++) { const u = i / 40, p0 = strand(J, u), p1 = V.lerp(R.a, end, u), p = V.add(v ? V.lerp(p0, p1, e) : p0, [0, 1.25 * bump(v) * Math.sin(PI * u) ** 2, 0]); if (q) F.lines.line(q, p, GOLD, 2.2); q = p; } }
        else Chip.string(F.lines, R.a, R.b, { bellies: 1, amp: Chip.ring(F.t - T0(POP + 0.15), 0.12, 0.35), t: F.t });
        if (!v) F.lines.line(RA, RB, GOLD, 2.2);
    }

    // his triangle, drawn round in light: it must be seen in his hand and against the dusk
    const chip = (F, M) => { Chip.draw(F.people, M); const c = Chip.corners().map((p) => mp(M, p)).map((p) => V.add(p, V.mul(V.norm(V.sub(F.cam.eye, p)), 0.012))); for (let i = 0; i < 3; i++) F.lines.line(c[i], c[(i + 1) % 3], '#fff0c8', 2); };

    // ── 80 · it sings ──────────────────────────────────────────────────────────────────────
    const S0 = 0.07, IN = 80.25, OUT = 81;
    function shake(F, from, k) { // the thin town trembles with the rope: feet still, tops loose
        if (k < 1e-4) return; const s = Math.sin(F.frame * 2.4) * k, c = Math.cos(F.frame * 2.9) * k * 0.4;
        for (const L of ['still', 'cast']) for (let i = from[L]; i < F[L].length; i++) { const e = F[L][i]; F[L][i] = { s: e.s ?? e, M: mm([1, s, 0, 0, 0, 1, 0, 0, 0, c, 1, 0], e.M ?? [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]) }; }
    }
    const HERS = loc(1.22, -0.92, -1.5), LOOK = Math.atan2(FV[0], FV[2]); // she has come over to the rope, behind it like him
    const stool = (F) => Film.folk(F, 'plinth', Gang.sit('plinth', { at: [R.b[0], 0, R.b[2]], yaw: BACKWARDS, beat: F.beat, hang: false, bare: true }));
    function sings(F) {
        const b = F.bar, st = F.t - T0(IN), so = F.t - T0(OUT), lay = seg(b, IN - 0.12, IN) * (1 - seg(b, OUT, OUT + 0.08)), amp = b < IN ? 0 : (b < OUT ? 0.2 * (1 - Math.exp(-st * 6)) : 0.2 * Math.exp(-so / 0.5));
        F.cam = { eye: loc(-1.75, 2.0, 1.15), at: loc(-0.95, -0.7, 0.86), fov: 0.7 }; const from = { still: F.still.length, cast: F.cast.length }; Marks.town(F); Props.name(F); shake(F, from, amp * 0.09);
        const P = Folk.stand('quoin', { ...Chip.post(S0, { lean: 1, rope: R }) }); fist(P); if (lay > 0) Chip.lean(P, S0, { u: lay, rope: R });
        const g = b < 81.08 ? 0 : Film.path([[81.08, 0], [81.16, 1], [81.46, 1], [81.56, -1], [81.86, -1], [81.96, 0]], b); // who was that?
        P.look = [g, b < 81 ? -0.35 * seg(b, IN, IN + 0.1) : 0]; P.tilt[1] += 0.3 * g; P.browLift = Math.max(P.browLift ?? 0, 0.8 * seg(b, IN + 0.02, IN + 0.08)); P.brow = mix(P.brow, 0.35, seg(b, IN + 0.02, IN + 0.08)); Film.folk(F, 'quoin', P);
        Chip.string(F.lines, R.a, R.b, { bellies: 1, amp, t: F.t, width: 2.6, ghosts: 13, bend: lay > 0 ? [S0, [0, -0.02 * lay, 0]] : null }); stool(F);
        const T = Tris.play(Tris.stand({ p: HERS, yaw: LOOK }), F.beat, { amp: 0.3 }); T.y -= 0.3; her(F, T);
    }

    // ── 82 · two people play one rope ──────────────────────────────────────────────────────
    const NOTES = [82.5, 83.5, 83.75, 84, 84.25, 84.5, 84.75, 85.2], SPLIT = 83;
    function plays(F) {
        const b = F.bar, next = NOTES.find((n) => n > b), last = NOTES.filter((n) => n <= b).at(-1) ?? 60, to = (next - b) * 4, since = (b - last) * 4;
        F.cam = Film.cam(b, { eye: [[82, loc(-1.2, 1.6, 1.12)], [83, loc(-1.2, 1.55, 1.12)], [83.55, loc(0.3, 1.2, 0.72)], [83.72, loc(0.35, 1.2, 0.72)], [84.1, loc(-0.1, 3.95, 0.74)], [85, loc(-0.1, 3.95, 0.74)]], at: [[82, loc(-1.3, -0.7, 0.92)], [83, loc(-1.25, -0.7, 0.92)], [83.55, loc(0.42, -0.5, 0.5)], [83.72, loc(0.42, -0.5, 0.5)], [84.1, loc(-0.13, -0.7, 0.7)], [85, loc(-0.13, -0.7, 0.7)]], fov: 0.72 });
        const from = { still: F.still.length, cast: F.cast.length }; Marks.town(F); Props.name(F);
        const lastOf = Math.max(...NOTES.filter((n) => n <= b), 0), amp = lastOf ? Chip.ring(F.t - T0(lastOf), 0.14, 1.3) : 0; shake(F, from, amp * 0.05);
        const lean = seg(b, 84.65, 84.78), P = Folk.stand('quoin', { ...Chip.post(S0, { rope: R }) }); fist(P); P.tilt[0] -= 0.26 * lean + 0.24 * seg(b, 82.25, 82.35);
        let bend = null; if (b > 82.25) { const r = Chip.pluck(P, on(S0), { beat: to < 0.3 ? 50 - to : since, per: 50, s: S0 }); bend = r.bend;
            // eyes on the string; then along it, for on 83 it has done something he did not do
            const a = seg(b, 82.98, 83.06), z = seg(b, 84.62, 84.76); P.look = [mix(-0.5, 0.95, a), mix(-0.75, -0.25, a)]; P.browLift = Math.max(P.browLift ?? 0, 0.8 * a * (1 - z)); P.brow = mix(P.brow, 0.3, a); P.tilt[1] += 0.16 * a; P.lid = mix(P.lid ?? 1, 0.35, z); P.mouth = mix(P.mouth, 0.35, z); Film.folk(F, 'quoin', P); chip(F, r.M); } else { const M = Chip.fist(P, seg(b, 82, 82.2), { k: 'L', show: 0.85 }); P.look = [0.45, -0.75]; P.brow = mix(P.brow, 0.2, 0.7); Film.folk(F, 'quoin', P); chip(F, M); }
        const T = Tris.play(Tris.stand({ p: HERS, yaw: LOOK }), F.beat, { amp: 0.4 }); T.look = [0.4, 0.5]; T.y -= 0.07; Chip.touch(T, on(0.5), { k: 'R', u: seg(b, 82.7, 83) }); T.tilt[0] -= 0.13 * lean; T.lid = 1 - 0.6 * lean; her(F, T);
        Chip.string(F.lines, R.a, R.b, { bellies: 1, amp, t: F.t, bend, touch: seg(b, SPLIT, SPLIT + 0.08) }); stool(F);
    }

    // ── 85 · four backs ────────────────────────────────────────────────────────────────────
    function backs(F) {
        const b = F.bar; F.cam = { eye: [-0.3, 0.92, -4.7], at: [0.45, 0.8, 1.6], fov: 0.48 }; Marks.town(F, { skip: ['south'] }); const L = Look.at(b), dim = (c, k) => c.map((v) => v * k); F.style = { ambUp: dim(L.ambUp, 0.62), ambDn: dim(L.ambDn, 0.52) }; // black against the dusk
        Props.name(F); purl(F, [5.6, 0, -5.2], -0.8);
        for (const n of FLAT) Film.folk(F, n, Folk.stand(n, { ...Marks.at(87)[n], p: [...Marks.at(87)[n].p] }));
        for (const [n, t] of [['quoin', 85.5], ['shim', 85.64], ['lug', 85.72], ['plinth', 85.8]]) {
            const m = Marks.at(87)[n], u = lin(b, t, t + 0.3), P = Folk.stand(n, { p: [...m.p], yaw: m.yaw + (n === 'plinth' ? -PI : PI) }); Moves.look(P, [0, 0.3, 0.6], { k: 1 - u });
            if (n === 'quoin' && u <= 0) { // the thing she is asking for, and what he does with it
                const M = Chip.fist(P, 1 - seg(b, 85.32, 85.46), { k: 'L', where: [0.66, 1.0, 0.46], show: 1.2 }); P.look = [mix(0.5, 0, seg(b, 85.2, 85.3)), -0.7 + 0.3 * seg(b, 85.2, 85.3)]; Film.folk(F, n, P); if (b < 85.45) chip(F, M); continue;
            }
            if (n === 'quoin') fist(P); if (n === 'lug' && u < 0.6) Moves.arm(P, 'R', { out: 0.05, fwd: 0.45, len: 0.9 }); Moves.turnAway(P, u, { by: PI });
            if (n === 'plinth' && b < 85.86) { const Z = Gang.sit(n, { at: [R.b[0], 0, R.b[2]], yaw: BACKWARDS, beat: F.beat, hang: false, bare: true }), w = seg(b, 85.62, 85.86); Film.folk(F, n, w > 0 ? Moves.mix(Z, P, w) : Z); continue; }
            Film.folk(F, n, P);
        }
        // he has got up from the end of the rope, and it goes down the hole
        const fall = Math.max(0, F.t - T0(85.66)); if (fall === 0) Chip.string(F.lines, R.a, R.b, { bellies: 1, amp: 0, t: F.t });
        else if (fall < 0.9) { let q = null; for (let i = 0; i <= 30; i++) { const s = (i / 30) * (1 - 0.9 * fall), p0 = V.add(on(s), V.mul(FV, -0.46 * Math.min(1, fall / 0.1))), p = [p0[0], p0[1] - 4.9 * fall * fall * (0.5 + Math.sin(PI * s)), p0[2]]; if (Math.hypot(p[0] - C[0], p[2] - C[2]) > W.r) p[1] = Math.max(0.02, p[1]); if (q) F.lines.line(q, p, GOLD, 2.2); q = p; } }
        const P = Tris.play(Tris.stand({ p: [0, -1.5, 0] }), F.beat, { amp: mix(0.4, 1, seg(b, 86.3, 86.9)) }), out = seg(b, 85, 85.25) * (1 - seg(b, 86.4, 86.9));
        if (out > 0) for (const [k, d] of [['R', -1], ['L', 1]]) { const r = Tris.rig(P), H = (k === 'R' ? r.armR : r.armL).H; P.hands[k] = { M: Chip.glide(H, Tris.palm([d * 0.8, 0.2, 0.45], [d * 0.35, 0.25, 1], [0, 1, 0]), out), curl: 0.1, thumb: 0.1, pole: [d, -0.6, 0] }; }
        P.look = [0, 0.7]; P.brow = 0.6; P.tilt[0] += 0.3 * out; P.y -= 0.1 * out; her(F, P);
    }

    Film.segment({
        id: 's11', from: 69, to: 87,
        shots: [[69, 'She sinks out of her own portrait'], [72, 'She waits for the applause'], [74, 'The shadows go home alone'], [75, 'To the foot of the wall'], [76, 'His hands remember'], [78, 'This load does not move'], [80, 'It sings'], [82, 'Two people play one rope'], [85, 'Four backs']],
        draw(F) { [sinks, waits, home, wall, neck, rope, sings, plays, backs][F.i](F); },
    });
})();
