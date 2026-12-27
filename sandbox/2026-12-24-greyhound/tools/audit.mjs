// Every shot at a few moments, painted as in the film (whole scene, finishes on), for a sheet that is read shot by shot.
//   node tools/audit.mjs --only B01,B02 [--n 3] [--size 640] [--out dev/s-audit]      → <out>/<shot>_<k>.jpg      (several at once: one list of shots each)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openScene, parseArgs } from '../../../engine/browser.mjs';
import { sections, page, keep } from './pages.mjs';
const HERE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), { opt } = parseArgs(process.argv.slice(2), []), n = Number(opt.n ?? 3), dir = path.resolve(HERE, opt.out ?? 'dev/s-audit'); fs.mkdirSync(dir, { recursive: true });
const list = JSON.parse(fs.readFileSync(path.join(HERE, 'out/shots.json'), 'utf8')), only = opt.only ? String(opt.only).split(',') : null, secs = sections(HERE, only ?? list.map((q) => q[0])), S = await openScene(page(HERE, secs, `audit-${process.pid}`), { size: Number(opt.size ?? 640) });
for (const [id, a, b] of list) { if (only && !only.includes(id)) continue; for (let k = 0; k < n; k++) { const i = Math.min(Math.ceil(b * 24) - 1, Math.round((a + (b - a) * (n === 1 ? 0.5 : 0.08 + 0.86 * k / (n - 1))) * 24)), t0 = Date.now(), d = await S.page.evaluate((i) => { window.renderFrame(i); return document.getElementById('c').toDataURL('image/jpeg', 0.92).split(',')[1]; }, i); fs.writeFileSync(path.join(dir, `${id}_${k}.jpg`), Buffer.from(d, 'base64')); console.log(id, k, Date.now() - t0, 'ms'); } }
await keep(HERE, S.page, secs); fs.rmSync(path.join(HERE, `dev/s-audit-${process.pid}`), { recursive: true, force: true }); fs.rmSync(path.join(HERE, `out/store/index-audit-${process.pid}.json`), { force: true }); await S.close(); process.exit(0);
