// Un año más · the score: «Campana sobre campana» (traditional Andalusian carol, public domain),
// arranged and played by code. The tempo and every moment come from film.json, the same file the
// picture is cut on: move a photograph there, run this again, and its wood moves with it.
//
//   node sandbox/2026-12-22-un-ano-mas/music.mjs            → out/music.wav, out/music-hits.json
//   node sandbox/2026-12-22-un-ano-mas/music.mjs --stems    → also out/stems/<instrument>.wav
//
// The instruments are in synth.mjs; the form, beat by beat, is in sound.md; sound.mjs masters it.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as S from './synth.mjs';

const { SR, midi, db, rng } = S;
const HERE = path.dirname(fileURLToPath(import.meta.url)), OUT = path.join(HERE, 'out');
const { max, min, round, sin, cos, PI, abs } = Math;

// ── the film ───────────────────────────────────────────────────────────────────────────────
const FILM = JSON.parse(fs.readFileSync(path.join(HERE, 'film.json'), 'utf8')), { moments: M, photos: P } = FILM;
const B = (b) => (b * 60) / FILM.bpm, N = round(B(FILM.beats) * SR);          // beats → seconds
const num = (k) => P.find((p) => p.n === String(k) && !p.again).b;            // the photograph with this number
const ONE = num(1), AGAIN = P.find((p) => p.again).b;                         // the red 1, twice
const FLICK = P.filter((p) => p.b > 0 && p.b < ONE).map((p) => p.b);          // nine Christmases with nobody
const RUN = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(num);
const [STOP, BACK] = M.back, KNOCKS = [14, 15, 16, 17, 18].map(num);
const YEARS = P.filter((p) => p.b >= M.ticks[0] && p.b < M.ticks[1]), DARK = YEARS.find((p) => p.year === 2020).b;
const [G82, G26] = [M.lights82, M.lights26], HOME = M.pull[0];
// The tune has its own length: it can be moved, not stretched. Say so if the film stops fitting it.
for (const [what, is, must] of [['the first 1 to the 10 (verse, line 1 and the start of line 2)', M.apart - ONE, 12], ['the 10 to the stop', STOP - M.apart, 3],
    ['the second 1 to the pull back (verse, line 1)', HOME - AGAIN, 6], ['the garland, twice the same', G26[1] - G26[0], G82[1] - G82[0]]])
    if (abs(is - must) > 1e-6) console.warn(`film.json: ${what} is ${is} beats, the score needs ${must}`);

// ── the desk: one stereo bus per instrument ────────────────────────────────────────────────
//               gain dB, room send dB
const DESK = {
    box: [0, -13], lead: [0, -13], guitar: [-4, -14], bass: [-3.5, -22], strings: [-16.5, -10], felt: [-5, -8],
    bells: [-2.5, -7], wood: [-3, -15], cuts: [4, -21], shaker: [-9, -16], jingles: [-3, -14], air: [0, -12],
};
const r = rng(1982);
const bus = Object.fromEntries(Object.keys(DESK).map((k) => [k, { L: new Float64Array(N), R: new Float64Array(N) }]));
function put(name, y, sec, gain = 1, pan = 0) {
    const { L, R } = bus[name], s0 = round(sec * SR), gl = gain * cos(((pan + 1) * PI) / 4), gr = gain * sin(((pan + 1) * PI) / 4);
    for (let i = max(0, -s0); i < y.length && s0 + i < N; i++) { L[s0 + i] += y[i] * gl; R[s0 + i] += y[i] * gr; }
}
// The score is written in the order it is heard, so a hand laid on the instruments at `sec` only
// has to clear what is already on the tape from there on.
function hush(sec, ms, names = Object.keys(DESK)) {
    const a = round(sec * SR), m = round((ms / 1000) * SR);
    for (const k of names) for (const x of [bus[k].L, bus[k].R]) for (let i = a; i < N; i++) x[i] *= i - a < m ? 0.5 + 0.5 * cos((PI * (i - a)) / m) : 0;
}
const hum = (ms = 5) => max(-0.008, min(0.008, (r.n() * ms) / 1000 * 1.2));   // a player, not a grid: ±8 ms
const at = (b, ms) => B(b) + hum(ms);
const NAMES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const n = (s) => 12 * (+s.at(-1) + 1) + NAMES[s[0]] + (s[1] === '#' ? 1 : 0);
let seed = 100;
const hits = { cuts: [], notes: {}, bulbs: [] };

// ── the tune: beat:note:length ─────────────────────────────────────────────────────────────
const T = (s) => s.trim().split(/\s+/).map((w) => { const [b, p, l] = w.split(':'); return [+b, n(p), +l]; });
const VERSE = T(`0:G4:1 1:G4:.5 1.5:G4:.5 2:G4:1 3:F#4:.5 3.5:G4:.5 4:A4:1.5 5.5:F#4:.5 6:D4:2
    8:A4:1 9:A4:.5 9.5:B4:.5 10:C5:1 11:B4:.5 11.5:A4:.5 12:B4:1.5 13.5:A4:.5 14:G4:2`);
const REFRAIN = T(`-.5:B4:.5 0:D5:1.5 1.5:D5:.5 2:E5:.5 2.5:D5:.5 3:C5:.5 3.5:E5:.5 4:D5:1.5 5.5:D5:.5 6:E5:.5 6.5:D5:.5 7:E5:.5 7.5:F#5:.5
    8:G5:.5 8.5:D5:.5 9:B4:.5 9.5:E5:.5 10:D5:.5 10.5:C5:.5 11:B4:.5 11.5:A4:.5 12:G4:2`);
