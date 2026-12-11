// i-ran · the solo (bars 113–133, 186.21–219.04 s): the town at night as she wants to see it,
// place by place, two bars each, cut on the guitar's phrases (every phrase starts on an odd bar
// line), ending at first light over the baseball ground. Staged in brief.md («Solo, staged»).
// The solo is instrumental: every place has one thing she does, and the cuts follow the guitar.
//
// This file is the block: its cuts (from Song.B), the order of the layers in each place, the
// beats the figures act on, and the photo strip's four pictures (drawn from the four booth poses).
// The places are sets/night.js's (the carriage, the crane game, the photo booth, the rooftop) and
// the existing sets' (journey's pier, the video shop, the store's ice-cream chest, the crossing,
// the town's ground at dawn); the figures are cast/akanefig.js's and cast/rikufig.js's. A shot
// whose place or figures are not drawn yet is left out (the film shows the leader there): the
// film never shows a stand-in.
//
// Needs Cel, CelPaint, Song, Seg/Stage; Night, Journey, VideoShop, Konbini, Crossing, Town,
// RikuFig, AkaneFig when they are in.
(() => {
    const B = Song.B, twos = Song.twos;
    const T = (n) => B(n);
    const beat = (B(117) - B(113)) / 16;
    const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
    const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
    // (lift: a figure whose own ground is at height y0 in the set, e.g. kneeling on a bench)
    const camOf = (c, lift = 0) => {
        const f = (x, y, z) => { y += lift; const p = c.pt ? c.pt([x, y, z]) : c.P({ x, y, z }); return c.pt ? [p[0], p[1], c.scaleAt([x, y, z])] : [p.x, p.y, p.s]; };
        f.eye = c.eye; f.fwd = c.fwd; f.y0 = lift; return f;
    };
    // Night's marks are [x, y, z] (y the seat's or bench's top); Town's and the others' are [x, z, y?]
    const nightAt = (p, d) => { p = p ?? d; return { x: p[0], y: p[1], z: p[2] }; };
    // a global by name, seen also when it is a top-level const (not on window)
    const G = (name) => { try { return eval(`typeof ${name} !== 'undefined' ? ${name} : null`); } catch (e) { return null; } };
    const fn = (obj, key) => { const o = G(obj); return o && typeof o[key] === 'function' ? o[key].bind(o) : null; };
    const view = (obj, v) => { const o = G(obj); return !!o && !!o.VIEWS && !!o.VIEWS[v]; };
    // a set's light for a figure at a point, as the figures take it: (col, k) → colour
    const lightOf = (obj, v, x, y, z, t) => {
        const o = G(obj), f = o && (o.light ?? o.under);
        if (!f) return (col) => CelPaint.C(col);
        const r = f.length >= 6 ? (col, k) => f(v, col, x, z, y, t, k) : f(v, x, y, z, t);
        if (typeof r === 'function') return r;
        // (sets/night.js gives the light at a place as { mul, add } on a paint: a paint times mul plus
        // add, the added light weaker on the side turned from it, k 0 lit … 1 in shade)
        if (r && r.mul && r.add) return (col, k = 0) => { const c = CelPaint.C(col), a = 1 - 0.6 * k; return c.map((u, i) => Math.max(0, Math.min(255, u * r.mul[i] + r.add[i] * a))); };
        return (col) => CelPaint.C(col);
    };
    // From the pier (bar 114) to first light's give-back (bar 132) his headphones are on her and his
    // walkman goes with them: every call of his in between draws him without (RikuFig's stand and sit
    // default to wearing them, as in the earlier blocks).
    const BARE = { phones: false, walkman: false };
    const marks = (obj, v) => G(obj)?.VIEWS?.[v]?.marks ?? {};

    // ------------------------------------------------------------------ 113–115: the headphones
    // On the pier's end, closer and lower than postcard 2. She has come down the beam: she crouches
    // in front of him and holds the walkman out in both hands; he takes it on bar 113's third beat;
    // she tilts her head at the headphones; on bar 114 he lifts them over her ears, his hands either
    // side of her head, her hair under the band (a hand check before it renders).
    const PH = { take: B(113, 2), tilt: B(113, 3), lift: B(114), on: B(114, 2) };
    function headphones(g, t, env) {
        const v = 'pierClose', c = Journey.back(g, env, v, t, {}) ?? Journey.cam(v), m = Journey.MARKS?.[v] ?? {};
        const tt = twos(t, T(113));
        const ka = { take: smooth(PH.take - beat * 0.5, PH.take, tt), tilt: smooth(PH.tilt, PH.tilt + beat, tt), on: smooth(PH.lift, PH.on, tt) };
        const ar = m.akane ?? [0.4, 0.6, -2.4], rr = m.riku ?? [0, 0, 0];
        // the hand-over between the two figures: where her held walkman is, and where her ears are
        // (world points from her drawing), so that his hands go to them; while phonesTo is between
        // 0 and 1 he draws the headphones in his hands, at 1 she wears them
        const ao = { view: 'crouch', t, psi: ar[2], holdOut: 1 - ka.take, tilt: ka.tilt, phones: ka.on >= 1 ? 1 : 0 };
        const held = AkaneFig.HELD?.(ar[0], ar[1], ao), ears = AkaneFig.EARS?.(ar[0], ar[1], ao);
        AkaneFig.draw(g, camOf(c), ar[0], ar[1], Journey.light(v, ar[0], ar[1], 0, t), ao);
        RikuFig.kneel(g, camOf(c), rr[0], rr[1], Journey.light(v, rr[0], rr[1], 0, t), { psi: rr[2] ?? 0, t, camera: c, take: ka.take, clip: smooth(PH.take + beat * 0.25, PH.lift - beat * 0.25, tt), walkmanAt: held, phonesTo: ka.on, phonesAt: ears });
        Journey.fore?.(g, env, v, t, {});
    }

    // ------------------------------------------------------------------ 115–117: her first music
    // Close on her (the approved close-up, at night, his headphones on): her eyes go wide on the
    // solo's first note; the rings in her irises spin once outwards; a lock of hair lifts on
    // every beat (on twos between).
    // With her traced close-up (cast/akanecel.js, the still of «Her eyes»): that drawing at night,
    // at the still's framing, his headphones on her (the cup on her left ear, the band under her
    // cloud clip, the lead), the sky over the sea behind her. She listens with her lids a little
    // lowered; on the first note her eyes open wide in two drawings and their lights shimmer, the
    // rings travel once out through her irises, and on every beat the hair at her side lifts and
    // falls back, the lead swinging a quarter of a beat after it. All on twos.
    const MUSIC = { s: (1.035 * 1080) / 1086, at: [744, 543], x: 720, y: 540, lids: [0.8, 0.8, 1, 1.18] };
    const pulse = (u) => Math.exp(-2.6 * u) * (1 - Math.exp(-40 * (u + 0.04)));
    // The night on her traced paints. The still is drawn in the day's last warm light; by the pier
    // at night the same paints are dimmer and a little cooler, and every one of them goes a tenth
    // of the way to the sky's blue-violet (the set's own light, made for the rig's pale paints,
    // turned the still's skin yellow and its hair's lights red).
    const NIGHT = { mul: [0.87, 0.8, 0.86], air: [58, 50, 104], wash: 0.1 };
    const nightOn = (c) => CelPaint.css(CelPaint.C(c).slice(0, 3).map((v, i) => { const m = v * NIGHT.mul[i]; return m + (NIGHT.air[i] - m) * NIGHT.wash; }));
    function firstMusic(g, t, env) {
        const t0 = T(115), tt = twos(t, t0), b = (tt - t0) / beat;
        const A = G('AkaneCel'), F = G('AkaneFig');
        if (!A?.ready?.() || !F?.soloBack) return AkaneFig.face(g, env, t, { light: 'night', phones: 1, wide: smooth(0, 0.5, b), rings: clamp((b - 0.5) / 2), lockBeat: b, back: 'night' });
        F.soloBack(g, env, t, { back: 'night' });
        const n = Math.floor((tt - t0) * 12 + 1e-6), rg = clamp((b - 0.5) / 2);
        const kb = b >= 0 ? pulse(b - Math.floor(b + 1e-6)) : 0, kl = b >= 0.25 ? pulse((b - 0.25) % 1) : 0, ph = tt * 1.5;
        // the hair at her right side (screen left), nothing over her face: it stirs, and lifts on the beat
        const warp = (x, y) => {
            const k = smooth(440, 290, x) * (0.3 + kb);
            return k > 0 ? [x - k * (3 + 5 * Math.sin(ph * 0.8 - y * 0.006)), y - k * (8 + 4 * Math.sin(ph - y * 0.0075 - 1))] : [x, y];
        };
        A.close(g, {
            ...MUSIC, open: MUSIC.lids[n] ?? MUSIC.lids[MUSIC.lids.length - 1], look: [0, n >= 3 ? -4 : 0], lightT: n >= 3 ? t : null,
            rings: rg > 0 && rg < 1 ? Math.min(1, Math.sin(Math.PI * rg) * 1.6) : 0, ringT: rg * 2.6,
            tint: nightOn, warp, phones: { light: nightOn, sway: -16 * kl },
        });
    }

    // ------------------------------------------------------------------ 117–119: the last train
    // Inside the carriage side-on to the window: she kneels on the seat facing the glass, her hands
    // on it; the town's lights slide across the glass and her face; he sits beside her, looking at
    // her. The sweeps are the set's (Night.trainLight) and light both figures.
    function train(g, t, env) {
        const v = 'train', m = marks('Night', v), a = nightAt(m.akane, [-0.62, 0.45, 1.02]), r = nightAt(m.riku, [0.28, 0.45, 0.98]);
        // When their traced cels are there (cast/rikucel.js, cast/akanecel.js: the pair of the target
        // still of this very shot, on the carriage's camera, which has the still's lens), they are
        // the drawing, held as the still has them: the car's roll goes through both as a lean on
        // twos (her hands stay on the glass, his on his thighs), her hair's ends swing after it,
        // he blinks once, the passing lamps light them as the set's sweep says, and both throw
        // their shadow on the moquette as the still's pair does.
        const cels = typeof RikuCel !== 'undefined' && RikuCel.seatReady?.() && typeof AkaneCel !== 'undefined' && AkaneCel.windowReady?.();
        const traced = (gg, c) => {
            const tt = twos(t, T(117)), td = tt - T(117), roll = Night.sway ? Night.sway(tt).roll : 0, lag = Night.sway ? Night.sway(tt - 0.25).roll : 0;
            const La = lightOf('Night', v, a.x, a.y + 0.45, a.z, t), Lr = lightOf('Night', v, r.x, r.y + 0.45, r.z, t);
            const lit = (L) => (col, k = 0.3) => CelPaint.css(L(col, k));
            // the shadows: each silhouette slid down the light on the bench's back and cushion
            const S = Night.TRAIN.SEAT, bench = [[S.x0, S.backTop, 1.28], [S.x1, S.backTop, 1.28], [S.x1, S.top - S.roll, S.front], [S.x0, S.top - S.roll, S.front]].map((q) => c.pt(q));
            gg.save();
            gg.beginPath();
            bench.forEach((q, i) => (i ? gg.lineTo(q[0], q[1]) : gg.moveTo(q[0], q[1])));
            gg.closePath();
            gg.clip();
            CelPaint.soft(gg, 2.5, (g2) => {
                AkaneCel.window(g2, { x: -24, y: 7, shadow: '#5b2f4a' });
                RikuCel.seat(g2, { x: -22, y: 6, shadow: '#5b2f4a' });
            }, { op: 'multiply', alpha: 0.62 });
            gg.restore();
            AkaneCel.window(gg, { lean: roll * 2.2, hair: lag * 520, phones: 1, light: lit(La), tint: (hex) => CelPaint.css(La(hex, 0.3)) });
            const blink = td >= 1.25 && td < 1.25 + 1 / 12 ? 1 : td >= 1.25 + 1 / 12 && td < 1.25 + 2 / 12 ? 0.5 : 0;
            RikuCel.seat(gg, { lean: roll * 1.8, blink, tint: (hex) => CelPaint.css(Lr(hex, 0.3)) });
        };
        const between = (gg) => {
            const c = Night.cam(v);
            if (cels) return traced(gg, c);
            // he sits on the bench (seat: its top's height) facing into the carriage, looking at her head
            // (AkaneFig.EARS' crown); she kneels on it facing the glass whatever psi says
            RikuFig.sit(gg, camOf(c), r.x, r.z, lightOf('Night', v, r.x, r.y + 0.45, r.z, t), { psi: m.rikuPsi ?? Math.PI, t, look: AkaneFig.EARS?.(a.x, a.z, { view: 'window', y: a.y })?.crown ?? [a.x, a.y + 1.1, a.z], camera: c, seat: r.y, ...BARE });
            AkaneFig.draw(gg, camOf(c, a.y), a.x, a.z, lightOf('Night', v, a.x, a.y + 0.45, a.z, t), { view: 'window', t, phones: 1, y: a.y, camera: c });
        };
        Night.back(g, env, v, t, { between });
        Night.fore(g, env, v, t, {});
    }

    // ------------------------------------------------------------------ 119–121: the crane game
    // From inside the glass case among the prizes: her face pressed to the glass, his hand on the
    // joystick; the claw comes down on a plush gull, lifts it, drops it on bar 120's downbeat
    // (the set's claw). She laughs from the drop on.
    function crane(g, t, env) {
        const v = 'crane', c = Night.cam(v), m = marks('Night', v), laugh = smooth(T(120), T(120) + beat, twos(t, T(119)));
        // (the traced drawings, where they are loaded: her from the still of her with the box, cut
        // above the box, which the prizes' pile stands in front of; him from his close-up, turned
        // over to face her and the claw. The rig's two had wide flat faces and arms like hoses:
        // «deformed bodies, deformed faces». No hands in this framing: his is on the stick below it.)
        const cels = typeof AkaneCel !== 'undefined' && AkaneCel.boxReady?.() && typeof RikuCel !== 'undefined' && RikuCel.ready?.();
        const between = (gg) => {
            if (cels) {
                const L = lightOf('Night', v, 0, 1.2, 0, t), tint = (hex) => CelPaint.css(L(hex, 0.3));
                const sR = 0.62, sA = 0.8, AY = 650;
                gg.save(); gg.translate(1010, 540); gg.scale(-1, 1);
                RikuCel.close(gg, { x: -641 * sR, y: -445.5 * sR, s: sR, awe: 0.4 * laugh, tint });
                gg.restore();
                gg.save(); gg.beginPath(); gg.rect(0, 0, 1440, AY + (733 - 400) * sA); gg.clip();
                AkaneCel.box(gg, { at: [885, 400], x: 520, y: AY, s: sA, look: [0, -5], shut: laugh > 0.5, tint });
                gg.restore();
                return;
            }
            AkaneFig.pressed?.(gg, c, t, { at: m.akane, laugh, phones: 1, light: lightOf('Night', v, 0, 1.2, 0, t) });
            RikuFig.joystick?.(gg, c, t, { at: m.riku, light: lightOf('Night', v, 0, 0.9, 0, t) });
        };
        Night.back(g, env, v, t, { between });
        Night.fore(g, env, v, t, { face: m.face });
    }

    // ------------------------------------------------------------------ 121–123: the photo booth
    // Four flashes on the four beats of bar 121, a pose each: she startled; she copying his peace
    // sign; she trying on his frown; the two of them laughing. On bar 122 the strip drops out of the
    // slot and we see the four pictures in it: each is the booth view at its pose, frozen at its
    // flash, printed into the strip's quads.
    const FLASH = [0, 1, 2, 3].map((k) => B(121, k));
    const poseAt = (t) => FLASH.reduce((a, f, i) => (t >= f - 1e-6 ? i : a), 0);
    function boothFrame(g, t, env, pose) {
        const v = 'booth', m = marks('Night', v), c = Night.cam(v), L = (x) => lightOf('Night', v, x, 0.9, 0, t);
        const between = (gg) => {
            const r = nightAt(m.riku, [0.2, 0.45, 0.76]), a = nightAt(m.akane, [-0.2, 0.45, 0.76]);
            RikuFig.booth(gg, camOf(c), r.x, r.z, L(r.x), { pose, t, camera: c, seat: r.y });
            AkaneFig.booth(gg, camOf(c), a.x, a.z, L(a.x), { pose, t, phones: 1, camera: c, seat: a.y });
        };
        Night.back(g, env, v, t, { between, pose });
        Night.fore(g, env, v, t, { pose });
    }
    // Expose the negative after the flash has decayed. A second print can be
    // seen in the last train, even if playback seeks straight to that shot.
    function negatives(env) {
        return FLASH.map((f, i) => Motion.sprite('i-ran/solo/negative/' + i,
            { x: 0, y: 0, w: 1440, h: 1080 }, Math.min(env.k, 0.5), (gg) => {
                Cel.begin(gg, env);
                boothFrame(gg, f + 5 / 24, env, i);
            }));
    }
    function booth(g, t, env) {
        if (t < T(122)) return boothFrame(g, t, env, poseAt(t));
        const pics = negatives(env);
        Night.back(g, env, 'strip', t, {
            frame: (gg, i, quad) => Motion.quad(gg, pics[i].canvas, quad, 8),
        });
        Night.fore(g, env, 'strip', t, {});
    }

    // ------------------------------------------------------------------ 123–125: the video shop
    // The shop's shelves at night: she sits on the floor among piles of tapes with three television
    // sets on at once in front of her (three of our own cartoons), the headphones on, the shop's cat
    // on her lap; he leans on the shelf watching her watch.
    // (sets/videoshop.js 'night': marks [x, z], headings VIEWS.night.face (0 = +z), the cat's mark
    // on her lap at catY (cast/akanesolo.js's 'floor' draws it), and the gondola's end upright he leans on, against his left shoulder;
    // VideoShop.tvLight is the screens' flickering light at a place, with L.dir)
    function videoNight(g, t, env) {
        const v = 'night', V0 = VideoShop.VIEWS[v], m = V0.marks ?? {}, face = V0.face ?? {}, c = VideoShop.cam(v);
        const tv = (x, y, z) => VideoShop.tvLight?.(x, y, z, t) ?? ((col) => CelPaint.C(col));
        const between = (gg) => {
            const [rx, rz] = m.riku, [ax, az] = m.akane;
            RikuFig.lean(gg, camOf(c), rx, rz, tv(rx, 1.2, rz), { t, psi: face.riku, look: [ax, 0.8, az], lean: V0.lean, camera: c, ...BARE });
            AkaneFig.draw(gg, camOf(c), ax, az, tv(ax, 0.5, az), { view: 'floor', t, psi: face.akane, phones: 1, camera: c });
        };
        VideoShop.back(g, env, v, t, { between });
        VideoShop.fore?.(g, env, v, t, {});
    }

    // ------------------------------------------------------------------ 125–127: the ice-cream chest
    // By the store's counter: she slides the chest's lid and the cold breathes out white over her
    // face; she picks two ice lollies and holds one up to him (a hand check).
    const CH = { slide: [B(125), B(125, 2)], pick: B(126), up: B(126, 2) };
    function chest(g, t, env) {
        const v = 'chest', c = Konbini.cam(v), m = marks('Konbini', v), tt = twos(t, T(125));
        const o = { lid: smooth(CH.slide[0], CH.slide[1], tt), breath: smooth(CH.slide[1] - beat, CH.slide[1] + beat * 2, tt) * (1 - smooth(CH.up, CH.up + beat * 3, tt)), taken: tt >= CH.pick };
        const cold = (x, y, z) => Konbini.chestLight?.(x, y, z, t, o) ?? ((col) => CelPaint.C(col));
        // (sets/konbini.js 'chest', seen from inside the chest: o.between is clipped to its opening,
        // o.inside is not, for her hand reaching in; headings VIEWS.chest.face)
        const face = Konbini.VIEWS[v].face ?? {}, [rx, rz] = m.riku, [ax, az] = m.akane;
        const ao = { view: 'chest', t, psi: face.akane, phones: 1, lid: o.lid, pick: smooth(CH.pick - beat, CH.pick, tt), holdUp: smooth(CH.up - beat * 0.5, CH.up, tt), camera: c };
        const between = (gg) => {
            RikuFig.stand(gg, camOf(c), rx, rz, cold(rx, 1.4, rz), { t, psi: face.riku, look: [ax, 1.5, az], camera: c, ...BARE });
            AkaneFig.draw(gg, camOf(c), ax, az, cold(ax, 1.4, az), ao);
        };
        const inside = (gg) => AkaneFig.draw(gg, camOf(c), ax, az, cold(ax, 0.8, az), { ...ao, layer: 'inside' });
        Konbini.back(g, env, v, t, { ...o, between, inside });
        Konbini.fore(g, env, v, t, o);
    }

    // ------------------------------------------------------------------ 127–129: the crossing
    // At the barrier at their height, eating the lollies; the last train passes and its windows
    // strobe light across their faces on twos (the set's train and its light).
    function crossing(g, t, env) {
        // (the set's night light is a wash towards the lamps' colour: whole, it lifted their hair and
        // their ink line to a pale grey, a light edge round each of them. As in link.js: a paint takes
        // the set's light by its own lightness, its darks a quarter of it over the night's own dark)
        const keepDarks = (col, lit) => {
            const cc = CelPaint.C(col), Y = (0.3 * cc[0] + 0.59 * cc[1] + 0.11 * cc[2]) / 255, u = Math.min(1, Math.max(0, (Y - 0.05) / 0.5)), w = 0.25 + 0.75 * u * u * (3 - 2 * u);
            return [0.5, 0.52, 0.66].map((n, j) => { const d = cc[j] * n; return d + (lit[j] - d) * w; });
        };
        const v = 'barrier', c = Crossing.cam(v), m = marks('Crossing', v), L = (x, z) => (col, k) => Crossing.light ? keepDarks(col, Crossing.light(v, col, x, z, 1.2, t, k)) : CelPaint.C(col);
        // (the two of them from the traced still of them hand in hand, the bar across their hips:
        // the rig's two stood here with flat faces and hanging arms. The lollies go with the rig.)
        const pair = typeof PairCel !== 'undefined' && PairCel.ready?.();
        const between = (gg) => {
            if (pair) {
                const La = L(m.akane?.[0] ?? 0, m.akane?.[1] ?? 0), s = 1.9, tb = (twos(t) - T(127)) / beat, bl = (at) => (tb >= at && tb < at + 0.25 ? 1 : tb >= at + 0.25 && tb < at + 0.5 ? 0.5 : 0);
                PairCel.air(gg, { x: 585 - 547 * s, y: 345 - 376 * s, s, rim: false, weight: 1.7, mouth: 0.3, blinkA: bl(3), blinkR: bl(5.5), lightT: twos(t), // (their lines of colour keep the night's dark: washed by the train's light they were a pale edge round each of them)
                    tint: (hex, it) => CelPaint.css(it && it.e ? CelPaint.C(hex).map((u, j) => u * [0.5, 0.52, 0.66][j]) : La(hex, 0.3)) });
                return;
            }
            RikuFig.stand?.(gg, camOf(c), m.riku?.[0] ?? 0, m.riku?.[1] ?? 0, L(m.riku?.[0] ?? 0, m.riku?.[1] ?? 0), { t, lolly: 1, look: [m.akane?.[0] ?? 0, 1.45, m.akane?.[1] ?? 0], camera: c, ...BARE });
            AkaneFig.draw(gg, camOf(c), m.akane?.[0] ?? 0, m.akane?.[1] ?? 0, L(m.akane?.[0] ?? 0, m.akane?.[1] ?? 0), { view: 'barrier', t, phones: 1, lolly: 1, camera: c });
        };
        Crossing.back(g, env, v, t, { between, train: { at: B(127, 2) } });
        Crossing.fore(g, env, v, t, { train: { at: B(127, 2) } });
    }

    // ------------------------------------------------------------------ 129–131: the rooftop
    // Side by side against the water tank's legs, the town below; the aurora thins as the east
    // turns pale; on bar 130 her head drops onto his shoulder.
    function roof(g, t, env) {
        const v = 'roof', m = marks('Night', v), dawn = smooth(T(129), T(131), t), lean = smooth(B(130), B(130, 2), twos(t, T(129)));
        const between = (gg) => {
            const c = Night.cam(v);
            // (at lean 1 her right temple rests at AkaneFig.SHOULDER_REST: his left shoulder's top goes there)
            const r = nightAt(m.riku, [0.3, 0, 0]), a = nightAt(m.akane, [-0.3, 0, 0]);
            RikuFig.sit(gg, camOf(c, r.y), r.x, r.z, lightOf('Night', v, r.x, r.y + 0.5, r.z, t), { psi: m.rikuPsi ?? 0, t, ground: true, camera: c, shoulder: lean, shoulderAt: AkaneFig.SHOULDER_REST?.(a.x, a.z, { y: a.y }), ...BARE });
            AkaneFig.draw(gg, camOf(c, a.y), a.x, a.z, lightOf('Night', v, a.x, a.y + 0.5, a.z, t), { view: 'sit', t, phones: 1, lean, psi: m.akanePsi, y: a.y, camera: c });
        };
        Night.back(g, env, v, t, { between, dawn });
        Night.fore(g, env, v, t, { dawn });
    }

    // ------------------------------------------------------------------ 131–133: first light
    // The town's ground at dawn: she looks up, over the baseball ground the round cloud is waiting,
    // lit from inside; then close on the two of them: she takes the headphones off and gives them
    // back to him (bar 132).
    function firstLight(g, t, env) {
        if (t < T(132)) {
            // the round cloud waiting over the ground, lit from inside (where verse 3's beam comes from)
            const v = 'groundDawn', S = G('SkyEv'), ev = { cloud: { k: 1, glow: smooth(T(131), B(131, 2), twos(t, T(131))), to: 0 }, beam: 0, aurora: 0, hour: 'dawn', t: twos(t) };
            const c = Town.back(g, env, v, t, S ? S.sky(env, v, t, ev, { dawn: 1, events: ev }) : { dawn: 1 }) ?? Town.cam(v), m = marks('Town', v);
            // (Town's dawn marks are [x, z, y], y the mound's top; he faces her, PSI_D)
            const a = m.akane, r = m.riku, y0 = m.y ?? a[2] ?? 0, cam = camOf(c, y0), psi = Math.atan2(a[0] - r[0], a[1] - r[1]);
            RikuFig.stand(g, cam, r[0], r[1], lightOf('Town', v, r[0], y0 + 1, r[1], t), { t, psi, look: 'up', camera: c, ...BARE });
            AkaneFig.draw(g, cam, a[0], a[1], lightOf('Town', v, a[0], y0 + 1, a[1], t), { view: 'groundDawn', t, phones: 1, y: y0, camera: c, lookUp: smooth(T(131), B(131, 2), twos(t, T(131))) });
            Town.fore?.(g, env, v, t, { dawn: 1 });
            return;
        }
        const k = smooth(T(132), B(132, 3), twos(t, T(132)));
        AkaneFig.face(g, env, t, { light: 'dawn', phones: 1 - k, giveBack: k, two: true, back: 'dawn' });
    }

    // ------------------------------------------------------------------ the shots
    const ready = {
        headphones: () => !!G('Journey')?.MARKS?.pierClose && !!fn('AkaneFig', 'draw') && !!fn('RikuFig', 'kneel'),
        firstMusic: () => !!fn('AkaneFig', 'face') && !!G('AkaneFig')?.FACE?.night,
        train: () => view('Night', 'train') && !!fn('RikuFig', 'sit'),
        crane: () => view('Night', 'crane') && !!fn('AkaneFig', 'pressed') && !!fn('RikuFig', 'joystick'),
        booth: () => view('Night', 'booth') && view('Night', 'strip') && !!fn('AkaneFig', 'booth') && !!fn('RikuFig', 'booth'),
        videoNight: () => view('VideoShop', 'night') && !!fn('RikuFig', 'lean'),
        chest: () => view('Konbini', 'chest') && !!fn('RikuFig', 'stand'),
        crossing: () => view('Crossing', 'barrier') && !!fn('RikuFig', 'stand'),
        roof: () => view('Night', 'roof') && !!fn('RikuFig', 'sit'),
        firstLight: () => view('Town', 'groundDawn') && !!fn('RikuFig', 'stand') && !!fn('AkaneFig', 'face'),
    };
    const SHOTS = [
        [T(113), T(115), 'The headphones', headphones, ready.headphones],
        [T(115), T(117), 'Her first music', firstMusic, ready.firstMusic],
        [T(117), T(119), 'The last train', train, ready.train],
        [T(119), T(121), 'The crane game', crane, ready.crane],
        [T(121), T(123), 'The photo booth', booth, ready.booth],
        [T(123), T(125), 'The video shop', videoNight, ready.videoNight],
        [T(125), T(127), 'The ice-cream chest', chest, ready.chest],
        [T(127), T(129), 'The crossing', crossing, ready.crossing],
        [T(129), T(131), 'The rooftop', roof, ready.roof],
        [T(131), T(133), 'First light', firstLight, ready.firstLight],
    ].filter((s) => { try { return s[4](); } catch (e) { return false; } });
    Seg.solo = {
        from: T(113), to: T(133),
        shots: SHOTS.map(([a, b, name]) => [a, b, name]),
        draw(g, t, env) {
            const s = SHOTS.find(([a, b]) => t >= a - 1e-6 && t < b - 1e-6);
            if (s) s[3](g, t, env);
            else Stage.leader.draw(g, t, env);
        },
        post: () => ({}),
        negatives,
        dev: { PH, FLASH, CH, poseAt, ready },
    };
})();
