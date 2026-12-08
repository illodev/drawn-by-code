// i-ran · dev · round 3 of Riku: the film as scene.js has it plus cast/rikufig.js, and shot #05 (the
// video shop's wall, 24–27 s) with RikuFig in place of cast/rikuback.js and the kit's walkman and
// head: the swap the lead makes in segments/shop.js (RikuFig.draw instead of RikuBack.draw +
// Mob.draw(only walkman, head)); here done for this scene only, in setup.
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/riku-arm3/film.js --from 24 --to 29.5 --size 960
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
        

        setup() {
            const md = Mob.draw;
            Mob.draw = (g, cam, who, x, z, L, o) => (who === 'riku' && o && o.only ? undefined : md(g, cam, who, x, z, L, o));
            RikuBack.draw = (...a) => RikuFig.draw(...a);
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
