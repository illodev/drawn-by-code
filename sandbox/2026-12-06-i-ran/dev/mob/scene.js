// i-ran · dev · the avenue's people (cast/mob.js) as a model sheet, with the film finish.
//   t = 0     every figure and the cat large, under the lamps, to judge the drawing against the reference
//             the user gave for such figures (proportions, limbs, feet, the fall of the
//             clothes, hair, one shade tone, the line)
//   t = 0.3   the walks, the twelve drawings of a second: a woman from behind, a schoolgirl
//             from behind and a schoolboy from the front (every other drawing), a man from the front
//   t = 0.55  the figures at the sizes the shot shows them, at dusk (left) and under the
//             lamps; the cat looking ahead, turning up, up, from each side
//   t = 0.8   the two at the wagon in the shot's three drawings: he reads, shuts his eyes and
//             lifts his face to the lamps; she turns to the neon behind her
//   t = 0.95  their two faces, large
//
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/mob/scene.js --at 0,0.3,0.55,0.8,0.95 --size 2880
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
            // what the two at the wagon do in the shot, in its three drawings
            const BOY = Mob.ACT.boy, GIRL = Mob.ACT.girl;
            if (t < 0.2) {
                Mob.draw(g, at(150, 560, 310), 'boy', 0, 0, 1, { psi: -1.05, ...BOY(0) });
                Mob.draw(g, at(420, 560, 310), 'girl', 0, 0, 1);
                Mob.draw(g, at(690, 560, 310), 'shopper', 0, 0, 1, { ph: 0.05 });
                Mob.draw(g, at(960, 560, 310), 'clerk', 0, 0, 1, { ph: 0.56 });
                Mob.draw(g, at(1250, 560, 310), 'student', 0, 0, 1, { ph: 0.3 });
                Mob.draw(g, at(150, 1050, 262), 'granny', 0, 0, 1, { ph: 0.1 });
                Mob.draw(g, at(400, 1050, 262), 'schoolboy', 0, 0, 1, { psi: Math.PI, ph: 0.05 });
                Mob.draw(g, at(670, 1050, 262), 'salaryman', 0, 0, 1, { psi: Math.PI, ph: 0.3 });
                Mob.draw(g, at(930, 1050, 262), 'boy', 0, 0, 1, { psi: -1.05, ...BOY(1) });
                Mob.draw(g, at(1150, 1050, 262), 'girl', 0, 0, 1, { psi: -0.45, ...GIRL(1) });
                Mob.cat(g, at(1330, 1050, 262), 0, 0, 1, { psi: 0.25, tail: 0.4 });
                return;
            }
            if (t < 0.45) {
                for (let i = 0; i < 12; i++) {
                    Mob.draw(g, at(62 + i * 120, 330, 168), 'shopper', 0, 0, 1, { ph: i / 12, stride: 1.2 });
                    if (i < 6) Mob.draw(g, at(62 + i * 120, 690, 168), 'student', 0, 0, 1, { ph: i / 6, stride: 1.06 });
                    else Mob.draw(g, at(62 + i * 120, 690, 160), 'schoolboy', 0, 0, 1, { psi: Math.PI, ph: (i - 6) / 6, stride: 1.32 });
                    Mob.draw(g, at(62 + i * 120, 1050, 160), 'salaryman', 0, 0, 1, { psi: Math.PI, ph: i / 12, stride: 1.45 });
                }
                return;
            }
            if (t >= 0.9) {     // the two faces, large
                Mob.draw(g, at(330, 2020, 1040), 'boy', 0, 0, 1, { psi: -1.05, ...BOY(1) });
                Mob.draw(g, at(1010, 1840, 1040), 'girl', 0, 0, 1, { psi: -0.45, ...GIRL(1) });
                return;
            }
            if (t >= 0.7) {
                [0, 0.5, 1].forEach((k, i) => Mob.draw(g, at(130 + i * 235, 1030, 520), 'boy', 0, 0, 1, { psi: -1.05, ...BOY(k) }));
                [0, 0.5, 1].forEach((k, i) => Mob.draw(g, at(850 + i * 235, 1030, 520), 'girl', 0, 0, 1, { psi: -0.45, ...GIRL(k) }));
                return;
            }
            for (const [j, e] of [[0, 0], [1, 1]]) {
                g.fillStyle = e ? pc('#ead9cf') : pc('#a69bc6');
                g.fillRect(j * 720, 0, 720, 330);
                const x0 = j * 720;
                Mob.draw(g, at(x0 + 60, 300, 128), 'boy', 0, 0, e, { psi: -1.05, ...BOY(e) });
                Mob.draw(g, at(x0 + 135, 300, 128), 'girl', 0, 0, e, { psi: -0.45, ...GIRL(e) });
                Mob.draw(g, at(x0 + 240, 300, 120), 'shopper', 0, 0, e, { ph: 0.1 + j * 0.25 });
                Mob.draw(g, at(x0 + 340, 300, 85), 'clerk', 0, 0, e, { ph: 0.4 + j * 0.25 });
                Mob.draw(g, at(x0 + 420, 300, 70), 'student', 0, 0, e, { ph: 0.7 + j * 0.25 });
                Mob.draw(g, at(x0 + 490, 300, 62), 'granny', 0, 0, e, { ph: 0.2 + j * 0.25 });
                Mob.draw(g, at(x0 + 560, 300, 45), 'schoolboy', 0, 0, e, { psi: Math.PI, ph: 0.2 + j * 0.25 });
                Mob.draw(g, at(x0 + 620, 300, 34), 'salaryman', 0, 0, e, { psi: Math.PI, ph: 0.6 + j * 0.25 });
                Mob.cat(g, at(x0 + 680, 300, 150), 0, 0, e, { psi: 0.3, tail: j, up: j, ear: j ? 0 : 1 });
            }
            [0, 0.5, 1].forEach((up, i) => { Mob.cat(g, at(140 + i * 240, 1040, 560), 0, 0, 1, { psi: 0.25, up, tail: up }); Mob.cat(g, at(860 + i * 240, 1040, 560), 0, 0, 1, { psi: -0.6, up, tail: up, ear: up === 0.5 ? 1 : 0 }); });
        },
        post(ctx, t, env) { CelFilm.post(ctx, t, env, { look: 'broadcast' }); },
    });
})();
