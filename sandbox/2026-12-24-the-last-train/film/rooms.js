// The shots inside: A2 (she eats alone and waits), A3 (the hour passes and she goes), E2 (the chair that was kept for her).
//
// EXPOSURE · A2, 4.5–9 (people on twos; the camera, the pendulum, the snow and the steam on ones)
//   4.50  the spoon is on its way up            nothing on her mind but the soup
//   5.08  it reaches her lips; 5.25 the sip      eyes shut a moment: it is hot, it is good
//   5.50  the mouth closes, she swallows; the spoon goes down for another
//   6.17  the spoon in the bowl
//   6.33  up again, eyes on it, lips already parting
//   6.75  it stops, three quarters of the way    she has heard … nothing, and that is the point
//   7.08  the eyes go to the window; 7.25 the head follows, the lips close, the back straightens
//   7.50–8.40 she holds: snow, pendulum, breath. 7.83 a drop falls from the spoon she has forgotten. 8.08 a blink
//   8.42  the spoon goes slowly back down without having reached her mouth; the eyes stay on the window
// DEPTH · A2: wall, window, snow, sill, clock, stove · cap and lamp on their hooks · her shadow on the boards · back of the chair ·
//   SHE · front of the chair · table · her arms (what lies over the table) · bowl · spoon · near lip of the bowl · steam · oil lamp · door
//
// EXPOSURE · A3, 9–12
//   9.00  the clock, one minute to the hour      9.75 the hand falls on it, trembles, is still at 10.0
//   10.2  the camera slides right; she is up, cap on, the arm already on its way to the hook
//   10.42 her fist closes under the bail         eyes on it
//   10.67 up and off the hook; down to the height of her chest, the weight arrives at 11.0, the lamp swings and settles
//   11.00 a turn of the wrist and the wick catches: four drawings, one flicker; she narrows her eyes at it
//   11.42 the eyes go to the door (right), then the head: decided
//   11.58 the other fist takes the collar; 11.75 she leans, the lamp goes first; at 12.0 she is walking
// DEPTH · A3: wall with its clock, rail and shelf · hands and pendulum · the lamp on its hook · light on the boards · her shadow ·
//   SHE (far arm, lamp, trunk, head, near arm) · the lamp's halo
//
// E2 is three framings of the same room, cut on the music. The rectangles are what each shows, [x, y, w, h] of the hall's scene
// coordinates (1600 × 900): whoever sits inside them is seen that large. Table.people(g, t, env) is called inside my camera.
//   E2a 63–65.25     the wide       [40, 0, 1600, 900] → [303, 77, 1382, 778]
//   E2b 65.25–66.5   her, close     behind her, OUT OF FOCUS: [930, 42, 800, 450]; of the table only who sits at x > 920
//   E2c 66.5–69      her place      [706, 214, 914, 514] → [764, 236, 790, 444]; who sits at x > 760 is seen twice as large as in E2a
//
// EXPOSURE · E2a (those who sit are film/table.js; they notice her and hush, 64.6–65.2)
//   63.5  the girl, in from the right, quick steps, pulling her by the hand; 63.9 the keeper, looking at the floor: she is not expected
//   64.58 she looks up at the table · 64.7 the girl stops at the chair · 64.83 so does she, snow on her shoulders · 64.92 the girl looks up at her
// EXPOSURE · E2b (she does not breathe until 66.25; the eyes do it alone, the head only leans after them)
//   65.25 still on the table, as we left her    65.33 DOWN, the chair            65.58 a hair to the left: the bowl
//   65.75 up, the nearest face … 66.0 the last one: every one of them is looking at her
//   65.92 the cap at the bottom of the picture turns and goes: the girl has gone for the chair
//   66.08 wood on wood: a blink, and 66.17 the eyes are down there again
//   66.25 the mouth opens, a breath, the brows go up: it is hers
//   66.33 she gathers herself, 66.42 she begins to go down. Cut on the move
// EXPOSURE · E2c
//   66.5  in front of the chair, half way down, the girl holding it by the back      66.75 she SITS; 66.83 the cushion gives; 67.0 the breath
//   67.0–67.4 hands in her lap, she looks at the bowl            67.5  the hands go to the bowl, 67.75 and 67.83 they close round it
//   68.0  the warmth: eyes shut a moment, the shoulders drop     68.25 she smiles, small
//   the girl: 66.5 serious, minding the chair · 66.92 she leans out to see the keeper's face · 67.5 she sees her go for the bowl: the corners
//   of her mouth go up · 67.67 a hand to the visor, 67.83 a blink, 67.92 the cap is up, with the back of the mitten · 68.33 the hand is on the
//   chair again, and her smile answers the keeper's, one drawing later: wide, the gap in her teeth, the cheeks up in her eyes. She keeps it
// DEPTH · E2a, E2c: hall · snow · fire · light · those who sit · table · flames · lanterns · chair (back) · SHE · chair (front) · bowl ·
//   her near hand · the girl · steam · what hangs near us (in E2a the chair is empty and she stands behind it)
// DEPTH · E2b: the room, blurred · its lights as discs · SHE · the crown of the cap (nearer than the focus) · candlelight on her
(function (root) {
    const P = PaintedLight, F = Figure, { ell, line } = P, T2 = Film.twos, lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), S = root.Shots;
    const EASE = { io: (x) => x * x * (3 - 2 * x), out: (x) => 1 - (1 - x) ** 3, in: (x) => x * x, lin: (x) => x, step: () => 0 };
    // a track: [[second, value, ease of the way INTO it], …]; a value is a number, a point or a word
    const track = (t, K) => {
        if (t <= K[0][0]) return K[0][1];
        for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const [a, v] = K[i - 1], [b, w, e = 'io'] = K[i]; if (typeof v === 'string') return v; const u = EASE[e]((t - a) / (b - a)); return Array.isArray(v) ? v.map((x, j) => lerp(x, w[j], u)) : lerp(v, w, u); }
        return K[K.length - 1][1];
    };
    // a drawing, painted again only when its key changes, at a size of its own (the camera moves over it)
    const slots = {};
    function drawing(id, key, box, k, fn) {
        const s = slots[id] ??= { c: document.createElement('canvas') }, full = key + '|' + k.toFixed(3);
        if (s.key !== full) { s.c.width = Math.ceil(box[2] * k); s.c.height = Math.ceil(box[3] * k); const c = s.c.getContext('2d'); c.scale(k, k); c.translate(-box[0], -box[1]); s.out = fn(c); s.key = full; s.draw = (g) => g.drawImage(s.c, box[0], box[1], s.c.width / k, s.c.height / k); s.box = box; s.k = k; }
        return s;
    }
    // two moments with the same pose are the same drawing
    const poseKey = (p) => JSON.stringify(p, (_, v) => (typeof v === 'number' ? Math.round(v * 400) / 400 : v));
    const poly = (g, pts) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); };
    const soft = (g, pts, color, blur, a = 1) => { g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = a; P.form(g, pts, { fill: color, grain: 0, soft: blur }); g.restore(); };
    // where the wrist must be for the middle of the fist to be at `mid` (figure units)
    function reach(p, side, mid, o = {}) {
        const q = F.spine(p.waist, p.neck, p.bulge ?? -4), A = q.pt(side === 'far' ? [62, -890] : [-66, -888]), s = o.s ?? 1, rot = o.rot ?? 0; let W = [mid[0], mid[1] + 60];
        for (let i = 0; i < 24; i++) { const [E, H] = F.ik(A, W, 262, 252, s), a = Math.atan2(H[1] - E[1], H[0] - E[0]) + rot, w = [mid[0] - 74 * Math.cos(a), mid[1] - 74 * Math.sin(a)]; W = [lerp(W[0], w[0], 0.6), lerp(W[1], w[1], 0.6)]; }
        return { at: W, s, rot, ...o };
    }
    const breath = (t, ph = 0) => Math.sin(t * 1.9 + ph);

    // ---------------------------------------------------------------- A2
    const AT = [Hut.SEAT[0], Hut.SEAT[1] + 306 * Hut.SEAT[2], Hut.SEAT[2]], TX = -26, BOWL = [905, 586], toFig = ([x, y]) => [(x - AT[0]) / AT[2], (y - AT[1]) / AT[2]];
    const DIP = [476, -548], LIPS = [318, -652], STOP = [438, -606];
    function eating(u) {
        const wrist = track(u, [[4.25, [430, -590]], [5.08, LIPS, 'out'], [5.25, [311, -653]], [5.42, [318, -654]], [6.0, [470, -580]], [6.17, DIP], [6.33, [470, -552]], [6.75, STOP, 'out'], [6.92, [436, -611]], [7.4, [438, -605]], [8.4, [441, -596]], [9.15, [474, -556]]]);
        const tilt = track(u, [[4.25, -0.16], [5.08, 0.02], [5.25, 0.07], [5.42, 0.03], [6.0, -0.38], [6.17, -0.45], [6.33, -0.34], [6.75, -0.12], [7.7, -0.2], [8.4, -0.2], [9.15, -0.42]]);
        const neck = track(u, [[4.25, [50, -708]], [5.08, [52, -710]], [5.25, [58, -707]], [5.58, [44, -714]], [6.17, [74, -702]], [6.75, [56, -708]], [7.25, [56, -708]], [7.58, [30, -722], 'out'], [8.4, [32, -721]], [9.4, [36, -718]]]);
        const rot = track(u, [[4.25, 0.12], [5.08, 0.08], [5.25, 0.0], [5.5, 0.05], [5.67, 0.1], [6.17, 0.26], [6.75, 0.13], [7.17, 0.14], [7.5, -0.09, 'out'], [8.4, -0.08], [9.4, -0.03]]);
        const look = track(u, [[4.25, [2.6, 5]], [5.25, [2, 4]], [5.75, [2.2, 6]], [6.17, [2.6, 7.5]], [6.75, [3, 5]], [7.0, [3, 5]], [7.08, [3.4, -1.4]], [7.5, [2.8, -1]], [8.67, [2.8, -1]], [9.2, [3, -0.6]]]);
        const blink = track(u, [[4.5, 0.3], [5.08, 0.25], [5.17, 0.6], [5.25, 1], [5.42, 1], [5.5, 0.6], [5.75, 0.46], [6.17, 0.5], [6.75, 0.32], [7.0, 0.32], [7.08, 0.05, 'step'], [7.17, 0], [7.99, 0], [8.0, 0.6, 'step'], [8.08, 1, 'step'], [8.17, 0.5, 'step'], [8.25, 0, 'step']]);
        const mouth = track(u, [[4, 'shut'], [4.83, 'o'], [5.33, 'shut'], [6.6, 'o'], [7.25, 'shut']]), b = breath(u) * 1.4;
        return { ...Keeper.act.eat(1), t: 0.4 + 0.05 * Math.sin(u * 1.3), neck: [neck[0] + b * 0.4, neck[1] - b], near: { at: wrist, s: 1, kind: 'spoon', tilt, food: u < 5.25 || u > 6.2 ? food : null }, far: { at: [330, -526], s: 1, kind: 'flat', rot: 0.1, abs: 1 },
            head: { rot, look, blink, mouth, brow: track(u, [[4.5, 0], [5.17, 1.5], [5.6, 0], [6.17, -1.5], [7.08, -1.5], [7.33, -3.5], [9, -3]]), cap: false, snow: false, tail: track(u, [[4.5, -0.12], [5.25, -0.05], [6.17, -0.2], [6.9, -0.12], [7.5, -0.16], [7.67, 0.07], [7.92, 0]]) } };
    }
    // what a spoon holds: broth, a disc of carrot
    const food = (g, [x, y]) => { g.save(); g.translate(x, y); P.form(g, [[-17, -4], [-6, -10], [10, -9], [18, -4], [8, 0], [-8, 0]], { fill: '#b8611c', grain: 0, layers: [{ edge: [0, 2.4], blur: 1, color: '#ffc060', a: 0.9 }] }); P.dot(g, -1, -9, 7, 3.6, 0.1, '#ef8630'); P.dot(g, -3, -10, 3, 1.3, 0, '#ffd08a'); g.restore(); };
    // night cloth in a brown room: everything takes the lamp's colour, and the lower half the room's dark
    const ROOM = (c) => { const G = c.createLinearGradient(0, -1000, 0, 0); G.addColorStop(0, '#f7dcc0'); G.addColorStop(0.5, '#dcae86'); G.addColorStop(1, '#a87250'); return G; };

    S.A2 = (g, t, env) => {
        const u = T2(t), k = Film.flick(t), z = 1 + 0.065 * (t - 4.5) / 4.5, C = [900, 440], B = [-80, -50, 1760, 1000], pl = (n, f, b = B) => Film.plate(g, env, 'a2-' + n, f, { box: b, res: 1.06 });
        g.save(); g.translate(...C); g.scale(z, z); g.translate(-C[0], -C[1]);
        pl('back', Hut.back); Hut.snow(g, t, 1); pl('sill', Hut.sill); Hut.clock(g, 539, Math.sin(t * Math.PI / 0.75)); Hut.fire(g, k); Hut.light(g, k);
        pl('hung', (c) => { Hut.cap(c); Hut.lampShadow(c); Hut.lampOnHook(c, 0);
            soft(c, [[640, 420], [660, 372], [704, 366], [730, 400], [752, 480], [760, 600], [740, 716], [600, 716], [606, 600], [600, 500]], '#8a4a24', 26, 0.75); });
        pl('chairB', (c) => Hut.chair(c, 'back'));
        const p = eating(u), box = [-330, -1080, 1060, 1120], she = drawing('a2', u.toFixed(3), box, env.k * AT[2] * 1.065, (c) => { Keeper.pose(c, { ...p, L: F.light({ to: [0.78, -0.62], w: 0.95, cool: 0.06 }) }, 'lit'); F.grade(c, box, { mul: ROOM, a: 1 }); });
        const put = (clip) => { g.save(); if (clip) { poly(g, clip); g.clip(); } g.translate(AT[0], AT[1]); g.scale(AT[2], AT[2]); she.draw(g); g.restore(); };
        put(); pl('chairF', (c) => Hut.chair(c, 'front'));
        pl('table', (c) => { c.translate(TX, 0); Hut.table(c, { bowl: false, bread: 58 }); });
        soft(g, [[868, 596], [900, 584], [1000, 588], [1010, 600], [940, 606]], '#5a2c10', 5, 0.7);
        put([[800, 200], [1320, 200], [1320, 640], [800, 640]]);
        pl('bowl', (c) => Hut.soup(c, ...BOWL, 1));
        const w = p.near.at, a = p.near.tilt, sp = (x, y) => [AT[0] + AT[2] * (w[0] + 0.96 * (x * Math.cos(a) - y * Math.sin(a))), AT[1] + AT[2] * (w[1] + 0.96 * (x * Math.sin(a) + y * Math.cos(a)))];
        if (w[1] > -600) { put([sp(-194, -86), sp(-118, -82), sp(-40, -94), sp(-40, -70), sp(-118, -56), sp(-194, -48)]); pl('bowlF', (c) => Hut.soup(c, ...BOWL, 1, false, 'front')); }
        const d = (t - 7.83) / 0.15; if (d > 0 && d < 1) { const [x, y] = sp(-176, -52); P.dot(g, x, lerp(y, BOWL[1] - 14, d * d), 1.7, 2.6, 0, '#ffb04a'); }
        const e = (t - 7.98) / 0.5; if (e > 0 && e < 1) { const x = sp(-176, -52)[0]; g.save(); g.globalAlpha = 0.7 * (1 - e); g.strokeStyle = '#ffd890'; g.lineWidth = 1; g.beginPath(); g.ellipse(x, BOWL[1] - 14.5, 3 + 13 * e, 1 + 2.6 * e, 0, 0, 7); g.stroke(); g.restore(); }
        Hut.steam(g, t, BOWL[0] + 4, BOWL[1] - 22); Hut.oil(g, k); pl('front', Hut.front);
        g.restore();
    };

    // ---------------------------------------------------------------- A3 (coordinates of Hut.wall)
    const DX = 320, DY = 230, ME = [1031, 1420, 0.98], HOOK = [1049.6 + DX, 281], LK = 0.916 / ME[2], fig = ([x, y]) => [(x - ME[0]) / ME[2], (y - ME[1]) / ME[2]];
    const cam3 = (t) => { const s = EASE.io(clamp((t - 10.1) / 0.86)), z = lerp(1.96 + 0.03 * (t - 9), 1.3 + 0.012 * (t - 11), s), cx = lerp(404 + 3 * (t - 9), 1262 + 14 * (t - 11), s), cy = lerp(333, 452, s); return [cx - 800 / z, cy - 450 / z, z]; };
    const lit3 = (t) => track(t, [[10.99, 0], [11.0, 0.3, 'step'], [11.083, 0.75, 'step'], [11.166, 0.45, 'step'], [11.25, 0.92, 'step'], [11.333, 1, 'step']]);
    function taking(u) {
        const hk = fig(HOOK), low = [456, -962], lean = track(u, [[11.42, 0], [11.62, -0.12], [12.1, 0.95, 'in']]);
        const mid = track(u, [[9.9, [300, -900]], [10.42, hk, 'out'], [10.5, [hk[0], hk[1] + 6]], [10.67, [hk[0] + 8, hk[1] - 28]], [11.0, [low[0] + 4, low[1] + 18]], [11.17, low], [11.67, [low[0] - 6, low[1] + 4]], [12.1, [low[0] + 128, low[1] + 44], 'in']]);
        const p = { ...Keeper.act.stand(), t: 0.4 + 0.05 * Math.sin(u * 1.3), waist: [-17 + 70 * lean, -632], neck: [58 + 150 * lean + track(u, [[10.2, 10], [10.6, 14], [11.0, -4], [11.4, 0]]), -950 + 16 * Math.max(0, lean) - breath(u) * 1.6], bulge: -4 - 8 * Math.max(0, lean) };
        const sw = u > 10.66 ? 0.2 * Math.exp(-(u - 10.66) * 2.2) * Math.sin((u - 10.66) * 9) : 0, held = u >= 10.41, L = lit3(u);
        p.far = reach(p, 'far', mid, { kind: 'palm', rot: track(u, [[10.42, 0.1], [10.83, 0.18], [11.0, 0.42], [11.17, 0.2]]), ...(held ? { hold: (c) => { c.save(); c.rotate(0.03 + sw); c.scale(LK, LK); Hut.handLamp(c, L, 0.96 + 0.08 * Math.sin(u * 23)); c.restore(); }, burn: L > 0.2 } : {}) });
        p.near = track(u, [[11.5, 0], [11.51, 1]]) < 0.5 ? { at: [-84, -404], s: 1, kind: 'hang' } : { at: track(u, [[11.5, [-84, -404]], [11.83, [p.neck[0] - 34, p.neck[1] + 108], 'out'], [12.2, [p.neck[0] - 34, p.neck[1] + 108]]]), s: 1, kind: 'fist', rot: track(u, [[11.5, 0], [11.83, -0.5]]) };
        p.head = { rot: track(u, [[10.2, -0.14], [10.6, -0.15], [11.0, 0.1], [11.4, 0.11], [11.62, -0.05, 'out'], [12.1, 0.05]]), look: track(u, [[10.2, [3, -3]], [10.67, [3, -3]], [10.75, [3.4, 1]], [10.92, [3.4, 4]], [11.33, [3.6, 6.5]], [11.41, [3.6, 6.5]], [11.42, [3.6, -0.6], 'step'], [12, [3.4, -0.4]]]),
            blink: track(u, [[11.07, 0], [11.08, 0.75, 'step'], [11.17, 0.6, 'step'], [11.25, 0.42, 'step'], [11.41, 0.4], [11.42, 0.05, 'step']]), brow: track(u, [[10.6, -2], [11.08, 0], [11.42, -2], [11.6, 2.5]]), mouth: 'shut', cap: true, snow: false, tail: track(u, [[10.2, -0.1], [11.1, -0.02], [11.6, -0.05], [12.1, 0.12]]) };
        return p;
    }
    function paintA3(g, t, env, cam) {
        const u = T2(t), k = Film.flick(t), [x, y, z] = cam, L = lit3(u), pl = (n, f, b, r = 1.75) => Film.plate(g, env, 'a3-' + n, f, { box: b, res: r });
        g.save(); g.scale(z, z); g.translate(-x, -y);
        pl('wall', (c) => Hut.wall(c, DX, DY), [-120, 0, 2240, 960]);
        Hut.close(g, (c) => Hut.clock(c, track(t, [[9, 539], [9.75, 540.4, 'step'], [9.79, 540.4, 'lin'], [9.83, 539.7, 'lin'], [9.88, 540.2, 'lin'], [9.94, 539.9, 'lin'], [10, 540, 'lin']]), Math.sin(t * Math.PI / 0.75)));
        if (t > 10.1 && ME[0] - 330 < x + 1600 / z) {
            const p = taking(u), low = u < 10.41, box = [-420, -1420, 1080, 900], q = p.far;
            if (low) pl('lamp', (c) => { c.translate(DX, 0); Hut.close(c, (d) => { Hut.lampShadow(d); Hut.lampOnHook(d, 0); }); }, [HOOK[0] - 130, 230, 260, 280]);
            const she = drawing('a3', u.toFixed(3), box, env.k * ME[2] * (u < 10.75 ? 1 : 1.32), (c) => { she3 = Keeper.pose(c, { ...p, L: F.light({ to: L > 0.1 ? [0.86, 0.5] : [0.8, -0.6], w: lerp(0.42, 1.12, L), cool: 0.05 }) }, 'lit');
                const f = [she3.far[0], she3.far[1] + 110];
                F.grade(c, box, { mul: (d) => { const G = L > 0 ? d.createRadialGradient(f[0], f[1], 60, f[0], f[1], 900) : d.createLinearGradient(-60, -1100, 200, -500), m = (a, b) => P.mix(a, b, L); G.addColorStop(0, m('#a47a60', '#ffffff')); G.addColorStop(0.07, m('#a0765c', '#fff0d8')); G.addColorStop(0.2, m('#94684f', '#f8d2a6')); G.addColorStop(0.5, m('#7c5542', '#eec096')); G.addColorStop(1, m('#5e3c2c', '#7c4e38')); return G; }, a: 1, add: L > 0 ? (d) => { const G = d.createRadialGradient(f[0], f[1], 70, f[0], f[1], 620), a = Math.round(150 * L).toString(16).padStart(2, '0'); G.addColorStop(0, '#ff9a4000'); G.addColorStop(0.12, '#c9783c' + a); G.addColorStop(1, '#c9783c00'); return G; } : null, addA: 0.55 }); });
            const go = track(u, [[11.62, 0], [11.7, -5], [12.1, 74, 'in']]), F0 = [ME[0] + go + ME[2] * (she3?.far[0] ?? 0), ME[1] + ME[2] * (she3?.far[1] ?? 0) + 114];
            if (L > 0) { P.glow(g, F0[0], F0[1], 520, '#ff9436', 0.62 * L * k, 0.9); P.glow(g, F0[0], F0[1], 240, '#ffb45a', 0.4 * L * k); }
            // her shadow on the boards: a soft one from the room, a sharper one that the lamp throws back to the left
            const M = P.scratch('rooms:shade', Math.ceil(box[2] * 0.3), Math.ceil(box[3] * 0.3)); M.filter = 'blur(5px)'; M.drawImage(she.c, 0, 0, she.c.width, she.c.height, 0, 0, box[2] * 0.3, box[3] * 0.3); M.filter = 'none'; M.globalCompositeOperation = 'source-in'; M.fillStyle = '#1c0a04'; M.fillRect(0, 0, 2000, 2000);
            const cast = (dx, dy, s, a) => { g.save(); g.globalAlpha = a; g.translate(ME[0] + go + dx, ME[1] + dy); g.scale(ME[2] * s, ME[2] * s); g.drawImage(M.canvas, 0, 0, box[2] * 0.3, box[3] * 0.3, ...box); g.restore(); };
            cast(-34, 26, 1, 0.5 * (1 - 0.6 * L)); if (L > 0) cast(-150, -60, 1.09, 0.5 * L);
            g.save(); g.translate(ME[0] + go, ME[1]); g.scale(ME[2], ME[2]); she.draw(g); g.restore();
            if (L > 0) Film.lantern(g, F0[0], F0[1] + 16, 230, 0.4 * L * k);
        }
        g.restore();
    }
    let she3;                                  // where her fists were in the drawing now held (the same t always gives the same drawing)
    S.A3 = (g, t, env) => {
        const c0 = cam3(t), c1 = cam3(t + 1 / 48), run = (c1[0] - c0[0]) * c0[2] * env.k;                 // how far the picture runs in half a frame, in pixels
        if (Math.abs(run) < 3) return paintA3(g, t, env, c0);
        // the slide is quick: half a frame of shutter, or the boards would strobe. One painting, smeared along its way
        const [w, h] = env.px, c = P.scratch('rooms:pan', w, h), n = Math.min(28, Math.ceil(Math.abs(run) / 2)); c.setTransform(env.k, 0, 0, env.k, 0, 0); paintA3(c, t, env, c0);
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
        for (let i = 0; i < n; i++) { const e = (i % 2 ? 1 : -1) * Math.ceil(i / 2) / n; g.globalAlpha = 1 / (i + 1); g.drawImage(c.canvas, 0, 0, w, h, e * run, 0, w, h); }
        g.restore();
    };

    // ---------------------------------------------------------------- E2
    const FL = 836, K2 = 0.569, GF = 846, SEAT0 = 1210, SEAT1 = 1276, STOP2 = 1548, GSTOP = 1442, smooth = (a, b, t) => EASE.io(clamp((t - a) / (b - a)));
    const seatX = (u) => (u < 66 ? SEAT0 : key(u, [[66.5, SEAT1 - 7], [66.58, SEAT1], [66.74, SEAT1], [66.75, SEAT1 + 3, 'step'], [66.92, SEAT1]]));
    // a drawing falls on a twelfth: .17, .42, .67 and .92 mean the drawing that begins there
    function key(u, K) { return track(u + 0.004, K); }
    // the phase of a walk that ends, slowing down, at `end` when the clock says te
    const gait = (u, te, rate, end, d = 0.45) => end - rate * (u > te ? 0 : u > te - d ? (te - u) ** 2 / (2 * d) : te - u - d / 2);
    const REST = { waist: [-17, -628], neck: [70, -940] };
    // in by the hand, and still (u up to 65.25)
    function walking(u) {
        const ph = gait(u, 64.83, 1, 3.386), S0 = Keeper.act.stroll(ph), sm = smooth(64.45, 64.92, u), b = breath(u, 1) * 1.6 * (1 - smooth(65.0, 65.25, u));
        const x = STOP2 + (3.386 - ph) * 373.3 * K2, mv = (k) => S0[k].map((v, i) => lerp(v, REST[k][i], sm)), lift = clamp((64.83 - u) / 0.3);
        const p = { bare: true, t: 0.4, waist: mv('waist'), neck: mv('neck'), bulge: -8, feet: S0.feet.map(([a, y, r]) => [a, y * lift, r * lift]),             // no wind in here
            skirt: { ...S0.skirt, back: lerp(S0.skirt.back, -0.38, sm), front: lerp(S0.skirt.front, 0.17, sm), wind: 0.4 }, L: F.light({ to: [1, -0.35], w: 0.92, cool: 0.04 }) };
        p.neck[1] -= b;
        p.near = reach(p, 'near', [p.neck[0] + 58, -336 + 6 * Math.cos(ph * TAU * 2) * (1 - sm)], { kind: 'flat', rot: 0.1 });
        p.far = reach(p, 'far', [p.neck[0] - 6 + 26 * Math.sin(ph * TAU) * (1 - sm), -430], { kind: 'fist', rot: -0.3 });
        p.head = { cap: false, snow: false, mouth: 'shut', look: key(u, [[63.5, [1.6, 6.4]], [64.42, [1.6, 6.4]], [64.58, [3.4, 1]], [65.3, [3.4, 0.8]]]), blink: key(u, [[63.5, 0.28], [64.42, 0.28], [64.5, 0.8, 'step'], [64.58, 0, 'step']]),
            rot: key(u, [[63.5, 0.08], [64.42, 0.08], [64.67, -0.05], [65.2, -0.03]]), brow: key(u, [[63.5, -3], [64.5, -3], [65.2, -2]]), tail: key(u, [[63, -0.1], [64.83, -0.1], [64.92, 0.12], [65.08, 0.02], [65.25, -0.05]]) };
        p.last = (c) => snowOn(c, F.spine(p.waist, p.neck, p.bulge), 1 - 0.09 * (u - 63));
        return { p, x };
    }
    // down onto the chair, and there (u from 66.5)
    function sitting(u) {
        const h = key(u, [[66.5, 112], [66.58, 80], [66.67, 36], [66.75, -9, 'step'], [66.83, -10], [66.92, 2], [67.0, 0]]), up = Math.max(0, h), fwd = 268 - Math.sqrt(268 ** 2 - up ** 2);
        const lean = key(u, [[66.5, 82], [66.58, 92], [66.67, 92], [66.75, 74], [66.92, 46], [67.42, 50], [67.83, 72], [68.25, 66], [69.5, 70]]), sig = key(u, [[66.75, 0], [66.92, -6], [67.17, 9], [67.75, 4], [68.0, 1], [68.25, 9], [69.5, 7]]);    // the breath she lets out
        const w = [-20 + fwd, -400 - h], p = { bare: true, t: 0.4, lower: 'sit', waist: w, neck: [w[0] + lean, w[1] - 316 + Math.max(0, lean - 46) ** 2 / 420 + sig - breath(u, 1) * 1.6 * smooth(66.75, 67.0, u)], bulge: -18, feet: [[214, 0, 0], [286, 0, 0]], knee: [255, -340] };
        p.L = F.light({ to: [0.5, -0.88], w: 0.92, cool: 0.04 });
        // hands: ready to be of use, in her lap, then round the bowl
        const bowl = [(SEAT1 - Hall.BOWL[0]) / K2, (Hall.BOWL[1] - FL) / K2], B1 = [bowl[0] - 92, bowl[1] + 6], B2 = [bowl[0] - 74, bowl[1] - 30];
        p.near = { at: key(u, [[66.5, [96, -520]], [66.67, [104, -464]], [66.83, [96, -420]], [67.42, [98, -424]], [67.58, [214, -560], 'in'], [67.83, B1, 'out'], [70, B1]]), s: 1, kind: 'flat', rot: key(u, [[66.5, 0.75], [66.83, 0.06], [67.42, 0.04], [67.8, 0.02]]), abs: 1 };
        p.far = { at: key(u, [[66.5, [150, -540]], [66.67, [158, -474]], [66.83, [152, -430]], [67.42, [154, -434]], [67.58, [270, -610], 'in'], [67.75, B2, 'out'], [70, B2]]), s: 1, kind: 'flat', rot: key(u, [[66.5, 0.65], [66.83, 0.04], [67.42, 0.02], [67.75, -0.06]]), abs: 1 };
        p.head = { cap: false, snow: false, look: key(u, [[66.5, [2.4, 7]], [66.67, [2.6, 6]], [66.92, [2.6, 5]], [67.17, [3.2, 6.5]], [68.0, [2, 9]], [68.42, [1.8, 9.4]], [70, [1.6, 9.8]]]),
            blink: key(u, [[66.5, 0.18], [66.67, 0.3], [66.75, 1, 'step'], [66.83, 1], [66.92, 0.3, 'step'], [67.0, 0.18], [67.42, 0.2], [67.83, 0.4], [68.0, 1], [68.25, 1], [68.33, 0.6, 'step'], [68.42, 0.26, 'step'], [70, 0.2]]), rot: key(u, [[66.5, 0.05], [66.67, 0.07], [66.75, 0.09, 'step'], [66.92, 0.02], [67.42, 0.06], [67.92, 0.13], [68.33, 0.09], [70, 0.08]]),
            mouth: key(u, [[60, 'o'], [66.67, 'shut'], [68.25, 'smile']]), brow: key(u, [[66.5, -6], [66.75, -3], [67.5, -2], [68.0, -1], [68.33, -3.5], [70, -3.5]]), tail: key(u, [[66.5, -0.34], [66.67, -0.3], [66.83, 0.16], [67.0, -0.1], [67.17, -0.04], [70, -0.05]]) };
        if (u > 67.45) { p.away = { ...p.far, k: key(u, [[67.42, 0.8], [67.58, 0.62]]) }; p.far = { at: [-70, -170], s: 1, kind: 'none' }; }
        p.last = (c) => snowOn(c, F.spine(p.waist, p.neck, p.bulge), 1 - 0.09 * (u - 63));
        return { p, x: SEAT1 + key(u, [[66.75, 0], [66.76, 2, 'step'], [66.92, 0]]) };
    }
    // what the night has left on her: a crust on the near shoulder and on the lapel
    function snowOn(c, q, m) {
        const f = (pts, k = 1) => P.form(c, pts.map(([x, y, e]) => { const v = q.pt([x, y]); return e ? [v[0], v[1], 1] : v; }), { fill: '#f6f2ee', grain: 0.3, dot: 1.4, layers: [{ edge: [2 * k, 8 * k], blur: 4, color: '#7f86a4', a: 0.75, spray: 0.45 }, { edge: [3, -2], blur: 1.2, color: '#ffffff', a: 0.9 }] });
        const h = 7 * m;
        f([[-133, -858, 1], [-130, -878], [-120, -893 - h * 0.6], [-111, -897 - h * 0.4], [-103, -911 - h], [-92, -912 - h], [-84, -922 - h], [-71, -921 - h * 0.7], [-66, -912, 1], [-76, -908], [-83, -900], [-92, -902], [-101, -889], [-110, -889], [-117, -876], [-125, -872]]);
        for (const [x, y, r] of [[-122, -846, 3.6], [-95, -884, 3], [-62, -890, 4], [-116, -858, 2.4]]) if (r * m > 2) { const v = q.pt([x, y]); P.dot(c, v[0], v[1], r * m * 1.3, r * m, 0.3, '#dfe0e8'); }
    }
    // the same crust, near: grains, a glassy lower edge, water standing on the wool, and one drop that lets go
    const runs = (u) => Math.round(24 * smooth(65.55, 66.4, u));
    function snowClose(c, q, u) {
        const r = Motion.rng('crust'), V = (x, y) => q.pt([x, y]), N = 26, up = [], lo = [], at = (e) => [lerp(-62, -139, e), -917 + 64 * e ** 1.75];          // the line of the shoulder, collar to sleeve
        for (let i = 0; i <= N; i++) { const e = i / N, [x, y] = at(e), f = Math.min(1, 6 * e, 5 * (1 - e)), d = 5 + 4 * Math.sin(e * 9 + 1) + 5 * Math.max(0, Math.sin(e * 23)) ** 3; up.push(V(x - 3 * f * r(), y - (4 + 6 * f * (0.55 + 0.45 * Math.sin(e * 13 + 2)) + 2.6 * r()) * f)); lo.push(V(x + 2, y + (3 + d) * f)); }
        const body = [...up, ...lo.reverse()];
        c.save(); c.globalCompositeOperation = 'multiply'; P.form(c, body.map(([x, y]) => [x + 1.5, y + 7]), { fill: '#3a3040', grain: 0, soft: 4 }); c.restore();                                     // the wet wool under it
        P.form(c, body, { fill: '#e9d9cc', grain: 0.34, dot: 1.1, layers: [{ edge: [-1, 7], blur: 3.6, color: '#8b86a6', a: 0.85, spray: 0.35 }, { edge: [0, 2], blur: 0.7, color: '#c9d4ea', a: 0.8 }, { edge: [2, -3.4], blur: 1.4, color: '#fff6e2', a: 1, spray: 0.2 }] });
        for (let i = 0; i < 90; i++) { const e = 0.03 + 0.94 * r(), [x, y] = at(e), v = V(x + 5 * (r() - 0.5), y - 8 + 17 * r()), z = 0.35 + 0.8 * r() ** 2; P.dot(c, v[0], v[1], z, z * 0.8, 0.3, r() < 0.45 ? '#b3abc6' : '#fffaf0'); }
        const bead = (x, y, z) => { const v = V(x, y); P.dot(c, v[0] + 0.4, v[1] + z * 0.35, z * 1.05, z, 0, '#0a1226'); P.dot(c, v[0], v[1], z, z * 0.92, 0, '#5d5f7e'); P.dot(c, v[0] - z * 0.15, v[1] + z * 0.42, z * 0.62, z * 0.32, 0, '#d9a878'); P.dot(c, v[0] + z * 0.3, v[1] - z * 0.36, z * 0.3, z * 0.26, 0, '#fff4da'); };
        for (const [x, y, z] of [[-122, -846, 2.5], [-108, -866, 1.7], [-97, -880, 2.2], [-84, -874, 1.5], [-76, -893, 2.4], [-114, -838, 1.4], [-90, -858, 1.3], [-128, -826, 2], [-66, -884, 1.5]]) bead(x, y, z);
        const k = runs(u) / 24, x0 = -100, y0 = -858; if (k > 0) { const a = V(x0, y0), b = V(x0 - 5 * k, y0 + 34 * k * k); line(c, [a, [(a[0] + b[0]) / 2 + 0.8, (a[1] + b[1]) / 2], b], 2.2, '#0a1226', 0.55, 0.2, 0.6); }
        bead(x0 - 5 * k, y0 + 34 * k * k, 2.8);
    }
    function girl2(u) {
        const ph = gait(u, 64.7, 1.507, 5.372, 0.4), S0 = Girl.act.stroll(ph, { stride: 150 }), sm = smooth(64.35, 64.75, u), lift = clamp((64.7 - u) / 0.3), W = [-12, -540], N = [34, -814];
        const x = u < 66 ? GSTOP + (5.372 - ph) * 247.25 * K2 : key(u, [[66.08, GSTOP], [66.17, GSTOP - 4], [66.33, GSTOP + 6, 'in'], [66.5, GSTOP + 34, 'out'], [67.17, GSTOP + 34], [67.42, GSTOP + 26], [70, GSTOP + 26]]);
        const mv = (k, to) => S0[k].map((v, i) => lerp(v, to[i], sm)), p = { child: true, room: true, shawl: true, t: 0.4, waist: mv('waist', W), neck: mv('neck', N), bulge: 5, feet: S0.feet.map(([a, y, r]) => [a, y * lift, r * lift]), skirt: { back: -0.34 - 0.1 * (1 - sm) * Math.sin(ph * TAU * 2), front: 0.2, len: 520, wind: 0.3 } };
        p.neck[1] -= breath(u, 2) * 2.4 * sm;
        const base = (px, py) => Girl.reach([(x - px) / K2, (py - GF) / K2]);
        const up = key(u, [[63, 0.1], [64.42, 0.1], [64.83, 0.2], [65.0, 0.7], [65.83, 0.7], [66.0, 0.3], [66.75, 0.25], [67.0, 0.6], [67.42, 0.45], [67.92, 0.8], [70, 0.85]]);
        const turn = key(u, [[60, 1], [64.83, 0.75, 'step'], [64.92, -0.8, 'step'], [65.92, 0.75, 'step'], [66.0, 1, 'step']].map(([a, b, c]) => [a, b, c ?? 'step']));
        const back = turn < 0;
        p.head = { keeperCap: true, turn, up, look: back ? [1.8, -2.6] : key(u, [[63, [1.8, 0.6]], [65.9, [1.8, 0.6]], [66.0, [1.6, 2]], [66.75, [1.6, 2]], [66.92, [2.4, -2], 'step'], [67.33, [2.4, -2]], [67.5, [3, 0.2], 'step'], [67.75, [3, 0.2]], [67.92, [2.3, -1.4], 'step'], [70, [2.4, -1.5]]]), rot: key(u, [[63, 0.03], [64.75, 0.02], [65, back ? -0.02 : 0], [66.17, 0.1], [66.5, 0.12], [66.75, 0.08], [67.0, 0.13], [67.42, 0.12], [67.75, 0.06], [67.92, -0.05], [68.25, 0.03], [70, 0.05]]),
            capRot: key(u, [[63, 0.04], [67.58, 0.06], [67.83, 0.02, 'lin'], [67.92, -0.4, 'out'], [68.08, -0.34], [70, -0.34]]), blink: key(u, [[64.08, 0], [64.09, 1, 'step'], [64.17, 0, 'step'], [64.83, 0.9, 'step'], [64.92, 0.5, 'step'], [65.0, 0, 'step'], [65.92, 0.9, 'step'], [66.0, 0.1, 'step'], [66.83, 0, 'step'], [67.17, 1, 'step'], [67.25, 0, 'step'], [67.83, 1, 'step'], [67.92, 0.2, 'step'], [68.0, 0, 'step']]),
            mouth: key(u, [[60, 'smile'], [64.83, 'shut'], [66.33, 'pant'], [66.49, 'shut'], [67.5, 'smile'], [68.33, 'grin']]), cheek: key(u, [[67.42, 0], [68.08, 0.4], [68.25, 0.4], [68.33, 0.8, 'step']]), brow: key(u, [[64.8, 0], [65.0, -2], [66, -1], [66.2, 2], [66.75, 2], [66.92, -3], [67.42, -2], [67.5, -4, 'step'], [68.25, -5], [70, -5]]), knit: key(u, [[66.1, 0], [66.25, 0.8], [66.75, 0.6], [66.92, -0.45], [67.42, -0.4], [67.5, -0.15, 'step'], [68.25, 0]]), wide: 0.3 };
        p.L = F.light({ to: [0.8, -0.6], w: 0.95, cool: 0.05 });
        return { p, x, base, sm, ph };
    }
    function girlHands(G, u, hand) {
        const { p, x, base, sm, ph } = G, seat = seatX(u), post = base(seat + 82, FL - 430 * K2);
        const rest = [p.neck[0] + 74, p.neck[1] + 330], swing = [p.neck[0] + 60 + 80 * Math.sin(ph * TAU), p.neck[1] + 270];
        const b0 = base(...hand), led = [b0[0] + 58, b0[1] - 16], pull = key(u, [[66.17, 0], [66.25, -0.12], [66.5, 0.8, 'io'], [66.75, 0.7], [67.25, 0.1], [70, 0.1]]), on = smooth(66.0, 66.2, u);
        if (u > 66) { p.waist = [-12 - 60 * pull, -540 + 24 * Math.max(0, pull)]; p.neck = [34 - 110 * pull + 26 * on * (1 - Math.max(0, pull)), -814 + 22 * Math.max(0, pull) - breath(u, 2) * 2]; p.bulge = 6;
            const peek = key(u, [[66.83, 0], [67.08, 1], [67.42, 1], [67.75, 0.45], [68.25, 0.7], [70, 0.8]]); p.waist[0] += 12 * peek; p.neck[0] += 46 * peek; p.neck[1] += 12 * peek;        // out past the back of the chair, to see her face
            const k = smooth(66.25, 66.42, u), y = -40 * Math.sin(Math.PI * clamp((u - 66.25) / 0.17)), k2 = smooth(67.2, 67.42, u); p.feet = [[-43 - 40 * k + 20 * k2, y, 0], [80 + 26 * k * (1 - k2), 0, 0]]; }
        const A = [post[0] - 52, post[1] + 30], B = [post[0] - 60, post[1] - 60], mixp = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
        const vis = [p.neck[0] + 186, p.neck[1] - 186];
        if (u < 66) p.far = { at: mixp(swing, rest, sm), s: 1, kind: 'hang', rot: 0.1 };
        else {
            const at = key(u, [[66.0, rest], [66.2, B], [67.5, B], [67.67, [vis[0] + 30, vis[1] + 70], 'in'], [67.75, [vis[0] + 8, vis[1] + 14], 'out'], [67.83, [vis[0] + 6, vis[1] + 8]], [67.92, [vis[0] - 12, vis[1] - 34], 'out'], [68.0, [vis[0] - 12, vis[1] - 32]], [68.17, [vis[0] + 16, vis[1] + 96], 'in'], [68.33, B, 'out'], [70, B]]);
            const w = key(u, [[67.5, 0.05], [67.75, -1.2], [68.0, -1.2], [68.33, 0.05]]);
            p.far = { at, s: 1, kind: u > 67.55 && u < 68.2 ? 'fist' : 'palm', rot: w, abs: 1 };
        }
        p.near = u < 66.09 ? { at: led, s: -1, kind: 'fist', rot: Math.PI - 0.25, abs: 1, fy: -1 } : { at: key(u, [[66.08, led], [66.2, A], [70, A]]), s: 1, kind: 'fist', rot: -0.1, abs: 1 };
    }
    const TAU = Math.PI * 2, under = (g, x, y, rx, ry, a) => { g.save(); g.globalCompositeOperation = 'multiply'; g.translate(x, y); g.scale(rx, ry); const G = g.createRadialGradient(0, 0, 0.1, 0, 0, 1); G.addColorStop(0, `rgba(40,16,6,${a})`); G.addColorStop(1, 'rgba(40,16,6,0)'); g.fillStyle = G; g.fillRect(-1, -1, 2, 2); g.restore(); };
    const HALL = (c) => { const G = c.createLinearGradient(0, -1050, 0, 0); G.addColorStop(0, '#ffeacb'); G.addColorStop(0.5, '#e8b98c'); G.addColorStop(1, '#a06a48'); return G; };
    const KB = [-330, -1240, 1010, 1290], GB = [-330, -820, 720, 860], CB = [-190, -470, 380, 500], BB = [Hall.BOWL[0] - 80, Hall.BOWL[1] - 60, 160, 90];
    // her far arm on its way round the bowl: it points away from us, so its bones look shorter (k) and the elbow stays behind the near forearm
    function farArm(c, p) {
        const f = F.painter(c, 'lit'), { at, rot, k } = p.away, A = F.spine(p.waist, p.neck, p.bulge).pt([62, -890]), [E, W] = F.ik(A, at, 262 * k, 252 * k, 1);
        F.sleeve(f, A, E, W, [47, 38, 34], p.L, F.MAT.COAT, { root: false }); F.bareHand(f, c, 'flat', p.L, { at: W, rot });
    }
    // the tail of the coat lies on the seat: nothing of hers shows below the rail, between the chair's legs
    const above = (g, x) => { g.save(); g.beginPath(); g.rect(-200, -200, 2200, 1300); g.moveTo(x - 57, FL - 141); g.lineTo(x + 84, FL - 159); g.lineTo(x + 84, FL + 30); g.lineTo(x - 57, FL + 30); g.closePath(); g.clip('evenodd'); };
    // what the wide and the medium share: the room, the chair, the two of them. v: { id, x, y, z (the camera), size (its largest z), box, foot (nothing is seen below it) }
    function hall(g, t, env, v, K, G) {
        const u = T2(t), k = Film.flick(t), pl = (n, f, b = v.box) => Film.plate(g, env, v.id + n, f, { box: b, res: v.size });
        g.save(); g.scale(v.z, v.z); g.translate(-v.x, -v.y);
        pl('back', Hall.back); Hall.snow(g, t); Hall.fire(g, t); Hall.light(g, k); g.save(); g.translate(0, -30); Hall.pool(g, k); g.restore();
        if (root.Table) Table.people(g, t, env);
        pl('table', (c) => Hall.table(c, { bowl: false })); Hall.steam(g, t); Hall.flames(g, t); Hall.lanterns(g, t);
        const chair = (part) => { g.save(); g.translate(seatX(u), FL); pl('chair-' + part, (c) => Hall.chair(c, 0, part, [0, 0, K2]), CB); g.restore(); }, fig = (d, x, y) => { g.save(); g.translate(x, y); g.scale(-K2, K2); d.draw(g); g.restore(); };
        const cut = ([x, y, w, h], f) => [x, y, w, Math.min(h, Math.ceil((v.foot ?? 1e4) - f) / K2 - y)], kb = cut(KB, FL), gb = cut(GB, GF), size = env.k * K2 * v.size, here = !G || G.x < v.x + 1600 / v.z + 80, she = here && drawing(v.id + 'k', poseKey(K.p) + Math.round((u - 63) * 2), kb, size, (c) => { if (K.p.away) farArm(c, K.p); const o = Keeper.pose(c, K.p, 'lit'); F.grade(c, kb, { mul: HALL, a: 1, add: '#c8742e', addA: 0.08 }); return o; });
        if (K.p.lower === 'sit') { chair('back'); above(g, seatX(u)); fig(she, K.x, FL); g.restore(); chair('front'); } else { if (here) { under(g, K.x - 6, FL, 130, 22, 0.7); fig(she, K.x, FL); } chair('back'); chair('front'); }
        pl('bowl', (c) => Hall.bowl(c), BB);
        if (here) {
            const hand = [K.x - K2 * she.out.near[0], FL + K2 * she.out.near[1]];
            // her near hand is on our side of the bowl
            if (u > 67.5) { const [hx, hy] = hand, w = K.p.near.at, wx = K.x - K2 * w[0], wy = FL + K2 * w[1]; g.save(); poly(g, [[wx + 34, wy - 16], [wx - 8, wy - 20], [hx - 6, hy - 18], [hx - 60, hy - 10], [hx - 60, hy + 40], [wx + 34, wy + 44]]); g.clip(); fig(she, K.x, FL); g.restore(); }
            girlHands(G, u, hand);
            const kid = drawing(v.id + 'g', poseKey(G.p), gb, size, (c) => { Girl.pose(c, G.p, 'lit'); F.grade(c, gb, { mul: HALL, a: 0.9, add: '#c8742e', addA: 0.1 }); });
            under(g, G.x, GF, 76, 15, 0.7); fig(kid, G.x, GF);
        }
        Hall.steamAt(g, t, Hall.BOWL[0], Hall.BOWL[1] - 24); pl('front', Hall.front);
        g.restore();
    }
    function wide(g, t, env) {
        const u = T2(t), q = (t - 63) / 6, z = lerp(1, 1.42, q), right = 1640 + 75 * (1 - (1 - q) ** 2);
        hall(g, t, env, { id: 'e2a-', x: right - 1600 / z, y: 205 * q, z, size: 1.16, box: [-80, -50, 1810, 1000] }, walking(u), girl2(u));
    }
    function place(g, t, env) {
        const u = T2(t), q = (t - 66.5) / 2.5, z = lerp(1.75, 2.026, q), cx = lerp(1163, 1159, q), cy = lerp(471, 458, q);
        hall(g, t, env, { id: 'e2c-', x: cx - 800 / z, y: cy - 450 / z, z, size: 2.03, foot: 740, box: [680, 190, 970, 560] }, sitting(u), girl2(u));
    }

    // --- E2b: her face
    const KC = [1234, 2690, 2.16], ROOM2 = [930, 42, 2];
    function close(u) {
        const p = { ...walking(65.25).p, last: null }, CH = [-1, 12], dn = key(u, [[66.25, 0], [66.33, -7], [66.42, 14, 'step'], [66.5, 46]]);
        const br = key(u, [[66.16, 0], [66.25, 5, 'out'], [66.5, 4]]);
        p.waist = [p.waist[0], p.waist[1] + dn]; p.neck = [REST.neck[0] + key(u, [[65.25, 0], [65.42, 3], [65.75, 0], [66.17, 4], [66.33, 2], [66.42, 13, 'step']]), REST.neck[1] + dn * 1.1 - br];
        p.L = F.light({ to: [1, -0.28], w: key(u, [[65.25, 0.9], [65.5, 0.86], [66.0, 1.0], [66.25, 0.9]]), cool: 0.36 });
        p.head = { cap: false, snow: false,
            look: key(u, [[65.25, [3.4, 0.8]], [65.33, CH, 'step'], [65.57, CH], [65.58, [3.4, 8.6], 'step'], [65.74, [3.4, 8.6]], [65.75, [3, 2.2], 'step'], [65.83, [3.5, 1.4], 'step'], [65.92, [3.9, 0.7], 'step'], [66.0, [4.2, 0.1], 'step'], [66.08, [3.6, 3], 'step'], [66.17, CH, 'step'], [66.5, [1.6, 11]]]),
            blink: key(u, [[65.25, 0.06], [65.33, 0.3, 'step'], [65.42, 0.15, 'step'], [65.58, 0.16], [65.67, 0.5, 'step'], [65.75, 0.08, 'step'], [65.83, 0, 'step'], [66.0, 0], [66.08, 1, 'step'], [66.17, 0.24, 'step'], [66.25, 0.12], [66.42, 0.08]]),
            rot: key(u, [[65.25, -0.03], [65.33, -0.02], [65.5, 0.06], [65.7, 0.065], [66.0, -0.045], [66.08, -0.03], [66.25, 0.055], [66.33, 0.045], [66.42, 0.075, 'step']]),
            mouth: key(u, [[60, 'shut'], [66.24, 'o']]), brow: key(u, [[65.25, -2], [65.42, -4.5], [65.75, -4.5], [66.0, -6], [66.08, -5], [66.17, -6], [66.25, -10], [66.5, -10]]), tail: key(u, [[65.25, -0.05], [65.5, -0.08], [66.0, -0.02], [66.33, -0.05], [66.42, -0.14, 'step']]) };
        return p;
    }
    // a light out of focus: a flat disc, a shade brighter at its rim
    const disc = (g, x, y, r, col, a) => { const h = (v) => Math.round(255 * clamp(v * a)).toString(16).padStart(2, '0'), G = g.createRadialGradient(x, y, 0, x, y, r); G.addColorStop(0, col + h(0.72)); G.addColorStop(0.8, col + h(0.82)); G.addColorStop(0.92, col + h(1)); G.addColorStop(1, col + '00'); g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = G; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); };
    // the hall behind her, painted small on purpose: it is out of focus
    function blurred(g, t, env, z) {
        const D = 4, M = 30, [w, h] = env.px, bw = Math.ceil(w / D) + 2 * M, bh = Math.ceil(h / D) + 2 * M, [x, y, Z] = ROOM2, s = env.k / D, k = Film.flick(t), c = P.scratch('rooms:far', bw, bh), box = [840, 0, 900, 540], pl = (n, f) => Film.plate(c, env, 'e2b-' + n, f, { box, res: Z / D });
        c.setTransform(s, 0, 0, s, M, M); c.translate(800, 450); c.scale(Z * z, Z * z); c.translate(-x - 800 / Z, -y - 450 / Z);
        pl('back', Hall.back); Hall.snow(c, t); Hall.light(c, k); if (root.Table) Table.people(c, t, env);
        pl('table', (d) => Hall.table(d, { bowl: false })); Hall.flames(c, t); Hall.lanterns(c, t); pl('front', Hall.front);
        c.fillStyle = '#060304'; c.beginPath(); c.ellipse(1730, 500, 60, 44, 0, 0, 7); c.fill();        // a pale cuff in the corner, nobody could tell what it is at this distance
        const d = P.scratch('rooms:soft', bw, bh); d.filter = `blur(${14 * env.k / D}px)`; d.drawImage(c.canvas, 0, 0, bw, bh, 0, 0, bw, bh); d.filter = 'none';
        g.save(); g.imageSmoothingQuality = 'high'; g.drawImage(d.canvas, 0, 0, bw, bh, -M / s, -M / s, bw / s, bh / s);
        g.translate(800, 450); g.scale(z, z); g.translate(-800, -450);
        Hall.LANTERNS.forEach(([a, b, e], i) => { const f = Film.flick(t, i * 1.9); if (a > 850) { P.glow(g, (a - x) * Z, (b + 30 * e - y) * Z, 330 * e, '#ff9a3c', 0.3 * f); disc(g, (a - x) * Z, (b + 30 * e - y) * Z, 100 * e, '#ffcf82', 0.66 * f); } });
        Hall.CANDLES.forEach(([a, b], i) => { if (a > 860) disc(g, (a - x) * Z, (b - 8 - y) * Z, 40, '#ffdc96', 0.7 * Film.flick(t, i * 2.7 + 1)); });
        g.restore();
    }
    function face(g, t, env) {
        const u = T2(t), q = (t - 65.25) / 1.25, z = 1 + 0.06 * q, k = Film.flick(t, 1), p = close(u), [X, Y, C] = KC, box = [-200, -1240, 720, 420];
        blurred(g, t, env, 1 + 0.02 * q);
        g.save(); g.translate(930, 430); g.scale(z, z); g.translate(-930, -430);
        const she = drawing('e2b-k', poseKey(p) + runs(u), box, env.k * C * 1.06, (c) => { Keeper.pose(c, p, 'lit'); F.grade(c, box, { a: 1, mul: (d) => { const G = d.createLinearGradient(330, -1150, -140, -860); G.addColorStop(0, '#fff2dc'); G.addColorStop(0.55, '#f0c9a0'); G.addColorStop(1, '#f2d4c4'); return G; }, add: '#c8742e', addA: 0.06 }); snowClose(c, F.spine(p.waist, p.neck, p.bulge), u); });
        g.save(); g.translate(X, Y); g.scale(-C, C); she.draw(g); g.restore();
        // the candles, on the side of her that looks at them
        P.glow(g, 640, 640, 520, '#ff9a3c', 0.16 * k * key(u, [[65.25, 0.8], [65.6, 0.6], [66.0, 1.2], [66.3, 0.8]]));
        // the crown of the cap: the girl, nearer than the focus, looking up at her; then she goes for the chair
        const gone = key(u, [[65.83, 0], [65.92, 18, 'step'], [66.0, 90, 'step'], [66.08, 210, 'step']]);
        if (gone < 200) {
            const G = girl2(u < 65.83 ? 65.17 : 65.92).p, gb = [-300, -860, 640, 400]; G.near = { at: [-60, -560], s: 1, kind: 'none' }; G.far = { at: [80, -500], s: 1, kind: 'none' };
            const kid = drawing('e2b-g', poseKey(G), gb, env.k * 2.5, (c) => { Girl.pose(c, G, 'lit'); F.grade(c, gb, { mul: '#e0b48e', a: 1, add: '#c8742e', addA: 0.1 }); });
            g.save(); g.filter = `blur(${4 * env.k}px)`; g.translate(590 - gone * 0.7, 2776 + gone); g.scale(-2.55, 2.55); kid.draw(g); g.restore();
        }
        g.restore();
    }
    S.E2 = (g, t, env) => (t < 65.25 - 1e-6 ? wide : t < 66.5 - 1e-6 ? face : place)(g, t, env);
})(window);
