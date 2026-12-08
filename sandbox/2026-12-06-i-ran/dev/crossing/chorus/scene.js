// i-ran · dev · the crossing's views in the film (intro B and chorus 1) as segments/*.js lay them: the
// lead's film scene (dev/introb/scene.js) with its own out/, so that the crossing agent's stills do
// not overwrite the lead's. Chorus 1 is bars 73–81 (120.21–133.53 s).
//
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/crossing/chorus/scene.js --at 120.4,121.2,121.7,125.3,127.0,129.2,131.0 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    Motion.scene({
        fps: 24, duration: 304.5, logical: [1440, 1080],
        uses: [
            'styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js',
            DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'cast/gull.js', DIR + 'cast/mob.js', DIR + 'cast/rikuback.js', DIR + 'cast/clerk.js', DIR + 'sets/konbini.js', DIR + 'sets/sky.js', DIR + 'sets/town.js', DIR + 'sets/avenue.js', DIR + 'sets/road.js', DIR + 'sets/crossing.js', DIR + 'sets/videoshop.js', DIR + 'cast/walkman.js', DIR + 'cast/rikufig.js',
            DIR + 'segments/seg.js', DIR + 'segments/board.js', DIR + 'segments/places.js', DIR + 'segments/gaze.js',
            DIR + 'segments/open.js', DIR + 'segments/shop.js', DIR + 'segments/b1-intro-a.js', DIR + 'segments/counter.js', DIR + 'segments/street.js', DIR + 'segments/introb.js', DIR + 'segments/verse1.js', DIR + 'segments/chorus1.js',
        ],
        fonts: [{ family: 'Hand', src: 'fonts/PatrickHand-Regular.ttf' }, { family: 'Anton', src: 'fonts/Anton-latin.woff2' }, { family: 'Titan One', src: 'fonts/TitanOne-latin.woff2' }],
        audio: { mix: 'private/song.mp3' },

        setup() {
            // stand-ins: Riku's run figure (cast/rikufig.js) is another agent's work in progress; while
            // it is, chorus 1 draws him as the crowd kit's runner (chorus1.js's fallback)
            if (typeof RikuFig !== 'undefined' && RikuFig.run && !globalThis.DBC_RIKUFIG) RikuFig.run = undefined;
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
