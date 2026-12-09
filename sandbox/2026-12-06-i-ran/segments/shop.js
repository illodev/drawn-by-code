// i-ran · intro A · «The video shop» (24–29.5 s), drawn for real: two cuts on what the track
// does there (Song.INTRO): the second shimmer of cymbal (24 s) and the guitar's calls (27 s).
//
//   24–27 s    The video shop. The back wall of a rental shop (sets/videoshop.js, its `wall`
//              view): shelves of tapes, a window on the dusk with the shop's cat on its sill.
//              Riku has his back to us, a finger on a row of spines, his other hand in his
//              pocket; his weight goes from one leg to the other as he reads along the row.
//              Behind the window the green light crosses the sky. He does not see it. The cat
//              does: an ear turns, then its head follows the light across.
//   27–29.5 s  His finger. The row, close (the `spines` view): his finger comes along the
//              spines from the right, stops on one tape, hooks its top and tips it out.
//
// His right arm is ONE arm for both cuts (cast/hand3.js): it hangs from the shoulder the
// figure has in the wide cut, its elbow drops, its forearm rises to the row and its index is
// on the spines, in the room's own metres. Each cut then draws what its camera sees of it:
// in the wide one the hand is at the shelf beside his right shoulder, small, seen from its
// back, the elbow dropped and out; in the insert, whose camera is at his shoulder and looks
// the way he does, the forearm comes up from the bottom of the frame, we see the back of the
// hand (the knuckles of the three folded fingers, the thumb to its left), and the index goes
// into the picture to the spine. Nothing of the hand's view is chosen: it follows from where
// he stands and where the camera is. His left hand is in his pocket.
//
// Needs Cel, CelPaint, Song, Seg/Stage, Sky and VideoShop, Mob, Hand3, Riku, RikuFig.
(() => {
    const I = Song.INTRO, T0 = I.shimmer2, CUT = I.calls2, T1 = I.tone2;
    const P = CelPaint, { clamp, ease } = Stage, lerp = (a, b, u) => a + (b - a) * u;
    // Drawings change on twos; each cut's clock starts on its own first frame.
    const twos = (t, at = 0) => at + Math.floor((t - at) * 12 + 1e-6) / 12;
    // a set's view as the camera the figures are drawn by; raised: the same camera for something that stands y0 above the floor
    const camOf = (view) => { const c = (x, y, z) => { const p = VideoShop.at(view, x, y, z); return [p.x, p.y, p.s]; }; c.eye = VideoShop.VIEWS[view].eye; return c; };
    const raised = (cam, y0) => { const c = (x, y, z) => cam(x, y + y0, z); c.eye = [cam.eye[0], cam.eye[1] - y0, cam.eye[2]]; return c; };
    // The room's light on a cel. The green light goes by OUTSIDE, behind whoever looks out: of
    // its glow they take only a share (`gain`), or a white cat turns into a green one.
    const lightAt = (pass, x, gain = 1) => (col, k) => { const c = VideoShop.under(col, k, { x }); return pass == null ? c : P.mix(c, VideoShop.under(col, k, { pass, x }), gain); };

    // ---- where he stands, and his right arm
    // He stands in front of the tape he will pick: it is a little to the left of his right
    // shoulder, so his forearm goes to it almost straight ahead of him.
    const RIKU = { x: 0.27, z: 3.9 }, BUILD = Mob.BUILD.riku;
    // his weight goes from his right leg to his left as he reads along the row to his left; his head leans after it
    const standing = (t) => { const u = ease(clamp((twos(t, T0) - T0 - 0.7) / 1.5)); return { psi: -0.06, feet: [[-0.1, 0], [0.11, 0.02]], on: lerp(0.75, -0.7, u), tilt: lerp(-0.05, -0.15, u), turn: -0.2, shade: 1 }; };
    // The fingertip on the row over the shot (the film's seconds → the room's metres). In the
    // wide cut it reads its way slowly along the spines in front of his shoulder. In the
    // insert it is already on its way at the cut, at the pace of someone skimming titles (two
    // spines a drawing, then one, then less), and stops on the tape; a beat; then it goes up
    // over the tape's head, hooks it and tips it out, and the hand comes towards him with it.
    const X_WIDE = 0.62, X_IN = 0.585, Y_ROW = 0.07, SLIDE = 1.3, HOOK = 1.6, PULL = 1.85, OUT_BY = 2.3, ON_HEAD = 0.013;
    function finger(t) {
        const R = VideoShop.row, T = VideoShop.pick3(0), x1 = (T.x0 + T.x1) / 2 + 0.006, td = t - CUT;
        if (td < 0) return { to: [lerp(X_WIDE, X_IN, clamp((t - T0) / (CUT - T0)) ** 2), R.y0 + Y_ROW, R.z], pose: Hand3.POSES.read, k: 0 };
        const us = clamp(td / SLIDE), x = lerp(X_IN, x1, 1 - (1 - us) ** 1.9), on = [x, R.y0 + Y_ROW, R.z];
        const hook = ease(clamp((td - HOOK) / (PULL - HOOK))), k = ease(clamp((td - PULL) / (OUT_BY - PULL)));
        if (hook <= 0) return { to: on, pose: Hand3.POSES.read, k: 0 };
        // off the spine, up and over the head's front edge, and down onto the head
        const head = VideoShop.pick3(k).head(ON_HEAD, x1), lift = Math.sin(Math.PI * hook);
        return { to: [lerp(on[0], head[0], hook), lerp(on[1], head[1], hook) + 0.01 * lift, lerp(on[2], head[2], hook) - 0.014 * lift], pose: Hand3.blend(Hand3.POSES.read, Hand3.POSES.hook, hook), k };
    }
    // The arm: from his shoulder to that place. The palm is down and a little turned to the
    // thumb's side, the wrist a little bent to the palm so the finger lies flatter on the
    // spine (a finger that climbs the wall reads from behind as a finger held up); the elbow
    // drops and stays a little out from his side.
    const ARM = { upper: BUILD.upper, fore: BUILD.fore, size: 0.97, roll: 14, ext: -8, swivel: [0.5, -1, -0.1] };
    const armAt = (t) => { const F = finger(t); return { ...Hand3.reach({ shoulder: Mob.shoulders('riku', RIKU.x, RIKU.z, standing(t))[1], to: F.to, pose: F.pose, ...ARM }), k: F.k, to: F.to }; };
    // the shop's tubes are overhead and a little to the left of him: the one shade tone is on what turns right and down
    const LIGHT = [-0.8, 0.45, -0.4];
    // his paints: in the wide cut the figure's own (its skin and the room's shade of it); in the insert his close-up's two skin tones
    const skin = (L, close) => ({ fill: P.css(L(P.C(Riku.C.skin), 0.3)), shade: P.css(close ? L(P.C(Riku.C.skinShade), 0.3) : L(P.C(Riku.C.skin), -0.9)), nail: P.css(L(P.C('#f9e7e2'), 0.5)) });

    // ---- 24–27 s: the wall
    const IN = 0.15, OUT = 2.45;             // the light is behind the window from 24.15 to 26.45 s
    // the cat: on the sill, clear of the sashes' meeting stile; a grown cat is 0.46 m to its ears' tips, sitting
    const CAT_X = -1.03, CAT_SIZE = 0.88;
    function wall(g, t, env) {
        const td = twos(t, T0) - T0, seen = td >= IN - 1e-6 && td < OUT - 1e-6, pass = seen ? clamp((td - IN) / (OUT - IN)) : null;
        VideoShop.back(g, env, 'wall', t, { pass });
        const cam = camOf('wall');
        // the cat on the sill, its back to us. An ear turns to the light as it comes in; a
        // drawing later its head goes to it, and follows it across; when the light has gone
        // it keeps looking where it went. Its tail's tip goes all the while.
        const S = { ...VideoShop.sill, x: CAT_X }, head = VideoShop.at('wall', S.x, S.y + 0.36 * CAT_SIZE, S.z), lp = seen ? VideoShop.passAt('wall', pass) : null;
        const to = lp ? clamp((lp[0] - head.x) / (0.45 * head.s), -1, 1) : td < IN ? 0 : 1;
        const look = td < IN + 1 / 12 ? 0 : td < IN + 2 / 12 ? to * 0.5 : to, up = td < IN + 2 / 12 ? 0 : td < OUT + 0.25 ? 0.55 : 0.3;
        const ear = td >= IN - 1e-6 && td < IN + 3 / 12 ? -1 : 0, flick = Math.max(0, Math.sin(td * 2.9 + 0.6)) ** 3;
        Mob.cat(g, raised(cam, S.y), S.x, S.z, lightAt(pass, S.x, 0.25), { coat: 'calico', size: CAT_SIZE, psi: 0, look, up, ear, tail: flick, side: 1, shade: 1 });
        // Riku. His forearm and hand are beyond his body from here: they go down first; the
        // figure hangs its upper arm on the same elbow and covers what is behind its back.
        const tt = twos(t, T0), arm = armAt(tt), L = lightAt(pass, RIKU.x, 0.35);
        // the whole of him, his right arm and hand included (one skin with his body), the walkman on
        // his belt and his head are his figure's own drawing of this view (cast/rikufig.js)
        // When his traced cel is there (cast/rikucel.js: the target still of this very shot), it
        // is the drawing: held as the still has it, his weight going over as a field on it, his
        // head leaning a little after, and of the green light only what it adds to the room's.
        if (typeof RikuCel !== 'undefined' && RikuCel.backReady()) {
            const st = standing(t), lean = lerp(0.02, -0.07, ease(clamp((td - 1.1) / 1.3)));
            const glow = pass == null ? null : (hex) => { const c = P.C(hex), a = VideoShop.under(c, 0, { x: RIKU.x }), b = VideoShop.under(c, 0, { pass, x: RIKU.x }); return P.css([0, 1, 2].map((i) => c[i] + 0.35 * (b[i] - a[i]))); };
            return RikuCel.back(g, { weight: st.on, lean, tint: glow });
        }
        RikuFig.draw(g, cam, RIKU.x, RIKU.z, L, { ...standing(t), camera: VideoShop.VIEWS.wall, arm: { e: arm.elbow, w: arm.wrist, hand: arm } });
    }

    // ---- 27–29.5 s: his finger on the spines
    function spines(g, t, env) {
        const V = VideoShop.VIEWS.spines, tt = twos(t, CUT), arm = armAt(tt), T = VideoShop.pick3(arm.k);
        VideoShop.back(g, env, 'spines', t, { pick: { k: arm.k } });
        // (the slide along the row is the drawing moved with the fingertip, as a cel is slid
        // under the camera: on ones; what changes the drawing is on twos)
        const now = Hand3.see(V, finger(t).to), then = Hand3.see(V, arm.to), sliding = t - CUT < HOOK;
        Hand3.draw(g, arm, V, {
            ...skin(lightAt(null, arm.to[0]), true), seed: 'ri', light: LIGHT, behind: [T.row, T.box],
            move: sliding ? [now[0] - then[0], now[1] - then[1]] : [0, 0],
            shadow: { on: VideoShop.row.z, light: [0.22, -0.66, 0.72], color: '#3d2e28', alpha: 0.26 },
        });
    }

    const SHOTS = [[T0, CUT, 'The video shop', wall], [CUT, T1, 'His finger on the spines', spines]];
    Seg.shop = {
        from: T0, to: T1,
        shots: SHOTS.map(([a, b, name]) => [a, b, name]),
        draw(g, t, env) {
            const s = SHOTS.find(([a, b]) => t >= a - 1e-6 && t < b - 1e-6) ?? SHOTS[SHOTS.length - 1];
            s[3](g, t, env);
        },
        post: () => ({}),
        armAt,
    };
})();
