// i-ran · intro B (bars 25–57, 41.92–93.91 s): the beat. Staged in brief.md («Intro B, staged»):
// the title, the walk out of the avenue and along the station road, the omens on the guitar's
// answers, night falling at the level crossing, the convenience store's doors.
//
// This file is the block: its cuts (on bar lines, from Song.B), the title card, the credits,
// and the joins. The places are the sets' (sets/avenue.js, sets/road.js, sets/crossing.js) and
// Riku is his figure's (cast/rikufig.js). A shot whose parts are not in yet is left out of
// SHOTS, so the film shows black leader there.
//
// Needs Cel, CelPaint, CelFilm, Song, Seg/Stage, Avenue, Mob.
(() => {
    const P = CelPaint, { clamp, ease } = Stage, B = Song.B, twos = Song.twos;
    const T25 = B(25), T29 = B(29), T57 = B(57);

    // ------------------------------------------------------------------ the title card
    // The lettering of a 1990s TV opening's title, painted on its own cel and shot with the
    // rest: a heavy rounded face leaning forward, filled with a dusk gradient, an ink line round
    // each letter, a block extruded down and to the right in deep violet with its own line, a
    // white keyline round the whole word, and a streak of light across the top of the letters.
    // It stamps in on the beat: a white flash drawing, the word too big, too small, at size;
    // the frame shakes for three drawings. The rest of the title follows on its own bars.
    const TITLE = {
        main: { text: 'I RAN', font: '"Titan One", "Anton", sans-serif', size: 250, x: 720, y: 330, skew: -0.13, track: 0.06 },
        sub: { text: '(SO FAR AWAY)', font: '"Anton", sans-serif', size: 74, x: 732, y: 452, track: 0.16 },
        jp: { text: 'アイ・ラン　遠くまで', font: '"IPAGothic", sans-serif', size: 50, x: 728, y: 528, track: 0.12 },
        ink: '#2b2550', block: '#4b3b86', blockInk: '#231c45', key: '#fff8ee',
        face: ['#fff7d9', '#ffd27e', '#ff9a73', '#ef6f93'],
        // the beats it comes in on
        at: { main: B(25), sub: B(27), jp: B(28) },
    };
    // a word as glyph outlines laid out with tracking, drawn by fn(x) for each letter
    function lay(g, w, fn) {
        g.font = `${w.size}px ${w.font}`;
        const chars = [...w.text], adv = chars.map((c) => g.measureText(c).width + w.size * w.track);
        const total = adv.reduce((a, b) => a + b, 0) - w.size * w.track;
        let x = -total / 2;
        chars.forEach((c, i) => { fn(c, x); x += adv[i]; });
    }
    /** One word of the title, painted at its place: o.scale about its centre, o.flash (white), o.reveal (0…1, a wipe from the left). */
    function word(g, w, o = {}) {
        const s = o.scale ?? 1;
        g.save();
        g.translate(w.x, w.y);
        g.scale(s, s);
        if (w.skew) g.transform(1, 0, w.skew, 1, 0, 0);
        g.textBaseline = 'alphabetic';
        g.lineJoin = 'round';
        g.lineCap = 'round';
        if (o.reveal != null && o.reveal < 1) {
            g.font = `${w.size}px ${w.font}`;
            const half = (g.measureText(w.text).width + w.size * w.track * w.text.length) / 2 + w.size;
            g.beginPath();
            g.rect(-half, -w.size * 1.5, 2 * half * o.reveal, w.size * 2.5);
            g.clip();
        }
        const each = (fn) => lay(g, w, fn);
        const big = w === TITLE.main, depth = big ? w.size * 0.06 : w.size * 0.05, dx = depth * 0.75, dy = depth;
        if (o.flash) {
            g.fillStyle = TITLE.key;
            g.strokeStyle = TITLE.key;
            g.lineWidth = w.size * 0.09;
            each((c, x) => { g.strokeText(c, x, 0); g.fillText(c, x, 0); });
            g.restore();
            return;
        }
        // the keyline round the word and its block (one pass of fat white under everything)
        // (thinner on the small words, or it fills their counters)
        const jp = w === TITLE.jp;
        g.strokeStyle = TITLE.key;
        g.lineWidth = w.size * (big ? 0.13 : jp ? 0.16 : 0.085);
        for (let k = 0; k <= 4; k++) each((c, x) => g.strokeText(c, x + (jp ? 0 : (dx * k) / 4), jp ? 0 : (dy * k) / 4));
        // the block: the letter stepped down and right, inked (the Japanese line has none: its strokes are too fine)
        if (!jp) {
            g.fillStyle = TITLE.block;
            g.strokeStyle = TITLE.blockInk;
            g.lineWidth = w.size * 0.03;
            for (let k = 8; k >= 1; k--) each((c, x) => g.fillText(c, x + (dx * k) / 8, (dy * k) / 8));
            each((c, x) => g.strokeText(c, x + dx, dy));
        }
        // the face: the gradient from the top of the letters to their foot, then its ink line
        const top = -w.size * 0.74, foot = w.size * 0.02;
        if (big) {
            const gr = g.createLinearGradient(0, top, 0, foot);
            TITLE.face.forEach((c, i) => gr.addColorStop(i / (TITLE.face.length - 1), c));
            g.fillStyle = gr;
        } else g.fillStyle = w === TITLE.sub ? '#fff3df' : '#fffaf2';
        each((c, x) => g.fillText(c, x, 0));
        // the streak of light: a band across the top third of the face, clipped to the letters
        if (big) {
            g.save();
            g.beginPath();
            g.rect(-2000, top + w.size * 0.1, 4000, w.size * 0.07);
            g.rect(-2000, top + w.size * 0.22, 4000, w.size * 0.025);
            g.clip();
            g.fillStyle = 'rgba(255,255,250,0.85)';
            each((c, x) => g.fillText(c, x, 0));
            g.restore();
        }
        // the Japanese line is written heavier than the face it comes in (a gothic of one weight)
        if (jp) {
            // (ink on the white keyline: a thin face in white was lost against the lit signs)
            g.fillStyle = TITLE.ink;
            g.strokeStyle = TITLE.ink;
            g.lineWidth = w.size * 0.05;
            each((c, x) => { g.strokeText(c, x, 0); g.fillText(c, x, 0); });
            g.restore();
            return;
        }
        g.strokeStyle = TITLE.ink;
        g.lineWidth = w.size * (big ? 0.028 : 0.04);
        each((c, x) => g.strokeText(c, x, 0));
        g.restore();
    }
    // the stamp of a word: the drawings after its beat, on twos
    const STAMP = [{ flash: true, scale: 1.9 }, { scale: 1.22 }, { scale: 0.95 }, { scale: 1.015 }, { scale: 1 }];
    function stampAt(t, at) {
        if (t < at - 1e-6) return null;
        const d = Math.floor((twos(t, at) - at) * 12 + 1e-6);
        return STAMP[Math.min(d, STAMP.length - 1)];
    }
    /** The title over whatever is under it, and the shake it gives the frame (for the caller's camera). */
    function title(g, t, env) {
        const m = stampAt(t, TITLE.at.main);
        if (!m) return;
        // the white of the first drawing washes the frame
        if (m.flash) {
            g.save();
            g.fillStyle = 'rgba(255,250,240,0.55)';
            g.fillRect(0, 0, Stage.W, Stage.H);
            g.restore();
        }
        word(g, TITLE.main, m);
        // a star on the top of the I as it lands, and a small one that stays
        const d = Math.floor((twos(t, TITLE.at.main) - TITLE.at.main) * 12 + 1e-6);
        if (d >= 1) CelFilm.sparkle(g, 492, 196, d < 4 ? 120 - 18 * d : 46, t, { color: '#fff3d6', rot: 0.35, alpha: d < 4 ? 0.9 : 0.6, twinkle: d < 4 ? 0 : 0.5, seed: 7 });
        // (SO FAR AWAY) slides in from the right in three drawings and stops dead
        if (t >= TITLE.at.sub - 1e-6) {
            const k = Math.floor((twos(t, TITLE.at.sub) - TITLE.at.sub) * 12 + 1e-6), off = [260, 70, -8, 0][Math.min(k, 3)];
            g.save();
            g.translate(off, 0);
            word(g, TITLE.sub, {});
            g.restore();
            // a glint runs along it once it has stopped
            if (k >= 3 && k < 9) CelFilm.sparkle(g, TITLE.sub.x - 230 + (k - 3) * 92, TITLE.sub.y - 50, 34, t, { color: '#fff7e8', rot: 0.2, alpha: 0.85, twinkle: 0, seed: 11 + k });
        }
        // the katakana and the Japanese title, written in from the left a character a drawing
        if (t >= TITLE.at.jp - 1e-6) {
            const n = [...TITLE.jp.text].length, k = Math.floor((twos(t, TITLE.at.jp) - TITLE.at.jp) * 12 + 1e-6) + 1;
            word(g, TITLE.jp, { reveal: Math.min(1, k / n) });
        }
    }
    // ------------------------------------------------------------------ the credits
    // An anime opening's credits: the role small in Japanese, the name under it in Latin
    // letters, white with a thin ink line, set beside the walker in the part of the frame he is
    // walking away from. They come in over two drawings, hold, and go over two.
    const CREDITS = [
        { at: B(29, 1), to: B(31), role: '主題歌', name: '«I Ran (So Far Away)»', by: 'A Flock of Seagulls' },
        { at: B(34, 1), to: B(35), role: '作画', name: 'illodev x Claude' },
    ];
    function credit(g, t, c, x = 150, y = 760) {
        if (t < c.at - 1e-6 || t >= c.to - 1e-6) return;
        const din = Math.floor((twos(t, c.at) - c.at) * 12 + 1e-6), dout = Math.floor((c.to - twos(t, c.at)) * 12 + 1e-6);
        const a = Math.min(1, (din + 1) / 2, dout / 2);
        if (a <= 0) return;
        g.save();
        g.globalAlpha = a;
        g.textAlign = 'left';
        g.lineJoin = 'round';
        const line = (str, size, font, yy, track = 0) => {
            g.font = `${size}px ${font}`;
            if ('letterSpacing' in g) g.letterSpacing = `${track * size}px`;
            g.strokeStyle = TITLE.ink;
            g.lineWidth = size * 0.16;
            g.strokeText(str, x, yy);
            g.fillStyle = '#fffaf0';
            g.fillText(str, x, yy);
        };
        line(c.role, 34, '"IPAGothic", sans-serif', y, 0.3);
        line(c.name, 46, '"Anton", sans-serif', y + 58, 0.06);
        if (c.by) line(c.by, 46, '"Anton", sans-serif', y + 112, 0.06);
        g.restore();
    }

    // the frame's shake on the stamp: three drawings, dying
    function shake(t) {
        const at = TITLE.at.main;
        if (t < at - 1e-6) return [0, 0];
        const d = Math.floor((twos(t, at) - at) * 12 + 1e-6);
        return [[0, 0], [7, -9], [-5, 6], [2, -3]][d] ?? [0, 0];
    }

    // ------------------------------------------------------------------ 41.92–48.41 s: the title
    // The avenue from outside its near mouth, every sign and lamp lit (sets/avenue.js 'title';
    // until the set has it, its 'down' view). Riku sets off from the video shop on the beat and
    // walks towards us, a step on every beat.
    const VIEW = () => (Avenue.VIEWS.title ? 'title' : 'down');
    const FROM = [2.0, 9.6], TO = [-0.6, -0.3], STRIDE = 0.62, NEAR_DOWN = 3.2;   // (the 'down' view's eye is at z = 0: the stand-in stops short of it)
    const beatLen = (Song.bar(29) - Song.bar(25)) / 16;
    function rikuAt(t) {
        const td = Math.max(0, t - T25), v = STRIDE / beatLen, len = Math.hypot(TO[0] - FROM[0], TO[1] - FROM[1]), u = Math.min(1, (v * td) / len);
        return { x: FROM[0] + (TO[0] - FROM[0]) * u, z: FROM[1] + (TO[1] - FROM[1]) * u, ph: (v * td) / STRIDE, psi: Math.atan2(TO[0] - FROM[0], TO[1] - FROM[1]) };
    }
    function titleShot(g, t, env) {
        const view = VIEW(), tt = twos(t, T25), [sx, sy] = shake(t);
        const cam = (x, y, z) => { const p = Avenue.at(view, x, z, y); return [p.x, p.y, p.s]; };
        cam.eye = Avenue.VIEWS[view].eye;
        Stage.camera(g, 1, 720, 540, sx, sy, () => {
            Avenue.back(g, env, view, t, { lit: true });
            for (const l of Avenue.cam(view).lamps) if (l.r > 6) CelFilm.sparkle(g, l.x, l.y, l.r * 3.4, t, { color: '#fff3d6', rot: 0.4, alpha: 0.45, twinkle: 0.25, seed: l.bay * 2 + (l.side > 0 ? 1 : 0) });
            // Riku: the stand-in of the kit until his figure walks towards us (cast/rikufig.js)
            const r = rikuAt(tt);
            if (view === 'down') r.z = Math.max(r.z, NEAR_DOWN);
            const L = (col, k) => Avenue.under(col, 1, r.x, r.z, 0.9, k);
            Mob.draw(g, cam, 'riku', r.x, r.z, L, { psi: r.psi, ph: r.ph, stride: STRIDE, shade: -1 });
            title(g, t, env);
        });
    }

    const SHOTS = [[T25, T29, 'Title', titleShot]];
    Seg.introb = {
        from: T25, to: T57,
        shots: SHOTS.map(([a, b, name]) => [a, b, name]),
        draw(g, t, env) {
            const s = SHOTS.find(([a, b]) => t >= a - 1e-6 && t < b - 1e-6);
            if (s) s[3](g, t, env);
            else Stage.leader.draw(g, t, env);
        },
        post: () => ({}),
        dev: { TITLE, word, title, rikuAt, CREDITS, credit },
    };
})();
