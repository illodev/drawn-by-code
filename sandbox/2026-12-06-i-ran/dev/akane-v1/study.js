// i-ran · dev · a study for the turn: the 3D figure (reading pose) turned in steps at the
// 'akane' camera, fitted where the close-up stands, to see where the box and the hands show.
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    const camOf = (c) => { const f = (x, y, z) => { const p = c.P({ x, y, z }); return [p.x, p.y, p.s]; }; f.eye = c.eye; f.fwd = c.fwd; return f; };
    const L = (col) => (Array.isArray(col) ? col : CelPaint.C(col));
    const AK = [0.95, 4.15];
    Motion.scene({
        fps: 24, duration: 10, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/akane.js', DIR + 'sets/konbini.js', DIR + 'cast/akanefig.js'],
        draw(g, t, env) {
            Cel.begin(g, env);
            g.fillStyle = '#d6dccd'; g.fillRect(0, 0, 1440, 1080);
            const k = Math.floor(t);
            if (k >= 8) {
                const c = Konbini.cam('stop');
                Konbini.back(g, env, 'stop', 116, { stopped: true, flick: 0 });
                AkaneFig.draw(g, camOf(c), AK[0], AK[1], L, { view: 'stop', t: 116 + (t - 8) });
                Konbini.fore(g, env, 'stop', 116, { stopped: true });
                return;
            }
            if (k === 7) { Akane.close(g, 880, 415, 1.75, { open: 0.52, look: [1.5, 5], hold: 'box' }); return; }
            const psi = -k * 20 * Math.PI / 180;
            AkaneFig.draw(g, camOf(Konbini.cam('akane')), AK[0], AK[1], L, { view: 'akane', t: 105.5, turn: 0.3, psi });
            g.fillStyle = '#000'; g.font = '40px sans-serif'; g.fillText('psi ' + (-k * 20), 40, 60);
        },
    });
})();
