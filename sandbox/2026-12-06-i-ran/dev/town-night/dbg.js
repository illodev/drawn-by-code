// (temporary: candidate cameras for a night view, one a second)
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    const C = [
        { eye: [190, 24, -170], yaw: -105, f: 820, cy: 700 },
        { eye: [160, 30, -120], yaw: -118, f: 820, cy: 700 },
        { eye: [210, 20, -240], yaw: -92, f: 820, cy: 680 },
        { eye: [150, 40, -60], yaw: -132, f: 760, cy: 720 },
    ];
    Motion.scene({
        fps: 24, duration: C.length, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js', DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'cast/gull.js', DIR + 'cast/mob.js', DIR + 'sets/konbini.js', DIR + 'sets/sky.js', DIR + 'sets/town.js', DIR + 'sets/avenue.js', DIR + 'sets/road.js', DIR + 'sets/crossing.js'],
        draw(g, t, env) {
            Cel.begin(g, env);
            const i = Math.floor(t), name = 'cand' + i;
            Town.VIEWS[name] = Town.VIEWS[name] ?? { ...C[i], night: true, marks: {} };
            Town.back(g, env, name, t, { t0: 0, dur: 5, life: false });
        },
        post(ctx, t, env) { CelFilm.post(ctx, t, env, { look: 'print' }); },
    });
})();
