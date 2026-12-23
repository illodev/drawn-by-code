// Un año más · the instruments. Plain Node, no packages, deterministic (every noise is seeded).
// Each voice returns a mono Float64Array at 48 kHz whose onset is its first sample, brought to
// the same loudness (K-weighted), so that «velocity» and the bus gains are all the level there is.
// Used by music.mjs (the score) and sound.mjs (the master).
import fs from 'node:fs';

export const SR = 48000;
const { sin, cos, exp, sqrt, PI, abs, min, max, floor, round, atan2, tan } = Math, TAU = 2 * PI;
export const midi = (n) => 440 * 2 ** ((n - 69) / 12);
export const db = (x) => 10 ** (x / 20);
const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

export function rng(seed) {
    let a = (seed * 2654435761) >>> 0 || 1;
    const u = () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    u.n = () => u() + u() + u() + u() - 2;              // roughly gaussian, sigma 0.58
    u.pm = (v) => (u() * 2 - 1) * v;
    return u;
}

// ── filters ────────────────────────────────────────────────────────────────────────────────
export function biquad(x, [b0, b1, b2, a1, a2], out = x) {
    let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    for (let i = 0; i < x.length; i++) {
        const v = x[i], y = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
        x2 = x1; x1 = v; y2 = y1; y1 = y;
        out[i] = y;
    }
    return out;
}
export function rbj(type, f, q = 0.7071, gain = 0) {
    const w = (TAU * min(f, SR * 0.47)) / SR, c = cos(w), al = sin(w) / (2 * q), A = 10 ** (gain / 40);
    let b, a;
    if (type === 'lp') { b = [(1 - c) / 2, 1 - c, (1 - c) / 2]; a = [1 + al, -2 * c, 1 - al]; }
    else if (type === 'hp') { b = [(1 + c) / 2, -(1 + c), (1 + c) / 2]; a = [1 + al, -2 * c, 1 - al]; }
    else if (type === 'bp') { b = [al, 0, -al]; a = [1 + al, -2 * c, 1 - al]; }
    else if (type === 'pk') { b = [1 + al * A, -2 * c, 1 - al * A]; a = [1 + al / A, -2 * c, 1 - al / A]; }
    else {                                                // 'hs' / 'ls' shelves
        const s = 2 * sqrt(A) * al, k = type === 'hs' ? 1 : -1;
        b = [A * (A + 1 + k * (A - 1) * c + s), -2 * k * A * (A - 1 + k * (A + 1) * c), A * (A + 1 + k * (A - 1) * c - s)];
        a = [A + 1 - k * (A - 1) * c + s, 2 * k * (A - 1 - k * (A + 1) * c), A + 1 - k * (A - 1) * c - s];
    }
    return [b[0] / a[0], b[1] / a[0], b[2] / a[0], a[1] / a[0], a[2] / a[0]];
}
export const filt = (x, ...spec) => { for (const s of spec) biquad(x, rbj(...s)); return x; };

// Body of an instrument: parallel resonances [Hz, Q, gain] plus the direct sound.
export function body(x, modes, direct = 0.35, out = new Float64Array(x.length)) {
    for (let i = 0; i < x.length; i++) out[i] = x[i] * direct;
    for (const [f, q, g] of modes) {
        const [b0, , b2, a1, a2] = rbj('bp', f, q);
        let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
        for (let i = 0; i < x.length; i++) {
            const y = b0 * x[i] + b2 * x2 - a1 * y1 - a2 * y2;
            x2 = x1; x1 = x[i]; y2 = y1; y1 = y;
            out[i] += g * y;
        }
    }
    return out;
}

// ── loudness (ITU-R BS.1770 weighting) ─────────────────────────────────────────────────────
const K = (() => {
    let k = tan((PI * 1681.974450955533) / SR), q = 0.7071752369554196;
    const Vh = db(3.999843853973347), Vb = Vh ** 0.4996667741545416;
    let a0 = 1 + k / q + k * k;
    const shelf = [(Vh + (Vb * k) / q + k * k) / a0, (2 * (k * k - Vh)) / a0, (Vh - (Vb * k) / q + k * k) / a0,
        (2 * (k * k - 1)) / a0, (1 - k / q + k * k) / a0];
    k = tan((PI * 38.13547087602444) / SR); q = 0.5003270373238773;
    a0 = 1 + k / q + k * k;
    return [shelf, [1, -2, 1, (2 * (k * k - 1)) / a0, (1 - k / q + k * k) / a0]];
})();
export const kweight = (x) => biquad(biquad(x, K[0], new Float64Array(x.length)), K[1]);
// loudest `win` seconds of a buffer, as an RMS
export function loudest(x, win = 0.1) {
    const y = kweight(x), w = min(x.length, round(win * SR));
    let s = 0, m = 0;
    for (let i = 0; i < y.length; i++) {
        s += y[i] * y[i];
        if (i >= w) s -= y[i - w] * y[i - w];
        if (s > m) m = s;
    }
    return sqrt(m / w);
}
export function level(x, win, target = 0.1) {
    const g = target / (loudest(x, win) || 1);
    for (let i = 0; i < x.length; i++) x[i] *= g;
    return x;
}
function tail(x, sec = 0.02) {                            // no click where a buffer ends
    const n = min(x.length, round(sec * SR));
    for (let i = 0; i < n; i++) x[x.length - 1 - i] *= i / n;
    return x;
}

