// i-ran · dev · Riku from behind (cast/rikuback.js: his own drawing of that view, on the crowd
// kit's skeleton; the kit gives his head and the walkman), as the video shop's wide cut shows
// him, with the film finish.
//   t = 0     the wide cut at 24.3 s (his weight on his right leg)
//   t = 1     the wide cut at 26.9 s (his weight gone over to his left)
//   t = 2     his head and shoulders at 24.3 s, twice as large      t = 3   his waist and legs, twice as large
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/riku-back/scene.js --at 0.5,1.5,2.5,3.5 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    Motion.scene({
        fps: 24, duration: 4, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js', DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/riku.js', DIR + 'cast/mob.js', DIR + 'cast/rikuback.js', DIR + 'sets/sky.js', DIR + 'sets/videoshop.js', DIR + 'segments/seg.js', DIR + 'segments/shop.js'],
        draw(g, t, env) {
            Cel.begin(g, env);
            const k = Math.floor(t);
            if (k < 2) { Seg.shop.draw(g, k ? 26.9 : 24.3, env); return; }
            // twice as large: the figure's top half, or its lower half, centred
            g.save();
            g.translate(720, 540);
            g.scale(2, 2);
            g.translate(-820, k === 2 ? -560 : -860);
            Seg.shop.draw(g, 24.3, env);
            g.restore();
        },
        post(ctx, t, env) { CelFilm.post(ctx, t, env, { look: 'broadcast' }); },
    });
})();
