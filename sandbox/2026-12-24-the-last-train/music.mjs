// The last train · the score, played by a script: 80 BPM, 100 beats, no samples, no services, always the same.
//
//   node music.mjs [out.wav] [--stems dir] [--only piano,cello,…] [--notes]      (then sound.sh mixes)
//
// Times here are in BEATS (a beat = 0.75 s, beat 0 = the film's first frame). Every cut of the film is a beat:
//   A1 0 · A2 6 · A3 12 · B1 16 · B2 21 · B3 28 · B4 32 · C1 38 · C2 42 · C3 46 · C4 52 · D1 56 · D2 61 · D3 67 · D4 72 · E1 77 · E2 84 · E3 92 · end 100
//
// THE THEME falls by fourths, like somebody who waits:      D – A C | G – – A | Bb – F A | E – – –      and it stops on E: it
// has no last note. Under it, at the start, D minor and a bass that walks down (D C Bb A G F, A). The same notes sit in
// F major too (Bb F/A | C F/A | Gm Dm | C): that is how they come back in D2 and E2. The last note, F, is only heard when
// she sits down on the chair (beat 89).
// THE GIRL'S MOTIF is the theme upside down: it climbs by fourths, C F D G, and its A is the major third of the film: it is
// the flame of her match (beat 54).
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Bus, SR, db, clamp, seg, smooth, curve, hall, inRoom, convolve, rng, writeWav } from './audio/dsp.mjs';
import { piano, pedal, openStrings, section, solo, clarinet, harmonium, box, celesta, tubular, sleigh, drum, body, throughBody } from './audio/instruments.mjs';

const DUR = 75, LEN = DUR + 1, BEAT = 0.75, T = (b) => b * BEAT;
const argv = process.argv.slice(2), opt = (k) => { const i = argv.indexOf(k); return i < 0 ? null : argv.splice(i, 2)[1]; };
const stems = opt('--stems'), only = opt('--only')?.split(','), here = path.dirname(fileURLToPath(import.meta.url)), out = argv[0] ?? path.join(here, 'music.wav');
const on = (k) => !only || only.includes(k);
const beats = (list) => list.map(([b, len, m, lv, o]) => [T(b), T(len), m, lv, o]);