// ── plucked strings ────────────────────────────────────────────────────────────────────────
// A string as a loop: one period of the bridge force of a string pulled aside at `pos` (a pulse
// of that width: harmonics sin(nπp)/n, not a burst of noise), rounded by the finger (softer =
// darker), a loop loss set from two decay times, two polarisations a hair apart (the fast one
// speaks, the slow one stays) and the resonances of a wooden box.
const GUITAR = [[101, 9, 0.7], [198, 11, 0.62], [236, 16, 0.3], [289, 16, 0.3], [402, 18, 0.34], [474, 20, 0.24],
    [563, 20, 0.28], [708, 22, 0.24], [861, 22, 0.2], [1043, 22, 0.2], [1310, 22, 0.17], [1655, 22, 0.15],
    [2120, 18, 0.16], [2710, 14, 0.15], [3420, 10, 0.12], [4600, 7, 0.08]];
const BASS = [[62, 7, 0.7], [98, 8, 0.75], [164, 10, 0.55], [232, 12, 0.5], [318, 12, 0.4], [446, 12, 0.34],
    [628, 12, 0.25], [905, 10, 0.16], [1400, 8, 0.08]];

function lossFilter(f, t1, fh, th) {                      // one-pole y = g(1-b)x + b y1
    const want = 10 ** (-3 / (f * th)) / 10 ** (-3 / (f * t1));
    const w0 = (TAU * f) / SR, wh = (TAU * fh) / SR;
    const mag = (b, w) => (1 - b) / sqrt(1 - 2 * b * cos(w) + b * b);
    let lo = 0, hi = 0.98;
    for (let i = 0; i < 50; i++) { const b = (lo + hi) / 2; if (mag(b, wh) / mag(b, w0) > want) lo = b; else hi = b; }
    const b = (lo + hi) / 2;
    return { b, g: 10 ** (-3 / (f * t1)) / mag(b, w0), delay: atan2(b * sin(w0), 1 - b * cos(w0)) / w0 };
}
function loop(exc, n, f, { t1, th, fh = 3000 }, rel, relT, drop = 0) {
    const { b, g, delay } = lossFilter(f, t1, fh, th), P = SR / f - delay;
    const out = new Float64Array(n), len = 4096, buf = new Float64Array(len), relN = rel * SR;
    const L = floor(P - 0.3), d = P - L, w0 = (TAU * f) / SR;  // allpass for the fraction of a sample
    const a = sin(((1 - d) * w0) / 2) / sin(((1 + d) * w0) / 2), kill = 10 ** (-3 / (f * relT));
    let lp = 0, ax = 0, ay = 0;
    for (let i = 0; i < n; i++) {
        let v;
        if (drop) {                                       // a hard pluck starts a few cents sharp
            const r = P * (1 - drop * exp(-i / (0.045 * SR))), k = floor(r), q = r - k;
            v = buf[(i - k + len * 4) % len] * (1 - q) + buf[(i - k - 1 + len * 4) % len] * q;
        } else {
            const x = buf[(i - L + len) % len];
            v = a * (x - ay) + ax; ax = x; ay = v;
        }
        lp = g * (1 - b) * v + b * lp;
        const s = (i < exc.length ? exc[i] : 0) + (i > relN ? lp * kill : lp);
        buf[i % len] = s;
        out[i] = s;
    }
    return out;
}
function finger(P, pos, fc, noise, r) {                   // the excitation: one period of the pulse
    const n = round(P * 1 + 0.012 * SR), e = new Float64Array(n), w = P * pos;
    for (let i = 0; i < n; i++) if (i < P) e[i] = (i < w ? 1 : 0) - (i < round(P) ? w / round(P) : 0);
    let sum = 0;
    for (let i = 0; i < n; i++) sum += e[i];
    for (let i = 0; i < round(P); i++) e[i] -= sum / round(P);
    const k = 1 - exp((-TAU * fc) / SR);
    for (let pass = 0; pass < 3; pass++) { let y = 0; for (let i = 0; i < n; i++) { y += k * (e[i] - y); e[i] = y; } }
    const s = new Float64Array(n);                        // skin and nail leaving the string
    for (let i = 0; i < n; i++) s[i] = r.n() * exp(-i / (0.0022 * SR)) * min(1, i / 30);
    filt(s, ['bp', 1900, 0.6]);
    for (let i = 0; i < n; i++) e[i] += noise * s[i];
    return e;
}
export function pluck({ f, vel = 0.6, dur = 2, rel = 0.09, pos = 0.17, seed = 1, kind = 'guitar', soft = 0, ring = 1 }) {
    const r = rng(seed), bass = kind === 'bass', P = SR / f, len = round((dur + rel + 0.12) * SR);
    const t1 = (bass ? 1.25 * (98 / f) ** 0.35 : 3.1 * (196 / f) ** 0.55) * ring;
    const th = (bass ? 0.15 : 0.5) * (0.85 + 0.3 * r()) * min(1, 0.4 + 0.6 * ring);
    const fc = bass ? 500 + 1300 * vel : (1700 + 6300 * vel) * (1 - 0.45 * soft);
    const e = finger(P, pos + r.pm(0.018), fc, (bass ? 0.03 : 0.085) * (0.5 + vel), r);
    const slow = e.map((v) => v * 0.42);
    const cents = 2 ** (0.45 / 1200);
    const a = loop(e, len, f, { t1: t1 * 0.62, th }, dur, rel, bass ? 0.004 * vel : 0);
    const b = loop(slow, len, f * cents, { t1: t1 * 1.5, th: th * 1.3 }, dur, rel, bass ? 0.004 * vel : 0);
    for (let i = 0; i < len; i++) a[i] += b[i];
    // the push of the finger into the soundboard: a short knock, no pitch of its own
    const knock = new Float64Array(len), kn = round(0.004 * SR);
    for (let i = 0; i < kn; i++) knock[i] = (bass ? 0.5 : 0.35) * sin((PI * i) / kn) ** 2 * (0.4 + 0.6 * vel);
    for (let i = 0; i < len; i++) a[i] = a[i] + knock[i];
    const y = body(a, bass ? BASS : GUITAR, bass ? 0.4 : 0.45);
    filt(y, ['hp', bass ? 34 : 70, 0.7], ['lp', bass ? 3500 : 7500, 0.6]);
    ease(y, bass ? 3.2 : 1.6 + 1.2 * (1 - vel));
    return tail(level(y, 0.12, seed & 1 ? 0.1 : -0.1));   // (not every string is pushed the same way)
}
// the finger lets the string go over a millisecond or two, not in one sample
const ease = (y, ms) => { const m = round(ms * SR / 1000); for (let i = 0; i < m && i < y.length; i++) y[i] *= 0.5 - 0.5 * cos((PI * i) / m); return y; };
// A finger that slides down one string: the loop gets longer while it rings; the frets are felt.
export function slide({ from, to, dur = 0.6, hold = 0.5, vel = 0.8, seed = 1, fret = 0.5 }) {
    const r = rng(seed), n = round((dur + hold + 0.2) * SR), out = new Float64Array(n), len = 4096, buf = new Float64Array(len);
    const e = finger(SR / from, 0.2, 1500 + 3600 * vel, 0.1, r), semis = 12 * Math.log2(from / to);
    const rub = new Float64Array(n);
    for (let i = 0; i < n; i++) rub[i] = r.n();
    filt(rub, ['bp', 1500, 0.7]);
    let lp = 0;
    for (let i = 0; i < n; i++) {
        const t = i / SR, u = smooth((t - 0.025) / (dur - 0.025));
        const st = semis * u, k = floor(st), q = st - k, step = k + smooth((q - 0.5) / 0.5);
        const f = from * 2 ** (-(st * (1 - fret) + step * fret) / 12);
        const { b, g, delay } = i % 64 === 0 || !out.lf ? (out.lf = lossFilter(f, 2.6, 3000, 0.5)) : out.lf;
        const R = SR / f - delay, m = floor(R), z = R - m;
        const v = buf[(i - m + len * 2) % len] * (1 - z) + buf[(i - m - 1 + len * 2) % len] * z;
        lp = g * (1 - b) * v + b * lp;
        const moving = t < dur ? 0.016 * sin(PI * min(1, t / dur)) : 0;
        const s = (i < e.length ? e[i] : 0) + (t > dur + hold ? lp * 0.97 : lp) + rub[i] * moving;
        buf[i % len] = s;
        out[i] = s;
    }
    const y = body(out, GUITAR, 0.45);
    filt(y, ['hp', 90, 0.7], ['lp', 7500, 0.6]);
    return tail(level(ease(y, 1.6), 0.12));
}

