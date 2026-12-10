// i-ran · the level crossing, the night road and the convenience store's front, painted as a
// 1990s anime background. Global: Crossing. Needs CelPaint, CelFilm, Song, sets/sky.js (Sky),
// sets/konbini.js (Konbini), sets/avenue.js (Avenue: its kit) and sets/road.js (Road) loaded first;
// cast/walkman.js (Walkman) for the walkman dropped on the mat and lying on the pavement (without
// it, the headphones alone); cast/gull.js (Gull) lends the outro's gull its paints (it is drawn
// here, near, flying in and standing, and has its own copy of them).
//
// One plan in metres seen by all its cameras, as sets/town.js and sets/konbini.js are: the station
// road, the railway, the houses, the poles and the store are the same in every view. The station
// road is sets/road.js's: its houses, its little station, its poles and its ground are painted by
// road.js into our cameras, and so are the houses beyond the crossing (its painters are lent our
// lots), so that the two sets cannot be told apart. The night is painted with road.js's light
// and then graded (nightGrade; its targets are asked of the 'print' look, see LOOK): each night painting's values are spread,
// its local detail pushed out, and mapped onto a ramp of target colours (deep indigo in the
// recesses, blue-violet walls, lilac where light falls) keeping half of each paint's own colour;
// what is bright (lit windows, lamps, signs, the store) keeps its own colour. The sky is drawn in
// target colours too (indigo overhead, violet, a low pink-violet band, the town's warm glow).
// Live drawings and figures take the same grade per colour (nightCol, inside under() and the
// live toolkit), so that they sit in the paintings.
//
// THE PLAN (the road's frame, as the road and the avenue use it: x across the road, y up, z
// along it; the avenue's near mouth is z = 0, the road runs towards −z):
//   the station road: road.js's (asphalt between white edge lines at ±2.95, the gutter's lids to
//     ±3.6, the lots from ±3.6), houses both sides to the T at z = −197. Walking towards −z,
//     x > 0 is the walker's left (the station's side; the camera is left-handed) and Riku keeps
//     to x = −0.6; traffic keeps left, so the stop line before the crossing is on x > 0
//   the railway: two tracks along x, centres z −118.25 and −121.75 (narrow gauge), on ballast
//     from z −123.7 to −116.3, a deck of concrete panels where the road crosses; overhead wires.
//     The little station is road.js's (on x > 0 at z −88…−97.5, its front to the road); beside
//     the crossing only its platform's end: the platform along the far track from x 5.6 to 92,
//     its ramp down to the road, its fences, a lamp and the name board
//   the crossing: an alarm on each corner (GATE): the X sign, two red lamps in their hoods that
//     blink in turn, a bell, the arrows; a barrier beside each, its striped arm across its half
//     of the road (the far ones on z −115.6, Riku's at x = −4.25 across his path; ours on
//     z −124.4); floodlights on A (his) and C (ours)
//   the T: the road ends at a road across (kerbs z −197 and −203.4), and across it the
//     convenience store faces up the road: its front is sets/konbini.js's window wall turned
//     into this frame (x = kz − 5, z = −206 − kx: a rotation, so a camera here is the same
//     camera in the store's frame). Its doors at x −8.85…−7.25, the mat before them 1.5 m deep
//     (to z −204.5). On the road's west corner at the T (x < −3.6, z −194.8…−186.15) an open coin
//     parking (PARK: road.js paints nothing there, we do), so that the road is seen from the
//     doors up past it (the 'mat' view); on its east corner the chemist's
//   the footbridge (FOOT): a pedestrian bridge over the tracks beside the crossing, west of the
//     road: its deck x −20.4…−18.6 at y 6.75 from z −127.8 to −112.2, steel girders, a roofless
//     deck with mesh parapets 1.0 m high (at a girl's waist) and two lamps on them, its stairs down both sides
//     towards −x along the line
//   the town round it: a grid of lanes and houses, the river far off towards +x (where the
//     green light comes down, at x +2000, z −1000), hills
//
// THE VIEWS (VIEWS; marks: where Riku is put by default, for the dev scene and the light):
//   'roofs'    bar 47: wide over the roofs, the green light sinking over the town
//   'crossing' bars 49–51: across the tracks, looking back up the road at him at the barrier;
//              the train comes through between us and him
//   'night'    bars 51–53: wide down the road over the crossing; the barriers rise
//   'road'     bars 53–55: down the road from behind him to the store at its end
//   'front'    bars 55–57: the store's front; the doors open on 93.91 and shut behind him on
//              B(57); chorus 1 (bar 73): they open again at B(73) − 0.2 and he comes out, the
//              walkman and the headphones dropped on the mat (o.walkman)
//   'mat'      chorus 1, bar 76: low (0.4 m) on the mat in the doorway, up the road (cy 540: her
//              head well inside the frame): the mat, the walkman and the headphones in the
//              foreground; marks: akane (where she kneels,
//              akanePsi her heading), walkman, phones (where they lie), riku (far up the road,
//              seen past the coin parking: from the doors the road is open to about z −171)
//   'run'      chorus 1, bar 77: low (0.7 m) on the road at z −160, back down it to the store;
//              painted PAD (15 %) beyond the frame each side, for the lead's push-in
//   'bridge'   chorus 1, bar 79: from the road just past the crossing on a long lens, low behind
//              his right shoulder (him in the lower left, head and shoulders), up at the
//              footbridge's span against the stars; marks: akane on its deck at the east rail
//              (akaneY: the deck's height; draw her with cam('bridge', akaneY)), riku looking up at
//              her (rikuPsi); alarm A (its X, floodlight and raised arm) up the right edge, in
//              front of the bridge with the overhead line east of it (fore's near layer). The near
//              parapet is split: its mesh is painted in back() (part 'mesh', under her) and fore()
//              lays only a faint veil of it (hairlines at 0.2, the panels 13 % darker) and then
//              the solid frames, posts and rails over her
//   'barrier'  the solo, bars 127–129: at our near barrier across the tracks, the two of them
//              standing at it (marks akane, riku, their headings), the houses along the road's west
//              side behind them; the last train passes unseen between us and them (o.train, its
//              default bar 127 beat 2): its windows' light strobes across them (light()) and the
//              near alarms' red lamps blink on them. A view for figures (FIGS): o.between is
//              painted over the set, before fore()
//
// THE MORNING (the outro; dawn: true, `like` the night view whose things they paint): the sun
// 3.5° up the road (SUND), the store's sign unlit, the street lamps out, the shops shuttered
// (shutWhile), the train nearly empty and its windows unlit; the sky dawnSky, pale gold low to
// a cool blue overhead with a few long clouds; painted with lit()'s sun and haze, then gouache,
// then the morning's grade (dawnGrade: a split tone and a little contrast and colour); live
// drawings in the morning's light (dawnFig) and a bloom of the low sun over all (sunBloom).
//   'crossingDawn'  bars 168–170: the crossing's camera; the bars come down and the first train
//              crosses (o.train.at, default bar 168 beat 2: its nose into the frame)
//   'frontDawn'  bars 173–175: the store's front; a delivery's bread trays by the doors (crates);
//              the doors open for nobody at o.doorAt and close 1.3 s later (o.doorShut); small
//              on the pavement the walkman where it fell, one headphone pad up: something orange
//              (o.walkman: { lying: 'pavement' })
//   'pavement'  bars 175–177: low (0.3 m) on the store's pavement up the road into the sun: the
//              walkman on its side, the headphones standing on their cups and the lead (lying()),
//              the gull landing to
//              their left (gull()), the whole bird in the frame; all of it left of x 930, the
//              right third left to the road and the far houses for the credits' roll. FIGS
//   'pavement2'  bars 177–181: lower (0.14 m, the walkman's height) and nearer: the gull standing
//              over the camera, the whole bird in the frame to its primaries' tips, its peck at the
//              near pad (bar 178), the PLAY key popping up as the tape runs out (bar 180); the
//              headphones and the walkman still left of x 900. FIGS
//
// THE CLOCK: night(t) = smoothstep(B(32), B(51), t). Each view is painted twice, at dusk and at
// night (each one cached sprite, the sky left out), and the two are laid one over the other as
// the clock says; the sky is the town's dusk dome (Sky) under the night sky (NSKY).
//
//   Crossing.cam(view, lift = 0)        the view's camera (P.camera, the avenue's kind; .view the
//                                       VIEWS entry with its marks); lift: the same camera lowered
//                                       by that many metres, to stand a figure on something that
//                                       high (the footbridge's deck) with a kit that stands
//                                       everyone at y = 0
//   Crossing.back(g, env, view, t, o)   everything behind Riku, with its small life (in 'front'
//                                       and 'mat' the walkman and headphones on the mat)
//   Crossing.fore(g, env, view, t, o)   what stands in front of him (crossing: his side's
//                                       barrier, the train, our side's barrier and alarm; bridge:
//                                       the near parapet and girder, over her on the deck, and
//                                       what stands between us and it: the overhead line, alarm A)
//   Crossing.trainLight(view, X, t, o)  the train windows' light on him: { col, k } at screen x
//   Crossing.doorLight(view, X, t, o)   the store's light on him when the doors open
//   Crossing.alarmLight(view, X, t, o)  the red lamps on him while they blink: { col, k, side }
//   Crossing.under(view, col, x, z, t, k)  the light a figure takes where it stands (Mob's L),
//                                       already through the night's grade
//   Crossing.light(view, col, x, z, y, t, k, o)  the same for the segments, any view: in
//                                       'barrier' with the last train's windows and the alarms'
//                                       red over it; in the morning's views the morning's light
//   Crossing.lying(g, c, t, o)          the outro: the walkman where it fell (on its side, a scuff
//                                       on its corner, a skid behind it), the headphones beside
//                                       it, the lead in a loose S, their long shadows; o: { stop
//                                       (bar 180), reels (default t < stop: they turn on twos),
//                                       playUp (default !reels: PLAY pops up, its lamp out) }
//   Crossing.gull(g, c, t, o)           the outro's gull: flies in, lands at o.land, looks with its
//                                       head tilted, steps in, pecks the left pad at o.peck,
//                                       starts at o.stop (the click of PLAY): head up, wings half
//                                       open, a hop back; then looks again. Defaults: bar 175
//                                       beat 2, bar 178, bar 180. Both drawn in c (the view's
//                                       camera), from o.between
//   Crossing.LIE                        where they lie: { x, z, gy, phones, phonesYaw, lean, faces, … }
//   Crossing.dawnFig(c, col, k, p)      the morning's light on a paint at p (k −1 turned from the
//                                       sun … 1 to it)
//   Crossing.nightGrade(g[, [lo, hi][, light]])  grades a night painting's canvas in place (once,
//                                       in its sprite); light: the same painting made with its
//                                       lights (g without them), whose difference is laid over
//                                       as light; Crossing.nightCol(col) one colour (0…255)
//   Crossing.paintFor(g, c, mode, o)    our painters for another set's camera of the avenue's
//                                       kind: the T's ground, then the grid's houses, the T's
//                                       shops, the store, vending machines, poles, lamps, the
//                                       catenary; o.sink(items) hands them back (see paintFor)
//   o: { riku: [x, z] (where he is, for the light; the train's phase follows it), noTrain,
//        trainIn (when its nose comes in), speed, cars, doorAt (when the doors start to open;
//        without it the film's own timeline: open B(57) − 0.45, shut on B(57), open again
//        B(73) − 0.2), walkman: { at, gone } (when the walkman lands on the mat, default
//        B(73) + 2/12, and from when it is no longer there, default never; held: t → the walkman's
//        frame in her hand from gone on, or null: the lead is drawn from its plug there to the
//        headphones, which stay lying on the mat) or false (none),
//        between(g, c) (painted in the sky, behind everything the set stands; in the views for
//        figures, FIGS: barrier, pavement, pavement2, over the set, before fore), night
//        (overrides the clock), halos: false, life: false (the paintings alone),
//        train: { at, speed, cars } (barrier and the morning: when its nose comes in),
//        doorShut (the morning: when the doors close again), walkman.lying (the morning's
//        frontDawn: the walkman and headphones where they fell, drawn by lying()), dawn (set by
//        the morning's views themselves) }
const Crossing = (() => {
    const P = CelPaint, W = 1440, H = 1080, DEG = Math.PI / 180;
    const { clamp, lerp, mix, mul, tone, css } = P, pc = Sky.pc;
    const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
    const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
    const B = (n) => Song.B(n);
    const twos = (t, at = 0) => Song.twos(t, at);
    const night = (t) => smooth(B(32), B(51), t);
    const C = P.C;

    // ------------------------------------------------------------------ the plan
    // (road.js's: the asphalt to ±3.25, the gutter's lids to the lot line at ±3.6)
    const K = Avenue.kit, ROAD = { half: Road.HALF - 0.35, line: Road.LINE, gutter: Road.HALF, lot: Road.HALF, end: -197 };
    const RAIL = { z: -120, track: [-118.25, -121.75], half: 0.535, top: 0.17, bed: [-123.7, -116.3], deck: [-123.1, -116.9], wire: 5.2 };
    const GATE = { far: -115.6, near: -124.4, x: 4.25 };
    const XBAR = { far: -194.8, kerbN: -197, kerbS: -203.4, front: -206 };
    const STORE = { x0: -9.7, x1: 1.75, z0: -212.4, h: 4.3 };
    const ST = { plat: [-116.75, -113.75], px: [5.6, 92], ph: 1.1, top: 12.4, name: 'カモメ' };
    // the footbridge where the grid's lane at x −22 meets the line (footbridge()): its deck from x0
    // to x1, z0 to z1, walked at y; its girders gd deep, its parapet rail high; at each end a
    // landing land long to the west and a flight sw wide and run long down to the path by the fence
    const FOOT = { x0: -20.4, x1: -18.6, z0: -127.8, z1: -112.2, y: 6.75, gd: 0.72, rail: 1.0, sw: 1.5, land: 1.7, run: 10.8 };
    FOOT.lamps = [[FOOT.x1 + 0.03, FOOT.y + 2.4, -122.9], [FOOT.x0 - 0.03, FOOT.y + 2.4, -116.5]];
    const LIGHT = { x: 2000, z: -1000 };
    // the dome's azimuth is the road's heading + DOME (the avenue's and road.js's: the sun went down
    // up the road, behind the avenue; the green light came down inland, where the town's sky view looks)
    const DOME = K.AZ_Z;
    const KZ = (x) => x + 5, KX = (z) => -206 - z;   // road → the store's frame

    // eye, heading (degrees from +z towards +x), focal length and horizon (logical units)
    const VIEWS = {
        roofs: { eye: [1.0, 17, -66], yaw: 150, f: 760, cy: 470, marks: { riku: [-0.6, -95.5] } },
        crossing: { eye: [1.6, 4.0, -133.5], yaw: 0, f: 1900, cy: 300, marks: { riku: [-0.6, -114.6] } },
        night: { eye: [-2.6, 6.5, -97], yaw: 160, f: 900, cy: 430, marks: { riku: [-0.6, -116] } },
        road: { eye: [0.3, 1.5, -121.5], yaw: 180, f: 1150, cy: 560, marks: { riku: [-0.6, -129] } },
        front: { eye: [-4.4, 1.35, -200.2], yaw: 202, f: 1100, cy: 560, marks: { riku: [-8.15, -205.2] } },
        // chorus 1: low in the store's open doorway, up the road; she kneels for the walkman on the
        // mat in the foreground, he runs away far up the road (walkman: where it lies, WALKMAN)
        mat: { eye: [-7.75, 0.4, -205.85], yaw: 0, f: 860, cy: 540, marks: { riku: [-0.6, -176], akane: [-8.2, -204.75], akanePsi: 0.25, walkman: [-7.8, -204.55], phones: [-7.45, -205.1] } },
        // low on the road in front of him, between the store and the crossing, back down the road
        // to the store; painted with a margin of PAD round the frame (the lead pushes it in)
        run: { eye: [-0.6, 0.7, -160], yaw: 180, f: 1000, cy: 560, marks: { riku: [-0.6, -164.2] } },
        // from the road just past the crossing, up at the footbridge (FOOT) over the line on a long
        // lens: low (0.7 m) behind his right shoulder (him in the lower left, head and shoulders,
        // looking up at her), she at the east rail in the middle, the rail at her waist, her legs
        // through the mesh, a lamp on its post above her, the stars (her face 17.7° up from the eye,
        // 23.4 m off; she faces him, the eye 1.5° to her left of that); alarm A's X, floodlight and
        // raised arm up the right edge. akaneY: the deck's height (cam('bridge', akaneY) is the
        // camera to draw her with)
        bridge: { eye: [3.5, 0.7, -114.15], yaw: -109.09, f: 3850, cy: 1596, marks: { akane: [-18.75, -121.4], akaneY: 6.75, akanePsi: 1.283, riku: [-0.13, -115.88], rikuPsi: -1.859 } },
        // the solo, bars 127–129: at their height (1.05 m) inside the crossing, between the store
        // side's barrier and the near track, looking back across the barrier at the two of them
        // three-quarter on: she in the middle, he a step along to the right; the arm down across
        // in front of them at their hips (drawn on the road side of its post in this view), the
        // houses along the road's west side behind them. The last train passes between the camera's back and the
        // track (unseen: its windows' light strobes across them on twos, light()). Marks: where
        // they stand, the way they face (psi, from +z towards +x: 0 the tracks)
        barrier: { eye: [0.5, 1.05, -123.35], yaw: 217, f: 1800, cy: 690, marks: { akane: [-0.55, -125.0], akanePsi: 0.12, riku: [-1.35, -125.2], rikuPsi: 0.2 } },
        // THE MORNING (the outro; dawn: painted in the morning's light, the sky the morning's: see
        // dawnSky; like: the view whose things it paints). Bars 168–170: the crossing's camera; the
        // bars come down and the first train crosses between us and the town, nearly empty, into
        // the low sun behind the roofs beyond it (o.train.at: its nose into the frame)
        crossingDawn: { eye: [1.6, 4.0, -133.5], yaw: 0, f: 1900, cy: 300, like: 'crossing', dawn: true, marks: { riku: [-0.6, -114.6] } },
        // bars 173–175: the store's front in the morning, its sign out, a delivery crate by the
        // doors (they open for nobody, o.doorAt, and close); small in the foreground on the
        // pavement the walkman where it fell and the orange headphones (o.walkman.lying)
        frontDawn: { eye: [-4.4, 1.35, -200.2], yaw: 202, f: 1100, cy: 560, like: 'front', dawn: true, marks: { riku: [-8.15, -205.2] } },
        // bars 175–181: low on the store's pavement (at a gull's eye), up the road into the low
        // sun: the walkman on its side where it fell, the headphones beside it (lying()), the gull
        // (gull()) landing to their left, the whole bird in the frame; everything kept left of
        // x 930, the right third to the road and the far houses for the credits' roll. pavement2
        // (from bar 177): lower, at the walkman's height, and nearer: the gull over us, whole to
        // its primaries' tips (it cannot be nearer: the bird's tail and the walkman's end have to
        // fit between the left edge and x 900), its peck at the near pad, the PLAY key popping up
        // as the tape runs out
        pavement: { eye: [-6.8, 0.3, -204.98], yaw: 12, f: 1100, cy: 560, like: 'pave', dawn: true, marks: { walkman: [-6.43, -203.8], phones: [-6.61, -203.78], gull: [-6.87, -203.74] } },
        pavement2: { eye: [-6.76, 0.14, -204.78], yaw: 13, f: 990, cy: 720, like: 'pave', dawn: true, marks: { walkman: [-6.43, -203.8], phones: [-6.61, -203.78], gull: [-6.87, -203.74] } },
    };
    // (the kind of view whose things a view paints: a morning view is its night view's twin)
    const likeOf = (view) => VIEWS[view]?.like ?? view;
    // (a painting's margin round the frame, as a share of it, for a view the lead moves)
    const PAD = { run: 0.15 };
    // (the views made for figures or props in front of the set: o.between is painted over the set)
    const FIGS = new Set(['barrier', 'pavement', 'pavement2']);
    const padOf = (view) => PAD[view] ?? 0;
    const cams = {};
    // (the avenue's kind of camera, so that road.js's painters can paint into it). lift: the same
    // camera lowered by that many metres, to draw a figure standing that high up (on the
    // footbridge's deck) with a figure kit that stands everyone on the ground
    function cam(view, lift = 0) {
        const key = view + (lift ? '@' + lift : '');
        if (!cams[key]) {
            const v = VIEWS[view], a = v.yaw * DEG, e = [v.eye[0], v.eye[1] - lift, v.eye[2]];
            const c = K.makeCam('crossing/' + key, { eye: e, target: [e[0] + Math.sin(a), e[1], e[2] + Math.cos(a)], f: v.f, cx: W / 2, cy: v.cy, near: 0.3, marks: v.marks, lift });
            if (lift) return (cams[key] = c);
            c.name = view;
            c.yaw = v.yaw + DOME;   // the sky dome's azimuth of the view's heading
            c.marks = v.marks;
            c.glows = { 0: [], 1: [] };   // halos laid live over each painting
            // the green light's rim: in the roofs' view, while it is low over the town, the faces
            // turned towards it take a faint green edge (lit(): c.rim, a level unit vector to it)
            if (view === 'roofs') { const dx = LIGHT.x - v.eye[0], dz = LIGHT.z - v.eye[2], l = Math.hypot(dx, dz); c.rim = [dx / l, 0, dz / l]; }
            cams[key] = c;
        }
        return cams[key];
    }

    // ------------------------------------------------------------------ air and light
    const SUNH = Sky.SUN - DOME, SUNV = [Math.sin(SUNH * DEG) * 0.95, 0.3, Math.cos(SUNH * DEG) * 0.95];
    // The morning (the outro's views): the sun just up where the evening's went down, 3.5° over the
    // roofs up the road (the avenue's morning: it walks in by the door the evening went out of);
    // its gold and the morning's haze, as paints before the morning's grade (dawnPx)
    const SUNEL = 3.5, SUND = [Math.sin(SUNH * DEG) * Math.cos(SUNEL * DEG), Math.sin(SUNEL * DEG), Math.cos(SUNH * DEG) * Math.cos(SUNEL * DEG)];
    const SUNC = pc('#e2b783'), DHAZE = pc('#d2c3b8');
    const azOf = (c, p) => Math.atan2(p[0] - c.eye[0], p[2] - c.eye[2]) / DEG + DOME;
    // road.js's light, so that its houses and ours are one painting: at dusk a lavender tint and the
    // dusk sky's haze with distance; at night the paint at 0.4–0.5 of its value, cooled, an indigo
    // tint over it and a blue-violet haze with distance (the far town melts into the horizon's colour)
    const DUSK_TINT = pc('#8a86a8'), NIGHT_TINT = pc('#2e3656'), NIGHT_HAZE = pc('#4b5478');
    // road.js's k (−1 turned away … 1 to the sky) from a face's normal: tops take the sky, faces
    // towards where the sun went down a little more, undersides the least
    const kOf = (n) => {
        const l = Math.hypot(n[0], n[1], n[2]) || 1, ny = n[1] / l, tw = (n[0] * SUNV[0] + n[2] * SUNV[2]) / (l * 0.95);
        return clamp(0.45 * ny + 0.16 * tw - (ny < -0.3 ? 0.3 : 0), -1, 1);
    };
    // (k: a brightness for the paint, 1 as it is; lamps: how much of the local lamps it takes, 1 all;
    // the train, painted once and moving past them, takes a share of the crossing's floodlights)
    function lit(c, mode, col, n, p, k = 1, lamps = 1) {
        col = C(col);
        if (k !== 1) col = mul(col, k);
        const d = Math.max(0.5, c.dist(p)), kk = kOf(n), hy = clamp(p[1] / 6);
        if (!mode) {
            const v = 0.84 + 0.09 * kk + 0.04 * hy;
            let out = mix([col[0] * v * 0.95, col[1] * v * 0.93, col[2] * v * 1.02], DUSK_TINT, 0.16 - 0.04 * kk);
            // (the morning: a face turned to the low sun up the road takes its gold; the painting's
            // grade (dawnGrade) then turns the whole of it, road.js's houses with ours, to morning)
            if (DAWN) {
                const nl = Math.hypot(n[0], n[1], n[2]) || 1, sn = Math.max(0, (n[0] * SUND[0] + n[1] * SUND[1] + n[2] * SUND[2]) / nl);
                if (sn > 0) out = mix(out, mix(mul(col, 1.08), SUNC, 0.3), clamp(sn * 1.15) * 0.62);
                return mix(out, DHAZE, 0.45 * (1 - Math.exp(-d / 220)));
            }
            return mix(out, Sky.at(azOf(c, p), 1.2), 0.75 * (1 - Math.exp(-d / 150)));
        }
        // (at night a wall turned towards where the sun went down keeps a little of the sky's
        // light and one turned away goes dark: the shadow sides of the houses)
        const nl = Math.hypot(n[0], n[1], n[2]) || 1, tw = (n[0] * SUNV[0] + n[2] * SUNV[2]) / (nl * 0.95);
        const v0 = 0.4 + 0.07 * kk + 0.05 * hy + 0.05 * tw + 0.07 * Math.max(0, n[1] / nl);   // (and what faces up, the roofs, takes the sky's)
        let v = mix([col[0] * v0 * 0.82, col[1] * v0 * 0.88, col[2] * v0 * 1.12], NIGHT_TINT, 0.36 - 0.06 * kk);
        // the lamps: what stands near one takes its light, more where it faces it (not while the
        // painting is made without its lights: see painting())
        let lamp = 0;
        for (const q of NLIGHTS) {
            const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], d2 = dx * dx + dy * dy + dz * dz;
            if (d2 > q[3] * q[3] * 6) continue;
            const f = clamp(((n[0] * dx + n[1] * dy + n[2] * dz) / (nl * Math.sqrt(d2) + 1e-6)) * 0.75 + 0.25);
            lamp += lamps * q[4] * f * Math.exp(-d2 / (q[3] * q[3]));
        }
        if (LIGHTS && lamp > 0.01) v = mix(v, mul(mix(col, LAMPC, 0.3), 0.85), clamp(lamp) * 0.6);
        // the green light's rim on what faces it, while it is low over the town (the roofs' view)
        if (c.rim) { const gl = Math.max(0, (n[0] * c.rim[0] + n[2] * c.rim[2]) / nl); if (gl > 0) v = mix(v, mix(v, GREENC, 0.5), gl * 0.16 * clamp(1 - d / 260)); }
        return mix(v, NIGHT_HAZE, 0.7 * (1 - Math.exp(-d / 110)));
    }
    // THE NIGHT'S COLOUR. The film's finish (CelFilm 'print') lays every colour between a green-grey
    // black and a cream white and squeezes the blues most: a night painted in plain dark greys comes
    // out olive. So the night is painted for what it must look like after the finish: each target
    // below is turned back through the grade (CelFilm.paint). A painting at night is mapped by its
    // value onto a ramp of blue-violets (deep indigo in the recesses, cool blue-violet walls, a
    // desaturated lilac where the light catches), keeping part of its own colour (a red sign stays
    // red, a roof's brown warms its violet); what is bright (lit windows, lamps, the store, the
    // signs under the lamps) is left as it was painted, warm or green-white.
    // (round 35: the film's finish is 'cel' now, and the night is still asked of 'print', on
    // purpose. Turned back through the print's grade the ramp is a deep, saturated blue-violet,
    // and under the clean finish it stays one: mean saturation 123–160 of 255 on four night
    // frames, the user's night still 135. Asked of 'cel' the ramp lands on its own blue-greys:
    // 75–98, a grey night beside that still)
    const LOOK = 'print';
    const tgt = (hex) => C(typeof CelFilm !== 'undefined' && CelFilm.paint ? CelFilm.paint(hex, LOOK) : hex);
    // (round 3: the ramp is blue-grey, not violet, and wide, from the print's floor in the
    // recesses up to a light grey where the lamps catch; a paint's own colour is kept as its
    // saturation relative to its value, after taking away what the night's tint gave every paint
    // alike, so that a cream wall, a grey one, a brown roof and the ivory train come out as
    // different blues and greys and not as one lavender)
    const NRAMP = [[0, '#1c1e2c'], [0.1, '#22263a'], [0.22, '#2c3248'], [0.34, '#3a425a'], [0.46, '#4c556c'], [0.58, '#626a80'], [0.7, '#7c8292'], [0.82, '#9a9ca4'], [0.92, '#bcb8b2'], [1, '#e6dcc8']];
    // (a night painting's values sit in a narrow band, 40…90 of 255: they are spread from NPIV
    // up by NGAIN before the ramp, so what is darker than NPIV sinks to the floor)
    const NPIV = 64, NGAIN = 3;
    let NLUT = null, NLUM = null;
    function nlut() {
        if (NLUT) return NLUT;
        const stops = NRAMP.map(([y, h]) => [y, tgt(h)]), lut = new Float32Array(256 * 3);
        NLUM = new Float32Array(256);
        for (let i = 0; i < 256; i++) {
            const y = clamp((NPIV + (i - NPIV) * NGAIN) / 255);
            let k = 1;
            while (k < stops.length - 1 && stops[k][0] < y) k++;
            const [ya, a] = stops[k - 1], [yb, b] = stops[k], u = clamp((y - ya) / (yb - ya));
            for (let j = 0; j < 3; j++) lut[i * 3 + j] = lerp(a[j], b[j], u);
            NLUM[i] = 0.299 * lut[i * 3] + 0.587 * lut[i * 3 + 1] + 0.114 * lut[i * 3 + 2];
        }
        return (NLUT = lut);
    }
    // what lit() at night gives a grey paint of value Y: its cool cast, growing with the value, and
    // the indigo tint mixed over it (the same for every paint: taken away before the colour is kept)
    const NA = 0.33, NCOOL = [0.82, 0.88, 1.12], NCL = 0.299 * 0.82 + 0.587 * 0.88 + 0.114 * 1.12;
    const NTY = 0.299 * NIGHT_TINT[0] + 0.587 * NIGHT_TINT[1] + 0.114 * NIGHT_TINT[2];
    const NCC = NCOOL.map((v) => v - NCL), NCT = NIGHT_TINT.map((v) => v - NTY);
    const KEEP = 2.0;   // how much of a paint's own saturation it keeps (1 as it was in the painting)
    // (what is brighter than lo is kept more and more, all of it from hi; the store's front, lit by
    // the store, keeps from lower down)
    const keepOf = (mx, lo = 133, hi = 209) => (mx <= lo ? 0 : mx >= hi ? 1 : ((u) => u * u * (3 - 2 * u))((mx - lo) / (hi - lo)));
    // one pixel through the ramp: r, g, b its paint, Yd its value after the local contrast; into o
    function nightPx(r, gg, b, Yd, lo, hi, o) {
        const lut = nlut(), Y = 0.299 * r + 0.587 * gg + 0.114 * b, k = Math.round(Math.max(0, Math.min(255, Yd))), keep = keepOf(Math.max(r, gg, b), lo, hi);
        const nk = Math.max(0, (Y - NA * NTY) / NCL), Yb = NLUM[k] * KEEP, inv = 1 / Math.max(Y, 28);
        const c = [r, gg, b];
        for (let j = 0; j < 3; j++) {
            const sat = Math.max(-0.5, Math.min(0.5, (c[j] - Y - nk * NCC[j] - NA * NCT[j]) * inv));
            o[j] = lerp(lut[k * 3 + j] + sat * Yb, c[j], keep);
        }
        return o;
    }
    // one colour through the night's ramp (a figure's paint, a live drawing's): 0…255 in and out
    function nightCol(c) {
        c = C(c);
        const Y = 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2], o = nightPx(c[0], c[1], c[2], Y, 133, 209, [0, 0, 0]);
        return o.map((v) => Math.max(0, Math.min(255, v)));
    }
    // the whole painting through it (once, when its sprite is made)
    // (the ramp alone would flatten what the painting says inside a wall: its joints, its boards,
    // the brush's texture. Before it, each pixel's value is pushed away from the mean of its
    // neighbourhood, LCR pixels about, by LCK: the detail comes out at night as a painter keeps
    // it in a night background)
    // (light: optional, the same painting made WITH its lights (lamp pools, the lamps' light on
    // what stands near them, the windows' and the store's spill), g being made without them: what
    // the lights add is laid over the graded painting as it is, so that the light keeps its own
    // colour, yellow-green or white, as a shape of its own)
    const LCR = 6, LCK = 0.7, LGAIN = 1.1;
    function nightGrade(g, [lo, hi] = [133, 209], light = null) {
        const cv = g.canvas, w = cv.width, h = cv.height, id = g.getImageData(0, 0, w, h), d = id.data;
        nlut();
        const A = light ? light.getImageData(0, 0, w, h).data : null;
        // the neighbourhood's mean value (weighted by alpha: the sky's holes do not count)
        const W1 = w + 1, SY = new Float64Array(W1 * (h + 1)), SA = new Float64Array(W1 * (h + 1));
        for (let y = 0; y < h; y++) {
            let ry = 0, ra = 0;
            for (let x = 0; x < w; x++) {
                const i = (y * w + x) * 4, a = d[i + 3] / 255;
                ry += a * (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]); ra += a;
                const j = (y + 1) * W1 + x + 1;
                SY[j] = SY[j - W1] + ry; SA[j] = SA[j - W1] + ra;
            }
        }
        const R = Math.max(2, Math.round(LCR * (GK ?? w / W))), o = [0, 0, 0];
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0);
        for (let y = 0; y < h; y++) {
            const y0 = Math.max(0, y - R), y1 = Math.min(h, y + R + 1);
            for (let x = 0; x < w; x++) {
                const i = (y * w + x) * 4, ac = d[i + 3] / 255, al = A ? A[i + 3] / 255 : 0;
                if (ac === 0 && al === 0) continue;
                const r = d[i], gg = d[i + 1], b = d[i + 2];   // (straight alpha)
                if (ac > 0) {
                    const x0 = Math.max(0, x - R), x1 = Math.min(w, x + R + 1);
                    const sa = SA[y1 * W1 + x1] - SA[y0 * W1 + x1] - SA[y1 * W1 + x0] + SA[y0 * W1 + x0];
                    const sy = SY[y1 * W1 + x1] - SY[y0 * W1 + x1] - SY[y1 * W1 + x0] + SY[y0 * W1 + x0];
                    const Y = 0.299 * r + 0.587 * gg + 0.114 * b, m = sa > 0 ? sy / sa : Y;
                    nightPx(r, gg, b, Y + LCK * (Y - m), lo, hi, o);
                } else o[0] = o[1] = o[2] = 0;
                if (!A) { d[i] = o[0]; d[i + 1] = o[1]; d[i + 2] = o[2]; continue; }
                // (premultiplied: the painting graded, and what the lights add over it)
                const ao = Math.max(ac, al);
                for (let j = 0; j < 3; j++) d[i + j] = (o[j] * ac + Math.max(0, A[i + j] * al - d[i + j] * ac) * LGAIN) / ao;
                d[i + 3] = ao * 255;
            }
        }
        g.putImageData(id, 0, 0);
        g.restore();
    }
    // THE MORNING'S COLOUR. A morning painting is made with the dusk's light (road.js's houses and
    // ours alike; ours take the low sun's gold on what faces it, lit()) and turned to morning per
    // colour: the violet the dusk's tint gave taken back out, every value lifted and warmed, a
    // little of the morning's air over all (a pale morning: low contrast, warm lights, cool greys
    // in the shade). Live drawings take it per colour (dawnCol, inside the live toolkit).
    // (round 2: the first grade lifted every value and took the blue out of the shade, and the
    // whole morning came out one orange murk; now a split tone: the lights a little warmer, the
    // shade a little cooler, a touch more contrast and the morning's air lifting the darks)
    function dawnPx(r, gg, b, o) {
        const y = (0.299 * r + 0.587 * gg + 0.114 * b) / 255, warm = smooth(0.45, 0.95, y), cool = 1 - smooth(0.2, 0.7, y), k = 1.22, m = 150;
        // (and each paint's own colour pushed a little: the morning is clear, not a murk)
        const yy = y * 255, sat = 1.18;
        r = yy + (r - yy) * sat; gg = yy + (gg - yy) * sat; b = yy + (b - yy) * sat;
        o[0] = clamp(m + (r - m) * k + 12 * warm - 12 * cool, 0, 255);
        o[1] = clamp(m + (gg - m) * k + 6 * warm - 3 * cool, 0, 255);
        o[2] = clamp(m + (b - m) * k - 6 * warm + 12 * cool + 4, 0, 255);
        return o;
    }
    const dawnCol = (c) => dawnPx(c[0], c[1], c[2], [0, 0, 0]);
    function dawnGrade(g) {
        const cv = g.canvas, id = g.getImageData(0, 0, cv.width, cv.height), d = id.data, o = [0, 0, 0];
        for (let i = 0; i < d.length; i += 4) {
            if (!d[i + 3]) continue;
            dawnPx(d[i], d[i + 1], d[i + 2], o);
            d[i] = o[0]; d[i + 1] = o[1]; d[i + 2] = o[2];
        }
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.putImageData(id, 0, 0); g.restore();
    }
    // the night sky as it is to look after the finish: deep indigo overhead, violet lower, the last
    // pink-violet band and the town's warm glow along the horizon (stops from the top to cy)
    const NSKY = [[0, '#262a52'], [0.4, '#2f3160'], [0.66, '#40396c'], [0.82, '#5e4a7a'], [0.92, '#8a6386'], [0.975, '#b07d88'], [1, '#c49384']];
    // the street lamps' fluorescent tubes, green-white; the warm lit windows
    const LAMPC = tgt('#a6b898'), TUBE = tgt('#c0c4a2'), GREENC = pc('#7de4b0');
    const WINW = pc('#ffd796'), WINC = pc('#e6efd6'), STOREC = pc('#f1f8ea');
    // the night's lights that light what is near them: [x, y, z, reach (m), strength]
    let NLIGHTS = [];
    // false while a night painting is made a second time without its lights (painting())
    let LIGHTS = true;
    // true while a morning painting is made, or drawn on live (the outro's views: VIEWS[v].dawn)
    let DAWN = false;

    // ------------------------------------------------------------------ drawing tools
    // a polygon cut to the frame's neighbourhood (a corner behind the camera lands far away)
    function boxed(pts, m = 400) {
        let out = pts;
        for (const [ax, k, sg] of [[0, -m, 1], [0, W + m, -1], [1, -m, 1], [1, H + m, -1]]) {
            const inp = out, n = inp.length;
            out = [];
            for (let i = 0; i < n; i++) {
                const a = inp[i], b = inp[(i + 1) % n], ia = (a[ax] - k) * sg >= 0, ib = (b[ax] - k) * sg >= 0;
                if (ia) out.push(a);
                if (ia !== ib) { const t = (k - a[ax]) / (b[ax] - a[ax]); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
            }
            if (out.length < 3) return [];
        }
        return out;
    }
    // a segment cut to the frame's neighbourhood
    function clipSeg(a, b, m = 300) {
        let t0 = 0, t1 = 1;
        const dx = b[0] - a[0], dy = b[1] - a[1];
        for (const [p, q] of [[-dx, a[0] + m], [dx, W + m - a[0]], [-dy, a[1] + m], [dy, H + m - a[1]]]) {
            if (p === 0) { if (q < 0) return null; continue; }
            const r = q / p;
            if (p < 0) { if (r > t1) return null; if (r > t0) t0 = r; } else { if (r < t0) return null; if (r < t1) t1 = r; }
        }
        return [[a[0] + dx * t0, a[1] + dy * t0], [a[0] + dx * t1, a[1] + dy * t1]];
    }
    const lerp3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
    const add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
    // (live: drawn over a painting at night, after its grade, so its paints go through the grade
    // themselves; N(col) a paint given as it is)
    function tk(g, c, mode, live = false) {
        if (DAWN) mode = 0;
        const L = live && mode ? (col, n, p, k) => nightCol(lit(c, mode, col, n, p, k)) : live && DAWN ? (col, n, p, k) => dawnCol(lit(c, 0, col, n, p, k)) : (col, n, p, k) => lit(c, mode, col, n, p, k);
        const N = (col) => (live && mode ? nightCol(C(col)) : live && DAWN ? dawnCol(C(col)) : C(col));
        const S = (p) => c.scaleAt(p);
        const Q = (pts3, col, o = {}) => { const q = boxed(c.poly(pts3)); if (q.length > 2) P.area(g, q, col, o); return q; };
        const F = (pts3, col, a = 1) => { const q = boxed(c.poly(pts3)); if (q.length > 2) { P.path(g, q); g.fillStyle = css(col, a); g.fill(); } return q; };
        const G = (pts3, a3, b3, cols, o = {}) => { const q = boxed(c.poly(pts3)); if (q.length > 2) P.grade(g, q, c.pt(a3), c.pt(b3), cols, o); return q; };
        // a line ruled in the world, wm metres wide (thicker where it is nearer)
        const L3 = (a, b, col, wm, o = {}) => {
            const n = o.n ?? 1;
            for (let i = 0; i < n; i++) {
                const p = lerp3(a, b, i / n), q = lerp3(a, b, (i + 1) / n), s0 = c.seg(p, q);
                if (!s0) continue;
                const s = clipSeg(s0[0], s0[1]);
                if (!s) continue;
                const d = Math.max(c.near, c.depth(lerp3(p, q, 0.5)));
                P.rule(g, s[0], s[1], col, clamp((wm * c.F) / d, o.min ?? 0.6, o.max ?? 9), { seed: (o.seed ?? 'l') + '/' + i, alpha: o.alpha, dry: o.dry, wob: o.wob, over: n > 1 ? 0.5 : o.over, taper: o.taper });
            }
        };
        // a sagging line from a to b (a wire), drop metres at its middle
        const sag = (a, b, drop, col, wm, o = {}) => {
            const n = o.n ?? 10;
            let prev = null;
            for (let i = 0; i <= n; i++) {
                const u = i / n, p = lerp3(a, b, u);
                p[1] -= drop * 4 * u * (1 - u);
                if (prev) {
                    // (o.xmin: only what lies at x >= xmin, the part of a wire in front of something)
                    let q0 = prev, q1 = p;
                    if (o.xmin != null) {
                        if (q0[0] < o.xmin && q1[0] < o.xmin) { prev = p; continue; }
                        if (q0[0] < o.xmin) q0 = lerp3(q0, q1, (o.xmin - q0[0]) / (q1[0] - q0[0]));
                        else if (q1[0] < o.xmin) q1 = lerp3(q0, q1, (o.xmin - q0[0]) / (q1[0] - q0[0]));
                    }
                    const s0 = c.seg(q0, q1);
                    const s = s0 && clipSeg(s0[0], s0[1]);
                    if (s) P.rule(g, s[0], s[1], col, clamp((wm * c.F) / Math.max(c.near, c.depth(p)), o.min ?? 0.6, o.max ?? 4), { seed: (o.seed ?? 'w') + i, alpha: o.alpha ?? 1, dry: 0.04, wob: 0.15, over: 0.4, taper: false });
                }
                prev = p;
            }
        };
        const sees = (p, n) => (c.eye[0] - p[0]) * n[0] + (c.eye[1] - p[1]) * n[1] + (c.eye[2] - p[2]) * n[2] > 0;
        const on = (p, m = 200) => { if (c.depth(p) < 0.3) return false; const q = c.pt(p); return q[0] > -m && q[0] < W + m && q[1] > -m && q[1] < H + m; };
        // lettering on a plane: o3 the first cell's top-left, u3 one cell right, v3 one cell down.
        // The camera is left-handed: on a face whose outward normal is n, the reader's right is
        // [-n.z, 0, n.x] (+x on a face looking towards −z, −x on one looking towards +z).
        const text3 = (str, o3, u3, v3, col, lo = {}) => {
            const gap = lo.gap ?? 0.08, n = [...str].length;
            if (c.depth(o3) < 0.3 || c.depth(add3(o3, u3, n * (1 + gap))) < 0.3) return 0;
            const cell = (i) => {
                const o = add3(o3, u3, i * (1 + gap)), a = c.pt(o), b = c.pt(add3(o, u3)), d = c.pt(add3(o, v3));
                return { o: a, u: [b[0] - a[0], b[1] - a[1]], v: [d[0] - a[0], d[1] - a[1]] };
            };
            const c0 = cell(0), hgt = Math.hypot(c0.v[0], c0.v[1]);
            if (hgt < 4) {
                const e = cell(n - 1);
                P.rule(g, [c0.o[0] + c0.v[0] * 0.5, c0.o[1] + c0.v[1] * 0.5], [e.o[0] + e.u[0] + e.v[0] * 0.5, e.o[1] + e.u[1] + e.v[1] * 0.5], col, Math.max(0.6, hgt * 0.45), { seed: lo.seed ?? str, alpha: (lo.alpha ?? 1) * 0.7 });
                return hgt;
            }
            P.letter(g, str, cell, { col, w: clamp(hgt * (lo.wk ?? 0.13), 0.6, 9), seed: lo.seed ?? str, alpha: lo.alpha });
            return hgt;
        };
        const dab3 = (p, wm, hm, col, o = {}) => { const m = c.P({ x: p[0], y: p[1], z: p[2] }); if (m.depth < 0.3) return null; P.dab(g, m.x, m.y, Math.max(o.min ?? 0.8, wm * m.s), Math.max(o.min ?? 0.8, hm * m.s), o.rot ?? 0, col, { alpha: o.alpha, seed: o.seed }); return m; };
        // a halo laid live over the painting (a lamp, a lit sign): world point, radius in metres
        // (in the views from above the roofs, 'roofs' and 'night', the halos are painted in place,
        // so that the roofs nearer the eye hide the lamps behind them; in the others they are laid
        // live, smooth over the paper)
        const halo = (p, rm, col, a = 0.5, o = {}) => {
            if (DAWN) return;
            const m = c.P({ x: p[0], y: p[1], z: p[2] });
            if (m.depth <= 0.5) return;
            const R = Math.min(rm * m.s, o.cap ?? 170);
            const h = { x: m.x, y: m.y, rx: R * (o.sx ?? 1), ry: R * (o.sy ?? 1), col, a, star: o.star ?? 0, seed: o.seed ?? 0 };
            // (a camera not ours, paintFor()'s, has no live halos: they are painted in place)
            if (c.glows && c.name !== 'roofs' && c.name !== 'night') { (GLOWS_TO ?? c.glows)[mode].push(h); return; }
            if (!LIGHTS) return;
            P.glow(g, h.x, h.y, h.rx, h.ry, h.col, h.a, 'screen');
            if (h.star && h.rx > 3) CelFilm.sparkle(g, h.x, h.y, Math.min(160, h.rx * 4), 0, { color: '#fffbe8', alpha: 0.35, twinkle: 0, seed: h.seed });
        };
        return { g, c, mode, live, L, N, S, Q, F, G, L3, sag, sees, on, text3, dab3, halo };
    }
    // a box in the world: o its low corner (x0, y0, z0), sizes; paints the faces that look at
    // the camera, each through the light (col, or cols { top, x, z })
    function block(T, x0, x1, y0, y1, z0, z1, col, o = {}) {
        const { c } = T, cols = typeof col === 'string' || Array.isArray(col) ? { top: col, x: col, z: col } : col, op = { flat: o.flat ?? true, wob: o.wob ?? 0.3, seed: o.seed };
        const fx = c.eye[0] < x0 ? [x0, -1] : c.eye[0] > x1 ? [x1, 1] : null, fz = c.eye[2] < z0 ? [z0, -1] : c.eye[2] > z1 ? [z1, 1] : null;
        const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, mz = (z0 + z1) / 2;
        if (fx) T.Q([[fx[0], y0, z0], [fx[0], y0, z1], [fx[0], y1, z1], [fx[0], y1, z0]], T.L(cols.x, [fx[1], 0, 0], [fx[0], my, mz], o.k), { ...op, seed: (o.seed ?? 'b') + 'x' });
        if (fz) T.Q([[x0, y0, fz[0]], [x1, y0, fz[0]], [x1, y1, fz[0]], [x0, y1, fz[0]]], T.L(cols.z, [0, 0, fz[1]], [mx, my, fz[0]], o.k), { ...op, seed: (o.seed ?? 'b') + 'z' });
        if (c.eye[1] > y1 && o.top !== false) T.Q([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], T.L(cols.top, [0, 1, 0], [mx, y1, mz], o.k), { ...op, seed: (o.seed ?? 'b') + 't' });
    }

    // ------------------------------------------------------------------ the town's lots
    const WALLS = ['#e4dccb', '#d8cdb9', '#c8ccc8', '#b9a68f', '#dedfd5', '#a8b3b6', '#cbb698', '#d6c4b4', '#bfc6bd', '#e6d7c8'].map(pc);
    const ROOFS = ['#5a6370', '#4b5261', '#76584b', '#5d6c66', '#40474f', '#866657', '#64707e', '#566a7c'].map(pc);
    const SIGNS = [['クスリ', '#3e8a5c', '#f2efe2'], ['サカヤ', '#b8402c', '#f6efe0'], ['トコヤ', '#2f5f8c', '#f4efe2'], ['パン', '#d9a640', '#4a2c22'], ['デンキ', '#2f4f7a', '#f6f0dc'], ['ソバ', '#6d3a2c', '#f6ecd2'], ['コメ', '#e9e2cf', '#7a2a26']];
    // the grid's lanes: across every 28 m, along every 40–52 m (the side streets stop short of the
    // station road: its lots are continuous, as road.js has them)
    const GRID = (() => {
        const r = P.rng('crossing/grid'), LZ = [];
        for (let z = 40; z > -420; z -= 40 + Math.floor(r() * 3) * 6) LZ.push(z);
        return { LX: [-106, -78, -50, -22, 20, 48, 76, 104, 132, 160, 188, 216, 244, 272, 300, 328, 356, 384, 412], LZ };
    })();
    function build() {
        const out = [], r = P.rng('crossing/lots');
        const pick = (a) => a[Math.floor(r() * a.length)];
        const house = (x0, x1, z0, z1, face, o = {}) => {
            const floors = o.floors ?? (r() < 0.12 ? 1 : r() < 0.88 ? 2 : 3), flat = o.flat ?? (floors >= 3 && r() < 0.7);
            const b = {
                x0, x1, z0, z1, face, floors, h: floors * 2.85 + 0.35, flat, roof: flat ? 'flat' : r() < 0.3 ? 'hip' : 'gable',
                ridge: o.ridge ?? (r() < 0.65 ? (face[0] === 'x' ? 'z' : 'x') : face[0] === 'x' ? 'x' : 'z'), rise: 1.4 + r() * 0.9,
                wall: pick(WALLS), roofc: pick(ROOFS), lit: r(), seed: out.length, sign: o.sign ?? null, kind: o.kind ?? 'house', fence: o.fence ?? false, tree: r() < 0.35,
            };
            b.id = out.length;
            out.push(b);
            return b;
        };
        // (the station road's lots are road.js's: RLOTS below, painted by its painters)
        // the T: the shops along the road across, the store's neighbours beside it
        for (let x = -16, k = 0; x > -60; k++) { const w = 6 + r() * 5; house(x - w, x - 0.3, -194.8 + (k % 2 ? 4 : 0) - 9, -194.8, 'z-', { kind: 'shop', floors: 2 + (k % 2), flat: k % 3 === 0 }); x -= w; }
        for (let x = 15, k = 0; x < 60; k++) { const w = 6 + r() * 5; house(x + 0.3, x + w, -194.8 - 9, -194.8, 'z-', { kind: 'shop', floors: 2, flat: k % 2 === 0 }); x += w; }
        house(2.4, 9.4, -213, -206.6, 'z+', { kind: 'shop', floors: 2, ridge: 'x', sign: SIGNS[3] });
        house(-17.5, -10.6, -214, -206.8, 'z+', { kind: 'house', floors: 2, ridge: 'x' });
        // the grid beyond: lanes every 28 m across, every 40–55 m along; lots back to back
        const { LX, LZ } = GRID;
        for (let i = 0; i < LX.length - 1; i++) {
            const xa = LX[i] + 2.2, xb = LX[i + 1] - 2.2;
            for (let j = 0; j < LZ.length - 1; j++) {
                const za = LZ[j] - 2.2, zb = LZ[j + 1] + 2.2;
                for (const half of [0, 1]) {
                    const hx0 = half ? (xa + xb) / 2 + 0.3 : xa, hx1 = half ? xb : (xa + xb) / 2 - 0.3;
                    if (Math.abs((hx0 + hx1) / 2) < 22 && za > -200) continue;   // the station road's own lots
                    if (hx0 < 1010 && hx1 > 890) continue;
                    let z = za;
                    while (z > zb + 4) {
                        const w = 8 + r() * 6, z0 = Math.max(z - w, zb);
                        if (z0 < -112 && z > -128) { z = -128; continue; }   // the railway's strip
                        if (z - z0 < 4) break;
                        const big = r() < 0.07;
                        house(hx0 + 0.6, hx1 - 0.6, z0 + 0.4, z - 0.4, half ? 'x+' : 'x-', big ? { floors: 3 + Math.floor(r() * 2), flat: true, kind: 'apt' } : {});
                        z = z0;
                    }
                }
            }
        }
        return out;
    }
    const LOTS = build();
    // The station road beyond the crossing, in road.js's own format and painted by its painters
    // (Road.PLAN is lent them while our views are painted): houses behind their block walls and
    // gates, a shop or two, a carport, to the T's corners, which are shops. Its poles go on at
    // road.js's spacing on its side (x = Road.POLE_X), a lamp on every other one.
    const RNAMES = ['山田', '小川', '田中', '大川', '古川', '上田', '中山', '森', '石井', '木村', '佐藤', '高橋'];
    const RLOTS = (() => {
        const out = [], r = P.rng('crossing/rlots'), end = XBAR.far;
        for (const s of [1, -1]) {
            let z = -124.9;
            while (z > end + 0.5) {
                let w = 6 + r() * 5;
                if (z - w < end + 4.5) w = z - end;
                const z1 = z - w, roll = r(), wall = Math.floor(r() * 10), roof = Math.floor(r() * 8), seed = 'x' + Math.round(z * 10) * s;
                // (the T's corners: the chemist's on the east; on the west an open coin parking, so that
                // from the store's doors the road can be seen up past it: the 'mat' view)
                if (z1 <= end + 0.01) out.push(s > 0 ? { kind: 'shop', s, z0: z, z1, wall, roof, shut: false, name: 'クスリ', seed } : { kind: 'park', s, z0: z, z1, seed });
                else if (roll < 0.56) out.push({ kind: 'home', s, z0: z, z1, back: 1.6 + r() * 3, deep: 7 + r() * 3, floors: r() < 0.6 ? 2 : 1, wall, roof, gate: 0.6 + r() * (w - 2.5), pine: r() < 0.4 ? w * (0.5 + r() * 0.3) : null, name: RNAMES[Math.floor(r() * RNAMES.length)], hedge: r() < 0.5, seed });
                else if (roll < 0.72) out.push({ kind: 'shop', s, z0: z, z1, wall, roof, shut: r() < 0.6, name: ['タバコ', 'コメ', 'サケ', 'クリーニング', 'パン'][Math.floor(r() * 5)], seed });
                else if (roll < 0.86) out.push({ kind: 'garage', s, z0: z, z1, wall, roof, seed });
                else out.push({ kind: 'home', s, z0: z, z1, back: 1.2, deep: 8, floors: 2, wall, roof, gate: 1.0, name: '本田', hedge: false, seed });
                z = z1 - 0.3;
            }
        }
        // (a red タバコ board only on the one road.js has, by the crossing's far side)
        for (const L of out) if (L.kind === 'shop' && L.name === 'タバコ') L.name = 'サケ';
        return out;
    })();
    const PARK = RLOTS.find((L) => L.kind === 'park');
    const RLAMPS = [[-135.6, 5], [-158.6, 6], [-181.6, 7]].map(([z, i]) => ({ i, z, x: Road.POLE_X, y: 4.25, arm: 0.85 }));
    const RPOLES = [-135.6, -147, -158.6, -170, -181.6, -192.2].map((z, i) => ({ z, lamp: RLAMPS.find((l) => l.z === z), tx: i % 3 === 1 }));
    // the street lamps our views see (road.js's near the crossing, and ours)
    const SLAMPS = [...Road.LAMPS.filter((l) => l.z < -60), ...RLAMPS];
    const tubeOf = (l) => [l.x - l.arm + 0.25, l.y - 0.03, l.z];
    // road.js's painters, with our lots and poles lent to its plan while they paint
    function roadPaint(g, c, mode, o) {
        const n0 = Road.PLAN.length, p0 = Road.POLES.length;
        Road.PLAN.push(...RLOTS);
        Road.POLES.push(...RPOLES);
        try { return Road.paint(g, c, mode, o); } finally { Road.PLAN.length = n0; Road.POLES.length = p0; }
    }
    // (in the morning, before six, every shop on the road has its shutter down: while a morning
    // painting is made, then each as it was)
    function shutWhile(fn) {
        const open = [...Road.PLAN, ...RLOTS].filter((L) => L.kind === 'shop' && !L.shut);
        for (const L of open) L.shut = true;
        try { return fn(); } finally { for (const L of open) L.shut = false; }
    }
    // the far town: a house to every cell of 26 m from 380 m out to the hills, painted small
    const FARTOWN = (() => {
        const out = [], r = P.rng('crossing/fartown');
        for (let x = -600; x < 2900; x += 26) for (let z = -2900; z < 900; z += 26) {
            if (Math.hypot(x + 40, z + 20) < 380 || (x > 890 && x < 1010) || r() < 0.18) continue;
            const w = 7 + r() * 9, d = 6 + r() * 7;
            out.push({ x: x + r() * 12, z: z + r() * 12, w, d, h: 5 + r() * 5 + (r() < 0.06 ? 10 : 0), wall: WALLS[Math.floor(r() * WALLS.length)], roofc: ROOFS[Math.floor(r() * ROOFS.length)], flat: r() < 0.2, lit: r() });
        }
        return out;
    })();

    // ------------------------------------------------------------------ a house
    const CURT = ['#f4ede6', '#f1cfd6', '#cfe6d8', '#d3dcf0', '#f3e2b4', '#e9d9c4'].map(pc);
    // the face of a wall: o its foot at u = 0, U along it (unit), its length, its normal
    function faceOf(b, side) {
        if (side === 'x-') return { o: [b.x0, 0, b.z1], U: [0, 0, -1], len: b.z1 - b.z0, n: [-1, 0, 0] };
        if (side === 'x+') return { o: [b.x1, 0, b.z0], U: [0, 0, 1], len: b.z1 - b.z0, n: [1, 0, 0] };
        if (side === 'z-') return { o: [b.x0, 0, b.z0], U: [1, 0, 0], len: b.x1 - b.x0, n: [0, 0, -1] };
        return { o: [b.x1, 0, b.z1], U: [-1, 0, 0], len: b.x1 - b.x0, n: [0, 0, 1] };
    }
    function houseLit(b, mode) { return mode ? b.lit < 0.78 : b.lit < 0.3; }
    function house(T, b) {
        const { c, g, mode } = T, ctr = [(b.x0 + b.x1) / 2, b.h / 2, (b.z0 + b.z1) / 2], s = T.S(ctr);
        if (!T.on(ctr, 400 + s * 12)) return;
        const r = P.rng('h' + b.id), hv = (k) => P.h1(b.id * 31 + 7, k);
        const gable = b.roof === 'gable', hip = b.roof === 'hip', ridgeZ = b.ridge === 'z';
        const sides = ['x-', 'x+', 'z-', 'z+'].map((sd) => ({ sd, f: faceOf(b, sd) })).filter((e) => T.sees(e.f.o, e.f.n));
        const thin = clamp(s * 0.03, 0.5, 1.6);
        // the walls
        for (const { sd, f } of sides) {
            const isEnd = gable && (ridgeZ ? sd[0] === 'z' : sd[0] === 'x');
            const q = (u, v) => [f.o[0] + f.U[0] * u, v, f.o[2] + f.U[2] * u];
            const pts = [q(0, 0), q(f.len, 0), q(f.len, b.h), ...(isEnd ? [q(f.len / 2, b.h + b.rise)] : []), q(0, b.h)];
            const col = T.L(b.wall, f.n, ctr);
            T.Q(pts, col, { seed: 'hw' + b.id + sd, drift: 0.035, dir: Math.PI / 2, wob: s > 8 ? 0.5 : 0, flat: s < 5, streak: 0.8 });
            if (s < 2.2) continue;
            // a darker band at the foot (the splash of the rain), the eaves' shade along the top
            if (s > 5) T.F([q(0, 0), q(f.len, 0), q(f.len, 0.45), q(0, 0.45)], mul(col, 0.82), 0.7);
            // the siding of half the houses: lap boards, a shadow line under each
            if (s > 12 && hv(11) < 0.5 && b.kind !== 'station' && b.kind !== 'apt') for (let v = 0.6; v < b.h - 0.1; v += 0.24) T.L3(q(0.05, v), q(f.len - 0.05, v), mul(col, 0.78), 0.012, { seed: 'sd' + b.id + sd + v.toFixed(2), alpha: 0.55, max: 1.4, wob: 0.1 });
            if (s > 3) {
                const a = c.pt(q(f.len / 2, b.h)), bb = c.pt(q(f.len / 2, b.h - 0.7));
                P.veil(g, boxed(c.poly([q(0, b.h - 0.7), q(f.len, b.h - 0.7), q(f.len, b.h), q(0, b.h)])), a, bb, mul(col, 0.55), 0.55, 0);
            }
            // the windows, floor by floor
            const on = houseLit(b, mode), nx = Math.max(1, Math.floor(f.len / 3.1));
            for (let fl = 0; fl < b.floors; fl++) {
                for (let i = 0; i < nx; i++) {
                    const k = P.h1(b.id * 977 + fl * 31 + i, sd.charCodeAt(1) + sd.charCodeAt(0));
                    if (k < 0.22 && !(b.kind === 'apt')) continue;
                    const tall = fl === 0 && k > 0.85 && !b.sign, w = b.kind === 'apt' ? 1.5 : 0.8 + P.h1(b.id, i * 3 + fl) * 0.9, uc = ((i + 0.5) * f.len) / nx;
                    const u0 = uc - w / 2, u1 = uc + w / 2, v0 = fl * 2.85 + (tall ? 0.15 : 0.95), v1 = fl * 2.85 + 2.15;
                    if (b.kind === 'shop' && fl === 0 && sd === b.face) continue;
                    const lamp = on && P.h1(b.id * 13 + fl * 7 + i, 5) < (mode ? 0.55 : 0.3);
                    window_(T, q, u0, u1, v0, v1, lamp, s, b.id * 100 + fl * 10 + i, f.n, ctr);
                }
            }
            // the downpipe from the gutter with its brackets, an air conditioner's outdoor unit
            if (s > 7) {
                T.L3(q(0.12, 0.05), q(0.12, b.h - 0.1), T.L('#a9aeb0', f.n, ctr, 0.9), 0.07, { seed: 'dp' + b.id + sd, alpha: 0.9, max: 4, taper: false });
                if (s > 14) for (let v = 0.8; v < b.h - 0.3; v += 1.2) T.L3(q(0.05, v), q(0.19, v), T.L('#6a6e72', f.n, ctr), 0.02, { seed: 'dpb' + b.id + sd + v, max: 1.6 });
                if (hv(2 + sd.charCodeAt(0)) < 0.55) aircon(T, (u, v, d = 0) => add3(q(u, v), f.n, d), f.n, f.len * (0.25 + hv(3) * 0.4), b.floors > 1 ? 2.95 : 0.25, ctr, s, 'ac' + b.id + sd);
            }
            if (b.kind !== 'station' && s > 6) houseDress(T, b, f, col, ctr, s, sd);
        }
        // the roof
        roof(T, b, ctr, s);
        // a shop's front: the shutter down, its sign over it, a lamp in a little window above
        if (b.kind === 'shop') shopFront(T, b, ctr, s);
    }
    // an air conditioner's outdoor unit standing on its bracket (or on the ground): the case, the
    // fan behind its round grille, the pipe lagged up into the wall. q(u, v, d) the wall, d out of it.
    function aircon(T, q, n, u, v, ctr, s, seed) {
        const d0 = 0.05, d1 = 0.35, w = 0.8, h = 0.55, L = (col, k) => T.L(col, n, ctr, k);
        const box = [q(u, v, d1), q(u + w, v, d1), q(u + w, v + h, d1), q(u, v + h, d1)];
        if (v > 0.5) for (const uu of [u + 0.1, u + w - 0.1]) T.L3(q(uu, v, 0), q(uu, v, d1), L('#5d6266'), 0.025, { seed: seed + 'br' + uu, max: 2 });
        T.Q([q(u, v + h, d0), q(u + w, v + h, d0), q(u + w, v + h, d1), q(u, v + h, d1)], T.L('#e2e1d6', [0, 1, 0], ctr, 1.05), { seed: seed + 't', flat: true, wob: 0.15 });
        T.Q(box, L('#d4d3c6', 1.0), { seed: seed + 'f', flat: s < 18, wob: 0.15, drift: 0.03 });
        if (s > 12) {
            const cx = u + 0.3, cy = v + h / 2, ring = Array.from({ length: 16 }, (_, i) => q(cx + Math.cos((i / 16) * 6.283) * 0.2, cy + Math.sin((i / 16) * 6.283) * 0.2, d1 + 0.005));
            T.Q(ring, L('#55595e', 0.9), { seed: seed + 'g', flat: true, wob: 0.1 });
            for (let k = -2; k <= 2; k++) T.L3(q(cx - 0.19, cy + k * 0.07, d1 + 0.006), q(cx + 0.19, cy + k * 0.07, d1 + 0.006), L('#b9b9ae'), 0.008, { seed: seed + 'gl' + k, max: 1.2, alpha: 0.8 });
            for (let k = 0; k < 5; k++) T.L3(q(u + 0.58, v + 0.1 + k * 0.08, d1 + 0.004), q(u + 0.74, v + 0.1 + k * 0.08, d1 + 0.004), L('#8f8f86'), 0.008, { seed: seed + 'lv' + k, max: 1.2, alpha: 0.7 });
        }
        T.L3(q(u + w - 0.05, v + h * 0.6, d0 + 0.05), q(u + w + 0.05, v + h + 0.9, 0.03), L('#e8e4d4', 1.1), 0.05, { seed: seed + 'p', max: 4 });
        if (v > 0.5 && s > 10) T.L3(q(u + 0.15, v, d0 + 0.1), q(u + 0.17, Math.max(0.05, v - 1.2), 0.02), L('#8a8e90'), 0.015, { seed: seed + 'dr', max: 1.4, alpha: 0.7 });
    }
    // road.js's houses lent to it on the road past the crossing (RLOTS), dressed in our views the
    // way ours are: on an end wall that faces the camera, in the strips road.js leaves clear of its
    // window (from its front corner to 1.15 m in, the last 1.5 m to its back corner): the gas water
    // heater with its flue and pipes, the air conditioner's outdoor unit (on its bracket upstairs
    // with the pipe's duct, or on the ground), the meter, pots at the foot; on a two-storey
    // house's front, an outdoor unit on the balcony behind its rail
    function rlotDims(L) {
        const HALF = Road.HALF;
        if (L.kind === 'shop') return { xf: HALF + 0.2, xb: HALF + 8.5, za: L.z0 - 0.2, zb: L.z1 + 0.2, h: 5.6, floors: 2 };
        const back = L.kind === 'garage' ? 5.2 : L.back, deep = L.kind === 'garage' ? 7 : L.deep, floors = L.kind === 'garage' ? 2 : L.floors;
        return { xf: HALF + back, xb: HALF + back + deep, za: L.z0 - 0.6, zb: L.z1 + 0.6, h: floors === 2 ? 5.6 : 2.9, floors };
    }
    function rlotDress(T, L, ze, sg) {
        const { c } = T, d = rlotDims(L), sx = L.s, n = [0, 0, sg], ctr = [sx * (d.xf + d.xb) / 2, 1.5, ze];
        if (!T.sees(ctr, n)) return;
        const s = T.S(ctr);
        if (s < 7) return;
        const hv = (k) => P.h1(String(L.seed) + sg, k);
        // the wall as u from its front corner in, v up, dd out of it
        const q = (u, v, dd = 0) => [sx * (d.xf + u), v, ze + sg * dd];
        const Lc = (col, k = 1) => T.L(col, n, ctr, k), W2 = d.xb - d.xf;
        // the water heater: its white case, the flue's grille, the pipes down to the ground
        {
            const u = W2 - 1.35 + hv(1) * 0.15, v = 1.25;
            T.Q([q(u, v, 0.2), q(u + 0.45, v, 0.2), q(u + 0.45, v + 0.62, 0.2), q(u, v + 0.62, 0.2)], Lc('#e4e2d8', 1.05), { seed: 'wh' + L.seed + sg, flat: s < 20, wob: 0.15 });
            T.Q([q(u + 0.45, v, 0.2), q(u + 0.45, v, 0.02), q(u + 0.45, v + 0.62, 0.02), q(u + 0.45, v + 0.62, 0.2)], Lc('#b8b6aa', 0.9), { seed: 'whs' + L.seed + sg, flat: true, wob: 0.1 });
            if (s > 12) {
                T.Q([q(u + 0.1, v + 0.36, 0.205), q(u + 0.35, v + 0.36, 0.205), q(u + 0.35, v + 0.54, 0.205), q(u + 0.1, v + 0.54, 0.205)], Lc('#3a3e44'), { seed: 'whf' + L.seed, flat: true, wob: 0.1 });
                for (let k = 1; k < 4; k++) T.L3(q(u + 0.1, v + 0.36 + k * 0.045, 0.21), q(u + 0.35, v + 0.36 + k * 0.045, 0.21), Lc('#c9c8bc'), 0.008, { seed: 'whl' + k, max: 1, alpha: 0.8 });
                T.dab3(q(u + 0.36, v + 0.12, 0.21), 0.025, 0.025, T.mode ? pc('#ff7a4a') : Lc('#7a3a2a'), { seed: 'whd' + L.seed });
            }
            for (const [du, col] of [[0.08, '#b0743e'], [0.18, '#9a9c96'], [0.3, '#b0743e']]) T.L3(q(u + du, v, 0.12), q(u + du, 0.05, 0.06), Lc(col, 1.05), 0.022, { seed: 'whp' + du + L.seed, max: 2.4, taper: false });
        }
        // the air conditioner: upstairs on its bracket near the front corner, or on the ground at the back
        if (d.floors > 1 && hv(2) < 0.7) {
            aircon(T, q, n, 0.3, 2.85, ctr, s, 'rac' + L.seed + sg);
            T.L3(q(1.05, 3.4, 0.08), q(1.05, 3.95, 0.08), Lc('#e8e4d4', 1.1), 0.08, { seed: 'rad' + L.seed + sg, max: 6, taper: false });
        } else if (hv(3) < 0.75) aircon(T, q, n, W2 - 2.35, 0.08, ctr, s, 'rag' + L.seed + sg);
        // the meter by the front corner
        T.Q([q(0.38, 1.45, 0.1), q(0.68, 1.45, 0.1), q(0.68, 1.85, 0.1), q(0.38, 1.85, 0.1)], Lc('#8e938c', 1.0), { seed: 'rm' + L.seed + sg, flat: true, wob: 0.1 });
        if (s > 14) T.dab3(q(0.53, 1.7, 0.11), 0.08, 0.08, Lc('#cfd6d2', 1.2), { seed: 'rmg' + L.seed + sg });
        // pots at the wall's foot
        if (s > 9) for (let k = 0; k < 3; k++) if (hv(10 + k) < 0.7) {
            const u = W2 - 0.4 - k * 0.32, rr = 0.1 + hv(20 + k) * 0.05;
            T.Q([q(u - rr, 0, 0.25), q(u + rr, 0, 0.25), q(u + rr * 1.2, rr * 2.2, 0.25), q(u - rr * 1.2, rr * 2.2, 0.25)], Lc(['#a8603e', '#6a7a8a', '#c9c2b0'][k % 3], 0.95), { seed: 'rp' + k + L.seed, flat: true, wob: 0.2 });
            T.dab3(q(u, rr * 2.2 + rr * 1.2, 0.25), rr * 2.6, rr * 2.2, Lc(['#3f6a3a', '#56784a', '#2f5a3a'][k % 3], 0.9), { seed: 'rpl' + k + L.seed });
        }
    }
    function rlotFront(T, L) {
        const d = rlotDims(L);
        if (L.kind !== 'home' || d.floors < 2) return;
        const sx = L.s, n = [-sx, 0, 0], ctr = [sx * d.xf, 3.2, (d.za + d.zb) / 2];
        if (!T.sees(ctr, n)) return;
        const s = T.S(ctr), hl = d.za - d.zb, b1 = Math.min(hl - 0.4, 4.2);
        if (s < 8 || b1 < 2) return;
        // (A: along the front from za, out of it towards the road)
        const q = (u, v, dd = 0) => [sx * (d.xf - dd), v, d.za - u];
        aircon(T, q, n, b1 - 1.05, 3.1, ctr, s, 'rfa' + L.seed);
    }
    // The T's west corner: an open coin parking (the road from the store's doors is seen up past
    // it). In from the road (u, metres from the road's edge) and along it (z): the gutter's lids,
    // the asphalt with its cracks, patches and oil; three bays nose-in, their lines and numbers, a
    // lock plate in each (the steel flap that rises under a parked car, down: no car tonight),
    // the wheel stops; the block walls at the back and on the north side; the pay machine in the
    // back corner; on the corner the sign on its pole, a light box, and the lamp over the lot.
    const PARKC = { asph: '#55595f', patch: '#4a4e54', line: '#e6e4da', lid: '#a8a79e', wall: '#b1b0a5', cap: '#cfcec3', steel: '#6c7378', plate: '#5c6166', yel: '#e2b632', box: '#2f62a8', machine: '#98a3aa', lamp: '#eef6e8' };
    function parkLot(T, L) {
        const { c, mode } = T, sx = L.s, H0 = Road.HALF, up = [0, 1, 0], za = L.z1, zb = L.z0, U1 = 8.5;
        const X = (u) => sx * (H0 + u), P3 = (u, y, z) => [X(u), y, z], zm = (za + zb) / 2;
        const ctr = P3(4, 0.5, zm);
        if (!T.on(ctr, 900) || c.depth(ctr) < -12) return;
        const s = T.S(ctr), Lg = (col, u, z, k = 1) => T.L(col, up, P3(u, 0, z), k), r = P.rng('park' + L.seed);
        const gq = (u0, u1, z0, z1, y = 0.004) => [P3(u0, y, z0), P3(u1, y, z0), P3(u1, y, z1), P3(u0, y, z1)];
        const facing = [-sx, 0, 0];   // the faces that look back to the road
        // the ground: the gutter's concrete lids along the road, the asphalt
        T.Q(gq(0, 0.32, za, zb, 0.006), Lg(PARKC.lid, 0.15, zm), { seed: 'pklid', drift: 0.04, wob: 0, streak: 0.5 });
        if (s > 12) for (let z = za + 0.6; z < zb; z += 0.6) T.L3(P3(0.02, 0.007, z), P3(0.3, 0.007, z), Lg('#6f6e68', 0.15, z), 0.012, { seed: 'pkj' + z.toFixed(1), max: 2, alpha: 0.7 });
        if (s > 30) for (let z = za + 0.3; z < zb; z += 0.6) for (const du of [0.1, 0.22]) T.dab3(P3(du, 0.008, z), 0.025, 0.012, Lg('#45443f', du, z), { seed: 'pkh' + z.toFixed(1) + du, alpha: 0.8 });
        T.Q(gq(0.32, U1, za, zb), Lg(PARKC.asph, 4, zm), { seed: 'pkas', drift: 0.05, wob: 0, streak: 1.1, len: 90, dir: 0.4 });
        // patches of newer asphalt, the cracks, the oil where the cars stand, tyre marks
        for (let k = 0; k < 4; k++) {
            const u0 = 0.6 + r() * 6, z0 = lerp(za + 0.3, zb - 1.6, r()), du = 0.8 + r() * 1.4, dz = 0.6 + r() * 1.2;
            T.Q(gq(u0, u0 + du, z0, z0 + dz, 0.005), Lg(PARKC.patch, u0, z0), { seed: 'pkp' + k, drift: 0.04, wob: 0.5, streak: 0.8 });
        }
        if (s > 10) for (let k = 0; k < 9; k++) {
            let u = 0.5 + r() * 7.5, z = lerp(za, zb, r()), a = r() * 6.3;
            const pts = [];
            for (let j = 0; j < 6; j++) { pts.push([u, z]); a += (r() - 0.5) * 1.2; u += Math.cos(a) * 0.25; z += Math.sin(a) * 0.25; }
            for (let j = 0; j < pts.length - 1; j++) T.L3(P3(pts[j][0], 0.006, pts[j][1]), P3(pts[j + 1][0], 0.006, pts[j + 1][1]), Lg('#2e3136', u, z), 0.008, { seed: 'pkc' + k + j, max: 2, alpha: 0.75, wob: 0.4, dry: 0.2 });
        }
        // the bays: lines across, a number at the head, a lock plate, the wheel stops
        const nb = 3, b0 = za + 0.45, bw = (zb - 0.35 - b0) / nb, ua = 1.4, ub = 6.4;
        for (let i = 0; i <= nb; i++) {
            const z = b0 + i * bw;
            T.F(gq(ua, ub, z - 0.06, z + 0.06, 0.007), Lg(PARKC.line, 3.5, z, 1.05), 0.85);
            if (s > 18) for (let k = 0; k < 6; k++) { const u = ua + r() * (ub - ua); T.dab3(P3(u, 0.008, z + (r() - 0.5) * 0.08), 0.05 + r() * 0.1, 0.02, Lg(PARKC.asph, u, z), { seed: 'pkw' + i + k, rot: 0, alpha: 0.5 }); }
        }
        for (let i = 0; i < nb; i++) {
            const zc = b0 + (i + 0.5) * bw;
            // oil: the dark under where the engines stand, and the tyres' tracks in and out
            T.dab3(P3(ua + 0.9, 0.006, zc), 0.55, 0.35, Lg('#2d3034', ua + 1, zc), { seed: 'pko' + i, rot: 0.2, alpha: 0.35 });
            T.dab3(P3(ub - 1.3, 0.006, zc + 0.1), 0.4, 0.3, Lg('#2a2d31', ub - 1, zc), { seed: 'pko2' + i, rot: 0.5, alpha: 0.3 });
            if (s > 14) for (const dz of [-0.75, 0.75]) T.L3(P3(0.4, 0.006, zc + dz * 0.8), P3(ub - 0.4, 0.006, zc + dz), Lg('#3b3e43', 3, zc), 0.16, { seed: 'pkt' + i + dz, max: 14, alpha: 0.22, dry: 0.5, n: 3 });
            // the number, painted at the head of the bay (read from the road)
            const ch = 0.55, cw = 0.38;
            // (read facing into the lot: the reader's right is [0, 0, −sx], down is back to the road)
            T.text3(String(i + 1), P3(ub - 0.15, 0.008, zc + (sx * cw) / 2), [0, 0, -sx * cw], [-sx * ch, 0, 0], Lg(PARKC.line, ub, zc, 1.05), { seed: 'pkn' + i, wk: 0.16 });
            // the lock plate: a steel plate, its flap's lip striped yellow and black
            const pu0 = 3.0, pu1 = 3.75, pz0 = zc - 0.42, pz1 = zc + 0.42;
            T.Q(gq(pu0, pu1, pz0, pz1, 0.03), Lg(PARKC.plate, pu0, zc, 1.05), { seed: 'pkl' + i, flat: true, wob: 0.15 });
            if (s > 20) {
                for (let k = 0; k < 6; k++) { const z0 = pz0 + (k / 6) * (pz1 - pz0); T.F(gq(pu1 - 0.12, pu1, z0, z0 + (pz1 - pz0) / 12, 0.032), Lg(PARKC.yel, pu1, z0, 1.1), 1); T.F(gq(pu1 - 0.12, pu1, z0 + (pz1 - pz0) / 12, z0 + (pz1 - pz0) / 6, 0.032), Lg('#26282b', pu1, z0), 1); }
                for (const z of [pz0 + 0.06, pz1 - 0.06]) T.dab3(P3(pu0 + 0.08, 0.034, z), 0.02, 0.02, Lg('#9aa1a6', pu0, z, 1.2), { seed: 'pkb' + i + z });
                T.L3(P3(pu0, 0.031, pz0), P3(pu0, 0.031, pz1), Lg('#30343a', pu0, zc), 0.015, { seed: 'pke' + i, max: 2 });
            }
            // the wheel stops: concrete with a yellow band
            for (const dz of [-0.5, 0.5]) {
                const z0 = zc + dz - 0.3, z1 = zc + dz + 0.3, u0 = ub - 0.75, u1 = ub - 0.6;
                block(T, Math.min(X(u0), X(u1)), Math.max(X(u0), X(u1)), 0, 0.1, z0, z1, { top: Lg('#b9b7ad', u0, zc, 1.05), x: T.L('#a2a097', facing, P3(u0, 0.05, zc)), z: T.L('#a9a79e', [0, 0, 1], P3(u0, 0.05, zc)) }, { seed: 'pks' + i + dz });
                if (s > 25) T.F(gq(u0, u1, z0 + 0.22, z1 - 0.22, 0.102), Lg(PARKC.yel, u0, zc, 1.1), 0.9);
            }
        }
        // the walls: at the back, and on the north side along the next lot
        const wall = (a, b, hgt, n, seed) => {
            const mid = lerp3(a, b, 0.5);
            T.Q([a, b, [b[0], hgt, b[2]], [a[0], hgt, a[2]]], T.L(PARKC.wall, n, mid), { seed, drift: 0.04, flat: s < 6, streak: 0.5, dir: Math.PI / 2 });
            T.L3([a[0], hgt, a[2]], [b[0], hgt, b[2]], T.L(PARKC.cap, n, mid, 1.1), 0.07, { seed: seed + 'c', max: 6 });
            if (s > 12) {
                const len = Math.hypot(b[0] - a[0], b[2] - a[2]);
                for (let y = 0.2; y < hgt - 0.05; y += 0.2) T.L3([a[0], y, a[2]], [b[0], y, b[2]], T.L('#8d8c82', n, mid), 0.008, { seed: seed + 'r' + y.toFixed(1), max: 1.6, alpha: 0.55, n: 2 });
                for (let k = 0; k < len * 2.5; k++) { const v = r(), y = 0.2 * Math.floor(r() * (hgt / 0.2)); const p = lerp3(a, b, v); T.L3([p[0], y, p[2]], [p[0], y + 0.2, p[2]], T.L('#8d8c82', n, mid), 0.008, { seed: seed + 'v' + k, max: 1.6, alpha: 0.45 }); }
                for (let k = 0; k < len * 1.5; k++) { const p = lerp3(a, b, r()); T.L3([p[0], hgt - 0.02, p[2]], [p[0], hgt - 0.3 - r() * 0.6, p[2]], T.L('#7d7c74', n, mid), 0.03, { seed: seed + 'd' + k, max: 5, alpha: 0.25, dry: 0.5 }); }
            }
        };
        wall(P3(U1, 0, za), P3(U1, 0, zb), 1.2, facing, 'pkwb');
        wall(P3(1.0, 0, zb), P3(U1, 0, zb), 1.2, [0, 0, -1], 'pkwn');
        // weeds at the walls' feet and in the gutter's joints
        if (s > 10) for (let k = 0; k < 40; k++) {
            const atBack = r() < 0.6, u = atBack ? U1 - 0.05 - r() * 0.15 : 1.0 + r() * 7.4, z = atBack ? lerp(za, zb, r()) : zb - 0.05 - r() * 0.12, h = 0.08 + r() * 0.25;
            for (let j = 0; j < 3; j++) T.L3(P3(u, 0, z), P3(u + (r() - 0.5) * 0.12, h * (0.6 + r() * 0.4), z + (r() - 0.5) * 0.12), Lg(r() < 0.3 ? '#8a8a5a' : '#556b45', u, z), 0.012, { seed: 'pkg' + k + j, max: 2.5, alpha: 0.85 });
        }
        // the pay machine in the back corner, its face to the road
        {
            const u0 = 7.1, u1 = 7.52, z0 = zb - 0.95, z1 = zb - 0.45, hh = 1.38, n = facing, mz = (z0 + z1) / 2, p = P3(u0, 0.8, mz);
            block(T, Math.min(X(u0), X(u1)), Math.max(X(u0), X(u1)), 0, hh, z0, z1, { top: T.L('#b8c0c5', up, p), x: T.L(PARKC.machine, n, p), z: T.L(mix(C(PARKC.machine), C('#5a6268'), 0.25), [0, 0, -1], p) }, { seed: 'pkm' });
            block(T, Math.min(X(u0 - 0.06), X(u1 + 0.02)), Math.max(X(u0 - 0.06), X(u1 + 0.02)), hh, hh + 0.06, z0 - 0.04, z1 + 0.04, T.L('#6f7a82', up, p, 1.05), { seed: 'pkmh' });
            if (T.sees(p, n) && s > 8) {
                const fq = (z0f, z1f, y0, y1) => [P3(u0 - 0.004, y0, z0f), P3(u0 - 0.004, y0, z1f), P3(u0 - 0.004, y1, z1f), P3(u0 - 0.004, y1, z0f)];
                T.F(fq(z0 + 0.06, z1 - 0.06, 1.0, 1.22), mode ? pc('#9fe0b2') : T.L('#5a7a68', n, p), 1);
                if (s > 25) T.text3('0', P3(u0 - 0.006, 1.18, z0 + 0.1), [0, 0, 0.05], [0, -0.12, 0], mode ? pc('#2d5a3c') : T.L('#2a3a30', n, p), { seed: 'pkd', wk: 0.2 });
                for (let i = 0; i < 3; i++) T.F(fq(z0 + 0.08 + i * 0.12, z0 + 0.16 + i * 0.12, 0.86, 0.93), T.L(['#e6e4da', '#e6e4da', '#d8463e'][i], n, p, 1.1), 1);
                T.F(fq(z0 + 0.12, z1 - 0.12, 0.72, 0.76), T.L('#2c2f33', n, p), 1);
                T.F(fq(z0 + 0.1, z1 - 0.1, 0.42, 0.52), T.L(PARKC.yel, n, p, 1.05), 1);
                T.F(fq(z0 + 0.14, z1 - 0.14, 0.45, 0.49), T.L('#2c2f33', n, p), 1);
                T.halo(P3(u0 - 0.05, 1.11, mz), 0.35, '#bff2cf', mode ? 0.25 : 0, { seed: 77 });
            }
        }
        // the sign on its pole at the corner: a light box with the P, 24H under it, the rates plate
        {
            const pu = 0.45, pz = za + 0.5, top = 3.35, base = P3(pu, 0, pz);
            T.L3(base, P3(pu, top, pz), T.L(PARKC.steel, facing, P3(pu, 1.5, pz), 1.05), 0.075, { seed: 'pkpole', max: 12 });
            if (s > 14) T.L3(P3(pu + 0.02, 0, pz), P3(pu + 0.02, top, pz), T.L('#9aa2a8', [0, 0, -1], P3(pu, 1.5, pz), 1.2), 0.02, { seed: 'pkpl', max: 3, alpha: 0.7 });
            const bu0 = pu + 0.05, bu1 = pu + 0.82, by0 = 2.25, by1 = 3.2, bz0 = pz - 0.08, bz1 = pz + 0.08;
            for (const [zf, nz] of [[bz0, -1], [bz1, 1]]) {
                const n = [0, 0, nz], p = P3((bu0 + bu1) / 2, (by0 + by1) / 2, zf);
                if (!T.sees(p, n)) continue;
                const fq = (u0, u1, y0, y1, d = 0) => [P3(u0, y0, zf + nz * d), P3(u1, y0, zf + nz * d), P3(u1, y1, zf + nz * d), P3(u0, y1, zf + nz * d)];
                const lit = (col, k = 1) => (mode ? mul(C(col), 1.0) : T.L(col, n, p, k));
                T.Q(fq(bu0, bu1, by0, by1), lit('#f1f0ea'), { seed: 'pkbx' + nz, flat: true, wob: 0.15 });
                T.F(fq(bu0 + 0.05, bu1 - 0.05, by0 + 0.3, by1 - 0.05, 0.002), lit(PARKC.box), 1);
                // the P: its reader's right is [-n.z, 0, n.x]
                const right = [-n[2], 0, n[0]], w0 = (bu1 - bu0) * 0.5, ox = (bu0 + bu1) / 2;
                // (the kit's lettering has no Latin: the P is two strokes, its stem and its bowl)
                const o3 = add3(P3(ox, by1 - 0.1, zf + nz * 0.004), right, -w0 * 0.42), cellP = (x, y) => add3(add3(o3, right, x * w0), [0, -1, 0], y * 0.46);
                const bowl = [[0.2, 0.06], [0.52, 0.06]];
                for (let k = 1; k < 8; k++) { const a = -Math.PI / 2 + (k / 8) * Math.PI; bowl.push([0.52 + 0.3 * Math.cos(a), 0.29 + 0.23 * Math.sin(a)]); }
                bowl.push([0.52, 0.52], [0.2, 0.52]);
                const pc3 = lit('#f8f8f2', 1.2);
                T.L3(cellP(0.2, 0.04), cellP(0.2, 0.96), pc3, 0.075, { seed: 'pkPs' + nz, max: 40, taper: false, wob: 0.1 });
                for (let k = 0; k < bowl.length - 1; k++) T.L3(cellP(...bowl[k]), cellP(...bowl[k + 1]), pc3, 0.07, { seed: 'pkPb' + nz + k, max: 40, taper: false, wob: 0.1, over: 0.6 });
                const o4 = add3(P3(ox, by0 + 0.25, zf + nz * 0.004), right, -0.33);
                T.text3('24ジカン', o4, right.map((v) => v * 0.1), [0, -0.16, 0], lit('#2f62a8', 1.1), { seed: 'pk24' + nz, gap: 0.08, wk: 0.15 });
                T.L3(P3(bu0, by0, zf + nz * 0.003), P3(bu1, by0, zf + nz * 0.003), T.L('#3a3f45', n, p), 0.03, { seed: 'pkbe' + nz, max: 3 });
                // the rates plate under it on the pole
                const pq = fq(bu0 + 0.08, bu1 - 0.12, 1.55, 1.95, 0.03);
                T.Q(pq, T.L('#ecebe4', n, p, 1.05), { seed: 'pkr' + nz, flat: true, wob: 0.15 });
                if (s > 30) {
                    const o5 = add3(P3(ox - 0.02, 1.9, zf + nz * 0.034), right, -0.26);
                    T.text3('30フン', o5, right.map((v) => v * 0.1), [0, -0.12, 0], T.L('#2c2f33', n, p), { seed: 'pkr1' + nz, gap: 0.1, wk: 0.15 });
                    const o6 = add3(P3(ox - 0.02, 1.74, zf + nz * 0.034), right, -0.26);
                    T.text3('100円', o6, right.map((v) => v * 0.1), [0, -0.12, 0], T.L('#c8402e', n, p), { seed: 'pkr2' + nz, gap: 0.1, wk: 0.15 });
                }
                T.halo(p, 1.0, '#d6e6ff', mode ? 0.28 : 0, { seed: 78 + nz });
            }
            // the lamp over the lot on the pole's top: its arm, the head, its light
            const lp = P3(pu + 0.75, top + 0.05, pz);
            T.L3(P3(pu, top, pz), lp, T.L(PARKC.steel, up, lp, 1.05), 0.04, { seed: 'pkarm', max: 5 });
            T.L3(P3(pu + 0.6, top + 0.02, pz), P3(pu + 0.95, top + 0.02, pz), mode ? pc(PARKC.lamp) : T.L('#c9cfc8', [0, -1, 0], lp), 0.07, { seed: 'pklamp', max: 8 });
            T.halo(lp, 1.6, LAMPC, mode ? 0.3 : 0, { sy: 0.8, seed: 79 });
            T.halo(lp, 0.5, TUBE, mode ? 0.5 : 0, { star: mode ? 1 : 0, seed: 80 });
        }
    }
    // the front of a house: the stucco's patches and the rain's runs; the balcony upstairs with
    // the laundry pole and what hangs on it (a futon over the rail some days); the porch under
    // its little roof, the door, the light by it, the nameplate, the meters; the block wall with
    // its gate, the post box on its pier, the pots along it, a bicycle by the gate
    function houseDress(T, b, f, col, ctr, s, sd) {
        const front = sd === b.face && b.kind !== 'shop', { mode } = T, n = f.n, r = P.rng('hd' + b.id + sd), hv = (k) => P.h1(b.id * 31 + 7, k), L = (cc, k) => T.L(cc, n, ctr, k);
        const q = (u, v, d = 0) => [f.o[0] + f.U[0] * u + n[0] * d, v, f.o[2] + f.U[2] * u + n[2] * d], len = f.len;
        if (s > 10) {
            for (let k = 0; k < Math.round(len * b.h * 0.6); k++) { const u = r() * len, v = 0.5 + r() * (b.h - 0.8); T.dab3(q(u, v, 0.005), 0.25 + r() * 0.5, 0.15 + r() * 0.3, r() < 0.5 ? mul(col, 0.92) : mix(col, pc('#ffffff'), 0.06), { seed: 'st' + b.id + k, alpha: 0.35 }); }
            for (let k = 0; k < Math.round(len * 0.5); k++) { const u = r() * len, v = b.h - 0.3 - r() * 0.5; T.L3(q(u, v, 0.004), q(u + (r() - 0.5) * 0.05, v - 0.6 - r() * 1.4, 0.004), mul(col, 0.8), 0.04 + r() * 0.05, { seed: 'rn' + b.id + k, alpha: 0.3, max: 4, dry: 0.5 }); }
        }
        // the balcony
        if (b.floors >= 2 && b.kind !== 'apt' && f.len > 4.5 && P.h1(b.id * 7 + sd.charCodeAt(0) + sd.charCodeAt(1), 21) < (front ? 0.65 : 0.4)) {
            const ua = len * (0.12 + hv(22) * 0.15), ub = Math.min(len - 0.4, ua + 3 + hv(23) * 1.5), y = 2.85, D = 0.9, ry = y + 1.05;
            T.Q([q(ua, y, 0), q(ub, y, 0), q(ub, y, D), q(ua, y, D)], T.L(mix(col, pc('#8a8e90'), 0.4), [0, 1, 0], ctr), { seed: 'bs' + b.id, flat: true, wob: 0.15 });
            T.Q([q(ua, y - 0.18, D), q(ub, y - 0.18, D), q(ub, y, D), q(ua, y, D)], L(mul(col, 0.85)), { seed: 'bse' + b.id, flat: true, wob: 0.15 });
            // the laundry pole and the laundry (behind the rail)
            T.L3(q(ua + 0.15, ry + 0.45, D * 0.55), q(ub - 0.15, ry + 0.45, D * 0.55), L('#c9ced0', 1.2), 0.03, { seed: 'lp' + b.id, max: 2.4 });
            for (const uu of [ua + 0.1, ub - 0.1]) T.L3(q(uu, ry + 0.6, 0.02), q(uu, ry + 0.45, D * 0.55), L('#8a8e90'), 0.02, { seed: 'lph' + b.id + uu, max: 1.8 });
            const LAUND = ['#f2f0e8', '#d8e4ee', '#e8c8c8', '#9ab0c8', '#f0e2b0', '#c8d8c0', '#4a5a7a'];
            for (let uu = ua + 0.3; uu < ub - 0.4; uu += 0.35 + r() * 0.3) { if (r() < 0.3) continue; const w = 0.25 + r() * 0.3, hgt = 0.35 + r() * 0.4, cc = LAUND[Math.floor(r() * LAUND.length)]; T.F([q(uu, ry + 0.44, D * 0.55), q(uu + w, ry + 0.44, D * 0.55), q(uu + w + 0.02, ry + 0.44 - hgt, D * 0.55), q(uu + 0.02, ry + 0.44 - hgt, D * 0.55)], L(cc, 0.95), 0.95); }
            // the rail: its top, the bars, and a futon hung over it
            for (let uu = ua + 0.06; uu < ub; uu += 0.12) T.L3(q(uu, y, D), q(uu, ry, D), L('#8f9496', 1.1), 0.014, { seed: 'bb' + b.id + uu.toFixed(2), max: 1.4 });
            T.L3(q(ua, ry, D), q(ub, ry, D), L('#c2c6c8', 1.2), 0.045, { seed: 'br' + b.id, max: 3.4 });
            for (const uu of [ua, ub]) T.L3(q(uu, y, D), q(uu, ry, D), L('#a8adb0', 1.1), 0.04, { seed: 'bp' + b.id + uu, max: 3 });
            if (!mode && hv(24) < 0.4) { const fa = ua + 0.4, fb = Math.min(ub - 0.3, fa + 1.6), fc = pc(['#e8b0b8', '#b8c8e8', '#f0e0b0'][b.id % 3]); T.Q([q(fa, ry + 0.06, D + 0.04), q(fb, ry + 0.06, D + 0.04), q(fb, ry - 0.7, D + 0.06), q(fa, ry - 0.7, D + 0.06)], L(fc, 1.05), { seed: 'fu' + b.id, flat: true, wob: 0.4 }); for (let k = 1; k < 4; k++) T.L3(q(fa, ry - k * 0.18, D + 0.07), q(fb, ry - k * 0.18, D + 0.07), L(mul(fc, 0.8)), 0.01, { seed: 'fup' + b.id + k, max: 1.2, alpha: 0.6 }); }
        }
        if (!front) {   // a side: the meters by the corner, a window's little roof
            for (const [mu, mv, mc] of [[0.4, 1.3, '#b8bcb8'], [0.4, 0.55, '#c8c4b0']]) { T.F([q(mu, mv, 0.015), q(mu + 0.32, mv, 0.015), q(mu + 0.32, mv + 0.42, 0.015), q(mu, mv + 0.42, 0.015)], L(mc, 1.05), 1); if (s > 14) T.dab3(q(mu + 0.16, mv + 0.26, 0.02), 0.07, 0.07, L('#3a3e44'), { seed: 'mt' + b.id + sd + mv }); }
            return;
        }
        // the porch: its roof, the door, the light, the plate, the meters
        const ud = len * (0.62 + hv(25) * 0.2), dw = 0.9;
        T.Q([q(ud - 0.65, 2.35, 0), q(ud + dw + 0.65, 2.35, 0), q(ud + dw + 0.65, 2.25, 0.85), q(ud - 0.65, 2.25, 0.85)], T.L(mul(b.roofc, 1.1), [n[0] * 0.3, 1, n[2] * 0.3], ctr), { seed: 'pr' + b.id, flat: true, wob: 0.15 });
        T.L3(q(ud - 0.65, 2.25, 0.86), q(ud + dw + 0.65, 2.25, 0.86), L(mul(b.roofc, 0.6)), 0.05, { seed: 'pre' + b.id, max: 3 });
        T.Q([q(ud, 0.1, 0.01), q(ud + dw, 0.1, 0.01), q(ud + dw, 2.05, 0.01), q(ud, 2.05, 0.01)], L(['#6a4a36', '#8a8e90', '#4a3a30'][b.id % 3], 0.95), { seed: 'door' + b.id, flat: true, wob: 0.15, drift: 0.03 });
        T.F([q(ud + 0.15, 1.2, 0.012), q(ud + dw - 0.15, 1.2, 0.012), q(ud + dw - 0.15, 1.9, 0.012), q(ud + 0.15, 1.9, 0.012)], mode ? mix(WINW, pc('#c8a070'), 0.3) : L('#9aa8b6'), 0.9);
        T.dab3(q(ud + dw - 0.12, 1.0, 0.03), 0.03, 0.03, L('#d8c890', 1.2), { seed: 'kn' + b.id });
        const lampP = q(ud - 0.3, 1.95, 0.08);
        T.dab3(lampP, 0.09, 0.12, mode ? pc('#ffe6b0') : L('#e8e4d8', 1.1), { seed: 'pl' + b.id });
        if (mode) T.halo(lampP, 1.1, WINW, 0.3, { sy: 0.9, seed: 700 + (b.id % 50) });
        T.F([q(ud + dw + 0.15, 1.45, 0.012), q(ud + dw + 0.55, 1.45, 0.012), q(ud + dw + 0.55, 1.6, 0.012), q(ud + dw + 0.15, 1.6, 0.012)], L('#f0ece0', 1.2), 1);
        if (s > 24) T.text3(RNAMES[b.id % RNAMES.length], add3(q(ud + dw + 0.18, 1.585, 0.014), [0, 0, 0]), f.U.map((v) => v * 0.12), [0, -0.12, 0], '#2a2a30', { seed: 'np' + b.id, gap: 0.08 });
        for (const [mu, mv, mc] of [[ud - 0.9, 1.3, '#b8bcb8'], [ud - 0.9, 0.55, '#c8c4b0']]) { T.F([q(mu, mv, 0.015), q(mu + 0.32, mv, 0.015), q(mu + 0.32, mv + 0.42, 0.015), q(mu, mv + 0.42, 0.015)], L(mc, 1.05), 1); if (s > 14) T.dab3(q(mu + 0.16, mv + 0.26, 0.02), 0.07, 0.07, L('#3a3e44'), { seed: 'mt' + b.id + mv }); }
        // the block wall and its gate, before the house
        const DW = 0.55, wy = 1.15, ga = ud - 0.2, gb = ud + dw + 0.2, BLK2 = pc('#b6b2a6');
        for (const [ua, ub] of [[0, ga], [gb, len]]) {
            if (ub - ua < 0.2) continue;
            T.Q([q(ua, 0, DW), q(ub, 0, DW), q(ub, wy, DW), q(ua, wy, DW)], L(BLK2), { seed: 'bw' + b.id + ua, drift: 0.05, wob: 0.2, streak: 0.6, dir: 0 });
            T.Q([q(ua, wy, DW - 0.08), q(ub, wy, DW - 0.08), q(ub, wy, DW + 0.08), q(ua, wy, DW + 0.08)], T.L(mix(BLK2, pc('#ffffff'), 0.1), [0, 1, 0], ctr), { seed: 'bwt' + b.id + ua, flat: true, wob: 0.1 });
            if (s > 9) {
                for (let v = 0.2; v < wy - 0.05; v += 0.2) T.L3(q(ua, v, DW + 0.002), q(ub, v, DW + 0.002), L(mul(BLK2, 0.68)), 0.012, { seed: 'bj' + b.id + ua + v.toFixed(1), alpha: 0.7, max: 1.4 });
                for (let v = 0, k = 0; v < wy - 0.1; v += 0.2, k++) for (let u = ua + (k % 2 ? 0.2 : 0.4); u < ub; u += 0.4) T.L3(q(u, v, DW + 0.002), q(u, v + 0.2, DW + 0.002), L(mul(BLK2, 0.7)), 0.01, { seed: 'bv' + b.id + u.toFixed(1) + k, alpha: 0.6, max: 1.2 });
                // the openwork blocks in a row, the stains of the rain under the capping
                for (let u = ua + 0.8; u < ub - 0.4; u += 2.4) T.F([q(u, 0.6, DW + 0.003), q(u + 0.4, 0.6, DW + 0.003), q(u + 0.4, 0.8, DW + 0.003), q(u, 0.8, DW + 0.003)], L(mul(BLK2, 0.45)), 0.85);
                T.L3(q(ua, wy - 0.06, DW + 0.003), q(ub, wy - 0.06, DW + 0.003), L(mul(BLK2, 0.75)), 0.08, { seed: 'bws' + b.id + ua, alpha: 0.35, max: 5, dry: 0.5 });
            }
        }
        for (const u of [ga - 0.15, gb]) T.Q([q(u, 0, DW - 0.1), q(u + 0.15, 0, DW - 0.1), q(u + 0.15, wy + 0.15, DW - 0.1), q(u, wy + 0.15, DW - 0.1)].map((p) => add3(p, n, 0.2)), L(mix(BLK2, pc('#d8d0c0'), 0.4), 1.05), { seed: 'gp' + b.id + u, flat: true, wob: 0.1 });
        for (let u = ga + 0.05; u < gb - 0.05; u += 0.1) T.L3(q(u, 0.05, DW), q(u, 1.0, DW), L('#6a6e72'), 0.012, { seed: 'gt' + b.id + u.toFixed(2), max: 1.2 });
        T.L3(q(ga, 1.0, DW), q(gb, 1.0, DW), L('#8a8e92'), 0.03, { seed: 'gtr' + b.id, max: 2 });
        T.Q([q(gb + 0.02, 0.85, DW + 0.18), q(gb + 0.38, 0.85, DW + 0.18), q(gb + 0.38, 1.2, DW + 0.18), q(gb + 0.02, 1.2, DW + 0.18)], L(b.id % 2 ? '#b8403a' : '#c8ccc6', 1.05), { seed: 'pb' + b.id, flat: true, wob: 0.1 });
        if (s > 12) T.L3(q(gb + 0.08, 1.12, DW + 0.19), q(gb + 0.32, 1.12, DW + 0.19), L('#2a2a2e'), 0.02, { seed: 'pbs' + b.id, max: 1.6 });
        // pots along the wall's foot, a bicycle by the gate
        for (let k = 0, u = 0.4 + r(); u < ga - 0.4 && k < 5; u += 0.5 + r() * 0.6, k++) {
            const pp = q(u, 0, DW + 0.25), pot = r() < 0.6 ? '#a8603e' : '#7a8a8e';
            T.Q([q(u - 0.13, 0, DW + 0.25), q(u + 0.13, 0, DW + 0.25), q(u + 0.16, 0.28, DW + 0.25), q(u - 0.16, 0.28, DW + 0.25)], L(pot, 1.05), { seed: 'po' + b.id + k, flat: true, wob: 0.2 });
            for (let j = 0; j < 5; j++) T.dab3(add3(pp, [0, 0.35 + r() * 0.3, 0]), 0.1 + r() * 0.12, 0.09 + r() * 0.1, L(['#4f7a4a', '#3e6a44', '#6a8a4a', '#b8404a'][j === 4 && r() < 0.5 ? 3 : Math.floor(r() * 3)], 0.95), { seed: 'pf' + b.id + k + j, alpha: 0.95 });
        }
        if (hv(26) < 0.5 && s > 9) {
            const u = gb + 0.9, d = DW + 0.55, R = 0.32, fc = L(['#b8403a', '#2f5f8c', '#d8d4c8', '#3a6a4a'][b.id % 4], 1.05);
            for (const du of [0, 1.05]) { const ring = Array.from({ length: 14 }, (_, i) => q(u + du + Math.cos((i / 14) * 6.283) * R, R + Math.sin((i / 14) * 6.283) * R, d)); for (let i = 0; i < 14; i++) T.L3(ring[i], ring[(i + 1) % 14], L('#2a2c30'), 0.025, { seed: 'bk' + b.id + du + i, max: 2 }); }
            T.L3(q(u, R, d), q(u + 0.45, R, d), fc, 0.035, { seed: 'bf1' + b.id, max: 2.4 });
            T.L3(q(u + 0.45, R, d), q(u + 0.75, 0.82, d), fc, 0.035, { seed: 'bf2' + b.id, max: 2.4 });
            T.L3(q(u + 0.3, 0.82, d), q(u + 0.75, 0.82, d), fc, 0.035, { seed: 'bf3' + b.id, max: 2.4 });
            T.L3(q(u + 0.3, 0.82, d), q(u + 0.45, R, d), fc, 0.035, { seed: 'bf4' + b.id, max: 2.4 });
            T.L3(q(u + 1.05, R, d), q(u + 0.9, 1.0, d), fc, 0.035, { seed: 'bf5' + b.id, max: 2.4 });
            T.L3(q(u + 0.8, 1.02, d), q(u + 1.05, 1.02, d), L('#2a2c30'), 0.03, { seed: 'bh' + b.id, max: 2 });
            T.Q([q(u + 1.0, 0.78, d), q(u + 1.32, 0.78, d), q(u + 1.32, 1.0, d), q(u + 1.0, 1.0, d)], L('#a8acae', 1.05), { seed: 'bkb' + b.id, flat: true, wob: 0.1 });
            T.dab3(q(u + 0.32, 0.88, d), 0.1, 0.035, L('#2a2420'), { seed: 'bsd' + b.id });
        }
    }
    function window_(T, q, u0, u1, v0, v1, lamp, s, id, n, ctr) {
        const { g, c, mode } = T, frame = T.L('#c9cbc4', n, ctr), glass = T.L(mode ? '#2a3a52' : '#8b9cb3', n, ctr);
        const pts = [q(u0, v0), q(u1, v0), q(u1, v1), q(u0, v1)];
        if (s < 3) { T.F(pts, lamp ? WINW : glass, lamp ? 0.85 : 0.6); return; }
        T.F([q(u0 - 0.05, v0 - 0.05), q(u1 + 0.05, v0 - 0.05), q(u1 + 0.05, v1 + 0.05), q(u0 - 0.05, v1 + 0.05)], frame, 0.9);
        const warm = P.h1(id, 9) < 0.45, lc = warm ? WINW : WINC;
        if (lamp) {
            const sc = boxed(c.poly(pts));
            if (sc.length > 2) P.grade(g, sc, c.pt(q((u0 + u1) / 2, v1)), c.pt(q((u0 + u1) / 2, v0)), [lc, mix(lc, warm ? '#f2a95e' : '#c6d6bb', 0.35)], { seed: 'wl' + id, flat: s < 12, wob: 0.3 });
            // curtains drawn to the sides, one of them half across
            const cc = mix(CURT[Math.floor(P.h1(id, 3) * CURT.length)], lc, 0.35), k = P.h1(id, 4);
            T.F([q(u0, v0), q(u0 + (u1 - u0) * (0.18 + k * 0.25), v0), q(u0 + (u1 - u0) * (0.12 + k * 0.2), v1), q(u0, v1)], cc, 0.85);
            if (k > 0.4) T.F([q(u1 - (u1 - u0) * 0.22, v0), q(u1, v0), q(u1, v1), q(u1 - (u1 - u0) * 0.16, v1)], cc, 0.85);
            if (s > 9 && P.h1(id, 6) < 0.35) T.dab3(q((u0 + u1) / 2 + 0.1, (v0 + v1) / 2), 0.25, 0.5, mix(lc, '#5a4636', 0.6), { seed: 'fig' + id, alpha: 0.5 });
            // what stands on the sill against the light, and the light spilt down the wall under it
            if (s > 12) for (let k = 0; k < 2; k++) if (P.h1(id, 11 + k) < 0.5) { const uu = lerp(u0 + 0.1, u1 - 0.1, P.h1(id, 13 + k)); T.dab3(q(uu, v0 + 0.08), 0.07 + P.h1(id, 15 + k) * 0.06, 0.08 + P.h1(id, 17 + k) * 0.1, mix(lc, '#3a3028', 0.7), { seed: 'sl' + id + k, alpha: 0.9 }); }
            if (LIGHTS && s > 4) { const sp = boxed(c.poly([q(u0 - 0.3, v0 - 1.4), q(u1 + 0.3, v0 - 1.4), q(u1 + 0.1, v0), q(u0 - 0.1, v0)])); if (sp.length > 2) P.soft(g, Math.max(2, s * 0.25), (gg) => P.veil(gg, sp, c.pt(q((u0 + u1) / 2, v0)), c.pt(q((u0 + u1) / 2, v0 - 1.4)), lc, mode ? 0.3 : 0.12, 0), { op: 'screen' }); }
            // its glow, painted in place so that the roofs nearer the eye cover it
            if (LIGHTS && s > 5) { const m = c.P({ x: q((u0 + u1) / 2, 0)[0], y: (v0 + v1) / 2, z: q((u0 + u1) / 2, 0)[2] }); if (m.depth > 0.5) P.glow(g, m.x, m.y, (u1 - u0) * 0.6 * m.s, (u1 - u0) * 0.6 * m.s, lc, mode ? 0.12 : 0.05, 'screen'); }
        } else {
            const sc = boxed(c.poly(pts));
            if (sc.length > 2) P.grade(g, sc, c.pt(q(u0, v1)), c.pt(q(u1, v0)), [mix(glass, '#6f7f96', 0.2), glass, mul(glass, 0.8)], { seed: 'wg' + id, flat: s < 12, wob: 0.3 });
            if (s > 10 && P.h1(id, 7) < 0.5) T.F([q(u0, v0), q(u1, v0), q(u1, v1), q(u0, v1)], mix(glass, CURT[Math.floor(P.h1(id, 3) * CURT.length)], 0.25), 0.5);
        }
        if (s > 6) {   // the sash: the meeting rails of the two panes, the sill
            T.L3(q((u0 + u1) / 2, v0), q((u0 + u1) / 2, v1), frame, 0.045, { seed: 'sm' + id, max: 3, alpha: 0.9 });
            T.L3(q(u0 - 0.08, v0 - 0.06), q(u1 + 0.08, v0 - 0.06), mul(frame, 0.9), 0.06, { seed: 'ss' + id, max: 3.5 });
        }
        if (s > 11 && v0 > 2) {   // the storm shutters' box beside the upstairs window
            T.F([q(u0 - 0.55, v0), q(u0 - 0.06, v0), q(u0 - 0.06, v1), q(u0 - 0.55, v1)], mul(frame, 0.85), 0.9);
            for (let k = 1; k < 4; k++) T.L3(q(u0 - 0.55 + k * 0.12, v0), q(u0 - 0.55 + k * 0.12, v1), mul(frame, 0.6), 0.015, { seed: 'sb' + id + k, alpha: 0.5, max: 1.4 });
        }
    }
    function roof(T, b, ctr, s) {
        const { c, g } = T, o = 0.45, y = b.h, rc = b.roofc;
        if (b.roof === 'flat') {
            const pts = [[b.x0, y, b.z0], [b.x1, y, b.z0], [b.x1, y, b.z1], [b.x0, y, b.z1]];
            if (c.eye[1] > y) T.Q(pts, T.L(mix(b.wall, '#8a8f8f', 0.4), [0, 1, 0], ctr), { seed: 'rf' + b.id, flat: s < 5, drift: 0.04, wob: 0.3 });
            if (s > 3) for (const [a, bb] of [[pts[0], pts[1]], [pts[1], pts[2]], [pts[2], pts[3]], [pts[3], pts[0]]]) T.L3([a[0], y + 0.35, a[2]], [bb[0], y + 0.35, bb[2]], T.L(b.wall, [0, 1, 0], ctr, 1.05), 0.12, { seed: 'pp' + b.id + a[0], max: 5 });
            if (s > 4 && b.id % 3 === 0) {   // the water tank on its stand
                const tx = lerp(b.x0, b.x1, 0.7), tz = lerp(b.z0, b.z1, 0.3);
                block(T, tx - 0.9, tx + 0.9, y + 1, y + 2.6, tz - 0.9, tz + 0.9, { top: '#9aa6a8', x: '#b7c1c1', z: '#a9b3b3' }, { seed: 'tank' + b.id });
                T.L3([tx - 0.7, y, tz - 0.7], [tx - 0.7, y + 1, tz - 0.7], '#5a6068', 0.08, { seed: 'tl' + b.id, max: 3 });
                T.L3([tx + 0.7, y, tz + 0.7], [tx + 0.7, y + 1, tz + 0.7], '#5a6068', 0.08, { seed: 'tr' + b.id, max: 3 });
            }
            return;
        }
        const ridgeZ = b.ridge === 'z', planes = [];
        const X0 = b.x0 - o, X1 = b.x1 + o, Z0 = b.z0 - o, Z1 = b.z1 + o, top = y + b.rise, ye = y - 0.25;
        if (b.roof === 'gable') {
            if (ridgeZ) {
                const xm = (b.x0 + b.x1) / 2;
                planes.push({ pts: [[X0, ye, Z0], [X0, ye, Z1], [xm, top, Z1], [xm, top, Z0]], n: [-(top - ye), xm - X0, 0] });
                planes.push({ pts: [[X1, ye, Z1], [X1, ye, Z0], [xm, top, Z0], [xm, top, Z1]], n: [top - ye, X1 - xm, 0] });
            } else {
                const zm = (b.z0 + b.z1) / 2;
                planes.push({ pts: [[X1, ye, Z0], [X0, ye, Z0], [X0, top, zm], [X1, top, zm]], n: [0, zm - Z0, -(top - ye)] });
                planes.push({ pts: [[X0, ye, Z1], [X1, ye, Z1], [X1, top, zm], [X0, top, zm]], n: [0, Z1 - zm, top - ye] });
            }
        } else {
            const xm = (b.x0 + b.x1) / 2, zm = (b.z0 + b.z1) / 2, hw = Math.min(b.x1 - b.x0, b.z1 - b.z0) / 2;
            const ra = ridgeZ ? [xm, top, Math.min(zm, b.z0 + hw)] : [Math.min(xm, b.x0 + hw), top, zm];
            const rb = ridgeZ ? [xm, top, Math.max(zm, b.z1 - hw)] : [Math.max(xm, b.x1 - hw), top, zm];
            const k = top - ye;
            planes.push({ pts: [[X0, ye, Z0], [X0, ye, Z1], ridgeZ ? rb : rb, ra].map((p) => p), n: [-k, (ra[0] - X0) || 1, 0], side: 'x-' });
            planes.push({ pts: [[X1, ye, Z1], [X1, ye, Z0], ra, rb], n: [k, (X1 - rb[0]) || 1, 0], side: 'x+' });
            planes.push({ pts: [[X1, ye, Z0], [X0, ye, Z0], ra], n: [0, (ra[2] - Z0) || 1, -k], side: 'z-' });
            planes.push({ pts: [[X0, ye, Z1], [X1, ye, Z1], rb], n: [0, (Z1 - rb[2]) || 1, k], side: 'z+' });
            if (!ridgeZ) { planes[0].pts = [[X0, ye, Z0], [X0, ye, Z1], ra]; planes[1].pts = [[X1, ye, Z1], [X1, ye, Z0], rb]; planes[2].pts = [[X1, ye, Z0], [X0, ye, Z0], ra, rb]; planes[3].pts = [[X0, ye, Z1], [X1, ye, Z1], rb, ra]; }
        }
        for (const pl of planes) {
            const nl = Math.hypot(...pl.n), n = pl.n.map((v) => v / nl);
            const m = pl.pts.reduce((a, p) => [a[0] + p[0] / pl.pts.length, a[1] + p[1] / pl.pts.length, a[2] + p[2] / pl.pts.length], [0, 0, 0]);
            if (!T.sees(m, n)) continue;
            const col = T.L(rc, n, ctr), sc = boxed(c.poly(pl.pts));
            if (sc.length < 3) continue;
            P.area(g, sc, col, { seed: 'rp' + b.id + pl.pts[0][0], drift: 0.04, flat: s < 4, wob: s > 8 ? 0.5 : 0, streak: 0.7 });
            {   // the tiles: the plane as u along its eave, v from the ridge down to it
                const [e0, e1] = [pl.pts[0], pl.pts[1]], apexA = pl.pts[pl.pts.length - 1], apexB = pl.pts.length > 3 ? pl.pts[2] : apexA;
                const q = (u, v) => lerp3(lerp3(apexA, apexB, u), lerp3(e0, e1, u), v), hn = Math.hypot(n[0], n[2]) || 1;
                tiles(T, q, Math.hypot(e1[0] - e0[0], e1[2] - e0[2]), Math.hypot(apexA[0] - e0[0], apexA[1] - e0[1], apexA[2] - e0[2]), n, m, col, 'tl' + b.id + pl.pts[0][0] + pl.pts[0][2], { clip: sc, gutter: [(n[0] / hn) * 0.08, -0.1, (n[2] / hn) * 0.08] });
            }
        }
        if (b.roof === 'gable') ridgeCap(T, planes[0].pts[2], planes[0].pts[3], T.L(mul(rc, 0.75), [0, 1, 0], ctr), ctr, 'rg' + b.id);
        else if (b.roof === 'hip') { const p4 = planes.find((pl) => pl.pts.length === 4); if (p4) ridgeCap(T, p4.pts[2], p4.pts[3], T.L(mul(rc, 0.75), [0, 1, 0], ctr), ctr, 'rg' + b.id); }
        if (s > 6 && b.id % 4 === 1) {   // a television aerial on a mast
            const p = [lerp(b.x0, b.x1, 0.3), top, lerp(b.z0, b.z1, 0.6)];
            T.L3([p[0], top - 0.4, p[2]], [p[0], top + 2.4, p[2]], '#3c4350', 0.04, { seed: 'am' + b.id, max: 2.2 });
            for (let k = 0; k < 4; k++) T.L3([p[0] - 0.7 + k * 0.1, top + 2.2 - k * 0.12, p[2] - 0.4], [p[0] + 0.7 - k * 0.1, top + 2.2 - k * 0.12, p[2] + 0.4], '#3c4350', 0.02, { seed: 'ae' + b.id + k, max: 1.6 });
        }
    }
    function shopFront(T, b, ctr, s) {
        const f = faceOf(b, b.face);
        if (!T.sees(f.o, f.n) || s < 2) return;
        const { c } = T, q = (u, v) => [f.o[0] + f.U[0] * u, v, f.o[2] + f.U[2] * u];
        const sh = T.L('#9aa0a2', f.n, ctr);
        T.Q([q(0.3, 0), q(f.len - 0.3, 0), q(f.len - 0.3, 2.5), q(0.3, 2.5)], sh, { seed: 'sh' + b.id, drift: 0.03, flat: s < 6, streak: 0.3 });
        if (s > 5) for (let v = 0.12; v < 2.5; v += 0.12) T.L3(q(0.3, v), q(f.len - 0.3, v), mul(sh, 0.72), 0.012, { seed: 'shl' + b.id + v.toFixed(2), alpha: 0.7, max: 1.4 });
        T.F([q(0.2, 2.5), q(f.len - 0.2, 2.5), q(f.len - 0.2, 2.82), q(0.2, 2.82)], mul(sh, 0.5), 1);
        if (b.sign) {
            const [txt, bg, fg] = b.sign, n = [...txt].length, w = Math.min(f.len - 1, n * 0.9 + 0.6), u0 = (f.len - w) / 2;
            const sc = T.L(bg, f.n, ctr, 1.5);
            T.Q([q(u0, 3.0), q(u0 + w, 3.0), q(u0 + w, 3.85), q(u0, 3.85)], sc, { seed: 'sg' + b.id, flat: s < 8 });
            T.text3(txt, add3(q(u0 + 0.3, 3.75), [0, 0, 0]), f.U.map((v) => v * 0.68), [0, -0.66, 0], T.L(fg, f.n, ctr, 1.6), { seed: 'sgt' + b.id, gap: 0.2 });
        }
    }
    // the far town: boxes with a roof's colour on top, drawn small
    function farTown(T) {
        const { c } = T, list = FARTOWN.map((h) => ({ h, d: c.dist([h.x, 0, h.z]) })).filter((e) => e.d > 360 && c.depth([e.h.x, 0, e.h.z]) > 50).sort((a, b) => b.d - a.d);
        for (const { h } of list) {
            const p = c.pt([h.x, 0, h.z]);
            if (p[0] < -60 || p[0] > W + 60) continue;
            const x0 = h.x - h.w / 2, x1 = h.x + h.w / 2, z0 = h.z - h.d / 2, z1 = h.z + h.d / 2, ctr = [h.x, h.h / 2, h.z];
            const nx = c.eye[0] < x0 ? -1 : 1, nz = c.eye[2] < z0 ? -1 : 1, fx = nx < 0 ? x0 : x1, fz = nz < 0 ? z0 : z1;
            T.F([[fx, 0, z0], [fx, 0, z1], [fx, h.h, z1], [fx, h.h, z0]], T.L(h.wall, [nx, 0, 0], ctr));
            T.F([[x0, 0, fz], [x1, 0, fz], [x1, h.h, fz], [x0, h.h, fz]], T.L(h.wall, [0, 0, nz], ctr, 0.9));
            if (h.flat) T.F([[x0, h.h, z0], [x1, h.h, z0], [x1, h.h, z1], [x0, h.h, z1]], T.L(mix(h.wall, '#888c8c', 0.4), [0, 1, 0], ctr));
            else T.F([[x0 - 0.4, h.h, z0 - 0.4], [x1 + 0.4, h.h, z0 - 0.4], [x1 + 0.4, h.h, z1 + 0.4], [x0 - 0.4, h.h, z1 + 0.4], [h.x, h.h + 2.2, h.z]].slice(0, 4).concat([]), T.L(h.roofc, [0, 1, 0], ctr));
            if (T.mode && h.lit < 0.5) {
                const w = c.P({ x: fx, y: h.h * 0.45, z: h.z });
                if (w.depth > 1) { const sz = Math.max(0.9, w.s * 1.1); P.dab(T.g, w.x, w.y, sz, sz * 0.8, 0, h.lit < 0.25 ? WINW : WINC, { alpha: 0.85, seed: Math.round(h.x * 7 + h.z) }); }
            }
        }
    }

    // the far slope of a station road roof (road.js's lots), for the view from over the roofs:
    // the same roof (road.js's sizes and paints), its tiles in courses, the eave's row of round
    // tile ends and the gutter under it
    function slopeOf(L) {
        const H = Road.HALF, R = Town.T.roofs, col = R[(L.roof ?? 0) % R.length];
        if (L.kind === 'home' || L.kind === 'garage') {
            const g = L.kind === 'garage', back = g ? 5.2 : L.back, deep = g ? 7 : L.deep, fl = g ? 2 : L.floors;
            return { s: L.s, xf: H + back, xb: H + back + deep, za: L.z0 - 0.6, zb: L.z1 + 0.6, h: fl === 2 ? 5.6 : 2.9, rise: 1.7 + (fl === 2 ? 0.2 : 0), col, seed: 'bs' + L.s + L.z0 };
        }
        if (L.kind === 'shop') return { s: L.s, xf: H + 0.2, xb: H + 8.5, za: L.z0 - 0.2, zb: L.z1 + 0.2, h: 5.6, rise: 1.6, col, seed: 'bs' + L.s + L.z0 };
        return null;
    }
    // A tiled slope: q(u, v) the plane (u along the eave 0…1, v from the ridge 0 to the eave 1),
    // along and down its lengths in metres, n its normal, base its lit colour. The courses with
    // the lip of each catching the light and its shadow under it, the rows of the tiles down the
    // fall, stains and moss; the eave's row of round tile ends, the fascia and the gutter.
    function tiles(T, q, along, down, n, pm, base, seed, o = {}) {
        const { c, g } = T, sc = T.S(pm), r = P.rng(seed);
        if (sc < 2.5) return;
        const dark = mul(base, 0.58), lip = mix(base, pc('#f2ece4'), 0.2), clip = o.clip;
        if (clip) { g.save(); P.path(g, clip); g.clip(); }
        const dv = 0.27 / down;
        for (let v = dv, k = 0; v < 1 - dv * 0.3; v += dv, k++) {
            T.L3(q(0, v), q(1, v), dark, 0.05, { seed: seed + 'c' + k, alpha: 0.8, max: 3, dry: 0.15, wob: 0.15, taper: false });
            if (sc > 5) T.L3(q(0, v - dv * 0.22), q(1, v - dv * 0.22), lip, 0.025, { seed: seed + 'l' + k, alpha: 0.55, max: 1.8, dry: 0.3, wob: 0.15, taper: false });
        }
        if (sc > 7) { const du = 0.3 / along; for (let u = du, k = 0; u < 1; u += du, k++) T.L3(q(u, 0.01), q(u, 0.99), mul(base, 0.78), 0.02, { seed: seed + 'r' + k, alpha: 0.4, max: 1.3, dry: 0.35, wob: 0.2 }); }
        // the weather's stains down the fall, a few tiles darker or lighter, the moss by the eave
        for (let k = 0; k < Math.round(along * 0.8); k++) {
            const u = r(), v0 = r() * 0.6, len = 0.15 + r() * 0.4;
            T.L3(q(u, v0), q(u + (r() - 0.5) * 0.02, Math.min(1, v0 + len)), r() < 0.5 ? mul(base, 0.8) : mix(base, pc('#8a8f7a'), 0.35), 0.12 + r() * 0.2, { seed: seed + 's' + k, alpha: 0.22, max: 9, dry: 0.5 });
        }
        if (sc > 9) for (let k = 0; k < Math.round(along * down * 0.4); k++) {
            const u = r(), v = Math.floor(r() / dv) * dv + dv * 0.5, du = 0.3 / along, p = q(Math.floor(u / du) * du + du * 0.5, v);
            T.dab3(p, 0.14, 0.1, r() < 0.5 ? mul(base, 0.85) : mix(base, lip, 0.5), { seed: seed + 't' + k, alpha: 0.5 });
        }
        if (clip) g.restore();
        if (o.eave === false) return;
        // the eave: the tiles' round ends in a row, the fascia board under them, the gutter
        if (sc > 3) T.L3(q(0, 1), q(1, 1), mul(base, 0.45), 0.12, { seed: seed + 'e', max: 6 });
        if (sc > 8) for (let u = 0.15 / along; u < 1; u += 0.3 / along) T.dab3(q(u, 0.995), 0.08, 0.07, mix(base, lip, 0.6), { seed: seed + 'te' + u.toFixed(3), alpha: 0.95 });
        if (o.gutter !== false && sc > 4) {
            const go = o.gutter ?? [0, -0.12, 0], a = add3(q(0, 1), go), b = add3(q(1, 1), go);
            T.L3(a, b, T.L('#a8adb0', [go[0] * 4, 0.3, go[2] * 4], pm), 0.08, { seed: seed + 'g', max: 5, taper: false });
            if (sc > 9) T.L3(add3(a, [0, 0.035, 0]), add3(b, [0, 0.035, 0]), T.L('#e2e6e4', [0, 1, 0], pm), 0.015, { seed: seed + 'gl', max: 1.4, alpha: 0.8, taper: false });
        }
    }
    // a ridge's cap: the round capping tiles laid along it, a demon tile at each end
    function ridgeCap(T, a, b, base, pm, seed) {
        const sc = T.S(pm);
        if (sc < 3) return;
        T.L3(a, b, mul(base, 0.6), 0.24, { seed: seed + 'k', max: 9, taper: false });
        T.L3(add3(a, [0, 0.08, 0]), add3(b, [0, 0.08, 0]), mix(base, pc('#f2ece4'), 0.22), 0.05, { seed: seed + 'kl', max: 2.4, alpha: 0.7, taper: false });
        if (sc > 9) { const len = Math.hypot(b[0] - a[0], b[2] - a[2]); for (let u = 0.3 / len; u < 1; u += 0.3 / len) T.L3(add3(lerp3(a, b, u), [0, 0.13, 0]), add3(lerp3(a, b, u), [0, -0.08, 0]), mul(base, 0.42), 0.015, { seed: seed + 'kj' + u.toFixed(3), max: 1.4, alpha: 0.7 }); }
        if (sc > 6) for (const e of [a, b]) T.dab3(add3(e, [0, 0.12, 0]), 0.2, 0.22, mul(base, 0.5), { seed: seed + 'oni' + e[2] });
    }
    // a station road roof's slope (road.js's lots), for the view from over the roofs: road.js
    // paints the slope to the road for a walker's eye; from above both are ours, tiled
    function roadSlope(T, b, front) {
        const { s, xf, xb, za, zb, h, rise, col } = b, ov = 0.45, xr = s * (xf + xb) / 2, xe = front ? s * (xf - ov) : s * (xb + ov), yr = h + rise;
        const z0 = za + ov * 0.6, z1 = zb - ov * 0.6, run = Math.abs(xe - xr), sx = Math.sign(xe - xr), n = [sx * rise, run, 0];
        const pm = [(xr + xe) / 2, h + rise / 2, (z0 + z1) / 2];
        if (!T.sees(pm, n) || !T.on(pm, 300)) return;
        const q = (u, v) => [lerp(xr, xe, v), lerp(yr, h, v), lerp(z0, z1, u)];
        const pts = [q(0, 0), q(1, 0), q(1, 1), q(0, 1)], base = T.L(col, n, pm);
        T.G(pts, q(0.5, 0), q(0.5, 1), [T.L(mix(col, '#ffffff', 0.1), n, pm, 1.05), base, T.L(col, n, pm, 0.88)], { seed: b.seed + (front ? 'f' : ''), drift: 0.035, streak: 0.6, dir: Math.PI / 2, wob: 0.3 });
        tiles(T, q, Math.abs(z0 - z1), Math.hypot(run, rise), n, pm, base, b.seed + (front ? 'F' : 'B'), { gutter: [sx * 0.08, -0.1, 0] });
        ridgeCap(T, [xr, yr + 0.04, z0 + 0.1], [xr, yr + 0.04, z1 - 0.1], T.L(mix(col, '#2a2833', 0.3), [0, 1, 0], pm, 1.05), pm, b.seed + 'R');
    }

    // ------------------------------------------------------------------ the ground
    // the station road, its gutters and walls' feet, markings; the lanes of the grid
    const ASPH = pc('#5d6168'), PAVE = pc('#8e8f88'), GRAVEL = pc('#7b766b');
    function ground(T, o = {}) {
        const { c, g, mode } = T, up = [0, 1, 0];
        const at = (x, z) => [x, 0, z], gl = (col, x, z) => T.L(col, up, at(x, z));
        // the earth under everything (yards, the gaps between houses)
        if (o.earth) { T.Q([[-800, -0.02, 1200], [3000, -0.02, 1200], [3000, -0.02, -3000], [-800, -0.02, -3000]], gl('#77736a', 40, -120), { seed: 'earth', drift: 0.05, wob: 0, streak: 0.6, len: 160 }); return; }
        // the lanes of the grid (only where a wide view sees them)
        if (o.lanes) {
            const { LX, LZ } = GRID;
            for (const x of LX) T.Q([[x - 2, 0, 60], [x + 2, 0, 60], [x + 2, 0, -430], [x - 2, 0, -430]], gl(ASPH, x, -150), { seed: 'lx' + x, drift: 0.05, wob: 0.2, streak: 1, dir: Math.PI / 2 });
            for (const z of LZ) for (const [xa, xb] of z > -200 ? [[-120, -18], [18, 430]] : [[-120, 430]]) T.Q([[xa, 0, z + 2], [xb, 0, z + 2], [xb, 0, z - 2], [xa, 0, z - 2]], gl(ASPH, (xa + xb) / 2, z), { seed: 'lz' + z + xa, drift: 0.05, wob: 0.2, streak: 1, dir: 0 });
            // the river and its banks, far off
            T.Q([[890, 0.01, 1200], [1010, 0.01, 1200], [1010, 0.01, -3000], [890, 0.01, -3000]], mode ? pc('#2c3a52') : Sky.at(150, 4), { seed: 'river', drift: 0.06, wob: 0, streak: 1.4, dir: 0 });
            for (const x of [890, 1010]) T.L3([x, 0.4, 1200], [x, 0.4, -3000], gl('#9a9c8e', x, -600), 1.5, { n: 30, seed: 'bank' + x, max: 3 });
        }
        // (the station road itself, its gutters and lines, is road.js's: painted before this)
        // the road across the railway, under the deck and to either side of it
        const road = (pts, seed) => T.Q(pts, gl(ASPH, pts[0][0], pts[0][2]), { seed, drift: 0.045, wob: 0, streak: 1.2, len: 140, dir: 0.02 });
        T.Q([[-ROAD.lot, 0, RAIL.bed[1]], [ROAD.lot, 0, RAIL.bed[1]], [ROAD.lot, 0, RAIL.bed[0]], [-ROAD.lot, 0, RAIL.bed[0]]], gl(ASPH, 0, RAIL.z), { seed: 'xroad', drift: 0.05, wob: 0, streak: 1, dir: 0 });
        road([[-400, 0, -194.8], [400, 0, -194.8], [400, 0, -206], [-400, 0, -206]], 'xbar');
        // the store's pavement, its tiles; the far pavement of the T
        T.Q([[-60, 0.03, XBAR.kerbS], [60, 0.03, XBAR.kerbS], [60, 0.03, XBAR.front], [-60, 0.03, XBAR.front]], gl(PAVE, -4, -205), { seed: 'spave', drift: 0.04, wob: 0, streak: 0.7 });
        T.Q([[-60, 0.03, XBAR.far], [-ROAD.lot, 0.03, XBAR.far], [-ROAD.lot, 0.03, XBAR.kerbN], [-60, 0.03, XBAR.kerbN]], gl(PAVE, -10, -196), { seed: 'fpave1', drift: 0.04, wob: 0 });
        T.Q([[ROAD.lot, 0.03, XBAR.far], [60, 0.03, XBAR.far], [60, 0.03, XBAR.kerbN], [ROAD.lot, 0.03, XBAR.kerbN]], gl(PAVE, 10, -196), { seed: 'fpave2', drift: 0.04, wob: 0 });
        // the stop line and トマレ on the lane coming up to the crossing from our side (traffic
        // keeps left: towards +z, that is x < 0), stretched as it is painted on the road
        T.Q([[-ROAD.line + 0.2, 0.013, -125.4], [-0.1, 0.013, -125.4], [-0.1, 0.013, -125.85], [-ROAD.line + 0.2, 0.013, -125.85]], gl('#e3e1d6', -1.5, -125.6, 1.1), { seed: 'stopN', wob: 0.4, drift: 0.05 });
        T.text3('トマレ', [-2.62, 0.014, -126.5], [0.72, 0, 0], [0, 0, -1.9], gl('#e3e1d6', -1.5, -127.5, 1.08), { seed: 'tomare', gap: 0.18, wk: 0.1 });
        // the T's markings: the stop line before it, the zebra the store's window sees
        T.Q([[0.1, 0.013, -194.6], [ROAD.line - 0.2, 0.013, -194.6], [ROAD.line - 0.2, 0.013, -194.15], [0.1, 0.013, -194.15]], gl('#e3e1d6', 1.5, -194, 1.1), { seed: 'stopT', wob: 0.4 });
        for (let x = -4.75 + 0.45, k = 0; x <= -1.75; x += 0.9, k++) {
            // (konbini.js: stripes from kz 0.25 for 3 m, every 0.9 from kx −8.75 to −2.9)
            const kx0 = -8.75 + k * 0.9, z0 = -206 - kx0, z1 = z0 - 0.45;
            T.Q([[-4.75, 0.014, z0], [-1.75, 0.014, z0], [-1.75, 0.014, z1], [-4.75, 0.014, z1]], gl('#dcdbd0', -3, z0, 1.08), { seed: 'zb' + k, wob: 0.5, drift: 0.05, flat: false, streak: 0.7, dir: 0 });
        }
        T.L3([-400, 0.03, XBAR.kerbS], [400, 0.03, XBAR.kerbS], gl('#9b9b93', 0, -203), 0.12, { n: 40, seed: 'kS', max: 5 });
        T.L3([-400, 0.03, XBAR.kerbN], [-ROAD.lot, 0.03, XBAR.kerbN], gl('#9b9b93', -6, -197), 0.12, { n: 30, seed: 'kN1', max: 5 });
        T.L3([ROAD.lot, 0.03, XBAR.kerbN], [400, 0.03, XBAR.kerbN], gl('#9b9b93', 6, -197), 0.12, { n: 30, seed: 'kN2', max: 5 });
        for (let x = -60; x < 60; x += 5.2) T.Q([[x, 0.012, -200.12], [x + 2.4, 0.012, -200.12], [x + 2.4, 0.012, -200.28], [x, 0.012, -200.28]], gl('#c9c8bf', x, -200, 1.05), { seed: 'xl' + x, wob: 0.4, flat: true, alpha: 0.8 });
    }

    // ------------------------------------------------------------------ the railway
    const BALLAST = pc('#8a857b'), SLEEPER = pc('#a9a59b'), RAILC = pc('#5b5552'), BOARD = pc('#6f5f50');
    function railway(T, o = {}) {
        const { c, g, mode } = T, up = [0, 1, 0], [zb0, zb1] = RAIL.bed, near = (p) => c.dist(p) < (o.reach ?? 70);
        const gl = (col, x, z, k) => T.L(col, up, [x, 0, z], k);
        const X0 = o.x0 ?? -260, X1 = o.x1 ?? 260;
        // the bed: ballast either side of the road, its shoulders, the crossing's boards
        for (const [xa, xb] of [[X0, -ROAD.half - 0.15], [ROAD.half + 0.15, X1]]) {
            T.Q([[xa, 0.12, zb0], [xb, 0.12, zb0], [xb, 0.12, zb1], [xa, 0.12, zb1]], gl(BALLAST, (xa + xb) / 2, RAIL.z), { seed: 'bal' + xa, drift: 0.08, wob: 0, streak: 1.3, len: 60, bw: 4 });
            for (const z of [zb0, zb1]) T.Q([[xa, 0.12, z], [xb, 0.12, z], [xb, -0.02, z + (z < RAIL.z ? -0.45 : 0.45)], [xa, -0.02, z + (z < RAIL.z ? -0.45 : 0.45)]], gl(mul(BALLAST, 0.9), (xa + xb) / 2, z), { seed: 'sh' + xa + z, drift: 0.08, wob: 0, streak: 1 });
            // the stones: dabs of light and dark, near the eye
            // (each stone a shadow under it and its lit top, a few rust-stained from the brakes)
            const rs = P.rng('stones' + xa);
            for (let k = 0; k < 5200; k++) {
                const x = lerp(Math.max(xa, -40), Math.min(xb, 40), rs()), z = lerp(zb0 - 0.4, zb1 + 0.4, rs());
                const m = c.P({ x, y: 0.13, z });
                if (m.depth < 1 || m.s < 14 || m.x < -20 || m.x > W + 20 || m.y > H + 20) continue;
                const sz = (0.04 + rs() * 0.05) * m.s, an = rs() * 3, kind = rs(), col = kind < 0.08 ? '#8a6a52' : kind < 0.5 ? '#a7a296' : kind < 0.8 ? '#8f8a80' : '#77726a';
                P.dab(g, m.x + sz * 0.15, m.y + sz * 0.3, sz * 1.05, sz * 0.72, an, gl('#3a3733', x, z), { seed: k, alpha: 0.6 });
                P.dab(g, m.x, m.y, sz, sz * 0.66, an, gl(col, x, z, 0.9 + rs() * 0.3), { seed: k + 0.5, alpha: 0.9 });
                if (sz > 3) P.dab(g, m.x - sz * 0.2, m.y - sz * 0.22, sz * 0.45, sz * 0.25, an, gl(mix(col, '#ffffff', 0.3), x, z), { seed: k + 0.7, alpha: 0.6 });
            }
        }
        // the deck: precast concrete panels in steel frames, a gauge panel between the rails of
        // each track and a field panel outside them, 1 m along the road; the road's asphalt between
        // the tracks. Seams, lifting holes, the frames' angles bright, the tyres' wear down them.
        const [zd0, zd1] = RAIL.deck, xa = -ROAD.half - 0.15, xb = ROAD.half + 0.15, R = RAIL.half;
        const strips = [];
        for (const tz of RAIL.track) {
            const o = tz > RAIL.z ? 1 : -1;   // (towards the deck's end on that side)
            strips.push([tz - R + 0.075, tz + R - 0.075, 'g' + tz]);
            strips.push(o > 0 ? [tz + R + 0.04, zd1, 'o' + tz] : [zd0, tz - R - 0.04, 'o' + tz]);
            strips.push(o > 0 ? [tz - R - 0.95, tz - R - 0.04, 'i' + tz] : [tz + R + 0.04, tz + R + 0.95, 'i' + tz]);
        }
        const CONC = pc('#8e8c84'), JOINT = pc('#34322f'), EDGE = pc('#c9cbc4');
        for (const [z0, z1, id] of strips) {
            if (T.S([0, 0, (z0 + z1) / 2]) < 2) continue;
            T.F([[xa, 0.138, z0 - 0.02], [xb, 0.138, z0 - 0.02], [xb, 0.138, z1 + 0.02], [xa, 0.138, z1 + 0.02]], gl(JOINT, 0, z0), 1);
            for (let x = xa, k = 0; x < xb - 0.05; x += 1.0, k++) {
                const x1 = Math.min(xb, x + 1.0), pm = [(x + x1) / 2, 0.14, (z0 + z1) / 2], sc = T.S(pm);
                const col = gl(tone(CONC, (P.h1(k, id.length + z0) - 0.5) * 0.16), pm[0], pm[2]);
                T.Q([[x + 0.012, 0.141, z0], [x1 - 0.012, 0.141, z0], [x1 - 0.012, 0.141, z1], [x + 0.012, 0.141, z1]], col, { seed: 'dk' + id + k, drift: 0.07, wob: 0.25, streak: 1, dir: Math.PI / 2, len: 30, bw: 2 });
                if (sc < 12) continue;
                // the frame's angle along both long edges, a lifting hole at each end, a crack or two
                T.L3([x + 0.02, 0.142, z0 + 0.02], [x1 - 0.02, 0.142, z0 + 0.02], gl(EDGE, pm[0], z0, 1.1), 0.02, { seed: 'de' + id + k, alpha: 0.75, max: 2 });
                T.L3([x + 0.02, 0.142, z1 - 0.02], [x1 - 0.02, 0.142, z1 - 0.02], gl(mul(EDGE, 0.8), pm[0], z1), 0.018, { seed: 'df' + id + k, alpha: 0.6, max: 2 });
                if (z1 - z0 > 0.5) for (const u of [0.25, 0.75]) T.dab3([lerp(x, x1, u), 0.143, (z0 + z1) / 2], 0.03, 0.03, gl(JOINT, pm[0], pm[2]), { seed: 'dh' + id + k + u });
                if (P.h1(k, z0 * 3) < 0.35) { const cx = lerp(x, x1, 0.2 + P.h1(k, 9) * 0.6); T.L3([cx, 0.143, z0 + 0.05], [cx + (P.h1(k, 4) - 0.5) * 0.3, 0.143, lerp(z0, z1, 0.4 + P.h1(k, 5) * 0.4)], gl(mul(CONC, 0.62), cx, z0), 0.008, { seed: 'dc' + id + k, alpha: 0.7, max: 1.2, wob: 0.4 }); }
            }
            // the tyres' wear: two darker, smoother bands down each lane
            for (const xw of [-2.45, -0.95, 0.95, 2.45]) T.F([[xw - 0.22, 0.142, z0], [xw + 0.22, 0.142, z0], [xw + 0.22, 0.142, z1], [xw - 0.22, 0.142, z1]], gl(mul(CONC, 0.82), xw, z0), 0.22);
            // the seams between the panels, run across them
            for (let x = xa + 1.0; x < xb - 0.05; x += 1.0) T.L3([x, 0.143, z0], [x, 0.143, z1], gl(JOINT, x, z0), 0.02, { seed: 'ds' + id + x.toFixed(1), alpha: 0.85, max: 2.4 });
        }
        // the sleepers on the ballast: creosoted timber, its grain, a tie plate and its spikes under
        // each rail; the rails over everything: the head polished bright, the web and the foot
        // rusted brown; the flangeways open down the inside of the rails through the deck
        const WOOD = pc('#6c5f52'), PLATE = pc('#4a4644'), RUST = pc('#8a5236');
        for (const tz of RAIL.track) {
            for (let x = X0; x < X1; x += 0.62) {
                if (Math.abs(x) < ROAD.half + 0.3 || !near([x, 0, tz])) continue;
                const p = [x, 0.14, tz], sc = T.S(p);
                if (sc < 4 || !T.on(p)) continue;
                const kx = Math.round(x * 10), wood = tone(WOOD, (P.h1(kx, tz) - 0.5) * 0.18);
                block(T, x - 0.11, x + 0.11, 0.11, 0.17, tz - 1.05, tz + 1.05, { top: wood, x: mul(wood, 0.78), z: mul(wood, 0.66) }, { seed: 'sl' + tz + x.toFixed(1), flat: sc < 30 });
                if (sc < 22) continue;
                for (const dx of [-0.06, -0.015, 0.045]) T.L3([x + dx + (P.h1(kx, dx * 50) - 0.5) * 0.02, 0.171, tz - 1.0], [x + dx, 0.171, tz + 1.0], gl(mul(wood, 0.66), x, tz), 0.008, { seed: 'sg' + tz + kx + dx, alpha: 0.6, max: 1.2, wob: 0.6, dry: 0.4 });
                if (P.h1(kx, 3) < 0.4) T.L3([x - 0.02, 0.171, tz + 0.92], [x + 0.01, 0.171, tz + 1.04], gl(mul(wood, 0.5), x, tz), 0.012, { seed: 'sk' + kx + tz, max: 1.4 });
                for (const sd of [-1, 1]) {
                    const zr = tz + sd * R;
                    T.F([[x - 0.1, 0.172, zr - 0.17], [x + 0.1, 0.172, zr - 0.17], [x + 0.1, 0.172, zr + 0.17], [x - 0.1, 0.172, zr + 0.17]], gl(PLATE, x, zr), 0.95);
                    for (const dz of [-0.12, 0.12]) T.dab3([x + 0.05 * (dz > 0 ? 1 : -1), 0.175, zr + dz], 0.022, 0.018, gl(mul(PLATE, 1.4), x, zr), { seed: 'sp' + kx + zr + dz });
                }
            }
            for (const sd of [-1, 1]) {
                const z = tz + sd * RAIL.half;
                if (c.eye[1] > 0) {
                    T.L3([X0, RAIL.top - 0.02, z], [X1, RAIL.top - 0.02, z], gl(RAILC, 0, z), 0.075, { n: 40, seed: 'rl' + z, max: 12, wob: 0.05, dry: 0, taper: false });
                    // the web's rust on the side that faces us, beyond the deck (in it, the rail's
                    // side is under the panels)
                    const zs = z + (c.eye[2] > z ? 1 : -1) * 0.03;
                    for (const [x0, x1] of [[X0, xa], [xb, X1]]) T.L3([x0, RAIL.top - 0.075, zs], [x1, RAIL.top - 0.075, zs], gl(RUST, (x0 + x1) / 2, z), 0.05, { n: 20, seed: 'rr' + z + x0, max: 6, wob: 0.06, dry: 0.3, taper: false, alpha: 0.9 });
                }
                // the head polished by the wheels, catching the light
                T.L3([X0, RAIL.top + 0.012, z - 0.012], [X1, RAIL.top + 0.012, z - 0.012], mode ? pc('#dfe6e6') : pc('#f4ece4'), 0.024, { n: 40, seed: 'rh' + z, max: 3.6, wob: 0.04, dry: 0.12, taper: false });
                T.L3([xa, 0.143, z - sd * 0.06], [xb, 0.143, z - sd * 0.06], gl('#1c1816', 0, z), 0.055, { n: 4, seed: 'fw' + z, max: 6, taper: false });
                T.L3([xa, 0.144, z - sd * 0.035], [xb, 0.144, z - sd * 0.035], gl(RUST, 0, z), 0.012, { n: 4, seed: 'fr' + z, max: 1.6, alpha: 0.6, taper: false });
            }
        }
        // the low fences along the line, the cable trough, a relay box by the crossing
        for (const zf of [-115.4, -124.6]) {
            for (const [xa, xb] of [[X0, -5.2], [5.2, X1]]) {
                if (zf > -116 && xa < 0) continue;   // the platform is on that side
                for (let x = Math.ceil(xa / 2) * 2; x < xb; x += 2) if (near([x, 0, zf])) T.L3([x, 0, zf], [x, 1.1, zf], gl('#8a8f86', x, zf), 0.05, { seed: 'fp' + zf + x, max: 4 });
                T.L3([xa, 1.05, zf], [xb, 1.05, zf], gl('#9aa096', 0, zf), 0.04, { n: 20, seed: 'fr1' + zf + xa, max: 3 });
                T.L3([xa, 0.6, zf], [xb, 0.6, zf], gl('#7d8279', 0, zf), 0.03, { n: 20, seed: 'fr2' + zf + xa, max: 2.4 });
            }
        }
        block(T, 4.8, 5.5, 0, 1.3, -124.3, -123.9, { top: '#aab0a8', x: '#8f958d', z: '#9ea49c' }, { seed: 'relay' });
        T.text3('キケン', [4.9, 1.0, -124.31], [0.14, 0, 0], [0, -0.16, 0], '#b8402c', { seed: 'kiken' });
    }
    // the overhead line: masts every 50 m beside the tracks, their arms, the wires. o.east: only
    // what stands at x >= east (what passes in front of the footbridge, for the view under it)
    function catenary(T, o = {}) {
        const { c } = T, up = [0, 1, 0], gl = (col, x, z) => T.L(col, [0, 0, -1], [x, 3, z]), E = o.east;
        const MASTS = o.masts ?? [-162, -112, -62, -12.5, 37.5, 87.5, 137.5];
        const cut = (a, b) => { if (E == null) return [a, b]; if (a[0] < E && b[0] < E) return null; const k = (E - a[0]) / (b[0] - a[0]); return [a[0] < E ? lerp3(a, b, k) : a, b[0] < E ? lerp3(a, b, k) : b]; };
        for (const mx of MASTS) {
            if (E != null && mx < E) continue;
            for (const zm of [-115.1, -124.9]) {
                const p = [mx, 0, zm];
                if (!T.on([mx, 3, zm], 600)) continue;
                const w = 0.16;
                T.Q([[mx - w, 0, zm], [mx + w, 0, zm], [mx + w * 0.8, 7.6, zm], [mx - w * 0.8, 7.6, zm]], gl('#8f948c', mx, zm), { seed: 'mast' + mx + zm, flat: T.S(p) < 8, drift: 0.04, dir: Math.PI / 2 });
                const inward = zm > RAIL.z ? -1 : 1;
                T.L3([mx, 6.6, zm], [mx, 6.3, RAIL.track[zm > RAIL.z ? 0 : 1]], '#59605e', 0.06, { seed: 'arm' + mx + zm, max: 5 });
                T.L3([mx, 5.55, zm], [mx, 5.5, RAIL.track[zm > RAIL.z ? 0 : 1] + inward * 0.2], '#59605e', 0.05, { seed: 'arm2' + mx + zm, max: 4 });
                T.dab3([mx, 6.0, zm + inward * 0.4], 0.12, 0.25, '#c5c9bf', { seed: 'ins' + mx });
            }
        }
        for (const tz of RAIL.track) {
            for (let i = 0; i < MASTS.length - 1; i++) {
                const a = MASTS[i], b = MASTS[i + 1];
                if (E != null && b < E) continue;
                T.sag([a, 6.3, tz], [b, 6.3, tz], 0.5, '#2d3440', 0.025, { seed: 'msg' + tz + a, n: 8, max: 2.4, xmin: E });
                const cw = cut([a, RAIL.wire, tz + (i % 2 ? 0.15 : -0.15)], [b, RAIL.wire, tz + (i % 2 ? -0.15 : 0.15)]);
                if (cw) T.L3(cw[0], cw[1], '#2d3440', 0.022, { seed: 'cw' + tz + a, n: 8, max: 2.2, dry: 0, wob: 0.05, taper: false });
                for (let k = 1; k < 6; k++) { const x = lerp(a, b, k / 6), dy = 0.5 * 4 * (k / 6) * (1 - k / 6); if (E != null && x < E) continue; T.L3([x, 6.3 - dy, tz], [x, RAIL.wire, tz], '#2d3440', 0.01, { seed: 'dr' + tz + x.toFixed(1), max: 1.2, alpha: 0.8 }); }
            }
        }
        // the feeder along the masts' tops
        for (const zm of [-115.1, -124.9]) for (let i = 0; i < MASTS.length - 1; i++) { if (E != null && MASTS[i + 1] < E) continue; T.sag([MASTS[i], 7.5, zm], [MASTS[i + 1], 7.5, zm], 0.9, '#2d3440', 0.03, { seed: 'fd' + zm + i, n: 8, max: 2.6, xmin: E }); }
    }

    // ------------------------------------------------------------------ the footbridge
    // Where the grid's lane at x −22 meets the railway (no level crossing there) a steel footbridge
    // carries walkers over the line (FOOT): a deck 1.8 m wide and 6.75 m up, over the overhead line,
    // spanning the fenced strip on two portal frames of round columns; its sides plate girders
    // with stiffeners and bolted splices, a parapet each side of posts, a round top rail and wire
    // mesh panels in flat-bar frames, a lamp on the parapet each side; at each end a landing to
    // the west and a straight flight of 24 steps down along the line to the path by the fence,
    // its stringers on a column at mid-flight. Painted the pale green of the town's footbridges and
    // worn: rust weeping from the bolts and the girders' feet, the rails' paint rubbed through.
    // (Outside every view of intro B; the chorus's 'bridge' view looks up at it from the east.)
    // part: 'all'; or, for the view from below, 'back' (everything but its near side), 'mesh' (the
    // east parapet's wires, laid behind her) and 'near' (the east girder's face and the east
    // parapet, which stand in front of her on the deck: its mesh only a veil over her).
    const FOOTC = { paint: '#a3bdaf', shade: '#7f9a8d', light: '#c9dccf', rust: '#8a5a3c', steel: '#5c6660', mesh: '#3c4542', conc: '#9c9a92' };
    function footbridge(T, part = 'all') {
        const { c } = T, F = FOOTC, B0 = FOOT, Y = B0.y, yb = Y - B0.gd, near = part !== 'back', back = part !== 'near';
        if (c.shows && !c.shows([[B0.x0 - B0.land - B0.run - 1, 0, B0.z0 - 1], [B0.x1 + 1, Y + 2, B0.z1 + 1]], 120)) return;
        const Lc = (col, n, p, k = 1) => T.L(col, n, p, k), sz = (p) => T.S(p);
        const right = c.right ?? [1, 0, 0];
        // a round column from a up to b (a billboard: its lit side, its shade side), its footing
        const column = (x, z, y0, y1, r, seed) => {
            const p = [x, (y0 + y1) / 2, z], sc = sz(p);
            if (sc < 0.5) return;
            const side = (u0, u1, col, k) => T.F([[x + right[0] * r * u0, y0, z + right[2] * r * u0], [x + right[0] * r * u1, y0, z + right[2] * r * u1], [x + right[0] * r * u1, y1, z + right[2] * r * u1], [x + right[0] * r * u0, y1, z + right[2] * r * u0]], Lc(col, [right[0] * (u0 + u1) / 2, 0, right[2] * (u0 + u1) / 2], p, k), 1);
            side(-1, 1, F.paint, 0.95);
            side(0.35, 1, F.shade, 0.85);
            side(-0.75, -0.35, F.light, 1.05);
            if (sc > 25) {
                // the rust run down from the cap's bolts, the paint scuffed at the foot
                for (let k = 0; k < 3; k++) { const u = -0.6 + k * 0.5 + (P.h1(k, x) - 0.5) * 0.2; T.L3([x + right[0] * r * u, y1 - 0.1, z + right[2] * r * u], [x + right[0] * r * u, y1 - 0.6 - P.h1(k, z) * 1.2, z + right[2] * r * u], Lc(F.rust, [0, 0, 1], p, 0.9), 0.012, { seed: seed + 'r' + k, alpha: 0.35, max: 3, taper: [0, 0.8] }); }
                T.F([[x - 0.32, 0.02, z - 0.32], [x + 0.32, 0.02, z - 0.32], [x + 0.32, 0.02, z + 0.32], [x - 0.32, 0.02, z + 0.32]], Lc(F.conc, [0, 1, 0], [x, 0, z]), 1);
                block(T, x - 0.3, x + 0.3, 0, 0.22, z - 0.3, z + 0.3, { top: F.conc, x: mul(C(F.conc), 0.85), z: mul(C(F.conc), 0.92) }, { seed: seed + 'f' });
                T.L3([x - right[0] * r, 0.24, z - right[2] * r], [x + right[0] * r, 0.24, z + right[2] * r], Lc(F.rust, [0, 1, 0], [x, 0.3, z]), 0.03, { seed: seed + 'b', alpha: 0.5, max: 4 });
            }
        };
        // a box beam: the faces it shows (with the underside, seen from below)
        const beam = (x0, x1, y0, y1, z0, z1, col, seed) => {
            const e = c.eye, m = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2];
            if (e[1] < y0) T.Q([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], Lc(F.shade, [0, -1, 0], m, 0.8), { seed: seed + 'u', flat: true, wob: 0.2 });
            if (e[0] > x1) T.Q([[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], Lc(col, [1, 0, 0], m), { seed: seed + 'e', flat: true, wob: 0.2 });
            if (e[0] < x0) T.Q([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], Lc(col, [-1, 0, 0], m), { seed: seed + 'w', flat: true, wob: 0.2 });
            if (e[2] > z1) T.Q([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], Lc(col, [0, 0, 1], m), { seed: seed + 'n', flat: true, wob: 0.2 });
            if (e[2] < z0) T.Q([[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], Lc(col, [0, 0, -1], m), { seed: seed + 's', flat: true, wob: 0.2 });
            if (e[1] > y1) T.Q([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], Lc(F.light, [0, 1, 0], m), { seed: seed + 't', flat: true, wob: 0.2 });
        };
        // a parapet along a line from a to b (its foot; y of a and b may differ: a flight's), on the
        // side n faces: posts, the top rail, the mesh panels in their frames. layer: 'all'; or, for
        // a parapet a figure stands behind, 'mesh' (its wires alone, laid behind the figure) and
        // 'front' (over the figure: the mesh as a veil, its shade and hairline wires, then the
        // frames, posts and rails; at her distance a 3 mm wire is under half a pixel)
        const parapet = (a, b, n, seed, layer = 'all') => {
            const len = Math.hypot(b[0] - a[0], b[2] - a[2]), np = Math.max(1, Math.round(len / 1.95)), H = B0.rail;
            const at = (u, h) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + h, lerp(a[2], b[2], u)];
            const m = at(0.5, H / 2), sc = sz(m);
            if (sc < 0.4) return;
            // the mesh: diamonds of wire, seen through; fine where it is small on the screen
            for (let i = 0; i < np; i++) {
                const u0 = i / np + 0.012, u1 = (i + 1) / np - 0.012, pa = at(u0, 0.12), pb = at(u1, 0.12), h = H - 0.2;
                const sp = 0.075, pm = at((u0 + u1) / 2, H / 2), s2 = sz(pm), w = Math.hypot(pb[0] - pa[0], pb[2] - pa[2]);
                if (s2 * sp < 3.2) {
                    if (layer !== 'mesh') T.F([pa, pb, [pb[0], pb[1] + h, pb[2]], [pa[0], pa[1] + h, pa[2]]], Lc(F.mesh, n, pm), clamp(0.55 - s2 * sp * 0.08, 0.25, 0.55));
                } else {
                    // (the wire's own shade over what is behind it, then the wires; split, the wires
                    // behind the figure and over it the shade and the same wires as hairlines)
                    if (layer !== 'mesh') T.F([pa, pb, [pb[0], pb[1] + h, pb[2]], [pa[0], pa[1] + h, pa[2]]], Lc(F.mesh, n, pm), 0.13);
                    const wo = layer === 'front' ? { alpha: 0.2, max: 0.75, min: 0.5 } : { alpha: layer === 'mesh' ? 0.66 : 0.7, max: 1.6, min: 0.95 };
                    const nd = Math.ceil((w + h) / sp);
                    for (let k = 1; k < nd; k++) {
                        for (const sg of [1, -1]) {
                            // a diagonal across the panel: from the bottom edge or the left side to the top or the right side
                            const d = k * sp, p0 = sg > 0 ? (d < w ? [d, 0] : [w, d - w]) : (d < w ? [w - d, 0] : [0, d - w]), p1 = sg > 0 ? (d < h ? [0, d] : [d - h, h]) : (d < h ? [w, d] : [w - (d - h), h]);
                            const q = (pp) => { const u = pp[0] / w; return [lerp(pa[0], pb[0], u), lerp(pa[1], pb[1], u) + pp[1], lerp(pa[2], pb[2], u)]; };
                            if (Math.abs(p0[0] - p1[0]) < 1e-3 && Math.abs(p0[1] - p1[1]) < 1e-3) continue;
                            T.L3(q(p0), q(p1), Lc(F.mesh, n, pm), 0.0035, { seed: seed + 'm' + i + '/' + k + sg, ...wo, wob: 0.1, dry: 0.1, taper: false });
                        }
                    }
                }
                // the panel's frame of flat bar
                if (layer === 'mesh') continue;
                if (s2 > 8) for (const [p, q] of [[pa, pb], [[pa[0], pa[1] + h, pa[2]], [pb[0], pb[1] + h, pb[2]]]]) T.L3(p, q, Lc(F.paint, n, pm, 0.95), 0.025, { seed: seed + 'fb' + i + p[1].toFixed(2), max: 5, wob: 0.1 });
            }
            // the kick plate along the foot, the posts, the top rail with its light along it
            if (layer === 'mesh') return;
            T.Q([at(0, 0), at(1, 0), at(1, 0.11), at(0, 0.11)], Lc(F.paint, n, m), { seed: seed + 'k', flat: true, wob: 0.2 });
            for (let i = 0; i <= np; i++) T.L3(at(i / np, 0), at(i / np, H), Lc(F.paint, n, at(i / np, H / 2)), 0.055, { seed: seed + 'p' + i, max: 9, wob: 0.1 });
            T.L3(at(0, H), at(1, H), Lc(F.paint, [0, 1, 0], m, 1.05), 0.055, { n: np, seed: seed + 'tr', max: 9, wob: 0.06, taper: false });
            if (sc > 12) {
                T.L3(at(0, H + 0.022), at(1, H + 0.022), Lc(F.light, [0, 1, 0], m, 1.15), 0.014, { n: np, seed: seed + 'tl', max: 3, alpha: 0.85, dry: 0.3, taper: false });
                // the paint rubbed through to the rust where hands go
                for (let k = 0; k < np * 2; k++) { const u = (k + P.h1(k, seed.length)) / (np * 2); T.dab3(at(u, H + 0.01), 0.05 + 0.08 * P.h1(k, 3), 0.012, Lc(F.rust, [0, 1, 0], at(u, H)), { seed: seed + 'rb' + k, alpha: 0.5 }); }
            }
        };
        // a girder's outer face from z0 to z1 at x, facing n: the web, the stiffeners, the splices,
        // the rust weeping from them, the deck's edge along its top
        const girderFace = (x, n, seed) => {
            const p = [x, (yb + Y) / 2, (B0.z0 + B0.z1) / 2], sc = sz([x, Y, c.eye[2]]);
            T.Q([[x, yb, B0.z0], [x, yb, B0.z1], [x, Y + 0.05, B0.z1], [x, Y + 0.05, B0.z0]], Lc(F.paint, n, p), { seed: seed + 'w', drift: 0.04, wob: 0.15, dir: Math.PI / 2 });
            T.L3([x, Y + 0.05, B0.z0], [x, Y + 0.05, B0.z1], Lc(F.light, [0, 1, 0], p, 1.1), 0.035, { n: 8, seed: seed + 'lip', max: 5, taper: false });
            T.L3([x, yb + 0.02, B0.z0], [x, yb + 0.02, B0.z1], Lc(F.shade, [0, -1, 0], p, 0.8), 0.05, { n: 8, seed: seed + 'fl', max: 6, taper: false });
            if (sc < 6) return;
            for (let z = B0.z0 + 0.98; z < B0.z1 - 0.3; z += 1.95) {
                T.L3([x, yb + 0.04, z], [x, Y - 0.02, z], Lc(F.shade, n, [x, Y - 0.3, z], 0.85), 0.018, { seed: seed + 'st' + z.toFixed(1), max: 3 });
                T.L3([x, yb + 0.04, z + 0.03], [x, Y - 0.02, z + 0.03], Lc(F.light, n, [x, Y - 0.3, z], 1.1), 0.008, { seed: seed + 'sl' + z.toFixed(1), max: 1.6, alpha: 0.7 });
                // rust weeping down from the stiffener's top bolts
                T.L3([x, Y - 0.05, z + 0.06], [x, Y - 0.25 - 0.35 * P.h1(Math.round(z * 10), 5), z + 0.06], Lc(F.rust, n, [x, Y, z], 0.9), 0.01, { seed: seed + 'rr' + z.toFixed(1), alpha: 0.4, max: 2.4, taper: [0, 0.9] });
            }
            // the splices at the third points: plates with rows of bolts
            for (const u of [1 / 3, 2 / 3]) {
                const z = lerp(B0.z0, B0.z1, u);
                T.Q([[x, yb + 0.08, z - 0.22], [x, yb + 0.08, z + 0.22], [x, Y - 0.08, z + 0.22], [x, Y - 0.08, z - 0.22]], Lc(F.paint, n, [x, Y - 0.3, z], 1.04), { seed: seed + 'sp' + u, flat: true, wob: 0.15 });
                if (sc > 18) for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) T.dab3([x, yb + 0.14 + j * 0.11, z - 0.15 + i * 0.1], 0.011, 0.011, Lc(F.steel, n, [x, Y, z]), { seed: seed + 'bt' + u + i + j, alpha: 0.9 });
            }
            // the plate: what the bridge is called, on the near end of its girder
            if (sc > 22) {
                const z = B0.z0 + 1.4;
                T.Q([[x, Y - 0.52, z], [x, Y - 0.52, z + 0.9], [x, Y - 0.2, z + 0.9], [x, Y - 0.2, z]], Lc('#e8ece4', n, [x, Y, z], 1.1), { seed: seed + 'pl', flat: true, wob: 0.1 });
                const dir = n[0] > 0 ? [0, 0, 0.2] : [0, 0, -0.2], o3 = n[0] > 0 ? [x + 0.002 * n[0], Y - 0.24, z + 0.07] : [x + 0.002 * n[0], Y - 0.24, z + 0.83];
                T.text3('ホドウキョウ', o3, dir.map((v) => v * 0.6), [0, -0.2, 0], Lc('#2f4a3e', n, [x, Y, z]), { seed: seed + 'pt', gap: 0.05 });
            }
        };
        // the soffit seen from below: the deck's underside between the girders, the floor beams
        const soffit = () => {
            if (c.eye[1] >= yb) return;
            const m = [(B0.x0 + B0.x1) / 2, yb, (B0.z0 + B0.z1) / 2];
            T.Q([[B0.x0, yb + 0.25, B0.z0], [B0.x1, yb + 0.25, B0.z0], [B0.x1, yb + 0.25, B0.z1], [B0.x0, yb + 0.25, B0.z1]], Lc(F.shade, [0, -1, 0], m, 0.7), { seed: 'fbs', flat: true, wob: 0.1 });
            for (let z = B0.z0 + 0.98; z < B0.z1 - 0.3; z += 1.95) T.Q([[B0.x0, yb + 0.06, z - 0.08], [B0.x1, yb + 0.06, z - 0.08], [B0.x1, yb + 0.06, z + 0.08], [B0.x0, yb + 0.06, z + 0.08]], Lc(F.paint, [0, -1, 0], [m[0], yb, z], 0.8), { seed: 'fbb' + z.toFixed(1), flat: true, wob: 0.1 });
            for (const x of [B0.x0 + 0.06, B0.x1 - 0.06]) T.Q([[x - 0.12, yb, B0.z0], [x + 0.12, yb, B0.z0], [x + 0.12, yb, B0.z1], [x - 0.12, yb, B0.z1]], Lc(F.shade, [0, -1, 0], [x, yb, m[2]], 0.85), { seed: 'fbf' + x, flat: true, wob: 0.1 });
            // a pipe along under it (the lamps' conduit)
            T.L3([B0.x1 - 0.35, yb + 0.12, B0.z0], [B0.x1 - 0.35, yb + 0.12, B0.z1], Lc(F.steel, [0, -1, 0], m), 0.03, { n: 6, seed: 'fbc', max: 4, taper: false });
        };
        // a flight: from its top at x = xt (y = Y) down to its foot at xt − run, between za and zb
        const flight = (za, zb, seed) => {
            const xt = B0.x0 - B0.land, xf = xt - B0.run, dep = 0.32, mz = (za + zb) / 2, slope = [B0.run, -Y, 0], up = [Y, B0.run, 0];
            const sp = (x, z, d = 0) => [x, Y * (x - xf) / B0.run - d, z];
            // the soffit (its underside, seen from below) and the stringers' faces
            if (c.eye[1] < Y) T.Q([sp(xt, za, dep), sp(xt, zb, dep), sp(xf, zb, dep), sp(xf, za, dep)], Lc(F.shade, mul(up, -1), sp((xt + xf) / 2, mz), 0.75), { seed: seed + 'so', flat: true, wob: 0.15 });
            for (const [z, nz] of [[za, -1], [zb, 1]]) {
                if ((c.eye[2] - z) * nz <= 0) continue;
                T.Q([sp(xt, z, dep), sp(xf, z, dep), sp(xf, z, -0.04), sp(xt, z, -0.04)], Lc(F.paint, [0, 0, nz], sp((xt + xf) / 2, z)), { seed: seed + 'sg' + nz, flat: true, wob: 0.15 });
                // the steps' edges along the stringer's top: the nosing of each of its 24 steps
                const s0 = sz(sp((xt + xf) / 2, z));
                if (s0 > 10) for (let i = 1; i < 24; i++) { const x = xf + (B0.run * i) / 24, yy = (Y * i) / 24; T.L3([x, yy, z], [x + B0.run / 24, yy, z], Lc(F.steel, [0, 1, 0], [x, yy, z]), 0.012, { seed: seed + 'ns' + nz + i, max: 2, alpha: 0.8 }); }
            }
            // the treads, seen from above or from below as a sawtooth against the sky
            const s1 = sz(sp((xt + xf) / 2, mz));
            if (s1 > 6 && c.eye[1] > Y * 0.5) for (let i = 0; i < 24; i++) { const x = xf + (B0.run * i) / 24, yy = (Y * (i + 1)) / 24; T.F([[x, yy, za], [x + B0.run / 24, yy, za], [x + B0.run / 24, yy, zb], [x, yy, zb]], Lc(F.conc, [0, 1, 0], [x, yy, mz]), 1); }
            // its column at mid-flight, its parapets
            column(lerp(xt, xf, 0.5), mz, 0, Y * 0.5 - dep, 0.14, seed + 'c');
            parapet(sp(xt, za), sp(xf, za), [0, 0, -1], seed + 'pa');
            parapet(sp(xt, zb), sp(xf, zb), [0, 0, 1], seed + 'pb');
        };
        // the landing at each end: a short deck to the west, its parapets
        const landing = (za, zb, outer, seed) => {
            const xa = B0.x0 - B0.land;
            beam(xa, B0.x0, yb + 0.3, Y, za, zb, F.paint, seed + 'b');
            column(xa + 0.25, (za + zb) / 2, 0, yb + 0.3, 0.14, seed + 'c');
            parapet([xa, Y, outer], [B0.x0, Y, outer], [0, 0, outer < (za + zb) / 2 ? -1 : 1], seed + 'po');
        };
        // (the view from below: the near parapet's mesh alone, laid behind her)
        if (part === 'mesh') { parapet([B0.x1, Y, B0.z0], [B0.x1, Y, B0.z1], [1, 0, 0], 'pe', 'mesh'); return; }
        if (back) {
            flight(B0.z0, B0.z0 + B0.sw, 'fs');
            flight(B0.z1 - B0.sw, B0.z1, 'fn');
            landing(B0.z0, B0.z0 + B0.sw, B0.z0, 'ls');
            landing(B0.z1 - B0.sw, B0.z1, B0.z1, 'ln');
            // the portal frames: two columns and a cap beam under each end of the deck
            for (const [z, id] of [[B0.z0 + 0.35, 's'], [B0.z1 - 0.35, 'n']]) {
                for (const x of [B0.x0 + 0.22, B0.x1 - 0.22]) column(x, z, 0, yb - 0.35, 0.17, 'fc' + id + x);
                beam(B0.x0 - 0.15, B0.x1 + 0.15, yb - 0.38, yb, z - 0.2, z + 0.2, F.paint, 'cap' + id);
            }
            // the far parapet (between the landings), the far girder's face, the ends
            if (c.eye[0] < B0.x0) girderFace(B0.x0, [-1, 0, 0], 'gw');
            soffit();
            parapet([B0.x0, Y, B0.z0 + B0.sw], [B0.x0, Y, B0.z1 - B0.sw], [-1, 0, 0], 'pw');
            parapet([B0.x0, Y, B0.z0], [B0.x1, Y, B0.z0], [0, 0, -1], 'ps');
            parapet([B0.x0, Y, B0.z1], [B0.x1, Y, B0.z1], [0, 0, 1], 'pn');
            if (c.eye[0] > B0.x1 && part === 'all') girderFace(B0.x1, [1, 0, 0], 'ge');
        }
        if (near && (part === 'near' || c.eye[0] <= B0.x1)) {
            if (part === 'near') girderFace(B0.x1, [1, 0, 0], 'ge');
            parapet([B0.x1, Y, B0.z0], [B0.x1, Y, B0.z1], [1, 0, 0], 'pe', part === 'near' ? 'front' : 'all');
        } else if (part === 'all') parapet([B0.x1, Y, B0.z0], [B0.x1, Y, B0.z1], [1, 0, 0], 'pe');
        // the lamps: a fitting on a post up from each side's rail and a short arm over the deck, its
    // tube facing down (above a walker's head: the light falls on her from over the rail)
        for (const [i, p] of FOOT.lamps.entries()) {
            const east = p[0] > B0.x1 - 0.1;
            if ((east && !near) || (!east && !back)) continue;
            const sd = east ? -1 : 1, q = [p[0] + sd * 0.25, p[1], p[2]];
            T.L3([p[0], Y + B0.rail, p[2]], [p[0], p[1], p[2]], Lc(F.paint, [sd, 0, 0], p), 0.05, { seed: 'flp' + i, max: 7 });
            T.L3([p[0], p[1], p[2]], q, Lc(F.paint, [0, 1, 0], p), 0.04, { seed: 'fla' + i, max: 6 });
            block(T, q[0] - 0.12, q[0] + 0.12, q[1] - 0.06, q[1] + 0.04, q[2] - 0.3, q[2] + 0.3, { top: F.light, x: F.paint, z: F.paint }, { seed: 'flh' + i });
            if (c.eye[1] < q[1]) T.Q([[q[0] - 0.08, q[1] - 0.061, q[2] - 0.27], [q[0] + 0.08, q[1] - 0.061, q[2] - 0.27], [q[0] + 0.08, q[1] - 0.061, q[2] + 0.27], [q[0] - 0.08, q[1] - 0.061, q[2] + 0.27]], T.mode ? TUBE : Lc('#dfe4dc', [0, -1, 0], q, 1.1), { seed: 'flt' + i, flat: true, wob: 0.1 });
            T.halo([q[0], q[1] - 0.08, q[2]], 1.9, LAMPC, T.mode ? 0.3 : 0.06, { sy: 0.8, seed: 340 + i });
            T.halo([q[0], q[1] - 0.08, q[2]], 0.5, TUBE, T.mode ? 0.5 : 0.15, { star: T.mode ? 1 : 0, seed: 350 + i });
        }
    }

    // ------------------------------------------------------------------ the crossing's gear
    // An alarm: a pole striped at its foot, the X of yellow and black boards (its back plain grey
    // from behind), the two red lamps in their hoods on a black board (on both faces), the arrows'
    // box under them, the bell on top. Its barrier stands beside it on the road's side: a housing
    // and the striped arm (drawn live: arm()).
    const YEL = pc('#e8c232'), BLK = pc('#2a2a2e'), LAMPR = pc('#ff4a3a'), LENS = pc('#6a2a28');
    const ALARMS = [
        { id: 'A', x: -GATE.x, z: GATE.far, face: 1, arm: 1, flood: true },    // Riku's side: its arm across his half
        { id: 'B', x: GATE.x, z: GATE.far, face: 1, arm: -1 },                 // by the platform's end
        { id: 'C', x: GATE.x, z: GATE.near, face: -1, arm: -1, flood: true },  // ours
        { id: 'D', x: -GATE.x, z: GATE.near, face: -1, arm: 1 },
    ];
    const LAMPY = 2.52, XY = 3.3, PIV = 0.98, ARM = 3.5;
    function alarm(T, a) {
        const { c } = T, x = a.x, z = a.z, fz = c.eye[2] < z ? -1 : 1;
        const seesFront = (c.eye[2] - z) * a.face > 0;   // do we see the face the X looks at?
        const n = [0, 0, fz], L = (col, k) => T.L(col, n, [x, 2, z], k);
        const s = T.S([x, 2, z]);
        // the footing, the pole and its stripes
        block(T, x - 0.3, x + 0.3, 0, 0.16, z - 0.3, z + 0.3, '#9c9a92', { seed: 'ft' + a.id });
        const pr = 0.075;
        T.Q([[x - pr, 0.16, z], [x + pr, 0.16, z], [x + pr * 0.85, 4.0, z], [x - pr * 0.85, 4.0, z]], L('#b8bab4'), { seed: 'pole' + a.id, flat: s < 30, drift: 0.04, dir: Math.PI / 2, wob: 0.2 });
        for (let y = 0.18; y < 1.7; y += 0.24) T.F([[x - pr - 0.004, y, z + fz * 0.08], [x + pr + 0.004, y, z + fz * 0.08], [x + pr + 0.004, y + 0.12, z + fz * 0.08], [x - pr - 0.004, y + 0.12, z + fz * 0.08]], L(BLK), 0.95);
        T.F([[x - pr, 0.16, z + fz * 0.075], [x + pr, 0.16, z + fz * 0.075], [x + pr, 1.7, z + fz * 0.075], [x - pr, 1.7, z + fz * 0.075]], L(YEL), 0);
        for (let y = 0.18; y < 1.7; y += 0.24) {
            T.F([[x - pr, y + 0.12, z + fz * 0.08], [x + pr, y + 0.12, z + fz * 0.08], [x + pr, y + 0.24, z + fz * 0.08], [x - pr, y + 0.24, z + fz * 0.08]], L(YEL), 1);
            T.F([[x - pr, y, z + fz * 0.08], [x + pr, y, z + fz * 0.08], [x + pr, y + 0.12, z + fz * 0.08], [x - pr, y + 0.12, z + fz * 0.08]], L(BLK), 1);
        }
        if (s > 20) T.L3([x - pr * 0.5, 0.2, z + fz * 0.085], [x - pr * 0.4, 3.95, z + fz * 0.085], '#e9ece4', 0.012, { seed: 'pl' + a.id, alpha: 0.6, max: 3 });
        // the arrows' box and the lamp board
        const box2 = (x0, x1, y0, y1, dz, col, seed, o = {}) => T.Q([[x0, y0, z + fz * dz], [x1, y0, z + fz * dz], [x1, y1, z + fz * dz], [x0, y1, z + fz * dz]], col, { seed, flat: true, wob: o.wob ?? 0.25 });
        box2(x - 0.3, x + 0.3, 2.02, 2.24, 0.1, L(BLK), 'arb' + a.id);
        for (const sd of [-1, 1]) {   // the arrows, dark until lit
            const ax = x + sd * 0.14, ay = 2.13, w = 0.1;
            T.F([[ax + sd * w, ay, z + fz * 0.11], [ax - sd * w * 0.2, ay + 0.07, z + fz * 0.11], [ax - sd * w * 0.2, ay - 0.07, z + fz * 0.11]], L(LENS, 0.9), 1);
        }
        box2(x - 0.52, x + 0.52, LAMPY - 0.2, LAMPY + 0.2, 0.1, L(BLK), 'lb' + a.id);
        T.L3([x - 0.52, LAMPY + 0.2, z + fz * 0.105], [x + 0.52, LAMPY + 0.2, z + fz * 0.105], L('#7d7f86', 1.3), 0.012, { seed: 'lbl' + a.id, max: 2.4 });
        for (const sd of [-1, 1]) {
            const lx = x + sd * 0.32, ring = (R, dz) => Array.from({ length: 18 }, (_, i) => [lx + Math.cos((i / 18) * 6.283) * R, LAMPY + Math.sin((i / 18) * 6.283) * R, z + fz * dz]);
            T.F(ring(0.17, 0.12), L('#1d1d22'));
            T.Q(ring(0.135, 0.13), L(LENS, 1.1), { seed: 'lens' + a.id + sd, flat: true, wob: 0.15 });
            if (s > 25) {   // the lens's rings and its glint
                T.L3([lx - 0.08, LAMPY + 0.07, z + fz * 0.135], [lx - 0.02, LAMPY + 0.1, z + fz * 0.135], '#c98a80', 0.018, { seed: 'gl' + a.id + sd, alpha: 0.7, max: 3 });
                for (const R of [0.1, 0.06]) T.L3([lx - R, LAMPY, z + fz * 0.131], [lx + R, LAMPY, z + fz * 0.131], L(mul(LENS, 0.7)), 0.006, { seed: 'lr' + a.id + sd + R, alpha: 0.5, max: 1.4 });
            }
            if (s > 8) {   // the hood over it: a half tube out from the board, its lip lit, its inside dark
                const hood = [];
                for (let i = 0; i <= 8; i++) { const an = Math.PI * (i / 8); hood.push([lx + Math.cos(an) * 0.18, LAMPY + Math.sin(an) * 0.18, z + fz * 0.13]); }
                for (let i = 8; i >= 0; i--) { const an = Math.PI * (i / 8); hood.push([lx + Math.cos(an) * 0.18, LAMPY + Math.sin(an) * 0.18 * 0.55, z + fz * 0.36]); }
                T.Q(hood, L('#25252a'), { seed: 'hood' + a.id + sd, flat: true, wob: 0.2 });
                const lip = [];
                for (let i = 0; i <= 8; i++) { const an = Math.PI * (i / 8); lip.push([lx + Math.cos(an) * 0.18, LAMPY + Math.sin(an) * 0.18 * 0.55, z + fz * 0.36]); }
                for (let i = 0; i < 8; i++) T.L3(lip[i], lip[i + 1], L('#8a8c92', 1.3), 0.014, { seed: 'hl' + a.id + sd + i, max: 2.4, alpha: 0.85 });
            }
        }
        // the X: two boards crossed, striped in front, plain grey behind
        const xb = (sg) => {
            const an = sg * 0.6, ca = Math.cos(an), sa = Math.sin(an), hl = 0.66, hw = 0.1, dz = z + fz * 0.09;
            const at = (u, v) => [x + ca * u - sa * v, XY + sa * u + ca * v, dz];
            if (!seesFront) { T.Q([at(-hl, -hw), at(hl, -hw), at(hl, hw), at(-hl, hw)], L('#a9ada9'), { seed: 'xb' + a.id + sg, flat: true, wob: 0.2 }); return; }
            T.Q([at(-hl, -hw), at(hl, -hw), at(hl, hw), at(-hl, hw)], L(YEL, 1.05), { seed: 'xy' + a.id + sg, flat: s < 30, wob: 0.2, drift: 0.03 });
            for (let k = -3; k <= 3; k++) {
                const u = k * 0.2;
                T.F([at(u - 0.05, -hw), at(u + 0.05, -hw), at(u + 0.12, hw), at(u + 0.02, hw)], L(BLK), 1);
            }
            T.L3(at(-hl, hw), at(hl, hw), L('#fbf0c4', 1.1), 0.012, { seed: 'xl' + a.id + sg, alpha: 0.7, max: 2.4 });
        };
        xb(1);
        xb(-1);
        T.dab3([x, XY, z + fz * 0.1], 0.07, 0.07, L('#55565a'), { seed: 'xc' + a.id });
        // on A and C, a floodlight on a short bracket aimed down at the deck
        if (a.flood) {
            const lx = x - Math.sign(x) * 0.5, ly = 3.72;
            T.L3([x, 3.68, z], [lx, ly + 0.04, z], L('#8f938e'), 0.035, { seed: 'flb' + a.id, max: 4 });
            block(T, lx - 0.13, lx + 0.13, ly - 0.05, ly + 0.07, z - 0.09, z + 0.09, { top: L('#a9ada8', 1.1), x: L('#7d817d'), z: L('#8d918c') }, { seed: 'flh' + a.id, flat: true });
            T.F([[lx - 0.11, ly - 0.052, z + fz * 0.08], [lx + 0.11, ly - 0.052, z + fz * 0.08], [lx + 0.11, ly - 0.02, z + fz * 0.08], [lx - 0.11, ly - 0.02, z + fz * 0.08]], T.mode ? '#fff4d8' : L('#d9dcd2', 1.2), 1);
            T.halo([lx, ly - 0.08, z + fz * 0.1], 0.55, LAMPC, T.mode ? 0.4 : 0.1, { sy: 0.7, star: T.mode ? 1 : 0, seed: 600 + a.id.charCodeAt(0) });
        }
        // the bell on top: its housing (a grey drum on a collar, a domed cap with a lip), the
        // louvres of its grille, the maker's plate; the cable down the pole beside it
        block(T, x - 0.06, x + 0.06, 3.92, 4.0, z - 0.06, z + 0.06, { top: L('#7d817f'), x: L('#6d716f'), z: L('#777b79') }, { seed: 'bc' + a.id });
        block(T, x - 0.15, x + 0.15, 4.0, 4.26, z - 0.13, z + 0.13, { top: L('#9ea2a0', 1.2), x: L('#8a8e8c'), z: L('#9a9e9b') }, { seed: 'bell' + a.id, flat: s < 30 });
        {
            const dome = [];
            for (let i = 0; i <= 10; i++) { const an = Math.PI * (i / 10); dome.push([x + Math.cos(an) * 0.17, 4.27 + Math.sin(an) * 0.1, z + fz * 0.14]); }
            T.Q(dome, L('#a9adaa', 1.15), { seed: 'bd' + a.id, flat: true, wob: 0.1 });
            T.L3([x - 0.18, 4.27, z + fz * 0.141], [x + 0.18, 4.27, z + fz * 0.141], L('#5c605f'), 0.018, { seed: 'bdl' + a.id, max: 2.4 });
            T.L3([x - 0.09, 4.33, z + fz * 0.142], [x + 0.02, 4.35, z + fz * 0.142], L('#e6e8e2', 1.4), 0.012, { seed: 'bdg' + a.id, max: 2, alpha: 0.7 });
        }
        if (s > 14) for (let k = 0; k < 4; k++) T.L3([x - 0.11, 4.04 + k * 0.05, z + fz * 0.135], [x + 0.11, 4.04 + k * 0.05, z + fz * 0.135], L('#3e4143'), 0.01, { seed: 'gr' + a.id + k, max: 2 });
        if (s > 30) T.F([[x - 0.05, 4.21, z + fz * 0.136], [x + 0.05, 4.21, z + fz * 0.136], [x + 0.05, 4.245, z + fz * 0.136], [x - 0.05, 4.245, z + fz * 0.136]], L('#d8d6c8', 1.2), 0.9);
        if (s > 12) T.L3([x + pr + 0.02, 0.4, z + fz * 0.03], [x + pr + 0.02, 3.95, z + fz * 0.03], L('#2c2e33'), 0.02, { seed: 'cab' + a.id, max: 2.4, alpha: 0.9 });
        // the barrier's housing beside it, towards the road
        {
            const hx = x + a.arm * 0.42;
            block(T, hx - 0.17, hx + 0.17, 0.16, 1.18, z - 0.2, z + 0.2, { top: L('#c9c7b8', 1.2), x: L('#a8a69a'), z: L(YEL) }, { seed: 'hs' + a.id, flat: s < 25 });
            if (s > 18) for (let k = 0; k < 4; k++) T.F([[hx - 0.17, 0.3 + k * 0.22, z + fz * 0.205], [hx + 0.17, 0.3 + k * 0.22 + 0.1, z + fz * 0.205], [hx + 0.17, 0.3 + k * 0.22 + 0.2, z + fz * 0.205], [hx - 0.17, 0.3 + k * 0.22 + 0.1, z + fz * 0.205]], L(BLK), 1);
            T.text3('キケン', [hx + fz * 0.14, 1.12, z + fz * 0.21], [-fz * 0.09, 0, 0], [0, -0.1, 0], L('#b8402c', 1.2), { seed: 'hk' + a.id, gap: 0.05 });
        }
    }
    // the arm at an angle (degrees: 90 up, 0 down) about its pivot beside the housing
    function arm(T, a, deg, o = {}) {
        if (!a.arm) return;
        const { c } = T, x = a.x + a.arm * 0.42 + a.arm * 0.2, z = a.z, fz = c.eye[2] < z ? -1 : 1, an = deg * DEG, dir = a.arm, dz = o.dz ?? fz * 0.24;
        const at = (u, v) => [x + dir * (Math.cos(an) * u - Math.sin(an) * v * dir * dir), PIV + Math.sin(an) * u + Math.cos(an) * v, z + dz];
        const L = (col, k = 1) => T.L(col, [0, 0, fz], [x, 1, z], k * (T.mode ? 2.1 : 1.2));
        const s = T.S([x, 1, z]);
        // the counterweight behind the pivot, the hub
        T.Q([at(-0.62, -0.1), at(-0.12, -0.1), at(-0.12, 0.1), at(-0.62, 0.1)], L('#4a4c50'), { seed: 'cw' + a.id, flat: true, wob: 0.2 });
        // the arm: stripes of yellow and black, tapering to its tip
        const n = 10, seg = ARM / n;
        for (let k = 0; k < n; k++) {
            const u0 = k * seg, u1 = (k + 1) * seg, w0 = lerp(0.07, 0.042, u0 / ARM), w1 = lerp(0.07, 0.042, u1 / ARM);
            T.Q([at(u0, -w0), at(u1 + 0.01, -w1), at(u1 + 0.01, w1), at(u0, w0)], L(k % 2 ? BLK : YEL, k % 2 ? 1 : 1.05), { seed: 'as' + a.id + k, flat: true, wob: s > 40 ? 0.25 : 0 });
        }
        // (close to, as in the solo's barrier view, it reads as the round pipe it is: a light band
        // along its top, its underside in shade, an ink outline)
        if (s > 140) {
            const band = (v0, v1, col, a, op) => {
                const q = boxed(c.poly([...Array.from({ length: n + 1 }, (_, k) => at(k * seg, lerp(0.07, 0.042, k / n) * v0)), ...Array.from({ length: n + 1 }, (_, k) => at((n - k) * seg, lerp(0.07, 0.042, (n - k) / n) * v1))]));
                if (q.length < 3) return;
                T.g.save(); T.g.globalCompositeOperation = op; P.path(T.g, q); T.g.fillStyle = css(col, a); T.g.fill(); T.g.restore();
            };
            band(0.28, 0.92, '#fffaf0', 0.2, 'screen');
            band(-1.0, -0.42, '#1c1a2e', 0.32, 'multiply');
            for (const v of [-1, 1]) for (let k = 0; k < n; k++) {
                const sg = clipSeg(c.pt(at(k * seg, lerp(0.07, 0.042, k / n) * v)), c.pt(at((k + 1) * seg + 0.01, lerp(0.07, 0.042, (k + 1) / n) * v)));
                if (sg) Cel.line(T.g, sg, { w: Cel.LINE, color: Cel.INK, taper: [0, 0], tip: 1, press: 0, seed: 'ao' + a.id + v + k });
            }
        }
        // (o.lit(x): a light from beside it, 0…1, laid along it stripe by stripe: the solo's train)
        if (o.lit) {
            for (let k = 0; k < n; k++) {
                const u0 = k * seg, u1 = (k + 1) * seg, kk = o.lit(at((u0 + u1) / 2, 0)[0]);
                if (kk < 0.02) continue;
                const w0 = lerp(0.07, 0.042, u0 / ARM), w1 = lerp(0.07, 0.042, u1 / ARM), q = boxed(c.poly([at(u0, -w0), at(u1 + 0.01, -w1), at(u1 + 0.01, w1), at(u0, w0)]));
                if (q.length < 3) continue;
                T.g.save(); T.g.globalCompositeOperation = 'screen'; P.path(T.g, q); T.g.fillStyle = css(TLIGHT, 0.55 * kk); T.g.fill(); T.g.restore();
            }
        }
        T.L3(at(0, 0.06), at(ARM, 0.038), L('#fff2c2', 1.2), 0.008, { seed: 'al' + a.id, alpha: 0.55, max: 2.2 });
        T.L3(at(0, -0.065), at(ARM, -0.04), L('#3a3a40', 0.6), 0.008, { seed: 'ad' + a.id, alpha: 0.5, max: 2.2 });
        // its reflectors, red discs along the yellow, catching the lamps
        for (let k = 2; k < n; k += 2) { const u = (k + 0.5) * seg, w = lerp(0.07, 0.042, u / ARM); T.dab3(at(u, 0), w * 0.55, w * 0.55, T.mode ? pc('#ff6a50') : L('#d8443a', 1.2), { seed: 'rf' + a.id + k }); T.dab3(at(u - w * 0.15, w * 0.15), w * 0.2, w * 0.2, pc('#ffd8c8'), { seed: 'rfg' + a.id + k, alpha: 0.7 }); }
        // the tip's red tag, the hub's disc and its bolt
        const tag = [at(ARM - 0.12, -0.047), at(ARM + 0.02, -0.044), at(ARM + 0.02, 0.044), at(ARM - 0.12, 0.047)];
        T.Q(tag, L('#d8443a', 1.2), { seed: 'at' + a.id, flat: true, wob: 0.1 });
        if (s > 140) for (let k = 0; k < 4; k++) { const sg = clipSeg(c.pt(tag[k]), c.pt(tag[(k + 1) % 4])); if (sg) Cel.line(T.g, sg, { w: Cel.LINE, color: Cel.INK, taper: [0, 0], tip: 1, press: 0, seed: 'ato' + a.id + k }); }
        const hub = Array.from({ length: 14 }, (_, i) => at(Math.cos((i / 14) * 6.283) * 0.11, Math.sin((i / 14) * 6.283) * 0.11));
        T.Q(hub, L('#6f7276', 1.1), { seed: 'hub' + a.id, flat: true, wob: 0.1 });
        T.dab3(at(0, 0), 0.04, 0.04, L('#2b2c30'), { seed: 'hb' + a.id });
        // (while the lamps blink: the lit lamp's red laid along the arm, strongest at the hub)
        if (o.red > 0.01) {
            const q = boxed(c.poly([at(-0.1, -0.11), at(ARM * 0.7, -0.08), at(ARM * 0.7, 0.08), at(-0.1, 0.11)]));
            if (q.length > 2) P.soft(T.g, Math.max(1.5, s * 0.04), (gg) => P.veil(gg, q, c.pt(at(0, 0)), c.pt(at(ARM * 0.7, 0)), LAMPR, 0.55 * o.red, 0), { op: 'screen' });
        }
        return at;
    }

    // ------------------------------------------------------------------ the poles' dress
    // The poles and their wires are road.js's (ours beyond the crossing lent to its plan). On ours,
    // what a pole gathers: the striped guard at its foot, an advert's plate facing up and down the
    // road (its name in a column, the phone number under it), and a sign or two.
    const ADS = [['ハリ', '#2f5f8c'], ['ジュク', '#b8402c'], ['イシャ', '#3e7a5a'], ['ソバ', '#6d3a2c'], ['カメラ', '#2f4f7a'], ['フトン', '#7a4a8c']];
    function poleDress(T, P0, i) {
        const { c } = T, x = Road.POLE_X, z = P0.z, s = T.S([x, 2.5, z]), fz = c.eye[2] < z ? -1 : 1, n = [0, 0, fz], L = (col, k) => T.L(col, n, [x, 2.5, z], k);
        if (s < 5 || !T.on([x, 2.5, z], 300)) return;
        const R = (y) => 0.17 - 0.06 * (y / 10.5);
        // the guard: a sleeve of yellow and black stripes round the foot, its paint chipped
        for (let y = 0.12, k = 0; y < 1.0; y += 0.13, k++) {
            const r0 = R(y) + 0.012;
            T.Q([[x - r0, y, z + fz * r0 * 0.4], [x + r0, y + 0.065, z + fz * r0 * 0.4], [x + r0, y + 0.13, z + fz * r0 * 0.4], [x - r0, y + 0.065, z + fz * r0 * 0.4]], L(k % 2 ? BLK : YEL, k % 2 ? 1 : 1.05), { seed: 'pg' + i + k, flat: s < 30, wob: 0.2, drift: 0.04 });
        }
        if (s > 30) for (let k = 0; k < 5; k++) T.dab3([x + (P.h1(i, k) - 0.5) * 0.24, 0.2 + P.h1(i, k + 9) * 0.75, z + fz * 0.19], 0.025, 0.018, L('#9a948a'), { seed: 'pc' + i + k, alpha: 0.8 });
        // the advert's plate, banded round the pole with two straps
        const [txt, col] = ADS[i % ADS.length], y0 = 2.25, y1 = 3.65, pw = 0.2, dz = R(3) + 0.02;
        T.Q([[x - pw, y0, z + fz * dz], [x + pw, y0, z + fz * dz], [x + pw, y1, z + fz * dz], [x - pw, y1, z + fz * dz]], L('#ece6d2', 1.12), { seed: 'ad' + i, flat: s < 14, wob: 0.25, drift: 0.04, streak: 0.4 });
        T.Q([[x - pw, y1 - 0.36, z + fz * (dz + 0.004)], [x + pw, y1 - 0.36, z + fz * (dz + 0.004)], [x + pw, y1, z + fz * (dz + 0.004)], [x - pw, y1, z + fz * (dz + 0.004)]], L(col, 1.1), { seed: 'adb' + i, flat: true, wob: 0.2 });
        const nn = [...txt].length, ch = Math.min(0.22, 0.86 / Math.max(1, nn));
        [...txt].forEach((w, k) => T.text3(w, [x + fz * ch * 0.5, y1 - 0.42 - k * ch * 1.08, z + fz * (dz + 0.006)], [-fz * ch, 0, 0], [0, -ch * 0.92, 0], L(col, 1.05), { seed: 'adt' + i + k, gap: 0 }));
        if (s > 14) T.text3(String(20 + (i % 9)) + '-' + String(40 + i * 7 % 60), [x + fz * 0.17, y0 + 0.16, z + fz * (dz + 0.006)], [-fz * 0.055, 0, 0], [0, -0.08, 0], L('#3a3a42'), { seed: 'adn' + i, gap: 0.05 });
        if (s > 12) for (const y of [y0 + 0.1, y1 - 0.1]) T.L3([x - R(y) - 0.01, y, z + fz * 0.02], [x + R(y) + 0.01, y, z + fz * 0.02], L('#5d6064'), 0.025, { seed: 'ads' + i + y, max: 2.4 });
        // the rust run down from the straps, the plate's shadow on the pole
        if (s > 20) T.L3([x + 0.12, y0, z + fz * (dz + 0.007)], [x + 0.13, y0 - 0.35, z + fz * (dz + 0.007)], L('#8a5a44'), 0.012, { seed: 'adr' + i, alpha: 0.5, max: 1.6, dry: 0.5 });
    }

    // ------------------------------------------------------------------ vending machines
    // (they stand at the lot line on the gutter's lids, as road.js's do, their backs to the walls)
    const VENDS = [
        { x: 2.9, z: -146.4, face: [-1, 0, 0], word: 'ジュース', body: '#e9e6dc', band: '#c94a3a' },
        { x: 2.9, z: -147.45, face: [-1, 0, 0], word: 'コーヒー', body: '#3e5f8c', band: '#e9e2cf' },
        { x: -2.9, z: -178.2, face: [1, 0, 0], word: 'ドリンク', body: '#e9e6dc', band: '#3f7fb5' },
        // (at the coin parking's north end by the road, out of the line from the store's doors up the road)
        { x: -4.0, z: -187.2, face: [1, 0, 0], word: 'ドリンク', body: '#e9e6dc', band: '#c94a3a' },
    ];
    NLIGHTS = [
        ...SLAMPS.map((l) => [...tubeOf(l), 6.5, 0.9]),
        ...VENDS.map((v) => [v.x + v.face[0] * 0.8, 1.2, v.z + v.face[2] * 0.8, 2.6, 0.7]),
        [ST.top + 0.4, ST.ph + 3.1, ST.plat[1] - 1.15, 4.2, 0.85],
        [-4, 1.2, -202.6, 6, 0.95], [-8, 1.0, -203.2, 3.6, 0.55],
        // the crossing's floodlights (on alarms A and C), on the deck and the road by it
        ...ALARMS.filter((a) => a.flood).map((a) => [a.x - Math.sign(a.x) * 0.5, 3.6, a.z, 6.5, 0.85]),
        // the footbridge's two lamps on its parapet, over its deck
        ...FOOT.lamps.map((p) => [p[0], p[1] - 0.15, p[2], 4.2, 0.8]),
        // the coin parking's lamp, over the lot at the T's corner
        ...(PARK ? [[PARK.s * (Road.HALF + 2.6), 3.3, PARK.z1 + 2.2, 5.0, 0.7]] : []),
    ];
    function vend(T, v, k) {
        const { c } = T, n = v.face, w = 0.98, d = 0.72, h = 1.83;
        // its frame: o at the front-bottom-left (seen from the front), U along the front, V up, D back
        const U = [-n[2], 0, n[0]], D = [-n[0], 0, -n[2]];
        const o = [v.x - U[0] * w / 2, 0, v.z - U[2] * w / 2];
        const at = (u, y, dd = 0) => [o[0] + U[0] * u + D[0] * dd, y, o[2] + U[2] * u + D[2] * dd];
        const L = (col, kk) => T.L(col, n, at(w / 2, 1, 0), kk);
        if (!T.on(at(w / 2, 1), 300)) return;
        const s = T.S(at(w / 2, 1));
        // the sides and the top, then the front
        for (const u of [0, w]) { const nn = [U[0] * (u ? 1 : -1), 0, U[2] * (u ? 1 : -1)]; if (T.sees(at(u, 1, d / 2), nn)) T.Q([at(u, 0, 0), at(u, 0, d), at(u, h, d), at(u, h, 0)], T.L(v.body, nn, at(u, 1), 0.85), { seed: 'vs' + k + u, flat: true, wob: 0.2 }); }
        if (c.eye[1] > h) T.Q([at(0, h, 0), at(w, h, 0), at(w, h, d), at(0, h, d)], T.L(v.body, [0, 1, 0], at(0.5, h), 0.9), { seed: 'vt' + k, flat: true, wob: 0.2 });
        if (!T.sees(at(w / 2, 1), n)) return;
        T.Q([at(0, 0), at(w, 0), at(w, h), at(0, h)], L(v.body), { seed: 'vf' + k, flat: s < 25, drift: 0.03, wob: 0.25 });
        // the lit window of samples: three rows of cans on little shelves
        const lit = T.mode ? 1.55 : 1.25;
        T.Q([at(0.07, 1.06), at(w - 0.07, 1.06), at(w - 0.07, 1.72), at(0.07, 1.72)], T.L('#f4f6ec', n, at(0.5, 1.4), lit), { seed: 'vw' + k, flat: true, wob: 0.2 });
        const CANS = ['#c94a3a', '#e9c44c', '#3f7fb5', '#f1efe6', '#5aa06f', '#7a4a2c', '#e98a3a', '#2c3e6a'];
        for (let row = 0; row < 3; row++) for (let i = 0; i < 7; i++) {
            const u = 0.12 + i * 0.118, y = 1.1 + row * 0.205, col = CANS[(i * 3 + row * 5 + k) % CANS.length];
            T.F([at(u, y, -0.005), at(u + 0.07, y, -0.005), at(u + 0.07, y + 0.13, -0.005), at(u, y + 0.13, -0.005)], T.L(col, n, at(u, y), lit * 0.75), 1);
            if (s > 50) T.F([at(u + 0.012, y + 0.04, -0.006), at(u + 0.058, y + 0.04, -0.006), at(u + 0.058, y + 0.075, -0.006), at(u + 0.012, y + 0.075, -0.006)], T.L('#f6f2e4', n, at(u, y), lit * 0.8), 0.9);
            if (s > 25) T.dab3(at(u + 0.035, y - 0.025, -0.006), 0.025, 0.014, row === 0 && i === 3 ? '#ff6a4a' : T.L('#9fd5a8', n, at(u, y), lit), { seed: 'bt' + k + row + i, min: 0.5 });
        }
        // the band with its word, the coin slot and the panel, the slot for the can at its foot
        T.Q([at(0.04, 1.74), at(w - 0.04, 1.74), at(w - 0.04, 1.8), at(0.04, 1.74)], L(v.band, 1.2), { seed: 'vb' + k, flat: true });
        T.F([at(0.05, 1.735), at(w - 0.05, 1.735), at(w - 0.05, 1.81), at(0.05, 1.81)], L(v.band, 1.25), 1);
        T.text3(v.word, at(0.12, 1.805, -0.006), [U[0] * 0.16, 0, U[2] * 0.16], [0, -0.065, 0], L('#f8f4e8', 1.3), { seed: 'vword' + k, gap: 0.06 });
        T.F([at(0.66, 0.78), at(0.9, 0.78), at(0.9, 1.0), at(0.66, 1.0)], L(mix(v.body, '#555a60', 0.5)), 1);
        T.F([at(0.12, 0.2), at(0.6, 0.2), at(0.6, 0.42), at(0.12, 0.42)], L('#22252c'), 1);
        T.halo(at(w / 2, 1.4, -0.3), 0.95, '#e9f3f0', T.mode ? 0.3 : 0.15, { sy: 1.1, seed: k });
    }

    // ------------------------------------------------------------------ walls and yards
    // the block wall along a lot's road side: a gate with its pillars, a mailbox and a plate,
    // a shrub over the top, pots at its foot
    function lotWall(T, b) {
        if (!b.fence) return;
        const { c } = T, sd = b.x0 > 0 ? 1 : -1, x = sd * ROAD.lot, z0 = b.z0 - 0.6, z1 = b.z1 + 0.6, n = [-sd, 0, 0];
        const ctr = [x, 0.6, (z0 + z1) / 2], s = T.S(ctr), L = (col, k) => T.L(col, n, ctr, k);
        if (!T.on(ctr, 300) || !T.sees(ctr, n)) return;
        const gz = lerp(z0, z1, 0.25 + P.h1(b.id, 11) * 0.5), gw = 1.1, hgt = 1.15 + (b.id % 3) * 0.15;
        const seg = (za, zb) => {
            T.Q([[x, 0, za], [x, 0, zb], [x, hgt, zb], [x, hgt, za]], L('#b4b3a8'), { seed: 'bw' + b.id + za, drift: 0.04, dir: Math.PI / 2, flat: s < 6, streak: 0.5 });
            T.L3([x - sd * 0.02, hgt, za], [x - sd * 0.02, hgt, zb], L('#d2d1c6', 1.1), 0.06, { seed: 'bc' + b.id + za, max: 4 });
            if (s > 14) {
                for (let y = 0.2; y < hgt - 0.05; y += 0.2) T.L3([x - sd * 0.005, y, za], [x - sd * 0.005, y, zb], L('#8f8e85'), 0.01, { seed: 'bj' + b.id + y.toFixed(1) + za, alpha: 0.55, max: 1.4 });
                for (let y = 0, k = 0; y < hgt - 0.1; y += 0.2, k++) for (let z = zb - (k % 2) * 0.2; z > za; z -= 0.4) T.L3([x - sd * 0.005, y, z], [x - sd * 0.005, y + 0.2, z], L('#8f8e85'), 0.01, { seed: 'bv' + b.id + k + z.toFixed(1), alpha: 0.45, max: 1.2 });
            }
            if (s > 8) {   // a stain where the rain runs off the cap
                const zz = lerp(za, zb, P.h1(b.id, 13));
                T.F([[x - sd * 0.004, hgt - 0.05, zz], [x - sd * 0.004, hgt - 0.05, zz + 0.3], [x - sd * 0.004, hgt - 0.6, zz + 0.2], [x - sd * 0.004, hgt - 0.6, zz + 0.1]], L('#8a897f'), 0.35);
            }
        };
        seg(z0, gz - gw / 2);
        seg(gz + gw / 2, z1);
        for (const pz of [gz - gw / 2, gz + gw / 2]) block(T, sd > 0 ? x : x - 0.3, sd > 0 ? x + 0.3 : x, 0, hgt + 0.25, pz - 0.15, pz + 0.15, { top: L('#d8d6cc', 1.1), x: L('#c9c7bc'), z: L('#bdbbb0') }, { seed: 'gp' + b.id + pz });
        if (s > 6) {   // the gate: dark metal bars; a plate with the family's name, the mailbox
            T.Q([[x + sd * 0.4, 0.05, gz - gw / 2 + 0.15], [x + sd * 0.4, 0.05, gz + gw / 2 - 0.15], [x + sd * 0.4, 1.0, gz + gw / 2 - 0.15], [x + sd * 0.4, 1.0, gz - gw / 2 + 0.15]], L('#4a4c52'), { seed: 'gt' + b.id, flat: true, alpha: 0.75 });
            for (let k = 1; k < 8; k++) T.L3([x + sd * 0.39, 0.05, gz - gw / 2 + 0.15 + k * 0.1], [x + sd * 0.39, 1.0, gz - gw / 2 + 0.15 + k * 0.1], L('#6a6d72'), 0.015, { seed: 'gb' + b.id + k, max: 1.6 });
            const pz = gz + gw / 2 + 0.16;
            T.F([[x - sd * 0.01, hgt - 0.2, pz - 0.1], [x - sd * 0.01, hgt - 0.2, pz + 0.1], [x - sd * 0.01, hgt, pz + 0.1], [x - sd * 0.01, hgt, pz - 0.1]], L('#e8e2cc', 1.1), 1);
            const mz = gz - gw / 2 - 0.25;
            block(T, sd > 0 ? x - 0.18 : x, sd > 0 ? x : x + 0.18, 0.75, 1.05, mz - 0.15, mz + 0.15, L(['#c9443a', '#3f6f9a', '#8a8f86'][b.id % 3]), { seed: 'mb' + b.id });
        }
        // the yard's shrubs over the wall and pots along its foot
        if (b.tree) bush(T, [x + sd * 1.4, hgt + 0.6, lerp(z0, z1, 0.3 + P.h1(b.id, 17) * 0.4)], 1.4 + P.h1(b.id, 19), 'tr' + b.id);
        if (s > 9) for (let k = 0; k < 3; k++) {
            if (P.h1(b.id, 30 + k) < 0.5) continue;
            const pz = lerp(z0 + 0.4, z1 - 0.4, P.h1(b.id, 40 + k)), px = x - sd * 0.22;
            block(T, px - 0.14, px + 0.14, 0, 0.26, pz - 0.14, pz + 0.14, L('#a7684e'), { seed: 'pot' + b.id + k });
            bush(T, [px, 0.45, pz], 0.32, 'pp' + b.id + k);
        }
    }
    // a shrub or a tree's crown: dabs of leaf from dark to lit, an edge that breaks up
    // a shrub or a garden tree's crown: a dark mass with a scalloped edge, lit clumps on its
    // upper half (each with a lighter top), leaf flecks catching the light along its top edge
    function bush(T, p, R, seed) {
        const { c, g } = T, m = c.P({ x: p[0], y: p[1], z: p[2] });
        if (m.depth < 1) return;
        const r = P.rng(seed), Rs = R * m.s;
        if (Rs < 1.5) return;
        const base = T.L('#5f7f62', [0, 0.5, -0.5], p), dark = T.L('#3f5a4a', [0, 0, 1], p), light = T.L('#8aa577', [0, 1, 0], p);
        const blob = (cx, cy, rad, ph, col, id) => {
            if (rad < 7) { P.dab(g, cx, cy, rad * 2, rad * 1.64, 0, col, { seed: seed + id }); return; }
            const N = Math.round(clamp(rad * 0.7, 12, 44)), pts = [];
            for (let i = 0; i < N; i++) {
                const th = (i / N) * 6.283, rr = rad * (0.8 + 0.1 * Math.sin(4 * th + ph) + 0.1 * Math.abs(Math.sin(7 * th + ph * 2)));
                pts.push([cx + Math.cos(th) * rr, cy + Math.sin(th) * rr * 0.82]);
            }
            P.area(g, pts, col, { seed: seed + id, wob: 0.8, step: 8, drift: 0.04, streak: 0.5 });
        };
        blob(m.x, m.y, Rs, r() * 6, dark, 'm');
        const nC = Rs < 12 ? 2 : Rs < 40 ? 3 : 5;
        for (let k = 0; k < nC; k++) {
            const cx = m.x + (r() - 0.5) * Rs * 1.0, cy = m.y - Rs * (0.05 + r() * 0.3), rad = Rs * (0.36 + r() * 0.18);
            blob(cx, cy, rad, r() * 6, base, 'c' + k);
            blob(cx - rad * 0.12, cy - rad * 0.28, rad * 0.6, r() * 6, light, 'l' + k);
        }
        if (Rs > 14) for (let k = 0; k < Math.min(26, Rs * 0.3); k++) {
            const th = Math.PI * (1.08 + r() * 0.84), x = m.x + Math.cos(th) * Rs * (0.78 + r() * 0.12), y = m.y + Math.sin(th) * Rs * 0.66, sz = Rs * (0.05 + r() * 0.05);
            P.dab(g, x, y, sz * 1.4, sz, r() * 3, r() < 0.6 ? light : base, { seed: seed + 'f' + k, alpha: 0.9 });
        }
    }
    function park(T, b) {
        const { c } = T, sd = Math.sign(b.x0 + b.x1), xr = sd * (ROAD.lot + 0.2), n = [-sd, 0, 0];
        T.Q([[b.x0, 0.01, b.z0], [b.x1, 0.01, b.z0], [b.x1, 0.01, b.z1], [b.x0, 0.01, b.z1]], T.L(GRAVEL, [0, 1, 0], [b.x0, 0, b.z0]), { seed: 'park', drift: 0.07, streak: 0.8 });
        for (let z = b.z1 - 2.5; z > b.z0 + 1; z -= 2.5) T.L3([xr + sd * 2.6, 0.02, z], [sd > 0 ? b.x1 - 1 : b.x0 + 1, 0.02, z], T.L('#c9c6b8', [0, 1, 0], [xr, 0, z]), 0.08, { seed: 'pk' + z, max: 3, alpha: 0.7 });
        // two cars asleep, a chain on posts along the road, the sign on its post
        for (const [z, col] of [[-101.5, '#9fb0bf'], [-109, '#c8bfae']]) car(T, [xr + sd * 6.3, z], col, 'pc' + z);
        for (let z = b.z1; z > b.z0; z -= 2.2) T.L3([xr, 0, z], [xr, 0.7, z], T.L('#c9c8bf', n, [xr, 0, z]), 0.06, { seed: 'cp' + z, max: 4 });
        T.sag([xr, 0.65, b.z1], [xr, 0.65, b.z0], 0.25, '#3a3d42', 0.02, { seed: 'chain', n: 14, max: 2 });
        const pz = b.z1 - 1.2, L = (col, k) => T.L(col, n, [xr, 2, pz], k);
        T.L3([xr + sd * 0.3, 0, pz], [xr + sd * 0.3, 2.9, pz], L('#8a8e8c'), 0.07, { seed: 'pps', max: 5 });
        T.Q([[xr + sd * 0.25, 2.15, pz - 0.45], [xr + sd * 0.25, 2.15, pz + 0.45], [xr + sd * 0.25, 3.05, pz + 0.45], [xr + sd * 0.25, 3.05, pz - 0.45]], L('#2f5f9c', 1.2), { seed: 'ppb', flat: true, wob: 0.2 });
        T.text3('P', [xr + sd * 0.24, 2.95, pz + sd * 0.25], [0, 0, -sd * 0.5], [0, -0.7, 0], L('#f2f2ea', 1.3), { seed: 'P', gap: 0 });
        T.halo([xr + sd * 0.1, 2.6, pz], 0.6, '#cfe0ff', T.mode ? 0.18 : 0.08, { seed: 401 });
    }
    // a small car parked, nose to the road: a body, its glass, wheels' shadows
    function car(T, p, col, seed) {
        const [x, z] = p, ctr = [x, 0.7, z];
        if (!T.on(ctr, 200)) return;
        block(T, x - 1.9, x + 1.9, 0.25, 0.85, z - 0.8, z + 0.8, T.L(col, [0, 0.6, 0.4], ctr), { seed: seed + 'b' });
        block(T, x - 0.9, x + 1.0, 0.85, 1.35, z - 0.72, z + 0.72, { top: T.L(col, [0, 1, 0], ctr), x: T.L('#33415a', [1, 0, 0], ctr, 1.2), z: T.L('#33415a', [0, 0, 1], ctr, 1.2) }, { seed: seed + 'g' });
    }

    // ------------------------------------------------------------------ the platform's end
    // The station is road.js's (its house on the road at z −88…−97.5, painted into our views by
    // its painters). Beside the crossing only the end of its platform, along the far track: the
    // platform's face to the track under its coping, the ramp down to the ground by the road with
    // its grooves, a handrail and the fence along its back, the fence across its foot with a gate,
    // a lamp on its post, the name board (white, カモメ in black, its line's band, the stations
    // either side under it).
    const NEIGH = ['ナギサ', 'ミナト'];
    function platformEnd(T) {
        const { c, g } = T, [pz0, pz1] = ST.plat, [px0, px1] = ST.px, ph = ST.ph, xt = ST.top, s = T.S([xt, 1, pz0]);
        const yAt = (x) => (x >= xt ? ph : lerp(0.04, ph, clamp((x - px0) / (xt - px0))));
        const up = [0, 1, 0], fr = [0, 0, -1], bk = [0, 0, 1];
        const L = (col, n, p, k) => T.L(col, n, p, k);
        const far = Math.min(px1, 70);
        // the deck: worn concrete, its joints, the white edge line, the yellow tactile strip
        const deck = (xa, xb, seed) => T.G([[xa, yAt(xa), pz0], [xb, yAt(xb), pz0], [xb, yAt(xb), pz1], [xa, yAt(xa), pz1]], [xa, yAt(xa), pz1], [xa, yAt(xa), pz0], [L('#b3ada2', up, [xa + 3, ph, pz1], 1.02), L('#a29d93', up, [xa + 3, ph, pz0], 0.96)], { seed, drift: 0.05, streak: 0.9, dir: 0, wob: 0.3 });
        if (c.eye[1] > 0.2) {
            deck(xt, px1, 'pdeck');
            deck(px0, xt, 'pramp');
            if (s > 6) for (let x = xt + 1.5; x < far; x += 1.5) T.L3([x, ph + 0.004, pz0 + 0.05], [x, ph + 0.004, pz1 - 0.05], L('#7c776f', up, [x, ph, -115]), 0.012, { seed: 'pdj' + x.toFixed(1), alpha: 0.55, max: 1.4 });
            // the ramp's grooves across it, close-set, against slipping in the rain
            if (s > 8) for (let x = px0 + 0.15; x < xt; x += 0.16) T.L3([x, yAt(x) + 0.005, pz0 + 0.05], [x, yAt(x) + 0.005, pz1 - 0.05], L('#8a857c', up, [x, 0.5, -115]), 0.012, { seed: 'rg' + x.toFixed(2), alpha: 0.6, max: 1.4, dry: 0.3 });
            T.L3([xt, ph + 0.006, pz0 + 0.12], [far, ph + 0.006, pz0 + 0.12], L('#ece7da', up, [xt + 4, ph, pz0], 1.15), 0.09, { n: 16, seed: 'pwl', max: 6, dry: 0.2 });
            const tz0 = pz0 + 0.75, tz1 = pz0 + 1.05;
            T.Q([[xt - 0.6, yAt(xt - 0.6) + 0.007, tz0], [far, ph + 0.007, tz0], [far, ph + 0.007, tz1], [xt - 0.6, yAt(xt - 0.6) + 0.007, tz1]], L('#d9b33a', up, [xt + 4, ph, tz0], 1.05), { seed: 'tact', drift: 0.05, wob: 0.2, streak: 0.5, dir: 0 });
            if (s > 16) for (let x = xt - 0.5; x < Math.min(far, xt + 30); x += 0.3) T.L3([x, ph + 0.008, tz0 + 0.03], [x, ph + 0.008, tz1 - 0.03], L('#b08a2a', up, [x, ph, tz0]), 0.01, { seed: 'tb' + x.toFixed(1), alpha: 0.5, max: 1.2 });
            // the stains where the rain stands, a cigarette end, gum
            const rr = P.rng('pstain');
            for (let k = 0; k < 30; k++) { const x = lerp(px0 + 0.5, Math.min(far, 40), rr()), z = lerp(pz0 + 0.2, pz1 - 0.2, rr()); T.dab3([x, yAt(x) + 0.006, z], 0.3 + rr() * 0.6, 0.12 + rr() * 0.2, L(rr() < 0.6 ? '#8f897f' : '#c9c3b6', up, [x, 1, z]), { seed: 'ps' + k, alpha: 0.25 }); }
        }
        // the face to the track: the wall under the coping, its panels, the dark recess under the
        // lip where the trains' shadow lives, rust run down from the drain pipes
        if (c.eye[2] < pz0) {
            const top = (x) => yAt(x) - 0.08, steps = [px0, px0 + 2.2, px0 + 4.5, xt, far];
            const pts = [[px0, 0, pz0], [far, 0, pz0], ...steps.slice().reverse().map((x) => [x, top(x), pz0])];
            T.G(pts, [px0, ph, pz0], [px0, 0, pz0], [L('#9e998f', fr, [xt, 0.8, pz0], 1.0), L('#7f7a72', fr, [xt, 0.3, pz0], 0.9)], { seed: 'pface', drift: 0.05, streak: 0.7, dir: Math.PI / 2, wob: 0.3 });
            // the recess under the coping: a dark band, the deepest paint of the set
            T.Q([[xt - 0.8, top(xt - 0.8) - 0.02, pz0 + 0.002], [far, ph - 0.1, pz0 + 0.002], [far, ph - 0.32, pz0 + 0.002], [xt - 0.8, top(xt - 0.8) - 0.24, pz0 + 0.002]], L('#3c3a44', fr, [xt, 0.8, pz0], 0.8), { seed: 'precess', drift: 0.04, wob: 0.3, alpha: 0.85 });
            // the coping's lip catching the light, its edge stones
            T.L3([px0, top(px0) + 0.05, pz0 - 0.03], [xt, ph - 0.03, pz0 - 0.03], L('#d3cec2', up, [xt, ph, pz0], 1.1), 0.06, { seed: 'lipR', max: 5 });
            T.L3([xt, ph - 0.03, pz0 - 0.03], [far, ph - 0.03, pz0 - 0.03], L('#d3cec2', up, [xt, ph, pz0], 1.1), 0.06, { n: 10, seed: 'lip', max: 5 });
            if (s > 10) for (let x = xt; x < Math.min(far, xt + 40); x += 0.9) T.L3([x, ph - 0.06, pz0 - 0.032], [x, ph - 0.0, pz0 - 0.032], L('#8d887e', fr, [x, ph, pz0]), 0.012, { seed: 'cj' + x.toFixed(1), alpha: 0.7, max: 1.4 });
            if (s > 8) for (let x = px0 + 3; x < Math.min(far, 50); x += 3) T.L3([x, 0.05, pz0 - 0.002], [x, top(x) - 0.3, pz0 - 0.002], L('#66625b', fr, [x, 0.5, pz0]), 0.014, { seed: 'pj' + x, alpha: 0.6, max: 1.6 });
            if (s > 12) for (let k = 0; k < 8; k++) { const x = px0 + 4 + k * 4.4 + P.h1(k, 4); T.L3([x, top(x) - 0.3, pz0 - 0.004], [x + 0.03, 0.15 + P.h1(k, 5) * 0.3, pz0 - 0.004], L('#7a5a48', fr, [x, 0.5, pz0]), 0.05, { seed: 'pr' + k, alpha: 0.35, max: 5, dry: 0.6 }); }
        }
        // the end: across the foot of the ramp, the fence with its gate; along the ramp's back
        // a handrail; along the platform's back the fence of posts and rails
        const LF = (x, z, k) => L('#c2c6bf', [-1, 0, 0], [x, 1, z], k), LB = (x, k) => L('#a9aea6', bk, [x, 1, pz1], k);
        for (const z of [pz0 + 0.1, pz0 + 0.95]) T.L3([px0 + 0.02, 0, z], [px0 + 0.02, 1.15, z], LF(px0, z, 1.15), 0.05, { seed: 'efp' + z, max: 4 });
        for (const y of [1.1, 0.6, 0.15]) T.L3([px0 + 0.02, y, pz0 + 0.1], [px0 + 0.02, y, pz0 + 0.95], LF(px0, -116, 1.1), 0.032, { seed: 'efr' + y, max: 3 });
        // the gate, swung half open on its hinge post (the back half of the end)
        const gz0 = pz0 + 1.05, gz1 = pz1 - 0.12, gw = gz1 - gz0, ga = 0.55;
        T.L3([px0 + 0.02, 0, gz1], [px0 + 0.02, 1.2, gz1], LF(px0, gz1, 1.2), 0.055, { seed: 'ghp', max: 4.5 });
        const gq = (u, y) => [px0 + 0.02 + Math.sin(ga) * gw * u, y, gz1 - Math.cos(ga) * gw * u];
        for (const y of [1.0, 0.12]) T.L3(gq(0, y), gq(1, y), LF(px0, gz1, 1.1), 0.03, { seed: 'gr' + y, max: 2.6 });
        for (let u = 0.12; u < 1.01; u += 0.125) T.L3(gq(u, 0.12), gq(u, 1.0), LF(px0, gz1, 1.0), 0.016, { seed: 'gb' + u.toFixed(2), max: 1.8 });
        T.L3(gq(1, 0.08), gq(1, 1.04), LF(px0, gz1, 1.1), 0.03, { seed: 'ge', max: 2.6 });
        // the handrail up the ramp's back and the fence along the platform's back
        const hz = pz1 - 0.08;
        T.L3([px0 + 0.1, 0.9, hz], [xt, ph + 0.9, hz], LB(px0, 1.25), 0.045, { seed: 'hr', max: 3.6 });
        T.L3([px0 + 0.1, 0.55, hz], [xt, ph + 0.55, hz], LB(px0, 1.1), 0.03, { seed: 'hr2', max: 2.6 });
        for (let x = px0 + 0.1; x <= xt + 0.01; x += (xt - px0 - 0.1) / 4) T.L3([x, yAt(x), hz], [x, yAt(x) + 0.92, hz], LB(x, 1.15), 0.04, { seed: 'hp' + x.toFixed(1), max: 3 });
        for (let x = xt; x < far; x += 2) if (c.dist([x, 1, pz1]) < 110) {
            T.L3([x, ph, pz1], [x, ph + 1.5, pz1], LB(x, 1.0), 0.06, { seed: 'pf' + x, max: 4 });
            if (s > 14) T.dab3([x, ph + 1.52, pz1], 0.07, 0.04, LB(x, 1.2), { seed: 'pfc' + x });
        }
        for (const [y, w] of [[ph + 1.45, 0.04], [ph + 0.9, 0.03], [ph + 0.3, 0.03]]) T.L3([xt, y, pz1], [far, y, pz1], LB(xt + 6, 1.05), w, { n: 12, seed: 'pfr' + y, max: 3 });
        // the mesh between the posts (a fine grey wash over what is behind it), a sign tied to it
        T.Q([[xt, ph + 0.3, pz1 + 0.002], [far, ph + 0.3, pz1 + 0.002], [far, ph + 1.45, pz1 + 0.002], [xt, ph + 1.45, pz1 + 0.002]], L('#8f948e', bk, [xt + 6, 1.8, pz1]), { seed: 'mesh', alpha: 0.22, flat: true, wob: 0 });
        // the lamp: a post at the ramp's head with a fluorescent fitting on its arm over the deck
        const lx = xt + 0.4, lz = pz1 - 0.25, ly = ph + 3.3;
        T.L3([lx, ph, lz], [lx, ly + 0.1, lz], L('#7d838a', [-1, 0, 0], [lx, 2, lz], 1.05), 0.07, { seed: 'lpp', max: 6 });
        T.L3([lx, ly + 0.05, lz], [lx, ly + 0.05, lz - 0.9], L('#6d737a', up, [lx, ly, lz], 1.05), 0.045, { seed: 'lpa', max: 4 });
        block(T, lx - 0.42, lx + 0.42, ly - 0.1, ly + 0.02, lz - 1.0, lz - 0.8, { top: L('#d6d8d0', up, [lx, ly, lz], 1.1), x: L('#b9bdb6', [-1, 0, 0], [lx, ly, lz]), z: L('#c4c7c0', fr, [lx, ly, lz]) }, { seed: 'lph', flat: true });
        T.L3([lx - 0.38, ly - 0.11, lz - 0.9], [lx + 0.38, ly - 0.11, lz - 0.9], T.mode ? TUBE : L('#e4e6dc', [0, -1, 0], [lx, ly, lz], 1.2), 0.05, { seed: 'lpt', max: 5 });
        T.halo([lx, ly - 0.15, lz - 0.9], 1.4, LAMPC, T.mode ? 0.3 : 0.1, { sy: 0.75, seed: 79 });
        T.halo([lx, ly - 0.12, lz - 0.9], 0.55, TUBE, T.mode ? 0.55 : 0.2, { star: T.mode ? 1 : 0, seed: 81 });
        // the name board on its two posts, facing the track
        const nx = xt + 4.2, nz = pz0 + 1.6, by0 = ph + 1.35, by1 = ph + 2.35, bw = 1.25;
        for (const dx of [-bw + 0.15, bw - 0.15]) T.L3([nx + dx, ph, nz], [nx + dx, by1 + 0.05, nz], L('#5f6670', fr, [nx, 2, nz]), 0.06, { seed: 'nbp' + dx, max: 5 });
        // (both faces are lettered, each read from its own side: on the face looking towards +z
        // the reader's right is −x, so its lettering runs the other way)
        for (const sg of [1, -1]) {
            const n = [0, 0, -sg], zf = nz - sg * 0.04;
            if (!T.sees([nx, 2, zf], n)) continue;
            const q = (dx, y) => [nx + sg * dx, y, zf], Ln = (col, k) => L(col, n, [nx, 2, nz], k), dz = -sg * 0.006, at = (dx, y) => [nx + sg * dx, y, zf + dz];
            // its frame, its white face (a little dirt along its foot), the band of the line
            T.Q([q(-bw - 0.04, by0 - 0.04), q(bw + 0.04, by0 - 0.04), q(bw + 0.04, by1 + 0.04), q(-bw - 0.04, by1 + 0.04)], Ln('#6b7178'), { seed: 'nbf' + sg, flat: true, wob: 0.15 });
            T.G([q(-bw, by0), q(bw, by0), q(bw, by1), q(-bw, by1)], q(0, by1), q(0, by0), [Ln('#f4f2ea', 1.25), Ln('#e6e3d8', 1.2)], { seed: 'nb' + sg, drift: 0.03, wob: 0.2, flat: s < 14 });
            T.Q([at(-bw, by0 + 0.3), at(bw, by0 + 0.3), at(bw, by0 + 0.4), at(-bw, by0 + 0.4)], Ln('#2f7f8f', 1.2), { seed: 'nbband' + sg, flat: true, wob: 0.15 });
            // the name in black, large; its reading under it; the neighbours under the band, the
            // one each way pointed to
            const ux = [sg, 0, 0];
            T.text3(ST.name, at(-0.78, by1 - 0.1), ux.map((v) => v * 0.44), [0, -0.44, 0], '#24252c', { seed: 'stname' + sg, gap: 0.14, wk: 0.15 });
            T.text3('KAMOME', at(-0.36, by0 + 0.53), ux.map((v) => v * 0.1), [0, -0.1, 0], '#3a3b42', { seed: 'stroma' + sg, gap: 0.15 });
            const [nl, nr] = sg > 0 ? NEIGH : [NEIGH[1], NEIGH[0]];
            T.text3('← ' + nl, at(-bw + 0.08, by0 + 0.24), ux.map((v) => v * 0.1), [0, -0.13, 0], '#2a2b32', { seed: 'stn0' + sg, gap: 0.06 });
            T.text3(nr + ' →', at(bw - 0.6, by0 + 0.24), ux.map((v) => v * 0.1), [0, -0.13, 0], '#2a2b32', { seed: 'stn1' + sg, gap: 0.06 });
            if (s > 20) T.L3(at(-bw + 0.05, by0 + 0.03), at(bw - 0.05, by0 + 0.03), Ln('#9a958a'), 0.03, { seed: 'nbd' + sg, alpha: 0.5, max: 3, dry: 0.5 });
        }
        T.halo([nx, by1 + 0.3, nz - 0.3], 0.9, LAMPC, T.mode ? 0.16 : 0.06, { sy: 0.7, seed: 77 });
    }

    // ------------------------------------------------------------------ the store from the street
    // The front is sets/konbini.js's window wall seen from outside: its panes and mullions, the
    // door at its near end, the band and the lit fascia over them; the inside is Konbini's own
    // painting through a camera in the store's frame. Outside: the pavement with the light of
    // each pane on it, the bins, the ashtray, the phone, the capsule machines, bicycles.
    const KP = () => Konbini.PLAN;
    const toK = (p) => [KX(p[2]), p[1], KZ(p[0])];
    const fromKz = (kz) => kz - 5;
    function kcam(c) {
        if (!c.k) {
            const f = c.fwd, E = c.eye, t = [E[0] + f[0], E[1], E[2] + f[2]];
            c.k = P.camera({ eye: toK(E), target: toK(t), f: c.F, cx: c.cx, cy: c.cy });
        }
        return c.k;
    }
    // the panes, the door's opening, in the road's frame
    function storeGlass() {
        const { WIN, DOOR } = KP(), M = WIN.mull, zs = XBAR.front, panes = [];
        for (let i = 0; i < M.length - 1; i++) panes.push([[fromKz(M[i]) + 0.03, WIN.y0, zs], [fromKz(M[i + 1]) - 0.03, WIN.y0, zs], [fromKz(M[i + 1]) - 0.03, WIN.y1, zs], [fromKz(M[i]) + 0.03, WIN.y1, zs]]);
        const door = [[fromKz(DOOR.z0), 0.02, zs], [fromKz(DOOR.z1), 0.02, zs], [fromKz(DOOR.z1), DOOR.y1, zs], [fromKz(DOOR.z0), DOOR.y1, zs]];
        return { panes, door };
    }
    // which: 'all', 'shell' (all but the props on the pavement) or 'props'
    function storeFront(T, which = 'all') {
        const { c, g, mode } = T, { WIN, DOOR, ENDWALL, POSTERS } = KP(), zs = XBAR.front, n = [0, 0, 1];
        const ctr = [-4, 1.5, zs], s = T.S(ctr), L = (col, k, p = ctr) => T.L(col, n, p, k);
        // (culled by the front's extent, not its middle: a camera beside the glass, as the run's
        // rig passing it, has the middle behind it while the near end is in the frame)
        const ends = [[STORE.x0, 0, zs], [STORE.x1, 0, zs], [STORE.x1, STORE.h, zs], [STORE.x0, STORE.h, zs], [STORE.x0, 0, zs + 1.5], [STORE.x1, 0, zs + 1.5]];
        if (!ends.some((p) => T.on(p, 900)) && !T.on(ctr, 900)) return;
        const { panes, door } = storeGlass(), X0 = STORE.x0, X1 = STORE.x1, Hs = STORE.h;
        const wq = (xa, xb, ya, yb, dz = 0) => [[xa, ya, zs + dz], [xb, ya, zs + dz], [xb, yb, zs + dz], [xa, yb, zs + dz]];
        const dx0 = fromKz(DOOR.z0), dx1 = fromKz(DOOR.z1);
        if (which !== 'props') storeShell(T, { c, g, mode, WIN, DOOR, ENDWALL, POSTERS, zs, n, ctr, s, L, panes, door, X0, X1, Hs, wq, dx0, dx1 });
        if (which !== 'shell') storeProps(T, { c, g, WIN, zs, n, L, wq, X0, dx1 });
    }
    // What the street sees of the store's inside over Konbini.interior() (in Konbini's frame,
    // x into the store from the glass, z along it): the rack's back panel in its own shade (it
    // faces the glass, the tubes behind it) with notices taped on it; the monthlies standing in
    // the rack's top tier, their back covers to the street (ads: a can, a car, a cigarette, a
    // game); the ceiling's hanging boards over the aisles; the campaign posters on the back wall.
    // Painted in the store's own light, not the street's (bright paints, kept by the grade).
    function storeInside(T, s) {
        const { g } = T, kp = (kx, y, kz) => [kz - 5, y, XBAR.front - kx], r = P.rng('crossing/inside');
        const quad = (kx0, kx1, y0, y1, kz0, kz1) => [kp(kx0, y0, kz0), kp(kx0, y0, kz1), kp(kx1, y1, kz1), kp(kx1, y1, kz0)];
        const wall = (kx, y0, y1, kz0, kz1) => [kp(kx, y0, kz0), kp(kx, y0, kz1), kp(kx, y1, kz1), kp(kx, y1, kz0)];
        const R = Konbini.PLAN.RACK;
        // the panel: shade gathering towards the floor, a scuffed kick plate
        {
            const q = boxed(T.c.poly(wall(0.026, 0.1, R.top - 0.02, R.z0, R.z1)));
            if (q.length > 2) P.veil(g, q, T.c.pt(kp(0.026, 0.1, 1.6)), T.c.pt(kp(0.026, R.top, 1.6)), '#4f584c', 0.55, 0.08);
        }
        // the notices taped on it, read from the street
        const notes = [[0.25, 0.62, 0.52, 0.94, '#f3dc6a', 'ホンジツ', '#b8402c'], [1.45, 1.78, 0.6, 0.92, '#f4f1e6', 'タチヨミ', '#2f4f8a'], [2.7, 3.12, 0.48, 0.96, '#efb7c2', 'タカラクジ', '#b8402c'], [3.75, 4.05, 0.62, 0.9, '#cfe3f0', 'コピー', '#2f4f8a']];
        for (const [z0, z1, y0, y1, paper, word, ink] of notes) {
            T.Q(wall(0.022, y0, y1, z0, z1), pc(paper), { seed: 'ksn' + z0, drift: 0.04, wob: 0.5, streak: 0.4 });
            const n = [...word].length, cw = Math.min(((z1 - z0) * 0.82) / (n * 1.08), (y1 - y0) * 0.34);
            T.text3(word, kp(0.02, y1 - (y1 - y0) * 0.16, z1 - (z1 - z0) * 0.09), [-cw, 0, 0], [0, -cw * 1.15, 0], pc(ink), { seed: 'ksw' + z0, gap: 0.08 });
            T.F(wall(0.02, y0 + 0.05, y0 + 0.05 + cw * 0.5, z0 + 0.04, z1 - 0.04), pc(ink), 0.5);
            if (s > 30) for (const [yy, zz] of [[y1, z0 + 0.03], [y1, z1 - 0.05]]) T.F(wall(0.019, yy - 0.03, yy + 0.015, zz, zz + 0.05), pc('#e9e4cf'), 0.75);
        }
        // the monthlies in the top tier, leaning into the store, back covers to the street
        const ADS = [['#2f5fa8', '#f2f2ec'], ['#d8463e', '#f6e9c8'], ['#f0ece0', '#3a6a52'], ['#1e2a44', '#e8c24a'], ['#e9c34a', '#c8402e'], ['#8fc6d8', '#f8f6ee'], ['#f2c8d0', '#c23a5a'], ['#3c3c44', '#e8e6dc'], ['#f6f3e8', '#d8463e'], ['#5fa86a', '#f4f2e6']];
        for (let z = R.z0 + 0.06; z < R.z1 - 0.22;) {
            const w = 0.19 + r() * 0.05, h = 0.17 + r() * 0.12, lean = 0.06 + r() * 0.04, [bg, fg] = ADS[Math.floor(r() * ADS.length)];
            const q = quad(0.1, 0.1 + lean, R.top - 0.02, R.top + h, z, z + w);
            T.Q(q, pc(bg), { seed: 'kmg' + z.toFixed(2), flat: s < 20, wob: 0.2, drift: 0.03 });
            // the ad on it: a band, a block, a can's shape, the price box
            const kind = Math.floor(r() * 3), u = (a, b, ya, yb) => quad(0.1 + lean * ya / h, 0.1 + lean * yb / h, R.top + ya, R.top + yb, z + w * a, z + w * b);
            if (h > 0.2 || kind === 0) T.F(u(0.1, 0.9, h * 0.55, h * 0.8), pc(fg), 0.92);
            else if (kind === 1) T.F(u(0.3, 0.7, h * 0.15, h * 0.85), pc(fg), 0.9);
            else T.F(u(0.08, 0.6, h * 0.1, h * 0.5), pc(fg), 0.9);
            T.F(u(0.66, 0.92, h * 0.04, h * 0.2), pc('#f8f6ee'), 0.85);
            T.L3(kp(0.1 + lean, R.top + h, z), kp(0.1 + lean, R.top + h, z + w), pc('#f6f4ea'), 0.008, { seed: 'kmt' + z.toFixed(2), max: 2, alpha: 0.8 });
            T.L3(kp(0.1, R.top - 0.02, z + w), kp(0.1 + lean, R.top + h, z + w), pc('#3a3a40'), 0.006, { seed: 'kms' + z.toFixed(2), max: 1.6, alpha: 0.5 });
            z += w + 0.01 + r() * 0.02;
        }
        // the boards hung from the ceiling over the aisles, facing the glass
        for (const [kx, z0, z1, bg, word, ink] of [[1.0, 0.2, 1.0, '#d8463e', 'ザッシ', '#fbf6ea'], [1.0, 2.6, 3.5, '#f6f3e8', 'オデン', '#c8402e'], [3.3, 0.9, 1.7, '#e8c24a', 'オカシ', '#3a2a24'], [3.3, 3.2, 4.0, '#3a7a5a', 'ノミモノ', '#f6f3e8']]) {
            const y0 = 1.98, y1 = 2.26;
            T.Q(wall(kx, y0, y1, z0, z1), pc(bg), { seed: 'khb' + kx + z0, flat: s < 20, wob: 0.3 });
            T.F(wall(kx - 0.002, y1 - 0.025, y1, z0, z1), pc('#f8f6ee'), 0.8);
            for (const zz of [z0 + 0.08, z1 - 0.08]) T.L3(kp(kx, y1, zz), kp(kx, 2.6, zz), pc('#8a8e86'), 0.006, { seed: 'khw' + zz, max: 1.4, alpha: 0.8 });
            const n = [...word].length, cw = Math.min(((z1 - z0) * 0.8) / (n * 1.08), (y1 - y0) * 0.62);
            T.text3(word, kp(kx - 0.004, (y0 + y1) / 2 + cw * 0.55, (z0 + z1) / 2 + (n * cw * 1.08) / 2), [-cw, 0, 0], [0, -cw * 1.1, 0], pc(ink), { seed: 'kht' + word, gap: 0.08 });
        }
        // the campaign posters on the back wall
        for (const [z0, z1, bg, fg, word] of [[2.15, 2.75, '#f2e6c8', '#c8402e', 'ニクマン'], [3.35, 3.85, '#2f5fa8', '#f6f3e8', 'セール']]) {
            T.Q(wall(6.07, 1.38, 1.96, z0, z1), pc(bg), { seed: 'kbp' + z0, flat: s < 20, wob: 0.3 });
            const n = [...word].length, cw = Math.min(((z1 - z0) * 0.8) / (n * 1.08), 0.16);
            T.text3(word, kp(6.06, 1.86, z1 - (z1 - z0) * 0.1), [-cw, 0, 0], [0, -cw * 1.1, 0], pc(fg), { seed: 'kbw' + z0, gap: 0.08 });
            T.F(wall(6.06, 1.44, 1.6, z0 + 0.08, z1 - 0.08), pc(fg), 0.6);
        }
    }
    function storeShell(T, { c, g, mode, WIN, DOOR, ENDWALL, POSTERS, zs, n, ctr, s, L, panes, door, X0, X1, Hs, wq, dx0, dx1 }) {
        // the inside, through the glass
        const clipTo = (polys) => {
            g.beginPath();
            for (const p3 of polys) { const q = boxed(c.poly(p3)); if (q.length < 3) continue; g.moveTo(q[0][0], q[0][1]); for (let i = 1; i < q.length; i++) g.lineTo(q[i][0], q[i][1]); g.closePath(); }
        };
        g.save();
        clipTo([...panes, door]);
        g.clip();
        if (s > 6) { Konbini.interior(g, kcam(c)); storeInside(T, s); }
        else { P.path(g, [[0, 0], [W, 0], [W, H], [0, H]]); g.fillStyle = css(STOREC, 0.95); g.fill(); }
        // the glass: the street's dark in its top third, a sheen across it
        const top = c.pt([-4, WIN.y1, zs]), bot = c.pt([-4, lerp(WIN.y1, WIN.y0, 0.45), zs]);
        // (in the morning the inside is the darker side of the glass: its light taken down, the
        // street and the sky behind the eye laid over it, pale and warm, thickest at the top)
        if (DAWN) { P.path(g, [[0, 0], [W, 0], [W, H], [0, H]]); g.fillStyle = 'rgba(62, 70, 84, 0.3)'; g.fill(); }
        P.veil(g, [[-50, top[1] - 50], [W + 50, top[1] - 50], [W + 50, bot[1]], [-50, bot[1]]], top, bot, mode ? '#1a2638' : DAWN ? '#e9dccb' : '#6d7a90', mode ? 0.26 : DAWN ? 0.5 : 0.4, DAWN ? 0.12 : 0.02);
        for (const [x0, w] of [[-6.6, 0.35], [-4.1, 0.2], [-1.9, 0.4], [-0.4, 0.15]]) T.F([[x0, 0.3, zs], [x0 + w, 0.3, zs], [x0 + w + 0.6, 2.2, zs], [x0 + 0.6, 2.2, zs]], '#eef3ea', DAWN ? 0.16 : 0.07);
        g.restore();
        // the posters taped inside, read from the street
        const words = [['セール', '#b8402c', '100円'], ['アルバイト', '#2f4f8a', null], ['新発売', '#b8402c', '198円']];
        POSTERS.forEach(([z0, z1, y0, y1], i) => {
            const xa = fromKz(z1), xb = fromKz(z0), zz = zs - 0.01;
            T.Q([[xa, y0, zz], [xb, y0, zz], [xb, y1, zz], [xa, y1, zz]], mix('#efeadb', STOREC, 0.3), { seed: 'po' + i, drift: 0.03, wob: 0.6, streak: 0.5 });
            const [w0, ink, ex] = words[i], nn = [...w0].length, cw = Math.min(((xb - xa) * 0.84) / (nn * 1.1), (y1 - y0) * 0.36);
            T.text3(w0, [xb - (xb - xa) * 0.08, y1 - (y1 - y0) * 0.14, zz - 0.001], [-cw, 0, 0], [0, -cw * 1.15, 0], ink, { seed: 'pw' + i, gap: 0.1 });
            if (ex) T.text3(ex, [xb - (xb - xa) * 0.2, y1 - (y1 - y0) * 0.14 - cw * 1.4, zz - 0.001], [-cw * 0.6, 0, 0], [0, -cw * 0.7, 0], '#5a5a66', { seed: 'pe' + i, gap: 0.08 });
            if (s > 40) for (const [yy, xx] of [[y1, xa], [y1, xb], [y0, xa], [y0, xb]]) { const m = c.P({ x: xx, y: yy, z: zz - 0.002 }); if (m.depth > 0.3) Konbini.tapeStrip(g, m.x, m.y, 0.062 * m.s, 0.02 * m.s, (xx === xa) === (yy === y1) ? 0.7 : -0.7, 'pt' + i + yy + xx); }
        });
        // the walls of the front round the glass: the corner pier, the pier at the far end
        const wallC = '#d7d6c6';
        T.Q(wq(X0, fromKz(ENDWALL + 0.7), 0, 2.3), L(wallC, 1.15), { seed: 'sp0', drift: 0.03, dir: Math.PI / 2 });
        T.Q(wq(fromKz(WIN.mull[WIN.mull.length - 1]), X1, 0, 2.3), L(wallC, 1.15), { seed: 'sp1', drift: 0.03, dir: Math.PI / 2 });
        T.Q(wq(X0, X1, 2.25, 2.78), L('#c2c6b0', 1.1), { seed: 'shead', drift: 0.03, dir: 0 });
        T.Q(wq(X0, X1, 3.62, Hs), L('#cfd0c0', 0.95), { seed: 'supper', drift: 0.03, dir: 0, streak: 0.8 });
        T.L3([X0, Hs, zs + 0.05], [X1, Hs, zs + 0.05], L('#e4e5d8', 1.05), 0.1, { seed: 'scope', n: 6, max: 5 });
        if (c.eye[0] < X0) T.Q([[X0, 0, zs], [X0, 0, STORE.z0], [X0, Hs, STORE.z0], [X0, Hs, zs]], T.L(wallC, [-1, 0, 0], [X0, 1.5, zs - 3]), { seed: 'sside', drift: 0.03, dir: Math.PI / 2 });
        // the fascia: a lightbox, jade over a mustard line, the name in jade on white, then 24 ジカン
        // at the corner; read from the street, so laid from high x towards low x (in the morning
        // its tubes are no match for the day: a panel in the light like any other)
        const fz = zs + 0.32, fy0 = 2.78, fy1 = 3.62, fx0 = X0 - 0.1, fx1 = X1 + 0.1;
        T.Q([[fx0, fy0, fz], [fx1, fy0, fz], [fx1, fy1, fz], [fx0, fy1, fz]], L('#f4f6ea', mode ? 1.9 : DAWN ? 0.98 : 1.35), { seed: 'fas', drift: 0.02, wob: 0.2, streak: 0.4 });
        if (c.eye[1] < fy0) T.Q([[fx0, fy0, zs], [fx1, fy0, zs], [fx1, fy0, fz], [fx0, fy0, fz]], L('#8f938a', 0.8), { seed: 'fsof', flat: true, wob: 0.2 });
        T.Q([[fx0, fy0 + 0.05, fz + 0.002], [fx1, fy0 + 0.05, fz + 0.002], [fx1, fy0 + 0.27, fz + 0.002], [fx0, fy0 + 0.27, fz + 0.002]], L('#6aa08c', mode ? 1.6 : DAWN ? 0.95 : 1.2), { seed: 'fjade', flat: true, wob: 0.2 });
        T.F([[fx0, fy0 + 0.29, fz + 0.002], [fx1, fy0 + 0.29, fz + 0.002], [fx1, fy0 + 0.33, fz + 0.002], [fx0, fy0 + 0.33, fz + 0.002]], L('#d2a640', mode ? 1.5 : DAWN ? 0.95 : 1.15), 1);
        T.Q([[fx0 + 1.0, fy0 + 0.38, fz + 0.003], [fx0 + 1.7, fy0 + 0.38, fz + 0.003], [fx0 + 1.7, fy1 - 0.06, fz + 0.003], [fx0 + 1.0, fy1 - 0.06, fz + 0.003]], L('#d2a640', mode ? 1.5 : DAWN ? 0.95 : 1.15), { seed: 'f24', flat: true, wob: 0.15 });
        T.text3('24', [fx0 + 1.63, fy1 - 0.1, fz + 0.004], [-0.27, 0, 0], [0, -0.34, 0], '#f8f4e6', { seed: 'f24t', gap: 0.05, wk: 0.16 });
        T.text3('ミドリ', [fx0 + 5.3, fy1 - 0.08, fz + 0.004], [-0.62, 0, 0], [0, -0.42, 0], L('#3f8a70', 1.2), { seed: 'fname', gap: 0.3, wk: 0.15 });
        T.text3('ジカン', [fx0 + 0.88, fy1 - 0.12, fz + 0.004], [-0.17, 0, 0], [0, -0.2, 0], L('#3f8a70', 1.1), { seed: 'fjikan', gap: 0.05 });
        T.text3('ストア', [fx0 + 2.85, fy1 - 0.16, fz + 0.004], [-0.26, 0, 0], [0, -0.26, 0], L('#3f8a70', 1.1), { seed: 'fstore', gap: 0.12 });
        for (const yy of [fy0, fy1]) T.L3([fx0, yy, fz + 0.005], [fx1, yy, fz + 0.005], L('#9da49a'), 0.04, { seed: 'fe' + yy, n: 6, max: 4 });
        if (c.eye[0] < fx0) T.Q([[fx0, fy0, zs], [fx0, fy0, fz], [fx0, fy1, fz], [fx0, fy1, zs]], L('#b9bfb2', 1.1), { seed: 'fendL', flat: true });
        T.halo([lerp(fx0, fx1, 0.3), (fy0 + fy1) / 2, fz + 0.2], 2.6, STOREC, mode ? 0.22 : 0.1, { sx: 1.8, sy: 0.5, seed: 31 });
        T.halo([lerp(fx0, fx1, 0.75), (fy0 + fy1) / 2, fz + 0.2], 2.6, STOREC, mode ? 0.22 : 0.1, { sx: 1.8, sy: 0.5, seed: 32 });
        // the aluminium: the rails, the mullions, the door's frame and its sensor
        const alu = L('#9aa29a', 1.05), aluD = L('#5d625e'), aluL = L('#d3dbd0', 1.2);
        for (const [y0, y1] of [[WIN.y0 - 0.06, WIN.y0], [WIN.y1, WIN.y1 + 0.05]]) {
            T.Q(wq(fromKz(WIN.mull[0]), fromKz(WIN.mull[WIN.mull.length - 1]), y0, y1, 0.01), alu, { seed: 'rail' + y0, flat: true, wob: 0.2 });
            T.L3([fromKz(WIN.mull[0]), y1, zs + 0.011], [fromKz(WIN.mull[WIN.mull.length - 1]), y1, zs + 0.011], aluL, 0.008, { seed: 'raill' + y0, n: 4, max: 3 });
        }
        for (const m of WIN.mull) {
            const x = fromKz(m);
            T.Q(wq(x - 0.035, x + 0.035, WIN.y0 - 0.06, WIN.y1 + 0.05, 0.012), alu, { seed: 'mul' + m, flat: s < 40, wob: 0.2, drift: 0.03, dir: Math.PI / 2 });
            T.L3([x - 0.03, WIN.y0, zs + 0.013], [x - 0.03, WIN.y1, zs + 0.013], aluL, 0.006, { seed: 'mull' + m, max: 2.6 });
            T.L3([x + 0.032, WIN.y0, zs + 0.013], [x + 0.032, WIN.y1, zs + 0.013], aluD, 0.006, { seed: 'muld' + m, max: 2.6 });
        }
        const fr = DOOR.frame;
        T.Q(wq(dx0 - fr, dx0, 0, DOOR.y1 + 0.05, 0.012), alu, { seed: 'dfl', flat: true, wob: 0.2 });
        T.Q(wq(dx1, dx1 + fr, 0, DOOR.y1 + 0.05, 0.012), alu, { seed: 'dfr', flat: true, wob: 0.2 });
        T.Q(wq(dx0 - fr, dx1 + fr, DOOR.y1, DOOR.y1 + 0.06, 0.012), alu, { seed: 'dft', flat: true, wob: 0.2 });
        T.Q(wq((dx0 + dx1) / 2 - 0.22, (dx0 + dx1) / 2 + 0.22, DOOR.y1 + 0.06, DOOR.y1 + 0.15, 0.04), L('#2d3134'), { seed: 'sensor', flat: true, wob: 0.15 });
        T.dab3([(dx0 + dx1) / 2 + 0.15, DOOR.y1 + 0.1, zs + 0.045], 0.02, 0.02, '#ff5a46', { seed: 'sensdot' });
        doorMat(T);
        // the light of each pane laid on the pavement, and the door's, a little brighter
        if (mode && LIGHTS) {
            for (const p of [...panes, door]) {
                const xa = p[0][0] + 0.15, xb = p[1][0] - 0.15, a = c.pt([(xa + xb) / 2, 0.03, zs]), bq = c.pt([(xa + xb) / 2, 0.03, XBAR.kerbS + 0.3]);
                P.soft(g, 6, (gg) => P.veil(gg, boxed(c.poly([[xa, 0.035, zs], [xb, 0.035, zs], [xb + 0.4, 0.035, XBAR.kerbS + 0.3], [xa - 0.4, 0.035, XBAR.kerbS + 0.3]])), a, bq, STOREC, 0.3, 0.05), { op: 'screen' });
            }
        }
        {   // the green phone in its little hood on the pier by the door
            const x = X0 + 0.15, zc = zs + 0.22;
            T.Q(wq(x, x + 0.5, 0.95, 1.7, 0.3), L('#cfd2c4', 1.1), { seed: 'phh', flat: true });
            T.Q(wq(x + 0.08, x + 0.42, 1.0, 1.42, 0.32), L('#4f9a6a', 1.15), { seed: 'ph', flat: true });
            T.F(wq(x + 0.13, x + 0.2, 1.05, 1.38, 0.33), L('#2f5f45'), 1);
            T.F(wq(x + 0.25, x + 0.38, 1.25, 1.36, 0.33), L('#e9f3d8', 1.3), 1);
            T.text3('デンワ', [x + 0.44, 1.66, zs + 0.31], [-0.12, 0, 0], [0, -0.13, 0], L('#3f7a52'), { seed: 'phw', gap: 0.06 });
        }
        T.halo([dx0 - 0.4, 1.2, zs + 0.4], 1.8, STOREC, mode ? 0.18 : 0.08, { sx: 1.5, seed: 33 });
    }
    // The morning's delivery (frontDawn's props): three plastic bread trays stacked on the pavement
    // by the pier under the phone, against the wall: blue, their sides slotted (the slots show the
    // dark of the stack inside), a hand hole in each end, the rims' lips catching the light; in the
    // top one the loaves in their bags (white film, a printed band, the twist at the end).
    const CRATE = { x0: -9.63, x1: -9.03, z0: -205.97, z1: -205.5, y0: 0.031, h: 0.155, n: 3 };
    function crates(T) {
        const { c } = T, K = CRATE, blue = '#3f6fae', s = T.S([(K.x0 + K.x1) / 2, 0.25, K.z1]);
        if (s < 3) return;
        const Lf = (col, n, p, k = 1) => T.L(col, n, p, k);
        // its shadow on the pavement and up the wall: thrown back by the morning sun behind the eye
        T.F([[K.x0 - 0.02, K.y0 + 0.002, K.z0], [K.x1 + 0.03, K.y0 + 0.002, K.z0], [K.x1 + 0.05, K.y0 + 0.002, K.z1 + 0.05], [K.x0 - 0.01, K.y0 + 0.002, K.z1 + 0.05]], '#1c2030', 0.3);
        for (let i = 0; i < K.n; i++) {
            const y0 = K.y0 + i * K.h, y1 = y0 + K.h, ym = (y0 + y1) / 2, seed = 'crate' + i;
            const front = [[K.x0, y0, K.z1], [K.x1, y0, K.z1], [K.x1, y1, K.z1], [K.x0, y1, K.z1]], side = [[K.x1, y0, K.z1], [K.x1, y0, K.z0], [K.x1, y1, K.z0], [K.x1, y1, K.z1]];
            const fc = Lf(blue, [0, 0, 1], [(K.x0 + K.x1) / 2, ym, K.z1], 1.02), sc = Lf(blue, [1, 0, 0], [K.x1, ym, (K.z0 + K.z1) / 2], 0.9);
            T.Q(front, fc, { seed: seed + 'f', flat: true, wob: 0.15 });
            if (c.eye[0] > K.x1) T.Q(side, sc, { seed: seed + 's', flat: true, wob: 0.15 });
            // the slots: two rows of long holes in the front, the stack's dark through them
            const dark = Lf('#1d2c44', [0, 0, 1], [(K.x0 + K.x1) / 2, ym, K.z1], 0.9);
            if (s > 30) for (const [ya, yb] of [[y0 + 0.03, y0 + 0.058], [y0 + 0.078, y0 + 0.106]]) for (let k = 0; k < 6; k++) {
                const xa = K.x0 + 0.04 + k * 0.088, xb = xa + 0.064;
                T.F([[xa, ya, K.z1 + 0.001], [xb, ya, K.z1 + 0.001], [xb, yb, K.z1 + 0.001], [xa, yb, K.z1 + 0.001]], dark, 0.9);
                T.L3([xa, ya, K.z1 + 0.0015], [xb, ya, K.z1 + 0.0015], Lf('#8fb0dc', [0, 1, 0], [xa, ya, K.z1], 1.1), 0.004, { seed: seed + 'sl' + k + ya.toFixed(3), max: 1.4, alpha: 0.8 });
            }
            if (s > 30 && c.eye[0] > K.x1) for (const [ya, yb] of [[y0 + 0.03, y0 + 0.058], [y0 + 0.078, y0 + 0.106]]) for (let k = 0; k < 4; k++) {
                const za = K.z1 - 0.045 - k * 0.1, zb = za - 0.07;
                T.F([[K.x1 + 0.001, ya, za], [K.x1 + 0.001, ya, zb], [K.x1 + 0.001, yb, zb], [K.x1 + 0.001, yb, za]], Lf('#16223a', [1, 0, 0], [K.x1, ym, za], 0.85), 0.9);
            }
            // the hand hole in the end, the rim's lip along the top, the foot's lip along the bottom
            if (s > 20 && c.eye[0] > K.x1) { const zm = (K.z0 + K.z1) / 2; T.F([[K.x1 + 0.002, y1 - 0.045, zm + 0.06], [K.x1 + 0.002, y1 - 0.045, zm - 0.06], [K.x1 + 0.002, y1 - 0.02, zm - 0.06], [K.x1 + 0.002, y1 - 0.02, zm + 0.06]], '#101a2c', 0.95); }
            T.L3([K.x0, y1 - 0.004, K.z1 + 0.004], [K.x1, y1 - 0.004, K.z1 + 0.004], Lf('#7fa6dc', [0, 1, 0], [K.x1, y1, K.z1], 1.15), 0.009, { seed: seed + 'rim', max: 3 });
            if (c.eye[0] > K.x1) T.L3([K.x1 + 0.004, y1 - 0.004, K.z1], [K.x1 + 0.004, y1 - 0.004, K.z0], Lf('#6f96cc', [0, 1, 0], [K.x1, y1, K.z0], 1.1), 0.009, { seed: seed + 'rims', max: 3 });
            T.L3([K.x0, y0 + 0.006, K.z1 + 0.003], [K.x1, y0 + 0.006, K.z1 + 0.003], Lf('#24395c', [0, 0, 1], [K.x1, y0, K.z1], 0.9), 0.008, { seed: seed + 'ft', max: 3, alpha: 0.8 });
            // the scuffs of being slid off a lorry: pale scratches along the front's bottom half
            if (s > 40) { const r = P.rng(seed + 'scuff'); for (let k = 0; k < 5; k++) { const x = lerp(K.x0 + 0.05, K.x1 - 0.1, r()), y = y0 + 0.012 + r() * 0.05; T.L3([x, y, K.z1 + 0.002], [x + 0.03 + r() * 0.05, y + (r() - 0.5) * 0.01, K.z1 + 0.002], Lf('#a9c0e0', [0, 0, 1], [x, y, K.z1], 1.1), 0.0025, { seed: seed + 'sc' + k, max: 1.2, alpha: 0.6 }); } }
        }
        // the top tray, seen from above: its floor's dark, the loaves in their bags
        const yt = K.y0 + K.n * K.h;
        if (c.eye[1] > yt) {
            T.F([[K.x0 + 0.015, yt - 0.002, K.z0 + 0.015], [K.x1 - 0.015, yt - 0.002, K.z0 + 0.015], [K.x1 - 0.015, yt - 0.002, K.z1 - 0.015], [K.x0 + 0.015, yt - 0.002, K.z1 - 0.015]], Lf('#22324e', [0, 1, 0], [K.x0, yt, K.z0], 0.85), 1);
            const loaves = [[K.x0 + 0.16, K.z0 + 0.13, 0.27, 0.12, '#e4473c'], [K.x0 + 0.44, K.z0 + 0.15, 0.25, 0.12, '#e8b93c'], [K.x0 + 0.29, K.z1 - 0.12, 0.28, 0.13, '#e4473c']];
            loaves.forEach(([x, z, lx, lz, band], i) => {
                const top = yt + 0.035, p = [x, top, z];
                // the bag: a rounded lump, white film with its sheen, the bread's tan through it
                const ring = Array.from({ length: 14 }, (_, k) => { const a = (k / 14) * Math.PI * 2; return [x + Math.cos(a) * lx / 2, top - 0.005 * (1 - Math.abs(Math.sin(a))), z + Math.sin(a) * lz / 2]; });
                T.Q(ring, Lf('#d7c19a', [0, 1, 0], p, 1.05), { seed: 'loaf' + i, flat: true, wob: 0.3 });
                T.Q(ring.map((q) => [lerp(x, q[0], 0.8), q[1] + 0.006, lerp(z, q[2], 0.72)]), Lf('#f2eee4', [0, 1, 0], p, 1.1), { seed: 'loafw' + i, flat: true, wob: 0.4, alpha: 0.75 });
                T.Q([[x - lx * 0.12, top + 0.007, z - lz * 0.4], [x + lx * 0.08, top + 0.007, z - lz * 0.4], [x + lx * 0.08, top + 0.007, z + lz * 0.4], [x - lx * 0.12, top + 0.007, z + lz * 0.4]], Lf(band, [0, 1, 0], p, 1.05), { seed: 'loafb' + i, flat: true, wob: 0.2 });
                T.L3([x - lx * 0.3, top + 0.008, z - lz * 0.25], [x + lx * 0.3, top + 0.008, z - lz * 0.32], Lf('#ffffff', [0, 1, 0], p, 1.2), 0.008, { seed: 'loafs' + i, max: 3, alpha: 0.6 });
                // the twist and its tie at the bag's end
                T.L3([x + lx * 0.5, top - 0.01, z], [x + lx * 0.5 + 0.03, top - 0.01, z + 0.01], Lf('#efeae0', [1, 0, 0], p, 1.05), 0.012, { seed: 'loaft' + i, max: 4 });
                T.dab3([x + lx * 0.5 + 0.008, top - 0.01, z + 0.003], 0.008, 0.006, Lf('#3a8a5a', [1, 0, 0], p), { seed: 'loafk' + i });
            });
        }
    }
    // The mat up close (the low view by the doors): a rubber-backed mat of looped pile, its ribs
    // running out from the door, a border of bare rubber bevelled down to the pavement, the pile
    // flattened and paler where everyone steps, grit and a few dark stains in it.
    const MAT = 1.5;
    // the mat before the door, its name worn (MAT: 1.5 m out from the glass; up close, matClose)
    function doorMat(T) {
        const { DOOR } = KP(), zs = XBAR.front, dx0 = fromKz(DOOR.z0), dx1 = fromKz(DOOR.z1);
        T.Q([[dx0 + 0.05, 0.035, zs + 0.05], [dx1 - 0.05, 0.035, zs + 0.05], [dx1 - 0.05, 0.035, zs + MAT], [dx0 + 0.05, 0.035, zs + MAT]], T.L('#4d5c55', [0, 1, 0], [dx0, 0, zs + 0.5]), { seed: 'mat', drift: 0.06, flat: false, streak: 0.6 });
        if (T.S([dx0, 0, zs + 1]) > 300) matClose(T, dx0 + 0.05, dx1 - 0.05, zs + 0.05, zs + MAT);
        T.text3('ミドリ', [dx1 - 0.32, 0.036, zs + 0.45], [-0.3, 0, 0], [0, 0, 0.32], T.L('#8fb8a2', [0, 1, 0], [dx0, 0, zs + 0.5]), { seed: 'matn', gap: 0.12, alpha: 0.7 });
    }
    // the store's pavement seen from low on its mat: square concrete tiles of 30 cm, each a tone
    // of its own, their joints, the grit and the gum and a crack; the kerb's granite, its bevel
    // catching the store's light; the T's asphalt, its stones, near the eye
    function paveClose(T) {
        const { c } = T, up = [0, 1, 0], Lg = (col, x, z, k = 1) => T.L(col, up, [x, 0, z], k), r = P.rng('pavec');
        const { DOOR } = KP(), mx0 = fromKz(DOOR.z0) + 0.05, mx1 = fromKz(DOOR.z1) - 0.05, zs = XBAR.front, zk = XBAR.kerbS, ts = 0.3, y = 0.031;
        const xa = Math.max(STORE.x0 - 4, c.eye[0] - 9), xb = Math.min(STORE.x1 + 2, c.eye[0] + 9);
        const underMat = (x, z) => x > Math.min(mx0, mx1) - 0.02 && x < Math.max(mx0, mx1) + 0.02 && z < zs + MAT + 0.02;
        // the tiles' own tones
        for (let x = Math.floor(xa / ts) * ts; x < xb; x += ts) for (let z = zs; z < zk - 0.01; z += ts) {
            const z1 = Math.min(zk, z + ts), xm = x + ts / 2, zm = (z + z1) / 2;
            if (underMat(xm, zm) || T.S([xm, 0, zm]) < 25) continue;
            const v = P.h1(Math.round(x / ts) * 131 + Math.round((z - zs) / ts), 5), col = v < 0.3 ? '#7f817b' : v < 0.7 ? '#91928b' : '#9d9d95';
            T.F([[x + 0.004, y, z + 0.004], [x + ts - 0.004, y, z + 0.004], [x + ts - 0.004, y, z1 - 0.004], [x + 0.004, y, z1 - 0.004]], Lg(col, xm, zm), 0.35);
        }
        // the joints, across and along (a dark line and the lit lip beside it)
        for (let z = zs + ts; z < zk; z += ts) T.L3([xa, y + 0.001, z], [xb, y + 0.001, z], Lg('#5f605b', c.eye[0], z), 0.007, { seed: 'pvz' + z.toFixed(2), n: 8, max: 3, alpha: 0.7, wob: 0.2 });
        for (let x = Math.floor(xa / ts) * ts; x < xb; x += ts) {
            const z0 = underMat(x, zs + 0.1) ? zs + MAT : zs;
            if (z0 < zk) T.L3([x, y + 0.001, z0], [x, y + 0.001, zk], Lg('#5f605b', x, (z0 + zk) / 2), 0.007, { seed: 'pvx' + x.toFixed(2), n: 4, max: 3, alpha: 0.7, wob: 0.2 });
        }
        // grit, gum, a few stains; a crack across two tiles
        for (let k = 0; k < 420; k++) {
            const x = lerp(xa, xb, r()), z = lerp(zs, zk, r()), kind = r();
            if (underMat(x, z)) continue;
            const sz = kind < 0.85 ? 0.004 + r() * 0.008 : 0.015 + r() * 0.02, col = kind < 0.5 ? '#6a6b66' : kind < 0.85 ? '#b4b4ac' : '#55565a';
            T.dab3([x, y + 0.002, z], sz, sz * (0.5 + r() * 0.4), Lg(col, x, z), { seed: 'pvg' + k, rot: r() * 3, alpha: kind < 0.85 ? 0.7 : 0.5, min: 0.6 });
        }
        for (let k = 0; k < 6; k++) { const x = lerp(xa + 1, xb - 1, r()), z = lerp(zs + 1.6, zk - 0.2, r()), sz = 0.08 + r() * 0.15; T.dab3([x, y + 0.0015, z], sz, sz * 0.6, Lg('#6c6d68', x, z), { seed: 'pvs' + k, rot: r() * 3, alpha: 0.22 }); }
        {
            let x = c.eye[0] + 1.4, z = zs + 1.75;
            for (let j = 0; j < 7; j++) { const nx = x + 0.08 + r() * 0.06, nz = z + (r() - 0.4) * 0.09; T.L3([x, y + 0.002, z], [nx, y + 0.002, nz], Lg('#4f504c', x, z), 0.004, { seed: 'pvc' + j, max: 2, alpha: 0.8, wob: 0.4 }); x = nx; z = nz; }
        }
        // the kerb: granite, a light bevel on its top edge, its joints every metre
        T.Q([[xa, 0.06, zk - 0.16], [xb, 0.06, zk - 0.16], [xb, 0.06, zk], [xa, 0.06, zk]], Lg('#a9a8a0', c.eye[0], zk, 1.05), { seed: 'pvk', drift: 0.04, wob: 0, streak: 0.5 });
        T.Q([[xa, 0.06, zk], [xb, 0.06, zk], [xb, 0, zk + 0.02], [xa, 0, zk + 0.02]], T.L('#8e8d86', [0, 0.3, 1], [c.eye[0], 0.03, zk], 0.9), { seed: 'pvkf', drift: 0.04, wob: 0, flat: true });
        T.L3([xa, 0.062, zk - 0.005], [xb, 0.062, zk - 0.005], Lg('#d6d5cc', c.eye[0], zk, 1.15), 0.012, { seed: 'pvkb', n: 6, max: 3, alpha: 0.8 });
        for (let x = Math.ceil(xa); x < xb; x += 1) T.L3([x, 0.061, zk - 0.16], [x, 0.061, zk], Lg('#6d6c66', x, zk), 0.006, { seed: 'pvkj' + x, max: 2, alpha: 0.7 });
        // the T's asphalt up close: its stones, light and dark, thinning with distance
        for (let k = 0; k < 1600; k++) {
            const x = lerp(c.eye[0] - 7, c.eye[0] + 7, r()), z = lerp(zk + 0.05, XBAR.kerbN, r() ** 1.6), m = c.P({ x, y: 0, z });
            if (m.depth < 1 || m.s < 40 || m.x < -10 || m.x > W + 10) continue;
            const sz = 0.006 + r() * 0.012, kind = r();
            T.dab3([x, 0.002, z], sz, sz * 0.7, Lg(kind < 0.55 ? '#7a7e84' : kind < 0.85 ? '#43464b' : '#9a9b98', x, z), { seed: 'pva' + k, rot: r() * 3, alpha: 0.6, min: 0.6 });
        }
    }
    // The pavement at a gull's eye (the pavement views): each concrete tile's face up close (its
    // aggregate, light and dark grains and pores, a tone of its own), the joints as grooves with
    // sand and grit in them and the chamfer of the tile beyond each lit by the low sun, the kerb's
    // granite grain; only where it is near enough to be seen
    function paveNear(T) {
        const { c } = T, up = [0, 1, 0], Lg = (col, x, z, k = 1) => T.L(col, up, [x, 0, z], k), r = P.rng('pavenear');
        const ts = 0.3, y = 0.0315, zs = XBAR.front, zk = XBAR.kerbS, x0 = Math.floor((c.eye[0] - 1.6) / ts) * ts, x1 = c.eye[0] + 1.6;
        for (let x = x0; x < x1; x += ts) for (let z = zs; z < zk - 0.01; z += ts) {
            const z1 = Math.min(zk - 0.16, z + ts), xm = x + ts / 2, zm = (z + z1) / 2, sc = T.S([xm, 0, zm]);
            if (sc < 140 || z1 < c.eye[2] + 0.15) continue;
            // the grains: many, small, three tones and the pores; denser where it is nearer
            const n = Math.round(clamp(sc * 0.55, 60, 900));
            for (let k = 0; k < n; k++) {
                const gx = x + 0.008 + r() * (ts - 0.016), gz = Math.max(c.eye[2] + 0.12, z + 0.008 + r() * (z1 - z - 0.016)), kd = r(), sz = 0.0012 + r() * r() * 0.004;
                const col = kd < 0.35 ? '#6f706b' : kd < 0.7 ? '#aaa9a1' : kd < 0.9 ? '#858680' : '#4c4d4a';
                T.dab3([gx, y + 0.0004, gz], sz, sz * (0.5 + r() * 0.5), Lg(col, gx, gz), { seed: 'pn' + k + x.toFixed(1) + z.toFixed(1), rot: r() * 3, alpha: kd < 0.9 ? 0.55 : 0.7, min: 0.5 });
            }
        }
        // the joints up close: the groove's dark, the sand in it, the lit chamfer beyond
        for (let z = zs + ts; z < zk; z += ts) {
            if (z < c.eye[2] + 0.15 || T.S([c.eye[0], 0, z]) < 140) continue;
            T.L3([x0, y + 0.0006, z], [x1, y + 0.0006, z], Lg('#4a4b47', c.eye[0], z), 0.006, { seed: 'pnz' + z.toFixed(2), n: 12, max: 6, alpha: 0.85, wob: 0.15 });
            T.L3([x0, y + 0.0008, z + 0.005], [x1, y + 0.0008, z + 0.005], Lg('#d8d4c8', c.eye[0], z, 1.15), 0.0025, { seed: 'pnzl' + z.toFixed(2), n: 12, max: 3, alpha: 0.7, wob: 0.1, dry: 0.3 });
            for (let k = 0; k < 90; k++) { const gx = lerp(x0, x1, r()); T.dab3([gx, y + 0.001, z + (r() - 0.5) * 0.004], 0.0015 + r() * 0.002, 0.001, Lg(r() < 0.6 ? '#b9ad94' : '#5c5a52', gx, z), { seed: 'pns' + k + z.toFixed(2), alpha: 0.75, min: 0.5 }); }
        }
        for (let x = x0; x < x1; x += ts) {
            if (T.S([x, 0, c.eye[2] + 0.5]) < 140) continue;
            T.L3([x, y + 0.0006, Math.max(zs, c.eye[2] + 0.12)], [x, y + 0.0006, zk - 0.16], Lg('#4a4b47', x, zk), 0.006, { seed: 'pnx' + x.toFixed(2), n: 6, max: 6, alpha: 0.85, wob: 0.15 });
        }
        // the kerb's granite: black and white grains in its grey
        for (let k = 0; k < 700; k++) {
            const gx = lerp(x0, x1, r()), gz = zk - 0.16 + r() * 0.155, m = c.P({ x: gx, y: 0.06, z: gz });
            if (m.depth < 0.3 || m.s < 120) continue;
            T.dab3([gx, 0.0605, gz], 0.002 + r() * 0.003, 0.0015, Lg(r() < 0.5 ? '#3e3f42' : '#e6e3da', gx, gz), { seed: 'pnk' + k, alpha: 0.65, min: 0.5 });
        }
    }
    // the store's light out of its glass and its open doors, laid on the pavement and the mat
    // (the 'mat' view, the store behind the eye: a veil from each pane forward to the kerb)
    function storeSpill(T) {
        const { c, g, mode } = T, zs = XBAR.front;
        if (!mode || !LIGHTS) return;
        const { panes, door } = storeGlass();
        for (const [p, k] of [...panes.map((q) => [q, 0.22]), [door, 0.42]]) {
            const xa = p[0][0] + 0.1, xb = p[1][0] - 0.1, a = c.pt([(xa + xb) / 2, 0.04, zs + 0.2]), bq = c.pt([(xa + xb) / 2, 0.04, XBAR.kerbS + 0.4]);
            const q = boxed(c.poly([[xa, 0.04, zs + 0.15], [xb, 0.04, zs + 0.15], [xb + 0.5, 0.04, XBAR.kerbS + 0.4], [xa - 0.5, 0.04, XBAR.kerbS + 0.4]]));
            if (q.length > 2) P.soft(g, 26, (gg) => P.veil(gg, q, a, bq, STOREC, k, 0.03), { op: 'screen' });
        }
    }
    function matClose(T, x0, x1, z0, z1) {
        const { c } = T, y = 0.036, up = [0, 1, 0], Lm = (col, x, z, k = 1) => T.L(col, up, [x, 0, z], k), bd = 0.035;
        const r = P.rng('matc');
        // the border: bare rubber, its outer bevel catching the store's light along the front edge
        for (const [a, b] of [[[x0, z0], [x1, z0]], [[x1, z0], [x1, z1]], [[x1, z1], [x0, z1]], [[x0, z1], [x0, z0]]]) {
            const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), nx = -dz / l, nz = dx / l;
            T.F([[a[0], y, a[1]], [b[0], y, b[1]], [b[0] - nx * bd, y, b[1] - nz * bd], [a[0] - nx * bd, y, a[1] - nz * bd]], Lm('#2f3a36', m[0], m[1]), 1);
            T.L3([a[0] + nx * 0.004, y - 0.004, a[1] + nz * 0.004], [b[0] + nx * 0.004, y - 0.004, b[1] + nz * 0.004], Lm('#6c7a72', m[0], m[1], 1.1), 0.004, { seed: 'mbv' + m[0].toFixed(2) + m[1].toFixed(2), n: 6, max: 3, alpha: 0.8 });
        }
        const ix0 = x0 + bd, ix1 = x1 - bd, iz0 = z0 + bd, iz1 = z1 - bd;
        // the worn path: paler, flattened pile from the door straight out, widest by the door
        T.F([[ix0 + 0.35, y + 0.0005, iz0], [ix1 - 0.3, y + 0.0005, iz0], [ix1 - 0.4, y + 0.0005, iz1], [ix0 + 0.45, y + 0.0005, iz1]], Lm('#6e7d74', (ix0 + ix1) / 2, (iz0 + iz1) / 2), 0.22);
        T.F([[ix0 + 0.5, y + 0.0006, iz0 + 0.1], [ix1 - 0.45, y + 0.0006, iz0 + 0.1], [ix1 - 0.55, y + 0.0006, iz0 + 0.8], [ix0 + 0.6, y + 0.0006, iz0 + 0.8]], Lm('#7d8a80', (ix0 + ix1) / 2, iz0 + 0.4), 0.18);
        // the ribs: a dark groove every 12 mm, the crest of each rib lighter beside it
        for (let x = ix0 + 0.006, i = 0; x < ix1; x += 0.012, i++) {
            const w = 0.0024 + 0.0008 * P.h1(i, 3), jog = (P.h1(i, 7) - 0.5) * 0.004;
            T.L3([x + jog, y + 0.001, iz0], [x - jog, y + 0.001, iz1], Lm('#1c2420', x, (iz0 + iz1) / 2), w, { seed: 'mrg' + i, n: 3, max: 3.2, alpha: 0.8, wob: 0.15, dry: 0.03, taper: false });
            T.L3([x + 0.005 + jog, y + 0.0012, iz0 + 0.02], [x + 0.005 - jog, y + 0.0012, iz1 - 0.02], Lm('#8a9c92', x, (iz0 + iz1) / 2, 1.1), 0.0018, { seed: 'mrc' + i, n: 3, max: 2.4, alpha: i % 3 ? 0.35 : 0.55, wob: 0.2, dry: 0.12, taper: false });
        }
        // grit, crumbs of leaf, a few dark stains
        for (let k = 0; k < 260; k++) {
            const x = lerp(ix0, ix1, r()), z = lerp(iz0, iz1, r()), kind = r(), sz = 0.0015 + r() * r() * 0.006;
            const col = kind < 0.6 ? '#a7aba2' : kind < 0.85 ? '#8a7a62' : '#c9c6bc';
            T.dab3([x, y + 0.002, z], sz, sz * (0.5 + r() * 0.5), Lm(col, x, z), { seed: 'mgr' + k, rot: r() * 3, alpha: 0.75, min: 0.6 });
        }
        for (let k = 0; k < 5; k++) {
            const x = lerp(ix0 + 0.1, ix1 - 0.1, r()), z = lerp(iz0 + 0.1, iz1 - 0.1, r()), sz = 0.03 + r() * 0.05;
            T.dab3([x, y + 0.0015, z], sz, sz * (0.5 + r() * 0.3), Lm('#26302b', x, z), { seed: 'mst' + k, rot: r() * 3, alpha: 0.3 });
        }
    }
    // outside, standing on the pavement before the glass: the bins, the ashtray, the capsule
    // machines, bicycles, a board
    function storeProps(T, { c, g, WIN, zs, n, L, wq, X0, dx1 }) {
        const bins = [['モエル', '#3f7f5c'], ['カン', '#c9443a'], ['ビン', '#3f6f9a']];
        bins.forEach(([w, col], i) => {
            const x = fromKz(WIN.mull[3]) + 0.2 + i * 0.52;
            block(T, x, x + 0.48, 0, 0.95, zs + 0.08, zs + 0.5, { top: T.L('#d9d9cc', [0, 1, 0], [x, 1, zs]), x: T.L('#bfbfb2', [1, 0, 0], [x, 0.5, zs]), z: T.L('#e2e2d6', n, [x, 0.5, zs], 1.1) }, { seed: 'bin' + i });
            T.F(wq(x + 0.04, x + 0.44, 0.62, 0.78, 0.505), L(col, 1.1), 1);
            T.text3(w, [x + 0.24 + (0.1 * ([...w].length * 1.06 - 0.06)) / 2, 0.76, zs + 0.51], [-0.1, 0, 0], [0, -0.12, 0], '#f6f2e4', { seed: 'binw' + i, gap: 0.06 });
            T.F(wq(x + 0.1, x + 0.38, 0.84, 0.9, 0.505), L('#2c2f33'), 1);
        });
        {   // the ashtray: a drum on a stem
            const x = fromKz(WIN.mull[3]) + 1.9, zc = zs + 0.6;
            T.Q([[x - 0.17, 0, zc], [x + 0.17, 0, zc], [x + 0.17, 0.82, zc], [x - 0.17, 0.82, zc]], T.L('#b9bec0', n, [x, 0.5, zc], 1.1), { seed: 'ash', flat: true });
            T.F([[x - 0.17, 0.7, zc + 0.01], [x + 0.17, 0.7, zc + 0.01], [x + 0.17, 0.82, zc + 0.01], [x - 0.17, 0.82, zc + 0.01]], L('#c9443a', 1.1), 1);
        }
        // the capsule machines and two bicycles along the front
        for (const [x, col] of [[fromKz(WIN.mull[1]) + 0.3, '#d9564a'], [fromKz(WIN.mull[1]) + 0.82, '#4a8fc9']]) {
            block(T, x, x + 0.46, 0, 0.75, zs + 0.06, zs + 0.5, { top: col, x: mul(C(col), 0.8), z: col }, { seed: 'gac' + x, k: 1.2 });
            const m = c.P({ x: x + 0.23, y: 0.98, z: zs + 0.28 });
            if (m.depth > 0.3) {
                // the globe: opaque glass (a veil of alpha read as a ghost against the lit window), a dark
                // rim, the capsules heaped in its lower half, one hard light on its shoulder
                P.dab(g, m.x, m.y, 0.47 * m.s, 0.47 * m.s, 0, T.L('#5f6b6c', n, [x, 1, zs]), { seed: 'rim' + x });
                P.dab(g, m.x, m.y, 0.43 * m.s, 0.43 * m.s, 0, T.L('#dfe9e8', n, [x, 1, zs], 1.2), { seed: 'dome' + x });
                for (let k = 0; k < 9; k++) P.dab(g, m.x + (P.h1(k, x) - 0.5) * 0.3 * m.s, m.y + (0.03 + P.h1(k, x + 1) * 0.14) * m.s, 0.1 * m.s, 0.1 * m.s, 0, T.L(['#f1d34a', '#e96a5a', '#5aa9dc', '#f6f2e8', '#7fc98a'][k % 5], n, [x, 1, zs], 1.1), { seed: 'cap' + k + x });
                P.dab(g, m.x - 0.13 * m.s, m.y - 0.14 * m.s, 0.11 * m.s, 0.05 * m.s, -0.6, '#ffffff', { seed: 'dhl' + x });
                T.F([[x + 0.1, 0.75, zs + 0.3], [x + 0.36, 0.75, zs + 0.3], [x + 0.36, 0.8, zs + 0.3], [x + 0.1, 0.8, zs + 0.3]], T.L('#5f6b6c', n, [x, 1, zs]), 1);   // its collar on the box
            }
            T.F(wq(x + 0.08, x + 0.38, 0.35, 0.55, 0.505), L('#f6f2e4', 1.2), 1);
            T.text3('100円', [x + 0.34, 0.52, zs + 0.507], [-0.055, 0, 0], [0, -0.07, 0], '#c9443a', { seed: 'gp' + x, gap: 0.08 });
            // the coin handle, a silver dial with its grip, and the chute under it
            const md = c.P({ x: x + 0.23, y: 0.24, z: zs + 0.51 });
            if (md.depth > 0.3 && md.s > 30) {
                P.dab(g, md.x, md.y, 0.15 * md.s, 0.15 * md.s, 0, L('#c9cdd0', 1.2), { seed: 'gd' + x });
                P.rule(g, [md.x - 0.06 * md.s, md.y], [md.x + 0.06 * md.s, md.y], L('#6d7275'), 0.025 * md.s, { seed: 'gg' + x });
            }
            T.F(wq(x + 0.15, x + 0.31, 0.05, 0.13, 0.505), L('#2a2c30'), 1);
        }
        // (half a metre apart in depth and most of a wheel along the wall: at one depth their frames ran through each other)
        bicycle(T, [fromKz(WIN.mull[0]) + 0.3, zs + 0.6], -0.08, '#7a9fb8', 'bk1');
        bicycle(T, [fromKz(WIN.mull[0]) + 1.4, zs + 1.15], 0.06, '#b8473d', 'bk2');   // (red: the beige one was the lit glass's own colour)
        {   // a board on the pavement: oden, seventy yen
            const x = dx1 + 1.4, zc = zs + 1.5;
            T.Q([[x - 0.3, 0, zc], [x + 0.3, 0, zc], [x + 0.26, 0.9, zc - 0.15], [x - 0.26, 0.9, zc - 0.15]], T.L('#f2efe2', [0, 0.2, 1], [x, 0.5, zc], 1.1), { seed: 'board', flat: true, wob: 0.3 });
            T.text3('オデン', [x + 0.22, 0.82, zc - 0.13], [-0.15, 0, 0], [0, -0.16, 0.025], '#b8402c', { seed: 'oden', gap: 0.06 });
            T.text3('70円', [x + 0.17, 0.5, zc - 0.07], [-0.11, 0, 0], [0, -0.13, 0.02], '#2b2c33', { seed: 'oden70', gap: 0.06 });
        }
    }
    // A bicycle standing on its stand, in solid pieces: tyres with their rims and spokes, mudguards,
    // the frame's tubes, a chain case, the saddle, the bars and a wire basket that hides what is
    // behind it. (It was two thin rings and a triangle of hairlines: a wire ghost before the lit
    // glass, «transparent».)
    function bicycle(T, p, lean, col, seed) {
        const { c } = T, [x, z] = p, wr = 0.33, n = [0, 0, 1];
        const at = (u, y, dz = 0) => [x + u, y, z + y * lean * 0.1 + dz];
        if (!T.on(at(0, 0.5), 100)) return;
        const L = (cc, k) => T.L(cc, n, at(0, 0.5), k), N = 24;
        const arc = (u, r, a0, a1, m = N) => Array.from({ length: m + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / m; return at(u + Math.cos(a) * r, wr + Math.sin(a) * r); });
        const run = (pts, cc, wm, max, sd) => { for (let i = 0; i < pts.length - 1; i++) T.L3(pts[i], pts[i + 1], cc, wm, { seed: seed + sd + i, max, taper: false }); };
        const tyre = L('#1b1c20'), rim = L('#b9c0c6', 1.1), steel = L('#8f969c', 1.05), body = L(col, 1.1), dark = L(mul(C(col), 0.62));
        for (const u of [-0.52, 0.52]) {
            for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283 + u; T.L3(at(u, wr), at(u + Math.cos(a) * (wr - 0.04), wr + Math.sin(a) * (wr - 0.04)), steel, 0.008, { seed: seed + 'sp' + u + i, max: 1.6, alpha: 0.8 }); }
            run(arc(u, wr - 0.045, 0, 6.2832), rim, 0.018, 3, 'rim' + u);
            run(arc(u, wr - 0.012, 0, 6.2832), tyre, 0.05, 9, 'ty' + u);
            run(arc(u, wr + 0.03, u < 0 ? 0.35 : 0.9, u < 0 ? 2.9 : 2.75, 12), body, 0.035, 6, 'mg' + u);   // the mudguard over it
            T.dab3(at(u, wr), 0.035, 0.035, steel, { seed: seed + 'hub' + u });
        }
        // the frame: seat tube, top tube (a step-through's, low), down tube, the stays, the fork
        for (const [a, b, wm] of [[[-0.02, wr], [-0.1, 0.8], 0.038], [[-0.08, 0.62], [0.4, 0.74], 0.036], [[-0.02, wr], [0.42, 0.7], 0.04], [[-0.52, wr], [-0.02, wr], 0.03], [[-0.52, wr], [-0.09, 0.72], 0.028], [[0.4, 0.86], [0.52, wr], 0.036]]) T.L3(at(...a), at(...b), body, wm, { seed: seed + 'f' + a + b, max: 7, taper: false });
        T.F([at(-0.5, wr + 0.05), at(-0.02, wr + 0.07), at(0.04, wr - 0.02), at(-0.02, wr - 0.07), at(-0.5, wr - 0.04)], dark, 1);   // the chain case
        T.dab3(at(-0.02, wr), 0.09, 0.09, dark, { seed: seed + 'bb' });
        T.L3(at(-0.02, wr), at(0.1, wr - 0.13), steel, 0.02, { seed: seed + 'crank', max: 3.5, taper: false });
        T.L3(at(-0.12, 0.1), at(-0.3, wr - 0.05), steel, 0.022, { seed: seed + 'stand', max: 3.5, taper: false });
        T.F([at(-0.25, 0.83), at(0.0, 0.83), at(0.03, 0.87), at(-0.05, 0.91), at(-0.26, 0.9)], L('#26272c'), 1);   // the saddle
        T.L3(at(-0.1, 0.8), at(-0.11, 0.86), steel, 0.025, { seed: seed + 'post', max: 4, taper: false });
        T.L3(at(0.4, 0.74), at(0.36, 1.04), steel, 0.028, { seed: seed + 'stem', max: 4.5, taper: false });
        T.L3(at(0.24, 1.06), at(0.5, 1.03), steel, 0.028, { seed: seed + 'bar', max: 4.5, taper: false });
        T.L3(at(0.2, 1.06), at(0.27, 1.06), tyre, 0.04, { seed: seed + 'grip', max: 6, taper: false });
        // the basket before the bars: its wire as a sheet of its own tone, the mesh ruled on it
        const bq = [at(0.56, 0.8), at(0.86, 0.8), at(0.9, 1.04), at(0.54, 1.04)];
        T.F(bq, L('#aab1b4', 0.95), 1);
        for (let k = 1; k < 5; k++) { const u = k / 5; T.L3(at(lerp(0.56, 0.86, u), 0.8), at(lerp(0.54, 0.9, u), 1.04), L('#6d7579'), 0.008, { seed: seed + 'bw' + k, max: 1.8, taper: false }); }
        for (const y of [0.88, 0.96]) T.L3(at(0.55, y), at(0.88, y), L('#6d7579'), 0.008, { seed: seed + 'bh' + y, max: 1.8, taper: false });
        run([bq[0], bq[1], bq[2], bq[3], bq[0]], L('#5d6468'), 0.016, 3, 'bsk');
    }

    // ------------------------------------------------------------------ the night sky
    // The town's dusk dome (Sky) and over it, as the night comes, the night's own gradient (NSKY,
    // painted for what it must look like after the finish): its last pink-violet band and the
    // town's warm glow stay low along the horizon. Our stars over it, on the dome. (A long lens
    // keeps the dome's own focal length: its clouds are painted for the walk's lenses, as road.js
    // has it.)
    const skyOf = (c) => ({ name: 'crossing/' + c.name, yaw: c.yaw, f: Math.min(c.F, 1150), cy: c.cy });
    // THE MORNING'S SKY (the outro's views): just after sunrise, as the avenue's (bars 165–167)
    // paints it over its gate: pale gold low and peach above it towards the sun, going to a pale
    // cool blue overhead; away from the sun the low sky pink over a blue-grey (the earth's shadow
    // going down); a few long thin clouds low over the town, lit from under on the sun's side. The
    // sun is SUND: 3.5° up, just behind the roofs up the road; its glow is laid in the sky (behind
    // the roofs) and its bloom over everything (sunBloom). Stops: [elevation°, towards, away].
    const DSKY = [[0, '#fdf3dc', '#e9dad4'], [3, '#f8eedc', '#ecd6d0'], [7, '#ebe6df', '#e3d2d4'], [13, '#d9dee4', '#d2d0dc'], [21, '#c8d4e4', '#c4cadf'], [32, '#b7cbe4', '#b6c3de'], [50, '#a8c0e0', '#a9bcdc'], [75, '#9eb8dc', '#a0b6da']].map(([e, a, b]) => [e, pc(a), pc(b)]);
    const DCLOUDS = (() => { const r = P.rng('crossing/dawn-clouds'); return Array.from({ length: 11 }, (_, i) => ({ az: SUNH + (r() - 0.5) * 150, el: 4 + r() * r() * 16, w: 6 + r() * 16, h: 0.35 + r() * 0.6, i })); })();
    // where a direction (heading from +z towards +x, elevation, in degrees) falls on the screen
    function dirPt(c, hd, el) {
        const a = hd * DEG, e = el * DEG, d = [Math.sin(a) * Math.cos(e) * 1e4, Math.sin(e) * 1e4, Math.cos(a) * Math.cos(e) * 1e4];
        const m = c.P({ x: c.eye[0] + d[0], y: c.eye[1] + d[1], z: c.eye[2] + d[2] });
        return m.depth > 1 ? [m.x, m.y] : null;
    }
    function dawnSky(g, c, t) {
        const v = VIEWS[c.name], hd = v.yaw, away = (1 - Math.cos((hd - SUNH) * DEG)) / 2;
        const yOf = (el) => c.cy - c.F * Math.tan(el * DEG), top = yOf(75);
        const gr = g.createLinearGradient(0, Math.min(-10, top), 0, c.cy + 2);
        for (const [e, a, b] of DSKY) gr.addColorStop(clamp((yOf(e) - Math.min(-10, top)) / (c.cy + 2 - Math.min(-10, top))), css(mix(a, b, away)));
        const mg = padOf(c.name) * W + 20;
        g.save();
        g.fillStyle = gr;
        g.fillRect(-mg, -mg - H, W + 2 * mg, c.cy + 2 + mg + H);
        g.fillStyle = css(mix(DSKY[0][1], DSKY[0][2], away));
        g.fillRect(-mg, c.cy + 1, W + 2 * mg, H - c.cy + mg);
        // the sun's glow in the sky, behind the roofs; the sun itself
        const sp = dirPt(c, SUNH, SUNEL);
        if (sp) {
            const k = c.F / 1150;
            P.glow(g, sp[0], sp[1], 900 * k, 420 * k, pc('#fff1d2'), 0.75, 'source-over');
            P.glow(g, sp[0], sp[1], 260 * k, 170 * k, pc('#fffbea'), 0.95, 'source-over');
            const R = Math.max(3, c.F * Math.tan(0.27 * DEG));
            P.glow(g, sp[0], sp[1], R * 3, R * 3, pc('#fffef6'), 1, 'source-over');
            g.fillStyle = css(pc('#fffef8'));
            g.beginPath(); g.arc(sp[0], sp[1], R, 0, Math.PI * 2); g.fill();
        }
        // the clouds: long thin streaks, their undersides gold on the sun's side
        for (const cl of DCLOUDS) {
            const p0 = dirPt(c, cl.az - cl.w / 2, cl.el), p1 = dirPt(c, cl.az + cl.w / 2, cl.el), pm = dirPt(c, cl.az, cl.el);
            if (!p0 || !p1 || !pm) continue;
            const len = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), th = Math.max(3, c.F * Math.tan(cl.h * DEG));
            if (Math.max(p0[0], p1[0]) < -mg || Math.min(p0[0], p1[0]) > W + mg || pm[1] < -mg - th * 3) continue;
            const near = Math.exp(-(((cl.az - SUNH) / 40) ** 2)), r = P.rng('dcl' + cl.i);
            const body = mix(pc('#e9cdc2'), pc('#f6dcc0'), near), lip = mix(pc('#f7dcc6'), pc('#fff0cf'), near);
            P.soft(g, Math.max(2, th * 0.5), (gg) => {
                for (let k = 0; k < 4; k++) {
                    const u = (k + 0.5) / 4 + (r() - 0.5) * 0.15, x = lerp(p0[0], p1[0], u), y = lerp(p0[1], p1[1], u) + (r() - 0.5) * th * 0.6;
                    gg.fillStyle = css(body, 0.55 + 0.25 * r());
                    gg.beginPath(); gg.ellipse(x, y, len * (0.18 + 0.12 * r()), th * (0.5 + 0.4 * r()), 0, 0, Math.PI * 2); gg.fill();
                    gg.fillStyle = css(lip, 0.5);
                    gg.beginPath(); gg.ellipse(x, y + th * 0.35, len * (0.14 + 0.08 * r()), th * 0.25, 0, 0, Math.PI * 2); gg.fill();
                }
            });
        }
        g.restore();
    }
    // the low sun's bloom over everything that stands before it (the lens's), and a warm wash
    function sunBloom(g, c) {
        const sp = dirPt(c, SUNH, SUNEL);
        if (!sp || sp[0] < -500 || sp[0] > W + 500) return;
        const k = c.F / 1150;
        P.glow(g, sp[0], sp[1], 520 * k, 300 * k, pc('#ffe6be'), 0.34, 'screen');
        P.glow(g, sp[0], sp[1], 120 * k, 90 * k, pc('#fff6de'), 0.5, 'screen');
        CelFilm.sparkle(g, sp[0], sp[1], 260 * k, 0, { color: '#fff6e0', alpha: 0.32, twinkle: 0, seed: 77 });
    }
    let NSKYC = null;
    function nightSky(g, c, n) {
        if (n <= 0.01) return;
        NSKYC = NSKYC ?? NSKY.map(([u, h]) => [u, tgt(h)]);
        const gr = g.createLinearGradient(0, 0, 0, c.cy + 4);
        for (const [u, col] of NSKYC) gr.addColorStop(u, css(col, n));
        const m = 0.2 * W;
        g.fillStyle = gr;
        g.fillRect(-m, -m, W + 2 * m, c.cy + 4 + m);
        g.fillStyle = css(NSKYC[NSKYC.length - 1][1], n);
        if (c.cy + 4 < H + m) g.fillRect(-m, c.cy + 4, W + 2 * m, H - c.cy + m);
    }
    const NSTARS = (() => { const r = P.rng('crossing/stars'); return Array.from({ length: 420 }, (_, i) => ({ az: r() * 360 - 180, el: Math.asin(0.05 + r() * 0.95) / DEG, s: 0.6 + r() * r() * 1.6, i })); })();
    // (a long lens sees a few degrees of sky: the faint stars a wide view leaves out fill it)
    const NFINE = (() => { const r = P.rng('crossing/fine-stars'); return Array.from({ length: 3200 }, (_, i) => ({ az: r() * 360 - 180, el: Math.asin(0.05 + r() * 0.95) / DEG, s: 0.45 + r() * r() * 0.7, i: 1000 + i })); })();
    function stars(g, c, t, a) {
        if (a < 0.02) return;
        const v = skyOf(c), dd = Math.floor(t * 12 + 1e-6), mx = padOf(c.name) * W + 10, my = padOf(c.name) * H + 10;
        for (const s of c.F > 2500 ? NSTARS.concat(NFINE) : NSTARS) {
            const da = ((s.az - v.yaw + 540) % 360) - 180;
            if (Math.abs(da) > 70) continue;
            const [x, y] = Sky.project(v, s.az, s.el);
            if (x < -mx || x > W + mx || y < -my || y > v.cy - 4) continue;
            const out = smooth(4, 16, s.el) * (0.35 + 0.65 * smooth(20, 90, Math.abs(((s.az - Sky.SUN + 540) % 360) - 180)));
            const tw = P.rng('ntw' + s.i + '/' + dd)() < 0.16 ? 0.35 : 1, al = a * out * tw;
            if (al < 0.04) continue;
            P.dab(g, x, y, 3.2 * s.s, 3.2 * s.s, 0, '#f4f1e6', { alpha: 0.9 * al, seed: s.i });
            if (s.s > 1.75) CelFilm.sparkle(g, x, y, 13 * s.s, t, { color: '#fff4ea', alpha: 0.7 * al, twinkle: 0.5, seed: s.i });
        }
    }

    // ------------------------------------------------------------------ the green light
    // It hangs low over the roofs, then on bar 47 sinks over the town towards the river; by bar
    // 48 it is just over the far roofs and goes down behind them; its glow lingers and fades.
    const GREEN = '#7de4b0', PALE = '#d9ffe6';
    function greenAt(t) {
        const y = t < B(47) ? 300 : t < B(48) ? lerp(300, 40, ease((t - B(47)) / (B(48) - B(47)))) : lerp(40, -120, clamp((t - B(48)) / (B(50) - B(48))));
        return { p: [LIGHT.x, y, LIGHT.z], glow: 1 - smooth(B(51), B(53) + 0.6, t) * 0.85 };
    }
    function green(g, c, t, phase) {
        const L = greenAt(twos(t)), m = c.P({ x: L.p[0], y: L.p[1], z: L.p[2] });
        if (m.depth < 10 || m.x < -900 || m.x > W + 900) return;
        const br = 1 + 0.07 * Math.sin(t * 5.2), hor = c.cy - (Math.max(0, 8 - c.eye[1]) * c.F) / m.depth;
        if (phase === 'sky') {
            // behind the roofs: its halo on the sky; once it is down, a glow from below the roofs
            const y = Math.min(m.y, hor + 6);
            P.glow(g, m.x, y, 520 * L.glow, 300 * L.glow, GREEN, 0.22 * L.glow, 'source-over');
            P.glow(g, m.x, y, 190 * br, 160 * br, GREEN, 0.32 * L.glow, 'source-over');
            if (m.y < hor + 10) {
                P.glow(g, m.x, m.y, 70 * br, 70 * br, GREEN, 0.9, 'source-over');
                P.dab(g, m.x, m.y, 14, 14, 0, PALE, { seed: 1 });
                CelFilm.sparkle(g, m.x, m.y, 92, t, { color: '#b4ffd6', rot: 0.5 + 0.2 * Math.sin(t * 1.3), twinkle: 0.35, seed: 3 });
                // the sparks it sheds as it sinks
                for (let k = 0; k < 18; k++) {
                    const tb = B(47) + k * 0.09, age = t - tb, r = P.rng('gsp' + k), life = 0.7 + r() * 0.6;
                    if (age < 0 || age > life) continue;
                    const q = c.P({ x: LIGHT.x, y: greenAt(tb).p[1], z: LIGHT.z }), k2 = 1 - age / life, sz = (2.5 + r() * 3) * k2 + 1;
                    P.dab(g, q.x + (r() - 0.5) * 30, q.y - 12 * age + (r() - 0.5) * 20, sz, sz, 0, k % 3 ? GREEN : PALE, { alpha: 0.3 + 0.7 * k2, seed: k });
                }
            }
        }
    }

    // ------------------------------------------------------------------ painting a view
    // mode 0: dusk, 1: night. The sky is left out (transparent). part: 'back' everything, or
    // the crossing's gear that stands in front of Riku ('far' A's post, 'near' C and D).
    function paintView(g, view, mode, part = 'back') {
        const c = cam(view), T = tk(g, c, mode);
        if (part === 'props') { storeFront(T, 'props'); if (VIEWS[view].dawn) crates(T); tooth(g, 'crossing/props' + mode + (DAWN ? 'd' : ''), 9); return; }
        if (part !== 'back') {
            if (view === 'bridge') {
                if (part === 'mesh') { footbridge(T, 'mesh'); return; }
                if (part !== 'near') return;
                c.nearGlows = c.nearGlows ?? { 0: [], 1: [] };
                c.nearGlows[mode] = [];
                GLOWS_TO = c.nearGlows;
                // (and what stands between us and the bridge: the overhead line east of it, alarm A)
                try { footbridge(T, 'near'); catenary(T, { east: FOOT.x1 }); alarm(T, ALARMS[0]); } finally { GLOWS_TO = null; }
                tooth(g, 'crossing/bridge-near' + mode, 9);
                return;
            }
            for (const a of ALARMS) if ((part === 'far' && a.id === 'A') || (part === 'near' && (a.id === 'C' || a.id === 'D'))) alarm(T, a);
            return;
        }
        c.glows[mode] = [];
        const kind = likeOf(view), wide = kind === 'roofs', withRoad = kind !== 'front';
        // the ground: the earth; road.js's road and its lots' ground (to the railway, and beyond it
        // to the T with our lots); ours over it (the T, the store's pavement, the grid's lanes)
        ground(T, { earth: true });
        if (withRoad) {
            roadPaint(g, c, mode, { floor: [0, RAIL.bed[1]] });
            roadPaint(g, c, mode, { floor: [RAIL.bed[0], XBAR.far] });
        }
        ground(T, { lanes: wide });
        if (wide) farTown(T);
        railway(T, { reach: wide ? 120 : 75, x0: wide ? -160 : -260, x1: wide ? 900 : 260 });
        // the night's pools of light on the ground, before anything stands on it
        if (mode && LIGHTS) pools(T);
        // everything that stands, ours and road.js's, from the farthest in
        const items = [], put = (p, draw, bias = 0) => items.push({ d: c.depth(p) + bias, first: 0, draw });
        if (withRoad) roadPaint(g, c, mode, {
            sink: (list) => {
                for (const it of list) {
                    const [x, y, z] = it.p;
                    // (not its far town where our grid stands, nor its fence along the line where the
                    // platform stands in our views)
                    if ((x === 27 || x === 40) && y === 3) continue;
                    if (Math.abs(z + 115.5) < 0.01 && Math.abs(x - (Road.HALF + 6)) < 0.01) continue;
                    items.push({ d: it.z, first: it.first, draw: it.draw });
                }
            },
        });
        const range = wide ? 330 : kind === 'crossing' ? 160 : 140;
        for (const b of LOTS) {
            const ctr = [(b.x0 + b.x1) / 2, 0, (b.z0 + b.z1) / 2];
            if (c.dist(ctr) > range && !(b.kind === 'shop' && view !== 'roofs' && Math.abs(ctr[2] + 195) < 20)) continue;
            if (c.depth(ctr) < -12) continue;
            put(ctr, () => house(T, b));
        }
        // in the view from over the roofs, the far slopes of the station road's roofs (road.js
        // paints a roof's slope to the road only: from a walker's eye nothing else of it shows)
        if (wide) for (const L of [...Road.PLAN, ...RLOTS]) { const b = slopeOf(L); if (b) { put([L.s * (b.xb + 0.4), b.h, (b.za + b.zb) / 2], () => roadSlope(T, b, false), 0.5); put([L.s * (b.xf - 0.2), b.h, (b.za + b.zb) / 2], () => roadSlope(T, b, true), -0.6); } }
        if (withRoad) for (const L of RLOTS) {
            if (L.kind === 'park') { put([L.s * (Road.HALF + 4), 0.5, (L.z0 + L.z1) / 2], () => parkLot(T, L), 1); continue; }
            if (L.kind === 'shop' && L.z1 <= XBAR.far + 0.01) continue;
            const d = rlotDims(L);
            for (const [ze, sg] of [[d.za, 1], [d.zb, -1]]) put([L.s * (d.xf + 0.6), d.h / 2, ze], () => rlotDress(T, L, ze, sg), -0.05);
            put([L.s * d.xf, 3, (d.za + d.zb) / 2], () => rlotFront(T, L), -0.4);
        }
        put([ST.px[0] + 4, 0, -115.25], () => platformEnd(T), 2);
        RPOLES.forEach((p, i) => put([Road.POLE_X, 2, p.z], () => poleDress(T, p, i), -0.3));
        if (withRoad) for (const l of SLAMPS) put(tubeOf(l), () => lampTube(T, l), -0.6);
        VENDS.forEach((v, k) => put([v.x, 0, v.z], () => vend(T, v, k), -0.3));
        for (const a of ALARMS) if (kind === 'crossing' ? a.id === 'B' : kind === 'night' || kind === 'bridge' ? a.id !== 'A' : true) put([a.x, 0, a.z], () => alarm(T, a), -0.2);
        put([-4, 0, -207], () => storeFront(T, kind === 'front' ? 'shell' : 'all'), 3);
        // (in the 'mat' view the store is behind the eye: the mat under it, and the pavement up close;
        // in the pavement's the pavement at a gull's eye)
        if (kind === 'mat') put([-8.1, 0, -205.2], () => { paveClose(T); doorMat(T); storeSpill(T); }, 50);
        if (kind === 'pave') put([c.eye[0], 0, -204], () => { paveClose(T); paveNear(T); }, 50);
        put([0, 6, RAIL.z], () => catenary(T, wide ? { masts: [-112, -62, -12.5, 37.5, 87.5, 137.5, 187.5, 237.5, 287.5, 337.5, 387.5] } : {}), 30);
        put([(FOOT.x0 + FOOT.x1) / 2, FOOT.y, (FOOT.z0 + FOOT.z1) / 2], () => footbridge(T, view === 'bridge' ? 'back' : 'all'), view === 'bridge' ? -2 : 0);
        items.sort((a, b) => b.d - a.d || b.first - a.first);
        for (const it of items) it.draw();
        tooth(g, 'crossing/' + view + mode, 9);
    }
    // Our painters for a camera not ours, of the avenue's kind (a rig camera of road.js's walk,
    // Avenue.kit.sideCam): the ground of the T and the store's pavement (drawn at once on g, with
    // the night's pools when o.lights is not false), then what stands: the grid's houses, the T's
    // shops, the store's front, the vending machines, our poles' dressing, the lamps' tubes, the
    // catenary. With o.sink(items) they are handed back instead of drawn, each
    // { p, box: [[x0, y0, z0], [x1, y1, z1]], draw(), id, first }, as Road.paint's sink does
    // (draw() paints on g; at night, with the lights or not as o.lights says). o.range (m, 200):
    // how far from the eye a house is still painted. Nothing of our own views changes with it.
    function paintFor(g, c, mode, o = {}) {
        const T = tk(g, c, mode), lights = o.lights !== false, range = o.range ?? 200, items = [];
        const withLights = (fn) => () => { const k = LIGHTS; LIGHTS = lights; try { fn(); } finally { LIGHTS = k; } };
        const shows = (box) => (c.shows ? c.shows(box) : c.depth([(box[0][0] + box[1][0]) / 2, (box[0][1] + box[1][1]) / 2, (box[0][2] + box[1][2]) / 2]) > -12);
        const put = (id, p, box, draw, first = 0) => { if (shows(box)) items.push({ id: 'crossing/' + id, p, box, draw: withLights(draw), first, z: c.depth(p) }); };
        if (o.ground !== false) withLights(() => { ground(T, { lanes: false }); if (mode && LIGHTS) pools(T); })();
        for (const b of LOTS) {
            const ctr = [(b.x0 + b.x1) / 2, 0, (b.z0 + b.z1) / 2];
            if (c.dist(ctr) > range) continue;
            const box = [[Math.min(b.x0, b.x1) - 1, 0, Math.min(b.z0, b.z1) - 1], [Math.max(b.x0, b.x1) + 1, b.h + (b.rise ?? 2) + 1, Math.max(b.z0, b.z1) + 1]];
            put('lot/' + b.id, ctr, box, () => house(T, b));
        }
        put('store', [-4, 0, -207], [[STORE.x0 - 0.5, 0, STORE.z0], [STORE.x1 + 0.5, STORE.h + 0.6, XBAR.front + 2]], () => storeFront(T, 'all'), 3);
        VENDS.forEach((v, k) => put('vend/' + k, [v.x, 0, v.z], [[v.x - 1, 0, v.z - 1], [v.x + 1, 2.2, v.z + 1]], () => vend(T, v, k)));
        RPOLES.forEach((pl, i) => put('pole/' + i, [Road.POLE_X, 2, pl.z], [[Road.POLE_X - 1.5, 0, pl.z - 0.6], [Road.POLE_X + 1.2, 11, pl.z + 0.6]], () => poleDress(T, pl, i)));
        for (const l of SLAMPS) { const tp = tubeOf(l); put('lamp/' + l.z, tp, [[tp[0] - 0.5, tp[1] - 0.3, tp[2] - 0.5], [tp[0] + 0.5, tp[1] + 0.3, tp[2] + 0.5]], () => lampTube(T, l)); }
        put('catenary', [0, 6, RAIL.z], [[c.eye[0] - 400, 0, -125.5], [c.eye[0] + 400, 8, -114.5]], () => catenary(T, {}), 30);
        put('footbridge', [(FOOT.x0 + FOOT.x1) / 2, FOOT.y, (FOOT.z0 + FOOT.z1) / 2], [[FOOT.x0 - FOOT.land - FOOT.run, 0, FOOT.z0], [FOOT.x1, FOOT.y + FOOT.rail + 0.5, FOOT.z1]], () => footbridge(T, 'all'));
        // (the T's west corner, which road.js does not paint: the coin parking)
        if (PARK) { const H0 = Road.HALF, xa = PARK.s * H0, xb = PARK.s * (H0 + 8.6); put('park', [PARK.s * (H0 + 4), 0.5, (PARK.z0 + PARK.z1) / 2], [[Math.min(xa, xb), 0, PARK.z1], [Math.max(xa, xb), 4, PARK.z0]], () => parkLot(T, PARK), 1); }
        if (o.sink) { o.sink(items.map(({ z, ...it }) => it)); return; }
        items.sort((a, b) => b.z - a.z || b.first - a.first);
        for (const it of items) it.draw();
    }
    // a street lamp's tube under its cover (road.js paints the pole, its arm and the cover): the
    // tube green-white, its halo, a star on it at night
    function lampTube(T, l) {
        const p = tubeOf(l);
        if (!T.on(p, 200)) return;
        T.L3([p[0] - 0.24, p[1], p[2]], [p[0] + 0.24, p[1], p[2]], T.mode ? TUBE : T.L('#d9ddd6', [0, -1, 0], p, 1.1), 0.05, { seed: 'tube' + l.z, max: 6 });
        T.halo(p, 2.4, LAMPC, T.mode ? 0.34 : 0.08, { sy: 0.75, seed: 300 + l.i });
        T.halo(p, 0.75, TUBE, T.mode ? 0.55 : 0.18, { star: T.mode ? 1 : 0, seed: 320 + l.i });
    }
    // the lamps' pools, the store's, the vending machines': light laid on the ground as shapes of
    // their own, a few soft-edged bands one inside the other, brightest under the light (painted
    // only into the night painting made with its lights: painting())
    const POOLC = tgt('#9cb050'), POOLW = tgt('#b4c060');
    function pools(T) {
        const { c, g } = T;
        const band = (pts, col, a, blur) => { const q = boxed(c.poly(pts)); if (q.length < 3) return; P.soft(g, blur, (gg) => { P.path(gg, q); gg.fillStyle = css(col, a); gg.fill(); }, { op: 'screen' }); };
        const pool = (x, z, R, col, a, sz = 1.1) => {
            const m = c.P({ x, y: 0, z });
            if (m.depth < 0.5) return;
            for (const [k, al] of [[1, 0.3], [0.74, 0.42], [0.5, 0.55], [0.28, 0.7]]) {
                const ring = Array.from({ length: 40 }, (_, i) => [x + Math.cos((i / 40) * 6.283) * R * k, 0.03, z + Math.sin((i / 40) * 6.283) * R * k * sz]);
                band(ring, col, a * al, Math.max(1.5, R * k * m.s * 0.1));
            }
        };
        for (const l of SLAMPS) { const [x, , z] = tubeOf(l); pool(x - 0.6, z, 4.6, POOLC, 0.6); pool(x - 0.3, z, 1.9, POOLW, 0.4); }
        for (const v of VENDS) pool(v.x + v.face[0] * 1.1, v.z + v.face[2] * 1.1, 1.7, '#e3f0ec', 0.34);
        if (PARK) pool(PARK.s * (Road.HALF + 2.4), PARK.z1 + 2.4, 3.2, POOLC, 0.45, 1.2);
        // the store's white light out of its window wall, across its pavement and the road at the T
        // to the far kerb (what pulls him there): a fan from the glass, brightest at the glass
        const zg = XBAR.front + 0.1, xa = STORE.x0 + 0.6, xb = STORE.x1 - 0.4;
        for (const [reach, sp, al] of [[11.5, 3.4, 0.16], [8.5, 2.4, 0.2], [5.6, 1.5, 0.26], [3.0, 0.7, 0.32]]) {
            const fan = [[xa, 0.03, zg], [xb, 0.03, zg], [xb + sp, 0.03, zg + reach], [xa - sp, 0.03, zg + reach]];
            const m = c.P({ x: (xa + xb) / 2, y: 0, z: zg + reach / 2 });
            if (m.depth > 0.5) band(fan, STOREC, al, Math.max(2, reach * m.s * 0.06));
        }
        pool(ST.top + 0.4, ST.plat[1] - 1.15, 3, POOLC, 0.3);
    }
    function tooth(g, seed, amp) {
        const cv = g.canvas, t = document.createElement('canvas');
        t.width = cv.width;
        t.height = cv.height;
        const tg = t.getContext('2d');
        P.mottle(tg, seed, { amp, k: GK ?? cv.width / W });
        tg.globalCompositeOperation = 'destination-in';
        tg.drawImage(cv, 0, 0);
        g.save();
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.globalCompositeOperation = 'soft-light';
        g.drawImage(t, 0, 0);
        g.restore();
    }
    // (the frame, and the margin round it of a view the lead moves: PAD)
    const boxOf = (view) => { const p = padOf(view); return { x: -p * W, y: -p * H, w: W * (1 + 2 * p), h: H * (1 + 2 * p) }; };
    // the scale of the painting being made (its canvas is wider than the frame where it has a margin)
    let GK = null;
    // (a night painting is made twice, without its lights and with them: the first is graded and
    // what the lights add, the second less the first, is laid over it as light: nightGrade())
    const painting = (env, view, mode, part = 'back') => Motion.sprite('crossing/' + view + '/' + part + '/' + mode, boxOf(view), env.k, (gg) => {
        GK = env.k;
        // (a morning painting: made with the dusk's light and the sun, then turned to morning)
        if (mode === 'd') {
            const was = DAWN;
            DAWN = true;
            try { shutWhile(() => paintView(gg, view, 0, part)); P.gouache(gg, 1); dawnGrade(gg); } finally { DAWN = was; GK = null; }
            return;
        }
        try {
            const range = view === 'front' ? [100, 180] : undefined;
            if (!mode || part !== 'back') { paintView(gg, view, mode, part); P.gouache(gg, 1); if (mode) nightGrade(gg, range); return; }
            const lc = document.createElement('canvas');
            lc.width = gg.canvas.width; lc.height = gg.canvas.height;
            const lg = lc.getContext('2d');
            lg.setTransform(gg.getTransform());
            LIGHTS = false;
            try { paintView(gg, view, mode, part); } finally { LIGHTS = true; }
            P.gouache(gg, 1);
            paintView(lg, view, mode, part);
            P.gouache(lg, 1);
            nightGrade(gg, range, lg);
        } finally { GK = null; }
    });
    // lay a painting at dusk and at night as the clock says
    function lay(g, env, view, n, part = 'back') {
        if (VIEWS[view].dawn) { painting(env, view, 'd', part).draw(g); return; }
        if (n < 0.998) painting(env, view, 0, part).draw(g);
        if (n > 0.002) { g.save(); g.globalAlpha = n < 0.998 ? n : 1; painting(env, view, 1, part).draw(g); g.restore(); }
    }
    // (the halos of a view's lamps, laid live over its painting; which 'near': those of its near layer)
    let GLOWS_TO = null;
    function halos(g, c, n, which) {
        const set = which === 'near' ? c.nearGlows : c.glows;
        if (!set) return;
        for (const [mode, k] of [[0, 1 - n], [1, n]]) {
            if (k < 0.01) continue;
            for (const h of set[mode]) {
                P.glow(g, h.x, h.y, h.rx, h.ry, h.col, h.a * k, 'screen');
                if (h.star && h.rx > 3) CelFilm.sparkle(g, h.x, h.y, Math.min(160, h.rx * 4), 0, { color: '#fffbe8', alpha: 0.35 * k, twinkle: 0, seed: h.seed });
            }
        }
    }

    // ------------------------------------------------------------------ the crossing at work
    // the warning runs from before bar 49 till the train is gone; the lamps change on the beat;
    // the arms come down over bar 49 (a little bounce at the bottom) and rise after the train
    const BEAT = () => (B(50) - B(49)) / 4;
    // A run of the crossing: when the lamps blink (w0…w1, turn about on the beat from ph), when the
    // arms come down (d0…d1) and go up again (u0…u1). The film's own (bars 49–51), or one for a
    // train given by o.train.at: the solo's last train past the barrier (at: its nose at the two
    // of them; the arms long down, up again after its tail) or, o.dawn, the outro's first train
    // (at: its nose into the frame; the arms come down as the shot opens, just before it)
    const SOLO = { speed: 36 };
    function runOf(o = {}) {
        const at = o.train?.at;
        if (at == null) return { w0: B(49) - 0.6, w1: B(51) + 0.25, d0: B(49) + 0.2, d1: B(49) + 1.15, u0: B(51) + 0.45, u1: B(51) + 1.7, ph: B(49) };
        const v = o.train.speed ?? (o.dawn ? TR.speed : SOLO.speed), cars = o.train.cars ?? TR.cars, pass = (cars * TR.car + (cars - 1) * TR.gap + (o.dawn ? 24 : 6)) / v;
        const lead = o.dawn ? 1.05 : 6;
        return { w0: at - lead - 0.45, w1: at + pass + 0.5, d0: at - lead, d1: at - lead + 0.95, u0: at + pass + 0.7, u1: at + pass + 1.95, ph: at - lead - 0.45 };
    }
    const warn = (t, o) => { const r = runOf(o); return t > r.w0 && t < r.w1; };
    const phaseOf = (t, o) => Math.floor((twos(t) - runOf(o).ph) / BEAT() + 100) % 2;
    function armDeg(t, o) {
        const { d0, d1, u0, u1 } = runOf(o);
        if (t < d0) return 90;
        if (t < d1) { const u = (t - d0) / (d1 - d0); return 90 * (1 - ease(u)); }
        if (t < u0) { const k = t - d1; return Math.max(0, 3.5 * Math.exp(-k * 5) * Math.sin(k * 18)); }
        return 90 * ease((t - u0) / (u1 - u0));
    }
    function signal(g, c, a, t, n, o) {
        if (!warn(t, o)) return;
        const T = tk(g, c, 1, true), ph = phaseOf(t, o), fz = c.eye[2] < a.z ? -1 : 1;
        for (const sd of [-1, 1]) {
            if ((sd < 0) !== (ph === 0)) continue;
            const p = [a.x + sd * 0.32, LAMPY, a.z + fz * 0.14], m = c.P({ x: p[0], y: p[1], z: p[2] });
            if (m.depth < 0.5) continue;
            const R = 0.135 * m.s;
            P.dab(g, m.x, m.y, R * 2, R * 2, 0, '#ff5a40', { seed: a.id + sd });
            P.dab(g, m.x - R * 0.2, m.y - R * 0.2, R * 1.1, R * 1.1, 0, '#ffd0b0', { seed: a.id + sd + 1, alpha: 0.9 });
            P.glow(g, m.x, m.y, R * 9, R * 9, '#ff4a30', DAWN ? 0.22 : 0.55, 'screen');
            P.glow(g, m.x, m.y, R * 3, R * 3, '#ff9a70', DAWN ? 0.4 : 0.7, 'screen');
            if (R > 4 && !DAWN) CelFilm.sparkle(g, m.x, m.y, R * 7, t, { color: '#ffb8a0', alpha: 0.7, twinkle: 0.2, seed: a.id.charCodeAt(0) + sd });
        }
        // the arrow pointing the way the train runs (towards −x)
        const m2 = c.P({ x: a.x - 0.14, y: 2.13, z: a.z + fz * 0.115 });
        if (m2.depth > 0.5) P.dab(g, m2.x, m2.y, 0.16 * m2.s, 0.1 * m2.s, 0, '#ff7a3a', { seed: a.id + 'ar', alpha: ph ? 0.95 : 0.8 });
    }
    // which of an alarm's two lamps is lit (−1, 1), or 0 when they are not blinking
    const litSide = (t, o) => (warn(t, o) ? (phaseOf(t, o) === 0 ? -1 : 1) : 0);
    // (ao: the arm's own options: dz its offset from the post towards +z, train its light on it)
    function arms(g, c, t, ids, o, ao = {}) {
        const T = tk(g, c, 1, true), deg = armDeg(twos(t), o), sd = litSide(t, o);
        for (const a of ALARMS) if (ids.includes(a.id)) arm(T, a, deg, { ...ao, red: sd ? (sd === a.arm ? 1 : 0.55) : 0 });
    }
    // the lit lamps' red on the ground while they blink: a pool on the road and the deck under
    // each alarm, glints along the rails' heads near it (drawn over the painting, under the train)
    function redGround(g, c, t, ids, o) {
        const sd = litSide(t, o);
        if (!sd) return;
        for (const a of ALARMS) {
            if (!ids.includes(a.id)) continue;
            const lx = a.x + sd * 0.32, fz = c.eye[2] < a.z ? -1 : 1, m = c.P({ x: lx, y: LAMPY, z: a.z });
            if (m.depth < 0.5) continue;
            for (const [R, al] of [[3.2, 0.16], [2.0, 0.2], [1.0, 0.24]]) {
                const ring = Array.from({ length: 32 }, (_, i) => [lx + Math.cos((i / 32) * 6.283) * R, 0.03, a.z + fz * 0.8 + Math.sin((i / 32) * 6.283) * R * 1.2]);
                const q = boxed(c.poly(ring));
                if (q.length > 2) P.soft(g, Math.max(2, R * m.s * 0.12), (gg) => { P.path(gg, q); gg.fillStyle = css(LAMPR, al); gg.fill(); }, { op: 'screen' });
            }
            g.save();
            g.globalCompositeOperation = 'screen';
            for (const tz of RAIL.track) for (const dz of [-RAIL.half, RAIL.half]) {
                const z = tz + dz;
                if (Math.abs(z - a.z) > 7) continue;
                const k = Math.exp(-Math.abs(z - a.z) / 4);
                for (const [x0, x1, al] of [[lx - 2.4, lx + 2.4, 0.35], [lx - 1, lx + 1, 0.6]]) {
                    const pa = c.pt([x0, RAIL.top + 0.01, z]), pb = c.pt([x1, RAIL.top + 0.01, z]);
                    P.rule(g, pa, pb, '#ff6a4a', Math.max(1, 0.03 * c.P({ x: lx, y: 0, z }).s), { seed: 'rg' + a.id + z, alpha: al * k });
                }
            }
            g.restore();
        }
    }

    // ------------------------------------------------------------------ the train
    // A suburban commuter train of our own: four 20 m cars, ivory over a deep teal with a red
    // line between, three doors a side, long seats inside. It only passes in the crossing view,
    // whose camera looks square at it (yaw 0), so each side of a car is a flat plane facing
    // the lens: painted once as a sprite in metres at that plane's scale and only slid along.
    // The near side has its windows cut out; through them the far wall from inside (seats,
    // people, straps, its own windows cut out onto the night and Riku behind); the end faces
    // and the cab are drawn live in perspective. It moves on twos, 5.25 m a drawing.
    const TR = { car: 20, gap: 1, cars: 4, half: 1.4, y0: 1.0, side: 3.72, eave: 3.94, speed: 63, top: 4.55 };
    const ZN = RAIL.track[1] - TR.half, ZFO = RAIL.track[1] + TR.half, ZFI = ZFO - 0.07;   // near side, far side outside / inside
    // Three doors and three wide windows a side. The train is phase-locked so that a gap between
    // cars crosses the line from the eye to Riku every fourth drawing; on the three drawings
    // between, that line falls 4.75, 10.0 and 15.25 m along a car (GLIMPSE), so a window stands
    // on each of them, both sides, with no one sitting in it: he is glimpsed through the car.
    const DOORS = [[2.3, 3.6], [6.6, 7.9], [11.85, 13.15]];
    const WINS = [[4.0, 5.6], [9.2, 10.8], [14.45, 16.05]], ENDW = [0.5, 1.9];
    const GLIMPSE = [4.75, 10.0, 15.25];
    const SILL = 1.95, WTOP = 2.85, SASH = 2.64, DWIN = [1.98, 2.86];
    const IVORY = pc('#ece4d0'), TEAL = pc('#2c6a70'), TRED = pc('#c8543e'), TROOF = pc('#7a7d80');
    const TLIGHT = pc('#eef4e0');
    // the windows of a car of a kind: [u0, u1, y0, y1, cut (a hole) ]
    function carWindows(kind) {
        const out = [];
        for (const [a, b] of WINS) out.push([a, b, SILL, WTOP, 1]);
        if (kind !== 'cab') out.push([ENDW[0], ENDW[1], SILL, WTOP, 1]);
        if (kind !== 'tail') out.push([17.5, 19.3, SILL, WTOP, 1]);
        for (const [a, b] of DOORS) { const m = (a + b) / 2; out.push([a + 0.11, m - 0.09, DWIN[0], DWIN[1], 1], [m + 0.09, b - 0.11, DWIN[0], DWIN[1], 1]); }
        if (kind === 'cab') out.push([0.45, 1.35, 2.0, 2.86, 0], [1.62, 2.2, 2.05, 2.86, 0]);
        if (kind === 'tail') out.push([18.65, 19.55, 2.0, 2.86, 0], [17.8, 18.38, 2.05, 2.86, 0]);
        return out;
    }
    const rrect = (g, x0, y0, x1, y1, r) => {
        g.beginPath();
        g.moveTo(x0 + r, y0);
        g.arcTo(x1, y0, x1, y1, r);
        g.arcTo(x1, y1, x0, y1, r);
        g.arcTo(x0, y1, x0, y0, r);
        g.arcTo(x0, y0, x1, y0, r);
        g.closePath();
    };
    // the near side of a car, painted in its own frame: X = u·px, Y = (TR.top − y)·px
    function paintSide(g, kind, px, c) {
        const X = (u) => u * px, Y = (y) => (TR.top - y) * px, n = [0, 0, -1], p = [c.eye[0], 2, ZN];
        const L = (col, k = 1) => lit(c, DAWN ? 0 : 1, col, n, p, k * 1.2, 0.45);
        const seed = 'tr/' + kind, r = P.rng(seed);
        const quad = (u0, u1, y0, y1) => [[X(u0), Y(y1)], [X(u1), Y(y1)], [X(u1), Y(y0)], [X(u0), Y(y0)]];
        // the roof's things that peek over the eaves: the air conditioners, the ventilators
        for (const u of kind === 'mid' ? [3.5, 10, 16.5] : [5, 15]) {
            P.area(g, [[X(u - 1.3), Y(TR.eave)], [X(u - 1.15), Y(4.32)], [X(u + 1.15), Y(4.32)], [X(u + 1.3), Y(TR.eave)]], L('#9a9c98', 0.8), { seed: seed + 'ac' + u, flat: true, wob: 0.3 });
            P.rule(g, [X(u - 1.15), Y(4.31)], [X(u + 1.15), Y(4.31)], L('#e4e6de', 1.4), 0.02 * px, { seed: seed + 'act' + u, alpha: 0.8 });
            for (let k = -4; k <= 4; k++) P.rule(g, [X(u + k * 0.24), Y(TR.eave + 0.05)], [X(u + k * 0.24), Y(4.25)], L('#4a4e52'), 0.012 * px, { seed: seed + 'acl' + u + k, alpha: 0.6 });
        }
        for (let u = 1.2; u < 19.5; u += 2.4) if (!(kind === 'mid' ? [3.5, 10, 16.5] : [5, 15]).some((v) => Math.abs(v - u) < 1.6)) P.area(g, [[X(u - 0.3), Y(TR.eave - 0.02)], [X(u - 0.24), Y(TR.eave + 0.1)], [X(u + 0.24), Y(TR.eave + 0.1)], [X(u + 0.3), Y(TR.eave - 0.02)]], L('#7f8380', 0.8), { seed: seed + 'vt' + u, flat: true, wob: 0.2 });
        // the body: ivory over teal, the red line, the eaves
        P.area(g, quad(0, TR.car, TR.y0, TR.side), L(IVORY), { seed: seed + 'b', flat: false, wob: 0, drift: 0.025, dir: 0, streak: 0.6, len: 260 });
        P.area(g, quad(0, TR.car, TR.y0, 1.8), L(TEAL), { seed: seed + 't', flat: false, wob: 0, drift: 0.03, dir: 0, streak: 0.6, len: 260 });
        P.area(g, quad(0, TR.car, 1.8, 1.86), L(TRED, 1.1), { seed: seed + 'r', flat: true, wob: 0 });
        P.area(g, quad(0, TR.car, TR.side, TR.eave), L(TROOF, 0.75), { seed: seed + 'e', flat: true, wob: 0 });
        P.rule(g, [X(0), Y(TR.side)], [X(TR.car), Y(TR.side)], L('#c9ccc6', 1.1), 0.035 * px, { seed: seed + 'gt', dry: 0.15 });
        P.rule(g, [X(0), Y(TR.side + 0.03)], [X(TR.car), Y(TR.side + 0.03)], L('#3a3d42'), 0.02 * px, { seed: seed + 'gt2', alpha: 0.8 });
        // the curve of the skirt catches the lamps; the body's ends are rounded posts
        P.rule(g, [X(0), Y(1.12)], [X(TR.car), Y(1.12)], L('#7fb0b2', 1.15), 0.05 * px, { seed: seed + 'hl', alpha: 0.55, dry: 0.4 });
        P.veil(g, quad(0, TR.car, TR.y0, 1.25), [0, Y(1.25)], [0, Y(TR.y0)], '#0c1218', 0, 0.45);
        P.veil(g, quad(0, TR.car, 3.3, TR.side), [0, Y(3.3)], [0, Y(TR.side)], '#f4f0e4', 0, 0.12);
        for (const u of [0.12, TR.car - 0.12]) P.rule(g, [X(u), Y(TR.y0)], [X(u), Y(TR.side)], L('#2a2d33'), 0.025 * px, { seed: seed + 'cp' + u, alpha: 0.7 });
        // the doors: their leaves, the seam, the step; the windows in them cut below
        for (const [a, b] of DOORS) {
            const m = (a + b) / 2;
            P.area(g, quad(a, b, TR.y0 + 0.04, 3.08), L(IVORY, 0.94), { seed: seed + 'dr' + a, flat: true, wob: 0 });
            P.area(g, quad(a, b, TR.y0 + 0.04, 1.8), L(TEAL, 0.94), { seed: seed + 'drt' + a, flat: true, wob: 0 });
            P.area(g, quad(a, b, 1.8, 1.86), L(TRED, 1.05), { seed: seed + 'drr' + a, flat: true, wob: 0 });
            for (const u of [a, b]) P.rule(g, [X(u), Y(TR.y0 + 0.04)], [X(u), Y(3.08)], '#15181c', 0.03 * px, { seed: seed + 'ds' + u, alpha: 0.9 });
            P.rule(g, [X(a), Y(3.08)], [X(b), Y(3.08)], '#15181c', 0.03 * px, { seed: seed + 'dt' + a, alpha: 0.9 });
            P.rule(g, [X(m), Y(TR.y0 + 0.04)], [X(m), Y(3.08)], '#101316', 0.035 * px, { seed: seed + 'dm' + a });
            P.area(g, quad(a + 0.05, b - 0.05, 3.1, 3.2), L('#9aa09c', 0.9), { seed: seed + 'drp' + a, flat: true, wob: 0 });
            P.area(g, quad(a - 0.05, b + 0.05, 0.9, TR.y0 + 0.04), L('#4a4e54', 0.8), { seed: seed + 'stp' + a, flat: true, wob: 0 });
        }
        // the body's panels: the seams welded down it beside the doors and between the windows,
        // the belt and the letterboard's rows of rivets, the doors' rubber seals; the destination
        // in its lit box over the middle door's window
        const inDoor = (u) => DOORS.some(([a, b]) => u > a - 0.04 && u < b + 0.04);
        const seams = [0.35, 19.65, ...DOORS.flatMap(([a, b]) => [a - 0.28, b + 0.28]), ...WINS.map(([a]) => a - 0.18), ...WINS.map(([, b]) => b + 0.18)];
        for (const u of seams) {
            P.rule(g, [X(u), Y(TR.y0 + 0.06)], [X(u), Y(TR.side - 0.04)], L('#262a30', 0.9), 0.012 * px, { seed: seed + 'sm' + u, alpha: 0.55, dry: 0.2 });
            P.rule(g, [X(u + 0.018), Y(TR.y0 + 0.06)], [X(u + 0.018), Y(TR.side - 0.04)], L('#f6f2e4', 1.3), 0.008 * px, { seed: seed + 'sml' + u, alpha: 0.35, dry: 0.3 });
        }
        for (const y of [SILL - 0.1, WTOP + 0.14]) {
            P.rule(g, [X(0.15), Y(y + 0.04)], [X(TR.car - 0.15), Y(y + 0.04)], L('#2c3036', 0.9), 0.01 * px, { seed: seed + 'bl' + y, alpha: 0.45 });
            for (let u = 0.3; u < TR.car - 0.2; u += 0.16) if (!inDoor(u)) {
                P.dab(g, X(u), Y(y), 0.011 * px, 0.011 * px, 0, L('#3a3e44', 0.9), { seed: seed + 'rv' + y + u.toFixed(2), alpha: 0.75 });
                P.dab(g, X(u - 0.003), Y(y + 0.004), 0.005 * px, 0.005 * px, 0, L('#fbf8ee', 1.4), { seed: seed + 'rvl' + y + u.toFixed(2), alpha: 0.6 });
            }
        }
        for (let u = 0.3; u < TR.car - 0.2; u += 0.16) if (!inDoor(u)) P.dab(g, X(u), Y(TR.y0 + 0.1), 0.011 * px, 0.011 * px, 0, L('#1c2026'), { seed: seed + 'rb' + u.toFixed(2), alpha: 0.6 });
        for (const [a, b] of DOORS) {
            const m = (a + b) / 2;
            for (const [u0, u1] of [[a + 0.03, m - 0.02], [m + 0.02, b - 0.03]]) { rrect(g, X(u0), Y(3.05), X(u1), Y(TR.y0 + 0.07), 0.03 * px); g.strokeStyle = css(L('#3c4046', 0.9), 0.75); g.lineWidth = 0.014 * px; g.stroke(); }
        }
        {
            const u0 = (DOORS[1][0] + DOORS[1][1]) / 2 - 0.5, u1 = u0 + 1.0;
            P.area(g, quad(u0 - 0.04, u1 + 0.04, 3.16, 3.48), L('#3a3e44', 0.9), { seed: seed + 'dsf', flat: true, wob: 0.15 });
            P.area(g, quad(u0, u1, 3.2, 3.44), pc('#f6f6ea'), { seed: seed + 'ds', flat: true, wob: 0.1 });
            P.area(g, quad(u0, u0 + 0.36, 3.2, 3.44), pc('#c8343a'), { seed: seed + 'dsr', flat: true, wob: 0.1 });
            P.letter(g, 'カイソク', (i) => ({ o: [X(u0 + 0.025) + i * 0.083 * px, Y(3.41)], u: [0.075 * px, 0], v: [0, 0.17 * px] }), { col: '#fbf6ea', w: 0.012 * px, seed: seed + 'dst' });
            P.letter(g, 'ミナト', (i) => ({ o: [X(u0 + 0.42) + i * 0.17 * px, Y(3.41)], u: [0.15 * px, 0], v: [0, 0.17 * px] }), { col: '#22232a', w: 0.016 * px, seed: seed + 'dsn' });
        }
        // the doors' frames: a pressed steel lip round each opening, lit along its top and its
        // lamp side; the grab rails at the car's ends, chrome on stand-offs
        for (const [a, b] of DOORS) {
            P.rule(g, [X(a - 0.06), Y(3.14)], [X(b + 0.06), Y(3.14)], L('#f4f0e2', 1.35), 0.02 * px, { seed: seed + 'dfl' + a, alpha: 0.75 });
            for (const [u, k] of [[a - 0.06, 1.3], [b + 0.06, 0.8]]) P.rule(g, [X(u), Y(TR.y0 + 0.04)], [X(u), Y(3.14)], L(k > 1 ? '#f4f0e2' : '#3a3e44', k), 0.016 * px, { seed: seed + 'dfs' + u, alpha: 0.7 });
        }
        for (const u of [0.24, TR.car - 0.24]) {
            if ((kind === 'cab' && u < 1) || (kind === 'tail' && u > 19)) continue;
            P.rule(g, [X(u), Y(1.15)], [X(u), Y(2.05)], L('#2a2d33'), 0.035 * px, { seed: seed + 'grs' + u, alpha: 0.6 });
            P.rule(g, [X(u - 0.012), Y(1.15)], [X(u - 0.012), Y(2.05)], L('#e8ecea', 1.5), 0.022 * px, { seed: seed + 'gr' + u, alpha: 0.95 });
            for (const y of [1.18, 2.02]) P.dab(g, X(u), Y(y), 0.03 * px, 0.025 * px, 0, L('#8a9096', 1.2), { seed: seed + 'grb' + u + y });
        }
        // the emblem, a gull over a wave in a ring; the car's number
        {
            const u = kind === 'tail' ? 6.8 : 13.2, cx = X(u), cy = Y(1.42), R = 0.2 * px;
            g.save();
            g.strokeStyle = css(L('#e6e2d2', 1.3), 0.9);
            g.lineWidth = 0.025 * px;
            g.beginPath(); g.arc(cx, cy, R, 0, 6.283); g.stroke();
            g.beginPath(); g.moveTo(cx - R * 0.6, cy - R * 0.05); g.quadraticCurveTo(cx - R * 0.3, cy - R * 0.45, cx, cy - R * 0.05); g.quadraticCurveTo(cx + R * 0.3, cy - R * 0.45, cx + R * 0.6, cy - R * 0.05); g.stroke();
            g.beginPath(); g.moveTo(cx - R * 0.7, cy + R * 0.4); g.bezierCurveTo(cx - R * 0.35, cy + R * 0.15, cx - R * 0.1, cy + R * 0.65, cx + R * 0.2, cy + R * 0.35); g.quadraticCurveTo(cx + R * 0.45, cy + R * 0.15, cx + R * 0.7, cy + R * 0.4); g.stroke();
            g.restore();
            const num = (kind === 'mid' ? 'モハ' : 'クハ') + (kind === 'mid' ? '7' + (110 + r() * 80 | 0) : '7' + (10 + r() * 60 | 0)), nn = [...num].length, cw = 0.11 * px;
            P.letter(g, num, (i) => ({ o: [X(kind === 'tail' ? 17.0 : 2.45) + i * cw * 1.15, Y(1.62)], u: [cw, 0], v: [0, cw * 1.2] }), { col: L('#ecebe0', 1.3), w: 0.012 * px, seed: seed + 'num', alpha: 0.9 });
            void nn;
        }
        // grime run down from the windows' corners
        for (const [a, b, y0, , cut] of carWindows(kind)) {
            if (!cut || y0 > 1.99) { for (const u of [a + 0.05, b - 0.05]) if (r() < 0.7) P.rule(g, [X(u), Y(y0 - 0.02)], [X(u + (r() - 0.5) * 0.05), Y(y0 - 0.2 - r() * 0.25)], '#2a2620', 0.02 * px, { seed: seed + 'gr' + u, alpha: 0.18 + r() * 0.12, taper: 1 }); }
        }
        // the underframe: shade, the bogies with their wheels, the boxes of the equipment
        P.veil(g, quad(0.2, TR.car - 0.2, 0.25, TR.y0), [0, Y(TR.y0)], [0, Y(0.25)], '#0b0e14', 0.8, 0.45);
        // (the equipment's boxes in lighter blue-greys, their lids' edges and handles, the conduits
        // between them: picked out of the dark by the lamps and the alarm's red)
        for (const [a, b, y0] of [[5.0, 8.4, 0.42], [9.0, 11.6, 0.5], [12.1, 14.8, 0.46]]) {
            P.area(g, quad(a, b, y0, TR.y0 - 0.02), L('#6a727c', 1.05), { seed: seed + 'eq' + a, flat: false, wob: 0.3, drift: 0.04 });
            P.rule(g, [X(a + 0.05), Y(TR.y0 - 0.05)], [X(b - 0.05), Y(TR.y0 - 0.05)], L('#c4cace', 1.4), 0.015 * px, { seed: seed + 'eqt' + a, alpha: 0.7 });
            P.rule(g, [X(a + 0.1), Y(y0 + 0.08)], [X(b - 0.1), Y(y0 + 0.08)], L('#9aa2a8', 1.2), 0.02 * px, { seed: seed + 'eql' + a, alpha: 0.6 });
            for (let u = a + 0.5; u < b - 0.2; u += 0.9) {
                P.area(g, quad(u, u + 0.32, y0 + 0.18, y0 + 0.36), L('#8a929a', 1.1), { seed: seed + 'eqd' + u, flat: true, wob: 0.2 });
                P.rule(g, [X(u + 0.08), Y(y0 + 0.27)], [X(u + 0.24), Y(y0 + 0.27)], L('#22252a'), 0.02 * px, { seed: seed + 'eqh' + u, alpha: 0.8 });
            }
            for (const u of [a, b]) P.rule(g, [X(u), Y(y0 + 0.05)], [X(u), Y(TR.y0 - 0.03)], L('#2a2e34'), 0.02 * px, { seed: seed + 'eqs' + u, alpha: 0.8 });
        }
        for (const [a, b, y] of [[3.6, 5.0, 0.78], [8.4, 9.0, 0.82], [11.6, 12.1, 0.8], [14.8, 16.4, 0.76]]) P.rule(g, [X(a), Y(y)], [X(b), Y(y)], L('#8a9298', 1.1), 0.03 * px, { seed: seed + 'cd' + a, alpha: 0.75 });
        // the bogies: the wheels behind, the brake blocks on their treads, the cast side frame over
        // them, the axle boxes in its jaws with their coil springs, the air spring under the
        // bolster, the brake cylinder; the rail's light on the flanges
        for (const bu of [2.5, 17.5]) {
            for (const du of [-1.05, 1.05]) {
                const wx = X(bu + du), wy = Y(0.6), R = 0.43 * px;
                g.fillStyle = css(L('#3a3e45', 1.1)); g.beginPath(); g.arc(wx, wy, R, 0, 6.283); g.fill();
                g.fillStyle = css(L('#5a6068', 1.2)); g.beginPath(); g.arc(wx, wy, R * 0.8, 0, 6.283); g.fill();
                g.strokeStyle = css(L('#2a2d32')); g.lineWidth = 0.025 * px; g.beginPath(); g.arc(wx, wy, R * 0.55, 0, 6.283); g.stroke();
                g.strokeStyle = css(L('#2a2d32')); g.lineWidth = 0.02 * px; g.beginPath(); g.arc(wx, wy, R * 0.8, 0, 6.283); g.stroke();
                g.strokeStyle = css(L('#c4cacb', 1.4), 0.8); g.lineWidth = 0.018 * px; g.beginPath(); g.arc(wx, wy, R * 0.9, Math.PI * 1.15, Math.PI * 1.6); g.stroke();
                P.dab(g, wx, wy + R * 0.98, 0.05 * px, 0.015 * px, 0, pc('#e8eef0'), { seed: seed + 'wc' + bu + du, alpha: 0.85 });
                for (const sd of [-1, 1]) P.area(g, quad(bu + du + sd * 0.42, bu + du + sd * 0.5, 0.42, 0.78), L('#2a2d32'), { seed: seed + 'bs' + bu + du + sd, flat: true, wob: 0.15 });
            }
            const fr = L('#4a5058', 1.1), frL = L('#a8aeb4', 1.4);
            P.area(g, [[X(bu - 1.5), Y(0.82)], [X(bu + 1.5), Y(0.82)], [X(bu + 1.45), Y(0.68)], [X(bu + 0.6), Y(0.62)], [X(bu + 0.45), Y(0.46)], [X(bu - 0.45), Y(0.46)], [X(bu - 0.6), Y(0.62)], [X(bu - 1.45), Y(0.68)]], fr, { seed: seed + 'bf' + bu, flat: true, wob: 0.2 });
            P.rule(g, [X(bu - 1.48), Y(0.815)], [X(bu + 1.48), Y(0.815)], frL, 0.015 * px, { seed: seed + 'bfl' + bu, alpha: 0.6 });
            P.rule(g, [X(bu - 0.45), Y(0.47)], [X(bu + 0.45), Y(0.47)], frL, 0.012 * px, { seed: seed + 'bfb' + bu, alpha: 0.5 });
            for (const du of [-1.05, 1.05]) {
                const ax = bu + du;
                P.area(g, quad(ax - 0.16, ax + 0.16, 0.48, 0.72), L('#62686f', 1.15), { seed: seed + 'ab' + ax, flat: true, wob: 0.15 });
                P.dab(g, X(ax), Y(0.6), 0.07 * px, 0.07 * px, 0, L('#c9a640', 0.9), { seed: seed + 'ax' + ax });
                // the coil spring on the axle box, its turns
                P.area(g, quad(ax - 0.1, ax + 0.1, 0.72, 0.92), L('#2a2d32'), { seed: seed + 'spb' + ax, flat: true, wob: 0.1 });
                for (let y = 0.74; y < 0.91; y += 0.04) P.rule(g, [X(ax - 0.1), Y(y)], [X(ax + 0.1), Y(y + 0.02)], L('#b8bec4', 1.4), 0.014 * px, { seed: seed + 'spt' + ax + y.toFixed(2), alpha: 0.85 });
            }
            P.area(g, quad(bu - 0.4, bu + 0.4, 0.82, 0.98), L('#1e2024'), { seed: seed + 'air' + bu, flat: false, wob: 0.3 });
            P.rule(g, [X(bu - 0.36), Y(0.95)], [X(bu + 0.36), Y(0.95)], L('#5a6068', 1.2), 0.012 * px, { seed: seed + 'airl' + bu, alpha: 0.6 });
            P.area(g, quad(bu + 0.55, bu + 0.85, 0.5, 0.66), L('#3a3e44'), { seed: seed + 'bc' + bu, flat: true, wob: 0.15 });
        }
        // the windows: cut out (or dark glass in the cab), the frames, a faint pane of glass
        for (const [a, b, y0, y1, cut] of carWindows(kind)) {
            const rr = 0.07 * px;
            if (cut) { g.save(); g.globalCompositeOperation = 'destination-out'; rrect(g, X(a), Y(y1), X(b), Y(y0), rr); g.fill(); g.restore(); }
            else { rrect(g, X(a), Y(y1), X(b), Y(y0), rr); g.fillStyle = css(L('#1a2430')); g.fill(); }
            g.save();
            rrect(g, X(a), Y(y1), X(b), Y(y0), rr);
            g.strokeStyle = css(L('#aab0aa', cut ? 1.4 : 1.1));
            g.lineWidth = 0.06 * px;
            g.stroke();
            // the rubber round the glass, black, its lip catching the light along the top
            g.strokeStyle = css('#14161a', 0.95);
            g.lineWidth = 0.028 * px;
            rrect(g, X(a) + 0.04 * px, Y(y1) + 0.04 * px, X(b) - 0.04 * px, Y(y0) - 0.04 * px, rr * 0.65);
            g.stroke();
            g.strokeStyle = css(TLIGHT, cut ? 0.4 : 0.2);
            g.lineWidth = 0.01 * px;
            g.beginPath(); g.moveTo(X(a) + 0.1 * px, Y(y1) + 0.03 * px); g.lineTo(X(b) - 0.1 * px, Y(y1) + 0.03 * px); g.stroke();
            g.restore();
            if (cut && y0 < 1.97) {   // the sash's bar across the upper pane
                P.area(g, quad(a, b, SASH - 0.03, SASH + 0.03), L('#aab0aa', 1.4), { seed: seed + 'sb' + a, flat: true, wob: 0 });
                P.rule(g, [X(a), Y(SASH - 0.03)], [X(b), Y(SASH - 0.03)], TLIGHT, 0.01 * px, { seed: seed + 'sbl' + a, alpha: 0.5 });
            }
            if (cut) {   // the glass: a breath of the night over it and two streaks of reflection
                g.save();
                rrect(g, X(a), Y(y1), X(b), Y(y0), rr);
                g.clip();
                g.fillStyle = css('#18243a', 0.12);
                g.fillRect(X(a), Y(y1), X(b - a), (y1 - y0) * px);
                // the reflections over the passengers: the night's roofs dark along the bottom of
                // the pane, two broad slants and a thin one of the lamps' light across it
                const gl = g.createLinearGradient(0, Y(y0 + 0.28), 0, Y(y0));
                gl.addColorStop(0, css('#141c2a', 0)); gl.addColorStop(1, css('#141c2a', 0.32));
                g.fillStyle = gl; g.fillRect(X(a), Y(y0 + 0.28), X(b - a), 0.28 * px);
                for (const [k, wd, al] of [[0.12, 0.18, 0.07], [0.44, 0.06, 0.06], [0.7, 0.22, 0.06]]) { const u = a + (b - a) * (k + r() * 0.08); g.fillStyle = css('#f2f4ec', al); g.beginPath(); g.moveTo(X(u), Y(y0)); g.lineTo(X(u + wd), Y(y0)); g.lineTo(X(u + wd + 0.36), Y(y1)); g.lineTo(X(u + 0.36), Y(y1)); g.fill(); }
                g.restore();
            }
        }
    }
    // the far wall from inside: lit white, the long seats and who sits on them, the doors, the
    // straps and the posters hung in the aisle; its windows cut out
    const COATS = ['#2f3a5a', '#5a5d63', '#b9a98a', '#6a4a3a', '#26262a', '#3f4f3f', '#7a6a5a', '#8a3a3a', '#c9c4b4'];
    const HAIR = ['#1c1a1e', '#2a2226', '#4a3426', '#8a8a88', '#1c1a1e'];
    function paintInside(g, kind, px) {
        const X = (u) => u * px, Y = (y) => (TR.top - y) * px, seed = 'tri/' + kind, r = P.rng(seed);
        const quad = (u0, u1, y0, y1) => [[X(u0), Y(y1)], [X(u1), Y(y1)], [X(u1), Y(y0)], [X(u0), Y(y0)]];
        const WALL = pc('#f3f5e6'), SEAT = pc('#c05a66'), POLE = pc('#dfe2da'), SKIN = pc('#f6d4ba');
        P.grade(g, quad(0, TR.car, 1.1, 3.6), [0, Y(3.6)], [0, Y(1.1)], [pc('#fdfdf4'), WALL, pc('#dadcc8')], { seed: seed + 'w' });
        // the doors on the far side, inside: stainless, a pole either side
        for (const [a, b] of DOORS) {
            P.area(g, quad(a, b, 1.15, 3.1), pc('#c3c7c1'), { seed: seed + 'd' + a, flat: true, wob: 0 });
            P.rule(g, [X((a + b) / 2), Y(1.15)], [X((a + b) / 2), Y(3.1)], '#6a6e70', 0.03 * px, { seed: seed + 'dm' + a });
            for (const u of [a - 0.18, b + 0.18]) { P.rule(g, [X(u), Y(1.15)], [X(u), Y(3.4)], POLE, 0.05 * px, { seed: seed + 'p' + u }); P.rule(g, [X(u - 0.012), Y(1.2)], [X(u - 0.012), Y(3.35)], '#ffffff', 0.012 * px, { seed: seed + 'pl' + u, alpha: 0.6 }); }
            P.area(g, quad(a + 0.12, a + 0.5, 2.0 - 0.15, 2.0 - 0.02), pc('#e8c24a'), { seed: seed + 'dk' + a, flat: true, wob: 0.2 });
            P.letter(g, 'ドア', (i) => ({ o: [X(a + 0.15) + i * 0.09 * px, Y(1.97)], u: [0.08 * px, 0], v: [0, 0.09 * px] }), { col: '#3a3232', w: 0.01 * px, seed: seed + 'dw' + a });
        }
        // the long seats between the doors and at the ends: the backs, the cushion's edge
        const runs = [[0.25, 2.1], [3.8, 6.4], [8.1, 11.65], [13.35, 19.75]];
        for (const [a, b] of runs) {
            P.area(g, quad(a, b, 1.58, 2.02), SEAT, { seed: seed + 's' + a, flat: false, wob: 0.15, drift: 0.04, dir: 0, streak: 0.5 });
            P.rule(g, [X(a), Y(1.6)], [X(b), Y(1.6)], tone(SEAT, 0.12), 0.04 * px, { seed: seed + 'se' + a, alpha: 0.8 });
            P.rule(g, [X(a), Y(2.0)], [X(b), Y(2.0)], tone(SEAT, -0.1), 0.03 * px, { seed: seed + 'st' + a, alpha: 0.8 });
            for (let u = a + 0.47; u < b - 0.2; u += 0.47) P.rule(g, [X(u), Y(1.62)], [X(u), Y(1.98)], tone(SEAT, -0.07), 0.012 * px, { seed: seed + 'sv' + u, alpha: 0.5 });
        }
        // the windows: the blinds rolled up at their heads, cut out
        const wins = [...WINS, ENDW, [17.5, 19.3]];
        for (const [a, b] of wins) P.area(g, quad(a - 0.05, b + 0.05, WTOP - 0.1, WTOP + 0.06), pc('#d9cdb0'), { seed: seed + 'bl' + a, flat: true, wob: 0 });
        for (const [a, b] of wins) { g.save(); g.globalCompositeOperation = 'destination-out'; rrect(g, X(a), Y(WTOP - 0.1), X(b), Y(SILL), 0.05 * px); g.fill(); g.restore(); rrect(g, X(a), Y(WTOP - 0.1), X(b), Y(SILL), 0.05 * px); g.strokeStyle = css('#b9bdb4'); g.lineWidth = 0.05 * px; g.stroke(); }
        for (const [a, b] of DOORS) { const m = (a + b) / 2; for (const [u0, u1] of [[a + 0.11, m - 0.09], [m + 0.09, b - 0.11]]) { g.save(); g.globalCompositeOperation = 'destination-out'; rrect(g, X(u0), Y(DWIN[1]), X(u1), Y(DWIN[0]), 0.05 * px); g.fill(); g.restore(); } }
        // the people: sitting along the seats, standing at the doors; no hands, nothing that holds
        // (seen only from the shoulders up through the windows: drawn as cel figures, flat colour
        // in a thin warm line, each a type of the line's evening: a salaryman in his suit and
        // tie, a schoolboy in his black stand collar, a schoolgirl in her sailor collar, an old
        // man in his cardigan and glasses, a woman with her hair down, a student in a jumper;
        // dozing, reading, looking across the aisle)
        const INK = '#2a2226';
        const shape = (pts, col, line = true) => {
            g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y)))); g.closePath();
            g.fillStyle = css(col); g.fill();
            if (line) { g.strokeStyle = css(INK, 0.85); g.lineWidth = 0.011 * px; g.lineJoin = 'round'; g.stroke(); }
        };
        const oval = (x, y, rx, ry, col, line = true) => {
            g.beginPath(); g.ellipse(X(x), Y(y), rx * px, ry * px, 0, 0, 6.283);
            g.fillStyle = css(col); g.fill();
            if (line) { g.strokeStyle = css(INK, 0.85); g.lineWidth = 0.011 * px; g.stroke(); }
        };
        const TYPES = ['suit', 'suit', 'gakuran', 'sailor', 'elder', 'woman', 'jumper', 'woman'];
        const person = (u, ySeat, standing, k) => {
            const type = TYPES[Math.floor(r() * TYPES.length)], mood = r();
            const coat = pc(type === 'gakuran' ? '#22232a' : type === 'sailor' ? '#2a3350' : type === 'elder' ? ['#8a7a62', '#6a6a5a', '#7a5a4a'][k % 3] : type === 'jumper' ? ['#b8574a', '#d2b45a', '#4f7a8a', '#6a8a5a'][k % 4] : COATS[Math.floor(r() * COATS.length)]);
            const hair = pc(type === 'elder' ? (r() < 0.5 ? '#a8a6a0' : '#c9c7c0') : HAIR[Math.floor(r() * 4)]);
            const sh = standing ? 2.52 + r() * 0.12 : 2.16 + r() * 0.06, hw = (type === 'sailor' || type === 'woman' ? 0.18 : 0.21) + r() * 0.03;
            const base = standing ? 1.15 : ySeat, lean = !standing && mood < 0.25 ? (r() < 0.5 ? -1 : 1) * 0.05 : 0;
            const hx = u + lean, hy = sh + 0.2 - (lean ? 0.03 : 0), hr = 0.1, hry = 0.123;
            // a woman's hair falls behind her shoulders
            if (type === 'woman' || type === 'sailor') shape([[hx - 0.14, hy + 0.06], [hx - 0.16, sh - 0.12], [hx + 0.16, sh - 0.12], [hx + 0.14, hy + 0.06]], hair);
            // the shoulders and the coat
            shape([[u - hw, base], [u - hw - 0.01, sh - 0.1], [u - hw + 0.06, sh - 0.01], [u - 0.06, sh + 0.02], [u + 0.06, sh + 0.02], [u + hw - 0.06, sh - 0.01], [u + hw + 0.01, sh - 0.1], [u + hw, base]], coat);
            P.rule(g, [X(u - hw + 0.05), Y(sh - 0.04)], [X(u - hw + 0.04), Y(sh - 0.32)], tone(coat, -0.12), 0.01 * px, { seed: seed + 'arm' + k, alpha: 0.7 });
            P.rule(g, [X(u + hw - 0.05), Y(sh - 0.04)], [X(u + hw - 0.04), Y(sh - 0.32)], tone(coat, -0.12), 0.01 * px, { seed: seed + 'arm2' + k, alpha: 0.7 });
            // the neck, then what is round it
            shape([[u - 0.04, sh - 0.02], [u - 0.035, sh + 0.09], [u + 0.035, sh + 0.09], [u + 0.04, sh - 0.02]], tone(SKIN, -0.06), false);
            if (type === 'suit') {
                shape([[u - 0.06, sh + 0.02], [u + 0.06, sh + 0.02], [u, sh - 0.16]], pc('#f4f2ea'));
                shape([[u - 0.018, sh - 0.0], [u + 0.018, sh - 0.0], [u + 0.022, sh - 0.12], [u, sh - 0.15], [u - 0.022, sh - 0.12]], pc(['#8a2a32', '#2a3a6a', '#5a4a2a'][k % 3]));
                P.rule(g, [X(u - 0.06), Y(sh + 0.02)], [X(u - 0.015), Y(sh - 0.24)], INK, 0.009 * px, { seed: seed + 'lp' + k, alpha: 0.8 });
                P.rule(g, [X(u + 0.06), Y(sh + 0.02)], [X(u + 0.015), Y(sh - 0.24)], INK, 0.009 * px, { seed: seed + 'lp2' + k, alpha: 0.8 });
            } else if (type === 'gakuran') {
                shape([[u - 0.06, sh + 0.06], [u + 0.06, sh + 0.06], [u + 0.065, sh - 0.0], [u - 0.065, sh - 0.0]], pc('#18191e'));
                for (const y of [sh - 0.08, sh - 0.2]) P.dab(g, X(u), Y(y), 0.014 * px, 0.014 * px, 0, pc('#d8b84a'), { seed: seed + 'bt' + k + y });
            } else if (type === 'sailor') {
                shape([[u - hw + 0.02, sh - 0.02], [u - 0.07, sh + 0.02], [u, sh - 0.14], [u + 0.07, sh + 0.02], [u + hw - 0.02, sh - 0.02], [u + hw - 0.02, sh - 0.12], [u - hw + 0.02, sh - 0.12]], pc('#1f2742'));
                P.rule(g, [X(u - hw + 0.03), Y(sh - 0.1)], [X(u + hw - 0.03), Y(sh - 0.1)], '#f4f2ea', 0.008 * px, { seed: seed + 'sl' + k });
                shape([[u - 0.04, sh - 0.1], [u + 0.04, sh - 0.1], [u + 0.02, sh - 0.2], [u - 0.02, sh - 0.2]], pc('#c8343a'));
            } else if (type === 'elder') {
                shape([[u - 0.05, sh + 0.03], [u + 0.05, sh + 0.03], [u, sh - 0.12]], pc('#e8e2d0'));
                for (const y of [sh - 0.13, sh - 0.24]) P.dab(g, X(u + 0.005), Y(y), 0.01 * px, 0.01 * px, 0, tone(coat, -0.3), { seed: seed + 'cb' + k + y });
            } else if (type === 'jumper') P.rule(g, [X(u - 0.06), Y(sh + 0.02)], [X(u + 0.06), Y(sh + 0.02)], tone(coat, -0.15), 0.025 * px, { seed: seed + 'rib' + k });
            if (!standing && mood > 0.25 && mood < 0.45) {   // a newspaper or a paperback open before him
                const wide = type === 'suit' || type === 'elder', w2 = wide ? 0.3 : 0.12;
                shape([[u - w2, sh - 0.32], [u + w2, sh - 0.32], [u + w2 + 0.01, sh + (wide ? 0.08 : -0.08)], [u - w2 + 0.01, sh + (wide ? 0.08 : -0.08)]], pc(wide ? '#e9e5d8' : '#d8c8a8'));
                if (wide) { for (let l = 0; l < 5; l++) P.rule(g, [X(u - 0.25), Y(sh + 0.02 - l * 0.075)], [X(u + 0.25), Y(sh + 0.02 - l * 0.075)], '#8a8a8a', 0.01 * px, { seed: seed + 'npl' + k + l, alpha: 0.6 }); P.rule(g, [X(u), Y(sh - 0.32)], [X(u), Y(sh + 0.08)], '#9a9890', 0.008 * px, { seed: seed + 'npf' + k }); }
                oval(hx, hy + (wide ? 0.06 : 0.02), hr * 1.05, hry * 0.7, hair);
                return;
            }
            // the head: the face, the ear, the hair (a cap of it, the fringe in points)
            g.save();
            g.translate(X(hx), Y(hy)); g.rotate(lean * 3); g.translate(-X(hx), -Y(hy));
            shape([[hx - hr, hy + 0.03], [hx - hr * 0.95, hy - 0.05], [hx - hr * 0.55, hy - hry + 0.01], [hx, hy - hry], [hx + hr * 0.55, hy - hry + 0.01], [hx + hr * 0.95, hy - 0.05], [hx + hr, hy + 0.03], [hx + hr * 0.7, hy + hry * 0.9], [hx, hy + hry], [hx - hr * 0.7, hy + hry * 0.9]], SKIN);
            oval(hx - hr - 0.008, hy - 0.01, 0.018, 0.03, tone(SKIN, -0.08));
            const top = hy + hry + 0.015, brow = hy + 0.025;
            if (type === 'elder' && k % 2) {   // thin on top: grey at the sides only
                oval(hx - hr * 0.9, hy + 0.02, 0.03, 0.06, hair, false); oval(hx + hr * 0.9, hy + 0.02, 0.03, 0.06, hair, false);
            } else {
                const fr = type === 'gakuran' || type === 'suit' ? [[hx - hr - 0.01, hy], [hx - hr * 0.6, brow], [hx - hr * 0.35, brow + 0.025], [hx - hr * 0.1, brow - 0.005], [hx + hr * 0.2, brow + 0.02], [hx + hr * 0.55, brow], [hx + hr + 0.01, hy]]
                    : [[hx - hr - 0.02, hy - 0.04], [hx - hr * 0.7, brow - 0.03], [hx - hr * 0.4, brow - 0.01], [hx - hr * 0.15, brow - 0.035], [hx + hr * 0.15, brow - 0.01], [hx + hr * 0.45, brow - 0.035], [hx + hr * 0.75, brow - 0.015], [hx + hr + 0.02, hy - 0.04]];
                shape([...fr, [hx + hr + 0.015, hy + 0.06], [hx + hr * 0.6, top - 0.01], [hx, top], [hx - hr * 0.6, top - 0.01], [hx - hr - 0.015, hy + 0.06]], hair);
                P.rule(g, [X(hx - hr * 0.3), Y(top - 0.02)], [X(hx + hr * 0.2), Y(top - 0.035)], tone(hair, 0.25), 0.012 * px, { seed: seed + 'hl' + k, alpha: 0.5 });
            }
            // the face: asleep (lids shut), reading, or looking across
            const ey = hy - 0.005;
            if (mood < 0.25) for (const sd of [-1, 1]) P.rule(g, [X(hx + sd * 0.055 - 0.018), Y(ey)], [X(hx + sd * 0.055 + 0.018), Y(ey - 0.006)], INK, 0.009 * px, { seed: seed + 'ez' + k + sd });
            else for (const sd of [-1, 1]) P.rule(g, [X(hx + sd * 0.05), Y(ey + 0.022)], [X(hx + sd * 0.05), Y(ey - 0.01)], INK, 0.014 * px, { seed: seed + 'e' + k + sd });
            P.rule(g, [X(hx - 0.022), Y(hy - 0.07)], [X(hx + 0.022), Y(hy - 0.07)], tone(SKIN, -0.35), 0.008 * px, { seed: seed + 'm' + k, alpha: 0.8 });
            if (type === 'elder' || (type === 'suit' && k % 3 === 0)) { g.strokeStyle = css(INK, 0.9); g.lineWidth = 0.008 * px; for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(X(hx + sd * 0.05), Y(ey + 0.005), 0.034 * px, 0.026 * px, 0, 0, 6.283); g.stroke(); } }
            g.restore();
            if (!standing && r() < 0.3) shape([[u - 0.17, 1.6], [u + 0.17, 1.6], [u + 0.17, 1.82], [u - 0.17, 1.82]], pc(['#7a5a3a', '#2a2a30', '#c9b28a'][k % 3]));
        };
        let k = 0;
        // (the first train in the morning: nearly empty, one or two to a car)
        const busy = DAWN ? 0.08 : 0.62;
        for (const [a, b] of runs) for (let u = a + 0.26; u < b - 0.2; u += 0.47) if (r() < busy && !GLIMPSE.some((q) => Math.abs(u - q) < 0.6)) person(u + (r() - 0.5) * 0.06, 1.58, false, k++);
        for (const [a, b] of DOORS) if (r() < (DAWN ? 0.1 : 0.75)) person(r() < 0.5 ? a + 0.28 : b - 0.28, 0, true, k++);
        // the straps over the seats and the posters hung in the aisle
        for (const [a, b] of runs) for (let u = a + 0.2; u < b - 0.1; u += 0.36) {
            const sw = (r() - 0.5) * 0.03;
            P.rule(g, [X(u), Y(3.05)], [X(u + sw), Y(2.68)], '#f1f2ea', 0.025 * px, { seed: seed + 'sr' + u, alpha: 0.9 });
            g.strokeStyle = css('#f6f6ee');
            g.lineWidth = 0.022 * px;
            g.beginPath(); g.ellipse(X(u + sw), Y(2.61), 0.06 * px, 0.065 * px, 0, 0, 6.283); g.stroke();
        }
        const ADW = [['セール', '#c94a3a'], ['ジュク', '#2f5f8c'], ['エイガ', '#3a7a5a'], ['リョコウ', '#d99a3a'], ['シンブン', '#5a4a7a'], ['カメラ', '#2f4f7a']];
        for (let u = 1.2, i = 0; u < 19; u += 2.15, i++) {
            if (DOORS.some(([a, b]) => u > a - 0.3 && u < b + 0.3)) continue;
            const [w, col] = ADW[(i + kind.length) % ADW.length], rot = (r() - 0.5) * 0.06;
            g.save();
            g.translate(X(u), Y(2.84));
            g.rotate(rot);
            P.area(g, [[-0.36 * px, -0.22 * px], [0.36 * px, -0.22 * px], [0.36 * px, 0.22 * px], [-0.36 * px, 0.22 * px]], pc('#f4f1e6'), { seed: seed + 'ad' + i, flat: true, wob: 0.2 });
            P.area(g, [[-0.36 * px, 0.08 * px], [0.36 * px, 0.08 * px], [0.36 * px, 0.22 * px], [-0.36 * px, 0.22 * px]], pc(col), { seed: seed + 'adb' + i, flat: true, wob: 0.2 });
            P.letter(g, w, (j) => ({ o: [-0.3 * px + j * 0.13 * px, -0.17 * px], u: [0.11 * px, 0], v: [0, 0.13 * px] }), { col, w: 0.014 * px, seed: seed + 'adw' + i });
            g.restore();
        }
        // the light of the tubes, strongest under the ceiling
        P.veil(g, quad(0, TR.car, 2.4, 3.6), [0, Y(3.6)], [0, Y(2.4)], '#ffffff', 0.35, 0);
    }
    // (in the morning the car's inside is darker than the day outside: its paint taken down, cooler)
    function dimInside(g) {
        g.save();
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.globalCompositeOperation = 'source-atop';
        g.fillStyle = 'rgba(70, 78, 92, 0.34)';
        g.fillRect(0, 0, g.canvas.width, g.canvas.height);
        g.restore();
    }
    const trainSprites = (env, kind) => {
        const c = cam('crossing'), pn = c.F / (ZN - c.eye[2]), pf = c.F / (ZFI - c.eye[2]);
        return {
            pn, pf,
            // (the morning's train: painted in the morning's light and graded to it, nearly empty)
            side: Motion.sprite('crossing/train/side/' + kind + (DAWN ? '/d' : ''), { x: 0, y: 0, w: TR.car * pn, h: (TR.top - 0.15) * pn }, env.k, (gg) => { paintSide(gg, kind, pn, c); if (DAWN) dawnGrade(gg); else nightGrade(gg); }),
            inside: Motion.sprite('crossing/train/inside/' + kind + (DAWN ? '/d' : ''), { x: 0, y: 0, w: TR.car * pf, h: (TR.top - 0.15) * pf }, env.k, (gg) => { paintInside(gg, kind, pf); if (DAWN) { dimInside(gg); dawnGrade(gg); } }),
        };
    };
    // where the train is: its nose (the lowest x) on the drawing that holds t, or null
    function trainAt(t, o = {}) {
        const c = cam('crossing'), ex = c.eye[0], ez = c.eye[2], v = o.speed ?? TR.speed, cars = o.cars ?? TR.cars, step = v / 12;
        const len = cars * TR.car + (cars - 1) * TR.gap, t0 = o.trainIn ?? B(50) - 0.04;
        const xin = ex + ((W / 2) * (ZFO - ez)) / c.F, xout = ex - ((W / 2) * (ZFO - ez)) / c.F;
        // the phase: the first gap between cars lines up with the eye and Riku on a drawing
        const [rx, rz] = o.riku ?? c.marks.riku, xs = (z) => ex + ((rx - ex) * (z - ez)) / (rz - ez);
        const gs = (xs(ZN) + xs(ZFO)) / 2 - TR.gap / 2;
        // the drawing before it comes in has it just out of the frame
        let A = gs - TR.car;   // gap 0 starts at nose + car: on some drawing d, A − step·d + car = gs
        while (A - step > xin) A -= step;
        while (A <= xin) A += step;
        const d = Math.floor((t - t0) * 12 + 1e-6);
        const out = t0 + Math.ceil((A + len - xout) / step) / 12;
        if (d < 0) return { nose: null, t0, A, len, cars, step, d, out, xin };
        const nose = A - step * d;
        return { nose: nose + len < xout ? null : nose, t0, A, len, cars, step, d, out, xin };
    }
    const kindOf = (k, n) => (k === 0 ? 'cab' : k === n - 1 ? 'tail' : 'mid');
    function train(g, env, t, o = {}) {
        const c = cam('crossing'), st = trainAt(t, o), ex = c.eye[0], ey = c.eye[1], ez = c.eye[2];
        // the headlights before it: the rails ahead catch them, a glare grows at the right edge
        const pre = clamp((t - (st.t0 - 0.7)) / 0.75) * (DAWN ? 0.45 : 1);
        if (st.nose === null || st.nose > st.xin) {
            if ((st.d < 0 || st.nose > st.xin) && pre > 0) {
                const k = pre * pre;
                P.glow(g, W + 40, c.cy + (ey - 1.6) * (c.F / (ZN - ez)) * 0.9, 420 * k + 60, 260 * k + 40, '#fff1d0', 0.55 * k, 'screen');
                for (const z of [RAIL.track[1] - RAIL.half, RAIL.track[1] + RAIL.half]) { const a = c.pt([ex + 2, RAIL.top + 0.02, z]), b = c.pt([ex + 9, RAIL.top + 0.02, z]); g.save(); g.globalCompositeOperation = 'screen'; P.rule(g, a, b, '#fff4dc', 3, { seed: 'rl' + z, alpha: 0.55 * k }); g.restore(); }
            }
            return;
        }
        const nose = st.nose, X = (x, pxm) => W / 2 + (x - ex) * pxm, Y = (y, pxm) => c.cy - (y - ey) * pxm;
        const cars = Array.from({ length: st.cars }, (_, k) => ({ k, kind: kindOf(k, st.cars), x0: nose + k * (TR.car + TR.gap) }));
        const seen = cars.filter((cr) => X(cr.x0 + TR.car, c.F / (ZN - ez)) > -60 && X(cr.x0, c.F / (ZFO - ez)) < W + 60);
        // the end faces first (each car's end that looks at us), then each car's inside through
        // its near windows, then its near side; the smear of the last drawings behind it
        for (const cr of seen) endFaces(g, c, cr, t, st);
        for (const cr of seen) {
            const sp = trainSprites(env, cr.kind), pn = sp.pn, pf = sp.pf;
            // the inside, clipped to the near side's cut windows
            g.save();
            g.beginPath();
            for (const [a, b, y0, y1, cut] of carWindows(cr.kind)) if (cut) { const x0 = X(cr.x0 + a, pn), x1 = X(cr.x0 + b, pn); if (x1 < -10 || x0 > W + 10) continue; g.rect(x0, Y(y1, pn), x1 - x0, (y1 - y0) * pn); }
            g.clip();
            g.drawImage(sp.inside.canvas, X(cr.x0, pf), Y(TR.top, pf), sp.inside.box.w, sp.inside.box.h);
            g.restore();
            // the smear: the side as it was a drawing ago, faint, behind it in the direction it came from
            // (kept off the windows themselves, so that what is seen through them stays clear)
            // (and kept to the car's own length: across the gap it read as a ghost band)
            g.save();
            g.beginPath();
            g.rect(X(cr.x0, pn), -20, TR.car * pn, H + 40);
            g.clip();
            g.beginPath();
            g.rect(-20, -20, W + 40, H + 40);
            for (const [a, b, y0, y1, cut] of carWindows(cr.kind)) if (cut) { const x0 = X(cr.x0 + a, pn), x1 = X(cr.x0 + b, pn); if (x1 < -10 || x0 > W + 10) continue; g.rect(x0, Y(y1, pn), x1 - x0, (y1 - y0) * pn); }
            g.clip('evenodd');
            for (const [dx, a] of [[st.step * 0.5, 0.16], [st.step * 0.25, 0.22]]) { g.save(); g.globalAlpha = a; g.drawImage(sp.side.canvas, X(cr.x0 + dx, pn), Y(TR.top, pn), sp.side.box.w, sp.side.box.h); g.restore(); }
            g.restore();
            g.drawImage(sp.side.canvas, X(cr.x0, pn), Y(TR.top, pn), sp.side.box.w, sp.side.box.h);
            // the windows' light breathing out onto the night
            for (const [a, b, y0, y1, cut] of carWindows(cr.kind)) {
                if (!cut || DAWN) continue;
                const xm = X(cr.x0 + (a + b) / 2, pn);
                if (xm < -200 || xm > W + 200) continue;
                P.glow(g, xm, Y((y0 + y1) / 2, pn), (b - a) * pn * 0.9, (y1 - y0) * pn * 1.1, TLIGHT, 0.14, 'screen');
                const xa = X(cr.x0 + b, pn), xb = X(cr.x0 + b + st.step * 0.55, pn), ya = Y(y1 - 0.06, pn), yb = Y(y0 + 0.06, pn);
                if (xb > 0 && xa < W) { const gr = g.createLinearGradient(xa, 0, xb, 0); gr.addColorStop(0, css(TLIGHT, 0.26)); gr.addColorStop(1, css(TLIGHT, 0)); g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = gr; g.fillRect(xa, ya, xb - xa, yb - ya); g.restore(); }
            }
            if (cr.k === 1) pantograph(g, c, cr.x0 + 3.0, t, st);
        }
        // the crossing's red lamps catch the side, in turn; speed lines across it all
        const x0 = X(nose, c.F / (ZN - ez)), x1 = X(nose + st.len, c.F / (ZN - ez)), ya = Y(TR.side, c.F / (ZN - ez)), yb = Y(0.2, c.F / (ZN - ez));
        if (warn(t, o)) {
            const ph = phaseOf(t, o);
            g.save();
            g.beginPath(); g.rect(Math.max(-10, x0), ya, Math.min(W + 10, x1) - Math.max(-10, x0), yb - ya); g.clip();
            for (const a of [ALARMS[2], ALARMS[3]]) { const m = c.P({ x: a.x + (ph ? 0.32 : -0.32), y: LAMPY, z: ZN }); P.glow(g, m.x, m.y, 340, 240, '#ff3a24', DAWN ? 0.12 : 0.4, 'screen'); }
            g.restore();
        }
        speedLines(g, c, st, Math.max(-10, x0), Math.min(W + 10, x1), ya, yb);
    }
    function speedLines(g, c, st, x0, x1, ya, yb) {
        if (x1 <= x0) return;
        const r = P.rng('spd' + st.d);
        g.save();
        g.lineCap = 'round';
        for (let i = 0; i < 26; i++) {
            const y = lerp(ya, yb, r()), len = 120 + r() * 520, xa = lerp(x0, x1, r()), al = 0.1 + r() * 0.22, w = 1 + r() * 2.4;
            g.strokeStyle = css(i % 4 ? '#e9eee2' : '#10151c', al);
            g.lineWidth = w;
            g.beginPath(); g.moveTo(Math.max(x0, xa), y); g.lineTo(Math.min(x1, xa + len), y + (r() - 0.5) * 2); g.stroke();
        }
        g.restore();
    }
    // the end faces: the cab's front when the train comes in, its back going out, the ends
    // between the cars (a door with its window, the couplers and cables) seen in the gaps
    function endFaces(g, c, cr, t, st) {
        const ex = c.eye[0], T = tk(g, c, 1, true);
        const face = (x, sd, cab) => {   // sd: −1 the face looks towards −x
            if ((ex - x) * sd <= 0) return;
            const n = [sd, 0, 0], p = [x, 2, RAIL.track[1]], L = (col, k = 1) => (DAWN ? dawnCol(lit(c, 0, col, n, p, k * 1.1, 0.45)) : nightCol(lit(c, 1, col, n, p, k * 1.3, 0.45)));
            const q = (z, y) => [x, y, z], zc = RAIL.track[1];
            T.Q([q(ZN, TR.y0), q(ZFO, TR.y0), q(ZFO, TR.side), q(zc + 0.9, TR.eave + 0.08), q(zc - 0.9, TR.eave + 0.08), q(ZN, TR.side)], L(IVORY, cab ? 1 : 0.85), { seed: 'ef' + cr.k + sd, flat: true, wob: 0.2 });
            T.F([q(ZN, TR.y0), q(ZFO, TR.y0), q(ZFO, 1.8), q(ZN, 1.8)], L(TEAL, cab ? 1 : 0.85), 1);
            T.F([q(ZN, 1.8), q(ZFO, 1.8), q(ZFO, 1.86), q(ZN, 1.86)], L(TRED), 1);
            if (cab) {
                // the front: two windows and the door between, the board over it, the lamps
                T.F([q(ZN + 0.12, 2.0), q(zc - 0.42, 2.0), q(zc - 0.42, 2.95), q(ZN + 0.12, 2.95)], L('#1a2230'), 1);
                T.F([q(zc + 0.42, 2.0), q(ZFO - 0.12, 2.0), q(ZFO - 0.12, 2.95), q(zc + 0.42, 2.95)], L('#1a2230'), 1);
                T.F([q(zc - 0.36, 1.1), q(zc + 0.36, 1.1), q(zc + 0.36, 2.95), q(zc - 0.36, 2.95)], L(IVORY, 0.8), 1);
                T.F([q(zc - 0.25, 2.05), q(zc + 0.25, 2.05), q(zc + 0.25, 2.8), q(zc - 0.25, 2.8)], L('#1a2230'), 1);
                T.F([q(zc - 0.55, 3.08), q(zc + 0.55, 3.08), q(zc + 0.55, 3.42), q(zc - 0.55, 3.42)], '#101216', 1);
                T.text3('カイソク', q(zc - 0.48 * sd, 3.38), [0, 0, 0.23 * sd], [0, -0.26, 0], '#f4f6ea', { seed: 'dest', gap: 0.05 });
                const head = sd < 0;   // the front looks towards −x: the way it runs
                for (const z of [ZN + 0.42, ZFO - 0.42]) {
                    const m = c.P({ x, y: 1.5, z });
                    if (m.depth < 0.5) continue;
                    const R = 0.13 * m.s;
                    P.dab(g, m.x, m.y, R * 2, R * 2, 0, head ? '#fffbe8' : '#5a2a26', { seed: 'hl' + z });
                    const m2 = c.P({ x, y: 1.5, z: z + (z < zc ? 0.3 : -0.3) });
                    P.dab(g, m2.x, m2.y, R * 1.3, R * 1.3, 0, head ? '#5a2a26' : '#ff3a2a', { seed: 'tl' + z });
                    if (head) { P.glow(g, m.x, m.y, R * 14, R * 9, '#fff1d0', DAWN ? 0.4 : 0.8, 'screen'); CelFilm.sparkle(g, m.x, m.y, R * 22, t, { color: '#fff8e6', rot: 0.3, twinkle: 0.1, seed: z | 0 }); }
                    else P.glow(g, m2.x, m2.y, R * 6, R * 6, '#ff3a2a', 0.6, 'screen');
                }
                T.Q([q(ZN + 0.1, 0.35), q(ZFO - 0.1, 0.35), q(ZFO, TR.y0), q(ZN, TR.y0)], L('#33373d'), { seed: 'skirt' + sd, flat: true, wob: 0.2 });
                for (let k = 0; k < 5; k++) T.L3(q(lerp(ZN + 0.3, ZFO - 0.3, k / 4), 0.45), q(lerp(ZN + 0.3, ZFO - 0.3, k / 4), 0.85), '#15171b', 0.06, { seed: 'sk' + k, max: 6 });
                return;
            }
            // an end between cars: the gangway door with its lit window, couplers, cables
            T.F([q(zc - 0.42, TR.y0 + 0.1), q(zc + 0.42, TR.y0 + 0.1), q(zc + 0.42, 3.1), q(zc - 0.42, 3.1)], L('#8a8e8a', 0.9), 1);
            // (its windows lit at night; in the morning the glass, the sky through the car beyond)
            const gw = DAWN ? L('#b9c2c8', 1.05) : TLIGHT, gs = DAWN ? L('#8e989e') : mix(TLIGHT, '#9aa0a0', 0.3);
            T.F([q(zc - 0.28, 2.0), q(zc + 0.28, 2.0), q(zc + 0.28, 2.8), q(zc - 0.28, 2.8)], gw, 0.95);
            T.F([q(ZN + 0.15, 2.0), q(ZN + 0.6, 2.0), q(ZN + 0.6, 2.8), q(ZN + 0.15, 2.8)], gs, 0.9);
            T.F([q(ZFO - 0.6, 2.0), q(ZFO - 0.15, 2.0), q(ZFO - 0.15, 2.8), q(ZFO - 0.6, 2.8)], gs, 0.9);
            T.F([q(zc - 0.3, 0.62), q(zc + 0.3, 0.62), q(zc + 0.3, 0.85), q(zc - 0.3, 0.85)], L('#2a2d32'), 1);
        };
        face(cr.x0, -1, cr.kind === 'cab');
        face(cr.x0 + TR.car, 1, cr.kind === 'tail');
        // the coupler and the cables across the gap to the next car
        if (cr.k < st.cars - 1) {
            const xa = cr.x0 + TR.car, xb = xa + TR.gap, zc = RAIL.track[1];
            // (no bellows drawn across the gap: at speed an opaque band there hid him on every
            // fourth drawing; the gap stays open, the coupler, the cables and the footplates low in it)
            for (const x of [xa, xb]) T.F([[x - 0.02, 1.0, zc - 0.5], [x + 0.02, 1.0, zc - 0.5], [x + 0.02, 1.08, zc + 0.5], [x - 0.02, 1.08, zc + 0.5]], '#2a2d32', 1);
            T.L3([xa, 0.74, zc], [xb, 0.74, zc], '#1e2126', 0.12, { seed: 'cpl' + cr.k, max: 14 });
            for (const [dz, y, sag] of [[-0.9, 0.95, 0.25], [-0.6, 1.0, 0.3], [0.7, 0.95, 0.22]]) T.sag([xa, y, zc + dz], [xb, y, zc + dz], sag, '#15171b', 0.04, { seed: 'cab' + cr.k + dz, n: 6, max: 6 });
        }
    }
    // the pantograph on the second car: on its base frame (four insulators), a diamond of thin
    // light grey tubes, the lower arms out from the base to the knees and the upper ones in to the
    // pan head, which presses up on the contact wire: a bar with its horns bent down at the ends.
    // The contact wire, the messenger and the droppers over the train are drawn after it, so
    // that the head sits under the wire; now and then a spark where they touch
    function pantograph(g, c, x, t, st) {
        const z = RAIL.track[1], T = tk(g, c, 1, true), n = [0, 0, -1], p = [x, TR.top + 0.4, z];
        const L = (col, k = 1) => T.L(col, n, p, k), base = TR.top + 0.06, head = RAIL.wire - 0.02, knee = base + (head - base) * 0.46;
        const lo = L('#9ea4a8', 1.2), hi = L('#e2e6e4', 1.5), dk = L('#3a3e44');
        // the base frame on its insulators
        for (const dx of [-0.75, 0.75]) {
            T.Q([[x + dx - 0.07, TR.top - 0.04, z], [x + dx + 0.07, TR.top - 0.04, z], [x + dx + 0.05, base, z], [x + dx - 0.05, base, z]], L('#d8dad2', 1.3), { seed: 'pin' + dx, flat: true, wob: 0 });
            for (let k = 1; k < 3; k++) T.L3([x + dx - 0.07, TR.top - 0.04 + k * 0.035, z], [x + dx + 0.07, TR.top - 0.04 + k * 0.035, z], dk, 0.008, { seed: 'pis' + dx + k, max: 1.2, alpha: 0.7 });
        }
        T.Q([[x - 0.95, base, z], [x + 0.95, base, z], [x + 0.95, base + 0.07, z], [x - 0.95, base + 0.07, z]], lo, { seed: 'pfr', flat: true, wob: 0 });
        T.L3([x - 0.95, base + 0.07, z], [x + 0.95, base + 0.07, z], hi, 0.012, { seed: 'pfrl', max: 1.6, alpha: 0.8 });
        // the springs' box and the cross shaft
        T.Q([[x - 0.22, base + 0.07, z], [x + 0.22, base + 0.07, z], [x + 0.2, base + 0.2, z], [x - 0.2, base + 0.2, z]], L('#6e7378'), { seed: 'psp', flat: true, wob: 0 });
        // the diamond: two tubes a side (the near and far frames, a little apart on screen)
        const arms = [[[x - 0.12, base + 0.2], [x - 0.78, knee]], [[x + 0.12, base + 0.2], [x + 0.78, knee]], [[x - 0.78, knee], [x - 0.1, head - 0.08]], [[x + 0.78, knee], [x + 0.1, head - 0.08]]];
        for (const [dz, col, wm] of [[0.35, lo, 0.03], [-0.35, hi, 0.035]]) for (const [a, b] of arms) T.L3([a[0], a[1], z + dz], [b[0], b[1], z + dz], col, wm, { seed: 'pa' + dz + a + b, max: 4, taper: false });
        for (const sd of [-1, 1]) T.L3([x + sd * 0.78, knee, z - 0.35], [x + sd * 0.78, knee, z + 0.35], lo, 0.02, { seed: 'pk' + sd, max: 2 });
        // the pan head: the shoe's bar on the wire, its horns
        T.Q([[x - 0.5, head - 0.08, z], [x + 0.5, head - 0.08, z], [x + 0.5, head, z], [x - 0.5, head, z]], L('#c9cdc8', 1.3), { seed: 'phd', flat: true, wob: 0 });
        T.L3([x - 0.5, head - 0.005, z], [x + 0.5, head - 0.005, z], L('#3a3e44'), 0.02, { seed: 'phc', max: 1.6, taper: false });
        for (const sd of [-1, 1]) {
            const pts = [[x + sd * 0.5, head - 0.04, z], [x + sd * 0.66, head - 0.07, z], [x + sd * 0.78, head - 0.16, z], [x + sd * 0.82, head - 0.28, z]];
            for (let k = 0; k < pts.length - 1; k++) T.L3(pts[k], pts[k + 1], hi, 0.025, { seed: 'phn' + sd + k, max: 2.4, taper: false });
        }
        // the wire over it: contact wire, messenger, droppers, across the frame
        const tz = RAIL.track[1], xs = [c.eye[0] - 60, c.eye[0] + 60], wire = L('#1e2228'), wl = L('#b8bec2', 1.4);
        T.L3([xs[0], RAIL.wire, tz], [xs[1], RAIL.wire, tz], wire, 0.022, { seed: 'cwl', n: 12, max: 2.4, taper: false });
        T.L3([xs[0], RAIL.wire + 0.012, tz], [xs[1], RAIL.wire + 0.012, tz], wl, 0.006, { seed: 'cwh', n: 12, max: 1, alpha: 0.6, taper: false });
        if (P.h1(st.d, 91) < 0.3) {
            const m = c.P({ x: x + (P.h1(st.d, 92) - 0.5) * 0.8, y: RAIL.wire, z });
            P.glow(g, m.x, m.y, 80, 60, '#bfe4ff', 0.8, 'screen');
            P.dab(g, m.x, m.y, 9, 9, 0, '#ffffff', { seed: st.d });
            CelFilm.sparkle(g, m.x, m.y, 120, t, { color: '#dff2ff', rot: P.h1(st.d, 93), twinkle: 0, seed: st.d });
        }
    }
    // the windows' light on the ground either side of the train, moving with it
    function trainPatches(g, c, t, o, side) {
        if (DAWN) return;
        const st = trainAt(t, o);
        if (st.nose === null) return;
        const zs = side < 0 ? [ZN - 0.25, ZN - 2.4] : [ZFO + 0.25, ZFO + 3.2];
        g.save();
        for (let k = 0; k < st.cars; k++) {
            const x0 = st.nose + k * (TR.car + TR.gap);
            for (const [a, b, y0, , cut] of carWindows(kindOf(k, st.cars))) {
                if (!cut || y0 > 1.97) continue;
                const pts = [[x0 + a - 0.1, 0.02, zs[0]], [x0 + b + 0.1, 0.02, zs[0]], [x0 + b + 0.5, 0.02, zs[1]], [x0 + a - 0.5, 0.02, zs[1]]];
                const q = boxed(c.poly(pts));
                if (q.length < 3) continue;
                const pa = c.pt([x0 + (a + b) / 2, 0, zs[0]]), pb = c.pt([x0 + (a + b) / 2, 0, zs[1]]);
                P.soft(g, 5, (gg) => P.veil(gg, q, pa, pb, TLIGHT, 0.2, 0), { op: 'screen' });
            }
        }
        g.restore();
    }

    // ------------------------------------------------------------------ the store's doors
    // (they open for him on bar 57, 93.47–93.92 s, slide shut behind him from 93.92 s over 0.6 s as
    // verse 1 has it from inside, stay shut through the verse and open again for him on his way out,
    // from B(73) − 0.2; o.doorAt: an opening of the caller's own, shut until then)
    const DOOR_T = () => ({ open: B(57) - 0.45, shut: B(57), again: B(73) - 0.2 });
    const doorOpen = (t, o = {}) => {
        const op = (at) => ease((twos(t, at) - at) / 0.45);
        // (o.doorShut: when they start to close again; in the morning 1.3 s after, for nobody: open
        // by doorAt + 0.45, shut again by doorAt + 1.9, half a second before the outro's cut at 175)
        const shut = o.doorShut ?? (o.dawn && o.doorAt != null ? o.doorAt + 1.3 : null);
        if (o.doorAt != null) return op(o.doorAt) * (shut == null ? 1 : 1 - ease((twos(t, shut) - shut) / 0.6));
        const d = DOOR_T();
        return Math.max(op(d.open) * (1 - clamp((twos(t, d.shut) - d.shut) / 0.6)), op(d.again));
    };
    function doors(g, c, t, o) {
        const { DOOR } = KP(), zs = XBAR.front - 0.02, u = doorOpen(t, o), T = tk(g, c, 1, true);
        const dx0 = fromKz(DOOR.z0), dx1 = fromKz(DOOR.z1), w = (dx1 - dx0) / 2, y1 = DOOR.y1;
        // the opening: brighter once the glass is out of it, the light spilling over the pavement
        // (at night; in the morning the day outside is the brighter)
        if (u > 0 && !DAWN) {
            const a = dx0 + w - w * u * 1.0, b = dx0 + w + w * u * 1.0;
            const q = boxed(c.poly([[a, 0.02, zs], [b, 0.02, zs], [b, y1, zs], [a, y1, zs]]));
            if (q.length > 2) { g.save(); g.globalCompositeOperation = 'screen'; P.path(g, q); g.fillStyle = css(STOREC, 0.22 * u); g.fill(); g.restore(); }
            const sp = boxed(c.poly([[a, 0.03, zs], [b, 0.03, zs], [b + 0.6, 0.03, zs + 3.4], [a - 0.6, 0.03, zs + 3.4]]));
            if (sp.length > 2) { const ma = c.P({ x: (a + b) / 2, y: 0, z: zs }); P.soft(g, Math.max(3, 0.12 * ma.s), (gg) => P.veil(gg, sp, c.pt([(a + b) / 2, 0, zs]), c.pt([(a + b) / 2, 0, zs + 3.4]), STOREC, 0.4 * u, 0), { op: 'screen' }); }
            const m = c.P({ x: (a + b) / 2, y: 1.2, z: zs + 0.3 });
            P.glow(g, m.x, m.y, 1.2 * m.s, 1.1 * m.s, STOREC, 0.22 * u, 'screen');
        }
        // the two leaves: the left one slides behind the pier, the right one behind the first pane
        const leaf = (x0, x1, id) => {
            const alu = T.L('#9aa29a', [0, 0, 1], [x0, 1, zs], 1.1), fr = 0.045;
            T.F([[x0, 0.02, zs], [x1, 0.02, zs], [x1, y1, zs], [x0, y1, zs]], '#dfe9e2', 0.1);
            for (const [a, b, ya, yb] of [[x0, x0 + fr, 0.02, y1], [x1 - fr, x1, 0.02, y1], [x0, x1, 0.02, 0.14], [x0, x1, y1 - 0.06, y1]]) T.Q([[a, ya, zs], [b, ya, zs], [b, yb, zs], [a, yb, zs]], alu, { seed: 'lf' + id + a + ya, flat: true, wob: 0.15 });
            T.L3([x0 + 0.08, 0.3, zs], [x1 - 0.2, 2.0, zs], '#f4f8f0', 0.02, { seed: 'lr' + id, alpha: 0.25, max: 3 });
            T.text3('ジドウ', [x1 - 0.18, 1.42, zs - 0.002], [-0.1, 0, 0], [0, -0.11, 0], '#3a3a42', { seed: 'jd' + id, gap: 0.05, alpha: 0.85 });
        };
        const clipOut = () => { const q = boxed(c.poly([[dx0, 0, zs], [dx1 + 0.8, 0, zs], [dx1 + 0.8, y1 + 0.05, zs], [dx0, y1 + 0.05, zs]])); g.beginPath(); P.path(g, q); g.clip(); };
        g.save();
        clipOut();
        leaf(dx0 - w * u, dx0 + w - w * u, 'L');
        leaf(dx0 + w + w * u, dx1 + w * u, 'R');
        g.restore();
    }

    // ------------------------------------------------------------------ the walkman on the mat
    // Torn off him on bar 73 (the doors' edge caught the headphones' cord as he squeezed out): the
    // walkman (cast/walkman.js's drawing, lying on its back, its top end propped up a few degrees by
    // the belt clip under it) and the headphones beside it on the mat, the lead between them. They
    // drop from his hip and his neck and land at `at` (o.walkman.at, by default bar 73 + 2/12 s);
    // the walkman bounces once (2.5 cm, two drawings) and lies still; the band of the headphones
    // springs once. They lie there till o.walkman.gone (when she picks them up); o.walkman false:
    // not there. Drawn live, as cels over the painting, in the light of where they lie (under()).
    const WALKMAN = { x: -7.8, z: -204.55, yaw: 0.55, from: [-7.95, 0.85, -205.1], fromYaw: 1.25 };
    const PHONES = { x: -7.45, z: -205.1, yaw: -0.5, from: [-7.7, 1.35, -205.3], fromYaw: 0.9 };
    const MATY = 0.036, GRAV = 9.8, WM = { HW: 0.044, HT: 0.112, DEP: 0.03 };
    // the headphones' parts (cast/riku.js's cup and paints): the pad's radius, the shell's, the
    // pad's thickness, the shell's rim and back behind the pad's face; the band's radius lying free
    const CUP = { r: 0.0224, rs: 0.0251, pad: 0.008, rim: 0.003, back: 0.0095 }, BAND = 0.072;
    const PH = { foam: '#f08c3a', foamShade: '#c9642a', foamLight: '#f9b168', foamPore: '#a14c1f', shell: '#3a3a44', shellLight: '#6f7180', band: '#b9bcc6', bandShade: '#7c8090', vinyl: '#2c2c33', vinylLight: '#5c5c66', cord: '#2a2a31', cordLight: '#6c6c78' };
    const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const unit3 = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
    const rot3 = (v, ax, an) => { const c = Math.cos(an), s = Math.sin(an), k = unit3(ax), d = dot3(k, v), x = cross3(k, v); return [v[0] * c + x[0] * s + k[0] * d * (1 - c), v[1] * c + x[1] * s + k[1] * d * (1 - c), v[2] * c + x[2] * s + k[2] * d * (1 - c)]; };
    // where they are at t: null before they fall; from gone on (she has picked the walkman up)
    // wp is null and gone true, and the headphones still lie where they fell
    function matState(t, o = {}) {
        if (o.walkman === false) return null;
        const w = o.walkman ?? {}, at = w.at ?? B(73) + 2 / 12, gone = w.gone ?? Infinity;
        const T0 = Math.sqrt((2 * (WALKMAN.from[1] - 0.05)) / GRAV), T1 = Math.sqrt((2 * (PHONES.from[1] - 0.04)) / GRAV);
        if (t < at - Math.max(T0, T1)) return null;
        const tt = twos(t, at);
        // the walkman: falling (tumbling over), then the bounce, then still
        let wp, wyaw, roll = 0, hop = 0;
        if (tt < at) {
            const u = clamp(1 - (at - tt) / T0);
            wp = [lerp(WALKMAN.from[0], WALKMAN.x - 0.05, u), lerp(WALKMAN.from[1], 0.05, u * u), lerp(WALKMAN.from[2], WALKMAN.z - 0.06, u)];
            wyaw = lerp(WALKMAN.fromYaw, WALKMAN.yaw + 0.25, u); roll = 1.1 * (1 - u);
            if (u <= 0) wp = null;
        } else {
            const tb = 0.15, k = clamp((tt - at) / tb), d = tt - at;
            hop = k < 1 ? 0.025 * 4 * k * (1 - k) : 0;
            wp = [lerp(WALKMAN.x - 0.05, WALKMAN.x, k), MATY, lerp(WALKMAN.z - 0.06, WALKMAN.z, k)];
            wyaw = lerp(WALKMAN.yaw + 0.25, WALKMAN.yaw, k);
            roll = k < 1 ? 0.18 * Math.sin(Math.PI * k) : 0;
            if (d > 10) roll = 0;
        }
        // the headphones: falling (the band hanging, turning), then lying, the band springing once
        let pp, pyaw, hang = 0, spring = 0;
        if (tt < at) {
            const u = clamp(1 - (at - tt) / T1);
            pp = [lerp(PHONES.from[0], PHONES.x, u), lerp(PHONES.from[1], MATY, u * u), lerp(PHONES.from[2], PHONES.z, u)];
            pyaw = lerp(PHONES.fromYaw, PHONES.yaw, u); hang = 1 - u;
            if (u <= 0) pp = null;
        } else {
            const k = clamp((tt - at) / 0.25);
            pp = [PHONES.x, MATY, PHONES.z]; pyaw = PHONES.yaw; spring = k < 1 ? Math.sin(Math.PI * 2 * k) * (1 - k) : 0;
        }
        if (t >= gone) wp = null;
        return { wp, wyaw, roll, hop, pp, pyaw, hang, spring, landed: tt >= at, gone: t >= gone };
    }
    // the walkman's frame (cast/walkman.js: o the middle of its back's top edge, U across, D down
    // its height, N out of its face): lying on its back, yaw the way its foot points, its top
    // end propped up by the clip, rolled while it tumbles
    function walkmanFrame(p, yaw, roll, hop) {
        let D = [Math.sin(yaw), 0, Math.cos(yaw)], U = [-Math.cos(yaw), 0, Math.sin(yaw)], N = [0, 1, 0];
        if (roll) { U = rot3(U, D, roll); N = rot3(N, D, roll); }
        const th = 0.1, D2 = unit3(add3(mul(D, Math.cos(th)), N, -Math.sin(th))), N2 = cross3(U, D2);
        const ctr = [p[0], p[1] + hop + (WM.HT / 2) * Math.sin(th) + (WM.DEP / 2) * Math.cos(th) + Math.abs(roll) * 0.03, p[2]];
        return { o: add3(add3(ctr, D2, -WM.HT / 2), N2, -WM.DEP / 2), U, D: D2, N: N2, ctr };
    }
    // a small prop's line: thinner as it is smaller on the screen (as cast/rikufig.js does for a
    // small figure), so that its outline does not eat it
    function propLine(g, px, fn) {
        const k = clamp(px / (Cel.LINE * 30), 0.25, 1);
        if (k > 0.999 || !g.canvas) return fn();
        const m = g.getTransform(), opt0 = (Cel.local(g, 1) * Math.hypot(m.a, m.b)) / (g.canvas.width / W);
        Cel.optical(opt0 * k);
        try { return fn(); } finally { Cel.optical(opt0); }
    }
    // one cup of the headphones: Cc the pad's face centre, n out of the foam, a towards the yoke;
    // fk the foam's size (1: inside the shell's rim; more: the sponge overhanging the shell, as
    // it does on these headphones, so that from behind it rings the shell in orange)
    function phoneCup(g, c, Cc, n, a, L, seed, fk = 1) {
        const b = cross3(n, a), at = (d) => add3(Cc, n, -d), pc3 = (p) => c.pt(p);
        const ring = (ctr, r, m = 24) => Array.from({ length: m }, (_, i) => { const th = (i / m) * Math.PI * 2; return pc3(add3(add3(ctr, a, r * Math.cos(th)), b, r * Math.sin(th))); });
        const facing = dot3(n, unit3([c.eye[0] - Cc[0], c.eye[1] - Cc[1], c.eye[2] - Cc[2]]));
        const shell = P.hull([...ring(at(CUP.rim), CUP.rs), ...ring(at(CUP.back), CUP.rs * 0.97)]).map((q) => [q[0], q[1]]);
        const pad = P.hull([...ring(Cc, CUP.r * fk), ...ring(at(CUP.pad), CUP.r * 0.98 * fk)]).map((q) => [q[0], q[1]]);
        const o = pc3(Cc), pa = pc3(add3(Cc, a, CUP.r * fk)), pb = pc3(add3(Cc, b, CUP.r * fk));
        const ua = [pa[0] - o[0], pa[1] - o[1]], ub = [pb[0] - o[0], pb[1] - o[1]];
        const A = ua[0] * ua[0] + ub[0] * ub[0], Bq = ua[0] * ua[1] + ub[0] * ub[1], Dq = ua[1] * ua[1] + ub[1] * ub[1];
        const tr = (A + Dq) / 2, df = Math.sqrt(Math.max(0, ((A - Dq) / 2) ** 2 + Bq * Bq)), E = { x: o[0], y: o[1], rx: Math.sqrt(tr + df), ry: Math.sqrt(Math.max(0, tr - df)), rot: 0.5 * Math.atan2(2 * Bq, A - Dq) };
        const css3 = (name, k) => css(L(C(PH[name]), k));
        // the yoke: the slider's housing on the shell's rim towards the band
        const yoke = () => {
            const top = add3(at(0.006), a, CUP.rs - 0.002), cs = [];
            for (const sa of [0, 0.013]) for (const sb of [-0.0042, 0.0042]) for (const sn of [-0.0035, 0.0035]) cs.push(pc3(add3(add3(top, a, sa), add3(mul(b, sb), n, sn))));
            Cel.piece(g, { shape: P.hull(cs).map((q) => [q[0], q[1]]), fill: css3('shell', 0.3), seed: seed + 'y', line: { w: Cel.FINE } });
        };
        const foam = () => Cel.piece(g, {
            shape: pad, fill: css3('foam', 0.3), seed: seed + 'f', line: { w: Cel.FINE },
            shade: [
                [Cel.ellipse(E.x + E.rx * 0.55, E.y + E.ry * 0.62, E.rx * 1.0, E.ry * 0.9, E.rot + 0.4, 14), css3('foamShade', -0.4)],
                [Cel.ellipse(E.x - E.rx * 0.34, E.y - E.ry * 0.38, E.rx * 0.36, E.ry * 0.26, E.rot - 0.5, 10), css3('foamLight', 0.6)],
            ],
            inside: (gg) => {
                if (E.rx < 9 || facing < 0.1) return;
                // the foam's pores: small uneven dabs, darker in its shade
                const r = P.rng(seed + 'pores'), cn = Math.cos(E.rot + 0.4), sn = Math.sin(E.rot + 0.4), m = Math.round(clamp(E.rx * E.ry / 18, 8, 70));
                for (let i = 0; i < m; i++) {
                    const an = r() * Math.PI * 2, d = Math.sqrt(r()) * 0.92, px = E.x + Math.cos(an) * E.rx * d, py = E.y + Math.sin(an) * E.ry * d, q = 0.4 + r() * r() * 1.0;
                    const ex = px - (E.x + E.rx * 0.55), ey = py - (E.y + E.ry * 0.62);
                    const inShade = ((ex * cn + ey * sn) / E.rx) ** 2 + ((-ex * sn + ey * cn) / (E.ry * 0.9)) ** 2 < 1;
                    gg.fillStyle = inShade ? css3('foamPore', -0.4) : r() < 0.25 ? css3('foamLight', 0.6) : css3('foamShade', -0.2);
                    gg.beginPath(); gg.ellipse(px, py, q * 1.1, q * 0.75, r() * 3, 0, Math.PI * 2); gg.fill();
                }
            },
        });
        if (facing >= 0) {
            yoke();
            // the shell, its light a sliver inside the rim on the side towards the light (the store's,
            // behind and above: the far side of the rim on the screen)
            const rim = ring(at(CUP.rim), CUP.rs * 0.93, 32), inn = ring(at(CUP.rim), CUP.rs * 0.78, 32), lit = (q) => -(q[1] - E.y);
            const sel = rim.map((q, i) => [q, inn[i], lit(q)]).filter((z) => z[2] > E.ry * 0.25);
            const sliver = sel.length > 2 ? [...sel.map((z) => z[0]), ...sel.map((z) => z[1]).reverse()] : null;
            Cel.piece(g, { shape: shell, fill: css3('shell', 0.3), seed: seed + 's', shade: sliver ? [[sliver, css3('shellLight', 0.5)]] : [] });
            foam();
        } else {
            foam();
            Cel.piece(g, { shape: shell, fill: css3('shell', -0.3), seed: seed + 's' });
            yoke();
        }
        return { E, yokeAt: add3(add3(at(0.006), a, CUP.rs + 0.011), n, 0), low: add3(at(0.004), a, -CUP.rs) };
    }
    // the headphones' geometry: the band (25 points) and the cups { Cc the pad's middle, n its
    // normal, a towards the band, sd −1 left (the cord's) / 1 right }
    function phonesGeo(p, yaw, hang, spring, po = {}) {
        const gy = po.gy ?? MATY;
        const fa = [Math.sin(yaw), 0, Math.cos(yaw)], fb = [Math.cos(yaw), 0, -Math.sin(yaw)], up = [0, 1, 0];
        // the band's plane: lying (hang 0) or hanging (hang 1); po.tilt its own (negative: the band
        // arched up over the cups standing on their rims, leaning towards −fa)
        const tilt = po.tilt ?? lerp(0.18, 1.35, hang), bA = unit3(add3(mul(fa, Math.cos(tilt)), up, Math.sin(tilt)));
        const half = 0.6 * Math.PI + 0.05 * spring;
        const lift = (q) => q;
        const band = [];
        for (let i = 0; i <= 24; i++) {
            const ph = -half + (2 * half * i) / 24;
            band.push(lift(add3(add3(p, fb, BAND * Math.sin(ph)), bA, -BAND * Math.cos(ph) * 0.92)));
        }
        // lifted so that the lowest of it rests on the mat
        const minY = Math.min(...band.map((q) => q[1]));
        const dy = p[1] + 0.004 - minY;
        for (const q of band) q[1] += dy;
        const ends = [band[0], band[band.length - 1]];
        const cups = ends.map((e, i) => {
            const sd = i ? 1 : -1, toward = unit3([p[0] - e[0], 0, p[2] - e[2]]);
            const n = unit3(add3(add3(add3(up, toward, 0.32 + 0.1 * spring), fa, -0.1 * hang), po.faces?.[i] ?? po.face ?? [0, 0, 0], 1));
            const aDir = unit3(add3(bA, n, -dot3(bA, n)));
            const Cc = add3(add3(e, aDir, -(CUP.rs + 0.011)), n, CUP.back * 0.9);
            Cc[1] = Math.max(Cc[1], gy + CUP.back + 0.006 * (1 - hang));
            return { Cc, n, a: aDir, sd };
        });
        return { band, cups };
    }
    // the headphones lying on the mat: the band on its side in a loose arc, the cups at its ends
    // turned up, a little towards each other; while falling the band hangs from where it was torn
    // (po: gy the ground's height, MATY on the mat; sh the shadows' offset on it [dx, dz], or
    // false when the caller lays them; tilt the band's own; face a bias added to both cups'
    // normals, faces [left cup's, right cup's] one for each; geo a geometry of their own, as
    // phonesGeo gives it: the pair standing on the pavement, lieGeo)
    function phones(g, c, p, yaw, hang, spring, L, seed, po = {}) {
        const gy = po.gy ?? MATY, shd = po.sh === undefined ? [0.012, 0.03] : po.sh;
        const { band, cups } = po.geo ?? phonesGeo(p, yaw, hang, spring, po);
        const pts = band.map((q) => c.pt(q)), ppx = Math.hypot(pts[0][0] - pts[24][0], pts[0][1] - pts[24][1]);
        return propLine(g, ppx * 0.7, () => {
            const sc = c.P({ x: p[0], y: p[1], z: p[2] }).s, wd = Math.max(1, 0.006 * sc);
            // the cord's end at the left cup and the band's shadow on the mat first
            if (!hang && shd) {
                const sh = band.map((q) => c.pt([q[0] + shd[0], gy + 0.001, q[2] + shd[1]]));
                Cel.line(g, sh, { w: wd * 1.2, color: 'rgba(10,12,24,0.35)', taper: [0.2, 0.2], tip: 0.5, press: 0, seed: seed + 'bs' });
                for (const cp of cups) { const m = c.P({ x: cp.Cc[0] + shd[0] * 1.6, y: gy, z: cp.Cc[2] + shd[1] * 1.15 }); P.dab(g, m.x, m.y, 0.032 * m.s, 0.014 * m.s, 0, '#0b0d18', { alpha: 0.35, seed: seed + 'cs' + cp.sd }); }
            }
            // the far cup, the band, the near cup (by depth)
            const order = cups.slice().sort((u, v) => c.depth(v.Cc) - c.depth(u.Cc));
            const drawBand = () => {
                // the steel strip on its edge: its top edge bright, its face in the band's paint
                Cel.line(g, pts, { w: wd + Cel.LINE * 0.9, color: Cel.INK, taper: [0, 0], tip: 1, press: 0, seed: seed + 'bo' });
                Cel.line(g, pts, { w: wd, color: css(L(C(PH.band), 0.3)), taper: [0, 0], tip: 1, press: 0, seed: seed + 'bf' });
                Cel.line(g, pts.map(([x, y]) => [x, y - wd * 0.3]).slice(2, -2), { w: wd * 0.35, color: css(L(C('#eef0f4'), 0.6)), taper: [0.2, 0.2], tip: 0.3, press: 0, seed: seed + 'bl' });
                // the vinyl pad over its middle
                const mid = pts.slice(9, 16);
                Cel.line(g, mid, { w: wd * 2.2 + Cel.LINE * 0.9, color: Cel.INK, taper: [0, 0], tip: 1, press: 0, seed: seed + 'vo' });
                Cel.line(g, mid, { w: wd * 2.2, color: css(L(C(PH.vinyl), 0.2)), taper: [0, 0], tip: 1, press: 0, seed: seed + 'vf' });
                Cel.line(g, mid.map(([x, y]) => [x, y - wd * 0.6]).slice(1, -1), { w: wd * 0.5, color: css(L(C(PH.vinylLight), 0.5)), taper: [0.3, 0.3], tip: 0.3, press: 0, seed: seed + 'vl' });
                // the sliders: thin steel out of each end of the band into the yoke, notched
                for (const cp of cups) {
                    const e = cp.sd < 0 ? band[0] : band[24], y = add3(add3(cp.Cc, cp.a, CUP.rs + 0.011), cp.n, -0.006);
                    const s0 = c.pt(e), s1 = c.pt(y);
                    Cel.line(g, [s0, s1], { w: wd * 0.55 + Cel.FINE * 0.8, color: Cel.INK, taper: [0, 0], tip: 1, press: 0, seed: seed + 'so' + cp.sd });
                    Cel.line(g, [s0, s1], { w: wd * 0.55, color: css(L(C(PH.band), 0.5)), taper: [0, 0], tip: 1, press: 0, seed: seed + 'sf' + cp.sd });
                }
            };
            const res = {};
            order.forEach((cp, i) => {
                if (i === 1) drawBand();
                res[cp.sd] = phoneCup(g, c, cp.Cc, cp.n, cp.a, L, seed + cp.sd, cp.fk);
            });
            if (order.length < 2) drawBand();
            return { cord: res[-1]?.low ?? cups[0].Cc, cups };
        });
    }
    // (the plug's height on the walkman lying still on the mat)
    let PLUGY = null;
    const lyingPlugY = () => {
        if (PLUGY === null) { const f = walkmanFrame([WALKMAN.x, MATY, WALKMAN.z], WALKMAN.yaw, 0, 0); PLUGY = Walkman.plug({ o: f.o, U: f.U, D: f.D, N: f.N }).at[1]; }
        return PLUGY;
    };
    function matThings(g, c, view, t, o) {
        const st = matState(t, o);
        if (!st) return;
        const L = (col, k) => under(view, col, WALKMAN.x, WALKMAN.z, t, k, 0.1);
        const LV = [0.15, 0.75, -0.65];
        // the walkman (from gone on in her hand: she draws it; o.walkman.held(t) is its frame there,
        // and the lead runs from its plug, up in the air at her hand, down to the mat)
        let plugAt = null, plugDir = null, wf = null;
        const held = st.gone && o.walkman && typeof o.walkman.held === 'function' ? o.walkman.held(t) : null;
        if (held && typeof Walkman !== 'undefined' && Walkman.plug) { const pl = Walkman.plug(held); if (pl) { plugAt = pl.at; plugDir = pl.dir; } }
        if (st.wp && typeof Walkman !== 'undefined' && Walkman.draw) {
            wf = walkmanFrame(st.wp, st.wyaw, st.roll, st.hop);
            const m = c.P({ x: wf.ctr[0], y: wf.ctr[1], z: wf.ctr[2] });
            if (m.depth > 0.3) {
                // its shadow on the mat: soft, thrown forward by the store's light
                const sm = c.P({ x: st.wp[0] + 0.02, y: MATY, z: st.wp[2] + 0.04 });
                if (st.landed) P.dab(g, sm.x, sm.y, 0.07 * sm.s, 0.035 * sm.s, 0, '#0b0d18', { alpha: 0.4 - st.hop * 6, seed: 'wms' });
                propLine(g, 0.11 * m.s, () => Walkman.draw(g, c, { o: wf.o, U: wf.U, D: wf.D, N: wf.N }, { L, LV, t, play: 0, spin: 0 }));
                const pl = Walkman.plug ? Walkman.plug({ o: wf.o, U: wf.U, D: wf.D, N: wf.N }) : null;
                if (pl) { plugAt = pl.at; plugDir = pl.dir; }
            }
        }
        // the headphones, and the lead from the plug to the left cup
        if (st.pp) {
            const r = phones(g, c, st.pp, st.pyaw, st.hang, st.spring, L, 'ph');
            if (plugAt && r) {
                const a = plugAt, e = r.cord, mid = [(a[0] + e[0]) / 2 + 0.06, MATY + 0.004 + 0.12 * st.hang, (a[2] + e[2]) / 2 - 0.05];
                // (lifted in her hand, it hangs from the plug to the mat: the third point drops most of
                // the way; lying, a stays on the mat and this is the lying lead)
                const rest = held ? lyingPlugY() : a[1], drop = Math.max(0, a[1] - rest), hangY = MATY + 0.005 + 0.06 * st.hang + drop * 0.22;
                const ctl = [a, add3(a, plugDir, 0.025), [lerp(a[0], mid[0], 0.6 - 0.35 * clamp(drop / 0.3)), hangY, lerp(a[2], mid[2], 0.6 - 0.35 * clamp(drop / 0.3)) + 0.04], mid, [lerp(mid[0], e[0], 0.5) - 0.04, MATY + 0.004, lerp(mid[2], e[2], 0.5) + 0.05], e];
                const dense = [];
                for (let i = 0; i < ctl.length - 1; i++) {
                    const p0 = ctl[Math.max(0, i - 1)], p1 = ctl[i], p2 = ctl[i + 1], p3 = ctl[Math.min(ctl.length - 1, i + 2)];
                    for (let k = 0; k < 8; k++) { const u = k / 8; dense.push(p1.map((_, j) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * u + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * u * u + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * u * u * u))); }
                }
                dense.push(e);
                for (const q of dense) q[1] = Math.max(q[1], MATY + 0.002);
                const pts = dense.map((q) => c.pt(q)), sc = c.P({ x: mid[0], y: mid[1], z: mid[2] }).s, wd = Math.max(0.8, 0.0028 * sc);
                propLine(g, sc * 0.1, () => {
                    if (!st.hang) Cel.line(g, dense.map((q) => c.pt([q[0] + 0.006, MATY + 0.001, q[2] + 0.014])), { w: wd * 1.3, color: 'rgba(10,12,24,0.3)', taper: [0.2, 0.2], tip: 0.4, press: 0, seed: 'cds' });
                    Cel.line(g, pts, { w: wd + Cel.LINE * 0.9, color: Cel.INK, taper: [0, 0], tip: 1, press: 0, seed: 'cdo' });
                    Cel.line(g, pts, { w: wd, color: css(L(C(PH.cord), 0.2)), taper: [0, 0], tip: 1, press: 0, seed: 'cdf' });
                    Cel.line(g, pts.map(([x, y]) => [x - wd * 0.2, y - wd * 0.25]).slice(3, -3), { w: wd * 0.3, color: css(L(C(PH.cordLight), 0.5)), taper: [0.15, 0.15], tip: 0.3, press: 0.2, seed: 'cdl' });
                });
            }
        }
    }

    // ------------------------------------------------------------------ the walkman where it fell
    // (the outro) Chorus 3 drops it over the avenue (bar 153) and it lands on the store's
    // pavement: it lies there on its side (on the long edge, its belt clip tipping the face 10° up
    // to the sky, the keys' end towards the pavement views), a fresh scuff on its corner and a
    // skid on the tile behind it; the headphones lie beside it on their band, the lead between
    // them in a loose S. Its tape runs to the end: the reels turn (on twos) until o.stop (bar 180),
    // then PLAY pops up (its lamp goes out) and they stop. Drawn live, in the morning's light, its
    // long shadows thrown towards us by the low sun up the road. LIE: where, in the road's frame
    // (phones: the headphones' middle; phonesYaw: their cups' line, from the far cup to the near;
    // lean: the band's arch leaning (− back, away from the pavement views); faces: which way each cup's foam is turned,
    // the far cup's (the lead's) and the near cup's).
    const LIE = { x: -6.43, z: -203.8, psi: -5, tilt: 10, phones: [-6.61, -203.78], phonesYaw: 2.7, lean: -0.2, gy: 0.031 };
    LIE.faces = [[0.7, 0.05, 0.72], [-0.16, 0.12, -1]];
    // the headphones where they fell: standing on the pavement on the rims of their cups, the band
    // an arch on its edge between them, seen from the pavement views across its face, so that it
    // reads as an arc; the cups turned on their sliders: the near one (the right cup, the gull's)
    // its orange foam to the pavement views, the far one (the left cup, the lead's) its shell to
    // them, its foam's overhang ringing it in orange, its face up the road (to the store's front);
    // the sponges overhang their shells (fk). Geometry as phonesGeo's.
    function lieGeo() {
        const yaw = LIE.phonesYaw, fb = [Math.cos(yaw), 0, -Math.sin(yaw)], fa = [Math.sin(yaw), 0, Math.cos(yaw)];
        const upL = unit3(add3([0, 1, 0], fa, Math.tan(LIE.lean)));
        // (high enough that the cups' rims stand on the pavement)
        const FK = 1.3, p = [LIE.phones[0], LIE.gy + (CUP.rs + 0.011 + CUP.r * FK) * upL[1] + 0.001, LIE.phones[1]];
        const half = 0.5 * Math.PI, band = [];
        for (let i = 0; i <= 24; i++) { const ph = -half + (2 * half * i) / 24; band.push(add3(add3(p, fb, BAND * 0.96 * Math.sin(ph)), upL, BAND * Math.cos(ph) * 0.92)); }
        const cups = [band[0], band[24]].map((e, i) => {
            const sd = i ? 1 : -1, f0 = unit3(LIE.faces[i]);
            const n = unit3(add3(f0, upL, -dot3(f0, upL)));
            return { Cc: add3(e, upL, -(CUP.rs + 0.011)), n, a: upL, sd, fk: FK };
        });
        return { band, cups, p };
    }
    // the light of the morning on a prop or a figure at p: (paint, k) → paint, k −1 turned from the
    // sun … 1 to it; painted as the morning's paintings are (lit() with the sun, then dawnPx)
    function dawnFig(c, col, k, p) {
        const was = DAWN;
        DAWN = true;
        try { return dawnCol(lit(c, 0, C(col), [SUND[0] * k, 0.45, SUND[2] * k], p)); } finally { DAWN = was; }
    }
    // a long soft shadow on the pavement: the footprint pts (x, z) of something h high, drawn
    // out away from the sun (towards −z) as far as the low sun throws it
    function longShadow(g, c, pts, h, a = 0.32, seed = 'ls') {
        const L0 = h / Math.tan(SUNEL * DEG), dx = -SUND[0] / Math.hypot(SUND[0], SUND[2]), dz = -SUND[2] / Math.hypot(SUND[0], SUND[2]), y = LIE.gy + 0.001;
        // (cut where it passes under the eye: what is behind the camera is not drawn)
        const far = pts.map(([x, z]) => {
            const d0 = c.depth([x, y, z]), d1 = c.depth([x + dx, y, z + dz]) - d0, l = d1 < 0 ? Math.min(L0, Math.max(0, (d0 - 0.25) / -d1)) : L0;
            return [x + dx * l, z + dz * l];
        });
        if (pts.some(([x, z]) => c.depth([x, y, z]) < 0.3)) return;
        const hull = P.hull([...pts, ...far].map(([x, z]) => { const m = c.P({ x, y, z }); return [m.x, m.y]; }));
        if (hull.length < 3) return;
        const a0 = c.pt([pts[0][0], y, pts[0][1]]), a1 = c.pt([pts[0][0] + dx * L0 * 0.25, y, pts[0][1] + dz * L0 * 0.25]);
        P.soft(g, 3, (gg) => { P.path(gg, hull.map((q) => [q[0], q[1]])); const gr = gg.createLinearGradient(a0[0], a0[1], a1[0], a1[1]); gr.addColorStop(0, css(pc('#3c4060'), a)); gr.addColorStop(1, css(pc('#3c4060'), a * 0.25)); gg.fillStyle = gr; gg.fill(); });
        void seed;
    }
    // its frame (cast/walkman.js's { o, U, D, N }) where it lies
    function lyingFrame() {
        const ps = LIE.psi * DEG, tl = LIE.tilt * DEG, N0 = [-Math.sin(ps), 0, -Math.cos(ps)], D = [-N0[2], 0, N0[0]];
        const N = add3(mul(N0, Math.cos(tl)), [0, 1, 0], Math.sin(tl)), U = add3(mul([0, 1, 0], Math.cos(tl)), N0, -Math.sin(tl));
        const C0 = [LIE.x, LIE.gy + WM.HW * Math.cos(tl) + (WM.DEP / 2) * Math.sin(tl), LIE.z];
        return { o: add3(add3(C0, D, -WM.HT / 2), N, -WM.DEP / 2), U, D, N, ctr: C0 };
    }
    // o: { stop (bar 180), reels (default t < stop), playUp (default t >= stop), view (for the light) }
    function lying(g, c, t, o = {}) {
        const stop = o.stop ?? Song.B(180), tt = twos(t), reels = o.reels ?? tt < stop, up = o.playUp ?? !reels;
        const f = lyingFrame(), m = c.P({ x: f.ctr[0], y: f.ctr[1], z: f.ctr[2] });
        if (m.depth < 0.3 || m.x < -400 || m.x > W + 400) return;
        const L = (col, k) => dawnFig(c, col, k, f.ctr), LV = unit3([SUND[0] + 0.1, 0.45, SUND[2]]);
        // the shadows first: the walkman's, the headphones', on the pavement
        const fp = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const q = add3(add3(f.ctr, f.D, a * WM.HT / 2), f.N, b * WM.DEP / 2); return [q[0], q[2]]; });
        longShadow(g, c, fp, 0.09, 0.34, 'lsw');
        const pp = [LIE.phones[0], LIE.gy, LIE.phones[1]], geo = lieGeo();
        // the headphones': each cup's, and the band's arch drawn out long towards us; under each
        // cup's rim where it stands, a dark touch
        for (const cp of geo.cups) {
            const sm = c.P({ x: cp.Cc[0], y: LIE.gy + 0.001, z: cp.Cc[2] });
            P.soft(g, 2, (gg) => P.dab(gg, sm.x, sm.y, 0.022 * sm.s, 0.006 * sm.s, 0, '#22263a', { alpha: 0.45, seed: 'lcs' + cp.sd }));
            const b = unit3(cross3(cp.n, cp.a)), w = [b[0] * CUP.rs, b[2] * CUP.rs], d = [cp.n[0] * 0.012, cp.n[2] * 0.012];
            longShadow(g, c, [[cp.Cc[0] - w[0] - d[0], cp.Cc[2] - w[1] - d[1]], [cp.Cc[0] + w[0] - d[0], cp.Cc[2] + w[1] - d[1]], [cp.Cc[0] + w[0] + d[0], cp.Cc[2] + w[1] + d[1]], [cp.Cc[0] - w[0] + d[0], cp.Cc[2] - w[1] + d[1]]], 2 * CUP.rs, 0.26, 'lsc' + cp.sd);
        }
        {
            const hs = Math.hypot(SUND[0], SUND[2]), dx = -SUND[0] / hs, dz = -SUND[2] / hs, tn = Math.tan(SUNEL * DEG), y = LIE.gy + 0.001;
            const sh = geo.band.map((q) => { let l = (q[1] - LIE.gy) / tn; const d0 = c.depth([q[0], y, q[2]]), d1 = c.depth([q[0] + dx, y, q[2] + dz]) - d0; if (d1 < 0) l = Math.min(l, Math.max(0, (d0 - 0.3) / -d1)); return c.pt([q[0] + dx * l, y, q[2] + dz * l]); });
            const sc = c.P({ x: pp[0], y: pp[1], z: pp[2] }).s;
            P.soft(g, 2, (gg) => Cel.line(gg, sh, { w: Math.max(1.5, 0.007 * sc), color: css(pc('#3c4060'), 0.26), taper: [0.1, 0.3], tip: 0.5, press: 0, seed: 'lsb' }));
        }
        // the skid on the tile behind it, where it slid to a stop
        {
            const r = P.rng('skid');
            for (let k = 0; k < 6; k++) {
                const x = LIE.x - 0.03 + r() * 0.07, z0 = LIE.z + 0.04 + r() * 0.03, z1 = z0 + 0.06 + r() * 0.08, a = c.pt([x, LIE.gy + 0.001, z0]), b = c.pt([x + 0.01 * (r() - 0.5), LIE.gy + 0.001, z1]);
                P.rule(g, a, b, css(dawnFig(c, '#c4c2b8', 0.2, f.ctr)), Math.max(0.6, 0.0015 * m.s), { seed: 'skid' + k, alpha: 0.55 + 0.3 * r(), dry: 0.3 });
            }
        }
        // the headphones and the lead (standing on their cups, lieGeo: the near cup's foam to the
        // pavement views, so that the pair reads from low down and the gull's peck lands on it; the
        // far cup's, the lead's, up the road, so that from the store's front too they are
        // «something orange»)
        const ph = phones(g, c, geo.p, LIE.phonesYaw, 0, 0, L, 'lph', { gy: LIE.gy, sh: false, geo });
        // the walkman, its reels turning till the tape runs out; PLAY pops up then
        const spin = Math.max(0, (reels ? tt : stop) - Song.B(150)), pop = (tt - stop) * 12;
        const play = up ? (pop >= 0 && pop < 1 ? 0.45 : 0) : 1;
        if (typeof Walkman !== 'undefined' && Walkman.draw) {
            propLine(g, 0.11 * m.s, () => Walkman.draw(g, c, { o: f.o, U: f.U, D: f.D, N: f.N }, { L, LV, t, play, spin }));
            // the fresh scuff on its corner (the bottom end's edge, where it hit the pavement)
            const at = (u, v, w) => c.pt(add3(add3(add3(f.o, f.U, u), f.D, v), f.N, w)), r = P.rng('scuff');
            for (let k = 0; k < 7; k++) {
                const u = -0.04 + r() * 0.02, v = 0.096 + r() * 0.012, du = 0.004 + r() * 0.008;
                P.rule(g, at(u, v, WM.DEP + 0.0004), at(u + du, v + 0.004 * (r() - 0.5), WM.DEP + 0.0004), css(L(C('#e9e6dc'), 0.3)), Math.max(0.6, 0.0007 * m.s), { seed: 'scf' + k, alpha: 0.75, dry: 0.4 });
            }
            const pl = Walkman.plug ? Walkman.plug({ o: f.o, U: f.U, D: f.D, N: f.N }) : null;
            if (pl && ph) lieLead(g, c, pl.at, pl.dir, ph.cord, L, m.s);
        }
    }
    // the lead lying from the plug to the headphones: off the plug, down to the pavement, a loose
    // S out towards us and back, a little slack lifted where it crosses itself
    function lieLead(g, c, a, dir, e, L, sc) {
        const gy = LIE.gy + 0.003, mid = [(a[0] + e[0]) / 2 + 0.01, gy, Math.min(a[2], e[2]) - 0.075];
        const ctl = [a, add3(a, dir, 0.02), [a[0] - 0.01, gy + 0.004, a[2] - 0.03], [lerp(a[0], mid[0], 0.5) + 0.02, gy, mid[2] + 0.01], mid, [lerp(mid[0], e[0], 0.6) - 0.025, gy, lerp(mid[2], e[2], 0.5) - 0.01], e];
        const dense = [];
        for (let i = 0; i < ctl.length - 1; i++) {
            const p0 = ctl[Math.max(0, i - 1)], p1 = ctl[i], p2 = ctl[i + 1], p3 = ctl[Math.min(ctl.length - 1, i + 2)];
            for (let k = 0; k < 8; k++) { const u = k / 8; dense.push(p1.map((_, j) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * u + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * u * u + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * u * u * u))); }
        }
        dense.push(e);
        for (const q of dense) q[1] = Math.max(q[1], gy - 0.001);
        const pts = dense.map((q) => c.pt(q)), wd = Math.max(0.8, 0.0028 * sc);
        propLine(g, sc * 0.1, () => {
            // its shadow: thrown towards us, a thin dark line just in front of it
            Cel.line(g, dense.map((q) => c.pt([q[0] - 0.002, LIE.gy + 0.001, q[2] - 0.004 - (q[1] - gy) * 12])), { w: wd * 1.4, color: css(pc('#3c4060'), 0.35), taper: [0.2, 0.2], tip: 0.4, press: 0, seed: 'lls' });
            Cel.line(g, pts, { w: wd + Cel.LINE * 0.9, color: Cel.INK, taper: [0, 0], tip: 1, press: 0, seed: 'llo' });
            Cel.line(g, pts, { w: wd, color: css(L(C(PH.cord), 0.2)), taper: [0, 0], tip: 1, press: 0, seed: 'llf' });
            Cel.line(g, pts.map(([x, y]) => [x - wd * 0.2, y - wd * 0.25]).slice(3, -3), { w: wd * 0.3, color: css(L(C(PH.cordLight), 0.8)), taper: [0.15, 0.15], tip: 0.3, press: 0.2, seed: 'lll' });
        });
    }

    // ------------------------------------------------------------------ the gull
    // (the outro) A gull of the river's mouth (cast/gull.js's paints: white, the grey mantle, black
    // wing tips with white spots at their ends, the yellow bill with its red spot, pink legs), near:
    // a bird drawn in profile in its own plane in metres (GULL: x forward, the headphones' way, y up
    // from the pavement) and put through the camera, so that its size and perspective are the
    // pavement's. Its drawings were studied on photographs of a black-tailed gull touching down and
    // walking (kept out of the repo): touching down the wings are raised over the back in a V, bent
    // at the wrist, the near one showing its underside (white coverts, the flight feathers grey and
    // lit through, the black hand with white mirrors, the primaries apart as fingers, the
    // secondaries' ends a row of rounded tips), the far one its grey upper side with its white
    // trailing edge; the tail fanned, the legs down and striding. Folded: the grey wing over the
    // side, its tertials' white crescents at its back, the black primaries crossing over the white
    // tail and well past it, a white spot at each one's tip; the bill's lower mandible bulging at
    // the gonys, the red spot there.
    // It comes down from the upper left over the road, wings beating up and forward, legs let down
    // and the tail fanned, and lands at o.land to the left of the headphones, wings up, folded over
    // four drawings; it looks at the walkman, its head tilted, takes a step in, pecks once at the
    // near cup's pad at o.peck, and at o.stop (PLAY popping up) starts: the head up, the wings half
    // open, a hop back; then still, looking at it again, head tilted. On twos. Backlit by the low
    // sun up the road: its near side in the sky's shade, warm light along its top and front edges,
    // cooler under the belly, its legs' long shadows thrown towards us.
    const GULL = { x0: -6.905, x1: -6.87, z: -203.74, hip: [0, 0.095], piv: [0.048, 0.258] };
    // the skin (body, neck and head in one outline, from the bill's base over the crown and down the
    // back to the tail and back along the belly and the breast): [x, y, corner, w], w how much of the
    // head's movement a point follows (1 the head, 0 the body; the neck between)
    const GSKIN = [
        [0.108, 0.288, 1, 1], [0.098, 0.302, 0, 1], [0.078, 0.314, 0, 1], [0.052, 0.309, 0, 1], [0.036, 0.29, 0, 0.8], [0.024, 0.267, 0, 0.45],
        [0.0, 0.247, 0, 0.12], [-0.06, 0.232, 0, 0], [-0.125, 0.21, 0, 0], [-0.18, 0.19, 0, 0], [-0.214, 0.174, 1, 0], [-0.241, 0.158, 1, 0],
        [-0.224, 0.142, 0, 0], [-0.16, 0.131, 0, 0], [-0.1, 0.11, 0, 0], [-0.045, 0.094, 0, 0], [0.005, 0.088, 0, 0], [0.048, 0.1, 0, 0],
        [0.082, 0.135, 0, 0], [0.099, 0.178, 0, 0], [0.095, 0.212, 0, 0.1], [0.087, 0.236, 0, 0.45], [0.094, 0.257, 0, 0.85], [0.107, 0.268, 1, 1],
    ];
    // its lower half in the shade of the pavement (under a line from the breast to the undertail)
    const GLOW = [[0.11, 0.16, 1], [0.06, 0.128], [0.0, 0.117], [-0.07, 0.124], [-0.14, 0.138], [-0.25, 0.15, 1], [-0.25, 0.0, 1], [0.11, 0.0, 1]];
    // the bill: the culmen curving down to the upper mandible's hook, which overhangs the lower; the
    // lower mandible's underside straight from the base and then bulging down at the gonys, two
    // thirds of the way out, and up again to its tip under the hook (the red spot there)
    const GBILL = [[0.106, 0.2885, 1], [0.126, 0.2865], [0.146, 0.2832], [0.1585, 0.2792], [0.1652, 0.274], [0.1672, 0.2685], [0.1662, 0.2658, 1], [0.1628, 0.2671, 1], [0.1602, 0.2656], [0.1548, 0.2622], [0.1495, 0.2602, 1], [0.142, 0.2625], [0.126, 0.2655], [0.108, 0.268, 1]];
    const GSPOT = [0.1512, 0.2646];
    // the folded wing, grey: from the bend under the breast feathers along the back (its top the
    // back's line) to the three tertials stepping down at its back, each a rounded end; its lower
    // edge the secondaries' rounded ends (ends2 along GWLOW)
    const GWING = [
        [0.058, 0.206, 0], [0.034, 0.233, 0], [-0.008, 0.2445, 0], [-0.06, 0.2335, 0], [-0.11, 0.2185, 0], [-0.138, 0.2085, 0],
        [-0.155, 0.2025, 0], [-0.1645, 0.196, 0], [-0.161, 0.1905, 0], [-0.154, 0.1885, 1],
        [-0.167, 0.1855, 0], [-0.1745, 0.1795, 0], [-0.1705, 0.1742, 0], [-0.162, 0.1722, 1],
        [-0.176, 0.1695, 0], [-0.1805, 0.1635, 0], [-0.1745, 0.1588, 0], [-0.16, 0.1565, 1],
    ];
    const GWLOW = [[-0.16, 0.1565], [-0.15, 0.1545], [0.0, 0.1525]];   // the secondaries' ends, from the back to the front
    const GWEND = [[0.022, 0.167, 0], [0.048, 0.186, 0]];
    // the tertials' exposed ends (their white crescents), one to each step
    const GTERT = [
        [[-0.12, 0.2152], [-0.138, 0.2085], [-0.155, 0.2025], [-0.1645, 0.196], [-0.161, 0.1905], [-0.154, 0.1885]],
        [[-0.154, 0.1885], [-0.167, 0.1855], [-0.1745, 0.1795], [-0.1705, 0.1742], [-0.162, 0.1722]],
        [[-0.162, 0.1722], [-0.176, 0.1695], [-0.1805, 0.1635], [-0.1745, 0.1588], [-0.16, 0.1565]],
    ];
    // the black primaries, from under the tertials over the tail and well past it, their ends
    // stepped along the lower edge, each with its white spot
    const GPRIM = [[-0.112, 0.214, 1], [-0.17, 0.1975], [-0.225, 0.1815], [-0.262, 0.1705], [-0.288, 0.1625, 1], [-0.273, 0.1592, 1], [-0.268, 0.1598], [-0.258, 0.158, 1], [-0.253, 0.1586], [-0.243, 0.1576, 1], [-0.238, 0.1584], [-0.228, 0.158, 1], [-0.2, 0.1595], [-0.15, 0.1615], [-0.118, 0.172, 1]];
    const GTIPS = [[-0.288, 0.1625], [-0.273, 0.1592], [-0.258, 0.158], [-0.243, 0.1576], [-0.228, 0.158]];
    // the wings open (in flight, touching down, starting): the shoulder S, the wrist W, the tip T,
    // the innermost finger's end Tf, the wrist's trailing corner Ts, the trailing edge's end at the
    // body Tb; far: how far the far wing is turned from it about S (− forward); len: the arm and
    // the hand drawn this much longer from S
    const GOPEN = {
        up: { S: [0.02, 0.232], W: [0.034, 0.345], T: [-0.078, 0.5], Tf: [-0.128, 0.428], Ts: [-0.082, 0.33], Tb: [-0.062, 0.226], far: -0.46, len: 1.24 },
        fwd: { S: [0.022, 0.232], W: [0.088, 0.328], T: [0.042, 0.512], Tf: [-0.026, 0.468], Ts: [-0.03, 0.338], Tb: [-0.052, 0.228], far: -0.22, len: 1.24 },
        half: { S: [0.02, 0.23], W: [-0.006, 0.302], T: [-0.205, 0.372], Tf: [-0.218, 0.318], Ts: [-0.088, 0.255], Tb: [-0.062, 0.214], far: -0.16, len: 1.12 },
    };
    // the tail fanned (in flight), from the side
    const GFAN = [[-0.16, 0.176, 0], [-0.222, 0.19, 0], [-0.262, 0.18, 1], [-0.27, 0.159, 0], [-0.264, 0.137, 1], [-0.224, 0.126, 0], [-0.16, 0.14, 0]];
    const GEYE = [0.086, 0.2915], GTIP = [0.1662, 0.2658];
    // keys (s from landing, held until the next, one drawing between): the head's turn th (bill up +)
    const GHEAD = [[0, 0.15], [0.42, 0], [0.75, -0.22], [1.25, 0.34], [2.0, 0.24], [2.5, 0.38]];

    const rot2 = (p, o, a) => { const c = Math.cos(a), s = Math.sin(a), x = p[0] - o[0], y = p[1] - o[1]; return [o[0] + x * c - y * s, o[1] + x * s + y * c]; };
    const L2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
    const unit2 = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };
    // the outside of an edge a → b of an outline run anticlockwise (x forward, y up)
    const out2 = (a, b) => { const d = unit2(a, b); return [d[1], -d[0]]; };
    const at2 = (p, d, k) => [p[0] + d[0] * k, p[1] + d[1] * k];
    // a polyline cut into n equal lengths: the n + 1 points
    function cut2(pts, n) {
        const s = [0];
        for (let i = 1; i < pts.length; i++) s.push(s[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
        const out = [];
        for (let k = 0; k <= n; k++) {
            const v = (s[s.length - 1] * k) / n;
            let i = 1;
            while (i < pts.length - 1 && s[i] < v) i++;
            out.push(L2(pts[i - 1], pts[i], clamp((v - s[i - 1]) / (s[i] - s[i - 1] || 1))));
        }
        return out;
    }
    // feathers' rounded ends along a polyline: n ends, each bulging by bump to the edge's outside
    // (− bump: to its inside), the notches between them corners
    function ends2(pts, n, bump) {
        const r = cut2(pts, n), o = [];
        for (let i = 0; i < n; i++) o.push([...at2(L2(r[i], r[i + 1], 0.5), out2(r[i], r[i + 1]), bump), 0], [...r[i + 1], 1]);
        return [[...r[0], 1], ...o];
    }

    // an open wing in its pose K (GOPEN): its outline, the black hand, the mirrors, the flight
    // feathers' band, the coverts' rows and the feathers' edges, in the gull's plane
    function wingOpen(K) {
        // (the arm and the hand at their length: a wing as long as the bird, bill to tail)
        const { S, Tb } = K, [W, T, Tf, Ts] = [K.W, K.T, K.Tf, K.Ts].map((p) => at2(S, unit2(S, p), Math.hypot(p[0] - S[0], p[1] - S[1]) * (K.len ?? 1)));
        const nA = out2(S, W), nH = out2(W, T), nW = unit2([0, 0], [nA[0] + nH[0], nA[1] + nH[1]]);
        // the leading edge: the arm's edge bowed out (the thick patagium), the wrist's knuckle, the
        // hand's edge, straighter, to the tip
        const lead = [S, at2(L2(S, W, 0.3), nA, 0.012), at2(L2(S, W, 0.72), nA, 0.013), at2(W, nW, 0.009), at2(L2(W, T, 0.3), nH, 0.0065), at2(L2(W, T, 0.68), nH, 0.0035), T];
        // the five outer primaries apart, as fingers: their tips on an arc from the tip in, the
        // slots between them cut in towards the wrist
        const tips = [], notch = [];
        for (let i = 0; i < 5; i++) { const u = i / 4, p = L2(T, Tf, u); tips.push(at2(p, unit2(W, p), Math.sin(Math.PI * u) * 0.012 - u * 0.004)); }
        for (let i = 0; i < 4; i++) { const m = L2(tips[i], tips[i + 1], 0.5); notch.push(at2(m, unit2(m, W), 0.027 - i * 0.004)); }
        // (each finger a feather's end: its sides parallel, its end rounded)
        const HB = L2(W, Ts, 0.3), fw = 0.0068;
        const fing = (b) => { const ax = unit2(HB, b), pp = [ax[1], -ax[0]], bk = at2(b, ax, -0.011); return [[...at2(bk, pp, fw), 0], [...at2(b, pp, fw * 0.25), 0], [...at2(b, pp, -fw * 0.25), 0], [...at2(bk, pp, -fw), 0]]; };
        const shape = [[...S, 1], ...lead.slice(1, -1).map((p) => [...p, 0]), ...fing(T)];
        for (let i = 0; i < 4; i++) shape.push([...notch[i], 1], ...fing(tips[i + 1]));
        // the trailing edge: the inner primaries' rounded ends, the wrist's corner, the
        // secondaries' row of small rounded ends to the body
        const trail = [...ends2([at2(Tf, unit2(HB, Tf), -0.011), Ts], 4, 0.0055).slice(1), ...ends2([Ts, Tb], 9, 0.0034).slice(1)];
        trail[trail.length - 1][2] = 1;
        shape.push(...trail);
        // the black of the hand: the outer primaries' ends, each feather's black running in a
        // tongue along it (a jagged edge), the slots open
        const hA = L2(W, T, 0.44), hB = L2(Tf, Ts, 0.42), jag = [];
        for (let j = 1; j < 8; j++) { const p = L2(hB, hA, j / 8); jag.push([...at2(p, unit2(p, W), j % 2 ? 0.009 : 0), 1]); }
        const hand = [[...at2(hA, nH, 0.03), 1], [...at2(T, unit2(W, T), 0.05), 1], [...at2(Tf, unit2(W, Tf), 0.05), 1], [...at2(hB, out2(Tf, Ts), 0.03), 1], [...hB, 1], ...jag, [...hA, 1]];
        // the white mirrors near the two outer primaries' ends, a small white spot at the others'
        const mirrors = tips.map((p, i) => ({ c: L2(p, W, i < 2 ? 0.17 + i * 0.02 : 0.03), d: unit2(W, p), rx: i < 2 ? 0.011 : 0.0035, ry: i < 2 ? 0.0058 : 0.0026 }));
        // the flight feathers' band: everything past a line along the wing a little under half its
        // chord (the coverts end there)
        const band = [[...L2(S, Tb, 0.5), 1], [...at2(L2(S, W, 0.5), nA, -0.046), 0], [...at2(W, nW, -0.052), 0], [...at2(L2(W, T, 0.5), nH, -0.03), 1],
            [...at2(L2(Tf, Ts, 0.2), out2(Tf, Ts), 0.05), 1], [...at2(Ts, out2(Tf, Tb), 0.05), 1], [...at2(Tb, out2(Ts, Tb), 0.05), 1]];
        // two rows of coverts, soft scallops facing the trailing edge, and the marginal coverts'
        // edge just inside the leading edge (its thickness)
        const row = (dk, u1) => [at2(L2(S, W, 0.1), nA, -dk), at2(L2(S, W, 0.5), nA, -dk), at2(L2(S, W, 0.85), nA, -dk), at2(W, nW, -dk * 1.05), at2(L2(W, T, 0.18), nH, -dk * 0.9), at2(L2(W, T, u1), nH, -dk * 0.75)];
        const coverts = [ends2(row(0.024, 0.34), 9, -0.0042), ends2(row(0.042, 0.4), 9, -0.0048)];
        const margin = [at2(L2(S, W, 0.08), nA, -0.005), at2(L2(S, W, 0.3), nA, 0.0035), at2(L2(S, W, 0.72), nA, 0.0045), at2(W, nW, 0.0), at2(L2(W, T, 0.25), nH, -0.002), at2(L2(W, T, 0.5), nH, -0.0035)];
        // the feathers' edges: from the slots and the trailing edge's notches in towards the wrist
        // and the arm
        const quills = [];
        notch.forEach((m) => quills.push([m, L2(m, W, 0.42)]));
        trail.forEach((p, i) => { if (p[2] !== 1 || i === trail.length - 1) return; const q = [p[0], p[1]], onTs = i < 8; const to = onTs ? W : L2(W, S, clamp(Math.hypot(q[0] - Ts[0], q[1] - Ts[1]) / (Math.hypot(Tb[0] - Ts[0], Tb[1] - Ts[1]) || 1))); quills.push([q, L2(q, to, onTs ? 0.4 : 0.45)]); });
        // (the line along the free edges, drawn open: the root, from Tb back to S inside the body,
        // has none)
        return { shape, edge: shape, lead: lead.slice(0, -1), hand, mirrors, band, coverts, margin, quills, tips, trail };
    }
    // a pose of GOPEN turned about the shoulder by a and moved (the far wing)
    const turnOpen = (K, a, dx = 0, dy = 0) => Object.fromEntries(Object.entries(K).map(([k, v]) => [k, Array.isArray(v) ? ((p) => [p[0] + dx, p[1] + dy])(rot2(v, K.S, a)) : v]));

    // the pose at time t: { show: 'none' | 'stand', x (its feet's middle), dz (further up the road),
    // lift, phi (the body's pitch about the hip, nose up +), th, hx, hy, hz (the head), wing (0
    // folded, 'up' / 'fwd' / 'half' open, 'droop' folding), fly (the feet in the body's frame, or
    // none when tucked: legs), fan (the tail spread), feet [near, far] { x, y, a } }
    function gullPose(t, o, target) {
        // (the cues as drawings: the drawing on screen at a cue is the one keyed to it)
        const land = twos(o.land ?? Song.B(175, 2)), peck = twos(o.peck ?? Song.B(178)), stop = twos(o.stop ?? Song.B(180));
        const tt = twos(t), s = tt - land;
        if (s < -0.8) return { show: 'none' };
        const Q = { show: 'stand', x: GULL.x0, dz: 0, lift: 0, phi: 0, th: 0, hx: 0, hy: 0, hz: 0, wing: 0, fly: false, legs: true, fan: 0, feet: [{ x: 0.012, y: 0, a: 0 }, { x: -0.012, y: 0, a: 0 }] };
        if (s < 0) {
            // coming in: down from the upper left and from further up the road, braking, the
            // wings beating up and forward over the back on twos, the legs let down, the body
            // tipped up more and more, the tail fanned; the last drawings the flare
            const u = clamp((s + 0.8) / 0.8), e = 1 - (1 - u) * (1 - u), d = Math.round((s + 0.8) * 12);
            Q.fly = true; Q.fan = 1;
            Q.x = GULL.x0 - 0.85 * (1 - e);
            Q.dz = 0.49 * (1 - e);
            Q.phi = lerp(0.1, 0.3, smooth(0.35, 1, u));
            Q.th = -Q.phi * 0.75 + 0.06;
            Q.wing = d >= 8 ? 'fwd' : d % 4 < 2 ? 'up' : 'fwd';
            if (d < 3) Q.legs = false;
            else if (d < 5) Q.feet = [{ x: -0.012, y: 0.034, a: -1.2 }, { x: -0.024, y: 0.04, a: -1.25 }];
            else if (d < 8) Q.feet = [{ x: 0.026, y: 0.012, a: -0.75 }, { x: 0.004, y: 0.016, a: -0.85 }];
            else Q.feet = [{ x: 0.04, y: 0.013, a: -0.45 }, { x: 0.014, y: 0.011, a: -0.55 }];
            // its lowest point (a foot, the tail's end) this high over the pavement (just over it at
            // the last drawing)
            const h = 0.78 * Math.pow(1 - e, 1.3) + 0.03 * Math.sin(Math.PI * u) + 0.014;
            const fy = Math.min(...Q.feet.map((f) => rot2([f.x, f.y], GULL.hip, Q.phi)[1]), ...[[-0.27, 0.159], [-0.264, 0.137], [-0.224, 0.126]].map((p) => rot2(p, GULL.hip, Q.phi)[1]));
            Q.lift = h - fy;
            return Q;
        }
        // the head's keys, eased over one drawing
        const key = (ks, u) => {
            let i = 0;
            while (i < ks.length - 1 && ks[i + 1][0] <= u) i++;
            const k0 = ks[i], k1 = ks[i + 1];
            if (!k1 || u < k1[0] - 1 / 12) return k0[1];
            return lerp(k0[1], k1[1], 0.5);
        };
        Q.th = key(GHEAD, s);
        // touching down: the wings still up, the tail fanned, the near foot down in front and the
        // far one coming down behind; then the wings folded over four drawings
        const d = Math.round(s * 12);
        if (d < 2) {
            Q.wing = 'up'; Q.fan = 1; Q.phi = d === 0 ? 0.2 : 0.12; Q.lift = d === 0 ? -0.004 : 0;
            Q.feet = d === 0 ? [{ x: 0.026, y: 0, a: 0 }, { x: -0.03, y: 0.012, a: -0.5 }] : [{ x: 0.02, y: 0, a: 0 }, { x: -0.016, y: 0, a: 0 }];
        } else if (d < 4) { Q.wing = 'half'; Q.phi = 0.05; Q.fan = d < 3 ? 0.5 : 0; }
        else if (d < 5) Q.wing = 'droop';
        // one step in: the near foot, then the far
        const st = (u0) => clamp((s - u0) / 0.25);
        const k1 = st(1.75), k2 = st(2.0), up1 = Math.sin(Math.PI * k1), up2 = Math.sin(Math.PI * k2), dx = GULL.x1 - GULL.x0;
        if (s >= 1.75) {
            Q.x = GULL.x0 + dx * (0.5 * k1 + 0.5 * k2);
            Q.feet[0] = { x: 0.012 + dx * k1 - dx * (0.5 * k1 + 0.5 * k2), y: 0.014 * up1, a: -0.45 * up1 };
            Q.feet[1] = { x: -0.012 + dx * k2 - dx * (0.5 * k1 + 0.5 * k2), y: 0.014 * up2, a: -0.45 * up2 };
            Q.lift += 0.004 * (up1 + up2);
        }
        // the peck: drawn up and back, then down to the pad (the bill's tip on it), held, back up
        const q = tt - peck;
        if (q >= -0.75 && q < 1.4) {
            const SEQ = [[-0.75, 0, -0.08], [-0.42, -0.4, 0.12], [-0.25, 0.5], [-0.0834, 0.88], [0, 1], [0.1667, 1], [0.25, 0.55], [0.3334, 0.25], [0.5, 0, 0.05], [0.9, 0, 0.3]];
            let k = SEQ[0];
            for (const e of SEQ) if (q >= e[0] - 1e-6) k = e;
            const strike = Math.max(0, k[1]), back = Math.max(0, -k[1]);
            if (k[2] !== undefined) Q.th = k[2];
            if (strike > 0 && target) {
                // the strike's pose: the body pitched forward, the head turned bill-down, moved (the
                // neck stretched) so that the bill's tip lands on the target
                const phi = -0.34 * strike, th = -0.95 * strike;
                const tg = rot2([target[0], target[1]], GULL.hip, -phi);
                const tipRest = rot2(GTIP, GULL.piv, th);
                Q.phi = phi; Q.th = th;
                Q.hx = (tg[0] - tipRest[0]) * strike; Q.hy = (tg[1] - tipRest[1]) * strike; Q.hz = target[2] * strike;
                // (in between, less than all the way: the tip short of the pad)
                if (strike < 1) { Q.hx *= strike; Q.hy *= strike; }
            }
            if (back > 0) { Q.phi = 0.04 * back; Q.hx = -0.012 * back; Q.hy = 0.008 * back; }
        }
        // the start at the click: up, wings half open, a hop back; then still
        const r = tt - stop;
        if (r >= 1 / 12 && r < 1.8) {
            const dd = Math.round((r - 1 / 12) * 12);
            const hop = dd <= 3 ? Math.sin((Math.PI * (dd + 1)) / 5) : 0, back = Math.min(1, (dd + 1) / 4);
            Q.x -= 0.03 * back;
            Q.lift += 0.022 * hop;
            for (const f of Q.feet) { f.y += 0.022 * hop; f.a = -0.3 * hop; }
            if (dd < 3) { Q.wing = dd < 2 ? 'up' : 'half'; Q.fan = dd < 2 ? 1 : 0.5; Q.phi = 0.16; Q.th = 0.28; Q.hx = -0.018; Q.hy = 0.016; }
            else if (dd < 4) { Q.wing = 'droop'; Q.phi = 0.08; Q.th = 0.12; }
            else if (dd < 4 + 7) { Q.th = -0.08; Q.phi = 0.02; }
            else Q.th = 0.36;
        } else if (r >= 1.8) { Q.x -= 0.03; Q.th = 0.36; }
        return Q;
    }

    function gull(g, c, t, o = {}) {
        // where the bill aims: the pad of the left cup (sd 1, away from the walkman, turned to us)
        const cup = lieGeo().cups.find((u) => u.sd === 1), pad = add3(cup.Cc, cup.n, 0.004);
        const Q0 = gullPose(t, o, null);
        if (Q0.show === 'none') return;
        gullDraw(g, c, Q0.fly ? Q0 : gullPose(t, o, [pad[0] - Q0.x, pad[1] - LIE.gy, -(pad[2] - GULL.z)]));
    }

    // the gull's colours in the morning's light: k −1 turned from the sun … 1 to it
    const GC = { foot: '#f2a48e', white: '#ffeee6', shade: '#dac4c8', grey: '#a8b4c6', greyShade: '#8999af', tip: '#39485d', beak: '#f6c873', red: '#e8695c', mouth: '#a84a5c', line: '#566477', feather: '#95a2b6' };
    const gullCol = (c, name, k, p) => css(dawnFig(c, (typeof Gull !== 'undefined' && Gull.C[name]) || GC[name] || name, k, p));

    // the bird: the far leg, the far wing (open: its upper side; folded: its primaries' ends), the
    // tail fanned, the body's skin in its light, the near wing (open: its underside; folded: the
    // primaries over the tail and the grey wing over them), the near leg, the bill, the eye
    function gullDraw(g, c, Q) {
        const base = [Q.x, LIE.gy, GULL.z + (Q.dz || 0)];
        // a point of its plane, z towards us
        const W3 = (x, y, z = 0) => [base[0] + x, base[1] + y + Q.lift, base[2] - z];
        const body = (p, w = 0) => {
            let q = [p[0], p[1]];
            if (w > 0) { q = rot2(q, GULL.piv, Q.th * w); q = [q[0] + Q.hx * w, q[1] + Q.hy * w]; }
            return rot2(q, GULL.hip, Q.phi);
        };
        const S = (p, w = 0, z = 0) => { const q = body(p, w); const s = c.pt(W3(q[0], q[1], z + (Q.hz || 0) * w)); return p[2] ? [s[0], s[1], 1] : s; };
        const ctr = W3(-0.02, 0.17), m = c.P({ x: ctr[0], y: ctr[1], z: ctr[2] });
        if (m.depth < 0.25) return;
        const px = m.s, col = (name, k) => gullCol(c, name, k, ctr);
        const LINE = { w: Cel.LINE, color: col('line', -0.3) }, FINE = { w: Cel.FINE, color: col('line', -0.3) };
        // the sun's side on the screen (the rim): up and a little towards its head
        const sunS = c.pt([ctr[0] + SUND[0] * 50, ctr[1] + SUND[1] * 50, ctr[2] + SUND[2] * 50]), sd = [sunS[0] - m.x, sunS[1] - m.y], sl = Math.hypot(sd[0], sd[1]) || 1;
        const rimD = unit2([0, 0], [sd[0] / sl, sd[1] / sl - 0.7]), rimW = 0.0048 * px;
        const away = (pts, w = rimW) => pts.map((q) => [q[0] - rimD[0] * w, q[1] - rimD[1] * w, q[2]]);
        // a spot (an ellipse in the plane: centre, its long axis along d, radii in metres)
        const spot = (gg, cc, d, rx, ry, color, w = 0, z = 0) => {
            const a = S(cc, w, z), b = S([cc[0] + d[0] * 0.01, cc[1] + d[1] * 0.01], w, z);
            Cel.fill(gg, Cel.ellipse(a[0], a[1], rx * px, ry * px, Math.atan2(b[1] - a[1], b[0] - a[0]), 12), color);
        };

        // its feet's long shadows (the body's fall behind the camera), and a soft contact shadow
        if (!Q.fly) {
            for (const [i, f] of Q.feet.entries()) {
                const fx = base[0] + f.x + 0.012, fz = GULL.z - (i ? -0.024 : 0.024);
                if (f.y < 0.004) longShadow(g, c, [[fx - 0.004, fz - 0.003], [fx + 0.004, fz - 0.003], [fx + 0.004, fz + 0.003], [fx - 0.004, fz + 0.003]], 0.095 + Q.lift, 0.3, 'gls' + i);
            }
            const sm = c.P({ x: base[0] + 0.01, y: LIE.gy + 0.001, z: GULL.z }), al = 0.32 - Math.max(0, Q.lift) * 6;
            if (al > 0.02) P.soft(g, 2, (gg) => P.dab(gg, sm.x, sm.y, 0.06 * sm.s, 0.012 * sm.s, 0, '#2a2e44', { alpha: al, seed: 'gcs' }));
        }

        // a leg: the hip in the belly, the joint bent back, the foot on the pavement (or lifted;
        // flying, let down under the body in its frame)
        const leg = (f, z, k, seed) => {
            if (!Q.legs) return;
            const hip = body([Q.fly ? 0.004 : f.x * 0.35 + 0.004, 0.096]), ft = Q.fly ? body([f.x, f.y]) : [f.x, f.y - Q.lift];
            const a = 0.04, b = 0.056, dx = ft[0] - hip[0], dy = ft[1] - hip[1], dl = Math.min(a + b - 1e-4, Math.hypot(dx, dy));
            const ca = (a * a + dl * dl - b * b) / (2 * a * dl), ang = Math.atan2(dy, dx) - Math.acos(clamp(ca, -1, 1));
            const jt = [hip[0] + a * Math.cos(ang), hip[1] + a * Math.sin(ang)];
            const J = (p) => c.pt(W3(p[0], p[1], z));
            const wd = 0.0068 * px;
            // the shank and the thigh's bare end, pink, the joint a knuckle
            Cel.line(g, [J(hip), J(jt), J(ft)], { w: wd + Cel.LINE * 1.6, color: LINE.color, taper: [0, 0], tip: 1, press: 0, seed: seed + 'lo' });
            Cel.line(g, [J(hip), J(jt), J(ft)], { w: wd, color: col('foot', k), taper: [0, 0], tip: 1, press: 0, seed: seed + 'lf' });
            Cel.line(g, [J([lerp(hip[0], jt[0], 0.3), lerp(hip[1], jt[1], 0.3)]), J(jt), J([lerp(jt[0], ft[0], 0.6), lerp(jt[1], ft[1], 0.6)])].map(([x, y]) => [x + rimD[0] * wd * 0.3, y + rimD[1] * wd * 0.3]), { w: wd * 0.3, color: col('foot', 1), taper: [0.3, 0.3], tip: 0.2, press: 0, seed: seed + 'll' });
            const jp = J(jt);
            Cel.fill(g, Cel.ellipse(jp[0], jp[1], wd * 0.62, wd * 0.58, 0, 10), col('foot', k));
            // the foot: three toes fanned forward on the pavement, webbed to their tips, the claws
            // dark, the hind toe a nub at the heel; lifted, the toes hang (f.a)
            const J3 = (x, y, zz) => c.pt(W3(x, y - Q.lift, zz)), ca2 = Math.cos(f.a), sa2 = Math.sin(f.a);
            const toe = (ang, len) => [ft[0] + Math.cos(ang) * len * ca2, ft[1] + Q.lift + len * sa2, z + Math.sin(ang) * len * ca2];
            const Hh = [ft[0] - 0.006, ft[1] + Q.lift + 0.002, z], O = toe(0.45, 0.043), M = toe(0, 0.05), I = toe(-0.45, 0.043);
            const mid = (u, v, kk) => [lerp(u[0], v[0], 0.5) - kk * ca2, lerp(u[1], v[1], 0.5) - kk * sa2, lerp(u[2], v[2], 0.5)];
            const W1 = mid(O, M, 0.006), W2 = mid(M, I, 0.006);
            const webP = [[Hh, 1], [toe(0.5, 0.012), 0], [O, 1], [W1, 0], [M, 1], [W2, 0], [I, 1], [toe(-0.5, 0.012), 0]].map(([qq, kk]) => [...J3(qq[0], qq[1], qq[2]), kk]);
            const farHalf = [J3(Hh[0], Hh[1], Hh[2]), J3(M[0], M[1], M[2]), J3(W2[0], W2[1], W2[2]), J3(I[0], I[1], I[2]), J3(...toe(-0.5, 0.012))];
            Cel.piece(g, { shape: webP, fill: col('foot', k + 0.2), seed: seed + 'w', line: { ...FINE, w: Cel.LINE * 0.9 }, shade: [[farHalf, col('foot', k - 0.35)]] });
            // the toes' ridges, the claws
            for (const [tq, i] of [[O, 0], [M, 1], [I, 2]]) {
                const h0 = J3(Hh[0] + 0.004 * ca2, Hh[1] + 0.004 * sa2, Hh[2]), h1 = J3(tq[0], tq[1], tq[2]);
                Cel.line(g, [h0, [lerp(h0[0], h1[0], 0.5), lerp(h0[1], h1[1], 0.5) - 0.0008 * px], h1], { w: Cel.FINE * 0.8, color: col('foot', k - 0.8), taper: [0.3, 0.3], tip: 0.3, seed: seed + 'tr' + i });
                const an = i === 0 ? 0.45 : i === 1 ? 0 : -0.45, cl = J3(tq[0] + Math.cos(an) * 0.006 * ca2, tq[1] + 0.006 * sa2 - 0.002, tq[2] + Math.sin(an) * 0.006 * ca2);
                Cel.line(g, [h1, cl], { w: Math.max(1, 0.0018 * px), color: col('tip', -0.4), taper: [0, 0.8], tip: 0.2, seed: seed + 'cl' + i });
            }
            const hb = J3(Hh[0], Hh[1] + 0.001, Hh[2]), ht = J3(Hh[0] - 0.007, Hh[1] + 0.004 + 0.004 * (f.a < 0 ? 1 : 0), Hh[2]);
            Cel.line(g, [hb, ht], { w: Math.max(1, 0.0024 * px), color: col('foot', k - 0.2), taper: [0, 0.6], seed: seed + 'ht' });
        };

        // an open wing drawn: near (its underside to us: white coverts in the shade, the flight
        // feathers grey and lit through, the black hand with its mirrors, the light along its
        // leading edge) or far (its grey upper side, the black hand, the white trailing edge)
        const openWing = (K, near) => {
            const Wg = wingOpen(K), zS = K.S[1];
            const zf = (p) => (near ? 0.03 + Math.max(0, p[1] - zS) * 0.22 : -0.035 - Math.max(0, p[1] - zS) * 0.2);
            const M2 = (p) => { const q = S([p[0], p[1]], 0, zf(p)); return [q[0], q[1], p[2] || 0]; };
            const M2s = (pts) => pts.map(M2);
            const sh = M2s(Wg.shape), id = near ? 'gwn' : 'gwf';
            const base0 = near ? col('#e6ebf4', -0.3) : col('grey', -0.3);
            Cel.piece(g, {
                shape: sh, fill: near ? col('white', 0.9) : col('grey', 0.5), seed: id, line: false,
                shade: [
                    [away(sh, rimW * 1.1), base0],
                    [M2s(Wg.band), near ? col('#c2c8d6', 0.1) : col('greyShade', -0.25)],
                    [M2s(Wg.hand), col('tip', near ? -0.15 : -0.45)],
                ],
                inside: (gg) => {
                    // the flight feathers lit through at their ends (near), the white trailing
                    // edge (far)
                    if (near) Cel.line(gg, M2s(Wg.trail.slice(0, -1)), { w: 0.006 * px, color: col('white', 0.2), taper: [0.2, 0.3], tip: 0.3, seed: id + 'te' });
                    else Cel.line(gg, M2s(Wg.trail), { w: 0.009 * px, color: col('white', -0.15), taper: [0.15, 0.1], tip: 0.4, seed: id + 'te' });
                    for (const r of Wg.coverts) Cel.line(gg, M2s(r), { w: Cel.FINE, color: near ? col('#a2aecb', -0.55) : col('greyShade', -0.6), taper: [0.15, 0.15], tip: 0.3, seed: id + 'cv' + r.length });
                    // the leading edge's thickness: the marginal coverts a band of light along it,
                    // round over the wrist, their edge a line inside it
                    Cel.line(gg, M2s(Wg.lead), { w: 0.017 * px, color: near ? col('#fff3e2', 0.7) : col('grey', 0.6), taper: [0.05, 0.4], tip: 0.5, press: 0, seed: id + 'lb' });
                    Cel.line(gg, M2s(Wg.margin), { w: Cel.FINE, color: near ? col('#a2aecb', -0.45) : col('greyShade', -0.5), taper: [0.2, 0.3], tip: 0.2, seed: id + 'mg' });
                    Wg.quills.forEach(([a, b], i) => Cel.line(gg, [M2(a), M2(b)], { w: Cel.FINE * 0.7, color: near ? col('#8f9bb8', -0.4) : col('greyShade', -0.6), taper: [0.05, 0.7], tip: 0.2, seed: id + 'q' + i }));
                    Wg.mirrors.forEach((mi, i) => spot(gg, mi.c, mi.d, mi.rx, mi.ry, col('white', near ? 0.1 : -0.05), 0, zf(mi.c)));
                },
            });
            Cel.line(g, M2s(Wg.edge), { ...LINE, seed: id + 'l' });
        };
        const OPEN = Q.wing === 'up' || Q.wing === 'fwd' || Q.wing === 'half';

        // (the far leg first, a tone down, the near leg after the body)
        leg(Q.feet[1], -0.024, -0.75, 'glf');

        // the far wing: open, its upper side turned forward of the near one; folded, its
        // primaries' ends just over the near ones'
        if (OPEN) openWing(turnOpen(GOPEN[Q.wing], GOPEN[Q.wing].far, -0.01, 0.006), false);
        else Cel.piece(g, { shape: GPRIM.map((p) => S([p[0] + 0.007, p[1] + 0.0065, p[2]], 0, -0.03)), fill: col('tip', -0.55), seed: 'gpf', line: LINE });

        // the tail spread: white, its feathers' rounded ends
        if (Q.fan > 0) {
            const fan = GFAN.map((p) => [lerp(-0.17, p[0], 0.7 + 0.3 * Q.fan), lerp(0.158, p[1], 0.6 + 0.4 * Q.fan), p[2]]);
            const rear = fan.slice(1, 6).map((p) => [p[0], p[1]]);
            const fs = [[...fan[0], 0], ...ends2(rear, 7, 0.004), [...fan[6], 0]].map((p) => S(p, 0, 0.005));
            Cel.piece(g, {
                shape: fs, fill: col('white', 0.4), seed: 'gtf', line: LINE,
                shade: [[away(fs, rimW * 0.9), col('white', -0.35)], [[[-0.3, 0.15], [-0.15, 0.15], [-0.15, 0.1], [-0.3, 0.1]].map((p) => S(p, 0, 0.005)), col('#b4bccc', -0.45)]],
                inside: (gg) => { for (let i = 1; i < 7; i++) { const a = cut2(rear, 7)[i]; Cel.line(gg, [S(a, 0, 0.005), S(L2(a, [-0.17, 0.158], 0.55), 0, 0.005)], { w: Cel.FINE * 0.7, color: col('shade', -0.4), taper: [0.05, 0.7], tip: 0.2, seed: 'gtq' + i }); } },
            });
        }

        // the skin: white in the morning: a warm light along its sun side (the crown, the nape,
        // the back), the sky's cool shade on the side to us, cooler under the belly; the grey
        // mantle over the back
        const skin = GSKIN.map((p) => S([p[0], p[1], p[2]], p[3]));
        const mantle = [[0.03, 0.262, 0], [-0.01, 0.247], [-0.06, 0.233], [-0.125, 0.211], [-0.19, 0.19], [-0.2, 0.17], [-0.06, 0.19], [0.015, 0.225]].map((p) => S(p, p[0] > 0.02 ? 0.4 : 0));
        Cel.piece(g, {
            shape: skin, fill: col('#fff8ec', 1), seed: 'gsk', line: LINE,
            shade: [
                [away(skin, rimW * 0.9), col('#ffe2b4', 1)],
                [away(skin, rimW * 2.8), col('#e6ebf4', -0.32)],
                [GLOW.map((p) => S(p)), col('#a2aecb', -0.6)],
                [mantle, col('grey', -0.2)],
            ],
            inside: (gg) => {
                // the head's soft grey streaks of winter on the nape, and the breast's feathers
                const rr = P.rng('gstreak');
                for (let i = 0; i < 9; i++) {
                    const x = 0.03 + rr() * 0.05, y = 0.262 + rr() * 0.04, l = 0.006 + rr() * 0.008;
                    Cel.line(gg, [S([x, y], 0.9), S([x - l * 0.7, y - l * 0.5], 0.9)], { w: Cel.FINE * (0.6 + rr() * 0.5), color: col('feather', -0.2), taper: [0.4, 0.5], tip: 0.2, seed: 'gst' + i });
                }
                for (let i = 0; i < 6; i++) {
                    const y = 0.13 + i * 0.012, x = 0.088 - Math.abs(y - 0.18) * 0.4;
                    Cel.line(gg, [S([x - 0.02, y + 0.004]), S([x - 0.008, y - 0.002]), S([x, y + 0.002])], { w: Cel.FINE * 0.7, color: col('#a2aecb', -0.4), taper: [0.3, 0.3], tip: 0.2, seed: 'gbf' + i });
                }
            },
        });

        // the near wing
        if (OPEN) openWing(GOPEN[Q.wing], true);
        else {
            const droop = Q.wing === 'droop' ? 1 : 0;
            const wp = (p) => (droop && p[0] < -0.08 ? [...rot2(p, [-0.08, 0.2], 0.12 * Math.min(1, (-0.08 - p[0]) / 0.1) + 0.06), p[2]] : p);
            const Z = 0.02, WS = (p) => S(wp(p), 0, Z);
            // the black primaries, over the tail and past it: their ends stepped, each with its
            // white spot, the feathers' edges a shade lighter
            const prim = GPRIM.map(WS);
            Cel.piece(g, {
                shape: prim, fill: col('tip', 0.6), seed: 'gpn', line: LINE,
                shade: [[away(prim, rimW * 0.7), col('tip', -0.3)]],
                inside: (gg) => {
                    GTIPS.forEach(([x, y], i) => {
                        if (i) Cel.line(gg, [WS([x, y]), WS([x + 0.034, y + 0.0125]), WS([x + 0.07, y + 0.022])], { w: Cel.FINE * 0.8, color: col('tip', 0.5), taper: [0.1, 0.6], tip: 0.2, seed: 'gpe' + i });
                        const a = WS([x, y]), b = WS([x + 0.03, y + 0.011]);
                        const sp = WS([x + 0.0062, y + 0.0028]);
                        Cel.fill(gg, Cel.ellipse(sp[0], sp[1], 0.0058 * px, 0.0026 * px, Math.atan2(b[1] - a[1], b[0] - a[0]), 10), col('white', 0.25));
                    });
                },
            });
            // the grey wing: its top the back's line, the tertials stepping down at its back with
            // their white crescents, the secondaries' rounded ends along its foot with their
            // white tips; the coverts' rows; the light along its top
            const shp = [...GWING, ...ends2(GWLOW, 10, 0.0032).slice(1), ...GWEND].map((p) => [...WS(p), p[2] || 0]);
            const low = [[0.05, 0.19], [0.0, 0.176], [-0.08, 0.166], [-0.16, 0.168], [-0.16, 0.13], [0.05, 0.13]].map(WS);
            Cel.piece(g, {
                shape: shp, fill: col('#e9ddd2', 0.8), seed: 'gwg', line: LINE,
                shade: [[away(shp, rimW * 0.8), col('grey', -0.2)], [low, col('greyShade', -0.5)]],
                inside: (gg) => {
                    // the coverts' rows: soft scallops, their ends facing back and down
                    for (const [y0, x0, x1, n] of [[0.214, 0.03, -0.1, 7], [0.193, 0.035, -0.13, 9], [0.174, 0.02, -0.14, 9]]) {
                        const pts = [];
                        for (let i = 0; i <= 12; i++) { const x = lerp(x0, x1, i / 12); pts.push([x, y0 - (x0 - x) * 0.09]); }
                        Cel.line(gg, ends2(pts, n, -0.0032).map(WS), { w: Cel.FINE * 0.85, color: col('greyShade', -0.65), taper: [0.15, 0.15], tip: 0.3, seed: 'gcv' + y0 });
                    }
                    // the secondaries' white tips along the foot
                    Cel.line(gg, ends2(GWLOW, 10, 0.0032).map((p) => [p[0], p[1] + 0.0012]).map(WS), { w: 0.0042 * px, color: col('white', -0.15), taper: [0.2, 0.3], tip: 0.3, seed: 'gse' });
                    // the tertials' white crescents (bold), the scapulars' (thin)
                    GTERT.forEach((tl, i) => Cel.line(gg, tl.map(WS), { w: 0.015 * px, color: col('white', i ? 0.1 : 0.4), taper: [0.35, 0.25], tip: 0.2, seed: 'gtc' + i }));
                    Cel.line(gg, [[-0.03, 0.2385], [-0.07, 0.2295], [-0.112, 0.216]].map(WS), { w: 0.0034 * px, color: col('white', 0.3), taper: [0.4, 0.5], tip: 0.2, seed: 'gsc' });
                },
            });
        }

        // the near leg
        leg(Q.feet[0], 0.024, -0.35, 'gln');

        // the bill: yellow, the hook paler, the red spot on the lower mandible at the gonys'
        // angle, the gape and the nostril
        const bill = GBILL.map((p) => S(p, 1));
        Cel.piece(g, {
            shape: bill, fill: col('#ffd25a', 0.5), seed: 'gbl', line: { ...FINE, w: Cel.LINE * 0.9 },
            shade: [
                [away(bill, rimW * 0.55), col('#f8c440', -0.15)],
                [[[0.1555, 0.2806], [0.1652, 0.274], [0.1672, 0.2685], [0.1662, 0.2658], [0.1628, 0.2671], [0.1568, 0.271]].map((p) => S(p, 1)), col('#fbe9b8', -0.1)],
            ],
            inside: (gg) => spot(gg, GSPOT, [1, -0.22], 0.0082, 0.0056, col('#d9301f', 0.1), 1),
        });
        Cel.line(g, [S([0.111, 0.2768], 1), S([0.136, 0.2735], 1), S([0.1608, 0.2694], 1)], { w: Cel.FINE, color: col('line', -0.4), taper: [0.1, 0.5], tip: 0.3, seed: 'gga' });
        Cel.line(g, [S([0.12, 0.2817], 1), S([0.131, 0.2807], 1)], { w: Math.max(1, 0.0016 * px), color: col('line', -0.6), taper: [0.3, 0.3], seed: 'gno' });

        // the eye: pale iris in its red ring, the pupil a little forward and down (on the walkman)
        {
            const e = S(GEYE, 1), r = 0.0046 * px;
            Cel.fill(g, Cel.ellipse(e[0], e[1], r * 1.28, r * 1.2, 0, 14), col('#d8644e', -0.1));
            Cel.fill(g, Cel.ellipse(e[0], e[1], r, r * 0.96, 0, 14), col('#f1e6b4', 0.1));
            Cel.fill(g, Cel.ellipse(e[0] + r * 0.18, e[1] + r * 0.1, r * 0.5, r * 0.52, 0, 12), Cel.INK);
            Cel.fill(g, Cel.ellipse(e[0] - r * 0.12, e[1] - r * 0.32, r * 0.2, r * 0.18, 0, 8), '#fffaf0');
            Cel.line(g, Cel.ellipse(e[0], e[1], r * 1.28, r * 1.2, 0, 14), { closed: true, w: Cel.FINE * 0.8, color: col('line', -0.5), seed: 'gey' });
        }
    }

    // ------------------------------------------------------------------ the small life
    const moth = (g, c, p, t, k) => {
        const dd = Math.floor(t * 12 + 1e-6), r = P.rng('moth' + k + '/' + dd), m = c.P({ x: p[0] + (r() - 0.5) * 0.9, y: p[1] - 0.2 + (r() - 0.5) * 0.6, z: p[2] + (r() - 0.5) * 0.9 });
        if (m.depth < 1) return;
        const s = Math.max(1.2, 0.025 * m.s);
        P.dab(g, m.x, m.y, s * 1.6, s, r() * 3, '#f4f1e2', { alpha: 0.85, seed: k });
    };
    function live(g, env, view, t, o, n) {
        const c = cam(view), kind = likeOf(view);
        if (kind === 'crossing') {
            trainPatches(g, c, t, o, 1);
            arms(g, c, t, ['B'], o);
            signal(g, c, ALARMS[1], t, n, o);
        } else if (view === 'night') {
            arms(g, c, t, ['B', 'C', 'D']);
            for (const a of ALARMS) if (a.id !== 'A') signal(g, c, a, t, n);
        } else if (view === 'roofs') {
            arms(g, c, t, ['A', 'B', 'C', 'D']);
            for (const a of ALARMS) signal(g, c, a, t, n);
        } else if (view === 'road') {
            SLAMPS.forEach((l, i) => { if (c.dist(tubeOf(l)) < 60) for (let k = 0; k < 3; k++) moth(g, c, tubeOf(l), t, i * 7 + k); });
        } else if (kind === 'front') {
            doors(g, c, t, o);
            if (DAWN) { if (o.walkman?.lying) lying(g, c, t, { ...o.walkman, view }); return; }
            for (let k = 0; k < 4; k++) moth(g, c, [-4 + (k - 1.5) * 2.4, 3.2, XBAR.front + 0.6], t, 900 + k);
            matThings(g, c, view, t, o);
        } else if (view === 'mat') {
            matThings(g, c, view, t, o);
        } else if (view === 'barrier') {
            lastWash(g, c, t, o);
        }
    }

    // ------------------------------------------------------------------ the layers
    // (a view's own o: the solo's last train; the morning's first train, its doors, the walkman)
    function viewO(view, o = {}) {
        if (view === 'barrier') return soloO(o);
        if (!VIEWS[view]?.dawn) return o;
        const at = o.train?.at ?? Song.B(168, 2);
        return { ...o, dawn: 1, train: { ...(o.train ?? {}), at }, trainIn: o.trainIn ?? at };
    }
    // (the morning's views are drawn with the morning's light: DAWN while they are)
    function dawnWhile(view, fn) {
        const was = DAWN;
        DAWN = !!VIEWS[view]?.dawn;
        try { return fn(); } finally { DAWN = was; }
    }
    function back(g, env, view, t, o = {}) {
        o = viewO(view, o);
        dawnWhile(view, () => {
            const c = cam(view), kind = likeOf(view), dawn = DAWN, n = dawn ? 0 : o.night ?? night(t), life = o.life !== false;
            if (dawn) dawnSky(g, c, t);
            else {
                Sky.back(g, env, skyOf(c), t);
                nightSky(g, c, n);
                if (life) stars(g, c, t, smooth(0.3, 0.9, n));
                if (life) green(g, c, t, 'sky');
            }
            // o.between(g, c): whatever a shot paints in the sky, behind everything the set stands (in
            // the views made for figures, FIGS, it is painted over the set instead, before fore)
            if (o.between && !FIGS.has(view)) o.between(g, c);
            lay(g, env, view, n);
            if (o.halos !== false) halos(g, c, n);
            // (the bridge's near parapet: its mesh behind her, the veil of it and its rails over her: fore)
            if (view === 'bridge') lay(g, env, view, n, 'mesh');
            if (life && !dawn && (kind === 'crossing' || kind === 'night')) redGround(g, c, t, ['A', 'B', 'C', 'D'], o);
            if (life) live(g, env, view, t, o, n);
            // the front's props stand on the pavement before the glass: over the doors' leaves
            if (kind === 'front') lay(g, env, view, n, 'props');
            if (o.between && FIGS.has(view)) o.between(g, c);
        });
    }
    function fore(g, env, view, t, o = {}) {
        o = viewO(view, o);
        dawnWhile(view, () => foreIn(g, env, view, t, o));
    }
    function foreIn(g, env, view, t, o) {
        const c = cam(view), kind = likeOf(view), n = DAWN ? 0 : o.night ?? night(t), life = o.life !== false;
        if (kind === 'crossing') {
            lay(g, env, view, n, 'far');
            if (life) { arms(g, c, t, ['A'], o); signal(g, c, ALARMS[0], t, n, o); }
            if (life && !o.noTrain) { trainPatches(g, c, t, o, -1); train(g, env, t, o); }
            lay(g, env, view, n, 'near');
            if (life) { arms(g, c, t, ['C', 'D'], o); signal(g, c, ALARMS[2], t, n, o); signal(g, c, ALARMS[3], t, n, o); }
        } else if (view === 'night') {
            lay(g, env, view, n, 'far');
            if (life) { arms(g, c, t, ['A']); signal(g, c, ALARMS[0], t, n); }
        } else if (view === 'bridge') {
            // the deck's near girder and parapet, in front of her at its rail; the overhead line
            // east of the bridge and alarm A, in front of it (its arm and lamps live over its post)
            lay(g, env, view, n, 'near');
            halos(g, c, n, 'near');
            if (life) { arms(g, c, t, ['A']); signal(g, c, ALARMS[0], t, n); }
        } else if (view === 'barrier') {
            // the arms down across in front of them, on the road side of their posts, in the
            // train's light and the lamps' red; alarm D's red from beyond the right edge
            if (life) {
                arms(g, c, t, ['C', 'D'], o, { dz: -0.24, lit: (x) => lastLight(x, PIV, GATE.near - 0.24, t, o) });
                redEdge(g, c, t, o);
            }
        }
        // (the morning: the low sun's bloom over whatever stands before it)
        if (DAWN) sunBloom(g, c);
    }

    // ------------------------------------------------------------------ the solo's last train
    // (the barrier view) It runs towards −x on the near track at o.train.speed (SOLO.speed, m/s)
    // and its nose passes the middle of the two of them at o.train.at (bar 127's third beat).
    // Between the camera's back and the track it is not seen: only its light. Its nose x on the
    // drawing that holds t (on twos)
    function lastTrain(t, o = {}) {
        const m = VIEWS.barrier.marks, xr = (m.akane[0] + m.riku[0]) / 2, tr = o.train ?? {}, at = tr.at ?? Song.B(127, 2), v = tr.speed ?? SOLO.speed, cars = tr.cars ?? TR.cars;
        const len = cars * TR.car + (cars - 1) * TR.gap, tt = twos(t, at);
        return { nose: xr - v * (tt - at), len, cars, v, at, xr };
    }
    // its light at a point on the road side, 0…1: before it, its headlight down the track; then
    // each lit window of the near side throws a soft-edged patch across the road, wider the
    // farther from the side (the windows' light falls from 1.95–2.85 m and covers a standing
    // figure from the knees up), the pillars and doors between them dark: on twos, a strobe
    function lastLight(x, y, z, t, o = {}) {
        const st = lastTrain(t, o), dz = Math.max(0.1, ZN - z), d = st.nose - x;
        if (d > 0.4) return 0.5 * smooth(70, 4, d) ** 2 * Math.exp(-dz / 6);
        if (d < -st.len - 2) return 0;
        let k = 0;
        const sg = 0.22 + dz * 0.2;
        for (let j = 0; j < st.cars; j++) {
            const x0 = st.nose + j * (TR.car + TR.gap);
            if (x < x0 - 4 || x > x0 + TR.car + 4) continue;
            for (const [a, b, y0, , cut] of carWindows(kindOf(j, st.cars))) if (cut && y0 < 2.0) k += (erf((x0 + b - x) / sg) - erf((x0 + a - x) / sg)) / 2;
        }
        return clamp(k * 1.6) * Math.exp(-dz / 14) * (y > 2.6 ? Math.exp(-(y - 2.6) / 1.5) : 1);
    }
    // the light it throws over the painting: a wash of the windows' white from the right (where
    // the train runs past the camera), banded as the windows are, on twos
    function lastWash(g, c, t, o) {
        const xs = [], N = 14;
        for (let i = 0; i <= N; i++) {
            const X = -40 + (i / N) * (W + 80), p = worldX(c, X, GATE.near - 1.2);
            xs.push([clamp((X + 40) / (W + 80)), p.ok ? lastLight(p.x, 1.4, GATE.near - 1.2, t, o) : 0]);
        }
        if (xs.every(([, k]) => k < 0.01)) return;
        const gr = g.createLinearGradient(-40, 0, W + 40, 0);
        for (const [u, k] of xs) gr.addColorStop(u, css(TLIGHT, 0.34 * k * (0.5 + 0.5 * u)));
        g.save();
        g.globalCompositeOperation = 'screen';
        g.fillStyle = gr;
        g.fillRect(-40, -40, W + 80, H + 80);
        g.restore();
    }
    // alarm D's lamps, out of the frame to the right: their red over the right edge, in turn
    function redEdge(g, c, t, o) {
        const sd = litSide(t, o);
        if (!sd) return;
        const a = ALARMS[3], m = c.P({ x: a.x + sd * 0.32, y: LAMPY, z: a.z });
        if (m.depth < 0.3) return;
        const x = Math.min(m.x, W + 260);
        P.glow(g, x, m.y, 520, 420, '#ff3a24', sd > 0 ? 0.2 : 0.13, 'screen');
    }

    // ------------------------------------------------------------------ light on Riku
    // where the ray through screen x meets the plane z = zr (the cameras are level)
    function worldX(c, X, zr) {
        const a = (X - c.cx) / c.F, wx = c.right[0] * a + c.fwd[0], wz = c.right[2] * a + c.fwd[2];
        const s = (zr - c.eye[2]) / wz;
        return { x: c.eye[0] + wx * s, ok: s > 0 };
    }
    // the train windows' light on him (the crossing view): { col, k } at screen x X; k 0…1
    function trainLight(view, X, t, o = {}) {
        if (view !== 'crossing') return { col: TLIGHT, k: 0 };
        const c = cam(view), st = trainAt(t, o), [, rz] = o.riku ?? c.marks.riku, x = worldX(c, X, rz).x;
        if (st.nose === null && st.d >= 0) return { col: TLIGHT, k: 0 };
        if (st.nose === null || st.nose > st.xin) {   // its headlights before it
            const pre = clamp((t - (st.t0 - 0.7)) / 0.75);
            return { col: pc('#fff1d0'), k: 0.45 * pre * pre * smooth(-6, 4, x) };
        }
        // each window of the far side lights a soft patch of the road behind
        let k = 0;
        const sg = 0.9 + Math.abs(rz - ZFO) * 0.12;
        for (let j = 0; j < st.cars; j++) {
            const x0 = st.nose + j * (TR.car + TR.gap);
            if (x < x0 - 4 || x > x0 + TR.car + 4) continue;
            for (const [a, b, y0, , cut] of carWindows(kindOf(j, st.cars))) {
                if (!cut || y0 > 1.97) continue;
                const ca = (x0 + a - x) / sg, cb = (x0 + b - x) / sg;
                k += (erf(cb) - erf(ca)) / 2;
            }
        }
        return { col: TLIGHT, k: clamp(k * 1.15) };
    }
    const erf = (x) => { const s = Math.sign(x), a = Math.abs(x), t = 1 / (1 + 0.3275911 * a); return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-a * a)); };
    // the store's light on him as the doors open (the front view): { col, k } at screen x X
    function doorLight(view, X, t, o = {}) {
        if (view !== 'front') return { col: STOREC, k: 0 };
        const c = cam(view), { DOOR } = KP(), [, rz] = o.riku ?? c.marks.riku, x = worldX(c, X, rz).x, u = doorOpen(t, o);
        const xm = (fromKz(DOOR.z0) + fromKz(DOOR.z1)) / 2, half = ((fromKz(DOOR.z1) - fromKz(DOOR.z0)) / 2) * u, dz = Math.abs(rz - XBAR.front);
        const sg = 0.35 + dz * 0.35, k = (erf((xm + half - x) / sg) - erf((xm - half - x) / sg)) / 2;
        return { col: STOREC, k: clamp(k * 1.6 * Math.exp(-dz / 4)) };
    }
    // the crossing's red lamps on him while they blink (crossing and night views)
    function alarmLight(view, X, t, o = {}) {
        if (!warn(t, o) || (view !== 'crossing' && view !== 'night')) return { col: LAMPR, k: 0 };
        const ph = phaseOf(t, o);
        return { col: LAMPR, k: 0.2, side: ph ? 1 : -1 };
    }

    // the light a figure takes where it stands (x, z), as Mob's L wants it: (paint, k) → paint,
    // k −1 turned away … 1 facing; the dusk and night of the views, the street lamps near it
    const LAMPS = [...SLAMPS.map(tubeOf), [ST.top + 0.4, ST.ph + 3.2, ST.plat[1] - 1.15], ...FOOT.lamps, ...(PARK ? [[PARK.s * (Road.HALF + 1.2), 3.4, PARK.z1 + 0.5]] : [])];
    // (a figure's light at night is worked out as the finish will show it, and turned back into a
    // paint (CelFilm.paint). Two lights: the night's own (the sky's and the windows'), which every
    // figure takes a share of so that it is painted lighter than the dark round it (LAMB): the
    // paint's value by day, a little lower, and a colour half its own by day and half the one the
    // night's grade gives it (the grade's blue: his olive shirt a sage, his jeans a blue-grey); and
    // the lamps' and the store's green-white where they reach: the paint as it prints by day, a
    // quarter of its colour given up to its value, a tint of the tubes' light over it. Mixing the
    // raw paint into the night's dark paint before the grade made the grade keep its colour and
    // push it (KEEP), and the finish turned the shirt a fluorescent lime)
    const FILM = typeof CelFilm !== 'undefined' && CelFilm.grade && CelFilm.paint;
    const look = (c) => (FILM ? C(CelFilm.grade(c.map((v) => clamp(v / 255)), LOOK)) : c);
    const unlook = (c) => (FILM ? C(CelFilm.paint(c.map((v) => clamp(v / 255)), LOOK)) : c);
    const luma = (c) => 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2];
    const LAMB = 0.4, AMBV = 0.8, AMBN = 0.5, LITS = new Map();
    // a light on a paint (cached: a figure has few paints): [its colour as it prints, how much of
    // the paint's colour goes, how much of the light's comes, value]: the lamps' green-white tubes,
    // the store's white through its open doors
    const FLIGHT = { lamp: [C('#c4d2b8'), 0.25, 0.18, 0.88], store: [C('#eef3e6'), 0.2, 0.24, 1.0], train: [C('#f1f3f4'), 0.14, 0.24, 1.16], red: [C('#ff5a44'), 0.35, 0.42, 0.86] };
    function lampLit(col, kind = 'lamp') {
        const key = kind + col.map(Math.round).join(',');
        let o = LITS.get(key);
        if (!o) {
            const [lc, ds, tn, vl] = FLIGHT[kind], L = look(col), Y = luma(L);
            o = unlook(mul(mix(mix(L, [Y, Y, Y], ds), lc, tn), vl));
            if (LITS.size > 4096) LITS.clear();
            LITS.set(key, o);
        }
        return o;
    }
    // the night's own light on a paint: d its paint by day, nc the same through the night's grade
    function ambLit(d, nc) {
        const L = look(d), Ln = look(nc), Y = luma(L), Yn = Math.max(8, luma(Ln)), Yt = Y * AMBV;
        return unlook(L.map((v, j) => Yt + lerp(v - Y, ((Ln[j] - Yn) * Yt) / Yn, AMBN)));
    }
    function under(view, col, x, z, t, k = 0, y = 1) {
        const c = cam(view), n = night(t), p = [x, y, z], nrm = [SUNV[0] * k, 0.4, SUNV[2] * k];
        let lamp = 0;
        for (const q of LAMPS) lamp += Math.exp(-(((q[0] - x) ** 2 + (q[2] - z) ** 2) / 40));
        if (Math.abs(z - XBAR.front) < 9 && x > STORE.x0 - 3 && x < STORE.x1 + 3) lamp += 1.2 * Math.exp(-Math.abs(z - XBAR.front) / 3);
        const cc = C(col), u = clamp(lamp * 0.5 * (0.75 + 0.25 * k)), nc = nightCol(lit(c, 1, cc, nrm, p, 1, 0));
        let v = mix(nc, ambLit(cc, nc), clamp(LAMB + 0.1 * k));
        if (u > 0.001) v = mix(v, lampLit(cc), u);
        // the store's light out of its open doors on what stands before them, from bar 65 on (in
        // intro B, bars 55–57, the lead lays it over him as strips: doorLight)
        if (t > B(65) && (view === 'front' || view === 'mat')) {
            const { DOOR } = KP(), xm = (fromKz(DOOR.z0) + fromKz(DOOR.z1)) / 2, dz = Math.max(0, z - XBAR.front), sg = 0.7 + 0.45 * dz;
            const kd = doorOpen(t) * Math.exp(-dz / 2.4) * Math.exp(-(((x - xm) / sg) ** 2)) * (0.8 + 0.2 * k);
            if (kd > 0.01) v = mix(v, lampLit(cc, 'store'), clamp(kd));
        }
        // (a figure is drawn over the paintings after their grade: its paint goes through it too)
        return mix(lit(c, 0, cc, nrm, p), v, n);
    }
    // the solo's barrier view runs its own crossing: o with its train (bar 127's third beat)
    const soloO = (o = {}) => ({ ...o, train: { at: Song.B(127, 2), ...(o.train ?? {}) } });
    // The light a figure takes where it stands, as the segments ask for it: light(view, col, x, z,
    // y, t, k[, o]) → paint; k −1 turned away … 1 facing the light. under()'s; in 'barrier' over it
    // the last train's windows strobing across them (lastLight, on twos) and the red of the lamp
    // lit on each near alarm's post, in turn
    function light(view, col, x, z, y, t, k, o) {
        k = k ?? 0;
        y = y ?? 1.2;
        // (the morning's views: the morning's light, the sun low up the road)
        if (VIEWS[view]?.dawn) return dawnFig(cam(view), col, k, [x, y, z]);
        let v = under(view, col, x, z, t, k, y);
        if (view !== 'barrier') return v;
        o = soloO(o);
        const cc = C(col), kt = lastLight(x, y, z, t, o);
        if (kt > 0.005) v = mix(v, lampLit(cc, 'train'), clamp(kt * (0.7 + 0.3 * k)));
        const sd = litSide(t, o);
        if (sd) for (const a of [ALARMS[2], ALARMS[3]]) {
            const d = Math.hypot(a.x + sd * 0.32 - x, LAMPY - y, a.z - z), w = 0.42 * Math.exp(-d / 2.8) * (0.55 + 0.45 * k);
            if (w > 0.01) v = mix(v, lampLit(cc, 'red'), clamp(w));
        }
        return v;
    }

    return {
        VIEWS, under, light, PLAN: { ROAD, RAIL, GATE, XBAR, STORE, ST, LIGHT, ALARMS, LOTS: RLOTS, POLES: RPOLES, LAMPS: SLAMPS, VENDS, TR, FOOT, PARK, WALKMAN, PHONES }, cam, back, fore,
        trainLight, doorLight, alarmLight, trainAt, night, armDeg, warn, doorOpen, greenAt, paintView,
        // (where the walkman and the headphones are at t: { wp, wyaw, roll, hop, pp, pyaw, hang, spring,
        // landed, gone } or null; from gone on wp is null and the headphones still lie; walkmanFrame(wp,
        // wyaw, roll, hop): the walkman's frame { o, U, D, N, ctr } there, the kind o.walkman.held returns)
        matState, walkmanFrame,
        // (the outro: the walkman where it fell, its headphones and lead, lying(g, c, t, { stop, reels,
        // playUp }); the gull that lands by it, looks and pecks, gull(g, c, t, { land, peck, stop });
        // where they are, LIE; the morning's light on a paint at a point, dawnFig(c, col, k, p))
        lying, gull, LIE, dawnFig,
        // (the headphones alone, for another shot's camera: phones(g, c, p, yaw, hang 0…1, spring, L,
        // seed, { gy, sh: false }) → { cord, cups }; chorus 3's falling walkman trails them)
        phones,
        // (the night's grade, for another set's night paintings and colours to match these)
        nightGrade, nightCol,
        // (our painters for another set's camera: see paintFor)
        paintFor,
    };
})();
