// «The race», one look frame (t = 1) in the art-deco airbrush of paint/deco.js.
Motion.scene({
    fps: 24, duration: 4, logical: [1600, 900],
    uses: ['sandbox/2026-12-24-greyhound/galga.js', 'sandbox/2026-12-24-greyhound/paint/deco.js'],
    setup(env) {
        const A = Deco.studio(env), V = Deco.plan(), S = {}, k = env.k;
        const ROT = -0.14, K = 2.95, AT = [692, 520], DISC = { x: 984, y: 376, r: 328 };
        const place = (g, x, y, s, r = ROT) => { g.translate(x, y); g.rotate(r); g.scale(s, s); g.translate(-215, -120); };
        S.sky = A.sheet(); Deco.sky(A, S.sky, { disc: DISC });
        S.beam = Deco.beam(A, {});
        S.towers = A.sheet();
        Deco.tower(A, S.towers, { x: 118, y: 74, k: 0.8, seed: 1 });
        Deco.tower(A, S.towers, { x: 292, y: 72, k: 0.6, seed: 2 });
        Deco.tower(A, S.towers, { x: 1552, y: 96, k: 0.95, seed: 3, aim: -0.5 });
        S.disc = A.sheet(); Deco.moon(A, S.disc, DISC);
        S.track = A.sheet(); Deco.track(A, V, S.track, { pools: [[960, 770, 700, 210, 1.08, -0.1], [420, 840, 600, 130, 0.35, -0.1], [1500, 570, 640, 110, 0.6, 0]], glow: [1080, 520, 420, 60, 0.3] });
        Deco.litter(A, V, S.track, { prints: [[3.2, 0.459, 0.12, 0.08], [3.36, 0.473, -0.06, 0.082], [3.19, 0.49, 0.1, 0.078], [3.34, 0.506, 0, 0.08], [3.3, 0.585, 0.1, 0.08], [3.43, 0.601, 0, 0.08], [3.28, 0.62, 0.05, 0.08], [3.41, 0.638, -0.08, 0.08]] });
        S.stand = A.sheet(); Deco.stand(A, V, S.stand, { x1: 724 }); Deco.terrace(A, V, S.stand);
        S.rail = A.sheet(); Deco.rail(A, V, S.rail, { post: V.col(19.95, 498), gap: 0.0285 });
        const FOLDS = [[290, 82, 20, 2.3, 0.5, 1.3], [281, 91, 24, 2.1, 0.3, -1.2], [274, 108, 26, 2.4, 0.08, 1.1], [268, 126, 22, 3, -0.2, 0.7], [300, 68, 14, 2.2, 1.0, 1.2], [246, 104, 3, 24, 0.1, -0.9]];
        const soft = (pose) => Deco.streamline(pose, {}, 0);
        S.dog = Deco.dog(A, Deco.streamline('flight', { folds: FOLDS }), K * k * 1.15, { rot: ROT, number: 1 });
        Deco.face(A, S.dog, { rot: ROT });
        // the rivals: each at another moment of the same gallop, on its own sheet, with the dark air behind it
        S.echo = [[3, 4, -572, -288, 0.8, 'flight'], [2, 3, -432, -206, 0.87, 'strike'], [1, 2, -246, -118, 0.94, 'reach']].map(([level, number, dx, dy, q, pose]) => {
            const e = Deco.echo(A, soft(pose), K * q * k, { level, number, rot: ROT }), s = A.sheet(), put = (g, b, c) => { place(g, AT[0] + dx, AT[1] + dy, K * q); Galga.put(g, b, c); };
            Deco.behind(A, s, e, put, { color: '#0c1a3e', r: 13, alpha: 0.9, body: 132 });
            s.g.save(); put(s.g, e.b, e.c); s.g.restore(); return s;
        });
        S.air = A.sheet(); Deco.behind(A, S.air, S.dog, (g, b, c) => { place(g, ...AT, K); Galga.put(g, b, c); }, { color: '#0c1a3e', r: 11, alpha: 0.6, body: 130 });
        S.paper = Deco.paper(A);
        S.shade = A.sheet(); Deco.shadow(A, S.shade, S.dog, { x: 690, y: 812, k: K });
        S.hare = Deco.hare(A, 1.07 * k * 2, { rot: -0.17, red: 0 });
        const foot = V.on(19.95, V.col(19.95, 1462), 0.3); S.foot = foot; S.spark = V.on(19.95, V.col(19.95, 652), 0.305).slice(0, 2);
        S.arm = Deco.metal(A, Deco.ARM, k * 1.6, { red: 0.15, upright: 1 });
        S.kick = A.sheet(); S.grains = Deco.kick(A, S.kick, { x: 276, y: 874, seed: 1 });
        return { A, S, place, AT, K };
    },
    draw(g, t, env) {
        const { A, S, place, AT, K } = env.state;
        A.show(g, S.sky);
        const lamp = (i) => 0.96 + 0.04 * Math.sin(t * 11 + i * 1.7);
        const beam = (x, y, a, f, al) => { g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = al; g.translate(x, y); g.rotate(a); g.scale(1, f); A.show(g, S.beam); g.restore(); };
        for (let i = 0; i < 4; i++) beam(118, 56, -0.62 + i * 0.21 + 0.014 * Math.sin(t * 0.9 + i), 1, [0.55, 0.75, 0.6, 0.85][i] * lamp(i));
        for (let i = 0; i < 3; i++) beam(292, 58, -0.78 + i * 0.26 + 0.014 * Math.sin(t * 0.8 + i * 2), 1, [0.5, 0.65, 0.5][i]);
        for (let i = 0; i < 5; i++) beam(1552, 76, Math.PI + 0.62 - i * 0.2 + 0.012 * Math.sin(t * 0.7 + i * 1.6), -1, [0.5, 0.7, 0.9, 0.75, 0.55][i]);
        A.show(g, S.towers); A.show(g, S.disc); A.show(g, S.track); A.show(g, S.stand); A.show(g, S.rail);
        A.show(g, S.shade);
        for (const e of S.echo) A.show(g, e);
        g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.8; A.show(g, S.air); g.restore();
        Deco.flashes(g, [[74, 408, 0.98, 46], [214, 424, 0.86, 34], [366, 440, 2.3, 40], [120, 446, 3.1, 36], [1300, 452, 1.7, 22], [1168, 455, 0.93, 20], [1405, 448, 3.4, 22]], t);
        g.save(); g.translate(S.foot[0], S.foot[1]); Galga.put(g, S.arm.b, S.arm.c); g.restore();
        Deco.slip(g, 1452, 218, -0.17, [[-142, -8, 120, 2.6, 0.75], [-136, 8, 190, 3.4, 0.6], [-128, 27, 90, 2.2, 0.7], [-118, 46, 150, 2.8, 0.5]], t);
        g.save(); g.translate(1452, 218); g.rotate(-0.17); g.scale(1.07, 1.07); g.translate(-122, -50); Galga.put(g, S.hare.b, S.hare.c); g.restore();
        A.show(g, S.kick); Deco.grains(g, S.grains, t);
        g.save(); place(g, ...AT, K); Galga.put(g, S.dog.b, S.dog.c); g.restore();
        const tw = (s) => 0.75 + 0.25 * Math.sin(t * 5 + s);
        Deco.glint(g, 1421, 194, 46 * tw(0), 1, 0.12); Deco.glint(g, 1246, 331, 12 * tw(4), 0.8, 0.1); Deco.glint(g, 1523, 494, 24 * tw(1), 0.9, 0); Deco.glint(g, ...S.spark, 30 * tw(3), 0.95, -0.15);
    },
    post(c, t, env) { c.drawImage(env.state.S.paper, 0, 0); },
});
