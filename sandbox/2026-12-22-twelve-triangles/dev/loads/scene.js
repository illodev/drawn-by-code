// Loads: every way of carrying in cast/gang.js, each with its real load. One case a second; the
// fraction of the second runs the beat (BEATS beats a second), so --at 4,4.125,4.25 is a rhythm.
const DIR = 'sandbox/2026-12-22-twelve-triangles/';
Motion.scene({
    fps: 24, duration: 40, logical: [1440, 1080],
    uses: ['styles/early-cg/early-cg.js', ...['song.js', 'cast/tris.js', 'cast/folk.js', 'cast/people.js', 'cast/gang.js', 'set/plaza.js', 'score.js', 'look.js', 'film.js'].map((f) => DIR + f)],
    setup(env) { return { R: EarlyCG.renderer(env) }; },
    draw(g, t, env) {
        const { V, frame } = EarlyCG, i = Math.floor(t + 1e-4), v = t - i, BENCH = Math.PI / 2, nil = () => EarlyCG.soup();
        const F = { t: 0, bar: 26, ground: [], still: [], cast: [], loose: nil(), air: nil(), lines: EarlyCG.wires(), xray: EarlyCG.wires(), live: nil(), people: nil(), style: {}, inside: '#4a3560' };
        const LV = (q) => ({ ...Folk.level(q), front: 0, flat: 0 }), PORT = { ...LV(1) }, quoin = { ...LV(1), handL: 2, handR: 2 }, Qof = (n) => (n === 'quoin' ? quoin : PORT), poor = (n) => (n === 'quoin' ? quoin : { ...LV(0), ...(Gang.FLAT.includes(n) ? { front: 1, flat: 1 } : {}) });
        const show = (P, Q = Qof(P.who), dip = 1) => { if (dip) Gang.sink(F, P); return Gang.show(F, P, { Q }); };
        const FAR = (x, y = 2.2, z = 46, fov = 0.14) => ({ eye: [x, y + 0.6, z], at: [x, y, 0], fov, near: 38 }), haze = () => (F.style = { hazeFrom: 50 });
        const ball = (p, r = 0.95) => F.cast.push({ s: Film.memo('ball', (s) => s.color('#e9b23c').look({ smooth: 1, gloss: 0.9 }).lathe(Array.from({ length: 20 }, (_, k) => { const a = -Math.PI / 2 + (Math.PI * k) / 19; return [k % 19 ? Math.cos(a) * 0.95 : 0, Math.sin(a) * 0.95]; }), 72)), M: frame(p) });
        const four = ['lug', 'plinth', 'shim', 'quoin'];
        const CASES = [
            // 0–3 a rope, walking away from the load: from both sides, and close
            () => { F.cam = { eye: [0.4, 1.6, 10.2], at: [0.1, 0.8, 1], fov: 0.5 }; ropeRow(false, -1); },
            () => { F.cam = { eye: [0.4, 1.6, 10.2], at: [0.1, 0.8, 1], fov: 0.5 }; ropeRow(false, 1); },
            () => { F.cam = { eye: [0.4, 1.6, 10.2], at: [0.1, 0.8, 1], fov: 0.5 }; ropeRow(true, -1); },
            () => { F.cam = { eye: [0.4, 1.6, 10.2], at: [0.1, 0.8, 1], fov: 0.5 }; ropeRow(true, 1); },
            // 4–7 the hands on it, close
            ...[0, 1, 2, 3].map((k) => () => { const x = -2.7 + k * 1.8; F.cam = { eye: [x + (k % 2 ? -0.7 : 0.9), 1.2, 3.1], at: [x + 0.1, 0.62, 1], fov: 0.52 }; ropeRow(k > 1, k > 1 ? 1 : -1); }),
            // 8 loops, 9 the heave, 10 Plinth on the rope's end
            () => { F.cam = { eye: [-1.5, 1.6, 9.5], at: [-1.5, 0.95, 0], fov: 0.55 }; const C = Gang.crew('horizon', { beat: v * 4 + 4, from: [-1, 0, 2.7] }); C.folk.forEach((P) => show(P, P.who === 'quoin' ? quoin : LV(1).handL && { ...LV(1), handL: 0, handR: 0 })); Gang.rope(F.lines, ...C.rope, { sag: 0.02, grips: C.grips }); },
            () => { F.cam = { eye: [2.2, 1.7, 6.4], at: [0.2, 0.75, 1], fov: 0.6 }; const a = [-3.4, 0.45, 1], b = [3.8, 0.95, 1]; ['quoin', 'shim', 'lug', 'plinth'].forEach((n, k) => { const P = Gang.heave(n, { rope: [a, b], p: [-1.7 + k * 1.3, 0, 1], side: k % 2 ? 1 : -1, beat: v * 2 + 0.4, k, bare: n !== 'quoin', q: 0 }); show(P, poor(n)); if (k === 0) Gang.rope(F.lines, a, b, { sag: 0.01, grips: P.grips }); }); },
            () => { F.cam = v < 0.5 ? { eye: [-0.2, 1.3, 4.6], at: [2.2, 0.4, 2.0], fov: 0.62 } : { eye: [-0.6, 0.9, 0.6], at: [2.3, 0.45, 2.1], fov: 0.5 }; const P = Gang.sit('plinth', { at: [2.6, 0, 2.2], yaw: Math.atan2(-3.8, -3.9), hang: false, bare: 1, beat: v * 2 }); show(P, poor('plinth')); Gang.rope(F.lines, [-1.2, 0.78, -1.7], [2.6, 0.03, 2.2], { sag: 0 }); },
            // 11–15 the ball on two poles: ground, knee, hip, over, on top; 16 in front, 17 the long lens
            ...[0.21, 0.42, 0.75, 1.3, 1.45].map((y) => () => { F.cam = { eye: [3.0, 1.9, 7.4], at: [0, 1.35, 2.7], fov: 0.66 }; litter(y); }),
            () => { F.cam = { eye: [5.4, 1.2, 3.6], at: [0, 1.2, 2.7], fov: 0.72 }; litter(1.45); },
            () => { F.cam = FAR(-3.4); haze(); litter(1.45); },
            // 18 the stone table from the side, 19 from below, 20 an orange, 21 a house
            () => { F.cam = { eye: [1.5, 1.35, 10.4], at: [0, 1.0, 5], fov: 0.55 }; table(); },
            () => { F.cam = { eye: [0.4, 0.35, 8.2], at: [-0.1, 0.95, 5], fov: 0.72 }; table(); },
            () => { F.cam = { eye: [-0.3, 1.25, 6.4], at: [-2.2, 0.85, 2.7], fov: 0.5 }; const b = v * 4, P = Gang.under('lug', { kind: 'arcade', beat: b, from: [-2.6, 0, 2.7], yaw: BENCH, N: 224, bearers: 1, w: 0.1, ahead: 0, split: 0.1, splay: -0.5 }), c = P.top; F.people.within(frame([c[0], c[1] + 0.15, c[2]]), () => { F.people.color('#f28a2e').look({ smooth: 1, gloss: 0.8 }).superq(0.15, 0.15, 0.15, 1, 1, 14, 9); }); show(P); },
            () => { F.cam = { eye: [-0.4, 1.7, 10.4], at: [-1.9, 2.9, 2.7], fov: 0.82 }; const P = Gang.finger('shim', { beat: v * 4, from: [-3, 0, 2.7], yaw: BENCH }); F.people.within(frame(P.tip, [0.03 * Math.sin(v * 12), BENCH, 0.04 * Math.sin(v * 9)]), () => Plaza.house(F.people, 0, 0, 0, 1.1, 3.6, 1.6, Plaza.C.rose, 'hip')); show(P); },
            // 22–25 the arcade as it gets lighter, through the long lens; 26 close, in the air
            ...[0, 0.35, 0.7, 1].map((a) => () => { F.cam = FAR(-1, 2.6); haze(); arcade(a); }),
            () => { F.cam = { eye: [2.6, 2.1, 8.2], at: [0.6, 1.9, 2.7], fov: 0.72 }; arcade(1, 2.3); },
            () => { F.cam = { eye: [2.6, 1.6, 8.2], at: [0.6, 1.2, 2.7], fov: 0.62 }; arcade(0, 2.3); },
            // 28 sitting on it, 29 haul 4 from the side, 30 through the long lens, 31 as the lines open, 32 from the front
            () => { F.cam = { eye: [2.6, 5.4, 7.6], at: [0.3, 4.0, 1.5], fov: 0.6 }; F.cast.push({ s: Film.memo('ledge', (s) => s.color('#f4e6c8').box(9, 0.6, 1.4)), M: frame([0, 3.7, 1]) }); four.forEach((n, k) => show(Gang.sitOn(n, { at: [-2.4 + k * 1.6, 4, 1.7], beat: v * 2, k }), Qof(n), 0)); },
            () => { F.cam = { eye: [0, 1.7, 9.5], at: [0, 1.3, 2.7], fov: 0.5 }; her(); },
            () => { F.cam = FAR(-0.6, 0.35, 46, 0.066); haze(); her(); },
            () => { F.cam = { eye: [-3.4, 1.5, 8.6], at: [-0.5, 1.5, 2.7], fov: 0.6 }; her(); },
            () => { F.cam = { eye: [-6.6, 1.9, 3.4], at: [0, 1.6, 2.7], fov: 0.62 }; her(); },
            // 33 one triangle on two palms, 34 a slab close
            () => { F.cam = { eye: [-2.4, 1.9, 6.2], at: [-3.4, 0.95, 2.7], fov: 0.5 }; const P = Gang.palms('quoin', { beat: v * 4, from: [-4.2, 0, 2.7], yaw: BENCH }); F.people.color('#bd6b49').look({ single: 1 }).tri(V.add(P.palm, [-0.12, 0.03, 0.1]), V.add(P.palm, [0.14, 0.05, 0.06]), V.add(P.palm, [0, 0.2, -0.06])); show(P); },
            () => { F.cam = { eye: [-3.2, 0.9, 4.6], at: [-3.6, 0.1, 2.7], fov: 0.5 }; const P = Gang.under('quoin', { p: [-3.7, 0, 2.7], yaw: BENCH, s: 0.05, top: 1.6, N: 2592 }); show(P); },
            // 35 the lift of the ball, from the paving to over their heads, in one second
            () => { F.cam = { eye: [2.2, 1.7, 9.6], at: [0, 1.25, 2.7], fov: 0.52 }; litter(Gang.POLE.touch + (Gang.POLE.shoulder - Gang.POLE.touch) * v); },
            // 36 bar −14: Plinth and Quoin ahead with the poles, Lug alone under an orange, Shim and the house
            () => { F.cam = { eye: [0.6, 1.5, 10.4], at: [0.2, 1.55, 2.7], fov: 0.72 }; const b = v * 4, Y = -BENCH; ['quoin', 'plinth'].forEach((n, k) => { const P = Gang.tote(n, { beat: b, from: [-1.7 + k * 1.75, 0, 2.7 + k * 0.5], yaw: Y, k }); show(P); Gang.pole(F.people, ...P.pole); });
                const P = Gang.under('lug', { kind: 'arcade', beat: b, from: [2.2, 0, 2.9], yaw: Y, N: 224, bearers: 1, w: 0.1, ahead: 0, split: 0.1, splay: -0.5 }); F.people.within(frame([P.top[0], P.top[1] + 0.15, P.top[2]]), () => F.people.color('#f28a2e').look({ smooth: 1, gloss: 0.8 }).superq(0.15, 0.15, 0.15, 1, 1, 14, 9)); show(P);
                const H = Gang.finger('shim', { beat: b, from: [3.9, 0, 2.7], yaw: Y }); F.people.within(frame(H.tip, [0.02 * Math.sin(b), BENCH, 0.03 * Math.sin(b * 1.3)]), () => Plaza.house(F.people, 0, 0, 0, 1.1, 3.6, 1.6, Plaza.C.rose, 'hip')); show(H); },
        ];
        function ropeRow(back, side) { const a = [-4.4, 0.6, 1], b = [4.4, 0.5, 1]; const gr = []; four.forEach((n, k) => { const st = Gang.step('arcade', v * 2), P = Gang.pull(n, { rope: [a, b], p: [-2.7 + k * 1.8 + (back ? -1 : 1) * 0, 0, 1], side, back, N: 2592, beat: v * 2, step: st, k }); gr.push(...P.grips); show(P); }); Gang.rope(F.lines, a, b, { sag: 0, grips: gr }); }
        function litter(y) { const C = Gang.poles(undefined, { kind: i === 17 ? 'ball' : undefined, beat: v * 4, from: i === 17 ? [-3.9, 0, 2.7] : undefined, p: [0, 0, 2.7], s: 0.1, y }); C.folk.forEach((P) => show(P)); C.draw(F.people); C.sling(F.lines); ball(C.load); }
        function table() { const st = Gang.step('arcade', v * 4), c = [-st.s, 0, 5], top = 1.42; F.cast.push({ s: Film.memo('table', (s) => s.color('#efdcb8').look({ smooth: 1, gloss: 0.1 }).lathe([[0, 0], [1.1, 0], [1.25, 0.06], [1.3, 0.14], [1.3, 0.2], [0, 0.2]], 60)), M: frame([c[0], top, c[2]]) }); [['quoin', 0.75, -0.75], ['plinth', -0.75, -0.75], ['shim', 0.75, 0.75], ['lug', -0.75, 0.75]].forEach(([n, x, z], k) => show(Gang.under(n, { p: V.add(c, [x, 0, z]), yaw: -BENCH, step: st, top, N: 1200, beat: v * 4, k, disc: [c[0], c[2], 1.3] }))); }
        function arcade(air, shift = 0) { const C = Gang.crew('arcade', { beat: v * 4, from: [-1 + 6.9 + shift, 0, 2.7], air }), q = air > 0.5 ? 0 : 3; Plaza.arcade(F, { dx: C.load[0] - (Plaza.X0 + Plaza.BAY * 6), dy: C.load[1], z: 2.7 + 0.275, balls: false, q: Object.fromEntries(Array.from({ length: 8 }, (_, b) => ['arch' + b, q])) }); C.folk.forEach((P) => show(P)); }
        function her() { const C = Gang.crew('her', { beat: v * 4, from: [0, 0, 2.7] }); C.folk.forEach((P) => show(P, poor(P.who))); Tris.draw(F.live, F.lines, Tris.stand({ p: C.load, yaw: C.yaw }), Tris.level(3), { chrome: 0.6 }); }
        CASES[i](); Plaza.draw(F, { skip: i > 21 && i < 28 ? ['arch*', 'knob*'] : [] });
        const G = Plaza.ground(); F.ground = [G, ...F.ground.filter((s) => s !== G)]; F.loose.all(F.air);
        env.state.R.frame(g, { cam: F.cam, ground: F.ground, still: [...F.still, ...F.cast], shadowStill: F.cast, liveSet: F.loose, castSet: F.people, live: F.live, lines: F.lines, xray: F.xray, inside: F.inside, mirrorAt: i > 28 && i < 33 ? [0, 2.7, 2.7] : null, style: { ...Look.at(F.bar), ...F.style }, seed: i });
    },
});