// ── things struck: sums of decaying partials [Hz, amplitude, T60] and a grain of noise ─────
export function struck({ modes, dur = 0.4, ramp = 0.0004, noise, seed = 1, drop = 0, win = 0.05, norm = true }) {
    const r = rng(seed), n = round(dur * SR), y = new Float64Array(n);
    for (const [f, a, t60] of modes) {
        if (f > 16000) continue;
        const k = 6.9078 / (t60 * SR), ph0 = drop ? 0 : r.pm(0.4), end = min(n, round(t60 * 1.35 * SR));
        let ph = ph0;
        const w = (TAU * f) / SR;
        for (let i = 0; i < end; i++) {
            ph += drop ? w * (1 + drop * exp(-i / (0.02 * SR))) : w;
            y[i] += a * sin(ph) * exp(-k * i);
        }
    }
    if (noise) for (const [amp, tau, lo, hi] of [].concat(noise[0].length ? noise : [noise])) {
        const m = min(n, round(tau * 9 * SR)), s = new Float64Array(m);
        for (let i = 0; i < m; i++) s[i] = r.n();
        filt(s, ['hp', lo, 0.7], ['lp', hi, 0.7]);
        for (let i = 0; i < m; i++) y[i] += amp * s[i] * exp(-i / (tau * SR));
    }
    const up = max(1, round(ramp * SR));
    for (let i = 0; i < up && i < n; i++) y[i] *= 0.5 - 0.5 * cos((PI * i) / up);
    tail(y);
    return norm ? level(y, win) : y;
}

