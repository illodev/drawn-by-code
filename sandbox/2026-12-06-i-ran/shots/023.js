// 023 · «The level crossing · 1» (80.88–82.92 s). Night; the barrier is down, Riku waits on the far
// side of the tracks, small, under the street lamp's alley.
// What moves: the camera pushes in slowly towards him (4 %); the crossing's red lamps blink in turn
// (each post has two lamps side by side: the still's lit one goes dark and its neighbour lights,
// every half second). The lamps are drawn in code over the still's housings. He stays in the
// background (a far figure that does not move).
(() => {
    const ID = '023', [T0] = Plate.TIMES[ID];
    // the lamps, read under a grid: [lit x, y, r, dark neighbour x]
    const LAMPS = [
        [70, 462, 14, 130],   // left post
        [982, 462, 14, 1042], // far right post
        [1238, 617, 25, 1340], // near post
    ];
    const HOUSING = 'rgb(38,30,34)';
    function glow(g, x, y, r, a) {
        g.save();
        g.globalCompositeOperation = 'screen';
        const h = g.createRadialGradient(x, y, r * 0.9, x, y, r * 3.8);
        h.addColorStop(0, `rgba(240,60,60,${0.9 * a})`);
        h.addColorStop(0.35, `rgba(200,45,50,${0.45 * a})`);
        h.addColorStop(1, 'rgba(235,60,55,0)');
        g.fillStyle = h; g.beginPath(); g.arc(x, y, r * 3.8, 0, Math.PI * 2); g.fill();
        g.restore();
        g.fillStyle = 'rgb(246,150,120)';
        g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
        g.fillStyle = 'rgba(255,205,175,0.7)';
        g.beginPath(); g.arc(x - r * 0.15, y - r * 0.15, r * 0.55, 0, Math.PI * 2); g.fill();
    }
    function dark(g, x, y, r) {
        // the still's lamp switched off: its glass dark red, its halo dimmed
        g.save();
        g.globalCompositeOperation = 'multiply';
        const h = g.createRadialGradient(x, y, r, x, y, r * 3.6);
        h.addColorStop(0, 'rgba(80,190,205,1)');
        h.addColorStop(0.5, 'rgba(150,215,225,1)');
        h.addColorStop(1, 'rgba(255,255,255,1)');
        g.fillStyle = h; g.beginPath(); g.arc(x, y, r * 3.6, 0, Math.PI * 2); g.fill();
        g.restore();
        g.fillStyle = HOUSING;
        g.beginPath(); g.arc(x, y, r + 1.5, 0, Math.PI * 2); g.fill();
        g.fillStyle = 'rgb(84,34,36)';
        g.beginPath(); g.arc(x, y, r * 0.9, 0, Math.PI * 2); g.fill();
    }
    Plate.shot(ID, {
        zmax: 1.05,
        draw(g, t, u) {
            const phase = Math.floor((t - T0) / 0.5) % 2;
            Plate.cam(g, { z: Plate.lerp(1.0, 1.04, Plate.ease(u)), cx: 640, cy: 560 }, () => {
                Plate.all(g, ID);
                if (phase === 1) Plate.px(g, ID, () => {
                    for (const [x, y, r, x2] of LAMPS) { dark(g, x, y, r); glow(g, x2, y, r, 1); }
                });
            });
        },
    });
})();
