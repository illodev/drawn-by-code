// Cast check, large: t = i shows person i standing (neighbours 0–7, passengers 8–15), whole at the left, the upper body at the right.
const DK = 'sandbox/2026-12-24-the-last-train/';
Motion.scene({
    fps: 24, duration: 17, logical: [1600, 900], fonts: [], shots: [[0, 17, 'castcheck']],
    uses: ['styles/painted-light/paint.js', DK + 'film/time.js', DK + 'figure.js', DK + 'wood.js', DK + 'train.js', DK + 'keeper.js', DK + 'keeper-pose.js', DK + 'cast/neighbours.js', DK + 'cast/passengers.js'],
    setup(env) { PaintedLight.res = env.k; return {}; },
    draw(g, t) {
        const G = g.createLinearGradient(0, 0, 0, 900); G.addColorStop(0, '#174570'); G.addColorStop(1, '#2c77a8'); g.fillStyle = G; g.fillRect(0, 0, 1600, 900);
        const L = ['baker', 'postman', 'smith', 'grandfather', 'teacher', 'woodcutter', 'mother', 'boy'].map((k) => [Neighbours[k], {}]).concat([['conductor', {}], ['violinist', { case: true }], ['sailor', { bag: true }], ['couple1', { stick: true }], ['couple2', {}], ['merchant', { suitcase: true }], ['nurse', {}], ['child', { horse: true }]].map(([k, o]) => [Passengers[k], o]));
        const [N, o] = L[Math.floor(t + 1e-6)], p = () => ({ t: 0.4, ...Figure.act.stand(), ...o }), s = N.D?.s ?? 1;
        g.save(); g.translate(330, 870); g.scale(0.58, 0.58); N.pose(g, p(), 'lit'); g.restore();
        g.save(); g.beginPath(); g.rect(700, 0, 900, 900); g.clip(); g.translate(1080, 180 + 1000 * s * 1.12); g.scale(1.1, 1.1); N.pose(g, p(), 'lit'); g.restore();
    },
});
