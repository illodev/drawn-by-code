// The last train · the sound under the score: wind, wood, snow, metal and people without words, all synthesised.
//
//   node sound.mjs [out.wav] [--stems dir] [--only wind,hutwind,clock,knock]      (the names are those of MIX, below)
//
// Every event is in CUES (film seconds, the moment it is HEARD): move a shot, move its line (they come from the drawings: see the header of each film/*.js). The wind follows Film.storm.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Bus, SR, TAU, db, clamp, seg, smooth, lerp, curve, rng, gauss, drift, hall, inRoom, lowpass, highpass, bandpass, modes, writeWav } from './audio/dsp.mjs';

export const CUES = {
    tick: Array.from({ length: 10 }, (_, i) => 4.5 + i * 0.75), dip: 6.17, drop: 7.98,                       // A2 (the tick falls on every beat): the spoon in the bowl, the drop lands
    hand: 9.75, hook: 10.67, wick: [[11.0, 1], [11.21, .8]], wickOut: 11.12,                                // A3: off its hook; it catches, dies, catches again
    walk: [12, 12.75, 13.5, 14.25, 15], gust: [13.3, 13.4, 13.58, 13.9],                                    // B1: a step a beat; the gust comes, bites, the flame is at its lowest, it is back
    dig: [24, 24.75, 25.5, 26.25, 27], thrown: [24.42, 25.17, 25.92, 26.67], lands: 0.33,                   // B4: her mittens go in; what leaves them, and how long it flies
    slide: [[26.3, .65], [27.03, .75], [27.32, .85], [27.6, 1]], glove: 27.5, breath: [[27.2, .8], [27.6, 1], [28.02, .85], [28.3, .6]],
    run: [28.5, 28.875, 29.25, 29.625, 30, 30.375, 30.75, 31.125], trip: 30.17, gutter: [30.42, 30.5, 30.62], // C1: two a beat; the boot catches, she comes down on a hand, the flame nearly goes and is back
    stop: [[31.69, .55], [31.97, .42], [32.25, .44], [32.49, .32], [32.78, .22], [34.5, .3]], leads: [45.75, 46.125, 46.5],   // C2: she runs in and brakes; C3: the last step to the door; D2: she walks in ahead of them
    knock: [[35.25, .9], [35.5, .8], [35.75, 1], [36.75, 1.05], [37, 1.2]], open: 37.5, tin: 40.33, spark: 40.5,   // C3, C4: the lantern lights with a shake, there is no match to strike
    doors: [[42, -.27, 1, 1], [42.75, -.42, .85, .88], [43.5, .5, .8, 1.08], [43.9, .08, .45, 1.2], [44.25, -.75, .7, .95], [45, .72, .65, 1.02]],   // D1: [second, side, how near, size of its voice]
    whistle: [49.62, 0.5],                                                                                  // D2: the valve opens, and for how long
    shovel: [[50.25, -.5], [50.63, .35], [51, -.1], [51.38, .6], [51.75, -.6], [52.12, .2]], stick: 52.44, carriage: 52.5, wide: 53.06,   // D3
    shawl: 56.5,                                                                                            // D4 (its feet are a bed, below)
    crank: [59.25, 60.75], bell: [59.25, 59.625, 60, 60.375], down: 60.75, girl: Array.from({ length: 10 }, (_, i) => 60 + i / 6), mittens: 61.9,   // E1
    spoon: [63.31, 63.75, 64.2, 64.41, 67.52, 67.7, 68.22, 68.67], chair: [66.08, 66.45], sit: 66.75,         // E2: nobody eats while she looks at the chair (64.6–67.2)
    bough: 71.8,                                                                                            // E3
};
const DUR = 75, LEN = DUR + 1, here = path.dirname(fileURLToPath(import.meta.url)), argv = process.argv.slice(2), opt = (k) => { const i = argv.indexOf(k); return i < 0 ? null : argv.splice(i, 2)[1]; };
const stems = opt('--stems'), only = opt('--only')?.split(','), out = argv[0] ?? path.join(here, 'sound.wav');
const inOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2), storm = (t) => lerp(1, 0.1, inOut(seg(t, 39, 60)));   // = Film.storm
const S = {}, bus = (k) => (S[k] ??= new Bus(LEN));
const pan = (p) => [Math.cos((p + 1) * Math.PI / 4) * Math.SQRT2, Math.sin((p + 1) * Math.PI / 4) * Math.SQRT2];
/** A short sound written sample by sample: fn(s, i) → value; s = seconds since the start. */
function put(b, t, len, p, g, fn) { const i0 = Math.round(t * SR), n = Math.round(len * SR), [l, r] = pan(p); for (let i = 0; i < n; i++) { const j = i0 + i; if (j < 0 || j >= b.n) continue; const x = fn(i / SR, i) * g; b.L[j] += x * l; b.R[j] += x * r; } }
/** Noise made of grains: what snow, a scrape and a match have in common. dens(s) grains a second, env(s) their size. */
function grains(b, t, len, p, g, { dens, env, lo, hi, seed, spread = 0.3, body = 0.4 }) {
    const R = rng(seed + t.toFixed(3)), n = Math.round(len * SR);
    for (const side of [0, 1]) {
        const f = lowpass(hi), f2 = lowpass(hi * 1.25, 0.6), h = highpass(lo), x = new Float32Array(n), q = rng(seed + t.toFixed(3) + 'g');
        for (let i = 0; i < n; i++) { const s = i / SR; if (q() < dens(s) / SR) { const a = env(s) * (0.3 + 0.9 * q()) * (1 + spread * (q() - 0.5) * (side ? 1 : -1) * 2), m = Math.round(SR * (0.0008 + 0.0035 * q())); for (let j = 0; j < m && i + j < n; j++) x[i + j] += (R() * 2 - 1) * a * Math.sin(Math.PI * j / m); } x[i] += (R() * 2 - 1) * env(s) * body * 0.25; }
        const gg = pan(p)[side] * g, i0 = Math.round(t * SR), D = side ? b.R : b.L;
        for (let i = 0; i < n; i++) { const e = Math.min(1, i / 90, (n - i) / 400), j = i0 + i, y = h(f2(f(x[i] * e))); if (j >= 0 && j < b.n) D[j] += y * gg; }
    }
}

