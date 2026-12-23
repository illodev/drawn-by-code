// The motion of the five hauls, in numbers (node dev/haul/check.mjs): the load frame by frame
// (never a jump at a cut, never a speed out of keeping), every foot (planted, or in the air) and
// the camera inside each rig.
import { load } from '../../tools/load.mjs';
const { Haul, Song, Folk, EarlyCG } = load([]), V = EarlyCG.V, FPS = 24, f = (x, n = 2) => x.toFixed(n);
for (const h of Haul.PLAN) {
    const T0 = Song.time ? Song.time(h.from) : 0, bars = [], n = Math.round((h.to - h.from) * 96); // 96 samples a bar: finer than the frames
    for (let i = 0; i <= n; i++) bars.push(h.from + ((h.to - h.from) * i) / n);
    const D = 1 / 96, at = bars.map((b) => Haul.at(h.id, b + 1e-7)), cuts = Haul.RIGS(h.id).map((r) => r[0]);
    let worst = [0, 0]; for (let i = 1; i <= n; i++) { const v = V.len(V.sub(at[i], at[i - 1])) / D; if (v > worst[0]) worst = [v, bars[i]]; }
    console.log(`haul ${h.id} ${h.name}: fastest ${f(worst[0])} m a bar at ${f(worst[1], 3)}`);
    for (const c of cuts.slice(1)) { const a = Haul.at(h.id, c - 1e-6), b = Haul.at(h.id, c + 1e-6), va = V.mul(V.sub(a, Haul.at(h.id, c - 0.011)), 1 / 0.011), vb = V.mul(V.sub(Haul.at(h.id, c + 0.011), b), 1 / 0.011); console.log(`   cut ${c}: jump ${f(V.len(V.sub(a, b)), 3)} m, speed before ${va.map((x) => f(x)).join(' ')} · after ${vb.map((x) => f(x)).join(' ')}`); }
    // the camera between cuts
    let cw = [0, 0]; for (let i = 1; i <= n; i++) { if (cuts.some((c) => c > bars[i - 1] - 1e-9 && c <= bars[i] + 1e-9) || (h.id === 3 && Math.abs(bars[i] - 62) < D * 1.1)) continue; const a = Haul.cam(h.id, bars[i - 1] + 1e-7), b = Haul.cam(h.id, bars[i] + 1e-7), da = V.norm(V.sub(a.at, a.eye)), db = V.norm(V.sub(b.at, b.eye)), v = Math.acos(Math.min(1, V.dot(da, db))) / D / a.fov; if (v > cw[0]) cw = [v, bars[i]]; }
    console.log(`   camera pans at most ${f(cw[0])} pictures a bar, at ${f(cw[1], 3)}`);
    // feet: a shoe on the ground may not move
    const who = h.id === 5 ? [['quoin', [0, 0], 0]] : h.id === 3 ? [['quoin', [0, 0], 0], ['bap', [9.4, 0.36], 1]] : h.id === 2 ? [['quoin', [1, 0.45], 0], ['lug', [7, 0.45], 1]] : [['quoin', [1.35, 0.5], 0], ['shim', [1.8, -0.5], 1]];
    for (const [w, off, k] of who) {
        let slide = 0, sb = 0, down = 0, prev = null; const reach = [0, 0];
        for (const b of bars) { if (b < h.feet[0].t - 0.5 || b > h.feet[h.feet.length - 1].t + 0.3) continue; const P = Haul.walk(Folk.stand(w), h.id, b, { off, k }), W = {}; for (const s of ['R', 'L']) { const p = P.feet[s].p, c = Math.cos(P.yaw), q = Math.sin(P.yaw); W[s] = [P.p[0] + c * p[0] + q * p[2], P.p[1] + p[1], P.p[2] - q * p[0] + c * p[2]]; const d = Math.hypot(p[0], p[2]); if (d > reach[0]) { reach[0] = d; reach[1] = b; } }
            if (prev) for (const s of ['R', 'L']) if (W[s][1] < 1e-6 && prev[s][1] < 1e-6) { const m = Math.hypot(W[s][0] - prev[s][0], W[s][2] - prev[s][2]); if (m > slide) { slide = m; sb = b; } } prev = W; }
        console.log(`   ${w}: a planted shoe moves at most ${f(slide * 1000, 1)} mm (${f(sb, 3)}); furthest from under the body ${f(reach[0])} m (${f(reach[1], 3)})`);
    }
}