// the second voice of the carol, a third or a sixth under the first, as it is sung at home
const REFRAIN2 = T(`-.5:G4:.5 0:B4:1.5 1.5:B4:.5 2:C5:.5 2.5:B4:.5 3:G4:.5 3.5:C5:.5 4:B4:1.5 5.5:B4:.5 6:C5:.5 6.5:B4:.5 7:C5:.5 7.5:A4:.5`);
const part = (tune, a, b) => tune.filter(([k]) => k >= a && k < b);

// ── players ────────────────────────────────────────────────────────────────────────────────
// how a line is leaned on: the first beat of a bar, the top of the phrase, the end let go
const lean = (b, p) => (b % 4 === 0 ? 0.08 : b % 1 === 0 ? 0.02 : -0.06) + (p - 69) * 0.008;
let solo = 1;                                              // alone, the box is closer to us than under a guitar
function boxNote(b, note, vel, { ms = 4, pan = 0.02, sec, sd = seed++, g = 1, dur } = {}) {
    put('box', S.box({ note, vel, seed: sd, dur }), sec ?? at(b, ms), (0.35 + vel) * 1.15 * solo * g, pan + (note - 76) * 0.012);
}
const boxLine = (tune, from, vel, { up = 12, g = 1 } = {}) => tune.forEach(([b, p]) => boxNote(from + b, p + up, vel + lean(b, p) + r.pm(0.03), { g }));
function gtr(b, p, vel, len = 1, { to = 'guitar', pan = -0.22, soft = 0.2, rel = 0.1, ms = 5, sec, ring = 1, g = 1, sd = seed++ } = {}) {
    put(to, S.pluck({ f: midi(p), vel, dur: B(len), soft, rel, ring, seed: sd }), sec ?? at(b, ms), (0.25 + vel) * 1.2 * g, pan);
}
function gtrLine(tune, from, vel, { over = 1.12, pan = -0.08, soft = 0, up = 0, gain = 1 } = {}) {
    for (const [b, p, l] of tune) {
        const v = vel + lean(b, p) + r.pm(0.03);
        put('lead', S.pluck({ f: midi(p + up), vel: v, dur: B(l * over), soft, pos: 0.2, rel: 0.12, ring: 1.4, seed: seed++ }), at(from + b, 4), gain * (0.3 + v) * 1.2, pan);
    }
}
function chord(b, notes, vel, len, { spread = 0.009, up = false, pan = -0.26, g = 1, soft = 0.2, sec, ring = 1, rel = 0.07 } = {}) {
    const t0 = sec ?? at(b, 5), list = up ? [...notes].reverse() : notes;
    list.forEach((p, i) => put('guitar', S.pluck({ f: midi(p), vel: vel * (1 - 0.05 * i) + r.pm(0.03), dur: B(len), soft, rel, ring, pos: 0.15, seed: seed++ }),
        t0 + i * spread * (1 - 0.06 * i), g * (0.25 + vel) * 1.2 * (list.length > 3 ? 0.62 : 0.8), pan + i * 0.03));
}
const pizz = (b, p, vel = 0.6, len = 0.9) => put('bass', S.pluck({ f: midi(p), vel, dur: B(len), rel: 0.08, pos: 0.24, kind: 'bass', seed: seed++ }), at(b, 4), (0.3 + vel) * 1.1, 0.04);
const knock = (b, y, g = 1, pan = 0, ms = 4) => put('wood', y, at(b, ms), g, pan);
const shake = (b, vel, len = 0.075) => put('shaker', S.scratch({ dur: len, vel, seed: seed++, speed: 1.2, env: (u) => (u < 0.7 ? u / 0.7 : (1 - u) / 0.3) ** 1.3 }), at(b, 4) - len * 0.62, vel, -0.42);
// a photograph changes: this one is a grid, not a player; the picture is cut on it
function cut(b, what, y, g, pan = 0) { put('cuts', y, B(b), g, pan); hits.cuts.push([b, +B(b).toFixed(4), what]); }
// a section of the ensemble: starts a little early, because a bow takes time to be heard
const SEAT = { vn: [-0.42, 0.34, 6], vn2: [0.46, 0.3, 5], va: [0.08, 0.26, 4], vc: [0.24, 0.2, 4] };
function bow(who, b, p, len, vel, o = {}) {
    const [pan, width, players] = SEAT[who];
    S.bow(bus.strings, { t: B(b) - (o.early ?? 0.055), dur: B(len), note: p, vel, players, pan, width, ...o, seed: o.seed ?? seed++ });
}
function ring(b, p, vel, { far = 0.5, long = 0.8, pan = 0, sec } = {}) {
    put('bells', S.bell({ f: midi(p), vel, far, long, seed: seed++ }), sec ?? at(b, 5), 0.25 + vel, pan);
}
const CH = { G: ['G3', 'B3', 'D4'], C: ['G3', 'C4', 'E4'], D: ['A3', 'D4', 'F#4'], D7: ['A3', 'C4', 'F#4'], Am: ['A3', 'C4', 'E4'], Em: ['G3', 'B3', 'E4'], G64: ['G3', 'B3', 'D4'] };
for (const k in CH) CH[k] = CH[k].map(n);

// ── three things that come back ────────────────────────────────────────────────────────────
// Up to the first 1, and again up to the second, everything hangs from D: the first G of the film
// is a birth. The note left hanging is F#, one step under it.

// 1 · the lead-in: four open notes on the guitar while something rises (the view; the hope)
const leadIn = (from, g, sd) => ['D3', 'A3', 'D4', 'A4'].forEach((p, i) =>
    gtr(0, n(p), 0.26 + 0.05 * i, 3.2 - 0.5 * i, { sec: B(from + i / 2) + [0, 0.004, -0.003, 0.002][i], sd: sd + i, soft: 0.35, rel: 0.5, ring: 1.2, g, pan: -0.2 + 0.08 * i }));

