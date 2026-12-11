// i-ran · the outro (bars 165–185, 271.83–304.33 s): morning. Staged in brief.md («Outro,
// staged»). The avenue wakes; the first train; a print on the empty seat; the store in the morning with something orange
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
    const T = (n) => B(n), END = 7304 / 24;

    // ------------------------------------------------------------------ the credits' roll
    // The closing credits of an anime ending: the role small in Japanese, the name under it, rolling
    // up the frame's right third at a steady speed from bar 175 to bar 181 (intro B's lettering).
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
        const u = (twos(t, T(175)) - T(175)) / (T(181) - T(175)), y0 = 1080 + 60 - u * (ROLL.length * ROLL_GAP + 1080 + 120);
        g.save();
        // the roll fades in at the bottom and out at the top (a soft band each, as a telecine roll)
        ROLL.forEach((c, i) => {
            const y = y0 + i * ROLL_GAP, a = clamp((1040 - y) / 120) * clamp((y - 60) / 120);
            if (a <= 0) return;
            g.globalAlpha = a;
            credit(g, (T(175) + T(181)) / 2, { ...c, at: -1, to: 1e9 }, 930, y);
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
        // Ink the kana here. Rendering the last card must also work on
        // machines without a Japanese font installed.
        const title = new Path2D(
            'M-163 -53 C-121 -68 -76 -81 -76 -47 Q-76 -13 -133 -8 ' +
            'M-46 -53 C-4 -68 41 -81 41 -47 Q41 -13 -16 -8 ' +
            'M18 -95 l10 12 M35 -102 l10 12 ' +
            'M143 -92 Q122 -74 93 -54 Q86 -49 93 -44 Q126 -22 149 0'
        );
        g.translate(720, 520);
        g.scale(a, a);
        g.lineCap = 'round';
        g.strokeStyle = '#3a2a2e'; g.lineWidth = 24; g.stroke(title);
        g.strokeStyle = '#fffaf0'; g.lineWidth = 12; g.stroke(title);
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
    // 165–168: the avenue wakes, down its length (intro A's camera): the roof's lamps go out from
    // the far arch to the near one, the bakery's and the tea shop's shutters go up, the cat sits in
    // the sun; the first train is heard (275.94: the cat's ear turns to it). The set's own timetable
    // (Avenue.dawnOut()) carries every cue.
    function shutters(g, t, env) {
        Avenue.back(g, env, 'dawn', t);
        Avenue.fore?.(g, env, 'dawn', t, {});
    }
    // 168–170: the first train at the crossing, its windows nearly empty in the morning light (the
    // one the cat heard)
    function firstTrain(g, t, env) {
        Crossing.back(g, env, 'crossingDawn', t, { dawn: 1, train: { at: T(168) + beat * 2 } });
        Crossing.fore(g, env, 'crossingDawn', t, { dawn: 1 });
    }
    // 173–175: the store in the morning: the night gone out of its sign, the delivery's trays by the
    // doors, the doors sliding open for nobody and closing; low on the pavement, something orange
    function store(g, t, env) {
        Crossing.back(g, env, 'frontDawn', t, { dawn: 1, walkman: { at: -1, lying: 'pavement' }, doorAt: T(173) + beat * 2 });
        Crossing.fore(g, env, 'frontDawn', t, { dawn: 1 });
    }
    // 175–181: the walkman where it fell; the gull lands, looks, pecks; the tape runs out; closer
    // from bar 177; the credits roll up the right third
    const GULL = { land: T(175) + beat * 2, peck: T(178), stop: T(180) };
    function walkman(g, t, env) {
        const v = t >= T(177) ? 'pavement2' : 'pavement', c = Crossing.cam(v);
        Crossing.back(g, env, v, t, {
            dawn: 1,
            between: (gg) => {
                Crossing.lying?.(gg, c, t, { reels: t < GULL.stop, playUp: t >= GULL.stop });
                Crossing.gull?.(gg, c, t, GULL);
            },
        });
        Crossing.fore(g, env, v, t, { dawn: 1 });
        roll(g, t);
    }
    // 181–185: up to the sky, one small round cloud going away; つづく; the signature; the fade
    function sky(g, t, env) {
        Air.back(g, env, 'morning', t, { rise: smooth(T(181), T(182), t), cloud: { away: (t - T(181)) / (END - T(181)) } });
        tsuzuku(g, t);
        // CelFilm grades pixels but has no fade option. Expose to black
        // in the actual frame, reaching it on the last drawing.
        const fade = smooth(B(184), END - 1 / Song.FPS, t);
        if (fade > 0) {
            g.save();
            g.globalAlpha = fade;
            g.fillStyle = '#000';
            g.fillRect(0, 0, Stage.W, Stage.H);
            g.restore();
        }
    }

    const SHOTS = [
        [T(165), T(168), 'The avenue wakes', shutters, () => view('Avenue', 'dawn')],
        [T(168), T(170), 'The first train', firstTrain, () => view('Crossing', 'crossingDawn')],
        [T(170), T(173), 'The empty seat', Souvenir.draw, () => !!Seg.solo.negatives],
        [T(173), T(175), 'The store in the morning', store, () => view('Crossing', 'frontDawn')],
        [T(175), T(181), 'The walkman', walkman, () => view('Crossing', 'pavement') && view('Crossing', 'pavement2') && !!fn('Crossing', 'lying') && !!fn('Crossing', 'gull')],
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
        post: () => ({}),
        dev: { ROLL, roll, tsuzuku, GULL },
    };
})();
