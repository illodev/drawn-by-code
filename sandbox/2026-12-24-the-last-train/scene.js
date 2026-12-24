// The last train · test shot in the Painted Light style.
// Christmas Eve. The last train is stuck in the blizzard; the keeper of the level crossing
// raises her lamp and sees it.
const DIR = 'sandbox/2026-12-24-the-last-train/';
Motion.scene({
    fps: 24, duration: 6, logical: [1600, 900],
    uses: ['styles/painted-light/light.js', DIR + 'wood.js', DIR + 'train.js', DIR + 'barrier.js', DIR + 'keeper.js', DIR + 'shot.js'],
    fonts: [], shots: [[0, 6, 'The keeper sees the train']],
    setup(env) { return { L: PaintedLight.make(env), shot: Shot.make() }; },
    draw(g, t, env) { env.state.shot.draw(env.state.L, g, t); },
});
