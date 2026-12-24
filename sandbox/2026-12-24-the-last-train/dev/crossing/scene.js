// Dev sheet of the level crossing. At a film second of A1, B1, E1 or E3, the set of that shot;
// at 5 the hut (lit, dark), at 6 the barrier (up, half way, down), at 7 the signal and the telegraph pole.
// At 100 + t the same set with grey stand-ins for the people (1.75 m).
const D = 'sandbox/2026-12-24-the-last-train/';
Motion.scene({
    fps: 24, duration: 180, logical: [1600, 900], fonts: [{ family: 'Fell SC', src: 'fonts/IMFellDWPicaSC-Regular.ttf' }], shots: [[0, 180, 'dev']],
    uses: ['styles/painted-light/paint.js', D + 'film/time.js', D + 'wood.js', D + 'train.js', D + 'set/crossing.js', { src: D + 'film/title.js', optional: true }, { src: D + 'film/crossing.js', optional: true }],
    setup(env) { PaintedLight.res = env.k; return {}; },
    draw(g, t, env) {
        const men = t >= 100; if (men) t -= 100;
        const id = Film.at(t), P = PaintedLight;
        const man = (x, y, h, col = '#8a8a8a') => { g.fillStyle = col; g.fillRect(x - h * 0.13, y - h * 0.86, h * 0.26, h * 0.86); g.beginPath(); g.arc(x, y - h * 0.91, h * 0.09, 0, 7); g.fill(); };
        if (Crossing[id]) Crossing[id](g, t, env, men ? { people: (c, q) => Crossing.MEN[id]?.(t).forEach((m) => { g.save(); man(...m); g.restore(); }) } : {});
        if (men && id === 'B1') { const [x, y] = [Crossing.places.B1.x(t) + 118, 545]; g.save(); g.translate(x, y - 48); g.scale(0.44, 0.44); Lamp.draw(g, 1); Lamp.light(g, 0.6); g.restore(); }
        if (!Crossing[id]) {
            const G = g.createLinearGradient(0, 0, 0, 900); G.addColorStop(0, '#1f5b8d'); G.addColorStop(1, '#3f93c4'); g.fillStyle = G; g.fillRect(0, 0, 1600, 900);
            const at = (x, y, s, fn) => { g.save(); g.translate(x, y); g.scale(s, s); fn(g); g.restore(); };
            if (t < 6) { at(430, 830, 2.3, (c) => Crossing.hut(c, { lit: 1, ground: '#2a77a7' })); at(1190, 830, 1.2, (c) => Crossing.hut(c, { lit: 0, ground: '#2a77a7' })); }
            else if (t < 7) { at(500, 830, 3.2, (c) => { Crossing.barrier(c, 0, { warm: 1, lamp: 1 }); }); at(900, 840, 1, (c) => Crossing.barrier(c, 1)); at(1200, 760, 0.9, (c) => Crossing.barrier(c, 0.4)); }
            else { at(330, 850, 1.9, (c) => Crossing.signal(c)); at(1100, 860, 1.8, (c) => Crossing.pole(c)); }
        }
        if (id === 'E3' && window.Title) { g.save(); g.translate(0, -84); Title.draw(g, env, t - 70.5, t - 72); g.restore(); }
        Film.finish(g, env, 'night');
    },
});
