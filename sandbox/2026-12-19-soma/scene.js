// SOMA · illodev × Codex · See styles/soma/README.md for atlas attribution.
Motion.scene({
    fps: 24,
    duration: 25,
    audio: {mix: "mix.wav"},
    logical: [1920, 1080],
    uses: ['styles/soma/soma.js', 'styles/soma/heart.js', 'styles/soma/blood.js', 'styles/soma/film.js'],
    fonts: [
        {family: 'Lato', src: 'fonts/Lato-Light.ttf', descriptors: {weight: '300'}},
        {family: 'Lato', src: 'fonts/Lato-Regular.ttf'}
    ],
    shots: [
        [0, 6.6, 'The beat'], [6.6, 12, 'Layers'], [12, 15.15, 'Section'],
        [15.15, 17.65, 'Approach'], [17.65, 21.57, 'Flow'], [21.57, 25, 'Soma']
    ],
    async setup(env) {
        return {film: await SomaFilm.make(...env.px, SomaHeart)};
    },
    draw(g, t, env) {
        g.drawImage(env.state.film.draw(t), 0, 0, env.W, env.H);
    }
});
