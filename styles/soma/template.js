// SOMA · The beating heart. A short arc across the external anatomy.
Motion.scene({
    fps: 24,
    duration: 5,
    logical: [1600, 900],
    uses: ['styles/soma/soma.js', 'styles/soma/heart.js'],
    async setup(env) {
        const c = document.createElement('canvas');
        c.width = env.px[0];
        c.height = env.px[1];
        return {heart: await Soma.make(c, SomaHeart)};
    },
    draw(g, t, env) {
        const phase = t / env.duration;
        const yaw = .44 - .58 * Math.cos(2 * Math.PI * phase);
        const span = 201 * Math.max(1, env.H / env.W);
        g.drawImage(env.state.heart.draw({yaw, t, span}), 0, 0, env.W, env.H);
    }
});
