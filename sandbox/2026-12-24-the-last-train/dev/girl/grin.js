// Dev sheet: the girl's grin, bare and under the keeper's cap, at 1.9×, and small as in E2 (t = 0). Beside it the smile it grows from.
const DG = 'sandbox/2026-12-24-the-last-train/';
Motion.scene({
    fps: 24, duration: 1, logical: [1600, 900], uses: ['styles/painted-light/paint.js', ...['film/time.js', 'figure.js', 'wood.js', 'train.js', 'keeper.js', 'keeper-pose.js', 'cast/girl.js'].map((f) => DG + f)], fonts: [], shots: [[0, 1, 'grin']],
    setup(env) { PaintedLight.res = env.k; return {}; },
    draw(g) {
        g.fillStyle = '#7a4a22'; g.fillRect(0, 0, 1600, 900);
        const L = Figure.light({ to: [-1, -0.3], w: 0.9, cool: 0.2 }), one = (x, y, s, h) => { g.save(); g.translate(x, y); g.scale(s, s); Girl.head(g, { t: 0.4, look: [1, -0.2], ...h }, 'lit'); g.restore(); };
        one(330, 560, 1.9, { mouth: 'grin' }); one(850, 560, 1.9, { mouth: 'grin', keeperCap: true, capRot: -0.3, room: true, L, look: [-1, -0.6] }); one(1350, 560, 1.9, { mouth: 'smile', cheek: 0.4 });
        one(300, 860, 0.8, { mouth: 'grin', blink: 0.3 }); one(700, 860, 0.8, { mouth: 'grin', turn: 1, L }); one(1100, 860, 0.8, { mouth: 'grin', L });
    },
});
