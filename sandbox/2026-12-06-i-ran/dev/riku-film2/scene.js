// i-ran · dev · the film exactly as scene.js has it, plus cast/rikufig.js in its uses (the line the
// lead adds to scene.js): segments/street.js then draws #07 and #08 with the new figure.
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/riku-film2/scene.js --at 34.54,35.29,37.33,38.75,40.0 --size 1440
// «I Ran»: a 1990s cel anime for A Flock of Seagulls' «I Ran (So Far Away)» (album version, 5:04).
// The film's timeline is the song's: every block starts on a bar of song.js. Blocks are drawn in
// segments/*.js and register themselves in Seg; a stretch nobody has drawn yet shows black
// leader with its bar number. The opening's interiors (24–41.9 s) are still boards in pencil
// (segments/b1-intro-a.js, see board.js): they hold their place until the real shots replace them.
// While the film is in progress every shot carries its number, name, section, bar and time
// (Board.state.label turns it off).
//
//   the style test (bars 65–70):
//   node engine/render.mjs sandbox/2026-12-06-i-ran/scene.js --from 107.0834 --to 115.25 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    Motion.scene({
        fps: 24, duration: 304.5, logical: [1440, 1080],
        uses: [
            'styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js',
            DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'cast/gull.js', DIR + 'cast/mob.js', DIR + 'cast/rikuback.js', DIR + 'cast/clerk.js', DIR + 'sets/konbini.js', DIR + 'sets/sky.js', DIR + 'sets/town.js', DIR + 'sets/avenue.js', DIR + 'sets/videoshop.js', DIR + 'cast/walkman.js', DIR + 'cast/rikufig.js',
            DIR + 'segments/seg.js', DIR + 'segments/board.js', DIR + 'segments/places.js', DIR + 'segments/gaze.js',
            DIR + 'segments/open.js', DIR + 'segments/shop.js', DIR + 'segments/b1-intro-a.js', DIR + 'segments/counter.js', DIR + 'segments/street.js',
        ],
        fonts: [{ family: 'Hand', src: 'fonts/PatrickHand-Regular.ttf' }, { family: 'Anton', src: 'fonts/Anton-latin.woff2' }],
        audio: { mix: 'private/song.mp3' },

        setup() {
            const film = Board.film();
            this.shots = film.list; // the review's and the player's shot list: whatever is registered
            return { film };
        },
        draw(g, t, env) {
            Cel.begin(g, env);
            env.state.film.segAt(t).draw(g, t, env);
        },
        post(ctx, t, env) {
            const film = env.state.film, seg = film.segAt(t);
            if (!seg.board) CelFilm.post(ctx, t, env, { look: 'print', ...seg.post(t) });
            Board.label(ctx, t, env, film.shotAt(t));
        },
    });
})();
