// The last train · the players. Every instrument adds itself to a Bus (audio/dsp.mjs); times in seconds.
//   piano(bus, t, midi, vel, hold)        a felt upright: two or three strings a key, double decay, dampers, action
//   Bow(bus, notes, o)                    one bowed player (solo cello, or one desk of a section)
//   section(notes, o)                     several desks, three bodies, spread over the stage
//   clarinet(bus, notes, o)  harmonium(bus, notes, o)
//   box / celesta / tubular / sleigh / drum
import { SR, TAU, hz, db, clamp, seg, smooth, lerp, rng, gauss, drift, Bus, convolve, modes, lowpass, highpass, bandpass } from './dsp.mjs';

// ---- bodies: a dense set of resonances, as a stereo impulse response (two microphones, so two mixtures)
export function body({ seed, main = [], from = 200, to = 5000, count = 80, q = 28, shape = () => 1, direct = 0.5, length = 0.16, width = 0.5, hp = 0 }) {
    const n = Math.round(length * SR), l = new Float64Array(n), r = new Float64Array(n), R = rng('body' + seed);
    const all = main.map(([f, Q, a]) => ({ f, Q, a }));
    for (let i = 0; i < count; i++) { const k = (i + 0.2 + 0.6 * R()) / count, f = from * Math.pow(to / from, Math.pow(k, 0.82)); all.push({ f, Q: q * (0.7 + 0.7 * R()), a: shape(f) * (0.45 + 0.75 * R()) }); }
    for (const m of all) {
        const w = TAU * m.f / SR, kd = Math.PI * m.f / m.Q / SR, p = R() * TAU, d = (R() - 0.5) * 2 * width, gl = m.a * (1 - d * 0.5) * kd * 2, gr = m.a * (1 + d * 0.5) * kd * 2, dp = (R() - 0.5) * 2.4 * width;
        for (let i = 0; i < n; i++) { const e = Math.exp(-kd * i); if (e < 1e-4) break; l[i] += gl * e * Math.sin(w * i + p); r[i] += gr * e * Math.sin(w * i + p + dp); }
    }
    for (let i = 0; i < n; i++) { const f = 1 - smooth(seg(i / n, 0.7, 1)); l[i] *= f; r[i] *= f; }
    l[0] += direct; r[0] += direct;
    if (hp) for (const x of [l, r]) { const h = highpass(hp); for (let i = 0; i < n; i++) x[i] = h(x[i]); }
    return [l, r];
}
export function throughBody(mono, ir, pan = 0) {
    const [l, r] = convolve(mono, null, ir[0], ir[1]), b = new Bus(0); b.n = mono.length;
    const gl = Math.cos((pan + 1) * Math.PI / 4) * Math.SQRT2, gr = Math.sin((pan + 1) * Math.PI / 4) * Math.SQRT2;
    for (let i = 0; i < b.n; i++) { l[i] *= gl; r[i] *= gr; } b.L = l; b.R = r; return b;
}

