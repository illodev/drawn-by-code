// The body of rig/ in the paints. Pages: 0–2 one stride of the gallop from four cameras (gouache, deco, cel);
// 10, 11, 12 large, three quarters; 20… heads.   node tools/shot.mjs cast-rig --at 1,2 --size 1600
{ const GAL = ['strike', 'gather1', 'gather2', 'gather3', 'gather4', 'plant', 'reach', 'flight'], P = ['gouache', 'deco', 'cel'], ms = [];
const pose = (u, q = {}) => ({ ...Pose.cycle(GAL.map((n) => Poses[n]), u), ear: [0.75 + 0.12 * Math.sin(u * 6.283), 0.7 + 0.3 * Math.cos(u * 6.283)], jaw: 0.16, ...q });
let n4 = 0; const paint = (p, g, P0, cam, res, o = {}, env) => {
    const t0 = performance.now(); let S;
    if (p === 'cel' || n4) { const b = Rig.shoot(P0, cam, { res: res * 2, fine: 1, broad: 14, parts: 1, ...o }); S = Cel.body(b, o); S.put(g); }
    else if (p === 'deco') { const b = Rig.shoot(P0, cam, { res, jacket: 1, number: 1, numeral: Deco.numeral, ...o }), R = Deco.dog(Cast.air, b, b.s, o); Deco.face(Cast.air, R, o); b.put(g, R.c); }
    else { const b = Rig.shoot(P0, cam, { res, ...o }), L = [-0.5, -0.66, 0.56], R = Gouache.dog(b, (i) => { const l = b.NX[i] * L[0] + b.NY[i] * L[1] + b.NZ[i] * L[2]; return [Math.min(1, Math.max(0, 0.42 + 0.5 * l - 0.35 * b.AO[i] - 0.12 * b.FAR[i])), 0]; }, { size: b.K * 0.5 }); b.put(g, R.canvas); }
    ms.push(performance.now() - t0);
};
Film.page = (g, t, env) => {
    const n = Math.floor(t), p = P[Math.min(2, n % 10)], u = t % 1; if (!p) return; g.fillStyle = { gouache: '#1d2f40', deco: '#1a2c58', cel: '#4a3a5e' }[p]; g.fillRect(0, 0, 1600, 900); ms.length = 0;
    if (n < 10) [0, 0.95, 1.5708, -0.85].forEach((yaw, r) => { for (let i = 0; i < 4; i++) paint(p, g, pose(i / 4 + u), View.flat({ yaw, pitch: -0.08, k: 0.92, at: [205, 90, 0], x: 210 + i * 395, y: 120 + r * 220 }), env.k, {}, env); });
    else if (n < 20) paint(p, g, pose(0.02 + u), View.flat({ yaw: 0.75, pitch: -0.06, k: 3.4, at: [205, 100, 0], x: 800, y: 480 }), env.k, {}, env);
    else if (n < 30) [[0, 0], [0.8, -0.1], [1.5708, 0]].forEach(([yaw, pitch], i) => paint(p, g, { ear: [0.7, 0.8], jaw: 0.25 * (i === 1) }, View.flat({ yaw, pitch, k: 6, at: [318, 205, 0], x: 270 + i * 530, y: 430 }), env.k, { clip: [i * 533, 0, i * 533 + 533, 900] }, env));
    else if (n < 40) ['strike', 'gather2', 'plant', n % 10 === 1 ? 'reach' : 'stand'].forEach((k, i) => paint(p, g, { ...Poses[k], ear: [0.8, 0.9], jaw: 0.3 }, View.flat({ yaw: 1.1, pitch: -0.05, k: 3, at: [275, 125, 0], x: 200 + (i % 4) * 400, y: 420 }), env.k, { jacket: 0, muzzle: 1, clip: [i * 400, 0, i * 400 + 400, 900] }, env));
    else if (n < 50) { // the puppy: from four cameras, and hanging from her mother's mouth
        const J = Body.puppy().joints, L = (a, d = 0) => ({ x: J[a][1] + d, y: 0 }), st = { fr: L('fpaw'), fl: L('fpaw', -3), hr: L('hpaw'), hl: L('hpaw', 4), ear: [0.55, 1.2], y: -2 };
        if (n % 10 < 3) { [0, 0.8, 1.5708, -0.8].forEach((yaw, i) => paint(p, g, st, View.flat({ yaw, pitch: -0.1, k: 4.6, at: [205, 32, 0], x: 210 + i * 395, y: 250 }), env.k, { who: 'puppy', jacket: 0, clip: [i * 395, 0, i * 395 + 420, 900] }, env)); [0.1, 0.9, 1.4].forEach((yaw, i) => paint(p, g, { ...st, jaw: i === 1 ? 0.3 : 0 }, View.flat({ yaw, pitch: -0.1, k: 8, at: [J.head[1] + 8, J.head[2] + 2, 0], x: 300 + i * 500, y: 680 }), env.k, { who: 'puppy', jacket: 0, clip: [i * 533, 450, i * 533 + 533, 900] }, env)); }
        else [0.2, 0.9, 1.45].forEach((yaw, i) => { const M = { ...pose(0.1 + i * 0.3 + u), jaw: 0.2 }, m = Rig.mouth(M), cam = View.flat({ yaw, pitch: -0.05, k: 2.6, at: [250, 100, 0], x: 270 + i * 530, y: 470 }), o = { jacket: 0, at: [250, 100, 0], clip: [i * 533, 0, i * 533 + 533, 900] }; paint('cel', g, M, cam, env.k, o, env); paint('cel', g, Run.hung(m, 0.15, 0.4), cam, env.k, { ...o, who: 'puppy' }, env); });
    }
    console.log(p, ms.map((v) => v.toFixed(0)).join(' '), 'ms');
}; }
