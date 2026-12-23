// Un año más · the master: out/music.wav → out/mix.wav (48 kHz stereo, -15 LUFS integrated, true
// peak under -1 dBTP), and everything there is to read about it, since nobody here can listen.
//
//   node sandbox/2026-12-22-un-ano-mas/music.mjs [--stems]
//   node sandbox/2026-12-22-un-ano-mas/sound.mjs [mix.wav]   (with --stems before: wood against music too)
//
// The film is led by its music and has no effects outside the score. The balance is static: one
// gain for everything and a limiter at 4× only for the tips. Nothing rides the volume.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as S from './synth.mjs';

const { SR, db } = S, HERE = path.dirname(fileURLToPath(import.meta.url)), OUT = path.join(HERE, 'out');
const LUFS = -15, TP = -1, BIG = { maxBuffer: 1 << 28 }, { max, min, abs, round, log10 } = Math;
const FILM = JSON.parse(fs.readFileSync(path.join(HERE, 'film.json'), 'utf8')), B = (b) => (b * 60) / FILM.bpm;
const N = round(B(FILM.beats) * SR), mixFile = process.argv[2] ?? path.join(OUT, 'mix.wav');

function ff(args, input) {
    const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-threads', '1', ...args], { ...BIG, input });
    if (r.status !== 0) throw new Error(String(r.stderr).slice(-800));
    return r;
}
function floats(b, n) { const f = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + n * 8)); return [0, 1].map((c) => Float64Array.from({ length: n }, (_, i) => f[2 * i + c])); }
const decode = (file) => floats(ff(['-v', 'error', '-i', file, '-ac', '2', '-ar', String(SR), '-f', 'f32le', '-']).stdout, N);
const raw = ([L, R]) => { const f = new Float32Array(L.length * 2); for (let i = 0; i < L.length; i++) { f[2 * i] = L[i]; f[2 * i + 1] = R[i]; } return Buffer.from(f.buffer); };
const RAW = ['-f', 'f32le', '-ar', String(SR), '-ac', '2', '-i', '-'];
function measure(x) {
    const t = String(ff([...RAW, '-af', 'ebur128=peak=true:framelog=quiet', '-f', 'null', '-'], raw(x)).stderr);
    return { I: +t.match(/I:\s+(-?[\d.]+) LUFS/)[1], peak: +t.match(/Peak:\s+(-?[\d.]+) dBFS/)[1], LRA: +t.match(/LRA:\s+(-?[\d.]+)/)[1] };
}
function limit(x, gain, ceiling) {
    const y = x.map((c) => c.map((v) => v * db(gain)));
    const af = `apad=pad_dur=0.2,aresample=${4 * SR},alimiter=level=false:limit=${db(ceiling).toFixed(5)}:attack=5:release=80:latency=1,aresample=${SR}`;
    return floats(ff(['-v', 'error', ...RAW, '-af', af, '-f', 'f32le', '-'], raw(y)).stdout, N);
}

const music = decode(path.join(OUT, 'music.wav'));
let gain = LUFS - measure(music).I, ceiling = TP - 0.3, mix, m;
for (let k = 0; k < 6; k++) {
    mix = limit(music, gain, ceiling); m = measure(mix);
    if (abs(m.I - LUFS) <= 0.1 && m.peak <= TP) break;
    if (m.peak > TP) ceiling -= m.peak - TP + 0.05;
    gain += LUFS - m.I;
}
for (const c of mix) for (let i = 0; i < 64; i++) c[N - 1 - i] *= i / 64;   // whatever the resampler left on the last sample
S.writeWav(mixFile, mix);

