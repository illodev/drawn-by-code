// Dev scene of B3: whoever sits in a window, without the glass, at a film second. 20.25–24: the left window; +10 the right one;
// 40–43.75: the child's head alone, large, with whatever scarf B3 gives him, at t − 20.
const D = 'sandbox/2026-12-24-the-last-train/';
Motion.scene({
    fps: 24, duration: 48, logical: [1600, 900], fonts: [], shots: [[0, 48, 'dev']],
    uses: ['styles/painted-light/paint.js', D + 'film/time.js', D + 'figure.js', D + 'wood.js', D + 'train.js', D + 'keeper.js', D + 'keeper-pose.js', D + 'cast/passengers.js', D + 'set/carriage.js', D + 'film/window.js'],
    setup(env) { PaintedLight.res = env.k; return {}; },
    draw(g, t, env) {
        g.fillStyle = '#c08a48'; g.fillRect(0, 0, 1600, 900); const W = Shots.B3.WHO, B = Carriage.BODY;
        if (t >= 39) { const c = W.child, u = Film.twos(t - 20);
            { const p = c.pose(u), D = Passengers.child.D, q = Figure.spine(p.waist, p.neck, p.bulge ?? -4), a = (p.head.rot ?? -0.05) + 0.45 * Math.atan2(p.neck[0] - p.waist[0], p.waist[1] - p.neck[1]), o = q.pt(D.headAt), k = B.s * D.s, to = ([x, y]) => [c.x + k * (o[0] + D.headS * (x * Math.cos(a) - y * Math.sin(a))), c.y + k * (o[1] + D.headS * (x * Math.sin(a) + y * Math.cos(a)))].map(Math.round); console.log(u.toFixed(3), 'chin', to([10, 0]), 'brim left', to([-90, -120]), 'top', to([14, -232]), 'right', to([94, -120]), 'wrist', [c.x + k * p.near.at[0], c.y + k * p.near.at[1]].map(Math.round), 'shoulder', q.pt(D.shN).map((z, i) => Math.round((i ? c.y : c.x) + k * z))); } g.translate(500, 1560); g.scale(1.62, 1.62); Passengers.child.pose(g, { ...c.pose(u), L: Figure.light({ to: [0.2, -0.6], w: 1, cool: 0 }) }); return; }
        const u = Film.twos(t % 10 < 5 && t >= 30 ? t - 10 : t), who = t >= 30 ? ['fiddler', 'child'] : ['man', 'wife']; g.translate(800, 900); g.scale(1.15, 1.15);
        for (const n of who) { const w = W[n]; g.save(); g.translate(w.x, w.y); g.scale(w.flip ? -B.s : B.s, B.s); const L = Figure.light({ to: [0.2, -0.6], w: 1, cool: 0 }); Passengers[w.id].pose(g, { ...w.pose(u), L: w.flip ? Figure.flip(L) : L }); g.restore(); }
    },
});
