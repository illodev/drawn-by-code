// The opening, 0–18.5 s: dusk over the town at the river's mouth, before his music. There is
// no beat yet, so the three shots are cut on what the track does (Song.INTRO, in seconds).
//   1 · The falling star (0–6.5): out of black, the sky over the roofs; one small green light
//       comes down across it, passes behind a cloud and drops behind the houses.
//   2 · Gulls (6.5–12.5): on the cymbal's shimmer gulls wheel over the river's mouth; on each
//       of the guitar's calls one comes across close to us, crying.
//   3 · The town (12.5–18.5): on the held tone, from above the bank: the roofs under it and
//       the wires; the evening train crosses the bridge and the gulls on it scatter.
(() => {
    const { W, H, clamp, ease, camera } = Stage, I = Song.INTRO, twos = Song.twos, P = CelPaint;
    const T0 = 0, T1 = Song.snap(I.shimmer1), T2 = Song.snap(I.tone1), T3 = Song.snap(I.bass1);
    const lerp = (a, b, u) => a + (b - a) * u;
    const GREEN = CelFilm.paint('#7de4b0'), PALE = CelFilm.paint('#d9ffe6');

    // ------------------------------------------------------------------ 1 · the falling star
    const FALL = [1.4, 5.6];   // the seconds the light is in the sky
    const fallAt = (v) => [lerp(1240, 452, v), 110 + 880 * (0.6 * v + 0.4 * v * v)];
    // The light, drawn in the sky's own layer: the near clouds and the roofs pass in front of it.
    function light(g, t) {
        const v = (t - FALL[0]) / (FALL[1] - FALL[0]);
        if (v < 0) return;
        if (v >= 1) {   // it has come down behind the houses: a flash, and the air over them stays green and breathes
            const dt = t - FALL[1], k = clamp(dt / 0.35), [x, y] = fallAt(1), br = 1 + 0.07 * Math.sin(twos(t, T0) * 9);
            P.glow(g, x, y - 90, (330 + 300 * ease(k)) * br, (210 + 150 * ease(k)) * br, GREEN, 0.92 - 0.2 * k, 'source-over');
            P.glow(g, x, y - 50, 170 + 60 * k, 110 + 30 * k, PALE, 0.95 - 0.25 * k, 'source-over');
            if (dt < 0.6) {   // the flash: a shaft of light straight up from where it fell, and the whole air for an instant
                const f = 1 - dt / 0.6;
                P.glow(g, x, y - 330, 30 + 50 * f, 460, PALE, 0.85 * f, 'source-over');
                P.glow(g, x, y - 60, 620 * f + 200, 400 * f + 120, PALE, 0.5 * f * f, 'source-over');
            }
            return;
        }
        const [x, y] = fallAt(v);
        // its trail: tapering streaks along the way it came, and a few sparks let go behind it
        for (const [len, w, col, a] of [[0.3, 15, GREEN, 0.22], [0.2, 8, GREEN, 0.5], [0.1, 3.4, PALE, 0.95]]) {
            const pts = [];
            for (let k = 0; k <= 10; k++) pts.push(fallAt(Math.max(0, v - len * (1 - k / 10))));
            P.stroke(g, pts, w, col, { t0: 0.02, t1: 1, alpha: a, seed: 5 });
        }
        const d = Math.floor(twos(t, T0) * 12);
        for (let k = 0; k < 5; k++) {
            const r = Motion.rng('spark' + (d - k * 2)), back = 0.02 + 0.05 * k + r() * 0.03, [sx, sy] = fallAt(Math.max(0, v - back));
            if (v > back) P.dab(g, sx + (r() - 0.5) * 26, sy + (r() - 0.5) * 26 + k * 3, 5 - k * 0.6, 5 - k * 0.6, 0, k % 2 ? PALE : GREEN, { alpha: 0.9 - k * 0.14, seed: k });
        }
        const tw = 1 + 0.2 * Math.sin(twos(t, T0) * 40);
        P.glow(g, x, y, 170 * tw, 170 * tw, GREEN, 0.34, 'source-over');   // painted on, not screened: on a pale sky a screened green is white
        P.glow(g, x, y, 66 * tw, 66 * tw, GREEN, 0.9, 'source-over');
        P.dab(g, x, y, 13, 13, 0, PALE, { seed: 1 });
        CelFilm.sparkle(g, x, y, 86, t, { color: '#b4ffd6', rot: 0.5, seed: 3 });
    }
    function star(g, t, env) {
        const u = (t - T0) / (T1 - T0), view = Town.cam('sky').view;
        camera(g, 1 + 0.045 * u, W * 0.45, H * 0.62, 0, -12 * u, () => {
            Town.back(g, env, 'sky', t, { t0: T0, dur: T1 - T0, between: (gg) => light(gg, t) });
            // while it is behind a cloud, the cloud is lit from inside
            const v = (t - FALL[0]) / (FALL[1] - FALL[0]);
            if (v > 0 && v < 1) {
                const [x, y] = fallAt(v);
                for (const c of Sky.CLOUDS) {
                    const q = c.near && c.kind === 'cumulus' && Sky.place(view, c, t);
                    if (q && Math.abs(x - q.x) < q.w * 0.42 && y < q.y && y > q.y - q.h * 0.8) P.glow(g, x, y, 130, 100, GREEN, 0.45, 'source-over');
                }
            }
        });
        const a = 1 - ease(t / 2.4);
        if (a > 0) { g.fillStyle = `rgba(13,9,16,${a})`; g.fillRect(-10, -10, W + 20, H + 20); }
    }

    // ------------------------------------------------------------------ 2 · gulls
    // The wheel: each bird on its own circle over the bridge, some turning the other way.
    const WHEEL = [
        { a0: 0.3, w: 0.62, r: 1, y: 0, size: 36, turn: 1 }, { a0: 2.2, w: 0.62, r: 0.82, y: -30, size: 33, turn: 1 }, { a0: 4.1, w: 0.58, r: 1.12, y: 26, size: 38, turn: 1 },
        { a0: 1.2, w: 0.7, r: 0.6, y: -64, size: 30, turn: -1 }, { a0: 3.4, w: 0.66, r: 0.72, y: 44, size: 32, turn: -1 }, { a0: 5.3, w: 0.54, r: 1.25, y: -12, size: 35, turn: 1 }, { a0: 5.9, w: 0.74, r: 0.45, y: 12, size: 28, turn: -1 },
    ];
    function wheel(g, t) {
        const tt = twos(t, T1), birds = WHEEL.map((q, i) => {
            const a = q.a0 + q.turn * q.w * (tt - T1), near = Math.sin(a);
            const flapping = (tt * 0.31 + i * 0.37) % 1 < 0.3;
            return { near, x: 780 + 350 * q.r * Math.cos(a), y: 285 + q.y - 105 * q.r * near, size: q.size * (1 + 0.24 * near), o: { heading: q.turn > 0 ? Math.atan2(-Math.cos(a), -Math.sin(a)) : Math.atan2(Math.cos(a), Math.sin(a)), bank: 0.42 * q.turn, elev: 0.5, ...Gull.beat(tt, flapping ? 0.55 : 0, 2.4, i) } };
        });
        for (const b of birds.sort((p, q) => p.near - q.near)) Gull.fly(g, b.x, b.y, b.size, b.o);
    }
    // The calls: a gull for each. The first, the third and the fifth come across close to us with
    // the bill open; the two between are answered from further off, the other way.
    const CALLS = [0, 0.85, 1.7, 2.6, 3.35].map((d) => Song.snap(I.calls1 + d)), CALL_Y = [500, 250, 420, 300, 540];
    function callers(g, t, far) {
        CALLS.forEach((t0, k) => {
            const near = k % 2 === 0, cross = near ? 1.5 : 2.1, u = (t - t0) / cross;
            if (near === far || u < 0 || u > 1) return;
            const dir = k % 4 === 0 || k === 3 ? 1 : -1, m = near ? 320 : 170, x = dir > 0 ? lerp(-m, W + m, u) : lerp(W + m, -m, u), y = CALL_Y[k] - (near ? 170 : 60) * Math.sin(u * Math.PI * 0.9 + 0.2), tt = twos(t, t0);
            Gull.fly(g, x, y, near ? 158 + 6 * k : 78, { heading: dir > 0 ? -0.55 : Math.PI + 0.55, bank: dir * lerp(-0.16, 0.14, u), elev: near ? 1.0 : 0.8, ...Gull.beat(tt, near ? 0.5 : 0.6, near ? 2.6 : 3, k), cry: u < 0.62 ? 0.65 + 0.35 * Math.sin(tt * 26) : 0 });
        });
    }
    function gulls(g, t, env) {
        const u = (t - T1) / (T2 - T1);
        camera(g, 1 + 0.035 * u, 720, 560, 0, 0, () => {
            Town.back(g, env, 'mouth', t, { t0: T1, dur: T2 - T1 });
            wheel(g, t);
            callers(g, t, true);
        });
        callers(g, t, false);
    }

    // ------------------------------------------------------------------ 3 · the town
    const SPEED = 34, START = -140;   // the train: metres a second, and where its nose is when the shot begins
    function town(g, t, env) {
        const dt = t - T2, u = dt / (T3 - T2), nose = START + SPEED * dt;
        camera(g, 1.06 - 0.06 * u, 780, 500, 0, 0, () => {
            Town.back(g, env, 'bank', t, { t0: T2, dur: T3 - T2, train: nose });
            const c = Town.cam('bank'), R = Town.RAIL;
            // three still wheeling high over the river
            for (let i = 0; i < 3; i++) {
                const tt = twos(t, T2), a = i * 2.1 + 0.6 * (tt - T2), near = Math.sin(a);
                Gull.fly(g, 1180 + 150 * Math.cos(a), 230 + i * 26 - 44 * near, 19 + 4 * near, { heading: Math.atan2(-Math.cos(a), -Math.sin(a)), bank: 0.42, elev: 0.5, ...Gull.beat(tt, (tt * 0.3 + i * 0.4) % 1 < 0.3 ? 0.55 : 0, 2.4, i) });
            }
            // the gulls that were sitting on the bridge: each goes up as the train's nose comes to it
            for (let i = 0; i < 7; i++) {
                const gx = -19.5 + i * 6.3 + (i % 2) * 1.5, p = c.pt([gx, R.top + 0.3, R.z - R.half]), side = i % 2 ? 1 : -1;
                const go = Song.snap(T2 + (gx - 14 - START) / SPEED), tau = t - go;
                if (tau < 0) { Gull.sit(g, p[0], p[1], 15, side); continue; }
                const e = 1 - Math.exp(-tau * 1.7), tt = twos(t, go);
                Gull.fly(g, p[0] + side * ((34 + i * 8) * tau + 46 * e), p[1] - 150 * e - 46 * tau + 9 * Math.sin(tau * 6 + i), 15 + 9 * e, { heading: side > 0 ? 0.35 : Math.PI - 0.35, bank: 0.25 * side, elev: 0.3, ...Gull.beat(tt, 0.8, 4.2, i) });
            }
        });
    }

    const SHOTS = [[T0, T1, 'The falling star', star], [T1, T2, 'Gulls', gulls], [T2, T3, 'The town', town]];
    Seg.open = {
        from: T0, to: T3,
        shots: SHOTS.map(([a, b, name]) => [a, b, name]),
        draw(g, t, env) {
            const s = SHOTS.find(([a, b]) => t >= a - 1e-6 && t < b - 1e-6) ?? SHOTS[SHOTS.length - 1];
            s[3](g, t, env);
        },
        post: () => ({}),
    };
})();
