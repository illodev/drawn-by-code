// Hand check sheet (skill hands): every grip of the film on its prop, large. t = 0 all.
const DH = 'sandbox/2026-12-24-the-last-train/';
Motion.scene({
    fps: 24, duration: 4, logical: [1600, 900], uses: ['styles/painted-light/paint.js', DH + 'figure.js', DH + 'wood.js', DH + 'train.js', DH + 'keeper.js', DH + 'keeper-pose.js'], fonts: [], shots: [[0, 4, 'hands']],
    setup(env) { PaintedLight.res = env.k; return {}; },
    draw(g, t) {
        const G = g.createLinearGradient(0, 0, 0, 900); G.addColorStop(0, '#174570'); G.addColorStop(1, '#2c77a8'); g.fillStyle = G; g.fillRect(0, 0, 1600, 900);
        const lamp = (c) => { c.save(); c.rotate(0.04); Lamp.draw(c, 1); c.restore(); }, A = Keeper.act;
        const L = [['walk: lamp', A.walk(0.02, { lamp }), 'far'], ['walk: collar', A.walk(0.02, { lamp }), 'near'], ['run', A.run(0.05, { lamp }), 'far'], ['dig', A.dig(0.3), 'near'], ['knock', A.knock(1, { lamp }), 'near'], ['light', A.light(1, { lamp }), 'far'], ['spoon', A.eat(1), 'near'], ['table', A.eat(1), 'far']];
        const off = document.createElement('canvas').getContext('2d');
        L.forEach(([n, p, w], i) => { const x = (i % 4) * 400, y = (i >> 2) * 450, m = Keeper.pose(off, { t: 0.4, ...p }, 'flat')[w], s = i > 5 ? 2.1 : 1.7, ox = i === 6 ? 90 : 0; g.save(); g.beginPath(); g.rect(x, y, 397, 447); g.clip(); g.translate(x + 200 + ox - m[0] * s, y + 200 - m[1] * s); g.scale(s, s); Keeper.pose(g, { t: 0.4, ...p }, 'lit'); g.restore(); });
    },
});