// A music box: one steel tooth of the comb. Its fundamental sings, its second and third bending
// modes (about 6 and 17 times higher) are only the «tink» of the first hundredths, the board
// under the comb answers low and short, and the pin is heard letting go.
export function box({ note, vel = 0.6, dur = 3, seed = 1, wear = 1 }) {
    const own = rng(9000 + note), r = rng(seed), f = midi(note) * 2 ** ((own.pm(1.8) * wear) / 1200);
    const t = 2.3 * (784 / f) ** 0.75, m2 = 5.75 + own() * 0.75, m3 = 15.6 + own() * 2, br = 0.45 + 0.75 * vel;
    const beat = 0.5 + own() * 0.8;                       // the tooth also swings sideways, a hair off
    return struck({
        seed, dur: min(dur, t * 1.2), ramp: 0.0009, win: 0.1,
        modes: [
            [f - beat * 0.25, 0.72, t * 0.6], [f + beat * 0.75, 0.3, t * 1.2], [2 * f, 0.13 * br, t * 0.4], [3 * f, 0.06 * br, t * 0.26], [4 * f, 0.025 * br, t * 0.16],
            [f * m2, 0.19 * br, 0.13 + 0.05 * own()], [f * m2 * 1.012, 0.09 * br, 0.09], [f * m3, 0.05 * br, 0.035],
            [f * (3.6 + own() * 0.4), 0.035 * br, 0.07],
            [233, 0.05, 0.06], [418, 0.075, 0.05], [745, 0.07, 0.045], [1190, 0.05, 0.03],
        ].map(([q, a, d]) => [q, a * (1 + r.pm(0.1)), d]),
        noise: [0.06 * br, 0.0016, 900, 6500],
    });
}

// A cast bell, tuned the way carillon founders do with a major tierce, so that it is at home in
// a major key: hum, prime, tierce, quint, nominal and the upper partials, each a slow-beating pair.
export function bell({ f, vel = 0.6, seed = 1, long = 1, far = 0.4 }) {
    const r = rng(seed), P = [[0.5, 0.34, 1.35], [1, 0.62, 1], [1.258, 0.34, 0.72], [1.502, 0.16, 0.5], [2, 0.8, 0.62],
        [2.52, 0.2, 0.36], [2.67, 0.13, 0.3], [3.01, 0.26, 0.32], [4.17, 0.16, 0.2], [5.43, 0.08, 0.13], [6.8, 0.045, 0.09], [8.2, 0.025, 0.06]];
    const T = 4.6 * (392 / f) ** 0.6 * long, modes = [];
    for (const [k, a, t] of P) {
        const hi = 1 / (1 + (k * f * (0.16 + 0.5 * far) / (2400 * (0.5 + vel))) ** 2), w = 0.25 + r() * 0.9;
        modes.push([k * f, a * hi * 0.72, T * t], [k * f + w * sqrt(k), a * hi * 0.38, T * t * 0.9]);
    }
    return struck({ modes, seed, dur: T * 1.6, ramp: 0.0016, win: 0.25, noise: [0.12 * (1 - 0.6 * far), 0.004, 500, 4200] });
}

// An upright piano with the felt strip down: a round attack, few partials, the hammer's thud and
// the key bed louder than usual because the microphone is inside.
export function felt({ note, vel = 0.4, dur = 3, seed = 1 }) {
    const f = midi(note), r = rng(seed), B = 0.00042 * (f / 262) ** 0.8, T = 6.2 * (262 / f) ** 0.75, modes = [];
    for (let k = 1; k <= 14; k++) {
        const fk = k * f * sqrt(1 + B * k * k);
        if (fk > 7000) break;
        const a = (exp(-(k - 1) * (0.92 - 0.42 * vel)) * (0.25 + abs(sin((k * PI) / 8.3)))) / 0.62, t = T / (1 + 0.42 * (k - 1));
        for (const [c, g, q] of [[-0.55, 0.42, 0.3], [0.1, 0.36, 0.42], [0.6, 0.2, 1.15]])
            modes.push([fk * 2 ** (c / 1200), a * g * (1 + r.pm(0.12)), t * q]);
    }
    const y = struck({ modes, seed, dur: dur + 0.35, ramp: 0.0045, win: 0.16 });
    const h = struck({ seed: seed + 7, dur: 0.16, ramp: 0.002, win: 0.05, modes: [[92, 0.6, 0.12], [171, 0.5, 0.09], [327, 0.3, 0.06], [540, 0.14, 0.04]], noise: [0.5, 0.012, 80, 900] });
    for (let i = 0; i < h.length; i++) y[i] += h[i] * 0.34;
    for (let i = round(dur * SR); i < y.length; i++) y[i] *= exp(-(i - dur * SR) / (0.075 * SR));  // the damper
    return tail(y);
}

