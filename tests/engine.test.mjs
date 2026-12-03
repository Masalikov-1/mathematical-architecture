// Validasi matematis mesin laboratorium. Jalankan: npm test  (atau: node --test tests/)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const MX = require('../src/lab/engine.cjs');

let seed = 12345;
const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const R = (a, b) => a + (b - a) * rnd();
const randMat = (n, m) => Array.from({ length: n }, () => Array.from({ length: m }, () => R(-2, 2)));
const approx = (a, b, tol = 1e-9, msg) => assert.ok(MX.close(a, b, tol), (msg || '') + ` ${a} ≠ ${b}`);
const matApprox = (A, B, tol = 1e-9, msg) => assert.ok(MX.matClose(A, B, tol), (msg || 'matriks berbeda') + '\n' + JSON.stringify(A) + '\n' + JSON.stringify(B));

/* parameter acak yang sah untuk tiap grup */
function randParams(id) {
  const g = MX.G[id], p = MX.defaults(id);
  for (const s of g.params) {
    if (s.type === 'bool') p[s.k] = rnd() < 0.5;
    else if (s.type === 'rmode') p[s.k] = ['aa', 'eu', 'q'][Math.floor(rnd() * 3)];
    else if (s.type === 'matrix') p[s.k] = randMat(s.rows, s.cols);
    else p[s.k] = R(s.min, s.max);
  }
  if (id === 'SL3') { const d = MX.det(p.A); p.A = MX.scal(p.A, 1 / Math.cbrt(d)); }
  return p;
}
const ALL = MX.GROUPS2.concat(MX.GROUPS3);

test('perkalian matriks: asosiatif, identitas, invers, det multiplikatif', () => {
  for (let k = 0; k < 50; k++) {
    const A = randMat(3, 3), B = randMat(3, 3), C = randMat(3, 3);
    matApprox(MX.mul(MX.mul(A, B), C), MX.mul(A, MX.mul(B, C)));
    matApprox(MX.mul(A, MX.eye(3)), A); matApprox(MX.mul(MX.eye(3), A), A);
    const Ai = MX.inv(A); matApprox(MX.mul(A, Ai), MX.eye(3), 1e-8); matApprox(MX.mul(Ai, A), MX.eye(3), 1e-8);
    approx(MX.det(MX.mul(A, B)), MX.det(A) * MX.det(B), 1e-8);
  }
  assert.throws(() => MX.mul([[1, 2]], [[1, 2]]), /dimensi/);
});

test('matriks singular dideteksi; invers ditolak, bukan diganti', () => {
  const S = [[1, 2], [0.5, 1]];
  assert.equal(MX.rank(S), 1); assert.equal(MX.inv(S), null); assert.ok(MX.isSingular(S));
  assert.equal(MX.rank([[1e-12, 0], [0, 1e-12]]), 2, 'rank memakai toleransi relatif terhadap skala');
  assert.equal(MX.rank([[1, 0, 0], [0, 1, 0], [1, 1, 0]]), 2);
});

test('setiap grup: unsur bawaan sah, anggota grupnya sendiri', () => {
  for (const id of ALL) {
    const r = MX.build(id, MX.defaults(id)); assert.ok(r.ok, id + ': ' + r.why);
    assert.ok(MX.classify(r.M, MX.G[id].dim).groups.includes(id), id + ' tidak dikenali sebagai anggota dirinya');
  }
});

test('identitas: matriks I anggota semua grup, dan parameter nol memberi I', () => {
  for (const n of [2, 3]) { const c = MX.classify(MX.eye(n + 1), n); for (const id of (n === 2 ? MX.GROUPS2 : MX.GROUPS3)) assert.ok(c.groups.includes(id), id); }
  const z = { th: 0, tx: 0, ty: 0, refl: false };
  matApprox(MX.build('SE2', z).M, MX.eye(3)); matApprox(MX.build('E2', z).M, MX.eye(3));
  matApprox(MX.build('SL2', { th: 0, s: 1, k: 0 }).M, MX.eye(3));
  matApprox(MX.build('SO3', { rmode: 'aa', az: 0, el: 0, th: 0 }).M, MX.eye(4));
});

