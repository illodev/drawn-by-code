// Pose sheet: Tris at the four levels side by side, one pose per second; then her free hands
// close up. node engine/render.mjs …/dev/tris/scene.js --at 0,1,2,3,4,5,6,7
const DIR = 'sandbox/2026-12-22-twelve-triangles/';
const POSES = [
    (p) => Tris.play(Tris.stand({ p }), 2.95),
    (p) => Tris.walk(Tris.stand({ p, yaw: 1.1, guitar: 'back', hands: { R: Tris.rest(-1), L: Tris.rest(1) } }), 0.52),
    (p) => Tris.stand({ p, tilt: [-0.12, 0, 0.06], look: [0.6, 0.8], brow: 0.4, guitar: 'back', hands: { R: Tris.rest(-1), L: { p: [0.78, 2.0, 0.3], r: [0, Math.PI, -0.2], curl: 0.05, spread: 1, thumb: 0 } } }),
    (p) => Tris.stand({ p, y: 0.98, tilt: [0.3, 0, 0], look: [0, -0.9], guitar: 'back', hands: { R: { p: [-0.25, 0.75, 0.85], r: [Math.PI / 2 + Math.PI, 0, 0.2], curl: 0.25 }, L: { p: [0.25, 0.75, 0.85], r: [Math.PI / 2 + Math.PI, 0, -0.2], curl: 0.25 } } }),
    (p) => Tris.stand({ p, squash: 0.86, lid: 0.5, brow: -0.4, guitar: 'none', hands: { R: { p: [-0.62, 1.25, 0.75], r: [-1.2, 0.3, 0], curl: [0, 1, 1, 1], thumb: 1 }, L: { p: [0.68, 0.98, 0.42], r: [0.1, 0.4, 0.5], curl: 1, thumb: 1 } } }),
    (p) => Tris.play(Tris.stand({ p, yaw: -0.7, blink: 1 }), 0.5),
];
const HANDS = [{ curl: 0, spread: 1, thumb: 0 }, { curl: 0.3, thumb: 0.3 }, { curl: 1, thumb: 1 }, { curl: [0, 1, 1, 1], thumb: 1 }];
Motion.scene({
    fps: 1, duration: 10, logical: [1440, 1080],
    uses: ['styles/early-cg/early-cg.js', DIR + 'cast/tris.js'],
    setup(env) { const floor = EarlyCG.soup(); for (let i = -9; i < 9; i++) for (let k = -9; k < 9; k++) floor.color((i + k) & 1 ? '#e8d3b2' : '#d9a98c').quad([i, 0, k + 1], [i + 1, 0, k + 1], [i + 1, 0, k], [i, 0, k]); return { R: EarlyCG.renderer(env), floor }; },
    draw(g, t, env) {
        const live = EarlyCG.soup(), lines = EarlyCG.wires(), i = Math.floor(t + 0.01);
        if (i < POSES.length) {
            for (const q of [0, 1, 2, 3]) Tris.draw(live, lines, POSES[i]([(q - 1.5) * 2.05, 0, 0]), Tris.level(q));
            env.state.R.frame(g, { cam: { eye: [0, 1.75, 10.6], at: [0, 1.22, 0], fov: 0.5 }, ground: [env.state.floor], live, lines, mirrorAt: [1.15, 1.2, 0], seed: i });
        } else { // hands: top row left, bottom row right; the back on even seconds, the palm on odd
            const q = i < 8 ? 3 : 1, palm = i % 2;
            HANDS.forEach((h, k) => { for (const s of [1, -1]) { const P = Tris.stand({ guitar: 'none' }); P.hands[s > 0 ? 'L' : 'R'] = { ...h, M: EarlyCG.frame([(k - 1.5) * 0.52, s > 0 ? 1.55 : 1.05, 0], [0, palm ? Math.PI : 0, 0]) , reach: 99 }; live.all(Tris.part(s > 0 ? 'handL' : 'handR', P, q)); } });
            env.state.R.frame(g, { cam: { eye: [0, 1.42, 2.9], at: [0, 1.42, 0], fov: 0.5 }, ground: [env.state.floor], live, lines, mirrorAt: [0, 1.4, 0], seed: i });
        }
    },
});