// ── wood ───────────────────────────────────────────────────────────────────────────────────
// A hollow block: the cavity speaks, the two faces click.
export const block = (f, vel = 0.6, seed = 1, long = 1) => struck({
    seed, dur: 0.3 * long, ramp: 0.0005, win: 0.04, drop: 0.012,
    modes: [[f, 1, 0.12 * long], [f * 1.52, 0.2, 0.05], [f * 2.41, 0.3 * (0.4 + vel), 0.034], [f * 3.86, 0.12 * (0.3 + vel), 0.02], [f * 0.5, 0.16, 0.06]],
    noise: [0.3 * (0.3 + vel), 0.0018, 700, 5200],
});
// A piece of veneer pressed into its bed: air, then the board under it, then the snap of the fit.
export const press = (f, vel = 0.6, seed = 1) => {
    const r = rng(seed + 31);
    return struck({
        seed, dur: 0.24, ramp: 0.0011, win: 0.04,
        modes: [[f * (1 + r.pm(0.012)), 0.9, 0.085], [f * 1.63, 0.34, 0.05], [f * 2.72, 0.2 * (0.4 + vel), 0.028], [148 + r.pm(8), 0.55, 0.07], [226 + r.pm(9), 0.4, 0.055]],
        noise: [[0.42, 0.007, 160, 1500], [0.3 * (0.4 + vel), 0.0013, 1800, 6500]],
    });
};
export const claves = (vel = 0.6, seed = 1) => struck({
    seed, dur: 0.16, ramp: 0.0004, win: 0.04,
    modes: [[1490, 1, 0.062], [1523, 0.4, 0.05], [2870, 0.2, 0.03], [4350, 0.1 * vel, 0.018], [640, 0.12, 0.03]], noise: [0.2, 0.0012, 1200, 6000],
});
export function castanets(vel = 0.6, seed = 1) {          // two shells: one click is really two
    const r = rng(seed), d = 1 + r.pm(0.03);
    const one = (k, a) => struck({
        seed: seed + k, dur: 0.09, ramp: 0.0003, win: 0.03, norm: false,
        modes: [[1130 * d * k, a, 0.032], [1720 * d * k, a * 0.55, 0.024], [2640 * d * k, a * 0.4, 0.016], [3900 * d, a * 0.16 * vel, 0.01], [610, a * 0.25, 0.025]], noise: [a * 0.45, 0.0016, 900, 6500],
    });
    const y = new Float64Array(round(0.12 * SR)), a = one(1, 1), b = one(1.09, 0.6), gap = round((0.004 + r() * 0.005) * SR);
    for (let i = 0; i < a.length; i++) { y[i] += a[i]; if (i + gap < y.length) y[i + gap] += b[i]; }
    return level(y, 0.03);
}
export const cajon = (vel = 0.6, seed = 1) => struck({     // the middle of the front board
    seed, dur: 0.42, ramp: 0.0016, win: 0.08, drop: 0.09,
    modes: [[82, 1, 0.24], [131, 0.5, 0.17], [212, 0.36, 0.11], [347, 0.22, 0.07], [560, 0.12, 0.045]],
    noise: [[0.32, 0.011, 120, 900], [0.1 * vel, 0.004, 900, 3600]],
});
export const cajonSlap = (vel = 0.5, seed = 1) => struck({  // its upper edge, with the fingers
    seed, dur: 0.24, ramp: 0.0006, win: 0.05,
    modes: [[238, 0.7, 0.075], [421, 0.5, 0.055], [693, 0.4, 0.04], [1170, 0.26, 0.026], [1860, 0.16, 0.018]],
    noise: [[0.55, 0.009, 500, 3800], [0.22 * vel, 0.018, 1500, 5200]],
});
export const tock = (vel = 0.5, seed = 1, low = false) => struck({  // a wall clock in a wooden case
    seed, dur: 0.3, ramp: 0.0005, win: 0.04,
    modes: (low ? [[318, 0.8, 0.1], [742, 0.9, 0.05], [1330, 0.35, 0.028], [2150, 0.14, 0.014]] : [[352, 0.7, 0.09], [905, 0.9, 0.045], [1580, 0.4, 0.026], [2520, 0.16, 0.013]])
        .concat([[166, 0.35, 0.11]]),
    noise: [0.35 * (0.4 + vel), 0.0022, 700, 5000],
});
// The flat of the hand on the strings and the top: everything stops, and the box says «tup».
export const thunk = (vel = 0.6, seed = 1) => struck({
    seed, dur: 0.2, ramp: 0.0012, win: 0.05,
    modes: [[104, 1, 0.09], [196, 0.8, 0.07], [288, 0.45, 0.05], [474, 0.3, 0.035], [708, 0.2, 0.025]],
    noise: [[0.5, 0.006, 200, 2600], [0.16 * vel, 0.0016, 2000, 6000]],
});
// An anís bottle and a spoon, the percussion of a Christmas at home: the handle runs down the
// diamonds of the glass, and each ridge is a small click of glass with some air inside.
export function bottle(vel = 0.5, seed = 1, dur = 0.13) {
    const r = rng(seed), n = round((dur + 0.09) * SR), y = new Float64Array(n), ridges = 13;
    for (let k = 0; k < ridges; k++) {
        const s0 = round((((k + r.pm(0.18)) / ridges) ** 0.92 || 0) * dur * SR), a = (0.55 + 0.45 * r()) * sin((PI * (k + 1.4)) / (ridges + 1.6));
        const c = struck({
            seed: seed + k, dur: 0.05, ramp: 0.0003, norm: false,
            modes: [[2310, 0.5, 0.022], [3170, 0.42, 0.018], [4460, 0.34, 0.013], [6120, 0.2, 0.009], [890, 0.3, 0.02]].map(([f, g, t]) => [f * (1 + r.pm(0.035)), g * (1 + r.pm(0.4)), t]),
            noise: [0.4 * (0.5 + vel), 0.0012, 1200, 7500],
        });
        for (let i = 0; i < c.length && max(0, s0) + i < n; i++) y[max(0, s0) + i] += a * c[i];
    }
    return tail(level(y, 0.08));
}
// Graphite on wood: thousands of tiny catches of the grain, heard through the pencil and the board.
export function scratch({ dur = 0.1, vel = 0.5, seed = 1, speed = 1, env = (u) => sin(PI * u ** 0.7) }) {
    const r = rng(seed), n = round((dur + 0.05) * SR), x = new Float64Array(n), m = round(dur * SR);
    let grain = 0, next = 0, fib = 1;
    for (let i = 0; i < m; i++) {
        if (i >= next) { fib = 0.35 + 0.65 * r(); next = i + (SR * (0.003 + 0.009 * r())) / speed; }  // crossing a fibre
        grain += 0.06 * (fib - grain);
        x[i] = (r() < 0.09 ? r.n() * 2.2 : r.n() * 0.35) * grain * max(0, env(i / m));
    }
    const pencil = body(x, [[1240, 3.2, 0.7], [2350, 3, 0.75], [3700, 2.6, 0.55], [5600, 2, 0.3]].map(([f, q, g]) => [f * (0.9 + 0.12 * speed), q, g]), 0.05);
    const board = body(x, [[228, 7, 1.1], [417, 8, 1], [736, 8, 0.8]], 0);
    for (let i = 0; i < n; i++) pencil[i] += board[i] * 0.55;
    filt(pencil, ['hp', 160, 0.7], ['lp', 7000, 0.7]);
    return tail(level(pencil, min(0.1, dur)));
}
// A small tambourine: a soft skin and six pairs of jingles that go on touching for a moment.
export function pandereta(vel = 0.4, seed = 1, shake = false) {
    const r = rng(seed), n = round(0.34 * SR), y = new Float64Array(n);
    for (let j = 0; j < 7; j++) {
        const f = 3300 + 3900 * r(), hits = shake ? 4 : 3;
        for (let h = 0, at = (shake ? 0.012 : 0.0015) * r(); h < hits; h++, at += 0.009 + 0.02 * r()) {
            const a = 0.62 ** h * (0.5 + 0.5 * r()), s0 = round(at * SR);
            for (const [k, g, t] of [[1, 0.5, 0.11], [1.37, 0.45, 0.09], [1.83, 0.36, 0.07], [2.41, 0.22, 0.05]]) {
                const w = (TAU * min(15000, f * k * (1 + r.pm(0.02)))) / SR, dk = 6.9 / (t * (0.7 + 0.6 * r()) * SR), p = r() * TAU;
                for (let i = s0; i < min(n, s0 + round(t * 1.4 * SR)); i++) y[i] += a * g * sin(w * i + p) * exp(-dk * (i - s0)) * min(1, (i - s0) / 14);
            }
        }
    }
    if (!shake) {
        const s = struck({ seed: seed + 3, dur: 0.2, ramp: 0.001, modes: [[214, 1, 0.1], [338, 0.6, 0.07], [497, 0.4, 0.05]], noise: [0.5, 0.006, 200, 2200], norm: false });
        for (let i = 0; i < s.length; i++) y[i] += s[i] * 2.4;
    }
    filt(y, ['lp', 9500, 0.7]);
    return tail(level(y, 0.05));
}

