// The core on its feet: a payment, the giver losing the piece as she gets it. --at any second
const DIR = 'sandbox/2026-12-22-twelve-triangles/';
Motion.scene({
    fps: 24, duration: 12, logical: [1440, 1080],
    uses: ['styles/early-cg/early-cg.js', ...['song.js', 'cast/tris.js', 'cast/folk.js', 'cast/people.js', 'cast/gang.js', 'set/plaza.js', 'dev/core/score.js', 'look.js', 'film.js', 'dev/core/section.js'].map((f) => DIR + f)],
    draw(g, t, env) { Film.draw(g, 47.2 + t, env); },
});
