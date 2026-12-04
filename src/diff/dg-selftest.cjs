/* Rangkaian validasi mesin DG yang dapat dijalankan di peramban dan di node. run(DG) → [{name, ok, n, detail, sub}]
   sub = subfase (3.1 … 3.7). Setiap pemeriksaan adalah bukti numerik untuk teorema yang disebut namanya, bukan pembuktian. */
(function (root) {
'use strict';
function run(DG) {
  let seed = 4242; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  const R = (a, b) => a + (b - a) * rnd(), out = [];
  /* pemeriksaan hanya dijalankan bila modul yang dibutuhkan sudah ada (halaman dibangun per subfase) */
  const has = { forms: !!DG.form, struct: !!DG.section, inv: !!DG.analyze };
  const need = { '3.2': 'forms', '3.6': 'struct', '3.7': 'inv' };
  const check = (sub, name, fn, req) => { req = req || need[sub]; if (req && !has[req]) return; let n = 0, detail = ''; try { const r = fn(() => n++); if (r) detail = r; } catch (e) { detail = 'galat: ' + e.message; } out.push({ sub: sub, name: name, ok: !detail, n: n, detail: detail }); };
  const close = (a, b, t) => Math.abs(a - b) <= t * Math.max(1, Math.abs(a), Math.abs(b));
  const SURF2 = ['plane', 'polar', 'sph', 'stN', 'stS', 'torus', 'cyl', 'parab', 'hyp', 'cone'];
  const rpt = id => { const c = DG.CH[id], d = c.dom; for (let k = 0; k < 50; k++) { const x = [R(d[0][0], d[0][1]), R(d[1][0], d[1][1])]; if (c.ok(x)) return x; } return [0.5 * (d[0][0] + d[0][1]), 0.5 * (d[1][0] + d[1][1])]; };

  check('3.1', 'Parser dan turunan hyper-dual: d/dx dan d²/dx² eksak', tick => {
    const f = DG.compile('sin(x)^2*exp(-x) + sqrt(1+x^2) - x^3/3', ['x']);
    for (let k = 0; k < 40; k++) { tick(); const x = R(-2, 2), v = f({ x: new DG.H(x, 1, 1, 0) }, DG.HD);
      const d1 = Math.sin(2 * x) * Math.exp(-x) - Math.sin(x) ** 2 * Math.exp(-x) + x / Math.sqrt(1 + x * x) - x * x;
      const d2 = 2 * Math.cos(2 * x) * Math.exp(-x) - 2 * Math.sin(2 * x) * Math.exp(-x) + Math.sin(x) ** 2 * Math.exp(-x) + 1 / Math.pow(1 + x * x, 1.5) - 2 * x;
      if (!close(v.a, d1, 1e-12) || !close(v.c, d2, 1e-11)) return 'x=' + x; }
    for (const bad of ['', 'sin(x', 'w+1', 'foo(x)', 'x**2']) { tick(); let thrown = false; try { DG.compile(bad, ['x']); } catch (e) { thrown = true; } if (!thrown) return 'tidak ditolak: "' + bad + '"'; }
  });
  check('3.1', 'Transisi antar-chart bola: (u,v) ↦ (u,v)/(u²+v²) dan Jacobian berdeterminan negatif', tick => {
    for (let k = 0; k < 60; k++) { tick(); const x = [R(-1.4, 1.4), R(-1.4, 1.4)]; if (x[0] * x[0] + x[1] * x[1] < 0.05) continue;
      const P = DG.CH.stN.X(x), y = DG.CH.stS.inv(P), r2 = x[0] * x[0] + x[1] * x[1];
      if (!close(y[0], x[0] / r2, 1e-12) || !close(y[1], x[1] / r2, 1e-12)) return 'transisi';
      const h = 1e-5, T = z => DG.CH.stS.inv(DG.CH.stN.X(z)), a = T([x[0] + h, x[1]]), b = T([x[0] - h, x[1]]), c = T([x[0], x[1] + h]), e = T([x[0], x[1] - h]);
      const dJ = ((a[0] - b[0]) * (c[1] - e[1]) - (a[1] - b[1]) * (c[0] - e[0])) / (4 * h * h);
      if (!close(dJ, -1 / (r2 * r2), 1e-6)) return 'det Jacobian ' + dJ; }
  });
  check('3.1', 'Komponen vektor kontravarian, kovektor kovarian, α(X) invarian (semua skenario pasif)', tick => {
    for (const id in DG.SCN) { if (DG.SCN[id].kind !== 'pasif') continue; tick(); const r = DG.analyze(id); const row = r.rows.find(z => z.key === 'aX'); if (row.verdict !== 'inv') return id; }
  }, 'inv');
  check('3.2', 'Antisimetri α∧β = (−1)^{pq} β∧α dan α∧α = 0 untuk bentuk-1', tick => {
    const c = ['x', 'y', 'z'], a = DG.form(c, 1, { 0: 'y*z', 1: 'sin(x)', 2: 'x^2' }), b = DG.form(c, 1, { 0: 'exp(y)', 1: 'x*z', 2: 'cos(z)' }), w = DG.form(c, 2, { '0,1': 'x+y', '1,2': 'z^2', '0,2': '1' });
    for (let k = 0; k < 20; k++) { tick(); const x = [R(-1, 1), R(-1, 1), R(-1, 1)], ab = DG.wedge(a, b).at(x), ba = DG.wedge(b, a).at(x), aa = DG.wedge(a, a).at(x), aw = DG.wedge(a, w).at(x), wa = DG.wedge(w, a).at(x);
      for (const kk in ab) if (!close(ab[kk], -ba[kk], 1e-14)) return 'ab'; for (const kk in aa) if (Math.abs(aa[kk]) > 1e-15) return 'aa'; for (const kk in aw) if (!close(aw[kk], wa[kk], 1e-14)) return 'a∧ω (p=1,q=2)'; }
  });
  check('3.2', 'd² = 0 (simetri turunan kedua, teorema Schwarz) dan aturan Leibniz', tick => {
    const c = ['x', 'y', 'z'], a = DG.form(c, 1, { 0: 'y*z^2', 1: 'sin(x*z)', 2: 'x^2*y' }), f = DG.form(c, 0, { '': 'x*exp(y)*cos(z)' }), w = DG.form(c, 2, { '0,1': 'x*y*z', '1,2': 'sin(x)*y', '0,2': 'exp(x*y)' }), b = DG.form(c, 1, { 0: 'exp(y)', 1: 'x', 2: 'cos(z)*y' });
    for (let k = 0; k < 20; k++) { tick(); const x = [R(-1, 1), R(-1, 1), R(-1, 1)];
      for (const F of [f, a, w]) { const dd = DG.ddAt(F, x); for (const kk in dd) if (Math.abs(dd[kk]) > 1e-12) return 'd²'; }
      const L = DG.dAt(DG.wedge(a, b), x), A1 = DG.wedgeVals(DG.dAt(a, x), b.at(x)), A2 = DG.wedgeVals(a.at(x), DG.dAt(b, x));
      for (const kk in L) if (!close(L[kk], (A1[kk] || 0) - (A2[kk] || 0), 1e-12)) return 'Leibniz'; }
  });
  check('3.2', 'Bintang Hodge: ⋆⋆ = (−1)^{k(n−k)} sgn(det g) di ℝ², ℝ³, ℝ¹˒¹, ℝ¹˒³', tick => {
    const gs = [[[1, 0], [0, 1]], [[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[-1, 0], [0, 1]], [[-1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]]];
    for (const g of gs) { const n = g.length, s = Math.sign(DG.det(g));
      for (let k = 0; k <= n; k++) for (const I of DG.combos(n, k)) { tick(); const v = {}; v[DG.fkey(I)] = 1; const h2 = DG.hodgeVals(DG.hodgeVals(v, n, k, g), n, n - k, g);
        if (!close(h2[DG.fkey(I)] || 0, Math.pow(-1, k * (n - k)) * s, 1e-12)) return 'n=' + n + ' k=' + k; } }
  });
  check('3.2', 'Teorema Stokes: FTC, Green (cakram, persegi, anulus), Stokes setengah bola, divergensi bola', tick => {
    const c2 = ['x', 'y'], c3 = ['x', 'y', 'z'], al = DG.form(c2, 1, { 0: '-y^3+x*y', 1: 'x^3+sin(y)' });
    const cases = [DG.ftc(DG.form(c2, 0, { '': 'x^2*y+sin(y)' }), t => ({ p: [t, 2 * t * t - 1], dp: [1, 4 * t] })), DG.green(al, DG.REGION.disk({ c: [0.2, 0.1], r: 0.9 })),
      DG.green(al, DG.REGION.square({ c: [0.2, 0.1], s: 1.3 })), DG.green(DG.form(c2, 1, { 0: '-y/(x^2+y^2)', 1: 'x/(x^2+y^2)' }), DG.REGION.annulus({ c: [0, 0], r1: 0.5, r2: 1.2 }), [[0, 0]]),
      DG.stokesHemisphere(DG.form(c3, 1, { 0: '-y+z*x', 1: 'x*z^2', 2: 'y*x' }), 1), DG.divergenceBall(DG.form(c3, 2, { '1,2': 'x^3', '0,2': '-(y*z)', '0,1': 'z+x*y' }), 1)];
    for (const r of cases) { tick(); if (!r.hyp.ok) return 'hipotesis: ' + r.hyp.reason; if (r.diff > 1e-10 * Math.max(1, Math.abs(r.lhs))) return 'selisih ' + r.diff; }
  });
  check('3.2', 'Bentuk tertutup tak eksak dθ: hipotesis Stokes gagal bila daerah memuat 0, ∮ = 2π', tick => {
    tick(); const th = DG.form(['x', 'y'], 1, { 0: '-y/(x^2+y^2)', 1: 'x/(x^2+y^2)' });
    const a = DG.green(th, DG.REGION.disk({ c: [0.3, 0], r: 1 })); if (a.hyp.ok) return 'singularitas tidak terdeteksi'; if (!close(a.lhs, 2 * Math.PI, 1e-10)) return '∮ ≠ 2π';
    tick(); const b = DG.green(th, DG.REGION.disk({ c: [2, 0], r: 1 })); if (!b.hyp.ok || b.diff > 1e-12) return 'daerah tanpa singularitas';
  });
  check('3.3', 'Syarat metrik: simetri, definit positif, signature, kemerosotan', tick => {
    const cases = [[[[2, 0.3], [0.3, 1]], 'R'], [[[1, 2], [2, 1]], 'L'], [[[-1, 0], [0, 1]], 'L'], [[[1, 1], [1, 1]], 'D'], [[[1, 0.5], [0, 1]], 'A'], [[[1, 0, 0], [0, -1, 0], [0, 0, -1]], 'L']];
    for (const [g, t] of cases) { tick(); const c = DG.checkMetric(g);
      if (t === 'R' && !c.riemannian) return 'R'; if (t === 'L' && !c.lorentzian) return 'L'; if (t === 'D' && c.z !== 1) return 'D'; if (t === 'A' && c.symmetric) return 'A'; }
  });
  check('3.3', 'Theorema Egregium: K dari metrik saja = K dari bentuk fundamental kedua; metrik induksi = ekspresi metrik', tick => {
    for (const id of SURF2) for (let k = 0; k < 12; k++) { tick(); const c = DG.CH[id], x = rpt(id), cv = DG.curvature(c, x), ex = DG.extrinsic(c, x), g = c.g(x);
      if (!close(cv.K, ex.K, 1e-9)) return id + ' K'; if (c.Kexact && !close(cv.K, c.Kexact(x), 1e-9)) return id + ' K eksak';
      if (Math.max(Math.abs(g[0][0] - ex.I[0][0]), Math.abs(g[0][1] - ex.I[0][1]), Math.abs(g[1][1] - ex.I[1][1])) > 1e-12) return id + ' metrik induksi'; }
  });
  check('3.4', 'Levi-Civita: torsi nol, ∇g = 0, Γ bola sesuai rumus analitik', tick => {
    for (const id of SURF2.concat(['disk', 'half', 'ds2'])) for (let k = 0; k < 8; k++) { tick(); const c = DG.CH[id], x = c.dom ? rpt(id) : [R(-1, 1), R(-1, 1)], J = c.metric.jet1(x), G = DG.christoffel(c, x);
      if (DG.maxAbs(DG.torsion(G)) > 1e-14) return id + ' torsi'; if (DG.maxAbs(DG.nablaMetric(G, J.g, J.dg)) > 1e-12 * Math.max(1, DG.maxAbs(J.dg))) return id + ' ∇g'; }
    for (let k = 0; k < 20; k++) { tick(); const th = R(0.3, 2.8), G = DG.christoffel(DG.CH.sph, [th, R(-3, 3)]);
      if (!close(G[0][1][1], -Math.sin(th) * Math.cos(th), 1e-13) || !close(G[1][0][1], Math.cos(th) / Math.sin(th), 1e-13)) return 'Γ bola'; }
  });
  check('3.4', 'Transport sejajar Levi-Civita mempertahankan g(V,V); koneksi bertorsi tetap metrik, koneksi Γ¹₁₁ = λ tidak', tick => {
    for (const id of ['sph', 'torus', 'parab', 'hyp', 'cone']) { tick(); const c = DG.CH[id], x0 = rpt(id), tr = DG.transport(c, DG.circlePath(x0, 0.3), [0.7, 0.4], 600);
      const n0 = DG.gdot(c.g(tr[0].x), tr[0].V, tr[0].V), n1 = DG.gdot(c.g(tr[tr.length - 1].x), tr[tr.length - 1].V, tr[tr.length - 1].V); if (!close(n0, n1, 1e-9)) return id; }
    const om = [0.7, -0.4], Jm = [[0, -1], [1, 0]], tors = x => [0, 1].map(a => [0, 1].map(k => [0, 1].map(b => om[k] * Jm[a][b])));
    const nonm = x => [[[0.8, 0], [0, 0]], [[0, 0], [0, 0]]];
    tick(); const t1 = DG.transport('plane', DG.linePath([0, 0], [1.2, 0.5]), [1, 0], 400, tors), v1 = t1[t1.length - 1].V; if (!close(Math.hypot(v1[0], v1[1]), 1, 1e-10)) return 'torsi: panjang berubah';
    if (DG.maxAbs(DG.torsion(tors([0, 0]))) < 0.1) return 'torsi tak terdeteksi';
    tick(); const t2 = DG.transport('plane', DG.linePath([0, 0], [1, 0]), [1, 0], 400, nonm), v2 = t2[t2.length - 1].V; if (!close(v2[0], Math.exp(-0.8), 1e-9)) return 'koneksi tak metrik';
  });
  check('3.5', 'Simetri tensor Riemann, Bianchi I, Ricci simetris (2D dan 3D)', tick => {
    for (const id of ['sph', 'torus', 'parab', 'hyp', 'S3', 'H3', 'S2R', 'heis', 'ds2']) for (let k = 0; k < 6; k++) { tick(); const c = DG.CH[id], x = c.n === 2 ? (c.dom ? rpt(id) : [R(-1, 1), R(-1, 1)]) : [R(0.4, 2.6), R(0.4, 2.6), R(-1, 1)];
      const ch = DG.riemannChecks(DG.curvature(c, x)); for (const kk of ['antisym12', 'antisym34', 'pair', 'bianchi1', 'ricciSym']) if (ch[kk] > 1e-12) return id + ' ' + kk; }
  });
  check('3.5', 'Bianchi II ∇_[e R^a_|b|cd] = 0 pada metrik 3D (∂R dengan beda hingga orde 4)', tick => {
    for (const id of ['S3', 'H3', 'heis', 'S2R']) for (let k = 0; k < 3; k++) { tick(); const x = [R(0.5, 2.5), R(0.5, 2.5), R(-1, 1)], b = DG.bianchi2(DG.CH[id], x); if (b.rel > 1e-8) return id + ' ' + b.rel; }
  });
  check('3.5', 'Kelengkungan seksional Heisenberg (Milnor 1976): −3/4, 1/4, 1/4; S = −1/2; S³: K ≡ 1; de Sitter 2D: S = 2', tick => {
    for (let k = 0; k < 10; k++) { tick(); const x = [R(-1, 1), R(-1, 1), R(-1, 1)], cv = DG.curvature(DG.CH.heis, x), e1 = [1, 0, 0], e2 = [0, 1, x[0]], e3 = [0, 0, 1];
      if (!close(DG.sectional(cv, e1, e2), -0.75, 1e-12) || !close(DG.sectional(cv, e1, e3), 0.25, 1e-12) || !close(DG.sectional(cv, e2, e3), 0.25, 1e-12) || !close(cv.S, -0.5, 1e-12)) return 'heis';
      const c3 = DG.curvature(DG.CH.S3, [R(0.4, 2.7), R(0.4, 2.7), R(-3, 3)]), X = [R(-1, 1), R(-1, 1), R(-1, 1)], Y = [R(-1, 1), R(-1, 1), R(-1, 1)];
      if (!close(DG.sectional(c3, X, Y), 1, 1e-10)) return 'S3';
      if (!close(DG.curvature(DG.CH.ds2, [R(-1, 1), R(-1, 1)]).S, 2, 1e-10)) return 'de Sitter 2D: S = 2'; }
  });
  check('3.5', 'Holonomi = ∬K dA (mod 2π) untuk loop yang membatasi cakram (Gauss–Bonnet lokal)', tick => {
    for (const id of ['sph', 'parab', 'hyp', 'torus', 'disk']) for (let k = 0; k < 3; k++) { tick(); const c = DG.CH[id], x0 = id === 'disk' ? [R(-0.3, 0.3), R(-0.3, 0.3)] : rpt(id), rho = id === 'disk' ? 0.3 : 0.35;
      if (id === 'sph') x0[0] = Math.max(0.8, Math.min(2.3, x0[0]));
      const tr = DG.transport(c, DG.circlePath(x0, rho), [1, 0.2], 800), V1 = tr[tr.length - 1].V, ang = DG.rotAngle(c.g(tr[0].x), [1, 0.2], V1), iK = DG.wrap(DG.intKDisk(c, x0, rho));
      if (Math.abs(DG.wrap(ang - iK)) > 1e-8) return id + ' ' + ang + ' vs ' + iK; }
    tick(); const cone = DG.transport('cone', t => ({ x: [0.8, -Math.PI + DG.TAU * t], xd: [0, DG.TAU] }), [1, 0], 800), V = cone[cone.length - 1].V, a = DG.rotAngle(DG.CH.cone.g([0.8, 0]), [1, 0], V);
    if (Math.abs(DG.wrap(a - DG.TAU * (1 - Math.sin(0.5)))) > 1e-9) return 'kerucut: defisit sudut';
  });
  check('3.5', 'Geodesik: g(γ̇,γ̇) kekal; lingkaran besar menutup setelah 2π dengan ganti chart; kelengkapan', tick => {
    tick(); const x0 = [0.3, 0.1], g = DG.CH.stN.g(x0), r = DG.geodesic('stN', x0, [0, 1 / Math.sqrt(g[1][1])], DG.TAU, 2000, { atlas: 'sphere' });
    const P0 = DG.CH.stN.X(x0), P1 = r.pts[r.pts.length - 1].P; if (r.events.length < 1 || Math.hypot(P1[0] - P0[0], P1[1] - P0[1], P1[2] - P0[2]) > 1e-9 || r.drift > 1e-9) return 'lingkaran besar';
    tick(); const e = DG.geodesic('edisk', [0, 0], [1, 0], 3, 3000); if (e.stop !== 'domain' || Math.abs(e.tEnd - 1) > 2e-3) return 'cakram Euklides harus berhenti di t≈1';
    tick(); const pd = DG.geodesic('disk', [0, 0], [0.5, 0], 10, 4000), l = pd.pts[pd.pts.length - 1].x; if (pd.stop || !close(Math.hypot(l[0], l[1]), Math.tanh(5), 1e-9)) return 'cakram Poincaré: r(t) = tanh(t/2)';
  });
  check('3.6', 'Bundle Möbius: setiap seksi punya nol (jumlah ganjil); silinder punya seksi tanpa nol', tick => {
    for (let k = 0; k < 40; k++) { tick(); const coef = { a0: R(-1, 1), a: [R(-1, 1), R(-1, 1)], b: [R(-1, 1), R(-1, 1)] };
      const z = DG.zeros1(DG.section(coef, true)).length; if (z % 2 !== 1) return 'Möbius: ' + z + ' nol'; }
    tick(); if (DG.zeros1(DG.section({ a0: 1, a: [0.3], b: [0.2] }, false)).length) return 'silinder';
  });
  check('3.6', 'Poincaré–Hopf: Σ indeks = χ (S²: 2, T²: 0)', tick => {
    for (const w of [{ grad: 1 }, { rot: 1 }, { dipole: 1 }, { grad: 1, rot: 0.7 }, { tilt: 1, dipole: 0.6 }]) { tick(); if (DG.sphereZeros(DG.sphereField(w)).sum !== 2) return 'S² ' + JSON.stringify(w); }
    for (const k of ['phi', 'gradx', 'mix']) { tick(); if (DG.torusZeros(DG.TFIELD[k]).sum !== 0) return 'T² ' + k; }
  });
  check('3.6', 'Monopol: ∫F = 2πn untuk n bulat; transisi e^{inφ} tidak bernilai tunggal bila n tak bulat', tick => {
    for (const n of [-2, -1, 1, 2, 3]) { tick(); const m = DG.monopole(n); if (!close(m.chern, n, 1e-12) || !m.singleValued) return 'n=' + n; }
    tick(); if (DG.monopole(0.5).singleValued) return 'n = 1/2';
  });
  check('3.6', 'Gauge SU(2): F′ = gFg⁻¹, tr F² dan loop Wilson invarian, holonomi terkonjugasi; U(1): F dan ∮a invarian', tick => {
    for (const pk in DG.SU2POT) for (const gk in DG.SU2GAUGE) { tick(); const r = DG.analyzeGauge('su2', pk, gk, R(0.3, 1), R(0.3, 1), [R(-0.5, 0.5), R(-0.5, 0.5)], 0.5); if (r.rows.some(z => z.verdict === 'fail')) return pk + '/' + gk; }
    for (const pk in DG.U1POT) for (const gk in DG.U1GAUGE) { tick(); const r = DG.analyzeGauge('u1', pk, gk, R(0.3, 1.5), R(0.3, 1), [R(-0.5, 0.5), R(-0.5, 0.5)], 0.6); if (r.rows.some(z => z.verdict === 'fail')) return pk + '/' + gk; }
  });
  check('3.6', 'Holonomi loop kecil: U = 1 − ε²F + O(ε³)', tick => {
    const apot = x => DG.SU2POT.lokal.f(x, 0.8), p = [0.3, -0.2], f = DG.su2F(apot, p); let prev = null;
    for (const e of [0.1, 0.05, 0.025]) { tick(); const U = DG.holonomySU2(apot, DG.squareLoop(p, e), 400), err = DG.C2.norm(DG.C2.sub(U, DG.C2.sub(DG.C2.I(), DG.C2.sc(DG.su2(f), e * e)))) / (e * e);
      if (prev !== null && !(err < 0.6 * prev)) return 'orde konvergensi'; prev = err; }
  });
  check('3.7', 'Mesin invariansi: tidak ada baris gagal; Γ berubah takhomogen; skalar sama', tick => {
    for (const id in DG.SCN) { tick(); const r = DG.analyze(id); const bad = r.rows.filter(z => z.verdict === 'fail'); if (bad.length) return id + ': ' + bad.map(z => z.key + ' ' + z.res).join(', '); }
    tick(); const pol = DG.analyze('polar').rows.find(z => z.key === 'Gam'); if (!pol.zeroA || pol.zeroB) return 'polar: Γ harus nol di Kartesius dan tak nol di polar';
    tick(); const d = DG.analyze('diffpar'); if (d.iso || d.rows.find(z => z.key === 'Knat').verdict !== 'inv') return 'naturalitas K';
  });
  return out;
}
const api = { run: run };
if (typeof module === 'object' && module.exports) module.exports = api; else root.DGSelfTest = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
