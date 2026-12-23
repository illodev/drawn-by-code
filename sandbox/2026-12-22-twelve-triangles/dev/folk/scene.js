// The cast at levels 0..3, front, walking and carrying. --at 0,1,2 per person
const DIR = 'sandbox/2026-12-22-twelve-triangles/';
const HOLD = (P) => { const u = Folk.rig(P); P.hands = { R: { p: [-0.34, 1.86, 0.02], r: [0, 0, 0], M: null }, L: { p: [0.34, 1.86, 0.02] } }; for (const [k, s] of [['R', -1], ['L', 1]]) P.hands[k] = { M: EarlyCG.mm(EarlyCG.frame(P.p, [0, P.yaw, 0]), Tris.palm([s * 0.42, 1.86, 0.05], [s * 0.35, 0.05, 1], [0, 1, 0])), curl: 0.2, thumb: 0.2 }; return P; };
Motion.scene({
    fps: 1, duration: 60, logical: [1440, 1080],
    uses: ['styles/early-cg/early-cg.js', DIR + 'cast/tris.js', DIR + 'cast/folk.js', DIR + 'cast/people.js'],
    setup(env) { const floor = EarlyCG.soup(); for (let i = -9; i < 9; i++) for (let k = -9; k < 9; k++) floor.color((i + k) & 1 ? '#e8d3b2' : '#d9a98c').quad([i, 0, k + 1], [i + 1, 0, k + 1], [i + 1, 0, k], [i, 0, k]); return { R: EarlyCG.renderer(env), floor }; },
    draw(g, t, env) {
        const names = Object.keys(Folk.SPEC), i = Math.floor(t + 0.01), who = names[Math.floor(i / 4) % names.length], k = i % 4, live = EarlyCG.soup();
        for (const q of [0, 1, 2, 3]) {
            const p = [(q - 1.5) * 1.35, 0, 0]; let P = Folk.stand(who, { p });
            if (k === 1) { P.yaw = 1.0; Tris.walk(P, 0.5, { arms: false }); P.brow = -0.7; P.mouth = -0.8; }
            if (k === 2) { P = HOLD(P); P.brow = 0.6; P.browLift = 0.6; P.mouth = -0.4; P.open = 0.6; P.look = [0.4, 0.7]; }
            if (k === 3) { P.yaw = 0.35; P.mouth = 1; P.browLift = 0.6; P.headTilt = [0.05, -0.2, 0.12]; P.hands.L = { p: [0.55, 1.55, 0.35], r: [0, Math.PI - 0.3, -0.2], curl: 0.05, thumb: 0 }; }
            Folk.draw(live, who, P, Folk.level(q));
        }
        env.state.R.frame(g, { cam: { eye: [0, 1.5, k === 3 ? 4.4 : 5.6], at: [0, 1.0, 0], fov: 0.62 }, ground: [env.state.floor], live, seed: i });
    },
});