// ── what there is to read ──────────────────────────────────────────────────────────────────
const L10 = (e) => 10 * log10(e + 1e-12), kX = mix.map(S.kweight);
const lufs = (x, a, b) => { a = max(0, round(a * SR)); b = min(N, round(b * SR)); let s = 0; for (const c of x) for (let i = a; i < b; i++) s += c[i] * c[i]; return -0.691 + L10(s / (b - a)); };
const top = (x, a, b) => { let p = 0; for (const c of x) for (let i = round(a * SR); i < min(N, round(b * SR)); i++) p = max(p, abs(c[i])); return 20 * log10(p + 1e-9); };
console.log(`${path.relative(process.cwd(), mixFile)} · ${(N / SR).toFixed(3)} s · ${m.I.toFixed(1)} LUFS · ${m.peak.toFixed(1)} dBTP · LRA ${m.LRA.toFixed(1)} · gain ${gain.toFixed(1)} dB, ceiling ${ceiling.toFixed(1)} dB`);
let worst = 0, over = 0;
for (let t = 0; t < N / SR; t += 0.01) { const a = top(music, t, t + 0.01) + gain, b = top(mix, t, t + 0.01); if (a > -26) { worst = max(worst, a - b); if (a - b > 1) over++; } }
console.log(`limiter: at most ${worst.toFixed(1)} dB, over 1 dB during ${(over * 0.01).toFixed(2)} s · last half second peaks at ${top(mix, B(FILM.beats) - 0.5, B(FILM.beats)).toFixed(1)} dBFS, last sample ${mix[0][N - 1]}`);
console.log('LUFS per second: ' + Array.from({ length: Math.ceil(N / SR) }, (_, s) => lufs(kX, s, s + 1).toFixed(0)).join(' '));
const at = [0, 1, 1.5, 4, 5.75, 8, 11, 14, 16, 18, 20, 22, 23.1, 24.4, 24.8, 26, 27.8, 30, 31, 32, 34, 36, 36.97, 37.45, 38, 40, 42, 45, 47, 48, 50, 52, 54, 56, 58, 60.6, 62, 63.2, 64];
console.log('LUFS by beats: ' + at.slice(0, -1).map((b, i) => `${b}: ${lufs(kX, B(b), B(at[i + 1])).toFixed(1)}`).join(' · '));

// onsets: where the level of the mix jumps most within ±60 ms of each photograph
const hits = JSON.parse(fs.readFileSync(path.join(OUT, 'music-hits.json'), 'utf8')), hi = mix.map((c) => S.filt(Float64Array.from(c), ['hp', 400, 0.7]));
const sq = new Float64Array(N + 1); for (let i = 0; i < N; i++) sq[i + 1] = sq[i] + hi[0][i] ** 2 + hi[1][i] ** 2;
const E = (a, b) => (sq[max(0, min(N, round(b * SR)))] - sq[max(0, min(N, round(a * SR)))]) / ((b - a) * SR) + 1e-10;
function onset(t) { let best = -99, w = 0; for (let d = -0.06; d <= 0.06; d += 0.0005) { const v = 10 * log10(E(t + d, t + d + 0.006) / E(t + d - 0.02, t + d)); if (v > best) { best = v; w = d; } } return [w * 1000, best]; }
const stems = path.join(OUT, 'stems', 'cuts.wav'), wood = fs.existsSync(stems) && fs.statSync(stems).mtimeMs > fs.statSync(path.join(OUT, 'music.wav')).mtimeMs - 60000 ? decode(stems) : null;
const kW = wood && wood.map((c) => S.kweight(c.map((v) => v * db(gain + hits.gain)))), kR = wood && kX.map((c, k) => c.map((v, i) => v - kW[k][i]));
const loud = (x, t) => { let q = -99; for (let d = -0.02; d < 0.16; d += 0.02) q = max(q, lufs(x, t + d, t + d + 0.1)); return q; };
console.log('photograph      beat   second   onset ms  rise dB' + (wood ? '   wood  music  diff (LUFS, loudest 100 ms)' : ''));
let far = 0;
const row = (name, t) => { const [d, v] = onset(t); return [`${name.padEnd(14)} ${(t / B(1)).toFixed(2).padStart(6)} ${t.toFixed(3).padStart(8)} ${d.toFixed(1).padStart(9)} ${v.toFixed(1).padStart(8)}`, d]; };
for (const [, t, name] of hits.cuts) {
    const [s, d] = row(name, t); far = max(far, abs(d));
    const a = wood && loud(kW, t), b = wood && loud(kR, t);
    console.log(s + (wood ? `   ${a.toFixed(1)}  ${b.toFixed(1)}  ${(a - b).toFixed(1).padStart(5)}` : ''));
}
for (const [name, t] of Object.entries(hits.notes)) console.log(row(name, t)[0]);
for (const i of [0, 7, 8, 15]) console.log(row(`bulb ${(i % 8) + 1}, ${i < 8 ? 1982 : 2026}`, hits.bulbs[i])[0]);
const missing = FILM.photos.filter((p) => p.b > 0 && !Object.values(hits.notes).concat(hits.bulbs, hits.cuts.map((c) => c[1])).some((t) => abs(t - B(p.b)) < 0.001)).map((p) => p.b);
console.log(`furthest onset of a photograph: ${far.toFixed(1)} ms · photographs without a sound of their own: beats ${missing.join(', ') || 'none'}`);
ff(['-v', 'error', '-y', '-i', mixFile, '-filter_complex', 'showwavespic=s=1920x360:split_channels=0:colors=0x333333', '-frames:v', '1', path.join(OUT, 'wave.png')]);
