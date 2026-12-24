// Dev sheet of the side of the train. Film seconds; the people are grey stand-ins.
const D = 'sandbox/2026-12-24-the-last-train/';
Motion.scene({
    fps: 24, duration: 75, logical: [1600, 900], fonts: [], shots: [[0, 75, 'dev']],
    uses: ['styles/painted-light/paint.js', D + 'film/time.js', D + 'figure.js', D + 'wood.js', D + 'train.js', D + 'keeper.js', D + 'keeper-pose.js', ...['cast/girl.js', 'cast/neighbours.js', 'cast/passengers.js', 'set/village.js'].map((f) => ({ src: D + f, optional: true })), D + 'set/carriage.js', { src: D + 'film/carriage.js', optional: true }],
    setup(env) { PaintedLight.res = env.k; return {}; },
    draw(g, t, env) {
        const P = PaintedLight, id = Film.at(t), T0 = performance.now();
        g.fillStyle = '#0e2840'; g.fillRect(0, 0, 1600, 900);
        // the real passengers, as a check of scale: seated on the bench, the child standing on it
        const B = Carriage.BODY, body = (c, who, x, y, p, flip) => { const L = Figure.light({ to: [0.25, -1], w: 1, cool: 0 }); c.save(); c.translate(x, y); c.scale(flip ? -B.s : B.s, B.s); Passengers[who].pose(c, { t, ...p, L: flip ? Figure.flip(L) : L }, 'lit'); c.restore(); };
        const sit = (c, who, x, flip, o = {}) => body(c, who, x, B.sit[who], { ...Figure.act.sit(), ...o }, flip), child = (c, w) => body(c, 'child', Carriage.HOLE.x - 65, B.seat, Passengers.wipe(w < 1 ? 0.75 * w : 0.75 + 0.25 * Ease.seg(t, 23.1, 23.6), { at: Carriage.wipeAt(), rest: [150, -760] }));
        const cast = { 0: (c) => { sit(c, 'couple1', -130, false); sit(c, 'couple2', 120, true); }, 1: (c, w = 1) => { sit(c, 'nurse', 190, true); child(c, w); }, 2: (c) => { sit(c, 'violinist', -70, false, { case: true }); }, 4: (c) => { sit(c, 'sailor', -110, false); sit(c, 'merchant', 150, true); }, 5: (c) => sit(c, 'merchant', 60, true) };
        if (id === 'B3') {
            const u = Ease.seg(t, 21, 24), wiped = Ease.inOut(Ease.seg(t, 21.9, 23.1)), z = 1 + 0.045 * u;
            g.save(); g.translate(820, 470); g.scale(z, z); g.translate(-820, -470);
            Carriage.window(g, 0, { people: !window.NOCAST && cast[0], light: Carriage.breathe(t, 0) }); Carriage.window(g, 1, { wipe: wiped, people: !window.NOCAST && ((c) => cast[1](c, wiped)), light: Carriage.breathe(t, 1) });
            Carriage.wall(g); Carriage.lampPass(g, Ease.lerp(-300, 1500, u));
            g.restore();
            g.save(); g.translate(820, 470); g.scale(1 + 0.08 * u, 1 + 0.08 * u); g.translate(-820 - 14 * u, -470); Carriage.front3(g); g.restore();
        }
        const shot = !window.SETONLY && window.Shots?.[id]; if (shot && id !== 'B3') shot(g, t, env);
        else if (id === 'B4' || id === 'D3') {
            const D3 = id === 'D3', { dug, wind, loads } = Carriage.dig(id, t), who = (x, y, h, c = '#33465c') => { g.fillStyle = c; g.beginPath(); P.trace(g, [[x - h * 0.13, y, 1], [x - h * 0.08, y - h * 0.5], [x - h * 0.1, y - h * 0.8], [x, y - h * 0.86], [x + h * 0.1, y - h * 0.8], [x + h * 0.08, y - h * 0.5], [x + h * 0.13, y, 1]]); g.fill(); P.dot(g, x, y - h * 0.91, h * 0.055, h * 0.085); };
            const open = D3 ? Ease.seg(t, 52.5, 53.2) : 0, storm = Film.storm(t);
            const LAN = D3 ? [[200, 794, 0.95], [612, 794, 1.0], [1318, 576, 0.9]] : [], lamps = D3 ? [[200, 690, 400, 1], [612, 690, 400, 1], [1290, 500, 330, 1]] : [[590, 640, 330, 1]], F = D3 ? LAN.map(([x, y]) => [x, y - 20, 320, 1]) : [[590, 700, 340, 1]];
            const L = Object.fromEntries([0, 1, 2, 3, 4, 5].map((v) => [v, { wipe: v === 1 ? 1 : 0, people: cast[v] && !window.NOCAST && ((c) => cast[v](c)), light: Carriage.breathe(t, v) }]));
            Carriage.back(g, id); Carriage.smoke(g, t, id, 0.8); Carriage.windows(g, id, L);
            Carriage.side(g, id, lamps); Carriage.door(g, id, open, D3 ? 0.35 : 0);
            Carriage.halo(g, t, id); Carriage.leak(g, t, id); Carriage.drift(g, dug, id, F); if (wind) Carriage.refill(g, t, id, dug, wind); Carriage.near(g, id, F); Carriage.spill(g, id, open);
            if (D3) Carriage.SPOTS.forEach(([X, Z], i) => { const [x] = Carriage.CAM.D3.p(X, 0, Z), y = Carriage.apronAt('D3', x) + 16 + 40 * Z; who(x, y, 430 + 10 * (i % 3)); for (const l of loads) if (l.who === i) Carriage.toss(g, l.tau, { x: x + 40, y: y - 150, vx: -330, vy: -760, ground: y + 10, warm: 0.6, seed: 's' + i }); });
            else { who(700, 850, 420); g.save(); g.translate(590, 622); g.scale(0.6, 0.6); Lamp.draw(g, Film.flick(t)); g.restore(); Film.lantern(g, 590, 695, 330, 0.8); loads.forEach((l, i) => Carriage.toss(g, l.tau, { x: 800, y: 640, vx: -300, vy: -500, n: 5, size: 13, ground: 860, warm: 0.7, seed: 'h' + i, g: 3300 })); }
            LAN.forEach(([x, y, s], i) => Carriage.lantern(g, x, y, s, t, i));
            Carriage.powder(g, t, id, storm); Film.snow(g, t, env, { wind: storm, fall: 0.6 + 0.4 * storm, n: 260 });
            Carriage.front(g, id);
        }
        window.__ms = performance.now() - T0;
        Film.finish(g, env, Film.MOOD[id]);
    },
});
