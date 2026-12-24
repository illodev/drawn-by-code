// Dev scene of the two rooms: the sets at the film's second. From the middle of each shot, grey stand-ins.
const D = 'sandbox/2026-12-24-the-last-train/';
Motion.scene({
    fps: 24, duration: 75, logical: [1600, 900], fonts: [{ family: 'Fell SC', src: 'fonts/IMFellDWPicaSC-Regular.ttf' }], shots: [[0, 75, 'dev']],
    uses: ['styles/painted-light/paint.js', D + 'film/time.js', D + 'wood.js', D + 'train.js', D + 'set/rooms.js'],
    setup(env) { PaintedLight.res = env.k; return {}; },
    draw(g, t, env) {
        const id = Film.at(t), k = Film.flick(t), B = [-80, -50, 1760, 1000], pl = (n, f, b = B) => Film.plate(g, env, n, f, { box: b });
        const G = '#7d7f86', el = (x, y, a, b) => { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); }, rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
        // stand-ins: standing, and sitting in profile (d = 1 faces right), figure units, feet or seat at (x, y)
        const man = (x, y, s) => { g.fillStyle = G; rr(x - 130 * s, y - 950 * s, 260 * s, 950 * s, 60 * s); el(x, y - 1070 * s, 90 * s, 120 * s); };
        const sit = (x, y, s, d) => { g.fillStyle = G; rr(x - 110 * s, y - 440 * s, 220 * s, 450 * s, 60 * s); el(x + d * 20 * s, y - 560 * s, 90 * s, 120 * s); rr(Math.min(x, x + d * 250 * s), y - 60 * s, 250 * s, 90 * s, 30 * s); rr(x + d * 215 * s - 32 * s, y - 40 * s, 64 * s, 340 * s, 20 * s); };
        if (id === 'A3') {
            const s = Ease.inOut(Ease.seg(t, 10.2, 11)) * 270; g.save(); g.translate(-s, 0);
            pl('hut-wall', Hut.wall, [0, 0, 2160, 900]);
            Hut.close(g, (c) => { Hut.clock(c, t < 9.75 ? 539 : 540.4, Math.sin(t * Math.PI / 0.75)); if (t < 11) { Hut.lampShadow(c); Hut.lampOnHook(c, 0); } });
            g.restore(); if (t > 11) { man(560, 1470, 1); g.save(); g.translate(830, 210); Hut.handLamp(g, 1, k); g.restore(); }
        } else if (id === 'E2' && window.Hall) {
            const full = t >= 65;
            pl('hall-back', Hall.back); Hall.snow(g, t); Hall.fire(g, t); Hall.light(g, k); Hall.pool(g, k);
            if (full) { for (const x of [250, 330]) sit(x, Hall.at(212, 0.45), 212 / 680, 1); for (let i = 0; i < 7; i++) { const x = 420 + i * 104, s = 0.104 * (x + 1550); sit(x, Hall.at(s, 0.45), s / 680, i % 2 ? 1 : -1); } }
            pl('hall-table', Hall.table); Hall.steam(g, t); Hall.flames(g, t);
            pl('hall-chairB', (c) => Hall.chair(c, 0, 'back')); if (full) sit(...Hall.SEAT, -1); pl('hall-chairF', (c) => Hall.chair(c, 0, 'front'));
            if (full && t < 66) man(1500, 872, 0.6);
            Hall.lanterns(g, t); pl('hall-front', Hall.front);
        } else {
            pl('hut-back', Hut.back); Hut.snow(g, t); pl('hut-sill', Hut.sill); Hut.clock(g, 539, Math.sin(t * Math.PI / 0.75)); Hut.fire(g, k); Hut.light(g, k);
            pl('hut-hung', (c) => { Hut.coat(c); Hut.cap(c); Hut.lampShadow(c); Hut.lampOnHook(c, 0); });
            pl('hut-chairB', (c) => Hut.chair(c, 'back')); if (t > 6.5) sit(...Hut.SEAT, 1); pl('hut-chairF', (c) => Hut.chair(c, 'front'));
            pl('hut-table', Hut.table); Hut.spoon(g, 899, 599, 0.06, 0.62);
            Hut.steam(g, t); Hut.oil(g, k);
            pl('hut-front', Hut.front);
        }
        Film.finish(g, env, Film.MOOD[id]);
    },
});