// ---- the felt piano
// Each key is always the same key: its strings' mistuning, the strength and the decay of each partial come from
// the key's own seed. A partial is three decaying sines: two strings a hair apart (they beat) that die fast, and the
// slow aftersound. The hammer wears felt: the spectrum falls early and opens with the velocity.
export function piano(bus, t0, midi, vel, hold, { seed = '', soft = 0 } = {}) {
    const K = rng('key' + midi), H = rng('hit' + midi + '@' + t0.toFixed(3) + seed), stretch = 0.6 * Math.pow((midi - 62) / 12, 3) * 0.35 + (K() - 0.5) * 2.6;
    const f0 = hz(midi + stretch / 100), v = clamp(vel * (1 + (H() - 0.5) * 0.06), 0.02, 1);
    const B = Math.exp(0.0926 * midi - 13.64) + Math.exp(-0.0847 * midi - 5.82);
    const fc = (195 + 430 * v) * Math.pow(f0 / 262, 0.42) * (1 - soft * 0.3), strike = 0.118 + 0.012 * (K() - 0.5), spread = (0.25 + 0.55 * K()) * (midi < 45 ? 0.5 : 1);
    const base = 4.2 * Math.pow(2, (midi - 38) / 30), tau = 0.075 + 0.105 * Math.pow(262 / f0, 0.55);
    const life = Math.min(12, hold + tau * 8), n = Math.min(bus.n - Math.round(t0 * SR), Math.round(life * SR)); if (n <= 0) return;
    const l = new Float32Array(n), r = new Float32Array(n), key = clamp((midi - 60) / 34, -1, 1) * 0.34;
    let loud = 1e-9;
    for (let p = 1; p <= 44; p++) {
        const f = p * f0 * Math.sqrt(1 + B * p * p), u = [K(), K(), K(), K(), K(), K()];
        if (f > 9000) break;
        const comb = Math.max(0.12, Math.abs(Math.sin(p * Math.PI * strike))) / Math.sin(Math.PI * strike);
        const a = Math.pow(comb, 0.85) / Math.sqrt(1 + Math.pow(f / fc, 4.3)) / (1 + Math.pow(f / 3200, 3)) * (f * f / (f * f + 62 * 62)) * db((u[0] - 0.5) * 6);
        if (a < 2e-4) continue;
        const fast = (base + 6 * Math.pow(Math.max(0, f - f0) / 1000, 1.1)) * (0.72 + 0.62 * u[1]), slow = fast * 0.34;
        { const c = 2 * fast / 8.686 * 0.4; loud += a * a * (1 + 1.5 * f * f / (f * f + 2.4e6)) * f ** 4 / (f * f + 3000) ** 2 * (1 - Math.exp(-c)) / c; }
        const cents = spread * (0.5 + u[2]), parts = [[f, a * 0.5, fast], [f * Math.pow(2, cents / 1200), a * 0.36, fast * 0.93], [f * Math.pow(2, (cents * 0.45 + 0.12) / 1200), a * 0.17, slow]];
        const na = Math.round(SR * (0.0105 - 0.005 * v) * Math.pow(262 / f, 0.18)), pan = key + (u[3] - 0.5) * 0.5, gl = Math.cos((pan + 1) * Math.PI / 4), gr = Math.sin((pan + 1) * Math.PI / 4), dph = (u[4] - 0.5) * Math.min(1.5, 0.35 + f / 1400);
        for (const [q, amp, rate] of parts) {
            const w = TAU * q / SR, k = Math.pow(10, -rate / 20 / SR), c = Math.cos(w) * k, s = Math.sin(w) * k, m = Math.min(n, Math.round(SR * (78 + 20 * Math.log10(amp)) / rate));
            const lc = Math.cos(-dph / 2) * gl, ls = Math.sin(-dph / 2) * gl, rc = Math.cos(dph / 2) * gr, rs = Math.sin(dph / 2) * gr;
            let x = amp, y = 0;
            for (let i = 0; i < m; i++) {
                const nx = x * c - y * s; y = x * s + y * c; x = nx;
                const e = i < na ? 0.5 - 0.5 * Math.cos(Math.PI * i / na) : 1;
                l[i] += (y * lc + x * ls) * e; r[i] += (y * rc + x * rs) * e;
            }
        }
    }
    // every key is voiced to the same loudness (the bass a little over it); what is left to the player is the velocity
    const voice = db(clamp((66 - midi) / 28, -0.6, 1.2) * 1.8) * 0.75 / Math.sqrt(loud);
    for (let i = 0; i < n; i++) { l[i] *= voice; r[i] *= voice; }
    // the action: the hammer's felt on the string, then the key on its bed, felt through the wood
    const g = Math.pow(v, 1.45), lp = lowpass(700 + 900 * v), hp = highpass(140), nf = Math.min(n, Math.round(0.09 * SR));
    for (let i = 0; i < nf; i++) { const t = i / SR, x = hp(lp(gauss(H))) * (1 - Math.exp(-t / 0.0022)) * Math.exp(-t / 0.012) * 0.3; l[i] += x; r[i] += x * 0.9; }
    for (const [f, a, d] of [[71, 0.1, 170], [103, 0.13, 210], [148, 0.1, 260], [214, 0.07, 330], [305, 0.045, 420], [432, 0.03, 520], [690, 0.016, 640]]) {
        const w = TAU * f * (0.96 + 0.08 * H()) / SR, k = Math.pow(10, -d / 20 / SR), at = Math.round(0.004 * SR), am = a * (0.7 + 0.6 * H()), pl = 0.8 + 0.4 * H();
        for (let i = at, e = 1; i < Math.min(n, at + SR * 0.4); i++) { e *= k; const x = 1.7 * am * e * Math.sin(w * (i - at)) * Math.min(1, (i - at) / 180); l[i] += x * pl; r[i] += x * (2 - pl); }
    }
    // the damper: felt again, so it takes its time
    const h = Math.round(hold * SR), kd = Math.exp(-1 / (tau * SR)), i0 = Math.round(t0 * SR);
    for (let i = h, e = 1; i < n; i++) { e *= kd; l[i] *= e; r[i] *= e; }
    if (h < n) { const q = lowpass(420), m = Math.min(n - h, Math.round(0.12 * SR)); for (let i = 0; i < m; i++) { const t = i / SR, x = q(gauss(H)) * 0.035 * (1 - Math.exp(-t / 0.006)) * Math.exp(-t / 0.025); l[h + i] += x; r[h + i] += x; } }
    for (let i = 0; i < n; i++) if (i0 + i >= 0) { bus.L[i0 + i] += l[i] * g; bus.R[i0 + i] += r[i] * g; }
}
/** The pedal going down: a rod, a felt rail leaving the strings. Only heard when the piano is alone. */
export function pedal(bus, t, lv) {
    const R = rng('pedal' + t), i0 = Math.round(t * SR), lp = lowpass(900), hp = highpass(180);
    modes(bus, t, [[58, .5, 130], [97, .4, 170], [163, .2, 230], [271, .1, 300]].map(([f, a, r]) => ({ f: f * (0.95 + 0.1 * R()), a: a * lv, r, pan: -0.1, ph: R() * 6 })), { attack: 0.012 });
    for (let i = 0; i < SR * 0.22; i++) { const s = i / SR, x = hp(lp(gauss(R))) * 0.16 * lv * (1 - Math.exp(-s / 0.03)) * Math.exp(-s / 0.05); if (i0 + i < bus.n) { bus.L[i0 + i] += x; bus.R[i0 + i] += x * 0.8; } }
}
/** What a piano adds with the pedal down: every free string answers. Convolve the dry piano with this, quietly. */
export function openStrings(seed = 'open') {
    const n = Math.round(3.2 * SR), l = new Float64Array(n), r = new Float64Array(n), R = rng(seed);
    for (let m = 26; m <= 86; m++) for (let p = 1; p <= 5; p++) {
        const f = hz(m + (R() - 0.5) * 0.03) * p; if (f > 2600) break;
        const a = 1 / p / Math.sqrt(1 + (f / 500) ** 2), rate = (9 + 9 * f / 1000) * (0.7 + 0.6 * R()), w = TAU * f / SR, k = Math.pow(10, -rate / 20 / SR), ph = R() * TAU, dp = (R() - 0.5) * 3, pan = R();
        let e = a; for (let i = 0; i < n && e > 1e-4; i++) { e *= k; const b = 1 - Math.exp(-i / (SR * 0.03)); l[i] += e * b * Math.sin(w * i + ph) * (1.3 - 0.6 * pan); r[i] += e * b * Math.sin(w * i + ph + dp) * (0.7 + 0.6 * pan); }
    }
    let q = 0; for (let i = 0; i < n; i++) q += l[i] ** 2 + r[i] ** 2; q = 1 / Math.sqrt(q / 2);
    for (let i = 0; i < n; i++) { const f = q * (1 - smooth(seg(i / n, 0.8, 1))); l[i] *= f; r[i] *= f; }
    return [l, r];
}

