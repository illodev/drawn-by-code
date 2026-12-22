// Early CG style template: a solid that can afford more sides on every beat, from a box to a
// chrome ball, over a tiled floor. The counter shows the real size of its mesh.
const EarlyTpl = {
    LEVELS: [[4, 2], [6, 4], [10, 6], [40, 24]],
    solid(t) {
        const k = Math.min(3, Math.floor(t)), s = EarlyCG.soup(), [seg, rings] = this.LEVELS[k], up = 1.15 + 0.12 * Math.abs(Math.sin(t * Math.PI * 2));
        s.color('#1fb0a6').look(k === 3 ? { smooth: 1, gloss: 1, chrome: 0.85 } : {}).at([0, up, 0], [0.12, t * 1.1, 0], () => (k ? s.superq(0.8, 0.8, 0.8, 1, 1, seg, rings) : s.box(1.2, 1.2, 1.2)));
        return s;
    },
    set() {
        const floor = EarlyCG.soup().look({}), things = EarlyCG.soup();
        for (let i = -9; i < 9; i++) for (let j = -9; j < 9; j++) floor.color((i + j) & 1 ? '#dba58a' : '#eccfa6').quad([i, 0, j + 1], [i + 1, 0, j + 1], [i + 1, 0, j], [i, 0, j]);
        things.look({ smooth: 1, gloss: 0.4 });
        for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2 + 0.3; things.color(['#dfa653', '#e39a86', '#7d4f73'][i % 3]).at([Math.sin(a) * 4.6, 0, Math.cos(a) * 4.6 - 0.6], [0, 0, 0], () => things.lathe([[0.5, 0], [0.5, 0.2], [0.24, 0.35], [0.3, 0.9], [0.18, 1.5], [0.36, 1.75], [0, 2.1]], 6 + i * 3)); }
        return { floor, things };
    },
};
Motion.scene({
    fps: 24,
    duration: 4,
    logical: [1600, 900],
    uses: ['styles/early-cg/early-cg.js'],
    bpm: 120,
    shots: [[0, 4, 'Template']],
    setup(env) {
        const over = document.createElement('canvas');
        [over.width, over.height] = env.px;
        return { R: EarlyCG.renderer(env, { w: 960 }), set: EarlyTpl.set(), over };
    },
    draw(g, t, env) {
        const { R, set, over } = env.state, s = EarlyTpl.solid(t), a = -0.5 + t * 0.16, c = over.getContext('2d'), k = over.width / 1600;
        const w = EarlyCG.wires();
        if (t % 1 < 0.12) w.mesh(s, '#fff3c4', 1.8);           // on the beat the new mesh shows its wires
        c.setTransform(k, 0, 0, k, 0, 0);
        c.clearRect(0, 0, 1600, 900);
        for (const [d, p, q] of [[4, '#17303b', '#17303b'], [0, '#fdf6e4', '#ffc23d']]) { EarlyCG.caption(c, 'TRIANGLES', 100 + d, 732 + d, 28, p); EarlyCG.caption(c, String(s.n), 100 + d, 816 + d, 60, q); }
        R.frame(g, { cam: { eye: [Math.sin(a) * 5, 1.7, Math.cos(a) * 5], at: [0, 1.15, 0], fov: 0.72 }, ground: [set.floor], still: [set.things], shadowStill: [set.things], live: s, lines: w, mirrorAt: t >= 3 ? [0, 1.15, 0] : null, over, seed: Math.round(t * 24) });
    },
});
