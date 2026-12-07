// i-ran · the town's sky at dusk, painted in gouache. Global: Sky. Needs CelPaint and CelFilm.
//
// The sky is a dome (azimuth and elevation in degrees) that any of the town's cameras looks at,
// so the same cloud is the same cloud in every view. Azimuth 0 is down the river to the sea,
// positive to the right; the sun has gone down at SUN, a little right of the river's mouth.
//
// MEASURED on the user's reference of a pastel street (kept out of the repo): the sky is one
// pink (#f7a6c9; 5–95 % #dc89ad…#ffb1d3), the far buildings a paler pink-lilac wash under a thin
// line (#e590ba), the pavement #f8cdcb. Everything lives between pink and lilac, light and low
// in contrast, and nothing in it is grey. Here the same family an hour later: periwinkle
// overhead, lilac, pink, and peach where the sun went down. Colours are written as they should
// land on screen and painted with CelFilm.paint (the broadcast finish turns white into pink).
//
// The manner: an airbrushed bed dragged over with a wide dry brush; cumulus built from many
// uneven rounds, each painted in three hard-edged tones (shade, body, light) with the lower
// rounds standing in front of the upper ones, on a flat base; long bars low over the horizon
// with the light under them; high cirrus as dry strokes. Each cloud is painted once into a
// sprite and only slides (the wind), as a painted cloud on its own cel layer does.
const Sky = (() => {
    const P = CelPaint, W = 1440, H = 1080, DEG = Math.PI / 180;
    const { clamp, lerp, mix, css, tone } = P;
    const pc = (c) => P.C(CelFilm.paint(c));
    const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
    const SUN = 38;
    const STOPS = [0, 3, 7, 13, 21, 32, 50];
    const WARM = ['#fbd9b5', '#f9c9b6', '#f3b9c4', '#dfb0d2', '#bfa9d8', '#9da2d4', '#8793c9'].map(pc);
    const COOL = ['#f3c6cf', '#eebbd0', '#e2b3d3', '#ccabd6', '#b0a5d6', '#959ed2', '#8090c6'].map(pc);
    const GLOW = pc('#ffeccd');
    /** The sky's paint at a point of the dome. */
    function at(az, el) {
        const da = Math.abs(az - SUN), k = smooth(25, 110, da), e = clamp(el, 0, 50);
        let i = 0;
        while (i < STOPS.length - 2 && STOPS[i + 1] < e) i++;
        const u = (e - STOPS[i]) / (STOPS[i + 1] - STOPS[i]);
        const c = mix(mix(WARM[i], WARM[i + 1], u), mix(COOL[i], COOL[i + 1], u), k);
        return mix(c, GLOW, 0.75 * Math.exp(-((da / 24) ** 2)) * Math.exp(-e / 4.5));
    }
    // a view is { name, yaw, f, cy }: the town's camera (level, heading yaw, horizon at cy)
    const project = (v, az, el) => { const a = (az - v.yaw) * DEG; return [W / 2 + v.f * Math.tan(a), v.cy - (v.f * Math.tan(el * DEG)) / Math.cos(a)]; };
    const dome = (v, X, Y) => [v.yaw + Math.atan((X - W / 2) / v.f) / DEG, Math.atan((v.cy - Y) / Math.hypot(v.f, X - W / 2)) / DEG];

    // ------------------------------------------------------------------ the bed
    function bed(g, v) {
        const q = 6, x0 = -40, y0 = -40, w = Math.ceil((W + 80) / q), h = Math.ceil((v.cy + 90) / q);
        const t = document.createElement('canvas');
        t.width = w;
        t.height = h;
        const tg = t.getContext('2d'), im = tg.createImageData(w, h), d = im.data;
        for (let y = 0, i = 0; y < h; y++) {
            for (let x = 0; x < w; x++, i += 4) {
                const [az, el] = dome(v, x0 + (x + 0.5) * q, y0 + (y + 0.5) * q), c = at(az, el);
                d[i] = c[0];
                d[i + 1] = c[1];
                d[i + 2] = c[2];
                d[i + 3] = 255;
            }
        }
        tg.putImageData(im, 0, 0);
        g.imageSmoothingEnabled = true;
        g.imageSmoothingQuality = 'high';
        g.drawImage(t, x0, y0, w * q, h * q);
        // the wide brush that laid it: long level strokes of the neighbouring tones
        P.streaks(g, { x: x0, y: y0, w: W + 80, h: v.cy + 60 }, {
            seed: 'sky/' + v.name, n: 300, len: 420, w: 15, dir: 0, spread: 0.015, a: 0.26,
            cols: (x, y, r) => { const [az, el] = dome(v, x, y + (r() - 0.5) * 70); return tone(at(az, el), (r() - 0.5) * 0.02); },
        });
        P.mottle(g, 'sky/' + v.name, { amp: 7 });
    }

    // ------------------------------------------------------------------ clouds
    const trace = (g, pts) => {
        const n = pts.length;
        for (let i = 0; i < n; i++) {
            const p = pts[i], q = pts[(i + 1) % n], r2 = pts[(i + 2) % n];
            if (i === 0) g.moveTo((p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
            g.quadraticCurveTo(q[0], q[1], (q[0] + r2[0]) / 2, (q[1] + r2[1]) / 2);
        }
        g.closePath();
    };
    const blob = (g, pts, col) => { g.beginPath(); trace(g, pts); if (col) { g.fillStyle = css(col); g.fill(); } };
    // an uneven round: points round an ellipse, each pushed in or out
    const round = (cx, cy, rx, ry, seed, n = 11, j = 0.12) => {
        const r = P.rng(seed), ph = r() * 6.283;
        return Array.from({ length: n }, (_, i) => { const a = ph + (i / n) * 6.283, k = 1 + (r() - 0.5) * 2 * j; return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]; });
    };
    const shift = (pts, dx, dy, s, cx, cy) => pts.map((p) => [cx + (p[0] - cx) * s + dx, cy + (p[1] - cy) * s + dy]);

    // The paints of a cloud where it hangs: warmer and more against the light towards the sun
    // (rim → 1: thin lights, more shade), paler into the air near the horizon.
    function tones(az, el) {
        const rim = 1 - smooth(16, 80, Math.abs(az - SUN)), air = clamp(1 - el / 18) * 0.4, sky = at(az, el + 1.5);
        const m = (cool, warm, k = 1) => mix(mix(pc(cool), pc(warm), rim), sky, air * k);
        return { rim, lit: m('#ffe9dc', '#ffe8c6', 0.5), mid: m('#f4c6d0', '#f8c2ae'), sh: m('#bba9d3', '#c09fc2'), deep: m('#9f93c6', '#a98ab8'), sky };
    }
    // where the light comes from on screen, for a cloud at (az, el) drawn at (X, Y)
    function lightOf(v, az) {
        const da = SUN - az;
        const l = Math.abs(da) > 70 ? [Math.sign(da) * 0.62, -0.78] : [Math.sign(da) * lerp(0.5, 0.86, Math.abs(da) / 70), -lerp(0.3, 0.6, Math.abs(da) / 70)];
        const n = Math.hypot(l[0], l[1]);
        return [l[0] / n, l[1] / n];
    }

    // A cumulus w wide and h high standing on y = 0, centred on x = 0. Its rounds are piled in
    // columns from the base up to the profile (so every round rests on another); the whole pile
    // is one silhouette in the shade tone, and the body and the light are the same pile pushed
    // towards the light and shrunk, so the shade is one margin on the side away from the light.
    // A few rounds of the lower half then stand in front of the mass as bulges of their own.
    function cumulus(g, w, h, o) {
        const r = P.rng(o.seed), L = o.L, c = o.c, rim = c.rim;
        const heads = [[(r() - 0.5) * 0.7, 1], [(r() - 0.5) * 1.3, 0.5 + r() * 0.3], [(r() - 0.5) * 1.6, 0.3 + r() * 0.2]];
        const top = (u) => {
            let k = 0.26;
            for (const [hu, hh] of heads) k = Math.max(k, hh * Math.exp(-(((u - hu) / 0.32) ** 2)));
            return h * k * Math.max(0, 1 - Math.abs(u) ** 2.6) ** 0.5;
        };
        const cols = Math.round(clamp(o.wd * 0.9, 5, 20)), puffs = [];
        for (let i = 0; i < cols; i++) {
            const u = -0.93 + (1.86 * (i + 0.5 + (r() - 0.5) * 0.6)) / cols, tp = top(u), col = [];
            for (let y = 0, k = 0; y < tp * 0.86 && k < 10; k++) {
                const rad = clamp(lerp(0.19, 0.075, y / h) * h * (0.75 + 0.6 * r()), h * 0.045, Math.max(h * 0.05, tp * 0.7));
                const p = { x: (u * w) / 2 + (r() - 0.5) * rad * 0.8, y: -(y + rad * 0.72), rx: rad * (1.1 + 0.45 * r()), ry: rad * (0.9 + 0.2 * r()), v: y / h, col: i };
                p.shape = round(p.x, p.y, p.rx, p.ry, o.seed + '/' + i + '/' + k);
                col.push(p);
                y += rad * (0.7 + 0.35 * r());
            }
            col.forEach((p, k) => { p.top = col.length - 1 - k; });
            puffs.push(...col);
        }
        // small rounds on the upper rim of a round: the edge of a cumulus is a cauliflower's, never a row of balls
        const lobes = (p, n, seed) => Array.from({ length: n }, (_, k) => {
            const a = -Math.PI * (0.1 + 0.8 * ((k + 0.2 + 0.6 * r()) / n)), rad = p.ry * (0.24 + 0.24 * r()), lx = p.x + Math.cos(a) * p.rx * 0.84, ly = p.y + Math.sin(a) * p.ry * 0.84;
            return { x: lx, y: ly, rx: rad * 1.2, ry: rad, v: p.v, top: 0, col: p.col, lobe: true, shape: round(lx, ly, rad * 1.2, rad, seed + '/l' + k, 9, 0.1) };
        });
        for (const p of [...puffs]) if (p.top === 0 || (p.top === 1 && p.ry > h * 0.1)) puffs.push(...lobes(p, 3, o.seed + '/' + p.col + '/' + p.top));
        // the pile, or a part of it, pushed k heights towards the light
        const pile = (k, sel) => { g.beginPath(); for (const p of puffs) if (!sel || sel(p)) trace(g, k ? shift(p.shape, L[0] * h * k, L[1] * h * k, 1, p.x, p.y) : p.shape); };
        // the base: nearly level, wavering
        const bs = P.seedOf(o.seed + '/base'), baseY = (x) => h * (0.02 + 0.05 * P.n1(bs, (x / w) * 9) + 0.02 * P.n1(bs + 3, (x / w) * 31));
        g.save();
        g.beginPath();
        g.moveTo(-w, -h * 1.7);
        g.lineTo(w, -h * 1.7);
        for (let x = w; x >= -w; x -= w / 60) g.lineTo(x, baseY(x));
        g.closePath();
        g.clip();
        // the whole pile in shade; the body is the pile pushed towards the light (one margin of shade
        // on the side away from it); the light is only the crown: the top rounds of every column
        pile(0);
        g.fillStyle = css(c.sh);
        g.fill();
        g.save();
        pile(0);
        g.clip();
        pile(lerp(0.03, 0.075, rim));
        g.fillStyle = css(c.mid);
        g.fill();
        pile(lerp(0.075, 0.13, rim), (p) => p.top <= (rim > 0.55 ? 0 : 1));
        g.fillStyle = css(c.lit);
        g.fill();
        // bulges: a few big rounds of the body stand in front of the mass, each with its own crown,
        // a crescent of shade behind it and the light on its near shoulder
        const front = [];
        for (const p of puffs.filter((q) => !q.lobe && q.top >= 2 && q.v > 0.04 && q.v < 0.55 && q.ry > h * 0.085).sort((a, b) => b.rx - a.rx)) {
            if (front.length >= Math.round(cols * 0.4)) break;
            if (front.every((q) => Math.hypot((q.x - p.x) / (q.rx + p.rx), (q.y - p.y) / (q.ry + p.ry)) > 0.62)) front.push(p);
        }
        front.sort((a, b) => a.y - b.y).forEach((p) => {
            const cl = [p.shape, ...lobes(p, 3, o.seed + '/b' + p.col + p.top).map((q) => q.shape)];
            const all = (dx, dy) => { g.beginPath(); for (const sp of cl) trace(g, dx || dy ? shift(sp, dx, dy, 1, 0, 0) : sp); };
            all(-L[0] * p.ry * 0.17, -L[1] * p.ry * 0.17 + p.ry * 0.1);
            g.fillStyle = css(c.sh);
            g.fill();
            all(0, 0);
            g.fillStyle = css(c.mid);
            g.fill();
            g.save();
            all(0, 0);
            g.clip();
            all(L[0] * p.ry * 0.3, L[1] * p.ry * 0.3);
            g.fillStyle = css(c.lit);
            g.fill();
            g.restore();
        });
        // the underside: a band of shade along the base, a darker one under it
        for (const [k, col] of [[0.11, c.sh], [0.035, c.deep]]) {
            g.beginPath();
            g.moveTo(-w, h * 0.2);
            for (let x = -w; x <= w; x += w / 30) g.lineTo(x, -h * k * (0.75 + 0.5 * P.n1(P.seedOf(o.seed + k), (x / w) * 9)));
            g.lineTo(w, h * 0.2);
            g.closePath();
            g.fillStyle = css(col);
            g.fill();
        }
        g.restore();
        g.restore();
    }
    // A bar of cloud low over the horizon, w long and th thick about y = 0: the light under it.
    function bar(g, w, th, o) {
        const r = P.rng(o.seed), c = o.c, n = 3 + Math.floor(r() * 3);
        for (let k = 0; k < n; k++) {
            const x0 = -w / 2 + r() * w * 0.34, x1 = w / 2 - r() * w * 0.34, y = (r() - 0.5) * th * 1.5;
            const pts = [[x0, y], [(x0 + x1) / 2, y + (r() - 0.5) * th * 0.6], [x1, y + (r() - 0.5) * th * 0.5]], tw = th * (0.5 + r() * 0.8);
            P.stroke(g, pts.map((q) => [q[0], q[1] - tw * 0.22]), tw * 0.8, c.sh, { t0: 0.04, t1: 0.04, seed: o.seed + 's' + k });
            P.stroke(g, pts, tw, c.mid, { t0: 0.04, t1: 0.04, seed: o.seed + k });
        }
        for (let k = 0; k < 4; k++) {
            const x0 = -w * 0.44 + r() * w * 0.4, l = w * (0.18 + r() * 0.3), y = th * (0.2 + r() * 0.6);
            P.stroke(g, [[x0, y], [x0 + l / 2, y + th * 0.1], [x0 + l, y - th * 0.05]], th * (0.25 + r() * 0.2), c.lit, { t0: 0.04, t1: 0.04, seed: o.seed + 'l' + k });
        }
    }
    // High cirrus: a few long dry strokes combed one way.
    function cirrus(g, w, h, o) {
        const r = P.rng(o.seed), c = o.c;
        for (let k = 0; k < 9; k++) {
            const x0 = (r() - 0.5) * w * 0.8, y0 = (r() - 0.5) * h, l = w * (0.2 + r() * 0.3), up = -h * (0.15 + r() * 0.3);
            P.stroke(g, [[x0 - l / 2, y0], [x0, y0 + up * 0.35], [x0 + l / 2, y0 + up]], h * (0.05 + r() * 0.07), k % 3 ? c.lit : c.mid, { t0: 0.02, t1: 0.02, alpha: 0.5 + r() * 0.3, seed: o.seed + k });
        }
    }
    const KINDS = { cumulus, bar, cirrus };

    // az, el: the middle of the cloud's base; w, h in degrees; v: its drift, degrees of azimuth a
    // second (the wind comes in from the sea's right); near: in front of whatever falls from the sky
    const CLOUDS = [
        // inland, over the town (the view 'sky')
        { kind: 'cirrus', az: -55, el: 28, w: 30, h: 4.5, seed: 'cirrus-a', v: 0.05 },
        { kind: 'bar', az: -80, el: 2.0, w: 18, h: 0.6, seed: 'bar-c', v: 0.07 },
        { kind: 'bar', az: -57, el: 3.2, w: 26, h: 0.9, seed: 'bar-a', v: 0.07 },
        { kind: 'bar', az: -41, el: 5.6, w: 15, h: 0.7, seed: 'bar-b', v: 0.09 },
        { kind: 'cumulus', az: -77, el: 7.5, w: 24, h: 16, seed: 'tower', v: 0.14 },
        { kind: 'cumulus', az: -63, el: 25, w: 6, h: 2.6, seed: 'puff-b', v: 0.3 },
        { kind: 'cumulus', az: -51, el: 17, w: 13, h: 6.5, seed: 'drifter', v: 0.26, near: true },
        { kind: 'cumulus', az: -37, el: 22, w: 8, h: 3.6, seed: 'puff-a', v: 0.32, near: true },
        // over the river's mouth (the views 'mouth' and 'bank')
        { kind: 'cirrus', az: 6, el: 21, w: 34, h: 4, seed: 'cirrus-b', v: 0.05 },
        { kind: 'bar', az: 14, el: 2.1, w: 30, h: 0.8, seed: 'bar-d', v: 0.05 },
        { kind: 'bar', az: -8, el: 4.6, w: 17, h: 0.6, seed: 'bar-e', v: 0.07 },
        { kind: 'bar', az: 30, el: 5.2, w: 14, h: 0.7, seed: 'bar-f', v: 0.07 },
        { kind: 'cumulus', az: 5, el: 3.4, w: 9, h: 2.8, seed: 'low', v: 0.09 },
        { kind: 'cumulus', az: -13, el: 6.5, w: 25, h: 13.5, seed: 'bank', v: 0.14 },
        { kind: 'cumulus', az: 21, el: 10.5, w: 13, h: 6, seed: 'gold', v: 0.22 },
        { kind: 'cumulus', az: -30, el: 16, w: 7, h: 3, seed: 'puff-c', v: 0.28 },
        { kind: 'cumulus', az: 9, el: 18.5, w: 6, h: 2.5, seed: 'puff-d', v: 0.3 },
    ];
    /** Where a cloud is on a view's frame at t: { x, y (its base's middle), w, h } in logical units, or null if out of sight. */
    function place(v, c, t = 0) {
        const az = c.az - c.v * t, a = (az - v.yaw) * DEG;
        if (Math.abs(a) > 1.25) return null;
        const [x, y] = project(v, az, c.el), s = v.f * DEG, w = c.w * s, h = c.h * s;
        if (x + w * 0.7 < -20 || x - w * 0.7 > W + 20 || y - h * 1.3 > v.cy + 40) return null;
        return { x, y, w, h };
    }
    function drawCloud(g, env, v, c, t) {
        const q = place(v, c, t);
        if (!q) return;
        const box = { x: -q.w * 0.72, y: -q.h * 1.35 - 12, w: q.w * 1.44, h: q.h * 1.55 + 24 };
        const sp = Motion.sprite('sky/' + v.name + '/' + c.seed, box, env.k, (gg) => KINDS[c.kind](gg, q.w, q.h, { seed: c.seed, wd: c.w, L: lightOf(v, c.az), c: tones(c.az, c.el) }));
        g.save();
        g.translate(q.x, q.y);
        sp.draw(g);
        g.restore();
    }
    /**
     * The sky of a view at t. o.between(g) is drawn behind the near clouds and in front of the
     * rest (something falling through the sky).
     */
    function back(g, env, v, t = 0, o = {}) {
        Motion.sprite('sky/bed/' + v.name, { x: -40, y: -40, w: W + 80, h: v.cy + 90 }, env.k, (gg) => bed(gg, v)).draw(g);
        for (const c of CLOUDS) if (!c.near) drawCloud(g, env, v, c, t);
        if (o.between) o.between(g);
        for (const c of CLOUDS) if (c.near) drawCloud(g, env, v, c, t);
    }
    return { SUN, CLOUDS, at, project, dome, place, back, tones, pc };
})();
