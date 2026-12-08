// TEMPORARY (neck check, to be deleted): akanefig's 3D figure close on the neck and collar.
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    const camOf = (c) => { const f = (x, y, z) => { const p = c.pt([x, y, z]); return [p[0], p[1], c.scaleAt([x, y, z])]; }; f.eye = c.eye; f.fwd = c.fwd; return f; };
    const plain = () => (col) => (Array.isArray(col) ? col : CelPaint.C(col));
    const P = [
        { psi: Math.PI, bow: 0, ey: 1.35 }, { psi: Math.PI + 0.9, bow: 0.4, ey: 1.45 }, { psi: Math.PI - 1.2, bow: 0.4, ey: 1.35 }, { psi: Math.PI - 0.7, bow: 0.6, ey: 1.7 },
    ];
    Motion.scene({
        fps: 24, duration: 4, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js', DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/akane.js', DIR + 'cast/walkman.js', DIR + 'cast/akanefig.js'],
        draw(g, t, env) {
            Cel.begin(g, env);
            const p = P[Math.min(3, Math.floor(t))], d = 6, S = 2600;
            const c = CelPaint.camera({ eye: [0, p.ey, d], target: [0, 1.3, 0], f: S * d, cx: 720, cy: 540 });
            g.fillStyle = '#d6dccd'; g.fillRect(0, 0, 1440, 1080);
            AkaneFig.draw(g, camOf(c), 0, 0, plain(), { view: 'over', t: 100, psi: p.psi, bow: p.bow });
        },
    });
})();
