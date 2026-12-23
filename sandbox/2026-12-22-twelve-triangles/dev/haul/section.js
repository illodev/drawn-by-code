// Stand-ins for the five hauls: every frame asks haul.js for the camera, the light, the place of
// the load and the feet, and adds people simple enough to see whether those are right.
const TEST = (() => {
    const { V, frame, mm, mp } = EarlyCG, Q = Math.PI / 2;
    const crew = (id) => Object.entries(Haul.of(id).crew);
    // hands under a pole that runs along x at height y, z = the pole's
    function porter(F, id, n, off, k, h, hand) {
        const P = Folk.stand(n), S = Folk.SPEC[n], hit = Haul.hit(id, F.bar); P.squash = Film.mix(1.06, 0.8, h) - 0.04 * hit * h; P.y = S.hip * Film.mix(1.05, 0.86, h); P.brow = 0.8 * h; P.mouth = -0.7 * h; P.lid = 1 - 0.35 * h;
        Haul.walk(P, id, F.bar, { off, k }); if (hand) hand(P, S); Film.folk(F, n, P); return P;
    }
    const pole = (F, a, b) => F.people.color('#8a5a3c').look({ smooth: 1 }).tube([a, V.lerp(a, b, 0.33), V.lerp(a, b, 0.67), b], 0.05, 8, { round: 0.3 });
    const T = (F, o = {}, k = {}) => { const P = Tris.play(Tris.stand(o), F.beat); Film.tris(F, P, k); return P; };
    function one(F) {
        const L = Haul.at(1, F.bar), y = L[1];
        F.live.within(frame([L[0], y + 0.95, L[2]], [0, 0, 0]), (q) => q.color('#ffc23d').look({ smooth: 1, gloss: 0.6, chrome: F.bar > 31.1 ? 0 : 0.9 }).superq(0.95, 0.95, 0.95, 1, 1, 72, 24)); F.mirrorAt = [L[0], y + 0.95, L[2]];
        const py = Math.max(0.12, y + 0.14 - 0.05), a = [L[0], py, L[2]];
        if (F.bar < 31.2) { for (const z of [0.5, -0.5]) pole(F, [a[0] - 2.35, py, a[2] + z], [a[0] + 2.35, py, a[2] + z]);
            for (const [n, [x, z, k]] of crew(1)) porter(F, 1, n, [x, z], k, F.bar < 26.5 ? 0.3 : 1, (P) => { if (F.bar < 25.9) { const m = Marks.at(25)[n].p, u = Film.E.io((F.bar - 25.1) / 0.75), a = V.lerp(m, P.p, u); Folk.walk(P, V.len(V.sub(a, m)), { swing: 1 }); P.p = a; P.headTilt = [-0.35 * (1 - u), 0, 0]; return; } const f = [Math.sin(P.yaw), 0, Math.cos(P.yaw)], turned = Math.abs(P.yaw - Math.PI) < 0.8; for (const [h, d] of [['R', -1], ['L', 1]]) { const q = turned ? [P.p[0] + d * -0.3, py - 0.09, L[2] + z] : [P.p[0] + d * 0.17 + 0.05, py - 0.09, L[2] + z]; Folk.grab(P, h, V.add(q, V.mul(f, -0.06)), { fingers: f, palm: [0, 1, 0], curl: 0.5, thumb: 0.5, pole: [d * 1.1, -0.4, 0.1] }); } }); }
        Plaza.draw(F, {}); T(F, {}, { out: F.people });
    }
    function two(F) {
        const L = Haul.at(2, F.bar), o = { dx: L[0], dy: L[1], z: L[2] }; Plaza.draw(F, { skip: ['arcade', 'bench', 'balls'] }); Plaza.arcade(F, o);
        crew(2).forEach(([n, [b, z, k]]) => porter(F, 2, n, [b, z], k, F.bar < 44.1 ? 1 : 0.15, (P) => { for (const [h, d] of [['R', -1], ['L', 1]]) Folk.grab(P, h, [P.p[0] + d * 0.2, L[1] + 1.36, L[2] + 0.18], { fingers: [0, 1, 0], palm: [0, 0, -1], curl: 0.5 }); }));
        T(F);
    }
    function three(F) {
        Plaza.draw(F, { skip: ['hill', 'bench'] });
        if (F.bar >= 66 && F.bar < 66.75) Props.hill(F, Haul.strip(F.bar)); if (F.bar < 66) { const M = (z) => frame([Haul.horizon(F.bar, z), 0, 0]); F.still.push({ s: Plaza.hill(0), M: M(-15) }, { s: Plaza.land(), M: M(-17) }, { s: Plaza.far(0), M: M(-62) }); }
        crew(3).forEach(([n, [b, z, k]]) => porter(F, 3, n, [b, z], k, F.bar < 62 ? 0.8 : 0.25, (P) => { const s = F.bar < 62 ? 0.4 : 0.15; P.tilt[0] += s; }));
        const a = Haul.body(3, F.bar, [-0.5, 0]), b = Haul.body(3, F.bar, [11, 0]); F.lines.line([b[0], 0.75, b[1]], [a[0], 0.8, a[1]], '#ffe2a0', 2.4); T(F);
    }
    function four(F) {
        const L = Haul.at(4, F.bar), s = Haul.sag(F.bar); Plaza.draw(F, { skip: ['hill'] }); if (F.bar < 89) F.hole = [Plaza.WELL.x, Plaza.WELL.z, Plaza.WELL.r, Math.min(-0.02, -1.5 + 1.5 * Film.seg(F.bar, 88, 89))];
        if (F.bar < 89) [['quoin', -37], ['shim', -12], ['lug', 14], ['plinth', 47]].forEach(([n, a], i) => { const u = Film.seg(F.bar, 87.05 + 0.25 * i, 87.3 + 0.25 * i), m = Marks.on(a, Plaza.WELL.r + 0.12 - 0.75 * u, [Plaza.WELL.x, Plaza.WELL.z], true), P = Folk.stand(n, m); P.p[1] = -1.5 * Film.E.in(Film.clamp(u * 1.4 - 0.4)) + 1.5 * Film.seg(F.bar, 88, 89); Film.folk(F, n, P); });
        else crew(4).forEach(([n, [x, z, k]]) => porter(F, 4, n, [x, z], k, 1, (P) => { if (F.bar > 94) { const m = Marks.at(95)[n], u = Film.seg(F.bar, 94, 94.8); P.p = V.lerp(P.p, m.p, u); P.yaw = Film.mix(P.yaw, m.yaw, u); return; } P.y -= 0.07 * s; P.tilt[0] += 0.13 * s; for (const [h, d] of [['R', -1], ['L', 1]]) Folk.grab(P, h, [P.p[0] - 0.05, n === 'taper' ? L[1] + 0.6 : L[1] - 0.05, P.p[2] + d * 0.24], { fingers: [-1, 0, 0], palm: [0, 1, 0], curl: 0.1, pole: [d, 0.4, 0] }); }));
        F.mirrorAt = [L[0], L[1] + 1.1, L[2]]; if (F.bar >= 88) { const sit = F.bar > 93.6; T(F, { p: [L[0], L[1] - (sit ? 0.1 : 0), L[2]], yaw: F.bar < 93 ? -Q : Q }); } else T(F, { p: [0, -1.5, 0] });
    }
    function five(F) {
        Plaza.draw(F); const L = Haul.at(5, F.bar), P = porter(F, 5, 'quoin', [0, 0], 0, 1, (P) => { for (const [h, d] of [['R', -1], ['L', 1]]) Folk.grab(P, h, [L[0] - 0.16, 0.93, L[2] - d * 0.1], { fingers: [1, 0, 0], palm: [0, 1, 0], curl: 0.15 }); });
        F.people.color('#a85a3c').look({}).at(L, [0.3, F.bar * 5, 0.2], () => F.people.tri([-0.1, 0, 0.06], [0.1, 0, 0.06], [0, 0, -0.12]).tri([0.1, 0, 0.06], [-0.1, 0, 0.06], [0, 0, -0.12])); T(F);
    }
    return [null, one, two, three, four, five];
})();
for (const h of Haul.PLAN) Film.segment({ id: 'haul' + h.id, from: h.from, to: h.to, shots: Haul.shots(h.id), draw(F) { F.cam = Haul.cam(h.id, F.bar); F.style = Haul.style(h.id, F.bar); TEST[h.id](F); } });
