// The riches: what the wins buy, as contour drawings that any of the three paints can paint.
//   Cast.dog('deco' | 'cel' | 'gouache', 'yacht', { k, pose: { … } })
//
//   yacht      420 × 170 · facing right · at: the middle of her waterline
//   car        450 × 130 · side view, facing right · at: the ground between the wheels
//              pose { layer: 'back' | 'front' }: the body, or the fenders alone, so that a big `wheel` can go between them; { wheels: 0 }
//              d.wheels: [[x, y, r], …] where the wheels are; d.lamp: [x, y]
//   wheel      r = 100 · facing · at: its centre
//   plane      420 × 330 · from above, nose UP (turn it with put's rot) · at: the middle of its wings; d.props [[x, y, r], …]
//   cup        150 × 215 · at: the middle of its foot
//   vaultDoor  r = 100 · facing, with its hand wheel · at: its centre; pose { wheel: 0 } without the hand wheel (`vaultWheel` draws it alone)
//   watch      dial r = 78, case r = 100, strap up and down · at: the centre of the dial; pose { hands: 0, strap: 0 }
//   drink      90 × 260 · at: the middle of its foot; pose { full: 0..1 }
//   hareSide   the chrome hare on its arm · at: the foot of the arm on the rail; pose { arm: 0 } the hare alone (at: its belly)
//   hareTop    170 long, from above, heading right · at: its middle
//   pigeon1–4  100 long, facing right · at: the breast; wings up, coming down, down, folded on the way up
//   laurel     a wreath seen from the front, r = 60 · at: its centre; pose { half: 'back' | 'front' }
(() => {
    const D = Galga.D, { sin, cos, PI, max } = Math, tube = Galga.tube;
    const el = (x, y, rx, ry = rx, n = 16) => Array.from({ length: n }, (_, i) => [x + cos(i / n * 2 * PI) * rx, y + sin(i / n * 2 * PI) * ry]);
    // a ring as one closed contour (out along the edge, back along the inside)
    const ring = (x, y, r, w, n = 40) => { const a = (R, d) => Array.from({ length: n + 1 }, (_, i) => { const h = -PI / 2 + d * i / n * 2 * PI; return [x + cos(h) * R, y + sin(h) * R, ...(i === 0 || i === n ? [1] : [])]; }); return [...a(r + w, 1), ...a(r - w, -1)]; };
    const flip = (p, cx = 0) => p.map(([x, y, ...r]) => [2 * cx - x, y, ...r]);
    // a symmetrical contour from its right half, given from the top down
    const sym = (h, cx = 0) => [...h, ...flip(h, cx).reverse().filter(([x]) => Math.abs(x - cx) > 0.01)];
    const box = (x, y, w, h) => [[x, y, 1], [x + w, y, 1], [x + w, y + h, 1], [x, y + h, 1]];
    const L = (line, w = 1, c = 'ink', a = 1, belly = 0.5) => ({ line, w, c, a, belly });
    // gold as paint, not as a mirror: the mirror's blue sky turns olive in it
    const GILT = '#e3a636';
    const lerpN = (a, b, t) => a + (b - a) * t;
    const at2 = (x, y, r, h) => [x + cos(h) * r, y + sin(h) * r];

    // ==== the yacht: a motor yacht of the thirties ====================================
    D.yacht = () => {
        const sheer = (x) => { const u = x / 420; return 121 - 1 * u - 12 * u * u - 26 * u ** 5 + 6 * (1 - u) ** 6 * -1; };
        const port = [], posts = [];
        for (let i = 0; i < 15; i++) { const x = 44 + i * 21.5, y = sheer(x) + 19; port.push({ dot: [x, y, 3.5], c: 'gold' }, { dot: [x, y, 2.3], c: '#0d1838' }, { dot: [x - 0.7, y - 0.8, 0.8], c: 'light', a: 0.8 }); }
        for (let i = 0; i < 12; i++) { const x = 316 + i * 8.4; posts.push(L([[x, sheer(x) + 1], [x, sheer(x) - 10]], 0.9, '#d9a13a')); }
        const win = (x0, x1, y0, y1, n, top = 0) => Array.from({ length: n }, (_, i) => { const w = (x1 - x0) / n, x = x0 + i * w + w * 0.12; return { fill: [[x + top, y0, 1], [x + w * 0.76 + top, y0, 1], [x + w * 0.76, y1, 1], [x, y1, 1]], c: i % 3 === 1 ? '#f6c964' : '#142449' }; });
        return {
            name: 'yacht', box: [-4, -8, 432, 186], at: [205, 160], cell: 1.2, lw: 1,
            mats: { white: '#f6ecd6', deck: '#c99a5c', navy: '#1a2a52' },
            parts: [
                { n: 'mast', mat: GILT, p: tube([[214, 44, 1.8], [206, 14, 1.3], [201, -4, 0.7]]) },
                { n: 'funnel', mat: GILT, p: [[146, 42], [138, 14], [147, 7], [172, 8], [184, 19], [186, 42]], flat: 0.05 },
                { n: 'bridge', mat: 'white', p: [[122, 62, 1], [129, 44], [140, 39], [196, 36], [214, 43], [225, 61, 1]], flat: 0.15 },
                { n: 'roof2', mat: 'white', p: [[86, 62], [100, 58.4], [228, 55.6], [262, 60], [262, 64], [228, 65], [100, 66]], flat: 0.2 },
                { n: 'house2', mat: 'white', p: [[92, 88, 1], [97, 68], [108, 64], [234, 62], [254, 68], [266, 87, 1]], flat: 0.15 },
                { n: 'roof1', mat: 'white', p: [[54, 88], [70, 84], [276, 80.4], [316, 86], [316, 90.6], [276, 91], [70, 92.6]], flat: 0.2 },
                { n: 'house1', mat: 'white', p: [[60, 122, 1], [65, 96], [76, 90], [284, 88], [306, 97], [322, 118, 1]], flat: 0.15 },
                { n: 'boot', mat: 'navy', p: [[30, 146, 1], [372, 142, 1], [361, 168, 1], [58, 168, 1], [40, 162]], flat: 0.3 },
                { n: 'hull', mat: 'white', flat: 0.05, p: [[6, 114, 1], [60, 118.4], [140, 119.6], [230, 116], [310, 106.6], [370, 94], [420, 78, 1], [406, 101], [390, 125], [376, 150, 1], [280, 156.6], [160, 158.4], [70, 157], [34, 153], [17, 139]] },
                { n: 'band', mat: GILT, flat: 0.1, p: [[8, 119], [60, 123.4], [140, 124.8], [230, 121.2], [310, 111.8], [370, 99], [413, 86], [410, 91], [370, 104], [310, 117], [230, 126.4], [140, 130], [60, 128.4], [10, 124]] },
            ],
            marks: [
                { fill: [[141, 22], [185, 24], [186.4, 31], [143, 29]], c: '#16234a' },
                ...win(136, 218, 43.4, 53, 7, -0.6), ...win(102, 256, 69, 80.6, 11, -0.4), ...win(70, 310, 96, 109, 14, -0.3),
                L([[54, 90], [160, 87.4], [316, 88.4]], 1.5, 'gold'), L([[86, 63.4], [170, 61], [262, 62]], 1.4, 'gold'),
                ...port, ...posts, L([[310, 97], [360, 87], [412, 71]], 1.3, 'gold'), L([[312, 101.6], [362, 91.6], [414, 75.6]], 0.7, 'gold', 0.8),
                L([[201, -4], [120, 26], [22, 104]], 0.6, 'light', 0.7), L([[201, -4], [300, 26], [418, 76]], 0.6, 'light', 0.7),
                ...Array.from({ length: 21 }, (_, i) => { const u = (i + 1) / 22, a = u < 0.46 ? [201 - 179 * (1 - u / 0.46) ** 1, -4 + 108 * (1 - u / 0.46) ** 1.12] : [201 + 217 * ((u - 0.46) / 0.54), -4 + 80 * ((u - 0.46) / 0.54) ** 1.12]; return { dot: [a[0], a[1], 1.7], c: '#ffe9a8' }; }),
                L([[4, 112], [3, 98]], 1, 'gold'), { fill: [[3, 98], [-3, 101], [-2, 107], [3.4, 105]], c: '#d9a13a' },
                L([[388, 104], [392, 112], [388, 118]], 1.8, 'gold'), L([[383, 113], [388, 119], [394, 115]], 1.8, 'gold'),
                L([[34, 158.6], [160, 160.4], [368, 153]], 1.3, 'gold', 0.9),
            ],
        };
    };

    // ==== the car: long bonnet, small cabin, teardrop tail =============================
    const WH = [[118, 117, 32.5], [384, 117, 32.5]];
    D.car = (o = {}) => {
        const wheel = ([x, y, r]) => [{ n: 'tyre', mat: 'rubber', p: el(x, y, r, r, 20), flat: 0.5 }, { n: 'white', mat: 'cream', p: el(x, y, r * 0.8, r * 0.8, 20), flat: 0.9 }, { n: 'disc', mat: 'lac', p: el(x, y, r * 0.58, r * 0.58, 18), flat: 0.4 }, { n: 'cap', mat: 'chrome', p: el(x, y, r * 0.42, r * 0.42, 18), flat: 0.05 }];
        const back = [
            { n: 'farFender', mat: 'lac', far: 0.7, p: [[330, 134], [338, 104], [362, 82], [398, 74], [434, 82], [452, 104], [454, 126], [440, 134]] },
            { n: 'body', mat: 'body', flat: 0.06, p: [[20, 126], [23, 112], [38, 98], [62, 81], [88, 61], [116, 43], [148, 33], [182, 30], [212, 34], [234, 45], [252, 58], [268, 62], [320, 62], [380, 65], [420, 70], [440, 80], [447, 98], [446, 124], [430, 134], [250, 137], [80, 136], [30, 133]], bumps: [[350, 74, 70, 6, 0.04, 2.6], [170, 40, 50, 7, 0, 2]] },
            { n: 'glass', mat: 'pane', flat: 0.5, p: [[104, 62], [122, 48], [148, 40.4], [181, 38], [208, 42], [226, 51], [238, 61, 1], [226, 63], [160, 64.4], [112, 66]] },
            { n: 'grille', mat: 'chrome', flat: 0.05, p: [[428, 70], [441, 72], [452, 82], [457, 102], [456, 124], [446, 130], [439, 124], [441, 100], [436, 82]] },
            { n: 'strip', mat: 'chrome', p: [[42, 100], [120, 82], [230, 76], [340, 76], [428, 82], [428, 86], [340, 80.6], [230, 81], [120, 87.6], [44, 104.6]] },
        ];
        const front = [
            { n: 'board', mat: 'chrome', p: [[160, 135], [200, 132.4], [330, 132.4], [350, 135], [348, 140], [320, 142], [200, 142], [162, 140]] },
            { n: 'rear', mat: 'lac', flat: 0.05, p: [[34, 134], [44, 112], [62, 95], [88, 85], [116, 83], [142, 90], [162, 104], [178, 122], [192, 135], [176, 138], [150, 136], [120, 135], [90, 137], [50, 138]] },
            { n: 'front', mat: 'lac', flat: 0.05, p: [[300, 137], [318, 126], [330, 106], [346, 89], [368, 79], [394, 77], [420, 83], [438, 97], [448, 116], [450, 132], [438, 137], [425, 133], [419, 118], [410, 104], [396, 96], [380, 95], [364, 101], [354, 113], [346, 128], [330, 137]] },
            { n: 'bumper', mat: 'chrome', p: [[414, 131], [440, 129], [462, 129], [468, 134], [464, 139], [440, 140], [414, 138]] },
            { n: 'lamp', mat: 'chrome', p: [[372, 73], [392, 63], [412, 60], [421, 63], [424, 72], [421, 81], [412, 84], [392, 80]], flat: 0.02 },
            { n: 'lens', mat: '#ffeeb8', p: el(422, 72, 4.6, 10.4, 12), flat: 0.5 },
        ];
        const wheels = o.wheels === 0 ? [] : WH.flatMap(wheel);
        const marks = {
            back: [
                L([[162, 40], [160, 64]], 2.2, 'body'), L([[212, 43], [213, 64]], 2.6, 'body'), { fill: [[172, 41, 1], [186, 40.4, 1], [174, 62, 1], [162.6, 62, 1]], c: 'light', a: 0.16 }, { fill: [[190, 41, 1], [195, 41, 1], [184, 62, 1], [179, 62, 1]], c: 'light', a: 0.14 },
                L([[104, 65.6], [170, 65.4], [240, 62]], 1.4, 'chrome'), L([[161, 66], [158, 100], [162, 132]], 0.9, 'ink', 0.7), L([[214, 66], [216, 100], [214, 132]], 0.9, 'ink', 0.7), L([[254, 62], [251, 96], [254, 132]], 0.8, 'ink', 0.6),
                L([[198, 92], [206, 91.4], [212, 92]], 2, 'chrome'),
                ...Array.from({ length: 9 }, (_, i) => L([[272 + i * 8, 90], [268 + i * 8, 112]], 2, 'ink', 0.75)), ...Array.from({ length: 9 }, (_, i) => L([[273.6 + i * 8, 90], [269.6 + i * 8, 112]], 0.8, 'light', 0.5)),
                L([[442, 80], [447, 100], [447, 126]], 0.8, 'ink', 0.9), L([[446, 80], [451.4, 100], [451, 126]], 0.8, 'ink', 0.9),
                { fill: [[408, 66], [424, 61], [436, 63], [430, 68], [436, 72], [420, 71]], c: 'chrome' }, L([[410, 66], [424, 62.4], [435, 63.6]], 1.2, 'light', 0.9),
            ],
            front: [
                L([[56, 118], [82, 98], [116, 92], [146, 100]], 1.4, 'chrome', 0.9), L([[60, 124], [84, 104], [116, 98], [146, 107]], 1, 'chrome', 0.8), L([[64, 130], [86, 110], [116, 104], [146, 114]], 0.8, 'chrome', 0.7),
                L([[176, 137], [260, 136.4], [340, 137]], 0.8, 'ink', 0.8), L([[416, 135], [440, 133.4], [464, 134]], 0.8, 'ink', 0.7), L([[384, 70], [400, 66], [416, 66]], 1, 'light', 0.8),
            ],
        };
        const Y = o.layer;
        return {
            name: 'car', box: [10, 22, 466, 134], at: [251, 149.5], cell: 1, lw: 1, wheels: WH, lamp: [424, 72],
            mats: { body: o.body ?? '#ecdcb6', lac: o.lac ?? '#22305c', pane: '#101d3e' },
            parts: Y === 'front' ? front : Y === 'back' ? back : [...back, ...wheels, ...front],
            marks: Y === 'front' ? marks.front : Y === 'back' ? marks.back : [...(o.wheels === 0 ? [] : []), ...marks.back.filter(() => false), ...marks.back, ...marks.front],
        };
    };
    // A wheel, facing: tyre, white wall, lacquered disc, and the polished dome of its hubcap.
    D.wheel = () => ({
        name: 'wheel', box: [-104, -104, 208, 208], at: [0, 0], cell: 1.2, mats: { lac: '#22305c' }, cap: null, hub: 44,
        parts: [
            { n: 'tyre', mat: 'rubber', p: el(0, 0, 100, 100, 28), flat: 0.5 }, { n: 'white', mat: 'cream', p: el(0, 0, 82, 82, 26), flat: 1.6 }, { n: 'in', mat: 'rubber', p: el(0, 0, 63, 63, 24), flat: 0.6 },
            { n: 'rim', mat: 'chrome', p: el(0, 0, 59, 59, 24), flat: 0.02 }, { n: 'disc', mat: 'lac', p: el(0, 0, 53, 53, 24), flat: 0.4 }, { n: 'hub', mat: 'chrome', p: el(0, 0, 44, 44, 22), flat: 0.02 },
        ],
        marks: [
            ...[96, 92, 88].map((r) => ({ line: Array.from({ length: 25 }, (_, i) => at2(0, 0, r, i / 24 * 2 * PI)), w: 0.8, c: 'ink', a: 0.7 })), { line: Array.from({ length: 19 }, (_, i) => at2(0, 0, 97.4, -2.4 + i / 18 * 2.6)), w: 2, c: 'light', a: 0.35 },
            { line: Array.from({ length: 25 }, (_, i) => at2(0, 0, 73, i / 24 * 2 * PI)), w: 1, c: 'ink', a: 0.35 },
        ],
    });

    // ==== the aeroplane, from above ===================================================
    D.plane = () => {
        const wing = sym([[0, -50], [24, -50], [70, -44], [130, -28], [184, -8], [203, 4], [206, 13], [196, 19], [150, 22], [90, 26], [30, 34], [0, 36]]);
        const tail = sym([[0, 112], [18, 113], [52, 122], [70, 131], [70, 138], [50, 141], [18, 143], [0, 144]]);
        const pod = (x, y, k) => [[0, -40], [6, -37], [10, -28], [11, -10], [9, 14], [5, 34], [0, 48], [-5, 34], [-9, 14], [-11, -10], [-10, -28], [-6, -37]].map(([u, v]) => [x + u * k, y + v * k]);
        const eng = [[-62, -50, 1.08], [62, -50, 1.08], [-118, -34, 0.94], [118, -34, 0.94]];
        const sleek = '#cfd9dd', wins = [];
        for (let i = 0; i < 9; i++) for (const s of [-1, 1]) wins.push({ fill: el(s * 13.4, -84 + i * 15.6, 1.8, 3.6, 8), c: '#111d3c' });
        return {
            name: 'plane', box: [-214, -176, 428, 356], at: [0, 0], cell: 1.2, props: eng.map(([x, y, k]) => [x, y - 42 * k, 25 * k]),
            parts: [
                { n: 'tail', mat: 'chrome', p: tail, flat: 0.02 }, { n: 'wing', mat: 'chrome', p: wing, flat: 0.02 },
                ...eng.map(([x, y, k]) => ({ n: 'pod', mat: sleek, p: pod(x, y, k), flat: 0.02 })),
                { n: 'hull', mat: sleek, flat: 0.02, p: sym([[0, -168], [8, -163], [15, -146], [19, -120], [20, -60], [20, 10], [17, 70], [11, 122], [5, 160], [0, 168]]) },
                { n: 'fin', mat: GILT, flat: 0.02, p: sym([[0, 92], [2.6, 108], [4.4, 136], [3, 164], [0, 174]]) },
            ],
            marks: [
                { fill: sym([[0, -141], [7, -139], [13.6, -130], [14.6, -123], [6, -127], [0, -128]]), c: '#101b38' }, L([[0, -141], [0, -127.6]], 1.4, 'steel'), L([[7, -139], [6, -127]], 1.2, 'steel'), L([[-7, -139], [-6, -127]], 1.2, 'steel'), L([[-11, -133], [-4, -138]], 1, 'light', 0.7),
                ...wins, L([[0, -122], [0, -10], [0, 90]], 2, 'gold'),
                ...[-1, 1].flatMap((s) => [L([[s * 24, 28], [s * 90, 20], [s * 196, 14]], 1.2, 'ink', 0.8), L([[s * 28, -10], [s * 100, -6], [s * 190, 6]], 0.6, 'ink', 0.45), L([[s * 156, -16], [s * 158, 20]], 0.8, 'ink', 0.7), L([[s * 90, -39], [s * 91, 24]], 0.6, 'ink', 0.5), { fill: [[s * 170, -11, 1], [s * 182, -7, 1], [s * 182, 18.6, 1], [s * 170, 20, 1]], c: 'gold', a: 0.9 }, { fill: [[s * 160, -14, 1], [s * 165, -12.6, 1], [s * 165, 20.6, 1], [s * 160, 21, 1]], c: 'gold', a: 0.9 }]),
                ...eng.map(([x, y, k]) => ({ dot: [x, y - 41 * k, 3.4 * k], c: 'gold' })),
            ],
        };
    };

    // ==== the cup =====================================================================
    D.cup = () => {
        const handle = tube([[41, -168, 3], [62, -178, 4.4], [76, -164, 5], [73, -140, 5], [57, -120, 4.4], [36, -106, 4], [28, -104, 3]]);
        return {
            name: 'cup', box: [-88, -226, 176, 232], at: [0, 0], cell: 0.9, mats: { base: '#1a2142' },
            parts: [
                { n: 'hL', mat: GILT, p: flip(handle) }, { n: 'hR', mat: GILT, p: handle },
                { n: 'finial', mat: GILT, p: sym([[0, -222], [5, -218], [6, -211], [3, -205], [4, -200], [0, -199]]) },
                { n: 'lid', mat: GILT, flat: 0.02, p: sym([[0, -204], [10, -202], [26, -196], [40, -187], [46, -180], [0, -178]]) },
                { n: 'stem', mat: GILT, flat: 0.02, p: sym([[0, -96], [9, -96], [7, -84], [9, -76], [14, -71], [9, -66], [8, -58], [13, -46], [26, -38], [0, -36]]) },
                { n: 'bowl', mat: GILT, flat: 0.02, p: sym([[0, -180], [48, -180, 1], [47, -160], [43, -138], [34, -116], [20, -100], [8, -93], [0, -92]]) },
                { n: 'rim', mat: GILT, p: [[-51, -181], [-30, -184], [30, -184], [51, -181], [51, -176], [30, -174], [-30, -174], [-51, -176]] },
                { n: 'foot', mat: GILT, p: sym([[0, -42], [22, -41], [32, -36], [34, -31], [0, -30]]) },
                { n: 'b1', mat: 'base', p: [[-36, -31, 1], [36, -31, 1], [38, -16, 1], [-38, -16, 1]], flat: 0.2 }, { n: 'b2', mat: 'base', p: [[-46, -16, 1], [46, -16, 1], [48, 0, 1], [-48, 0, 1]], flat: 0.2 },
            ],
            marks: [
                ...[-3, -2, -1, 0, 1, 2, 3].map((i) => L([[i * 11.4, -146 + Math.abs(i) * 1.4], [i * 9, -122], [i * 3, -98]], 1.6, 'ink', 0.55)), ...[-3, -2, -1, 0, 1, 2, 3].map((i) => L([[i * 11.4 + 1.8, -146 + Math.abs(i) * 1.4], [i * 9 + 1.6, -122], [i * 3 + 0.8, -98]], 1, 'light', 0.6)),
                L([[-46, -150], [0, -147], [46, -150]], 1.2, 'ink', 0.6), { fill: box(-16, -28.4, 32, 9.6), c: 'gold' }, L([[-46, -14.6], [0, -14.6], [46, -14.6]], 1, 'gold', 0.9),
                L([[33, -174], [32, -156], [27, -138]], 3.6, 'light', 0.8), L([[-37, -172], [-35, -152], [-29, -134]], 1.8, 'light', 0.5),
            ],
        };
    };

    // ==== the vault's door ============================================================
    const hand = [{ n: 'spokes', mat: 'chrome', p: [0, 1, 2, 3, 4].flatMap((i) => { const h = -PI / 2 + i * 2 * PI / 5, a = (r, d) => at2(0, 0, r, h + d); return [a(9, -0.5), a(20, -0.13), a(37, -0.09), a(41, 0), a(37, 0.09), a(20, 0.13), a(9, 0.5)]; }), flat: 0.05 }, { n: 'ring', mat: 'chrome', p: ring(0, 0, 36, 3.4) }, ...[0, 1, 2, 3, 4].map((i) => ({ n: 'knob', mat: GILT, p: el(...at2(0, 0, 45, -PI / 2 + i * 2 * PI / 5), 5.4, 5.4, 10), flat: 0.02 })), { n: 'boss', mat: GILT, p: el(0, 0, 11, 11, 14), flat: 0.02 }];
    D.vaultWheel = () => ({ name: 'vaultWheel', box: [-54, -54, 108, 108], at: [0, 0], cell: 0.7, parts: hand, marks: [] });
    D.vaultDoor = (o = {}) => ({
        name: 'vaultDoor', box: [-112, -106, 224, 212], at: [0, 0], cell: 1.2,
        parts: [
            { n: 'edge', mat: 'steel', p: el(0, 0, 103, 103, 30), flat: 0.05 }, { n: 'lip', mat: GILT, p: el(0, 0, 95, 95, 28), flat: 0.05 }, { n: 'plate', mat: 'chrome', p: el(0, 0, 91, 91, 28), flat: 0.04 },
            { n: 'step', mat: 'steel', p: el(0, 0, 66, 66, 26), flat: 0.2 }, { n: 'ring', mat: GILT, p: ring(0, 0, 64, 1.8, 48) },
            ...(o.wheel === 0 ? [] : hand),
        ],
        marks: [
            ...Array.from({ length: 20 }, (_, i) => { const [x, y] = at2(0, 0, 78.5, (i + 0.5) / 20 * 2 * PI); return [{ dot: [x + 0.5, y + 0.9, 4.2], c: 'ink', a: 0.7 }, { dot: [x, y, 3.6], c: '#c9d3d8' }, { dot: [x + 0.9, y - 1.1, 1.4], c: 'light' }, L([[x - 2.2, y + 1.2], [x, y + 2.6], [x + 2.2, y + 1.2]], 0.8, '#7a4f2c', 0.8)]; }).flat(),
            ...(o.wheel === 0 ? [] : []),
        ],
    });

    // ==== the watch ===================================================================
    D.watch = (o = {}) => {
        const link = (y, w) => ({ n: 'link', mat: GILT, p: [[-w, y - 13], [w, y - 13], [w + 1.4, y], [w, y + 13], [-w, y + 13], [-w - 1.4, y]], flat: 0.05 }), strap = o.strap === 0 ? [] : [0, 1, 2, 3, 4, 5].flatMap((i) => [link(-118 - i * 26, 48 - i * 2.4), link(118 + i * 26, 48 - i * 2.4)]);
        const strokes = Array.from({ length: 60 }, (_, i) => { const h = i / 60 * 2 * PI - PI / 2, big = i % 5 === 0, r0 = big ? (i % 15 ? 60 : 54) : 69, r1 = 73, w = big ? (i % 15 ? 2 : 3) : 0.7, n = [-sin(h) * w, cos(h) * w], a = at2(0, 0, r0, h), b = at2(0, 0, r1, h); return { fill: [[a[0] - n[0] * 0.6, a[1] - n[1] * 0.6, 1], [b[0] - n[0], b[1] - n[1], 1], [b[0] + n[0], b[1] + n[1], 1], [a[0] + n[0] * 0.6, a[1] + n[1] * 0.6, 1]], c: big ? '#1b2446' : '#6b5230', a: big ? 1 : 0.8 }; });
        const needle = (h, r, w, c) => { const n = [-sin(h) * w, cos(h) * w], a = at2(0, 0, -r * 0.2, h), m = at2(0, 0, r * 0.62, h), b = at2(0, 0, r, h); return { fill: [[a[0] + n[0] * 0.5, a[1] + n[1] * 0.5], [m[0] + n[0], m[1] + n[1]], [b[0], b[1], 1], [m[0] - n[0], m[1] - n[1]], [a[0] - n[0] * 0.5, a[1] - n[1] * 0.5]], c }; };
        return {
            name: 'watch', box: o.strap === 0 ? [-108, -106, 230, 212] : [-108, -264, 230, 528], at: [0, 0], cell: 1.2, mats: { dial: '#f3e6c6' }, dial: 78,
            parts: [
                ...strap,
                ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => ({ n: 'lug', mat: GILT, p: [[a * 36, b * 84], [a * 56, b * 78], [a * 58, b * 100], [a * 52, b * 118], [a * 42, b * 116], [a * 38, b * 100]] })),
                { n: 'crown', mat: GILT, p: [[98, -9], [112, -10], [117, -5], [117, 5], [112, 10], [98, 9]] },
                { n: 'case', mat: GILT, p: el(0, 0, 101, 101, 30), flat: 0.02 }, { n: 'bezel', mat: GILT, p: el(0, 0, 90, 90, 28), flat: 0.02 }, { n: 'dial', mat: 'dial', p: el(0, 0, 79, 79, 26), flat: 2.4 },
            ],
            marks: [
                ...Array.from({ length: 48 }, (_, i) => { const h = i / 48 * 2 * PI; return { fill: [[0, 0, 1], [...at2(0, 0, 53, h - 0.032), 1], [...at2(0, 0, 53, h + 0.032), 1]], c: 'gold', a: 0.3 }; }),
                ...strokes, ...[-6, -3, 0, 3, 6].map((y) => L([[103, y], [116, y]], 0.9, 'ink', 0.6)),
                ...(o.hands === 0 ? [] : [needle(-PI / 2 - 0.95, 40, 4, '#1b2446'), needle(-PI / 2 + 0.95, 62, 3.2, '#1b2446'), { dot: [0, 0, 5.4], c: 'gold' }, { dot: [0, 0, 2.2], c: '#1b2446' }]),
            ],
        };
    };

    // One half of its bracelet, from the lug upwards, in the watch's own units (for a clasp that closes).
    D.watchStrap = () => ({ name: 'watchStrap', box: [-60, -272, 120, 180], at: [0, -100], cell: 1, parts: [0, 1, 2, 3, 4, 5].map((i) => { const w = 48 - i * 2.4, y = -118 - i * 26; return { n: 'link', mat: GILT, p: [[-w, y - 13], [w, y - 13], [w + 1.4, y], [w, y + 13], [-w, y + 13], [-w - 1.4, y]], flat: 0.05 }; }), marks: [] });

    // ==== the orange drink ============================================================
    D.drink = (o = {}) => {
        const f = o.full ?? 0.8, top = -232 + 104 * (1 - f), w = (y) => { const v = (y + 178) / 62; return 45 * Math.sqrt(max(0.05, 1 - v * v * (y < -178 ? 0.42 : 1))); };
        const liq = [[-w(top), top, 1], [w(top), top, 1]]; for (const y of [-205, -190, -172, -152, -136, -124, -118]) if (y > top + 6) liq.push([w(y) - 2.6, y]); const n = liq.length; for (let i = n - 1; i >= 2; i--) liq.push([-liq[i][0], liq[i][1]]);
        const ice = (x, y, r, s) => { const P = [[-s, -s], [s, -s], [s, s], [-s, s]].map(([a, b]) => [x + a * cos(r) - b * sin(r), y + a * sin(r) + b * cos(r), 1]); return [{ fill: P, c: '#ffd9a0', a: 0.5 }, L([P[0], P[1]], 1.6, 'light', 0.8), L([P[1], P[2]], 1.2, 'light', 0.55), L([P[2], P[3]], 1, '#8f3208', 0.6)]; };
        return {
            name: 'drink', box: [-62, -276, 132, 282], at: [0, 0], cell: 0.9, mats: { gl: '#b9cfd6', liq: '#ee6a18', fruit: '#ffb03a' },
            parts: [
                { n: 'straw', mat: '#f3e6c6', p: tube([[8, -140, 3], [26, -214, 3], [40, -268, 3]]) },
                { n: 'foot', mat: 'gl', p: [[-34, -5], [-18, -9], [18, -9], [34, -5], [30, 0], [0, 2], [-30, 0]] },
                { n: 'stem', mat: 'gl', p: sym([[0, -122], [7, -120], [4, -100], [3, -60], [3.4, -24], [10, -8], [0, -6]]) },
                { n: 'bowl', mat: 'gl', flat: 0.3, p: sym([[0, -238], [35, -238], [42, -214], [46, -186], [42, -156], [30, -132], [12, -119], [0, -117]]) },
                ...(f > 0.04 ? [{ n: 'liquid', mat: 'liq', flat: 0.05, p: liq }] : []),
                ...(f > 0.5 ? [{ n: 'slice', mat: 'fruit', flat: 0.8, p: el(-34, -240, 21, 21, 16) }] : []),
            ],
            marks: [
                ...(f > 0.5 ? [{ fill: el(-34, -240, 16.6, 16.6, 14), c: '#ff8a24' }, ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => L([[-34, -240], at2(-34, -240, 16, i * PI / 4 + 0.2)], 1.4, '#ffe2a0', 0.95)), ...ice(-14, -190, 0.4, 13), ...ice(17, -176, -0.3, 14), ...ice(-6, -158, 0.9, 11)] : []),
                ...(f > 0.04 ? [{ fill: el(0, top, w(top) - 1.4, 3.4, 14), c: '#ffb65a' }, L([[-w(top) + 3, top + 1.6], [0, top + 4], [w(top) - 3, top + 1.6]], 1, '#8f3208', 0.6)] : []),
                L([[34, -226], [39, -196], [35, -160]], 4, 'light', 0.85), L([[-38, -204], [-39, -182], [-34, -158]], 2, 'light', 0.55), L([[-34, -238], [0, -240.6], [34, -238]], 1.4, 'light', 0.9), L([[1, -112], [0.6, -60], [1.4, -22]], 1.4, 'light', 0.8), L([[24, -7], [6, -9.4], [-20, -7.6]], 1.2, 'light', 0.7),
            ],
        };
    };

    // ==== the hare, side on, with the arm that carries it =============================
    D.hareSide = (o = {}) => {
        const q = { x: -10, y: -276, rot: -0.17, k: 1.07, ...o.hare }, c = cos(q.rot) * q.k, s = sin(q.rot) * q.k, P = (p) => p.map(([x, y, ...r]) => { const a = x - 122, b = y - 50; return [q.x + a * c - b * s, q.y + a * s + b * c, ...r]; }), arm = o.arm !== 0;
        const H = Deco.HARE.parts.map((p) => ({ ...p, mat: 'chrome', p: P(p.p), soft: p.soft?.map(([x, y, r]) => [...P([[x, y]])[0], r * q.k]), bumps: p.bumps?.map(([x, y, rx, ry, a, h]) => [...P([[x, y]])[0], rx * q.k, ry * q.k, a + q.rot, h * q.k]) }));
        const E = P([[200.5, 35.6]])[0];
        return {
            name: 'hareSide', box: arm ? [-158, -352, 306, 382] : [-158, -352, 306, 158], at: arm ? [0, 0] : [q.x, q.y], cell: 0.9, lw: 1,
            parts: [...(arm ? Deco.ARM.parts.map((p) => ({ ...p, mat: 'chrome' })) : []), ...H],
            marks: [{ dot: [E[0], E[1], 3.2], c: '#05070f' }, { dot: [E[0] + 1.1, E[1] - 1, 0.9], c: 'light' }, L(P([[220.5, 44.6], [212, 47], [206, 46.2]]), 0.9, 'ink'), ...(arm ? [L([[-128, 5], [-40, 5.4], [80, 4]], 1, 'gold', 0.9)] : [])],
        };
    };

    // The hare from straight above, heading right, for the shots seen from the air and the dial of the watch.
    D.hareTop = () => ({
        name: 'hareTop', box: [-84, -34, 172, 68], at: [0, 0], cell: 0.7,
        parts: [
            { n: 'leg', mat: 'chrome', far: 0.4, p: tube([[-30, -10, 7], [-52, -14, 5], [-78, -12, 3]]) }, { n: 'leg', mat: 'chrome', far: 0.4, p: tube([[-30, 10, 7], [-52, 14, 5], [-78, 12, 3]]) },
            { n: 'leg', mat: 'chrome', far: 0.4, p: tube([[30, -8, 5], [52, -12, 4], [80, -9, 2.4]]) }, { n: 'leg', mat: 'chrome', far: 0.4, p: tube([[30, 8, 5], [52, 12, 4], [80, 9, 2.4]]) },
            { n: 'body', mat: 'chrome', p: [[-56, 0], [-48, -9], [-34, -16], [-14, -15], [8, -11], [26, -12], [38, -8], [44, 0], [38, 8], [26, 12], [8, 11], [-14, 15], [-34, 16], [-48, 9]], flat: 0.02 },
            { n: 'tail', mat: '#f6ecd6', p: el(-54, 0, 9, 6, 10) },
            { n: 'head', mat: 'chrome', p: [[32, 0], [38, -9], [50, -9], [62, -5], [68, 0], [62, 5], [50, 9], [38, 9]], flat: 0.02 },
            { n: 'ear', mat: 'chrome', p: [[46, -3], [38, -9], [14, -14], [-10, -13], [-14, -9], [6, -6], [30, -2]] }, { n: 'ear', mat: 'chrome', p: [[46, 3], [38, 9], [14, 14], [-10, 13], [-14, 9], [6, 6], [30, 2]] },
        ],
        marks: [{ dot: [53, -7.4, 1.7], c: 'ink' }, { dot: [53, 7.4, 1.7], c: 'ink' }],
    });

    // ==== a white pigeon, four drawings of the wings ==================================
    const PIG = {
        // near wing, far wing: along the leading edge from the shoulder to the tip, and back over the
        // spread primaries and the secondaries to the body
        1: [[[63, -5], [70, -22], [70, -44], [60, -72], [45, -99, 1], [37, -87], [31, -92, 1], [27, -77], [20, -80, 1], [19, -65], [11, -64, 1], [15, -50], [9, -44, 1], [17, -30], [24, -14], [32, -2]], [[58, -8], [65, -30], [72, -60], [84, -97, 1], [90, -84], [95, -86, 1], [95, -68], [98, -62, 1], [90, -44], [82, -26], [73, -9]]],
        2: [[[65, -5], [66, -20], [54, -36], [28, -48], [-30, -60, 1], [-20, -49], [-32, -44, 1], [-15, -39], [-22, -31, 1], [-5, -29], [-9, -20, 1], [8, -19], [20, -9], [34, 0]], [[62, -8], [76, -26], [96, -42], [130, -56, 1], [118, -41], [122, -36, 1], [106, -28], [106, -22, 1], [92, -14], [76, -3]]],
        3: [[[65, -4], [74, 14], [72, 34], [60, 56], [43, 78, 1], [38, 65], [31, 71, 1], [28, 57], [20, 61, 1], [20, 46], [12, 46, 1], [18, 32], [15, 24, 1], [24, 12], [34, -2]], [[62, -6], [78, 6], [87, 26], [86, 60, 1], [79, 48], [75, 53, 1], [70, 36], [60, 18], [52, 2]]],
        4: [[[65, -6], [71, -22], [60, -34], [38, -34], [10, -28], [-32, -20, 1], [-18, -15], [-24, -9, 1], [-6, -10], [-8, -4, 1], [12, -6], [32, 0]], [[60, -9], [74, -24], [80, -42], [70, -60, 1], [65, -46], [58, -50, 1], [56, -34], [50, -12]]],
    };
    const RIB = { 1: [[4, 5], [4, 7], [3, 9], [2, 11], [2, 13]], 2: [[3, 5], [3, 7], [2, 9], [2, 11]], 3: [[3, 5], [3, 7], [2, 9], [1, 11], [1, 13]], 4: [[3, 6], [2, 8], [2, 10]] };
    for (const n of [1, 2, 3, 4]) D['pigeon' + n] = () => {
        const [near, far] = PIG[n], quill = (i, j) => { const w = near[i], v = near[j] ?? near[near.length - 1], m = [(w[0] + v[0]) / 2 + 2, (w[1] + v[1]) / 2 - 1]; return L([[lerpN(w[0], v[0], 0.25), lerpN(w[1], v[1], 0.25)], m, [lerpN(w[0], v[0], 0.94), lerpN(w[1], v[1], 0.94)]], 1.5, '#6f84a4', 0.8, 0.7); };
        return {
            name: 'pigeon' + n, box: [-48, -106, 186, 192], at: [46, 2], cell: 0.8, mats: { w: '#f8f1e2', w2: '#dfe0de' },
            parts: [
                { n: 'wFar', mat: 'w2', far: 0.7, p: far, flat: 1.6 },
                { n: 'tail', mat: 'w', p: [[18, -4], [2, -7], [-24, -12], [-40, -13, 1], [-37, -7], [-43, -3, 1], [-38, 1], [-42, 6, 1], [-34, 8], [-34, 13, 1], [-18, 10], [2, 8], [16, 7]], flat: 1.6 },
                { n: 'body', mat: 'w', p: [[4, 0], [16, -7], [34, -11], [54, -13], [68, -17], [77, -24], [86, -27], [94, -24], [97, -18], [94, -12], [87, -7], [81, 1], [70, 11], [54, 16], [36, 15], [18, 9]], flat: 0.05, bumps: [[62, 2, 16, 9, -0.4, 1.4]] },
                { n: 'wing', mat: 'w', p: near, flat: 1.5, soft: [[48, -1, 13]], bumps: [[near[2][0] - 8, near[2][1] + (n === 3 ? -6 : 8), 14, 7, 0.6, 1.4]] },
            ],
            marks: [{ fill: [[96, -21], [104, -17.6, 1], [96, -15.4]], c: '#c98a4a' }, { dot: [89.6, -20.4, 1.9], c: '#1a1420' }, { dot: [90.2, -21, 0.6], c: 'light' }, ...RIB[n].map(([i, j]) => quill(i, j)), L([[2, -3], [-18, -6], [-36, -7]], 1.2, '#6f84a4', 0.7), L([[4, 1], [-16, 1], [-37, 1]], 1.2, '#6f84a4', 0.7), L([[4, 4], [-14, 6], [-33, 8]], 1.2, '#6f84a4', 0.7)],
        };
    };

    // ==== the laurel ==================================================================
    D.laurel = (o = {}) => {
        const parts = [], marks = [], R = 58, back = o.half !== 'front', front = o.half !== 'back';
        const leaf = (h, s, out, k) => { const [x, y] = [cos(h) * R, sin(h) * R * 0.94], a = h + s * (PI / 2) + out, c = cos(a), n = sin(a); return [[0, 0], [7, -4.6], [16, -5.6], [25, 0, 1], [16, 5.6], [7, 4.6]].map(([u, v, z]) => [x + (u * c - v * n) * k, y + (u * n + v * c) * k, ...(z ? [z] : [])]); };
        // two branches rise from the bottom and meet at the top
        for (const s of [-1, 1]) for (let i = 0; i < 9; i++) for (const e of [-0.55, 0.5]) {
            const h = PI / 2 - s * (0.12 + i * 0.32), top = sin(h) < -0.2; if ((top && !back) || (!top && !front)) continue;
            const p = leaf(h, -s, e * s, 0.96); parts.push({ n: 'leaf', mat: GILT, p, flat: 0.05 }); marks.push(L([p[0], p[3]], 0.9, 'ink', 0.5));
        }
        if (front) { parts.push({ n: 'bow', mat: 'red', p: [[-4, 50], [-22, 44], [-24, 60], [-4, 60]] }, { n: 'bow', mat: 'red', p: [[4, 50], [22, 44], [24, 60], [4, 60]] }, { n: 'knot', mat: 'red', p: el(0, 55, 6, 6, 10) }); }
        return { name: 'laurel', box: [-92, -92, 184, 184], at: [0, 0], cell: 0.7, parts, marks };
    };
})();
