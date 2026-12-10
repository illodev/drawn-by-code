// i-ran · the journey: the places chorus 2's run passes through (bars 108–112), painted as 1990s
// anime backgrounds for the run's side camera. Global: Journey. Needs CelPaint, CelFilm, Song,
// sets/sky.js (Sky), sets/town.js (Town) and sets/avenue.js (Avenue: its kit and its rigs) loaded
// first; sets/crossing.js (Crossing: the night's grade) is used when it is there.
//
// THE CAMERA. Chorus 1's road shot, as it is (sets/road.js 'pan' on Avenue's rig 'side'): level, the
// eye 1.2 m up, f 1000, the horizon on the frame's middle line (cx 720, cy 540), looking +x across
// the line he runs on. He runs on x = −0.6 (LINE.x), 2.4 m from the eye (x −3.0), towards +z, which
// is screen-left, at 4.9 m/s (a step of 2.0 m on every beat): one world's bar is 8.2 m of z. Each
// world is its own plan in metres in that frame (y up from the ground he runs on, z along his way)
// and Avenue's machinery paints it: every thing of the plan is a PIECE painted once from the station
// where it is in the middle of the frame and slid by f·Δz/d (the nearer the faster); a flat that
// lies along his way (the water, a bank, a road at another height) is sheared as its rows' depths
// say (mv.plane); a face square to his way (a bridge's truss, a breakwater) turns about the frame's
// middle (mv.zw); the ground he runs on is painted in strips and sheared row by row. So a world is
// a long painting slid on ones, its layers at their own speeds, as a cel pan is. Each world is its
// own rig ('journey-dawn' …): RIGS.side's lens with only that world in it.
//
// THE WORLDS (each one bar, each its own hour and light; the cloud's corner, upper right, is left
// clear sky in all the run's worlds: nothing tall stands there but what passes close by). Each has
// its painted sky lit for its hour (Sky's layers: bands, cumulus, mackerel, no flat gradients), one
// or two near things that pass between the camera and him (Journey.fore), and the ground's own
// lights drawn on it after its strips (onGround: the sea's glare, the mountain lamp's pool).
//   'dawn'      the river at dawn, before the sun is up: the left bank's crest path in sets/town.js's
//               plan (x_town = x + 26.9, y_town = y + 7.5, z_town = z + 112: he runs downstream
//               along the crest, 34 m short of the railway), looking across the river at the right
//               bank. The path, the river's rail, the water with banks of mist lying on it, the far
//               bank's revetment, its lamps and the roofs under it given back by the water, the
//               town's roofs of every kind (tiled hips and gables, sheds, flat blocks with their tanks,
//               a temple in its grove, the bath's chimney, a fire tower), the red truss's far span and its pier on the left, the hills inland; the sky pale
//               gold low on the right where the sun will come up, a field of small lit clouds, a
//               greyed blue overhead with the moon. Near: silver grass with dew, a river kilometre post.
//   'rice'      rice fields at noon: a raised earth road between flooded paddies, young rice in rows
//               standing in water that gives back the sky, weeds, clover and stones on the verges
//               and the middle strip, blue mountains, cumulus towering on the left; telegraph
//               poles across the paddies, one on the road; a country bus stop on a gravel bay with
//               its kerb: a wooden shelter dark and worn inside with a bench, its round sign on a
//               post, a timetable. Near: a clump of tall weeds, a surveyor's stake with its tape.
//   'sea'       the coast road at sunset, the sun low on the sea on the left: the glare on the road,
//               a galvanised pipe rail on the sea's side, the single track of a coastal line beyond
//               it (rails, sleeper ends, ballast shoulder) with clumps of weeds of different kinds
//               against the light, a level crossing where a lane ramps over the track to the shore,
//               the sea to the horizon, a breakwater with its light; bands of cloud lit from below.
//               Near: a delineator with its reflector, beach grass with evening primrose.
//   'mountain'  a mountain road at night: the outer edge of a hairpin's upper leg, its white guard
//               rail, a lamp on a wooden pole with moths and its pool on the asphalt, the convex
//               mirror and the hairpin's sign where the road turns away on the left, cedars in
//               tiers of needles black against the stars with the lamp catching their edges, the
//               valley's village lights far below on the right. Near: a delineator post, bamboo grass.
//   'pier'      postcard 2 (bar 112): the end of a wooden pier at night over black water, from low
//               and a little above, looking out to sea: Journey.cam('pier').
//   'pierClose' the solo's opening (bars 113–115): the same pier side-on at their height (eye 0.9 m),
//               the lamp behind them, the black water with its reflection: Journey.cam('pierClose').
//               The pier's two views are fixed cameras, painted once (Journey.STILLS).
//
// THE API
//   Journey.back(g, env, world, t, o)   everything behind the runner. o: z (the camera's z, which
//       keeps him in the middle: his own z; default LINE.z0 + 4.9·t), part ('all' | 'far' | 'near':
//       'far' is the sky, the ground and everything deeper than FAR m, 'near' the rest, so that the
//       round cloud is drawn between them), between(g, c) (drawn after the far part when part is
//       'all': the cloud), run (the camera's speed in m/s for the smear: default, or true, the run's
//       4.9; 0 or false: no smear), smear (the exposure in seconds, default 1/48): the layers are
//       smeared along the run as chorus 1's road is (sets/road.js runPan), the nearer the longer,
//       the ground row by row, the sky not at all. Returns the camera (a CelPaint camera, as
//       Avenue.sideBack's) for the figures. The pier's views ignore z, run and smear.
//   Journey.fore(g, env, world, t, o)   the near things between the camera and him (o as back,
//       smeared the same way): draw it after the figures
//   Journey.cam(world, z)               the camera (the pier's two are fixed)
//   Journey.light(world, x, z, y, t)    (col, k) → paint: a figure's light where it stands (k: how
//       the surface takes it, −1 turned away … 1 facing): dawn's soft gold from the bright sky on
//       the right, noon's white light from above (shade side: shade 1 or −1 as the figure likes,
//       the sun is overhead and a little behind the camera), sunset's orange from the left (the
//       second tone on the right: Mob's shade 1), the night's blue through the crossing's grade
//       with the lamp's pool, the pier's lamp. Without sets/crossing.js the night worlds are the
//       lit paintings as they are (and light() gives the lamp's light ungraded).
//   Journey.SUN[world]                  { dir (towards the light, world axes), col, shadow: { dx, dz,
//       a } a cast shadow's direction and length per metre of height on the ground, and its alpha }
//   Journey.MARKS[world]                { riku: [x, z] (where he is at the bar's middle), akane:
//       [x, z] (rice, sea: where she stands, he passes her at the bar's middle), … }; the pier's
//       views: riku [x, z, psi], akane (pierClose) [x, z, psi] (psi 0 faces out to sea), lamp,
//       moor, and sky: [u, v] the point of the frame right above them where the round cloud goes
//   Journey.LINE                        { x, z0, z1, speed, stride }: his line, the bar's z
//   Journey.SPAN, Journey.FAR           the camera z the pieces cover; the far/near split in metres
//   Journey.WORLDS, Journey.STILLS      every world's name; the fixed views ('pier', 'pierClose')
//   Journey.prepare(env, world)         paints the pieces now (else on the first drawing)
//
// REFERENCES looked at (photos, not kept; traits taken are in each world's comments): Japanese
// rice-field bus stops (wooden or tin shelters, benches with cushions left by locals, round stop
// signs on a pipe post with a weighted base, timetable boards with a few times an hour); coastal
// level crossings of single-track lines (the yellow-and-black crossbuck, the two red lamps in black
// hoods back to back, the striped arm standing up beside its box, the rubber deck between the
// rails); mountain hairpins (the orange-rimmed convex mirror on an orange pole at the bend, the
// yellow diamond with the hairpin arrow, white W-beam guard rails with round reflectors on their
// posts, rust run from the bolts); wooden piers (planks across stringers with gaps, two nails at
// every crossing, piles with weed at the waterline, a mooring post with turns of rope, bollards in
// chipped black paint, coils flattened by feet, lichen on the old timber, a rod rest at the curb).
const Journey = (() => {
    const K = Avenue.kit, P = CelPaint;
    const { pc, mix, mul, tone, css, clamp, lerp, smooth, W, H, tools, boxed, area, grade, poly, rule, rect, mid, sideCam, RIGS, WORLDS } = K;
    const RIG = RIGS.side, EX = RIG.x, EY = RIG.y, F = RIG.f, CX = RIG.cx, CY = RIG.cy, DEG = Math.PI / 180;
    const LINE = { x: -0.6, z0: 0, z1: 8.2, speed: 4.9, stride: 4.0 };
    const SPAN = [-4, 13];           // the camera's z the pieces cover (the bar's 0…8.2 and room either side)
    const FAR = 40;                  // the depth that parts 'far' from 'near'
    const twos = (t) => Math.floor(t * 12 + 1e-6) / 12;
    const hsh = (s) => P.rng(String(s))();
    const dep = (x) => x - EX;       // depth of a place at x (the camera looks +x)
    const scAt = (x) => F / Math.max(0.05, dep(x));

    // ------------------------------------------------------------------ light
    // Designed, as the other sets' is: k is how a surface takes the light (−1 turned away … 1
    // facing it); the light sets the value and the cast, the shade goes into the period's warm grey,
    // dusk brown or slate (never a lilac), and the air takes what is far by its depth.
    function lightMaker(o) {
        const tint = o.tint, warm = pc(o.warm), shade = pc(o.shade), haze = typeof o.haze === 'function' ? o.haze : () => pc(o.haze);
        return (col, p, k = 0) => {
            col = pc(col);
            const kk = clamp(k, -1.3, 1.2), v = o.v0 + (kk < 0 ? o.vkN ?? o.vk : o.vk) * kk;
            let out = [col[0] * v * tint[0], col[1] * v * tint[1], col[2] * v * tint[2]];
            out = kk > 0 ? mix(out, warm, o.warmK * kk) : mix(out, shade, o.shadeK * -kk);
            const d = Math.max(0, p[0] - EX), hz = o.hazeMax * (1 - Math.exp(-d / o.hazeD));
            return hz > 0.002 ? mix(out, haze(p, d), hz) : out;
        };
    }

    // ------------------------------------------------------------------ the painter's kit for one camera
    function kitFor(g, c, light) {
        const S = {
            light: (col, z, k = 0, y = 1.2, x = 0) => light(col, [x ?? 0, y, z], k),
            inside: (col, z, k = 0, x = 0, y = 1.2) => light(col, [x, y, z], k - 0.6),
            glowing: (col) => pc(col),
            sAt: (z, x = 0, y = 1.2) => c.F / Math.max(0.3, c.depth([x, y, z])),
            dz: (z, x = 0, y = 1.2) => c.depth([x, y, z]),
            unit: () => {}, live: () => {},
        };
        const E = tools(g, c, S);
        E.Lf = light;
        // a stroke through points of the plan, cut where it passes behind the near plane
        E.stroke3 = (pts3, wd, col, so) => {
            const nr = Math.max(c.near, 0.05), runs = [];
            let run = [];
            for (let i = 0; i < pts3.length; i++) {
                const p = pts3[i], d = c.depth(p);
                if (i > 0) {
                    const q = pts3[i - 1], dq = c.depth(q);
                    if ((d >= nr) !== (dq >= nr)) { const u = (nr - dq) / (d - dq); run.push(c.pt([q[0] + (p[0] - q[0]) * u, q[1] + (p[1] - q[1]) * u, q[2] + (p[2] - q[2]) * u])); if (d < nr) { runs.push(run); run = []; } }
                }
                if (d >= nr) run.push(c.pt(p));
            }
            runs.push(run);
            for (const r of runs) if (r.length > 1) P.stroke(g, r, wd, col, so);
        };
        // a dab at a point of the plan, sized in metres
        E.dab3 = (p, wm, hm, rot, col, o = {}) => { const q = c.pt(p), s = E.sc(p); P.dab(g, q[0], q[1], Math.max(0.6, wm * s), Math.max(0.6, hm * s), rot, col, o); };
        // a face at x = const facing the camera: u from screen-left (z1) to screen-right (z0), v up
        E.faceX = (x, z0, z1, y0, y1) => (u, v) => c.pt([x, lerp(y0, y1, v), lerp(z1, z0, u)]);
        // a plane y = const: u screen-left → right (z1 → z0), v away (x0 → x1)
        E.flatY = (y, x0, x1, z0, z1) => (u, v) => c.pt([lerp(x0, x1, v), y, lerp(z1, z0, u)]);
        // paint fn with nothing below the line on screen of a road's far edge at x (ground level):
        // what stands lower than the road beyond its edge is hidden by it (the strips are drawn first)
        E.above = (x, fn, y = 0) => { g.save(); g.beginPath(); g.rect(-1e4, -1e4, 2e4, 1e4 + CY + ((EY - y) * F) / dep(x)); g.clip(); fn(); g.restore(); };
        // a lamp's pool on the plane y: soft rings of its light (painted only where the light is on)
        E.pool = (q, R, col, a = 0.5, y = 0.004, clip = null) => { g.save(); if (clip) { const cp = c.poly(clip); if (cp.length < 3) { g.restore(); return; } P.path(g, cp); g.clip(); } for (let i = 0; i < 10; i++) { const rr = R * (1 - i / 10) ** 0.8, ring = []; for (let k = 0; k < 28; k++) { const t = (k / 28) * Math.PI * 2; ring.push([q[0] + Math.cos(t) * rr * 0.8, y, q[2] + Math.sin(t) * rr]); } E.fill(ring, col, a / 10); } g.restore(); };
        E.items = [];
        // a piece: fn(K) paints it with the kit K (this one; at night also the twin kit that paints
        // the same thing with its lights on, on the lights' scratch)
        E.put = (id, p, fn, box, opt = {}) => {
            if (!c.shows(box, 80)) return;
            const tw = E.twin;
            E.items.push({ id, p, draw: () => fn(E), box, first: opt.first ?? 0, mv: opt.mv, at: opt.at, tag: null, zkey: false, x0: 0, z: c.depth(p), light: tw ? () => fn(tw) : undefined });
        };
        // a long thing at one depth (a rail, a row, a levee), cut into lengths the scratch holds:
        // fn(K, za, zb) paints the stretch za…zb
        E.along = (id, x, y0, y1, zA, zB, fn, o = {}) => {
            const d = dep(x), Ls = o.len ?? clamp(1.4 * d, 3, 80), lo = Math.max(zA, SPAN[0] - 0.8 * d - 1), hi = Math.min(zB, SPAN[1] + 0.8 * d + 1);
            for (let z = lo; z < hi - 1e-6; z += Ls) {
                const z1 = Math.min(hi, z + Ls);
                E.put(id + '@' + z.toFixed(2), [x, (y0 + y1) / 2, (z + z1) / 2], (K) => fn(K, z, z1), [[x - (o.dx ?? 0.3), y0, z - (o.pad ?? 0.4)], [x + (o.dx ?? 0.3), y1, z1 + (o.pad ?? 0.4)]], o);
            }
        };
        return E;
    }
    const wdt = (E, p, m, lo = 0.6, hi = 40) => clamp(E.sc(p) * m, lo, hi);

    // ------------------------------------------------------------------ small painters
    // Blades of grass standing on the ground along a line (z0 → z1 at x, ±xw): n per metre, h tall
    // (metres), in the paints cols (dark, mid, lit), leaning lean; o.seed, o.dew (glints), o.flowers
    function tufts(E, x, xw, z0, z1, y, h, cols, o = {}) {
        const r = P.rng(o.seed ?? 'tf' + x + '/' + z0), n = Math.round((z1 - z0) * (o.n ?? 14)), pm = [x, y, (z0 + z1) / 2], sc = E.sc(pm);
        const [dk, md, lt] = cols.map((cc) => E.L(cc, pm, 0));
        // the clumps' dark bases first
        for (let k = 0; k < n / 2; k++) { const z = lerp(z0, z1, r()), xx = x + (r() - 0.5) * 2 * xw, l = h * (0.15 + r() * 0.2); E.stroke3([[xx, y, z], [xx, y + l, z + (r() - 0.5) * l]], clamp(sc * h * 0.08, 0.8, 6), mix(dk, pc('#2e2a2c'), 0.3), { t0: 1, t1: 0.3, alpha: 0.8, seed: k }); }
        for (let k = 0; k < n; k++) {
            const z = lerp(z0, z1, r()), xx = x + (r() - 0.5) * 2 * xw, hh = h * (0.45 + r() * 0.75), ln = (o.lean ?? 0) + (r() - 0.5) * 0.5, kk = r();
            const a = [xx, y, z], b = [xx, y + hh * 0.55, z + ln * hh * 0.25], e = [xx, y + hh, z + ln * hh * 0.6 + (r() - 0.5) * hh * 0.15];
            E.stroke3([a, b, e], clamp(sc * h * 0.06, 0.8, 5), kk < 0.35 ? dk : kk < 0.8 ? md : lt, { t0: 1, t1: 0.1, alpha: 0.95, seed: k });
            if (o.dew && kk > 0.86 && sc > 60) E.dab3(e, 0.012, 0.012, 0, E.L(pc('#fffaf0'), e, 1), { alpha: 0.9, seed: k + 7 });
            if (o.seedHeads && kk > 0.9) { const q = c3(E, e); P.dab(E.g, q[0], q[1], Math.max(1, sc * 0.02), Math.max(1.4, sc * 0.07), ln * 0.4, E.L(pc(o.seedHeads), e, 0.3), { seed: k }); }
        }
        if (o.flowers && sc > 30) for (let k = 0; k < (z1 - z0) * o.flowers; k++) { const z = lerp(z0, z1, r()), p = [x + (r() - 0.5) * xw, y + h * (0.3 + r() * 0.5), z]; E.dab3(p, 0.03, 0.026, 0, E.L(pc(o.flowerCol ?? '#f2ead2'), p, 0.4), { seed: k + 40 }); }
    }
    const c3 = (E, p) => E.c.pt(p);
    // A pipe between two points of the plan, r its radius: body, a dark underside, a light along its top
    function pipe(E, a, b, r, col, o = {}) {
        const pm = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], w = Math.max(0.8, E.sc(pm) * r * 2);
        const A = E.c.pt(a), B = E.c.pt(b);
        rule(E.g, A, B, E.L(col, pm, o.k ?? 0), w, { dry: 0, over: 0, taper: false, seed: o.seed });
        if (w > 2.5) {
            const off = (p, d) => [p[0], p[1] + d];
            rule(E.g, off(A, w * 0.28), off(B, w * 0.28), E.L(col, pm, -0.9), w * 0.4, { dry: 0, over: 0, taper: false, alpha: 0.7, seed: (o.seed ?? 1) + 3 });
            rule(E.g, off(A, -w * 0.24), off(B, -w * 0.24), E.L(o.hi ?? pc('#fffaf0'), pm, 0.8), w * 0.22, { dry: 0.25, over: 0, taper: false, alpha: 0.75, seed: (o.seed ?? 1) + 5 });
        }
    }
    // a hand-ruled line between two points of the plan
    const line3 = (E, a, b, col, w, o = {}) => { const s = E.c.seg(a, b); if (s) rule(E.g, s[0], s[1], col, w, { dry: 0.1, ...o }); };

    // ------------------------------------------------------------------ the sky (a frame, painted once)
    // A bed laid from a function of the frame's point (u, v) at low resolution, then dragged over with
    // a wide level brush in the neighbouring tones and mottled: as sets/sky.js lays its own.
    function skyBed(g, colAt, seed, o = {}) {
        const q = 6, x0 = -40, y0 = -40, w = Math.ceil((W + 80) / q), h = Math.ceil(((o.bottom ?? CY + 60) + 40) / q);
        const t = document.createElement('canvas');
        t.width = w; t.height = h;
        const tg = t.getContext('2d'), im = tg.createImageData(w, h), d = im.data;
        for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
            const c = colAt(x0 + (x + 0.5) * q, y0 + (y + 0.5) * q);
            d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
        }
        tg.putImageData(im, 0, 0);
        g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
        g.drawImage(t, x0, y0, w * q, h * q);
        P.streaks(g, { x: x0, y: y0, w: W + 80, h: (o.bottom ?? CY + 60) + 40 }, {
            seed: 'jsky/' + seed, n: o.n ?? 320, len: 420, w: 15, dir: 0, spread: 0.015, a: o.a ?? 0.26,
            cols: (x, y, r) => tone(colAt(x, y + (r() - 0.5) * 60), (r() - 0.5) * 0.02),
        });
        P.mottle(g, 'jsky/' + seed, { amp: o.mottle ?? 7 });
    }
    // a ramp of stops [[at, colour]…] read at u (0…1), with soft joins
    const ramp = (stops, u) => {
        if (u <= stops[0][0]) return pc(stops[0][1]);
        for (let i = 1; i < stops.length; i++) if (u <= stops[i][0]) { const a = stops[i - 1], b = stops[i], s = (u - a[0]) / (b[0] - a[0]); return mix(pc(a[1]), pc(b[1]), s * s * (3 - 2 * s)); }
        return pc(stops[stops.length - 1][1]);
    };

    // ---- clouds, as sets/sky.js paints them (its cumulus, bar and cirrus, ported: a cloud there is
    // a lit volume; the tones and the light are each world's own)
    function cumulus(g, w, h, o) {
        const r = P.rng(o.seed), L = o.L, c = o.c, Kk = o.k ?? 1, box = o.box, sd = P.seedOf(o.seed);
        const heads = [[(r() - 0.5) * 0.7, 1], [(r() - 0.5) * 1.3, 0.5 + r() * 0.3], [(r() - 0.5) * 1.6, 0.3 + r() * 0.2]];
        const top = (u) => { let k = 0.26; for (const [hu, hh] of heads) k = Math.max(k, hh * Math.exp(-(((u - hu) / 0.32) ** 2))); return h * k * Math.max(0, 1 - Math.abs(u) ** 2.6) ** 0.5; };
        const cols = Math.round(clamp(o.wd * 0.9, 5, 20)), puffs = o.puffs ? o.puffs.slice() : [];
        const rimOf = (p, n) => { for (let k = 0; k < n; k++) { const a = -Math.PI * (0.06 + 0.88 * ((k + 0.2 + 0.6 * r()) / n)), rad = p.ry * (0.22 + 0.26 * r()); puffs.push({ x: p.x + Math.cos(a) * p.rx * 0.84, y: p.y + Math.sin(a) * p.ry * 0.84, rx: rad * 1.2, ry: rad, rz: rad, z: p.z + p.rz * 0.25 }); } };
        if (!o.puffs) for (let i = 0; i < cols; i++) {
            const u = -0.93 + (1.86 * (i + 0.5 + (r() - 0.5) * 0.6)) / cols, tp = top(u), col = [];
            for (let y = 0, k = 0; y < tp * 0.86 && k < 10; k++) {
                const rad = clamp(lerp(0.19, 0.075, y / h) * h * (0.75 + 0.6 * r()), h * 0.045, Math.max(h * 0.05, tp * 0.7));
                const p = { x: (u * w) / 2 + (r() - 0.5) * rad * 0.8, y: -(y + rad * 0.72), rx: rad * (1.1 + 0.45 * r()), ry: rad * (0.9 + 0.2 * r()) };
                p.rz = (p.rx + p.ry) * 0.42; p.z = h * (0.2 * (1 - y / h) + 0.1 * (r() - 0.5));
                col.push(p); y += rad * (0.7 + 0.35 * r());
            }
            puffs.push(...col);
            for (const p of col) { if (p.ry < h * 0.07) continue; for (let k = 0, n = 1 + Math.floor(r() * 3); k < n; k++) { const a = r() * 6.2832, dd = 0.15 + 0.6 * r(), rad = p.ry * (0.26 + 0.22 * r()); puffs.push({ x: p.x + Math.cos(a) * dd * p.rx, y: p.y + Math.sin(a) * dd * p.ry * 0.9, rx: rad * (1.05 + 0.3 * r()), ry: rad, rz: rad * 0.9, z: p.z + p.rz * Math.sqrt(1 - dd * dd) - rad * 0.52 }); } }
            col.forEach((p, k) => { const fromTop = col.length - 1 - k; if (fromTop === 0) rimOf(p, 4); else if (p.ry > h * 0.09 && r() < 0.6) rimOf(p, 3); });
        }
        if (!o.puffs) for (let i = 0, n = Math.round(cols * 0.9); i < n; i++) { const rx = w * (0.05 + r() * 0.09), ry = h * (0.03 + r() * 0.03); puffs.push({ x: (r() * 2 - 1) * w * 0.46, y: -ry * (0.5 + r()), rx, ry, rz: ry * 1.6, z: h * (0.12 + 0.12 * r()) }); }
        const pw = Math.max(2, Math.ceil(box.w * Kk)), ph = Math.max(2, Math.ceil(box.h * Kk)), N = pw * ph, sig = h * 0.02;
        const zb = new Float32Array(N).fill(-1e9), cov = new Float32Array(N), ax = new Float32Array(N), ay = new Float32Array(N), az = new Float32Array(N);
        const each = (fn) => { for (const p of puffs) { const x0 = Math.max(0, Math.floor((p.x - p.rx - box.x) * Kk)), x1 = Math.min(pw - 1, Math.ceil((p.x + p.rx - box.x) * Kk)), y0 = Math.max(0, Math.floor((p.y - p.ry - box.y) * Kk)), y1 = Math.min(ph - 1, Math.ceil((p.y + p.ry - box.y) * Kk)); for (let py = y0; py <= y1; py++) { const dy = (box.y + (py + 0.5) / Kk - p.y) / p.ry; for (let px = x0; px <= x1; px++) { const dx = (box.x + (px + 0.5) / Kk - p.x) / p.rx, d2 = dx * dx + dy * dy; if (d2 < 1) fn(p, py * pw + px, dx, dy, Math.sqrt(1 - d2), d2); } } } };
        each((p, i, dx, dy, s, d2) => { const z = p.z + p.rz * s, e = (1 - Math.sqrt(d2)) * Math.min(p.rx, p.ry) * Kk + 0.5; if (z > zb[i]) zb[i] = z; if (e > cov[i]) cov[i] = e; });
        each((p, i, dx, dy, s) => { const wt = Math.exp((p.z + p.rz * s - zb[i]) / sig); ax[i] += (wt * dx * p.rz) / p.rx; ay[i] += (wt * dy * p.rz) / p.ry; az[i] += wt * s; });
        const t = document.createElement('canvas'); t.width = pw; t.height = ph;
        const tg = t.getContext('2d'), im = tg.createImageData(pw, ph), d = im.data;
        const R = [c.deep, c.sh, c.mid, c.lit, c.hi], TH = [0.2, 0.4, 0.6, 0.85], SW = 0.028;
        const l2 = Math.hypot(L[0], L[1]) || 1, ux = L[0] / l2, uy = L[1] / l2, rise = L[2] / l2;
        const zAt = (X, Y) => { const px = Math.floor((X - box.x) * Kk), py = Math.floor((Y - box.y) * Kk); return px < 0 || py < 0 || px >= pw || py >= ph ? -1e9 : zb[py * pw + px]; };
        for (let py = 0, i = 0; py < ph; py++) for (let px = 0; px < pw; px++, i++) {
            if (cov[i] <= 0) continue;
            const X = box.x + (px + 0.5) / Kk, Y = box.y + (py + 0.5) / Kk, yb = Y / h, nl = Math.hypot(ax[i], ay[i], az[i]) || 1, nx = ax[i] / nl, ny = ay[i] / nl, nz = az[i] / nl;
            let shd = 0;
            for (const sp of [0.05, 0.11, 0.2]) shd = Math.max(shd, smooth(0, h * 0.045, zAt(X + ux * sp * h, Y + uy * sp * h) - (zb[i] + rise * sp * h)));
            const edge = 1 - nz, face = Math.max(0, nx * ux + ny * uy);
            const T = 0.5 + 0.5 * (nx * L[0] + ny * L[1] + nz * L[2]) - 0.26 * shd - (o.baseK ?? 0.2) * (1 - smooth(0.03, 0.38, -yb)) + c.rim * (0.85 * smooth(0.14, 0.62, edge) * face + 0.2 * smooth(0.55, 0.95, edge)) + 0.055 * P.n2(sd, X / (h * 0.11), Y / (h * 0.07)) + 0.012 * P.n2(sd + 5, X / (h * 0.03), Y / (h * 0.03));
            let col = R[0];
            for (let j = 0; j < 4; j++) { const u = smooth(TH[j] - SW, TH[j] + SW, T); if (u > 0) col = mix(col, R[j + 1], u); }
            if (T < 0.5) col = mix(col, c.sky, 0.3 * smooth(0.5, 1, edge) * (1 - face));
            const br = 1 + (T - 0.5) * 0.035, fade = o.puffs ? 1 : smooth(0.035, -0.06, yb + 0.045 * P.n2(sd + 9, X / (h * 0.16), 0.5) + 0.02 * P.n2(sd + 11, X / (h * 0.045), Y / (h * 0.045)));
            const a = clamp(cov[i] + 1.2 * P.n2(sd + 3, X / 9, Y / 9)) * fade, j4 = i * 4;
            d[j4] = col[0] * br; d[j4 + 1] = col[1] * br; d[j4 + 2] = col[2] * br; d[j4 + 3] = Math.round(255 * a);
        }
        tg.putImageData(im, 0, 0);
        g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
        g.drawImage(t, box.x, box.y, box.w, box.h);
        if (!o.puffs) for (let i = 0; i < 8; i++) { const x0 = (r() * 2 - 1.1) * w * 0.5, l = w * (0.08 + r() * 0.18), y = h * (-0.035 + r() * 0.07); P.stroke(g, [[x0, y], [x0 + l * 0.5, y + h * 0.012 * (r() - 0.5)], [x0 + l, y + h * 0.014 * (r() - 0.5)]], h * (0.012 + r() * 0.02), i % 3 ? c.sh : c.deep, { t0: 0.05, t1: 0.05, alpha: 0.45 + r() * 0.3, seed: o.seed + 'w' + i }); }
    }
    // a bar of cloud low over the horizon, w long and th thick about y = 0: the light under it (c.lit) or over it
    function cbar(g, w, th, o) {
        const r = P.rng(o.seed), c = o.c, n = 3 + Math.floor(r() * 3), under = o.under ?? 1;
        for (let k = 0; k < n; k++) {
            const x0 = -w / 2 + r() * w * 0.34, x1 = w / 2 - r() * w * 0.34, y = (r() - 0.5) * th * 1.5;
            const pts = [[x0, y], [(x0 + x1) / 2, y + (r() - 0.5) * th * 0.6], [x1, y + (r() - 0.5) * th * 0.5]], tw = th * (0.5 + r() * 0.8);
            P.stroke(g, pts.map((q) => [q[0], q[1] - tw * 0.22]), tw * 0.8, c.sh, { t0: 0.04, t1: 0.04, seed: o.seed + 's' + k });
            P.stroke(g, pts, tw, c.mid, { t0: 0.04, t1: 0.04, seed: o.seed + k });
        }
        for (let k = 0; k < 4; k++) {
            const x0 = -w * 0.44 + r() * w * 0.4, l = w * (0.18 + r() * 0.3), y = under * th * (0.2 + r() * 0.6);
            P.stroke(g, [[x0, y], [x0 + l / 2, y + th * 0.1], [x0 + l, y - th * 0.05]], th * (0.25 + r() * 0.2), c.lit, { t0: 0.04, t1: 0.04, seed: o.seed + 'l' + k });
        }
        if (c.hi) for (let k = 0; k < 3; k++) { const x0 = -w * 0.3 + r() * w * 0.4, l = w * (0.1 + r() * 0.2), y = under * th * (0.45 + r() * 0.4); P.stroke(g, [[x0, y], [x0 + l, y + th * 0.04]], th * 0.12, c.hi, { t0: 0.04, t1: 0.04, alpha: 0.85, seed: o.seed + 'h' + k }); }
    }

    // A broken layer of cloud (altocumulus, a mackerel sky; stratocumulus rolls low down): cloudlets in
    // rows inside patches ([x, y, rx, ry, rot] in px), each a flattened puff with a smaller one or two
    // on its top, smaller, flatter and closer together towards y1 (the layer seen in perspective),
    // ragged at a patch's edge; each patch lit as one volume by cumulus() (its light o.L: the low sun's
    // side of every cloudlet lit, the rest in the shade, the sky in its thin edges). o: seed, patches,
    // y0, y1, size (a cloudlet's width at y0, px), flat, gap, step, density, clear(x, y), L (or L(patch)),
    // c(patch) → cumulus's paints, k (env.k)
    function skyLayer(g, o) {
        const sd = P.seedOf(o.seed);
        const sz = (y) => lerp(o.size, o.size * (o.shrink ?? 0.35), clamp((y - o.y0) / (o.y1 - o.y0)));
        o.patches.forEach((pt, pi) => {
            const [px, py, prx, pry, rot = 0] = pt, r = P.rng(o.seed + '/' + pi), ca = Math.cos(rot), sa = Math.sin(rot), puffs = [];
            const inP = (x, y) => { const dx = x - px, dy = y - py, a = (dx * ca + dy * sa) / prx, b = (-dx * sa + dy * ca) / pry; return 1 - Math.hypot(a, b) + 0.35 * P.n2(sd + pi, x / 90, y / 40); };
            for (let y = py - pry * 1.4, row = 0; y < py + pry * 1.4; row++) {
                const s0 = sz(y), gap = s0 * (o.gap ?? 0.95), off = r() * gap;
                for (let x = px - prx * 1.4 + off; x < px + prx * 1.4; x += gap * (0.8 + r() * 0.4)) {
                    const yy = y + (r() - 0.5) * s0 * 0.25 + Math.sin(x / (s0 * 3) + row) * s0 * 0.08, e = inP(x, yy);
                    if (e <= 0 || r() > clamp(e * 3) * (o.density ?? 0.9)) continue;
                    if (o.clear && o.clear(x, yy)) continue;
                    const k = 0.55 + 0.45 * clamp(e * 2.5), rx = s0 * (0.3 + r() * 0.45) * k, ry = rx * (0.36 + r() * 0.14) * (o.flat ?? 1), rz = ry * 1.1;
                    puffs.push({ x, y: yy, rx, ry, rz, z: 0 });
                    for (let j = 0, n = 1 + Math.floor(r() * 3); j < n; j++) { const rr = ry * (0.45 + r() * 0.3); puffs.push({ x: x + (r() - 0.5) * rx * 1.3, y: yy - ry * (0.2 + r() * 0.3), rx: rr * (1.1 + r() * 0.5), ry: rr, rz: rr, z: rz * 0.4 }); }
                }
                y += s0 * (o.step ?? 0.42) * (o.flat ?? 1);
            }
            if (!puffs.length) return;
            let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
            for (const p of puffs) { x0 = Math.min(x0, p.x - p.rx); x1 = Math.max(x1, p.x + p.rx); y0 = Math.min(y0, p.y - p.ry); y1 = Math.max(y1, p.y + p.ry); }
            const box = { x: x0 - 4, y: y0 - 4, w: x1 - x0 + 8, h: y1 - y0 + 8 }, h = sz(py) * 0.5;
            cumulus(g, prx * 2, h, { seed: o.seed + 'c' + pi, L: typeof o.L === 'function' ? o.L(pt) : o.L, c: o.c(pt), box, k: o.k, wd: 10, puffs, baseK: 0 });
        });
    }

    // ------------------------------------------------------------------ near things (fore)
    // What whips past close in front of him now and then, about 1.2 m from the eye: there only what
    // stands higher than 0.55 m comes into the frame (its foot is under the frame's bottom edge), it
    // crosses the frame in a third of a second and the run's smear draws it out (Journey.fore).
    // A clump of tall grass: blades from below the frame curving over, their lit edges, dew, and
    // o.plume (silver grass's heads), o.heads (foxtail), o.flowers [col, n] (small flowers on stems)
    function foreGrass(E, x, z, o = {}) {
        const r = P.rng(o.seed ?? 'fg' + z), pm = [x, 0.8, z], s = E.sc(pm), n = o.n ?? 34, h = o.h ?? 1.2, L = o.L ?? [-0.6, 0, 0.6];
        const [dk, md, lt] = (o.cols ?? [DP.grassDark, DP.grass, DP.grassLit]).map((cc, i) => E.L(cc, pm, L[i]));
        const rim = o.rim ? E.L(o.rim, pm, 1) : lt;
        for (let k = 0; k < n; k++) {
            const z0 = z + (r() - 0.5) * (o.spread ?? 0.3), x0 = x + (r() - 0.5) * 0.15, hh = h * (0.5 + r() * 0.55), lean = (o.lean ?? 0) + (r() - 0.5) * 0.8, kk = r();
            const pts = []; for (let j = 0; j <= 6; j++) { const u = j / 6; pts.push([x0, hh * u, z0 + lean * hh * 0.4 * u * u]); }
            E.stroke3(pts, Math.max(1, s * (o.blade ?? 0.012)), kk < 0.4 ? dk : kk < 0.8 ? md : lt, { t0: 1, t1: 0.05, seed: k });
            if (kk > 0.45) E.stroke3(pts.slice(2).map((p) => [p[0] - 0.01, p[1], p[2] - Math.sign(lean || 1) * 0.003]), Math.max(0.8, s * 0.0035), rim, { t0: 0.6, t1: 0.05, alpha: 0.85, seed: k + 100 });
            if (o.dew && r() < 0.35) { const p = pts[3 + Math.floor(r() * 3)]; E.dab3(p, 0.007, 0.007, 0, pc('#fffaf0'), { seed: k + 200 }); E.dab3([p[0], p[1] + 0.002, p[2] + 0.002], 0.003, 0.003, 0, pc('#ffffff'), { seed: k + 300 }); }
            const tip = pts[6];
            if (o.plume && r() < o.plume) for (let j = 0; j < 9; j++) { const a = -0.3 + j * 0.12 + (r() - 0.5) * 0.1, l = 0.1 + r() * 0.08; E.stroke3([[tip[0], tip[1] - j * 0.012, tip[2]], [tip[0], tip[1] - j * 0.012 - l * 0.4, tip[2] + Math.sin(a) * l * 0.5 + lean * 0.04], [tip[0], tip[1] - j * 0.012 - l, tip[2] + Math.sin(a) * l + lean * 0.06]], Math.max(1, s * 0.006), j % 3 ? E.L(o.plumeCol ?? pc('#e6d2c4'), pm, 0.4) : rim, { t0: 0.8, t1: 0.1, alpha: 0.9, seed: k * 10 + j }); }
            if (o.heads && r() < o.heads) { const q = E.c.pt(tip); P.dab(E.g, q[0], q[1] + s * 0.03, Math.max(2, s * 0.014), Math.max(4, s * 0.06), lean * 0.5, E.L(o.headCol ?? pc('#c8c08a'), pm, 0.2), { seed: k + 400 }); P.stroke(E.g, [[q[0] - s * 0.006, q[1]], [q[0] - s * 0.006, q[1] + s * 0.07]], Math.max(1, s * 0.004), rim, { alpha: 0.8, t0: 0.5, t1: 0.5, seed: k + 500 }); }
        }
        if (o.flowers) { const [fc, fn] = o.flowers; for (let k = 0; k < fn; k++) { const zz = z + (r() - 0.5) * 0.3, hh = h * (0.45 + r() * 0.35), p = [x - 0.02, hh, zz + 0.05]; E.stroke3([[x, 0, zz], [x - 0.01, hh * 0.6, zz + 0.02], p], Math.max(1, s * 0.004), dk, { t0: 1, t1: 0.4, seed: k + 600 }); for (let j = 0; j < 5; j++) { const a = (j / 5) * Math.PI * 2; E.dab3([p[0], p[1] + Math.cos(a) * 0.012, p[2] + Math.sin(a) * 0.012], 0.012, 0.008, a, E.L(fc, pm, 0.3), { seed: k * 7 + j }); } E.dab3(p, 0.007, 0.007, 0, E.L(pc('#e8b83a'), pm, 0.2), { seed: k + 700 }); } }
    }
    // A post standing in the frame from below: o.w wide (m), o.h tall, o.col its paint, o.top [col, h]
    // a band at its top, o.text numerals on its face, o.refl [col, y] a reflector, o.disc [col, y, r] a
    // round reflector on a stalk, o.ribbon [col, y] flagging tape, o.k how it takes the light, o.litSide
    // the side the light comes from (−1 left), o.rim the paint of that edge against a low sun
    function forePost(E, x, z, o = {}) {
        const { g } = E, w = o.w ?? 0.12, h = o.h ?? 0.95, pm = [x, h / 2, z], s = E.sc(pm), k = o.k ?? 0, r = P.rng('fp' + z);
        const body = E.L(o.col, pm, k), q = E.faceX(x, z - w / 2, z + w / 2, 0, h);
        area(g, [q(0, 0), q(1, 0), q(1, 1), q(0, 1)], body, { seed: 'fp' + z, drift: 0.05, dir: Math.PI / 2, streak: 0.7 });
        if (o.top) poly(g, [q(0, 1 - o.top[1] / h), q(1, 1 - o.top[1] / h), q(1, 1), q(0, 1)], E.L(o.top[0], pm, k), 1);
        // the top face (we look down on it a little), the edge that takes the light, the one away from it
        const tq = E.c.poly([[x, h, z - w / 2], [x + w, h, z - w / 2], [x + w, h, z + w / 2], [x, h, z + w / 2]]);
        if (tq.length > 2) poly(g, tq, E.L(o.top ? o.top[0] : o.col, pm, k + 0.5), 1);
        const lit = o.litSide ?? 1;
        rule(g, q(lit > 0 ? 0.97 : 0.03, 0), q(lit > 0 ? 0.97 : 0.03, 1), o.rim ? E.L(o.rim, pm, 1) : E.L(o.col, pm, k + 0.8), Math.max(1, s * w * (o.rim ? 0.12 : 0.08)), { taper: false, alpha: 0.85, dry: 0.3 });
        rule(g, q(lit > 0 ? 0.04 : 0.96, 0), q(lit > 0 ? 0.04 : 0.96, 1), E.L(o.col, pm, k - 0.9), Math.max(1, s * w * 0.12), { taper: false, alpha: 0.7, dry: 0.3 });
        // chips, grime run down from the top, a stain where the grass splashes it
        for (let j = 0; j < 6; j++) { const u = 0.1 + r() * 0.8, v = r(); P.dab(g, ...q(u, v), s * 0.008, s * 0.006, 0, E.L(tone(o.col, -0.2), pm, k - 0.4), { alpha: 0.7, seed: j }); }
        for (let j = 0; j < 4; j++) { const u = 0.15 + r() * 0.7; rule(g, q(u, 0.97), q(u + (r() - 0.5) * 0.04, 0.6 + r() * 0.3), E.L(tone(o.col, -0.15), pm, k - 0.3), Math.max(1, s * 0.006), { alpha: 0.35, dry: 0.6 }); }
        if (o.text) E.text(q, o.text, { u: 0.2, v: o.textV ?? 0.8, cw: 0.6, ch: (0.6 * w) / h, col: E.L(o.textCol ?? pc('#2e2a30'), pm, k), bold: 0.14, down: true });
        if (o.ribbon) {
            // flagging tape tied round it, its two tails blown out along the wind
            const [rc, ry] = o.ribbon, rcol = E.L(rc, pm, 0.2), a = q(0, ry / h), b = q(1, ry / h), bw = Math.max(2, s * 0.025);
            rule(g, a, b, rcol, bw, { taper: false });
            for (const [dl, dv, ph] of [[0.32, 0.04, 0], [0.26, -0.05, 1.7]]) { const pts = []; for (let k = 0; k <= 8; k++) { const u = k / 8; pts.push([b[0] + u * dl * s, b[1] + (dv * u + 0.025 * Math.sin(u * 7 + ph)) * s]); } P.stroke(g, pts, bw * 0.9, rcol, { t0: 0.9, t1: 0.6, seed: 'rb' + ph }); P.stroke(g, pts.map(([x2, y2]) => [x2, y2 - bw * 0.3]), bw * 0.25, E.L(rc, pm, 0.9), { alpha: 0.7, t0: 0.6, t1: 0.3 }); }
        }
        if (o.disc) {
            // a delineator's round reflector on a short stalk at its top: its black rim, the lens, the light in it
            const [dc, dy, dr] = o.disc, p = [x - 0.02, dy, z], m = E.c.pt(p), R = s * dr;
            rule(g, E.c.pt([x - 0.01, h, z]), m, E.L(pc('#8a8682'), pm, k), Math.max(1, s * 0.012), { taper: false });
            P.path(g, P.oval(m[0], m[1], R, R * 1.02, 20)); g.fillStyle = css(E.L(pc('#2e2a2c'), pm, k)); g.fill();
            P.path(g, P.oval(m[0], m[1], R * 0.8, R * 0.82, 20)); g.fillStyle = css(E.L(dc, pm, 0.4)); g.fill();
            g.strokeStyle = css(E.L(tone(dc, -0.25), pm, 0)); g.lineWidth = Math.max(0.6, R * 0.04);
            for (let j = 0; j < 3; j++) { P.path(g, P.oval(m[0], m[1], R * (0.62 - j * 0.18), R * (0.62 - j * 0.18), 18)); g.stroke(); }
            P.dab(g, m[0] - R * 0.3, m[1] - R * 0.3, R * 0.5, R * 0.36, -0.6, pc('#fff2dc'), { alpha: 0.75 });
            if (o.rim) P.stroke(g, [[m[0] - R * 0.95, m[1] + R * 0.3], [m[0] - R * 0.7, m[1] - R * 0.6], [m[0], m[1] - R * 1.02]], Math.max(1, R * 0.12), E.L(o.rim, pm, 1), { t0: 0.3, t1: 0.3 });
        }
        if (o.refl) { const [rc, ry, rh] = o.refl, a = q(0.18, ry / h), b = q(0.82, (ry + (rh ?? 0.08)) / h); P.area(g, [[a[0], b[1]], [b[0], b[1]], [b[0], a[1]], [a[0], a[1]]], E.L(rc, pm, 0.6), { flat: true }); rule(g, [a[0], b[1] + 1], [b[0], b[1] + 1], pc('#fff6e6'), Math.max(1, s * 0.004), { alpha: 0.8, taper: false }); }
    }
    // the dawn's: a clump of silver grass with the night's dew in it as the bar starts, a river
    // kilometre post (white concrete, its top painted red, its numerals) as it ends
    function dawnFore(E) {
        E.put('d/fore-grass', [-1.85, 0.6, 1.0], () => foreGrass(E, -1.85, 1.0, { seed: 'dfg', n: 110, h: 1.3, blade: 0.016, lean: 0.25, dew: true, plume: 0.25, cols: [DP.grassDark, DP.grass, DP.grassLit], rim: pc('#ffe2b8') }), [[-2.1, 0, 0.6], [-1.6, 1.5, 1.5]]);
        E.put('d/fore-post', [-1.8, 0.5, 7.3], () => forePost(E, -1.8, 7.3, { w: 0.13, h: 0.95, col: pc('#eeeaf0'), top: [pc('#b8403e'), 0.1], text: '24.8', textV: 0.8, k: -0.6, litSide: -1 }), [[-1.9, 0, 7.2], [-1.6, 1.0, 7.4]]);
    }

    // ------------------------------------------------------------------ weeds
    // The weeds of a road's verge or its middle strip, between x0 and x1 along za…zb, as country
    // roads in Japan have them in summer (traits from photographs: white clover in patches with its
    // round heads, some browned; plantain's rosettes of ribbed leaves with their spikes; a
    // dandelion's toothed rosette with a flower or a clock; foxtail bending over; fleabane's small
    // daisies; a stone half sunk with its shade side). o: per { kind: per metre }, cols [dark, mid,
    // lit], side (the screen side the light comes from: −1 left, 1 right), rim (a backlight's paint:
    // the edges against the light), shadow [dx, dz] per metre of height (none: no cast shadows)
    function weeds(E, x0, x1, za, zb, seed, o = {}) {
        const r = P.rng('wds' + seed), per = o.per ?? { clover: 0.8, plantain: 0.35, dandelion: 0.15, foxtail: 0.45, fleabane: 0.25, stone: 0.12 }, items = [];
        for (const [kind, n] of Object.entries(per)) { const m = Math.floor((zb - za) * n + r()); for (let i = 0; i < m; i++) items.push({ kind, x: lerp(x0, x1, r()), z: lerp(za, zb, r()), seed: seed + kind + i }); }
        items.sort((a, b) => b.x - a.x);
        // (each plant drawn a little larger than life, about its foot, as a background painter does
        // so that it reads at this distance: o.scale)
        for (const it of items) { const q = E.c.pt([it.x, 0, it.z]), f = o.scale ?? 1.6; E.g.save(); E.g.translate(q[0], q[1]); E.g.scale(f, f); E.g.translate(-q[0], -q[1]); weed(E, it, o); E.g.restore(); }
    }
    function weed(E, it, o) {
        const { g, c } = E, r = P.rng('wd' + it.seed), p0 = [it.x, 0, it.z], s = E.sc(p0), side = o.side ?? -1, G = o.cols ?? [RP.grassDark, RP.grass, RP.grassLit];
        const [dk, md, lt] = G.map((cc, i) => E.L(cc, p0, [-0.6, 0.1, 0.7][i])), rim = o.rim ? E.L(o.rim, p0, 1) : null;
        const pt = (dx, y, dz) => c.pt([it.x + dx, y, it.z + dz]);
        const shadowOf = (pts3, a = 0.35) => { if (!o.shadow) return; const [sx, sz] = o.shadow, sh = pts3.map(([x, y, z]) => [x + sx * y, 0.002, z + sz * y]); E.stroke3(sh, Math.max(1, s * 0.006), E.L(o.ground ?? RP.earth, p0, -1), { alpha: a, t0: 0.6, t1: 0.3 }); };
        const stem = (pts3, w, col) => { shadowOf(pts3); E.stroke3(pts3, Math.max(0.8, s * w), col, { t0: 1, t1: 0.5, seed: it.seed + 'st' + pts3.length }); if (rim) E.stroke3(pts3.slice(1).map(([x, y, z]) => [x, y, z + side * 0.002]), Math.max(0.6, s * w * 0.4), rim, { alpha: 0.85, t0: 0.4, t1: 0.2 }); };
        const leafAt = (a, len, wid, y, col, tilt = 0) => { const b = pt(Math.sin(a) * len * 0.15, y, Math.cos(a) * len * 0.15), e = pt(Math.sin(a) * len, y + tilt * len, Math.cos(a) * len), mx = (b[0] + e[0]) / 2, my = (b[1] + e[1]) / 2, L = Math.hypot(e[0] - b[0], e[1] - b[1]); P.dab(g, mx, my, Math.max(1, L * 0.55), Math.max(0.8, s * wid), Math.atan2(e[1] - b[1], e[0] - b[0]), col, { seed: it.seed + a }); return [b, e]; };
        if (it.kind === 'clover') {
            // a patch of trefoils, a few round heads on their stalks
            const R = 0.06 + r() * 0.08, n = 10 + Math.floor(r() * 10);
            for (let k = 0; k < n; k++) {
                const a = r() * 6.28, d = Math.sqrt(r()) * R, q = pt(Math.sin(a) * d * 0.6, 0.015 + r() * 0.02, Math.cos(a) * d), lw = s * 0.013, u = r(), col = E.L(pc(u < 0.35 ? '#3d6646' : u < 0.75 ? '#5a8a56' : '#9cc078'), p0, u < 0.35 ? -0.5 : 0.3);
                for (let j = 0; j < 3; j++) { const b = j * 2.09 + r(); P.dab(g, q[0] + Math.cos(b) * lw * 0.9, q[1] + Math.sin(b) * lw * 0.45, Math.max(0.8, lw), Math.max(0.7, lw * 0.6), b, col, { seed: it.seed + k + '/' + j }); }
                if (r() < 0.5) P.dab(g, q[0], q[1] - lw * 0.1, lw * 0.9, lw * 0.3, 0, mix(col, pc('#e8f0d8'), 0.5), { alpha: 0.8, seed: it.seed + 'v' + k });
            }
            for (let k = 0, m = 1 + Math.floor(r() * 3); k < m; k++) {
                const dz = (r() - 0.5) * R * 1.4, h = 0.07 + r() * 0.07, top = [it.x + (r() - 0.5) * 0.03, h, it.z + dz];
                stem([[it.x, 0.01, it.z + dz * 0.6], [top[0], h * 0.6, it.z + dz * 0.9], top], 0.0025, md);
                const q = c.pt(top), hr = s * 0.02, brown = r() < 0.3;
                P.dab(g, q[0], q[1], hr * 1.1, hr, 0, E.L(pc(brown ? '#c8b89a' : '#f2f0e6'), top, 0.5), { seed: it.seed + 'h' + k });
                P.dab(g, q[0] + side * hr * 0.25, q[1] - hr * 0.3, hr * 0.6, hr * 0.5, 0, E.L(pc('#ffffff'), top, 0.9), { alpha: 0.8, seed: it.seed + 'hh' + k });
                P.dab(g, q[0] - side * hr * 0.2, q[1] + hr * 0.5, hr * 0.8, hr * 0.35, 0, E.L(pc(brown ? '#8a7258' : '#c9b8a8'), top, -0.4), { alpha: 0.8, seed: it.seed + 'hb' + k });
            }
        } else if (it.kind === 'plantain') {
            // a rosette of broad ribbed leaves lying flat, a spike or two standing out of it
            const n = 5 + Math.floor(r() * 3);
            for (let k = 0; k < n; k++) {
                const a = (k / n) * 6.28 + r() * 0.5, len = 0.07 + r() * 0.05, col = E.L(pc(k % 3 === 0 ? '#3e6a40' : '#5c8a4a'), p0, k % 3 === 0 ? -0.4 : 0.3), [b, e] = leafAt(a, len, 0.026 + r() * 0.01, 0.008, col, 0.3);
                P.stroke(g, [b, e], Math.max(0.6, s * 0.0025), mix(col, pc('#e6efc8'), 0.4), { alpha: 0.7, t0: 0.3, t1: 0.1, seed: it.seed + 'r' + k });
            }
            for (let k = 0, m = 1 + Math.floor(r() * 2); k < m; k++) {
                const dz = (r() - 0.5) * 0.04, h = 0.14 + r() * 0.12, top = [it.x, h, it.z + dz + 0.02];
                stem([[it.x, 0.01, it.z + dz], [it.x, h * 0.6, it.z + dz + 0.01], top], 0.003, md);
                E.stroke3([[top[0], top[1] - 0.05, top[2] - 0.004], top], Math.max(1.2, s * 0.008), E.L(pc('#6e7a52'), top, 0), { t0: 0.6, t1: 0.3 });
                for (let j = 0; j < 5; j++) E.dab3([top[0], top[1] - 0.01 - r() * 0.03, top[2] + (r() - 0.5) * 0.008], 0.003, 0.003, 0, E.L(pc('#f2ecd8'), top, 0.6), { seed: it.seed + 'a' + j });
            }
        } else if (it.kind === 'dandelion') {
            // its toothed leaves flat in a rosette, a flower or a clock up on a hollow stalk
            for (let k = 0, n = 6 + Math.floor(r() * 3); k < n; k++) {
                const a = (k / n) * 6.28 + r() * 0.4, len = 0.07 + r() * 0.05, pts = [];
                for (let j = 0; j <= 6; j++) { const u = j / 6, w = (j % 2 ? 0.012 : 0.004) * (1 - u * 0.5); pts.push(pt(Math.sin(a) * len * u + Math.cos(a) * w, 0.006 + u * 0.01, Math.cos(a) * len * u - Math.sin(a) * w)); }
                P.stroke(g, pts, Math.max(1, s * 0.01), k % 2 ? md : dk, { t0: 0.6, t1: 0.1, seed: it.seed + 'd' + k });
            }
            const h = 0.1 + r() * 0.12, top = [it.x, h, it.z + 0.01], clock = r() < 0.45;
            stem([[it.x, 0.01, it.z], [it.x, h * 0.6, it.z + 0.008], top], 0.003, E.L(pc('#8aa070'), top, 0));
            const q = c.pt(top), hr = s * (clock ? 0.022 : 0.02);
            if (clock) { P.path(g, P.oval(q[0], q[1], hr, hr, 16)); g.fillStyle = css(E.L(pc('#f4f2ec'), top, 0.5), 0.55); g.fill(); for (let j = 0; j < 14; j++) { const b = (j / 14) * 6.28; P.stroke(g, [[q[0], q[1]], [q[0] + Math.cos(b) * hr, q[1] + Math.sin(b) * hr]], Math.max(0.5, hr * 0.06), pc('#ffffff'), { alpha: 0.8, t0: 0.5, t1: 0.5 }); } }
            else { for (let j = 0; j < 12; j++) { const b = (j / 12) * 6.28; P.dab(g, q[0] + Math.cos(b) * hr * 0.6, q[1] + Math.sin(b) * hr * 0.35, hr * 0.45, hr * 0.15, b, E.L(pc('#f4c42c'), top, 0.5), { seed: it.seed + 'p' + j }); } P.dab(g, q[0], q[1], hr * 0.5, hr * 0.3, 0, E.L(pc('#e8a21c'), top, 0.3), { seed: it.seed + 'pc' }); }
        } else if (it.kind === 'foxtail') {
            // a few stems bending over with their fuzzy heads, the light through the bristles
            for (let k = 0, n = 2 + Math.floor(r() * 4); k < n; k++) {
                const dz = (r() - 0.5) * 0.08, h = 0.22 + r() * 0.2, bend = (r() - 0.3) * 0.12, top = [it.x + (r() - 0.5) * 0.04, h, it.z + dz + bend];
                stem([[it.x, 0, it.z + dz], [it.x, h * 0.65, it.z + dz + bend * 0.3], top], 0.003, k % 2 ? md : dk);
                const tip = [top[0], top[1] - 0.03, top[2] + bend * 0.5], q = c.pt(top), e = c.pt(tip);
                P.stroke(g, [q, e], Math.max(1.4, s * 0.012), E.L(o.head ?? pc('#b8c286'), top, 0.2), { t0: 0.7, t1: 0.3, seed: it.seed + 'f' + k });
                P.stroke(g, [[q[0] + side * s * 0.004, q[1]], [e[0] + side * s * 0.004, e[1]]], Math.max(0.6, s * 0.004), rim ?? lt, { alpha: 0.8, t0: 0.5, t1: 0.3 });
            }
            for (let k = 0; k < 4; k++) leafAt(r() * 6.28, 0.1 + r() * 0.08, 0.006, 0.02, k % 2 ? md : dk, 0.6);
        } else if (it.kind === 'fleabane') {
            // a stem with side branches, small white daisies with yellow middles
            const h = 0.3 + r() * 0.22, top = [it.x, h, it.z + (r() - 0.5) * 0.04];
            stem([[it.x, 0, it.z], [it.x, h * 0.5, it.z + 0.01], top], 0.003, md);
            for (let k = 0, n = 3 + Math.floor(r() * 4); k < n; k++) {
                const f = [top[0], top[1] - r() * 0.08, top[2] + (r() - 0.5) * 0.1];
                E.stroke3([[top[0], top[1] - 0.1, top[2]], f], Math.max(0.6, s * 0.002), md, { t0: 0.6, t1: 0.4 });
                const q = c.pt(f), hr = s * 0.01;
                for (let j = 0; j < 10; j++) { const b = (j / 10) * 6.28; P.dab(g, q[0] + Math.cos(b) * hr * 0.6, q[1] + Math.sin(b) * hr * 0.35, hr * 0.42, hr * 0.12, b, E.L(pc('#f8f4f0'), f, 0.6), { seed: it.seed + 'fl' + k + j }); }
                P.dab(g, q[0], q[1], hr * 0.32, hr * 0.24, 0, E.L(pc('#f0c23a'), f, 0.4), { seed: it.seed + 'fc' + k });
            }
            for (let k = 0; k < 3; k++) leafAt(r() * 6.28, 0.05, 0.008, 0.04 + r() * 0.1, md, 0.2);
        } else if (it.kind === 'stone') {
            // a stone half sunk: its lit top, the shade side away from the light, the dark where it meets the ground
            const R = 0.035 + r() * 0.06, H = R * (0.4 + r() * 0.3);
            const q0 = c.pt([it.x, 0, it.z]), q1 = c.pt([it.x, H, it.z]), rx = s * R, ry = Math.max(2, (q0[1] - q1[1]) + s * R * 0.25);
            P.dab(g, q0[0] - side * rx * 0.3, q0[1] + ry * 0.12, rx * 1.3, ry * 0.4, 0, E.L(o.ground ?? RP.earth, p0, -1), { alpha: 0.55, seed: it.seed + 'sh' });
            const stc = pc(['#b4aca2', '#9c968e', '#c2b8a8'][Math.floor(r() * 3)]);
            P.dab(g, q0[0], q0[1] - ry * 0.45, rx, ry * 0.55, 0, E.L(stc, p0, -0.5), { seed: it.seed + 'b' });
            P.dab(g, q0[0] + side * rx * 0.25, q0[1] - ry * 0.62, rx * 0.7, ry * 0.36, 0, E.L(stc, p0, 0.6), { seed: it.seed + 't' });
            if (rx > 5) { P.stroke(g, [[q0[0] - rx * 0.4, q0[1] - ry * 0.5], [q0[0] + rx * 0.1, q0[1] - ry * 0.35]], Math.max(0.6, rx * 0.04), E.L(tone(stc, -0.25), p0, -0.6), { alpha: 0.6 }); for (let j = 0; j < 4; j++) P.dab(g, q0[0] + (r() - 0.5) * rx, q0[1] - ry * (0.3 + r() * 0.4), rx * 0.08, rx * 0.06, 0, E.L(pc('#c8c890'), p0, 0.2), { alpha: 0.7, seed: it.seed + 'l' + j }); }
        } else if (it.kind === 'susuki') {
            // silver grass: a fountain of long blades, plumes nodding out of it
            foreGrass(E, it.x, it.z, { seed: it.seed, n: 22, h: 0.7 + r() * 0.4, blade: 0.006, spread: 0.12, lean: side * -0.3, plume: 0.4, cols: G, rim: o.rim, plumeCol: o.plume });
        } else if (it.kind === 'goldenrod') {
            // tall goldenrod: a stiff stem, narrow leaves up it, the flower plume arching at its top
            const h = 0.6 + r() * 0.35, top = [it.x, h, it.z + side * -0.04];
            stem([[it.x, 0, it.z], [it.x, h * 0.6, it.z], top], 0.004, dk);
            for (let k = 0; k < 8; k++) { const y = h * (0.15 + k * 0.08); leafAt((k % 2 ? 1 : -1) * 1.2 + r() * 0.4, 0.05, 0.005, y, md, 0.3); }
            for (let k = 0; k < 6; k++) { const y = h * (0.78 + k * 0.04), b = [it.x, y, it.z], e = [it.x, y + 0.02, it.z + (k % 2 ? 1 : -1) * (0.05 + k * 0.006)]; E.stroke3([b, e], Math.max(1.2, s * 0.01), E.L(pc('#e4b43a'), b, 0.3), { t0: 0.8, t1: 0.3 }); if (rim) E.stroke3([b, e].map(([x, y2, z]) => [x, y2 + 0.004, z]), Math.max(0.6, s * 0.004), rim, { alpha: 0.9 }); }
        } else if (it.kind === 'primrose') {
            // evening primrose: a straight stem, four-petalled yellow flowers opening at dusk
            const h = 0.45 + r() * 0.3, top = [it.x, h, it.z];
            stem([[it.x, 0, it.z], [it.x, h * 0.5, it.z + 0.01], top], 0.004, md);
            for (let k = 0; k < 6; k++) leafAt(r() * 6.28, 0.07, 0.008, h * (0.2 + k * 0.1), dk, 0.3);
            for (let k = 0, n = 1 + Math.floor(r() * 3); k < n; k++) { const f = [it.x, h - k * 0.06, it.z + (k % 2 ? 0.03 : -0.03)], q = c.pt(f), hr = s * 0.022; for (let j = 0; j < 4; j++) { const b = (j / 4) * 6.28 + 0.6; P.dab(g, q[0] + Math.cos(b) * hr * 0.45, q[1] + Math.sin(b) * hr * 0.3, hr * 0.55, hr * 0.42, b, E.L(pc('#f6dc4a'), f, 0.4), { seed: it.seed + 'pr' + k + j }); } P.dab(g, q[0], q[1], hr * 0.2, hr * 0.2, 0, E.L(pc('#c8a42a'), f, 0), { seed: it.seed + 'pc' + k }); if (rim) P.stroke(g, [[q[0] - hr * 0.6, q[1] - hr * 0.3], [q[0] + hr * 0.6, q[1] - hr * 0.35]], Math.max(0.7, hr * 0.1), rim, { alpha: 0.8 }); }
        } else if (it.kind === 'dock') {
            // dock: big leaves at its foot, a rust-red seed spike
            for (let k = 0; k < 5; k++) leafAt(r() * 6.28, 0.16 + r() * 0.06, 0.03, 0.04, k % 2 ? md : dk, 0.5);
            const h = 0.5 + r() * 0.3, top = [it.x, h, it.z];
            stem([[it.x, 0, it.z], [it.x, h * 0.5, it.z], top], 0.004, E.L(pc('#8a5a40'), top, 0));
            for (let k = 0; k < 14; k++) { const y = h * (0.55 + k * 0.03), q = c.pt([it.x, y, it.z + (r() - 0.5) * 0.03]); P.dab(g, q[0], q[1], s * 0.007, s * 0.005, 0, E.L(pc('#9c4a30'), top, 0.2), { seed: it.seed + 'dk' + k }); }
        }
    }

    // ------------------------------------------------------------------ the worlds
    const WD = {};   // name → { light, sky(g), ground(E, z0, z1), items(E), live(rig, zc, t), marks, sun, night }

    // =================================================================== DAWN
    // The river at dawn, from sets/town.js's plan (its left bank: RIVER 20, REV 22.6/3.2, CREST 26…29.5
    // at 7.5; the railway at z 150: rails 12, top chord 19, half 2.7, truss x −23…23, pier x 0).
    // Before sunrise: no sun on anything yet, no cast shadows; the light is the sky's, brightest low on
    // the right (the sun comes up there, beyond the frame: the plan's sunset was at azimuth 38°, a
    // summer sunrise 120° round from it). So the far bank and its roofs are against the light: cool
    // and soft, the mist on the water pale rose-gold, the near things warm-lit from the bright sky.
    const TX = 26.9, TY = 7.5, TZ = 112;            // town = ours + (TX, TY, TZ)
    const DW = {
        water: -7.5, revFoot: 20 + TX, revTop: 22.6 + TX, revY: 3.2 - TY, crest0: 26 + TX, crest1: 29.5 + TX, foot: 36 + TX, road: 41 + TX, ground: 0.8 - TY, town: 47 + TX,
        rail: { x: 0.65, ys: [0.55, 1.0], step: 2 },
        truss: { zn: 150 - 2.7 - TZ, zf: 150 + 2.7 - TZ, x0: -23 + TX, x1: 23 + TX, pier: TX, yb: 12 - TY - 0.9, yt: 19 - TY, panel: 4.6 },
    };
    const DP = {   // dawn's paints (the town's family, the 90s values)
        path: pc('#b9a596'), pathWet: pc('#8f8186'), grit: pc('#d8c8b6'), grass: pc('#86a08a'), grassDark: pc('#566f6c'), grassLit: pc('#d6cfa0'),
        rail: pc('#e6dcd6'), railRust: pc('#a5715e'), concrete: pc('#cbbdbd'), water: pc('#5d6d84'), mist: pc('#f7e2d4'),
        steel: pc('#c0646c'), steelDark: pc('#7d4a55'), deck: pc('#4f4652'), roofs: ['#6f7c93', '#7d6c74', '#6c8288', '#5a667c', '#866f72'].map(pc), walls: ['#d9c4bc', '#cfc6bb', '#c6c9c6', '#d8c2c0'].map(pc),
        hill: pc('#93a0b8'), hillFar: pc('#b4b4c2'), lit: pc('#ffd59a'), ink: pc('#4a4452'),
    };
    // the sky's paint at a point of the frame: pale gold low on the right (the sunrise beyond the
    // frame's right edge), peach, rose, a warm pale grey and a greyed blue overhead (no lilac)
    const DAWN_STOPS = [[0, '#fae2b4'], [0.035, '#f6d1ac'], [0.09, '#eebba9'], [0.17, '#dcb0aa'], [0.28, '#cdb7b0'], [0.42, '#b5b7c0'], [0.62, '#93a3ba'], [1, '#7489a8']];
    const dawnSky = (u, v) => {
        const e = (CY - v) / F, a = (u - CX) / F, near = Math.exp(-(((a - 1.6) / 1.1) ** 2));
        const c = ramp(DAWN_STOPS, clamp(e / (0.62 - 0.22 * near)));
        return mix(c, pc('#fff0c8'), 0.55 * near * Math.exp(-Math.max(0, e) / 0.05));
    };
    WD.dawn = {
        light: lightMaker({ tint: [1.0, 0.95, 0.9], v0: 0.86, vk: 0.12, warm: '#ffd9a6', warmK: 0.14, shade: '#6f6c7a', shadeK: 0.2, hazeMax: 0.62, hazeD: 160, haze: (p, d) => mix(pc('#e6c9bc'), pc('#f2d6b4'), clamp((p[2] - 4) / -80 + 0.3)) }),
        sun: { dir: [0.37, 0.05, -0.93], col: pc('#ffd9a6'), shadow: null },
        marks: { riku: [LINE.x, 4.1] },
        sky(g, env) {
            skyBed(g, dawnSky, 'dawn');
            // a waning moon, pale, high on the left (it is in the west at dawn)
            const mx = 260, my = 150, mr = 17;
            P.path(g, P.oval(mx, my, mr, mr, 24)); g.fillStyle = css(pc('#f6eadf'), 0.85); g.fill();
            g.save(); P.path(g, P.oval(mx, my, mr, mr, 24)); g.clip();
            P.path(g, P.oval(mx - mr * 0.75, my - 2, mr * 1.05, mr * 1.1, 24)); g.fillStyle = css(dawnSky(mx - mr, my), 0.92); g.fill();
            for (const [dx, dy, rr] of [[4, -5, 3], [8, 4, 2.4], [2, 7, 1.8]]) P.dab(g, mx + dx, my + dy, rr * 2, rr * 1.6, 0, pc('#d9cfcf'), { alpha: 0.5 });
            g.restore();
            const clear = (x, y) => x > 930 && y < 350;
            // high: strands of cirrus, the first things the sun reaches: gold on their lower edges
            const rc = P.rng('jd/ci');
            for (let k = 0; k < 14; k++) { const x = 40 + rc() * 820, y = 60 + rc() * 150, l = 120 + rc() * 260; if (clear(x + l / 2, y)) continue; const pts = [[x - l / 2, y + 6], [x, y - 4 + rc() * 8], [x + l / 2, y - 10 + rc() * 6]]; P.stroke(g, pts, 3 + rc() * 4, pc('#c9b8c0'), { t0: 0.05, t1: 0.05, alpha: 0.6, seed: 'jdc' + k }); P.stroke(g, pts.map((p) => [p[0] + 6, p[1] + 2.5]), 1.2 + rc() * 1.6, pc('#ffd7a8'), { t0: 0.05, t1: 0.05, alpha: 0.8, seed: 'jdcl' + k }); }
            // middle: a field of altocumulus in rows over the left and the middle, its cloudlets' tops
            // in the grey-violet of the night going, their undersides rose, gold towards the sunrise
            const Ld = (() => { const l = [0.42, 0.88, 0.18], n = Math.hypot(...l); return l.map((x) => x / n); })();
            const dc = (k) => ({ deep: mix(pc('#8a8098'), pc('#9a8494'), k), sh: mix(pc('#a596aa'), pc('#b49ca4'), k), mid: mix(pc('#c8a4aa'), pc('#dcae9e'), k), lit: mix(pc('#f0bca2'), pc('#ffd6a2'), k), hi: pc('#fff0cc'), rim: 0.3, sky: dawnSky(500, 300) });
            skyLayer(g, { seed: 'jd/ac', y0: 170, y1: 380, size: 46, density: 0.95, clear, L: Ld, k: env.k, patches: [[330, 225, 300, 52, -0.07], [640, 292, 260, 40, 0.04], [110, 320, 190, 44, 0.02], [770, 352, 170, 26, 0], [480, 350, 150, 22, 0]], c: (pt) => dc(clamp((pt[0] - 60) / 900) * 0.8) });
            // low: banks of stratocumulus over the far bank, long and flattened by the distance, their
            // rolls' undersides lit gold by the sun still below the horizon on the right
            skyLayer(g, { seed: 'jd/sc', y0: 380, y1: 492, size: 80, flat: 0.55, step: 0.5, density: 1, clear, L: Ld, k: env.k, patches: [[200, 446, 290, 26, 0.01], [560, 424, 330, 24, -0.02], [900, 470, 260, 18, 0], [380, 398, 200, 16, 0], [1180, 486, 240, 12, 0]], c: (pt) => dc(clamp((pt[0] - 60) / 1000)) });
            // and the bars of stratus lying lowest, along the horizon
            const tb = (k) => ({ sh: mix(pc('#a49aa8'), pc('#b6a4a6'), k), mid: mix(pc('#cdaaa8'), pc('#dfb2a6'), k), lit: mix(pc('#f6caa6'), pc('#ffe2b0'), k), hi: pc('#fff1cc') });
            for (const [x, y, w, th, k, s] of [[640, 500, 460, 8, 0.6, 's1'], [1010, 512, 380, 6, 0.95, 's2'], [260, 506, 420, 7, 0.3, 's3']]) { g.save(); g.translate(x, y); cbar(g, w, th, { seed: 'jd/' + s, c: tb(k) }); g.restore(); }
            P.gouache(g, 1);
        },
        ground: (E, z0, z1) => dawnGround(E, z0, z1),
        items: (E) => dawnItems(E),
        live: (rig, zc, t) => dawnLive(zc, t),
        fore: (E) => dawnFore(E),
    };
    // the crest path (y 0, x −3.2 … 0.95): packed earth and grit, two worn tracks, last night's
    // puddles giving back the gold, the grass creeping in from the river's edge, a fallen leaf
    function dawnGround(E, z0, z1) {
        const { g } = E, r = P.rng('jdg' + z0), pm = [0.2, 0, (z0 + z1) / 2];
        const q = E.flatY(0, -3.2, 0.95, z0, z1);
        area(g, rect(q, 0, 1, 0, 1), E.L(DP.path, pm, 0.3), { seed: 'jdg/a' + z0, drift: 0.04, dir: 0, wob: 0.3 });
        // the worn tracks: paler and smoother where feet and wheels go
        for (const [x, w] of [[-1.55, 0.5], [-0.35, 0.45]]) { const qq = E.flatY(0, x - w / 2, x + w / 2, z0, z1); area(g, rect(qq, 0, 1, 0, 1), E.L(mix(DP.path, DP.grit, 0.55), pm, 0.5), { seed: 'jdg/t' + x + z0, drift: 0.03, wob: 1.2, streak: 0.6 }); for (let k = 0; k < (z1 - z0) * 6; k++) { const xx = x + (r() - 0.5) * w, za = lerp(z0, z1, r()); E.stroke3([[xx, 0.002, za], [xx + (r() - 0.5) * 0.03, 0.002, za + 0.4 + r() * 0.8]], 1.2, E.L(tone(DP.path, -0.1), pm, 0.2), { alpha: 0.35, t0: 0.4, t1: 0.4 }); } }
        // grit, pebbles, the odd stone with its shade side
        for (let k = 0; k < (z1 - z0) * 70; k++) {
            const p = [lerp(-3.2, 0.9, r()), 0, lerp(z0, z1, r())], s = E.sc(p), big = r() < 0.12;
            const w = (big ? 0.04 + r() * 0.05 : 0.008 + r() * 0.018);
            E.dab3(p, w, w * 0.45, 0, E.L(r() < 0.5 ? DP.grit : tone(DP.path, -0.12, 0.05), p, 0.3), { alpha: 0.85, seed: k });
            if (big && s * w > 6) { const q2 = E.c.pt(p); P.dab(g, q2[0] + s * w * 0.15, q2[1] + s * w * 0.12, s * w * 0.7, s * w * 0.22, 0, E.L(DP.pathWet, p, -0.8), { alpha: 0.6, seed: k + 3 }); }
        }
        // puddles from the night's shower, each with the sky's gold in it and a rim of wet earth
        for (let zz = Math.floor(z0 / 3) * 3; zz < z1; zz += 3) {
            const rr = P.rng('jdp' + zz);
            if (rr() < 0.45) continue;
            const x = -2.4 + rr() * 2.6, z = zz + rr() * 2.5, a = 0.25 + rr() * 0.35, b = 0.12 + rr() * 0.14, ring = [];
            for (let i = 0; i < 16; i++) { const t = (i / 16) * Math.PI * 2, k = 0.8 + 0.35 * P.n1(P.seedOf('pd' + zz), i * 0.7); ring.push([x + Math.sin(t) * b * k, 0.002, z + Math.cos(t) * a * k]); }
            E.fill(ring.map((p) => [x + (p[0] - x) * 1.25, 0.001, z + (p[2] - z) * 1.2]), E.L(DP.pathWet, [x, 0, z], 0), 0.6);
            const pts = E.c.poly(ring), bb = P.bbox(pts);
            if (pts.length < 3) continue;
            g.save(); P.path(g, pts); g.clip();
            // the puddle gives back the sky above the far bank (rows near it: the bright band low on the right)
            P.veil(g, [[bb.x, bb.y], [bb.x + bb.w, bb.y], [bb.x + bb.w, bb.y + bb.h], [bb.x, bb.y + bb.h]], [0, bb.y], [0, bb.y + bb.h], mix(pc('#f6cfae'), pc('#b9b4bc'), 0.2), 1, 0.9, { mid: 0.95 });
            P.veil(g, [[bb.x, bb.y], [bb.x + bb.w, bb.y], [bb.x + bb.w, bb.y + bb.h], [bb.x, bb.y + bb.h]], [bb.x, 0], [bb.x + bb.w, 0], pc('#fbe3b6'), 0, 0.6);
            for (let k = 0; k < 3; k++) { const y = bb.y + bb.h * (0.25 + k * 0.25); rule(g, [bb.x + bb.w * 0.15, y], [bb.x + bb.w * (0.6 + rr() * 0.3), y], pc('#fff3d6'), Math.max(0.8, bb.h * 0.06), { alpha: 0.55, dry: 0.3 }); }
            g.restore();
            P.path(g, pts); g.lineWidth = Math.max(0.8, E.sc([x, 0, z]) * 0.012); g.strokeStyle = css(E.L(tone(DP.pathWet, -0.15), [x, 0, z], -0.5), 0.7); g.stroke();
        }
        // the grass creeping onto the path from the river's edge, flat clumps and runners
        for (let k = 0; k < (z1 - z0) * 10; k++) { const p = [0.55 + r() * 0.4, 0.002, lerp(z0, z1, r())]; E.dab3(p, 0.15 + r() * 0.3, 0.05 + r() * 0.05, 0, E.L(r() < 0.5 ? DP.grass : DP.grassDark, p, 0.1), { alpha: 0.8, seed: k + 300 }); }
        for (let k = 0; k < (z1 - z0) * 4; k++) { const p = [-3.1 + r() * 0.6, 0.002, lerp(z0, z1, r())]; E.dab3(p, 0.2 + r() * 0.3, 0.06, 0, E.L(DP.grassDark, p, 0), { alpha: 0.75, seed: k + 500 }); }
        // a fallen cherry leaf or two
        for (let k = 0; k < (z1 - z0) * 0.6; k++) { const p = [-2.5 + r() * 3, 0.003, lerp(z0, z1, r())]; E.dab3(p, 0.05, 0.025, r() * 3, E.L(pc(r() < 0.5 ? '#c98a5e' : '#b6a05e'), p, 0.4), { seed: k + 700 }); }
    }
    function dawnItems(E) {
        const { g, c } = E;
        // ---- the hills inland, across the river: two ranges in the haze, a mast with its red light on the nearer
        E.put('d/hills', [2600, 60, 4], () => {
            for (const [d, top, col, seed, amp] of [[5200, 70, mix(DP.hillFar, pc('#e9cfc0'), 0.25), 'hf', 0.7], [2700, 40, DP.hill, 'hn', 1]]) {
                const pts = [], r = P.rng('jdh' + seed);
                for (let u = -260; u <= W + 260; u += 12) { const z = 4 - ((u - CX) * d) / F, y = top * (0.55 + 0.45 * (0.6 * P.n1(P.seedOf(seed), z / 900) + 0.3 * P.n1(P.seedOf(seed) + 3, z / 260) + 0.1 * P.n1(P.seedOf(seed) + 5, z / 60))) * amp - TY; pts.push(c.pt([d, y, z])); }
                pts.push(c.pt([d, -40, 4 - ((W + 260 - CX) * d) / F]), c.pt([d, -40, 4 - ((-260 - CX) * d) / F]));
                area(g, pts, E.L(col, [d, 0, 4], -0.6), { seed: 'jdh/' + seed, drift: 0.02, streak: 0.4, wob: 0.3 });
                // the ridge's trees against the light: a fringe of dabs on its top line
                for (let i = 0; i < pts.length - 2; i += 1) { const p = pts[i]; if (r() < 0.5) P.dab(g, p[0], p[1] + 1, 3 + r() * 4, 2 + r() * 2, 0, E.L(tone(col, -0.06), [d, 0, 4], -0.7), { alpha: 0.8, seed: i }); }
                // the light coming over it from the right: its right flanks paler
                if (seed === 'hn') P.veil(g, pts, [CX, 0], [W + 200, 0], pc('#f4d2b4'), 0, 0.35);
            }
            // the mast on the nearer range (its red light is live)
            const mb = c.pt([2700, 38, 4 - (420 * 2700) / F]), mt = c.pt([2700, 96, 4 - (420 * 2700) / F]);
            rule(g, mb, mt, E.L(pc('#6c6878'), [2700, 0, 4], -0.6), 1.2, { dry: 0 });
            for (let k = 1; k < 5; k++) { const y = lerp(mb[1], mt[1], k / 5); rule(g, [mb[0] - 2.5 + k * 0.4, y], [mb[0] + 2.5 - k * 0.4, y], E.L(pc('#6c6878'), [2700, 0, 4], -0.6), 0.7, { dry: 0 }); }
        }, [[2500, -60, -4000], [2800, 120, 4000]], { at: 4 });
        // ---- the town on the right bank: roofs and blocks behind the far crest, the foot road's poles
        dawnTown(E);
        // ---- the viaduct going away over the roofs from the truss's far end, its masts
        E.put('d/viaduct', [120, 4, DW.truss.zn], () => dawnViaduct(E), [[DW.truss.x1, -8, DW.truss.zn - 0.2], [700, 12, DW.truss.zf]], { at: 4, mv: { zw: DW.truss.zn } });
        // ---- the far bank: its crest with a rail and lamps, the grass slope, the revetment
        for (let z = -60; z < 70; z += 26) E.put('d/bank' + z, [DW.revTop, -4, z + 13], () => dawnBank(E, z, z + 26), [[DW.revFoot, -8, z], [DW.crest1 + 1, 2, z + 26]], { at: clamp(z + 13, SPAN[0], SPAN[1]) });
        // ---- the bridge: the far truss, the deck, the near truss (faces square to his way), the pier
        const T = DW.truss;
        E.put('d/truss-far', [T.x0 + 10, 7, T.zf], () => truss(E, T.zf, true), [[T.x0, T.yb - 1.5, T.zf - 0.1], [T.x1, T.yt + 1, T.zf + 0.1]], { at: 4, mv: { zw: T.zf } });
        E.put('d/deck', [T.x0 + 10, 4, 150 - TZ], () => deckUnder(E), [[T.x0, T.yb - 1.6, T.zn], [T.x1, T.yb + 1, T.zf]], { at: 4, mv: { plane: [0, 1, T.yb - 0.6] } });
        E.put('d/pier', [T.pier - 2.2, -2, 150 - TZ], () => bridgePier(E), [[T.pier - 2.4, DW.water - 0.5, T.zn - 1.4], [T.pier + 2.4, T.yb + 0.5, T.zf + 1.4]], { at: 9 });
        E.put('d/truss-near', [T.x0 + 10, 7, T.zn], () => truss(E, T.zn, false), [[T.x0, T.yb - 1.5, T.zn - 0.1], [T.x1, T.yt + 1, T.zn + 0.1]], { at: 4, mv: { zw: T.zn } });
        // ---- the water (the sky in it; the far bank's reflection is the bank's: its piece sorts behind the bank's)
        E.put('d/water', [60, DW.water, 4], () => dawnWater(E), [[25.7, DW.water, -60], [DW.revFoot, DW.water + 0.1, 70]], { at: 4, mv: { plane: [0, 1, DW.water] } });
        // ---- our side: the river's rail with its webs, the grass at the path's edge
        for (let z = SPAN[0] - 6; z < SPAN[1] + 8; z += 4) {
            E.put('d/edge' + z, [0.75, 0.2, z + 2], () => tufts(E, 0.8, 0.18, z, z + 4, 0, 0.2, [DP.grassDark, DP.grass, DP.grassLit], { seed: 'jde' + z, n: 80, dew: true, lean: -0.1, flowers: 1.5, flowerCol: '#f4e8cf', seedHeads: '#d8c28e' }), [[0.5, 0, z], [1.05, 0.7, z + 4]]);
            E.put('d/rail' + z, [DW.rail.x, 0.6, z + 2], () => dawnRail(E, z, z + 4), [[DW.rail.x - 0.1, 0, z - 0.1], [DW.rail.x + 0.1, 1.15, z + 4.1]]);
        }
    }
    // The right bank's town under its levee, as it is seen from across the river at dawn: the roofs
    // over the far crest at their own depths (a band of the plan every 7 m, each band a piece), every
    // house its own: gables along the street and gable ends to us, hipped roofs, lean-to sheds in tin,
    // flat-roofed blocks of three to six storeys with their tanks and washing (more of them farther
    // in), trees between; a temple's big roof in its grove, the public bath's chimney, the fire
    // watchtower with its bell (all left of the middle: the sky's corner stays clear); the foot road's
    // poles and wires in front. Against the light: the fronts in the cool shade, an end wall or a hip
    // that looks to the sunrise (screen-right) warm, one that looks away darker, the ridges and barge
    // boards catching the sky; a window lit here and there by someone up early. (Traits taken from
    // photographs of riverside towns in Japan at dawn: the skyline broken by the blocks and the trees,
    // the gable ends' dark triangles, the tin sheds' ribs, the bath house chimneys, the watchtowers.)
    // the town's ground rising gently inland to the hills' foot (so its roofs lie in layers, the far ones higher)
    const townG = (x) => DW.ground + Math.max(0, x - (DW.town + 14)) * 0.085;
    function dawnTown(E) {
        const r0 = P.rng('jdtown2'), via = 150 - TZ;
        const SPEC = [{ kind: 'temple', x: DW.town + 23, z: 46, w: 22 }, { kind: 'chimney', x: DW.town + 31, z: 68, w: 3 }, { kind: 'tower', x: DW.town + 16, z: 20, w: 4 }];
        const bands = [];
        for (let x = DW.town + 2; x < DW.town + 96; x += 7) bands.push({ x0: x, list: [] });
        for (const [bi, band] of bands.entries()) {
            const farK = bi / (bands.length - 1);
            for (let z = -160 + r0() * 10; z < 170; ) {
                const x = band.x0 + 0.3 + r0() * 6, u = r0(), seed = bi * 1000 + Math.round(z * 10);
                let b;
                if (u < 0.13) b = { kind: 'tree', w: 3 + r0() * 3, h: 4 + r0() * 7, rr: 1.8 + r0() * 2.6, pine: r0() < 0.3 };
                else if (u < 0.2 + 0.12 * farK) { const fl = 3 + Math.floor(r0() * (1 + 2.5 * farK)); b = { kind: 'flat', w: 8 + r0() * 6, d: 8 + r0() * 3, h: fl * 2.9 + 0.4, tank: r0() < 0.7, wash: r0() < 0.5, stair: fl > 3 && r0() < 0.3, wall2: r0() }; }
                else {
                    const v = r0(), kind = v < 0.36 ? 'gable' : v < 0.64 ? 'end' : v < 0.86 ? 'hip' : 'shed';
                    const w = kind === 'end' ? 5 + r0() * 2.5 : kind === 'shed' ? 5 + r0() * 4 : 7 + r0() * 4;
                    b = { kind, w, d: kind === 'end' ? 8 + r0() * 3 : 6 + r0() * 2.5, h: kind === 'shed' ? 3.2 : (r0() < 0.7 ? 2 : r0() < 0.6 ? 1 : 3) * 2.9 + 0.3, rise: kind === 'end' ? w * (0.32 + r0() * 0.08) : kind === 'shed' ? 0.9 : 1.3 + r0() * 0.8, solar: r0() < 0.25, aerial: r0() < 0.5 };
                }
                b.x = x; b.z = z; b.y0 = townG(x); b.seed = seed; b.lit = r0() < 0.1;
                b.roof = b.kind === 'shed' ? [pc('#9a5a52'), pc('#5f7f6c'), pc('#8a8a92')][Math.floor(r0() * 3)] : DP.roofs[Math.floor(r0() * DP.roofs.length)];
                b.wall = DP.walls[Math.floor(r0() * DP.walls.length)];
                const zm = z + b.w / 2, clash = Math.abs(zm - via) < 7 + b.w / 2 || SPEC.some((s) => Math.abs(s.x - x) < 9 && Math.abs(s.z - zm) < s.w / 2 + b.w / 2 + 3);
                if (!clash) band.list.push(b);
                z += b.w + 0.5 + (r0() < 0.14 ? 4 + r0() * 7 : r0() * 2.2);
            }
        }
        const bandOf = (x) => bands.find((B) => x >= B.x0 && x < B.x0 + 7);
        for (const s of SPEC) bandOf(s.x)?.list.push({ ...s, y0: townG(s.x), seed: s.kind });
        // the temple's grove: big camphor crowns either side of its roof, one behind it
        const T0 = SPEC[0];
        for (const [dx, dz, h, rr] of [[1, -15, 10, 4.2], [2.5, 13.5, 11, 4.6], [6, -2, 13, 5.5], [0.5, 17, 8, 3.4]]) bandOf(T0.x + dx)?.list.push({ kind: 'tree', x: T0.x + dx, z: T0.z + dz, y0: townG(T0.x + dx), w: 0, h, rr, seed: 'grove' + dz });
        for (const band of bands) {
            if (!band.list.length) continue;
            band.list.sort((a, b) => b.x - a.x);
            E.put('d/town' + band.x0.toFixed(0), [band.x0 + 3.5, 0, 4], () => { townGround(E, band.x0); for (const b of band.list) dawnBuilding(E, b); }, [[band.x0 - 1, DW.ground - 1, -170], [band.x0 + 26, 30, 180]], { at: 4 });
        }
        // the foot road's poles (x_town 40.2) and their wires sagging between them, over the crest
        E.put('d/poles', [40.2 + TX, 3, 4], () => {
            const xp = 40.2 + TX, col = E.L(pc('#6d6878'), [xp, 0, 4], -0.6), top = DW.ground + 10;
            const zs = []; for (let z = -96; z < 120; z += 32) zs.push(z);
            for (const z of zs) {
                line3(E, [xp, DW.ground + 4, z], [xp, top, z], col, wdt(E, [xp, 5, z], 0.3, 0.8, 3), { taper: false });
                line3(E, [xp, top - 0.4, z - 0.9], [xp, top - 0.4, z + 0.9], col, wdt(E, [xp, 5, z], 0.12, 0.6, 2), { taper: false });
                for (const dz of [-0.7, 0, 0.7]) E.dab3([xp, top - 0.25, z + dz], 0.12, 0.16, 0, mix(col, pc('#f0e6e0'), 0.3), { seed: z + dz });
                // the transformer on every other pole
                if (Math.round(z / 32) % 2 === 0) { const tq = E.c.pt([xp, top - 2.2, z + 0.4]), s = E.sc([xp, 5, z]); P.dab(E.g, tq[0], tq[1], s * 0.6, s * 0.9, 0, col, { seed: 'tr' + z }); }
            }
            for (let i = 0; i < zs.length - 1; i++) for (const [dz, dy] of [[-0.7, -0.4], [0.7, -0.4], [0, -1.6]]) {
                const a = [xp, top + dy, zs[i] + dz], b = [xp, top + dy, zs[i + 1] + dz], pts = [];
                for (let k = 0; k <= 12; k++) { const u = k / 12; pts.push([xp, lerp(a[1], b[1], u) - 0.6 * 4 * u * (1 - u), lerp(a[2], b[2], u)]); }
                E.stroke3(pts, 0.9, mix(col, pc('#8c8590'), 0.3), { t0: 1, t1: 1, alpha: 0.75 });
            }
        }, [[39 + TX, DW.ground, -100], [41.4 + TX, DW.ground + 11, 124]], { at: 4 });
    }
    // a band's ground (seen where the nearer roofs part): the slope up to the next band, gardens and hedges, a lane's wall
    function townGround(E, x0) {
        const { g, c } = E, r = P.rng('jdtg' + x0), g0 = townG(x0), g1 = townG(x0 + 7), pm = [x0, g0, 4], col = E.L(pc('#6d7476'), pm, -0.6), dk = E.L(pc('#556660'), pm, -0.7);
        E.fill([[x0, g0, 180], [x0 + 7, g1, 180], [x0 + 7, g1, -170], [x0, g0, -170]], col);
        for (let z = -170; z < 180; z += 2.5 + r() * 4) { const p = [x0 + 0.5 + r() * 5, g0 + 0.4, z]; E.dab3(p, 1.2 + r() * 2.5, 0.6 + r() * 0.6, 0, r() < 0.6 ? dk : tone(col, 0.05), { alpha: 0.9, seed: 'tg' + z }); }
        line3(E, [x0 + 0.2, g0 + 1.4, 180], [x0 + 0.2, g0 + 1.4, -170], tone(col, 0.1), Math.max(0.6, E.sc(pm) * 0.1), { alpha: 0.6 });
    }
    function dawnBuilding(E, b) {
        if (b.kind === 'tree') return dawnTree(E, b);
        if (b.kind === 'temple') return dawnTemple(E, b);
        if (b.kind === 'chimney') return dawnChimney(E, b);
        if (b.kind === 'tower') return dawnTower(E, b);
        return dawnHouse(E, b);
    }
    function dawnHouse(E, b) {
        const { g, c } = E, x = b.x, y0 = b.y0, y1 = y0 + b.h, z0 = b.z, z1 = b.z + b.w, d = b.d, xb = x + d, zm = (z0 + z1) / 2, pm = [x, y1, zm], s = E.sc(pm), r = P.rng('jdhs' + b.seed);
        // (against the light: the front in the cool shade; an end that looks to the sunrise (−z, screen-right) warm, one that looks away darker)
        const wall = b.kind === 'flat' ? mix(b.wall, [pc('#c9cfd6'), pc('#d8c9b4'), pc('#cbb4b4')][Math.floor(b.wall2 * 3)], 0.6) : b.wall;
        const wallF = E.L(mix(wall, pc('#524c66'), b.kind === 'flat' ? 0.58 : 0.72), pm, -0.75), wallR = E.L(mix(wall, pc('#e8b49c'), 0.3), pm, 0.25), wallL = E.L(mix(wall, pc('#4a4460'), 0.75), pm, -0.9);
        const roofF = E.L(mix(b.roof, pc('#c4b4c0'), 0.26), pm, 0.05), roofR = E.L(mix(b.roof, pc('#eab49a'), 0.42), pm, 0.5), roofL = E.L(tone(b.roof, -0.06), pm, -0.7), rimC = E.L(mix(b.roof, pc('#ffdcb6'), 0.72), pm, 1), ink = E.L(DP.ink, pm, -0.5);
        const sideZ = c.eye[2] < z0 ? z0 : c.eye[2] > z1 ? z1 : null, sg = sideZ === z0 ? -1 : 1, sideC = sideZ === z0 ? wallR : wallL, ov = 0.45;
        E.fill([[x, y0, z1], [x, y1, z1], [x, y1, z0], [x, y0, z0]], wallF);
        // the eaves' shadow along the top of the wall
        if (b.kind !== 'flat') E.fill([[x - 0.01, y1 - 0.55, z1], [x - 0.01, y1, z1], [x - 0.01, y1, z0], [x - 0.01, y1 - 0.55, z0]], tone(wallF, -0.12), 0.85);
        if (sideZ !== null) E.fill([[x, y0, sideZ], [x, y1, sideZ], [xb, y1, sideZ], [xb, y0, sideZ]], sideC);
        const yr = y1 + (b.rise ?? 0);
        if (b.kind === 'flat') {
            // the floors' slabs, the balconies' rails, the windows (one lit: someone up early), the parapet
            for (let f = 1; f * 2.9 < b.h; f++) line3(E, [x - 0.02, y0 + f * 2.9, z1], [x - 0.02, y0 + f * 2.9, z0], tone(wallF, 0.08), Math.max(0.8, s * 0.12));
            for (let f = 0; f * 2.9 < b.h - 1; f++) {
                for (let z = z0 + 0.8; z < z1 - 1.2; z += 2.2) {
                    const wy = y0 + f * 2.9 + 0.9, lit = b.lit && f === 1 && Math.abs(z - z0 - 3) < 1.2;
                    E.fill([[x - 0.02, wy, z + 1.3], [x - 0.02, wy + 1.2, z + 1.3], [x - 0.02, wy + 1.2, z], [x - 0.02, wy, z]], lit ? DP.lit : E.L(pc('#7d8aa4'), pm, -0.4));
                    if (lit) P.glow(g, ...c.pt([x, wy + 0.6, z + 0.65]), s * 1.4, s * 1.1, DP.lit, 0.3, 'source-over');
                }
                if (f > 0) line3(E, [x - 0.6, y0 + f * 2.9 + 1.0, z1 - 0.2], [x - 0.6, y0 + f * 2.9 + 1.0, z0 + 0.2], tone(wallF, -0.12), Math.max(0.7, s * 0.06), { alpha: 0.8 });
                if (b.wash && f === 2) { const wz = z0 + 2 + r() * (b.w - 5); E.fill([[x - 0.62, y0 + f * 2.9 + 1.0, wz + 1.6], [x - 0.62, y0 + f * 2.9 + 0.2, wz + 1.5], [x - 0.62, y0 + f * 2.9 + 0.25, wz], [x - 0.62, y0 + f * 2.9 + 1.0, wz]], E.L(pc(r() < 0.5 ? '#eee6e0' : '#c99a9a'), pm, 0.1)); }
            }
            E.fill([[x - 0.05, y1, z1 + 0.1], [x - 0.05, y1 + 0.5, z1 + 0.1], [x - 0.05, y1 + 0.5, z0 - 0.1], [x - 0.05, y1, z0 - 0.1]], tone(wallF, 0.06));
            line3(E, [x - 0.06, y1 + 0.5, z1 + 0.1], [x - 0.06, y1 + 0.5, z0 - 0.1], rimC, Math.max(0.7, s * 0.06), { alpha: 0.7 });
            if (sideZ !== null) { for (let k = 0; k < 3; k++) { const xx = x + d * (0.2 + 0.3 * k); line3(E, [xx, y1, sideZ], [xx, y1 - 1.5 - r() * 4, sideZ], tone(sideC, -0.08), Math.max(0.7, s * 0.1), { alpha: 0.4, dry: 0.5 }); } }
            // the stair tower at one end, standing over the roof, its slit windows
            if (b.stair) {
                const sz0 = z0 - 2.4, sy1 = y1 + 2.6;
                E.fill([[x + 1, y0, z0], [x + 1, sy1, z0], [x + 1, sy1, sz0], [x + 1, y0, sz0]], tone(wallF, 0.04));
                E.fill([[x + 1, sy1, z0 + 0.1], [x + 1, sy1 + 0.35, z0 + 0.1], [x + 1, sy1 + 0.35, sz0 - 0.1], [x + 1, sy1, sz0 - 0.1]], tone(wallF, -0.06));
                line3(E, [x + 0.98, sy1 + 0.35, z0 + 0.1], [x + 0.98, sy1 + 0.35, sz0 - 0.1], rimC, Math.max(0.7, s * 0.06), { alpha: 0.7 });
                for (let yy = y0 + 1.6; yy < sy1 - 1; yy += 1.45) E.fill([[x + 0.98, yy, z0 - 0.9], [x + 0.98, yy + 0.7, z0 - 0.9], [x + 0.98, yy + 0.7, z0 - 1.4], [x + 0.98, yy, z0 - 1.4]], E.L(pc('#6f7c96'), pm, -0.5));
                if (c.eye[2] < sz0) E.fill([[x + 1, y0, sz0], [x + 1, sy1, sz0], [x + 3.4, sy1, sz0], [x + 3.4, y0, sz0]], wallR);
            }
            if (b.tank) {
                const tz = z0 + b.w * (0.3 + r() * 0.4), tb = [x + 2, y1 + 0.5, tz];
                for (const dz of [-0.6, 0.6]) line3(E, [x + 2, y1 + 0.5, tz + dz], [x + 2, y1 + 1.6, tz + dz], ink, Math.max(0.7, s * 0.06));
                const tp = c.pt([x + 2, y1 + 2.8, tz]), tq = c.pt([x + 2, y1 + 1.6, tz]), tw = s * 0.9;
                P.area(g, [[tp[0] - tw, tp[1]], [tp[0] + tw, tp[1]], [tq[0] + tw, tq[1]], [tq[0] - tw, tq[1]]], E.L(pc('#c9c1c2'), tb, -0.3), { flat: true, wob: 0.3 });
                poly(g, [[tp[0] + tw * 0.4, tp[1]], [tp[0] + tw, tp[1]], [tq[0] + tw, tq[1]], [tq[0] + tw * 0.4, tq[1]]], E.L(pc('#f2d2b8'), tb, 0.6), 0.6);
                P.path(g, P.oval(tp[0], tp[1], tw, tw * 0.22, 12)); g.fillStyle = css(E.L(pc('#e6dcd6'), tb, 0.5)); g.fill();
            }
            return;
        }
        if (b.kind === 'gable') {
            // the ridge along the street: its slope to us; the gable on the end we see
            if (sideZ !== null) E.fill([[x, y1, sideZ], [x + d / 2, yr, sideZ], [xb, y1, sideZ]], sideC);
            E.fill([[x - ov, y1 - 0.2, z1 + ov], [x + d / 2, yr, z1 + ov], [x + d / 2, yr, z0 - ov], [x - ov, y1 - 0.2, z0 - ov]], roofF);
            if (s > 4) for (let k = 1; k < 5; k++) { const u = k / 5; line3(E, [lerp(x - ov, x + d / 2, u), lerp(y1 - 0.2, yr, u), z1 + ov], [lerp(x - ov, x + d / 2, u), lerp(y1 - 0.2, yr, u), z0 - ov], tone(roofF, -0.08), 0.8, { alpha: 0.7 }); }
            line3(E, [x + d / 2, yr + 0.04, z1 + ov], [x + d / 2, yr + 0.04, z0 - ov], rimC, Math.max(1, s * 0.12), { alpha: 0.9 });
            if (sideZ !== null) E.stroke3([[x - ov, y1 - 0.2, sideZ + sg * ov], [x + d / 2, yr + 0.05, sideZ + sg * ov], [xb + ov, y1 - 0.2, sideZ + sg * ov]], Math.max(0.8, s * 0.1), sideZ === z0 ? rimC : tone(roofL, -0.1), { t0: 1, t1: 1 });
        } else if (b.kind === 'end') {
            // the ridge running back from us: the slope that looks our way along it, the gable to us with its barge boards
            if (sideZ !== null) E.fill([[x - ov, y1 - 0.2, sideZ + sg * ov], [x - ov, yr, zm], [xb + ov, yr, zm], [xb + ov, y1 - 0.2, sideZ + sg * ov]], sideZ === z0 ? roofR : roofL);
            E.fill([[x, y1, z1], [x, yr, zm], [x, y1, z0]], tone(wallF, 0.03));
            E.stroke3([[x - ov, y1 - 0.25, z1 + ov], [x - ov, yr + 0.1, zm]], Math.max(0.9, s * 0.13), tone(roofL, -0.1), { t0: 1, t1: 1 });
            E.stroke3([[x - ov, yr + 0.1, zm], [x - ov, y1 - 0.25, z0 - ov]], Math.max(0.9, s * 0.13), rimC, { t0: 1, t1: 1 });
            const ap = c.pt([x - 0.05, yr - 0.5, zm]); P.path(g, [[ap[0], ap[1] - s * 0.25], [ap[0] + s * 0.3, ap[1] + s * 0.12], [ap[0] - s * 0.3, ap[1] + s * 0.12]]); g.fillStyle = css(tone(wallF, -0.15)); g.fill();
        } else if (b.kind === 'hip') {
            const hin = Math.min(b.w * 0.3, b.rise * 1.2), ze = sideZ === null ? null : sideZ + sg * ov, zr = sideZ === z0 ? z0 + hin : z1 - hin;
            E.fill([[x - ov, y1 - 0.2, z1 + ov], [x + d / 2, yr, z1 - hin], [x + d / 2, yr, z0 + hin], [x - ov, y1 - 0.2, z0 - ov]], roofF);
            if (ze !== null) E.fill([[x - ov, y1 - 0.2, ze], [x + d / 2, yr, zr], [xb + ov, y1 - 0.2, ze]], sideZ === z0 ? roofR : roofL);
            if (s > 4) for (let k = 1; k < 4; k++) { const u = k / 4; line3(E, [lerp(x - ov, x + d / 2, u), lerp(y1 - 0.2, yr, u), lerp(z1 + ov, z1 - hin, u)], [lerp(x - ov, x + d / 2, u), lerp(y1 - 0.2, yr, u), lerp(z0 - ov, z0 + hin, u)], tone(roofF, -0.08), 0.8, { alpha: 0.7 }); }
            line3(E, [x + d / 2, yr + 0.04, z1 - hin], [x + d / 2, yr + 0.04, z0 + hin], rimC, Math.max(1, s * 0.12), { alpha: 0.9 });
            line3(E, [x - ov, y1 - 0.2, z0 - ov], [x + d / 2, yr, z0 + hin], rimC, Math.max(0.8, s * 0.09), { alpha: 0.85 });
            line3(E, [x - ov, y1 - 0.2, z1 + ov], [x + d / 2, yr, z1 - hin], tone(roofL, -0.1), Math.max(0.8, s * 0.08), { alpha: 0.85 });
        } else {
            // a lean-to of corrugated tin rising to the back, its ribs, the rust coming through
            E.fill([[x - 0.3, y1, z1 + 0.3], [xb, yr, z1 + 0.3], [xb, yr, z0 - 0.3], [x - 0.3, y1, z0 - 0.3]], roofF);
            if (s > 5) for (let z = z0; z < z1; z += 0.35) line3(E, [x - 0.3, y1 + 0.01, z], [xb, yr + 0.01, z], tone(roofF, (Math.round(z / 0.35) % 2) * 0.06 - 0.04), 0.8, { alpha: 0.7 });
            for (let k = 0; k < 3; k++) { const z = lerp(z0, z1, r()); line3(E, [x - 0.28, y1 + 0.02, z], [x + d * 0.4, lerp(y1, yr, 0.4) + 0.02, z + 0.1], E.L(pc('#8a4a3a'), pm, -0.2), Math.max(0.7, s * 0.12), { alpha: 0.5, dry: 0.5 }); }
            line3(E, [x - 0.3, y1, z1 + 0.3], [x - 0.3, y1, z0 - 0.3], rimC, Math.max(0.7, s * 0.05), { alpha: 0.7 });
        }
        line3(E, [x - ov, y1 - 0.2, z1 + ov], [x - ov, y1 - 0.2, z0 - ov], tone(roofF, -0.2), Math.max(0.8, s * 0.08));
        // the upper floor's windows (one lit now and then), a solar water heater, an aerial
        if (b.h > 5) for (let z = z0 + 1; z < z1 - 1.4; z += 2.6 + r() * 1.2) { const lit = b.lit && r() < 0.5; E.fill([[x - 0.02, y1 - 1.7, z + 1.1], [x - 0.02, y1 - 0.6, z + 1.1], [x - 0.02, y1 - 0.6, z], [x - 0.02, y1 - 1.7, z]], lit ? DP.lit : E.L(pc('#6f7c96'), pm, -0.5)); if (lit) P.glow(g, ...c.pt([x, y1 - 1.15, z + 0.55]), s * 1.2, s * 0.9, DP.lit, 0.25, 'source-over'); }
        if (b.solar && (b.kind === 'gable' || b.kind === 'hip')) {
            const hz0 = z0 + 0.8 + r() * Math.max(0.1, b.w - 3.5), u0 = 0.25, u1 = 0.8, at = (u, z) => [lerp(x - ov, x + d / 2, u), lerp(y1 - 0.2, yr, u) + 0.05, z];
            E.fill([at(u0, hz0), at(u1, hz0), at(u1, hz0 + 2.2), at(u0, hz0 + 2.2)], E.L(pc('#3e4258'), pm, 0.1));
            for (let k = 1; k < 4; k++) line3(E, at(u0, hz0 + k * 0.55), at(u1, hz0 + k * 0.55), E.L(pc('#8a90a8'), pm, 0.3), 0.7);
            line3(E, at(u1 + 0.05, hz0), at(u1 + 0.05, hz0 + 2.2), E.L(pc('#d8d2d0'), pm, 0.2), Math.max(1, s * 0.25), { taper: false });
        }
        if (b.aerial && b.kind !== 'shed') { const az = z0 + 1 + r() * Math.max(0.1, b.w - 2), ab = [x + d / 2, yr, az]; line3(E, ab, [ab[0], yr + 1.6, az], ink, Math.max(0.6, s * 0.03)); for (const [h, l] of [[1.2, 0.9], [1.45, 0.7], [1.6, 0.5]]) line3(E, [ab[0], yr + h, az - l / 2], [ab[0], yr + h, az + l / 2], ink, Math.max(0.5, s * 0.025)); }
    }
    function dawnTree(E, b) {
        const { g, c } = E, r = P.rng('jdtr' + b.seed), p = [b.x, b.y0 + b.h, b.z], q = c.pt(p), s = E.sc(p), R = b.rr * s;
        const col = E.L(pc('#5f7368'), p, -0.6), dk = tone(col, -0.06), lit = E.L(pc('#c8b08a'), p, 0.5);
        if (b.pine) {
            // a garden pine: a leaning trunk, flat tufts in tiers, their tops catching the light
            const tb = c.pt([b.x, b.y0, b.z]); rule(g, tb, [q[0] - R * 0.2, q[1] + R * 0.3], E.L(pc('#5a4a4a'), p, -0.6), Math.max(1, s * 0.3), { dry: 0 });
            for (let k = 0; k < 4; k++) { const cx0 = q[0] + (r() - 0.5) * R * 1.2, cy0 = q[1] + (k - 1.5) * R * 0.35, w = R * (0.5 + r() * 0.4); P.dab(g, cx0, cy0, w, w * 0.32, 0, k % 2 ? col : dk, { seed: k }); P.stroke(g, [[cx0 - w * 0.4, cy0 - w * 0.1], [cx0 + w * 0.45, cy0 - w * 0.12]], Math.max(1, w * 0.08), lit, { t0: 0.2, t1: 0.2, alpha: 0.6, seed: k + 9 }); }
            return;
        }
        for (let k = 0; k < 11; k++) P.dab(g, q[0] + (r() - 0.5) * R * 1.4, q[1] + (r() - 0.3) * R * 0.9, R * (0.4 + r() * 0.3), R * (0.3 + r() * 0.25), 0, k % 3 ? col : dk, { seed: k });
        // the crown's right side catching the sunrise, small dabs along its rim
        for (let k = 0; k < 7; k++) { const a = -1.2 + r() * 1.6, d = R * (0.55 + r() * 0.2); P.dab(g, q[0] + Math.cos(a) * d * 0.9, q[1] + Math.sin(a) * d * 0.6, R * 0.2, R * 0.12, a, lit, { alpha: 0.55, seed: k + 20 }); }
    }
    // a temple's hall: a big tiled roof (irimoya) over dark walls, its skirt sweeping up at the corners,
    // the ridge with its end tiles; the tiles' rows running down it, its edges catching the sky
    function dawnTemple(E, b) {
        const { g, c } = E, x = b.x, y0 = b.y0, z0 = b.z - b.w / 2, z1 = b.z + b.w / 2, pm = [x, y0 + 8, b.z], s = E.sc(pm);
        const tile = E.L(pc('#5e6680'), pm, 0), rim = E.L(pc('#ffd6b0'), pm, 1), wood = E.L(pc('#5a4a4a'), pm, -0.7);
        const eave = y0 + 4.4, hip = y0 + 8.6, ridge = y0 + 11.4, ov = 2.4, n = 24;
        E.fill([[x + 2, y0, z1 - 2], [x + 2, eave, z1 - 2], [x + 2, eave, z0 + 2], [x + 2, y0, z0 + 2]], wood);
        const skirt = [];
        for (let i = 0; i <= n; i++) { const u = i / n, lift = 1.1 * Math.pow(Math.abs(u - 0.5) * 2, 5); skirt.push([x - ov, eave + lift, lerp(z1 + ov, z0 - ov, u)]); }
        const hipL = [[x + 3.2, hip, z0 + 2.6], [x + 3.2, hip, z1 - 2.6]];
        E.fill([...skirt, ...hipL], tile);
        for (let i = 1; i < n; i += 1) line3(E, skirt[i], [x + 3.2, hip, lerp(z1 - 2.6, z0 + 2.6, i / n)], tone(tile, -0.07), Math.max(0.6, s * 0.06), { alpha: 0.55 });
        // the upper roof to the ridge, a little concave
        const up = [[x + 3.2, hip, z1 - 2.6], [x + 4.6, ridge - 0.8, z1 - 3.6], [x + 5.2, ridge, z1 - 4.4], [x + 5.2, ridge, z0 + 4.4], [x + 4.6, ridge - 0.8, z0 + 3.6], [x + 3.2, hip, z0 + 2.6]];
        E.fill(up, tone(tile, 0.03));
        for (let i = 1; i < 14; i++) { const u = i / 14; line3(E, [x + 3.2, hip, lerp(z1 - 2.6, z0 + 2.6, u)], [x + 5.2, ridge, lerp(z1 - 4.4, z0 + 4.4, u)], tone(tile, -0.06), Math.max(0.6, s * 0.05), { alpha: 0.5 }); }
        E.stroke3(skirt, Math.max(1, s * 0.16), rim, { t0: 0.5, t1: 0.5, alpha: 0.65 });
        line3(E, [x + 3.2, hip + 0.05, z1 - 2.6], [x + 3.2, hip + 0.05, z0 + 2.6], tone(tile, -0.15), Math.max(0.8, s * 0.12));
        // the ridge, thick, its top lit, the end tiles rising like horns
        E.fill([[x + 5.2, ridge - 0.1, z1 - 4.4], [x + 5.2, ridge + 0.5, z1 - 4.4], [x + 5.2, ridge + 0.5, z0 + 4.4], [x + 5.2, ridge - 0.1, z0 + 4.4]], tone(tile, -0.1));
        line3(E, [x + 5.2, ridge + 0.5, z1 - 4.4], [x + 5.2, ridge + 0.5, z0 + 4.4], rim, Math.max(1, s * 0.12), { alpha: 0.85 });
        for (const ze of [z1 - 4.4, z0 + 4.4]) { const q = c.pt([x + 5.2, ridge + 0.6, ze]); P.stroke(g, [[q[0], q[1] + s * 0.4], [q[0] + (ze > b.z ? -1 : 1) * s * 0.3, q[1] - s * 0.6], [q[0] + (ze > b.z ? -1 : 1) * s * 0.7, q[1] - s * 0.9]], Math.max(1.2, s * 0.35), tone(tile, -0.12), { t0: 1, t1: 0.3 }); }
        // the corner bells hung from the eaves
        for (const u of [0.02, 0.98]) { const q = c.pt(skirt[Math.round(u * n)]); rule(g, q, [q[0], q[1] + s * 0.6], wood, Math.max(0.6, s * 0.05), { dry: 0 }); P.dab(g, q[0], q[1] + s * 0.7, s * 0.2, s * 0.25, 0, E.L(pc('#8a7a4a'), pm, 0), { seed: 'bell' + u }); }
    }
    // the public bath's chimney: tall, tapering, banded with iron hoops, sooty at the top, the fire lit for the morning
    function dawnChimney(E, b) {
        const { g, c } = E, x = b.x, z = b.z, y0 = b.y0, h = 24, pm = [x, y0 + 12, z], s = E.sc(pm);
        const a = c.pt([x, y0, z]), t = c.pt([x, y0 + h, z]), w0 = s * 0.9, w1 = s * 0.55, body = E.L(pc('#8c7a7c'), pm, -0.5);
        area(g, [[a[0] - w0, a[1]], [t[0] - w1, t[1]], [t[0] + w1, t[1]], [a[0] + w0, a[1]]], body, { seed: 'jdch', drift: 0.04, dir: Math.PI / 2, streak: 0.8 });
        poly(g, [[a[0] + w0 * 0.35, a[1]], [t[0] + w1 * 0.35, t[1]], [t[0] + w1, t[1]], [a[0] + w0, a[1]]], E.L(pc('#e8bca0'), pm, 0.6), 0.55);
        for (let y = 3; y < h; y += 3) { const u = y / h, wy = lerp(w0, w1, u), p = [lerp(a[0], t[0], u), lerp(a[1], t[1], u)]; rule(g, [p[0] - wy, p[1]], [p[0] + wy, p[1]], tone(body, -0.15), Math.max(0.7, s * 0.12), { dry: 0 }); }
        poly(g, [[t[0] - w1, t[1]], [t[0] + w1, t[1]], [lerp(a[0], t[0], 0.9) + w1 * 1.05, lerp(a[1], t[1], 0.9)], [lerp(a[0], t[0], 0.9) - w1 * 1.05, lerp(a[1], t[1], 0.9)]], E.L(pc('#3a3438'), pm, -0.6), 0.85);
        P.area(g, [[t[0] - w1 * 1.3, t[1]], [t[0] + w1 * 1.3, t[1]], [t[0] + w1 * 1.3, t[1] - s * 0.4], [t[0] - w1 * 1.3, t[1] - s * 0.4]], E.L(pc('#4a4448'), pm, -0.4), { flat: true });
        // a thread of smoke leaning away downwind (to the left), thinning
        for (let k = 0; k < 9; k++) { const u = k / 8, p = [t[0] - u * s * 10 - u * u * s * 6, t[1] - s * 0.6 - u * s * 5]; P.glow(g, p[0], p[1], s * (0.8 + u * 2.5), s * (0.5 + u * 1.2), E.L(pc('#c8b8c0'), pm, 0.2), 0.35 * (1 - u * 0.7), 'source-over'); }
    }
    // the fire watchtower: four steel legs leaning in, crossed bracing, the lookout with its rail, a
    // conical cap, the alarm bell under it, a ladder up one leg
    function dawnTower(E, b) {
        const { g, c } = E, x = b.x, z = b.z, y0 = b.y0, Ht = 15, pm = [x, y0 + 8, z], s = E.sc(pm), col = E.L(pc('#5a5462'), pm, -0.6), lit = E.L(pc('#f0c4a4'), pm, 0.6);
        const hw = (y) => lerp(1.3, 0.5, (y - y0) / 13), lw = Math.max(0.7, s * 0.12);
        for (const [xa, xb2, sd] of [[x + 2.6, x + 1.8, -1], [x + 2.6, x + 1.8, 1], [x, x + 0.8, -1], [x, x + 0.8, 1]]) line3(E, [xa, y0, z + sd * 1.3], [xb2, y0 + 13, z + sd * 0.5], xa > x ? tone(col, 0.05) : col, lw, { taper: false, dry: 0 });
        for (let y = y0; y < y0 + 12.9; y += 2.6) { const y2 = y + 2.6; line3(E, [x, y, z - hw(y)], [x, y2, z + hw(y2)], col, lw * 0.6, { dry: 0 }); line3(E, [x, y, z + hw(y)], [x, y2, z - hw(y2)], col, lw * 0.6, { dry: 0 }); line3(E, [x, y2, z - hw(y2)], [x, y2, z + hw(y2)], col, lw * 0.6, { dry: 0 }); }
        line3(E, [x, y0 + 0.3, z - 1.25], [x, y0 + 13, z - 0.48], lit, lw * 0.5, { alpha: 0.7, dry: 0 });
        // the lookout: a floor, a rail, the cap and the bell
        const yL = y0 + 13;
        E.fill([[x - 0.3, yL, z + 0.9], [x - 0.3, yL + 1.0, z + 0.9], [x - 0.3, yL + 1.0, z - 0.9], [x - 0.3, yL, z - 0.9]], tone(col, 0.08), 0.4);
        for (const yy of [yL, yL + 1.0]) line3(E, [x - 0.3, yy, z + 0.9], [x - 0.3, yy, z - 0.9], col, lw * 0.7, { dry: 0 });
        for (const zz of [z - 0.9, z, z + 0.9]) line3(E, [x - 0.3, yL, zz], [x - 0.3, yL + 1.0, zz], col, lw * 0.5, { dry: 0 });
        line3(E, [x, yL + 1.0, z], [x, yL + 2.4, z], col, lw * 0.6, { dry: 0 });
        E.fill([[x - 0.4, yL + 2.0, z + 1.2], [x + 0.2, yL + 3.1, z], [x - 0.4, yL + 2.0, z - 1.2]], col);
        line3(E, [x + 0.2, yL + 3.1, z], [x - 0.4, yL + 2.0, z - 1.2], lit, lw * 0.6, { alpha: 0.8, dry: 0 });
        E.dab3([x - 0.3, yL + 1.6, z], 0.5, 0.6, 0, E.L(pc('#6a5a3a'), pm, 0.2), { seed: 'tbell' });
        for (let y = y0 + 0.5; y < yL; y += 0.5) line3(E, [x - 0.05, y, z + hw(y) - 0.05], [x - 0.05, y, z + hw(y) - 0.4], col, lw * 0.4, { dry: 0, alpha: 0.8 });
    }
    function dawnViaduct(E) {
        const { g, c } = E, T = DW.truss, zn = T.zn, top = T.yb + 1.4, deckB = T.yb - 0.4;
        const col = E.L(pc('#c8bcc0'), [200, 3, zn], -0.4), dark = E.L(pc('#8a7f8c'), [200, 3, zn], -0.8), ink = E.L(DP.ink, [200, 3, zn], -0.6);
        // its near face: the parapet and the deck's edge as one band going away to the vanishing point
        E.fill([[T.x1, deckB, zn], [T.x1, top, zn], [700, top, zn], [700, deckB, zn]], col);
        line3(E, [T.x1, deckB + 0.05, zn - 0.01], [700, deckB + 0.05, zn - 0.01], dark, 1.2);
        line3(E, [T.x1, top, zn - 0.01], [700, top, zn - 0.01], tone(col, 0.1), 1);
        // its columns down to the roofs (the parts over the far crest show), stains under the drains
        for (let x = T.x1 + 9; x < 700; x += 11) {
            const s = E.sc([x, 0, zn]);
            E.fill([[x, DW.ground, zn], [x, deckB, zn], [x + 1.2, deckB, zn], [x + 1.2, DW.ground, zn]], dark);
            if (s > 8) line3(E, [x + 0.6, deckB, zn - 0.02], [x + 0.6, deckB - 1.8, zn - 0.02], tone(dark, -0.1), Math.max(0.6, s * 0.15), { alpha: 0.6 });
        }
        // the overhead line's masts on the viaduct and the wire between them
        let last = null;
        for (let x = T.x1 + 4; x < 700; x += 48) {
            const a = [x, top, zn + 0.4], b = [x, top + 5.2, zn + 0.4], s = E.sc(a);
            line3(E, a, b, ink, Math.max(0.6, s * 0.18), { taper: false });
            line3(E, [x, top + 4.6, zn + 0.4], [x, top + 4.6, zn + 2.6], ink, Math.max(0.5, s * 0.1));
            if (last) line3(E, [last, top + 4.2, zn + 2.2], [x, top + 4.2, zn + 2.2], ink, 0.7, { alpha: 0.7 });
            last = x;
        }
    }
    // A Warren truss with verticals, in its plane z = zw: top and bottom chords, diagonals, verticals,
    // the end posts sloping in; rivets and gussets where they meet; rust run down from them; the
    // morning's light along the members' upper edges (the near truss) or the far one seen through it.
    function truss(E, zw, far) {
        const { g, c } = E, T = DW.truss, pm = [T.pier + 10, 7, zw];
        const k0 = far ? -0.5 : 0.25, body = E.L(DP.steel, pm, k0), dark = E.L(DP.steelDark, pm, k0 - 0.6), lite = E.L(mix(DP.steel, pc('#ffd8b8'), 0.5), pm, 0.8);
        const P3 = (x, y) => [x, y, zw];
        const member = (a, b, wm, o = {}) => {
            const s = E.sc([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, zw]), w = Math.max(1, s * wm), A = c.pt(a), B = c.pt(b);
            if (!isFinite(A[0]) || !isFinite(B[0])) return;
            rule(g, A, B, body, w, { dry: 0, over: 0, taper: false, wob: 0.2 });
            if (w > 2.4) {
                rule(g, [A[0], A[1] + w * 0.3], [B[0], B[1] + w * 0.3], dark, w * 0.35, { dry: 0, over: 0, taper: false, alpha: 0.85 });
                if (!far) rule(g, [A[0], A[1] - w * 0.32], [B[0], B[1] - w * 0.32], lite, w * 0.18, { dry: 0.3, over: 0, taper: false, alpha: 0.8 });
            }
        };
        for (const [x0, x1] of [[T.x0, T.pier], [T.pier, T.x1]]) {
            const n = Math.round((x1 - x0) / T.panel), dx = (x1 - x0) / n, ends = 1.4;
            // the chords
            member(P3(x0 + ends, T.yt), P3(x1 - ends, T.yt), 0.6);
            member(P3(x0, T.yb), P3(x1, T.yb), 0.75);
            member(P3(x0, T.yb), P3(x0 + ends, T.yt), 0.6);
            member(P3(x1, T.yb), P3(x1 - ends, T.yt), 0.6);
            for (let i = 0; i < n; i++) {
                const xa = x0 + i * dx, xb = xa + dx, up = (x) => clamp(x, x0 + ends, x1 - ends);
                member(P3(xa, T.yb), P3(up(xa + dx / 2), T.yt), 0.34);
                member(P3(up(xa + dx / 2), T.yt), P3(xb, T.yb), 0.34);
                if (i > 0) member(P3(xa, T.yb), P3(xa, T.yt), 0.22);
                // gussets and rivets at the joints, rust run down from the lower ones
                const j = c.pt(P3(xa, T.yb)), s = E.sc(P3(xa, T.yb, zw));
                if (s > 14) {
                    P.dab(g, j[0], j[1], s * 0.9, s * 0.7, 0, body, { seed: xa });
                    for (let k = 0; k < 4; k++) P.dab(g, j[0] + (k - 1.5) * s * 0.16, j[1] - s * 0.1, Math.max(1, s * 0.05), Math.max(1, s * 0.05), 0, dark, { seed: xa + k });
                    rule(g, [j[0] + s * 0.1, j[1] + s * 0.3], [j[0] + s * 0.12, j[1] + s * (1.2 + hsh('rs' + xa) * 1.6)], E.L(pc('#8a5a4e'), pm, k0), Math.max(0.8, s * 0.06), { alpha: 0.45, dry: 0.5 });
                }
            }
        }
        // the lattice's portal bracing over the track (the far truss only: seen through the near one), the walkway's railing
        if (far) for (let x = T.x0 + 2; x < T.x1; x += T.panel) member(P3(x, T.yt - 0.3), P3(x + T.panel, T.yt - 0.3), 0.1);
        else for (let x = T.x0; x < T.x1; x += 1.2) member(P3(x, T.yb + 1.1), P3(x, T.yb + 0.15), 0.035);
        if (!far) member(P3(T.x0, T.yb + 1.1), P3(T.x1, T.yb + 1.1), 0.06);
        // the navigation lights still on under the deck (green each side of the channel, red in its middle): live
    }
    function deckUnder(E) {
        const T = DW.truss, y = T.yb - 0.6, col = E.L(DP.deck, [T.pier, y, 150 - TZ], -0.9);
        E.fill([[T.x0, y, T.zn], [T.x1, y, T.zn], [T.x1, y, T.zf], [T.x0, y, T.zf]], col);
        // the cross girders under the deck, every panel
        for (let x = T.x0; x <= T.x1; x += T.panel) line3(E, [x, y - 0.02, T.zn], [x, y - 0.02, T.zf], tone(col, -0.08), Math.max(1, E.sc([x, y, 150 - TZ]) * 0.25));
    }
    function bridgePier(E) {
        const { g, c } = E, T = DW.truss, x0 = T.pier - 2, zA = T.zn - 1.2, zB = T.zf + 1.2, y0 = DW.water, y1 = T.yb - 0.5, pm = [x0, (y0 + y1) / 2, zA];
        const face = E.L(DP.concrete, pm, -0.4), side = E.L(DP.concrete, pm, -0.75);
        // the upstream nose (its face to us is the cutwater's), and the face across the river
        area(g, c.poly([[x0, y0, zA], [x0, y1, zA], [x0 + 4, y1, zA], [x0 + 4, y0, zA]]), side, { seed: 'jdps', drift: 0.05, dir: Math.PI / 2, streak: 0.8 });
        area(g, c.poly([[x0, y0, zB], [x0, y1, zB], [x0, y1, zA], [x0, y0, zA]]), face, { seed: 'jdpf', drift: 0.06, dir: Math.PI / 2, streak: 0.8 });
        const q = E.faceX(x0, zA, zB, y0, y1), s = E.sc(pm), r = P.rng('jdpier');
        // its courses, the stains down it, the weed and the dark band where the water reaches
        for (let k = 1; k < 12; k++) { rule(g, q(0, k / 12), q(1, k / 12), tone(face, -0.1, 0.05), Math.max(0.8, s * 0.04), { alpha: 0.75 }); for (let j = 0; j < 4; j++) { const u = (j + (k % 2) * 0.5) / 4 + 0.06; rule(g, q(u, k / 12), q(u, (k + 1) / 12), tone(face, -0.1, 0.05), Math.max(0.6, s * 0.03), { alpha: 0.5 }); } }
        for (let k = 0; k < 14; k++) { const u = r(); rule(g, q(u, 0.98), q(u + (r() - 0.5) * 0.02, 0.3 + r() * 0.5), tone(face, -0.16, 0.08), Math.max(0.8, s * (0.05 + r() * 0.12)), { alpha: 0.4, dry: 0.5 }); }
        poly(g, [q(0, 0.12), q(1, 0.12), q(1, 0.26), q(0.6, 0.24), q(0, 0.3)], tone(face, -0.08, 0.04), 0.5);
        poly(g, [q(0, 0), q(1, 0), q(1, 0.1), q(0.5, 0.12), q(0, 0.09)], E.L(pc('#4f5a52'), pm, -0.6), 0.85);
        // the bearings and the truss's shoe on top
        P.area(g, [q(0.1, 0.96), q(0.9, 0.96), q(0.9, 1), q(0.1, 1)], tone(face, 0.08), { flat: true });
    }
    function dawnBank(E, z0, z1) {
        const { g, c } = E, r = P.rng('jdb' + z0), pm = [DW.revTop, DW.revY, (z0 + z1) / 2], s = E.sc(pm);
        // the grass slope (against the light, dewy) from the crest down to the revetment
        const slope = [[DW.revTop, DW.revY, z1], [DW.crest0, 0, z1], [DW.crest0, 0, z0], [DW.revTop, DW.revY, z0]];
        const sq = (u, v) => c.pt([lerp(DW.revTop, DW.crest0, v), lerp(DW.revY, 0, v), lerp(z1, z0, u)]);
        const gC = E.L(DP.grass, pm, -0.55), gD = E.L(DP.grassDark, pm, -0.7), gL = E.L(mix(DP.grassLit, DP.grass, 0.4), pm, -0.2);
        area(g, c.poly(slope), gC, { seed: 'jdb/s' + z0, drift: 0.05, dir: 0.1 });
        for (let k = 0; k < 40; k++) { const p = sq(r(), r()); P.dab(g, p[0], p[1], s * (0.8 + r() * 1.6), s * (0.12 + r() * 0.12), 0, r() < 0.6 ? gD : gL, { alpha: 0.4, seed: k }); }
        for (let k = 0; k < 120; k++) { const p = sq(r(), r() * 0.95), l = s * (0.15 + r() * 0.2); P.stroke(g, [[p[0], p[1]], [p[0] + (r() - 0.5) * l, p[1] - l]], Math.max(0.7, s * 0.04), r() < 0.5 ? gD : gL, { t0: 0.9, t1: 0.1, alpha: 0.7, seed: k }); }
        // the crest's lip catching the sky, its rail, the lamps along it (some still on)
        rule(g, sq(0, 1), sq(1, 1), E.L(mix(DP.grassLit, pc('#f6dcc0'), 0.4), pm, 0.4), Math.max(1, s * 0.12), { alpha: 0.85 });
        const xr = DW.crest0 + 0.25, rc = E.L(DP.rail, [xr, 0.5, z0], -0.3);
        for (const h of [0.55, 1]) line3(E, [xr, h, z0], [xr, h, z1], rc, Math.max(0.6, s * 0.05), { taper: false });
        for (let z = z0; z < z1; z += 2) line3(E, [xr, 0, z], [xr, 1, z], rc, Math.max(0.6, s * 0.05), { taper: false });
        const lamps = [];
        for (let lz = z0 + 4 + hsh('jdl' + z0) * 6; lz < z1; lz += 13) lamps.push({ z: lz, on: hsh('jdlo' + Math.round(lz)) < 0.45 });
        const lx = DW.crest0 + 0.6, lpc = E.L(pc('#6a6778'), [lx, 2, z0], -0.5);
        for (const l of lamps) {
            line3(E, [lx, 0, l.z], [lx, 4.2, l.z], lpc, Math.max(0.7, s * 0.1), { taper: false });
            line3(E, [lx, 4.1, l.z], [lx - 0.5, 4.2, l.z], lpc, Math.max(0.6, s * 0.07));
            E.dab3([lx - 0.5, 4.12, l.z], 0.5, 0.16, 0, E.L(pc('#8a8696'), [lx, 4, l.z], -0.3), { seed: l.z });
            E.dab3([lx - 0.5, 4.0, l.z], 0.36, 0.13, 0, l.on ? pc('#fff4d2') : E.L(pc('#e6e0d6'), [lx, 4, l.z], 0.2), { seed: l.z + 1 });
            if (l.on) { const q = c.pt([lx - 0.5, 3.95, l.z]); P.glow(g, q[0], q[1], s * 2.2, s * 1.6, pc('#ffd89a'), 0.55, 'source-over'); P.glow(g, q[0], q[1], s * 0.7, s * 0.5, pc('#fff2cc'), 0.8, 'source-over'); }
        }
        // the revetment: blocks in courses, the dark band the water reached, drains with their stains, rings, a ladder
        const rv = (u, v) => c.pt([lerp(DW.revFoot, DW.revTop, v), lerp(DW.water, DW.revY, v), lerp(z1, z0, u)]);
        const cC = E.L(DP.concrete, pm, -0.5), cD = tone(cC, -0.1, 0.06), band = E.L(pc('#5e665e'), pm, -0.7);
        P.area(g, [rv(0, 0), rv(1, 0), rv(1, 1), rv(0, 1)], cC, { seed: 'jdb/r' + z0, drift: 0.03, dir: 0 });
        for (const v of [0.33, 0.66]) rule(g, rv(0, v), rv(1, v), cD, Math.max(0.6, s * 0.03), { alpha: 0.6 });
        for (let k = 0; k <= 26; k++) { const u = (k + 0.5 * (k % 2)) / 26; rule(g, rv(u, 0), rv(u, 1), cD, Math.max(0.5, s * 0.025), { alpha: 0.4 }); }
        const bandV = 0.2 + r() * 0.06;
        poly(g, [rv(0, 0), rv(1, 0), rv(1, 0.22), rv(0.5, bandV), rv(0, 0.25)], band, 0.7);
        const drains = [0.2 + r() * 0.6, 0.2 + r() * 0.6];
        for (const [k, u] of drains.entries()) { poly(g, [rv(u - 0.01, 0.55), rv(u + 0.01, 0.55), rv(u + 0.02, 0.05), rv(u - 0.02, 0.05)], E.L(pc('#5d6a5a'), pm, -0.6), 0.6); P.dab(g, ...rv(u, 0.58), s * 0.4, s * 0.3, 0, E.L(DP.ink, pm, -0.6), { seed: k }); }
        if (r() < 0.5) { const u = 0.1 + r() * 0.7; for (const uu of [u, u + 0.4 / (z1 - z0)]) rule(g, rv(uu, 0), rv(uu, 1.02), E.L(DP.ink, pm, -0.6), Math.max(0.6, s * 0.03), { taper: false }); for (let k = 1; k < 10; k++) rule(g, rv(u, k / 10), rv(u + 0.4 / (z1 - z0), k / 10), E.L(DP.ink, pm, -0.6), Math.max(0.5, s * 0.025), { taper: false }); }
        // its reflection in the river, under the foot: the revetment, the slope, the rail and the
        // lamps upside down, darker and cooler than they are, broken by the ripples into level
        // strokes; under a lamp still on, its light as a column of gold flecks coming towards us
        E.above(0.95, () => {
            const m = (p) => [p[0], 2 * DW.water - p[1], p[2]], wc = (col, k = 0.4) => mix(tone(col, -0.1), E.L(pc('#46546e'), pm, -0.4), Math.min(0.85, k * 1.45));
            E.fill(slope.map(m), wc(gC, 0.35));
            E.fill([[DW.revFoot, DW.water, z1], [DW.revTop, DW.revY, z1], [DW.revTop, DW.revY, z0], [DW.revFoot, DW.water, z0]].map(m), wc(cC, 0.42));
            E.fill([[DW.revFoot, DW.water, z1], [lerp(DW.revFoot, DW.revTop, 0.23), lerp(DW.water, DW.revY, 0.23), z1], [lerp(DW.revFoot, DW.revTop, 0.23), lerp(DW.water, DW.revY, 0.23), z0], [DW.revFoot, DW.water, z0]].map(m), wc(band, 0.3), 0.8);
            for (const u of drains) { const zz = lerp(z1, z0, u); line3(E, m([lerp(DW.revFoot, DW.revTop, 0.1), lerp(DW.water, DW.revY, 0.1), zz]), m([lerp(DW.revFoot, DW.revTop, 0.55), lerp(DW.water, DW.revY, 0.55), zz]), wc(E.L(pc('#5d6a5a'), pm, -0.6), 0.3), Math.max(0.8, s * 0.06), { alpha: 0.6 }); }
            line3(E, m([DW.crest0, 0, z0]), m([DW.crest0, 0, z1]), wc(E.L(DP.grassLit, pm, 0.2), 0.3), Math.max(1, s * 0.1), { alpha: 0.7 });
            for (const h of [0.55, 1]) line3(E, m([xr, h, z0]), m([xr, h, z1]), wc(rc, 0.35), Math.max(0.6, s * 0.05), { taper: false, alpha: 0.8 });
            for (let z = z0; z < z1; z += 2) line3(E, m([xr, 0, z]), m([xr, 1, z]), wc(rc, 0.35), Math.max(0.6, s * 0.05), { taper: false, alpha: 0.8 });
            for (const l of lamps) line3(E, m([lx, 0, l.z]), m([lx, 4.2, l.z]), wc(lpc, 0.3), Math.max(0.7, s * 0.1), { taper: false, alpha: 0.85 });
            // the ripples breaking it: level strokes of the water's own (the sky's) paint across it, more and longer nearer to us
            const top = c.pt([DW.revFoot, DW.water, (z0 + z1) / 2])[1], A = c.pt([DW.revFoot, DW.water, z1])[0], B = c.pt([DW.revFoot, DW.water, z0])[0];
            for (let k = 0; k < 240; k++) {
                const v = top + 2 + Math.pow(r(), 0.8) * 140, u = lerp(A, B, r()), l = 8 + r() * 34 * (1 + (v - top) / 50), hi = r() < 0.55;
                P.stroke(g, [[u - l / 2, v], [u + l / 2, v + (r() - 0.5) * 0.8]], 1 + r() * 1.8 * (1 + (v - top) / 70), hi ? pc(r() < 0.5 ? '#f0d2bc' : '#d8c4c8') : E.L(pc('#3e4a60'), pm, -0.8), { t0: 0.2, t1: 0.2, alpha: hi ? 0.7 : 0.5, seed: 'rr' + k });
            }
            for (const l of lamps) {
                if (!l.on) continue;
                const q = c.pt([DW.revFoot, DW.water, l.z]), rr = P.rng('jdlg' + Math.round(l.z));
                for (let k = 0; k < 26; k++) { const v = q[1] + 2 + Math.pow(rr(), 0.8) * 140, w = 3 + rr() * 9 * (1 + (v - q[1]) / 80); P.stroke(g, [[q[0] - w / 2 + (rr() - 0.5) * 4, v], [q[0] + w / 2 + (rr() - 0.5) * 4, v]], 1 + rr() * 1.4, pc(rr() < 0.5 ? '#ffe2a8' : '#ffcf8a'), { t0: 0.3, t1: 0.3, alpha: 0.75 * (1 - (v - q[1]) / 170), seed: 'lg' + k }); }
                P.glow(g, q[0], q[1] + 40, 9, 60, pc('#ffd89a'), 0.18, 'screen');
            }
        });
        // reeds at its foot, in the mist
        for (let k = 0; k < 4; k++) { const u = r(), b = rv(u, 0.02); for (let j = 0; j < 10; j++) { const h = s * (0.5 + r() * 0.9), bx = b[0] + (r() - 0.5) * s * 1.2; P.stroke(g, [[bx, b[1]], [bx + (r() - 0.5) * h * 0.3, b[1] - h]], Math.max(0.6, s * 0.04), r() < 0.5 ? gD : gC, { t0: 1, t1: 0.15, alpha: 0.85, seed: k * 20 + j }); } }
        // a boat tied at the foot now and then: a small white skiff, its rope up to a ring, its own reflection
        if (r() < 0.35) {
            const bz = z0 + 5 + r() * 14, bx = DW.revFoot - 1.4, hull = [[bx, DW.water + 0.55, bz + 2.4], [bx + 0.2, DW.water + 0.05, bz + 2.0], [bx + 0.2, DW.water + 0.05, bz - 1.9], [bx, DW.water + 0.5, bz - 2.3]];
            E.above(0.95, () => E.fill(hull.map((p) => [p[0], 2 * DW.water - p[1], p[2]]), mix(E.L(pc('#c9c2c4'), [bx, 0, bz], -0.5), E.L(DP.water, pm, -0.4), 0.35), 0.85));
            E.fill(hull, E.L(pc('#e9e2dc'), [bx, 0, bz], -0.3));
            line3(E, [bx, DW.water + 0.5, bz + 2.3], [bx, DW.water + 0.5, bz - 2.3], E.L(pc('#5a7d96'), [bx, 0, bz], -0.2), Math.max(0.8, s * 0.1));
            line3(E, [bx, DW.water + 0.15, bz + 2.0], [bx, DW.water + 0.15, bz - 1.9], E.L(pc('#a5524e'), [bx, 0, bz], -0.3), Math.max(0.6, s * 0.06));
            line3(E, [bx, DW.water + 0.55, bz + 2.2], [DW.revFoot + 1, DW.water + 1.6, bz + 3.2], E.L(DP.ink, pm, -0.5), 0.8, { alpha: 0.8 });
        }
    }
    function dawnRail(E, z0, z1) {
        const x = DW.rail.x, pm = [x, 0.7, (z0 + z1) / 2], s = E.sc(pm), r = P.rng('jdr' + z0);
        for (let z = Math.ceil(z0 / 2) * 2; z < z1; z += 2) {
            // the post: a pipe with a cap, rust at its foot and where the rails meet it
            pipe(E, [x, 0, z], [x, 1.04, z], 0.03, DP.rail, { k: 0.3, seed: z });
            E.dab3([x, 1.05, z], 0.075, 0.03, 0, E.L(tone(DP.rail, 0.06), [x, 1.05, z], 0.6), { seed: z + 1 });
            E.stroke3([[x, 0.02, z], [x, 0.16 + r() * 0.12, z]], s * 0.055, E.L(DP.railRust, pm, -0.2), { alpha: 0.6, t0: 1, t1: 0.3 });
            for (const y of DW.rail.ys) { E.dab3([x, y, z], 0.07, 0.08, 0, E.L(tone(DP.rail, -0.06), [x, y, z], 0), { seed: z + y }); E.stroke3([[x - 0.01, y - 0.02, z + 0.01], [x - 0.01, y - 0.12 - r() * 0.2, z + 0.01]], s * 0.018, E.L(DP.railRust, pm, -0.3), { alpha: 0.5, t0: 1, t1: 0.2 }); }
        }
        for (const y of DW.rail.ys) pipe(E, [x, y, z1 + 0.02], [x, y, z0 - 0.02], 0.024, DP.rail, { k: 0.4, seed: y * 10 + z0 });
        // dew in a spider's web between a post and the rail, now and then
        if (r() < 0.45) {
            const z = Math.ceil(z0 / 2) * 2 + 0.06, cx0 = [x, 0.8, z + 0.28], rr = 0.22, ctr = c3(E, cx0), sp = s * rr, col = E.L(pc('#fff4e4'), cx0, 0.8);
            for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; rule(E.g, ctr, [ctr[0] + Math.cos(a) * sp, ctr[1] + Math.sin(a) * sp], col, 0.6, { alpha: 0.45, dry: 0.2 }); }
            for (let ring = 1; ring < 5; ring++) { const pts = []; for (let k = 0; k <= 8; k++) { const a = (k / 8) * Math.PI * 2; pts.push([ctr[0] + Math.cos(a) * sp * ring / 5, ctr[1] + Math.sin(a) * sp * ring / 5]); } P.path(E.g, pts, false); E.g.lineWidth = 0.55; E.g.strokeStyle = css(col, 0.4); E.g.stroke(); }
            for (let k = 0; k < 9; k++) { const a = r() * 6.28, d = r() * sp; P.dab(E.g, ctr[0] + Math.cos(a) * d, ctr[1] + Math.sin(a) * d, 1.6, 1.6, 0, col, { alpha: 0.9, seed: k }); }
        }
    }
    // The river: the sky given back (the far bank's reflection is painted with the bank, over this),
    // darker and cooler than the sky itself, ripples catching the bright low sky, a line of foam and
    // drift where the current runs. The mist lying on it drifts (dawnLive).
    function dawnWater(E) {
        const { g, c } = E, y = DW.water, zA = -70, zB = 80, pm = [36, y, 4];
        const q = (u, v) => c.pt([lerp(25.7, DW.revFoot, v), y, lerp(zB, zA, u)]), base = c.poly([[25.7, y, zB], [25.7, y, zA], [DW.revFoot, y, zA], [DW.revFoot, y, zB]]);
        if (base.length < 3) return;
        const bb = P.bbox(base);
        // the bed: the sky mirrored about the horizon (rows of it at the sky's height 2·cy − v), cooled
        const cell = 24;
        for (let v = bb.y; v < bb.y + bb.h; v += cell / 2) for (let u = bb.x - cell; u < bb.x + bb.w + cell; u += cell) {
            const col = mix(dawnSky(u, 2 * CY - v), DP.water, 0.42);
            g.fillStyle = css(tone(col, -0.04)); g.fillRect(u, v, cell + 1, cell / 2 + 1);
        }
        g.save(); P.path(g, base); g.clip();
        P.gouache(g, 0.6);
        const r = P.rng('jdw');
        // the ripples: level strokes, light where they face the sky, darker in their troughs
        for (let k = 0; k < 700; k++) {
            const u = r() * 1.2 - 0.1, v = Math.pow(r(), 0.8), p = q(u, v), s = E.sc([lerp(25.7, DW.revFoot, v), y, 4]), l = s * (0.6 + r() * 2.2), up = r() < 0.4;
            P.stroke(g, [[p[0] - l / 2, p[1]], [p[0] + l / 2, p[1] + (r() - 0.5) * 0.6]], Math.max(0.7, s * 0.03), up ? E.L(mix(pc('#f1cdb0'), pc('#c5b6bc'), r()), pm, 0.6) : E.L(tone(DP.water, -0.12), pm, -0.9), { t0: 0.2, t1: 0.2, alpha: up ? 0.5 : 0.4, seed: k });
        }
        // a few long glints where a wind band catches the bright sky on the right
        for (let k = 0; k < 18; k++) { const u = 0.45 + r() * 0.55, v = r() * 0.8, p = q(u, v), l = 30 + r() * 120; rule(g, [p[0] - l / 2, p[1]], [p[0] + l / 2, p[1]], pc('#ffe9c4'), 1 + r() * 1.5, { alpha: 0.55, dry: 0.4 }); }
        // a line of foam and drift where the current runs
        for (let k = 0; k < 40; k++) { const u = r() * 1.1 - 0.05, v = 0.35 + 0.08 * P.n1(77, u * 9), p = q(u, v); P.dab(g, p[0], p[1], 3 + r() * 8, 1 + r() * 1.4, 0, E.L(pc('#e6d8d2'), pm, 0.3), { alpha: 0.6, seed: k }); }
        g.restore();
    }
    // The mist on the river: banks of it lying on the water, a few metres to a dozen long and up to a
    // metre and a half thick, each lumpy, its top catching the bright sky, its underside rose-grey,
    // drifting downstream (+z, screen-left) at half a metre a second; a low veil of it all along the
    // far bank's foot. Deterministic: bank i's place is a hash of i, its z the drift's.
    const MIST = (() => { const out = []; for (let i = 0; i < 26; i++) { const r = P.rng('jdmb' + i); out.push({ z: -150 + i * 11 + r() * 6, len: 5 + r() * 7, x: 28 + r() * 18, th: 0.5 + r() * 1.0, seed: i, v: 0.38 + r() * 0.14 }); } return out; })();
    function mistBank(g, c, b, zc) {
        const r = P.rng('jdmk' + b.seed), n = Math.max(4, Math.round(b.len / 1.4));
        const mid = c.pt([b.x, DW.water + b.th * 0.5, zc]);
        if (mid[0] < -400 || mid[0] > W + 400) return;
        for (let k = 0; k < n; k++) {
            const u = (k + 0.5) / n, z = zc + (u - 0.5) * b.len, h = b.th * (0.55 + 0.45 * Math.sin(Math.PI * u)) * (0.7 + 0.5 * r());
            const p = c.pt([b.x + (r() - 0.5) * 1.5, DW.water + h * 0.5, z]), s = c.F / Math.max(1, c.depth([b.x, 0, z]));
            P.glow(g, p[0], p[1], s * (b.len / n) * 1.4, s * h * 0.8, DP.mist, 0.5, 'source-over');
            P.glow(g, p[0], p[1] + s * h * 0.3, s * (b.len / n) * 1.1, s * h * 0.35, pc('#d4b0b6'), 0.3, 'source-over');
            P.glow(g, p[0] + s * 0.2, p[1] - s * h * 0.35, s * (b.len / n) * 0.9, s * h * 0.22, pc('#fff4de'), 0.5, 'source-over');
        }
    }
    // live: the mist's banks, the mast's red light, the bridge's lights
    function dawnLive(zc, t) {
        const out = [];
        out.push({ d: 2690, draw: (g, c) => { const on = Math.floor(t * 1.2) % 2 === 0, p = c.pt([2700, 96 - TY, 4 - (420 * 2700) / F]); if (on) { P.glow(g, p[0], p[1], 9, 9, pc('#ff6a5c'), 0.5, 'screen'); P.dab(g, p[0], p[1], 2.4, 2.4, 0, pc('#ff8a70')); } } });
        out.push({ d: 30, draw: (g, c) => {
            const T = DW.truss;
            for (const [x, col] of [[T.pier - 11.5, '#7de4b0'], [T.pier + 11.5, '#7de4b0'], [T.pier, '#ff6a5c']]) { const p = c.pt([x, T.yb - 0.9, T.zn - 0.2]); if (p[0] > -20 && p[0] < W + 20) { P.glow(g, p[0], p[1], 7, 7, pc(col), 0.45, 'screen'); P.dab(g, p[0], p[1], 2.2, 2.2, 0, pc(col)); } }
        } });
        // the veil along the far foot (it hides the bank's lowest metre), then the banks, the far ones first
        out.push({ d: 49, draw: (g, c) => {
            const top = c.pt([DW.revFoot, DW.water + 1.6, zc])[1], foot = c.pt([DW.revFoot, DW.water, zc])[1];
            const gr = g.createLinearGradient(0, top - 6, 0, foot + 14);
            gr.addColorStop(0, css(DP.mist, 0)); gr.addColorStop(0.5, css(DP.mist, 0.45)); gr.addColorStop(1, css(DP.mist, 0.6));
            g.fillStyle = gr; g.fillRect(-20, top - 6, W + 40, foot - top + 20);
        } });
        const tt = twos(t);
        for (const b of [...MIST].sort((a, b2) => b2.x - a.x)) {
            const z = b.z + tt * b.v;
            if (Math.abs(z - zc) > 120) continue;
            out.push({ d: dep(b.x), draw: (g, c) => mistBank(g, c, b, z) });
        }
        return out;
    }

    // =================================================================== RICE
    // Rice fields at noon in early summer: a raised earth road between flooded paddies, the rice
    // planted a month ago in rows (tufts of a dozen blades, 0.3 m between the rows, 0.16 m along
    // them), the water between them giving back the sky. The sun high and a little behind the
    // camera on the left: white light, short hard shadows thrown away from us and to the right,
    // every shade into a cool slate. A country bus stop on a gravel bay off the road.
    // Traits taken from photographs of rural stops: a shelter of boards gone silver-brown with a
    // single-pitch roof of corrugated tin painted rust-red (the paint chalky, rust coming through
    // at the laps and the nail holes), the inside dark at noon under it, a long plank bench with
    // two cushions left by the people who wait there, a timetable and old notices pinned to the
    // back wall, a broom; the stop's own round sign on a pipe post standing in a weighted concrete
    // base, the timetable board on its post (a few times a morning, fewer after noon); a wooden
    // telegraph pole with a numbered plate and step bolts, its guy wire in a yellow-and-black sleeve.
    const RW = { water: -0.45, edge: 0.92, see: 2.36, bay: { z0: 1.0, z1: 7.0, x1: 3.1 }, sh: { x0: 1.55, x1: 2.75, z0: 2.9, z1: 5.5, yF: 2.15, yB: 1.95 }, sign: [1.05, 6.4], pole: [1.32, 9.6] };
    const RP = {
        earth: pc('#bea78c'), earthDark: pc('#8c7766'), grit: pc('#e0d2bc'), gravel: pc('#c9c0b2'), grass: pc('#84a95c'), grassDark: pc('#4e7548'), grassLit: pc('#c9d886'),
        rice: pc('#8fbb58'), riceDark: pc('#4a7a46'), riceLit: pc('#d5e690'), levee: pc('#9a8a72'), wood: pc('#a39484'), woodDark: pc('#6b5d55'), woodLit: pc('#cfc2ae'),
        tin: pc('#b0594c'), tinDark: pc('#6e3c3c'), rust: pc('#8a5040'), concrete: pc('#d2ccc4'), ink: pc('#3d3a44'), paper: pc('#f3ecdc'), green: pc('#3f7a62'),
    };
    // the sky at noon by elevation: hazy pale at the horizon, a full summer blue overhead (no violet)
    const NOON_STOPS = [[0, '#dfe7e6'], [0.025, '#cbdbe6'], [0.08, '#a9c6e2'], [0.18, '#86aedb'], [0.34, '#6f9bd2'], [0.6, '#5f8bc8']];
    const noonSky = (u, v) => ramp(NOON_STOPS, clamp((CY - v) / F));
    const RSUN = (() => { const d = [-0.25, 0.92, 0.3], n = Math.hypot(...d); return d.map((x) => x / n); })();
    const rshadow = (p, h) => [p[0] + (-RSUN[0] / RSUN[1]) * h, 0.004, p[2] + (-RSUN[2] / RSUN[1]) * h];
    WD.rice = {
        light: lightMaker({ tint: [1.02, 1.0, 0.97], v0: 0.97, vk: 0.12, vkN: 0.24, warm: '#fff6de', warmK: 0.1, shade: '#5f6f86', shadeK: 0.36, hazeMax: 0.72, hazeD: 1100, haze: '#c8d7e3' }),
        sun: { dir: RSUN, col: pc('#fff6de'), shadow: { dx: -RSUN[0] / RSUN[1], dz: -RSUN[2] / RSUN[1], a: 0.42 } },
        marks: { riku: [LINE.x, 4.1], akane: [1.12, 4.3], shelter: [2.15, 4.2], sign: RW.sign },
        sky(g, env) {
            skyBed(g, noonSky, 'rice');
            // the summer's towers over the mountains on the left, a lower one in the middle, small
            // ones drifting; the upper right left clear blue
            const tc = { deep: pc('#687ea2'), sh: pc('#93a6c2'), mid: pc('#c2cedd'), lit: pc('#f4f4ef'), hi: pc('#ffffff'), rim: 0.14, sky: pc('#a4c3e2') };
            const Lc = (() => { const l = [-0.8, -0.52, 0.22], n = Math.hypot(...l); return l.map((x) => x / n); })();
            for (const [x, y, w, h, s] of [[250, 452, 560, 360, 'tower'], [700, 470, 330, 150, 'mid'], [80, 300, 260, 110, 'hi'], [930, 488, 180, 60, 'low'], [520, 250, 170, 60, 'puff']]) {
                const box = { x: -w * 0.72, y: -h * 1.35 - 12, w: w * 1.44, h: h * 1.55 + 24 };
                g.save(); g.translate(x, y); cumulus(g, w, h, { seed: 'jr/' + s, L: Lc, c: tc, box, k: env.k, wd: w / 17.45 }); g.restore();
            }
            // the paddies' water below the horizon: the sky given back (a mirror: the higher sky
            // nearer to us), the towers in it upside down; it stays put as the camera runs, as a
            // reflection of what is far off does (what floats on the water and the rice move)
            g.save();
            g.beginPath(); g.rect(-40, CY, W + 80, H - CY + 40); g.clip();
            for (let v = CY; v < H + 6; v += 6) { g.fillStyle = css(mix(noonSky(CX, 2 * CY - v - 4), pc('#7a8f8a'), 0.06 + 0.1 * clamp((v - CY) / 400))); g.fillRect(-40, v, W + 80, 6.5); }
            g.translate(0, 2 * CY); g.scale(1, -1);
            g.globalAlpha = 0.55;
            for (const [x, y, w, h, s] of [[250, 452, 560, 360, 'tower'], [700, 470, 330, 150, 'mid']]) {
                const box = { x: -w * 0.72, y: -h * 1.35 - 12, w: w * 1.44, h: h * 1.55 + 24 };
                g.save(); g.translate(x, y + 20); cumulus(g, w, h, { seed: 'jr/' + s, L: Lc, c: { ...tc, lit: pc('#e8eef0'), hi: pc('#f2f4f2') }, box, k: env.k * 0.5, wd: w / 17.45 }); g.restore();
            }
            g.restore();
            // the wind's cat's-paws on the water: bands where it is roughened and pale
            const r = P.rng('jr/paws');
            for (let k = 0; k < 26; k++) { const v = CY + 6 + Math.pow(r(), 1.6) * 520, u = r() * W, l = 60 + r() * 260; P.stroke(g, [[u - l / 2, v], [u + l / 2, v + (r() - 0.5) * 3]], 2 + (v - CY) * 0.02, pc('#e6eef0'), { t0: 0.1, t1: 0.1, alpha: 0.35, seed: k }); }
            P.gouache(g, 1);
        },
        ground: (E, z0, z1) => riceGround(E, z0, z1),
        items: (E) => riceItems(E),
        live: (rig, zc, t) => riceLive(zc, t),
        fore: (E) => riceFore(E),
    };
    // the road (y 0): its middle strip of grass, the rut beside it worn to bare earth with the
    // tread of a small truck in it, the verge; the bay of gravel off it for the bus, its stones,
    // the shelter's shade and the posts' short shadows laid on it
    function riceGround(E, z0, z1) {
        const { g } = E, r = P.rng('jrg' + z0), pm = [0, 0, (z0 + z1) / 2];
        area(g, rect(E.flatY(0, -1.3, RW.edge, z0, z1), 0, 1, 0, 1), E.L(RP.earth, pm, 0.4), { seed: 'jrg/a' + z0, drift: 0.05, dir: 0, wob: 0.3 });
        // the middle strip: grass and plantain, low and flattened by wheels at its edges
        const mq = E.flatY(0, -1.15, -0.32, z0, z1);
        area(g, rect(mq, 0, 1, 0, 1), E.L(RP.grass, pm, 0.3), { seed: 'jrg/m' + z0, drift: 0.06, wob: 2.2, streak: 0.5 });
        for (let k = 0; k < (z1 - z0) * 420; k++) { const p = [lerp(-1.15, -0.3, r()), 0.002, lerp(z0, z1, r())], dk = r() < 0.4, q0 = E.c.pt(p), s0 = E.sc(p), l = s0 * (0.015 + r() * 0.03); P.stroke(g, [[q0[0], q0[1]], [q0[0] + (r() - 0.5) * l * 2.2, q0[1] - l * 0.5]], Math.max(0.6, s0 * 0.004), E.L(dk ? RP.grassDark : r() < 0.5 ? RP.grassLit : RP.grass, p, dk ? -0.6 : 0.4), { t0: 1, t1: 0.2, alpha: 0.9, seed: k }); }
        // the rut: bare earth, paler and packed, the tread's chevrons in it, a dried puddle's crazing
        const rq = E.flatY(0, -0.3, 0.42, z0, z1);
        area(g, rect(rq, 0, 1, 0, 1), E.L(mix(RP.earth, RP.grit, 0.35), pm, 0.55), { seed: 'jrg/r' + z0, drift: 0.04, wob: 1.6, streak: 0.8 });
        for (let z = Math.ceil(z0 / 0.11) * 0.11; z < z1; z += 0.11) for (const x of [-0.12, 0.2]) { const a = [x - 0.08, 0.002, z], b = [x, 0.002, z + 0.05], e = [x + 0.08, 0.002, z]; E.stroke3([a, b, e], 1.4, E.L(RP.earthDark, b, -0.3), { alpha: 0.35, t0: 0.6, t1: 0.6 }); }
        for (let k = 0; k < (z1 - z0) * 80; k++) { const p = [lerp(-1.3, RW.edge, r()), 0.002, lerp(z0, z1, r())], big = r() < 0.08, w = big ? 0.03 + r() * 0.04 : 0.006 + r() * 0.014; E.dab3(p, w, w * 0.5, 0, E.L(r() < 0.5 ? RP.grit : tone(RP.earth, -0.14, 0.04), p, 0.4), { alpha: 0.8, seed: k + 90 }); if (big) E.dab3([p[0] + w * 0.6, 0.002, p[2] - w * 0.4], w * 1.1, w * 0.3, 0, E.L(RP.earthDark, p, -0.8), { alpha: 0.5, seed: k + 91 }); }
        // the verge (the flat of it; its blades are pieces of their own)
        area(g, rect(E.flatY(0, 0.42, RW.edge, z0, z1), 0, 1, 0, 1), E.L(RP.grass, pm, 0.3), { seed: 'jrg/v' + z0, drift: 0.07, wob: 2.5 });
        // the bay: gravel, a wheel's arc worn into it, a puddle left from the morning's watering
        const b = RW.bay;
        if (z1 > b.z0 && z0 < b.z1) {
            const za = Math.max(z0, b.z0), zb = Math.min(z1, b.z1), bq = E.flatY(0, RW.edge - 0.05, b.x1, za, zb);
            area(g, rect(bq, 0, 1, 0, 1), E.L(RP.gravel, pm, 0.4), { seed: 'jrg/b' + z0, drift: 0.04, wob: 0.6 });
            for (let k = 0; k < (zb - za) * 160; k++) { const p = [lerp(RW.edge, b.x1, r()), 0.002, lerp(za, zb, r())], w = 0.008 + r() * 0.02; E.dab3(p, w, w * 0.55, r(), E.L(r() < 0.35 ? pc('#e9e2d6') : r() < 0.5 ? pc('#9c9488') : RP.gravel, p, 0.3), { alpha: 0.85, seed: k + 400 }); }
            // the roof's shade on it (the sun high on our left: the shade falls back and to the right) and the posts' shadows
            const S = RW.sh, sh = (x, y, z) => rshadow([x, 0, z], y);
            const shade = [sh(S.x0 - 0.15, S.yF, S.z1 + 0.15), sh(S.x0 - 0.15, S.yF, S.z0 - 0.15), [S.x1 + 0.2, 0.003, S.z0 - 0.15 + (-RSUN[2] / RSUN[1]) * S.yB], [S.x1 + 0.2, 0.003, S.z1 + 0.15]];
            E.fill(shade, E.L(RP.gravel, pm, -1), 0.62);
            for (const z of [S.z0 + 0.05, S.z1 - 0.05]) E.fill([[S.x0 - 0.05, 0.003, z - 0.05], [S.x0 + 0.05, 0.003, z - 0.05], sh(S.x0 + 0.05, 1.0, z - 0.05), sh(S.x0 - 0.05, 1.0, z - 0.05)], E.L(RP.gravel, pm, -1), 0.55);
            // the sign's base and its shadow
            const sg = RW.sign;
            E.fill([[sg[0] - 0.05, 0.003, sg[1] + 0.05], [sg[0] + 0.05, 0.003, sg[1] - 0.05], sh(sg[0] + 0.05, 1.9, sg[1] - 0.05), sh(sg[0] - 0.05, 1.9, sg[1] + 0.05)], E.L(RP.gravel, pm, -1), 0.5);
        }
        // the near pole's short shadow on the road
        const pp = RW.pole;
        if (pp[1] > z0 - 3 && pp[1] < z1 + 3) E.fill([[pp[0] - 0.12, 0.003, pp[1] + 0.12], [pp[0] + 0.12, 0.003, pp[1] - 0.12], rshadow([pp[0] + 0.12, 0, pp[1] - 0.12], 3), rshadow([pp[0] - 0.12, 0, pp[1] + 0.12], 3)], E.L(RP.earth, pm, -1), 0.5);
    }
    // a tuft of young rice standing in the water at p (y = the water): blades fanning from a
    // clump, the light on their tips, its upside-down self in the water broken by the ripples
    function tuft(g, E, p, h, r, far) {
        const q = E.c.pt(p), s = E.sc(p), H0 = h * s;
        if (q[0] < -40 || q[0] > E.c.cx * 2 + 40) return;
        const dk = E.L(RP.riceDark, p, -0.4), md = E.L(RP.rice, p, 0.2), lt = E.L(RP.riceLit, p, 0.9);
        if (H0 < 2.2 || far) {   // far: a dash and a tick
            P.dab(g, q[0], q[1] - H0 * 0.45, Math.max(1, s * 0.09), Math.max(0.9, H0 * 0.55), 0, r() < 0.5 ? md : dk, { alpha: 0.9 });
            if (H0 > 1.2) P.dab(g, q[0], q[1] + H0 * 0.3, Math.max(1, s * 0.07), Math.max(0.6, H0 * 0.3), 0, mix(dk, pc('#6f8fa8'), 0.4), { alpha: 0.5 });
            return;
        }
        const n = 7 + Math.floor(r() * 6), lw = clamp(s * 0.007, 0.6, 2.4);
        g.lineCap = 'round';
        // the reflection first, under it
        g.lineWidth = lw; g.strokeStyle = css(mix(dk, pc('#5d7b98'), 0.35), 0.55);
        for (let i = 0; i < n; i += 2) { const a = (i / (n - 1) - 0.5) * 1.3 + (r() - 0.5) * 0.3, l = H0 * (0.5 + r() * 0.4); g.beginPath(); g.moveTo(q[0], q[1] + 1); g.lineTo(q[0] + Math.sin(a) * l * 0.55, q[1] + 1 + Math.cos(a) * l * 0.8); g.stroke(); }
        for (let i = 0; i < n; i++) {
            const a = (i / (n - 1) - 0.5) * 1.25 + (r() - 0.5) * 0.35, l = H0 * (0.6 + r() * 0.45), bend = (r() - 0.3) * 0.5, tip = [q[0] + Math.sin(a + bend) * l * 0.62, q[1] - Math.cos(a) * l];
            g.lineWidth = lw * (1 + r() * 0.5); g.strokeStyle = css(i % 3 === 0 ? dk : md);
            g.beginPath(); g.moveTo(q[0] + (r() - 0.5) * lw * 2, q[1]); g.quadraticCurveTo(q[0] + Math.sin(a) * l * 0.2, q[1] - l * 0.55, tip[0], tip[1]); g.stroke();
            if (r() < 0.55) { g.lineWidth = lw * 0.7; g.strokeStyle = css(lt, 0.9); g.beginPath(); g.moveTo(lerp(q[0], tip[0], 0.55), lerp(q[1], tip[1], 0.6)); g.lineTo(tip[0], tip[1]); g.stroke(); }
        }
        // the water ringed round its foot
        g.lineWidth = Math.max(0.6, lw * 0.8); g.strokeStyle = css(pc('#eef3f2'), 0.55);
        g.beginPath(); g.moveTo(q[0] - s * 0.05, q[1] + 1.5); g.lineTo(q[0] + s * 0.05, q[1] + 1.5); g.stroke();
    }
    // the rows from x0 to x1 in one piece, along z za…zb (cross levees at RX_Z leave a gap)
    const RX_Z = [16.5, -14];
    function riceRows(E, x0, x1, za, zb, seed) {
        const { g } = E;
        for (let x = x0; x <= x1 + 1e-6; x += 0.3) {
            const r = P.rng('jrr' + seed + '/' + x.toFixed(2)), far = dep(x) > 24;
            for (let z = Math.ceil(za / 0.16) * 0.16; z < zb; z += 0.16) {
                if (RX_Z.some((zl) => Math.abs(z - zl) < 0.5)) continue;
                const rr = P.rng('jt' + x.toFixed(2) + '/' + z.toFixed(2));
                if (rr() < 0.025) continue;   // a missing hill
                tuft(g, E, [x + (rr() - 0.5) * 0.04, RW.water, z + (rr() - 0.5) * 0.03], 0.2 + rr() * 0.09, rr, far);
            }
            // the ripples between this row and the next, the odd water strider's rings, duckweed
            const s = E.sc([x, RW.water, za]);
            if (s > 30) for (let k = 0; k < (zb - za) * 1.2; k++) { const p = [x + 0.15, RW.water, lerp(za, zb, r())], q = E.c.pt(p), l = s * (0.05 + r() * 0.12); rule(g, [q[0] - l, q[1]], [q[0] + l, q[1]], r() < 0.5 ? pc('#f2f6f2') : E.L(pc('#5f7f9e'), p, -0.3), Math.max(0.6, s * 0.006), { alpha: 0.6, dry: 0.3 }); }
            if (s > 40 && r() < 0.5) for (let k = 0; k < 6; k++) { const p = [x + 0.1 + r() * 0.1, RW.water, lerp(za, zb, r())]; E.dab3(p, 0.012, 0.006, 0, E.L(pc('#9cc35a'), p, 0.5), { alpha: 0.9, seed: k }); }
        }
    }
    function riceItems(E) {
        const { g, c } = E;
        // ---- the mountains: three ranges, the left higher, the right low (the sky's corner clear), the near one wooded
        E.put('r/mountains', [3000, 100, 4], (K) => riceMountains(K), [[1500, -10, -8000], [7000, 900, 8000]], { at: 4 });
        // ---- the farms at the foot of the near range: groves, roofs, a white storehouse
        E.put('r/farms', [700, 3, 4], (K) => riceFarms(K), [[400, -1, -900], [900, 30, 900]], { at: 4 });
        // ---- the far paddies (beyond the rows): rice too far to see as tufts, glints, the levees as lines
        E.put('r/farfield', [120, RW.water, 4], (K) => riceFarField(K), [[47, RW.water, -2000], [1200, RW.water + 0.3, 2000]], { at: 4, mv: { plane: [0, 1, RW.water] } });
        // ---- the far line of poles across the paddies (low: the upper right stays clear)
        E.put('r/farpoles', [63, 4, 4], (K) => ricePoleLine(K, 60), [[59, RW.water, -60], [61, 9, 70]], { at: 4 });
        // ---- the levees along the road's way, and the rows of rice between them, each at its own depth
        for (const xl of [12.6, 31.2]) E.along('r/levee' + xl, xl, RW.water - 0.1, 0.3, -200, 200, (K, za, zb) => riceLevee(K, xl, za, zb));
        const bands = [];
        for (let x = 2.3; x < 46; ) {
            const d = dep(x), dd = Math.max(0.3, Math.floor(((d * d) / 1500) / 0.3) * 0.3);
            const x1 = Math.min(45.9, x + dd - 0.3 + 1e-6);
            if (!(x < 12.9 && x1 > 12.3) && !(x < 31.5 && x1 > 30.9)) bands.push([x, x1]);
            x = x1 + 0.3;
        }
        for (const [x0, x1] of bands) {
            const xm = (x0 + x1) / 2;
            E.along('r/rows' + x0.toFixed(2), xm, RW.water - 0.4, RW.water + 0.35, -120, 120, (K, za, zb) => {
                // (the bay's edge: no rice under the gravel)
                if (x0 < 5.5) {   // (behind the bay the paddy's near corner is under the bay's edge: not planted where it would show through it)
                    riceRows(K, x0, x1, za, Math.min(zb, RW.bay.z0 - 0.2), x0); riceRows(K, x0, x1, Math.max(za, RW.bay.z1 + 0.2), zb, x0); }
                else riceRows(K, x0, x1, za, zb, x0);
            }, { dx: (x1 - x0) / 2 + 0.2 });
        }
        // ---- the cross levee on the left: its top (a flat) and its face towards us (square to his way)
        for (const zl of RX_Z) {
            E.put('r/xlevee' + zl, [20, -0.25, zl], (K) => riceCrossTop(K, zl), [[2.4, -0.3, zl - 0.4], [400, -0.2, zl + 0.4]], { at: clamp(zl, SPAN[0], SPAN[1]), mv: { plane: [0, 1, -0.25] } });
        }
        // ---- the egret, fishing in the near paddy; two more farther off
        for (const [x, z, k] of [[8.6, 7.2, 1], [24, -6, 0.8], [40, 12, 0.7]]) E.put('r/egret' + x, [x, RW.water, z], (K) => egret(K, [x, RW.water, z], k), [[x - 0.3, RW.water - 0.6, z - 0.6], [x + 0.3, RW.water + 0.9, z + 0.6]]);
        // ---- the bus stop
        riceShelter(E);
        // ---- the near telegraph pole on the road's far edge, its guy wire into the paddy
        E.put('r/pole', [RW.pole[0], 3, RW.pole[1]], (K) => ricePole(K), [[RW.pole[0] - 0.3, -0.5, RW.pole[1] - 0.5], [3.8, 9, RW.pole[1] + 0.5]]);
        // ---- the verge's blades and flowers (in front of the rows' feet, as the road's edge hides them)
        E.along('r/verge', 0.7, 0, 0.5, -60, 60, (K, za, zb) => {
            const parts = [[za, zb]];
            const b = RW.bay;
            if (za < b.z1 && zb > b.z0) { parts.length = 0; if (za < b.z0) parts.push([za, b.z0]); if (zb > b.z1) parts.push([b.z1, zb]); }
            for (const [a, e] of parts) {
                tufts(K, 0.74, 0.17, a, e, 0, 0.26, [RP.grassDark, RP.grass, RP.grassLit], { seed: 'jrv' + a, n: 40, lean: 0.1, flowers: 3, flowerCol: '#f6e9a0', seedHeads: '#d9cf96' });
                tufts(K, 0.9, 0.04, a, e, 0, 0.12, [RP.grassDark, RP.grass, RP.grassLit], { seed: 'jrw' + a, n: 30 });
            }
            // the verge's weeds all along (in front of the kerb too, low there): clover, plantain, a dandelion, foxtail, fleabane, a stone
            const wo = { side: -1, shadow: [0.27, -0.33], ground: RP.grass }, low = { clover: 1.3, plantain: 0.6, dandelion: 0.3, stone: 0.25 }, all = { clover: 1.1, plantain: 0.5, dandelion: 0.25, foxtail: 0.5, fleabane: 0.3, stone: 0.18 };
            const bz0 = RW.bay.z0 - 0.3, bz1 = RW.bay.z1 + 0.3;
            for (const [a, e, per] of [[za, Math.min(zb, bz0), all], [Math.max(za, bz0), Math.min(zb, bz1), low], [Math.max(za, bz1), zb, all]]) if (e > a) weeds(K, 0.46, 0.88, a, e, 'jrvw' + a.toFixed(1), { ...wo, per });
        }, { dx: 0.3 });
        // ---- the bay's kerb along the road's edge
        E.along('r/kerb', 0.98, 0, 0.14, RW.bay.z0 - 0.3, RW.bay.z1 + 0.3, (K, za, zb) => riceKerb(K, za, zb), { dx: 0.1 });
        // ---- the middle strip's weeds where the frame shows it (low: he runs over them)
        E.along('r/mid', -0.5, 0, 0.3, -30, 40, (K, za, zb) => weeds(K, -0.42, -0.34, za, zb, 'jrmw' + za.toFixed(1), { side: -1, shadow: [0.27, -0.33], ground: RP.grass, per: { clover: 1.4, plantain: 0.7, dandelion: 0.3, stone: 0.15 } }), { dx: 0.2 });
    }
    // the kerb between the road and the bus's bay: precast lengths of concrete, their tops in the sun,
    // the faces to us in a little shade, the joints, chips off the arrises, grass in the joints, the
    // ends ramped down into the verge
    // the rice road's near verge: a clump of foxtail and long grass as the bar starts, a surveyor's
    // stake with its red top and a ribbon of pink tape as it ends
    function riceFore(E) {
        E.put('r/fore-weeds', [-1.85, 0.5, 1.3], () => foreGrass(E, -1.85, 1.3, { seed: 'rfg', n: 90, h: 1.05, blade: 0.014, lean: -0.2, heads: 0.3, headCol: pc('#c4cc8a'), cols: [RP.grassDark, RP.grass, RP.grassLit] }), [[-2.1, 0, 0.9], [-1.6, 1.2, 1.7]]);
        E.put('r/fore-stake', [-1.75, 0.5, 7.4], () => forePost(E, -1.75, 7.4, { w: 0.06, h: 0.92, col: pc('#cdb08a'), top: [pc('#cc3f38'), 0.07], ribbon: [pc('#f06a8a'), 0.78], k: 0.2, litSide: -1 }), [[-1.85, 0, 7.3], [-1.6, 1.0, 7.5]]);
    }
    function riceKerb(E, za, zb) {
        const { g } = E, b = RW.bay, x0 = 0.92, x1 = 1.04, h = 0.12, r = P.rng('jrk' + za), pm = [x0, h, (za + zb) / 2], s = E.sc(pm);
        const ramp = (z) => h * clamp(Math.min((z - b.z0 + 0.3) / 0.45, (b.z1 + 0.3 - z) / 0.45));
        for (let z = b.z0 - 0.3; z < b.z1 + 0.3 - 1e-6; z += 0.6) {
            const z1u = z + 0.6;
            if (z1u < za - 0.6 || z > zb + 0.6) continue;
            const ya = ramp(z), yb = ramp(z1u), col = mix(RP.concrete, pc(r() < 0.5 ? '#c8c0b4' : '#dcd6cc'), 0.4);
            E.fill([[x0, 0, z1u], [x0, yb, z1u], [x0, ya, z], [x0, 0, z]], E.L(col, pm, -0.25));
            E.fill([[x0, yb, z1u], [x1, yb, z1u], [x1, ya, z], [x0, ya, z]], E.L(col, pm, 0.75));
            line3(E, [x0 - 0.002, yb, z1u], [x0 - 0.002, ya, z], E.L(pc('#fbf8f0'), pm, 1), Math.max(0.8, s * 0.006), { alpha: 0.8 });
            // the joint, grime run down the face, chips
            line3(E, [x0 - 0.002, 0, z1u], [x0 - 0.002, yb, z1u], E.L(pc('#6a645e'), pm, -0.8), Math.max(0.8, s * 0.005), { taper: false });
            if (yb > 0.05 && r() < 0.6) tufts(E, x0 - 0.01, 0.01, z1u - 0.03, z1u + 0.03, 0, 0.1, [RP.grassDark, RP.grass, RP.grassLit], { seed: 'jrkj' + z, n: 120 });
            for (let k = 0; k < 3; k++) { const zz = lerp(z, z1u, r()), yy = Math.min(ya, yb) * (0.85 + r() * 0.15); E.dab3([x0 - 0.002, yy, zz], 0.02 + r() * 0.02, 0.012, 0, E.L(tone(col, -0.12), pm, -0.5), { alpha: 0.8, seed: 'kc' + z + k }); }
            for (let k = 0; k < 2; k++) { const zz = lerp(z, z1u, r()); line3(E, [x0 - 0.002, Math.min(ya, yb) * 0.9, zz], [x0 - 0.002, 0.02, zz + 0.01], E.L(pc('#8a8276'), pm, -0.5), Math.max(0.7, s * 0.006), { alpha: 0.3, dry: 0.5 }); }
        }
        // the gravel's dust against its back, the road's grit at its foot
        line3(E, [x0 - 0.004, 0.004, Math.max(za, b.z0)], [x0 - 0.004, 0.004, Math.min(zb, b.z1)], E.L(RP.earthDark, pm, -0.6), Math.max(0.8, s * 0.008), { alpha: 0.5 });
    }
    function riceMountains(E) {
        const { g, c } = E, r = P.rng('jrm');
        const at = (d, u, v) => c.pt([d, EY + ((CY - v) * d) / F, 4 - ((u - CX) * d) / F]);
        const ranges = [
            // depth, the ridge's height on screen (px above the horizon) as u runs, paints
            [7000, (u) => 70 + 75 * Math.exp(-(((u - 420) / 330) ** 2)) + 30 * Math.exp(-(((u - 900) / 160) ** 2)) - 0.03 * u, pc('#b6c3d6'), 'far'],
            [3400, (u) => 46 + 92 * Math.exp(-(((u - 180) / 260) ** 2)) + 36 * Math.exp(-(((u - 640) / 150) ** 2)) + 6 * P.n1(31, u / 40) - 0.02 * u, pc('#93a9c4'), 'mid'],
            [1700, (u) => 22 + 70 * Math.exp(-(((u + 60) / 330) ** 2)) + 26 * Math.exp(-(((u - 380) / 120) ** 2)) + 12 * Math.exp(-(((u - 820) / 200) ** 2)) + 5 * P.n1(37, u / 26), pc('#6f8fa4'), 'near'],
        ];
        for (const [d, top, col, name] of ranges) {
            const pts = [];
            for (let u = -100; u <= W + 100; u += 6) pts.push(at(d, u, CY - top(u) - 2 * P.n1(P.seedOf(name), u / 9)));
            pts.push(at(d, W + 100, CY + 20), at(d, -100, CY + 20));
            const base = E.L(col, [d, 0, 4], -0.1);
            area(g, pts, base, { seed: 'jrm/' + name, drift: 0.03, streak: 0.3, wob: 0.2 });
            // the light on the slopes that face the sun (left and front), the gullies' shade
            for (let k = 0; k < (name === 'far' ? 30 : 70); k++) {
                const u = -60 + r() * (W + 120), tv = CY - top(u), v = tv + r() * (CY + 10 - tv), l = 10 + r() * 40, dir = r() < 0.5 ? 1 : -1;
                const a = at(d, u, v), b = at(d, u + dir * l * 0.5, v + l * 0.7);
                rule(g, a, b, dir > 0 ? tone(base, -0.07, 0.03) : tone(base, 0.06, -0.02), 2 + r() * 4, { alpha: 0.4, dry: 0.4 });
            }
            if (name === 'near') {
                // the forest's crowns: rounded dabs in three greens of the blue
                for (let k = 0; k < 1400; k++) {
                    const u = -60 + r() * (W + 120), tv = CY - top(u), v = tv + 3 + Math.pow(r(), 0.7) * (CY + 4 - tv), q = at(d, u, v), w = 2 + r() * 4;
                    P.dab(g, q[0], q[1], w, w * 0.75, 0, r() < 0.4 ? tone(base, -0.08, 0.06) : r() < 0.6 ? tone(base, 0.07) : base, { alpha: 0.7, seed: k });
                }
                // a pylon line's cut through the trees, a forestry road's scar zigzagging up
                const zz = [[300, 0.85], [340, 0.7], [290, 0.55], [350, 0.42]];
                for (let i = 0; i < zz.length - 1; i++) { const [u0, k0] = zz[i], [u1, k1] = zz[i + 1]; rule(g, at(d, u0, CY - top(u0) * k0), at(d, u1, CY - top(u1) * k1), tone(base, 0.12, -0.05), 1.6, { alpha: 0.7 }); }
            }
            // the ridge's line of trees against the sky
            for (let u = -100; u < W + 100; u += 3) if (r() < 0.6) { const q = at(d, u, CY - top(u)); P.dab(g, q[0], q[1] + 0.5, 2 + r() * 2.5, 1.2 + r() * 1.5, 0, tone(base, -0.04), { alpha: 0.8, seed: u }); }
        }
    }
    function riceFarms(E) {
        const { g, c } = E, r = P.rng('jrf');
        const at = (d, u, h) => c.pt([d, RW.water + h, 4 - ((u - CX) * d) / F]);
        // a band of groves at the fields' far edge, broken; in them roofs of blue-grey tile, a white storehouse, a red-roofed shed
        for (let u = -80; u < W + 80; u += 14 + r() * 30) {
            const d = 500 + r() * 380, h = 6 + r() * 9, w = 14 + r() * 40, q = at(d, u, 0), s = F / d;
            if (r() < 0.25) continue;
            const col = E.L(r() < 0.5 ? pc('#5f7f6c') : pc('#6d8a70'), [d, 0, 4], -0.2);
            for (let k = 0; k < 6; k++) P.dab(g, q[0] + (r() - 0.5) * w, q[1] - h * s * (0.3 + r() * 0.5), w * (0.25 + r() * 0.2), h * s * (0.3 + r() * 0.3), 0, k % 2 ? col : tone(col, 0.06), { alpha: 0.95, seed: u + k });
            if (r() < 0.45) {
                const rw = 8 + r() * 10, rh = 3 + r() * 2, x0 = q[0] + (r() - 0.5) * w * 0.6, y0 = q[1];
                const wall = r() < 0.35 ? pc('#f0ece2') : pc('#c9bfb2'), roof = r() < 0.2 ? pc('#a65d50') : pc('#6c7c90');
                P.area(g, [[x0 - rw / 2, y0], [x0 - rw / 2, y0 - rh], [x0 + rw / 2, y0 - rh], [x0 + rw / 2, y0]], E.L(wall, [d, 0, 4], 0.4), { flat: true });
                P.area(g, [[x0 - rw / 2 - 1, y0 - rh], [x0 - rw * 0.2, y0 - rh - 3.5], [x0 + rw * 0.2, y0 - rh - 3.5], [x0 + rw / 2 + 1, y0 - rh]], E.L(roof, [d, 0, 4], 0.2), { flat: true });
                rule(g, [x0 - rw * 0.2, y0 - rh - 3.5], [x0 + rw * 0.2, y0 - rh - 3.5], E.L(mix(roof, pc('#ffffff'), 0.4), [d, 0, 4], 0.6), 0.8, { dry: 0 });
            }
        }
    }
    function riceFarField(E) {
        const { g, c } = E, r = P.rng('jrff');
        // from 47 m out: the rows merge into green with the sky's light between, paler with the distance
        for (let x = 47; x < 1100; x *= 1.012) {
            const d = dep(x), q0 = c.pt([x, RW.water, 4]), s = F / d, hz = 1 - Math.exp(-d / 900);
            const col = mix(E.L(RP.rice, [x, 0, 4], 0.1), pc('#c4d3d6'), 0.6 * hz);
            for (let k = 0; k < 10 + 40 / (1 + d / 120); k++) {
                const u = -60 + r() * (W + 120), v = q0[1] + (r() - 0.5) * 0.6, l = 8 + r() * 40;
                const p0 = [x, RW.water, 4 - ((u - CX) * d) / F], a = c.pt(p0);
                rule(g, [a[0] - l / 2, v], [a[0] + l / 2, v], r() < 0.3 ? tone(col, -0.08, 0.04) : col, Math.max(0.8, s * 0.22), { alpha: 0.85, dry: 0.3 });
            }
            // a levee now and then: a slightly raised paler line with its grass
            if (r() < 0.04) { const a = c.pt([x, RW.water + 0.2, 4 - (2000 * d) / F]), b = c.pt([x, RW.water + 0.2, 4 + (2000 * d) / F]); rule(g, a, b, mix(E.L(RP.levee, [x, 0, 4], 0.4), pc('#c4d3d6'), 0.5 * hz), Math.max(0.8, s * 0.35), { dry: 0.2 }); }
        }
    }
    function ricePoleLine(E, x) {
        const { g } = E, col = E.L(pc('#6f6560'), [x, 0, 4], -0.3), wc = E.L(pc('#5b5660'), [x, 0, 4], -0.3);
        const zs = [-70, -30, 10, 50, 90], top = RW.water + 8;
        for (const z of zs) {
            line3(E, [x, RW.water, z], [x, top, z], col, wdt(E, [x, 4, z], 0.25, 0.8, 3), { taper: false });
            line3(E, [x, top - 0.5, z - 0.8], [x, top - 0.5, z + 0.8], col, wdt(E, [x, 4, z], 0.12, 0.6, 2));
            for (const dz of [-0.65, 0.65]) E.dab3([x, top - 0.38, z + dz], 0.1, 0.14, 0, E.L(pc('#e8e4dc'), [x, top, z], 0.5), { seed: z + dz });
            // its reflection in the paddies (a wavering dark line)
            for (let k = 0; k < 6; k++) { const y0 = RW.water - k * 1.2, y1 = y0 - 0.8; E.stroke3([[x, y0, z], [x, y1, z + 0.05 * (k % 2 ? 1 : -1)]], wdt(E, [x, 4, z], 0.22, 0.7, 2.5), mix(col, pc('#8faccc'), 0.5), { alpha: 0.5, t0: 1, t1: 1 }); }
        }
        for (let i = 0; i < zs.length - 1; i++) for (const dz of [-0.65, 0.65]) {
            const pts = [];
            for (let k = 0; k <= 14; k++) { const u = k / 14; pts.push([x, top - 0.38 - 0.9 * 4 * u * (1 - u), lerp(zs[i] + dz, zs[i + 1] + dz, u)]); }
            E.stroke3(pts, 0.9, wc, { t0: 1, t1: 1, alpha: 0.8 });
        }
    }
    function riceLevee(E, x, za, zb) {
        const { g, c } = E, r = P.rng('jrl' + x + '/' + za), y = -0.22, w = 0.45, pm = [x, y, (za + zb) / 2], s = E.sc(pm);
        // its side to us (earth, wet at the foot) and its top (a worn path, grass both sides)
        const side = E.faceX(x - w / 2, za, zb, RW.water, y), top = (u, v) => c.pt([lerp(x - w / 2, x + w / 2, v), y, lerp(zb, za, u)]);
        area(g, rect(side, 0, 1, 0, 1), E.L(RP.levee, pm, -0.2), { seed: 'jrl/s' + x + za, drift: 0.05 });
        poly(g, rect(side, 0, 1, 0, 0.3), E.L(pc('#5e5850'), pm, -0.5), 0.6);
        area(g, rect(top, 0, 1, 0, 1), E.L(RP.grass, pm, 0.5), { seed: 'jrl/t' + x + za, drift: 0.08, wob: 1.5 });
        poly(g, rect(top, 0, 1, 0.35, 0.65), E.L(mix(RP.earth, RP.grit, 0.3), pm, 0.6), 0.85);
        tufts(E, x - w / 2 + 0.05, 0.05, za, zb, y, 0.22, [RP.grassDark, RP.grass, RP.grassLit], { seed: 'jrlt' + x + za, n: s > 40 ? 26 : 8 });
        // its reflection under it
        poly(g, [side(0, 0), side(1, 0), side(1, -0.5), side(0, -0.5)].map((p, i) => [p[0], p[1] + (i > 1 ? 0 : 0)]), E.L(mix(RP.grassDark, pc('#6f93bd'), 0.45), pm, -0.2), 0.45);
        // a few soy beans planted along its top, as farmers do (dark round clumps), and a marker stake
        if (s > 25) for (let z = Math.ceil(za / 0.6) * 0.6; z < zb; z += 0.6) E.dab3([x + 0.1, y + 0.08, z], 0.14, 0.12, 0, E.L(RP.grassDark, pm, 0.2), { seed: z });
    }
    function riceCrossTop(E, zl) {
        const { g, c } = E, y = -0.25, w = 0.45;
        const q = (u, v) => c.pt([lerp(2.4, 400, Math.pow(u, 2.2)), y, lerp(zl - w / 2, zl + w / 2, v)]);
        area(g, rect(q, 0, 1, 0, 1), E.L(RP.grass, [10, y, zl], 0.4), { seed: 'jrx' + zl, drift: 0.05 });
        poly(g, rect(q, 0, 1, 0.3, 0.6), E.L(mix(RP.earth, RP.grit, 0.3), [10, y, zl], 0.6), 0.8);
        // the face towards us (a dark earth band), as a thin wedge below its near edge
        const lo = (u) => c.pt([lerp(2.4, 400, Math.pow(u, 2.2)), RW.water, zl - w / 2]);
        poly(g, [q(0, 0), q(1, 0), lo(1), lo(0)], E.L(RP.levee, [10, y, zl], -0.5), 0.9);
        const r = P.rng('jrxt' + zl);
        for (let k = 0; k < 160; k++) { const u = Math.pow(r(), 1.5), p = q(u, r()), s = F / (lerp(2.4, 400, Math.pow(u, 2.2)) + 3), l = s * (0.1 + r() * 0.12); P.stroke(g, [[p[0], p[1]], [p[0] + (r() - 0.5) * l * 0.4, p[1] - l]], Math.max(0.6, s * 0.012), r() < 0.5 ? E.L(RP.grassDark, [10, 0, zl], 0) : E.L(RP.grassLit, [10, 0, zl], 0.6), { t0: 1, t1: 0.1, alpha: 0.9, seed: k }); }
    }
    function egret(E, p, k) {
        const { g } = E, q = E.c.pt(p), s = E.sc(p) * k, wht = E.L(pc('#fbfaf4'), p, 0.6), sh = E.L(pc('#c9d0d8'), p, -0.6);
        // legs (black), the body (an oval tilted up at the breast), the S of the neck, the yellow bill; its reflection
        for (const dx of [-0.03, 0.03]) rule(g, [q[0] + dx * s, q[1]], [q[0] + dx * s * 0.6, q[1] - 0.32 * s], E.L(pc('#2e2a2c'), p, 0), Math.max(0.7, s * 0.012), { dry: 0 });
        const bx = q[0], by = q[1] - 0.42 * s;
        P.path(g, P.oval(bx, by, 0.16 * s, 0.075 * s, 16, -0.35)); g.fillStyle = css(wht); g.fill();
        P.path(g, P.oval(bx + 0.03 * s, by + 0.025 * s, 0.12 * s, 0.045 * s, 12, -0.35)); g.fillStyle = css(sh, 0.7); g.fill();
        P.stroke(g, [[bx - 0.1 * s, by - 0.04 * s], [bx - 0.16 * s, by - 0.16 * s], [bx - 0.12 * s, by - 0.25 * s], [bx - 0.17 * s, by - 0.3 * s]], Math.max(1, s * 0.03), wht, { t0: 1, t1: 0.8 });
        P.dab(g, bx - 0.18 * s, by - 0.31 * s, s * 0.035, s * 0.028, 0, wht);
        rule(g, [bx - 0.2 * s, by - 0.31 * s], [bx - 0.3 * s, by - 0.29 * s], E.L(pc('#e8b83c'), p, 0.3), Math.max(0.7, s * 0.014), { dry: 0 });
        P.dab(g, bx - 0.185 * s, by - 0.318 * s, Math.max(0.6, s * 0.008), Math.max(0.6, s * 0.008), 0, pc('#2a2a2a'));
        g.save(); g.globalAlpha = 0.4; P.path(g, P.oval(bx, q[1] + 0.42 * s, 0.15 * s, 0.06 * s, 12, 0.35)); g.fillStyle = css(mix(wht, pc('#8fb0d4'), 0.4)); g.fill(); g.restore();
        rule(g, [q[0] - 0.12 * s, q[1] + 1], [q[0] + 0.12 * s, q[1] + 1], pc('#eef4f4'), Math.max(0.6, s * 0.01), { alpha: 0.7 });
    }
    function ricePole(E) {
        const { g, c } = E, [x, z] = RW.pole, pm = [x, 3, z], s = E.sc(pm);
        const r0 = 0.15, r1 = 0.11, top = 9;
        // the pole: creosoted wood gone grey-brown, lit on its left (the sun's side), the shade side cool; grain run up it
        const a = c.pt([x, 0, z]), b = c.pt([x, top, z]), w0 = r0 * s, w1 = r1 * E.sc([x, top, z]);
        const body = [[a[0] - w0, a[1]], [b[0] - w1, b[1]], [b[0] + w1, b[1]], [a[0] + w0, a[1]]];
        area(g, body, E.L(pc('#8c7464'), pm, 0.1), { seed: 'jr/pole', drift: 0.03, dir: Math.PI / 2, streak: 0.8 });
        poly(g, [[a[0] + w0 * 0.25, a[1]], [b[0] + w1 * 0.25, b[1]], [b[0] + w1, b[1]], [a[0] + w0, a[1]]], E.L(pc('#8c7464'), pm, -0.9), 0.75);
        poly(g, [[a[0] - w0, a[1]], [b[0] - w1, b[1]], [b[0] - w1 * 0.55, b[1]], [a[0] - w0 * 0.55, a[1]]], E.L(pc('#b9a28c'), pm, 0.9), 0.6);
        const r = P.rng('jrpg');
        for (let k = 0; k < 26; k++) { const u = (r() - 0.5) * 1.6, v0 = r() * 0.9, v1 = v0 + 0.05 + r() * 0.15; rule(g, [lerp(a[0], b[0], v0) + u * lerp(w0, w1, v0), lerp(a[1], b[1], v0)], [lerp(a[0], b[0], v1) + u * lerp(w0, w1, v1), lerp(a[1], b[1], v1)], E.L(pc('#5f4c44'), pm, -0.3), Math.max(0.6, s * 0.008), { alpha: 0.5, dry: 0.4 }); }
        // the dark band at its foot (the splash, the earth), the number plate, the step bolts from 2.2 m up
        poly(g, [[a[0] - w0, a[1]], [a[0] - w0 * 0.98, a[1] - 0.4 * s], [a[0] + w0 * 0.98, a[1] - 0.4 * s], [a[0] + w0, a[1]]], E.L(pc('#4f4440'), pm, -0.4), 0.7);
        const pl = c.pt([x - 0.12, 1.75, z]), pw = s * 0.1, ph = s * 0.16;
        P.area(g, [[pl[0] - pw, pl[1] - ph], [pl[0] + pw, pl[1] - ph], [pl[0] + pw, pl[1] + ph], [pl[0] - pw, pl[1] + ph]], E.L(pc('#d9dde0'), pm, 0.6), { flat: true });
        P.letter(g, '米田', (i) => ({ o: [pl[0] - pw * 0.7, pl[1] - ph * 0.85 + i * ph * 0.62], u: [pw * 1.4, 0], v: [0, ph * 0.55] }), { col: E.L(RP.ink, pm, 0), w: Math.max(0.8, s * 0.008), seed: 'jrpl' });
        P.letter(g, '27', (i) => ({ o: [pl[0] - pw * 0.7 + i * pw * 0.72, pl[1] + ph * 0.38], u: [pw * 0.62, 0], v: [0, ph * 0.45] }), { col: E.L(RP.ink, pm, 0), w: Math.max(0.8, s * 0.007), seed: 'jrpn' });
        for (let y = 2.2; y < 9; y += 0.45) { const sd = Math.round(y / 0.45) % 2 ? 1 : -1, p = c.pt([x - 0.02, y, z]), wy = lerp(w0, w1, y / top); rule(g, [p[0] + sd * wy * 0.9, p[1]], [p[0] + sd * (wy + 0.12 * s), p[1] - 0.01 * s], E.L(pc('#5a5652'), pm, 0.2), Math.max(0.8, s * 0.016), { dry: 0 }); }
        // the guy wire out into the paddy, its yellow-and-black sleeve and the anchor
        const ga = [x + 0.05, 7.5, z], gb = [3.7, -0.25, z - 0.4];
        line3(E, ga, gb, E.L(pc('#5a5658'), pm, 0), Math.max(0.7, s * 0.008), { taper: false });
        const sl0 = [lerp(gb[0], ga[0], 0.0), lerp(gb[1], ga[1], 0.0), lerp(gb[2], ga[2], 0)], sl1 = [lerp(gb[0], ga[0], 0.24), lerp(gb[1], ga[1], 0.24), lerp(gb[2], ga[2], 0.24)];
        for (let k = 0; k < 8; k++) { const u0 = k / 8, u1 = (k + 1) / 8, A = [lerp(sl0[0], sl1[0], u0), lerp(sl0[1], sl1[1], u0), lerp(sl0[2], sl1[2], u0)], B = [lerp(sl0[0], sl1[0], u1), lerp(sl0[1], sl1[1], u1), lerp(sl0[2], sl1[2], u1)]; line3(E, A, B, E.L(pc(k % 2 ? '#2e2a2c' : '#f0c63c'), A, 0.4), Math.max(2, E.sc(A) * 0.05), { taper: false, dry: 0 }); }
    }
    function riceShelter(E) {
        const S = RW.sh, zc = (S.z0 + S.z1) / 2, yAt = (x) => lerp(S.yF, S.yB, (x - (S.x0 - 0.15)) / (S.x1 + 0.15 - (S.x0 - 0.15)));
        // the back wall's inside: boards, the girts, what is pinned to it
        E.put('r/sh/back', [S.x1, 1, zc], (K) => shelterBack(K), [[S.x1 - 0.05, 0, S.z0], [S.x1 + 0.05, S.yB + 0.1, S.z1]]);
        // the side walls: each painted from both of its sides (outside from beyond it, inside through the open front)
        for (const [zw, outsideFrom] of [[S.z0, -1], [S.z1, 1]]) for (const sd of [-1, 1]) {
            const inside = sd !== outsideFrom;
            E.put('r/sh/wall' + zw + (sd < 0 ? 'a' : 'b'), [inside ? S.x1 - 0.12 : 2.0, 1, zw], (K) => shelterSide(K, zw, inside, sd), [[S.x0, 0, zw - 0.05], [S.x1, S.yF + 0.1, zw + 0.05]], { at: zw + sd * 2.2, mv: { zw } });
        }
        // the bench: its top (a flat), its front and legs, the cushions on it
        E.put('r/sh/benchtop', [2.5, 0.42, zc], (K) => { const q = (u, v) => K.c.pt([lerp(2.3, 2.7, v), 0.42, lerp(S.z1 - 0.05, S.z0 + 0.05, u)]); area(K.g, rect(q, 0, 1, 0, 1), K.L(RP.wood, [2.5, 0.42, zc], -0.75), { seed: 'jr/bt', drift: 0.05, dir: 0, streak: 1 }); for (const v of [0.33, 0.66]) rule(K.g, q(0, v), q(1, v), K.L(RP.woodDark, [2.5, 0.42, zc], -0.9), 1, { alpha: 0.8 }); }, [[2.3, 0.4, S.z0], [2.7, 0.44, S.z1]], { mv: { plane: [0, 1, 0.42] } });
        E.put('r/sh/benchfront', [2.32, 0.3, zc], (K) => shelterBench(K), [[2.28, 0, S.z0], [2.36, 0.44, S.z1]]);
        E.put('r/sh/cushions', [2.5, 0.5, zc], (K) => shelterCushions(K), [[2.3, 0.4, S.z0], [2.7, 0.6, S.z1]], { first: -1 });
        // the roof: its underside (a slope), its front board, the corrugations' edge
        const nx = 0.23, ny = 1.5, kk = nx * 1.4 + ny * S.yF;
        E.put('r/sh/roof', [2.15, 2.18, zc], (K) => shelterRoof(K), [[S.x0 - 0.2, S.yB - 0.1, S.z0 - 0.3], [S.x1 + 0.2, S.yF + 0.15, S.z1 + 0.3]], { mv: { plane: [nx, ny, kk] } });
        E.put('r/sh/fascia', [1.4, 2.2, zc], (K) => shelterFascia(K), [[1.35, 2.1, S.z0 - 0.3], [1.45, 2.35, S.z1 + 0.3]]);
        // the front posts
        for (const z of [S.z0 + 0.05, S.z1 - 0.05]) E.put('r/sh/post' + z, [S.x0 + 0.05, 1.1, z], (K) => shelterPost(K, z), [[S.x0, 0, z - 0.1], [S.x0 + 0.1, S.yF, z + 0.1]]);
        // the broom leaning in the right corner
        E.put('r/sh/broom', [S.x1 - 0.2, 0.7, S.z0 + 0.3], (K) => { const a = [S.x1 - 0.15, 0, S.z0 + 0.12], b = [S.x1 - 0.12, 1.25, S.z0 + 0.42]; line3(K, a, b, K.L(pc('#c8a878'), a, -0.6), Math.max(1, K.sc(a) * 0.02), { taper: false }); const q = K.c.pt(a), s = K.sc(a); for (let k = 0; k < 18; k++) P.stroke(K.g, [[q[0] + (k - 9) * s * 0.006, q[1] - s * 0.3], [q[0] + (k - 9) * s * 0.012, q[1]]], Math.max(0.7, s * 0.008), K.L(pc(k % 3 ? '#b69a5e' : '#8a744a'), a, -0.6), { t0: 1, t1: 0.6 }); rule(K.g, [q[0] - s * 0.06, q[1] - s * 0.28], [q[0] + s * 0.06, q[1] - s * 0.28], K.L(pc('#a3473e'), a, -0.5), Math.max(1, s * 0.015), { dry: 0 }); }, [[S.x1 - 0.3, 0, S.z0], [S.x1, 1.3, S.z0 + 0.5]]);
        // the stop's sign on its post in a weighted base, and the timetable board on it
        E.put('r/sign', [RW.sign[0], 1.2, RW.sign[1]], (K) => busSign(K), [[RW.sign[0] - 0.4, 0, RW.sign[1] - 0.45], [RW.sign[0] + 0.4, 2.15, RW.sign[1] + 0.45]]);
    }
    function boards(E, q, n, pm, k, seed, o = {}) {
        // vertical boards on a face map q (u across, v up): each its own grey-brown, grain, knots, nail heads, the weather's streaks
        const { g } = E, r = P.rng('jrb' + seed), s = E.sc(pm);
        for (let i = 0; i < n; i++) {
            const u0 = i / n, u1 = (i + 1) / n, col = E.L(mix(RP.wood, i % 3 === 1 ? RP.woodLit : RP.woodDark, 0.15 + r() * 0.25), pm, k);
            area(g, rect(q, u0, u1, 0, 1), col, { seed: 'jrb/' + seed + i, drift: 0.06, dir: Math.PI / 2, streak: 1, wob: 0.2 });
            for (let j = 0; j < 5; j++) { const u = lerp(u0, u1, 0.15 + r() * 0.7), v0 = r() * 0.5, pts = []; for (let t = 0; t <= 6; t++) { const v = v0 + t * 0.09; pts.push(q(u + 0.012 * Math.sin(t * 1.3 + j) / n, Math.min(1, v))); } P.stroke(g, pts, Math.max(0.6, s * 0.005), tone(col, -0.12, 0.03), { t0: 0.6, t1: 0.3, alpha: 0.6, seed: i * 10 + j }); }
            if (r() < 0.35) { const p = q(lerp(u0, u1, 0.5), 0.2 + r() * 0.6); P.dab(g, p[0], p[1], Math.max(1, s * 0.02), Math.max(1.2, s * 0.03), 0, tone(col, -0.25, 0.05), { seed: i }); }
            rule(g, q(u1, 0), q(u1, 1), tone(col, -0.3, 0.05), Math.max(0.6, s * 0.006), { alpha: 0.85 });
            if (o.nails) for (const v of o.nails) { const p = q(lerp(u0, u1, 0.5), v); P.dab(g, p[0], p[1], Math.max(0.8, s * 0.008), Math.max(0.8, s * 0.008), 0, E.L(RP.rust, pm, k + 0.3), { seed: i + v }); rule(g, p, [p[0], p[1] + s * (0.03 + r() * 0.08)], E.L(RP.rust, pm, k), Math.max(0.6, s * 0.004), { alpha: 0.4 }); }
        }
        // the splash-darkened foot, the rain's streaks from the top
        poly(g, rect(q, 0, 1, 0, 0.09), tone(E.L(RP.woodDark, pm, k), -0.08), 0.6);
        for (let k2 = 0; k2 < n; k2++) if (r() < 0.5) { const u = r(); rule(g, q(u, 1), q(u, 0.6 + r() * 0.3), tone(E.L(RP.woodDark, pm, k), -0.05), Math.max(0.8, s * 0.015), { alpha: 0.25, dry: 0.5 }); }
    }
    function shelterBack(E) {
        const S = RW.sh, x = S.x1, pm = [x, 1, (S.z0 + S.z1) / 2], s = E.sc(pm), K = -1.1, r = P.rng('jrbk');
        const q = E.faceX(x, S.z0, S.z1, 0, S.yB + 0.05);
        boards(E, q, 14, pm, K, 'back', { nails: [0.42, 0.85] });
        // the weather's tide marks where the rain gets in, the mildew low down
        for (let i = 0; i < 4; i++) { const u = 0.1 + r() * 0.8, v = 0.15 + r() * 0.6, w = s * (0.12 + r() * 0.15), p = q(u, v); P.dab(E.g, p[0], p[1], w, w * 1.3, 0, E.L(pc('#5a4638'), pm, K), { alpha: 0.28, seed: 'tm' + i }); P.stroke(E.g, [[p[0] - w * 0.8, p[1] + w * 0.9], [p[0], p[1] + w * 1.25], [p[0] + w * 0.8, p[1] + w * 0.85]], Math.max(0.7, s * 0.004), E.L(pc('#4a3a30'), pm, K), { alpha: 0.45, t0: 0.3, t1: 0.3 }); }
        for (let i = 0; i < 30; i++) { const p = q(r(), r() * 0.16); P.dab(E.g, p[0], p[1], s * 0.012, s * 0.008, 0, E.L(pc('#3e4a3a'), pm, K), { alpha: 0.4, seed: 'md' + i }); }
        // the girts (inside): two horizontal timbers
        for (const v of [0.42, 0.85]) { poly(E.g, rect(q, 0, 1, v - 0.025, v + 0.025), E.L(RP.woodDark, pm, K + 0.1)); rule(E.g, q(0, v + 0.025), q(1, v + 0.025), E.L(RP.woodLit, pm, K + 0.4), Math.max(0.6, s * 0.006), { alpha: 0.7 }); }
        // pinned up: the timetable in its frame, a calendar, a notice and a poster for the new rice
        const card = (u0, u1, v0, v1, col, k) => { poly(E.g, rect(q, u0 + 0.004, u1 + 0.004, v0 - 0.008, v1 - 0.008), E.L(RP.ink, pm, K - 0.3), 0.35); area(E.g, rect(q, u0, u1, v0, v1), E.L(col, pm, K + k), { seed: 'jrc' + u0, flat: true }); };
        card(0.08, 0.36, 0.5, 0.8, pc('#ece6d6'), 0.2);
        const tq = (u, v) => q(lerp(0.09, 0.35, u), lerp(0.51, 0.79, v)), tl = (u, v) => tq(u, 1 - v);
        for (let i = 0; i <= 6; i++) rule(E.g, tl(0, i / 6), tl(1, i / 6), E.L(RP.ink, pm, K), 0.7, { alpha: 0.5 });
        rule(E.g, tl(0.3, 0), tl(0.3, 1), E.L(RP.ink, pm, K), 0.7, { alpha: 0.5 });
        E.text(tq, 'ダイヤ', { u: 0.04, v: 0.98, cw: 0.11, ch: 0.12, col: E.L(RP.ink, pm, K) });
        const times = ['7', '8', '9', '12', '15', '17'];
        times.forEach((h, i) => { E.text(tq, h, { u: 0.06, v: 1 - (i + 1) / 6 + 0.13, cw: 0.07, ch: 0.11, col: E.L(RP.ink, pm, K), min: 1.4 }); const mins = ['05 42', '15', '30', '10', '20', '45 50'][i]; E.text(tq, mins, { u: 0.36, v: 1 - (i + 1) / 6 + 0.13, cw: 0.07, ch: 0.11, col: E.L(pc('#6a4e5a'), pm, K), min: 1.4 }); });
        card(0.44, 0.6, 0.42, 0.78, pc('#f5efe2'), 0.3);
        const cq = (u, v) => q(lerp(0.45, 0.59, u), lerp(0.77, 0.43, v));
        poly(E.g, rect(cq, 0, 1, 0, 0.3), E.L(pc('#5d8a6a'), pm, K), 0.85);
        for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) P.dab(E.g, ...cq(0.1 + j * 0.13, 0.42 + i * 0.12), 1.4, 1.1, 0, E.L(j === 0 ? pc('#c24a42') : RP.ink, pm, K), { alpha: 0.7, seed: i * 7 + j });
        card(0.66, 0.92, 0.36, 0.82, pc('#f2dc8e'), 0.25);
        const pq = (u, v) => q(lerp(0.67, 0.91, u), lerp(0.81, 0.37, v)), pu = (u, v) => pq(u, 1 - v);
        E.text(pu, '新米', { u: 0.12, v: 0.95, cw: 0.36, ch: 0.2, col: E.L(pc('#b8433c'), pm, K), bold: 0.14 });
        E.text(pu, '発売', { u: 0.12, v: 0.73, cw: 0.36, ch: 0.2, col: E.L(pc('#b8433c'), pm, K), bold: 0.14 });
        // the rice sack drawn on it
        P.area(E.g, [pq(0.3, 0.55), pq(0.7, 0.55), pq(0.75, 0.92), pq(0.25, 0.92)], E.L(pc('#f4ecd8'), pm, K + 0.2), { flat: true });
        E.text(pu, '米', { u: 0.38, v: 0.4, cw: 0.24, ch: 0.2, col: E.L(pc('#3a6e5a'), pm, K) });
        // a hand-written notice, curling, held by one pin
        card(0.4, 0.55, 0.12, 0.33, pc('#fbf6ea'), 0.3);
        const nq = (u, v) => q(lerp(0.41, 0.54, u), lerp(0.32, 0.13, v));
        for (let i = 0; i < 5; i++) rule(E.g, nq(0.1, 0.15 + i * 0.16), nq(0.6 + 0.3 * ((i * 7) % 3) / 3, 0.15 + i * 0.16), E.L(pc('#4f5a7a'), pm, K), 0.8, { alpha: 0.7, dry: 0.4 });
        // its lower corner come away and curled: the paper's back, its shadow
        poly(E.g, [nq(0.62, 1), nq(1, 1), nq(1, 0.7)], E.L(RP.ink, pm, K - 0.3), 0.3);
        poly(E.g, [nq(0.7, 1), nq(1, 0.74), nq(0.86, 0.9)], E.L(pc('#e6dcc4'), pm, K + 0.1));
        // the poster's corner torn off, the old ones under it: scraps left with their staples
        poly(E.g, [pq(0.78, 1), pq(1.01, 1), pq(1.01, 0.8)], E.L(RP.woodDark, pm, K), 1);
        for (const [u0, v0, u1, v1, col] of [[0.06, 0.18, 0.2, 0.36, '#d8cfb8'], [0.24, 0.1, 0.3, 0.2, '#c4a8a0'], [0.93, 0.58, 0.99, 0.72, '#cfd8c4']]) {
            const pts = [q(u0, v0)]; for (let k = 1; k <= 6; k++) pts.push(q(lerp(u0, u1, k / 6), v1 + (r() - 0.5) * 0.03)); pts.push(q(u1, v0 + (r() - 0.3) * 0.04));
            for (let k = 5; k > 0; k--) pts.push(q(lerp(u0, u1, k / 6), v0 + (r() - 0.5) * 0.02));
            poly(E.g, pts, E.L(pc(col), pm, K + 0.2), 0.9);
            for (const u of [u0 + 0.01, u1 - 0.015]) rule(E.g, q(u, v1 - 0.02), q(u + 0.01, v1 - 0.02), E.L(pc('#9a9a9e'), pm, K + 0.4), Math.max(0.7, s * 0.004), { taper: false });
        }
        // under the roof the inside is darker still: the shade deepening upwards
        const wq = [q(0, 1), q(1, 1), q(1, 0), q(0, 0)];
        P.veil(E.g, wq, [0, q(0, 1)[1]], [0, q(0, 0.2)[1]], E.L(pc('#2e2a36'), pm, -1), 0.42, 0.08);
        // daylight through the gaps between the boards (the glare off the paddy behind), a knot hole
        for (let i = 1; i < 14; i++) if (hsh('jrgap' + i) < 0.5) { const u = i / 14 + 0.002, v0 = 0.04 + r() * 0.3, v1 = Math.min(0.98, v0 + 0.25 + r() * 0.5); rule(E.g, q(u, v0), q(u, v1), pc('#eef0e2'), Math.max(1.4, s * 0.008), { alpha: 0.9, dry: 0.2, taper: false }); }
        { const p = q(0.33, 0.27); P.dab(E.g, p[0], p[1], Math.max(1.4, s * 0.012), Math.max(1.6, s * 0.015), 0, pc('#f2f4e8'), { seed: 'knot' }); }
        // cobwebs in the top corners, catching the light from the open front
        for (const [cu, dir] of [[0.02, 1], [0.98, -1]]) { const o0 = q(cu, 0.97), L = s * 0.18; for (let k = 0; k < 6; k++) { const a = (k / 5) * (Math.PI / 2); rule(E.g, o0, [o0[0] + dir * Math.cos(a) * L, o0[1] + Math.sin(a) * L], pc('#d8d6dc'), 0.6, { alpha: 0.5, dry: 0.2 }); } for (let ring = 1; ring < 4; ring++) { const pts = []; for (let k = 0; k <= 6; k++) { const a = (k / 6) * (Math.PI / 2), rr = (L * ring) / 4 * (0.92 + 0.1 * (k % 2)); pts.push([o0[0] + dir * Math.cos(a) * rr, o0[1] + Math.sin(a) * rr]); } P.stroke(E.g, pts, 0.6, pc('#d8d6dc'), { alpha: 0.45, t0: 0.5, t1: 0.5 }); } }
    }
    function shelterSide(E, zw, inside, sd) {
        const S = RW.sh, pm = [(S.x0 + S.x1) / 2, 1, zw], k = inside ? -1.05 : zw === S.z1 ? 0.75 : -0.45;
        // (the outside of the left wall faces the sun; the right one's outside and both insides are in shade)
        const top = (x) => lerp(S.yF, S.yB, (x - S.x0) / (S.x1 - S.x0)) - 0.04;
        const q = (u, v) => { const x = sd < 0 ? lerp(S.x0, S.x1, u) : lerp(S.x1, S.x0, u); return E.c.pt([x, v * top(x), zw]); };
        // (u runs left to right on screen whichever side we look from)
        const qq = (u, v) => q(E.c.pt([S.x0, 1, zw])[0] < E.c.pt([S.x1, 1, zw])[0] ? u : 1 - u, v);
        const lr = (u, v) => { const x = lerp(S.x0, S.x1, u); return E.c.pt([x, v * top(x), zw]); };
        boards(E, lr, 7, pm, k, 'side' + zw + inside, { nails: inside ? [] : [0.3, 0.8] });
        if (inside) for (const v of [0.4, 0.82]) poly(E.g, rect(lr, 0, 1, v - 0.025, v + 0.025), E.L(RP.woodDark, pm, k + 0.1));
        else {
            // outside: a strip of tin nailed over the joint, a rusty run from it; on the left wall the stop's old enamel plate
            if (zw === S.z1) { area(E.g, rect(lr, 0.3, 0.62, 0.45, 0.7), E.L(pc('#e9e2cf'), pm, k), { flat: true }); E.text((u, v) => lr(lerp(0.32, 0.6, u), lerp(0.47, 0.68, v)), '米田', { u: 0.12, v: 0.88, cw: 0.36, ch: 0.7, col: E.L(pc('#2f5a8a'), pm, k) }); for (let i = 0; i < 4; i++) rule(E.g, lr(0.31 + i * 0.1, 0.45), lr(0.32 + i * 0.1, 0.3), E.L(RP.rust, pm, k), 1, { alpha: 0.45 }); }
        }
    }
    function shelterBench(E) {
        const S = RW.sh, x = 2.3, pm = [x, 0.3, (S.z0 + S.z1) / 2], s = E.sc(pm), K = -0.7;
        // the seat's front edge (a thick plank's end grain along it), its legs, the brace
        const q = E.faceX(x, S.z0 + 0.05, S.z1 - 0.05, 0.36, 0.42);
        area(E.g, rect(q, 0, 1, 0, 1), E.L(RP.wood, pm, K + 0.25), { seed: 'jr/bf', drift: 0.04, dir: 0, streak: 1 });
        rule(E.g, q(0, 1), q(1, 1), E.L(RP.woodLit, pm, K + 0.6), Math.max(0.7, s * 0.006));
        for (const z of [S.z0 + 0.25, (S.z0 + S.z1) / 2, S.z1 - 0.25]) { const a = E.c.pt([x + 0.05, 0, z]), b = E.c.pt([x + 0.05, 0.36, z]), w = s * 0.03; poly(E.g, [[a[0] - w, a[1]], [b[0] - w, b[1]], [b[0] + w, b[1]], [a[0] + w, a[1]]], E.L(RP.woodDark, pm, K)); }
        line3(E, [x + 0.05, 0.12, S.z0 + 0.25], [x + 0.05, 0.12, S.z1 - 0.25], E.L(RP.woodDark, pm, K - 0.1), Math.max(0.8, s * 0.025), { taper: false });
        // under the bench: the dark of the floor, a dropped can
        const can = E.c.pt([2.55, 0.03, S.z0 + 0.9]);
        P.dab(E.g, can[0], can[1], s * 0.03, s * 0.045, 0.4, E.L(pc('#c94a44'), pm, K), { seed: 'can' });
    }
    function shelterCushions(E) {
        const S = RW.sh, pm = [2.5, 0.5, 4], K = -0.7;
        // two square cushions, faded: one with a floral print, one plain indigo, dented where people sat
        for (const [z, col, dot] of [[S.z0 + 0.55, pc('#c97a72'), pc('#efd9b8')], [S.z1 - 0.75, pc('#55628a'), null]]) {
            const a = E.c.pt([2.32, 0.42, z + 0.24]), b = E.c.pt([2.32, 0.42, z - 0.24]), e = E.c.pt([2.66, 0.42, z - 0.22]), f = E.c.pt([2.66, 0.42, z + 0.22]), h = E.sc(pm) * 0.06;
            const pts = [[a[0] - 1, a[1]], [a[0], a[1] - h], [f[0], f[1] - h], [e[0], e[1] - h], [b[0], b[1] - h], [b[0] + 1, b[1]]];
            area(E.g, pts, E.L(col, pm, K + 0.3), { seed: 'jrcu' + z, wob: 1.2 });
            poly(E.g, [[a[0], a[1] - h * 0.3], [b[0], b[1] - h * 0.3], [b[0], b[1]], [a[0], a[1]]], E.L(col, pm, K - 0.2), 0.8);
            if (dot) for (let k = 0; k < 14; k++) { const u = (k * 0.37) % 1, v = ((k * 0.61) % 1) * 0.7; P.dab(E.g, lerp(a[0], b[0], u), lerp(a[1] - h, e[1] - h, v * 0.5), 2, 1.6, 0, E.L(dot, pm, K + 0.2), { alpha: 0.8, seed: k }); }
            P.dab(E.g, (a[0] + b[0]) / 2, a[1] - h * 0.85, Math.abs(a[0] - b[0]) * 0.3, h * 0.25, 0, E.L(col, pm, K - 0.3), { alpha: 0.5 });
        }
    }
    function shelterRoof(E) {
        const S = RW.sh, x0 = S.x0 - 0.15, x1 = S.x1 + 0.15, z0 = S.z0 - 0.25, z1 = S.z1 + 0.25, y0 = S.yF, y1 = S.yB, pm = [2.15, 2.2, 4.2], s = E.sc(pm);
        const q = (u, v) => E.c.pt([lerp(x0, x1, v), lerp(y0, y1, v) - 0.02, lerp(z1, z0, u)]);
        // the underside of the tin: dark, the corrugations' ribs running back, the purlins across, the rafters
        area(E.g, rect(q, 0, 1, 0, 1), E.L(pc('#7d6b66'), pm, -1.1), { seed: 'jr/ru', drift: 0.03 });
        for (let k = 0; k <= 40; k++) rule(E.g, q(k / 40, 0), q(k / 40, 1), E.L(pc('#5e504e'), pm, -1.1), Math.max(0.6, s * 0.008), { alpha: 0.6, dry: 0 });
        for (const v of [0.12, 0.5, 0.88]) { const a = q(0, v), b = q(1, v); poly(E.g, [a, b, [b[0], b[1] + s * 0.06], [a[0], a[1] + s * 0.06]], E.L(RP.woodDark, pm, -0.95)); }
        for (const u of [0.07, 0.5, 0.93]) rule(E.g, q(u, 0), q(u, 1), E.L(RP.woodDark, pm, -0.85), Math.max(1, s * 0.05), { dry: 0 });
        // a wasps' nest under the ridge, the light coming in under the front edge on the rafters
        const n = q(0.82, 0.8);
        P.dab(E.g, n[0], n[1] + s * 0.04, s * 0.05, s * 0.06, 0, E.L(pc('#a49480'), pm, -0.6), { seed: 'nest' });
        rule(E.g, q(0, 0.02), q(1, 0.02), E.L(RP.woodLit, pm, 0.3), Math.max(0.8, s * 0.01), { alpha: 0.6 });
    }
    function shelterFascia(E) {
        const S = RW.sh, x = 1.4, pm = [x, 2.2, 4.2], s = E.sc(pm);
        const q = E.faceX(x, S.z0 - 0.25, S.z1 + 0.25, 2.14, S.yF + 0.03);
        // the front board, painted once (a chalky cream), its paint flaking to the grey wood; over it the tin's edge in waves
        area(E.g, rect(q, 0, 1, 0, 1), E.L(pc('#e2d6c0'), pm, 0.1), { seed: 'jr/fa', drift: 0.05, dir: 0 });
        const r = P.rng('jrfa');
        for (let k = 0; k < 22; k++) { const p = q(r(), 0.2 + r() * 0.6), w = s * (0.01 + r() * 0.035); P.dab(E.g, p[0], p[1], w, w * (0.25 + r() * 0.3), (r() - 0.5) * 0.3, E.L(RP.wood, pm, -0.1), { alpha: 0.85, seed: k }); }
        for (let k = 0; k < 6; k++) { const u = r(); rule(E.g, q(u, 0.05), q(u + 0.002, 0.5 + r() * 0.4), E.L(pc('#b9ab98'), pm, 0), Math.max(0.6, s * 0.004), { alpha: 0.6 }); }
        const top = [], n = 30;
        for (let i = 0; i <= n; i++) { const u = i / n, p = E.c.pt([x - 0.02, S.yF + 0.05 + (i % 2 ? 0.025 : 0), lerp(S.z1 + 0.27, S.z0 - 0.27, u)]); top.push(p); }
        const base = q(1, 1), base0 = q(0, 1);
        area(E.g, [...top, [base[0], base[1] + 1], [base0[0], base0[1] + 1]], E.L(RP.tin, pm, 0.5), { seed: 'jr/ft', flat: true });
        for (let k = 0; k < 9; k++) { const u = r(); rule(E.g, q(u, 1), q(u + 0.003, 0.2 + r() * 0.5), E.L(RP.rust, pm, 0), Math.max(0.7, s * 0.008), { alpha: 0.55, dry: 0.4 }); }
        // the roof's top seen over the edge? (no: the eye is under it) — its rust-red edge catching the sun
        rule(E.g, top[0], top[n], E.L(pc('#e48a70'), pm, 0.9), Math.max(0.8, s * 0.006), { alpha: 0.7 });
    }
    function shelterPost(E, z) {
        const S = RW.sh, x = S.x0 + 0.05, pm = [x, 1.1, z], s = E.sc(pm), w = 0.05 * s;
        const a = E.c.pt([x - 0.05, 0, z]), b = E.c.pt([x - 0.05, S.yF, z]);
        area(E.g, [[a[0] - w, a[1]], [b[0] - w, b[1]], [b[0] + w, b[1]], [a[0] + w, a[1]]], E.L(RP.wood, pm, 0.1), { seed: 'jrp' + z, drift: 0.05, dir: Math.PI / 2, streak: 1 });
        poly(E.g, [[a[0] + w * 0.2, a[1]], [b[0] + w * 0.2, b[1]], [b[0] + w, b[1]], [a[0] + w, a[1]]], E.L(RP.wood, pm, z > 4 ? 0.7 : -0.7), 0.6);
        const r = P.rng('jrpp' + z);
        for (let k = 0; k < 8; k++) { const u = (r() - 0.5) * 1.6, v0 = r() * 0.85; rule(E.g, [lerp(a[0], b[0], v0) + u * w, lerp(a[1], b[1], v0)], [lerp(a[0], b[0], v0 + 0.15) + u * w, lerp(a[1], b[1], v0 + 0.15)], E.L(RP.woodDark, pm, -0.2), Math.max(0.6, s * 0.004), { alpha: 0.6 }); }
        poly(E.g, [[a[0] - w * 1.4, a[1]], [a[0] - w * 1.3, a[1] - s * 0.08], [a[0] + w * 1.3, a[1] - s * 0.08], [a[0] + w * 1.4, a[1]]], E.L(RP.concrete, pm, 0.2));
        poly(E.g, [[a[0] - w, a[1] - s * 0.08], [a[0] - w, a[1] - s * 0.3], [a[0] + w, a[1] - s * 0.3], [a[0] + w, a[1] - s * 0.08]], E.L(RP.woodDark, pm, -0.2), 0.5);
    }
    function busSign(E) {
        const [x, z] = RW.sign, pm = [x, 1.2, z], s = E.sc(pm), g = E.g;
        // the base: a round of concrete painted, a tyre-shaped weight
        E.cyl([x, 0, z], 0.23, 0.215, 0.13, pc('#cfc8ba'), { top: pc('#ddd6c8') });
        E.cyl([x, 0.13, z], 0.08, 0.07, 0.04, pc('#5a5a5e'));
        { const b0 = E.c.pt([x, 0.02, z]); for (let k = 0; k < 6; k++) rule(E.g, [b0[0] - s * 0.2 + k * s * 0.08, b0[1]], [b0[0] - s * 0.2 + k * s * 0.08 + s * 0.01, b0[1] - s * 0.08], E.L(pc('#8f8678'), pm, -0.4), Math.max(0.6, s * 0.006), { alpha: 0.4, dry: 0.5 }); }
        pipe(E, [x, 0.15, z], [x, 2.0, z], 0.03, pc('#dcdcd8'), { k: 0.3, seed: 'sp' });
        E.stroke3([[x, 0.2, z], [x, 0.55, z]], s * 0.05, E.L(RP.rust, pm, 0), { alpha: 0.35, t0: 1, t1: 0.2 });
        // the round sign facing the road: a white disc ringed in green, the stop's name in a band
        const c0 = E.c.pt([x - 0.04, 1.78, z]), R = s * 0.27;
        P.path(g, P.oval(c0[0], c0[1], R * 1.06, R * 1.06, 32)); g.fillStyle = css(E.L(pc('#c4c6c4'), pm, -0.4)); g.fill();
        P.path(g, P.oval(c0[0], c0[1], R, R, 32)); g.fillStyle = css(E.L(RP.green, pm, 0.4)); g.fill();
        P.path(g, P.oval(c0[0], c0[1], R * 0.86, R * 0.86, 32)); g.fillStyle = css(E.L(pc('#f6f2e6'), pm, 0.6)); g.fill();
        g.save(); P.path(g, P.oval(c0[0], c0[1], R * 0.86, R * 0.86, 32)); g.clip();
        g.fillStyle = css(E.L(RP.green, pm, 0.4)); g.fillRect(c0[0] - R, c0[1] - R * 0.2, R * 2, R * 0.48);
        g.restore();
        const cell = (u0, v0, cw, ch) => (i) => ({ o: [c0[0] + u0 * R + i * cw * R * 1.05, c0[1] + v0 * R], u: [cw * R, 0], v: [0, ch * R] });
        // (バ: the base ハ lettered, its two voicing ticks drawn apart and thin, so that at this size they do not close into パ's ring)
        { const cb = cell(-0.46, -0.68, 0.4, 0.38), gc = E.L(RP.green, pm, 0.3); P.letter(g, 'ハス', cb, { col: gc, w: Math.max(1, R * 0.07), seed: 'jrs1' }); const o = cb(0); for (const [a, b] of [[[0.86, -0.02], [0.93, 0.16]], [[1.02, -0.04], [1.09, 0.14]]]) P.stroke(g, [[o.o[0] + a[0] * o.u[0], o.o[1] + a[1] * o.v[1]], [o.o[0] + b[0] * o.u[0], o.o[1] + b[1] * o.v[1]]], Math.max(0.9, R * 0.045), gc, { t0: 0.5, t1: 0.9, seed: 'jrsd' + a[0] }); }
        P.letter(g, '米田', cell(-0.44, -0.16, 0.42, 0.4), { col: E.L(pc('#fbf8ee'), pm, 0.6), w: Math.max(1, R * 0.08), seed: 'jrs2' });
        P.letter(g, 'ヨネダ', cell(-0.36, 0.36, 0.22, 0.2), { col: E.L(RP.green, pm, 0.3), w: Math.max(0.8, R * 0.04), seed: 'jrs3' });
        // the timetable board under it: white, a grid of times, faded; a rust run from its bolts
        const tb = (u, v) => E.c.pt([x - 0.05, lerp(1.42, 0.98, v), lerp(z + 0.17, z - 0.17, u)]);
        area(g, rect(tb, 0, 1, 0, 1), E.L(pc('#f2f0e8'), pm, 0.5), { seed: 'jrtb', flat: true });
        poly(g, rect(tb, 0, 1, 0, 0.16), E.L(RP.green, pm, 0.3));
        for (let i = 1; i < 7; i++) rule(g, tb(0.04, 0.16 + i * 0.12), tb(0.96, 0.16 + i * 0.12), E.L(RP.ink, pm, 0), 0.7, { alpha: 0.4 });
        const tbu = (u, v) => tb(u, 1 - v);
        ['6', '7', '8', '10', '13', '16'].forEach((h, i) => { E.text(tbu, h, { u: 0.06, v: 1 - (0.19 + i * 0.12), cw: 0.1, ch: 0.08, col: E.L(RP.ink, pm, 0), min: 1.2 }); E.text(tbu, ['12 48', '25', '05 40', '30', '15', '20 55'][i], { u: 0.32, v: 1 - (0.19 + i * 0.12), cw: 0.09, ch: 0.08, col: E.L(pc('#5a5a6a'), pm, 0), min: 1.2 }); });
        for (const u of [0.1, 0.9]) { const p = tb(u, 0.05); rule(g, p, [p[0], p[1] + s * 0.12], E.L(RP.rust, pm, 0), Math.max(0.6, s * 0.006), { alpha: 0.5 }); }
    }
    // live: the heat's shimmer over the far fields (on twos), dragonflies over the near paddy
    function riceLive(zc, t) {
        return [
            { d: 300, draw: (g, c) => {
                const tt = twos(t), k = g.getTransform().a, cv = g.canvas;
                g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
                for (let v = 488; v < 552; v += 3) { const off = Math.round(k * 1.6 * Math.sin(v * 0.9 + tt * 11) * smooth(488, 520, v) * smooth(552, 532, v)); if (off) g.drawImage(cv, 0, Math.round(v * k), cv.width, Math.ceil(3 * k), off, Math.round(v * k), cv.width, Math.ceil(3 * k)); }
                g.restore();
            } },
            { d: 6, draw: (g, c) => {
                const tt = twos(t);
                for (let i = 0; i < 2; i++) {
                    const z = zc + 2.5 - i * 4.2 + 0.8 * Math.sin(tt * (1.7 + i)), x = 4.2 + i * 1.5, y = 0.6 + 0.2 * Math.sin(tt * 3 + i), p = c.pt([x, y, z]), s = c.F / c.depth([x, y, z]);
                    rule(g, [p[0] - s * 0.04, p[1]], [p[0] + s * 0.04, p[1]], pc('#c0603e'), Math.max(1, s * 0.008), { dry: 0 });
                    for (const sd of [-1, 1]) P.dab(g, p[0] - s * 0.012, p[1] + sd * s * 0.018, s * 0.012, s * 0.03, sd * 0.4, pc('#e8f0f0'), { alpha: 0.55 });
                }
            } },
        ];
    }

    // =================================================================== guard rails (sea, mountain)
    // A white W-beam guard rail, its beam face at x (towards the road), y 0.45…0.8, its posts behind
    // it every 2 m: the beam's two bulges each with a light along its top and a dark groove between,
    // the laps every 4 m with their bolts, the rust run down from the bolts and the posts' feet, the
    // grime the spray and the road leave along its foot; o.reflector: the round delineators on the
    // posts (the mountain's); o.ends: [[z, side]] flared ends where it stops (side +1: it ends towards +z)
    function guardRail(E, x, za, zb, o = {}) {
        const { g, c } = E, pm = [x, 0.6, (za + zb) / 2], s = E.sc(pm), k0 = o.k ?? 0, r = P.rng('jgr' + x + '/' + za);
        const white = o.col ?? pc('#ecebe6'), y0 = 0.45, y1 = 0.8;
        // the posts (behind the beam, their tops showing over it): steel pipes
        for (let z = Math.ceil(za / 2) * 2; z <= zb; z += 2) {
            pipe(E, [x + 0.1, 0, z], [x + 0.1, y1 + 0.06, z], 0.07, white, { k: k0 - 0.2, seed: z });
            E.dab3([x + 0.1, y1 + 0.06, z], 0.15, 0.04, 0, E.L(tone(white, 0.04), [x, 1, z], k0 + 0.5), { seed: z + 1 });
            E.stroke3([[x + 0.06, 0.02, z], [x + 0.06, 0.12 + r() * 0.15, z]], s * 0.08, E.L(pc('#9a6a52'), pm, k0 - 0.2), { alpha: 0.5, t0: 1, t1: 0.3 });
            if (o.reflector && Math.round(z / 2) % 2 === 0) {
                const p = [x + 0.06, y1 + 0.22, z], q = c.pt(p), R = E.sc(p) * 0.05;
                line3(E, [x + 0.08, y1 + 0.06, z], [x + 0.08, y1 + 0.17, z], E.L(pc('#c9c8c2'), p, k0), Math.max(0.6, E.sc(p) * 0.012), { taper: false });
                P.path(g, P.oval(q[0], q[1], R, R, 14)); g.fillStyle = css(E.L(pc('#3d3a3c'), p, k0)); g.fill();
                P.path(g, P.oval(q[0], q[1], R * 0.78, R * 0.78, 14)); g.fillStyle = css(o.reflectorCol ? o.reflectorCol(p) : E.L(pc('#e8913c'), p, k0 + 0.6)); g.fill();
                P.dab(g, q[0] - R * 0.25, q[1] - R * 0.25, R * 0.25, R * 0.2, 0, pc('#fff2d0'), { alpha: 0.6 });
            }
        }
        // the beam: its face (two bulges and a groove), lit as its parts face
        const q = E.faceX(x, za, zb, y0, y1);
        const nb = Math.max(1, Math.round(zb - za));
        const band = (v0, v1, k) => { for (let i = 0; i < nb; i++) { const u0 = i / nb, u1 = (i + 1) / nb + 0.002, pz = [x, 0.6, lerp(zb, za, (i + 0.5) / nb)]; area(g, rect(q, u0, u1, v0, v1), E.L(white, pz, k0 + k), { seed: 'jgr/' + x + za + v0 + i, drift: 0.02, dir: 0, streak: 0.6, wob: 0.15 }); } };
        band(0, 0.12, -0.6); band(0.12, 0.42, 0.1); band(0.42, 0.58, -0.7); band(0.58, 0.88, 0.15); band(0.88, 1, -0.35);
        for (const v of [0.4, 0.86]) rule(g, q(0, v), q(1, v), E.L(tone(white, 0.06), pm, k0 + 0.9), Math.max(0.6, s * 0.012), { alpha: 0.8, dry: 0.2 });
        rule(g, q(0, 0.005), q(1, 0.005), E.L(pc('#5a5658'), pm, k0 - 0.8), Math.max(0.6, s * 0.01), { alpha: 0.7 });
        // the laps and their bolts, the rust from them; the road's grime along the foot
        for (let z = Math.ceil(za / 4) * 4; z < zb; z += 4) {
            const u = (zb - z) / (zb - za);
            rule(g, q(u, 0), q(u, 1), E.L(pc('#8f8e8a'), pm, k0 - 0.5), Math.max(0.6, s * 0.008), { alpha: 0.6 });
            for (const v of [0.27, 0.73]) for (const du of [-0.004, 0.004]) { const p = q(u + du * 8 / (zb - za), v); P.dab(g, p[0], p[1], Math.max(0.8, s * 0.012), Math.max(0.8, s * 0.012), 0, E.L(pc('#8a8682'), pm, k0), { seed: z + v }); if (r() < 0.7) rule(g, p, [p[0] + (r() - 0.5) * 2, p[1] + s * (0.04 + r() * 0.16)], E.L(pc('#a06a50'), pm, k0 - 0.1), Math.max(0.6, s * 0.006), { alpha: 0.55, dry: 0.4 }); }
        }
        for (let k = 0; k < (zb - za) * 4; k++) { const u = r(); rule(g, q(u, 0.02), q(u + (r() - 0.5) * 0.004, 0.1 + r() * 0.3), E.L(pc('#8c8478'), pm, k0 - 0.3), Math.max(0.6, s * 0.006), { alpha: 0.3, dry: 0.5 }); }
        poly(g, rect(q, 0, 1, 0, 0.08), E.L(pc('#9c958c'), pm, k0 - 0.4), 0.45);
        // a flared end: the beam bends away from the road and closes in a rounded cap
        for (const [z, sd] of o.ends ?? []) {
            const pts = [];
            for (let i = 0; i <= 6; i++) { const t = i / 6; pts.push([x + 0.22 * t * t, z + sd * 0.42 * t]); }
            for (let i = 0; i < 6; i++) { const [xa, za2] = pts[i], [xb, zb2] = pts[i + 1]; for (const [v0, v1, kb] of [[0, 0.12, -0.6], [0.12, 0.42, 0.1], [0.42, 0.58, -0.7], [0.58, 0.88, 0.15], [0.88, 1, -0.35]]) E.fill([[xa, lerp(y0, y1, v0), za2], [xa, lerp(y0, y1, v1), za2], [xb, lerp(y0, y1, v1), zb2], [xb, lerp(y0, y1, v0), zb2]], E.L(white, [xa, 0.6, za2], k0 + kb - i * 0.08)); }
            const [xe, ze] = pts[6], cap = c.pt([xe, (y0 + y1) / 2, ze]), cs = E.sc([xe, 0.6, ze]);
            P.dab(g, cap[0], cap[1], cs * 0.08, cs * 0.19, 0, E.L(white, [xe, 0.6, ze], k0 - 0.4), { seed: z });
        }
    }

    // =================================================================== SEA
    // The coast road at sunset, the sun low over the sea on the left, in front of us: everything that
    // faces us is against the light, in the warm shade (a dusk brown, a slate), with a hot rim on its
    // left edges and tops; the road shines with the glare. Beyond the galvanised pipe rail, the single
    // track of a coastal line on its ballast; a lane crosses it to the shore at a small level crossing
    // (traits taken from photographs of rural crossings: the post striped black and yellow, the
    // crossbuck of yellow-and-black boards, the two red lamps in black hoods back to back on a bar,
    // the arrow box over them, the bell on top, the barrier's machine box at the foot with its striped
    // arm standing up beside the post, the deck of concrete panels between and outside the rails,
    // the far post's signs showing us their grey backs); tetrapods piled against the sea wall; the
    // sea to the horizon, a breakwater with its red light offshore, waves breaking white on it.
    const SW = { sea: -1.6, rail: 1.12, gap: [4.0, 6.6], track: { x0: 1.55, x1: 3.05, y: 0.12, r: [1.77, 2.83], top: 0.3 }, deck: [4.2, 6.4], near: [1.38, 6.9], far: [3.3, 7.2], bw: { x: 160, z0: -150, z1: 30, top: 1.0 } };
    const SP = { asphalt: pc('#6f6a74'), line: pc('#ece6da'), sand: pc('#c9b49c'), ballast: pc('#9a928c'), sleeper: pc('#c8c4be'), rail: pc('#6e6464'), railTop: pc('#e8dcd0'), weed: pc('#8a9a62'), weedDark: pc('#4e5a48'), weedLit: pc('#e6c27a'),
        yellow: pc('#f2c43a'), black: pc('#2e2a2e'), red: pc('#c93c36'), concrete: pc('#c6beb6'), tetra: pc('#b8aea6'), sea: pc('#5d6f8e') };
    const SSUN = (() => { const d = [0.55, 0.07, 0.83], n = Math.hypot(...d); return d.map((x) => x / n); })();
    const SUN_UV = [232, 497];
    const SEA_STOPS = [[0, '#ffd593'], [0.02, '#fbbd84'], [0.06, '#efa186'], [0.13, '#d49289'], [0.24, '#a9939b'], [0.4, '#7f8aa2'], [0.62, '#647696']];
    const seaSky = (u, v) => {
        const e = (CY - v) / F, du = (u - SUN_UV[0]) / F, dv = (v - SUN_UV[1]) / F, near = Math.exp(-(du * du + dv * dv) / 0.18), wide = Math.exp(-(du * du) / 0.9);
        let c = ramp(SEA_STOPS, clamp(e / (0.6 + 0.25 * (1 - wide))));
        c = mix(c, pc('#ffe2a2'), 0.55 * near * Math.exp(-Math.max(0, e) / 0.12));
        return mix(c, pc('#fff2c8'), 0.6 * Math.exp(-(du * du + dv * dv) / 0.006));
    };
    WD.sea = {
        light: lightMaker({ tint: [1.06, 0.92, 0.82], v0: 0.88, vk: 0.16, vkN: 0.26, warm: '#ffad6a', warmK: 0.34, shade: '#5c5866', shadeK: 0.34, hazeMax: 0.7, hazeD: 600, haze: (p, d) => mix(pc('#e7a88c'), pc('#f3c08e'), clamp(1 - Math.abs((4 - p[2]) / d - 0.5))) }),
        sun: { dir: SSUN, col: pc('#ffad6a'), shadow: { dx: -0.6, dz: -0.9, a: 0.4 } },
        marks: { riku: [LINE.x, 4.1], akane: [1.0, 5.2], crossing: [2.3, 5.3] },
        sky(g, env) {
            skyBed(g, seaSky, 'sea', { a: 0.22 });
            // the sun, just over the horizon, a little flattened, in its halo
            P.glow(g, SUN_UV[0], SUN_UV[1], 150, 110, pc('#ffd79a'), 0.5, 'screen');
            P.path(g, P.oval(SUN_UV[0], SUN_UV[1], 27, 25, 32)); g.fillStyle = css(pc('#fff3d2')); g.fill();
            // the clouds, lit from below by the sun under them: a broken layer of altocumulus high on the
            // left, long bands of stratocumulus lower down, thin bars of stratus along the horizon; every
            // cloudlet's sun side lit (gold and orange near the sun, salmon and rose farther off), its
            // top in the dusk's slate violet, the sky in its thin edges. The upper right is kept clear.
            const clear = (x, y) => x > 930 && y < 360;
            const Ls = (pt) => { const dx = SUN_UV[0] - pt[0], dy = SUN_UV[1] - pt[1], n = Math.hypot(dx, dy) || 1, l = [(dx / n) * 0.75, Math.max(0.55, dy / n), 0.06], m = Math.hypot(...l); return l.map((x) => x / m); };
            const sunK = (pt) => clamp(1 - Math.hypot(pt[0] - SUN_UV[0], (pt[1] - SUN_UV[1]) * 1.6) / 1000);
            // (the cloud's body facing us in the shade, mauve; darker against the bright sky low down)
            const scl = (pt) => { const k = sunK(pt), lo = clamp((pt[1] - 300) / 170) * 0.5; return { deep: mix(mix(pc('#5a5676'), pc('#725c74'), k), pc('#4c4462'), lo), sh: mix(mix(pc('#76698c'), pc('#8e6a80'), k), pc('#62506c'), lo), mid: mix(mix(pc('#a07c94'), pc('#b87a80'), k), pc('#8a6478'), lo), lit: mix(pc('#f29a8c'), pc('#ffae6c'), k), hi: mix(pc('#ffcdb4'), pc('#ffe6a8'), k), rim: 0.4, sky: seaSky(pt[0], pt[1]) }; };
            const band = (seed, y0, y1, size, patches) => skyLayer(g, { seed, y0, y1, size, shrink: 0.55, flat: 0.42, gap: 0.5, step: 0.55, density: 1, clear, L: Ls, k: env.k, patches, c: scl });
            band('js/hi', 120, 280, 96, [[400, 150, 430, 15, -0.03], [720, 214, 330, 13, 0.025], [170, 236, 250, 12, 0.01], [880, 160, 120, 9, 0]]);
            band('js/mid', 290, 430, 120, [[500, 322, 440, 20, -0.02], [130, 362, 290, 17, 0.01], [840, 372, 330, 15, 0.005], [1190, 410, 300, 13, 0], [380, 404, 200, 10, 0]]);
            band('js/low', 430, 500, 110, [[350, 446, 400, 10, 0], [780, 462, 320, 9, 0], [1240, 468, 240, 8, 0]]);
            const tc = (k) => ({ sh: mix(pc('#8a7378'), pc('#a27a72'), k), mid: mix(pc('#b98580'), pc('#d8957a'), k), lit: mix(pc('#f2a874'), pc('#ffd08c'), k), hi: pc('#fff0c0') });
            for (const [x, y, w, th, k, s] of [[330, 470, 520, 7, 1, 's1'], [110, 455, 300, 8, 0.85, 's2'], [780, 488, 320, 5, 0.45, 's5'], [1180, 494, 300, 4, 0.3, 's7']]) { g.save(); g.translate(x, y); cbar(g, w, th, { seed: 'js/' + s, c: tc(k) }); g.restore(); }
            // the sea: below the horizon it gives the sky back, darker, and the sun's road of light on it
            g.save(); g.beginPath(); g.rect(-40, CY, W + 80, H - CY + 40); g.clip();
            for (let v = CY; v < H + 6; v += 4) for (let u = -40; u < W + 40; u += 60) { g.fillStyle = css(mix(seaSky(u + 30, 2 * CY - v - 6), SP.sea, 0.32 + 0.4 * clamp((v - CY) / 160))); g.fillRect(u, v, 61, 4.5); }
            const rr = P.rng('js/glit');
            for (let k = 0; k < 1500; k++) {
                const t = Math.pow(rr(), 1.4), v = CY + 1 + t * 220, spread = 14 + (v - CY) * 0.55, u = SUN_UV[0] + (rr() - 0.5) * 2 * spread * (0.4 + rr()), l = (2 + rr() * 9) * (1 + (v - CY) / 60);
                const a = (1 - t) * 0.85 * Math.exp(-(((u - SUN_UV[0]) / spread) ** 2));
                if (a < 0.05) continue;
                rule(g, [u - l / 2, v], [u + l / 2, v], rr() < 0.3 ? pc('#fff6dc') : pc('#ffc982'), 0.8 + (v - CY) * 0.012, { alpha: a, dry: 0.2 });
            }
            // the long swells' dark troughs across the whole sea
            for (let k = 0; k < 260; k++) { const v = CY + 2 + Math.pow(rr(), 1.3) * 200, u = rr() * W, l = 30 + rr() * 140 * (1 + (v - CY) / 80); rule(g, [u - l / 2, v], [u + l / 2, v + (rr() - 0.5)], mix(SP.sea, pc('#3f4a66'), 0.5), 0.8 + (v - CY) * 0.015, { alpha: 0.35, dry: 0.3 }); }
            g.restore();
            // the island and a ship on the horizon, right (low: the sky's corner above is clear)
            const isl = [[1120, CY + 1]]; for (let u = 1120; u <= 1380; u += 8) isl.push([u, CY - 4 - 16 * Math.sin(((u - 1120) / 260) * Math.PI) ** 0.7 - 3 * P.n1(5, u / 14)]); isl.push([1380, CY + 1]);
            P.area(g, isl, pc('#8c7c88'), { flat: true, wob: 0.3 });
            P.area(g, [[960, CY], [962, CY - 4], [990, CY - 4], [992, CY - 9], [998, CY - 9], [1000, CY - 4], [1004, CY - 4], [1006, CY]], pc('#7c6c78'), { flat: true });
            P.gouache(g, 1);
        },
        ground: (E, z0, z1) => seaGround(E, z0, z1),
        onGround: (g, c, t) => seaGlare(g, c, t),
        items: (E) => seaItems(E),
        live: (rig, zc, t) => seaLive(zc, t),
        fore: (E) => seaFore(E),
    };
    function seaGround(E, z0, z1) {
        const { g } = E, r = P.rng('jsg' + z0), pm = [0.3, 0, (z0 + z1) / 2];
        // the asphalt: worn, patched, sealed cracks; the glare of the low sun along it
        area(g, rect(E.flatY(0, -1.4, 0.95, z0, z1), 0, 1, 0, 1), E.L(SP.asphalt, pm, 0.1), { seed: 'jsg/a' + z0, drift: 0.04, dir: 0, wob: 0.3 });
        for (let k = 0; k < (z1 - z0) * 260; k++) { const p = [lerp(-1.4, 0.95, r()), 0.002, lerp(z0, z1, r())], w = 0.004 + r() * 0.012; E.dab3(p, w, w * 0.5, 0, E.L(r() < 0.5 ? tone(SP.asphalt, 0.12) : tone(SP.asphalt, -0.12), p, 0.1), { alpha: 0.75, seed: k }); }
        for (let k = 0; k < (z1 - z0) * 0.5; k++) { const x = -1.2 + r() * 1.8, z = lerp(z0, z1, r()), pts = []; for (let i = 0; i < 6; i++) pts.push([x + (r() - 0.5) * 0.1 + i * 0.12, 0.003, z + (r() - 0.5) * 0.25]); E.stroke3(pts, 1.6, E.L(pc('#45424a'), pm, -0.2), { alpha: 0.8, t0: 0.6, t1: 0.6 }); }
        if (r() < 0.6) { const z = z0 + r() * (z1 - z0 - 1.4), x = -1 + r() * 1.2, pq = [[x, 0.002, z], [x + 0.9, 0.002, z], [x + 0.9, 0.002, z + 1.3], [x, 0.002, z + 1.3]]; E.fill(pq, E.L(tone(SP.asphalt, -0.05, 0.02), pm, 0), 0.7); E.stroke3([...pq, pq[0]], 1.6, E.L(pc('#45424a'), pm, -0.3), { alpha: 0.7, t0: 0.9, t1: 0.9 }); }
        // (the glare of the low sun on it is laid over the ground on the frame: seaGlare)
        // the edge line, worn through in places; the shoulder of blown sand and grit; the lane's concrete in the gap
        for (let z = z0; z < z1; z += 0.5) { if (r() < 0.12) continue; const zb = Math.min(z1, z + 0.5); E.fill([[0.7, 0.003, z], [0.82, 0.003, z], [0.82, 0.003, zb], [0.7, 0.003, zb]], E.L(SP.line, pm, 0.4), 0.85 + r() * 0.15); }
        area(g, rect(E.flatY(0, 0.84, 1.6, z0, z1), 0, 1, 0, 1), E.L(SP.sand, pm, 0.2), { seed: 'jsg/s' + z0, drift: 0.05, wob: 1.2 });
        for (let k = 0; k < (z1 - z0) * 120; k++) { const p = [lerp(0.84, 1.6, r()), 0.002, lerp(z0, z1, r())], w = 0.006 + r() * 0.015; E.dab3(p, w, w * 0.5, 0, E.L(r() < 0.5 ? tone(SP.sand, 0.15) : tone(SP.sand, -0.15), p, 0.2), { alpha: 0.8, seed: k + 500 }); }
        // beyond the track, the strip of sand and dry grass to the sea wall's capping, its far edge
        area(g, rect(E.flatY(0, 3.0, 6.62, z0, z1), 0, 1, 0, 1), E.L(mix(SP.sand, pc('#8a8660'), 0.45), pm, -0.1), { seed: 'jsg/f' + z0, drift: 0.06, wob: 1.5 });
        for (let k = 0; k < (z1 - z0) * 90; k++) { const p = [lerp(3.4, 6.6, r()), 0.002, lerp(z0, z1, r())], w = 0.03 + r() * 0.06, u = r(); E.dab3(p, w * 2, w * 0.5, 0, E.L(u < 0.4 ? pc('#6e7050') : u < 0.7 ? tone(SP.sand, 0.12) : pc('#b09a6a'), p, u < 0.4 ? -0.4 : 0.3), { alpha: 0.8, seed: k + 900 }); }
        area(g, rect(E.flatY(0, 6.62, 6.95, z0, z1), 0, 1, 0, 1), E.L(SP.concrete, pm, 0.1), { seed: 'jsg/w' + z0, drift: 0.03 });
        for (let z = Math.ceil(z0 / 5) * 5; z < z1; z += 5) E.stroke3([[6.62, 0.003, z], [6.95, 0.003, z]], 1, E.L(pc('#6a6460'), pm, -0.4), { alpha: 0.6 });
        E.stroke3([[6.95, 0.003, z1], [6.95, 0.003, z0]], 1.4, E.L(pc('#ffd8a8'), pm, 1), { alpha: 0.8, t0: 0.2, t1: 0.2 });
        const [ga, gb] = SW.gap;
        if (z1 > ga && z0 < gb) { const za = Math.max(z0, ga + 0.1), zb = Math.min(z1, gb - 0.1); area(g, rect(E.flatY(0, 0.82, 1.6, za, zb), 0, 1, 0, 1), E.L(SP.concrete, pm, 0.2), { seed: 'jsg/l' + z0, drift: 0.03 }); for (let k = 0; k < 3; k++) { const z = lerp(za, zb, (k + 0.5) / 3); E.stroke3([[0.85, 0.003, z], [1.6, 0.003, z + 0.1]], 1, E.L(pc('#6a6460'), pm, -0.3), { alpha: 0.5 }); } }
    }
    // The glare: the low sun given back by the asphalt under its place on the frame (so it stays on the
    // frame as the sun does while the road slides under it), hot near the road's far edge, spreading
    // and fading towards us; the stones of the surface glinting in it, a new set every drawing.
    const ih = (a, b, c) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
    function seaGlare(g, c, t) {
        const zc = c.eye[2], e = c.pt([0.86, 0, zc])[1], u0 = SUN_UV[0];
        g.save(); g.beginPath(); g.rect(-60, e, W + 120, H - e + 60); g.clip();
        P.glow(g, u0 + 50, e + 34, 700, 130, pc('#f2c492'), 0.75);
        P.glow(g, u0 + 10, e + 14, 320, 44, pc('#fff0d6'), 0.8);
        P.glow(g, u0 + 160, e + 80, 1200, 320, pc('#ff9a60'), 0.42, 'screen');
        P.glow(g, u0 + 60, e + 30, 700, 120, pc('#ffbe80'), 0.62, 'screen');
        P.glow(g, u0 + 10, e + 12, 330, 44, pc('#ffe8c0'), 0.75, 'screen');
        P.glow(g, u0, e + 5, 150, 14, pc('#fffaf0'), 0.6, 'screen');
        const fr = Math.round(twos(t) * 12), z0 = Math.floor((zc - 6) / 0.06), z1 = Math.ceil((zc + 9) / 0.06);
        for (let i = z0; i < z1; i++) for (let j = 0; j < 30; j++) {
            if (ih(i, j, 7) > 0.4 || ih(i, j, fr) > 0.35) continue;
            const p = [-1.4 + (j + ih(i, j, 3)) * 0.075, 0.002, (i + ih(i, j, 5)) * 0.06];
            if (c.depth(p) < 1.2) continue;
            const q = c.pt(p), dv = q[1] - e, I = Math.exp(-(((q[0] - u0 - dv * 0.4) / (200 + dv * 2.2)) ** 2)) * Math.exp(-dv / 220);
            if (I < 0.15 || q[0] < -10 || q[0] > W + 10 || q[1] > H + 4) continue;
            const w = 1.2 + ih(i, j, 9) * 2.2 * (1 + dv / 160);
            P.dab(g, q[0], q[1], w * 3.2, Math.max(0.9, w * 0.45), 0, pc(ih(i, j, 11) < 0.5 ? '#ffffff' : '#ffe6b8'), { alpha: Math.min(1, I * 2.2) });
        }
        g.restore();
    }
    function seaItems(E) {
        const T = SW.track, [ga, gb] = SW.gap;
        // ---- the breakwater offshore with its light; the tetrapods' tops along the sea wall
        E.put('s/breakwater', [SW.bw.x, 0, 4], (K) => seaBreakwater(K), [[SW.bw.x - 2, SW.sea - 0.5, SW.bw.z0], [SW.bw.x + 4, 7, SW.bw.z1 + 2]], { at: 4 });
        E.put('s/waves', [60, SW.sea, 4], (K) => seaWaves(K), [[12, SW.sea, -300], [900, SW.sea + 0.1, 300]], { at: 4, mv: { plane: [0, 1, SW.sea] } });
        E.along('s/tetra', 7, SW.sea, 0.3, -80, 80, (K, za, zb) => tetrapods(K, za, zb), { dx: 2.5 });
        // ---- the weeds beyond the track, against the light: low grass, clumps standing up against the sea
        E.along('s/weeds-far', 3.4, 0, 1.4, -60, 60, (K, za, zb) => { tufts(K, 3.35, 0.2, za, zb, 0, 0.2, SEA_WEEDS, { seed: 'jswf' + za, n: 30, lean: 0.25 }); seaClumps(K, 3.2, 3.6, za, zb, 'far', { scale: 1.35, every: 1.7 }); }, { dx: 0.5, pad: 1 });
        // ---- the track: the ballast's top with the sleepers on it (a flat), the rails, the crossing's deck
        // (the ballast's top is drawn before the far rail: its p is set back to the far rail's)
        E.put('s/ballast', [2.95, T.y, 4], (K) => seaBallast(K), [[T.x0, 0, -12], [T.x1, T.y + 0.05, 22]], { at: 4, mv: { plane: [0, 1, T.y] } });
        for (const xr of T.r) E.along('s/rail' + xr, xr, T.y, T.top + 0.02, -60, 60, (K, za, zb) => seaRail(K, xr, za, zb), { dx: 0.1, first: xr });
        E.along('s/shoulder', 1.6, 0, T.y + 0.04, -60, 60, (K, za, zb) => seaShoulder(K, za, zb), { dx: 0.25 });
        E.put('s/deck', [2.3, T.top, (SW.deck[0] + SW.deck[1]) / 2], (K) => seaDeck(K), [[1.2, 0, SW.deck[0]], [3.3, T.top + 0.02, SW.deck[1]]], { mv: { plane: [0, 1, T.top] } });
        for (let i = 0; i < RAMP.n; i++) { const xa = lerp(RAMP.x0, RAMP.x1, i / RAMP.n), xb = lerp(RAMP.x0, RAMP.x1, (i + 1) / RAMP.n); E.put('s/ramp' + i, [(xa + xb) / 2, 0.15, (SW.deck[0] + SW.deck[1]) / 2], (K) => seaRamp(K, i), [[xa, 0, SW.deck[0]], [xb, T.top + 0.02, SW.deck[1]]]); }
        // ---- the crossing's posts: the far one (its back to us), the near one (its face)
        E.put('s/xfar', [SW.far[0], 1.5, SW.far[1]], (K) => crossingPost(K, SW.far, -1), [[SW.far[0] - 0.6, 0, SW.far[1] - 0.8], [SW.far[0] + 0.6, 4.2, SW.far[1] + 0.8]]);
        E.put('s/xnear', [SW.near[0], 1.5, SW.near[1]], (K) => crossingPost(K, SW.near, 1), [[SW.near[0] - 0.6, 0, SW.near[1] - 0.8], [SW.near[0] + 0.6, 4.2, SW.near[1] + 0.8]]);
        // ---- the weeds between the rail and the track: short grass, and clumps of one plant or two with
        // bare gaps between them where the ballast's shoulder and the track show
        E.along('s/weeds', 1.4, 0, 1.2, -60, 60, (K, za, zb) => { for (const [a, b] of [[za, Math.min(zb, ga)], [Math.max(za, gb), zb]]) if (b > a) { tufts(K, 1.36, 0.1, a, b, 0, 0.16, SEA_WEEDS, { seed: 'jsw' + a, n: 34, lean: 0.3 }); seaClumps(K, 1.24, 1.48, a, b, 'near', { scale: 1.15, every: 2.1 }); } }, { dx: 0.35, pad: 1 });
        // ---- the guard pipe, open where the lane crosses (see-through: the track shows between its pipes)
        E.along('s/rail-a', SW.rail, 0, 1.0, -80, ga, (K, za, zb) => pipeRail(K, SW.rail, za, zb, { ends: zb >= ga - 1e-6 ? [ga] : [] }), { dx: 0.3 });
        E.along('s/rail-b', SW.rail, 0, 1.0, gb, 80, (K, za, zb) => pipeRail(K, SW.rail, za, zb, { ends: za <= gb + 1e-6 ? [gb] : [] }), { dx: 0.3 });
    }
    // The coast's weeds in clumps of one plant or two (silver grass, tall goldenrod, evening primrose,
    // dock, fleabane, foxtail) with bare gaps between them, against the low sun. The clumps are set on a
    // grid along the road (one cell every o.every metres, a clump in most), so that a clump is the same
    // wherever the stretch it is painted in begins.
    const SEA_WEEDS = [pc('#3e4638'), pc('#626c4a'), pc('#c4a466')];
    const SEA_CLUMPS = [['susuki', 'foxtail'], ['goldenrod', 'fleabane'], ['primrose', 'foxtail'], ['dock', 'foxtail'], ['fleabane', 'primrose'], ['susuki'], ['goldenrod', 'primrose'], ['susuki', 'goldenrod']];
    function seaClumps(E, x0, x1, za, zb, seed, o = {}) {
        const ev = o.every ?? 2;
        for (let i = Math.floor(za / ev); i * ev < zb; i++) {
            const h = (k) => hsh('jsc' + seed + i + '/' + k);
            if (h(0) < 0.22) continue;
            const zc = (i + 0.15 + h(1) * 0.7) * ev, len = 0.3 + h(2) * 0.7;
            if (zc < za || zc >= zb || onDeck(zc, 0.5) && x0 < 3) continue;
            const kinds = SEA_CLUMPS[Math.floor(h(3) * SEA_CLUMPS.length)], xc = lerp(x0, x1, h(5));
            // (the second plant smaller, beside the first and a little nearer or farther)
            if (kinds[1]) backClump(E, xc + (h(6) - 0.5) * 0.2, zc + (h(7) < 0.5 ? -1 : 1) * len * 0.6, len * 0.6, kinds[1], seed + i + 'b', { scale: (o.scale ?? 1) * 0.85 });
            backClump(E, xc, zc, len, kinds[0], seed + i, { scale: o.scale ?? 1 });
        }
    }
    // A clump of one weed against the low sun, massed as a background painter masses it: the dark heap
    // of its leaves at the foot, its stems and leaves standing out of it, its flowers or seed heads on
    // top; every edge towards the sun (the left) with a hot rim, the light through thin leaves and
    // plumes; its shadow thrown towards us. (Sizes in metres: real plants, at their real size.)
    function backClump(E, x, zc, len, kind, seed, o = {}) {
        // (strokes and leaves drawn about twice their width in life, as a background painter draws them to read)
        const { g, c } = E, r = P.rng('jbc' + seed), p0 = [x, 0.3, zc], s = E.sc(p0), W = (m) => Math.max(1.2, s * m * 1.9), sc = o.scale ?? 1;
        const dk = E.L(pc('#2c3226'), p0, -0.9), md = E.L(pc('#4c5636'), p0, -0.4), tr = E.L(pc('#a8ac52'), p0, 0.5), rim = E.L(pc('#ffb26e'), p0, 1), hot = E.L(pc('#ffe6b4'), p0, 1);
        const H = { susuki: 1.15, goldenrod: 1.0, primrose: 0.72, dock: 0.8, fleabane: 0.62, foxtail: 0.45 }[kind] * (0.8 + r() * 0.35) * sc;
        const z0 = zc - len / 2, z1 = zc + len / 2, P2 = (p) => c.pt(p);
        // a blade or a stem through points of the plan, its rim on the sun's side
        const blade = (pts, w, col, rk = 0.5) => { E.stroke3(pts, w, col, { t0: 1, t1: 0.08, seed: seed + w + pts[0][2] }); if (r() < rk) E.stroke3(pts.slice(1).map(([a, b, cc]) => [a, b + 0.004, cc + w / s * 0.45]), Math.max(0.8, w * 0.38), rim, { t0: 0.6, t1: 0.05, alpha: 0.95 }); };
        const leaf = (p, ang, l, w, col) => { const q = P2(p), dx = Math.cos(ang) * l * s * 1.2, dy = -Math.sin(ang) * l * s * 1.2; w *= 1.8; P.dab(g, q[0] + dx / 2, q[1] + dy / 2, Math.max(2, l * s * 1.2), Math.max(1.4, w * s), -ang, col, { seed: seed + p[1] }); P.stroke(g, [[q[0] + dx * 0.1, q[1] + dy * 0.1 - w * s * 0.3], [q[0] + dx * 0.9, q[1] + dy * 0.9 - w * s * 0.1]], Math.max(0.7, w * s * 0.3), rim, { alpha: 0.75, t0: 0.4, t1: 0.1 }); };
        // the shadow, thrown towards us and to the right (the sun is ahead, on the left)
        for (let k = 0; k < 7; k++) { const z = lerp(z0, z1, (k + 0.5) / 7), l = H * (0.5 + r() * 0.5); E.stroke3([[x, 0.001, z], [x - l * 0.22, 0.001, z - l * 0.34]], Math.max(2, s * 0.05), E.L(pc('#6a5a50'), p0, -1), { alpha: 0.22, t0: 0.9, t1: 0.2, seed: seed + 'sh' + k }); }
        // the foot: a dark heap of leaves, then short blades out of it
        for (let k = 0, n = Math.round(len * 10 + 4); k < n; k++) { const z = lerp(z0, z1, r()), q = P2([x + (r() - 0.5) * 0.1, H * (0.04 + r() * 0.08), z]), w = s * (0.08 + r() * 0.1); P.dab(g, q[0], q[1], w, w * (0.5 + r() * 0.3), (r() - 0.5) * 0.6, r() < 0.7 ? dk : md, { seed: seed + 'm' + k }); }
        for (let k = 0, n = Math.round(len * 60 + 14); k < n; k++) {
            const z = lerp(z0, z1, r()), xx = x + (r() - 0.5) * 0.16, h = H * (0.15 + r() * 0.28), ln = (r() - 0.5) * 0.5;
            blade([[xx, 0, z], [xx, h * 0.6, z + ln * h * 0.3], [xx, h, z + ln * h * 0.8]], W(0.014), r() < 0.65 ? dk : md, 0.35);
        }
        const top = (p, a, l) => [p[0], p[1] + Math.cos(a) * l, p[2] + Math.sin(a) * l];
        if (kind === 'susuki') {
            // a fountain of long blades arching out and over, the flowering stems standing out of it with their plumes, lit through
            for (let k = 0, n = 16 + Math.floor(r() * 12); k < n; k++) {
                const z = lerp(z0, z1, 0.2 + r() * 0.6), xx = x + (r() - 0.5) * 0.1, a = (r() - 0.5) * 1.6, l = H * (0.55 + r() * 0.4), pts = [];
                for (let j = 0; j <= 6; j++) { const u = j / 6, aa = a * (0.3 + u * 1.2); pts.push([xx, l * Math.sin(Math.PI / 2 * u + 0.15) * (1 - 0.35 * Math.abs(a) * u * u), z + Math.sin(aa) * l * u * 0.7]); }
                blade(pts, W(0.011), r() < 0.45 ? dk : r() < 0.8 ? md : tr, 0.6);
            }
            for (let k = 0, n = 4 + Math.floor(r() * 6); k < n; k++) {
                const z = lerp(z0, z1, 0.25 + r() * 0.5), a = (r() - 0.55) * 0.5, l = H * (0.95 + r() * 0.3), b = [x, 0, z], tp = top(b, a, l);
                blade([b, top(b, a * 0.4, l * 0.5), tp], W(0.004), md, 0.8);
                for (let j = 0; j < 11; j++) {
                    const f = 0.02 + j * 0.016, base = top(b, a, l - f), d = (j % 2 ? 1 : -1) * (0.3 + r() * 0.5) + a * 1.5, ll = 0.1 + r() * 0.1, e = [base[0], base[1] - ll * 0.75, base[2] + Math.sin(d) * ll * 0.7];
                    E.stroke3([base, [base[0], base[1] - ll * 0.2, base[2] + Math.sin(d) * ll * 0.35], e], W(0.006), E.L(pc('#e8c8a8'), p0, 0.3), { t0: 0.8, t1: 0.2, alpha: 0.9, seed: seed + k + 'p' + j });
                    E.stroke3([base, e].map(([a1, b1, c1]) => [a1, b1 + 0.006, c1 + 0.004]), W(0.0025), hot, { t0: 0.6, t1: 0.1, alpha: 0.85 });
                }
            }
        } else if (kind === 'goldenrod') {
            // stiff stems leafy to the top, the flower heads arching out in a yellow plume, lit at their edge
            for (let k = 0, n = 3 + Math.floor(r() * 4); k < n; k++) {
                const z = lerp(z0, z1, r()), a = (r() - 0.5) * 0.3, l = H * (0.8 + r() * 0.3), b = [x, 0, z];
                blade([b, top(b, a, l * 0.5), top(b, a, l)], W(0.006), dk, 0.8);
                for (let j = 0; j < 9; j++) { const p = top(b, a, l * (0.2 + j * 0.065)); leaf(p, Math.PI / 2 + (j % 2 ? 0.9 : -0.9) + a, 0.08, 0.014, j % 3 ? md : dk); }
                // the plume: branches longer low down, arching out and over to one side, the florets
                // crowded along their upper sides (a cone leaning with the wind), its sun side lit
                const side = r() < 0.5 ? 1 : -1, tp = top(b, a, l);
                for (let j = 0; j < 11; j++) {
                    const u = j / 10, p = top(b, a, l * (0.7 + u * 0.3)), ll = 0.05 + 0.13 * (1 - u) * (0.7 + r() * 0.5), sd = j % 3 === 2 ? -side : side;
                    const m1 = [p[0], p[1] + ll * 0.35, p[2] + sd * ll * 0.5], e = [p[0], p[1] + ll * 0.18 - ll * 0.25 * (1 - u), p[2] + sd * ll];
                    E.stroke3([p, m1, e], W(0.0025), md, { t0: 0.6, t1: 0.3, seed: seed + k + 'gb' + j });
                    for (let m = 0; m < 7; m++) {
                        const v = 0.15 + m * 0.13, f = v < 0.5 ? [lerp(p[0], m1[0], v * 2), lerp(p[1], m1[1], v * 2), lerp(p[2], m1[2], v * 2)] : [lerp(m1[0], e[0], v * 2 - 1), lerp(m1[1], e[1], v * 2 - 1), lerp(m1[2], e[2], v * 2 - 1)], q = P2([f[0], f[1] + 0.01, f[2] + (r() - 0.5) * 0.015]);
                        P.dab(g, q[0], q[1], W(0.016), W(0.011), r(), E.L(pc('#c08a28'), f, -0.4), { seed: seed + k + j + m });
                        if (r() < 0.55) P.dab(g, q[0] - W(0.004), q[1] - W(0.004), W(0.009), W(0.006), 0, E.L(pc('#ffd468'), f, 1), { alpha: 0.95, seed: seed + k + j + m + 'l' });
                    }
                }
                const qt = P2(tp); P.dab(g, qt[0], qt[1] - W(0.01), W(0.014), W(0.03), 0, E.L(pc('#c08a28'), tp, -0.3));
            }
        } else if (kind === 'primrose') {
            // straight stems with narrow leaves, the four-petalled yellow flowers open at dusk, buds above them
            for (let k = 0, n = 3 + Math.floor(r() * 3); k < n; k++) {
                const z = lerp(z0, z1, r()), a = (r() - 0.5) * 0.25, l = H * (0.75 + r() * 0.3), b = [x, 0, z];
                blade([b, top(b, a, l * 0.5), top(b, a, l)], W(0.005), md, 0.8);
                for (let j = 0; j < 8; j++) leaf(top(b, a, l * (0.12 + j * 0.09)), Math.PI / 2 + (j % 2 ? 1.1 : -1.1), 0.075, 0.013, j % 2 ? dk : md);
                for (let j = 0; j < 2 + Math.floor(r() * 2); j++) {
                    const f = top(b, a, l * (0.84 - j * 0.09)), ff = [f[0] - 0.02, f[1] + 0.01, f[2] + (j % 2 ? 0.035 : -0.035)], q = P2(ff), R = s * 0.022;
                    for (let m = 0; m < 4; m++) { const an = (m / 4) * 6.28 + 0.5; P.dab(g, q[0] + Math.cos(an) * R * 0.5, q[1] + Math.sin(an) * R * 0.38, R * 0.95, R * 0.75, an, E.L(pc('#f0c838'), ff, 0.2), { seed: seed + k + j + m }); }
                    P.dab(g, q[0] - R * 0.25, q[1] - R * 0.3, R * 0.8, R * 0.45, 0, E.L(pc('#fff2a0'), ff, 1), { alpha: 0.85 });
                    P.dab(g, q[0], q[1], R * 0.3, R * 0.3, 0, E.L(pc('#c89a20'), ff, -0.3));
                }
                for (let j = 0; j < 3; j++) { const p = top(b, a, l * (0.93 + j * 0.03)), q = P2(p); P.dab(g, q[0] + (j - 1) * W(0.012), q[1], W(0.008), W(0.022), (j - 1) * 0.3, E.L(pc('#8a9a48'), p, 0), { seed: seed + k + 'bd' + j }); }
            }
        } else if (kind === 'dock') {
            // big wavy leaves at its foot, the stems branching into rust-red seed spikes
            for (let k = 0; k < 6; k++) { const z = lerp(z0, z1, r()); leaf([x, 0.02, z], Math.PI / 2 + (r() - 0.5) * 1.8, 0.22 + r() * 0.1, 0.06, k % 2 ? dk : md); }
            for (let k = 0, n = 1 + Math.floor(r() * 3); k < n; k++) {
                const z = lerp(z0, z1, 0.3 + r() * 0.4), a = (r() - 0.5) * 0.3, l = H * (0.85 + r() * 0.25), b = [x, 0, z];
                blade([b, top(b, a, l * 0.5), top(b, a, l)], W(0.007), E.L(pc('#7a4a38'), p0, -0.4), 0.8);
                for (let j = 0; j < 4; j++) {
                    const p = top(b, a, l * (0.55 + j * 0.1)), d = (j % 2 ? 1 : -1) * 0.5, ll = 0.16 - j * 0.02, e = top(p, a + d, ll);
                    E.stroke3([p, e], W(0.004), E.L(pc('#7a4a38'), p0, -0.4), { t0: 0.7, t1: 0.4 });
                    for (let m = 0; m < 8; m++) { const f = top(p, a + d, ll * (0.2 + m * 0.11)), q = P2(f); P.dab(g, q[0], q[1], W(0.016), W(0.012), 0, E.L(pc('#8e3e28'), f, -0.4), { seed: seed + k + j + m }); if (m % 2) P.dab(g, q[0] - W(0.006), q[1] - W(0.003), W(0.007), W(0.007), 0, E.L(pc('#ff8a50'), f, 1), { alpha: 0.85 }); }
                }
            }
        } else if (kind === 'fleabane') {
            // branched stems, a spray of small white daisies with yellow middles, their rays lit through
            for (let k = 0, n = 3 + Math.floor(r() * 3); k < n; k++) {
                const z = lerp(z0, z1, r()), a = (r() - 0.5) * 0.3, l = H * (0.75 + r() * 0.3), b = [x, 0, z], tp = top(b, a, l);
                blade([b, top(b, a, l * 0.5), tp], W(0.004), md, 0.7);
                for (let j = 0; j < 4; j++) leaf(top(b, a, l * (0.15 + j * 0.13)), Math.PI / 2 + (j % 2 ? 1.2 : -1.2), 0.06, 0.012, md);
                for (let j = 0; j < 7; j++) {
                    const f = top(top(b, a, l * (0.78 + r() * 0.15)), (r() - 0.5) * 2.2, 0.04 + r() * 0.09), q = P2(f), R = s * 0.017;
                    E.stroke3([top(b, a, l * 0.8), f], W(0.002), md, { t0: 0.5, t1: 0.4 });
                    P.dab(g, q[0], q[1], R * 2, R * 1.4, 0, E.L(pc('#f2ece8'), f, 0.3), { seed: seed + k + 'f' + j });
                    P.dab(g, q[0] - R * 0.4, q[1] - R * 0.3, R * 1.2, R * 0.7, 0, pc('#fffaf0'), { alpha: 0.8 });
                    P.dab(g, q[0], q[1], R * 0.7, R * 0.6, 0, E.L(pc('#e8b830'), f, 0.2));
                }
            }
        } else if (kind === 'foxtail') {
            // arching stems, their bristly heads nodding, haloed where the sun comes through the bristles
            for (let k = 0, n = 5 + Math.floor(r() * 6); k < n; k++) {
                const z = lerp(z0, z1, r()), a = (r() - 0.5) * 1.0, l = H * (0.7 + r() * 0.35), b = [x, 0, z], m = top(b, a * 0.5, l * 0.6), tp = top(m, a * 1.6, l * 0.4);
                blade([b, m, tp], W(0.004), r() < 0.5 ? md : dk, 0.7);
                const e = top(tp, a * 2.4 + (a > 0 ? 0.6 : -0.6), 0.08), q = P2(tp), qe = P2(e);
                P.stroke(g, [q, qe], W(0.028), E.L(pc('#e8d4a0'), tp, 0.4), { t0: 0.7, t1: 0.35, alpha: 0.55, seed: seed + k + 'hh' });
                P.stroke(g, [q, qe], W(0.016), E.L(pc('#a6a46a'), tp, -0.2), { t0: 0.8, t1: 0.3, seed: seed + k + 'h' });
                P.stroke(g, [[q[0] - W(0.008), q[1] - W(0.006)], [qe[0] - W(0.008), qe[1] - W(0.006)]], W(0.005), hot, { t0: 0.5, t1: 0.3, alpha: 0.9 });
            }
        }
    }
    // The white guard pipe of a coast road (traits from photographs: three steel pipes on round posts
    // every 2 m, the posts capped, a coupler where each pipe meets a post, an orange round reflector
    // on every other post, rust at the feet): see-through, the track shows between its pipes (set at
    // heights where they do not lie along the rails' heads from his eye). Against
    // the light: the paint in the warm shade, a hot line along the pipes' tops and the posts' left edges.
    function pipeRail(E, x, za, zb, o = {}) {
        const { g, c } = E, pm = [x, 0.6, (za + zb) / 2], s = E.sc(pm), k0 = o.k ?? -0.55, white = pc('#eeece6'), rim = pc('#ffc28a'), r = P.rng('jpr' + x + '/' + za);
        const ys = [0.5, 0.74, 0.98], R = 0.024, top = 1.04, wp = Math.max(1.2, s * R * 2), ends = o.ends ?? [];
        const posts = []; for (let z = Math.ceil(za / 2) * 2; z <= zb + 1e-6; z += 2) posts.push(z);
        for (const z of ends) if (!posts.some((q) => Math.abs(q - z) < 0.3)) posts.push(z);
        const post = (z) => {
            const a = c.pt([x + 0.02, 0, z]), b = c.pt([x + 0.02, top, z]), w = Math.max(1.4, s * 0.061);
            rule(g, a, b, E.L(white, pm, k0 - 0.1), w, { taper: false, dry: 0.08, seed: z });
            rule(g, [a[0] + w * 0.3, a[1]], [b[0] + w * 0.3, b[1]], E.L(white, pm, k0 - 0.9), w * 0.35, { taper: false, alpha: 0.6 });
            rule(g, [a[0] - w * 0.36, a[1]], [b[0] - w * 0.36, b[1]], E.L(rim, pm, 0.7), Math.max(0.7, w * 0.2), { taper: false, alpha: 0.85, dry: 0.3 });
            // its cap, lit on top; rust and the sand's grime at its foot
            P.dab(g, b[0], b[1], w * 1.35, w * 0.5, 0, E.L(white, pm, k0 + 0.2), { seed: z + 1 });
            P.dab(g, b[0] - w * 0.15, b[1] - w * 0.14, w * 0.9, w * 0.22, 0, E.L(rim, pm, 0.9), { alpha: 0.9, seed: z + 2 });
            E.stroke3([[x + 0.02, 0.01, z], [x + 0.02, 0.06 + r() * 0.12, z]], Math.max(1, w * 0.8), E.L(pc('#946048'), pm, -0.3), { alpha: 0.55, t0: 1, t1: 0.3 });
            if (r() < 0.6) E.stroke3([[x + 0.02, 0.5 + r() * 0.3, z], [x + 0.02, 0.3 + r() * 0.1, z]], Math.max(0.6, w * 0.3), E.L(pc('#a8705a'), pm, -0.2), { alpha: 0.4, t0: 0.6, t1: 0.1 });
            if (Math.round(z / 2) % 2 === 0) {
                const p = [x - 0.02, top + 0.13, z], q = c.pt(p), RR = s * 0.05;
                rule(g, b, [q[0], q[1] + RR], E.L(pc('#8e8a84'), pm, k0), Math.max(0.8, s * 0.012), { taper: false });
                P.path(g, P.oval(q[0], q[1], RR, RR, 16)); g.fillStyle = css(E.L(pc('#33302f'), p, k0)); g.fill();
                P.path(g, P.oval(q[0], q[1], RR * 0.78, RR * 0.78, 16)); g.fillStyle = css(E.L(pc('#e88a3a'), p, 0.1)); g.fill();
                P.dab(g, q[0] - RR * 0.3, q[1] - RR * 0.28, RR * 0.45, RR * 0.3, -0.5, pc('#ffe6c0'), { alpha: 0.7 });
                P.stroke(g, [[q[0] - RR * 0.98, q[1] + RR * 0.2], [q[0] - RR * 0.6, q[1] - RR * 0.75], [q[0] + RR * 0.1, q[1] - RR]], Math.max(0.8, RR * 0.14), E.L(rim, p, 1), { t0: 0.3, t1: 0.3 });
            }
        };
        posts.sort((a, b) => b - a).forEach(post);
        // the pipes (on the road side of the posts): the shade side we see, the dark underside, the hot top
        for (const y of ys) {
            const A = c.pt([x - 0.03, y, zb]), B = c.pt([x - 0.03, y, za]);
            rule(g, A, B, E.L(white, pm, k0), wp, { taper: false, dry: 0.05, seed: y * 10 });
            rule(g, [A[0], A[1] + wp * 0.3], [B[0], B[1] + wp * 0.3], E.L(white, pm, k0 - 1), wp * 0.36, { taper: false, alpha: 0.7, dry: 0.1 });
            rule(g, [A[0], A[1] - wp * 0.36], [B[0], B[1] - wp * 0.36], E.L(rim, pm, 0.9), Math.max(0.7, wp * 0.22), { taper: false, alpha: 0.9, dry: 0.35, seed: y * 10 + 1 });
            // rust weeping from its joints, salt grime along its underside
            for (let z = Math.ceil(za / 4) * 4 + 1; z < zb; z += 4) { const q = c.pt([x - 0.03, y, z]); rule(g, [q[0], q[1] - wp * 0.5], [q[0], q[1] + wp * 0.5], E.L(white, pm, k0 - 0.6), Math.max(0.6, s * 0.006), { taper: false, alpha: 0.7 }); if (r() < 0.6) rule(g, [q[0] + 1, q[1] + wp * 0.4], [q[0] + 1 + (r() - 0.5) * 2, q[1] + wp * (1.2 + r() * 1.5)], E.L(pc('#9c6650'), pm, -0.3), Math.max(0.6, s * 0.005), { alpha: 0.5 }); }
            for (let k = 0; k < (zb - za) * 2; k++) { const q = c.pt([x - 0.03, y, lerp(za, zb, r())]); P.dab(g, q[0], q[1] + wp * 0.25, s * (0.02 + r() * 0.04), wp * 0.25, 0, E.L(pc('#b4a69a'), pm, k0 - 0.4), { alpha: 0.4, seed: k + y }); }
            // the couplers where it meets a post; its end capped round where the rail stops
            for (const z of posts) { const q = c.pt([x - 0.03, y, z]); P.dab(g, q[0], q[1], Math.max(2, s * 0.06), wp * 1.35, 0, E.L(white, pm, k0 - 0.25), { seed: z + y }); P.dab(g, q[0] - s * 0.012, q[1] - wp * 0.45, Math.max(1, s * 0.03), wp * 0.3, 0, E.L(rim, pm, 0.8), { alpha: 0.8 }); }
            for (const z of ends) { const q = c.pt([x - 0.03, y, z]); P.dab(g, q[0], q[1], wp * 1.15, wp * 1.15, 0, E.L(white, pm, k0 - 0.3)); P.dab(g, q[0] - wp * 0.2, q[1] - wp * 0.25, wp * 0.5, wp * 0.4, 0, E.L(rim, pm, 0.8), { alpha: 0.85 }); }
        }
    }
    // the sea's near things: a delineator (a white post with its round orange reflector) as the bar
    // starts, a clump of beach grass with evening primrose in it as it ends, both against the sun
    function seaFore(E) {
        E.put('s/fore-post', [-1.8, 0.55, 1.2], () => forePost(E, -1.8, 1.2, { w: 0.09, h: 1.0, col: pc('#efece6'), k: -0.8, litSide: -1, rim: pc('#ffc48a'), disc: [pc('#ff9238'), 1.13, 0.05] }), [[-1.9, 0, 1.05], [-1.6, 1.25, 1.35]]);
        E.put('s/fore-grass', [-1.85, 0.6, 7.2], () => foreGrass(E, -1.85, 7.2, { seed: 'sfg', n: 95, h: 1.15, blade: 0.014, lean: 0.35, cols: [pc('#3a4234'), pc('#58644a'), pc('#a89464')], rim: pc('#ffb878'), plume: 0.12, flowers: [pc('#f8d448'), 7], L: [-0.8, -0.3, 0.3] }), [[-2.1, 0, 6.7], [-1.6, 1.4, 7.7]]);
    }
    function seaBreakwater(E) {
        const { g, c } = E, B = SW.bw, pm = [B.x, 0, 4], top = SW.sea + B.top + 1.6;
        // its body (concrete in the shade, the sun behind it), the tetrapods piled on its seaward side, the light at its end
        const face = E.faceX(B.x, B.z0, B.z1, SW.sea, top);
        area(g, rect(face, 0, 1, 0, 1), E.L(pc('#8c7f86'), pm, -0.5), { seed: 'jsb', drift: 0.03 });
        rule(g, face(0, 1), face(1, 1), E.L(pc('#ffcf96'), pm, 0.9), 1.4, { alpha: 0.9 });
        const r = P.rng('jsbt');
        for (let z = B.z0; z < B.z1; z += 1.3) { const p = c.pt([B.x + 2, top + 0.3 + r() * 0.6, z]); P.dab(g, p[0], p[1], 6 + r() * 6, 4 + r() * 3, r(), E.L(pc('#7c7078'), pm, -0.6), { seed: z }); }
        // the light: a small red tower with its gallery, the stairs' rail
        const lx = B.x, lz = B.z1 - 1.5, a = c.pt([lx, top, lz]), b = c.pt([lx, top + 6, lz]), s = E.sc([lx, top, lz]);
        P.area(g, [[a[0] - s * 0.7, a[1]], [b[0] - s * 0.5, b[1]], [b[0] + s * 0.5, b[1]], [a[0] + s * 0.7, a[1]]], E.L(pc('#c4453e'), pm, -0.4), { flat: true });
        P.area(g, [[a[0] + s * 0.1, a[1]], [b[0] + s * 0.1, b[1]], [b[0] + s * 0.5, b[1]], [a[0] + s * 0.7, a[1]]], E.L(pc('#c4453e'), pm, -1), { flat: true, alpha: 0.7 });
        rule(g, [a[0] - s * 0.7, a[1]], [b[0] - s * 0.5, b[1]], pc('#ffb27a'), 1, { alpha: 0.8 });
        P.area(g, [[b[0] - s * 0.8, b[1]], [b[0] + s * 0.8, b[1]], [b[0] + s * 0.8, b[1] - s * 0.25], [b[0] - s * 0.8, b[1] - s * 0.25]], E.L(pc('#e8e2da'), pm, -0.3), { flat: true });
        P.area(g, [[b[0] - s * 0.35, b[1] - s * 0.25], [b[0] + s * 0.35, b[1] - s * 0.25], [b[0] + s * 0.3, b[1] - s * 1.1], [b[0] - s * 0.3, b[1] - s * 1.1]], E.L(pc('#e8e2da'), pm, -0.2), { flat: true });
        P.dab(g, b[0], b[1] - s * 1.25, s * 0.35, s * 0.2, 0, E.L(pc('#c4453e'), pm, -0.4));
        // its reflection, long and broken
        for (let k = 0; k < 10; k++) { const y = SW.sea - 0.3 - k * 0.5, p = c.pt([lx, y, lz]); rule(g, [p[0] - s * 0.6, p[1]], [p[0] + s * 0.6, p[1]], pc('#a8463e'), 1.3, { alpha: 0.5 - k * 0.04 }); }
    }
    function seaWaves(E) {
        const { g, c } = E, r = P.rng('jsw'), pm = [60, SW.sea, 4];
        // the chop near the shore: crests catching the light on their sea side, troughs in shade (they move with the water)
        for (let x = 12.5; x < 600; x *= 1.025) {
            const d = dep(x), s = F / d;
            for (let k = 0; k < 6 + 30 / (1 + d / 40); k++) {
                const u = -80 + r() * (W + 160), p = [x, SW.sea, 4 - ((u - CX) * d) / F], q = c.pt(p), l = s * (0.6 + r() * 2.5);
                rule(g, [q[0] - l / 2, q[1]], [q[0] + l / 2, q[1] + (r() - 0.5)], r() < 0.55 ? mix(SP.sea, pc('#363c58'), 0.4) : mix(pc('#e9a27e'), SP.sea, 0.3 + 0.5 * clamp(Math.abs(u - SUN_UV[0]) / 700)), Math.max(0.7, s * 0.05), { alpha: 0.5, dry: 0.3 });
            }
        }
    }
    function tetrapods(E, za, zb) {
        // concrete tetrapods piled against the sea wall, their tops over its edge: four stubby legs each, shaded
        const { g, c } = E, r = P.rng('jst' + za);
        for (let z = za; z < zb; z += 1.1) {
            const x = 5 + r() * 3.5, y = -0.6 + r() * 0.55, p = [x, y, z + r() * 0.8], q = c.pt(p), s = E.sc(p), col = E.L(SP.tetra, p, -0.55);
            for (let i = 0; i < 4; i++) {
                const a = r() * 6.28 + i * 1.57, l = s * (0.45 + r() * 0.2), e = [q[0] + Math.cos(a) * l, q[1] + Math.sin(a) * l * 0.6 - (i === 0 ? l * 0.5 : 0)];
                P.stroke(g, [q, e], s * 0.3, i % 2 ? col : tone(col, -0.08), { t0: 1, t1: 0.75, seed: z * 10 + i });
                P.dab(g, e[0], e[1], s * 0.13, s * 0.1, a, E.L(SP.tetra, p, Math.cos(a) < 0 ? 0.6 : -0.7), { seed: z * 10 + i + 5 });
            }
            rule(g, [q[0] - s * 0.3, q[1] - s * 0.12], [q[0] + s * 0.05, q[1] - s * 0.18], pc('#ffc48e'), Math.max(0.8, s * 0.05), { alpha: 0.7 });
            for (let k = 0; k < 3; k++) P.dab(g, q[0] + (r() - 0.5) * s * 0.6, q[1] + (r() - 0.3) * s * 0.3, s * 0.05, s * 0.03, 0, E.L(pc('#5f6a5a'), p, -0.6), { alpha: 0.6 });
        }
    }
    function seaBallast(E) {
        const { g, c } = E, T = SW.track, pm = [2.3, T.y, 4], r = P.rng('jsba');
        const q = (u, v) => c.pt([lerp(T.x0, T.x1, v), T.y, lerp(22, -12, u)]);
        area(g, rect(q, 0, 1, 0, 1), E.L(SP.ballast, pm, 0.1), { seed: 'jsba', drift: 0.05 });
        for (let k = 0; k < 9000; k++) { const p = [lerp(T.x0, T.x1, r()), T.y + 0.002, lerp(-12, 22, r())], w = 0.015 + r() * 0.03; E.dab3(p, w, w * 0.6, r() * 3, E.L(r() < 0.4 ? tone(SP.ballast, 0.18) : r() < 0.6 ? tone(SP.ballast, -0.2, 0.04) : pc('#a8826c'), p, r() < 0.5 ? 0.4 : -0.4), { alpha: 0.85, seed: k }); }
        // the sleepers: concrete, every 0.62 m, each with its fastenings' clips by the rails; rust stain under the rails
        for (let z = -12; z < 22; z += 0.62) {
            if (z > SW.deck[0] - 0.3 && z < SW.deck[1] + 0.3) continue;
            const s0 = [[1.66, T.y + 0.003, z - 0.1], [2.94, T.y + 0.003, z - 0.1], [2.94, T.y + 0.003, z + 0.1], [1.66, T.y + 0.003, z + 0.1]];
            E.fill(s0, E.L(SP.sleeper, pm, 0.05));
            E.fill([[1.66, T.y + 0.004, z + 0.07], [2.94, T.y + 0.004, z + 0.07], [2.94, T.y + 0.004, z + 0.1], [1.66, T.y + 0.004, z + 0.1]], E.L(SP.sleeper, pm, -0.7), 0.8);
            for (const xr of T.r) { E.fill([[xr - 0.12, T.y + 0.005, z - 0.1], [xr + 0.12, T.y + 0.005, z - 0.1], [xr + 0.12, T.y + 0.005, z + 0.1], [xr - 0.12, T.y + 0.005, z + 0.1]], E.L(pc('#9a6a52'), pm, -0.2), 0.45); for (const dx of [-0.1, 0.1]) E.dab3([xr + dx, T.y + 0.01, z], 0.03, 0.02, 0, E.L(pc('#3e3a3c'), pm, 0), { seed: z * 10 + dx }); }
        }
    }
    // A rail as it is seen from beside the track at the height of an eye: the foot's flange on the
    // sleepers, the web set back in the shadow under the head, the head's side and its running band
    // on top polished by the wheels and catching the sun; at every sleeper its fastening (the clip
    // bent over the foot, the shoulder it springs from), rust run down the web. Not over the deck.
    const SLEEPER = (k) => -12 + k * 0.62;
    const onDeck = (z, pad = 0.3) => z > SW.deck[0] - pad && z < SW.deck[1] + pad;
    function seaRail(E, xr, za, zb) {
        const T = SW.track, pm = [xr, T.top, (za + zb) / 2], s = E.sc(pm), { g, c } = E, y0 = T.y + 0.03, r = P.rng('jsr' + xr + '/' + za), W = (m) => Math.max(0.8, s * m);
        const runs = [[za, Math.min(zb, SW.deck[0])], [Math.max(za, SW.deck[1]), zb]].filter(([a, b]) => b > a);
        for (const [a, b] of runs) {
            const foot = E.faceX(xr - 0.065, a, b, y0, y0 + 0.02), web = E.faceX(xr - 0.012, a, b, y0 + 0.02, T.top - 0.045), head = E.faceX(xr - 0.035, a, b, T.top - 0.045, T.top);
            poly(g, rect(foot, 0, 1, 0, 1), E.L(pc('#6a5e5a'), pm, -0.3));
            rule(g, foot(0, 0.9), foot(1, 0.9), E.L(pc('#b89484'), pm, 0.4), W(0.007), { taper: false, alpha: 0.85 });
            poly(g, rect(web, 0, 1, 0, 1), E.L(pc('#4a3e40'), pm, -0.9));
            for (let k = 0; k < (b - a) * 4; k++) { const u = r(); rule(g, web(u, 0.95), web(u + (r() - 0.5) * 0.004, 0.1 + r() * 0.5), E.L(pc('#8a4c3a'), pm, -0.4), W(0.004 + r() * 0.006), { alpha: 0.45, dry: 0.4 }); }
            poly(g, rect(head, 0, 1, 0, 1), E.L(pc('#7c6c68'), pm, -0.35));
            rule(g, head(0, 0.04), head(1, 0.04), E.L(pc('#2a2426'), pm, -1), W(0.009), { taper: false, alpha: 0.85 });
            rule(g, head(0, 0.7), head(1, 0.7), E.L(pc('#a08e86'), pm, 0), W(0.005), { taper: false, alpha: 0.6, dry: 0.3 });
            line3(E, [xr, T.top + 0.002, b], [xr, T.top + 0.002, a], E.L(pc('#ffe4b8'), pm, 1), W(0.03), { taper: false, dry: 0.15 });
            line3(E, [xr - 0.02, T.top + 0.003, b], [xr - 0.02, T.top + 0.003, a], pc('#fff6e2'), W(0.008), { taper: false, alpha: 0.8, dry: 0.4 });
            // the fastenings, one at each sleeper on this side of the rail
            for (let k = Math.ceil((a + 12) / 0.62); SLEEPER(k) < b; k++) {
                const z = SLEEPER(k); if (onDeck(z)) continue;
                const q0 = c.pt([xr - 0.1, y0 + 0.005, z - 0.035]), q1 = c.pt([xr - 0.1, y0 + 0.005, z + 0.035]), qa = c.pt([xr - 0.055, y0 + 0.03, z]);
                P.dab(g, (q0[0] + q1[0]) / 2, q0[1] - W(0.012), Math.abs(q1[0] - q0[0]) * 1.4, W(0.04), 0, E.L(pc('#7a746e'), pm, -0.4), { seed: 'jsf' + k });
                P.stroke(g, [[q1[0], q1[1] - W(0.02)], [qa[0], qa[1] - W(0.01)], [q0[0], q0[1] - W(0.03)], [q0[0] - W(0.01), q0[1] - W(0.005)]], W(0.012), E.L(pc('#a8a29a'), pm, -0.1), { t0: 0.8, t1: 0.8, seed: 'jsc' + k });
                P.stroke(g, [[q1[0], q1[1] - W(0.026)], [qa[0], qa[1] - W(0.016)]], W(0.004), E.L(pc('#ffd8a8'), pm, 1), { alpha: 0.8, t0: 0.5, t1: 0.5 });
                if (r() < 0.5) rule(g, [qa[0], qa[1]], [qa[0] + (r() - 0.5) * 2, qa[1] + W(0.05)], E.L(pc('#8a4c3a'), pm, -0.3), W(0.006), { alpha: 0.5 });
            }
        }
    }
    // The ballast's near shoulder (stones heaped from the sleepers' ends down to the sand, in the shade,
    // their tops lit by the sky, a few catching the sun on their left) and the sleepers' ends standing
    // out of it in a row: concrete, in the shade, their tops lit, their corners chipped, rust run down
    // from the clips. (One piece, so that the stones lie over the ends' feet.)
    function seaShoulder(E, za, zb) {
        const { g, c } = E, T = SW.track, pm = [1.55, 0.06, (za + zb) / 2], s = E.sc(pm), r = P.rng('jssh' + za), yt = T.y + 0.03, W = (m) => Math.max(0.8, s * m);
        const runs = [[za, Math.min(zb, SW.deck[0])], [Math.max(za, SW.deck[1]), zb]].filter(([a, b]) => b > a);
        const stones = (a, b, x0, x1, y0, y1, n) => { for (let k = 0; k < n; k++) { const v = r(), p = [lerp(x0, x1, v), lerp(y0, y1, v), lerp(a, b, r())], w = 0.02 + r() * 0.035, q = c.pt(p), u = r(); P.dab(g, q[0], q[1], Math.max(1.2, w * s), Math.max(1, w * s * 0.65), (r() - 0.5) * 0.6, E.L(u < 0.3 ? tone(SP.ballast, -0.15, 0.03) : u < 0.85 ? SP.ballast : pc('#a8826c'), p, -0.55), { seed: k }); if (r() < 0.7) P.dab(g, q[0] - w * s * 0.1, q[1] - w * s * 0.22, Math.max(0.8, w * s * 0.6), Math.max(0.6, w * s * 0.25), 0, E.L(tone(SP.ballast, 0.2), p, 0.5), { alpha: 0.9, seed: k + 1e4 }); if (r() < 0.08) P.dab(g, q[0] - w * s * 0.4, q[1] - w * s * 0.1, Math.max(0.8, w * s * 0.18), Math.max(0.8, w * s * 0.4), 0, E.L(pc('#ffb878'), p, 1), { alpha: 0.85, seed: k + 2e4 }); } };
        for (const [a, b] of runs) {
            const q = (u, v) => c.pt([lerp(1.4, 1.66, v), lerp(0, T.y, v), lerp(b, a, u)]);
            area(g, rect(q, 0, 1, 0, 1), E.L(SP.ballast, pm, -0.6), { seed: 'jssh' + a, drift: 0.05 });
            stones(a, b, 1.4, 1.66, 0, T.y, (b - a) * 220);
            for (let k = Math.ceil((a + 12) / 0.62); SLEEPER(k) < b; k++) {
                const z = SLEEPER(k); if (onDeck(z)) continue;
                const rr = P.rng('jsse' + k), f = E.faceX(1.66, z - 0.1, z + 0.1, 0.04, yt), col = SP.sleeper;
                area(g, rect(f, 0, 1, 0, 1), E.L(col, pm, -0.5), { seed: 'jsse' + k, drift: 0.04, dir: Math.PI / 2 });
                const tq = c.poly([[1.66, yt, z - 0.1], [1.8, yt, z - 0.1], [1.8, yt, z + 0.1], [1.66, yt, z + 0.1]]);
                if (tq.length > 2) poly(g, tq, E.L(col, pm, 0.45));
                rule(g, f(0, 1), f(1, 1), E.L(tone(col, 0.1), pm, 0.9), W(0.008), { taper: false, alpha: 0.85, dry: 0.3 });
                rule(g, f(0.02, 0.15), f(0.02, 1), E.L(pc('#ffc48a'), pm, 1), W(0.006), { taper: false, alpha: 0.8 });
                rule(g, f(0.97, 0.1), f(0.97, 1), E.L(col, pm, -1), W(0.008), { taper: false, alpha: 0.6 });
                for (let j = 0; j < 3; j++) P.dab(g, ...f(rr(), 0.3 + rr() * 0.6), W(0.012), W(0.008), 0, E.L(tone(col, -0.25), pm, -0.6), { alpha: 0.7, seed: 'jssc' + k + j });
                if (rr() < 0.6) rule(g, f(0.3 + rr() * 0.4, 1), f(0.3 + rr() * 0.4, 0.3), E.L(pc('#946048'), pm, -0.3), W(0.01), { alpha: 0.35, dry: 0.5 });
                stones(z - 0.13, z + 0.13, 1.6, 1.66, 0.02, 0.07, 7);
            }
        }
    }
    function seaDeck(E) {
        const T = SW.track, [d0, d1] = SW.deck, pm = [2.3, T.top, 4.7], { g, c } = E;
        // concrete panels between the rails and outside them, the flangeways dark, worn paint of a yellow line
        for (const [xa, xb] of [[1.2, 1.74], [1.8, 2.8], [2.86, 3.3]]) {
            const q = E.flatY(T.top, xa, xb, d0, d1);
            area(g, rect(q, 0, 1, 0, 1), E.L(pc('#8e8a88'), pm, 0.2), { seed: 'jsd' + xa, drift: 0.04 });
            for (let k = 1; k < 3; k++) rule(g, q(k / 3, 0), q(k / 3, 1), E.L(pc('#5a5658'), pm, -0.4), 1, { alpha: 0.7 });
            poly(g, rect(q, 0, 1, 0, 0.06), E.L(pc('#5a5658'), pm, -0.6), 0.7);
        }
        for (const xr of T.r) E.fill([[xr - 0.03, T.top + 0.002, d0], [xr + 0.03, T.top + 0.002, d0], [xr + 0.03, T.top + 0.002, d1], [xr - 0.03, T.top + 0.002, d1]], E.L(SP.railTop, pm, 1));
    }
    // The lane's ramp up from the road to the deck: asphalt, lit by the sky as it rises away from us,
    // the tyres' dark tracks up it, its edges' white lines. In four slices across its rise, each its
    // own piece at its own depth, so that each slides as the ground under it does.
    const RAMP = { x0: 0.84, x1: 1.2, n: 4 };
    function seaRamp(E, i) {
        const T = SW.track, [d0, d1] = SW.deck, { g, c } = E, xa = lerp(RAMP.x0, RAMP.x1, i / RAMP.n), xb = lerp(RAMP.x0, RAMP.x1, (i + 1) / RAMP.n), y = (x) => (T.top * (x - RAMP.x0)) / (RAMP.x1 - RAMP.x0);
        const pm = [(xa + xb) / 2, y((xa + xb) / 2), (d0 + d1) / 2], sl = pc('#7a7480'), r = P.rng('jsdr' + i);
        const q = (u, v) => c.pt([lerp(xa, xb, v), y(lerp(xa, xb, v)), lerp(d1, d0, u)]);
        area(g, rect(q, 0, 1, -0.02, 1.02), E.L(sl, pm, 0.35), { seed: 'jsde' + i, drift: 0.04, dir: 0 });
        for (const u of [0.3, 0.7]) poly(g, rect(q, u - 0.07, u + 0.07, 0, 1), E.L(tone(sl, -0.14), pm, 0.1), 0.55);
        for (const u of [0.03, 0.97]) poly(g, rect(q, u - 0.012, u + 0.012, 0, 1), E.L(SP.line, pm, 0.4), 0.9);
        for (let k = 0; k < 60; k++) { const qq = q(r(), r()); P.dab(g, qq[0], qq[1], 1.5 + r() * 2.5, 1 + r(), 0, E.L(r() < 0.5 ? tone(sl, 0.15) : tone(sl, -0.15), pm, 0.3), { alpha: 0.7, seed: k }); }
        if (i === RAMP.n - 1) rule(g, q(0, 1), q(1, 1), E.L(pc('#ffd8a8'), pm, 1), Math.max(1, E.sc(pm) * 0.008), { taper: false, alpha: 0.7 });
    }
    function crossingPost(E, at, face) {
        const [x, z] = at, { g, c } = E, pm = [x, 1.5, z], s = E.sc(pm), K = -0.5, Y = SP.yellow, B = SP.black;
        // the barrier's machine box at its foot (striped), its arm standing up beside the post
        const bx = x + 0.05, bz = z + face * 0.35;
        E.box([bx - 0.15, 0, bz - 0.2], [bx + 0.15, 0.85, bz + 0.2], (n) => n === 'top' ? pc('#d9d3c8') : Y, { k: K, on: (n, q) => { if (n === 'west' || n === 'front' || n === 'back') for (let i = -2; i < 6; i++) poly(g, [q(i * 0.25, 0), q(i * 0.25 + 0.12, 0), q(i * 0.25 + 0.42, 1), q(i * 0.25 + 0.3, 1)].map((p) => p), E.L(B, pm, K), 0.95); } });
        const a0 = [bx - 0.05, 0.8, bz], a1 = [bx - 0.05, 4.0, bz];
        for (let i = 0; i < 8; i++) { const A = [a0[0], lerp(a0[1], a1[1], i / 8), bz], Bp = [a0[0], lerp(a0[1], a1[1], (i + 1) / 8), bz]; line3(E, A, Bp, E.L(i % 2 ? B : Y, pm, K + 0.2), Math.max(1.2, s * 0.06), { taper: false, dry: 0 }); }
        line3(E, [a0[0] - 0.02, 0.8, bz + 0.02], [a0[0] - 0.02, 4.0, bz + 0.02], pc('#ffbf7c'), Math.max(0.6, s * 0.012), { alpha: 0.7, taper: false });
        // the post: its foot striped, then grey to the top
        const p0 = [x, 0, z], p1 = [x, 3.3, z];
        for (let i = 0; i < 6; i++) { const A = [x, i * 0.2, z], Bp = [x, (i + 1) * 0.2, z]; line3(E, A, Bp, E.L(i % 2 ? Y : B, pm, K), Math.max(1.5, s * 0.1), { taper: false, dry: 0 }); }
        pipe(E, [x, 1.2, z], p1, 0.05, pc('#b6b2ac'), { k: K, seed: 'xp' + z });
        line3(E, [x - 0.01, 1.2, z + 0.03], [x - 0.01, 3.3, z + 0.03], pc('#ffc488'), Math.max(0.6, s * 0.014), { alpha: 0.8, taper: false });
        // the lamps' bar with two red lamps, each in a black hood (both faces carry them)
        const ly = 2.25, lz = [z - 0.33, z + 0.33];
        line3(E, [x - 0.06, ly, lz[0] - 0.12], [x - 0.06, ly, lz[1] + 0.12], E.L(B, pm, K), Math.max(1.5, s * 0.07), { taper: false, dry: 0 });
        for (const zz of lz) {
            const q = c.pt([x - 0.12, ly, zz]), R = s * 0.12;
            P.path(g, P.oval(q[0], q[1], R * 1.25, R * 1.25, 20)); g.fillStyle = css(E.L(B, pm, K)); g.fill();
            if (face > 0) { P.path(g, P.oval(q[0], q[1], R * 0.82, R * 0.82, 20)); g.fillStyle = css(E.L(pc('#8a2f2e'), pm, K)); g.fill(); P.dab(g, q[0] - R * 0.25, q[1] - R * 0.3, R * 0.3, R * 0.22, 0, pc('#e8a08a'), { alpha: 0.6 }); }
            P.path(g, [[q[0] - R * 1.3, q[1] - R * 0.9], [q[0] + R * 1.3, q[1] - R * 0.9], [q[0] + R * 1.45, q[1] - R * 1.5], [q[0] - R * 1.45, q[1] - R * 1.5]]); g.fillStyle = css(E.L(B, pm, K)); g.fill();
        }
        // the arrow box over them, the crossbuck at the top, the bell above it
        const ab = (u, v) => c.pt([x - 0.08, lerp(2.5, 2.72, v), lerp(z + 0.3, z - 0.3, u)]);
        poly(g, rect(ab, 0, 1, 0, 1), E.L(B, pm, K));
        if (face > 0) for (const [u0, sd] of [[0.15, -1], [0.85, 1]]) { const t = ab(u0, 0.5), w = s * 0.08; P.path(g, [[t[0] + sd * w, t[1]], [t[0] - sd * w * 0.4, t[1] - w * 0.6], [t[0] - sd * w * 0.4, t[1] + w * 0.6]]); g.fillStyle = css(E.L(pc('#6a5a3a'), pm, K)); g.fill(); }
        const cy = 3.0, L = 0.48, wd = 0.07;
        for (const sg of [1, -1]) {
            const A = [x - 0.1, cy - L * 0.6, z - sg * L], Bp = [x - 0.1, cy + L * 0.6, z + sg * L], n = 7;
            for (let i = 0; i < n; i++) { const P0 = [A[0], lerp(A[1], Bp[1], i / n), lerp(A[2], Bp[2], i / n)], P1 = [A[0], lerp(A[1], Bp[1], (i + 1) / n), lerp(A[2], Bp[2], (i + 1) / n)]; line3(E, P0, P1, face > 0 ? E.L(i % 2 ? B : Y, pm, K + 0.2) : E.L(pc('#8a8682'), pm, K - 0.2), Math.max(2, s * wd * 2), { taper: false, dry: 0 }); }
            line3(E, [A[0], A[1] + 0.06, A[2]], [Bp[0], Bp[1] + 0.06, Bp[2]], pc('#ffc488'), Math.max(0.6, s * 0.012), { alpha: 0.7, taper: false });
        }
        const bell = c.pt([x, 3.45, z]);
        P.dab(g, bell[0], bell[1], s * 0.11, s * 0.09, 0, E.L(B, pm, K));
        P.dab(g, bell[0] - s * 0.03, bell[1] - s * 0.04, s * 0.04, s * 0.02, 0, pc('#ffc488'), { alpha: 0.8 });
    }
    function seaLive(zc, t) {
        const tt = twos(t), B = SW.bw;
        return [
            // the sun's road twinkling (a few glints change every drawing)
            { d: 2000, draw: (g) => { const r = P.rng('jsl' + Math.round(tt * 12)); for (let k = 0; k < 40; k++) { const v = CY + 2 + Math.pow(r(), 1.5) * 170, sp = 10 + (v - CY) * 0.5, u = SUN_UV[0] + (r() - 0.5) * 2 * sp; rule(g, [u - 4, v], [u + 4 + r() * 6, v], pc('#fffbe8'), 1 + (v - CY) * 0.01, { alpha: 0.9, dry: 0 }); } } },
            // the breakwater's light coming on, the waves breaking white on it, rising and falling
            { d: dep(B.x) - 1, draw: (g, c) => {
                const top = SW.sea + B.top + 1.6;
                for (let i = 0; i < 7; i++) { const z = lerp(B.z1 - 8, -40, i / 6), ph = (tt * 0.55 + i * 0.37) % 1, h = Math.sin(Math.PI * clamp(ph * 1.6)) * (1.2 + (i % 3) * 0.5); if (h < 0.05) continue; const p = c.pt([B.x + 1.5, top + h * 0.5, z]), s = c.F / dep(B.x); P.glow(g, p[0], p[1], s * (1 + h), s * h * 0.9, pc('#fff2e6'), 0.6, 'source-over'); P.dab(g, p[0], p[1] + s * h * 0.3, s * (1.2 + h), s * h * 0.45, 0, pc('#fbeee4'), { alpha: 0.8 }); }
                const lp = c.pt([B.x, top + 7.3, B.z1 - 1.5]); if (Math.floor(t * 0.8) % 2 === 0) P.glow(g, lp[0], lp[1], 10, 10, pc('#ff6a50'), 0.6, 'screen');
            } },
            // the swell washing up over the tetrapods: white water in the gaps (on twos)
            { d: 10.5, draw: (g, c) => { const r = P.rng('jstw'); for (let k = 0; k < 14; k++) { const z = zc - 14 + k * 2.2 + r(), ph = (tt * 0.45 + r()) % 1, a = Math.sin(Math.PI * ph); if (a < 0.2) continue; const p = c.pt([6.5 + r() * 2, -0.45 + 0.25 * a, z]), s = c.F / 9; P.dab(g, p[0], p[1], s * (0.6 + a), s * 0.12 * a, 0, pc('#fff4ea'), { alpha: 0.75 * a }); } } },
        ];
    }

    // =================================================================== the night (mountain, pier)
    // Painted as the road's night run is: a dusk-dimmed painting (the road's night light: the value
    // down, a slate-blue cast, the air's blue with the distance) graded per piece through the
    // crossing's night ramp, and the same piece painted again with its lamp on, which the grade lays
    // over it in its own colour (sets/crossing.js nightGrade). Without the crossing loaded: the lit
    // painting, as it is.
    const NT = pc('#2e3656'), NH = pc('#4b5478');
    const graded = () => typeof Crossing !== 'undefined' && !!Crossing.nightGrade && typeof Road !== 'undefined' && !!Road.gradeNight;
    function nightBase(col, p, k = 0) {
        const c0 = pc(col), kk = clamp(k, -1.3, 1.2), v = 0.4 + 0.07 * kk + 0.05 * clamp(p[1] / 6);
        const out = mix([c0[0] * v * 0.82, c0[1] * v * 0.88, c0[2] * v * 1.12], NT, 0.36 - 0.06 * kk);
        return mix(out, NH, 0.7 * (1 - Math.exp(-Math.max(0, p[0] - EX) / 110)));
    }
    // a lamp's light added: at q, colour lc, reach R (metres), gain
    const lampAdd = (q, lc, R, gain) => (col, p, k = 0) => {
        const d2 = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2, I = gain / (1 + d2 / (R * R)), f = 0.75 + 0.25 * clamp(k, -1, 1), c0 = pc(col), b = nightBase(col, p, k);
        return [b[0] + c0[0] * lc[0] / 255 * I * f, b[1] + c0[1] * lc[1] / 255 * I * f, b[2] + c0[2] * lc[2] / 255 * I * f].map((x) => Math.min(255, x));
    };
    // The night sky: the road's stops (through the print finish); the glow along the horizon (the
    // last of the dusk and a town's light, warm and low, strongest at o.glowU); a faint milky way and
    // the stars; thin clouds: level wisps of stratus low over the horizon, lit from under by the glow
    // where they are near it and dark against it elsewhere, in two layers, and a few high strands
    // catching the starlight. The round cloud's place (o.clear, a frame point) is kept clear of them.
    const NSKY = [[0, '#262a52'], [0.4, '#2f3160'], [0.66, '#3a3a68'], [0.82, '#4c4a72'], [0.92, '#62567a'], [0.975, '#7a6580'], [1, '#8c7282']];
    const printed = (h) => pc(typeof CelFilm !== 'undefined' && CelFilm.paint ? CelFilm.paint(h, 'cel') : h);
    function nightSky(g, seed, horizon = CY, o = {}) {
        const st = NSKY.map(([u, h]) => [u, printed(h)]);
        const gr = g.createLinearGradient(0, 0, 0, horizon + 4);
        for (const [u, col] of st) gr.addColorStop(u, css(col));
        g.fillStyle = gr; g.fillRect(-40, -40, W + 80, horizon + 44);
        g.fillStyle = css(st[st.length - 1][1]); g.fillRect(-40, horizon, W + 80, H - horizon + 40);
        // the glow along the horizon, warmest over the town that makes it
        const gu = o.glowU ?? 1000;
        P.veil(g, [[-40, horizon - 170], [W + 40, horizon - 170], [W + 40, horizon + 4], [-40, horizon + 4]], [0, horizon - 170], [0, horizon], printed('#94708a'), 0, 0.4);
        P.glow(g, gu, horizon, 620, 150, printed('#c08a86'), 0.34, 'screen');
        P.glow(g, gu, horizon, 300, 60, printed('#e0a888'), 0.22, 'screen');
        P.mottle(g, 'jn/' + seed, { amp: 5 });
        const r = P.rng('jn/stars' + seed);
        // the milky way: a soft band from the lower left up across the left half, its dust lanes
        P.soft(g, 30, (gg) => { gg.save(); gg.translate(260, 330); gg.rotate(-0.95); gg.fillStyle = css(pc('#8a90b8'), 0.16); gg.fillRect(-520, -55, 1040, 110); gg.fillStyle = css(pc('#aab0d0'), 0.12); gg.fillRect(-420, -24, 840, 40); gg.fillStyle = css(pc('#3a3c66'), 0.2); gg.fillRect(-380, -6, 700, 9); gg.restore(); });
        for (let k = 0; k < 900; k++) { const a = (r() - 0.5) * 1000, b = (r() + r() + r() - 1.5) * 50, x = 260 + a * Math.cos(-0.95) - b * Math.sin(-0.95), y = 330 + a * Math.sin(-0.95) + b * Math.cos(-0.95); if (y < horizon - 6) P.dab(g, x, y, 1.1, 1.1, 0, pc('#dfe2f2'), { alpha: 0.35 + r() * 0.3, seed: k }); }
        for (let k = 0; k < (o.n ?? 420); k++) {
            const x = r() * W, y = Math.pow(r(), 1.25) * (horizon - 20), s = 0.6 + r() * r() * 1.8;
            P.dab(g, x, y, 1.6 * s, 1.6 * s, 0, r() < 0.15 ? pc('#ffe6d0') : r() < 0.3 ? pc('#d8e2ff') : pc('#fbf8f0'), { alpha: 0.55 + 0.4 * r() * smooth(horizon, horizon - 120, y), seed: k });
            if (s > 1.9) for (const [dx, dy] of [[1, 0], [0, 1]]) rule(g, [x - dx * s * 3.5, y - dy * s * 3.5], [x + dx * s * 3.5, y + dy * s * 3.5], pc('#fbf8f0'), 0.6, { alpha: 0.5, dry: 0 });
        }
        // the thin clouds (over the stars)
        const clear = o.clear ?? [1160, 168], cr = o.clearR ?? 240, rc = P.rng('jn/cl' + seed);
        const ok = (u, v, l) => [-0.5, 0, 0.5].every((f) => Math.hypot((u + f * l - clear[0]) / 1.5, v - clear[1]) > cr);
        for (let layer = 0; layer < 2; layer++) for (let k = 0; k < 16; k++) {
            const v = horizon - 14 - (layer ? 60 + rc() * 120 : rc() * 70), u = rc() * (W + 300) - 150, l = (layer ? 160 : 220) + rc() * 380, th = (layer ? 3 : 4) + rc() * (layer ? 5 : 8);
            if (!ok(u, v, l)) continue;
            const gk = clamp(1 - (horizon - v) / 230) * (0.25 + 0.75 * Math.exp(-(((u - gu) / 650) ** 2)));
            const body = mix(printed('#272a50'), printed('#5e4c6c'), gk), lit = mix(printed('#46447a'), printed('#d49a96'), gk);
            const pts = [[u - l / 2, v + (rc() - 0.5) * 3], [u - l * 0.1, v + (rc() - 0.5) * th], [u + l / 2, v + (rc() - 0.5) * th]];
            P.stroke(g, pts, th, body, { t0: 0.04, t1: 0.04, alpha: 0.8, seed: seed + layer + k });
            for (let j = 0; j < 3; j++) { const a = rc() * 0.5, b = a + 0.2 + rc() * 0.3, pa = [lerp(pts[0][0], pts[2][0], a), lerp(pts[0][1], pts[2][1], a) + th * 0.3], pb = [lerp(pts[0][0], pts[2][0], b), lerp(pts[0][1], pts[2][1], b) + th * 0.32]; P.stroke(g, [pa, pb], th * 0.35, lit, { t0: 0.1, t1: 0.1, alpha: 0.75, seed: seed + 'l' + layer + k + j }); }
        }
        for (let k = 0; k < 9; k++) { const v = 70 + rc() * (horizon * 0.45), u = rc() * W, l = 180 + rc() * 320; if (!ok(u, v, l)) continue; P.stroke(g, [[u - l / 2, v], [u, v - 8 + rc() * 16], [u + l / 2, v + 4]], 1.5 + rc() * 3, printed('#4e4c80'), { alpha: 0.4, t0: 0.05, t1: 0.05, seed: seed + 'h' + k }); }
    }

    // =================================================================== MOUNTAIN
    // A mountain road at night: he runs along the outer edge of a hairpin's upper leg; the valley
    // opens on the right (the far ridges, a village's lights far below, the stars: the sky's corner
    // clear); on the left, where the road turns away, the bend's things gather: a lamp on a wooden
    // pole leaning out over the road with moths in its light, the convex mirror on its orange pole,
    // the yellow diamond of the hairpin, chevrons on the curve's rail, and the cedars standing up out
    // of the slope below, black against the stars. (Traits taken from photographs of mountain
    // roads: the mirror's orange rim and hood, the white W-beam with a round amber reflector on
    // every other post, the bamboo grass along the rail, the cedars' straight trunks and drooping
    // tiers, the single lamp's pool on the asphalt with the edge line shining in it.)
    const MW = { rail: 1.25, bend: 12, lamp: [3.4, 8.0], head: [2.8, 4.05, 8.0], mirror: [1.62, 9.7], sign: [1.55, 11.7] };
    const MP = { asphalt: pc('#7e7c86'), line: pc('#efeae0'), gravel: pc('#9c9488'), sasa: pc('#5d7a5a'), sasaLit: pc('#a8c07a'), cedar: pc('#3f5a4e'), cedarLit: pc('#6f8a62'), trunk: pc('#8a6a58'), wood: pc('#7d6658'), orange: pc('#e8763a'), yellow: pc('#f2c43a'), black: pc('#2e2a2e') };
    const LAMPC = pc('#fff0c4');
    const mLit = lampAdd(MW.head, LAMPC, 2.5, 1.5);
    const mEdge = (z) => (z <= MW.bend ? MW.rail : MW.rail + 0.11 * (z - MW.bend) ** 2);
    WD.mountain = {
        night: true,
        light: (col, p, k) => (graded() ? nightBase(col, p, k) : mLit(col, p, k)),
        lightOn: mLit,
        sun: { dir: [0, -1, 0], col: LAMPC, lamp: MW.head, shadow: null },
        marks: { riku: [LINE.x, 4.1], lamp: MW.head, mirror: MW.mirror },
        sky(g) {
            nightSky(g, 'mountain');
            // the far side of the valley: ridges in the night's blues, their cedars' spikes on the skyline; the village's lights far below
            const r = P.rng('jmr');
            for (const [base, amp, col, sp] of [[478, 40, pc('#2a2f4c'), 0.7], [510, 34, pc('#22263f'), 1], [548, 26, pc('#1c1f34'), 1.4]]) {
                const pts = [[-40, H]];
                for (let u = -40; u <= W + 40; u += 3) { let v = base - amp * (0.5 + 0.5 * P.n1(P.seedOf('jmr' + base), u / 160)) - 10 * P.n1(P.seedOf('jmq' + base), u / 40) + (u > 950 ? (u - 950) * 0.05 : 0); if (r() < 0.3 * sp) v -= 3 + r() * 6 * sp; pts.push([u, v]); }
                pts.push([W + 40, H]);
                P.area(g, pts, col, { flat: true, wob: 0.2 });
            }
            // (the village's lights below are live: mountainLive)
            P.gouache(g, 1);
        },
        ground: (E, z0, z1) => mountainGround(E, z0, z1),
        onGround: (g, c) => mountainPool(g, c),
        items: (E) => mountainItems(E),
        live: (rig, zc, t) => mountainLive(zc, t),
        fore: (E) => mountainFore(E),
    };
    function mountainGround(E, z0, z1) {
        const { g } = E, r = P.rng('jmg' + z0), pm = [0.2, 0, (z0 + z1) / 2];
        // the asphalt (out to the curve's widening on the left), its texture, the white edge line, the shoulder's gravel and leaf litter
        const pts = [];
        for (let i = 0; i <= 12; i++) { const z = lerp(z0, z1, i / 12); pts.push([mEdge(z) - 0.2, 0, z]); }
        pts.push([-1.4, 0, z1], [-1.4, 0, z0]);
        area(g, E.c.poly(pts), E.L(MP.asphalt, pm, 0.2), { seed: 'jmg/a' + z0, drift: 0.04, wob: 0.3 });
        for (let za = z0; za < z1 - 1e-6; za += 0.5) for (let xa = -1.4; xa < 1.4; xa += 0.4) { const zb = Math.min(z1, za + 0.5), xb = Math.min(mEdge(za) - 0.2, xa + 0.4); if (xb <= xa) continue; const pz = [(xa + xb) / 2, 0, (za + zb) / 2]; E.fill([[xa, 0.001, za], [xb, 0.001, za], [xb, 0.001, zb], [xa, 0.001, zb]], E.L(MP.asphalt, pz, 0.2), 0.75); }
        if (E.lit) E.pool([MW.head[0] - 1.2, 0, MW.head[2]], 5.5, LAMPC, 0.55, 0.004, pts);
        for (let k = 0; k < (z1 - z0) * 320; k++) { const z = lerp(z0, z1, r()), p = [lerp(-1.4, mEdge(z) - 0.2, r()), 0.002, z], w = 0.004 + r() * 0.012; E.dab3(p, w, w * 0.5, 0, E.L(r() < 0.5 ? tone(MP.asphalt, 0.15) : tone(MP.asphalt, -0.15), p, 0.2), { alpha: 0.8, seed: k }); }
        for (let i = 0; i < 12; i++) { const za = lerp(z0, z1, i / 12), zb = lerp(z0, z1, (i + 1) / 12), ea = mEdge(za) - 0.45, eb = mEdge(zb) - 0.45; if (r() < 0.08) continue; E.fill([[ea, 0.003, za], [ea + 0.12, 0.003, za], [eb + 0.12, 0.003, zb], [eb, 0.003, zb]], E.L(MP.line, pm, 0.5), 0.9); }
        for (let i = 0; i < 12; i++) { const za = lerp(z0, z1, i / 12), zb = lerp(z0, z1, (i + 1) / 12); E.fill([[mEdge(za) - 0.25, 0.002, za], [mEdge(za) + 0.15, 0.002, za], [mEdge(zb) + 0.15, 0.002, zb], [mEdge(zb) - 0.25, 0.002, zb]], E.L(MP.gravel, pm, 0), 0.9); }
        for (let k = 0; k < (z1 - z0) * 10; k++) { const z = lerp(z0, z1, r()), p = [mEdge(z) - 0.3 + r() * 0.4, 0.003, z]; E.dab3(p, 0.05, 0.025, r() * 3, E.L(r() < 0.5 ? pc('#a0704e') : pc('#7f6a3e'), p, 0.2), { seed: k + 300 }); }
        // a patched pothole, a manhole's lid
        if (r() < 0.5) { const z = z0 + r() * (z1 - z0), x = -0.9 + r() * 1.2; E.fill([[x, 0.002, z], [x + 0.35, 0.002, z + 0.06], [x + 0.32, 0.002, z + 0.45], [x - 0.03, 0.002, z + 0.4]], E.L(tone(MP.asphalt, -0.05, 0.02), pm, 0), 0.5); }
    }
    // The lamp's pool on the asphalt, laid over the ground on the frame (as the road's lamps' are,
    // sets/road.js lampPool): its light spread round the foot of the lamp's head, hottest at the road's
    // edge under it, the edge line shining in it; over the night's grade, so that it reads there too.
    function mountainPool(g, c) {
        const h = MW.head, p0 = [1.0, 0, h[2]];
        if (c.depth(p0) < 0.5) return;
        const m = c.pt(p0), qs = [[1.0, 0, h[2] - 4.2], [1.0, 0, h[2] + 4.2], [-1.4, 0, h[2]]].map((p) => c.pt(p));
        const rx = Math.max(...qs.map((q) => Math.abs(q[0] - m[0]))), ry = Math.abs(qs[2][1] - m[1]);
        const e = c.pt([MW.rail - 0.2, 0, h[2]])[1];
        g.save(); g.beginPath(); g.rect(-60, e - 1, W + 120, H - e + 60); g.clip();
        P.glow(g, m[0], m[1] + ry * 0.2, rx, ry * 1.1, pc('#ffd58e'), 0.4, 'screen');
        P.glow(g, m[0], m[1] + ry * 0.12, rx * 0.55, ry * 0.6, pc('#ffeec4'), 0.34, 'screen');
        P.glow(g, m[0], m[1] + 4, rx * 0.25, ry * 0.22, pc('#fffaf0'), 0.3, 'screen');
        const la = c.pt([mEdge(h[2]) - 0.39, 0.003, h[2] - 3.5]), lb = c.pt([mEdge(h[2]) - 0.39, 0.003, h[2] + 3.5]);
        const gr = g.createLinearGradient(la[0], 0, lb[0], 0); gr.addColorStop(0, 'rgba(255,246,220,0)'); gr.addColorStop(0.5, 'rgba(255,246,220,0.55)'); gr.addColorStop(1, 'rgba(255,246,220,0)');
        g.globalCompositeOperation = 'screen'; g.strokeStyle = gr; g.lineWidth = Math.max(1.5, c.F / c.depth([1, 0, h[2]]) * 0.08); g.beginPath(); g.moveTo(la[0], la[1]); g.lineTo(lb[0], lb[1]); g.stroke();
        g.restore();
    }
    // the village far down in the valley: its windows and street lamps in clusters (warm, a few cold
    // mercury ones), a string of lamps along the valley road, a car's lights moving on it; some of them
    // twinkling in the air on twos
    const VALLEY = (() => {
        const r = P.rng('jmv'), out = [];
        for (const [cu, cv, n, wu] of [[900, 566, 26, 120], [1120, 580, 34, 150], [1330, 572, 22, 90], [760, 590, 10, 60]]) for (let k = 0; k < n; k++) { const a = (r() - 0.5) * 2, b = r() - 0.5; out.push({ u: cu + a * wu, v: cv + b * 18 + a * 6, s: 1.6 + r() * 1.8, col: r() < 0.75 ? '#ffd28e' : r() < 0.6 ? '#e6f2ff' : '#ffb070', ph: r() }); }
        for (let k = 0; k < 14; k++) { const u = 700 + k * 52 + r() * 8; out.push({ u, v: 592 + (u - 1000) * 0.03 + r() * 2, s: 2.2, col: '#ffb45e', ph: r(), road: true }); }
        return out;
    })();
    function valleyLights(g, t) {
        const tt = Math.round(twos(t) * 12);
        for (const L of VALLEY) {
            const tw = 0.75 + 0.25 * Math.sin(L.ph * 40 + tt * (0.7 + L.ph));
            P.glow(g, L.u, L.v, L.s * 4.5, L.s * 3.5, pc(L.col), 0.28 * tw, 'screen');
            P.dab(g, L.u, L.v, L.s * 1.2, L.s, 0, pc(L.col), { alpha: 0.95 * tw });
            P.dab(g, L.u, L.v, L.s * 0.55, L.s * 0.5, 0, pc('#fffaf0'), { alpha: 0.9 * tw });
        }
    }
    // the mountain's near things: a delineator (a white post, its amber reflector) as the bar starts,
    // a clump of bamboo grass as it ends, both in the lamp's light from up the road
    function mountainFore(E) {
        E.put('m/fore-post', [-1.8, 0.55, 1.1], () => forePost(E, -1.8, 1.1, { w: 0.085, h: 1.0, col: pc('#eae8e2'), k: 0.1, litSide: -1, disc: [pc('#ffaa2a'), 1.13, 0.05], top: [pc('#3a3a40'), 0.05] }), [[-1.9, 0, 0.95], [-1.6, 1.25, 1.25]]);
        E.put('m/fore-sasa', [-1.85, 0.6, 7.3], () => foreSasa(E, -1.85, 7.3), [[-2.2, 0, 6.6], [-1.5, 1.4, 8.0]]);
    }
    // a lance-shaped leaf between two points of the frame, wd at its widest (a third of the way out), pointed
    function lance(g, a, b, wd, col) {
        const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, side = [], other = [];
        for (let j = 0; j < 8; j++) { const u = j / 8, w = (wd / 2) * Math.sin(Math.PI * Math.pow(u, 0.63)); const x = a[0] + dx * u, y = a[1] + dy * u; side.push([x + nx * w, y + ny * w]); other.unshift([x - nx * w, y - ny * w]); }
        poly(g, [...side, b, ...other], col);
    }
    // a clump of bamboo grass close by: lance leaves on thin canes, fanned out from their nodes, a
    // pale rim on each leaf where the lamp catches it, the withered white margins of the old leaves
    function foreSasa(E, x, z) {
        const { g, c } = E, r = P.rng('jmfs'), pm = [x, 0.8, z], s = E.sc(pm), dk = E.L(MP.sasa, pm, -0.6), md = E.L(MP.sasa, pm, 0), lt = E.L(MP.sasaLit, pm, 0.6);
        for (let k = 0; k < 9; k++) {
            const zz = z + (r() - 0.5) * 0.6, hh = 0.9 + r() * 0.45, lean = (r() - 0.5) * 0.3, b = [x, 0, zz], tp = [x, hh, zz + lean];
            E.stroke3([b, [x, hh * 0.6, zz + lean * 0.4], tp], Math.max(1.2, s * 0.008), E.L(pc('#7a7048'), pm, -0.2), { t0: 1, t1: 0.6, seed: k });
            for (let j = 0; j < 4; j++) {
                const y = hh * (0.55 + j * 0.15), p = [x, y, zz + lean * (y / hh)], q = c.pt(p);
                for (let m = 0; m < 3; m++) {
                    const a = (r() < 0.5 ? -1 : 1) * (0.3 + r() * 0.9) + Math.PI * (r() < 0.5 ? 0 : 1), l = s * (0.18 + r() * 0.08), wd = s * 0.04, ex = q[0] + Math.cos(a) * l, ey = q[1] + Math.abs(Math.sin(a)) * l * 0.35 + l * 0.12;
                    const col = r() < 0.35 ? dk : r() < 0.7 ? md : lt;
                    lance(g, q, [ex, ey], wd, col);
                    P.stroke(g, [[q[0] + (ex - q[0]) * 0.15, q[1] + (ey - q[1]) * 0.15 - wd * 0.3], [ex, ey - wd * 0.1]], Math.max(0.7, wd * 0.18), r() < 0.4 ? pc('#f2ecd8') : E.L(MP.sasaLit, pm, 1), { alpha: 0.8, t0: 0.3, t1: 0.05 });
                }
            }
        }
    }
    function mountainItems(E) {
        // ---- cedars down the slope, black against the stars (on the left), and the near ones' trunks
        const r = P.rng('jmc');
        const cedars = [];
        for (let i = 0; i < 16; i++) cedars.push({ x: 5 + r() * 16, z: 9.5 + r() * 26, top: 9 + r() * 9, foot: -5 - r() * 4, w: 1.2 + r() * 0.8, seed: i });
        // (and two close behind the lamp, on the slope below the road: its light on their tiers)
        cedars.push({ x: 6.2, z: 10.2, top: 11, foot: -4, w: 1.25, seed: 16 }, { x: 8.6, z: 12.8, top: 12.5, foot: -4.6, w: 1.4, seed: 17 });
        for (const cd of cedars) E.put('m/cedar' + cd.seed, [cd.x, 4, cd.z], (K) => K.above(MW.rail, () => cedar(K, cd)), [[cd.x - cd.w * 1.6, cd.foot, cd.z - cd.w * 1.6], [cd.x + cd.w * 1.6, cd.top, cd.z + cd.w * 1.6]]);
        // ---- the curve's rail, its chevrons
        E.put('m/curve', [6, 0.6, 16], (K) => curveRail(K), [[MW.rail, 0, MW.bend], [20, 2.2, 24]], { at: 13 });
        // ---- the bamboo grass along the rail's far side and on the slope's lip
        E.along('m/sasa', 1.8, -0.3, 1.2, -60, MW.bend + 1, (K, za, zb) => K.above(MW.rail, () => sasa(K, za, zb)), { dx: 0.6 });
        // ---- the lamp on its wooden pole, the mirror, the hairpin's sign
        E.put('m/lamp', [MW.lamp[0], 2, MW.lamp[1]], (K) => K.above(MW.rail, () => lampPole(K)), [[MW.head[0] - 0.4, -2.6, MW.lamp[1] - 0.5], [MW.lamp[0] + 0.3, 4.6, MW.lamp[1] + 0.5]]);
        E.put('m/mirror', [MW.mirror[0], 1.5, MW.mirror[1]], (K) => roadMirror(K), [[MW.mirror[0] - 0.6, 0, MW.mirror[1] - 0.6], [MW.mirror[0] + 0.6, 2.9, MW.mirror[1] + 0.6]]);
        E.put('m/sign', [MW.sign[0], 1.2, MW.sign[1]], (K) => hairpinSign(K), [[MW.sign[0] - 0.5, 0, MW.sign[1] - 0.5], [MW.sign[0] + 0.5, 2.4, MW.sign[1] + 0.5]]);
        // ---- the guard rail, its reflectors (amber in the lamp's light)
        E.along('m/rail', MW.rail, 0, 1.1, -60, MW.bend, (K, za, zb) => guardRail(K, MW.rail, za, zb, { k: -0.1, reflector: true }), { dx: 0.6 });
    }
    function cedar(E, cd) {
        const { g, c } = E, p0 = [cd.x, cd.foot, cd.z], s = E.sc([cd.x, 4, cd.z]), r = P.rng('jmcd' + cd.seed);
        // the trunk, straight and reddish, its bark in long strips, under the crown
        const crownLo = cd.top - (cd.top - cd.foot) * 0.8, a = c.pt(p0), b = c.pt([cd.x, crownLo + 1, cd.z]), w = s * 0.18;
        area(g, [[a[0] - w, a[1]], [b[0] - w * 0.7, b[1]], [b[0] + w * 0.7, b[1]], [a[0] + w, a[1]]], E.L(MP.trunk, p0, -0.3), { seed: 'jmt' + cd.seed, drift: 0.04, dir: Math.PI / 2, streak: 1 });
        for (let k = 0; k < 10; k++) { const u = (r() - 0.5) * 1.6, v0 = r() * 0.8; rule(g, [lerp(a[0], b[0], v0) + u * w, lerp(a[1], b[1], v0)], [lerp(a[0], b[0], v0 + 0.2) + u * w * 0.8, lerp(a[1], b[1], v0 + 0.2)], E.L(pc('#5a4440'), p0, -0.5), Math.max(0.6, s * 0.02), { alpha: 0.6 }); }
        // the crown: tiers of drooping sprays from the top down, each a skirt hung from the trunk, out
        // and down to its tips, its lower edge in tufts of needles; the sky's faint light along its
        // upper edge, needles stroked over it; where the lamp reaches, a warm rim along the edges
        // that face it (its undersides, the tiers being above it) and the needles there warmed
        // (on the lamp's painting only: at night the grade lays that over). The lowest tier first, so
        // that each tier's tufts hang over the one below.
        const h = MW.head, n = 11 + Math.floor(r() * 4), ht = (cd.top - crownLo) / n;
        for (let i = n - 1; i >= 0; i--) {
            const t = (i + 0.5) / n, y = lerp(cd.top, crownLo, t), rad = cd.w * (0.14 + 0.86 * Math.pow(t, 0.85)) * (0.75 + 0.5 * r()), pt = [cd.x, y, cd.z], q = c.pt(pt), R = rad * s, th = ht * s * (1.2 + r() * 0.3);
            const top = [q[0] + (r() - 0.5) * R * 0.1, q[1] - th * 0.5], tL = [q[0] - R * (0.8 + r() * 0.35), q[1] + th * (0.25 + r() * 0.3)], tR = [q[0] + R * (0.8 + r() * 0.35), q[1] + th * (0.25 + r() * 0.3)];
            const upper = (tip, u) => [lerp(top[0], tip[0], u), top[1] + (tip[1] - top[1]) * (0.35 * u + 0.65 * u * u)];
            const out = [top];
            for (let j = 1; j <= 6; j++) out.push(upper(tR, j / 6));
            // the lower edge: the sprays hang in lobes, needles bristling along their bottoms
            const nl = 2 + Math.floor((tR[0] - tL[0]) / Math.max(18, th * 0.9)), lw = (tR[0] - tL[0]) / nl, low = [tR];
            for (let j = 0; j < nl; j++) {
                const x0 = tR[0] - j * lw, yb = lerp(tR[1], tL[1], (j + 0.5) / nl) - th * 0.2 * Math.sin(Math.PI * (j + 0.5) / nl), dep2 = th * (0.1 + r() * 0.16);
                for (let m = 1; m <= 6; m++) { const u = m / 6, x = x0 - lw * u, yy = yb + dep2 * Math.sin(Math.PI * u) + (m % 2 ? 1 : -1) * Math.max(1.5, th * 0.035); out.push([x, yy]); low.push([x, yy]); }
            }
            out.push(tL); low.push(tL);
            for (let j = 5; j >= 1; j--) out.push(upper(tL, j / 6));
            // (the tier's mass stays in the night: the lamp reaches only its edges, below)
            const dark = (col, k) => (E.lit ? mix(nightBase(col, pt, k), E.L(col, pt, k), 0.3) : E.L(col, pt, k));
            poly(g, out, dark(MP.cedar, -0.75));
            const fz = cd.z > h[2] ? -1 : 1, tipF = fz < 0 ? tR : tL, dl = Math.hypot(cd.x - h[0], y - h[1], cd.z + fz * rad - h[2]), la = 1.1 / (1 + (dl / 6.5) ** 2);
            // the upper edge in the sky's faint light, the needles stroked over the tier
            P.stroke(g, [...Array(7)].map((_, j) => upper(tL, 1 - j / 6)).concat([...Array(6)].map((_, j) => upper(tR, (j + 1) / 6))).map(([a, b]) => [a, b + th * 0.05]), Math.max(1, th * 0.09), dark(MP.cedarLit, -0.2), { t0: 0.15, t1: 0.15, alpha: 0.75, seed: cd.seed * 50 + i });
            const nn = Math.min(220, Math.round((R * th) / 70) + 12);
            for (let k = 0; k < nn; k++) {
                const u = r(), side = r() < 0.5 ? -1 : 1, tip = side < 0 ? tL : tR, e = upper(tip, u), x0 = e[0], y0 = e[1] + th * (0.05 + r() * 0.45) * (1 - 0.4 * u), l = s * (0.07 + r() * 0.08), lt = r() < 0.55;
                P.stroke(g, [[x0, y0], [x0 + side * l * 0.6, y0 + l * 0.6]], Math.max(0.8, s * 0.012), lt ? dark(MP.cedarLit, -0.45) : dark(pc('#1e2c28'), -0.6), { t0: 0.6, t1: 0.1, alpha: lt ? 0.7 : 0.8, seed: k + i * 200 + cd.seed });
            }
            if (E.lit) {
                // (its own random numbers: the lamp's painting must not move the tiers' shapes)
                const rl = P.rng('jmcl' + cd.seed + '/' + i), tip = tipF, a = la;
                if (a > 0.04) {
                    const below = y > h[1], lc = pc('#f6d29a'), edge = [];
                    // (along the lobes' bottoms when the tier hangs above the lamp, else along its top)
                    const lo = fz < 0 ? low : low.slice().reverse(), nlo = Math.max(3, Math.round(lo.length * 0.2));
                    if (below) edge.push(...lo.slice(0, nlo).map(([a2, b2]) => [a2, b2 - 1])); else for (let j = 0; j <= 4; j++) edge.push(upper(tip, 1 - (j / 4) * 0.28));
                    // (a tier lower than the lamp shows us only its lit tip: no line along its top, the needles there)
                    if (below) P.stroke(g, edge, Math.max(1.2, s * 0.02), lc, { t0: 0.9, t1: 0.2, alpha: Math.min(1, a) * 0.75, seed: 'jmr' + cd.seed + i });
                    for (let k = 0; k < 10 + nn * 0.5; k++) {
                        const u = Math.pow(rl(), 1.6) * 0.2, eb = edge[Math.min(edge.length - 1, Math.floor((u / 0.2) * edge.length))], e = below ? [eb[0], eb[1] - th * rl() * 0.2] : [upper(tip, 1 - u)[0], upper(tip, 1 - u)[1] + th * rl() * 0.25], l = s * (0.035 + rl() * 0.04);
                        P.stroke(g, [[e[0], e[1]], [e[0] - fz * l * 0.7, e[1] + l * 0.45]], Math.max(0.8, s * 0.009), lc, { t0: 0.6, t1: 0.1, alpha: Math.min(1, a) * (0.45 + rl() * 0.45) * (1 - u * 1.2), seed: k + i * 300 });
                    }
                }
            }
        }
    }
    function curveRail(E) {
        const { g } = E, pts = [];
        for (let z = MW.bend; z <= 24; z += 0.5) pts.push([mEdge(z), z]);
        const white = pc('#ecebe6');
        for (let i = pts.length - 2; i >= 0; i--) {
            const [xa, za] = pts[i], [xb, zb] = pts[i + 1], pm = [(xa + xb) / 2, 0.6, (za + zb) / 2];
            for (const [v0, v1, k] of [[0.45, 0.49, -0.6], [0.49, 0.6, 0.1], [0.6, 0.66, -0.7], [0.66, 0.76, 0.15], [0.76, 0.8, -0.35]]) E.fill([[xa, v0, za], [xa, v1, za], [xb, v1, zb], [xb, v0, zb]], E.L(white, pm, k - 0.1));
            if (i % 4 === 0) { pipe(E, [xa + 0.1, 0, za], [xa + 0.1, 0.86, za], 0.07, white, { k: -0.3, seed: za }); }
            // chevrons on the rail: yellow boards with a black arrow pointing round the bend
            if (i % 6 === 3) {
                const p = [xa - 0.02, 1.25, za], q = E.c.pt(p), s = E.sc(p);
                line3(E, [xa + 0.05, 0.8, za], [xa + 0.05, 1.0, za], E.L(pc('#8a8682'), pm, -0.2), Math.max(0.6, s * 0.02), { taper: false });
                P.area(g, [[q[0] - s * 0.18, q[1] - s * 0.22], [q[0] + s * 0.18, q[1] - s * 0.22], [q[0] + s * 0.18, q[1] + s * 0.22], [q[0] - s * 0.18, q[1] + s * 0.22]], E.L(MP.yellow, p, 0.2), { flat: true });
                P.stroke(g, [[q[0] + s * 0.06, q[1] - s * 0.14], [q[0] - s * 0.08, q[1]], [q[0] + s * 0.06, q[1] + s * 0.14]], Math.max(1, s * 0.07), E.L(MP.black, p, 0), { t0: 1, t1: 1 });
            }
        }
    }
    function sasa(E, za, zb) {
        // bamboo grass: a low thicket of lance leaves on thin stems, the near leaves catching the lamp
        // (in thickets and low gaps along the road, so that the valley's lights show over it here and there)
        const { g } = E, r = P.rng('jms' + za), top = (z) => 0.32 + 0.58 * smooth(-0.3, 0.5, P.n1(P.seedOf('jmsh'), z / 2.6));
        for (let k = 0; k < (zb - za) * 60; k++) {
            const z = lerp(za, zb, r()), p = [1.5 + r() * 0.9, 0.2 + r() * (top(z) - 0.2), z], q = E.c.pt(p), s = E.sc(p), a = -0.4 + (r() - 0.5) * 1.6, l = s * (0.13 + r() * 0.08);
            const col = E.L(r() < 0.6 ? MP.sasa : MP.sasaLit, p, r() < 0.4 ? 0.4 : -0.3);
            P.stroke(g, [[q[0], q[1]], [q[0] + Math.cos(a) * l * 0.5, q[1] + Math.sin(a) * l * 0.5 - l * 0.08], [q[0] + Math.cos(a) * l, q[1] + Math.sin(a) * l]], Math.max(1, s * 0.035), col, { t0: 0.3, t1: 0.05, seed: k });
            if (r() < 0.3) rule(g, q, [q[0] + (r() - 0.5) * 3, q[1] + s * 0.5], E.L(pc('#6a6448'), p, -0.4), Math.max(0.6, s * 0.006), { alpha: 0.7 });
        }
    }
    function lampPole(E) {
        const { g, c } = E, [x, z] = MW.lamp, pm = [x, 2, z], s = E.sc(pm), r = P.rng('jml');
        // the wooden pole (old, creosoted, a tin plate nailed on), its arm of pipe, the lamp's shade and bulb
        const a = c.pt([x, -2.6, z]), b = c.pt([x, 4.3, z]), w = s * 0.11;
        area(g, [[a[0] - w, a[1]], [b[0] - w * 0.8, b[1]], [b[0] + w * 0.8, b[1]], [a[0] + w, a[1]]], E.L(MP.wood, pm, 0.2), { seed: 'jml/p', drift: 0.04, dir: Math.PI / 2, streak: 1 });
        poly(g, [[a[0] + w * 0.2, a[1]], [b[0] + w * 0.15, b[1]], [b[0] + w * 0.8, b[1]], [a[0] + w, a[1]]], E.L(MP.wood, pm, -0.8), 0.7);
        for (let k = 0; k < 14; k++) { const u = (r() - 0.5) * 1.6, v0 = r() * 0.9; rule(g, [lerp(a[0], b[0], v0) + u * w, lerp(a[1], b[1], v0)], [lerp(a[0], b[0], v0 + 0.08) + u * w, lerp(a[1], b[1], v0 + 0.08)], E.L(pc('#4f4038'), pm, -0.3), Math.max(0.6, s * 0.01), { alpha: 0.6 }); }
        const pl = c.pt([x - 0.12, 2.1, z]);
        P.area(g, [[pl[0] - s * 0.07, pl[1] - s * 0.1], [pl[0] + s * 0.07, pl[1] - s * 0.1], [pl[0] + s * 0.07, pl[1] + s * 0.1], [pl[0] - s * 0.07, pl[1] + s * 0.1]], E.L(pc('#c9ccce'), pm, 0.4), { flat: true });
        const h = MW.head;
        pipe(E, [x - 0.05, 4.0, z], [h[0] + 0.05, h[1] + 0.12, h[2]], 0.025, pc('#9a9690'), { k: 0, seed: 'arm' });
        pipe(E, [x - 0.05, 3.6, z], [x - 0.35, 3.98, z], 0.018, pc('#9a9690'), { k: 0, seed: 'brace' });
        const hq = c.pt(h), hs = E.sc(h);
        P.path(g, [[hq[0] - hs * 0.2, hq[1]], [hq[0] + hs * 0.2, hq[1]], [hq[0] + hs * 0.1, hq[1] - hs * 0.12], [hq[0] - hs * 0.1, hq[1] - hs * 0.12]]); g.fillStyle = css(E.L(pc('#5f6a70'), h, 0.3)); g.fill();
        P.path(g, P.oval(hq[0], hq[1] + hs * 0.03, hs * 0.07, hs * 0.05, 12)); g.fillStyle = css(E.L(pc('#fff6dc'), h, 1)); g.fill();
        // the wire from it down the pole, a cable to the next pole off to the left
        E.stroke3([[x - 0.06, 4.1, z], [x - 0.02, 3.0, z + 0.05], [x - 0.06, 1.5, z]], 1, E.L(MP.black, pm, 0), { alpha: 0.8, t0: 1, t1: 1 });
        E.stroke3([[x, 4.25, z], [x + 2, 4.0, z + 6], [x + 4, 4.4, z + 14]], 1, E.L(MP.black, pm, 0), { alpha: 0.7, t0: 1, t1: 1 });
    }
    function roadMirror(E) {
        const { g, c } = E, [x, z] = MW.mirror, pm = [x, 1.5, z], s = E.sc(pm);
        pipe(E, [x, 0, z], [x, 2.45, z], 0.04, MP.orange, { k: -0.1, seed: 'mp' });
        for (let k = 0; k < 4; k++) E.stroke3([[x - 0.03, 0.05 + k * 0.12, z], [x - 0.03, 0.1 + k * 0.12, z]], s * 0.06, E.L(pc('#7a4a36'), pm, -0.3), { alpha: 0.4, t0: 1, t1: 1 });
        // the round mirror turned to face the coming bend (an oval to us), its orange rim and hood, the road and the lamp in it, bent round
        const q = c.pt([x - 0.1, 2.35, z]), R = s * 0.4, sq = 0.72;
        P.path(g, P.oval(q[0], q[1], R * sq * 1.12, R * 1.12, 32)); g.fillStyle = css(E.L(MP.orange, pm, 0.1)); g.fill();
        P.path(g, P.oval(q[0], q[1], R * sq, R, 32)); g.fillStyle = css(E.L(pc('#3a4462'), pm, 0.2)); g.fill();
        g.save(); P.path(g, P.oval(q[0], q[1], R * sq, R, 32)); g.clip();
        P.area(g, [[q[0] - R, q[1] + R * 0.1], [q[0] + R, q[1] + R * 0.25], [q[0] + R, q[1] + R], [q[0] - R, q[1] + R]], E.L(MP.asphalt, pm, 0), { flat: true });
        P.stroke(g, [[q[0] - R, q[1] + R * 0.05], [q[0] - R * 0.2, q[1] + R * 0.18], [q[0] + R, q[1] + R * 0.5]], Math.max(1, s * 0.03), E.L(pc('#ecebe6'), pm, 0.2), { t0: 1, t1: 1 });
        P.stroke(g, [[q[0] - R * 0.6, q[1] + R * 0.7], [q[0] + R * 0.1, q[1] + R * 0.45], [q[0] + R * 0.8, q[1] + R * 0.9]], Math.max(0.8, s * 0.015), E.L(pc('#efeae0'), pm, 0.3), { t0: 1, t1: 1 });
        for (let k = 0; k < 5; k++) P.dab(g, q[0] - R * 0.5 + k * R * 0.2, q[1] - R * 0.15 - k * R * 0.06, s * 0.05, s * 0.12, 0, E.L(MP.cedar, pm, -0.4), { alpha: 0.9 });
        P.dab(g, q[0] + R * 0.15, q[1] - R * 0.35, s * 0.03, s * 0.03, 0, E.L(pc('#fff4d8'), pm, 1));
        P.path(g, P.oval(q[0] - R * 0.25, q[1] - R * 0.35, R * 0.18, R * 0.35, 12, 0.5)); g.fillStyle = css(pc('#c8d4f0'), 0.18); g.fill();
        g.restore();
        P.path(g, [[q[0] - R * sq * 1.15, q[1] - R * 0.7], [q[0] - R * sq * 0.6, q[1] - R * 1.28], [q[0] + R * sq * 0.6, q[1] - R * 1.28], [q[0] + R * sq * 1.15, q[1] - R * 0.7], [q[0], q[1] - R * 1.05]]); g.fillStyle = css(E.L(MP.orange, pm, 0.3)); g.fill();
        rule(g, [q[0] + R * sq * 1.1, q[1]], c.pt([x, 2.3, z]), E.L(pc('#8a8682'), pm, 0), Math.max(1, s * 0.03), { dry: 0 });
    }
    function hairpinSign(E) {
        const { g, c } = E, [x, z] = MW.sign, pm = [x, 1.2, z], s = E.sc(pm);
        pipe(E, [x, 0, z], [x, 1.9, z], 0.03, pc('#c8c6c0'), { k: 0, seed: 'hp' });
        const q = c.pt([x - 0.04, 1.95, z]), R = s * 0.32, sq = 0.8;
        P.path(g, [[q[0], q[1] - R], [q[0] + R * sq, q[1]], [q[0], q[1] + R], [q[0] - R * sq, q[1]]]); g.fillStyle = css(E.L(MP.black, pm, 0)); g.fill();
        P.path(g, [[q[0], q[1] - R * 0.9], [q[0] + R * sq * 0.9, q[1]], [q[0], q[1] + R * 0.9], [q[0] - R * sq * 0.9, q[1]]]); g.fillStyle = css(E.L(MP.yellow, pm, 0.3)); g.fill();
        // the hairpin: up, round and back down, with its arrowhead
        P.stroke(g, [[q[0] - R * 0.18, q[1] + R * 0.45], [q[0] - R * 0.18, q[1] - R * 0.15], [q[0] - R * 0.08, q[1] - R * 0.36], [q[0] + R * 0.08, q[1] - R * 0.36], [q[0] + R * 0.18, q[1] - R * 0.15], [q[0] + R * 0.18, q[1] + R * 0.3]], Math.max(1.2, R * 0.12), E.L(MP.black, pm, 0), { t0: 1, t1: 1 });
        P.path(g, [[q[0] + R * 0.06, q[1] + R * 0.28], [q[0] + R * 0.3, q[1] + R * 0.28], [q[0] + R * 0.18, q[1] + R * 0.5]]); g.fillStyle = css(E.L(MP.black, pm, 0)); g.fill();
    }
    function mountainLive(zc, t) {
        const tt = twos(t), h = MW.head;
        return [
            // the lamp's glow and the moths round it (on twos), a car's lights far down in the valley
            { d: dep(h[0]) - 0.05, draw: (g, c) => {
                const q = c.pt(h), s = c.F / dep(h[0]);
                const lc = graded() ? pc(Crossing.nightCol ? Crossing.nightCol(pc('#fff0c4')).map(Math.round) : '#fff0c4') : LAMPC;
                P.glow(g, q[0], q[1] + s * 0.05, s * 1.6, s * 1.2, pc('#ffe9b0'), 0.42, 'screen');
                P.glow(g, q[0], q[1] + s * 0.05, s * 0.4, s * 0.3, pc('#fff8e0'), 0.75, 'screen');
                if (typeof CelFilm !== 'undefined' && CelFilm.sparkle) CelFilm.sparkle(g, q[0], q[1] + s * 0.05, s * 0.9, t, { color: '#fff4dc', alpha: 0.6, twinkle: 0.3, seed: 'jml' });
                const r = P.rng('jmm');
                for (let i = 0; i < 9; i++) {
                    const ph = r() * 6.28, sp = 2 + r() * 3, rad = 0.25 + r() * 0.6, a = ph + tt * sp, p = [h[0] + Math.cos(a) * rad * 0.6, h[1] - 0.25 + Math.sin(a * 1.3) * rad * 0.5, h[2] + Math.sin(a) * rad], m = c.pt(p), ms = c.F / c.depth(p);
                    P.dab(g, m[0], m[1], ms * 0.022, ms * 0.012, a, lc, { alpha: 0.9 });
                    P.dab(g, m[0], m[1], ms * 0.012, ms * 0.026, -a, pc('#fffaf0'), { alpha: 0.6 });
                }
            } },
            { d: 1600, draw: (g) => valleyLights(g, t) },
            { d: 1500, draw: (g) => { const u = 1000 + ((tt * 25) % 400), v = 596 + ((tt * 25) % 400) * 0.03; P.dab(g, u, v, 2, 1.4, 0, pc('#fff2c8'), { alpha: 0.9 }); P.glow(g, u - 6, v, 10, 4, pc('#ffe0a0'), 0.4, 'screen'); } },
            // the reflectors on the rail flashing back the lamp as the eye passes them
            { d: dep(MW.rail) - 0.1, draw: (g, c) => { for (let z = Math.ceil((zc - 8) / 4) * 4; z < zc + 8; z += 4) { const p = [MW.rail + 0.06, 1.02, z], q = c.pt(p), s = c.F / c.depth(p), dl = Math.hypot(p[0] - h[0], p[2] - h[2]), a = clamp(1.4 - Math.abs(q[0] - 720) / 500) * clamp(1.2 - dl / 9); if (a > 0.05) P.glow(g, q[0], q[1], s * 0.12, s * 0.12, pc('#ffb45a'), 0.7 * a, 'screen'); } } },
        ];
    }

    // =================================================================== PIER (postcard 2; the solo's opening)
    // The end of a wooden pier at night over black water, in two fixed views, each painted once:
    //   'pier'       postcard 2 (bar 112): from low and a little above (the eye 1.25 m over the boards,
    //                1.4 m before where the picture's bottom edge cuts them), looking along it out to
    //                sea: he kneels near the end, his back to us, the sky clear above him.
    //   'pierClose'  the solo's opening (bars 113–115): at their height (the eye 0.9 m: she crouches,
    //                he kneels), side-on across the pier from beside its right edge: the two of them
    //                in the middle ground facing each other, the boards running away under them to
    //                the far curb, the lamp's post beyond them, the black water with the lamp's long
    //                broken reflection, the horizon low so that the sky above them is wide.
    // The pier: boards across it (0.16 m, 22 mm gaps) on four joists, two nails at every crossing with
    // rust run along the grain from them, the worn path down the middle, a board replaced paler, a
    // split end; curbs along both sides; piles under the end and along the sides, weed at the
    // waterline; at the end corners the mooring post (turns of rope, the rope's end coiled flat on
    // the boards) and the lamp's post; a cast-iron bollard with a line made fast round its neck and
    // coiled beside it, a galvanised bucket an angler left, a rod rest lashed to the curb with the
    // angler's rod in it (its line out to a night float glowing red on the water), a steel ladder
    // over the left side down to the water; lichen on the old timber. Nails, gaps and lichen are
    // painted bigger and paler than life so that they survive the night's grade. (Traits taken from photographs of small fishing piers: the bollards' mushroom
    // heads in chipped black paint, rust bleeding from the nails along the grain, the boards grey
    // where feet go and green-black at the curbs, pale lichen rosettes and orange specks on curbs
    // and posts, rope coils flattened by feet, a bucket with a rag and a rope handle.)
    const PW = { x: 1.5, end: 6.8, water: -1.45, lamp: [-1.32, 3.05, 6.5], moor: [1.3, 6.55], ladder: 3.4, bollard: [1.12, 2.4], bucket: [-0.95, 3.9], rest: 3.6, coil: [0.78, 5.95], coil2: [0.55, 1.75] };
    const PCAMS = {
        pier: { eye: [0.55, 1.25, -1.4], target: [0.15, 0.25, 7.2], f: 1180, cx: CX, cy: CY },
        pierClose: { eye: [2.9, 0.9, 4.98], target: [-10, 0.9, 4.98], f: 950, cx: CX, cy: 640 },
    };
    const STILLS = Object.keys(PCAMS);
    const pcams = {};
    const pierCam = (view = 'pier') => (pcams[view] = pcams[view] ?? P.camera(PCAMS[view]));
    const pLit = lampAdd(PW.lamp, LAMPC, 2.2, 1.5);
    const PP = { board: pc('#a08a78'), boardLit: pc('#cdb79e'), boardDark: pc('#6a584e'), gap: pc('#0b0c14'), nail: pc('#c4beb8'), rust: pc('#9a5a40'), rope: pc('#cdb48a'), post: pc('#8a7466'), water: pc('#2c3550'), lichen: pc('#c4ceb2'), xan: pc('#e0a848'), iron: pc('#34343c') };
    // the far shore's lights (each [u, v-above-the-horizon, colour]): the same in the sky and in the water
    const shoreLights = (view) => { const r = P.rng('jpsl' + view), out = []; for (let k = 0; k < 30; k++) out.push([r() * 540, 2 + r() * 4, r() < 0.7 ? '#ffd79a' : '#cfe4ff', r()]); return out; };
    function pierSky(g, view) {
        const hz = PCAMS[view].cy;
        nightSky(g, 'pier-' + view, hz, { n: 520, clear: PIER_MARKS[view].sky, glowU: 260 });
        // the far shore, low on the left: a dark line of hills with a few lights, one blinking (live)
        const sh = [[-40, hz + 2]];
        for (let u = -40; u <= 560; u += 10) sh.push([u, hz - 4 - 6 * Math.max(0, Math.sin(u / 90)) - 2 * P.n1(9, u / 20)]);
        sh.push([560, hz + 2]);
        P.area(g, sh, pc('#1a1c30'), { flat: true });
        for (const [u, dv, col] of shoreLights(view)) P.dab(g, u, hz - dv, 1.4, 1.2, 0, pc(col), { alpha: 0.85 });
        P.gouache(g, 1);
    }
    // a rope along points of the plan, d thick: each short length a round body with its lit top,
    // its shaded underside and the lay of its strands, the farthest lengths first
    function rope(E, pts3, d, col, k = 0, seed = 'rope') {
        const { g, c } = E, segs = [];
        for (let i = 0; i < pts3.length - 1; i++) segs.push([c.depth(pts3[i]), pts3[i], pts3[i + 1], i]);
        segs.sort((a, b) => b[0] - a[0]);
        g.lineCap = 'round';
        for (const [, a, b, i] of segs) {
            const A = c.pt(a), B = c.pt(b), pm = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], w = Math.max(1, E.sc(pm) * d);
            const line = (dy, ww, cc, al = 1) => { g.lineWidth = ww; g.strokeStyle = css(cc, al); g.beginPath(); g.moveTo(A[0], A[1] + dy); g.lineTo(B[0], B[1] + dy); g.stroke(); };
            line(0, w * 1.12, E.L(tone(col, -0.35, 0.05), pm, k - 0.6));
            line(0, w, E.L(col, pm, k));
            if (w > 2) { line(w * 0.26, w * 0.4, E.L(col, pm, k - 0.8), 0.8); line(-w * 0.24, w * 0.22, E.L(tone(col, 0.12), pm, k + 0.7), 0.85); }
            // the lay: a dark tick across the body every 2.5 cm or so
            if (w > 2.6) { const L = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.max(1, Math.round(L / Math.max(2.5, w * 0.8))), ux = (B[0] - A[0]) / (L || 1), uy = (B[1] - A[1]) / (L || 1); g.lineWidth = Math.max(0.6, w * 0.12); g.strokeStyle = css(E.L(tone(col, -0.3, 0.05), pm, k - 0.4), 0.75); for (let j = 0; j < n; j++) { const t = (j + 0.5) / n, x = lerp(A[0], B[0], t), y = lerp(A[1], B[1], t); g.beginPath(); g.moveTo(x - uy * w * 0.45 - ux * w * 0.25, y + ux * w * 0.45 - uy * w * 0.25); g.lineTo(x + uy * w * 0.45 + ux * w * 0.25, y - ux * w * 0.45 + uy * w * 0.25); g.stroke(); } }
        }
    }
    // lichen on old timber: pale grey-green rosettes, the odd orange speck (at a point of the plan, r metres)
    // (each rosette a pale lobed patch with a paler rim up towards the light and a few dark fruiting
    // specks; a quarter of them the orange kind; painted paler than life so that they survive the grade;
    // sq squashes them on a surface seen at a slant: 0.5 on boards and curbs, 1 on a post's face)
    function lichen(E, p, rr, seed, sq = 0.5) {
        const r = P.rng('jpli' + seed), q = E.c.pt(p), s = E.sc(p), R = Math.max(1.5, rr * s * 1.3);
        for (let k = 0; k < 9; k++) {
            const a = r() * 6.28, d = r() * R, x = q[0] + Math.cos(a) * d, y = q[1] + Math.sin(a) * d * sq, w = R * (0.3 + r() * 0.3), orange = r() < 0.25;
            P.dab(E.g, x, y, w, w * sq * (0.8 + r() * 0.3), a, E.L(orange ? PP.xan : PP.lichen, p, 0.8), { alpha: 0.9, seed: k });
            if (w > 3) P.dab(E.g, x - w * 0.12, y - w * sq * 0.12, w * 0.55, w * sq * 0.45, a, E.L(orange ? pc('#f0c070') : pc('#e4ead8'), p, 1), { alpha: 0.8, seed: k + 20 });
            if (w > 4) for (let j = 0; j < 2; j++) P.dab(E.g, x + (r() - 0.5) * w * 0.5, y + (r() - 0.5) * w * sq * 0.4, Math.max(0.8, w * 0.12), Math.max(0.8, w * 0.1), 0, E.L(orange ? pc('#a0582a') : pc('#4a5040'), p, 0), { alpha: 0.85, seed: k + 40 + j });
        }
    }
    function pierPaint(g, L, view) {
        const c = pierCam(view), E = kitFor(g, c, L), r = P.rng('jp' + view), hz = PCAMS[view].cy;
        // the water: black-blue, the horizon's glow given back along the horizon, slow ripples
        P.area(g, [[-40, hz], [W + 40, hz], [W + 40, H + 40], [-40, H + 40]], L(PP.water, [0, PW.water, 30], 0), { seed: 'jp/w' + view, drift: 0.03, dir: 0 });
        P.veil(g, [[-40, hz], [W + 40, hz], [W + 40, hz + 70], [-40, hz + 70]], [0, hz], [0, hz + 70], L(pc('#5c5276'), [0, PW.water, 60], 0.4), 0.55, 0);
        for (let k = 0; k < 600; k++) { const v = hz + 2 + Math.pow(r(), 1.6) * (H - hz), u = r() * W, l = 6 + (v - hz) * (0.1 + r() * 0.4); rule(g, [u - l / 2, v], [u + l / 2, v], r() < 0.5 ? pc('#3d4870') : pc('#161a2a'), 0.8 + (v - hz) * 0.008, { alpha: 0.6, dry: 0.3 }); }
        // the far shore's lights given back, long and broken
        for (const [u, dv, col, q] of shoreLights(view)) for (let j = 0; j < 5; j++) { const v = hz + 3 + j * (2 + dv) + q * 3; rule(g, [u - 1.5 - j * 0.6, v], [u + 1.5 + j * 0.6, v], pc(col), 1, { alpha: 0.4 - j * 0.06, dry: 0.3 }); }
        // the lamp's long reflection on the water beyond the deck, broken by the ripples (the deck covers what is nearer)
        { const [lx, ly, lz] = PW.lamp, hq0 = c.pt([lx + 0.32, ly, lz]), sc0 = E.sc([lx, ly, lz]) / 230; for (let k = 0; k < 70; k++) { const v = hz + 2 + k * 3 + r() * 2, w = (3 + r() * 10) * (1 + (v - hz) / 120) * sc0; rule(g, [hq0[0] - w + (r() - 0.5) * 8, v], [hq0[0] + w + (r() - 0.5) * 8, v], pLit(pc('#ffe2a0'), [lx, ly, lz], 1), 1.4 + (v - hz) * 0.012, { alpha: Math.max(0.15, 0.85 - k * 0.008), dry: 0.3 }); } }
        // the piles: under the end, and along both sides every 2 m, black-green at the waterline
        const pile = (x, z) => { const a = c.pt([x, PW.water - 0.4, z]), b = c.pt([x, -0.14, z]), s = E.sc([x, -0.6, z]); if (b[1] > H + 40 || a[0] < -60 || a[0] > W + 60) return; area(g, [[a[0] - s * 0.11, a[1]], [b[0] - s * 0.11, b[1]], [b[0] + s * 0.11, b[1]], [a[0] + s * 0.11, a[1]]], L(PP.post, [x, -0.8, z], -0.6), { seed: 'jpp' + x + z, flat: true }); const w0 = c.pt([x, PW.water + 0.35, z]); poly(g, [[a[0] - s * 0.12, a[1]], [a[0] + s * 0.12, a[1]], [w0[0] + s * 0.12, w0[1]], [w0[0] - s * 0.12, w0[1]]], L(pc('#33402f'), [x, -1, z], -0.5), 0.92); rule(g, [w0[0] - s * 0.2, c.pt([x, PW.water, z])[1]], [w0[0] + s * 0.2, c.pt([x, PW.water, z])[1]], L(pc('#5d6c8e'), [x, PW.water, z], 0.3), Math.max(0.8, s * 0.02), { alpha: 0.7 }); };
        for (const x of [-1.5, -0.5, 0.5, 1.5]) pile(x, PW.end + 0.1);
        for (const sd of [-1, 1]) for (let z = -1.5; z < PW.end; z += 2) pile(sd * 1.56, z);
        // the ladder's rails and rungs over the left side, down into the water (the part below the deck)
        const LZ = [PW.ladder - 0.2, PW.ladder + 0.2], LX = -1.62, steel = pc('#7a7670');
        for (const z of LZ) line3(E, [LX, 0.05, z], [LX, PW.water - 0.4, z], L(steel, [LX, -0.6, z], -0.2), wdt(E, [LX, -0.6, z], 0.035, 0.8, 6), { taper: false, dry: 0 });
        for (let y = -0.2; y > PW.water - 0.4; y -= 0.3) { line3(E, [LX, y, LZ[0]], [LX, y, LZ[1]], L(steel, [LX, y, LZ[0]], 0), wdt(E, [LX, y, LZ[0]], 0.025, 0.7, 5), { taper: false, dry: 0 }); line3(E, [LX, y - 0.02, LZ[0]], [LX, y - 0.15 - r() * 0.2, LZ[0] + 0.02], L(PP.rust, [LX, y, LZ[0]], -0.2), wdt(E, [LX, y, LZ[0]], 0.012, 0.6, 2), { alpha: 0.6 }); }
        // the boards: across, 0.16 m wide with 22 mm gaps, each its own; nails, rust, grain, the worn path
        const joists = [-1.38, -0.46, 0.46, 1.38];
        for (let z0 = -2.5; z0 < PW.end - 0.05; z0 += 0.182) {
            const z1 = Math.min(PW.end, z0 + 0.16), rr = P.rng('jpb' + z0.toFixed(2)), newer = rr() < 0.06, warp = (rr() - 0.5) * 0.01;
            const base = newer ? mix(PP.boardLit, pc('#e0d2b0'), 0.5) : mix(PP.board, rr() < 0.5 ? PP.boardDark : PP.boardLit, 0.1 + rr() * 0.5);
            const xa = -PW.x - rr() * 0.04, xb = PW.x + rr() * 0.04, pm = [0, 0, (z0 + z1) / 2];
            const q = (u, v) => c.pt([lerp(xa, xb, u), warp * Math.sin(u * 3.14), lerp(z0, z1, v)]);
            area(g, rect(q, 0, 1, 0, 1), L(base, pm, 0.4), { seed: 'jpb/' + z0.toFixed(2), drift: 0.05, dir: 0, streak: 1, wob: 0.2 });
            // the worn middle (paler, smoother), green-black where the wet stays by the curbs
            poly(g, rect(q, 0.3, 0.7, 0.1, 0.9), L(mix(base, PP.boardLit, 0.3), pm, 0.5), 0.55);
            for (const [u0, u1] of [[0, 0.07], [0.93, 1]]) poly(g, rect(q, u0, u1, 0, 1), L(mix(base, pc('#3c4a3a'), 0.45), pm, 0), 0.7);
            const s = E.sc(pm);
            for (let k = 0; k < 7; k++) { const v = 0.1 + rr() * 0.8, u0 = rr() * 0.6, pts = []; for (let i = 0; i <= 8; i++) pts.push(q(u0 + i * 0.05, v + 0.04 * Math.sin(i * 0.9 + k))); P.stroke(g, pts, Math.max(0.6, s * 0.004), L(tone(base, -0.18, 0.03), pm, 0.2), { t0: 0.5, t1: 0.2, alpha: 0.7, seed: k }); }
            if (rr() < 0.3) { const p = q(rr(), 0.5); P.dab(g, p[0], p[1], s * 0.03, s * 0.012, 0, L(PP.boardDark, pm, 0), { seed: z0 }); }
            // the board's edge towards us lit, the far edge dark
            rule(g, q(0, 0.03), q(1, 0.03), L(PP.boardLit, pm, 0.9), Math.max(0.7, s * 0.007), { alpha: 0.7 });
            rule(g, q(0, 0.97), q(1, 0.97), L(PP.boardDark, pm, -0.6), Math.max(0.6, s * 0.005), { alpha: 0.6 });
            if (rr() < 0.12) { const u = rr() < 0.5 ? 0.02 : 0.9; poly(g, [q(u, 0.3), q(u + 0.08, 0.45), q(u, 0.55)], L(PP.gap, pm, 0), 0.9); }
            // the nails: two at every joist, each a grey head sunk in a dark ring of rust-black wet wood, a
            // glint on the head, rust run along the grain (painted bigger and darker than life, so that they
            // survive the night's grade as the dotted lines down the joists a background painter puts in)
            for (const jx of joists) for (const v of [0.27, 0.73]) {
                const u = (jx - xa) / (xb - xa), p = q(u, v), nr = Math.max(1.2, s * 0.013);
                if (rr() < 0.6) { const u2 = u + 0.025 + rr() * 0.06; rule(g, p, q(u2, v + (rr() - 0.5) * 0.08), L(mix(PP.rust, PP.gap, 0.25), pm, -0.2), Math.max(0.8, s * 0.008), { alpha: 0.65 }); }
                P.dab(g, p[0], p[1], nr * 3.4, nr * 2.4, 0, L(mix(PP.rust, PP.gap, 0.55), pm, -0.5), { alpha: 0.8, seed: jx * 10 + v + z0 });
                P.dab(g, p[0], p[1], nr * 1.7, nr * 1.25, 0, L(PP.nail, pm, 0.6), { seed: jx * 10 + v + z0 + 1 });
                if (nr > 1.5) P.dab(g, p[0] - nr * 0.3, p[1] - nr * 0.22, nr * 0.6, nr * 0.42, 0, L(pc('#f4f0ea'), pm, 1), { alpha: 0.95, seed: jx + v });
            }
            // lichen on the board's ends by the curbs, now and then
            if (rr() < 0.25) lichen(E, [(rr() < 0.5 ? -1 : 1) * (PW.x - 0.12), 0.003, (z0 + z1) / 2], 0.05, 'b' + z0.toFixed(2));
            // the gap to the next board: black, the joists' tops showing in it
            if (z1 < PW.end - 0.02) { const gq = (u, v) => c.pt([lerp(xa, xb, u), -0.002, lerp(z1, z1 + 0.022, v)]); poly(g, rect(gq, 0, 1, 0, 1), L(PP.gap, pm, -1)); for (const jx of joists) { const u = (jx - xa) / (xb - xa); poly(g, rect(gq, u - 0.02, u + 0.02, 0, 1), L(PP.boardDark, pm, -0.7)); } }
        }
        // the end's timber: a lip over the boards' ends; and the side curbs, both with their lichen
        const eT = (u, v) => c.pt([lerp(-PW.x - 0.05, PW.x + 0.05, u), 0.07, lerp(PW.end, PW.end + 0.1, v)]);
        area(g, rect(eT, 0, 1, 0, 1), L(PP.post, [0, 0.07, PW.end], 0.6), { seed: 'jp/endt', flat: true });
        if (c.eye[2] > PW.end) { const eq = (u, v) => c.pt([lerp(-PW.x - 0.05, PW.x + 0.05, u), lerp(-0.12, 0.07, v), PW.end + 0.1]); area(g, rect(eq, 0, 1, 0, 1), L(PP.post, [0, 0, PW.end], 0.2), { seed: 'jp/end', flat: true }); }
        else { const eq = (u, v) => c.pt([lerp(-PW.x - 0.05, PW.x + 0.05, u), lerp(0, 0.07, v), PW.end]); area(g, rect(eq, 0, 1, 0, 1), L(PP.post, [0, 0, PW.end], -0.3), { seed: 'jp/endi', flat: true }); }
        for (let k = 0; k < 6; k++) lichen(E, [lerp(-1.3, 1.3, (k + 0.5) / 6) + (r() - 0.5) * 0.3, 0.075, PW.end + 0.05], 0.04, 'e' + k);
        for (const sd of [-1, 1]) {
            const x = sd * (PW.x - 0.05);
            E.fill([[x - 0.06, 0.1, -2.5], [x - 0.06, 0.1, PW.end], [x + 0.06, 0.1, PW.end], [x + 0.06, 0.1, -2.5]], L(PP.post, [x, 0.1, 3], 0.5));
            const xi = x - sd * 0.06;
            if ((c.eye[0] - xi) * -sd > 0) E.fill([[xi, 0, -2.5], [xi, 0.1, -2.5], [xi, 0.1, PW.end], [xi, 0, PW.end]], L(PP.post, [x, 0.05, 3], -0.4));
            for (let z = -2; z < PW.end; z += 0.55 + r() * 0.6) lichen(E, [x + (r() - 0.5) * 0.06, 0.1, z], 0.05 + r() * 0.03, 'c' + sd + z.toFixed(1));
        }
        // the lamp's pool on the boards (the lit painting)
        if (L === pLit) E.pool([PW.lamp[0] + 0.5, 0, PW.lamp[2] - 0.6], 3.4, LAMPC, 0.7, 0.02, [[-PW.x, 0.02, -2.5], [PW.x, 0.02, -2.5], [PW.x, 0.02, PW.end], [-PW.x, 0.02, PW.end]]);
        // a coil of rope flat on the boards: its shadow away from the lamp, then its turns from the middle
        // out (each turn a darker groove against the next), the end leaving it along the given points
        const coil = ([cx0, cz0], turns, r1, end, seed) => {
            const r0 = 0.06, pts = [];
            for (let a = 0; a <= turns * 6.2832; a += 0.22) { const rr = r0 + ((r1 - r0) * a) / (turns * 6.2832); pts.push([cx0 + Math.cos(a) * rr, 0.014, cz0 + Math.sin(a) * rr]); }
            const shd = []; for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.2832; shd.push([cx0 + 0.035 + Math.cos(a) * (r1 + 0.03), 0.003, cz0 - 0.02 + Math.sin(a) * (r1 + 0.03)]); }
            E.fill(shd, L(PP.gap, [cx0, 0, cz0], -1), 0.55);
            const last = pts[pts.length - 1];
            rope(E, pts, 0.026, PP.rope, 0.2, seed);
            rope(E, [last, [last[0] + 0.12, 0.014, last[2] + 0.12], ...end], 0.026, PP.rope, 0.1, seed + '/end');
        };
        // the one at the end runs to the mooring post; the one by the bollard (postcard 2's near one) to its neck
        coil(PW.coil, 5, 0.24, [[PW.moor[0] - 0.16, 0.05, PW.moor[1] - 0.2], [PW.moor[0] - 0.12, 0.3, PW.moor[1] - 0.08]], 'coil');
        coil(PW.coil2, 4, 0.2, [[PW.bollard[0] - 0.2, 0.014, PW.bollard[1] - 0.12], [PW.bollard[0] - 0.13, 0.04, PW.bollard[1] - 0.08]], 'coil2');
        // the things that stand on the boards, the farthest first
        const [lx, ly, lz] = PW.lamp;
        const post = (x, z, h, k, seed) => { E.box([x - 0.12, 0, z - 0.12], [x + 0.12, h, z + 0.12], (n) => (n === 'top' ? PP.boardLit : PP.post), { k, brush: true, seed }); const s = E.sc([x, h / 2, z]); for (let i = 0; i < 6; i++) { const xx = x + (i - 2.5) * 0.04; line3(E, [xx, 0.02, z - 0.121], [xx, h - 0.03, z - 0.121], L(tone(PP.post, -0.15), [x, h / 2, z], k - 0.2), Math.max(0.6, s * 0.005), { alpha: 0.6 }); } lichen(E, [x, h * 0.6, z - 0.125], 0.06, seed, 1); lichen(E, [x - 0.125, h * 0.3, z], 0.05, seed + 'w', 1); };
        const things = [
            [[PW.moor[0], 0.3, PW.moor[1]], () => {
                post(PW.moor[0], PW.moor[1], 0.62, 0, 'moor');
                // the rope's turns round it, a figure of eight
                for (let k = 0; k < 4; k++) { const y = 0.3 + k * 0.06; rope(E, [[PW.moor[0] - 0.13, y, PW.moor[1] - 0.06], [PW.moor[0] - 0.05, y + 0.02, PW.moor[1] - 0.135], [PW.moor[0] + 0.05, y + 0.03, PW.moor[1] - 0.135], [PW.moor[0] + 0.13, y + 0.01, PW.moor[1] - 0.06]], 0.026, PP.rope, 0.3, 'turn' + k); }
            }],
            [[lx, 1.5, lz], () => {
                post(lx, lz, 0.5, 0.1, 'lamp');
                pipe(E, [lx, 0.5, lz], [lx, ly + 0.2, lz], 0.045, PP.post, { k: 0, seed: 'lp' });
                pipe(E, [lx, ly + 0.15, lz], [lx + 0.32, ly + 0.15, lz], 0.015, pc('#5a5658'), { seed: 'lb' });
                const hq = c.pt([lx + 0.32, ly, lz]), hs = E.sc([lx, ly, lz]);
                P.path(g, [[hq[0] - hs * 0.16, hq[1]], [hq[0] + hs * 0.16, hq[1]], [hq[0] + hs * 0.05, hq[1] - hs * 0.11], [hq[0] - hs * 0.05, hq[1] - hs * 0.11]]); g.fillStyle = css(L(pc('#3f6a60'), [lx, ly, lz], 0.2)); g.fill();
                P.path(g, P.oval(hq[0], hq[1] + hs * 0.02, hs * 0.05, hs * 0.04, 12)); g.fillStyle = css(pc('#fff6dc')); g.fill();
                // a cable stapled down the post, a tin plate with its number
                line3(E, [lx + 0.05, ly, lz - 0.05], [lx + 0.05, 0.5, lz - 0.05], L(pc('#22222a'), [lx, 1.5, lz], 0), Math.max(0.7, E.sc([lx, 1.5, lz]) * 0.012), { taper: false });
                E.fill([[lx - 0.05, 1.3, lz - 0.06], [lx + 0.05, 1.3, lz - 0.06], [lx + 0.05, 1.45, lz - 0.06], [lx - 0.05, 1.45, lz - 0.06]], L(pc('#c9ccce'), [lx, 1.4, lz], 0.3));
            }],
            [[PW.bollard[0], 0.2, PW.bollard[1]], () => {
                const [bx, bz] = PW.bollard, p = [bx, 0, bz];
                E.cyl(p, 0.17, 0.16, 0.03, PP.iron, { k: 0.2 });
                E.cyl([bx, 0.03, bz], 0.1, 0.085, 0.3, PP.iron, { k: 0.1 });
                E.cyl([bx, 0.33, bz], 0.15, 0.14, 0.06, PP.iron, { k: 0.3, top: pc('#4a4a52') });
                // its paint chipped to the rust, a lit edge on its cap
                const r2 = P.rng('jpbo'); for (let k = 0; k < 14; k++) { const a = Math.PI * (0.3 + r2() * 1.4), y = 0.05 + r2() * 0.32, pp = [bx + Math.cos(a) * 0.095, y, bz - Math.abs(Math.sin(a)) * 0.095]; E.dab3(pp, 0.02 + r2() * 0.02, 0.012, 0, L(PP.rust, pp, 0), { alpha: 0.8, seed: k }); }
                const cq = c.pt([bx, 0.39, bz]), cs = E.sc([bx, 0.39, bz]); rule(g, [cq[0] - cs * 0.13, cq[1] + cs * 0.01], [cq[0] + cs * 0.05, cq[1] - cs * 0.01], L(pc('#9a9aa6'), [bx, 0.39, bz], 0.9), Math.max(0.7, cs * 0.012), { alpha: 0.8 });
                // the near coil's end: up from the boards and once round its neck (the front of the turn; its back is hidden)
                const lp = []; for (let i = 0; i <= 12; i++) { const a = Math.PI * (i / 12); lp.push([bx - Math.cos(a) * 0.108, 0.19 + 0.04 * (i / 12), bz - Math.sin(a) * 0.108]); }
                rope(E, [[PW.bollard[0] - 0.13, 0.04, PW.bollard[1] - 0.08], [bx - 0.112, 0.12, bz - 0.03], lp[0]], 0.026, PP.rope, 0.1, 'blead');
                rope(E, lp, 0.026, PP.rope, 0.2, 'bloop');
            }],
            [[PW.bucket[0], 0.15, PW.bucket[1]], () => {
                const [bx, bz] = PW.bucket;
                E.cyl([bx, 0, bz], 0.12, 0.15, 0.28, pc('#9aa0a6'), { k: 0.1, top: pc('#20222c') });
                // the rim rolled over, the ribs, a dent, a rag hung over the rim, the rope handle
                const rim = []; for (let i = 0; i <= 24; i++) { const a = (i / 24) * 6.2832; rim.push([bx + Math.cos(a) * 0.15, 0.28, bz + Math.sin(a) * 0.15]); }
                E.stroke3(rim, wdt(E, [bx, 0.28, bz], 0.014, 0.7, 4), L(pc('#c8ccd0'), [bx, 0.28, bz], 0.6), { t0: 1, t1: 1 });
                for (const y of [0.08, 0.19]) { const ring2 = []; for (let i = 0; i <= 12; i++) { const a = Math.PI * (0.05 + 0.9 * (i / 12)) + Math.PI; ring2.push([bx + Math.cos(a) * (0.12 + y * 0.1), y, bz + Math.sin(a) * (0.12 + y * 0.1)]); } E.stroke3(ring2, wdt(E, [bx, y, bz], 0.008, 0.6, 3), L(pc('#6f7478'), [bx, y, bz], -0.3), { t0: 1, t1: 1, alpha: 0.7 }); }
                E.fill([[bx - 0.1, 0.29, bz - 0.11], [bx - 0.02, 0.29, bz - 0.15], [bx - 0.01, 0.12, bz - 0.15], [bx - 0.09, 0.14, bz - 0.12]], L(pc('#8a5a5a'), [bx, 0.2, bz], 0.2));
                rope(E, [[bx - 0.15, 0.25, bz], [bx - 0.08, 0.36, bz - 0.04], [bx + 0.08, 0.36, bz - 0.04], [bx + 0.15, 0.25, bz]], 0.012, PP.rope, 0.2, 'bh');
            }],
            [[1.5, 0.3, PW.rest], () => {
                // a rod rest: a length of grey pipe lashed to the curb's outside with blue cord, leaning out over
                // the water, its top cut into a fork; an angler's rod lies in it, the butt on the boards, the
                // reel hanging under the handle, the rod out over the water and the line down from its tip
                const R = PW.rest, a = [1.46, 0.1, R], b = [1.52, 0.56, R + 0.04], rc = pc('#cfcac2');
                pipe(E, a, b, 0.022, rc, { k: 0.1, seed: 'rest' });
                line3(E, [a[0] - 0.012, a[1], a[2] - 0.02], [b[0] - 0.012, b[1], b[2] - 0.02], L(pc('#fffaf0'), b, 0.9), wdt(E, b, 0.008, 0.6, 3), { taper: false, alpha: 0.7 });
                for (const t of [0.1, 0.22]) { const p = [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; rope(E, [[p[0] - 0.035, p[1], p[2] - 0.03], [p[0] + 0.03, p[1] + 0.01, p[2] - 0.03], [p[0] + 0.03, p[1] + 0.02, p[2] + 0.03]], 0.009, pc('#3a5a8a'), 0, 'lash' + t); }
                for (const sd of [-1, 1]) line3(E, b, [b[0] + sd * 0.035, b[1] + 0.07, b[2]], L(rc, b, sd * 0.4), wdt(E, b, 0.014, 0.7, 5), { taper: false });
                const B0 = [0.85, 0.04, R - 0.25], F = [b[0], b[1] + 0.045, b[2]], dl = Math.hypot(F[0] - B0[0], F[1] - B0[1], F[2] - B0[2]), u = [(F[0] - B0[0]) / dl, (F[1] - B0[1]) / dl, (F[2] - B0[2]) / dl];
                const at = (m, dy = 0) => [B0[0] + u[0] * m, B0[1] + u[1] * m + dy, B0[2] + u[2] * m], tip = at(2.7);
                // the reel under the handle: its foot, the spool side-on, the handle's knob
                const rq = at(0.3, -0.07);
                line3(E, at(0.3), rq, L(pc('#3a3a42'), rq, 0), wdt(E, rq, 0.012, 0.7, 4), { taper: false });
                E.dab3(rq, 0.085, 0.085, 0, L(pc('#2e3038'), rq, 0.1), { seed: 'reel' });
                E.dab3([rq[0] - 0.01, rq[1] + 0.008, rq[2] - 0.01], 0.055, 0.055, 0, L(pc('#a8aab2'), rq, 0.7), { seed: 'spool' });
                E.dab3([rq[0] + 0.04, rq[1] - 0.02, rq[2] - 0.03], 0.02, 0.02, 0, L(pc('#c8b890'), rq, 0.5), { seed: 'knob' });
                // the handle (pale cork), the blank tapering to the tip, its rings
                pipe(E, B0, at(0.42), 0.016, pc('#b89a6a'), { k: 0.2, seed: 'cork' });
                E.dab3(B0, 0.035, 0.035, 0, L(pc('#22222a'), B0, 0), { seed: 'butt' });
                for (let i = 0; i < 6; i++) { const m0 = 0.42 + (i * 2.28) / 6, m1 = m0 + 2.28 / 6, p = at((m0 + m1) / 2); line3(E, at(m0), at(m1), L(pc('#8a8e9c'), p, 0.1), wdt(E, p, 0.013 - i * 0.0016, 0.7, 6), { taper: false, dry: 0 }); line3(E, at(m0, 0.004), at(m1, 0.004), L(pc('#f0ece4'), p, 0.9), wdt(E, p, 0.005 - i * 0.0005, 0.6, 2.5), { taper: false, alpha: 0.85, dry: 0 }); }
                for (const m of [0.95, 1.45, 1.9, 2.3, 2.62]) { const p = at(m, -0.012); E.dab3(p, 0.02, 0.016, 0, L(pc('#c8ccd4'), p, 0.6), { alpha: 0.9, seed: m }); }
                // the line: from the tip in a slack curve out to the float on the black water, a night float
                // whose tip glows red (a lit thing: the same in both paintings), its light broken on the ripples
                const wq = [tip[0] + 0.9, PW.water, tip[2] + 5.2], ln = [];
                for (let i = 0; i <= 24; i++) { const t2 = i / 24; ln.push([lerp(tip[0], wq[0], t2), lerp(tip[1], wq[1], t2) - Math.sin(t2 * Math.PI) * 0.6, lerp(tip[2], wq[2], t2)]); }
                E.stroke3(ln, 1, L(pc('#e4e8f0'), tip, 0.8), { t0: 1, t1: 1, alpha: 0.6 });
                const fq = c.pt(wq), fs = E.sc(wq);
                for (let j = 1; j < 6; j++) rule(g, [fq[0] - fs * (0.05 + j * 0.012), fq[1] + j * fs * 0.03], [fq[0] + fs * (0.05 + j * 0.012), fq[1] + j * fs * 0.03], pc('#ff6a50'), Math.max(0.7, fs * 0.008), { alpha: 0.5 - j * 0.07, dry: 0.3 });
                P.glow(g, fq[0], fq[1] - fs * 0.04, fs * 0.22, fs * 0.16, pc('#ff5a40'), 0.45, 'source-over');
                P.dab(g, fq[0], fq[1] - fs * 0.04, Math.max(2, fs * 0.035), Math.max(2.4, fs * 0.05), 0, pc('#ffd0b0'), { seed: 'uki' });
            }],
            [[-1.5, 0.4, PW.ladder], () => {
                // the ladder's hoops over the curb (the grab rails)
                for (const z of LZ) { const pts = []; for (let i = 0; i <= 10; i++) { const a = (i / 10) * Math.PI; pts.push([lerp(-1.42, LX, i / 10), 0.1 + Math.sin(a) * 0.62, z]); } pts.push([LX, 0.05, z]); E.stroke3(pts, wdt(E, [-1.5, 0.5, z], 0.035, 0.8, 7), L(steel, [-1.5, 0.5, z], 0.2), { t0: 1, t1: 1 }); E.stroke3(pts.map((p) => [p[0], p[1] + 0.012, p[2]]), wdt(E, [-1.5, 0.5, z], 0.01, 0.6, 2), L(pc('#d8d4cc'), [-1.5, 0.5, z], 0.9), { t0: 1, t1: 1, alpha: 0.7 }); }
            }],
        ];
        for (const [p, fn] of things.map((t) => [c.depth(t[0]), t[1]]).sort((a, b) => b[0] - a[0])) fn(p);
        return { c, hz };
    }
    // where they are: postcard 2 has him alone (on his knees facing out to sea, his back to us); the
    // solo's opening has the two of them facing each other across the frame, he kneeling, she
    // crouching in front of him ([x, z, psi]: psi 0 faces out to sea, π back to the shore)
    const PIER_MARKS = {
        pier: { riku: [0.3, 4.65, 0], psi: 0, lamp: PW.lamp, moor: PW.moor },
        pierClose: { riku: [0.3, 4.65, 0], akane: [0.3, 5.3, Math.PI], lamp: PW.lamp, moor: PW.moor },
    };
    // the sky right above them (a point of the frame: where the round cloud goes)
    for (const v of STILLS) { const m = PIER_MARKS[v], a = m.akane ? [(m.riku[0] + m.akane[0]) / 2, (m.riku[1] + m.akane[1]) / 2] : m.riku; m.sky = [Math.round(pierCam(v).pt([a[0], 1, a[1]])[0]), v === 'pier' ? 175 : 170]; }
    WD.pier = {
        night: true, still: true,
        light: (col, p, k) => (graded() ? nightBase(col, p, k) : pLit(col, p, k)), lightOn: pLit,
        sun: { dir: [0, -1, 0], col: LAMPC, lamp: PW.lamp, shadow: null },
        marks: PIER_MARKS.pier,
    };
    WD.pierClose = { ...WD.pier, marks: PIER_MARKS.pierClose };

    // =================================================================== registration
    const NAMES = ['dawn', 'rice', 'sea', 'mountain'];
    const gradeN = (pg, k, lt) => { if (graded()) Road.gradeNight(pg, k, lt); };
    for (const name of NAMES) {
        const wd = WD[name], rigName = 'journey-' + name, wName = 'journey/' + name;
        RIGS[rigName] = { ...RIG, name: rigName, worlds: [wName], chunk: 6, step: 1 };
        // (the night's pieces are painted twice when the grade is there: without the lamp, and on the lights' scratch with it)
        const kits = (g, c, L, lg) => { const E = kitFor(g, c, wd.light); E.lit = wd.night && !L; if (wd.night && L && lg) { E.twin = kitFor(lg, c, wd.lightOn); E.twin.lit = true; } return E; };
        WORLDS.push({
            name: wName, rigs: [rigName],   // (its own rig's only: see Avenue's sees())
            span: () => SPAN,
            items: (g, c, L, units, sink, lg) => { const E = kits(g, c, L, lg); wd.items(E); if (wd.fore) wd.fore(E); sink(E.items, E); },
            ground: (g, c, L, z0, z1, lg) => { const E = kits(g, c, L, lg); wd.ground(E, z0 - 0.15, z1 + 0.15); if (E.twin) { wd.ground(E.twin, z0 - 0.15, z1 + 0.15); return true; } return false; },
            mix: () => (wd.night && graded() ? 1 : 0),
            grade: wd.night ? gradeN : undefined,
            sky: (g, env, rig, c, t) => Motion.sprite('journey/sky/' + name, { x: 0, y: 0, w: W, h: H }, env.k, (gg) => wd.sky(gg, env)).draw(g),
            onGround: wd.onGround ? (g, rig, c, t) => wd.onGround(g, c, t) : undefined,
            live: (rig, zc, t) => (wd.live ? wd.live(rig, zc, t) : []),
        });
    }

    // ------------------------------------------------------------------ the run's smear
    // As chorus 1's road is smeared (sets/road.js runPan), so that the cut from the crest path to
    // these worlds keeps its look of speed: at running speed each layer is smeared along the run by
    // as far as it slides in a share of a drawing (o.smear seconds, default 1/48: a quarter of a
    // drawing on twos), the nearer the longer; the ground row by row (a row of the ground is one
    // depth); the sky and what is fixed on the frame with it (the reflections of far things) not at
    // all. The pieces are drawn band by band, each band on its own canvas, smeared, laid on.
    const RUN_BANDS = [[120, 1e9], [FAR, 120], [24, FAR], [14, 24], [9, 14], [6.2, 9], [4.2, 6.2], [RIG.split, 4.2]];
    let SMC = null;
    function smCanvas(g) {
        const cv = (SMC = SMC ?? document.createElement('canvas'));
        if (cv.width !== g.canvas.width || cv.height !== g.canvas.height) { cv.width = g.canvas.width; cv.height = g.canvas.height; }
        const cg = cv.getContext('2d');
        cg.setTransform(1, 0, 0, 1, 0, 0); cg.globalAlpha = 1; cg.globalCompositeOperation = 'source-over'; cg.filter = 'none';
        cg.clearRect(0, 0, cv.width, cv.height);
        cg.setTransform(g.getTransform());
        return cg;
    }
    // a canvas's rows y0…y1 (px) smeared along x by len px: boxes of 1, 2, 4… px averaged in
    // (premultiplied: the 'lighter' sum of two halves) on a canvas wider by the smear each side,
    // its edge columns drawn out into the margins (the frame's edges do not fade), centred back
    const WIDE = [null, null];
    function wideOf(i, w, h) {
        const cv = (WIDE[i] = WIDE[i] ?? document.createElement('canvas'));
        if (cv.width !== w || cv.height < h) { cv.width = w; cv.height = Math.max(h, cv.height); }
        const cg = cv.getContext('2d');
        cg.setTransform(1, 0, 0, 1, 0, 0); cg.globalAlpha = 1; cg.globalCompositeOperation = 'source-over'; cg.filter = 'none';
        cg.clearRect(0, 0, cv.width, cv.height);
        return cg;
    }
    function smearRows(src, y0, y1, len) {
        if (len < 1.5) return;
        const cv = src.canvas, w = cv.width, Y = Math.max(0, Math.floor(y0)), h = Math.min(cv.height, Math.ceil(y1)) - Y;
        if (h <= 0) return;
        const M = Math.ceil(len) + 2, WW = w + 2 * M;
        let A = wideOf(0, WW, h), Bc = wideOf(1, WW, h);
        A.drawImage(cv, 0, Y, w, h, M, 0, w, h);
        A.drawImage(cv, 0, Y, 1, h, 0, 0, M, h);
        A.drawImage(cv, w - 1, Y, 1, h, M + w, 0, M, h);
        let sum = 0;
        for (let st = 1; sum < len - 1; st *= 2) {
            const sh = Math.min(st, len - 1 - sum);
            Bc.globalCompositeOperation = 'source-over'; Bc.globalAlpha = 1; Bc.clearRect(0, 0, WW, h);
            Bc.globalAlpha = 0.5; Bc.drawImage(A.canvas, 0, 0, WW, h, 0, 0, WW, h);
            Bc.globalCompositeOperation = 'lighter'; Bc.drawImage(A.canvas, 0, 0, WW, h, sh, 0, WW, h);
            [A, Bc] = [Bc, A];
            sum += sh;
        }
        src.save(); src.setTransform(1, 0, 0, 1, 0, 0); src.globalAlpha = 1; src.globalCompositeOperation = 'source-over'; src.filter = 'none';
        src.clearRect(0, Y, w, h);
        // (the smear runs both ways from where the layer is at mid-exposure)
        src.drawImage(A.canvas, M + sum / 2, 0, w, h, 0, Y, w, h);
        src.restore();
    }
    const blit = (g, cg) => { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(cg.canvas, 0, 0); g.restore(); };
    // how far a layer at 1 m slides in the exposure (px·m): f·v·τ (o.run: m/s, default the run's; 0 or false: none)
    const smearOf = (o) => { const v = o.run === undefined || o.run === true ? LINE.speed : Math.abs(+o.run || 0); return F * v * (o.smear ?? 1 / 48); };
    // the bands between d0 and d1, each drawn and smeared by its own length
    function bandsOn(g, env, rig, t, z, d0, d1, ga) {
        let c = null;
        for (const [a, b] of [...RUN_BANDS, [0, RIG.split]]) {
            if (b <= d0 || a >= d1) continue;
            const bg = smCanvas(g);
            c = Avenue.sideBack(bg, env, rig, t, { z, layer: b <= RIG.split ? 'fore' : 'back', band: [Math.max(a, d0), Math.min(b, d1)], noSky: true, noGround: true });
            const dm = b > 1e8 ? 2 * a : Math.sqrt(Math.max(0.6, a) * b), len = Math.min(260, ga / dm) * env.k;
            smearRows(bg, 0, H * env.k, len);
            blit(g, bg);
        }
        return c;
    }

    // ------------------------------------------------------------------ the pier's stills
    function stillBack(g, env, view, t) {
        const k = env.k, box = { x: 0, y: 0, w: W, h: H };
        Motion.sprite('journey/' + view + '/sky', box, k, (gg) => pierSky(gg, view)).draw(g);
        Motion.sprite('journey/' + view + '/' + (graded() ? 'graded' : 'lit'), box, k, (gg) => {
            if (!graded()) { pierPaint(gg, pLit, view); P.gouache(gg, 1); return; }
            const lc = document.createElement('canvas');
            lc.width = gg.canvas.width; lc.height = gg.canvas.height;
            const lg = lc.getContext('2d', { willReadFrequently: true });
            lg.setTransform(gg.getTransform());
            pierPaint(gg, nightBase, view); pierPaint(lg, pLit, view);
            P.gouache(gg, 1); P.gouache(lg, 1);
            Road.gradeNight(gg, k, lg);
        }).draw(g);
        stillLive(g, t, view);
        return pierCam(view);
    }
    function stillLive(g, t, view) {
        const c = pierCam(view), tt = twos(t), [lx, ly, lz] = PW.lamp, h = c.pt([lx + 0.32, ly, lz]), s = c.F / c.depth([lx, ly, lz]), hz = PCAMS[view].cy;
        P.glow(g, h[0], h[1] + s * 0.03, s * 1.4, s * 1.1, pc('#ffe9b0'), 0.4, 'screen');
        P.glow(g, h[0], h[1] + s * 0.03, s * 0.35, s * 0.28, pc('#fff8e0'), 0.75, 'screen');
        if (typeof CelFilm !== 'undefined' && CelFilm.sparkle) CelFilm.sparkle(g, h[0], h[1] + s * 0.03, s * 0.8, t, { color: '#fff4dc', alpha: 0.55, twinkle: 0.3, seed: 'jpl' });
        const r = P.rng('jpm');
        for (let i = 0; i < 6; i++) { const a = r() * 6.28 + tt * (2 + r() * 3), rad = 0.2 + r() * 0.4, p = [lx + 0.32 + Math.cos(a) * rad, ly - 0.15 + Math.sin(a * 1.4) * rad * 0.5, lz + Math.sin(a) * rad * 0.6], m = c.pt(p), ms = c.F / c.depth(p); P.dab(g, m[0], m[1], ms * 0.02, ms * 0.012, a, pc('#fff0c8'), { alpha: 0.85 }); }
        // a light on the far shore blinking, glints of the lamp in the ripples changing on twos
        if (Math.floor(t * 0.9) % 2 === 0) P.glow(g, 410, hz - 6, 7, 7, pc('#ff7a5a'), 0.7, 'screen');
        const rr = P.rng('jpg' + view + Math.round(tt * 12)), deck = c.pt([-PW.x, 0, lz])[1];
        for (let k = 0; k < 14; k++) { const v = hz + 3 + rr() * Math.min(60, Math.max(4, deck - hz - 6)), u = h[0] + (rr() - 0.5) * (10 + (v - hz) * 0.5); rule(g, [u - 3, v], [u + 3 + rr() * 5, v], pc('#fff2c8'), 1, { alpha: 0.8, dry: 0 }); }
    }

    // ------------------------------------------------------------------ the API
    const camOf = (world, z = LINE.z0 + 4.1) => (STILLS.includes(world) ? pierCam(world) : sideCam(RIGS['journey-' + world], z));
    function back(g, env, world, t = 0, o = {}) {
        if (STILLS.includes(world)) return stillBack(g, env, world, t);
        const rig = 'journey-' + world, z = o.z ?? LINE.z0 + LINE.speed * t, part = o.part ?? 'all', ga = smearOf(o);
        const far = part !== 'near', near = part !== 'far';
        let c = null;
        if (!(ga > 0)) {
            if (far) c = Avenue.sideBack(g, env, rig, t, { z, layer: 'back', band: [FAR, 1e9] });
            if (part === 'all') o.between?.(g, c);
            if (near) c = Avenue.sideBack(g, env, rig, t, { z, layer: 'back', band: [0, FAR], noSky: true, noGround: true });
            return c;
        }
        if (far) {
            // the sky as it is; the ground smeared row by row; the far bands
            c = Avenue.sideBack(g, env, rig, t, { z, layer: 'back', band: [-1, -1], noGround: true });
            const gg = smCanvas(g);
            Avenue.sideBack(gg, env, rig, t, { z, layer: 'back', band: [-1, -1], noSky: true });
            for (let y = CY - 8; y < H; y += 18) smearRows(gg, y * env.k, (y + 18) * env.k, ((ga * Math.max(0, y + 9 - CY)) / EY / F) * env.k);
            blit(g, gg);
            bandsOn(g, env, rig, t, z, FAR, 1e9, ga);
        }
        if (part === 'all') o.between?.(g, c ?? camOf(world, z));
        if (near) c = bandsOn(g, env, rig, t, z, RIG.split, FAR, ga) ?? c;
        return c ?? camOf(world, z);
    }
    function fore(g, env, world, t = 0, o = {}) {
        if (STILLS.includes(world)) return pierCam(world);
        const z = o.z ?? LINE.z0 + LINE.speed * t, ga = smearOf(o);
        if (!(ga > 0)) return Avenue.sideBack(g, env, 'journey-' + world, t, { z, layer: 'fore' });
        return bandsOn(g, env, 'journey-' + world, t, z, 0, RIG.split, ga) ?? camOf(world, z);
    }
    // a figure's paint where it stands: (col, k) → 0…255 (at night through the crossing's ramp, as its figures are)
    function light(world, x, z, y = 1, t = 0) {
        const wd = WD[world], p = [x, y, z];
        if (wd.night) return (col, k = 0) => (graded() ? Crossing.nightCol(wd.lightOn(col, p, k)) : wd.lightOn(col, p, k));
        return (col, k = 0) => wd.light(col, p, k);
    }
    const prepare = (env, world) => (STILLS.includes(world) ? null : Avenue.sidePrepare(env, 'journey-' + world, WD[world].night && graded() ? 1 : 0));
    const ALL = [...NAMES, ...STILLS], MARKS = {}, SUN = {};
    for (const n of ALL) { MARKS[n] = WD[n].marks; SUN[n] = WD[n].sun; }
    return { back, fore, cam: camOf, light, prepare, MARKS, SUN, LINE, SPAN, FAR, WORLDS: ALL, STILLS };
})();
