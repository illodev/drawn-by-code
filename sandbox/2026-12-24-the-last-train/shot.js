// The shot, put together: plates of the wood, the train in its fog, the keeper, light and snow.
(function (root) {
    const P = PaintedLight, W = 1600, H = 900, TAU = Math.PI * 2;
    const plate = (g, env, key, fn) => Motion.sprite('plate:' + key, { x: 0, y: 0, w: W, h: H }, env.k, fn).draw(g);
    const flakes = (() => { const r = Motion.rng('flakes'); return Array.from({ length: 300 }, (_, i) => { const d = r() ** 1.7; return { x: r() * W, y: r() * H, d, s: 0.8 + d * 2.6, v: 60 + d * 230, w: -(70 + d * 260), p: r() * TAU, big: i < 9 }; }); })();

    const held = {};

    function draw(g, t, env, o = {}) {
        const E = Ease, t2 = Math.floor(t * 12 + 1e-6) / 12;                                    // the keeper moves on twos
        const flick = 1 + 0.05 * Math.sin(t2 * 23) + 0.04 * Math.sin(t2 * 37 + 1);
        plate(g, env, 'back', (c) => Wood.back(c));
        Train.steam(g, t);
        plate(g, env, 'train', (c) => Train.draw(c));
        if (o.stuck) plate(g, env, 'drift', drift);
        plate(g, env, 'mid', (c) => { Wood.mid(c); Barrier.draw(c, { ground: '#2a74a5' }); });
        Train.light(g, 0.78 + 0.03 * Math.sin(t2 * 9));

        // --- the keeper ---------------------------------------------------------------------------
        const up = E.inOut(E.seg(t2, 0.5, 1.7)), see = E.inOut(E.seg(t2, 2.0, 2.9)), br = Math.sin(t2 * 2.1);
        const bl = [0, 0.5, 1, 1, 0.5][Math.max(0, Math.min(5, Math.round((t2 - 3.25) * 12) + 1))] ?? 0;
        const pose = { t: t2, lean: 0.018 * see + 0.003 * br, arm: 0.4 * (1 - up) + 0.004 * br, nod: 0.05 * (1 - up) - 0.02 * see, brow: -2 * see, blink: bl, look: [0.4 + 1.4 * see, 0.8 - 1.4 * up], sway: 0.03 + 0.04 * Math.sin(t2 * 2.6) + 0.12 * Math.sin(E.seg(t2, 0.6, 2.6) * TAU) * (1 - E.seg(t2, 0.6, 3.2)) };
        if (o.stuck) Object.assign(pose, stuck(t2, br));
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
        if (o.stuck) {      // the storm of B1 has not stopped at the cut: the same driven snow, thinning while she looks
            const a = E.lerp(0.75, 0.3, E.inOut(E.seg(t, 0, 2.4))); g.save(); g.lineCap = 'round';
            for (const f of flakes) { if (f.big || f.d < 0.12) continue; const v = 520 + 700 * f.d, x = (((f.x * 1.7 - v * t) % (W + 200)) + W + 200) % (W + 200) - 100, y = ((f.y * 1.3 + v * 0.34 * t) % (H + 60)) - 30; if (Math.hypot((x - 572) / 100, (y - 235) / 120) < 1) continue; const l = 5 + 15 * f.d; g.globalAlpha = a * (0.3 + 0.6 * f.d); g.strokeStyle = '#cbe8f8'; g.lineWidth = 0.7 + 1.5 * f.d; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y - l * 0.34); g.stroke(); }
            g.restore();
        }
        plate(g, env, 'front', (c) => Wood.front(c));
        if (o.finish !== false) Film.finish(g, env);
    }

    // THE FILM'S VERSION (15.75–20.25): what she sees has to be read by us too.
    //   16.0–17.0 the lamp goes up · 17.2–17.8 she finds the train · 17.92 a blink · 18.0 (the music holds its breath) she
    //   understands: brows up, mouth open, the lamp sinks to 18.9 · 19.3–20.25 mouth shut, she leans towards it: she will go
    function stuck(t, br) {
        const E = Ease, s = (a, b) => E.inOut(E.seg(t, a, b)), up = s(0.25, 1.25), see = s(1.45, 2.05), oh = E.out(E.seg(t, 2.25, 2.6)), sink = s(2.5, 3.2), go = s(3.5, 4.4), b = [0.5, 1, 0.5][Math.round((t - 2.0) * 12)] ?? [0.5, 1, 0.5][Math.round((t - 3.5) * 12)] ?? 0;
        return { lean: 0.018 * see - 0.022 * oh * (1 - go) + 0.045 * go + 0.003 * br, arm: 0.45 * (1 - up) + 0.3 * sink - 0.12 * go + 0.004 * br, nod: 0.05 * (1 - up) - 0.03 * see + 0.045 * sink, brow: -2 * see - 4 * oh + 3 * go, plead: 0.85 * oh * (1 - 0.5 * go), blink: b, look: [0.4 + 2 * see, 0.8 - 1.2 * up + 1.4 * sink], mouth: t < 2.25 ? 'o' : t < 3.5 ? 'pant' : 'shut',
            sway: 0.03 + 0.05 * Math.sin(t * 2.6) + 0.14 * Math.sin(E.seg(t, 0.3, 2.3) * TAU) * (1 - E.seg(t, 0.3, 2.9)) + 0.1 * Math.sin(E.seg(t, 2.6, 4.4) * TAU) * (1 - E.seg(t, 2.6, 4.5)) };
    }
    // the drift the engine has run into: up to its lamp, over buffers and wheels, and along the first carriage
    function drift(c) {
        const snow = (pts, o = {}) => P.form(c, pts, { fill: o.fill ?? '#3f8fc2', grain: 0.26, dot: 0.8, layers: [
            { edge: [0, -34], blur: 20, color: '#7cc3e6', a: 0.85, spray: 0.85 }, ...(o.more ?? []), { edge: [-4, -9], blur: 4, color: '#d3f0fb', a: 0.75, spray: 0.55 }, { edge: [0, -2], blur: 0.6, color: '#f0fbff', a: 0.7 }] });
        // behind: what the wind has laid along the boiler and the carriages
        snow([[1150, 640, 1], [1160, 500], [1206, 462], [1262, 470], [1318, 498], [1390, 486], [1470, 508], [1560, 498], [1620, 520, 1], [1620, 640, 1]], { fill: '#2f77aa', more: [{ mass: [[1160, 520], [1300, 530], [1640, 530], [1640, 660], [1140, 660]], blur: 18, color: '#174a78', a: 0.8, spray: 0.7 }] });
        // the heap against its nose, higher on the side the storm comes from; the lamp stands just clear of it and lights its crest
        snow([[884, 650, 1], [930, 590], [978, 560], [1010, 506], [1046, 452], [1086, 424], [1122, 416], [1154, 428], [1178, 462], [1214, 486], [1240, 536], [1290, 580], [1320, 650, 1]], { more: [
            { mass: [[[900, 650], [960, 580], [1012, 540], [1040, 500], [1062, 520], [1050, 580], [1090, 650]], [[1180, 480], [1230, 510], [1300, 590], [1310, 660], [1190, 660], [1200, 560]]], blur: 14, color: '#1c5788', a: 0.75, spray: 0.8 },
            { mass: [[1060, 440], [1118, 408], [1176, 446], [1168, 500], [1120, 526], [1074, 500]], blur: 22, color: '#ffe7ae', a: 0.8, spray: 0.7 }] });
        // lumps that have rolled down it
        for (const [x, y, r] of [[1000, 548, 9], [1022, 566, 6], [1216, 548, 8], [1196, 566, 5], [962, 584, 6]]) P.form(c, P.ell(x, y, r * 1.2, r, 0.3, 8), { fill: '#5fb0da', layers: [{ edge: [-1, -r * 0.5], blur: r * 0.3, color: '#dff4fd', a: 0.9 }, { edge: [2, r * 0.5], blur: r * 0.3, color: '#1f5f92', a: 0.8 }] });
        P.glow(c, 1118, 400, 150, '#ffeec4', 0.5);
    }

    // the holes her boots have made: a dark lip behind, the powder pushed up catching the light
    function bump(c) {
        const k = Math.abs(c.getTransform().a);
        c.save(); c.filter = `blur(${2.2 * k}px)`; P.line(c, [[436, 859], [452, 853], [470, 860], [489, 854], [500, 860]], 5, '#a9dcf0', 0.75, 0.5, 0); P.line(c, [[522, 861], [535, 855], [552, 861], [573, 852], [594, 861]], 6, '#f7d7a0', 0.8, 0.6, 0); c.restore();
        P.spray(c, 'heap', [410, 846, 220, 44], 1100, '#c4e6f4', (x, y) => Math.max(0, 0.5 - Math.hypot((x - 515) / 120, (y - 860) / 20) * 0.5), 0.4, 1.1, 0.55);
    }
    root.Shot = { draw, bump };
    root.Shots.B2 = (g, t, env) => draw(g, t - Film.S.B2[0], env, { finish: false, stuck: true });      // the approved shot, in the film: the train is caught in a drift
})(window);
