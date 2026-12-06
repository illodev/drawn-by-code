// «I Ran»: a 1990s cel anime for A Flock of Seagulls' «I Ran (So Far Away)» (album version, 5:04).
// The film's timeline is the song's: every block starts on a bar of song.js. Blocks are drawn in
// segments/*.js; a stretch nobody has drawn yet shows black leader with its bar number.
//
//   the style test (bars 65–70):
//   node engine/render.mjs sandbox/2026-12-06-i-ran/scene.js --from 107.0834 --to 115.25 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    Motion.scene({
        fps: 24, duration: 304.5, logical: [1440, 1080],
        uses: [
            'styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'sandbox/2026-12-06-i-ran/dev/finish/film-dev.js',
            DIR + 'song.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'sets/konbini.js',
            DIR + 'segments/seg.js', DIR + 'segments/gaze.js',
        ],
        shots: [[107.0833, 108.7083, 'The gust'], [108.7083, 110.3333, 'Her eyes'], [110.3333, 111.5833, 'His face'], [111.5833, 115.25, 'The rings']],
        audio: { mix: 'private/song.mp3' },

        setup() {
            return { order: [[0, Stage.leader], [Seg.gaze.from, Seg.gaze], [Seg.gaze.to, Stage.leader]] };
        },
        draw(g, t, env) {
            Cel.begin(g, env);
            env.state.order.filter(([from]) => t >= from - 1e-6).pop()[1].draw(g, t, env);
        },
        post(ctx, t, env) {
            const seg = env.state.order.filter(([from]) => t >= from - 1e-6).pop()[1];
            CelFilm.post(ctx, t, env, { look: 'broadcast', ...seg.post(t) });
        },
    });
})();
