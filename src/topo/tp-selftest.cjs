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
  check('4.4', '∂∘∂ = 0 dan validitas kompleks rantai untuk seluruh katalog dan permukaan sel', tick => {
    for (const id of ids) { tick(); if (TP.ddZero(TP.chain(TP.cplx(id)))) return id; }
    for (const [g, k, b] of [[2, 0, 0], [3, 0, 2], [0, 3, 0], [0, 2, 1]]) { tick(); if (TP.ddZero(TP.surfaceCW(g, k, b))) return 'CW ' + [g, k, b]; }
  });
  check('4.4', 'Homologi: tabel Betti (titik, S¹, S², T²) atas ℚ; torsi ℤ botol Klein dan ℝP²; ketergantungan koefisien', tick => {
    const B = { titik: [1], S1: [1, 1], S2: [1, 0, 1], T2: [1, 2, 1] };
    for (const id in B) { tick(); const h = TP.homology(TP.chain(TP.cplx(id))).map(x => x.betti); if (h.join() !== B[id].join()) return id + ': ' + h; }
    tick(); const k = TP.homology(TP.chain(TP.cplx('klein'))); if (k[1].betti !== 1 || k[1].torsion.join() !== '2' || k[2].betti !== 0 || k.map(x => x.betti2).join() !== '1,2,1') return 'Klein';
    tick(); const r = TP.homology(TP.chain(TP.cplx('RP2'))); if (r[1].torsion.join() !== '2' || r.map(x => x.betti2).join() !== '1,1,1') return 'ℝP²';
  });
  check('4.4', 'χ = Σ(−1)^k f_k = Σ(−1)^k b_k; permukaan sel χ = 2 − 2g − b dan 2 − k − b; orientabilitas', tick => {
    for (const id of ids) { tick(); const C = TP.chain(TP.cplx(id)), h = TP.homology(C); const chiB = h.reduce((s, x, i) => s + (i % 2 ? -x.betti : x.betti), 0), chiB2 = h.reduce((s, x, i) => s + (i % 2 ? -x.betti2 : x.betti2), 0);
      if (TP.euler(C) !== chiB || chiB !== chiB2 || chiB !== TP.CAT[id].chi) return id; }
    for (let g = 0; g < 4; g++) for (let b = 0; b < 3; b++) { tick(); if (TP.euler(TP.surfaceCW(g, 0, b)) !== 2 - 2 * g - b) return 'Σ' + g + ',' + b; }
    for (let k = 1; k < 4; k++) for (let b = 0; b < 3; b++) { tick(); if (TP.euler(TP.surfaceCW(0, k, b)) !== 2 - k - b) return 'N' + k + ',' + b; }
    for (const [id, o] of [['T2', true], ['S2', true], ['klein', false], ['RP2', false], ['mobius', false], ['silinder', true]]) { tick(); if (TP.orientable(TP.cplx(id)).orientable !== o) return 'orientasi ' + id; }
  });
  check('4.4', 'Uji permukaan (link verteks) dan klasifikasi: katalog dikenali, kupu-kupu dan kompleks-1 ditolak', tick => {
    const want = { S2: 'S²', T2: 'T²', klein: 'botol Klein', RP2: 'ℝP²', mobius: 'pita Möbius', silinder: 'anulus (silinder)', disk: 'cakram D²' };
    for (const id in want) { tick(); const s = TP.surfaceInfo(TP.cplx(id)); if (!s.surface || s.name !== want[id]) return id + ': ' + (s.name || s.why); }
    tick(); if (TP.surfaceInfo(TP.complex([[0, 1, 2], [0, 3, 4]])).surface) return 'kupu-kupu';
    tick(); if (TP.surfaceInfo(TP.cplx('S1')).surface || TP.surfaceInfo(TP.cplx('wedge')).surface) return 'bukan dimensi 2 murni';
    tick(); if (TP.surfaceInfo(TP.complex([[0, 1, 2], [0, 1, 3], [0, 1, 4]])).surface) return 'sisi di 3 segitiga';
  });
  check('4.5', 'δ∘δ = 0, syarat kosiklus representatif, UCT: H^k ≅ ℤ^{b_k} ⊕ torsi(H_{k−1})', tick => {
    for (const id of ids) { const C = TP.chain(TP.cplx(id)), h = TP.homology(C), co = TP.cohomology(C);
      for (let k = 0; k < C.dims.length; k++) { tick(); if (co[k].rank !== h[k].betti || co[k].torsion.join() !== (k ? h[k - 1].torsion.join() : '')) return id + ' UCT k=' + k;
        if (k + 1 < C.dims.length) for (const a of TP.reps(C, k, TP.FQ, true)) { const d = TP.coboundary(C, k, a); if (d.some(v => v)) return id + ' kosiklus k=' + k; } } }
  });
  check('4.5', 'Hasil kali cup: derajat p+q, a⌣b = −b⌣a ≠ 0 di T², nol di S¹∨S¹∨S², w⌣w ≠ 0 di ℝP² (ℤ₂)', tick => {
    const K = TP.cplx('T2'), C = TP.chain(K), a = TP.reps(C, 1, TP.FQ, true), z = TP.reps(C, 2, TP.FQ, false), e = (x, y) => TP.pair(TP.cup(K, 1, x, 1, y), z[0]);
    tick(); if (TP.cup(K, 1, a[0], 1, a[1]).length !== K.f[2]) return 'derajat';
    tick(); if (!e(a[0], a[1]) || e(a[0], a[1]) !== -e(a[1], a[0]) || e(a[0], a[0]) || e(a[1], a[1])) return 'torus';
    tick(); const W = TP.cplx('wedge'), Cw = TP.chain(W), aw = TP.reps(Cw, 1, TP.FQ, true), zw = TP.reps(Cw, 2, TP.FQ, false); if (aw.some(x => aw.some(y => TP.pair(TP.cup(W, 1, x, 1, y), zw[0])))) return 'wedge';
    tick(); const R = TP.cplx('RP2'), Cr = TP.chain(R), ar = TP.reps(Cr, 1, TP.FZ2, true), zr = TP.reps(Cr, 2, TP.FZ2, false); if (TP.pair(TP.cup(R, 1, ar[0], 1, ar[0], 2), zr[0], 2) !== 1) return 'ℝP²';
  });
  check('4.5', 'de Rham di torus datar: periode ∮ω = ma + nb untuk loop goyang; bagian eksak tidak berkontribusi; dω = 0', tick => {
    for (const [m, n] of [[1, 0], [0, 1], [2, -1], [3, 2]]) { tick(); const f = TP.torusForm(0.7, -1.3, 0.4), I = TP.lineIntegral(f, TP.torusLoop(m, n, 1, 2)); if (!close(I, 0.7 * m - 1.3 * n, 1e-8)) return '(' + m + ',' + n + ') ' + I; }
    for (let i = 0; i < 5; i++) { tick(); if (Math.abs(TP.curlForm(TP.torusForm(0.2, 0.5, 0.9), [0.13 * i + 0.05, 0.31 * i])) > 1e-6) return 'dω ≠ 0'; }
  }, 'geo');
  check('4.6', 'Gauss–Bonnet: ∫K dA = 2πχ (bola, elipsoid, bola bergelombang, torus, torus bergelombang); tudung dengan suku batas ∮k_g', tick => {
    for (const id in TP.GB) { tick(); const r = TP.gaussBonnet(id); if (r.diff > 1e-7 * Math.max(1, Math.abs(r.rhs))) return id + ' selisih ' + r.diff; }
    for (const cap of [0.5, 1.3, 2.6]) { tick(); const r = TP.gaussBonnet('bola', null, cap); if (r.diff > 1e-9) return 'tudung ' + cap; }
    tick(); if (TP.gaussBonnet('elipsoid', null, 1.1).diff > 1e-9) return 'tudung elipsoid';
  });
  check('4.6', 'Titik konjugat pertama di bola satuan pada s = π; torus datar: radius injektivitas ½', tick => {
    const DG = root.DG || require('../diff/dg-core.cjs');
    for (const v of [[0, 1], [0.6, 0.8 / Math.sin(1.2)], [1, 0]]) { tick(); const r = TP.jacobiRay(DG.CH.sph, [1.2, 0.3], v, 4, 900); if (!r.conj || Math.abs(r.conj.s - Math.PI) > 1e-5) return 'konjugat ' + (r.conj && r.conj.s); }
    tick(); if (TP.flatTorusCut([0.3, 0.9]).inj !== 0.5) return 'inj';
  });
  check('4.7', 'Morse: indeks titik kritis, deteksi titik merosot, Betti sublevel, ketaksamaan lemah/kuat, Σ(−1)^k c_k = χ', tick => {
    for (const [s, F, c] of [['torus', 'x', [1, 2, 1]], ['torus', 'x+0.3*z', [1, 2, 1]], ['bola', 'z', [1, 0, 1]], ['bola', 'x^2-y^2+0.3*z', [2, 2, 2]]]) {
      tick(); const cp = TP.criticalPoints(s, F), cc = [0, 0, 0]; if (cp.some(p => p.degenerate)) return s + ' ' + F + ' merosot'; cp.forEach(p => cc[p.index]++);
      if (cc.join() !== c.join()) return s + ' ' + F + ': ' + cc; const chi = TP.SURFM[s].chi, mi = TP.morseInequalities(cc, s === 'torus' ? [1, 2, 1] : [1, 0, 1]);
      if (!mi.weak.every(Boolean) || !mi.strong.every(Boolean) || mi.euler[0] !== chi) return 'ketaksamaan ' + s; }
    tick(); if (!TP.criticalPoints('torus', 'z').every(p => p.degenerate)) return 'tinggi torus vertikal harus merosot';
    tick(); const M = TP.meshTorus(24), fv = M.V.map(p => p[0]), seq = [-1.9, 0, 1, 2].map(c => { const b = TP.sublevelBetti(M, fv, c); return [b.b0, b.b1, b.b2].join(''); }).join(' ');
    if (seq !== '100 110 120 121') return 'sublevel ' + seq;
  });
  check('4.8', 'Chern–Weil: c₁ = (1/2π)∫F bulat dan tak bergantung deformasi koneksi; e(TS²)[S²] = 2 lewat ∫K dA/2π', tick => {
    for (const [n, e, k] of [[1, 0, 2], [1, 0.6, 2], [-2, 0.9, 3], [3, 0.4, 1]]) { tick(); const r = TP.chernNumber(n, e, k); if (!close(r.c1, n, 1e-10)) return 'c1 ' + [n, e, k] + ': ' + r.c1; }
    for (const id of ['bola', 'elipsoid', 'bergelombang']) { tick(); if (!close(TP.gaussBonnet(id).KA / (2 * Math.PI), 2, 1e-9)) return 'e(TS²) ' + id; }
  });
  check('4.8', 'Stiefel–Whitney lewat formula Wu: w₁ = 0 ⇔ terorientasi, w₂[M] = χ mod 2 (S², T², ℝP², botol Klein)', tick => {
    for (const id of ['S2', 'T2', 'RP2', 'klein']) { tick(); const K = TP.cplx(id), w = TP.wuClass(K); if (!w || w.degenerate) return id + ' tanpa kelas fundamental ℤ₂';
      if (w.w1zero !== TP.orientable(K).orientable) return id + ' w₁'; if (w.w2 !== (((TP.CAT[id].chi % 2) + 2) % 2)) return id + ' w₂'; }
  });
  check('4.9', 'Mesin invarian: kesimpulan untuk pasangan baku (T² vs K, anulus vs S¹, silinder vs anulus, T² vs S¹∨S¹∨S², ℝP² vs N₁)', tick => {
    const want = [[{ cat: 'T2' }, { cat: 'klein' }, 'beda-homotopi'], [{ cat: 'anulus' }, { cat: 'S1' }, 'beda-homeo'], [{ cat: 'silinder' }, { cat: 'anulus' }, 'homeo'], [{ cat: 'T2' }, { cat: 'wedge' }, 'beda-homotopi'],
      [{ cat: 'RP2' }, { cw: [0, 1, 0] }, 'homeo'], [{ cat: 'mobius' }, { cat: 'silinder' }, 'beda-homeo'], [{ cat: 'tusuk' }, { cat: 'S1' }, 'beda-homeo'], [{ cat: 'delapan' }, { cx: [[0, 2], [2, 1], [0, 3], [3, 1], [0, 4], [4, 1]], name: 'graf theta' }, 'tak-tentu'],
      [{ cat: 'delapan' }, { cat: 'delapan' }, 'homeo'], [{ cat: 'klein' }, { cx: [[0, 1, 2], [0, 3, 4]] }, 'beda-homotopi'], [{ cat: 'T2' }, { cw: [1, 0, 0] }, 'homeo']];
    for (const [a, b, v] of want) { tick(); const r = TP.compare(TP.profile(a), TP.profile(b)); if (r.verdict !== v) return (a.cat || a.cw) + '|' + (b.cat || b.cw) + ': ' + r.verdict; }
  });
  return out;
}
const api = { run: run };
if (typeof module === 'object' && module.exports) module.exports = api; else root.TPSelfTest = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