// ---- bowed strings
// notes: [t, length, midi, level 0–1, { … }]. A phrase is one line: a note that begins before the last one has ended is
// slurred to it (the pitch glides, the bow does not stop). The string is a band-limited sawtooth whose corner is rounded
// by a light bow; vibrato comes late and is never two times the same; the body is put on afterwards by the caller.
export const BOW = {
    violin: { bright: 2900, vib: 5.7, depth: 15, noise: 0.02, attack: 0.13, release: 0.22 },
    viola: { bright: 2150, vib: 5.4, depth: 14, noise: 0.022, attack: 0.15, release: 0.24 },
    cello: { bright: 1600, vib: 5.1, depth: 15, noise: 0.024, attack: 0.16, release: 0.28 },
    bass: { bright: 640, vib: 4.4, depth: 7, noise: 0.03, attack: 0.2, release: 0.32 },
};
export function Bow(out, notes, o = {}) {
    const P = { ...BOW[o.kind ?? 'cello'], ...o }, R = rng('bow' + (o.seed ?? 0)), late = o.late ?? 0;
    const wander = drift('w' + o.seed, 0.7), breath = drift('b' + o.seed, 3.1), rateD = drift('r' + o.seed, 0.6), depthD = drift('d' + o.seed, 1.3), off = (o.detune ?? 0);
    // phrases
    const phrases = []; for (const q of notes) { const [t, len] = q, last = phrases[phrases.length - 1], prev = last?.[last.length - 1]; if (prev && t <= prev[0] + prev[1] + 0.02 && !q[4]?.fresh) last.push(q); else phrases.push([q]); }
    for (const ph of phrases) {
        const atk = ph[0][4]?.attack ?? P.attack, lead = Math.min(0.03, atk * 0.1);   // a slow bow starts before the beat, so that the note is there on it
        const jit = (o.jitter ?? 0) * (R() - 0.5) * 2 + late, a = Math.max(0, ph[0][0] + jit - lead), z = ph[ph.length - 1], end = z[0] + z[1] + jit, rel = z[4]?.release ?? P.release;
        const i0 = Math.round(a * SR), n = Math.min(out.length - i0, Math.round((end - a + rel * 5) * SR)), f1 = lowpass(P.bright, 0.62), f2 = lowpass(P.bright * 2.4, 0.55), nb = bandpass(P.bright * 0.9, 0.8), nb2 = highpass(300);
        let phase = R(), phV = R() * TAU, k = 0, cents = 0, inc = 0, dinc = 0, a0 = 0, da = 0, bn = 0;
        const step = 48, glide = ph.map((q, i) => (i ? (q[4]?.glide ?? P.glide ?? 0.02) : 0)), starts = ph.map((q, i) => q[0] + jit - (i ? 0 : lead) + (i ? (R() - 0.5) * (o.jitter ?? 0) : 0));
        for (let i = 0; i < n; i++) {
            if (i % step === 0) {
                const t = a + i / SR; while (k + 1 < ph.length && t >= starts[k + 1] - glide[k + 1] * 0.35) k++;
                const q = ph[k], since = t - starts[k], from = k ? ph[k - 1][2] : q[2], gl = glide[k] ? smooth(clamp((since + glide[k] * 0.35) / glide[k])) : 1, midi = lerp(from, q[2], gl);
                const lv = q[4]?.shape ? q[3] * q[4].shape(clamp(since / q[1])) : q[3], pl = k ? (ph[k - 1][4]?.shape ? ph[k - 1][3] * ph[k - 1][4].shape(1) : ph[k - 1][3]) : lv;
                const level = lerp(pl, lv, smooth(clamp(since / 0.16 + 0.3))) * (k && !q[4]?.slur ? 1 - 0.3 * Math.exp(-(((since - 0.01) / 0.035) ** 2)) : 1);
                const on = 1 - Math.exp(-Math.pow(Math.max(0, t - a) / atk, 1.4) * 2.2), offE = t > end ? Math.exp(-(t - end) / rel * 2.4) * (1 - smooth(seg(t, end + rel * 3.6, end + rel * 5))) : 1;
                const vibOn = smooth(seg(since, 0.12, 0.12 + (q[4]?.vibIn ?? 0.45))) * clamp(q[1] / 0.5, 0.15, 1) * (q[4]?.vib ?? 1);
                phV += TAU * (P.vib * (1 + 0.09 * rateD(t))) * step / SR;
                const vib = Math.sin(phV) * P.depth * (0.75 + 0.35 * depthD(t)) * vibOn;
                cents = off + 5 * wander(t) + vib - 16 * Math.exp(-(t - a) / 0.05) * Math.min(1, atk * 5);
                const f = hz(midi + cents / 100); inc = f / SR;
                const target = level * on * offE * (1 + 0.07 * breath(t)); da = (target - a0) / step;
                const br = P.bright * (0.55 + 0.75 * Math.sqrt(clamp(level * on * offE))) * Math.pow(2, clamp((midi - 60) / 48, -0.4, 0.5)); f1.set(br); f2.set(br * 2.4);
                bn = P.noise * (1 + 7 * Math.exp(-(t - a) / (0.045 + atk * 0.25)) + (k ? 2 * Math.exp(-Math.abs(since) / 0.04) : 0));
            }
            phase += inc * (1 + 0.0016 * (R() - 0.5)); if (phase >= 1) phase -= 1;
            let s = 2 * phase - 1; if (phase < inc) { const x = phase / inc; s -= x + x - x * x - 1; } else if (phase > 1 - inc) { const x = (phase - 1) / inc; s -= x * x + x + x + 1; }
            a0 += da; const j = i0 + i; if (j < 0) continue;
            const w = nb2(nb(R() * 2 - 1)) * bn * 9 * (0.35 + 0.65 * phase * phase);
            out[j] += (f2(f1(s)) + w) * a0;
        }
    }
}
const VIOLIN = (s) => body({ seed: 'violin' + s, main: [[276, 14, 0.9], [452, 26, 1.0], [543, 28, 1.05]], from: 640, to: 6500, count: 70, q: 26, shape: (f) => (f < 1300 ? 0.75 : f < 2100 ? 0.5 : f < 3100 ? 0.72 : 0.72 * Math.pow(3100 / f, 1.7)), direct: 0.1, hp: 170 });
const VIOLA = (s) => body({ seed: 'viola' + s, main: [[212, 14, 0.95], [345, 24, 1.05], [421, 26, 1.0]], from: 500, to: 5600, count: 70, q: 25, shape: (f) => (f < 1000 ? 0.85 : f < 1700 ? 0.55 : f < 2500 ? 0.6 : 0.6 * Math.pow(2500 / f, 1.7)), direct: 0.1, hp: 110 });
const CELLO = (s) => body({ seed: 'cello' + s, main: [[98, 13, 0.95], [173, 22, 1.05], [204, 24, 0.95]], from: 235, to: 4500, count: 84, q: 24, shape: (f) => (f < 700 ? 0.85 : f < 1100 ? 0.55 : f < 1900 ? 0.6 : 0.6 * Math.pow(1900 / f, 1.6)), direct: 0.1, hp: 55 });
const BASS = (s) => body({ seed: 'bass' + s, main: [[74, 9, 0.75], [101, 18, 1.0], [128, 20, 0.9]], from: 150, to: 2600, count: 70, q: 20, shape: (f) => (f < 500 ? 0.8 : 0.8 * Math.pow(500 / f, 1.3)), direct: 0.12, hp: 42 });
export const BODIES = { violin: VIOLIN, viola: VIOLA, cello: CELLO, bass: BASS };
const irs = {};
const irOf = (kind, s) => (irs[kind + s] ??= BODIES[kind](s));
/** A section: `desks` players in three groups with three bodies, from pan[0] to pan[1]. Returns a Bus. */
export function section(seconds, notes, { kind, players = 6, pan = [-0.5, 0], seed = '', gain = 1, ...o }) {
    const out = new Bus(seconds), groups = Math.min(3, players);
    for (let g = 0; g < groups; g++) {
        const mono = new Float32Array(out.n), R = rng('sec' + seed + kind + g);
        for (let p = g; p < players; p += groups) Bow(mono, notes, { kind, seed: seed + kind + p, detune: (R() - 0.5) * 9, jitter: 0.011, late: 0.004 * g + 0.006 * R(), ...o });
        out.add(throughBody(mono, irOf(kind, g), lerp(pan[0], pan[1], groups > 1 ? g / (groups - 1) : 0.5)), gain / Math.sqrt(players));
    }
    return out;
}
export function solo(seconds, notes, { kind = 'cello', pan = 0.1, gain = 1, seed = 'solo', ...o } = {}) {
    const mono = new Float32Array(Math.round(seconds * SR)); Bow(mono, notes, { kind, seed, glide: 0.032, depth: 22, ...o });
    return new Bus(seconds).add(throughBody(mono, irOf(kind, 'solo'), pan), gain);
}

