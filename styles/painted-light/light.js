// Painted Light style kit: classic 2D drawing with light painted into its volume.
//
// A piece is DRAWN (a flat silhouette with its own colour, thin self-coloured lines, a few
// painted folds) and then LIT: the kit blows a balloon under every silhouette, writes it in a
// geometry buffer (colour, normal, depth), and one lighting pass paints all of them together:
// lamps with a place in the scene, their cast shadows, a cold sky, a rim of back light, the
// red that light leaves at the edge of a shadow on skin, and the sprayed grain that gives an
// airbrushed gradient its tooth. Meshes (a locomotive) go into the same buffer, so a thing
// built in 3D and a thing drawn by hand are lit by the same lamp.
// Global: PaintedLight.
//
//   const L = PaintedLight.make(env)
//   L.begin()
//   L.piece(key, spec, place)     spec is built once per key: see «piece» below
//   L.mesh(mesh, camera, look)    PaintedLight.Mesh, PaintedLight.camera
//   L.render(g, { frame, lamps, sky, rim, fog, … , over })
//
// Space: x, y are logical units (y down), z grows TOWARDS the viewer, in the same units.
const PaintedLight = (() => {
    const HEAD = `#version 300 es
precision highp float;
precision highp int;
`;
    const HASH = `
uint hu(uint x) { x ^= x >> 16; x *= 0x7feb352dU; x ^= x >> 15; x *= 0x846ca68bU; x ^= x >> 16; return x; }
float hash(ivec2 i) { return float(hu(uint(i.x) * 0x9E3779B9U ^ hu(uint(i.y) + 0x7F4A7C15U)) >> 8) * (1.0 / 16777216.0); }
float hash(vec2 p) { return hash(ivec2(floor(p))); }
float noise(vec2 x) { vec2 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
float fbm(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { s += a * noise(p); p = p * 2.03 + 17.3; a *= 0.5; } return s; }
vec3 lin(vec3 c) { return pow(max(c, 0.0), vec3(2.2)); }
`;
    // --- geometry buffer: A colour (linear) · N normal · M z, flesh, gloss · K glow, distance (far).
    // Every attachment blends with its own alpha, so the alpha of all four is coverage.
    const PIECE_VS = `#version 300 es
in vec2 p; uniform vec4 uBox; uniform mat3 uM; uniform vec2 uLog; out vec2 vT;
void main() { vT = p; vec2 q = (uM * vec3(uBox.xy + p * uBox.zw, 1.0)).xy; gl_Position = vec4(q.x / uLog.x * 2.0 - 1.0, 1.0 - q.y / uLog.y * 2.0, 0.0, 1.0); }
`;
    const PIECE_FS = HEAD + `
uniform sampler2D uC, uG; uniform mat3 uM; uniform float uZ, uFlat, uH, uAlpha; uniform vec3 uN; uniform vec2 uZS; uniform vec4 uMat; uniform vec4 uBox; uniform float uUseN, uGhost; uniform vec4 uFarY;
in vec2 vT; layout(location = 0) out vec4 A; layout(location = 1) out vec4 N; layout(location = 2) out vec4 M; layout(location = 3) out vec4 K;
void main() {
  vec4 c = texture(uC, vT); float a = c.a * uAlpha; if (a < 0.002) discard;
  vec3 col = pow(c.rgb / max(c.a, 1e-3), vec3(2.2));
  vec4 g = texture(uG, vT);
  // g.xy is minus half the gradient of the balloon u, g.z its height sqrt(u), both in units
  vec3 n = normalize(vec3(g.xy, g.z + uFlat));
  if (uUseN > 0.5) n = normalize(uN + vec3(g.xy, 0.0));
  vec2 r = mat2(uM) * n.xy; float s = length(mat2(uM) * vec2(1.0, 0.0)); r /= max(s, 1e-3);
  n = normalize(vec3(r, n.z));
  vec2 q = uBox.xy + vT * uBox.zw;
  float z = uZ + g.z * uH + dot(q, uZS);
  float far = uMat.z; if (uFarY.z != uFarY.x) far = mix(uFarY.y, uFarY.w, smoothstep(0.0, 1.0, (q.y - uFarY.x) / (uFarY.z - uFarY.x)));
  A = vec4(col * a, a); N = vec4(n * a, a); M = vec4(z, uMat.xy, 1.0) * a; K = vec4(uMat.w, far, uGhost, 1.0) * a;
}
`;
    const MESH_VS = `#version 300 es
in vec3 p; in vec3 n; in vec3 c; in vec2 m; uniform mat4 uView; uniform vec4 uCam; uniform vec2 uLog; uniform vec4 uZ; out vec3 vN, vC, vW; out vec2 vM; out float vD;
void main() { vec3 v = (uView * vec4(p, 1.0)).xyz; float d = -v.z; vec2 s = vec2(uCam.x + v.x * uCam.z / d, uCam.y - v.y * uCam.z / d);
  vN = mat3(uView) * n; vC = c; vM = m; vW = p; vD = d;
  float x = s.x / uLog.x * 2.0 - 1.0, y = 1.0 - s.y / uLog.y * 2.0; float near = 0.5, far = 400.0; float zc = (far + near) / (far - near) - 2.0 * far * near / ((far - near) * d);
  gl_Position = vec4(x * d, y * d, zc * d, d); }
`;
    const MESH_FS = HEAD + HASH + `
uniform vec4 uZ; uniform vec2 uDist; uniform vec4 uSnow; uniform vec3 uSnowC;
in vec3 vN, vC, vW; in vec2 vM; in float vD;
layout(location = 0) out vec4 A; layout(location = 1) out vec4 N; layout(location = 2) out vec4 M; layout(location = 3) out vec4 K;
in vec3 dummy;
void main() {
}
`.replace('in vec3 dummy;\n', '').replace('void main() {\n}', `uniform mat4 uView;
void main() {
  vec3 n = normalize(vN); vec3 w = normalize(transpose(mat3(uView)) * n);
  float up = w.y + (noise(vW.xz * uSnow.y + vW.y * 1.7) - 0.5) * uSnow.z + (hash(gl_FragCoord.xy) - 0.5) * 0.12;
  float sn = smoothstep(uSnow.x - 0.05, uSnow.x + 0.05, up) * uSnow.w * step(vM.y, 0.5);
  vec3 c = mix(pow(vC, vec3(2.2)), pow(uSnowC, vec3(2.2)), sn);
  A = vec4(c, 1.0); N = vec4(n.x, -n.y, n.z, 1.0); M = vec4(uZ.x - vD * uZ.y, 0.0, vM.x, 1.0); K = vec4(vM.y * (1.0 - sn), smoothstep(uDist.x, uDist.y, vD), 0.0, 1.0);
}`);
    const FULL_VS = `#version 300 es
in vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }
`;
    const COPY = HEAD + `uniform sampler2D uA, uN, uM, uK; uniform vec2 uRes; layout(location = 0) out vec4 A; layout(location = 1) out vec4 N; layout(location = 2) out vec4 M; layout(location = 3) out vec4 K;
void main() { vec2 q = gl_FragCoord.xy / uRes; A = texture(uA, q); N = texture(uN, q); M = texture(uM, q); K = texture(uK, q); }
`;
    // --- shadows of the lamps: a march through the depth buffer, at half size, then blurred
    const SHADOW = HEAD + HASH + `
uniform sampler2D uM, uK; uniform vec2 uRes, uLog; uniform vec4 uLamp[2]; uniform vec2 uSh[2]; uniform float uFrame; out vec4 o;
float zAt(vec2 q) { return texture(uM, vec2(q.x / uLog.x, 1.0 - q.y / uLog.y)).x; }
void main() {
  vec2 q = vec2(gl_FragCoord.x / uRes.x, 1.0 - gl_FragCoord.y / uRes.y) * uLog; float z = zAt(q); vec2 res = vec2(1.0);
  float j = hash(gl_FragCoord.xy);
  for (int l = 0; l < 2; l++) {
    if (uSh[l].x <= 0.0) continue;
    vec3 P = vec3(q, z), d = uLamp[l].xyz - P; float occ = 0.0; const float n = 40.0;
    for (float i = 0.0; i < n; i++) { float s = (i + j) / n; s = s * s * 0.97 + 0.006; vec3 r = P + d * s;
      float zs = zAt(r.xy); float gh = texture(uK, vec2(r.x / uLog.x, 1.0 - r.y / uLog.y)).z; float h = zs - r.z - gh * 1e4; float bias = 3.0 + 14.0 * s;
      occ = max(occ, smoothstep(bias, bias + 5.0, h) * (1.0 - smoothstep(uSh[l].y, uSh[l].y * 1.6, h))); }
    res[l] = 1.0 - occ * uSh[l].x;
  }
  o = vec4(res, 0.0, 1.0);
}
`;
    const BLUR = HEAD + `uniform sampler2D uT, uM; uniform vec2 uRes, uD; uniform float uR; out vec4 o;
void main() { vec2 q = gl_FragCoord.xy / uRes; float z = texture(uM, q).x; vec4 s = vec4(0.0); float w = 0.0;
  for (float i = -6.0; i <= 6.0; i++) { vec2 u = q + uD * i * uR; float k = exp(-i * i / 14.0) * exp(-abs(texture(uM, u).x - z) / 26.0); s += texture(uT, u) * k; w += k; } o = s / w; }
`;
    const LIGHT = HEAD + HASH + `
uniform sampler2D uA, uN, uM, uK, uS; uniform vec2 uRes, uLog; uniform float uFrame, uSpray;
uniform vec4 uLamp[2]; uniform vec4 uLampC[2]; uniform vec4 uLampK[2];
uniform vec3 uSkyHi, uSkyLo, uFogC, uFogG; uniform vec4 uRimD; uniform vec3 uRimC; uniform vec4 uFogP; uniform vec4 uGlow[4]; uniform vec4 uGlowC[4]; uniform vec4 uBeam; uniform vec4 uBeamK; uniform vec3 uBeamC;
out vec4 o;
void main() {
  vec2 uv = gl_FragCoord.xy / uRes; vec2 q = vec2(uv.x, 1.0 - uv.y) * uLog;
  vec4 A = texture(uA, uv); vec4 Nn = texture(uN, uv), M = texture(uM, uv); vec2 k2 = texture(uK, uv).xy; float glow = k2.x;
  vec3 a = A.rgb; vec3 n = normalize(Nn.xyz + vec3(0.0, 0.0, 1e-4)); float z = M.x, flesh = M.y, gloss = M.z, far = k2.y;
  // tooth of the spray gun: two sizes of grain, only felt where light turns
  vec2 gp = q * 1.9; float gr = (hash(gp) + hash(gp * 0.53 + 7.0) - 1.0) * uSpray * (1.0 - 0.45 * min(flesh, 1.0)); float gl2 = (noise(q * 0.09) - 0.5) * 0.10;
  a *= 0.965 + 0.07 * fbm(q * vec2(0.055, 0.045)) + gr * 0.045;
  float up = 0.5 - 0.5 * n.y; vec3 c = a * mix(uSkyLo, uSkyHi, smoothstep(0.15, 1.0, up + gr * 0.18)) * (0.72 + 0.28 * n.z); c += a * vec3(0.075, 0.022, 0.018) * flesh; 
  // the shadows are half size: take only the neighbours that lie at this pixel's depth
  vec2 sh = vec2(0.0); { vec2 hs = floor(uRes * 0.5), st = uv * hs - 0.5, b0 = floor(st), f = st - b0; float w = 1e-4; sh = texture(uS, uv).xy * w; for (int j = 0; j < 2; j++) for (int i = 0; i < 2; i++) { vec2 e = vec2(i, j), tq = (b0 + e + 0.5) / hs; float k = (i == 0 ? 1.0 - f.x : f.x) * (j == 0 ? 1.0 - f.y : f.y) * exp(-abs(texture(uM, tq).x - z) / 14.0) + 1e-5; sh += texture(uS, tq).xy * k; w += k; } sh /= w; }
  for (int l = 0; l < 2; l++) {
    vec3 d = uLamp[l].xyz - vec3(q, z); float D = length(d); vec3 ld = d / D; float at = 1.0 / (1.0 + pow(D / uLamp[l].w, uLampK[l].y));
    float nl = dot(n, ld) + gr * 0.42 + gl2; float so = uLampK[l].x; float k = smoothstep(-so, 1.0, nl); k = k * (0.55 + 0.45 * k);
    float s = mix(1.0, smoothstep(0.12, 0.88, sh[l] + gr * 0.4), 1.0);
    vec3 lc = uLampC[l].rgb * at * (1.0 - far * uLampK[l].z);
    c += a * lc * k * s;
    float band = exp(-pow((nl - 0.08) / 0.30, 2.0)) * flesh; c += a * lc * band * vec3(0.36, 0.05, 0.015) * mix(0.35, 1.0, s);
    vec3 hv = normalize(ld + vec3(0.0, 0.0, 1.0)); float sp = pow(max(dot(n, hv), 0.0), 38.0) * gloss; c += lc * sp * s * 0.9;
  }
  float e = 1.0 - n.z; float rf = smoothstep(0.42, 0.95, e + gr * 0.25) * smoothstep(0.05, 0.75, dot(normalize(n.xy + 1e-4), uRimD.xy)); c += (a * 0.75 + 0.06) * uRimC * rf * uRimD.z * (1.0 - far * 0.8);
  c += a * glow;
  // air: colour of distance, warmed round the lamps
  float g2 = exp(-pow(length((q - uFogP.xy) / vec2(uFogP.z, uFogP.w)), 1.4)); vec3 fc = mix(uFogC, uFogG, g2);
  float air = far * (0.985 + 0.03 * (fbm(q * vec2(0.006, 0.011) + 3.0) - 0.5)); c = mix(c, fc * (1.0 + gr * 0.10), clamp(air, 0.0, 1.0));
  for (int i = 0; i < 4; i++) { float r = length(q - uGlow[i].xy) / uGlow[i].z; c += uGlowC[i].rgb * (exp(-r * r * 1.2) * 0.55 + 0.45 / (1.0 + r * r * r * 5.0)) * uGlow[i].w * (1.0 + gr * 0.18) * (0.9 + 0.2 * fbm(q * 0.012 + float(i) * 9.0)); }
  // a beam: from uBeam.xy along uBeam.zw, opening
  { vec2 d = q - uBeam.xy; float t = dot(d, uBeam.zw); float w = abs(d.x * uBeam.w - d.y * uBeam.z); float wd = uBeamK.x + max(t, 0.0) * uBeamK.y; float b = exp(-pow(w / wd, 2.0) * 1.6) * smoothstep(-8.0, 30.0, t) * exp(-max(t, 0.0) / uBeamK.z) * uBeamK.w; b *= 0.75 + 0.5 * fbm(q * vec2(0.010, 0.016) + vec2(-uFrame * 0.05, 0.0)); c += uBeamC * b * (1.0 + gr * 0.2); }
  o = vec4(max(c, 0.0), 1.0);
}
`;
    const DOWN = HEAD + `uniform sampler2D uT; uniform vec2 uRes, uTx; out vec4 o;
void main() { vec2 q = gl_FragCoord.xy / uRes; o = (texture(uT, q) * 4.0 + texture(uT, q + uTx * vec2(-1, -1)) + texture(uT, q + uTx * vec2(1, -1)) + texture(uT, q + uTx * vec2(-1, 1)) + texture(uT, q + uTx)) / 8.0; }
`;
    const UP = HEAD + `uniform sampler2D uT, uB; uniform vec2 uRes, uTx; uniform float uW; out vec4 o;
void main() { vec2 q = gl_FragCoord.xy / uRes; vec4 s = vec4(0.0); for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) s += texture(uB, q + uTx * vec2(x, y)) * (x == 0 ? 2.0 : 1.0) * (y == 0 ? 2.0 : 1.0); o = texture(uT, q) * uW + s / 16.0; }
`;
    const FINAL = HEAD + HASH + `
uniform sampler2D uC, uB, uO; uniform vec2 uRes, uLog; uniform float uFrame, uBloom, uExp, uVig, uGrain, uSat, uHasO; uniform vec3 uLift; out vec4 o;
void main() { vec2 uv = gl_FragCoord.xy / uRes; vec3 c = texture(uC, uv).rgb + texture(uB, uv).rgb * uBloom;
  if (uHasO > 0.5) { vec4 v = texture(uO, uv); c = c * (1.0 - v.a) + pow(v.rgb / max(v.a, 1e-3), vec3(2.2)) * v.a * 1.25; }
  vec2 d = uv - 0.5; c *= 1.0 - uVig * smoothstep(0.12, 0.62, dot(d, d) * 1.7); c *= uExp;
  // a soft shoulder that keeps the hue of a lamp instead of burning it to white at once
  // (half of it per channel, so that fire goes from red to amber to cream, never to pink)
  float m = max(c.r, max(c.g, c.b)); float t = 1.0 - exp(-m); vec3 pc = 1.0 - exp(-c); c = mix(c * t / max(m, 1e-5), pc, 0.65); c = mix(c, vec3(t), smoothstep(0.97, 1.0, t) * 0.35);
  float y = dot(c, vec3(0.2126, 0.7152, 0.0722)); c = mix(vec3(y), c, uSat); c = pow(max(c, 0.0), vec3(1.0 / 2.2)); c += uLift * (1.0 - c);
  vec2 q = vec2(uv.x, 1.0 - uv.y) * uLog; c += (hash(q * 1.25 + uFrame * 13.0) - 0.5) * uGrain; o = vec4(c, 1.0); }
`;

    // --- the balloon: solve ∇²u = −4 inside the mask (a circle gives exactly a sphere) -------
    function balloon(mask, w, h) {
        let u = new Float32Array(w * h);
        const lv = [];
        for (let s = 8; s >= 1; s >>= 1) if (Math.min(w, h) / s >= 5) lv.push(s);
        let prev = null;
        for (const s of lv) {
            const W = Math.ceil(w / s), H = Math.ceil(h / s), m = new Uint8Array(W * H), v = new Float32Array(W * H);
            for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) m[y * W + x] = mask[Math.min(h - 1, y * s + (s >> 1)) * w + Math.min(w - 1, x * s + (s >> 1))] > 0.5 ? 1 : 0;
            if (prev) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) v[y * W + x] = m[y * W + x] ? prev.v[Math.min(prev.H - 1, y >> 1) * prev.W + Math.min(prev.W - 1, x >> 1)] : 0;
            const f = 4 * s * s, om = 1.82, it = s === 1 ? 46 : 60;
            for (let k = 0; k < it; k++) for (let par = 0; par < 2; par++) for (let y = 0; y < H; y++) for (let x = (y + par) & 1; x < W; x += 2) {
                const i = y * W + x; if (!m[i]) continue;
                const l = x ? v[i - 1] : 0, r = x < W - 1 ? v[i + 1] : 0, t = y ? v[i - W] : 0, b = y < H - 1 ? v[i + W] : 0;
                v[i] += om * ((l + r + t + b + f) / 4 - v[i]);
            }
            prev = { v, W, H };
        }
        if (prev && prev.W === w) u = prev.v;
        return u;
    }
    const box3 = (a, w, h, n) => { let s = a; for (let k = 0; k < n; k++) { const o = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const l = x ? x - 1 : 0, r = x < w - 1 ? x + 1 : x, t = y ? y - 1 : 0, b = y < h - 1 ? y + 1 : y; o[y * w + x] = (s[y * w + x] * 4 + s[y * w + l] * 2 + s[y * w + r] * 2 + s[t * w + x] * 2 + s[b * w + x] * 2 + s[t * w + l] + s[t * w + r] + s[b * w + l] + s[b * w + r]) / 16; } s = o; } return s; };

    // --- drawing helpers --------------------------------------------------------------------
    // a closed or open contour through points; [x, y, 1] is a corner, the rest are smooth
    function trace(c, pts, closed = true, ten = 0.5) {
        const n = pts.length, at = (i) => pts[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
        c.moveTo(pts[0][0], pts[0][1]);
        for (let i = 0; i < (closed ? n : n - 1); i++) {
            const a = at(i - 1), b = at(i), d = at(i + 1), e = at(i + 2), k = ten / 3 * 2;
            const L = Math.hypot(d[0] - b[0], d[1] - b[1]);
            const tan = (p, q, r) => { if (q[2]) return null; const tx = r[0] - p[0], ty = r[1] - p[1], l = Math.hypot(tx, ty) || 1; return [tx / l, ty / l]; };
            const t1 = tan(a, b, d), t2 = tan(b, d, e);
            const c1 = t1 ? [b[0] + t1[0] * L * k, b[1] + t1[1] * L * k] : [b[0] + (d[0] - b[0]) * 0.33, b[1] + (d[1] - b[1]) * 0.33];
            const c2 = t2 ? [d[0] - t2[0] * L * k, d[1] - t2[1] * L * k] : [d[0] - (d[0] - b[0]) * 0.33, d[1] - (d[1] - b[1]) * 0.33];
            c.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], d[0], d[1]);
        }
        if (closed) c.closePath();
        return c;
    }
    const path = (pts, closed = true, ten = 0.5) => trace(new Path2D(), pts, closed, ten);
    // a tapered line: thin at its ends, w at its fattest (at m, 0..1)
    function taper(c, pts, w, col, m = 0.5, ends = 0.12) {
        const P = [], n = pts.length - 1, at = (i) => pts[Math.max(0, Math.min(n, i))];
        for (let i = 0; i < n; i++) for (let s = 0; s < 12; s++) { const t = s / 12, a = at(i - 1), b = at(i), d = at(i + 1), e = at(i + 2), f = (j) => 0.5 * (2 * b[j] + (d[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * d[j] - e[j]) * t * t + (3 * b[j] - a[j] - 3 * d[j] + e[j]) * t * t * t); P.push([f(0), f(1)]); }
        P.push(pts[n].slice(0, 2));
        const L = [], R = [], N = P.length - 1;
        for (let i = 0; i <= N; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(N, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = i / N, k = t < m ? Math.sin((t / m) * Math.PI / 2) : Math.sin(((1 - t) / (1 - m)) * Math.PI / 2), r = w / 2 * (ends + (1 - ends) * k); L.push([P[i][0] - (b[1] - a[1]) / l * r, P[i][1] + (b[0] - a[0]) / l * r]); R.push([P[i][0] + (b[1] - a[1]) / l * r, P[i][1] - (b[0] - a[0]) / l * r]); }
        c.beginPath(); L.concat(R.reverse()).forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fillStyle = col; c.fill();
    }
    // a soft airbrush stain; `soft` strokes for folds
    function puff(c, x, y, r, col, a = 1, sy = 1, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(1, sy); const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, col); g.addColorStop(1, col + '00'); c.globalAlpha *= a; c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.restore(); }
    function soft(c, pts, w, col, blur, a = 1) { c.save(); c.filter = `blur(${blur * c.getTransform().a}px)`; c.globalAlpha *= a; taper(c, pts, w, col, 0.45, 0.1); c.restore(); }
    // sprayed dots: density falls along a direction or from a place (d(x, y) in 0..1)
    function spray(c, rnd, box, n, col, d, r0 = 0.5, r1 = 1.4) { c.fillStyle = col; for (let i = 0; i < n; i++) { const x = box[0] + rnd() * box[2], y = box[1] + rnd() * box[3]; if (rnd() < d(x, y)) { c.beginPath(); c.arc(x, y, r0 + (r1 - r0) * rnd() ** 2, 0, 7); c.fill(); } } }

    // --- meshes ------------------------------------------------------------------------------
    // triangles with a colour, a glow (light of its own) and a gloss; y up, metres
    class Mesh {
        constructor() { this.v = []; this.gloss = 0.2; this.glow = 0; this.col = [1, 1, 1]; }
        paint(hex, o = {}) { this.col = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255); this.gloss = o.gloss ?? 0.2; this.glow = o.glow ?? 0; return this; }
        tri(a, b, c, na, nb, nc) { if (!na) { const u = b.map((v, i) => v - a[i]), w = c.map((v, i) => v - a[i]); const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n) || 1; na = nb = nc = n.map((v) => v / l); } for (const [p, n] of [[a, na], [b, nb], [c, nc]]) this.v.push(...p, ...n, ...this.col, this.gloss, this.glow); return this; }
        quad(a, b, c, d, n) { return this.tri(a, b, c, n, n, n).tri(a, c, d, n, n, n); }
        box(x0, y0, z0, x1, y1, z1) { const p = (i) => [i & 1 ? x1 : x0, i & 2 ? y1 : y0, i & 4 ? z1 : z0]; for (const [a, b, c, d, n] of [[4, 5, 7, 6, [0, 0, 1]], [1, 0, 2, 3, [0, 0, -1]], [5, 1, 3, 7, [1, 0, 0]], [0, 4, 6, 2, [-1, 0, 0]], [6, 7, 3, 2, [0, 1, 0]], [0, 1, 5, 4, [0, -1, 0]]]) this.quad(p(a), p(b), p(c), p(d), n); return this; }
        // a solid of revolution round the segment a→b: profile [[t (0..1), r], …]
        turn(a, b, prof, seg = 40, arc = [0, 1]) {
            const ax = b.map((v, i) => v - a[i]), L = Math.hypot(...ax), d = ax.map((v) => v / L), t = Math.abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
            const cr = (u, w) => [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
            let e = cr(d, t); const le = Math.hypot(...e); e = e.map((v) => v / le); const f = cr(d, e);
            const pt = (k, r, th) => a.map((v, i) => v + ax[i] * k + (e[i] * Math.cos(th) + f[i] * Math.sin(th)) * r);
            for (let j = 0; j < prof.length - 1; j++) { const [t0, r0] = prof[j], [t1, r1] = prof[j + 1], dz = (t1 - t0) * L, dr = r1 - r0, ll = Math.hypot(dz, dr) || 1; const nr = dz / ll, nz = -dr / ll;
                for (let i = 0; i < seg; i++) { const h0 = (arc[0] + (arc[1] - arc[0]) * i / seg) * Math.PI * 2, h1 = (arc[0] + (arc[1] - arc[0]) * (i + 1) / seg) * Math.PI * 2; const N = (h) => a.map((_, q) => (e[q] * Math.cos(h) + f[q] * Math.sin(h)) * nr + d[q] * nz); const A = pt(t0, r0, h0), B = pt(t0, r0, h1), C = pt(t1, r1, h1), D = pt(t1, r1, h0); this.tri(A, B, C, N(h0), N(h1), N(h1)).tri(A, C, D, N(h0), N(h1), N(h0)); } }
            return this;
        }
        rod(a, b, r, seg = 10) { return this.turn(a, b, [[0, 0], [0, r], [1, r], [1, 0]], seg); }
    }
    // a camera in metres: eye, target; f in logical units per tangent; (cx, cy) is where the axis lands
    function camera({ eye, at, f, cx, cy }) {
        const s = (a, b) => a.map((v, i) => v - b[i]), nrm = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); }, cr = (u, w) => [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], dt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
        const Z = nrm(s(eye, at)), X = nrm(cr([0, 1, 0], Z)), Y = cr(Z, X);
        const view = new Float32Array([X[0], Y[0], Z[0], 0, X[1], Y[1], Z[1], 0, X[2], Y[2], Z[2], 0, -dt(X, eye), -dt(Y, eye), -dt(Z, eye), 1]);
        return { view, f, cx, cy, eye, project(p) { const q = s(p, eye), d = -dt(Z, q); return [cx + dt(X, q) * f / d, cy - dt(Y, q) * f / d, d]; } };
    }

    function make(env, opt = {}) {
        const W = env.px[0], H = env.px[1], SS = opt.super ?? 1.5, GW = Math.round(W * SS), GH = Math.round(H * SS), LOG = [env.W, env.H], K = W / env.W;
        const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
        const gl = cv.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: true });
        if (!gl) throw new Error('PaintedLight needs WebGL2');
        gl.getExtension('EXT_color_buffer_float'); gl.getExtension('OES_texture_float_linear');
        const program = (vs, fs, name) => {
            const p = gl.createProgram();
            for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error('PaintedLight ' + name + ': ' + gl.getShaderInfoLog(o)); gl.attachShader(p, o); }
            ['p', 'n', 'c', 'm'].forEach((a, i) => gl.bindAttribLocation(p, i, a)); gl.linkProgram(p);
            if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('PaintedLight ' + name + ': ' + gl.getProgramInfoLog(p));
            const m = new Map(); return { p, u: (n) => { if (!m.has(n)) m.set(n, gl.getUniformLocation(p, n)); return m.get(n); } };
        };
        const P = { piece: program(PIECE_VS, PIECE_FS, 'piece'), mesh: program(MESH_VS, MESH_FS, 'mesh'), copy: program(FULL_VS, COPY, 'copy'), shadow: program(FULL_VS, SHADOW, 'shadow'), blur: program(FULL_VS, BLUR, 'blur'), light: program(FULL_VS, LIGHT, 'light'), down: program(FULL_VS, DOWN, 'down'), up: program(FULL_VS, UP, 'up'), final: program(FULL_VS, FINAL, 'final') };
        const texture = (w, h, ifmt = gl.RGBA16F, fmt = gl.RGBA, type = gl.HALF_FLOAT, data = null) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, ifmt, w, h, 0, fmt, type, data); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
        const target = (w, h, n = 1, depth = false) => { const fb = gl.createFramebuffer(), tex = []; for (let i = 0; i < n; i++) tex.push(texture(w, h)); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); tex.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0)); gl.drawBuffers(tex.map((_, i) => gl.COLOR_ATTACHMENT0 + i)); if (depth) { const rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb); } const s = gl.checkFramebufferStatus(gl.FRAMEBUFFER); if (s !== gl.FRAMEBUFFER_COMPLETE) throw new Error('PaintedLight: framebuffer ' + s); return { fb, tex, w, h }; };
        const G = target(GW, GH, 4, true), R = target(W, H, 4), S0 = target(W >> 1, H >> 1), S1 = target(W >> 1, H >> 1), HDR = target(W, H);
        const DN = [], UPS = []; for (let i = 1; i <= 6; i++) { DN.push(target(Math.max(2, W >> i), Math.max(2, H >> i))); UPS.push(target(Math.max(2, W >> i), Math.max(2, H >> i))); }
        const zero = texture(1, 1, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
        const tri = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, tri); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
        const attr = (b, l) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); for (let i = 0; i < 4; i++) gl.disableVertexAttribArray(i); const st = l.reduce((s, n) => s + n, 0) * 4; let o = 0; l.forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, st, o); o += n * 4; }); };
        const bind = (u, t) => { gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t); };
        const into = (t) => { gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.fb : null); gl.viewport(0, 0, t ? t.w : W, t ? t.h : H); };
        const full = () => { attr(tri, [2]); gl.drawArrays(gl.TRIANGLES, 0, 3); };
        const scratch = document.createElement('canvas'), sg = scratch.getContext('2d', { willReadFrequently: true });
        const pieces = new Map(), meshes = new Map();

        // piece spec: { pts | path + box, fill, paint(c, path), bump(c), puff, flat, z, h, grid,
        //   n, zs, flesh, gloss, glow, far, blur, pad, res }
        //   puff  how round it is blown (1 a full balloon) · flat how much faces the viewer anyway
        //   bump  a relief painted in greys on mid-grey (folds, wrinkles), bumpK its height
        //   n     a constant normal instead of a balloon (ground, walls) · zs z slope along x, y
        //   ghost  it casts no shadow (a lamp's own body, snow that melts into the ground)
        //   far   how deep in the air it is (0..1) · farY [y0, far0, y1, far1] the same, changing along y
        function build(sp) {
            let b = sp.box; if (!b) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of sp.pts) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); } const m = (sp.pad ?? 0.12) * Math.max(x1 - x0, y1 - y0) + 3 + (sp.blur ?? 0) * 2.5; b = [x0 - m, y0 - m, x1 - x0 + 2 * m, y1 - y0 + 2 * m]; }
            const pa = sp.path ?? path(sp.pts, true, sp.ten ?? 0.5), res = Math.min((sp.res ?? 1) * K * SS, 4000 / Math.max(b[2], b[3])), w = Math.max(2, Math.ceil(b[2] * res)), h = Math.max(2, Math.ceil(b[3] * res));
            const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
            g.setTransform(w / b[2], 0, 0, h / b[3], -b[0] * w / b[2], -b[1] * h / b[3]);
            if (sp.blur) g.filter = `blur(${sp.blur * res}px)`;
            if (sp.draw) sp.draw(g, pa); else { g.fillStyle = sp.fill ?? '#888888'; g.fill(pa); }
            g.filter = 'none';
            if (sp.paint) { g.save(); g.globalCompositeOperation = 'source-atop'; sp.paint(g, pa); g.restore(); }
            // the balloon, on a small grid
            const N = sp.grid ?? 110, gs = N / Math.max(b[2], b[3]), gw = Math.max(6, Math.round(b[2] * gs)), gh = Math.max(6, Math.round(b[3] * gs)), sx = gw / b[2], sy = gh / b[3];
            scratch.width = gw; scratch.height = gh; const out = new Float32Array(gw * gh * 4);
            if (!sp.n) {
                sg.setTransform(sx, 0, 0, sy, -b[0] * sx, -b[1] * sy); sg.fillStyle = '#fff'; sg.fill(sp.balloon ? path(sp.balloon) : pa);
                const d = sg.getImageData(0, 0, gw, gh).data, m = new Float32Array(gw * gh); for (let i = 0; i < m.length; i++) m[i] = d[i * 4 + 3] / 255;
                const u = box3(balloon(m, gw, gh), gw, gh, 1), pf = sp.puff ?? 1;
                for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) { const i = y * gw + x, l = u[y * gw + Math.max(0, x - 1)], r = u[y * gw + Math.min(gw - 1, x + 1)], t = u[Math.max(0, y - 1) * gw + x], o = u[Math.min(gh - 1, y + 1) * gw + x]; out[i * 4] = -(r - l) / 4 / sx * pf; out[i * 4 + 1] = -(o - t) / 4 / sy * pf; out[i * 4 + 2] = Math.sqrt(Math.max(u[i], 0)) / Math.sqrt(sx * sy); }
                // outside the grid's mask the slope is that of its nearest inside neighbour
                for (let k = 0; k < 3; k++) { const c2 = out.slice(); for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) { const i = y * gw + x; if (u[i] > 0 || c2[i * 4 + 3]) continue; let a = 0, bx = 0, by = 0; for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + ox, Y = y + oy; if (X < 0 || Y < 0 || X >= gw || Y >= gh) continue; const j = Y * gw + X; if (u[j] > 0 || c2[j * 4 + 3]) { a++; bx += c2[j * 4]; by += c2[j * 4 + 1]; } } if (a) { out[i * 4] = bx / a; out[i * 4 + 1] = by / a; out[i * 4 + 3] = 1; } } }
            }
            if (sp.bump) {
                scratch.width = gw; scratch.height = gh; sg.setTransform(1, 0, 0, 1, 0, 0); sg.fillStyle = '#808080'; sg.fillRect(0, 0, gw, gh); sg.setTransform(sx, 0, 0, sy, -b[0] * sx, -b[1] * sy); sp.bump(sg);
                const d = sg.getImageData(0, 0, gw, gh).data; let e = new Float32Array(gw * gh); for (let i = 0; i < e.length; i++) e[i] = d[i * 4] / 255; e = box3(e, gw, gh, sp.bumpBlur ?? 2);
                const k = (sp.bumpK ?? 24) * (sp.n ? 1 / 24 : 1); for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) { const i = y * gw + x, l = e[y * gw + Math.max(0, x - 1)], r = e[y * gw + Math.min(gw - 1, x + 1)], t = e[Math.max(0, y - 1) * gw + x], o = e[Math.min(gh - 1, y + 1) * gw + x]; out[i * 4] -= (r - l) / 2 * sx * k * (sp.n ? 24 : 12); out[i * 4 + 1] -= (o - t) / 2 * sy * k * (sp.n ? 24 : 12); }
            }
            for (let i = 3; i < out.length; i += 4) out[i] = 1;
            gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
            const tc = texture(1, 1, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
            gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
            const tg = texture(gw, gh, gl.RGBA32F, gl.RGBA, gl.FLOAT, out);
            return { box: b, tc, tg, sp };
        }
        function piece(key, spec, o = {}) {
            if (!pieces.has(key)) pieces.set(key, build(typeof spec === 'function' ? spec() : spec));
            const q = pieces.get(key), sp = q.sp, rot = o.rot ?? 0, s = o.s ?? 1, sx = s * (o.flip ? -1 : 1), ox = o.ox ?? 0, oy = o.oy ?? 0, c = Math.cos(rot), n = Math.sin(rot);
            let m = [c * sx, n * sx, -n * s, c * s, 0, 0]; m[4] = (o.x ?? 0) + ox - (m[0] * ox + m[2] * oy); m[5] = (o.y ?? 0) + oy - (m[1] * ox + m[3] * oy);
            if (o.m) { const a = o.m; m = [a[0] * m[0] + a[2] * m[1], a[1] * m[0] + a[3] * m[1], a[0] * m[2] + a[2] * m[3], a[1] * m[2] + a[3] * m[3], a[0] * m[4] + a[2] * m[5] + a[4], a[1] * m[4] + a[3] * m[5] + a[5]]; }
            into(G); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(P.piece.p); const u = P.piece.u;
            attr(quad, [2]); bind(0, q.tc); bind(1, q.tg); gl.uniform1i(u('uC'), 0); gl.uniform1i(u('uG'), 1);
            gl.uniform4fv(u('uBox'), q.box); gl.uniformMatrix3fv(u('uM'), false, [m[0], m[1], 0, m[2], m[3], 0, m[4], m[5], 1]); gl.uniform2fv(u('uLog'), LOG);
            gl.uniform1f(u('uZ'), (sp.z ?? 0) + (o.z ?? 0)); gl.uniform1f(u('uFlat'), sp.flat ?? 0); gl.uniform1f(u('uH'), sp.h ?? 0.6); gl.uniform1f(u('uAlpha'), o.alpha ?? 1); gl.uniform1f(u('uUseN'), sp.n ? 1 : 0); gl.uniform3fv(u('uN'), sp.n ?? [0, 0, 1]); gl.uniform2fv(u('uZS'), sp.zs ?? [0, 0]);
            gl.uniform4fv(u('uFarY'), sp.farY ?? [0, 0, 0, 0]); gl.uniform1f(u('uGhost'), sp.ghost ? 1 : 0); gl.uniform4f(u('uMat'), sp.flesh ?? 0, sp.gloss ?? 0, o.far ?? sp.far ?? 0, o.glow ?? sp.glow ?? 0);
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
        function mesh(key, m, cam, look = {}) {
            if (!meshes.has(key)) { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); const M = typeof m === 'function' ? m() : m; gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(M.v), gl.STATIC_DRAW); meshes.set(key, { b, n: M.v.length / 11 }); }
            const q = meshes.get(key); into(G); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); if (!look.keep) gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(P.mesh.p); const u = P.mesh.u; attr(q.b, [3, 3, 3, 2]);
            gl.uniformMatrix4fv(u('uView'), false, cam.view); gl.uniform4f(u('uCam'), cam.cx, cam.cy, cam.f, 0); gl.uniform2fv(u('uLog'), LOG); gl.uniform4f(u('uZ'), look.z ?? -100, look.zk ?? 10, 0, 0); gl.uniform2fv(u('uDist'), look.dist ?? [20, 120]); gl.uniform4fv(u('uSnow'), look.snow ?? [0.7, 0.8, 0.5, 0]); gl.uniform3fv(u('uSnowC'), look.snowC ?? [0.85, 0.9, 0.96]);
            gl.drawArrays(gl.TRIANGLES, 0, q.n); gl.disable(gl.DEPTH_TEST);
        }
        function begin() { into(G); gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); }
        const overCv = document.createElement('canvas'); overCv.width = W; overCv.height = H; const og = overCv.getContext('2d'), overT = texture(1, 1, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE);
        const pad = (a, n, d) => { const o = []; for (let i = 0; i < n; i++) o.push(...(a[i] ?? d)); return o; };
        function render(g, f) {
            gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
            into(R); gl.useProgram(P.copy.p); ['uA', 'uN', 'uM', 'uK'].forEach((n, i) => { bind(i, G.tex[i]); gl.uniform1i(P.copy.u(n), i); }); gl.uniform2f(P.copy.u('uRes'), W, H); full();
            const la = f.lamps ?? [], L4 = pad(la.map((l) => [l.x, l.y, l.z, l.reach ?? 300]), 2, [0, 0, 0, 1]), LC = pad(la.map((l) => [...l.color.map((v) => v * (l.power ?? 1)), 0]), 2, [0, 0, 0, 0]), LK = pad(la.map((l) => [l.wrap ?? 0.25, l.fall ?? 2, l.farCut ?? 1, 0]), 2, [0.2, 2, 1, 0]);
            into(S0); gl.useProgram(P.shadow.p); bind(0, R.tex[2]); gl.uniform1i(P.shadow.u('uM'), 0); bind(1, R.tex[3]); gl.uniform1i(P.shadow.u('uK'), 1); gl.uniform2f(P.shadow.u('uRes'), S0.w, S0.h); gl.uniform2fv(P.shadow.u('uLog'), LOG); gl.uniform4fv(P.shadow.u('uLamp'), L4); gl.uniform2fv(P.shadow.u('uSh'), pad(la.map((l) => [l.shadow ?? 0.9, l.thick ?? 90]), 2, [0, 1])); gl.uniform1f(P.shadow.u('uFrame'), 0); full();
            gl.useProgram(P.blur.p); gl.uniform1i(P.blur.u('uT'), 0); gl.uniform1i(P.blur.u('uM'), 1); gl.uniform2f(P.blur.u('uRes'), S0.w, S0.h); gl.uniform1f(P.blur.u('uR'), (f.shadowBlur ?? 0.6)); bind(1, R.tex[2]);
            into(S1); bind(0, S0.tex[0]); gl.uniform2f(P.blur.u('uD'), 1 / S0.w, 0); full(); into(S0); bind(0, S1.tex[0]); gl.uniform2f(P.blur.u('uD'), 0, 1 / S0.h); full();
            into(HDR); gl.useProgram(P.light.p); const u = P.light.u; [['uA', R.tex[0]], ['uN', R.tex[1]], ['uM', R.tex[2]], ['uK', R.tex[3]], ['uS', S0.tex[0]]].forEach(([n, t], i) => { bind(i, t); gl.uniform1i(u(n), i); });
            gl.uniform2f(u('uRes'), W, H); gl.uniform2fv(u('uLog'), LOG); gl.uniform1f(u('uFrame'), f.frame ?? 0); gl.uniform1f(u('uSpray'), f.spray ?? 1); gl.uniform4fv(u('uLamp'), L4); gl.uniform4fv(u('uLampC'), LC); gl.uniform4fv(u('uLampK'), LK);
            const sky = f.sky ?? {}, rim = f.rim ?? {}, fog = f.fog ?? {}; gl.uniform3fv(u('uSkyHi'), sky.high ?? [0.2, 0.35, 0.6]); gl.uniform3fv(u('uSkyLo'), sky.low ?? [0.05, 0.1, 0.2]); gl.uniform4f(u('uRimD'), rim.dir?.[0] ?? -0.7, rim.dir?.[1] ?? -0.7, rim.power ?? 1, 0); gl.uniform3fv(u('uRimC'), rim.color ?? [0.4, 0.8, 1]);
            gl.uniform3fv(u('uFogC'), fog.color ?? [0.05, 0.15, 0.3]); gl.uniform3fv(u('uFogG'), fog.warm ?? fog.color ?? [0.05, 0.15, 0.3]); gl.uniform4fv(u('uFogP'), fog.at ?? [0, 0, 1, 1]);
            const gw = f.glows ?? []; gl.uniform4fv(u('uGlow'), pad(gw.map((l) => [l.x, l.y, l.r, l.power ?? 1]), 4, [0, 0, 1, 0])); gl.uniform4fv(u('uGlowC'), pad(gw.map((l) => [...l.color, 0]), 4, [0, 0, 0, 0]));
            const bm = f.beam; gl.uniform4f(u('uBeam'), bm?.x ?? 0, bm?.y ?? 0, bm?.dx ?? 1, bm?.dy ?? 0); gl.uniform4f(u('uBeamK'), bm?.w ?? 1, bm?.open ?? 0, bm?.len ?? 1, bm?.power ?? 0); gl.uniform3fv(u('uBeamC'), bm?.color ?? [0, 0, 0]); full();
            // bloom
            gl.useProgram(P.down.p); gl.uniform1i(P.down.u('uT'), 0); let src = HDR; for (const d of DN) { into(d); bind(0, src.tex[0]); gl.uniform2f(P.down.u('uRes'), d.w, d.h); gl.uniform2f(P.down.u('uTx'), 1 / src.w, 1 / src.h); full(); src = d; }
            gl.useProgram(P.up.p); gl.uniform1i(P.up.u('uT'), 0); gl.uniform1i(P.up.u('uB'), 1); for (let i = 5; i >= 0; i--) { into(UPS[i]); bind(0, DN[i].tex[0]); bind(1, i === 5 ? zero : UPS[i + 1].tex[0]); gl.uniform2f(P.up.u('uRes'), UPS[i].w, UPS[i].h); gl.uniform2f(P.up.u('uTx'), i === 5 ? 0 : 1 / UPS[i + 1].w, i === 5 ? 0 : 1 / UPS[i + 1].h); gl.uniform1f(P.up.u('uW'), [0.10, 0.14, 0.18, 0.2, 0.2, 0.18][i]); full(); }
            if (f.over) { og.setTransform(1, 0, 0, 1, 0, 0); og.clearRect(0, 0, W, H); og.setTransform(K, 0, 0, K, 0, 0); og.save(); f.over(og); og.restore(); bind(5, overT); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, overCv); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); }
            into(null); gl.useProgram(P.final.p); const v = P.final.u; bind(0, HDR.tex[0]); bind(1, UPS[0].tex[0]); bind(5, f.over ? overT : zero); gl.uniform1i(v('uC'), 0); gl.uniform1i(v('uB'), 1); gl.uniform1i(v('uO'), 5); gl.uniform2f(v('uRes'), W, H); gl.uniform2fv(v('uLog'), LOG); gl.uniform1f(v('uFrame'), f.frame ?? 0); gl.uniform1f(v('uBloom'), f.bloom ?? 0.6); gl.uniform1f(v('uExp'), f.exposure ?? 1); gl.uniform1f(v('uVig'), f.vignette ?? 0.35); gl.uniform1f(v('uGrain'), f.grain ?? 0.02); gl.uniform1f(v('uSat'), f.saturation ?? 1.05); gl.uniform1f(v('uHasO'), f.over ? 1 : 0); gl.uniform3fv(v('uLift'), f.lift ?? [0, 0, 0]); full();
            g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(cv, 0, 0, env.px[0], env.px[1]); g.restore();
        }
        return { begin, piece, mesh, render, K, gl };
    }
    return { make, Mesh, camera, path, trace, taper, puff, soft, spray };
})();