// 2 · the garland: eight teeth of the box, one per bulb, always the same eight
const BULBS = ['D5', 'E5', 'G5', 'A5', 'B5', 'D6', 'E6', 'F#6'];
function garland([a, z]) {
    solo = 1.3;
    BULBS.forEach((p, i) => {
        const sec = B(a + ((z - a) * i) / 7);
        boxNote(0, n(p), 0.36 + 0.02 * i, { sec, sd: 3000 + i, pan: -0.28 + 0.08 * i, g: 0.52 });
        hits.bulbs.push(+sec.toFixed(4));
    });
    solo = 1;
}

// 3 · «su primera Navidad»: the first line of the verse on the box, with the same guitar under it.
// The same teeth, the same hand, the same instants: thirty-four years apart it must be the same.
function cradle(from) {
    const late = [0, -0.004, 0.005, 0.002, -0.003, 0.004, 0, 0.003, 0];
    solo = 1.32;
    part(VERSE, 0, 7).forEach(([b, p], i) => boxNote(0, p + 12, 0.52 + lean(b, p), { sd: 4000 + i, sec: B(from + b) + late[i] }));
    [[0, 'G4', 0.3], [1, 'D5', 0.18], [2, 'E5', 0.24], [3, 'D5', 0.18], [4, 'F#4', 0.28], [5, 'C5', 0.18]].forEach(([b, p, v], i) => boxNote(0, n(p), v, { sd: 4100 + i, sec: B(from + b) + 0.002 }));
    solo = 1;
    for (const [i, [b, p, v, len]] of [[0, 'G2', 0.46, 2], [0.5, 'D3', 0.3, 1.5], [1, 'G3', 0.32, 1], [1.5, 'B3', 0.27, 0.6], [2, 'C3', 0.44, 1], [2.5, 'G3', 0.3, 0.6], [3, 'B2', 0.42, 1], [3.5, 'G3', 0.28, 0.6],
        [4, 'D3', 0.45, 2], [4.5, 'A3', 0.3, 1.5], [5, 'D4', 0.31, 1], [5.5, 'C4', 0.27, 0.6]].entries())
        gtr(0, n(p), v, len, { sec: B(from + b) + [0, 0.005, -0.004, 0.003, 0.002, -0.003, 0.004][i % 7], sd: 5000 + i, soft: 0.32, rel: 0.2, ring: 1.15 });
}
// what the music does before a door opens: a chord heard backwards, and air
function breath(a, b, g, src) {
    const len = B(b - a), m = round(len * SR), y = new Float64Array(m), w = rng(7 + round(a)), wind = Float64Array.from({ length: m }, () => w.n());
    const bells = src.map(([p, v], i) => [S.bell({ f: midi(n(p)), vel: 0.35, far: 0.9, seed: 60 + i }), v]);
    S.filt(wind, ['bp', 780, 0.6]);
    for (let i = 0; i < m; i++) {
        const u = i / m, back = m - 1 - i + round(0.05 * SR);
        let s = 0; for (const [c, v] of bells) s += (c[back] ?? 0) * v;
        y[i] = (s * 0.32 * u ** 1.4 + wind[i] * 0.022 * u ** 2.6) * min(1, (1 - u) / 0.035);
    }
    put('air', y, B(a), g, 0);
}

// ── the page, the drawer, the shelf ────────────────────────────────────────────────────────
ring(M.light, n('D5'), 0.24, { far: 0.7, long: 0.95, pan: 0.05, sec: B(M.light) });
hits.notes.bell = B(M.light);
breath(M.rise[0], G82[0], 0.5, [['D4', 0.6], ['A4', 0.5], ['D5', 0.4], ['A5', 0.25]]);
leadIn(G82[0] - 2, 0.95, 2900);
for (const [w, p, v] of [['vc', 'D3', 0.24], ['va', 'A3', 0.2]]) bow(w, M.rise[0], n(p), G82[0] - M.rise[0] + 0.7, v, { attack: 1.3, release: 0.9, swell: 0.7, vib: 0.7 });
garland(G82);

// ── nine Christmases with nobody: nine small woods, and a guitar finding its place ─────────
{
    const kit = [(s) => S.press(587, 0.4, s), (s) => S.castanets(0.4, s), (s) => S.block(740, 0.35, s, 0.7), (s) => S.press(880, 0.45, s), (s) => S.claves(0.35, s), (s) => S.press(659, 0.4, s),
        (s) => S.tock(0.4, s), (s) => S.block(1047, 0.35, s, 0.6), (s) => S.press(740, 0.5, s)];
    const g = [0.34, 0.3, 0.36, 0.33, 0.24, 0.37, 0.36, 0.32, 0.42];
    FLICK.forEach((b, i) => cut(b, `flick ${i + 1}`, kit[i % 9](seed++), g[i % 9] * 0.78, [-0.3, 0.25, -0.1, 0.35, -0.38, 0.12, -0.22, 0.3, 0][i % 9]));
    [['D3', 2, 0.27], ['A3', 1.5, 0.25], ['C4', 1, 0.28], ['F#3', 0.5, 0.29]].forEach(([p, back, v]) => gtr(ONE - back, n(p), v, back === 0.5 ? 0.5 : back, { soft: 0.4, rel: 0.12, ms: 3 }));
}

// ── 1992 · the red 1 ───────────────────────────────────────────────────────────────────────
cradle(ONE);
hits.notes['the 1'] = B(ONE);
// the candle catches: warmth and no more, two low voices that come and go
// under the tune's G G: the G stays, the B leans up to C with the harmony and comes back (18 does it again).
// A note added to a finished score brings its own seed, so that nobody who plays after it changes.
bow('va', M.flame92, n('B3'), ONE + 2 - M.flame92, 0.56, { attack: 1.1, release: 0.3, players: 3, vib: 0.8 });
bow('va', ONE + 2, n('C4'), 1, 0.5, { attack: 0.22, release: 0.3, swell: -0.2, players: 3, vib: 0.8, seed: 4200 });
bow('va', ONE + 3, n('B3'), 0.3, 0.38, { attack: 0.22, release: 0.5, players: 3, vib: 0.8, seed: 4201 });
bow('vc', M.flame92, n('G3'), 2.7, 0.56, { attack: 1.1, release: 0.6, swell: -0.45, players: 3, vib: 0.8 });