// ---- reeds
export function clarinet(bus, notes, { pan = 0.2, gain = 1, seed = 'cl' } = {}) {
    const R = rng(seed), wob = drift(seed, 2.4), w2 = drift(seed + 'p', 0.8), H = [0, 1, 0.045, 0.36, 0.04, 0.17, 0.05, 0.075, 0.03, 0.035, 0.016, 0.014, 0.008];
    const gl = Math.cos((pan + 1) * Math.PI / 4) * Math.SQRT2 * gain, gr = Math.sin((pan + 1) * Math.PI / 4) * Math.SQRT2 * gain;
    notes.forEach(([t, len, midi, lv, q = {}], ni) => {
        const tied = ni && Math.abs(notes[ni - 1][0] + notes[ni - 1][1] - t) < 0.03, atk = tied ? 0.035 : 0.075, rel = 0.07, i0 = Math.round(t * SR), n = Math.min(bus.n - i0, Math.round((len + rel * 5) * SR)), bp = bandpass(1500, 0.7), ph = H.map(() => R() * TAU);
        const reg = clamp((midi - 64) / 14); let phase = 0, e0 = 0, de = 0, inc = 0, air = 0; const A = H.slice(), dA = H.map(() => 0); let first = true;
        for (let i = 0; i < n; i++) {
            if (i % 64 === 0) {
                const s = i / SR, sh = q.shape ? q.shape(clamp(s / len)) : 0.86 + 0.14 * Math.sin(Math.PI * clamp(s / len)), e = lv * sh * (1 - Math.exp(-Math.pow(s / atk, 1.5) * 2.5)) * (s > len ? Math.exp(-(s - len) / rel) : 1) * (1 + 0.04 * wob(t + s));
                de = (e - e0) / 64; inc = hz(midi + (3.5 * w2(t + s) - 11 * Math.exp(-s / 0.028) + 5 * Math.sin(TAU * (4.7 + 0.3 * w2(s)) * s) * smooth(seg(s, 0.35, 0.9))) / 100) / SR; air = 0.05 + (tied ? 0.1 : 0.34) * Math.exp(-s / 0.045);
                for (let h = 1; h < H.length; h++) { const f = h * inc * SR, v = H[h] * Math.pow(clamp(e, 0.02), 0.22 * (h - 1)) * (h % 2 ? 1 : 1 + reg * 3) * (h % 2 ? 1 - reg * 0.35 : 1) / (1 + (f / 2600) ** 2.4); if (first) A[h] = v; dA[h] = (v - A[h]) / 64; } first = false;
            }
            phase += inc; if (phase >= 1) phase -= 1; e0 += de; let x = 0;
            for (let h = 1; h < H.length; h++) { A[h] += dA[h]; x += A[h] * Math.sin(TAU * h * phase + ph[h]); }
            x = x * (1 + 0.02 * (R() - 0.5)) + bp(R() * 2 - 1) * air; const j = i0 + i; if (j >= 0) { bus.L[j] += x * e0 * gl; bus.R[j] += x * e0 * gr; }
        }
    });
}
// A reed organ: two rows of reeds a few cents apart and one an octave below, the bellows never quite even.
export function harmonium(bus, notes, { gain = 1, seed = 'hm', bright = 1100 } = {}) {
    const bel = drift(seed + 'bellows', 1.1), R = rng(seed);
    for (const [t, len, midi, lv, q = {}] of notes) for (const [oct, cents, g, pan] of [[0, -2.6, 1, -0.35], [0, 3.1, 0.9, 0.35], [-12, 0.6, midi > 50 ? 0.4 : 0, 0]]) {
        if (!g) continue;
        const f = hz(midi + oct + (cents + (R() - 0.5) * 2) / 100), hN = Math.min(18, Math.floor(6000 / f)), atk = q.attack ?? 0.22, rel = q.release ?? 0.24, i0 = Math.round(t * SR), n = Math.min(bus.n - i0, Math.round((len + rel * 4) * SR));
        const re = Array.from({ length: hN }, (_, h) => { const k = h + 1; return Math.pow(k, -0.55) / (1 + Math.pow(k * f / bright, 2.1)) * (0.7 + 0.6 * R()); }), ph = re.map(() => R() * TAU), gl = g * gain * Math.cos((pan + 1) * Math.PI / 4), gr = g * gain * Math.sin((pan + 1) * Math.PI / 4);
        // one period, read with interpolation
        const W = 2048, tab = new Float32Array(W + 1); for (let i = 0; i <= W; i++) { let s = 0; for (let h = 0; h < hN; h++) s += re[h] * Math.sin(TAU * (h + 1) * i / W + ph[h]); tab[i] = s * 0.45; }
        let p = R(), e0 = 0, de = 0, inc = f / SR;
        for (let i = 0; i < n; i++) {
            if (i % 64 === 0) { const s = i / SR, sh = q.shape ? q.shape(clamp(s / len)) : 1, e = lv * sh * smooth(clamp(s / atk)) * (s > len ? Math.exp(-(s - len) / rel * 1.6) * (1 - smooth(seg(s, len + rel * 2.6, len + rel * 4))) : 1) * (1 + 0.09 * bel(t + s)); de = (e - e0) / 64; inc = f * (1 + 0.0009 * bel(t + s + 7)) / SR; }
            p += inc; if (p >= 1) p -= 1; e0 += de; const x = p * W, k = Math.floor(x), v = (tab[k] + (tab[k + 1] - tab[k]) * (x - k)) * e0, j = i0 + i; if (j >= 0) { bus.L[j] += v * gl; bus.R[j] += v * gr; }
        }
    }
}

