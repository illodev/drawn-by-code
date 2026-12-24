// Dev sheet of the girl. 0 s: beside the keeper, lit · 1 s: silhouettes · 2 s: line, flat, lit · 3 / 4 s: the head, level and up
// 5 s: the common poses · 6 s: pull and lead, with the keeper · 7 s: up and level in the doorway · 8 s: faces · 9 s: the shawl · 10 s: the lantern
// 11 s: nail · 12 / 13 s: C4 as a mock-up, before and after the lantern · 14 s: her head and the keeper's · 15 s: lights, wind, turned head, cap · 16 s: run, lead, pull
const DG = 'sandbox/2026-12-24-the-last-train/';
Motion.scene({
    fps: 24, duration: 40, logical: [1600, 900], uses: ['styles/painted-light/paint.js', DG + 'figure.js', DG + 'wood.js', DG + 'train.js', DG + 'keeper.js', DG + 'keeper-pose.js', DG + 'cast/girl.js'], fonts: [], shots: [[0, 40, 'girl']],
    setup(env) { PaintedLight.res = env.k; return {}; },
    draw(g, t) {
        const G = g.createLinearGradient(0, 0, 0, 900); G.addColorStop(0, '#174570'); G.addColorStop(1, '#2c77a8'); g.fillStyle = G; g.fillRect(0, 0, 1600, 900);
        const at = (x, y, s, fn) => { g.save(); g.translate(x, y); g.scale(s, s); fn(g); g.restore(); }, i = Math.floor(t + 1e-6), A = Figure.act, B = Girl.act, lamp = (c) => Lamp.draw(c, 1), lan = (k, room) => (c) => { c.save(); c.scale(1.7, 1.7); Girl.lantern(c, k, room); c.restore(); };
        const row = [['K', A.stand({ lamp })], ['G', B.stand()], ['G', { ...B.stand({ lamp: lan(1) }), shawl: true, glow: 1 }], ['G', { ...B.run(0.05, { lamp: lan(1) }), shawl: true, glow: 1 }], ['G', { ...B.stroll(0.1), shawl: true, head: { keeperCap: true, mouth: 'smile', look: [1, -0.4] } }]];
        if (i < 2) row.forEach(([w, p], k) => at(190 + k * 300, 860, 0.62, (c) => { if (i === 1) { c.filter = 'grayscale(1) brightness(0) invert(0.75)'; } (w === 'K' ? Keeper : Girl).pose(c, { t: 0.4, ...p }, i ? 'flat' : 'lit'); }));
        if (i === 2) ['line', 'flat', 'lit'].forEach((m, k) => at(270 + k * 520, 870, 1.05, (c) => Girl.pose(c, { t: 0.4, ...B.stand() }, m)));
        if (i === 10) [[0, lan(0)], [1, lan(1)]].forEach(([k, fn]) => at(300 + k * 420, 160, 2.6, fn));
        if (i === 11) [0, 0.25, 0.5, 0.75, 1].forEach((u, k) => at(240 + k * 290, 860, 0.75, (c) => Girl.pose(c, { t: 0.4, ...B.nail(u, { lamp: lan(u), burn: u > 0.9 }), glow: u > 0.9 ? 1 : 0 })));
        if (i === 9) [{ ...B.stand({ lamp: lan(1) }), glow: 1 }, B.stand(), B.lead(0.35)].forEach((p, k) => at(270 + k * 520, 870, 1.05, (c) => Girl.pose(c, { t: 0.4, ...p, shawl: true }, 'lit')));
        if (i === 3 || i === 4) { const h = i === 4 ? { look: [1.6, -1.6], up: 1 } : { look: [1, 0] }; ['line', 'flat', 'lit'].forEach((m, k) => at(290 + k * 520, 790, 2.1, (c) => Girl.head(c, h, m))); }
        if (i === 5) [A.walk(0.02), A.walk(0.27), B.run(0.05), B.run(0.3), A.dig(0.3), A.knock(1), A.crank(0.6), B.sit(), A.shovel(0.35), A.shovel(0.75), A.light(1), A.stroll(0.1)].forEach((p, k) => at(140 + (k % 6) * 262, k < 6 ? 430 : 880, 0.55, (c) => Girl.pose(c, { t: 0.4, ...p, shawl: k % 2 === 1 }, 'lit')));
        if (i === 6) {
            let r; at(560, 860, 0.62, (c) => { r = Keeper.pose(c, { t: 0.4, ...A.stand(), neck: [36, -930], near: { at: [-96, -520], s: 1, kind: 'hang', rot: 0.25 }, head: { look: [-1.2, 1.2], rot: 0.1 } }).near; });
            at(330, 860, 0.62, (c) => Girl.pose(c, { t: 0.4, ...B.pull(0.7, { at: Girl.reach(r, (330 - 560) / 0.62) }), shawl: true }));
            at(1290, 860, 0.62, (c) => { c.scale(-1, 1); r = Keeper.pose(c, { t: 0.4, ...A.stroll(0.3), far: { at: [214, -432], s: 1, kind: 'flat', rot: 0.1 } }).far; });
            at(985, 860, 0.62, (c) => { c.scale(-1, 1); Girl.pose(c, { t: 0.4, ...B.lead(0.1, { back: Girl.reach(r, (1290 - 985) / 0.62) }), shawl: true, L: Figure.flip(Figure.light({ to: [1, -0.25], w: 0.7 })) }); });
        }
        if (i === 7) [0, 1].forEach((k) => { g.save(); g.beginPath(); g.rect(k * 802, 0, 798, 900); g.clip(); g.fillStyle = '#6a3412'; g.fillRect(k * 802, 0, 798, 900); PaintedLight.glow(g, k * 802 + 250, 420, 620, '#e08a3c', 0.8);
            at(k * 802 + 380 + 60 * k, 1968, 2.4, (c) => Girl.pose(c, { t: 0.4, ...(k ? B.nail(1, { lamp: lan(1, true), burn: true }) : B.stand()), room: true, glow: k, L: Figure.light({ to: [0.8, -0.6], w: k ? 0.6 : 1 }), head: { up: k ? 0.25 : 1, look: k ? [2.4, 0] : [1.8, -2], brow: k ? -4 : 0, knit: k ? -0.5 : 0, mouth: k ? 'o' : 'shut', wide: k * 0.6 } })); g.restore(); });
        if (i === 12 || i === 13) { const k = i - 12; g.fillStyle = '#6a3412'; g.fillRect(0, 0, 1600, 900); PaintedLight.glow(g, 420, 380, 760, '#e08a3c', 0.8);
            at(800, 1968, 2.4, (c) => Girl.pose(c, { t: 0.4, ...B.nail(1, { lamp: lan(k, true), burn: !!k }), room: true, glow: k, L: Figure.light({ to: [0.8, -0.6], w: k ? 0.6 : 1 }), head: { up: 0.4, look: k ? [2.4, 0] : [1.8, -1.6], brow: k ? -4 : 0, knit: k ? -0.5 : 0, mouth: k ? 'o' : 'shut', wide: k * 0.6 } })); }
        if (i === 15) { const F1 = (to, w) => Figure.light({ to, w }); [{ L: F1([1, -0.4], 0.15) }, { L: F1([-1, -0.3], 1) }, { glow: 1, glowX: 1, L: F1([1, -0.4], 0.2) }, { glow: 0.5, L: F1([1, -0.4], 0.5) }].forEach((h, k) => at(200 + k * 390, 420, 1.15, (c) => Girl.head(c, { t: 0.4, look: [1, 0], ...h })));
            [{ head: { wind: 1 } }, { head: { turn: -1, look: [1, 0] } }, { head: { keeperCap: true, mouth: 'smile', look: [1, -1], up: 0.5 }, shawl: true }, { ...B.stand({ lamp: lan(1) }), glow: 1, shawl: true, head: { keeperCap: true } }].forEach((p, k) => at(200 + k * 390, 880, 0.6, (c) => Girl.pose(c, { t: 0.4, ...B.stand(), ...p }))); }
        if (i === 16) { for (let k = 0; k < 8; k++) at(110 + k * 198, 430, 0.5, (c) => Girl.pose(c, { t: k * 0.09, ...B.run(k / 8, { lamp: lan(1) }), shawl: true, glow: 1 })); for (let k = 0; k < 8; k++) at(110 + k * 198, 880, 0.5, (c) => Girl.pose(c, { t: k * 0.09, ...(k < 5 ? B.lead(k / 5) : B.pull((k - 5) / 2)), shawl: true })); }
        if (i === 14) { at(420, 800, 2.2, (c) => Keeper.head(c, { t: 0.4, look: [1, 0] })); at(1180, 800, 2.2, (c) => Girl.head(c, { t: 0.4, look: [1, 0] })); }
        if (i === 8) [{ look: [1, 0], mouth: 'smile' }, { look: [1.6, 0.4], mouth: 'pant', brow: -3 }, { look: [2, 0], mouth: 'o', wide: 1, brow: -5, knit: -1 }, { look: [0.6, 0.6], knit: 1, brow: 3 }, { blink: 1 }, { keeperCap: true, mouth: 'smile', look: [1, -0.6] }, { turn: 0.7, look: [0, 0] }, { turn: 1.4, look: [1.4, 0] }].forEach((h, k) => at(200 + (k % 4) * 390, k < 4 ? 420 : 860, 1.15, (c) => Girl.head(c, { t: 0.4, ...h })));
    },
});
