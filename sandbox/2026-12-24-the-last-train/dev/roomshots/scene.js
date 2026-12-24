// Dev scene of the shots inside the hut and the hall: the film's own seconds, nothing else loaded.
const DS = 'sandbox/2026-12-24-the-last-train/';
Motion.scene({
    fps: 24, duration: 75, logical: [1600, 900], fonts: [{ family: 'Fell SC', src: 'fonts/IMFellDWPicaSC-Regular.ttf' }], shots: [[0, 75, 'dev']],
    uses: ['styles/painted-light/paint.js', DS + 'film/time.js', DS + 'figure.js', DS + 'wood.js', DS + 'train.js', DS + 'keeper.js', DS + 'keeper-pose.js', ...['cast/girl.js', 'cast/neighbours.js', 'cast/passengers.js'].map((f) => ({ src: DS + f, optional: true })), DS + 'set/rooms.js', { src: DS + 'film/table.js', optional: true }, DS + 'film/rooms.js'],
    setup(env) { PaintedLight.res = env.k; return {}; },
    draw(g, t, env) {
        // stand-ins at the table, still, until film/table.js exists
        if (!window.Table && window.Passengers && window.Neighbours) {
            const who = [...Passengers.ids.slice(0, 5).map((n) => Passengers[n]), ...Neighbours.ids.slice(0, 4).map((n) => Neighbours[n])], order = [0, 5, 1, 6, 2, 7, 3, 8, 4];
            window.Table = { people: (h, t2, e) => Film.plate(h, e, 'standins', (c) => order.forEach((i, n) => { const x = 250 + n * 92, s = 0.104 * (Math.max(420, x) + 1550), d = n % 2 ? 1 : -1; c.save(); c.translate(x, Hall.at(s, 0)); c.scale(d * s / 680, s / 680); who[i].pose(c, { ...Figure.act.sit(), t: 0.4, L: Figure.light({ to: [0.4, 0.8], w: 0.9, cool: 0.05 }), head: { hat: false, cap: false, look: [2, 1] } }, 'lit'); c.restore(); }), { res: 1.3 }) };
        }
        const id = Film.at(t); if (Shots[id]) Shots[id](g, t, env); Film.finish(g, env, Film.MOOD[id]); },
});
