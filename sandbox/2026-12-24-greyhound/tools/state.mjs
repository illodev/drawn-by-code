// State carried between frames: in every shot a frame is painted, then the frame before it, the first
// frame of another shot, and the frame again. A scene that keeps something paints it differently.
//   node tools/state.mjs [--only B01,C12] [--at 0.6] [--size 480]        → the shots where it differs, and by how much
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openScene, parseArgs } from '../../../engine/browser.mjs';
import { sections, page } from './pages.mjs';
const HERE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), { opt } = parseArgs(process.argv.slice(2), []);
const list = JSON.parse(fs.readFileSync(path.join(HERE, 'out/shots.json'), 'utf8')).map(([id, a, b]) => ({ id, a, b })), only = opt.only ? String(opt.only).split(',') : null, k = Number(opt.at ?? 0.6);
// with --only, a page of those shots alone (and the shots painted in between are the others of the list)
const pool = only ? list.filter((q) => only.includes(q.id)) : list, S = await openScene(only ? page(HERE, sections(HERE, only), `state-${process.pid}`) : path.join(HERE, 'scene.js'), { size: Number(opt.size ?? 480) }), bad = [];
const paint = (i) => S.page.evaluate((i) => { window.renderFrame(i); }, i);
const keep = () => S.page.evaluate(() => { const c = document.getElementById('c'); window.KEPT = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; });
const differ = () => S.page.evaluate(() => { const c = document.getElementById('c'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0, m = 0; for (let i = 0; i < d.length; i += 4) { const e = Math.max(Math.abs(d[i] - KEPT[i]), Math.abs(d[i + 1] - KEPT[i + 1]), Math.abs(d[i + 2] - KEPT[i + 2])); if (e > 1) n++; m = Math.max(m, e); } return [n / (d.length / 4), m]; });
for (const [j, s] of list.entries()) {
    if (only && !only.includes(s.id)) continue;
    const i = Math.round((s.a + (s.b - s.a) * k) * 24), o = pool.length > 1 ? pool[(pool.indexOf(s) + 1 + (only ? 0 : 6)) % pool.length] : s;
    await paint(i); await keep(); await paint(Math.max(0, i - 1)); await paint(Math.ceil(o.a * 24 + 1)); await paint(i);
    const [n, m] = await differ(); if (n > 0) bad.push(s.id); console.log(s.id, (i / 24).toFixed(2), n > 0 ? `DIFFERS on ${(100 * n).toFixed(2)} % of the picture, at most ${m}` : 'same');
}
console.log(bad.length ? `STATE CARRIED in ${bad.join(', ')}` : 'no state carried between frames'); await S.close(); if (only) { fs.rmSync(path.join(HERE, `dev/s-state-${process.pid}`), { recursive: true, force: true }); fs.rmSync(path.join(HERE, `out/store/index-state-${process.pid}.json`), { force: true }); } process.exit(bad.length ? 1 : 0);
