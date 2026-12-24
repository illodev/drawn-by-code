// Every arm followed from the shoulder to the fingers, every neck in the middle of its collar: one neighbour in every pose, large.
// t = i + 0.j: person i of Neighbours.ids · j 0: stand, whole and large · 1: stroll, run, walk, light · 2: shovel ×2, dig, knock · 3: sit, eating ×2, crank · 4: heads turned back, both ways
const DCP = 'sandbox/2026-12-24-the-last-train/';
Motion.scene({
    fps: 24, duration: 8, logical: [1600, 900], fonts: [], shots: [[0, 8, 'castposes']],
    uses: ['styles/painted-light/paint.js', ...['film/time.js', 'figure.js', 'wood.js', 'train.js', 'keeper.js', 'keeper-pose.js', 'cast/neighbours.js', 'set/village.js'].map((f) => DCP + f)],
    setup(env) { PaintedLight.res = env.k; return {}; },
    draw(g, t) {
        const G = g.createLinearGradient(0, 0, 0, 900); G.addColorStop(0, '#174570'); G.addColorStop(1, '#2c77a8'); g.fillStyle = G; g.fillRect(0, 0, 1600, 900);
        const i = Math.floor(t + 1e-6), j = Math.round((t - i) * 10), N = Neighbours[Neighbours.ids[i]], A = Figure.act, s = N.D.s, lamp = (c) => { c.save(); c.scale(1.5, 1.5); Tin.draw(c, 1, 1); c.restore(); }, L = Figure.light({ to: [1, -0.15], w: 0.95 });
        const at = (x, y, k, p) => { g.save(); g.translate(x, y); g.scale(k, k); N.pose(g, { t: 0.4, L, ...p }); g.restore(); };
        if (j === 0) { at(330, 870, 0.58, A.stand()); g.save(); g.beginPath(); g.rect(700, 0, 900, 900); g.clip(); at(1080, 180 + 1000 * s * 1.12, 1.1, A.stand()); g.restore(); return; }
        const P = [[A.stroll(0.1, { lamp }), A.run(0.05, { lamp }), A.walk(0.27, { lamp }), A.light(1, { lamp })], [A.shovel(0.35), A.shovel(0.72), A.dig(0.3), A.knock(1)], [A.sit(), A.eat(0.1), A.eat(1), A.crank(0.6)], [{ ...A.stand(), head: { turn: -1 } }, { ...A.light(0.6, { lamp }), head: { turn: -1, rot: 0.1 } }, { ...A.stand(), head: { rot: -0.3 } }, { ...A.stand(), head: { rot: 0.2 } }]][j - 1], z = 0.7 / Math.max(0.9, s);
        P.forEach((p, k) => { g.save(); g.beginPath(); g.rect(k * 400, 0, 398, 900); g.clip(); const low = (p.lower ?? 'stand') !== 'stand'; at(k * 400 + (low ? 130 : 185), low ? 780 : 880, low ? z * 1.05 : z, { ...p, head: { ...p.head, hat: p.head?.cap === false ? false : undefined } }); g.restore(); });
    },
});
