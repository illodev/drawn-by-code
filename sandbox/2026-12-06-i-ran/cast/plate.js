// i-ran · plates. A shot's reference still traced whole (tools/plate.py) into layers of flat
// paint: the background, the figures, and whatever moves on its own. A plate is a drawing the
// film photographs: the camera slides and zooms over it, and its layers move as cels do (slid,
// turned, scaled, changed on twos). Global: Plate. Depends on seg.js (Seg, Stage) and film.js.
//
//   Plate.add(id, data)                    a plate file registers itself (plates/<id>.js)
//   Plate.shot(id, o)                      a shot of the film on a plate: registers its segment
//       o: { from, to, name, zmax, draw(g, t, u, env), post(t) }   (from, to, name default to Plate.TIMES[id])
//       u goes 0 → 1 through the shot; zmax is the largest zoom the shot's camera reaches (default 1.2)
//   Plate.cam(g, { z, cx, cy, roll }, fn)  fn drawn under a camera: the plate's point (cx, cy) at the frame's
//                                          middle, z times larger; kept inside the plate's edges
//   Plate.layer(g, id, name, o)            a layer painted, in the plate's pixels. o (all optional):
//       x, y        slid by this many pixels
//       s, sx, sy   scaled about `at`; r: turned (radians) about `at`
//       at          [x, y], default the middle of the layer's foot
//       alpha, blend, filter (a canvas filter string), soft (a blur of this many pixels, cached)
//       clip        [[x, y], ...]: only what is inside this polygon (a part cut off without a layer)
//   Plate.all(g, id, o)                    every layer, back to front, each with o[name] (or nothing)
//   Plate.px(g, id, fn)                    fn drawn in the plate's pixels (lights, particles, anything on top)
//   Plate.on(g, id, name, o, fn)           fn drawn in the plate's pixels and moved as that layer is under o
//   Plate.lid(g, o)                        an eye closing: { eye: [[x, y], ...] the opening's polygon, k, skin, ink, w }
//                                          (k 0 open → 1 shut; call inside Plate.px or Plate.on)
//   Plate.colour(id, name, x, y)           a layer's paint at a point, as a css colour (the skin beside an eye)
//   Plate.blink(t, at, len)                k of a blink that starts at `at` (three drawings on twos)
//   Plate.twos(t, at)                      the time of the drawing on screen (drawings change every two frames)
//   Plate.ease(u), Plate.clamp, Plate.lerp, Plate.breath(t, period)   -1 → 1, slow
//   Plate.box(id, name), Plate.has(id), Plate.W, Plate.H
const Plate = (() => {
    const W = 1440, H = 1080, KEEP = 8;
    const defs = {}, rasters = new Map();
    let K = 1.25; // device pixels per plate pixel the current shot's rasters are built at
    const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
    const lerp = (a, b, u) => a + (b - a) * u;
    const ease = (u) => { const c = clamp(u); return c * c * (3 - 2 * c); };
    const twos = (t, at = 0) => at + Math.floor((t - at) * 12 + 1e-6) / 12;
    const breath = (t, period = 3.4) => Math.sin((t / period) * Math.PI * 2);

    const add = (id, d) => { defs[id] = d; };
    const has = (id) => !!defs[id];
    const box = (id, name) => defs[id].layers[name].box;

    // ---- decoding (tools/plate.py: varints, coordinates in 1/unit of a pixel, each from the last)
    function reader(b64) {
        const s = atob(b64);
        let i = 0;
        const u = () => { let v = 0, sh = 0, b; do { b = s.charCodeAt(i++); v += (b & 127) * 2 ** sh; sh += 7; } while (b & 128); return v; };
        const z = () => { const v = u(); return v % 2 ? -(v + 1) / 2 : v / 2; };
        return { u, z, byte: () => s.charCodeAt(i++) };
    }
    function shapes(b64, unit) {
        const R = reader(b64), n = R.u(), out = [];
        for (let i = 0; i < n; i++) {
            const c = 'rgb(' + R.byte() + ',' + R.byte() + ',' + R.byte() + ')', p = new Path2D();
            for (let s = R.u(); s > 0; s--) {
                let x = R.z(), y = R.z();
                p.moveTo(x / unit, y / unit);
                for (let run = R.u(); run; run = R.u()) {
                    const curve = run & 1;
                    for (let k = run >> 1; k > 0; k--) {
                        if (curve) {
                            const a = x + R.z(), b = y + R.z(), c2 = x + R.z(), d = y + R.z(), e = x + R.z(), f = y + R.z();
                            p.bezierCurveTo(a / unit, b / unit, c2 / unit, d / unit, e / unit, f / unit);
                            x = e; y = f;
                        } else {
                            x += R.z(); y += R.z();
                            p.lineTo(x / unit, y / unit);
                        }
                    }
                }
                p.closePath();
            }
            out.push({ c, p });
        }
        return out;
    }
    function polys(b64, unit) {
        const R = reader(b64), p = new Path2D();
        for (let n = R.u(); n > 0; n--) {
            let x = 0, y = 0;
            for (let k = R.u(), first = true; k > 0; k--, first = false) {
                x += R.z(); y += R.z();
                if (first) p.moveTo(x / unit, y / unit); else p.lineTo(x / unit, y / unit);
            }
            p.closePath();
        }
        return p;
    }

    // ---- a layer's raster, built once per resolution: its shapes filled in order inside its outline
    function raster(id, name, soft) {
        const key = id + '|' + name + '|' + K + '|' + soft;
        let c = rasters.get(key);
        if (c) { rasters.delete(key); rasters.set(key, c); return c; }
        const d = defs[id], L = d.layers[name], [x0, y0, x1, y1] = L.box;
        L.S ??= shapes(L.paths, d.unit);
        if (L.clip && !L.C) L.C = polys(L.clip, d.unit);
        c = document.createElement('canvas');
        c.width = Math.ceil((x1 - x0) * K); c.height = Math.ceil((y1 - y0) * K);
        const q = c.getContext('2d');
        q.scale(K, K); q.translate(-x0, -y0);
        if (L.C) q.clip(L.C, 'evenodd');
        // (even-odd: a traced shape with a hole in it is its outline and the hole's, wound the same way)
        // Each shape also takes a hairline of its own colour: two shapes that meet edge to edge are both
        // antialiased there, and the shape under them would show between them as a thin line.
        q.lineWidth = 0.8; q.lineJoin = 'round';
        for (const s of L.S) { q.fillStyle = q.strokeStyle = s.c; q.fill(s.p, 'evenodd'); q.stroke(s.p); }
        if (soft) { // a blurred copy over the sharp one, so the layer's edge does not go transparent
            const b = document.createElement('canvas');
            b.width = c.width; b.height = c.height;
            const bq = b.getContext('2d');
            bq.drawImage(c, 0, 0);
            bq.filter = 'blur(' + (soft * K).toFixed(2) + 'px)';
            bq.drawImage(c, 0, 0);
            if (L.C) { bq.filter = 'none'; bq.globalCompositeOperation = 'destination-in'; bq.drawImage(c, 0, 0); }
            c = b;
        }
        rasters.set(key, c);
        while (rasters.size > KEEP) rasters.delete(rasters.keys().next().value);
        return c;
    }

    function px(g, id, fn) {
        const f = W / defs[id].w;
        g.save(); g.scale(f, f); fn(); g.restore();
    }
    // a layer's own move (slide, turn, scale), for the layer and for whatever rides on it
    function place(g, id, name, o) {
        const [x0, y0, x1, y1] = defs[id].layers[name].box;
        g.translate(o.x ?? 0, o.y ?? 0);
        if (o.r || o.s != null || o.sx != null || o.sy != null) {
            const [ax, ay] = o.at ?? [(x0 + x1) / 2, y1];
            g.translate(ax, ay);
            if (o.r) g.rotate(o.r);
            g.scale((o.s ?? 1) * (o.sx ?? 1), (o.s ?? 1) * (o.sy ?? 1));
            g.translate(-ax, -ay);
        }
    }
    function layer(g, id, name, o = {}) {
        const d = defs[id], L = d?.layers[name];
        if (!L) return;
        const c = raster(id, name, o.soft ?? 0), [x0, y0] = L.box, f = W / d.w;
        g.save();
        g.scale(f, f);
        if (o.clip) { g.beginPath(); o.clip.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip(); }
        place(g, id, name, o);
        if (o.alpha != null) g.globalAlpha *= o.alpha;
        if (o.blend) g.globalCompositeOperation = o.blend;
        if (o.filter) g.filter = o.filter;
        g.drawImage(c, x0, y0, c.width / K, c.height / K);
        g.restore();
    }
    // fn drawn in the plate's pixels, moved as the layer is under o (a lid on a head that leans)
    function on(g, id, name, o, fn) {
        const f = W / defs[id].w;
        g.save(); g.scale(f, f); place(g, id, name, o); fn(); g.restore();
    }
    // the paint of a layer at a point of the plate, as a css colour (a lid takes the skin beside the eye)
    const picked = new Map();
    function colour(id, name, x, y) {
        const key = id + '|' + name + '|' + x + '|' + y;
        if (!picked.has(key)) {
            const L = defs[id].layers[name], k = K, c = raster(id, name, 0);
            const p = c.getContext('2d').getImageData(Math.round((x - L.box[0]) * k), Math.round((y - L.box[1]) * k), 1, 1).data;
            picked.set(key, 'rgb(' + p[0] + ',' + p[1] + ',' + p[2] + ')');
        }
        return picked.get(key);
    }
    function all(g, id, o = {}) {
        for (const name of defs[id].order) if (o[name] !== false) layer(g, id, name, o[name] ?? {});
    }

    // The camera: the plate's point (cx, cy) at the middle of the frame, z times larger. It stops
    // at the plate's edges (a frame never shows beyond the drawing), and so does its roll.
    let cur = null;
    function cam(g, o, fn) {
        const d = defs[cur], f = W / d.w, z = Math.max(1, o.z ?? 1), hw = d.w / (2 * z), hh = d.h / (2 * z);
        const cx = clamp(o.cx ?? d.w / 2, hw, d.w - hw), cy = clamp(o.cy ?? d.h / 2, hh, d.h - hh);
        g.save();
        g.translate(W / 2, H / 2);
        if (o.roll) g.rotate(o.roll);
        g.scale(z, z);
        g.translate(-cx * f, -cy * f);
        fn();
        g.restore();
    }

    // An eye closing. `eye` is the eye's opening as a polygon (the plate's pixels: the upper lash, the
    // white, the iris, down to the lower lid; whatever hair hangs over it left outside). The lid
    // comes down inside it as skin, the lash's line on its edge; shut, the line lies along the
    // lower lid, curved down.
    function lid(g, o) {
        const k = clamp(o.k ?? 0);
        if (k <= 0) return;
        const P = o.eye, xs = P.map((p) => p[0]), ys = P.map((p) => p[1]);
        const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), h = y1 - y0;
        const shut = k >= 1, yl = shut ? y1 - h * 0.12 : y0 + h * k * 0.8, w = o.w ?? Math.max(2.2, h * 0.07);
        g.save();
        g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip();
        g.fillStyle = o.skin;
        g.fillRect(x0 - 4, y0 - 4, x1 - x0 + 8, (shut ? y1 + 4 : yl) - y0 + 4);
        g.restore();
        g.strokeStyle = o.ink ?? '#1c1a1c'; g.lineWidth = w; g.lineCap = 'round';
        const sag = shut ? h * 0.16 : -h * 0.1 * (1 - k);
        g.beginPath(); g.moveTo(x0 + w, yl - sag * 0.5); g.quadraticCurveTo((x0 + x1) / 2, yl + sag * 1.5, x1 - w, yl - sag * 0.5); g.stroke();
    }
    // a blink on twos from `at`: half, shut, shut, half
    function blink(t, at, len = 4 / 12) {
        const u = (twos(t, at) - at) / len;
        if (u < 0 || u >= 1) return 0;
        return u < 0.25 ? 0.55 : u < 0.75 ? 1 : 0.5;
    }

    // The finish of a plate: the still's own colours (no grade: the reference is the target), the
    // film's grain and softness over them.
    // Its grain is the references' own, measured on their flat skies (std 0.008 of full scale by day,
    // twice that at night, a grain of a pixel and a half).
    const LOOK = () => ({ ...CelFilm.LOOKS.cel, black: [1, 3, 5].map((i) => parseInt(CelFilm.INK.slice(i, i + 2), 16) / 255), white: [1, 1, 1], grain: 0.0095, grainSize: [0.0013, 0.0013], grainCoarse: 0.35, paint: 0.004 });
    const TIMES = {};
    function shot(id, o = {}) {
        const key = o.key ?? id, T = TIMES[key] ?? [];
        const from = o.from ?? T[0], to = o.to ?? T[1], name = o.name ?? T[2] ?? id;
        Seg['plate' + key] = {
            from, to, plate: id, shots: [[from, to, name]],
            draw(g, t, env) {
                const m = g.getTransform(), dev = Math.hypot(m.a, m.b) * (W / defs[id].w) * (o.zmax ?? 1.2);
                K = Math.min(4, Math.max(1, Math.ceil(dev * 4 - 0.01) / 4));
                cur = id;
                g.fillStyle = '#000'; g.fillRect(0, 0, W, H);
                if (o.draw) o.draw(g, t, clamp((t - from) / (to - from)), env);
                else cam(g, { z: lerp(1, 1.035, (t - from) / (to - from)) }, () => all(g, id));
            },
            post: (t) => ({ look: LOOK(), ...(o.post ? o.post(t) : {}) }),
        };
    }
    return { add, has, box, shot, cam, layer, all, px, on, colour, lid, blink, twos, ease, clamp, lerp, breath, TIMES, W, H, LOOK };
})();
