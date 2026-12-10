// 001 · «The falling star» (0–6.5 s). Dusk over the roofs of the town, the small mint-green cloud
// alone in the pink sky. The film opens on it out of black.
// What moves: the frame fades in from black over the first half second; the camera drifts up and
// to the right very slowly, with a slight push in (towards where the star comes from); the mint
// cloud drifts right on its own (a layer: flooded from its colours, with a close outline round its
// grey rim); a small green-white light falls across the sky in a STRAIGHT line with a short tail
// (drawn in code over the plate), from the upper right down towards the roofs; the first few stars
// twinkle faintly.
(() => {
    const ID = '001', [T0] = Plate.TIMES[ID];
    // the first stars of the evening, where the still has them (the trace drops dots this small); they
    // twinkle a little, each at its own pace
    const STARS = [[1140, 228, 1], [402, 330, 0.8], [55, 174, 0.9], [1313, 161, 0.6], [40, 122, 0.5]];
    function stars(g, t) {
        g.save(); g.globalCompositeOperation = 'screen';
        STARS.forEach(([x, y, a], i) => {
            const k = a * (0.8 + 0.2 * Math.sin(Plate.twos(t) * (2.1 + i * 0.7) + i * 1.9));
            const r = g.createRadialGradient(x, y, 0, x, y, 3.2);
            r.addColorStop(0, `rgba(255,252,245,${k})`); r.addColorStop(0.4, `rgba(255,248,238,${0.8 * k})`); r.addColorStop(1, 'rgba(255,240,230,0)');
            g.fillStyle = r; g.beginPath(); g.arc(x, y, 3.2, 0, Math.PI * 2); g.fill();
        });
        g.restore();
    }
    // the star's straight path, in the still's pixels, and when it crosses (it dies out above the big pink cloud)
    const A = [1210, 150], B = [610, 490], S0 = T0 + 1.6, S1 = T0 + 4.4;
    function star(g, t) {
        const u = (t - S0) / (S1 - S0);
        if (u <= 0 || u >= 1) return;
        const e = u * (0.85 + 0.15 * u); // it gathers a little speed as it falls
        const x = Plate.lerp(A[0], B[0], e), y = Plate.lerp(A[1], B[1], e);
        const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
        const fade = Plate.clamp(u / 0.12) * Plate.clamp((1 - u) / 0.22);
        const tail = 150 * Plate.clamp(u / 0.2);
        g.save();
        g.globalCompositeOperation = 'screen';
        // the tail: a tapering streak behind the head, along the same straight line
        const tg = g.createLinearGradient(x, y, x - ux * tail, y - uy * tail);
        tg.addColorStop(0, `rgba(205,255,225,${0.85 * fade})`);
        tg.addColorStop(1, 'rgba(120,230,170,0)');
        g.strokeStyle = tg; g.lineCap = 'round';
        for (const [w, a] of [[7, 0.35], [3, 1]]) {
            g.globalAlpha = a; g.lineWidth = w;
            g.beginPath(); g.moveTo(x, y); g.lineTo(x - ux * tail, y - uy * tail); g.stroke();
        }
        g.globalAlpha = 1;
        // the head: a green glow round a white core
        const hg = g.createRadialGradient(x, y, 0, x, y, 22);
        hg.addColorStop(0, `rgba(240,255,245,${fade})`);
        hg.addColorStop(0.18, `rgba(190,255,215,${0.9 * fade})`);
        hg.addColorStop(0.5, `rgba(110,230,160,${0.3 * fade})`);
        hg.addColorStop(1, 'rgba(80,200,140,0)');
        g.fillStyle = hg; g.beginPath(); g.arc(x, y, 22, 0, Math.PI * 2); g.fill();
        g.restore();
    }
    Plate.shot(ID, {
        zmax: 1.05,
        draw(g, t, u) {
            const e = Plate.ease(u), mint = { x: 16 * u };
            Plate.cam(g, { z: Plate.lerp(1.0, 1.045, e), cx: Plate.lerp(724, 760, e), cy: Plate.lerp(543, 520, e) }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.layer(g, ID, 'mint', mint);
                Plate.px(g, ID, () => { stars(g, t); star(g, t); });
            });
            const k = 1 - Plate.ease((t - T0) / 0.5); // out of black
            if (k > 0) { g.fillStyle = `rgba(0,0,0,${k})`; g.fillRect(0, 0, Plate.W, Plate.H); }
        },
    });
})();
