// dev sheet: the keeper alone under the film's lamps
const DIR = 'sandbox/2026-12-24-the-last-train/';
Motion.scene({
    fps: 24, duration: 6, logical: [1600, 900], uses: ['styles/painted-light/light.js', DIR + 'keeper.js'], fonts: [],
    setup(env) { return { L: PaintedLight.make(env) }; },
    draw(g, t, env) {
        const { L } = env.state, V = [[560, 850, 1.16], [420, 1500, 2.1], [300, 2520, 3.6]][Math.min(2, Math.floor(t))], o = { x: V[0], y: V[1], s: V[2], t: 0, sway: 0.03, look: [0.4, 0] };
        L.begin(); L.piece('bg', { pts: [[0, 0]], box: [-10, -10, 1620, 920], path: new Path2D(), n: [0, -0.3, 1], z: -300, draw(c) { const v = c.createLinearGradient(0, 0, 0, 900); v.addColorStop(0, '#2c5f8c'); v.addColorStop(1, '#5b93b8'); c.fillStyle = v; c.fillRect(-10, -10, 1620, 920); } });
        const m = Keeper.draw(L, o), [fx, fy] = m.flame, s = o.s;
        L.render(g, { frame: 0, lamps: [{ x: fx, y: fy, z: 210 * s, reach: 230 * s, color: [1, 0.56, 0.2], power: 5.4, wrap: 0.3, fall: 2, shadow: 0.85, thick: 70 * s }], sky: { high: [0.20, 0.42, 0.78], low: [0.05, 0.11, 0.24] }, rim: { dir: [-0.8, -0.6], color: [0.35, 0.85, 1.3], power: 1.1 }, glows: [{ x: fx, y: fy, r: 90 * s, color: [1, 0.5, 0.16], power: 0.6 }], spray: 0.42, bloom: 0.5, vignette: 0.2 });
    },
});
