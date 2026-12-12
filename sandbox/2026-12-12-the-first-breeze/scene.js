// The First Breeze · a short for drawn-by-code.
Motion.scene({
    logical: [1600, 900], fps: 24, duration: 22.5, bpm: 96,
    uses: [
        ...['paint', 'water', 'valley', 'pip'].map(name => 'styles/painted-fantasy/' + name + '.js'),
        ...['air', 'ridge', 'sakura', 'carrier', 'shots'].map(name =>
            'sandbox/2026-12-12-the-first-breeze/' + name + '.js'),
    ],
    shots: [[0, 22.5, 'The First Breeze']],
    audio: {mix: 'mix.wav'},
    draw(g, t, env) { Breeze.expose(g, t, env); },
});
