// The animatic, stretch 1: the drumless opening (0–41.9 s). Dusk in the town, without his music.
// There is no beat yet, so these boards are cut on what the track does (Song.INTRO, in seconds):
// the shimmer of cymbal, the guitar's calls, the held tone, the bass, the swell and the fill.
(() => {
    const B = Board, P = Place, I = Song.INTRO;
    const { C, W, H, fig, shape, stroke, rect, disc, text, wash, lerp, clamp, ease, tone, STAND } = Board;
    const sec = (s) => ({ s });
    const twos = (t) => Song.twos(t);
    const { cam, ticks } = Board;
    const WATER = tone('#aab1d2', C.white, 0.35);
    // rows of tape spines on shelves: the video shop's walls
    function tapes(g, x0, x1, y0, rows, rowH, o = {}) {
        for (let r = 0; r < rows; r++) {
            const y = y0 + r * rowH;
            for (let c = 0, x = x0; x < x1 - 30; c++, x += 34) {
                const k = (c * 7 + r * 3 + (c * c) % 5) % 9;
                rect(g, x, y + 22, 32, rowH - 40, { fill: [C.white, C.t2, C.t1, C.white, C.t3, C.t1, C.white, C.t2, C.t1][k], w: 1.5, line: o.line });
                if (k % 4 === 0) rect(g, x + 6, y + 40, 20, 34, { fill: [C.magenta, C.orange, C.tawny][c % 3], line: false });
            }
            rect(g, x0 - 20, y + rowH - 18, x1 - x0 + 40, 18, { fill: C.t2, w: 2, line: o.line });
        }
    }

    // 1 · out of black a pastel dusk; one small green light comes down across it, against the clouds' drift
    function fallingStar(g, t, env, s) {
        cam(g, 1 + 0.04 * s.u, W / 2, H / 2, () => {
            B.dusk(g, 0.08);
            for (const [x, y, r, v, fill] of [[240, 320, 96, 16, C.white], [860, 190, 62, 10, C.white], [1270, 450, 118, 21, C.white], [600, 610, 74, 12, '#f6e6dc']]) {
                B.cloud(g, ((x + v * s.dt + 400) % (W + 800)) - 400, y, r, { fill, w: 2.5 });
            }
            P.skyline(g, 1000, { s: 0.62, fill: C.t3, seed: 3 });
            rect(g, -100, 1000, W + 200, 200, { fill: C.t3, line: false });
            P.poles(g, 1000, { s: 0.5, h: 260 });
            const u = clamp((s.dt - 1.8) / (s.b - s.a - 1.8));
            if (u > 0) {
                const at = (v) => [lerp(1210, 470, v), lerp(70, 640, v * v * 0.35 + v * 0.65)];
                g.save();
                for (let k = 7; k >= 1; k--) {
                    const q = at(Math.max(0, u - k * 0.012));
                    g.globalAlpha = 0.5 * (1 - k / 8);
                    disc(g, q[0], q[1], 7 - k * 0.6, 7 - k * 0.6, { fill: C.green, line: false });
                }
                const p = at(u), f = 1 + 0.25 * Math.sin(twos(t) * 9);
                g.globalAlpha = 0.35;
                disc(g, p[0], p[1], 34 * f, 34 * f, { fill: C.green, line: false });
                g.restore();
                for (const a of [0, Math.PI / 2]) stroke(g, [[p[0] - Math.cos(a) * 26 * f, p[1] - Math.sin(a) * 26 * f], [p[0] + Math.cos(a) * 26 * f, p[1] + Math.sin(a) * 26 * f]], { line: C.white, w: 2.5 });
                disc(g, p[0], p[1], 9, 9, { fill: C.green, w: 2 });
            }
        });
        wash(g, '#000000', 1 - s.dt / 2.8, 'source-over');
    }

    // 2 · on the shimmer gulls wheel over the river mouth; on each of the guitar's calls one cries and banks across the frame
    function gulls(g, t, env, s) {
        const hy = 660;
        B.dusk(g, 0.14, hy);
        B.cloud(g, 1180 + s.dt * 6, 210, 92, { w: 2.5 });
        B.cloud(g, 280 + s.dt * 4, 350, 60, { w: 2.5 });
        rect(g, -50, hy, W + 100, H - hy + 50, { fill: WATER, w: 2.5 });
        for (let i = 0; i < 10; i++) {
            const y = hy + 26 + i * i * 4.4, x = (i * 397 + twos(t) * 14 * (1 + i * 0.3)) % (W + 200) - 100;
            stroke(g, [[x, y], [x + 50 + i * 16, y]], { w: 2, line: C.white });
        }
        // the two banks closing in on the bridge, the town on both
        P.skyline(g, hy + 4, { s: 0.42, seed: 21, fill: C.t2, x1: 560 });
        P.skyline(g, hy + 4, { s: 0.42, seed: 22, fill: C.t2, x0: 900 });
        P.bridge(g, 430, 1030, hy - 12, { s: 0.36, water: hy + 8 });
        shape(g, [[-60, H + 60, 1], [-60, hy + 4, 1], [430, hy + 4], [590, hy + 30], [420, 830], [170, H + 60, 1]], { fill: C.t1, w: 2.5 });
        shape(g, [[W + 60, H + 60, 1], [W + 60, hy + 4, 1], [1040, hy + 4], [900, hy + 28], [1090, 810], [1310, H + 60, 1]], { fill: C.t1, w: 2.5 });
        // the wheel
        for (let i = 0; i < 6; i++) {
            const a = i * 1.05 + s.dt * 0.85, near = Math.sin(a);
            B.gull(g, 720 + 340 * Math.cos(a), 330 + 110 * near, 30 + 12 * near, Math.sin(twos(t) * 9 + i * 1.7), Math.sin(a) > 0 ? -1 : 1, { w: 2 });
        }
        // the calls: one gull each, close, crying
        [0, 0.85, 1.7, 2.6, 3.35].forEach((d, k) => {
            const u = (t - (I.calls1 + d)) / 1.25;
            if (u < 0 || u > 1) return;
            const dir = k % 2 ? -1 : 1, x = dir > 0 ? lerp(-280, W + 280, u) : lerp(W + 280, -280, u), y = [440, 300, 540, 260, 420][k] - 170 * Math.sin(u * Math.PI);
            g.save();
            g.translate(x, y);
            g.rotate(dir * lerp(-0.4, 0.3, u));
            B.gull(g, 0, 0, 200, Math.sin(twos(t) * 13 + k), dir, { cry: u < 0.6, w: 3.5 });
            g.restore();
        });
    }

    // 3 · from the embankment: roofs, water tanks, a forest of power lines; a lit train crosses the bridge and the gulls scatter
    function town(g, t, env, s) {
        cam(g, 1.07 - 0.07 * s.u, W / 2, 560, () => {
            B.dusk(g, 0.3, 560);
            B.cloud(g, 1100 + s.dt * 5, 180, 80, { w: 2.5, fill: '#f6e6dc' });
            P.skyline(g, 520, { s: 0.5, seed: 11, fill: C.t2, lit: 0.3 });
            rect(g, -100, 520, W + 200, 300, { fill: WATER, w: 2 });
            const tu = clamp((s.dt - 1.1) / 4.4), nose = lerp(-60, 2900, tu);
            P.bridge(g, -100, W + 100, 512, { s: 0.7, water: 600 });
            if (tu > 0 && tu < 1) P.train(g, nose, 506, { s: 0.7, lit: true, cars: 5 });
            // the gulls that were sitting on the bridge
            for (let i = 0; i < 7; i++) {
                const gx = 260 + i * 150 + (i % 2) * 40, gone = clamp((nose - gx + 120) / 500);
                if (gone <= 0) B.gull(g, gx, 440, 17, -0.6, i % 2 ? 1 : -1, { w: 1.5 });
                else if (gone < 1) B.gull(g, gx + (i % 2 ? 1 : -1) * 150 * gone + 60 * gone, 440 - 330 * gone - 40 * Math.sin(gone * 3), 17 + 10 * gone, Math.sin(twos(t) * 13 + i * 2), i % 2 ? 1 : -1, { w: 1.5 });
            }
            // and the ones still wheeling high over the river
            for (let i = 0; i < 3; i++) { const a = i * 2.1 + s.dt * 0.7; B.gull(g, 420 + i * 60 + 150 * Math.cos(a), 200 + 50 * Math.sin(a), 20 + 5 * Math.sin(a), Math.sin(twos(t) * 9 + i), Math.sin(a) > 0 ? -1 : 1, { w: 1.5 }); }
            // the near roofs under the bank, their tanks and aerials, the wires over everything
            P.poles(g, 640, { s: 0.55, gap: 250, scroll: 90 });
            P.skyline(g, 800, { s: 1.3, seed: 5, fill: C.white, lit: 0.34 });
            P.poles(g, 830, { s: 1.15, gap: 330 });
            shape(g, [[-120, H + 120, 1], [-120, 880, 1], [420, 815], [900, 850], [W + 120, 930, 1], [W + 120, H + 120, 1]], { fill: C.t1, w: 3 });
            stroke(g, [[-120, 930], [420, 868], [900, 905], [W + 120, 990]], { w: 2, line: C.t2 });
            for (let i = 0; i < 26; i++) { const x = (i * 211) % (W + 100) - 40, y = 900 + ((i * 97) % 150); stroke(g, [[x, y], [x + 5, y - 22], [x + 12, y - 2]], { w: 1.5, line: C.t2 }); }
        });
        wash(g, C.night, 0.12);
    }

    // 4 · the covered avenue: the shop signs come on one by one, each on its own drawing; last, the roof's lamps
    function lightsUp(g, t, env, s) {
        const n = s.dt < 0.4 ? 0 : Math.min(18, 1 + Math.floor((s.dt - 0.4) / 0.25 + 1e-6));
        cam(g, 1 + 0.06 * s.u, 720, 480, () => {
            P.avenue(g, { lit: n, night: 0.5, end: tone('#f1d4cb', C.night, 0.45), lamps: s.dt > 5 });
            // the avenue's people, small: two going home, one standing at a shop
            const a = P.avenueAt(3.4 + 0.2 * s.dt, -0.3), b = P.avenueAt(5.2 + 0.25 * s.dt, 0.25), c = P.avenueAt(4.3, 0.72);
            const bob = (k) => Math.abs(Math.sin(twos(t) * 5.5 + k)) * 0.07;
            fig(g, 'extra', { x: b.x, y: b.y - (STAND + bob(1)) * b.h, h: b.h, view: 'back', arms: [[0.14, 0.1], [0.14, 0.1]] });
            fig(g, 'extra', { x: c.x, y: c.y - STAND * c.h, h: c.h, face: 1, arms: [[0.5, 1.3], [0, 0.1]] });
            fig(g, 'extra', { x: a.x, y: a.y - (STAND + bob(0)) * a.h, h: a.h, view: 'back', arms: [[0.14, 0.1], [0.2, 0.2]] });
            P.bag(g, a.x - 0.95 * a.h, a.y - 2.3 * a.h, a.h * 1.0);
        });
    }

    // 5 · the video shop: his finger runs along the spines and stops; the green light passes behind the window; only the cat sees it
    function videoShop(g, t, env, s) {
        B.paper(g, C.t1);
        // the window onto the street, the light going by behind it
        const wx = 70, wy = 150, ww = 420, wh = 520, lu = clamp((s.dt - 0.1) / 2.4), seen = lu > 0.02 && lu < 1;
        g.save();
        g.beginPath();
        g.rect(wx, wy, ww, wh);
        g.clip();
        B.dusk(g, 0.45, wy + wh);
        P.skyline(g, wy + wh - 60, { s: 0.7, seed: 9, fill: C.t3, lit: 0.4, x0: wx - 20, x1: wx + ww + 20 });
        rect(g, wx, wy + wh - 60, ww, 60, { fill: C.t3, line: false });
        if (seen) {
            const lx = lerp(wx - 40, wx + ww + 60, lu), ly = lerp(wy + 60, wy + 300, lu);
            g.globalAlpha = 0.4;
            disc(g, lx, ly, 70, 70, { fill: C.green, line: false });
            g.globalAlpha = 1;
            stroke(g, [[lx - 46, ly - 22], [lx, ly]], { line: C.green, w: 4 });
            disc(g, lx, ly, 12, 12, { fill: C.green, w: 2 });
        }
        g.restore();
        rect(g, wx, wy, ww, wh, { w: 5 });
        stroke(g, [[wx + ww / 2, wy], [wx + ww / 2, wy + wh]], { w: 4 });
        stroke(g, [[wx, wy + wh * 0.5], [wx + ww, wy + wh * 0.5]], { w: 4 });
        if (seen) wash(g, C.green, 0.1, 'screen');
        rect(g, wx - 30, wy + wh, ww + 60, 30, { fill: C.white, w: 3 });
        const looks = s.dt > 0.25 && s.dt < 3.6;
        P.cat(g, wx + 150 + (looks ? 0 : 0), wy + wh, 150, { dir: 1, look: looks ? 'up' : 'ahead', tail: Math.sin(twos(t) * 3), fill: C.t3 });
        rect(g, wx - 30, wy + wh + 30, ww + 60, H, { fill: C.t2, w: 3 });
        text(g, 'NEW', wx + 110, wy + wh + 130, 60, { rot: -0.06 });
        text(g, '新作', wx + 290, wy + wh + 140, 70, { font: 'jp', rot: 0.04 });
        // the wall of tapes, and Riku along it
        tapes(g, 580, W + 40, 60, 5, 190);
        const run = ease(clamp((s.dt - 2.6) / 2.2)), stopped = s.dt > 4.9;
        const pose = { x: lerp(800, 1010, run), y: 1010, h: 118, view: 'back', lean: 0.02 };
        const tip = [pose.x + 300, 420];
        const f = fig(g, 'riku', { ...pose, arms: [B.reach(pose, 0, [tip[0] - 40, tip[1] + 30]), [0.1, 0.05]], phones: 'neck' });
        if (stopped) {
            const col = Math.floor((f.tips[0][0] - 580) / 34), x = 580 + col * 34, y = 60 + Math.floor((f.tips[0][1] - 60) / 190) * 190 + 22;
            rect(g, x - 3, y - 26 * B.clamp((s.dt - 4.9) / 0.15), 38, 150, { fill: C.white, line: C.orange, w: 6 });
            rect(g, x + 6, y - 8, 20, 34, { fill: C.orange, line: false });
            ticks(g, x + 16, y - 60, 22, 3, -2.2);
        }
    }

    // 6 · the counter: the clerk stamps his card; three tapes go into a paper bag
    function counter(g, t, env, s) {
        B.paper(g, C.t1);
        tapes(g, 40, W - 20, 90, 3, 170, { line: C.t2 });
        rect(g, 560, 110, 300, 400, { fill: C.white, w: 3 });
        text(g, 'ビデオ', 710, 210, 80, { font: 'jp', fill: C.magenta });
        text(g, '1泊 300円', 710, 330, 60, { font: 'jp' });
        text(g, 'RENTAL', 710, 430, 56);
        const fl = 1040, top = 633, h = 110, hipY = fl - STAND * h;
        rect(g, -60, fl, W + 120, 100, { fill: C.t2, w: 3 });
        // Riku, a hand on the counter
        const rk = { x: 330, y: hipY, h, face: 1, nod: 0.06 + 0.05 * Math.sin(s.dt * 1.4) };
        fig(g, 'riku', { ...rk, arms: [B.reach(rk, 0, [470, top - 14]), [-0.05, 0.12]] });
        // what is on the counter: his card, the three tapes, the bag
        const stamp = 0.8, bagIn = 1.7, go = (k) => 2.25 + k * 0.78, bagX = 985;
        if (s.dt < 1.5) rect(g, 940, top - 10, 90, 10, { fill: C.white, w: 2 });
        const tapeAt = (k) => {
            const u = clamp((s.dt - go(k)) / 0.6), from = [880, top - 16 - (2 - k) * 30];
            if (u <= 0) return { p: from, u };
            const v = ease(Math.min(1, u / 0.7)), d = ease(clamp((u - 0.7) / 0.3));
            return { p: [lerp(from[0], bagX, v), lerp(from[1], top - 250, v) - 60 * Math.sin(v * Math.PI) + d * 150], u };
        };
        const drawTape = (k) => { const { p, u } = tapeAt(k); if (u < 1) { rect(g, p[0] - 56, p[1] - 14, 112, 28, { fill: [C.t3, C.white, C.t2][k], w: 2.5 }); rect(g, p[0] - 30, p[1] - 8, 60, 16, { fill: [C.magenta, C.orange, C.tawny][k], line: false }); } };
        // the clerk: the stamp comes down; then each tape, into the bag
        const moving = [0, 1, 2].find((k) => { const u = (s.dt - go(k)) / 0.6; return u > -0.25 && u < 1; });
        const lift = s.dt < stamp ? ease(clamp(s.dt / 0.45)) * (1 - ease(clamp((s.dt - 0.62) / (stamp - 0.62)))) : 0;
        const target = s.dt < 1.5 ? [985, top - 26 - 150 * lift] : moving != null ? [tapeAt(moving).p[0] + 30, tapeAt(moving).p[1] - 20] : [930, top - 60];
        const ck = { x: 1125, y: hipY, h, face: -1, lean: 0.16 };
        const bagUp = ease(clamp((s.dt - bagIn) / 0.35));
        fig(g, 'extra', { ...ck, arms: [B.reach(ck, 0, target), bagUp > 0 ? B.reach(ck, 1, [bagX + 50, top - 150 * bagUp]) : [0.1, 0.4]], mouth: 'smile' });
        if (s.dt >= stamp - 0.02 && s.dt < stamp + 0.3) ticks(g, 985, top - 22, 34, 5, -2.8);
        if (s.dt < 1.5) rect(g, target[0] - 20, target[1] - 4, 40, 34, { fill: C.t3, w: 2.5 });
        [2, 1, 0].forEach(drawTape);
        if (bagUp > 0) {
            const bh = 190 * bagUp;
            shape(g, [[bagX - 62, top - bh, 1], [bagX + 62, top - bh, 1], [bagX + 56, top, 1], [bagX - 56, top, 1]], { fill: C.white, w: 3 });
            if (bagUp >= 1) text(g, 'ビデオ', bagX, top - 90, 34, { font: 'jp', fill: C.magenta });
        }
        // the counter itself, and the till on it
        rect(g, 430, top, 620, fl - top, { fill: C.white, w: 3.5 });
        rect(g, 430, top, 620, 26, { fill: C.t2, w: 3 });
        rect(g, 560, top - 120, 170, 120, { fill: C.t2, w: 3 });
        rect(g, 580, top - 170, 110, 56, { fill: C.t3, w: 3 });
    }

    // 7 · the door bell: he comes out onto the avenue with the bag
    function doorBell(g, t, env, s) {
        const scroll = 240, doorX = 995 - scroll, gy = 900, h = 64;
        cam(g, 1.5 - 0.06 * s.u, doorX + 60, 560, () => {
            P.street(g, scroll, { night: 0.5 });
            // the open door and its bell
            rect(g, doorX - 55, gy - 500, 110, 500, { fill: C.white, w: 3 });
            shape(g, [[doorX - 55, gy - 500, 1], [doorX - 100, gy - 486, 1], [doorX - 100, gy + 14, 1], [doorX - 55, gy, 1]], { fill: C.t1, w: 3 });
            const sw = 0.6 * Math.sin(s.dt * 15) * Math.exp(-s.dt * 1.3), bx = doorX - 10, by = gy - 520;
            g.save();
            g.translate(bx, by);
            g.rotate(sw);
            shape(g, [[-16, 34, 1], [-13, 12], [0, 0], [13, 12], [16, 34, 1]], { fill: C.tawny, w: 2.5 });
            disc(g, 0, 38, 5, 5, { fill: C.pencil, line: false });
            g.restore();
            if (s.dt < 1.2) ticks(g, bx, by + 20, 30, 6, s.dt * 3);
            // Riku: two steps out and to the right
            const u = clamp(s.dt / 1.7), ph = u * 1.0 + 0.1, w = B.stride(ph, 0), x = lerp(doorX - 6, doorX + 150, ease(u));
            const pose = { x, y: gy - STAND * h + w.bob * h, h, face: 1, legs: u < 1 ? w.legs : undefined, lean: w.lean, arms: [[u < 1 ? w.arms[0][0] : 0.05, u < 1 ? w.arms[0][1] : 0.25], [-0.12, 0.05]] };
            const f = fig(g, 'riku', pose);
            P.bag(g, f.tips[1][0], f.tips[1][1] - 6, 56, { sway: Math.sin(s.dt * 5) * (1 - u * 0.6) });
        });
    }

    // 8 · on the pavement he lifts the headphones from his neck over his ears, and his hand goes to the walkman
    function headphonesOn(g, t, env, s) {
        const h = 150, hip = [720, 850], gy = hip[1] + STAND * h, z = h / 64;
        g.save();
        g.translate(720, gy);
        g.scale(z, z);
        g.translate(-720, -900);
        P.street(g, 560, { night: 0.55 });
        g.restore();
        wash(g, C.night, 0.12);
        const pose = { x: hip[0], y: hip[1], h, view: 'front' };
        const sh = hip[1] - 2.05 * h, ear = sh - 0.62 * h;
        const toNeck = ease(clamp(s.dt / 0.8)), up = ease(clamp((s.dt - 0.9) / 0.9)), down = ease(clamp((s.dt - 2.3) / 0.8));
        // each arm goes through four poses (the arms come towards us on the way up, so they are foreshortened)
        const hand = (sg) => {
            const i = sg > 0 ? 0 : 1, rest = [0.12, 0.06, 1];
            const neck = B.reach(pose, i, [hip[0] + sg * 0.52 * h, sh - 0.1 * h], 1, 0.72), on = B.reach(pose, i, [hip[0] + sg * 0.74 * h, ear + 0.1 * h], 1, 0.6);
            const last = sg > 0 ? B.reach(pose, i, [hip[0] + 0.56 * h, hip[1] - 0.1 * h], 1, 0.85) : rest;
            return [0, 1, 2].map((j) => lerp(lerp(lerp(rest[j], neck[j], toNeck), on[j], up), last[j], down));
        };
        const shut = s.dt > 2.1 && s.dt < 3.0;
        fig(g, 'riku', { ...pose, arms: [hand(1), hand(-1)], phones: up > 0.5 ? 'ears' : 'neck', eyes: shut ? 'shut' : 'open', mouth: shut ? 'smile' : 'soft', nod: shut ? 0.05 : 0 });
        if (up > 0.5 && s.dt < 2.2) for (const sg of [-1, 1]) ticks(g, hip[0] + sg * 0.95 * h, ear, 20, 3, sg > 0 ? -0.6 : 2.5);
    }

    // 9 · close on the walkman at his belt: the thumb pushes PLAY on the fill and the reels turn
    function play(g, t, env, s) {
        B.paper(g, C.t2);
        rect(g, -50, 700, W + 100, 500, { fill: C.t1, w: 3 });
        rect(g, -50, 640, W + 100, 70, { fill: C.t3, w: 3 });
        const cx = 700, cy = 610, S = 290, keyX = cx + 0.61 * S, keyTop = cy - 1.36 * S - 0.17 * S;
        const pushed = clamp((t - I.fill) / 0.09), near = ease(clamp(s.dt / (I.fill - s.a - 0.12)));
        const on = t >= I.fill - 1e-6;
        cam(g, 1 + (on ? 0.03 * Math.exp(-(t - I.fill) * 9) : 0), cx, cy, () => {
            P.walkman(g, cx, cy, S, { play: pushed, spin: on ? (twos(t) - I.fill) * 5.5 : 0, lead: true });
            // the thumb (a mitt here: its grip goes through the hand check sheet before the final)
            const tipY = lerp(keyTop - 150, keyTop - 8, near) + pushed * 0.13 * S;
            B.tube(g, [keyX + 330, tipY - 470], [keyX + 26, tipY - 46], 190, 104, C.skin);
            if (on && t < I.fill + 0.3) ticks(g, keyX, keyTop + 10, 70, 5, -2.6);
        });
        if (on) text(g, '▶', 1240, 250, 120, { fill: C.orange, font: 'jp' });
    }

    Board.seg('b1', [
        [sec(0), sec(I.shimmer1), 'The falling star', fallingStar],
        [sec(I.shimmer1), sec(I.tone1), 'Gulls', gulls],
        [sec(I.tone1), sec(I.bass1), 'The town', town],
        [sec(I.bass1), sec(I.shimmer2), 'The avenue lights up', lightsUp],
        [sec(I.shimmer2), sec(I.tone2), 'The video shop', videoShop],
        [sec(I.tone2), sec(34.5), 'The counter', counter],
        [sec(34.5), sec(I.swell), 'The door bell', doorBell],
        [sec(I.swell), sec(40.3), 'Headphones on', headphonesOn],
        [sec(40.3), 25, 'PLAY', play],
    ]);
})();