test('ketertutupan, invers, dan batasan determinan (200 unsur acak per grup)', () => {
  for (const id of ALL) {
    const n = MX.G[id].dim;
    for (let k = 0; k < 200; k++) {
      const a = MX.build(id, randParams(id)), b = MX.build(id, randParams(id));
      assert.ok(a.ok && b.ok, id + ' unsur acak tidak sah');
      const ab = MX.mul(a.M, b.M); assert.ok(MX.classify(ab, n).groups.includes(id), id + ': hasil kali keluar dari grup');
      const ai = MX.inv(a.M); assert.ok(ai, id + ': tidak invertibel');
      assert.ok(MX.classify(ai, n).groups.includes(id), id + ': invers keluar dari grup');
      matApprox(MX.mul(a.M, ai), MX.eye(n + 1), 1e-8);
      const c = MX.classify(a.M, n);
      if (/^SL|^SO|^SE/.test(id)) approx(c.detA, 1, 1e-9, id + ' det');
      if (/^E|^O/.test(id)) approx(Math.abs(c.detA), 1, 1e-9, id + ' |det|');
    }
  }
});

test('masukan tidak sah ditolak dengan alasan, tidak disubstitusi', () => {
  let r = MX.build('GL2', { A: [[1, 2], [0.5, 1]] }); assert.equal(r.ok, false); assert.match(r.why, /singular/);
  r = MX.build('Aff2', { Ab: [[2, 4, 0], [1, 2, 0]] }); assert.equal(r.ok, false);
  r = MX.build('SL3', { A: [[2, 0, 0], [0, 1, 0], [0, 0, 1]] }); assert.equal(r.ok, false); assert.match(r.why, /≠ 1/);
  r = MX.build('PGL3', { H: [[1, 0, 0], [0, 1, 0], [1, 0, 0]] }); assert.equal(r.ok, false);
  r = MX.build('SO3', { rmode: 'q', qw: 0, qx: 0, qy: 0, qz: 0 }); assert.equal(r.ok, false); assert.match(r.why, /nol/);
  r = MX.build('GL3', { A: [[1, NaN, 0], [0, 1, 0], [0, 0, 1]] }); assert.equal(r.ok, false);
  assert.equal(MX.classify([[1, 0, 0], [0, 0, 0], [0, 0, 1]], 2).invertible, false);
});

test('kesetaraan proyektif: H dan λH bertindak sama', () => {
  for (let k = 0; k < 50; k++) {
    const H = randMat(3, 3), lam = R(-3, 3) || 1.5;
    assert.ok(MX.projEqual(MX.scal(H, lam), H)); assert.ok(!MX.projEqual(MX.add(H, [[0, 0, 0], [0, 0.01, 0], [0, 0, 0]]), H));
    const p = [R(-1, 1), R(-1, 1)]; const a = MX.applyH(H, p), b = MX.applyH(MX.scal(H, lam), p);
    if (!a.inf) { approx(a.p[0], b.p[0], 1e-8); approx(a.p[1], b.p[1], 1e-8); }
    matApprox(MX.projNormalize(H), MX.projNormalize(MX.scal(H, lam)), 1e-9);
  }
});

test('titik di tak hingga: w = 0 dikenali, bukan dibagi', () => {
  const H = [[1, 0, 0], [0, 1, 0], [1, 0, 1]];
  const f = MX.applyH(H, [-1, 0.3]); assert.equal(f.inf, true); assert.deepEqual(f.dir.map(v => +v.toFixed(12)), [-1, 0.3]);
  assert.equal(MX.applyH(H, [0.5, 0]).inf, false);
});

