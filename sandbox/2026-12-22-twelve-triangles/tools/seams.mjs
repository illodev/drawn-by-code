// The seams: the last frame of every shot beside the first of the next one, to see that what
// crosses the cut (a place, a direction, a person's pieces, the light) does cross it.
//   node …/tools/seams.mjs                    the joins between sections
//   node …/tools/seams.mjs --all [--only id]  every cut (of one section)
// Writes out/seams*.jpg, rows of [before | after] with the time burnt in.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { load, X, ROOT } from './load.mjs';
const arg = (k) => { const i = process.argv.indexOf('--' + k); return i < 0 ? null : process.argv[i + 1]; };
const { Film } = load(), all = process.argv.includes('--all'), only = arg('only'), cuts = [];
Film.SEGS.forEach((s, k) => s.shots.forEach(([b, name], i) => { if (k + i === 0 || (only && s.id !== only)) return; if (i === 0 || all) cuts.push([Film.T0(b), i ? s.shots[i - 1][1] : Film.SEGS[k - 1].id, i ? name : s.id]); }));
const times = cuts.flatMap(([t]) => [t - 1 / 24, t]).map((t) => t.toFixed(4)), dir = path.join(X, 'out', 'stills');
const jobs = []; for (let i = 0; i < times.length; i += 24) jobs.push(times.slice(i, i + 24));
for (const j of jobs) { const r = spawnSync('node', ['engine/render.mjs', path.join(X, 'scene.js'), '--at', j.join(','), '--size', '720'], { cwd: ROOT, encoding: 'utf8' }); if (r.status) { console.error(r.stdout + r.stderr); process.exit(1); } }
const name = (t) => path.join(dir, `t_${Number(t).toFixed(2)}s.png`), rows = 6, cols = 2;
for (let p = 0; p * rows * cols < cuts.length; p++) {
    const part = cuts.slice(p * rows * cols, (p + 1) * rows * cols), inp = [], f = [];
    part.forEach(([t], i) => { inp.push('-i', name(t - 1 / 24), '-i', name(t)); f.push(`[${2 * i}]scale=480:-1,pad=484:362:2:1[a${i}];[${2 * i + 1}]scale=480:-1,pad=500:362:2:1:0x20c0a0[b${i}];[a${i}][b${i}]hstack[r${i}]`); });
    const lay = part.map((_, i) => `${(i % cols) * 984}_${Math.floor(i / cols) * 362}`).join('|'), out = path.join(X, 'out', `seams${only ? '-' + only : ''}${p || ''}.jpg`);
    const r = spawnSync('ffmpeg', ['-loglevel', 'error', '-y', ...inp, '-filter_complex', f.join(';') + ';' + part.map((_, i) => `[r${i}]`).join('') + (part.length > 1 ? `xstack=inputs=${part.length}:layout=${lay}:fill=black` : 'null'), '-frames:v', '1', '-q:v', '3', out], { encoding: 'utf8' }); if (r.status) console.error(r.stderr);
    console.log(path.relative(ROOT, out)); part.forEach(([t, a, b], i) => console.log(`  row ${Math.floor(i / cols) + 1}, ${i % cols ? 'right' : 'left '}: ${t.toFixed(3)} s  ${a} → ${b}`));
}
