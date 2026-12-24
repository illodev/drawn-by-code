// Dev scene of the table inside its shot: Shots.E2 as the film cuts it (63–65.25 wide · 65.25–66.5 her face · 66.5–69 her place), film seconds.
const D = 'sandbox/2026-12-24-the-last-train/';
Motion.scene({
    fps: 24, duration: 75, logical: [1600, 900], fonts: [], shots: [[0, 75, 'E2']],
    uses: ['styles/painted-light/paint.js', ...['film/time.js', 'figure.js', 'wood.js', 'train.js', 'keeper.js', 'keeper-pose.js', 'cast/girl.js', 'cast/neighbours.js', 'cast/passengers.js', 'set/rooms.js', 'film/table.js', 'film/rooms.js'].map((f) => D + f)],
    setup(env) {
        PaintedLight.res = env.k; const real = Table.people;
        Table.people = (g, t, e) => { const a = performance.now(); real(g, t, e); g.getImageData(0, 0, 1, 1); console.log(t.toFixed(3), 'people ms', (performance.now() - a).toFixed(0)); };
        return {};
    },
    draw(g, t, env) { Shots.E2(g, t, env); Film.finish(g, env, Film.MOOD.E2); },
});
