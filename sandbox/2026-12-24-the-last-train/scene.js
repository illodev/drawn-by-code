// The last train · a Christmas film in Painted Light.
// Read direction.md first: the story, the shots, the look and who paints what.
const DIR = 'sandbox/2026-12-24-the-last-train/';
Motion.scene({
    fps: 24, duration: 75, logical: [1600, 900], bpm: 80, beatOffset: 0,
    uses: ['styles/painted-light/paint.js', DIR + 'film/time.js', DIR + 'figure.js', DIR + 'wood.js', DIR + 'train.js', DIR + 'keeper.js', DIR + 'keeper-pose.js', DIR + 'shot.js', DIR + 'film/title.js',
        ...['cast/girl.js', 'cast/neighbours.js', 'cast/passengers.js', 'set/rooms.js', 'set/crossing.js', 'set/carriage.js', 'set/village.js', 'set/path.js',
            'film/rooms.js', 'film/crossing.js', 'film/carriage.js', 'film/village.js', 'film/doorway.js', 'film/path.js', 'film/lane.js', 'film/window.js', 'film/table.js'].map((f) => ({ src: DIR + f, optional: true }))],
    fonts: [{ family: 'Fell SC', src: 'fonts/IMFellDWPicaSC-Regular.ttf' }],
    // the same table as Film.S (film/time.js); setup() refuses to start if they differ
    shots: [[0, 4.5, 'A1'], [4.5, 9, 'A2'], [9, 12, 'A3'], [12, 15.75, 'B1'], [15.75, 20.25, 'B2'], [20.25, 24, 'B3'], [24, 28.5, 'B4'], [28.5, 31.5, 'C1'], [31.5, 34.5, 'C2'], [34.5, 39, 'C3'], [39, 42, 'C4'],
        [42, 45.75, 'D1'], [45.75, 50.25, 'D2'], [50.25, 54, 'D3'], [54, 57.75, 'D4'], [57.75, 63, 'E1'], [63, 69, 'E2'], [69, 75, 'E3']],
    audio: { mix: 'mix.wav' },
    setup(env) {
        PaintedLight.res = env.k;
        for (const [a, b, id] of this.shots ?? []) if (Film.S[id][0] !== a || Film.S[id][1] !== b) throw new Error('shot table: ' + id);
        return {};
    },
    draw(g, t, env) {
        const id = Film.at(t), f = Shots[id];
        if (f) f(g, t, env); else { g.fillStyle = '#0e2840'; g.fillRect(0, 0, 1600, 900); g.fillStyle = '#42a0d3'; g.font = '700 160px sans-serif'; g.textAlign = 'center'; g.fillText(id, 800, 500); }
        Film.finish(g, env, Film.MOOD[id]);
    },
});
