// i-ran · intro A · «The door bell», «Headphones on», «PLAY» (34.5–41.92 s), drawn for real, on
// the swell and the drum fill (Song.INTRO).
//
//   34.5–36.5 s   The door bell. Inside the video shop, low behind Riku (sets/videoshop.js, its
//                 `door` view): he walks to the glass front with the shop's paper bag pinned under
//                 his left arm, pushes the door's bar handle with his right hand, and the door
//                 swings out onto the lit avenue; the bell on its spring rides with the door and
//                 rings. He steps out and turns to his right, past the window; the closer brings
//                 the door back and the bell rings again.
//   36.5–40.3 s   Headphones on. On the avenue's paving, a close-up from his right front (the
//                 avenue's `pave` view behind him, long lens): he takes the cups at his neck and
//                 lifts the headphones over his ears, the right hand free, the left with the bag
//                 still pinned under its arm; his eyes close with a soft smile on the swell; his
//                 right hand goes down towards the walkman.
//   40.3–41.92 s  PLAY. Close on the walkman at his right hip (cast/walkman.js, the avenue's `hip`
//                 view behind): his right hand comes down over it, waits, lifts a little and the
//                 index presses PLAY on the fill (41.45 s); the reels turn.
//
// One place for the three: Riku comes out of the video shop (R1 on the avenue, its door at
// avenue z 7.95…9.05) and stops on the paving a little further on, at avenue [2.0, 0, 10.0],
// facing down the avenue (+z). The three cameras are all on his right, so he goes to screen
// right in each. VideoShop's metres and the avenue's map as: avenue x = 6.2 + z_vs, avenue
// z = 10.0 − x_vs.
//
// Needs Cel, CelPaint, Song, Seg/Stage, Sky, Avenue, VideoShop, Mob, Hand3, Riku, RikuBack, Walkman.
(() => {
    const I = Song.INTRO, T7 = 34.5, T8 = I.swell, T9 = 40.3, T10 = Song.bar(25), FILL = I.fill;
    const P = CelPaint, { clamp, ease } = Stage, lerp = (a, b, u) => a + (b - a) * u;
    const twos = (t, at = 0) => at + Math.floor((t - at) * 12 + 1e-6) / 12;
    // a track of keys [s, value]: eased from one to the next (numbers or arrays)
    const track = (keys) => (s) => {
        if (s <= keys[0][0]) return keys[0][1];
        for (let i = 1; i < keys.length; i++) if (s <= keys[i][0]) {
            const [a, A] = keys[i - 1], [b, B] = keys[i], u = ease((s - a) / (b - a));
            return Array.isArray(A) ? A.map((x, j) => lerp(x, B[j], u)) : lerp(A, B, u);
        }
        return keys[keys.length - 1][1];
    };

    // ---- #07 · the door: shut until his hand is on it, open to 72° as he pushes, held while he
    // goes through, then the closer brings it back, with a small bounce off the stop
    const doorAt = (s) => {
        if (s < 0.45) return 0;
        if (s < 1.35) return 72 * ease(clamp((s - 0.45) / 0.45));
        const u = clamp((s - 1.35) / 0.5), back = 72 * (1 - u * u);   // the closer speeds it up to the stop
        return s < 1.85 ? back : 4 * Math.exp(-(s - 1.85) * 9) * Math.abs(Math.sin((s - 1.85) * 22));
    };

    // the door, the bell and the sign on the shot's twos (VideoShop.door.state integrates the
    // bell and the sign from the shot's start)
    const DOOR = { doorAt: (tt) => doorAt(tt - T7), t0: T7 };

    // Riku's path in VideoShop's metres (s, [x, z]): to the door, through it as it opens, and to
    // his right along the front (−x, screen right), where the pier between door and window takes
    // him; the heading follows the path, the feet the distance walked (cast/rikuback.js's walk)
    const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul3 = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
    const PATH = [[0, [1.45, -1.55]], [0.5, [1.35, -2.3]], [1.05, [1.24, -3.0]], [1.9, [0.2, -3.4]]], STRIDE = 1.38;
    const pathAt = (s) => {
        const n = PATH.length;
        let i = PATH.findIndex((k, j) => j < n - 1 && s < PATH[j + 1][0]);
        if (i < 0) i = n - 2;
        const [t0, p0] = PATH[i], [t1, p1] = PATH[i + 1], tan = (j) => { const a = PATH[Math.max(0, j - 1)], b = PATH[Math.min(n - 1, j + 1)]; return [(b[1][0] - a[1][0]) / (b[0] - a[0]), (b[1][1] - a[1][1]) / (b[0] - a[0])]; };
        const m0 = tan(i), m1 = tan(i + 1), h = t1 - t0, u = (s - t0) / h, u2 = u * u, u3 = u2 * u;
        const h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
        return [0, 1].map((k) => h00 * p0[k] + h10 * h * m0[k] + h01 * p1[k] + h11 * h * m1[k]);
    };
    const walkAt = (s) => {
        let d = 0, prev = pathAt(0);
        const N = Math.max(1, Math.ceil(s * 240));
        for (let i = 1; i <= N; i++) { const q = pathAt((s * i) / N); d += Math.hypot(q[0] - prev[0], q[1] - prev[1]); prev = q; }
        const a = pathAt(Math.max(0, s - 0.03)), b = pathAt(s + 0.03), at = pathAt(s);
        let psi = Math.atan2(b[0] - a[0], b[1] - a[1]);
        if (psi < 0) psi += 2 * Math.PI;
        return { x: at[0], z: at[1], psi, ph: 0.18 + d / STRIDE };
    };
    // the light on him: the shop's tubes inside, the avenue's lamps once he is through the door
    const lightAt = (x, z) => {
        const FRONT = VideoShop.door.PLAN.FRONT.z, u = clamp((FRONT + 0.12 - z) / 0.24);
        return (col, k) => P.mix(VideoShop.under(col, k, { x: 1.3 }), Avenue.under(col, 1, 6.2 + z, 10.0 - x, 1.2, k), u);
    };
    // His right arm: it swings with the walk, comes up to the handle, the palm flat on the bar
    // (the fingers up, the heel of the hand under the grip) from 0.45 s and shoves the door out;
    // the hand leaves the bar at 0.6 s, while the bar is still in reach (the door swings on by
    // itself, a third of a metre further out each tenth of a second), and swings again. Right hand from behind, the palm pushing away from us: we see its
    // back, the fingers up, the thumb on its left (his inside) edge.
    const RB = () => Mob.BUILD.riku, LIGHT7 = [0.6, 0.62, 0.5];
    function rightArm(s, W, deg) {
        const ARM = { upper: RB().upper, fore: RB().fore, size: 0.97 };
        const o = { psi: W.psi, walk: { ph: W.ph, stride: STRIDE } }, right = [Math.cos(W.psi), 0, -Math.sin(W.psi)];
        const sh = RikuBack.shoulders(W.x, W.z, o)[1], sw = RikuBack.swing(W.x, W.z, o)[1];
        const swing = Hand3.place({ shoulder: sh, wrist: sw.w, u: add3(sub3(sw.w, sw.e), [0, -0.05, 0]), w: right, pose: Hand3.POSES.open, side: 'right', ...ARM, swivel: RikuBack.pole(o, 0) });
        const k = s < 0.2 ? 0 : s < 0.45 ? ease((s - 0.2) / 0.25) : s < 0.6 ? 1 : 1 - ease((s - 0.6) / 0.3);
        if (k <= 0) return swing;
        const H = VideoShop.door.handle(s < 0.45 ? 0 : deg), nIn = H.push.map((v) => -v);
        const push = Hand3.place({ shoulder: sh, wrist: add3(add3(H.grip, [0, -0.055, 0]), mul3(nIn, 0.012)), u: add3([0, 1, 0], mul3(H.push, 0.12)), w: nIn, pose: Hand3.POSES.flat, side: 'right', ...ARM, swivel: RikuBack.pole(o, 1) });
        if (k >= 1) return push;
        const p0 = RikuBack.pole(o, 0), p1 = RikuBack.pole(o, 1);
        return Hand3.place({ shoulder: sh, wrist: add3(mul3(swing.wrist, 1 - k), mul3(push.wrist, k)), u: add3(mul3(swing.frame.u, 1 - k), mul3(push.frame.u, k)), w: add3(mul3(swing.frame.w, 1 - k), mul3(push.frame.w, k)), pose: Hand3.blend(Hand3.POSES.open, Hand3.POSES.flat, k), side: 'right', ...ARM, swivel: add3(mul3(p0, 1 - k), mul3(p1, k)) });
    }
    function riku7(g, s, deg) {
        const C = VideoShop.door.cam(), cam = (x, y, z) => { const q = C.P({ x, y, z }); return [q.x, q.y, q.s]; };
        cam.eye = C.eye;
        const W = walkAt(s), L = lightAt(W.x, W.z), A = rightArm(s, W, deg), V = Hand3.view(C);
        const skin = { fill: P.css(L(P.C(Riku.C.skin), 0.3)), shade: P.css(L(P.C(Riku.C.skin), -0.9)), nail: P.css(L(P.C('#f9e7e2'), 0.5)) };
        const draw = (gg) => Hand3.draw(gg, V.arm(A), V.cam, { ...skin, seed: 'rw', light: V.dir(LIGHT7) });
        // (the figure is cast/rikufig.js's once the scene loads it, the old one's until then)
        (typeof RikuFig !== 'undefined' ? RikuFig : RikuBack).draw(g, cam, W.x, W.z, L, { psi: W.psi, walk: { ph: W.ph, stride: STRIDE }, bag: true, camera: C, light: LIGHT7, arm: { e: A.elbow, w: A.wrist, draw, hand: A } });
    }
    function door(g, t, env) {
        const s = twos(t, T7) - T7, st = VideoShop.door.state(t, DOOR), W = walkAt(s);
        // inside the room he is drawn over the set; once through the front, behind the front's
        // frames and the pier (the set's sprite covers him there). Outside, the open leaf is
        // in front of him or behind him by which side of its plane he is on: he walks out past
        // it on the room's side (it swings out ahead of him), so it is behind him until the
        // closer brings it back past him, when he is already behind the pier. (Drawing him
        // behind the whole leaf as soon as he was out had him walk through its glass and bar.)
        const out = W.z < VideoShop.door.PLAN.FRONT.z - 0.08;
        const H0 = VideoShop.door.at(st.door, 0, 0, 0), H1 = VideoShop.door.at(st.door, 1, 0, 0);
        const roomSide = (W.x - H0[0]) * (H1[2] - H0[2]) - (W.z - H0[2]) * (H1[0] - H0[0]) > 0;
        const him = () => riku7(g, s, st.door);
        VideoShop.back(g, env, 'door', t, { ...DOOR, beyond: out && !roomSide ? him : undefined, between: out && roomSide ? him : undefined, ticks: false });
        if (!out) riku7(g, s, st.door);
        VideoShop.door.ticks(g, st.t, st.door, st.bell);
    }
    // (cast/rikufig.js draws the whole shot: the avenue panned onto him, him, the hands)
    function phones(g, t, env) {
        if (typeof RikuFig !== 'undefined') RikuFig.phones(g, t, env, { from: T8 });
        else Stage.leader.draw(g, t, env);
    }
    // ---- #09 · PLAY. His right hand comes down along his side onto the walkman's top and the
    // index presses PLAY on the fill. Worked out from his body and this camera (on his right):
    // right hand, the palm towards his hip, the fingers down, so its thumb is to his front
    // (screen right) and tucked along the index on the palm's side: from here we see the back of
    // the hand, its knuckles and the three curled fingers' backs, the index going down onto the
    // key, and no thumb. The elbow goes out from his side to let the wrist bend down over the
    // walkman. (A thumb cannot reach PLAY: the key is behind his hip, and a hand hanging with
    // the palm in has its thumb forward.)
    const KEY = { index: [10, 22, 14, 2], middle: [46, 70, 36, 0], ring: [52, 76, 38, -3], little: [58, 78, 38, -7], thumb: { out: 22, down: 22, nail: [0, 0.82, 0.57], bend: [12, 16] } };
    const HAND_U = [0, -1, 0.18], HAND_W = [1, 0.05, 0];
    // the index's pad over the key, metres above its top: coming down into the frame, waiting
    // above it, a small lift before the press, on it with the key down, then a little off it.
    // The drawings are on twos counted from the fill (P = the fill's drawing), so the drawing
    // where the pad meets the key is the one where the key goes down.
    const PR = FILL - T9, D = 1 / 12;
    const aboveAt = track([[0, 0.24], [0.62, 0.025], [PR - 3 * D, 0.02], [PR - 2 * D, 0.032], [PR - D, 0.011], [PR, 0], [1.42, 0], [1.6, 0.012]]);
    const unit3 = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    function pressArm(s, press, fr) {
        const k = Walkman.key('play', press, fr), B = Mob.BUILD.riku, sh = Mob.shoulders('riku', Walkman.RIKU.x, Walkman.RIKU.z, Walkman.POSE)[1];
        // the index's lowest point on the key's top: the centre of its round end goes its radius
        // above the key (a little less, the flesh gives), over the front part of the key (60% of
        // the way from its middle to its front edge). Two faults made it miss («the finger
        // doesn't press the button»): the pad's point put there sank the finger's end 4 mm into
        // the walkman, over its face; and on the key's middle, from this camera below the
        // walkman's top, the finger sat over the key's receding side, past the ▶ on its front.
        const u = unit3(HAND_U), v = cross3(u, HAND_W), w = cross3(v, u), tip = Hand3.local(KEY, 0.97).tips.index, end = tip.at, up = aboveAt(s);
        const on = [0, 1, 2].map((j) => k.top[j] + (k.front[j] - k.top[j]) * 0.6 - k.u[j] * 0.0025);   // (and 2.5 mm to the ▶'s side of its middle)
        const to = [on[0], on[1] + up + tip.r * 0.9, on[2]], wrist = [0, 1, 2].map((j) => to[j] - (u[j] * end[0] + v[j] * end[1] + w[j] * end[2]));
        return Hand3.place({ shoulder: sh, wrist, u: HAND_U, w: HAND_W, pose: KEY, side: 'right', upper: B.upper, fore: B.fore, size: 0.97, swivel: [1, 0.1, -0.35] });
    }
    function play(g, t, env) {
        const s = twos(t, FILL) - T9, st = Walkman.state(t, FILL);
        // on the press the camera takes a small jolt in towards the key, and settles
        const jolt = t >= FILL ? 0.025 * Math.exp(-(t - FILL) * 9) : 0, K0 = Walkman.key('play', 0), kp = Walkman.cam().fn(...K0.top);
        Stage.camera(g, 1 + jolt, kp[0], kp[1], 0, 0, () => {
            const fr = Walkman.hip(g, env, t, st).frame, V = Hand3.view(Walkman.cam()), L = (c, k) => CelPaint.css(Walkman.LIGHT(CelPaint.C(c), k));
            // the finger is on the key, half the walkman's depth behind its face: the casing
            // hides whatever of it is lower than its top (the keys stand above the casing and
            // their fronts stay over the fingertip)
            const sil = Walkman.silhouette(fr);
            g.save();
            g.beginPath();
            g.rect(-4000, -4000, 9000, 9000);
            sil.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
            g.closePath();
            g.clip('evenodd');
            Hand3.draw(g, V.arm({ ...pressArm(s, st.play, fr), bare: 0.12 }), V.cam, { fill: L(Riku.C.skin, 0.3), shade: L(Riku.C.skinShade, 0.3), nail: L('#f9e7e2', 0.5), seed: 'ph', light: V.dir(Walkman.LV) });
            g.restore();
        });
    }

    const SHOTS = [[T7, T8, 'The door bell', door], [T8, T9, 'Headphones on', phones], [T9, T10, 'PLAY', play]];
    Seg.street = {
        from: T7, to: T10,
        shots: SHOTS.map(([a, b, name]) => [a, b, name]),
        draw(g, t, env) {
            const s = SHOTS.find(([a, b]) => t >= a - 1e-6 && t < b - 1e-6) ?? SHOTS[SHOTS.length - 1];
            s[3](g, t, env);
        },
        post: () => ({}),
        doorAt,
        pressArm,   // (for dev/play-press: the arm at the press)
    };
})();