test('cross-ratio: invarian di bawah PGL(3,ℝ), termasuk saat satu titik ke tak hingga', () => {
  for (let k = 0; k < 200; k++) {
    const U = [R(-1, 1), R(-1, 1)], V = [R(-1, 1), R(-1, 1)]; const ts = [0, R(0.1, 0.3), R(0.4, 0.6), R(0.7, 1)];
    const pts = ts.map(t => [U[0] + t * (V[0] - U[0]), U[1] + t * (V[1] - U[1])]);
    const cr0 = MX.crossRatio1(...ts); approx(MX.crossRatioH(...pts.map(MX.toH)), cr0, 1e-8);
    const H = randMat(3, 3); approx(MX.crossRatioH(...pts.map(p => MX.mv(H, MX.toH(p)))), cr0, 1e-6);
  }
  const pts = [[0, 0], [1, 0], [2, 0], [3, 0]]; const H = [[1, 0, 0], [0, 1, 0], [-1, 0, 1]];
  assert.equal(MX.applyH(H, pts[1]).inf, true);
  approx(MX.crossRatioH(...pts.map(p => MX.mv(H, MX.toH(p)))), 4 / 3, 1e-12);
  assert.throws(() => MX.crossRatioH(...[[0, 0], [0, 0], [2, 0], [3, 0]].map(MX.toH)), /berimpit/);
});

test('kuaternion: normalisasi, rotasi = matriks, q dan −q sama, homomorfisme', () => {
  for (let k = 0; k < 200; k++) {
    const raw = [R(-1, 1), R(-1, 1), R(-1, 1), R(-1, 1)]; const n = MX.qnormalize(raw); assert.ok(n.ok); approx(MX.qnorm(n.q), 1);
    const q = n.q, v = [R(-1, 1), R(-1, 1), R(-1, 1)], Rq = MX.q2R(q);
    assert.ok(MX.isRotation(Rq)); const a = MX.qrot(q, v), b = MX.mv(Rq, v); a.forEach((x, i) => approx(x, b[i], 1e-9));
    matApprox(MX.q2R(q.map(x => -x)), Rq);
    const p = MX.qnormalize([R(-1, 1), R(-1, 1), R(-1, 1), R(-1, 1)]).q;
    matApprox(MX.q2R(MX.qmul(p, q)), MX.mul(MX.q2R(p), Rq), 1e-9);
    const back = MX.R2q(Rq); assert.ok(MX.matClose([back], [q]) || MX.matClose([back], [q.map(x => -x)]), 'R2q gagal');
    const U = MX.q2U(q); const y = MX.su2Act(U, v); y.forEach((x, i) => approx(x, b[i], 1e-9));
  }
  assert.equal(MX.qnormalize([0, 0, 0, 0]).ok, false);
  const q360 = MX.axisAngleQ([0, 0, 1], 2 * Math.PI); approx(q360[0], -1); matApprox(MX.q2R(q360), MX.eye(3));
  const q720 = MX.axisAngleQ([0, 0, 1], 4 * Math.PI); approx(q720[0], 1);
  assert.notDeepEqual(MX.qmul([0, 1, 0, 0], [0, 0, 1, 0]), MX.qmul([0, 0, 1, 0], [0, 1, 0, 0]), 'ij ≠ ji');
  assert.deepEqual(MX.qmul([0, 1, 0, 0], [0, 0, 1, 0]), [0, 0, 0, 1], 'ij = k');
});

test('sudut Euler: pulang-pergi dan gimbal lock', () => {
  for (let k = 0; k < 100; k++) {
    const ps = R(-3, 3), th = R(-1.4, 1.4), ph = R(-3, 3); const e = MX.R2euler(MX.eulerZYX(ps, th, ph));
    matApprox(MX.eulerZYX(e.psi, e.theta, e.phi), MX.eulerZYX(ps, th, ph), 1e-9);
  }
  const a = MX.eulerZYX(0.9, Math.PI / 2, 0.3), b = MX.eulerZYX(0.6, Math.PI / 2, 0);
  matApprox(a, b, 1e-12, 'pada pitch 90° hanya ψ − φ yang berpengaruh');
  assert.equal(MX.R2euler(a).gimbal, true);
});

