// Verse 1, bars 65–70: «…auburn hair and tawny eyes, the kind of eyes that hypnotize me through».
// Four shots: a gust from the shop's door lifts her hair and she looks up; her eyes; his face;
// and the rings that go out from her pupil until the frame is nothing else.
(() => {
    const { W, H, clamp, ease, camera } = Stage;
    const B = Song.B, twos = Song.twos;
    const T0 = B(65), T1 = B(66), T2 = B(67), T3 = B(67, 3), T4 = B(70);
    const HAIR = Song.snap(Song.word('hair')), EYES = Song.snap(Song.word('eyes')), EYES2 = Song.snap(Song.word('eyes-2')), HYP = Song.snap(Song.word('hypnotize'));
    const CLOCK = 21 * 3600 + 47 * 60 + 12; // the shop's clock: it is 21:47 and it does not move while they look at each other
    const set = (g, env, view, t, fn) => {
        if (typeof Konbini !== 'undefined') Konbini.back(g, env, view, t, { clock: CLOCK });
        else { g.fillStyle = view === 'riku' ? '#d9d2c2' : '#cfdcd6'; g.fillRect(-200, -200, W + 400, H + 400); }
        fn();
        if (typeof Konbini !== 'undefined') Konbini.fore(g, env, view, t);
    };

    // 1 · the gust: the door has opened behind him; her hair lifts on «hair», then she looks up
    function gust(g, t, env) {
        const u = (t - T0) / (T1 - T0);
        const tg = twos(t, HAIR) - HAIR;
        // the gust: up in three drawings, held fluttering for half a second, then it dies away
        const hair = tg < 0 ? null : { amt: 64 * (1 - Math.exp(-(tg + 0.06) / 0.07)) * (tg < 0.5 ? 1 : Math.exp(-(tg - 0.5) / 0.42)), phase: tg * 10 };
        // she was reading a label; her eyes come up over three drawings
        const LOOK = B(65, 2), k = clamp(Math.floor((twos(t, LOOK) - LOOK) * 12 + 1e-6) / 2 + (t >= LOOK ? 0.34 : 0));
        const open = 0.52 + 0.48 * k, look = [1.5 - 4 * k, 5 - 4.5 * k];
        camera(g, 1 + 0.05 * u, W / 2, H * 0.45, 0, 0, () => set(g, env, 'akane', t, () => Akane.close(g, 880, 470, 2.15, { open, look, hair, lightT: t })));
    }

    // 2 · her eyes: on «eyes» they turn to him (to us)
    function eyes(g, t, env) {
        const u = (t - T1) / (T2 - T1), s = 7.6;
        const k = t < EYES ? 0 : clamp((twos(t, EYES) - EYES) * 12 / 2 + 0.5);
        const hair = { amt: 5 * Math.cos((twos(t, T1) - T1) * 4), phase: 2 };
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
        for (let i = 0; i < 8; i++) {
            const x = r() * W, y = r() * H, rad = 160 + r() * 220, c = g.createRadialGradient(x, y, 0, x, y, rad);
            c.addColorStop(0, 'rgba(255,250,240,0.42)');
            c.addColorStop(1, 'rgba(255,250,240,0)');
            g.fillStyle = c;
            g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
        }
        for (let i = 0; i < 30; i++) {
            const x0 = r() * W, y0 = r() * (H + 160), rad = 9 + r() * r() * 54, v = 26 + r() * 60, ph = r() * 6.28;
            const y = ((((y0 - v * tt) % (H + 160)) + (H + 160)) % (H + 160)) - 80, x = x0 + 14 * Math.sin(ph + tt * 1.4);
            g.fillStyle = 'rgba(255,255,255,0.2)';
            g.beginPath();
            g.arc(x, y, rad, 0, Math.PI * 2);
            g.fill();
            g.strokeStyle = 'rgba(255,255,255,0.9)';
            g.lineWidth = Math.max(1.6, rad * 0.07);
            g.stroke();
            g.fillStyle = 'rgba(255,255,255,0.95)';
            g.beginPath();
            g.ellipse(x - rad * 0.42, y - rad * 0.42, rad * 0.2, rad * 0.11, -0.8, 0, Math.PI * 2);
            g.fill();
        }
        for (const [i, [x, y, sz]] of [[230, 210, 90], [1210, 300, 120], [1120, 860, 80], [200, 800, 70]].entries()) CelFilm.sparkle(g, x, y, sz, t, { seed: 11 + i, alpha: 0.9 });
    }

    // 3 · his face: he was only passing; on «eyes» it hits him
    function struck(g, t, env) {
        const a0 = twos(t, T2) - T2, a1 = twos(t, EYES2) - EYES2, hit = t >= EYES2;
        const awe = hit ? 1 : 0.45 * clamp(a0 / 0.34);
        const jolt = hit ? (a1 < 0.16 ? 1 : 0.25) : 0;
        const z = hit ? 1.1 + 0.03 * clamp((t - EYES2) / (T3 - EYES2)) : 1 + 0.02 * clamp((t - T2) / (EYES2 - T2));
        const him = () => Riku.close(g, 600, 556, 3.3, {
            awe, jolt, lightT: t,
            blush: hit ? clamp(0.25 + a1 * 3) : 0,
            sweat: hit && a1 >= 0.16 ? clamp((a1 - 0.16) * 1.6 + 0.05) : 0,
            rings: hit && a1 >= 0.16 ? 1 : 0, ringT: a1 * 2.4,
        });
        camera(g, z, 660, 560, 0, 0, () => {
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
        const I = Akane.EYE_NEAR.iris, RX = I.rx * s, RY = I.ry * s;
        g.fillStyle = Akane.C.skin;
        g.fillRect(0, 0, W, H);
        Akane.close(g, cx - I.x * s, cy - I.y * s, s, { detail: 1, lightT: t, look: [0, 0] });
        // the rings, drawn on twos; ring i is born at HYP + i half beats
        const tt = twos(t, HYP), half = (Song.bar(68) - Song.bar(67)) / 8;
        const n = Math.floor((tt - HYP) / half + 1e-6);
        if (n < 0) return;
        const rho = (i) => { const age = tt - (HYP + i * half); return 0.5 + 1.15 * Math.pow(Math.max(0, age), 1.45); };
        const ell = (r) => { const m = clamp((r - 1) / 1.5); return Cel.ellipse(cx, cy, RX * r * (1 + (RY / RX - 1) * m), RY * r, 0, 28); };
        g.save();
        // while the first ring is still inside the iris, the rings are the iris's own
        if (rho(0) < 1) { Cel.trace(g, Cel.path(ell(1), true)); g.clip(); }
        for (let i = 0; i <= n; i++) {
            const e = ell(rho(i));
            Cel.fill(g, e, BANDS[i % BANDS.length]);
            Cel.line(g, e, { closed: true, press: 0, seed: 'rg' + i });
        }
        g.restore();
        // stars are born on the rings and ride outwards with them
        const rs = Motion.rng('ring-stars');
        for (let i = 0; i < 7; i++) {
            const ang = rs() * 6.283, sz = 90 + rs() * 80, at = HYP + 0.5 + i * 0.42, age = tt - at;
            if (age < 0 || age > 1.3) continue;
            const rr = 1.25 + 1.5 * age;
            CelFilm.sparkle(g, cx + Math.cos(ang) * RX * rr * 1.25, cy + Math.sin(ang) * RY * rr * 0.8, sz * clamp(age * 6 + 0.4), t, { seed: 40 + i, alpha: clamp(2.6 - age * 2), thick: 0.07, core: 0.26 });
        }
        // her pupil stays in the middle of it all, with him in it: caught, and sinking
        const P = Akane.EYE_NEAR.pupil, pup = Cel.ellipse(cx, cy + RY * 0.02, RX * P.rx, RY * P.ry, 0, 16);
        Cel.piece(g, {
            shape: pup, fill: Akane.C.pupil, seed: 'pp',
            inside: (gg) => {
                const v = clamp((tt - HYP) / (T4 - HYP)), rs2 = 0.62 - 0.26 * ease(v);
                gg.save();
                gg.globalAlpha = 0.5;
                gg.translate(cx + RX * P.rx * 0.1, cy + RY * P.ry * (0.2 + 0.3 * ease(v)));
                gg.rotate(-0.12 - 0.5 * ease(v));
                Riku.close(gg, 0, 0, rs2, { awe: 1, lightT: t, blush: 1 });
                gg.restore();
            },
        });
        for (const [i, l] of Akane.EYE_NEAR.lights.entries()) {
            const tw = 1 + 0.07 * Math.sin(twos(t) * 9 + i * 2.1);
            Cel.fill(g, Cel.ellipse(cx + l.x * s, cy + l.y * s, l.rx * s * tw, l.ry * s * tw, l.rot ?? 0, 12), '#ffffff');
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
