// i-ran · the link (bars 81–89, 133.46–146.67 s): he has run to the river. Staged in brief.md
// («Link, staged»): he runs in under the railway's viaduct along the left bank's crest path and
// drops against the drinks machine there; the jolt drops a can into its tray; he holds it to his
// cheek and looks back along the path the way he came: nobody; he leans his head back and the
// camera tilts up to the night sky, where one small round cloud crosses against the wind.
//
// This file is the block: its cuts (on bar lines, from Song.B), its joins and his marks in time.
// The place is sets/town.js's night (views under, tray, under2, path, tilt, with its marks); Riku
// is his figure's (cast/rikufig.js: the run on the crowd rig, then slumped and sitting). A shot
// whose view is not painted yet is left out (the film shows the leader there); a figure not drawn
// yet stands in as the crowd kit's (Mob), for the lead's stills only.
//
// Needs Cel, CelPaint, Song, Seg/Stage, Town, Mob; RikuFig when it is in.
(() => {
    const B = Song.B, twos = Song.twos;
    const T81 = B(81), T83 = B(83), T84 = B(84), T85 = B(85), T86 = B(86), T87 = B(87), T89 = B(89);
    const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u;
    const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
    const has = (view) => typeof Town !== 'undefined' && !!(Town.VIEWS ?? {})[view];
    const V = (view) => Town.VIEWS[view];
    // the town's cameras on the crest path: the figures' rig stands at y = 0, the path is at y0
    const camOf = (c, y0 = 0) => {
        const f = (x, y, z) => { const p = c.pt ? c.pt([x, y + y0, z]) : c.P({ x, y: y + y0, z }); return c.pt ? [p[0], p[1], c.scaleAt([x, y + y0, z])] : [p.x, p.y, p.s]; };
        f.eye = c.eye; f.fwd = c.fwd; f.y0 = y0; return f;
    };
    // how a figure is lit where it stands: the town's night light when it gives one, else the
    // crossing's night grade (the same blue-grey ramp), else as painted
    // Against the machine he sits inside its light, and the set's light is a wash towards the
    // lamp's colour: on him it lifted his black hair, his line and his shirt's shade to a pale
    // grey-green (a ghost in front of the machine). A wash is scaled by the paint's own
    // lightness: his lights take the set's light whole and his darks a quarter of it, from the
    // paint as the night alone leaves it.
    const NIGHT = [0.5, 0.52, 0.66];
    const keepDarks = (col, lit) => {
        const c = CelPaint.C(col), L = (0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]) / 255, u = clamp((L - 0.05) / 0.5), w = 0.25 + 0.75 * u * u * (3 - 2 * u);
        return [0, 1, 2].map((j) => { const d = c[j] * NIGHT[j]; return d + (lit[j] - d) * w; });
    };
    const lightAt = (view, x, z, y, t) => (col, k) => {
        if (typeof Town !== 'undefined' && Town.under) return keepDarks(col, Town.under(view, col, x, z, y, t, k));
        if (typeof Crossing !== 'undefined' && Crossing.nightCol) return Crossing.nightCol(CelPaint.C(col));
        return CelPaint.C(col);
    };
    const beat = (B(85) - B(81)) / 16;

    // ------------------------------------------------------------------ where he is
    // He runs in along the path (marks.run: from behind the camera towards the machine), at the
    // chorus's pace (a step of 2.0 m on every beat), and slows in three strides to stop in front
    // of the machine (marks.riku is where his hips end up as he sits with his back against it).
    // Then he turns round, drops back against the machine and slides down it.
    const RSTRIDE = 2.0, RUN = RSTRIDE / beat;
    const STOP = T81 + 4 * beat;              // stopped on bar 82's downbeat: he passes the camera on bar 81's
    const SLOW = 3 * beat;                    // three strides to stop: speed falls linearly to 0
    const TURN = STOP + beat * 0.5;           // turns round (half a beat)
    const DROP = TURN + beat;                 // back hits the machine; slides down over a beat
    const SAT = DROP + beat;                  // sitting from here, panting on every beat
    function path() {
        const m = V('under').marks, a = m.run[0], b = m.run[1];
        return { a, b, len: Math.hypot(b[0] - a[0], b[1] - a[1]) };
    }
    // distance run along the path at t (constant speed, then a linear slow to a stop at STOP)
    function along(t) {
        const tt = twos(t, T81), dSlow = RUN * SLOW / 2, { len } = path(), d0 = len - (RUN * (STOP - SLOW - T81) + dSlow);
        if (tt <= STOP - SLOW) return d0 + RUN * (tt - T81);
        if (tt <= STOP) { const u = tt - (STOP - SLOW); return d0 + RUN * (STOP - SLOW - T81) + RUN * u - RUN * u * u / (2 * SLOW); }
        return len;
    }
    function runAt(t) {
        const { a, b, len } = path(), d = along(t), u = d / len;
        const x = lerp(a[0], b[0], u), z = lerp(a[1], b[1], u), psi = Math.atan2(b[0] - a[0], b[1] - a[1]);
        return { x, z, d, ph: d / (2 * RSTRIDE), psi, slow: clamp((twos(t, T81) - (STOP - SLOW)) / SLOW) };
    }
    // the slump: turn (0…1), drop (0…1: back against the machine, sliding down), and the pant
    // (0…1 on every beat: the shoulders heave up on the beat and settle)
    function slumpAt(t) {
        const tt = twos(t, T81);
        const turn = ease((tt - STOP) / (TURN - STOP)), drop = ease((tt - DROP) / (SAT - DROP));
        const b = (tt - SAT) / beat, pant = tt < SAT ? 0 : Math.pow(0.5 + 0.5 * Math.cos(2 * Math.PI * (b - Math.floor(b))), 2) * Math.max(0.45, 1 - (tt - SAT) / 9);
        return { turn, drop, pant };
    }

    // Riku: the run on the crowd rig (his figure's when it is in), then slumped against the machine
    // and sitting (RikuFig.sit: o.drop 0…1 slides him down, o.pant heaves him, o.can, o.look,
    // o.headBack); the crowd kit's stand-in until then
    function riku(g, c, view, t, o = {}) {
        const cam = camOf(c, V(view).marks?.riku?.[2] ?? 7.5), m = V(view).marks;
        if (o.running) {
            const w = runAt(t), L = lightAt(view, w.x, w.z, cam.y0, t);
            if (typeof RikuFig !== 'undefined' && RikuFig.run) return RikuFig.run(g, cam, w.x, w.z, L, { psi: w.psi, ph: w.ph, slow: w.slow, phones: false, walkman: false, camera: c });
            return Mob.draw(g, cam, 'riku', w.x, w.z, L, { psi: w.psi, ph: w.ph, stride: lerp(1.4, 0.6, w.slow), shade: 1 });
        }
        const [x, z] = m.riku, L = lightAt(view, x, z, cam.y0, t);
        // facing up the path (−z, back to the machine's front) once he has turned
        const psi = Math.PI;
        if (typeof RikuFig !== 'undefined' && RikuFig.sit) return RikuFig.sit(g, cam, x, z, L, { psi, t, phones: false, walkman: false, from: V('under').marks?.run?.[1], camera: c, ...o });
        if (o.drop === undefined || o.drop < 0.5) return Mob.draw(g, cam, 'riku', x, z, L, { psi: lerp(path().a[0] < 0 ? 0 : 0, psi, o.turn ?? 1), shade: 1 });
    }

    // ------------------------------------------------------------------ bars 81–83: under the bridge
    function under(g, t, env) {
        const o = { t0: T81, dur: T83 - T81 };
        Town.back(g, env, 'under', t, o);
        const tt = twos(t, T81);
        if (tt < STOP) riku(g, Town.cam('under'), 'under', t, { running: true });
        else { const s = slumpAt(t); riku(g, Town.cam('under'), 'under', t, { turn: s.turn, drop: s.drop, pant: s.pant }); }
        if (Town.fore) Town.fore(g, env, 'under', t, o);
    }

    // ------------------------------------------------------------------ bar 83: the can
    // On the downbeat the jolt (his back hitting the machine a bar before is long gone: it is the
    // machine's own clunk, as they do at night) drops a can into the tray; it rocks and settles.
    function tray(g, t, env) {
        Town.back(g, env, 'tray', t, { t0: T83, dur: T84 - T83, can: { at: T83 } });
    }

    // ------------------------------------------------------------------ bars 84–86: nobody
    // Two shots, as the shots' two reference stills have them: he rests against the machine, getting
    // his breath back (bar 84, the view 'rest': the ground he sits on, the lit shelves above him),
    // and on bar 85 a cut in (under2, waist up) to him drinking the can.
    //
    // Riku is the still's own drawing in both (cast/stills/048.js, 049.js: the still's figure alone,
    // tools/plate.py --figures), in the set as the film draws and moves it. A still holds one
    // drawing, so he moves as a held cel does: the body above his belt heaves with his breath and
    // leans as he tips the can (one layer drawn in two parts: the legs and what rests on them
    // still, the rest hinged on the belt's line), and his lids come down. Without the stills (a
    // scene that does not load them) the rig's figure sits there and reaches for the can, as before.
    //
    // STILL: where a still's figure goes. at → to and s place it (the still's pixels → the frame);
    // belt: the hinge's line; up: what moves (the still's pixels: head, trunk, the arm that hangs,
    // closed along the raised leg's edge and the belt); eyes: the two eyes, each from the top of its
    // upper lash to its lower lid (the brow and the crease above stay; a lid that leaves the lash
    // out leaves its line round a blank patch of skin); skin, lash: where a
    // lid takes its paints from; shade: his shadow on the ground where he touches it ([x, y, rx, ry,
    // strength], the still's pixels: under the seat, a hand, a shoe), or he floats over the set.
    const STILL = {
        // (rest: the frame shows 1/0.85 as much as the still does, about the middle of its bottom edge:
        // the legs run off the frame's bottom as they run off the still's. The bare forearm on his
        // knee, its hand and the player in it are on the still side of the line: a hand is never bent.)
        rest: {
            id: '048', at: [724, 1086], to: [699, 1080], s: 0.85, belt: 905,
            up: [[0, 0], [900, 0], [900, 640], [893, 650], [878, 672], [868, 692], [858, 715], [838, 758], [816, 800], [796, 850], [776, 905], [0, 905]],
            eyes: [[[700, 553], [703, 546], [708, 541], [716, 538], [725, 538], [731, 541], [735, 548], [735, 556], [731, 562], [724, 566], [714, 566], [706, 563], [701, 558]], [[756, 552], [758, 545], [762, 540], [770, 538], [778, 539], [783, 543], [786, 550], [786, 557], [782, 563], [775, 566], [765, 566], [758, 563], [755, 558]]],
            skin: [742, 578], lash: [740, 500],
            shade: [[760, 1082, 300, 42, 0.5], [565, 1052, 62, 16, 0.5], [1015, 1068, 78, 18, 0.55]],
        },
        drink: {
            id: '049', at: [0, 0], to: [0, 0], s: 1, belt: 1012,
            up: [[0, 0], [1448, 0], [1448, 900], [953, 900], [913, 895], [870, 905], [833, 928], [810, 943], [803, 985], [795, 1012], [0, 1012]],
            eyes: [[[697, 607], [700, 598], [706, 592], [716, 589], [727, 591], [734, 598], [735, 606], [733, 614], [727, 621], [716, 623], [707, 622], [700, 616]], [[750, 603], [752, 595], [757, 590], [764, 588], [772, 590], [777, 596], [778, 606], [776, 615], [770, 621], [762, 623], [755, 620], [751, 612]]],
            skin: [712, 648], lash: [700, 540],
            shade: [[575, 1084, 58, 14, 0.4]],
        },
    };
    const drawn = (key) => typeof Plate !== 'undefined' && Plate.has(STILL[key].id);
    // (what stays still: everything outside `up`, and a band of 8 px inside its edge, so that
    // where the body draws away from the legs the same paint is under it and no set shows through)
    const downOf = (S) => {
        const P = S.up, n = P.length, i0 = P.findIndex(([x, y], i) => i > 0 && y > 0 && P[i - 1][1] === 0), inner = P.slice(i0 - 1, n);
        return [...inner.map(([x, y]) => [x - (y < S.belt ? 8 : 0), Math.max(0, y - (y >= S.belt - 1 ? 8 : 0))]), [0, 1086], [1448, 1086], [1448, 0], [inner[0][0] - 8, 0]];
    };
    // o: breath (0…1, the body's rise: 2 % of its height above the belt at 1, a runner's heave), lean (the shear: what is above the belt slides lean × its
    // height to the right, to the left if negative), lids (0 open … 1 shut), tone (the shot's tone:
    // his paints go through it backwards)
    function stillRiku(g, key, o = {}) {
        const S = STILL[key], paint = { look: 'cel', tone: o.tone }, lids = o.lids ?? 0;
        const move = { clip: S.up, at: [0, S.belt], sy: 1 + 0.02 * (o.breath ?? 0), lean: o.lean ?? 0 };
        const f = Plate.W / 1448;
        g.save();
        g.translate(S.to[0], S.to[1]); g.scale(S.s * f, S.s * f); g.translate(-S.at[0], -S.at[1]);
        g.globalCompositeOperation = 'multiply';
        for (const [x, y, rx, ry, a] of S.shade ?? []) {
            g.save(); g.translate(x, y); g.scale(1, ry / rx);
            const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx), c = (k) => `rgba(${Math.round(255 - 215 * a * k)},${Math.round(255 - 218 * a * k)},${Math.round(255 - 205 * a * k)},1)`;
            gr.addColorStop(0, c(1)); gr.addColorStop(0.55, c(0.7)); gr.addColorStop(1, c(0));
            g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, Math.PI * 2); g.fill();
            g.restore();
        }
        g.restore();
        Plate.cel(g, S.id, [['fig', { clip: downOf(S) }], ['fig', move]], {
            at: S.at, to: S.to, s: S.s, paint,
            over(name, i) {
                if (i !== 1 || lids <= 0) return;
                const skin = Plate.colour(S.id, 'fig', S.skin[0], S.skin[1], paint), ink = Plate.colour(S.id, 'fig', S.lash[0], S.lash[1], paint);
                for (const eye of S.eyes) Plate.lid(g, { eye, k: lids, skin, ink, w: 3.4 });
            },
        });
    }
    // his breath: a heave on every beat that settles between them, less as the shot goes on
    const pantAt = (tt, t0, a0, a1, len) => { const b = (tt - t0) / beat; return Math.pow(0.5 + 0.5 * Math.cos(2 * Math.PI * (b - Math.floor(b))), 2) * lerp(a0, a1, clamp((tt - t0) / len)); };

    // The place's tone: it takes the night under the viaduct, as painted, to the palette of its
    // reference stills (tools/grade.py, one fit over the five shots at the machine and on the
    // path, 046–050: the film's frames against the stills, figures left out). The paint alone gave
    // an electric blue night with a green-white machine; the stills have a grey-violet night, a
    // warm machine and a warm wall. Mean difference of the set with its still, blurred, in levels,
    // as painted → with the tone: 046 15.1 → 11.8, 047 17.1 → 10.9, 048 22.1 → 13.7, 049 17.4 → 9.4,
    // 050 11.6 → 5.8. One tone for every shot of the place: the set keeps its colour across the cuts.
    const TONE = [[0.809, 0.314, -0.204, 0.120], [-0.100, 0.954, -0.132, 0.159], [-0.188, 0.347, 0.516, 0.164]];
    // (dev/untoned sets UNTONED: the frames as painted, which a tone is measured on)
    const tone = () => (globalThis.UNTONED ? undefined : TONE);

    function rest(g, t, env) {
        const o = { t0: T84, dur: T85 - T84, can: { at: T83 } };
        Town.back(g, env, 'rest', t, o);
        const tt = twos(t, T84);
        stillRiku(g, 'rest', { tone: tone(), breath: pantAt(tt, T84, 1, 0.6, T85 - T84), lids: Plate.blink(t, T84 + 2.5 * beat) });
        if (Town.fore) Town.fore(g, env, 'rest', t, o);
    }
    // (the rig's shot, for a scene without the stills: he fishes the can out of the tray, holds it
    // against his cheek with his eyes shut, and on bar 85's downbeat looks back along the path)
    const GRAB = T84 + 2 * beat, CHEEK = T84 + 4 * beat;
    function under2(g, t, env) {
        const still = drawn('drink'), o = { t0: still ? T85 : T84, dur: T86 - (still ? T85 : T84), can: { at: T83, taken: still ? T84 : GRAB } };
        Town.back(g, env, 'under2', t, o);
        if (still) {
            // the can is at his mouth from the cut; on the second beat he tips it (the body leans
            // back, the lids come down), swallows twice, and comes back up with his eyes open
            const tt = twos(t, T85), b = (tt - T85) / beat;
            const tip = ease((b - 1) / 0.75) * (1 - 0.6 * ease((b - 3.25) / 0.6));
            const gulp = Math.max(0, Math.sin(Math.PI * clamp((b - 1.9) / 0.5)), Math.sin(Math.PI * clamp((b - 2.6) / 0.5)));
            const lids = b < 1 ? 0 : b < 3.25 ? (tip < 0.5 ? 0.55 : 1) : b < 3.25 + 2 / (12 * beat) ? 0.5 : 0;
            stillRiku(g, 'drink', { tone: tone(), breath: pantAt(tt, T85, 0.45, 0.3, T86 - T85) * (1 - tip) + 0.35 * gulp * tip, lean: -0.034 * tip, lids });
        } else {
            const tt = twos(t, T84), b = (tt - T84) / beat;
            const pant = Math.pow(0.5 + 0.5 * Math.cos(2 * Math.PI * (b - Math.floor(b))), 2) * 0.4;
            riku(g, Town.cam('under2'), 'under2', t, { drop: 1, pant, can: { reach: T84 + beat, grab: GRAB, cheek: CHEEK }, eyes: tt >= CHEEK && tt < T85 ? 'shut' : 'open', look: ease((tt - T85) / (beat * 0.75)) });
        }
        if (Town.fore) Town.fore(g, env, 'under2', t, o);
    }

    // ------------------------------------------------------------------ bars 86–87: the bank
    // His eye line along the crest path the way he came: the empty path under its lamps, the grass
    // stirring, the river black with the town's lights in it. Nobody.
    function bank(g, t, env) {
        Town.back(g, env, 'path', t, { t0: T86, dur: T87 - T86 });
    }

    // ------------------------------------------------------------------ bars 87–89: the cloud
    // One camera: back on him from 'under', he leans his head back, and the camera tilts up past
    // the viaduct's underside and edge to the night sky (the tall painting slid by o.tilt), where a
    // few thin clouds drift left with the wind and one small round cloud crosses them to the right.
    const LEAN = T87 + beat, TILT0 = T87 + 2 * beat, TILT1 = T89 - 3 * beat;
    function tilt(g, t, env) {
        const tt = twos(t, T87), k = clamp((tt - TILT0) / (TILT1 - TILT0)), tl = k * k * k * (k * (6 * k - 15) + 10);   // smootherstep: still at both ends
        const o = { t0: T87, dur: T89 - T87, tilt: tl, round: true };
        Town.back(g, env, 'tilt', t, o);
        if (tl < 0.6) riku(g, Town.cam('tilt'), 'tilt', t, { drop: 1, pant: 0.25, can: { held: true }, headBack: ease((tt - T87) / (LEAN - T87)), tilt: tl });
        if (Town.fore) Town.fore(g, env, 'tilt', t, o);
    }

    const SHOTS = [
        [T81, T83, 'Under the bridge', under, () => has('under')],
        [T83, T84, 'The can', tray, () => has('tray')],
        ...(drawn('rest') && drawn('drink') && has('rest')
            ? [[T84, T85, 'Nobody · he rests', rest, () => true], [T85, T86, 'Nobody · the can', under2, () => has('under2')]]
            : [[T84, T86, 'Nobody', under2, () => has('under2')]]),
        [T86, T87, 'The bank', bank, () => has('path')],
        [T87, T89, 'The cloud', tilt, () => has('tilt')],
    ].filter((s) => s[4]());
    Seg.link = {
        from: T81, to: T89,
        shots: SHOTS.map(([a, b, name]) => [a, b, name]),
        draw(g, t, env) {
            const s = SHOTS.find(([a, b]) => t >= a - 1e-6 && t < b - 1e-6);
            if (s) s[3](g, t, env);
            else Stage.leader.draw(g, t, env);
        },
        post: () => (tone() ? { tone: tone() } : {}),
        dev: { runAt, slumpAt, STOP, DROP, SAT, GRAB, CHEEK, LEAN, TILT0, TILT1 },
    };
})();
