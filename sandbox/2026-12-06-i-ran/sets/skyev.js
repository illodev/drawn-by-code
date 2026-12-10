// i-ran · the sky's events: the story's magic. Global: SkyEv. Needs CelPaint, CelFilm, Song,
// sets/sky.js (Sky) and sets/town.js (Town) loaded first (for the town's views; round(), ring(),
// motes() in screen space, inside() and white() need neither).
//
// What it draws (brief.md, «Verse 2, staged» to «Outro, staged»): the small round cloud lit from
// inside; the column of light it lets down onto her, with motes rising in it and its light on the
// grass; the cloud gliding his way and its light's edge crossing the grass to his feet; the aurora's
// curtains over the roofs and the power lines, and their reflections (the river, the last train's
// windows, his eyes); the cloud small in every world of chorus 2; the beam at first light, her
// fade's motes, the ring of light under every footfall on air, the curtains seen from inside as
// the two run through them at sunrise, and the white when the beam goes out (bar 164).
//
// HOW THE PERIOD DID THESE (looked at, not kept; no reference image is in the repo):
//   - Light in a 1990s cel anime was backlit (透過光, "backlit animation", "bi-pack glow"): the
//     shape of a light was a hole in a black matte, lit from under the stand through a coloured gel
//     and double-exposed over the painted frame, one pass with the matte sharp (a light with a hard
//     edge), a second with it frosted or out of focus (the diffused glow round it). The core is hot
//     and dense and the colour changes from the centre out (white in the middle, the gel's colour
//     at the edge), which a plain Gaussian glow does not do: it reads pasted on (Animation
//     Obsessive, «Dangerous Light»; the 1997 report of Japan's Ministry of Internal Affairs on
//     broadcast effects names 透過光 among a cel production's camera effects). So every light here
//     is two passes: a sharp one (the profile, with its edge) and a frosted copy (frost()), laid
//     additively ('lighter' or 'screen') over the frame, never a single soft gradient. The film's
//     finish (CelFilm 'cel', and 'print' before it) has no glow or halation of its own: the double exposure is ours.
//   - The airbrush: soft fills inside the hard edges (a beam's core, a cloud's halo) are airbrushed
//     on the cel; the brush shop's beams have a brighter rim where the matte's edge is (the light
//     piles up along it) and an airbrushed core.
//   - Cross-filter stars on the brightest points (CelFilm.sparkle): the cloud's core when it lights,
//     the larger motes, the ring's first drawing.
//   - The aurora as it is (NPS «The Colors of the Aurora»; spaceweatherlive «The forms of aurora»):
//     curtains of vertical rays shaped by the magnetic field, a sharp bright lower edge with the
//     green of oxygen above it, red to magenta at the tops of the rays, folds where a curtain turns
//     back on itself (seen edge-on, a fold is a brighter band). Painted in the period's manner: an
//     airbrushed ribbon combed into rays, backlit, the stars through it.
//   - Colour: the period's, under the print (skill style-cel-anime): a jade green and a dusty rose
//     magenta, never neon; the cloud's inner light a warm white with peach and rose in its shade,
//     never lavender; at night the lights are laid additively over the dark painting; on a pale sky
//     (dawn, sunrise) coloured light is painted on, not screened (screened, a green glow over pink
//     is white: the skill's round 5 lesson).
//
// THE API (t in seconds; every function is a pure function of its arguments: no state is kept
// between frames, only cached sprites of what does not change; drawings change on twos):
//
//   ev, the events of a block (segments/verse2.js events(t)):
//     { cloud: { k, glow, to }, beam, aurora, t } and, optionally, beamDown (0…1, how far the
//     column has come down), beamA (0…1, its strength), landed (the second the column touched the
//     ground: a ring of light spreads from there), hour ('night' | 'dawn').
//     Without beamDown/beamA: while cloud.to is 0, ev.beam is how far the column has come down (it
//     descends at full strength); once cloud.to > 0 the column is down and ev.beam is its strength
//     (verse2.js dims it to 0.4 as the cloud glides his way).
//
//   SkyEv.sky(env, view, t, ev, o) → o for Town.back(g, env, view, t, o): the round cloud placed
//       by cloudPath, the aurora (ev.aurora), the cloud's halo and its light from inside, all in
//       the sky's layer (behind the town's painting). Sky's own round cloud is turned off (round:
//       false) because this one draws it, lit. o is merged in (t0, dur, train, events…). With
//       ev.hour 'dawn' the cloud is the 'dawn' world's (round()'s paints and light, as sets/sky.js's
//       Sky.dawn paints it) and its light from inside stays low in its belly, laid with 'lighten'.
//       At first light the two stand at the view's own marks (the town's RIKU_D for him).
//   SkyEv.roundOver(view, [x, y, z], t, o) → { az, el, d } (Sky.night's o.round): the round cloud
//       right above the world point [x, y, z] (metres; NOTE the town's marks are [x, z, y]), its
//       middle o.h metres over it (CLOUD.h, 17), seen from view's eye; d is its size for the view.
//   SkyEv.cloudPath(view, ev) → { az, el, d, p, belly, foot, R }: the cloud on its way in verse 2
//       (ev.cloud.k 0→1: in from the left of the ground view's frame, against the wind, to stop
//       right above her mark, a small overshoot and settle; then ev.cloud.to 0→1: CLOUD.toward of
//       the way to above his mark, coming CLOUD.stoop metres lower so that it stays in the slope
//       view's frame). p is its middle, belly the bottom of it, foot the ground under it (metres);
//       the rest is o.round for Sky.
//   SkyEv.glow(g, env, view, t, ev, o) → the cloud lit from inside, drawn over the frame (via
//       Sky.roundWithin, with the same o.round): for a cloud that Sky.night drew (o.round from
//       cloudPath or roundOver). The warm-white core, the cloud's rounds lit from within (their
//       thin rims glow, the crown dimmer), a halo, a cross-filter star; grows with ev.cloud.glow.
//       SkyEv.sky() does the same in the right layer; use one or the other.
//   SkyEv.beam(g, env, c, t, ev, { from, to, r, part, hour, pool, grass, motes, landed })
//       the column from the cloud's belly (from) down to the ground point to (both metres; by
//       default cloudPath's belly and foot) in the camera c (a Town camera or a view's name): a
//       soft-edged cylinder (a bright rim at the matte's edge, an airbrushed core, streaks turning
//       round it on twos, a frosted glow), motes rising in it, the pool of light on the ground and
//       the light on the grass round it. ev.beam brings it down from the cloud (its head
//       descends; it is not faded in); the pool spreads as the head lands. part: 'back' (the pool,
//       the far half of the column and its motes: before the figure), 'front' (the near half: after
//       it), 'all' (default). r: its radius (1.4 m). hour 'dawn' (or ev.hour): warmer and painted
//       on as a veil (its rims, core and motes showing), as added light would clip it to a flat slab
//       on the pale sky. SkyEv.beamState(ev, o) → { from, foot, r, hour, down, fall, S, spread, Rp,
//       to, landed }: where the column is at ev (for a segment that needs its foot or its pool).
//   SkyEv.beamLight(c, ev, [x, y, z], o) → (col, k, base) → colour: how a figure standing at that
//       point is lit by the column and its pool (cold white from above; k −1…1 as Mob's L takes
//       it; base: the colour Town.under gave, which it is mixed into). Use as
//       L = (col, k) => SkyEv.beamLight(c, ev, p)(col, k, Town.under(view, col, x, z, y, t, k)).
//   SkyEv.aurora(g, env, v, t, k, o) → the curtains in a sky view (v: the camera's .view, as
//       Sky.night gets it; for o.between). k 0…1: how open they are (each curtain unrolls from one
//       end, in turn, its head brighter as it runs). o: { glow (1), cut (true: the thin clouds in
//       front of them hide them), a (1) }.
//   SkyEv.auroraRefl(g, env, c, t, k, rect) → the curtains mirrored in the river for the camera c:
//       broken into level ripples that shiver on twos, darker than the sky. rect [x, y, w, h] on
//       screen, or omitted: the night river's water as the town's plan has it.
//   SkyEv.auroraPatch(g, x, y, w, h, t, k, o) → the curtains as seen up the river (o.az, 196),
//       painted into a screen rect: for a reflection in a small thing (his eye, a window). o:
//       { flip (mirror it up-down), a, el0, el1 }. Clip to the shape before calling.
//   SkyEv.windows(g, env, view, t, k, x) → the aurora in the last train's lit windows (the
//       train's nose at x, as Town.back's o.train), laid with multiply so that the truss crossing
//       the windows keeps its own paint.
//   SkyEv.auroraLight(t, k) → { lights: [{ name, dir, col, a }], tint(col, kk) }: the aurora's
//       green and magenta light. dir: unit vectors in the town's metres towards each light (x, y
//       up, z down the river); col: '#rrggbb' as it lands; a: its strength at k. tint(col, kk)
//       mixes its share into a figure's paint (0.3 at most: a coloured light outside tints, it does
//       not repaint).
//   SkyEv.shadowShear(c, foot, dir) → [sx, sy]: a light's direction as the screen shear that
//       segments/chorus2.js's shadows() takes (dir from auroraLight; foot [x, y, z]).
//   SkyEv.auroraWash(g, c, t, k) → the aurora's light laid over a town view's painting (what faces
//       up catches it: a faint green over the roofs and the ground, a share only).
//   SkyEv.round(g, env, x, y, t, { world, size, glow }) → the small round cloud in screen space,
//       lit for a world's hour: 'avenue' (night, the street's light under it), 'dawn' (first light
//       from upstream on its crown, a cool slate underside; every paint inside the print's range), 'rice' (noon: white, a slate base), 'sea' (sunset: the sun low on the
//       left), 'mountain' (night, only the moon), 'pier' (night, glowing). size 1 is 34 units of
//       radius. glow 0…1: its light from inside (each world has its own default).
//   SkyEv.motes(g, c, t, o) → motes of light rising: her fade's. o: { from: [[x, y, z], …] or
//       (i, tb) → [x, y, z] | null (where mote i is born at second tb: sample her silhouette
//       there), t0, rate (a second), life (s), axis [x, z] (the beam's: they drift into it and
//       turn round it), top (y where they go out), size (m), part ('back' | 'front' | 'all'),
//       screen (true: c is null and every point is [X, Y] on screen, rising up the frame) }.
//   SkyEv.ring(g, c, [x, y, z], t0, t, o) → a ring of light spreading under a footfall on air at
//       t0 (fading in about 0.5 s). c: a camera, or null for a screen point [X, Y, s] (s: units a
//       metre there). o: { R (0.95 m), a, tilt }.
//   SkyEv.inside(g, env, t, k, o) → the aurora seen from inside, from the front, as they run
//       through its last curtains at sunrise. 'back' lays the night still up there (a deep blue-
//       violet over the dawn sky down to just above the horizon's glow: after the print, curtains
//       are told from the sky by value, not hue) and four far folded curtains on it (bright mint
//       lower edges, rays combed up to rose-violet tops, dark sky between them; set out in the
//       frame's terms, so they sit the same through any lens, sinking slowly as the camera goes back
//       with the runners); two low curtains they run through are out-of-focus veils at the lens and
//       just past them ('front' draws the part in front of them). k 1 → 0.5: the night and the
//       curtains fade together, every curtain still reading at 0.5. o: { part: 'back' | 'front' |
//       'all', depth (the runners', 6 m), speed (4.9 m/s), t0, f (900), cy (520): the shot's focal
//       length and horizon row, feet (1.1: the eye over their feet) }. SkyEv.insideLight(t, k, o) →
//       { col, mag, a }: the wash on the runners (stronger as they pass through a low curtain).
//   SkyEv.white(g, k, o) → the beam goes out: the picture blooms (a defocused copy over it, its
//       light added) and whitens from the column outwards (k 0→0.42), holds (→0.55), then thins
//       into the morning sky drawn under it (→1). o: { x }. NOTE under the film's finish full
//       white lands as its cream (about #f4ddc4 under 'cel'; #dabaa0 under 'print'), not #ffffff: that is the film's white.
//   SkyEv.litPuff(g, R, { seed, box, k, pal, light, wide }) → the round cloud painted lit from
//       inside, into a sprite (as Sky.puff; box as SkyEv.WIDE makes it, pal five colours light to
//       shade, light: only what is brighter than the rose, for the frosted pass). SkyEv.WIDE (1.3):
//       how much wider than tall the round cloud is (Sky.puff's o.wide).
//   SkyEv.CLOUD (h, R, seed, in, rise, toward, stoop, bob, column, pool), SkyEv.CURTAINS (the four
//   curtains, in km: azimuth a0, distance D, half-span S, base and top heights hb/ht, folds A/L/w,
//   seed, its share of k (open), unroll direction, gain), SkyEv.WORLDS (round()'s six worlds: paints, light direction,
//   glow, hour), SkyEv.groundY(x, z) (the night plan's ground near the baseball ground).
const SkyEv = (() => {
    const P = CelPaint, W = 1440, H = 1080, DEG = Math.PI / 180, TAU = Math.PI * 2;
    const { clamp, lerp, mix, css } = P;
    const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
    const twos = (t, at = 0) => at + Math.floor((t - at) * 12 + 1e-6) / 12;
    const drawingOf = (t) => Math.floor(t * 12 + 1e-6);
    const hashI = (n) => { n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d); n = Math.imul(n ^ (n >>> 12), 0x297a2d39); return ((n ^ (n >>> 15)) >>> 0) / 4294967296; };
    const h01 = (a, b = 0, c = 0) => hashI(Math.imul(a | 0, 73856093) ^ Math.imul(b | 0, 19349663) ^ Math.imul(c | 0, 83492791));
    // paints written as they must land under the print finish, turned back through it (as sets/sky.js's night)
    const tgt = (hex) => P.C(typeof CelFilm !== 'undefined' && CelFilm.paint ? CelFilm.paint(hex, 'cel') : hex);
    const rgb = (c) => P.C(c);
    const camOf = (c) => (typeof c === 'string' ? Town.cam(c) : c);

    // ------------------------------------------------------------------ layers
    // spare canvases at the output's size, cleared and set to g's transform on every use
    const LAY = {};
    function layer(name, g) {
        const cv = g.canvas;
        let c = LAY[name];
        if (!c) c = LAY[name] = document.createElement('canvas');
        if (c.width !== cv.width || c.height !== cv.height) { c.width = cv.width; c.height = cv.height; }
        const x = c.getContext('2d');
        x.setTransform(1, 0, 0, 1, 0, 0);
        x.globalCompositeOperation = 'source-over';
        x.globalAlpha = 1;
        x.filter = 'none';
        x.clearRect(0, 0, c.width, c.height);
        x.setTransform(g.getTransform());
        return x;
    }
    function paste(g, lx, op = 'source-over', a = 1) {
        g.save();
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.globalCompositeOperation = op;
        g.globalAlpha = a;
        g.drawImage(lx.canvas, 0, 0);
        g.restore();
    }
    // The frosted second exposure of a layer: a quarter-size copy blurred by `blur` logical units
    // and laid back over g (cheap: the blur runs on the small copy).
    function frost(g, lx, blur, op = 'screen', a = 1) {
        if (a <= 0.005) return;
        const cv = lx.canvas, q = 4, w = Math.max(2, Math.ceil(cv.width / q)), h = Math.max(2, Math.ceil(cv.height / q));
        const m = g.getTransform(), kk = Math.hypot(m.a, m.b);
        let s = LAY.frostA, s2 = LAY.frostB;
        if (!s) { s = LAY.frostA = document.createElement('canvas'); s2 = LAY.frostB = document.createElement('canvas'); }
        if (s.width !== w || s.height !== h) { s.width = s2.width = w; s.height = s2.height = h; }
        const sg = s.getContext('2d'), sg2 = s2.getContext('2d');
        sg.setTransform(1, 0, 0, 1, 0, 0);
        sg.clearRect(0, 0, w, h);
        sg.imageSmoothingEnabled = true;
        sg.imageSmoothingQuality = 'high';
        sg.drawImage(cv, 0, 0, w, h);
        sg2.setTransform(1, 0, 0, 1, 0, 0);
        sg2.clearRect(0, 0, w, h);
        sg2.filter = `blur(${Math.max(0.5, (blur * kk) / q).toFixed(2)}px)`;
        sg2.drawImage(s, 0, 0);
        sg2.filter = 'none';
        g.save();
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.globalCompositeOperation = op;
        g.globalAlpha = a;
        g.imageSmoothingEnabled = true;
        g.imageSmoothingQuality = 'high';
        g.drawImage(s2, 0, 0, cv.width, cv.height);
        g.restore();
    }

    // ------------------------------------------------------------------ the town's night plan
    // (read from sets/town.js, not changed: the low ground at PLAIN under the left bank's levee, the
    // levee's river slope from x −21.5 up to the crest path at y 7.5 between x −26 and −29.5, the
    // land slope down to the foot road; the river bent right upstream of z −15 by OFF(z))
    const PLAIN = 1.9, CREST = { x0: 26, x1: 29.5, y: 7.5 }, LEVEE = 21.5, FOOT = 36, ROADY = 0.8, RIVER = 20, SHORE = 285;
    const KS = (CREST.y - PLAIN) / (CREST.x0 - LEVEE), KL = (CREST.y - ROADY) / (FOOT - CREST.x1);
    const OFF = (z) => 64 * smooth(-15, -125, z);
    const onWater = (x, z) => (z < SHORE ? x > -RIVER + OFF(z) && x < RIVER + OFF(z) : z < SHORE + 60 ? Math.abs(x) < RIVER : true);
    /** The ground's height at (x, z) on the left bank's side of the night plan (the baseball ground, the levee). */
    function groundY(x, z) {
        void z;
        if (x > -LEVEE) return PLAIN;
        if (x > -CREST.x0) return PLAIN + (-LEVEE - x) * KS;
        if (x > -CREST.x1) return CREST.y;
        return Math.max(ROADY, CREST.y - (-CREST.x1 - x) * KL);
    }
    // where the two stand: at night the ground view's marks (his on the levee's crest); at first light
    // he stands a step from her on the mound (the town's RIKU_D), as every dawn view's marks have it
    const viewName = (v) => String((typeof v === 'string' ? v : v?.view?.name) ?? '').split('@')[0];
    const marks = (view, hour) => {
        const V = Town.VIEWS;
        if (hour === 'dawn') return V[viewName(view)]?.marks?.riku ? V[viewName(view)].marks : V.groundDawn?.marks ?? V.ground.marks;
        return V.ground.marks;
    };
    const markOf = (who, view, hour) => { const m = marks(view, hour)[who] ?? Town.VIEWS.ground.marks[who]; return [m[0], m[2], m[1]]; };   // the town's [x, z, y] → [x, y, z]
    // the ray through a screen point of a pinhole camera, in the world
    function rayOf(c, X, Y) {
        const d0 = (X - c.cx) / c.F, d1 = -(Y - c.cy) / c.F, r = c.right, u = c.up, f = c.fwd;
        return [d0 * r[0] + d1 * u[0] + f[0], d0 * r[1] + d1 * u[1] + f[1], d0 * r[2] + d1 * u[2] + f[2]];
    }
    // the night plan's ground under a screen point (the nearest of its planes the ray meets)
    function hitGround(c, X, Y) {
        const E = c.eye, w = rayOf(c, X, Y);
        let best = null, bt = 1e9;
        const take = (t, x0, x1) => {
            if (!(t > 0) || t >= bt) return;
            const x = E[0] + w[0] * t;
            if (x < x0 || x > x1) return;
            bt = t;
            best = [x, E[1] + w[1] * t, E[2] + w[2] * t];
        };
        if (Math.abs(w[1]) > 1e-9) take((PLAIN - E[1]) / w[1], -LEVEE, 1e9);
        let dn = w[1] + KS * w[0];
        if (Math.abs(dn) > 1e-9) take((PLAIN - KS * LEVEE - E[1] - KS * E[0]) / dn, -CREST.x0, -LEVEE);
        if (Math.abs(w[1]) > 1e-9) take((CREST.y - E[1]) / w[1], -CREST.x1, -CREST.x0);
        dn = w[1] - KL * w[0];
        if (Math.abs(dn) > 1e-9) take((CREST.y + KL * CREST.x1 - E[1] + KL * E[0]) / dn, -FOOT, -CREST.x1);
        return best;
    }
    // the baseball ground's worn earth (no grass to catch light): the infield's fan, the skin round
    // home, the mound; the grass island round the mound is half earth; the crest path
    let FLD = null;
    function earthAt(x, z) {
        if (x < -CREST.x0 && x > -CREST.x1) return 1;
        if (typeof Town === 'undefined' || !Town.BASES) return 0;
        if (!FLD) { const b = Town.BASES, a = Math.atan2(b.second[0] - b.home[0], b.second[1] - b.home[1]); FLD = { home: b.home, mound: b.mound, a, isle: [b.home[0] + Math.sin(a) * 15.5, b.home[1] + Math.cos(a) * 15.5] }; }
        const dx = x - FLD.home[0], dz = z - FLD.home[1], d = Math.hypot(dx, dz);
        if (d < 4.6) return 1;
        if (Math.hypot(x - FLD.mound[0], z - FLD.mound[1]) < 2.7) return 1;
        let da = Math.atan2(dx, dz) - FLD.a;
        da = Math.atan2(Math.sin(da), Math.cos(da));
        if (Math.abs(da) < 49 * DEG && d < 36) return Math.hypot(x - FLD.isle[0], z - FLD.isle[1]) < 8.4 ? 0.4 : 1;
        return 0;
    }

    // ------------------------------------------------------------------ the round cloud's way
    // Its size in the world: a ball of rounds R metres in Sky.puff's radius (about 2.3 R across),
    // h metres over the ground it stops above. It comes in from the cut along the ground view's
    // right axis (the way it crossed the stars in the tilt-up: to the right, against the wind),
    // `in` metres, a little higher, and stops over her; then it glides `toward` of the way to him,
    // coming down `stoop` metres as it does (it leans in to look at him, and stays in the low
    // slope view's frame).
    const CLOUD = { h: 17, R: 3.0, seed: 'round', in: 46, rise: 2.5, toward: 0.42, stoop: 4.5, bob: 0.14, column: 1.4, pool: 5.2 };
    function cloudWorld(ev = {}, view) {
        const A = markOf('akane', view, ev.hour), B = markOf('riku', view, ev.hour), a = Town.VIEWS.ground.yaw * DEG, rt = [Math.cos(a), 0, -Math.sin(a)];
        const E = [A[0], PLAIN + CLOUD.h, A[2]];
        const k = clamp(ev.cloud?.k ?? 1), to = clamp(ev.cloud?.to ?? 0), tt = twos(ev.t ?? 0);
        // its way in parts: in fast from the cut, slowing, a hair past her and back (the stall)
        const u = k + 0.045 * Math.sin(Math.PI * smooth(0.7, 1, k));
        const p = [E[0] - rt[0] * CLOUD.in * (1 - u), E[1] + CLOUD.rise * (1 - k) * (1 - k), E[2] - rt[2] * CLOUD.in * (1 - u)];
        const E2 = [lerp(E[0], B[0], CLOUD.toward), E[1] - CLOUD.stoop, lerp(E[2], B[2], CLOUD.toward)];
        for (let i = 0; i < 3; i++) p[i] = lerp(p[i], E2[i], to);
        // held, it breathes: a slow bob on twos
        p[1] += CLOUD.bob * Math.sin(TAU * tt / 3.3) * smooth(0.9, 1, k);
        return p;
    }
    // the round on the dome that puts a cloud whose middle is at p (metres) where it is for a view
    function domeAt(view, p, R = CLOUD.R) {
        const c = camOf(view), e = c.eye, dx = p[0] - e[0], dy = p[1] - e[1], dz = p[2] - e[2];
        const dep = c.depth ? Math.max(0.5, c.depth(p)) : Math.hypot(dx, dy, dz);
        return { az: Math.atan2(dx, dz) / DEG, el: Math.atan2(dy, Math.hypot(dx, dz)) / DEG, d: (2 * R) / dep / DEG, seed: CLOUD.seed };
    }
    function roundOver(view, p, t, o = {}) {
        void t;
        return domeAt(view, [p[0], p[1] + (o.h ?? CLOUD.h), p[2]], o.R ?? CLOUD.R);
    }
    function cloudPath(view, ev = {}) {
        const p = cloudWorld(ev, view), belly = [p[0], p[1] - CLOUD.R * 0.62, p[2]], foot = [p[0], groundY(p[0], p[2]), p[2]];
        return { ...domeAt(view, p), p, belly, foot, R: CLOUD.R };
    }

    // ------------------------------------------------------------------ the cloud lit from inside
    // Sky.puff's rounds, built again with the same seed and order of draws (sets/sky.js, puff()), so
    // that the lit painting lies exactly on the cloud as Sky paints it. WIDE: how much wider than tall
    // Sky draws the round cloud (sky.js's ROUNDW, which roundSprite passes to puff as o.wide).
    const WIDE = 1.3;
    function puffGeom(R, seed, WD = WIDE) {
        const r = P.rng(seed), puffs = [];
        puffs.push({ x: 0, y: R * 0.05, rx: R * 0.86, ry: R * 0.74, rz: R * 0.8, z: 0 });
        for (let k = 0; k < 10; k++) {
            const a = -Math.PI * (0.04 + 0.92 * ((k + 0.5 + (r() - 0.5) * 0.4) / 10)), dd = R * (0.44 + 0.14 * r()), rad = R * (0.3 + 0.17 * r());
            puffs.push({ x: Math.cos(a) * dd * 1.12, y: Math.sin(a) * dd * 0.92 - R * 0.06, rx: rad * 1.08, ry: rad, rz: rad, z: R * (0.22 + 0.1 * r()) });
        }
        for (let k = 0; k < 6; k++) {
            const a = Math.PI * (0.12 + 0.76 * ((k + 0.5) / 6)), dd = R * (0.5 + 0.1 * r()), rad = R * (0.22 + 0.08 * r());
            puffs.push({ x: Math.cos(a) * dd * 1.1, y: Math.sin(a) * dd * 0.6 + R * 0.1, rx: rad * 1.4, ry: rad * 0.7, rz: rad, z: R * 0.25 });
        }
        for (const p of puffs.slice(1, 11)) for (let k = 0; k < 3; k++) {
            const a = -Math.PI * (0.1 + 0.8 * r()), rad = p.ry * (0.3 + 0.2 * r());
            puffs.push({ x: p.x + Math.cos(a) * p.rx * 0.78, y: p.y + Math.sin(a) * p.ry * 0.78, rx: rad * 1.1, ry: rad, rz: rad, z: p.z + p.rz * 0.3 });
        }
        if (WD !== 1) for (const p of puffs) { p.x *= WD; p.rx *= 1 + (WD - 1) * 0.6; }
        return puffs;
    }
    // The paints of its light from inside, from the hottest to its darkest, as they land: a warm
    // white core, peach, a rose-tan, a dusty rose in the creases, a mauve-brown where the light
    // hardly reaches (never a lavender). At first light every paint is kept inside the print's range
    // (its white lands on #dab99f: a paint written lighter than that in any channel clips to it, and
    // three of them did, so the cloud was one flat cream disc); the core is the print's white itself.
    const LITP = {
        night: ['#fff4dc', '#ffc994', '#e9a184', '#bf7d82', '#7a5a6c'],
        dawn: ['#dab99f', '#d6ae90', '#c99c88', '#b38a8a', '#8f7a8c'],
    };
    // how the light from inside is laid at each hour: at night it fills the cloud; at first light it
    // stays low in its middle (the crown and the underside keep the morning's light and shade) and
    // its frosted bloom is weaker against the pale sky
    // (laid with 'lighten': on the pale morning cloud its outer, rosier paints would darken the
    // cloud in a ring; light from inside only ever lightens it)
    const inner = (hour, k) => (hour === 'dawn' ? { reach: 0.28 * k, alpha: clamp(0.25 + 0.65 * k), bloom: 0.45, op: 'lighten', starA: 0.6 } : {});
    // The rounds lit by a lamp inside the cloud, low in its middle. Every round in front of the lamp
    // is a ball of cotton with the light behind it: thin at its edge, thick in its middle, so its
    // rim burns and its body is a shade darker (the silver lining of a backlit cumulus, here from
    // inside: that is what makes the rounds read); the light is strongest near the lamp (seen
    // through the cloud: a white-hot core low in its middle, peach round it, the far rounds of the
    // crown and the flanks a dusty rose with peach rims); where a round's surface turns back towards
    // the lamp (the creases between rounds) it is darker still. Read off in five paints with narrow
    // joins, as the cloud itself is painted.
    const LAMP = [0, 0.16, 0.12];   // the lamp, in R: [right, down, towards us]
    function litPuff(g, R, o) {
        const puffs = puffGeom(R, o.seed), K = o.k ?? 1, box = o.box, sd = P.seedOf(o.seed), pal = (o.pal ?? LITP.night).map(tgt);
        const pw = Math.max(2, Math.ceil(box.w * K)), ph = Math.max(2, Math.ceil(box.h * K)), N = pw * ph, sig = R * 0.05;
        const zb = new Float32Array(N).fill(-1e9), cov = new Float32Array(N), ax = new Float32Array(N), ay = new Float32Array(N), az = new Float32Array(N), sf = new Float32Array(N);
        const each = (fn) => {
            for (const p of puffs) {
                const x0 = Math.max(0, Math.floor((p.x - p.rx - box.x) * K)), x1 = Math.min(pw - 1, Math.ceil((p.x + p.rx - box.x) * K));
                const y0 = Math.max(0, Math.floor((p.y - p.ry - box.y) * K)), y1 = Math.min(ph - 1, Math.ceil((p.y + p.ry - box.y) * K));
                for (let py = y0; py <= y1; py++) {
                    const dy = (box.y + (py + 0.5) / K - p.y) / p.ry;
                    for (let px = x0; px <= x1; px++) {
                        const dx = (box.x + (px + 0.5) / K - p.x) / p.rx, d2 = dx * dx + dy * dy;
                        if (d2 < 1) fn(p, py * pw + px, dx, dy, Math.sqrt(1 - d2), d2);
                    }
                }
            }
        };
        // (sf: how deep into the round in front the line of sight is: 0 at its edge, 1 at its middle)
        each((p, i, dx, dy, s, d2) => { const z = p.z + p.rz * s, e = (1 - Math.sqrt(d2)) * Math.min(p.rx, p.ry) * K + 0.5; if (z > zb[i]) { zb[i] = z; sf[i] = s; } if (e > cov[i]) cov[i] = e; });
        each((p, i, dx, dy, s) => { const wt = Math.exp((p.z + p.rz * s - zb[i]) / sig); ax[i] += (wt * dx * p.rz) / p.rx; ay[i] += (wt * dy * p.rz) / p.ry; az[i] += wt * s; });
        const t = document.createElement('canvas');
        t.width = pw;
        t.height = ph;
        const tg = t.getContext('2d'), im = tg.createImageData(pw, ph), d = im.data;
        const Rs = [pal[4], pal[3], pal[2], pal[1], pal[0]], TH = [0.25, 0.4, 0.57, 0.76], SW = 0.02;
        const LX = LAMP[0] * R, LY = LAMP[1] * R, LZ = LAMP[2] * R, Rw = R * (o.wide ?? WIDE);
        for (let py = 0, i = 0; py < ph; py++) {
            for (let px = 0; px < pw; px++, i++) {
                if (cov[i] <= 0) continue;
                const X = box.x + (px + 0.5) / K, Y = box.y + (py + 0.5) / K, nl = Math.hypot(ax[i], ay[i], az[i]) || 1, nx = ax[i] / nl, ny = ay[i] / nl, nz = az[i] / nl;
                const vx = X - LX, vy = Y - LY, vz = zb[i] - LZ, vl = Math.hypot(vx, vy, vz) || 1;
                const out = (nx * vx + ny * vy + nz * vz) / vl;                   // 1: the surface faces straight away from the lamp
                const r2 = Math.hypot((vx * R) / Rw, vy * 1.1) / R;                // how far from the lamp, seen through the cloud
                const fall = Math.exp(-((r2 / 1.0) ** 2)), hot = Math.exp(-((r2 / 0.3) ** 2));
                const rim = (0.1 + 0.28 * fall) * smooth(0.25, 0.95, 1 - sf[i]);     // the round in front: thin at its rim, thick in its middle
                const T = 0.16 + 0.3 * fall + 0.32 * hot + rim + 0.04 * (smooth(-0.3, 0.6, out) - 1) + 0.035 * P.n2(sd + 21, X / (R * 0.2), Y / (R * 0.15)) + 0.012 * P.n2(sd + 25, X / (R * 0.06), Y / (R * 0.06));
                // (the rounds' shade is cel, two hard joins; the light in the middle is airbrushed, two soft ones)
                let col = Rs[0];
                for (let j = 0; j < 4; j++) { const sw = j < 2 ? SW : 0.075; const u = smooth(TH[j] - sw, TH[j] + sw, T); if (u > 0) col = mix(col, Rs[j + 1], u); }
                // (o.light: only the light in it, for the frosted pass: what is brighter than the rose)
                const a = clamp(cov[i] * 0.8 + 0.9 * P.n2(sd + 3, X / 6, Y / 6)) * (o.light ? smooth(0.42, 0.95, T) : 1), j4 = i * 4;
                d[j4] = col[0];
                d[j4 + 1] = col[1];
                d[j4 + 2] = col[2];
                d[j4 + 3] = Math.round(255 * a);
            }
        }
        tg.putImageData(im, 0, 0);
        g.imageSmoothingEnabled = true;
        g.imageSmoothingQuality = 'high';
        g.drawImage(t, box.x, box.y, box.w, box.h);
    }
    // (the box Sky's roundSprite gives the round cloud, so a sprite here lies on its sprite)
    const boxOf = (R) => ({ x: -R * 1.5 * WIDE, y: -R * 1.4, w: R * 3 * WIDE, h: R * 2.8 });
    const baseSprite = (env, R, seed, o = {}) => { const box = boxOf(R); return Motion.sprite('skyev/puff/' + seed + '/' + (o.key ?? 'night') + '/' + R, box, env.k, (gg) => Sky.puff(gg, R, { seed, box, k: env.k, wide: WIDE, ...(o.c ? { c: o.c, L: o.L } : {}) })); };
    const litSprite = (env, R, seed, pal = 'night', light = false) => { const box = boxOf(R); return Motion.sprite('skyev/lit/' + seed + '/' + pal + (light ? '/light/' : '/') + R, box, env.k, (gg) => litPuff(gg, R, { seed, box, k: env.k, pal: LITP[pal], light })); };
    // the light in the air round it: a faint warm amber far out (the rest of the glow is the lit
    // cloud's own frosted second pass, so it has the cloud's shape, not a disc's)
    const HALO = { far: tgt('#b98068'), bloom: tgt('#fff0da') };
    function halo(g, x, y, R, k, hour = 'night') {
        if (k <= 0.01) return;
        const day = hour === 'dawn' ? 0.55 : 1;
        P.glow(g, x, y + R * 0.25, R * 5.2 * WIDE, R * 4.2, HALO.far, 0.26 * k * day, 'screen');
    }
    // The lit cloud over the drawn one, as the period double-exposed it: the light's painting (the
    // sharp pass), coming on from the lamp outwards (a soft front that runs out from the middle as k
    // grows, so the cloud lights from inside, not all at once), then its frosted copy twice (a near
    // bloom and a wide one) laid with screen, and a small cross-filter star at the hot core.
    function lightUp(g, env, x, y, Rp, seed, k, t, hour = 'night', o = {}) {
        if (k <= 0.01) return;
        const R = Math.round(Rp), pal = hour === 'dawn' ? 'dawn' : 'night';
        // the front of the light: out from the lamp, its outer third soft (o.reach 0…1 overrides how
        // far it has got and o.alpha how strong it is: a cloud that has been glowing all along)
        const reach = R * WIDE * (0.25 + 1.6 * smooth(0, 0.85, o.reach ?? k)), core = clamp(o.alpha ?? 0.35 + 1.2 * k);
        const lay = (name, light) => {
            const lx = layer(name, g);
            lx.save();
            lx.translate(x, y);
            litSprite(env, R, seed, pal, light).draw(lx);
            lx.globalCompositeOperation = 'destination-in';
            lx.translate(LAMP[0] * R, LAMP[1] * R);
            lx.scale(1, 1 / WIDE);
            const gr = lx.createRadialGradient(0, 0, 0, 0, 0, reach);
            gr.addColorStop(0, `rgba(0,0,0,${core.toFixed(3)})`);
            gr.addColorStop(0.62, `rgba(0,0,0,${core.toFixed(3)})`);
            gr.addColorStop(1, 'rgba(0,0,0,0)');
            lx.fillStyle = gr;
            lx.fillRect(-reach, -reach, 2 * reach, 2 * reach);
            lx.restore();
            return lx;
        };
        paste(g, lay(o.layer ?? 'cloud', false), o.op ?? 'source-over', o.a ?? 1);
        const bl = o.bloom ?? 1;
        if (bl > 0) {
            const lx = lay('cloudLight', true);
            frost(g, lx, R * 0.3, 'screen', 0.45 * k * bl);
            frost(g, lx, R * 1.4, 'screen', 0.7 * k * bl);
        }
        if (o.star === false) return;
        const tw = 0.85 + 0.15 * h01(drawingOf(t), 7);
        CelFilm.sparkle(g, x + LAMP[0] * R, y + LAMP[1] * R, R * 0.95 * k * tw, t, { color: '#fff4e6', alpha: 0.4 * k * (o.starA ?? 1), twinkle: 0.4, seed: 4711 });
    }
    // the round cloud as Sky paints it, at night or at first light (the 'dawn' world's paints and light:
    // sets/sky.js's Sky.dawn paints the same cloud)
    const worldPal = (Wd) => { const c = Wd.c.map(tgt); return { deep: c[0], sh: c[1], mid: c[2], lit: c[3], hi: c[4], rim: c[5] }; };
    const hourSprite = (env, R, seed, hour) => (hour === 'dawn' ? baseSprite(env, R, seed, { key: 'dawn', c: worldPal(WORLDS.dawn), L: WORLDS.dawn.L }) : baseSprite(env, R, seed));
    function drawCloud(g, env, v, t, round, glow, hour) {
        const q = Sky.roundAt(v, t, { round });
        if (!q) return null;
        const R = Math.round(q.R);
        halo(g, q.x, q.y, R, glow, hour);
        g.save();
        g.translate(q.x, q.y);
        hourSprite(env, R, q.seed, hour).draw(g);
        g.restore();
        lightUp(g, env, q.x, q.y, R, q.seed, glow, t, hour, inner(hour, glow));
        return q;
    }
    /** The cloud lit from inside, over a frame whose sky Sky.night drew with o.round (cloudPath's by default). */
    function glow(g, env, view, t, ev = {}, o = {}) {
        const c = camOf(view), v = c.view, round = o.round ?? cloudPath(view, ev), k = clamp(o.glow ?? ev.cloud?.glow ?? 0), hour = o.hour ?? ev.hour ?? 'night';
        const q = Sky.roundAt(v, t, { round });
        if (!q || k <= 0.01) return;
        const R = Math.round(q.R);
        halo(g, q.x, q.y, R, k * 0.6, hour);
        // the light's painting kept to the cloud as Sky drew it (Sky.roundWithin), then its frosted passes
        const io = inner(hour, k), bl = io.bloom ?? 1;
        Sky.roundWithin(g, env, v, t, (gg) => lightUp(gg, env, q.x, q.y, R, q.seed, k, t, hour, { ...io, bloom: 0, star: false, layer: 'cloudIn' }), { round });
        const lx = layer('cloudLight', g);
        lx.save();
        lx.translate(q.x, q.y);
        litSprite(env, R, q.seed, hour === 'dawn' ? 'dawn' : 'night', true).draw(lx);
        lx.restore();
        frost(g, lx, R * 0.3, 'screen', 0.45 * k * bl);
        frost(g, lx, R * 1.4, 'screen', 0.55 * k * bl);
        CelFilm.sparkle(g, q.x + LAMP[0] * R, q.y + LAMP[1] * R, R * 0.95 * k, t, { color: '#fff4e6', alpha: 0.4 * k * (io.starA ?? 1), twinkle: 0.4, seed: 4711 });
    }

    // ------------------------------------------------------------------ the aurora
    // Curtains hanging in the sky, each a vertical sheet between hb and ht km up, along a line D km
    // away at azimuth a0, S km to either side, folded by two waves (A km deep, L km long) that run
    // along it. Seen from the town the line is an arc that comes down to the horizon at its ends
    // (the Earth's curve), and where a fold turns the sheet edge-on it is brighter (more of it along
    // the line of sight). Each curtain unrolls along its line from one end (dir) in its share of k.
    // Three hang up the river (the wide view's sky, the train's windows), one down it (the river
    // view's water and the views looking downstream).
    const CURTAINS = [
        { a0: 203, D: 290, S: 950, hb: 104, ht: 265, A: [46, 16], L: [210, 74], w: [0.14, -0.33], seed: 11, open: [0, 0.55], dir: 1, gain: 1 },
        { a0: 186, D: 620, S: 1200, hb: 100, ht: 240, A: [70, 26], L: [300, 110], w: [-0.1, 0.25], seed: 23, open: [0.16, 0.7], dir: -1, gain: 0.85 },
        { a0: 222, D: 150, S: 650, hb: 108, ht: 230, A: [24, 9], L: [120, 46], w: [0.2, -0.4], seed: 37, open: [0.32, 0.86], dir: 1, gain: 0.7 },
        { a0: 58, D: 230, S: 700, hb: 100, ht: 240, A: [36, 13], L: [160, 58], w: [0.12, -0.28], seed: 53, open: [0.22, 0.76], dir: -1, gain: 1.05 },
    ];
    const EARTH = 6371;
    // the paints of its light (scene light, laid additively): jade green over a mint-white lower edge,
    // a dusty rose-magenta at the tops of the rays
    const AUR = { green: [62, 236, 150], edge: [190, 255, 214], mag: [214, 64, 156], rose: [255, 110, 150] };
    // the curtain's light up one ray, from its top (0) to its lower edge (1)
    // (pale: the same light seen on a sunrise sky: mint, a pink rose, a near-white edge; painted on a
    // pale ground, a saturated green turns olive)
    const RAMP = {};
    const AURP = { green: [140, 232, 182], edge: [232, 255, 240], mag: [236, 132, 186] };
    function ramp(pale = false) {
        if (RAMP[pale]) return RAMP[pale];
        const AC = pale ? AURP : AUR;
        const n = 256, c = document.createElement('canvas');
        c.width = 2;
        c.height = n;
        const x = c.getContext('2d'), im = x.createImageData(2, n);
        for (let i = 0; i < n; i++) {
            const v = (i + 0.5) / n;
            // magenta high, fading out at the very top; the green body rising to the edge; the edge
            // itself a narrow mint-white band; a sharp cut under it (the curtain's bottom is sharp)
            const am = 0.55 * smooth(0.0, 0.3, v) * (1 - smooth(0.35, 0.62, v));
            const ag = 0.18 * smooth(0.22, 0.6, v) + 0.55 * smooth(0.55, 0.93, v);
            const ae = 0.7 * Math.exp(-(((v - 0.955) / 0.022) ** 2));
            const cut = 1 - smooth(0.975, 0.997, v);
            const L = [0, 1, 2].map((j) => (AC.mag[j] * am + AC.green[j] * ag + AC.edge[j] * ae) * cut);
            const A = clamp(Math.max(L[0], L[1], L[2]) / 255);
            for (let k = 0; k < 2; k++) {
                const j4 = (i * 2 + k) * 4;
                im.data[j4] = A > 0 ? L[0] / A : 0;
                im.data[j4 + 1] = A > 0 ? L[1] / A : 0;
                im.data[j4 + 2] = A > 0 ? L[2] / A : 0;
                im.data[j4 + 3] = Math.round(A * 255);
            }
        }
        x.putImageData(im, 0, 0);
        return (RAMP[pale] = c);
    }
    const n1 = (sd, x) => P.n1(sd, x);
    // a curtain's state at a point s along it (km) at tt: where it is on the dome, how bright
    function curtainAt(C, s, tt) {
        const a = C.a0 * DEG, ca = Math.cos(a), sa = Math.sin(a);
        const f1 = TAU / C.L[0], f2 = TAU / C.L[1], ph1 = C.w[0] * tt * 2.2, ph2 = C.w[1] * tt * 2.2;
        const dd = C.D + C.A[0] * Math.sin(f1 * s + ph1 + C.seed) + C.A[1] * Math.sin(f2 * s + ph2 + C.seed * 1.7);
        const dds = C.A[0] * f1 * Math.cos(f1 * s + ph1 + C.seed) + C.A[1] * f2 * Math.cos(f2 * s + ph2 + C.seed * 1.7);
        const px = s * ca + dd * sa, pz = -s * sa + dd * ca, tx = ca + dds * sa, tz = -sa + dds * ca;
        const rho = Math.hypot(px, pz), drop = (rho * rho) / (2 * EARTH);
        // how face-on the sheet is to the line of sight: edge-on, brighter
        const face = Math.abs(tx * pz - tz * px) / (rho * Math.hypot(tx, tz));
        const fold = clamp(0.62 / Math.max(0.2, face), 0.6, 2.6);
        // the rays: three combs of different fineness drifting along it, flickering on twos
        const sd = C.seed * 101;
        const r1 = 0.5 + 0.5 * n1(sd, s / 7.5 + tt * 0.9), r2 = 0.5 + 0.5 * n1(sd + 1, s / 2.6 - tt * 1.7), r3 = 0.5 + 0.5 * n1(sd + 2, s / 36 + tt * 0.25);
        const ray = 0.28 + 0.4 * r1 ** 1.7 + 0.32 * r2 ** 2.4 + 0.25 * r3;
        const top = C.ht * (0.72 + 0.2 * r3 + 0.14 * r1 ** 2) * (0.92 + 0.08 * n1(sd + 3, s / 13 - tt * 0.4));
        const ends = smooth(C.S, C.S * 0.72, Math.abs(s));
        return { az: Math.atan2(px, pz) / DEG, elB: Math.atan2(C.hb - drop, rho) / DEG, elT: Math.atan2(top - drop, rho) / DEG, b: ray * fold * ends, rho };
    }
    const projOf = (v) => v.proj ?? ((az, el) => Sky.project(v, az, el));
    // The curtains of a sky view, drawn into lx (additively): one strip per sample along each curtain,
    // the ramp stretched from its top to its lower edge.
    function curtains(lx, v, t, k, o = {}) {
        const tt = twos(t), pj = projOf(v), rp = ramp(), gain = o.a ?? 1;
        lx.save();
        lx.globalCompositeOperation = 'lighter';
        lx.imageSmoothingEnabled = true;
        for (const C of CURTAINS) {
            const u = smooth(C.open[0], C.open[1], k);
            if (u <= 0.001) continue;
            // the unrolling: a front running from one end; the light comes up behind it
            const front = -C.S + 2 * C.S * u * 1.04, head = 70;
            const n = 1300, ds = (2 * C.S) / n;
            let prev = null;
            for (let i = 0; i <= n; i++) {
                const s0 = -C.S + i * ds, s = C.dir > 0 ? s0 : -s0, along = s0;
                if (along > front + head) break;
                const q = curtainAt(C, s, tt);
                const da = ((q.az - v.yaw + 540) % 360) - 180;
                if (Math.abs(da) > 80) { prev = null; continue; }
                const B = pj(q.az, q.elB), T = pj(q.az, q.elT);
                if (prev && Math.abs(B[0] - prev[0]) < 60) {
                    const xl = Math.min(B[0], prev[0]), wd = Math.abs(B[0] - prev[0]) + 0.7;
                    if (xl < W + 10 && xl + wd > -10 && T[1] < H) {
                        const lead = smooth(front - head * 0.2, front + head, along), surge = 1 + 1.6 * Math.exp(-(((along - front) / (head * 0.6)) ** 2)) * (u < 1 ? 1 : 0);
                        const a = clamp(q.b * C.gain * gain * (0.55 + 0.45 * u) * (1 - lead) * surge * 0.34);
                        if (a > 0.004) {
                            lx.globalAlpha = a;
                            lx.drawImage(rp, xl, T[1], wd, B[1] - T[1]);
                        }
                    }
                }
                prev = B;
            }
        }
        lx.restore();
    }
    // the thin clouds (Sky's NCLOUDS, its own cached paintings) hide the curtains behind them
    const B87 = () => (typeof Song !== 'undefined' && Song.B ? Song.B(87) : 143.33);
    function cutClouds(lx, env, v, t) {
        if (!Sky.NCLOUDS || !Motion.cache) return;
        const pj = projOf(v), top = v.top ?? -40;
        lx.save();
        lx.globalCompositeOperation = 'destination-out';
        lx.globalAlpha = 0.85;
        for (const c of Sky.NCLOUDS) {
            const az = c.az - c.v * (t - B87()), [x, y] = pj(az, c.el), s = v.f * DEG, w = c.w * s * Math.cos(c.el * DEG) ** 0.5, h = c.h * s;
            const da = ((az - v.yaw + 540) % 360) - 180;
            if (Math.abs(da) > 100 || x + w < -40 || x - w > W + 40 || y < top - h * 2 || y > v.cy) continue;
            const key = 'sky/night/' + v.name + '/' + c.seed;
            if (!Motion.cache.has(key + '@' + env.k.toFixed(4))) continue;   // (never paint Sky's cache from here)
            const box = { x: -w * 0.75, y: -h * 1.6, w: w * 1.5, h: h * 3.2 };
            lx.save();
            lx.translate(x, y);
            Motion.sprite(key, box, env.k, () => {}).draw(lx);
            lx.restore();
        }
        lx.restore();
    }
    /** The aurora's curtains in a sky view (for o.between). */
    function aurora(g, env, v, t, k, o = {}) {
        if (!(k > 0.001)) return;
        const lx = layer('aurora', g);
        curtains(lx, v, t, k, o);
        if (o.cut !== false) cutClouds(lx, env, v, t);
        paste(g, lx, 'lighter', 1);
        frost(g, lx, 26 * (o.glow ?? 1), 'screen', 0.75);
        frost(g, lx, 70 * (o.glow ?? 1), 'screen', 0.45);
    }
    /** The aurora in a rect on screen, as seen up the river from the town (his eye, a window). */
    function auroraPatch(g, x, y, w, h, t, k, o = {}) {
        if (!(k > 0.001)) return;
        // a level view up the river (the wide view's lens), its band of sky from el0 to el1 put into the rect
        const el0 = o.el0 ?? 4, el1 = o.el1 ?? 46, f = 820, v = { name: 'patch', yaw: o.az ?? 196, f, cy: 1000 };
        const lx = layer('patch', g);
        lx.save();
        // the patch's frame: the band of sky from el0 to el1, across the view's width, into the rect
        const yT = v.cy - f * Math.tan(el1 * DEG), yB = v.cy - f * Math.tan(el0 * DEG);
        lx.translate(x, y + (o.flip ? h : 0));
        lx.scale(w / W, ((o.flip ? -1 : 1) * h) / (yB - yT));
        lx.translate(0, -yT);
        curtains(lx, v, t, k, { a: o.a ?? 1 });
        lx.restore();
        paste(g, lx, o.op ?? 'lighter', 1);
        frost(g, lx, Math.max(2, w * 0.03), 'screen', 0.6);
    }

    // the river's water on screen for a night view of the town: per column 6 units wide, the runs of
    // rows whose ground ray meets the water (the river in front, the reaches far off), cached per view
    const WATER = {};
    function waterPath(c) {
        const key = c.view?.name ?? 'cam';
        if (WATER[key]) return WATER[key];
        const runs = [];
        for (let X = -6; X <= W + 6; X += 6) {
            let y0 = null;
            for (let Y = Math.max(0, Math.ceil(c.cy) + 1); Y <= H + 6; Y += 3) {
                const w = rayOf(c, X, Y);
                let wet = false;
                if (w[1] < -1e-6) { const t = -c.eye[1] / w[1]; wet = onWater(c.eye[0] + w[0] * t, c.eye[2] + w[2] * t); }
                if (wet && y0 === null) y0 = Y;
                if ((!wet || Y + 3 > H + 6) && y0 !== null) { runs.push([X, y0, Y]); y0 = null; }
            }
        }
        return (WATER[key] = runs);
    }
    function clipWater(g, c, rect) {
        g.beginPath();
        if (rect) { g.rect(rect[0], rect[1], rect[2], rect[3]); return; }
        for (const [X, y0, y1] of waterPath(c)) g.rect(X - 3.5, y0 - 1.5, 7, y1 - y0 + 1.5);
    }
    /** The curtains mirrored in the river for camera c (a night town view), broken into level ripples. */
    function auroraRefl(g, env, c, t, k, rect) {
        if (!(k > 0.001)) return;
        c = camOf(c);
        const v = c.view, lx = layer('refl', g), d = drawingOf(t);
        // the sky's curtains, mirrored about the horizon (a point at elevation el is seen in level
        // water at −el: the same distance under the horizon line)
        lx.save();
        lx.translate(0, 2 * v.cy);
        lx.scale(1, -1);
        curtains(lx, v, t, k, { a: 2.2 });
        lx.restore();
        // into ripples: level slices, each pushed sideways on its own (on twos) and stretched a little
        // down (a rippled mirror smears a light down towards us); every so often a slice is dark
        const out = layer('refl2', g), src = lx.canvas, m = g.getTransform(), kk = Math.hypot(m.a, m.b);
        out.save();
        out.setTransform(1, 0, 0, 1, 0, 0);
        let Y = Math.max(0, Math.floor(v.cy * kk));
        for (let i = 0; Y < src.height; i++) {
            const depth = (Y / kk - v.cy) / Math.max(1, H - v.cy), hgt = Math.max(1, Math.round((1.5 + 7 * depth * depth) * kk));
            const sd = Math.floor(Y / Math.max(1, hgt)) + i * 7;
            const dx = (h01(sd, d, 3) - 0.5) * (6 + 50 * depth) * kk, dark = h01(sd, d, 5) < 0.28 ? 0.22 : 1;
            out.globalAlpha = dark * (0.7 + 0.3 * h01(sd, 9));
            const sy = Math.max(0, Y - Math.round(hgt * 0.6));
            out.drawImage(src, 0, sy, src.width, hgt * 1.5, dx, Y, src.width, hgt);
            Y += hgt;
        }
        // the water between the ripples: level dashes of dark where the surface tilts away from the
        // sky, longer and thicker near us, a new set every drawing
        out.globalCompositeOperation = 'destination-out';
        for (let i = 0; i < 260; i++) {
            const yy = v.cy + (H - v.cy) * h01(i, d, 21) ** 0.8, depth = (yy - v.cy) / Math.max(1, H - v.cy);
            const L = (20 + 180 * h01(i, d, 22)) * (0.4 + depth) * kk, hh = (1 + 5 * depth * depth) * kk;
            out.globalAlpha = 0.45 + 0.45 * h01(i, d, 23);
            out.fillRect(h01(i, d, 24) * src.width - L / 2, yy * kk, L, hh);
        }
        out.restore();
        g.save();
        clipWater(g, c, rect);
        g.clip();
        paste(g, out, 'lighter', 0.75);
        frost(g, out, 16, 'screen', 0.5);
        g.restore();
    }
    /** The aurora in the last train's lit windows (Town's train geometry, read from sets/town.js). */
    function windows(g, env, view, t, k, x) {
        if (!(k > 0.001) || x === undefined) return;
        const c = camOf(view), R = Town.RAIL, zs = R.z - 1.45, y0 = R.y + 0.95, y1 = R.y + 3.75, CAR = 20, CARS = 4;
        const lx = layer('win', g);
        // what the glass gives back: the sky behind us, up the river, mirrored side to side
        auroraPatch(lx, 0, 0, W, H * 0.7, t, k, { az: (c.view.yaw + 180) % 360, el0: 2, el1: 40, a: 3.2 });
        g.save();
        g.beginPath();
        for (let kc = 0; kc < CARS; kc++) {
            const xa = x - (kc + 1) * CAR + 0.25, xb = x - kc * CAR - 0.25;
            if (c.depth([xa, y0, zs]) < 5) continue;
            for (let i = 0; i < 9; i++) {
                const door = i === 2 || i === 6, u0 = 0.05 + i * 0.102, u1 = u0 + (door ? 0.05 : 0.082);
                const q = (u, vv) => c.pt([xa + (xb - xa) * u, y0 + (y1 - y0) * vv, zs]);
                const A = q(u0, door ? 0.42 : 0.44), B2 = q(u1, door ? 0.42 : 0.44), C2 = q(u1, 0.8), D2 = q(u0, 0.8);
                g.moveTo(A[0], A[1]); g.lineTo(B2[0], B2[1]); g.lineTo(C2[0], C2[1]); g.lineTo(D2[0], D2[1]); g.closePath();
            }
        }
        g.clip();
        // the glass gives back the curtains over the carriage's own light: its yellow is filtered
        // through them (multiplied by the curtains laid on white: green and rose where they are, the
        // lamp's yellow where they are not), their rays added on top; a dark bar of the truss in
        // front of a window stays dark under the multiply
        const mx = layer('winMul', g);
        mx.save();
        mx.setTransform(1, 0, 0, 1, 0, 0);
        mx.fillStyle = '#fff';
        mx.fillRect(0, 0, mx.canvas.width, mx.canvas.height);
        mx.globalAlpha = 0.85;
        mx.drawImage(lx.canvas, 0, 0);
        mx.restore();
        paste(g, mx, 'multiply', 1);
        paste(g, lx, 'screen', 0.45);
        g.restore();
    }
    /** The aurora's light: its green and magenta, where they come from, and a tint for a figure. */
    function auroraLight(t, k = 1) {
        const tt = twos(t), C = CURTAINS[0], q = curtainAt(C, 0, tt), elG = (q.elB + q.elT) * 0.42, elM = q.elT * 0.9;
        const dirOf = (az, el) => [Math.cos(el * DEG) * Math.sin(az * DEG), Math.sin(el * DEG), Math.cos(el * DEG) * Math.cos(az * DEG)];
        const breathe = 0.9 + 0.1 * Math.sin(TAU * tt / 5.3);
        const lights = [
            { name: 'green', dir: dirOf(q.az - 14, elG), col: '#5fc797', a: 0.32 * k * breathe },
            { name: 'magenta', dir: dirOf(q.az + 22, elM), col: '#b65d93', a: 0.22 * k * (2 - breathe) },
        ];
        const tint = (col, kk = 0) => {
            const c0 = rgb(col), up = clamp(0.5 + 0.5 * kk);
            const gC = rgb(lights[0].col), mC = rgb(lights[1].col);
            const lit = [0, 1, 2].map((i) => c0[i] * (1 - lights[0].a * up - lights[1].a * up * 0.8) + (c0[i] * 0.45 + 140) / 255 * (gC[i] * lights[0].a * up + mC[i] * lights[1].a * up * 0.8));
            return mix(c0, lit, 0.3 / 0.3 * Math.min(1, k));
        };
        return { lights, tint };
    }
    function shadowShear(c, foot, dir, h = 1.7) {
        c = camOf(c);
        const pt = (p) => (c.pt ? c.pt(p) : (() => { const q = c.P({ x: p[0], y: p[1], z: p[2] }); return [q.x, q.y]; })());
        const top = [foot[0], foot[1] + h, foot[2]], ly = Math.max(0.15, dir[1]), tip = [foot[0] - (dir[0] / ly) * h, foot[1], foot[2] - (dir[2] / ly) * h];
        const F = pt(foot), T = pt(top), S = pt(tip), dY = F[1] - T[1];
        if (!(Math.abs(dY) > 1e-3)) return [0, 0];
        return [(S[0] - T[0]) / dY, (F[1] - S[1]) / dY];
    }
    /** The aurora's light over a town view's painting: a faint green on what faces up, a share only. */
    function auroraWash(g, c, t, k) {
        if (!(k > 0.001)) return;
        c = camOf(c);
        const cy = c.view?.cy ?? c.cy, b = 0.9 + 0.1 * Math.sin(TAU * twos(t) / 5.3);
        g.save();
        const gr = g.createLinearGradient(0, cy - 30, 0, H);
        gr.addColorStop(0, css(tgt('#4f9e7c'), 0.0));
        gr.addColorStop(0.04, css(tgt('#4f9e7c'), 0.22 * k * b));
        gr.addColorStop(0.45, css(tgt('#3c7766'), 0.12 * k * b));
        gr.addColorStop(1, css(tgt('#33585a'), 0.05 * k * b));
        g.globalCompositeOperation = 'screen';
        g.fillStyle = gr;
        g.fillRect(0, cy - 30, W, H - cy + 30);
        g.restore();
    }

    // ------------------------------------------------------------------ the sky's layer for Town.back
    function sky(env, view, t, ev = {}, o = {}) {
        const c = camOf(view), v = c.view, round = o.round ?? cloudPath(view, ev), hour = ev.hour ?? 'night';
        const before = o.between;
        return {
            ...o,
            events: o.events ?? ev,
            round: false,
            between: (g) => {
                if (before) before(g);
                if (ev.aurora > 0) aurora(g, env, v, t, ev.aurora, o.aurora ?? {});
                if (round) drawCloud(g, env, v, t, round, clamp(ev.cloud?.glow ?? 0), hour);
            },
        };
    }

    // ------------------------------------------------------------------ the beam
    // The column's colours (scene light, laid additively): a white core, a cool white body, a
    // cyan-blue frosted glow (white light scatters blue first: the bloom round it is cool); at first
    // light the column is whiter and warmer and its glow paler, and it is laid stronger against the
    // pale sky.
    const BEAMC = {
        night: { core: [255, 252, 244], body: [196, 222, 255], glow: [110, 170, 236], pool: [150, 186, 236], disc: [255, 250, 236], grass: [214, 242, 196], mote: [255, 246, 226], gain: 1 },
        dawn: { core: [255, 252, 240], body: [255, 240, 214], glow: [255, 236, 212], pool: [255, 226, 190], disc: [255, 250, 236], grass: [255, 246, 210], mote: [255, 250, 236], gain: 1.25, paint: true },
    };
    // the column's profile across (from one edge to the other): an airbrushed core, a bright rim
    // just inside the matte's edge, the edge itself soft over a few hundredths
    const PROF = {};
    function profile(hour) {
        if (PROF[hour]) return PROF[hour];
        const n = 256, c = document.createElement('canvas'), C = BEAMC[hour];
        c.width = n;
        c.height = 2;
        const x = c.getContext('2d'), im = x.createImageData(n, 2);
        for (let i = 0; i < n; i++) {
            const s = ((i + 0.5) / n) * 2.3 - 1.15, as = Math.abs(s);
            const core = 0.15 + 0.3 * Math.max(0, 1 - s * s) ** 1.6, rim = 0.5 * Math.exp(-(((as - 0.88) / 0.05) ** 2)), edge = smooth(1.05, 0.96, as);
            const a = clamp((core + rim) * edge), wc = clamp(0.55 * Math.max(0, 1 - s * s) ** 3 + 0.7 * rim);
            const L = [0, 1, 2].map((j) => lerp(C.body[j], C.core[j], wc));
            for (let k = 0; k < 2; k++) { const j4 = (k * n + i) * 4; im.data[j4] = L[0]; im.data[j4 + 1] = L[1]; im.data[j4 + 2] = L[2]; im.data[j4 + 3] = Math.round(a * 255); }
        }
        x.putImageData(im, 0, 0);
        return (PROF[hour] = c);
    }
    // the column's state at ev: where it hangs, how far down it has come, how strong it is, its pool
    function beamState(ev = {}, o = {}, view) {
        const to = clamp(ev.cloud?.to ?? 0), raw = clamp(ev.beam ?? 0);
        const down = clamp(ev.beamDown ?? (to > 0 ? 1 : raw)), S = clamp(ev.beamA ?? (to > 0 ? raw : raw > 0 ? 1 : 0));
        const cp = o.from && o.to ? null : cloudWorld(ev, view);
        const from = o.from ?? [cp[0], cp[1] - CLOUD.R * 0.55, cp[2]], foot = o.to ?? [from[0], groundY(from[0], from[2]), from[2]];
        const r = o.r ?? CLOUD.column, hour = o.hour ?? ev.hour ?? 'night';
        // the head drops out of the belly fast and slows as it comes to the ground (it lands, it does
        // not hit); its light reaches the ground ahead of it, faint, and the pool opens as it lands
        const fall = down < 1 ? 1 - (1 - down) ** 1.6 : 1, yF = lerp(from[1], foot[1], fall);
        const spread = 0.3 * smooth(0.35, 0.9, fall) + 0.7 * smooth(0.9, 1, fall);
        // the pool's edge: the broad light round the column; as the cloud glides his way it reaches
        // out until its edge is at his toes (where he stood before he stepped back)
        let Rp = CLOUD.pool * (0.35 + 0.65 * spread);
        if (to > 0 && !o.to && typeof Town !== 'undefined') {
            const B = markOf('riku', view, hour), A = markOf('akane', view, hour), dx = A[0] - B[0], dz = A[2] - B[2], dl = Math.hypot(dx, dz) || 1;
            // (to where his toes will be once he has stepped back from it: segments/verse2.js steps him
            // 0.7 m back on 'nearer', so the edge crosses where he stood and stops at his trainers)
            const toes = [B[0] - (dx / dl) * 0.55, B[2] - (dz / dl) * 0.55], reach = Math.hypot(toes[0] - foot[0], toes[1] - foot[2]);
            Rp = lerp(Rp, reach, smooth(0, 1, to));
        }
        return { from, foot, r, hour, down, fall, yF, S, spread, Rp, to, landed: o.landed ?? ev.landed };
    }
    // the light on the ground at (x, z): the column's footprint (a disc with a crisp edge) and the
    // broad pool round it (a flatter light with an edge broken by the grass)
    function groundLight(B, x, z) {
        const rho = Math.hypot(x - B.foot[0], z - B.foot[2]), br = 0.16 * P.n2(911, x / 0.32, z / 0.32) + 0.08 * P.n2(913, x / 0.11, z / 0.11);
        const land = smooth(0.97, 1, B.fall);
        const disc = land * (smooth(B.r * 1.04 + 0.08, B.r * 0.96 - 0.08, rho + br * 0.4) * 0.8 + 0.45 * Math.exp(-(((rho - B.r * 0.92) / 0.1) ** 2)));
        // the pool: strong near the column and falling off, out to an edge the grass breaks up
        const Rp = B.Rp, e = rho + br * (0.6 + Rp * 0.04);
        // (as the cloud glides his way the light spreads and flattens: a broad light with an edge
        // that crosses the ground)
        const ew = lerp(0.35, 0.16, B.to);
        const pool = B.spread * smooth(Rp + ew, lerp(Rp * 0.5, Rp - 0.9, B.to), e) * (0.32 + 0.5 * B.to + (0.68 - 0.45 * B.to) * Math.exp(-((rho / (Rp * (0.55 + 0.3 * B.to))) ** 2)));
        return [disc * B.S, pool * (0.4 + 0.6 * B.S) * (1 + 0.6 * B.to)];
    }
    const PL = {};
    function pool(g, c, B, t) {
        if (B.spread <= 0.001 || !c.right) return;
        const C = BEAMC[B.hour], q = 2;
        // the screen box of the pool: its circle and its edge's glow on the ground
        let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
        const RR = B.Rp + 1.6;
        for (let i = 0; i < 40; i++) {
            const a = (i / 40) * TAU, x = B.foot[0] + Math.cos(a) * RR, z = B.foot[2] + Math.sin(a) * RR, p = [x, groundY(x, z), z];
            if (c.depth(p) < 0.3) { x0 = Math.min(x0, 0); x1 = Math.max(x1, W); y1 = H; continue; }
            const s = c.pt(p);
            x0 = Math.min(x0, s[0]); x1 = Math.max(x1, s[0]); y0 = Math.min(y0, s[1]); y1 = Math.max(y1, s[1]);
        }
        x0 = Math.max(0, Math.floor(x0) - 4); x1 = Math.min(W, Math.ceil(x1) + 4); y0 = Math.max(Math.ceil(c.cy) + 1, Math.floor(y0) - 4); y1 = Math.min(H, Math.ceil(y1) + 4);
        if (x1 <= x0 || y1 <= y0) return;
        const pw = Math.ceil((x1 - x0) / q), ph = Math.ceil((y1 - y0) / q);
        let cv = PL.c;
        if (!cv) cv = PL.c = document.createElement('canvas');
        if (cv.width < pw || cv.height < ph) { cv.width = Math.max(cv.width, pw); cv.height = Math.max(cv.height, ph); }
        const cg = cv.getContext('2d'), im = cg.createImageData(pw, ph), d = im.data;
        for (let j = 0; j < ph; j++) {
            for (let i = 0; i < pw; i++) {
                const p = hitGround(c, x0 + (i + 0.5) * q, y0 + (j + 0.5) * q);
                if (!p) continue;
                const [a, b] = groundLight(B, p[0], p[2]);
                if (a + b < 0.004) continue;
                const k4 = (j * pw + i) * 4, gain = C.gain;
                d[k4] = clamp((C.disc[0] * a * 0.85 + C.pool[0] * b * 0.62) * gain, 0, 255);
                d[k4 + 1] = clamp((C.disc[1] * a * 0.85 + C.pool[1] * b * 0.62) * gain, 0, 255);
                d[k4 + 2] = clamp((C.disc[2] * a * 0.85 + C.pool[2] * b * 0.62) * gain, 0, 255);
                d[k4 + 3] = 255;
            }
        }
        cg.clearRect(0, 0, cv.width, cv.height);
        cg.putImageData(im, 0, 0);
        g.save();
        g.globalCompositeOperation = 'lighter';
        g.imageSmoothingEnabled = true;
        g.imageSmoothingQuality = 'high';
        g.drawImage(cv, 0, 0, pw, ph, x0, y0, pw * q, ph * q);
        g.restore();
        void t;
    }
    // the grass in the light: blade tips that catch it, a few lifting on twos (the column's draught)
    function grass(g, c, B, t) {
        if (B.spread <= 0.05 || !c.right) return;
        const C = BEAMC[B.hour], d = drawingOf(t), RR = B.Rp + 0.6, sc0 = c.scaleAt(B.foot);
        const cell = clamp(9 / Math.max(1, sc0), 0.22, 1.2), n = Math.ceil(RR / cell);
        const ix0 = Math.floor((B.foot[0] - RR) / cell), iz0 = Math.floor((B.foot[2] - RR) / cell);
        g.save();
        g.globalCompositeOperation = 'lighter';
        g.lineCap = 'round';
        for (let i = 0; i <= 2 * n; i++) {
            for (let j = 0; j <= 2 * n; j++) {
                const gi = ix0 + i, gj = iz0 + j, hx = h01(gi, gj, 1), hz = h01(gi, gj, 2);
                const x = (gi + hx) * cell, z = (gj + hz) * cell;
                const ea = earthAt(x, z);
                if (ea >= 1 || (ea > 0 && h01(gi, gj, 3) < ea)) continue;
                const [a, b] = groundLight(B, x, z), L = a * 0.9 + b;
                if (L < 0.08) continue;
                const p = [x, groundY(x, z), z];
                if (c.depth(p) < 0.6) continue;
                const s = c.scaleAt(p), Q = c.pt(p);
                if (Q[0] < -10 || Q[0] > W + 10 || Q[1] < c.cy || Q[1] > H + 10 || s < 3) continue;
                const vis = hitGround(c, Q[0], Q[1] - 0.5);   // hidden behind nearer ground (the crest's edge)?
                if (vis && c.depth(vis) < c.depth(p) - 0.4) continue;
                if (h01(gi, gj, 9) > 0.25 + 0.6 * L) continue;   // only the tips the light picks out, more of them near the column
                const hb = (0.035 + 0.05 * h01(gi, gj, 4)) * s, sway = (h01(gi, gj, 5 + (d >> 1)) - 0.5) * 0.3 * hb * (0.4 + B.S);
                const lean = (h01(gi, gj, 6) - 0.5) * 0.5 * hb, lw = clamp(s * 0.012, 0.5, 2.2);
                g.strokeStyle = css(C.grass, clamp(L * (0.3 + 0.4 * h01(gi, gj, 7))));
                g.lineWidth = lw;
                g.beginPath();
                g.moveTo(Q[0], Q[1]);
                g.quadraticCurveTo(Q[0] + lean * 0.3, Q[1] - hb * 0.6, Q[0] + lean + sway, Q[1] - hb);
                if (h01(gi, gj, 8) < 0.5) { g.moveTo(Q[0] + lw, Q[1]); g.quadraticCurveTo(Q[0] - lean * 0.2 + lw, Q[1] - hb * 0.5, Q[0] - lean * 0.6 - sway + lw, Q[1] - hb * 0.8); }
                g.stroke();
            }
        }
        g.restore();
    }
    // motes rising in the column: each born at the foot on its own clock, climbing faster as it goes,
    // turning round the axis; before or behind the axis by where it is in its turn
    function beamMotes(g, c, B, t, part) {
        if (B.fall < 0.97 || B.S <= 0.02) return;   // (they rise once it has landed)
        const C = BEAMC[B.hour], tt = twos(t), d = drawingOf(t), Hc = B.from[1] - B.foot[1], N = 46, axisD = c.depth(B.foot);
        g.save();
        g.globalCompositeOperation = 'lighter';
        for (let i = 0; i < N; i++) {
            const life = 3.2 + 2.4 * h01(i, 1), ph = h01(i, 2) * life, age = (tt + ph) % life, gen = Math.floor((tt + ph) / life);
            const u = age / life, y = B.foot[1] + 0.15 + Hc * (0.55 * u + 0.45 * u * u) * (0.75 + 0.3 * h01(i, gen, 3));
            if (y > B.from[1] - 0.3) continue;   // (into the belly: gone)
            const rr = B.r * (0.15 + 0.8 * Math.sqrt(h01(i, gen, 4))), th = TAU * h01(i, gen, 5) + age * (0.6 + 0.8 * h01(i, 6)) * (h01(i, 7) < 0.5 ? 1 : -1);
            const p = [B.foot[0] + Math.cos(th) * rr, y, B.foot[2] + Math.sin(th) * rr], dep = c.depth(p);
            if (dep < 0.5) continue;
            const behind = dep > axisD;
            if ((part === 'back' && !behind) || (part === 'front' && behind)) continue;
            const s = c.scaleAt(p), Q = c.pt(p), sz = Math.max(1.6, s * (0.03 + 0.045 * h01(i, 8)));
            const tw = h01(i, d, 9) < 0.2 ? 0.45 : 1, a = B.S * tw * smooth(0, 0.08, u) * (1 - smooth(0.78, 1, u)) * (behind ? 0.8 : 1);
            if (a <= 0.02) continue;
            // (a speck painted on, whiter than the column round it, in a small glow of its own)
            P.glow(g, Q[0], Q[1], sz * 3, sz * 3, C.mote, 0.3 * a, 'lighter');
            g.globalCompositeOperation = 'source-over';
            P.dab(g, Q[0], Q[1], sz, sz * 1.15, 0, C.core, { alpha: 0.95 * a, seed: i * 7 + gen });
            g.globalCompositeOperation = 'lighter';
            if (sz > 3 && h01(i, gen, 10) < 0.3) CelFilm.sparkle(g, Q[0], Q[1], sz * 4.5, t, { color: '#fff6ea', alpha: 0.6 * a, twinkle: 0.6, seed: i + 31 * gen });
        }
        g.restore();
    }
    function beam(g, env, c, t, ev = {}, o = {}) {
        c = camOf(c);
        const B = beamState(ev, o, c), part = o.part ?? 'all', C = BEAMC[B.hour];
        if (B.S <= 0.002 && B.spread <= 0.002) return;
        const half = part === 'all' ? 1 : 0.5, tt = twos(t), d = drawingOf(t);
        const back = part !== 'front', front = part !== 'back';
        if (back) {
            if (o.pool !== false) pool(g, c, B, t);
            if (o.grass !== false) grass(g, c, B, t);
        }
        if (B.S <= 0.002) return;
        // the column on screen: a level camera sees a vertical cylinder as a band of one width
        const top = c.pt(B.from), bot = c.pt(B.foot), sF = c.scaleAt(B.foot), w = 2 * B.r * sF;
        const yF = c.pt([B.foot[0], B.yF, B.foot[2]])[1], xc = bot[0];
        const yT = Math.min(top[1], yF), len = Math.max(1, yF - yT);
        if (xc + w * 2 < 0 || xc - w * 2 > W || yF < -20) return;
        // where nearer ground hides the column's foot (the crest's edge, seen from behind him): down
        // each of its edges and its axis, the first screen row whose ray meets ground before the column
        const depF = c.depth(B.foot), cut = [xc - w * 0.6, xc, xc + w * 0.6].map((X) => {
            for (let Y = Math.max(c.cy + 1, yT); Y <= yF + 2; Y += 2) { const p = hitGround(c, X, Y); if (p && c.depth(p) < depF - B.r) return Y; }
            return H + 40;
        });
        const hidden = cut.some((y) => y < H + 40);
        const lx = layer('beam', g);
        // the sharp pass: the profile stretched down the column, its top fading out of the belly
        lx.save();
        lx.imageSmoothingEnabled = true;
        lx.globalAlpha = B.S;
        lx.drawImage(profile(B.hour), xc - w * 0.575, yT, w * 1.15, len);
        // streaks round it: lines on the cylinder's surface, turning slowly, on twos
        const ns = 9;
        for (let j = 0; j < ns; j++) {
            const th = TAU * h01(j, 11) + tt * (0.35 + 0.2 * h01(j, 12)), sx = Math.sin(th), cz = Math.cos(th);
            if ((cz < 0 && !back) || (cz >= 0 && !front)) continue;
            const sw = Math.max(0.8, w * (0.012 + 0.02 * h01(j, 13)) * (0.35 + 0.65 * Math.abs(cz))), a = (0.22 + 0.3 * h01(j, d >> 1, 14)) * (cz < 0 ? 0.7 : 1);
            const gr = lx.createLinearGradient(0, yT, 0, yF);
            gr.addColorStop(0, css(C.core, 0));
            gr.addColorStop(0.12, css(C.core, a));
            gr.addColorStop(0.7, css(C.core, a * 0.6));
            gr.addColorStop(1, css(C.core, a * 0.25));
            lx.fillStyle = gr;
            lx.fillRect(xc + sx * w * 0.46 - sw / 2, yT, sw, len);
        }
        // the head while it comes down: a hot round front, and its light running ahead of it, faint
        if (B.down < 1) {
            const cap = w * 0.32;
            P.glow(lx, xc, yF - cap * 0.5, w * 0.72, w * 0.4, C.core, 0.85, 'lighter');
            const gr = lx.createLinearGradient(0, yF - cap, 0, yF + w * 1.6);
            gr.addColorStop(0, css(C.body, 0.32));
            gr.addColorStop(1, css(C.body, 0));
            lx.fillStyle = gr;
            lx.fillRect(xc - w * 0.42, yF - cap, w * 0.84, w * 1.6 + cap);
        }
        lx.restore();
        // the head's front is round, not cut: the column ends in a half ellipse (and the light ahead of it is kept)
        if (B.down < 1) {
            const cap = w * 0.32;
            lx.save();
            lx.globalCompositeOperation = 'destination-in';
            lx.beginPath();
            lx.moveTo(xc - w, yT - 4);
            lx.lineTo(xc + w, yT - 4);
            lx.lineTo(xc + w, yF - cap);
            lx.lineTo(xc + w * 0.6, yF - cap);
            lx.ellipse(xc, yF - cap, w * 0.6, cap * 1.1, 0, 0, Math.PI, false);
            lx.lineTo(xc - w, yF - cap);
            lx.closePath();
            lx.fillStyle = '#000';
            lx.fill();
            lx.restore();
        }
        // the column comes out of the belly: its top fades in over a short way; and it is brighter
        // high up, near the light
        lx.save();
        lx.globalCompositeOperation = 'destination-in';
        const vm = lx.createLinearGradient(0, yT, 0, yF + w);
        const f0 = clamp((w * 0.5) / (yF + w - yT));
        vm.addColorStop(0, 'rgba(0,0,0,0)');
        vm.addColorStop(f0, 'rgba(0,0,0,1)');
        vm.addColorStop(clamp(f0 + 0.35), 'rgba(0,0,0,0.92)');
        vm.addColorStop(1, 'rgba(0,0,0,0.78)');
        lx.fillStyle = vm;
        lx.fillRect(xc - w * 2, yT - 2, w * 4, yF + w - yT + 4);
        lx.restore();
        // the frosted pass: a wide cool glow round the column
        const gx = layer('beamGlow', g), gw = w * 3.6;
        const hg = gx.createLinearGradient(xc - gw / 2, 0, xc + gw / 2, 0);
        hg.addColorStop(0, css(C.glow, 0));
        hg.addColorStop(0.3, css(C.glow, 0.16));
        hg.addColorStop(0.5, css(C.glow, 0.28));
        hg.addColorStop(0.7, css(C.glow, 0.16));
        hg.addColorStop(1, css(C.glow, 0));
        gx.fillStyle = hg;
        gx.globalAlpha = B.S;
        gx.fillRect(xc - gw / 2, yT, gw, len + w * 0.3);
        gx.globalCompositeOperation = 'destination-in';
        const vg = gx.createLinearGradient(0, yT, 0, yF + w * 0.3), fe = clamp(1 - (w * 0.55) / (len + w * 0.3));
        vg.addColorStop(0, 'rgba(0,0,0,0)');
        vg.addColorStop(clamp(f0 * 1.5), 'rgba(0,0,0,1)');
        vg.addColorStop(Math.max(clamp(f0 * 1.5) + 0.01, fe), 'rgba(0,0,0,0.85)');
        vg.addColorStop(1, 'rgba(0,0,0,0)');
        gx.globalAlpha = 1;
        gx.fillStyle = vg;
        gx.fillRect(xc - gw, yT - 2, gw * 2, len + w);
        // (the column and its glow: half behind the figure, half in front of it; cut where the near
        // ground hides it)
        g.save();
        if (hidden) {
            g.beginPath();
            g.moveTo(-20, -20);
            g.lineTo(W + 20, -20);
            g.lineTo(W + 20, cut[2]);
            g.lineTo(xc + w * 0.6, cut[2]);
            g.lineTo(xc, cut[1]);
            g.lineTo(xc - w * 0.6, cut[0]);
            g.lineTo(-20, cut[0]);
            g.closePath();
            g.clip();
        }
        paste(g, gx, 'screen', half * C.gain);
        if (C.paint) {
            // (on the pale first-light sky added light would clip the column to a flat slab: it is
            // painted on as a veil, its rims and core showing, with a little of its light added)
            paste(g, lx, 'source-over', half);
            paste(g, lx, 'lighter', half * 0.3);
        } else paste(g, lx, 'lighter', half * C.gain);
        frost(g, lx, w * 0.35, 'screen', 0.5 * half);
        if (o.motes !== false) beamMotes(g, c, B, t, part);
        g.restore();
        // where it lands: a ring of light running out over the ground
        if (back && B.landed !== undefined && t >= B.landed) {
            const age = twos(t, B.landed) - B.landed;
            if (age < 0.7) ring(g, c, [B.foot[0], B.foot[1] + 0.03, B.foot[2]], B.landed, t, { R: B.r * 2.6, life: 0.65 });
        }
    }
    /** How a figure standing at p is lit by the column and its pool: (col, k, base) → colour. */
    function beamLight(c, ev = {}, p = [0, 0, 0], o = {}) {
        const B = beamState(ev, o, c), C = BEAMC[B.hour];
        const rho = Math.hypot(p[0] - B.foot[0], p[2] - B.foot[2]);
        const reached = smooth(p[1] + 1.7, p[1] + 0.2, B.yF);   // the head has passed down her
        const inCol = smooth(B.r * 1.05, B.r * 0.7, rho) * reached;
        const [, pl] = groundLight(B, p[0], p[2]);
        const e = clamp(B.S * 0.85 * inCol + 0.28 * pl);
        return (col, k = 0, base) => {
            const c0 = rgb(col), b0 = base ? rgb(base) : [c0[0] * 0.45, c0[1] * 0.48, c0[2] * 0.6];
            const kk = clamp(k, -1, 1), cold = [c0[0] * 0.96, c0[1] * 1.0, Math.min(255, c0[2] * 1.06 + 8)];
            const lit = mix(cold, C.core, 0.1 + 0.16 * Math.max(0, kk));
            return mix(b0, lit, clamp(e * (0.62 + 0.3 * kk)));
        };
    }

    // ------------------------------------------------------------------ the round cloud in the worlds
    // Each world's hour: the paints of the cloud as they land (deep, sh, mid, lit, hi, rim) and where
    // its light comes from ([right, down, towards us]), how much it glows from inside by default.
    const WORLDS = {
        avenue: { c: ['#2c2c4a', '#3f3a5e', '#68506c', '#a07272', '#dfa48a', '#5d5f86'], L: [0.1, 0.92, 0.38], glow: 0.3, hour: 'night' },
        // (first light: the sun under the horizon upstream (az 158), behind the town's dawn views and a
        // little to their right, lights the crown and the face towards us; the underside is in the
        // cool shade, a slate mauve just off the sky; the crown's rim, where the light grazes it, the
        // brightest. Every paint inside the print's range: see LITP)
        dawn: { c: ['#77708a', '#958a9c', '#b09e9d', '#cfa98e', '#d8b898', '#d9b89c'], L: [0.3, -0.85, 0.22], glow: 0.18, hour: 'dawn' },
        rice: { c: ['#9c9caa', '#b7b8c4', '#d9dadf', '#f3f2ec', '#ffffff', '#cdd6e2'], L: [-0.38, -0.9, 0.1], glow: 0, hour: 'day' },
        sea: { c: ['#5d5368', '#816c78', '#c08a7a', '#f2a873', '#ffd6a0', '#9a8aa0'], L: [-0.86, 0.22, 0.46], glow: 0.12, hour: 'dawn' },
        mountain: { c: ['#1d2236', '#2b3049', '#454b68', '#6b7290', '#a2a9c0', '#3f4766'], L: [-0.45, -0.7, 0.4], glow: 0.15, hour: 'night' },
        pier: { c: ['#262a48', '#38375a', '#5b4a6a', '#8e6878', '#cf9888', '#555a80'], L: [0.12, 0.9, 0.4], glow: 0.85, hour: 'night' },
    };
    function round(g, env, x, y, t, o = {}) {
        const key = WORLDS[o.world] ? o.world : 'avenue', Wd = WORLDS[key], R = Math.round(34 * (o.size ?? 1)), tt = twos(t);
        const c = Wd.c.map(tgt), pal = { deep: c[0], sh: c[1], mid: c[2], lit: c[3], hi: c[4], rim: c[5] };
        const k = clamp(o.glow ?? Wd.glow), seed = o.seed ?? 'round', bob = R * 0.05 * Math.sin(TAU * tt / 3.1);
        const yy = y + bob, hour = Wd.hour === 'dawn' ? 'dawn' : 'night';
        if (Wd.hour !== 'day') halo(g, x, yy, R, k * (Wd.hour === 'night' ? 1 : 0.6), hour);
        g.save();
        g.translate(x, yy);
        baseSprite(env, R, seed, { key, c: pal, L: Wd.L }).draw(g);
        g.restore();
        if (k > 0.01) lightUp(g, env, x, yy, R, seed, k * (Wd.hour === 'night' ? 1 : 0.55), t, hour, { reach: 1, alpha: clamp(k * 1.15) });
    }

    // ------------------------------------------------------------------ motes of her
    function motes(g, c, t, o = {}) {
        c = c ? camOf(c) : null;
        const t0 = o.t0 ?? 0, rate = o.rate ?? 30, life = o.life ?? 2.6, tt = twos(t, t0), d = drawingOf(t), part = o.part ?? 'all';
        const col = o.col ?? [255, 244, 222], top = o.top ?? 1e9, ax = o.axis;
        const i1 = Math.floor((tt - t0) * rate), i0 = Math.max(0, Math.floor((tt - t0 - life) * rate));
        const axisD = c && ax ? c.depth([ax[0], 0, ax[1]]) : 0;
        g.save();
        g.globalCompositeOperation = 'lighter';
        for (let i = i0; i <= i1; i++) {
            const tb = t0 + i / rate, age = tt - tb;
            if (age < 0 || age > life) continue;
            const src = typeof o.from === 'function' ? o.from(i, tb) : o.from?.[Math.floor(h01(i, 1) * o.from.length)];
            if (!src) continue;
            const u = age / life, rise = (0.35 * age + 0.55 * age * age) * (0.8 + 0.4 * h01(i, 2));
            let X, Y, sz;
            if (!c) {
                // on screen: up the frame, drifting and swaying (src [X, Y], o.unit: units a metre)
                const un = o.unit ?? 200;
                X = src[0] + (h01(i, 3) - 0.5) * 0.3 * un * u + Math.sin(TAU * (age * 0.7 + h01(i, 4))) * 0.04 * un;
                Y = src[1] - rise * un;
                if (o.axis) X = lerp(X, o.axis[0], smooth(0, 1, u) * 0.5);
                sz = (o.size ?? 0.012) * un * (0.6 + 0.8 * h01(i, 5));
            } else {
                let px = src[0], pz = src[2];
                const py = src[1] + rise;
                if (ax) {   // into the column and round it
                    const pull = smooth(0, 1, u * 1.4), ang = TAU * h01(i, 6) + age * 1.4;
                    const rr = (0.25 + 0.5 * h01(i, 7)) * (o.r ?? CLOUD.column) * 0.8;
                    px = lerp(px, ax[0] + Math.cos(ang) * rr, pull);
                    pz = lerp(pz, ax[1] + Math.sin(ang) * rr, pull);
                }
                if (py > top) continue;
                const p = [px, py, pz], dep = c.depth(p);
                if (dep < 0.4) continue;
                if (ax && ((part === 'back' && dep <= axisD) || (part === 'front' && dep > axisD))) continue;
                const Q = c.pt(p);
                X = Q[0];
                Y = Q[1];
                sz = Math.max(1.2, c.scaleAt(p) * (o.size ?? 0.04) * (0.6 + 0.8 * h01(i, 5)));
            }
            const tw = h01(i, d, 8) < 0.22 ? 0.4 : 1, a = tw * smooth(0, 0.1, u) * (1 - smooth(0.7, 1, u)) * (o.a ?? 1);
            if (a <= 0.02) continue;
            P.glow(g, X, Y, sz * 3.4, sz * 3.4, col, 0.32 * a, 'lighter');
            P.dab(g, X, Y, sz, sz * 1.2, 0, col, { alpha: 0.9 * a, seed: i });
            if (sz > 2.6 && h01(i, 11) < 0.28) CelFilm.sparkle(g, X, Y, sz * 5, t, { color: '#fff6ea', alpha: 0.6 * a, twinkle: 0.6, seed: i });
        }
        g.restore();
    }

    // ------------------------------------------------------------------ a ring under a footfall on air
    // A ripple of light (波紋) in the air where the foot pushes: a level ring in the world that runs
    // out fast and slows (R(1 − e^(−age/0.11))), a hot thin line just inside a wide cool glow, a
    // second, fainter ring a drawing behind it, a flash at the foot on the first two drawings and a
    // few sparks flung along it; gone in about half a second. Drawn on twos from its own frame.
    function ring(g, c, p, t0, t, o = {}) {
        const age = twos(t, t0) - t0, life = o.life ?? 0.55;
        if (age < 0 || age > life) return;
        c = c ? camOf(c) : null;
        const Rm = o.R ?? 0.95, col = o.col ?? [255, 248, 232], glowC = o.glow ?? [150, 214, 255];
        const proj = (x, y, z) => {
            if (c) { const q = c.pt([x, y, z]); return q; }
            const s = p[2] ?? 200, tilt = o.tilt ?? 0.32;
            return [p[0] + (x - 0) * s, p[1] + (z - 0) * s * tilt];
        };
        const s0 = c ? c.scaleAt(p) : p[2] ?? 200;
        const fade = (1 - smooth(0.15, 1, age / life)) * (o.a ?? 1);
        g.save();
        g.globalCompositeOperation = 'lighter';
        for (const [lag, k] of [[0, 1], [1 / 12, 0.45]]) {
            const ag = age - lag;
            if (ag < 0) continue;
            const R = Rm * (1 - Math.exp(-ag / 0.11)) * (lag ? 0.82 : 1), pts = [];
            for (let i = 0; i <= 48; i++) {
                const a = (i / 48) * TAU, x = Math.cos(a) * R, z = Math.sin(a) * R;
                pts.push(c ? proj(p[0] + x, p[1], p[2] + z) : proj(x, 0, z));
            }
            const lw = Math.max(1, s0 * 0.03);
            g.lineJoin = 'round';
            g.beginPath();
            pts.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])));
            g.strokeStyle = css(glowC, 0.22 * fade * k);
            g.lineWidth = lw * 7;
            g.stroke();
            g.strokeStyle = css(glowC, 0.35 * fade * k);
            g.lineWidth = lw * 3;
            g.stroke();
            g.strokeStyle = css(col, 0.9 * fade * k);
            g.lineWidth = lw * (lag ? 0.8 : 1.1);
            g.stroke();
        }
        const F = c ? c.pt(p) : [p[0], p[1]];
        if (age < 2 / 12) {
            P.glow(g, F[0], F[1], s0 * 0.7, s0 * 0.25, col, 0.7 * (1 - age * 6), 'lighter');
            CelFilm.sparkle(g, F[0], F[1], s0 * 0.9, t, { color: '#fff6ea', alpha: 0.8, twinkle: 0.4, seed: Math.round(t0 * 97) });
        }
        // sparks flung along it
        const R = Rm * (1 - Math.exp(-age / 0.11)), sd = Math.round(t0 * 1000);
        for (let i = 0; i < 6; i++) {
            const a = TAU * h01(sd, i, 1), rr = R * (1.02 + 0.25 * h01(sd, i, 2) * age / life);
            const q = c ? proj(p[0] + Math.cos(a) * rr, p[1] + 0.05 * age, p[2] + Math.sin(a) * rr) : proj(Math.cos(a) * rr, 0, Math.sin(a) * rr);
            const sz = Math.max(1, s0 * 0.025 * (0.6 + 0.8 * h01(sd, i, 3)));
            P.dab(g, q[0], q[1] - (c ? 0 : age * s0 * 0.1), sz, sz, 0, col, { alpha: 0.85 * fade, seed: i });
        }
        g.restore();
    }

    // ------------------------------------------------------------------ inside the aurora
    // The last curtains at sunrise, from the front, as the two run at us through them; the camera
    // goes back with them (they stay at depth o.depth), so the world slides away from the lens: the
    // far curtains sink slowly towards the horizon and the near ones go away fast.
    //   - Read by value, not hue (after the print finish a pale green and a pale pink on a pale gold
    //     sky are one haze): the sky up there is still the night's, a deep blue-violet laid over the
    //     dawn down to just above the horizon's glow, and the curtains' light is added on it, so a
    //     curtain is a bright thing on a dark ground and there is dark sky between curtains.
    //   - Each curtain as it is (NPS «The Colors of the Aurora»): a tall sheet folded along its length
    //     (where a fold turns it edge-on, more of it lies along the line of sight: a brighter band),
    //     a sharp bright mint lower edge, its rays combed upwards out of it, green going to a rose
    //     magenta and violet at their tops, which fray out.
    //   - Far curtains (four, set out across the sky at 36 to 170 m, their edges above the horizon)
    //     and two low ones the two run through (their edges at their feet): the first is crossing
    //     them as the shot opens, the second comes out of the lens and passes them late in it. In
    //     front of them a curtain is out of focus (laid frosted only, a veil).
    // k 1 → 0.5 over the shot: the night above and the curtains fade together; at 0.5 every curtain
    // still stands off its sky.
    const INS = { f: 900, cy: 520, speed: 4.9 };
    // far curtains in the frame's terms at t0 (so that they sit the same through any lens): cx, hw
    // across (shares of the width), the lower edge's row and the rays' height (shares of the height),
    // the folds' depth and wavelength (shares of its distance), and how bright. Each takes a band of
    // the sky of its own, at its own height, with the night's dark above it and between them.
    const INS_FAR = [
        { z0: 170, cx: -0.3, hw: 0.3, edge: 0.23, ht: 0.15, A: 0.22, Lf: 0.05, seed: 1, gain: 0.8 },
        { z0: 105, cx: 0.27, hw: 0.3, edge: 0.29, ht: 0.19, A: 0.26, Lf: 0.048, seed: 2, gain: 0.9 },
        { z0: 62, cx: -0.04, hw: 0.24, edge: 0.355, ht: 0.22, A: 0.3, Lf: 0.046, seed: 3, gain: 1 },
        { z0: 36, cx: 0.42, hw: 0.2, edge: 0.4, ht: 0.25, A: 0.3, Lf: 0.045, seed: 4, gain: 1 },
    ];
    // the low ones they run through: when (s after t0) each crosses them, where across (m), its half
    // length (m), its rays' length (m)
    const INS_PASS = [
        { tc: 0.55, cx: 0.8, hw: 8, len: 5.5, A: 1.2, Lf: 2.2, seed: 5, gain: 0.85 },
        { tc: 2.3, cx: -1.2, hw: 9, len: 6.5, A: 1.4, Lf: 2.5, seed: 6, gain: 0.85 },
    ];
    // the curtains at t: each with its world geometry (metres from the eye: x across, z deep, e the
    // lower edge's height, top its rays' top) and its depth now
    function insideSheets(t, o = {}) {
        const v = o.speed ?? INS.speed, tt = twos(t), t0 = o.t0 ?? 0, travel = (tt - t0) * v, f = o.f ?? INS.f, cy = o.cy ?? INS.cy, depth = o.depth ?? 6;
        const out = [];
        for (const C of INS_FAR) {
            const z0 = C.z0, m = z0 / f;   // metres a pixel at its distance at t0
            const e = (cy - C.edge * H) * m, top = e + C.ht * H * m;
            out.push({ ...C, far: true, low: false, x0: C.cx * W * m, hw: C.hw * W * m, e, top, A: C.A * z0, L: C.Lf * z0, dep: z0 + travel });
        }
        for (const C of INS_PASS) {
            const dep = depth + v * (tt - (t0 + C.tc));
            if (dep < 0.25) continue;
            const e = -(o.feet ?? 1.1) - 0.05;
            out.push({ ...C, far: false, low: true, x0: C.cx, e, top: e + C.len, L: C.Lf, dep, depth });
        }
        return out.sort((a, b) => b.dep - a.dep);
    }
    // one curtain into lx: a ribbon along s from -hw to hw, folded in depth (A, wavelength L) and
    // turning back on itself across (so a fold seen edge-on piles up light), drawn as thin strips of
    // the curtain's light (ramp) from its rays' tops down to its edge
    function sheet(lx, S, tt, k, f, cy, near) {
        const rp = ramp(false), sd = S.seed * 131;
        const sx = (W * S.dep) / f, n = Math.round(clamp(((2 * S.hw) / sx) * W / 2.5, 90, 700));   // (strips about 2.5 px wide)
        const fold = (s) => S.A * (0.75 * Math.sin(s / S.L + S.seed * 1.7 + tt * 0.35) + 0.25 * Math.sin(s / (S.L * 0.43) - S.seed + tt * 0.6));
        const wig = (s) => S.L * 0.8 * Math.sin(s / S.L + S.seed * 2.3 + tt * 0.25);   // (along: folded nearly edge-on, not quite back on itself, so a fold is a bright band, not a cut)
        // (k 1 → 0.5: they fade with the night, but at 0.5 still stand off it; a low one's body is
        // thinner, laid over the sunlit sea of cloud, its edge as bright)
        const kk = 0.3 + 0.7 * k, a0 = kk * S.gain * (near ? 0.5 : 1) * (S.far ? 1 : smooth(0.25, 1.6, S.dep) * (1 - smooth(S.depth + 1.2, S.depth + 5, S.dep)));
        if (a0 < 0.01) return;
        const body = S.low ? 0.5 : 1, edgeW = clamp((f / S.dep) * (S.far ? 0.05 : 0.02), 1.2, 5), EC = AUR.edge;
        let prev = null;
        for (let i = 0; i <= n; i++) {
            const s = -S.hw + (2 * S.hw * i) / n, x = S.x0 + s + wig(s), z = Math.max(0.3, S.dep + fold(s));
            const X = W / 2 + (f * x) / z, ends = smooth(S.hw, S.hw * 0.55, Math.abs(s));
            const e = S.e + (S.far ? 0.012 : 0.04) * (S.top - S.e) * Math.sin(s / (S.L * 0.37) + S.seed + tt * 0.8);
            const top = e + (S.top - e) * (0.62 + 0.38 * (0.5 + 0.5 * P.n1(sd, s / (S.L * 0.3) + tt * 0.4))) * (0.5 + 0.5 * ends);
            const yB = cy - (f * e) / z, yT = cy - (f * top) / z;
            if (prev && Math.abs(X - prev.X) < W) {
                const xl = Math.min(X, prev.X), wd = Math.abs(X - prev.X) + 0.7;
                if (xl < W + 4 && xl + wd > -4 && yT < H && Math.max(yB, prev.yB) > 0) {
                    // edge-on, brighter: how much more of the sheet lies in this strip than face-on
                    const flat = ((2 * S.hw) / n) * (f / z), tilt = clamp(flat / Math.max(0.3, Math.abs(X - prev.X)), 1, 3.2);
                    const px = (f / z) * S.L * 0.06, fine = 0.22 * smooth(3, 8, px);   // (the finest rays only where they are wider than a few strips)
                    // (combed: bright rays with darker gaps between them)
                    const ray = 0.12 + (0.88 - fine) * (0.5 + 0.5 * P.n1(sd + 1, s / (S.L * 0.05) - tt * 1.1)) ** 2 + fine * (0.5 + 0.5 * P.n1(sd + 2, s / (S.L * 0.018) + tt * 2));
                    const al = clamp(a0 * ray * ends * (0.6 + 0.65 * (tilt - 1) / 2.2));
                    lx.globalAlpha = clamp(al * body);
                    const y1 = Math.max(yB, prev.yB) + 1;
                    lx.drawImage(rp, xl, yT, wd, y1 - yT);
                    // its lower edge: a sharp line of mint-white light, brightest where the fold piles it up
                    if (S.far) {
                        lx.globalAlpha = clamp(a0 * ends * (0.55 + 0.25 * ray + 0.2 * (tilt - 1) / 2.2));
                        lx.strokeStyle = css(EC, 1);
                        lx.lineWidth = edgeW;
                        lx.beginPath();
                        lx.moveTo(prev.X, prev.yB - edgeW * 0.4);
                        lx.lineTo(X, yB - edgeW * 0.4);
                        lx.stroke();
                    }
                }
            }
            prev = { X, yB };
        }
    }
    // the night still up there: a deep blue-violet over the dawn, down to just above the horizon's glow
    function nightAbove(g, cy, k) {
        const a = 0.6 + 0.35 * k, gr = g.createLinearGradient(0, 0, 0, cy - 12);
        gr.addColorStop(0, css(tgt('#272955'), 0.92 * a));
        gr.addColorStop(0.5, css(tgt('#33366a'), 0.86 * a));
        gr.addColorStop(0.8, css(tgt('#46477a'), 0.66 * a));
        gr.addColorStop(0.93, css(tgt('#5f5c84'), 0.3 * a));
        gr.addColorStop(1, css(tgt('#6a6688'), 0));
        g.save();
        g.fillStyle = gr;
        g.fillRect(-20, -20, W + 40, cy);
        g.restore();
    }
    function inside(g, env, t, k, o = {}) {
        if (!(k > 0.001)) return;
        const part = o.part ?? 'all', depth = o.depth ?? 6, tt = twos(t), f = o.f ?? INS.f, cy = o.cy ?? INS.cy;
        const lx = layer('inside', g), nx = layer('insideNear', g);
        let anyNear = 0, anyBack = false;
        for (const S of insideSheets(t, { ...o, depth })) {
            const front = S.dep < depth;
            if ((part === 'back' && front) || (part === 'front' && !front)) continue;
            // (a low one, at the lens or just past them, is out of focus: a veil they run through,
            // gone a few metres behind them; the far ones are sharp)
            if (S.low) { sheet(nx, S, tt, k, f, cy, front); anyNear = Math.max(anyNear, front ? 1 - smooth(0.4, depth, S.dep) : 0.3); }
            else { sheet(lx, S, tt, k, f, cy, false); anyBack = true; }
        }
        if (part !== 'front') nightAbove(g, cy, k);
        // the curtains behind them: their light added, and a frosted copy of it for the glow (the
        // period's second, out-of-focus pass)
        if (anyBack) {
            paste(g, lx, 'lighter', 0.95);
            frost(g, lx, 14, 'screen', 0.55);
            frost(g, lx, 60, 'screen', 0.35);
        }
        // in front of them, at the lens: out of focus, a veil
        if (anyNear > 0) {
            frost(g, nx, 10 + 40 * anyNear, 'screen', 0.8);
            frost(g, nx, 50 + 60 * anyNear, 'screen', 0.35);
        }
    }
    /** The wash of the curtains on the runners (at their depth) at t: { col, mag, a }. */
    function insideLight(t, k, o = {}) {
        const depth = o.depth ?? 6;
        let a = 0;
        for (const S of insideSheets(t, { ...o, depth })) if (S.low) a += Math.exp(-(((S.dep - depth) / 1.4) ** 2));   // (the low ones, that they run through)
        const g2 = drawingOf(t) % 2;
        return { col: g2 ? '#59c896' : '#6cd2a2', mag: '#c4609c', a: clamp((0.12 + a * 0.4) * k) };
    }

    // ------------------------------------------------------------------ the white
    // The beam goes out (bar 164): its light fills the frame from the column outwards, as a
    // double exposure burns to white (laid as light first, then as paint, so the frame really goes
    // white), holds a moment, then thins into the morning sky under it: from the top and the sides
    // first, a haze left low in the middle, a few motes of it going up.
    function white(g, k, o = {}) {
        if (!(k > 0)) return;
        const x = o.x ?? W / 2, WH = [255, 255, 255];
        g.save();
        if (k < 0.55) {
            const u = smooth(0, 0.42, k), cw = lerp(W * 0.08, W * 2.2, u ** 1.4);
            // the picture blooms as it burns: a defocused copy of it laid over it and its light added
            // again, so the column's edge melts into the white instead of standing as a step
            if (u > 0.01) {
                const src = layer('whiteSrc', g);
                src.setTransform(1, 0, 0, 1, 0, 0);
                src.drawImage(g.canvas, 0, 0);
                frost(g, src, 16 + 90 * u, 'source-over', 0.9 * smooth(0, 0.5, u));
                frost(g, src, 50 + 200 * u, 'lighter', 0.3 * u);
            }
            const gr = g.createLinearGradient(x - cw, 0, x + cw, 0);
            gr.addColorStop(0, css(WH, 0));
            gr.addColorStop(0.3, css(WH, 0.6 * u));
            gr.addColorStop(0.5, css(WH, Math.min(1, 1.4 * u)));
            gr.addColorStop(0.7, css(WH, 0.6 * u));
            gr.addColorStop(1, css(WH, 0));
            g.globalCompositeOperation = 'lighter';
            g.fillStyle = gr;
            g.fillRect(0, 0, W, H);
            g.globalCompositeOperation = 'source-over';
            g.fillStyle = css(WH, smooth(0.18, 0.42, k));
            g.fillRect(0, 0, W, H);
        } else {
            const u = smooth(0.55, 1, k);
            // the white thins from the top and the edges: a vertical and a radial ramp
            const cv = layer('white', g);
            const gr = cv.createLinearGradient(0, 0, 0, H);
            gr.addColorStop(0, css(WH, 1 - smooth(0, 0.7, u)));
            gr.addColorStop(0.55, css(WH, 1 - smooth(0.12, 0.9, u)));
            gr.addColorStop(1, css(WH, 1 - smooth(0.25, 1, u)));
            cv.fillStyle = gr;
            cv.fillRect(0, 0, W, H);
            cv.globalCompositeOperation = 'destination-out';
            const rg = cv.createRadialGradient(x, H * 0.62, H * 0.1, x, H * 0.62, H * 1.1);
            rg.addColorStop(0, css(WH, 0.15 * u));
            rg.addColorStop(1, css(WH, 0.85 * u));
            cv.fillStyle = rg;
            cv.fillRect(0, 0, W, H);
            paste(g, cv, 'source-over', 1);
            // a few motes of it going up as it goes
            const tt = k * 4;
            for (let i = 0; i < 18; i++) {
                const ph = h01(i, 1), uu = (tt * 0.25 + ph) % 1, X = x + (h01(i, 2) - 0.5) * W * 0.6 + Math.sin(TAU * (uu + ph)) * 20, Y = H * (0.9 - 0.8 * uu), a = (1 - u) * smooth(0, 0.1, uu) * (1 - smooth(0.7, 1, uu));
                if (a > 0.02) { P.glow(g, X, Y, 14, 14, [255, 250, 236], 0.4 * a, 'lighter'); P.dab(g, X, Y, 4, 4.5, 0, [255, 252, 244], { alpha: 0.85 * a, seed: i }); }
            }
        }
        g.restore();
    }

    return {
        CLOUD, CURTAINS, WORLDS, groundY, litPuff, WIDE,
        sky, roundOver, cloudPath, glow, beam, beamLight, beamState,
        aurora, auroraRefl, auroraPatch, windows, auroraLight, shadowShear, auroraWash,
        round, motes, ring, inside, insideLight, white,
    };
})();
