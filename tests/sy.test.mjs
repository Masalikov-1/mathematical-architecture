// Validasi mesin simetri, representasi, dan fisika matematis (Fase 5). Jalankan: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const dir = new URL('../src/sym/', import.meta.url).pathname;
const mod = ['sy-gauge.cjs', 'sy-qm.cjs', 'sy-rel.cjs', 'sy-mech.cjs', 'sy-cliff.cjs', 'sy-rep.cjs', 'sy-lie.cjs', 'sy-grp.cjs'].find(f => fs.existsSync(dir + f));
const SY = require(dir + mod);
const ST = require(dir + 'sy-selftest.cjs');
for (const r of ST.run(SY)) test(r.sub + ' ' + r.name + ' (' + r.n + ' kasus)', () => assert.ok(r.ok, r.detail));
test('5.1 Tabel bukan grup: saksi kegagalan dilaporkan, bukan diperbaiki diam-diam', () => {
  const c = SY.checkTable(4, (a, b) => (a * b) % 4);
  assert.equal(c.group, false); assert.equal(c.inverse, 0);
  assert.throws(() => SY.semidirect(5, 2, 3), /r\^m/);
});
