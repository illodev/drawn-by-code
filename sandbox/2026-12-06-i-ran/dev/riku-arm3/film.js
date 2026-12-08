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
            // (the lead's swap in segments/shop.js's wall(): instead of Hand3.draw(arm) + RikuBack.draw +
            // Mob.draw(only walkman, head), one call:
            //   RikuFig.draw(g, cam, RIKU.x, RIKU.z, L, { ...standing(t), camera: VideoShop.VIEWS.wall,
            //                arm: { e: arm.elbow, w: arm.wrist, hand: arm } })
            // so the figure draws his right arm and hand itself, one skin with the rest of him)
            const md = Mob.draw, hd = Hand3.draw;
            Mob.draw = (g, cam, who, x, z, L, o) => (who === 'riku' && o && o.only ? undefined : md(g, cam, who, x, z, L, o));
            Hand3.draw = (g, arm, view, o) => (o && o.seed === 'rw' ? undefined : hd(g, arm, view, o));
            RikuBack.draw = (g, cam, x, z, L, o) => { const T0 = Song.INTRO.shimmer2, tt = T0 + Math.floor((globalThis.SHOP_T - T0) * 12 + 1e-6) / 12, arm = Seg.shop.armAt(tt); return RikuFig.draw(g, cam, x, z, L, { ...o, camera: VideoShop.VIEWS.wall, arm: { ...o.arm, hand: arm } }); };
            const film = Board.film();
            this.shots = film.list; // the review's and the player's shot list: whatever is registered
            return { film };
        },
        draw(g, t, env) {
            globalThis.SHOP_T = t;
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
