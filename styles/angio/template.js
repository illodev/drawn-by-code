// Light follows the same branches through two exposures.
// Retinal map after L. Bacud (CC BY-SA 3.0). See the style README for source and licence.
Motion.scene({
    fps: 24,
    duration: 6,
    logical: [1600, 900],
    uses: [
        'styles/angio/angio.js', 'styles/angio/bacud.js', 'styles/angio/photometry.js',
        'styles/angio/exposure.js', 'styles/angio/fluorescein.js', 'styles/angio/retina.js',
        'styles/angio/film.js'
    ],
    setup(env) {
        const height = Math.max(env.H, env.W * 9 / 16);
        const width = height * 16 / 9;
        const shot = AngioFilm.make(Math.round(width * env.k), Math.round(height * env.k), null, {credits: false});
        return {shot, width, height};
    },
    draw(g, t, env) {
        const {shot, width, height} = env.state;
        const exposure = 6.2 + 8.6 * Math.min(1, t / env.duration);
        g.drawImage(shot.draw(exposure), (env.W - width) / 2, (env.H - height) / 2, width, height);
    }
});
