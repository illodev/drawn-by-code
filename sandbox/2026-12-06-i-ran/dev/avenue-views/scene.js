// i-ran · dev · the covered avenue (sets/avenue.js) seen by cameras that do not look down it:
// 'out' (through the video shop's glass front, #07), 'pave' (the background of #08's
// close-up) and 'hip' (the background of #09's), lit as the evening is, under the film
// finish; then 'out' at dusk; then 'down' raw (no finish) at dusk, with the signs on, with
// half the lamps on, and lit, to diff against a render of the same before the camera changed;
// then 'pave' and 'hip' sharp (soft: 0) under the finish, to see what the softness is laid
// over; then the three raw (no finish) to crop at full resolution, 'pave' and 'hip' both
// sharp and soft.
//
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/avenue-views/scene.js --at 0.5,1.5,2.5 --size 1440
//   ... --at 4.5,5.5,6.5,7.5   ('down', for the diff)     ... --at 10.5,11.5,12.5,13.5,14.5   (raw)
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    const RAW = 4;   // from here to 8, 'down' with no finish
    const shots = [
        [0, 1, 'out', (g, env, t) => Avenue.back(g, env, 'out', t, { lit: 1 })],
        [1, 2, 'pave', (g, env, t) => Avenue.back(g, env, 'pave', t, { lit: 1 })],
        [2, 3, 'hip', (g, env, t) => Avenue.back(g, env, 'hip', t, { lit: 1 })],
        [3, 4, 'out dusk', (g, env, t) => Avenue.back(g, env, 'out', t, {})],
        [4, 5, 'down dusk', (g, env, t) => Avenue.back(g, env, 'down', t, {})],
        [5, 6, 'down signs', (g, env, t) => Avenue.back(g, env, 'down', t, { sign: () => 1 })],
        [6, 7, 'down lamps', (g, env, t) => Avenue.back(g, env, 'down', t, { sign: (u) => (u.z < 20 ? 1 : 0.5), lamp: (i) => (i < 6 ? 1 : 0) })],
        [7, 8, 'down lit', (g, env, t) => Avenue.back(g, env, 'down', t, { lit: 1 })],
        // the two backgrounds sharp (soft: 0), to see what the softness is laid over
        [8, 9, 'pave sharp', (g, env, t) => Avenue.back(g, env, 'pave', t, { lit: 1, soft: 0 })],
        [9, 10, 'hip sharp', (g, env, t) => Avenue.back(g, env, 'hip', t, { lit: 1, soft: 0 })],
        // and the three raw (no finish), to crop at full resolution
        [10, 11, 'out raw', (g, env, t) => Avenue.back(g, env, 'out', t, { lit: 1 })],
        [11, 12, 'pave raw', (g, env, t) => Avenue.back(g, env, 'pave', t, { lit: 1, soft: 0 })],
        [12, 13, 'hip raw', (g, env, t) => Avenue.back(g, env, 'hip', t, { lit: 1, soft: 0 })],
        [13, 14, 'pave raw soft', (g, env, t) => Avenue.back(g, env, 'pave', t, { lit: 1 })],
        [14, 15, 'hip raw soft', (g, env, t) => Avenue.back(g, env, 'hip', t, { lit: 1 })],
    ];
    Motion.scene({
        fps: 24, duration: 15, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js', DIR + 'song.js', DIR + 'sets/sky.js', DIR + 'sets/avenue.js'],
        shots: shots.map(([a, b, n]) => [a, b, n]),
        draw(g, t, env) {
            Cel.begin(g, env);
            const s = shots.find(([a, b]) => t >= a && t < b) ?? shots[shots.length - 1];
            s[3](g, env, t);
        },
        post(ctx, t, env) { if (t < RAW || (t >= 8 && t < 10)) CelFilm.post(ctx, t, env, { look: 'print' }); },
    });
})();
