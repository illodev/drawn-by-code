// i-ran · verse 1 (bars 57–73, 93.92–120.21 s): the encounter in the convenience store. Staged in
// brief.md («Verse 1, staged»): he comes in and takes a magazine; over its top, at the aisle's
// end, a girl with her back to us; his second look; she begins to turn; (bars 65–70 are the
// style test, segments/gaze.js, which takes the frame there); everything stops but her hair;
// his trainer slips and the magazine drops.
//
// This file is the block: its cuts (on bar lines, from Song.B) and its joins. The store is
// sets/konbini.js's, Riku his figure's (cast/rikufig.js), Akane hers (cast/akanefig.js). A shot
// whose view is not painted yet is left out (the film shows the leader there); a figure not
// drawn yet stands in as the crowd kit's (Mob), for the lead's stills only.
//
// Needs Cel, CelPaint, Song, Seg/Stage, Konbini, Mob; RikuFig and AkaneFig when they are in.
(() => {
    const B = Song.B, twos = Song.twos;
    const T57 = B(57), T59 = B(59), T62 = B(62), T64 = B(64), T65 = B(65), T70 = B(70), T72 = B(72), T73 = B(73);
    const beat = (B(61) - B(57)) / 16, STRIDE = 0.62;
    // the store's clock: 21:52 when he comes in, running on, and stopped from bar 70 to 72
    const CLOCK0 = 21 * 3600 + 52 * 60 + 4;
    const clockAt = (t) => CLOCK0 + (Math.min(t, T70) - T57) + Math.max(0, t - T72);
    const camOf = (c) => { const f = (x, y, z) => { const p = c.P({ x, y, z }); return [p.x, p.y, p.s]; }; f.eye = c.eye; f.fwd = c.fwd; return f; };
    const has = (view) => typeof Konbini !== 'undefined' && !!Konbini.VIEWS[view];
    // the store's light on a figure where it stands (the tubes' cool white)
    const L = (col) => (Array.isArray(col) ? col : CelPaint.C(col));

    // where he is: in by the doors at the start of bar 57, up the window aisle a step a beat, at
    // the rack (0.8, 1.7) by 96.1 s; he turns to it and takes a monthly on bar 58's third beat
    const IN = [0.6, -1.6], RACK = [0.8, 1.7];
    function rikuAt(t) {
        const tt = twos(t, T57), d = Math.max(0, (tt - T57) * (STRIDE / beat)), len = Math.hypot(RACK[0] - IN[0], RACK[1] - IN[1]), u = Math.min(1, d / len);
        return { x: IN[0] + (RACK[0] - IN[0]) * u, z: IN[1] + (RACK[1] - IN[1]) * u, d, still: u >= 1, psi: u < 1 ? Math.atan2(RACK[0] - IN[0], RACK[1] - IN[1]) : -Math.PI / 2 };
    }
    function riku(g, view, t, w, o = {}) {
        const c = Konbini.cam(view);
        if (typeof RikuFig !== 'undefined' && RikuFig.store) return RikuFig.store(g, camOf(c), w.x, w.z, L, { view, t, ...w, ...o, env: riku.env });
        Mob.draw(g, camOf(c), 'boy', w.x, w.z, L, w.still ? { psi: w.psi, shade: 1 } : { psi: w.psi, ph: w.d / (2 * STRIDE), stride: 2 * STRIDE, shade: 1 });
    }
    const AK = [0.95, 4.15];
    function akane(g, view, t, o = {}) {
        const c = Konbini.cam(view);
        if (typeof AkaneFig !== 'undefined') return AkaneFig.draw(g, camOf(c), AK[0], AK[1], L, { view, t, ...o });
        Mob.draw(g, camOf(c), 'girl', AK[0], AK[1], L, { psi: o.back ? 0 : Math.PI, shade: 1 });
    }
    const set = (g, env, view, t, o, fn) => {
        riku.env = env;   // (his magazine's sprite needs the render's scale)
        Konbini.back(g, env, view, t, { clock: clockAt(t), ...o });
        fn();
        Konbini.fore(g, env, view, t, o);
        // his hands on the magazine, over the set's foreground (fore paints the magazine he holds)
        if ((view === 'over' || view === 'eyes') && typeof RikuFig !== 'undefined' && RikuFig.overHands) RikuFig.overHands(g, Konbini.cam(view), Konbini.held(o.magazine?.lower ?? (view === 'over' ? 1 : 0.7)), L);
    };

    // 93.92–97.17 s: the aisle, from just in front of where she stands (she is behind us)
    function enter(g, t, env) {
        const door = Math.max(0, 1 - (twos(t, T57) - T57) / 0.6);   // (sliding shut behind him)
        set(g, env, 'enter', t, { door }, () => riku(g, 'enter', t, rikuAt(t), { take: B(58, 2) }));
    }
    // 97.17–102.13 s: over the magazine, her back at the aisle's end. He reads with it up (its top
    // at his eye line) and lowers it on the cue word (song.js WORDS 'girl', 99.17 s) in three
    // drawings on twos, to under his chin, and holds it there
    const DOWN = Song.snap(Song.word('girl'));
    function over(g, t, env) {
        const k = Math.min(1, Math.max(0, (twos(t, DOWN) - DOWN + 1 / 12) / (3 / 12))), lower = k * k * (3 - 2 * k);
        set(g, env, 'over', t, { magazine: { lower } }, () => akane(g, 'over', t, { back: true }));
    }
    // 102.13–105.42 s: his eyes over the magazine: up to her, down to the page, up and held
    // (the traced close-up, RikuCel.window, is the target still of this shot: the view's camera
    // has that still's framing. Each look is two drawings on twos, the eyes half way and then
    // there; the last one opens a little wider a drawing later and holds, its lights shimmering.)
    const LOOKS = [[0, 0], [1, 1], [3, 0], [5, 1]];   // [beat from bar 62, 0 the page · 1 her]
    function eyes(g, t, env) {
        set(g, env, 'eyes', t, {}, () => {
            if (typeof RikuCel !== 'undefined' && RikuCel.windowReady?.()) {
                const b = (twos(t, T62) - T62) / beat, dr = 1 / 12 / beat;
                let up = 0;
                for (const [at, to] of LOOKS) { if (b < at) break; up = b < at + dr ? (up + to) / 2 : to; }
                RikuCel.window(g, { up, wide: b >= 5 + 2 * dr ? 1 : 0, lightT: b >= 5 ? t : null });
            } else if (typeof RikuFig !== 'undefined' && RikuFig.eyes) RikuFig.eyes(g, camOf(Konbini.cam('eyes')), RACK[0], RACK[1], L, { t, from: T62 });
        });
    }
    // 105.42–107.08 s: her head begins to turn (the style test's own view: the gust takes it on)
    function turn(g, t, env) {
        set(g, env, 'akane', t, {}, () => akane(g, 'akane', t, { turn: Math.min(1, (twos(t, T64) - T64) / (T65 - T64)) }));
    }
    // 115.25–118.54 s: time stops; only her hair moves. From by the gondola's near end, past him
    // at the rack to her at the aisle's end (the view 'stop'): the tube's blink, the can over the
    // rack and the petal by the lens held; the clock stopped (clockAt holds from bar 70)
    function stop(g, t, env) {
        set(g, env, 'stop', t, { flick: 0, stopped: true }, () => {
            riku(g, 'stop', t, { x: 0.7, z: 1.7, still: true, psi: -Math.PI / 2, d: 0 }, { stopped: true });
            akane(g, 'stop', t, { hairWind: 1, stopped: true });
        });
    }
    // 118.54–120.21 s: his trainer slides back, the magazine drops in
    function feet(g, t, env) {
        set(g, env, 'feet', t, { magazine: { fall: (twos(t, T72) - T72) / (T73 - T72) } }, () => {
            if (typeof RikuFig !== 'undefined' && RikuFig.slip) RikuFig.slip(g, camOf(Konbini.cam('feet')), RACK[0], RACK[1], L, { t, from: T72 });
        });
    }

    const SHOTS = [
        [T57, T59, 'The aisle', enter, 'enter'],
        [T59, T62, 'Her back', over, 'over'],
        [T62, T64, 'The second look', eyes, 'eyes'],
        [T64, T65, 'She turns', turn, 'akane'],
        [T70, T72, 'Time stops', stop, 'stop'],
        [T72, T73, 'The slip', feet, 'feet'],
    ].filter(([, , , , view]) => has(view));
    Seg.verse1 = {
        from: T57, to: T73,
        shots: SHOTS.map(([a, b, name]) => [a, b, name]),
        draw(g, t, env) {
            const s = SHOTS.find(([a, b]) => t >= a - 1e-6 && t < b - 1e-6);
            if (s) s[3](g, t, env);
            else Stage.leader.draw(g, t, env);
        },
        post: () => ({}),
        dev: { rikuAt, clockAt },
    };
})();
