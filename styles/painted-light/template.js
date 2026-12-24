// Painted Light in miniature: a lantern on a post in a winter wood lights up, and the robin on it feels the warmth.
// What to keep from it: one flat tone per form · light only in a band along the edge that faces it, and in shadow masses
// drawn by hand · one hue for the whole night, warm only where the lamp reaches · a near-black frame in the foreground ·
// whoever is alive is drawn on twos; snow, light and camera on ones.
(() => {
    const W = 1600, H = 900, LAMP = [820, 452], ON = 0.75;
    const seg = (t, a, b) => Ease.seg(t, a, b), twos = (t) => Math.floor(t * 12 + 1e-6) / 12;
    // how strongly the lamp burns: nothing, a catch, almost out, and then it takes
    const burn = (t) => Math.max(0, 0.55 * seg(t, ON, ON + 0.08) - 0.4 * seg(t, ON + 0.12, ON + 0.3) + 0.85 * Ease.out(seg(t, ON + 0.36, ON + 1.0))) * (1 + 0.035 * Math.sin(t * 23) + 0.025 * Math.sin(t * 37 + 1));
    const near = (v, q = 0.02) => Math.round(v / q) * q;

    // a trunk from (x, y) up out of the frame: a flat tone, the moon's thin edge on its left, the lamp's on the side that sees it
    function trunk(g, x, y, w, tone, far, warm) {
        const P = PaintedLight, r = Motion.rng('trunk' + x), lean = (r() - 0.5) * 60, side = LAMP[0] > x ? 1 : -1, d = Math.abs(LAMP[0] - x), k = warm * Math.exp(-((d / 420) ** 2)) * (1 - far);
        P.form(g, [[x - w * 0.5, y, 1], [x - w * 0.36, y - 120], [x - w * 0.3 + lean * 0.5, y - 460], [x - w * 0.24 + lean, -60, 1], [x + w * 0.24 + lean, -60, 1], [x + w * 0.3 + lean * 0.5, y - 430], [x + w * 0.4, y - 110], [x + w * 0.62, y, 1]], {
            fill: tone, grain: 0.3, layers: [
                { edge: [w * 0.16, 0], blur: w * 0.1, color: '#5aa6dc', a: 0.5 - 0.25 * far, spray: 0.9 },
                { grad: [x, y - 330, x, y, [[0, '#04101f00'], [1, '#04101f']]], a: 0.5, mode: 'multiply' },
                k > 0.02 && { edge: [side * w * 0.3, 0], blur: w * 0.16, color: '#ff9a3e', a: 0.9 * k, spray: 0.8 },
                k > 0.02 && { grad: [x, LAMP[1] - 330, x, LAMP[1] + 330, [[0, '#0a1c33'], [0.4, '#0a1c3300'], [0.62, '#0a1c3300'], [1, '#0a1c33']]], a: 0.55, spray: 0.5 },
            ],
        });
    }
    function back(g) {      // painted once: sky, the far wood, the snow, all without the lamp
        const P = PaintedLight, G = g.createLinearGradient(0, 0, 0, H); [[0, '#0b2747'], [0.5, '#1d5f96'], [0.72, '#3f8fc4'], [1, '#1a4f80']].forEach(([a, c]) => G.addColorStop(a, c)); g.fillStyle = G; g.fillRect(-80, -80, W + 160, H + 160);
        const r = Motion.rng('far wood'); for (let i = 0; i < 17; i++) trunk(g, 20 + i * 100 + (r() - 0.5) * 84, 740, 20 + 46 * r() ** 1.6, P.mix('#2f78ad', '#4a97c8', r()), 1, 0);
        P.glow(g, 1060, 470, 620, '#8fd0f2', 0.42, 0.7);
        for (let i = 0; i < 6; i++) trunk(g, [150, 372, 486, 1060, 1345, 1500][i], 760, [92, 58, 74, 60, 104, 70][i], P.mix('#17497a', '#1f5a8f', r()), 0.55, 0);
    }
    function ground(g, warm) {
        const P = PaintedLight;
        P.form(g, [[-120, 1000, 1], [-120, 700, 1], [160, 676], [470, 706], [800, 668], [1130, 700], [1420, 664], [1720, 690, 1], [1720, 1000, 1]], {
            fill: '#2c74ab', grain: 0.3, layers: [
                { edge: [0, -30], blur: 20, color: '#8fd0f0', a: 0.75, spray: 0.9 },
                { mass: [[[-60, 830], [240, 770], [560, 806], [760, 900], [420, 960], [-60, 960]], [[1010, 800], [1300, 756], [1680, 800], [1680, 960], [1100, 940]]], blur: 34, color: '#123f6b', a: 0.75, spray: 0.9 },
                warm > 0.01 && { paint: (c) => { const G = c.createRadialGradient(0, 0, 0, 0, 0, 430); [[0, '#ffd48a'], [0.3, '#f7a24a'], [0.65, '#c8642a88'], [1, '#c8642a00']].forEach(([a, k]) => G.addColorStop(a, k)); c.translate(LAMP[0], 742); c.scale(1, 0.24); c.fillStyle = G; c.fillRect(-430, -430, 860, 860); }, a: 0.92 * warm, spray: 0.75 },
                // the post's shadow comes towards us, away from the flame
                warm > 0.01 && { mass: [[812, 724, 1], [842, 724, 1], [900, 960, 1], [776, 960, 1]], blur: 9, color: '#143c63', a: 0.62 * warm, mode: 'multiply', spray: 0.5 },
            ],
        });
    }
    // the post and the lantern: iron nearly black against the light, glass that is only light
    function lantern(g, warm) {
        const P = PaintedLight, [x, y] = LAMP, edge = (d, a = 1) => [{ edge: [5, 1], blur: 3, color: '#5fa9da', a: 0.7 }, warm > 0.01 && { edge: d, blur: 5, color: '#ff9b3f', a: a * warm }];
        P.form(g, [[x - 17, 748, 1], [x - 13, y + 92, 1], [x + 15, y + 92, 1], [x + 21, 748, 1]], { fill: '#13273c', layers: [...edge([0, 40]), { grad: [x - 14, 0, x + 20, 0, [[0, '#05101e00'], [1, '#05101e']]], a: 0.7 }] });
        P.form(g, [[x - 50, y + 94, 1], [x - 44, y + 74, 1], [x + 46, y + 74, 1], [x + 52, y + 94, 1]], { fill: '#1b2f45', layers: edge([0, -12]) });
        const pane = [[x - 38, y + 76, 1], [x - 47, y - 44, 1], [x + 49, y - 44, 1], [x + 40, y + 76, 1]];
        P.form(g, pane, { fill: P.mix('#1b4468', '#f39a36', Math.min(1, warm)), layers: [
            warm > 0.01 && { paint: (c) => { const G = c.createRadialGradient(x, y + 26, 4, x, y + 26, 78); G.addColorStop(0, '#fffbe6'); G.addColorStop(0.35, '#ffe39a'); G.addColorStop(1, '#ffb04a00'); c.fillStyle = G; c.fillRect(x - 60, y - 60, 120, 150); }, a: Math.min(1, warm) },
            { mass: [[x - 42, y - 40], [x - 18, y - 40], [x - 32, y + 40], [x - 38, y + 40]], color: '#dff2ff', a: 0.2, blur: 1 }] });
        if (warm > 0.02) P.form(g, [[x + 1, y + 8 - 22 * warm, 1], [x + 9, y + 28], [x + 1, y + 44], [x - 7, y + 28]], { fill: '#fffdf0', grain: 0 });
        for (const u of [-47, -1, 45]) P.form(g, [[x + u * 0.8 - 3, y + 78, 1], [x + u - 3, y - 46, 1], [x + u + 3.5, y - 46, 1], [x + u * 0.8 + 3.5, y + 78, 1]], { fill: '#14273a', grain: 0 });
        P.form(g, [[x - 62, y - 40, 1], [x - 30, y - 76], [x + 1, y - 88], [x + 34, y - 76], [x + 64, y - 40, 1]], { fill: '#1b3450', layers: [...edge([0, 14]), { mass: [[x + 14, y - 90], [x + 70, y - 60], [x + 66, y - 36], [x + 20, y - 40]], blur: 12, color: '#081626', a: 0.7, spray: 0.7 }] });
        P.form(g, [[x - 60, y - 46], [x - 44, y - 70], [x - 12, y - 92], [x + 24, y - 90], [x + 52, y - 66], [x + 62, y - 46], [x + 34, y - 52], [x + 10, y - 44], [x - 20, y - 54]], { fill: '#a9d9f2', layers: [{ mass: [[x - 4, y - 70], [x + 60, y - 80], [x + 70, y - 40], [x + 6, y - 46]], blur: 10, color: '#4a90c4', a: 0.85, spray: 0.8 }] });
    }
    // the robin, 100 units high, feet on (0, 0), looking right. p: turn −1..1 of the head, up 0..1 stretched, puff 0..1, lid 0..1
    function robin(g, p, warm) {
        const P = PaintedLight, b = 1 + 0.1 * p.puff, h = 10 * p.up, L = { edge: [2, 13], blur: 6, color: '#ffab52', a: 0.95 * warm, spray: 0.4 }, moon = { edge: [4, -6], blur: 4, color: '#8fcbee', a: 0.8 }, hx = 13 + 5 * p.turn, hy = -76 - h;
        g.fillStyle = '#2a1a16'; for (const x of [-7, 9]) { P.line(g, [[x, -18], [x + 1, -8], [x, 1]], 4, '#3a221a', 1, 0.5, 0.8); P.line(g, [[x - 7, 2], [x, 0], [x + 9, 3]], 3.4, '#3a221a', 1, 0.5, 0.5); }
        P.form(g, [[-38, -44, 1], [-92, -28 + 7 * p.up], [-96, -20 + 7 * p.up, 1], [-84, -16 + 6 * p.up], [-26, -24, 1]], { fill: '#33434f', layers: [moon] });
        P.form(g, [[-46 * b, -40], [-30, -72 - h], [6, -86 - h], [36 * b, -62], [38 * b, -34], [20, -13], [-12, -11], [-38, -22]], { fill: '#6c6a62', layers: [
            { mass: [[-10, -14], [12, -30], [40, -36], [60, -10], [10, 6]], blur: 7, color: '#d9d2bd', a: 0.9 }, { mass: [[0, -90 - h], [44 * b, -78], [48 * b, -44], [26, -30], [6, -40], [-6, -66]], blur: 4, color: '#e0672b', spray: 0.3 },
            { mass: [[-50, -30], [-20, -30], [10, -14], [20, 0], [-40, 0]], blur: 9, color: '#1c2b3a', a: 0.6, mode: 'multiply', spray: 0.6 }, L, moon] });
        P.form(g, [[-44, -46], [-24, -66 - h * 0.6], [2, -58], [4, -38], [-18, -24], [-48, -26, 1]], { fill: '#46525a', layers: [moon, { mass: [[-40, -30], [-10, -40], [4, -34], [-16, -18]], blur: 5, color: '#17242f', a: 0.7 }] });
        P.form(g, [[hx - 25, hy - 2], [hx - 16, hy - 23], [hx + 6, hy - 28], [hx + 24, hy - 12], [hx + 24, hy + 8], [hx + 8, hy + 23], [hx - 16, hy + 18]], { fill: '#6c6a62', layers: [
            { mass: [[hx + 2 + 6 * p.turn, hy - 16], [hx + 30, hy - 16], [hx + 34, hy + 30], [hx - 14, hy + 30], [hx - 8 + 6 * p.turn, hy + 4]], blur: 3, color: '#e0672b', spray: 0.3 }, L, moon] });
        const ex = hx + 6 + 9 * p.turn, ey = hy - 5; P.form(g, [[ex + 13, ey, 1], [ex + 33, ey + 5, 1], [ex + 13, ey + 9, 1]], { fill: '#2b2220', layers: [{ edge: [0, 3], blur: 1, color: '#9cc9e4', a: 0.6 }] });
        P.dot(g, ex, ey, 5.6, 5.8, 0, '#0c0f14'); P.dot(g, ex + 2, ey - 2, 1.7, 1.7, 0, warm > 0.3 ? '#ffe9bd' : '#cfeaff');
        if (p.lid > 0) { g.save(); g.beginPath(); g.ellipse(ex, ey, 6.6, 6.8, 0, 0, 7); g.clip(); g.fillStyle = '#c4602f'; g.fillRect(ex - 8, ey - 8, 16, 15 * p.lid); g.restore(); if (p.lid > 0.6) P.line(g, [[ex - 7, ey + 1], [ex, ey + 5], [ex + 7, ey + 1]], 2.6, '#1a1210', 1, 0.5, 0.4); }
    }
    const ROBIN = [[0, { turn: -0.4, up: 0, puff: 1, lid: 0 }], [0.75, { turn: -0.4, up: 0, puff: 1, lid: 0 }], [0.92, { turn: 0.3, up: 1, puff: 0, lid: 0 }], [1.4, { turn: 0.5, up: 0.8, puff: 0, lid: 0 }], [1.75, { turn: -0.2, up: 0.2, puff: 0.4, lid: 0 }], [2.3, { turn: 0, up: 0, puff: 0.8, lid: 0 }], [2.75, { turn: 0.1, up: 0, puff: 1, lid: 1 }], [4, { turn: 0.1, up: 0, puff: 1.05, lid: 1 }]];
    const pose = (t) => { const i = Math.max(0, ROBIN.findLastIndex(([a]) => a <= t)), [a, p] = ROBIN[i], [b, q] = ROBIN[Math.min(ROBIN.length - 1, i + 1)], k = Ease.inOut(b > a ? seg(t, a, b) : 0); return Object.fromEntries(Object.keys(p).map((n) => [n, p[n] + (q[n] - p[n]) * k])); };

    Motion.scene({
        fps: 24, duration: 4, logical: [W, H], uses: ['styles/painted-light/paint.js'], fonts: [],
        draw(g, t, env) {
            const P = PaintedLight, warm = near(burn(t)), z = 1.3 + 0.1 * Ease.inOut(seg(t, 0, 4.4)); P.res = env.k;
            g.save(); g.translate(LAMP[0], LAMP[1] + 20); g.scale(z, z); g.translate(-LAMP[0], -LAMP[1]);
            Motion.sprite('back', { x: -80, y: -80, w: W + 160, h: H + 160 }, env.k * 1.4, back).draw(g);
            Motion.sprite('near wood' + warm, { x: -80, y: -80, w: W + 160, h: H + 160 }, env.k * 1.4, (c) => { trunk(c, 566, 742, 92, '#123a63', 0.1, warm); trunk(c, 1128, 748, 136, '#113659', 0, warm); ground(c, warm); lantern(c, warm); }).draw(g);
            g.save(); g.translate(LAMP[0] - 2, LAMP[1] - 89); robin(g, pose(twos(t)), warm); g.restore();
            P.glow(g, LAMP[0], LAMP[1] + 24, 520, '#ff8a2c', 0.2 * warm); P.glow(g, LAMP[0], LAMP[1] + 24, 150, '#ffd48a', 0.4 * warm);
            const r = Motion.rng('snow'); for (let i = 0; i < 150; i++) { const d = 0.35 + r() * 1.1, x0 = r() * 1800, y0 = r() * 1000, s = 1.1 + 2.2 * d * r(), x = (((x0 - 46 * d * t + 14 * Math.sin(t * 1.3 + i)) % 1800) + 1800) % 1800 - 100, y = (y0 + 92 * d * t) % 1000 - 50, k = warm * Math.exp(-((Math.hypot(x - LAMP[0], y - LAMP[1]) / 260) ** 2)); g.globalAlpha = 0.75; P.dot(g, x, y, s, s, 0, P.mix('#bfe2f6', '#ffd696', Math.min(1, k))); g.globalAlpha = 1; }
            g.restore();
            // the frame: near-black, out of the light, moving a little faster than the wood
            const f = 1 + 0.09 * Ease.inOut(seg(t, 0, 4.4)); g.save(); g.translate(LAMP[0], LAMP[1]); g.scale(f, f); g.translate(-LAMP[0], -LAMP[1]);
            P.form(g, [[-140, -60, 1], [150, -60, 1], [104, 220], [124, 520], [92, 760], [210, 960, 1], [-140, 960, 1]], { fill: '#061220', soft: 1.2, layers: [{ edge: [9, 0], blur: 6, color: '#2f77ab', a: 0.6, spray: 0.8 }] });
            P.form(g, [[60, 150, 1], [260, 118], [430, 150], [600, 128, 1], [428, 172], [262, 146], [60, 214, 1]], { fill: '#061220', soft: 1.2 }); P.form(g, [[80, 152], [170, 104], [270, 98], [380, 126], [470, 140], [360, 146], [260, 126], [150, 146]], { fill: '#4a94c8', soft: 1.2, layers: [{ edge: [0, 12], blur: 8, color: '#174a78', a: 0.9, spray: 0.7 }] });
            P.form(g, [[1200, 960, 1], [1290, 868], [1440, 838], [1590, 796], [1760, 800, 1], [1760, 960, 1]], { fill: '#071627', soft: 1.6, layers: [{ edge: [0, -12], blur: 9, color: '#2a6da2', a: 0.7, spray: 0.8 }] });
            g.restore();
        },
    });
})();
