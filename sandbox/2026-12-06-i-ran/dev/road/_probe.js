(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    Motion.scene({
        fps: 24, duration: 10, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js',
            DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'cast/gull.js', DIR + 'cast/mob.js',
            DIR + 'sets/konbini.js', DIR + 'sets/sky.js', DIR + 'sets/town.js', DIR + 'sets/avenue.js', DIR + 'sets/road.js', DIR + 'sets/crossing.js'],
        draw(g, t, env) {
            Cel.begin(g, env);
            g.fillStyle = '#000'; g.fillRect(0, 0, 1440, 1080);
            Avenue.sideBack(g, env, 'anight', t, { z: 12 + t });
        },
    });
})();
