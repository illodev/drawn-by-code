// The film at another size than the one it was looked at: a frame of every shot, painted at that size, and how long a frame takes once the shot is warm.
//   node tools/atsize.mjs [--size 1920] [--only B01,C12] [--at 0.55]        → out/atsize/<shot>.jpg, one line a shot
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openScene, parseArgs } from '../../../engine/browser.mjs';
import { sections, page } from './pages.mjs';
const HERE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), { opt } = parseArgs(process.argv.slice(2), []), dir = path.join(HERE, 'out/atsize'); fs.mkdirSync(dir, { recursive: true });
const only = opt.only ? String(opt.only).split(',') : null, k = Number(opt.at ?? 0.55), list = JSON.parse(fs.readFileSync(path.join(HERE, 'out/shots.json'), 'utf8')).filter(([id]) => !only || only.includes(id));
// a page for every four shots: a page of the whole film at this size does not fit in memory
for (let j = 0; j < list.length; j += 4) {
    const four = list.slice(j, j + 4), S = await openScene(page(HERE, sections(HERE, four.map((q) => q[0])), `atsize-${process.pid}`), { size: Number(opt.size ?? 1920) }); await S.page.evaluate(() => { globalThis.CLEAN = true; });
    for (const [id, a, b] of four) { const i = Math.round((a + (b - a) * k) * 24), ms = []; let d; for (const f of [i - 2, i - 1, i]) { const t = Date.now(); d = await S.page.evaluate((f) => { window.renderFrame(f); return document.getElementById('c').toDataURL('image/jpeg', 0.95).split(',')[1]; }, f); ms.push(Date.now() - t); } fs.writeFileSync(path.join(dir, `${id}.jpg`), Buffer.from(d, 'base64')); console.log(id, i, Math.round((b - a) * 24), ms.join(' ')); }
    await S.close(); if (S.errors.length) console.log('errors', [...new Set(S.errors)].slice(0, 3).join(' | '));
}
