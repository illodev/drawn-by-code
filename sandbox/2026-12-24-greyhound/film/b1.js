// Section b1 · the race, in the art-deco airbrush: B01 B02 B03 B05 B06 B09 B10 B16 B25 B28 B34 B35 B41 B42.
//
// B01 and B34 are the approved pictures, as they were. All the others are shot in the one real place: Stadium (metres), one lens for
// everything (World.look), the dogs on the body of the rig (World.hound), the hare of rig/props.js on its rail. `race` puts a frame
// together in the order of its depths; each shot says its lens, its sheet of times and its order at its head.
//
// How fast: a stride a beat, 1180 of her units (4.85 m) a stride, 12.5 m/s; the ground goes under her by exactly that and the feet of
// Run.pose stand still on it. Everything is worked out from the shot's second: nothing is kept between frames.
//
// B42 → C01, one drawing in two paints:   Film.shared.leap(g, env, 'deco' | 'cel', q, o)
//   the picture both shots meet in: the lens, the hare bent on its broken arm, her on top of it, the rail and the stand behind. q: seconds of the blow
//   (slow time, not the film's); left out, it is the last drawing of B42, which is what C01 begins with. The same lines in both paints, pixel on pixel:
//   a burning edge may run between the two. It lays no paper and no film grain: the caller lays its own. For the other seconds and what may be changed (o)
//   see the end of B42. Film.shared.leapCam() is its lens, leapEnd that last q, leapHer(q) her pose and place, leapHare(q) the hare's. Load with --with b1.
(() => {
    const VER = 1, D = Deco, { clamp, smooth, lerp, poly, mix, rgba, noise } = D, TAU = Math.PI * 2, FULL = [-48, -48, 1696, 996];
    const RED = '#c8161d', IVORY = '#f8ecd2', NIGHT = '#0a1430', JK = { 1: '#c8161d', 2: '#2c69b4', 3: '#efe6d2', 4: '#1f7a50' };
    const kept = new Map(), once = (key, fn) => { if (!kept.has(key)) kept.set(key, fn()); return kept.get(key); };
    // a painted sheet of this section, kept on disk; the code that paints it is its key
    const plate = (name, env, make, box = FULL, extra = '') => once('plate-' + name, () => Store.plate('b1', name, env, box, () => { const s = Cast.air.sheet(box); const r = make(Cast.air, s, box); return r instanceof HTMLCanvasElement ? r : s.c; }, make.toString() + extra + VER));
    const show = (g, p, dx = 0, dy = 0) => g.drawImage(p.c, p.x + dx, p.y + dy, p.w, p.h);
    const lit = (g, fn, mode = 'screen', a = 1) => { g.save(); g.globalCompositeOperation = mode; g.globalAlpha *= a; fn(); g.restore(); };
    const fract = (x) => x - Math.floor(x), ease = (a, b, x) => smooth(a, b, x), out = (a, b, x) => 1 - (1 - clamp((x - a) / (b - a))) ** 3, inn = (a, b, x) => clamp((x - a) / (b - a)) ** 3;
    const beatOf = (sh) => (sh.t - sh.a) * 154 / 60;   // beats since the cut
    const hit = (b, at = 0, d = 5) => (b < at ? 0 : Math.exp(-(b - at) * d)); // 1 on that beat, then dies
    const pulse = (b, d = 5) => Math.exp(-fract(b + 1e-6) * d);
    const paper = (g, env) => { const c = once('paper', () => Store.get(`b1-paper-${Math.round(env.k * 1000)}`, () => D.paper(Cast.air))); g.save(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.setTransform(env.k, 0, 0, env.k, 0, 0); g.drawImage(c, 0, 0, 1600, 900); g.restore(); };
    const flash = (g, a, c = '#fff8e4') => { if (a <= 0.004) return; g.save(); g.globalAlpha = clamp(a); g.fillStyle = c; g.fillRect(-400, -400, 2400, 1700); g.restore(); };
    const poly2 = (g, pts, c, a = 1) => { g.save(); g.globalAlpha *= a; g.fillStyle = c; g.beginPath(); poly(pts)(g); g.fill(); g.restore(); };

    // Soft masses of dust, painted once in droplets: three shapes.
    const puffs = (env) => [0, 1, 2].map((i) => plate('puff' + i, env, (A, s) => { const R = Motion.rng('puff' + i); for (let pass = 0; pass < 3; pass++) A.spray(s, (q) => { for (let j = 0; j < 9; j++) { const a = R() * TAU, d = 70 * R(), r = 50 + 60 * R(); A.pool(200 + Math.cos(a) * d * 1.3, 150 + Math.sin(a) * d * 0.7 - pass * 12, r * (1 - pass * 0.2), { a0: [0.75, 0.6, 0.42][pass], p: 0.9 })(q); } }, { color: ['#8d6238', '#d0a56c', '#fbe9c2'][pass], grain: 0.85, alpha: [0.8, 0.9, 0.9][pass] }); }, [0, 0, 400, 300], i));
    function puff(g, env, i, x, y, w, a, rot = 0) { const p = puffs(env)[i % 3]; if (a <= 0) return; g.save(); g.globalAlpha *= clamp(a); g.translate(x, y); g.rotate(rot); g.drawImage(p.c, -w / 2, -w * 0.375, w, w * 0.75); g.restore(); }

    // ==== B01, B34 · the approved pictures =====================================================================
    const DISC = { x: 984, y: 376, r: 328 };
    const skyPlate = (env) => plate('sky', env, (A, s) => D.sky(A, s, { disc: DISC }));
    const discPlate = (env) => plate('disc', env, (A, s) => D.moon(A, s, DISC), [640, 40, 690, 690]);
    // A fan of light round (0, 0): every ray is cut on one side and sprayed on the other.
    const fanPlate = (env, n = 15) => plate('fan' + n, env, (A, s, box) => { const c0 = D.rgb('#ffe9b8'), c1 = D.rgb('#d9962f'), c2 = D.rgb('#2d5f8c'); A.per(s, box, (x, y, o, ix, iy) => {
        const r = Math.hypot(x, y), a = (Math.atan2(y, x) / TAU + 1) * n, u = a - Math.floor(a), edge = clamp(u * r * TAU / n * A.k * 0.7); let d = (1 - smooth(0, 0.92, u)) ** 1.1 * (0.16 + 0.84 * Math.exp(-r / 380)) * smooth(950, 700, r);
        const T = 0.08 + 0.84 * A.dot(ix, iy, 40), h = clamp((d - T) * 6.25 + 0.5); d += (h - d) * 0.4 * (1 - d); const m = Math.exp(-r / 170), q = smooth(200, 800, r); for (let j = 0; j < 3; j++) o[j] = lerp(lerp(c1[j], c2[j], q), c0[j], m); return d * edge; }, 0); }, [-950, -950, 1900, 1900], n);
    const fan = (g, env, x, y, rot, a, k = 1, n = 15) => { if (a > 0.004) lit(g, () => { g.translate(x, y); g.rotate(rot); g.scale(k, k); show(g, fanPlate(env, n)); }, 'screen', a); };

    // ---- the boxes ------------------------------------------------------------------------------------
    // Four bays seen from the front: (0, 0) is the ground in the middle; bay n is 190 wide, 262 high.
    const BAY = (n) => -535 + 62 + (n - 1) * 252 + 95;
    function enamel(A, s, x, y, r, n) {   // the round number plate
        const g = s.g, ring = g.createLinearGradient(x - r, y - r, x + r, y + r); ring.addColorStop(0, '#fffaf0'); ring.addColorStop(0.35, '#7fa0b8'); ring.addColorStop(0.5, '#0b1024'); ring.addColorStop(0.62, '#c58a3c'); ring.addColorStop(1, '#f8dc9a');
        g.fillStyle = '#060a18'; g.beginPath(); g.arc(x, y + 2, r * 1.24, 0, 7); g.fill(); g.fillStyle = ring; g.beginPath(); g.arc(x, y, r * 1.17, 0, 7); g.fill(); g.fillStyle = JK[n]; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
        const cut = (q) => q.arc(x, y, r, 0, 7), box = [x - r * 1.3, y - r * 1.3, r * 2.6, r * 2.6]; A.spray(s, A.pool(x + r * 0.3, y - r * 0.5, r * 1.1, { a0: 0.55 }), { color: '#fff2d2', cut, box, grain: 0.4 }); A.spray(s, A.fade(0, y + r, 0, y - r * 0.1, 0.7, 0), { color: '#0a0f26', cut, box, grain: 0.4 });
        g.save(); g.translate(x, y); g.scale(r / 27, r / 27); g.fillStyle = n === 3 ? '#121a34' : IVORY; D.numeral(g, n); g.restore();
    }
    // ---- the straight, as a place (rig/stage.js) ---------------------------------------------------------
    // One of the public on a tier, (0, 0) = the middle of the chest where the row in front hides it; 1 = a unit of the dogs (0.41 cm).
    function punter(g, R, x, y) {
        const coat = ['#16224a', '#4a1220', '#4b2f22', '#0c1226', '#2d4468', '#2a1c34', '#5a4630'][(R() * 7) | 0], w = 50 + 9 * R(), lean = (R() - 0.5) * 10, turn = R() < 0.62 ? 1 : R() < 0.6 ? -1 : 0, hat = (R() * 5) | 0, skin = R() < 0.8 ? ['#ffe0a8', '#c98a4c', '#5c3222'] : ['#d79a5c', '#8a5230', '#3a1e1a'], arm = R(), felt = ['#2b1a24', '#c9a36a', '#10183a', '#6d2a22', '#e2cfa4'][(R() * 5) | 0], lady = R() < 0.3;
        const grad = (x0, y0, x1, y1, ...c) => { const G = g.createLinearGradient(x0, y0, x1, y1); c.forEach((q, i) => G.addColorStop(i / (c.length - 1), q)); return G; }, sh = (pts, f) => { g.fillStyle = f; g.beginPath(); Galga.closed(g, pts); g.fill(); };
        g.save(); g.translate(x, y); const hx = lean, hy = -92 - 6 * R();
        if (arm < 0.17) { const s = R() < 0.5 ? 1 : -1, ax = s * (w * 0.8 + 10 * R()), ay = -150 - 50 * R(); sh([[s * w * 0.62, -40], [ax - 9, ay + 34], [ax - 8, ay], [ax + 8, ay], [ax + 11, ay + 34], [s * w, -22]], grad(ax - 12, 0, ax + 12, 0, '#080c1e', coat, mix(coat, '#ffe2a6', 0.5))); sh([[ax - 8, ay + 3], [ax - 9, ay - 13], [ax, ay - 19], [ax + 9, ay - 13], [ax + 8, ay + 3]], grad(ax - 9, 0, ax + 9, 0, skin[2], skin[1], skin[0])); if (R() < 0.7) { g.save(); g.translate(ax + 3, ay - 20); g.rotate(-0.3 + R() * 0.6); g.fillStyle = '#fff4d4'; g.fillRect(-5, -17, 11, 19); g.fillStyle = '#c8161d'; g.fillRect(-5, -12, 11, 3); g.restore(); } }
        sh([[-w, 60], [-w * 0.98, -10], [-w * 0.7, -36], [-14, -50], [14, -50], [w * 0.7, -36], [w * 0.98, -10], [w, 60]], grad(-w, 0, w, -14, '#070a1a', coat, coat, mix(coat, '#ffd890', 0.55)));
        if (!lady) { g.fillStyle = '#f3e6c8'; g.beginPath(); poly([[-13, -50], [13, -50], [0, -8]])(g); g.fill(); g.fillStyle = R() < 0.5 ? '#8e1620' : '#16305c'; g.beginPath(); poly([[-4, -47], [4, -47], [5, -20], [0, -10], [-5, -20]])(g); g.fill(); g.fillStyle = mix(coat, '#000000', 0.35); for (const s of [-1, 1]) { g.beginPath(); poly([[s * 13, -51], [s * 27, -42], [s * 20, -26], [0, -4]])(g); g.fill(); } }
        else sh([[-30, -44], [-10, -58], [12, -58], [32, -44], [20, -30], [0, -26], [-20, -30]], grad(-30, 0, 30, 0, '#2a1a28', '#a8763c', '#ffeec4'));
        sh([[hx - 9, -44], [hx - 9, hy + 18], [hx + 9, hy + 18], [hx + 9, -44]], grad(hx - 9, 0, hx + 9, 0, skin[2], skin[2], skin[1]));
        const f = turn; sh([[hx - 19, hy], [hx - 17, hy - 22], [hx, hy - 31], [hx + 17, hy - 22], [hx + 19 + (f > 0 ? 1 : 0), hy - 2], ...(f > 0 ? [[hx + 26, hy + 5], [hx + 19, hy + 10]] : []), [hx + 14, hy + 22], [hx + 3, hy + 29], [hx - 11, hy + 24], ...(f < 0 ? [[hx - 19, hy + 10], [hx - 26, hy + 5]] : [])], grad(hx - 20, 0, hx + 20, 0, skin[2], skin[1], skin[0], skin[0]));
        g.fillStyle = 'rgba(40,16,28,.8)'; if (f >= 0) { g.beginPath(); poly([[hx + 3, hy - 5], [hx + 15, hy - 5], [hx + 13, hy + 1], [hx + 5, hy + 1]])(g); g.fill(); } if (f <= 0) { g.beginPath(); poly([[hx - 15, hy - 5], [hx - 4, hy - 5], [hx - 6, hy + 1], [hx - 13, hy + 1]])(g); g.fill(); } g.fillRect(hx + f * 9 - 6, hy + 13, 12, 2.6);
        if (hat === 4 || lady) { sh([[hx - 23, hy - 2], [hx - 23, hy - 26], [hx - 6, hy - 41], [hx + 14, hy - 38], [hx + 24, hy - 20], [hx + 25, hy - 6], [hx, hy - 13]], grad(hx - 24, 0, hx + 24, -6, '#0a0a1c', felt, mix(felt, '#fff0c8', 0.6))); g.fillStyle = '#e6ab41'; g.fillRect(hx - 21, hy - 21, 43, 4); if (lady && R() < 0.5) { g.strokeStyle = '#ffe9b8'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(hx + 18, hy - 20); g.quadraticCurveTo(hx + 34, hy - 52, hx + 16, hy - 70); g.stroke(); } }
        else { sh([[hx - 17, hy - 14], [hx - 16, hy - 42], [hx - 5, hy - 48], [hx + 1, hy - 44], [hx + 9, hy - 48], [hx + 17, hy - 40], [hx + 18, hy - 14]], grad(hx - 17, 0, hx + 18, 0, '#0a0a1c', felt, mix(felt, '#fff0c8', 0.55))); g.fillStyle = '#0b0c1e'; g.fillRect(hx - 17.5, hy - 23, 35, 8); sh([[hx - 34, hy - 12], [hx - 18, hy - 19], [hx + 18, hy - 19], [hx + 35, hy - 11], [hx + 16, hy - 7], [hx - 16, hy - 7]], grad(hx - 34, 0, hx + 34, 0, '#080818', felt, mix(felt, '#fff0c8', 0.75))); g.fillStyle = 'rgba(30,12,26,.55)'; g.fillRect(hx - 18, hy - 8, 37, 5); }
        if (arm > 0.88) { g.fillStyle = '#0b0c1e'; g.fillRect(hx + f * 6 - 14, hy - 8, 28, 13); for (const s of [-7, 7]) { const G = g.createRadialGradient(hx + f * 6 + s + 2, hy - 3, 0, hx + f * 6 + s, hy - 2, 7); G.addColorStop(0, '#ffffff'); G.addColorStop(0.5, '#e6ab41'); G.addColorStop(1, '#2a1830'); g.fillStyle = G; g.beginPath(); g.arc(hx + f * 6 + s, hy - 2, 6, 0, 7); g.fill(); } }
        g.restore();
    }
    // The stand seen square from the track: 3600 units long and it repeats; ground at y = 0, 1760 high.
    const SW = 3600, SH = 1760, standBox = [0, -SH, SW, SH];
    const standFace = (env) => once('standface', () => { const p = plate('standface', env, (A, s, box) => {
        const g = s.g, R = Motion.rng('standface'), band = (y0, y1, ...c) => { const G = g.createLinearGradient(0, -y0, 0, -y1); c.forEach((q, i) => G.addColorStop(i / (c.length - 1), q)); g.fillStyle = G; g.fillRect(0, -y1, SW, y1 - y0); }, spray = (fn, o) => A.spray(s, fn, { box, grain: 0.5, ...o });
        band(0, 1240, '#0a1230', '#0d1838', '#152450'); spray(A.fade(0, -1240, 0, -900, 0.9, 0), { color: '#8f5a24' });
        const ROWS = 8, P = (i) => 236 + i * 116;
        for (let i = ROWS - 1; i >= 0; i--) {
            const y = P(i); band(y - 96, y - 2, '#060a1a', '#0a1230'); for (let x = 20 + 50 * (i % 2); x < SW - 30; x += 92 + 22 * R()) if (R() < 0.94) punter(g, R, x, -y);
            band(y - 100, y - 74, '#0a1230', '#1c3056'); g.fillStyle = '#e6ab41'; g.fillRect(0, -y + 72, SW, 3.4); g.fillStyle = '#7d5426'; g.fillRect(0, -y + 79, SW, 2); spray(A.fade(0, -y + 100, 0, -y - 30, 0.62 * (1 - i / 14), 0), { color: '#0b1230' });
        }
        spray(A.fade(0, -230, 0, -760, 0.55, 0), { color: '#0a1430' });
        // columns, one every 600, fluted, with a lamp
        for (let x = 300; x < SW; x += 600) { const G = g.createLinearGradient(x - 34, 0, x + 34, 0); [[0, '#050814'], [0.3, '#152a58'], [0.42, '#0c1836'], [0.56, '#3f6d95'], [0.66, '#152a58'], [0.8, '#a9c3cc'], [0.88, '#fff2d2'], [1, '#6b4420']].forEach(([u, c]) => G.addColorStop(u, c)); g.fillStyle = G; g.fillRect(x - 34, -1250, 68, 1050); for (const [w, h, y, c] of [[104, 18, 1250, '#e6ab41'], [88, 14, 1232, '#8a5a2c'], [96, 16, 214, '#e6ab41']]) { g.fillStyle = c; g.fillRect(x - w / 2, -y, w, h); } spray(A.pool(x + 6, -1130, 210, { a0: 0.8, p: 1.4 }), { color: '#ffd48a', grain: 0.35, box: [x - 220, -1350, 440, 440] }); g.fillStyle = '#fffaf0'; g.beginPath(); g.ellipse(x + 4, -1130, 19, 27, 0, 0, 7); g.fill(); }
        // the canopy: a long nose with three lines of light, setbacks above it with fins and flags
        band(1240, 1330, '#0c1838', '#2f5b86'); for (const [y, h, c] of [[1250, 9, '#fff0c4'], [1270, 6, '#e6ab41'], [1286, 5, '#b87a2c'], [1326, 5, '#fff2d2']]) { g.fillStyle = c; g.fillRect(0, -y - h, SW, h); }
        for (let x = 15; x < SW; x += 30) { const G = g.createRadialGradient(x, -1240, 0, x, -1240, 11); G.addColorStop(0, '#ffffff'); G.addColorStop(0.4, '#ffe6ad'); G.addColorStop(1, 'rgba(230,171,65,0)'); g.fillStyle = G; g.beginPath(); g.arc(x, -1240, 11, 0, 7); g.fill(); }
        for (let i = 0; i < 3; i++) { const x = 600 + i * 1200, step = [[520, 1330, 1440, '#101f45'], [390, 1440, 1540, '#0d1a3d'], [230, 1540, 1650, '#0a1430']]; for (const [w, a, b, c] of step) { g.fillStyle = c; g.fillRect(x - w, -b, w * 2, b - a); spray(A.fade(0, -b, 0, -b + 70, 0.8, 0), { color: '#4a78a0', box: [x - w, -b, w * 2, b - a] }); g.fillStyle = '#e6ab41'; g.fillRect(x - w, -b, w * 2, 5); g.fillStyle = '#7d5426'; g.fillRect(x - w, -b + 11, w * 2, 3); } for (let j = -3; j <= 3; j++) { const G = g.createLinearGradient(x + j * 46 - 9, 0, x + j * 46 + 9, 0); G.addColorStop(0, '#060a1a'); G.addColorStop(0.7, '#c58a3c'); G.addColorStop(1, '#fff2d2'); g.fillStyle = G; const h = 330 - Math.abs(j) * 48; g.fillRect(x + j * 46 - 9, -1330 - h, 18, h); } }
        for (let x = 60; x < SW; x += 300) { g.fillStyle = '#c9d3d6'; g.fillRect(x - 2, -1720, 4, 390); g.fillStyle = (x / 300 | 0) % 2 ? RED : IVORY; g.beginPath(); g.moveTo(x, -1715); g.bezierCurveTo(x - 50, -1735, x - 80, -1690, x - 132, -1700); g.lineTo(x - 126, -1660); g.bezierCurveTo(x - 80, -1652, x - 50, -1690, x, -1668); g.fill(); }
        // the wall of the track: panels with a sun, a brass rail, a kerb
        band(0, 200, '#0b1430', '#16264e'); for (let x = 0; x < SW; x += 300) { const X = x + 150; g.save(); g.beginPath(); g.rect(x + 12, -168, 276, 132); g.clip(); g.fillStyle = (x / 300) % 2 ? '#6d0f18' : '#12305c'; g.fillRect(x, -200, 300, 200); for (let j = 0; j < 13; j++) { const a = Math.PI + j * Math.PI / 12, c = j % 2 ? '#e6ab41' : (x / 300) % 2 ? '#c8161d' : '#2c69a0'; g.fillStyle = c; g.beginPath(); g.moveTo(X, -36); g.lineTo(X + Math.cos(a - 0.1) * 260, -36 + Math.sin(a - 0.1) * 260); g.lineTo(X + Math.cos(a + 0.1) * 260, -36 + Math.sin(a + 0.1) * 260); g.fill(); } for (const [r, c] of [[62, '#0b1430'], [54, '#e6ab41'], [44, '#fff0c4'], [30, '#c8161d']]) { g.fillStyle = c; g.beginPath(); g.arc(X, -36, r, Math.PI, 0); g.fill(); } g.restore(); spray(A.fade(0, -30, 0, -150, 0.6, 0), { color: '#0a1024', box: [x + 12, -168, 276, 132] }); spray(A.fade(x + 288, -168, x + 180, -100, 0.55, 0), { color: '#fff2d2', box: [x + 12, -168, 276, 132] }); g.strokeStyle = '#e6ab41'; g.lineWidth = 4; g.strokeRect(x + 12, -168, 276, 132); }
        for (const [y, h, c] of [[176, 26, '#0a0f26'], [180, 7, '#7d5426'], [186, 8, '#e6ab41'], [193, 4, '#fffaf0'], [0, 24, '#4a2f2a'], [20, 5, '#d8b078']]) { g.fillStyle = c; g.fillRect(0, -y - h, SW, h); }
    }, standBox); return Stage.mips({ c: p.c, u: SW / p.c.width, len: SW, top: SH }); });

    // ---- the boxes, a building: a room behind each gate, a front with a step and a crown ------------------------
    const FRONT = [-640, -520, 1280, 524], DEEP = 470;
    const frontPlate = (env) => plate('front', env, (A, s, box) => {
        const g = s.g, spray = (fn, o) => A.spray(s, fn, { box, grain: 0.5, ...o }), solid = (p, c) => { g.fillStyle = c; g.beginPath(); p(g); g.fill(); };
        // the crown: a stepped back with rays, and a round-shouldered body before it
        const crown = poly([[-330, -372], [-330, -410], [-262, -410], [-262, -442], [-186, -442], [-186, -474], [-96, -474], [-96, -500], [96, -500], [96, -474], [186, -474], [186, -442], [262, -442], [262, -410], [330, -410], [330, -372]]); solid(crown, '#0a1430');
        g.save(); g.beginPath(); crown(g); g.clip(); for (let j = 0; j <= 22; j++) { const a = Math.PI + j * Math.PI / 22, G = g.createRadialGradient(0, -372, 60, 0, -372, 330); G.addColorStop(0, '#ffe2a0'); G.addColorStop(0.5, '#c58a3c'); G.addColorStop(1, '#4a2a18'); g.fillStyle = j % 2 ? G : '#12244c'; g.beginPath(); g.moveTo(0, -372); g.lineTo(Math.cos(a - 0.072) * 420, -372 + Math.sin(a - 0.072) * 420); g.lineTo(Math.cos(a + 0.072) * 420, -372 + Math.sin(a + 0.072) * 420); g.fill(); } for (const [r, c] of [[66, '#0b1024'], [60, '#fff0c4'], [52, RED], [30, '#fff0c4'], [22, '#0b1024']]) { g.fillStyle = c; g.beginPath(); g.arc(0, -372, r, Math.PI, 0); g.fill(); } g.restore();
        spray(A.edge(crown, 26, [0.5, -1], 0.9), { color: '#fff2d2', cut: crown }); g.strokeStyle = '#e6ab41'; g.lineWidth = 3.4; g.beginPath(); crown(g); g.stroke();
        const body = (q) => { q.moveTo(-620, 0); q.lineTo(-620, -300); q.quadraticCurveTo(-620, -374, -546, -374); q.lineTo(546, -374); q.quadraticCurveTo(620, -374, 620, -300); q.lineTo(620, 0); q.closePath(); }; solid(body, '#0c1836');
        spray(A.edge(body, 70, [0.3, -1], 0.9), { color: '#4a7ca6', cut: body }); spray(A.fade(0, 0, 0, -210, 0.85, 0), { color: '#8a5a2c', cut: body, grain: 0.6 }); spray(A.fade(620, 0, 520, 0, 0.7, 0), { color: '#ffe0a0', cut: body, grain: 0.5 }); spray(A.fade(-620, 0, -500, 0, 0.8, 0), { color: '#050812', cut: body });
        // speed lines in brass that go round the corners
        for (const [y, h, c, l] of [[-262, 5, '#ffe2a0', '#6b4420'], [-273, 3.4, '#c78a37', '#4a2a18'], [-281, 2.4, '#7d5426', '#2a1830'], [-352, 4, '#e6ab41', '#5b3a1c'], [-360, 2, '#8a5a2c', '#2a1830']]) { g.fillStyle = l; g.fillRect(-616, y - 6 + h, 1232, 2.4); g.fillStyle = c; g.fillRect(-616, y - 6, 1232, h); }
        for (let n = 1; n <= 4; n++) { const x = BAY(n); g.save(); g.globalCompositeOperation = 'destination-out'; g.fillRect(x - 95, -258, 190, 262); g.restore(); enamel(A, s, x, -316, 33, n);
            for (const m of [-1, 1]) for (let j = 0; j < 3; j++) { const X = x + m * (52 + j * 15), G = g.createLinearGradient(X - 4, 0, X + 4, 0); G.addColorStop(0, '#0a1024'); G.addColorStop(0.6, '#e6ab41'); G.addColorStop(1, '#fff6dc'); g.fillStyle = G; g.fillRect(X - 3.4, -342 + j * 9, 6.8, 52 - j * 18); }   // fins at both sides of the number
        }
        for (let i = 0; i < 5; i++) { const x = -504 + i * 252; for (const [dx, r] of [[-20, 7], [0, 11], [20, 7]]) D.tube(A, s, [[x + dx, 2, r], [x + dx, -258, r]]); g.fillStyle = '#0a0f26'; g.fillRect(x - 33, -16, 66, 18); g.fillStyle = '#e6ab41'; g.fillRect(x - 33, -18, 66, 3.4); g.fillRect(x - 33, -258, 66, 5); for (const [u, v] of [[-26, -8], [26, -8]]) { g.fillStyle = '#fff2d2'; g.beginPath(); g.arc(x + u, v, 2.4, 0, 7); g.fill(); } }
        for (const m of [-1, 1]) { g.fillStyle = '#e6ab41'; g.beginPath(); g.arc(m * 575, -316, 19, 0, 7); g.fill(); const G = g.createRadialGradient(m * 575 + 4, -320, 0, m * 575, -316, 15); G.addColorStop(0, '#ffffff'); G.addColorStop(0.5, '#ffe6ad'); G.addColorStop(1, '#c78a37'); g.fillStyle = G; g.beginPath(); g.arc(m * 575, -316, 14.5, 0, 7); g.fill(); }
        // rivets along the lintel
        for (let x = -590; x <= 590; x += 24) { g.fillStyle = '#050814'; g.beginPath(); g.arc(x, -287.6, 2.5, 0, 7); g.fill(); g.fillStyle = '#ffe2a0'; g.beginPath(); g.arc(x + 0.6, -288.4, 1.3, 0, 7); g.fill(); }
    }, FRONT);
    // a room: floor, walls, ceiling and the planks of the back door, in the lens of the set; blaze: how lit it is
    function room(g, cam, n, blaze, dim) {
        const X = BAY(n), P = (x, y, s) => { const q = Stage.at(cam, x, y, s); return [q[0], q[1]]; }, q = (a, c) => { g.fillStyle = c; g.beginPath(); poly(a.map((v) => P(...v)))(g); g.fill(); }, W = 95, H = 258, L = (a, b) => mix(a, b, clamp(0.12 + blaze * 0.88)), B = -DEEP;
        const wallG = (x0, x1, c0, c1) => { const a = P(x0, 0, 0), b = P(x1, 0, B), G = g.createLinearGradient(a[0], 0, b[0] + (Math.abs(b[0] - a[0]) < 1 ? 1 : 0), 0); G.addColorStop(0, c0); G.addColorStop(1, c1); return G; };
        q([[X - W, 0, B], [X + W, 0, B], [X + W, H, B], [X - W, H, B]], L('#120c1e', '#ffe2a0')); for (let i = 0; i < 6; i++) q([[X - W + i * 32, 0, B], [X - W + i * 32 + 2.4, 0, B], [X - W + i * 32 + 2.4, H, B], [X - W + i * 32, H, B]], L('#05060f', '#8a4f1e')); for (const y of [60, 200]) q([[X - W, y, B], [X + W, y, B], [X + W, y + 16, B], [X - W, y + 16, B]], L('#0a0814', '#a8662c'));
        g.fillStyle = wallG(X - W, X - W, L('#070914', '#6b3a1c'), L('#1c1220', '#ffd07a')); for (const m of [-1, 1]) { g.fillStyle = wallG(X + m * W, X + m * W, L('#070914', '#7a4420'), L('#1c1220', '#ffcf7c')); g.beginPath(); poly([P(X + m * W, 0, 0), P(X + m * W, 0, B), P(X + m * W, H, B), P(X + m * W, H, 0)])(g); g.fill(); for (let y = 32; y < H; y += 32) q([[X + m * W, y, 0], [X + m * W, y, B], [X + m * W, y + 2, B], [X + m * W, y + 2, 0]], L('#030408', '#5a2c14')); for (let i = 1; i < 4; i++) q([[X + m * W, 0, B * i / 4], [X + m * W, 0, B * i / 4 - 7], [X + m * W, H, B * i / 4 - 7], [X + m * W, H, B * i / 4]], L('#05060f', '#5a2c14')); }
        q([[X - W, H, 0], [X + W, H, 0], [X + W, H, B], [X - W, H, B]], L('#04050c', '#5a2c14')); q([[X - W, 0, 0], [X + W, 0, 0], [X + W, 0, B], [X - W, 0, B]], L('#1a1218', '#c98a44'));
        const R = Motion.rng('straw' + n); g.lineCap = 'round'; for (let i = 0; i < 70; i++) { const x = X + (R() - 0.5) * 180, s = -R() * DEEP * 0.9, a = R() * 6.3, l = 8 + 14 * R(), p = P(x, 2, s), e = P(x + Math.cos(a) * l, 2 + 5 * R(), Math.min(0, s + Math.sin(a) * l)); g.strokeStyle = L(['#2a1c1c', '#33241c'][i % 2], ['#ffe6a8', '#8a5a26'][i % 2]); g.lineWidth = Math.max(0.6, 1.6 * cam.f / (cam.s - s)); g.beginPath(); g.moveTo(...p); g.lineTo(...e); g.stroke(); }
        if (dim > 0.01) lit(g, () => { const p = P(X, 190, B * 0.75), r = 170 * cam.f / (cam.s - B * 0.75), G = g.createRadialGradient(p[0], p[1], 0, p[0], p[1], r); G.addColorStop(0, `rgba(255,240,200,${0.9 * dim})`); G.addColorStop(0.3, `rgba(255,200,110,${0.5 * dim})`); G.addColorStop(1, 'rgba(255,170,70,0)'); g.fillStyle = G; g.fillRect(p[0] - r, p[1] - r, 2 * r, 2 * r); }, 'screen');
    }
    // a gate of bars hung from the lintel; up: 0 shut … 1 thrown up and out
    function gate(g, cam, n, up) {
        const X = BAY(n), a = up * 1.5, P = (x, d) => Stage.at(cam, x, 256 - d * Math.cos(a), 6 + d * Math.sin(a)), bar = (A, B, w) => { const p = P(...A), q = P(...B); if (p[3] < 40 || q[3] < 40) return; const nx = q[1] - p[1], ny = p[0] - q[0], l = Math.hypot(nx, ny) || 1, W = (k, z) => [nx / l * k * z, ny / l * k * z]; const quad = (r, o, c) => { const u = W(p[2] * w, r + o), v = W(q[2] * w, r + o), u2 = W(p[2] * w, -r + o), v2 = W(q[2] * w, -r + o); g.fillStyle = c; g.beginPath(); g.moveTo(p[0] + u[0], p[1] + u[1]); g.lineTo(q[0] + v[0], q[1] + v[1]); g.lineTo(q[0] + v2[0], q[1] + v2[1]); g.lineTo(p[0] + u2[0], p[1] + u2[1]); g.fill(); }; quad(1, 0, '#070b18'); quad(0.72, 0.08, '#32496a'); quad(0.36, -0.22, '#c9d6da'); quad(0.14, -0.3, '#ffffff'); };
        for (let i = 0; i < 7; i++) bar([X - 84 + i * 28, 2], [X - 84 + i * 28, 252], 3.4); for (const d of [4, 92, 172, 250]) bar([X - 92, d], [X + 92, d], d === 4 || d === 250 ? 6 : 4.4);
    }
    // the inside rail: a tube on brass posts, with the wire the hare runs on
    function insideRail(g, cam, X, S0, y = 88) {
        const col = (Z) => clamp(1 - Z / 9000); for (let i = 46; i >= 0; i--) { const s = Math.floor((cam.s - 60) / 210) * 210 - i * 210, a = Stage.at(cam, X, 0, s), b = Stage.at(cam, X, y, s); if (a[3] < 60) continue; const w = a[2] * 5; for (const [r, o, c] of [[1, 0, '#070b18'], [0.7, 0.1, '#5b3a1c'], [0.4, 0.2, '#e6ab41'], [0.15, 0.32, '#fff6dc']]) { g.globalAlpha = col(a[3]); g.fillStyle = c; g.fillRect(a[0] + (o - r) * w, b[1], 2 * r * w, a[1] - b[1]); } }
        g.globalAlpha = 1; const near = Stage.at(cam, X, y, cam.s - 60), far = Stage.at(cam, X, y, cam.s - 9000); for (const [r, o, c] of [[7, 0, '#070b18'], [5.4, 0.8, '#7fa0b8'], [3.4, 1.8, '#dfe8ea'], [1.2, 3, '#ffffff']]) { g.fillStyle = c; g.beginPath(); g.moveTo(near[0], near[1] - (o + r) * near[2]); g.lineTo(far[0], far[1] - (o + r) * far[2]); g.lineTo(far[0], far[1] + (r - o) * far[2]); g.lineTo(near[0], near[1] + (r - o) * near[2]); g.fill(); } void S0;
    }

    // ---- four dogs of the race on the body of rig/ --------------------------------------------------------------
    const COAT = { 2: 'black', 3: 'brindle', 4: 'blue' }, LIT = [0.36, -0.5, 0.79];
    // → { b, c, put(g), near(z) }: she as the lens sees her
    function racer(env, cam, n, P, place, o = {}) {
        const Z = place.Z, k = cam.f / Math.max(40, Z), lens = Rig.lens(cam, place), b = Rig.shoot(P, lens, { res: env.k * (o.res ?? 1), clip: [-60, -60, 1660, 960], jacket: 1, number: n, numeral: D.numeral, cap: !COAT[n], fine: k > 1.4 ? 1 : 2 }); if (!b) return null;
        const r = D.dog(Cast.air, b, b.s, { light: LIT }); D.face(Cast.air, r, { light: LIT, muzzle: true, level: 0 }); if (COAT[n]) Rig.coat(b, r.c, COAT[n]); if (JK[n] !== RED) Rig.dye(b, r.c, JK[n]);
        const cut = (z) => { const c = document.createElement('canvas'); c.width = b.w; c.height = b.h; const q = c.getContext('2d'); q.drawImage(r.c, 0, 0); const im = q.getImageData(0, 0, b.w, b.h); for (let i = 0; i < b.w * b.h; i++) if (b.A[i] ? b.DEP[i] > z : 0) im.data[i * 4 + 3] = 0; q.putImageData(im, 0, 0); return c; };
        return { b, c: r.c, put: (g) => b.put(g, r.c), near: (g, z) => b.put(g, cut(z)) };
    }

    // B01: the gates fly up; the lens runs backwards before the four. B34, the same picture lost: she comes last.
    // back → front: sky · disc · fan · the far stand · side stands · sand · rail · rooms · dogs still inside · the front · gates ·
    // by depth: each dog's shadow, dust, dog, its sand · grains at the lens · paper
    const runOf = (key, fn) => once("run" + key, fn);
    function burstOut(g, env, sh, o) {
        const b = beatOf(sh), sec = (q) => q * 60 / 154, run = runOf(sh.id, () => ({ lens: Run.race(o.lens, { s0: 1290, rate: () => 0, to: 6 }), dogs: o.dogs.map((d) => ({ ...d, r: Run.race([[0, 0], [d.go, 0], [d.go + 0.42, 760 * d.v], [d.go + 1.5, 1040 * d.v], [6, 1060 * d.v]], { s0: -165, u0: d.u0 ?? 0.605, to: 6 }) })) }));
        const cs = run.lens.s(b), cv = run.lens.v(b), kick = hit(b, o.open, 2.4), cam = { f: 1250, cx: 800, horizon: lerp(405, 372, smooth(0.2, 3, b)), h: lerp(122, 98, smooth(0.2, 2.6, b)) + (o.rise ?? 62) * smooth(2.3, 3.9, b), s: cs, X: (o.camX ?? 0) * smooth(0.4, 3, b) }, box = [-130, -130, 1860, 1160], res = env.k, smear = Math.max(4, Math.abs(cv) * 0.045), blaze = 1 - smooth(o.open + 0.15, o.open + 1.7, b), up = 1 - (1 - clamp((b - o.open) / 0.42)) ** 2.2, end = -(o.back ?? 2600);
        const world = once('b1-world' + env.k, () => { const c = document.createElement('canvas'); c.width = Math.ceil(box[2] * res); c.height = Math.ceil(box[3] * res); return c; }), w = world.getContext('2d'); w.setTransform(res, 0, 0, res, -box[0] * res, -box[1] * res); w.globalAlpha = 1; w.globalCompositeOperation = 'source-over'; w.imageSmoothingQuality = 'high';
        w.save(); w.translate(800, 450); w.scale(1.18, 1.18); w.translate(-800, -450); show(w, skyPlate(env), 800 - DISC.x, cam.horizon - 60 - DISC.y); w.restore();
        w.save(); w.translate(800, cam.horizon - 70); w.scale(0.86, 0.86); show(w, discPlate(env), -DISC.x, -DISC.y); w.restore(); fan(w, env, 800, cam.horizon - 60, b * 0.06, o.light * (0.42 + 0.5 * kick), 1.25, 15);
        const T = standFace(env), far = Stage.at(cam, 0, 0, end); { const k = far[2], h = T.top * k; for (let i = -2; i < 2; i++) w.drawImage(T.mips[2], 800 + (i * SW + 300) * k, far[1] - h, SW * k + 0.5, h); lit(w, () => { const G = w.createLinearGradient(0, far[1] - h, 0, far[1]); G.addColorStop(0, 'rgba(18,36,76,.55)'); G.addColorStop(1, 'rgba(236,160,80,.35)'); w.fillStyle = G; w.fillRect(-140, far[1] - h * 0.86, 1900, h * 0.86); }, 'source-over', 0.8); }
        const bell = (x, w) => Math.exp(-((x / w) ** 2)), lamp = (X, s) => 0.62 + 0.5 * bell(((((s + 700) % 1700) + 1700) % 1700) - 850, 420) * bell(X - 120, 700) + blaze * o.light * Math.exp(-Math.max(0, s) / 260) * smooth(-10, 30, s) * [1, 2, 3, 4].reduce((a, n) => a + bell(X - BAY(n) * (1 + s / 900), 105), 0) - 0.25 * smooth(500, 1200, Math.abs(X));
        Stage.ground(cam, { box, res, smear, light: lamp, contrast: 1.05 }).put(w);
        for (const m of [-1, 1]) Stage.wall(w, cam, m * 1180, T, { canvas: world, box, res, smear: smear * 5.5, from: m * 700, far: cam.s - end });
        { // the stands go back into the night, darkest at the edges of the picture, so that the four are the light
            const G = w.createLinearGradient(-130, 0, 1730, 0); [[0, 0.6], [0.2, 0.42], [0.36, 0.14], [0.5, 0], [0.64, 0.14], [0.8, 0.42], [1, 0.6]].forEach(([u, a]) => G.addColorStop(u, `rgba(8,16,44,${a})`)); w.fillStyle = G; w.fillRect(-130, -130, 1860, cam.horizon + 130 + 40); }
        insideRail(w, cam, -880); insideRail(w, cam, 900);
        // the dogs of this frame
        const L = run.dogs.map((d) => { const s = d.r.s(b), X = lerp(BAY(d.n), d.X, smooth(60, 1900, s)) + (d.dx ?? 0) * smooth(1500, 3600, s), e = 0.02, dX = (lerp(BAY(d.n), d.X, smooth(60, 1900, d.r.s(b + e))) - lerp(BAY(d.n), d.X, smooth(60, 1900, d.r.s(b - e)))), dS = d.r.s(b + e) - d.r.s(b - e), turn = Math.PI / 2 - (dS > 1 ? Math.atan2(dX, dS) : 0); return { d, s, X, Z: cs - s, turn, P: d.r.pose(b, { ...(s < -100 ? { jaw: 0.1 } : {}) }) }; }).sort((p, q) => q.Z - p.Z);
        const at = (X, y, s) => Stage.at(cam, X, y, s), F = at(0, 0, 0);
        g.save(); Motion.cam(g, env, 800, 450, 1.05 + (o.punch ?? 0.1) * (1 - out(0.05, 1.2, b)), o.tilt + 0.01 * Math.sin(b * 2)); g.translate(8 * kick * Math.sin(b * 41), 11 * kick * Math.cos(b * 37));
        g.drawImage(world, box[0], box[1], box[2], box[3]);
        for (let n = 1; n <= 4; n++) room(g, cam, n, blaze * o.light, (0.25 + 0.75 * kick) * Math.max(blaze, 0.1) * o.light);
        for (const q of L) { if (q.Z < 95) continue; q.pic = racer(env, cam, q.d.n, q.P, { X: q.X, Z: q.Z, turn: q.turn }); if (q.pic && q.s < 170) { Rig.shadow(q.P, cam, { X: q.X, Z: q.Z, turn: q.turn }, [0.1, -0.5]).put(g, 0.5 * blaze); q.pic.put(g); } }
        g.save(); g.translate(F[0], F[1]); g.scale(F[2], F[2]); show(g, frontPlate(env)); g.restore();
        for (let n = 1; n <= 4; n++) gate(g, cam, n, up);
        const dust = []; for (const q of L) for (const f of q.d.r.falls) { const age = sec(b - f.b); if (age <= 0 || age > 0.75) continue; dust.push({ Z: cs - (f.s - 40 - 260 * age), f: { key: 'b01' + q.d.n + f.key, X: q.X + f.z, s: f.s }, age, hind: f.leg[0] === 'h', n: q.d.n }); }
        const things = [...L.filter((q) => q.pic).map((q) => ({ Z: q.Z, q })), ...dust].sort((p, q) => q.Z - p.Z);
        for (const q of L) if (q.pic) Rig.shadow(q.P, cam, { X: q.X, Z: q.Z, turn: q.turn }, [-0.55, 0.3], { clip: [-60, cam.horizon, 1660, 960] }).put(g, 0.72 * smooth(-40, 160, q.s));
        for (const e of things) {
            if (e.q) { if (e.q.s < 170) e.q.pic.near(g, cs); else e.q.pic.put(g); continue; }
            const p = at(e.f.X, 14 + 60 * e.age, e.f.s - 300 * e.age); if (p[3] > 70) puff(g, env, e.f.key.length + e.n, p[0], p[1], p[2] * (90 + 420 * e.age) * (e.hind ? 1.25 : 0.8), clamp(0.62 * (1 - e.age / 0.75) * (1.4 - p[2] * 0.12)), e.age);
            Stage.spray(g, cam, e.f, e.age, { n: e.hind ? 420 : 200, v: e.hind ? 1150 : 700, cv: cv / sec(1) });
        }
        g.restore(); return { up, kick };
    }
    Film.add('B01', (g, s, sh, env) => {
        const b = beatOf(sh); burstOut(g, env, sh, { open: 0.05, tilt: -0.05, light: 1, camX: -20, lens: [[0, -40], [0.3, 0], [1.3, 700], [2.3, 1000], [6, 1010]], dogs: [{ n: 1, X: -30, go: 0.2, v: 1.17, u0: 0.605 }, { n: 2, X: -270, go: 0.34, v: 1.04, u0: 0.62 }, { n: 3, X: 225, go: 0.3, v: 1.08, u0: 0.6 }, { n: 4, X: 470, go: 0.42, v: 1.0, u0: 0.61 }] });
        flash(g, 0.4 * hit(b, 0.05, 7)); paper(g, env);
    });
    Film.add('B34', (g, s, sh, env) => {
        const b = beatOf(sh); burstOut(g, env, sh, { open: 0.1, tilt: 0.05, punch: 0.1, light: 0.5, camX: 30, lens: [[0, -40], [0.3, 0], [1.3, 700], [2.3, 1000], [6, 1010]], dogs: [{ n: 4, X: 210, go: 0.2, v: 1.17 }, { n: 3, X: -190, go: 0.3, v: 1.12 }, { n: 2, X: 120, go: 0.4, v: 1.05 }, { n: 1, X: -330, go: 0.95, v: 0.96 }] });
        flash(g, 0.5 * hit(b, 0, 8)); g.save(); g.globalCompositeOperation = 'saturation'; g.globalAlpha = 0.35; g.fillStyle = '#808080'; g.fillRect(0, 0, 1600, 900); g.restore(); paper(g, env);
    });

    // ==== the race in the real place ============================================================================
    const W = World, BT = 154 / 60, STEP = 1180, VEL = Stadium.PACE * BT, DYE = { 2: '#1f5fae', 3: '#efe6d2', 4: '#1f8a5c' }, SHUT = 1 / 48;   // a beat's worth, units a stride, m/s, the rivals' jackets, how long the shutter is open
    const JACKET = { 1: '#c8202c', ...DYE }, P3 = Stadium.P, R3 = (n, s = 0) => fract(Math.sin(n * 127.1 + s * 311.7 + 74.7) * 43758.5453);
    const aim = (az, el) => { const a = az * Math.PI / 180, e = el * Math.PI / 180; return [Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)]; };
    // a lens that shakes with the blows of the ground: metres, the faster the nearer
    const rumble = (t, k = 1) => [0.006 * k * Math.sin(t * 61) + 0.004 * k * Math.sin(t * 97 + 1), 0.008 * k * Math.sin(t * 73 + 2) + 0.004 * k * Math.sin(t * 113)];
    // dog n of a race: where, at which moment of her stride; the pose is Run.pose's unless one is given
    const runner = (n, s, lane, u, o = {}) => ({ n, s, lane, u, p: Stadium.track(s, lane), P: Run.pose(u, o.stride ?? STEP, o.pose), ...o });
    const bodyOf = (d) => W.body(d.P, d.p), dress = (n) => ({ style: 'deco', jacket: 1, number: n, coat: COAT[n], cap: !COAT[n], dye: DYE[n] });
    // The hare at s, u leaps done. → { things, H (its layer), at, spots }. dogs: what its flank mirrors
    function lure(env, cam, S, h, o = {}) {
        const pl = h.p ?? Stadium.track(h.s, Stadium.HARE), on = Props.onRail(pl), H0 = { run: h.u ?? 0, roll: h.s, bend: h.bend, snap: h.snap, high: h.high, reach: h.reach, lod: h.lod, only: h.only, rock: h.rock }, things = W.put(Props.hare(H0), on), c = Math.cos(pl.turn), s = Math.sin(pl.turn), sky = o.sky ?? {};
        const H = W.shoot(things, cam, { style: 'deco', res: env.k, lamps: S.lamps, sky: S.sky, ...(h.fine ? { fine: h.fine } : {}), mats: Props.mats('deco', cam, { hot: h.hot, world: { run: [c, s], disc: { dir: aim(sky.az ?? 24, sky.el ?? 11), r: 0.25 }, tall: h.tall, ...(o.dogs?.length ? { dogs: Props.shapes(o.dogs.map((d) => ({ P: d.P, place: d.p, coat: COAT[d.n], jacket: JACKET[d.n] })), h.near ?? 2) } : {}) } }) });
        const T = W.tf(on), SP = Props.hareSpots(H0), at = (p) => W.app(T, p); return { things, H, p: pl, at, spots: SP, far: cam.at(pl.x, pl.y + 0.8, pl.z)[2] };
    }
    // One layer set into another by depth, so that the shutter and the shadows take them as one place
    function join(L, H) {
        if (!H) return L; const A = L.c.getContext('2d', { willReadFrequently: true }), im = A.getImageData(0, 0, L.w, L.h), O = im.data, Q = H.c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, H.w, H.h).data, dx = Math.round((H.box[0] - L.box[0]) * L.res), dy = Math.round((H.box[1] - L.box[1]) * L.res);
        for (let y = Math.max(0, -dy); y < H.h && y + dy < L.h; y++) for (let x = Math.max(0, -dx); x < H.w && x + dx < L.w; x++) { const i = y * H.w + x, a = Q[i * 4 + 3] / 255; if (!a) continue; const j = (y + dy) * L.w + x + dx, e = j * 4; if (O[e + 3] > 8 && L.D[j] < H.D[i]) continue; const b = O[e + 3] / 255 * (1 - a), n = a + b; for (let k = 0; k < 3; k++) O[e + k] = (Q[i * 4 + k] * a + O[e + k] * b) / n; O[e + 3] = n * 255; if (a > 0.5) L.D[j] = H.D[i]; L.A[j] = Math.max(L.A[j], H.A[i]); }
        A.putImageData(im, 0, 0); return L;
    }
    // What stands under the roof goes down into the dark: between the heights y1 and y0 (metres) a layer turns to colour c
    function dusk(H, cam, y0, y1, c, k = 1) {
        if (!H) return H; const A = H.c.getContext('2d', { willReadFrequently: true }), im = A.getImageData(0, 0, H.w, H.h), O = im.data, R = cam.R; for (let y = 0, i = 0; y < H.h; y++) for (let x = 0; x < H.w; x++, i++) { if (!O[i * 4 + 3]) continue; const z = H.D[i], a = (H.box[0] + (x + 0.5) / H.res - cam.X) / cam.f * z, b = -(H.box[1] + (y + 0.5) / H.res - cam.Y) / cam.f * z, h = cam.E[1] + R[1] * a + R[4] * b - R[7] * z, v = k * smooth(y1, y0, h + 0.05 * (D.hash(x, y, 5) - 0.5)); if (v > 0) for (let q = 0; q < 3; q++) O[i * 4 + q] = lerp(O[i * 4 + q], c[q], v); }
        A.putImageData(im, 0, 0); return H;
    }
    // A frame: sky · the place (without its own clods: grains() throws ours, drawn with the shutter) · shadows · hare and dogs from the farthest to the nearest · light in the air · grain of the paper.
    //   o: { cam, later (the lens 1/48 s on: what goes by is drawn out), t, dogs, hare, sky, place: more for Stadium.place, hold: key of a lens that stands still,
    //        set: [(S, L) → a layer] what else belongs to the place, fine: 1 one look a pixel, extra: [{ far, put(g) }] things of the shot set in by their depth, shade 0 … 1, over(g, ctx) before the paper }
    function race(g, env, o) {
        const { cam, t } = o, dogs = o.dogs ?? [], S = Stadium.place({ cam, res: env.k, t, beats: Song.beats(t), pack: dogs[0]?.s, kick: [], ...o.place }); Stadium.sky(g, cam, t, o.sky);
        let L = o.hold ? Stadium.hold(o.hold, env, S) : Stadium.shoot(S, { fine: o.fine ?? 1 }); for (const f of o.set ?? []) L = join(L, f(S, L)); if (o.later) L = Stadium.rush(L, o.later, { most: o.most ?? 90, n: o.n ?? 13 }); L.put(g); const ctx = { S, L, cam, t };
        const hare = ctx.hare = o.hare ? lure(env, cam, S, o.hare, { dogs: o.hare.mirror === 0 ? [] : dogs, sky: o.sky }) : null; if (hare?.H) W.veil(hare.H, [L]);
        const casts = [...dogs.filter((d) => d.shade !== 0).flatMap(bodyOf), ...(hare && o.hare.shade !== 0 ? hare.things : []), ...(o.casts ?? [])]; if (casts.length) Stadium.shade(g, S, L, casts, o.shade ?? 0.86); o.under?.(g, ctx);
        const list = [...dogs.map((d) => ({ far: d.far ?? cam.at(...W.from(d.p, [205, 100, 0]))[2], put: (G) => { const q = { res: env.k, lamps: S.lamps, sky: S.sky, behind: [L], ...dress(d.n), ...d.paint }; if (d.after) { const h = W.hound(null, cam, d.p, d.P, q); if (h) d.after(G, h, ctx); } else W.hound(G, cam, d.p, d.P, q); } })), ...(hare?.H ? [{ far: hare.far, put: (G) => hare.H.put(G) }] : []), ...(o.extra?.(ctx) ?? [])].sort((a, b) => b.far - a.far);
        for (const q of list) q.put(g, ctx); Stadium.halos(g, S, [L, hare?.H]); o.over?.(g, ctx); paper(g, env); return ctx;
    }

    // The sand a foot tears out: every push of every leg throws a fan of grains back along the run and up; each flies its own arc and is drawn as long as the shutter saw it go by.
    // dogs: runners; o: { v: m/s they run, n: grains a push, later: the lens 1/48 s on, side: −1 only what is farther than she, 1 only nearer }
    const GRAIN = ['#6d4728', '#9c6f42', '#c1935c', '#dcb67e', '#efd3a0'];
    function grains(g, cam, d, t, o = {}) {
        const v = o.v ?? VEL, N = o.n ?? 150, B = o.later ?? cam, own = cam.at(d.p.x, d.p.y + 0.3, d.p.z)[2]; g.save(); g.lineCap = 'round';
        for (const leg of ['hl', 'hr', 'fl', 'fr']) { const [a, b, x0] = Run.STAND[leg], hind = leg[0] === 'h', side = leg[1] === 'r' ? 1 : -1, z = side * (hind ? 0.055 : 0.03); for (let k = Math.floor(d.u - b) - 1; k <= Math.floor(d.u - a); k++) {
            const land = (d.u - k - a) / BT; if (land < 0 || land > 0.7) continue; const s0 = d.s - land * v + (x0 - 205) * W.UNIT, long = (b - a) / BT;
            for (let i = 0; i < N * (hind ? 1 : 0.55); i++) { const h = (q) => R3(i + k * 131 + (hind ? 7 : 3) * 977 + side * 41, q + d.n * 13), q = land - long * (0.25 + 0.75 * h(1)); if (q < 0 || q > 0.55) continue; const big = h(2) ** 5, up = (0.5 + 3.3 * h(3) ** 1.3) * (1 - 0.35 * big), bk = 0.8 + 5.4 * h(4) ** 1.4, out = (h(5) - 0.5) * 1.5, fly = (e) => { const y = 0.012 + up * e - 4.9 * e * e; return y < 0 ? null : P3(s0 - bk * e, d.lane - z - out * e + 0.05 * (h(6) - 0.5), y); }, p = fly(q); if (!p) continue; const A = cam.at(...p); if (A[2] < 0.12 || A[0] < -60 || A[0] > 1660 || A[1] > 960) continue; if (o.side && Math.sign(own - A[2]) !== o.side) continue;
                const p2 = fly(q + SHUT) ?? p, C = B.at(...p2), r = Math.max(0.5, Math.min(13, (0.0008 + 0.0011 * h(12) + 0.0066 * big) * cam.f / A[2])), dx = C[0] - A[0], dy = C[1] - A[1], l = Math.hypot(dx, dy), c = Math.min(1, ((o.streak ?? 9) * (0.3 + h(8))) / (l || 1)), al = Math.min(1, (o.a ?? 0.95) * Math.min(1, r * 1.5)) * (1 - (q / 0.55) ** 3); g.globalAlpha = al;
                // a grain is a dot drawn out by the shutter; a clod is a lump: its own corners, lit from above, dark below, crumbs coming off it
                if (r < 1.5) { g.strokeStyle = GRAIN[Math.min(4, (h(7) * 5.2) | 0)]; g.lineWidth = r * 2; g.beginPath(); g.moveTo(A[0] - dx * c / 2, A[1] - dy * c / 2); g.lineTo(A[0] + dx * c / 2 + 0.01, A[1] + dy * c / 2); g.stroke(); continue; }
                const n = 7, w = h(9) * 7 + q * 9 * (h(10) - 0.5), sl = [dx / (l || 1), dy / (l || 1)], st = 1 + Math.min(1.1, l / (r * 9)), V = Array.from({ length: n }, (_, k) => { const e = w + k / n * TAU, z = r * (0.72 + 0.5 * R3(i + k * 7, 21 + d.n)); let x = Math.cos(e) * z, y = Math.sin(e) * z * 0.82; const m = x * sl[0] + y * sl[1]; x += sl[0] * m * (st - 1); y += sl[1] * m * (st - 1); return [A[0] + x, A[1] + y]; }), form = () => { g.beginPath(); V.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
                const G = g.createLinearGradient(A[0] - r * 0.3, A[1] - r, A[0] + r * 0.3, A[1] + r), t0 = h(7); G.addColorStop(0, t0 > 0.4 ? '#f1d29a' : '#c99a62'); G.addColorStop(0.42, t0 > 0.4 ? '#bd8a52' : '#8f6238'); G.addColorStop(1, '#3a2420'); g.fillStyle = G; form(); g.fill(); g.save(); form(); g.clip(); for (let k = 0; k < r * 1.6; k++) { g.globalAlpha = al * 0.5; g.fillStyle = R3(i + k, 31) > 0.5 ? '#fbe6b8' : '#4a2c20'; g.fillRect(A[0] + (R3(i + k, 32) - 0.5) * 2 * r * st, A[1] + (R3(i + k, 33) - 0.5) * 2 * r, 1.3, 1.3); } g.restore(); g.globalAlpha = al; g.fillStyle = '#c99a62'; if (r > 3) for (let k = 0; k < 4; k++) g.fillRect(A[0] - dx * 0.1 * k + (R3(i + k, 34) - 0.5) * r * 3.4, A[1] - dy * 0.1 * k + (R3(i + k, 35) - 0.5) * r * 3, 1.6, 1.6); }
        } }
        g.restore();
    }
    // The poster's echo of a rival: her drawing in the blue of the night, the jacket still in its colour, let go in droplets from the belly down. k: how much of an echo (0: a dog like any other)
    function echo(G, h, ctx, d, k = 1) {
        const { b, c } = h, q = c.getContext('2d', { willReadFrequently: true }), im = q.getImageData(0, 0, c.width, c.height), O = im.data, m = c.width / b.w, up = d.p.y, y0 = ctx.cam.at(d.p.x, up + 0.5, d.p.z)[1], y1 = ctx.cam.at(d.p.x, up + 0.02, d.p.z)[1];
        for (let y = 0, j = 0; y < c.height; y++) { const Y = b.Y + (b.by + (y + 0.5) / m / b.s) * b.K, e = clamp((Y - y0) / (y1 - y0)); for (let x = 0; x < c.width; x++, j += 4) { if (!O[j + 3]) continue; const i = Math.min(b.h - 1, y / m | 0) * b.w + Math.min(b.w - 1, x / m | 0), jk = b.JAC?.[i] ? 0.24 : 0.7, l = (0.3 * O[j] + 0.59 * O[j + 1] + 0.11 * O[j + 2]) / 255, f = jk * k, z = smooth(0.02, 0.6, l); O[j] = lerp(O[j], 40 + 200 * z, f); O[j + 1] = lerp(O[j + 1], 66 + 184 * z, f); O[j + 2] = lerp(O[j + 2], 124 + 124 * z, f); const a = 1 - (1.5 * e - 0.1) * k; if (a < 1 && a < D.hash(x, y, 7)) O[j + 3] = 0; } }
        q.putImageData(im, 0, 0); h.put(G);
    }

    // ---- B02 · the approved frame, alive -----------------------------------------------------------------------
    // Lens: 32 mm, on the sand inside the first bend, a little over her back, running with her; it leads her a little and she gains on it.
    //  0      she is in full run already, the hare 3.5 m ahead on its rail, the other three behind her as echoes of spray      0 … 1.54  the lens lets her come forward by 0.24 m      each beat  one stride; the sand flies when her hind feet push
    //  1.54   cut in mid-stride
    // Far to near: disc › terrace, hats on its edge › wall › 4, 3, 2 (spray, their feet dissolve) › the hare and its rail › grains behind her › she › grains before her
    const B02 = (s) => { const q = 60 + s * VEL, [a, b] = rumble(s), k = smooth(0, 1.54, s); return { s: q, cam: W.look(P3(q - 0.6 + 0.24 * k, 2.05, 0.8 + b), P3(q + 0.62 + 0.24 * k, 7, 0.80 + b + a), { mm: 32, roll: -0.05 }) }; };
    Film.add('B02', (g, s, sh, env) => {
        const { s: q, cam } = B02(s), later = B02(s + SHUT).cam, b = s * BT, ec = (n, back, lane, u, up) => { const d = runner(n, q - back - 0.1 * Math.sin(b * 1.3 + n), lane, u); d.p = Stadium.track(d.s, lane, up + 0.04 * Math.sin(b * Math.PI * 2 + n)); return { ...d, shade: 0, after: (G, h, ctx) => echo(G, h, ctx, d) }; };
        const dogs = [runner(1, q, 4.7, b, { paint: { light: 1.2 } }), ec(2, 0.72, 5.7, b + 0.3, 0.26), ec(3, 1.2, 6.4, b + 0.55, 0.62), ec(4, 1.75, 7.1, b + 0.8, 0.98)];
        race(g, env, { cam, later, t: sh.t, dogs, hare: { s: q + 3.5, u: b, mirror: 0 }, sky: { az: 60, el: 8, r: 14 }, under: (G) => grains(G, cam, dogs[0], sh.t, { later, side: -1 }), over: (G) => grains(G, cam, dogs[0], sh.t, { later, side: 1 }) });
    });

    // ---- B03 · from just ahead of the hare -----------------------------------------------------------------------
    // Lens: 23 mm, inside the hare's rail and a metre ahead of it, as high as its belly, looking back down the bend: the hare is near and huge, seen from its front quarter as the dogs are, all in one space.
    //  0      the hare gallops on its arm, 1 is 2.25 m behind it      0 … 1.54  the four gain on it, she most: 1.5 m at the cut; the disc slides behind the bend      each beat  a stride of theirs, a bound of the hare's
    // Far to near: masts, disc › the bend's terrace › 4, 3 › 2 › 1 › the sand they throw › the rail › the hare, its arm, its carriage
    const B03 = (s) => { const q = 84 + s * VEL, [a, b] = rumble(s, 0.7), k = smooth(0, 1.54, s); return { s: q, cam: W.look(P3(q + 0.96 - 0.08 * k, 6.62 - 0.05 * k, 0.64 + b), P3(q - 1.4, 6.86, 0.87 + b + a), { mm: 23, roll: 0.05 }) }; };
    Film.add('B03', (g, s, sh, env) => {
        const { s: q, cam } = B03(s), later = B03(s + SHUT).cam, b = s * BT, k = smooth(0, 1.6, s), dogs = [runner(1, q - 2.25 + 0.75 * k, 6.12, b), runner(2, q - 3.1 + 0.5 * k, 5.35, b + 0.3), runner(3, q - 3.9 + 0.6 * k, 6.62, b + 0.55), runner(4, q - 4.7 + 0.6 * k, 5.28, b + 0.8)];
        race(g, env, { cam, later, t: sh.t, dogs, hare: { s: q, u: b }, sky: { az: -20, el: 9, r: 12 }, under: (G) => dogs.forEach((d) => grains(G, cam, d, sh.t, { later, n: 90 })) });
    });

    // ---- B05 · side on, close: she passes 4, then 3 -----------------------------------------------------------------
    // Lens: 40 mm, over the inner rail on the straight of the stand, as high as their shoulders, square to the run: the only place where a race is seen in profile.
    //  0      she is level with 4's tail, 3 leads by a body      0.3 … 0.9  she goes by 4 (it is behind her, then it is gone to the left)      0.9 … 1.55  her head comes up to 3's shoulder      the three strides are out of step
    // Far to near: the tote's windows › the public's rail › the wall › 3 › 4 › she › the sand they throw
    const B05 = (s) => { const q = -34 + s * VEL, [a, b] = rumble(s, 0.7); return { s: q, cam: W.look([q + 0.15, 0.86 + b, 4.45], [q + 0.25, 0.5 + b + a, 1.2], { mm: 40, roll: -0.02 }) }; };
    Film.add('B05', (g, s, sh, env) => {
        const { s: q, cam } = B05(s), later = B05(s + SHUT).cam, b = s * BT, her = q - 0.35 + 0.35 * smooth(0, 1.6, s), dogs = [runner(1, her, 2.0, b), runner(4, q + 0.75 - 1.35 * s, 2.75, b * 0.97 + 0.8), runner(3, q + 1.75 - 1.3 * s, 3.45, b * 0.97 + 0.45)];
        race(g, env, { cam, later, t: sh.t, dogs, sky: { az: 30, el: 11, r: 10 }, under: (G) => dogs.forEach((d) => grains(G, cam, d, sh.t, { later, n: 90 })) });
    });
    // ---- B06 · closer: muzzle beside muzzle with 2 --------------------------------------------------------------------
    // Lens: 48 mm from the same side, nearer and lower, as high as their muzzles, a little ahead of them.
    //  0      2 is ahead by a head      0.2 … 1.5  she takes it back, stride by stride, until her nose is level      ears flat, mouths open; the jackets work over the shoulders
    // Far to near: lamps under the balcony, windows › rail and wall › 2 › she › the sand they throw
    const B06 = (s) => { const q = -12 + s * VEL, [a, b] = rumble(s, 0.5); return { s: q, cam: W.look([q + 1.75, 0.6 + b, 3.3], [q + 0.62, 0.64 + b + a, 1.6], { mm: 48, roll: 0.02 }) }; };
    Film.add('B06', (g, s, sh, env) => {
        const { s: q, cam } = B06(s), later = B06(s + SHUT).cam, b = s * BT, k = smooth(0.2, 1.5, s), dogs = [runner(1, q - 0.2 + 0.3 * k, 1.9, b), runner(2, q + 0.08 - 0.12 * k, 2.5, b * 0.98 + 0.4)];
        race(g, env, { cam, later, t: sh.t, dogs, sky: { az: 30, el: 11, r: 10 }, under: (G) => dogs.forEach((d) => grains(G, cam, d, sh.t, { later, n: 90 })) });
    });

    // ---- the wall of hats ---------------------------------------------------------------------------------------
    // Who leans on the public's rail (lane 8.6, 0.95 m over the apron), met by a dog from below: coats, collars, hands on the rail, brims. No faces.
    // They stand under the roof, where the track's lamps do not reach: the sand's light comes up at them under the brims, a cold one from the roof draws their shoulders, their coats go down into the dark.
    // o: { from, to: along the rail, jump(x, row): 0 … 1 how far up they are now, bare(n, row): that one has thrown the hat, rows, glow 1, more: things in the same light }
    const RAILZ = P3(0, 8.6)[2], GAP = 0.42, WHO = [['coat', 'fedora'], ['grey', 'homburg'], ['camel', 'boater'], ['coat', 'top'], ['fur', 'wide'], ['grey', 'boater'], ['coat', 'homburg'], ['camel', 'fedora'], ['coat', 'boater'], ['grey', 'fedora'], ['wine', 'wide']];
    const sandlight = (x, G = 1) => [{ at: [x - 1, 0.1, -3.2], color: '#ffbf78', power: 1.25 * G, reach: 9 }, { dir: [0.35, 0.9, -0.35], color: '#6f9be8', power: 0.85 }], UNDER = ['#1c3468', '#2a1c20', 0.42];
    const hats = (cam, res, o) => () => {
        const N = 6, w = GAP * N, th = []; for (let k = Math.floor(o.from / w); k <= Math.floor(o.to / w); k++) {
            const x0 = k * w, c = cam.at(x0 + w / 2, 1.7, RAILZ - 0.3); if (c[2] < 0.4 || c[0] < -w * cam.f / c[2] || c[0] > 1600 + w * cam.f / c[2]) continue; const rows = c[2] > 12 ? 1 : c[2] > 7 ? 2 : o.rows ?? 3;
            for (let r = 0; r < rows; r++) for (let i = 0; i < N; i++) { const n = (k + 60) * N + i, h = (q) => R3(n, q + r * 17), x =  x0 + (i + 0.5 + (r % 2) * 0.5) * GAP + (h(1) - 0.5) * 0.12, j = Math.max(0, o.jump(x, r, n)); if (o.skip?.(x)) continue; const sh = 1.75 + 0.10 * (h(2) - 0.5) + r * 0.22, hop = j * (0.10 + 0.10 * h(3)), z = RAILZ - 0.30 - r * 0.5; th.push(...Shoes.fan({ look: WHO[(h(4) * WHO.length) | 0], i: n + r * 5, x, y: sh + hop, z, turn: Math.PI / 2 + (h(5) - 0.5) * 0.7 + (o.look?.(x) ?? 0), up: j, rail: [1.45 - sh - hop, 0.30], hat: o.bare?.(n, r) ? 0 : 1 }));
                if (!r) { th.push(...W.put(W.box(0.40, 0.42, 0.10, 'b1.legs', { b: 0.03 }), { x, y: 1.02 + hop, z })); for (const e of [-0.1, 0.1]) th.push(...W.put(W.box(0.13, 0.5, 0.10, 'b1.legs', { b: 0.02 }), { x: x + e * (1 + j), y: 0.72 + hop * 0.8, z: z + e * 0.3, rz: e * j * 0.8 })); } }
        }
        if (!th.length) return null; const x = o.x ?? 12, G = o.glow ?? 1;
        return dusk(W.shoot(th, cam, { style: 'deco', res, fine: 1, lamps: [...sandlight(x, G), ...(o.lamps ?? [])], sky: UNDER, mats: { ...Shoes.mats('deco', cam), 'b1.legs': { color: '#0b1230' } } }), cam, 1.10, 1.52, [9, 15, 38], 0.96);
    };
    // A flash bulb over somebody's head: one white frame that lights its neighbours, a second one, then the wire going red and a curl of smoke. tau: seconds since; bulbLamp: its light on what is near
    const bulbLamp = (at, tau) => (tau < 0 || tau > 0.13 ? null : { at: [at[0], at[1] + 0.05, at[2] + 0.35], color: '#e6f0ff', power: 5 * (1 - tau / 0.13) ** 1.2 + 0.6, reach: 2.4 });
    function bulb(g, cam, at, tau, L) {
        if (tau < 0 || tau > 0.7) return; const c = cam.at(...at); if (c[2] < 0.3) return; const px = cam.f / c[2], k = Math.max(0, 1 - tau / 0.15); if (k) { W.glow(g, cam, at, 1.7 * (0.6 + k), '#dcebff', 0.95 * k, []); W.glow(g, cam, at, 0.5, '#ffffff', k, []); Blaze.glint(g, c[0], c[1], px * 0.62 * (0.55 + 0.45 * k), k); }
        else { W.glow(g, cam, at, 0.09, '#ff8a3c', 0.9 * (1 - tau / 0.7), []); } if (tau > 0.04) puffs(g, [[c[0] + 8 * Math.sin(tau * 9), c[1] - px * 0.35 * tau, px * (0.05 + 0.16 * tau), 0.22 * (1 - tau / 0.7), 3]], tau); void L;
    }
    // A hat in the air: up out of a hand, turning about its crown and tumbling, down; it hits the sand on its brim, hops once and lies there. from [x, y, z], v m/s, t seconds since it left
    function flying(kind, t, from, v, q) {
        if (t < 0) return []; const G = 8.4, F = 0.022, land = (v[1] + Math.sqrt(v[1] ** 2 + 2 * G * (from[1] - F))) / G, d = (e) => (1 - Math.exp(-0.9 * e)) / 0.9, X = (e) => [from[0] + v[0] * d(e), from[2] + v[2] * d(e)], e = Math.min(t, land), [x, z] = X(e), w = 4 + 3 * R3(q, 3), m = (R3(q, 4) > 0.5 ? 1 : -1) * (2.2 + 2 * R3(q, 5)), tip0 = 0.3 + m * land, rest = Math.round(tip0 / (2 * Math.PI)) * 2 * Math.PI;
        if (t < land) return Shoes.hat(kind, { x, y: from[1] + v[1] * t - G * t * t / 2, z, turn: q + w * t, tip: 0.3 + m * t, roll: 0.7 * Math.sin(t * 3 + q) }); const a = t - land, hop = Math.min(1, a / 0.26), k = smooth(0, 0.34, a), vx = v[0] * Math.exp(-0.9 * land) * 0.28, vz = v[2] * Math.exp(-0.9 * land) * 0.28;
        return Shoes.hat(kind, { x: x + vx * d(3 * a) / 3 * 3 * (1 - k * 0.3), y: F + 0.30 * hop * (1 - hop), z: z + vz * d(3 * a), turn: q + w * land + w * 0.35 * k, tip: lerp(tip0, rest, k) + 0.12 * Math.exp(-a * 7) * Math.sin(a * 30), roll: 0.7 * Math.sin(land * 3 + q) * (1 - k) });
    }

    // ---- B09 · the finish ---------------------------------------------------------------------------------------
    // Lens: 24 mm, on the sand by the line, as low as she is. It runs back before her, brakes at the line, she goes by; it turns after her late and finds the hats, and goes in under their brims.
    //  0      they come, along the track: she before 2, 4 and 3          beat 3 (1.17 s)  her nose is on the line: the first bulb, the hats go up, one after another from there
    //  1.4    she is out at the right, the others go through             beats 4 … 7      a bulb on each, the thrown hats fly over the lens, fall and lie on the sand
    // Far to near: roof › balcony › third, second, first row › the public's rail › the wall and the hare's rail › 2 › she › 3 › 4 › the hats in the air
    const B09 = (s) => {
        const T0 = 0.5, T1 = 1.25, go = (e) => (e < T0 ? e : e < T1 ? T0 + (T1 - T0) * ((x) => x - x * x * x + x * x * x * x / 2)((e - T0) / (T1 - T0)) : T0 + (T1 - T0) / 2) * VEL, x = -1.0 + go(s), her = -4.76 + s * VEL, k = smooth(1.0, 1.85, s), k2 = smooth(1.55, 3.6, s), [a, b] = rumble(s, 1 - smooth(1, 1.6, s));
        return { her, cam: W.look([x + a + 0.35 * k2, 0.55 + b - 0.08 * k2, 0.05 - 3.15 * k2], [Math.min(her + 0.2, x + 1.6), 0.62, -1.75].map((v, i) => lerp(v, [x + 1.0, 1.75 + 0.35 * k2, -5.4][i], k)), { mm: 24 + 5 * k2, roll: -0.03 * (1 - k) + 0.02 * k2 }) };
    };
    const BULBS = [[3, 10.2, 2.12, 0], [3.25, 13.1, 2.3, 1], [4, 11.6, 2.16, 0], [4.5, 9.4, 2.35, 1], [5, 13.7, 2.15, 0], [5.12, 10.7, 2.4, 1], [6, 12.3, 2.36, 1], [6.5, 11.0, 2.15, 0], [7, 13.2, 2.18, 0], [7.25, 10.3, 2.4, 2]];
    const FLUNG = [['boater', 3.35, 11.2, 2.2, RAILZ, 0.5, 4.3, 2.4], ['fedora', 3.7, 12.6, 2.3, RAILZ - 0.4, -0.7, 4.9, 1.9], ['top', 4.1, 10.0, 2.25, RAILZ, 0.9, 4.0, 2.6], ['homburg', 4.4, 13.4, 2.3, RAILZ - 0.3, -0.9, 4.6, 2.2], ['boater', 4.9, 11.9, 2.4, RAILZ - 0.5, 0.2, 5.0, 1.7], ['fedora', 5.3, 10.6, 2.2, RAILZ, 0.4, 4.4, 2.1], ['boater', 5.9, 13.0, 2.2, RAILZ, -0.5, 4.5, 2.3], ['homburg', 6.3, 11.4, 2.3, RAILZ - 0.2, 0.1, 4.7, 1.8]];
    Film.add('B09', (g, s, sh, env) => {
        const { her, cam } = B09(s), later = B09(s + SHUT).cam, b = s * BT, up = (x, r) => { const q = b - 3 - 0.10 * Math.abs(x - 11) - 0.35 * R3(Math.round(x * 9), r + 3); return q < 0 ? 0.10 * Math.max(0, Math.sin(b * Math.PI + x * 2)) : Math.min(1, q * 2.4) * (0.5 + 0.5 * Math.abs(Math.cos(Math.PI * (q + 0.3 * R3(Math.round(x * 9), r))))); };
        const dogs = [runner(1, her, 5.25, b - 0.11), runner(2, her - 1.62, 6.0, b + 0.5), runner(4, her - 2.4, 4.9, b + 0.75), runner(3, her - 3.7, 6.0, b + 0.3)];
        // [second it goes, along the rail, how high, row] and [kind, beat, from, m/s]
        const bulbs = BULBS.map(([bt, x, y, r]) => [(b - bt) / BT, [x, y, RAILZ - 0.12 - r * 0.5]]), air = FLUNG.flatMap(([kind, bt, x, y, z, vx, vy, vz], i) => flying(kind, (b - bt) / BT, [x, y, z], [vx, vy, vz], i));
        const ctx = race(g, env, { cam, later: s < 2.2 ? later : null, t: sh.t, dogs, set: [hats(cam, env.k, { from: -18, to: 22, jump: up, lamps: bulbs.map(([q, p]) => bulbLamp(p, q)).filter(Boolean) })], place: { wild: smooth(1.0, 1.4, s) }, sky: { az: 25, el: 12, r: 10 }, casts: air, under: (G) => dogs.forEach((d) => grains(G, cam, d, sh.t, { later, n: 60 })),
            extra: ({ S, L }) => { if (!air.length) return []; const H = W.veil(W.shoot(air, cam, { style: 'deco', res: env.k, lamps: [...S.lamps, { dir: [0.2, -0.7, 0.6], color: '#ffc27a', power: 0.7 }], sky: S.sky, mats: Shoes.mats('deco', cam) }), [L]); return H ? [{ far: 1.2, put: (G) => H.put(G) }] : []; },
            over: (G) => { for (const [q, p] of bulbs) bulb(G, cam, p, q); } });
    });

    // ---- B16 · another race: the four thrown out like shots ----------------------------------------------------------
    // Lens: 24 mm, 3.7 m before the boxes on the infield side, a dog's height, still; it turns after them, late.
    //  0      four crouch behind the bars (the boxes of B01)      0.39 (beat 1)  the four gates fly up      0.42 … 0.56  1, 3, 2, 4 go, each at its own moment: hind legs thrown straight, then the first bound
    //  0.62 … 1.5  the lens turns after them and is left behind: they pass it close and are gone to the right
    // Far to near: disc, masts › stand › boxes 4, 3, 2, 1 with their dogs › the gates › 4, 3, 2, 1 on the sand
    Film.add('B16', (g, s, sh, env) => {
        const b = s * BT, go = 0.39 + 0.0, up = s < go ? Stadium.dropped(s) : Stadium.thrown(s - go), at = (s) => W.look([-36.3, 0.52, 3.12], [-39.0 + 6.4 * smooth(0.62, 1.62, s), 0.80 - 0.1 * smooth(0.6, 1.5, s), 0.35 - 0.7 * smooth(0.6, 1.5, s)], { mm: 24, roll: -0.03 }), cam = at(s), later = at(s + SHUT);
        const dogs = [4, 3, 2, 1].map((n) => { const x = Stadium.box(n), t0 = go + 0.03 + [0, 0, 0.1, 0.05, 0.14][n], a = s - t0, T = Moves.T.explode; if (a <= 0) { const P = Moves.crouched(s + n); return { n, s: x.s, lane: x.lane, p: x, P }; } if (a < T) { const P = Moves.explode(a / T), p = Moves.at(x, P); return { n, s: p.x, lane: x.lane, p, P }; } const d = 292 * W.UNIT + (a - T) * VEL * 0.92, u = 0.9 + (a - T) * BT * 0.92; return runner(n, x.s + d, x.lane, u); });
        race(g, env, { cam, later, t: sh.t, dogs, place: { gate: up }, sky: { az: -30, el: 13, r: 11 } });
    });

    // ---- B10 · photo finish ----------------------------------------------------------------------------------------
    // Two bulbs, two pictures: time stands, only the lens goes on a little through what hangs in the air. Her nose is on the wire; 2's is not.
    //  0      the bulb: a white frame, two pale ones, and the first print: 35 mm, square to the line, the four of them, hats in the air
    //  beat 2 (0.78 s)  the second: 75 mm, the two heads and the wire between their noses   beat 3  the judge's red pencil goes round it
    // Far to near: roof › crowd › rail › 3 › 4 › 2 › she › the wire (in her plane) › grains › the margin of the print, the pencil
    // Silver on cream paper: the lights keep their drawing, the shadows are the blue of the ink; only the red of jacket 1 is left
    function silver(g, k = 1) {
        const c = g.canvas, im = g.getImageData(0, 0, c.width, c.height), O = im.data, T = Array.from({ length: 256 }, (_, i) => { const v = i / 255, e = smooth(0.03, 0.72, v) * 0.93 + 0.07 * v; return e < 0.5 ? [10, 14, 34].map((a, q) => lerp(a, [126, 112, 100][q], e * 2)) : [126, 112, 100].map((a, q) => lerp(a, [255, 246, 222][q], e * 2 - 1)); });
        for (let i = 0; i < O.length; i += 4) { const R = O[i], G = O[i + 1], B = O[i + 2], l = Math.min(255, 0.34 * R + 0.56 * G + 0.10 * B) | 0, t = T[l], red = clamp((R - 1.75 * Math.max(G, B)) / 40) * clamp((R - 60) / 40) * clamp((0.24 * R - G + B) / (0.12 * R + 1)); for (let q = 0; q < 3; q++) O[i + q] = lerp(O[i + q], lerp(t[q], [R * 1.05, G * 0.8, B * 0.75][q], red), k); }
        g.putImageData(im, 0, 0);
    }
    // how far forward her nose is: [x, y, z]
    const tip = (d) => { const [{ g: { p }, M }] = bodyOf(d); let b = [-1e9, 0, 0]; for (let i = 0; i < p.length; i += 3) { const y = M[3] * p[i] + M[4] * p[i + 1] + M[5] * p[i + 2] + M[10], x = M[0] * p[i] + M[1] * p[i + 1] + M[2] * p[i + 2] + M[9]; if (y > 0.4 && x > b[0]) b = [x, y, M[6] * p[i] + M[7] * p[i + 1] + M[8] * p[i + 2] + M[11]]; } return b; };
    const B10 = (s) => { const two = s >= 2 / BT, q = two ? s - 2 / BT : s, e = 1 - Math.exp(-q * 2.2); return { two, q, cam: two ? W.look([10.02 - 0.12 * e, 0.62, -0.52 - 0.07 * e], [9.92 - 0.12 * e, 0.62, -1.75], { mm: 42 }) : W.look([9.95 - 0.30 * e, 0.60, 0.75 - 0.12 * e], [9.40 - 0.08 * e, 0.66, -1.75], { mm: 30 }) }; };
    Film.add('B10', (g, s, sh, env) => {
        const { two, q, cam } = B10(s), t = Song.B(11.5), b = 3.02, u = 2.9, her = 10 - tip(runner(1, 0, 5.25, u))[0], up = (x, r) => { const h = R3(Math.round(x * 9), r + 3); return 0.35 + 0.65 * h; };
        const dogs = [runner(1, her, 5.25, u), runner(2, her - 1.62, 6.0, u + 0.61, { paint: { light: 2.6 } }), runner(4, her - 2.4, 4.9, u + 0.86, { paint: { light: 1.2 } }), runner(3, her - 3.7, 6.0, u + 0.4)], air = [['boater', 0.35, 9.4], ['fedora', 0.5, 10.5], ['top', 0.42, 8.6], ['boater', 0.6, 11.1]].flatMap(([kind, a, x], i) => flying(kind, a, [x, 2.2, RAILZ], [0.3 * (i - 1.5), 4.2, 2.2], i));
        race(g, env, { cam, t, dogs, set: [hats(cam, env.k, { from: 4, to: 16, x: 10, jump: up, glow: 0.85, lamps: [bulbLamp([10.2, 2.12, RAILZ - 0.12], 0.085)] })], place: { wild: 1 }, sky: { az: 25, el: 12, r: 10 }, casts: air, under: (G) => dogs.forEach((d) => grains(G, cam, d, t, { n: 110 })),
            extra: ({ S, L }) => { const H = W.veil(W.shoot(air, cam, { style: 'deco', res: env.k, lamps: S.lamps, sky: S.sky, mats: Shoes.mats('deco', cam) }), [L]); return H ? [{ far: 3, put: (G) => H.put(G) }] : []; },
            over: (G) => {
                silver(G); const flash = q < 0.03 ? 1 : 0.85 * Math.exp(-q * 13), h = Deco.hash, n = [10, -1.75], top = cam.at(n[0], 3.2, n[1]), low = cam.at(n[0], 0, n[1]);
                // the wire of the camera's slit, a hair across the whole print, light where the print is dark
                G.save(); G.globalCompositeOperation = 'difference'; G.strokeStyle = 'rgba(225,215,195,.9)'; G.lineWidth = two ? 2.6 : 1.8; G.beginPath(); G.moveTo(top[0] + (top[0] - low[0]) * 0.3, -10); G.lineTo(low[0] - (top[0] - low[0]) * 0.3, 910); G.stroke(); G.restore();
                // the judge's pencil: round her nose in one stroke that overshoots, wax on paper
                if (two && q > 1 / BT - 0.12) { const T = tip(dogs[0]), m = cam.at(T[0] - 0.02, T[1], T[2]), k = ease(0, 1, (q - 1 / BT + 0.12) / 0.34), N = 150, R = [118, 88]; for (let i = 0; i < N * k; i++) { const a = -2.3 + i / N * 7.3, r = 1 + 0.10 * Math.sin(a * 0.5 + 1) + 0.05 * (i / N), x = m[0] + 4 + R[0] * r * Math.cos(a), y = m[1] + R[1] * r * Math.sin(a + 0.12), w = 7 * (0.75 + 0.35 * Math.sin(a * 1.5 + 2)) * (i < 6 ? i / 6 : 1); for (let j = 0; j < 9; j++) { const e = h(i, j, 5) * TAU, d = Math.sqrt(h(i, j, 6)) * w; G.globalAlpha = 0.35 + 0.6 * h(i, j, 8); G.fillStyle = h(i, j, 9) > 0.3 ? '#cf2a22' : '#a3161a'; G.beginPath(); G.ellipse(x + d * Math.cos(e) * 0.7, y + d * Math.sin(e) * 0.7, 2.4 * h(i, j, 10) + 0.7, 1.4, a + 1.57, 0, 7); G.fill(); } } G.globalAlpha = 1; }
                // the margin of the print
                G.fillStyle = '#f6edd8'; G.beginPath(); G.rect(0, 0, 1600, 900); G.roundRect(30, 30, 1540, 840, 5); G.fill('evenodd'); G.strokeStyle = 'rgba(20,18,34,.55)'; G.lineWidth = 1.4; G.beginPath(); G.roundRect(30, 30, 1540, 840, 5); G.stroke();
                G.fillStyle = `rgba(255,250,235,${flash})`; G.fillRect(0, 0, 1600, 900);
            } });
    });

    // ---- B25 · the lens skims the sand beside her feet ---------------------------------------------------------------
    // Lens: 24 mm, fourteen centimetres off the sand, a metre and a half behind her nose and inside her, running with her: what flies from her hind feet comes at it.
    //  0      she is in the air, 3 and 2 at the left      each beat  fore feet, hind feet, the push (clods), the long flight      1.54  cut on a push
    // Far to near: sky, mast › the stand and its roof › 2, 3 › she, her shadow › clods and grains
    const B25 = (s) => { const q = -34 + s * VEL, [a, b] = rumble(s, 0.5); return { s: q, cam: W.look([q - 1.42, 0.14 + b, 1.12], [q + 0.0, 0.36 + b + a, 0.46], { mm: 24, roll: -0.05 }) }; };
    Film.add('B25', (g, s, sh, env) => {
        const { s: q, cam } = B25(s), later = B25(s + SHUT).cam, b = s * BT, dogs = [runner(1, q, 2.9, b), runner(2, q - 0.9, 4.2, b + 0.3), runner(3, q + 0.4, 5.3, b + 0.55), runner(4, q - 1.7, 6.2, b + 0.8)];
        race(g, env, { cam, later, t: sh.t, dogs, sky: { az: -30, el: 14, r: 9 }, under: (G) => dogs.forEach((d) => grains(G, cam, d, sh.t, { later, n: 120 })) });
    });

    // ---- B28 · out of the box, from behind her head ------------------------------------------------------------------
    // One lens from the dark of the box to the whole track: 20 mm, a hand over her loins; it leaves later than she does, falls behind and catches up.
    //  0      she waits low in the stripes of light between the bars, shaking      beat 1 (B34)  the gate is thrown up and she is gone under it
    //  1.2    the lens comes out: the track, the stand at the left, three more backs at her left, the sand they throw flies at us     1.2 … 3.1  it gains on her, stride by stride, the hare always ahead, over there on its rail
    // Far to near: disc › stand, far bend › hare › 4, 3, 2 › she › the sand from her hind feet › the padded walls, the gate over us
    const B28 = (() => {
        const go = 0.39, T = Moves.T.explode, D0 = 292 * W.UNIT, run = (n, s) => { const x = Stadium.box(n), a = s - go - [0, 0, 0.09, 0.05, 0.13][n], q = a - T, v = VEL * (n === 1 ? 1 : 0.995); if (a <= 0) return { n, s: x.s, lane: x.lane, p: x, P: Moves.crouched(s + n), d: 0 }; if (a < T) { const P = Moves.explode(a / T), p = Moves.at(x, P); return { n, s: p.x, lane: x.lane, p, P, d: p.x - x.x }; } const d = D0 + v * q; return { ...runner(n, x.s + d, x.lane, 0.9 + q * BT * v / VEL), d }; };
        const lens = (s) => { const x = Stadium.box(1), late = lerp(0.17, 0.095, smooth(0.9, 2.9, s)), d = run(1, s - late * smooth(go, go + 0.3, s)).d, k = smooth(go + 0.1, go + 0.9, s), [a, b] = rumble(s, k), X = x.x - 0.36 - 0.65 * k + d; return W.look([X, lerp(0.94, 0.66, k) + b, x.z + 0.05 + 0.14 * k], [X + 3.4, lerp(0.20, 0.62, k) + b + a, x.z - lerp(0.22, 0.62, k)], { mm: lerp(21, 23, k), roll: 0.02 * Math.sin(s * 5) * k }); }; return { run, lens, go };
    })();
    Film.add('B28', (g, s, sh, env) => {
        const { go, run, lens } = B28, cam = lens(s), dogs = [1, 2, 3, 4].map((n) => run(n, s)), hs = -41.5 + s * VEL * 0.97 + 1.2 * smooth(1, 3, s);
        race(g, env, { cam, later: s > go ? lens(s + SHUT) : null, n: s < 1.3 ? 26 : 13, t: sh.t, dogs, place: { gate: s < go ? 0 : Stadium.thrown(s - go) }, hare: { s: hs, u: s * BT }, sky: { az: 88, el: 9, r: 10 }, under: (G) => dogs.slice(1).forEach((d) => d.u && grains(G, cam, d, sh.t, { later: lens(s + SHUT), n: 60 })), over: (G) => dogs[0].u && grains(G, cam, dogs[0], sh.t, { later: lens(s + SHUT), n: 170 }) });
    });

    // ---- B35 · the same line, another night: she is the last -----------------------------------------------------------
    // The lens of B09, move for move: it runs back before her, brakes at the line, she goes by. But this time what it finds behind her is shoes, and they go.
    //  0      three rumps go by close, she is behind them, tongue out, her head hanging: as fast as the rest, a stride a beat, and every stride costs her      beat 3 (1.17 s, B46.75)  her nose is on the line
    //  1.0 … 2.7  along the rail the first pair turns on its heel as she passes, then the next, the next: betting slips fall behind them      1.9 … 2.7  the lens goes in, low, to the last ones that leave
    // Far to near: the tote's windows › slips › shoes, coats, gown › the public's rail › the wall and the hare's rail › she › 2, 3 › 4, cut by the frame
    const CROWD = [['oxford', 'chalk', 'coat', 'fedora', 2.5, 2.75], ['pump', 0, 'fur', 'wide', 2.9, 2.85], ['spectator', 'cream', 'camel', 'boater', 3.5, 2.7], ['spatsWhite', 'dress', 'coat', 'top', 3.2, 2.8], ['brogue', 'tweed', 'grey', 'homburg', 4.0, 2.9], ['court', 0, 'wine', 'wide', 4.4, 2.75], ['oxford', 'dress', 'coat', 'homburg', 5.0, 2.85], ['spectator', 'cream', 'grey', 'boater', 4.7, 2.7], ['oxford', 'chalk', 'camel', 'fedora', 5.6, 2.8], ['strap', 0, 'fur', 'wide', 5.2, 2.75], ['oxford', 'dress', 'coat', 'top', 6.0, 2.9]];
    const COATS = { coat: 'sh.navy', camel: 'sh.camel', grey: 'sh.greyc', fur: 'sh.fur', wine: 'sh.wine' };
    // a coat is cut wider than the legs in it: the same pose with thighs and knees a little further forward, for the cloth only, or a stride puts a knee through it
    const roomy = (P) => { const on = (V, F, d) => [V[0] + F[0] * d, V[1], V[2] + F[2] * d]; return { ...P, legs: P.legs.map((L) => ({ ...L, P: on(L.P, L.F, 0.045), K: on(L.K, L.F, 0.055) })) }; };
    const leaving = (cam, res, b, x0, t) => (S, L) => {
        const th = CROWD.flatMap(([kd, legs, wear, hat, t0, by], i) => { const her = Shoes.HER[kd], P = Shoes.leave(b - t0, { by, foot: her ? 'court' : 'man' }), X = x0 + i * 0.63 + 0.08 * R3(i, 1), Z = RAILZ - 0.34 - 0.16 * R3(i, 2), A = Math.PI / 2 + 0.3 * (R3(i, 3) - 0.5), at = { x: X, y: 0.5, z: Z, turn: A }, c = Math.cos(A), q = Math.sin(A), o = smooth(-0.1, 0.9, b - t0), wx = X + P.x * c - P.z * q, wz = Z + P.x * q + P.z * c;
            return [...Shoes.pair(kd, P, { ...at, legs: legs || undefined, seed: i }), ...(her ? Shoes.gown(P, { ...at, hem: 0.12 + 0.2 * R3(i, 4), mat: wear === 'wine' ? 'sh.gown' : 'sh.velvet' }) : Shoes.coat(roomy(P), { ...at, mat: COATS[wear], hem: 0.46 + 0.1 * R3(i, 5), r: 0.088 })), ...Shoes.fan({ look: [wear, hat], i, x: wx, y: 1.93 + 0.05 * (R3(i, 6) - 0.5), z: wz, turn: A + (P.turn ?? 0), up: 0, lean: -0.12 * o, rail: [lerp(-0.48, -0.62, o), lerp(0.30, 0.10, o)] })]; });
        // two betting slips out of each hand: let go as they turn, they see-saw down to the floor
        CROWD.forEach((c, i) => { for (const k of [0, 1]) { const e = (b - c[4] - 0.25 - 0.5 * k) / BT; if (e < 0) continue; const h = (q) => R3(i * 2 + k, q + 60), T = 0.95 + 0.5 * h(1), f = Math.min(1, e / T), y = lerp(1.32, 0.506, f), sw = (1 - f) ** 0.3 * (f > 0 ? 1 : 0), a = e * (7 + 3 * h(2)) + 6 * h(3); th.push(...W.put(Props.slip(Math.floor(h(4) * 3), 0.3 + 0.5 * h(5)), { x: x0 + i * 0.63 + 0.12 + 0.10 * k + 0.07 * Math.sin(a) * sw, y: y + 0.02 * Math.cos(a * 2) * sw, z: RAILZ - 0.20 + 0.06 * h(6) + 0.05 * Math.cos(a) * sw, rx: 0.7 * Math.sin(a) * sw, ry: 6 * h(7) + e * 2 * sw, rz: 0.8 * Math.cos(a + 1) * sw })); } });
        return dusk(W.shoot(th, cam, { style: 'deco', res, fine: 1, lamps: [...sandlight(x0 + 3, 1.15), { at: [x0 + 4, 0.75, -4.2], color: '#ffd79a', power: 0.7, reach: 4 }], sky: UNDER, mats: { ...Props.mats('deco', cam), ...Shoes.mats('deco', cam) } }), cam, 2.3, 1.45, [9, 15, 38], 0.8); void t;
    };
    const B35 = (s) => {
        const T0 = 0.5, T1 = 1.25, go = (e) => (e < T0 ? e : e < T1 ? T0 + (T1 - T0) * ((x) => x - x * x * x + x * x * x * x / 2)((e - T0) / (T1 - T0)) : T0 + (T1 - T0) / 2) * VEL, x = -0.7 + go(s), her = -4.9 + s * VEL, k = smooth(1.0, 1.8, s), k2 = smooth(1.35, 3.2, s), [a, b] = rumble(s, 1 - smooth(1, 1.6, s));
        return { her, cam: W.look([x + a + 0.9 * k2, 0.55 + b + 0.10 * k2, 0.05 - 2.9 * k2], [Math.min(her + 0.2, x + 1.6), 0.62, -1.75].map((v, i) => lerp(v, [x + 1.5 + 0.7 * k2, 0.95 - 0.12 * k2, -5.4][i], k)), { mm: 24 + 13 * k2, roll: -0.03 * (1 - k) }) };
    };
    Film.add('B35', (g, s, sh, env) => {
        const { her, cam } = B35(s), later = B35(s + SHUT).cam, b = s * BT, u = b - 0.11;
        const dogs = [runner(1, her, 5.25, u, { P: Moves.heavy(u, { stride: STEP }) }), runner(4, her + 2.3, 4.75, b + 0.35), runner(2, her + 3.0, 6.1, b + 0.8), runner(3, her + 4.2, 5.6, b + 0.1)];
        race(g, env, { cam, later: s < 2.0 ? later : null, t: sh.t, dogs, set: [hats(cam, env.k, { from: -18, to: 24, jump: () => 0, skip: (x) => x > 9.2 && x < 16.6 }), leaving(cam, env.k, b, 9.5, sh.t)], place: { pack: her + 2.6 }, sky: { az: 25, el: 12, r: 10 }, under: (G) => dogs.forEach((d) => grains(G, cam, d, sh.t, { later, n: 60 })) });
    });

    // ---- the leap: one place, one lens, one moment for B41, B42 and C01 ------------------------------------------------
    // tau: seconds of the blow itself (0: her paws are on the hare's back). Everything hangs on it: her drawing, the hare's bend, the arm, the wires in the air.
    const LEAP = (() => {
        const U = W.UNIT, TURN = 0.62, S0 = 13.35, s = (q) => S0 + (q < 0 ? q * 9 : 0.95 * (1 - Math.exp(-q / 0.17))), rail = (q) => Props.onRail(Stadium.track(s(q), Stadium.HARE));
        const bend = (q) => smooth(-0.005, 0.2, q), snap = (q) => 0.55 * smooth(0.28, 0.62, q);
        const film = Moves.film('her', [
            [0, { y: 268, x: -30, back: [-0.36, -0.32, -0.26], neck: [-0.7, -0.8], nose: -0.35, jaw: 0.9, ears: [0.95, 0.8], fr: { x: 330, y: 296, z: 16, paw: -0.2 }, fl: { x: 296, y: 316, z: 16, paw: -0.5, bend: 0.2 }, hr: { x: -6, y: 330, z: 18, paw: -1.9 }, hl: { x: -34, y: 356, z: 18, paw: -2.0 }, tail: [[0.9, 0], [0.2, 0], [0.1, 0], [0, 0], [0, 0]] }],
            [0.04, { y: 256, x: -12, back: [-0.46, -0.44, -0.40], neck: [-0.95, -1.1], nose: -0.6, jaw: 0.95, fr: { x: 336, y: 262, paw: 0.1 }, fl: { x: 304, y: 262, paw: 0.05 }, hr: { x: 0, y: 344 }, hl: { x: -28, y: 372 } }],
            [0.12, { y: 238, x: 4, back: [-0.6, -0.56, -0.44], neck: [-1.05, -1.35], nose: -0.85, jaw: 0.7, fr: { x: 338, y: 252, bend: 0.2 }, fl: { x: 306, y: 252, bend: 0.2 }, hr: { x: 8, y: 376 }, hl: { x: -22, y: 404 }, tail: [[1.3, 0], [0.3, 0], [0.2, 0], [0.1, 0], [0, 0]] }],
            [0.24, { y: 228, x: 14, back: [-0.72, -0.56, -0.34], neck: [-1.1, -1.5], nose: -1.0, jaw: 0.34, fr: { x: 342, y: 240, bend: 0.25 }, fl: { x: 310, y: 240, bend: 0.25 }, hr: { x: 20, y: 412, paw: -1.7 }, hl: { x: -12, y: 446, paw: -1.8 } }],
            [0.5, { y: 226, x: 20, back: [-0.68, -0.48, -0.26], neck: [-1.1, -1.5], nose: -1.05, jaw: 0.3, fr: { x: 344, y: 232 }, fl: { x: 312, y: 232 }, hr: { x: 40, y: 404, paw: -1.5 }, hl: { x: 4, y: 446, paw: -1.7 }, tail: [[1.0, 0], [0.1, 0], [0, 0], [-0.1, 0], [-0.1, 0]] }],
            [0.7, { y: 222, x: 24, back: [-0.62, -0.42, -0.2], hr: { x: 58, y: 380, paw: -1.4 }, hl: { x: 20, y: 428, paw: -1.6 } }]], { late: 0.03 });
        const her = (q) => { const S = film(clamp(q + 0.04, 0, 0.7)), r = Stadium.track(s(q), Stadium.HARE), ax = (330 - 205) * U, p = { x: r.x - 0.05 - ax * Math.cos(TURN), y: 0, z: r.z - ax * Math.sin(TURN), turn: TURN }; return { S, P: { ...Moves.pose(S), muzzle: 0 }, p }; };
        // the wire muzzle breaks at tau 0, off her face as it was on it then
        const wires = () => once('leap-wires', () => { const h = her(0); return Rig.muzzleBits({ ...h.P, muzzle: true }, h.p); }), hareAt = (q) => ({ run: 0.1, roll: s(q), bend: bend(q), snap: snap(q) }), stump = (q) => W.app(W.tf(rail(q)), [0.005, 0.245, 0.10]);
        const pieces = (q) => (q <= 0 ? [] : [...Props.bits(q, { at: W.app(W.tf(rail(0.02)), Props.hareSpots(hareAt(0.02)).back), n: 26, v: [2.6, 1.7, 1.1], spread: 2.3, seed: 41, floor: 0 }), ...(q > 0.28 ? Props.bits(q - 0.28, { at: stump(0.28), n: 16, v: [1.0, 1.0, 0.9], spread: 1.9, seed: 7, floor: 0 }) : [])]);
        // what is left of the lead: it trails, is thrown forward over her when she stops, and hangs a little in the air
        const stub = (q, C) => { const a = lerp(2.75, 0.75, smooth(0.02, 0.5, q)), c = Math.cos(TURN), z = Math.sin(TURN), P = [C.ring]; let d = a; for (let i = 0; i < 16; i++) { const e = i / 15; d = a + 0.9 * e * Math.sin(q * 9 + e * 3) + (1 - smooth(0.02, 0.5, q)) * 0.3 * e; const l = P[i], st = 0.024; P.push([l[0] + st * Math.cos(d) * c + 0.004 * e, l[1] + st * Math.sin(d), l[2] + st * Math.cos(d) * z + 0.010 * Math.sin(e * 5 + q * 6)]); } return P; };
        return { s, rail, bend, snap, her, wires, hareAt, pieces, stub, stump, TURN };
    })();
    const MOT = Stadium.MOTOR, onMotor = (p) => [MOT[0] + p[0], MOT[1] + p[1], MOT[2] + p[2]];
    // the owner's drink, as B36 left it on the motor's foot
    const puddle = () => once('leap-puddle', () => { const [x, y, z] = Props.motorSpots.puddle, r = (a) => 1 + 0.16 * Math.sin(a * 2 + 1) + 0.09 * Math.sin(a * 5) + 0.05 * Math.sin(a * 9 + 2); return W.surf((u, v) => { const a = -u * TAU, k = v < 0.12 ? 1 : 1 - (v - 0.12) / 0.88, R = r(a) * (0.35 + 0.65 * k); void R; return [x + 0.15 * k * r(a) * Math.cos(a), y + 0.0052 * Math.min(1, v / 0.12) ** 0.6 - 0.0012 * (1 - k), z + 0.052 * k * r(a) * Math.sin(a)]; }, 64, 10, 'pr.juice', { closed: 1, size: [0.4, 0.1] }); });
    // The lens of the leap. k: 0 as she strikes … 1 the picture that C01 takes over
    const leapCam = (k = 1) => W.look([lerp(14.05, 14.30, k), 0.56, lerp(-1.45, -1.80, k)], [lerp(13.72, 13.98, k), lerp(1.30, 1.25, k), -4.2], { mm: 31 });
    // The deco picture taken by firelight: darks go to a red brown, middles to orange, lights to yellow; from the foot of the frame up. k: 0 … 1
    const EMBER = [[0, 26, 8, 16], [0.22, 92, 26, 18], [0.48, 214, 84, 22], [0.74, 255, 172, 62], [1, 255, 240, 190]];
    function ember(g, k) {
        const c = g.canvas, im = g.getImageData(0, 0, c.width, c.height), O = im.data, T = Array.from({ length: 256 }, (_, i) => { const v = i / 255, j = Math.max(1, EMBER.findIndex((e) => e[0] >= v)), a = EMBER[j - 1], b = EMBER[j], u = (v - a[0]) / (b[0] - a[0]); return [1, 2, 3].map((q) => lerp(a[q], b[q], u)); });
        for (let y = 0, i = 0; y < c.height; y++) { const v = y / c.height, a = clamp(k * lerp(0.62, 1.25, v)); for (let x = 0; x < c.width; x++, i += 4) { const l = Math.min(255, (0.36 * O[i] + 0.52 * O[i + 1] + 0.12 * O[i + 2]) * (1 + 0.55 * a * v)) | 0, t = T[l]; for (let q = 0; q < 3; q++) O[i + q] = lerp(O[i + q], t[q], a); } }
        g.putImageData(im, 0, 0);
    }
    // THE PICTURE, in a style. q: the blow's own seconds (Film.shared.leapEnd: the one that stands at the cut to C); o: { cam, t, place, sky, orange: 0 … 1 how much of it the fire below has taken, fire: { a, b: how far the blue flame has run each way 0 … 1 }, hot: the hare's heat, figures: 1 only the hare, her and what flies, on the layers o.layers and the place o.S, muzzled }
    function leap(g, env, st, q, o = {}) {
        const cam = o.cam ?? leapCam(1), res = env.k, t = o.t ?? Song.at.flight, cel = st === 'cel', h = LEAP.her(q), P = q < 0 ? { ...h.P, muzzle: true } : h.P, H0 = LEAP.hareAt(q), or = o.orange ?? 0, C = Props.collar(P, h.p, { ring: 0.2, pull: [Math.cos(LEAP.TURN) * -0.4, 0.8, 0.2] }), hare = W.put(Props.hare({ ...H0, hot: o.hot }), LEAP.rail(q));
        const low = onMotor([0.25, 0.25, 0.30]), add = [{ at: [cam.E[0] - 1.0, 0.45, cam.E[2] - 0.2], color: cel ? '#ffb070' : '#ffe2b0', power: cel ? 0.5 : 0.5, reach: 3.4 }, ...(or ? [{ at: low, color: '#ff7a1e', power: 5 * or, reach: 2.4 }] : []), ...(o.lamps ?? [])];
        let S = o.S, L = o.layers;
        if (!o.figures) {
            S = Stadium.place({ paint: cel ? 'cel' : undefined, cam, res, t, beats: Song.beats(t), pool: [13.6, 6.2, 5, 5, 3.2, 0.9], without: ['motor'], wild: 0, ...(cel ? { burn: 0.6 } : {}), ...o.place }); if (cel) { Stadium.skyCel(g, cam, t, o.sky ?? {}); Blaze.fires(g, cam, S.fires, t, { res, when: 'back', smoke: 0 }); } else Stadium.sky(g, cam, t, o.sky ?? { az: 25, el: 12, r: 10 });
            let A = Stadium.shoot(S, cel ? {} : { fine: 1 }); const M = W.shoot(W.put([...Props.motor(), ...puddle()], { x: MOT[0], y: MOT[1], z: MOT[2] }), cam, { style: st, res, lamps: [...S.lamps, ...add.slice(1)], sky: S.sky, mats: Props.mats(st, cam) }); A = join(A, M); if (!cel) A = join(A, hats(cam, res, { from: 6, to: 22, x: 13.6, rows: 1, jump: (x) => 0.25 + 0.2 * Math.sin(x * 7), skip: (x) => x > 11.9 && x < 16.6, look: (x) => clamp((x - 13.8) * 0.12, -0.6, 0.6) })()); if (o.later) A = Stadium.rush(A, o.later, { most: 90, n: 13 }); A.put(g); L = [A];
            Stadium.shade(g, S, A, [...W.body(P, h.p), ...hare], cel ? 0.7 : 0.86); if (cel) Blaze.fires(g, cam, S.fires, t, { res, when: 'front', smoke: 0, layers: [A] });
        }
        const lit = { res, lamps: [...S.lamps, ...add], sky: S.sky }, K = { cam, S, L }; o.below?.(g, K);
        const mats = Props.mats(st, cam, { hot: o.hot, world: { run: [1, 0], disc: { dir: aim(24, 11), r: 0.25 }, dogs: Props.shapes([{ P, place: h.p }], 1.2) } }), HL = W.shoot(hare, cam, { style: st, ...lit, mats }); if (HL) { W.veil(HL, L); HL.put(g); }
        const D = W.hound(g, cam, h.p, P, { style: st, ...lit, cap: true, behind: [...L, HL].filter(Boolean), ...{} }), skin = D && Props.skinLayer(D), all = [...L, HL].filter(Boolean);
        const CL = W.shoot([...C.things, ...Props.lead(null, null, { half: 'b', P: LEAP.stub(q, C) })], cam, { style: st, ...lit, mats }); if (CL) W.veil(CL, [skin, ...all]).put(g);
        const fly = LEAP.pieces(q); if (fly.length) W.veil(W.shoot(fly, cam, { style: st, ...lit, mats }), [skin, ...all])?.put(g); if (q >= 0) { const w = W.shoot(Rig.burst(LEAP.wires(), Math.max(0.004, q), { drift: [2.0, 0.9, 0.9], power: 1.25, floor: 0, seed: 41 }), cam, { style: st, ...lit, mats: Rig.BITS }); if (w) W.veil(w, [skin, ...all]).put(g); }
        o.over?.(g, { ...K, skin, all, S }); if (!cel && !o.figures) Stadium.halos(g, S, [...all]);
        if (or && !cel) ember(g, or); K.all = all;
        return K;
    }
    // how the blow's own time runs: B41 as it is for five frames, then the film winds down; B42 at a twenty-fifth
    const TAU41 = (s) => { const x = s - 1 / 24; return x < 0 ? x : x < 0.22 ? x : 0.22 + 0.10 * (x - 0.22) + 0.09 * (1 - Math.exp(-(x - 0.22) / 0.10)); }, L41 = 28.6 / 24, TAU42 = (s) => TAU41(L41) + 0.10 * 0.35 * (1 - Math.exp(-s / 0.35)) + 0.036 * s;

    // ---- B41 · HIT -------------------------------------------------------------------------------------------------------
    Film.add('B41', (g, s, sh, env) => {
        const q = TAU41(s), n = Math.round(s * 24), sk = Math.exp(-s * 9) * 0.05, k = smooth(0, 1.1, s), cam0 = leapCam(k), E = cam0.E, cam = W.look([E[0] + sk * Math.sin(s * 90), E[1] + sk * Math.cos(s * 77), E[2]], [lerp(13.72, 13.98, k) + sk * Math.sin(s * 81 + 2), lerp(1.30, 1.25, k) + sk * Math.cos(s * 95), -4.2], { mm: 31 }), hit = W.app(W.tf(LEAP.rail(0)), Props.hareSpots(LEAP.hareAt(0.01)).back), crack = LEAP.stump(q), c = s - 0.39;
        leap(g, env, 'deco', q, { cam, t: sh.t, lamps: [...(n >= 2 && n < 7 ? [{ at: [hit[0] + 0.1, hit[1] + 0.05, hit[2] + 0.35], color: '#fff0d0', power: 5 * Math.exp(-(n - 2) * 0.7), reach: 2.2 }] : []), ...(c >= 0 && c < 0.2 ? [{ at: [crack[0], crack[1], crack[2] + 0.2], color: '#cfe0ff', power: 3 * (1 - c / 0.2), reach: 1.4 }] : [])],
            below: (G) => Blaze.nova(G, cam, { at: [hit[0], hit[1], hit[2] - 0.3], r: 1.15, seed: 41, sparks: 0 }, s - 1 / 24, { res: env.k }), over: (G, K) => { Blaze.sparks(G, cam, { at: hit, kind: 'spark', n: 80, t0: 1 / 24, v: 5, dir: [0.7, 0.7, 0.4], cone: 1.2, size: 0.62, life: 0.5, floor: 0 }, s, { res: env.k, layers: K.L }); if (c > -0.01) Blaze.sparks(G, cam, { at: crack, kind: 'spark', n: 46, t0: 0.39, v: 3.4, dir: [0.4, 0.8, 0.5], cone: 1.1, size: 0.5, life: 0.4, floor: 0 }, s, { res: env.k, layers: K.L }); } });
        paper(g, env);
    });

    // ---- B42 · the spark ---------------------------------------------------------------------------------------------------
    // The same place and the same blow at a twenty-fifth of its pace. The lens: 31 mm as B41 left it; at 0.9 it lets itself down after the spark, round her head and over the rail, until it looks down into the gutter; at 2.5 the light pushes it out again, back to where it stood.
    //  0      wires, splinters, a bolt turn in the air; she and the hare go on by a hair      0.75  one spark lets go of the broken arm      0.75 … 1.95  it falls, behind the rail, past the winch
    //  1.95   it is in the orange puddle: one blue drawing      2.0 … 2.9  a blue flame runs along the cable, both ways, to the brass posts and to the winch      2.6 … 3.5  everything goes orange, from below
    // Far to near: hats › windows › the public's rail › her hind legs › the motor, its cable, the puddle › the hare's rail › the hare › her head and paws › what flies
    const DROP = [0.75, 1.95], sparkAt = (s) => { const e = s - DROP[0], T = DROP[1] - DROP[0], a = LEAP.stump(TAU42(s)), b = onMotor(Props.motorSpots.puddle), v = 0.32, G = 2 * (a[1] - b[1] + v * T) / (T * T), k = e / T; return [lerp(a[0], b[0], k), a[1] + v * e - G * e * e / 2, lerp(-4.03, b[2], k)]; };
    const B42 = (s) => { const d = smooth(0.85, 1.95, s) * (1 - smooth(2.5, 3.32, s)), A = [14.30, 0.56, -1.80, 13.98, 1.25, -4.2, 31], B = [15.12, 0.96, -3.72, 14.34, 0.12, -4.28, 33], q = A.map((v, i) => lerp(v, B[i], d)); return W.look(q.slice(0, 3), q.slice(3, 6), { mm: q[6] }); };
    // lit: is a point (x, y on the stage, z metres off) in front of these layers?
    const open = (Ls, c) => Ls.every((L) => { if (!L) return true; const x = Math.floor((c[0] - L.box[0]) * L.res), y = Math.floor((c[1] - L.box[1]) * L.res); return x < 0 || y < 0 || x >= L.w || y >= L.h || L.D[y * L.w + x] > c[2] - 0.01 || L.A[y * L.w + x] < 0.4; });
    // what the blue flame lit: the drink itself, burning along the motor's foot, up between the rail and the wall
    const LASTF = 3727 / 24 - Song.at.stop2, blaze = (G, K, s, env, st = 'deco') => { const k = smooth(2.75, 3.65, s); if (k > 0) Blaze.fire(G, K.cam, { at: onMotor([0.2, 0.07, 0.2]), w: 0.6 + 1.5 * k, d: 0.2, h: 0.12 + 1.15 * k, seed: 42, k: Math.min(1, 2.5 * k) }, 40 + s, { res: env.k, layers: K.all, ...(st === 'deco' ? { style: st } : {}), soot: 0 }); };
    Film.add('B42', (g, s, sh, env) => {
        const cam = B42(s), f = s - DROP[1], or = 0.8 * smooth(2.45, 3.5, s) ** 1.2, blue = clamp(f / 0.08) * (1 - 0.5 * smooth(2.9, 3.4, s)), flick = 0.85 + 0.15 * Math.sin(s * 43) * Math.sin(s * 29), at = (u) => onMotor(Props.motorSpots.cable(clamp(u), 1)), A = 0.8 * smooth(0, 0.85, f), pud = onMotor(Props.motorSpots.puddle), sp = s >= DROP[0] && f < 0 ? sparkAt(s) : null;
        leap(g, env, 'deco', TAU42(s), { cam, t: Song.at.stop2 + s, orange: or, lamps: [...(sp ? [{ at: [sp[0], sp[1], sp[2] + 0.08], color: '#ffb45a', power: 1.6 * flick, reach: 0.5 }] : []), ...(blue > 0 ? [{ at: [pud[0], pud[1] + 0.08, pud[2] + 0.06], color: '#5b8cff', power: 2.6 * blue * flick, reach: 1.1 }] : [])],
            over: (G, K) => {
                const Ls = [...K.all, K.skin], O = { res: env.k, layers: K.all, style: 'deco' };
                if (sp) { G.save(); G.globalCompositeOperation = 'screen'; for (let i = 14; i >= 0; i--) { const e = s - i * 0.012; if (e < DROP[0]) continue; const c = cam.at(...sparkAt(e)); if (!open(Ls, c)) continue; const r = Math.max(1.1, 0.0052 * cam.f / c[2]) * (1 - i / 17); G.globalAlpha = (1 - i / 15) ** 1.6; G.fillStyle = i < 2 ? '#fffbe6' : i < 6 ? '#ffd070' : '#ff7a28'; G.beginPath(); G.arc(c[0], c[1], r, 0, 7); G.fill(); } G.restore(); const c = cam.at(...sp); if (open(Ls, c)) { W.glow(G, cam, sp, 0.11, '#ffb050', 0.9 * flick, []); Blaze.glint(G, c[0], c[1], 0.055 * cam.f / c[2] * (0.8 + 0.4 * flick), 0.9); } }
                if (f >= 0) { W.glow(G, cam, pud, 0.34, '#4f7dff', 0.75 * blue * flick, []); if (f < 0.15) Blaze.sparks(G, cam, { at: pud, kind: 'spark', n: 16, t0: DROP[1], v: 1.1, dir: [0, 1, 0.3], cone: 1.1, size: 0.4, floor: pud[1] }, s, O); const pal = { t: s, layers: K.all, style: 'deco', palette: 'blue', tail: 0.5, r: 0.013 }; for (const [z, l] of [[-0.016, 0.105], [0.018, 0.125]]) Props.creep(G, cam, (u) => [pud[0] + (u - 0.45) * 2 * l, pud[1] + 0.003, pud[2] + z + 0.012 * Math.sin(u * 7)], clamp(0.45 + f * 2.2), { ...pal, tail: clamp(f * 4.4), r: 0.010, n: 26 });
                    Props.creep(G, cam, (u) => at(0.5 - 0.5 * u), A * 1.25, pal); Props.creep(G, cam, (u) => at(0.5 + 0.5 * u), A * 1.25, { ...pal, n: 40 }); }
                blaze(G, K, s, env);
            } });
        paper(g, env);
    });

    // ---- for its neighbours ----------------------------------------------------------------------------------------------------
    // Film.shared.leap(g, env, 'deco' | 'cel', q, o): THE PICTURE (see leap above) as it stands at the blow's second q; without q, the last drawing of B42: what C01 begins with. No grain of paper over it, no film: whoever shows it lays his own.
    //   o: { cam, t, place, sky, orange, hot, lamps, below, over } · { figures: 1, S, layers }: only the hare, her and what flies, on another's place · leapCam(): its lens · leapEnd: that q · leapHare(q): where the hare is and how it is bent, { place, o } for Props.hare
    Object.assign((Film.shared ??= {}), { leap: (g, env, st = 'deco', q = TAU42(LASTF), o = {}) => leap(g, env, st, q, { orange: st === 'deco' ? 0.8 : 0, over: (G, K) => blaze(G, K, LASTF, env, st), ...o }), leapCam: () => leapCam(1), leapEnd: TAU42(LASTF), leapHer: LEAP.her, leapHare: (q = TAU42(LASTF)) => ({ place: LEAP.rail(q), o: LEAP.hareAt(q), s: LEAP.s(q) }) });
})();
