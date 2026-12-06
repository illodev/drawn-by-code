// i-ran · the convenience store of «Verse 1», painted as a 1990s anime background.
// Global: Konbini. Needs styles/cel-anime/paint.js (CelPaint) loaded first.
//
// MEASURED ON THE REFERENCE STILLS (kept out of the repo; scripts in the scratch folder
// set-tools/: palette.py, packet.py, edges.py, drift.py). Reference 1 is a store aisle,
// 564 px high, that has been through film, tape and a warm ageing: what is taken is the
// manner, opened up again to clean paint (a touch more saturated and contrasty).
//   · Palette of the shelves (k-means in Lab, share of the area): recess #37352c 23 %,
//     cream #c2a085 18 %, brown-red #6e443a 16 %, tan #a07d68 13 %, orange #c9895e 12 %,
//     umber #504234 10 %, olive #6d654f 9 %. Saturation 0.13–0.58 (median 0.34), value
//     0.18–0.87. Floor: one olive-grey, #524c3a…#615b48 (S 0.27, V 0.31–0.44, reflections
//     to 0.52). Wall: cream #b39e70…#cead86 (S 0.36, V 0.70–0.81). Dark panel: #28312e…
//     #515851. Wall stripe: #743229 (S 0.63, V 0.45).
//   · Nothing is black or white: the darkest 1 % of the frame is #272a21 (luma 0.16), the
//     lightest 1 % #daba9f (luma 0.74). Here, before the film finish: darks no lower than
//     about #23232b, lights no higher than about #f6fbef (only the tubes' core is white).
//   · One packet is 5.3–6.7 % of the frame height wide and 4.6–7.1 % tall (58–77 px at
//     1080) and holds 3–7 distinct tones (median 5: a body, its shade, a label block, a
//     light, a small dark), lightness L* from 19–41 to 63–72 inside one packet.
//   · «Flat» areas drift: the wall ±5 % of its mean (broad range 0.064 of luma), the floor
//     ±24 % (reflections), a dark panel ±36 %; ref. 3's pastel street ±7–12 %.
//   · Edges: the painting's crispest edges are as sharp as the still allows (10–90 % rise
//     1.1–1.6 px of 564 = 0.20–0.29 % of the frame height, 2–3 px at 1080), the same as a
//     cel line's flank (1.1 px), but a quarter of the painted edges are 2–3 times softer
//     (3.1–3.3 px = 0.55 %, 6 px at 1080) and none carries an outline; the cel line itself
//     is 1.4–3.1 px wide (0.25–0.55 %, 2.7–5.9 px at 1080) and dark (luma 0.2–0.4).
//   · Ref. 4 (night window): the dark outside is #02090f…#070e14 with lit windows no
//     lighter than #9d925a; ref. 2: a tape box is 3 tones plus 2 small accents.
// The manner built from it: every surface a wobbled polygon of opaque paint with drift and
// dry streaks (CelPaint.area / grade), cut-in light and dark lines ruled by hand, soft
// shadows under every shelf, products of 4–8 strokes each, and designed light: cool white
// tubes above, a colder green-white from the fridges, the warm dark of the street outside.
//
// THE PLAN (metres; x from the front window's glass into the store, y up from the floor,
// z along the window aisle from its near end to the fridges):
//   window wall x = 0 (glass y 0.12…2.25, mullions at z −2.1, −0.1, 1.9, 3.9, 5.9, a pier
//     from 5.9 to the fridges); posters taped inside the glass, seen from behind
//   the window aisle x 0.42…1.52 (1.1 m)
//   gondola x 1.52…2.42, z 0.8…5.3 (five bays of 0.9), 1.5 high, shelves at 0.14, 0.44,
//     0.74, 1.04, 1.34 (0.3 apart), a pegboard of sweets on its near end
//   second aisle, a second gondola x 3.55…4.45 (only its top row shows over the first),
//     wall shelving under a canopy against the far wall x = 6.1
//   fridges: three glass doors closing the window aisle at z = 6.5 (x 0…0.62…1.38…2.14),
//     2.0 high, a lit header to 2.2; the back wall goes on plain to the far wall, with
//     the store's jade and mustard band under the ceiling
//   ceiling 2.6; bare tubes 1.2 long at y = 2.52 in rows above the aisles (x = 0.95, 3.0,
//     5.05), centred every 1.5 from z = −0.9
//   outside: pavement to x = −2.6, road to −9, far pavement, facades at x = −11.2 with the
//     video shop's sign, street lamps on the far kerb, power poles on the near one
// PLANNED, NOT PAINTED YET (the plan keeps their place; RACK, CLOCK and the rack's stock
// are already here for whoever paints them):
//   magazine rack x 0…0.42 (newspaper rail to 0.50), z −1.0…4.3, 1.10 high, two tiers
//   hot-drinks cabinet x 0.05…0.50, z 4.5…5.0, 1.42 high
//   the wall clock, a hanging sale card over the aisle, a convex mirror, a «new»
//     shelf-talker; the small life on slow clocks (a tube's flicker, the fridges' hum, a
//     moth at the window): fore() and clock() are empty and back() ignores t and o
const Konbini = (() => {
    const P = CelPaint, W = 1440, H = 1080, DEG = Math.PI / 180;
    const { clamp, lerp, mix, mul, tone } = P;

    const CEIL = 2.6, FAR = 6.1;
    const RACK = { z0: -1.0, z1: 4.3, front: 0.42, top: 1.1 };
    const GON = { x0: 1.52, x1: 2.42, mid: 1.95, z0: 0.8, z1: 5.3, top: 1.5, bay: 0.9, Y: [0.14, 0.44, 0.74, 1.04, 1.34] };
    const FR = { z: 6.5, E: [0, 0.62, 1.38, 2.14], y0: 0.14, y1: 1.94, head: 2.2, Y: [0.16, 0.48, 0.8, 1.12, 1.42, 1.7] };
    const WIN = { y0: 0.12, y1: 2.25, mull: [-2.1, -0.1, 1.9, 3.9, 5.9] };
    const TUBES = { rows: [0.95, 3.0, 5.05], z: [-0.9, 0.6, 2.1, 3.6, 5.1], len: 1.2, y: 2.52 };
    const CLOCK = { x: 1.45, y: 2.4, r: 0.17 };

    // ------------------------------------------------------------------ the views
    // One camera each: eye (metres), heading (degrees from +z towards +x), focal length in
    // logical units (÷ 40 = mm on a 36 mm gate), and the horizon's y on the 1440 × 1080
    // frame. marks: where the cast stands, [x, z] on the floor.
    const VIEWS = {
        akane: { eye: [0.35, 1.5, 3.5], yaw: 52, f: 1400, cy: 480, marks: { akane: [0.95, 4.15] }, flick: [2, 3] },
        riku: { eye: [1.42, 1.65, 2.25], yaw: 235, f: 1400, cy: 440, marks: { riku: [0.8, 1.7] }, flick: null },
        aisle: { eye: [0.72, 1.2, -0.8], yaw: 7, f: 1120, cy: 520, marks: { riku: [0.66, 0.9], akane: [0.95, 4.15] }, flick: [0, 3] },
    };
    const HEIGHT = { akane: 1.58, riku: 1.72 };
    const cams = {};
    function cam(view) {
        if (!cams[view]) {
            const v = VIEWS[view];
            const c = P.camera({ eye: v.eye, target: [v.eye[0] + Math.sin(v.yaw * DEG), v.eye[1], v.eye[2] + Math.cos(v.yaw * DEG)], f: v.f, cx: W / 2, cy: v.cy });
            c.view = view;
            c.marks = v.marks;
            cams[view] = c;
        }
        return cams[view];
    }

    // ------------------------------------------------------------------ light
    // Designed, not computed: a face takes its tone from which way it looks, how high it
    // is (the tubes are above), how near the fridges it is (their cold spill) and how far
    // from the eye (a little air).
    const FACE = { top: 1.07, front: 1, side: 0.84, under: 0.52, back: 0.64 };
    function lit(c, col, p, face = 'front', k = 1) {
        let v = mul(col, (FACE[face] ?? 1) * (0.87 + 0.13 * clamp(p[1] / 1.4)) * k);
        const sp = clamp(1 - (FR.z - p[2]) / 2.8) ** 2;
        if (sp > 0.01) v = mix(v, [v[0] * 0.9 + 14, v[1] * 1.02 + 24, v[2] * 0.98 + 20], sp * 0.55);
        const air = 1 - Math.exp(-c.dist(p) / 34);
        return mix(v, '#c3cfc2', air * 0.55);
    }

    // helpers bound to a canvas and a camera
    function tools(g, c) {
        const Q = (pts3, col, o) => P.area(g, c.poly(pts3), col, o);
        // a ruled line in the world, wm metres wide, thicker where it is nearer
        const L3 = (a, b, col, wm, o = {}) => {
            const n = o.n ?? 1;
            for (let i = 0; i < n; i++) {
                const p = [lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n), lerp(a[2], b[2], i / n)], q = [lerp(a[0], b[0], (i + 1) / n), lerp(a[1], b[1], (i + 1) / n), lerp(a[2], b[2], (i + 1) / n)];
                const s = c.seg(p, q);
                if (!s) continue;
                const d = Math.max(c.near, c.depth([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2]));
                P.rule(g, s[0], s[1], col, clamp((wm * c.F) / d, o.min ?? 0.7, o.max ?? 7), { seed: o.seed !== undefined ? o.seed + i : undefined, alpha: o.alpha, dry: o.dry, wob: o.wob, over: n > 1 ? 1 : o.over });
            }
        };
        const ang = (a, b) => {
            const A = c.pt(a), B = c.pt(b);
            return Math.atan2(B[1] - A[1], B[0] - A[0]);
        };
        const out = (F) => {
            const a = F.p(0, 0, 0), b = F.p(1, 1, 1);
            return Math.max(a[0], b[0]) < -60 || Math.min(a[0], b[0]) > W + 60 || Math.max(a[1], b[1]) < -60 || Math.min(a[1], b[1]) > H + 60;
        };
        const L = (col, p, face, k) => lit(c, col, p, face, k);
        return { Q, L3, ang, out, L };
    }

    // ------------------------------------------------------------------ the stock
    // Every label is our own: a colour block, stripes, a blob of a picture, a word in kana.
    // [kind, word, w, h, d, body, label, accent, design, pic]
    const line = (kind, text, w, h, d, body, label, accent, design = 0, pic = 2, x = {}) => ({ kind, text, w, h, d, body, label, accent, design, pic, ...x });
    const LINES = {
        // bags of crisps and crackers (top shelf)
        poteto: line('bag', 'ポテト', 0.17, 0.24, 0.07, '#dba63c', '#f4ebd3', '#b8402c', 0, 2),
        koon: line('bag', 'コーン', 0.16, 0.225, 0.07, '#3f7f5c', '#f0e3b4', '#d95a2e', 1, 2),
        ebi: line('bag', 'エビ', 0.15, 0.23, 0.06, '#c8574a', '#f4e6ca', '#2f5f8c', 2, 4),
        chiizu: line('bag', 'チーズ', 0.165, 0.235, 0.07, '#e3c56a', '#fbf3d8', '#b8402c', 2, 3),
        nori: line('bag', 'ノリ', 0.15, 0.22, 0.06, '#35566f', '#ece2c6', '#c9a13c', 0, 4),
        senbei: line('bag', 'センベイ', 0.18, 0.24, 0.07, '#a8906a', '#d6c9aa', '#7a3b2c', 0, 2),
        arare: line('bag', 'アラレ', 0.16, 0.22, 0.07, '#7b8a8c', '#cdd1c2', '#5a3f52', 1, 2),
        mame: line('bag', 'マメ', 0.17, 0.235, 0.07, '#8a7a55', '#d3c69f', '#4f5d3a', 2, 3),
        // cup and bowl noodles
        raamen: line('cup', 'ラーメン', 0.098, 0.11, 0.098, '#ebe4cf', '#c8452f', '#f6edd2', 0),
        karee: line('cup', 'カレー', 0.098, 0.11, 0.098, '#ebe4cf', '#d9a02e', '#7a2f1c', 1),
        shio: line('cup', 'シオ', 0.098, 0.11, 0.098, '#e9e6d6', '#4f84ad', '#f2efe0', 2),
        udon: line('bowl', 'ウドン', 0.165, 0.075, 0.165, '#e6dfc8', '#3f7b60', '#f1e9cf', 0),
        yakisoba: line('bowl', 'ヤキソバ', 0.17, 0.07, 0.17, '#e4d9b8', '#b23f2c', '#f3e9c9', 1),
        miso: line('cup', 'ミソ', 0.098, 0.11, 0.098, '#c9b48f', '#8a5a36', '#ead9b2', 0),
        soba: line('bowl', 'ソバ', 0.165, 0.075, 0.165, '#b5b3a4', '#5f6680', '#dcd8c6', 0),
        // biscuits and chocolate
        bisuketto: line('box', 'ビスケ', 0.15, 0.1, 0.05, '#b23b3b', '#f1e6c8', '#e3b94a', 0),
        kukkii: line('box', 'クッキー', 0.12, 0.17, 0.045, '#2f5f8f', '#ede3c6', '#d9a43a', 4, 2),
        kurakka: line('box', 'クラッカ', 0.16, 0.11, 0.05, '#e3c15a', '#b03a2e', '#f5eed8', 1),
        uehaasu: line('box', 'ウエハス', 0.13, 0.16, 0.04, '#d98a9a', '#f6ecd8', '#8f3550', 2, 2),
        choko: line('tray', 'チョコ', 0.2, 0.11, 0.13, '#5a3526', '#d8b25a', '#a83232', 0, 2, { n: 7 }),
        pai: line('box', 'パイ', 0.14, 0.14, 0.05, '#4b8a84', '#f2e8cc', '#c9462f', 3),
        // gum, sweets, small boxes
        gamu: line('tray', 'ガム', 0.19, 0.085, 0.12, '#3d8a7a', '#f0e6c6', '#d24a3a', 0, 2, { n: 9 }),
        kyarameru: line('box', 'キャラメ', 0.085, 0.06, 0.03, '#e8c14a', '#a8402c', '#fbf3d8', 1),
        ame: line('tray', 'アメ', 0.18, 0.09, 0.12, '#b84a6a', '#f6e9d0', '#e9c24a', 0, 2, { n: 6 }),
        ramune: line('box', 'ラムネ', 0.065, 0.12, 0.04, '#7fb0c8', '#f4f0e0', '#3a5a8a', 0),
        gumi: line('hang', 'グミ', 0.095, 0.17, 0.02, '#d0563e', '#f6ecd0', '#e9c04a'),
        ameh: line('hang', 'アメ', 0.095, 0.17, 0.02, '#4a86a8', '#f4efd8', '#e06a8a'),
        mameh: line('hang', 'マメ', 0.095, 0.17, 0.02, '#6f8f4a', '#f2ead0', '#c96a2e'),
        // big things on the bottom deck
        poppu: line('bag', 'ポップ', 0.24, 0.3, 0.1, '#e7dcc0', '#c9402e', '#3f6f9f', 1, 2),
        fureeku: line('box', 'フレーク', 0.2, 0.27, 0.07, '#e09a36', '#f6ecd0', '#2f5f8c', 4, 3),
        okaki: line('bag', 'オカキ', 0.22, 0.28, 0.09, '#7a5a8a', '#eadfc8', '#d9a43a', 0, 2),
        setto: line('box', 'セット', 0.26, 0.2, 0.12, '#c9c2a8', '#b03a2e', '#f4eedc', 1),
        // the fridges
        koohii: line('can', 'コーヒー', 0.053, 0.104, 0.053, '#6a4a32', '#e9dcc0', '#b8402c', 0),
        kafeore: line('can', 'カフェ', 0.053, 0.104, 0.053, '#c9b08a', '#6a4a32', '#f1e6cc', 2),
        sooda: line('can', 'ソーダ', 0.066, 0.122, 0.066, '#3f7fae', '#f0eee0', '#d24a3a', 1),
        orenji: line('can', 'オレンジ', 0.066, 0.122, 0.066, '#e58a2e', '#f6eed8', '#3f7f4c', 0),
        gureepu: line('can', 'グレープ', 0.066, 0.122, 0.066, '#6a4a8a', '#eee6d6', '#e3c15a', 0),
        remon: line('can', 'レモン', 0.066, 0.122, 0.066, '#e6d24a', '#fbf7e0', '#3f8a5a', 2),
        ocha: line('can', 'オチャ', 0.066, 0.122, 0.066, '#4f7a4a', '#f0ead0', '#2c3a2a', 2),
        kokoa: line('can', 'ココア', 0.053, 0.104, 0.053, '#8a5a3a', '#f1e2c0', '#5a2f22', 1),
        biiru: line('can', 'ビール', 0.066, 0.122, 0.066, '#d9c98a', '#f6f0d8', '#8a2f2a', 0),
        chabin: line('bottle', 'オチャ', 0.066, 0.2, 0.066, '#8a6a3a', '#3f6f4a', '#ece4c8', 0, 2, { liquid: '#8a6a3a', cap: '#e9e2c8' }),
        saidaa: line('bottle', 'サイダー', 0.066, 0.2, 0.066, '#bfe0dc', '#3f7fae', '#f6f2e0', 1, 2, { liquid: '#bfe0dc', cap: '#d24a3a' }),
        juusu: line('bottle', 'ジュース', 0.066, 0.2, 0.066, '#e9a03a', '#f4ecd2', '#c9462f', 0, 2, { liquid: '#e9a03a', cap: '#3f7f4c' }),
        miruku: line('carton', 'ミルク', 0.072, 0.2, 0.072, '#eeeade', '#f6f2e4', '#3f7fc0', 0, 2),
        koohiim: line('carton', 'コーヒー', 0.072, 0.2, 0.072, '#c9a57a', '#f2e8cc', '#6a4a32', 1, 2),
        ichigo: line('carton', 'イチゴ', 0.072, 0.2, 0.072, '#f0b8c0', '#fbf3e6', '#d24a5a', 0, 2),
        yooguru: line('cup', 'ヨーグル', 0.07, 0.075, 0.07, '#f1efe6', '#5fa0c8', '#f6f4ea', 1),
        purin: line('cup', 'プリン', 0.075, 0.065, 0.075, '#f0dc9a', '#8a5a2a', '#f8f0d0', 0),
    };
    Object.assign(LINES, {
        // the rack: weekly manga (B5, thick as bricks), fashion monthlies (A4), newspapers
        jumbo: line('mag', 'ジャンボ', 0.182, 0.257, 0.034, '#d9442f', '#f6e7a6', '#263a78', 0, 0, { hair: '#2b2a3c' }),
        komet: line('mag', 'コメット', 0.182, 0.257, 0.034, '#f0c838', '#fbf3d0', '#c8362c', 1, 1),
        hoshi: line('mag', 'ホシ', 0.182, 0.257, 0.034, '#3f6fb5', '#f4ecc8', '#e2552e', 0, 3),
        robo: line('mag', 'ロボ', 0.182, 0.257, 0.034, '#e9e2cf', '#f6efd8', '#c8362c', 2, 1),
        mirai: line('mag', 'ミライ', 0.182, 0.257, 0.034, '#4f9a7a', '#f6efcf', '#d9442f', 0, 0, { hair: '#6a3a2a' }),
        yume: line('mag', 'ユメ', 0.182, 0.257, 0.034, '#e79ab0', '#fbf4dc', '#7a4a9a', 2, 0, { hair: '#3a2a4a' }),
        moodo: line('mag', 'モード', 0.21, 0.285, 0.013, '#e6d8c6', '#f6f0e0', '#3a3640', 1, 0, { hair: '#3a2a2a' }),
        shiti: line('mag', 'シティ', 0.21, 0.285, 0.013, '#86a9ba', '#f6f1e0', '#2f4a6a', 0, 0, { hair: '#2c2a34' }),
        minto: line('mag', 'ミント', 0.21, 0.285, 0.013, '#a9d0b8', '#f8f4e2', '#d9577a', 2, 0, { hair: '#7a4a2a' }),
        umi: line('mag', 'ウミ', 0.21, 0.285, 0.013, '#3f7fae', '#f4f0de', '#e0b83a', 0, 4),
        neon: line('mag', 'ネオン', 0.21, 0.285, 0.013, '#3a3648', '#f6e9ee', '#e0527a', 1, 3),
        shinbun: line('news', 'ニュース', 0.2, 0.27, 0.03, '#d9d5c4', '#f1eee2', '#3a3a40'),
        supootsu: line('news', 'スポーツ', 0.2, 0.27, 0.03, '#dcd6c2', '#f1eee2', '#c8362c'),
        // daily goods on the far wall
        tishu: line('box', 'ティシュ', 0.24, 0.1, 0.12, '#b9c9d6', '#f1efe4', '#7a8fb0', 1),
        senzai: line('bottle', 'センザイ', 0.09, 0.24, 0.09, '#d6e2e8', '#4f84ad', '#f1ede0', 1, 2, { liquid: '#d6e2e8', cap: '#e9e2c8' }),
        rooru: line('box', 'ロール', 0.3, 0.22, 0.11, '#e6e2d6', '#f6f2e6', '#9fc0d6', 3),
        shanpuu: line('bottle', 'シャンプ', 0.075, 0.2, 0.075, '#e9c0c8', '#f6eee0', '#b85a7a', 0, 2, { liquid: '#e9c0c8', cap: '#f1ede0' }),
    });
    // the gondola: [bay][shelf] → the lines on it. Bay 4 is the far end, behind the girl in
    // the view 'akane': its two upper shelves carry the calm, mid-toned lines.
    const GSTOCK = [
        [['poppu', 'fureeku'], ['gamu', 'kyarameru', 'ame'], ['bisuketto', 'choko'], ['raamen', 'udon'], ['poteto', 'koon', 'ebi']],
        [['okaki', 'setto'], ['HANG'], ['kukkii', 'kurakka', 'pai'], ['karee', 'yakisoba'], ['chiizu', 'nori', 'poteto']],
        [['fureeku', 'poppu'], ['ame', 'ramune', 'gamu'], ['uehaasu', 'bisuketto'], ['shio', 'raamen', 'udon'], ['ebi', 'koon', 'chiizu']],
        [['setto', 'okaki'], ['HANG'], ['choko', 'kukkii', 'kurakka'], ['yakisoba', 'karee', 'shio'], ['senbei', 'nori', 'mame']], // the bay beside Akane's head in the 'akane' view: quiet packets
        [['poppu', 'okaki'], ['kyarameru', 'gamu', 'ramune'], ['pai', 'uehaasu', 'choko'], ['miso', 'soba'], ['senbei', 'arare', 'mame']],
    ];
    const FSTOCK = [
        [['miruku', 'koohiim'], ['ichigo', 'miruku'], ['yooguru', 'purin'], ['purin', 'yooguru'], ['miruku', 'ichigo'], ['koohiim', 'miruku']],
        [['koohii', 'kafeore'], ['kokoa', 'koohii'], ['sooda', 'orenji'], ['gureepu', 'remon'], ['ocha', 'sooda'], ['kafeore', 'kokoa']],
        [['chabin', 'juusu'], ['saidaa', 'chabin'], ['ocha', 'remon'], ['orenji', 'gureepu'], ['juusu', 'saidaa'], ['sooda', 'ocha']],
        [['biiru', 'remon'], ['saidaa', 'juusu'], ['biiru', 'ocha'], ['koohii', 'biiru'], ['chabin', 'saidaa'], ['gureepu', 'orenji']],
    ];
    const PRICES = ['98', '100', '120', '128', '148', '158', '198', '248', '88', '110'];
    // One shelf's facings, packed side by side: each line gets its share of the shelf and
    // what is left over is spread as small gaps. No two neighbours are the same piece: each
    // has its own lean, height, hue and seed; now and then one is gone or has fallen over.
    function fillShelf(seed, names, z0, z1, o = {}) {
        const r = P.rng(seed), m = o.margin ?? 0.03, span = z1 - z0 - 2 * m, per = span / names.length, plan = [];
        let z = 0;
        names.forEach((nm, gi) => {
            const ln = LINES[nm], gap = o.gap ?? (ln.kind === 'bag' ? 0.003 : 0.01), end = per * (gi + 1);
            let n = 0;
            while (n === 0 || (z + ln.w <= span + 0.002 && z + ln.w * 0.6 <= end)) {
                plan.push({ ln, z, gi, i: n });
                z += ln.w + gap;
                n++;
                if (z + ln.w > span + 0.002) break;
            }
        });
        const last = plan[plan.length - 1], extra = Math.max(0, span - (last.z + last.ln.w)) / plan.length;
        return plan.map((q, k) => {
            const ln = q.ln, u = r(), miss = o.miss ?? 0.05, fall = ln.kind === 'bag' || ln.kind === 'tray' || ln.kind === 'hang' ? 0 : o.fall ?? 0.03;
            return {
                ln, z: z0 + m + q.z + ln.w / 2 + extra * (k + 0.5) + (r() - 0.5) * 0.006, dx: 0.012 + r() * 0.03,
                yaw: (r() - 0.5) * (ln.kind === 'bag' ? 0.3 : 0.12), hk: 1 + (r() - 0.5) * (ln.kind === 'bag' ? 0.08 : 0.02), dh: (r() - 0.5) * 12, dl: (r() - 0.5) * 0.05,
                state: u < miss ? 'gone' : u < miss + fall ? 'fallen' : 'up', seed: seed + '/' + q.gi + '/' + q.i, price: PRICES[Math.floor(r() * PRICES.length)], tagc: r(),
            };
        });
    }
    let STOCK = null;
    function stock() {
        if (STOCK) return STOCK;
        const gond = GSTOCK.map((bay, b) => bay.map((names, l) => {
            const z0 = GON.z0 + b * GON.bay, z1 = z0 + GON.bay;
            if (names[0] === 'HANG') return fillShelf(`g${b}/${l}`, ['gumi', 'ameh', 'mameh'], z0, z1, { gap: 0.012, miss: 0.08 }).map((it) => ({ ...it, hang: true }));
            // calm where the girl's head will be; livelier elsewhere
            return fillShelf(`g${b}/${l}`, names, z0, z1, { miss: b === 4 && l >= 3 ? 0 : 0.05, fall: b === 4 && l >= 3 ? 0 : 0.035 });
        }));
        const fridge = [];
        for (let i = 0; i < FR.E.length - 1; i++) fridge.push(FSTOCK[i % FSTOCK.length].map((names, l) => fillShelf(`f${i}/${l}`, names, FR.E[i] + 0.05, FR.E[i + 1] - 0.05, { gap: 0.004, margin: 0.012, miss: 0.04, fall: 0 })));
        // the rack (stocked here, not painted yet): a lower tier of manga weeklies (face out, or
        // in piles), an upper tier of fashion monthlies, newspapers in the rail at its foot
        const rr = P.rng('rack'), WEEK = ['jumbo', 'komet', 'hoshi', 'robo', 'mirai', 'yume'], FASH = ['moodo', 'shiti', 'minto', 'umi', 'neon'];
        const rack = { low: [], up: [], news: [] };
        const var1 = () => ({ dl: (rr() - 0.5) * 0.05, dh: (rr() - 0.5) * 10, yaw: (rr() - 0.5) * 0.08, price: PRICES[Math.floor(rr() * PRICES.length)], tagc: rr() });
        for (let z = RACK.z0 + 0.03, k = 0; z < RACK.z1 - 0.2; k++) {
            const u = rr(), ln = LINES[WEEK[(k + Math.floor(rr() * 2)) % WEEK.length]];
            if (u < 0.56) {
                rack.low.push({ type: 'mag', ln, z: z + 0.1, copies: 1 + Math.floor(rr() * 3), seed: 'rl' + k, ...var1() });
                z += 0.2 + rr() * 0.025;
            } else if (u < 0.93) {
                rack.low.push({ type: 'stack', ln, z: z + 0.135, n: 2 + Math.floor(rr() * 3), seed: 'rl' + k, ...var1() });
                z += 0.275 + rr() * 0.03;
            } else z += 0.14;
        }
        for (let z = RACK.z0 + 0.03, k = 0; z < RACK.z1 - 0.22; k++) {
            if (rr() < 0.07) {
                z += 0.12;
                continue;
            }
            rack.up.push({ type: 'mag', ln: LINES[FASH[(k + Math.floor(rr() * 2)) % FASH.length]], z: z + 0.108, copies: 2 + Math.floor(rr() * 2), seed: 'ru' + k, ...var1() });
            z += 0.224 + rr() * 0.02;
        }
        for (let z = RACK.z0 + 0.1, k = 0; z < RACK.z1 - 0.3; k++) {
            if (rr() < 0.3) {
                z += 0.3;
                continue;
            }
            rack.news.push({ ln: LINES[k % 3 === 1 ? 'supootsu' : 'shinbun'], z: z + 0.11, seed: 'rn' + k, ...var1() });
            z += 0.232;
        }
        const farw = [fillShelf('fw/0', ['senzai', 'tishu', 'shanpuu', 'rooru', 'senzai', 'tishu', 'rooru', 'shanpuu', 'tishu', 'senzai'], -2, FR.z - 0.1, { gap: 0.012, miss: 0.04, fall: 0 })];
        STOCK = { gond, fridge, rack, farw };
        return STOCK;
    }
    // a line's colours under the light at p
    function spec(c, ln, it, p, k, key, mute = 0) {
        const f = (col) => (mute ? mix(lit(c, col, p, 'front', k), '#b4bfb2', mute) : lit(c, col, p, 'front', k));
        return { ...ln, body: tone(f(ln.body), it.dl, 0, it.dh), label: f(ln.label), accent: tone(f(ln.accent), 0, 0, it.dh * 0.5), ink: f('#2b2a33'), liquid: ln.liquid ? f(ln.liquid) : undefined, cap: ln.cap ? f(ln.cap) : undefined, lit: { key } };
    }

    // ------------------------------------------------------------------ the room
    function shell(g, c) {
        const T = tools(g, c), Z0 = -4, Z1 = FR.z;
        // ---- floor: pale lino in large tiles
        const fl = c.poly([[0, 0, Z0], [FAR, 0, Z0], [FAR, 0, Z1], [0, 0, Z1]]);
        if (fl.length > 2) {
            P.grade(g, fl, [W / 2, c.cy + 40], [W / 2, H + 80], ['#d3d8c6', '#c9ccb8', '#bfc0aa', '#b3b29c'], { seed: 'floor', dir: 0, streak: 1.2, len: 170, bw: 8, drift: 0.022, wob: 0 });
            g.save();
            P.path(g, fl);
            g.clip();
            // the fridges and the tubes in the floor: long soft reflections towards us
            for (let i = 0; i < FR.E.length - 1; i++) {
                const xa = FR.E[i] + 0.06, xb = FR.E[i + 1] - 0.06;
                const far = c.poly([[xa, -0.05, Z1], [xb, -0.05, Z1], [xb, -1.9, Z1], [xa, -1.9, Z1]]);
                const long = c.poly([[xa + 0.05, -0.05, Z1], [xb - 0.05, -0.05, Z1], [xb - 0.08, -3.4, Z1], [xa + 0.08, -3.4, Z1]]);
                if (far.length < 3) continue;
                const top = c.pt([(xa + xb) / 2, 0, Z1]), bot = c.pt([(xa + xb) / 2, -3.4, Z1]);
                P.soft(g, 7, (gg) => {
                    P.veil(gg, long, top, bot, '#e9f7ea', 0.5, 0);
                    P.veil(gg, far, top, c.pt([(xa + xb) / 2, -1.9, Z1]), '#f4fcf2', 0.55, 0.12);
                });
            }
            for (const x of TUBES.rows) for (const z of TUBES.z) {
                const a = c.P({ x, y: 0, z }), b = c.pt([x + 0.8, 0, z]), d = c.pt([x, 0, z + 0.8]);
                if (a.depth < 0.3) continue;
                P.glow(g, a.x, a.y, Math.abs(b[0] - a.x) * 1.3 + 4, Math.abs(d[1] - a.y) * 1.6 + 3, '#fafdf0', 0.3, 'screen');
            }
            // tile joints, ruled to the vanishing point with an unsteady hand
            for (let x = 0; x <= FAR; x += 0.5) T.L3([x, 0, Z0], [x, 0, Z1], '#9c9d89', 0.011, { n: 7, alpha: 0.6, seed: 'jx' + x, max: 3 });
            for (let z = Z0; z <= Z1; z += 0.5) T.L3([0, 0, z], [FAR, 0, z], '#9c9d89', 0.011, { n: 5, alpha: 0.6, seed: 'jz' + z, max: 3 });
            // scuffs and heel marks where people walk
            const r = P.rng('scuffs');
            for (let i = 0; i < 70; i++) {
                const x = 0.55 + r() * 0.9, z = -0.5 + r() * 6.6, dz = 0.05 + r() * 0.35, dx = (r() - 0.5) * 0.12, lightOne = r() < 0.3;
                T.L3([x, 0, z], [x + dx, 0, z + dz], lightOne ? '#e2e5d4' : '#8f907d', 0.008 + r() * 0.012, { alpha: 0.18 + r() * 0.22, seed: 'sc' + i, dry: 0.5, max: 4, min: 0.5 });
            }
            g.restore();
        }
        // ---- ceiling
        const ce = c.poly([[0, CEIL, Z0], [FAR, CEIL, Z0], [FAR, CEIL, Z1], [0, CEIL, Z1]]);
        if (ce.length > 2) {
            P.grade(g, ce, [W / 2, c.cy - 40], [W / 2, -120], ['#b4c0b3', '#c0cabc', '#cdd5c6', '#d8ddce'], { seed: 'ceil', dir: 0, streak: 1.1, len: 160, bw: 8, drift: 0.02, wob: 0 });
            g.save();
            P.path(g, ce);
            g.clip();
            for (let x = 0.35; x <= FAR; x += 0.6) T.L3([x, CEIL, Z0], [x, CEIL, Z1], '#a3ae9f', 0.008, { n: 6, alpha: 0.4, seed: 'cx' + x, max: 2.2 });
            for (let z = Z0; z <= Z1; z += 1.2) T.L3([0, CEIL, z], [FAR, CEIL, z], '#a3ae9f', 0.008, { n: 4, alpha: 0.4, seed: 'cz' + z, max: 2.2 });
            g.restore();
        }
    }
    // the tubes in their white channels, far ones first
    function tubes(g, c) {
        const T = tools(g, c), list = [];
        TUBES.rows.forEach((x, ri) => TUBES.z.forEach((z, zi) => list.push({ x, z, ri, zi, d: c.dist([x, TUBES.y, z]) })));
        list.sort((a, b) => b.d - a.d);
        for (const t of list) {
            const { x, z } = t, h = TUBES.len / 2;
            if (c.depth([x, CEIL, z - h]) < 0.2 && c.depth([x, CEIL, z + h]) < 0.2) continue;
            const m = c.P({ x, y: CEIL, z });
            if (m.depth > 0.3) P.glow(g, m.x, m.y, 1.5 * m.s, 0.55 * m.s, '#f4faea', 0.42, 'screen', T.ang([x, CEIL, z - h], [x, CEIL, z + h]));
            // the channel: its lit underside and the side that looks at us
            const sx = c.eye[0] < x ? -1 : 1;
            T.Q([[x - 0.065, 2.545, z - h - 0.04], [x + 0.065, 2.545, z - h - 0.04], [x + 0.065, 2.545, z + h + 0.04], [x - 0.065, 2.545, z + h + 0.04]], '#eef2e6', { seed: `ch${t.ri}/${t.zi}`, wob: 0.3, flat: true });
            T.Q([[x + sx * 0.065, 2.545, z - h - 0.04], [x + sx * 0.065, 2.545, z + h + 0.04], [x + sx * 0.065, CEIL, z + h + 0.04], [x + sx * 0.065, CEIL, z - h - 0.04]], '#c2cabd', { seed: `cs${t.ri}/${t.zi}`, wob: 0.3, flat: true });
            const zs = c.eye[2] < z ? -1 : 1;
            T.Q([[x - 0.065, 2.545, z + zs * (h + 0.04)], [x + 0.065, 2.545, z + zs * (h + 0.04)], [x + 0.065, CEIL, z + zs * (h + 0.04)], [x - 0.065, CEIL, z + zs * (h + 0.04)]], '#b3bcae', { seed: `ce${t.ri}/${t.zi}`, wob: 0.2, flat: true });
            const s = c.seg([x, TUBES.y, z - h], [x, TUBES.y, z + h]);
            if (s) P.tube(g, s[0], s[1], clamp(0.036 * c.scaleAt([x, TUBES.y, z]), 1.6, 26), { seed: 'tube' + t.ri + t.zi });
        }
    }

    // ------------------------------------------------------------------ the gondola
    function gondola(g, c, o = {}) {
        const XE = GON.x0 + (o.dx ?? 0), dx = o.dx ?? 0, mute = o.mute ?? 0, top = !!o.topOnly;
        const T = tools(g, c), S0 = stock().gond, S = dx ? S0.slice().reverse() : S0, eye = c.eye, xf0 = GON.x0 + dx, MID = GON.mid + dx;
        // the shade it throws on the floor at its foot
        const fa = c.pt([xf0, 0, 3]), fb = c.pt([xf0 - 0.42, 0, 3]);
        if (!top) P.veil(g, c.poly([[xf0, 0, GON.z0], [xf0, 0, GON.z1], [xf0 - 0.42, 0, GON.z1], [xf0 - 0.42, 0, GON.z0]]), fa, fb, '#5d5a4c', 0.5, 0);
        const order = [0, 1, 2, 3, 4].sort((a, b) => c.dist([xf0, 0.8, GON.z0 + (b + 0.5) * GON.bay]) - c.dist([xf0, 0.8, GON.z0 + (a + 0.5) * GON.bay]));
        const onShelf = (it, xf, y, row) => {
            const ln = it.ln, th = it.yaw, w = ln.w, h = ln.h * it.hk, d = ln.d;
            const eu = [-Math.sin(th), 0, -Math.cos(th)], ew = [Math.cos(th), 0, -Math.sin(th)];
            const cf = [xf + it.dx + row * (d + 0.02), y + 0.004, it.z];
            if (c.depth(cf) < 0.22) return;
            let o, U, V;
            const Wv = [ew[0] * d, 0, ew[2] * d];
            if (it.state === 'fallen' && row === 0) {
                o = [cf[0] - (eu[0] * h) / 2, cf[1] + w, cf[2] - (eu[2] * h) / 2];
                U = [0, -w, 0];
                V = [eu[0] * h, 0, eu[2] * h];
            } else {
                o = [cf[0] - (eu[0] * w) / 2, cf[1], cf[2] - (eu[2] * w) / 2];
                U = [eu[0] * w, 0, eu[2] * w];
                V = [0, h, 0];
            }
            const F = P.frame(c, o, U, V, Wv);
            if (T.out(F)) return;
            P.item(g, F, spec(c, ln, it, [cf[0], y + h * 0.5, it.z], row ? 0.6 : 1, 'left', mute), it.seed + '/r' + row + dx);
        };
        const bay = (b) => {
            const z0 = GON.z0 + b * GON.bay, z1 = z0 + GON.bay, zm = (z0 + z1) / 2;
            if (c.depth([xf0, 1, z0]) < 0.15 && c.depth([xf0, 1, z1]) < 0.15) return;
            const along = T.ang([xf0, 1, z0], [xf0, 1, z1]);
            // the back panel, in the shade of the shelves
            T.Q([[MID, 0.1, z0], [MID, 0.1, z1], [MID, GON.top, z1], [MID, GON.top, z0]], T.L('#5c574c', [MID, 0.8, zm]), { seed: 'g/back' + b, drift: 0.05, dir: along });
            // the slotted upright at the back, between this bay and the next
            const zu = eye[2] < zm ? z1 : z0;
            T.Q([[MID - 0.012, 0.1, zu - 0.016], [MID - 0.012, 0.1, zu + 0.016], [MID - 0.012, GON.top, zu + 0.016], [MID - 0.012, GON.top, zu - 0.016]], T.L('#9a968a', [MID, 0.8, zu]), { seed: 'g/up' + b, wob: 0.3, flat: true });
            for (let l = top ? 4 : 0; l < 5; l++) {
                const y = GON.Y[l], xf = l === 0 ? xf0 : xf0 + 0.04, yUp = l < 4 ? GON.Y[l + 1] : null, items = S[b][l];
                if (yUp !== null && eye[1] < yUp - 0.03) T.Q([[xf0 + 0.04, yUp - 0.03, z0], [xf0 + 0.04, yUp - 0.03, z1], [MID, yUp - 0.03, z1], [MID, yUp - 0.03, z0]], T.L('#7c786b', [xf0, yUp, zm], 'under', 1.5), { seed: `g/un${b}/${l}`, flat: true, wob: 0.3 });
                if (eye[1] > y) T.Q([[xf, y, z0], [xf, y, z1], [MID, y, z1], [MID, y, z0]], T.L('#a9a595', [xf, y, zm], 'top', 0.8), { seed: `g/deck${b}/${l}`, flat: true, wob: 0.3 });
                const far1st = items.slice().sort((p, q) => c.dist([xf, y, q.z]) - c.dist([xf, y, p.z]));
                if (items[0] && items[0].hang) {
                    // a peg rail under the shelf above: bags hanging in a row, small boxes below
                    const yr = yUp - 0.05;
                    T.L3([xf + 0.06, yr, z0 + 0.02], [xf + 0.06, yr, z1 - 0.02], '#d9d6c8', 0.012, { seed: `g/peg${b}`, n: 2 });
                    for (const it of far1st) {
                        if (it.state === 'gone') continue;
                        const ln = it.ln, o = [xf + 0.03 + it.dx * 0.5, yr - ln.h - 0.004, it.z + ln.w / 2];
                        if (c.depth(o) < 0.22) continue;
                        const F = P.frame(c, o, [0, 0, -ln.w], [Math.sin(it.yaw * 0.3) * ln.h, ln.h, 0], [ln.d, 0, 0]);
                        if (!T.out(F)) P.item(g, F, spec(c, ln, it, [o[0], yr - 0.08, it.z], 0.96, 'left'), it.seed);
                    }
                } else {
                    for (const it of far1st) if (it.state === 'gone' || it.state === 'fallen') onShelf({ ...it, state: 'up' }, xf, y, 1);
                    for (const it of far1st) if (it.state !== 'gone') onShelf(it, xf, y, 0);
                }
                // the soft shadow of the shelf above over the tops of the stock
                if (yUp !== null) {
                    const ys = yUp - 0.034, xs = xf + 0.035, a = c.pt([xs, ys, zm]), bb = c.pt([xs, ys - 0.17, zm]);
                    P.veil(g, c.poly([[xs, ys, z0], [xs, ys, z1], [xs, ys - 0.17, z1], [xs, ys - 0.17, z0]]), a, bb, '#24211e', 0.62, 0, { mid: 0.3 });
                }
                // the price rail: off-white enamel, a light cut in along its top, a dark under it
                const xr = xf - 0.004, ya = y - 0.04, yb = y + 0.006;
                T.Q([[xr, yb, z0], [xr, yb, z1], [xr, ya, z1], [xr, ya, z0]], T.L('#e6e3d3', [xr, y, zm]), { seed: `g/lip${b}/${l}`, wob: 0.35, streak: 0.7, drift: 0.02, dir: along, len: 60, bw: 3 });
                T.L3([xr, yb, z0], [xr, yb, z1], T.L('#fbfaf0', [xr, y, zm]), 0.007, { seed: `g/lt${b}/${l}`, n: 3, alpha: 0.95, max: 4 });
                T.L3([xr, ya, z0], [xr, ya, z1], '#5f5c50', 0.008, { seed: `g/ld${b}/${l}`, n: 3, alpha: 0.85, max: 4 });
                // a paper tag for every facing
                for (const it of items) {
                    const zc = it.z, tw = 0.023, xt = xr - 0.003;
                    const tl = c.P({ x: xt, y: y - 0.004, z: zc + tw }), tr = c.P({ x: xt, y: y - 0.004, z: zc - tw }), bl = c.P({ x: xt, y: y - 0.035, z: zc + tw }), br = c.P({ x: xt, y: y - 0.035, z: zc - tw });
                    if (tl.depth < 0.2 || tr.depth < 0.2 || Math.max(tl.x, tr.x) < -20 || Math.min(tl.x, tr.x) > W + 20) continue;
                    const tc = it.tagc < 0.6 ? '#f6f3e7' : it.tagc < 0.85 ? '#f1da6c' : '#f0aaa0', hp = bl.y - tl.y;
                    P.area(g, [[tl.x, tl.y], [tr.x, tr.y], [br.x, br.y], [bl.x, bl.y]], T.L(tc, [xt, y, zc]), { seed: it.seed + 't', wob: 0.25, flat: true });
                    if (hp > 11) {
                        const n = it.price.length + (hp > 30 ? 1 : 0), ux = (tr.x - tl.x) / (n * 1.08 + 0.3), uy = (tr.y - tl.y) / (n * 1.08 + 0.3);
                        P.letter(g, it.price + (hp > 30 ? '円' : ''), { o: [tl.x + ux * 0.25 + (bl.x - tl.x) * 0.16, tl.y + uy * 0.25 + hp * 0.16], u: [ux, uy], v: [(bl.x - tl.x) * 0.68, hp * 0.68] }, { col: it.tagc > 0.85 ? '#7a2a26' : '#3a3a42', w: clamp(hp * 0.075, 0.6, 2.4), seed: it.seed });
                    } else if (hp > 4) P.rule(g, [lerp(tl.x, tr.x, 0.2), (tl.y + bl.y) / 2], [lerp(tl.x, tr.x, 0.8), (tr.y + br.y) / 2], '#4a4a50', Math.max(0.6, hp * 0.22), { seed: 3, alpha: 0.8 });
                }
                // a wire fence in front of the bags
                if (l === 0 || l === 4) {
                    for (const dy of [0.045, 0.085]) T.L3([xr - 0.004, y + dy, z0 + 0.01], [xr - 0.004, y + dy, z1 - 0.01], '#f4f2e6', 0.005, { seed: `g/w${b}/${l}/${dy}`, n: 3, alpha: 0.92, min: 0.8, max: 3.2, dry: 0.05 });
                    for (let z = z0 + 0.03; z < z1; z += 0.14) T.L3([xr - 0.004, y, z], [xr - 0.004, y + 0.085, z], '#e9e7da', 0.004, { seed: `g/wp${b}/${l}/${z.toFixed(2)}`, alpha: 0.9, min: 0.7, max: 2.6 });
                }
            }
            if (top) return;
            // the kick plate
            T.Q([[xf0 + 0.02, 0, z0], [xf0 + 0.02, 0, z1], [xf0 + 0.02, 0.1, z1], [xf0 + 0.02, 0.1, z0]], T.L('#6a665a', [xf0, 0.05, zm]), { seed: 'g/kick' + b, drift: 0.04, dir: along, wob: 0.4 });
            T.L3([xf0 + 0.02, 0.1, z0], [xf0 + 0.02, 0.1, z1], '#3d3a33', 0.012, { seed: 'g/kl' + b, n: 3, alpha: 0.8 });
        };
        // the end panel that looks at us, if any: a pegboard of sweets
        const endPanel = (z, near) => {
            T.Q([[XE, 0, z], [XE + 0.9, 0, z], [XE + 0.9, GON.top, z], [XE, GON.top, z]], T.L('#d9d6c6', [MID, 0.8, z], 'side', 1.1), { seed: 'g/end' + z, drift: 0.03, dir: Math.PI / 2 });
            if (!near) return;
            const r = P.rng('endpegs'), names = ['gumi', 'ameh', 'mameh'];
            for (let row = 0; row < 3; row++) {
                const yt = 1.36 - row * 0.27;
                for (let i = 0; i < 6; i++) {
                    const ln = LINES[names[(i + row) % 3]], x = XE + 0.07 + i * 0.135 + (r() - 0.5) * 0.01;
                    if (r() < 0.1) continue;
                    const o = [x, yt - ln.h, z - 0.035], it = { dl: (r() - 0.5) * 0.05, dh: (r() - 0.5) * 12 };
                    T.L3([x + ln.w / 2, yt - 0.008, z], [x + ln.w / 2, yt - 0.012, z - 0.05], '#4a4842', 0.006, { seed: 'pg' + row + i });
                    const F = P.frame(c, o, [ln.w, 0, 0], [0, ln.h, 0], [0, 0, ln.d]);
                    if (!T.out(F)) P.item(g, F, spec(c, ln, it, [x, yt, z], 1, 'left'), 'endpeg' + row + '/' + i);
                }
            }
            const a = c.pt([XE + 0.06, 1.47, z - 0.004]), b2 = c.pt([XE + 0.14, 1.47, z - 0.004]), d = c.pt([XE + 0.06, 1.39, z - 0.004]);
            T.Q([[XE + 0.03, 1.385, z - 0.003], [XE + 0.5, 1.385, z - 0.003], [XE + 0.5, 1.48, z - 0.003], [XE + 0.03, 1.48, z - 0.003]], '#c9473a', { seed: 'endhead', flat: true, wob: 0.4 });
            P.letter(g, 'オカシ', { o: a, u: [b2[0] - a[0], b2[1] - a[1]], v: [d[0] - a[0], d[1] - a[1]] }, { col: '#f6eeda', w: clamp((d[1] - a[1]) * 0.12, 0.8, 5), seed: 'okashi', gap: 0.2 });
        };
        if (eye[2] > GON.z1 && !top) endPanel(GON.z1, false);
        for (const b of order) bay(b);
        if (top) return;
        if (eye[2] < GON.z0) endPanel(GON.z0, true);
        // the far end's corner post
        T.L3([xf0 + 0.02, 0, GON.z1], [xf0 + 0.02, GON.top, GON.z1], T.L('#d6d3c4', [xf0, 0.8, GON.z1]), 0.03, { seed: 'g/post', n: 2, max: 30 });
    }

    // ------------------------------------------------------------------ the fridges
    function fridge(g, c) {
        const T = tools(g, c), z = FR.z, S = stock().fridge;
        // (the wall behind and above them is painted by walls()); each door has a lit header
        // that names what is behind it
        const order = FR.E.slice(0, -1).map((_, i) => i).sort((a, b) => c.dist([(FR.E[b] + FR.E[b + 1]) / 2, 1, z]) - c.dist([(FR.E[a] + FR.E[a + 1]) / 2, 1, z]));
        const words = ['ミルク', 'コーヒー', 'ドリンク', 'ビール', 'ジュース', 'オチャ', 'ミルク', 'ドリンク'], wcol = ['#3f7fc0', '#8a4a2a', '#c9462f', '#b8862a', '#d9742e', '#3f7f4c', '#3f7fc0', '#c9462f'];
        for (const i of order) {
            const x0 = FR.E[i], x1 = FR.E[i + 1], xm = (x0 + x1) / 2, xa = x0 + 0.045, xb = x1 - 0.045;
            if (c.depth([xm, 1, z]) < 0.3) continue;
            // inside: the lit back, brightest at the top
            const ins = c.poly([[xa, FR.y0, z], [xb, FR.y0, z], [xb, FR.y1, z], [xa, FR.y1, z]]);
            if (ins.length < 3) continue;
            P.grade(g, ins, c.pt([xm, FR.y1, z]), c.pt([xm, FR.y0, z]), ['#f4fbef', '#e9f6e8', '#dceedd', '#d0e6d4'], { seed: 'fr/in' + i, dir: 0, streak: 0.6, drift: 0.015, wob: 0.3 });
            for (const xs of [xa, xb - 0.03]) T.Q([[xs, FR.y0, z + 0.01], [xs + 0.03, FR.y0, z + 0.01], [xs + 0.03, FR.y1, z + 0.01], [xs, FR.y1, z + 0.01]], '#fbfff6', { seed: 'fr/strip' + i + xs, flat: true, wob: 0.3 });
            for (let l = 0; l < FR.Y.length; l++) {
                const y = FR.Y[l], items = S[i][l], yUp = l < FR.Y.length - 1 ? FR.Y[l + 1] : FR.y1;
                // the rows standing behind the front one: a band of their colours in the cold light
                let run = null;
                const flush = () => {
                    if (!run) return;
                    T.Q([[run.a, y, z + 0.16], [run.b, y, z + 0.16], [run.b, y + run.h * 0.93, z + 0.16], [run.a, y + run.h * 0.93, z + 0.16]], mix(lit(c, run.col, [xm, y, z], 'front', 0.8), '#b9d2c2', 0.35), { seed: `fr/bk${i}/${l}/${run.a.toFixed(2)}`, flat: true, wob: 0.5 });
                    run = null;
                };
                for (const it of items) {
                    if (run && run.ln !== it.ln) flush();
                    if (!run) run = { ln: it.ln, a: it.z - it.ln.w / 2, b: it.z + it.ln.w / 2, h: it.ln.h, col: it.ln.body };
                    run.b = it.z + it.ln.w / 2;
                }
                flush();
                for (const it of items) {
                    if (it.state === 'gone') continue;
                    const ln = it.ln, o = [it.z - ln.w / 2, y + 0.004, z + 0.05 + it.dx * 0.5];
                    const F = P.frame(c, o, [ln.w, 0, 0], [0, ln.h * it.hk, 0], [0, 0, ln.d]);
                    if (!T.out(F)) P.item(g, F, spec(c, ln, it, [it.z, 1.4, z - 0.6], 1.04, it.z - xa < xb - it.z ? 'left' : 'right'), it.seed);
                }
                // the shade under the shelf above, the wire shelf's white edge, its tags
                const a = c.pt([xm, yUp - 0.02, z + 0.04]), b = c.pt([xm, yUp - 0.1, z + 0.04]);
                P.veil(g, c.poly([[xa, yUp - 0.02, z + 0.04], [xb, yUp - 0.02, z + 0.04], [xb, yUp - 0.1, z + 0.04], [xa, yUp - 0.1, z + 0.04]]), a, b, '#4f6a5c', 0.42, 0);
                T.L3([xa, y, z + 0.03], [xb, y, z + 0.03], '#fafdf4', 0.012, { seed: `fr/sh${i}/${l}`, alpha: 0.95, max: 6 });
                T.L3([xa, y - 0.02, z + 0.03], [xb, y - 0.02, z + 0.03], '#8fa597', 0.006, { seed: `fr/sd${i}/${l}`, alpha: 0.8, max: 3 });
                for (let k = 0; k < items.length; k += 2) {
                    const it = items[k], q = c.poly([[it.z - 0.018, y - 0.004, z + 0.028], [it.z + 0.018, y - 0.004, z + 0.028], [it.z + 0.018, y - 0.03, z + 0.028], [it.z - 0.018, y - 0.03, z + 0.028]]);
                    if (q.length > 2) P.area(g, q, it.tagc < 0.7 ? '#f8f6ea' : '#f2dc70', { seed: it.seed + 't', flat: true, wob: 0.2 });
                }
            }
            // the glass: a cold veil and two slanting reflections
            P.veil(g, ins, c.pt([xm, FR.y1, z]), c.pt([xm, FR.y0, z]), '#eefaf0', 0.1, 0.02);
            const gl = (u0, u1, v0, v1, al) => P.veil(g, c.poly([[lerp(xa, xb, u0), lerp(FR.y0, FR.y1, v1), z], [lerp(xa, xb, u1), lerp(FR.y0, FR.y1, v1), z], [lerp(xa, xb, u1 - 0.32), lerp(FR.y0, FR.y1, v0), z], [lerp(xa, xb, u0 - 0.32), lerp(FR.y0, FR.y1, v0), z]]), c.pt([xm, lerp(FR.y0, FR.y1, v1), z]), c.pt([xm, lerp(FR.y0, FR.y1, v0), z]), '#ffffff', al, 0, { wob: 0.6, seed: 'fr/gl' + i + u0 });
            gl(0.5, 0.66, 0.42, 1, 0.2);
            gl(0.74, 0.79, 0.5, 1, 0.14);
            // the frame, dark against the light inside, with the light catching its inner edges
            const fc = T.L('#59605b', [xm, 1, z - 0.3]);
            const bar = (ax, ay, bx, by, sd) => T.Q([[ax, ay, z], [bx, ay, z], [bx, by, z], [ax, by, z]], fc, { seed: 'fr/bar' + i + sd, wob: 0.4, flat: true });
            bar(x0, FR.y0 - 0.04, x0 + 0.045, FR.y1 + 0.04, 'l');
            bar(x1 - 0.045, FR.y0 - 0.04, x1, FR.y1 + 0.04, 'r');
            bar(x0, FR.y1, x1, FR.y1 + 0.045, 't');
            bar(x0, FR.y0 - 0.045, x1, FR.y0, 'b');
            T.L3([xa, FR.y0, z], [xa, FR.y1, z], '#e4f4e6', 0.008, { seed: 'fr/e1' + i, alpha: 0.85, max: 4 });
            T.L3([xb, FR.y0, z], [xb, FR.y1, z], '#e4f4e6', 0.008, { seed: 'fr/e2' + i, alpha: 0.85, max: 4 });
            T.L3([xa, FR.y1, z], [xb, FR.y1, z], '#2f3431', 0.01, { seed: 'fr/e3' + i, alpha: 0.8, max: 4 });
            T.L3([x0, FR.y0 - 0.04, z], [x0, FR.y1 + 0.04, z], '#343a36', 0.007, { seed: 'fr/e4' + i, alpha: 0.9, max: 3 });
            // the handle and its reflection in the glass
            const hx = i % 2 === 0 ? x1 - 0.12 : x0 + 0.12;
            T.L3([hx + (i % 2 === 0 ? -0.03 : 0.03), 0.88, z], [hx + (i % 2 === 0 ? -0.03 : 0.03), 1.3, z], '#3c4a44', 0.02, { seed: 'fr/hr' + i, alpha: 0.3, max: 12 });
            for (const hy of [0.9, 1.3]) T.L3([hx, hy, z], [hx, hy, z - 0.045], '#2c302e', 0.016, { seed: 'fr/hs' + i + hy, max: 10 });
            T.L3([hx, 0.86, z - 0.045], [hx, 1.34, z - 0.045], '#2c302e', 0.026, { seed: 'fr/h' + i, max: 16, dry: 0, n: 2 });
            T.L3([hx - 0.006, 0.88, z - 0.05], [hx - 0.006, 1.32, z - 0.05], '#dff0e2', 0.006, { seed: 'fr/hh' + i, alpha: 0.9, max: 4, n: 2 });
            // the header: a light box with a word on it
            const hd = c.poly([[x0, FR.y1 + 0.045, z - 0.02], [x1, FR.y1 + 0.045, z - 0.02], [x1, FR.head, z - 0.02], [x0, FR.head, z - 0.02]]);
            if (hd.length > 2) {
                P.grade(g, hd, c.pt([xm, FR.head, z]), c.pt([xm, FR.y1, z]), ['#e4eedc', '#eef6e6', '#f3faec'], { seed: 'fr/hd' + i, dir: 0, drift: 0.015, streak: 0.5, wob: 0.4 });
                const wd = words[i % words.length], n = [...wd].length, ch = 0.11, tw = n * ch * 1.08, tl = c.pt([xm - tw / 2, FR.head - 0.045, z - 0.021]), tr = c.pt([xm - tw / 2 + ch, FR.head - 0.045, z - 0.021]), bl = c.pt([xm - tw / 2, FR.head - 0.045 - ch, z - 0.021]);
                P.letter(g, wd, { o: tl, u: [tr[0] - tl[0], tr[1] - tl[1]], v: [bl[0] - tl[0], bl[1] - tl[1]] }, { col: wcol[i % wcol.length], w: clamp((bl[1] - tl[1]) * 0.13, 0.7, 6), seed: 'fr/w' + i });
                T.L3([x0, FR.head, z - 0.02], [x1, FR.head, z - 0.02], '#8f9a8c', 0.01, { seed: 'fr/ht' + i, alpha: 0.8, max: 4 });
                T.L3([x0, FR.y1 + 0.045, z - 0.02], [x0, FR.head, z - 0.02], '#9aa697', 0.006, { seed: 'fr/hv' + i, alpha: 0.7, max: 3 });
            }
            // the grille at its foot
            T.Q([[x0, 0, z - 0.02], [x1, 0, z - 0.02], [x1, FR.y0 - 0.045, z - 0.02], [x0, FR.y0 - 0.045, z - 0.02]], T.L('#474b47', [xm, 0.05, z - 0.4]), { seed: 'fr/gr' + i, flat: true, wob: 0.4 });
            for (let k = 1; k < 3; k++) T.L3([x0 + 0.03, k * 0.03, z - 0.021], [x1 - 0.03, k * 0.03, z - 0.021], '#2a2d2b', 0.006, { seed: 'fr/gs' + i + k, alpha: 0.8, max: 3 });
            // its glow in the air in front of it
            const m = c.P({ x: xm, y: 1.05, z });
            P.glow(g, m.x, m.y, 0.75 * m.s, 1.25 * m.s, '#dff6e6', 0.11, 'screen');
        }
    }

    // ------------------------------------------------------------------ walls
    function walls(g, c) {
        const T = tools(g, c);
        // the back wall (the fridges stand against its window end; beyond them it is plain) and
        // the far wall
        const bw = c.poly([[0, 0, FR.z], [FAR, 0, FR.z], [FAR, CEIL, FR.z], [0, CEIL, FR.z]]);
        if (bw.length > 2) P.grade(g, bw, c.pt([4, CEIL, FR.z]), c.pt([4, 0.8, FR.z]), ['#bcc2ad', '#c6c9b3', '#cdceb8', '#c6c5ae'], { seed: 'wall/back', dir: 0, streak: 1.1, drift: 0.022, len: 120 });
        const fw = c.poly([[FAR, 0, -4], [FAR, 0, FR.z], [FAR, CEIL, FR.z], [FAR, CEIL, -4]]);
        if (fw.length > 2) P.grade(g, fw, c.pt([FAR, CEIL, 3]), c.pt([FAR, 0.8, 3]), ['#c0c6b1', '#cacdb7', '#d0d1bb', '#c8c7b0'], { seed: 'wall/far', dir: 0, streak: 1.1, drift: 0.022, len: 120 });
        // the corner where they meet, a little darker
        const k0 = c.pt([FAR, 1.8, FR.z]), k1 = c.pt([FAR - 0.9, 1.8, FR.z]), k2 = c.pt([FAR, 1.8, FR.z - 0.9]);
        P.veil(g, c.poly([[FAR, 0, FR.z], [FAR - 0.9, 0, FR.z], [FAR - 0.9, CEIL, FR.z], [FAR, CEIL, FR.z]]), k0, k1, '#7f8a7a', 0.3, 0);
        P.veil(g, c.poly([[FAR, 0, FR.z], [FAR, 0, FR.z - 0.9], [FAR, CEIL, FR.z - 0.9], [FAR, CEIL, FR.z]]), k0, k2, '#7f8a7a', 0.3, 0);
        // the store's band under the ceiling: jade over a mustard line
        for (const [a, b] of [[[0, 0, FR.z], [FAR, 0, FR.z]], [[FAR, 0, FR.z], [FAR, 0, -4]]]) {
            const q = (y0, y1) => [[a[0], y0, a[2]], [b[0], y0, b[2]], [b[0], y1, b[2]], [a[0], y1, a[2]]], mid = [(a[0] + b[0]) / 2, 2.45, (a[2] + b[2]) / 2];
            T.Q(q(2.4, 2.53), T.L('#6aa08c', mid, 'front', 0.95), { seed: 'band' + a[0], drift: 0.03, dir: T.ang(a, b), wob: 0.4, streak: 0.8 });
            T.Q(q(2.35, 2.375), T.L('#d2a640', mid, 'front', 0.95), { seed: 'bandm' + a[0], flat: true, wob: 0.3 });
            T.L3([a[0], 2.53, a[2]], [b[0], 2.53, b[2]], '#8fc0aa', 0.006, { seed: 'bandl' + a[0], n: 3, alpha: 0.8, max: 2.4 });
        }
        // wall shelving on the far wall under a white canopy: only its top row can be seen
        // over the gondolas
        const xs = FAR - 0.4, S = stock().farw[0];
        T.Q([[xs, 1.52, -2], [xs, 1.52, FR.z], [FAR, 1.52, FR.z], [FAR, 1.52, -2]], T.L('#9f9c8e', [xs, 1.5, 3], 'top', 0.8), { seed: 'fw/deck', flat: true });
        for (const it of S.slice().sort((p, q) => c.dist([xs, 1.6, q.z]) - c.dist([xs, 1.6, p.z]))) {
            if (it.state === 'gone') continue;
            const ln = it.ln, o = [xs + 0.03, 1.523, it.z + ln.w / 2];
            if (c.depth(o) < 0.3) continue;
            const F = P.frame(c, o, [0, 0, -ln.w], [0, ln.h * it.hk, 0], [ln.d, 0, 0]);
            if (!T.out(F)) P.item(g, F, spec(c, ln, it, [xs, 1.6, it.z], 0.92, 'left', 0.3), it.seed);
        }
        T.Q([[xs - 0.004, 1.48, -2], [xs - 0.004, 1.48, FR.z], [xs - 0.004, 1.525, FR.z], [xs - 0.004, 1.525, -2]], T.L('#dedbcc', [xs, 1.5, 3]), { seed: 'fw/lip', flat: true, wob: 0.3 });
        T.Q([[xs - 0.05, 1.86, -2], [xs - 0.05, 1.86, FR.z], [xs - 0.05, 1.98, FR.z], [xs - 0.05, 1.98, -2]], T.L('#e3e1d2', [xs, 1.9, 3]), { seed: 'fw/canopy', drift: 0.02, wob: 0.4, streak: 0.6 });
        T.L3([xs - 0.05, 1.86, -2], [xs - 0.05, 1.86, FR.z], '#f6f8ec', 0.012, { seed: 'fw/cl', n: 4, alpha: 0.9, max: 3 });
    }

    // ------------------------------------------------------------------ the street
    // What the front window shows at night: far facades with a few lit windows, the video
    // shop's sign, a street lamp, the road, the pavement lit by the store. Dark blue and
    // warm lights; everything through the same camera.
    function outside(g, c) {
        const T = tools(g, c), r = P.rng('street'), XF = -11.2;
        P.grade(g, [[-20, -20], [W + 20, -20], [W + 20, H + 20], [-20, H + 20]], [W / 2, c.cy - 620], [W / 2, c.cy + 20], ['#0e1430', '#121a39', '#172143', '#1f294d', '#2b2f57', '#383458'], { seed: 'sky', dir: 0.03, streak: 1, len: 200, bw: 10, wob: 0, drift: 0.02 });
        // ground: far pavement, road, near pavement
        const ground = (x0, x1, y, col, seed) => {
            const q = c.poly([[x0, y, -60], [x1, y, -60], [x1, y, 110], [x0, y, 110]]);
            if (q.length > 2) P.area(g, q, col, { seed, dir: 0, drift: 0.03, len: 120, wob: 0 });
            return q;
        };
        ground(XF, -9, -0.02, '#2b3050', 'st/farpave');
        ground(-9, -2.6, -0.12, '#22263f', 'st/road');
        ground(-2.6, 0, -0.02, '#3a4058', 'st/pave');
        T.L3([-9, -0.02, -60], [-9, -0.02, 110], '#5a6082', 0.1, { seed: 'st/k1', n: 9, alpha: 0.7, max: 4 });
        T.L3([-2.6, -0.02, -60], [-2.6, -0.02, 110], '#6a7090', 0.12, { seed: 'st/k2', n: 9, alpha: 0.8, max: 6 });
        for (let z = -58; z < 110; z += 5.2) T.L3([-5.8, -0.12, z], [-5.8, -0.12, z + 2.4], '#8a8fa8', 0.12, { seed: 'st/lane' + z, alpha: 0.55, max: 5, dry: 0.3 });
        // the store's own light on the pavement, pane by pane
        for (let i = 0; i < WIN.mull.length - 1; i++) {
            const z0 = WIN.mull[i] + 0.12, z1 = WIN.mull[i + 1] - 0.12, a = c.pt([-0.05, 0, (z0 + z1) / 2]), b = c.pt([-2.5, 0, (z0 + z1) / 2]);
            P.veil(g, c.poly([[-0.05, -0.015, z0], [-0.05, -0.015, z1], [-2.5, -0.015, z1 + 0.5], [-2.5, -0.015, z0 - 0.5]]), a, b, '#d6dcc6', 0.5, 0.04, { wob: 0.8, seed: 'st/spill' + i });
        }
        // the far facades, far ones first
        const blds = [];
        for (let z = -60; z < 110;) {
            const w = 4.6 + r() * 4.2;
            blds.push({ z0: z, z1: z + w, h: 5.6 + Math.floor(r() * 3) * 2.8 + r() * 0.9, col: ['#1a2140', '#1f2748', '#171c37', '#232646', '#1c2444'][Math.floor(r() * 5)], id: blds.length, shop: r() });
            z += w + (r() < 0.25 ? 1.1 : 0.04);
        }
        blds.sort((a, b) => c.dist([XF, 3, (b.z0 + b.z1) / 2]) - c.dist([XF, 3, (a.z0 + a.z1) / 2]));
        for (const b of blds) {
            const zm = (b.z0 + b.z1) / 2;
            if (c.depth([XF, 2, b.z0]) < 0.5 && c.depth([XF, 2, b.z1]) < 0.5) continue;
            // the side that looks at us, then the front
            const zs = c.eye[2] < zm ? b.z0 : b.z1;
            T.Q([[XF, -0.1, zs], [XF - 7, -0.1, zs], [XF - 7, b.h, zs], [XF, b.h, zs]], mul(b.col, 0.8), { seed: 'bs' + b.id, flat: true, wob: 0.5 });
            T.Q([[XF, -0.1, b.z0], [XF, -0.1, b.z1], [XF, b.h, b.z1], [XF, b.h, b.z0]], b.col, { seed: 'bf' + b.id, drift: 0.035, dir: Math.PI / 2, wob: 0.6, len: 60 });
            T.L3([XF, b.h, b.z0], [XF, b.h, b.z1], '#46507a', 0.07, { seed: 'br' + b.id, alpha: 0.7, max: 3 });
            // windows: most dark, a few lit; fewer on the side of the frame kept calm (z < −6)
            for (let fy = 3.2; fy + 1.3 < b.h; fy += 2.8) for (let wz = b.z0 + 0.7; wz + 1.3 < b.z1; wz += 1.95) {
                const u = r(), litw = u < (zm < -6 ? 0.07 : 0.3), q = [[XF + 0.02, fy, wz], [XF + 0.02, fy, wz + 1.2], [XF + 0.02, fy + 1.05, wz + 1.2], [XF + 0.02, fy + 1.05, wz]];
                const wc = litw ? ['#e6c46e', '#d8dcc0', '#7f9fc4', '#e9b070'][Math.floor(r() * 4)] : tone(b.col, 0.035, -0.2);
                T.Q(q, wc, { seed: 'bw' + b.id + fy + wz.toFixed(1), flat: true, wob: 0.4 });
                if (litw) {
                    T.Q([[XF + 0.03, fy, wz + 0.62], [XF + 0.03, fy, wz + 1.2], [XF + 0.03, fy + 1.05, wz + 1.2], [XF + 0.03, fy + 1.05, wz + 0.62]], mul(wc, 0.72), { seed: 'bc' + b.id + fy + wz.toFixed(1), flat: true, wob: 0.3 });
                    const m = c.P({ x: XF, y: fy + 0.5, z: wz + 0.6 });
                    P.glow(g, m.x, m.y, 1.5 * m.s, 1.3 * m.s, wc, 0.16, 'screen');
                }
                T.L3([XF + 0.03, fy, wz + 0.6], [XF + 0.03, fy + 1.05, wz + 0.6], b.col, 0.05, { seed: 'bx' + b.id + fy + wz.toFixed(1), max: 2, alpha: 0.9 });
            }
            // the ground floor: a shutter down
            if (b.z1 - b.z0 > 5 && !(b.z0 < -4.4 && b.z1 > -4.4)) {
                T.Q([[XF + 0.02, 0, b.z0 + 0.6], [XF + 0.02, 0, b.z1 - 0.6], [XF + 0.02, 2.5, b.z1 - 0.6], [XF + 0.02, 2.5, b.z0 + 0.6]], tone(b.col, 0.03, -0.3), { seed: 'bsh' + b.id, flat: true, wob: 0.5 });
                for (let y = 0.3; y < 2.5; y += 0.3) T.L3([XF + 0.03, y, b.z0 + 0.6], [XF + 0.03, y, b.z1 - 0.6], tone(b.col, -0.03), 0.03, { seed: 'bsl' + b.id + y, alpha: 0.7, max: 1.6 });
            }
        }
        // the video shop across the road: its lit front and its sign, ビデオ
        T.Q([[XF + 0.03, 0.25, -5.9], [XF + 0.03, 0.25, -3.1], [XF + 0.03, 2.25, -3.1], [XF + 0.03, 2.25, -5.9]], '#d9b566', { seed: 'vshop', drift: 0.05, dir: 0, wob: 0.6 });
        for (let k = 0; k < 7; k++) T.Q([[XF + 0.04, 0.5 + (k % 2) * 0.75, -5.75 + k * 0.38], [XF + 0.04, 0.5 + (k % 2) * 0.75, -5.45 + k * 0.38], [XF + 0.04, 1.1 + (k % 2) * 0.75, -5.45 + k * 0.38], [XF + 0.04, 1.1 + (k % 2) * 0.75, -5.75 + k * 0.38]], ['#8a4a3a', '#3f5f8a', '#5a7a4a', '#a8823a'][k % 4], { seed: 'vposter' + k, flat: true, wob: 0.4 });
        T.Q([[XF + 0.05, 2.25, -6.1], [XF + 0.05, 2.25, -2.9], [XF + 0.05, 2.75, -2.9], [XF + 0.05, 2.75, -6.1]], '#3d2f56', { seed: 'vawn', flat: true, wob: 0.5 });
        const vm = c.P({ x: XF, y: 1.2, z: -4.5 });
        if (vm.depth > 1) P.glow(g, vm.x, vm.y, 3.4 * vm.s, 2.2 * vm.s, '#e9b866', 0.22, 'screen');
        const sz0 = -4.25, sz1 = -4.95, sy0 = 2.9, sy1 = 5.1, sx = XF + 0.3;
        const sm = c.P({ x: sx, y: (sy0 + sy1) / 2, z: (sz0 + sz1) / 2 });
        if (sm.depth > 1) {
            P.glow(g, sm.x, sm.y, 2.2 * sm.s, 2.6 * sm.s, '#f0608a', 0.3, 'screen');
            T.Q([[sx, sy0, sz0], [sx, sy0, sz1], [sx, sy1, sz1], [sx, sy1, sz0]], '#d8456e', { seed: 'vsign', drift: 0.04, wob: 0.5, dir: Math.PI / 2 });
            T.Q([[sx + 0.01, sy0 + 0.08, sz0 - 0.07], [sx + 0.01, sy0 + 0.08, sz1 + 0.07], [sx + 0.01, sy1 - 0.08, sz1 + 0.07], [sx + 0.01, sy1 - 0.08, sz0 - 0.07]], '#ef6f8f', { seed: 'vsign2', flat: true, wob: 0.4 });
            const ch = (sy1 - sy0 - 0.3) / 3.2, tl = c.pt([sx + 0.02, sy1 - 0.15, sz0 - 0.1]), tr = c.pt([sx + 0.02, sy1 - 0.15, sz0 - 0.1 - 0.5]), bl = c.pt([sx + 0.02, sy1 - 0.15 - ch, sz0 - 0.1]);
            P.letter(g, 'ビデオ', { o: tl, u: [tr[0] - tl[0], tr[1] - tl[1]], v: [bl[0] - tl[0], bl[1] - tl[1]] }, { col: '#fff4dc', w: clamp(Math.abs(bl[1] - tl[1]) * 0.14, 1, 8), vertical: true, seed: 'bideo', gap: 0.06 });
        }
        // a vending machine glowing on the far pavement
        const vz = 0.35, vq = c.P({ x: XF + 0.6, y: 0.9, z: vz });
        if (vq.depth > 1) {
            P.glow(g, vq.x, vq.y, 1.8 * vq.s, 2 * vq.s, '#bfe6f0', 0.28, 'screen');
            T.Q([[XF + 0.75, -0.02, vz - 0.5], [XF + 0.75, -0.02, vz + 0.5], [XF + 0.75, 1.8, vz + 0.5], [XF + 0.75, 1.8, vz - 0.5]], '#dcebea', { seed: 'vend', drift: 0.03, wob: 0.5 });
            T.Q([[XF + 0.76, 1.5, vz - 0.5], [XF + 0.76, 1.5, vz + 0.5], [XF + 0.76, 1.8, vz + 0.5], [XF + 0.76, 1.8, vz - 0.5]], '#c9463c', { seed: 'vendt', flat: true, wob: 0.4 });
            T.Q([[XF + 0.76, -0.02, vz - 0.5], [XF + 0.76, -0.02, vz + 0.5], [XF + 0.76, 0.55, vz + 0.5], [XF + 0.76, 0.55, vz - 0.5]], '#8fa6b8', { seed: 'vendb', flat: true, wob: 0.4 });
            for (let row = 0; row < 3; row++) for (let k = 0; k < 7; k++) {
                const q = c.P({ x: XF + 0.77, y: 0.72 + row * 0.26, z: vz - 0.4 + k * 0.133 });
                P.dab(g, q.x, q.y, 0.085 * q.s, 0.17 * q.s, 0, ['#c9463c', '#3f7fae', '#e3b84a', '#4f8a5a', '#e58a2e', '#6a4a8a'][(k + row * 2) % 6], { seed: 'vc' + row + k });
            }
        }
        // street lamps along the far kerb, warm
        for (const z of [-5, 15, 35, 55, 75]) {
            const top = c.P({ x: -8.2, y: 4.45, z });
            if (top.depth < 1) continue;
            const gr = c.P({ x: -8.6, y: 0, z });
            P.glow(g, gr.x, gr.y, 4.2 * gr.s, 0.9 * gr.s, '#d9a45c', 0.26, 'screen');
            T.L3([-9.2, 0, z], [-9.2, 4.6, z], '#3b3f5c', 0.11, { seed: 'lp' + z, n: 3, max: 5 });
            T.L3([-9.2, 4.6, z], [-8.1, 4.55, z], '#3b3f5c', 0.08, { seed: 'la' + z, max: 4 });
            P.glow(g, top.x, top.y, 2.6 * top.s, 2.6 * top.s, '#f0b866', 0.34, 'screen');
            P.glow(g, top.x, top.y, 0.8 * top.s, 0.8 * top.s, '#ffe2a8', 0.7, 'screen');
            P.dab(g, top.x, top.y, Math.max(3, 0.42 * top.s), Math.max(2, 0.2 * top.s), 0, '#fff0c8', { seed: 'lh' + z });
        }
        // power poles along the near kerb, and their wires
        const poles = [-18, -4, 10, 24, 38, 52];
        for (const z of poles) {
            if (c.depth([-2.85, 3, z]) < 0.6) continue;
            T.Q([[-2.85, 0, z - 0.14], [-2.85, 0, z + 0.14], [-2.85, 9, z + 0.14], [-2.85, 9, z - 0.14]], '#171b30', { seed: 'pole' + z, flat: true, wob: 0.5 });
            T.L3([-2.84, 0, z + (c.eye[2] > z ? 0.11 : -0.11)], [-2.84, 9, z + (c.eye[2] > z ? 0.11 : -0.11)], '#59607c', 0.05, { seed: 'polel' + z, n: 3, alpha: 0.7, max: 5 });
            T.L3([-3.6, 7.6, z], [-2.1, 7.6, z], '#171b30', 0.09, { seed: 'arm' + z, max: 5 });
        }
        for (let i = 0; i < poles.length - 1; i++) for (const [x, y] of [[-3.5, 7.7], [-2.2, 7.7], [-2.85, 8.9]]) {
            let prev = null;
            for (let k = 0; k <= 8; k++) {
                const u = k / 8, p = [x, y - 0.55 * 4 * u * (1 - u), lerp(poles[i], poles[i + 1], u)];
                if (prev) T.L3(prev, p, '#0f1326', 0.025, { seed: 'wire' + i + x + k, max: 2, min: 0.6, over: 0.5 });
                prev = p;
            }
        }
    }
    // The front window and its wall. The street is painted through the panes; then what
    // the glass itself carries: the tubes' reflections, paper taped inside.
    function windowWall(g, c) {
        const T = tools(g, c), M = WIN.mull;
        const panes = [];
        for (let i = 0; i < M.length - 1; i++) {
            const q = c.poly([[0, WIN.y0, M[i] + 0.03], [0, WIN.y0, M[i + 1] - 0.03], [0, WIN.y1, M[i + 1] - 0.03], [0, WIN.y1, M[i] + 0.03]]);
            if (q.length > 2) panes.push(q);
        }
        if (panes.length) {
            g.save();
            g.beginPath();
            for (const q of panes) {
                g.moveTo(q[0][0], q[0][1]);
                for (let k = 1; k < q.length; k++) g.lineTo(q[k][0], q[k][1]);
                g.closePath();
            }
            g.clip();
            outside(g, c);
            // the store in the glass: the tubes as soft streaks, a faint haze of its light
            P.soft(g, 3.5, (gg) => {
                for (const x of TUBES.rows.slice(0, 2)) for (const z of TUBES.z) {
                    const s = c.seg([-x, TUBES.y, z - 0.6], [-x, TUBES.y, z + 0.6]);
                    if (s) P.rule(gg, s[0], s[1], '#dcebdc', clamp(0.05 * c.scaleAt([-x, TUBES.y, z]), 2, 30), { seed: 'refl' + x + z, alpha: x < 1 ? 0.26 : 0.14, dry: 0 });
                }
            });
            P.veil(g, [[0, 0], [W, 0], [W, H], [0, H]], [W / 2, c.cy - 500], [W / 2, c.cy + 200], '#b7c8c4', 0.1, 0.02);
            // posters taped inside, seen from behind: paper with the lettering showing through
            const poster = (z0, z1, y0, y1, word, ink, seed, extra) => {
                const x = 0.006, q = c.poly([[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]]);
                if (q.length < 3 || c.depth([x, y0, z0]) < 0.25) return;
                P.area(g, q, T.L('#d9d6c3', [x, (y0 + y1) / 2, z0], 'front', 0.98), { seed, drift: 0.03, wob: 0.7, dir: Math.PI / 2, streak: 0.7 });
                // read from the street the word runs towards −z; from here it shows reversed
                const n = [...word].length, w = Math.abs(z1 - z0), zr = Math.max(z0, z1), cw = Math.min((w * 0.84) / (n * 1.1), (y1 - y0) * 0.36);
                const tl = c.pt([x, y1 - (y1 - y0) * 0.14, zr - w * 0.08]), tr = c.pt([x, y1 - (y1 - y0) * 0.14, zr - w * 0.08 - cw]), bl = c.pt([x, y1 - (y1 - y0) * 0.14 - cw * 1.15, zr - w * 0.08]);
                P.letter(g, word, { o: tl, u: [tr[0] - tl[0], tr[1] - tl[1]], v: [bl[0] - tl[0], bl[1] - tl[1]] }, { col: ink, w: clamp(Math.abs(bl[1] - tl[1]) * 0.15, 0.8, 9), alpha: 0.34, seed, gap: 0.1 });
                const yb = y1 - (y1 - y0) * 0.14 - cw * 1.15 - (y1 - y0) * 0.08;
                T.Q([[x, y0 + (y1 - y0) * 0.1, zr - w * 0.12], [x, y0 + (y1 - y0) * 0.1, zr - w * 0.88], [x, yb, zr - w * 0.88], [x, yb, zr - w * 0.12]], mix('#d9d6c3', ink, 0.16), { seed: seed + 'b', flat: true, wob: 0.6 });
                if (extra) {
                    const e0 = c.pt([x, yb - 0.02, zr - w * 0.2]), e1 = c.pt([x, yb - 0.02, zr - w * 0.2 - cw * 0.6]), e2 = c.pt([x, yb - 0.02 - cw * 0.7, zr - w * 0.2]);
                    P.letter(g, extra, { o: e0, u: [e1[0] - e0[0], e1[1] - e0[1]], v: [e2[0] - e0[0], e2[1] - e0[1]] }, { col: '#5a5a66', w: clamp(Math.abs(e2[1] - e0[1]) * 0.14, 0.7, 6), alpha: 0.3, seed: seed + 'e' });
                }
                // tape at the corners, the lower edge lifting a little
                for (const [yy, zz] of [[y1, z0], [y1, z1], [y0, z0], [y0, z1]]) {
                    const t = c.P({ x: x + 0.002, y: yy, z: zz });
                    P.dab(g, t.x, t.y, 0.06 * t.s, 0.028 * t.s, ((zz === z0) === (yy === y1) ? 1 : -1) * 0.7, '#e6dca4', { seed: seed + yy + zz, alpha: 0.75 });
                }
                T.L3([x, y0, z0], [x, y0, z1], '#8f8d7e', 0.006, { seed: seed + 'l', alpha: 0.7, max: 3 });
                T.L3([x, y1, z0], [x, y1, z1], '#efece0', 0.005, { seed: seed + 't', alpha: 0.8, max: 3 });
            };
            poster(1.58, 1.87, 1.42, 1.84, 'セール', '#b8402c', 'poster/a', '100円');
            poster(2.35, 2.86, 1.34, 1.7, 'アルバイト', '#2f4f8a', 'poster/b');
            poster(4.2, 4.5, 1.46, 1.9, '新発売', '#b8402c', 'poster/c', '198円');
            g.restore();
        }
        // the wall above the glass and the pier at the fridges' end
        const hw = c.poly([[0, WIN.y1, -4], [0, WIN.y1, 5.9], [0, CEIL, 5.9], [0, CEIL, -4]]);
        if (hw.length > 2) P.area(g, hw, '#c2c6b0', { seed: 'win/head', drift: 0.03, dir: T.ang([0, 2.4, 0], [0, 2.4, 4]), streak: 1, wob: 0.4 });
        const pier = c.poly([[0, 0, 5.9], [0, 0, FR.z], [0, CEIL, FR.z], [0, CEIL, 5.9]]);
        if (pier.length > 2) P.area(g, pier, T.L('#c9cab4', [0, 1.3, 6.2], 'front', 1), { seed: 'win/pier', drift: 0.03, dir: Math.PI / 2, wob: 0.4 });
        // the aluminium frame: rails, mullions (their front and the side that looks at us)
        const alu = '#9aa29a';
        const rail = (y0, y1, seed) => {
            T.Q([[0.045, y0, -4], [0.045, y0, 5.9], [0.045, y1, 5.9], [0.045, y1, -4]], T.L(alu, [0, y0, 2]), { seed, flat: true, wob: 0.35 });
            T.L3([0.045, y1, -4], [0.045, y1, 5.9], '#d3dbd0', 0.006, { seed: seed + 'l', n: 5, alpha: 0.8, max: 3 });
            T.L3([0.045, y0, -4], [0.045, y0, 5.9], '#4f5650', 0.007, { seed: seed + 'd', n: 5, alpha: 0.8, max: 3 });
        };
        rail(WIN.y1 - 0.035, WIN.y1 + 0.02, 'win/top');
        rail(WIN.y0 - 0.05, WIN.y0 + 0.01, 'win/bot');
        for (const m of M.slice().sort((a, b) => c.dist([0, 1.2, b]) - c.dist([0, 1.2, a]))) {
            if (c.depth([0, 1.2, m]) < 0.2) continue;
            const sg = c.eye[2] < m ? -1 : 1;
            T.Q([[0, WIN.y0, m + sg * 0.03], [0.05, WIN.y0, m + sg * 0.03], [0.05, WIN.y1, m + sg * 0.03], [0, WIN.y1, m + sg * 0.03]], T.L('#6c736d', [0, 1.2, m], 'side'), { seed: 'win/ms' + m, flat: true, wob: 0.35 });
            T.Q([[0.05, WIN.y0, m - 0.03], [0.05, WIN.y0, m + 0.03], [0.05, WIN.y1, m + 0.03], [0.05, WIN.y1, m - 0.03]], T.L(alu, [0, 1.2, m]), { seed: 'win/mf' + m, wob: 0.35, flat: true });
            T.L3([0.05, WIN.y0, m - sg * 0.03], [0.05, WIN.y1, m - sg * 0.03], '#d6ded2', 0.006, { seed: 'win/ml' + m, n: 2, alpha: 0.85, max: 3.5 });
        }
    }

    // ------------------------------------------------------------------ checks
    // A metre grid on the floor, a pole with a mark every half metre at each cast mark, the
    // horizon. For looking at, not for the film.
    function grid(g, env, view) {
        const c = cam(view);
        g.save();
        g.lineWidth = 1.2;
        g.font = '15px monospace';
        for (let x = 0; x <= 6; x++) {
            const s = c.seg([x, 0, -3], [x, 0, FR.z]);
            if (!s) continue;
            g.strokeStyle = 'rgba(230,40,160,0.75)';
            g.beginPath();
            g.moveTo(s[0][0], s[0][1]);
            g.lineTo(s[1][0], s[1][1]);
            g.stroke();
        }
        for (let z = -3; z <= 6; z++) {
            const s = c.seg([0, 0, z], [6, 0, z]);
            if (!s) continue;
            g.strokeStyle = 'rgba(230,40,160,0.75)';
            g.beginPath();
            g.moveTo(s[0][0], s[0][1]);
            g.lineTo(s[1][0], s[1][1]);
            g.stroke();
            const p = c.P({ x: 1, y: 0, z });
            if (p.depth > 0.3) {
                g.fillStyle = 'rgba(230,40,160,1)';
                g.fillText('z' + z, p.x + 4, p.y - 4);
            }
        }
        g.strokeStyle = 'rgba(40,160,230,0.9)';
        g.beginPath();
        g.moveTo(0, c.cy);
        g.lineTo(W, c.cy);
        g.stroke();
        g.fillStyle = 'rgba(40,160,230,1)';
        g.fillText(`horizon y ${c.cy} · eye ${c.eye.join(', ')} · f ${c.F}`, 12, c.cy - 6);
        for (const [who, m] of Object.entries(c.marks)) {
            for (let y = 0; y <= 2.5; y += 0.5) {
                const p = c.P({ x: m[0], y, z: m[1] });
                if (p.depth < 0.2) continue;
                g.strokeStyle = 'rgba(255,230,0,0.95)';
                g.beginPath();
                g.moveTo(p.x - 0.25 * p.s, p.y);
                g.lineTo(p.x + 0.25 * p.s, p.y);
                g.stroke();
                g.fillStyle = 'rgba(255,230,0,1)';
                g.fillText(y.toFixed(1) + ' m', p.x + 0.25 * p.s + 4, p.y + 5);
            }
            const a = c.P({ x: m[0], y: 0, z: m[1] }), b = c.P({ x: m[0], y: 2.5, z: m[1] });
            g.beginPath();
            g.moveTo(a.x, a.y);
            g.lineTo(b.x, b.y);
            g.stroke();
        }
        g.restore();
    }
    // Flat grey stand-ins of the cast at their marks, to see where a head falls.
    function standins(g, env, view) {
        const c = cam(view);
        g.save();
        for (const [who, m] of Object.entries(c.marks)) {
            const h = HEIGHT[who], P0 = (dx, y) => {
                const p = c.P({ x: m[0], y, z: m[1] });
                return [p.x + dx * p.s, p.y];
            };
            g.fillStyle = who === 'akane' ? 'rgba(150,150,150,0.92)' : 'rgba(120,120,120,0.92)';
            const s = c.P({ x: m[0], y: h, z: m[1] }).s;
            // body: shoulders to feet
            g.beginPath();
            [[-0.2, h * 0.82], [0.2, h * 0.82], [0.17, h * 0.5], [0.13, 0], [-0.13, 0], [-0.17, h * 0.5]].forEach(([dx, y], i) => {
                const p = P0(dx, y);
                if (i) g.lineTo(p[0], p[1]);
                else g.moveTo(p[0], p[1]);
            });
            g.closePath();
            g.fill();
            // neck and head
            const n0 = P0(0, h * 0.86), hc = P0(0, h - 0.115);
            g.fillRect(n0[0] - 0.05 * s, hc[1], 0.1 * s, n0[1] - hc[1] + 0.06 * s);
            g.beginPath();
            g.ellipse(hc[0], hc[1], 0.095 * s, 0.115 * s, 0, 0, Math.PI * 2);
            g.fill();
            g.fillStyle = 'rgba(40,40,40,0.9)';
            g.font = '16px monospace';
            g.fillText(`${who} ${h} m`, hc[0] + 0.11 * s, hc[1]);
        }
        g.restore();
    }

    // ------------------------------------------------------------------ assembly
    function paintBack(g, view) {
        const c = cam(view);
        g.fillStyle = '#b9bfae';
        g.fillRect(0, 0, W, H);
        shell(g, c);
        walls(g, c);
        windowWall(g, c);
        fridge(g, c);
        tubes(g, c);
        gondola(g, c, { dx: 2.03, topOnly: true, mute: 0.3 });
        gondola(g, c);
        P.mottle(g, 'konbini/' + view, { amp: 16 });
    }
    // Everything behind the cast, logical 1440 × 1080: one static painting per view, painted
    // once at the output scale and cached. t and o ({ clock: seconds }) are part of the
    // contract and are not used yet: nothing in the set moves.
    function back(g, env, view, t = 0, o = {}) {
        Motion.sprite('konbini/back/' + view, { x: 0, y: 0, w: W, h: H }, env.k, (gg) => paintBack(gg, view)).draw(g);
    }
    // Whatever stands in front of the cast: nothing in these three views.
    function fore(g, env, view, t = 0) {}
    // The wall clock's hands at `seconds` since midnight: the clock is not painted yet.
    function clock(g, env, view, seconds) {}

    return { VIEWS, HEIGHT, PLAN: { CEIL, FAR, RACK, GON, FR, WIN, TUBES, CLOCK }, cam, back, fore, clock, grid, standins };
})();
