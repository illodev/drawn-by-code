// The shot, put together: plates of the wood, the train in its fog, the keeper, light and snow.
(function (root) {
    const P = PaintedLight, W = 1600, H = 900, TAU = Math.PI * 2;
    const plate = (g, env, key, fn) => Motion.sprite('plate:' + key, { x: 0, y: 0, w: W, h: H }, env.k, fn).draw(g);
    const flakes = (() => { const r = Motion.rng('flakes'); return Array.from({ length: 300 }, (_, i) => { const d = r() ** 1.7; return { x: r() * W, y: r() * H, d, s: 0.8 + d * 2.6, v: 60 + d * 230, w: -(70 + d * 260), p: r() * TAU, big: i < 9 }; }); })();

    const held = {};

    function draw(g, t, env) {
        const E = Ease, t2 = Math.floor(t * 12 + 1e-6) / 12;                                    // the keeper moves on twos
        const flick = 1 + 0.05 * Math.sin(t2 * 23) + 0.04 * Math.sin(t2 * 37 + 1);
        plate(g, env, 'back', (c) => Wood.back(c));
        Train.steam(g, t);
        plate(g, env, 'train', (c) => Train.draw(c));
        plate(g, env, 'mid', (c) => { Wood.mid(c); Barrier.draw(c, { ground: '#2a74a5' }); });
        Train.light(g, 0.78 + 0.03 * Math.sin(t2 * 9));

        // --- the keeper ---------------------------------------------------------------------------
        const up = E.inOut(E.seg(t2, 0.5, 1.7)), see = E.inOut(E.seg(t2, 2.0, 2.9)), br = Math.sin(t2 * 2.1);
        const bl = [0, 0.5, 1, 1, 0.5][Math.max(0, Math.min(5, Math.round((t2 - 3.25) * 12) + 1))] ?? 0;
        const pose = { t: t2, lean: 0.018 * see + 0.003 * br, arm: 0.4 * (1 - up) + 0.004 * br, nod: 0.05 * (1 - up) - 0.02 * see, brow: -2 * see, blink: bl, look: [0.4 + 1.4 * see, 0.8 - 1.4 * up], sway: 0.03 + 0.04 * Math.sin(t2 * 2.6) + 0.12 * Math.sin(E.seg(t2, 0.6, 2.6) * TAU) * (1 - E.seg(t2, 0.6, 3.2)) };
        const S = 0.585, X = 505, Y = 872;
        // her shadow on the snow, thrown towards us by the train's light, and the lamp's pool
        const under = () => {
            g.save(); g.globalCompositeOperation = 'multiply'; g.filter = `blur(${9 * env.k}px)`; g.fillStyle = '#2d5f93'; g.globalAlpha = 0.75; g.fill(P.shape([[470, 846, 1], [560, 846, 1], [470, 905], [330, 960, 1], [120, 960, 1], [330, 890]])); g.restore();
            P.glow(g, 660, 846, 330, '#ffa050', 0.42 * flick, 0.2);
        };
        under();
        const ax = Keeper.lampAt(pose); P.glow(g, X + ax[0] * S, Y + ax[1] * S + 66, 330, '#ff9a3c', 0.55 * flick);      // the lit air behind her
        if (held.key !== t2 + '@' + env.k) {
            const k = held.c ??= document.createElement('canvas'); k.width = env.px[0]; k.height = env.px[1]; const c = k.getContext('2d');
            c.scale(env.k, env.k); c.translate(X, Y); c.scale(S, S); Keeper.draw(c, pose, 'lit', (q) => Lamp.draw(q, flick)); held.key = t2 + '@' + env.k;
        }
        g.drawImage(held.c, 0, 0, W, H);
        g.save(); g.clip(P.shape([[400, 905, 1], [404, 874], [430, 862], [450, 851, 1], [470, 858], [488, 852, 1], [512, 866], [534, 853, 1], [552, 859], [572, 850, 1], [600, 864], [640, 878], [650, 905, 1]])); plate(g, env, 'mid', null); under(); g.restore();
        plate(g, env, 'bump', (c) => Shot.bump(c));
        // the lamp's halo goes over everything near it
        g.save(); g.translate(X + ax[0] * S, Y + ax[1] * S); g.scale(S, S); g.globalAlpha = 0.38; Lamp.light(g, flick); g.restore();

        // --- the snow in the air --------------------------------------------------------------------
        for (const f of flakes) {
            const x = (((f.x + f.w * t + 14 * Math.sin(t * 1.7 + f.p)) % (W + 80)) + W + 80) % (W + 80) - 40, y = (f.y + f.v * t) % (H + 40) - 20;
            const warm = Math.max(0, 1 - Math.hypot(x - X - ax[0] * S, y - Y - ax[1] * S) / 210);
            const face = Math.hypot((x - 572) / 70, (y - 235) / 105); if (face < 1) continue;              // never a flake on her face
            g.globalAlpha = f.big ? 0.16 : 0.35 + 0.45 * f.d; g.fillStyle = P.mix('#a9d6f0', '#ffd79a', warm);
            if (f.big) { const G = g.createRadialGradient(x, y, 0, x, y, 13); G.addColorStop(0, '#cfe9f8'); G.addColorStop(0.5, '#cfe9f8aa'); G.addColorStop(1, '#cfe9f800'); g.fillStyle = G; g.fillRect(x - 13, y - 13, 26, 26); } else { g.beginPath(); g.ellipse(x, y, f.s * 0.62 * (1 + f.d * 0.7), f.s * 0.55, -0.75, 0, TAU); g.fill(); }
        }
        g.globalAlpha = 1;
        plate(g, env, 'front', (c) => Wood.front(c));
        finish(g, env);
    }

    // bloom from the picture itself, a vignette, the tooth of the paint
    function finish(g, env) {
        const [w, h] = env.px, q = P.scratch('bloom', Math.ceil(w / 4), Math.ceil(h / 4)), bw = Math.ceil(w / 4), bh = Math.ceil(h / 4);
        q.filter = `brightness(0.8) contrast(2.1) blur(${7 * env.k / 2}px)`; q.drawImage(g.canvas, 0, 0, w, h, 0, 0, bw, bh); q.filter = 'none';
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'screen'; g.globalAlpha = 0.3; g.drawImage(q.canvas, 0, 0, bw, bh, 0, 0, w, h);
        g.globalCompositeOperation = 'multiply'; g.globalAlpha = 1; const G = g.createRadialGradient(w * 0.55, h * 0.46, h * 0.35, w * 0.55, h * 0.46, h * 1.08); G.addColorStop(0, '#ffffff'); G.addColorStop(0.6, '#c9d6e6'); G.addColorStop(1, '#5d7391'); g.fillStyle = G; g.fillRect(0, 0, w, h);
        const F = g.createLinearGradient(0, h * 0.74, 0, h); F.addColorStop(0, '#ffffff'); F.addColorStop(1, '#5f86ad'); g.fillStyle = F; g.fillRect(0, h * 0.74, w, h * 0.26);
        g.globalCompositeOperation = 'soft-light'; g.globalAlpha = 0.08; g.fillStyle = g.createPattern(P.tooth(1.25 * env.k), 'repeat'); g.fillRect(0, 0, w, h);
        g.restore();
    }

    // the holes her boots have made: a dark lip behind, the powder pushed up catching the light
    function bump(c) {
        const k = Math.abs(c.getTransform().a);
        c.save(); c.filter = `blur(${2.2 * k}px)`; P.line(c, [[436, 859], [452, 853], [470, 860], [489, 854], [500, 860]], 5, '#a9dcf0', 0.75, 0.5, 0); P.line(c, [[522, 861], [535, 855], [552, 861], [573, 852], [594, 861]], 6, '#f7d7a0', 0.8, 0.6, 0); c.restore();
        P.spray(c, 'heap', [410, 846, 220, 44], 1100, '#c4e6f4', (x, y) => Math.max(0, 0.5 - Math.hypot((x - 515) / 120, (y - 860) / 20) * 0.5), 0.4, 1.1, 0.55);
    }
    root.Shot = { draw, bump };
})(window);
