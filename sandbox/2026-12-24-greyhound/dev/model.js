// The drawings alone, lit as grey clay (t = 0..6) and as normals (t = 7..13): for checking anatomy.
Motion.scene({
    fps: 24, duration: 14, logical: [1600, 900], uses: ['sandbox/2026-12-24-greyhound/galga.js'],
    draw(g, t, env) {
        g.fillStyle = '#6d7680'; g.fillRect(0, 0, 1600, 900);
        const list = [['flight', 3.7, 0, 60, { jacket: 1 }], ['carry', 3.7, 40, 10, {}], ['lying', 3.8, 40, 80, {}], ['pupAsleep', 7, 250, 100, {}], ['pupCarried', 7, 760, 120, {}], ['reach', 3.7, 0, 0, { jacket: 1 }], ['strike', 3.7, 0, 30, { jacket: 1 }]];
        const [n, k, x, y, o] = list[Math.floor(t) % 7], b = Galga.build(n, k * env.k, o), L = [-0.45, -0.72, 0.53];
        const c = Galga.paint(b, (i) => {
            if (t >= 7) return [128 + 127 * b.NX[i], 128 + 127 * b.NY[i], 255 * b.NZ[i]];
            const l = Math.max(0, b.NX[i] * L[0] + b.NY[i] * L[1] + b.NZ[i] * L[2]), v = (0.16 + 0.84 * l) * (1 - 0.5 * b.AO[i]) * (1 - 0.35 * b.FAR[i]);
            const m = [1 - 0.25 * b.CAP[i], 1 - 0.5 * b.CAP[i], 1 - 0.7 * b.CAP[i]], j = b.JAC[i];
            return m.map((q, c) => 245 * v * (q + ((b.NUM[i] ? 1 : [0.85, 0.1, 0.12][c]) - q) * j));
        });
        g.translate(x, y); g.scale(k, k); Galga.put(g, b, c);
        const path = (p) => { g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); };
        for (const F of b.d.pupFace ? [Galga.features(b), Galga.features(b, 'pup')] : [Galga.features(b)]) {
        if (F.innerMouth && !b.d.pupFace) { g.fillStyle = '#4a1418'; g.beginPath(); Galga.closed(g, F.innerMouth); g.fill(); g.fillStyle = '#d0707a'; g.beginPath(); Galga.closed(g, F.tongue); g.fill(); }
        g.fillStyle = '#1b1210'; g.beginPath(); Galga.closed(g, F.nose); g.fill(); g.beginPath(); Galga.closed(g, F.eye); g.fill();
        if (F.open > 0.05) { g.save(); g.clip(); g.fillStyle = '#7a4416'; g.beginPath(); g.arc(...F.iris.c, F.iris.r, 0, 7); g.fill(); g.fillStyle = '#0c0705'; g.beginPath(); g.arc(...F.iris.c, F.iris.r * 0.55, 0, 7); g.fill(); g.restore(); g.fillStyle = '#fff'; g.beginPath(); g.arc(...F.glint.c, F.glint.r, 0, 7); g.fill(); g.fillStyle = '#1b1210'; }
        g.strokeStyle = '#2a1a14'; g.lineCap = 'round'; g.lineWidth = 0.7; for (const p of [F.mouth, F.lidLine, F.cheek]) { path(p); g.stroke(); }
        for (const q of F.feet) { g.globalAlpha = q.far ? 0.5 : 1; g.lineWidth = 0.5; for (const p of q.toes) { path(p); g.stroke(); } for (const p of q.nails) { path(p); g.fill(); } } g.globalAlpha = 1; }
        if (o.jacket) { const M = Galga.muzzle(b); g.strokeStyle = '#111'; g.lineWidth = 1.1; for (const p of [...M.hoops, ...M.bars, M.nose, M.strap, M.throat]) { path(p); g.stroke(); } }
    },
});
