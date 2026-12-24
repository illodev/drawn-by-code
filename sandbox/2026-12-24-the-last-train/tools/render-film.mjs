// Renders the film shot by shot, joins the shots and lays the mix: a corrected shot is the only one painted again.
//   node sandbox/2026-12-24-the-last-train/tools/render-film.mjs --size 1920 [--jobs 3] [--only C3,E2] [--join]
// Every shot is a half-open range of frames, so no frame is painted twice at a cut; the joined film must have 1800.
import { spawn, execFileSync } from 'node:child_process';
import { readFileSync, mkdirSync, existsSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), REPO = join(ROOT, '..', '..'), arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i < 0 ? d : process.argv[i + 1]; };
const size = +arg('size', 960), jobs = +arg('jobs', 2), dir = join(ROOT, 'out', 'shots' + size), FPS = 24, PIECE = +arg('piece', 60);
mkdirSync(dir, { recursive: true });
const src = readFileSync(join(ROOT, 'film', 'time.js'), 'utf8') + readFileSync(join(ROOT, 'scene.js'), 'utf8');
const SHOTS = [...src.matchAll(/\[\s*([\d.]+),\s*([\d.]+),\s*'([A-E]\d)[^']*'/g)].map((m) => [m[3], Math.round(m[1] * FPS), Math.round(m[2] * FPS)]).filter((s, i, a) => a.findIndex((x) => x[0] === s[0]) === i);
if (SHOTS.length !== 18) throw new Error('found ' + SHOTS.length + ' shots, not 18');
const only = arg('only')?.split(','), pieces = SHOTS.flatMap(([id, a, b]) => { const n = Math.max(1, Math.round((b - a) / PIECE)); return Array.from({ length: n }, (_, i) => ({ id, a: Math.round(a + (b - a) * i / n), b: Math.round(a + (b - a) * (i + 1) / n) })); }).map((p) => ({ ...p, file: join(dir, `${p.id}-${p.a}.mp4`) }));
const count = (f) => +execFileSync('ffprobe', ['-v', 'error', '-count_packets', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', f]).toString().trim().split(',')[0];
if (!process.argv.includes('--join')) {
    const todo = pieces.filter((p) => !only || only.includes(p.id)); let next = 0, bad = 0;
    const run = async () => { while (next < todo.length) { const p = todo[next++], t0 = Date.now(); await new Promise((ok) => { const c = spawn('node', ['engine/render.mjs', join(ROOT, 'scene.js'), '--from', (p.a / FPS).toFixed(5), '--to', ((p.b - 1) / FPS).toFixed(5), '--size', String(size), '--audio', 'none', '--out', p.file], { cwd: REPO }); let log = ''; c.stdout.on('data', (d) => (log += d)); c.stderr.on('data', (d) => (log += d)); c.on('close', (code) => { const n = existsSync(p.file) && !code ? count(p.file) : 0; if (n !== p.b - p.a) { bad++; console.log('BAD', p.id, p.a, n, 'of', p.b - p.a, log.slice(-600)); } else console.log(p.id, p.a, n, 'frames', ((Date.now() - t0) / 1000).toFixed(0) + ' s'); ok(); }); }); } };
    await Promise.all(Array.from({ length: jobs }, run)); if (bad) process.exit(1);
}
const list = pieces.filter((p) => existsSync(p.file)); if (list.length < pieces.length) { console.log('missing:', pieces.filter((p) => !existsSync(p.file)).map((p) => p.id + '-' + p.a).join(' ')); process.exit(0); }
writeFileSync(join(dir, 'list.txt'), list.map((p) => `file '${p.file}'`).join('\n'));
const mute = join(dir, 'mute.mp4'), film = join(ROOT, 'out', `the-last-train-${size}.mp4`);
execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', join(dir, 'list.txt'), '-c', 'copy', mute]); const n = count(mute); if (n !== 1800) throw new Error('the film has ' + n + ' frames, not 1800');
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', mute, '-i', join(ROOT, 'mix.wav'), '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-t', '75', '-movflags', '+faststart', film]); console.log('done', film, n, 'frames');
