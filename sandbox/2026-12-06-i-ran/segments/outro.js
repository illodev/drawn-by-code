// i-ran · the outro (bars 165–185, 271.83–304.96 s): morning. Staged in brief.md («Outro,
// staged»). The avenue wakes; the first train; the store in the morning with something orange
// small on the pavement; the walkman where it fell, its reels still turning, a gull lands and looks
// at it, the closing credits rolling up one side; the tape runs out; the camera rises to the
// morning sky and one small round cloud going away; つづく and the signature; the fade.
//
// This file is the block: its cuts, the credits' roll, つづく and the signature. The places are
// avenue.js's/road.js's (the avenue at dawn), crossing.js's (the crossing and the store front at
// dawn, the pavement), sets/air.js's (the morning sky); the walkman is cast/walkman.js's, the
// gull cast/gull.js's. A shot whose place is not painted yet is left out (the leader).
(() => {
    const B = Song.B, twos = Song.twos;
    const beat = (B(169) - B(165)) / 16;
    const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
    const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
    const G = (name) => { try { return eval(`typeof ${name} !== 'undefined' ? ${name} : null`); } catch (e) { return null; } };
    const fn = (obj, key) => { const o = G(obj); return o && typeof o[key] === 'function' ? o[key].bind(o) : null; };
    const view = (obj, v) => { const o = G(obj); return !!o && !!o.VIEWS && !!o.VIEWS[v]; };
    const T = (n) => B(n), END = B(185);

    // ------------------------------------------------------------------ the credits' roll
    // The closing credits of an anime ending: the role small in Japanese, the name under it, rolling
    // up the frame's right third at a steady speed from bar 173 to bar 181 (intro B's lettering).
    const ROLL = [
        { role: '主題歌', name: '«I Ran (So Far Away)»', by: 'A Flock of Seagulls' },
        { role: '原案・演出', name: 'illodev' },
        { role: '作画・背景・仕上げ', name: 'Claude' },
        { role: '制作', name: 'drawn-by-code' },
    ];
    const ROLL_GAP = 330;
    function roll(g, t) {
        const credit = Seg.introb?.dev?.credit;
        if (!credit) return;
        const u = (twos(t, T(173)) - T(173)) / (T(181) - T(173)), y0 = 1080 + 60 - u * (ROLL.length * ROLL_GAP + 1080 + 120);
        g.save();
        // the roll fades in at the bottom and out at the top (a soft band each, as a telecine roll)
        ROLL.forEach((c, i) => {
            const y = y0 + i * ROLL_GAP, a = clamp((1040 - y) / 120) * clamp((y - 60) / 120);
            if (a <= 0) return;
            g.globalAlpha = a;
            credit(g, (T(173) + T(181)) / 2, { ...c, at: -1, to: 1e9 }, 930, y);
        });
        g.restore();
    }
    // ------------------------------------------------------------------ つづく and the signature
    function tsuzuku(g, t) {
        const a = Song.pop(t, B(182)), s = Song.pop(t, B(183));
        if (!a) return;
        g.save();
        g.textAlign = 'center';
        g.lineJoin = 'round';
        g.font = '120px "IPAGothic", sans-serif';
        g.translate(720, 520);
        g.scale(a, a);
        g.strokeStyle = '#3a2a2e'; g.lineWidth = 14; g.strokeText('つづく', 0, 0);
        g.fillStyle = '#fffaf0'; g.fillText('つづく', 0, 0);
        g.restore();
        if (!s) return;
        g.save();
        g.globalAlpha = Math.min(1, s);
        g.textAlign = 'center';
        g.font = '44px "Anton", sans-serif';
        g.strokeStyle = '#3a2a2e'; g.lineWidth = 7; g.strokeText('illodev x Claude', 720, 640);
        g.fillStyle = '#fffaf0'; g.fillText('illodev x Claude', 720, 640);
        g.restore();
    }

    // ------------------------------------------------------------------ the shots
    // 165–167: the avenue wakes (the grocer's shutter, the cat, the roof's lamps going out)
    function shutters(g, t, env) {
        Avenue.back(g, env, 'dawn', t, { t0: T(165), wake: smooth(T(165), T(167), t) });
        Avenue.fore?.(g, env, 'dawn', t, {});
    }
    // 167–169: the first train at the crossing
    function firstTrain(g, t, env) {
        Crossing.back(g, env, 'crossingDawn', t, { dawn: 1, train: { at: T(167) + beat * 2 } });
        Crossing.fore(g, env, 'crossingDawn', t, { dawn: 1 });
    }
    // 169–173: the store in the morning, something orange small on the pavement
    function store(g, t, env) {
        Crossing.back(g, env, 'frontDawn', t, { dawn: 1, walkman: { at: -1, lying: 'pavement' }, doorAt: T(170) + beat * 2 });
        Crossing.fore(g, env, 'frontDawn', t, { dawn: 1 });
    }
    // 173–181: the walkman where it fell; the gull lands, looks, pecks; the tape runs out
    const GULL = { land: T(174), peck: T(178), stop: T(180) };
    function walkman(g, t, env) {
        const v = 'pavement', closer = t >= T(177), c = Crossing.cam(closer ? 'pavement2' : v);
        Crossing.back(g, env, closer ? 'pavement2' : v, t, {
            dawn: 1,
            between: (gg) => {
                Crossing.lying?.(gg, c, t, { reels: t < GULL.stop, playUp: t >= GULL.stop });
                Crossing.gull?.(gg, c, t, GULL);
            },
        });
        Crossing.fore(g, env, closer ? 'pavement2' : v, t, { dawn: 1 });
        roll(g, t);
    }
    // 181–185: up to the sky, one small round cloud going away; つづく; the signature; the fade
    function sky(g, t, env) {
        Air.back(g, env, 'morning', t, { rise: smooth(T(181), T(182), t), cloud: { away: (t - T(181)) / (END - T(181)) } });
        tsuzuku(g, t);
    }

    const SHOTS = [
        [T(165), T(167), 'The shutters', shutters, () => view('Avenue', 'dawn')],
        [T(167), T(169), 'The first train', firstTrain, () => view('Crossing', 'crossingDawn')],
        [T(169), T(173), 'The store in the morning', store, () => view('Crossing', 'frontDawn')],
        [T(173), T(181), 'The walkman', walkman, () => view('Crossing', 'pavement') && view('Crossing', 'pavement2') && !!fn('Crossing', 'lying') && !!fn('Crossing', 'gull')],
        [T(181), END, 'つづく', sky, () => view('Air', 'morning')],
    ].filter((s) => { try { return s[4](); } catch (e) { return false; } });
    Seg.outro = {
        from: T(165), to: END,
        shots: SHOTS.map(([a, b, name]) => [a, b, name]),
        draw(g, t, env) {
            const s = SHOTS.find(([a, b]) => t >= a - 1e-6 && t < b - 1e-6);
            if (s) s[3](g, t, env);
            else Stage.leader.draw(g, t, env);
        },
        // the fade: the last bar to black under the film's finish
        post: (t) => ({ fade: smooth(B(184), END, t) }),
        dev: { ROLL, roll, tsuzuku, GULL },
    };
})();
