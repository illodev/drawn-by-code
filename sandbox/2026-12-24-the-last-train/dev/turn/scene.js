// Dev sheet: the keeper looking back over her shoulder (top) and carrying the lamp at a walk and at a run (bottom).
const DU = 'sandbox/2026-12-24-the-last-train/';
Motion.scene({
    fps: 24, duration: 1, logical: [1600, 900], uses: ['styles/painted-light/paint.js', DU + 'film/time.js', DU + 'figure.js', DU + 'wood.js', DU + 'train.js', DU + 'keeper.js', DU + 'keeper-pose.js'], fonts: [],
    draw(g, t, env) {
        PaintedLight.res = env.k; g.fillStyle = '#2c6fa3'; g.fillRect(0, 0, 1600, 900); const A = Keeper.act, lamp = (c) => Lamp.draw(c, 1);
        const put = (x, y, k, p) => { g.save(); g.translate(x, y); g.scale(k, k); Keeper.pose(g, p, 'lit'); g.restore(); };
        [-14, -50, -84, -110].forEach((turnX, i) => { const p = A.stand(); p.head = { ...p.head, turn: -1, turnX, look: [1, 0] }; put(200 + i * 400, 620, 0.42, p); });
        [0, 0.25, 0.5].forEach((ph, i) => put(130 + i * 250, 890, 0.22, A.walk(ph, { lamp }))); [0, 0.25, 0.5].forEach((ph, i) => put(900 + i * 250, 890, 0.22, A.run(ph, { lamp })));
    },
});
