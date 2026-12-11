// i-ran · the link (bars 81–89, 133.46–146.67 s): he has run to the river. Six shots, each staged
// as its reference still stages it (046–051):
//
//   bars 81–83  under the viaduct, wide: he leans against the drinks machine, head down, getting
//               his breath back; the camera creeps in
//   bar  83     the can drops into the tray (three beats: once it has settled there is nothing left to see)
//   bar  84     he sits against the machine, his eyes shut, breathing; he breathes in and opens them (from the
//               fourth beat of bar 83)
//   bar  85     a cut in: he drinks (the can tips, his eyes shut, he swallows, his eyes open)
//   bar  86     the path the way he came: nobody
//   bars 87–89  the sky over the viaduct, the camera still rising: one small round cloud crosses
//
// This file is the block: its cuts (on bar lines, from Song.B), what he does and when. The place
// is sets/town.js's night (views under, tray, rest, sip, path, tilt). Riku is the stills' own
// drawing (cast/stills/046.js, 048.js, 049.js: each still's figure alone, tools/plate.py
// --figures), and he moves as cast/plate.js moves a figure: the drawing's own points displaced,
// each by how much it belongs to what moves (RIG below). No figure of the rig is in this block:
// its run, its turn and its drop to the ground were the worst of it (the trousers changed colour
// from one drawing to the next, a stand became a sit in one drawing), and a still holds no run.
//
// Needs Song, Seg/Stage, Town, Plate and the three stills.
(() => {
    const B = Song.B, twos = Song.twos;
    const T81 = B(81), T83 = B(83), T84 = B(84), T85 = B(85), T86 = B(86), T87 = B(87), T89 = B(89);
    const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u;
    const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
    const has = (view) => typeof Town !== 'undefined' && !!(Town.VIEWS ?? {})[view];
    const beat = (B(85) - B(81)) / 16;
    const rad = Math.PI / 180;

    // ------------------------------------------------------------------ his breath
    // He has been running: breaths of about a second and a quarter (a pulse on every beat, as this
    // block first had, is 145 a minute: a shiver, not a breath), each its own length and depth,
    // slowing as the block goes on. In a breath the chest fills in its first two fifths and
    // empties over the rest. The cut to him sitting (4.54) is on a full chest: the shot opens on the
    // air going out, and its deep breath in starts at 5.28. [start (seconds after bar 81), length, depth]
    const BREATHS = [[-0.35, 1.05, 1], [0.7, 1.1, 0.9], [1.8, 1.25, 1.1], [3.05, 1.03, 0.8], [4.08, 1.2, 0.85], [5.28, 1.42, 1], [6.7, 1.9, 0], [8.6, 1.4, 0.7], [10, 1.5, 0.6], [11.5, 1.6, 0.6], [13.1, 1.6, 0.6]];
    function breathAt(t) {
        const s = t - T81, b = BREATHS.find(([a, len]) => s >= a && s < a + len);
        if (!b) return 0;
        const u = (s - b[0]) / b[1];
        return b[2] * (u < 0.4 ? ease(u / 0.4) : 1 - ease((u - 0.4) / 0.6));
    }

    // ------------------------------------------------------------------ the three drawings of him
    // FIG: where a still's figure goes and what of it moves. All in the still's pixels.
    //   at → to, s: the still's point `at` on the frame's point `to`, s times the still's size
    //   shade: his shadow on the ground where he touches it ([x, y, rx, ry, strength, turn in degrees]), or he
    //   floats. Each is ON the contact (the sole's line, the knuckles), a few pixels wide: a soft blot ten
    //   pixels under a hand reads as a hand in the air over its shadow
    //   weights: see Plate.rig. `up` is what the breath lifts (1 at the chest and above, 0 at the
    //   belt and at whatever rests on something: a hand on a knee, on the ground, in a pocket);
    //   `head` what turns about the neck (rigid: the neck gives); `can` (049) the can and the hand
    //   that holds it, rigid, the forearm following from the elbow
    //   neck, mouth: the pivots; eyes: see Plate.lids
    // (049's arm: the hand with the can, the forearm, the upper arm out of the sleeve)
    const HOLD = [[741, 652], [741, 638], [746, 627], [755, 620.5], [768, 618], [776, 620], [790, 611], [812, 610], [830, 616], [842, 628], [852, 644], [868, 664], [884, 684], [870, 702], [848, 710], [826, 714], [800, 716], [776, 706], [756, 690], [744, 670]];
    const FORE = [[834, 700], [868, 664], [912, 668], [936, 790], [912, 836], [862, 832], [846, 768]];
    const UPPER = [[772, 716], [846, 730], [846, 768], [862, 832], [800, 806], [768, 776]];
    const FIG = {
        // 046: he stands leaning back on the machine, head bowed, a paper bag in his hand
        lean: {
            id: '046', at: [0, 0], to: [0, 0], s: 1, cell: 3, blur: 2,
            shade: [[415, 882, 62, 9, 0.45], [395, 882.5, 20, 3.4, 0.9], [427, 873.5, 24, 3.2, 0.9, 6]],
            neck: [372, 626],
            weights: {
                up: [
                    [null, [372, 700, 0, 372, 648, 1]],
                    // (the arm that hangs, its hand and the bag: they rest on nothing, so they ride with the shoulder)
                    // (wider than the hand by the field's blur, or the knuckles lag behind the bag they hold)
                    [[[314, 652], [336, 652], [343, 700], [354, 724], [364, 738], [376, 746], [376, 816], [322, 816], [322, 752], [316, 700]], 1],
                ],
                head: [
                    [[[336, 606], [412, 606], [412, 642], [336, 642]], [374, 623, 1, 372, 637, 0]],
                    [[[318, 548], [420, 548], [420, 612], [400, 621], [386, 626], [372, 627], [358, 623], [346, 616], [318, 612]], 1],
                ],
            },
        },
        // 048: he sits against the machine, one arm on his raised knee (the player in that hand)
        rest: {
            id: '048', at: [724, 1086], to: [695.3, 1080], s: 1, cell: 6, blur: 2,
            shade: [[760, 1084, 300, 40, 0.5], [552, 1040, 40, 7, 0.85], [916, 1056, 46, 7, 0.8, 11], [986, 1071, 48, 7, 0.85, 11]],
            neck: [745, 630],
            weights: {
                up: [
                    [null, [745, 905, 0, 745, 690, 1]],
                    // (the raised leg, and the forearm, the hand and the player that rest on it)
                    [[[905, 640], [893, 650], [878, 672], [868, 692], [858, 715], [838, 758], [816, 800], [796, 850], [776, 905], [1120, 905], [1120, 640]], 0],
                    // (the upper arm: it hangs between the shoulder, which rises, and the forearm, which rests)
                    [[[846, 610], [1050, 610], [1050, 700], [1010, 722], [960, 706], [915, 694], [880, 690], [862, 668]], [862, 670, 1, 1012, 690, 0.2]],
                ],
                head: [
                    [[[686, 600], [806, 600], [806, 664], [686, 664]], [745, 616, 1, 745, 646, 0]],
                    [[[610, 410], [880, 410], [880, 598], [814, 604], [792, 611], [770, 618], [745, 622], [720, 618], [699, 611], [676, 604], [610, 598]], 1],
                ],
            },
            eyes: [
                { over: [[697.5, 556], [698.5, 547], [703, 540], [709, 536.2], [717, 535], [725, 535.6], [731, 538.5], [735.5, 543.5], [737.5, 551]], top: [[699, 551], [703, 545], [709, 541], [716, 539.4], [723, 539.8], [729, 542], [735, 547.5]], bot: [[701, 556], [705, 561], [710, 564.5], [716, 566], [722, 565.5], [727, 563], [733, 557]], skin: { at: [716, 571] }, ink: [42, 39, 35], w: 3.8, out: -1 },
                { over: [[752, 551], [754, 543.5], [758.5, 538.5], [764, 535.8], [771, 535], [778, 536], [784, 539.5], [788.5, 546], [790, 556]], top: [[754, 548], [758, 543], [764, 540.2], [770, 539.4], [776, 540.2], [782, 543.5], [788, 551]], bot: [[756, 556], [760, 561], [765, 564.5], [770, 565.5], [775, 564.5], [780, 561.5], [786, 556]], skin: { at: [770, 571] }, ink: [38, 35, 31], w: 3.8, out: 1 },
            ],
        },
        // 049: the can at his mouth. The shot is a cut in on his head and shoulders: 1.6 times the
        // still's size about the frame's point (720, 905) (the view 'sip' is under2 on that lens)
        sip: {
            id: '049', at: [0, 0], to: [-432, -543], s: 1.6, cell: 3, blur: 2,
            neck: [712, 688], mouth: [752, 640],
            weights: {
                up: [
                    [null, [700, 1000, 0, 700, 770, 1]],
                    [[[953, 900], [913, 895], [870, 905], [833, 928], [810, 943], [803, 985], [795, 1012], [795, 1110], [1460, 1110], [1460, 900]], 0],
                ],
                can: [
                    // (the upper arm, from the sleeve to the elbow; the forearm, from the elbow to the wrist; the hand and
                    // the can. Each region is wider than the arm: a section of the arm moves alike across its width, or
                    // its outline tears where a region's edge crosses it)
                    [UPPER, [796, 752, 0, 886, 800, 0.4]],
                    [FORE, [886, 802, 0.4, 862, 700, 1]],
                    [HOLD, 1],
                ],
                head: [
                    [[[640, 652], [760, 652], [760, 712], [640, 712]], [705, 668, 1, 700, 700, 0]],
                    [UPPER, [796, 752, 0, 886, 800, 0.5]],
                    [FORE, [886, 802, 0.5, 862, 700, 1]],
                    [[[590, 470], [850, 470], [880, 600], ...HOLD.slice(HOLD.findIndex(([x]) => x === 868)), [748, 672], [730, 670], [706, 664], [680, 652], [660, 640], [590, 640]], 1],
                ],
            },
            eyes: [
                { over: [[694.5, 609], [696, 600], [701, 593.5], [708, 589.6], [716, 588.6], [723, 590], [728.5, 594], [731, 601]], top: [[696, 605], [699, 599], [704, 595], [710, 592.8], [716, 592.3], [722, 593.5], [729, 598]], bot: [[698, 609], [701.5, 614], [707, 617.8], [713.5, 619.5], [719.5, 618.8], [724.5, 615.5], [728.5, 609.5]], skin: { at: [713, 626] }, ink: [42, 38, 34], w: 3.6, out: -1 },
                { over: [[747.5, 601], [749, 593.5], [753.5, 588], [759, 585.8], [764, 586.2], [768, 589.5], [770, 596.5]], top: [[749, 599], [751, 594], [754.5, 590.5], [759, 588.8], [763.5, 589], [767, 591.5], [769.5, 596.5]], bot: [[750, 605], [752.5, 610], [756, 613.5], [759.5, 615], [763, 614.5], [766, 612], [768.5, 607]], skin: { at: [748, 608] }, ink: [42, 38, 34], w: 3.3, out: 1 },
            ],
        },
    };
    const drawn = (key) => typeof Plate !== 'undefined' && Plate.has(FIG[key].id);
    const rigs = {};
    const rigOf = (key) => (rigs[key] ??= Plate.rig(FIG[key].id, 'fig', { cell: FIG[key].cell, blur: FIG[key].blur, weights: FIG[key].weights }));
    const r2 = (v) => Math.round(v * 100) / 100;
    // Riku as the still `key` draws him, posed. o (all optional, all taken on twos by the caller):
    //   breath 0…1 (the chest full: `lift` px up at 1, and `swell` wider), head (degrees, about the neck: positive is
    //   clockwise on the screen), can (degrees, about the mouth), bob (px up: head and can, a swallow; negative, the
    //   head sunk between the shoulders), lids 0…1
    function riku(g, key, o = {}) {
        const F = FIG[key], f = Plate.W / 1448, breath = o.breath ?? 0, lids = o.lids ?? 0;
        const steps = [];
        if (F.mouth && o.can) steps.push({ w: 'can', turn: o.can * rad, at: F.mouth });
        if (o.head) steps.push({ w: 'head', turn: o.head * rad, at: F.neck });
        if (o.bob) steps.push({ w: 'head', move: [0, -o.bob] });
        if (breath) steps.push({ w: 'up', scale: [1 + (F.swell ?? 0.006) * breath, 1], at: [F.neck[0], F.neck[1] + 120] }, { w: 'up', move: [0, -(F.lift ?? 5) * breath] });
        const extra = lids > 0 && F.eyes ? F.eyes.flatMap((e) => Plate.lids(e, lids)) : [];
        const key2 = [r2(o.can ?? 0), r2(o.head ?? 0), r2(o.bob ?? 0), r2(breath), r2(lids)].join(',');
        g.save();
        g.translate(F.to[0], F.to[1]); g.scale(F.s * f, F.s * f); g.translate(-F.at[0], -F.at[1]);
        g.globalCompositeOperation = 'multiply';
        for (const [x, y, rx, ry, a, turn = 0] of F.shade ?? []) {
            g.save(); g.translate(x, y); g.rotate(turn * rad); g.scale(1, ry / rx);
            const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx), c = (k) => `rgba(${Math.round(255 - 215 * a * k)},${Math.round(255 - 218 * a * k)},${Math.round(255 - 205 * a * k)},1)`;
            gr.addColorStop(0, c(1)); gr.addColorStop(0.55, c(0.7)); gr.addColorStop(1, c(0));
            g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, Math.PI * 2); g.fill();
            g.restore();
        }
        g.restore();
        Plate.cel(g, F.id, [['fig', { pose: { rig: rigOf(key), steps, extra, key: key2 } }]], { at: F.at, to: F.to, s: F.s, paint: 'cel' });
    }

    // ------------------------------------------------------------------ bars 81–83: under the viaduct
    // He leans on the machine with his head down, breathing with his shoulders: they heave a
    // fortieth of his height (he is small in this frame: less than that does not show at all),
    // the arm that hangs and its bag riding on them; his head rides too and drops as the air goes
    // out, a drawing behind the chest; the last breath of the shot is the deep one, and his head
    // comes up a little with it. The camera creeps in on him (a track-up on the artwork: 4 % over
    // the shot, about where he stands).
    FIG.lean.lift = 8.5; FIG.lean.swell = 0.016;
    function under(g, t, env) {
        const o = { t0: T81, dur: T83 - T81, can: false }, u = (t - T81) / (T83 - T81), z = 1 + 0.04 * u, cx = 378, cy = 700;
        const tt = twos(t, T81), b = breathAt(tt), nod = 4.5 * (1 - breathAt(tt - 1 / 12)) - 2.5 * ease((tt - T81 - 2.3) / 0.5) * breathAt(tt);
        g.save();
        g.translate(cx, cy); g.scale(z, z); g.translate(-cx, -cy);
        Town.back(g, env, 'under', t, o);
        riku(g, 'lean', { breath: b, head: nod });
        if (Town.fore) Town.fore(g, env, 'under', t, o);
        g.restore();
    }

    // ------------------------------------------------------------------ bar 83: the can
    // The cut is on the downbeat, onto the empty tray; the can comes down and hits its floor half
    // a beat later (the eye needs those frames to find the tray after the cut, and the clunk lands
    // on the off-beat); it hops, rocks and settles.
    const CAN = T83 + beat / 2, REST = T84 - beat;
    function tray(g, t, env) {
        Town.back(g, env, 'tray', t, { t0: T83, dur: REST - T83, can: { at: CAN } });
    }

    // ------------------------------------------------------------------ bar 84: he rests
    // Sitting against the machine, as the still frames him; the cut is on the fourth beat of bar 83.
    // His eyes are shut and his head lies over to one side (a tilt in the picture's plane: the
    // drawing has no bowed head in it, and a face slid down inside its hair is not one); a breath
    // goes out of him, his shoulders sinking. Then he breathes in, deep: his chest and shoulders
    // rise (the forearm on his knee and the hand on the ground stay where they rest), his head
    // comes upright with them and his eyes open on the third beat of bar 84. From there the
    // drawing is the still's own, and it holds while the air goes out.
    // [seconds after the cut; the eyes in drawings on twos]
    FIG.rest.lift = 9; FIG.rest.swell = 0.011;
    const WAKE = { head: [0.75, 1.33], half: 14, open: 15 };
    function rest(g, t, env) {
        const o = { t0: REST, dur: T85 - REST, can: { at: CAN } };
        Town.back(g, env, 'rest', t, o);
        const tt = twos(t, REST), s = tt - REST, up = ease((s - WAKE.head[0]) / (WAKE.head[1] - WAKE.head[0]));
        const n = Math.round(s * 12), lids = n < WAKE.half ? 1 : n < WAKE.open ? 0.5 : 0;
        riku(g, 'rest', { breath: breathAt(tt), head: -5.5 * (1 - up), bob: -2 * (1 - up), lids });
        if (Town.fore) Town.fore(g, env, 'rest', t, o);
    }

    // ------------------------------------------------------------------ bar 85: he drinks
    // A cut in. The can is at his mouth from the cut; he tips it (the can about his mouth, his
    // head back about the neck, the forearm following, his chest and shoulders rising with them:
    // a head that tips on a body that does not is a cut-out), his eyes close as it goes up, he
    // swallows twice (head, can and shoulders jog), and comes back down to the cut, his eyes
    // opening. [seconds after the cut]
    FIG.sip.lift = 4; FIG.sip.swell = 0.008;
    const SIP = { up: [0.08, 0.54], gulps: [0.67, 0.92], down: [1.08, 1.62] };
    function sip(g, t, env) {
        const o = { t0: T85, dur: T86 - T85, can: { at: CAN, taken: T84 } };
        Town.back(g, env, 'sip', t, o);
        const tt = twos(t, T85), s = tt - T85;
        const tip = ease((s - SIP.up[0]) / (SIP.up[1] - SIP.up[0])) * (1 - 0.72 * ease((s - SIP.down[0]) / (SIP.down[1] - SIP.down[0])));
        const gulp = SIP.gulps.reduce((a, t0) => a + (s >= t0 - 1e-6 && s < t0 + 1 / 12 - 1e-6 ? 1 : s >= t0 + 1 / 12 - 1e-6 && s < t0 + 2 / 12 - 1e-6 ? 0.35 : 0), 0), bob = 3 * gulp;
        const n = Math.round(s * 12), shut = Math.round(0.33 * 12), open = Math.round(1.25 * 12);
        const lids = n < shut - 1 ? 0 : n === shut - 1 ? 0.55 : n < open ? 1 : n === open ? 0.5 : 0;
        riku(g, 'sip', { can: -5 * tip, head: -4.5 * tip, bob, breath: 0.15 + 0.75 * tip + 0.2 * gulp, lids });
        if (Town.fore) Town.fore(g, env, 'sip', t, o);
    }

    // ------------------------------------------------------------------ bar 86: the bank
    // The crest path the way he came: the empty path under its lamps, the grass stirring, the river
    // black with the town's lights in it. Nobody.
    function bank(g, t, env) {
        Town.back(g, env, 'path', t, { t0: T86, dur: T87 - T86 });
    }

    // ------------------------------------------------------------------ bars 87–89: the cloud
    // The sky over the viaduct, as the shot's still has it: the camera is already above him (the
    // tall painting of 'tilt', from four fifths of its way up) and rises the rest of the way,
    // slowing to a stop; a few thin clouds drift left with the wind and one small round cloud
    // crosses them to the right.
    const TILT_FROM = 0.8, TILT1 = T89 - 2 * beat;
    function tilt(g, t, env) {
        // (a camera move is shot on ones: on twos a painting that travels judders)
        const k = clamp((t - T87) / (TILT1 - T87)), tl = lerp(TILT_FROM, 1, 1 - (1 - k) * (1 - k));
        const o = { t0: T87, dur: T89 - T87, tilt: tl, round: true };
        Town.back(g, env, 'tilt', t, o);
        if (Town.fore) Town.fore(g, env, 'tilt', t, o);
    }

    const SHOTS = [
        [T81, T83, 'Under the viaduct', under, () => has('under') && drawn('lean')],
        [T83, REST, 'The can', tray, () => has('tray')],
        [REST, T85, 'He rests', rest, () => has('rest') && drawn('rest')],
        [T85, T86, 'He drinks', sip, () => has('sip') && drawn('sip')],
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
        post: () => ({}),
        dev: { riku, FIG, breathAt, SIP, WAKE },
    };
})();