// ── bowed strings ──────────────────────────────────────────────────────────────────────────
// Every note is several players: each with its own pitch (a slow drift, a vibrato that arrives
// late and never keeps exact time), its own attack, its own place on the stage. The wave is a
// bowed string's (harmonics 1/n, band-limited), and the wooden body comes after, on the whole
// section (`strings`): its many narrow resonances are what turn vibrato into life.
const tables = new Map();
function bowTable(f) {
    const H = max(3, min(64, floor(10500 / f)));
    if (!tables.has(H)) {
        const N = 4096, t = new Float64Array(N + 1);
        for (let h = 1; h <= H; h++) {
            const a = (h % 7 === 0 ? 0.55 : 1) / h ** 1.02;   // bowed near a seventh of the string
            for (let i = 0; i <= N; i++) t[i] += a * sin((TAU * h * i) / N);
        }
        tables.set(H, t);
    }
    return tables.get(H);
}
const VIOLIN = [[128, 5, 0.12], [193, 7, 0.4], [276, 11, 0.6], [392, 11, 0.42], [462, 13, 0.55], [548, 13, 0.5]];
{
    const r = rng(77);
    for (let f = 640; f < 5200; f *= 1.135) VIOLIN.push([f, 11 + r() * 7, (0.26 + 0.26 * r()) * (f > 2000 && f < 3000 ? 1.25 : 1) * (f > 3200 ? 0.6 : 1)]);
}
// A good player evens out the wolf notes of the box: three quarters of the difference is played away.
const evened = new Map();
function even(note) {
    if (!evened.has(note)) {
        const n = round(0.3 * SR), x = new Float64Array(n), f = midi(note), tab = bowTable(f * 1.02), k = 1 - exp((-TAU * (2000 + 1.1 * f)) / SR);
        for (let i = 0, a = 0, b = 0; i < n; i++) { a += k * (tab[floor(((i * f * 4096) / SR) % 4096)] - a); b += k * (a - b); x[i] = b; }
        evened.set(note, (0.55 / loudest(body(x, VIOLIN, 0.4), 0.15)) ** 0.75);
    }
    return evened.get(note);
}
export function bow(bus, { t, dur, note, vel = 0.5, players = 5, attack = 0.18, release = 0.35, pan = 0, width = 0.5, bright = 1, swell = 0, seed = 1, vib = 1, from = 0 }) {
    const r = rng(seed), f0 = midi(note), tab = bowTable(f0 * 1.02), n = round((dur + release * 1.6) * SR), ev = even(note);
    const tune = Array.from({ length: players }, () => r.n() * 6), mean = tune.reduce((a, b) => a + b, 0) / players;
    for (let p = 0; p < players; p++) {
        const late = p === 0 ? 0 : r() * 0.03, s0 = round((t + late) * SR), cents = players > 1 ? tune[p] - mean : 0;
        const rate = 5.1 + r() * 0.9, depth = (6 + r() * 6) * vib * (note < 50 ? 0.7 : 1), onset = 0.2 + r() * 0.3, amp = (0.8 + 0.4 * r()) / sqrt(players);
        const at = attack * (0.8 + 0.5 * r()), pp = max(-1, min(1, pan + (players > 1 ? (p / (players - 1) - 0.5) * 2 * width : 0)));
        const gl = cos(((pp + 1) * PI) / 4), gr = sin(((pp + 1) * PI) / 4);
        const p1 = r() * TAU, p2 = r() * TAU, p3 = r() * TAU, w1 = 0.31 + r() * 0.3, w2 = 0.9 + r() * 0.5;
        let ph = r() * 4096, lp = 0, lp2 = 0, nz = 0, vph = r() * TAU, inc = 0, k = 0, env = 0;
        for (let i = 0; i < n; i++) {
            if ((i & 31) === 0) {
                const s = i / SR, u = max(0, min(1, (s - onset) / 0.7));
                vph += (TAU * rate * (1 + 0.07 * sin(w2 * s * TAU + p2)) * 32) / SR;
                const c = cents + 3.2 * sin(TAU * w1 * s + p1) + 1.6 * sin(TAU * w2 * s + p3) + depth * u * sin(vph) + from * 100 * exp(-s / 0.045);
                inc = (4096 * f0 * 2 ** (c / 1200)) / SR;
                const rise = smooth(s / at), fall = s > dur ? exp(-(s - dur) / (release * 0.42)) : 1;
                env = rise * fall * (1 + swell * smooth(s / dur)) * (1 + 0.05 * sin(vph + 1) * u + 0.04 * sin(TAU * w2 * s + p1));
                const cut = (700 + 2600 * vel * bright + 1.1 * f0) * (0.45 + 0.55 * rise * fall) * (1 + 0.5 * swell * smooth(s / dur));
                k = 1 - exp((-TAU * cut) / SR);
            }
            ph += inc; if (ph >= 4096) ph -= 4096;
            const j = ph | 0, w = tab[j] + (tab[j + 1] - tab[j]) * (ph - j);
            nz += 0.35 * (r() - 0.5 - nz);
            lp += k * (w + nz * 0.22 - lp); lp2 += k * (lp - lp2);
            const y = lp2 * env * amp * vel * ev, m = s0 + i;
            if (m >= 0 && m < bus.L.length) { bus.L[m] += y * gl; bus.R[m] += y * gr; }
        }
    }
}
export function stringsBody(bus, from, to) {
    const modes = VIOLIN, a = floor(from * SR), b = floor(to * SR);
    for (const [ch, k] of [['L', 0.985], ['R', 1.018]]) {
        const y = body(bus[ch].subarray(a, b), modes.map(([f, q, g]) => [f * k, q, g]), 0.4);
        filt(y, ['hp', 55, 0.7], ['lp', 6500, 0.6]);
        bus[ch].set(y, a);
    }
}

