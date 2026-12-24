// The last train · the sound under the score: wind, wood, snow, metal and people without words, all synthesised.
//
//   node sound.mjs [out.wav] [--stems dir] [--only wind,hutwind,clock,knock]      (the names are those of MIX, below)
//
// Every event is in CUES (film seconds, the moment it is HEARD): move a shot, move its line (they come from the drawings: see the header of each film/*.js). The wind follows Film.storm.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Bus, SR, TAU, db, clamp, seg, smooth, lerp, curve, rng, gauss, drift, hall, inRoom, lowpass, highpass, bandpass, modes, writeWav } from './audio/dsp.mjs';

// A cue is [second, dB, …]: the second it is HEARD, on the drawing that shows it (the header of each film/*.js), and its level. The dB
// are fitted, not guessed: each cue's first quarter second alone, against the music under it (round 5: contacts within 2 dB of it, small
// touches 3–6 under, beds 8–13 under; where the music itself is silent, by hand).
export const CUES = {
    // A2 · the hut (the tick falls on every beat). 6.42–8.5 she listens: nothing but the clock, the stove and the wind
    tick: [[4.5, 1], [5.25, 2], [6, 3], [6.75, 6], [7.5, 6.5], [8.25, 7], [9, 3.6], [9.75, -1.8], [10.5, -1], [11.25, 0]], hand: 9.75, listen: [6.42, 8.5],
    lips: [[5.0, 3.9]], sip: [[5.25, 0.8]], dip: [[6.0, 11.3]], lift: [[6.25, 11.2]], drop: [[7.98, 7.4]],
    // A3 · fist on the bail, off its hook; the lamp has burned low from the start: her thumb on the brass wheel, the flame grows [from, dB, full at]; a hand to the collar
    bail: [[10.42, 10.3]], hook: [[10.67, 15.9]], wheel: [[10.96, 12.2], [11.09, 12.0], [11.23, 10.4]], wick: [[11.0, 2.1, 11.33]], collar: [[11.83, 3.6]],
    // B1 · a step a beat; the gust comes, bites, the flame is at its lowest, it is back
    walk: [[12, 5.4], [12.75, 8.0], [13.5, 10.7], [14.25, 9.2], [15, 9.6]], gust: [13.3, 13.4, 13.58, 13.9],
    // B2 · in the music's silence the engine sighs; the lamp sinks on its bail; she shifts a foot
    sigh: [[17.95, -5.1]], creak: [[18.1, 11.2, 0.8]], foot: [[19.4, 8.1]],
    // B3 · a mitten on the glass; the first rub, small; two wide ones [second, dB, how long, from Hz, to Hz]; he pats it: come and see
    touch: [[21.42, 10.8]], rub: [[21.44, 0.8, 0.12, 560, 820], [21.57, 6.9, 0.12, 780, 520], [21.96, 8.3, 0.18, 430, 760], [22.15, 6.3, 0.18, 720, 400]], pat: [[23.46, 4.9], [23.62, 4.3]],
    // B4 · her mittens go in; each handful flies and patters down behind her; twice a trickle from above, she does not look; a crack inside the snow; the slab
    // [it lets go, dB, on her hands, over the forearms, still]; its last lumps; a palm on the frost from inside; she lets out a breath; her arms come out; the bail; the lamp leaves the snow
    dig: [[24, 6.6], [24.75, 7.8], [25.5, 8.9], [26.25, 8.4], [27, 7.8]], thrown: [[24.42, 16.9], [25.17, 19.1], [25.92, 18.4], [26.67, 19.1]], trickle: [[26.3, 9.2], [26.6, 8.2]], crack: [[26.75, 8.6]], slab: [[26.92, 4.5, 27.08, 27.25, 27.6]], lumps: [[27.75, 17.8]],
    glove: [[27.5, 9.4]], breath: [[27.83, 4.5]], arms: [[27.92, 6.3]], grip: [[28.25, 4.3]], unstick: [[28.33, 6.3]],
    // C1 · two steps a beat; the toe catches; knee and hand; the lamp's foot in the snow; the flame gutters, is at its lowest, takes; a foot under her
    run: [[28.5, 15.6], [28.875, 14.4], [29.25, 14.6], [29.625, 12.7], [30.75, 12.4], [31.0, 13.0], [31.375, 13.2]], trip: [[29.79, 4.7]], fall: [[30.17, -1.2]], stand: [[30.25, 14.8]], gutter: [30.42, 30.5, 30.58],
    // C2 · she runs in and brakes; pushes off, two steps to the door; C3 · the last one
    stop: [[31.69, 7.7], [31.97, 7.6], [32.25, 6.3], [32.49, 6.4], [32.75, 7.3], [33.92, 2.8], [34.04, 4.1], [34.35, 5.2], [34.66, 6.5]],
    // C3 · knuckles on the boards; the first and the last shake the snow off the wreath; it opens
    knock: [[35.25, 1.2, 0.9], [35.5, 0.8, 0.8], [35.75, 0.9, 1], [36.75, 1.6, 1.05], [37, 0.7, 1.2]], wreath: [[35.31, 4.6], [37.06, 7.1]], open: [[37.5, 4.0]],
    // C4 · her mitten on the bail, the ring leaves the nail; her thumb on a smaller, higher wheel, the flame grows [from, dB, full at, it eases]; her hand leaves it
    tin: [[40.25, 8.8], [40.33, 10.9]], turn: [[40.5, 16.6], [40.59, 16.7], [40.69, 12.0]], glow: [[40.5, 10.3, 40.75, 40.83]], off: [[40.92, 7.3]],
    // D1 · somebody hits a door, that door opens. [second, dB, side, size of the voice: 1 = a grown fist on a plank door]
    fists: [[42.33, -2.8, -0.68, 1.3], [42.5, -2.6, -0.68, 1.32], [42.67, -7.0, -0.68, 1.28], [43, -3.6, 0.66, 0.92], [43.17, -3.0, 0.66, 0.94], [43.33, 0.2, 0.66, 0.9], [43.58, -3.7, 0.22, 1.12], [43.75, -3.4, 0.22, 1.1], [44, 0.9, -0.46, 1.5], [44.17, -1.3, -0.46, 1.46], [44.67, 1.2, 0.46, 1], [44.75, -11.3, -0.2, 1.36], [44.83, 0.0, 0.46, 0.97], [44.92, -3.9, -0.2, 1.33]],
    doors: [[42.75, 10.2, -0.7, 0.85], [43.5, 9.3, 0.7, 0.92], [43.9, 8.8, 0.27, 1.18], [44.25, 12.6, -0.4, 1.05], [45, 11.0, 0.44, 0.95], [45.03, 7.3, -0.25, 1.12]],
    // D2 · the column's feet from the cut to 49.4 (six quick steps a second each, then their real pace); the lamp goes up; the valve opens [second, dB, for how long]
    column: [45.75, 49.4], raise: [[49.48, 16.2]], whistle: [[49.62, 11.9, 0.5]],
    // D3 · a blade bites the snow, a load leaves it [second, dB, x on the picture (1600)]: smith, baker, keeper, woodcutter, smith (and it stays in), keeper; the woodcutter plants his shovel, the smith his;
    // a hand on the iron, a tug, the door gives; the girl's step; the keeper lays her shovel down [second, dB, until]; a mitten in a glove; a small boot on the iron step
    shovel: [[50.25, 12.7, 302], [50.63, 11.8, 76], [51, 10.5, 776], [51.38, 10.0, 1222], [51.75, 7.5, 302], [52.12, 8.3, 776]], load: [[50.81, 10.8, 302], [51.19, 10.0, 76], [51.42, 7.5, 776], [51.79, 9.7, 1222], [52.54, 6.9, 776]], plant: [[52, 11.0, 1222], [52.3, 8.6, 302]],
    handle: [[52.33, 11.8]], tug: [[52.42, 7.0]], carriage: [[52.5, 7.1]], near: [[52.75, 17.1]], lay: [[53.1, 9.4, 53.4]], mitten: [[53.5, 13.5]], iron: [[53.86, 16.6]],
    // D4 · every foot on the path [second, dB, x on the picture (1600)]; they all stop, 55.6–57.1, while the baker takes off her shawl, puts it on the child, closes it; cold feet; the engine breathes behind them
    child: [[54.13, 18.8, 744], [54.47, 19.5, 714], [54.82, 16.8, 683], [55.16, 17.9, 652], [55.51, 15.4, 620], [57.15, 13.2, 587], [57.5, 11.6, 552]],
    path: [[54.18, 7.9, 826], [54.26, 7.9, 976], [54.33, 7.9, 921], [54.69, 7.9, 1066], [54.77, 7.9, 1000], [54.78, 7.9, 778], [54.9, 7.9, 942], [54.91, 7.9, 881], [55.38, 7.9, 728], [55.5, 7.9, 839], [55.54, 7.9, 906], [55.54, 7.9, 967], [55.98, 7.9, 1042], [56.73, 7.9, 1118], [57.26, 7.9, 675], [57.26, 7.9, 1097], [57.28, 7.9, 1017], [57.34, 7.9, 795], [57.35, 7.9, 932], [57.46, 7.9, 868]],
    stamp: [[54.41, 13.0], [54.75, 13.0], [55.09, 13.0]], shawl: [[56.0, 0.7], [56.5, 1.0], [56.66, -2.3]], engine: [53.9, 55.35, 56.8],
    // E1 · the crank, the crossing's bell, the pole lands, her hand leaves the crank; the girl runs, brakes, sets her tin lantern in the snow; hands; the cap: gripped, off (its snow falls), on the girl, its peak pushed up
    crank: [[59.25, 5.0, 60.75]], bell: [59.25, 59.625, 60, 60.375], down: [[60.75, 7.0]], leave: [[61.25, 3.4]],
    girl: [[60, -1.3], [60.167, -1.7], [60.333, -1.6], [60.5, -2.2], [60.667, -0.0], [60.833, 2.3], [61, 3.3], [61.167, 5.7], [61.333, 5.3]], brake: [[61.45, 7.5]],
    setdown: [[61.42, 12.9]], hands: [[61.58, 10.5]], cap: [[61.92, 4.1], [62.33, 12.7], [62.67, 6.7]], capoff: [[62.08, 4.2]],
    // E2 · bread goes round; the cutlery stops and the voices die from her side to the fire (63.75–64.4); two strokes at the crumbs; the girl stops, she stops.
    // The chair is drawn back [second, dB, until]; she sits; from 67.2 they are all alive again; hands round the bowl; the cap; the bowl of apples taken, set down
    feast: [63.75, 64.4, 67.2], clink: [[62.86, 6.1], [63.08, 11.6], [63.27, 11.5], [63.52, 11.4], [63.7, 12.5]], bread: [[63.33, -3.7], [63.42, -1.2]], crumbs: [[64.04, -1.0], [64.21, -2.5]], halt: [[64.2, -8.1], [64.33, 8.0]],
    chair: [[66.08, 6.0, 66.45]], sit: [[66.75, 10.7]], warm: [[67.75, 9.8], [67.83, 3.5]], visor: [[67.92, 1.0]], apples: [[68.0, 10.8], [68.67, 6.4]],
    // E3 · a bough lets go of its snow. The train is dark and makes no sound
    bough: [[71.8, 11.6]],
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
    // (31.5–39: the village is in the same storm; 57.75–60: its last breath, on top of a storm that is over; 69: next to nothing)
    const OUT = curve([[0, -1.2], [4.42, -1.2], [4.55, -60], [11.95, -60], [12.1, 0], [15.75, 1], [16.6, 3], [17.3, 5], [17.95, -3], [18.4, -8], [18.8, -8], [19.5, -3], [20.3, -2], [23.8, -.5], [28.4, 0], [31.4, 0], [31.7, 4], [33, 3], [34, 2.5], [34.7, -7.5], [37.4, -7.5], [38.3, -3], [39, -4.5], [40, -9], [41.9, -7], [42.4, 1], [45.6, 1], [46, 0], [57.5, 0], [57.85, 26], [58.4, 21], [58.75, 24], [59.4, 17], [59.75, 20], [60.4, 13], [62.8, 7], [63.05, -40], [68.9, -40], [69.3, 9], [73, 7], [74.9, -50]]);
    const INN = curve([[4.3, -70], [4.6, 0], [CUES.listen[0], 0], [CUES.listen[0] + .5, 2.5], [CUES.listen[1], 2], [9, 0], [11.9, 0], [12.15, -70], [62.7, -70], [63.1, -9], [64, -9], [64.6, -14], [66.8, -14], [67.6, -9], [68.8, -9], [69.2, -70]]);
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
/** Cloth, wool, a palm: soft noise with one swell that peaks `at` seconds in. pat: how much of it is a blow. */
function rubbed(b, t, len, p, g, hi, at, lo = 150, pat = .9) { const R = rng('rub' + t.toFixed(3)), f = lowpass(hi), h = highpass(lo), f2 = lowpass(190); put(b, t, len, p, g, (s) => { const x = gauss(R), e = s < at ? smooth(s / at) ** 2 : Math.exp(-(s - at) / (0.28 * (len - at))) * (1 - smooth(seg(s, len * .8, len))); return h(f(x)) * .6 * e + f2(x) * pat * Math.exp(-(((s - at) / 0.018) ** 2)); }); }
/** A fire: the breath of the flames and the wood that cracks. */
function fire(b, a, z, p, g, { seed, dens = 7, box = 420, lo = 500, hi = 2600 }) {
    const R = rng(seed), f = lowpass(box, 0.6), h = highpass(60), w = drift(seed + 'w', 5), w2 = drift(seed + 'v', 0.8), W = drift(seed + 'd', 0.9);
    put(b, a, z - a, p, g * .5, (s) => h(f(gauss(R))) * (0.65 + 0.22 * w(s) + 0.2 * w2(s)));
    for (let t = a; t < z; t += -Math.log(1 - R()) / (dens * (0.5 + 1.1 * clamp(0.5 + W(t - a))))) { const q = lo + (hi - lo) * R() ** 2, k = 0.12 + 0.88 * R() ** 5, r = 420 + 700 * R(); modes(b, t, [[q, .5, r], [q * 1.63, .25, r * 1.3], [q * .41, .3, r * .7]].map(([f, a, r]) => ({ f, a: a * k * g * .5, r, pan: clamp(p + .2 * (R() - .5), -1, 1), ph: R() * 6 })), { attack: 0.0006 }); }
}
/** A notch of the brass wheel that turns a wick up: tiny, dry. */
function brass(b, t, p, g, f, seed) { const H = rng(seed); modes(b, t, [[690, .3, 700], [1240, .3, 800], [1790, .22, 950], [2480, .1, 1200]].map(([q, a, r]) => ({ f: q * f * (.97 + .06 * H()), a: a * g * .1, r, pan: p, ph: H() * 6 })), { attack: 0.0006 }); }
/** A flame that is turned up: its breath rises smoothly from t to full, eases to what it keeps, and is gone at z. Nothing catches. */
function flame(b, t, full, z, p, g, hi, seed, ease = full + .1) {
    const R = rng(seed), f = lowpass(hi), h = highpass(70), w = drift(seed, 9), E = curve([[t, 0], [lerp(t, full, .5), .5], [full, 1], [ease, .9], [ease + .25, .55], [lerp(ease, z, .7), .32], [z, 0]]);
    put(b, t, z - t, p, g * .55, (s) => h(f(gauss(R))) * E(t + s) * (.85 + .25 * w(s)));
}
// ------------------------------------------------------------------ the hut: a clock with a wooden case, the stove, the lamp, her supper
fire(bus('stove'), 4.4, 12.05, -.6, 1, { seed: 'stove', dens: 6, box: 300, hi: 1900 });
fire(bus('fire'), 62.7, 69.2, -.8, 1, { seed: 'hearth', dens: 11 });
{
    const b = bus('clock');
    CUES.tick.forEach(([t, v], i) => {
        const near = (t >= 9 ? 1.45 : 0.85) * db(v), tock = i % 2, H = rng('tick' + i), jump = Math.abs(t - CUES.hand) < 0.01, k = (tock ? 0.92 : 1) * 0.93 ** tock, p = t >= 9 ? -0.05 : -0.4;
        for (const [d, a] of [[0, 1], [0.0135 + 0.002 * H(), 0.42]]) modes(b, t + d - 0.0008, [[236, .3, 260], [415, .34, 300], [742, .4, 380], [1180, .36, 470], [1730, .24, 600], [2470, .13, 800], [3300, .06, 1000]].map(([f, q, r]) => ({ f: f * k * (0.99 + 0.02 * H()), a: q * a * near * 0.16 * (0.85 + 0.3 * H()), r, pan: p + 0.2 * (H() - 0.5), ph: H() * 6 })), { attack: 0.0012 });
        if (jump) {                                              // the minute hand: a pawl let go, a small weight that falls, the case answers
            modes(b, t - 0.002, [[92, .5, 130], [171, .55, 150], [262, .5, 190], [388, .38, 230], [560, .3, 280], [905, .22, 330], [1420, .12, 420]].map(([f, a, r]) => ({ f, a: a * 0.34 * db(v), r, pan: p, ph: H() * 6 })), { attack: 0.0022 });
            modes(b, t + 0.046, [[1010, .08, 90], [1530, .055, 110], [2290, .03, 140], [310, .2, 260]].map(([f, a, r]) => ({ f, a: a * 0.32 * db(v), r, pan: p + .1, ph: H() * 6 })), { attack: 0.0015 });
        }
    });
    const l = bus('lamp'), [t, v0] = CUES.hook[0], H = rng('lamp'), tin = (t, list, g) => { for (const [d, a] of list) modes(l, t + d, [[610, .3, 170], [987, .34, 190], [1560, .26, 230], [2240, .12, 300], [3180, .06, 420], [330, .3, 260]].map(([f, q, r]) => ({ f: f * (0.985 + 0.03 * H()), a: q * a * 0.16 * g, r, pan: .15 + .3 * (H() - .5), ph: H() * 6 })), { attack: 0.0016 }); };
    // a fist of wool closes on the bail; the ring leaves the hook, the tin body and the glass answer; then the brass wheel, and the flame
    for (const [u, v] of CUES.bail) { rubbed(l, u - 0.05, 0.16, .15, .5 * db(v), 700, 0.05); tin(u, [[0, .35]], db(v)); }
    grains(l, t - 0.2, 0.2, .15, .05 * db(v0), { dens: () => 260, env: (s) => 0.3 + s * 3, lo: 700, hi: 3200, seed: 'hook' }); tin(t, [[0, 1], [0.085, .45], [0.21, .25]], db(v0));
    CUES.wheel.forEach(([u, v], i) => brass(bus('wheel'), u, .1, db(v), 1, 'wheel' + i));
    for (const [u, v, full] of CUES.wick) flame(bus('wick'), u, full, 12, .15, db(v), 420, 'flame');
    for (const [u, v] of CUES.collar) rubbed(bus('touch'), u - 0.09, 0.3, .05, .8 * db(v), 900, 0.09);
    // the bowl is in the palm of her hand, which chokes it: wood, short and dull. The spoon at her lips, the sip, in and out of the soup, the drop
    const d = bus('bowl'), p = .05, bowl = (u, g, k = 1) => modes(d, u, [[286, .5, 420], [655, .3, 460], [1120, .16, 560]].map(([q, a, r]) => ({ f: q * k, a: a * .4 * g, r, pan: p, ph: H() * 6 })), { attack: 0.004 });
    for (const [u, v] of CUES.lips) modes(d, u, [[1240, .3, 420], [2050, .1, 600], [520, .3, 460]].map(([q, a, r]) => ({ f: q, a: a * .3 * db(v), r, pan: p, ph: H() * 6 })), { attack: 0.003 });
    for (const [u, v] of CUES.sip) { const R = rng('sip'), a = bandpass(900, 2.2), b = bandpass(1900, 3), w2 = drift('slurp', 26); put(d, u - 0.02, 0.3, p, .5 * db(v), (s, i) => { const x = gauss(R); if (i % 64 === 0) { a.set(700 + 3000 * s, 2.2); b.set(1500 + 3000 * s, 3); } return (a(x) + b(x) * .35) * smooth(seg(s, 0, 0.05)) * (1 - smooth(seg(s, 0.16, 0.3))) * Math.max(0, .55 + .8 * w2(s)); }); }
    for (const [u, v] of CUES.dip) { grains(d, u - 0.04, 0.22, p, .4 * db(v), { dens: () => 340, env: (s) => Math.sin(Math.PI * clamp(s / 0.22)), lo: 220, hi: 1300, seed: 'soup' }); bowl(u + 0.06, db(v)); }
    const plip = (u, g, a, z) => { let ph = 0; put(d, u, 0.09, p, .3 * g, (s) => { ph += (a + (z - a) * smooth(seg(s, 0, 0.04))) / SR; return Math.sin(TAU * ph) * (1 - Math.exp(-s / 0.002)) * Math.exp(-s / 0.016); }); };
    for (const [u, v] of CUES.lift) { grains(d, u - 0.03, 0.14, p, .3 * db(v), { dens: () => 260, env: (s) => Math.sin(Math.PI * clamp(s / 0.14)), lo: 300, hi: 1500, seed: 'lift' }); plip(u + 0.05, .5 * db(v), 520, 900); plip(u + 0.13, .3 * db(v), 640, 1060); }
    for (const [u, v] of CUES.drop) plip(u, db(v), 560, 1180);
}
// ------------------------------------------------------------------ snow: steps, mittens, shovels
const side = (x) => clamp((x - 800) / 800 * .9, -1, 1);              // from the picture to the ears
function step(b, t, p, g, soft = 1, thump = .5) {
    const R = rng('step' + t.toFixed(2)), th = lowpass(150);
    grains(b, t - 0.012, 0.4, p, g * 0.5, { dens: (s) => 1500 * Math.exp(-s / 0.11), env: (s) => (1 - Math.exp(-s / 0.012)) * Math.exp(-s / 0.075) + 0.36 * (s < 0.14 ? Math.exp(-(((s - 0.14) / 0.035) ** 2)) : Math.exp(-(s - 0.14) / 0.045)), lo: 230, hi: 1700 / soft, seed: 'snow' });
    put(b, t - 0.004, 0.25, p, g * 0.5, (s) => (th(gauss(R)) * 2 + Math.sin(TAU * 78 * s) * 0.4) * thump * (1 - Math.exp(-s / 0.006)) * Math.exp(-s / 0.045));
}
CUES.walk.forEach(([t, v], i) => step(bus('steps'), t, -0.3 + 0.1 * i, db(v)));
CUES.foot.forEach(([t, v]) => step(bus('steps'), t, -.32, db(v), 1.2));
CUES.run.forEach(([t, v], i) => step(bus('steps'), t, [.45, .34, .23, .12, -.06, -.1, -.2][i], db(v), i === 4 ? 1.9 : 1.2));
{   // the toe goes under the snow and stays; down on a knee and a hand; the lamp's tin foot beside them
    const b = bus('fall');
    for (const [t, v] of CUES.trip) { step(b, t, .08, .7 * db(v), 1.5); grains(b, t + 0.03, 0.34, .05, .6 * db(v), { dens: () => 1100, env: (s) => 0.5 + 0.5 * smooth(seg(s, 0, 0.1)) - .7 * smooth(seg(s, .18, .34)), lo: 220, hi: 1500, seed: 'drag', body: .9 }); }
    for (const [t, v] of CUES.fall) { const R = rng('down'), th = lowpass(120); put(b, t - 0.004, 0.4, -.02, 1.5 * db(v), (s) => (th(gauss(R)) * 2.4 + Math.sin(TAU * (74 - 40 * s) * s) * .7) * (1 - Math.exp(-s / 0.008)) * Math.exp(-s / 0.075)); grains(b, t - 0.015, 0.6, -.02, 1.7 * db(v), { dens: (s) => 2200 * Math.exp(-s / 0.17), env: (s) => (1 - Math.exp(-s / 0.012)) * Math.exp(-s / 0.12), lo: 180, hi: 1700, seed: 'hand down', body: .8 }); }
    for (const [t, v] of CUES.stand) { const H = rng('foot of tin'); for (const [d, a] of [[0, 1], [0.045, .35]]) modes(bus('fallen'), t + d, [[455, .4, 210], [742, .34, 190], [1186, .26, 200], [1790, .1, 260]].map(([q, k, r]) => ({ f: q * (0.985 + 0.03 * H()), a: k * a * .22 * db(v), r, pan: -.12, ph: H() * 6 })), { attack: 0.0018 }); grains(bus('fallen'), t - 0.01, 0.16, -.12, .3 * db(v), { dens: () => 1400, env: (s) => Math.exp(-s / 0.05), lo: 300, hi: 1800, seed: 'tin in snow' }); }
}
CUES.stop.forEach(([t, v], i) => step(bus('steps'), t, [.58, .46, .34, .24, .16, .13, .1, .06, .08][i], db(v), 1.3));
CUES.girl.forEach(([t, v]) => step(bus('girl'), t, -.42, db(v), lerp(1.6, 1.1, seg(t, 60, 61.4)), .45));
for (const [t, v] of CUES.brake) grains(bus('girl'), t - 0.03, 0.3, -.4, .8 * db(v), { dens: () => 1900, env: (s) => smooth(seg(s, 0, 0.03)) * Math.exp(-s / 0.09), lo: 260, hi: 2100, seed: 'brake', body: .8 });
// D2: the whole column on the snow. While the night flies past every one of them takes six quick steps a second: a rustle that grows from the village to the train
{   const R = rng('column'), b = bus('column'), [a, z] = CUES.column;
    for (let t = a - 0.2; t < 50.3;) { const u = seg(t, a, z), late = t > z, far = R(); step(b, t, clamp(lerp(-.75, -.75 + 1.15 * u, Math.sqrt(far)) + .12 * (R() - .5), -1, 1), (0.35 + 0.65 * R() ** 2) * lerp(.55, 1, u) * (late ? .8 : 1), 1.05 + .7 * R(), .3); t += (late ? 0.075 : lerp(0.055, 0.03, u)) * (0.5 + R()); }
}
// D4: every foot on the packed path, where it falls; the child's are lighter and nearer; somebody stamps with cold at our shoulder
{
    CUES.path.forEach(([t, v, x], i) => step(bus('path'), t + .0013 * (i % 4), side(x), db(v), 1.45 + .12 * (i % 5), .22)); CUES.child.forEach(([t, v, x]) => step(bus('child'), t, side(x), db(v), 1.1, .3));
    CUES.stamp.forEach(([t, v], i) => step(bus('path'), t, .78, db(v), 1.5, .8));
}
CUES.dig.forEach(([t, v]) => { grains(bus('dig'), t - 0.03, 0.42, 0.1, .42 * db(v), { dens: (s) => 1300 * (0.3 + Math.sin(Math.PI * clamp(s / 0.42))), env: (s) => (1 - Math.exp(-s / 0.012)) * (1.5 * Math.exp(-(((s - 0.035) / 0.03) ** 2)) + Math.sin(Math.PI * Math.pow(clamp(s / 0.42), 0.6)) ** 1.5 * .8), lo: 220, hi: 1700, seed: 'mitten', body: .8 }); });
CUES.thrown.forEach(([t, v]) => grains(bus('thrown'), t - 0.02, 0.8, -0.35, .4 * db(v), { dens: (s) => 1500 * Math.exp(-s / 0.05) + 700 * Math.exp(-(((s - 0.5) / 0.1) ** 2)), env: (s) => .9 * (1 - Math.exp(-s / 0.015)) * Math.exp(-s / 0.07) + .7 * Math.exp(-(((s - 0.5) / 0.1) ** 2)), lo: 220, hi: 1700, seed: 'lands' }));   // off the wool; then a patter, not a thud: the lumps come down one after another
CUES.trickle.forEach(([t, v], i) => grains(bus('trickle'), t - 0.02, 0.45, .25 - .08 * i, .4 * db(v), { dens: (s) => 1400 * Math.exp(-s / 0.2), env: (s) => smooth(seg(s, 0, 0.04)) * (1 - smooth(seg(s, 0.1, 0.45))), lo: 450, hi: 2200, seed: 'trickle', body: .25 }));
{   // the crack: dry, and the snow round it swallows the top. It opens at the crest and runs down behind her hands
    const b = bus('crack'), H = rng('crack'), lp = lowpass(1500), hp = highpass(130);
    for (const [t, v] of CUES.crack) for (const [d, a] of [[0, 1], [0.034, .34], [0.062, .22], [0.083, .4], [0.112, .2], [0.128, .26], [0.15, .3]]) {
        modes(b, t + d, [[168, .5, 330], [297, .6, 420], [463, .5, 520], [744, .34, 640], [1180, .18, 800]].map(([f, k, r]) => ({ f: f * (.9 + .25 * H()), a: k * a * .3 * db(v), r, pan: .2 - d, ph: H() * 6 })), { attack: 0.0007 });
        put(b, t + d - 0.0005, 0.05, .2 - d, a * .9 * db(v), (s) => hp(lp(gauss(H))) * (1 - Math.exp(-s / 0.0004)) * Math.exp(-s / 0.005));
    }
    // the slab: it lets go with a breath of air under it, a deep soft rush on her hands, a weight over the forearms, and it lies still
    const L = bus('slab'), low = lowpass(95), mid = lowpass(330), w = drift('slab', 11);
    for (const [t, v, hit, bury, still] of CUES.slab) {
        const E = curve([[t - 0.02, 0], [t + 0.05, .35], [hit - 0.02, .6], [hit + 0.02, .95], [bury - 0.02, .8], [bury + 0.03, 1], [lerp(bury, still, .45), .42], [still - 0.05, .12], [still, .16], [still + 0.16, 0]]), T = still + 0.2 - t, g = db(v);
        grains(L, t - 0.02, T, .12, .8 * g, { dens: () => 2600, env: (s) => E(t - 0.02 + s), lo: 110, hi: 900, seed: 'slab', body: 1.2 });
        put(L, t - 0.02, T, .1, 1.1 * g, (s) => { const x = gauss(H); return (low(x) * 2.6 + mid(x) * .8) * E(t - 0.02 + s) * (.85 + .3 * w(s)); });
        for (const [u, a, f0] of [[hit, .5, 82], [bury, .9, 64], [still, .2, 58]]) put(L, u - 0.004, 0.45, .1, a * g, (s) => (Math.sin(TAU * (f0 - 30 * s) * s) * .6 + low(gauss(H)) * 1.6) * (1 - Math.exp(-s / 0.01)) * Math.exp(-s / 0.09));
    }
    CUES.lumps.forEach(([t, v]) => [[-0.05, .5, .3], [0.0, 1, .05], [0.09, .55, .2], [0.15, .3, -.05]].forEach(([d, a, p]) => grains(bus('lumps'), t + d, 0.12, p, .6 * a * db(v), { dens: () => 1100, env: (s) => (1 - Math.exp(-s / 0.006)) * Math.exp(-s / 0.03), lo: 160, hi: 1200, seed: 'lump', body: .8 })));
    CUES.arms.forEach(([t, v]) => { rubbed(bus('arms'), t - 0.04, 0.3, .08, .6 * db(v), 900, 0.05, 150, .2); grains(bus('arms'), t - 0.03, 0.42, .05, .5 * db(v), { dens: (s) => 1500 * Math.exp(-s / 0.14), env: (s) => smooth(seg(s, 0, 0.03)) * Math.exp(-s / 0.12), lo: 240, hi: 1700, seed: 'arms', body: .6 }); });
}
{   // a bough lets go of its snow (E3): the branch springs, and a long sifting
    const b = bus('bough'), [t, v] = CUES.bough[0];
    grains(b, t, 1.2, -.8, .62 * db(v), { dens: (s) => 1800 * Math.exp(-s / 0.4), env: (s) => smooth(seg(s, 0, 0.1)) * Math.exp(-s / 0.32), lo: 200, hi: 1500, seed: 'bough', body: .8 });
}
CUES.shovel.forEach(([t, v, x], i) => {
    // the blade goes in: a hard edge, a scrape of steel, and the thump of a boot's weight behind it
    const H = rng('spade' + i), b = bus('shovel'), p = side(x), g = db(v), th = lowpass(170);
    grains(b, t - 0.012, 0.3, p, .5 * g, { dens: () => 2000, env: (s) => (1 - Math.exp(-s / 0.006)) * (Math.exp(-s / 0.06) + .3 * Math.exp(-s / 0.13)), lo: 300, hi: 2300, seed: 'blade', body: 1.2 });
    modes(b, t, [[512, .2, 330], [860, .16, 380], [1390, .1, 430], [1950, .04, 600]].map(([f, a, r]) => ({ f: f * (0.9 + 0.2 * H()), a: a * .3 * g, r, pan: p, ph: H() * 6 })), { attack: 0.003 });
    put(b, t - 0.003, 0.2, p, .5 * g, (s) => th(gauss(H)) * .8 * (1 - Math.exp(-s / 0.004)) * Math.exp(-s / 0.035));
});
CUES.load.forEach(([t, v, x], i) => {                              // the load slides off the steel, and comes down behind the row
    const p = side(x), g = db(v); grains(bus('load'), t - 0.05, 0.3, p, .5 * g, { dens: () => 1800, env: (s) => smooth(seg(s, 0, 0.06)) * Math.exp(-Math.max(0, s - 0.06) / 0.06), lo: 420, hi: 2200, seed: 'off' + i, body: .7 });
    grains(bus('load'), t + 0.5, 0.35, p * .8, .3 * g, { dens: (s) => 900 * Math.exp(-s / 0.1), env: (s) => (1 - Math.exp(-s / 0.015)) * Math.exp(-s / 0.08), lo: 130, hi: 1100, seed: 'heap' + i, body: .7 });
});
CUES.plant.forEach(([t, v, x], i) => { const H = rng('plant' + i), g = db(v), p = side(x);        // and stays in it: the shaft hums for a moment
    grains(bus('plant'), t - 0.03, 0.26, p, .5 * g, { dens: () => 2000, env: (s) => smooth(seg(s, 0, 0.03)) * Math.exp(-Math.max(0, s - 0.03) / 0.045), lo: 220, hi: 1700, seed: 'plant' + i, body: .9 });
    modes(bus('plant'), t, [[131, .5, 150], [274, .35, 190], [463, .2, 260], [820, .12, 340]].map(([f, a, r]) => ({ f: f * (.94 + .12 * H()), a: a * .28 * g, r, pan: p, ph: H() * 6 })), { attack: 0.004 }); });
CUES.near.forEach(([t, v]) => step(bus('near'), t, -.15, db(v), 1.2));
for (const [t, v, z] of CUES.lay) { const g = db(v); grains(bus('lay'), t - 0.02, z - t + 0.2, .06, .5 * g, { dens: () => 1300, env: (s) => .55 * smooth(seg(s, 0, 0.1)) * (1 - smooth(seg(s, z - t - 0.08, z - t))) + 1.1 * Math.exp(-(((s - (z - t)) / 0.035) ** 2)), lo: 220, hi: 1500, seed: 'lay', body: .8 }); modes(bus('lay'), z - 0.02, [[188, .5, 200], [342, .3, 260], [610, .16, 330]].map(([f, a, r], k) => ({ f, a: a * .2 * g, r, pan: .06, ph: k })), { attack: 0.005 }); }
// ------------------------------------------------------------------ small and close: breath, a glove on the glass, cloth, a flame in the wind
CUES.breath.forEach(([t, v], i) => { const R = rng('breath' + i), a = bandpass(620, 1.6), b = bandpass(1450, 2), lp = lowpass(2600); put(bus('breath'), t - 0.06, 0.6, .05, .5 * db(v), (s) => { const x = gauss(R), e = smooth(seg(s, 0, 0.09)) * (1 - smooth(seg(s, 0.14, 0.6))); return lp(a(x) + b(x) * .5) * e; }); });
{
    const b = bus('glove'), H = rng('glove'), lp = lowpass(500), [t, v] = CUES.glove[0];            // a gloved palm on thick glass, from inside
    modes(b, t, [[104, .5, 210], [163, .42, 240], [262, .24, 300], [418, .1, 380]].map(([f, a, r]) => ({ f, a: a * .3 * db(v), r, pan: .3, ph: H() * 6 })), { attack: 0.007 });
    put(b, t - 0.01, 0.12, .3, .4 * db(v), (s) => lp(gauss(H)) * smooth(seg(s, 0, 0.012)) * Math.exp(-s / 0.028));
    const T = bus('touch'), each = (list, fn) => list.forEach(([t, v], i) => fn(t, db(v), i));
    each(CUES.shawl, (t, v, i) => rubbed(bus('cloth'), t - [.16, .18, .1][i], [.42, .55, .3][i], [-.12, -.22, -.22][i], v, [1100, 620, 800][i], [.16, .18, .1][i], 110, 0));   // wool, warm and slow, no blow: off her, on him, closed under his chin
    each(CUES.mitten, (t, v) => rubbed(bus('mitten'), t - 0.06, 0.26, .3, v, 700, 0.07, 130, .5));                                 // wool in a glove
    each(CUES.leave, (t, v) => rubbed(T, t - 0.08, 0.26, -.05, .7 * v, 900, 0.08)); each(CUES.hands, (t, v) => rubbed(T, t - 0.05, 0.24, -.2, .9 * v, 700, 0.05));
    each(CUES.cap, (t, v, i) => rubbed(T, t - 0.05, [.2, .3, .16][i], -.2, v, [1000, 750, 1300][i], 0.05));                      // wool on felt; the cap comes down on her; the peak goes up
    each(CUES.setdown, (t, v) => { modes(bus('setdown'), t, [[395, .4, 260], [610, .3, 280], [905, .16, 330], [1330, .06, 420]].map(([f, a, r], i) => ({ f, a: a * .16 * v, r, pan: -.36, ph: i * 1.7 })), { attack: 0.004 }); grains(bus('setdown'), t - 0.012, 0.2, -.36, .35 * v, { dens: () => 1400, env: (s) => (1 - Math.exp(-s / 0.012)) * Math.exp(-s / 0.045), lo: 200, hi: 1300, seed: 'set down', body: .8 }); });   // her tin lantern, set in the snow
    each(CUES.capoff, (t, v) => { rubbed(T, t - 0.07, 0.26, -.12, .9 * v, 1500, 0.07); grains(T, t + 0.02, 0.6, -.15, .5 * v, { dens: (s) => 1500 * Math.exp(-s / 0.3), env: (s) => smooth(seg(s, 0, 0.12)) * (1 - smooth(seg(s, 0.2, 0.56))), lo: 260, hi: 2000, seed: 'cap snow' }); });
    each(CUES.wreath, (t, v) => { grains(bus('wreath'), t, 0.75, -.05, .5 * v, { dens: (s) => 1500 * Math.exp(-(((s - 0.12) / 0.12) ** 2)) + 700 * Math.exp(-(((s - 0.42) / 0.1) ** 2)), env: (s) => .7 * Math.exp(-(((s - 0.12) / 0.11) ** 2)) + Math.exp(-(((s - 0.42) / 0.09) ** 2)), lo: 200, hi: 1900, seed: 'wreath', body: .6 }); });
    each(CUES.raise, (t, v) => { rubbed(T, t - 0.1, 0.3, .3, .5 * v, 900, 0.1); modes(T, t, [[742, .3, 150], [1186, .24, 160], [1730, .1, 200]].map(([f, a, r]) => ({ f, a: a * .12 * v, r, pan: .3, ph: H() * 6 })), { attack: 0.002 }); });
    // the lamp's flame, when the wind or a fall is about to put it out: it flutters, there is almost nothing, it comes back with a breath
    const F = bus('flame'), f = lowpass(480), w = drift('gutter', 17), [g0, g1, g2, g3] = CUES.gust, [c1, c2, c3] = CUES.gutter;
    const A = curve([[g0, 0], [g1, 1], [g2 - 0.05, .3], [g2, .12], [g3 - 0.1, .2], [g3, .9], [g3 + 0.12, .5], [g3 + 0.4, 0]]), C = curve([[c1 - 0.16, 0], [c1 - 0.09, .9], [c1 - 0.02, .3], [c1 + 0.02, .55], [c2, .1], [c3 - 0.03, .25], [c3 + 0.02, 1.3], [c3 + 0.16, .7], [c3 + 0.5, 0]]);
    put(F, g0, 1.05, 0, .8, (s) => f(gauss(H)) * A(g0 + s) * Math.max(0, 0.6 + 0.8 * w(s))); put(F, c1 - 0.16, 0.85, -.1, 1.6, (s) => f(gauss(H)) * C(c1 - 0.16 + s) * Math.max(0, 0.6 + 0.8 * w(s + 5)));
}
// ------------------------------------------------------------------ B2: the engine lets go of what steam it has left; D4: far off, it breathes; the lamp's bail; B3: wet glass
function steam(b, t, T, p, g, seed, { top = 1750, up = .16, hold = .22, low = 1.1 } = {}) {
    const R = rng(seed), bp = bandpass(1500, .8), bp2 = bandpass(520, 1.1), lp = lowpass(3200), lo = lowpass(170), w = drift(seed, 9);
    put(b, t, T, p, g, (s, i) => { const k = s / T; if (i % 64 === 0) { bp.set(top * (1 - .6 * smooth(k)), .8); bp2.set(620 - 260 * k, 1.1); lp.set(top * (1.95 - 1.25 * k)); } const x = gauss(R); return (lp(bp(x) + bp2(x) * .9) + lo(x) * low) * smooth(seg(s, 0, up)) * (1 - smooth(seg(s, hold, T))) * (1 + (.12 + .5 * k) * w(s)); });
}
for (const [t, v] of CUES.sigh) steam(bus('sigh'), t, 1, .42, .5 * db(v), 'sigh');
CUES.engine.forEach((t, i) => { steam(bus('engine'), t, .85, .72, .5, 'in' + i, { top: 900, up: .5, hold: .5, low: .7 }); steam(bus('engine'), t + .62, .95, .72, .8, 'out' + i, { top: 1250, up: .2, hold: .25, low: 1 }); });
CUES.creak.forEach(([t, v, len]) => { const b = bus('creak'), H = rng('bail'), w = drift('bail', 6), bp = [[610, 9], [1090, 12], [1640, 14]].map(([f, q]) => bandpass(f, q)); let ph = 0; put(b, t, len, -.06, .5 * db(v), (s) => { const k = s / len; ph += (36 + 30 * Math.sin(Math.PI * k) + 14 * w(s)) / SR; let x = 0; if (ph >= 1) { ph -= 1; x = (.5 + .9 * H()) * 12; } return (bp[0](x) + bp[1](x) * .7 + bp[2](x) * .3) * (smooth(seg(k, 0, .08)) * (1 - smooth(seg(k, .3, .46))) + .7 * smooth(seg(k, .55, .62)) * (1 - smooth(seg(k, .75, 1)))); }); });
{   // a child's wet mitten on a pane: the palm, then rubbing that grips and slips (its pitch follows the arm), and two pats
    const b = bus('glass'), H = rng('pane'), lp = lowpass(620);
    const palm = (t, g, p, k = 1) => { modes(b, t, [[158, .5, 190], [247, .42, 220], [396, .26, 280], [631, .12, 360]].map(([f, a, r]) => ({ f: f * k * (.985 + .03 * H()), a: a * .3 * g, r, pan: p, ph: H() * 6 })), { attack: 0.005 }); put(b, t - 0.008, 0.1, p, .4 * g, (s) => lp(gauss(H)) * smooth(seg(s, 0, 0.009)) * Math.exp(-s / 0.022)); };
    CUES.touch.forEach(([t, v]) => palm(t, db(v), .42)); CUES.pat.forEach(([t, v], i) => palm(t, db(v), .3, i ? 1.05 : 1));
    CUES.rub.forEach(([t, v, len, a, z], i) => { const R = rng('squeak' + i), w = drift('squeak' + i, 24), r1 = bandpass(980, 1.6), r2 = bandpass(1650, 2.4), wet = bandpass(1300, .8), lp2 = lowpass(2400, .6); let ph = 0;
        put(bus('rub'), t - 0.01, len + 0.05, .42 - .03 * i, .5 * db(v), (s) => { const k = clamp(s / len); ph += lerp(a, z, smooth(k)) * (1 + .035 * w(s)) / SR; const q = ph % 1, saw = (q < .82 ? q / .82 : (1 - q) / .18) * 2 - 1, x = gauss(R), e = smooth(seg(s, 0, 0.025)) * (1 - smooth(seg(s, len - 0.03, len + 0.05))) * (.6 + .4 * Math.sin(Math.PI * k)); return lp2((r1(saw) * 1.1 + r2(saw) * .5) * Math.max(0, .75 + .7 * w(s * 1.7 + 9)) + wet(x) * .35) * e; }); });
}
// ------------------------------------------------------------------ wood: the knocks, the doors, the carriage, the chair
function knock(b, t, v, p, f, seed, square = 1, low = 1) {                   // knuckles on a thick door: the panel, then the frame, then the room behind it
    const H = rng(seed), lp = lowpass(1500);
    modes(b, t - 0.0015, [[86, .5, 210], [127, .75, 190], [183, .8, 200], [246, .62, 240], [331, .5, 280], [447, .34, 340], [604, .24, 400], [833, .14, 480], [1190, .07, 620]].map(([q, a, r]) => ({ f: q * f * (0.985 + 0.03 * H()), a: a * v * (q < 140 ? low : 1) * (0.85 + 0.3 * H()) * 0.3, r, pan: p + 0.3 * square * (H() - 0.5), ph: H() * 1.2 })), { attack: 0.0022 });
    put(b, t - 0.001, 0.03, p, 0.5 * v, (s) => lp(gauss(H)) * (1 - Math.exp(-s / 0.0006)) * Math.exp(-s / 0.0035));
}
CUES.knock.forEach(([t, d, v], i) => knock(bus('knock'), t, v * db(d), -.02, .96, 'knock' + i));
CUES.fists.forEach(([t, d, p, f], i) => knock(bus('fists'), t, .8 * db(d), p, f, 'fist' + i, .4, .5));
function door(b, t, p, near, { creak = 1, seed = 'd', f = 1, swing = 0.85, iron = 0 } = {}) {   // a latch, the leaf let go, and a hinge that sticks and slips
    const H = rng('door' + seed + t), w = drift('hinge' + t, 5);
    modes(b, t - 0.001, [[142, .5, 210], [231, .5, 240], [355, .4, 290], [610, .3, 330], [1120, .2, 380], [1890, .1, 480]].map(([q, a, r]) => ({ f: q * f * (0.97 + 0.06 * H()), a: a * near * 0.13, r, pan: p, ph: H() * 6 })), { attack: 0.0025 });
    if (iron) for (const [d, a] of [[-0.055, .5], [0, 1]]) modes(b, t + d, [[820, .3, 230], [1370, .34, 250], [1980, .18, 330], [455, .3, 260]].map(([q, k, r]) => ({ f: q * (0.97 + 0.06 * H()), a: k * a * iron * near * .1, r, pan: p, ph: H() * 6 })), { attack: 0.0014 });   // the thumb latch: up, and free
    const bp = [[430, 9], [690, 12], [1080, 14], [1530, 14]].map(([q, k]) => bandpass(q * f, k)); let ph = 0; const k = swing / 0.85;
    put(b, t + 0.09 * k, swing, p, near * creak * 0.5, (z) => { const s = z / k, r = (44 + 58 * smooth(seg(s, 0, 0.5)) - 30 * seg(s, 0.5, 0.85)) * f * (1 + 0.22 * w(s)); ph += r / SR; let x = 0; if (ph >= 1) { ph -= 1; x = (0.6 + 0.8 * H()) * 14; } x += (H() - 0.5) * 0.06; const e = smooth(seg(s, 0, 0.09)) * (1 - smooth(seg(s, 0.42, 0.85))) * (0.55 + 0.5 * w(s + 3)); return (bp[0](x) + bp[1](x) * .8 + bp[2](x) * .5 + bp[3](x) * .25) * e; });
}
CUES.open.forEach(([t, v]) => door(bus('door'), t, -.05, db(v), { creak: .9, f: .92, iron: .8 }));
CUES.doors.forEach(([t, v, p, f], i) => door(bus('doors'), t, p, db(v), { creak: .8, seed: i, f, swing: .6, iron: 1 }));
{
    // the carriage's door: a glove on the iron, a tug that only rattles it, and it gives: the latch, the ice off its frame, a heavy leaf, the air of a warm room
    const b = bus('carriage'), H = rng('carriage'), p = .24, iron = [[74, .7, 120], [118, .7, 140], [197, .55, 170], [342, .4, 200], [588, .26, 220], [941, .16, 260], [1460, .08, 340]], ring = (b, u, a, R = iron) => modes(b, u, R.map(([f, q, r]) => ({ f: f * (0.98 + 0.04 * H()), a: q * a * 0.3, r, pan: p, ph: H() * 6 })), { attack: 0.0025 });
    const latch = [[455, .4, 230], [820, .36, 220], [1370, .32, 250], [1930, .14, 340], [262, .3, 260]], shards = (b, a, z, g, seed, hi = 2700) => grains(b, a, z - a, p, g, { dens: (s) => 90 + 700 * Math.exp(-s / 0.09), env: (s) => (1 - Math.exp(-s / 0.002)) * (.35 + Math.exp(-s / 0.1)) * (1 - smooth(seg(s, (z - a) * .5, z - a))), lo: 420, hi, seed, body: .08 });
    for (const [t, v] of CUES.handle) { ring(bus('handle'), t, .5 * db(v), latch); rubbed(bus('handle'), t - 0.03, 0.12, p, .3 * db(v), 1000, 0.03); }
    for (const [t, v] of CUES.tug) { ring(bus('tug'), t, .6 * db(v)); ring(bus('tug'), t + 0.004, .35 * db(v), latch); shards(bus('tug'), t, t + 0.12, .5 * db(v), 'ice0'); }
    for (const [t, v] of CUES.carriage) {
        const g = db(v), air = lowpass(420, .6), low = lowpass(130), w = drift('warm air', 3);
        ring(b, t - 0.004, .8 * g, latch); ring(b, t + 0.012, 1.1 * g); shards(b, t, t + 0.55, .9 * g, 'ice1'); for (const [d, a] of [[0.07, .5], [0.13, .3], [0.22, .4], [0.31, .18], [0.4, .22]]) grains(b, t + d, 0.07, p + .1 * (H() - .5), a * g, { dens: () => 1500, env: (s) => Math.exp(-s / 0.012), lo: 480, hi: 2600, seed: 'shard', body: .3 });
        door(b, t + 0.03, p, .8 * g, { creak: .5, seed: 'c', f: .62, swing: .55 });
        put(b, t + 0.02, 1.1, p, .5 * g, (s) => { const x = gauss(H); return (air(x) * .5 + low(x) * .6) * smooth(seg(s, 0, 0.18)) * (1 - smooth(seg(s, 0.3, 1.1))) * (.9 + .3 * w(s)); });
        crowd(bus('cabin'), t + 0.05, 57.6, 6, { seed: 'cabin', level: .8, cut: 1100, wide: .16, side: p, laugh: .12 }); fire(bus('cabin'), t + .02, 57.6, p, .8, { seed: 'cabin stove', dens: 9, hi: 1500 });
        bus('cabin').gain((s) => smooth(seg(s, t, t + .35)));
    }
    CUES.iron.forEach(([t, v]) => { modes(bus('iron'), t, [[148, .5, 190], [263, .45, 200], [431, .34, 220], [742, .2, 260], [1190, .1, 330]].map(([f, a, r]) => ({ f: f * (.98 + .04 * H()), a: a * .25 * db(v), r, pan: .15, ph: H() * 6 })), { attack: 0.003 }); grains(bus('iron'), t - 0.01, 0.14, .15, .3 * db(v), { dens: () => 1500, env: (s) => Math.exp(-s / 0.03), lo: 350, hi: 1900, seed: 'small boot', body: .6 }); });
    const c = bus('chair'), [u, v] = CUES.sit[0], [a, va, z] = CUES.chair[0], w = drift('drag', 9), bp = [[172, 5], [318, 7], [545, 9], [860, 10]].map(([f, q]) => bandpass(f, q)), lp = lowpass(900); let ph = 0;
    // drawn back: two legs that stutter on the boards, and stop. She is looking to the left when she hears it
    put(c, a - 0.01, z - a + 0.05, -.25, .22 * db(va), (s) => { const k = s / (z - a); ph += (52 + 34 * smooth(clamp(k * 1.6)) + 16 * w(s)) / SR; let x = 0; if (ph >= 1) { ph -= 1; x = (0.6 + 0.8 * H()) * 11; } const e = smooth(seg(k, 0, .1)) * (1 - smooth(seg(k, .8, 1.08))) * (0.55 + 0.6 * Math.abs(w(s + 2))); return (bp[0](x) + bp[1](x) * .9 + bp[2](x) * .5 + bp[3](x) * .22 + lp(gauss(H)) * .18) * e; });
    modes(c, a, [[163, .4, 230], [301, .34, 260], [520, .16, 330]].map(([f, k, r]) => ({ f, a: k * .05 * db(va), r, pan: -.25, ph: H() * 6 })), { attack: 0.004 });
    modes(c, z, [[132, .4, 230], [244, .34, 260], [450, .2, 320]].map(([f, k, r]) => ({ f, a: k * .09 * db(va), r, pan: -.25, ph: H() * 6 })), { attack: 0.004 });
    modes(c, u, [[118, .5, 200], [205, .45, 230], [390, .3, 290], [720, .16, 380]].map(([f, k, r]) => ({ f, a: k * 0.16 * db(v), r, pan: .1, ph: H() * 6 })), { attack: 0.004 }); door(c, u + .1, .1, .35 * db(v), { creak: .5, seed: 'chair', f: 1.3 });
}
// ------------------------------------------------------------------ her tin lantern: off its nail (40.33), a shake, and it lights (40.5)
{
    const T = rng('tin');
    const [[u0, v0], [u1, v1]] = CUES.tin, tin = (t, a, r0) => modes(bus('tin'), t, [[742, .3, 120], [1186, .34, 105], [1730, .2, 130], [2460, .08, 190], [395, .2, 220]].map(([q, k, r]) => ({ f: q * (0.985 + 0.03 * T()), a: k * a * .2, r: r * r0, pan: -.45, ph: T() * 6 })), { attack: 0.0018 });
    rubbed(bus('tin'), u0 - 0.03, 0.12, -.45, .5 * db(v0), 900, 0.03); tin(u0, db(v0), 3.2);                       // a mitten closes on it: the wool chokes the ring
    tin(u1, db(v1), 1); tin(u1 + 0.05, .3 * db(v1), 1);   // off the nail
    CUES.turn.forEach(([u, k], i) => brass(bus('turn'), u, -.15, db(k), 1.3, 'turn' + i));
    for (const [u, k, full, ease] of CUES.glow) flame(bus('glow'), u, full, 41.9, -.12, db(k), 560, 'glow', ease);
    for (const [u, k] of CUES.off) rubbed(bus('turn'), u - 0.03, 0.14, -.15, .5 * db(k), 900, 0.04, 150, .1);
    for (const [u, k] of CUES.grip) { rubbed(bus('grip'), u - 0.03, 0.14, .12, .5 * db(k), 900, 0.03); [[0, 1], [0.05, .3]].forEach(([d, a]) => modes(bus('grip'), u + d, [[742, .3, 330], [1186, .3, 340], [1730, .14, 420], [395, .25, 420]].map(([q, z, r]) => ({ f: q * (0.985 + 0.03 * T()), a: z * a * .2 * db(k), r, pan: .12, ph: T() * 6 })), { attack: 0.0018 })); }
    for (const [u, k] of CUES.unstick) { grains(bus('unstick'), u - 0.02, 0.3, .12, .5 * db(k), { dens: (s) => 1500 * Math.exp(-s / 0.07), env: (s) => (1 - Math.exp(-s / 0.012)) * Math.exp(-s / 0.07), lo: 300, hi: 1900, seed: 'unstick', body: .7 }); modes(bus('unstick'), u + 0.03, [[742, .3, 190], [1186, .26, 180], [455, .3, 210], [1730, .1, 230]].map(([q, z, r]) => ({ f: q * (0.985 + 0.03 * T()), a: z * .1 * db(k), r, pan: .1, ph: T() * 6 })), { attack: 0.002 }); }
}
// ------------------------------------------------------------------ the engine's whistle: G, C and E, the bar it falls in (the G is the tune's), blown by steam
{
    const b = bus('whistle'), [t, v, on] = CUES.whistle[0], R = rng('steam'), lp = lowpass(3000), hp = highpass(280), N = [[67, 1, 0], [72, .95, .012], [76, .6, .02]].map(([m, a, d]) => ({ f: 440 * 2 ** ((m - 69) / 12), a, d, ph: 0, bp: bandpass(440 * 2 ** ((m - 69) / 12), 9) })), w = drift('valve', 7), chiff = bandpass(1900, .8);
    put(b, t, on + 0.35, .4, .3 * db(v), (s) => {
        const x = gauss(R), env = smooth(seg(s, 0, 0.05)) * (1 - smooth(seg(s, on - 0.03, on + 0.2))), bend = 1 - 0.075 * Math.exp(-s / 0.05) - 0.04 * smooth(seg(s, on - 0.03, on + 0.22)) + 0.003 * w(s); let y = 0;
        for (const n of N) { n.ph += n.f * bend / SR; const q = TAU * n.ph; y += n.a * smooth(seg(s, n.d, n.d + 0.05)) * (Math.sin(q) + .42 * Math.sin(2 * q + 1) + .22 * Math.sin(3 * q + 2) + n.bp(x) * 1.2); }
        return (hp(lp(y * .4 + x * .1)) + chiff(x) * (.12 + .5 * Math.exp(-s / 0.05))) * env;
    });
}
// ------------------------------------------------------------------ the crank, the crossing's bell, the barrier in its rest
{
    const b = bus('crank'), [a, vc, z] = CUES.crank[0], n = 12, H = rng('crank');
    for (let i = 0; i < n; i++) { const t = a + (z - a) * i / n; modes(b, t, [[365, .4, 330], [780, .4, 380], [1260, .3, 430], [1990, .16, 560], [2800, .06, 800]].map(([f, q, r]) => ({ f: f * (i % 2 ? .96 : 1) * (0.985 + 0.03 * H()), a: q * (i % 3 ? .7 : 1) * 0.12 * db(vc), r, pan: -.12, ph: H() * 6 })), { attack: 0.0016 }); }
    for (const [i, t] of CUES.bell.entries()) modes(bus('bell'), t, [[1, .6, 20], [1.003, .3, 17], [2.02, .12, 38], [2.74, .16, 46], [4.4, .05, 90]].map(([m, q, r]) => ({ f: 1046.5 * m, a: q * (1 - i * .08) * .2, r, pan: .25, ph: H() * 6 })), { attack: 0.0025 });
    for (const [t, v] of CUES.down) for (const [d, k] of [[0, 1], [0.14, .3], [0.27, .14]]) modes(bus('pole'), t + d, [[68, .6, 120], [109, .6, 150], [178, .45, 190], [290, .3, 240], [505, .16, 320], [520, .3, 260], [840, .2, 330], [1310, .1, 420]].map(([f, q, r]) => ({ f, a: q * .2 * k * db(v), r, pan: .2, ph: H() * 6 })), { attack: 0.004 });   // it lands, and trembles in its rest
}
// ------------------------------------------------------------------ people: throats and mouths, never a word
// Each voice is a glottal pulse through three formants that slide from vowel to vowel, in phrases with pauses; many of them,
// behind snow or across a room, are a murmur.
// hush(side) → [the second a voice on that side stops, the second it starts again]; laugh: how many of the phrases are laughter.
function crowd(b, a, z, n, { seed, level, wide = 0.8, cut = 1500, side = 0, hush = null, laugh = 0 }) {
    const V = [[660, 1250, 2500], [480, 1800, 2550], [330, 2150, 2800], [500, 950, 2450], [340, 820, 2300], [570, 1480, 2450], [420, 1500, 2300]];
    for (let v = 0; v < n; v++) {
        const R = rng(seed + v), woman = v % 2, f0 = woman ? 185 + 50 * R() : 98 + 38 * R(), sc = woman ? 1.13 : 0.97, F = [bandpass(500, 6), bandpass(1500, 9), bandpass(2500, 10)], lp = lowpass(cut), lp2 = lowpass(cut * 1.4), hp = highpass(170), where = clamp(side + (R() - 0.5) * 2 * wide, -1, 1), [gl, gr] = pan(where), i0 = Math.round(a * SR), N = Math.round((z - a) * SR);
        const syl = []; let t = R() * 1.6; while (t < z - a) { if (laugh && R() < laugh) { const k = 4 + Math.floor(R() * 4), v = R() < .5 ? [720, 1280, 2550] : [540, 1750, 2600], up = 1.5 + .3 * R(); for (let j = 0; j < k; j++) { syl.push([t, .105, v, (.95 - .09 * j) * (.8 + .3 * R()), up * (1 - .06 * j), .5]); t += .165 + .02 * R(); } t += .25 + .8 * R(); continue; } const words = 3 + Math.floor(R() * 8), top = 1 + 0.25 * R(); for (let k = 0; k < words && t < z - a; k++) { const d = 0.12 + 0.13 * R(); syl.push([t, d, V[Math.floor(R() * V.length)], (0.5 + 0.5 * R()) * (k === words - 1 ? .7 : 1), top * (1 - 0.22 * k / words) * (0.94 + 0.12 * R())]); t += d * (0.95 + 0.25 * R()); } t += 0.5 + 2.1 * R(); }
        if (hush) { const [q0, q1] = hush(where, R); for (let i = syl.length - 1; i >= 0; i--) if (a + syl[i][0] + .06 > q0 && a + syl[i][0] < q1) syl.splice(i, 1); }        // it ends on the syllable it was saying
        let k = 0, ph = 0, e = 0, pit = 1, x0 = 0, nz = 0, fo = [500, 1500, 2500], g = (0.6 + 0.6 * R()) * level;
        for (let i = 0; i < N; i++) {
            const s = i / SR;
            if (i % 48 === 0) { while (k + 1 < syl.length && s >= syl[k + 1][0]) k++; const q = syl[k], u = q ? (s - q[0]) / q[1] : 2, on = q && u >= 0 && u < 1 ? q[3] * Math.pow(Math.sin(Math.PI * clamp(u)), 0.7) : 0; e += (on - e) * 0.06; nz = q && u >= -0.2 && u < 0.16 ? q[5] ?? 0.35 : 0.03; if (q && u >= 0 && u < 1) { pit += (q[4] - pit) * 0.05; fo = fo.map((x, j) => x + (q[2][j] * sc - x) * 0.045); } F[0].set(fo[0], 6); F[1].set(fo[1], 8); F[2].set(fo[2], 9); }
            ph += f0 * pit * (1 + 0.012 * Math.sin(TAU * 4.6 * s + v)) / SR; if (ph >= 1) ph -= 1;
            const gp = ph < 0.6 ? Math.sin(Math.PI * ph / 0.6) ** 2 * (ph / 0.6) * 2 - 0.5 : -0.5, x = (gp - 0.96 * x0) * 9 + (R() - 0.5) * nz, y = hp(lp2(lp(F[0](x) + F[1](x) * 3.2 + F[2](x) * 3.6))) * e * g, j = i0 + i; x0 = gp; if (j < b.n) { b.L[j] += y * gl; b.R[j] += y * gr; }
        }
    }
}
crowd(bus('crowd'), 44, 60, 11, { seed: 'far', level: .5, cut: 1700 });
{ const [h0, h1, back] = CUES.feast; crowd(bus('table'), 62.6, 69.6, 20, { seed: 'table', level: .5, cut: 2600, laugh: .38, hush: (p, R) => [lerp(h1 - .1, h0 + .05, (p + .8) / 1.6), back + .4 * R()] }); }
// D1 (and the girl's own door, C3 and C4): every door that opens lets out the warm end of a room, two or three voices and a stove
{ const doors = [[CUES.open[0][0], -.05, .55, 42], ...CUES.doors.map(([t, , p]) => [t, p, .42, 45.85])]; doors.forEach(([t, p, len, end], i) => { crowd(bus('home' + i), t + .02, end, 3, { seed: 'home' + i, level: .8, cut: 900, wide: .12, side: p, laugh: .15 }); fire(bus('home' + i), t + .02, end, p, .8, { seed: 'home fire' + i, dens: 9, hi: 1500 }); bus('home' + i).gain((s) => smooth(seg(s, t, t + len)) * (1 - smooth(seg(s, end - .3, end)))); }); }
// many feet in the snow, far away, while the row of lights walks
{ const R = rng('feet'), b = bus('feet'); for (let t = 43.6; t < 59; t += 0.09 + 0.13 * R()) { const q = [R(), R()]; if (t < 54 || t > 57.8) step(b, t, clamp(lerp(0.1, -0.8, seg(t, 54, 58)) + (q[0] - 0.5) * 1.1, -1, 1), 0.3 + 0.35 * q[1], 1.8); } }   // (in D4 each foot has its own cue)
{   // the supper: cutlery that stops; a crust that gives; a palm on the cloth; boots that halt on the boards; hands round a bowl; the apples
    const H = rng('spoon'), T = bus('board'), each = (list, fn) => list.forEach(([t, v], i) => fn(t, db(v), i));
    each(CUES.clink, (t, v, i) => { const f = 1150 + 700 * H(), p = .55 - 1.1 * H(); for (const [d, a] of i % 2 ? [[0, 1], [0.08, .6]] : [[0, 1]]) modes(bus('clink'), t + d, [[1, .35, 210], [1.71, .18, 280], [2.6, .06, 420], [.31, .3, 420]].map(([m, q, r]) => ({ f: f * m, a: q * a * v * .1, r, pan: p, ph: H() * 6 })), { attack: 0.0018 }); });
    each(CUES.bread, (t, v, i) => { const p = i ? -.3 : .35; grains(T, t - 0.03, 0.2, p, .9 * v, { dens: (s) => 90 + 420 * Math.exp(-(((s - .05) / .04) ** 2)), env: (s) => .5 + Math.exp(-(((s - .05) / .05) ** 2)) - .5 * seg(s, .1, .2), lo: 500, hi: 3200, seed: 'crust', body: 0 }); rubbed(T, t - 0.03, 0.18, p, .4 * v, 700, 0.03); });
    each(CUES.crumbs, (t, v, i) => rubbed(T, t - 0.06, 0.2, .4 + .05 * i, .9 * v, 2600, 0.07, 500, .2));
    each(CUES.halt, (t, v, i) => { const k = i ? 1 : 1.45; modes(T, t, [[88, .6, 190], [151, .55, 210], [263, .36, 260], [418, .2, 330], [690, .08, 420]].map(([f, a, r]) => ({ f: f * k, a: a * .22 * v * (i ? 1 : .7), r, pan: i ? .6 : .45, ph: H() * 6 })), { attack: 0.004 }); rubbed(T, t - 0.06, 0.18, i ? .6 : .45, .3 * v, 1500, 0.06); });
    each(CUES.warm, (t, v, i) => { modes(T, t, [[212, .4, 330], [396, .3, 380], [640, .1, 460]].map(([f, a, r]) => ({ f: f * (1 + .06 * i), a: a * .2 * v, r, pan: .05, ph: H() * 6 })), { attack: 0.006 }); rubbed(T, t - 0.03, 0.14, .05, .5 * v, 800, 0.03); });
    each(CUES.visor, (t, v) => rubbed(T, t - 0.05, 0.18, .3, v, 1300, 0.05));
    each(CUES.apples, (t, v, i) => { for (const [d, a, f] of i ? [[0, 1, 1], [.075, .35, 2.1], [.15, .22, 1.9], [.23, .1, 2.2]] : [[0, .5, 1.25], [.07, .4, 2], [.16, .25, 2.2]]) modes(T, t + d, [[148, .6, 210], [262, .5, 240], [431, .32, 290], [702, .14, 380]].map(([q, k, r]) => ({ f: q * f * (.98 + .04 * H()), a: k * a * .2 * v, r, pan: .15, ph: H() * 6 })), { attack: 0.004 }); });
}

// ------------------------------------------------------------------ where each thing is, how loud (dB), and its fader
const small = { dims: [4.2, 5.1, 2.4], src: [1.4, 1.2, 1.6], mic: [2.4, 3.4, 1.4], rt: [[90, .42], [250, .4], [500, .34], [1000, .3], [2000, .26], [4000, .2], [8000, .14]], length: .5, pre: .003, build: .006, early: .9, seed: 'hut' };
const room = { dims: [8, 15, 4.2], src: [3, 5, 1.2], mic: [4.4, 9, 1.5], rt: [[90, .9], [250, .85], [500, .75], [1000, .66], [2000, .55], [4000, .4], [8000, .22]], length: 1, pre: .008, build: .015, early: .8, seed: 'room' };
const square = { dims: [26, 34, 16], src: [12, 12, 1.5], mic: [13, 16, 1.6], rt: [[90, .9], [250, .75], [500, .6], [1000, .5], [2000, .35], [4000, .2]], length: 1, pre: .02, build: .05, early: 1, wall: .5, seed: 'square' };
const valley = { dims: [70, 95, 34], src: [52, 20, 8], mic: [20, 60, 2], rt: [[90, 1.5], [250, 1.5], [500, 1.35], [1000, 1.1], [2000, .8], [4000, .4]], length: 1.7, pre: .03, build: .09, early: .7, wall: .4, seed: 'valley' };
const MIX = {
    wind: [-8.5, 0, null], hutwind: [-9, 0, null], clock: [-1, .3, small], stove: [-9.5, .3, small], bowl: [-10, .4, small], lamp: [-9.5, .3, small], wheel: [-9.5, .25, small], wick: [-9.5, .3, small], steps: [-2.5, .12, square], flame: [-11, 0, null], sigh: [-12, .8, valley], creak: [-14, .2, square],
    glass: [-6, .15, square], rub: [-12, .12, square], dig: [-5, .1, square], thrown: [-8, .15, square], trickle: [-8, .12, square], crack: [-6, .15, square], slab: [-6, .12, square], lumps: [-8, .12, square], arms: [-8, .1, square], grip: [-9, .15, square], unstick: [-8, .15, square], breath: [-15, .1, square], glove: [-5, .1, square], fall: [-2.5, .12, square], fallen: [-6, .15, square], bough: [-8, .15, square], touch: [-8, .12, square], wreath: [-14, .15, square],
    knock: [0, .16, square], fists: [-2, .4, square], door: [-2, .25, square], doors: [-2.5, .4, square], tin: [-9, .25, square], turn: [-9, .15, square], glow: [-11, .2, square], column: [5, .35, square], whistle: [-14, .45, valley], shovel: [-3.5, .25, square], load: [-6, .25, square], plant: [-5, .25, square], handle: [-6, .25, square], tug: [-6, .25, square], carriage: [-5, .3, square], cabin: [-5, .5, room], near: [-3, .15, square], lay: [-6, .2, square], mitten: [-10, .1, square], iron: [-6, .3, square], path: [-9, .2, square], child: [-9, .12, square], cloth: [-10, .1, square], engine: [-25, 1, valley],
    crank: [-8, .3, square], pole: [-8, .3, square], setdown: [-8, .15, square], bell: [-21, .7, square], girl: [-6, .2, square], crowd: [-10, .7, square], feet: [-12, .4, square], table: [-11, .7, room], fire: [-13, .4, room], clink: [-3, .6, room], board: [-4, .45, room], chair: [3, .4, room],
    ...Object.fromEntries(Array.from({ length: 7 }, (_, i) => ['home' + i, [i ? -9 : -15.5, .5, room]])),
};
// a blow is mostly its first two milliseconds: a soft ceiling on those, so that the limiter never has to push the music down for a shovel
const CEIL = { shovel: .42, plant: .4, carriage: .5, doors: .5, fists: .5, slab: .5, near: .36, iron: .3, fall: .5, column: .3 };
const FADE = {
    stove: curve([[4.4, -60], [4.55, 0], [CUES.listen[0] - .1, 0], [CUES.listen[0] + .15, -4], [CUES.listen[1], -4], [9, 0], [11.95, 0], [12.05, -60]]),
    crowd: curve([[44, -30], [46.5, -7], [50, -3], [52.4, -4], [53, 0], [57, -2], [59.6, -45]]), feet: curve([[43.6, -20], [46, 0], [50, 0], [57, 0], [59, -30]]),
    table: curve([[62.6, -60], [62.95, 5], [64.6, 5], [67.2, 7], [67.8, 5], [68.3, 4], [68.65, 0], [68.9, -3], [69.4, -60]]), fire: curve([[62.7, -60], [63, 0], [64.4, 6], [66.8, 6], [67.6, 0], [68.7, 0], [69.2, -60]]), column: curve([[45.55, -30], [45.85, 1.5], [49.4, 0], [50.1, 0], [50.3, -40]]), cabin: curve([[52.5, 0], [54, 0], [54.3, -5], [57, -8], [57.7, -50]]), engine: curve([[53.8, -40], [54.1, 0], [57.5, 0], [57.8, -40]]),
    home0: curve([[37.5, 0], [38.9, 0], [39.1, 2], [41.8, 0], [42.1, -40]]),
};
const mix = new Bus(LEN), irs = new Map();
for (const [k, b] of Object.entries(S)) {
    if (only && !only.includes(k)) continue;
    const [g, wet, where] = MIX[k]; if (FADE[k]) b.gain((t) => db(FADE[k](t)));
    b.gain(db(g)); if (CEIL[k]) for (const D of [b.L, b.R]) for (let i = 0; i < D.length; i++) D[i] = CEIL[k] * Math.tanh(D[i] / CEIL[k]);
    const o = new Bus(LEN).add(b); if (wet) { if (!irs.has(where)) irs.set(where, hall(where)); o.add(inRoom(b, irs.get(where), wet)); }
    mix.add(o); if (stems) { o.n = DUR * SR; writeWav(path.join(stems, k + '.wav'), o); }
}
mix.gain((t) => 1 - smooth(seg(t, 73.6, 74.95)));
const p = mix.peak(); mix.n = DUR * SR; writeWav(out, mix);
console.log(`${out} · peak ${(20 * Math.log10(p)).toFixed(1)} dBFS`);
