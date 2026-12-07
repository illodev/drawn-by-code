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
    function body(g, st, L) {
        // the far arm and its sleeve, behind the chest: away from the light but for the top of
        // the shoulder
        Cel.piece(g, { shape: ARM_FAR, fill: C.skin, seed: 'af' });
        Cel.piece(g, { shape: SLEEVE_FAR, fill: C.shirtShade, seed: 'sf', shade: [[[[76, 116, 1], [95, 123], [108, 133], [116, 150, 1], [105, 143], [93, 135], [83, 128]], C.shirt]] });
        if (L.mid) {
            fine(g, [[108, 143], [114.5, 164], [116, 189]], 'sf1');
            if (L.fine) stitches(g, [[122, 229], [112, 234.5], [99, 235], [89, 230]], 5, 'sfh');
        }
        // the T-shirt: flat olive, one hard-edged tone on the side away from the light, under the
        // head, under the collar and under whatever lies on it
        Cel.piece(g, {
            shape: TORSO, fill: C.shirt, seed: 'bd',
            shade: [
                [[[4, 118, 1], [16, 112.5], [32, 113.5], [46, 122], [55, 140], [58, 166], [53.5, 192], [60, 226], [64, 262], [58.5, 310], [62, 400], [60, 510], [130, 510], [130, 80], [16, 92]], C.shirtShade],
                [[[-44, 115.5, 1], [-24, 119.5], [-8, 119.5], [9, 113], [18, 101], [21, 103.5], [11.5, 116.5], [-7, 123.5], [-26, 123]], C.shirtShade],
                [Cel.ellipse(-89.5, 144.5, 22, 23.5, -0.1, 14), C.shirtShade],
                [[[-152, 205, 1], [-140, 212.5], [-133.5, 240], [-134.5, 300], [-130, 400], [-128, 510], [-165, 510], [-165, 240]], C.shirtShade],
            ],
            inside: () => {
                // the print takes the cloth's shade where the shade crosses it
                for (const s of [GULL_WING_NEAR, GULL_WING_FAR, GULL_BODY]) Cel.fill(g, s, C.print);
                if (L.mid) {
                    Cel.fill(g, [[-19.1, 210.2, 1], [-8.8, 206.8], [1.5, 205, 1], [-5.4, 210.8], [-15.7, 215.4]], C.printShade);
                    Cel.fill(g, Cel.ellipse(1.8, 203.2, 0.85, 0.85, 0, 6), C.shirtShade);
                }
            },
        });
        if (L.mid) {
            // where the cloth pulls: from each armpit, across the chest, under the collar
            fine(g, [[-147, 204], [-132, 197], [-116, 194.5]], 'f1');
            fine(g, [[-145.5, 214], [-132, 216.5], [-120.5, 223]], 'f2', { taper: [0.15, 0.6] });
            fine(g, [[-135, 177], [-113, 171.5], [-92, 174]], 'f3', { taper: [0.3, 0.5] });
            fine(g, [[89, 209], [78, 201.5], [66, 199.5]], 'f4');
            fine(g, [[88.5, 218], [79, 222], [71.5, 230]], 'f5', { taper: [0.15, 0.6] });
            fine(g, [[76, 120], [69.5, 130.5], [67.5, 145]], 'f6');
            fine(g, [[-33, 121], [-35, 126], [-35.5, 131.5]], 'f7', { taper: [0.1, 0.6] });
            fine(g, [[-13, 122], [-12, 129], [-12.5, 137]], 'f8', { taper: [0.1, 0.6] });
            fine(g, [[3, 119], [5, 124], [5.5, 128.5]], 'f8b', { taper: [0.1, 0.6] });
            fine(g, [[-128, 240], [-120.5, 268], [-122.5, 298]], 'f9', { taper: [0.3, 0.5] });
            fine(g, [[70, 256], [62, 284], [64, 312]], 'f10', { taper: [0.3, 0.5] });
            // the cloth lying over the near shoulder
            fine(g, [[-113, 107.5], [-124.5, 117], [-131, 130]], 'f11', { taper: [0.08, 0.6] });
        }
        band(g, L);
        leads(g, L);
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
        // the neck, with the line of the muscle that runs to the pit of the throat
        Cel.piece(g, { shape: NECK, fill: C.skin, seed: 'nk' });
        if (L.mid) fine(g, [[-22.5, 97], [-18.5, 103], [-16, 107.5]], 'nk1', { taper: [0.6, 0.15] });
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
        phones(g, L);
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
        } else {
            Cel.line(g, [[8.5, 59.6], [13, 60.9], [18, 61.2], [26, 58.9]], { w: Cel.FINE * 1.1, seed: 'mo', taper: [0.25, 0.3], tip: 0.2 });
        }
        // the lower lip: a short touch under the mouth
        if (L.mid && m !== 'o') fine(g, [[14, 66.4], [18, 67.1], [21.5, 66.2]], 'ml', { w: Cel.FINE * 0.85, color: C.mouth, taper: [0.35, 0.35] });
    }
    function face(g, st, L) {
        const awe = st.awe ?? 0;
        Cel.piece(g, { shape: EAR, fill: C.skin, seed: 'er' });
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
        // the brows: heavy, close above the eyes, lifting with his surprise
        const by = -5 * awe + (st.brow ?? 0);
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
        const es = { noBrow: true, open: st.open ?? 0.94 + 0.06 * awe, look: st.look ?? [0, 0], wide: Math.max(0, awe - 0.5) * 1.7, lightT: awe < 0.5 ? st.lightT : undefined, rings: st.rings, ringT: st.ringT, detail: st.detail };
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
     * 'parted' | 'o'; from awe when not given), shock 0..1 (three ticks by the head), detail.
     */
    function drawing(g, x, y, s, st) {
        g.save();
        g.translate(x, y);
        g.scale(s, s);
        // how big he is on screen decides how much is drawn: the finest inner lines turn to dirt
        // when he is a reflection in a pupil
        const z = 1 / Cel.local(g, 1), L = { z, mid: z >= 0.8, fine: z >= 1.5 };
        const mass = stretch(MASS, MASS_TIPS, st.jolt ?? 0);
        back(g, st, L, mass);
        body(g, st, L);
        face(g, st, L);
        front(g, st, L, mass);
        g.restore();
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
    return { C, close, EYE_NEAR, EYE_FAR };
})();
