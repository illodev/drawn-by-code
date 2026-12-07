// i-ran · dev · the avenue's people (cast/mob.js) as a model sheet, with the film finish.
//   t = 0     every figure and the cat large, under the lamps, to judge the drawing against the reference
//             the user gave for such figures (proportions, limbs, feet, the fall of the
//             clothes, hair, one shade tone, the line)
//   t = 0.5   the walk, eight drawings of a cycle from behind and from the front, and the
//             figures at the sizes the shot shows them, at dusk (left) and under the lamps
//
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/mob/scene.js --at 0,0.5 --size 2880
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    Motion.scene({
        fps: 24, duration: 1, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js', DIR + 'cast/mob.js'],
        draw(g, t, env) {
            Cel.begin(g, env);
            const P = CelPaint, pc = (c) => P.css(P.C(CelFilm.paint(c)));
            g.fillStyle = pc('#ead9cf');
            g.fillRect(0, 0, 1440, 1080);
            const at = (X, Y, S) => Mob.sheetCam(X, Y, S, 9);
            if (t < 0.25) {
                Mob.draw(g, at(150, 560, 310), 'boy', 0, 0, 1, { psi: -0.75 });
                Mob.draw(g, at(420, 560, 310), 'girl', 0, 0, 1);
                Mob.draw(g, at(690, 560, 310), 'shopper', 0, 0, 1, { ph: 0.05 });
                Mob.draw(g, at(960, 560, 310), 'clerk', 0, 0, 1, { ph: 0.56 });
                Mob.draw(g, at(1250, 560, 310), 'student', 0, 0, 1, { ph: 0.3 });
                Mob.draw(g, at(150, 1040, 280), 'granny', 0, 0, 1, { ph: 0.1 });
                Mob.draw(g, at(400, 1040, 280), 'schoolboy', 0, 0, 1, { psi: Math.PI, ph: 0.05 });
                Mob.draw(g, at(670, 1040, 280), 'salaryman', 0, 0, 1, { psi: Math.PI, ph: 0.3 });
                Mob.draw(g, at(930, 1040, 280), 'boy', 0, 0, 1, { psi: -0.75, up: 1 });
                Mob.draw(g, at(1150, 1040, 280), 'girl', 0, 0, 1, { psi: -0.45, look: 1.6 });
                Mob.cat(g, at(1320, 1040, 280), 0, 0, 1, { psi: 0.25, tail: 0.4 });
                return;
            }
            for (let i = 0; i < 8; i++) {
                Mob.draw(g, at(90 + i * 180, 360, 190), 'shopper', 0, 0, 1, { ph: i / 8 });
                Mob.draw(g, at(90 + i * 180, 700, 170), i % 2 ? 'schoolboy' : 'salaryman', 0, 0, 1, { psi: Math.PI, ph: i / 8 });
            }
            for (const [j, e] of [[0, 0], [1, 1]]) {
                g.fillStyle = e ? pc('#ead9cf') : pc('#a69bc6');
                g.fillRect(j * 720, 760, 720, 320);
                const x0 = j * 720;
                Mob.draw(g, at(x0 + 60, 1040, 128), 'boy', 0, 0, e, { psi: -0.75 });
                Mob.draw(g, at(x0 + 135, 1040, 128), 'girl', 0, 0, e);
                Mob.draw(g, at(x0 + 240, 1040, 120), 'shopper', 0, 0, e, { ph: 0.1 + j * 0.25 });
                Mob.draw(g, at(x0 + 340, 1040, 85), 'clerk', 0, 0, e, { ph: 0.4 + j * 0.25 });
                Mob.draw(g, at(x0 + 420, 1040, 70), 'student', 0, 0, e, { ph: 0.7 + j * 0.25 });
                Mob.draw(g, at(x0 + 490, 1040, 62), 'granny', 0, 0, e, { ph: 0.2 + j * 0.25 });
                Mob.draw(g, at(x0 + 560, 1040, 45), 'schoolboy', 0, 0, e, { psi: Math.PI, ph: 0.2 + j * 0.25 });
                Mob.draw(g, at(x0 + 620, 1040, 34), 'salaryman', 0, 0, e, { psi: Math.PI, ph: 0.6 + j * 0.25 });
                Mob.cat(g, at(x0 + 680, 1040, 150), 0, 0, e, { psi: 0.3, tail: j, up: j, ear: j ? 0 : 1 });
            }
        },
        post(ctx, t, env) { CelFilm.post(ctx, t, env, { look: 'broadcast' }); },
    });
})();
