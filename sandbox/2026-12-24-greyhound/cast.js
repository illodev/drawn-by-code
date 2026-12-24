// The cast on call: any drawing of Galga.D in any of the three paints, painted once and kept.
//
//   const s = Cast.dog('deco', 'strike', { number: 1, muzzle: 1 });
//   Cast.put(g, s, x, y, k, { rot, flip, alpha, tint: ['#0c1a3e', 0.4] });
//
// (x, y) is where the drawing's `at` goes: the middle of her body over the line of the ground.
// k: logical units per unit of the drawing (a dog is about 390 long at full stretch).
const Cast = (() => {
    let env = null, A = null;
    const { min, max, hypot } = Math, clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), lerp = (a, b, t) => a + (b - a) * t;
    const rgb = (h) => (typeof h === 'string' ? [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) : h), mix = (a, b, t) => rgb(a).map((v, i) => lerp(v, rgb(b)[i], t));
    const cv = (w, h) => { const c = document.createElement('canvas'); c.width = max(1, Math.ceil(w)); c.height = max(1, Math.ceil(h)); return c; };
    async function start(e, scopes = ['gouache', 'deco', 'cel'], index) { env = e; A = Deco.studio(e); await Store.load(scopes, index); }

    // ---- colours ---------------------------------------------------------------------
    // Coats of the other dogs: multiplied over the white one (no cinnamon hood). Things have names.
    const COATS = { white: null, black: ['#4a4658'], blue: ['#8d99ad'], fawn: ['#dcae78'], brindle: ['#b98a58', 1], red: ['#bd7647'] };
    const MATS = {
        coat: '#f3ead6', cap: '#b5683a', skin: '#c98f6b', skinDark: '#7a4a33', nail: '#e6bfa4', shirt: '#efe9dc', suit: '#1b2242', tweed: '#6a5742', glove: '#e9e4da',
        leather: '#1d1a22', tan: '#8a5227', sole: '#3b2a20', red: '#c8161d', cream: '#f8ecd2', gold: '#d9a13a', chrome: '#b9c6d2', steel: '#6d7c8c', rubber: '#23232b', wood: '#7a4f2c', glass: '#bcd6dc', orange: '#e8641c', nose: '#17131c', tongue: '#cf6a6c', pad: '#3a2a33',
    };
    const colour = (d, m) => rgb((d.mats ?? {})[m] ?? MATS[m] ?? (/^#/.test(m) ? m : MATS.coat));
    const LIGHT = { gouache: [-0.5, -0.7, 0.51], deco: [0.42, -0.74, 0.5], cel: [-0.56, -0.7, 0.44] }, INK = { gouache: '#141a30', deco: '#0c0912', cel: '#2a1730' };

    // The jackets of the race: 1 red (hers), 2 blue, 3 white, 4 green, 5 orange, 6 black. o.jacket overrides.
    const JACKETS = { 1: null, 2: '#2c69b4', 3: '#efe6d2', 4: '#1f7a50', 5: '#e0701c', 6: '#34303e' };
    // ---- the three paints, for a drawing with a dog's face --------------------------------
    // A dog that is put down flipped has a jacket painted for it, with the number the other way round, so that it reads (put does it).
    const digits = (o) => (o.back ? (g, n) => { g.scale(-1, 1); Deco.numeral(g, n); } : Deco.numeral);
    function withFace(paint, d, s, o) {
        const n = o.number, jk = n ? 1 : 0, L = o.light ?? LIGHT[paint];
        if (paint === 'deco') {
            d = { ...d, parts: d.parts.map((p) => ({ ...p })) };   // on a copy: the puppy's parts are constants, and changed in place they were flatter (and painted again) at every call
            for (const p of d.parts) if (p.bumps && !/skull|ear|jaw/.test(p.n)) p.bumps = p.bumps.filter((b) => min(b[2], b[3]) >= 4 * (d.cell ? 0.4 : 1)).map((b) => [b[0], b[1], b[2], b[3], b[4], b[5] * 0.8]);
            const r = Deco.dog(A, d, s, { jacket: jk, number: n, numeral: digits(o), light: L }); Deco.face(A, r, { light: L, muzzle: !!o.muzzle }); return [r.c, r.b];
        }
        const b = Galga.build(d, s, { jacket: jk, number: n, numeral: digits(o) });
        if (paint === 'gouache') {
            const e = o.level ?? 0, l = hypot(...L), c = Gouache.dog(b, (i) => { const v = (b.NX[i] * L[0] + b.NY[i] * L[1] + b.NZ[i] * L[2]) / l; return [clamp(0.36 + 0.52 * v - 0.34 * b.AO[i] - 0.16 * b.FAR[i] + e, 0.02, 1), 0.5 * v]; }, { k: env.k, size: o.brush ?? 1 }).canvas;
            if (o.muzzle) wires(c, b); return [c, b];
        }
        const c = Cel.dog(b, { light: L, rim: o.rim, pal: o.pal, eye: 1.2, pupEye: 1.2 }).canvas;
        if (jk) clothed(c, b, L);
        if (o.muzzle) wires(c, b); return [c, b];
    }
    function recolour(c, fn) { const g = c.getContext('2d', { willReadFrequently: true }), im = g.getImageData(0, 0, c.width, c.height); for (let i = 0; i < c.width * c.height; i++) if (im.data[i * 4 + 3]) fn(im.data, i); g.putImageData(im, 0, 0); }
    const onDrawing = (c, b, fn) => { const g = c.getContext('2d'); g.save(); g.setTransform(b.s, 0, 0, b.s, -b.bx * b.s, -b.by * b.s); g.lineCap = 'round'; g.lineJoin = 'round'; fn(g); g.restore(); };
    const trace = (g, p) => { g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); };
    function wires(c, b) {
        const M = Galga.muzzle(b); onDrawing(c, b, (g) => {
            g.strokeStyle = '#2a1c1c'; g.lineWidth = 2.2; for (const p of [M.strap, M.throat]) { trace(g, p); g.stroke(); }
            for (const [col, w, dy] of [['#0d1220', 1.35, 0.3], ['#c9d3d6', 0.6, -0.15]]) { g.strokeStyle = col; g.lineWidth = w; for (const p of [...M.bars, ...M.hoops, M.nose]) { trace(g, p.map(([x, y]) => [x, y + dy])); g.stroke(); } }
        });
    }
    function coated(c, b, coat) {
        const [h, stripes] = COATS[coat], q = rgb(h);
        recolour(c, (D, i) => {
            if (b.JAC[i] > 0.5) return; let st = 1;
            if (stripes) st = streak(i % b.w / b.s, ((i / b.w) | 0) / b.s, 0.45);
            for (let z = 0; z < 3; z++) D[i * 4 + z] *= q[z] / 255 * st;
        });
    }

    // The jacket on a cel: two flats of its own by the light, so that nothing of the coat (ribs, the soft
    // shade of a folded leg) shows through; the ink stays only where one part ends and another begins.
    function clothed(c, b, L) {
        const l = hypot(...L), r = max(1, Math.round(2 * b.s)), w = b.w, n = w * b.h, R = [214, 34, 36], S = [138, 18, 40], P = [252, 238, 216], Q = [206, 160, 176];
        // the light on it is read from the form smoothed: a cloth has no ribs
        let V = new Float32Array(n); for (let i = 0; i < n; i++) V[i] = b.JAC[i] > 0.01 ? (b.NX[i] * L[0] + b.NY[i] * L[1] + b.NZ[i] * L[2]) / l - 0.3 * b.AO[i] : 0.2; V = Cel.blur(V, w, b.h, 5 * b.s, 3);
        recolour(c, (D, i) => {
            const j = b.JAC[i], q = i * 4; if (j < 0.02) return; const id = b.ID[i], edge = i % w > r && i % w < w - r && i > r * w && i < n - r * w && (b.ID[i - r] !== id || b.ID[i + r] !== id || b.ID[i - r * w] !== id || b.ID[i + r * w] !== id);
            if (edge && max(D[q], D[q + 1], D[q + 2]) < 92) return;
            const u = clamp((V[i] - 0.2) / 0.02 + 0.5), f = max(b.NUM[i], b.TRIM[i]);
            for (let z = 0; z < 3; z++) D[q + z] = lerp(D[q + z], lerp(lerp(S[z], R[z], u), lerp(Q[z], P[z], u), f), j > 0.5 ? 1 : j * 2);
        });
    }
    // the red cloth in another colour: its light and shade kept, its figure dark on a pale cloth
    function dyed(c, b, J) {
        const q = rgb(J), pale = min(...q) > 170;
        recolour(c, (D, i) => { const j = b.JAC[i], f = max(b.NUM[i], b.TRIM[i]), k = i * 4; if (j < 0.02) return; const hi = max(D[k], D[k + 1], D[k + 2]), lo = min(D[k], D[k + 1], D[k + 2]), v = hi / 214, w = clamp((lo / (hi + 1) - 0.34) * 1.2); for (let z = 0; z < 3; z++) { const cloth = min(255, lerp(q[z] * v, 255 * v, w * (1 - f))); D[k + z] = lerp(D[k + z], lerp(cloth, pale ? D[k + z] * [0.13, 0.15, 0.27][z] : D[k + z], f), j); } });
    }

    // ---- the three paints, for anything else built from contours (hands, shoes, heads seen
    // from the front): parts carry `mat` (a name of MATS, a hex, or a key of the drawing's `mats`)
    function form(paint, d, s, o) {
        const b = Galga.build(d, s, { jacket: o.number ? 1 : 0, number: o.number, numeral: digits(o) }), n = b.w * b.h, L = o.light ?? LIGHT[paint], ll = hypot(...L);
        const names = d.parts.map((p) => p.mat ?? 'coat'), cols = names.map((m) => colour(d, m === 'ear' ? 'cap' : m)), metal = names.map((m) => (/chrome|steel/.test(m) ? 1 : /gold/.test(m) ? 2 : 0));
        const lit = (i) => (b.NX[i] * L[0] + b.NY[i] * L[1] + b.NZ[i] * L[2]) / ll;
        let c;
        if (paint === 'gouache') {
            const uniq = [...new Set(names)], ramps = uniq.map((m) => { const q = colour(d, m === 'ear' ? 'cap' : m); return Gouache.ramp([mix('#0c1328', q, 0.03), mix('#121b36', q, 0.1), mix('#1c2b4a', q, 0.24), mix('#2b4560', q, 0.45), mix(mix('#4a6478', q, 0.7), '#000000', 0.12), q, mix(q, '#f0e6cc', 0.22), mix(q, '#fff4dc', 0.5), mix(q, '#fffbee', 0.78)]); });
            const mats = new Uint8Array(n); for (let i = 0; i < n; i++) if (b.ID[i]) mats[i] = 3 + uniq.indexOf(names[b.ID[i] - 1]);
            c = Gouache.dog(b, (i) => { const v = lit(i), m = metal[b.ID[i] - 1]; return [clamp(m ? 0.5 + 0.5 * Math.sin(b.NY[i] * -5 + 0.6) : 0.36 + 0.52 * v - 0.34 * b.AO[i] - 0.16 * b.FAR[i] + (o.level ?? 0), 0.02, 1), 0.5 * v]; }, { k: env.k, size: o.brush ?? 1, mats, ramps }).canvas;
        } else if (paint === 'deco') {
            const R = names.map((m, j) => { const q = cols[j], e = d.mats?.low && /^(coat|dark|ear)$/.test(m) ? 0.3 : 1; return Deco.ramp([[0, '#060917'], [0.14, hexOf(mix('#0c1330', q, 0.12))], [0.36, hexOf(mix('#141a38', q, 0.5))], [0.62, hexOf(q)], [0.84, hexOf(mix(q, '#fff0cf', 0.42 * e))], [1, hexOf(mix(q, '#fffdf4', 0.85 * e))]]); }), a = [0, 0, 0], H = [L[0] / ll, L[1] / ll, L[2] / ll + 1], hl = hypot(...H), CAPR = Deco.TAN;
            Deco.sweep(b, max(1, Math.round((o.sweep ?? 0.8) * s)));
            c = Galga.paint(b, (i) => {
                const j = b.ID[i] - 1, g = A.dot(i % b.w, (i / b.w) | 0, 3) - 0.5, v = lit(i), sp = max(0, (b.NX[i] * H[0] + b.NY[i] * H[1] + b.NZ[i] * H[2]) / hl);
                if (metal[j]) { Deco.PLATE(0.5 - b.NY[i] * (0.55 + 0.45 * b.NZ[i]) * 0.62 + 0.02, a); const f = 1 - 0.8 * b.AO[i]; a[0] *= f; a[1] *= f * (metal[j] === 2 ? 0.84 : 1); a[2] *= f * (metal[j] === 2 ? 0.46 : 1); }
                else { let t = clamp((v + 0.24) / 1.29); t = t * t * (3 - 2 * t) * (1 - 0.78 * b.AO[i]) * (1 - 0.3 * b.FAR[i]); t += g * 0.06 * (1 - Math.abs(2 * t - 1) ** 3); (b.CAP[i] > 0.5 ? CAPR : R[j])(clamp(t), a); if (b.JAC[i] > 0.5) (b.NUM[i] > 0.5 || b.TRIM[i] > 0.5 ? Deco.COAT : Deco.RED)(clamp(t * 0.92), a); }
                const h = sp ** 60 * 0.7 * (1 - b.AO[i]); for (let z = 0; z < 3; z++) a[z] += (255 - a[z]) * h; return a;
            });
        } else {
            Deco.sweep(b, max(1, Math.round((o.sweep ?? 1.6) * s)));
            const warm = o.tones ?? [[1.02, 0.98, 0.9], [0.56, 0.48, 0.72], [0.36, 0.28, 0.52]];
            c = Galga.paint(b, (i) => { const j = b.ID[i] - 1, v = lit(i) - 0.34 * b.AO[i], e = 0.02, u = clamp((v - 0.22) / e + 0.5), w = clamp((v + 0.36) / e + 0.5), q = b.JAC[i] > 0.5 ? (b.NUM[i] > 0.5 || b.TRIM[i] > 0.5 ? [252, 238, 216] : [214, 34, 36]) : b.CAP[i] > 0.5 ? [214, 116, 64] : cols[j]; return [0, 1, 2].map((z) => min(255, q[z] * lerp(warm[2][z], lerp(warm[1][z], warm[0][z], u), w) + (metal[j] && v > 0.75 ? 80 : 0) + (1 - u) * [10, 6, 22][z])); });
            const inkC = cv(b.w, b.h); onDrawing(inkC, b, (g) => { for (const p of d.parts) { g.globalCompositeOperation = 'destination-out'; g.beginPath(); Galga.closed(g, p.p); g.fill(); g.globalCompositeOperation = 'source-over';
                const t = cv(b.w, b.h); onDrawing(t, b, (q) => { q.strokeStyle = INK.cel; q.lineWidth = (o.line ?? 1.1) * (d.lw ?? 1); q.beginPath(); Galga.closed(q, p.p); q.stroke(); q.globalCompositeOperation = 'destination-out'; for (const [x, y, r] of p.soft ?? []) { q.beginPath(); q.arc(x, y, r * 0.95, 0, 7); q.fill(); } });
                g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(t, 0, 0); g.restore(); } });
            c.getContext('2d').drawImage(inkC, 0, 0);
        }
        // a brindle coat seen from the front, from behind or from above: the streaks of `coated`, falling away from the middle line
        if (d.mats?.streaks) { const f = d.mats.streaks, on = names.map((m) => /^(coat|dark|ear)$/.test(m)); recolour(c, (D, i) => { const j = b.ID[i] - 1; if (j < 0 || !on[j] || b.JAC[i] > 0.5) return; const x = (i % b.w / b.s + b.bx) / f, y = (((i / b.w) | 0) / b.s + b.by) / f, st = streak(x, y, x < 0 ? -0.45 : 0.45); for (let z = 0; z < 3; z++) D[i * 4 + z] *= st; }); }
        marks(c, b, d, paint); return [c, b];
    }
    // brindle: fine broken streaks that run down the ribs and lean back, never a tiger's bars
    const streak = (x, y, lean) => { const u = (x + y * lean) * 0.36 + 2.2 * Deco.noise(x * 0.05, y * 0.07, 5), n = Deco.noise(u * 2.4, y * 0.05 + x * 0.02, 11), m = Deco.noise(x * 0.11, y * 0.09, 23); return 1 - 0.42 * clamp((n - 0.5) * 7) * clamp((m - 0.22) * 4); };
    const hexOf = (q) => '#' + q.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
    // What is drawn over the form, in the drawing's own units, in order:
    //   { line: [[x, y], …], w, c, a }   a stroke that swells and dies (c: 'ink', 'light', a MATS name or a hex)
    //   { fill: [[x, y], …], c, a }      a closed shape · { dot: [x, y, r], c, a }
    function marks(c, b, d, paint) {
        const P = (q) => (q === 'ink' || !q ? INK[paint] : q === 'light' ? (paint === 'cel' ? '#fff3dc' : '#f7f2df') : hexOf(colour(d, q)));
        onDrawing(c, b, (g) => { for (const m of d.marks ?? []) { g.globalAlpha = m.a ?? 1; g.fillStyle = P(m.c); if (m.line) Cel.pen(g, m.line, m.w ?? 1, m.belly ?? 0.5); else if (m.dot) { g.beginPath(); g.arc(...m.dot, 0, 7); g.fill(); } else { g.beginPath(); Galga.closed(g, m.fill); g.fill(); } } });
    }

    // ---- on call --------------------------------------------------------------------------
    // o: number (jacket on), muzzle, coat (COATS), head { rot, gape, ear, eye … } (added to the pose's own),
    //    k: the largest scale it will be seen at (logical units per unit; default 3), crop: a box of the
    //    drawing (for close-ups at a large k), light [x, y, z], level (gouache: lighter or darker), pose: passed to the drawing
    const missing = new Set();
    function dog(paint, pose, o = {}) {
        let name = pose; if (typeof pose === 'string' && !Galga.D[pose]) { if (!missing.has(pose)) { missing.add(pose); console.warn('not drawn yet: ' + pose); } name = /pup/i.test(pose) ? 'pupAsleep' : 'flight'; }
        const own = typeof name === 'string' && /^(face|pupFace|front|away|top)/.test(name) && o.coat;   // these drawings colour their own coat, and leave the jacket alone
        const d = typeof name === 'string' ? Galga.D[name]({ ...(o.number ? { number: o.number } : {}), ...(own ? { coat: o.coat } : {}), ...o.pose, ...(o.head ? { head: o.head } : {}) }) : name; if (o.crop) d.box = o.crop;
        if (o.coat && COATS[o.coat] && d.face) { d.spots = []; if (o.coat !== 'fawn' && o.coat !== 'red' && o.coat !== 'white') { d.cap = undefined; if (!own) d.parts = d.parts.map((p) => (p.mat === 'ear' || p.mat === 'cap' ? { ...p, mat: 'coat' } : p.cap ? { ...p, cap: [] } : p)); } }   // her marks are hers
        const s = min(14, (o.k ?? 3) * env.k * (o.fine ?? 1)), { head, pose: _, ...rest } = o;
        const at = d.at ?? [d.box[0] + d.box[2] / 2, max(...(d.feet ?? [[0, 0, d.box[1] + d.box[3]]]).map((f) => f[2])) + 3];
        const c = Store.get(`${paint}-${typeof name === 'string' ? name : d.name ?? 'x'}-${Store.hash(JSON.stringify([d.parts, d.cap, d.spots, d.jacket, d.box, d.marks, d.mats, d.feet, d.face?.o, rest, s, { gouache: 4, deco: 7, cel: 7 }[paint]]))}`, () => {
            const [c, b] = d.face ? withFace(paint, d, s, o) : form(paint, d, s, o); if (d.face && d.marks) marks(c, b, d, paint);
            const J = o.number && (o.jacket ?? JACKETS[o.number]); if (J) dyed(c, b, J);
            if (o.coat && COATS[o.coat] && !own) coated(c, b, o.coat); return c;
        });
        return { c, d, at, box: d.box, s, other: o.number && !o.back && !o.mirrored ? () => dog(paint, pose, { ...o, back: 1 }) : null };
    }
    const tinted = new WeakMap();
    // tint: [colour, 0..1] towards a colour; mul: [colour, 0..1] multiplied (dusk, firelight)
    function shaded(s, o) {
        if (!o.tint && !o.mul) return s.c;
        const key = JSON.stringify([o.tint, o.mul]); let m = tinted.get(s.c); if (!m) tinted.set(s.c, (m = new Map())); if (m.has(key)) { const c = m.get(key); m.delete(key); m.set(key, c); return c; } if (m.size > 15) m.delete(m.keys().next().value);   // a tint that changes at every frame does not fill the memory
        const c = cv(s.c.width, s.c.height), g = c.getContext('2d'); g.drawImage(s.c, 0, 0);
        if (o.mul) { g.globalCompositeOperation = 'multiply'; g.globalAlpha = o.mul[1]; g.fillStyle = o.mul[0]; g.fillRect(0, 0, c.width, c.height); g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; g.drawImage(s.c, 0, 0); }
        if (o.tint) { g.globalCompositeOperation = 'source-atop'; g.globalAlpha = o.tint[1]; g.fillStyle = o.tint[0]; g.fillRect(0, 0, c.width, c.height); }
        m.set(key, c); return c;
    }
    function put(g, s, x, y, k, o = {}) {
        if (o.flip && s.other && !o.asis) s = (s.turned ??= s.other());   // o.asis: what a mirror shows keeps its number the wrong way round
        g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot); g.scale(k * (o.flip ? -1 : 1) * (o.sx ?? 1), k * (o.sy ?? 1)); g.translate(-s.at[0], -s.at[1]); if (o.alpha !== undefined) g.globalAlpha *= o.alpha;
        g.imageSmoothingQuality = 'high'; g.drawImage(shaded(s, o), s.box[0], s.box[1], s.box[2], s.box[3]); g.restore();
    }
    // Her shadow on the ground: the same drawing, laid down. lay > 0 towards us, < 0 away; lean sideways.
    function shadow(g, s, x, y, k, o = {}) {
        const c = shaded(s, { tint: [o.color ?? '#0b0f24', 1] }); g.save(); g.globalAlpha *= o.alpha ?? 0.55; if (o.blur) g.filter = `blur(${o.blur * env.k}px)`;
        g.translate(x, y); g.transform(k * (o.flip ? -1 : 1), 0, (o.lean ?? -0.3) * k, -(o.lay ?? 0.2) * k, 0, 0); g.translate(-s.at[0], -s.at[1]); g.drawImage(c, s.box[0], s.box[1], s.box[2], s.box[3]); g.restore();
    }
    // The drawings of a cycle by time. One stride a beat: she lands (strike) on the beat.
    const GALLOP = ['strike', 'gather1', 'gather2', 'gather3', 'gather4', 'plant', 'reach', 'flight'];
    const stride = (t, lag = 0, per = 1) => { const u = (Song.beats(t) * per + lag) % 1; return (u + 1) % 1; };
    const gallop = (t, lag = 0, per = 1) => GALLOP[Math.floor(stride(t, lag, per) * 8 + 1e-6) % 8];
    // any other cycle: names, drawings a second (hand animation: 8 to 12)
    const cycle = (names, t, fps = 12) => names[((Math.floor(t * fps + 1e-6) % names.length) + names.length) % names.length];
    return { start, dog, put, shadow, gallop, stride, cycle, GALLOP, MATS, COATS, JACKETS, LIGHT, INK, marks, get air() { return A; } };
})();
