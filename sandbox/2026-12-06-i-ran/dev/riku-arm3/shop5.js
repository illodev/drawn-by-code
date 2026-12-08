// i-ran · dev · round 3: shot #05 «The video shop» (24–27 s) with Riku drawn by cast/rikufig.js in
// place of cast/rikuback.js and the kit's walkman and head (the swap the lead makes in
// segments/shop.js: RikuFig.draw instead of RikuBack.draw + Mob.draw(only walkman, head)).
// Second k of this scene is the film at 24 + S[k].
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/riku-arm3/shop5.js --at 0.5,1.5,2.5 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    const S = [0.3, 1.5, 2.7];
    Motion.scene({
        fps: 24, duration: S.length, logical: [1440, 1080],
        uses: [
            'styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js',
            DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/riku.js', DIR + 'cast/mob.js', DIR + 'cast/rikuback.js', DIR + 'sets/sky.js', DIR + 'sets/town.js', DIR + 'sets/videoshop.js', DIR + 'cast/walkman.js', DIR + 'cast/rikufig.js',
            DIR + 'segments/seg.js', DIR + 'segments/board.js', DIR + 'segments/shop.js',
        ],
        setup() {
            // the swap, for this scene only: the figure is RikuFig's, the kit draws no walkman or head over it
            // (the lead's swap in segments/shop.js's wall(): instead of Hand3.draw(arm) + RikuBack.draw +
            // Mob.draw(only walkman, head), one call:
            //   RikuFig.draw(g, cam, RIKU.x, RIKU.z, L, { ...standing(t), camera: VideoShop.VIEWS.wall,
            //                arm: { e: arm.elbow, w: arm.wrist, hand: arm } })
            // so the figure draws his right arm and hand itself, one skin with the rest of him)
            const md = Mob.draw, hd = Hand3.draw;
            Mob.draw = (g, cam, who, x, z, L, o) => (who === 'riku' && o && o.only ? undefined : md(g, cam, who, x, z, L, o));
            Hand3.draw = (g, arm, view, o) => (o && o.seed === 'rw' ? undefined : hd(g, arm, view, o));
            RikuBack.draw = (g, cam, x, z, L, o) => { const T0 = Song.INTRO.shimmer2, tt = T0 + Math.floor((globalThis.SHOP_T - T0) * 12 + 1e-6) / 12, arm = Seg.shop.armAt(tt); return RikuFig.draw(g, cam, x, z, L, { ...o, camera: VideoShop.VIEWS.wall, arm: { ...o.arm, hand: arm } }); };
            return {};
        },
        draw(g, t, env) {
            Cel.begin(g, env);
            const k = Math.min(S.length - 1, Math.floor(t));
            globalThis.SHOP_T = Song.INTRO.shimmer2 + S[k];
            Seg.shop.draw(g, globalThis.SHOP_T, env);
        },
        post(ctx, t, env) { const k = Math.min(S.length - 1, Math.floor(t)); CelFilm.post(ctx, Song.INTRO.shimmer2 + S[k], env, { look: 'print' }); },
    });
})();
