// A page that loads only what some shots need: the sections that draw them and, of the paintings kept on disk, those that
// today's code asks for. (The whole film's page opened six thousand kept pictures, most of them of old versions: minutes before the first frame.)
import fs from 'node:fs';
import path from 'node:path';
export const WITH = { a1: [], a2: ['a1'], b1: ['a1', 'b3'], b2: ['a1', 'b1', 'b3'], b3: ['a1'], c1: ['b1', 'a1'], c2: ['a1'], c3: ['a1'] };   // what each section borrows through Film.shared
const PAINT = { a: 'gouache', b: 'deco', c: 'cel' };
const draws = (src, id) => new RegExp(`(add|shot)\\('${id}'`).test(src);
// the sections of a list of shots: who draws them, who draws the shots those files name, and what they borrow from
export function sections(HERE, ids) {
    const dir = path.join(HERE, 'film'), film = Object.fromEntries(fs.readdirSync(dir).filter((f) => f.endsWith('.js')).map((f) => [f.slice(0, -3), fs.readFileSync(path.join(dir, f), 'utf8')])), own = new Set(), out = new Set();
    for (const [f, src] of Object.entries(film)) if (ids.some((id) => draws(src, id))) own.add(f);
    for (const f of own) { out.add(f); for (const w of WITH[f] ?? []) out.add(w); for (const [g, q] of Object.entries(film)) if (g !== f && [...film[f].matchAll(/'([ABC]\d\d)'/g)].some((m) => draws(q, m[1]))) out.add(g); }
    return [...out].sort();
}
const read = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return {}; } }, put = (f, d) => { const t = `${f}.${process.pid}`; fs.writeFileSync(t, JSON.stringify(d)); fs.renameSync(t, f); };
// names a page asked for lately: everything in the last two hours of work on it (not of the clock: a session may sleep)
const recent = (u) => { const m = Math.max(0, ...Object.values(u)); return Object.keys(u).filter((k) => u[k] > m - 2 * 3600e3); };
export function page(HERE, secs, name) {
    const store = path.join(HERE, 'out/store'), dir = path.join(HERE, `dev/s-${name}`); fs.mkdirSync(dir, { recursive: true }); fs.mkdirSync(store, { recursive: true });
    const from = fs.readdirSync(store).map((f) => /^used-(.*)\.json$/.exec(f)?.[1]).filter((n) => n && (secs.includes(n) || secs.some((s) => n === `film-${s}`))), names = new Set(from.flatMap((n) => recent(read(path.join(store, `used-${n}.json`)))).filter((k) => fs.existsSync(path.join(store, k + '.png'))));
    const index = `index-${name}.json`; put(path.join(store, index), [...names]);
    const scopes = [...new Set(['deco', ...secs.map((s) => PAINT[s[0]]), ...secs])], scene = path.join(dir, `scene.js`);
    const text = fs.readFileSync(path.join(HERE, 'scene.js'), 'utf8').replace(/'film\/a1\.js'.*?'film\/c3\.js'/, secs.map((s) => `'film/${s}.js'`).join(', ')).replace(/Cast\.start\(env, \[.*?\]\)/, `Cast.start(env, ${JSON.stringify(scopes)}, '${index}')`);
    const t = `${scene}.${process.pid}`; fs.writeFileSync(t, text); fs.renameSync(t, scene); return scene;
}
// what the page painted for the first time goes to disk, and what it asked for is written down for the next one
export async function keep(HERE, P, secs) {
    const store = path.join(HERE, 'out/store');
    for (;;) { const q = await P.evaluate(() => { const e = [...Store.fresh].slice(0, 4); for (const [k] of e) Store.fresh.delete(k); return e.map(([k, c]) => [k, c.toDataURL ? c.toDataURL('image/png').split(',')[1] : null]); }); if (!q.length) break; for (const [k, d] of q) if (d) { const t = path.join(store, `.${process.pid}`); fs.writeFileSync(t, Buffer.from(d, 'base64')); fs.renameSync(t, path.join(store, k + '.png')); } }
    const used = await P.evaluate(() => [...Store.used]), f = path.join(store, `used-film-${secs[secs.length - 1]}.json`), u = read(f), now = Date.now(); for (const n of used) u[n] = now; put(f, u);
}