// ── 2 … 12 · a childhood ───────────────────────────────────────────────────────────────────
{
    const F = num(2), V2 = ONE + 8;                       // the band comes in under the last note of line 1; line 2 starts at V2
    gtrLine(T('1:D4:.25 1.25:E4:.25 1.5:F#4:.25 1.75:G4:.25'), F, 0.42, { gain: 0.95 });       // a run up to it, on small legs
    // line 2 never gets to its last note: «B A», again «B A», and the G is not there
    const line = [...part(VERSE, 8, 14).map(([b, p, l]) => [b - 8, p, l]), [6, n('B4'), 0.5]];
    gtrLine(line, V2, 0.62, { gain: 1 });
    boxLine([...line, [6.5, n('A4'), 0.5]], V2, 0.34);
    const plan = [[F, 'D', 'D3'], [F + 1, 'D', 'A2'], [V2, 'D', 'D3'], [V2 + 1, 'D7', 'F#2'], [V2 + 2, 'Am', 'A2'], [V2 + 3, 'D7', 'D3'], [V2 + 4, 'G', 'G2'], [V2 + 5, 'Em', 'E2'], [V2 + 6, 'G64', 'D3']];
    plan.forEach(([b, c, low], i) => {
        const grip = b === V2 + 5 ? CH.Am : CH[c], up = 0.02 * i;   // it grows a little every year
        pizz(b, n(low), 0.56 + up, 0.85);
        if (b === V2 + 5) pizz(b + 0.5, n('C3'), 0.62, 0.42);
        if (b === V2 + 6) { pizz(b + 0.5, n('D2'), 0.7, 0.4); chord(b + 0.5, CH.D7, 0.52, 0.42, { ring: 0.7 }); return; }
        chord(b + 0.5, grip, 0.4 + up, 0.36, { ring: 0.7 });
        if (i > 1) chord(b + 0.75, grip.slice(1), 0.24 + up, 0.2, { up: true, ring: 0.6 });
        if (i > 1 && b !== M.apart) knock(b, i % 2 ? S.cajonSlap(0.4, seed++) : S.cajon(0.6, seed++), i % 2 ? 0.26 : 0.38 + up, -0.1);
        for (const [q, v] of i < 2 ? [[0.5, 0.5]] : [[0.25, 0.3], [0.5, 0.66], [0.75, 0.38]]) shake(b + q, v * (0.8 + 0.05 * i));
        if (i === 5 || i === 7) for (const [q, v] of [[0.25, 0.3], [0.5, 0.42], [0.75, 0.34]]) knock(b + q, S.castanets(v, seed++), 0.14 + v * 0.5, 0.45);
    });
    for (const [b, p, len, v] of [[V2, 'F#4', 2, 0.2], [V2 + 2, 'E4', 1, 0.24], [V2 + 3, 'F#4', 1, 0.26], [V2 + 4, 'D4', 1, 0.3], [V2 + 5, 'E4', 1, 0.3], [V2 + 6, 'D4', 1, 0.34]]) bow('vn2', b, n(p), len, v, { attack: 0.2, release: 0.2 });
    for (const [b, p, len, v, sd] of [[V2, 'A3', 1, 0.2], [V2 + 1, 'C4', 1, 0.22], [V2 + 2, 'A3', 2, 0.24], [V2 + 4, 'B3', 1.5, 0.3], [V2 + 5.5, 'C4', 0.5, 0.3, 4202], [V2 + 6, 'B3', 0.5, 0.34], [V2 + 6.5, 'C4', 0.5, 0.34]]) bow('va', b, n(p), len, v, { attack: 0.2, release: 0.2, seed: sd });
    // the wood of each photograph climbs with the number, like pencil marks on a door frame
    const rungs = ['A4', 'D5', 'F#5', 'A5', 'C6', 'E6', 'F#6', 'A6'];
    RUN.slice(0, 8).forEach((b, i) => cut(b, `${i + 2}`, S.block(midi(n(rungs[i])), 0.6, seed++, 1.05), [0.8, 0.76, 0.7, 0.72, 0.68, 0.62, 0.6, 0.6][i], -0.28 + 0.08 * i));
    ring(M.star, n('A5'), 0.3, { far: 0.35, long: 0.6, pan: 0.35, sec: B(M.star) });
    // ten: two figures now; the arches need more room, and slide on the wood, one to each side
    cut(M.apart, '10', S.press(196, 0.9, seed++), 0.92);
    put('cuts', S.block(392, 0.7, seed++, 1.3), B(M.apart), 0.5, 0);
    for (const side of [-1, 1]) put('cuts', S.filt(S.scratch({ dur: 0.34, vel: 0.5, seed: seed++, speed: 0.6, env: (u) => (u < 0.12 ? u / 0.12 : (1 - u) / 0.88) ** 0.8 }), ['lp', 1900, 0.6], ['pk', 420, 0.8, 4]), B(M.apart) + 0.012, 0.3, 0.75 * side);
    ['D6', 'F#6'].forEach((p, i) => cut(RUN[9 + i], `${11 + i}`, S.block(midi(n(p)), 0.65, seed++, 1.05), 0.74, 0.3));
    // twelve: the last A of the tune is a finger that loses its fret, all the way down to…
    put('lead', S.slide({ from: midi(n('A5')), to: midi(n('D4')), dur: B(STOP - num(12)), hold: 0.2, vel: 0.68, seed: 28 }), B(num(12)), 1.5, -0.05);
}
// …thirteen, with its back turned. A hand on the strings.
hush(B(STOP), 14);
cut(STOP, '13, the stop', S.thunk(0.6, seed++), 0.62, -0.05);
// (is it over?)
put('cuts', S.pluck({ f: midi(n('D4')), vel: 0.4, dur: 0.035, rel: 0.02, ring: 0.18, soft: 0.5, pos: 0.12, seed: 77 }), B((STOP + BACK) / 2), 0.17, -0.2);
hits.notes['the lone pluck'] = B((STOP + BACK) / 2);

