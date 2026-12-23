// node dev/purl/sheet.mjs <size> <out.jpg> <columns> <width of each> <time> <time> …   (or view:f0-f1/step)
// renders stills of dev/purl/scene.js and puts them on one sheet
import { execFileSync } from 'node:child_process'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../../../..'), [size, out, cols, w, ...T] = process.argv.slice(2);
const t = T.flatMap((x) => { const m = x.match(/^(\d+):(\d+)-(\d+)(?:\/(\d+))?$/); return m ? Array.from({ length: Math.floor((m[3] - m[2]) / (m[4] ?? 1)) + 1 }, (_, i) => +m[1] + (+m[2] + i * (m[4] ?? 1)) / 24) : [+x]; });
const log = execFileSync('node', ['engine/render.mjs', path.join(here, 'scene.js'), '--at', t.join(), '--size', size], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }); for (const l of log.split('\n')) if (/error|not defined|undefined|\[log\]/i.test(l)) console.log(l);
const f = t.map((x) => path.join(here, 'out/stills', `t_${(Math.round(x * 24) / 24).toFixed(2)}s.png`)), h = Math.round((w * 3) / 4);
if (f.length === 1) execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', f[0], '-vf', `scale=${w}:-1`, '-q:v', '2', path.join(here, 'out', out)]);
else execFileSync('ffmpeg', ['-v', 'error', '-y', ...f.flatMap((x) => ['-i', x]), '-filter_complex', f.map((_, i) => `[${i}:v]scale=${w}:${h}[v${i}];`).join('') + f.map((_, i) => `[v${i}]`).join('') + `xstack=inputs=${f.length}:fill=black:layout=` + f.map((_, i) => `${(i % cols) * w}_${Math.floor(i / cols) * h}`).join('|'), '-q:v', '3', path.join(here, 'out', out)]);
