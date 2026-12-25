// The rig's files in node: they are plain scripts (one global each), so they run in this scope.
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url';
const HERE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export function rig(files, extra = {}) {
    const names = files.map((f) => { const b = path.basename(f, '.js'); return { galga: 'Galga', dog: 'Rig' }[b] ?? b[0].toUpperCase() + b.slice(1); });
    const ctx = vm.createContext({ console, ...extra }), src = files.map((f) => fs.readFileSync(path.join(HERE, f), 'utf8')).join('\n');
    vm.runInContext(src + ';\n' + names.map((n) => `globalThis.${n} = ${n};`).join(''), ctx, { filename: files.join('+') });
    return ctx;
}
export { HERE };
