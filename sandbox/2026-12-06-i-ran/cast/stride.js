// Profile animation for Aurora. A 400-unit figure in a moving camera.
// Keep the silhouette in the drawing plane. The track is in metres, so the
// ankle can stay on the same patch of ground as the camera travels past it.
const Stride = (() => {
    const { sin, cos, PI } = Math, TAU = 2 * PI, rad = PI / 180;
    const clamp = x => Math.max(0, Math.min(1, x));
    const wave = x => x - Math.floor(x);
    const mix = (a, b, t) => a + t * (b - a);
    function at(g, x, y, angle, paint) {
        g.save();
        g.translate(x, y);
        g.rotate(angle);
        paint();
        g.restore();
    }

    // Centre of the hip above the track, ankle relative to hip, shoe pitch.
    // Two metres per beat. During stance the contact patch (initially heel,
    // then ball of the foot) travels with the ground. During recovery the
    // folded leg leads with its knee. The elbow opposes the knee.
    const CYCLE = [
        [0,    180, -89, 161,   9,  46, -26],
        [0.05, 170, -43, 154,   0,  42, -36],
        [0.10, 161,   3, 145,   0,  28, -53],
        [0.16, 169,  57, 147, -12,   7, -73],
        [0.22, 185,  98, 141, -46, -18,-106],
        [0.30, 200, 125, 108, -67, -42,-132],
        [0.39, 200, 119,  61, -77, -55,-146],
        [0.50, 180,  97,  47, -83, -48,-135],
        [0.60, 161,  59,  71, -70, -26,-112],
        [0.70, 180,  -7,  98, -44,   5, -81],
        [0.80, 200, -71, 122, -18,  30, -54],
        [0.90, 199, -113,143,   4,  46, -28],
        [0.95, 191, -113,152,  11,  49, -23],
        [1,    180, -89, 161,   9,  46, -26],
    ];
    function stride(p) {
        const f = wave(p), i = CYCLE.findIndex(row => row[0] > f);
        const a = CYCLE[i - 1], b = CYCLE[i], u = (f - a[0]) / (b[0] - a[0]);
        const [, h, x, y, rot, arm, fore] = a.map((v, j) => mix(v, b[j], u));
        return { h, x, y, rot, arm, fore };
    }
    function joint(x, y, a, b, sign) {
        const d = Math.max(0.01, Math.hypot(x, y));
        const l = (a * a - b * b + d * d) / (2 * d);
        const k = sign * Math.sqrt(Math.max(0, a * a - l * l));
        return [(x * l - y * k) / d, (y * l + x * k) / d];
    }
    const colors = {
        ink: '#261b28', skin: '#ffcb9c', shade: '#c78063', lip: '#8a433a',
        hair: '#25202b', shine: '#524957', lock: '#181925',
        red: '#a43e2d', dark: '#642333', ember: '#fc9051', eye: '#764129',
        tee: '#989942', fold: '#555b31', deep: '#333d2b',
        mint: '#86d9b8', hem: '#468a79', teal: '#215359',
        denim: '#827f8b', seam: '#525263', cuff: '#b3adac',
        white: '#fff8e4', sole: '#d3b798', rim: '#fff0b0',
    };
    function palette(light) {
        return Object.fromEntries(Object.entries(colors).map(([k, v]) => [k, light ? light(v, k) : v]));
    }
    function pen(g, c) {
        g.lineCap = g.lineJoin = 'round';
        function path(d, fill, w = 0.94, ink = c.ink) {
            const p = new Path2D(d);
            if (fill) { g.fillStyle = fill; g.fill(p); }
            if (w) { g.lineWidth = w; g.strokeStyle = ink; g.stroke(p); }
        }
        const stroke = (d, w = 0.65, ink = c.ink) => path(d, null, w, ink);
        const fill = (d, col) => path(d, col, 0);
        function spot(x, y, rx, ry, col, rot = 0) {
            g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU);
            g.fillStyle = col; g.fill();
        }
        return { path, stroke, fill, spot };
    }

    // The faces share their registration at the ear. Wind affects the ends
    // of the locks, never the roots or the position of the eyes.
    function portrait(g, c, girl, p, laugh = 0, blink = 0, open = 0) {
        const { path, stroke, fill, spot } = pen(g, c);
        const h = girl ? c.red : c.hair, lo = girl ? c.dark : c.lock;
        const w = 3 * sin(p * TAU * 2 - 1.8);
        path('M-25 -16 Q-30 -10 -27 -1 L-31 6 Q-31.4 7 -28.3 7.6 L-28.7 11 Q-27 12 -27.6 14 L-26.7 18 Q-26 20 -22 19 L-12 16 Q-8 15 1 7 L8 -14Z', c.skin, 0.76);
        fill('M-28 -7 L-26 0 -21 -7 -19 -4 -17 -7 -11 1 -11 -4 -4 5 -5 11 2 6 8 -15 -25 -19Z', c.shade);
        if (girl || laugh > 0) stroke('M-28 6 l1 .3 M-21 7 l-1.6 2 M-19 7 l-1.6 2 M-17 7 l-1.6 2', 0.38, c.lip);
        if (laugh > 0.33) {
            const bottom = 11 + 5.3 * laugh;
            path(`M-28.4 10.4 Q-23 11.6 -18 9.5 Q-21.5 ${bottom + 1} -26.9 ${bottom}Z`, c.lip, 0.42);
            fill('M-28.2 10.7 Q-22 11.7 -18.6 9.8 Q-22.6 12.8 -27.7 12.1Z', c.white);
            if (laugh > 0.7) fill(`M-27 ${bottom - 1} q2 -2 5 -1 q-3 2 -5 1`, '#ff9386');
        } else if (open) {
            path(`M-28.2 10 Q-23 9.3 -22 11 Q-25 ${12 + open} -27.6 ${12 + open}Z`, c.lip, 0.45);
            stroke('M-28 10.4 l4 .1', 0.7, c.white);
        } else stroke('M-28 11.7 Q-25 12.2 -22 10.8', 0.68, c.lip);
        at(g, -21, 0, 0.04, () => {
            const s = 1 - blink;
            g.scale(girl ? 1.14 : 1, girl ? 1.18 : 1);
            stroke(laugh ? 'M-4 -6 Q0 -11 6 -8' : 'M-4 -5 Q-1 -5.7 6 -10', 0.91, lo);
            if (s < 0.15) {
                stroke('M-4 1 Q0 -3 5 .4 l1.6 -.7', 1.2);
                return;
            }
            g.scale(1, s);
            fill('M-4 -2 Q0 -7 5 -3 Q7 3 1 5 L-3 4Z', c.white);
            spot(-1.3, 0, 2.85, 4.65, c.ink, -0.07);
            spot(-1.3, 1, 2.25, 3.2, girl ? c.ember : c.eye);
            spot(-2, -0.6, 1.65, 3, lo);
            spot(-2, -2.35, 1.15, 1.37, 'white');
            spot(0, 2.1, 0.68, 0.6, c.white);
            fill('M-5 -2 Q0 -9 5 -4 L7 -5 5 -2.3 Q1 -6 -5 -2', c.ink);
            stroke('M-3.1 4.1 L-1 4.9 M3 -4 l2 -2', 0.45);
        });
        if (girl) {
            path(`M-30 -5 Q-36 -15 -25 -26 Q-17 -37 2 -34 Q22 -34 26 -18 Q32 0 49 9 Q28 7 22 3 Q29 13 42 17 Q18 18 5 7 L-3 4 -8 -6 -9 1 Q-15 -4 -14 -16 Q-21 -10 -17 -6 Q-23 -8 -22 -18 Q-28 -13 -25 -6 Q-30 -8 -28 -17 Q-31 -13 -30 -5Z`, h, 0.8);
            stroke('M-32 -11 Q-32 -20 -19 -29 M-25 -21 Q-22 -26 -18 -27 M-13 -21 Q-7 -9 1 -8 M-11 -26 Q-3 -16 5 -15', 0.48, lo);
            fill('M-25 -23 Q-21 -30 -4 -32 L-13 -28 -7 -29 -16 -25 -14 -28Z M3 -31 L14 -28 10 -28 18 -23 10 -26 11 -24Z', c.ember);
            path(`M-13 -15 Q-8 7 ${14 + w} 10 Q-4 9 -9 -1Z`, c.dark, 0.48);
            path('M-11 -26 Q-16 -35 -10 -39 Q-14 -34 -8 -30', h, 0.52);
            path('M-3 -10 Q-6 -15 -1 -15 Q1 -19 4 -16 Q9 -17 8 -12 Q4 -9 -3 -10Z', c.white, 0.56);
            stroke('M-2 -10.8 Q3 -10.6 7 -13', 0.7, c.cuff);
        } else {
            path(`M-28 -2 Q-32 -9 -30 -14 L-34 -11 Q-31 -20 -24 -23 Q-30 -22 -35 -16 Q-31 -27 -19 -28 Q-22 -33 -28 -32 Q-21 -36 -15 -31 Q-17 -38 -11 -41 Q-13 -37 -9 -33 Q-3 -41 7 -39 L0 -35 Q13 -38 21 -34 L15 -33 Q28 -31 33 ${-36 + w} Q32 -29 25 -26 Q36 -25 39 ${-27 + w} Q37 -20 31 -18 L42 ${-17 + w} Q39 -11 30 -9 Q37 -6 41 ${-9 + w} Q37 -2 28 -1 L35 4 Q30 5 25 4 L30 11 L22 8 24 16 15 12 13 18 8 13 7 19 0 7 -7 3 -8 8 -11 -3 -12 1 -15 -14 -18 -9 -20 -17 -26 -7 -25 -13Z`, h, 0.85);
            fill(`M-7 -11 Q-1 -15 -4 -25 Q9 -14 24 -20 L19 -17 35 -17 Q29 -12 19 -12 L28 -9 22 -6 29 -6 Q19 -1 15 -4 L25 2 14 1 19 10 11 7 12 13 6 7Z`, lo);
            fill('M-23 -24 L-12 -30 -19 -23 -16 -25 -21 -19Z M-9 -29 Q-2 -34 10 -31 L5 -30 16 -26 6 -27 8 -25 0 -29 2 -26Z M23 -23 L31 -24 27 -21 19 -21Z', c.shine);
            stroke(`M-26 -21 Q-26 -28 -33 -28 M-12 -30 Q-3 -42 12 -42 M14 -30 Q30 -26 34 ${-33 + w} M15 -9 Q30 0 39 ${-4 + w}`, 0.55);
        }
        path('M-5 .3 Q-4 -6 .3 -5 Q4 -4 3 1 Q1 8 -3 8 L-5 5', c.skin, 0.6);
        stroke('M-3 1 Q-1 -5 1 -2 Q2 1 -1 4 M-3 2 l1.5 .2 0 2', 0.55, c.lip);
        stroke('M-30 -19 Q-25 -32 -11 -32', 0.6, c.rim);
    }

    function locks(g, c, p) {
        const { path, stroke, fill } = pen(g, c);
        for (let i = 0; i < 4; i++) {
            const a = i * 12 - 17, x = [128, 155, 141, 128][i] + 8 * sin(TAU * p + i);
            const y = a + 25 + sin(TAU * p * 2 - i) * 15;
            path(`M0 ${a} Q20 ${a - 12} 57 ${a + 9} C95 ${y + 3} 113 ${y - 11} ${x} ${y}
                C112 ${y + 3} 84 ${y + 25} 50 ${a + 29} Q20 ${a + 17} 0 ${a + 19}`, i % 2 ? c.dark : c.red, 0.7);
            stroke(`M24 ${a + 4} C77 ${a + 31} 87 ${y} ${x - 5} ${y}`, 0.46, c.dark);
        }
        fill('M14 -10 Q56 2 82 16 L53 8 63 15Z', c.red);
    }
    function leg(g, c, a, far, girl) {
        const { path, fill, stroke } = pen(g, c);
        const [u, v] = joint(a.x, a.y, 94, 94, 1);
        const cloth = girl ? (far ? c.shade : c.skin) : (far ? c.seam : c.denim);
        const shadow = girl ? c.shade : c.seam;
        at(g, a.x, a.y, rad * a.rot, () => {
            if (girl) {
                path('M-8 -7 L-10 1 -29 10 Q-36 14 -29 17 L9 17 10 5 7 -8Z', cloth);
                path('M-10 0 L9 2 9 6 -12 4Z M-25 8 L-15 6 -11 15 -20 16Z', c.white, 0.66);
                path('M-33 13 Q-15 16 10 12 L10 17 Q-13 20 -32 17Z', c.sole);
            } else {
                path('M-14 -7 L-18 1 -26 6 -37 8 Q-44 10 -41 16 Q-27 20 13 16 L12 -6 L5 -8Z', far ? c.cuff : c.white);
                fill('M-31 13 L-12 5 2 8 11 2 12 13Z', c.sole);
                stroke('M-12 3 Q-4 9 8 6 M-31 8 L-24 13 M-21 4 l5 3 M-17 1 l5 3 M-14 -2 l5 3');
                path('M-42 12 Q-35 16 13 12 L14 16 Q-33 21 -42 16Z', c.cuff, 0.75);
            }
        });
        at(g, u, v, Math.atan2(u - a.x, a.y - v), () => {
            if (girl) {
                path('M-12 1 Q-10 24 -7 33 L-7 93 7 94 Q5 74 11 55 Q17 33 11 6Z', cloth);
                fill('M11 8 Q16 35 9 57 L5 75 Q10 26 3 16Z', shadow);
            } else {
                path('M-14 -2 Q-15 13 -12 22 L-13 74 -16 83 -12 86 -14 91 Q1 96 14 92 L13 86 16 82 13 72 Q18 35 15 3Z', cloth);
                fill('M12 5 Q15 36 10 70 L15 81 4 77 -4 80 7 70 9 18 -6 15Z M-14 83 L12 85 -7 87Z', shadow);
                stroke('M-13 79 Q0 83 11 81 M-12 88 L11 90 M-9 12 Q-7 25 -9 63', 0.48);
            }
        });
        at(g, 0, 0, Math.atan2(-u, v), () => {
            path('M-20 -9 Q-24 20 -18 50 L-15 88 Q-14 103 -1 106 L12 101 Q15 98 15 89 L22 25 Q26 -9 16 -14Z', cloth);
            fill('M18 2 L21 28 14 87 7 93 -10 89 6 85 10 67 5 70Z', shadow);
            if (!girl) stroke('M-13 19 L-10 76 M-11 84 L2 81 M-12 91 L6 95 M-13 87 L-6 89', 0.54);
        });
    }

    // One arm contour through the elbow, with the sleeve on top. The line
    // of the elbow is always convex on the trailing side.
    function arm(g, c, a, b, d, girl, fist, far) {
        const { path, fill, stroke } = pen(g, c);
        const norm = ([x, y], [u, v], r) => {
            const k = r / Math.max(0.01, Math.hypot(u - x, v - y));
            return [(v - y) * k, (x - u) * k];
        };
        const offset = (pt, n, k) => [pt[0] + n[0] * k, pt[1] + n[1] * k];
        const e = norm(a, b, girl ? 9 : 11), f = norm(b, d, girl ? 7 : 9);
        const j = [e[0] + f[0], e[1] + f[1]], skin = far ? c.shade : c.skin;
        path(`M${offset(a,e,-1.2)} L${offset(b,j,-0.83)}
            Q${offset(b,f,-1.25)} ${offset(d,f,-0.72)} L${offset(d,f,0.72)}
            Q${offset(b,f,1.3)} ${offset(b,j,0.6)}
            Q${offset(b,e,1.15)} ${offset(a,e,1.2)}Z`, skin);
        fill(`M${offset(a,e,1)} L${offset(b,j,0.56)} ${offset(d,f,0.65)} ${offset(b,f,0.18)} L${offset(a,e,0.3)}Z`, c.shade);
        stroke(`M${offset(b,j,-0.82)} l3 2`, 0.54, c.lip);
        if (fist) at(g, d[0], d[1], Math.atan2(b[0] - d[0], d[1] - b[1]), () => {
            if (girl) g.scale(0.86, 0.86);
            path('M-6 -2 L-9 7 -8 16 -6 18 -3 18 -1 20 4 19 9 15 10 6 6 -2', skin);
            fill('M7 1 L9 6 8 14 4 18 -3 17 3 15Z', c.shade);
            stroke('M-8 9 L-1 6 5 9 Q5 12 2 12 L-1 11 -3 14 M-3 18 L-4 15 M1 19 L0 15 M5 17 L4 14', 0.68);
        });
        at(g, a[0], a[1], Math.atan2(a[0] - b[0], b[1] - a[1]), () => {
            if (girl) {
                path('M-10 -6 Q-25 9 -12 24 L12 24 Q24 3 9 -9 Q2 -14 -10 -6Z', far ? c.hem : c.mint);
                fill('M-11 24 L-12 12 -7 22 4 23 Q13 11 9 -6 Q20 9 11 24Z', c.hem);
                path('M-12 23 L12 23 11 29 -12 28Z', c.white);
            } else {
                path('M-12 -6 Q-20 1 -19 20 L-22 37 Q-8 34 17 43 L16 30 18 27 16 9 Q13 -13 -3 -12Z', far ? c.fold : c.tee);
                fill('M-20 36 L-14 20 -16 30 -9 29 2 32 -8 22 14 31 16 42Z M-13 -2 Q-5 -7 6 -5 L-3 -8Z', c.fold);
                stroke('M-20 34 Q-4 32 16 40 M-6 11 L9 22 M-14 30 L-9 16', 0.55);
            }
        });
    }
    function body(g, c, p, a, girl, late, hand, deck) {
        const { path, fill, stroke, spot } = pen(g, c);
        const w = sin(TAU * (p - 0.13)), lift = cos(TAU * 2 * p);
        const lean = (girl ? 0.11 : 0.22) + late * 0.125 + 0.04 * lift;
        const shoulder = [-123 * sin(lean), -123 * cos(lean)];
        const neck = [shoulder[0] - 11, shoulder[1] - 43 + 2.2 * lift];
        const swing = (s, far) => {
            const A = [shoulder[0] + (far ? -1 : 1) * (4 + 8 * sin(TAU * (p + 0.25))), shoulder[1] + 5];
            const reach = hand && (girl ? !far : far);
            const len = girl ? 63 : 67, lower = len * 0.86;
            const offset = (q, r, angle) => [q[0] + r * sin(rad * angle), q[1] + r * cos(rad * angle)];
            // His free hand stays clear of their clasp on the upstroke.
            const pump = hand && !girl && !reach ? 0.6 : 1;
            let E = offset(A, len, s.arm * pump + 19 * (1 - pump));
            let D = offset(E, lower, s.fore * pump + 9 * late);
            if (reach) {
                D = hand;
                const m = joint(D[0] - A[0], D[1] - A[1], len, lower, girl ? 1 : -1);
                E = [A[0] + m[0], A[1] + m[1]];
            }
            arm(g, c, A, E, D, girl, !reach, far);
        };
        const back = stride(p + 0.5);
        if (girl) at(g, ...neck, 0, () => locks(g, c, p));
        swing(back, true);
        leg(g, c, back, true, girl);
        leg(g, c, a, false, girl);
        if (!girl) {
            path('M-25 -18 L26 -20 Q35 -5 25 17 L7 25 -20 15Z', c.denim);
            stroke('M1 -4 L23 -7 20 8 11 12 3 9Z M-6 -7 L-8 11', 0.57);
            path('M-26 -21 L27 -22 27 -12 -25 -11Z', c.deep);
        }
        at(g, 0, 0, -lean, () => {
            if (girl) {
                const end = 78 + w * 9;
                path(`M-12 -114 Q-39 -92 -21 -78 L-17 -44 L-41 0 -81 46
                    Q-45 67 -21 61 Q3 73 35 59 Q61 63 89 35 L${end + 14} 27
                    Q48 8 20 -43 L22 -114Z`, c.mint);
                fill(`M-13 -45 L-66 48 -30 60 -49 48Z M0 -38 L5 63 34 58 22 55Z M12 -46 Q41 14 86 36 L68 48Z M-22 -83 L-15 -47 20 -43 21 -107Z`, c.hem);
                path('M-19 -48 L20 -48 22 -41 -19 -42Z', c.teal);
                stroke('M-16 -40 L-31 -5 M12 -36 Q29 18 48 32 M-10 -40 L-5 -18', 0.56);
            } else {
                path(`M-20 -125 Q-38 -108 -26 -70 L-24 -43 -28 -32 -23 -27 -25 -13 Q-7 -9 ${29 + w * 5} -15 L26 -22 29 -27 Q18 -56 28 -90 Q31 -118 12 -132Z`, c.tee);
                fill(`M16 -126 L28 -101 Q15 -55 28 -27 L15 -34 26 -18 -14 -13 -22 -21 12 -24 -20 -42 2 -36 -11 -53 1 -48 -14 -88Z`, c.fold);
                fill('M20 -105 L24 -99 Q17 -66 23 -43 L2 -73 6 -84Z M25 -22 L12 -16 -12 -16Z', c.deep);
                stroke('M-25 -28 Q-16 -24 -5 -24 M-24 -18 Q-6 -13 26 -19 M-23 -43 L-19 -49 -19 -40 M14 -36 L4 -42', 0.62);
                fill('M-30 -94 Q-25 -98 -20 -94 Q-16 -101 -6 -101 Q-15 -98 -19 -90 Q-25 -95 -30 -94Z', c.white);
                if (deck) {
                    path('M5 -20 L34 -15 31 4 2 -1Z', c.cuff);
                    path('M8 -16 L30 -12 28 -1 6 -4Z', c.ink);
                    for (const x of [13, 23]) spot(x, -10 + (x - 12) * 0.16, 2, 2, c.white);
                    stroke('M31 -16 Q49 -90 14 -129', 1.1);
                }
            }
        });
        const [x, y] = neck, [sx, sy] = shoulder;
        path(`M${x - 9} ${y + 8} L${x + 12} ${y - 1} L${sx + 11} ${sy - 10} L${sx - 17} ${sy + 1} Q${sx - 10} ${sy - 14} ${x - 9} ${y + 8}`, c.skin);
        fill(`M${x - 8} ${y + 11} L${x + 10} ${y + 3} L${x + 11} ${y + 14} L${x - 4} ${y + 22}`, c.shade);
        at(g, sx, sy, -lean, () => {
            path('M-20 2 Q-8 -10 12 -12 L18 -6 Q-4 -1 -17 9Z', girl ? c.white : c.fold);
            if (girl) path('M-19 2 Q-32 -11 -29 9 L-23 7 -32 17 -16 11Z', c.teal);
        });
        at(g, x, y, -0.035 - 0.16 * late + 0.034 * lift, () => portrait(g, c, girl, p, 0, 0, girl ? 0 : 1.4 + lift));
        swing(a, false);
        if (late > 0) {
            const q = wave(p + 0.2);
            spot(x - 9 + q * q * 109, y + 4 + 39 * q * q, 1 + late, 2.5, 'rgba(255,250,234,.8)', -1.02);
        }
    }

    function solo(g, x, floor, k, p, c, late = 0, shadow = true) {
        const a = stride(p);
        g.save();
        g.translate(x, floor);
        g.scale(k, k);
        if (shadow) {
            const contact = clamp((195 - a.h) / 30);
            const { spot } = pen(g, c);
            spot(21, 1, 128 - contact * 21, 9, 'rgba(25,19,49,0.22)');
            spot(12, 0, 86, 5, `rgba(20,19,35,${0.3 * contact})`);
        }
        g.translate(0, -a.h);
        body(g, c, p, a, false, late);
        g.restore();
    }
    function pair(g, x, floor, k, p, deck) {
        const c = palette(), a = stride(p), q = p + 0.25, b = stride(q);
        const yy = -279 + 7 * sin(p * TAU);
        g.save();
        g.translate(x, floor);
        g.scale(k, k);
        // Both wrists are in the same world, even as the bodies pass one
        // another vertically. Her fingers go over his knuckles last.
        at(g, -100, -b.h - 17, 0, () => body(g, c, q, b, true, 0, [73, yy + b.h + 17]));
        at(g, 106, -a.h, 0, () => body(g, c, p, a, false, 0, [-115, yy + a.h], deck));
        at(g, -18, yy, -0.12, () => {
            const { path, stroke } = pen(g, c);
            path('M-12 -6 L-2 -9 12 -6 12 6 6 9 -3 9 -12 4', c.skin);
            path('M-7 -4 Q1 -12 7 -6 L5 -3 0 -4 -4 1Z', c.skin, 0.62);
            stroke('M-4 8 Q-6 3 -2 1 L2 8 M1 1 L5 7 M4 0 L8 6');
        });
        g.restore();
    }
    // Warm sky in their hair on the last two beats. Reverse screen direction
    // on her answer. Hold the eyes shut across the white exposure.
    function laugh(g, t) {
        const girl = t >= Song.B(163, 2), dt = t - Song.B(163, girl ? 2 : 0);
        const f = Math.max(0, Math.floor(dt * 12 + 1e-5)), p = f / 11;
        const pulse = [0, 0.1, 0.28, 0.7, 1, 0.93, 0.73, 1, 0.95, 0.83][f] ?? 0.79;
        const c = palette();
        const sky = g.createLinearGradient(0, 0, 290, 1080);
        sky.addColorStop(0, '#7361a7'); sky.addColorStop(0.55, '#ffa696'); sky.addColorStop(1, '#ffe6ad');
        g.fillStyle = sky; g.fillRect(0, 0, 1440, 1080);
        const rng = Motion.rng('last-light');
        for (let i = 0; i < 42; ++i) {
            const size = rng() ** 3;
            const x = wave(rng() + dt * (0.03 + size * 0.1) * (girl ? -1 : 1)) * 1640 - 100;
            const y = rng() * 1100 - 70 * dt;
            CelPaint.glow(g, x, y, 4 + 85 * size, 4 + 85 * size, [255, 239, 190], 0.7);
        }
        g.save();
        g.translate(girl ? 624 : 816, 613 - 33 * pulse + 9 * sin(p * TAU));
        const s = 13.7 + 0.85 * clamp(dt);
        g.scale(girl ? -s : s, s);
        g.rotate(-0.15 + pulse * 0.23);
        const { path } = pen(g, c);
        if (girl) locks(g, c, p);
        path('M-11 11 Q-6 23 -16 33 L19 35 6 2Z', c.skin);
        path('M-30 65 Q-28 34 -12 30 L13 22 Q38 24 52 67Z', girl ? c.mint : c.tee);
        path('M-15 33 Q-3 22 15 21 L19 27 Q-4 28 -13 38Z', girl ? c.white : c.fold);
        portrait(g, c, girl, p, pulse, clamp((f - 1) / 2));
        g.restore();
        CelPaint.glow(g, girl ? 1255 : 185, 660, 650, 540, [255, 185, 101], 0.6, 'screen');
    }
    function street(g, point, phase, set, late = 0, shadow = true) {
        const [x, y, scale] = point;
        const tint = {
            crest: [0.61, 0.66, 0.85, 10, 8, 24],
            avenue: [0.66, 0.65, 0.78, 8, 4, 20],
            dawn: [0.93, 0.85, 0.84, 12, 4, 12],
            rice: [1, 0.98, 0.94, 1, 2, 6],
            sea: [1, 0.88, 0.78, 6, 3, 5],
            mountain: [0.7, 0.65, 0.76, 7, 7, 22],
        }[set];
        const c = palette((v, key) => {
            if (key === 'rim') return set === 'crest' ? '#9bfff2' : '#ffe3a2';
            const col = CelPaint.C(v).map((q, i) => q * tint[i] + tint[i + 3]);
            return CelPaint.css(col);
        });
        solo(g, x, y, scale * 1.74 / 400, phase, c, late, shadow);
    }
    return { street, pair, stride, laugh };
})();
