// 079 · «First light · 1». Dawn over the riverside field, the two tiny on it; the pink cloud
// comes back into the empty sky. What moves: the cloud drifts in from the left and settles where
// the still has it (eased, on ones), its glow breathing; the camera tilts up a little towards it.
(() => {
    const ID = '079', [T0] = Plate.TIMES[ID];
    // where the cloud is in the still: the background behind it is painted in a little lighter than the
    // sky round it, so as the cloud drifts in, that place takes the plate's own sky from either side of it
    const HOLE = [[600, 150], [620, 125], [640, 95], [690, 78], [740, 55], [780, 45], [820, 58], [860, 75], [880, 100], [882, 135], [900, 150], [898, 185],
        [885, 205], [880, 232], [860, 250], [820, 262], [790, 292], [725, 300], [650, 290], [615, 272], [598, 250], [605, 225], [588, 205], [585, 170]];
    Plate.shot(ID, {
        zmax: 1.06,
        draw(g, t, u) {
            const e = Plate.ease(u), drift = 1 - (1 - Plate.clamp(u * 1.1)) ** 2;
            Plate.cam(g, { z: 1.04, cx: 724, cy: Plate.lerp(560, 500, e) }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.px(g, ID, () => {
                    const sk = g.createLinearGradient(0, 30, 0, 320);
                    for (const y of [30, 120, 210, 320]) {
                        const a = Plate.colour(ID, 'bg', 540, y).match(/\d+/g).map(Number), b = Plate.colour(ID, 'bg', 950, y).match(/\d+/g).map(Number);
                        sk.addColorStop((y - 30) / 290, `rgb(${a.map((v, i) => Math.round((v + b[i]) / 2)).join(',')})`);
                    }
                    g.save(); g.fillStyle = sk; g.filter = 'blur(6px)'; g.beginPath();
                    HOLE.forEach(([x, y], i) => { const X = 742 + (x - 742) * 1.1, Y = 172 + (y - 172) * 1.1; i ? g.lineTo(X, Y) : g.moveTo(X, Y); });
                    g.closePath(); g.fill(); g.restore();
                });
                const o = { x: -110 * (1 - drift), y: -6 * (1 - drift), s: Plate.lerp(0.95, 1, drift), at: [742, 170] };
                Plate.layer(g, ID, 'cloud', o);
                Plate.on(g, ID, 'cloud', o, () => {
                    const a = 0.10 + 0.05 * Math.sin((t - T0) * 3.1);
                    const r = g.createRadialGradient(745, 200, 10, 745, 200, 150);
                    r.addColorStop(0, `rgba(255,200,150,${a})`); r.addColorStop(1, 'rgba(255,190,150,0)');
                    g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = r; g.fillRect(595, 50, 300, 300); g.restore();
                });
            });
        },
    });
})();
