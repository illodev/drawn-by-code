// The shot: puts the plaza, Tris, the triangles in the air, her name and the counter together.
const Show = (() => {
    const { V, mp, frame } = EarlyCG;
    const CASE = [1.42, 0, -0.35], CROT = [0, -0.42, 0];
    const NAME = [-0.35, 4.35, -4.4];
    const caseM = frame(CASE, CROT);
    const smooth = (u) => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };
    // the guitar case, open at her feet
    const caseMesh = () => { const s = EarlyCG.soup(); s.within(caseM, () => {
        s.color('#4a2f55').look({}); s.at([0, 0.03, 0], [0, 0, 0], () => s.box(1.16, 0.06, 0.5));
        s.color('#6d4777'); s.at([0, 0.09, 0.25], [0, 0, 0], () => s.box(1.2, 0.18, 0.04)); s.at([0, 0.09, -0.25], [0, 0, 0], () => s.box(1.2, 0.18, 0.04)); s.at([0.6, 0.09, 0], [0, 0, 0], () => s.box(0.04, 0.18, 0.5)); s.at([-0.6, 0.09, 0], [0, 0, 0], () => s.box(0.04, 0.18, 0.5));
        s.color('#c9603f').at([0, 0.063, 0], [0, 0, 0], () => s.quad([-0.57, 0, 0.23], [0.57, 0, 0.23], [0.57, 0, -0.23], [-0.57, 0, -0.23]));
        s.color('#6d4777').at([0, 0.18, -0.27], [-1.92, 0, 0], () => { s.at([0, 0.03, 0.25], [0, 0, 0], () => s.box(1.2, 0.08, 0.5)); s.color('#c9603f').at([0, -0.012, 0.25], [0, 0, 0], () => s.quad([-0.55, 0, -0.2], [0.55, 0, -0.2], [0.55, 0, 0.2], [-0.55, 0, 0.2])); });
    }); return s; };
    // where a coin lies in the case: a heap, higher in the middle
    const PHI = 0.6180339887, coin = (i) => {
        const a = (i * PHI) % 1, b = (i * 0.7548776662) % 1, c = (i * 0.5698402910) % 1;
        const x = (a - 0.5) * 0.98, z = (b - 0.5) * 0.36, y = 0.075 + Math.min(0.2, i * 0.00022) * (1 - Math.abs(x) * 1.5) * (0.4 + c);
        const r = 0.055, th = c * 6.283, tilt = (a - 0.5) * 0.9;
        return [0, 1, 2].map((k) => mp(caseM, [x + Math.cos(th + k * 2.0944) * r, y + Math.sin(th + k * 2.0944 + a * 3) * r * tilt, z - Math.sin(th + k * 2.0944) * r]));
    };
    const cen = (c) => [0, 1, 2].map((k) => (c[0][k] + c[1][k] + c[2][k]) / 3);
    function colorOf(s, i) { const o = i * EarlyCG.ST * 3 + 6; return [s.d[o], s.d[o + 1], s.d[o + 2]]; }
    // one triangle between two places: it leaves its thing, grows enough to be seen, tumbles
    // over once or twice and lies down in its seat
    const KEY = V.norm(EarlyCG.DEFAULTS.keyDir);
    function fly(out, A, B, ca, cb, u, h, lift, side = 0) {
        const e = smooth(u), a = cen(A), b = cen(B), k = Math.sin(Math.PI * u), j = ((h * 13.7) % 1) - 0.5, j2 = ((h * 29.3) % 1) - 0.5;
        // they come round her, one river on each side, so she is never behind the cloud
        const c = V.add(V.lerp(a, b, e), [k * (side * 0.95 + 0.4 * j), k * (lift + 0.45 * j2), k * 0.4 * j]);
        const ang = (1 - e) * (4 + 5 * h) * Math.sin(Math.PI * Math.min(1, u * 1.2) / 2), ax = V.norm([h - 0.5, 0.6, j]);
        const rot = (p) => { const cs = Math.cos(ang), sn = Math.sin(ang), d = V.dot(ax, p) * (1 - cs), x = V.cross(ax, p); return [0, 1, 2].map((i) => p[i] * cs + x[i] * sn + ax[i] * d); };
        const size = 0.05 + 0.022 * h, P = [0, 1, 2].map((i) => {
            const oa = V.sub(A[i], a), ob = V.sub(B[i], b), th = i * 2.0944 + h * 6;
            const mid = [Math.cos(th) * size, Math.sin(th) * size, 0], w = Math.min(1, k * 2.4);
            return V.add(c, rot(V.lerp(V.lerp(oa, ob, e), mid, w)));
        });
        // paper has two sides: whichever faces the lamp is lit
        if (V.dot(V.cross(V.sub(P[1], P[0]), V.sub(P[2], P[0])), KEY) < 0) P.reverse();
        out.color(V.lerp(ca, cb, smooth(u * 1.9 - 0.9))).look({ gloss: 0.3 }).tri(P[0], P[1], P[2]);
    }
    const CAM = { eye: [[0, [-0.7, 1.75, 4.75]], [2, [0.15, 1.6, 4.45]], [4, [0.95, 1.12, 4.25]], [5.2, [1.24, 0.74, 4.5]], [6, [1.3, 0.7, 4.48]]], at: [[0, [-0.5, 1.5, 0]], [2, [-0.42, 1.52, 0]], [4, [0.02, 1.64, 0]], [5.2, [0.2, 1.76, 0]], [6, [0.22, 1.77, 0]]] };
    // a Catmull–Rom path through the keys, as a keyframing package drew it; no overshoot in time
    const path = (K, t) => {
        let i = 0; while (i + 2 < K.length && t >= K[i + 1][0]) i++;
        const [t0, a] = K[i], [t1, b] = K[i + 1], u = Math.min(1, Math.max(0, (t - t0) / (t1 - t0))), dt = t1 - t0;
        const tan = (j) => (j <= 0 || j >= K.length - 1 ? [0, 0, 0] : V.mul(V.sub(K[j + 1][1], K[j - 1][1]), 1 / (K[j + 1][0] - K[j - 1][0])));
        const m0 = V.mul(tan(i), dt), m1 = V.mul(tan(i + 1), dt), u2 = u * u, u3 = u2 * u;
        return [0, 1, 2].map((k) => (2 * u3 - 3 * u2 + 1) * a[k] + (u3 - 2 * u2 + u) * m0[k] + (3 * u2 - 2 * u3) * b[k] + (u3 - u2) * m1[k]);
    };
    function make() {
        const { N, flights, change, name } = Ledger.build(), ground = [Plaza.ground()], cs = caseMesh();
        const nm = Ledger.nameMesh();
        // seats of level 2 go up her body: her boots shine first
        const rest = Tris.mesh(0, 2).s, order2 = Array.from({ length: N[2] }, (_, i) => i).sort((a, b) => rest.centre(a)[1] - rest.centre(b)[1] || a - b);
        const rest1 = Tris.mesh(0, 1).s, order1 = Array.from({ length: N[1] }, (_, i) => i).sort((a, b) => rest1.centre(a)[1] - rest1.centre(b)[1] || a - b);
        const need = [0, N[1] - N[0], N[2] - N[1]], hers = [0, 1, 2].map((lv) => flights.filter((f) => f.lv === lv && f.to === 'her'));
        const seat = [null, (s) => s, (s) => order2[s + Math.floor((N[1] * s) / need[2])]];
        const nameM = (t) => frame([NAME[0], NAME[1] + 0.05 * Math.sin((t - 4) * 1.6), NAME[2]], [-0.1, 0.62 - 0.5 * smooth((t - 4.1) / 1.6), 0]);
        return (g, t, env) => {
            const lv = Ledger.level(t), live = EarlyCG.soup(), wires = EarlyCG.wires(), cur = Tris.mesh(t, lv);
            const nxt = lv < 2 ? Tris.mesh(t, lv + 1).s : null, landed = lv < 2 ? hers[lv + 1].filter((f) => t >= f.land).length : 0;
            // her own mesh, giving way to the next one as its triangles arrive
            if (lv === 1 && landed) { const r = Math.floor((N[1] * landed) / need[2]); for (let i = r; i < N[1]; i++) live.take(cur.s, order1[i]); const m = landed + r; for (let i = 0; i < m; i++) live.take(nxt, order2[i]); }
            else { live.all(cur.s); for (let i = 0; i < landed; i++) live.take(nxt, i); }
            if (lv === 0) { Tris.paint(live, cur.p); Tris.wires(wires, t, cur); }
            // on the beat she recompiles, and for three frames the new mesh shows its wires
            for (const [i, T0] of Ledger.POPS.entries()) if (t >= T0 - 1e-6 && t < T0 + 0.124) wires.mesh(cur.s, i ? '#e9fffb' : '#fff3c4', (i ? 0.9 : 1.8) * (1 - (t - T0) / 0.17));
            // in the air
            const waiting = EarlyCG.soup();
            for (const f of flights) {
                if (t >= f.land) continue;
                if (t < f.dep) { if (Ledger.paid(f, t)) waiting.take(f.src, f.si); continue; }
                const u = (t - f.dep) / (f.land - f.dep), A = f.src.corners(f.si), ca = colorOf(f.src, f.si);
                if (f.to === 'case') fly(live, A, coin(f.seat), ca, Show.COIN(f.seat), u, f.h, 0.7, 0.6);
                else { const i = seat[f.lv](f.seat); fly(live, A, nxt.corners(i), ca, colorOf(nxt, i), u, f.h, 0.55, A[0][0] < 0.4 ? -0.75 : 0.75); }
            }
            // the change in the case, and her name made of it
            const M = nameM(t), sign = EarlyCG.soup(), gone = name.filter((f) => t >= f.dep).length;
            change.forEach((f) => { if (t >= f.land && f.seat < change.length - gone) { const c = coin(f.seat); waiting.color(Show.COIN(f.seat)).look({ gloss: 0.4 }).tri(c[0], c[1], c[2]); } });
            if (gone) {
                const world = EarlyCG.soup(); world.within(M, () => { for (let i = 0; i < nm.n; i++) { const c = nm.corners(i); world.color(colorOf(nm, i)).look({ gloss: 1, chrome: 0.72 }).tri(c[0], c[1], c[2]); } });
                for (const f of name) if (t >= f.land) sign.take(world, f.seat); else if (t >= f.dep) fly(live, coin(f.coin), world.corners(f.seat), Show.COIN(f.coin), colorOf(world, f.seat), (t - f.dep) / (f.land - f.dep), (f.seat * PHI) % 1, 0.9, 0.5);
            }
            const jl = Plaza.stepAt(Plaza.JET_STEPS, t);
            Plaza.jets(waiting, t, jl); waiting.all(sign);
            Plaza.lines(wires, t);
            const things = Plaza.things.map((o) => Plaza.meshOf(o, Plaza.stepAt(o.steps, t)));
            // the counter: the real size of her mesh
            const o = env.state.over, c = o.getContext('2d'), k = o.width / 1440, A = Ledger.accounts(t);
            c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, o.width, o.height); c.scale(k, k);
            const num = String(A.her), x = 96;
            for (const [d, a, b] of [[4, '#17303b', '#17303b'], [0, '#fdf6e4', '#ffc23d']]) { EarlyCG.caption(c, 'TRIANGLES', x + d, 902 + d, 31, a); EarlyCG.caption(c, num, x + d, 992 + d, 66, b); }
            env.state.R.frame(g, {
                cam: { eye: path(CAM.eye, t), at: path(CAM.at, t), fov: 0.84 },
                ground, still: [Plaza.town(), cs, ...things], shadowStill: [cs, ...things.filter((_, i) => !Plaza.things[i].name.startsWith('arch'))],
                liveSet: waiting, live, lines: wires, mirrorAt: t >= 2 ? [0.0, 1.15, 0.0] : null, over: o, seed: Math.round(t * 24),
            });
        };
    }
    const COIN = (i) => EarlyCG.rgb(['#ffc23d', '#f4e6c8', '#f28a2e', '#8ad9de', '#e39a86'][i % 5]);
    return { make, COIN };
})();
