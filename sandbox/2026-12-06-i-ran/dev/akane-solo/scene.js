// i-ran · dev · Akane in the solo (cast/akanesolo.js): her views in their shots, at the film's own
// times (the blocks' own calls: segments/solo.js, chorus2.js, verse3.js). Riku's poses not drawn
// yet draw nothing here (stubs.js). Render stills at film times:
//
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/akane-solo/scene.js --at 186.9,188.6 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    Motion.scene({
        fps: 24, duration: 304.5, logical: [1440, 1080],
        uses: [
            'styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js',
            DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'cast/gull.js', DIR + 'cast/mob.js', DIR + 'cast/rikuback.js', DIR + 'cast/clerk.js',
            DIR + 'sets/konbini.js', DIR + 'sets/sky.js', DIR + 'sets/town.js', DIR + 'sets/avenue.js', DIR + 'sets/road.js', DIR + 'sets/crossing.js', DIR + 'sets/videoshop.js', DIR + 'sets/journey.js', DIR + 'sets/night.js', DIR + 'sets/skyev.js', DIR + 'sets/air.js',
            DIR + 'cast/walkman.js', DIR + 'cast/rikufig.js', DIR + 'cast/akanefig.js', DIR + 'cast/akanesolo.js',
            DIR + 'dev/akane-solo/stubs.js',
            DIR + 'segments/seg.js', DIR + 'segments/board.js', DIR + 'segments/places.js',
            DIR + 'segments/chorus2.js', DIR + 'segments/solo.js', DIR + 'segments/verse3.js',
        ],
        fonts: [{ family: 'Hand', src: 'fonts/PatrickHand-Regular.ttf' }, { family: 'Anton', src: 'fonts/Anton-latin.woff2' }, { family: 'Titan One', src: 'fonts/TitanOne-latin.woff2' }],
        draw(g, t, env) {
            Cel.begin(g, env);
            const blk = [Seg.chorus2, Seg.solo, Seg.verse3].find((b) => b && t >= b.from && t < b.to);
            if (blk) blk.draw(g, t, env);
            else { g.fillStyle = '#111'; g.fillRect(0, 0, 1440, 1080); }
        },
        post(ctx, t, env) {
            const blk = [Seg.chorus2, Seg.solo, Seg.verse3].find((b) => b && t >= b.from && t < b.to);
            CelFilm.post(ctx, t, env, { look: 'print', ...(blk?.post?.(t) ?? {}) });
        },
    });
})();