// ------------------------------------------------------------------ the felt piano: [beat, note, velocity, held until]
const P = [];
const LEFT = 0.84, RIGHT = 1.06;   // the balance of the two hands
const key = (b, m, v, until) => P.push([b, m, v * (m < 60 ? LEFT : RIGHT), until]);
// A1–A3 (0–12 s): the theme, alone
for (const [b, m, v, u] of [
    [0, 38, .40, 2], [0, 74, .50, 2.1], [0.5, 45, .25, 2], [1, 53, .27, 2], [1.5, 57, .20, 2],
    [2, 36, .33, 4], [2, 69, .43, 3.1], [2.5, 45, .22, 4], [3, 72, .47, 4.1], [3, 53, .24, 4],
    [4, 34, .36, 7], [4, 67, .47, 7.1], [4.5, 43, .22, 7], [5, 50, .25, 7], [5.5, 58, .19, 7], [6.5, 50, .17, 7],
    [7, 33, .30, 8], [7, 69, .38, 8.1], [7.5, 53, .20, 8],
    [8, 31, .36, 10], [8, 70, .50, 10.1], [8.5, 43, .23, 10], [9, 50, .25, 10], [9.5, 57, .18, 10],
    [10, 29, .31, 12], [10, 65, .40, 11.1], [10.5, 41, .20, 12], [11, 69, .42, 12.1], [11, 50, .22, 12],
    [12, 33, .33, 16], [12, 40, .20, 16], [12, 57, .22, 14.05], [12, 62, .24, 14.05], [12, 64, .45, 16], [14, 57, .16, 16], [14, 61, .27, 16], [15, 45, .16, 16],
]) key(b, m, v, u);
// B1 (12 s): one low D as the door opens; B2: the theme's head far away, up high, when she has seen the train
key(16, 26, .30, 21); key(16, 38, .26, 21); key(21, 28, .30, 23.6);
for (const [b, m, v, u] of [[25, 34, .24, 28], [25, 86, .27, 26.2], [26, 81, .21, 27.2], [27, 84, .23, 28.2], [28, 79, .25, 31], [28, 43, .2, 31], [29, 58, .15, 31], [29.5, 62, .15, 31], [31, 33, .2, 32], [31, 81, .14, 32]]) key(b, m, v, u);
// C2 (31.5 s): which door? The last two notes of the theme, one at a time
key(43, 69, .24, 44.6); key(44, 64, .19, 45);
// C4 (40.5 s): the first major chord, opened from the bottom with the flame
[41, 48, 57, 60, 65].forEach((m, i) => key(54 + i * 0.05, m, .36 - i * .015, 56)); key(55, 69, .2, 56.5); key(55.5, 72, .22, 57);
// D1–D4: broken chords, two notes a beat
const broken = (b0, notes, v, until) => notes.forEach((m, i) => { if (m) key(b0 + i / 2, m, v * (i % 2 ? .78 : 1) * (i ? 1 : 1.12), until); });
broken(56, [41, 53, 57, 60], .33, 58); broken(58, [38, 50, 57, 60], .37, 59); broken(59, [34, 50, 53, 60], .41, 60); broken(60, [36, 48, 55, 62], .46, 61);
broken(61, [34, 46, 53, 60, 62, 60], .52, 63); broken(62, [], .5, 63); 
P.splice(P.length - 6, 6); broken(61, [34, 46, 53, 60], .53, 63); broken(63, [33, 53], .47, 64); broken(64, [38, 53], .47, 65);
broken(65, [36, 48, 55, 60], .5, 67); broken(67, [34, 48], .46, 68); broken(68, [33, 53], .45, 69);
broken(69, [31, 46, 53, 58], .47, 71); broken(71, [41, 53], .42, 72); broken(72, [38, 50], .4, 73);
broken(73, [36, 48, 55, 60], .38, 75); broken(75, [34, 48, 52, 55], .32, 77);
for (const [b, m, v, u] of [[61, 74, .52, 63], [63, 69, .46, 64], [64, 72, .48, 65], [65, 67, .5, 68], [68, 69, .42, 69], [69, 70, .48, 71], [71, 65, .4, 72], [72, 69, .4, 73], [73, 64, .42, 77]]) key(b, m, v, u);
// E1 (57.75 s): she stays; the opening again, one bar of it, and it does not go on
for (const [b, m, v, u] of [[77, 38, .36, 79], [77, 74, .46, 79.1], [77.5, 45, .22, 79], [78, 53, .24, 79], [79, 36, .28, 81], [79, 69, .38, 80.1], [79.5, 45, .18, 81], [80, 72, .40, 81.6], [80, 53, .2, 81]]) key(b, m, v, u);
key(83, 41, .26, 84); key(83.5, 48, .22, 84);
// E2 (63 s): everybody. The theme at a walking pace, in F
broken(84, [34, 53], .5, 85); broken(85, [33, 53], .46, 86); broken(86, [36, 55], .48, 87);
for (const [b, m, v, u] of [[84, 62, .4, 85], [84, 74, .56, 85.1], [85, 69, .48, 85.6], [85.5, 72, .5, 86.1], [86, 67, .52, 87.1], [87, 64, .36, 89], [87, 48, .24, 89], [87, 55, .2, 89], [88, 60, .14, 89]]) key(b, m, v, u);
// 66.75 s: she sits. The last note of the theme
[29, 41, 48, 57, 60, 65, 77].forEach((m, i) => key(89 + Math.max(0, i - 1) * 0.022, m, i === 6 ? .5 : .45, 90.5)); broken(89.5, [53, 57], .28, 90.5);
broken(90.5, [41, 53, 58], .34, 92);
// E3 (69 s): the end of the theme, slow, and home
for (const [b, m, v, u] of [[92, 34, .36, 94], [92, 70, .44, 94.1], [92.5, 53, .22, 94], [93, 60, .22, 94], [93.5, 62, .18, 94], [94, 33, .32, 95], [94, 65, .38, 95.1], [94.5, 53, .2, 95], [95, 36, .3, 96], [95, 69, .37, 95.6], [95, 53, .18, 95.5], [95.5, 67, .33, 96.1], [95.5, 58, .2, 96]]) key(b, m, v, u);
[29, 41, 48, 57, 60, 65].forEach((m, i) => key(96 + Math.max(0, i - 1) * 0.04, m, [.34, .36, .27, .27, .26, .4][i], 100));

