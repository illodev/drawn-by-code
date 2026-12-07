// i-ran · dev · the avenue's people (cast/mob.js): each figure across one walk cycle at the
// sizes the shot shows it, under the dusk light (upper rows) and the lamps (lower), with the
// film finish. A row is eight drawings of the cycle.
//
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/mob/scene.js --at 0 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    Motion.scene({
        fps: 24, duration: 1, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js', DIR + 'cast/mob.js'],
        draw(g, t, env) {
            Cel.begin(g, env);
            const P = CelPaint, pc = (c) => P.css(P.C(CelFilm.paint(c)));
            for (const [j, e] of [[0, 0], [1, 1]]) {
                g.fillStyle = e ? pc('#f1dcd4') : pc('#a79ac4');
                g.fillRect(0, j * 540, 1440, 540);
                for (let i = 0; i < 8; i++) {
                    const ph = i / 8, x = 60 + i * 172;
                    Mob.mother(g, x + 40, j * 540 + 250, 140, ph, e);
                    Mob.granny(g, x + 30, j * 540 + 400, 88, ph, e);
                    Mob.clerk(g, x + 110, j * 540 + 400, 60, ph, e);
                    Mob.cat(g, x + 60, j * 540 + 510, 190, { tail: Math.sin(ph * 6.2832), up: i > 3 ? 1 : 0, e });
                }
            }
        },
        post(ctx, t, env) { CelFilm.post(ctx, t, env, { look: 'broadcast' }); },
    });
})();
