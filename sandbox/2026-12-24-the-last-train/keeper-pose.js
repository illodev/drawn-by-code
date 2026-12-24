// The keeper in any pose: the approved drawing (keeper.js) on the common bones (figure.js).
//
//   Keeper.pose(g, p, mode)      paints her; returns { near, far } (the middles of her fists) in figure units
//   p = { t, L,                  L = Figure.light(…): where the light is, seen from her
//         waist, neck, bulge,    the spine: the middle of the waist, the base of the neck (figure units)
//         feet: [[x, y, turn], [x, y, turn]]     near, far
//         lower: 'stand' | 'sit' | 'kneel'
//         skirt: { back, front, len, wind }      angles of the coat's edges from the plumb, + forward
//         near, far: { at: [x, y], s, kind, rot, abs, hold(c) }   where the wrist is, the side the elbow goes
//                                 (s = ±1), the mitten (Figure.mitt), what it holds (origin: the fist's middle)
//         tool(c, far, near)     something held in both hands (Figure.shovel)
//         head: { rot, look, blink, brow, mouth: 'o' | 'shut' | 'smile' | 'pant', cap, snow, turn: ±1 } }
//   Figure.act.*                 keyed poses that return a p: walk, run, stroll (ph: turns, two steps each), stand,
//                                light(up), dig(u), shovel(u), knock(u), crank(a), sit; change what you need on
//                                the copy they give you; Figure.blend(p, q, k) between two of the same lower
(function (root) {
    const F = Figure, P = PaintedLight, { line, ell } = P, K = root.Keeper, { B, C, HEAD_AT } = K.parts, COAT = F.MAT.COAT;
    const LAP = { base: '#22355a', local: '#46598a', deep: '#0c172e', mid: '#5f5c78', warm: '#b98a72', glow: '#e6b284', hot: '#ffd9a0', soft: '#2f5f9c', cool: '#5b97d4' };
    const button = (f, [x, y], L) => f(ell(x, y, 8.5, 10.5), C.brass, [{ mass: [[x + 1, y - 14], [x + 14, y - 14], [x + 14, y + 6], [x + 3, y + 2]], blur: 2.4, color: '#ffe7a8', a: Math.min(1, 0.25 + L.w) }, { edge: [-3, 3], blur: 1.6, color: '#4a2c1c', a: 0.9 }], { local: '#d9a640' });
    Object.assign(K, F.person({
        coat: COAT, collarB: B.collarB, torso: B.torso, headAt: [HEAD_AT[0] - 24, HEAD_AT[1] - 2], turnX: -84, skirt: { len: 520, n: 4, lining: '#33101d' },
        over(f, g, q, L) {
            const D = L.d;
            if (f.lit) { line(g, q([[14, -880], [26, -780], [26, -640]]), 2.6, '#0a1226', 0.85, 0.4, 0.3); line(g, q([[17.5, -870], [29.5, -780], [29.5, -650]]), 1.4, D[0] >= 0 ? '#a88878' : '#4d6f9c', 0.6, 0.4, 0.2); }
            for (const b of [[50, -790], [48, -716]]) button(f, q.pt(b), L);
            f(q(B.belt), '#0d1020', [{ edge: [D[0] * 16, 0], blur: 6, color: '#94674c', a: 0.95 * Math.min(1, L.w) }, { edge: [0, -3], blur: 1, color: '#6d6f8c', a: 0.8 }], { local: '#1c1f2b' });
            f(q([[6, -650, 1], [40, -654, 1], [40, -602, 1], [6, -598, 1]]), C.brass, [{ mass: q([[26, -660], [50, -660], [50, -600], [30, -600]]), blur: 5, color: '#ffe7a8', a: Math.min(1, 0.3 + L.w) }, { edge: [-4, 4], blur: 2, color: '#5a3418', a: 0.8 }], { local: '#d9a640' });
            if (f.mode !== 'line') { g.fillStyle = '#0d1020'; g.fill(P.shape(q([[14, -642, 1], [32, -644, 1], [32, -612, 1], [14, -610, 1]]))); }
        },
        head: (g, h, mode) => K.head(g, h, mode),
        // the far point of the collar goes with the chin: it stands outside the jaw as in the approved drawing, never over the mouth
        front(f, g, q, L, p, head) {
            const go = [1, 0.7, 0, 0, 0.35, 0.7], lap = q(B.lapelF).map((v, i) => { if ((p.head?.turn ?? 1) < 0 || !go[i]) return v; const o = B.lapelF[i], h = head([(o[0] - 34) + (o[1] + 960) * -0.05, (o[1] + 960) + (o[0] - 34) * 0.05]); return [v[0] + Math.max(0, h[0] - v[0]) * go[i], v[1] + Math.max(0, h[1] - v[1]) * go[i], ...v.slice(2)]; });
            f(lap, '#24375c', F.cloth(L, LAP, { core: 40, lit: 22 }), { local: '#46598a' });
        },
        near(f, g, q, L) { f(q(B.lapelN), '#22355a', F.cloth(L, LAP, { core: 34, lit: 15 }), { local: '#46598a' }); },
    }), { act: F.act, blend: F.blend });
})(window);
