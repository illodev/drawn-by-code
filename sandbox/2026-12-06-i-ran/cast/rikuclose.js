// i-ran · Riku's two close-ups in verse 2 (brief.md, «Verse 2, staged»): his face lit by her from
// below the bank (bars 96–97, «His face») and his eyes with the aurora in them (bar 103's second
// half, «In his eyes»). Adds two functions to the global RikuFig (cast/rikufig.js, loaded before
// this file; nothing here changes it). Needs Cel, CelPaint, Song, Riku, Mob and RikuFig; SkyEv
// when it is loaded (the aurora in his eyes and its light on him).
//
//   RikuFig.faceLit(g, env, t, { events, back, flip, wind, shot })
//     His face close, from low down the bank (the camera below his eyes, looking up): head and
//     shoulders in three quarters, his head bowed a little, his eyes wide, looking down towards
//     her, his lips parted. Her column's cold white-violet light comes up from below and in front
//     of him: under his chin and jaw, under his nose, under his brows, at the roots of his lifted
//     fringe, on the inside of his collar; the side of his face turned from her, the top of his
//     head and his shoulders' tops in the night's shade. His hair is blown back by the air the
//     column pushes out: the fringe off his forehead, its locks streaming back over his crown,
//     the hair at the back streaming out behind, a new drawing on twos (o.wind 0…1, default 1).
//     No headphones, no walkman's lead: she has his walkman. back(g) paints what is behind him
//     (the block's: the night over the bank, out of focus); his near eye's corner is at
//     (640, 380), and he looks screen right, to where she is in the wide shot (bar 89: he is at
//     the left, she is out on the ground to the right; her close-up looks screen left to him).
//     o.flip mirrors the drawing (he looks screen left). o.shot: another camera (SHOT's fields).
//     events.beam sets the light's strength. Returns the camera (CelPaint.camera).
//   RikuFig.eyesClose(g, env, t, { events, mirror: 'aurora', from, blink, az })
//     An extreme close-up across his eyes, from his brows to the top of his nose, both eyes in
//     the frame, the camera easing in 3 % over the shot: the aurora's green and magenta curtains
//     given back small in both irises (SkyEv.auroraPatch clipped to each iris, mirrored left to
//     right as a cornea mirrors, upright), above the town's dark roofline with a few lit windows,
//     and in the big light of each eye; the curtains move as the sky's do. The aurora's light
//     faintly green on his brow ridge and forehead (SkyEv.auroraLight's tint). He looks up at
//     the sky, eyes wide and steady. events.aurora: how open the curtains are (mirror: false
//     leaves them out). o.from: the shot's first second (default bar 103's second half).
//     o.blink: the second one slow blink starts (down in four drawings, up in six; none by
//     default). o.az: the azimuth the reflected sky is seen at (auroraPatch's, default its own).
//
// How:
//   - His body (the T-shirt with its print, the collar's rib, the neck going into it) is
//     RikuFig.draw's, standing (Mob.standFig), headphones and walkman left off, through this
//     shot's camera and under this shot's light: L maps every paint to its colour in the column's
//     light where a part turns to her and to the night's where it turns away (the light's way, o.light,
//     from below and in front, so the shirt's shade lies on the tops of his shoulders). The paints
//     in the light are AkaneFig.face's (its BEAM: tinted cold, washed towards the white-violet),
//     so the two faces in the light are one light. The skin's shade paint is mapped to the lit skin
//     (RikuFig.draw puts the head's shadow under the jaw, which a light from below does not cast),
//     and the collar's to the lit rib (its inside, which we see over his nape, faces her).
//   - His head is drawn here on the very card RikuFig.draw lays the approved three-quarter face
//     on (the near eye's inner corner, square to the camera: found with draw's own measure and
//     probe), because this shot needs what that drawing has no option for: the hair blown back,
//     the light from below on the face and the hair, the eyes wide and the brows up. HEAD is that
//     face's numbers, copied from cast/rikufig.js (F2, itself cast/riku.js's approved head): keep
//     them in step. RikuFig.draw paints the figure on a scratch canvas and its own hair is cut out
//     of it, so only the blown hair is seen; the face and the ear are redrawn over its face and ear
//     exactly (the same shapes and seeds).
//   - The camera is low and long (2.4 m off, 0.62 m under his eyes) and his head bowed 0.2 rad, so
//     his chin sits under half an eye's width over his collar (the probe's frontW 0.43; the approved
//     close-up's short neck), not a long neck stretched by a low lens.
//   - The eyes' extreme close-up is the same card, 11.5 px a millimetre, drawn at full detail (the
//     iris's fibres and the pupil's ring, the lash's teeth at the outer corner, the brows' hairs,
//     the lid's crease, the socket's shade, the fringe's tips over the brows, stirring on twos).
(() => {
    if (typeof RikuFig === 'undefined' || typeof Riku === 'undefined') return;
    const P = CelPaint, TAU = Math.PI * 2, DEG = Math.PI / 180;
    const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u;
    const smooth = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
    const twos = (t, at = 0) => (typeof Song !== 'undefined' ? Song.twos(t, at) : Cel.twos(t, at));
    const hash = (i, k = 0) => { const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return s - Math.floor(s); };
    const unit = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
    const R0 = Riku.C;

    // ------------------------------------------------------------------ the approved head
    // Millimetres at the near eye, from its inner corner, y down, the face turned to screen right
    // (the near eye is 47 wide: W). Copied from cast/rikufig.js (F2): keep in step with it.
    const lash = (u) => 0.42 + 0.58 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.05 + u * 0.72)), 0.8);
    const browW = (u) => (0.74 + 0.26 * Math.min(1, u / 0.22)) * (1 - 0.8 * Math.pow(Math.max(0, (u - 0.42) / 0.58), 1.25));
    const HEAD = {
        near: {
            upper: [[-1, 7], [-4.5, -4.5], [-12.5, -14.8], [-24, -20.6], [-36, -20.6], [-45, -13], [-48.5, 2.5]],
            lower: [[-1, 7], [-5, 14.2], [-13, 20], [-25, 22.6], [-36, 21], [-44.5, 13.8], [-48.5, 2.5]],
            shut: [[-1, 7], [-6, 12], [-14, 16.5], [-25, 18.5], [-36, 17], [-44, 12], [-48.5, 6]],
            iris: { x: -24.2, y: 0.8, rx: 12.4, ry: 20.2 }, pupil: { rx: 0.46, ry: 0.46 }, shadow: 4.2,
            lights: [{ x: -4.6, y: -8.6, rx: 4.5, ry: 6.2, rot: -0.3 }, { x: 5, y: 9.6, rx: 2, ry: 2.6 }, { x: -7.6, y: 1.6, rx: 1.05, ry: 1.3 }],
            lash, lashW: 3.5, flickW: 1.4, flicks: [], shutLashes: [],
            lowerLine: [[-32, 22.5], [-40.5, 18.4], [-46.5, 10]], crease: [[-13, -23.2], [-24, -26.6], [-36, -26.5], [-45.5, -20.6]],
            brow: [[2, -26.2], [-10, -31.2], [-27, -33.2], [-42, -30], [-52.5, -23.2]], browW: 5.6,
        },
        far: {
            upper: [[31.5, 6], [34, -5], [39.5, -14.6], [46.5, -19.3], [53.5, -18.2], [58.5, -11], [60.5, 2.5]],
            lower: [[31.5, 6], [34, 13.2], [40, 19], [47, 21.5], [53.5, 19.8], [58, 13], [60.5, 2.5]],
            shut: [[31.5, 6], [35, 11], [40.5, 15.5], [47, 17.5], [53.5, 16], [58, 11], [60.5, 6]],
            iris: { x: 47.3, y: 0.6, rx: 8.4, ry: 19 }, pupil: { rx: 0.46, ry: 0.46 }, shadow: 4,
            lights: [{ x: -3.2, y: -8.2, rx: 3, ry: 5.8, rot: -0.3 }, { x: 3.4, y: 9.2, rx: 1.45, ry: 2.3 }, { x: -5, y: 1.6, rx: 0.8, ry: 1.1 }],
            lash, lashW: 3.2, flickW: 1.4, flicks: [], shutLashes: [],
            lowerLine: [[50, 21], [55.5, 17.3], [59.5, 9.5]], crease: [[38.5, -22.6], [46, -25.4], [53.5, -24.6], [58.8, -19.4]],
            brow: [[30, -26.2], [39, -31.2], [50, -32.6], [60, -28.4], [65, -22.6]], browW: 5,
        },
        face: [[58, -72], [71.5, -44], [74.5, -14], [74, 4], [70, 24], [62, 42], [52, 57.5], [41.5, 70], [31, 78.5], [21.5, 81.5], [12, 80.5], [-6, 76], [-30, 67], [-52.5, 52.5], [-62.5, 39], [-66.8, 22], [-69, 2], [-70, -30], [-52, -70], [0, -82]],
        ear: [[-66, 4, 1], [-73, -5], [-83, 0], [-87, 16], [-83, 33], [-74, 43], [-66, 37, 1]],
        earIn: [[[-71, 1.5], [-77.5, 2], [-82.5, 9], [-83.2, 21], [-80, 31]], [[-72.5, 9.5], [-77.5, 15.5], [-77.5, 25.5], [-73, 33.5]], [[-77.5, 15.5], [-78.9, 13.8], [-80.2, 12.2]], [[-68.5, 18], [-71.5, 21], [-69.8, 25.5]]],
        earShade: [[-70, 3, 1], [-76, 4], [-80.5, 11], [-80.8, 22], [-77.5, 31], [-71, 35, 1], [-72.5, 26], [-74.5, 16], [-73, 8]],
        farShade: [[66, -40, 1], [61, -22], [59.5, -4], [58.5, 12], [55, 28], [48.5, 44], [39.5, 59], [28.5, 72], [16, 81.5, 1], [31, 78.5], [41.5, 70], [52, 57.5], [62, 42], [70, 24], [74, 4], [74.5, -14], [71.5, -44, 1]],
        jaw: [[62, 42], [52, 57.5], [41.5, 70], [31, 78.5], [21.5, 81.5], [12, 80.5], [-6, 76], [-30, 67], [-52.5, 52.5], [-62.5, 39], [-66.8, 22]],
        nose: [[26.6, 30], [29.6, 35.6], [32.6, 41.2, 1], [30.2, 42.3], [27.6, 42.9]],
        // the fringe, from the tuft over the near ear to the far temple (its strands' tips the
        // corners), and the cap over the forehead it hangs from; the strands' partings; the shade
        // under the long strand and under the temple's
        fringe: [[-97, -36], [-93, -20], [-89.5, -8], [-87, 6, 1], [-83.5, -3], [-80.5, -13, 1], [-77.5, 0], [-73, 15], [-67, 31, 1], [-65, 15], [-63.5, -4], [-62.5, -22, 1], [-60.5, -21], [-56.5, -18.5, 1], [-54, -27], [-50.5, -39], [-47, -52, 1], [-44, -44], [-40, -38, 1], [-37.5, -46], [-33, -57, 1], [-29, -46], [-22, -35], [-13, -25, 1], [-12, -32.5], [-9.5, -40, 1], [-8, -31], [-4, -20, 1], [-3, -24], [-1.5, -28.5, 1], [0.5, -18], [5.5, -8], [13, 0, 1], [16, -9], [19, -21], [20.5, -33, 1], [22.5, -23], [27, -14, 1], [30, -25], [34.5, -41], [38, -56, 1], [41, -47], [45.5, -39.5, 1], [48.5, -46], [52, -52, 1], [55, -40], [57.5, -26], [61.5, -14, 1], [65.5, -22], [67.5, -31, 1], [68, -20], [70.5, -8], [76, 2, 1], [80.5, -9], [83.5, -24], [85, -40]],
        capTop: [[84, -46], [82, -78], [66, -106], [32, -127], [-10, -138], [-54, -130], [-84, -108], [-104, -72], [-102, -40]],
        strands: [[[-80.5, -13], [-83.5, -28], [-89, -42]], [[-62.5, -22], [-64.5, -38], [-69.5, -54]], [[-47, -52], [-50, -68], [-49.5, -86], [-44, -104]], [[-33, -57], [-35.5, -72], [-34, -90], [-28, -110]], [[-9.5, -40], [-13, -58], [-14, -78], [-11, -100]], [[-1.5, -28.5], [-2.5, -40], [-4.5, -52]], [[20.5, -33], [20, -52], [17, -72], [12, -90]], [[38, -56], [38, -72], [34, -90], [26, -106]], [[52, -52], [53, -66], [50, -82]], [[67.5, -31], [69, -48], [67, -64]]],
        fringeShade: [[[20.5, -33, 1], [20, -52], [17, -72, 1], [24.5, -55], [26.5, -38], [24, -24]], [[67.5, -31, 1], [69, -48], [67, -64, 1], [73, -50], [73.5, -33], [70, -22]]],
        mouth: { soft: [[8.5, 59.6], [13, 60.9], [18, 61.2], [26, 58.9]], smile: [[7.6, 57.4], [12.4, 60.4], [18, 61.6], [23.4, 60.4], [27.6, 56.6]], tick: [[27.4, 54.4], [28.9, 56.6], [28.3, 59]], lip: [[14, 66.4], [18, 67.1], [21.5, 66.2]], lipSmile: [[14, 67], [18, 67.8], [21.5, 66.8]] },
        mass: [[70, -18], [84, -34], [87, -36, 1], [89.5, -28], [93, -20, 1], [92.8, -27], [92.6, -34, 1], [95, -31.5], [98.5, -25.5, 1], [98.2, -37], [95.6, -49], [92, -60], [89.8, -72], [85.5, -89], [79.5, -101], [73.5, -108.5, 1], [75, -115.5], [70.5, -122], [61, -128.5], [48, -134], [34, -138.5], [22, -141.5], [15.5, -142.5], [14.5, -148], [9.5, -154], [0, -158, 1], [5, -152.5], [7, -146.5], [6.5, -141.5, 1], [-10, -144.5], [-32, -144.5], [-52, -140], [-70, -133, 1], [-80, -135.6], [-91.5, -135, 1], [-84.5, -131.6], [-79.5, -128, 1], [-88, -124.8], [-98, -122.5, 1], [-91, -116.5], [-87, -110.5, 1], [-97, -108], [-110.5, -100], [-122, -88], [-130, -72, 1], [-120.5, -78.5], [-113.5, -76.5], [-109.5, -68, 1], [-116.5, -62], [-124, -52, 1], [-115.5, -52], [-112, -45, 1], [-119, -36], [-126, -22], [-128, -6, 1], [-120.5, -14], [-114.5, -16], [-110, -8, 1], [-113, 4], [-115.5, 17], [-117, 30, 1], [-110, 23], [-106, 17, 1], [-105, 30], [-102, 44], [-98, 57, 1], [-94.5, 46], [-92, 40, 1], [-89.5, 47], [-87, 52.5, 1], [-85, 45], [-83, 40, 1], [-81, 52], [-77, 66, 1], [-74, 52], [-71, 42, 1], [-64, 30], [-56, -10], [0, -50], [50, -40]],
        under: [[[-99, -16, 1], [-102, 6], [-100, 26], [-96.5, 44], [-92, 62, 1], [-66, 70], [-58, 40], [-62, 0], [-80, -20]]],
        tuftShade: [[[93, -20, 1], [91.5, -34], [89.5, -50], [86, -66, 1], [96, -60], [97, -30]], [[-98, -122.5, 1], [-88, -123.5], [-77, -121.5], [-64, -115.5, 1], [-76, -114], [-87, -110.5, 1], [-92, -110], [-99, -116]], [[-130, -72, 1], [-121, -82.5], [-110.5, -85], [-100, -80.5], [-92, -74, 1], [-101, -73], [-109.5, -68, 1], [-116, -66], [-126, -62]], [[-128, -6, 1], [-124.5, -19.5], [-117, -28.5], [-107, -32], [-99, -28, 1], [-105, -20], [-110, -8, 1], [-116, -6], [-124, -2]], [[-117, 30, 1], [-114.5, 17], [-110, 5], [-101, -3, 1], [-105, 6], [-106, 17, 1], [-107, 24], [-112, 32]]],
        tuftLines: [[[87, -36], [86.5, -50], [83, -64]], [[73.5, -108.5], [70.5, -97], [71.5, -84]], [[32, -128], [48, -113], [58, -95], [62, -76]], [[-24, -135.5], [-42, -131], [-57, -123.5]], [[6.5, -141.5], [4.5, -134], [7, -127]], [[-5, -139.5], [-11, -131], [-13.5, -121]], [[17.5, -138], [23.5, -130.5], [26, -122]], [[-87, -110.5], [-76, -114], [-64, -115.5]], [[-109.5, -68], [-101, -73], [-92, -74]], [[-112, -45], [-104, -52], [-96, -54]], [[-110, -8], [-105, -20], [-99, -28]], [[-106, 17], [-105, 6], [-101, -3]], [[-92, 40], [-93.5, 30], [-92.5, 21]], [[-83, 40], [-84.2, 35], [-84.5, 30]]],
        lights: [[[-58, -110.5, 1], [-73.5, -103.5], [-85.5, -92.5], [-92, -78.5, 1], [-83, -87], [-73, -96.5], [-64, -104.5]], [[-93.5, -70.5, 1], [-97.5, -62.5], [-97.8, -54.5, 1], [-95, -62.5]], [[-49, -107, 1], [-61, -99.5], [-69.5, -90.5, 1], [-63, -94]], [[-46.5, -106, 1], [-51.5, -94], [-53, -78, 1], [-56, -93]], [[-37, -103, 1], [-39, -94], [-39.5, -85, 1], [-41, -94]], [[-23, -109, 1], [-25.5, -93], [-25.5, -73, 1], [-32, -92]], [[-5, -102, 1], [-5.5, -86], [-3.5, -64, 1], [-12, -84]], [[4.5, -99, 1], [6, -90], [7, -81, 1], [3.5, -90]], [[17, -101, 1], [22.5, -89], [24.5, -75, 1], [17.5, -88]], [[36, -96, 1], [41, -87], [43.5, -78, 1], [38.5, -86.5]]],
    };
    const LW = Cel.LINE * 0.9, FW = Cel.FINE * 0.9;   // (RikuFig.draw's weights: the same line as his other close-ups)

    // ------------------------------------------------------------------ the light
    // The column's light as AkaneFig.face lays it on her (its BEAM and beamCol): a paint tinted by
    // its cold light and washed towards its white-violet (the print's finish warms whites and holds
    // blue lowest, so a paint goes bluer before it than looks cold); the shades of it multiplied over
    // that, violet, never brown. He stands back from the column at the top of the bank, so a little
    // less of its wash; what turns away from it is in the night's blue (a deeper violet multiply).
    const BEAM = { tint: [0.8, 0.82, 1.18], white: [215, 212, 255], k: 0.32, shade: [0.8, 0.75, 0.92], night: [0.46, 0.46, 0.66], rim: [248, 245, 255] };
    const beamC = (c, k = BEAM.k) => c.slice(0, 3).map((v, i) => { const m = v * BEAM.tint[i]; return m + (BEAM.white[i] - m) * k; });
    const mulC = (c, m) => c.map((v, i) => v * m[i]);
    const nightC = (c) => mulC(beamC(c, BEAM.k * 0.5), BEAM.night);
    // A paint as RikuFig.draw asks for it (k −1…1: how far the part turns to the light) → its
    // colour: in the column's light where it turns to her, the night's where it turns away (S: the
    // beam's strength). His skin's shade paint is the lit skin: his head's shades are drawn here,
    // and RikuFig.draw's shadow of the jaw on the neck is a top light's, which a light from below
    // does not cast.
    // So with the collar's shade paint: from this low camera the part of the rib we see over his
    // nape is its inside, which faces her (RikuFig.draw shades it as the outside it is the back of).
    const SKIN_SH = P.C(R0.skinShade).slice(0, 3).join(), RIB_SH = P.C(R0.ribShade).slice(0, 3).join();
    const lightOf = (S) => (col, k = 0) => {
        let c = P.C(col).slice(0, 3);
        const key = c.map(Math.round).join();
        if (key === SKIN_SH) c = P.C(R0.skin).slice(0, 3);
        if (key === RIB_SH) return P.mix(nightC(P.C(R0.rib)), mulC(beamC(P.C(R0.rib)), [0.9, 0.9, 0.94]), S);
        return P.mix(nightC(c), beamC(c), S * smooth(-0.3, 0.15, k));
    };
    const toCss = (c) => P.css(c);

    // ------------------------------------------------------------------ the shot's camera and card
    // Him at the origin facing +z (psi 0) and standing; the camera 40° round to his right as the
    // approved face is drawn (so the card faces screen right, as authored), SHOT.d away and
    // SHOT.below his eyes, low on the bank looking up, a long lens (level: verticals stay upright),
    // the near eye's inner corner put at SHOT.at. Her light: from in front of him, down the bank.
    const SHOT = { yaw: 40, d: 2.4, below: 0.62, f: 4560, at: [640, 380], light: [0, -0.5, 1], nod: 0.2 };
    const camF = (C) => { const f = (x, y, z) => { const q = C.P({ x, y, z }); return [q.x, q.y, q.s]; }; f.eye = C.eye; f.fwd = C.fwd; return f; };
    const RIGS = new Map();   // (the camera and the card: a pure function of the shot, worked out once each)
    function rigOf(sh = SHOT, sg = null) {
        const key = JSON.stringify(sh);
        if (RIGS.has(key)) return RIGS.get(key);
        const st = Mob.standFig(0, 0, { psi: 0 }), a = sh.yaw * DEG;
        const base = { ...st, psi: 0, phones: false, walkman: false, bag: false, light: unit(sh.light), nod: sh.nod ?? 0, turn: sh.turn ?? 0, tilt: sh.tilt ?? 0 };
        const K = Mob.rig('riku', (x, y, z) => [x, y, 1], 0, 0, { ...(RikuFig.WALK ?? {}), ...st.walk, psi: 0 }).K, hy = K.head[1] - sh.below;
        const mk = (cx, cy) => P.camera({ eye: [sh.d * Math.sin(a), hy, sh.d * Math.cos(a)], target: [0, hy + (sh.up ?? 0) * sh.d, 0], level: !sh.up, f: sh.f, cx, cy });
        const id = (c) => c;
        let C = mk(720, 540), e = RikuFig.draw(null, camF(C), 0, 0, id, { ...base, camera: C, measure: true }).eye;
        C = mk(720 + sh.at[0] - e[0], 540 + sh.at[1] - e[1]);
        e = RikuFig.draw(null, camF(C), 0, 0, id, { ...base, camera: C, measure: true }).eye;
        // The card: square to the camera at the eye's corner, so a turn and a scale on the screen;
        // its scale and roll read off draw's probe (where the card puts the chin). Without the probe,
        // the camera's scale there and no roll.
        let k = e[2] / 1000, rho = 0, probe = null;
        try { probe = RikuFig.draw(sg, camF(C), 0, 0, id, { ...base, camera: C, probe: true }); } catch (err) { probe = null; }
        if (probe && probe.chin) {
            const v = [probe.chin[0] - e[0], probe.chin[1] - e[1]];
            k = Math.hypot(v[0], v[1]) / Math.hypot(21.5, 81.5);
            rho = Math.atan2(v[1], v[0]) - Math.atan2(81.5, 21.5);
        }
        const CM = [k * Math.cos(rho), k * Math.sin(rho), -k * Math.sin(rho), k * Math.cos(rho), e[0], e[1]];
        const R = { C, cam: camF(C), base, CM, probe, eye: e, k, rho };
        RIGS.set(key, R);
        return R;
    }
    // a scratch canvas the size of the frame, cleared, with g's transform (nothing carried between frames)
    let SCR = null;
    function scratch(g) {
        const cv = g.canvas;
        if (!SCR) SCR = document.createElement('canvas');
        if (SCR.width !== cv.width || SCR.height !== cv.height) { SCR.width = cv.width; SCR.height = cv.height; }
        const x = SCR.getContext('2d');
        x.setTransform(1, 0, 0, 1, 0, 0);
        x.globalCompositeOperation = 'source-over';
        x.globalAlpha = 1;
        x.filter = 'none';
        x.clearRect(0, 0, cv.width, cv.height);
        x.setTransform(g.getTransform());
        return x;
    }
    const pathOf = (spec) => { const p = new Path2D(), q = Cel.path(spec, true); q.forEach((r, i) => (i ? p.lineTo(r[0], r[1]) : p.moveTo(r[0], r[1]))); p.closePath(); return p; };

    // ------------------------------------------------------------------ the hair in the column's wind
    // The air the column pushes out comes up the bank into his face and blows his hair back (to the
    // card's −x, the back of his head) and up. The mass behind his face is the approved one with
    // every point carried along the wind by how far it stands off his skull (its tips the most),
    // each tip fluttering out of step, a new drawing on twos. The fringe is the approved fringe
    // turned up about its roots on the hairline: each lock that hung over his forehead rises from
    // it and sweeps back over his crown, its partings half as deep (lifted hair bunches at the
    // root), so from below we see its underside: in the column's light at the roots, going dark to
    // its tips, which stand up past the top of his head.
    const SKULL = { c: [-18, -52], r: [86, 92] };
    const WIND = [-1, -0.42];
    function carry(p, k, tw, i) {
        const dx = (p[0] - SKULL.c[0]) / SKULL.r[0], dy = (p[1] - SKULL.c[1]) / SKULL.r[1], rr = Math.hypot(dx, dy);
        // (how far it stands off the skull; the lower back's locks go more level, the front's are pressed back)
        const off = Math.max(0, rr - 0.86), tip = p[2] ? 1 : 0, low = smooth(-10, 50, p[1]);
        const w = [WIND[0], WIND[1] * (1 - 0.75 * low)], wl = Math.hypot(w[0], w[1]);
        // (the nape's hair stays down over his nape: the wind lifts it less)
        const amt = k * (100 * off + 24 * tip * (0.6 + 0.4 * smooth(0.6, 1.1, rr))) * (1 - 0.65 * smooth(0, 60, p[1]));
        // the flutter: each tip its own phase, a new drawing every two frames
        const fl = tip ? 0.16 * Math.sin(TAU * (tw * 1.55 + hash(i, 3))) + 0.09 * Math.sin(TAU * (tw * 2.7 + hash(i, 7))) : 0.05 * Math.sin(TAU * (tw * 1.3 + hash(i, 5)));
        const c = Math.cos(fl), s = Math.sin(fl), ux = w[0] / wl, uy = w[1] / wl, vx = ux * c - uy * s, vy = ux * s + uy * c;
        // (the far side, the wind's side, is pressed back flat against his head)
        const press = k * 0.55 * Math.max(0, p[0] - 50) * smooth(10, -30, p[1]);
        const out = [p[0] + vx * amt - press, p[1] + vy * amt];
        return p.length > 2 ? [out[0], out[1], p[2]] : out;
    }
    const carrySpec = (spec, k, tw, seed) => spec.map((p, i) => carry(p, k, tw, i + seed));
    // The hairline the fringe grows from, bared by the wind: from behind the tuft over his ear,
    // round the temple, across the top of his forehead to the far temple. ROOTS is its run over
    // the forehead (x increasing), where the fringe turns up.
    const EDGE = [[-100, -40], [-106, -22, 1], [-92, -25], [-82, -15], [-76, -2, 1], [-69, -14], [-64, -30], [-57, -44], [-45, -55], [-29, -62], [-11, -66], [7, -67], [25, -65], [41, -60], [55, -52], [65, -42], [71, -30], [77, -22, 1], [80, -34]];
    const ROOTS = EDGE.slice(5, 17);
    const rootY = (x) => {
        const R = ROOTS;
        if (x <= R[0][0]) return R[0][1];
        for (let i = 1; i < R.length; i++) if (x <= R[i][0]) return lerp(R[i - 1][1], R[i][1], (x - R[i - 1][0]) / (R[i][0] - R[i - 1][0]));
        return R[R.length - 1][1];
    };
    // The fringe blown back: locks that grow from the hairline, lift off the forehead and stream
    // back over his crown round the skull, ever further off it, their tips past the back of his
    // head. Each lock: [its root's x on the hairline, where its tip points (the angle round the
    // skull's middle, screen degrees: −90 up, ±180 back), how far off the skull its tip stands
    // (in the skull's radii), its half width at the root, how far up it the light on its
    // underside reaches]. Far side first (the near side's are nearer the camera).
    const LOCKS = [
        [74, -104, 1.12, 9, 0.16], [62, -124, 1.2, 11, 0.2], [48, -142, 1.3, 12, 0.13], [33, -156, 1.4, 13, 0.21], [18, -166, 1.5, 13, 0.15],
        [3, -170, 1.74, 13, 0.22], [-12, -181, 1.52, 13, 0.14], [-27, -188, 1.7, 12, 0.2], [-41, -198, 1.46, 12, 0.12], [-53, -204, 1.56, 11, 0.17], [-62, -214, 1.3, 9, 0.11],
    ];
    const toSk = (p) => [(p[0] - SKULL.c[0]) / SKULL.r[0], (p[1] - SKULL.c[1]) / SKULL.r[1]];
    const fromSk = (a, r) => [SKULL.c[0] + SKULL.r[0] * r * Math.cos(a), SKULL.c[1] + SKULL.r[1] * r * Math.sin(a)];
    function lockOf(Lk, i, k, tw) {
        const [rx, a1d, rt, hw, litU] = Lk, root = [rx, rootY(rx)], q = toSk(root), r0 = Math.hypot(q[0], q[1]);
        let a0 = Math.atan2(q[1], q[0]);
        if (a0 > 0.5 * Math.PI) a0 -= TAU;   // (the near temple's: round the back the short way)
        // (each lock's tip its own flutter, a new drawing on twos)
        const fl = 0.06 * Math.sin(TAU * (tw * 1.5 + hash(i, 31))) + 0.03 * Math.sin(TAU * (tw * 2.6 + hash(i, 37)));
        const a1 = lerp(a0, a1d * DEG + fl, k), r1 = lerp(r0, rt * (1 + 0.04 * Math.sin(TAU * (tw * 1.9 + hash(i, 41)))), k), n = 32;
        // its middle: off the forehead first (out from the skull), then round it
        const mid = [];
        for (let j = 0; j <= n; j++) {
            // (the far side's, on the wind's side, lie flat along his head before they lift)
            const u = j / n, ua = smooth(0, 1, Math.min(1, u * 1.15)) * 0.85 + 0.15 * u, hug = smooth(0, 60, rx), ur = (1 - hug) * (1 - (1 - u) ** 2.2) + hug * u ** 1.8;
            mid.push(fromSk(lerp(a0, a1, ua), lerp(r0, r1, ur) + 0.05 * Math.sin(Math.PI * u)));
        }
        mid[0] = root;
        const nrm = mid.map((p, j) => { const a = mid[Math.max(0, j - 1)], b = mid[Math.min(n, j + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dy / l, -dx / l]; });
        // (nrm: to the lock's left as it runs, which on the way back round is in, towards the skull)
        const wd = (u) => hw * (1 - u) ** 0.9 * (1 + 0.35 * Math.sin(Math.PI * Math.min(1, u * 1.8)));
        const side = (s, f = 1) => mid.map((p, j) => [p[0] + s * nrm[j][0] * wd(j / n) * f, p[1] + s * nrm[j][1] * wd(j / n) * f]);
        const outer = side(-1), inner = side(1), tip = mid[n];
        // (its foot on the hairline, both corners on it, so the locks meet the forehead in one line)
        const onH = (p) => [p[0], rootY(p[0]) + 1.5];
        inner[0] = onH(inner[0]); outer[0] = onH(outer[0]);
        const shape = [[...inner[0], 1], ...inner.slice(1, -1), [...tip, 1], ...outer.slice(1, -1).reverse(), [...outer[0], 1], [...onH([rx, 0]), 0]];
        // the underside in the light: along its inner edge, from the root up to litU of it
        const m = Math.max(3, Math.round(litU * n)), lit = [], litIn = [];
        for (let j = 0; j <= m; j++) { lit.push(inner[j]); const f = 1 - 1.5 * (1 - j / m) ** 0.8; litIn.push([mid[j][0] + nrm[j][0] * wd(j / n) * f, mid[j][1] + nrm[j][1] * wd(j / n) * f]); }
        // the night sky's blue on it across his crown: a stretch of the lock across its whole width,
        // pointed at both ends (the outer edge's run longer than the inner's), so the locks' stretches
        // make one jagged band round his head
        const u0 = 0.4 + 0.05 * hash(i, 43), u1 = 0.56 + 0.06 * hash(i, 47), J = (u) => Math.round(u * n);
        const sh = outer.slice(J(u0), J(u1) + 1), shIn = inner.slice(J(u0 + 0.05), J(u1 - 0.04) + 1).reverse();
        return { shape, lit: [[...lit[0], 1], ...lit.slice(1), ...litIn.reverse().slice(0, -1)], sheen: [[...sh[0], 1], ...sh.slice(1, -1), [...sh[sh.length - 1], 1], ...shIn], mid, outer };
    }
    // A few loose strands torn off the crown by the wind, thin and long, streaming back past the
    // head: [root x, y on the crown, their way (degrees), length, how much they bow], each
    // whipping on twos out of step with the others.
    const WISPS = [[-30, -146, -168, 62, 0.25], [-58, -136, -176, 54, -0.2], [-80, -118, -186, 48, 0.3], [6, -150, -160, 44, -0.25]];
    function wispOf(Wp, i, k, tw) {
        const [x, y, a0, ln0, bow] = Wp, a = (a0 + 7 * Math.sin(TAU * (tw * 1.6 + hash(i, 71))) + 4 * Math.sin(TAU * (tw * 2.8 + hash(i, 73)))) * DEG, ln = ln0 * k;
        const b = bow * (1 + 0.5 * Math.sin(TAU * (tw * 2.1 + hash(i, 79)))), pts = [];
        for (let j = 0; j <= 8; j++) { const u = j / 8, d = ln * u, side = b * ln * 0.35 * Math.sin(Math.PI * u) * (0.6 + 0.4 * u); pts.push([x + Math.cos(a) * d - Math.sin(a) * side, y + Math.sin(a) * d + Math.cos(a) * side]); }
        return pts;
    }
    // the whole hair at one drawing
    function gustOf(k, tw) {
        const H = HEAD, cm = (s, sd) => carrySpec(s, k, tw, sd);
        const capTop = cm(H.capTop.map((p) => [p[0], p[1], 1]), 200);
        // (the edge's tips over the ear and at the far temple flutter too)
        const edge = EDGE.map((p, i) => (p[2] ? [p[0] + 2.5 * Math.sin(TAU * (tw * 1.7 + hash(i, 21))), p[1] - 2 * Math.abs(Math.sin(TAU * (tw * 1.7 + hash(i, 21)))), 1] : p));
        return {
            mass: cm(H.mass, 0), under: H.under.map((s, j) => cm(s, 300 + j * 20)), tuftShade: H.tuftShade.map((s, j) => cm(s, 400 + j * 20)),
            tuftLines: H.tuftLines.map((s, j) => cm(s, 600 + j * 10)), lights: H.lights.map((s, j) => cm(s, 800 + j * 10)),
            cap: [...capTop, ...edge], edge,
            locks: LOCKS.map((Lk, i) => lockOf(Lk, i, k, tw)), wisps: WISPS.map((Wp, i) => wispOf(Wp, i, k, tw)),
        };
    }

    // ------------------------------------------------------------------ his face lit from below
    // The shades of a light from below and in front (to screen right): the top of the forehead
    // under the hairline turns up, away from it; the near side of the face, from the temple down
    // past the ear to the jaw's corner, turns away from her; the ear's bowl; the nose's shadow
    // thrown up the near side of the bridge. Its lights on what faces down: the lower lip, the
    // nose's underside, a rim along the jaw and chin (seen from below), each brow's lower edge.
    const LIT = {
        forehead: [[-66, -44, 1], [-56, -50], [-44, -59], [-28, -65], [-10, -69], [8, -70], [26, -68], [42, -63], [56, -55], [67, -45], [74, -32, 1], [70, -26], [62, -38], [50, -46], [36, -51], [20, -54], [4, -55.5], [-12, -54.5], [-28, -51.5], [-42, -46], [-54, -38], [-63, -30, 1]],
        // (the side of his face turned away from her light, which is below and to screen right: a
        // crescent up the near cheek and temple, thinning across the top of his forehead)
        near: [[-46, 52, 1], [-54, 39], [-57.5, 22], [-58.5, 4], [-56.5, -15], [-50.5, -31], [-40, -45.5], [-24, -56], [-6, -62], [14, -65.5], [34, -65.5, 1], [40, -90], [-40, -90], [-82, -40], [-80, 20], [-66, 52]],
        ear: [[-66, 4, 1], [-73, -5], [-83, 0], [-87, 16], [-84, 27, 1], [-79, 20], [-76, 10], [-70, 6]],
        nose: [[26.8, 31, 1], [22.5, 20], [17.5, 6], [14.5, -4, 1], [18.6, 8], [22.4, 19.5], [25.2, 27]],
        noseLit: [[28.2, 42.6, 1], [31.5, 41.6], [33, 42.8, 1], [30, 44.4]],
        chin: [[-40, 61, 1], [-24, 68.8], [-6, 76.6], [12, 81.1], [21.5, 82.1], [31, 79.1], [41.5, 70.6], [50.5, 59.5, 1], [39, 66], [29.4, 72.4], [21.5, 75.2], [12.4, 74.4], [-5, 70.2], [-22, 63.4]],
    };
    // the eye wide in wonder: the upper lid and its crease lifted in the middle, the light the
    // column throws in it from below (the small light low in the iris, made bigger)
    const wideOf = (E, up = 2.6) => {
        const lift = (s) => s.map((p, i) => [p[0], p[1] - up * Math.sin((Math.PI * i) / (s.length - 1)), p[2]]);
        return { ...E, upper: lift(E.upper), crease: lift(E.crease), lights: E.lights.map((h, i) => (i === 1 ? { ...h, rx: h.rx * 1.45, ry: h.ry * 1.35, x: h.x + 0.5, y: h.y - 0.8 } : h)) };
    };
    const PARTED = [[12.6, 60.6, 1], [17.5, 61.2], [22.8, 60.2, 1], [20.4, 62.7], [17.4, 63.3], [14.6, 62.6]];
    function headPaints(S) {
        const C = (h) => P.C(h).slice(0, 3), lit = (h) => beamC(C(h)), nt = (h) => nightC(C(h)), skin = lit(R0.skin);
        const eye = Object.fromEntries(Object.entries(R0).filter(([, v]) => typeof v === 'string' && v[0] === '#').map(([n, v]) => [n, toCss(lit(v))]));
        const under = P.mix(nt(R0.hairLight), P.mix(lit(R0.hairLight), BEAM.white, 0.12), S), underHi = P.mix(nt(R0.hairLight), P.mix(lit(R0.hairLight), BEAM.rim, 0.3), S);
        return {
            ink: toCss(P.mix(C(Cel.INK), lightOf(S)(C(Cel.INK), 0), 0.5)), hl: toCss(C(R0.hairLine)),
            // the skin in the light; its shades multiplied violet (hers); its lights towards the beam's white
            skin: toCss(skin), skinSh: toCss(mulC(skin, [0.7, 0.66, 0.86])), skinDeep: toCss(mulC(mulC(skin, BEAM.shade), [0.9, 0.88, 0.96])), skinLt: toCss(P.mix(skin, BEAM.rim, 0.75 * S)),
            // the hair in the night (the crown, the mass), its light band the night sky's blue on it;
            // what faces down in the column's light (the fringe's underside, the locks' lower edges)
            hair: toCss(nt(R0.hair)), hairDk: toCss(mulC(nt(R0.hair), [0.7, 0.7, 0.8])), sheen: toCss(P.mix(nt(R0.hairLight), [78, 86, 136], 0.8)),
            under: toCss(under), underHi: toCss(underHi), underLine: toCss(P.mix(under, C(R0.hairLine), 0.55)),
            brow: toCss(nt(R0.hairDark)), browLit: toCss(P.mix(under, BEAM.rim, 0.1)),
            mouth: toCss(lit(R0.mouth)), mouthDk: toCss(mulC(lit(R0.mouthDark), BEAM.shade)), lip: toCss(P.mix(lit(R0.mouth), BEAM.rim, 0.35)),
            eye,
        };
    }
    function faceSkin(g, PA) {
        const ln = { w: LW, color: PA.ink };
        // (the ear and the face with RikuFig.draw's own seeds: their lines fall on its lines exactly)
        Cel.piece(g, { shape: HEAD.ear, fill: PA.skin, line: ln, seed: 'er', shade: [[LIT.ear, PA.skinSh]] });
        HEAD.earIn.forEach((sp, i) => Cel.line(g, sp, { w: FW, color: PA.ink, seed: 'ei' + i, taper: [[0.2, 0.35], [0.3, 0.3], [0.1, 0.6], [0.2, 0.4]][i], tip: 0.12 }));
        Cel.piece(g, { shape: HEAD.face, fill: PA.skin, line: ln, seed: 'fc', shade: [[LIT.near, PA.skinSh], [LIT.nose, PA.skinSh], [LIT.chin, PA.skinLt], [LIT.noseLit, PA.skinLt]] });
    }
    function faceFeatures(g, PA, F) {
        // the brows lifted (wonder), each with its lower edge in the light
        for (const E of [HEAD.far, HEAD.near]) {
            const b = Cel.move(E.brow, 0, F.brow);
            Cel.line(g, b, { wLocal: Math.max(Cel.local(g, Cel.LINE), E.browW), profile: browW, color: PA.brow, seed: 'bw', taper: [0.1, 0.3], tip: 0.18, press: 0.05 });
            Cel.line(g, b.slice(0, -1).map((p) => [p[0], p[1] + E.browW * 0.36]), { wLocal: E.browW * 0.26, profile: browW, color: PA.browLit, seed: 'bwl', taper: [0.25, 0.4], tip: 0.1, press: 0 });
        }
        Cel.line(g, HEAD.nose, { w: Cel.FINE, color: PA.ink, seed: 'ns', taper: [0.45, 0.25], tip: 0.2 });
        // the lips parted: the approved mouth's line, a little dark opening under its middle, the
        // lower lip's tick
        Cel.piece(g, { shape: PARTED, fill: PA.mouthDk, line: { w: Cel.FINE * 0.6, color: PA.mouthDk }, seed: 'mp' });
        Cel.line(g, HEAD.mouth.soft, { w: Cel.FINE, color: PA.ink, seed: 'ms', taper: [0.4, 0.3], tip: 0.2 });
        Cel.line(g, HEAD.mouth.lip, { w: Cel.FINE * 0.8, color: PA.ink, seed: 'ml', taper: [0.4, 0.4], tip: 0.15 });
        const look = F.look, es = { noBrow: true, open: 1, wide: F.wide, lightT: F.lightT };
        Cel.eye(g, { ...wideOf(HEAD.far, 2.2), col: PA.eye }, { ...es, look: [look[0] * 0.7, look[1]] });
        Cel.eye(g, { ...wideOf(HEAD.near), col: PA.eye }, { ...es, look });
    }
    // the mass behind his face: the night's black, the approved inner shades, and along every lower
    // edge of it (the locks' undersides, streaming back) a band of the column's light
    function hairBack(g, PA, G) {
        Cel.piece(g, { shape: G.mass, fill: PA.hair, line: { w: LW, color: PA.ink }, seed: 'rcm', shade: G.under.map((s) => [s, PA.hairDk]) });
        Cel.within(g, G.mass, () => {
            G.tuftShade.forEach((s) => Cel.fill(g, s, PA.hairDk));
            // (on the locks low at the back of his head, round his nape)
            Cel.within(g, [[-200, -20], [60, -20], [60, 140], [-200, 140]], () => {
                g.save(); Cel.fill(g, G.mass, PA.under); g.translate(1, -5); Cel.fill(g, G.mass, PA.hair); g.restore();
                G.tuftShade.forEach((s) => { g.save(); g.translate(1, -5); Cel.fill(g, s, PA.hairDk); g.restore(); });
            });
        });
    }
    function hairFront(g, PA, G) {
        // the crown in the night: its fill, the night sky's blue band on it, its strands
        Cel.fill(g, G.cap, PA.hair);
        Cel.within(g, G.cap, () => G.lights.forEach((l) => Cel.fill(g, l, PA.sheen)));
        Cel.within(g, G.mass, () => G.tuftLines.forEach((sp, i) => Cel.line(g, sp, { w: FW, color: PA.hl, seed: 'tl' + i, taper: [0.02, 0.7], tip: 0.5 })));
        // the fringe blown back, far side first: each lock its body, its underside lit at the root,
        // the sky's blue along its top, its line (the hair's own where it lies on hair)
        for (const [i, Lk] of G.locks.entries()) {
            Cel.fill(g, Lk.shape, PA.hair);
            Cel.within(g, Lk.shape, () => { Cel.fill(g, Lk.lit, PA.under); Cel.fill(g, Lk.sheen, PA.sheen); });
            Cel.line(g, Lk.shape, { w: FW, color: PA.hl, seed: 'lk' + i, closed: true, taper: [0.05, 0.05] });
        }
        // the loose strands (a hair's width that tapers to nothing, the trace line's own paint)
        G.wisps.forEach((sp, i) => Cel.line(g, sp, { w: LW * 1.25, color: PA.ink, seed: 'ws' + i, taper: [0.15, 0.9], tip: 0.05, press: 0 }));
        // their outer edge against the sky: the trace line
        G.locks.forEach((Lk, i) => Cel.line(g, Lk.outer.slice(Math.round(Lk.outer.length * 0.25)), { w: LW, color: PA.ink, seed: 'lo' + i, taper: [0.5, 0.05], tip: 0.3 }));
        // the hairline against his forehead
        const e = G.edge, n = e.length;
        Cel.line(g, e.slice(0, 3), { w: LW, color: PA.hl, seed: 'fra' });
        Cel.line(g, e.slice(2, n - 1), { w: LW, color: PA.ink, seed: 'fr' });
        Cel.line(g, e.slice(n - 2), { w: LW, color: PA.hl, seed: 'frb' });
    }
    // RikuFig.draw's own hair cut out of its picture (the cap with its fringe, the mass), a little
    // wider than its line so none of its ink is left
    function cutHair(sg, CM) {
        sg.save();
        sg.transform(...CM);
        sg.globalCompositeOperation = 'destination-out';
        sg.lineJoin = 'round';
        sg.lineWidth = (LW * 1.6) / Math.hypot(CM[0], CM[1]);
        for (const spec of [HEAD.mass, [...HEAD.capTop.map((p) => [p[0], p[1], 1]), ...HEAD.fringe]]) { const p = pathOf(spec); sg.fill(p); sg.stroke(p); }
        sg.restore();
    }

    /** Bars 96–97: his face lit by her from below the bank, his hair blown back. */
    function faceLit(g, env, t, o = {}) {
        const ev = o.events ?? {}, tw = twos(t), S = clamp((ev.beam ?? 1) * 0.6 + 0.4);
        if (o.back) o.back(g);
        const R = rigOf(o.shot ?? SHOT), L = lightOf(S), PA = headPaints(S), G = gustOf(o.wind ?? 1, tw);
        g.save();
        if (o.flip) { g.translate(1440, 0); g.scale(-1, 1); }
        // the hair behind his face
        g.save(); g.transform(...R.CM); hairBack(g, PA, G); g.restore();
        // his body, from RikuFig.draw on a scratch canvas, its own hair cut out of it
        const sg = scratch(g);
        RikuFig.draw(sg, R.cam, 0, 0, L, { ...R.base, camera: R.C, face: { look: [5, 3] } });
        cutHair(sg, R.CM);
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(SCR, 0, 0); g.restore();
        // his face over its face, the features, the hair over his forehead
        g.save(); g.transform(...R.CM);
        faceSkin(g, PA);
        faceFeatures(g, PA, { look: [4.5, 3.2], wide: 0.55, brow: -4.5, lightT: t });
        hairFront(g, PA, G);
        g.restore();
        g.restore();
        return R.C;
    }

    // ------------------------------------------------------------------ his eyes, the aurora in them
    // The same card, square to the camera and level, 11.5 px a millimetre: from his brows to the
    // top of his nose across the frame, both eyes in it (ECU.c: the card's point at the frame's
    // middle), the camera easing in 3 % over the shot, on twos. He looks up at the sky, eyes wide.
    const ECU = { s: 11.5, c: [6, -6], push: 0.03, look: [1.5, -3.8], wide: 0.45, brow: -3 };
    // The fringe at rest after the gust, its locks still lifted half of the way they hang and
    // stirring, a new drawing on twos: their tips over his brows, his eyes clear.
    const FR = HEAD.fringe;
    function fringeRest(tw) {
        return FR.map((p, i) => {
            const d = Math.max(0, p[1] - rootY(p[0])), st = p[2] ? 1.2 * Math.sin(TAU * (tw * 0.9 + hash(i, 61))) : 0.4 * Math.sin(TAU * (tw * 0.7 + hash(i, 67)));
            const q = [p[0] - 0.12 * d + st, p[1] - 0.5 * d - Math.abs(st) * 0.5];
            return p[2] ? [...q, 1] : q;
        });
    }
    // the town's roofline as his eye gives it back, under the curtains: across the reflection, as a
    // fraction of its width → its height above the horizon (fractions of the reflection's height)
    const ROOFS = [[0, 0.06], [0.08, 0.06], [0.1, 0.13], [0.2, 0.13], [0.22, 0.09], [0.3, 0.09], [0.31, 0.21], [0.35, 0.21], [0.36, 0.11], [0.47, 0.11], [0.5, 0.16], [0.53, 0.11], [0.62, 0.11], [0.63, 0.08], [0.72, 0.08], [0.74, 0.15], [0.81, 0.15], [0.82, 0.07], [1, 0.07]];
    const WINS = [[0.05, 0.03], [0.14, 0.07], [0.17, 0.04], [0.33, 0.16], [0.33, 0.1], [0.4, 0.06], [0.44, 0.04], [0.57, 0.06], [0.67, 0.04], [0.77, 0.1], [0.79, 0.05], [0.9, 0.03]];
    function eyePaints(t, k, S) {
        const AL = typeof SkyEv !== 'undefined' && SkyEv.auroraLight ? SkyEv.auroraLight(t, k) : null;
        const C = (h) => P.C(h).slice(0, 3), base = (h) => P.mix(nightC(C(h)), beamC(C(h)), 0.4 + 0.15 * S);
        const tint = (c, kk) => (AL ? P.C(AL.tint(c, kk)).slice(0, 3) : c), paint = (h, kk = -0.3) => toCss(tint(base(h), kk));
        // (his skin as the close-up under the column has it (the column is still down behind him),
        // the aurora's green over what faces up: his brow ridge and forehead)
        const skin0 = mulC(beamC(C(R0.skin)), [0.97, 0.96, 0.98]), skin = tint(skin0, -1);
        // (the eyes' paints brighter than the skin's: the white and the iris give back the sky's light)
        const eye = Object.fromEntries(Object.entries(R0).filter(([, v]) => typeof v === 'string' && v[0] === '#').map(([n, v]) => [n, toCss(tint(n === 'white' ? P.mix(beamC(C(v)), [236, 238, 252], 0.45) : P.mix(beamC(C(v)), nightC(C(v)), 0.22), 0.3))]));
        return {
            ink: toCss(P.mix(C(Cel.INK), nightC(C(Cel.INK)), 0.15)), hl: toCss(C(R0.hairLine)),
            skin: toCss(skin), top: toCss(P.mix(skin, tint(skin0, 1), 0.55)), socket: toCss(mulC(skin, [0.9, 0.88, 0.94])),
            hair: toCss(nightC(C(R0.hair))), hairLt: toCss(tint(P.mix(nightC(C(R0.hairLight)), [70, 80, 120], 0.5), 1)), brow: toCss(nightC(C(R0.hairDark))), browHair: toCss(P.mix(nightC(C(R0.hairLight)), [92, 98, 138], 0.7)),
            eye, win: 'rgba(255, 214, 150, 0.85)', AL,
        };
    }
    // One eye at full detail: the white with the lid's shadow, the iris with its fibres and the
    // pupil's ring, the sky given back in it (refl), the lights (the curtains in them too), the lash
    // with its teeth at the outer corner, the lower lid's line, the crease.
    function eyeECU(g, E, st, PA, refl) {
        const C = PA.eye, upper = E.upper, look = st.look, I = E.iris, kI = 1 - 0.1 * st.wide;
        const hole = [...upper.map((p) => [p[0], p[1]]), ...[...E.lower].reverse().slice(1, -1).map((p) => [p[0], p[1]])];
        hole[0][2] = 1; hole[upper.length - 1][2] = 1;
        // (the reflection and the lights stay under the lash's line: the hole with its top let down)
        const inner = [...upper.map((p, i) => [p[0], p[1] + (i && i < upper.length - 1 ? E.lashW * 0.42 : 0)]), ...[...E.lower].reverse().slice(1, -1).map((p) => [p[0], p[1] - 0.5])];
        inner[0][2] = 1; inner[upper.length - 1][2] = 1;
        const ix = I.x + look[0], iy = I.y + look[1], rx = I.rx * kI, ry = I.ry * kI, irisSpec = Cel.ellipse(ix, iy, rx, ry, 0, 18);
        Cel.fill(g, hole, C.white);
        Cel.within(g, hole, () => {
            Cel.fill(g, [...upper.map((p) => [p[0], p[1] - 30]), ...upper.map((p) => [p[0], p[1] + E.shadow * 1.3]).reverse()], C.whiteShade);
            Cel.fill(g, irisSpec, C.iris);
            Cel.within(g, irisSpec, () => {
                Cel.fill(g, Cel.ellipse(ix, iy - ry * 0.62, rx * 1.25, ry * 0.95, 0, 16), C.irisDark);
                Cel.fill(g, Cel.ellipse(ix + rx * 0.05, iy + ry * 0.66, rx * 0.78, ry * 0.36, 0, 14), C.irisLight);
                // the fibres fanning out from the pupil, the pale ring round it, the pupil
                const r = Motion.rng('ecu-iris' + I.x), N = 46, pk = 1 - 0.3 * st.wide;
                for (let i = 0; i < N; i++) {
                    const a = (i / N) * TAU + (r() - 0.5) * 0.1, c = Math.cos(a), sn = Math.sin(a), r0 = 0.5 + r() * 0.1, r1 = 0.78 + r() * 0.17;
                    g.globalAlpha = sn < 0.2 ? 0.4 : 0.7;
                    Cel.line(g, [[ix + c * rx * r0, iy + sn * ry * r0], [ix + c * rx * r1, iy + sn * ry * r1]], { w: Cel.FINE * 0.75, color: sn < 0.2 ? C.pupil : C.iris, press: 0, taper: [0.3, 0.5], tip: 0.2, seed: 'eir' + i });
                }
                g.globalAlpha = 1;
                const P0 = E.pupil;
                Cel.line(g, Cel.ellipse(ix, iy + ry * 0.02, rx * (P0.rx + 0.08) * pk, ry * (P0.ry + 0.08) * pk, 0, 16), { closed: true, w: Cel.FINE * 1.3, color: C.irisLight, press: 0, seed: 'epr' });
                Cel.fill(g, Cel.ellipse(ix, iy + ry * 0.02, rx * P0.rx * pk, ry * P0.ry * pk, 0, 14), C.pupil);
            });
            Cel.line(g, irisSpec, { closed: true, w: Cel.FINE * 1.8, color: C.ring, press: 0, seed: 'eiris' });
        });
        // the sky in it: within the iris, under the lash
        Cel.within(g, inner, () => Cel.within(g, irisSpec, () => {
            refl(ix, iy, rx, ry, null);
            // (the pupil stays the darkest thing in it: the sky over it at half)
            const pk = 1 - 0.3 * st.wide;
            g.globalAlpha = 0.55; Cel.fill(g, Cel.ellipse(ix, iy + ry * 0.02, rx * E.pupil.rx * pk, ry * E.pupil.ry * pk, 0, 14), C.pupil); g.globalAlpha = 1;
        }));
        // the lights, the curtains in them too
        Cel.within(g, inner, () => E.lights.forEach((h, i) => {
            const tw = 1 + 0.07 * Math.sin(twos(st.lightT) * 9 + i * 2.1), L = Cel.ellipse(ix + h.x, iy + h.y, h.rx * tw, h.ry * tw, h.rot ?? 0, 14);
            Cel.fill(g, L, '#ffffff');
            if (i === 0) Cel.within(g, L, () => refl(ix + h.x, iy + h.y, h.rx * tw, h.ry * tw, 'multiply'));
        }));
        if (E.lowerLine) Cel.line(g, E.lowerLine, { w: Cel.FINE, color: PA.ink, seed: 'elo', taper: [0.3, 0.25], tip: 0.2 });
        Cel.line(g, upper, { w: Cel.LINE, wLocal: Math.max(Cel.local(g, Cel.LINE * 1.3), E.lashW), profile: E.lash, color: PA.ink, seed: 'elash', taper: [0.1, 0.06], tip: 0.35, press: 0.05 });
        // the lash's teeth along its outer third (a boy's: short), the corner's flick
        const up = Cel.path(upper), dir = Math.sign(upper[upper.length - 1][0] - upper[0][0]);
        for (const [u, h] of [[0.6, 1.6], [0.7, 2.2], [0.79, 2.6], [0.87, 2.6], [0.94, 2]]) {
            const q = Cel.along(up, u), [x, y] = q; let nx = q[2], ny = q[3];
            if ((x - I.x) * nx + (y - I.y) * ny < 0) { nx = -nx; ny = -ny; }
            Cel.fill(g, [[x - dir * 1.3, y + ny * 0.3, 1], [x + nx * h + dir * h * 0.6, y + ny * h, 1], [x + dir * 1.3, y + ny * 0.3, 1]], PA.ink);
        }
        if (E.crease) Cel.line(g, E.crease, { w: Cel.FINE, color: PA.ink, seed: 'ecr', taper: [0.3, 0.3], tip: 0.2 });
    }
    // a brow at full detail: its body, the hairs in it (lighter strokes along its growth, from the
    // inner end out), a few loose hairs past its edges
    function browECU(g, E, PA, dy, side) {
        const b = Cel.move(E.brow, 0, dy), path = Cel.path(b), r = Motion.rng('ecu-brow' + side);
        Cel.line(g, b, { wLocal: E.browW, profile: browW, color: PA.brow, seed: 'ebw' + side, taper: [0.1, 0.3], tip: 0.18, press: 0.05 });
        for (let i = 0; i < 26; i++) {
            const u = 0.04 + (i / 26) * 0.9, q = Cel.along(path, u), w = E.browW * browW(u), off = (r() - 0.5) * w * 0.7;
            const tx = q[2], ty = q[3], nx = -ty, ny = tx, ln = 2.4 + r() * 2.2, ang = 0.35;
            const p0 = [q[0] + nx * off - tx * ln * 0.5, q[1] + ny * off - ty * ln * 0.5], p1 = [p0[0] + (tx * Math.cos(ang) - ty * Math.sin(ang) * Math.sign(off || 1)) * ln, p0[1] + (ty * Math.cos(ang) + tx * Math.sin(ang) * Math.sign(off || 1)) * ln];
            Cel.line(g, [p0, p1], { w: Cel.FINE * 0.6, color: PA.browHair, seed: 'ebh' + side + i, taper: [0.2, 0.7], tip: 0.2, press: 0 });
        }
        for (const [u, s] of [[0.12, 1], [0.3, -1], [0.55, 1], [0.74, -1]]) {
            const q = Cel.along(path, u), nx = -q[3] * s, ny = q[2] * s, w = E.browW * browW(u) * 0.5;
            Cel.line(g, [[q[0] + nx * w * 0.6, q[1] + ny * w * 0.6], [q[0] + nx * (w + 1.6) + q[2] * 2.2, q[1] + ny * (w + 1.6) + q[3] * 2.2]], { w: Cel.FINE * 0.55, color: PA.brow, seed: 'ebl' + side + u, taper: [0.1, 0.8], tip: 0.2, press: 0 });
        }
    }
    /** Bar 103's second half: the aurora in his eyes. */
    function eyesClose(g, env, t, o = {}) {
        const ev = o.events ?? {}, k = o.mirror === false ? 0 : clamp(ev.aurora ?? 1), S = clamp(ev.beam ?? 0), tw = twos(t);
        const t0 = o.from ?? (typeof Song !== 'undefined' && Song.B ? Song.B(103) + (Song.B(104) - Song.B(103)) / 2 : t), u = clamp((tw - t0) / 0.8);
        const s = ECU.s * (1 + ECU.push * smooth(0, 1, u)), PA = eyePaints(t, k, S), W = 1440, H = 1080;
        // a slow blink on twos (o.blink: the second it starts): down in four drawings, up in six
        const bk = o.blink == null ? 0 : (() => { const q = tw - o.blink; return q < 0 ? 0 : q < 0.17 ? q / 0.17 : q < 0.42 ? 1 - (q - 0.17) / 0.25 : 0; })();
        g.save();
        g.fillStyle = PA.skin; g.fillRect(0, 0, W, H);
        g.translate(W / 2, H / 2); g.scale(s, s); g.translate(-ECU.c[0], -ECU.c[1]);
        // the skin (the aurora's green on it, faint): under each brow the socket in a little shade,
        // from the brow down to the lid's crease; the near side turning away
        Cel.fill(g, HEAD.face, PA.skin);
        Cel.within(g, HEAD.face, () => {
            // (the top: from just over the brows, following them)
            const ridge = [...Cel.move(HEAD.near.brow, 0, ECU.brow - 4.5)].reverse().concat(Cel.move(HEAD.far.brow, 0, ECU.brow - 4.5));
            Cel.fill(g, [...ridge, [90, -130], [-90, -130]], PA.top);
            for (const E of [HEAD.near, HEAD.far]) {
                const b = Cel.move(E.brow, 0, ECU.brow + E.browW * 0.3), cr = E.crease.map((p) => [p[0], p[1] - 3]);
                const lo = b[0][0] > b[b.length - 1][0] ? cr : [...cr].reverse();
                Cel.fill(g, [[...b[0], 1], ...b.slice(1, -1), [...b[b.length - 1], 1], ...(lo[0][0] < lo[lo.length - 1][0] === b[0][0] < b[b.length - 1][0] ? [...lo].reverse() : lo)], PA.socket);
            }
            Cel.fill(g, LIT.near, PA.socket);
        });
        // the brows, a little raised
        browECU(g, HEAD.far, PA, ECU.brow, 'f');
        browECU(g, HEAD.near, PA, ECU.brow, 'n');
        Cel.line(g, HEAD.nose, { w: Cel.FINE, color: PA.ink, seed: 'ens', taper: [0.45, 0.25], tip: 0.2 });
        // the sky in an iris: the curtains above the town's roofline, mirrored left to right as a
        // cornea gives them back (upright, small), the roofs dark (the iris itself), a few windows;
        // op 'multiply': into a light (its white takes the curtains' colours)
        const refl = (cx, cy, rx, ry, op) => {
            if (!(k > 0.001) || typeof SkyEv === 'undefined') return;
            const x0 = cx - rx * 1.1, w = rx * 2.2, yT = cy - ry * 1.05, yH = cy + ry * (op ? 0.5 : 0.3), h = yH - yT;
            g.save();
            g.translate(cx, 0); g.scale(-1, 1); g.translate(-cx, 0);
            const roof = [...ROOFS.map(([fx, fh]) => [x0 + fx * w, yH - fh * h]), [x0 + w, yT - 1], [x0, yT - 1]];
            Cel.within(g, roof, () => SkyEv.auroraPatch(g, x0, yT, w, h, t, k, { op: op ?? 'lighter', az: o.az, a: op ? 1 : 1.7 }));
            if (!op) for (const [fx, fy] of WINS) Cel.fill(g, Cel.ellipse(x0 + fx * w, yH - fy * h, Math.max(0.18, rx * 0.025), Math.max(0.15, rx * 0.02), 0, 6), PA.win);
            g.restore();
        };
        const look = ECU.look, es = { wide: ECU.wide, lightT: t };
        const shut = (E) => (bk > 0 ? { ...E, upper: E.upper.map((p, i) => [p[0], lerp(p[1], E.shut[i][1], bk)]) } : E);
        for (const [E, lk, sd] of [[HEAD.far, [look[0] * 0.7, look[1]], 'f'], [HEAD.near, look, 'n']]) {
            const Ew = shut(wideOf(E, sd === 'f' ? 2.2 : 2.6));
            if (bk < 0.85) eyeECU(g, Ew, { ...es, look: lk }, PA, refl);
            else Cel.line(g, Ew.upper, { w: Cel.LINE, wLocal: E.lashW, profile: E.lash, color: PA.ink, seed: 'eshut' + sd, taper: [0.1, 0.06], tip: 0.35 });
        }
        // the fringe over his brows, its tips stirring
        const fr = fringeRest(tw), cap = [...HEAD.capTop.map((p) => [p[0], p[1], 1]), ...fr];
        Cel.fill(g, cap, PA.hair);
        Cel.within(g, cap, () => HEAD.strands.forEach((sp, i) => Cel.line(g, sp, { w: Cel.FINE * 0.9, color: PA.hairLt, seed: 'est' + i, taper: [0.2, 0.6], tip: 0.3 })));
        Cel.line(g, fr, { w: Cel.LINE, color: PA.ink, seed: 'efr', taper: [0.05, 0.05] });
        g.restore();
    }

    RikuFig.faceLit = faceLit;
    RikuFig.eyesClose = eyesClose;
    RikuFig.SKY_REFL = { ROOFS, WINS };   // (the town's roofline an eye gives back under the sky: the traced close-up's irises take it too)
    RikuFig.CLOSE_LIT = SHOT;
})();
