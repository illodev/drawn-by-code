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
// Hands (skill hands). In the wide cut no hand shows: the right one is at the shelf in front
// of his chest and his body hides it, the left one is in his pocket. That is staging, so that
// no grip is invented at a size nobody traced. The insert's hand is Hands.POINT, traced on the
// user's reference and approved on the hand check sheet (dev/handcheck): a right hand, palm
// down, pointing to screen left, seen from the thumb's side; it comes in from the right with
// its forearm leaving by the lower right corner, as the arm of the wide cut does.
//
// Needs Cel, CelPaint, Song, Seg/Stage, Sky and VideoShop, Mob, Hands, Riku.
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

    // ---- 24–27 s: the wall
    const IN = 0.15, OUT = 2.45;             // the light is behind the window from 24.15 to 26.45 s
    // Where he stands is where the insert says his hand is: the tape he will pick is in front
    // of his left shoulder, and his right hand reads its way to it from his right, so from
    // here his own back hides the hand all the way (at the cut it is behind his neck).
    const RIKU = { x: 0.62, z: 3.9 };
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
        // Riku: he reads along the row to his left; his weight follows his finger from his
        // right leg to his left, his head leans after it
        const u = ease(clamp((td - 0.7) / 1.5));
        Mob.draw(g, cam, 'riku', RIKU.x, RIKU.z, lightAt(pass, RIKU.x, 0.35), {
            psi: -0.06, feet: [[-0.1, 0], [0.11, 0.02]], on: lerp(0.75, -0.7, u), tilt: lerp(-0.05, -0.15, u), turn: -0.2,
            reach: [lerp(-0.07, 0.03, u), -0.03, 0.35], shade: 1,
        });
    }

    // ---- 27–29.5 s: his finger on the spines
    // The fingertip's pad along the row, in the set's metres: it is already on its way at the
    // cut, at the pace of someone reading titles (two spines a drawing, then one, then less),
    // and stops on the tape; a beat; then it goes up to the tape's top, hooks it and tips it
    // out, and the hand comes a little towards us with it.
    // K: the tracing's pixels to the frame's units: a boy's hand (0.185 m from the wrist to
    // the fingertip) a few centimetres nearer than the spines' face.
    const SLIDE = 1.3, HOOK = 1.6, PULL = 1.85, OUT_BY = 2.3, K = 4.5, TURN = 0.436, X_IN = 0.59, Y_ROW = 0.125, OVER = 0.005;
    function spines(g, t, env) {
        const td = twos(t, CUT) - CUT, pick = VideoShop.spines().find((s) => s.pick), k = ease(clamp((td - PULL) / (OUT_BY - PULL))), z = VideoShop.row.z;
        VideoShop.back(g, env, 'spines', t, { pick: { k } });
        // (the slide is one drawing of the hand moved over the background, as a cel is slid
        // under the camera: on ones; what changes the drawing, the hook and the pull, on twos)
        const x1 = (pick.x0 + pick.x1) / 2 + 0.009, us = clamp((t - CUT) / SLIDE), x = lerp(X_IN, x1, 1 - (1 - us) ** 1.9);
        // where the pad is: on the spines' face, half way up them; then over the tape's head,
        // and on it as the tape tips forward about its foot (the set says where its head is)
        const hook = ease(clamp((td - HOOK) / (PULL - HOOK))), on = VideoShop.at('spines', x, lerp(pick.y0 + Y_ROW, pick.y1 + OVER, hook), z), head = VideoShop.pickAt(k).top;
        const tip = k > 0 ? { x: head[0] + (x1 - (pick.x0 + pick.x1) / 2) * on.s, y: head[1] - OVER * on.s } : on;
        const H = Hands.POINT, turn = TURN - 0.07 * hook - 0.05 * k, kk = K * (1 + 0.035 * k), c = Math.cos(turn), s = Math.sin(turn);
        const dx = (H.pad[0] - H.at[0]) * kk, dy = (H.pad[1] - H.at[1]) * kk, to = [tip.x - (dx * c - dy * s), tip.y - (dx * s + dy * c)];
        const L = lightAt(null, x), css = (hex, q = 0.3) => P.css(L(P.C(hex), q));
        Hands.draw(g, H, { to, k: kk, turn }, {
            fill: css(Riku.C.skin), nail: css('#f9e7e2', 0.5), shade: css(Riku.C.skinShade, 0), seed: 'pt',
            shadow: { dx: -7 - 4 * k, dy: 15 + 8 * k, color: '#2f2540', alpha: 0.26 },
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
    };
})();
