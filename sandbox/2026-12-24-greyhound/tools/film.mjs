// Renders the film (or a stretch of it) in parallel parts split by frame number, joins them,
// checks the count and lays the song (private/song.mp3, never committed).
//   node tools/film.mjs [--size 1280] [--from 0] [--to 260.0417] [--step 192] [--jobs 3] [--out out/draft.mp4]
// Each part is a page of its own (memory is given back between parts); parts already rendered with
// the same code are kept, so that after a change in one section only its parts are rendered again.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { openScene, parseArgs, findFfmpeg } from '../../../engine/browser.mjs';
const HERE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), { opt } = parseArgs(process.argv.slice(2), ['one']), size = Number(opt.size ?? 1280), FPS = 24, ff = findFfmpeg();
const dir = path.join(HERE, 'out/parts'); fs.mkdirSync(dir, { recursive: true });
const count = (f) => { try { return Number(execFileSync(ff.replace(/ffmpeg$/, 'ffprobe'), ['-v', 'error', '-count_packets', '-select_streams', 'v', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', f]).toString().trim()); } catch { return 0; } };
if (opt.part) { // a child: frames [a, b) into a file
    const [a, b] = String(opt.part).split('-').map(Number), f = opt.out, S = await openScene(path.join(HERE, 'scene.js'), { size });
    const tmp = `${f}.${process.pid}.tmp.mp4`, // its own: two renders of one part must not write into one file
        enc = spawn(ff, ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '17', '-preset', 'veryfast', tmp], { stdio: ['pipe', 'inherit', 'inherit'] }), done = new Promise((ok) => enc.on('close', ok));
    for (let i = a; i < b; i++) { const d = Buffer.from(await S.page.evaluate((i) => { window.renderFrame(i); return document.getElementById('c').toDataURL('image/jpeg', 0.95).split(',')[1]; }, i), 'base64'); if (!enc.stdin.write(d)) await new Promise((ok) => enc.stdin.once('drain', ok)); }
    enc.stdin.end(); await done;
    for (;;) { const q = await S.page.evaluate(() => { const e = [...Store.fresh].slice(0, 4); for (const [k] of e) Store.fresh.delete(k); return e.map(([k, c]) => [k, c.toDataURL ? c.toDataURL('image/png').split(',')[1] : null]); }); if (!q.length) break; for (const [k, d] of q) if (d) { const t = path.join(HERE, 'out/store', `.${process.pid}`); fs.writeFileSync(t, Buffer.from(d, 'base64')); fs.renameSync(t, path.join(HERE, 'out/store', k + '.png')); } }
    fs.writeFileSync(path.join(HERE, 'out/store', `used-film-${a}.json`), JSON.stringify(Object.fromEntries((await S.page.evaluate(() => [...Store.used])).map((n) => [n, Date.now()]))));
    await S.close(); if (S.errors.length) console.log([...new Set(S.errors)].slice(0, 5).join('\n')); fs.renameSync(tmp, f); process.exit(0);
}
execFileSync('node', [path.join(HERE, 'tools/shot.mjs'), 'index']);
const f0 = Math.round(Number(opt.from ?? 0) * FPS), f1 = Math.round(Number(opt.to ?? 260.0417) * FPS), step = Number(opt.step ?? 192);
// the cuts are on a grid of the film's own frames, so a stretch rendered alone serves the whole film too
const cuts = [f0]; for (let f = (Math.floor(f0 / step) + 1) * step; f < f1; f += step) cuts.push(f); cuts.push(f1);
// a part is known by the code it is painted with: the common files, its own shots' times and the sections that draw them
const read = (f) => fs.readFileSync(path.join(HERE, f), 'utf8'), md5 = (...a) => { const h = crypto.createHash('md5'); for (const x of a) h.update(x); return h.digest('hex').slice(0, 10); };
const js = (d) => fs.readdirSync(path.join(HERE, d)).filter((f) => f.endsWith('.js') && f !== 'shots.js').sort().map((f) => path.join(d, f)), common = md5(...['.', 'paint', 'cast', 'rig'].filter((d) => fs.existsSync(path.join(HERE, d))).flatMap(js).map(read));
const box = vm.createContext({ Math, console }); vm.runInContext(read('song.js') + '\n' + read('shots.js') + '\nthis.OUT = typeof SHOTS === "undefined" ? this.SHOTS ?? globalThis.SHOTS : SHOTS;', box); const SH = box.OUT, film = Object.fromEntries(js('film').map((f) => [f, read(f)]));
// a section may register its shots through its own wrapper: Film.add('B02', add('C12', shot('C03'
const draws = (src, id) => new RegExp(`(add|shot)\\('${id}'`).test(src);
for (const s of SH) if (!Object.values(film).some((q) => draws(q, s.id))) console.log(`no section draws ${s.id}`);
const code = (a, b) => { const own = SH.filter((s) => s.a * FPS < b && s.b * FPS > a - 1), used = new Set(); for (const [f, src] of Object.entries(film)) if (own.some((s) => draws(src, s.id))) { used.add(f); for (const [g, q] of Object.entries(film)) if (g !== f && [...src.matchAll(/'([ABC]\d\d)'/g)].some((m) => draws(q, m[1]))) used.add(g); } return md5(common, JSON.stringify(own.map((s) => [s.id, s.a, s.b])), ...[...used].sort().map((f) => film[f])); };
const parts = cuts.slice(0, -1).map((a, i) => ({ a, b: cuts[i + 1], f: path.join(dir, `${code(a, cuts[i + 1])}_${size}_${a}-${cuts[i + 1]}.mp4`) })), todo = parts.filter((p) => count(p.f) !== p.b - p.a); console.log(`${todo.length} of ${parts.length} parts to render`);
let k = 0; const t0 = Date.now(), run = async () => { while (todo.length) { const p = todo.shift(); for (let go = 0; go < 3; go++) { await new Promise((ok) => spawn('node', [fileURLToPath(import.meta.url), '--part', `${p.a}-${p.b}`, '--size', String(size), '--out', p.f], { stdio: ['ignore', fs.openSync(p.f + '.log', 'w'), fs.openSync(p.f + '.err', 'w')] }).on('close', ok)); if (count(p.f) === p.b - p.a) break; console.log(`again: ${p.a}-${p.b}`); } console.log(`${++k} parts, ${((Date.now() - t0) / 1000).toFixed(0)} s`); } };
await Promise.all(Array.from({ length: Number(opt.jobs ?? 3) }, run));
const list = path.join(dir, 'list.txt'), out = path.resolve(HERE, opt.out ?? 'out/draft.mp4'); fs.writeFileSync(list, parts.map((p) => `file '${p.f}'`).join('\n'));
const song = path.join(HERE, 'private/song.mp3'), au = fs.existsSync(song) ? ['-ss', String(f0 / FPS), '-i', song, '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '192k', '-t', String((f1 - f0) / FPS)] : [];
execFileSync(ff, ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', list, ...au, '-c:v', 'copy', '-movflags', '+faststart', out]);
console.log(out, count(out), 'frames of', f1 - f0);