// ------------------------------------------------------------------ strings: [beat, beats, note, level, {…}]
const up = { shape: (x) => 0.25 + 0.75 * smooth(x) }, down = { shape: (x) => 1 - 0.75 * smooth(x) }, arch = { shape: (x) => 0.45 + 0.55 * Math.sin(Math.PI * Math.min(1, x * 0.95 + 0.05)) }, full = { shape: (x) => 0.8 + 0.2 * Math.sin(Math.PI * x) };
const slow = (o) => ({ attack: 0.5, release: 0.5, ...o }), short = { attack: 0.028, release: 0.075, vib: 0, fresh: true };
const stop = (o) => ({ ...o, release: 0.13 });
// the solo cello: the theme in the wind (B1), her running (C1), the climax, the chair
const CELLO = [
    [17, 2, 62, .8, { ...arch, attack: 0.3 }], [19, 1, 57, .72], [20, 1, 60, .84, { glide: 0.1 }], [21, 2.6, 55, .78, stop({ ...up, glide: 0.12 })],
    [38, 1, 62, .8, { attack: 0.1 }], [39, 1, 57, .82], [40, 1, 60, .88], [41, 0.92, 55, .95, stop({})],
    [57, .5, 48, .42, { attack: 0.2 }], [57.5, .5, 53, .48], [58, .5, 50, .52], [58.5, .5, 55, .58], [59, 1, 57, .64], [60, .5, 55, .68], [60.5, .5, 58, .74],
    [61, 2, 62, .95, { ...full, glide: 0.11 }], [63, 1, 57, .85], [64, 1, 60, .92], [65, 3, 55, .92, full], [68, 1, 57, .8], [69, 2, 58, .92, { ...full, glide: 0.09 }], [71, 1, 53, .78], [72, 1, 57, .78], [73, 3.6, 52, .74, { ...down, release: 0.5 }],
    [84, 1, 62, .85, { attack: 0.12 }], [85, .5, 57, .72], [85.5, .5, 60, .78], [86, 1, 55, .84], [87, 2, 52, .4, down], [89, 1.6, 53, .9, { glide: 0.1, shape: (x) => 1 - 0.3 * x }], [90.6, 1.4, 62, .5, arch],
    [92, 2, 58, .54, arch], [94, 1, 53, .42], [95, .5, 57, .42], [95.5, .5, 55, .38], [96, 2.6, 53, .38, { ...down, release: 0.7 }],
];
const VIOLIN1 = [
    [59, .5, 72, .45, { attack: 0.16 }], [59.5, .5, 77, .52], [60, .5, 74, .6], [60.5, .5, 79, .7],
    [61, 2, 74, 1, { ...full, glide: 0.06 }], [63, 1, 69, .88], [64, 1, 72, .96], [65, 3, 67, .96, full], [68, 1, 69, .84], [69, 2, 70, .94, { ...full, glide: 0.05 }], [71, 1, 65, .76], [72, 1, 69, .72], [73, 3.2, 64, .6, { ...down, release: 0.6 }],
    [84, 1, 74, .85, { attack: 0.12 }], [85, .5, 69, .72], [85.5, .5, 72, .78], [86, .95, 67, .82, stop({})],
    [89, 1.5, 77, .85, { attack: 0.14, shape: (x) => 1 - 0.35 * x }], [90.5, 1.5, 74, .5, arch], [92, 2, 74, .36, arch], [94, 2, 72, .32, arch], [96, 2.4, 72, .32, { ...down, release: 0.8 }],
];
const VIOLIN2 = [
    [58, .5, 60, .4, { attack: 0.18 }], [58.5, .5, 65, .46], [59, .5, 62, .5], [59.5, .5, 67, .55], [60, 1, 69, .66, up],
    [61, 2, 70, .8, full], [63, 1, 65, .72], [64, 1, 69, .76], [65, 2, 64, .78, full], [67, 1, 62, .7], [68, 1, 65, .7], [69, 2, 67, .78, full], [71, 1, 62, .64], [72, 1, 65, .62], [73, 3.4, 60, .52, { ...down, release: 0.6 }],
    [84, 1, 70, .7, { attack: 0.12 }], [85, 1, 65, .62], [86, .95, 64, .7, stop({})], [89, 1.5, 69, .74, { attack: 0.14 }], [90.5, 1.5, 70, .46, arch], [92, 2, 65, .34, arch], [94, 1, 65, .3], [95, .5, 65, .3], [95.5, .5, 64, .3], [96, 2.6, 65, .34, { ...down, release: 0.8 }],
];
const dig = (b, k) => [50, 53, 57, 58, 57, 53, 52, 50].map((m, i) => [b + i / 2, .2, m, k * [1, .6, .7, .85, .95, .6, .65, .7][i], short]);
const run = (b, ch, k) => Array.from({ length: 4 }, (_, i) => [b + i / 4, .11, ch[[0, 2, 1, 2][i]], k * [1, .55, .72, .55][i], { ...short, attack: 0.018, release: 0.05 }]);
// four of them an octave above the theme, quietly: the light on top of it
const HALO = [
    [61, 2, 86, .7, { ...up, attack: 0.3 }], [63, 1, 81, .6], [64, 1, 84, .68], [65, 3, 79, .66, full], [68, 1, 81, .56], [69, 2, 82, .64, full], [71, 1, 77, .5], [72, 1, 81, .42], [73, 2, 76, .36, { ...down, release: 0.7 }],
    [89, 1.5, 89, .5, { attack: 0.3, ...down }], [90.5, 1.5, 86, .36, arch], [92, 2, 86, .26, { ...down, release: 0.8 }],
];
const VIOLA = [
    [25, 3, 57, .55, slow(arch)], [28, 3, 58, .5, slow(arch)], [31, 1, 57, .5, up],
    [32, 2, 62, .5, up], [34, 2, 65, .6], [36, 1, 64, .7], [37, .8, 64, .75, stop(down)],
    ...run(38, [62, 65, 69], 1.5), ...run(39, [60, 65, 69], 1.6), ...run(40, [58, 65, 69], 1.75), ...run(41, [57, 64, 67], 1.9),
    [58, 1, 57, .4, { attack: 0.2 }], [59, 1, 60, .48], [60, 1, 58, .56],
    [61, 1, 65, .66], [62, 1, 69, .7], [63, 1, 72, .72], [64, 1, 65, .64], [65, 1, 64, .66], [66, 1, 67, .66], [67, 1, 64, .62], [68, 1, 65, .6], [69, 1, 62, .62], [70, 1, 65, .66], [71, 1, 62, .54], [72, 1, 65, .52], [73, 2, 62, .46], [75, 1.6, 60, .36, { ...down, release: 0.5 }],
    [84, 1, 65, .6, { attack: 0.12 }], [85, 1, 60, .54], [86, .95, 60, .6, stop({})], [89, 1.5, 60, .66, { attack: 0.14 }], [90.5, 1.5, 62, .42, arch], [92, 2, 65, .34, arch], [94, 1, 60, .3], [95, .5, 60, .3], [95.5, .5, 58, .3], [96, 2.8, 57, .36, { ...down, release: 0.8 }],
];
const CELLI = [
    [16, 5, 45, .7, slow(arch)], [21, 2.6, 46, .66, stop(slow(up))], [25, 3, 53, .55, slow(arch)], [28, 3, 50, .55, slow(arch)], [31, 1, 49, .32, up],
    ...dig(32, 1.3), ...dig(36, 1.7).slice(0, 2), [37, .8, 45, .55, stop(down)],
    ...run(38, [50, 57, 62], 1.6), ...run(39, [48, 57, 60], 1.7), ...run(40, [46, 53, 58], 1.8), ...run(41, [45, 52, 57], 2),
    [50, 4, 48, .2, slow(up)], [54, 2, 48, .3, slow(arch)], [56, 2, 53, .34], [58, 1, 50, .42], [59, 1, 53, .5], [60, 1, 55, .56],
    [61, 2, 53, .7], [63, 1, 53, .62], [64, 1, 57, .64], [65, 2, 52, .66], [67, 1, 52, .6], [68, 1, 53, .58], [69, 2, 53, .62], [71, 1, 50, .52], [72, 1, 53, .5], [73, 2, 55, .46], [75, 1.6, 52, .36, { ...down, release: 0.5 }],
    [84, 1, 53, .6, { attack: 0.12 }], [85, 1, 53, .54], [86, .95, 52, .6, stop({})], [89, 3, 48, .66, { attack: 0.14, shape: (x) => 1 - 0.4 * x }], [92, 2, 53, .36, arch], [94, 1, 48, .32], [95, 1, 52, .32], [96, 3, 48, .4, { ...down, release: 0.8 }],
];
const BASSES = [
    [16, 5, 38, .42, slow(arch)], [21, 2.6, 40, .7, stop(slow(up))], [25, 3, 34, .32, slow(arch)], [28, 3, 31, .36, slow(arch)], [31, 1, 33, .34, up],
    ...[0, 1, 2, 3, 4].map((i) => [32 + i, .4, [38, 38, 34, 34, 33][i], .75 + i * .05, { ...short, attack: 0.04, release: 0.16 }]), [37, .8, 33, .6, stop(down)],
    ...[38, 36, 34, 33].flatMap((m, i) => [[38 + i, .4, m, .9 + i * .04, { ...short, attack: 0.03, release: 0.14 }], [38.5 + i, .3, m, .62, { ...short, attack: 0.03, release: 0.12 }]]),
    [54, 2, 41, .34, slow(arch)], [56, 2, 41, .4], [58, 1, 38, .5], [59, 1, 34, .58], [60, 1, 36, .66],
    [61, 2, 34, .8], [63, 1, 33, .7], [64, 1, 38, .72], [65, 2, 36, .74], [67, 1, 34, .66], [68, 1, 33, .64], [69, 2, 31, .7], [71, 1, 41, .5], [72, 1, 38, .52], [73, 2, 36, .5], [75, 1.6, 34, .36, { ...down, release: 0.5 }],
    [84, 1, 34, .7, { attack: 0.12 }], [85, 1, 33, .6], [86, .95, 36, .66, stop({})], [89, 3, 41, .72, { attack: 0.14, shape: (x) => 1 - 0.35 * x }], [92, 2, 34, .44, arch], [94, 1, 33, .4], [95, 1, 36, .4], [96, 3, 29, .46, { ...down, release: 0.8 }],
];
const CLARINET = [
    [56, .5, 60, .5], [56.5, .5, 65, .56], [57, .5, 62, .58], [57.5, .5, 67, .62], [58, 2, 69, .66, { shape: (x) => 1 - 0.3 * x }], [60, 1, 67, .5],
    [61, 1, 65, .6], [62, 1, 69, .66], [63, 1, 72, .7], [64, 1, 69, .6], [65, 1, 64, .5], [66, .5, 60, .58], [66.5, .5, 65, .62], [67, .5, 62, .64], [67.5, .5, 67, .68], [68, 1, 69, .7], [69, 1, 74, .6, { shape: (x) => 1 - 0.3 * x }],
    [74, .5, 60, .5], [74.5, .5, 65, .52], [75, .5, 62, .5], [75.5, .5, 67, .48], [76, .9, 69, .42, { shape: (x) => 1 - 0.7 * x }],
    [84, 1, 65, .56], [85, 1, 60, .5], [86, .95, 64, .54], [89, 1.5, 69, .58, { shape: (x) => 1 - 0.4 * x }], [90.5, 1.4, 65, .4, { shape: (x) => 1 - 0.5 * x }],
];
const HARMONIUM = [
    ...[[43, 3], [50, 3], [58, 3], [53, 3]].map(([m, l], i) => [28, l, m, .5 - i * .04, { attack: 0.7, release: 0.35 }]), [31, 1, 57, .22, { release: 0.3 }], [31, 1, 52, .22, { release: 0.3 }],
    [50, 6.1, 53, .36, { attack: 1.1, ...up }], [50, 6.1, 48, .34, { attack: 1.1, ...up }], [54, 2.1, 57, .34, { attack: 0.12 }], [54, 2.1, 60, .28, { attack: 0.2 }],
    ...[[53, 57, 60], [53, 57, 62], [50, 53, 60], [50, 53, 62], [48, 58, 62]].flatMap((c, i) => c.map((m) => [56 + i, 1.02, m, .36 + i * .03])),
    ...[[61, 2, [53, 60, 62]], [63, 1, [53, 60, 65]], [64, 1, [53, 57, 65]], [65, 2, [55, 60, 64]], [67, 1, [55, 60, 64]], [68, 1, [53, 60, 65]], [69, 2, [53, 58, 62]], [71, 1, [53, 57, 62]], [72, 1, [53, 57, 60]], [73, 2, [55, 60, 62]], [75, 1.7, [55, 58, 60]]].flatMap(([b, l, c]) => c.map((m) => [b, l + .02, m, b < 73 ? .44 : .34])),
    [81, 3.05, 53, .26, { attack: 0.7 }], [81, 3.05, 48, .24, { attack: 0.7 }], [83, 1.05, 57, .24, { attack: 0.3 }],
    ...[[84, 1, [53, 58, 62]], [85, 1, [53, 57, 60]], [86, 1, [55, 60, 64]]].flatMap(([b, l, c]) => c.map((m) => [b, l, m, .42])), [87, 2.04, 55, .2, { attack: 0.3 }], [87, 2.04, 60, .2, { attack: 0.3 }], [87, 2.04, 58, .15, { attack: 0.5 }],
    ...[[89, 1.5, [53, 57, 60]], [90.5, 1.5, [53, 58, 62]], [92, 2, [53, 60, 62]], [94, 1, [53, 57, 60]], [95, .5, [53, 57, 60]], [95.5, .5, [52, 58, 60]], [96, 2.5, [53, 57, 60]]].flatMap(([b, l, c]) => c.map((m) => [b, l + .02, m, b < 92 ? .4 : .24, b === 96 ? { release: 1, shape: (x) => 1 - 0.6 * x } : {}])),
];
// the girl's motif, C F D G → A, on the music box: [beat, note, level]. Half a beat a note
const motif = (b, k, o = 0) => [[0, 84], [.5, 89], [1, 86], [1.5, 91], [2, 93]].map(([d, m], i) => [b + d, m + o, k * [.8, .9, .82, .92, 1][i]]);
const BOX = [...motif(52, .8), [55, 84, .42], [55.5, 89, .5], ...motif(66, .62), ...motif(74, .6), [81, 84, .8], ...motif(81, .84).slice(1), ...motif(90, .66), [94, 89, .3], [96, 84, .34], [96, 89, .4]];
const CELESTA = [[30, 81, .3], [30.5, 86, .34], [61, 86, .4], [63, 81, .3], [64, 84, .34], [70, 74, .42], [70.25, 77, .44], [70.5, 81, .46], [70.75, 82, .48], [71, 86, .5], [89, 89, .4], [89.25, 93, .32]];

