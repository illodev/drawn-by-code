// i-ran · dev · a check of crossing.js's painters on the run's camera, all at once and unmoved
// (Crossing.paintFor straight on the frame, no pieces): what the run's pieces must add up to.
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/road/xtest.js --at 1,2 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    const ZS = [-204, -196, -185];
    Motion.scene({
        fps: 24, duration: 3, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js',
            DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'cast/gull.js', DIR + 'cast/mob.js',
            DIR + 'sets/konbini.js', DIR + 'sets/sky.js', DIR + 'sets/town.js', DIR + 'sets/avenue.js', DIR + 'sets/road.js', DIR + 'sets/crossing.js'],
        fonts: [{ family: 'Hand', src: 'fonts/PatrickHand-Regular.ttf' }, { family: 'Anton', src: 'fonts/Anton-latin.woff2' }],
        draw(g, t, env) {
            Cel.begin(g, env);
            g.fillStyle = '#20243a'; g.fillRect(0, 0, 1440, 1080);
            const z = ZS[Math.min(ZS.length - 1, Math.floor(t))];
            const c = Avenue.kit.sideCam(Avenue.RIGS.run, z);
            Crossing.paintFor(g, c, 1, { lights: true });
        },
    });
})();
