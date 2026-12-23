// Stills of a list of bars side by side: node dev/haul/sheet.mjs <name> <cols> <width> 27,28.5[,…]
//   …  <name> <cols> <width> run:27,12,1       twelve frames in a row from bar 27
//   …  <name> <cols> <width> strips:27,28.5…   only the frieze's band of each, one under another
import { execFileSync, spawnSync } from 'node:child_process'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import fs from 'node:fs';
const D = path.dirname(fileURLToPath(import.meta.url)), R = path.join(D, '../../../..'), [name, cols, w, what, crop] = process.argv.slice(2), at = path.join(D, 'at.mjs');
const run = what.startsWith('run:') ? what.slice(4).split(',') : null, T = execFileSync('node', run ? [at, ...run] : [at, what]).toString().trim().split(','), st = path.join(D, 'out', name + '-stills');
fs.rmSync(st, { recursive: true, force: true });
const r = spawnSync('node', ['engine/render.mjs', path.join(D, 'scene.js'), '--at', T.join(','), '--size', String(Math.max(720, Number(w))), '--out', st], { cwd: R, encoding: 'utf8' }), err = (r.stdout + r.stderr).split('\n').filter((l) => /rror/.test(l) && !/GL Driver/.test(l)); if (err.length) console.log(err.join('\n').slice(0, 1500));
const F = T.map((t) => path.join(st, `t_${Number(t).toFixed(2)}s.png`)), n = F.length, h = `scale=${w}:-1${crop ? ',' + crop : ''}`;
const grid = n > 1 ? ';' + F.map((_, i) => `[v${i}]`).join('') + `xstack=inputs=${n}:fill=black:layout=` + F.map((_, i) => { const c = i % cols, q = Math.floor(i / cols); return `${c ? Array.from({ length: c }, (_, k) => 'w' + k).join('+') : 0}_${q ? Array.from({ length: q }, (_, k) => 'h' + k * cols).join('+') : 0}`; }).join('|') : `;[v0]null`;
const out = path.join(D, 'out', name + '.jpg'), f = spawnSync('ffmpeg', ['-loglevel', 'error', '-y', ...F.flatMap((x) => ['-i', x]), '-filter_complex', F.map((_, i) => `[${i}]${h}[v${i}]`).join(';') + grid, '-frames:v', '1', '-update', '1', '-q:v', '2', out], { encoding: 'utf8' }); if (f.stderr) console.log(f.stderr.slice(-800)); console.log(out);
