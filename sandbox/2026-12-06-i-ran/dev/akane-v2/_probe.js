// (scratch probe: her face in the beam with and without the film's finish; removed before the report)
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    Motion.scene({
        fps: 24, duration: 4, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js', DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'cast/gull.js', DIR + 'cast/mob.js', DIR + 'cast/rikuback.js', DIR + 'cast/clerk.js', DIR + 'sets/konbini.js', DIR + 'cast/walkman.js',
            DIR + 'sets/sky.js', DIR + 'sets/town.js', DIR + 'sets/avenue.js', DIR + 'sets/road.js', DIR + 'sets/crossing.js', DIR + 'cast/akanefig.js'],
        draw(g, t, env) {
            Cel.begin(g, env);
            const tt = Song.B(94) + (t % 2) * ((Song.B(96) - Song.B(94)) / 2);
            g.fillStyle = '#2b2c4a'; g.fillRect(0, 0, 1440, 1080);
            AkaneFig.face(g, env, Song.B(95) + 0.4, { lift: (t % 1) < 0.5 ? 0 : 1, light: 'beam', open: Song.B(95), back: (gg) => { gg.fillStyle = '#2b2c4a'; gg.fillRect(0, 0, 1440, 600); gg.fillStyle = '#4a4a3c'; gg.fillRect(0, 600, 1440, 480); } });
            if (t >= 2) CelFilm.post(g, tt, env, { look: 'print' });
        },
    });
})();
