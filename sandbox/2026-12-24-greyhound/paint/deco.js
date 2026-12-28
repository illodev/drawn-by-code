// Art-deco airbrush: the paint of «The race». Global: Deco. Needs engine/core.js and galga.js.
//
// What this manner really does (Cassandre, Broders, Otis Shepard, streamline hood ornaments):
//  1. Edges. Every shape is a frisket: cut with a knife on one side, and on the other it dies
//     away in fine spray. There is no outline; an edge exists because two tones meet there.
//  2. Light. One floodlight. A volume goes, without a break, from a clean blown highlight
//     through its own colour to a near-black core, and comes back a little in reflected light.
//  3. Colour in shadow. Shadows are midnight navy, never grey nor a darker version of the
//     colour; the light that comes back into them is teal from the sky, brass from the sand.
//  4. Texture. The spray itself: droplets, sparse and visible where a fade ends, invisible
//     where it is dense; coarser in the backgrounds. Then the sheet: litho ink on toothed paper.
//  5. What it simplifies. Small anatomy goes; the long curves stay and are exaggerated by the
//     light. Repetition (the same profile again, paler) stands for speed. A crowd is a rhythm
//     of hat brims. Chrome is a landscape: sky, a black horizon, ground.
//  6. What it never does. No flat fill, no line round a form, no scribble, no lens flare, no
//     neon; no more than a handful of inks; no detail that fights the big diagonal.
const Deco = (() => {
    const C = {
        ink: '#050914', night: '#0a1430', navy: '#13244e', blue: '#254478', haze: '#6f8db0',
        ivory: '#f8ecd2', white: '#fffdf6', bronze: '#4b2410', brass: '#b87a2c', gold: '#e6ab41', straw: '#f8d98c',
        red: '#c8161d', teal: '#2f9298',
    };
    const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
    const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
    const lerp = (a, b, t) => a + (b - a) * t;
    const rgb = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
    const rgba = (h, a = 1) => `rgba(${rgb(h).join(',')},${a})`;
    const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return '#' + p.map((v, i) => Math.round(lerp(v, q[i], t)).toString(16).padStart(2, '0')).join(''); };
    // A colour ramp as a table: R(t, out) writes r, g, b.
    const N = 1023;
    function ramp(stops) {
        const T = new Float32Array((N + 1) * 3), s = stops.map(([t, c]) => [t, rgb(c)]);
        for (let i = 0; i <= N; i++) {
            const t = i / N; let j = 0; while (j < s.length - 2 && t > s[j + 1][0]) j++;
            const [t0, a] = s[j], [t1, b] = s[j + 1], u = clamp((t - t0) / (t1 - t0));
            for (let c = 0; c < 3; c++) T[i * 3 + c] = lerp(a[c], b[c], u);
        }
        return (t, o) => { const i = (t <= 0 ? 0 : t >= 1 ? N : (t * N) | 0) * 3; o[0] = T[i]; o[1] = T[i + 1]; o[2] = T[i + 2]; return o; };
    }
    const cv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
    const ctx = (c) => c.getContext('2d', { willReadFrequently: true });
    const poly = (pts, close = true) => (g) => { pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); if (close) g.closePath(); };

    // ---- noise ---------------------------------------------------------------------
    const hash = (x, y, s) => { let h = (Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 1911520717)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
    function noise(x, y, s = 0) {
        const xi = Math.floor(x), yi = Math.floor(y); let u = x - xi, v = y - yi; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
        const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
        return a + (b - a) * u + (c + (d - c) * u - a - (b - a) * u) * v;
    }
    // The droplets: a field of thresholds. Paint of density a covers the pixels where a > T,
    // so a thin spray is a few round droplets and a dense one a closed film.
    const FS = 2048;
    let field = null, fieldKey = 0;
    function droplets(px) {
        if (field && fieldKey === px) return field;
        const n = FS * FS, r = Motion.rng('deco-droplets'), a = new Float32Array(n), b = new Float32Array(n), M = FS - 1;
        for (let i = 0; i < n; i++) a[i] = r();
        const w = clamp(px * 0.24, 0.05, 1), q = 1 + 2 * w;
        for (let y = 0; y < FS; y++) for (let x = 0; x < FS; x++) b[y * FS + x] = (a[y * FS + x] + w * (a[y * FS + ((x + 1) & M)] + a[y * FS + ((x - 1) & M)])) / q;
        for (let y = 0; y < FS; y++) for (let x = 0; x < FS; x++) a[y * FS + x] = (b[y * FS + x] + w * (b[((y + 1) & M) * FS + x] + b[((y - 1) & M) * FS + x])) / q;
        const H = new Uint32Array(4096); for (let i = 0; i < n; i++) H[(a[i] * 4095) | 0]++;
        const cdf = new Float32Array(4096); let c = 0; for (let i = 0; i < 4096; i++) { cdf[i] = (c + H[i] / 2) / n; c += H[i]; }
        for (let i = 0; i < n; i++) a[i] = cdf[(a[i] * 4095) | 0];
        // the big ones, that land first and sit apart
        for (let k = 0; k < n / 700; k++) {
            const cx = r() * FS, cy = r() * FS, R = px * (0.6 + 1.1 * r() ** 4), t = 0.02 + 0.5 * r(), e = Math.ceil(R + 1);
            for (let j = -e; j <= e; j++) for (let i = -e; i <= e; i++) { const d = Math.hypot(Math.floor(cx) + i - cx, Math.floor(cy) + j - cy) - R; if (d > 0.7) continue; const p = ((Math.floor(cy) + j) & M) * FS + ((Math.floor(cx) + i) & M); a[p] = Math.min(a[p], t + Math.max(0, d) * 0.6); }
        }
        fieldKey = px; field = a;
        return a;
    }

    // ---- the studio: sheets, friskets and the airbrush ---------------------------------
    // env: the scene's. margin: how much every plate bleeds past the frame, in units.
    function studio(env, { margin = 48 } = {}) {
        const k = env.k, W = env.W, H = env.H, m = margin, px = k / 1.2, T = droplets(px);
        const A = { env, k, W, H, m, px, T };
        const dot = (x, y, o) => T[((y + o * 389) & (FS - 1)) * FS + ((x + o * 797) & (FS - 1))];
        A.dot = dot;
        A.sheet = (box) => {
            const [x, y, w, h] = box ?? [-m, -m, W + 2 * m, H + 2 * m], c = cv(w * k, h * k), g = ctx(c);
            g.setTransform(k, 0, 0, k, -x * k, -y * k);
            return { c, g, x, y, w: c.width / k, h: c.height / k };
        };
        A.show = (g, s) => g.drawImage(s.c, s.x, s.y, s.w, s.h);
        // One pass of the airbrush on a sheet. draw(q) paints density (alpha) in any way; `cut`
        // is the frisket (a path); the droplets come from `grain` 0..1 (how much of the paint
        // is droplets and not film). Without `color` the colours of draw are kept.
        let seed = 1;
        A.spray = (s, draw, { color, grain = 0.4, cut, out, alpha = 1, box, mode = 'source-over' } = {}) => {
            const t = A.sheet(box ? [Math.floor(box[0]), Math.floor(box[1]), Math.ceil(box[2]), Math.ceil(box[3])] : [s.x, s.y, s.w, s.h]), q = t.g, o = seed++;
            draw(q);
            q.setTransform(k, 0, 0, k, -t.x * k, -t.y * k); q.globalAlpha = 1; q.filter = 'none'; q.shadowBlur = 0;
            if (cut) { q.globalCompositeOperation = 'destination-in'; q.fillStyle = '#000'; q.beginPath(); cut(q); q.fill(); }
            if (out) { q.globalCompositeOperation = 'destination-out'; q.fillStyle = '#000'; q.beginPath(); out(q); q.fill(); }
            const w = t.c.width, h = t.c.height, im = q.getImageData(0, 0, w, h), d = im.data, c = color ? rgb(color) : null;
            for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
                let a = d[i + 3]; if (!a) continue;
                a *= alpha / 255;
                const e = clamp((a - (0.08 + 0.84 * dot(x, y, o))) * 6.25 + 0.5), f = a + (e - a) * grain * (0.25 + 0.75 * (1 - a) ** 1.5);
                d[i + 3] = f * 255 + (T[(i >> 2) & 4194303] - 0.5) * 0.9;
                if (c) { d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; }
            }
            q.globalCompositeOperation = 'source-over'; q.putImageData(im, 0, 0);
            s.g.save(); s.g.globalCompositeOperation = mode; s.g.drawImage(t.c, t.x, t.y, t.w, t.h); s.g.restore();
            return s;
        };
        // Densities: a straight fade and a round one, eased so that no edge shows at the ends.
        const stops = (g, a0, a1, p) => { for (let i = 0; i <= 14; i++) { const u = i / 14, e = Math.pow(u * u * (3 - 2 * u), p); g.addColorStop(u, `rgba(0,0,0,${lerp(a0, a1, e)})`); } return g; };
        A.fade = (x0, y0, x1, y1, a0 = 1, a1 = 0, p = 1) => (q) => { q.fillStyle = stops(q.createLinearGradient(x0, y0, x1, y1), a0, a1, p); q.fillRect(-m, -m, W + 2 * m, H + 2 * m); };
        A.pool = (x, y, r, o = {}) => (q) => {
            q.save(); q.translate(x, y); q.rotate(o.rot ?? 0); q.scale(1, o.ry ? o.ry / r : 1);
            q.fillStyle = stops(q.createRadialGradient(0, 0, o.r0 ?? 0, 0, 0, r), o.a0 ?? 1, o.a1 ?? 0, o.p ?? 1);
            q.beginPath(); q.arc(0, 0, o.fill ? 4000 : r, 0, 7); q.fill(); q.restore();
        };
        // Paint that hugs one edge of a shape: dense at the knife cut, gone `w` units inside.
        // dir: where the cut edge looks (the shape's own mask, pushed the other way, is taken off).
        A.edge = (path, w, dir = [0, -1], a = 1) => (q) => {
            q.save(); q.fillStyle = '#000'; q.beginPath(); path(q); q.fill();
            q.globalCompositeOperation = 'destination-out'; q.filter = `blur(${w * 0.45 * k}px)`;
            q.translate(-dir[0] * w * 0.75, -dir[1] * w * 0.75); q.beginPath(); path(q); q.fill(); q.restore();
            if (a < 1) { q.save(); q.globalCompositeOperation = 'destination-in'; q.fillStyle = `rgba(0,0,0,${a})`; q.fillRect(-m, -m, W + 2 * m, H + 2 * m); q.restore(); }
        };
        // Every pixel of a sheet through a function of its place: fn(x, y, out) → alpha 0..1.
        // Units in, colour out; the droplets shake the tone, `amp` in 0..255 steps.
        A.per = (s, box, fn, amp = 5) => {
            const x0 = Math.max(0, Math.floor((box[0] - s.x) * k)), y0 = Math.max(0, Math.floor((box[1] - s.y) * k)), w = Math.min(s.c.width - x0, Math.ceil(box[2] * k)), h = Math.min(s.c.height - y0, Math.ceil(box[3] * k));
            const t = cv(w, h), q = ctx(t), im = q.createImageData(w, h), d = im.data, o = [0, 0, 0], sd = seed++;
            for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
                const a = fn(s.x + (x0 + x + 0.5) / k, s.y + (y0 + y + 0.5) / k, o, x, y); if (a <= 0) continue;
                const e = (dot(x, y, sd) - 0.5) * 2 * amp;
                d[i] = o[0] + e; d[i + 1] = o[1] + e; d[i + 2] = o[2] + e; d[i + 3] = a * 255;
            }
            q.putImageData(im, 0, 0);
            s.g.save(); s.g.setTransform(1, 0, 0, 1, 0, 0); s.g.drawImage(t, x0, y0); s.g.restore();
        };
        return A;
    }

    // ---- the ground plan -------------------------------------------------------------
    // The stadium is rings round one centre, seen by an eye one unit above the ground:
    // ring(r, Y) is a circle of radius r at height Y. Everything that curves uses it.
    function plan({ cx = 800, horizon = 440, f = 1000, X = 16.4, Z = -4.9 } = {}) {
        const V = { cx, horizon, f, X, Z };
        V.at = (x, y, z) => [cx + f * x / z, horizon - f * (y - 1) / z, f / z];
        V.on = (r, a, y = 0) => V.at(X - r * Math.cos(a), y, Z + r * Math.sin(a));
        V.ring = (r, y, a0, a1, n = 90) => { const o = []; for (let i = 0; i <= n; i++) { const p = V.on(r, a0 + (a1 - a0) * i / n, y); if (p[2] > 0) o.push(p); } return o; };
        V.band = (r0, y0, r1, y1, a0, a1, n = 90) => poly([...V.ring(r0, y0, a0, a1, n), ...V.ring(r1, y1, a0, a1, n).reverse()]);
        // the angle at which ring r crosses the column x of the picture
        V.col = (r, x) => { let a = 0.05, b = Math.PI * 0.75; for (let i = 0; i < 40; i++) { const c = (a + b) / 2, z = Z + r * Math.sin(c), q = z <= 0.05 ? -1e9 : cx + f * (X - r * Math.cos(c)) / z; if (q < x) a = c; else b = c; } return (a + b) / 2; };
        // A point of the ground under a pixel, in the run of the track: how far inside the ring
        // R0 it is (the lines of the sand are that ring pushed inwards, so they never curl),
        // where along the run, and how deep in the picture.
        const R0 = 19.9, ux = 0.9, uz = -0.436;
        V.ground = (x, y, o) => {
            const z = f / (y - horizon), px = (x - cx) * z / f - X, pz = z - Z, b = px * ux + pz * uz, q = b + Math.sqrt(Math.max(0, b * b - px * px - pz * pz + R0 * R0));
            o[0] = q; o[1] = Math.atan2(pz - q * uz, -(px - q * ux)); o[2] = z; return o;
        };
        V.lane = (q, a, y = 0) => V.at(X + q * ux - R0 * Math.cos(a), y, Z + q * uz + R0 * Math.sin(a));
        return V;
    }

    // ---- form --------------------------------------------------------------------------
    // Takes the small anatomy out of a drawing (never its contour): ribs, wrinkles and thin
    // tendons go, the big masses stay. `keep` scales what stays.
    function streamline(name, o = {}, keep = 0.8, min = 4) {
        const d = Galga.D[name](o), body = d.parts.find((p) => p.n === 'body');
        for (const p of d.parts) if (p.bumps) p.bumps = p.bumps.filter((b) => /skull|ear|jaw/.test(p.n) || Math.min(b[2], b[3]) >= min).map((b) => (/skull|ear|jaw/.test(p.n) ? b : [b[0], b[1], b[2], b[3], b[4], b[5] * keep]));
        if (o.folds) body.bumps = [...body.bumps, ...o.folds];
        return d;
    }
    // Blurs a drawing's normals inside its own mask: the long sweeping planes.
    function sweep(b, r) {
        const { w, h, A } = b, n = w * h, tmp = new Float32Array(n), wt = new Float32Array(n);
        const box = (src) => {
            for (let pass = 0; pass < 2; pass++) {
                for (let y = 0; y < h; y++) { let s = 0, i0 = y * w; for (let x = -r; x < w; x++) { if (x + r < w) s += src[i0 + x + r]; if (x - r - 1 >= 0) s -= src[i0 + x - r - 1]; if (x >= 0) tmp[i0 + x] = s; } }
                for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y < h; y++) { if (y + r < h) s += tmp[(y + r) * w + x]; if (y - r - 1 >= 0) s -= tmp[(y - r - 1) * w + x]; if (y >= 0) src[y * w + x] = s / ((2 * r + 1) ** 2); } }
            }
            return src;
        };
        const own = b.rig ? ['NX', 'NY', 'NZ'].map((c) => Float32Array.from(b[c])) : null; for (let i = 0; i < n; i++) wt[i] = A[i];
        box(wt);
        for (const ch of ['NX', 'NY', 'NZ']) { const q = new Float32Array(n); for (let i = 0; i < n; i++) q[i] = b[ch][i] * A[i]; box(q); for (let i = 0; i < n; i++) b[ch][i] = A[i] > 0 ? q[i] / Math.max(1e-4, wt[i]) : 0; }
        for (let i = 0; i < n; i++) { if (!A[i]) continue; let l = Math.hypot(b.NX[i], b.NY[i], b.NZ[i]) || 1; if (own && l < 0.93) { const k = smooth(0.72, 0.93, l) / l, e = 1 - smooth(0.72, 0.93, l); b.NX[i] = b.NX[i] * k + own[0][i] * e; b.NY[i] = b.NY[i] * k + own[1][i] * e; b.NZ[i] = b.NZ[i] * k + own[2][i] * e; l = Math.hypot(b.NX[i], b.NY[i], b.NZ[i]) || 1; } b.NX[i] /= l; b.NY[i] /= l; b.NZ[i] /= l; }   // where two parts meet their mean faces nobody: there each keeps its own
        return b;
    }
    const turn = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a), l = Math.hypot(x, y, z); return [(x * c + y * s) / l, (-x * s + y * c) / l, z / l]; };

    const COAT = ramp([[0, '#060917'], [0.1, '#11142b'], [0.24, '#3b3445'], [0.4, '#836c60'], [0.55, '#c4a37f'], [0.69, '#e6cfaa'], [0.83, '#f8ebd0'], [0.94, '#fef8ea'], [1, '#fffefa']]);
    const TAN = ramp([[0, '#0b060d'], [0.12, '#230f10'], [0.32, '#56230f'], [0.56, '#9c4c1a'], [0.76, '#cc7431'], [0.9, '#eda95f'], [1, '#ffdfb4']]);
    const RED = ramp([[0, '#12030b'], [0.12, '#34040e'], [0.32, '#800a14'], [0.56, '#bd131b'], [0.76, '#d7241f'], [0.9, '#ee5a3a'], [1, '#ffbf9c']]);
    const FAR = ramp([[0, '#060918'], [0.18, '#131d3c'], [0.4, '#2f4668'], [0.62, '#647f97'], [0.82, '#a9b7b8'], [1, '#e3e0d0']]);

    // What is not fur on a head (rig/dog.js, visage), airbrushed: long soft ramps, one hard light.
    const FACE = { shade: [0.4, 0.34, 0.46], nail: ramp([[0, '#07060d'], [0.3, '#2a2028'], [0.6, '#66554e'], [0.85, '#a08a78'], [1, '#e8d8c0']]), pad: ramp([[0, '#030309'], [0.35, '#15121d'], [0.65, '#3a333f'], [1, '#8b8088']]), bare: ramp([[0, '#04040b'], [0.3, '#0d0b16'], [0.6, '#211a28'], [0.85, '#4a3f4e'], [1, '#8a7a80']]), nose: ramp([[0, '#04040b'], [0.35, '#0c0b16'], [0.62, '#1d1c2c'], [0.85, '#47485c'], [1, '#8f97a8']]), hole: rgb('#010104'), shine: rgb('#fffdf4'), gum: ramp([[0, '#0f0409'], [0.25, '#3c0d17'], [0.55, '#92303a'], [0.8, '#d0746a'], [1, '#f6c0ac']]), tongue: ramp([[0, '#1a060f'], [0.25, '#5e1420'], [0.52, '#b8414a'], [0.78, '#ea8a80'], [1, '#ffd6c8']]), tooth: ramp([[0, '#2a2632'], [0.3, '#7f7468'], [0.6, '#e0cfa8'], [0.85, '#fbf3dc'], [1, '#ffffff']]), ear: ramp([[0, '#0e0710'], [0.25, '#3a1a1e'], [0.55, '#9c5244'], [0.8, '#dd9a7e'], [1, '#ffdcc2']]), white: ramp([[0, '#14121c'], [0.35, '#6a5f60'], [0.7, '#d3c3a8'], [1, '#fff6e2']]), vein: ramp([[0, '#1a0a10'], [0.5, '#7c3028'], [1, '#c4745a']]), iris: ramp([[0, '#090306'], [0.22, '#2c0f08'], [0.45, '#7a3a10'], [0.65, '#c4711e'], [0.82, '#f3ab40'], [1, '#ffe3a0']]), pupil: rgb('#030206'), lid3: ramp([[0, '#170a10'], [0.5, '#7c4038'], [1, '#d49a80']]), sky: ramp([[0, '#0f2032'], [0.5, '#5a98a8'], [1, '#cfe9ea']]), lipK: 0.96, wetAt: 0.86, wetTo: 0.99, wetK: 0.95, skyK: 0.24, creaseK: 1 };
    // The short coat of the trunk and the neck: thin locks that lie back along the ribs and down the neck.
    const locks = (u, v, z) => noise(u * 0.3, v * 2.3 + z * 1.5, 61) + 0.6 * noise(u * 0.62, v * 4.8 + z * 3, 62);
    function pile(X, Y, Z) { const k = smooth(-14, 14, (X - 268) * 0.62 - (Y - 40) * 0.78), a = k < 1 ? locks(X + Y * 0.3, Y - X * 0.2, Z) : 0; return k > 0 ? a + (locks(X * 0.6 - Y * 0.8, X * 0.8 + Y * 0.6, Z) - a) * k : a; }
    // The galga, or any dog in the light: → { c, b }. rot: how the picture will be turned, so
    // that the light stays where the floodlight is. light: towards the light, in the picture.
    function dog(A, d, s, o = {}) {
        const b = d.rig ? (Rig.bend(d, -1), sweep(d, Math.max(1, Math.round((o.sweep ?? 0.7) * Math.min(s, 3)))), Rig.bend(d, 1), d) : sweep(Galga.build(d, s, { jacket: o.jacket ?? 1, number: o.number ?? 1, numeral: o.numeral ?? numeral }), Math.max(1, Math.round((o.sweep ?? 1.1) * s)));   // d: a drawing, or the layers of a posed body (rig/dog.js)
        if (b.head) Rig.lamp(b, o.key ?? o.light ?? [0.42, -0.74, 0.5]);
        s = b.s; const L = turn(o.light ?? [0.42, -0.74, 0.5], o.rot ?? 0), H = turn([L[0], L[1], L[2] + 1], 0), UP = turn([-0.62, 0.42, 0.1], o.rot ?? 0), DN = turn([0.1, 1, 0.05], o.rot ?? 0);
        const fur = b.rig ? smooth(1.1, 2.6, s * (b.K ? 1 : 1)) : 0, teal = rgb(o.back ?? '#46809a') /* back: the colour that comes back from below, when it is not the sky's */, a = [0, 0, 0], q = [0, 0, 0], w = b.w, ex = Math.round(L[0] * 0.8 * s), ey = Math.round(L[1] * 0.8 * s);
        const c = Galga.paint(b, (i) => {
            const nx = b.NX[i], ny = b.NY[i], nz = b.NZ[i], far = b.FAR[i];
            const l = nx * L[0] + ny * L[1] + nz * L[2], sp = Math.max(0, nx * H[0] + ny * H[1] + nz * H[2]);
            const g = A.dot(i % w, (i / w) | 0, 3) - 0.5;
            let t = o.tone ? o.tone(i, l) : smooth(-0.24, 1.05, l);   // o.tone(i, l): the lamps of a place (World.hound)
            t = lerp(t, smooth(0.1, 0.9, t), 0.4) * (1 - 0.78 * b.AO[i]) * (1 - 0.12 * far);
            // cloth lies on the coat, and the figure on the cloth: each has an edge that shades
            const j1 = i + ex + ey * w, lay = (b.JAC[j1] ?? 0) - b.JAC[i], fig = (b.NUM[j1] ?? 0) - b.NUM[i];
            if (lay > 0) t *= 1 - 0.45 * lay; if (fig > 0) t *= 1 - 0.4 * fig;
            t += g * 0.06 * (1 - Math.abs(2 * t - 1) ** 3);
            if (fur) { // short hair that lies the way it grows: back along the body, down the legs; sinews and a vein under it on the legs
                const X = b.RX[i], Y = b.RY[i], Z = b.RZ[i], id = b.ID[i] - 1, leg = id >= 6 && id <= 9 && Y > 112, hair = b.FU && id >= 1 && id <= 2 ? 0.8 + 0.9 * b.FU[i] : leg ? noise(X * 1.9 + 7 * Math.sin(Y * 0.02), Y * 0.16 + Z * 1.7, 61) + 0.6 * noise(X * 4.2 + Z * 3.1, Y * 0.3, 62) : pile(X, Y, Z);
                t += (hair - 0.8) * (id < 1 ? lerp(0.05, 0.105, smooth(0.12, 0.45, t)) : 0.13) * fur * (1 - b.JAC[i]) * (1 - 0.7 * b.EAR[i]);
                if (leg) { const front = X > 200, u = front ? X - 266 + (Y - 150) * -0.02 : X - 108 - (Y - 170) * 0.2, v = Math.abs(Z) - 10.6, s1 = Math.exp(-(((u + 2.6) / 0.8) ** 2)), s2 = Math.exp(-(((v - 1.2 - 1.4 * Math.sin(Y * 0.09)) / 0.55) ** 2)) * (u > 0 ? 1 : 0), k = smooth(112, 124, Y) * smooth(front ? 160 : 186, front ? 150 : 176, Y); t -= (s1 * 0.16 + s2 * 0.1) * k * fur; }
                if (b.JAC[i] > 0) { const c1 = Math.sin(X * 5.2) * Math.sin(Y * 5.2), wr = noise(X * 0.09 + Y * 0.02, Y * 0.05 - X * 0.03, 71) - 0.5; t += (c1 * 0.022 + wr * 0.07) * fur * b.JAC[i]; }
            }
            COAT(t, a); if (far > 0) { FAR(t * 0.92, q); for (let j = 0; j < 3; j++) a[j] += (q[j] - a[j]) * far; }
            if (b.CAP[i] > 0) { TAN(t ** 1.15 * 0.93, q); for (let j = 0; j < 3; j++) a[j] += (q[j] - a[j]) * b.CAP[i]; }
            if (b.JAC[i] > 0) {
                RED(t ** 1.25 * 0.92, q); const n = b.NUM[i], e = b.TRIM[i] * (1 - n);
                if (n > 0) { const z = COAT(t * 0.84 + 0.12, [0, 0, 0]); for (let j = 0; j < 3; j++) q[j] += (z[j] - q[j]) * n; }
                if (e > 0) { const z = COAT(t * 0.9, [0, 0, 0]); for (let j = 0; j < 3; j++) q[j] += (z[j] - q[j]) * e; }
                for (let j = 0; j < 3; j++) a[j] += (q[j] - a[j]) * b.JAC[i];
            }
            if (b.rig) { // the binding's seams, and what is inside a mouth
                const j = b.JAC[i], h = b.HEM[i]; if (j > 0) { const e = (1 - smooth(0.1, 0.55, Math.abs(h - 2.15))) * 0.75 + (1 - smooth(0.15, 0.7, h)) * 0.6 + ((((b.RX[i] + b.RY[i] * 1.7) * 0.42) % 1 + 1) % 1 < 0.55 ? (1 - smooth(0.12, 0.34, Math.abs(h - 3.1))) * -0.5 : 0); for (let k = 0; k < 3; k++) a[k] += ((e > 0 ? [40, 10, 20] : [240, 160, 136])[k] - a[k]) * Math.min(1, Math.abs(e)) * j; }
                const N = b.head ? 0 : b.NOSE[i]; if (N > 0) for (let k = 0; k < 3; k++) a[k] += (lerp([12, 12, 24][k], [120, 140, 160][k], smooth(0.62, 0.9, t) * 0.6) - a[k]) * N;
                const m = b.head ? 0 : b.MAT[i]; if (m) { (m === 1 ? RED : m === 2 ? TAN : COAT)(m === 1 ? t * 0.3 : m === 2 ? t * 0.8 + 0.12 : t, q); if (m === 2) { q[0] = Math.min(255, q[0] * 1.06); q[1] *= 0.72; q[2] = q[2] * 0.9 + 26; } for (let k = 0; k < 3; k++) a[k] = q[k]; }
            }
            // what comes back into the dark, only at its far rim: the night sky, in slate blue, little of it from below
            // (stronger and in teal, it laid a flat turquoise patch under her chest and belly). Cloth
            // and hood give it back in their own colour.
            const dark = 1 - smooth(0.05, 0.4, t), own = Math.max(b.JAC[i] * (1 - b.NUM[i]), b.CAP[i] * 0.8);
            const r1 = smooth(0.35, 1, nx * UP[0] + ny * UP[1] + nz * UP[2]), r2 = smooth(0.62, 1, nx * DN[0] + ny * DN[1] + nz * DN[2]);
            const r = Math.min(1, r1 * 0.75 + r2 * 0.34) * dark * (1 - 0.65 * b.AO[i]) * 0.72 * (1 + 0.4 * g);
            for (let j = 0; j < 3; j++) a[j] += (lerp(teal[j], j ? 34 + j * 14 : 150, own) - a[j] * 0.35) * r;
            const h = sp ** 60 * 0.8 * (1 - b.AO[i]) * (1 - far) * (o.tone ? smooth(0.45, 0.8, t) : 1); if (h > 0.01) for (let j = 0; j < 3; j++) a[j] += (255 - a[j]) * h;
            if (b.head) Rig.visage(b, i, a, t, FACE);
            return a;
        });
        return { c, b };
    }

    // Slab figures of a race jacket.
    function numeral(g, n) {
        const P = (p, first = true) => { p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
        g.beginPath();
        if (n === 1) { P([[-3.5, -19], [6, -19], [6, 13], [11, 13], [11, 20], [-9, 20], [-9, 13], [-3.5, 13], [-3.5, -9.5], [-10, -7], [-10, -14]]); g.fill(); return; }
        g.lineWidth = 8.2; g.lineCap = 'butt'; g.lineJoin = 'miter'; g.strokeStyle = g.fillStyle;
        if (n === 2) { g.moveTo(-8.6, -7); g.bezierCurveTo(-9, -19, 8.4, -19, 8, -7.4); g.bezierCurveTo(7.6, 1, -7, 7, -8.4, 16.2); g.lineTo(12, 16.2); g.stroke(); }
        if (n === 3) { g.moveTo(-9, -15); g.lineTo(6.6, -15); g.lineTo(-1.4, -3.4); g.bezierCurveTo(12, -4.6, 12.4, 16.2, -1, 16); g.bezierCurveTo(-6.4, 16, -9.4, 12.6, -9.8, 8.4); g.stroke(); }
        if (n === 4) { P([[-3, -20], [7.5, -20], [7.5, 4.6], [12.5, 4.6], [12.5, 11.6], [7.5, 11.6], [7.5, 20], [-0.6, 20], [-0.6, 11.6], [-14.5, 11.6], [-14.5, 5]]); P([[-0.6, -10.5], [-7.8, 4.6], [-0.6, 4.6]]); g.fill('evenodd'); }
    }

    // ---- chrome ------------------------------------------------------------------------
    // Chrome is a horizon: night overhead, paling down to a white skyline, a black edge, and
    // the sand coming towards the feet. e: elevation of what the metal mirrors, 1 up, -1 down.
    const MIRROR = ramp([[0, '#f0d6a2'], [0.1, '#dcaa5c'], [0.24, '#9a6227'], [0.38, '#40200f'], [0.47, '#0a0710'], [0.497, '#05060d'], [0.503, '#fffdf4'], [0.55, '#e4ecea'], [0.64, '#93abc0'], [0.76, '#2f4f80'], [0.9, '#0c1838'], [1, '#070d20']]);
    // The colour of polished metal with a normal (picture axes). skew bends the skyline.
    const chrome = (nx, ny, nz, o, skew = 0) => MIRROR(0.5 - nz * ny + skew + nx * 0.03, o);

    // A chrome tube along a line of [x, y, radius]: the skyline runs the whole length of it.
    function tube(A, s, pts, { wave = 0.02, seed = 3, tint } = {}) {
        const n = pts.length, nor = pts.map((_, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]; });
        const at = (v) => pts.map((p, i) => [p[0] + nor[i][0] * p[2] * v, p[1] + nor[i][1] * p[2] * v]), J = 56, o = [0, 0, 0];
        const path = poly([...at(-1), ...at(1).reverse()]);
        const t = A.sheet([s.x, s.y, s.w, s.h]), g = t.g;
        for (let j = 0; j < J; j++) {
            const v = -1 + 2 * j / J, vm = v + 1 / J, nz = Math.sqrt(Math.max(0, 1 - vm * vm));
            chrome(0, vm, nz, o); if (tint) tint(o, vm);
            g.fillStyle = `rgb(${o.map(Math.round).join(',')})`;
            const e = pts.map((p, i) => { const q = j === 0 ? -1.3 : v + wave * Math.sin(i * 0.21 + seed) * (1 - v * v); return [p[0] + nor[i][0] * p[2] * q, p[1] + nor[i][1] * p[2] * q]; });
            g.beginPath(); poly([...e, ...at(1.3).reverse()])(g); g.fill();
        }
        // the strips run past the lower edge and one mask cuts them all, so the edge is clean
        g.globalCompositeOperation = 'destination-in'; g.fillStyle = '#000'; g.beginPath(); path(g); g.fill(); g.globalCompositeOperation = 'source-over';
        A.show(s.g, t);
        return { path, at };
    }

    // ---- the night, the disc, the lights ------------------------------------------------
    function sky(A, s, { horizon = 440, disc }) {
        const g = s.g, { W, H, m } = A;
        g.fillStyle = C.night; g.fillRect(-m, -m, W + 2 * m, H + 2 * m);
        A.spray(s, A.fade(0, horizon + 20, 0, 40, 0.85, 0, 0.8), { color: '#1d3a68', grain: 0.5 });
        A.spray(s, A.fade(0, horizon + 10, 0, horizon - 190, 0.55, 0, 1.2), { color: '#2d5f7c', grain: 0.6 });
        A.spray(s, A.fade(0, -m, 0, 210, 0.9, 0, 1), { color: C.ink, grain: 0.5 });
        // rings of light round the disc: knife outside, spray inside
        for (const [R, w, a] of [[620, 150, 0.2], [472, 110, 0.34]]) {
            A.spray(s, (q) => { const p = q.createRadialGradient(disc.x, disc.y, R - w, disc.x, disc.y, R); for (let i = 0; i <= 10; i++) p.addColorStop(i / 10, `rgba(0,0,0,${a * smooth(0, 1, i / 10) ** 1.3})`); q.fillStyle = p; q.beginPath(); q.arc(disc.x, disc.y, R, 0, 7); q.fill(); }, { color: '#4d7c9c', grain: 0.62 });
        }
    }
    function moon(A, s, { x, y, r }) {
        const cut = (g) => g.arc(x, y, r, 0, 7), box = [x - r - 4, y - r - 4, 2 * r + 8, 2 * r + 8], g = s.g;
        g.fillStyle = '#dd9a34'; g.beginPath(); cut(g); g.fill();
        A.spray(s, A.pool(x + r * 0.35, y - r * 0.55, r * 1.25, { p: 0.9 }), { color: C.straw, cut, box, grain: 0.35 });
        A.spray(s, A.fade(0, y + r * 0.62, 0, y - r * 0.5, 1, 0, 0.9), { color: '#a34d17', cut, box, grain: 0.5 });
        A.spray(s, A.fade(x - r, y + r * 0.4, x - r * 0.1, y - r * 0.1, 0.8, 0, 0.8), { color: '#8a3c14', cut, box, grain: 0.55 });
    }
    // One beam of a floodlight, along +x from the lamp: knife above, spray below.
    function beam(A, { len = 1750, w0 = 13, open = 0.1, power = 1, seed = 0 } = {}) {
        const h = w0 * 2 + len * open, s = A.sheet([0, -w0 - 2, len, h + 4]), a = rgb('#ffffff'), c0 = rgb('#fff6dc'), c1 = rgb('#6ba3cf');
        const px = 1 / A.k;
        A.per(s, [0, -w0 - 2, len, h + 4], (x, y, o, ix, iy) => {
            const top = -w0, hh = w0 * 2 + x * open, u = (y - top) / hh; if (u < -px / hh || u > 1) return 0;
            const e = clamp((y - top) / px + 0.5), v = clamp(u);
            let d = (1 - smooth(0, 1, v)) ** 1.15 * (0.12 + 0.88 * Math.exp(-x / (len * 0.3))) * (1 - smooth(0.72, 1, x / len)) * power;
            const T = 0.08 + 0.84 * A.dot(ix, iy, 40 + seed), hard = clamp((d - T) * 6.25 + 0.5);
            d += (hard - d) * 0.3 * (1 - d);
            const m = Math.exp(-x / 170); for (let j = 0; j < 3; j++) o[j] = lerp(c1[j], c0[j], m);
            return d * e;
        }, 0);
        return s;
    }

    // ---- the stadium -----------------------------------------------------------------
    // A streamline grandstand on the rings of the plan: fence, tiers of hats, a lit canopy.
    function stand(A, V, s, { x0 = -60, x1 = 780, r = 26, rows = 11, dr = 0.72, dy = 0.17, y0 = 0.55, roof = 3.2, seed = 'stand' } = {}) {
        const g = s.g, R = Motion.rng(seed), m = A.m;
        const a0 = (q) => V.col(q, x0 - 60), a1 = (q) => V.col(q, x1);
        const strip = (rA, yA, rB, yB) => poly([...V.ring(rA, yA, a0(rA), a1(rA), 90), ...V.ring(rB, yB, a0(rB), a1(rB), 90).reverse()]);
        const solid = (path, c) => { g.fillStyle = c; g.beginPath(); path(g); g.fill(); };
        const back = r + rows * dr + 0.4, nose = r + 1.1, x = x1;
        const box = [-m, -m, x1 + m + 40, 560];
        // setbacks over the canopy, behind it, ending in round steps
        for (const [q, top, end, c, l] of [[nose + 4.6, roof + 2.9, 196, '#0a1430', 0.55], [nose + 2.2, roof + 1.5, 392, '#0c1838', 0.75]]) {
            const b0 = a0(q), up = V.ring(q, top, b0, V.col(q, end), 60), lo = V.ring(q, roof, b0, V.col(q, end), 60), e = up[up.length - 1], f = lo[lo.length - 1], rr = e[2] * 0.75;
            const path = (p) => { up.forEach((u, i) => (i ? p.lineTo(u[0], u[1]) : p.moveTo(u[0], u[1]))); p.quadraticCurveTo(e[0] + rr, e[1] + rr * 0.1, e[0] + rr, e[1] + rr * 1.1); p.lineTo(e[0] + rr, f[1] + 20); [...lo].reverse().forEach((u) => p.lineTo(u[0], u[1] + 20)); p.closePath(); };
            solid(path, c);
            A.spray(s, A.edge(path, 46, [0, -1], l), { color: '#4a78a0', grain: 0.6, box });
            for (const [u, h, k, al] of [[0.16, 0.035, '#e6ab41', 0.9], [0.3, 0.03, '#b87a2c', 0.8], [0.43, 0.024, '#7d5426', 0.7]]) { const G = g.createLinearGradient(e[0] - 150, 0, e[0] - 4, 0); G.addColorStop(0, rgba(k, al)); G.addColorStop(1, rgba(k, 0)); solid(V.band(q, top - u, q, top - u - h, b0, V.col(q, end), 60), G); }
            g.globalAlpha = 1;
        }
        // the wall behind the last row, under the canopy
        solid(strip(back, y0 + rows * dy - 0.1, back, roof), '#0b1430');
        A.spray(s, A.edge(strip(back, y0 + rows * dy, back, roof), 34, [0, -1], 0.85), { color: '#8f5a24', grain: 0.5, box });
        // underside of the canopy, with its rings of light
        const under = strip(back, roof, nose, roof);
        solid(under, '#101b3c');
        A.spray(s, A.edge(under, 60, [0, 1], 0.9), { color: '#6b4420', grain: 0.55, box });
        for (let i = 0; i < 4; i++) {
            const q = nose + 1.1 + i * 1.75, lit = strip(q, roof, q + 0.42, roof);
            A.spray(s, (p) => { p.filter = `blur(${7 * A.k}px)`; p.fillStyle = '#000'; p.beginPath(); lit(p); p.fill(); }, { color: '#e09a3a', alpha: 0.75, grain: 0.5, box, cut: under });
            g.globalAlpha = 0.8; solid(lit, i % 2 ? '#c98a38' : '#eec06a'); g.globalAlpha = 1;
        }
        // tiers, from the last to the first, each a rhythm of hats in front of a dark step
        const hats = (rr, y, n) => {
            const b0 = a0(rr), b1 = a1(rr), step = 0.47 / rr;
            for (let a = b0 + R() * step; a < b1; a += step * (0.82 + 0.4 * R())) {
                const p = V.on(rr, a, y + 0.08 + 0.05 * R()), z = p[2], w = z * 0.165 * (0.86 + 0.3 * R());
                const near = smooth(18, 70, z), keep = 0.42 + 0.58 * near; if (R() > keep + 0.25 || p[0] < -m) { R(); R(); continue; }
                const kind = R(), tilt = (R() - 0.5) * 0.3, tone = R() ** 1.4, al = (0.5 + 0.5 * near);
                g.save(); g.translate(p[0], p[1]); g.rotate(tilt); g.globalAlpha = al;
                const lit = mix('#8a5a2c', '#ffe2a6', tone), felt = mix('#1a2548', kind < 0.8 ? '#6b4326' : '#7d8a9a', tone), G = g.createLinearGradient(-w * 0.5, 0, w * 0.55, -w * 0.9);
                G.addColorStop(0, '#0a1230'); G.addColorStop(0.55, felt); G.addColorStop(1, lit);
                // the crown: a fedora's crease, a boater's flat top, a cloche
                g.fillStyle = G; g.beginPath();
                if (kind < 0.5) { g.moveTo(-w * 0.6, 0.02 * w); g.bezierCurveTo(-w * 0.62, -w * 1.02, -w * 0.24, -w * 0.98, -w * 0.04, -w * 0.82); g.bezierCurveTo(w * 0.2, -w * 1.06, w * 0.6, -w * 0.98, w * 0.6, 0); }
                else if (kind < 0.76) { g.moveTo(-w * 0.58, 0); g.lineTo(-w * 0.55, -w * 0.6); g.quadraticCurveTo(0, -w * 0.72, w * 0.55, -w * 0.6); g.lineTo(w * 0.58, 0); }
                else { g.moveTo(-w * 0.78, w * 0.32); g.bezierCurveTo(-w * 0.84, -w * 1.1, w * 0.82, -w * 1.1, w * 0.8, w * 0.22); g.quadraticCurveTo(w * 0.1, w * 0.02, -w * 0.78, w * 0.32); }
                g.fill();
                // the ribbon and the brim, a crescent that catches the canopy's light
                g.strokeStyle = kind < 0.76 ? '#0b1026' : lit; g.lineWidth = w * (kind < 0.76 ? 0.17 : 0.1); g.beginPath(); g.moveTo(-w * 0.6, -w * 0.13); g.quadraticCurveTo(0, -w * 0.3, w * 0.6, -w * 0.15); g.stroke();
                if (kind < 0.76) { g.fillStyle = lit; g.beginPath(); g.moveTo(-w * 1.22, w * 0.2); g.quadraticCurveTo(0, -w * 0.42, w * 1.2, w * 0.1); g.quadraticCurveTo(0, w * 0.16, -w * 1.22, w * 0.2); g.fill(); g.fillStyle = '#070d22'; g.beginPath(); g.moveTo(-w * 1.15, w * 0.2); g.quadraticCurveTo(0, w * 0.14, w * 1.14, w * 0.11); g.quadraticCurveTo(0, w * 0.56, -w * 1.15, w * 0.2); g.fill(); }
                g.restore();
            }
        };
        for (let i = rows - 1; i >= 0; i--) {
            const rr = r + i * dr, y = y0 + i * dy, f = strip(rr, y, rr, y + dy);
            solid(f, mix('#0a1230', '#16244c', i / rows));
            hats(rr - 0.05, y + dy * 0.55, i);
            const lip = strip(rr, y, rr, y + dy * 0.42);
            solid(lip, '#080f28');
            A.spray(s, A.edge(lip, 9, [0, -1], 0.8), { color: i % 3 === 0 ? '#c98a38' : '#5a3f2c', grain: 0.4, box });
        }
        // columns: slim chrome, one rhythm, thinning with distance
        for (let i = 0, a = V.col(nose + 1.6, 40); i < 9; i++, a += 0.092) {
            const p = V.on(nose + 1.6, a, roof), q = V.on(nose + 1.6, a, y0 + 1.6 * dy / dr); if (p[0] > x1 - 20) break;
            const w = p[2] * 0.075, G = g.createLinearGradient(p[0] - w, 0, p[0] + w, 0);
            [[0, '#0a1022'], [0.35, '#2a4468'], [0.55, '#a9b4b0'], [0.66, '#8a5f2c'], [0.8, '#1d1016'], [1, '#4a3320']].forEach(([u, c]) => G.addColorStop(u, c));
            g.fillStyle = G; g.fillRect(p[0] - w, p[1], w * 2, q[1] - p[1]);
            g.fillStyle = '#e5a94a'; g.beginPath(); g.ellipse(p[0], p[1] + w * 0.4, w * 2.1, w * 0.75, 0, 0, 7); g.fill();
        }
        // the air in front of the crowd
        A.spray(s, A.fade(0, 470, 0, 250, 0.5, 0.05, 0.8), { color: '#0c1a3e', grain: 0.45, box, cut: poly([[-m, 100], [x1 - 6, 100], [x1 - 6, 560], [-m, 560]]) });
        // the nose of the canopy: a rounded fascia with three lines of brass
        const T = 0.42, face = strip(nose, roof, nose, roof + T);
        solid(face, '#0d1836');
        A.spray(s, A.edge(face, 26, [0, -1], 0.9), { color: '#4e78a0', grain: 0.5, box });
        A.spray(s, A.edge(face, 16, [0, 1], 0.9), { color: '#b06f28', grain: 0.45, box });
        for (const [u, h, c] of [[0.02, 0.035, '#ffe6ad'], [0.13, 0.03, '#e6ab41'], [0.23, 0.022, '#b87a2c']]) solid(strip(nose - 0.01, roof + u, nose - 0.01, roof + u + h), c);
        return { nose, roof, T };
    }


    // A floodlight pylon: three setbacks, a fan of lamps on top. (x, y): the middle of the lamps.
    function tower(A, s, { x, y, foot = 520, k = 1, aim = 0.5, seed = 1, rows = [3, 4, 5], glow = 1 } = {}) {
        const g = s.g, R = Motion.rng('tower' + seed), P = (p) => p.map(([u, v]) => [x + u * k, y + v * k]);
        const H = (foot - y) / k, box = [x - 190 * k, y - 190 * k, 380 * k, 380 * k];
        for (const [w, top, c, e] of [[17, 118, '#0d1938', '#3f6d95'], [11, 62, '#101f45', '#5686a8'], [5.5, 16, '#152a58', '#7fa9c0']]) {
            const p = poly(P([[-w * 0.8, top + 7], [-w * 0.45, top], [w * 0.45, top], [w * 0.8, top + 7], [w * 1.25, H], [-w * 1.25, H]]));
            g.fillStyle = c; g.beginPath(); p(g); g.fill();
            A.spray(s, A.edge(p, w * 1.3 * k, [1, -0.15], 0.75), { color: e, grain: 0.45, box: [x - 30 * k, y, 60 * k, foot - y] });
        }
        A.spray(s, A.fade(0, y + 210 * k, 0, y + 40 * k, 0.97, 0), { color: '#142c52', grain: 0.4, box: [x - 30 * k, y, 60 * k, foot - y], cut: poly(P([[-14, 60], [14, 60], [22, H], [-22, H]])) });
        A.spray(s, A.pool(x, y - 18 * k, 150 * k, { p: 1.4, a0: 0.75 * glow }), { color: '#e8d6a4', grain: 0.65, box });
        // the frame of the lamps: a dark shell with a brass rim, then the lamps
        const n = rows.length, rowH = 17, lamps = [];
        rows.forEach((c, j) => { for (let i = 0; i < c; i++) lamps.push([(i - (c - 1) / 2) * 17.5, (j - n) * rowH + 8 - 3.4 * Math.cos((i - (c - 1) / 2) * 0.5), j]); });
        const wT = (rows[0] / 2) * 17.5 + 4, wB = (rows[n - 1] / 2) * 17.5 + 4, shell = (e) => (q) => { const a = P([[-wB - e, 4 + e], [-wT - e, -n * rowH - 4 - e], [wT + e, -n * rowH - 4 - e], [wB + e, 4 + e]]); q.moveTo(...a[0]); q.lineTo(...a[1]); q.quadraticCurveTo(x, a[1][1] - 9 * k, ...a[2]); q.lineTo(...a[3]); q.quadraticCurveTo(x, a[0][1] + 10 * k, ...a[0]); q.closePath(); };
        g.fillStyle = '#c78a37'; g.beginPath(); shell(2.6)(g); g.fill();
        g.fillStyle = '#0a1128'; g.beginPath(); shell(0)(g); g.fill();
        lamps.forEach(([u, v]) => {
            const cx = x + u * k, cy = y + v * k, r = 7.3 * k, tired = R() < 0.09, d = R();
            const G = g.createRadialGradient(cx - r * aim * 0.4, cy + r * 0.2, 0, cx, cy, r);
            (tired ? [[0, '#e9a94a'], [0.35, '#8d4f1c'], [1, '#2a160f']] : [[0, '#ffffff'], [0.5 + 0.12 * d, '#fffaf0'], [0.78, '#ffe3a2'], [1, '#b9752a']]).forEach(([q, c]) => G.addColorStop(q, c));
            g.fillStyle = '#5b3513'; g.beginPath(); g.arc(cx, cy, r * 1.13, 0, 7); g.fill();
            g.fillStyle = G; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
        });
        A.spray(s, A.pool(x, y - 22 * k, 74 * k, { p: 1.1, a0: 0.62 * glow }), { color: '#fff3cf', grain: 0.35, box });
    }

    // ---- the track -----------------------------------------------------------------------
    // Sand inside radius r: broad bands, each cut on its outer side and sprayed out towards the
    // inner one, the rake's fine grooves, streaks, one pool of floodlight. Pixel by pixel on the
    // ground plan, so that the perspective is true and nothing repeats.
    const SAND = ramp([[0, '#0b0a1e'], [0.14, '#221d36'], [0.3, '#574043'], [0.46, '#9c7150'], [0.62, '#d3a86e'], [0.78, '#f0d6a2'], [1, '#fff6de']]);
    const BANDS = [0.05, 0.42, 0.78, 1.32, 1.66, 2.3, 2.62, 3.05, 3.9, 4.35, 5.6, 7.4, 10, 40];
    function track(A, V, s, { pools = [], glow } = {}) {
        const q = [0, 0, 0], top = V.horizon + 1, px = 1 / A.k;
        A.per(s, [-A.m, top, A.W + 2 * A.m, A.H + A.m - top], (x, y, o, ix, iy) => {
            V.ground(x, y, q); const rr = q[0], arc = q[1] * 19.9, z = q[2];
            V.ground(x, y + px, q); const dy = q[0] - rr; V.ground(x + px, y, q); const dr = Math.hypot(dy, q[0] - rr) + 1e-5;
            let L = 0; for (const [cx, cy, rx, ry, p, tilt] of pools) { const u = (x - cx) / rx, v = (y - cy - (x - cx) * (tilt ?? 0)) / ry; L += p * Math.exp(-(u * u + v * v) * 1.4); }
            if (rr < 0) { // the apron beyond the rail: midnight asphalt with the lights lying in it
                const w = -rr / 4.6; let b = 0.1 + 0.34 * Math.exp(-w * 2.4) + 0.08 * (noise(arc * 0.35, rr * 5, 7) - 0.5) + 0.25 * L * Math.exp(-w * 3);
                const sh = (rr + 2.1) / 0.5, s2 = (rr + 3.3) / 0.22; b += 0.13 * Math.exp(-sh * sh) * (0.6 + 0.8 * noise(arc * 0.5, 1, 41)) + 0.1 * Math.exp(-s2 * s2);
                o[0] = 8 + 104 * b; o[1] = 15 + 104 * b; o[2] = 38 + 104 * b; return 1;
            }
            let i = 0; while (i < BANDS.length - 2 && rr > BANDS[i + 1]) i++;
            const w = BANDS[i + 1] - BANDS[i], u = clamp((rr - BANDS[i]) / w), tone = 0.06 * (hash(i, 3, 9) - 0.5);
            // each band: a ridge lit at the cut, then a long slope down into the next cut's shade
            const low = 0.4 + tone, crest = 0.84 + tone; let t = lerp(crest, low, 1 - Math.exp(-u * 2.6)) - 0.12 * smooth(0.6, 1, u);
            t = lerp(0.3, t, clamp((rr - BANDS[i]) / dr / 1.3));
            // the rake: grooves in sets, fine and regular, pressed harder here and there
            for (const [gap, amp, sd] of [[0.052, 0.1, 1], [0.0165, 0.07, 2]]) {
                const vis = 1 - smooth(0.12, 0.4, dr / gap); if (vis <= 0) continue;
                const wob = (noise(arc * 0.5, i, sd) - 0.5) * 0.05 + (noise(arc * 3, rr * 9, sd + 5) - 0.5) * 0.008, c = (rr + wob) / gap, n = Math.floor(c), f = c - n;
                const press = smooth(0.3, 0.8, noise(arc * 0.8 + n * 3.3, n * 0.21, sd + 9)), h = f < 0.24 ? 1 - f / 0.24 * 1.7 : -0.7 + (f - 0.24) / 0.76 * 1.2;
                t += amp * vis * (0.12 + 0.88 * press) * h * (sd === 2 ? 1 - 0.6 * u : 0.5 + 0.5 * u);
            }
            // the grain of the sand itself, round, coarser towards the viewer
            const c1 = 0.85 * A.k, c2 = (0.3 + 0.2 * smooth(9, 2, z)) * A.k; t += 0.085 * (noise(x * c1, y * c1 * 1.25, 31) - 0.5) + 0.09 * (noise(x * c2, y * c2 * 1.5, 33) - 0.5) * smooth(9, 3, z);
            // the slope is sprayed, not smooth: droplets where the light lets go
            const e = A.dot(ix, iy, 81); t += (e - 0.5) * 0.3 * smooth(0.03, 0.3, u) * smooth(0.95, 0.4, u) * smooth(14, 5, z) + (noise(arc * 0.3, i * 7.7, 55) - 0.5) * 0.16;
            t = t * (0.3 + 0.78 * L) + 0.04 * L; t += (e - 0.5) * 0.07;
            SAND(t, o);
            if (glow) { const d = Math.exp(-(((x - glow[0]) / glow[2]) ** 2) - ((y - glow[1]) / glow[3]) ** 2) * glow[4]; o[0] += (250 - o[0]) * d; o[1] += (176 - o[1]) * d * 0.8; o[2] += (84 - o[2]) * d * 0.6; }
            const nt = smooth(0.5, 0.05, L) * 0.55; o[0] = lerp(o[0], 12, nt); o[1] = lerp(o[1], 16, nt); o[2] = lerp(o[2], 42, nt);
            return 1;
        }, 7);
    }

    // The rail of the hare: a chrome tube on a low enamelled wall with three brass lines.
    function rail(A, V, s, { r = 19.95, y = 0.27, rho = 0.062, a0 = 0.1, a1 = 2.0, post, gap = 0.0215 } = {}) {
        const g = s.g, solid = (path, c) => { g.fillStyle = c; g.beginPath(); path(g); g.fill(); };
        const wall = V.band(r + 0.02, 0, r + 0.02, 0.175, a0, a1, 160);
        // its shadow on the sand
        A.spray(s, (q) => { q.filter = `blur(${5 * A.k}px)`; q.fillStyle = '#000'; q.beginPath(); V.band(r - 0.16, 0, r + 0.05, 0, a0, a1, 160)(q); q.fill(); }, { color: '#160b16', alpha: 0.8, grain: 0.4 });
        // saddles, standing behind the top of the wall: `post` is the angle one of them stands at
        const phase = post === undefined ? 0 : (((post - a0) % gap) + gap) % gap;
        for (let a = a0 + phase, i = 0; a < a1; a += gap, i++) {
            const p = V.on(r, a, 0.175), q = V.on(r, a, y), w = p[2] * 0.03; if (p[0] < -A.m || p[2] < 40) continue;
            const G = g.createLinearGradient(p[0] - w, 0, p[0] + w * 1.4, 0); [[0, '#070b18'], [0.45, '#b9c6cc'], [0.6, '#fffaf0'], [0.72, '#5b4a44'], [1, '#0a0c1a']].forEach(([u, c]) => G.addColorStop(u, c));
            g.fillStyle = G; g.beginPath(); g.moveTo(p[0] - w * 1.5, p[1] + 1); g.quadraticCurveTo(p[0] - w * 0.7, (p[1] + q[1]) / 2, q[0] - w * 0.8, q[1]); g.lineTo(q[0] + w * 0.8, q[1]); g.quadraticCurveTo(p[0] + w * 0.7, (p[1] + q[1]) / 2, p[0] + w * 1.5, p[1] + 1); g.fill();
        }
        solid(wall, '#0c1838');
        A.spray(s, A.edge(wall, 20, [0, -1], 0.7), { color: '#3e6b90', grain: 0.45, cut: wall });
        for (const [u, h, c] of [[0.135, 0.014, '#ffdf9a'], [0.105, 0.011, '#e6ab41'], [0.08, 0.008, '#a86a28']]) solid(V.band(r, u, r, u + h, a0, a1, 160), c);
        const pts = V.ring(r, y, a0, a1, 260).map((p) => [p[0], p[1], p[2] * rho]);
        return { ...tube(A, s, pts), pts };
    }

    // ---- the hare ----------------------------------------------------------------------
    // A hood ornament: a hare at full stretch, every limb drawn out into a fin.
    const HARE = {
        box: [-8, -10, 262, 116], feet: [], cell: 0.8,
        parts: [
            { n: 'earFar', far: 1, p: [[184, 30], [168, 19], [148, 9], [128, 1.5], [110, -2.6], [104, -0.6], [114, 7], [132, 16], [152, 26], [170, 36]], flat: 0.25 },
            { n: 'foreFar', far: 1, p: [[164, 56], [180, 54], [196, 60], [212, 65.4], [228, 68.6], [241, 70], [247, 73], [240, 76.4], [226, 77], [208, 75.4], [190, 73], [172, 70]], flat: 0.2 },
            { n: 'hindFar', far: 1, p: [[80, 48], [62, 50], [46, 57], [32, 63], [18, 65.6], [4, 66], [-2, 69.4], [5, 73], [20, 73.6], [38, 72], [56, 69], [74, 66]], flat: 0.2 },
            { n: 'tail', p: [[52, 38], [44, 27], [32, 19.6], [20, 18], [15, 21.4], [22, 27], [31, 35], [44, 46]], flat: 0.2, soft: [[50, 42, 9]] },
            { n: 'body', p: [[42, 48], [47, 36], [59, 27], [76, 22], [96, 21.6], [115, 25], [132, 30], [148, 32.6], [162, 32], [174, 28], [188, 32], [190, 46], [184, 58], [174, 67], [159, 73], [141, 73.6], [124, 69.4], [108, 65], [93, 65], [77, 69], [60, 67], [47, 60]], flat: 0.1, bumps: [[122, 38, 46, 7, 0.14, 2.6]] },
            { n: 'hind', p: [[52, 50], [60, 36], [77, 29.6], [94, 34], [102, 47], [98, 60], [87, 69], [72, 76.4], [56, 83.6], [41, 89], [27, 92.6], [13, 95], [4, 99.4], [-3, 97.6], [2, 91], [15, 86.6], [29, 82], [41, 75.6], [49, 66], [51, 58]], flat: 0.1, soft: [[66, 34, 12], [92, 40, 10]], bumps: [[70, 44, 26, 16, 0.6, 1.4], [96, 52, 12, 14, 0.2, 2.2]] },
            { n: 'fore', p: [[150, 50], [161, 43], [175, 47], [184, 56], [195, 63], [209, 71.4], [223, 79], [236, 84.6], [247, 87], [250.6, 91], [244, 94.4], [230, 92.6], [213, 87.4], [196, 81], [179, 75.6], [163, 71], [152, 62]], flat: 0.1, soft: [[157, 50, 10]], bumps: [[168, 58, 13, 7, 0.8, 2.6]] },
            { n: 'head', p: [[168, 38], [175, 26], [187, 20.6], [200, 21.6], [212, 27.4], [222, 35], [228.4, 41.6], [228, 47.4], [220, 51.4], [208, 54.4], [195, 57], [182, 57.6], [171, 51]], flat: 0.16, soft: [[171, 45, 10]], bumps: [[192, 46, 11, 7, 0.1, 2], [210, 31, 12, 2.6, 0.6, 1.4]] },
            { n: 'ear', p: [[194, 24], [180, 14.6], [160, 5], [138, -2.4], [117, -6.6], [98, -7], [92, -3.6], [102, 3.6], [122, 11.6], [144, 20], [164, 29], [181, 34]], flat: 0.16, soft: [[189, 28, 7]], bumps: [[140, 7, 38, 3.4, 0.36, -3.6]] },
        ],
    };
    // Polished metal under a floodlight, for ornaments seen against the night: a white sky
    // over a blue distance, the black skyline, warm sand paling towards the feet.
    const PLATE = ramp([[0, '#fff3d2'], [0.12, '#f0cd8a'], [0.27, '#c58a3c'], [0.4, '#5a2d14'], [0.475, '#0c0812'], [0.5, '#070a18'], [0.54, '#1d3a68'], [0.63, '#5f86a8'], [0.74, '#b9ccd4'], [0.84, '#f2f4ec'], [1, '#ffffff']]);
    const SIDE = ramp([[0, '#5a2d14'], [0.07, '#c58a3c'], [0.15, '#f8dc9a'], [0.24, '#e0a040'], [0.31, '#4a2010'], [0.36, '#070a18'], [0.46, '#16294f'], [0.58, '#6f95b2'], [0.68, '#f2f4ec'], [0.76, '#ffffff'], [0.81, '#7fa0b8'], [0.87, '#16294f'], [0.94, '#0a1026'], [1, '#5686a8']]);
    // Any drawing in chrome. rot: how the picture will be turned. red: how much of the race
    // jacket the metal catches on its left.
    function metal(A, d, s, o = {}) {
        const b = d.rig ? sweep(d, Math.max(1, Math.round((o.sweep ?? 0.7) * s))) : sweep(Galga.build(d, s, {}), Math.max(1, Math.round((o.sweep ?? 1.2) * s))), a = [0, 0, 0], q = [0, 0, 0], w = b.w, rot = o.rot ?? 0, cr = Math.cos(rot), sr = Math.sin(rot), L = turn(o.light ?? [0.42, -0.74, 0.5], 0), H = turn([L[0], L[1], L[2] + 1], 0), line0 = o.line ?? 0.02;
        const c = Galga.paint(b, (i) => {
            const nx = b.NX[i] * cr - b.NY[i] * sr, ny = b.NX[i] * sr + b.NY[i] * cr, nz = b.NZ[i], g = A.dot(i % w, (i / w) | 0, 5) - 0.5;
            // the mirrored elevation; the skyline is not level: a stand on the left, a tower
            const e = -ny * (0.55 + 0.45 * nz) * 0.98 + 0.05 * Math.sin(nx * 5 + 0.6) + line0;
            PLATE(0.5 + e * 0.62, a);
            // a standing form mirrors what is beside it: the disc on its left, the lamps on its right
            if (o.upright) { SIDE(0.5 + nx * 0.5, q); const v = o.upright * smooth(0.75, 0.25, Math.abs(ny)); for (let j = 0; j < 3; j++) a[j] += (q[j] - a[j]) * v; }
            const f = 1 - 0.86 * b.AO[i] ** 0.8; for (let j = 0; j < 3; j++) a[j] *= f * (1 - 0.35 * b.FAR[i]);
            const r = smooth(0.25, 0.9, -nx) * smooth(0.95, 0.3, Math.abs(ny + 0.05)) * (o.red ?? 0.6); a[0] += (196 - a[0]) * r; a[1] += (26 - a[1]) * r; a[2] += (32 - a[2]) * r;
            const sp = Math.max(0, nx * H[0] + ny * H[1] + nz * H[2]) ** 70; for (let j = 0; j < 3; j++) a[j] += (255 - a[j]) * sp * 0.9 + g * 6;
            return a;
        });
        return { b, c };
    }
    const hare = (A, s, o = {}) => {
        const r = metal(A, HARE, s, { sweep: 0.9, ...o }), g = ctx(r.c), b = r.b; g.setTransform(b.s, 0, 0, b.s, -b.bx * b.s, -b.by * b.s);
        // the eye, a jet bead in a cut socket; the mouth; three engraved lines on the haunch
        g.fillStyle = '#05070f'; g.beginPath(); g.ellipse(200.5, 35.6, 3.5, 2.5, 0.35, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(201.6, 34.7, 0.8, 0, 7); g.fill();
        g.strokeStyle = '#0a0d1a'; g.lineCap = 'round'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(220.5, 44.6); g.quadraticCurveTo(212, 47.6, 206, 46.2); g.stroke();
        return r;
    };
    // Air left behind: a few tapered lines, cut at the front and gone at the back.
    function slip(g, x, y, rot, lines, t = 0) {
        g.save(); g.translate(x, y); g.rotate(rot);
        lines.forEach(([u, v, l, w, a], i) => { const f = 1 + 0.12 * Math.sin(t * 7 + i * 2.1), G = g.createLinearGradient(u, 0, u - l * f, 0); G.addColorStop(0, `rgba(255,246,222,${a})`); G.addColorStop(1, 'rgba(255,246,222,0)'); g.fillStyle = G; g.beginPath(); g.moveTo(u, v - w / 2); g.lineTo(u - l * f, v); g.lineTo(u, v + w / 2); g.arc(u, v, w / 2, Math.PI / 2, -Math.PI / 2, true); g.fill(); });
        g.restore();
    }
    // Flashbulbs in the crowd: [x, y, when, size], each a pop that dies in a third of a second.
    function flashes(g, list, t, period = 4) {
        for (const [x, y, at, r] of list) { const u = ((t - at) % period + period) % period; if (u > 0.5) continue; const a = smooth(0, 0.03, u + 0.01) * Math.exp(-u * 9); glint(g, x, y, r * (0.6 + 0.4 * a), a, 0.3); }
    }
    // A glint: four thin rays that die in spray. No ghosts, no rings.
    function glint(g, x, y, r, a = 1, rot = 0) {
        g.save(); g.translate(x, y); g.rotate(rot); g.globalCompositeOperation = 'screen';
        const h = g.createRadialGradient(0, 0, 0, 0, 0, r * 0.42); h.addColorStop(0, `rgba(255,252,240,${0.95 * a})`); h.addColorStop(0.18, `rgba(255,248,224,${0.6 * a})`); h.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = h; g.fillRect(-r, -r, 2 * r, 2 * r);
        for (const [q, l] of [[0, 1], [Math.PI / 2, 0.72], [Math.PI, 1], [-Math.PI / 2, 0.72]]) { g.save(); g.rotate(q); const e = g.createLinearGradient(0, 0, r * l, 0); e.addColorStop(0, `rgba(255,253,244,${a})`); e.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = e; g.beginPath(); g.moveTo(0, -r * 0.045); g.lineTo(r * l, 0); g.lineTo(0, r * 0.045); g.fill(); g.restore(); }
        g.restore();
    }

    // ---- the face, the feet, the muzzle ------------------------------------------------
    const line = (g, p) => { g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); };
    // A thin chrome wire, turning its light with its direction.
    function wire(g, p, w, L, a = 1) {
        g.lineCap = 'round'; g.lineJoin = 'round'; g.globalAlpha = a;
        g.strokeStyle = '#070a16'; g.lineWidth = w * 1.55; line(g, p); g.stroke();
        g.strokeStyle = '#52677f'; g.lineWidth = w; line(g, p); g.stroke();
        for (let i = 0; i < p.length - 1; i++) {
            const [x0, y0] = p[i], [x1, y1] = p[i + 1], d = Math.hypot(x1 - x0, y1 - y0) || 1; let nx = -(y1 - y0) / d, ny = (x1 - x0) / d;
            const f = nx * L[0] + ny * L[1], s = f < 0 ? -1 : 1, e = Math.abs(f); nx *= s; ny *= s;
            const seg = (o, lw, c, al) => { g.strokeStyle = c; g.globalAlpha = a * al; g.lineWidth = lw * w; g.beginPath(); g.moveTo(x0 + nx * o * w, y0 + ny * o * w); g.lineTo(x1 + nx * o * w, y1 + ny * o * w); g.stroke(); };
            seg(-0.3, 0.26, '#c58c44', 0.25 + 0.6 * e); seg(0.16, 0.44, '#cfdadd', 0.35 + 0.65 * e); seg(0.2, 0.22, '#ffffff', e ** 1.5);
        }
        g.globalAlpha = 1;
    }
    function straps(g, list, L) {
        for (const p of list) {
            g.strokeStyle = '#0a0609'; g.lineWidth = 2.5; line(g, p); g.stroke(); g.strokeStyle = '#3a1a12'; g.lineWidth = 1.9; line(g, p); g.stroke();
            g.strokeStyle = '#a8653a'; g.globalAlpha = 0.9; g.lineWidth = 0.42; line(g, p.map(([x, y]) => [x + L[0] * 0.62, y + L[1] * 0.62])); g.stroke(); g.globalAlpha = 1;
            g.strokeStyle = '#e8c48a'; g.lineWidth = 0.2; g.setLineDash([0.7, 0.8]); line(g, p.map(([x, y]) => [x - L[0] * 0.45, y - L[1] * 0.45])); g.stroke(); g.setLineDash([]);
        }
    }
    // Everything drawn on the shaded form of a dog, in the drawing's own units, on its canvas.
    // level 0: the galga, whole; 1, 2, 3: the echoes, each with less.
    function face(A, { b, c }, o = {}) {
        if (b.head) { if (b.cloth) Rig.Basket.buckle(c, b, STEEL, o.light && turn(o.light, o.rot ?? 0)); Rig.whiskers(c, b, (k, d) => (k === 'lash' ? '#0a0710' : `rgba(255,248,232,${0.25 + 0.6 * smooth(0.1, 0.7, d)})`)); if (o.muzzle || b.pose.muzzle) Rig.muzzle(c, b, STEEL, o.light && turn(o.light, o.rot ?? 0)); return c; }
        if (b.rig && !o.side) { Rig.faces(b, ctx(c), 1, (q) => face(A, { b, c: q.canvas }, { ...o, side: 1, muzzle: false })); if (o.muzzle) cage(A, b, c, o); return c; }
        const g = ctx(c), F = Galga.features(b), M = Galga.muzzle(b), L = turn(o.light ?? [0.42, -0.74, 0.5], o.rot ?? 0), K = F.k, lv = o.level ?? 0;
        g.save(); g.setTransform(b.s, 0, 0, b.s, -b.bx * b.s, -b.by * b.s); g.lineCap = 'round'; g.lineJoin = 'round';
        const shape = (p, f) => { g.beginPath(); Galga.closed(g, p); g.fillStyle = f; g.fill(); };
        const soft = (r, fn) => { g.save(); g.filter = `blur(${r * b.s}px)`; fn(); g.restore(); };
        const inside = (p, fn) => { g.save(); g.beginPath(); Galga.closed(g, p); g.clip(); fn(); g.restore(); };
        const lin = (x0, y0, x1, y1, s) => { const q = g.createLinearGradient(x0, y0, x1, y1); s.forEach(([u, k]) => q.addColorStop(u, k)); return q; };
        const rad = (x, y, r, s) => { const q = g.createRadialGradient(x, y, 0, x, y, r); s.forEach(([u, k]) => q.addColorStop(u, k)); return q; };
        const ink = o.ink ?? '#0c0912', up = (d) => [L[0] * d, L[1] * d], P1 = o.light1 ?? '#f8ecd2';
        if (lv < 2 && F.innerMouth) {
            const m = F.innerMouth, x0 = m[0][0], x1 = m[3][0], y = m[0][1];
            shape(m, lin(x0, y, x1, y, [[0, '#16060d'], [0.6, '#4a0f16'], [1, '#6d1a1c']]));
            if (!lv) {
                shape(F.tongue, lin(x0, y - 3, x0 + 3, y + 9, [[0, '#f3a79a'], [0.4, '#d3605f'], [1, '#6b1a26']]));
                const t = F.tongue; soft(0.35, () => { g.strokeStyle = '#ffe3d6'; g.lineWidth = 0.55; g.globalAlpha = 0.85; line(g, Galga.open([t[1], t[2], t[3]].map(([x, y]) => [x - 0.5, y + 1]), 5)); g.stroke(); });
                g.strokeStyle = '#8a2a34'; g.globalAlpha = 0.6; g.lineWidth = 0.35; line(g, Galga.open([[t[0][0] + 2, t[0][1] + 2], [t[2][0], t[2][1] + 2.4], [t[4][0] - 3, t[4][1] - 1]], 5)); g.stroke(); g.globalAlpha = 1;
                // two teeth, no more: this is a poster
                const f = b.face, tooth = (p) => { g.fillStyle = '#fbf2dc'; g.beginPath(); f.P(p).forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.closePath(); g.fill(); };
                tooth([[86.4, 33.4], [89.2, 32.8], [87.4, 38.4]]); f.jaw && (() => { g.fillStyle = '#efe2c4'; g.beginPath(); f.jaw([[83, 29.4], [86, 29.6], [85.4, 24.6]]).forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.closePath(); g.fill(); })();
            }
        }
        // the jacket: its binding is piped in dark, stitched inside
        if (lv < 2 && b.d.jacket) {
            const j = b.d.jacket, m = cv(c.width, c.height), q = ctx(m), hem = (lw, col, dash) => { q.strokeStyle = col; q.lineWidth = lw; q.setLineDash(dash ?? []); for (const p of [j.p, j.hole]) { q.beginPath(); Galga.closed(q, p); q.stroke(); } };
            q.setTransform(b.s, 0, 0, b.s, -b.bx * b.s, -b.by * b.s);
            if (!lv) hem(6.7, '#f0a088', [1.3, 1]); if (!lv) { q.globalCompositeOperation = 'destination-out'; hem(6.1, '#000'); q.globalCompositeOperation = 'source-over'; }
            hem(4.3, lv ? 'rgba(10,20,48,.5)' : 'rgba(64,4,14,.85)'); q.globalCompositeOperation = 'destination-out'; hem(3.4, '#000'); q.globalCompositeOperation = 'source-over'; hem(0.9, lv ? 'rgba(10,20,48,.4)' : 'rgba(40,14,20,.8)');
            const im = q.getImageData(0, 0, m.width, m.height); for (let i = 0; i < b.JAC.length; i++) im.data[i * 4 + 3] *= b.JAC[i]; q.putImageData(im, 0, 0);
            g.save(); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 0.85; g.drawImage(m, b.bx, b.by, b.w / b.s, b.h / b.s); g.restore();
        }
        // the lips
        soft(0.5, () => { g.strokeStyle = '#2a1016'; g.globalAlpha = lv ? 0.4 : 0.6; g.lineWidth = 1.3; line(g, F.mouth); g.stroke(); });
        g.strokeStyle = ink; g.lineWidth = lv ? 0.6 : 0.62; g.globalAlpha = lv ? 0.7 : 0.95; line(g, F.mouth); g.stroke(); g.globalAlpha = 1;
        if (!lv) soft(0.9, () => { g.strokeStyle = '#1c1220'; g.globalAlpha = 0.5; g.lineWidth = 1.6; line(g, F.cheek); g.stroke(); });
        // the nose: wet, black, one light on it
        const n = F.nose, nx = n[2][0], ny = n[2][1];
        shape(n, lv ? ink : lin(nx - 2, ny - 4, nx - 1, ny + 5, [[0, '#4a4a5c'], [0.35, '#14121f'], [0.8, '#07060d'], [1, '#2b4a58']]));
        if (!lv) {
            soft(0.32, () => { g.strokeStyle = '#dfeaf0'; g.lineWidth = 0.7; g.globalAlpha = 0.95; line(g, Galga.open([n[0], n[1], n[2]].map(([x, y]) => [x - 0.35, y + 1.0]), 5)); g.stroke(); });
            g.strokeStyle = '#000'; g.lineWidth = 0.75; line(g, F.nostril); g.stroke();
        }
        // the eye
        if (lv < 3) {
            if (!lv) {
                soft(0.8, () => { g.strokeStyle = '#1b0a0c'; g.lineWidth = 2.1; g.globalAlpha = 0.75; line(g, F.lidLine); g.stroke(); });
                soft(0.7, () => { g.strokeStyle = '#ffd9a0'; g.lineWidth = 1.1; g.globalAlpha = 0.8; line(g, F.brow.map(([x, y]) => [x, y - 0.2])); g.stroke(); });
            }
            shape(F.eye, ink);
            if (!lv) inside(F.eye, () => {
                const [x, y] = F.iris.c, r = F.iris.r;
                g.fillStyle = rad(x - r * 0.2, y + r * 0.35, r * 1.15, [[0, '#ffc45e'], [0.45, '#c46a1c'], [0.8, '#5e2509'], [1, '#160604']]); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
                g.fillStyle = '#050308'; g.beginPath(); g.arc(x + r * 0.08, y - r * 0.02, r * 0.5, 0, 7); g.fill();
                soft(0.25, () => { g.fillStyle = 'rgba(5,3,8,.75)'; g.fillRect(x - 5, y - r * 2.1, 10, r * 1.35); });
            });
            if (!lv) {
                if ((b.d.face.open ?? 1) > 0.3) { g.fillStyle = '#fff'; g.beginPath(); g.arc(F.glint.c[0] + 0.9 * K, F.glint.c[1] + 0.35 * K, F.glint.r * 1.15, 0, 7); g.fill(); }
                g.strokeStyle = ink; g.lineWidth = 0.75; line(g, F.lidLine); g.stroke();
                soft(0.22, () => { g.strokeStyle = '#f6c48a'; g.globalAlpha = 0.8; g.lineWidth = 0.42; const e = F.eye; line(g, Galga.open([e[0], e[6], e[5], e[4]].map(([x, y]) => [x, y + 0.75]), 5)); g.stroke(); });
            }
        }
        // feet: the toes part in shade, the nails are horn
        if (lv < 2) for (const q of F.feet) {
            const a = (q.far ? 0.6 : 1) * (lv ? 0.5 : 1);
            soft(0.35, () => { g.strokeStyle = '#1a1424'; g.globalAlpha = 0.75 * a; g.lineWidth = 1.15; for (const p of q.toes) { line(g, p); g.stroke(); } });
            g.strokeStyle = '#120d18'; g.globalAlpha = 0.85 * a; g.lineWidth = 0.42; for (const p of q.toes) { line(g, p); g.stroke(); }
            g.globalAlpha = a; for (const p of q.nails) { g.fillStyle = '#17101a'; line(g, p); g.closePath(); g.fill(); g.strokeStyle = '#d9b98c'; g.lineWidth = 0.24; line(g, [p[0], p[1], p[2]]); g.stroke(); }
        }
        g.globalAlpha = 1;
        // the muzzle: its shadow on the face, leather straps, a cage of wire
        const w = 0.92, cast = [-L[0] * 1.5, -L[1] * 1.6];
        if (o.muzzle === false) { g.restore(); return c; }
        if (!lv) {
            g.save(); g.globalCompositeOperation = 'source-atop'; g.translate(...cast); soft(0.42, () => { g.strokeStyle = '#150d1c'; g.globalAlpha = 0.5; g.lineWidth = 1.2; for (const p of [...M.hoops, ...M.bars, M.nose]) { line(g, p); g.stroke(); } g.lineWidth = 2.6; for (const p of [M.strap, M.throat]) { line(g, p); g.stroke(); } }); g.restore();
            const under = cv(c.width, c.height), u = ctx(under); u.setTransform(b.s, 0, 0, b.s, -b.bx * b.s, -b.by * b.s); u.lineCap = 'butt'; u.lineJoin = 'round';
            straps(u, [[...M.throat, M.strap[M.strap.length - 1]], M.strap], L);
            const im = u.getImageData(0, 0, under.width, under.height); for (let i = 0; i < b.EAR.length; i++) if (b.EAR[i]) im.data[i * 4 + 3] *= 1 - b.EAR[i]; u.putImageData(im, 0, 0);
            g.drawImage(under, b.bx, b.by, b.w / b.s, b.h / b.s);
            const [bx, by] = M.strap[Math.floor(M.strap.length * 0.52)], [cx, cy] = M.strap[Math.floor(M.strap.length * 0.56)];
            g.save(); g.translate(bx, by); g.rotate(Math.atan2(cy - by, cx - bx)); g.fillStyle = '#1a0d08'; g.fillRect(-2.2, -1.9, 4.4, 3.8); g.strokeStyle = lin(0, -2, 0, 2, [[0, '#fff3c8'], [0.4, '#e6ab41'], [1, '#6b3c12']]); g.lineWidth = 0.75; g.strokeRect(-1.8, -1.6, 3.6, 3.2); g.beginPath(); g.moveTo(-1.8, 0); g.lineTo(1.6, 0); g.stroke(); g.restore();
            // the far side of the cage, seen through it
            g.globalAlpha = 0.5; g.strokeStyle = '#1b2436'; g.lineWidth = 0.55; for (const p of M.hoops) { line(g, p.map(([x, y]) => [x + 2.6, y - 0.6])); g.stroke(); } g.globalAlpha = 1;
            for (const p of [...M.bars, ...M.hoops, M.nose]) wire(g, p, w, L);
            // welds where the wires cross the hoops
            for (const h of M.hoops) for (const q of M.bars) { let d = 1e9, e; for (const u of h) for (const v of q) { const r = Math.hypot(u[0] - v[0], u[1] - v[1]); if (r < d) { d = r; e = u; } } if (d < 0.9) { g.fillStyle = '#0a0d18'; g.beginPath(); g.arc(e[0], e[1], 0.82, 0, 7); g.fill(); g.fillStyle = '#eef4f4'; g.beginPath(); g.arc(e[0] + up(0.2)[0], e[1] + up(0.2)[1], 0.42, 0, 7); g.fill(); } }
        } else {
            g.strokeStyle = o.wire ?? '#dfe6e8'; g.globalAlpha = lv === 1 ? 0.75 : 0.6; g.lineWidth = 0.9;
            for (const p of lv === 1 ? [...M.hoops, ...M.bars, M.nose] : [M.hoops[0], M.hoops[2], M.bars[0], M.bars[3], M.nose]) { line(g, p); g.stroke(); }
            const u = cv(c.width, c.height), q = ctx(u); q.setTransform(b.s, 0, 0, b.s, -b.bx * b.s, -b.by * b.s); q.strokeStyle = ink; q.lineWidth = 1.6; for (const p of [M.strap, [...M.throat, M.strap[M.strap.length - 1]]]) { line(q, p); q.stroke(); }
            const im = q.getImageData(0, 0, u.width, u.height); for (let i = 0; i < b.EAR.length; i++) if (b.EAR[i]) im.data[i * 4 + 3] *= 1 - b.EAR[i]; q.putImageData(im, 0, 0); g.globalAlpha = 0.8; g.drawImage(u, b.bx, b.by, b.w / b.s, b.h / b.s); g.globalAlpha = 1;
            if ((b.d.face.open ?? 1) > 0.3) { g.fillStyle = P1; g.beginPath(); g.arc(F.glint.c[0], F.glint.c[1] + 0.3, F.glint.r * 0.9, 0, 7); g.fill(); }
        }
        g.restore();
        return c;
    }

    // The race muzzle on a posed body (rig/dog.js): its shadow, the straps, the far wires, then the near ones.
    // The muzzle in airbrush: chrome that mirrors a pale sky, a dark line of land and warm ground, a white star where the lamp is; waxed leather with its thread
    const STEEL = (() => {
        const { abs, max, min, floor } = Math, ramp = (S) => { const P = S.map(([t, c]) => [t, rgb(c)]); return (t, o) => { let i = 0; while (i < P.length - 2 && t > P[i + 1][0]) i++; const [a, A] = P[i], [b, B] = P[i + 1], f = clamp((t - a) / (b - a)); for (let k = 0; k < 3; k++) o[k] = lerp(A[k], B[k], f); }; };
        const sky = ramp([[-1, '#f4f6f2'], [-0.5, '#b9ccd4'], [-0.16, '#5f7a90'], [-0.02, '#131a2c'], [0.2, '#2c2c44'], [0.55, '#a07a55'], [0.85, '#d9a868'], [1, '#6b4326']]), gold = ramp([[-1, '#fff2c4'], [-0.4, '#e2b04e'], [0, '#5c3510'], [0.4, '#a86f28'], [1, '#f0c878']]), hide = ramp([[0, '#140a0c'], [0.35, '#3b1c14'], [0.7, '#7a4022'], [0.95, '#b9743f'], [1.25, '#eeb87c']]);
        return { line: [12, 12, 24], edge: 0.22, edgePx: 0.45, shade: [0.4, 0.33, 0.44], soft: 0.55, mat(kind, q, o) {
            const [x, y, z] = q.n, near = smooth(5, 14, q.w);
            if (kind === 2 || kind === 3) { const e = abs(q.u), gr = noise(q.v * 1.7, q.u * 3 + kind * 9, 3) - 0.5, th = kind === 3 ? e > 0.66 && e < 0.86 : e < 0.12; hide(clamp(0.2 + 0.72 * max(0, q.l) + 0.12 * gr * near - 0.2 * smooth(0.86, 1, e) * (kind === 3 ? 1 : 0)), o); const s = q.s ** 26 * 0.55; for (let k = 0; k < 3; k++) o[k] += s * [235, 215, 190][k]; if (th && near) { const f = q.v / 1.9 - floor(q.v / 1.9), t = near * smooth(0.1, 0.2, f) * smooth(0.78, 0.66, f); for (let k = 0; k < 3; k++) o[k] = lerp(o[k], [226, 190, 132][k] * (0.45 + 0.6 * max(0, q.l)), t); } return; }
            (kind === 4 ? gold : sky)(clamp(y + 0.25 * x * (kind === 4 ? 0 : 1) + near * 0.1 * (noise(q.v * 0.6, q.u * 4, 7) - 0.5), -1, 1), o); const f = 0.35 + 0.65 * smooth(0.02, 0.42, z), l = 0.5 + 0.6 * max(0, q.l), s = min(1, q.s ** 60 * 1.3 + q.s ** 14 * 0.25); for (let k = 0; k < 3; k++) o[k] = lerp(o[k] * f * l, 255, s);
            if (near && kind !== 4) { const r = kind === 5 ? 0.5 : smooth(0.72, 0.8, noise(q.v * 0.24, q.u * 2, 19)) * 0.5, sc = smooth(0.8, 0.86, noise(q.v * 0.9 + q.u * 7, q.u * 26, 23)) * 0.5; for (let k = 0; k < 3; k++) o[k] = lerp(lerp(o[k], [104, 58, 34][k], r * near * 0.6), 245, sc * near * max(0, q.l)); }
        } };
    })();
    function cage(A, b, c, o = {}) {
        const M = Rig.cage(b), g = ctx(c), L = turn(o.light ?? [0.42, -0.74, 0.5], o.rot ?? 0), fine = b.s * M.k > 1.1, pathOf = (g, p) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); };
        g.save(); g.setTransform(b.s, 0, 0, b.s, -b.bx * b.s, -b.by * b.s); g.lineCap = 'round'; g.lineJoin = 'round';
        g.save(); g.globalCompositeOperation = 'source-atop'; g.translate(-L[0] * 1.1, -L[1] * 1.3); g.strokeStyle = '#150d1c'; g.globalAlpha = 0.4; g.lineWidth = 0.75; for (const w of M.wires) if (w.f > 0) { pathOf(g, w.p); g.stroke(); } g.lineWidth = 2; for (const w of M.straps) { pathOf(g, w.p); g.stroke(); } g.restore();
        for (const w of M.straps) { for (const [col, lw, dy] of [['#0d0708', 2.05, 0], ['#5a2f1c', 1.6, 0], ['#a4603a', 0.5, -0.5]]) { g.save(); g.translate(0, dy); g.strokeStyle = col; g.lineWidth = lw; pathOf(g, w.p); g.stroke(); g.restore(); } if (fine) { g.save(); g.strokeStyle = 'rgba(240,205,150,.7)'; g.lineWidth = 0.18; g.setLineDash([0.7, 0.5]); g.translate(0, 0.42); pathOf(g, w.p); g.stroke(); g.restore(); } }
        for (const w of M.wires) {
            const near = w.f > -0.1, lw = w.kind === 'rim' ? 1.15 : w.kind === 'ring' ? 0.86 : 0.72;
            if (!near) { g.globalAlpha = 0.8; g.strokeStyle = '#141b2e'; g.lineWidth = lw * 0.9; pathOf(g, w.p); g.stroke(); g.strokeStyle = '#56708a'; g.lineWidth = lw * 0.28; pathOf(g, w.p); g.stroke(); g.globalAlpha = 1; continue; }
            if (fine) wire(g, w.p.map((q) => [q[0], q[1]]), lw, L); else { g.strokeStyle = '#0d1220'; g.lineWidth = lw * 1.3; pathOf(g, w.p); g.stroke(); g.strokeStyle = '#dfe8ea'; g.lineWidth = lw * 0.62; pathOf(g, w.p); g.stroke(); }
        }
        g.restore(); return c;
    }

    // An echo: the same profile again, cut as a frisket in a few planes. Its back and face are
    // knife edges; its belly and legs die away in spray. level 1..3: paler and simpler.
    const ECHO = [
        { light: '#efe3c8', half: '#8fa0b4', dark: '#2a406c', jac: ['#5f9ad0', '#1f4f94', '#0d2450'], num: '#f8ecd2', trim: '#f8ecd2' },
        { light: '#b9c0c4', half: '#5f7ba0', dark: '#1d335f', jac: ['#dfe0d8', '#a3afbb', '#4a6084'], num: '#0e1a38', trim: '#26406e' },
        { light: '#7f9ab6', half: '#3c5a88', dark: '#152a55', jac: ['#3d7f80', '#17565c', '#0a2a3a'], num: '#a9bfcb', trim: '#7f9ab6' },
    ];
    function echo(A, d, s, o = {}) {
        const lv = o.level ?? 1, P = ECHO[lv - 1], q3 = [P.light, P.half, P.dark].map(rgb), j3 = P.jac.map(rgb), num = rgb(P.num), trim = rgb(P.trim);
        const b = d.rig ? sweep(d, Math.max(1, Math.round((o.sweep ?? 0.7) * s))) : sweep(Galga.build(d, s, { jacket: 1, number: o.number, numeral }), Math.round((3 + lv) * s)), L = turn(o.light ?? [0.42, -0.74, 0.5], o.rot ?? 0), a = [0, 0, 0], w = b.w;
        const [y0, y1] = o.fade ?? [82, 124], [th1, th2] = [0.62, 0.16];
        const res = { b, c: Galga.paint(b, (i) => {
            const l = b.NX[i] * L[0] + b.NY[i] * L[1] + b.NZ[i] * L[2] - 0.22 * b.AO[i] - 0.35 * b.FAR[i], x = i % w, y = (i / w) | 0, aa = 0.02;
            // two cuts: at each, the darker plane is dense at the knife and lets go downwards
            const e1 = smooth(th1 - aa, th1 + aa, l), e2 = smooth(th2 - aa, th2 + aa, l), u1 = Math.exp(-(th1 - l) * 3.2), u2 = Math.exp(-(th2 - l) * 2.6);
            const pick = (c, j) => { const mid = lerp(c[0][j], c[1][j], clamp(0.35 + 0.65 * u1)), low = lerp(c[1][j], c[2][j], clamp(0.3 + 0.7 * u2)); return lerp(lerp(low, mid, e2), c[0][j], e1); };
            for (let j = 0; j < 3; j++) { a[j] = pick(q3, j); if (b.JAC[i]) { let v = pick(j3, j); v += (num[j] * (0.7 + 0.3 * e1) - v) * b.NUM[i]; v += (trim[j] * (0.75 + 0.25 * e1) - v) * b.TRIM[i] * (1 - b.NUM[i]); a[j] += (v - a[j]) * b.JAC[i]; } }
            if (b.EAR[i]) { const e = b.EAR[i] * (b.FAR[i] ? 1 : 0.92), k = clamp(0.5 - (l - 0.35) * 0.7); for (let j = 0; j < 3; j++) a[j] += (lerp(q3[1][j], q3[2][j], k) - a[j]) * e; }
            if (b.CAP[i] && o.cap) { const f = b.CAP[i] * o.cap; a[0] *= 1 - 0.45 * f; a[1] *= 1 - 0.6 * f; a[2] *= 1 - 0.66 * f; }
            const X = b.bx + x / b.s, Y = b.by + y / b.s, f = (1 - smooth(y0, y1, Y + smooth(200, 90, X) * 12)) * smooth(o.tail?.[0] ?? 20, o.tail?.[1] ?? 150, X) ** 0.8;
            const T = 0.08 + 0.84 * A.dot(x, y, 60 + lv), hard = clamp((f - T) * 6.25 + 0.5), al = f + (hard - f) * 0.6; const n = (A.dot(x, y, 70) - 0.5) * 12;
            return [a[0] + n, a[1] + n, a[2] + n, al * (o.alpha ?? 1)];
        }) };
        face(A, res, { ...o, level: lv, ink: P.dark });
        // the face goes with the fade too: it was drawn whole
        return res;
    }

    // The shadow a dog throws on the sand: her own silhouette, laid down. Crisp under the
    // chest, softer and thinner towards the tail.
    function shadow(A, s, { b }, { x, y, k, lay = 0.2, lean = -0.3, rot = -0.07, color = '#170b18', alpha = 0.9 }) {
        const m = cv(b.w, b.h), g = ctx(m), im = g.createImageData(b.w, b.h); for (let i = 0; i < b.w * b.h; i++) im.data[i * 4 + 3] = 255 * b.A[i]; g.putImageData(im, 0, 0);
        const put = (q, blur) => { q.save(); if (blur) q.filter = `blur(${blur * A.k}px)`; q.translate(x, y); q.rotate(rot); q.transform(k, 0, lean * k, lay * k, 0, 0); q.translate(-215, -120); q.drawImage(m, b.bx, b.by, b.w / b.s, b.h / b.s); q.restore(); };
        const part = (x0, x1, a0, a1) => (q, blur) => { put(q, blur); q.globalCompositeOperation = 'destination-in'; A.fade(x0, 0, x1, 0, a0, a1)(q); };
        A.spray(s, (q) => part(x + 40 * k, x - 150 * k, 0.62, 0.3)(q, 9), { color, alpha, grain: 0.6 });
        A.spray(s, (q) => part(x + 60 * k, x - 170 * k, 1, 0.08)(q, 1), { color, alpha, grain: 0.3 });
    }

    // The rest of the oval: a wall of fluted enamel, three tiers of hats, a rail of globes.
    function terrace(A, V, s, { x0 = -60, x1 = 1660, tiersFrom = 640, r = 24.2, seed = 'terrace' } = {}) {
        const g = s.g, R = Motion.rng(seed), solid = (path, c) => { g.fillStyle = c; g.beginPath(); path(g); g.fill(); }, box = [-A.m, 360, A.W + 2 * A.m, 300];
        const span = (q, a) => [V.col(q, a), V.col(q, x1)];
        // hats beyond the wall
        for (let i = 3; i >= 0; i--) {
            const rr = r + 0.8 + i * 0.8, y = 0.5 + i * 0.19, [a, b] = span(rr, tiersFrom);
            solid(V.band(rr, 0.2, rr, y + 0.12, a, b), mix('#0a1230', '#15234b', i / 3));
            for (let q = a; q < b; q += (0.3 + 0.24 * R()) / rr) {
                const p = V.on(rr, q, y + 0.13), w = p[2] * 0.12 * (0.8 + 0.5 * R()), lit = 0.25 + 0.75 * R();
                if (R() < 0.16) continue;
                g.globalAlpha = 0.35 + 0.5 * lit; g.fillStyle = mix('#7d5426', '#ffdf9c', lit); g.beginPath(); g.moveTo(p[0] - w * 1.2, p[1]); g.quadraticCurveTo(p[0], p[1] - w * 1.0, p[0] + w * 1.2, p[1]); g.quadraticCurveTo(p[0], p[1] - w * 0.25, p[0] - w * 1.2, p[1]); g.fill();
                g.fillStyle = '#1b2446'; g.beginPath(); g.ellipse(p[0], p[1] - w * 0.5, w * 0.6, w * 0.6, 0, Math.PI, 0); g.fill();
            }
            g.globalAlpha = 1;
        }
        // the rail of globes at the top
        const [a, b] = span(r + 4, tiersFrom), rt = r + 4;
        solid(V.band(rt, 1.3, rt, 1.36, a, b), '#c78a37');
        for (let q = a + 0.01; q < b; q += 0.043) { const p = V.on(rt, q, 1.44), w = p[2] * 0.075; A.spray(s, A.pool(p[0], p[1], w * 6, { p: 1.3, a0: 0.8 }), { color: '#f0c470', grain: 0.4, box: [p[0] - w * 7, p[1] - w * 7, w * 14, w * 14] }); g.fillStyle = '#fff6dc'; g.beginPath(); g.arc(p[0], p[1], w, 0, 7); g.fill(); }
        // the wall: fluted, with a brass lip and, on its near stretch, rising suns
        const [w0, w1] = [V.col(r, x0 - 60), V.col(r, x1)], wall = V.band(r, 0, r, 0.52, w0, w1, 140);
        solid(wall, '#0d1a3d');
        A.spray(s, A.edge(wall, 26, [0, -1], 0.8), { color: '#2c5680', grain: 0.45, box, cut: wall });
        const lay = g; let n = 0;
        for (let q = w0 - 0.05 / r; q < w1; q += 0.98 / r, n++) {
            const M = (x, y) => V.on(r - 0.01, q + x / r, y), k = 0.7 + 0.3 * R(), arc = (rad, a0, a1, m = 14) => { const o = []; for (let i = 0; i <= m; i++) { const a = a0 + (a1 - a0) * i / m; o.push(M(Math.cos(a) * rad, 0.055 + Math.sin(a) * rad * 0.94)); } return o; };
            const C0 = M(0, 0.055); if (C0[0] < -A.m - 120) continue;
            const G = lay.createRadialGradient(C0[0], C0[1], 0, C0[0], C0[1], C0[2] * 0.44); G.addColorStop(0, `rgba(230,171,65,${0.85 * k})`); G.addColorStop(0.35, `rgba(184,122,44,${0.55 * k})`); G.addColorStop(1, 'rgba(60,100,140,.22)');
            for (let i = 0; i < 9; i++) { const a0 = 0.06 + i * (Math.PI - 0.12) / 9, a1 = a0 + 0.19; lay.fillStyle = G; lay.beginPath(); poly([...arc(0.13, a0, a1, 3), ...arc(i % 2 ? 0.27 : 0.325, a0, a1, 4).reverse()])(lay); lay.fill(); }
            lay.fillStyle = mix('#8a5a26', '#f3c469', k); lay.beginPath(); poly(arc(0.095, 0, Math.PI))(lay); lay.fill();
            // a pilaster between two suns
            const [p0, p1, p2, p3] = [M(0.455, 0.05), M(0.455, 0.37), M(0.525, 0.37), M(0.525, 0.05)], Q = lay.createLinearGradient(p0[0], 0, p3[0], 0); Q.addColorStop(0, '#0a1430'); Q.addColorStop(0.5, '#1d3a5e'); Q.addColorStop(0.7, '#4a708c'); Q.addColorStop(1, '#0a1430'); lay.fillStyle = Q; lay.beginPath(); poly([p0, p1, p2, p3])(lay); lay.fill();
        }
        for (const [u, h, c] of [[0.485, 0.045, '#ffe2a0'], [0.44, 0.022, '#c78a37'], [0.4, 0.014, '#7d5426'], [0.0, 0.05, '#070d22']]) solid(V.band(r - 0.01, u, r - 0.01, u + h, w0, w1, 140), c);
        A.spray(s, A.edge(wall, 30, [0, 1], 0.6), { color: '#060b1e', grain: 0.45, box });
        // its light lying on the asphalt
        A.spray(s, (q) => { q.filter = `blur(${9 * A.k}px)`; q.fillStyle = '#000'; q.beginPath(); V.band(r - 0.7, 0, r - 0.25, 0, w0, w1, 140)(q); q.fill(); }, { color: '#4f7c9c', alpha: 0.5, grain: 0.5 });
    }

    // Sand kicked back by a foot. Where a grain thrown at angle a and speed v is after u seconds:
    const throwAt = (o, v, a, u) => [o.x + Math.cos(a) * v * u, o.y - Math.sin(a) * v * u + o.g * u * u / 2];
    // o.arcs: [angle, speed, strength] of each fan of sand; every fan is a mist of droplets,
    // dense at the foot and along its upper side, and the grains that fly in it.
    function kick(A, s, o) {
        const R = Motion.rng('kick' + (o.seed ?? 1)), F = { g: 620, spread: [1.75, 3.08], arcs: [[1.98, 520, 0.6], [2.16, 615, 0.9], [2.36, 590, 0.8], [2.54, 640, 1], [2.72, 590, 0.9], [2.88, 610, 1], [3.02, 520, 0.8]], speed: 430, life: 1.05, n: 2600, ...o };
        const low = [F.x - 420, F.y - 120, 620, 200];
        A.spray(s, A.pool(F.x - 150, F.y + 26, 300, { ry: 46, p: 1.1, a0: 0.75, rot: -0.08 }), { color: '#c79c66', grain: 1, box: low });
        A.spray(s, A.pool(F.x - 60, F.y + 14, 170, { ry: 24, p: 1.2, a0: 0.8, rot: -0.08 }), { color: '#f3dcab', grain: 1, box: low });
        for (const [a, v, k] of F.arcs) for (const [w, col, al, up] of [[1, '#b98a57', 0.24, 0.5], [0.5, '#f1d8a6', 0.32, 0.16], [0.2, '#fffaec', 0.4, 0]]) A.spray(s, (q) => {
            for (let i = 0; i <= 70; i++) {
                const u = i / 70, T = u * F.life * 0.92, [x, y] = throwAt(F, v, a, T), r = (3.5 + 40 * u ** 0.9) * w, e = al * k * (1 - u) ** 0.9 * smooth(0, 0.04, u);
                const G = q.createRadialGradient(x, y + r * up, 0, x, y + r * up, r); G.addColorStop(0, `rgba(0,0,0,${e})`); G.addColorStop(0.5, `rgba(0,0,0,${e * 0.55})`); G.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = G; q.fillRect(x - r, y - r, 2 * r, 3 * r);
            }
        }, { color: col, grain: 1, box: [F.x - 640, F.y - 400, 700, 480] });
        // the spatter flies in arcs: a few thrown fans, thick at the start, a loose haze round them
        const G = []; for (let i = 0; i < F.n; i++) {
            const arc = F.arcs[(R() * F.arcs.length) | 0], loose = R() < 0.3, e = R(), big = R(), T = F.life * (0.8 + 0.4 * R()), t0 = R() ** 1.35;
            const a = loose ? lerp(F.spread[0], F.spread[1], R()) : arc[0] + (R() + R() - 1) * 0.07, v = loose ? F.speed * (0.18 + 0.92 * R() ** 0.7) : arc[1] * (0.93 + 0.1 * R());
            const r = 0.4 + 0.9 * e * e + (big > 0.93 ? 0.6 + 2.8 * R() ** 2 : 0), q = [], m = 5 + ((R() * 3) | 0); for (let j = 0; j < m; j++) { const h = j / m * 6.283 + R() * 0.7, l = 0.72 + 0.5 * R(); q.push([Math.cos(h) * l, Math.sin(h) * l]); }
            G.push({ a, v, t: t0 * T, r, T, q, tone: R(), spin: (R() - 0.5) * 9 });
        }
        return { F, G };
    }
    function grains(g, { F, G }, t, drift = 0.16) {
        for (const p of G) {
            const u = (p.t + t * drift) % p.T, [x, y] = throwAt(F, p.v, p.a, u), al = smooth(0, 0.06, u) * smooth(p.T, p.T * 0.75, u); if (al <= 0 || y > F.y + 34) continue;
            g.globalAlpha = al * (0.55 + 0.45 * p.tone); g.fillStyle = p.tone < 0.25 ? '#9b7044' : p.tone < 0.55 ? '#d8b078' : '#fbeccb';
            if (p.r < 1.2) { g.beginPath(); g.arc(x, y, p.r, 0, 7); g.fill(); continue; }
            const h = p.spin * (u + 1), c = Math.cos(h) * p.r, n = Math.sin(h) * p.r, pt = p.q.map(([a, b]) => [x + a * c - b * n, y + a * n + b * c]);
            g.globalAlpha = al; g.fillStyle = '#5b3b2a'; g.beginPath(); poly(pt)(g); g.fill();
            g.save(); g.beginPath(); poly(pt)(g); g.clip(); g.fillStyle = '#f0d3a0'; g.beginPath(); g.arc(x + p.r * 0.35, y - p.r * 0.5, p.r * 0.95, 0, 7); g.fill(); g.restore();
        }
        g.globalAlpha = 1;
    }

    // The arm that carries the hare: a trolley on the rail and a blade swept up to the hare,
    // drawn round the foot of the blade in the picture's own units.
    const ARM = {
        box: [-150, -316, 260, 346], feet: [], cell: 1,
        parts: [
            { n: 'blade', p: [[-74, -4], [-58, -26], [-44, -56], [-36, -92], [-32, -132], [-26, -172], [-15, -210], [0, -246], [14, -272], [26, -280], [34, -270], [30, -246], [15, -210], [3, -172], [-3, -132], [-2, -94], [2, -60], [8, -30], [16, -7], [-24, -2]], flat: 0.1 },
            { n: 'pod', p: [[-140, 4], [-112, -4], [-78, -11], [-42, -18], [-6, -22], [30, -22], [58, -17], [78, -9], [87, 0], [87, 6], [78, 11], [56, 14], [10, 15], [-44, 13], [-96, 8.6]], flat: 0.1, bumps: [[10, -12, 60, 4, 0.02, 2.4]] },
        ],
    };

    // Small things lying in the sand: clods with their shadows, and the prints of the last lap.
    function litter(A, V, s, { n = 520, prints = [], seed = 'litter', clear } = {}) {
        const g = s.g, R = Motion.rng(seed);
        const print = (q, a, turn, size) => {
            // two axes of the ground at that spot, in the picture: along the run, and across it
            const o = V.lane(q, a), e = 0.01, u = V.lane(q, a + e), v = V.lane(q + e * 19.9, a), U = [(u[0] - o[0]) / (e * 19.9), (u[1] - o[1]) / (e * 19.9)], W = [(v[0] - o[0]) / (e * 19.9), (v[1] - o[1]) / (e * 19.9)], c = Math.cos(turn), n = Math.sin(turn);
            const at = (x, y) => { const p = (x * c - y * n) * size, r = (x * n + y * c) * size; return [o[0] + U[0] * p + W[0] * r, o[1] + U[1] * p + W[1] * r]; };
            const blob = (x, y, rx, ry, rot = 0, m = 18) => { const pts = []; for (let i = 0; i < m; i++) { const h = i / m * 6.2832, X = Math.cos(h) * rx, Y = Math.sin(h) * ry * (1 - 0.18 * Math.cos(h)); pts.push(at(x + X * Math.cos(rot) - Y * Math.sin(rot), y + X * Math.sin(rot) + Y * Math.cos(rot))); } return pts; };
            const press = (pts) => {
                const lift = o[2] * size * 0.05; g.fillStyle = 'rgba(255,240,200,.75)'; g.beginPath(); poly(pts.map(([x, y]) => [x - lift * 0.7, y + lift * 1.1]))(g); g.fill();
                g.fillStyle = '#3a2220'; g.beginPath(); poly(pts)(g); g.fill();
                g.save(); g.beginPath(); poly(pts)(g); g.clip(); g.fillStyle = 'rgba(150,104,62,.9)'; g.beginPath(); poly(pts.map(([x, y]) => [x - lift * 1.0, y + lift * 1.6]))(g); g.fill(); g.restore();
            };
            // a greyhound's foot: long middle toes, a small three-lobed pad, nails
            press([...blob(-0.36, 0, 0.3, 0.32)]); for (const [x, y, r] of [[0.28, -0.4, -0.3], [0.28, 0.4, 0.3], [0.74, -0.17, -0.08], [0.74, 0.17, 0.08]]) { press(blob(x, y, 0.25, 0.14, r)); press(blob(x + 0.4, y * 1.06, 0.06, 0.03, r, 8)); }
        };
        for (const p of prints) print(...p);
        for (let i = 0; i < n; i++) {
            const q = 0.15 + 7 * R() ** 1.2, a = 0.36 + 1.05 * R() ** 1.6, p = V.lane(q, a), r = p[2] * (0.0022 + 0.011 * R() ** 5); if (p[0] < -A.m || p[0] > A.W + A.m || p[1] > A.H + A.m || r < 0.5 || (clear && clear(p[0], p[1]))) { R(); continue; }
            const m = 6 + ((R() * 3) | 0), pts = []; for (let k = 0; k < m; k++) { const h = k / m * 6.2832 + R() * 0.5, l = r * (0.7 + 0.5 * R()); pts.push([p[0] + Math.cos(h) * l * 1.15, p[1] + Math.sin(h) * l * 0.8]); }
            g.fillStyle = 'rgba(30,16,26,.62)'; g.beginPath(); g.ellipse(p[0] - r * 1.5, p[1] + r * 0.55, r * 2.1, r * 0.6, -0.12, 0, 7); g.fill();
            g.fillStyle = '#7b5230'; g.beginPath(); poly(pts)(g); g.fill(); g.save(); g.beginPath(); poly(pts)(g); g.clip(); g.fillStyle = '#f6dfae'; g.beginPath(); g.arc(p[0] + r * 0.45, p[1] - r * 0.5, r * 0.85, 0, 7); g.fill(); g.restore();
        }
    }
    // The dark air an airbrush leaves behind a figure so that its edge comes forward: the
    // figure's own mask, blurred. body: only down to that height of the drawing (no legs).
    function behind(A, s, { b }, put, { color = C.night, r = 12, alpha = 0.8, dx = 0, dy = 0, body = 1e9, mode = 'source-over' } = {}) {
        const m = cv(b.w, b.h), g = ctx(m), im = g.createImageData(b.w, b.h), c = rgb(color); for (let i = 0; i < b.w * b.h; i++) { const Y = b.by + ((i / b.w) | 0) / b.s; im.data[i * 4] = c[0]; im.data[i * 4 + 1] = c[1]; im.data[i * 4 + 2] = c[2]; im.data[i * 4 + 3] = 255 * b.A[i] * (1 - smooth(body - 16, body + 16, Y)); } g.putImageData(im, 0, 0);
        s.g.save(); s.g.globalCompositeOperation = mode; s.g.globalAlpha = alpha; s.g.filter = `blur(${r * A.k}px)`; s.g.translate(dx, dy); put(s.g, b, m); s.g.restore();
    }
    // The sheet the poster is printed on: tooth, ink that did not quite take, a breath of night
    // at the corners. Two overlays, painted once.
    function paper(A) {
        const w = A.env.px[0], h = A.env.px[1], c = cv(w, h), g = ctx(c), im = g.createImageData(w, h), d = im.data, q = 1 / A.px;
        for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
            const u = x * q, v = y * q, fib = noise((u * 0.86 + v * 0.5) * 0.5, (v * 0.86 - u * 0.5) * 0.12, 91) * 0.4 + noise((u * 0.94 - v * 0.34) * 0.13, (v * 0.94 + u * 0.34) * 0.5, 92) * 0.3 + noise((u * 0.4 + v * 0.92) * 0.42, (v * 0.4 - u * 0.92) * 0.16, 95) * 0.3, tooth = A.dot(x, y, 88), mott = noise(u * 0.012, v * 0.012, 93) * 0.6 + noise(u * 0.05, v * 0.05, 94) * 0.4;
            const vx = (x / w - 0.52) / 0.62, vy = (y / h - 0.48) / 0.66, vig = smooth(0.75, 1.75, vx * vx + vy * vy);
            let e = (fib - 0.5) * 0.1 + (tooth - 0.5) * 0.05 + (mott - 0.5) * 0.05; if (tooth > 0.9985) e += 0.16; // a speck of bare paper
            e -= vig * 0.34; const a = Math.abs(e); const f = e > 0; d[i] = f ? 255 : 8; d[i + 1] = f ? 244 : 10; d[i + 2] = f ? 220 : 30; d[i + 3] = 255 * Math.min(1, a);
        }
        g.putImageData(im, 0, 0);
        return c;
    }

    return { FACE, C, studio, plan, ramp, rgb, rgba, mix, clamp, smooth, lerp, noise, hash, poly, cv, ctx, streamline, sweep, turn, dog, numeral, COAT, TAN, RED, FAR, MIRROR, PLATE, chrome, metal, tube, sky, moon, beam, stand, tower, track, rail, hare, glint, face, echo, shadow, slip, flashes, terrace, litter, behind, paper, kick, grains, wire, ARM, HARE, SAND };
})();
