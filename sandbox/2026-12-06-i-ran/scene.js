// «I Ran»: a 1990s cel anime for A Flock of Seagulls' «I Ran (So Far Away)» (album version, 5:04).
// The film's timeline is the song's: every block starts on a bar of song.js. Blocks are drawn in
// segments/*.js and register themselves in Seg; a stretch nobody has drawn yet shows black
// leader with its bar number. Until a stretch is drawn for real it is its animatic (segments/b*.js:
// boards in pencil, see board.js); a finished stretch (gaze.js) sits inside its section's boards.
// Every shot carries its number, name, section, bar and time (Board.state.label turns it off).
//
//   the animatic:    node engine/render.mjs sandbox/2026-12-06-i-ran/scene.js --size 960
//   the style test (bars 65–70):
//   node engine/render.mjs sandbox/2026-12-06-i-ran/scene.js --from 107.0834 --to 115.25 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    Motion.scene({
        fps: 24, duration: 304.5, logical: [1440, 1080],
        uses: [
            'styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js',
            DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'sets/konbini.js',
            DIR + 'segments/seg.js', DIR + 'segments/board.js', DIR + 'segments/places.js', DIR + 'segments/gaze.js',
            ...['b1-intro-a', 'b2-intro-b', 'b3-verse-1', 'b4-verse-2', 'b5-solo', 'b6-verse-3', 'b7-outro'].map((f) => ({ src: DIR + 'segments/' + f + '.js', optional: true })),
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
            if (!seg.board) CelFilm.post(ctx, t, env, { look: 'broadcast', ...seg.post(t) });
            Board.label(ctx, t, env, film.shotAt(t));
        },
    });
})();
