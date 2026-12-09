// Verse 1, bars 65–70: the lines about her hair and her eyes (song.js LINES 'hair-eyes', the cue words in WORDS).
// Four shots: a gust from the shop's door lifts her hair and she looks up; her eyes; his face;
// and the rings that go out from her pupil until the frame is nothing else.
(() => {
    const { W, H, clamp, ease, camera } = Stage;
    const B = Song.B, twos = Song.twos;
    const T0 = B(65), T1 = B(66), T2 = B(67), T3 = B(67, 3), T4 = B(70);
    const HAIR = Song.snap(Song.word('hair')), EYES = Song.snap(Song.word('eyes')), EYES2 = Song.snap(Song.word('eyes-2')), HYP = Song.snap(Song.word('hypnotize'));
    const CLOCK = 21 * 3600 + 47 * 60 + 12; // the shop's clock: it is 21:47 and it does not move while they look at each other
    // o.gust (0..1): the wind from the door, for whatever hangs in the shop
    const set = (g, env, view, t, fn, o = {}) => {
        if (typeof Konbini !== 'undefined') Konbini.back(g, env, view, t, { clock: CLOCK, ...o });
        else { g.fillStyle = view === 'riku' ? '#d9d2c2' : '#cfdcd6'; g.fillRect(-200, -200, W + 400, H + 400); }
        fn();
        if (typeof Konbini !== 'undefined') Konbini.fore(g, env, view, t, o);
    };

    // A petal the wind brings in from the street: one small piece of cel that tumbles, so each
    // drawing shows it at another angle and now and then edge-on (flip: the cosine of its turn).
    const PETAL = [[0, -1, 1], [0.5, -0.45], [0.46, 0.5], [0.1, 0.86, 1], [0, 0.66, 1], [-0.1, 0.86, 1], [-0.46, 0.5], [-0.5, -0.45]];
    const PETAL_SHADE = [[0, -1, 1], [0.5, -0.45], [0.46, 0.5], [0.1, 0.86, 1], [0.06, 0.2], [0.12, -0.4]];
    function petal(g, x, y, size, rot, flip, seed) {
        const c = Math.cos(rot), sn = Math.sin(rot), fx = Math.max(0.2, Math.abs(flip));
        const tr = (q) => { const px = q[0] * size * fx, py = q[1] * size; return [x + px * c - py * sn, y + px * sn + py * c, q[2]]; };
        Cel.piece(g, { shape: PETAL.map(tr), fill: flip < 0 ? '#f3a4b8' : '#fcd3dc', seed: 'pt' + seed, line: { w: Cel.FINE }, shade: flip < 0 ? [] : [[PETAL_SHADE.map(tr), '#f6b6c6']] });
    }
    // nine of them cross the frame with the gust, some behind her and some in front
    function petals(g, tt, front) {
        const r = Motion.rng('petals');
        for (let i = 0; i < 9; i++) {
            const start = HAIR - 0.04 + r() * 0.55, y0 = 170 + r() * 720, v = 1500 + r() * 800, size = 13 + r() * 11, ph = r() * 6.28;
            const tp = tt - start;
            if ((i % 3 === 0) !== front || tp < 0) continue;
            const x = -70 + v * tp * (1 - 0.16 * tp), y = y0 - 70 * tp + 44 * Math.sin(tp * 5 + ph);
            if (x > W + 90) continue;
            petal(g, x, y, front ? size * 1.5 : size, ph + tp * 7.5, Math.cos(tp * 10 + ph * 2), i);
        }
    }
    // The four-pointed twinkle the era paints on anything that shines: a small flat star whose
    // sides curve in. Animated by changing its size from one drawing to the next.
    const star4 = (x, y, r, k = 0.15) => [[x, y - r, 1], [x + r * k, y - r * k], [x + r, y, 1], [x + r * k, y + r * k], [x, y + r, 1], [x - r * k, y + r * k], [x - r, y, 1], [x - r * k, y - r * k]];
    const TWINK = [0.3, 0.75, 1, 0.55];
    function twinkle(g, x, y, r, a = 1, color = '#fffdf6') {
        if (r < 1.5 || a <= 0) return;
        g.globalAlpha = a;
        Cel.fill(g, star4(x, y, r), color);
        g.globalAlpha = 1;
    }

    // 1 · the gust: the door has opened behind him; her hair lifts on «hair», then she looks up
    function gust(g, t, env) {
        const u = (t - T0) / (T1 - T0);
        const tg = twos(t, HAIR) - HAIR;
        // the gust: up in three drawings, held fluttering for half a second, then it dies away
        const hair = tg < 0 ? null : { amt: 64 * (1 - Math.exp(-(tg + 0.06) / 0.07)) * (tg < 0.5 ? 1 : Math.exp(-(tg - 0.5) / 0.42)), phase: tg * 10 };
        // she was reading the back of a box of biscuits; the gust shuts her eyes for two
        // drawings, and then they come up from the box to him over three
        const LOOK = B(65, 2), k = clamp(Math.floor((twos(t, LOOK) - LOOK) * 12 + 1e-6) / 2 + (t >= LOOK ? 0.34 : 0));
        const flinch = tg >= 1 / 12 - 1e-6 && tg < 3 / 12 - 1e-6;
        const open = flinch ? 0.06 : 0.52 + 0.48 * k, look = [1.5 - 4 * k, 5 - 4.5 * k];
        const tt = twos(t, HAIR);
        camera(g, 1 + 0.05 * u, W / 2, H * 0.45, 0, 0, () => set(g, env, 'akane', t, () => {
            petals(g, tt, false);
            // (she is the cel traced from the shot's target still, where a scene loads it: placed
            // against the set as the still has her, a touch larger so that its lower edge stays
            // out of frame; her eyes read the box, shut for the flinch and come up to him)
            if (typeof AkaneCel !== 'undefined' && AkaneCel.boxReady()) AkaneCel.box(g, { ...AkaneCel.PLACE, open: 0.8 + 0.2 * k, look: [1.5 - 1.5 * k, 7 - 7 * k], shut: flinch, hair, lightT: t });
            // (framed so that the box and her wrist stay inside the frame through the push-in;
            // the hand and the box are one held cel, as the era would have it)
            else Akane.close(g, 880, 415, 1.75, { open, look, hair, lightT: t, hold: 'box' });
            petals(g, tt, true);
        }, { gust: hair ? clamp(hair.amt / 64) : 0 }));
    }

    // 2 · her eyes: on «eyes» they turn to him (to us)
    function eyes(g, t, env) {
        const u = (t - T1) / (T2 - T1), s = 7.6;
        const k = t < EYES ? 0 : clamp((twos(t, EYES) - EYES) * 12 / 2 + 0.5);
        const hair = { amt: 5 * Math.cos((twos(t, T1) - T1) * 4), phase: 2 };
        // (her close-up is the cel traced from the shot's target still, where a scene loads it:
        // framed on the eyes, half as large again as the still, so no background shows)
        if (typeof AkaneCel !== 'undefined' && AkaneCel.ready()) {
            return camera(g, 1 + 0.03 * u, W / 2, H / 2, 18 - 36 * u, 0, () => {
                g.fillStyle = AkaneCel.paint('#a7441f');
                g.fillRect(-200, -200, W + 400, H + 400);
                const o = AkaneCel.close(g, { at: [757, 528], x: W / 2, y: H / 2, s: 1.5, open: 0.84 + 0.16 * k, look: [-14 + 14 * k, 16 - 16 * k], lightT: t });
                if (t >= EYES) {
                    const a = clamp(1.9 - (t - EYES) * 1.5), grow = 0.7 + 0.3 * clamp((twos(t, EYES) - EYES) * 8 + 0.5);
                    for (const [i, [nm, size]] of [['eyeR', 330], ['eyeL', 250]].entries()) {
                        const E = AkaneCel.eye(nm), l = E.lights[0], [x, y] = AkaneCel.point(o, [E.x + l.x, E.y + l.y]);
                        CelFilm.sparkle(g, x, y, size * grow, t, { seed: 3 + i, alpha: a, thick: 0.075, core: 0.3 });
                    }
                }
            });
        }
        camera(g, 1 + 0.03 * u, W / 2, H / 2, 18 - 36 * u, 0, () => {
            g.fillStyle = Akane.C.skin;
            g.fillRect(-200, -200, W + 400, H + 400);
            Akane.close(g, W / 2 + 8 * s, H / 2 + 6 * s, s, { detail: 1, open: 0.84 + 0.16 * k, look: [-3 + 3 * k, 3.5 - 3.5 * k], lightT: t, hair });
            // the lights in her eyes flare as they turn to him: a cross-filter star on each
            if (t >= EYES) {
                const a = clamp(1.9 - (t - EYES) * 1.5), grow = 0.7 + 0.3 * clamp((twos(t, EYES) - EYES) * 8 + 0.5);
                for (const [i, [E, size]] of [[Akane.EYE_NEAR, 330], [Akane.EYE_FAR, 230]].entries()) {
                    const l = E.lights[0];
                    CelFilm.sparkle(g, W / 2 + (8 + E.iris.x + l.x) * s, H / 2 + (6 + E.iris.y + l.y) * s, size * grow, t, { seed: 3 + i, alpha: a, thick: 0.075, core: 0.3 });
                }
            }
        });
    }

    // The genre's background for a heart that has just been hit: the place goes away and there
    // is only a blush of colour with soap bubbles drifting up it.
    function dreamy(g, t, t0) {
        const gr = g.createLinearGradient(0, 0, 0, H);
        gr.addColorStop(0, '#f6b3c2');
        gr.addColorStop(0.55, '#fbd8c4');
        gr.addColorStop(1, '#c6ecd8');
        g.fillStyle = gr;
        g.fillRect(-300, -300, W + 600, H + 600);
        const r = Motion.rng('dreamy'), tt = twos(t, t0) - t0;
        const disc = (x, y, rad) => { g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); };
        // airbrushed clouds of light
        for (let i = 0; i < 8; i++) {
            const x = r() * W, y = r() * H, rad = 160 + r() * 220, c = g.createRadialGradient(x, y, 0, x, y, rad);
            c.addColorStop(0, 'rgba(255,250,240,0.42)');
            c.addColorStop(1, 'rgba(255,250,240,0)');
            g.fillStyle = c;
            g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
        }
        // lights out of focus, far behind: flat discs with a paler rim, drifting slowly
        for (let i = 0; i < 10; i++) {
            const x = r() * W, y0 = r() * (H + 300), rad = 50 + r() * 110, v = 7 + r() * 14, tint = ['255,255,255', '255,236,200', '226,255,244'][i % 3];
            const y = ((((y0 - v * tt) % (H + 300)) + (H + 300)) % (H + 300)) - 150;
            g.fillStyle = `rgba(${tint},0.13)`;
            disc(x, y, rad);
            g.fill();
            g.strokeStyle = `rgba(${tint},0.2)`;
            g.lineWidth = 3;
            disc(x, y, rad - 1.5);
            g.stroke();
        }
        // soap bubbles drifting up: a film of white, a rim, the colours a bubble carries along
        // its lower edge, its window light and the small light opposite
        const HUES = ['150,226,236', '255,170,202', '255,238,170'];
        for (let i = 0; i < 30; i++) {
            const x0 = r() * W, y0 = r() * (H + 160), rad = 9 + r() * r() * 54, v = 26 + r() * 60, ph = r() * 6.28;
            const y = ((((y0 - v * tt) % (H + 160)) + (H + 160)) % (H + 160)) - 80, x = x0 + 14 * Math.sin(ph + tt * 1.4);
            g.fillStyle = 'rgba(255,255,255,0.17)';
            disc(x, y, rad);
            g.fill();
            if (rad > 13) {
                g.lineCap = 'round';
                g.lineWidth = Math.max(2, rad * 0.1);
                g.strokeStyle = `rgba(${HUES[i % 3]},0.75)`;
                g.beginPath();
                g.arc(x, y, rad * 0.8, 0.25, 1.75);
                g.stroke();
                g.strokeStyle = `rgba(${HUES[(i + 1) % 3]},0.6)`;
                g.beginPath();
                g.arc(x, y, rad * 0.8, 3.5, 4.3);
                g.stroke();
            }
            g.strokeStyle = 'rgba(255,255,255,0.92)';
            g.lineWidth = Math.max(1.6, rad * 0.07);
            disc(x, y, rad);
            g.stroke();
            g.fillStyle = 'rgba(255,255,255,0.95)';
            g.beginPath();
            g.ellipse(x - rad * 0.42, y - rad * 0.42, rad * 0.2, rad * 0.11, -0.8, 0, Math.PI * 2);
            g.fill();
            if (rad > 13) { disc(x + rad * 0.5, y + rad * 0.44, rad * 0.07); g.fill(); }
        }
        // twinkles: small stars that open and shut on twos, each on its own count
        for (let i = 0; i < 18; i++) {
            const x = r() * W, y = r() * H, base = 9 + r() * 17, off = Math.floor(r() * 4), rate = 4 + Math.floor(r() * 3);
            twinkle(g, x, y, base * TWINK[(Math.floor(tt * rate + 1e-6) + off) % 4], 0.95);
        }
        for (const [i, [x, y, sz]] of [[230, 210, 90], [1210, 300, 120], [1120, 860, 80], [200, 800, 70]].entries()) CelFilm.sparkle(g, x, y, sz, t, { seed: 11 + i, alpha: 0.9 });
    }

    // 3 · his face: he was only passing; on «eyes» it hits him
    function struck(g, t, env) {
        const a0 = twos(t, T2) - T2, a1 = twos(t, EYES2) - EYES2, hit = t >= EYES2;
        const awe = hit ? 1 : 0.45 * clamp(a0 / 0.34);
        const jolt = hit ? (a1 < 0.16 ? 1 : 0.25) : 0;
        const z = hit ? 1.1 + 0.03 * clamp((t - EYES2) / (T3 - EYES2)) : 1 + 0.02 * clamp((t - T2) / (EYES2 - T2));
        const st = {
            awe, jolt, lightT: t,
            blush: hit ? clamp(0.25 + a1 * 3) : 0,
            sweat: hit && a1 >= 0.16 ? clamp((a1 - 0.16) * 1.6 + 0.05) : 0,
            rings: hit && a1 >= 0.16 ? 1 : 0, ringT: a1 * 2.4,
            shock: hit && a1 < 0.33 ? 1 - a1 * 1.5 : 0, // the ticks by his head: four drawings, fading
        };
        // (his close-up is the cel traced from the shot's target still, where a scene loads it;
        // the drawing authored by hand stays for the scenes that do not)
        const him = typeof RikuCel !== 'undefined' && RikuCel.ready() ? () => RikuCel.close(g, st) : () => Riku.close(g, 600, 556, 3.3, st);
        // (the push-in at the hit is about a point near the top of his head, so the loose
        // strand at his crown stays inside the frame instead of touching its edge)
        camera(g, z, 660, hit ? 180 : 560, 0, 0, () => {
            if (!hit) return set(g, env, 'riku', t, him);
            dreamy(g, t, EYES2);
            him();
        });
    }

    // 4 · the rings: from «hypnotize» a ring leaves her pupil on every half beat, grows past the
    // iris, the lids, the face, and the frame fills with them
    const BANDS = ['#efc16d', '#fff1cf', '#c98a3a', '#f6b9c9', '#bfe6d3', '#b9a5e2', '#7fd0c8', '#fff1cf'];
    function rings(g, t, env) {
        const u = (t - T3) / (T4 - T3), s = 12.5 + 4 * ease(u);
        const cx = W / 2, cy = H / 2 + 6;
        // (where a scene loads her traced close-up, the eye is that cel's larger one, brought to
        // the size the drawn eye had: an iris 27.5 units tall)
        const cel = typeof AkaneCel !== 'undefined' && AkaneCel.ready(), E = cel ? AkaneCel.eye('eyeR') : null, k = cel ? 27.5 * s / E.ry : s;
        const I = Akane.EYE_NEAR.iris, RX = cel ? E.rx * k : I.rx * s, RY = cel ? E.ry * k : I.ry * s;
        g.fillStyle = cel ? AkaneCel.paint('#f0aa83') : Akane.C.skin;
        g.fillRect(0, 0, W, H);
        if (cel) AkaneCel.close(g, { at: [E.x, E.y], x: cx, y: cy, s: k, lightT: t });
        else Akane.close(g, cx - I.x * s, cy - I.y * s, s, { detail: 1, lightT: t, look: [0, 0] });
        // the rings, drawn on twos; ring i is born at HYP + i half beats
        const tt = twos(t, HYP), half = (Song.bar(68) - Song.bar(67)) / 8;
        const n = Math.floor((tt - HYP) / half + 1e-6);
        if (n < 0) return;
        const rho = (i) => { const age = tt - (HYP + i * half); return 0.5 + 1.15 * Math.pow(Math.max(0, age), 1.45); };
        // (each ring leans a little its own way and the lean changes with the drawings: rings drawn by hand, one by one)
        const ell = (r, i = 0) => { const m = clamp((r - 1) / 1.5); return Cel.ellipse(cx, cy, RX * r * (1 + (RY / RX - 1) * m), RY * r, 0.05 * Math.sin(i * 2.4 + (tt - HYP) * 2.6), 28); };
        g.save();
        // while the first ring is still inside the iris, the rings are the iris's own
        if (rho(0) < 1) { Cel.trace(g, Cel.path(ell(1), true)); g.clip(); }
        for (let i = 0; i <= n; i++) {
            const e = ell(rho(i), i);
            Cel.fill(g, e, BANDS[i % BANDS.length]);
            // a painted band carries its own light: a pale line just inside its edge
            if (rho(i) > 0.62) {
                g.globalAlpha = 0.5;
                Cel.line(g, ell(rho(i) - 0.045, i), { closed: true, press: 0, color: '#fffaf0', w: Cel.FINE * 1.5, seed: 'rl' + i });
                g.globalAlpha = 1;
            }
            Cel.line(g, e, { closed: true, press: 0, seed: 'rg' + i });
        }
        g.restore();
        // stars are born on the rings and ride outwards with them
        const rs = Motion.rng('ring-stars');
        for (let i = 0; i < 10; i++) {
            const ang = rs() * 6.283, sz = 70 + rs() * 100, at = HYP + 0.5 + i * 0.3, age = tt - at;
            if (age < 0 || age > 1.3) continue;
            const rr = 1.25 + 1.5 * age;
            CelFilm.sparkle(g, cx + Math.cos(ang) * RX * rr * 1.25, cy + Math.sin(ang) * RY * rr * 0.8, sz * clamp(age * 6 + 0.4), t, { seed: 40 + i, alpha: clamp(2.6 - age * 2), thick: 0.07, core: 0.26 });
        }
        // and small painted twinkles between them, opening and shutting as they go
        for (let i = 0; i < 16; i++) {
            const ang = rs() * 6.283, base = 13 + rs() * 16, at = HYP + 0.3 + i * 0.2, age = tt - at, off = Math.floor(rs() * 4);
            if (age < 0 || age > 1.1) continue;
            const rr = 1.05 + 1.3 * age;
            twinkle(g, cx + Math.cos(ang) * RX * rr * 1.3, cy + Math.sin(ang) * RY * rr * 0.82, base * TWINK[(Math.floor(age * 6 + 1e-6) + off) % 4], clamp(3 - age * 2.8));
        }
        // her pupil stays in the middle of it all, with him in it: caught, and sinking
        const P0 = Akane.EYE_NEAR.pupil, P = cel ? { x: E.pupil.x * k, y: E.pupil.y * k, rx: E.pupil.rx * k, ry: E.pupil.ry * k } : { x: 0, y: RY * 0.02, rx: RX * P0.rx, ry: RY * P0.ry };
        Cel.piece(g, {
            shape: Cel.ellipse(cx + P.x, cy + P.y, P.rx, P.ry, 0, 16), fill: cel ? AkaneCel.paint(AkaneCel.C.pupil) : Akane.C.pupil, seed: 'pp',
            inside: (gg) => {
                const v = clamp((tt - HYP) / (T4 - HYP)), rs2 = 0.62 - 0.26 * ease(v);
                gg.save();
                gg.globalAlpha = 0.5;
                gg.translate(cx + P.x + P.rx * 0.1, cy + P.y + P.ry * (0.2 + 0.3 * ease(v)));
                gg.rotate(-0.12 - 0.5 * ease(v));
                // (his traced close-up fills a frame at scale 1; the drawn one did at 3.3. His face's middle is at 640, 450 of the cel)
                if (typeof RikuCel !== 'undefined' && RikuCel.ready()) RikuCel.close(gg, { x: -640 * rs2 / 3.3, y: -450 * rs2 / 3.3, s: rs2 / 3.3, awe: 1, lightT: t, blush: 1 });
                else Riku.close(gg, 0, 0, rs2, { awe: 1, lightT: t, blush: 1 });
                gg.restore();
            },
        });
        const lights = cel ? E.lights.map((l) => ({ x: l.x * k, y: l.y * k, rx: l.rx * k, ry: l.ry * k })) : Akane.EYE_NEAR.lights.map((l) => ({ x: l.x * s, y: l.y * s, rx: l.rx * s, ry: l.ry * s, rot: l.rot }));
        for (const [i, l] of lights.entries()) {
            const tw = 1 + 0.07 * Math.sin(twos(t) * 9 + i * 2.1);
            Cel.fill(g, Cel.ellipse(cx + l.x, cy + l.y, l.rx * tw, l.ry * tw, l.rot ?? 0, 12), cel ? AkaneCel.paint(AkaneCel.C.light) : '#ffffff');
        }
    }

    const SHOTS = [[T0, T1, 'The gust', gust], [T1, T2, 'Her eyes', eyes], [T2, T3, 'His face', struck], [T3, T4, 'The rings', rings]];
    Seg.gaze = {
        from: T0, to: T4,
        shots: SHOTS.map(([a, b, name]) => [a, b, name]),
        draw(g, t, env) {
            const s = SHOTS.find(([a, b]) => t >= a - 1e-6 && t < b - 1e-6) ?? SHOTS[SHOTS.length - 1];
            s[3](g, t, env);
        },
        post: (t) => ({}),
    };
})();
