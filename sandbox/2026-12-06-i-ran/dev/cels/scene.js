// i-ran · dev · the traced drawings (engine/trace.py) as the kit paints them, two seconds each:
// alone on a flat ground at the reference's framing (bare, then through the film's finish),
// then the face three times larger (as traced, then with the eyes' states: wide, rings, a look).
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/cels/scene.js --at 0.25,0.75,1.25,1.75 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    const SHEETS = [['riku-close', [640, 450]], ['akane-close', [757, 528]], ['akane-box', [885, 400]], ['riku-back', [822, 600]], ['riku-seat', [838, 590]], ['akane-window', [450, 470]], ['pair-air', [546, 380]], ['riku-window', [650, 520]]]; // [name, the face's middle in the reference's pixels]
    Motion.scene({
        fps: 24, duration: SHEETS.length * 2, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js', 'styles/cel-anime/trace.js', ...SHEETS.map((n) => DIR + 'cast/cels/' + n[0] + '.js'), DIR + 'cast/rikucel.js', DIR + 'cast/akanecel.js', DIR + 'cast/paircel.js'],
        shots: SHEETS.map((n, i) => [i * 2, i * 2 + 2, n[0]]),
        draw(g, t, env) {
            Cel.begin(g, env);
            const [name, face] = SHEETS[Math.min(SHEETS.length - 1, Math.floor(t / 2))], d = CelTrace.get(name), u = t % 2;
            g.fillStyle = '#d8c9b4';
            g.fillRect(0, 0, 1440, 1080);
            const s = 1080 / d.h, big = name === 'riku-close' ? 3 : 1.8;
            // (a character's own module sets what its tracing leaves to it: Akane's irises)
            if (name === 'akane-close') return AkaneCel.close(g, u < 1 ? { s, x: (1440 - d.w * s) / 2, paint: 0 } : { s: s * big, at: face, x: 720, y: 540, ...(u < 1.5 ? {} : { open: 0.84, look: [-14, 16], lightT: t }) });
            if (name === 'akane-box') return AkaneCel.box(g, u < 1 ? {} : { s: s * 3, at: face, x: 720, y: 540, ...(u < 1.5 ? {} : { open: 0.5, look: [-2, 2], lightT: t }) });
            // (his back at the shelves: the still's own pose, then his weight on either leg)
            if (name === 'riku-back') return RikuCel.back(g, u < 1 ? {} : u < 1.5 ? { weight: 0.75, lean: 0.02 } : { weight: -0.7, lean: -0.07 });
            // (the pair in the carriage: the still's own framing, then the head larger, then alive: his
            // blink and the car's roll through him; his headphones on her and the roll through her)
            if (name === 'riku-seat' || name === 'akane-window') {
                const k = 1440 / d.w, z = k * 2.6, o = u < 1 ? {} : { s: z, x: 720 - face[0] * z, y: 420 - face[1] * z };
                if (name === 'riku-seat') return RikuCel.seat(g, { ...o, ...(u < 1.5 ? {} : { blink: u < 1.75 ? 1 : 0.5, lean: 0.012 }) });
                return AkaneCel.window(g, { ...o, ...(u < 1.5 ? {} : { phones: 1, lean: 0.012, hair: 3 }) });
            }
            // (the pair above the clouds: the still's own framing, then her head, his head, the clasp,
            // then alive: a leap out of step, a blink, her mouth closing)
            if (name === 'pair-air') {
                const k = 1440 / d.w, on = (px, py, z) => ({ s: k * z, x: 720 - px * k * z, y: 540 - py * k * z });
                if (u < 1) return PairCel.air(g, {});
                if (u < 1.2) return PairCel.air(g, on(face[0], face[1], 5));
                if (u < 1.4) return PairCel.air(g, on(836, 312, 5));
                if (u < 1.6) return PairCel.air(g, on(712, 580, 6));
                if (u < 1.8) return PairCel.air(g, { ...on(700, 420, 2), upA: 14, upR: 2, hairA: -4, hemA: -5, teeR: 2, hairR: 1.5, blinkA: 1, mouth: 0.2 });
                return PairCel.air(g, { ...on(700, 780, 2), upA: 2, upR: 12, hairA: 3, hemA: 4, teeR: -3, hairR: -2, blinkR: 0.5 });
            }
            if (u < 1) CelTrace.draw(g, name, { s, x: (1440 - d.w * s) / 2 });
            else CelTrace.draw(g, name, { s: s * big, at: face, x: 720, y: 540, eye: u < 1.5 ? {} : { wide: 1, rings: 1, ringT: t * 2.4, lightT: t, look: [3, -2] } });
        },
        post(ctx, t, env) {
            // (the pair's close views too: their paints are judged as the film shows them)
            if (t % 2 >= 0.5 && (t % 2 < 1 || SHEETS[Math.min(SHEETS.length - 1, Math.floor(t / 2))][0] === 'pair-air')) CelFilm.post(ctx, t, env, { look: 'print' });
        },
    });
})();
