// Validasi mesin topologi aljabar (Fase 4). Jalankan: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const dir = new URL('../src/topo/', import.meta.url).pathname;
const mod = ['tp-inv.cjs', 'tp-geo.cjs', 'tp-core.cjs'].find(f => fs.existsSync(dir + f));
const TP = require(dir + mod);
const ST = require(dir + 'tp-selftest.cjs');
for (const r of ST.run(TP)) test(r.sub + ' ' + r.name + ' (' + r.n + ' kasus)', () => assert.ok(r.ok, r.detail));
test('4.4 SNF: faktor invarian saling membagi dan contoh baku', () => {
  assert.deepEqual(TP.snf([[2, 4, 4], [-6, 6, 12], [10, -4, -16]]), [2, 6, 12]);
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed % 7 - 3; };
  for (let t = 0; t < 30; t++) { const M = Array.from({ length: 4 }, () => Array.from({ length: 5 }, rnd)), D = TP.snf(M);
    for (let i = 1; i < D.length; i++) assert.equal(D[i] % D[i - 1], 0, 'd_i | d_{i+1}'); }
});
test('4.1 Kompleks: simpleks dengan verteks berulang ditolak, bukan diperbaiki diam-diam', () => {
  assert.throws(() => TP.complex([[0, 1, 1]]), /berulang/);
});
