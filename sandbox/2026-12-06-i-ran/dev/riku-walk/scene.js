// i-ran · dev · Riku walking away, seen from behind and large (cast/rikuback.js with o.walk), as
// shot #07 «The door bell» (34.5–36.5 s) shows him: inside the video shop, the camera low behind
// him (VideoShop's `door` view, built here from its numbers), he walks to the glass front with
// the shop's bag pinned under his left arm, pushes the door's bar handle with his right palm,
// steps out onto the avenue and turns to his right, past the window. The set is a stand-in
// (a plain room, the avenue beyond as flat paint, a pane drawn over him once he is outside):
// the figure is what this sheet judges. His right arm is a provisional one (Hand3): the shot keys
// its own.
//   t = 0 … 2      the shot's 2 s (s = t)
//   t = 2.0        a sheet of the walk: twelve drawings of one cycle at the start's size, cropped
//                  to his back (head to belt)
//   t = 2.5        the same twelve turned 55° (as outside), cropped head to thighs
//   t = 3.0, 3.5   two of them blown up to the PLAY shot's scale: the back, then the belt and seat
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/riku-walk/scene.js --at 0.1,0.35,0.6,0.85,1.1,1.4,1.8 --size 1440
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/riku-walk/scene.js --from 0 --to 2 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    Motion.scene({
        fps: 24, duration: 4, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js', DIR + 'song.js', DIR + 'cast/hand3.js', DIR + 'cast/riku.js', DIR + 'cast/mob.js', DIR + 'cast/rikuback.js', DIR + 'sets/sky.js', DIR + 'sets/avenue.js', DIR + 'sets/videoshop.js'],
        draw(g, t, env) {
            Cel.begin(g, env);
            const P = CelPaint, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u;
            const ease = (u) => { const c = clamp(u); return c * c * (3 - 2 * c); };
            const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
            // ---- the camera: VideoShop's `door` view, from its numbers (the shop's metres: x to the
            // right facing the back wall, y up, z towards the back wall; the glazed front at z −2.6)
            const C = P.camera({ eye: [1.25, 1.28, -0.35], target: [1.25, 1.28, -1.35], f: 1600, cx: 720, cy: 760 });
            const cam = (x, y, z) => { const p = C.P({ x, y, z }); return [p.x, p.y, p.s]; };
            cam.eye = C.eye;
            const FRONT = -2.6, HINGE = [2.003, -2.595], LEAF = 1.006;      // (VideoShop's door: its PLAN)
            // ---- the door (as segments/street.js keys it): shut until his hand is on it, open to 72°
            const doorAt = (s) => {
                if (s < 0.45) return 0;
                if (s < 1.35) return 72 * ease((s - 0.45) / 0.45);
                const u = clamp((s - 1.35) / 0.5), back = 72 * (1 - u * u);
                return s < 1.85 ? back : 4 * Math.exp(-(s - 1.85) * 9) * Math.abs(Math.sin((s - 1.85) * 22));
            };
            // a place on the door's inside face: along it from the hinge (m), up, off its face
            const onDoor = (s, along, y, off = 0) => { const th = (doorAt(s) * Math.PI) / 180, d = [-Math.cos(th), 0, -Math.sin(th)], nIn = [-Math.sin(th), 0, Math.cos(th)]; return add(add([HINGE[0], y, HINGE[1]], mul(d, along)), mul(nIn, off)); };
            // ---- his path (the shot's seconds → the shop's metres): to the door, through it, and
            // to his right along the window; the heading follows the path
            const KEYS = [[0, [1.45, -1.55]], [0.5, [1.35, -2.3]], [1.05, [1.24, -3.0]], [1.9, [0.2, -3.4]]];
            const pathAt = (s) => {
                const n = KEYS.length, i = Math.max(0, Math.min(n - 2, KEYS.findIndex((k, j) => j < n - 1 && s < KEYS[j + 1][0]) === -1 ? n - 2 : KEYS.findIndex((k, j) => j < n - 1 && s < KEYS[j + 1][0])));
                const [t0, p0] = KEYS[i], [t1, p1] = KEYS[i + 1], tan = (j) => { const a = KEYS[Math.max(0, j - 1)], b = KEYS[Math.min(n - 1, j + 1)]; return [(b[1][0] - a[1][0]) / (b[0] - a[0]), (b[1][1] - a[1][1]) / (b[0] - a[0])]; };
                const m0 = tan(i), m1 = tan(i + 1), h = t1 - t0, u = (s - t0) / h, u2 = u * u, u3 = u2 * u;
                const h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
                return [0, 1].map((k) => h00 * p0[k] + h10 * h * m0[k] + h01 * p1[k] + h11 * h * m1[k]);
            };
            const STRIDE = 1.38;
            const walkAt = (s) => {
                // the distance walked (for the feet), the heading (from where the path goes)
                let d = 0, prev = pathAt(0);
                const N = Math.ceil(s * 240);
                for (let i = 1; i <= N; i++) { const q = pathAt((s * i) / N); d += Math.hypot(q[0] - prev[0], q[1] - prev[1]); prev = q; }
                const a = pathAt(Math.max(0, s - 0.03)), b = pathAt(s + 0.03), at = pathAt(s);
                let psi = Math.atan2(b[0] - a[0], b[1] - a[1]);
                if (psi < 0) psi += 2 * Math.PI;
                return { x: at[0], z: at[1], psi, ph: 0.18 + d / STRIDE };
            };
            // ---- the light: the shop's tubes inside, the avenue's lamps once he is through the door
            const Lin = (col, k) => VideoShop.under(col, k, { x: 1.3 });
            const Lout = (x, z) => (col, k) => Avenue.under(col, 1, 6.2 + z, 10.0 - x, 1.2, k);
            const lightAt = (x, z) => { const u = clamp((FRONT + 0.12 - z) / 0.24), Lo = Lout(x, z); return (col, k) => P.mix(Lin(col, k), Lo(col, k), u); };

            // ---- the stand-in set
            const pc = (c) => P.C(c);
            const quad = (pts) => pts.map((p) => C.pt(p));
            const fillQ = (pts, col, a = 1) => { g.save(); g.globalAlpha = a; Cel.fill(g, quad(pts), P.css(pc(col))); g.restore(); };
            function room(s) {
                // the avenue beyond the front as flat paint: its paving, the fronts across it, the
                // arcade's roof; the shop's floor; the front's frame and the door's leaf as faint outlines
                // (only so the push can be timed: the set itself is VideoShop's)
                g.fillStyle = P.css(pc('#8a7a72'));
                g.fillRect(0, 0, 1440, 1080);
                fillQ([[-4, 0, -3.0], [5, 0, -3.0], [5, 0, -9], [-4, 0, -9]], '#a8988a');
                fillQ([[-4, 0, -9], [5, 0, -9], [5, 3.4, -9], [-4, 3.4, -9]], '#c9b49a');
                for (const x0 of [-3.2, -1.4, 0.4, 2.2, 4.0]) fillQ([[x0, 0.9, -8.98], [x0 + 1.2, 0.9, -8.98], [x0 + 1.2, 2.3, -8.98], [x0, 2.3, -8.98]], '#e8d5b0');
                fillQ([[-4, 3.4, -9], [5, 3.4, -9], [5, 3.4, -3], [-4, 3.4, -3]], '#6d6570');
                fillQ([[-1.5, 0, FRONT], [3, 0, FRONT], [3, 0, 0.5], [-1.5, 0, 0.5]], '#b8a690');
                const bar = (pts) => { g.save(); g.globalAlpha = 0.14; Cel.fill(g, quad(pts), P.css(pc('#d9dcd8'))); g.globalAlpha = 0.45; g.strokeStyle = P.css(pc('#4a4448')); g.lineWidth = 1.2; g.beginPath(); quad(pts).forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.stroke(); g.restore(); };
                for (const [x0, x1] of [[0.95, 0.995], [2.005, 2.05]]) bar([[x0, 0, FRONT], [x1, 0, FRONT], [x1, 2.5, FRONT], [x0, 2.5, FRONT]]);
                bar([[-2.1, 2.1, FRONT], [2.4, 2.1, FRONT], [2.4, 2.145, FRONT], [-2.1, 2.145, FRONT]]);
                // the door's leaf: its stiles and rails, the bar handle on its latch side
                const D = (a, y, off = 0) => onDoor(s, a, y, off);
                for (const [a0, a1, y0, y1] of [[0, 0.055, 0.012, 2.096], [LEAF - 0.055, LEAF, 0.012, 2.096], [0, LEAF, 0.012, 0.17], [0, LEAF, 2.026, 2.096]]) bar([D(a0, y0, 0.04), D(a1, y0, 0.04), D(a1, y1, 0.04), D(a0, y1, 0.04)]);
                fillQ([D(0.965, 0.85, 0.105), D(0.991, 0.85, 0.105), D(0.991, 1.25, 0.105), D(0.965, 1.25, 0.105)], '#eef0ec');
            }
            // the window's pane, over him once he is outside: a faint tint and two streaks of the
            // room's reflection (the set's own pier and glass are VideoShop's: this only says «glass»)
            function pane() {
                fillQ([[-2.1, 0.3, FRONT], [0.95, 0.3, FRONT], [0.95, 2.1, FRONT], [-2.1, 2.1, FRONT]], '#d6e3e4', 0.1);
                for (const [x0, w] of [[0.15, 0.1], [0.45, 0.04]]) fillQ([[x0, 0.3, FRONT], [x0 + w, 0.3, FRONT], [x0 + w + 0.5, 2.1, FRONT], [x0 + 0.5, 2.1, FRONT]], '#f4f1ea', 0.08);
            }

            // ---- his right arm (provisional): it swings with the walk, comes up to the handle,
            // the palm flat on the bar from 0.45 s while the door goes out, lets go and swings again
            const RB = Mob.BUILD.riku, ARM = { upper: RB.upper, fore: RB.fore, size: 0.97 };
            // the bar handle's grip (VideoShop's door, if the set has it), and the way a palm pushes it
            const handle = (s) => {
                const deg = doorAt(s);
                if (VideoShop.door && VideoShop.door.handle) { const h = VideoShop.door.handle(deg); return { grip: h.grip, push: h.push }; }
                const th = (deg * Math.PI) / 180, nIn = [-Math.sin(th), 0, Math.cos(th)];
                return { grip: onDoor(s, LEAF - 0.107, 1.05, 0.075 + 0.0135), push: nIn.map((v) => -v) };
            };
            function rightArm(s, W) {
                const o = { psi: W.psi, walk: { ph: W.ph, stride: STRIDE } }, right = [Math.cos(W.psi), 0, -Math.sin(W.psi)];
                const sh = RikuBack.shoulders(W.x, W.z, o)[1], sw = RikuBack.swing(W.x, W.z, o)[1];
                // swinging: the hand open and easy, its back out to his right, the fingers down the forearm's way
                const swing = Hand3.place({ shoulder: sh, wrist: sw.w, u: add(sub(sw.w, sw.e), [0, -0.05, 0]), w: right, pose: Hand3.POSES.open, side: 'right', ...ARM, swivel: RikuBack.pole(o, 0) });
                // pushing: the palm flat on the bar, the fingers up, the heel of the hand under the grip
                const sNow = Math.min(Math.max(s, 0.45), 0.6), H = handle(sNow), nIn = H.push.map((v) => -v);
                const push = Hand3.place({ shoulder: sh, wrist: add(add(H.grip, [0, -0.055, 0]), mul(nIn, 0.012)), u: add([0, 1, 0], mul(H.push, 0.12)), w: nIn, pose: Hand3.POSES.flat, side: 'right', ...ARM, swivel: RikuBack.pole(o, 1) });
                const k = s < 0.2 ? 0 : s < 0.45 ? ease((s - 0.2) / 0.25) : s < 0.6 ? 1 : 1 - ease((s - 0.6) / 0.3);      // (the shot's: the palm leaves the bar at 0.6 s)
                if (k <= 0) return swing;
                if (k >= 1) return push;
                const w = add(mul(swing.wrist, 1 - k), mul(push.wrist, k)), p0 = RikuBack.pole(o, 0), p1 = RikuBack.pole(o, 1);
                return Hand3.place({ shoulder: sh, wrist: w, u: add(mul(swing.frame.u, 1 - k), mul(push.frame.u, k)), w: add(mul(swing.frame.w, 1 - k), mul(push.frame.w, k)), pose: Hand3.blend(Hand3.POSES.open, Hand3.POSES.flat, k), side: 'right', ...ARM, swivel: add(mul(p0, 1 - k), mul(p1, k)) });
            }
            const V = Hand3.view(C), LIGHT = [0.6, 0.62, 0.5];
            function riku(s, W, L, CC = C) {
                const cm = CC === C ? cam : (x, y, z) => { const p = CC.P({ x, y, z }); return [p.x, p.y, p.s]; }, VV = CC === C ? V : Hand3.view(CC);
                cm.eye = CC.eye;
                const A = rightArm(s, W), skin = { fill: P.css(L(P.C(Riku.C.skin), 0.3)), shade: P.css(L(P.C(Riku.C.skin), -0.9)), nail: P.css(L(P.C('#f9e7e2'), 0.5)) };
                const draw = (gg) => Hand3.draw(gg, VV.arm(A), VV.cam, { ...skin, seed: 'rw', light: VV.dir(LIGHT) });
                RikuBack.draw(g, cm, W.x, W.z, L, { psi: W.psi, walk: { ph: W.ph, stride: STRIDE }, bag: true, camera: CC, light: LIGHT, arm: { e: A.elbow, w: A.wrist, draw } });
            }
            // the shot's camera with its picture blown up k times about [ox, oy] (lines stay their width)
            const zoomCam = (k, ox, oy, tx, ty) => ({ ...C, F: C.F * k, cx: (C.cx - ox) * k + tx, cy: (C.cy - oy) * k + ty, P: (p) => { const q = C.P(p); return { ...q, x: (q.x - ox) * k + tx, y: (q.y - oy) * k + ty, s: q.s * k }; } });

            if (t < 2) {
                const s = Cel.twos(t), W = walkAt(s);
                room(s);
                riku(s, W, lightAt(W.x, W.z));
                if (W.z < FRONT) pane();
                return;
            }
            // ---- the sheets: twelve drawings of one cycle, side by side
            g.fillStyle = P.css(pc('#cbbfae'));
            g.fillRect(0, 0, 1440, 1080);
            if (t >= 3) {
                // ---- close: two drawings blown up to the PLAY shot's scale (its torso ~550 px across), to
                // judge the cloth's construction where the hip view is judged
                g.fillStyle = P.css(pc('#cbbfae'));
                g.fillRect(0, 0, 1440, 1080);
                for (const [i, ph] of [[0, 0.1], [1, 0.6]]) {
                    const W = { x: 1.25, z: -0.35 - 3.2, psi: Math.PI, ph }, p0 = C.P({ x: W.x, y: t >= 3.5 ? 0.95 : 1.22, z: W.z });
                    g.save();
                    g.beginPath(); g.rect(i * 720, 0, 720, 1080); g.clip();
                    riku(1.6, W, lightAt(1.3, -2.0), zoomCam(3.4, p0.x, p0.y, i * 720 + 360, 540));
                    g.restore();
                }
                return;
            }
            const turned = t >= 2.5;
            for (let i = 0; i < 12; i++) {
                const W = turned ? { x: 1.25 + 3.0 * Math.sin(0.33), z: -0.35 - 3.0 * Math.cos(0.33), psi: Math.PI - 0.33 + 0.96, ph: i / 12 } : { x: 1.25, z: -0.35 - 3.2, psi: Math.PI, ph: i / 12 };
                const col = i % 6, row = Math.floor(i / 6), Lx = lightAt(turned ? 0.6 : 1.3, turned ? -3.3 : -2.0);
                g.save();
                g.beginPath(); g.rect(col * 240, row * 540, 240, 540); g.clip();
                // each cell: the figure drawn by the shot's camera, moved into its cell
                const p0 = C.P({ x: W.x, y: 1.1, z: W.z });
                g.translate(col * 240 + 120 - p0.x, row * 540 + 300 - p0.y);
                riku(1.6, W, Lx);
                g.restore();
                g.fillStyle = '#3a3236';
                g.font = '18px monospace';
                g.fillText(String(i), col * 240 + 8, row * 540 + 24);
            }
        },
        post(ctx, t, env) { CelFilm.post(ctx, t, env, { look: 'print' }); },
    });
})();
