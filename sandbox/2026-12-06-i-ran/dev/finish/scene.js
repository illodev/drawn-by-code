// The test card of the cel-anime finish under the 'broadcast' look (the clean TV capture).
// The same card under the other looks: tape.js, print.js; without the finish: clean.js.
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/finish/scene.js --at 0.5,1 --size 1440
Motion.scene({
    fps: 24,
    duration: 2,
    logical: [1440, 1080],
    uses: ['sandbox/2026-12-06-i-ran/dev/finish/film-dev.js', 'sandbox/2026-12-06-i-ran/dev/finish/card.js'],
    fonts: [{ family: 'CardSans', src: 'fonts/Poppins-Bold-latin.woff2' }],
    shots: [[0, 2, 'Card']],
    draw(g, t, env) { FinishCard.draw(g, t, env); },
    post(ctx, t, env) { CelFilm.post(ctx, t, env, { look: 'broadcast' }); },
});
