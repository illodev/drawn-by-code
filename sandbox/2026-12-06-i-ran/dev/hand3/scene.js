// The model sheet of the hand that is built from its bones (cast/hand3.js): a right hand held
// still and turned to the camera, to judge it as a hand before any shot uses it.
//   0 s  reading along a row: its back (fingers up), its palm, from the thumb's side (pointing left)
//   1 s  open, the same three views
//   2 s  the index hooked, the same three views
//   3 s  pointing (the other three folded), the same three views
//   4 s  a fist round a stamp's handle      5 s  two fingertips holding a card down
//   6 s  thumb and index closing on an edge  7 s  a hand laid on a box to drag it
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/hand3/scene.js --at 0,1,2,3,4,5,6,7 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    Motion.scene({
        fps: 24, duration: 8, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', DIR + 'cast/hand3.js'],
        draw(g, t, env) {
            Cel.begin(g, env);
            g.fillStyle = '#cfdcd6';
            g.fillRect(0, 0, env.W, env.H);
            const pose = Hand3.POSES[['read', 'open', 'hook', 'point', 'grip', 'press', 'pinch', 'drag'][Math.min(7, Math.floor(t))]], f = 2300;
            const views = [
                { cx: 260, cy: 700, u: [0, 1, 0], w: [0, 0, -1] },
                { cx: 720, cy: 700, u: [0, 1, 0], w: [0, 0, 1] },
                { cx: 1280, cy: 520, u: [-1, 0, 0], w: [0, 1, 0] },
            ];
            for (const v of views) {
                const arm = Hand3.held({ wrist: [0, 0, 1], u: v.u, w: v.w, pose, fore: 0.16 });
                Hand3.draw(g, arm, { eye: [0, 0, 0], f, cx: v.cx, cy: v.cy }, { fill: '#f0d1ca', shade: '#dcb3b8', nail: '#f9e7e2', seed: 'm' + v.cx });
            }
        },
    });
})();
