// Dev sheet: the keeper's face giving way. plead 0 → 1 (brows), smile 0 → 1 (mouth from shut to smile).
const DP = 'sandbox/2026-12-24-the-last-train/';
Motion.scene({
    fps: 24, duration: 1, logical: [1600, 900], uses: ['styles/painted-light/paint.js', DP + 'film/time.js', DP + 'figure.js', DP + 'wood.js', DP + 'train.js', DP + 'keeper.js', DP + 'keeper-pose.js'], fonts: [],
    draw(g, t, env) {
        PaintedLight.res = env.k; g.fillStyle = '#5b3a24'; g.fillRect(0, 0, 1600, 900);
        [[0, 0, 0], [0.5, 0, 0.1], [1, 0, 0.2], [1, 0.4, 0.25], [0.7, 0.7, 0.2], [0.3, 1, 0.1]].forEach(([plead, smile, blink], i) => { g.save(); g.translate(230 + (i % 3) * 530, 420 + Math.floor(i / 3) * 440); g.scale(1.25, 1.25); Keeper.head(g, { cap: false, plead, smile, blink, mouth: 'shut', brow: -1, look: [0, 1] }, 'lit'); g.restore(); });
    },
});
