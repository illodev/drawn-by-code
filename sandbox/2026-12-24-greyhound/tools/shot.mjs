// Stills, sheets and clips of the film while it is being drawn; keeps on disk what a page painted.
//
//   node tools/shot.mjs a1 --at 12.5,18                  → dev/s-a1/out/t_12.50.png …
//   node tools/shot.mjs b1 --sheet 63.4-80 --every 0.5  → dev/s-b1/out/sheet_63.4.jpg (labelled)
//   node tools/shot.mjs c2 --clip 232-236               → dev/s-c2/out/clip_232.mp4 (with the song if it is there)
//   node tools/shot.mjs cast --at 3                     → a page of dev/cast.js, the drawings alone
//   node tools/shot.mjs film --sheet A03                → by shot id; `film` loads every section
// Options: --size (default 1280), --cols, --every, --cell (sheet cell width, default 480), --out
// A section page loads its own file and those it borrows from (WITH in pages.mjs; --with a1,b3 names others, --alone 1 none).
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { openScene, parseArgs, findFfmpeg } from '../../../engine/browser.mjs';
import { WITH } from './pages.mjs';
const HERE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), { pos, opt } = parseArgs(process.argv.slice(2), []), sec = pos[0];
const store = path.join(HERE, 'out/store'); fs.mkdirSync(store, { recursive: true });
// Which of the kept paintings a page loads: those its section used in the last two hours (used-<section>.json), so that a
// store full of old versions costs nothing; `index` (for the whole film) takes every section's.
const used = (n) => { try { return JSON.parse(fs.readFileSync(path.join(store, `used-${n}.json`), 'utf8')); } catch { return {}; } }, putJson = (f, d) => { const t = path.join(store, `.j${process.pid}`); fs.writeFileSync(t, JSON.stringify(d)); fs.renameSync(t, path.join(store, f)); };
const names = new Set(), old = Math.max(0, ...Object.values(used(sec))) - 2 * 3600e3 /* the last two hours of work on it, not of the clock */; for (const n of sec === 'index' || sec === 'film' ? fs.readdirSync(store).map((f) => /^used-(.*)\.json$/.exec(f)?.[1]).filter(Boolean) : [sec]) for (const [k, t] of Object.entries(used(n))) if ((t > old || sec === 'index' || sec === 'film') && fs.existsSync(path.join(store, k + '.png'))) names.add(k);
const INDEX = sec === 'index' || sec === 'film' ? 'index.json' : `index-${sec}.json`; putJson(INDEX, [...names]);
if (sec === 'index') process.exit(0);
let scene = path.join(HERE, 'scene.js'), dir = path.join(HERE, `dev/s-${sec}`); fs.mkdirSync(path.join(dir, 'out'), { recursive: true });
if (sec !== 'film') {
    const paint = { a: 'gouache', b: 'deco', c: 'cel' }[sec[0]], extra = opt.with ? String(opt.with).split(',') : opt.alone ? [] : [...(WITH[sec] ?? [])];
    const file = sec === 'cast' || sec.startsWith('cast-') ? `dev/${sec}.js` : `film/${sec}.js`, scopes = sec.startsWith('cast') ? ['gouache', 'deco', 'cel'] : ['gouache', 'deco', 'cel'].filter((p) => p === paint || extra.includes(p) || (sec[0] === 'c' && p === 'deco')).concat(sec, extra);
    scene = path.join(dir, 'scene.js');
    fs.writeFileSync(scene, fs.readFileSync(path.join(HERE, 'scene.js'), 'utf8').replace(/'film\/a1\.js'.*?'film\/c3\.js'/, [file, ...extra.filter((e) => /^[abc]\d?$/.test(e)).map((e) => `film/${e}.js`)].map((f) => `'${f}'`).join(', ')).replace(/Cast\.start\(env, \[.*?\]\)/, `Cast.start(env, ${JSON.stringify(scopes)}, '${INDEX}')`));
}
const S = await openScene(scene, { size: Number(opt.size ?? 1280) }), { page, info, close, errors } = S;
if (opt.raw) await page.evaluate(() => { Film.raw = true; });   // --raw 1: the shot as it is built, without the painter's finish: quick, for poses and staging
if (opt.try) await page.evaluate((v) => { window.TRY = JSON.parse(v); }, String(opt.try));   // --try '{…}': numbers for a shot that reads window.TRY
const save = async () => { let n = 0; for (;;) { const q = await page.evaluate(() => { const e = [...Store.fresh].slice(0, 4); for (const [k] of e) Store.fresh.delete(k); return e.map(([k, c]) => [k, c.toDataURL ? c.toDataURL('image/png').split(',')[1] : null]); }); if (!q.length) break; for (const [k, d] of q) if (d) { const f = path.join(store, `.${process.pid}`); fs.writeFileSync(f, Buffer.from(d, 'base64')); fs.renameSync(f, path.join(store, k + '.png')); n++; } } if (n) console.log(`kept ${n} new paintings`); };
const span = async (s) => { if (/^[ABC]\d\d/.test(s)) { const [p, q] = String(s).split('-'); return page.evaluate(([p, q]) => { const a = SHOTS.find((x) => x.id === p), b = SHOTS.find((x) => x.id === (q ?? p)); return [a.a, b.b - 1 / 24]; }, [p, q]); } const [a, b] = String(s).split('-').map(Number); return [a, b ?? a + 1]; };
const t0 = Date.now(), out = opt.out ?? path.join(dir, 'out');
try {
    if (opt.at) for (const s of String(opt.at).split(',')) { const t = /^[ABC]\d\d$/.test(s) ? await page.evaluate((i) => { const q = SHOTS.find((x) => x.id === i); return (q.a + q.b) / 2; }, s) : Number(s); const f = path.join(out, `t_${t.toFixed(2)}.png`); fs.writeFileSync(f, Buffer.from(await page.evaluate((i) => { window.renderFrame(i); return document.getElementById('c').toDataURL('image/png').split(',')[1]; }, Math.round(t * info.fps)), 'base64')); console.log(f); }
    if (opt.sheet) { const [a, b] = await span(opt.sheet), ev = Number(opt.every ?? 0.5), times = []; for (let t = a; t < b; t += ev) times.push(t); for (let i = 0; i < times.length; i += 40) { const f = path.join(out, `sheet_${opt.sheet}${i ? '_' + i / 40 : ''}.jpg`); fs.writeFileSync(f, Buffer.from(await page.evaluate((o) => window.contactSheet(o), { times: times.slice(i, i + 40), cols: Number(opt.cols ?? 4), cellW: Number(opt.cell ?? 480) }), 'base64')); console.log(f); } }
    if (opt.clip) {
        const [a, b] = await span(opt.clip), f0 = Math.round(a * info.fps), f1 = Math.round(b * info.fps), f = path.join(out, `clip_${opt.clip}.mp4`), song = path.join(HERE, 'private/song.mp3');
        const au = fs.existsSync(song) && !opt.mute ? ['-ss', String(f0 / info.fps), '-i', song, '-c:a', 'aac', '-b:a', '160k', '-shortest'] : [];
        const ff = spawn(findFfmpeg(), ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(info.fps), '-c:v', 'mjpeg', '-i', '-', ...au, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', String(opt.crf ?? 20), '-preset', 'veryfast', '-movflags', '+faststart', f], { stdio: ['pipe', 'inherit', 'inherit'] }), done = new Promise((ok) => ff.on('close', ok));
        for (let i = f0; i < f1; i++) { const d = Buffer.from(await page.evaluate((i) => { window.renderFrame(i); return document.getElementById('c').toDataURL('image/jpeg', 0.94).split(',')[1]; }, i), 'base64'); if (!ff.stdin.write(d)) await new Promise((ok) => ff.stdin.once('drain', ok)); }
        ff.stdin.end(); await done; console.log(f, `${((Date.now() - t0) / (f1 - f0)).toFixed(0)} ms/frame`);
    }
} finally { await save(); { const u = used(sec), now = Date.now(); for (const n of await page.evaluate(() => [...Store.used]).catch(() => [])) u[n] = now; putJson(`used-${sec}.json`, u); } if (errors?.length) console.log([...new Set(errors)].slice(0, 8).join('\n')); await close(); }
