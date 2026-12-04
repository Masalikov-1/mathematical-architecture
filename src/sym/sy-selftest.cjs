/* Rangkaian validasi mesin simetri (peramban dan node). run(SY) → [{sub, name, ok, n, detail}].
   Struktur grup hingga, karakter, Clifford, dan Model Standar adalah perhitungan eksak (tuntas atau rasional); exp, BCH, integrator, dan
   kuadratur adalah bukti numerik dengan toleransi yang disebut di setiap pemeriksaan. */
(function (root) {
'use strict';
function run(SY) {
  const out = [], has = { lie: !!SY.cexpm, rep: !!SY.irreps, cliff: !!SY.cliff, mech: !!SY.lagrangian, rel: !!SY.boost, qm: !!SY.qubit, gauge: !!SY.lattice };
  const need = { '5.2': 'lie', '5.3': 'rep', '5.4': 'cliff', '5.5': 'mech', '5.6': 'mech', '5.7': 'rel', '5.8': 'qm', '5.9': 'gauge', '5.10': 'gauge' };
  const check = (sub, name, fn) => { const req = need[sub]; if (req && !has[req]) return; let n = 0, detail = ''; try { const r = fn(() => n++); if (r) detail = r; } catch (e) { detail = 'galat: ' + e.message; } out.push({ sub: sub, name: name, ok: !detail, n: n, detail: detail }); };
  const close = (a, b, t) => Math.abs(a - b) <= t * Math.max(1, Math.abs(a), Math.abs(b));
  const G = {}; const g = id => G[id] || (G[id] = SY.build(id));

  check('5.1', 'Aksioma grup tuntas untuk seluruh katalog; ℤ₅ terhadap perkalian gagal; uji sampel tidak membuktikan (a+b+ab di ℝ)', tick => {
    for (const id of Object.keys(SY.GCAT)) { tick(); const G0 = g(id), c = SY.checkTable(G0.n, (i, j) => G0.tab[i * G0.n + j]); if (!c.group) return id; }
    tick(); const m = SY.checkTable(5, (a, b) => (a * b) % 5); if (m.group || m.inverse !== 0) return 'ℤ₅ kali';
    tick(); const s = SY.sampleAxioms('a+b+a*b', '0', '-a/(1+a)', 'R', 300, 3); if (!s.passed) return 'sampel seharusnya lulus';
    tick(); const op = (a, b) => a + b + a * b; for (const b of [-3, 0.5, 7]) if (op(-1, b) !== -1) return 'a = −1 menyerap'; /* −1 tak punya invers: kontra-contoh eksak */
    tick(); if (SY.sampleAxioms('a-b', '0', 'a', 'Z', 200, 3).passed) return 'pengurangan bukan asosiatif';
  });
  check('5.1', 'Kelas konjugasi, persamaan kelas, Lagrange, banyak subgrup (S₃ 6, S₄ 30, A₄ 10, D₄ 10, Q₈ 6, A₅ 59); A₄ tanpa subgrup orde 6', tick => {
    const want = { S3: [3, 6], S4: [5, 30], A4: [4, 10], Q8: [5, 6], A5: [5, 59] }, D4 = SY.Dn(4);
    for (const id in want) { tick(); const G0 = g(id), cl = SY.classes(G0), subs = SY.allSubgroups(G0); if (cl.length !== want[id][0] || subs.length !== want[id][1]) return id + ' ' + cl.length + '/' + subs.length;
      if (cl.reduce((s, c) => s + c.length, 0) !== G0.n || cl.some(c => G0.n % c.length)) return 'persamaan kelas ' + id; if (subs.some(H => G0.n % H.length || !SY.isSubgroup(G0, H))) return 'Lagrange ' + id; }
    tick(); if (SY.allSubgroups(D4).length !== 10) return 'D₄'; tick(); if (SY.allSubgroups(g('A4')).some(H => H.length === 6)) return 'A₄ orde 6';
  });
  check('5.1', 'Subgrup normal dan kuosien: S₄/V₄ ≅ S₃, koset tidak terdefinisi untuk subgrup tak normal; homomorfisme sign dan teorema isomorfisme pertama', tick => {
    const S4 = g('S4'), V = SY.allSubgroups(S4).filter(H => H.length === 4 && SY.isNormal(S4, H)); tick(); if (V.length !== 1) return 'V₄ normal tunggal';
    const Q = SY.quotient(S4, V[0]); tick(); if (Q.n !== 6 || !SY.isomorphism(Q, g('S3'))) return 'S₄/V₄';
    tick(); const H = SY.genSub(S4, [S4.el.findIndex(p => SY.cycleName(p) === '(1 2)')]); let threw = false; try { SY.quotient(S4, H); } catch (e) { threw = true; } if (!threw) return 'tak normal';
    tick(); const Z2 = SY.Zn(2), f = S4.el.map(p => SY.parity(p)), r = SY.checkHom(S4, Z2, f); if (!r.ok || r.ker.length !== 12 || !r.firstIso) return 'sign';
  });
  check('5.1', 'Aksi dan orbit–stabilizer pada kubus; Burnside = enumerasi (muka kubus 3 warna: 57; kalung D₆ 2 warna: 13)', tick => {
    const O = g('O'); for (const k of ['V', 'E', 'F']) { const A = SY.coordAction(O, SY.CUBE[k]); for (let x = 0; x < A.pts.length; x++) { tick(); if (SY.orbit(A, x).length * SY.stabilizer(A, x).length !== O.n) return 'orbit-stab ' + k; } }
    tick(); const F = SY.coordAction(O, SY.CUBE.F); if (SY.burnside(F, 3).count !== 57 || SY.countColorOrbits(F, 3) !== 57) return 'kubus';
    tick(); const D = SY.permAction(SY.Dn(6)); if (SY.burnside(D, 2).count !== 13 || SY.countColorOrbits(D, 2) !== 13) return 'kalung';
  });
  check('5.1', 'Isomorfisme (peta eksplisit) dan non-isomorfisme (pencarian tuntas); semilangsung, ekstensi tak terpecah, terselesaikan, sederhana', tick => {
    const yes = [['S4', 'O'], ['A4', 'T'], ['Td', 'S4']]; for (const [a, b] of yes) { tick(); if (!SY.isomorphism(g(a), g(b))) return a + '≇' + b; }
    tick(); if (!SY.isomorphism(SY.semidirect(3, 2, 2), g('S3'))) return 'ℤ₃⋊ℤ₂';
    tick(); if (SY.isomorphism(g('Q8'), SY.Dn(4)) || SY.isomorphism(g('Z3Z4'), SY.Dn(6)) || SY.isomorphism(g('Z3Z4'), g('A4'))) return 'non-iso';
    tick(); const Q8 = g('Q8'); if (SY.complement(Q8, SY.genSub(Q8, [Q8.names.indexOf('i')]))) return 'Q₈ terpecah?';
    tick(); const D4 = SY.Dn(4); if (!SY.complement(D4, SY.genSub(D4, [D4.gens[0]]))) return 'D₄';
    tick(); if (!SY.derivedSeries(g('S4')).solvable || SY.derivedSeries(g('A5')).solvable || !SY.isSimple(g('A5')) || SY.isSimple(g('A4'))) return 'solv/sederhana';
  });

  return out;
}
const api = { run: run };
if (typeof module === 'object' && module.exports) module.exports = api; else root.SYSelfTest = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