// ── 14 … 18 · five knocks down the stairs, and the note that was missing ───────────────────
{
    const steps = ['D6', 'C6', 'B5', 'A5', 'G5'], END = KNOCKS[4], hold = M.out - END;
    KNOCKS.forEach((b, i) => {
        cut(b, `${14 + i}`, S.block(midi(n(steps[i])), 0.75, seed++, 1.25), [0.98, 0.98, 1, 1.02, 1.1][i], 0.3 - 0.15 * i);
        boxNote(0, n(steps[i]), 0.3 + 0.03 * i, { sec: B(b) + 0.002, g: 0.8 });
        if (i > 1) gtrLine([[0, n(steps[i]) - 12, i === 4 ? hold * 0.95 : 0.42]], b, 0.5 + 0.05 * (i - 2), { gain: 0.92 });
    });
    pizz(KNOCKS[0], n('D3'), 0.58, 0.8); pizz(KNOCKS[2], n('F#2'), 0.52, 0.8);
    chord(KNOCKS[0], [50, 57, 60, 66], 0.34, 0.85, { spread: 0.014 }); chord(KNOCKS[2], [57, 60, 66], 0.4, 0.4, { spread: 0.012 }); chord(KNOCKS[3], [57, 60, 66], 0.44, 0.4, { spread: 0.012 });
    for (const [w, p] of [['vc', 'D3'], ['va', 'A3'], ['vn2', 'F#4']]) bow(w, BACK, n(p), END - BACK, 0.26, { attack: 0.35, release: 0.14, swell: 0.7 });
    // home. An inner voice leans on its neighbour and comes back (a C over the G, as at the end of a hymn)
    const L = { attack: 0.14, release: 0.42 }, m2 = M.out - 1, m1 = m2 - 0.6;
    pizz(END, n('G2'), 0.7, 1.9);
    chord(END, [43, 50, 55, 59, 62, 67], 0.52, hold, { spread: 0.024, rel: 0.35, soft: 0.15 });
    knock(END, S.cajon(0.6, seed++), 0.42, -0.1, 0);
    ring(END, n('G4'), 0.4, { far: 0.6, long: 0.45, sec: B(END) + 0.003 });
    bow('vc', END, n('G2'), hold, 0.44, L);
    bow('vn', END, n('G4'), hold, 0.38, L);
    for (const [w, a, b] of [['va', 'D4', 'E4'], ['vn2', 'B3', 'C4']]) { bow(w, END, n(a), m1 - END, 0.42, L); bow(w, m1, n(b), m2 - m1, 0.4, L); bow(w, m2, n(a), M.out - m2, 0.36, L); }
    // the box, high up, starts to ask for the refrain (B, D) and is not answered: that is for the end.
    // It waits for the inner voice to be back on B, and is done half a beat before the flames are
    boxNote(m2, n('B5'), 0.36); boxNote(m2 + 0.5, n('D6'), 0.38);
}
{   // the two flames go out: the players let go, and somebody has breathed
    const m = round(0.42 * SR), w = rng(31), y = Float64Array.from({ length: m }, (_, i) => w.n() * (i / m < 0.12 ? i / m / 0.12 : (1 - i / m) / 0.88) ** 1.6);
    S.filt(y, ['bp', 620, 0.7], ['lp', 2600, 0.7]);
    put('air', y, B(M.out) + 0.02, 0.05, 0.05);
    hush(B(M.out) + 0.1, 900, ['box', 'guitar', 'lead', 'bells', 'bass']);
}

// ── 2010 … 2025 · nobody: a clock, and a piano that remembers the tune and loses it ────────
{
    const a = M.ticks[0];
    bow('vc', a - 1.1, n('E3'), 2.5, 0.27, { players: 2, pan: 0.1, width: 0.15, attack: 0.9, release: 0.7, vib: 0.7 });
    bow('vc', a + 1.5, n('C3'), 0.95, 0.2, { players: 2, pan: 0.1, width: 0.15, attack: 0.4, release: 0.5, vib: 0.7 });
    bow('vc', a + 2.5, n('A2'), 0.95, 0.14, { players: 2, pan: 0.1, width: 0.15, attack: 0.4, release: 0.5, vib: 0.7 });
    bow('vc', a + 3.5, n('D3'), 0.9, 0.11, { players: 1, pan: 0.1, attack: 0.4, release: 0.6, swell: -0.6, vib: 0.7 });
    // G · G G · G · F#… the first line of the verse, slower and slower, over a bass that keeps
    // changing what the same note means. It stops one step under home.
    for (const [b, p, v, len] of [[0, 'G4', 0.42, 0.95], [0, 'B3', 0.16, 0.9], [1, 'G4', 0.34, 0.48], [1.5, 'G4', 0.33, 0.95], [1.5, 'E4', 0.13, 0.9], [2.5, 'G4', 0.28, 0.95], [2.5, 'C4', 0.13, 0.9], [3.5, 'F#4', 0.25, 1.05]])
        put('felt', S.felt({ note: n(p), vel: v, dur: B(len), seed: seed++ }), at(a + b, 3), 0.2 + v * 1.3, -0.1 + (n(p) - 69) * 0.02);
    hush(B(DARK) - 0.2, 170);                             // 2020: not a light on. Only the clock
    for (const b of [1, 2, 3]) if (a + b < YEARS[1].b - 0.5) put('cuts', S.tock(0.45, 520 + b, b % 2 === 1), B(a + b), 0.13, 0.04);      // the first of them lasts: the clock goes on without a photograph
    YEARS.forEach(({ b, year }, i) => cut(b, `${year}`, S.tock(0.45, 500 + i, i % 2 === 1), 0.3, i % 2 ? 0.1 : -0.02));
}
{   // and then the four notes of the beginning, from far away
    const a = G26[0] - 2;
    leadIn(a, 0.72, 2900);
    for (const [w, p, v] of [['vc', 'D3', 0.27], ['va', 'A3', 0.24]]) bow(w, a - 0.2, n(p), AGAIN - a + 0.1, v, { attack: 1.3, release: 0.25, swell: 0.75, vib: 0.7 });
    bow('vn2', G26[0], n('F#4'), AGAIN - G26[0], 0.2, { attack: 0.9, release: 0.25, swell: 0.6, vib: 0.8 });
}

