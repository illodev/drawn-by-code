// «Greyhound», the whole film (draft). The script is shots.js, the clock song.js; each section
// of film/ draws its own shots. See brief.md and dev/DRAFT.md.
const GREY = 'sandbox/2026-12-24-greyhound/';
Motion.scene({
    fps: 24, duration: 260.0417, logical: [1600, 900],
    uses: ['rig/body.js', 'rig/pose.js', 'rig/view.js', 'rig/poses.js', 'rig/dog.js', 'rig/lines.js', 'rig/run.js', 'rig/stage.js', 'out/rig/greyhound.js', 'galga.js', 'paint/gouache.js', 'paint/deco.js', 'paint/cel.js', 'song.js', 'shots.js', 'store.js', 'cast.js', 'cast/gallop.js', 'cast/ground.js', 'cast/pup.js', 'cast/views.js', 'cast/people.js', 'cast/things.js', 'film.js', 'film/a1.js', 'film/a2.js', 'film/b1.js', 'film/b2.js', 'film/b3.js', 'film/c1.js', 'film/c2.js', 'film/c3.js'].map((f) => ({ src: GREY + f, optional: true })),
    audio: { mix: 'private/song.mp3' },
    async setup(env) { Motion.def.shots = SHOTS.map((s) => [s.a, s.b, s.id]); await Cast.start(env, ['gouache', 'deco', 'cel', 'a1', 'a2', 'b1', 'b2', 'b3', 'c1', 'c2', 'c3']); },
    draw(g, t, env) { Film.draw(g, t, env); },
    post(c, t, env) { Film.label(c, t, env); },
});
