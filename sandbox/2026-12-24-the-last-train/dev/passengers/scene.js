// Dev sheet of the passengers. 0 s: the row, lit · 1 s: the row, one grey · 2.0–2.9 s: line | flat | lit of the person
// 10 × the decimal · 3 + i: the head of person i at 2.5 (hat | none, lit from below) · 11 + i: the poses of the film for person i ·
// 20: B3, behind the window (20.x: u of the wipe) · 21: D4, the walk · 22: E2, the table (22.1 eating, 22.3 whole) · 23: the hands,
// large · 24: moods of the heads · 25: handDown, wipe, pair · 26: ms per figure (console) · 27: a turn of the walk, drawing by drawing
const DPA = 'sandbox/2026-12-24-the-last-train/';
Motion.scene({
    fps: 24, duration: 40, logical: [1600, 900], uses: ['styles/painted-light/paint.js', DPA + 'figure.js', DPA + 'wood.js', DPA + 'train.js', DPA + 'keeper.js', DPA + 'keeper-pose.js', DPA + 'cast/passengers.js'], fonts: [], shots: [[0, 40, 'passengers']],
    setup(env) { PaintedLight.res = env.k; return {}; },
    draw(g, t) {
        const A = Figure.act, N = Passengers, ids = N.ids, bg = (a, b) => { const G = g.createLinearGradient(0, 0, 0, 900); G.addColorStop(0, a); G.addColorStop(1, b); g.fillStyle = G; g.fillRect(0, 0, 1600, 900); };
        const at = (x, y, s, fn, flip) => { g.save(); g.translate(x, y); g.scale(flip ? -s : s, s); fn(g); g.restore(); };
        const EX = { violinist: { case: true }, sailor: { bag: true }, merchant: { suitcase: true, head: { brow: 5, look: [1, 0.5] } }, child: { horse: true }, couple1: { stick: true } };
        const pose = (id, p) => ({ t: 0.4, ...p, ...(EX[id] ?? {}), head: { ...p.head, ...(EX[id]?.head ?? {}) } });
        const T0 = performance.now(), k = Math.floor(t + 1e-6), i = Math.round((t - k) * 10);
        bg('#174570', '#2c77a8');
        if (k === 0 || k === 1) {
            if (k === 1) { g.fillStyle = '#c4c8c4'; g.fillRect(0, 0, 1600, 900); }
            const X = [104, 278, 532, 738, 872, 1082, 1312, 1492];
            const row = (c) => { ids.forEach((id, j) => { c.save(); c.translate(X[j], 720); c.scale(0.4, 0.4); N[id].pose(c, pose(id, A.stand()), k ? 'flat' : 'lit'); c.restore(); }); };
            if (k) { const o = document.createElement('canvas'); o.width = g.canvas.width; o.height = g.canvas.height; const c = o.getContext('2d'); c.setTransform(g.getTransform()); row(c); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#3c4044'; c.fillRect(0, 0, o.width, o.height); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(o, 0, 0); g.restore(); } else row(g);
        } else if (k === 2) {
            const id = ids[i]; if (!id) return; g.fillStyle = '#b6b797'; g.fillRect(0, 0, 533, 900); g.fillStyle = '#808080'; g.fillRect(533, 0, 533, 900);
            ['line', 'flat', 'lit'].forEach((m, j) => at(240 + j * 533, 860, 0.62, (c) => N[id].pose(c, pose(id, A.stand()), m)));
        } else if (k >= 3 && k <= 10) {
            const id = ids[k - 3], S = N[id].D.headS * 2.5 / N[id].D.headS, L = Figure.light({ to: [1, -0.25], w: 1 }), m = i === 1 ? 'line' : 'lit';
            at(390, 760, S, (c) => N.heads[id](c, { t: 0.4, look: [1, 0], L, ...(EX[id]?.head ?? {}) }, m));
            const G = g.createLinearGradient(800, 0, 1600, 0); G.addColorStop(0, '#2a1006'); G.addColorStop(1, '#4a2410'); g.fillStyle = G; g.fillRect(800, 0, 800, 900);
            at(1180, 760, S, (c) => N.heads[id](c, { t: 0.4, look: [2, 2], hat: false, mouth: 'smile', L: Figure.light({ to: [0.6, 0.75], w: 1, cool: 0 }) }, m));
        } else if (k >= 11 && k <= 18) {
            const id = ids[k - 11], P0 = [A.stroll(0.05), A.stroll(0.3), A.run(0.05), A.light(1), A.shovel(0.35), A.dig(0.3), A.sit(), A.knock(1), A.walk(0.27), A.stand()];
            P0.forEach((p, j) => at(150 + (j % 5) * 310, j < 5 ? 440 : 880, 0.32, (c) => N[id].pose(c, j === 0 || j === 1 || j === 9 ? pose(id, p) : { t: 0.4, ...p })));
        } else if (k === 20) { // B3
            bg('#1a0c06', '#1a0c06'); const L = Figure.light({ to: [-0.5, -0.85], w: 1.1, cool: 0.5, from: [1, 0.1] }), gl = (x) => { PaintedLight.glow(g, x, 180, 700, '#e08a30', 0.8); };
            gl(400); gl(1200); const b = (id, x, y, s, p, fl) => at(x, y, s, (c) => N[id].pose(c, { t: 0.4, ...p, L: fl ? Figure.flip(L) : L }), fl);
            b('couple1', 120, 1520, 1.2, A.stand()); b('violinist', 760, 1700, 1.15, { ...A.stand(), case: true }, true); b('couple2', 330, 1290, 1.25, A.stand()); b('merchant', 1500, 1440, 1.1, { ...A.stand(), head: { brow: 4, look: [2, 1] } }, true);
            b('child', 960, 1330, 1.3, N.wipe(i / 10));
        } else if (k === 21) { // D4
            const L = Figure.light({ to: [0.75, 0.25], w: 1, cool: 0.8 }), up = { look: [2, -3], brow: -3 };
            ['conductor', 'nurse', 'child', 'merchant', 'violinist', 'sailor'].forEach((id, j) => at([1500, 1010, 1130, 760, 560, 330][j], 860, 0.42, (c) => N[id].pose(c, { ...pose(id, A.stroll(i / 10 + j * 0.23)), L, head: { ...up, mouth: ['shut', 'smile', 'o', 'smile', 'o', 'smile'][j] } }), true));
            at(1290, 860, 0.42, (c) => N.pair(c, i / 10, { t: 0.4, L, head1: up, head2: { look: [0, -3], mouth: 'smile' } }), true);
        } else if (k === 22) { // E2
            bg('#1c0a04', '#3a1a08'); const L = Figure.light({ to: [0.5, 0.8], w: 1.05, cool: 0 });
            ids.forEach((id, j) => at((i > 2 ? 200 + (j % 4) * 390 : 120 + j * 195), i > 2 ? 440 + (j >> 2) * 440 : 820, i > 2 ? 0.55 : 0.62, (c) => { c.beginPath(); if (i < 3) { c.rect(-400, -1500, 800, 1100); c.clip(); } N[id].pose(c, { ...(i % 2 ? A.eat([0, 1, 0.5, 1, 0.2, 1, 0.8, 1][j], {}) : A.sit()), t: 0.4, L, head: { hat: false, scarf: id === 'child' ? false : undefined, look: [2, 1], mouth: i % 2 ? (j % 2 ? 'o' : 'shut') : j % 2 ? 'smile' : 'shut' } }); }, false));
        } else if (k === 23) {
            const L = Figure.light({ to: [1, -0.25], w: 1 }), off = document.createElement('canvas').getContext('2d'), H = [['violinist', { ...A.stand(), case: true }, 'near'], ['violinist', { ...A.stand(), case: true }, 'far'], ['sailor', { ...A.stand(), bag: true }, 'near'], ['merchant', { ...A.stand(), suitcase: true }, 'near'], ['child', { ...A.stand(), horse: true }, 'near'], ['child', N.wipe(1), 'near'], ['couple1', { ...A.stand(), stick: true }, 'far'], ['conductor', N.handDown(1), 'far']];
            H.forEach(([id, p, w], j) => { const x = (j % 4) * 400, y = (j >> 2) * 450, m = N[id].pose(off, { t: 0.4, ...p }, 'flat')[w], s = 1.5; g.save(); g.beginPath(); g.rect(x, y, 397, 447); g.clip(); at(x + 200 - m[0] * s, y + 210 - m[1] * s, s, (c) => N[id].pose(c, { t: 0.4, ...p, L })); g.restore(); });
        } else if (k === 24) {
            const L = Figure.light({ to: [1, -0.2], w: 0.9 }), M = [{ mouth: 'shut' }, { mouth: 'smile' }, { mouth: 'o', brow: -5, look: [2, -5] }, { mouth: 'pant', blink: 0.5 }, { blink: 1 }];
            ids.forEach((id, j) => M.forEach((m, n) => at(90 + j * 195, 178 + n * 178, 0.62, (c) => N.heads[id](c, { t: 0.4, look: [1, 0], L, ...m }, 'lit'))));
        } else if (k === 25) { // the poses of their own, whole
            const L = Figure.light({ to: [1, -0.2], w: 0.95 });
            [0, 0.5, 1].forEach((u, j) => at(110 + j * 250, 440, 0.36, (c) => N.conductor.pose(c, { t: 0.4, L, ...N.handDown(u) })));
            [0.1, 0.4, 0.75, 1].forEach((u, j) => at(880 + j * 200, 440, 0.5, (c) => N.child.pose(c, { t: 0.4, L, ...N.wipe(u) })));
            [0, 0.25, 0.5, 0.75].forEach((u, j) => at(150 + j * 300, 880, 0.36, (c) => N.pair(c, u, { t: 0.4, L }))); at(1400, 880, 0.36, (c) => N.pair(c, 0, { t: 0.4, L, stand: true, stick: false }));
        } else if (k === 27) { // a turn of the easy walk in twelve drawings, the two narrowest coats: nothing may jump
            ['violinist', 'nurse'].forEach((id, r) => { for (let j = 0; j < 12; j++) at(66 + j * 132, 430 + r * 430, 0.29, (c) => N[id].pose(c, pose(id, A.stroll(j / 12)))); });
        } else if (k === 26) { // what each costs, drawn 6 times warm: the size of D4 and the size of B3
            const L = Figure.light({ to: [1, -0.2], w: 0.95 }), cost = (s, fn) => { const go = () => at(800, 880, s, fn); go(); g.getImageData(0, 0, 1, 1); const a = performance.now(); for (let n = 0; n < 6; n++) go(); g.getImageData(0, 0, 1, 1); return ((performance.now() - a) / 6).toFixed(0); };
            console.log('keeper 0.36:', cost(0.36, (c) => Keeper.pose(c, { ...A.stroll(0.2), t: 0.4, L })), '1.2:', cost(1.2, (c) => Keeper.pose(c, { ...A.stand(), t: 0.4, L })));
            for (const id of ids) console.log(id, 's', N[id].D.s, '| 0.36:', cost(0.36, (c) => N[id].pose(c, { ...pose(id, A.stroll(0.2)), L })), 'ms | 1.2:', cost(1.2, (c) => N[id].pose(c, { ...pose(id, A.stand()), L })), 'ms');
        }
        g.getImageData(0, 0, 1, 1); console.log('t', t.toFixed(2), Math.round(performance.now() - T0) + ' ms');
    },
});