// ── the room ───────────────────────────────────────────────────────────────────────────────
export function fft(re, im, inv) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) {
        let bit = n >> 1;
        for (; j & bit; bit >>= 1) j ^= bit;
        j ^= bit;
        if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; }
    }
    for (let len = 2; len <= n; len <<= 1) {
        const h = len >> 1, a = ((inv ? 1 : -1) * TAU) / len, C = new Float64Array(h), S = new Float64Array(h);
        for (let k = 0; k < h; k++) { C[k] = cos(a * k); S[k] = sin(a * k); }
        for (let i = 0; i < n; i += len) for (let k = 0; k < h; k++) {
            const p = i + k, q = p + h, xr = re[q] * C[k] - im[q] * S[k], xi = re[q] * S[k] + im[q] * C[k];
            re[q] = re[p] - xr; im[q] = im[p] - xi; re[p] += xr; im[p] += xi;
        }
    }
    if (inv) for (let i = 0; i < n; i++) { re[i] /= n; im[i] /= n; }
}
// A wood-panelled room, 1.6 s: a handful of early reflections, then a tail whose bands die at
// their own pace (the highs first), different in each ear.
export function room({ t60 = 1.6, seed = 5, pre = 0.012 } = {}) {
    const n = round(t60 * 1.35 * SR), bands = [[125, 1.02], [250, 1.08], [500, 1], [1000, 0.9], [2000, 0.72], [4000, 0.48], [8000, 0.28]];
    return [0, 1].map((ch) => {
        const r = rng(seed + ch * 101), h = new Float64Array(n), e = rng(seed + 50);
        for (const [f, k] of bands) {
            const s = new Float64Array(n), tilt = 1 / (1 + (f / 1500) ** 1.3);
            for (let i = 0; i < n; i++) s[i] = r.n();
            filt(s, ['bp', f, 1.1], ['bp', f, 1.1]);
            for (let i = 0; i < n; i++) { const t = i / SR; h[i] += s[i] * exp((-6.9078 * t) / (t60 * k)) * (1 - exp(-t / 0.018)) * tilt; }
        }
        for (let i = 0; i < 9; i++) {
            const at = round((0.007 + 0.052 * ((i + e()) / 9) ** 1.2 + (ch ? 0.0011 : 0) * (i % 2 ? 1 : -1)) * SR), g = (r() < 0.5 ? -1 : 1) * 0.5 * 0.8 ** i;
            for (let k = 0; k < 24; k++) h[at + k] += g * exp(-k / 5) * 0.3;
        }
        let e2 = 0;
        for (const v of h) e2 += v * v;
        const p = round(pre * SR), out = new Float64Array(n + p);
        for (let i = 0; i < n; i++) out[i + p] = (0.45 * h[i]) / sqrt(e2);  // (a tone in the middle comes back at about its own level)
        return filt(out, ['hp', 120, 0.7]);
    });
}
export function convolve(x, h) {                          // overlap-add; the result keeps x's length
    const N = 1 << 18, step = N - h.length, Hr = new Float64Array(N), Hi = new Float64Array(N), y = new Float64Array(x.length);
    Hr.set(h); fft(Hr, Hi);
    for (let a = 0; a < x.length; a += step) {
        const re = new Float64Array(N), im = new Float64Array(N);
        re.set(x.subarray(a, min(x.length, a + step)));
        fft(re, im);
        for (let i = 0; i < N; i++) { const t = re[i] * Hr[i] - im[i] * Hi[i]; im[i] = re[i] * Hi[i] + im[i] * Hr[i]; re[i] = t; }
        fft(re, im, true);
        for (let i = 0; i < N && a + i < y.length; i++) y[a + i] += re[i];
    }
    return y;
}

// ── files ──────────────────────────────────────────────────────────────────────────────────
export function writeWav(file, chans) {                   // 24-bit PCM
    const n = chans[0].length, c = chans.length, b = Buffer.alloc(44 + n * c * 3);
    b.write('RIFF', 0); b.writeUInt32LE(b.length - 8, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16);
    b.writeUInt16LE(1, 20); b.writeUInt16LE(c, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * c * 3, 28);
    b.writeUInt16LE(c * 3, 32); b.writeUInt16LE(24, 34); b.write('data', 36); b.writeUInt32LE(n * c * 3, 40);
    let o = 44;
    for (let i = 0; i < n; i++) for (let k = 0; k < c; k++, o += 3) {
        const v = max(-8388607, min(8388607, round(chans[k][i] * 8388607)));
        b[o] = v & 255; b[o + 1] = (v >> 8) & 255; b[o + 2] = (v >> 16) & 255;
    }
    fs.writeFileSync(file, b);
}
