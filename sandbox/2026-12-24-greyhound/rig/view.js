// A posed body seen by a camera: the buffers every paint works from.
//
// camera: { x, y, z, yaw, pitch, f, cx, cy } a real lens in the world's units, looking down −z at yaw 0;
//         cx, cy is where its axis meets the picture. Camera.side(k, x, y) is a flat view (no perspective).
const View = (() => {
    const { min, max, abs, hypot, sqrt, floor, ceil, sin, cos } = Math, clamp = Body.clamp;
    // → a function (point) → [picture x, picture y, depth], and the turn of the normals
    function camera(o) {
        const cy = cos(o.yaw ?? 0), sy = sin(o.yaw ?? 0), cp = cos(o.pitch ?? 0), sp = sin(o.pitch ?? 0), R = [cy, 0, -sy, sy * sp, cp, cy * sp, sy * cp, -sp, cy * cp];   // rows: right, up, towards us
        const E = [o.x ?? 0, o.y ?? 0, o.z ?? 0], f = o.f ?? 1350, X = o.cx ?? 800, Y = o.cy ?? 450;
        return { R, E, f, X, Y, flat: 0, at: (x, y, z) => { const a = x - E[0], b = y - E[1], c = z - E[2], d = -(R[6] * a + R[7] * b + R[8] * c); return [X + f * (R[0] * a + R[1] * b + R[2] * c) / d, Y - f * (R[3] * a + R[4] * b + R[5] * c) / d, d]; } };
    }
    // a flat view: k picture units per unit, turned by yaw (0 her right side, −π/2 … from the front) and pitch
    function flat(o = {}) {
        const cy = cos(o.yaw ?? 0), sy = sin(o.yaw ?? 0), cp = cos(o.pitch ?? 0), sp = sin(o.pitch ?? 0), R = [cy, 0, -sy, sy * sp, cp, cy * sp, sy * cp, -sp, cy * cp], k = o.k ?? 1, C = o.at ?? [195, 0, 0], X = o.x ?? 0, Y = o.y ?? 0;
        return { R, E: C, f: k, X, Y, flat: 1, at: (x, y, z) => { const a = x - C[0], b = y - C[1], c = z - C[2]; return [X + k * (R[0] * a + R[1] * b + R[2] * c), Y - k * (R[3] * a + R[4] * b + R[5] * c), 4000 - (R[6] * a + R[7] * b + R[8] * c)]; } };
    }
    // Lists of triangles into buffers. meshes: [{ p, n, t, rest, piece }] already in the world. s: buffer px per picture unit.
    function raster(meshes, cam, s, o = {}) {
        const S = meshes.map((m) => { const n = m.p.length / 3, q = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = cam.at(m.p[i * 3], m.p[i * 3 + 1], m.p[i * 3 + 2]); q[i * 3] = a[0]; q[i * 3 + 1] = a[1]; q[i * 3 + 2] = a[2]; } return q; });
        let [x0, y0, x1, y1] = [1e9, 1e9, -1e9, -1e9]; const near = o.near ?? 2; for (const q of S) for (let i = 0; i < q.length; i += 3) if (q[i + 2] > near) { x0 = min(x0, q[i]); x1 = max(x1, q[i]); y0 = min(y0, q[i + 1]); y1 = max(y1, q[i + 1]); }
        const pad = o.pad ?? 3; x0 -= pad; y0 -= pad; x1 += pad; y1 += pad; if (o.clip) { x0 = max(x0, o.clip[0]); y0 = max(y0, o.clip[1]); x1 = min(x1, o.clip[2]); y1 = min(y1, o.clip[3]); } if (!(x1 > x0 && y1 > y0)) return null;
        x0 = floor(x0 * s) / s; y0 = floor(y0 * s) / s; const w = ceil((x1 - x0) * s), h = ceil((y1 - y0) * s), n = w * h, Z = new Float32Array(n), T = new Int32Array(n).fill(-1), M = new Uint8Array(n), U = new Float32Array(n), V = new Float32Array(n);   // Z holds 1/depth
        meshes.forEach((m, mi) => { const q = S[mi], t = m.t;
            for (let k = 0; k < t.length; k += 3) {
                const a = t[k] * 3, b = t[k + 1] * 3, c = t[k + 2] * 3; if (q[a + 2] < near || q[b + 2] < near || q[c + 2] < near) continue;
                const ax = (q[a] - x0) * s, ay = (q[a + 1] - y0) * s, bx = (q[b] - x0) * s, by = (q[b + 1] - y0) * s, cx = (q[c] - x0) * s, cy = (q[c + 1] - y0) * s, D = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay); if (abs(D) < 1e-9) continue;
                const X0 = max(0, ceil(min(ax, bx, cx) - 0.5)), X1 = min(w - 1, floor(max(ax, bx, cx) - 0.5)), Y0 = max(0, ceil(min(ay, by, cy) - 0.5)), Y1 = min(h - 1, floor(max(ay, by, cy) - 0.5)); if (X0 > X1 || Y0 > Y1) continue;
                const za = 1 / q[a + 2], zb = 1 / q[b + 2], zc = 1 / q[c + 2], iD = 1 / D;
                for (let y = Y0; y <= Y1; y++) for (let x = X0, i = y * w + X0; x <= X1; x++, i++) { const px = x + 0.5 - ax, py = y + 0.5 - ay, v = (px * (cy - ay) - (cx - ax) * py) * iD, u = ((bx - ax) * py - px * (by - ay)) * iD; if (v < -1e-6 || u < -1e-6 || v + u > 1.000001) continue; const z = za + (zb - za) * v + (zc - za) * u; if (z > Z[i]) { Z[i] = z; T[i] = k; M[i] = mi; U[i] = v; V[i] = u; } }
            }
        });
        return { x0, y0, w, h, s, Z, T, M, U, V, meshes, cam, S };
    }
    // Values of the skin at a covered pixel: corners' values mixed as the eye sees them (perspective).
    function sample(r, i, get, n, out) {
        const m = r.meshes[r.M[i]], k = r.T[i], q = r.S[r.M[i]], a = m.t[k], b = m.t[k + 1], c = m.t[k + 2], v = r.U[i], u = r.V[i], wa = (1 - u - v) / q[a * 3 + 2], wb = v / q[b * 3 + 2], wc = u / q[c * 3 + 2], l = 1 / (wa + wb + wc), A = get(m);
        for (let j = 0; j < n; j++) out[j] = (A[a * n + j] * wa + A[b * n + j] * wb + A[c * n + j] * wc) * l; return out;
    }
    return { camera, flat, raster, sample };
})();
