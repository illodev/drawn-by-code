// Riku: the boy with the walkman, 17. Tousled black hair, slate eyes, an olive T-shirt with a
// white seagull printed on it, headphones with orange foam pads round his neck.
// Every view is a drawing authored here, point by point. Global: Riku. Needs Cel.
//
// The head follows the same construction as Akane's (cast/akane.js: the proportions of the
// frames the user gave as the bar), with a boy's changes: the eyes about as tall as wide, a
// smaller iris cut by the upper lid, heavy brows close above them, a chin a little longer with
// a hint of an angle at the jaw's corner, a neck 0.45 of the face's width and shoulders wider
// than the head with its hair.
//
// Units: the near eye is 47 wide (W). The origin is on the eye line, at the near eye's inner
// corner. He faces screen-right (the far eye is at positive x). The light comes from the upper
// left of the screen: the hair's light is there, the cloth's one shade tone is on the right and
// under forms. Skin is flat.
const Riku = (() => {
    const C = {
        skin: '#f6d0c8', skinShade: '#e0ab9e', // a shade tanner than hers; lands on #d49f84 under the print finish, as the reference's skin
        // black hair, as the period painted it: near the print's black, its light a dark slate band
        hair: '#16161d', hairLight: '#363c50', hairDark: '#0b0b10', strand: '#363c50',
        // the trace line where it runs over the hair's own paint: Cel.INK lands lighter than the
        // hair under the finish and would vanish, so there the line is the finish's darkest paint
        hairLine: '#08080b',
        white: '#fffaf3', whiteShade: '#cfc9d4',
        iris: '#5b6e86', irisDark: '#2c3545', irisLight: '#9ab2c6', pupil: '#181b26', ring: '#232936',
        shirt: '#86a766', shirtShade: '#6c8e50', rib: '#75965b', ribShade: '#597845', // paints that land olive (#8d9150, #727a3c) under the broadcast finish: the olive chosen by eye landed khaki
        print: '#f6f2e6', printShade: '#cfcdbf',
        foam: '#f08c3a', foamShade: '#c9642a', foamLight: '#f9b168', foamPore: '#a14c1f',
        shell: '#3a3a44', shellLight: '#6f7180', band: '#b9bcc6', bandShade: '#7c8090',
        blush: '#e27b77', blushSoft: '#f2c0b9', sweat: '#cfe9f4', sweatShade: '#8fc0d8', sweatLine: '#3f6f8c',
        mouth: '#a8534f', mouthDark: '#6f3236', tongue: '#d88279', tooth: '#fffaf3',
    };
    // His paints are the reference stills' own (measured on the whole figure «The video shop» is
    // traced from, cast/cels/riku-back.js), asked of the film's print so that they land on them:
    // the drawings authored here and the traced cels are one character in one set of paints (the
    // hand of the shop's insert is the skin of the wide shot before it). His hair's light is the
    // still's stroke of light, kept a step above the print's black (cast/rikucel.js).
    const REF = {
        skin: '#f7a96d', skinShade: '#cb7e4d', shirt: '#968e3e', shirtShade: '#474d2a', rib: '#878038', ribShade: '#3f4526',
        hair: '#1f2018', hairLight: '#433b30', hairDark: '#17180f', strand: '#433b30',
    };
    if (typeof CelFilm !== 'undefined' && CelFilm.paint) for (const k of Object.keys(REF)) C[k] = CelFilm.paint(REF[k], 'print', { hue: 1, white: '#fdcf9d' });

    // --- small helpers (local: the kit has no equivalent) ----------------------------------------
    // an inner line: Cel.FINE, starting thin and lifting off thin
    const fine = (g, spec, seed, o = {}) => Cel.line(g, spec, { w: Cel.FINE, seed, taper: [0.22, 0.45], tip: 0.12, ...o });
    // part of an ellipse as points, from angle a0 to a1 (radians, clockwise on screen)
    const arc = (cx, cy, rx, ry, rot, a0, a1, n = 8) => {
        const out = [];
        for (let i = 0; i <= n; i++) {
            const a = a0 + ((a1 - a0) * i) / n, x = Math.cos(a) * rx, y = Math.sin(a) * ry;
            out.push([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]);
        }
        return out;
    };
    // a closed sliver between two arcs: the light on a rim, a crescent of shade
    const sliver = (a, b) => {
        const s = [...a.map((p) => [p[0], p[1]]), ...[...b].reverse().map((p) => [p[0], p[1]])];
        s[0][2] = 1; s[a.length - 1][2] = 1; s[a.length][2] = 1; s[s.length - 1][2] = 1;
        return s;
    };
    const hexMix = (a, b, u) => {
        const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
        const A = p(a), B = p(b);
        return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * u).toString(16).padStart(2, '0')).join('');
    };
    // a short straight stroke as three points (a spec of two has no middle to take the weight:
    // the kit would draw it at the width of its tip), with a slight bow
    const seg = (x0, y0, x1, y1, bow = 0) => [[x0, y0], [(x0 + x1) / 2 - (y1 - y0) * bow, (y0 + y1) / 2 + (x1 - x0) * bow], [x1, y1]];
    // a row of stitches along a path: short dashes of uneven length, each a stroke
    const stitches = (g, spec, n, seed, o = {}) => {
        const pts = Cel.path(spec), r = Motion.rng(seed);
        for (let i = 0; i < n; i++) {
            const u0 = (i + 0.12 + r() * 0.16) / n, u1 = (i + 0.62 + r() * 0.2) / n;
            const a = Cel.along(pts, u0), b = Cel.along(pts, u1);
            Cel.line(g, seg(a[0], a[1], b[0], b[1]), { w: Cel.FINE * 0.85, seed: seed + i, taper: [0.3, 0.3], tip: 0.3, press: 0, ...o });
        }
    };
    // The tufts' tips of a contour as indexes, found once from their coordinates: [[x, y, len]…]
    const tipsOf = (spec, list) => list.map(([x, y, len]) => [spec.findIndex((p) => p[0] === x && p[1] === y), len]);
    // A second drawing of a contour for the jolt: every tuft lengthened along its own lean (a
    // negative length lifts a strand of the fringe instead). j 0..1.
    const stretch = (spec, tips, j) => {
        if (!j) return spec;
        const n = spec.length, out = spec.map((p) => [p[0], p[1], p[2]]);
        for (const [i, len] of tips) {
            if (i < 0) continue;
            let a = i - 1, b = i + 1;
            while (a > 0 && !spec[a][2]) a--;
            while (b < n - 1 && !spec[b][2]) b++;
            const A = spec[a], B = spec[b], T = spec[i];
            const dx = T[0] - (A[0] + B[0]) / 2, dy = T[1] - (A[1] + B[1]) / 2, d = Math.hypot(dx, dy) || 1;
            for (let k = a + 1; k < b; k++) {
                const w = k === i ? 1 : Math.pow(k < i ? (k - a) / (i - a) : (b - k) / (b - i), 1.6);
                out[k][0] += (dx / d) * len * j * w;
                out[k][1] += (dy / d) * len * j * w;
            }
        }
        return out;
    };

    // --- the head, three quarters ---------------------------------------------------------------
    // the upper lash: heaviest over the outer third, no ticks (a boy's eye)
    const lash = (u) => 0.42 + 0.58 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.05 + u * 0.72)), 0.8);
    const EYE_NEAR = {
        upper: [[-1, 7], [-4.5, -4.5], [-12.5, -14.8], [-24, -20.6], [-36, -20.6], [-45, -13], [-48.5, 2.5]],
        lower: [[-1, 7], [-5, 14.2], [-13, 20], [-25, 22.6], [-36, 21], [-44.5, 13.8], [-48.5, 2.5]],
        shut: [[-1, 7], [-6, 12], [-14, 16.5], [-25, 18.5], [-36, 17], [-44, 12], [-48.5, 6]],
        iris: { x: -24.2, y: 0.8, rx: 12.4, ry: 20.2 },
        pupil: { rx: 0.46, ry: 0.46 },
        col: C, shadow: 4.2,
        lights: [{ x: -4.6, y: -8.6, rx: 4.5, ry: 6.2, rot: -0.3 }, { x: 5, y: 9.6, rx: 2, ry: 2.6 }, { x: -7.6, y: 1.6, rx: 1.05, ry: 1.3 }],
        lash, lashW: 3.5, flickW: 1.4,
        flicks: [],
        shutLashes: [],
        lowerLine: [[-32, 22.5], [-40.5, 18.4], [-46.5, 10]],
        crease: [[-13, -23.2], [-24, -26.6], [-36, -26.5], [-45.5, -20.6]],
        brow: [[2, -26.2], [-10, -31.2], [-27, -33.2], [-42, -30], [-52.5, -23.2]],
    };
    const EYE_FAR = {
        upper: [[31.5, 6], [34, -5], [39.5, -14.6], [46.5, -19.3], [53.5, -18.2], [58.5, -11], [60.5, 2.5]],
        lower: [[31.5, 6], [34, 13.2], [40, 19], [47, 21.5], [53.5, 19.8], [58, 13], [60.5, 2.5]],
        shut: [[31.5, 6], [35, 11], [40.5, 15.5], [47, 17.5], [53.5, 16], [58, 11], [60.5, 6]],
        iris: { x: 47.3, y: 0.6, rx: 8.4, ry: 19 },
        pupil: { rx: 0.46, ry: 0.46 },
        col: C, shadow: 4,
        lights: [{ x: -3.2, y: -8.2, rx: 3, ry: 5.8, rot: -0.3 }, { x: 3.4, y: 9.2, rx: 1.45, ry: 2.3 }, { x: -5, y: 1.6, rx: 0.8, ry: 1.1 }],
        lash, lashW: 3.2, flickW: 1.4,
        flicks: [],
        shutLashes: [],
        lowerLine: [[50, 21], [55.5, 17.3], [59.5, 9.5]],
        crease: [[38.5, -22.6], [46, -25.4], [53.5, -24.6], [58.8, -19.4]],
        brow: [[30, -26.2], [39, -31.2], [50, -32.6], [60, -28.4], [65, -22.6]],
    };
    // the brows: a heavy stroke, fullest near the nose's side, thinning to the tail
    const browW = (u) => (0.74 + 0.26 * Math.min(1, u / 0.22)) * (1 - 0.8 * Math.pow(Math.max(0, (u - 0.42) / 0.58), 1.25));
    // the face: the far contour drops past the far eye, the cheek turns in with a hint of an
    // angle to a small blunt chin, and the jaw runs straighter than a child's to its corner
    // under the ear
    const FACE = [[58, -72], [71.5, -44], [74.5, -14], [74, 4], [70, 24], [62, 42], [52, 57.5], [41.5, 70], [31, 78.5], [21.5, 81.5], [12, 80.5], [-6, 76], [-30, 67], [-52.5, 52.5], [-62.5, 39], [-66.8, 22], [-69, 2], [-70, -30], [-52, -70], [0, -82]];
    const EAR = [[-66, 4, 1], [-73, -5], [-83, 0], [-87, 16], [-83, 33], [-74, 43], [-66, 37, 1]];

    // The hair: a tousled mass that keeps the skull's round, with a few hairs that will not lie
    // down (the cowlick, a thin one lifting over the long feather, a wisp splitting from the far
    // lock's tip). Clockwise from the far temple, over the top, down the back of the head to the
    // nape: the far side's lock tucked under the swell of the top, the cowlick at the crown, one
    // long low feather, then the back's cluster of three and the ragged nape. No two tufts the
    // same size or lean, none evenly spaced.
    const MASS = [
        [70, -18], [84, -34], [87, -36, 1],
        [89.5, -28], [93, -20, 1], [92.8, -27], [92.6, -34, 1], [95, -31.5], [98.5, -25.5, 1], [98.2, -37], [95.6, -49], [92, -60], [89.8, -72], [85.5, -89], [79.5, -101], [73.5, -108.5, 1], // the far side's lock, flicking out at its tip, tucked under…
        [75, -115.5], [70.5, -122], [61, -128.5], [48, -134], [34, -138.5], [22, -141.5], [15.5, -142.5], // …the swell of the top
        [14.5, -148], [9.5, -154], [0, -158, 1], [5, -152.5], [7, -146.5], [6.5, -141.5, 1], // a cowlick at the crown, thin, curling back
        [-10, -144.5], [-32, -144.5], [-52, -140], [-70, -133, 1], [-80, -135.6], [-91.5, -135, 1], [-84.5, -131.6], [-79.5, -128, 1], [-88, -124.8], [-98, -122.5, 1], [-91, -116.5], [-87, -110.5, 1], // a thin hair lifting over one long low feather
        [-97, -108], [-110.5, -100], [-122, -88], [-130, -72, 1], [-120.5, -78.5], [-113.5, -76.5], [-109.5, -68, 1], // the back's cluster: a big one…
        [-116.5, -62], [-124, -52, 1], [-115.5, -52], [-112, -45, 1], // …a spike…
        [-119, -36], [-126, -22], [-128, -6, 1], [-120.5, -14], [-114.5, -16], [-110, -8, 1], // …and one hooking down
        [-113, 4], [-115.5, 17], [-117, 30, 1], [-110, 23], [-106, 17, 1],
        [-105, 30], [-102, 44], [-98, 57, 1], [-94.5, 46], [-92, 40, 1], // the ragged nape
        [-89.5, 47], [-87, 52.5, 1], [-85, 45], [-83, 40, 1],
        [-81, 52], [-77, 66, 1], [-74, 52], [-71, 42, 1],
        [-64, 30], [-56, -10], [0, -50], [50, -40],
    ];
    const MASS_TIPS = tipsOf(MASS, [[93, -20, 6], [98.5, -25.5, 5], [0, -158, 10], [-91.5, -135, 7], [-98, -122.5, 12], [-130, -72, 13], [-124, -52, 7], [-128, -6, 10], [-117, 30, 7], [-98, 57, 5], [-87, 52.5, 3], [-77, 66, 4]]);
    // the hair near the neck lies under the rest: the one darker tone, hard-edged
    const UNDER = [
        [[-99, -16, 1], [-102, 6], [-100, 26], [-96.5, 44], [-92, 62, 1], [-66, 70], [-58, 40], [-62, 0], [-80, -20]],
    ];
    // the side of each tuft away from the light (painted inside the silhouette)
    const TUFT_SHADE = [
        [[93, -20, 1], [91.5, -34], [89.5, -50], [86, -66, 1], [96, -60], [97, -30]],
        [[-98, -122.5, 1], [-88, -123.5], [-77, -121.5], [-64, -115.5, 1], [-76, -114], [-87, -110.5, 1], [-92, -110], [-99, -116]],
        [[-130, -72, 1], [-121, -82.5], [-110.5, -85], [-100, -80.5], [-92, -74, 1], [-101, -73], [-109.5, -68, 1], [-116, -66], [-126, -62]],
        [[-128, -6, 1], [-124.5, -19.5], [-117, -28.5], [-107, -32], [-99, -28, 1], [-105, -20], [-110, -8, 1], [-116, -6], [-124, -2]],
        [[-117, 30, 1], [-114.5, 17], [-110, 5], [-101, -3, 1], [-105, 6], [-106, 17, 1], [-107, 24], [-112, 32]],
    ];
    // where one tuft lies over the next, its edge runs on into the mass
    const TUFT_LINES = [
        [[87, -36], [86.5, -50], [83, -64]],
        [[73.5, -108.5], [70.5, -97], [71.5, -84]],
        [[32, -128], [48, -113], [58, -95], [62, -76]],
        [[-24, -135.5], [-42, -131], [-57, -123.5]],
        [[6.5, -141.5], [4.5, -134], [7, -127]],
        [[-5, -139.5], [-11, -131], [-13.5, -121]], // the crown, where the hair parts round the cowlick's root
        [[17.5, -138], [23.5, -130.5], [26, -122]],
        [[-87, -110.5], [-76, -114], [-64, -115.5]],
        [[-109.5, -68], [-101, -73], [-92, -74]],
        [[-112, -45], [-104, -52], [-96, -54]],
        [[-110, -8], [-105, -20], [-99, -28]],
        [[-106, 17], [-105, 6], [-101, -3]],
        [[-92, 40], [-93.5, 30], [-92.5, 21]],
        [[-83, 40], [-84.2, 35], [-84.5, 30]],
    ];
    const CAP_TOP = [[84, -46], [82, -78], [66, -106], [32, -127], [-10, -138], [-54, -130], [-84, -108], [-104, -72], [-102, -40]];
    // The fringe, from the near ear to the far temple: a tuft over the top of the ear, the
    // sideburn in front of it, a strand at the temple; over each eye two pointed gaps of
    // forehead either side of a short strand (the brows show in them); three strands between
    // the eyes that overlap, the long one in front; and two at the far temple, the last hanging
    // past the face's contour. Each strand's two edges bend the same way.
    const FRINGE = [
        [-97, -36], [-93, -20], [-89.5, -8], [-87, 6, 1],
        [-83.5, -3], [-80.5, -13, 1],
        [-77.5, 0], [-73, 15], [-67, 31, 1],
        [-65, 15], [-63.5, -4], [-62.5, -22, 1],
        [-60.5, -21], [-56.5, -18.5, 1],
        [-54, -27], [-50.5, -39], [-47, -52, 1],
        [-44, -44], [-40, -38, 1],
        [-37.5, -46], [-33, -57, 1],
        [-29, -46], [-22, -35], [-13, -25, 1],
        [-12, -32.5], [-9.5, -40, 1],
        [-8, -31], [-4, -20, 1],
        [-3, -24], [-1.5, -28.5, 1],
        [0.5, -18], [5.5, -8], [13, 0, 1],
        [16, -9], [19, -21], [20.5, -33, 1],
        [22.5, -23], [27, -14, 1],
        [30, -25], [34.5, -41], [38, -56, 1],
        [41, -47], [45.5, -39.5, 1],
        [48.5, -46], [52, -52, 1],
        [55, -40], [57.5, -26], [61.5, -14, 1],
        [65.5, -22], [67.5, -31, 1],
        [68, -20], [70.5, -8], [76, 2, 1],
        [80.5, -9], [83.5, -24], [85, -40],
    ];
    const FRINGE_TIPS = tipsOf(FRINGE, [[-87, 6, -3], [-67, 31, -4], [-56.5, -18.5, -3], [-40, -38, -3], [-13, -25, -4], [-4, -20, -3], [13, 0, -6], [27, -14, -3], [45.5, -39.5, -3], [61.5, -14, -4], [76, 2, -5]]);
    // where the strands part and overlap, the line runs up into the hair
    const STRANDS = [
        [[-80.5, -13], [-83.5, -28], [-89, -42]],
        [[-62.5, -22], [-64.5, -38], [-69.5, -54]],
        [[-47, -52], [-50, -68], [-49.5, -86], [-44, -104]],
        [[-33, -57], [-35.5, -72], [-34, -90], [-28, -110]],
        [[-9.5, -40], [-13, -58], [-14, -78], [-11, -100]],
        [[-1.5, -28.5], [-2.5, -40], [-4.5, -52]],
        [[20.5, -33], [20, -52], [17, -72], [12, -90]],
        [[38, -56], [38, -72], [34, -90], [26, -106]],
        [[52, -52], [53, -66], [50, -82]],
        [[67.5, -31], [69, -48], [67, -64]],
    ];
    // under the long strand, on the one behind it; under the temple strand, on the last lock
    const FRINGE_SHADE = [
        [[20.5, -33, 1], [20, -52], [17, -72, 1], [24.5, -55], [26.5, -38], [24, -24]],
        [[67.5, -31, 1], [69, -48], [67, -64, 1], [73, -50], [73.5, -33], [70, -22]],
    ];
    // An extreme close-up is a bigger drawing of less: the fringe fills the frame, so it gets
    // strands of its own inside the big ones, and three that catch the light.
    const FRINGE_FINE = [
        [[-70, -32], [-68.6, -9], [-67.6, 13]],
        [[-40.6, -62], [-41, -51], [-40.3, -43.5]],
        [[-28, -64], [-21.5, -46], [-15.5, -32]],
        [[1.5, -64], [4.2, -39], [9.8, -13]],
        [[12, -60], [13.8, -40], [13.4, -17]],
        [[26.2, -58], [26.9, -40], [26.6, -23.5]],
        [[45, -63], [45.6, -53], [45.5, -45.5]],
        [[59, -61], [59.6, -40], [60.8, -23]],
        [[75.5, -50], [74.2, -28], [75.3, -9]],
    ];
    const FRINGE_GLINTS = [
        [[-32, -53, 1], [-28, -43], [-22.5, -34, 1], [-26.4, -44]],
        [[-1.4, -45, 1], [0.8, -32.5], [4.6, -20.5, 1], [2, -33.5]],
        [[55.8, -45, 1], [56.6, -35], [58.6, -25, 1], [58, -35]],
    ];
    // The hair's light: a broken band that follows the skull, a few streaks each lying along the
    // hair's own fall. Round the back of the head they run with the contour; over the forehead
    // they run down the fringe's strands, long and short.
    const LIGHTS = [
        [[-58, -110.5, 1], [-73.5, -103.5], [-85.5, -92.5], [-92, -78.5, 1], [-83, -87], [-73, -96.5], [-64, -104.5]],
        [[-93.5, -70.5, 1], [-97.5, -62.5], [-97.8, -54.5, 1], [-95, -62.5]],
        [[-49, -107, 1], [-61, -99.5], [-69.5, -90.5, 1], [-63, -94]],
        [[-46.5, -106, 1], [-51.5, -94], [-53, -78, 1], [-56, -93]],
        [[-37, -103, 1], [-39, -94], [-39.5, -85, 1], [-41, -94]],
        [[-23, -109, 1], [-25.5, -93], [-25.5, -73, 1], [-32, -92]],
        [[-5, -102, 1], [-5.5, -86], [-3.5, -64, 1], [-12, -84]],
        [[4.5, -99, 1], [6, -90], [7, -81, 1], [3.5, -90]],
        [[17, -101, 1], [22.5, -89], [24.5, -75, 1], [17.5, -88]],
        [[36, -96, 1], [41, -87], [43.5, -78, 1], [38.5, -86.5]],
    ];

    // --- the body, in the head's units ----------------------------------------------------------
    const NECK = [[-54, 44, 1], [-60, 74], [-62.5, 97, 1], [-44, 109], [-12, 112], [10.5, 106, 1], [9, 96], [8.6, 88], [7, 80], [5.5, 72, 1]];
    // the ribbed neck of the T-shirt: its outer and inner edges, from the near side to the far
    const COLLAR_OUT = [[-70.5, 94.5], [-58, 109], [-34, 117], [-9, 117.5], [10, 110], [19, 98]];
    const COLLAR_IN = [[-63, 94.5], [-51, 103.5], [-31, 108.5], [-10, 108.5], [5, 103], [11.2, 96]];
    // The T-shirt hangs from the shoulders: each slopes from the collar to its point, where the
    // sleeve takes over round the top of the arm. The near arm hangs in front of the chest's
    // side, the far sleeve comes out from behind the chest.
    const TORSO = [
        [-70.5, 94.5, 1], [-90, 99.5], [-112, 105.5], [-132, 112.5], [-146, 120.5, 1], // the near shoulder's slope
        [-150, 140], [-154, 180], [-156, 209, 1], [-158, 262], [-156, 330], [-154, 410], [-152, 500, 1], // (under the sleeve, behind the arm)
        [87, 500, 1], [87, 410], [89.5, 330], [92, 262], [90.5, 214, 1], // the far side, up to the armpit
        [93, 190], [92.5, 164], [89.5, 140], [84, 122, 1], // the chest's edge against the far sleeve
        [66, 114], [42, 105.5], [19, 98, 1], [-10, 112, 1], [-50, 107, 1],
    ];
    // the near sleeve: round the shoulder, down to the hem, back up to the armpit, and the
    // armhole's seam (the last run, an inner line) bowing towards the chest
    // (a T-shirt's sleeve: it hangs open, wider than the arm, with a plain hem; a hem that curls in with ticks above it reads as a puffed sleeve)
    const SLEEVE_OUT = [[-146, 120.5], [-158, 125], [-169, 134], [-179, 150], [-186, 172], [-190.5, 196], [-194, 218], [-196.5, 238]];
    const SLEEVE_HEM = [[-196.5, 238], [-185, 245.5], [-169, 249], [-153, 247], [-140.5, 241]];
    const SLEEVE_IN = [[-140.5, 241], [-141.5, 229], [-145, 217], [-150, 209]];
    const SLEEVE_SEAM = [[-150, 209], [-143.5, 188], [-140.5, 165], [-141.5, 142], [-146, 120.5]];
    const SLEEVE_NEAR = [SLEEVE_OUT, SLEEVE_HEM, SLEEVE_IN, SLEEVE_SEAM].flatMap((r) => r.slice(0, -1).map((p, i) => [p[0], p[1], i === 0 ? 1 : 0]));
    const ARM_NEAR = [[-187.5, 236, 1], [-188.5, 280], [-186, 322], [-187, 350], [-184.5, 420], [-180, 500, 1], [-146, 500, 1], [-149, 420], [-148.5, 352], [-150.5, 326], [-151, 290], [-150, 238, 1]];
    const SLEEVE_FAR = [[80, 120, 1], [95, 125.5], [106, 135], [114, 151], [118.5, 174], [120.5, 198], [122, 220], [123.5, 234, 1], [112, 239.5], [99, 240], [88, 234.5, 1], [88, 200], [86, 150]];
    const ARM_FAR = [[116.5, 232, 1], [117, 280], [115, 322], [115.5, 350], [113, 420], [109, 500, 1], [86, 500, 1], [86, 232, 1]];
    // the seagull on his chest: two wing arcs and a body, printed in white
    const GULL_WING_NEAR = [[-15.7, 205.6, 1], [-29.5, 189.5], [-45.6, 182], [-61.7, 184.9], [-74.3, 195.3, 1], [-61.7, 191.8], [-47.9, 192.4], [-35.3, 199.3], [-23.8, 210.2, 1]];
    const GULL_WING_FAR = [[-8.8, 203.3, 1], [0.4, 188.9], [11.9, 181.4], [23.4, 182.6], [32.6, 190.1, 1], [22.8, 188.3], [13.6, 189.5], [5, 196.4], [-3.1, 207.3, 1]];
    const GULL_BODY = [[-31.8, 215.4, 1], [-22.6, 207.3], [-11.1, 202.7], [-0.8, 201], [4.4, 203.3, 1], [9.6, 205, 1], [3.8, 207.3, 1], [-4.2, 211.9], [-15.7, 215.9], [-26, 217.7]];

    // --- the rig: the drawing given a body in metres ---------------------------------------------
    // The close-up is authored as a drawing, but headphones that go on and arms that rise are
    // things in space (cast/hand3.js draws a forearm and a hand as a camera sees them). So the
    // drawing is given a body that its own points sit on. The camera is at the origin looking down
    // +z (x to the right, y up: the sets' world); the near eye's inner corner is RIG_D in front of
    // it, and there a unit of the drawing is a millimetre (the head is 225 units from crown to chin,
    // a boy's 0.23 m). W3(u, v, z) is the drawing's point (u, v) put at the depth z: every point of
    // the rig is a point of the drawing at the depth its place in the body gives, so whatever is
    // built on the rig lands on the drawing. His torso is turned 38° from the camera towards the
    // right of the screen, his head 35°: FB, FH the way they face, RB, RH his right (the near side).
    const RIG_D = 1.8, F_U = 1000 * RIG_D, RAD = Math.PI / 180;
    const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(a[0], a[1], a[2]), unit = (a) => mul(a, 1 / (len(a) || 1));
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const lerp = (a, b, u) => a + (b - a) * u, mix3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)], nlerp = (a, b, u) => unit(mix3(a, b, u));
    const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), smooth = (u) => { const c = clamp(u); return c * c * (3 - 2 * c); };
    const W3 = (u, v, z) => [(u * z) / F_U, (-v * z) / F_U, z];
    const U2 = (p) => [(F_U * p[0]) / p[2], (-F_U * p[1]) / p[2]];
    const yawed = (deg) => { const a = deg * RAD; return { F: [Math.sin(a), 0, -Math.cos(a)], R: [-Math.cos(a), 0, -Math.sin(a)] }; };
    const UP = [0, 1, 0], { F: FB, R: RB } = yawed(38), { F: FH, R: RH } = yawed(35);
    // depths: the head's middle (between the ears) 7.7 cm behind the near eye's corner; the
    // middle between the shoulder joints under it, 2.3 cm further back
    const Z_HEAD = RIG_D + 0.077, Z_MID = RIG_D + 0.1;
    // the shoulder joints, a slim boy's 0.35 m apart (their screen places: the hanging arms' axes
    // under the shoulders' caps); the ears (the far one is behind the far cheek)
    const SHOULDER = { near: W3(-160, 152, Z_MID - 0.105), far: W3(98, 154, Z_MID + 0.105) };
    const EARS = { near: W3(-77, 19, Z_HEAD - 0.046), far: W3(54, 24, Z_HEAD + 0.046) };

    // A turn of the drawing about a point of it (u, v), clockwise on the screen: of a place of the
    // drawing, of a point of the rig (about the line through that point along the camera's axis,
    // so it lands where the turned drawing has it) and of a way (n, a: a cup's axes).
    // a closed spec's outline pushed out by d (the drawing's units), as a dense polyline
    const grown = (spec, d) => {
        const P = Cel.path(spec, true), n = P.length;
        let A = 0;
        for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; A += a[0] * b[1] - b[0] * a[1]; }
        const sg = A > 0 ? 1 : -1;
        return P.map((p, i) => { const a = P[(i + n - 1) % n], b = P[(i + 1) % n], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1; return [p[0] + (sg * ty * d) / l, p[1] - (sg * tx * d) / l]; });
    };
    const turn2 = (p, c, a) => { const co = Math.cos(a), si = Math.sin(a), dx = p[0] - c[0], dy = p[1] - c[1]; return [c[0] + dx * co - dy * si, c[1] + dx * si + dy * co]; };
    const turnDir = (d, a) => { const co = Math.cos(a), si = Math.sin(a); return [d[0] * co + d[1] * si, -d[0] * si + d[1] * co, d[2]]; };
    // The head's two pivots: a nod turns it about the top of the neck (under the jaw), a tilt
    // towards his left shoulder about the neck's foot in the collar (the neck goes with it, its
    // foot inside the collar). st.nod, st.tilt 0..1.
    const NOD = { at: [-16, 60], deg: 5 }, TILT = { at: [-26, 104], deg: 6 };
    const headOf = (st) => {
        const an = (st.nod ?? 0) * NOD.deg * RAD, at = (st.tilt ?? 0) * TILT.deg * RAD;
        const pt = (p) => turn2(turn2(p, NOD.at, an), TILT.at, at);
        return { an, at, any: !!(an || at), pt, p3: (q) => { const [u, v] = pt(U2(q)); return W3(u, v, q[2]); }, dir: (d) => turnDir(d, an + at) };
    };
    // the drawing's own transform for the head's layers (and the tilt alone for the neck)
    const headXf = (g, H, fn, neck = false) => {
        if (!H.any) return fn();
        g.save();
        g.translate(TILT.at[0], TILT.at[1]); g.rotate(H.at); g.translate(-TILT.at[0], -TILT.at[1]);
        if (!neck) { g.translate(NOD.at[0], NOD.at[1]); g.rotate(H.an); g.translate(-NOD.at[0], -NOD.at[1]); }
        fn();
        g.restore();
    };

    // --- the headphones going on -----------------------------------------------------------------
    // A cup in metres: the foam pad's face is a disc of radius r at its centre C, the pad 8 mm
    // thick behind it; the shell holds the pad, its rim 3 mm and its back 9.5 mm behind the face,
    // radius rs. n: out of the foam (towards the ear when worn); a: towards its hinge (up); b = n × a.
    // At rest (st.phones 0) they lie on his collarbones, the foam towards us (the drawing's own
    // cups, phones() below, fit to them); worn (1), the near pad on the near ear and the far one on
    // the far ear, both foams turned to his head. Between, each rides up the side of his neck on a
    // curve that swings out round the jaw, turning as it goes (the foam from the front to the ear),
    // and goes with the head as it comes onto it.
    const CUP = { r: 0.0224, rs: 0.0251, pad: 0.008, rim: 0.003, back: 0.0095 };
    const CUPS = {
        near: { C0: W3(-93, 139, 1.804), n0: unit([0.34, -0.17, -0.92]), C1: add(EARS.near, mul(RH, 0.005)), n1: mul(RH, -1), out: RB },
        far: { C0: W3(40, 131, 1.902), n0: unit([0.82, -0.1, -0.56]), C1: add(EARS.far, mul(RH, -0.005)), n1: RH, out: mul(RB, -1) },
    };
    const squareTo = (v, n) => unit(sub(v, mul(n, dot(v, n))));
    function cupFrame(side, k, st = {}) {
        const Q = CUPS[side], u = clamp(k), Cm = add(mix3(Q.C0, Q.C1, 0.5), add(add(mul(Q.out, 0.022), mul(FB, 0.022)), [0, -0.004, 0]));
        let C = add(add(mul(Q.C0, (1 - u) * (1 - u)), mul(Cm, 2 * u * (1 - u))), mul(Q.C1, u * u)), n = nlerp(Q.n0, Q.n1, u), a = squareTo(UP, n);
        // (on a curve out and forward round his jaw) on the head it nods and tilts with it
        const H = headOf(st), w = smooth((u - 0.55) / 0.45);
        if (H.any && w > 0) {
            const Ch = H.p3(C);
            C = mix3(C, Ch, w); n = nlerp(n, H.dir(n), w); a = squareTo(nlerp(a, H.dir(a), w), n);
        }
        return { C, n, a, b: cross(n, a), r: CUP.r, rs: CUP.rs, k: u };
    }
    // a circle of the cup, as points of the drawing
    const ring = (F, c, r, m = 20) => Array.from({ length: m }, (_, i) => { const t = (i / m) * Math.PI * 2; return U2(add(c, add(mul(F.a, r * Math.cos(t)), mul(F.b, r * Math.sin(t))))); });
    // the ellipse a circle of the cup makes on the drawing: centre, semi-axes and turn (from the
    // images of its two radii, as conjugate semi-diameters)
    function ellipseOf(F, c, r) {
        const o = U2(c), pa = sub2(U2(add(c, mul(F.a, r))), o), pb = sub2(U2(add(c, mul(F.b, r))), o);
        const A = pa[0] * pa[0] + pb[0] * pb[0], B = pa[0] * pa[1] + pb[0] * pb[1], D = pa[1] * pa[1] + pb[1] * pb[1];
        const tr = (A + D) / 2, df = Math.sqrt(Math.max(0, ((A - D) / 2) ** 2 + B * B)), rot = 0.5 * Math.atan2(2 * B, A - D);
        return { x: o[0], y: o[1], rx: Math.sqrt(tr + df), ry: Math.sqrt(Math.max(0, tr - df)), rot };
    }
    const sub2 = (a, b) => [a[0] - b[0], a[1] - b[1]];
    // the convex hull of points (the outline of a solid of revolution seen from anywhere)
    function hull(pts) {
        const P = pts.map((p) => [p[0], p[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
        const lo = [], hi = [];
        for (const p of P) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
        for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; while (hi.length >= 2 && cr(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop(); hi.push(p); }
        return lo.slice(0, -1).concat(hi.slice(0, -1));
    }
    // --- cast shadows (when he is not as authored) ---------------------------------------------
    // The light, the way towards it: from the upper left of the screen and in front of him (his
    // chest's front takes it, its far side does not, as the drawing's one shade tone has it).
    // A point carried along the light onto a plane (n · p = d) and put on the drawing; his chest's
    // front as such a plane (where the cups' backs lie on his collarbones).
    const LIGHT_TO = unit([-0.4, 0.6, -0.7]);
    // (a cast shadow goes along a way a little nearer the camera's than the light's: the light
    // grazes his chest's front, and the shadows it would throw there are long smears)
    const SHADOW_TO = unit([-0.25, 0.45, -0.86]);
    const onPlane = (p, P) => { const k = (P.d - dot(P.n, p)) / -dot(P.n, SHADOW_TO); return U2(add(p, mul(SHADOW_TO, -Math.max(0, k)))); };
    const CHEST3 = (() => { const M = mix3(SHOULDER.near, SHOULDER.far, 0.5); return { n: FB, d: dot(FB, M) + 0.025 }; })();
    // a cup's shadow on a plane: its shell's rim and back carried along the light
    const cupShadow = (F, P) => hull([F.C, sub(F.C, mul(F.n, CUP.back))].flatMap((c) => Array.from({ length: 16 }, (_, i) => { const t = (i / 16) * Math.PI * 2; return onPlane(add(c, add(mul(F.a, F.rs * Math.cos(t)), mul(F.b, F.rs * Math.sin(t)))), P); })));
    // a solid of revolution between two circles of the cup: its outline (thin ones are kept round)
    const drum = (F, c0, r0, c1, r1) => hull([...ring(F, c0, r0, 24), ...ring(F, c1, r1, 24)]);

    /**
     * A cup drawn from its frame: the foam towards us, the shell towards us, or edge on, as the
     * camera sees it. The paints and marks are the drawing's (cup() below): a ring of shell round
     * the pad with a light along its rim, the foam's shade and light and pores; from behind, the
     * shell's back with its boss and a ring of vents, the orange of the pad showing round it.
     */
    function cup3(g, F, L, seed, o = {}) {
        const toCam = unit(mul(F.C, -1)), facing = dot(F.n, toCam);
        const at = (d) => add(F.C, mul(F.n, -d));
        const yoke = () => {
            // the slider's housing and the hinge on the shell's top: a small block, its light face up
            const top = add(at(0.006), mul(F.a, F.rs - 0.002)), w2 = 0.0042, d2 = 0.0035, hgt = 0.013;
            const cs = [];
            for (const sa of [0, hgt]) for (const sb of [-w2, w2]) for (const sn of [-d2, d2]) cs.push(U2(add(add(top, mul(F.a, sa)), add(mul(F.b, sb), mul(F.n, sn)))));
            const sh = hull(cs), lit = hull(cs.filter((_, i) => i % 2 === (facing > 0 ? 1 : 0)));
            Cel.piece(g, { shape: sh, fill: C.shell, shade: [[lit, C.shellLight]], seed: seed + 'h', line: { w: Cel.FINE } });
        };
        const relief = () => {
            const bot = add(at(0.005), mul(F.a, -F.rs + 0.001)), tip = add(bot, mul(F.a, -0.008));
            const p = [U2(add(bot, mul(F.b, -0.0024))), U2(add(bot, mul(F.b, 0.0024))), U2(add(tip, mul(F.b, 0.0017))), U2(add(tip, mul(F.b, -0.0017)))];
            Cel.piece(g, { shape: [[...p[0], 1], [...p[1], 1], p[2], p[3]], fill: C.shell, seed: seed + 'r', line: { w: Cel.FINE } });
        };
        const shell = drum(F, at(CUP.rim), F.rs, at(CUP.back), F.rs * 0.97);
        const pad = drum(F, F.C, F.r, at(CUP.pad), F.r * 0.98);
        const E = ellipseOf(F, F.C, F.r);
        const foam = (shape) => Cel.piece(g, {
            shape, fill: C.foam, seed: seed + 'f', line: { w: Cel.FINE },
            shade: [
                [Cel.ellipse(E.x + E.rx * 0.62, E.y + E.ry * 0.6, E.rx * 1.02, E.ry * 0.92, E.rot + 0.5, 14), C.foamShade],
                [Cel.ellipse(E.x - E.rx * 0.36, E.y - E.ry * 0.4, E.rx * 0.36, E.ry * 0.25, E.rot - 0.6, 10), C.foamLight],
            ],
            inside: () => {
                if (!L.fine || facing < 0.08) return;
                // the foam's pores: small uneven dabs, darker where the pad turns from the light
                const r = Motion.rng(seed), c = Math.cos(E.rot + 0.5), s = Math.sin(E.rot + 0.5), n = Math.round((o.pores ?? 50) * clamp(facing * 1.6));
                for (let i = 0; i < n; i++) {
                    const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 0.93, px = E.x + Math.cos(a) * E.rx * d, py = E.y + Math.sin(a) * E.ry * d, q = 0.45 + r() * r() * 1.1;
                    const ex = px - (E.x + E.rx * 0.62), ey = py - (E.y + E.ry * 0.6);
                    const inShade = Math.pow((ex * c + ey * s) / (E.rx * 1.02), 2) + Math.pow((-ex * s + ey * c) / (E.ry * 0.92), 2) < 1;
                    g.fillStyle = inShade ? C.foamPore : r() < 0.22 ? C.foamLight : C.foamShade;
                    g.beginPath();
                    g.ellipse(px, py, q * 1.15 * clamp(E.rx / E.ry + 0.2), q * 0.8, r() * 3.1, 0, Math.PI * 2);
                    g.fill();
                }
            },
        });
        // the shell's light: a sliver inside its rim on the side towards the light (upper left)
        const rimLight = (c, rr) => {
            const pts = ring(F, c, rr * 0.93, 32), q = ring(F, c, rr * 0.8, 32), lit = (p) => -(p[0] - E.x) * 0.55 - (p[1] - E.y) * 0.83;
            const sel = pts.map((p, i) => [p, q[i], lit(p)]).filter((z) => z[2] > (E.rx + E.ry) * 0.18);
            if (sel.length < 3) return null;
            // (the arc is a run of the ring: start it where the lit run starts)
            const idx = pts.map((p) => lit(p) > (E.rx + E.ry) * 0.18), s0 = idx.findIndex((v, i) => v && !idx[(i + 31) % 32]);
            const run = [], inn = [];
            for (let i = 0; i < 32; i++) { const j = (s0 + i) % 32; if (!idx[j]) break; run.push(pts[j]); inn.push(q[j]); }
            return run.length > 2 ? sliver(run, inn) : null;
        };
        if (facing >= 0) {
            yoke();
            const lt = rimLight(at(CUP.rim), F.rs);
            Cel.piece(g, { shape: shell, fill: C.shell, seed: seed + 's', shade: lt ? [[lt, C.shellLight]] : [] });
            relief();
            foam(pad);
        } else {
            // from behind: the pad's orange round the shell, then the shell's back
            foam(pad);
            relief();
            const rimBack = ring(F, at(CUP.back), F.rs * 0.97, 24), boss = ring(F, at(CUP.back + 0.0015), F.rs * 0.42, 16), bossE = ellipseOf(F, at(CUP.back + 0.0015), F.rs * 0.42);
            const lt = rimLight(at(CUP.back), F.rs * 0.97);
            Cel.piece(g, {
                shape: shell, fill: C.shell, seed: seed + 's',
                shade: [...(lt ? [[lt, C.shellLight]] : []), [Cel.ellipse(bossE.x + bossE.rx * 0.25, bossE.y + bossE.ry * 0.3, bossE.rx, bossE.ry, bossE.rot, 12), C.shellLight]],
                inside: () => {
                    if (!L.mid) return;
                    // the back's edge, where the shell turns to its side
                    fine(g, rimBack, seed + 'be', { closed: true, w: Cel.FINE * 0.8, color: C.shellLight, taper: [0, 0], tip: 1, press: 0 });
                    // the vents: a ring of short slots round the boss
                    if (L.fine) for (let i = 0; i < 12; i++) {
                        const t = (i / 12) * Math.PI * 2 + 0.2, p0 = U2(add(at(CUP.back + 0.0005), add(mul(F.a, F.rs * 0.55 * Math.cos(t)), mul(F.b, F.rs * 0.55 * Math.sin(t))))), p1 = U2(add(at(CUP.back + 0.0005), add(mul(F.a, F.rs * 0.76 * Math.cos(t)), mul(F.b, F.rs * 0.76 * Math.sin(t)))));
                        Cel.line(g, seg(p0[0], p0[1], p1[0], p1[1]), { w: Cel.FINE * 0.9, color: '#1c1c22', seed: seed + 'v' + i, taper: [0.25, 0.25], tip: 0.5, press: 0 });
                    }
                },
            });
            Cel.line(g, boss, { closed: true, w: Cel.FINE * 0.9, seed: seed + 'bb', press: 0 });
            yoke();
        }
    }

    // The band: a steel strip from hinge to hinge. Round his neck it goes back from the cups on his
    // collarbones round his nape; worn, it stands over the top of his head. Between, it swings
    // about the line through the hinges, up from the nape over the back of his head to the crown
    // (d: the way it stands from that line, h: how far). Sampled as a curve of the rig, split by
    // depth: what is behind the middle of his head is drawn before everything (the hair, the neck,
    // the face cover it where they are in front of it), what is in front after the hair.
    function bandCurve(st, k) {
        const N = cupFrame('near', k, st), Fr = cupFrame('far', k, st);
        const hinge = (F) => add(add(F.C, mul(F.n, -0.006)), mul(F.a, F.rs + 0.0115));
        const Hn = hinge(N), Hf = hinge(Fr), M = mix3(Hn, Hf, 0.5), ax = sub(Hn, M);
        const H = headOf(st), w = smooth((k - 0.55) / 0.45);
        // (it stays down round his neck while the cups go up its sides, then swings up)
        const psi = lerp(24, 90, smooth((k - 0.12) / 0.88)) * RAD;
        let d = add(mul(FB, -Math.cos(psi)), mul(UP, Math.sin(psi)));
        if (H.any && w > 0) d = nlerp(d, H.dir(d), w);
        d = squareTo(d, unit(ax));
        const h = lerp(0.085, 0.127, smooth(k)) + 0.022 * Math.sin(Math.PI * k);
        // (where that would put it inside his hair, it rides on the hair instead: pushed out from
        // the skull's middle onto a shell a little bigger than the skull, as it presses the hair:
        // the drawing's hair stands a few millimetres beyond it)
        const c = H.any ? H.p3(SKULL.c) : SKULL.c, Ax = SKULL.axes.map((e, i) => mul(H.any ? H.dir(e) : e, 1 / (SKULL.r[i] * 1.07)));
        const pts = [];
        for (let i = 0; i <= 48; i++) {
            const f = (i / 48) * Math.PI;
            let p = add(add(M, mul(ax, Math.cos(f))), mul(d, h * Math.sin(f)));
            const q = sub(p, c), rho = Math.hypot(...Ax.map((e) => dot(q, e)));
            if (rho < 1) p = add(c, mul(q, 1 / rho));
            pts.push(p);
        }
        return { pts, N, F: Fr, d, M };
    }
    // a run of the band as a strip of steel on the drawing (its slider near a hinge, notched)
    function bandStrip(g, L, P, seed, o = {}) {
        if (P.length < 2) return;
        const W = o.w ?? 3.8, Q = Cel.path(P.map((p) => [p[0], p[1]]));
        const off = (side, k) => Q.map((p, i) => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(Q.length - 1, i + 1)], tx = b[0] - a[0], ty = b[1] - a[1], tl = Math.hypot(tx, ty) || 1; return [p[0] - (ty / tl) * side * W * k, p[1] + (tx / tl) * side * W * k]; });
        const A = off(1, 0.5), B = off(-1, 0.5), shape = [...A.map((p, i) => [p[0], p[1], i === 0 || i === A.length - 1 ? 1 : 0]), ...B.reverse().map((p, i) => [p[0], p[1], i === 0 || i === B.length - 1 ? 1 : 0])];
        // its lower side in the steel's shade, its upper side catching the light
        const lowSide = off(1, 0)[0][1] > A[0][1] ? 1 : -1, sh = off(lowSide, 0.5), mid = off(lowSide, 0.05);
        Cel.piece(g, { shape, fill: C.band, shade: [[[...sh, ...mid.reverse()].map((p, i, r) => [p[0], p[1], i === 0 || i === r.length - 1 || i === sh.length - 1 || i === sh.length ? 1 : 0]), C.bandShade]], seed, line: { w: Cel.FINE } });
        if (!L.mid) return;
        const lit = off(-lowSide, 0.16);
        if (lit.length > 6) Cel.line(g, lit.filter((_, i) => i % 3 === 0 || i === lit.length - 1), { w: Cel.FINE * 0.8, color: '#ffffff', seed: seed + 'l', taper: [0.3, 0.4], tip: 0.1, press: 0 });
        // the slider's notches over its first stretch from the hinge
        if (L.fine && o.notches) {
            const n = o.notches, pl = Cel.path(P.map((p) => [p[0], p[1]]));
            for (let i = 0; i < n; i++) {
                const u = (0.1 + i * 0.075 + (i % 2) * 0.012) * (o.slider ?? 1), q = Cel.along(pl, u);
                fine(g, seg(q[0] - q[2] * W * 0.45, q[1] - q[3] * W * 0.45, q[0] + q[2] * W * 0.45, q[1] + q[3] * W * 0.45), seed + 'n' + i, { w: Cel.FINE * 0.8, taper: [0.2, 0.3], tip: 0.4 });
            }
        }
    }
    // What hides the band: his skull (a sphere inside the hair) and his neck (a capsule), nodding
    // and tilting with the head. A point of the band is hidden when the line from the camera to it
    // passes through one of them first; hidden runs are drawn before his hair, neck and face (which
    // cover them where the drawing has them), seen runs after.
    // (the skull an ellipsoid: 15 cm across between the ears, 20 cm from the crown down, 20 cm
    // from the brow back)
    const SKULL = { c: W3(-3, -38, Z_HEAD + 0.004), axes: [RH, UP, FH], r: [0.075, 0.1, 0.098] };
    const NECK3 = { a: W3(-24, 40, Z_HEAD + 0.012), b: W3(-28, 125, Z_HEAD + 0.02), r: 0.036 };
    function hidden(p, H) {
        // (in the ellipsoid's own frame, scaled to a unit sphere: the sight line still starts at
        // the camera)
        // (the band rides on the hair, on a shell a little bigger than the skull: what hides it is
        // the hair's dome just under it)
        const c0 = H.any ? H.p3(SKULL.c) : SKULL.c, Ax = SKULL.axes.map((e, i) => mul(H.any ? H.dir(e) : e, 1 / (SKULL.r[i] * 1.055)));
        const P = Ax.map((e) => dot(p, e)), Cs = Ax.map((e) => dot(c0, e));
        const pp = dot(P, P), pc = dot(P, Cs), D = pc * pc - pp * (dot(Cs, Cs) - 1);
        if (D > 0 && (pc - Math.sqrt(D)) / pp < 1 - 0.004 / len(p)) return true;
        // the neck (tilting with the head, not nodding): the nearest approach of the sight line
        // [0, p] to its axis, closer than its radius and in front of p
        const a = H.any ? W3(...turn2(U2(NECK3.a), TILT.at, H.at), NECK3.a[2]) : NECK3.a, b = NECK3.b;
        const u = sub(b, a), w0 = mul(a, -1), A = dot(p, p), B = dot(p, u), Cc = dot(u, u), Dd = dot(p, w0), Ee = dot(u, w0), den = A * Cc - B * B;
        let sc = den > 1e-12 ? (B * Ee - Cc * Dd) / den : 0, tc;
        sc = clamp(sc);
        tc = clamp((B * sc + Ee) / Cc);
        sc = clamp((B * tc - Dd) / A);
        const q = sub(mul(p, sc), add(a, mul(u, tc)));
        return len(q) < NECK3.r && sc < 1 - 0.01;
    }
    // The drawing's band round his neck (band() below), as one line from the near hinge to the far
    // one: seen from the hinge to the back of the neck on each side, behind the neck between. As
    // the phones start to go up the band leaves this line for the one in space (morphed on the
    // drawing over the first stretch of k), so that it does not jump from the drawing to the rig.
    const BAND_REST = [[-92.9, 102], [-80.5, 92.5], [-69, 85.5], [-59.5, 80], [-44, 70.5], [-22, 66], [-3, 70.5], [8.2, 82], [23, 88.5], [38.2, 95.9]];
    const K_REST = 0.2;
    // the band split into runs, seen or hidden: { runs: [{ front, near, pts }] } (pts in the
    // drawing's units; near: the run starts at the near hinge)
    function bandRuns(st, k) {
        const B = bandCurve(st, k), H = headOf(st), n = B.pts.length - 1, w = smooth(k / K_REST);
        const rest = w < 1 ? Cel.path(BAND_REST, false) : null;
        const at = (u) => Cel.along(rest, u);
        const runs = [];
        B.pts.forEach((p, i) => {
            const u = i / n, q3 = U2(p);
            const q = w < 1 ? [lerp(at(u)[0], q3[0], w), lerp(at(u)[1], q3[1], w)] : q3;
            // (seen or hidden where the line is drawn: the rest line is given depths that put it
            // behind the neck between the hinges, which leaves the stubs on each side of the neck
            // as band() has them; the depth goes over to the band's own with the line)
            const zr = lerp(B.pts[0][2], B.pts[n][2], u) + 0.14 * Math.sin(Math.PI * u);
            const front = !hidden(w < 1 ? W3(q[0], q[1], lerp(zr, p[2], w)) : p, H);
            const last = runs[runs.length - 1];
            if (!last || last.front !== front) {
                if (last) last.pts.push(q);
                runs.push({ front, near: i === 0, pts: last ? [last.pts[last.pts.length - 2], q] : [q] });
            } else last.pts.push(q);
        });
        return { runs, B };
    }

    // the leads from the cups as they rise: from each cup's strain relief down to the bead (which
    // rides up as the cups go up) and on to the walkman on his near hip
    function leads3(g, L, st, k, which, shadow = false) {
        // (shadow: a paint, the cords' shadow on the T-shirt they lie on, a little down and right)
        const cord = shadow
            ? (spec, seed) => Cel.line(g, spec.map((q) => [q[0] + 2.2, q[1] + 3]), { wLocal: 2.2, color: shadow, press: 0, taper: [0, 0], tip: 1, seed })
            : (spec, seed) => Cel.line(g, spec, { wLocal: 1.8, color: C.shell, press: 0, taper: [0, 0], tip: 1, seed });
        const foot = (F) => U2(add(add(F.C, mul(F.n, -0.005)), mul(F.a, -F.rs - 0.007)));
        const bead = [lerp(-50.2, -42, smooth(k)), lerp(275.2, 222, smooth(k))];
        if (which !== 'far') {
            const a = foot(cupFrame('near', k, st)), dy = bead[1] - a[1];
            cord([a, [a[0] - 0.5, a[1] + dy * 0.3], [lerp(a[0], bead[0], 0.55) - 7, a[1] + dy * 0.72], [bead[0] - 3.4, bead[1] - 2.6]], 'wn3');
            cord([[bead[0] - 1, bead[1] + 2.8], [lerp(bead[0], -57, 0.5) - 3, lerp(bead[1], 350, 0.4)], [-57, 350], [-64, 420], [-70, 500]], 'wd3');
            if (shadow) Cel.fill(g, Cel.ellipse(bead[0] + 2.6, bead[1] + 3.4, 3.6, 4.8, 0.6, 10), shadow);
            else {
                Cel.piece(g, { shape: Cel.ellipse(bead[0], bead[1], 3.3, 4.5, 0.6, 10), fill: C.shell, seed: 'bd3', line: { w: Cel.FINE } });
                if (L.mid) Cel.fill(g, Cel.ellipse(bead[0] - 1.2, bead[1] - 1.4, 0.9, 1.4, 0.7, 6), C.shellLight);
            }
        }
        if (which !== 'near') {
            const a = foot(cupFrame('far', k, st)), dy = bead[1] - a[1];
            cord([a, [a[0] + 1, a[1] + dy * 0.28], [lerp(a[0], bead[0], 0.45) + 9, a[1] + dy * 0.7], [bead[0] + 3.5, bead[1] - 0.5]], 'wf3');
        }
    }

    function back(g, st, L, mass) {
        Cel.piece(g, { shape: mass, fill: C.hair, seed: 'hb', shade: UNDER.map((s) => [s, C.hairDark]) });
    }

    // The headphones round his neck: a steel band behind it, a slider and a hinge at each end,
    // and the two cups lying on his collarbones with their orange foam towards us (the near one
    // almost flat on, the far one turned away), a lead from each joining in a Y.
    function band(g, L) {
        const strip = (shape, edge, light, notches, seed) => {
            Cel.piece(g, { shape, fill: C.band, shade: [[edge, C.bandShade]], seed, line: { w: Cel.FINE } });
            if (!L.mid) return;
            Cel.line(g, light, { w: Cel.FINE * 0.8, color: '#ffffff', seed: seed + 'l', taper: [0.3, 0.4], tip: 0.1, press: 0 });
            // the slider's notches: a few ticks across the steel, unevenly spaced
            if (L.fine) notches.forEach((n, i) => fine(g, seg(n[0][0], n[0][1], n[1][0], n[1][1]), seed + 'n' + i, { w: Cel.FINE * 0.8, taper: [0.2, 0.3], tip: 0.4 }));
        };
        strip(
            [[-58.5, 81.5, 1], [-67, 87], [-77.5, 98.5], [-86.5, 112.5, 1], [-90, 110.5, 1], [-80.5, 96], [-69.5, 84], [-60.5, 78.5, 1]],
            [[-58.5, 81.5, 1], [-67, 87], [-77.5, 98.5], [-86.5, 112.5, 1], [-88, 111.6], [-78.8, 97.4], [-68, 85.6], [-59.4, 80.2]],
            [[-66, 83.4], [-74, 90.6], [-81, 99.5]],
            [[[-78.2, 99.6], [-80.6, 97.4]], [[-80.4, 102.8], [-82.9, 100.7]], [[-82.9, 106.6], [-85.3, 104.6]], [[-84.6, 109.4], [-87.2, 107.6]]],
            'bn',
        );
        strip(
            [[7.5, 83.5, 1], [15.5, 89.5], [25, 98.5], [32.5, 109, 1], [35.6, 107.4, 1], [27.6, 96], [17.5, 86.5], [9, 80.6, 1]],
            [[7.5, 83.5, 1], [15.5, 89.5], [25, 98.5], [32.5, 109, 1], [33.9, 108.3], [26.2, 97.4], [16.6, 88.2], [8.2, 82.2]],
            [[15, 86.2], [22, 92.4], [28, 99.6]],
            [[[25.6, 99.4], [28, 97.2]], [[27.6, 102.4], [30.2, 100.3]], [[30.2, 106.2], [32.7, 104.2]]],
            'bf',
        );
    }
    function cup(g, x, y, rx, ry, rot, L, seed, o) {
        // the slider's housing and the hinge, behind the cup's top
        Cel.piece(g, { shape: o.hinge, fill: C.shell, shade: [[o.hingeLight, C.shellLight]], seed: seed + 'h', line: { w: Cel.FINE } });
        // the shell: a ring of plastic round the foam, its thickness showing on the side turned to us
        const sx = x - o.thick[0], sy = y - o.thick[1], R = 2.6;
        Cel.piece(g, {
            shape: Cel.ellipse(sx, sy, rx + R, ry + R, rot, 16), fill: C.shell, seed: seed + 's',
            shade: [[sliver(arc(sx, sy, rx + R - 0.9, ry + R - 0.9, rot, o.light[0], o.light[1], 7), arc(sx, sy, rx + R - 2.6, ry + R - 2.5, rot, o.light[0] + 0.08, o.light[1] - 0.12, 7)), C.shellLight]],
        });
        // the foam pad
        Cel.piece(g, {
            shape: Cel.ellipse(x, y, rx, ry, rot, 16), fill: C.foam, seed: seed + 'f', line: { w: Cel.FINE },
            shade: [
                [Cel.ellipse(x + rx * 0.62, y + ry * 0.6, rx * 1.02, ry * 0.92, rot + 0.5, 14), C.foamShade],
                [Cel.ellipse(x - rx * 0.36, y - ry * 0.4, rx * 0.36, ry * 0.25, rot - 0.6, 10), C.foamLight],
            ],
            inside: () => {
                if (!L.fine) return;
                // the foam's pores: small uneven dabs, darker where the pad turns from the light
                const r = Motion.rng(seed), c = Math.cos(rot + 0.5), s = Math.sin(rot + 0.5);
                for (let i = 0; i < o.pores; i++) {
                    const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 0.93, px = x + Math.cos(a) * rx * d, py = y + Math.sin(a) * ry * d, q = 0.45 + r() * r() * 1.1;
                    const ex = px - (x + rx * 0.62), ey = py - (y + ry * 0.6);
                    const inShade = Math.pow((ex * c + ey * s) / (rx * 1.02), 2) + Math.pow((-ex * s + ey * c) / (ry * 0.92), 2) < 1;
                    g.fillStyle = inShade ? C.foamPore : r() < 0.22 ? C.foamLight : C.foamShade;
                    g.beginPath();
                    g.ellipse(px, py, q * 1.15, q * 0.8, r() * 3.1, 0, Math.PI * 2);
                    g.fill();
                }
            },
        });
    }
    function leads(g, L) {
        // a lead from each cup, joining in a Y at a bead; the walkman on his near hip pulls the
        // one below a little to that side
        const cord = (spec, seed) => Cel.line(g, spec, { wLocal: 1.8, color: C.shell, press: 0, taper: [0, 0], tip: 1, seed });
        cord([[-91, 160], [-91.5, 184], [-88, 208], [-79.5, 233], [-66, 256], [-53.5, 271]], 'wn');
        cord([[41, 150], [42.5, 175], [40, 203], [30.5, 231], [11, 255], [-17, 269.5], [-45.5, 274.5]], 'wf');
        cord([[-51.2, 278], [-56.5, 305], [-57, 350], [-64, 420], [-70, 500]], 'wd');
        Cel.piece(g, { shape: Cel.ellipse(-50.2, 275.2, 3.3, 4.5, 0.6, 10), fill: C.shell, seed: 'bd', line: { w: Cel.FINE } });
        if (L.mid) Cel.fill(g, Cel.ellipse(-51.4, 273.8, 0.9, 1.4, 0.7, 6), C.shellLight);
    }
    function phones(g, L) {
        // the strain relief under each cup
        Cel.piece(g, { shape: [[-93.5, 158, 1], [-88.5, 158, 1], [-89.8, 165.5], [-92.2, 165.5]], fill: C.shell, seed: 'srn', line: { w: Cel.FINE } });
        Cel.piece(g, { shape: [[38.6, 148, 1], [43.4, 148, 1], [42.2, 155], [39.8, 155]], fill: C.shell, seed: 'srf', line: { w: Cel.FINE } });
        cup(g, 40, 131, 11.5, 20.5, 0.12, L, 'pf', {
            thick: [4.6, 0.6], light: [2.5, 3.9], pores: 34,
            hinge: [[30, 104, 1], [36.5, 103.2, 1], [39.5, 114], [37, 119, 1], [31, 117.5]], hingeLight: [[30, 104], [32.4, 103.6], [34.6, 117], [31, 117.5]],
        });
        cup(g, -93, 139, 20, 22, -0.1, L, 'pn', {
            thick: [2.4, 1.3], light: [3.3, 4.6], pores: 56,
            hinge: [[-90.5, 107.5, 1], [-84, 109.5, 1], [-84.5, 119], [-89, 124, 1], [-95, 120.5]], hingeLight: [[-90.5, 107.5], [-88.2, 108.2], [-92.4, 121.6], [-95, 120.5]],
        });
    }
    // o (when he is not as authored): k (the phones going on), H (the head's turn), arms (the
    // raised arms' drawers, cast/rikuarms.js), behindHair(fn) (fn clipped out of the hair's mass)
    function body(g, st, L, o = {}) {
        const k = o.k ?? 0, A = o.arms ?? {};
        if (A.far) A.far.behind(g);
        else {
            // the far arm and its sleeve, behind the chest: away from the light but for the top of
            // the shoulder
            Cel.piece(g, { shape: ARM_FAR, fill: C.skin, seed: 'af' });
            Cel.piece(g, { shape: SLEEVE_FAR, fill: C.shirtShade, seed: 'sf', shade: [[[[76, 116, 1], [95, 123], [108, 133], [116, 150, 1], [105, 143], [93, 135], [83, 128]], C.shirt]] });
            if (L.mid) {
                fine(g, [[108, 143], [114.5, 164], [116, 189]], 'sf1');
                if (L.fine) stitches(g, [[122, 229], [112, 234.5], [99, 235], [89, 230]], 5, 'sfh');
            }
        }
        // the T-shirt: flat olive, one hard-edged tone on the side away from the light, under the
        // head, under the collar and under whatever lies on it
        // (with the near arm raised the shade its hanging arm threw down his side goes, and the
        // folds that ran from its armpit: the raised arm draws its own, A.near.cloth)
        const hang = !A.near, hangF = !A.far;
        Cel.piece(g, {
            shape: TORSO, fill: C.shirt, seed: 'bd',
            shade: [
                [[[4, 118, 1], [16, 112.5], [32, 113.5], [46, 122], [55, 140], [58, 166], [53.5, 192], [60, 226], [64, 262], [58.5, 310], [62, 400], [60, 510], [130, 510], [130, 80], [16, 92]], C.shirtShade],
                [[[-44, 115.5, 1], [-24, 119.5], [-8, 119.5], [9, 113], [18, 101], [21, 103.5], [11.5, 116.5], [-7, 123.5], [-26, 123]], C.shirtShade],
                ...(o.band ? [] : k ? [] : [[Cel.ellipse(-89.5, 144.5, 22, 23.5, -0.1, 14), C.shirtShade]]),
                ...(hang ? [[[[-152, 205, 1], [-140, 212.5], [-133.5, 240], [-134.5, 300], [-130, 400], [-128, 510], [-165, 510], [-165, 240]], C.shirtShade]] : []),
            ],
            inside: () => {
                // the print takes the cloth's shade where the shade crosses it
                for (const s of [GULL_WING_NEAR, GULL_WING_FAR, GULL_BODY]) Cel.fill(g, s, C.print);
                if (L.mid) {
                    Cel.fill(g, [[-19.1, 210.2, 1], [-8.8, 206.8], [1.5, 205, 1], [-5.4, 210.8], [-15.7, 215.4]], C.printShade);
                    Cel.fill(g, Cel.ellipse(1.8, 203.2, 0.85, 0.85, 0, 6), C.shirtShade);
                }
                if (A.near) A.near.cloth(g, 'shade');
                if (A.far) A.far.cloth(g, 'shade');
            },
        });
        if (L.mid) {
            // where the cloth pulls: from each armpit, across the chest, under the collar
            if (hang) {
                fine(g, [[-147, 204], [-132, 197], [-116, 194.5]], 'f1');
                fine(g, [[-145.5, 214], [-132, 216.5], [-120.5, 223]], 'f2', { taper: [0.15, 0.6] });
                fine(g, [[-135, 177], [-113, 171.5], [-92, 174]], 'f3', { taper: [0.3, 0.5] });
            }
            if (hangF) {
                fine(g, [[89, 209], [78, 201.5], [66, 199.5]], 'f4');
                fine(g, [[88.5, 218], [79, 222], [71.5, 230]], 'f5', { taper: [0.15, 0.6] });
            }
            fine(g, [[76, 120], [69.5, 130.5], [67.5, 145]], 'f6');
            fine(g, [[-33, 121], [-35, 126], [-35.5, 131.5]], 'f7', { taper: [0.1, 0.6] });
            fine(g, [[-13, 122], [-12, 129], [-12.5, 137]], 'f8', { taper: [0.1, 0.6] });
            fine(g, [[3, 119], [5, 124], [5.5, 128.5]], 'f8b', { taper: [0.1, 0.6] });
            if (hang) fine(g, [[-128, 240], [-120.5, 268], [-122.5, 298]], 'f9', { taper: [0.3, 0.5] });
            fine(g, [[70, 256], [62, 284], [64, 312]], 'f10', { taper: [0.3, 0.5] });
            // the cloth lying over the near shoulder
            fine(g, [[-113, 107.5], [-124.5, 117], [-131, 130]], 'f11', { taper: [0.08, 0.6] });
        }
        if (A.near) A.near.cloth(g, 'lines');
        if (A.far) A.far.cloth(g, 'lines');
        if (o.band) {
            // what lies on the T-shirt or before it casts its shadow on it: the cups (round his
            // neck, and going up), the leads, the raised forearms and hands
            // (the print takes them in its own shade)
            const shadows = (col) => {
                for (const side of ['near', 'far']) Cel.fill(g, cupShadow(cupFrame(side, k, st), CHEST3), col);
                leads3(g, L, st, k, 'both', col);
                if (A.near && A.near.shadow) A.near.shadow(g, col);
                if (A.far && A.far.shadow) A.far.shadow(g, col);
            };
            Cel.within(g, TORSO, () => {
                shadows(C.shirtShade);
                for (const sh of [GULL_WING_NEAR, GULL_WING_FAR, GULL_BODY]) Cel.within(g, sh, () => shadows(C.printShade));
            });
        }
        if (!o.band) {
            band(g, L);
            leads(g, L);
        } else {
            leads3(g, L, st, k, 'near');
            o.behindHair(() => leads3(g, L, st, k, 'far'));
        }
        // the far forearm and hand in front of his chest, behind his head and hair; the band's
        // seen runs on the far side, and the far cup going up the far side of his neck to the ear
        // behind his head
        // (clipped to the chest grown by its contour's width: the forearm is in front of the
        // chest's outline where it crosses it)
        if (A.far) o.behindHair(() => { g.save(); Cel.trace(g, grown(TORSO, 0.6 * Cel.local(g, Cel.LINE))); g.clip(); A.far.front(g); g.restore(); });
        if (o.band) o.behindHair(() => {
            o.band.runs.forEach((r, i) => { if (r.front && i > 0) bandStrip(g, L, r.pts, 'bm' + i, { w: o.bandW }); });
            cup3(g, cupFrame('far', k, st), L, 'pf3', { pores: 34 });
        });
        if (hang) {
            // the near arm and its sleeve, in front of the chest
            Cel.piece(g, { shape: ARM_NEAR, fill: C.skin, seed: 'an' });
            if (L.mid) fine(g, [[-151, 322], [-157.5, 327], [-161, 334]], 'an1', { taper: [0.05, 0.6] });
            Cel.fill(g, SLEEVE_NEAR, C.shirt);
            // the sleeve's under side turns from the light
            Cel.within(g, SLEEVE_NEAR, () => Cel.fill(g, [[-141, 146, 1], [-145.5, 176], [-152.5, 204], [-160, 228], [-158.5, 252], [-134, 252], [-134, 146]], C.shirtShade));
            Cel.line(g, SLEEVE_OUT, { seed: 'sn0', taper: [0.1, 0.04], tip: 0.3 });
            Cel.line(g, SLEEVE_HEM, { seed: 'sn1', taper: [0.05, 0.05], tip: 0.6 });
            Cel.line(g, SLEEVE_IN, { seed: 'sn2', taper: [0.05, 0.3], tip: 0.5 });
            if (L.mid) {
                // the armhole's seam, and the sleeve's own folds
                fine(g, SLEEVE_SEAM, 'sn3', { taper: [0.08, 0.2] });
                fine(g, [[-171, 141], [-178.5, 163], [-181, 190]], 'sn4');
                fine(g, [[-157, 127], [-163, 135.5], [-165.5, 146]], 'sn8', { taper: [0.1, 0.6] });
                fine(g, [[-148.5, 212], [-155.5, 220.5], [-158.5, 231]], 'sn7', { taper: [0.1, 0.6] });
                if (L.fine) stitches(g, [[-195.5, 233], [-184.5, 240.5], [-169, 244], [-153.5, 242], [-141.5, 236]], 9, 'snh');
            }
        }
        // the neck, with the line of the muscle that runs to the pit of the throat (it tilts with
        // the head, its foot inside the collar)
        headXf(g, o.H ?? headOf({}), () => {
            Cel.piece(g, { shape: NECK, fill: C.skin, seed: 'nk' });
            if (o.band) {
                // the shadow of his jaw on his neck and of his hair on its nape (the light from
                // above, a little from the left: under the jaw a band as deep as the jaw is
                // forward of the neck); in the neck's frame the face is turned by the nod
                const H = o.H ?? headOf({}), nod = (p) => turn2(p, NOD.at, H.an);
                const jaw = FACE.slice(5, 16).map((p) => { const q = nod(p); return [q[0] + 3.5, q[1] + 11]; });
                Cel.within(g, NECK, () => {
                    Cel.fill(g, [...jaw, [jaw[jaw.length - 1][0] - 30, jaw[jaw.length - 1][1] - 60, 1], [jaw[0][0] + 30, jaw[0][1] - 60, 1]], C.skinShade);
                    if (o.mass) Cel.fill(g, o.mass.map((p) => { const q = nod(p); return [q[0] + 4, q[1] + 8, p[2]]; }), C.skinShade);
                });
            }
            if (L.mid) fine(g, [[-22.5, 97], [-18.5, 103], [-16, 107.5]], 'nk1', { taper: [0.6, 0.15] });
        }, true);
        // the ribbed collar
        const collar = [...COLLAR_OUT.map((p, i) => [p[0], p[1], i === 0 || i === COLLAR_OUT.length - 1 ? 1 : 0]), ...[...COLLAR_IN].reverse().map((p, i) => [p[0], p[1], i === 0 || i === COLLAR_IN.length - 1 ? 1 : 0])];
        Cel.piece(g, { shape: collar, fill: C.rib, seed: 'rb', shade: [[[[-6, 106], [6, 100], [12, 92], [24, 96], [14, 114], [-4, 121]], C.ribShade]] });
        if (L.fine) {
            // rib ticks: each a short stroke from the outer edge, none quite like the next
            const po = Cel.path(COLLAR_OUT), pi = Cel.path(COLLAR_IN);
            [[0.07, 0.8, 0.01], [0.135, 0.6, 0], [0.215, 0.9, -0.01], [0.29, 0.68, 0.005], [0.385, 0.86, 0], [0.455, 0.55, 0.01], [0.54, 0.9, -0.005], [0.63, 0.74, 0], [0.7, 0.6, 0.01], [0.785, 0.86, 0], [0.86, 0.68, -0.01], [0.935, 0.5, 0]].forEach(([u, len, skew], i) => {
                const a = Cel.along(po, u), b = Cel.along(pi, u + skew);
                const x0 = a[0] + (b[0] - a[0]) * 0.1, y0 = a[1] + (b[1] - a[1]) * 0.1;
                fine(g, seg(x0, y0, a[0] + (b[0] - a[0]) * len, a[1] + (b[1] - a[1]) * len, i % 3 ? 0.04 : -0.05), 'rt' + i, { w: Cel.FINE * 0.85, taper: [0.1, 0.6], tip: 0.3 });
            });
            // the stitch that holds the collar on
            stitches(g, [[-56, 112.5], [-34, 120], [-9, 120.5], [10, 113.5]], 8, 'cs', { color: C.ribShade });
        }
        if (!o.band) phones(g, L);
    }

    function mouth(g, st, L) {
        const awe = st.awe ?? 0, m = st.mouth ?? (awe > 0.5 ? 'o' : awe > 0.2 ? 'parted' : 'soft');
        if (m === 'o') {
            // the small open «o»: the tongue's colour inside, the upper teeth as a line
            const shape = [[11.8, 58.6, 1], [17.5, 57], [23.4, 58.6, 1], [23.6, 63.5], [18, 68], [12.2, 64]];
            Cel.piece(g, {
                shape, fill: C.mouth, seed: 'mo', line: { w: Cel.FINE },
                shade: [
                    [[[9, 56], [26, 56], [26, 61.2], [17.5, 60.4], [9, 61.2]], C.mouthDark],
                    [[[10, 56], [25, 56], [24, 59.3], [17.5, 58.8], [11, 59.3]], C.tooth],
                    [[[12.5, 65.2, 1], [15.5, 63.2], [20.5, 63.4], [23, 65.4, 1], [18, 70]], C.tongue],
                ],
            });
            if (L.mid) fine(g, [[12.6, 59.5], [17.5, 59], [22.6, 59.5]], 'mt', { w: Cel.FINE * 0.75, taper: [0.2, 0.2], tip: 0.3 });
        } else if (m === 'parted') {
            Cel.piece(g, { shape: [[11.6, 59.8, 1], [17.5, 59], [23.6, 59.5, 1], [20.8, 61.9], [17.6, 62.5], [14.4, 61.9]], fill: C.mouthDark, seed: 'mp', line: { w: Cel.FINE } });
        } else if (m === 'smile') {
            // a soft smile, closed: the line a little longer, its corners lifted (the far one more,
            // with the small tick where the cheek takes it), the lower lip's touch a little lower
            Cel.line(g, [[7.6, 57.4], [12.4, 60.4], [18, 61.6], [23.4, 60.4], [27.6, 56.6]], { w: Cel.FINE * 1.1, seed: 'ms', taper: [0.25, 0.3], tip: 0.2 });
            if (L.mid) fine(g, [[27.4, 54.4], [28.9, 56.6], [28.3, 59]], 'mk', { w: Cel.FINE * 0.8, taper: [0.3, 0.5] });
            if (L.mid) fine(g, [[14, 67], [18, 67.8], [21.5, 66.8]], 'ml', { w: Cel.FINE * 0.85, color: C.mouth, taper: [0.35, 0.35] });
            return;
        } else {
            Cel.line(g, [[8.5, 59.6], [13, 60.9], [18, 61.2], [26, 58.9]], { w: Cel.FINE * 1.1, seed: 'mo', taper: [0.25, 0.3], tip: 0.2 });
        }
        // the lower lip: a short touch under the mouth
        if (L.mid && m !== 'o') fine(g, [[14, 66.4], [18, 67.1], [21.5, 66.2]], 'ml', { w: Cel.FINE * 0.85, color: C.mouth, taper: [0.35, 0.35] });
    }
    function face(g, st, L, o = {}) {
        const awe = st.awe ?? 0;
        Cel.piece(g, { shape: EAR, fill: C.skin, seed: 'er' });
        // (o.shadows: what casts its shadow on his face when he is not as authored)
        const sh = o.shadows;
        if (L.mid) {
            // the ear's inner drawing: the rim, the fold inside it, the small flap in front
            fine(g, [[-71, 1.5], [-77.5, 2], [-82.5, 9], [-83.2, 21], [-80, 31]], 'er1', { taper: [0.2, 0.35] });
            fine(g, [[-72.5, 9.5], [-77.5, 15.5], [-77.5, 25.5], [-73, 33.5]], 'er2', { taper: [0.3, 0.3] });
            if (L.fine) {
                fine(g, seg(-77.5, 15.5, -80.2, 12.2), 'er3', { taper: [0.1, 0.6] });
                fine(g, [[-68.5, 18], [-71.5, 21], [-69.8, 25.5]], 'er4', { taper: [0.2, 0.4] });
            }
        }
        Cel.piece(g, { shape: FACE, fill: C.skin, seed: 'fc' });
        if (sh) {
            // the fringe's shadow on his forehead: its edge carried down and right by the light
            // (the strands stand off the skin), and the near cup's on his cheek as it comes onto
            // his ear (in the head's own frame: the cup's place on the drawing turned back)
            const edge = stretch(FRINGE, FRINGE_TIPS, st.jolt ?? 0), cap = [...CAP_TOP.map((p) => [p[0], p[1], 1]), ...edge];
            Cel.within(g, FACE, () => {
                Cel.fill(g, cap.map((p) => [p[0] + 3, p[1] + 6.5, p[2]]), C.skinShade);
                if (sh.k > 0.45) {
                    const back = (q) => turn2(turn2(q, TILT.at, -sh.H.at), NOD.at, -sh.H.an);
                    const F = cupFrame('near', sh.k, st), P = { n: RH, d: dot(RH, EARS.near) - 0.004 };
                    Cel.fill(g, cupShadow(F, P).map(back), C.skinShade);
                }
            });
        }
        // the brows: heavy, close above the eyes, lifting with his surprise; as his eyes shut they
        // ease up a little (content: brows pressed down over half-shut lids read as a glare)
        const shut = clamp(st.shut ?? 0);
        const by = -5 * awe + (st.brow ?? 0) - 2.2 * shut;
        for (const [E, w] of [[EYE_FAR, 5], [EYE_NEAR, 5.6]]) Cel.line(g, Cel.move(E.brow, 0, by), { wLocal: Math.max(Cel.local(g, Cel.LINE), w), profile: browW, color: C.hairDark, seed: 'bw', taper: [0.1, 0.3], tip: 0.18, press: 0.05 });
        Cel.line(g, [[26.6, 30], [29.6, 35.6], [32.6, 41.2, 1], [30.2, 42.3], [27.6, 42.9]], { w: Cel.FINE, seed: 'ns', taper: [0.45, 0.25], tip: 0.2 });
        mouth(g, st, L);
        const bl = st.blush ?? 0;
        if (bl > 0) {
            // the blush: a soft flat oval of pink under three slanted dashes
            const pink = hexMix(C.skin, C.blushSoft, Math.min(1, bl));
            Cel.fill(g, Cel.ellipse(-33, 38, 12.5, 5.4, -0.08, 12), pink);
            Cel.fill(g, Cel.ellipse(51.5, 36, 7.4, 4.8, 0.1, 10), pink);
            // (the dashes lean with the head; wide enough to survive the finish's soft chroma)
            const dashes = (x, y, n, len, gap, seed) => {
                for (let i = 0; i < n; i++) {
                    const bx = x + (i - (n - 1) / 2) * gap, l = len * (i === 1 ? 1 : 0.84);
                    Cel.line(g, seg(bx - l * 0.23, y - l * 0.5, bx + l * 0.23, y + l * 0.5, 0.05), { color: C.blush, wLocal: Math.max(Cel.local(g, Cel.FINE * 1.2), 0.8), taper: [0.25, 0.45], tip: 0.15, press: 0, seed: seed + i });
                }
            };
            dashes(-33, 36.5, Math.max(1, Math.round(3 * bl)), 9, 5.8, 'bn');
            dashes(51.5, 34.5, Math.max(1, Math.round(2 * bl)), 8, 5.2, 'bf');
        }
        // struck: the lights in his eyes quiver on twos, each on its own beat
        const quiver = (E, k) => {
            if (!L.mid) E = { ...E, lights: E.lights.slice(0, 2), crease: null, lowerLine: null };
            if (awe < 0.5) return E;
            // the pupil draws in
            E = { ...E, pupil: { rx: E.pupil.rx * (1 - 0.14 * awe), ry: E.pupil.ry * (1 - 0.14 * awe) } };
            if (st.lightT == null) return E;
            const q = Math.floor(Cel.twos(st.lightT) * 12 + 1e-6);
            return { ...E, lights: E.lights.map((h, i) => { const r = Motion.rng('q' + k + i + '.' + q); return { ...h, x: h.x + (r() - 0.5) * 1.5, y: h.y + (r() - 0.5) * 1.5, rx: h.rx * (1.08 + (r() - 0.5) * 0.24), ry: h.ry * (1.08 + (r() - 0.5) * 0.24) }; }) };
        };
        // shut: the upper lids come down over the eye to the lash's curve
        const es = { noBrow: true, open: st.open ?? (0.94 + 0.06 * awe) * (1 - shut), look: st.look ?? [0, 0], wide: Math.max(0, awe - 0.5) * 1.7, lightT: awe < 0.5 ? st.lightT : undefined, rings: st.rings, ringT: st.ringT, detail: st.detail };
        // In an extreme close-up the kit draws the lashes one by one along both lids, a girl's.
        // His eye takes the iris's fibres and keeps its lids bare: no teeth on the upper lash,
        // and the kit's ticks under the lower lid are masked off (the lid's own line is redrawn).
        const eyeOf = (E, s) => {
            if (!s.detail) return Cel.eye(g, E, s);
            const lo = E.lower, a = lo[0], b = lo[lo.length - 1], d = Math.sign(b[0] - a[0]);
            Cel.within(g, [...lo.map((p, i) => [p[0], p[1], i === 0 || i === lo.length - 1 ? 1 : 0]), [b[0] + d * 50, b[1], 1], [b[0] + d * 50, -80, 1], [a[0] - d * 50, -80, 1], [a[0] - d * 50, a[1], 1]], () => Cel.eye(g, { ...E, lashTeeth: [], lowerLine: null }, s));
            Cel.line(g, E.lowerLine, { w: Cel.FINE, seed: 'lo', taper: [0.3, 0.25], tip: 0.2 });
        };
        eyeOf(quiver(EYE_FAR, 'f'), { ...es, look: [es.look[0] * 0.7, es.look[1]] });
        eyeOf(quiver(EYE_NEAR, 'n'), es);
        if (st.detail) {
            // what an extreme close-up shows: the corner by the nose, the lower lid's thickness
            fine(g, [[-1.5, 5], [1.5, 8.5], [-0.5, 11.5]], 'dn1', { taper: [0.3, 0.4] });
            fine(g, [[-19, 25.8], [-27, 26.8], [-35.5, 25]], 'dn2', { taper: [0.4, 0.4] });
            fine(g, [[31, 4.5], [29, 8], [30.5, 11]], 'df1', { taper: [0.3, 0.4] });
            fine(g, [[42, 24], [48, 25.1], [54, 22.7]], 'df2', { taper: [0.4, 0.4] });
        }
    }
    function front(g, st, L, mass) {
        const j = st.jolt ?? 0;
        const edge = stretch(FRINGE, FRINGE_TIPS, j);
        // the cap of hair over the forehead lies on the mass behind: only the fringe's edge is inked
        const cap = [...CAP_TOP.map((p) => [p[0], p[1], 1]), ...edge];
        Cel.fill(g, cap, C.hair);
        Cel.within(g, mass, () => TUFT_SHADE.forEach((s) => Cel.fill(g, s, C.hairDark)));
        Cel.within(g, cap, () => FRINGE_SHADE.forEach((s) => Cel.fill(g, s, C.hairDark)));
        LIGHTS.forEach((l) => Cel.fill(g, l, C.hairLight));
        if (st.detail) {
            Cel.within(g, cap, () => {
                FRINGE_GLINTS.forEach((l) => Cel.fill(g, l, C.hairLight));
                FRINGE_FINE.forEach((s, i) => fine(g, s, 'ff' + i, { color: C.hairLine, taper: [0.3, 0.55] }));
            });
        }
        if (L.mid) {
            TUFT_LINES.forEach((s, i) => fine(g, s, 'tl' + i, { color: C.hairLine, taper: [0.02, 0.7], tip: 0.5 }));
            STRANDS.forEach((s, i) => fine(g, s, 'hs' + i, { color: C.hairLine, taper: [0.02, 0.7], tip: 0.5 }));
        }
        // the fringe's edge: the trace line against the skin, the hair's own line where the cap
        // lies on the mass (beside the ear and at the far temple)
        const n = edge.length;
        Cel.line(g, edge.slice(0, 4), { seed: 'fra', color: C.hairLine });
        Cel.line(g, edge.slice(3, n - 3), { seed: 'fr' });
        Cel.line(g, edge.slice(n - 4), { seed: 'frb', color: C.hairLine });
        // the genre's bead of sweat: a big drop on the hair at the back of his head, sliding down,
        // and a small one that follows it
        const sw = st.sweat ?? 0;
        if (sw > 0) {
            const u = Math.min(1, sw), x = -103 - 3 * u, y = -70 + 22 * u, k = 1.5;
            Cel.piece(g, {
                shape: [[x, y - 13 * k, 1], [x + 5 * k, y - 3 * k], [x + 5.5 * k, y + 3 * k], [x, y + 7 * k], [x - 5.5 * k, y + 3 * k], [x - 5 * k, y - 3 * k]], fill: C.sweat, seed: 'sw', line: { w: Cel.FINE, color: C.sweatLine },
                shade: [[[[x - 6 * k, y + 1.5 * k], [x, y + 3.6 * k], [x + 6 * k, y + 0.5 * k], [x + 6 * k, y + 9 * k], [x - 6 * k, y + 9 * k]], C.sweatShade]],
            });
            Cel.fill(g, Cel.ellipse(x - 1.7 * k, y - 1.2 * k, 1.25 * k, 2.7 * k, 0.2, 8), '#ffffff');
            Cel.fill(g, Cel.ellipse(x + 2.2 * k, y + 3.6 * k, 0.6 * k, 0.8 * k, 0, 6), '#ffffff');
            const x2 = x + 9.5, y2 = y - 21, k2 = 0.62;
            Cel.piece(g, { shape: [[x2, y2 - 12 * k2, 1], [x2 + 5 * k2, y2 - 3 * k2], [x2 + 5.5 * k2, y2 + 3 * k2], [x2, y2 + 7 * k2], [x2 - 5.5 * k2, y2 + 3 * k2], [x2 - 5 * k2, y2 - 3 * k2]], fill: C.sweat, seed: 'sw2', line: { w: Cel.FINE, color: C.sweatLine } });
            Cel.fill(g, Cel.ellipse(x2 - 1.2 * k2, y2 - 0.6 * k2, 1.1 * k2, 2.2 * k2, 0.2, 6), '#ffffff');
        }
        // the genre's mark for a start: three small ticks radiating by the head
        const sh = st.shock ?? 0;
        if (sh > 0) {
            const u = Math.min(1, sh);
            for (const [i, [a, r0, len, bow]] of [[-0.16, 45, 13, 0.04], [-0.55, 48, 20, -0.03], [-0.96, 44, 12, 0.05]].entries()) {
                const c = Math.cos(a), s = Math.sin(a), r1 = r0 + len * (0.45 + 0.55 * u);
                Cel.line(g, seg(62 + c * r0, -84 + s * r0, 62 + c * r1, -84 + s * r1, bow), { wLocal: Math.max(Cel.local(g, Cel.LINE), 1.5), seed: 'sk' + i, taper: [0.2, 0.7], tip: 0.1, press: 0 });
            }
        }
    }
    /**
     * The close-up in three quarters, facing right, down to the waist. (x, y) is where the eye
     * line meets the near eye's inner corner (the middle of the face is 17 units to its right),
     * s the scale. st: awe 0..1 (the eyes open wide, the brows lift, the mouth opens), open,
     * look [dx, dy], lightT, blush 0..1, sweat 0..1 (the bead slides down), jolt 0..1 (the hair's
     * tufts lengthen), rings, ringT (her rings mirrored in his eyes), brow (dy), mouth ('soft' |
     * 'parted' | 'o' | 'smile'; from awe when not given), shock 0..1 (three ticks by the head),
     * detail; shut 0..1 (the lids come down to the lash's curve, the brows ease); nod 0..1 (a small
     * bow), tilt 0..1 (the head leans towards his left shoulder); phones 0..1 (0 round his neck,
     * 1 worn: Riku.cups); arms { near, far } (cast/rikuarms.js: false or absent, the arms hang).
     */
    function drawing(g, x, y, s, st) {
        g.save();
        g.translate(x, y);
        g.scale(s, s);
        // how big he is on screen decides how much is drawn: the finest inner lines turn to dirt
        // when he is a reflection in a pupil
        const z = 1 / Cel.local(g, 1), L = { z, mid: z >= 0.8, fine: z >= 1.5 };
        const mass = stretch(MASS, MASS_TIPS, st.jolt ?? 0);
        const k = clamp(st.phones ?? 0), H = headOf(st), raised = st.arms && (st.arms.near || st.arms.far);
        if (st.phones == null && !raised && !H.any) {
            // the drawing as it was authored
            back(g, st, L, mass);
            body(g, st, L);
            face(g, st, L);
            front(g, st, L, mass);
            g.restore();
            return;
        }
        if (raised && typeof RikuArms === 'undefined') throw new Error('Riku: st.arms needs cast/rikuarms.js (RikuArms) in the scene\'s uses');
        const A = raised ? RikuArms.prepare(st.arms, { g, x, y, s, st, k, L, rig: rig(x, y, s), cupFrame, C }) : {};
        // what is behind his head and hair: drawn after them, clipped out of the hair's mass
        const behindHair = (fn) => {
            g.save();
            g.beginPath();
            g.save();
            headXf(g, H, () => { const P = Cel.path(mass, true); g.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length; i++) g.lineTo(P[i][0], P[i][1]); g.closePath(); });
            g.restore();
            g.rect(-3000, -3000, 6000, 6000);
            g.clip('evenodd');
            fn();
            g.restore();
        };
        // The headphones as things in space: the band's hidden runs first, under everything; its
        // runs seen on the far side and the far cup in the body, under the face and hair; the run
        // from the near hinge, seen, over the hair; the near cup over all of him.
        const band = bandRuns(st, k);
        // (the steel is drawn a little wider as it comes up onto his hair, to read against it)
        const bw = lerp(3.8, 5.4, smooth(k));
        band.runs.forEach((r, i) => { if (!r.front) bandStrip(g, L, r.pts, 'bk' + i, { w: bw }); });
        headXf(g, H, () => back(g, st, L, mass));
        body(g, st, L, { k, H, arms: A, behindHair, band, bandW: bw, mass });
        headXf(g, H, () => face(g, st, L, { shadows: { k, H, mass } }));
        headXf(g, H, () => front(g, st, L, mass));
        const r0 = band.runs[0];
        if (r0.front) bandStrip(g, L, r0.pts, 'bf', { w: bw, notches: 6, slider: 0.5 });
        pressed(g, L, st, k, band, mass, bw);
        cup3(g, cupFrame('near', k, st), L, 'pn3', { pores: 56 });
        if (A.near) A.near.front(g);
        g.restore();
    }
    // Where the band lies on his hair, the hair bulges round it: a lock rises over the band's end
    // where it goes over his crown (the band goes into the hair, not under a cut), a few locks lie
    // over its edges from under it, and the hair just behind it catches the light as it rises.
    function pressed(g, L, st, k, band, mass, w) {
        const u = smooth((k - 0.55) / 0.4), run = band.runs[0];
        if (!run.front || run.pts.length < 6 || u <= 0) return;
        const H = headOf(st), M = Cel.path(mass, true).map((p) => H.pt(p));
        const inside = (q) => { let c = false; for (let i = 0, j = M.length - 1; i < M.length; j = i++) { const a = M[i], b = M[j]; if ((a[1] > q[1]) !== (b[1] > q[1]) && q[0] < ((b[0] - a[0]) * (q[1] - a[1])) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
        const P = Cel.path(run.pts.map((p) => [p[0], p[1]])), n = P.length;
        // the stretch over the hair: from where the band enters the mass to its end
        let i0 = P.findIndex((q) => inside(q));
        if (i0 < 0) return;
        const seg0 = P.slice(i0), Lr = seg0.length;
        if (Lr < 4) return;
        // the side of the band away from his face: its outer side (the hair beyond it)
        const at = (t) => Cel.along(seg0, t);
        const mid = at(0.5), cx = H.pt([0, -40]), outer = Math.sign((mid[0] - cx[0]) * mid[2] + (mid[1] - cx[1]) * mid[3]) || 1;
        const hw = w / 2;
        const lock = (q, side, len, lean, seed, light) => {
            // a lock from under the band, lying over its edge on one side: base on the hair beyond
            // the edge, tip over the steel
            const nx = q[2] * side, ny = q[3] * side, tx = -q[3], ty = q[2];
            const b0 = [q[0] + nx * (hw + 3.5) - tx * 5, q[1] + ny * (hw + 3.5) - ty * 5], b1 = [q[0] + nx * (hw + 3.5) + tx * 5, q[1] + ny * (hw + 3.5) + ty * 5];
            const tip = [q[0] + nx * (hw - len * u) + tx * lean, q[1] + ny * (hw - len * u) + ty * lean];
            const sh = [[...b0, 1], [lerp(b0[0], tip[0], 0.6) + tx * 0.6, lerp(b0[1], tip[1], 0.6) + ty * 0.6], [...tip, 1], [lerp(b1[0], tip[0], 0.55) - tx * 0.4, lerp(b1[1], tip[1], 0.55) - ty * 0.4], [...b1, 1]];
            Cel.fill(g, sh, C.hair);
            Cel.line(g, sh.slice(1, 4), { w: Cel.FINE, seed, taper: [0.15, 0.15], tip: 0.3 });
            if (light && L.mid) Cel.line(g, [[lerp(b0[0], b1[0], 0.3) + nx * 1.2, lerp(b0[1], b1[1], 0.3) + ny * 1.2], [lerp(b0[0], tip[0], 0.45), lerp(b0[1], tip[1], 0.45)]], { w: Cel.FINE * 0.9, color: C.hairLight, seed: seed + 'l', taper: [0.3, 0.3], tip: 0.3, press: 0 });
        };
        // the hair rising behind the band catches the light: a thin sliver along its outer edge
        if (L.mid) {
            const a = [], b = [];
            for (let i = 0; i <= 10; i++) {
                const q = at(0.12 + (i / 10) * 0.7), sw = Math.sin((i / 10) * Math.PI);
                a.push([q[0] + q[2] * outer * (hw + 0.8), q[1] + q[3] * outer * (hw + 0.8)]);
                b.push([q[0] + q[2] * outer * (hw + 0.8 + 2.6 * sw * u), q[1] + q[3] * outer * (hw + 0.8 + 2.6 * sw * u)]);
            }
            Cel.fill(g, [...a.map((p, i) => [p[0], p[1], i === 0 || i === a.length - 1 ? 1 : 0]), ...b.reverse().map((p, i, r) => [p[0], p[1], i === 0 || i === r.length - 1 ? 1 : 0])], C.hairLight);
        }
        lock(at(0.3), -outer, hw * 0.9, -4, 'pk0', false);
        lock(at(0.55), outer, hw * 1.1, 3, 'pk1', true);
        lock(at(0.76), -outer, hw, -4.5, 'pk2', false);
        // the lock over the band's end, where it goes over the crown into the hair
        if (band.runs.length > 1) {
            const e = Cel.along(P, 1), tx = e[3], ty = -e[2];
            // (tx, ty: back along the band from its end)
            const nx = e[2], ny = e[3], W = hw + 3.4;
            const shape = [[e[0] + tx * 9 + nx * W, e[1] + ty * 9 + ny * W, 1], [e[0] + tx * 2 + nx * (W + 1.2), e[1] + ty * 2 + ny * (W + 1.2)], [e[0] - tx * 4 + nx * (W * 0.4), e[1] - ty * 4 + ny * (W * 0.4)], [e[0] - tx * 4 - nx * (W * 0.6), e[1] - ty * 4 - ny * (W * 0.6)], [e[0] + tx * 4 - nx * W, e[1] + ty * 4 - ny * W, 1], [e[0] + tx * 0.5 - nx * hw * 0.2, e[1] + ty * 0.5 - ny * hw * 0.2]];
            Cel.fill(g, shape, C.hair);
            Cel.line(g, [shape[4], shape[5], shape[0]], { w: Cel.FINE, seed: 'pke', taper: [0.2, 0.2], tip: 0.3 });
        }
    }
    /**
     * The rig (see above) for the drawing at (x, y, s): cam is a camera for cast/hand3.js
     * (Hand3.draw / Hand3.see: { eye, f, cx, cy }, metres, looking down +z) whose picture lands on
     * the drawing; toScreen(p) a point of the rig on the frame, fromScreen(X, Y, z) back;
     * shoulder { near, far } his shoulder joints, ears(st) his ears (with the head's nod and tilt),
     * cups(k, st) the cups (Riku.cups); body / head { F, R, U } the ways his body and his head face.
     */
    function rig(x = 0, y = 0, s = 1) {
        return {
            cam: { eye: [0, 0, 0], f: F_U * s, cx: x, cy: y }, x, y, s, D: RIG_D, W3, U2,
            toScreen: (p) => { const [u, v] = U2(p); return [x + s * u, y + s * v]; },
            fromScreen: (X, Y, z) => W3((X - x) / s, (Y - y) / s, z),
            body: { F: FB, R: RB, U: UP }, head: { F: FH, R: RH, U: UP },
            shoulder: { near: SHOULDER.near, far: SHOULDER.far },
            ears: (st = {}) => { const H = headOf(st); return { near: H.p3(EARS.near), far: H.p3(EARS.far) }; },
            cups: (k, st = {}) => cups(k, st),
            head: (st = {}) => headOf(st),
        };
    }
    /**
     * The cups at k (st: the head's nod and tilt): for each of near and far, in the rig's metres C
     * (the foam's face), back (the shell's back), n (out of the foam), a (to the hinge), b, r, rs;
     * on the drawing (its units) c, rx, ry, rot (the foam's ellipse) and turn (degrees between the
     * foam's way and the camera; facing > 0: the foam is seen).
     */
    function cups(k, st = {}) {
        const out = {};
        for (const side of ['near', 'far']) {
            const F = cupFrame(side, k, st), E = ellipseOf(F, F.C, F.r), f = dot(F.n, unit(mul(F.C, -1)));
            out[side] = { C: F.C, back: add(F.C, mul(F.n, -CUP.back)), n: F.n, a: F.a, b: F.b, r: F.r, rs: F.rs, c: [E.x, E.y], rx: E.rx, ry: E.ry, rot: E.rot, turn: Math.acos(clamp(f, -1, 1)) / RAD, facing: f };
        }
        return out;
    }
    // Seen through (the reflection in her pupil is drawn at half strength), he is one cel: the
    // whole drawing is painted on a sheet of its own and the sheet laid down at that strength,
    // so that no piece shows through the one over it. The sheet is scratch, cleared every time.
    let sheet = null;
    function close(g, x, y, s, st = {}) {
        if (g.globalAlpha >= 1 || !g.canvas || typeof document === 'undefined') return drawing(g, x, y, s, st);
        const cv = g.canvas;
        if (!sheet) sheet = document.createElement('canvas');
        if (sheet.width !== cv.width || sheet.height !== cv.height) {
            sheet.width = cv.width;
            sheet.height = cv.height;
        }
        const gs = sheet.getContext('2d');
        gs.setTransform(1, 0, 0, 1, 0, 0);
        gs.clearRect(0, 0, sheet.width, sheet.height);
        gs.setTransform(g.getTransform());
        drawing(gs, x, y, s, st);
        g.save();
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.drawImage(sheet, 0, 0);
        g.restore();
    }
    return { C, close, rig, cups, EYE_NEAR, EYE_FAR, CUP };
})();
