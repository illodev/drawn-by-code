// Akane: the girl from the aurora. Long auburn hair with a parted fringe of pointed strands,
// tawny eyes, a pale mint dress with a white collar, a cloud-shaped clip holding her hair
// behind her ear. Every view is a drawing authored here, point by point. Global: Akane. Needs Cel
// (and Hands when she holds something).
//
// The head is built on the proportions of the frames the user gave as the bar (a 1990s TV
// anime, three-quarter view), measured in near-eye widths W: the eye is taller than wide
// (1.16 W); the far eye is 0.65 W wide and sits 0.63 W from the near one, almost on the far
// contour; nose, mouth and chin are packed 0.7, 1.05 and 1.45 W under the eye line; the jaw is
// a wide round curve to an ear that shows; the hair stands a full 3 W above the eye line and
// reaches well beyond the face on both sides. Skin is flat: no shade on the face.
//
// Units: W = 50. The origin is on the eye line, at the near eye's inner corner. She faces
// screen-left (the far eye is at negative x).
const Akane = (() => {
    const C = {
        skin: '#f4d9d8', skinShade: '#e1baae', // paints that land on the references' skin under the broadcast finish (CelFilm.paint)
        hair: '#a04e36', hairLight: '#d58a5c', hairDark: '#7a372c', strand: '#58241f',
        white: '#fffaf3', whiteShade: '#ded3d8',
        iris: '#c98a3a', irisDark: '#7d4a20', irisLight: '#efc16d', pupil: '#38200f', ring: '#33262b',
        dress: '#b6fdf1', dressShade: '#8fdfd1', collar: '#fbf7ee', collarShade: '#d5d7e3', ribbon: '#3f9d96', ribbonShade: '#2c7c79',
        clip: '#fdfbf4', clipShade: '#cfd6e6', mouth: '#b8605c', blush: '#ea8f8c',
        nail: '#fcebe8', // paler than the skin, as the frames paint a nail
        box: '#fdf1d8', boxShade: '#e3cfae', boxBand: '#e8607c', boxInk: '#b23a56', berry: '#e64560', berryShade: '#bd2c4c', leaf: '#5aa862',
    };
    // Her paints are the reference stills' own (measured on the medium shot «The gust» is traced
    // from, cast/cels/akane-box.js), asked of the film's print so that they land on them: the
    // drawings authored here and the traced cels are one character in one set of paints.
    const REF = {
        skin: '#dfa57e', skinShade: '#c68663', hair: '#7f331f', hairLight: '#c35f39', hairDark: '#53291c', strand: '#3f1f17',
        dress: '#79ae8e', dressShade: '#589479', collar: '#dec6b1', collarShade: '#b5a393', ribbon: '#276657', ribbonShade: '#244a41',
    };
    if (typeof CelFilm !== 'undefined' && CelFilm.paint) for (const k of Object.keys(REF)) C[k] = CelFilm.paint(REF[k], 'print', { hue: 1, white: '#edd9c6' });

    // --- the head, three quarters ---------------------------------------------------------------
    const lashNear = (u) => 0.3 + 0.7 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.08 + u * 0.8)), 0.7);
    const EYE_NEAR = {
        upper: [[1, 8], [4.5, -9], [13, -23], [26, -29], [39, -25], [48, -11], [51, 3]],
        lower: [[1, 8], [5, 18], [14, 26], [27, 29.5], [39, 26], [47, 17], [51, 3]],
        shut: [[1, 8], [6, 14], [15, 20], [27, 22.5], [39, 21], [47, 15], [51, 7]],
        iris: { x: 24.5, y: 0.5, rx: 15.5, ry: 27.5 },
        pupil: { rx: 0.5, ry: 0.5 },
        col: C, shadow: 0,
        lights: [{ x: -7, y: -12.5, rx: 6.4, ry: 9, rot: -0.3 }, { x: 7, y: 13.5, rx: 2.8, ry: 3.4 }, { x: -12.6, y: 2.5, rx: 1.5, ry: 2 }],
        lash: lashNear, lashW: 4.6, flickW: 1.5,
        flicks: [[[44.5, -19], [51, -25.5]], [[48, -12], [56, -16]], [[50.5, -4], [58, -5.5]]],
        shutLashes: [[[44, 19], [50, 24]], [[48, 13], [55, 16]]],
        lowerLine: [[19, 30.5], [33, 29.5], [44, 22], [50, 10]],
        crease: [[7, -25], [17, -33.5], [31, -35], [44, -29]],
        brow: [[3, -41], [17, -46], [33, -46.5], [47, -41]],
    };
    const EYE_FAR = {
        upper: [[-33.5, 7], [-36, -9], [-41.5, -21], [-50, -27], [-58, -23], [-63.5, -10], [-65.5, 3]],
        lower: [[-33.5, 7], [-36, 16], [-42, 23.5], [-50, 26.5], [-57, 23.5], [-62, 15], [-65.5, 3]],
        shut: [[-33.5, 7], [-37, 13], [-43, 18], [-50, 20], [-57, 19], [-62, 14], [-65.5, 6]],
        iris: { x: -50.5, y: 0, rx: 10.4, ry: 25.5 },
        pupil: { rx: 0.5, ry: 0.5 },
        col: C, shadow: 0,
        lights: [{ x: -4.5, y: -11, rx: 4.2, ry: 8, rot: -0.3 }, { x: 4.5, y: 11, rx: 2, ry: 3.2 }, { x: -8.2, y: 2, rx: 1.1, ry: 1.7 }],
        lash: lashNear, lashW: 4.2, flickW: 1.5,
        flicks: [[[-60.5, -17], [-66, -22.5]], [[-63.5, -10], [-70, -13]]],
        shutLashes: [[[-60, 17], [-65, 21]]],
        lowerLine: [[-45, 27.5], [-54, 26.5], [-60.5, 20], [-65, 9]],
        crease: [[-38.5, -24], [-45, -31], [-54, -31.5], [-61.5, -26]],
        brow: [[-36, -41], [-45, -45], [-55, -45], [-64, -40.5]],
    };
    // the face: the far contour drops almost straight past the far eye, the cheek rounds into a
    // small chin, and the jaw is a wide shallow curve up to the ear
    const FACE = [[-58, -72], [-72, -44], [-75, -12], [-74.5, 8], [-70, 30], [-58, 50], [-39, 65.5], [-18, 72.5], [4, 69.5], [29, 61], [52, 48], [65, 34], [70, 8], [70, -32], [52, -70], [0, -82]];
    const EAR = [[66, 4, 1], [73, -5], [83, 0], [87, 16], [83, 33], [74, 43], [66, 37, 1]];
    const NECK = [[-7, 60, 1], [-6, 80], [-9, 98, 1], [42, 100, 1], [39, 80], [38, 50, 1]];
    // the hair: a big mass behind everything, reaching well beyond the face on both sides
    const BACK_HAIR = [[-14, -152], [20, -151], [56, -142], [90, -118], [112, -80], [122, -34], [125, 10], [122, 60], [119, 110], [120, 160], [125, 230], [132, 320], [134, 430, 1], [-118, 430, 1], [-116, 320], [-110, 220], [-104, 150], [-104, 100], [-107, 50], [-110, 10], [-112, -24], [-108, -66], [-90, -112], [-54, -142]];
    const BACK_SHADE = [[-70, 44], [-74, 120], [-84, 220], [-92, 430], [110, 430], [102, 220], [94, 120], [96, 40], [60, 20], [-40, 30]];
    // the far side lock: it frames the far cheek and is cut to a point at the jaw
    const LOCK_FAR = [[-74, -46, 1], [-86, -22], [-93, 8], [-94, 34], [-89, 54], [-81, 66, 1], [-77, 44], [-73, 20], [-70, -4], [-68, -30, 1]];
    // the wisp in front of the near ear; the rest is held back by the clip
    const WISP = [[54, -40, 1], [56.5, -12], [59.5, 12], [63, 34, 1], [66.5, 10], [69.5, -14], [72, -40, 1]];
    const CLIP = [[64, -37], [67, -44], [74, -46], [79, -41], [85, -43], [90, -37], [88, -30], [80, -27], [72, -26], [65, -28], [62, -32]];
    // The fringe: the hairline arches over each eye, leaving the forehead and the brows in
    // sight; three pointed strands hang between the eyes and two at each temple. From the far
    // temple to the near one.
    const FRINGE_EDGE = [
        [-80, -52], [-73, -38], [-64.5, -21, 1],
        [-58, -34], [-54, -50], [-52, -61, 1],
        [-45, -44], [-39, -26], [-36, -12, 1], [-32, -24], [-30, -36, 1], [-26.5, -20], [-21, -3, 1], [-15.5, -20], [-13, -35, 1], [-9, -22], [-4, -9, 1],
        [3, -24], [12, -46], [20, -65, 1],
        [32, -52], [41, -36], [46, -20, 1], [50, -32], [53, -45, 1], [57.5, -28], [61, -12, 1], [65, -28], [70, -40], [80, -36],
    ];
    const CAP_TOP = [[112, -42], [113, -70], [94, -110], [58, -139], [20, -149], [-14, -150], [-56, -139], [-90, -108], [-106, -66], [-104, -44]];
    // where the strands part, the line runs up into the hair
    const STRANDS = [
        [[-52, -61], [-53, -84], [-45, -108]], [[-30, -36], [-31, -58], [-27, -80]],
        [[-13, -35], [-12, -58], [-9, -80]], [[20, -65], [22, -90], [27, -113]], [[53, -45], [61, -68], [64, -92]],
    ];
    // the hair's light: a few long streaks that follow its fall, as the era painted them
    const LIGHTS = [
        [[-95, -78, 1], [-83, -108], [-56, -132, 1], [-65, -111], [-79, -88]],
        [[-36, -134, 1], [-8, -143], [26, -139, 1], [-6, -130]],
        [[45, -135, 1], [76, -121], [99, -93, 1], [77, -107], [60, -121]],
        [[108, -30, 1], [114, 20], [110, 74, 1], [104, 20]],
    ];
    // each streak has a thinner companion under it, as a brush leaves two
    const LIGHTS2 = [
        [[-88, -64, 1], [-80, -85], [-66, -101, 1], [-73, -87], [-82, -70]],
        [[-20, -124, 1], [0, -128.5], [18, -125, 1], [0, -122.5]],
        [[65, -107, 1], [82, -97], [93, -80, 1], [81, -91], [70, -100]],
    ];
    // the fall of the hair from the crown towards the fringe's tips, and a tick beside each tip
    const FLOW = [
        [[-40, -122], [-46, -94], [-45, -70]], [[-21, -128], [-23, -100], [-21.5, -66], [-21, -34]],
        [[40, -124], [43, -96], [45.5, -66], [46, -44]], [[70, -106], [69, -82], [64, -56], [61.5, -36]],
        [[-33, -30], [-35, -22], [-35.5, -16]], [[-7, -28], [-5.5, -20], [-4.5, -14]], [[43, -40], [45, -31], [45.5, -25]],
        [[88, -86], [92, -64], [90, -48]], [[-86, -70], [-90, -52], [-87, -42]],
    ];
    // the side of each strand away from the light (upper left) is a sliver of the darker tone
    const STRAND_SHADE = [
        [[-36, -12, 1], [-32.5, -23], [-30, -36, 1], [-33.6, -27], [-35.6, -18]],
        [[-21, -3, 1], [-16, -19], [-13, -35, 1], [-17.2, -24], [-20.2, -10]],
        [[-4, -9, 1], [2.5, -23], [12, -46], [20, -65, 1], [8.5, -44], [-0.5, -24]],
        [[46, -20, 1], [49.6, -31], [53, -45, 1], [49, -36], [46.6, -26]],
        [[61, -12, 1], [64.6, -27], [70, -40], [80, -36, 1], [69, -34.5], [64, -24]],
    ];
    // an extreme close-up is a bigger drawing of less: every strand gets its own lines, and a
    // few of them catch the light
    const DETAIL_LINES = [
        [[-72, -80], [-72.5, -58], [-68, -38]], [[-47, -54], [-43.5, -38], [-39, -24]], [[-26, -30], [-24, -20], [-22.5, -12]],
        [[-2, -72], [-3, -50], [-4.5, -26]], [[9, -76], [6.5, -56], [1.5, -34]], [[33, -66], [38, -48], [42.5, -34]], [[55, -34], [57.5, -26], [59.5, -19]],
        [[73, -72], [71, -54], [67, -38]], [[-60, -76], [-61, -62], [-58.5, -46]], [[-88, -40], [-91.5, -14], [-92, 12]], [[-80, -30], [-84, -6], [-85, 20], [-83.5, 40]],
        [[-98, -70], [-103, -30], [-104.5, 20], [-102, 60]], [[84, -60], [87, -40]], [[-12, -76], [-13.5, -60], [-12.5, -48]], [[26, -78], [27.5, -72]],
    ];
    const DETAIL_LIGHTS = [
        [[-41, -76], [-42, -60], [-40, -44]], [[-18, -78], [-19, -60], [-18.5, -44]], [[14, -80], [11, -62], [7, -46]],
        [[46, -76], [48.5, -60], [49, -50]], [[64, -78], [64.5, -62], [62.5, -48]], [[-78, -72], [-79, -56]],
    ];
    // one slender strand that will not lie down at the crown (two fat ones read as horns)
    const TUFTS = [
        [[19, -143, 1], [20.5, -156], [28, -166], [41, -170, 1], [32.5, -162.5], [27.5, -153], [26.5, -143, 1]],
    ];
    // the lock that comes from behind the ear and falls forward over the near shoulder
    // (a real lock: as wide as the ear at the shoulder, an S down to a tip cut in two)
    const LOCK_NEAR = [[78, 22, 1], [88, 60], [97, 110], [101, 160], [99, 200], [95, 232, 1], [92, 214, 1], [88, 236], [83, 256, 1], [82, 215], [79, 170], [73, 122], [65, 80], [58, 44, 1]];
    const LOCK_NEAR_SHADE = [[97, 110], [101, 160], [99, 200], [95, 232, 1], [93.5, 200], [94, 160], [90.5, 112]];
    const LOCK_NEAR_LINES = [[[70, 58], [78, 108], [84, 162], [86, 214]], [[80, 52], [88, 100], [91, 140]]];
    // strand lines inside the long hair: they are drawn clipped to it
    const BACK_LINES = [
        [[112, -30], [116, 40], [112, 110], [116, 190], [124, 262], [130, 340]], [[101, 28], [104, 86], [101, 150], [104, 214]],
        [[-101, -18], [-105, 44], [-100, 104], [-104, 176], [-110, 262]], [[-92, 64], [-95, 124], [-99, 204]], [[-84, 150], [-88, 220], [-93, 300]],
    ];
    // the upper body (see body()): sloping shoulders, short puffed sleeves with a white cuff;
    // drawn in its own units and set under the head.
    // Its size against the head is measured too (round 3: it had been guessed, and a hand of
    // the right size showed it). On the user's frames the shoulders with their sleeves are
    // 1.0–1.4 times as wide as the head with its hair, and an arm is 0.8–1 W wide at the
    // wrist and wider above; she had 0.84 and arms of 0.5 W. BODY sets the neck's base where
    // it was and the scale so that the shoulders are as wide as her hair.
    const BODY = { x: 6.25, y: -87.2, s: 1.075 };
    const inBody = (g) => { g.translate(BODY.x, BODY.y); g.scale(BODY.s, BODY.s); };
    // (a hook drawn from inside the body's units, in the drawing's: st.over.near / far)
    const unBody = (g, fn) => { g.save(); g.scale(1 / BODY.s, 1 / BODY.s); g.translate(-BODY.x, -BODY.y); fn(g); g.restore(); };
    // an arm and its sleeve made wider outwards from the armpit (the specs were authored thin)
    const wideN = (spec) => spec.map((q) => (q[0] > 99 ? [99 + (q[0] - 99) * 1.3, q[1], q[2]] : q));
    const wideF = (spec) => spec.map((q) => (q[0] < -70 ? [-70 + (q[0] + 70) * 1.35, q[1], q[2]] : q));
    const TORSO = [[-17, 168, 1], [-44, 177], [-70, 188], [-86, 200, 1], [-80, 236], [-74, 270, 1], [-78, 298], [-73, 330], [-60, 372], [-52, 410], [-50, 470], [-52, 600, 1], [96, 600, 1], [92, 470], [90, 410], [96, 360], [104, 300, 1], [108, 250], [112, 204, 1], [80, 188], [38, 172, 1]];
    const SLEEVE_FAR = wideF([[-70, 188, 1], [-90, 195], [-106, 215], [-112, 244], [-107, 270], [-99, 282, 1], [-72, 289, 1], [-70, 262], [-74, 236], [-72, 210]]);
    const CUFF_FAR = wideF([[-101, 278, 1], [-71, 285.5, 1], [-70, 296, 1], [-102, 289, 1]]);
    const ARM_FAR = wideF([[-98, 288, 1], [-100, 340], [-99, 400], [-95, 470], [-93, 600, 1], [-69, 600, 1], [-71, 470], [-73, 400], [-73, 340], [-74, 292, 1]]);
    const SLEEVE_NEAR = wideN([[80, 188, 1], [104, 195], [127, 211], [141, 238], [143, 268], [137, 292, 1], [100, 301, 1], [97, 272], [101, 242], [99, 214]]);
    const CUFF_NEAR = wideN([[139, 288, 1], [99, 297.5, 1], [100, 309, 1], [140, 299.5, 1]]);
    const ARM_NEAR = wideN([[135, 300, 1], [137, 360], [135, 430], [129, 500], [125, 600, 1], [97, 600, 1], [99, 500], [101, 430], [103, 360], [103, 304, 1]]);
    // the same arm when its hand is raised in front of the chest: the upper arm goes a little
    // outwards to the elbow, where the forearm (drawn with the hand) comes back up
    const ARM_NEAR_HOLD = [[145.8, 300, 1], [149, 350], [156, 410], [166, 462], [172, 492, 1], [126, 502, 1], [122, 462], [112, 410], [106, 350], [104.2, 304, 1]];
    const COLLAR_L = [[-18, 164, 1], [-38, 172], [-56, 186], [-60, 200], [-44, 208], [-20, 210], [-4, 204, 1], [-12, 186]];
    const COLLAR_R = [[38, 170, 1], [60, 178], [80, 194], [82, 210], [58, 220], [22, 220], [-4, 204, 1], [20, 190]];
    const BOW = [
        [[-5, 207, 1], [-24, 196], [-31, 208], [-23, 220, 1]], [[-3, 207, 1], [18, 198], [25, 210], [16, 222, 1]],
        [[-7, 210, 1], [-12, 226], [-17, 240, 1], [-12.5, 238, 1], [-9, 245, 1], [-5, 228], [-2, 214, 1]], [[-2, 211, 1], [3, 228], [8, 243, 1], [11.5, 238, 1], [16, 238, 1], [9, 224], [3, 212, 1]],
    ];
    const STITCH = [[[-37, 177], [-52, 188], [-55.5, 198], [-43, 203.5], [-22, 205.5]], [[57, 183], [75.5, 196], [77.5, 207], [57, 215.5], [24, 215.5]]];

    // Hair in the wind: the drawing of a lock bent by a gust. Points move with their distance
    // down the lock (y0 the root, L its length): the tip leads, the wave travels down it.
    // (h.lift: an updraft from below, in units at the tips: the ends rise and spread from the
    // face's middle, on h.phase's wave; none unless asked for. h.cap: below that much of L down
    // the lock the drawing moves as one, for a mass whose ends are out of the frame)
    const sway = (spec, y0, L, h) => {
        if (!h || (!h.amt && !h.lift)) return spec;
        const amt = h.amt ?? 0, lift = h.lift ?? 0;
        return spec.map((p) => {
            const d = Math.min(h.cap ?? Infinity, Math.max(0, (p[1] - y0) / L)), k = Math.pow(d, 1.5), up = lift * k, side = Math.max(-1, Math.min(1, (p[0] + 17) / 100));
            return [p[0] + amt * k * (0.75 + 0.25 * Math.sin((h.phase ?? 0) - d * 2.4)) + up * side * 0.45, p[1] - Math.abs(amt) * 0.22 * k * d - up * (0.75 + 0.25 * Math.sin((h.phase ?? 0) - d * 2.4)), p[2]];
        });
    };
    // The long hair in a gust (the wind comes from screen-left): the same contour with its lee
    // side broken into three pointed locks that stream out and lift at the tip, and its
    // windward side pressed in behind the shoulder. Both drawings have the same points, so a
    // gust is a mix of the two (BACK_REST is BACK_HAIR with the locks' points lying on its edge).
    const BACK_TOP = [[-14, -152], [20, -151], [56, -142], [90, -118], [112, -80]], BACK_FAR = [[-110, 10], [-112, -24], [-108, -66], [-90, -112], [-54, -142]];
    const BACK_REST = [...BACK_TOP,
        [122, -34], [125, 10], [124, 34], [123, 56, 1], [122.5, 64], [122, 72, 1], [120, 104], [120, 150, 1], [120, 158], [120.5, 168, 1], [123, 210], [127, 256, 1], [128, 266], [129, 284, 1], [132.5, 345], [134, 430, 1],
        [-118, 430, 1], [-116, 320], [-110, 220], [-104, 150], [-104, 100], [-107, 50], ...BACK_FAR];
    const BACK_GUST = [...BACK_TOP,
        [124, -34], [131, 8], [156, 36], [194, 50, 1], [162, 72], [134, 74, 1], [172, 116], [240, 146, 1], [190, 170], [146, 174, 1], [192, 226], [264, 246, 1], [214, 276], [166, 290, 1], [200, 352], [240, 430, 1],
        [-58, 430, 1], [-64, 320], [-76, 220], [-88, 150], [-98, 100], [-106, 50], ...BACK_FAR];
    const TIPS = [8, 12, 16]; // the locks' tips in those specs (their two edges are the points either side)
    // The long hair in an updraft (st.hair.lift: the beam in verse 2). The mass goes on down out of
    // the frame behind her arms and rises only above her shoulders (sway's cap: below that it moves
    // as one), and four locks a side come out from behind it and her arms and curl out and up, the
    // higher the further, each on its own beat of the wave: their ends are points, never a cut.
    // LIFT_LOCKS: the root [x, y] behind the mass's edge at rest, the width there, the length, the
    // curl at the tip at full lift (rad), the side (+1 screen-right).
    const LIFT_LOCKS = [
        { r: [92, 112], w: 40, L: 250, c: 1.95, s: 1 }, { r: [94, 180], w: 44, L: 270, c: 1.45, s: 1 }, { r: [96, 248], w: 46, L: 280, c: 1.0, s: 1 }, { r: [98, 316], w: 46, L: 280, c: 0.6, s: 1 },
        { r: [-70, 102], w: 40, L: 250, c: 2.05, s: -1 }, { r: [-72, 170], w: 44, L: 270, c: 1.5, s: -1 }, { r: [-74, 238], w: 46, L: 280, c: 1.05, s: -1 }, { r: [-76, 306], w: 46, L: 280, c: 0.62, s: -1 },
    ];
    const LONG = (spec) => spec.map((p) => (p[1] >= 429 ? [p[0], 720, p[2]] : p)), LIFT_CAP = 0.35;
    function liftLocks(g, hs, ph, st) {
        const lam = Math.min(1.15, hs.lift / 100), mass = { lift: hs.lift, phase: ph, cap: LIFT_CAP };
        LIFT_LOCKS.forEach((K, i) => {
            const n = 16, A = [], B = [], M = [];
            let [x, y] = sway([K.r], 10, 260, mass)[0];
            for (let j = 0; j <= n; j++) {
                const u = j / n, a = lam * (K.c * Math.pow(u, 1.4) + 0.24 * u * Math.sin(ph * 0.9 + i * 1.7 - u * 2.6));
                const dx = K.s * Math.sin(a), dy = Math.cos(a), w = (K.w / 2) * (1 - Math.pow(u, 2.4)) * (1 + 0.15 * Math.sin(Math.PI * u));
                M.push([x, y]);
                A.push([x - dy * w, y + dx * w]);
                B.push([x + dy * w, y - dx * w]);
                x += (dx * K.L) / n;
                y += (dy * K.L) / n;
            }
            // (A is the lock's underside once it curls, and its inner side while it hangs)
            const low = K.s > 0 ? A : B, high = K.s > 0 ? B : A;
            const shape = [[...A[0], 1], ...A.slice(1, n), [...A[n], 1], ...B.slice(1, n).reverse(), [...B[0], 1]];
            const shd = low.slice(1).map((p, j) => [p[0] + (M[j + 1][0] - p[0]) * 0.45, p[1] + (M[j + 1][1] - p[1]) * 0.45]);
            const lit = high.slice(7, 12), litIn = lit.map((p, j) => [p[0] + (M[j + 7][0] - p[0]) * 0.16, p[1] + (M[j + 7][1] - p[1]) * 0.16]);
            Cel.piece(g, {
                shape, fill: C.hair, seed: 'll' + i,
                shade: [[[...low.slice(1), ...shd.reverse()], C.hairDark], [[...lit, ...litIn.reverse()], C.hairLight]],
                inside: (gg) => {
                    if (st.top) rim(gg, high, (st.top.w ?? 6) * 0.8, st.top.hair);
                    Cel.line(gg, M.slice(2, 13).map((p, j) => [p[0] + (high[j + 2][0] - p[0]) * 0.2, p[1] + (high[j + 2][1] - p[1]) * 0.2]), { w: Cel.FINE, color: C.strand, seed: 'lls' + i, taper: [0.3, 0.5], tip: 0.15 });
                },
            });
        });
    }
    // A light from straight above (st.top { hair, dress, w }: the beam in verse 2): a rim of it
    // just inside an edge, as wide as the edge faces up (the crown, the shoulders, the tops of the
    // sleeves and of the lifted locks), none where it turns away. A closed edge is clipped to its
    // piece by whoever calls (its underside's rim falls outside).
    function rim(g, spec, w, col, closed = false) {
        if (!col) return;
        const pts = Cel.path(spec, closed), m = pts.length, A = [], B = [];
        for (let i = 0; i < m; i++) {
            const a = pts[closed ? (i + m - 1) % m : Math.max(0, i - 1)], b = pts[closed ? (i + 1) % m : Math.min(m - 1, i + 1)];
            const tx = b[0] - a[0], ty = b[1] - a[1], tl = Math.hypot(tx, ty) || 1, nx = (tx >= 0 ? -ty : ty) / tl, ny = Math.abs(tx) / tl, k = w * Math.pow(ny, 1.6);
            A.push([pts[i][0] + nx * 1.1, pts[i][1] + ny * 1.1]);
            B.push([pts[i][0] + nx * (1.1 + k), pts[i][1] + ny * (1.1 + k)]);
        }
        Cel.trace(g, [...A, ...B.reverse()], true);
        g.fillStyle = col;
        g.fill();
    }
    const TOP_EDGE = [...BACK_FAR, ...BACK_TOP, [122, -34], [125, 10]];
    function back(g, st) {
        const h = st.hair, a = h ? Math.min(1.15, Math.abs(h.amt) / 60) : 0;
        const ph = h?.phase ?? 0, hs = a < 0.03 && !h?.lift ? null : { amt: (h.amt ?? 0) * 0.9, phase: ph, lift: (h.lift ?? 0) * 1.3 };
        // the tufts first: the mass's own paint joins their roots to it
        TUFTS.forEach((t, i) => Cel.piece(g, { shape: sway(t, -140, 30, st.locks?.tuft ?? (hs && { amt: hs.amt * 0.1, phase: ph + i })), fill: C.hair, seed: 'tf' + i, line: { w: Cel.FINE } }));
        let shape = BACK_HAIR;
        if (hs) {
            shape = a < 0.03 ? BACK_HAIR : Cel.mix(BACK_REST, BACK_GUST, a);
            // the tips flutter, each on its own beat; the edges beside a tip follow it by half
            if (a >= 0.03) TIPS.forEach((k, i) => {
                const dx = a * 9 * Math.sin(ph + i * 2.1), dy = a * 13 * Math.sin(ph * 0.8 + i * 1.3 + 1);
                shape[k] = [shape[k][0] + dx, shape[k][1] + dy, 1];
                for (const j of [k - 1, k + 1]) shape[j] = [shape[j][0] + dx * 0.5, shape[j][1] + dy * 0.5];
            });
        }
        // (lifted: the mass carried on down out of the frame, moving as one below her shoulders, and
        // the locks that come away from it drawn first, behind it)
        const lifted = !!(hs && hs.lift), mass = lifted ? { ...hs, cap: LIFT_CAP } : hs;
        const sw = (spec) => sway(lifted ? LONG(spec) : spec, 10, 260, mass);
        if (lifted) {
            liftLocks(g, hs, ph, st);
            shape = sway(LONG(shape), 10, 260, { lift: hs.lift, phase: ph, cap: LIFT_CAP });
        }
        Cel.piece(g, {
            shape, fill: C.hair, seed: 'bh',
            shade: [[sw(BACK_SHADE), C.hairDark], [sw(LIGHTS[3]), C.hairLight]],
            inside: (gg) => BACK_LINES.forEach((l, i) => Cel.line(gg, sw(l), { w: Cel.FINE, color: C.strand, seed: 'bs' + i, taper: [0.3, 0.3], tip: 0.2 })),
        });
        Cel.fill(g, [[19.6, -143, 1], [19.9, -149, 1], [26.6, -149, 1], [25.9, -143, 1]], C.hair); // the tuft's root, without the mass's line across it
        if (!hs || a < 0.03) return;
        // one strand down the middle of each lock, from inside the mass towards its tip
        TIPS.forEach((k, i) => {
            const tip = shape[k], up = shape[k - 1], lo = shape[k + 1], r0 = shape[k - 2], r1 = shape[k + 2];
            const mid = [(up[0] + lo[0]) / 2, (up[1] + lo[1]) / 2 + 3], root = [(r0[0] + r1[0]) / 2 - 26, (r0[1] + r1[1]) / 2 - 8];
            Cel.line(g, [root, [(root[0] + mid[0]) / 2, (root[1] + mid[1]) / 2 + 5], mid, [mid[0] + (tip[0] - mid[0]) * 0.62, mid[1] + (tip[1] - mid[1]) * 0.62]], { w: Cel.FINE, color: C.strand, seed: 'gl' + i, taper: [0.25, 0.6], tip: 0.15 });
        });
    }
    // the body is authored in its own units (neck base at (10, 165)) and set under the head
    function body(g, st) {
        g.save();
        inBody(g);
        // (st.noArms: a side whose arm and sleeve are drawn by whoever raised them)
        if (!st.noArms?.far) {
            Cel.piece(g, { shape: ARM_FAR, fill: C.skin, seed: 'af' });
            Cel.piece(g, { shape: SLEEVE_FAR, fill: C.dress, seed: 'sf', inside: st.top && ((gg) => rim(gg, SLEEVE_FAR, (st.top.w ?? 6) * 0.9, st.top.dress, true)) });
            Cel.line(g, wideF([[-82, 200], [-95, 217], [-100, 238]]), { w: Cel.FINE, seed: 'sf1', taper: [0.15, 0.5] });
            Cel.line(g, wideF([[-93, 268], [-94, 279]]), { w: Cel.FINE, seed: 'sf2' });
            Cel.line(g, wideF([[-82, 272], [-82, 282]]), { w: Cel.FINE, seed: 'sf3' });
            Cel.line(g, wideF([[-103, 262], [-104, 275]]), { w: Cel.FINE, seed: 'sf4', taper: [0.4, 0.1] });
            Cel.line(g, wideF([[-78, 196], [-88, 208]]), { w: Cel.FINE, seed: 'sf5', taper: [0.1, 0.6] });
            Cel.piece(g, { shape: CUFF_FAR, fill: C.collar, seed: 'cf', line: { w: Cel.FINE } });
        } else if (st.over?.far) unBody(g, st.over.far);
        // the dress: flat, one tone of shade under the chest and down the side away from the light
        Cel.piece(g, {
            shape: TORSO, fill: C.dress, seed: 'bd', inside: st.top && ((gg) => rim(gg, TORSO, (st.top.w ?? 6) * 0.9, st.top.dress, true)),
            shade: [
                [[[62, 226], [72, 300], [64, 400], [60, 600], [140, 600], [140, 200]], C.dressShade],
                [[[-78, 312, 1], [-58, 328], [-32, 331], [-12, 322, 1], [-30, 340], [-60, 342]], C.dressShade],
                // the collar's shadow on the dress, and the bow's
                [[[-62, 199], [-44, 208], [-20, 210], [-4, 204], [22, 220], [58, 220], [84, 209], [86, 218], [60, 229.5], [20, 229.5], [-3, 214], [-20, 219.5], [-46, 217.5], [-64, 208]], C.dressShade],
                [[[-22, 219], [-14, 246], [-5, 250], [10, 247], [19, 240], [14, 226], [-4, 214]], C.dressShade],
            ],
        });
        // the placket's other edge, folds where the cloth pulls, the seam under the bust
        Cel.line(g, [[1, 230], [-1, 300], [1, 380], [4, 470], [4, 600]], { w: Cel.FINE, seed: 'pl2', taper: [0.2, 0] });
        // pin tucks either side of the placket, in the shade's colour
        Cel.line(g, [[-27, 222], [-30, 300], [-28, 380], [-25, 470], [-25, 600]], { w: Cel.FINE, color: C.dressShade, seed: 'pt0', taper: [0.2, 0] });
        Cel.line(g, [[18, 232], [17, 300], [19, 380], [22, 470], [22, 600]], { w: Cel.FINE, color: C.dressShade, seed: 'pt1', taper: [0.2, 0] });
        Cel.line(g, [[88, 326], [81, 356], [83, 390]], { w: Cel.FINE, seed: 'f5', taper: [0.3, 0.5] });
        Cel.line(g, [[-68, 346], [-63, 372], [-64, 396]], { w: Cel.FINE, seed: 'f6', taper: [0.3, 0.5] });
        Cel.line(g, [[-74, 268], [-68, 279], [-65.5, 291]], { w: Cel.FINE, seed: 'f1', taper: [0.1, 0.5] });
        Cel.line(g, [[100, 262], [88, 282], [84, 304]], { w: Cel.FINE, seed: 'f2', taper: [0.1, 0.5] });
        Cel.line(g, [[-10, 232], [-13, 300], [-11, 380], [-8, 470], [-8, 600]], { w: Cel.FINE, seed: 'pl', taper: [0.2, 0] });
        for (const [bx, by] of [[-4, 262], [-5.5, 306], [-5, 350]]) {
            Cel.piece(g, { shape: Cel.ellipse(bx, by, 3.8, 4.2, 0, 8), fill: C.collar, seed: 'bt' + by, line: { w: Cel.FINE }, shade: [[Cel.ellipse(bx + 1.6, by + 1.8, 3.2, 3.4, 0, 8), C.collarShade]] });
            Cel.fill(g, Cel.ellipse(bx - 1, by, 0.6, 0.6, 0, 6), Cel.INK);
            Cel.fill(g, Cel.ellipse(bx + 1, by, 0.6, 0.6, 0, 6), Cel.INK);
        }
        if (!st.noArms?.near) {
            Cel.piece(g, { shape: st.hold ? ARM_NEAR_HOLD : ARM_NEAR, fill: C.skin, seed: 'an' });
            Cel.piece(g, { shape: SLEEVE_NEAR, fill: C.dress, shade: [[wideN([[112, 212], [125, 250], [119, 280], [99, 301], [142, 298], [148, 240], [130, 204]]), C.dressShade]], seed: 'sn', inside: st.top && ((gg) => rim(gg, SLEEVE_NEAR, (st.top.w ?? 6) * 0.9, st.top.dress, true)) });
            Cel.line(g, wideN([[102, 204], [120, 222], [127, 246]]), { w: Cel.FINE, seed: 'sn1', taper: [0.15, 0.5] });
            Cel.line(g, wideN([[128, 277], [130, 289]]), { w: Cel.FINE, seed: 'sn2' });
            Cel.line(g, wideN([[114, 283], [115, 294]]), { w: Cel.FINE, seed: 'sn3' });
            Cel.line(g, wideN([[138, 268], [139, 284]]), { w: Cel.FINE, seed: 'sn4', taper: [0.4, 0.1] });
            Cel.line(g, wideN([[104, 286], [104.5, 296]]), { w: Cel.FINE, seed: 'sn5', taper: [0.4, 0.1] });
            Cel.line(g, wideN([[90, 194], [101, 206]]), { w: Cel.FINE, seed: 'sn6', taper: [0.1, 0.6] });
            Cel.line(g, wideN([[112, 200], [124, 214], [133, 232]]), { w: Cel.FINE, seed: 'sn7', taper: [0.1, 0.6] });
            Cel.piece(g, { shape: CUFF_NEAR, fill: C.collar, seed: 'cn', line: { w: Cel.FINE } });
        } else if (st.over?.near) unBody(g, st.over.near);
        g.restore();
        Cel.piece(g, { shape: NECK, fill: C.skin, seed: 'nk' });
        g.save();
        inBody(g);
        Cel.piece(g, { shape: COLLAR_L, fill: C.collar, seed: 'cl' });
        Cel.piece(g, { shape: COLLAR_R, fill: C.collar, shade: [[[[10, 204], [36, 212], [80, 208], [84, 224], [18, 224]], C.collarShade]], seed: 'cr' });
        STITCH.forEach((l, i) => Cel.line(g, l, { w: Cel.FINE * 0.8, color: C.collarShade, seed: 'st' + i, taper: [0.1, 0.1] }));
        // (the bow's tails go with the gust, unless st.bowStill: a wind that moves her hair alone)
        const hb = !st.bowStill && st.hair && { amt: st.hair.amt * 0.16, phase: (st.hair.phase ?? 0) + 1 };
        BOW.forEach((b, i) => Cel.piece(g, { shape: i > 1 ? sway(b, 210, 34, hb) : b, fill: i > 1 ? C.ribbonShade : C.ribbon, seed: 'bw' + i, line: { w: Cel.FINE } }));
        Cel.line(g, [[-8, 207], [-16, 205], [-22, 207]], { w: Cel.FINE * 0.8, color: C.ribbonShade, seed: 'bf0', taper: [0.1, 0.6] });
        Cel.line(g, [[0, 208], [8, 206.5], [15, 209]], { w: Cel.FINE * 0.8, color: C.ribbonShade, seed: 'bf1', taper: [0.1, 0.6] });
        Cel.piece(g, { shape: Cel.ellipse(-4, 208, 4.5, 5, 0, 8), fill: C.ribbon, seed: 'kn', line: { w: Cel.FINE } });
        g.restore();
        // the tendon's line on the neck, and the lock that falls forward over the near shoulder
        Cel.line(g, [[31, 64], [29, 74], [26, 82]], { w: Cel.FINE, seed: 'nk1', taper: [0.3, 0.5] });
        const hl = st.locks?.near ?? (st.hair && { amt: (st.hair.amt ?? 0) * 0.5, phase: (st.hair.phase ?? 0) + 0.6, lift: (st.hair.lift ?? 0) * 0.9 });
        Cel.piece(g, { shape: sway(LOCK_NEAR, 40, 200, hl), fill: C.hair, seed: 'ln', shade: [[sway(LOCK_NEAR_SHADE, 40, 200, hl), C.hairDark]] });
        LOCK_NEAR_LINES.forEach((l, i) => Cel.line(g, sway(l, 40, 200, hl), { w: Cel.FINE, color: C.strand, seed: 'ln' + i, taper: [0.3, 0.5], tip: 0.15 }));
        if (st.hold === 'box') {
            g.save();
            inBody(g);
            holdBox(g, st);
            g.restore();
        }
    }
    // --- the box of strawberry biscuits she was reading, in her left hand -----------------------
    // Body units. She holds the box by its lower right corner to read its back, so we see its
    // front, the backs of two fingers across it and the other two folded under its bottom edge.
    // The grip is Hands.EDGE_HOLD (a left hand seen from in front, traced on a study of hands
    // holding a book; the thumb is behind the box): see its notes for what shows and for the
    // handedness.
    // Her hand is 3 W long, the face from chin to hairline: 140 of these units. Its forearm
    // leaves to the lower right, to an elbow just under the upper arm's end (ARM_NEAR_HOLD).
    // The box is where the reference has the book: its lower right corner in the hand
    // (Hands.EDGE_HOLD.corner), so the index and the middle finger lie on its front and the
    // last two fingers fold under its bottom edge. Its place is worked out from the hand's.
    // (high enough for the box to cover the ends of the bow's tails and clear the button below)
    const HOLD = { to: [72, 396], k: 140 / 128, turn: 0 };
    const BOX_SIZE = { rot: -0.07, w: 95, h: 100, deep: 7 };
    function boxAt() {
        const [c] = Hands.carry(Hands.EDGE_HOLD, HOLD)([Hands.EDGE_HOLD.corner]);
        const cr = Math.cos(BOX_SIZE.rot), sr = Math.sin(BOX_SIZE.rot), w = BOX_SIZE.w / 2, h = BOX_SIZE.h / 2;
        return { ...BOX_SIZE, x: c[0] - (w * cr - h * sr), y: c[1] - (w * sr + h * cr) };
    }
    function holdBox(g, st) {
        const BOX = boxAt();
        // the box: its front to us, its top and its right side showing its thickness
        g.save();
        g.translate(BOX.x, BOX.y);
        g.rotate(BOX.rot);
        const w = BOX.w / 2, h = BOX.h / 2, d = BOX.deep;
        Cel.piece(g, { shape: [[-w + 2.5, -h - 6, 1], [w + d, -h - 6, 1], [w, -h, 1], [-w, -h, 1]], fill: C.boxShade, seed: 'bxt', line: { w: Cel.FINE } });
        Cel.piece(g, {
            shape: [[w, -h, 1], [w + d, -h - 6, 1], [w + d, h - 5, 1], [w, h, 1]], fill: C.boxShade, seed: 'bxs', line: { w: Cel.FINE },
            shade: [[[[w, -h], [w + d, -h - 6], [w + d, -h + 20], [w, -h + 27]], C.boxInk], [[[w, h - 9], [w + d, h - 13], [w + d, h - 5], [w, h]], C.boxInk]],
        });
        Cel.piece(g, {
            shape: [[-w, -h, 1], [w, -h, 1], [w, h, 1], [-w, h, 1]], fill: C.box, seed: 'bx',
            shade: [[[[-w, -h], [w, -h], [w, -h + 27], [-w, -h + 27]], C.boxBand], [[[-w, h - 9], [w, h - 9], [w, h], [-w, h]], C.boxBand]],
            inside: (gg) => {
                // the name in the band, a strawberry, a splash of milk and a small line of print
                if (typeof CelPaint !== 'undefined') {
                    CelPaint.letter(gg, 'イチゴ', { o: [-w + 7, -h + 4.5], u: [18, 0], v: [0, 18] }, { col: '#fff6e6', w: 2.3, seed: 'ichigo', gap: 0.1 });
                }
                Cel.fill(gg, [[-44, 10], [-34, -1], [-22, 2], [-12, -7], [0, 1], [6, 12], [-2, 23], [-18, 26], [-36, 23]], '#fffaf0');
                Cel.piece(gg, { shape: [[-34, -6, 1], [-24, -10], [-14, -6, 1], [-12, 6], [-17, 17], [-24, 22], [-31, 17], [-36, 6]], fill: C.berry, seed: 'by', line: { w: Cel.FINE }, shade: [[[[-17, -6], [-12, 6], [-17, 17], [-24, 22], [-21, 12], [-19, 2]], C.berryShade]] });
                for (const [sx, sy] of [[-29, 0], [-23, 3], [-27, 9], [-21, 12], [-31, 7], [-25, 16]]) Cel.fill(gg, Cel.ellipse(sx, sy, 0.9, 1.3, 0.2, 6), '#ffe9a8');
                Cel.piece(gg, { shape: [[-24, -9, 1], [-32, -12], [-29, -6, 1], [-24, -7.5, 1], [-19, -6, 1], [-16, -12], [-24, -9, 1]], fill: C.leaf, seed: 'lf', line: { w: Cel.FINE * 0.8 } });
                Cel.line(gg, [[-24, -9], [-23, -14]], { w: Cel.FINE, color: C.leaf, seed: 'stk' });
                if (typeof CelPaint !== 'undefined') CelPaint.letter(gg, 'ビスケット', { o: [-w + 7, h - 21], u: [9.5, 0], v: [0, 10] }, { col: C.boxInk, w: 1.2, seed: 'bisuketto', gap: 0.08 });
            },
        });
        g.restore();
        // the hand over it: the fingers lie on the front, the thumb is behind; their shadow
        // falls on the box only
        const cr = Math.cos(BOX.rot), sr = Math.sin(BOX.rot);
        const on = [[-w, -h], [w, -h], [w + d, -h - 6], [w + d, h - 5], [w, h], [-w, h]].map(([x, y]) => [BOX.x + x * cr - y * sr, BOX.y + x * sr + y * cr, 1]);
        Hands.draw(g, Hands.EDGE_HOLD, HOLD, { fill: C.skin, nail: C.nail, seed: 'hb', shadow: { dx: 1.8, dy: 3.6, color: '#7a3550', alpha: 0.24, on } });
    }
    function face(g, st) {
        Cel.piece(g, { shape: EAR, fill: C.skin, seed: 'er' });
        Cel.line(g, [[73, 3], [80, 10], [80, 24], [73, 33]], { w: Cel.FINE, seed: 'er1', taper: [0.25, 0.3] });
        Cel.line(g, [[75, 13], [77, 20], [74.5, 27]], { w: Cel.FINE, seed: 'er2', taper: [0.4, 0.4] });
        Cel.piece(g, { shape: FACE, fill: C.skin, seed: 'fc' });
        // the brows: thin, high above the eyes, on the skin (the fringe's strands hang over them)
        const bw = Math.max(Cel.local(g, Cel.FINE), 1.9);
        for (const E of [EYE_FAR, EYE_NEAR]) Cel.line(g, st.brow ? Cel.move(E.brow, st.brow[0], st.brow[1]) : E.brow, { wLocal: bw, profile: (u) => 0.55 + 0.6 * Math.sin(Math.PI * Math.min(1, 0.1 + u)), color: C.strand, seed: 'bw', taper: [0.15, 0.4], tip: 0.3 });
        // the nose is a tick, the mouth a short line: the genre keeps them tiny and low
        Cel.line(g, [[-27, 32.5], [-31, 39.5, 1], [-27, 40.8]], { w: Cel.FINE, seed: 'ns', taper: [0.4, 0.2] });
        const m = st.mouth ?? 'soft';
        if (m === 'open') Cel.piece(g, { shape: [[-23, 53, 1], [-17, 51.5], [-11, 53, 1], [-13, 58.5], [-17, 60], [-21, 58.5]], fill: C.mouth, seed: 'mo', line: { w: Cel.FINE } });
        else Cel.line(g, [[-24, 54], [-17, 55.8], [-10, 53.6]], { w: Cel.FINE, seed: 'mo', taper: [0.25, 0.25] });
        Cel.line(g, [[-19.5, 61.4], [-16.6, 62.2], [-13.6, 61.2]], { w: Cel.FINE * 0.8, color: C.mouth, seed: 'lp', taper: [0.4, 0.4] }); // the lower lip
        if (st.blush ?? 1) {
            // (wide enough to survive the finish's soft chroma at a medium shot)
            const bw2 = Math.max(Cel.local(g, Cel.FINE * 1.15), 0.95);
            Cel.blush(g, 37, 41, { color: C.blush, n: 3, len: 7, gap: 5, wLocal: bw2 });
            Cel.blush(g, -58, 38, { color: C.blush, n: 2, len: 6.5, gap: 4.5, wLocal: bw2 });
        }
        const es = { noBrow: true, open: st.open ?? 1, look: st.look ?? [0, 0], wide: st.wide, lightT: st.lightT, rings: st.rings, ringT: st.ringT, detail: st.detail };
        Cel.eye(g, EYE_FAR, { ...es, look: [es.look[0] * 0.7, es.look[1]] });
        Cel.eye(g, EYE_NEAR, es);
    }
    function front(g, st) {
        const hf = st.hair && { ...st.hair, amt: (st.hair.amt ?? 0) * 0.2, lift: (st.hair.lift ?? 0) * 0.45 };
        const edge = sway(FRINGE_EDGE, -62, 60, hf);
        // the cap of hair over the forehead: its outer side lies on the mass behind, so only the
        // fringe's edge is inked
        Cel.piece(g, { shape: sway(LOCK_FAR, -46, 130, st.locks?.far ?? (st.hair && { ...st.hair, amt: st.hair.amt * 0.16 })), fill: C.hair, seed: 'lf' });
        Cel.piece(g, { shape: sway(WISP, -40, 76, st.locks?.wisp ?? (hf && { ...hf, amt: hf.amt * 3 })), fill: C.hair, seed: 'wp' });
        Cel.fill(g, [...CAP_TOP.map((p) => [p[0], p[1], 1]), ...edge.map((p) => [p[0], p[1], p[2]])], C.hair);
        const swf = (spec) => sway(spec, -62, 60, hf);
        STRAND_SHADE.forEach((sh) => Cel.fill(g, swf(sh), C.hairDark));
        LIGHTS.slice(0, 3).forEach((l) => Cel.fill(g, l, C.hairLight));
        LIGHTS2.forEach((l) => Cel.fill(g, l, C.hairLight));
        if (st.top) rim(g, TOP_EDGE, st.top.w ?? 6, st.top.hair);
        Cel.line(g, edge, { seed: 'fr' });
        STRANDS.forEach((s, i) => Cel.line(g, s, { w: Cel.FINE, color: C.strand, seed: 'fs' + i, taper: [0.05, 0.7], tip: 0.15 }));
        FLOW.forEach((s, i) => Cel.line(g, swf(s), { w: Cel.FINE, color: C.strand, seed: 'fl' + i, taper: [0.35, 0.5], tip: 0.12 }));
        if (st.detail) {
            DETAIL_LINES.forEach((s, i) => Cel.line(g, swf(s), { w: Cel.FINE, color: C.strand, seed: 'dl' + i, taper: [0.35, 0.5], tip: 0.12 }));
            DETAIL_LIGHTS.forEach((s, i) => Cel.line(g, swf(s), { w: Cel.LINE * 1.5, color: C.hairLight, seed: 'dg' + i, taper: [0.4, 0.5], tip: 0.1 }));
        }
        Cel.piece(g, { shape: CLIP, fill: C.clip, shade: [[[[60, -31], [72, -29.5], [91, -33], [91, -22], [60, -22]], C.clipShade]], seed: 'cp', line: { w: Cel.FINE } });
    }
    /**
     * The close-up in three quarters, facing left, down to the waist. (x, y) is where the eye
     * line meets the near eye's inner corner (the middle of the face is 17 units to its left),
     * s the scale. st: open (lids 0..1), look [dx, dy], wide, lightT, rings, ringT,
     * mouth ('soft' | 'open'), blush, brow [dx, dy], hair { amt, phase } (a gust: amt in units
     * at the locks' tips, + is screen-right), bowStill (the bow's tails stay still while the
     * hair moves: time stopped), detail (an extreme close-up: the iris's fibres
     * and the lashes one by one), hold ('box': her left hand holds the box of biscuits in front
     * of her chest; needs Hands).
     * For a shot that moves her (cast/akanefig.js's solo close-ups; none of these changes the
     * drawing unless given): locks { near, far, wisp, tuft } (one lock's own gust, { amt, phase,
     * lift }, in place of the one st.hair gives it), noArms { near, far } (that side's hanging arm,
     * sleeve and cuff left out: drawn by whoever raised them), over { back(g), body(g), near(g),
     * far(g) } (drawn just after the hair's mass, just after the body, and in place of that side's
     * arm when noArms leaves it out: the far one before the dress, the near one before the neck and
     * the lock over the near shoulder; all in the drawing's units), top { hair,
     * dress, w } (a light from straight above: a rim of those paints w units wide along the crown,
     * the shoulders and the sleeves' tops). With hair.lift (an updraft) the long hair goes on down
     * out of the frame and three locks a side curl out and up from behind it (LIFT_LOCKS).
     */
    function close(g, x, y, s, st = {}) {
        g.save();
        g.translate(x, y);
        g.scale(s, s);
        back(g, st);
        if (st.over?.back) st.over.back(g);
        body(g, st);
        if (st.over?.body) st.over.body(g);
        face(g, st);
        front(g, st);
        g.restore();
    }
    return { C, close, EYE_NEAR, EYE_FAR };
})();
