// i-ran · dev · the walkman close (cast/walkman.js): shot #09 «PLAY», his right hip from his
// right side on the avenue, the walkman on his belt, no hand (the lead draws it).
//   0 – 1.15 s   still, PLAY up
//   1.15 s       PLAY goes down (half way on the first drawing, latched 4 mm down on the next)
//   1.24 s       the reels run (on twos), the lamp is on
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/walkman/scene.js --at 0.5,1.2,1.3,1.6,2.0,2.083 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    Motion.scene({
        fps: 24, duration: 3, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js', DIR + 'song.js', DIR + 'cast/riku.js', DIR + 'cast/mob.js', DIR + 'sets/sky.js', DIR + 'sets/avenue.js', DIR + 'cast/walkman.js'],
        draw(g, t, env) {
            Cel.begin(g, env);
            Walkman.hip(g, env, t, Walkman.state(t, 1.15));
        },
        post(ctx, t, env) { CelFilm.post(ctx, t, env, { look: 'print' }); },
    });
})();
