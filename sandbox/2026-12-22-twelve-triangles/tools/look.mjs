// A section on its own, to look at it while it is being made: every shot in stills, with its bar,
// its second and the counter's true value written underneath.
//   node …/tools/look.mjs <id>                      4 frames a shot, 480 px each
//   node …/tools/look.mjs <id> --per 8 --shot 2     one shot, closely
//   node …/tools/look.mjs <id> --bars 27,27.25,28   those bars
//   node …/tools/look.mjs <id> --run 27,1           12 frames in a row from bar 27, 1 frame apart
//   … --size 1440 --cols 1                          full resolution
// Writes dev/s-<id>/out/look.jpg (or --out name). Every section has its own folder, so several
// can be rendered at the same time; --into <folder> writes dev/<folder>/ instead: use a folder of
// your own to look at a section that belongs to somebody else. --mp4 [--from bar --to bar] writes dev/s-<id>/out/<id>.mp4.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { load, X, ROOT, files } from './load.mjs';
const arg = (k, d = null) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const KNOWN = ['per', 'shot', 'bars', 'run', 'size', 'cols', 'out', 'into', 'mp4', 'from', 'to'], odd = process.argv.slice(3).find((a) => a.startsWith('--') && !KNOWN.includes(a.slice(2)));
if (odd || !process.argv[2] || process.argv[2].startsWith('-')) { console.error(`${odd ? 'unknown option ' + odd + '\n' : ''}usage: look.mjs <section> [--per n --shot i | --bars a,b | --run bar,step] [--size px --cols n --out name --into folder] [--mp4 --from bar --to bar]`); process.exit(1); }
const id = process.argv[2], { Film, Song, Score } = load([`segments/${id}.js`]), S = Film.SEGS.find((s) => s.id === id);
if (!S) { console.error(`no section «${id}»; there are: ${files().FILM_SEGMENTS.join(', ')}`); process.exit(1); }
const dir = path.join(X, 'dev', arg('into', 's-' + id)), scene = path.join(dir, 'scene.js'); fs.mkdirSync(path.join(dir, 'out'), { recursive: true });
fs.writeFileSync(scene, `// Written by tools/look.mjs: the section «${id}» alone, on the film's own clock.\nMotion.scene({ fps: 24, duration: ${Song.length}, logical: [1440, 1080], only: ['${id}'], uses: ['sandbox/2026-12-22-twelve-triangles/files.js'], draw: (g, t, env) => Film.draw(g, t, env) });\n`);
const run = (a) => { const r = spawnSync('node', ['engine/render.mjs', scene, ...a], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1e8 }); if (r.status || /Error/.test(r.stderr)) { console.error((r.stdout + r.stderr).slice(-3000)); process.exit(1); } };
const T = Film.T0, end = (i) => (S.shots[i + 1]?.[0] ?? S.to);
if (process.argv.includes('--mp4')) { const a = T(Number(arg('from', S.from))), b = Math.min(T(Number(arg('to', S.to))), Math.floor(Song.length * 24) / 24) - 1 / 24, out = path.join(dir, 'out', id + '.mp4'); run(['--from', String(a), '--to', String(b), '--size', arg('size', '720'), '--out', out]); console.log(path.relative(ROOT, out)); process.exit(0); }
let at = [];
if (arg('bars')) at = arg('bars').split(',').map((b) => T(Number(b)));
else if (arg('run')) { const [b, st] = arg('run').split(',').map(Number); at = Array.from({ length: 12 }, (_, i) => T(b) + (i * (st || 1)) / 24); }
else { const per = Number(arg('per', 4)); S.shots.forEach(([b], i) => { if (arg('shot') !== null && Number(arg('shot')) !== i) return; const a = T(b), z = Math.min(Song.length, T(end(i))) - 1 / 24; for (let k = 0; k < per; k++) at.push(a + ((z - a) * (per === 1 ? 0.5 : k / (per - 1)))); }); }
at = at.map((t) => Math.round(t * 24) / 24); const size = Number(arg('size', 480)), cols = Number(arg('cols', arg('per') ? 4 : 4)), st = path.join(dir, 'out', arg('out', 'look') + '-stills');
fs.rmSync(st, { recursive: true, force: true }); run(['--at', [...new Set(at)].map((t) => t.toFixed(4)).join(','), '--size', String(Math.max(720, size)), '--out', st]);
const inp = at.flatMap((t) => ['-i', path.join(st, `t_${t.toFixed(2)}s.png`)]), h = Math.round(size * 0.75), fs2 = Math.max(13, Math.round(size / 32)), bar = fs2 + 8;
const lab = at.map((t) => { let i = 0; while (i + 1 < S.shots.length && t >= T(S.shots[i + 1][0]) - 1e-4) i++; return `bar ${(Song.at(t) / 4).toFixed(2)}  ${t.toFixed(2)} s  ${S.shots[i][1].replace(/[^A-Za-z0-9 ,-]/g, '')}  ${Score.count(t)}`; });
const f = at.map((_, i) => `[${i}]scale=${size}:${h},pad=${size + 4}:${h + bar}:2:0:0x15101c,drawtext=text='${lab[i].replace(/:/g, '\\\\:')}':x=6:y=${h + 4}:fontsize=${fs2}:fontcolor=white[v${i}]`).join(';');
const out = path.join(dir, 'out', arg('out', 'look') + '.jpg'), n = at.length, lay = at.map((_, i) => `${(i % cols) * (size + 4)}_${Math.floor(i / cols) * (h + bar)}`).join('|');
const r = spawnSync('ffmpeg', ['-loglevel', 'error', '-y', ...inp, '-filter_complex', f + ';' + at.map((_, i) => `[v${i}]`).join('') + (n > 1 ? `xstack=inputs=${n}:layout=${lay}:fill=black` : 'null'), '-frames:v', '1', '-update', '1', '-q:v', '2', out], { encoding: 'utf8' });
if (r.status) { console.error(r.stderr.slice(-1500)); process.exit(1); }
console.log(path.relative(ROOT, out), `${n} frames`); console.log('stills:', path.relative(ROOT, st));
