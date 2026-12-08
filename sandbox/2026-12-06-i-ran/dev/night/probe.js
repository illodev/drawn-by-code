// scratch probe: the town from candidate roofs (not part of the deliverable)
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    const C = [
        ['a', { eye: [-58, 14.8, 70], yaw: 145, f: 760, cy: 430, night: true, marks: {} }],
        ['b', { eye: [-62, 14.8, 40], yaw: 150, f: 760, cy: 430, night: true, marks: {} }],
        ['c', { eye: [-56, 14.8, 100], yaw: 140, f: 760, cy: 430, night: true, marks: {} }],
        ['d', { eye: [-50, 14.8, 60], yaw: 160, f: 760, cy: 430, night: true, marks: {} }],
    ];
    Motion.scene({
        fps: 24, duration: 4, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js',
            DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'cast/gull.js', DIR + 'cast/mob.js',
            DIR + 'sets/konbini.js', DIR + 'sets/sky.js', DIR + 'dev/night/_town-head.js', DIR + 'sets/avenue.js', DIR + 'sets/road.js', DIR + 'sets/crossing.js'],
        fonts: [{ family: 'Hand', src: 'fonts/PatrickHand-Regular.ttf' }, { family: 'Anton', src: 'fonts/Anton-latin.woff2' }],
        draw(g, t, env) {
            Cel.begin(g, env);
            const [k, v] = C[Math.min(3, Math.floor(t))];
            if (!Town.VIEWS['probe' + k]) Town.VIEWS['probe' + k] = v;
            Town.back(g, env, 'probe' + k, 200, { round: false });
        },
        post(ctx, t, env) { CelFilm.post(ctx, t, env, { look: 'print' }); },
    });
})();