// ------------------------------------------------------------------ the wind
// Gusts are one slow curve; the air in front of the ear, the moan round corners and the dry hiss of the drift all read it.
// Out of doors it comes from the right (she walks against it); behind walls only the bottom of it is left.
{
    const out = bus('wind'), inn = bus('hutwind'), g1 = drift('gust', 0.42), g2 = drift('gust2', 1.35), g3 = drift('flutter', 6.5), roam = drift('roam', 0.33), roam2 = drift('roam2', 0.5);
    const blast = curve([[13.12, 0], [CUES.gust[0], .2], [CUES.gust[1] + 0.03, 1], [CUES.gust[2], .85], [CUES.gust[3], .15], [14.2, 0]]);      // the one that nearly puts her lamp out
    const gust = (t) => 0.3 * blast(t) + clamp(0.66 + 0.3 * g1(t) + 0.13 * g2(t) + 0.05 * g3(t), 0.25, 1.15);
    // how much of it reaches us, shot by shot, in dB (outside; inside)
    const OUT = curve([[0, -1.2], [4.42, -1.2], [4.55, -60], [11.95, -60], [12.1, 0], [17.7, 0], [18.05, -5], [18.6, -4], [19.4, -1], [28.4, 0], [31.4, 0], [31.7, -5], [34, -8], [34.9, -20], [37.4, -21], [38.4, -17], [41.9, -14], [42.4, -6], [45.6, -4], [46, 0], [62.8, 0], [63.05, -40], [68.9, -40], [69.3, 9], [73, 7], [74.9, -50]]);
    const INN = curve([[4.3, -70], [4.6, 0], [11.9, 0], [12.15, -70], [62.7, -70], [63.1, -9], [68.8, -9], [69.2, -70]]);
    for (const side of [0, 1]) {
        const R = rng('air' + side), C = rng('air both'), pink = lowpass(520, 0.55), pink2 = lowpass(1500, 0.6), lag = side ? 0 : 0.11, X = side ? out.R : out.L, Y = side ? inn.R : inn.L;
        const low = lowpass(190), low2 = highpass(38), mid = bandpass(420, 0.8), moan = bandpass(300, 9), moan2 = bandpass(520, 13), hiss = highpass(2600), hissL = lowpass(6500), wall = lowpass(230), wall2 = lowpass(420), chim = bandpass(196, 16), chim2 = bandpass(294, 20);
        let G = 0, st = 1, lo = 1, li = 0, u = 0;
        for (let i = 0; i < X.length; i++) {
            if (i % 64 === 0) { const t = i / SR; G = gust(t + 2 - lag); st = storm(t); u = roam(t + (side ? 0 : 0.2)); mid.set(330 + 330 * G + 90 * u, 0.8); moan.set(250 + 120 * G + 45 * u, 8); moan2.set(470 + 210 * G + 70 * roam2(t), 14); chim.set(180 + 46 * G, 15); chim2.set(283 + 60 * G + 14 * u, 18); lo = db(OUT(t) + 4 * blast(t)) * Math.pow(st, 1.35); li = db(INN(t)) * Math.pow(st, 0.6); }
            const w = R() * 2 - 1, n = pink2(pink(w * 0.85 + (C() * 2 - 1) * 0.55)) * 2.2, k = Math.pow(G, 1.5);
            if (lo > 1e-4) X[i] += lo * (mid(n) * 0.62 * k - low2(low(n)) * 0.75 * (0.35 + 0.65 * k) + moan(n) * 0.75 * k * G + moan2(n) * 0.42 * k * G + hissL(hiss(w)) * 0.03 * k * (0.7 + 0.5 * g3(i / SR + 5)));
            if (li > 1e-4) Y[i] += li * (wall2(wall(low2(n))) * 0.6 * (0.3 + 0.7 * k) + chim(n) * 0.5 * k * G + chim2(n) * 0.22 * k * G);
        }
    }
}
// ------------------------------------------------------------------ the hut: a clock with a wooden case, the lamp
{
    const b = bus('clock');
    CUES.tick.forEach((t, i) => {
        const near = t >= 9 ? 1.45 : 0.85, tock = i % 2, H = rng('tick' + i), jump = Math.abs(t - CUES.hand) < 0.01, k = (tock ? 0.92 : 1) * 0.93 ** tock, p = t >= 9 ? -0.05 : -0.4;
        for (const [d, a] of [[0, 1], [0.0135 + 0.002 * H(), 0.42]]) modes(b, t + d - 0.0008, [[236, .3, 260], [415, .34, 300], [742, .4, 380], [1180, .36, 470], [1730, .24, 600], [2470, .13, 800], [3300, .06, 1000]].map(([f, q, r]) => ({ f: f * k * (0.99 + 0.02 * H()), a: q * a * near * 0.16 * (0.85 + 0.3 * H()), r, pan: p + 0.2 * (H() - 0.5), ph: H() * 6 })), { attack: 0.0012 });
        if (jump) {                                              // the minute hand: a pawl let go, a small weight that falls, the case answers
            modes(b, t - 0.002, [[92, .5, 130], [171, .55, 150], [262, .5, 190], [388, .38, 230], [560, .3, 280], [905, .22, 330], [1420, .12, 420]].map(([f, a, r]) => ({ f, a: a * 0.34, r, pan: p, ph: H() * 6 })), { attack: 0.0022 });
            modes(b, t + 0.046, [[1010, .08, 90], [1530, .055, 110], [2290, .03, 140], [310, .2, 260]].map(([f, a, r]) => ({ f, a: a * 0.32, r, pan: p + .1, ph: H() * 6 })), { attack: 0.0015 });
        }
    });
    const l = bus('lamp'), t = CUES.hook, H = rng('lamp');        // the ring leaves the hook, the tin body and the glass answer; then a turn of the wrist, and the wick
    grains(l, t - 0.2, 0.2, .15, .05, { dens: () => 260, env: (s) => 0.3 + s * 3, lo: 700, hi: 3200, seed: 'hook' });
    for (const [d, a] of [[0, 1], [0.085, .45], [0.21, .25]]) modes(l, t + d, [[610, .3, 170], [987, .34, 190], [1560, .26, 230], [2240, .12, 300], [3180, .06, 420], [330, .3, 260]].map(([f, q, r]) => ({ f: f * (0.985 + 0.03 * H()), a: q * a * 0.16, r, pan: .15 + .3 * (H() - .5), ph: H() * 6 })), { attack: 0.0016 });
    const f = lowpass(420), w = drift('flame', 14);
    CUES.wick.forEach(([u, v], i) => put(l, u, i ? 0.9 : CUES.wickOut - u + 0.05, .15, 0.55 * v, (s) => f(gauss(H)) * smooth(seg(s, 0, i ? 0.06 : 0.035)) * (i ? Math.exp(-s / 0.24) : 1 - smooth(seg(s, 0.05, CUES.wickOut - u + 0.04))) * (0.7 + 0.5 * w(s + i))));
    // the spoon goes into the soup and finds the bottom of the bowl; the drop
    const d = bus('bowl'), p = .1; modes(d, CUES.dip, [[318, .4, 330], [742, .34, 300], [1290, .22, 360], [2080, .08, 520]].map(([q, a, r]) => ({ f: q, a: a * .3, r, pan: p, ph: H() * 6 })), { attack: 0.003 });
    grains(d, CUES.dip - 0.05, 0.2, p, .16, { dens: () => 300, env: (s) => Math.sin(Math.PI * clamp(s / 0.2)), lo: 250, hi: 1300, seed: 'soup' });
    let ph = 0; put(d, CUES.drop, 0.09, p, .3, (s) => { ph += (560 + 620 * smooth(seg(s, 0, 0.04))) / SR; return Math.sin(TAU * ph) * (1 - Math.exp(-s / 0.002)) * Math.exp(-s / 0.016); });
}
// ------------------------------------------------------------------ snow: steps, mittens, shovels
function step(b, t, p, g, soft = 1, thump = 1) {
    const R = rng('step' + t.toFixed(2)), th = lowpass(150);
    grains(b, t - 0.012, 0.4, p, g * 0.5, { dens: (s) => 1500 * Math.exp(-s / 0.11), env: (s) => (1 - Math.exp(-s / 0.012)) * Math.exp(-s / 0.075) + 0.36 * (s < 0.14 ? Math.exp(-(((s - 0.14) / 0.035) ** 2)) : Math.exp(-(s - 0.14) / 0.045)), lo: 230, hi: 1700 / soft, seed: 'snow' });
    put(b, t - 0.004, 0.25, p, g * 0.5, (s) => (th(gauss(R)) * 2 + Math.sin(TAU * 78 * s) * 0.4) * thump * (1 - Math.exp(-s / 0.006)) * Math.exp(-s / 0.045));
}
CUES.walk.forEach((t, i) => step(bus('steps'), t, -0.3 + 0.1 * i, i % 2 ? .85 : 1));
CUES.run.forEach((t, i) => step(bus('steps'), t, 0.45 - 0.11 * i, i === 5 ? 1 : i % 2 ? .62 : .75, i === 5 ? 1.7 : 1.3));
{   // she trips: the boot drags under the snow, a lunge, a mitten and a knee, and she pushes herself up
    const b = bus('steps');
    grains(b, CUES.trip, 0.24, 0, .3, { dens: () => 900, env: (s) => 0.35 + 0.65 * smooth(seg(s, 0, 0.2)), lo: 200, hi: 1100, seed: 'drag', body: .9 });
    grains(b, CUES.run[5] + 0.05, 0.5, -.08, .42, { dens: (s) => 1500 * Math.exp(-s / 0.16), env: (s) => (1 - Math.exp(-s / 0.03)) * Math.exp(-s / 0.13), lo: 170, hi: 1300, seed: 'hand down', body: .8 });
}
CUES.stop.forEach(([t, g], i) => step(bus('steps'), t, 0.58 - 0.12 * i, g, 1.4));
CUES.leads.forEach((t, i) => step(bus('steps'), t, 0.05 + 0.1 * i, .34, 1.3));
CUES.girl.forEach((t) => { const z = lerp(16.2, 5.85, seg(t, 59.7, 61.5)); step(bus('girl'), t, -0.5, 5.85 / z, lerp(1.7, 1.15, seg(t, 60, 61.5)), .45); });   // z: how far she is on the path (film/crossing.js)
CUES.dig.forEach((t) => grains(bus('dig'), t - 0.03, 0.42, 0.1, .42, { dens: (s) => 1300 * (0.3 + Math.sin(Math.PI * clamp(s / 0.42))), env: (s) => Math.sin(Math.PI * Math.pow(clamp(s / 0.42), 0.6)) ** 1.5, lo: 220, hi: 1700, seed: 'mitten', body: .8 }));
CUES.thrown.forEach((t) => grains(bus('dig'), t + CUES.lands, 0.42, -0.35, .15, { dens: (s) => 520 * Math.exp(-(((s - 0.2) / 0.11) ** 2)), env: (s) => Math.exp(-(((s - 0.2) / 0.12) ** 2)), lo: 220, hi: 1700, seed: 'lands' }));   // a patter, not a thud: the lumps come down one after another
CUES.slide.forEach(([t, g], i) => { const T = 0.5 + 0.35 * g; grains(bus('slide'), t - 0.02, T, .28 - .06 * i, .4 * g, { dens: () => 2400, env: (s) => smooth(seg(s, 0, 0.12)) * (1 - smooth(seg(s, 0.2, T))), lo: 160, hi: 1050, seed: 'slide', body: 1 }); });
{   // a bough lets go of its snow (E3): the branch springs, and a long sifting
    const b = bus('slide'), t = CUES.bough;
    grains(b, t, 1.2, -.8, .62, { dens: (s) => 1800 * Math.exp(-s / 0.4), env: (s) => smooth(seg(s, 0, 0.1)) * Math.exp(-s / 0.32), lo: 200, hi: 1500, seed: 'bough', body: .8 });
}
CUES.shovel.forEach(([t, p], i) => {
    const H = rng('spade' + i);
    grains(bus('shovel'), t - 0.02, 0.36, p, .42, { dens: () => 1700, env: (s) => (1 - Math.exp(-s / 0.02)) * Math.exp(-s / 0.13), lo: 380, hi: 2100, seed: 'blade', body: .7 });
    modes(bus('shovel'), t, [[512, .2, 330], [860, .16, 380], [1390, .1, 430], [2150, .05, 600]].map(([f, a, r]) => ({ f: f * (0.9 + 0.2 * H()), a: a * .3, r, pan: p, ph: H() * 6 })), { attack: 0.006 });
    grains(bus('shovel'), t + 0.42, 0.3, p - 0.2, .3, { dens: (s) => 700 * Math.exp(-s / 0.1), env: (s) => (1 - Math.exp(-s / 0.02)) * Math.exp(-s / 0.09), lo: 150, hi: 1500, seed: 'heap' });
});
// ------------------------------------------------------------------ small and close: breath, a glove on the glass, cloth, a flame in the wind
CUES.breath.forEach(([t, g], i) => { const R = rng('breath' + i), a = bandpass(620, 1.6), b = bandpass(1450, 2), lp = lowpass(2600), out = i % 2 === 0 || i === 1; put(bus('breath'), t - 0.04, 0.46, .05, .5 * g, (s) => { const x = gauss(R), e = smooth(seg(s, 0, out ? 0.07 : 0.16)) * (1 - smooth(seg(s, 0.1, 0.46))); return lp(a(x) + b(x) * .5) * e; }); });
{
    const b = bus('glove'), H = rng('glove'), lp = lowpass(500), t = CUES.glove;            // a gloved palm on thick glass, from inside
    modes(b, t, [[104, .5, 210], [163, .42, 240], [262, .24, 300], [418, .1, 380]].map(([f, a, r]) => ({ f, a: a * .3, r, pan: .3, ph: H() * 6 })), { attack: 0.007 });
    put(b, t - 0.01, 0.12, .3, .4, (s) => lp(gauss(H)) * smooth(seg(s, 0, 0.012)) * Math.exp(-s / 0.028));
    // the shawl lands on her shoulders; two mittens close on a mitten
    for (const [u, len, p, g, hi] of [[CUES.shawl, 0.42, .35, 1, 1300], [CUES.mittens, 0.22, -.2, .5, 800]]) { const c = bus('cloth'), f = lowpass(hi), h = highpass(150), f2 = lowpass(190), k = len / 0.42; put(c, u - 0.12 * k, len, p, g, (s) => { const x = gauss(H), q = s / k; return h(f(x)) * .5 * (0.5 * Math.exp(-(((q - 0.06) / 0.05) ** 2)) + Math.exp(-(((q - 0.13) / 0.045) ** 2)) + 0.35 * Math.exp(-(((q - 0.24) / 0.06) ** 2))) + f2(x) * 1.2 * Math.exp(-(((q - 0.13) / 0.03) ** 2)); }); }
    // the lamp's flame, when the wind or a fall is about to put it out: it flutters, there is almost nothing, it comes back with a breath
    const F = bus('flame'), f = lowpass(480), w = drift('gutter', 17), [g0, g1, g2, g3] = CUES.gust, [c1, c2, c3] = CUES.gutter;
    const A = curve([[g0, 0], [g1, 1], [g2 - 0.05, .3], [g2, .12], [g3 - 0.1, .2], [g3, .9], [g3 + 0.12, .5], [g3 + 0.4, 0]]), C = curve([[c1 - 0.14, 0], [c1 - 0.05, .9], [c1, .25], [c2, .15], [c3 - 0.05, .4], [c3, 1], [c3 + 0.14, .5], [c3 + 0.4, 0]]);
    put(F, g0, 1.05, 0, .8, (s) => f(gauss(H)) * A(g0 + s) * Math.max(0, 0.6 + 0.8 * w(s))); put(F, c1 - 0.14, 0.8, -.05, .8, (s) => f(gauss(H)) * C(c1 - 0.14 + s) * Math.max(0, 0.6 + 0.8 * w(s + 5)));
}
// ------------------------------------------------------------------ wood: the knocks, the doors, the carriage, the chair
CUES.knock.forEach(([t, v], i) => {                                 // knuckles on a thick door: the panel, then the frame, then the room behind it
    const H = rng('knock' + i), lp = lowpass(1500);
    modes(bus('knock'), t - 0.0015, [[86, .5, 210], [127, .75, 190], [183, .8, 200], [246, .62, 240], [331, .5, 280], [447, .34, 340], [604, .24, 400], [833, .14, 480], [1190, .07, 620]].map(([f, a, r]) => ({ f: f * (0.985 + 0.03 * H()), a: a * v * (0.85 + 0.3 * H()) * 0.3, r, pan: 0.06 + 0.3 * (H() - 0.5), ph: H() * 1.2 })), { attack: 0.0022 });
    put(bus('knock'), t - 0.001, 0.03, 0.06, 0.5 * v, (s) => lp(gauss(H)) * (1 - Math.exp(-s / 0.0006)) * Math.exp(-s / 0.0035));
});
function door(b, t, p, near, { creak = 1, seed = 'd', f = 1, swing = 0.85 } = {}) {   // a latch, the leaf let go, and a hinge that sticks and slips
    const H = rng('door' + seed + t), w = drift('hinge' + t, 5);
    modes(b, t - 0.001, [[142, .5, 210], [231, .5, 240], [355, .4, 290], [610, .3, 330], [1120, .2, 380], [1890, .1, 480]].map(([q, a, r]) => ({ f: q * f * (0.97 + 0.06 * H()), a: a * near * 0.13, r, pan: p, ph: H() * 6 })), { attack: 0.0025 });
    const bp = [[430, 9], [690, 12], [1080, 14], [1530, 14]].map(([q, k]) => bandpass(q * f, k)); let ph = 0; const k = swing / 0.85;
    put(b, t + 0.09 * k, swing, p, near * creak * 0.5, (z) => { const s = z / k, r = (44 + 58 * smooth(seg(s, 0, 0.5)) - 30 * seg(s, 0.5, 0.85)) * f * (1 + 0.22 * w(s)); ph += r / SR; let x = 0; if (ph >= 1) { ph -= 1; x = (0.6 + 0.8 * H()) * 14; } x += (H() - 0.5) * 0.06; const e = smooth(seg(s, 0, 0.09)) * (1 - smooth(seg(s, 0.42, 0.85))) * (0.55 + 0.5 * w(s + 3)); return (bp[0](x) + bp[1](x) * .8 + bp[2](x) * .5 + bp[3](x) * .25) * e; });
}
door(bus('door'), CUES.open, 0.12, 1, { creak: .9, f: .92 });
CUES.doors.forEach(([t, p, n, f], i) => door(bus('doors'), t, p, n, { creak: .35, seed: i, f, swing: .55 }));
{
    const b = bus('carriage'), t = CUES.carriage, H = rng('carriage');   // ice that gives, an iron handle, a heavy door that swings
    grains(b, t - 0.26, 0.4, .2, .3, { dens: (s) => 60 + 500 * s, env: (s) => 0.4 + s * 2, lo: 500, hi: 3000, seed: 'ice', body: 0 });
    for (const [u, a] of [[CUES.stick, .4], [t, 1], [CUES.wide, .4]]) modes(b, u, [[74, .7, 120], [118, .7, 140], [197, .55, 170], [342, .4, 200], [588, .26, 220], [941, .16, 260], [1460, .08, 340]].map(([f, q, r]) => ({ f: f * (0.98 + 0.04 * H()), a: q * a * 0.3, r, pan: .2, ph: H() * 6 })), { attack: 0.003 });
    door(b, t + 0.03, .2, .8, { creak: .55, seed: 'c', f: .62, swing: .55 });
    const c = bus('chair'), u = CUES.sit, [a, z] = CUES.chair, w = drift('drag', 9), bp = [[172, 5], [318, 7], [545, 9], [860, 10]].map(([f, q]) => bandpass(f, q)), lp = lowpass(900); let ph = 0;
    // drawn back: two legs that stutter on the boards, and stop
    put(c, a - 0.01, z - a + 0.05, .12, .22, (s) => { const k = s / (z - a); ph += (52 + 34 * smooth(clamp(k * 1.6)) + 16 * w(s)) / SR; let x = 0; if (ph >= 1) { ph -= 1; x = (0.6 + 0.8 * H()) * 11; } const e = smooth(seg(k, 0, .1)) * (1 - smooth(seg(k, .8, 1.08))) * (0.55 + 0.6 * Math.abs(w(s + 2))); return (bp[0](x) + bp[1](x) * .9 + bp[2](x) * .5 + bp[3](x) * .22 + lp(gauss(H)) * .18) * e; });
    modes(c, z, [[132, .4, 230], [244, .34, 260], [450, .2, 320]].map(([f, a, r]) => ({ f, a: a * .07, r, pan: .12, ph: H() * 6 })), { attack: 0.004 }); modes(c, u, [[118, .5, 200], [205, .45, 230], [390, .3, 290], [720, .16, 380]].map(([f, a, r]) => ({ f, a: a * 0.16, r, pan: .05, ph: H() * 6 })), { attack: 0.004 }); door(c, u + .1, .05, .35, { creak: .5, seed: 'chair', f: 1.3 });
}
// ------------------------------------------------------------------ her tin lantern: off its nail (40.33), a shake, and it lights (40.5)
{
    const b = bus('spark'), t = CUES.spark, H = rng('match'), lp = lowpass(3800), hp = highpass(500), f = lowpass(520), w = drift('lick', 13), T = rng('tin');
    for (const [d, a] of [[0, 1], [0.05, .3]]) modes(bus('tin'), CUES.tin + d, [[742, .3, 120], [1186, .34, 105], [1730, .2, 130], [2460, .08, 190], [395, .2, 220]].map(([q, k, r]) => ({ f: q * (0.985 + 0.03 * T()), a: k * a * .2, r, pan: -.45, ph: T() * 6 })), { attack: 0.0018 });
    grains(b, t - 0.045, 0.06, 0, .3, { dens: () => 3000, env: (s) => 0.3 + 12 * s, lo: 1400, hi: 4600, seed: 'strike', body: .5 });
    put(b, t - 0.004, 0.75, 0, .34, (s) => { lp.set(1300 + 3600 * Math.exp(-s / 0.07)); return hp(lp(gauss(H))) * (1 - Math.exp(-s / 0.006)) * (Math.exp(-s / 0.07) + 0.22 * Math.exp(-s / 0.26)); });
    put(b, t + 0.01, 1.4, 0, .8, (s) => f(gauss(H)) * smooth(seg(s, 0, 0.09)) * (Math.exp(-s / 0.2) + 0.16 * (1 - smooth(seg(s, 0.7, 1.4)))) * (0.7 + 0.55 * w(s)));
}
// ------------------------------------------------------------------ the engine's whistle, far off: G, C and a little E, the bar it falls in (the G is the tune's)
{
    const b = bus('whistle'), [t, on] = CUES.whistle, R = rng('steam'), lp = lowpass(2300), hp = highpass(260), N = [[67, 1, 0], [72, .8, .012], [76, .32, .02]].map(([m, a, d]) => ({ f: 440 * 2 ** ((m - 69) / 12), a, d, ph: 0, bp: bandpass(440 * 2 ** ((m - 69) / 12), 12) })), w = drift('valve', 7);
    put(b, t, on + 0.3, .62, .3, (s) => {
        const x = gauss(R), env = smooth(seg(s, 0, 0.09)) * (1 - smooth(seg(s, on - 0.04, on + 0.16))), bend = 1 - 0.055 * Math.exp(-s / 0.045) - 0.03 * smooth(seg(s, on - 0.03, on + 0.2)) + 0.002 * w(s); let y = 0;
        for (const n of N) { n.ph += n.f * bend / SR; const q = TAU * n.ph; y += n.a * smooth(seg(s, n.d, n.d + 0.06)) * (Math.sin(q) + .3 * Math.sin(2 * q + 1) + .1 * Math.sin(3 * q + 2) + n.bp(x) * 1.1); }
        return hp(lp(y * .4 + x * .1)) * env;
    });
}
// ------------------------------------------------------------------ the crank, the crossing's bell, the barrier in its rest
{
    const b = bus('crank'), [a, z] = CUES.crank, n = 12, H = rng('crank');
    for (let i = 0; i < n; i++) { const t = a + (z - a) * i / n; modes(b, t, [[365, .4, 330], [780, .4, 380], [1260, .3, 430], [1990, .16, 560], [2800, .06, 800]].map(([f, q, r]) => ({ f: f * (i % 2 ? .96 : 1) * (0.985 + 0.03 * H()), a: q * (i % 3 ? .7 : 1) * 0.12, r, pan: -.12, ph: H() * 6 })), { attack: 0.0016 }); }
    for (const [i, t] of CUES.bell.entries()) modes(bus('bell'), t, [[1, .6, 20], [1.003, .3, 17], [2.02, .12, 38], [2.74, .16, 46], [4.4, .05, 90]].map(([m, q, r]) => ({ f: 1046.5 * m, a: q * (1 - i * .08) * .2, r, pan: .25, ph: H() * 6 })), { attack: 0.0025 });
    modes(b, CUES.down, [[68, .6, 120], [109, .6, 150], [178, .45, 190], [290, .3, 240], [505, .16, 320]].map(([f, q, r]) => ({ f, a: q * .2, r, pan: .2, ph: H() * 6 })), { attack: 0.004 });
}
// ------------------------------------------------------------------ people: throats and mouths, never a word
// Each voice is a glottal pulse through three formants that slide from vowel to vowel, in phrases with pauses; many of them,
// behind snow or across a room, are a murmur.
function crowd(b, a, z, n, { seed, level, wide = 0.8, cut = 1500 }) {
    const V = [[660, 1250, 2500], [480, 1800, 2550], [330, 2150, 2800], [500, 950, 2450], [340, 820, 2300], [570, 1480, 2450], [420, 1500, 2300]];
    for (let v = 0; v < n; v++) {
        const R = rng(seed + v), woman = v % 2, f0 = woman ? 185 + 50 * R() : 98 + 38 * R(), sc = woman ? 1.13 : 0.97, F = [bandpass(500, 6), bandpass(1500, 9), bandpass(2500, 10)], lp = lowpass(cut), lp2 = lowpass(cut * 1.4), hp = highpass(170), [gl, gr] = pan((R() - 0.5) * 2 * wide), i0 = Math.round(a * SR), N = Math.round((z - a) * SR);
        const syl = []; let t = R() * 1.6; while (t < z - a) { const words = 3 + Math.floor(R() * 8), top = 1 + 0.25 * R(); for (let k = 0; k < words && t < z - a; k++) { const d = 0.12 + 0.13 * R(); syl.push([t, d, V[Math.floor(R() * V.length)], (0.5 + 0.5 * R()) * (k === words - 1 ? .7 : 1), top * (1 - 0.22 * k / words) * (0.94 + 0.12 * R())]); t += d * (0.95 + 0.25 * R()); } t += 0.5 + 2.1 * R(); }
        let k = 0, ph = 0, e = 0, pit = 1, x0 = 0, nz = 0, fo = [500, 1500, 2500], g = (0.6 + 0.6 * R()) * level;
        for (let i = 0; i < N; i++) {
            const s = i / SR;
            if (i % 48 === 0) { while (k + 1 < syl.length && s >= syl[k + 1][0]) k++; const q = syl[k], u = q ? (s - q[0]) / q[1] : 2, on = q && u >= 0 && u < 1 ? q[3] * Math.pow(Math.sin(Math.PI * clamp(u)), 0.7) : 0; e += (on - e) * 0.06; nz = q && u >= -0.2 && u < 0.16 ? 0.35 : 0.03; if (q && u >= 0 && u < 1) { pit += (q[4] - pit) * 0.05; fo = fo.map((x, j) => x + (q[2][j] * sc - x) * 0.045); } F[0].set(fo[0], 6); F[1].set(fo[1], 8); F[2].set(fo[2], 9); }
            ph += f0 * pit * (1 + 0.012 * Math.sin(TAU * 4.6 * s + v)) / SR; if (ph >= 1) ph -= 1;
            const gp = ph < 0.6 ? Math.sin(Math.PI * ph / 0.6) ** 2 * (ph / 0.6) * 2 - 0.5 : -0.5, x = (gp - 0.96 * x0) * 9 + (R() - 0.5) * nz, y = hp(lp2(lp(F[0](x) + F[1](x) * 3.2 + F[2](x) * 3.6))) * e * g, j = i0 + i; x0 = gp; if (j < b.n) { b.L[j] += y * gl; b.R[j] += y * gr; }
        }
    }
}
crowd(bus('crowd'), 44, 60, 11, { seed: 'far', level: .5, cut: 1700 });
crowd(bus('table'), 62.6, 69.6, 14, { seed: 'table', level: .5, cut: 2600 });
// many feet in the snow, far away, while the row of lights walks
{ const R = rng('feet'), b = bus('feet'); for (let t = 43.6; t < 59;) { const near = t > 54 && t < 57.75; step(b, t, clamp(lerp(0.1, -0.8, seg(t, near ? 57 : 54, 58)) + (R() - 0.5) * 1.1, -1, 1), (0.3 + 0.35 * R()) * (near ? .72 : 1), near ? 2.3 : 1.8); t += near ? 0.045 + 0.05 * R() : 0.09 + 0.13 * R(); } }   // D4, on the path itself: so many that it is a bed, not steps
{   // spoons in wooden and china bowls
    const b = bus('spoon'), H = rng('spoon');
    for (const t of CUES.spoon) { const f = 1350 + 900 * H(), p = (H() - 0.5) * 1.3, k = 0.6 + 0.5 * H(); for (const [d, a] of H() < .5 ? [[0, 1]] : [[0, 1], [0.07 + .05 * H(), .6]]) modes(b, t + d, [[1, .35, 190], [1.71, .22, 260], [2.6, .1, 380], [.31, .3, 420]].map(([m, q, r]) => ({ f: f * m, a: q * a * k * .1, r, pan: p, ph: H() * 6 })), { attack: 0.0018 }); }
}

