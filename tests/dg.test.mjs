// Validasi mesin geometri diferensial (Fase 3). Jalankan: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const dir = new URL('../src/diff/', import.meta.url).pathname;
/* muat modul DG paling lengkap yang tersedia (halaman dibangun bertahap per subfase) */
const mod = ['dg-inv.cjs', 'dg-struct.cjs', 'dg-forms.cjs', 'dg-core.cjs'].find(f => fs.existsSync(dir + f));
const DG = require(dir + mod);
const ST = require(dir + 'dg-selftest.cjs');

for (const r of ST.run(DG)) test(r.sub + ' ' + r.name + ' (' + r.n + ' kasus)', () => assert.ok(r.ok, r.detail));

let seed = 99; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const R = (a, b) => a + (b - a) * rnd();
const close = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t * Math.max(1, Math.abs(a), Math.abs(b)), (m || '') + ` ${a} ≠ ${b}`);

test('3.1 Metrik singular dan titik di luar domain ditolak, bukan diganti', () => {
  assert.throws(() => DG.christoffel(DG.CH.sph, [0, 0.3]), /singular/);
  assert.throws(() => DG.curvature(DG.CH.disk, [Math.SQRT1_2, Math.SQRT1_2]));
  const c = DG.checkMetric([[1, 2], [2, 4]]); assert.equal(c.z, 1); assert.equal(c.ok, false);
  const a = DG.checkMetric([[1, 0.4], [0.1, 1]]); assert.equal(a.symmetric, false); assert.equal(a.ok, false);
  assert.equal(DG.checkMetric([[NaN, 0], [0, 1]]).ok, false);
});
test('3.1 Metrik kustom dari ekspresi: K untuk du² + f(u)² dv² sama dengan −f″/f', () => {
  for (const [f, fpp] of [['sin(u)', u => -Math.sin(u)], ['sinh(u)', u => Math.sinh(u)], ['u^2+1', () => 2], ['cosh(u)*exp(u/3)', u => Math.exp(u / 3) * (Math.cosh(u) + 2 / 3 * Math.sinh(u) + Math.cosh(u) / 9)]]) {
    const M = DG.metric({ coords: ['u', 'v'], g: [['1', '0'], ['0', '(' + f + ')^2']] });
    for (let k = 0; k < 10; k++) { const u = R(0.3, 2.5), F = DG.compile(f, ['u'])({ u: u }, DG.NUM); close(DG.curvature(M, [u, R(-1, 1)]).K, -fpp(u) / F, 1e-10, f); }
  }
});
test('3.5 Geodesik torus: energi kekal, dan Clairaut ρ cos ψ kekal pada permukaan putar', () => {
  const T = DG.CH.torus;
  for (let k = 0; k < 5; k++) {
    const x0 = [R(-3, 3), R(-3, 3)], g = T.g(x0), v0 = [R(-1, 1), R(-1, 1)], s = Math.sqrt(DG.gdot(g, v0, v0)), v = v0.map(z => z / s);
    const r = DG.geodesic('torus', x0, v, 8, 4000); assert.ok(r.drift < 1e-9, 'energi ' + r.drift);
    const clair = p => { const gg = T.g(p.x); return gg[1][1] * p.v[1]; }; // momentum sudut g_φφ φ̇ (simetri rotasi, Noether)
    close(clair(r.pts[0]), clair(r.pts[r.pts.length - 1]), 1e-9, 'Clairaut');
  }
});
test('3.5 Variasi kedua: ruas ekuator berpanjang Φ < π minimum lokal, Φ > π bukan', () => {
  const L = (Phi, e) => DG.quad(ph => { const s = Math.PI / Phi, th = Math.PI / 2 + e * Math.sin(s * ph), dth = e * s * Math.cos(s * ph); return Math.sqrt(dth * dth + Math.sin(th) ** 2); }, 0, Phi, 16, 16);
  assert.ok(L(2.5, 0.05) > L(2.5, 0) && L(2.5, -0.05) > L(2.5, 0));
  assert.ok(L(4.0, 0.05) < L(4.0, 0) && L(4.0, -0.05) < L(4.0, 0));
});