// ── 2026 · the old bulbs, and the same red 1 ───────────────────────────────────────────────
garland(G26);
cradle(AGAIN);
hits.notes['the 1, again'] = B(AGAIN);
{
    const L = { attack: 0.34, release: 0.4 }, F = AGAIN;
    for (const [w, b, p, len, v] of [['vc', 0, 'G2', 2, 0.4], ['vc', 2, 'C3', 1, 0.38], ['vc', 3, 'B2', 1, 0.38], ['vc', 4, 'D3', 1, 0.36],
        ['va', 0, 'D3', 2, 0.36], ['va', 2, 'G3', 2, 0.36], ['va', 4, 'A3', 1, 0.33],
        ['vn2', 0, 'B3', 2, 0.36], ['vn2', 2, 'C4', 1, 0.36], ['vn2', 3, 'D4', 1, 0.36], ['vn2', 4, 'C4', 1, 0.32],
        ['vn', 0, 'D4', 2, 0.32], ['vn', 2, 'E4', 1, 0.34], ['vn', 3, 'D4', 1, 0.34], ['vn', 4, 'F#4', 1, 0.3]]) bow(w, F + b, n(p), len * 1.02, v, L);
    pizz(F, n('G2'), 0.36, 1.8); pizz(F + 2, n('C3'), 0.36, 0.9); pizz(F + 3, n('B2'), 0.34, 0.9); pizz(F + 4, n('D3'), 0.4, 0.95);
    // the lift: one beat, everybody breathes in
    const U = HOME - 1, G = { attack: 0.12, release: 0.12, swell: 0.6 };
    for (const [w, p] of [['vc', 'D3'], ['va', 'A3'], ['vn2', 'C4']]) bow(w, U, n(p), 0.96, 0.22, G);
    for (const [b, p, l] of [[0, 'A4', 0.5], [0.5, 'B4', 0.25], [0.75, 'C5', 0.25]]) bow('vn', U + b, n(p), l, 0.24 + 0.16 * b, { attack: 0.08, release: 0.1, early: 0.04 });
    gtrLine([[0.5, n('B4'), 0.5]], U, 0.5, { gain: 0.72 });
    pizz(U, n('D3'), 0.36, 0.45); pizz(U + 0.5, n('F#2'), 0.44, 0.45);
    [[0, 0.26], [0.5, 0.34], [0.75, 0.42]].forEach(([q, v]) => chord(U + q, [50, 57, 60, 66].slice(q ? 1 : 0), v, 0.24, { ring: 0.8, up: q === 0.75, g: 0.6 }));
    for (let q = 0; q < 1; q += 0.125) put('jingles', S.pandereta(0.3, seed++, true), at(U + q, 3), 0.08 + 0.24 * q, 0.36);
    breath(U - 0.1, HOME, 0.42, [['G4', 0.5], ['D5', 0.5], ['B5', 0.3]]);
}

