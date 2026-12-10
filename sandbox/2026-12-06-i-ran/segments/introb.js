// i-ran · intro B (bars 25–57, 41.92–93.91 s): the beat. Staged in brief.md («Intro B, staged»):
// the title, the walk out of the avenue and along the station road, the omens on the guitar's
// answers, night falling at the level crossing, the convenience store's doors.
//
// This file is the block: its cuts (on bar lines, from Song.B), the title card, the credits,
// and the joins. The places are the sets' (sets/avenue.js, sets/road.js, sets/crossing.js) and
// Riku is his figure's (cast/rikufig.js). A shot whose parts are not in yet is left out of
// SHOTS, so the film shows black leader there.
//
// Needs Cel, CelPaint, CelFilm, Song, Seg/Stage, Avenue, Road, Crossing, Mob, Walkman, RikuFig.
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
    // until the set has it, its 'down' view). Riku stands where he pressed PLAY, at the video
    // shop's door (the walkman's place, Walkman.RIKU), small under the title and nodding to the
    // beat while it stamps in; on bar 28 he sets off towards us, a step on every beat, and the
    // cut on bar 29 picks him up in profile outside the shop. (He cannot walk the whole shot: six
    // and a half seconds of walking is ten metres, out of the avenue's mouth, and the walk's pan
    // on bars 29–32 is the stretch from the shop to that mouth.)
    const VIEW = () => (Avenue.VIEWS.title ? 'title' : 'down');
    const FROM = [Walkman.RIKU.x, Walkman.RIKU.z], TO = [-0.6, -0.3], STRIDE = 0.62, NEAR_DOWN = 3.2;   // (the 'down' view's eye is at z = 0: the stand-in stops short of it)
    const SETOFF = B(28);
    const beatLen = (Song.bar(29) - Song.bar(25)) / 16;
    function rikuAt(t) {
        const td = Math.max(0, t - SETOFF), v = STRIDE / beatLen, len = Math.hypot(TO[0] - FROM[0], TO[1] - FROM[1]), u = Math.min(1, (v * td) / len);
        return { x: FROM[0] + (TO[0] - FROM[0]) * u, z: FROM[1] + (TO[1] - FROM[1]) * u, ph: t < SETOFF - 1e-6 ? undefined : (v * td) / STRIDE, psi: Math.atan2(TO[0] - FROM[0], TO[1] - FROM[1]) };
    }
    function titleShot(g, t, env) {
        const view = VIEW(), tt = twos(t, T25), [sx, sy] = shake(t);
        const cam = (x, y, z) => { const p = Avenue.at(view, x, z, y); return [p.x, p.y, p.s]; };
        cam.eye = Avenue.VIEWS[view].eye;
        Stage.camera(g, 1, 720, 540, sx, sy, () => {
            Avenue.back(g, env, view, t, { lit: true });
            for (const l of Avenue.cam(view).lamps) if (l.r > 6) CelFilm.sparkle(g, l.x, l.y, l.r * 3.4, t, { color: '#fff3d6', rot: 0.4, alpha: 0.45, twinkle: 0.25, seed: l.bay * 2 + (l.side > 0 ? 1 : 0) });
            // Riku: his figure (cast/rikufig.js RikuFig.walker: standing at the door nodding, setting
            // off towards us on bar 28, a step a beat); the kit's stand-in where it is not loaded
            if (typeof RikuFig !== 'undefined' && RikuFig.walker && view === 'title') {
                const c = Avenue.cam(view);
                RikuFig.walker(g, camOf(c), { t, camera: c, L: (x, z) => (col, k) => Avenue.under(col, 1, x, z, 0.9, k) });
            } else {
                const r = rikuAt(tt);
                if (view === 'down') r.z = Math.max(r.z, NEAR_DOWN);
                const L = (col, k) => Avenue.under(col, 1, r.x, r.z, 0.9, k);
                Mob.draw(g, cam, 'riku', r.x, r.z, L, { psi: r.psi, ph: r.ph, stride: STRIDE, shade: -1 });
            }
            title(g, t, env);
        });
    }

    // ------------------------------------------------------------------ 54.88–56.51 s: the reels (bar 33)
    // Close on the walkman at his right hip as he walks out onto the station road: the walkman's
    // own drawing of that view (cast/walkman.js `hip`, #09's), the tape running behind its window
    // and the lead swaying. He walks on, a step a beat: the figure sinks after each heel strike
    // and rises through the passing, his hips turning a little with each leg, and the camera that
    // follows his hip lags its bob, so the road behind bobs against him. The road slides by out of
    // focus at his walking speed: Avenue's rig 'reels' (1 m to his right at the walkman's height,
    // the hip view's lens); until the set has it, the walk's own pan magnified to that lens.
    const T33 = B(33), T34 = B(34);
    let scratch = null;   // (a scratch canvas, cleared and painted afresh every frame: nothing carried over)
    function stepAt(t, from = T33) {
        const ph = (twos(t, from) - from) / beatLen, u = ph - Math.floor(ph);
        // lowest a little after the strike (u 0.12), highest through the passing; the hips turn
        // towards the leg that swings, one way on one beat and the other way on the next
        return { sink: 0.5 + 0.5 * Math.cos((u - 0.12) * 2 * Math.PI), turn: (Math.floor(ph) % 2 ? 1 : -1) * Math.sin(Math.PI * u), beats: ph };
    }
    function roadBehind(g, env, t) {
        if (Avenue.RIGS && Avenue.RIGS.reels) { Avenue.sideBack(g, env, 'reels', t, { layer: 'back' }); return; }
        // the pan (eye 1.2 m, f 1000, 6.6 m from the fronts) to the hip's lens (eye 0.92 m, f 1800,
        // 5.2 m from them): 2.28 times as big, its horizon 97 px higher, softened as 'hip' is
        const k = env.k, W = Math.round(1440 * k), H = Math.round(1080 * k);
        if (!scratch) scratch = document.createElement('canvas');
        if (scratch.width !== W || scratch.height !== H) { scratch.width = W; scratch.height = H; }
        const sg = scratch.getContext('2d');
        sg.setTransform(1, 0, 0, 1, 0, 0);
        sg.clearRect(0, 0, W, H);
        sg.setTransform(k, 0, 0, k, 0, 0);
        Road.back(sg, env, 'pan', t, { layer: 'back' });
        const s = 2.28;
        g.save();
        g.filter = `blur(${(16 * k).toFixed(1)}px)`;
        g.translate(720, 703);
        g.scale(s, s);
        g.translate(-720, -540);
        g.drawImage(scratch, 0, 0, 1440, 1080);
        g.restore();
    }
    /** The walkman at his hip as he walks (o.from: the shot's first beat; o.spin: the reels' turn, in seconds of running; o.tap: the arm's tap instead of its swing). */
    function hipWalk(g, t, env, o = {}) {
        const from = o.from ?? T33, { sink, turn, beats } = stepAt(t, from), z = Road.Z(t);
        const st = { ...Walkman.state(t, T25), back: false, L: Road.light(-0.6, z, 0.95, t) };
        if (o.spin !== undefined) st.spin = o.spin;
        g.save();
        g.translate(0, -7 * sink);
        if (Avenue.RIGS.reels) Avenue.sideBack(g, env, 'reels', t, { z, layer: 'back' });
        else roadBehind(g, env, t);
        g.restore();
        g.save();
        // (about his belt, under the walkman's top: the hips' turn reads as a small tilt there)
        g.translate(640, 660);
        g.rotate(0.007 * turn);
        g.translate(-640, -660 + 16 * sink);
        const fr = Walkman.hip(g, env, t, st).frame;
        // his right arm swinging past between us and the walkman, a beat a swing, or tapping it
        // (his figure's: cast/rikufig.js, in the walkman's camera, under the same bob as the rest of him)
        const arm = { frame: fr, cam: Walkman.cam(), L: st.L, beats, from };
        if (o.tap && typeof RikuFig !== 'undefined' && RikuFig.tapArm) RikuFig.tapArm(g, env, t, arm);
        else if (typeof RikuFig !== 'undefined' && RikuFig.reelsArm) RikuFig.reelsArm(g, env, t, arm);
        g.restore();
    }
    const reelsShot = (g, t, env) => hipWalk(g, t, env, { from: T33 });

    // ------------------------------------------------------------------ 74.37–76.00 s: the tape (bar 45)
    // The same close-up ten bars on: the reels slow on the first two beats and the picture
    // wobbles with them (the frame drawn back in rows, each pushed sideways on a slow wave, as
    // the tape's wow would bend it); he taps the walkman twice with two fingers, on the third and
    // fourth beats, and on the second tap the reels catch and run, the picture settles.
    const T45 = B(45), T46 = B(46);
    // how fast the reels turn (1 = running), and the seconds of running they have turned through
    function tapeSpeed(t) {
        const u = (t - T45) / beatLen;
        if (u < 0) return 1;
        if (u < 2) return 1 - 0.82 * Math.sin((Math.PI / 4) * u);   // (down to 0.18 by the second beat)
        if (u < 3.2) return 0.18 - 0.08 * (u - 2) / 1.2;
        if (u < 3.4) return 0.1 + 0.9 * (u - 3.2) / 0.2;             // (the second tap: they catch)
        return 1;
    }
    function tapeSpin(t) {
        const tt = twos(t, T45), base = tt - T25 - 0.09, n = Math.max(0, Math.round((tt - T45) * 48));
        let lost = 0;
        for (let i = 0; i < n; i++) lost += (1 - tapeSpeed(T45 + (i + 0.5) / 48)) / 48;
        return base - lost;
    }
    function wobbleOf(t) {
        const u = (twos(t, T45) - T45) / beatLen;
        return u < 0 ? 0 : u < 2 ? Math.sin((Math.PI / 4) * u) : u < 3.3 ? 1 : Math.max(0, 1 - (u - 3.3) / 0.5);
    }
    let rows = null;
    function tapeShot(g, t, env) {
        const w = wobbleOf(t);
        if (w <= 0.001) { hipWalk(g, t, env, { from: T45, spin: tapeSpin(t), tap: true }); return; }
        const k = env.k, Wd = Math.round(1440 * k), Hd = Math.round(1080 * k);
        if (!rows) rows = document.createElement('canvas');
        if (rows.width !== Wd || rows.height !== Hd) { rows.width = Wd; rows.height = Hd; }
        const rg = rows.getContext('2d');
        rg.setTransform(1, 0, 0, 1, 0, 0);
        rg.clearRect(0, 0, Wd, Hd);
        rg.setTransform(k, 0, 0, k, 0, 0);
        hipWalk(rg, t, env, { from: T45, spin: tapeSpin(t), tap: true });
        const tt = twos(t, T45), N = 54, h = 1080 / N;
        for (let i = 0; i < N; i++) {
            const y = i * h, dx = w * (14 * Math.sin(y / 170 + tt * 5.1) + 5 * Math.sin(y / 53 - tt * 8.3));
            g.drawImage(rows, 0, Math.round(y * k), Wd, Math.round(h * k) + 1, dx - 16 * w, y, 1440 + 32 * w, h + 1 / k);
        }
    }

    // ------------------------------------------------------------------ the walk's pans (bars 29–48)
    // The 1990s side pan: the eye 2.4 m to his right at 1.2 m, looking across at the right row
    // (Avenue's rig 'side', its z the walk's: Road.Z), so he walks in place screen-right and the
    // painting slides behind him at his speed, the nearer things faster. Out of the avenue's
    // mouth on bar 32 the same pan runs on into the station road (Road.back 'pan' is the same
    // rig over both sets). The credits stand on the side he walks away from.
    const RX = -0.6, SPEED = Avenue.kit.SPEED;
    const camOf = (c) => { const f = (x, y, z) => { const p = c.P({ x, y, z }); return [p.x, p.y, p.s]; }; f.eye = c.eye; f.fwd = c.fwd; return f; };
    const lightAt = (x, z, t) => (z > -0.4 ? (col, k) => Avenue.under(col, 1, x, z, 1, k) : Road.light(x, z, 1, t));
    // Riku walking in a view: his figure's walk when it is in (cast/rikufig.js), the kit's stand-in until then
    // (dist null: he stands)
    // (his steps land on the beats: the phase is the figure's beat-locked distance, RikuFig.walkAt,
    // a step a measured beat from bar 25; where he is stays the shot's own, so the two differ only
    // by a constant and the beats' small wander, a few millimetres a second)
    function walker(g, c, x, z, psi, dist, L, view, t) {
        if (typeof RikuFig !== 'undefined' && RikuFig.walk) {
            // (on ones, as the ground is: the painting slides behind him on every frame, and with his
            // legs held for two the planted foot slid 6 cm along the paving and back, twelve times a
            // second. A walk the camera follows is animated on ones; his nod, hair and lead stay on twos)
            if (dist !== null && RikuFig.walkAt) dist = RikuFig.walkAt(t, 25).dist;
            return RikuFig.walk(g, c, x, z, L, { psi, dist, view, t });
        }
        Mob.draw(g, camOf(c), 'riku', x, z, L, dist === null ? { psi, shade: 1 } : { psi, ph: dist / (2 * STRIDE), stride: 2 * STRIDE, shade: 1 });
    }
    function panShot(g, t, env) {
        const zc = Road.Z(t), c = Road.back(g, env, 'pan', t);
        walker(g, c, RX, zc, Math.PI + 0.12, twos(t) * SPEED, lightAt(RX, zc, t), 'side', t);
        Road.fore(g, env, 'pan', t);
        for (const cr of CREDITS) credit(g, t, cr);
    }
    // bar 31: the trainers on the paving, low (Avenue's rig 'low', 0.3 m up, 1 m from his feet)
    function trainersShot(g, t, env) {
        const zc = Avenue.sideZ(t), c = Avenue.sideBack(g, env, 'low', t, { z: zc, layer: 'back' });
        walker(g, c, RX, zc, Math.PI + 0.12, twos(t) * SPEED, lightAt(RX, zc, t), 'low', t);
        Avenue.sideBack(g, env, 'low', t, { z: zc, layer: 'fore' });
    }
    // bar 39: the station's clock, its hands spinning and stopping right (sets/road.js 'clock')
    const clockShot = (g, t, env) => { Road.back(g, env, 'clock', t); };
    // bar 43: up the road from the crossing, the lamps going out towards us one a beat, him small
    function lampsShot(g, t, env) {
        const c = Road.back(g, env, 'lamps', t), z = Road.Z(t);
        walker(g, c, RX, z, Math.PI, twos(t) * SPEED, Road.light(RX, z, 1, t), 'lamps', t);
    }

    // bar 35: his face close, eyes shut, nodding on the beat (RikuFig.face: the phones shot's head
    // in three-quarter), the station road behind him soft: the road's pan painted on a scratch
    // canvas, blown up and blurred as a long lens's background
    let faceBg = null;
    function streetBehind(g, env, t) {
        const k = env.k ?? 1, Wd = Math.round(1440 * k), Hd = Math.round(1080 * k);
        faceBg = faceBg ?? document.createElement('canvas');
        if (faceBg.width !== Wd || faceBg.height !== Hd) { faceBg.width = Wd; faceBg.height = Hd; }
        const sg = faceBg.getContext('2d');
        sg.setTransform(1, 0, 0, 1, 0, 0);
        sg.clearRect(0, 0, Wd, Hd);
        sg.setTransform(k, 0, 0, k, 0, 0);
        Road.back(sg, env, 'pan', t, { layer: 'back' });
        g.save();
        g.filter = `blur(${(22 * k).toFixed(1)}px)`;
        g.translate(720, 640);
        g.scale(1.9, 1.9);
        g.translate(-720, -560);
        g.drawImage(faceBg, 0, 0, 1440, 1080);
        g.restore();
    }
    // With his traced close-up (cast/rikucel.js, the still of him at the store's window): that
    // drawing from the top of his hair to his collar (the frame ends above the pair the still
    // hangs round his neck), his eyes shut, a small smile, the headphones on his ears. He walks:
    // the whole drawing dips on every beat, the heel strike, and comes up between, and his head
    // nods forward on the beat about the base of his neck (the drawing's `at`), on twos; the
    // lead swings after it.
    const HIS = { s: 1.25, at: [600, 800], x: 770, y: 995 };
    const faceShot = (g, t, env) => {
        if (typeof RikuCel === 'undefined' || !RikuCel.windowReady?.() || typeof PhonesCel === 'undefined') return RikuFig.face(g, env, t, { back: streetBehind });
        streetBehind(g, env, t);
        const bt = (B(36) - B(35)) / 4, b = (twos(t, B(35)) - B(35)) / bt, u = b - Math.floor(b + 1e-6);
        const nod = Math.pow(0.5 + 0.5 * Math.cos(2 * Math.PI * (u - 0.06)), 1.6);   // (lowest a little after the beat, as RikuFig's nod)
        RikuCel.window(g, { ...HIS, y: HIS.y + 8 * nod, rot: 0.032 * nod, shut: true, mouth: 'smile', phones: { on: true, sway: -12 * Math.sin(2 * Math.PI * (u - 0.3)) } });
    };
    const FACE = () => typeof RikuFig !== 'undefined' && !!RikuFig.face;

    // ------------------------------------------------------------------ night falls (bars 47, 49–57)
    // sets/crossing.js: the wide over the roofs as the green light sinks (47), the level crossing
    // from across the tracks with the train between us and him (49–51), the night wide over the
    // crossing as the barriers rise (51–53), down the road behind him to the store (53–55), the
    // store's front and its doors opening on the verse's first beat (55–57). Where he is in each:
    function nightAt(view, t) {
        const tt = twos(t), lerp = (a, b, u) => a + (b - a) * u;
        if (view === 'roofs') { const d = (tt - B(47)) * SPEED; return { x: RX, z: -93 - d, psi: Math.PI, d }; }
        if (view === 'crossing') { const d = Math.min(1.8, (tt - B(49)) * SPEED); return { x: RX, z: -112.8 - d, psi: Math.PI, d, still: d >= 1.8 }; }
        if (view === 'night') { const d = Math.max(0, (tt - (B(51) + 1.0)) * SPEED); return { x: RX, z: -114.6 - d, psi: Math.PI, d, still: d <= 0 }; }
        if (view === 'road') { const d = (tt - B(53)) * SPEED; return { x: RX, z: -124.5 - d, psi: Math.PI, d }; }
        const a = [-4.2, -203.6], b = [-8.15, -205.2], len = Math.hypot(b[0] - a[0], b[1] - a[1]), u = Math.min(1, Math.max(0, ((tt - (B(55) + 0.6)) * SPEED) / len));
        return { x: lerp(a[0], b[0], u), z: lerp(a[1], b[1], u), psi: u < 1 ? Math.atan2(b[0] - a[0], b[1] - a[1]) : Math.PI, d: u * len, still: u >= 1 };
    }
    // the lights that cross him (the train's windows, the alarm's red lamps, the store's doors),
    // laid over his figure only: strips of their colour across the frame, cut to his shape
    let mask = null, litCv = null;
    const likeCanvas = (cv, old) => { if (old && old.width === cv.width && old.height === cv.height) return old; const n = document.createElement('canvas'); n.width = cv.width; n.height = cv.height; return n; };
    function nightRiku(g, env, view, t, o) {
        const c = Crossing.cam(view), w = nightAt(view, t), L = (col, k) => Crossing.under(view, col, w.x, w.z, t, k);
        const fig = (gg) => walker(gg, c, w.x, w.z, w.psi, w.still ? null : w.d, L, view, t);
        fig(g);
        const p = c.P({ x: w.x, y: 0.9, z: w.z }), half = 0.5 * p.s, o2 = { ...o, riku: [w.x, w.z] }, strips = [];
        for (let X = p.x - half; X < p.x + half; X += 6) {
            for (const f of [Crossing.trainLight, Crossing.doorLight, Crossing.alarmLight]) {
                const l = f(view, X + 3, t, o2);
                if (l.k > 0.01) strips.push([X, l]);
            }
        }
        if (!strips.length) return;
        const cv = g.canvas;
        mask = likeCanvas(cv, mask);
        litCv = likeCanvas(cv, litCv);
        const mg = mask.getContext('2d'), yg = litCv.getContext('2d');
        for (const q of [mg, yg]) { q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, cv.width, cv.height); q.setTransform(g.getTransform()); }
        fig(mg);
        for (const [X, l] of strips) { yg.fillStyle = `rgba(${l.col[0]},${l.col[1]},${l.col[2]},${(0.45 * l.k).toFixed(3)})`; yg.fillRect(X, 0, 6, 1080); }
        yg.setTransform(1, 0, 0, 1, 0, 0);
        yg.globalCompositeOperation = 'destination-in';
        yg.drawImage(mask, 0, 0);
        g.save();
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.drawImage(litCv, 0, 0);
        g.restore();
    }
    const nightShot = (view) => (g, t, env) => {
        const o = { riku: (({ x, z }) => [x, z])(nightAt(view, t)) };
        Crossing.back(g, env, view, t, o);
        nightRiku(g, env, view, t, o);
        Crossing.fore(g, env, view, t, o);
    };

    // (each shot names the set it needs beyond the avenue: one not loaded yet is left out, and its
    // bars show the leader)
    const SET = (name) => typeof globalThis[name] !== 'undefined' || (name === 'Road' ? typeof Road !== 'undefined' : name === 'Crossing' ? typeof Crossing !== 'undefined' : false);
    const SHOTS = [
        [T25, T29, 'Title', titleShot],
        [T29, B(31), 'The walk', panShot, 'Road'],
        [B(31), B(32), 'Trainers', trainersShot, 'Road'],
        [B(32), T33, 'Out of the avenue', panShot, 'Road'],
        [T33, T34, 'Reels', reelsShot, 'Road'],
        ...(FACE() ? [[T34, B(35), 'The station road', panShot, 'Road'], [B(35), B(36), 'His face', faceShot, 'Road'], [B(36), B(39), 'The road', panShot, 'Road']]
            : [[T34, B(39), 'The station road', panShot, 'Road']]),      // (37 the televisions: in the pan)
        [B(39), B(40), 'The station clock', clockShot, 'Road'],
        [B(40), B(43), 'Past the station', panShot, 'Road'],     // (41 the cats)
        [B(43), B(44), 'The lamps', lampsShot, 'Road'],
        [B(44), T45, 'The road', panShot, 'Road'],
        [T45, T46, 'The tape', tapeShot, 'Road'],
        [T46, B(47), 'The road', panShot, 'Road'],
        [B(47), B(48), 'The light comes down', nightShot('roofs'), 'Crossing'],
        [B(48), B(49), 'Dusk to night', panShot, 'Road'],
        [B(49), B(51), 'The level crossing', nightShot('crossing'), 'Crossing'],
        [B(51), B(53), 'Night', nightShot('night'), 'Crossing'],
        [B(53), B(55), 'The convenience store', nightShot('road'), 'Crossing'],
        [B(55), T57, 'The doors', nightShot('front'), 'Crossing'],
    ].filter(([, , , , need]) => !need || SET(need));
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
