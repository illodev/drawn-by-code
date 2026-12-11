// i-ran · plates. A shot's reference still traced whole (tools/plate.py) into layers of flat
// paint: the background, the figures, and whatever moves on its own. A plate is a drawing the
// film photographs: the camera slides and zooms over it, and its layers move as cels do (slid,
// turned, scaled, changed on twos). Global: Plate. Depends on seg.js (Seg, Stage) and film.js.
//
//   Plate.add(id, data)                    a plate file registers itself (plates/<id>.js)
//   Plate.shot(id, o)                      a shot of the film on a plate: registers its segment
//       o: { from, to, name, zmax, draw(g, t, u, env), post(t) }   (from, to, name default to Plate.TIMES[id])
//       u goes 0 → 1 through the shot; zmax is the largest zoom the shot's camera reaches (default 1.2)
//       (the whole shot is drawn 4 px larger about the frame's middle: a still's outer 4 px never show)
//   Plate.cam(g, { z, cx, cy, roll }, fn)  fn drawn under a camera: the plate's point (cx, cy) at the frame's
//                                          middle, z times larger; kept inside the plate's edges
//   Plate.layer(g, id, name, o)            a layer painted, in the plate's pixels. o (all optional):
//       x, y        slid by this many pixels
//       s, sx, sy   scaled about `at`; r: turned (radians) about `at`; lean: sheared about at's line
//       at          [x, y], default the middle of the layer's foot
//       alpha, blend, filter (a canvas filter string), soft (a blur of this many pixels, cached)
//       paint       a look of styles/cel-anime/film.js: the colours that land on the still's under that finish
//       clip        [[x, y], ...]: only what is inside this polygon (a part cut off without a layer)
//   Plate.all(g, id, o)                    every layer, back to front, each with o[name] (or nothing)
//   Plate.px(g, id, fn)                    fn drawn in the plate's pixels (lights, particles, anything on top)
//   Plate.cel(g, id, names, o)             a still's FIGURE in a set drawn in code: layers `names` with the plate's
//                                          point o.at on the frame's point o.to, o.s times its size, painted for the
//                                          look o.paint (see cel below). This is what a plate is for in the film
//   Plate.on(g, id, name, o, fn)           fn drawn in the plate's pixels and moved as that layer is under o
//   Plate.rig(id, name, spec)              a figure layer made to move: named weights over it (see «a figure that moves»)
//   Plate.lids(eye, k)                     an eye closing, as shapes for a pose's `extra` (k 0 open → 1 shut). eye:
//                                          { over, top, bot (polylines, inner to outer or as `out` says), skin, ink,
//                                          w, out (-1 | 1: which end of them is the outer corner) }
//       a layer's option pose: { rig, steps, key, extra }: the layer drawn with its traced points moved
//   Plate.lid(g, o)                        an eye closing: { eye: [[x, y], ...] the opening's polygon, k, skin, ink, w }
//                                          (k 0 open → 1 shut; call inside Plate.px or Plate.on)
//   Plate.colour(id, name, x, y, paint)    a layer's paint at a point, as a css colour (the skin beside an eye)
//   Plate.blink(t, at, len)                k of a blink that starts at `at` (three drawings on twos)
//   Plate.twos(t, at)                      the time of the drawing on screen (drawings change every two frames)
//   Plate.ease(u), Plate.clamp, Plate.lerp, Plate.breath(t, period)   -1 → 1, slow
//   Plate.box(id, name), Plate.order(id) (its layers, back to front), Plate.has(id), Plate.W, Plate.H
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
    const order = (id) => defs[id].order;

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

    const printed = new Map();
    // (paint: a look's name)
    function toPaint(r, g, b, paint) {
        const k = paint + '|' + ((r << 16) | (g << 8) | b);
        let v = printed.get(k);
        if (!v) {
            v = CelFilm.paint('#' + [r, g, b].map((x) => x.toString(16).padStart(2, '0')).join(''), paint, { hue: 1 });
            printed.set(k, v);
        }
        return v;
    }

    // ---- a layer's raster, built once per resolution: its shapes filled in order inside its outline
    function raster(id, name, soft, paint) {
        const pk = !paint ? '' : typeof paint === 'string' ? paint : JSON.stringify(paint);
        const key = id + '|' + name + '|' + K + '|' + soft + '|' + pk;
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
        // The shapes are filled and nothing more. They once took a hairline of their own colour as well
        // (0.8 px, against seams between two shapes that meet edge to edge): the trace is stacked, every
        // shape lies on a larger one of the colour beside it, so there are no seams to close, and the
        // hairline fattened every thin line: measured on five plates, three of every four pixels it
        // changed by more than 25 levels were further from the still with it than without.
        // What has no edge on the still (a sky's gradient, a lamp's glow, a wall in soft light) is not
        // flat paint: tools/plate.py keeps it as smooth fields, a grid of colours each, and names the
        // shapes that are painted from one. A field is laid as a pattern, its grid enlarged smoothly.
        // (paint: the layer goes into a film with a finish of its own. Its colours are the still's, a
        // finished frame, so each is painted with the colour that lands on it under that finish.)
        const P = paint ? (r, g, b) => toPaint(r, g, b, paint) : null;
        if (L.fields && !L.of) {
            L.of = new Map();
            const R = reader(L.soft);
            L.fields.forEach((f, k) => { for (let n = R.u(), i = 0; n > 0; n--) { i += R.u(); L.of.set(i, k); } });
        }
        // (A field's grid is laid with one more cell all round, a copy of its outer one: a pattern ends
        // in nothing, and a smoothed grid fades into that nothing over its last half cell: where a field
        // reached the layer's left or top edge, the frame had a dark rim 2–5 px wide.)
        L.F ??= {};
        if (L.fields && !L.F[pk]) {
            L.F[pk] = L.fields.map((f) => {
                const [, , cols, rows] = f.box, s = atob(f.rgb), fc = document.createElement('canvas');
                fc.width = cols + 2; fc.height = rows + 2;
                const fq = fc.getContext('2d'), im = fq.createImageData(cols + 2, rows + 2);
                for (let y = 0, o = 0; y < rows + 2; y++) {
                    for (let x = 0; x < cols + 2; x++, o += 4) {
                        const i = 3 * (clamp(y - 1, 0, rows - 1) * cols + clamp(x - 1, 0, cols - 1));
                        let c = [s.charCodeAt(i), s.charCodeAt(i + 1), s.charCodeAt(i + 2)];
                        if (P) { const h = P(c[0], c[1], c[2]); c = [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16)); }
                        im.data[o] = c[0]; im.data[o + 1] = c[1]; im.data[o + 2] = c[2]; im.data[o + 3] = 255;
                    }
                }
                fq.putImageData(im, 0, 0);
                return fc;
            });
        }
        q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high';
        const pats = (L.F[pk] ?? []).map((fc, k) => {
            const f = L.fields[k], p = q.createPattern(fc, 'no-repeat');
            p.setTransform(new DOMMatrix().translate(f.box[0] - f.step, f.box[1] - f.step).scale(f.step));
            return p;
        });
        // (plates traced before the fields: a large shape painted with one linear gradient, six colours along a line)
        const G = L.grads ?? {}, AT = [0, 0.125, 0.375, 0.625, 0.875, 1];
        L.S.forEach((s, i) => {
            let f = P ? P(...s.c.match(/\d+/g).map(Number)) : s.c;
            if (L.of?.has(i)) f = pats[L.of.get(i)];
            else if (G[i]) { f = q.createLinearGradient(G[i][0], G[i][1], G[i][2], G[i][3]); AT.forEach((u, k) => f.addColorStop(u, '#' + G[i][4 + k])); }
            q.fillStyle = f; q.fill(s.p, 'evenodd');
        });
        // A layer that reaches the plate's right or bottom edge ends inside the raster's last pixel
        // when its size times K is not whole: that line of pixels is half transparent, and the black
        // behind showed through it as a dark line along the frame. The line before it goes under it.
        q.setTransform(1, 0, 0, 1, 0, 0);
        q.globalCompositeOperation = 'destination-over';
        if (y1 >= d.h && c.height > 1) q.drawImage(c, 0, c.height - 2, c.width, 1, 0, c.height - 1, c.width, 1);
        if (x1 >= d.w && c.width > 1) q.drawImage(c, c.width - 2, 0, 1, c.height, c.width - 1, 0, 1, c.height);
        q.globalCompositeOperation = 'source-over';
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

    // ---- a figure that moves: its traced points displaced
    // A still holds one drawing. Scaling or shearing a cut-out of it moves everything alike (a head
    // that grows taller with the chest is the tell of a puppet); here the drawing's own points move,
    // each by how much it belongs to what moves: the head turns whole about the neck, the neck gives,
    // the chest rises and the arm that rests on a knee stays where its hand is. Every drawing is the
    // still's line and paint, redrawn with its points displaced: no seam, no part cut out.
    //
    //   rig = Plate.rig(id, name, { cell, blur, weights: { head: [[polygon | null, value], ...], ... } })
    //       a weight is painted region over region (later over earlier) on a grid of `cell` plate
    //       pixels and smoothed `blur` times (so two regions meet over about two cells): value a
    //       number, or a ramp [x0, y0, v0, x1, y1, v1] (v0 at the first point, v1 at the second,
    //       along the line between them). A part that must stay rigid (a head, a hand with what it
    //       holds) gets one value all over, its polygon drawn well outside its outline wherever
    //       it borders the set, and close only where it meets the body.
    //   pose = { rig, key, steps: [{ w: 'head', turn: radians, at: [x, y] }, { w: 'chest', move: [dx, dy] },
    //            { w: 'chest', scale: [sx, sy], at: [x, y] }], extra: [{ c: [r, g, b], poly: [[x, y], ...] }] }
    //       the steps in order, each on the result of the ones before (a pivot is carried by them
    //       too), each point by its own weight at rest; `extra`: shapes in the still's colours and
    //       pixels drawn over the figure and moved with it (a shut eye); `key` names the drawing
    //       (two frames with the same key share it: build it from the values on twos).
    function geometry(b64, unit) {
        const R = reader(b64), n = R.u(), out = [];
        for (let i = 0; i < n; i++) {
            const c = [R.byte(), R.byte(), R.byte()], subs = [];
            for (let s = R.u(); s > 0; s--) {
                let x = R.z(), y = R.z();
                const p = [x / unit, y / unit], runs = [];
                for (let run = R.u(); run; run = R.u()) {
                    const curve = run & 1, k = run >> 1;
                    runs.push(curve, k);
                    for (let j = k * (curve ? 3 : 1); j > 0; j--) {
                        if (curve) { p.push((x + R.z()) / unit, (y + R.z()) / unit); if (j % 3 === 1) { x = p[p.length - 2] * unit; y = p[p.length - 1] * unit; } }
                        else { x += R.z(); y += R.z(); p.push(x / unit, y / unit); }
                    }
                }
                subs.push({ p: Float32Array.from(p), runs });
            }
            out.push({ c, subs });
        }
        return out;
    }
    function outline(b64, unit) {
        const R = reader(b64), out = [];
        for (let n = R.u(); n > 0; n--) {
            let x = 0, y = 0;
            const p = [];
            for (let k = R.u(); k > 0; k--) { x += R.z(); y += R.z(); p.push(x / unit, y / unit); }
            out.push(Float32Array.from(p));
        }
        return out;
    }
    const inside = (P, x, y) => {
        let c = false;
        for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < ((P[j][0] - P[i][0]) * (y - P[i][1])) / (P[j][1] - P[i][1]) + P[i][0]) c = !c;
        return c;
    };
    function rig(id, name, spec) {
        const [x0, y0, x1, y1] = defs[id].layers[name].box, cell = spec.cell ?? 6, pad = 6;
        const gx = x0 - pad * cell, gy = y0 - pad * cell, nx = Math.ceil((x1 - x0) / cell) + 2 * pad + 1, ny = Math.ceil((y1 - y0) / cell) + 2 * pad + 1;
        const fields = {};
        for (const [key, regions] of Object.entries(spec.weights)) {
            let a = new Float32Array(nx * ny);
            for (let j = 0; j < ny; j++) {
                for (let i = 0; i < nx; i++) {
                    const px = gx + i * cell, py = gy + j * cell;
                    let v = 0;
                    for (const [poly, val] of regions) {
                        if (poly && !inside(poly, px, py)) continue;
                        if (typeof val === 'number') v = val;
                        else { const [ax, ay, va, bx, by, vb] = val, dx = bx - ax, dy = by - ay; v = lerp(va, vb, ease(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy))); }
                    }
                    a[j * nx + i] = v;
                }
            }
            for (let n = spec.blur ?? 2; n > 0; n--) {
                const b = new Float32Array(nx * ny), c = new Float32Array(nx * ny);
                for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) b[j * nx + i] = (a[j * nx + Math.max(0, i - 1)] + 2 * a[j * nx + i] + a[j * nx + Math.min(nx - 1, i + 1)]) / 4;
                for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) c[j * nx + i] = (b[Math.max(0, j - 1) * nx + i] + 2 * b[j * nx + i] + b[Math.min(ny - 1, j + 1) * nx + i]) / 4;
                a = c;
            }
            fields[key] = a;
        }
        const at = (key, x, y) => {
            const a = fields[key], u = clamp((x - gx) / cell, 0, nx - 1.001), v = clamp((y - gy) / cell, 0, ny - 1.001), i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j, o = j * nx + i;
            return (a[o] * (1 - fu) + a[o + 1] * fu) * (1 - fv) + (a[o + nx] * (1 - fu) + a[o + nx + 1] * fu) * fv;
        };
        return { id, name, at };
    }
    // where a point of the still goes under a pose's steps
    function mover(pose) {
        const R = pose.rig, steps = [];
        const go = (x, y, upTo) => {
            let X = x, Y = y;
            for (let k = 0; k < upTo; k++) {
                const s = steps[k], w = R.at(s.w, x, y);
                if (!w) continue;
                if (s.turn) { const a = s.turn * w, c = Math.cos(a), sn = Math.sin(a), dx = X - s.ax, dy = Y - s.ay; X = s.ax + dx * c - dy * sn; Y = s.ay + dx * sn + dy * c; }
                if (s.scale) { X += w * (s.scale[0] - 1) * (X - s.ax); Y += w * (s.scale[1] - 1) * (Y - s.ay); }
                if (s.move) { X += w * s.move[0]; Y += w * s.move[1]; }
            }
            return [X, Y];
        };
        for (const s of pose.steps ?? []) {
            if (!s.turn && !s.move && !(s.scale && (s.scale[0] !== 1 || s.scale[1] !== 1))) continue;
            const [ax, ay] = s.at ? go(s.at[0], s.at[1], steps.length) : [0, 0];
            steps.push({ ...s, ax, ay });
        }
        return (x, y) => go(x, y, steps.length);
    }
    // the layer as a pose draws it: the raster and where its corner is, in the plate's pixels
    const POSEPAD = 28;
    function posed(id, name, pose, paint) {
        const pk = !paint ? '' : typeof paint === 'string' ? paint : JSON.stringify(paint);
        const key = id + '|' + name + '|' + K + '|pose ' + pose.key + '|' + pk;
        const d = defs[id], L = d.layers[name], x0 = L.box[0] - POSEPAD, y0 = L.box[1] - POSEPAD;
        let c = rasters.get(key);
        if (c) { rasters.delete(key); rasters.set(key, c); return [c, x0, y0]; }
        L.G ??= geometry(L.paths, d.unit);
        if (L.clip && !L.CG) L.CG = outline(L.clip, d.unit);
        const f = mover(pose);
        // (what runs off the still's edge runs off the frame's: its cut edge is pushed out of sight)
        const mv = (x, y) => { const p = f(x, y); if (y >= d.h - 0.3) p[1] += 12; if (x >= d.w - 0.3) p[0] += 12; if (x <= 0.3) p[0] -= 12; if (y <= 0.3) p[1] -= 12; return p; };
        c = document.createElement('canvas');
        c.width = Math.ceil((L.box[2] - L.box[0] + 2 * POSEPAD) * K); c.height = Math.ceil((L.box[3] - L.box[1] + 2 * POSEPAD) * K);
        const q = c.getContext('2d');
        q.scale(K, K); q.translate(-x0, -y0);
        if (L.CG) {
            const p = new Path2D();
            for (const P of L.CG) { for (let i = 0; i < P.length; i += 2) { const [x, y] = mv(P[i], P[i + 1]); if (i) p.lineTo(x, y); else p.moveTo(x, y); } p.closePath(); }
            q.clip(p, 'evenodd');
        }
        const col = (r, g, b) => (paint ? toPaint(r, g, b, paint) : 'rgb(' + r + ',' + g + ',' + b + ')');
        for (const s of L.G) {
            const p = new Path2D();
            for (const { p: P, runs } of s.subs) {
                let [x, y] = mv(P[0], P[1]), i = 2;
                p.moveTo(x, y);
                for (let r = 0; r < runs.length; r += 2) {
                    for (let k = runs[r + 1]; k > 0; k--) {
                        if (runs[r]) { const a = mv(P[i], P[i + 1]), b = mv(P[i + 2], P[i + 3]), e = mv(P[i + 4], P[i + 5]); p.bezierCurveTo(a[0], a[1], b[0], b[1], e[0], e[1]); i += 6; }
                        else { const e = mv(P[i], P[i + 1]); p.lineTo(e[0], e[1]); i += 2; }
                    }
                }
                p.closePath();
            }
            q.fillStyle = col(s.c[0], s.c[1], s.c[2]); q.fill(p, 'evenodd');
        }
        for (const e of pose.extra ?? []) {
            q.beginPath();
            e.poly.forEach(([x, y], i) => { const m = f(x, y); if (i) q.lineTo(m[0], m[1]); else q.moveTo(m[0], m[1]); });
            // (a colour, or { at: [x, y] }: the figure's own paint at that point of the still, so that a patch of
            // skin is the skin beside it to the level: four levels off, and a shut eye is an oval on the face)
            q.closePath(); q.fillStyle = Array.isArray(e.c) ? col(e.c[0], e.c[1], e.c[2]) : colour(id, name, e.c.at[0], e.c.at[1], paint); q.fill();
        }
        rasters.set(key, c);
        while (rasters.size > KEEP) rasters.delete(rasters.keys().next().value);
        return [c, x0, y0];
    }
    // An eye closing, drawn: eye = { over: the top of the eye's socket, left to right (under the brow
    // and inside the hair that hangs beside it: the crease over the lash and the lash's wing are
    // under it); top: the upper lash's top edge, left to right; bot: the lower lid's line, left to
    // right (as many points as top); skin: { at: [x, y] }, a point of plain skin beside the eye (the
    // patch takes the figure's own paint there), or [r, g, b] as on the still; ink: [r, g, b]; w: the
    // lash's weight; out: -1 / 1, the side of the outer corner (where the line is fullest and the
    // lashes lie) }.
    // The lid comes down from under the brow as skin and carries the lash on its edge. Shut (k = 1),
    // the lash lies four fifths of the way down, a line curved down and thinner at its ends, and
    // the skin covers the lower lid's line too: a shut eye is one line. (With only the opening
    // covered, the crease above and the lower lid's line below stayed and drew a ring round the
    // shut eye.) Returns shapes for a pose's `extra`.
    function lids(eye, k) {
        k = clamp(k);
        if (k <= 0) return [];
        const n = eye.top.length, w = eye.w ?? 3.2, out = eye.out ?? 0, edge = [], upper = [], low = [];
        // (the lash line is a brush stroke, not a wire: nearly nothing at the inner corner, fullest two thirds
        // of the way to the outer one, where the lashes are)
        const full = (u) => { const q = out ? (out > 0 ? u : 1 - u) : u; return 0.16 + 0.84 * Math.sin(Math.PI * (out ? q ** 1.5 : q)) ** 0.8; };
        for (let i = 0; i < n; i++) {
            const u = i / (n - 1), th = w * full(u), [tx, ty] = eye.top[i], [bx, by] = eye.bot[i];
            const x = lerp(tx, bx, 0.8 * k), y = lerp(ty + w, by, 0.8 * k);
            edge.push([x, y]); upper.push([x, y - th]); low.push([bx, by + 2.2]);
        }
        const shapes = [
            { c: eye.skin, poly: [...(eye.over ?? eye.top.map(([x, y]) => [x, y - 1.5])), ...(k >= 1 ? low : edge).slice().reverse()] },
            { c: eye.ink, poly: [...upper, ...edge.slice().reverse()] },
        ];
        // shut: two lashes at the outer corner, lying down and out from the line
        if (k >= 0.95 && out) for (const [q, len] of [[0.8, 1.5], [0.95, 1.15]]) {
            const f = (out > 0 ? q : 1 - q) * (n - 1), i = Math.min(n - 2, Math.floor(f)), a = edge[i], b = edge[i + 1], m = [lerp(a[0], b[0], f - i), lerp(a[1], b[1], f - i)];
            shapes.push({ c: eye.ink, poly: [[m[0] - out * 0.34 * w, m[1] - 0.25 * w], [m[0] + out * 0.34 * w, m[1] - 0.1 * w], [m[0] + out * 0.72 * len * w, m[1] + 0.62 * len * w]] });
        }
        return shapes;
    }

    function px(g, id, fn) {
        const f = W / defs[id].w;
        g.save(); g.scale(f, f); fn(); g.restore();
    }
    // a layer's own move (slide, turn, scale), for the layer and for whatever rides on it
    function place(g, id, name, o) {
        const [x0, y0, x1, y1] = defs[id].layers[name].box;
        g.translate(o.x ?? 0, o.y ?? 0);
        if (o.r || o.s != null || o.sx != null || o.sy != null || o.lean) {
            const [ax, ay] = o.at ?? [(x0 + x1) / 2, y1];
            g.translate(ax, ay);
            if (o.r) g.rotate(o.r);
            if (o.lean) g.transform(1, 0, -o.lean, 1, 0, 0);   // what is above `at` slides sideways by lean × its height: nothing moves on at's line
            g.scale((o.s ?? 1) * (o.sx ?? 1), (o.s ?? 1) * (o.sy ?? 1));
            g.translate(-ax, -ay);
        }
    }
    function layer(g, id, name, o = {}) {
        const d = defs[id], L = d?.layers[name];
        if (!L) return;
        const [c, x0, y0] = o.pose ? posed(id, name, o.pose, o.paint) : [raster(id, name, o.soft ?? 0, o.paint), L.box[0], L.box[1]], f = W / d.w;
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
    // A still's figure played in a set that is drawn in code: the plate's layers `names` (its figure
    // layers, back to front) with the plate's point `at` (a foot, a seat: the plate's pixels) on the
    // frame's point `to` (logical pixels), s times the size it has on the still. o.paint: the look of
    // the film it goes into (see toPaint);
    // o.smax: the largest s the shot reaches (the raster is built for it once); o.flip: mirrored;
    // o.layers: { name: layer options } (a head that leans, a breath). A name may be [name, options]
    // instead: one layer drawn in parts, each inside its own clip with its own move (the legs
    // still, the body above the belt heaving: at on the belt's line, sy, lean). o.over(name, i):
    // drawn in the plate's pixels after the i-th of them, moved as it is (a lid). The frame's own
    // transform is the caller's: call it where the rig's figure was drawn.
    function cel(g, id, names, o = {}) {
        const d = defs[id];
        if (!d) return;
        const f = W / d.w, s = o.s ?? 1, m = g.getTransform(), k0 = K;
        K = Math.min(4, Math.max(1, Math.ceil(Math.hypot(m.a, m.b) * f * (o.smax ?? s) * 4 - 0.01) / 4));
        g.save();
        g.translate(o.to?.[0] ?? 0, o.to?.[1] ?? 0);
        g.scale(s * (o.flip ? -1 : 1), s);
        g.translate(-(o.at?.[0] ?? 0) * f, -(o.at?.[1] ?? 0) * f);
        names.forEach((n, i) => {
            const [name, lo] = Array.isArray(n) ? n : [n, o.layers?.[n] ?? {}];
            layer(g, id, name, { paint: o.paint, ...lo });
            if (o.over) { g.save(); g.scale(f, f); place(g, id, name, lo); o.over(name, i); g.restore(); }
        });
        g.restore();
        K = k0;
    }
    // fn drawn in the plate's pixels, moved as the layer is under o (a lid on a head that leans)
    function on(g, id, name, o, fn) {
        const f = W / defs[id].w;
        g.save(); g.scale(f, f); place(g, id, name, o); fn(); g.restore();
    }
    // the paint of a layer at a point of the plate, as a css colour (a lid takes the skin beside the eye)
    const picked = new Map();
    function colour(id, name, x, y, paint) {
        const key = id + '|' + name + '|' + x + '|' + y + '|' + (paint ? JSON.stringify(paint) : '');
        if (!picked.has(key)) {
            const L = defs[id].layers[name], k = K, c = raster(id, name, 0, paint);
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
    // a blink on twos from `at`: half, shut, half (three drawings, a quarter of a second: with the
    // shut drawing held for two, a blink ran to a third of a second and more, and read as a slow wink)
    // (The drawing is picked by its number: picked by a fraction of the blink's length, the second
    // drawing fell a hair under a third and the blink never showed its shut drawing.)
    function blink(t, at, len = 3 / 12) {
        const n = Math.floor((twos(t, at) - at) * 12 + 1e-6), last = Math.max(1, Math.round(len * 12)) - 1;
        if (t < at || n < 0 || n > last) return 0;
        return n === 0 ? 0.55 : n === last && last > 1 ? 0.5 : 1;
    }

    // The finish of a plate: the still's own colours (no grade: the reference is the target), the
    // film's grain and softness over them.
    // Its grain is the references' own, measured band by band on the calm blocks of four of them
    // (tools/platenoise.py): a fine grain, strongest at the pixel (luma std 0.9 of 255 under sigma 0.7,
    // 0.55 from there to 1.4, 0.4 to 2.8), and as much again in each colour difference. A grain of a pixel
    // and a half with a coarse share, as first set, read as blotches on every sky. The finish's own blur is
    // all but off: the trace already softens the still's lines.
    const LOOK = () => ({
        ...CelFilm.LOOKS.cel, ink: [0, 0, 0], black: [0, 0, 0], white: [1, 1, 1],
        grain: 0.0065, grainSize: [0.0005, 0.0005], grainCoarse: 0.1, paint: 0.0015,
        chromaGrain: [0.0022, 0.0022], chromaGrainSize: 0.0015, soft: [0.0002, 0.0002], chroma: [0.0006, 0.0006],
    });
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
                // The outer 4 px of a still never show: the shot is drawn that much larger about the
                // frame's middle (0.55 %). The stills carry a darker line 1–3 px wide along some of their
                // edges, and a trace widens it: at zoom 1 it was a dark rim on the frame.
                g.save();
                g.translate(W / 2, H / 2); g.scale(defs[id].w / (defs[id].w - 8), defs[id].w / (defs[id].w - 8)); g.translate(-W / 2, -H / 2);
                if (o.draw) o.draw(g, t, clamp((t - from) / (to - from)), env);
                else cam(g, { z: lerp(1, 1.035, (t - from) / (to - from)) }, () => all(g, id));
                g.restore();
            },
            post: (t) => ({ look: LOOK(), ...(o.post ? o.post(t) : {}) }),
        };
    }
    return { add, has, box, shot, cam, cel, order, layer, all, px, on, colour, lid, lids, rig, blink, twos, ease, clamp, lerp, breath, TIMES, W, H, LOOK };
})();
