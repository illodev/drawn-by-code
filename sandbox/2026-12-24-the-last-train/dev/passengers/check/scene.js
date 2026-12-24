// Check of arms and noses. t = 10 × person + pose: whole (three palettes would be the same drawing). See POSES.
// t = 120: the embrace of the violin case, large, by night and by the fire; 121: the merchant's and the sailor's far side in four drawings of a walk
// t = 100 + i: the head of person i at 4 × (hat on, hat off; the light from the right, from below, from the left)
const DK = 'sandbox/2026-12-24-the-last-train/';
Motion.scene({
    fps: 24, duration: 200, logical: [1600, 900], fonts: [], shots: [[0, 200, 'check']],
    uses: ['styles/painted-light/paint.js', DK + 'film/time.js', DK + 'figure.js', DK + 'wood.js', DK + 'train.js', DK + 'keeper.js', DK + 'keeper-pose.js', DK + 'cast/neighbours.js', DK + 'cast/passengers.js'],
    setup(env) { PaintedLight.res = env.k; return {}; },
    draw(g, t) {
        const G = g.createLinearGradient(0, 0, 0, 900); G.addColorStop(0, '#174570'); G.addColorStop(1, '#2c77a8'); g.fillStyle = G; g.fillRect(0, 0, 1600, 900);
        const A = Figure.act, N = Passengers, ids = N.ids, OWN = { violinist: { case: true }, sailor: { bag: true }, couple1: { stick: true }, merchant: { suitcase: true }, child: { horse: true } }, k = Math.floor(t + 1e-6);
        const lamp = (c) => { c.save(); c.scale(0.95, 0.95); PaintedLight.glow(c, 0, 90, 120, '#ff9a3c', 0.6); PaintedLight.dot(c, 0, 90, 26, 34, 0, '#ffe0a0'); c.restore(); };
        if (k === 120) {
            [[0, 0.9, A.stand()], [1, 0, { ...A.sit(), waist: [-20, -632], neck: [26, -948], lower: 'stand', feet: [[-46, 0, 0], [80, 0, 0]] }]].forEach(([j, cool, p]) => { g.save(); g.beginPath(); g.rect(j * 800, 0, 796, 900); g.clip(); g.translate(j * 800 + 330, 1850); g.scale(1.75, 1.75); N.violinist.pose(g, { t: 0.4, ...p, case: true, L: Figure.light({ to: [1, -0.25], w: 0.9, cool }) }); g.restore(); });
        } else if (k === 121) {
            [0.05, 0.3, 0.55, 0.8].forEach((u, j) => ['merchant', 'sailor', 'child', 'violinist'].forEach((id, i) => { g.save(); g.translate(110 + j * 200 + (i % 2) * 800, i < 2 ? 440 : 885); g.scale(0.36, 0.36); N[id].pose(g, { t: 0.4, ...A.stroll(u), ...(OWN[id] ?? {}), L: Figure.light({ to: [1, -0.25], w: 0.8 }) }); g.restore(); }));
        } else if (k < 100) {
            // two rows of six: every pose of the common acting, with what they carry in the ones they carry it in
            const id = ids[Math.floor(k / 10)], own = OWN[id] ?? {}, S = [[A.stand(), 1], [A.stroll(0.05), 1], [A.stroll(0.3), 1], [A.stroll(0.55), 1], [A.run(0.05), 0], [A.run(0.55), 0], [A.light(1, { lamp }), 0], [A.light(0, { lamp }), 0], [A.shovel(0.35), 0], [A.sit(), 1], [A.eat(0, {}), 0], [A.eat(1, {}), 0]], T = [[A.stand(), 0], [A.stroll(0.05), 0], [A.stroll(0.55), 0], [A.walk(0.1), 0], [A.walk(0.6), 0], [A.knock(1), 0], [A.crank(1), 0], [A.dig(0.3), 0], [A.sit(), 0], [A.shovel(0.7), 0], [N.handDown(1), 0], [N.handDown(0.4), 0]];
            (k % 10 ? T : S).forEach(([p, o], j) => { g.save(); g.translate(120 + (j % 6) * 262, j < 6 ? 440 : 885); g.scale(0.36, 0.36); N[id].pose(g, { t: 0.4, ...p, ...(o ? own : {}), L: Figure.light({ to: [1, -0.25], w: 0.8 }) }); g.restore(); });
        } else {
            const id = ids[k - 100], L = [[1, -0.2], [0.5, 0.8], [-0.9, -0.3]];
            L.forEach((to, j) => { g.save(); g.beginPath(); g.rect(j * 533, 0, 530, 900); g.clip(); g.translate(j * 533 + 160, 860); g.scale(3.6, 3.6); N.heads[id](g, { t: 0.4, look: [1, 1], hat: j !== 2, L: Figure.light({ to, w: 1, cool: j === 1 ? 0 : 0.9 }) }, 'lit'); g.restore(); });
        }
    },
});
