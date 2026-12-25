// Poses: angles for the skeleton of body.js, and legs that reach for a place on the ground.
//
// A pose is plain numbers, so that two poses can be mixed and every drawing between two others is a
// real drawing. Angles in radians, positive = the front of the bone goes up (seen facing right).
//   { x, y            the pelvis moved from its rest place (y up)
//     pelvis, loin, chest, neck1, neck2, head : [pitch, yaw, roll] on top of the parent
//     jaw             opening
//     tail: [pitch, yaw] × 5, ear: [back, fold] (one pair for both, or earR / earL)
//     fr, fl, hr, hl : a leg (front or hind, right or left): { x, y, z, paw, bend, give }
//        x, y, z      where the ball of the foot stands, in the body's ground frame (z outwards)
//        paw          pitch of the paw: 0 flat, positive toes up, −1.5 toes straight down
//        bend         the wrist's (front) or the hock's (hind) own fold, on top of what the leg's length asks
//        sc           the shoulder blade's swing (front) }
const Pose = (() => {
    const { min, max, abs, hypot, sqrt, atan2, acos, sin, cos, PI } = Math, clamp = Body.clamp, lerp = Body.lerp, ID = Body.ID, N = Body.NAMES;
    // rigid transforms as [r00 … r22, tx, ty, tz] (rows)
    const mul = (A, B) => { const o = new Array(12); for (let r = 0; r < 3; r++) { for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]; o[9 + r] = A[r * 3] * B[9] + A[r * 3 + 1] * B[10] + A[r * 3 + 2] * B[11] + A[9 + r]; } return o; };
    const app = (A, p) => [0, 1, 2].map((r) => A[r * 3] * p[0] + A[r * 3 + 1] * p[1] + A[r * 3 + 2] * p[2] + A[9 + r]);
    const about = (R, p, q = p) => [...R, ...[0, 1, 2].map((r) => q[r] - (R[r * 3] * p[0] + R[r * 3 + 1] * p[1] + R[r * 3 + 2] * p[2]))];   // turn about p, then p lands on q
    const euler = ([p = 0, y = 0, r = 0]) => { // pitch about z, yaw about y, roll about x: R = Rz·Ry·Rx
        const cp = cos(p), sp = sin(p), cy = cos(y), sy = sin(y), cr = cos(r), sr = sin(r);
        return [cp * cy, cp * sy * sr - sp * cr, cp * sy * cr + sp * sr, sp * cy, sp * sy * sr + cp * cr, sp * sy * cr - cp * sr, -sy, cy * sr, cy * cr];
    };
    const inv = (A) => { const R = [A[0], A[3], A[6], A[1], A[4], A[7], A[2], A[5], A[8]]; return [...R, ...[0, 1, 2].map((r) => -(R[r * 3] * A[9] + R[r * 3 + 1] * A[10] + R[r * 3 + 2] * A[11]))]; };
    const I = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0], arr = (v) => (Array.isArray(v) ? v : [v ?? 0]);

    // Every bone's transform (rest → posed) for a pose of this body.
    function bones(spec, P) {
        const J = spec.joints, M = new Array(N.length), at = (n, side) => { const q = J[n]; return [q[1], q[2], side === 'L' ? -q[3] : q[3]]; };
        const turn = (n, a, par) => { M[ID[n]] = mul(par, about(euler(arr(a)), at(n))); return M[ID[n]]; };
        const root = [1, 0, 0, 0, 1, 0, 0, 0, 1, P.x ?? 0, P.y ?? 0, P.z ?? 0];
        // the back opens and closes at the gallop: stretch (units) is shared by the loin and the chest, and what grows longer grows thinner
        const st = P.stretch ?? 0, slide = (n, a, par, d) => { const p = at(n); M[ID[n]] = mul(par, about(euler(arr(a)), p, [p[0] + d, p[1], p[2]])); return M[ID[n]]; };
        const pel = turn('pelvis', P.pelvis, root), loi = slide('loin', P.loin, pel, st * 0.45), che = slide('chest', P.chest, loi, st * 0.55), n1 = turn('neck1', P.neck1, che), n2 = turn('neck2', P.neck2, n1), hd = turn('head', P.head, n2); turn('jaw', [-(P.jaw ?? 0)], hd);
        let t = pel; for (let i = 1; i <= 5; i++) t = turn('tail' + i, [-(P.tail?.[i - 1]?.[0] ?? 0), P.tail?.[i - 1]?.[1] ?? 0], t);   // up is positive for the tail too: it points back
        for (const S of ['R', 'L']) {
            const s = S === 'R' ? 1 : -1, e = P['ear' + S] ?? P.ear ?? [0, 0], put = (n, T) => { M[ID[n + S]] = T; return T; };
            // the ear: back (0 up … 1 along the neck), then its tip folds outwards and forwards
            const b = at('ear1', S), b2 = at('ear2', S), E1 = mul(hd, about(euler([(e[0] ?? 0) * 1.75, 0, s * ((e[0] ?? 0) * 0.35 + (e[2] ?? 0))]), b)); put('ear1', E1);
            { const f = e[1] ?? 0, ax = spec.earAxis ?? [-0.55, 0.2, 1], l = hypot(...ax), u = [ax[0] / l, ax[1] / l, ax[2] / l * 1], c = cos(f), q = sin(f), k = 1 - c, a = [u[0] * s, u[1] * s, u[2]]; put('ear2', mul(E1, about([c + a[0] * a[0] * k, a[0] * a[1] * k - a[2] * q, a[0] * a[2] * k + a[1] * q, a[1] * a[0] * k + a[2] * q, c + a[1] * a[1] * k, a[1] * a[2] * k - a[0] * q, a[2] * a[0] * k - a[1] * q, a[2] * a[1] * k + a[0] * q, c + a[2] * a[2] * k], b2))); }
            leg(spec, M, P['f' + S.toLowerCase()] ?? {}, S, che, ['hum', 'rad', 'mcp', 'fpaw'], put, at);
            leg(spec, M, P['h' + S.toLowerCase()] ?? {}, S, pel, ['fem', 'tib', 'mtt', 'hpaw'], put, at);
        }
        // hung: the whole dog turned about a point of hers, and that point held somewhere: { bone, p (on the standing body), at: [x, y, z], turn: [pitch, yaw, roll] }
        if (P.hang) { const h = P.hang, q = app(M[ID[h.bone]], spec.warp ? spec.warp(h.bone, h.p) : h.p), T = about(euler(arr(h.turn)), q, h.at); for (let i = 0; i < M.length; i++) M[i] = mul(T, M[i]); }
        M.slim = 1 - 0.0034 * st; return M;
    }
    // A leg of three bones and a paw. One number folds it (the joints of a dog's leg fold together); it is
    // found so that the leg is as long as the way to the foot, and then the whole leg turns to the foot.
    function leg(spec, M, L, S, trunk, [a, b, c, d], put, at) {
        const front = a === 'hum', s = S === 'R' ? 1 : -1; let par = trunk;
        if (front) { const p = at('scap', S); const c = L.sc ?? 0; par = put('scap', mul(trunk, about(euler([c, 0, (L.scr ?? 0) * s]), p, [p[0] + c * 8.5 * (spec.size ?? 1), p[1] + abs(c) * 3 * (spec.size ?? 1), p[2]]))); }   // the blade also slides on the ribs
        const r = [a, b, c, d].map((n) => at(n, S)), A = app(par, r[0]);
        const rest = [r[3][0] , r[3][1], r[3][2]], T = L.x === undefined ? null : [L.x, L.y ?? 0, (L.z ?? abs(r[3][2])) * s];
        // the foot's joint over the place it stands on, tipped by the paw
        const pw = L.paw ?? 0, hb = spec.paws?.[d] ?? r[3][1], G = T ? [T[0] - sin(pw) * hb * -1 * 0 + (-sin(pw)) * -hb * 0, T[1] + hb, T[2]] : null;
        const seg = [0, 1, 2].map((i) => [r[i + 1][0] - r[i][0], r[i + 1][1] - r[i][1]]), rot = (v, q) => [v[0] * cos(q) - v[1] * sin(q), v[0] * sin(q) + v[1] * cos(q)];
        // fold f: front leg: elbow closes (radius swings forward-up), wrist folds back by `bend`; hind leg: knee and hock close together
        const shape = (f) => (front ? [0, f, f - (L.bend ?? 0)] : [0, -f, -f + f * 0.92 + (L.bend ?? 0)]), end = (f) => { const q = shape(f); let x = 0, y = 0; for (let i = 0; i < 3; i++) { const v = rot(seg[i], q[i]); x += v[0]; y += v[1]; } return [x, y]; };
        let f = L.fold ?? 0, dir = 0, tilt = 0, long = 1;
        if (G) {
            const D = [G[0] - A[0], G[1] - A[1], G[2] - A[2]], z0 = r[3][2] - r[0][2], flat = hypot(D[0], D[1], D[2]), want = sqrt(max(1, flat * flat - z0 * z0));
            let lo = front ? -0.62 : -0.95, hi = front ? 2.3 : 1.75; const g = (q) => hypot(...end(q)); // longest at lo, shortest at hi
            for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; if (g(m) > want) lo = m; else hi = m; } f = (lo + hi) / 2; long = clamp(want / g(f), 1, 1.1);   // a leg at full stretch gives a little more
            const e = end(f); dir = atan2(D[1], D[0]) - atan2(e[1], e[0]); const rad = hypot(D[0], D[1]); tilt = atan2(D[2], rad) - atan2(z0, hypot(e[0], e[1]));
            // tilt sideways about the axis along the body that passes through the joint, in the leg's own plane
            const u = [D[0] / (rad || 1), D[1] / (rad || 1)]; L._u = u;
        } else dir = L.swing ?? 0;
        const q = shape(f), R1 = euler([dir]); let base = about(R1, r[0], A);
        if (G && abs(tilt) > 1e-4) { const u = L._u, n = [-u[1], u[0], 0], k = -tilt, cc = cos(k), ss = sin(k), kk = 1 - cc; // turn about n (in the dog's plane, across the leg)
            const Rn = [cc + n[0] * n[0] * kk, n[0] * n[1] * kk, n[1] * ss, n[1] * n[0] * kk, cc + n[1] * n[1] * kk, -n[0] * ss, -n[1] * ss, n[0] * ss, cc]; base = mul(about(Rn, A), base); }
        delete L._u;
        // the rest orientation of the trunk's roll and yaw is felt by the thigh only through its place: feet stay where they stand
        const far = (p, o) => p.map((v, i) => o[i] + (v - o[i]) * long), T0 = put(a, base), t1 = put(b, mul(T0, about(euler([q[1]]), r[1], far(r[1], r[0])))), t2 = put(c, mul(t1, about(euler([q[2] - q[1]]), r[2], far(r[2], r[1]))));
        const yawP = L.toe ?? 0, foot = app(t2, far(r[3], r[2])); put(d, about(euler([pw, yawP * s, 0]), r[3], foot));
    }

    // Skin points (dual quaternions: a joint that folds keeps its flesh) → { p, n }
    function quat(M) {
        const [a, b, c, d, e, f, g, h, i, x, y, z] = M, t = a + e + i; let w, X, Y, Z;
        if (t > 0) { const s = sqrt(t + 1) * 2; w = s / 4; X = (h - f) / s; Y = (c - g) / s; Z = (d - b) / s; } else if (a > e && a > i) { const s = sqrt(1 + a - e - i) * 2; w = (h - f) / s; X = s / 4; Y = (b + d) / s; Z = (c + g) / s; } else if (e > i) { const s = sqrt(1 + e - a - i) * 2; w = (c - g) / s; X = (b + d) / s; Y = s / 4; Z = (f + h) / s; } else { const s = sqrt(1 + i - a - e) * 2; w = (d - b) / s; X = (c + g) / s; Y = (f + h) / s; Z = s / 4; }
        return [w, X, Y, Z, -0.5 * (x * X + y * Y + z * Z), 0.5 * (x * w + y * Z - z * Y), 0.5 * (-x * Z + y * w + z * X), 0.5 * (x * Y - y * X + z * w)];
    }
    function skin(mesh, M, out = {}) {
        const n = mesh.p.length / 3, p = out.p ?? new Float32Array(n * 3), nn = out.n ?? new Float32Array(n * 3), Q = new Float64Array(M.length * 8); M.forEach((m, i) => { const q = quat(m); for (let j = 0; j < 8; j++) Q[i * 8 + j] = q[j]; });
        const { bi, bw } = mesh, P = mesh.q ?? mesh.p, No = mesh.qn ?? mesh.n, slim = M.slim ?? 1, sq = abs(slim - 1) > 1e-3; if (sq && !mesh.trunk) { mesh.trunk = new Float32Array(n); for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) if (bi[i * 4 + k] < 3) mesh.trunk[i] += bw[i * 4 + k]; let ty = 0, tw = 0; if (mesh.q) for (let i = 0; i < n; i++) { ty += P[i * 3 + 1] * mesh.trunk[i]; tw += mesh.trunk[i]; } mesh.mid = tw ? ty / tw : 140; } const mid = mesh.mid ?? 140; // the trunk swells about its own middle: a puppy's is far lower than hers
        for (let i = 0; i < n; i++) {
            let w = 0, x = 0, y = 0, z = 0, dw = 0, dx = 0, dy = 0, dz = 0; const f = bi[i * 4] * 8;
            for (let k = 0; k < 4; k++) { let a = bw[i * 4 + k]; if (a <= 0) continue; const b = bi[i * 4 + k] * 8; if (Q[b] * Q[f] + Q[b + 1] * Q[f + 1] + Q[b + 2] * Q[f + 2] + Q[b + 3] * Q[f + 3] < 0) a = -a; w += a * Q[b]; x += a * Q[b + 1]; y += a * Q[b + 2]; z += a * Q[b + 3]; dw += a * Q[b + 4]; dx += a * Q[b + 5]; dy += a * Q[b + 6]; dz += a * Q[b + 7]; }
            const l = 1 / sqrt(w * w + x * x + y * y + z * z); w *= l; x *= l; y *= l; z *= l; dw *= l; dx *= l; dy *= l; dz *= l;
            const thin = sq ? 1 + (slim - 1) * mesh.trunk[i] : 1, vx = P[i * 3], vy = mid + (P[i * 3 + 1] - mid) * thin, vz = P[i * 3 + 2] * thin, cx = y * vz - z * vy + w * vx, cy = z * vx - x * vz + w * vy, cz = x * vy - y * vx + w * vz;
            p[i * 3] = vx + 2 * (y * cz - z * cy) + 2 * (w * dx - dw * x + y * dz - z * dy); p[i * 3 + 1] = vy + 2 * (z * cx - x * cz) + 2 * (w * dy - dw * y + z * dx - x * dz); p[i * 3 + 2] = vz + 2 * (x * cy - y * cx) + 2 * (w * dz - dw * z + x * dy - y * dx);
            const a = No[i * 3], b = No[i * 3 + 1], c = No[i * 3 + 2], ex = y * c - z * b + w * a, ey = z * a - x * c + w * b, ez = x * b - y * a + w * c;
            nn[i * 3] = a + 2 * (y * ez - z * ey); nn[i * 3 + 1] = b + 2 * (z * ex - x * ez); nn[i * 3 + 2] = c + 2 * (x * ey - y * ex);
        }
        return { p, n: nn };
    }
    // Two poses mixed, number by number.
    function mix(A, B, t) {
        if (A === undefined) return B; if (B === undefined) return A;
        if (typeof A === 'number' && typeof B === 'number') return A + (B - A) * t;
        if (Array.isArray(A) || Array.isArray(B)) { const a = arr(A), b = arr(B), n = max(a.length, b.length), o = []; for (let i = 0; i < n; i++) o.push(mix(a[i] ?? (Array.isArray(b[i]) ? [] : 0), b[i] ?? (Array.isArray(a[i]) ? [] : 0), t)); return o; }
        if (typeof A === 'number') A = [A]; const o = {}; for (const k of new Set([...Object.keys(A), ...Object.keys(B)])) o[k] = mix(A[k], B[k], t); return o;
    }
    // A cycle of poses at u (0..1), through all of them with a smooth hand (Catmull-Rom, closed).
    function cycle(list, u) {
        const n = list.length, f = ((u % 1) + 1) % 1 * n, i = f | 0, t = f - i, P = (k) => list[(k + n) % n], t2 = t * t, t3 = t2 * t, w = [-0.5 * t + t2 - 0.5 * t3, 1 - 2.5 * t2 + 1.5 * t3, 0.5 * t + 2 * t2 - 1.5 * t3, -0.5 * t2 + 0.5 * t3];
        return blend([P(i - 1), P(i), P(i + 1), P(i + 2)], w);
    }
    function blend(L, w) {
        const v = L.filter((q) => q !== undefined); if (!v.length) return undefined;
        if (typeof v[0] === 'number') return L.reduce((a, q, i) => a + (q ?? 0) * w[i], 0);
        if (Array.isArray(v[0])) { const n = max(...v.map((q) => q.length)), o = []; for (let i = 0; i < n; i++) o.push(blend(L.map((q) => q?.[i] ?? (Array.isArray(v[0][i]) ? [] : 0)), w)); return o; }
        const o = {}; for (const k of new Set(v.flatMap((q) => Object.keys(q)))) o[k] = blend(L.map((q) => q?.[k]), w); return o;
    }
    return { bones, skin, mix, cycle, blend, euler, mul, app, about, inv };
})();
