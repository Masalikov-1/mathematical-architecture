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

  check('5.2', 'Aljabar Lie: kurung tertutup (konstanta struktur, sisa 0), antisimetri dan Jacobi, nilai baku (𝔰𝔲(2), 𝔰𝔬(3), Killing, f₄₅₈ = √3/2)', tick => {
    for (const id in SY.ALG) { tick(); const A = SY.ALG[id], S = SY.structure(A.basis), J = SY.jacobiCheck(A.basis, 7, 8); if (S.resid > 1e-12 || J.jacobi > 1e-12 || J.anti > 1e-14) return id; }
    tick(); const su = SY.structure(SY.ALG.su2.basis); if (!close(su.c[0][1][2], 1, 1e-12)) return '[T₁,T₂]';
    tick(); const K = SY.killing(SY.structure(SY.ALG.so3.basis)); if (K.some((r, i) => r.some((v, j) => !close(v, i === j ? -2 : 0, 1e-12)))) return 'Killing';
    tick(); if (!close(SY.structure(SY.ALG.su3.basis).c[3][4][7], Math.sqrt(3) / 2, 1e-12)) return 'f₄₅₈';
  });
  check('5.2', 'Peta eksponensial: e^X ∈ G untuk X acak di sembilan aljabar; e^{ad X} = Ad(e^X); Maurer–Cartan g⁻¹g′ = X', tick => {
    const R = SY.rng(13); for (const id in SY.ALG) for (let k = 0; k < 4; k++) { tick(); const A = SY.ALG[id], X = SY.comb(A.basis, A.basis.map(() => 2 * R() - 1)), e = SY.cexpm(X); if (A.member(e).some(m => m[1] > 1e-11)) return id; }
    tick(); const B = SY.ALG.so3.basis, a = [0.4, -0.7, 0.2], ad = SY.adMats(SY.structure(B)).reduce((S, M, k) => SY.radd(S, M, a[k]), SY.zeros(3)), e1 = SY.rexpm(ad), e2 = SY.AdMat(B, SY.cexpm(SY.comb(B, a)));
    if (e1.flat().some((v, i) => Math.abs(v - e2.flat()[i]) > 1e-12)) return 'Ad';
    tick(); if (SY.maurerCartan(SY.comb(SY.ALG.su2.basis, [0.3, 0.5, -0.2]), 0.8) > 1e-8) return 'MC';
  });
  check('5.2', 'BCH: galat ‖e^{tX}e^{tY} − e^{Z_k}‖ berorde t^{k+1} (k = 1, 2, 3); komutator grup = I + t²[X,Y] + O(t³)', tick => {
    const B = SY.ALG.su3.basis, R = SY.rng(21), X = SY.comb(B, B.map(() => 2 * R() - 1)), Y = SY.comb(B, B.map(() => 2 * R() - 1));
    for (const k of [1, 2, 3]) { tick(); const e = SY.bchErrors(X, Y, k, [0.02, 0.01]), slope = Math.log2(e[0][1] / e[1][1]); if (Math.abs(slope - (k + 1)) > 0.25) return 'BCH k=' + k + ' kemiringan ' + slope.toFixed(2); }
    tick(); const a = SY.groupComm(X, Y, 0.02).err, b = SY.groupComm(X, Y, 0.01).err, s = Math.log2(a / b); if (Math.abs(s - 3) > 0.3) return 'komutator ' + s.toFixed(2);
  });
  check('5.2', 'exp tidak injektif (e^{2πJ} = I di SO(2)) dan tidak surjektif di SL(2,ℝ): tr e^X ≥ −2, diag(−2, −½) di luar bayangan', tick => {
    tick(); if (SY.cdist(SY.cexpm(SY.csc(SY.ALG.so2.basis[0], 2 * Math.PI)), SY.ceye(2)) > 1e-12) return 'injektif';
    const R = SY.rng(5); for (let k = 0; k < 200; k++) { tick(); const e = SY.cexpm(SY.comb(SY.ALG.sl2.basis, [4 * R() - 2, 8 * R() - 4, 8 * R() - 4])); if (e.r[0][0] + e.r[1][1] < -2 - 1e-9) return 'tr < −2'; }
    tick(); if (SY.sl2InImage(SY.C([[-2, 0], [0, -0.5]])).inImage) return 'diag(−2,−½)';
  });

  check('5.3', 'Tabel karakter lengkap (Σd² = |G|, #irrep = #kelas, d | |G|, ortogonalitas baris dan kolom ≤ 1e−12) untuk 13 grup; setiap irrep diperiksa homomorfisme', tick => {
    for (const [id, p] of [['Z', 6], ['D', 4], ['D', 5], ['S3'], ['S4'], ['A4'], ['A5'], ['Q8'], ['V4'], ['Z2Z4'], ['Z3Z4'], ['Z7Z3'], ['O']]) { tick(); const T = SY.charTable(SY.build(id, p)); if (!T.complete || !T.divides || T.rowOrth > 1e-12 || T.colOrth > 1e-12) return id + (p || ''); }
    tick(); const T = SY.charTable(g('A5')), ph = (1 + Math.sqrt(5)) / 2; if (!T.rows.some(r => r.some(z => close(z[0], ph, 1e-12))) || !T.rows.some(r => r.some(z => close(z[0], 1 - ph, 1e-12)))) return 'A₅ rasio emas';
  });
  check('5.3', 'Uraian: S₄ Sym²(std) = 1 ⊕ 2 ⊕ 3, Λ²(std) = 3′, reguler = Σ d_i ρ_i; χ_{V⊗W} = χ_V χ_W; χ_{V*} = conj χ_V; proyektor isotipik berpangkat m_i d_i', tick => {
    const S4 = g('S4'), irr = SY.irreps(S4), std = irr.find(r => r.name === 'standar'), m = R => SY.decompose(S4, R, irr);
    tick(); const s = m(SY.symAlt(std)); if (s.some(d => d.err > 1e-10) || s.map(d => Math.round(d.m)).join() !== '1,0,1,0,1') return 'Sym² ' + s.map(d => d.m.toFixed(2));
    tick(); if (m(SY.symAlt(std, true)).map(d => Math.round(d.m)).join() !== '0,0,0,1,0') return 'Λ²';
    tick(); if (m(SY.regularRep(S4)).some((d, i) => Math.round(d.m) !== irr[i].dim)) return 'reguler';
    tick(); const T = SY.tensor(std, irr[4]), c1 = SY.char(T), c2 = SY.char(std).map((z, k) => SY.cmulS(z, SY.char(irr[4])[k])); if (SY.maxDiff(c1, c2) > 1e-12) return '⊗';
    tick(); const Z3 = SY.Zn(3), w = SY.irreps(Z3)[1]; if (SY.maxDiff(SY.char(SY.dual(Z3, w)), SY.char(w).map(SY.cconjS)) > 1e-12) return 'dual';
    tick(); const P = SY.projector(S4, SY.regularRep(S4), std); if (Math.abs(SY.rankC(P) - 9) > 0) return 'pangkat proyektor';
  });
  check('5.3', 'Lemma Schur (perataan), reciprositas Frobenius A₄ ⊂ S₄, spin-j ([J_x,J_y] = iJ_z, J² = j(j+1)), Clebsch–Gordan, diagram Young, U_q(𝔰𝔩₂), Hopf', tick => {
    const S3 = g('S3'), irr = SY.irreps(S3), R = SY.rng(4), rnd = (a, b) => SY.C([...Array(a)].map(() => [...Array(b)].map(() => R() - 0.5)), [...Array(a)].map(() => [...Array(b)].map(() => R() - 0.5)));
    tick(); if (SY.cnorm(SY.schurAverage(S3, irr[2], irr[0], rnd(1, 2))) > 1e-12) return 'Schur 0';
    tick(); const A = SY.schurAverage(S3, irr[2], irr[2], rnd(2, 2)); if (SY.cdist(A, SY.csc(SY.ceye(2), [A.r[0][0], A.i[0][0]])) > 1e-12) return 'Schur skalar';
    const S4 = g('S4'), H = SY.allSubgroups(S4).find(K => K.length === 12), sub = SY.makeGroup({ name: 'A₄ ⊂ S₄', gid: 'A4', gens: H.map(h => S4.el[h]), mul: SY.pmul, key: p => p.join(','), id: SY.pid(4), kind: 'perm', deg: 4 });
    const irrH = SY.irreps(sub), irrG = SY.irreps(S4), mapH = sub.el.map(p => S4.el.findIndex(q => q.join() === p.join()));
    for (const r of irrH) for (const s of irrG) { tick(); const ind = SY.induceChar(S4, mapH, SY.char(r)), res = mapH.map(i => SY.char(s)[i]); if (!close(SY.inner(S4, ind, SY.char(s))[0], SY.inner(sub, SY.char(r), res)[0], 1e-10)) return 'Frobenius'; }
    for (let j2 = 1; j2 <= 6; j2++) { tick(); const J = SY.spinJ(j2), jj = j2 / 2; if (SY.cdist(SY.cbr(J.Jx, J.Jy), SY.csc(J.Jz, [0, 1])) > 1e-12 || SY.cdist(SY.cadd(SY.cadd(SY.cmul(J.Jx, J.Jx), SY.cmul(J.Jy, J.Jy)), SY.cmul(J.Jz, J.Jz)), SY.csc(SY.ceye(J.d), jj * (jj + 1))) > 1e-12) return 'spin ' + j2; }
    tick(); if (SY.cgDecompose(2, 2).join() !== '4,2,0' || SY.cgDecompose(1, 2).join() !== '3,1') return 'CG';
    for (const th of [0.3, 1.7, 2.9]) { tick(); if (!close(SY.chiSpin(2, th) * SY.chiSpin(3, th), SY.cgDecompose(2, 3).reduce((s, J) => s + SY.chiSpin(J, th), 0), 1e-12)) return 'karakter CG'; }
    for (let n = 1; n <= 6; n++) { tick(); const P = SY.partitions(n); if (P.reduce((s, l) => s + SY.fLambda(l) ** 2, 0) !== SY.fact(n)) return 'Σf² ' + n; for (const d of [2, 3]) if (P.reduce((s, l) => s + SY.fLambda(l) * SY.dimGL(l, d), 0) !== Math.pow(d, n)) return 'Schur–Weyl ' + n; }
    for (const q of [0.6, 1.5, 2.2]) { tick(); const r1 = SY.uqRelations(SY.uqModule(3, q), q), r2 = SY.uqRelations(SY.uqTensor(SY.uqModule(1, q), SY.uqModule(2, q)), q); if (Math.max(r1.KEK, r1.KFK, r1.EF, r2.KEK, r2.KFK, r2.EF) > 1e-11) return 'U_q ' + q; }
    tick(); const h = SY.hopfGroupAlgebra(S4); if (!h.antipode || !h.dualCoassoc || !h.dualAntipode || h.dualCocommutative || !SY.hopfGroupAlgebra(SY.Zn(5)).dualCocommutative) return 'Hopf';
  });

  check('5.4', 'Aljabar Clifford: relasi e_a e_b + e_b e_a = 2g_ab eksak untuk 10 signature; dimensi klasifikasi = 2ⁿ; matriks Pauli, Dirac, Weyl, Majorana, kuaternion memenuhi relasi', tick => {
    for (const [p, q] of [[0, 1], [0, 2], [2, 0], [3, 0], [1, 3], [3, 1], [0, 3], [1, 1], [4, 0], [2, 2]]) { tick(); if (SY.cliffRelations(SY.cliff(p, q)) !== 0 || !SY.classify(p, q).ok) return 'Cl(' + p + ',' + q + ')'; }
    for (const k in SY.GAMMA) { tick(); if (SY.gammaCheck(SY.GAMMA[k]) > 1e-14) return k; }
    tick(); if (!SY.GAMMA.majorana.mats.every(M => SY.isReal(M))) return 'Majorana real';
  });
  check('5.4', 'Spinor: γ⁵² = 1, {γ⁵, γ^μ} = 0, [S^{μν}, γ⁵] = 0; di basis Weyl S^{μν} blok-diagonal (spinor Weyl invarian), di basis Dirac tidak', tick => {
    for (const k of ['dirac', 'weyl']) { tick(); const c = SY.spinorChecks(SY.GAMMA[k]); if (c.g5sq > 1e-14 || c.anti > 1e-14 || c.comm > 1e-14 || c.proj > 1e-14) return k; }
    tick(); if (SY.spinorChecks(SY.GAMMA.weyl).blockDiag > 1e-14 || SY.spinorChecks(SY.GAMMA.dirac).blockDiag < 0.5) return 'blok';
  });
  check('5.4', 'Rotasi dalam empat bahasa (Rodrigues, kuaternion qvq̄, rotor RvR̃, adjoin SU(2)) sama; ±U rotasi sama; θ = 2π memberi −1, 4π memberi +1', tick => {
    const R = SY.rng(8); for (let k = 0; k < 20; k++) { tick(); const r = SY.rotationConsistency([2 * R() - 1, 2 * R() - 1, 2 * R() - 1], 8 * R()); if (Math.max(r.quat, r.rotor, r.su2, r.minusU, r.qmap, r.rmap) > 1e-12) return 'konsistensi'; }
    tick(); if (SY.rotorOf([0, 0, 1], 2 * Math.PI)[0] > -1 + 1e-12 || SY.rotorOf([0, 0, 1], 4 * Math.PI)[0] < 1 - 1e-12) return '2π/4π';
  });
  check('5.4', 'Tensor: V⊗V = (trace) ⊕ (antisimetris) ⊕ (simetris tanpa trace) dengan norma tiap bagian invarian rotasi; ε_ijk invarian: R⊗R⊗R ε = det(R) ε', tick => {
    const R0 = SY.rng(2), T = [0, 1, 2].map(() => [0, 1, 2].map(() => 2 * R0() - 1)), parts = M => { const tr = (M[0][0] + M[1][1] + M[2][2]) / 3, A = M.map((r, i) => r.map((v, j) => (v - M[j][i]) / 2)), S = M.map((r, i) => r.map((v, j) => (v + M[j][i]) / 2 - (i === j ? tr : 0))); const n = X => Math.sqrt(X.flat().reduce((s, v) => s + v * v, 0)); return [tr, n(A), n(S)]; };
    for (let k = 0; k < 10; k++) { tick(); const Rm = SY.rodrigues([R0(), R0() - 0.5, 1], 6 * R0()), T2 = SY.rmul(SY.rmul(Rm, T), SY.rT(Rm)), a = parts(T), b = parts(T2); if (a.some((v, i) => !close(v, b[i], 1e-12))) return 'bagian'; }
    tick(); const Rm = SY.rodrigues([1, 2, 3], 0.9); let m = 0; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let l = 0; l < 3; l++) { let s = 0; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) for (let c = 0; c < 3; c++) s += Rm[i][a] * Rm[j][b] * Rm[l][c] * SY.eps3(a, b, c); m = Math.max(m, Math.abs(s - SY.eps3(i, j, l))); } if (m > 1e-12) return 'ε';
  });

  const PRESETS = { bebas: ['(vx^2+vy^2)/2', 2, [1, 0, 0.3, 0.5], 'E px py Lz'], sentral: ['(vx^2+vy^2)/2 + 1/sqrt(x^2+y^2)', 2, [1, 0, 0, 1.1], 'E Lz'], grav: ['(vx^2+vy^2)/2 - y', 2, [0, 0, 1, 2], 'E px'], aniso: ['(vx^2+vy^2)/2 - (x^2+4*y^2)/2', 2, [1, 0.5, 0, 0.3], 'E'], magnet: ['(vx^2+vy^2)/2 + (x*vy - y*vx)/2', 2, [1, 0, 0, 1], 'E Lz'] };
  check('5.5', 'Noether: δL = 0 terdeteksi tepat untuk generator yang diharapkan (5 Lagrangian); muatannya kekal (drift < 1e−8), yang lain tidak (> 1e−3)', tick => {
    for (const k in PRESETS) { const [src, nd, s0, want] = PRESETS[k], S = SY.lagrangian(src, nd), tr = SY.integrateL(S, s0, 8, 0.005);
      for (const gk of ['E', 'px', 'py', 'Lz']) { tick(); const sym = SY.symmetryTest(S, gk).sym, c = tr.map(p => p.c[gk]), dr = Math.max.apply(null, c) - Math.min.apply(null, c);
        if (sym !== want.split(' ').includes(gk)) return k + ' ' + gk + ' simetri'; if (sym && dr > 1e-8) return k + ' ' + gk + ' drift ' + dr; if (!sym && dr < 1e-3) return k + ' ' + gk + ' kebetulan kekal'; } }
  });
  check('5.5', 'Euler–Lagrange dari hyper-dual: osilator x(t) = cos t; Lagrangian singular ditolak; topi Meksiko: satu nilai eigen nol (Goldstone), suku pemecah h memberinya massa', tick => {
    tick(); const S = SY.lagrangian('vx^2/2 - x^2/2', 1), tr = SY.integrateL(S, [1, 0], 6, 0.01); if (Math.abs(tr[tr.length - 1].s[0] - Math.cos(6)) > 1e-8) return 'osilator';
    tick(); let threw = false; try { SY.lagrangian('x*vx', 1).rhs(0, [0.3, 0.2]); } catch (e) { threw = true; } if (!threw) return 'singular';
    tick(); const r = SY.potentialMin('0.5*(a^2+b^2-1)^2', [0.8, 0.5]); if (Math.abs(r.eig[0]) > 1e-10 || !close(r.eig[1], 4, 1e-10) || !close(Math.hypot(r.z[0], r.z[1]), 1, 1e-12)) return 'Goldstone';
    tick(); const r2 = SY.potentialMin('0.5*(a^2+b^2-1)^2 + 0.05*a', [0.3, 0.6]); if (r2.eig[0] < 1e-3) return 'pemecah';
  });
  check('5.5', 'Gauge lokal pada rantai: energi naif invarian global tetapi tidak lokal; energi kovarian invarian lokal; holonomi Σθ invarian', tick => {
    const R = SY.rng(3), N = 8, psi = [...Array(N)].map(() => [R() - 0.5, R() - 0.5]), th = [...Array(N)].map(() => R());
    tick(); const gl = SY.ringGauge(psi, null, new Array(N).fill(1.3)); if (!close(SY.ringEnergy(psi), SY.ringEnergy(gl.psi), 1e-12)) return 'global';
    const al = [...Array(N)].map(() => 6 * R()), lo = SY.ringGauge(psi, th, al);
    tick(); if (close(SY.ringEnergy(psi), SY.ringEnergy(lo.psi), 1e-3)) return 'naif lokal';
    tick(); if (!close(SY.ringEnergy(psi, th), SY.ringEnergy(lo.psi, lo.th), 1e-12)) return 'kovarian';
    tick(); if (!close(th.reduce((a, b) => a + b, 0), lo.th.reduce((a, b) => a + b, 0), 1e-12)) return 'holonomi';
  });

  check('5.6', 'Integrator: cacat simplektik ‖DΦᵀJDΦ − J‖ < 1e−8 untuk Euler simplektik, Verlet, titik tengah; > 1e−4 untuk Euler eksplisit; energi Verlet terbatas, Euler tumbuh', tick => {
    const H = SY.hamiltonian('p^2/2 - cos(q)', 1);
    for (const m of ['seuler', 'verlet', 'midpoint']) { tick(); if (SY.symplecticDefect(H, [1.2, 0.4], 0.1, m) > 1e-8) return m; }
    tick(); if (SY.symplecticDefect(H, [1.2, 0.4], 0.1, 'euler') < 1e-4) return 'Euler';
    tick(); const v = SY.integrateH(H, [1.5, 0], 200, 0.1, 'verlet').map(p => p.H), e = SY.integrateH(H, [1.5, 0], 200, 0.1, 'euler').map(p => p.H);
    if (Math.max.apply(null, v) - Math.min.apply(null, v) > 5e-3 || Math.max.apply(null, e) - Math.min.apply(null, e) < 1) return 'energi';
    tick(); const O = SY.hamiltonian('p^2/2 + q^2/2', 1), t = SY.integrateH(O, [1, 0], 5, 0.001, 'midpoint'); if (Math.abs(t[t.length - 1].z[0] - Math.cos(5)) > 1e-6) return 'osilator';
  });
  check('5.6', 'Kurung Poisson: {q,p} = 1, antisimetri, identitas Jacobi (1 dan 2 derajat kebebasan, Hessian eksak); {L_z, H_Kepler} = 0; transformasi kanonik {Q,P} = 1', tick => {
    const DG = SY.DG, P1 = SY.poissonSys(1), P2 = SY.poissonSys(2), v1 = s => DG.vfun([s], ['q', 'p']), v2 = s => DG.vfun([s], ['x', 'y', 'px', 'py']), R = SY.rng(6);
    tick(); if (!close(SY.bracketAt(P1, v1('q'), v1('p'), [0.3, 0.1]), 1, 1e-15)) return '{q,p}';
    for (let k = 0; k < 10; k++) { const z = [R(), R()], f = v1('q^2*p'), gg = v1('sin(q)+p^3'), h = v1('q*p+exp(q)'); tick(); if (Math.abs(SY.bracketAt(P1, f, gg, z) + SY.bracketAt(P1, gg, f, z)) > 1e-14 || Math.abs(SY.jacobiPoisson(P1, f, gg, h, z)) > 1e-12) return 'Jacobi 1'; }
    for (let k = 0; k < 10; k++) { const z = [R(), R() - 0.5, R(), R()]; tick(); if (Math.abs(SY.jacobiPoisson(P2, v2('x*py-y*px'), v2('x^2*px+y'), v2('px*py+x*y^2'), z)) > 1e-12) return 'Jacobi 2'; }
    tick(); if (Math.abs(SY.bracketAt(P2, v2('x*py-y*px'), v2(SY.KEPLER), [0.7, -0.4, 0.2, 0.9])) > 1e-14) return '{L,H}';
    tick(); const a = 0.7; if (!close(SY.bracketAt(P1, v1('q*cos(' + a + ')+p*sin(' + a + ')'), v1('-q*sin(' + a + ')+p*cos(' + a + ')'), [0.4, -0.3]), 1, 1e-14) || !close(SY.bracketAt(P1, v1('2*q'), v1('p'), [0.4, -0.3]), 2, 1e-14)) return 'kanonik';
  });
  check('5.6', 'Liouville: luas lingkaran awal di bidang fase bandul dipertahankan Verlet dan titik tengah (galat diskretisasi poligon < 2·10⁻³), tidak oleh Euler eksplisit; Kepler: L kekal di Verlet, E terbatas', tick => {
    const H = SY.hamiltonian('p^2/2 - cos(q)', 1), P0 = [...Array(400).keys()].map(k => [1 + 0.3 * Math.cos(2 * Math.PI * k / 400), 0.3 * Math.sin(2 * Math.PI * k / 400)]), A0 = SY.polyArea(P0);
    const flow = (m, n) => P0.map(z => { let w = z; for (let i = 0; i < n; i++) w = SY.step(H, w, 0.1, m).z; return w; });
    for (const m of ['verlet', 'midpoint']) { tick(); const r = SY.polyArea(flow(m, 30)) / A0 - 1; if (Math.abs(r) > 2e-3) return 'luas ' + m + ' ' + r; }
    tick(); const E1 = SY.polyArea(flow('euler', 30)); if (Math.abs(E1 / A0 - 1) < 0.05) return 'Euler mempertahankan luas?';
    tick(); const K = SY.hamiltonian(SY.KEPLER, 2), tr = SY.integrateH(K, [1, 0, 0, 1.2], 30, 0.01, 'verlet'), L = tr.map(p => SY.keplerInvariants(p.z).L), E = tr.map(p => p.H);
    if (Math.max.apply(null, L) - Math.min.apply(null, L) > 1e-11 || Math.max.apply(null, E) - Math.min.apply(null, E) > 1e-3) return 'Kepler';
  });

  check('5.7', 'Lorentz: ΛᵀηΛ = η untuk boost, rotasi, dan komposisi; rapiditas aditif; rotasi Wigner untuk boost tegak lurus; interval invarian', tick => {
    const R = SY.rng(10), rb = () => { const v = [R() - 0.5, R() - 0.5, R() - 0.5], l = Math.hypot(...v), s = 0.95 * R() / l; return v.map(x => x * s); };
    for (let k = 0; k < 20; k++) { tick(); const L = SY.rmul(SY.rmul(SY.boost(rb()), SY.rotation([R(), R(), R()], 6 * R())), SY.boost(rb())), c = SY.lorentzCheck(L); if (c.resid > 1e-12 || !c.proper || !c.ortho) return 'Λ';
      const a = [R(), R(), R(), R()], b = [R(), R(), R(), R()]; if (!close(SY.interval(a, b).s2, SY.interval(SY.mv4(L, a), SY.mv4(L, b)).s2, 1e-11)) return 'interval'; }
    tick(); if (!close(SY.rmul(SY.boost([0.5, 0, 0]), SY.boost([0.3, 0, 0]))[0][0], 1 / Math.sqrt(1 - SY.addVel(0.5, 0.3) ** 2), 1e-14)) return 'rapiditas';
    tick(); const P = SY.polar(SY.rmul(SY.boost([0.6, 0, 0]), SY.boost([0, 0.7, 0]))); if (P.rotRes > 1e-12 || P.angle < 0.1) return 'Wigner';
  });
  check('5.7', 'Aljabar Lorentz: [J_i,J_j] = ε J_k, [J_i,K_j] = ε K_k, [K_i,K_j] = −ε J_k; SL(2,ℂ) → SO⁺(1,3) homomorfisme 2:1; momentum-4 p·p = −m²; waktu diri gerak hiperbolik', tick => {
    const S = SY.structure(SY.ALG.so13.basis); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) { tick(); const e = SY.eps3(i, j, k); if (!close(S.c[i][j][k], e, 1e-12) || !close(S.c[i][3 + j][3 + k], e, 1e-12) || !close(S.c[3 + i][3 + j][k], -e, 1e-12)) return 'komutator'; }
    const R = SY.rng(12), rA = () => { const A = SY.C([[R(), R()], [R(), R()]], [[R(), R()], [R(), R()]]), d = SY.cdet(A), s = Math.sqrt(Math.hypot(d[0], d[1])), a = -Math.atan2(d[1], d[0]) / 2; return SY.csc(A, [Math.cos(a) / s, Math.sin(a) / s]); };
    for (let k = 0; k < 8; k++) { tick(); const A = rA(), B = rA(), LA = SY.lambdaOf(A), LB = SY.lambdaOf(B), LAB = SY.lambdaOf(SY.cmul(A, B)), Lm = SY.lambdaOf(SY.csc(A, -1));
      if (SY.lorentzCheck(LA).resid > 1e-10 || LAB.flat().some((v, i) => Math.abs(v - SY.rmul(LA, LB).flat()[i]) > 1e-10) || Lm.flat().some((v, i) => Math.abs(v - LA.flat()[i]) > 1e-12)) return 'SL(2,ℂ)'; }
    tick(); const p = SY.fourMomentum(2, [0.3, 0.4, 0.5]); if (!close(SY.mdot(p, p), -4, 1e-12)) return 'massa';
    tick(); const h = SY.hyperbolic(1.3); if (!close(SY.properTime(h.v, 0, 2), h.tau(2), 1e-10)) return 'τ';
  });

  check('5.8', 'Qubit: normalisasi, |r| = 1, U(t) tertutup = deret dan uniter, Pauli Hermitian, aturan Born = (1 ± r·m)/2 dan jumlah 1, Robertson, U(2π/ω) = −I', tick => {
    const R = SY.rng(14);
    for (let k = 0; k < 20; k++) { tick(); const v = SY.qubit(Math.PI * R(), 2 * Math.PI * R()), r = SY.bloch(v), m = SY.measure(v, [R() - 0.5, R() - 0.5, R() - 0.5]), rb = SY.robertson(SY.sig[0], SY.sig[1], v);
      if (Math.abs(SY.vnorm(v) - 1) > 1e-14 || Math.abs(Math.hypot(...r) - 1) > 1e-14 || Math.abs(m.plus + m.minus - 1) > 1e-14 || Math.abs(m.plus - m.formula[1]) > 1e-12 || rb.lhs < rb.rhs - 1e-12) return 'qubit'; }
    tick(); const n = [0.3, -0.5, 0.8], U = SY.Uclosed(1.7, n, 0.9); if (SY.cdist(U, SY.Useries(SY.Ham(1.7, n), 0.9)) > 1e-13 || SY.unitRes(U) > 1e-14) return 'U(t)';
    tick(); if (SY.sig.some(s => SY.hermRes(s) > 0)) return 'Pauli';
    tick(); if (SY.cdist(SY.Uclosed(2, [1, 2, 3], Math.PI), SY.csc(SY.ceye(2), -1)) > 1e-14) return '2π';
    tick(); const E = SY.eig2(SY.nsig([0.2, 0.7, -0.4])); for (const e of E) { const Av = SY.apply(SY.nsig([0.2, 0.7, -0.4]), e.vec); if (Av.some((z, i) => Math.hypot(z[0] - e.val * e.vec[i][0], z[1] - e.val * e.vec[i][1]) > 1e-13)) return 'eigen'; }
  });
  check('5.8', 'Aljabar Pauli: [σ_i,σ_j] = 2iε σ_k dan T = −iσ/2 membentuk 𝔰𝔲(2); tr[A,B] = 0 (jadi [x,p] = i mustahil berdimensi hingga); belitan Bell, keadaan produk, invariansi lokal, CHSH = 2√2', tick => {
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { tick(); const k = 3 - i - j; const want = i === j ? SY.csc(SY.sig[0], 0) : SY.csc(SY.sig[k], [0, 2 * SY.eps3(i, j, k)]); if (SY.cdist(SY.cbr(SY.sig[i], SY.sig[j]), want) > 1e-15) return 'Pauli ' + i + j; }
    tick(); const R = SY.rng(2), A = SY.C([[R(), R(), R()], [R(), R(), R()], [R(), R(), R()]], [[R(), R(), R()], [R(), R(), R()], [R(), R(), R()]]), B = SY.cdag(A); if (Math.hypot(...SY.traceComm(A, SY.cmul(B, A))) > 1e-14) return 'tr';
    tick(); const b = SY.twoQubit(SY.BELL['Ψ⁻']); if (!close(b.concurrence, 1, 1e-14) || !close(b.entropy, 1, 1e-12)) return 'Bell';
    tick(); if (SY.twoQubit(SY.kronV(SY.qubit(0.3, 0), SY.qubit(2, 1))).concurrence > 1e-14) return 'produk';
    tick(); const v = SY.vnormalize([[0.8, 0], [0, 0.1], [0.2, 0.3], [0.1, -0.4]]), U = SY.ckron(SY.Uclosed(1, [1, 0, 1], 0.7), SY.Uclosed(2, [0, 1, 1], 0.4)), w = SY.apply(U, v); if (SY.maxDiff([SY.twoQubit(v).schmidt], [SY.twoQubit(w).schmidt]) > 1e-12) return 'lokal';
    tick(); const s2 = Math.SQRT1_2, S = SY.chsh(SY.BELL['Ψ⁻'], [1, 0, 0], [0, 1, 0], [s2, s2, 0], [-s2, s2, 0]); if (!close(Math.abs(S), 2 * Math.SQRT2, 1e-12)) return 'CHSH ' + S;
  });

  check('5.9', 'Kisi gauge U(1) dan SU(2): tr U_p, aksi Wilson, dan loop Wilson invarian; D_μψ kovarian, beda naif tidak; plaket SU(2) berubah (konjugasi); gauge murni datar', tick => {
    for (const gid of ['U1', 'SU2']) for (const seed of [3, 7]) { tick(); const Lt = SY.lattice(5, gid, 'acak', seed), c = SY.gaugeChecks(Lt, SY.randField(5, gid, seed + 10));
      if (c.trPlaq > 1e-13 || c.cov > 1e-13 || c.naive < 0.1 || Math.abs(c.S0 - c.S1) > 1e-11 || Math.abs(c.W0 - c.W1) > 1e-12) return gid + ' ' + seed; if (gid === 'U1' && c.plaq > 1e-13) return 'plaket U(1)'; if (gid === 'SU2' && c.plaq < 1e-3) return 'plaket SU(2) seharusnya berubah'; }
    for (const gid of ['U1', 'SU2']) { tick(); if (SY.wilsonAction(SY.lattice(5, gid, 'murni', 4)) > 1e-12) return 'murni ' + gid; }
    tick(); const Lt = SY.lattice(4, 'U1', 'acak', 5), U = Lt.U, p = SY.plaquette(Lt, 1, 2), curl = U[1][2][0] + U[2][2][1] - U[1][3][0] - U[1][2][1]; if (Math.abs(Math.cos(p) - Math.cos(curl)) > 1e-14 || Math.abs(Math.sin(p) - Math.sin(curl)) > 1e-14) return 'curl';
  });
  check('5.9', 'Model Standar (satu generasi, Q = T₃ + Y): muatan u, d, ν, e = 2/3, −1/3, 0, −1; enam syarat anomali nol secara rasional; 3 ⊗ 3̄ = 8 ⊕ 1 dari bobot', tick => {
    const Q = {}; [...SY.SM, SY.HIGGS].forEach(f => f.comp.forEach(([nm, t3]) => (Q[nm] = SY.fstr(SY.fadd(t3, f.Y)))));
    tick(); if (Q.u_L !== '2/3' || Q.d_L !== '−1/3' || Q['ν_L'] !== '0' || Q.e_L !== '−1' || Q['φ⁰'] !== '0' || Q['φ⁺'] !== '1') return JSON.stringify(Q);
    const a = SY.anomalies(SY.SM); for (const k of ['SU(3)³', 'SU(3)²U(1)', 'SU(2)²U(1)', 'U(1)³', 'grav²U(1)']) { tick(); if (a[k][0] !== 0) return k + ' = ' + SY.fstr(a[k]); }
    tick(); if (a.doublets % 2) return 'anomali Witten';
    tick(); const w = SY.weightMult(SY.wsum(SY.W3, SY.W3b)), z = w.find(x => Math.hypot(x.w[0], x.w[1]) < 1e-12); if (w.length !== 7 || !z || z.n !== 3) return '3⊗3̄';
  });
  check('5.10', 'Integrasi lintas mesin: Ad(SU(2)) = SO(3) (𝔰𝔲(2) → 𝔰𝔬(3)); SL(2,ℂ) eksponensial = boost dan rotasi; Lagrangian dan Hamiltonian Kepler memberi lintasan sama; S₃ ≅ D₃ memberi tabel karakter sama', tick => {
    const R = SY.rng(30);
    for (let k = 0; k < 5; k++) { tick(); const n = [R() - 0.5, R() - 0.5, R() - 0.5], t = 5 * R(), U = SY.cexpm(SY.csc(SY.comb(SY.ALG.su2.basis, n.map(v => v / Math.hypot(...n))), t)), Rm = SY.rodrigues(n, t), A = SY.su2Adjoint(U); if (A.flat().some((v, i) => Math.abs(v - Rm.flat()[i]) > 1e-12)) return 'Ad SU(2)'; }
    tick(); const ph = 0.8, Bst = SY.lambdaOf(SY.cexpm(SY.csc(SY.sig[0], -ph / 2))), Bb = SY.boost([Math.tanh(ph), 0, 0]); if (Bst.flat().some((v, i) => Math.abs(v - Bb.flat()[i]) > 1e-12)) return 'boost dari SL(2,ℂ)';
    tick(); const Lg = SY.lagrangian('(vx^2+vy^2)/2 + 1/sqrt(x^2+y^2)', 2), a = SY.integrateL(Lg, [1, 0, 0, 1.1], 3, 0.001), Hm = SY.hamiltonian(SY.KEPLER, 2), b = SY.integrateH(Hm, [1, 0, 0, 1.1], 3, 0.001, 'rk4'), za = a[a.length - 1].s, zb = b[b.length - 1].z; if (Math.hypot(za[0] - zb[0], za[1] - zb[1]) > 1e-9) return 'Legendre';
    tick(); const T1 = SY.charTable(SY.build('S3')), T2 = SY.charTable(SY.Dn(3)), key = T => T.rows.map(r => r.map(z => z[0].toFixed(9)).sort().join()).sort().join('|'); if (key(T1) !== key(T2)) return 'S₃/D₃';
  });
  return out;
}
const api = { run: run };
if (typeof module === 'object' && module.exports) module.exports = api; else root.SYSelfTest = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
