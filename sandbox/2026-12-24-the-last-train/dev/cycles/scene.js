// The keeper's cycles as strips of drawings: every row one action, eight drawings, feet on one line.
const DC = 'sandbox/2026-12-24-the-last-train/';
Motion.scene({
    fps: 24, duration: 3, logical: [1600, 900], uses: ['styles/painted-light/paint.js', DC + 'figure.js', DC + 'wood.js', DC + 'train.js', DC + 'keeper.js', DC + 'keeper-pose.js'], fonts: [], shots: [[0, 3, 'cycles']],
    setup(env) { PaintedLight.res = env.k; return {}; },
    draw(g, t) {
        const G = g.createLinearGradient(0, 0, 0, 900); G.addColorStop(0, '#174570'); G.addColorStop(1, '#2c77a8'); g.fillStyle = G; g.fillRect(0, 0, 1600, 900);
        const lamp = (c) => { c.save(); c.rotate(0.04); Lamp.draw(c, 1); c.restore(); }, A = Keeper.act;
        const rows = [[(k) => A.walk(k / 8, { lamp }), (k) => A.run(k / 8, { lamp })], [(k) => A.dig(k / 8), (k) => A.shovel(k / 8)], [(k) => A.knock(k / 7, { lamp }), (k) => A.crank(k / 8 * 6.283)]][Math.floor(t)];
        rows.forEach((fn, r) => { const y = 440 + r * 440; g.fillStyle = '#ffffff44'; g.fillRect(0, y, 1600, 1); for (let k = 0; k < 8; k++) { g.save(); g.translate(90 + k * 195, y); g.scale(0.32, 0.32); Keeper.pose(g, { t: k / 12, ...fn(k) }, 'lit'); g.restore(); } });
    },
});
