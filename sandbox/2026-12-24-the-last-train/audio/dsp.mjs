// The last train · the tools under the score and the sound: buses, noise, filters, FFT convolution,
// a hall made of early reflections and a tail whose bands die at their own speed, and WAV files.
// Deterministic: every random number comes from rng(seed). Nothing here knows about the film.
import fs from 'node:fs';
import path from 'node:path';

export const SR = 48000, TAU = Math.PI * 2;
export const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
export const db = (d) => Math.pow(10, d / 20);
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const seg = (t, a, b) => clamp((t - a) / (b - a));
export const smooth = (x) => x * x * (3 - 2 * x);
export const lerp = (a, b, k) => a + (b - a) * k;
/** Piecewise curve through [[t, v], …], eased between keys. */
export const curve = (keys) => (t) => {
    if (t <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) return lerp(keys[i - 1][1], keys[i][1], smooth(seg(t, keys[i - 1][0], keys[i][0])));
    return keys[keys.length - 1][1];
};
export function rng(seed) {
    let a = 0;
    for (const c of String(seed)) a = Math.imul(a ^ c.charCodeAt(0), 0x9e3779b1) ^ (a >>> 13);
    return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const gauss = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(TAU * r());
/** A slow random curve: value noise with `rate` points a second, in −1…1. */
export function drift(seed, rate) {
    const r = rng(seed), v = Array.from({ length: 4096 }, () => r() * 2 - 1);
    return (t) => { const x = Math.max(0, t * rate), i = Math.floor(x); return lerp(v[i & 4095], v[(i + 1) & 4095], smooth(x - i)); };
}

export class Bus {
    constructor(seconds) { this.n = Math.round(seconds * SR); this.L = new Float32Array(this.n); this.R = new Float32Array(this.n); }
    add(o, g = 1) { const n = Math.min(this.n, o.n); for (let i = 0; i < n; i++) { this.L[i] += o.L[i] * g; this.R[i] += o.R[i] * g; } return this; }
    gain(fn) { const f = typeof fn === 'function' ? fn : () => fn; let a = f(0); for (let i = 0; i < this.n; i += 64) { const b = f((i + 64) / SR), m = Math.min(64, this.n - i); for (let j = 0; j < m; j++) { const g = a + (b - a) * j / 64; this.L[i + j] *= g; this.R[i + j] *= g; } a = b; } return this; }
    peak() { let p = 0; for (let i = 0; i < this.n; i++) p = Math.max(p, Math.abs(this.L[i]), Math.abs(this.R[i])); return p; }
}

// ---- FFT (radix 2, in place) and overlap-add convolution of complex signals
const tw = {};
export function fft(re, im, inv = false) {
    const n = re.length;
    const T = tw[n] ??= (() => { const c = new Float64Array(n / 2), s = new Float64Array(n / 2), rev = new Uint32Array(n), bits = Math.log2(n); for (let i = 0; i < n / 2; i++) { c[i] = Math.cos(TAU * i / n); s[i] = Math.sin(TAU * i / n); } for (let i = 0; i < n; i++) { let r = 0; for (let b = 0; b < bits; b++) if (i & (1 << b)) r |= 1 << (bits - 1 - b); rev[i] = r >>> 0; } return { c, s, rev }; })();
    for (let i = 0; i < n; i++) { const j = T.rev[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
    const sg = inv ? 1 : -1;
    for (let h = 1; h < n; h <<= 1) {
        const st = n / (2 * h);
        for (let k = 0; k < n; k += 2 * h) for (let j = 0, w = 0; j < h; j++, w += st) {
            const c = T.c[w], s = sg * T.s[w], a = k + j, b = a + h, xr = re[b] * c - im[b] * s, xi = re[b] * s + im[b] * c;
            re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi;
        }
    }
    if (inv) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
}
/** (xr + i·xi) * (hr + i·hi), as long as x. A real x through a stereo response comes out as L (re) and R (im). */
export function convolve(xr, xi, hr, hi) {
    const n = xr.length, m = hr.length, size = 1 << Math.ceil(Math.log2(Math.max(4096, m * 3))), step = size - m + 1;
    const Hr = new Float64Array(size), Hi = new Float64Array(size), or = new Float32Array(n), oi = new Float32Array(n);
    Hr.set(hr); if (hi) Hi.set(hi); fft(Hr, Hi);
    for (let at = 0; at < n; at += step) {
        const e = Math.min(n, at + step), Ar = new Float64Array(size), Ai = new Float64Array(size);
        let any = false;
        for (let i = at; i < e; i++) { Ar[i - at] = xr[i]; if (xi) Ai[i - at] = xi[i]; if (!any && (xr[i] || (xi && xi[i]))) any = true; }
        if (!any) continue;
        fft(Ar, Ai);
        for (let i = 0; i < size; i++) { const r = Ar[i] * Hr[i] - Ai[i] * Hi[i]; Ai[i] = Ar[i] * Hi[i] + Ai[i] * Hr[i]; Ar[i] = r; }
        fft(Ar, Ai, true);
        const last = Math.min(n, at + size);
        for (let i = at; i < last; i++) { or[i] += Ar[i - at]; oi[i] += Ai[i - at]; }
    }
    return [or, oi];
}

/** A room. rt = [[Hz, seconds], …] the time each band takes to fall 60 dB; dims in metres; src/mic positions in it. */
export function hall({ seed = 'hall', rt = [[90, 2.3], [250, 2.2], [500, 2.05], [1000, 1.85], [2000, 1.45], [4000, 0.95], [8000, 0.5], [16000, 0.25]], length = 2.6, dims = [17, 25, 9.5], src = [8, 7, 1.4], mic = [8.5, 14, 2.4], pre = 0.022, build = 0.045, early = 0.7, wall = 0.72 } = {}) {
    const n = Math.round(length * SR), size = 1 << Math.ceil(Math.log2(n)), out = [new Float64Array(n), new Float64Array(n)], r = rng(seed);
    // the tail: one noise per side, cut in bands, each with its own decay; the low end shared by both sides
    const noise = () => { const a = new Float64Array(size), b = new Float64Array(size); for (let i = 0; i < size; i++) a[i] = gauss(r); fft(a, b); return [a, b]; };
    const A = noise(), B = noise();
    for (let ch = 0; ch < 2; ch++) for (let k = 0; k < rt.length; k++) {
        const re = new Float64Array(size), im = new Float64Array(size), c = Math.log2(rt[k][0]), lo = k ? Math.log2(rt[k - 1][0]) : -9, hi = k < rt.length - 1 ? Math.log2(rt[k + 1][0]) : 99;
        for (let i = 1; i < size / 2; i++) {
            const f = i * SR / size, l = Math.log2(f);
            const w = l < c ? (k ? Math.cos(Math.PI / 2 * clamp((c - l) / (c - lo))) : 1) : (k < rt.length - 1 ? Math.cos(Math.PI / 2 * clamp((l - c) / (hi - c))) : 1);
            if (w <= 0) continue;
            const co = 0.85 * (1 - smooth(seg(f, 120, 700))), s = ch ? 1 : 0, m = Math.sqrt(1 - co * co), g = w * (f < 60 ? f / 60 : 1);
            const xr = s ? co * A[0][i] + m * B[0][i] : A[0][i], xi = s ? co * A[1][i] + m * B[1][i] : A[1][i];
            re[i] = xr * g; im[i] = xi * g; re[size - i] = re[i]; im[size - i] = -im[i];
        }
        fft(re, im, true);
        const kd = Math.log(1000) / rt[k][1];
        for (let i = 0; i < n; i++) { const t = i / SR - pre; if (t > 0) out[ch][i] += re[i] * Math.exp(-kd * t) * (1 - Math.exp(-t / build)); }
    }
    let e = 0; for (let i = 0; i < n; i++) e += out[0][i] ** 2 + out[1][i] ** 2;
    const g = 1 / Math.sqrt(e / 2); for (let i = 0; i < n; i++) { const f = 1 - smooth(seg(i / n, 0.85, 1)); out[0][i] *= g * f; out[1][i] *= g * f; }
    // the early reflections: images of the source in the six walls, up to the third order
    const E = [new Float64Array(n), new Float64Array(n)], direct = Math.hypot(src[0] - mic[0], src[1] - mic[1], src[2] - mic[2]);
    for (let ix = -3; ix <= 3; ix++) for (let iy = -3; iy <= 3; iy++) for (let iz = -2; iz <= 2; iz++) {
        const o = Math.abs(ix) + Math.abs(iy) + Math.abs(iz); if (!o || o > 3) continue;
        const im = [ix, iy, iz].map((q, a) => (q % 2 ? (q + 1) * dims[a] - src[a] - (q % 2 && q < 0 ? 0 : 0) : q * dims[a] + src[a]));
        const d = [im[0] - mic[0], im[1] - mic[1], im[2] - mic[2]], dist = Math.hypot(...d), dt = (dist - direct) / 343 + (r() - 0.5) * 0.0011;
        if (dt < 0.002 || dt > 0.09) continue;
        const az = d[0] / dist, amp = Math.pow(wall, o) * direct / dist;
        for (let ch = 0; ch < 2; ch++) {
            const at = (dt + (ch ? -1 : 1) * az * 0.00031) * SR, i0 = Math.floor(at), ga = amp * Math.sqrt((1 + (ch ? 1 : -1) * az * 0.8) / 2), w = 3 + o * 5;
            for (let j = -w; j <= w; j++) if (i0 + j >= 0 && i0 + j < n) E[ch][i0 + j] += ga * (0.5 + 0.5 * Math.cos(Math.PI * (i0 + j - at) / (w + 1))) / w;
        }
    }
    let ee = 0; for (let i = 0; i < n; i++) ee += E[0][i] ** 2 + E[1][i] ** 2;
    const ge = early / Math.sqrt(ee / 2 || 1); for (let ch = 0; ch < 2; ch++) for (let i = 0; i < n; i++) out[ch][i] += E[ch][i] * ge;
    return out;
}
/** The bus played in the room: wet only. */
export function inRoom(bus, h, wet = 1, cross = 0.18) {
    const o = new Bus(0); o.n = bus.n;
    const l = new Float32Array(bus.n), r = new Float32Array(bus.n);
    for (let i = 0; i < bus.n; i++) { l[i] = (bus.L[i] + cross * bus.R[i]) * wet; r[i] = (bus.R[i] + cross * bus.L[i]) * wet; }
    const a = convolve(l, null, h[0], null)[0], b = convolve(r, null, h[1], null)[0];
    o.L = a; o.R = b; return o;
}

// ---- filters that keep their state: f(x) → y, with .set(…) to move them
export function lowpass(fc, q = 0.707) { let b0, b1, b2, a1, a2, x1 = 0, x2 = 0, y1 = 0, y2 = 0; const f = (x) => { const y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; }; f.set = (c, Q = q) => { const w = TAU * Math.min(c, SR * 0.45) / SR, cs = Math.cos(w), al = Math.sin(w) / (2 * Q), a0 = 1 + al; b0 = (1 - cs) / 2 / a0; b1 = (1 - cs) / a0; b2 = b0; a1 = -2 * cs / a0; a2 = (1 - al) / a0; }; f.set(fc); return f; }
export function highpass(fc, q = 0.707) { let b0, b1, b2, a1, a2, x1 = 0, x2 = 0, y1 = 0, y2 = 0; const f = (x) => { const y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; }; f.set = (c, Q = q) => { const w = TAU * c / SR, cs = Math.cos(w), al = Math.sin(w) / (2 * Q), a0 = 1 + al; b0 = (1 + cs) / 2 / a0; b1 = -(1 + cs) / a0; b2 = b0; a1 = -2 * cs / a0; a2 = (1 - al) / a0; }; f.set(fc); return f; }
export function bandpass(fc, q = 1) { let b0, a1, a2, x1 = 0, x2 = 0, y1 = 0, y2 = 0; const f = (x) => { const y = b0 * (x - x2) - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; }; f.set = (c, Q = q) => { const w = TAU * Math.min(c, SR * 0.45) / SR, cs = Math.cos(w), al = Math.sin(w) / (2 * Q), a0 = 1 + al; b0 = al / a0; a1 = -2 * cs / a0; a2 = (1 - al) / a0; }; f.set(fc); return f; }

/** Struck things: a sum of decaying partials. list = [{ f, a, r: dB a second, ph, pan, r2, a2 }], added from t0. */
export function modes(bus, t0, list, { attack = 0.002, stop = -78, gain = 1, damp = null } = {}) {
    const i0 = Math.round(t0 * SR), na = Math.max(1, Math.round(attack * SR));
    for (const m of list) {
        if (m.f > SR * 0.45 || m.f <= 0) continue;
        const pan = clamp(m.pan ?? 0, -1, 1), gl = gain * Math.cos((pan + 1) * Math.PI / 4) * Math.SQRT2, gr = gain * Math.sin((pan + 1) * Math.PI / 4) * Math.SQRT2;
        const life = -(stop - 20 * Math.log10(Math.max(1e-6, m.a))) / m.r; if (life <= 0) continue;
        const n = Math.min(bus.n - i0, Math.round(life * SR)), w = TAU * m.f / SR, k = Math.pow(10, -m.r / 20 / SR), c = Math.cos(w) * k, s = Math.sin(w) * k;
        let x = Math.cos(m.ph ?? 0) * m.a, y = Math.sin(m.ph ?? 0) * m.a;
        for (let i = 0; i < n; i++) {
            const at = i < na ? 0.5 - 0.5 * Math.cos(Math.PI * i / na) : 1, j = i0 + i;
            const nx = x * c - y * s; y = x * s + y * c; x = nx;
            if (j >= 0) { const v = y * at * (damp ? damp(i / SR) : 1); bus.L[j] += v * gl; bus.R[j] += v * gr; }
        }
    }
}

export function writeWav(file, bus, bits = 32) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const n = bus.n, B = bits / 8, buf = Buffer.alloc(44 + n * 2 * B);
    buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2 * B, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(bits === 32 ? 3 : 1, 20); buf.writeUInt16LE(2, 22);
    buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 2 * B, 28); buf.writeUInt16LE(2 * B, 32); buf.writeUInt16LE(bits, 34); buf.write('data', 36); buf.writeUInt32LE(n * 2 * B, 40);
    for (let i = 0; i < n; i++) for (let c = 0; c < 2; c++) {
        const v = (c ? bus.R : bus.L)[i], o = 44 + (i * 2 + c) * B;
        if (bits === 32) buf.writeFloatLE(v, o); else buf.writeIntLE(Math.round(clamp(v, -1, 1) * (2 ** (bits - 1) - 1)), o, B);
    }
    fs.writeFileSync(file, buf);
}
