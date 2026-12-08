// i-ran · verse 3 (bars 134–149): the two of them in the beam at first light, then in the air.
// Adds to RikuFig and AkaneFig (cast/rikufig.js, cast/akanefig.js: load this after both; needs
// Cel, CelPaint, Song, Mob, Hand3, Town, SkyEv). Staged in brief.md («Verse 3, staged»).
//
//   RikuFig.closeTwo(g, env, t, { hand, light })                 bars 134–138, Town 'twoDawn'
//   AkaneFig.closeTwo(g, env, t, { lean, eyes, fade, light, hand, fadeAt })
//       The close two-shot, side-on: he on the left facing her, she on the right facing him, both
//       in profile. His right palm comes to her left cheek (hand 0→1, on 'face'): the back of his
//       hand to us, the heel at her jaw by her chin, the fingers along the cheek towards her ear and
//       in under her hair behind it, the thumb on her cheekbone. She leans into it (lean), closes
//       her eyes (eyes 1→0) and smiles. From 'vanishing' (fade 0→1) she pales and goes clear from
//       her edges inwards (the long hair's ends and the skirt first, the arm, the body, the hair
//       round the face, her face last), the dawn showing through her, and motes of her rise from
//       where she goes clear (SkyEv.motes, drawn here); at 1 only her face under his hand is left,
//       eyes shut, smiling. Her figure is her turn's profile drawing (cast/akanefig.js K3, carried
//       here and drawn on to the waist) on a card in her head's plane, seen through the camera;
//       his is RikuFig's whole figure, his right arm a cast/hand3.js arm. His forearm and hand go
//       over her: AkaneFig.closeTwo draws them again (the same figure, clipped to them) after her,
//       his fingertips on the hair behind her ear. o.hand: as RikuFig's (by default the block's clock,
//       handAt(t)); o.fadeAt(t): the fade at any second, for the motes' births (default fadeAt).
//   RikuFig.handLight(g, env, t, { close, light })               bar 138, Town 'handDawn'
//       His hand where her cheek was, the last of her as motes between his fingers; close 0→1:
//       the fingers close on the light into a loose fist, the light leaking out between them and
//       rising.
//   RikuFig.feetLift(g, c, t, { at, light })                     bars 142–143, Town 'feetDawn'
//       His trainers leave the ground at `at`: the dust off the mound and motes rising with them.
//   AkaneFig.handDown(g, env, t, { k, light }), RikuFig.handUp(g, env, t, { k, clasp })
//       bars 143–145, inside the column looking up it past his raised hand (a camera of their own,
//       on the frame: drawn over the block's inBeam). k 0→1: her hand comes down out of the light
//       (0…0.72) and takes his (clasp: palm to palm, her fingers over the back of his hand, his
//       round the edge of hers). Draw RikuFig.handUp first: AkaneFig.handDown draws the clasp over it.
//   RikuFig.float(g, c, t, { rise, turn, hand, light }), AkaneFig.float(g, c, t, { … })
//       bars 145–147, Town 'fall' (c: the camera Town.back returned, risen with them): hand in hand
//       (his right in her left, at one point between them), facing each other, turning slowly
//       (turn rad) as they rise (rise m). She starts with her back three-quarters to us.
//   RikuFig.airTwo(g, env, t, { look, light }), AkaneFig.airTwo(g, env, t, { look, grin, step })
//       bars 147–149, in the air (a camera of their own, over the block's inBeam): the close
//       two-shot again, side-on; they look at each other, she grins (grin) and starts to run on the
//       air (step 0→1: she leans and pushes off). Returns { foot: [x, y, px a metre] }: her pushing
//       foot on the frame (under it: the frame cuts her at the thighs).
//   PairSky (global): the shots' numbers for a dev scene (cameras, marks, handAt, fadeAt).
const PairSky = (() => {
    const P = CelPaint, TAU = Math.PI * 2, DEG = Math.PI / 180;
    const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u;
    const smooth = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
    const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => Math.hypot(a[0], a[1], a[2]), unit = (a) => mul(a, 1 / (len(a) || 1));
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const lerp3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
    const h01 = (i, n) => { const s = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453; return s - Math.floor(s); };
    const twos = (t, at = 0) => at + Math.floor((t - at) * 12 + 1e-6) / 12;

    // ------------------------------------------------------------------ the clocks (segments/verse3.js's)
    const B = (n) => Song.B(n), beat = () => (Song.B(137) - Song.B(133)) / 16;
    /** The block's clocks, for a figure called without them. */
    const handAt = (t) => smooth(Song.word('face') - beat(), Song.word('face'), twos(t, B(134)));
    const fadeAt = (t) => smooth(Song.word('vanishing'), B(138) - beat(), twos(t, Song.word('vanishing')));

    // ------------------------------------------------------------------ cameras
    // A set's camera as a figure's projection (x, y, z) → [X, Y, s], the figure's rig standing at
    // y 0 on a floor y0 high; and the same camera with its eye lowered by y0 (for Hand3 and the
    // figures' faces, which are built on the rig).
    const camOf = (c, y0 = 0) => { const f = (x, y, z) => { const p = c.pt([x, y + y0, z]); return [p[0], p[1], c.scaleAt([x, y + y0, z])]; }; f.eye = c.eye; f.fwd = c.fwd; f.y0 = y0; return f; };
    const rigCam = (c, y0 = 0) => ({ eye: [c.eye[0], c.eye[1] - y0, c.eye[2]], right: c.right, up: c.up, fwd: c.fwd, F: c.F, cx: c.cx, cy: c.cy, pt: (p) => c.pt([p[0], p[1] + y0, p[2]]), scaleAt: (p) => c.scaleAt([p[0], p[1] + y0, p[2]]) });
    // a camera of a shot's own (no set): CelPaint's, free to look up or down
    const ownCam = (eye, target, f, cx = 720, cy = 540) => P.camera({ eye, target, f, cx, cy, level: false });

    // ------------------------------------------------------------------ marks (the town's, at first light)
    const marks = () => {
        const V = Town.VIEWS, A = V.twoDawn.marks.akane, R = V.twoDawn.marks.riku;
        const y0 = A[2], toR = unit([R[0] - A[0], 0, R[1] - A[1]]);
        // in the close two-shot he has stepped in to half a metre from her (from his mark a step off)
        const GAP = 0.5, RC = [A[0] + toR[0] * GAP, R[2] ?? y0, A[1] + toR[2] * GAP];
        return { A: [A[0], y0, A[1]], R: [R[0], R[2] ?? y0, R[1]], RC, y0, toR, GAP };
    };
    // a heading (rad, 0 facing +z) from a direction, and back; the right hand side of one
    const psiOf = (d) => Math.atan2(d[0], d[2]);
    const dirOf = (psi) => [Math.sin(psi), 0, Math.cos(psi)];
    const rightOf = (d) => [d[2], 0, -d[0]];

    // ------------------------------------------------------------------ light
    // A figure's light where it stands: the town's at first light with the beam's over it (the
    // block's lightAt at the figure's own place)
    const lightAt = (v, x, z, y, t, ev) => {
        const base = Town.under ? (col, k) => Town.under(v, col, x, z, y, t, k, { dawn: 1 }) : (col) => P.C(col);
        const bl = SkyEv.beamLight && ev ? SkyEv.beamLight(Town.cam(v), ev, [x, y, z]) : null;
        return bl ? (col, k) => bl(col, k, base(col, k)) : base;
    };
    // inside the column (the shots in the air): warm white from above and round, a little of it
    // from every side (k: how much a part faces the light)
    const PALE = [255, 246, 228];
    const inLight = (col, k = 0) => { const c = P.C(col); return P.mix(c, PALE, 0.12 + 0.1 * clamp(k, 0, 1)).map((v, i) => Math.min(255, v * (0.98 + 0.05 * clamp(k, -1, 1)) + (i === 2 ? -2 : 3))); };
    const css = (c) => P.css(c);

    // ================================================================== Akane's profile card
    // Her turn's profile drawing (cast/akanefig.js TK[3] with EYE_SIDE; keep in step with it), in
    // her close-up's units (about a millimetre; x forward is −, y down; the eye line at y 0), drawn
    // on to the waist and the skirt's top: the long hair's ends (it falls to the small of her
    // back), the bodice to the waist seam, the gathered skirt, the bare forearm.
    const AC = Akane.C;
    const EYE_SIDE = {
        upper: [[-62.5, 4], [-62.5, -11.2], [-60.1, -21.6], [-53.7, -27.2], [-44.9, -25.6], [-36.9, -19.2], [-32.1, -9.6]],
        lower: [[-62.5, 4], [-61.7, 16.8], [-57.7, 26.4], [-52.1, 29.6], [-44.9, 25.6], [-37.7, 11.2], [-32.1, -9.6]],
        shut: [[-62.5, 12], [-61, 19], [-57, 24.5], [-50.5, 26.5], [-44, 24], [-37.5, 16], [-32.1, 5]],
        iris: { x: -54, y: 1, rx: 7.5, ry: 21.5 }, pupil: { rx: 0.5, ry: 0.5 }, shadow: 0,
        lights: [{ x: -2.5, y: -10, rx: 2.4, ry: 6, rot: -0.2 }, { x: 2, y: 10, rx: 1.2, ry: 2.2 }],
        lash: (u) => 0.45 + 0.55 * Math.sin(Math.PI * Math.min(1, 0.15 + u * 0.75)), lashW: 4.4, flickW: 1.5,
        flicks: [[[-36, -20], [-27, -26]], [[-33, -12], [-24, -14]]],
        shutLashes: [[[-36, 14], [-29, 18]]],
        lowerLine: [[-55, 28.5], [-45, 25], [-38, 14]],
    };
    const K3 = {
        hair: [[-60, -120], [-20, -148], [20, -152], [60, -142], [96, -118], [122, -80], [134, -34], [136, 10], [141, 60], [151, 130], [170, 200], [198, 262], [232, 320, 1], [206, 326], [214, 380, 1], [190, 384], [198, 430],
            // (the ends, below the turn's frame: pointed locks to the small of her back)
            [206, 470], [204, 500, 1], [190, 488], [184, 528, 1], [168, 498], [158, 540, 1], [140, 500], [126, 532, 1], [110, 492], [96, 518, 1], [84, 480], [70, 494, 1], [64, 450],
            [60, 430], [48, 340], [36, 250], [28, 170], [22, 110], [21, 62], [27, 40], [30, 18], [29, 0], [25, -12], [12, -26], [-6, -34], [-22, -38], [-44, -40],
            [-62, -19, 1], [-66, -38], [-80, -25, 1], [-82, -46], [-91, -40, 1], [-88, -66], [-80, -96]],
        hairShade: [[[100, -20], [134, -34], [136, 10], [141, 60], [152, 130], [172, 200], [200, 262], [232, 320], [206, 326], [214, 380], [190, 384], [198, 430], [206, 470], [204, 500], [190, 488], [184, 528], [168, 498], [158, 540], [140, 500], [124, 470], [112, 300], [100, 150], [88, 40]]],
        hairLight: [[[-56, -118, 1], [-14, -142], [26, -145, 1], [-12, -134]], [[50, -136, 1], [88, -116], [112, -86, 1], [86, -106]], [[-82, -78, 1], [-74, -100], [-62, -112, 1], [-70, -96]]],
        hairLines: [[[-40, -110], [-62, -72], [-74, -48]], [[0, -128], [-22, -88], [-32, -50]], [[60, -122], [48, -72], [38, -34]], [[100, -92], [98, -30], [104, 40], [116, 140], [136, 250], [166, 340], [186, 470]],
            [[62, -36], [60, 60], [70, 180], [88, 300], [106, 420], [124, 500]], [[34, 120], [44, 240], [62, 380], [80, 470]], [[124, 0], [132, 100], [152, 190], [182, 270]], [[150, 400], [160, 500]]],
        tuft: [[-6, -143, 1], [-7.5, -156], [-15, -166], [-28, -170, 1], [-19.5, -162.5], [-14.5, -153], [-13.5, -143, 1]],
        torso: [[-36, 96], [-60, 104], [-78, 120], [-87, 150], [-86, 190], [-80, 235], [-75, 300], [-76, 360], [-78, 420], [-79, 445, 1], [104, 445, 1], [100, 96, 1]],
        torsoShade: [[[-86, 190], [-80, 235], [-76, 262], [-58, 250], [-60, 214], [-72, 200]], [[22, 120], [40, 200], [50, 300], [62, 445], [40, 445], [30, 300], [22, 200]]],
        // (the gathered skirt from the waist seam, its folds falling from the gathers)
        // (down to its hem a little over the knee, for the shots that show her to the thighs)
        skirt: [[-80, 445, 1], [-94, 510], [-108, 600], [-124, 720], [-140, 850], [-156, 990, 1], [-122, 1000], [-70, 1006], [-14, 996], [40, 1006], [98, 998], [150, 1004], [180, 990, 1], [166, 850], [152, 720], [132, 600], [110, 500], [104, 445, 1]],
        skirtShade: [[[66, 445], [104, 445], [110, 500], [132, 600], [152, 720], [166, 850], [180, 990], [150, 1004], [112, 999], [104, 850], [96, 720], [80, 600], [70, 500]], [[-80, 445], [-94, 510], [-104, 570], [-88, 560], [-78, 500]]],
        skirtLines: [[[-58, 450], [-66, 540], [-80, 660], [-96, 800], [-112, 960]], [[-30, 450], [-34, 560], [-42, 700], [-50, 860], [-58, 980]], [[2, 450], [4, 580], [6, 720], [8, 860], [10, 980]], [[34, 450], [40, 580], [48, 720], [58, 860], [66, 990]], [[66, 450], [78, 580], [92, 720], [108, 860], [122, 985]]],
        seam: [[-79, 445], [-30, 446], [30, 446], [104, 445]],
        collar: [[[-14, 92, 1], [-32, 97], [-52, 104], [-70, 114], [-76, 125], [-58, 129], [-38, 121], [-18, 110, 1]]],
        sleeve: [[-10, 100, 1], [-36, 102], [-60, 114], [-76, 140], [-80, 176], [-75, 204, 1], [-46, 214], [-16, 209, 1], [-8, 180], [-6, 140]],
        sleeveShade: [[[-16, 209], [-8, 180], [-6, 140], [-20, 152], [-30, 190], [-42, 212]]],
        sleeveLines: [[[-14, 108], [-40, 110], [-62, 126]], [[-70, 188], [-71, 200]], [[-56, 198], [-56, 210]], [[-40, 199], [-39, 211]], [[-78, 158], [-78, 174]]],
        cuff: [[-77, 198, 1], [-16, 204, 1], [-15, 216, 1], [-78, 210, 1]],
        // (the bare arm on to the wrist: the elbow at 414, the forearm thinning to it)
        arm: [[-66, 208, 1], [-68, 280], [-67, 350], [-64, 414], [-60, 520], [-56, 650, 1], [-31, 650, 1], [-30, 520], [-28, 414], [-27, 350], [-25, 280], [-18, 212, 1]],
        armShade: [[[-68, 210], [-18, 214], [-18, 226], [-68, 224]], [[-40, 400], [-28, 414], [-30, 520], [-31, 650], [-40, 650], [-42, 520]]],
        lock: [[24, 34, 1], [10, 64], [-14, 90], [-44, 102], [-72, 114], [-92, 134], [-100, 170], [-101, 215], [-95, 260, 1], [-90, 236], [-89, 200], [-88, 168], [-80, 144], [-62, 128], [-36, 116], [-8, 104], [14, 82], [30, 50, 1]],
        lockShade: [[[-101, 200], [-95, 260], [-92, 236], [-92, 200]]],
        lockLines: [[[14, 62], [-20, 98], [-60, 120], [-88, 150], [-94, 200], [-94, 236]]],
        neck: [[-40, 64, 1], [-38, 84], [-42, 102], [-48, 114, 1], [16, 114, 1], [18, 30, 1]],
        neckShade: [[-44, 70], [-28, 68], [-10.5, 62], [8, 49.5], [12.5, 39], [24, 40], [24, 72], [0, 80], [-30, 80]],
        skin: [[-56, -70], [-71, -43.5], [-74, -26.5], [-71.5, -13], [-69, -2.5], [-71.5, 12], [-76.5, 28], [-80.5, 36, 1], [-75, 41.5], [-70.5, 44, 1], [-71, 49.5], [-68.5, 53.5, 1], [-70, 57], [-67, 61], [-66.5, 65.5], [-60.5, 70], [-47.5, 71], [-28, 68], [-10.5, 62], [0.5, 56.5], [8, 49.5], [12.5, 39, 1], [30, 0], [20, -70]],
        brow: [[-72, -33], [-63, -38.5], [-52, -39.5], [-42, -36]],
        mouth: [[-69, 53.8], [-65, 55], [-61.5, 54.4]],
        smile: [[-69.5, 53.4], [-65.5, 55.4], [-61, 53.4], [-57.5, 49.4]],
        blush: [-46, 34, 3],
        ear: [[4, -5, 1], [10.5, -10.5], [20, -8], [26, 2], [26, 18.5], [21.5, 33.5], [16, 43], [11, 41.5], [8, 32.5], [5.5, 16.5, 1]],
        earLines: [[[8, -2], [15, -4.5], [21, 2], [21.5, 16.5], [18, 30.5]], [[8.5, 10], [14, 14.5], [14.5, 26]]],
        wisp: [[-14, -36, 1], [-12, -8], [-9, 16], [-4, 36, 1], [-2, 14], [0, -10], [4, -34, 1]],
        clip: Cel.move([[64, -37], [67, -44], [74, -46], [79, -41], [85, -43], [90, -37], [88, -30], [80, -27], [72, -26], [65, -28], [62, -32]], -58, 0),
        clipShade: Cel.move([[60, -31], [72, -29.5], [91, -33], [91, -22], [60, -22]], -58, 0),
    };
    // the card's pivots: the neck (the head bows about it), the waist (she leans about it)
    const NECK = [0, 82], WAIST = [40, 445];
    const rotAbout = (p, c, a) => { const dx = p[0] - c[0], dy = p[1] - c[1], cs = Math.cos(a), sn = Math.sin(a); return [c[0] + dx * cs - dy * sn, c[1] + dx * sn + dy * cs, ...p.slice(2)]; };
    // the card posed: bow (rad, + the chin up), lean (rad, − forward towards him), the hair's ends
    // stirred by the column's updraft (drift in units, ph its phase, on twos)
    function cardPose(st) {
        const bow = st.bow ?? 0, lean = st.lean ?? 0, drift = st.drift ?? 0, ph = st.ph ?? 0, lift = st.lift ?? 0;
        const head = (p) => { const w = clamp((150 - p[1]) / 90); return w > 0 && bow ? rotAbout(p, NECK, bow * w) : p; };
        const body = (p) => (lean ? rotAbout(p, WAIST, lean * clamp((480 - p[1]) / 120)) : p);
        const hairEnd = (p) => {
            if (!drift && !lift) return p;
            const d = clamp((p[1] - 120) / 380), k = d * d;
            return [p[0] + drift * k * Math.sin(ph - d * 2.2) + lift * 18 * k, p[1] - lift * 26 * k, ...p.slice(2)];
        };
        return { head: (s) => s.map((p) => body(head(p))), hair: (s) => s.map((p) => body(head(hairEnd(p)))), body: (s) => s.map(body), pt: (p) => body(head(p)) };
    }
    /**
     * Her profile card drawn in its units (g already carries the card's transform). st: the pose
     * (cardPose's), eyes (0 shut … 1 open), look, smile (0…1), grin (0…1, the mouth open), lit(hex,
     * k), ink, parts: 'all' | 'hair' (the hair and what goes over it: for over his fingertips).
     */
    function cardDraw(g, st, parts = 'all') {
        const K = K3, Q = st.Q, lit = st.lit, INK = st.ink, LN = { w: Cel.FINE, color: INK };
        const pc = (shape, fill, seed, more = {}) => Cel.piece(g, { shape, fill, seed: 'pk' + seed, line: LN, ...more });
        const ln = (pts, seed, o = {}) => Cel.line(g, pts, { w: Cel.FINE, color: INK, seed: 'pl' + seed, taper: [0.3, 0.4], ...o });
        const H = Q.head, HR = Q.hair, BD = Q.body;
        if (parts === 'sleeve') {
            pc(BD(K.sleeve), lit('dress'), 'sl', { shade: K.sleeveShade.map((s) => [BD(s), lit('dressShade')]) });
            K.sleeveLines.forEach((l, i) => ln(BD(l), 'sl' + i));
            pc(BD(K.cuff), lit('collar'), 'cu');
            return;
        }
        const whole = parts === 'all' || parts === 'noArm';
        if (whole) {
            pc(H(K.neck), lit('skin'), 'nk', { shade: [[H(K.neckShade), lit('skinShade')]] });
            // the skirt under the bodice, its gathers; the bodice, the seam
            pc(BD(K.skirt), lit('dress'), 'sk', { shade: K.skirtShade.map((s) => [BD(s), lit('dressShade')]) });
            K.skirtLines.forEach((l, i) => ln(BD(l), 'skl' + i, { taper: [0.1, 0.5], color: lit('dressShade', -0.2) }));
            pc(BD(K.torso), lit('dress'), 'to', { shade: K.torsoShade.map((s) => [BD(s), lit('dressShade')]) });
            ln(BD(K.seam), 'sm', { taper: [0.05, 0.05] });
            if (parts !== 'noArm') pc(BD(K.arm), lit('skin'), 'ar', { shade: K.armShade.map((s) => [BD(s), lit('skinShade')]) });
            pc(BD(K.sleeve), lit('dress'), 'sl', { shade: K.sleeveShade.map((s) => [BD(s), lit('dressShade')]) });
            K.sleeveLines.forEach((l, i) => ln(BD(l), 'sl' + i));
            pc(BD(K.cuff), lit('collar'), 'cu');
            K.collar.forEach((s, i) => pc(BD(s), lit('collar'), 'co' + i, { shade: [[BD(Cel.move(s, 0, 6)).slice(-4), lit('collarShade')]] }));
            // the face and what is on it
            pc(H(K.skin), lit('skin'), 'fc');
            ln(H(K.lash ?? []).length ? H(K.lash) : [], 'la');
            Cel.line(g, H(K.brow), { wLocal: Math.max(Cel.local(g, Cel.FINE), 1.9), profile: (u) => 0.55 + 0.6 * Math.sin(Math.PI * Math.min(1, 0.1 + u)), color: lit('strand', 0), seed: 'pkbw', taper: [0.15, 0.4], tip: 0.3 });
            const sm = clamp(st.smile ?? 0), gr = clamp(st.grin ?? 0);
            if (gr > 0.05) {
                // the grin: the mouth open, its lower lip dropped, dark inside with the teeth's edge
                const top = H([[-70, 52.6], [-66, 53.8 - 1.5 * gr], [-61, 51.4 - 1.5 * gr], [-58.5, 48.6 - 1.2 * gr]]), low = H([[-60, 52 + 2 * gr], [-64.5, 57 + 5 * gr], [-69, 55.6 + 1.5 * gr]]);
                Cel.piece(g, { shape: [...top, ...low], fill: lit('mouth', -0.6), line: LN, seed: 'pkgr' });
                Cel.within(g, [...top, ...low], () => Cel.fill(g, H([[-69, 52], [-62, 50.4], [-61, 53], [-68, 54.6]]), P.css(st.light([246, 242, 236], 0.3))));
            } else ln(H(K.mouth.map((p, i) => [lerp(p[0], K.smile[i][0], sm), lerp(p[1], K.smile[i][1], sm)]).concat(sm > 0.3 ? [K.smile[3]].map((p) => H([p])[0]) : [])), 'mo', { taper: [0.25, 0.25] });
            const E = { ...EYE_SIDE, col: st.eyeCol };
            const eg = H([[0, 0]])[0], ex = H([[10, 0]])[0], ey = H([[0, 10]])[0];
            g.save();
            g.transform((ex[0] - eg[0]) / 10, (ex[1] - eg[1]) / 10, (ey[0] - eg[0]) / 10, (ey[1] - eg[1]) / 10, eg[0], eg[1]);
            Cel.eye(g, E, { noBrow: true, open: st.open ?? 0.8, look: st.look ?? [-3, -2], lightT: st.t });
            g.restore();
            Cel.blush(g, ...H([K.blush.slice(0, 2)])[0], { color: lit('blush', 0.3), n: K.blush[2], len: 5.5, gap: 4.5, wLocal: Math.max(Cel.local(g, Cel.FINE * 1.15), 0.95) });
            pc(HR(K.lock), lit('hair'), 'lk', { shade: K.lockShade.map((s) => [HR(s), lit('hairDark')]) });
            K.lockLines.forEach((l, i) => ln(HR(l), 'lk' + i, { color: lit('strand', 0), tip: 0.15 }));
        }
        if (whole) pc(H(K.tuft), lit('hair'), 'tf');
        pc(HR(K.hair), lit('hair'), 'hr', {
            shade: [...K.hairShade.map((s) => [HR(s), lit('hairDark')]), ...K.hairLight.map((s) => [H(s), lit('hairLight', 0.5)])],
            inside: (gg) => K.hairLines.forEach((l, i) => Cel.line(gg, HR(l), { w: Cel.FINE, color: lit('strand', 0), seed: 'ph' + i, taper: [0.3, 0.3], tip: 0.2 })),
        });
        pc(H(K.ear), lit('skin'), 'er', { shade: [[H([[8, -4], [16, -7], [22, 2], [22, 20], [17, 34], [12, 30], [10, 14]]), lit('skinShade')]] });
        K.earLines.forEach((l, i) => ln(H(l), 'er' + i, { taper: [0.3, 0.3] }));
        if (whole) pc(H(K.wisp), lit('hair'), 'wp');
        pc(H(K.clip), lit('clip'), 'cp', { shade: [[H(K.clipShade), lit('clipShade')]] });
    }
    // her card's place: its units (u, v) on a plane square to her heading through her head, s metres
    // a unit, the eye line's inner end O; returns world(u, v) and the screen transform through cam
    const UNIT = 0.00097;
    function cardFrame(cam, A, fwdA, toCam, depth = 0.05) {
        const O = add(add([A[0], 1.432, A[2]], mul(fwdA, 0.014)), mul(toCam, depth));
        const world = (u, v) => add(add(O, mul(fwdA, -u * UNIT)), [0, -v * UNIT, 0]);
        const X = (p) => { const r = cam(p[0], p[1], p[2]); return [r[0], r[1]]; };
        const p0 = X(world(0, 0)), pu = X(world(10, 0)), pv = X(world(0, 10));
        const M = [(pu[0] - p0[0]) / 10, (pu[1] - p0[1]) / 10, (pv[0] - p0[0]) / 10, (pv[1] - p0[1]) / 10, p0[0], p0[1]];
        return { O, world, M, s: Math.hypot(M[0], M[1]) };
    }
    // her paints through a light (warm skin kept warm, as her close-ups keep it)
    function paints(L) {
        const lit = (n, k = 0.3) => P.css(L(P.C(AkaneFig.HEX[n] ?? AC[n]), k));
        const eyeCol = Object.fromEntries(Object.entries(AC).map(([k, v]) => [k, typeof v === 'string' && v[0] === '#' ? P.css(L(P.C(v), 0.4)) : v]));
        const ink = P.css(P.mix(P.C(Cel.INK), L(P.C(Cel.INK), 0), 0.5));
        return { lit, eyeCol, ink, light: L };
    }

    // ------------------------------------------------------------------ her going: the fade
    // How long each part of her lasts: 1 at her face (round her eye and cheek, under his hand), less
    // the further out (the long hair's ends and the skirt go first, then the arm, the body, the hair
    // round the head), broken by a little noise so the edge is ragged as a dissolve is.
    const vnoise = (x, y, s) => {
        const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
        const r = (a, b) => h01(a * 57 + b * 131, s);
        return lerp(lerp(r(xi, yi), r(xi + 1, yi), sx), lerp(r(xi, yi + 1), r(xi + 1, yi + 1), sx), sy);
    };
    const FACE_C = [-34, 22];
    const lastFor = (u, v, fc = FACE_C) => {
        const d = Math.hypot(u - fc[0], (v - fc[1]) * 0.86), base = 1 - clamp((d - 62) / 520);
        return base + 0.09 * (vnoise(u / 38, v / 38, 3) - 0.5) + 0.035 * (vnoise(u / 9, v / 9, 7) - 0.5);
    };
    // a canvas to draw her into before she is cleared (one, reused)
    let LAYER = null;
    const layerFor = (g) => { const W = g.canvas.width, H = g.canvas.height; if (!LAYER || LAYER.width !== W || LAYER.height !== H) LAYER = new OffscreenCanvas(W, H); const c = LAYER.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); c.setTransform(g.getTransform()); return c; };
    /**
     * Draws draw(ctx) with her going (f 0…1): the drawing laid on a layer, cleared where her parts'
     * lastFor is under f, paler and thinner as f grows, whitest at the edge that is going.
     * M: the card's screen transform (to read each pixel's place on her); box: [u0, v0, u1, v1].
     */
    function fading(g, f, M, fc, box, draw) {
        if (!(f > 0.001)) { draw(g); return; }
        const L = layerFor(g);
        draw(L);
        const T = g.getTransform(), Wd = g.canvas.width, Hd = g.canvas.height;
        // the box's corners on the device
        const corners = [[box[0], box[1]], [box[2], box[1]], [box[0], box[3]], [box[2], box[3]]].map(([u, v]) => { const x = M[0] * u + M[2] * v + M[4], y = M[1] * u + M[3] * v + M[5]; return [T.a * x + T.c * y + T.e, T.b * x + T.d * y + T.f]; });
        const x0 = Math.max(0, Math.floor(Math.min(...corners.map((q) => q[0])))), x1 = Math.min(Wd, Math.ceil(Math.max(...corners.map((q) => q[0]))));
        const y0 = Math.max(0, Math.floor(Math.min(...corners.map((q) => q[1])))), y1 = Math.min(Hd, Math.ceil(Math.max(...corners.map((q) => q[1]))));
        if (x1 > x0 && y1 > y0) {
            const id = L.getImageData(x0, y0, x1 - x0, y1 - y0), d = id.data, w = x1 - x0;
            // device → logical → card: the inverse of T then of M
            const dT = T.a * T.d - T.b * T.c, dM = M[0] * M[3] - M[1] * M[2];
            const thr = f * 0.9, pale = 0.1 + 0.3 * f, thin = 1 - 0.2 * f;
            for (let j = 0; j < y1 - y0; j++) for (let i = 0; i < w; i++) {
                const k = (j * w + i) * 4, a = d[k + 3];
                if (!a) continue;
                const X = x0 + i + 0.5 - T.e, Y = y0 + j + 0.5 - T.f, lx = (T.d * X - T.c * Y) / dT, ly = (-T.b * X + T.a * Y) / dT;
                const ex = lx - M[4], ey = ly - M[5], u = (M[3] * ex - M[2] * ey) / dM, v = (-M[1] * ex + M[0] * ey) / dM;
                const e = lastFor(u, v, fc) - thr;
                if (e <= 0) { d[k + 3] = 0; continue; }
                const edge = 1 - smooth(0, 0.08, e), p = clamp(pale + 0.55 * edge);
                d[k] = lerp(d[k], PALE[0], p); d[k + 1] = lerp(d[k + 1], PALE[1], p); d[k + 2] = lerp(d[k + 2], PALE[2], p);
                d[k + 3] = a * thin * smooth(0, 0.03, e);
            }
            L.putImageData(id, x0, y0);
        }
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(LAYER, 0, 0); g.restore();
    }
    // where on her a mote is born at fade f: a point of her card near the edge that is going
    // (a lattice over her inside her outline, each point's lastFor; deterministic)
    let SAMPLES = null;
    const inside = (pts, u, v) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const a = pts[i], b = pts[j]; if ((a[1] > v) !== (b[1] > v) && u < ((b[0] - a[0]) * (v - a[1])) / (b[1] - a[1] || 1e-9) + a[0]) c = !c; } return c; };
    function samples() {
        if (SAMPLES) return SAMPLES;
        const shapes = [K3.hair, K3.skin, K3.neck, K3.torso, K3.skirt, K3.arm, K3.sleeve], out = [];
        for (let v = -160; v <= 1010; v += 9) for (let u = -160; u <= 235; u += 9) if (shapes.some((s) => inside(s, u, v))) out.push([u, v, lastFor(u, v)]);
        SAMPLES = out;
        return out;
    }
    const birth = (i, f, band = 0.06) => {
        const S = samples();
        for (let k = 0; k < 8; k++) { const q = S[Math.floor(h01(i, 20 + k) * S.length)]; if (q[2] >= f - 0.02 && q[2] < f + band) return q; }
        return null;
    };

    // ================================================================== the close two-shot (bars 134–138)
    // His hand on her cheek, in her card's units: the heel's middle by her jaw under the mouth's
    // corner, the fingers going back and up along the cheek to under her ear and in under her hair
    // behind it; the palm a centimetre and a half out from the card (her cheek's round)
    // (reference: a couple kissing, Unsplash, seen mirrored: her left hand on his right cheek from
    // its back, side-on; the heel at his jaw, the fingers up the cheek to the ear and the temple,
    // the thumb towards the front of the face; the scratchpad's pairsky/ref/cheek_c2.jpg)
    // (his hand a little under his own size here, 0.9 of Hand3's: her face is drawn small in her
    // head, as the genre draws a girl's, and a hand at full size would be as big as her head)
    const CHEEK = { at: [-11, 60], dir: [0.86, -0.5], out: 0.014, size: 0.9 };
    const CHEEK_POSE = { index: [16, 22, 12, 2], middle: [14, 22, 12, -1], ring: [16, 24, 13, -4], little: [18, 26, 14, -8], thumb: { out: 16, down: 30, nail: [0, 0.6, 0.8], bend: [8, 10] } };
    const NEAR_POSE = { index: [24, 30, 14, 3], middle: [28, 34, 16, 0], ring: [32, 38, 18, -4], little: [36, 40, 18, -8], thumb: { out: 24, down: 20, nail: [0, 0.75, 0.66], bend: [10, 14] } };
    // the shot's camera: Town's 'twoDawn' (proposed: 1.6 m from them, see the report)
    const twoCam = () => Town.cam('twoDawn');
    // her pose at a moment: bow, lean, the card's place
    // the stage of a close two-shot: the camera, her mark, his, the floor (the dawn one by default)
    const dawnStage = () => { const M0 = marks(); return { c: twoCam(), A: [M0.A[0], 0, M0.A[2]], RC: M0.RC, y0: M0.y0, fwdA: M0.toR, view: 'twoDawn' }; };
    function akClose(o, t, G = dawnStage()) {
        const c = G.c, y0 = G.y0, A = G.A, fwdA = G.fwdA, toCam = (() => { const s = rightOf(fwdA), e = sub(c.eye, [A[0], c.eye[1], A[2]]); return dot(s, e) > 0 ? s : mul(s, -1); })();
        const cam = camOf(c, y0), CF = cardFrame(cam, A, fwdA, toCam);
        const ln = clamp(o.lean ?? 0), tt = twos(t);
        const Q = cardPose({ bow: o.bow ?? 0.07 * ln, lean: o.tilt ?? -0.05 * ln, drift: 5, ph: tt * (TAU / 2.2), lift: o.lift ?? 0.35 });
        return { c, cam, y0, A, fwdA, toCam, CF, Q, ln, G };
    }
    // his right arm at hand k (0 short of her, 1 on her cheek) from his shoulder (rig metres)
    function rikuArm(sh, k, S) {
        const { CF, Q, toCam, fwdA } = S;
        const onCard = (u, v) => CF.world(...Q.pt([u, v]));
        const at = onCard(...CHEEK.at), up = sub(onCard(CHEEK.at[0] + CHEEK.dir[0] * 40, CHEEK.at[1] + CHEEK.dir[1] * 40), at);
        const u1 = unit(up), w1 = toCam, palm = add(at, mul(toCam, CHEEK.out + 0.012));
        const W1 = sub(palm, mul(u1, 0.05 * CHEEK.size));
        // short of her: lower, nearer him, the fingers more upright, the palm turned to her
        const W0 = add(add(W1, [0, -0.09, 0]), mul(fwdA, 0.11)), u0 = unit(add(u1, [0, 0.6, 0])), w0 = unit(add(toCam, mul(fwdA, 0.55)));
        const e = smooth(0, 1, k);
        return Hand3.place({ shoulder: sh, wrist: lerp3(W0, W1, e), u: unit(lerp3(u0, u1, e)), w: unit(lerp3(w0, w1, e)), pose: Hand3.blend(NEAR_POSE, CHEEK_POSE, e), side: 'right', upper: Mob.BUILD.riku.upper, fore: Mob.BUILD.riku.fore, size: CHEEK.size, swivel: [0, -1, 0] });
    }
    // his right shoulder's joint in the world as his figure has it (RikuFig's shoulders 2.2 cm in
    // towards the neck from the crowd kit's)
    const rikuShoulder = (x, z, q) => { const S = RikuFig.shoulders(x, z, q), m = mul(add(S[0], S[1]), 0.5), d = sub(m, S[1]), h = Math.hypot(d[0], d[2]) || 1; return [S[1][0] + (d[0] / h) * 0.022, S[1][1], S[1][2] + (d[2] / h) * 0.022]; };
    // the events the block gives the sky (verse3.js events(t)), for a figure's light called without one
    const evAt = (t) => ({ cloud: { k: 1, glow: 1, to: 0 }, beam: 1, dawn: 1, aurora: 0, t: twos(t), hour: 'dawn', landed: B(133) + beat() * 1.5 });
    // Riku in the close two-shot: where he stands, his pose, his right arm built to her cheek
    function rikuPose(t, o, S, armOf = (sh, k) => rikuArm(sh, k, S)) {
        const RC = S.G.RC, x = RC[0], z = RC[2], psi = psiOf(sub(S.A, [x, 0, z]));
        // (he looks at her eyes: her card's eye in the world)
        const eyeW = S.CF.world(...S.Q.pt([-48, 0]));
        const rc = rigCam(S.c, S.y0), k = o.hand ?? handAt(t), q = Mob.standFig(x, z, { psi, camera: rc, lean: 0.03, look: [eyeW[0], eyeW[1], eyeW[2]], ...(o.stance ?? {}) });
        return { x, z, psi, rc, k, q, arm: armOf(rikuShoulder(x, z, q), k) };
    }
    let RIKU_L = null;   // (his light as the block gave it this frame: AkaneFig draws his hand again with it)
    function rikuClose(g, env, t, o, S, R = rikuPose(t, o, S)) {
        const L = o.light ?? RIKU_L ?? lightAt(S.G.view ?? 'twoDawn', R.x, R.z, S.y0, t, evAt(t));
        const grip = (cups, at) => { const b = R.q.grip ? R.q.grip(cups, at) : [null, null]; return [o.left ? o.left(at.shoulder[0]) : b[0], R.arm]; };
        RikuFig.draw(g, S.cam, R.x, R.z, L, { ...R.q, grip, camera: R.rc, t, face: o.face ?? { shut: 0.32, look: [3, 2] } });
        return { L, arm: R.arm };
    }
    // the screen hull round his forearm and hand (for drawing them again over her)
    function armHull(arm, c, y0) {
        const fr = arm.frame, W = arm.wrist, pts = [];
        const at = (p) => c.pt([p[0], p[1] + y0, p[2]]);
        for (const s of [-1, 1]) {
            pts.push(at(add(add(arm.elbow, mul(fr.v0, s * 0.05)), mul(unit(sub(arm.elbow, W)), -0.02))));
            for (const uu of [0, 0.1, 0.2]) pts.push(at(add(add(W, mul(fr.u, uu)), mul(fr.v, s * 0.075))));
        }
        pts.push(at(add(W, mul(fr.u, 0.23))));
        // (a convex hull of them)
        const P2 = pts.map((p) => [p[0], p[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
        const lo = [], hi = [];
        for (const p of P2) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
        for (const p of P2.slice().reverse()) { while (hi.length > 1 && cr(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop(); hi.push(p); }
        return lo.slice(0, -1).concat(hi.slice(0, -1));
    }
    // the card's box (units) for the fade
    const CARD_BOX = [-170, -180, 250, 1020];

    RikuFig.closeTwo = function (g, env, t, o = {}) {
        const S = akClose({ lean: 0 }, t), r = rikuClose(g, env, t, o, S);
        RIKU_L = { t, L: r.L };
        return r;
    };
    AkaneFig.closeTwo = function (g, env, t, o = {}) {
        const S = akClose(o, t), c = S.c, y0 = S.y0, f = clamp(o.fade ?? 0), eyes = clamp(o.eyes ?? 1);
        const L = o.light ?? lightAt('twoDawn', S.A[0], S.A[2], y0, t, evAt(t)), pnt = paints(L);
        const st = { Q: S.Q, ...pnt, open: 0.8 * eyes, look: [-4, -3], smile: smooth(0.2, 1, 1 - eyes), t };
        const fc = S.Q.pt(FACE_C);
        // her whole card, going
        const drawHer = (gg) => { gg.save(); gg.transform(...S.CF.M); cardDraw(gg, st); gg.restore(); };
        fading(g, f, S.CF.M, fc, CARD_BOX, drawHer);
        // his forearm and hand over her (his figure again, clipped to them)
        const k = o.hand ?? handAt(t);
        if (k > 0) {
            const R = rikuPose(t, { hand: k }, S), hull = armHull(R.arm, c, y0), RL = RIKU_L && RIKU_L.t === t ? RIKU_L.L : undefined;
            g.save();
            g.beginPath(); hull.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.clip();
            rikuClose(g, env, t, { hand: k, light: RL }, S, R);
            g.restore();
        }
        // the motes of her, from where she is going
        if (f > 0 || (o.fadeAt && t > Song.word('vanishing'))) {
            const FA = o.fadeAt ?? fadeAt, CF = S.CF, toCam = S.toCam;
            const from = (i, tb) => {
                const ff = FA(tb); if (!(ff > 0.01)) return null;
                const q = birth(i, ff); if (!q) return null;
                const p = CF.world(...S.Q.pt([q[0], q[1]]));
                return [p[0] + toCam[0] * 0.02, p[1] + y0, p[2] + toCam[2] * 0.02];
            };
            SkyEv.motes(g, c, t, { from, t0: Song.word('vanishing'), rate: 34, life: 2.4, axis: [S.A[0], S.A[2]], top: y0 + 4, size: 0.011, r: 0.5 });
        }
        return { fade: f };
    };

    // ================================================================== hands that hold each other
    // Two or more Hand3 arms drawn so that each shows where it is the nearer: each is drawn on a
    // layer of its own, and every pixel where they overlap is taken from the one nearer the camera
    // there (the depths from the arms' own pieces, capsules along their bones, a sample every 2
    // px, grown by a line's width so an outline goes with its skin). items: [{ arm (in the view's
    // axes, V.arm(a)), draw(ctx) }]; cam: the view's camera ({ eye: 0, f, cx, cy }).
    const LAYERS = [];
    const layerAt = (g, n) => {
        const W = g.canvas.width, H = g.canvas.height;
        if (!LAYERS[n] || LAYERS[n].width !== W || LAYERS[n].height !== H) LAYERS[n] = new OffscreenCanvas(W, H);
        const c = LAYERS[n].getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); c.setTransform(g.getTransform()); return c;
    };
    // a ray from the eye (0) along rd (unit) to a capsule pa–pb of radius r: how far, or −1
    function capsuleHit(rd, pa, pb, r) {
        const ba = sub(pb, pa), oa = mul(pa, -1), baba = dot(ba, ba), bard = dot(ba, rd), baoa = dot(ba, oa), rdoa = dot(rd, oa), oaoa = dot(oa, oa);
        const a = baba - bard * bard, b = baba * rdoa - baoa * bard, c = baba * oaoa - baoa * baoa - r * r * baba;
        let h = b * b - a * c;
        if (h >= 0 && a > 1e-12) {
            const t = (-b - Math.sqrt(h)) / a, y = baoa + t * bard;
            if (y > 0 && y < baba) return t;
            const oc = y <= 0 ? oa : mul(pb, -1), bb = dot(rd, oc), cc = dot(oc, oc) - r * r;
            h = bb * bb - cc;
            if (h > 0) return -bb - Math.sqrt(h);
        }
        return -1;
    }
    const ST = 2;      // (logical px a depth sample)
    function depthOf(arm, cam, R) {
        const prims = Hand3.build(arm).prims, [x0, y0, w, h] = R, W = Math.ceil(w / ST), H = Math.ceil(h / ST), D = new Float32Array(W * H).fill(1e9);
        const see = (p) => [cam.cx + (cam.f * p[0]) / p[2], cam.cy - (cam.f * p[1]) / p[2], cam.f / p[2]];
        for (const p of prims) {
            if (p.a[2] < 0.02 || p.b[2] < 0.02) continue;
            const r = (p.ra + p.rb) / 2, A = see(p.a), Bp = see(p.b), m = Math.max(p.ra, p.rb) * Math.max(A[2], Bp[2]) * 1.15 + 2;
            const i0 = Math.max(0, Math.floor((Math.min(A[0], Bp[0]) - m - x0) / ST)), i1 = Math.min(W - 1, Math.ceil((Math.max(A[0], Bp[0]) + m - x0) / ST));
            const j0 = Math.max(0, Math.floor((Math.min(A[1], Bp[1]) - m - y0) / ST)), j1 = Math.min(H - 1, Math.ceil((Math.max(A[1], Bp[1]) + m - y0) / ST));
            for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
                const X = x0 + (i + 0.5) * ST, Y = y0 + (j + 0.5) * ST, rd = unit([(X - cam.cx) / cam.f, -(Y - cam.cy) / cam.f, 1]);
                const tt = capsuleHit(rd, p.a, p.b, r);
                if (tt > 0 && tt < D[i + j * W]) D[i + j * W] = tt;
            }
        }
        // grown by about a line's width: the nearest depth round each sample
        const G = new Float32Array(W * H).fill(1e9), RG = 2;
        for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
            let m = 1e9;
            for (let b = Math.max(0, j - RG); b <= Math.min(H - 1, j + RG); b++) for (let a = Math.max(0, i - RG); a <= Math.min(W - 1, i + RG); a++) { const v = D[a + b * W]; if (v < m) m = v; }
            G[i + j * W] = m;
        }
        return { D: G, W, H };
    }
    function holding(g, cam, items) {
        // the region: every arm's pieces on the screen, with a margin
        let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
        for (const it of items) for (const p of Hand3.build(it.arm).prims) for (const q of [p.a, p.b]) {
            if (q[2] < 0.02) continue;
            const X = cam.cx + (cam.f * q[0]) / q[2], Y = cam.cy - (cam.f * q[1]) / q[2], r = (Math.max(p.ra, p.rb) * cam.f) / q[2] + 8;
            x0 = Math.min(x0, X - r); x1 = Math.max(x1, X + r); y0 = Math.min(y0, Y - r); y1 = Math.max(y1, Y + r);
        }
        x0 = Math.max(-20, Math.floor(x0)); y0 = Math.max(-20, Math.floor(y0)); x1 = Math.min(1460, Math.ceil(x1)); y1 = Math.min(1100, Math.ceil(y1));
        if (!(x1 > x0 && y1 > y0)) return;
        const R = [x0, y0, x1 - x0, y1 - y0];
        const maps = items.map((it) => depthOf(it.arm, cam, R));
        const Ls = items.map((it, n) => { const c = layerAt(g, n); it.draw(c); return c; });
        const T = g.getTransform(), Wd = g.canvas.width, Hd = g.canvas.height;
        const X0 = Math.max(0, Math.floor(T.a * x0 + T.e)), Y0 = Math.max(0, Math.floor(T.d * y0 + T.f)), X1 = Math.min(Wd, Math.ceil(T.a * x1 + T.e)), Y1 = Math.min(Hd, Math.ceil(T.d * y1 + T.f));
        if (X1 > X0 && Y1 > Y0) {
            const w = X1 - X0, h = Y1 - Y0, ids = Ls.map((c) => c.getImageData(X0, Y0, w, h)), out = ids[0], o = out.data, n = items.length;
            const { W, H } = maps[0], order = Array.from({ length: n }, (_, k) => k);
            for (let j = 0; j < h; j++) {
                const ly = (Y0 + j + 0.5 - T.f) / T.d, sj = Math.min(H - 1, Math.max(0, Math.floor((ly - y0) / ST)));
                for (let i = 0; i < w; i++) {
                    const lx = (X0 + i + 0.5 - T.e) / T.a, si = Math.min(W - 1, Math.max(0, Math.floor((lx - x0) / ST))), q = si + sj * W, k = (j * w + i) * 4;
                    // far to near: each laid over what is under it
                    order.sort((a, b) => maps[b].D[q] - maps[a].D[q]);
                    let r = 0, gg = 0, bb = 0, al = 0;
                    for (const m of order) {
                        const d = ids[m].data, a = d[k + 3] / 255;
                        if (!a) continue;
                        r = d[k] * a + r * (1 - a); gg = d[k + 1] * a + gg * (1 - a); bb = d[k + 2] * a + bb * (1 - a); al = a + al * (1 - a);
                    }
                    if (al > 0) { o[k] = r / al; o[k + 1] = gg / al; o[k + 2] = bb / al; o[k + 3] = al * 255; } else o[k + 3] = 0;
                }
            }
            Ls[0].putImageData(out, X0, Y0);
            for (let m = 1; m < n; m++) Ls[m].clearRect(-1e4, -1e4, 3e4, 3e4);
        }
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
        g.drawImage(LAYERS[0], 0, 0);
        g.restore();
    }
    // the paints of a hand: his, hers (Hand3's fill, shade, nail, ink)
    const rikuSkin = (L) => ({ fill: P.css(L(P.C(RikuFig.HEX.skin), 0.3)), shade: P.css(L(P.C(Riku.C.skinShade), 0.3)), nail: P.css(L(P.C('#f9e7e2'), 0.5)), ink: P.css(P.mix(P.C(Cel.INK), L(P.C(Cel.INK), 0), 0.5)) });
    const akaneSkin = (L) => ({ fill: P.css(L(P.C(AkaneFig.HEX.skin), 0.3)), shade: P.css(L(P.C(AkaneFig.HEX.skinShade), 0)), nail: P.css(L(P.C(AkaneFig.HEX.nail), 0.5)), ink: P.css(P.mix(P.C(Cel.INK), L(P.C(Cel.INK), 0), 0.5)) });
    // a soft light (P.glow, added)
    const bloom = (g, x, y, r, col, a) => { if (a > 0.005 && r > 0.5) P.glow(g, x, y, r, r, col, a, 'lighter'); };

    // ================================================================== the light in his hand (bar 138)
    // His hand as the close two-shot left it on her cheek (hand 1, her lean 1), a frame of the shot
    // (rig metres, the two-shot's stage)
    const T_END = () => B(138);
    function handEnd() {
        const S = akClose({ lean: 1 }, T_END()), R = rikuPose(T_END(), { hand: 1 }, S);
        return { S, R };
    }
    // the loose fist round the light (reference: a hand closing on light from its back, the light
    // between the fingers, Unsplash, the scratchpad's pairsky/ref/closing_light.jpg; mirrored, his
    // is a right hand): the fingers curled in at every joint, the tips short of the palm, a little
    // fan between them; the thumb across to the index's middle joint
    const FIST_LOOSE = { index: [42, 62, 36, 3], middle: [48, 66, 38, 0], ring: [54, 70, 40, -3], little: [60, 72, 40, -7], thumb: { out: 18, down: 40, nail: [0.2, 0.55, 0.8], bend: [18, 26] } };
    /** The insert's numbers: his arm at close (0 on her cheek's place … 1 the loose fist), in rig metres. */
    function lightArm(close) {
        const { S, R } = handEnd(), a0 = R.arm, fr = a0.frame, e = smooth(0, 1, close);
        // closing, the hand draws back a little towards him and down, the wrist turning the palm up a little
        const turn = 0.45 * e, u = unit(add(mul(fr.u, Math.cos(turn)), mul(fr.w, Math.sin(turn) * 0.4))), w = unit(add(mul(fr.w, Math.cos(turn)), mul(fr.u, -Math.sin(turn) * 0.4)));
        const wrist = add(add(a0.wrist, mul(S.fwdA, 0.035 * e)), [0, -0.025 * e, 0]);
        const arm = Hand3.place({ shoulder: a0.shoulder, wrist, u: lerp3(fr.u, u, 1), w: lerp3(fr.w, w, 1), pose: Hand3.blend(CHEEK_POSE, FIST_LOOSE, e), side: 'right', upper: Mob.BUILD.riku.upper, fore: Mob.BUILD.riku.fore, size: CHEEK.size, swivel: [0, -1, 0] });
        return { arm, S, R };
    }
    /** A camera on his hand from the two-shot's side (proposed for Town 'handDawn'): { eye, f, cy, mark }. */
    function handPlace() {
        // square to the two-shot's line, a little under the hand and close: the hand right of the
        // middle, the forearm out of the frame's lower left within a hand's length (no more of him)
        const { arm, S } = lightArm(0.5), y0 = S.y0, c0 = Hand3.onHand(arm, [0.07, 0, 0]), fa = unit(sub(arm.wrist, arm.elbow));
        const eye = add(add(c0, mul(S.toCam, 0.46)), [0, -0.07, 0]), v = sub(c0, eye), dist = len(v), F = 2000;
        // (the hand at (900, 470): the camera turned that far off it)
        const rt = unit(rightOf(v)), aim = add(add(c0, mul(rt, (-(900 - 720) / F) * dist)), [0, (-(540 - 470) / F) * dist, 0]), d = unit(sub(aim, eye));
        return { eye: [eye[0], eye[1] + y0, eye[2]], yaw: Math.atan2(d[0], d[2]) / DEG, pitch: Math.asin(d[1]) / DEG, f: F, mark: [c0[0], c0[2], c0[1] + y0] };
    }
    RikuFig.handLight = function (g, env, t, o = {}) {
        const c = env && env.cam ? env.cam : Town.cam('handDawn'), close = clamp(o.close ?? 0), tt = twos(t);
        const { arm, S } = lightArm(close), y0 = S.y0, rc = rigCam(c, y0), V = Hand3.view(rc), va = V.arm({ ...arm, bare: 0 });
        const L = o.light ?? lightAt('handDawn', S.G.RC[0], S.G.RC[2], y0, t, evAt(t)), sk = rikuSkin(L);
        const X = (p) => rc.pt(p), sc = (p) => rc.scaleAt(p);
        const tips = Hand3.build(arm).tips, palm = Hand3.onHand(arm, [0.07 - 0.02 * close, 0, -0.02]), Pc = X(palm), s0 = sc(palm);
        const WARM = [255, 238, 205], e = smooth(0, 1, close);
        // the light she has left in his hand: behind his fingers, gathering into the palm as it closes
        const flick = 0.9 + 0.1 * Math.sin(tt * 9);
        bloom(g, Pc[0], Pc[1], s0 * lerp(0.22, 0.12, e), WARM, lerp(0.75, 0.5, e) * flick);
        bloom(g, Pc[0], Pc[1], s0 * lerp(0.08, 0.045, e), [255, 250, 236], lerp(0.85, 0.6, e) * flick);
        // motes of her between his fingers, rising (fewer once the hand has closed)
        const gaps = [['index', 'middle'], ['middle', 'ring'], ['ring', 'little'], ['index', 'thumb']];
        const from = (i, tb) => {
            const cl = smooth(0, 1, clamp(lightClose(tb, o)));
            if (cl > 0.85 && h01(i, 31) < 0.6) return null;
            const gp = gaps[Math.floor(h01(i, 32) * gaps.length)], A = lightArm(cl).arm, T3 = Hand3.build(A).tips;
            const p = lerp3(T3[gp[0]].pad, T3[gp[1]].pad, 0.5), base = Hand3.onHand(A, [0.06, 0, -0.025]), q = lerp3(base, p, cl > 0.5 ? 0.35 : 0.2 + 0.7 * h01(i, 33));
            const j = 0.025 * (1 + cl);
            return [q[0] + (h01(i, 34) - 0.5) * j, q[1] + y0, q[2] + (h01(i, 35) - 0.5) * j];
        };
        SkyEv.motes(g, c, t, { from, t0: B(138) - beat(), rate: 26, life: 1.8, size: 0.0065, top: y0 + 3 });
        Hand3.draw(g, va, V.cam, { ...sk, seed: 'hl', light: V.dir([0.25, 0.75, 0.6]) });
        // the light leaking out between the closed fingers, and over the top of the fist
        if (e > 0.2) {
            const k = smooth(0.2, 0.9, e);
            for (const [a, b] of gaps.slice(0, 3)) {
                const p = lerp3(tips[a].at, tips[b].at, 0.5), q = X(p);
                bloom(g, q[0], q[1], sc(p) * 0.016, WARM, 0.55 * k * (0.75 + 0.25 * Math.sin(tt * 11 + a.length)));
            }
            const top = Hand3.onHand(arm, [0.05, 0.03, -0.01]), q = X(top);
            bloom(g, q[0], q[1], sc(top) * 0.024, WARM, 0.5 * k);
        }
        return { arm };
    };
    // the block's clock for the fist (the dev scene's): close at any second, for the motes' births
    const lightClose = (t, o) => (o.closeAt ? o.closeAt(t) : smooth(B(138) + beat(), B(138) + beat() * 3, twos(t, B(138))));

    // ================================================================== off the ground (bars 142–143)
    // His trainers leave the mound at `at`: up on his toes a drawing before, then the soles part from
    // the earth and rise, the toes dropping as the feet hang; dust puffs off the earth where they
    // were and grains of it and motes rise with them up the beam.
    const liftAt = (t, at) => { const u = Math.max(0, twos(t, at) - at); return 0.32 * u + 0.62 * u * u; };
    RikuFig.feetLift = function (g, c, t, o = {}) {
        const V0 = Town.VIEWS.feetDawn, m = V0.marks.riku, y0 = m[2] ?? 0, x = m[0], z = m[1], at = o.at ?? B(142) + beat();
        const A = V0.marks.akane ?? Town.VIEWS.twoDawn.marks.akane, psi = psiOf([A[0] - x, 0, A[1] - z]);
        const tt = twos(t), h = liftAt(t, at), u = Math.max(0, tt - at), toes = tt < at - 0.17 ? 0 : tt < at ? 0.5 : 1;
        const L = o.light ?? lightAt('feetDawn', x, z, y0, t, evAt(t));
        // up on his toes, then hanging: the toes drop as he rises
        const a = toes < 1 ? -0.32 * toes * 2 : -0.32 - 0.3 * smooth(0, 0.6, u);
        const feet = [[-0.09, 0.02], [0.1, 0.06]];
        const stance = { feet, foot0: { a, lift: toes > 0 && toes < 1 ? 0.035 : 0.035 * (toes ? 1 : 0) }, foot1: { ank: [0.1, Mob.BUILD.riku.ank + (toes ? 0.035 : 0), 0.06], a: a * 0.9, yaw: 0.26 } };
        const rc = rigCam(c, y0 + h), q = Mob.standFig(x, z, { psi, camera: rc, reachUp: 1, ...stance });
        // the dust: puffs off the earth where the soles left it, opening and climbing a little
        const sole = (sd) => { const f = feet[sd > 0 ? 1 : 0], cs = Math.cos(psi), sn = Math.sin(psi); return [x + f[0] * cs + (f[1] + 0.06) * sn, y0, z - f[0] * sn + (f[1] + 0.06) * cs]; };
        const dustCol = L(P.C('#f1e2d2'), 0.6), dustSh = L(P.C('#d6c3b4'), 0.2);
        const puffs = (front) => {
            if (tt < at) return;
            for (const sd of [-1, 1]) for (let k = 0; k < 7; k++) {
                const s = sole(sd), ang = TAU * h01(k + (sd > 0 ? 9 : 0), 41), rr = 0.05 + 0.09 * h01(k, 42), life = 0.9 + 0.5 * h01(k, 43);
                if (u > life) continue;
                const ex = 1 - Math.exp(-u / 0.18), p = [s[0] + Math.cos(ang) * rr * ex * 1.6, y0 + 0.02 + (0.05 + 0.1 * h01(k, 44)) * ex + 0.12 * u, s[2] + Math.sin(ang) * rr * ex * 1.6];
                if ((c.depth(p) < c.depth(s)) !== front) continue;
                const Q = c.pt(p), R = c.scaleAt(p) * (0.025 + 0.05 * ex) * (0.7 + 0.6 * h01(k, 45)), al = 0.55 * (1 - smooth(0.3, 1, u / life));
                const lump = Array.from({ length: 14 }, (_, j) => { const an = (j / 14) * TAU, wob = 1 + 0.16 * Math.sin(an * 3 + k) + 0.08 * Math.sin(an * 5 + 2 * k); return [Q[0] + Math.cos(an) * R * wob, Q[1] + Math.sin(an) * R * wob * 0.72]; });
                g.save(); g.globalAlpha = al;
                Cel.fill(g, lump, P.css(dustSh));
                Cel.fill(g, lump.map(([X, Y]) => [X - R * 0.12, Y - R * 0.14]).filter((_, j) => j < 9 || j > 12), P.css(dustCol));
                g.restore();
            }
        };
        puffs(false);
        RikuFig.draw(g, camOf(c, y0 + h), x, z, L, { ...q, camera: rc, t });
        puffs(true);
        // grains of the earth, and motes, rising with his feet
        if (tt >= at - 0.05) {
            const grains = (i, tb) => { if (tb < at) return null; const s = sole(h01(i, 51) < 0.5 ? -1 : 1), an = TAU * h01(i, 52), r = 0.03 + 0.12 * h01(i, 53); return [s[0] + Math.cos(an) * r, y0 + 0.01 + 0.03 * h01(i, 54), s[2] + Math.sin(an) * r]; };
            SkyEv.motes(g, c, t, { from: grains, t0: at, rate: 40, life: 1.3, size: 0.0045, col: [214, 196, 178], a: 0.8, top: y0 + 2 });
            const mt = (i, tb) => { const hh = liftAt(tb, at), s = sole(h01(i, 61) < 0.5 ? -1 : 1), an = TAU * h01(i, 62); return [s[0] + Math.cos(an) * 0.12, y0 + hh * 0.9 + 0.02, s[2] + Math.sin(an) * 0.1]; };
            SkyEv.motes(g, c, t, { from: mt, t0: at - 0.2, rate: 18, life: 1.6, size: 0.006, top: y0 + 3 });
        }
        return { lift: h };
    };

    // ================================================================== her hand (bars 143–145)
    // Up the column from under his raised hand (a camera of the shot's own, in a frame of its own:
    // he stands at 0 facing +z; the floor is y 0). His right hand is up in the light, open, the back
    // of it to us (reference: a hand reaching up seen from below, Unsplash, the scratchpad's
    // pairsky/ref/up_below.jpg). Hers comes down out of the light, open, palm to us (ref/reach_pair.jpg,
    // two arms, one from above and one from below), and on contact (k 0.72) the two close on each
    // other (ref/clasp_h3.jpg, the photo's hands as theirs): palm to palm, her fingers across his
    // palm and round its little finger's edge onto the back of his hand, his round the edge of hers.
    const UP = (() => {
        const Sr = [0.17, 1.34, 0.0], C = [0.21, 2.03, 0.2];
        const eye = add(C, mul(unit([0.55, -0.4, -0.45]), 0.62)), c = () => ownCam(eye, add(C, [0.0, 0.05, 0]), 1900, 690, 560);
        return { Sr, C, eye, c };
    })();
    const REACH_OPEN = { index: [8, 10, 6, 6], middle: [8, 10, 6, 0], ring: [10, 12, 6, -5], little: [12, 14, 8, -11], thumb: { out: 42, down: 22, nail: [0, 0.75, 0.66], bend: [8, 10] } };
    // the clasp: his fingers bent round the edge of her hand; hers round the edge of his
    // (his: the fingers round the edge of her hand, the thumb across its back)
    const CLASP_HIS = { index: [22, 66, 46, 2], middle: [24, 70, 48, 0], ring: [28, 72, 48, -2], little: [32, 70, 46, -5], thumb: { out: 30, down: 48, nail: [0, 0.6, 0.8], bend: [8, 10] } };
    // (her fingers round the little finger's edge of his hand and across its back)
    const CLASP_WRAP = { index: [78, 22, 10, 2], middle: [80, 24, 10, 0], ring: [82, 26, 12, -2], little: [84, 26, 12, -4], thumb: { out: 22, down: 22, nail: [0, 0.75, 0.66], bend: [10, 12] } };
    function upArms(k) {
        const cam = UP.c(), toCam = unit(sub(UP.eye, UP.C)), clasp = smooth(0.72, 1, k), reach = smooth(0, 0.72, k);
        // his: up, the fingers to the light, the back of the hand to us; on the clasp the fingers close
        const uH = unit(add([0.04, 1, 0.2], mul(toCam, -0.1))), wH = unit(sub(toCam, mul(uH, dot(toCam, uH))));
        const his = Hand3.place({ shoulder: UP.Sr, wrist: sub(UP.C, mul(uH, 0.075)), u: uH, w: wH, pose: Hand3.blend(REACH_OPEN, CLASP_HIS, clasp), side: 'right', upper: Mob.BUILD.riku.upper, fore: Mob.BUILD.riku.fore, size: 1, swivel: [0.6, -0.4, -0.6] });
        const vH = his.frame.v;
        // hers: down from the light on his thumb's side, her palm to his (her back away from us),
        // across his palm to its little finger's edge, her fingers bent round that edge at their
        // knuckles and lying across the back of his hand towards his thumb
        const uA = unit(add(mul(uH, -0.35), mul(vH, -0.94))), wA = unit(sub(mul(toCam, -1), mul(uA, dot(mul(toCam, -1), uA))));
        const knuckles = add(add(UP.C, mul(toCam, -0.026)), mul(vH, -0.043)), wrist1 = sub(knuckles, mul(uA, 0.077));
        const wrist0 = add(add(add(wrist1, mul(vH, 0.06)), mul(uH, 0.2)), mul(cam.up, 0.22)), wrist = lerp3(wrist0, wrist1, smooth(0, 1, reach));
        const shA = add(add(add(wrist1, mul(vH, 0.3)), mul(uH, 0.5)), mul(toCam, -0.15));
        const her = Hand3.place({ shoulder: shA, wrist, u: uA, w: wA, pose: Hand3.blend(REACH_OPEN, CLASP_WRAP, clasp), side: 'left', upper: 0.265, fore: 0.232, size: 0.92, swivel: add(mul(vH, 0.5), mul(toCam, -0.5)) });
        return { cam, his, her, toCam };
    }
    let HER_UP = null;   // (her hand as AkaneFig.handDown drew it this frame: RikuFig.handUp draws the clasp over both)
    const kUp = (o, t) => clamp(o.k ?? smooth(Song.word('floating') - beat(), Song.word('floating'), twos(t, B(143))));
    function drawHer(c, V, A, L, t) {
        Hand3.draw(c, V.arm({ ...A, bare: 0.08 }), V.cam, { ...akaneSkin(L), seed: 'hd', light: V.dir([0.1, 0.9, -0.4]) });
        // out of the light: her forearm whiter up towards the elbow, where it is still in the glow
        const e0 = V.pt(A.elbow), w0 = V.pt(A.wrist), see = (p) => [V.cam.cx + (V.cam.f * p[0]) / p[2], V.cam.cy - (V.cam.f * p[1]) / p[2]];
        const E = see(e0), W = see(w0), gr = c.createLinearGradient(E[0], E[1], W[0], W[1]);
        gr.addColorStop(0, 'rgba(255,248,236,0.95)'); gr.addColorStop(0.55, 'rgba(255,246,232,0.45)'); gr.addColorStop(1, 'rgba(255,246,232,0)');
        c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = gr; c.fillRect(-200, -200, 1840, 1480); c.restore();
    }
    AkaneFig.handDown = function (g, env, t, o = {}) {
        const k = kUp(o, t), { cam, her } = upArms(k), V = Hand3.view(cam), L = o.light ?? inLight;
        // the light she comes down out of
        const top = V.pt(her.elbow), q = [V.cam.cx + (V.cam.f * top[0]) / top[2], V.cam.cy - (V.cam.f * top[1]) / top[2]];
        bloom(g, q[0], q[1], 420, [255, 246, 228], 0.55);
        drawHer(g, V, her, L, t);
        HER_UP = { t, k, L };
        return { k };
    };
    RikuFig.handUp = function (g, env, t, o = {}) {
        const k = kUp(o, t), { cam, his, her } = upArms(k), V = Hand3.view(cam), L = o.light ?? inLight;
        const hisDraw = (c) => Hand3.draw(c, V.arm({ ...his, bare: 0.1 }), V.cam, { ...rikuSkin(L), seed: 'hu', light: V.dir([0.1, 0.9, -0.4]) });
        if (HER_UP && HER_UP.t === t) holding(g, V.cam, [{ arm: V.arm({ ...his, bare: 0.1 }), draw: hisDraw }, { arm: V.arm({ ...her, bare: 0.08 }), draw: (c) => drawHer(c, V, her, HER_UP.L, t) }]);
        else hisDraw(g);
        // where they hold: the light between their palms, and motes off it
        const cl = smooth(0.72, 1, k);
        if (cl > 0) {
            const p = V.pt(UP.C), X = V.cam.cx + (V.cam.f * p[0]) / p[2], Y = V.cam.cy - (V.cam.f * p[1]) / p[2];
            bloom(g, X, Y, 160, [255, 244, 222], 0.28 * cl);
        }
        return { k, clasp: cl };
    };

    // ================================================================== hand in hand (bars 145–149)
    // The hold they keep from her hand's shot on: his right hand and her left palm to palm, his in
    // front with its back to whoever looks from his right side, hers behind it, her fingers across
    // his palm and round its little finger's edge onto the back of his hand, his round the edge of
    // hers (the clasp of 'Her hand', at any angle). C: where the palms meet; uH: the way his fingers
    // go; out: the way the back of his hand faces; shoulders: his right, her left (rig metres).
    function handInHand(C, uH, out, shR, shA, o = {}) {
        uH = unit(uH);
        const wH = unit(sub(out, mul(uH, dot(out, uH))));
        const his = Hand3.place({ shoulder: shR, wrist: sub(C, mul(uH, 0.075)), u: uH, w: wH, pose: o.hisPose ?? CLASP_HIS, side: 'right', upper: Mob.BUILD.riku.upper, fore: Mob.BUILD.riku.fore, size: o.size ?? 1, swivel: o.swR ?? [0.4, -1, -0.2] });
        const vH = his.frame.v, nW = mul(wH, -1);
        // (the hold of 'Her hand': her palm on his, across it to its little finger's edge, her fingers
        // bent round that edge at their knuckles, over the back of his hand; his thumb across the back of hers)
        const uA = unit(add(mul(uH, -0.5), mul(vH, -0.86))), wA = unit(sub(nW, mul(uA, dot(nW, uA))));
        const knuckles = add(add(C, mul(wH, -0.026)), mul(vH, -0.043)), wrist = sub(knuckles, mul(uA, 0.077));
        const her = Hand3.place({ shoulder: shA, wrist, u: uA, w: wA, pose: o.herPose ?? CLASP_WRAP, side: 'left', upper: 0.265, fore: 0.232, size: 0.92, swivel: o.swA ?? [-0.4, -1, -0.2] });
        return { his, her };
    }
    // a place in her own metres and back (as AkaneFig's figure: x, z her mark, psi her heading)
    const ownOf = (x, z, psi, p) => { const c = Math.cos(psi), s = Math.sin(psi), ax = p[0] - x, az = p[2] - z; return [ax * c - az * s, p[1], ax * s + az * c]; };
    const ownDirOf = (psi, d) => { const c = Math.cos(psi), s = Math.sin(psi); return [d[0] * c - d[2] * s, d[1], d[0] * s + d[2] * c]; };
    const akShoulder = (x, z, psi, sd) => { const c = Math.cos(psi), s = Math.sin(psi), p = [sd * AkaneFig.BUILD.sho, AkaneFig.BUILD.shoY, -0.008]; return [x + p[0] * c + p[2] * s, p[1], z - p[0] * s + p[2] * c]; };

    // ------------------------------------------------------------------ floating (bars 145–147)
    // Over the ground, facing each other at arm's length round the column's middle, his right
    // hand in her left between them at their chests, turning about it as they rise (turn: rad, the pair
    // turned from where they stood; she starts with her back three-quarters to the 'fall' camera).
    const FLOAT_TURN0 = 2.36;
    function floatPlaces(o) {
        const M0 = marks(), Cn = [(M0.A[0] + M0.R[0]) / 2, 0, (M0.A[2] + M0.R[2]) / 2], b = FLOAT_TURN0 - (o.turn ?? 0);
        const d0 = M0.toR, cs = Math.cos(b), sn = Math.sin(b), d = [d0[0] * cs + d0[2] * sn, 0, -d0[0] * sn + d0[2] * cs];
        const A = add(Cn, mul(d, -0.45)), R = add(Cn, mul(d, 0.45)), side = rightOf(mul(d, -1));
        return { Cn, d, A, R, side, psiA: psiOf(d), psiR: psiOf(mul(d, -1)), y0: M0.y0 };
    }
    const floatY = (o, t, who) => (o.rise ?? 0) + 0.035 * Math.sin(TAU * (twos(t) / 3.2 + (who ? 0.15 : 0)));
    function floatHands(Fp, qR) {
        const J = add(add(Fp.Cn, mul(Fp.side, 0.12)), [0, 1.12, 0]);
        const shR = rikuShoulder(Fp.R[0], Fp.R[2], qR), shA = akShoulder(Fp.A[0], Fp.A[2], Fp.psiA, -1);
        return handInHand(J, add(mul(Fp.d, -0.95), [0, -0.1, 0]), add([0, -1, 0], mul(Fp.side, 0.2)), shR, shA, { swR: add(add(mul(Fp.d, 0.3), [0, -1, 0]), mul(Fp.side, 0.2)), swA: add(add(mul(Fp.d, -0.3), [0, -1, 0]), mul(Fp.side, 0.2)) });
    }
    const FLOAT_LIGHT = [0.25, 0.9, -0.3];
    function rikuFloatQ(Fp, rc) {
        const eyeA = add(Fp.A, [0, 1.42, 0]);
        return Mob.standFig(Fp.R[0], Fp.R[2], { psi: Fp.psiR, camera: rc, look: eyeA, feet: [[-0.08, -0.02], [0.09, 0.05]], foot0: { a: -0.7, lift: 0.03 }, foot1: { ank: [0.09, Mob.BUILD.riku.ank + 0.1, -0.02], a: -0.6, yaw: 0.2 } });
    }
    RikuFig.float = function (g, c, t, o = {}) {
        const Fp = floatPlaces(o), yR = Fp.y0 + floatY(o, t, 0), rc = rigCam(c, yR), q = rikuFloatQ(Fp, rc), H = floatHands(Fp, q);
        const L = o.light ?? lightAt('fall', Fp.R[0], Fp.R[2], yR, t, evAt(t));
        const grip = (cups, at) => { const b = q.grip ? q.grip(cups, at) : [null, null]; return [b[0], { ...H.his, few: true }]; };
        RikuFig.draw(g, camOf(c, yR), Fp.R[0], Fp.R[2], L, { ...q, grip, camera: rc, t, light: FLOAT_LIGHT, face: { mouth: 'soft' } });
        return { at: Fp.R };
    };
    AkaneFig.float = function (g, c, t, o = {}) {
        const Fp = floatPlaces(o), yA = Fp.y0 + floatY(o, t, 1), rc = rigCam(c, yA);
        // (his hand's place, from his figure as RikuFig.float stands it)
        const yR = Fp.y0 + floatY(o, t, 0), qR = rikuFloatQ(Fp, rigCam(c, yR)), H = floatHands(Fp, qR);
        const L = o.light ?? lightAt('fall', Fp.A[0], Fp.A[2], yA, t, evAt(t)), x = Fp.A[0], z = Fp.A[2], psi = Fp.psiA, tt = twos(t);
        // her left hand: his hold carried to her floor (the two floors bob apart by a centimetre or two)
        const dy = yR - yA, HA = { ...H.her, shoulder: add(H.her.shoulder, [0, 0, 0]), elbow: add(H.her.elbow, [0, dy, 0]), wrist: add(H.her.wrist, [0, dy, 0]) };
        const sw = Math.sin(TAU * tt / 2.6);
        const pose = {
            noBox: true, camera: rc, lean: -0.03, twist: 0, side: 0,
            legs: [
                { hip: [0.085, 0.84, 0], knee: [0.07, 0.47, 0.06 + 0.01 * sw], ankle: [0.07, 0.12, -0.06], toe: unit([0, -0.85, 0.52]), top: unit([0, 0.52, 0.85]) },
                { hip: [-0.085, 0.84, 0], knee: [-0.06, 0.5, 0.13 - 0.01 * sw], ankle: [-0.065, 0.22, -0.06], toe: unit([0, -0.9, 0.44]), top: unit([0, 0.44, 0.9]) },
            ],
            arms: [
                { E: [0.165, 1.04, -0.02], W: [0.19, 0.83, 0.04] },
                { W: ownOf(x, z, psi, HA.wrist), hand: { u: ownDirOf(psi, HA.frame.u), w: ownDirOf(psi, HA.frame.w), pose: CLASP_WRAP, swivel: ownDirOf(psi, add(add(mul(Fp.d, -0.3), [0, -1, 0]), mul(Fp.side, 0.2))), few: true } },
            ],
            skirt: { swing: [0, -0.02] },
        };
        AkaneFig.draw(g, camOf(c, yA), x, z, L, { view: 'float', t, psi, pose, bow: -0.05, yaw: 0, roll: 0, draught: 0.8, light: FLOAT_LIGHT });
        return { at: Fp.A };
    };

    // ------------------------------------------------------------------ the look (bars 147–149)
    // In the air, side-on (a camera of the shot's own, in a frame of its own: she at 0 facing −x, he
    // half a metre off facing her, both on a floor of nothing at y 0): the close two-shot again,
    // their hands held low between them. They look at each other; she grins (grin), then (step
    // 0…1) leans into a run and pushes off with her back foot: she rises a little and goes forward,
    // her skirt and hair swinging back; a ring of light spreads under the foot (the block's, at the
    // foot this returns).
    const AIR = (() => {
        const A = [0, 0, 0], RC = [-0.56, 0, 0], fwdA = [-1, 0, 0];
        const c = () => ownCam([-0.3, 1.32, -2.05], [-0.3, 1.32, 0], 2050, 720, 600);
        return { A, RC, fwdA, c };
    })();
    const airStage = (step = 0) => ({ c: AIR.c(), A: add(AIR.A, [-0.07 * step, 0, 0]), RC: AIR.RC, y0: 0.12 * step, fwdA: AIR.fwdA, view: null });
    // (his palm up under hers, hers palm down on it, his fingers to her and hers to him, at his hip
    // between them, a little out towards us: the hold of 'Her hand' brought down to their sides)
    function airHands(R, step = 0) {
        const G = airStage(step), C = [(AIR.A[0] + AIR.RC[0]) / 2, 0.97, -0.15];
        const shR = rikuShoulder(R.x, R.z, R.q), shA = add(add(akShoulder(G.A[0], G.A[2], psiOf(AIR.fwdA), -1), [0, G.y0, 0]), mul(AIR.fwdA, 0.035));
        return handInHand(C, [0.9, -0.25, 0], [0, -1, -0.2], shR, shA, { swR: [-0.3, -1, -0.2], swA: [0.3, -1, -0.2] });
    }
    const AIR_LIGHT = [0.2, 0.85, -0.5];
    let RIKU_AIR = null;
    function rikuAir(g, env, t, o, step = 0) {
        // his stance on his floor (0); his arm to the hold
        const S0 = akClose({}, t, airStage(0));
        const R = rikuPose(t, { hand: 1, stance: { lean: 0.02 } }, S0, () => null);
        const H = airHands(R, step);
        const L = o.light ?? inLight;
        const grip = (cups, at) => { const b = R.q.grip ? R.q.grip(cups, at) : [null, null]; return [b[0], { ...H.his, few: true }]; };
        const drawR = (gg) => RikuFig.draw(gg, S0.cam, R.x, R.z, L, { ...R.q, grip, camera: R.rc, t, light: AIR_LIGHT, face: { mouth: 'smile', look: [3, 1] } });
        return { R, H, L, drawR, cam: S0.c };
    }
    RikuFig.airTwo = function (g, env, t, o = {}) {
        const r = rikuAir(g, env, t, o, 0);
        r.drawR(g);
        RIKU_AIR = { t, L: r.L };
        return {};
    };
    AkaneFig.airTwo = function (g, env, t, o = {}) {
        const step = smooth(0, 1, clamp(o.step ?? 0)), grin = clamp(o.grin ?? 0), G = airStage(step);
        const S = akClose({ lean: 0, tilt: -0.12 * step, bow: 0.02, lift: 0.35 + 0.5 * step }, t, G), y0 = G.y0;
        const L = o.light ?? inLight, pnt = paints(L);
        const st = { Q: S.Q, ...pnt, open: 0.8, look: [-5, -1], smile: 0.6, grin, t };
        // her card without its arm (her left arm is Hand3's, to his hand), then the sleeve again over it
        g.save(); g.transform(...S.CF.M); cardDraw(g, st, 'noArm'); g.restore();
        const rr = rikuAir(g, env, t, { light: RIKU_AIR && RIKU_AIR.t === t ? RIKU_AIR.L : o.rikuLight }, step);
        const V = Hand3.view(rr.cam), her = rr.H.her;
        const herDraw = (c) => { Hand3.draw(c, V.arm({ ...her, bare: 0.21, few: true }), V.cam, { ...akaneSkin(L), seed: 'ha', light: V.dir(AIR_LIGHT) }); c.save(); c.transform(...S.CF.M); cardDraw(c, st, 'sleeve'); c.restore(); };
        const hull = armHull(rr.H.his, rr.cam, 0);
        const hisDraw = (c) => { c.save(); c.beginPath(); hull.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.clip(); rr.drawR(c); c.restore(); };
        holding(g, V.cam, [{ arm: V.arm({ ...rr.H.his, bare: 0 }), draw: hisDraw }, { arm: V.arm({ ...her, bare: 0.21 }), draw: herDraw }]);
        // her back foot, under the frame (she is cut at the thighs): where it pushes
        const foot = S.cam(S.A[0] + 0.3, 0.05, S.A[2] + 0.02);
        return { foot: [foot[0], foot[1], foot[2]] };
    };

    return { camOf, rigCam, ownCam, marks, handAt, fadeAt, lightAt, inLight, twoCam, K3, cardDraw, cardPose, cardFrame, paints, fading, lastFor, samples, rikuArm, akClose, CHEEK, handPlace, lightArm, upArms, floatPlaces, holding, AIR };
})();
