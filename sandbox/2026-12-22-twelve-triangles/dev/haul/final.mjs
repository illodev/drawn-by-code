// The contact sheet of the hauls: node dev/haul/final.mjs → dev/haul/out/sheet.jpg. From stills of 1440:
// haul 1 in six moments, twelve frames in a row of its frieze, the five friezes one under another
// and, beside them, the other rigs of hauls 2 to 5
import { execFileSync, spawnSync } from 'node:child_process'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import fs from 'node:fs';
const D = path.dirname(fileURLToPath(import.meta.url)), R = path.join(D, '../../../..'), at = (...a) => execFileSync('node', [path.join(D, 'at.mjs'), ...a]).toString().trim().split(','), st = path.join(D, 'out', 'sheet-stills');
const A = at('25.3,26.75,27.4,29.7,30.6,31.03'), B = at('28.86', '12'), C = at('28.62,46.1,64,90.3,122.1'), E = at('44.1,48.5,62.3,66.55,87.12,92.4,93.1,123.4'), all = [...new Set([...A, ...B, ...C, ...E])];
if (!process.argv.includes('--keep')) { fs.rmSync(st, { recursive: true, force: true }); for (let i = 0; i < all.length; i += 6) spawnSync('node', ['engine/render.mjs', path.join(D, 'scene.js'), '--at', all.slice(i, i + 6).join(','), '--size', '1440', '--out', st], { cwd: R }); }
const f = (t) => path.join(st, `t_${Number(t).toFixed(2)}s.png`), items = [];
A.forEach((t, i) => items.push([t, 660, 495, (i % 3) * 660, Math.floor(i / 3) * 495]));
B.forEach((t, i) => items.push([t, 330, 248, (i % 6) * 330, 990 + Math.floor(i / 6) * 248]));
C.forEach((t, i) => items.push([t, 990, 297, 0, 1486 + i * 297, i === 3 ? 'crop=1440:432:0:268,' : 'crop=1440:432:0:566,']));
E.forEach((t, i) => items.push([t, 495, 371, 990 + (i % 2) * 495, 1486 + Math.floor(i / 2) * 371]));
const g = `color=c=black:s=1980x2971[b0];` + items.map(([, w, h, , , c = ''], i) => `[${i}]${c}scale=${w}:${h}[s${i}]`).join(';') + ';' + items.map(([, , , x, y], i) => `[b${i}][s${i}]overlay=${x}:${y}${i === items.length - 1 ? '' : `[b${i + 1}]`}`).join(';');
const r = spawnSync('ffmpeg', ['-loglevel', 'error', '-y', ...items.flatMap(([t]) => ['-i', f(t)]), '-filter_complex', g, '-frames:v', '1', '-update', '1', '-q:v', '2', path.join(D, 'out', 'sheet.jpg')], { encoding: 'utf8' }); console.log(r.stderr.slice(-600) || 'dev/haul/out/sheet.jpg');
