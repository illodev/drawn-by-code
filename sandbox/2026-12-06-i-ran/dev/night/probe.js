// scratch probe: the town from candidate roofs (not part of the deliverable)
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    const C = [
        ['a', { eye: [-82, 16.5, 60], yaw: 85, f: 760, cy: 470, night: true, marks: {} }],
        ['b', { eye: [-80, 16.5, -110], yaw: 115, f: 760, cy: 470, night: true, marks: {} }],
        ['c', { eye: [-78, 16.5, 20], yaw: 120, f: 760, cy: 470, night: true, marks: {} }],
        ['d', { eye: [-80, 16.5, 100], yaw: 100, f: 700, cy: 470, night: true, marks: {} }],
    ];
    Motion.scene({
        fps: 24, duration: 4, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js',
            DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'cast/gull.js', DIR + 'cast/mob.js',
            DIR + 'sets/konbini.js', DIR + 'sets/sky.js', DIR + 'sets/town.js', DIR + 'sets/avenue.js', DIR + 'sets/road.js', DIR + 'sets/crossing.js'],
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
