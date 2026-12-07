// i-ran · dev · shot #08 «Headphones on» (cast/riku.js's st.phones, shut, smile, nod, tilt and
// cast/rikuarms.js's raised arms), with a provisional motion over its 3.8 s:
//   0–0.8   both hands come up to the cups round his neck
//   0.9–1.8 they lift the phones over his ears (phones 0 → 1)
//   2.1–3.0 his eyes shut (quickly: the half-shut lid is one drawing), a soft smile, a small nod
//   2.3–3.1 the near hand drops out of the frame towards the walkman, the far one back to the bag
// then, raw (no finish), three sheets:
//   4–5  the phones at k 0, .25, .5, .75, 1 (no arms)
//   5–6  the face: shut, smile, nod, tilt, all of them
//   6–7  the arms at their keys (the grips at the neck, lifting, worn, dropping)
//   7–8  the head with the phones on, large (the band in the hair, the cups)
//   8–9  the phones just off his neck: as authored, then k 0, 0.05, 0.1, 0.2 (no jump from the drawing's)
//
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/riku-phones/scene.js --at 0.4,0.9,1.2,1.5,1.8,2.5,3.2 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    const SHOT = 3.8;
    // Riku's near eye corner and scale in #08: the crown and the band over it and his waist in frame
    const X = 600, Y = 400, S = 1.35;
    const ease = (u) => { const c = Math.max(0, Math.min(1, u)); return c * c * (3 - 2 * c); };
    const span = (t, a, b) => ease((t - a) / (b - a));
    // the shot's state at t (on twos)
    function state(t) {
        const k = span(t, 0.9, 1.8), shut = span(t, 2.1, 2.42), nod = span(t, 2.2, 2.75) - 0.6 * span(t, 2.75, 3.3);
        const st = { phones: k, shut, nod, tilt: 0.5 * span(t, 0.6, 1.5) * (1 - span(t, 2.4, 3.2)), mouth: t > 2.35 ? 'smile' : 'soft', look: [0, 0] };
        if (typeof RikuArms !== 'undefined') st.arms = RikuArms.track(t, { k });
        return st;
    }
    function ground(g, env, t) {
        if (typeof Avenue !== 'undefined' && Avenue.VIEWS && Avenue.VIEWS.pave) Avenue.back(g, env, 'pave', t, { lit: 1 });
        else {
            // a warm evening wash, lighter to the upper left where the light comes from
            const gr = g.createLinearGradient(0, 0, env.W, env.H);
            gr.addColorStop(0, '#f2c79a');
            gr.addColorStop(1, '#b9786a');
            g.fillStyle = gr;
            g.fillRect(0, 0, env.W, env.H);
        }
    }
    Motion.scene({
        fps: 24, duration: 9, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js', DIR + 'song.js', DIR + 'sets/sky.js', DIR + 'sets/avenue.js', DIR + 'cast/hand3.js', DIR + 'cast/riku.js', DIR + 'cast/rikuarms.js'],
        draw(g, t, env) {
            Cel.begin(g, env);
            if (t < SHOT) {
                const tt = Cel.twos(t);
                ground(g, env, tt);
                Riku.close(g, X, Y, S, state(tt));
                return;
            }
            g.fillStyle = '#d6cfc0';
            g.fillRect(0, 0, env.W, env.H);
            if (t < 5) {
                [0, 0.25, 0.5, 0.75, 1].forEach((k, i) => Riku.close(g, 150 + i * 280, 330, 0.95, { phones: k }));
            } else if (t < 6) {
                [{ shut: 1 }, { mouth: 'smile' }, { nod: 1 }, { tilt: 1 }, { shut: 1, mouth: 'smile', nod: 1, tilt: 1, phones: 1 }].forEach((st, i) => Riku.close(g, 150 + i * 280, 330, 0.95, st));
            } else if (t < 7) {
                if (typeof RikuArms !== 'undefined') [0.3, 0.8, 1.35, 1.8, 2.7].forEach((tt, i) => Riku.close(g, 150 + i * 280, 330, 0.95, state(tt)));
            } else if (t < 8) {
                Riku.close(g, 460, 520, 2.6, { phones: 1 });
                Riku.close(g, 1160, 520, 2.6, { phones: 1, shut: 1, mouth: 'smile', nod: 1, tilt: 0.5 });
            } else {
                [null, 0, 0.05, 0.1, 0.2].forEach((k, i) => Riku.close(g, 170 + i * 275, 250, 1.3, k == null ? {} : { phones: k }));
            }
        },
        post(ctx, t, env) { if (t < SHOT) CelFilm.post(ctx, t, env, { look: 'print' }); },
    });
})();
