// Dev sheet of the keeper's poses. 0 s: eight poses, lit · 1 s: line and flat · 2+ s: one pose, large (t = 2 + i).
const DP = 'sandbox/2026-12-24-the-last-train/';
Motion.scene({
    fps: 24, duration: 40, logical: [1600, 900], uses: ['styles/painted-light/paint.js', DP + 'figure.js', DP + 'wood.js', DP + 'train.js', DP + 'keeper.js', DP + 'keeper-pose.js'], fonts: [], shots: [[0, 40, 'poses']],
    setup(env) { PaintedLight.res = env.k; return {}; },
    draw(g, t) {
        const G = g.createLinearGradient(0, 0, 0, 900); G.addColorStop(0, '#174570'); G.addColorStop(1, '#2c77a8'); g.fillStyle = G; g.fillRect(0, 0, 1600, 900);
        const lamp = (c) => { c.save(); c.rotate(0.04); Lamp.draw(c, 1); c.restore(); }, A = Keeper.act;
        const L = [A.walk(0.02, { lamp }), A.walk(0.27, { lamp }), A.run(0.05, { lamp }), A.run(0.3, { lamp }), A.dig(0.3), A.knock(1, { lamp }), A.crank(0.6), A.eat(1), A.shovel(0.35), A.shovel(0.75), A.light(1, { lamp }), A.stroll(0.1, { lamp })].map((p) => ({ t: 0.4, ...p }));
        const box = (x, y, s, p, m) => { g.save(); g.translate(x, y); g.scale(s, s); Keeper.pose(g, p, m); g.restore(); };
        if (t < 2) L.forEach((p, i) => box(140 + (i % 6) * 262, i < 6 ? 430 : 880, 0.3, p, t < 1 ? 'lit' : i % 2 ? 'line' : 'flat'));
        else { const i = Math.floor(t - 2); if (L[i]) box(680, 880, 0.66, L[i], 'lit'); }
    },
});