test('hukum transformasi tensor (perubahan koordinat pasif x′ = Ax)', () => {
  for (let k = 0; k < 100; k++) {
    const A = randMat(2, 2), Ai = MX.inv(A), v = [R(-1, 1), R(-1, 1)], al = [R(-1, 1), R(-1, 1)];
    const g = [[2, 0.3], [0.3, 1]], S = randMat(2, 2), L = randMat(2, 2);
    const v2 = MX.mv(A, v), al2 = MX.mv(MX.tr(Ai), al), g2 = MX.mul(MX.mul(MX.tr(Ai), g), Ai);
    approx(MX.dot(al2, v2), MX.dot(al, v), 1e-9, 'α(v)');
    approx(MX.dot(v2, MX.mv(g2, v2)), MX.dot(v, MX.mv(g, v)), 1e-9, 'g(v,v)');
    const S2 = MX.mul(MX.mul(A, S), MX.tr(A)); const viaRho = MX.mv(MX.kron(A, A), MX.vecRows(S));
    viaRho.forEach((x, i) => approx(x, MX.vecRows(S2)[i], 1e-9, 'ρ(A) = A⊗A'));
    const L2 = MX.mul(MX.mul(A, L), Ai); approx(L2[0][0] + L2[1][1], L[0][0] + L[1][1], 1e-9, 'tr'); approx(MX.det(L2), MX.det(L), 1e-9, 'det');
    const ginv2 = MX.inv(g2); matApprox(ginv2, MX.mul(MX.mul(A, MX.inv(g)), MX.tr(A)), 1e-8, 'gⁱʲ kontravarian');
  }
});

test('mesin invarian: sifat yang dijamin teorema tidak pernah berubah (2D dan 3D, unsur acak)', () => {
  for (const [objs, groups, n] of [[MX.OBJ2, MX.GROUPS2, 2], [MX.OBJ3, MX.GROUPS3, 3]]) {
    for (const oid in objs) {
      const obj = objs[oid]; const kinds = obj.kinds || [undefined];
      for (const kind of kinds) for (const id of groups) for (let k = 0; k < 15; k++) {
        const r = MX.build(id, k === 0 ? MX.defaults(id) : randParams(id)); if (!r.ok) continue;
        const rows = MX.inspect(obj, obj.ctrl, r.M, n, id, kind);
        for (const row of rows) assert.notEqual(row.verdict, 'inconsistent', `${oid}/${id}/${row.label}: dijamin tetapi berubah (${JSON.stringify(row.orig.v)} → ${JSON.stringify(row.trans.v)})`);
      }
    }
  }
});

test('mesin invarian: sifat yang tidak dijamin memang berubah pada unsur generik', () => {
  const r = MX.build('Aff2', MX.defaults('Aff2')); const rows = MX.inspect(MX.OBJ2.tri, MX.OBJ2.tri.ctrl, r.M, 2, 'Aff2');
  const by = k => rows.find(x => x.key === k);
  assert.equal(by('dist').verdict, 'changed'); assert.equal(by('angle').verdict, 'changed'); assert.equal(by('areaRatio').verdict, 'invariant'); assert.equal(by('affComb').verdict, 'invariant');
  const p = MX.build('PGL3', MX.defaults('PGL3')); const q = MX.inspect(MX.OBJ2.quad, MX.OBJ2.quad.ctrl, p.M, 2, 'PGL3');
  assert.equal(q.find(x => x.key === 'parallel').verdict, 'changed', 'proyektif merusak paralelisme');
});

