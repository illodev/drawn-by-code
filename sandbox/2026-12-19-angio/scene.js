// ANGIO · illodev × Codex · synthetic stereo score in score.cjs.
// Retinal map after L. Bacud, Fluorescein angiography (2007), CC BY-SA 3.0.
Motion.scene({
    fps: 24,
    duration: 34,
    logical: [1920, 1080],
    uses: [
        'styles/angio/angio.js', 'styles/angio/bacud.js', 'styles/angio/photometry.js',
        'styles/angio/exposure.js', 'styles/angio/fluorescein.js', 'styles/angio/retina.js',
        'styles/angio/film.js'
    ],
    fonts: [
        {family: 'Lato', src: 'fonts/Lato-Regular.ttf'},
        {family: 'Lato', src: 'fonts/Lato-Medium.ttf', descriptors: {weight: '500'}}
    ],
    shots: [
        [0, 7.8, 'The first fork'], [7.8, 12, 'Arcades'], [12, 16, 'Fluorescence'],
        [16, 20.8, 'Aperture'], [20.8, 25.15, 'Iris'], [25.15, 34, 'Angio']
    ],
    setup(env) {
        return {shot: AngioFilm.make(...env.px)};
    },
    draw(g, t, env) {
        g.drawImage(env.state.shot.draw(t, 3), 0, 0, env.W, env.H);
    }
});
