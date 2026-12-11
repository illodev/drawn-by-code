// i-ran · dev · intro B as the film has it (the lead's stills, kept apart from the agents' renders of scene.js).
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
        fps: 24, duration: 7304 / 24, logical: [1440, 1080],
        uses: [
            'styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js', 'styles/cel-anime/trace.js',
            DIR + 'cast/cels/riku-close.js', DIR + 'cast/cels/riku-back.js', DIR + 'cast/cels/riku-seat.js', DIR + 'cast/cels/riku-window.js', DIR + 'cast/phonescel.js', DIR + 'cast/rikucel.js', DIR + 'cast/cels/akane-close.js', DIR + 'cast/cels/akane-box.js', DIR + 'cast/cels/akane-window.js', DIR + 'cast/akanecel.js', DIR + 'cast/cels/pair-air.js', DIR + 'cast/paircel.js',
            DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'cast/gull.js', DIR + 'cast/mob.js', DIR + 'cast/rikuback.js', DIR + 'cast/clerk.js', DIR + 'sets/konbini.js', DIR + 'sets/sky.js', DIR + 'sets/town.js', DIR + 'sets/avenue.js', DIR + 'sets/road.js', DIR + 'sets/shopfronts.js', DIR + 'sets/crossing.js', DIR + 'sets/videoshop.js', DIR + 'sets/journey.js', DIR + 'sets/night.js', DIR + 'sets/skyev.js', DIR + 'sets/air.js', DIR + 'cast/walkman.js', DIR + 'cast/rikufig.js', DIR + 'cast/rikuclose.js', DIR + 'cast/akanefig.js', DIR + 'cast/akanesolo.js', DIR + 'cast/pairnight.js', DIR + 'cast/pairsky.js', DIR + 'cast/pairair.js',
            DIR + 'segments/seg.js', DIR + 'segments/board.js', DIR + 'segments/places.js', DIR + 'segments/gaze.js',
            DIR + 'cast/stride.js', DIR + 'cast/plate.js', DIR + 'cast/stills/046.js', DIR + 'cast/stills/048.js', DIR + 'cast/stills/049.js', DIR + 'segments/open.js', DIR + 'segments/shop.js', DIR + 'segments/b1-intro-a.js', DIR + 'segments/counter.js', DIR + 'segments/street.js', DIR + 'segments/introb.js', DIR + 'segments/verse1.js', DIR + 'segments/chorus1.js', DIR + 'segments/link.js', DIR + 'segments/verse2.js', DIR + 'segments/chorus2.js', DIR + 'segments/solo.js', DIR + 'segments/verse3.js', DIR + 'segments/chorus3.js', DIR + 'segments/souvenir.js', DIR + 'segments/outro.js',
        ],
        fonts: [{ family: 'Hand', src: 'fonts/PatrickHand-Regular.ttf' }, { family: 'Anton', src: 'fonts/Anton-latin.woff2' }, { family: 'Titan One', src: 'fonts/TitanOne-latin.woff2' }],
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
            if (!seg.board) CelFilm.post(ctx, t, env, { look: 'cel', ...seg.post(t) });
            Board.label(ctx, t, env, film.shotAt(t));
        },
    });
})();
