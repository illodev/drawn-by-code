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

    // ------------------------------------------------------------------ the night
    // The same dome two hours later (the link and verse 2: the town at night). Its paints are the
    // crossing's night sky (sets/crossing.js NSKY), written for how they must look after the
    // print finish and turned back through it (CelFilm.paint), laid by ELEVATION instead of by
    // screen height so that every view of the town, the tilt-up included, cuts the same dome: deep
    // indigo overhead, violet lower, the last pink-violet band and the town's glow along the
    // horizon (a little higher and warmer where the sun went down). Over it: a faint Milky Way,
    // the stars (twinkling on twos), a few thin clouds lit from below by the town that drift LEFT
    // with the wind, and one small round cloud, a puffy ball lit from below, that crosses them to
    // the RIGHT, slowly, against the wind (ROUND; o.round moves it, or hides it).
    //
    // A view here may carry its own projection (the town's tilt-up is a cylinder, not a pinhole):
    // v.proj(az, el) → [X, Y], v.dome(X, Y) → [az, el], v.top (its painting's top edge, Y).
    const tgt = (hex) => P.C(typeof CelFilm !== 'undefined' && CelFilm.paint ? CelFilm.paint(hex, 'print') : hex);
    const NBED = [[0, '#c49384'], [0.8, '#b07d88'], [2.6, '#8a6386'], [5.8, '#5e4a7a'], [9.8, '#40396c'], [17, '#2f3160'], [27, '#262a52'], [46, '#21254b'], [90, '#1b1e40']];
    let NB = null;
    /** The night sky's paint at a point of the dome (already as it must be painted for the print finish). */
    function nightAt(az, el) {
        NB = NB ?? NBED.map(([e, h]) => [e, tgt(h)]);
        // towards where the sun went down the band climbs a little higher
        const da = Math.abs(((az - SUN + 540) % 360) - 180), k = 1 - smooth(30, 130, da), e = Math.max(0, el) * (1 - 0.28 * k);
        let i = 0;
        while (i < NB.length - 2 && NB[i + 1][0] < e) i++;
        return mix(NB[i][1], NB[i + 1][1], clamp((e - NB[i][0]) / (NB[i + 1][0] - NB[i][0])));
    }
    const projOf = (v) => v.proj ?? ((az, el) => project(v, az, el));
    const domeOf = (v) => v.dome ?? ((X, Y) => dome(v, X, Y));
    const unit = (az, el) => [Math.cos(el * DEG) * Math.sin(az * DEG), Math.sin(el * DEG), Math.cos(el * DEG) * Math.cos(az * DEG)];
    // the Milky Way: a band round the great circle whose pole is MWP, laid low and faint
    const MWP = unit(-150, 18);
    const band = (az, el) => { const d = unit(az, el), s = d[0] * MWP[0] + d[1] * MWP[1] + d[2] * MWP[2]; return Math.exp(-((s / 0.13) ** 2)); };
    const MWC = tgt('#4b4d7e');
    function nightBed(g, v) {
        const top = v.top ?? -40, q = 6, x0 = -40, w = Math.ceil((W + 80) / q), h = Math.ceil((v.cy + 90 - top) / q), dm = domeOf(v), sd = P.seedOf('milky');
        const t = document.createElement('canvas');
        t.width = w;
        t.height = h;
        const tg = t.getContext('2d'), im = tg.createImageData(w, h), d = im.data;
        for (let y = 0, i = 0; y < h; y++) {
            for (let x = 0; x < w; x++, i += 4) {
                const [az, el] = dm(x0 + (x + 0.5) * q, top + (y + 0.5) * q);
                let c = nightAt(az, el);
                const b = band(az, el) * smooth(6, 30, el);
                if (b > 0.01) c = mix(c, MWC, 0.2 * b * (0.55 + 0.45 * P.n2(sd, az / 9, el / 5)) * (0.7 + 0.3 * P.n2(sd + 3, az / 2.5, el / 2)));
                d[i] = c[0];
                d[i + 1] = c[1];
                d[i + 2] = c[2];
                d[i + 3] = 255;
            }
        }
        tg.putImageData(im, 0, 0);
        g.imageSmoothingEnabled = true;
        g.imageSmoothingQuality = 'high';
        g.drawImage(t, x0, top, w * q, h * q);
        P.streaks(g, { x: x0, y: top, w: W + 80, h: v.cy + 60 - top }, {
            seed: 'nsky/' + v.name, n: 240, len: 420, w: 15, dir: 0, spread: 0.015, a: 0.2,
            cols: (x, y, r) => { const [az, el] = dm(x, y + (r() - 0.5) * 60); return tone(nightAt(az, el), (r() - 0.5) * 0.03); },
        });
        // the band's dust of stars too faint to twinkle, and its darker lanes
        const r = P.rng('milky/' + v.name), pj = projOf(v);
        for (let i = 0; i < 2600; i++) {
            const az = r() * 360 - 180, el = Math.asin(r()) / DEG, b = band(az, el), k = r();
            if (k > b || el < 8) continue;
            const [x, y] = pj(az, el);
            if (x < -5 || x > W + 5 || y < top - 5 || y > v.cy) continue;
            P.dab(g, x, y, 1.6 + r() * 1.4, 1.6 + r() * 1.4, 0, '#d9d6e6', { alpha: 0.25 + 0.35 * r() * b, seed: i });
        }
        P.mottle(g, 'nsky/' + v.name, { amp: 6 });
    }
    const NSTARS = (() => { const r = P.rng('town/night-stars'); return Array.from({ length: 900 }, (_, i) => ({ az: r() * 360 - 180, el: Math.asin(0.02 + r() * 0.98) / DEG, s: 0.55 + r() * r() * 1.7, hue: r(), i })); })();
    function nightStars(g, v, t, a = 1) {
        const pj = projOf(v), dd = Math.floor(t * 12 + 1e-6), top = v.top ?? 0;
        for (const s of NSTARS) {
            const da = ((s.az - v.yaw + 540) % 360) - 180;
            if (Math.abs(da) > (v.proj ? 110 : 70) && s.el < 50) continue;
            if (!v.proj && Math.abs(da) > 70) continue;
            const [x, y] = pj(s.az, s.el);
            if (!(x > -10 && x < W + 10 && y > top - 10 && y < v.cy - 3)) continue;
            const out = smooth(2, 14, s.el) * (0.45 + 0.55 * smooth(8, 40, Math.abs(((s.az - SUN + 540) % 360) - 180)) + 0.3 * smooth(20, 50, s.el));
            const tw = P.rng('nst' + s.i + '/' + dd)() < 0.14 ? 0.4 : 1, al = Math.min(1, a * out * tw);
            if (al < 0.04) continue;
            const col = s.hue < 0.1 ? '#d6e2ff' : s.hue > 0.92 ? '#ffe9cc' : '#f4f1e6';
            P.dab(g, x, y, 3 * s.s, 3 * s.s, 0, col, { alpha: 0.9 * al, seed: s.i });
            if (s.s > 1.8) CelFilm.sparkle(g, x, y, 13 * s.s, t, { color: '#fff4ea', alpha: 0.65 * al, twinkle: 0.5, seed: s.i });
        }
    }
    // Thin clouds, high: long dry strokes with a lighter edge underneath where the town lights
    // them. az, el: their middle; w, h in degrees; v: their drift, degrees of azimuth a second
    // (to the LEFT, with the wind).
    const NCLOUDS = [
        { az: 14, el: 47, w: 30, h: 2.6, seed: 'nc-a', v: 2.4 },
        { az: 46, el: 62, w: 24, h: 2.1, seed: 'nc-b', v: 2.8 },
        { az: 66, el: 38, w: 36, h: 3.0, seed: 'nc-c', v: 2.2 },
        { az: -10, el: 31, w: 34, h: 2.4, seed: 'nc-d', v: 2.0 },
        { az: 28, el: 76, w: 20, h: 1.8, seed: 'nc-e', v: 3.2 },
        { az: 30, el: 21, w: 44, h: 1.8, seed: 'nc-f', v: 1.6 },
        { az: 80, el: 18, w: 30, h: 1.6, seed: 'nc-g', v: 1.6 },
        { az: 186, el: 16, w: 40, h: 1.8, seed: 'nc-h', v: 1.6 },
        { az: 160, el: 27, w: 28, h: 2.2, seed: 'nc-i', v: 2.0 },
    ];
    const NCTN = { body: tgt('#363866'), low: tgt('#57507c'), lit: tgt('#7a6488'), dark: tgt('#262a52') };
    function thin(g, w, h, o) {
        const r = P.rng(o.seed), NCT = o.c ?? NCTN;
        for (let k = 0; k < 7; k++) {
            const x0 = (r() - 0.5) * w * 0.55, y0 = (r() - 0.5) * h * 0.8, l = w * (0.35 + r() * 0.4), up = (r() - 0.5) * h * 0.5, th = h * (0.22 + r() * 0.3);
            const pts = [[x0 - l / 2, y0], [x0, y0 + up * 0.4], [x0 + l / 2, y0 + up]];
            P.stroke(g, pts, th, NCT.body, { t0: 0.03, t1: 0.03, alpha: 0.55 + r() * 0.25, seed: o.seed + k });
            P.stroke(g, pts.map((p) => [p[0], p[1] + th * 0.3]), th * 0.45, k % 2 ? NCT.low : NCT.lit, { t0: 0.04, t1: 0.04, alpha: 0.4 + r() * 0.25, seed: o.seed + 'l' + k });
        }
        for (let k = 0; k < 5; k++) {   // the wisps combed out of it
            const x0 = (r() - 0.5) * w * 0.9, y0 = (r() - 0.5) * h, l = w * (0.12 + r() * 0.2);
            P.stroke(g, [[x0 - l / 2, y0], [x0 + l / 2, y0 + (r() - 0.5) * h * 0.3]], h * (0.06 + r() * 0.08), NCT.body, { t0: 0.02, t1: 0.02, alpha: 0.45, seed: o.seed + 'w' + k });
        }
    }
    // The round cloud: a little ball of rounds lit from below by the town's glow (its belly warm,
    // its top cold and nearly the sky), painted as one surface in five paints as the cumulus is.
    // R: its radius in logical units. (Also for the sky's events: Sky.puff.)
    const RT = { deep: tgt('#2b2f5c'), sh: tgt('#3e3c6c'), mid: tgt('#5e4c7c'), lit: tgt('#8c6280'), hi: tgt('#c48a86'), rim: tgt('#6c6a9a') };
    function puff(g, R, o = {}) {
        // (o.wide: how much wider than tall it is: a cumulus sits on a flatter belly, not a ball)
        const r = P.rng(o.seed ?? 'round'), sd = P.seedOf(o.seed ?? 'round'), K = o.k ?? 1, c = o.c ?? RT, L = o.L ?? [0.18, 0.9, 0.42], WD = o.wide ?? 1;
        const box = o.box ?? { x: -R * 1.5 * WD, y: -R * 1.4, w: R * 3 * WD, h: R * 2.8 }, puffs = [];
        puffs.push({ x: 0, y: R * 0.05, rx: R * 0.86, ry: R * 0.74, rz: R * 0.8, z: 0 });
        for (let k = 0; k < 10; k++) {   // the heads round its top half
            const a = -Math.PI * (0.04 + 0.92 * ((k + 0.5 + (r() - 0.5) * 0.4) / 10)), dd = R * (0.44 + 0.14 * r()), rad = R * (0.3 + 0.17 * r());
            puffs.push({ x: Math.cos(a) * dd * 1.12, y: Math.sin(a) * dd * 0.92 - R * 0.06, rx: rad * 1.08, ry: rad, rz: rad, z: R * (0.22 + 0.1 * r()) });
        }
        for (let k = 0; k < 6; k++) {    // flatter rounds along its belly
            const a = Math.PI * (0.12 + 0.76 * ((k + 0.5) / 6)), dd = R * (0.5 + 0.1 * r()), rad = R * (0.22 + 0.08 * r());
            puffs.push({ x: Math.cos(a) * dd * 1.1, y: Math.sin(a) * dd * 0.6 + R * 0.1, rx: rad * 1.4, ry: rad * 0.7, rz: rad, z: R * 0.25 });
        }
        for (const p of puffs.slice(1, 11)) for (let k = 0; k < 3; k++) {   // the cauliflower on the heads
            const a = -Math.PI * (0.1 + 0.8 * r()), rad = p.ry * (0.3 + 0.2 * r());
            puffs.push({ x: p.x + Math.cos(a) * p.rx * 0.78, y: p.y + Math.sin(a) * p.ry * 0.78, rx: rad * 1.1, ry: rad, rz: rad, z: p.z + p.rz * 0.3 });
        }
        if (WD !== 1) for (const p of puffs) { p.x *= WD; p.rx *= 1 + (WD - 1) * 0.6; }
        const pw = Math.max(2, Math.ceil(box.w * K)), ph = Math.max(2, Math.ceil(box.h * K)), N = pw * ph, sig = R * 0.05;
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
        each((p, i, dx, dy, s, d2) => { const z = p.z + p.rz * s, e = (1 - Math.sqrt(d2)) * Math.min(p.rx, p.ry) * K + 0.5; if (z > zb[i]) zb[i] = z; if (e > cov[i]) cov[i] = e; });
        each((p, i, dx, dy, s) => { const wt = Math.exp((p.z + p.rz * s - zb[i]) / sig); ax[i] += (wt * dx * p.rz) / p.rx; ay[i] += (wt * dy * p.rz) / p.ry; az[i] += wt * s; });
        const t = document.createElement('canvas');
        t.width = pw;
        t.height = ph;
        const tg = t.getContext('2d'), im = tg.createImageData(pw, ph), d = im.data;
        const Rs = [c.deep, c.sh, c.mid, c.lit, c.hi], TH = [0.26, 0.44, 0.62, 0.8], SW = 0.03, ln = Math.hypot(L[0], L[1], L[2]);
        for (let py = 0, i = 0; py < ph; py++) {
            for (let px = 0; px < pw; px++, i++) {
                if (cov[i] <= 0) continue;
                const X = box.x + (px + 0.5) / K, Y = box.y + (py + 0.5) / K, nl = Math.hypot(ax[i], ay[i], az[i]) || 1, nx = ax[i] / nl, ny = ay[i] / nl, nz = az[i] / nl;
                const T = 0.5 + 0.5 * (nx * L[0] + ny * L[1] + nz * L[2]) / ln + 0.05 * P.n2(sd, X / (R * 0.22), Y / (R * 0.16)) + 0.015 * P.n2(sd + 5, X / (R * 0.06), Y / (R * 0.06));
                let col = Rs[0];
                for (let j = 0; j < 4; j++) { const u = smooth(TH[j] - SW, TH[j] + SW, T); if (u > 0) col = mix(col, Rs[j + 1], u); }
                const edge = 1 - nz;
                if (ny < -0.2) col = mix(col, c.rim, 0.35 * smooth(0.55, 0.95, edge));   // the sky's cold light on its crown's edge
                const a = clamp(cov[i] * 0.8 + 0.9 * P.n2(sd + 3, X / 6, Y / 6)), j4 = i * 4;
                d[j4] = col[0];
                d[j4 + 1] = col[1];
                d[j4 + 2] = col[2];
                d[j4 + 3] = Math.round(255 * a);
            }
        }
        tg.putImageData(im, 0, 0);
        g.imageSmoothingEnabled = true;
        g.imageSmoothingQuality = 'high';
        g.drawImage(t, box.x, box.y, box.w, box.h);
    }
    // its way across the sky: over the viaduct for the tilt-up (bars 87–89), drifting to the right
    const B87 = typeof Song !== 'undefined' && Song.B ? Song.B(87) : 143.33;
    const ROUND = { at: (t) => ({ az: 19 + 3.0 * (t - B87), el: 60 }), d: 5.4, seed: 'round' };
    const roundOf = (t, o) => (o.round === false ? null : { ...ROUND.at(t), d: ROUND.d, seed: ROUND.seed, ...(typeof o.round === 'function' ? o.round(t) : o.round ?? {}) });
    /** Where the round cloud is on a view's frame at t: { x, y (its middle), R (its radius), az, el, d, seed } or null. */
    function roundAt(v, t, o = {}) {
        const q = roundOf(t, o);
        if (!q) return null;
        const [x, y] = projOf(v)(q.az, q.el), R = (q.d / 2) * v.f * DEG;
        if (x < -R * 2 || x > W + R * 2 || y < (v.top ?? 0) - R * 2 || y > v.cy) return null;
        return { ...q, x, y, R };
    }
    const ROUNDW = 1.3;
    const roundSprite = (env, v, q) => { const R = Math.round(q.R), box = { x: -R * 1.5 * ROUNDW, y: -R * 1.4, w: R * 3 * ROUNDW, h: R * 2.8 }; return Motion.sprite('sky/night/' + v.name + '/' + q.seed + '/' + R, box, env.k, (gg) => puff(gg, R, { seed: q.seed, box, k: env.k, wide: ROUNDW })); };
    /** Light inside the round cloud, as within() does for the dusk clouds. */
    function roundWithin(g, env, v, t, fn, o = {}, op = 'source-over') {
        const q = roundAt(v, t, o);
        if (!q) return;
        const sp = roundSprite(env, v, q), b = sp.box, K = env.k;
        if (!lamp) lamp = document.createElement('canvas');
        lamp.width = sp.canvas.width;
        lamp.height = sp.canvas.height;
        const gg = lamp.getContext('2d');
        gg.setTransform(K, 0, 0, K, -(q.x + b.x) * K, -(q.y + b.y) * K);
        fn(gg, q);
        gg.setTransform(1, 0, 0, 1, 0, 0);
        gg.globalCompositeOperation = 'destination-in';
        gg.drawImage(sp.canvas, 0, 0);
        gg.globalCompositeOperation = 'source-over';
        g.save();
        g.globalCompositeOperation = op;
        g.drawImage(lamp, q.x + b.x, q.y + b.y, b.w, b.h);
        g.restore();
    }
    /**
     * The night sky of a view at t (bed, Milky Way, stars, thin clouds, the round cloud). o:
     *   round     false to leave the round cloud out; { az, el, d } (degrees) or (t) => {…} to put it
     *             somewhere else than its way across the tilt-up (ROUND)
     *   between   (g) => {} drawn after the thin clouds and before the round cloud
     *   stars     0…1, how bright the stars are (1)
     */
    function night(g, env, v, t = 0, o = {}) {
        const top = v.top ?? -40;
        Motion.sprite('sky/night/bed/' + v.name, { x: -40, y: top, w: W + 80, h: v.cy + 90 - top }, env.k, (gg) => nightBed(gg, v)).draw(g);
        nightStars(g, v, t, o.stars ?? 1);
        const pj = projOf(v);
        for (const c of NCLOUDS) {
            const az = c.az - c.v * (t - B87), [x, y] = pj(az, c.el), s = v.f * DEG, w = c.w * s * Math.cos(c.el * DEG) ** 0.5, h = c.h * s;
            const da = ((az - v.yaw + 540) % 360) - 180;
            if (Math.abs(da) > 100 || x + w < -40 || x - w > W + 40 || y < top - h * 2 || y > v.cy) continue;
            const box = { x: -w * 0.75, y: -h * 1.6, w: w * 1.5, h: h * 3.2 };
            g.save();
            g.translate(x, y);
            Motion.sprite('sky/night/' + v.name + '/' + c.seed, box, env.k, (gg) => thin(gg, w, h, { seed: c.seed })).draw(g);
            g.restore();
        }
        if (o.between) o.between(g);
        const q = roundAt(v, t, o);
        if (q) { g.save(); g.translate(q.x, q.y); roundSprite(env, v, q).draw(g); g.restore(); }
    }

    // ------------------------------------------------------------------ first light
    // The same dome at first light (the solo's end and verse 3, bars 131–149), the sun still under
    // the horizon where sets/air.js has it rise (azimuth 158, upstream and a little to the right
    // bank: the summer sun rises in the ENE, the sea is to the west where it set). Laid by elevation
    // in three profiles round the dome, as air.js's morning is, twenty minutes earlier and greyer:
    // towards the sunrise a pale gold band low and cream above it; at right angles a peach-rose low;
    // away from it, over the sea, the Earth's shadow (a blue-grey band on the horizon) under the dusty
    // rose of the anti-twilight arch; overhead a blue-grey. The last stars where it is still dark,
    // thin clouds with their undersides lit gold towards the sunrise and rose away from it. Paints
    // are written as they must land after the print (tgt), as the night's are: the print's cream
    // white and warm cast would turn the cel paints of a blue-grey into a dead grey.
    const DSUN = { az: 158, el: -4 };
    const DEL = [-3, 0, 2, 5, 9, 15, 24, 36, 55, 90];
    const DPROF = [
        ['#867868', '#d4b080', '#d6b689', '#cdb795', '#b8b09e', '#9aa09d', '#7c8a9c', '#6a7a96', '#5a6a8c', '#4b5a80'],
        ['#706a74', '#b8978a', '#bc9d8f', '#b39d95', '#a09a9c', '#8a8b9a', '#767e98', '#67728f', '#5a6888', '#4b5a80'],
        ['#4a5068', '#535a72', '#5c6178', '#79697a', '#8a6f7c', '#7e7085', '#6a6d88', '#5d6787', '#536083', '#4b5a80'],
    ].map((r) => r.map(tgt));
    const DGLOW = tgt('#dab98c');
    /** The sky's paint at first light at a point of the dome. */
    function dawnAt(az, el) {
        const da = Math.abs(((az - DSUN.az + 540) % 360) - 180), e = clamp(el, DEL[0], 90);
        let i = 0;
        while (i < DEL.length - 2 && DEL[i + 1] < e) i++;
        const u = (e - DEL[i]) / (DEL[i + 1] - DEL[i]), row = (k) => mix(DPROF[k][i], DPROF[k][i + 1], u);
        const c = da < 90 ? mix(row(0), row(1), smooth(0, 90, da)) : mix(row(1), row(2), smooth(90, 180, da));
        return mix(c, DGLOW, 0.7 * Math.exp(-((da / 16) ** 2)) * Math.exp(-Math.max(0, el) / 3.5));
    }
    function dawnBed(g, v) {
        const top = v.top ?? -40, q = 6, x0 = -40, w = Math.ceil((W + 80) / q), h = Math.ceil((v.cy + 90 - top) / q), dm = domeOf(v);
        const t = document.createElement('canvas');
        t.width = w;
        t.height = h;
        const tg = t.getContext('2d'), im = tg.createImageData(w, h), d = im.data;
        for (let y = 0, i = 0; y < h; y++) {
            for (let x = 0; x < w; x++, i += 4) {
                const [az, el] = dm(x0 + (x + 0.5) * q, top + (y + 0.5) * q), c = dawnAt(az, el);
                d[i] = c[0];
                d[i + 1] = c[1];
                d[i + 2] = c[2];
                d[i + 3] = 255;
            }
        }
        tg.putImageData(im, 0, 0);
        g.imageSmoothingEnabled = true;
        g.imageSmoothingQuality = 'high';
        g.drawImage(t, x0, top, w * q, h * q);
        P.streaks(g, { x: x0, y: top, w: W + 80, h: v.cy + 60 - top }, {
            seed: 'dsky/' + v.name, n: 260, len: 420, w: 15, dir: 0, spread: 0.015, a: 0.22,
            cols: (x, y, r) => { const [az, el] = dm(x, y + (r() - 0.5) * 60); return tone(dawnAt(az, el), (r() - 0.5) * 0.035); },
        });
        P.mottle(g, 'dsky/' + v.name, { amp: 5 });
    }
    // the last stars: only the brightest, only where the sky is still dark
    const lum = (c) => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255;
    function dawnStars(g, v, t, a = 1) {
        const pj = projOf(v), dd = Math.floor(t * 12 + 1e-6), top = v.top ?? 0;
        for (const s of NSTARS) {
            if (s.s < 1.75) continue;
            const da = ((s.az - v.yaw + 540) % 360) - 180;
            if (!v.proj && Math.abs(da) > 70) continue;
            const [x, y] = pj(s.az, s.el);
            if (!(x > -10 && x < W + 10 && y > top - 10 && y < v.cy - 3)) continue;
            const k = clamp((0.53 - lum(dawnAt(s.az, s.el))) / 0.1) * smooth(8, 22, s.el), tw = P.rng('dst' + s.i + '/' + dd)() < 0.18 ? 0.45 : 1, al = Math.min(1, a * k * tw);
            if (al < 0.05) continue;
            P.dab(g, x, y, 2.6 * s.s, 2.6 * s.s, 0, '#f6f2ea', { alpha: 0.8 * al, seed: s.i });
            if (s.s > 2) CelFilm.sparkle(g, x, y, 10 * s.s, t, { color: '#fff6ee', alpha: 0.45 * al, twinkle: 0.5, seed: s.i });
        }
    }
    // thin clouds at first light: grey-violet bodies, their undersides gold towards the sunrise and
    // rose away from it; they drift left with the wind, slowly (degrees a second)
    const DCLOUDS = [
        { az: 150, el: 7, w: 46, h: 2.2, seed: 'dc-a', v: 0.25 },
        { az: 176, el: 11, w: 30, h: 1.8, seed: 'dc-b', v: 0.3 },
        { az: 128, el: 16, w: 34, h: 2.4, seed: 'dc-c', v: 0.3 },
        { az: 196, el: 21, w: 40, h: 2.6, seed: 'dc-d', v: 0.35 },
        { az: 100, el: 30, w: 30, h: 2.8, seed: 'dc-e', v: 0.4 },
        { az: 60, el: 44, w: 28, h: 2.4, seed: 'dc-f', v: 0.45 },
        { az: 20, el: 26, w: 36, h: 2.2, seed: 'dc-g', v: 0.35 },
        { az: -30, el: 14, w: 42, h: 1.8, seed: 'dc-h', v: 0.3 },
        { az: -80, el: 34, w: 30, h: 2.6, seed: 'dc-i', v: 0.4 },
        { az: -130, el: 18, w: 38, h: 2.0, seed: 'dc-j', v: 0.3 },
        { az: 230, el: 9, w: 40, h: 1.8, seed: 'dc-k', v: 0.25 },
        { az: 140, el: 62, w: 24, h: 2.2, seed: 'dc-l', v: 0.5 },
        { az: -10, el: 70, w: 22, h: 2.0, seed: 'dc-m', v: 0.5 },
    ];
    const B131 = typeof Song !== 'undefined' && Song.B ? Song.B(131) : 215.67;
    const DTN = [['#a09292', '#c4a894', '#d8b688'], ['#6a6a84', '#8a7584', '#a88088']].map((r) => r.map(tgt));
    function dawnTones(az) {
        const k = smooth(20, 150, Math.abs(((az - DSUN.az + 540) % 360) - 180));
        return { body: mix(DTN[0][0], DTN[1][0], k), low: mix(DTN[0][1], DTN[1][1], k), lit: mix(DTN[0][2], DTN[1][2], k) };
    }
    // the round cloud at first light: the paints and the light sets/skyev.js gives it in its 'dawn'
    // world (SkyEv.round, the solo's first light in the same view), so that it is the same cloud
    // from the solo into verse 3
    const RTDL = [0.3, -0.85, 0.22];   // its light, [right, down, towards us]: the sun behind the camera, raised so the crown is lit and the underside in shade
    const RTD = { deep: tgt('#77708a'), sh: tgt('#958a9c'), mid: tgt('#b09e9d'), lit: tgt('#cfa98e'), hi: tgt('#d8b898'), rim: tgt('#d9b89c') };
    const roundSpriteD = (env, v, q) => { const R = Math.round(q.R), box = { x: -R * 1.5 * ROUNDW, y: -R * 1.4, w: R * 3 * ROUNDW, h: R * 2.8 }; return Motion.sprite('sky/dawn/' + v.name + '/' + q.seed + '/' + R, box, env.k, (gg) => puff(gg, R, { seed: q.seed, box, k: env.k, wide: ROUNDW, c: RTD, L: RTDL })); };
    /**
     * The sky of a view at first light (bed, the last stars, thin clouds, the round cloud only when
     * o.round places it). o: { round ({ az, el, d } or (t) => {…}; none by default), between, stars }
     */
    function dawn(g, env, v, t = 0, o = {}) {
        const top = v.top ?? -40;
        Motion.sprite('sky/dawn/bed/' + v.name, { x: -40, y: top, w: W + 80, h: v.cy + 90 - top }, env.k, (gg) => dawnBed(gg, v)).draw(g);
        dawnStars(g, v, t, o.stars ?? 1);
        const pj = projOf(v);
        for (const c of DCLOUDS) {
            const az = c.az - c.v * (t - B131), [x, y] = pj(az, c.el), s = v.f * DEG, w = c.w * s * Math.cos(c.el * DEG) ** 0.5, h = c.h * s;
            const da = ((az - v.yaw + 540) % 360) - 180;
            if ((!v.proj && Math.abs(da) > 100) || x + w < -40 || x - w > W + 40 || y < top - h * 2 || y > v.cy) continue;
            const box = { x: -w * 0.75, y: -h * 1.6, w: w * 1.5, h: h * 3.2 };
            g.save();
            g.translate(x, y);
            Motion.sprite('sky/dawn/' + v.name + '/' + c.seed, box, env.k, (gg) => thin(gg, w, h, { seed: c.seed, c: dawnTones(c.az) })).draw(g);
            g.restore();
        }
        if (o.between) o.between(g);
        const q = o.round ? roundAt(v, t, o) : null;
        if (q) { g.save(); g.translate(q.x, q.y); roundSpriteD(env, v, q).draw(g); g.restore(); }
    }
    return { SUN, CLOUDS, at, project, dome, place, back, within, tones, pc, night, nightAt, puff, ROUND, roundAt, roundWithin, NCLOUDS, dawn, dawnAt, DSUN };
})();
