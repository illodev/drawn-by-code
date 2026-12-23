// Loads the film in node, without a browser: the meshes, the score and the sections are plain
// code; only the renderer needs WebGL. load() is the whole film, load(['haul1']) the base and
// those sections, load([]) the base alone. Returns { EarlyCG, Tris, Folk, Plaza, Score, Film, … }.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
export const X = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
export const ROOT = path.join(X, '..', '..');
const read = (f) => fs.readFileSync(f, 'utf8');
export function files() { return new Function('Motion', read(path.join(X, 'files.js')) + ';return { FILM_DIR, FILM_BASE, FILM_SEGMENTS };')(); }
export function load(only) {
    const F = files(), list = [path.join(ROOT, 'styles/early-cg/early-cg.js'), ...F.FILM_BASE.map((f) => path.join(X, f)), ...(only ?? F.FILM_SEGMENTS).map((f) => path.join(X, f.startsWith('segments/') ? f : `segments/${f}.js`))].filter((f) => fs.existsSync(f));
    const src = list.map((f) => `//# ${path.relative(X, f)}\n` + read(f)).join('\n;\n');
    const ctx = new Proxy({}, { get: (_, k) => (k === 'measureText' ? () => ({ width: 100 }) : k === 'canvas' ? {} : () => {}), set: () => true });
    const doc = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx }) };
    const names = ['EarlyCG', 'Song', 'Tris', 'Folk', 'Gang', 'Plaza', 'Score', 'Look', 'Film', 'Marks', 'Moves', 'Purl', 'Splice', 'Chip', 'Props', 'Ball', 'Haul'];
    return new Function('document', src + `;return { ${names.map((n) => `${n}: typeof ${n} === 'undefined' ? null : ${n}`).join(', ')} };`)(doc);
}
export const env = { px: [1440, 1080], W: 1440, H: 1080, k: 1, state: {} };