test('kesamaan tampilan bulat tidak dianggap invarian', () => {
  const r = MX.build('Sim2', { s: 1.0000001, th: 0, refl: false, tx: 0, ty: 0 });
  const rows = MX.inspect(MX.OBJ2.tri, MX.OBJ2.tri.ctrl, r.M, 2, 'Sim2'); const d = rows.find(x => x.key === 'dist');
  assert.equal(d.orig.v.toFixed(3), d.trans.v.toFixed(3), 'tampilan 3 desimal sama'); assert.equal(d.num, 'diff'); assert.equal(d.verdict, 'changed');
});

test('unsur khusus: sama karena anggota subgrup, dibedakan dari invarian seluruh grup', () => {
  const r = MX.build('Aff2', { Ab: [[0, -1, 0.3], [1, 0, 0.1]] });
  const rows = MX.inspect(MX.OBJ2.tri, MX.OBJ2.tri.ctrl, r.M, 2, 'Aff2'); const d = rows.find(x => x.key === 'dist');
  assert.equal(d.thm, false); assert.equal(d.num, 'same'); assert.equal(d.verdict, 'element'); assert.ok(d.via.includes('SE2'));
});

test('konfigurasi merosot: titik ke tak hingga membuat sifat afin tak terdefinisi, cross-ratio tetap', () => {
  const obj = MX.OBJ2.line; const geo = obj.geo(obj.ctrl); const p2 = geo.P.P2;
  const H = [[1, 0, 0], [0, 1, 0], [-1 / p2[0], 0, 1]]; assert.equal(MX.applyH(H, p2).inf, true);
  const rows = MX.inspect(obj, obj.ctrl, H, 2, 'PGL3');
  assert.equal(rows.find(x => x.key === 'segRatio').num, 'undef'); assert.equal(rows.find(x => x.key === 'crossRatio').verdict, 'invariant');
  assert.equal(rows.find(x => x.key === 'collinear').verdict, 'invariant');
});

test('konik: lingkaran ke elips/parabola/hiperbola di bawah proyektif; signatur tetap', () => {
  const C = [[1, 0, 0], [0, 1, 0], [0, 0, -1]];
  for (const [p, type] of [[0.6, 'elips'], [1, 'parabola'], [1.6, 'hiperbola']]) {
    const H = [[1, 0, 0], [0, 1, 0], [p, 0, 1]], Hi = MX.inv(H); const C2 = MX.mul(MX.mul(MX.tr(Hi), C), Hi);
    const info = MX.conicInfo(C2); assert.equal(info.aff, type); assert.deepEqual(info.sig, [2, 1]);
  }
});

test('komposisi: g₁(g₂x) = (g₁g₂)x, tak komutatif untuk rotasi dan translasi', () => {
  const Rm = MX.build('SE2', { th: 40, tx: 0, ty: 0 }).M, T = MX.build('SE2', { th: 0, tx: 0.7, ty: -0.2 }).M; const x = [0.3, 0.8, 1];
  const a = MX.mv(Rm, MX.mv(T, x)), b = MX.mv(MX.mul(Rm, T), x); a.forEach((v, i) => approx(v, b[i]));
  assert.ok(MX.commutator(Rm, T) > 1e-3);
  const R1 = MX.build('SE2', { th: 25, tx: 0, ty: 0 }).M; assert.ok(MX.commutator(Rm, R1) < 1e-12, 'rotasi terhadap pusat sama komut');
  assert.ok(MX.commutator(MX.hom(MX.Rx(0.5), [0, 0, 0]), MX.hom(MX.Ry(0.7), [0, 0, 0])) > 1e-3, 'rotasi 3D sumbu berbeda tidak komut');
  matApprox(MX.inv(MX.mul(Rm, T)), MX.mul(MX.inv(T), MX.inv(Rm)), 1e-12, '(g₁g₂)⁻¹ = g₂⁻¹g₁⁻¹');
});

test('rangkaian validasi peramban (selftest.cjs) lulus di node', () => {
  const ST = require('../src/lab/selftest.cjs');
  for (const r of ST.run(MX)) assert.ok(r.ok, r.name + ': ' + r.detail);
});
