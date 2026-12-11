// Run from anywhere with Node. Load the same classic scripts as engine/player.html.
// This checks the edit and the run geometry without Chromium or private assets.
import { readFileSync } from 'node:fs';
import { runInThisContext } from 'node:vm';
import assert from 'node:assert/strict';

const root = new URL('../../../', import.meta.url);
const load = path => runInThisContext(readFileSync(new URL(path, root), 'utf8'), { filename: path });
load('engine/core.js');
load('sandbox/2026-12-06-i-ran/scene.js');
const scene = Motion.def;
for (const path of scene.uses) load(path);

const { film } = scene.setup();
const total = scene.fps * scene.duration;
assert.equal(total, 7304);
assert.equal(scene.fps, Song.FPS);
assert.equal(Board.state.label, false);
let cursor = 0;
for (const [a, b, name] of scene.shots) {
    assert.equal(a, cursor, 'Discontinuous cut at ' + name);
    assert.ok(b > a && a === Song.snap(a) && b === Song.snap(b), name);
    cursor = b;
}
assert.equal(cursor, scene.duration);
for (let frame = 0; frame < total; frame++) {
    const t = frame / scene.fps;
    const active = film.segAt(t);
    assert.notEqual(active, Stage.leader, 'Missing segment at ' + frame);
    assert.ok(!active.board, 'Pencil test at ' + frame);
    const actual = active.shots.filter(([a, b]) => t >= a - 1e-6 && t < b - 1e-6);
    assert.equal(actual.length, 1, 'Expected exactly one shot at ' + frame);
    assert.equal(actual[0][2], Motion.shotAt(scene.shots, t).name, 'Shot mismatch at ' + frame);
}
for (const [frame, name] of [[967, 'Headphones on'], [968, 'PLAY'], [3312, 'He rests'], [6445, 'He laughs'], [6722, 'The empty seat'], [7303, 'つづく']]) {
    assert.equal(Motion.shotAt(scene.shots, frame / scene.fps).name, name);
}
assert.deepEqual(Stride.stride(0), Stride.stride(1));
for (let i = 0; i <= 100; i++) {
    const step = Stride.stride(i / 100);
    assert.ok(Object.values(step).every(Number.isFinite));
    // The full cycle spans 4 metres. Allow 2 cm as the heel rolls forward.
    if (i <= 16) {
        const travel = (step.x - Stride.stride(0).x) * 1.74 / 400;
        assert.ok(Math.abs(travel - 4 * i / 100) < 0.02);
    }
}
// Catch stale manifests in the labelled review cut.
load('sandbox/2026-12-06-i-ran/dev/introb/scene.js');
assert.deepEqual(Motion.def.uses, scene.uses);
assert.equal(Motion.def.duration, scene.duration);
assert.equal(Motion.def.fps, scene.fps);
console.log(scene.shots.length + ' shots, ' + total + ' frames at ' + scene.fps + ' fps.');