// ── the refrain: everyone in the house ─────────────────────────────────────────────────────
{
    const F = HOME, line = part(REFRAIN, 0, 8), two = part(REFRAIN2, 0, 8);
    const grow = (b) => (b < 4 ? 0.12 : b < 6 ? -0.04 : -0.15), full = (b) => b < 4;
    for (const [b, p, l] of line) {
        gtrLine([[b, p, l]], F, 0.58 + grow(b), { over: 1.15, gain: full(b) ? (b < 2 ? 1 : 0.88) : b < 6 ? 0.9 : 0.6 });
        boxLine([[b, p, l]], F, 0.42 + 0.6 * grow(b), { g: full(b) ? 1 : b < 6 ? 0.95 : 0.8 });
        bow('vn', F + b, p, l * 0.98, full(b) ? 0.56 : 0.4 + grow(b), { attack: l < 1 ? 0.075 : 0.12, release: b === 7.5 ? 0.5 : 0.16, from: -0.25, early: 0.045 });
    }
    for (const [b, p, l] of two) {
        gtrLine([[b, p, l]], F, 0.46 + grow(b), { gain: full(b) ? 0.62 : 0.45, pan: -0.4 });
        bow('vn2', F + b, p, l * 0.98, full(b) ? 0.42 : 0.3 + grow(b), { attack: l < 1 ? 0.085 : 0.13, release: b === 7.5 ? 0.5 : 0.16, early: 0.045 });
    }
    const harmony = [[0, 2, 'G2', 'D4', [43, 50, 55, 59, 62, 67]], [2, 2, 'C3', 'E4', [48, 52, 55, 60, 64]], [4, 2, 'B2', 'D4', [47, 50, 55, 59, 62]], [6, 1, 'C3', 'E4', [48, 55, 60, 64]], [7, 1, 'D3', 'F#4', [50, 57, 60, 66]]];
    for (const [b, len, low, mid, grip] of harmony) {
        const k = F + b, big = full(b);
        bow('vc', k, n(low), len * 0.98, big ? 0.54 : 0.36 + grow(b), { attack: 0.12, release: b === 7 ? 0.5 : 0.2 });
        bow('va', k, n(mid), len * 0.98, big ? 0.46 : 0.3 + grow(b), { attack: 0.14, release: b === 7 ? 0.5 : 0.2 });
        for (let q = 0; q < len; q++) {
            pizz(k + q, q % 2 ? (low === 'C3' ? n('G2') : n('D3')) : n(low), (big ? 0.72 : 0.52 + grow(b)) - (q % 2 ? 0.08 : 0), 0.85);
            if (big) for (const [pan, d, g] of [[-0.62, 0, 0.8], [0.6, 0.05, 0.72]]) {   // two guitars, one at each side of the table
                const v = 0.56 + ((b + q) % 2 ? 0.05 : 0);
                chord(k + q, grip, v - d, 0.46, { spread: 0.007, soft: 0.1, pan, g });
                chord(k + q + 0.5, grip.slice(-4), v - 0.12 - d, 0.24, { spread: 0.006, up: true, soft: 0.1, pan, g });
                if (d === 0 || (b + q) % 2) chord(k + q + 0.75, grip.slice(-3), v - 0.2, 0.22, { spread: 0.006, soft: 0.1, pan, g });
            } else for (const [i, e] of [0, 1, 2, 3].entries()) gtr(k + q + i / 4, grip[(e === 3 ? 2 : e + 1) % grip.length], 0.34 + grow(b) * 0.6 - (i % 2 ? 0.05 : 0), 0.8, { soft: 0.25, pan: -0.3 });
        }
    }
    for (let b = 0; b < 4; b++) {
        knock(F + b, b % 2 ? S.cajonSlap(0.55, seed++) : S.cajon(0.75, seed++), b % 2 ? 0.52 : 0.84, -0.1);
        if (b === 3) knock(F + b + 0.5, S.cajon(0.5, seed++), 0.6, -0.1);
        for (const [q, v] of [[0, 0.5], [0.5, 0.42], [0.75, 0.36]]) knock(F + b + q, S.castanets(v, seed++), 0.2 + v * 0.7, 0.45, 3);
        for (let q = 0; q < 1; q += 0.25) { shake(F + b + q, q === 0.5 ? 0.7 : 0.42); put('jingles', S.pandereta(0.3, seed++, true), at(F + b + q, 4), q === 0.5 ? 0.46 : 0.26, 0.36); }
        put('jingles', S.pandereta(0.55, seed++), at(F + b), b % 2 ? 0.9 : 0.42, 0.36);
        // the bottle of anís, scraped with a spoon: long on the beat, two short after it
        put('jingles', S.bottle(0.5, seed++, 0.15), at(F + b, 3), 0.3, -0.55);
        for (const q of [0.5, 0.75]) put('jingles', S.bottle(0.4, seed++, 0.075), at(F + b + q, 3), 0.2, -0.55);
    }
    for (let b = 4; b < 6; b++) for (const [q, v] of [[0, 0.32], [0.5, 0.42]]) shake(F + b + q, v * (b < 5 ? 1 : 0.7));
    put('jingles', S.pandereta(0.45, seed++), at(F + 4), 0.6, 0.36); knock(F + 4, S.cajon(0.6, seed++), 0.7, -0.1);
    // «campana sobre campana»: a small peal, the biggest first, each ringer a little late in their own way
    for (const [b, p, v, pan] of [[0, 'G4', 0.84, 0], [0.5, 'D5', 0.5, -0.6], [1, 'B4', 0.54, 0.6], [2, 'C5', 0.62, -0.3], [2.5, 'E5', 0.48, 0.5], [3, 'G4', 0.55, 0], [4, 'G4', 0.52, 0], [5, 'D5', 0.28, -0.5]]) ring(F + b, n(p), v, { pan, far: 0.5, long: 0.6 });
}

// ── the box finishes alone, and runs down ──────────────────────────────────────────────────
const LAST = HOME + 8, slow = (l) => LAST + l + 0.6 * (l / 4) ** 2;           // 4 beats of tune in 4.6 of film
{
    // the band sets the chord down and leaves
    gtr(LAST, n('G2'), 0.36, 2.6, { soft: 0.45, rel: 0.6 }); gtr(LAST + 0.03, n('D3'), 0.28, 2.4, { soft: 0.45, rel: 0.6 }); gtr(LAST + 0.06, n('B3'), 0.27, 2.2, { soft: 0.45, rel: 0.6 });
    bow('vc', LAST, n('G2'), 0.9, 0.26, { attack: 0.2, release: 1.2, swell: -0.5 }); bow('va', LAST, n('D4'), 0.9, 0.22, { attack: 0.2, release: 1.2, swell: -0.5 });
    solo = 0.92;
    for (const [b, p] of part(REFRAIN, 8, 13)) {
        const l = b - 8;
        boxNote(0, p + 12, 0.5 - 0.03 * l + lean(b, p) * 0.4, { sec: B(slow(l)) + (l === 4 ? 0 : hum(3)) });
    }
    // under D C B A, tenths: B A G F#. The F# is stopped as the G lands: nothing rubs against home
    for (const [l, p, v, to] of [[0, 'B4', 0.26], [1, 'G4', 0.24], [2, 'B4', 0.2], [2.5, 'A4', 0.18], [3, 'G4', 0.24], [3.5, 'F#4', 0.18, 4], [4, 'D5', 0.22], [4, 'B4', 0.2]])
        boxNote(slow(l), n(p), v, { dur: to && B(slow(to) - slow(l)) + 0.01 });
    solo = 1;
    const end = B(slow(4));
    [['G2', 0.27], ['D3', 0.2], ['G3', 0.18], ['B3', 0.18]].forEach(([p, v], i) => gtr(0, n(p), v, 3, { sec: end + 0.012 + i * 0.045, soft: 0.45, pan: -0.25 + 0.1 * i, ring: 1.1 }));
    ring(0, n('G4'), 0.3, { far: 0.55, long: 0.85, sec: end + 0.004 });
    hits.notes['last note'] = +end.toFixed(4);
}

