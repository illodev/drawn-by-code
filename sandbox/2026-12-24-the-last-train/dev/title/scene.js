// The title over the approved wood, darkened: t = seconds since the first letter.
const DT2 = 'sandbox/2026-12-24-the-last-train/';
Motion.scene({
    fps: 24, duration: 4.5, logical: [1600, 900], uses: ['styles/painted-light/paint.js', DT2 + 'film/time.js', DT2 + 'wood.js', DT2 + 'film/title.js'], fonts: [{ family: 'Fell SC', src: 'fonts/IMFellDWPicaSC-Regular.ttf' }], shots: [[0, 4.5, 'title']],
    setup(env) { PaintedLight.res = env.k; return {}; },
    draw(g, t, env) { Film.plate(g, env, 'b', (c) => { Wood.back(c); Wood.mid(c); }); g.fillStyle = '#0a1c3488'; g.fillRect(0, 0, 1600, 900); Title.draw(g, env, t, t - 1.5); Film.finish(g, env); },
});