// --notes: the whole score as a list, to check the harmony without playing it
if (argv.includes('--notes')) {
    const V = { cello: CELLO, violin1: VIOLIN1, violin2: VIOLIN2, halo: HALO, viola: VIOLA, celli: CELLI, basses: BASSES, clarinet: CLARINET, harmonium: HARMONIUM };
    console.log(JSON.stringify([...P.map(([b, m, v, u]) => ['piano', b, Math.min(u, b + 3) - b, m, v]), ...Object.entries(V).flatMap(([k, l]) => l.map(([b, n, m, v]) => [k, b, n, m, v])), ...BOX.map(([b, m, v]) => ['box', b, 1.2, m, v]), ...CELESTA.map(([b, m, v]) => ['celesta', b, .8, m, v])]));
    process.exit(0);
}
// ------------------------------------------------------------------ playing it
const hum = rng('hands'), mix = new Bus(LEN), buses = {}, t00 = Date.now();
const put = (name, bus, dry, wet, room, ride) => { if (ride) bus.gain(ride); buses[name] = { bus, dry, wet, room }; };
if (on('piano')) {
    const b = new Bus(LEN); let last = -1, n = 0;
    for (const [at, m, v, u] of [...P].sort((x, y) => x[0] - y[0] || x[1] - y[1])) { const j = (hum() - 0.5) * 0.012 + (m < 60 ? 0.002 : 0); piano(b, Math.max(0.004, T(at) + j), m, v, Math.max(0.15, T(u) - T(at) - 0.02), { seed: n++ }); }
    for (const at of [0, 2, 4, 7, 8, 10, 12, 14, 77, 79]) pedal(b, T(at) + 0.13, .055);
    const wood = body({ seed: 'soundboard', main: [[88, 9, .35], [131, 11, .3], [186, 12, .3]], from: 230, to: 4200, count: 90, q: 17, shape: (f) => 0.3 / (1 + (f / 1800) ** 2), direct: 1, width: 0.7, length: 0.12 });
    const m = new Float32Array(b.n); const w = new Bus(LEN), wl = convolve(b.L, null, wood[0], null)[0], wr = convolve(b.R, null, wood[1], null)[0]; w.L = wl; w.R = wr;
    const os = openStrings(), a = convolve(b.L, null, os[0], null)[0], c = convolve(b.R, null, os[1], null)[0];
    for (let i = 0; i < b.n; i++) { w.L[i] += a[i] * 0.05; w.R[i] += c[i] * 0.05; }
    put('piano', w, 1, 0.2, 'near');
}
if (on('cello')) put('cello', solo(LEN, beats(CELLO), { kind: 'cello', pan: 0.16, seed: 'solo' }), 1, 0.3, 'mid');
if (on('violin1')) put('violin1', section(LEN, beats(VIOLIN1), { kind: 'violin', players: 9, pan: [-0.65, -0.15], seed: '1' }), 1, 0.45, 'far');
if (on('violin2')) put('violin2', section(LEN, beats(VIOLIN2), { kind: 'violin', players: 7, pan: [-0.35, 0.15], seed: '2' }), 1, 0.45, 'far');
if (on('halo')) put('halo', section(LEN, beats(HALO), { kind: 'violin', players: 4, pan: [-0.7, 0.2], seed: '6', depth: 12 }), 1, 0.7, 'far');
if (on('viola')) put('viola', section(LEN, beats(VIOLA), { kind: 'viola', players: 6, pan: [0.05, 0.45], seed: '3' }), 1, 0.4, 'far');
if (on('celli')) put('celli', section(LEN, beats(CELLI), { kind: 'cello', players: 5, pan: [0.25, 0.6], seed: '4' }), 1, 0.36, 'far');
if (on('basses')) put('basses', section(LEN, beats(BASSES), { kind: 'bass', players: 3, pan: [0.2, 0.5], seed: '5' }), 1, 0.3, 'far');
if (on('clarinet')) { const b = new Bus(LEN); clarinet(b, beats(CLARINET), { pan: -0.22 }); put('clarinet', b, 1, 0.4, 'mid'); }
if (on('harmonium')) { const b = new Bus(LEN); harmonium(b, beats(HARMONIUM)); put('harmonium', b, 1, 0.35, 'mid'); }
if (on('box')) { const b = new Bus(LEN); for (const [at, m, v] of BOX) { box(b, T(at), m, v); box(b, T(at) + 0.004, m - 12, v * 0.4); } put('box', b, 1, 0.3, 'mid'); }
if (on('celesta')) { const b = new Bus(LEN); for (const [at, m, v] of CELESTA) celesta(b, T(at), m, v); put('celesta', b, 1, 0.5, 'far'); }
if (on('drum')) {
    const b = new Bus(LEN);
    for (let i = 0; i < 5; i++) { drum(b, T(32 + i), .62 + i * .07, { f: 54 }); drum(b, T(32 + i) + 0.24, .36 + i * .04, { f: 51 }); }
    drum(b, T(37), .5, { f: 54 });
    for (let i = 0; i < 8; i++) drum(b, T(38 + i / 2), (i % 2 ? .52 : .85) + i * .02, { f: 57 });
    for (let i = 0; i < 6; i++) drum(b, T(60 + i / 6), .1 + i * .045, { f: 60 });
    drum(b, T(61), .62, { f: 54 }); drum(b, T(65), .4, { f: 54 }); drum(b, T(69), .4, { f: 54 }); drum(b, T(84), .42, { f: 54 }); drum(b, T(89), .5, { f: 54 });
    put('drum', b, 1, 0.3, 'far');
}
if (on('bells')) {
    const b = new Bus(LEN);
    for (const [at, v] of [[84, .5], [85, .36], [86, .44], [89, .5], [90, .34], [91, .3], [92, .3], [93, .2]]) sleigh(b, T(at), v);
    tubular(b, T(89), 65, .34); tubular(b, T(94), 65, .36, { far: 1.4 }); tubular(b, T(96), 60, .3, { far: 1.6 });
    put('bells', b, 1, 0.6, 'far');
}
// levels, in dB. GAIN: how loud each player stands; RIDE: the hand on the fader, by film second
const GAIN = { piano: -9, cello: -12.5, violin1: -14.7, violin2: -16.2, halo: -21, viola: -16.5, celli: -15, basses: -11.5, clarinet: -23, harmonium: -23, box: -17.5, celesta: -17, drum: -10, bells: -21 };
const RUN = [[28.3, 0], [28.45, -2.5], [31.6, -2.5], [36, 0]];
const RIDE = { cello: RUN, viola: RUN, celli: RUN, basses: RUN, drum: RUN, piano: [[0, 2.3], [12, 2.3], [18, 0], [41.9, 0], [45.6, -4.5], [54, -3.5], [57.7, 0], [62.9, 0], [63.1, -2.5], [69, -1.5], [71, 0]] };
const ROOMS = { near: { src: [7.6, 11.4, 1.3], early: 0.75, pre: 0.012, seed: 'near' }, mid: { src: [9.4, 9, 1.4], early: 0.7, pre: 0.02, seed: 'mid' }, far: { src: [6.2, 5.6, 1.5], early: 0.6, pre: 0.027, seed: 'far' } };
const send = {};
for (const [name, { bus, dry, wet, room }] of Object.entries(buses)) {
    const g = db(GAIN[name]); if (RIDE[name]) { const c = curve(RIDE[name]); bus.gain((t) => db(c(t))); } mix.add(bus, g * dry); (send[room] ??= new Bus(LEN)).add(bus, g * wet);
    if (stems) { const s = new Bus(LEN).add(bus, g * dry).add(inRoom(new Bus(LEN).add(bus, g * wet), hall(ROOMS[room]))); s.n = DUR * SR; writeWav(path.join(stems, name + '.wav'), s); }
}
for (const [room, bus] of Object.entries(send)) mix.add(inRoom(bus, hall(ROOMS[room])));
// she sits: warm, not the loudest thing in the film; and the last chord ends in silence
const SIT = curve([[66.5, 0], [66.7, -2], [68.5, -1.5], [70, 0]]);
mix.gain((t) => db(SIT(t)) * (1 - smooth(seg(t, 73.2, 74.9))));
const p = mix.peak(); mix.n = DUR * SR; writeWav(out, mix);
console.log(`${out} · ${P.length} piano notes · peak ${(20 * Math.log10(p)).toFixed(1)} dBFS · ${((Date.now() - t00) / 1000).toFixed(0)} s`);
