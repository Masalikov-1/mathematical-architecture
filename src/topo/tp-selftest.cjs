/* Rangkaian validasi mesin topologi (peramban dan node). run(TP) → [{sub, name, ok, n, detail}].
   Hasil topologi kombinatorik adalah perhitungan eksak; kuadratur dan ODE adalah bukti numerik untuk teorema yang disebut. */
(function (root) {
'use strict';
function run(TP) {
  const out = [], has = { geo: !!TP.gaussBonnet, inv: !!TP.compare };
  const need = { '4.3': 'geo', '4.6': 'geo', '4.7': 'geo', '4.8': 'geo', '4.9': 'inv' };
  const check = (sub, name, fn, req) => { req = req || need[sub]; if (req && !has[req]) return; let n = 0, detail = ''; try { const r = fn(() => n++); if (r) detail = r; } catch (e) { detail = 'galat: ' + e.message; } out.push({ sub: sub, name: name, ok: !detail, n: n, detail: detail }); };
  const close = (a, b, t) => Math.abs(a - b) <= t * Math.max(1, Math.abs(a), Math.abs(b));
  const ids = Object.keys(TP.CAT).filter(id => TP.CAT[id].K);

  check('4.1', 'Aksioma topologi, interior/closure/batas, pemisahan, kontinuitas pada ruang hingga', tick => {
    const F = TP.FINITE, top = id => TP.generate(F[id].n, F[id].fam);
    tick(); if (!TP.topoCheck(3, F.diskret.fam.concat([0, 7])).ok) return 'diskret';
    tick(); const b = TP.topoCheck(3, [0, 1, 2, 7]); if (b.ok || !b.missing.some(m => m.kind === 'gabungan' && m.r === 3)) return 'gabungan {0}∪{1} hilang harus terdeteksi';
    tick(); const S = top('sierpinski'); if (TP.interior(S, 2) !== 0 || TP.closure(S, 1, 2) !== 3 || TP.boundaryT(S, 1, 2) !== 2) return 'Sierpiński int/cl/bd';
    tick(); const sp = TP.separation(S, 2); if (!sp.T0 || sp.T1) return 'Sierpiński T0 bukan T1';
    tick(); if (!TP.separation(top('diskret'), 3).T2 || TP.separation(top('trivial'), 3).T0) return 'diskret T2, trivial bukan T0';
    tick(); if (!TP.connectedT(S, 2) || TP.connectedT(top('diskret'), 3)) return 'keterhubungan';
    tick(); const L = top('lingkaran'); if (!TP.connectedT(L, 4) || TP.components(L, 4).length !== 1) return 'lingkaran semu terhubung';
    tick(); if (!TP.continuous([0, 1], S, 2, S).ok || TP.continuous([1, 0], S, 2, S).ok) return 'kontinuitas peta Sierpiński';
    for (const id in F) { if (id === 'bukan') continue; tick(); if (!TP.topoCheck(F[id].n, top(id)).ok) return 'generate ' + id; }
  });
  check('4.2', 'Grup bebas: identitas, invers, komposisi; komutator tak trivial di F₂ tetapi trivial setelah abelianisasi', tick => {
    const a = 1, b = 2;
    tick(); if (TP.freeReduce([a, -a, b, -b]).length) return 'a a⁻¹ b b⁻¹ = e';
    tick(); const c = TP.freeReduce([a, b, -a, -b]); if (c.length !== 4) return 'komutator tereduksi bebas';
    tick(); const ab = TP.wordAb([a, b, -a, -b]); if (ab[0] || ab[1]) return 'abelianisasi komutator';
    tick(); const w = [a, b, b, -a], wi = TP.invW(w); if (TP.freeReduce(w.concat(wi)).length) return 'w·w⁻¹ = e';
    tick(); if (TP.freeReduce([a].concat([b], [-a])).length !== 3) return 'asosiatif/komposisi';
  });
  check('4.2', 'π₁ dari kompleks: S¹ ≅ ℤ, S² trivial, T² ≅ ℤ×ℤ, S¹∨S¹ ≅ F₂, ℝP² ≅ ℤ/2, botol Klein; π₁ ab = H₁', tick => {
    const want = { S1: 'ℤ', S2: 'trivial {e}', T2: 'ℤ × ℤ', delapan: 'grup bebas F2', RP2: 'ℤ/2', klein: 'grup botol Klein ⟨a, b | a²b²⟩', disk: 'trivial {e}', mobius: 'ℤ', wedge: 'grup bebas F2' };
    for (const id in want) { tick(); const p = TP.pi1(TP.cplx(id)); if (p.name !== want[id]) return id + ': ' + p.name;
      const C = TP.chain(TP.cplx(id)), H1 = TP.homology(C)[1] || { betti: 0, torsion: [] }; const rel = p.rels; const M = rel.map(r => TP.wordAb(r.map(x => Math.sign(x) * Math.min(Math.abs(x), 2))));
      if (p.ngen <= 2) { const D = rel.length ? TP.snf(rel.map(r => { const e = new Array(p.ngen).fill(0); r.forEach(x => (e[Math.abs(x) - 1] += Math.sign(x))); return e; })) : []; const free = p.ngen - D.filter(d => d).length, tors = D.filter(d => d > 1);
        if (free !== H1.betti || tors.join() !== H1.torsion.join()) return id + ': abelianisasi π₁ ≠ H₁'; } }
  });
  check('4.2', 'Homotopi: lilitan, homotopi di ℝ²∖{0} tidak melewati 0, homotopi torus menutup', tick => {
    const P = [[1, 0], [0.3, 1.4], [-1.2, 0.2], [0.1, -0.9], [1.3, 0.4], [0.2, 1.1], [-0.9, 0], [0, -1.2]];
    tick(); if (TP.winding(P, [0, 0]) !== 2) return 'lilitan 2';
    for (let t = 0; t <= 1; t += 0.1) { tick(); const H = TP.punctHomotopy(P, t); if (Math.min(...H.map(q => Math.hypot(q[0], q[1]))) < 1e-6) return 'melewati titik asal'; }
    const f = TP.torusLoop(2, -1, 1, 3);
    for (let t = 0; t <= 1; t += 0.25) { tick(); const h = TP.torusHomotopy(f, 2, -1, t), d = [h(1)[0] - h(0)[0], h(1)[1] - h(0)[1]]; if (Math.abs(d[0] - 2) > 1e-12 || Math.abs(d[1] + 1) > 1e-12) return 'kelas berubah'; }
  });
  check('4.3', 'Ruang liput: angkatan loop berakhir di t₀ + w; liput n-lipat menutup ⇔ n | w; kisi dan indeks', tick => {
    for (const w of [-2, -1, 0, 1, 3]) { tick(); const th = Array.from({ length: 201 }, (_, i) => 0.4 + 2 * Math.PI * w * i / 200 + 0.3 * Math.sin(6 * Math.PI * i / 200)); const L = TP.liftCircle(th, 2); if (!close(L[L.length - 1] - L[0], w, 1e-12)) return 'monodromi w=' + w; }
    tick(); const r = TP.inLattice([[2, 0], [0, 1]], [3, 1]); if (r.member || r.index !== 2) return 'kisi 2Z×Z';
    tick(); if (!TP.inLattice([[1, -1], [1, 1]], [1, 1]).member || TP.inLattice([[1, -1], [1, 1]], [1, 0]).member) return 'kisi diagonal';
  });
  return out;
}
const api = { run: run };
if (typeof module === 'object' && module.exports) module.exports = api; else root.TPSelfTest = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
