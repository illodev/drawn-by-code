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
// The manner: an airbrushed bed dragged over with a wide dry brush; cumulus piled from many
// rounds and lit as one volume by the low sun, blocked in with five paints (see cumulus), crisp
// where they grow and coming apart along a level base; long bars low over the horizon
// with the light under them; high cirrus as dry strokes. Each cloud is painted once into a
// sprite and only slides (the wind), as a painted cloud on its own cel layer does.
const Sky = (() => {
    const P = CelPaint, W = 1440, H = 1080, DEG = Math.PI / 180;
    const { clamp, lerp, mix, css, tone } = P;
    // paints are the cel paints themselves: the print finish ages them as a print aged the real
    // ones (they were once pre-compensated for the broadcast finish's pink, which under the print
    // left every light green-grey)
    const pc = (c) => P.C(c);
    const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
    const SUN = 38;
    const STOPS = [0, 3, 7, 13, 21, 32, 50];
    // the zenith a deep dusk blue, as the genre paints it over a sunset (a pale top is what flattened
    // the frame into one haze)
    const WARM = ['#fbd9b5', '#f9c9b6', '#ebbcc5', '#d3abb4', '#8ea2c2', '#7387ad', '#5c6f98'].map(pc);
    const COOL = ['#f3c6cf', '#e7becf', '#dcb7bf', '#cca3ad', '#889cbf', '#6f83aa', '#5a6b97'].map(pc);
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
    // (rim → 1), paler into the air near the horizon. Five paints, from its darkest to its light.
    function tones(az, el) {
        const rim = 1 - smooth(16, 80, Math.abs(az - SUN)), air = clamp(1 - el / 18) * 0.4, sky = at(az, el + 1.5);
        const m = (cool, warm, k = 1) => mix(mix(pc(cool), pc(warm), rim), sky, air * k);
        return { rim, hi: m('#fff3ea', '#fff0cf', 0.3), lit: m('#ffe2d6', '#ffd9b6', 0.5), mid: m('#e9bfcf', '#f5b5a4', 0.8), sh: m('#99adcb', '#bf979f'), deep: m('#7e96b8', '#788fad'), sky };
    }
    // Where the light comes from for a cloud at az, as [right, down, towards us]. The sun is on the
    // horizon: the light is nearly level and comes from its side; a cloud near the sun's own azimuth
    // is lit from behind and keeps only a bright rim. Even with the sun behind us the light is kept
    // to the side and above (designed, not true): lit square on, a cloud has no forms left, only a
    // pale shape with a scalloped edge.
    function lightOf(v, az) {
        const da = SUN - az, k = smooth(12, 95, Math.abs(da));
        const l = [Math.sign(da) * lerp(0.55, 0.8, k), -lerp(0.2, 0.5, k), lerp(-0.45, 0.16, k)], n = Math.hypot(l[0], l[1], l[2]);
        return l.map((x) => x / n);
    }

    // A cumulus w wide and h high standing on y = 0, centred on x = 0, painted as a volume. Its
    // rounds are piled in columns from the base up to a profile with up to three heads (every round
    // rests on another), the lower ones standing in front of the upper ones, with small rounds on
    // the rims of the top ones (a cauliflower's edge) and long flat ones along the base. The pile is
    // then lit point by point as one surface (each point takes the slope of the rounds it lies on,
    // and the shadow of whatever stands between it and the sun) and the light is read off in five
    // paints with narrow joins, as a painter blocks a cloud in: the highlight on the shoulders that
    // face the sun, the light, the body, the shade, and the dark of the base. The edge is crisp where
    // the cloud is growing and comes apart into the air along the base.
    function cumulus(g, w, h, o) {
        const r = P.rng(o.seed), L = o.L, c = o.c, K = o.k ?? 1, box = o.box, sd = P.seedOf(o.seed);
        const heads = [[(r() - 0.5) * 0.7, 1], [(r() - 0.5) * 1.3, 0.5 + r() * 0.3], [(r() - 0.5) * 1.6, 0.3 + r() * 0.2]];
        const top = (u) => {
            let k = 0.26;
            for (const [hu, hh] of heads) k = Math.max(k, hh * Math.exp(-(((u - hu) / 0.32) ** 2)));
            return h * k * Math.max(0, 1 - Math.abs(u) ** 2.6) ** 0.5;
        };
        const cols = Math.round(clamp(o.wd * 0.9, 5, 20)), puffs = [];
        const rimOf = (p, n) => {
            for (let k = 0; k < n; k++) {
                const a = -Math.PI * (0.06 + 0.88 * ((k + 0.2 + 0.6 * r()) / n)), rad = p.ry * (0.22 + 0.26 * r());
                puffs.push({ x: p.x + Math.cos(a) * p.rx * 0.84, y: p.y + Math.sin(a) * p.ry * 0.84, rx: rad * 1.2, ry: rad, rz: rad, z: p.z + p.rz * 0.25 });
            }
        };
        for (let i = 0; i < cols; i++) {
            const u = -0.93 + (1.86 * (i + 0.5 + (r() - 0.5) * 0.6)) / cols, tp = top(u), col = [];
            for (let y = 0, k = 0; y < tp * 0.86 && k < 10; k++) {
                const rad = clamp(lerp(0.19, 0.075, y / h) * h * (0.75 + 0.6 * r()), h * 0.045, Math.max(h * 0.05, tp * 0.7));
                const p = { x: (u * w) / 2 + (r() - 0.5) * rad * 0.8, y: -(y + rad * 0.72), rx: rad * (1.1 + 0.45 * r()), ry: rad * (0.9 + 0.2 * r()) };
                p.rz = (p.rx + p.ry) * 0.42;
                p.z = h * (0.2 * (1 - y / h) + 0.1 * (r() - 0.5));   // the lower rounds stand nearer
                col.push(p);
                y += rad * (0.7 + 0.35 * r());
            }
            puffs.push(...col);
            // small rounds growing out of the face of every large one: a cumulus is a cauliflower
            // all over, not only along its edge
            for (const p of col) {
                if (p.ry < h * 0.07) continue;
                for (let k = 0, n = 1 + Math.floor(r() * 3); k < n; k++) {
                    const a = r() * 6.2832, dd = 0.15 + 0.6 * r(), rad = p.ry * (0.26 + 0.22 * r());
                    puffs.push({ x: p.x + Math.cos(a) * dd * p.rx, y: p.y + Math.sin(a) * dd * p.ry * 0.9, rx: rad * (1.05 + 0.3 * r()), ry: rad, rz: rad * 0.9, z: p.z + p.rz * Math.sqrt(1 - dd * dd) - rad * 0.52 });
                }
            }
            col.forEach((p, k) => { const fromTop = col.length - 1 - k; if (fromTop === 0) rimOf(p, 4); else if (p.ry > h * 0.09 && r() < 0.6) rimOf(p, 3); });
        }
        for (let i = 0, n = Math.round(cols * 0.9); i < n; i++) {   // the base
            const rx = w * (0.05 + r() * 0.09), ry = h * (0.03 + r() * 0.03);
            puffs.push({ x: (r() * 2 - 1) * w * 0.46, y: -ry * (0.5 + r()), rx, ry, rz: ry * 1.6, z: h * (0.12 + 0.12 * r()) });
        }
        // the surface: the nearest round at every point, and the slope there blended across the
        // rounds that meet (so two rounds join in a soft fold, not a crease)
        const pw = Math.max(2, Math.ceil(box.w * K)), ph = Math.max(2, Math.ceil(box.h * K)), N = pw * ph, sig = h * 0.02;
        const zb = new Float32Array(N).fill(-1e9), cov = new Float32Array(N), ax = new Float32Array(N), ay = new Float32Array(N), az = new Float32Array(N);
        const each = (fn) => {
            for (const p of puffs) {
                const x0 = Math.max(0, Math.floor((p.x - p.rx - box.x) * K)), x1 = Math.min(pw - 1, Math.ceil((p.x + p.rx - box.x) * K));
                const y0 = Math.max(0, Math.floor((p.y - p.ry - box.y) * K)), y1 = Math.min(ph - 1, Math.ceil((p.y + p.ry - box.y) * K));
                for (let py = y0; py <= y1; py++) {
                    const dy = (box.y + (py + 0.5) / K - p.y) / p.ry;
                    for (let px = x0; px <= x1; px++) {
                        const dx = (box.x + (px + 0.5) / K - p.x) / p.rx, d2 = dx * dx + dy * dy;
                        if (d2 < 1) fn(p, py * pw + px, dx, dy, Math.sqrt(1 - d2), d2);
                    }
                }
            }
        };
        each((p, i, dx, dy, s, d2) => {
            const z = p.z + p.rz * s, e = (1 - Math.sqrt(d2)) * Math.min(p.rx, p.ry) * K + 0.5;
            if (z > zb[i]) zb[i] = z;
            if (e > cov[i]) cov[i] = e;
        });
        each((p, i, dx, dy, s) => {
            const wt = Math.exp((p.z + p.rz * s - zb[i]) / sig);
            ax[i] += (wt * dx * p.rz) / p.rx;
            ay[i] += (wt * dy * p.rz) / p.ry;
            az[i] += wt * s;
        });
        const t = document.createElement('canvas');
        t.width = pw;
        t.height = ph;
        const tg = t.getContext('2d'), im = tg.createImageData(pw, ph), d = im.data;
        const R = [c.deep, c.sh, c.mid, c.lit, c.hi], TH = [0.2, 0.4, 0.6, 0.85], SW = 0.028;
        const l2 = Math.hypot(L[0], L[1]) || 1, ux = L[0] / l2, uy = L[1] / l2, rise = L[2] / l2;
        const zAt = (X, Y) => { const px = Math.floor((X - box.x) * K), py = Math.floor((Y - box.y) * K); return px < 0 || py < 0 || px >= pw || py >= ph ? -1e9 : zb[py * pw + px]; };
        for (let py = 0, i = 0; py < ph; py++) {
            for (let px = 0; px < pw; px++, i++) {
                if (cov[i] <= 0) continue;
                const X = box.x + (px + 0.5) / K, Y = box.y + (py + 0.5) / K, yb = Y / h;
                const nl = Math.hypot(ax[i], ay[i], az[i]) || 1, nx = ax[i] / nl, ny = ay[i] / nl, nz = az[i] / nl;
                let shd = 0;   // what stands between this point and the sun
                for (const sp of [0.05, 0.11, 0.2]) shd = Math.max(shd, smooth(0, h * 0.045, zAt(X + ux * sp * h, Y + uy * sp * h) - (zb[i] + rise * sp * h)));
                const edge = 1 - nz, face = Math.max(0, nx * ux + ny * uy);
                const T = 0.5 + 0.5 * (nx * L[0] + ny * L[1] + nz * L[2]) - 0.26 * shd - 0.2 * (1 - smooth(0.03, 0.38, -yb))
                    + c.rim * (0.85 * smooth(0.14, 0.62, edge) * face + 0.2 * smooth(0.55, 0.95, edge)) + 0.055 * P.n2(sd, X / (h * 0.11), Y / (h * 0.07)) + 0.012 * P.n2(sd + 5, X / (h * 0.03), Y / (h * 0.03));
                let col = R[0];
                for (let j = 0; j < 4; j++) { const u = smooth(TH[j] - SW, TH[j] + SW, T); if (u > 0) col = mix(col, R[j + 1], u); }
                if (T < 0.5) col = mix(col, c.sky, 0.3 * smooth(0.5, 1, edge) * (1 - face));   // the air in the far edge
                const br = 1 + (T - 0.5) * 0.035;
                const fade = smooth(0.035, -0.06, yb + 0.045 * P.n2(sd + 9, X / (h * 0.16), 0.5) + 0.02 * P.n2(sd + 11, X / (h * 0.045), Y / (h * 0.045)));
                const a = clamp(cov[i] + 1.2 * P.n2(sd + 3, X / 9, Y / 9)) * fade, j4 = i * 4;
                d[j4] = col[0] * br;
                d[j4 + 1] = col[1] * br;
                d[j4 + 2] = col[2] * br;
                d[j4 + 3] = Math.round(255 * a);
            }
        }
        tg.putImageData(im, 0, 0);
        g.imageSmoothingEnabled = true;
        g.imageSmoothingQuality = 'high';
        g.drawImage(t, box.x, box.y, box.w, box.h);
        // wisps let go along the base, dragged level with a dry brush
        for (let i = 0; i < 8; i++) {
            const x0 = (r() * 2 - 1.1) * w * 0.5, l = w * (0.08 + r() * 0.18), y = h * (-0.035 + r() * 0.07);
            P.stroke(g, [[x0, y], [x0 + l * 0.5, y + h * 0.012 * (r() - 0.5)], [x0 + l, y + h * 0.014 * (r() - 0.5)]], h * (0.012 + r() * 0.02), i % 3 ? c.sh : c.deep, { t0: 0.05, t1: 0.05, alpha: 0.45 + r() * 0.3, seed: o.seed + 'w' + i });
        }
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
        { kind: 'cumulus', az: -84, el: 3.4, w: 5.5, h: 1.7, seed: 'row-a', v: 0.07 },
        { kind: 'cumulus', az: -66, el: 4.2, w: 7, h: 2.2, seed: 'row-b', v: 0.08 },
        { kind: 'cumulus', az: -52, el: 3.6, w: 4.6, h: 1.5, seed: 'row-c', v: 0.07 },
        { kind: 'cumulus', az: -41, el: 3.2, w: 6, h: 1.8, seed: 'row-d', v: 0.07 },
        { kind: 'cumulus', az: -77, el: 7.5, w: 24, h: 16, seed: 'tower', v: 0.14 },
        { kind: 'cumulus', az: -43, el: 9, w: 10, h: 5, seed: 'mid-a', v: 0.18 },
        { kind: 'cumulus', az: -63, el: 25, w: 6, h: 2.6, seed: 'puff-b', v: 0.3 },
        { kind: 'cumulus', az: -51, el: 17, w: 13, h: 6.5, seed: 'drifter', v: 0.26, near: true },
        { kind: 'cumulus', az: -37, el: 22, w: 8, h: 3.6, seed: 'puff-a', v: 0.32, near: true },
        // over the river's mouth (the views 'mouth' and 'bank')
        { kind: 'cirrus', az: 6, el: 21, w: 34, h: 4, seed: 'cirrus-b', v: 0.05 },
        { kind: 'bar', az: 14, el: 2.1, w: 30, h: 0.8, seed: 'bar-d', v: 0.05 },
        { kind: 'bar', az: -8, el: 4.6, w: 17, h: 0.6, seed: 'bar-e', v: 0.07 },
        { kind: 'bar', az: 30, el: 5.2, w: 14, h: 0.7, seed: 'bar-f', v: 0.07 },
        { kind: 'cumulus', az: -24, el: 2.7, w: 5, h: 1.5, seed: 'row-e', v: 0.06 },
        { kind: 'cumulus', az: 34, el: 3.1, w: 6.5, h: 2, seed: 'row-f', v: 0.07 },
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
    const spriteOf = (env, v, c, q) => {
        const box = { x: -q.w * 0.72, y: -q.h * 1.35 - 12, w: q.w * 1.44, h: q.h * 1.55 + 24 };
        return Motion.sprite('sky/' + v.name + '/' + c.seed, box, env.k, (gg) => KINDS[c.kind](gg, q.w, q.h, { seed: c.seed, wd: c.w, L: lightOf(v, c.az), c: tones(c.az, c.el), box, k: env.k }));
    };
    function drawCloud(g, env, v, c, t) {
        const q = place(v, c, t);
        if (!q) return;
        g.save();
        g.translate(q.x, q.y);
        spriteOf(env, v, c, q).draw(g);
        g.restore();
    }
    /**
     * Light inside the cloud c: fn(gg) paints in the frame's own units and only what falls on the
     * cloud is kept, so the cloud glows from within and the sky round it does not. With op 'color'
     * the light gives the cloud its colour and leaves it its lights and darks (its forms stay).
     */
    let lamp = null;
    function within(g, env, v, c, t, fn, op = 'source-over') {
        const q = place(v, c, t);
        if (!q) return;
        const sp = spriteOf(env, v, c, q), b = sp.box, K = env.k;
        if (!lamp) lamp = document.createElement('canvas');
        lamp.width = sp.canvas.width;   // (setting the size clears it)
        lamp.height = sp.canvas.height;
        const gg = lamp.getContext('2d');
        gg.setTransform(K, 0, 0, K, -(q.x + b.x) * K, -(q.y + b.y) * K);
        fn(gg);
        gg.setTransform(1, 0, 0, 1, 0, 0);
        gg.globalCompositeOperation = 'destination-in';
        gg.drawImage(sp.canvas, 0, 0);
        gg.globalCompositeOperation = 'source-over';
        g.save();
        g.globalCompositeOperation = op;
        g.drawImage(lamp, q.x + b.x, q.y + b.y, b.w, b.h);
        g.restore();
    }
    // The first stars, high up and away from the sun: pale points that twinkle (now and then one is
    // half out for a drawing), the larger ones with a small cross. The clouds pass in front of them.
    const STARS = (() => { const r = P.rng('first-stars'); return Array.from({ length: 120 }, (_, i) => ({ az: -160 + r() * 250, el: 13 + r() * 36, s: 0.75 + r() * r() * 1.3, i })); })();
    const STAR = pc('#fff6ee');
    function stars(g, v, t) {
        const d = Math.floor(t * 6 + 1e-6);
        for (const s of STARS) {
            if (Math.abs((s.az - v.yaw) * DEG) > 1.2) continue;
            const [x, y] = project(v, s.az, s.el), out = smooth(9, 30, s.el) * (0.25 + 0.75 * smooth(30, 115, Math.abs(s.az - SUN)));
            if (x < -10 || x > W + 10 || y < -10 || out < 0.08) continue;
            const a = out * (P.rng('tw' + s.i + '/' + d)() < 0.18 ? 0.4 : 1);
            P.dab(g, x, y, 4.2 * s.s, 4.2 * s.s, 0, STAR, { alpha: 0.95 * a, seed: s.i });
            if (s.s > 1.3) CelFilm.sparkle(g, x, y, 15 * s.s, t, { color: '#fff4ea', alpha: 0.75 * a, twinkle: 0.5, seed: s.i });
        }
    }
    /**
     * The sky of a view at t. o.between(g) is drawn behind the near clouds and in front of the
     * rest (something falling through the sky).
     */
    function back(g, env, v, t = 0, o = {}) {
        Motion.sprite('sky/bed/' + v.name, { x: -40, y: -40, w: W + 80, h: v.cy + 90 }, env.k, (gg) => bed(gg, v)).draw(g);
        stars(g, v, t);
        for (const c of CLOUDS) if (!c.near) drawCloud(g, env, v, c, t);
        if (o.between) o.between(g);
        for (const c of CLOUDS) if (c.near) drawCloud(g, env, v, c, t);
    }
    return { SUN, CLOUDS, at, project, dome, place, back, within, tones, pc };
})();