// ---- struck metal and skin
/** The girl's music box: steel tines (a clamped bar's 1 : 6.27 : 17.5), a pin that plucks, a small wooden box. */
export function box(bus, t, midi, lv, { pan = -0.12, ring = 1 } = {}) {
    const R = rng('tine' + midi), H = rng('pluck' + t.toFixed(3)), f = hz(midi + (R() - 0.5) * 0.09), d = 15 * Math.pow(f / 1000, 0.55) / ring, v = lv * (0.95 + 0.1 * H());
    modes(bus, t, [{ f, a: v * 0.62, r: d, pan: pan - 0.1 }, { f: f * 1.0011, a: v * 0.3, r: d * 0.8, pan: pan + 0.2, ph: 0.4 }, { f: f * 2.003, a: v * 0.07, r: d * 1.9, pan: pan + 0.3 }, { f: f * 3.01, a: v * 0.02, r: d * 3, pan: pan - 0.3 },
        { f: f * (6.18 + 0.12 * R()), a: v * v * 0.085, r: 150, pan }, { f: f * 5.1, a: v * 0.02, r: 210, pan }], { attack: 0.0011 });
    modes(bus, t - 0.001, [[418, 0.055, 330], [655, 0.045, 380], [1010, 0.03, 460], [1720, 0.02, 700], [2480, 0.012, 900]].map(([q, a, r]) => ({ f: q * (0.98 + 0.04 * H()), a: a * v, r, pan: pan + (H() - 0.5) * 0.4, ph: H() * 6 })), { attack: 0.0007 });
}
export function celesta(bus, t, midi, lv, { pan = 0.25 } = {}) {
    const f = hz(midi), d = 17 * Math.pow(f / 700, 0.6);
    modes(bus, t, [{ f, a: lv * 0.8, r: d, pan }, { f: f * 1.0009, a: lv * 0.25, r: d * 0.7, pan: pan - 0.25 }, { f: f * 2.01, a: lv * 0.05, r: d * 2.4, pan }, { f: f * 4.02, a: lv * 0.1, r: d * 5, pan: pan + 0.1 }, { f: 520, a: lv * 0.05, r: 420, pan }], { attack: 0.0028 });
}
/** A tubular bell: a free bar's modes (9, 25, 49, 81, 121 …), heard an octave under the 81. */
export function tubular(bus, t, midi, lv, { pan = -0.3, far = 1 } = {}) {
    const f = hz(midi) / 40.5, R = rng('tube' + midi);
    modes(bus, t, [[25, 0.12, 5], [49, 0.3, 6], [81, 0.62, 8.5], [121, 0.5, 12], [169, 0.34, 17], [225, 0.16, 26], [289, 0.08, 40], [361, 0.03, 60]].flatMap(([m, a, r]) => { const q = f * m, s = a * lv / (1 + (q * far / 2200) ** 2), p = pan + (R() - 0.5) * 0.5; return [{ f: q, a: s * 0.7, r, pan: p, ph: R() * 6 }, { f: q * (1 + 0.0009 * R()), a: s * 0.4, r: r * 0.8, pan: p + 0.2, ph: R() * 6 }]; }), { attack: 0.004 });
}
/** Sleigh bells: a strap of small jingles that never land together. */
export function sleigh(bus, t, lv, { pan = 0.35 } = {}) {
    const R = rng('sleigh' + t.toFixed(3));
    for (let b = 0; b < 13; b++) { const at = t + Math.abs(gauss(R)) * 0.016 - 0.004 + (b % 4 === 3 ? 0.035 : 0), f = 2500 + 2900 * R(), p = pan + (R() - 0.5) * 0.7, v = lv * (0.4 + 0.8 * R()); modes(bus, at, [[1, 0.5], [1.42 + 0.1 * R(), 0.35], [1.93, 0.2], [2.31, 0.12]].map(([m, a]) => ({ f: f * m, a: a * v * 0.12 / (1 + (f * m / 5200) ** 3), r: 210 + 160 * R(), pan: p, ph: R() * 6 })), { attack: 0.0014 }); }
}
/** A low drum struck with a soft beater: a skin's modes, the pitch settling as the blow dies. */
export function drum(bus, t, lv, { f = 56, pan = 0, tight = 1, seed = '' } = {}) {
    const R = rng('drum' + t.toFixed(3) + seed), i0 = Math.round(t * SR), n = Math.min(bus.n - i0, Math.round(2.4 * SR)), M = [[1, 1, 34], [1.59, 0.42, 52], [2.14, 0.26, 66], [2.3, 0.16, 74], [2.65, 0.14, 84], [2.92, 0.1, 92], [3.5, 0.06, 120]].map(([m, a, r]) => ({ m, a: a * (0.8 + 0.4 * R()), k: Math.pow(10, -r * tight / 20 / SR), p: 0, e: 1, d: (R() - 0.5) * 0.5 }));
    const lp = lowpass(420), at = 0.0075; const pl = 1 - Math.max(0, pan), pr = 1 + Math.min(0, pan);
    for (let i = 0; i < n; i++) {
        const s = i / SR, bend = 1 + 0.11 * Math.exp(-s / 0.045), on = (s < at ? 0.5 - 0.5 * Math.cos(Math.PI * s / at) : 1) * (1 - smooth(seg(s, 1.6, 2.4))); let l = 0, r = 0;
        for (const q of M) { q.p += TAU * f * q.m * bend / SR; q.e *= q.k; const x = q.a * q.e * Math.sin(q.p); l += x * (1 - q.d); r += x * (1 + q.d); }
        const w = s < 0.12 ? lp(gauss(R)) * Math.exp(-s / 0.016) * 0.5 * on : 0, j = i0 + i;
        if (j >= 0) { bus.L[j] += (l * on * 0.62 + w) * lv * pl; bus.R[j] += (r * on * 0.62 + w) * lv * pr; }
    }
}