// ------------------------------------------------------------------ where each thing is, how loud (dB), and its fader
const small = { dims: [4.2, 5.1, 2.4], src: [1.4, 1.2, 1.6], mic: [2.4, 3.4, 1.4], rt: [[90, .42], [250, .4], [500, .34], [1000, .3], [2000, .26], [4000, .2], [8000, .14]], length: .5, pre: .003, build: .006, early: .9, seed: 'hut' };
const room = { dims: [8, 15, 4.2], src: [3, 5, 1.2], mic: [4.4, 9, 1.5], rt: [[90, .9], [250, .85], [500, .75], [1000, .66], [2000, .55], [4000, .4], [8000, .22]], length: 1, pre: .008, build: .015, early: .8, seed: 'room' };
const square = { dims: [26, 34, 16], src: [12, 12, 1.5], mic: [13, 16, 1.6], rt: [[90, .9], [250, .75], [500, .6], [1000, .5], [2000, .35], [4000, .2]], length: 1, pre: .02, build: .05, early: 1, wall: .5, seed: 'square' };
const valley = { dims: [70, 95, 34], src: [52, 20, 8], mic: [20, 60, 2], rt: [[90, 1.5], [250, 1.5], [500, 1.35], [1000, 1.1], [2000, .8], [4000, .4]], length: 1.7, pre: .03, build: .09, early: .7, wall: .4, seed: 'valley' };
const MIX = {
    wind: [-8.5, 0, null], hutwind: [-9, 0, null], clock: [-1, .3, small], bowl: [-10, .4, small], lamp: [-9.5, .3, small], steps: [-2.5, .12, square], flame: [-11, 0, null], dig: [-5, .1, square], slide: [-8, .15, square], breath: [-15, .1, square], glove: [-5, .1, square],
    knock: [0, .16, square], door: [-2, .25, square], doors: [-2.5, .5, square], tin: [-9, .25, square], spark: [-11, .2, square], whistle: [-18.5, 1, valley], shovel: [-3.5, .25, square], carriage: [-5, .3, square], cloth: [-10, .15, square],
    crank: [-8, .3, square], bell: [-21, .7, square], girl: [-6, .2, square], crowd: [-10, .7, square], feet: [-12, .4, square], table: [-11, .7, room], spoon: [-1, .5, room], chair: [3, .4, room],
};
const FADE = {
    crowd: curve([[44, -30], [46.5, -7], [50, -3], [52.4, -4], [53, 0], [57, -2], [59.6, -45]]), feet: curve([[43.6, -20], [46, 0], [50, 0], [57, 0], [59, -30]]),
    table: curve([[62.6, -60], [63.1, 0], [64.55, 0], [65.2, -26], [67.15, -28], [67.55, -10], [68.2, -2], [68.7, -1], [69.4, -60]]),
};
const mix = new Bus(LEN), irs = new Map();
for (const [k, b] of Object.entries(S)) {
    if (only && !only.includes(k)) continue;
    const [g, wet, where] = MIX[k]; if (FADE[k]) b.gain((t) => db(FADE[k](t)));
    b.gain(db(g)); const o = new Bus(LEN).add(b); if (wet) { if (!irs.has(where)) irs.set(where, hall(where)); o.add(inRoom(b, irs.get(where), wet)); }
    mix.add(o); if (stems) { o.n = DUR * SR; writeWav(path.join(stems, k + '.wav'), o); }
}
mix.gain((t) => 1 - smooth(seg(t, 73.6, 74.95)));
const p = mix.peak(); mix.n = DUR * SR; writeWav(out, mix);
console.log(`${out} · peak ${(20 * Math.log10(p)).toFixed(1)} dBFS`);
