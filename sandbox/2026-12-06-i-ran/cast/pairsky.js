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
//       and her hair over his fingertips. o.hand: as RikuFig's (by default the block's clock,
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
        skirt: [[-80, 445, 1], [-94, 510], [-108, 600], [-124, 720, 1], [152, 720, 1], [132, 600], [110, 500], [104, 445, 1]],
        skirtShade: [[[66, 445], [104, 445], [110, 500], [132, 600], [152, 720], [96, 720], [80, 600], [70, 500]], [[-80, 445], [-94, 510], [-104, 570], [-88, 560], [-78, 500]]],
        skirtLines: [[[-58, 450], [-66, 540], [-80, 660]], [[-30, 450], [-34, 560], [-42, 700]], [[2, 450], [4, 580], [6, 720]], [[34, 450], [40, 580], [48, 720]], [[66, 450], [78, 580], [92, 720]]],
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
        smile: [[-69.5, 53.4], [-65.5, 55.2], [-61.5, 53.2], [-59.5, 50.6]],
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
        if (parts === 'all') {
            pc(H(K.neck), lit('skin'), 'nk', { shade: [[H(K.neckShade), lit('skinShade')]] });
            // the skirt under the bodice, its gathers; the bodice, the seam
            pc(BD(K.skirt), lit('dress'), 'sk', { shade: K.skirtShade.map((s) => [BD(s), lit('dressShade')]) });
            K.skirtLines.forEach((l, i) => ln(BD(l), 'skl' + i, { taper: [0.1, 0.5], color: lit('dressShade', -0.2) }));
            pc(BD(K.torso), lit('dress'), 'to', { shade: K.torsoShade.map((s) => [BD(s), lit('dressShade')]) });
            ln(BD(K.seam), 'sm', { taper: [0.05, 0.05] });
            pc(BD(K.arm), lit('skin'), 'ar', { shade: K.armShade.map((s) => [BD(s), lit('skinShade')]) });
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
        if (parts === 'all') pc(H(K.tuft), lit('hair'), 'tf');
        pc(HR(K.hair), lit('hair'), 'hr', {
            shade: [...K.hairShade.map((s) => [HR(s), lit('hairDark')]), ...K.hairLight.map((s) => [H(s), lit('hairLight', 0.5)])],
            inside: (gg) => K.hairLines.forEach((l, i) => Cel.line(gg, HR(l), { w: Cel.FINE, color: lit('strand', 0), seed: 'ph' + i, taper: [0.3, 0.3], tip: 0.2 })),
        });
        pc(H(K.ear), lit('skin'), 'er', { shade: [[H([[8, -4], [16, -7], [22, 2], [22, 20], [17, 34], [12, 30], [10, 14]]), lit('skinShade')]] });
        K.earLines.forEach((l, i) => ln(H(l), 'er' + i, { taper: [0.3, 0.3] }));
        if (parts === 'all') pc(H(K.wisp), lit('hair'), 'wp');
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
            const thr = f * 1.03, pale = 0.18 + 0.5 * f, thin = 1 - 0.32 * f;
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
        for (let v = -160; v <= 720; v += 9) for (let u = -125; u <= 235; u += 9) if (shapes.some((s) => inside(s, u, v))) out.push([u, v, lastFor(u, v)]);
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
    const CHEEK = { at: [-6, 64], dir: [0.86, -0.5], out: 0.014 };
    const CHEEK_POSE = { index: [12, 16, 8, 2], middle: [10, 16, 8, -1], ring: [12, 18, 9, -4], little: [14, 20, 10, -8], thumb: { out: 46, down: 10, nail: [0, 0.6, 0.8], bend: [6, 8] } };
    const NEAR_POSE = { index: [24, 30, 14, 3], middle: [28, 34, 16, 0], ring: [32, 38, 18, -4], little: [36, 40, 18, -8], thumb: { out: 24, down: 20, nail: [0, 0.75, 0.66], bend: [10, 14] } };
    // the shot's camera: Town's 'twoDawn' (proposed: 1.6 m from them, see the report)
    const twoCam = () => Town.cam('twoDawn');
    // her pose at a moment: bow, lean, the card's place
    function akClose(o, t) {
        const M0 = marks(), c = twoCam(), y0 = M0.y0, A = [M0.A[0], 0, M0.A[2]], fwdA = M0.toR, toCam = (() => { const s = rightOf(fwdA), e = sub(c.eye, [A[0], c.eye[1], A[2]]); return dot(s, e) > 0 ? s : mul(s, -1); })();
        const cam = camOf(c, y0), CF = cardFrame(cam, A, fwdA, toCam);
        const ln = clamp(o.lean ?? 0), tt = twos(t);
        const Q = cardPose({ bow: 0.07 * ln, lean: -0.05 * ln, drift: 5, ph: tt * (TAU / 2.2), lift: 0.35 });
        return { c, cam, y0, A, fwdA, toCam, CF, Q, ln };
    }
    // his right arm at hand k (0 short of her, 1 on her cheek) from his shoulder (rig metres)
    function rikuArm(sh, k, S) {
        const { CF, Q, toCam, fwdA } = S;
        const onCard = (u, v) => CF.world(...Q.pt([u, v]));
        const at = onCard(...CHEEK.at), up = sub(onCard(CHEEK.at[0] + CHEEK.dir[0] * 40, CHEEK.at[1] + CHEEK.dir[1] * 40), at);
        const u1 = unit(up), w1 = toCam, palm = add(at, mul(toCam, CHEEK.out + 0.012));
        const W1 = sub(palm, mul(u1, 0.05));
        // short of her: lower, nearer him, the fingers more upright, the palm turned to her
        const W0 = add(add(W1, [0, -0.09, 0]), mul(fwdA, 0.11)), u0 = unit(add(u1, [0, 0.6, 0])), w0 = unit(add(toCam, mul(fwdA, 0.55)));
        const e = smooth(0, 1, k);
        return Hand3.place({ shoulder: sh, wrist: lerp3(W0, W1, e), u: unit(lerp3(u0, u1, e)), w: unit(lerp3(w0, w1, e)), pose: Hand3.blend(NEAR_POSE, CHEEK_POSE, e), side: 'right', upper: Mob.BUILD.riku.upper, fore: Mob.BUILD.riku.fore, size: 0.97, swivel: [0, -1, 0] });
    }
    // his right shoulder's joint in the world as his figure has it (RikuFig's shoulders 2.2 cm in
    // towards the neck from the crowd kit's)
    const rikuShoulder = (x, z, q) => { const S = RikuFig.shoulders(x, z, q), m = mul(add(S[0], S[1]), 0.5), d = sub(m, S[1]), h = Math.hypot(d[0], d[2]) || 1; return [S[1][0] + (d[0] / h) * 0.022, S[1][1], S[1][2] + (d[2] / h) * 0.022]; };
    // the events the block gives the sky (verse3.js events(t)), for a figure's light called without one
    const evAt = (t) => ({ cloud: { k: 1, glow: 1, to: 0 }, beam: 1, dawn: 1, aurora: 0, t: twos(t), hour: 'dawn', landed: B(133) + beat() * 1.5 });
    // Riku in the close two-shot: where he stands, his pose, his right arm built to her cheek
    function rikuPose(t, o, S) {
        const M0 = marks(), RC = M0.RC, x = RC[0], z = RC[2], psi = psiOf(sub([M0.A[0], 0, M0.A[2]], [x, 0, z]));
        const rc = rigCam(S.c, S.y0), k = o.hand ?? handAt(t), q = Mob.standFig(x, z, { psi, camera: rc, lean: 0.03 });
        return { x, z, psi, rc, k, q, arm: rikuArm(rikuShoulder(x, z, q), k, S) };
    }
    let RIKU_L = null;   // (his light as the block gave it this frame: AkaneFig draws his hand again with it)
    function rikuClose(g, env, t, o, S, R = rikuPose(t, o, S)) {
        const L = o.light ?? RIKU_L ?? lightAt('twoDawn', R.x, R.z, S.y0, t, evAt(t));
        const grip = (cups, at) => { const b = R.q.grip ? R.q.grip(cups, at) : [null, null]; return [b[0], R.arm]; };
        RikuFig.draw(g, S.cam, R.x, R.z, L, { ...R.q, grip, camera: R.rc, t, nod: 0.2, face: { shut: 0.32, look: [3, 3] } });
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
    const CARD_BOX = [-130, -180, 240, 730];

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
        // his forearm and hand over her (his figure again, clipped to them), her hair over his
        // fingertips behind her ear
        const k = o.hand ?? handAt(t);
        if (k > 0) {
            const R = rikuPose(t, { hand: k }, S), hull = armHull(R.arm, c, y0), RL = RIKU_L && RIKU_L.t === t ? RIKU_L.L : undefined;
            g.save();
            g.beginPath(); hull.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.clip();
            rikuClose(g, env, t, { hand: k, light: RL }, S, R);
            g.restore();
            if (k > 0.6) {
                // (his fingers go behind her ear and in under the hair behind it: the ear and that
                // hair again over them, from the ear's front edge back)
                const back = [[6, -220], [320, -220], [320, 900], [6, 900]].map((q) => S.Q.pt(q)).map(([u, v]) => [S.CF.M[0] * u + S.CF.M[2] * v + S.CF.M[4], S.CF.M[1] * u + S.CF.M[3] * v + S.CF.M[5]]);
                g.save();
                g.beginPath(); hull.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.clip();
                g.beginPath(); back.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.clip();
                fading(g, f, S.CF.M, fc, CARD_BOX, (gg) => { gg.save(); gg.transform(...S.CF.M); cardDraw(gg, st, 'hair'); gg.restore(); });
                g.restore();
            }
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

    return { camOf, rigCam, ownCam, marks, handAt, fadeAt, lightAt, inLight, twoCam, K3, cardDraw, cardPose, cardFrame, paints, fading, lastFor, samples, rikuArm, akClose, CHEEK };
})();