// ── what a real room and a real mechanism add ──────────────────────────────────────────────
S.stringsBody(bus.strings, 0, N / SR);
{
    const { L, R } = bus.air, a = rng(9), box = [[B(G82[0] - 0.3), B(num(2))], [B(G26[0] - 0.3), B(HOME)], [B(LAST - 0.4), B(slow(4) + 0.05)]];
    const tone = [[B(STOP), B(BACK)], [B(M.out) + 0.2, B(G26[0])]];   // an empty room has a sound of its own, barely: a silence, not a fault
    const near = (t, list, i, o) => max(...list.map(([p, q]) => min(1, max(0, (t - p) / i + 0.0001), max(0, (q - t) / o + 1))));
    let l1 = 0, l2 = 0, rr = 0, wob = 0;
    const governor = new Float64Array(N);
    for (let i = 0; i < N; i++) {
        const t = i / SR, u = t > B(LAST) ? max(0.5, 1 - ((t - B(LAST)) / B(4.6)) * 0.5) : 1, g = near(t, tone, 0.6, 0.6);
        l1 += 0.041 * (a.n() - l1); l2 += 0.041 * (a.n() - l2); rr += 0.018 * (a.n() - rr);
        if (g > 0) { const k = 0.0055 * g; L[i] += (l1 + rr) * k; R[i] += (l2 + rr) * k; }
        wob += (13.6 * u) / SR;                            // the air brake of the box, turning
        const m = near(t, box, 0.25, 0.08);
        if (m > 0) governor[i] = a.n() * m * (0.55 + 0.45 * sin(2 * PI * wob) ** 3) * (0.6 + 0.4 * u);
    }
    S.filt(governor, ['bp', 1350, 0.9]);
    put('air', governor, 0, 0.0042, 0.12);
}

// ── mix down ───────────────────────────────────────────────────────────────────────────────
const wet = [new Float64Array(N), new Float64Array(N)], mix = [new Float64Array(N), new Float64Array(N)];
const EQ = { guitar: [['hp', 95, 0.7], ['pk', 260, 0.9, -2], ['pk', 3000, 0.7, 3]], lead: [['hp', 130, 0.7], ['pk', 2700, 0.7, 3]], strings: [['pk', 320, 0.8, -2], ['pk', 2600, 0.7, 2.5], ['hs', 6500, 0.7, -2]], bells: [['hp', 130, 0.7]], jingles: [['hp', 900, 0.7], ['hs', 7000, 0.7, -4]], wood: [['pk', 82, 1, 1]] };
const stems = process.argv.includes('--stems');
if (stems) fs.mkdirSync(path.join(OUT, 'stems'), { recursive: true });
fs.mkdirSync(OUT, { recursive: true });
for (const [name, [g, send]] of Object.entries(DESK)) {
    const { L, R } = bus[name], a = db(g), q = db(send);
    if (EQ[name]) { S.filt(L, ...EQ[name]); S.filt(R, ...EQ[name]); }
    for (let i = 0; i < N; i++) {
        L[i] *= a; R[i] *= a; mix[0][i] += L[i]; mix[1][i] += R[i];
        wet[0][i] += (0.9 * L[i] + 0.1 * R[i]) * q; wet[1][i] += (0.1 * L[i] + 0.9 * R[i]) * q;
    }
    if (stems) S.writeWav(path.join(OUT, 'stems', `${name}.wav`), [L, R]);
}
const ir = S.room({ t60: 1.65 }), dark = B(DARK);
const f0 = B(slow(4) + 0.5) * SR, f1 = N;                   // the last of the ring goes out by itself, helped; it ends with the film
let peak = 0;
[0, 1].forEach((c) => {
    const w = S.convolve(wet[c], ir[c]), y = mix[c];
    // the room forgets the piano before 2020 comes: that tick is alone, with its own echo only
    for (let i = round((dark - 0.31) * SR), z = round((dark - 0.012) * SR); i < z; i++) w[i] *= 0.5 + 0.5 * cos((PI * (i - (dark - 0.31) * SR)) / (0.298 * SR));
    for (let i = round((dark - 0.012) * SR); i < round(dark * SR); i++) w[i] = 0;
    for (let i = 0; i < N; i++) y[i] += w[i];
    S.filt(y, ['hp', 28, 0.7], ['hs', 3000, 0.6, 4]);
    for (let i = round(f0); i < N; i++) y[i] *= cos(((i - f0) / (f1 - 1 - f0)) * (PI / 2)) ** 2;
    for (const v of y) peak = max(peak, abs(v));
});
const g = db(-2) / peak;                                    // one static gain: the peak at -2 dBFS
for (const y of mix) for (let i = 0; i < N; i++) y[i] *= g;
hits.gain = +(20 * Math.log10(g)).toFixed(3);                // what turns a stem into its share of music.wav
S.writeWav(path.join(OUT, 'music.wav'), mix);
fs.writeFileSync(path.join(OUT, 'music-hits.json'), JSON.stringify(hits, null, 1));
console.log(`out/music.wav · ${(N / SR).toFixed(3)} s · peak was ${(20 * Math.log10(peak)).toFixed(1)} dBFS`);
