// scratch: candidate grips on the cups at k 0 (dev only)
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    Motion.scene({
        fps: 24, duration: 4, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', DIR + 'cast/hand3.js', DIR + 'cast/riku.js', DIR + 'cast/rikuarms.js'],
        draw(g, t, env) {
            Cel.begin(g, env);
            g.fillStyle = '#d6cfc0'; g.fillRect(0, 0, env.W, env.H);
            const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
            const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a) => mul(a, 1 / (Math.hypot(...a) || 1));
            const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
            const sq = (v, n) => unit(sub(v, mul(n, dot(v, n))));
            const R0 = Riku.rig(), { F: FB, R: RB, U: UP } = R0.body, cups = Riku.cups(0);
            const K = 0.85;
            const make = (side, c) => {
                const F = cups[side], out = side === 'near' ? RB : mul(RB, -1), hs = side === 'near' ? 'right' : 'left';
                const w = unit(c.w(F, out)), u = sq(c.u(F, out), w), v = hs === 'left' ? cross(w, u) : cross(u, w);
                const at = c.at(F, out, u, w);
                const a = c.anchor;
                return { wrist: sub(at, add(add(mul(u, a[0] * K), mul(v, a[1] * K)), mul(w, a[2] * K))), u, w, pose: c.pose, cup: side };
            };
            const inPlane = (F, d) => sq(d, F.n);
            const C = [
                { // A pendant: palm on the foam, fingers up over the top rim
                    w: (F) => F.n, u: () => UP, anchor: [0.08, -0.004, -0.017],
                    at: (F, out, u) => add(sub(F.C, mul(inPlane(F, u), F.rs * 0.85)), mul(F.n, 0.004)),
                    pose: { index: [6, 72, 40, 7], middle: [6, 76, 40, 0], ring: [8, 76, 40, -6], little: [12, 72, 36, -12], thumb: { out: 46, down: 22, nail: [0.1, 0.6, 0.8], bend: [14, 20] } },
                },
                { // B side pinch: the hand at the cup's outer rim, fingers round its face, thumb behind
                    w: (F, out) => add(out, mul(FB, 0.5)), u: () => add(UP, mul(FB, 0.35)), anchor: [0.08, 0.016, -0.017],
                    at: (F, out) => add(add(F.C, mul(inPlane(F, out), F.rs * 1.0)), mul(F.n, 0.012)),
                    pose: { index: [22, 62, 40, 10], middle: [26, 68, 40, 2], ring: [30, 70, 40, -6], little: [34, 70, 36, -12], thumb: { out: 52, down: 40, nail: [0.2, 0.55, 0.8], bend: [20, 30] } },
                },
                { // C cover from outside: fingers across the foam to the neck
                    w: (F) => F.n, u: (F, out) => add(mul(UP, 0.6), mul(out, -0.8)), anchor: [0.08, -0.004, -0.017],
                    at: (F, out, u) => add(sub(F.C, mul(inPlane(F, u), F.rs * 0.9)), mul(F.n, 0.004)),
                    pose: { index: [8, 30, 46, 7], middle: [8, 32, 48, 0], ring: [10, 34, 48, -6], little: [14, 34, 46, -12], thumb: { out: 42, down: 24, nail: [0.1, 0.6, 0.8], bend: [14, 20] } },
                },
                { // D pendant from below-outside: fingers up and in
                    w: (F, out) => add(F.n, mul(out, 0.35)), u: (F, out) => add(UP, mul(out, -0.35)), anchor: [0.08, -0.004, -0.017],
                    at: (F, out, u) => add(sub(F.C, mul(inPlane(F, u), F.rs * 0.85)), mul(F.n, 0.004)),
                    pose: { index: [6, 72, 40, 7], middle: [6, 76, 40, 0], ring: [8, 76, 40, -6], little: [12, 72, 36, -12], thumb: { out: 46, down: 22, nail: [0.1, 0.6, 0.8], bend: [14, 20] } },
                },
            ][Math.min(3, Math.floor(t))];
            Riku.close(g, 600, 300, 1.35, { phones: 0, arms: { near: make('near', C), far: make('far', C) } });
        },
    });
})();
