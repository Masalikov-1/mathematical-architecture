/* 3.4 Koneksi: tabel Christoffel dan laboratorium transport sejajar */
const DISKX = DG.chart({ id: 'diskX', name: 'cakram Poincaré', coords: ['x', 'y'], labels: ['x', 'y'], g: [['4/(1-x^2-y^2)^2', '0'], ['0', '4/(1-x^2-y^2)^2']], X: ['x', 'y', '0'], K: '-1',
  inv: p => [p[0], p[1]], ok: x => x[0] * x[0] + x[1] * x[1] < 0.9999, inDom: x => x[0] * x[0] + x[1] * x[1] < 1, dom: [[-0.99, 0.99], [-0.99, 0.99]] });
widget('dv-gamma', el => {
  const ro = $('#ga-ro', el), R = DG.PARAMS.R, r = DG.PARAMS.r;
  const cot = t => Math.cos(t) / Math.sin(t);
  const conf = (s1, s2) => (k, i, j) => { const ds = [s1, s2], d = (a, b) => (a === b ? 1 : 0); return d(k, i) * ds[j] + d(k, j) * ds[i] - d(i, j) * ds[k]; };
  const MET = {
    plane: { ch: DG.CH.plane, x: [0.6, -0.4], an: () => 0 },
    polar: { ch: DG.CH.polar, x: [1.2, 0.5], an: (k, i, j, x) => (k === 0 && i === 1 && j === 1 ? -x[0] : k === 1 && i + j === 1 ? 1 / x[0] : 0) },
    sph: { ch: DG.CH.sph, x: [1.0, 0.4], an: (k, i, j, x) => (k === 0 && i === 1 && j === 1 ? -Math.sin(x[0]) * Math.cos(x[0]) : k === 1 && i + j === 1 ? cot(x[0]) : 0) },
    stN: { ch: DG.CH.stN, x: [0.5, -0.3] },
    torus: { ch: DG.CH.torus, x: [0.7, 0.2], an: (k, i, j, x) => { const F = R + r * Math.cos(x[0]); return k === 0 && i === 1 && j === 1 ? F * Math.sin(x[0]) / r : k === 1 && i + j === 1 ? -r * Math.sin(x[0]) / F : 0; } },
    parab: { ch: DG.CH.parab, x: [0.5, 0.3] }, hyp: { ch: DG.CH.hyp, x: [0.4, 0.2] },
    disk: { ch: DG.CH.disk, x: [0.3, 0.4], an: (k, i, j, x) => { const q = 1 - x[0] * x[0] - x[1] * x[1]; return conf(2 * x[0] / q, 2 * x[1] / q)(k, i, j); } },
    half: { ch: DG.CH.half, x: [0.2, 0.8], an: (k, i, j, x) => conf(0, -1 / x[1])(k, i, j) },
    heis: { ch: DG.CH.heis, x: [0.5, -0.2, 0.3], dom: [[-1.5, 1.5], [-1.5, 1.5], [-1.5, 1.5]] }, S3: { ch: DG.CH.S3, x: [0.9, 1.1, 0.3], dom: [[0.2, 2.9], [0.2, 2.9], [-3, 3]] }
  };
  let mid = 'polar', x = MET.polar.x.slice(), par = null;
  segBtns($('#ga-m', el), Object.keys(MET).map(k => [k, MET[k].ch.name]), mid, v => { mid = v; x = MET[v].x.slice(); ui(); });
  function ui() {
    const ch = MET[mid].ch, d = MET[mid].dom || ch.dom;
    par = rngUI($('#ga-par', el), ch.labels.map((l, i) => ({ k: 'x' + i, l: l, min: (d[i] || [0.2, 2.9])[0], max: (d[i] || [0.2, 2.9])[1], step: 0.01, v: x[i] })), () => { x = ch.labels.map((_, i) => par['x' + i]); draw(); });
    draw();
  }
  function draw() {
    const m = MET[mid], ch = m.ch, n = ch.n, rows = [];
    try {
      if (!ch.inDom(x)) throw new Error('titik di luar domain chart');
      const J = ch.metric.jet1(x), G = DG.christoffel(ch, x), T = DG.maxAbs(DG.torsion(G)), Q = DG.maxAbs(DG.nablaMetric(G, J.g, J.dg));
      const L = ch.labels; let body = '';
      for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = i; j < n; j++) {
        const v = G[k][i][j], a = m.an ? m.an(k, i, j, x) : null; if (Math.abs(v) < 1e-13 && (a === null || Math.abs(a) < 1e-13)) continue;
        body += '<tr><td>Γ^' + L[k] + '_' + L[i] + L[j] + '</td><td class="v">' + fN(v, 10) + '</td><td class="v">' + (a === null ? '—' : fN(a, 10)) + '</td><td class="v">' + (a === null ? '—' : eT(Math.abs(v - a))) + '</td></tr>';
      }
      ro.innerHTML = kv([['metrik', esc(ch.name) + ', titik ' + vT(x, 3)], ['g', mT(J.g, 5)], ['max |T^k_ij|', eT(T) + ' ' + badge(T < 1e-13 ? 'ok' : 'no') + ' bebas torsi'], ['max |(∇g)_kij|', eT(Q) + ' ' + badge(Q < 1e-11 * Math.max(1, DG.maxAbs(J.dg)) ? 'ok' : 'no') + ' kompatibel metrik']]) +
        '<div class="scroll"><table class="inv-tab"><thead><tr><th>komponen</th><th>dari rumus Christoffel (AD)</th><th>rumus tertutup</th><th>selisih</th></tr></thead><tbody>' + (body || '<tr><td colspan="4">semua Γ^k_ij = 0 di chart ini</td></tr>') + '</tbody></table></div>';
    } catch (e) { errBox(ro, e); }
  }
  ui();
});

widget('dv-transport', el => {
  const cv = $('#tp-cv', el), pl = $('#tp-pl', el), ro = $('#tp-ro', el);
  const TA = DG.TAU, sph = DG.CH.sph;
  const SF = {
    bidang: { ch: DG.CH.plane, R: 1.8, paths: {
      lingkaran: s => ({ f: DG.circlePath([0, 0], 0.4 + 0.9 * s), closed: true, disk: [[0, 0], 0.4 + 0.9 * s] }),
      persegi: s => { const h = 0.3 + 0.8 * s, P4 = [[-h, -h], [h, -h], [h, h], [-h, h]]; return { f: DG.concatPath([0, 1, 2, 3].map(i => DG.linePath(P4[i], P4[(i + 1) % 4]))), closed: true, flatSquare: true }; },
      garis: s => ({ f: DG.linePath([-1.3, -0.6], [-1.3 + 2.6 * (0.3 + 0.7 * s), 0.9]), closed: false }) } },
    bola: { ch: sph, R: 1.25, paths: {
      lintang: s => { const t0 = 0.25 + 2.6 * s; return { f: t => ({ x: [t0, -Math.PI + TA * t], xd: [0, TA] }), closed: true, cap: t0 }; },
      'segitiga geodesik': s => { const A = [1, 0, 0], B = [0, 1, 0], z = 0.2 + 0.75 * s, C = [Math.SQRT1_2 * Math.sqrt(1 - z * z), Math.SQRT1_2 * Math.sqrt(1 - z * z), z];
        return { f: DG.concatPath([DG.greatArc(A, B), DG.greatArc(B, C), DG.greatArc(C, A)].map(g => DG.ambientPath(sph, g))), closed: true, tri: [A, B, C] }; },
      'lingkaran kecil': s => ({ f: DG.circlePath([1.3, 0.5], 0.15 + 0.6 * s), closed: true, disk: [[1.3, 0.5], 0.15 + 0.6 * s] }) } },
    kerucut: { ch: DG.CH.cone, R: 1.3, paths: {
      'keliling puncak': s => { const r0 = 0.3 + 1.2 * s; return { f: t => ({ x: [r0, -Math.PI + TA * t], xd: [0, TA] }), closed: true, apex: true }; },
      'lingkaran lepas': s => ({ f: DG.circlePath([1.2, 0], 0.15 + 0.7 * s), closed: true, disk: [[1.2, 0], 0.15 + 0.7 * s] }) } },
    torus: { ch: DG.CH.torus, R: 2.1, paths: {
      'lingkaran kecil': s => ({ f: DG.circlePath([0.4, 0.5], 0.2 + 0.9 * s), closed: true, disk: [[0.4, 0.5], 0.2 + 0.9 * s] }),
      'ekuator luar': () => ({ f: t => ({ x: [0, -Math.PI + TA * t], xd: [0, TA] }), closed: true, nondisk: 'loop ini mengelilingi lubang torus; tidak membatasi cakram' }),
      meridian: () => ({ f: t => ({ x: [-Math.PI + TA * t, 0.3], xd: [TA, 0] }), closed: true, nondisk: 'meridian tidak membatasi cakram di torus' }) } },
    paraboloid: { ch: DG.CH.parab, R: 1.5, paths: {
      'lingkaran pusat': s => ({ f: DG.circlePath([0, 0], 0.2 + 1.1 * s), closed: true, disk: [[0, 0], 0.2 + 1.1 * s] }),
      'lingkaran lepas': s => ({ f: DG.circlePath([0.6, 0.3], 0.1 + 0.6 * s), closed: true, disk: [[0.6, 0.3], 0.1 + 0.6 * s] }) } },
    hiperboloid: { ch: DG.CH.hyp, R: 1.7, paths: {
      leher: () => ({ f: t => ({ x: [0, -Math.PI + TA * t], xd: [0, TA] }), closed: true, nondisk: 'leher mengelilingi hiperboloid; tidak membatasi cakram' }),
      'lingkaran kecil': s => ({ f: DG.circlePath([0.3, 0.5], 0.1 + 0.6 * s), closed: true, disk: [[0.3, 0.5], 0.1 + 0.6 * s] }) } },
    'cakram Poincaré': { ch: DISKX, R: 1.05, paths: { 'lingkaran pusat': s => ({ f: DG.circlePath([0, 0], 0.1 + 0.75 * s), closed: true, disk: [[0, 0], 0.1 + 0.75 * s] }),
      'lingkaran lepas': s => ({ f: DG.circlePath([0.35, 0.1], 0.05 + 0.4 * s), closed: true, disk: [[0.35, 0.1], 0.05 + 0.4 * s] }) } }
  };
  const OM = [0.7, -0.4], JM = [[0, -1], [1, 0]];
  const CONN = { 'Levi-Civita': null, 'bertorsi (ω konstan)': () => [0, 1].map(a => [0, 1].map(k => [0, 1].map(b => OM[k] * JM[a][b]))), 'tak kompatibel (Γ¹₁₁ = 0.8)': () => [[[0.8, 0], [0, 0]], [[0, 0], [0, 0]]] };
  let sid = 'bola', pid = 'lintang', cid = 'Levi-Civita', res = null, key = '';
  const par = rngUI($('#tp-par', el), [{ k: 's', l: 'ukuran', min: 0, max: 1, step: 0.01, v: 0.35 }, { k: 'a', l: 'sudut V(0)', min: -3.14, max: 3.14, step: 0.01, v: 0.3, f: v => fN(v * 180 / Math.PI, 0) + '°' }, { k: 't', l: 't', min: 0, max: 1, step: 0.005, v: 1 }], () => draw());
  const S = scene3(cv, { redraw: () => draw(), R: 1.25 });
  const setP = () => { const ks = Object.keys(SF[sid].paths); pid = ks[0]; segBtns($('#tp-p', el), ks.map(k => [k, k]), pid, v => { pid = v; draw(); }); };
  segBtns($('#tp-s', el), Object.keys(SF).map(k => [k, k]), sid, v => { sid = v; S.st.R = SF[v].R; setP(); $('#tp-cw', el).hidden = v !== 'bidang'; if (v !== 'bidang') cid = 'Levi-Civita'; draw(); });
  segBtns($('#tp-c', el), Object.keys(CONN).map(k => [k, k]), cid, v => { cid = v; draw(); });
  setP(); $('#tp-cw', el).hidden = true;
  function compute() {
    const s = SF[sid], ch = s.ch, pp = s.paths[pid](par.s), q0 = pp.f(0), g0 = ch.g(q0.x);
    /* V(0): satuan menurut g, bersudut a terhadap ∂₁ dalam bingkai ortonormal */
    const e1 = [1 / Math.sqrt(g0[0][0]), 0], w2 = [-g0[0][1] / g0[0][0], 1], n2 = Math.sqrt(DG.gdot(g0, w2, w2)), e2 = [w2[0] / n2, w2[1] / n2];
    const V0 = [Math.cos(par.a) * e1[0] + Math.sin(par.a) * e2[0], Math.cos(par.a) * e1[1] + Math.sin(par.a) * e2[1]];
    const Gam = CONN[cid] ? CONN[cid] : null;
    const tr = DG.transport(ch, pp.f, V0, 720, Gam || undefined);
    return { pp: pp, tr: tr, V0: V0, g0: g0, ch: ch };
  }
  function draw() {
    const k2 = sid + pid + cid + par.s.toFixed(3) + par.a.toFixed(3);
    if (k2 !== key) { key = k2; try { res = compute(); } catch (e) { res = { err: e }; } }
    if (res.err) { errBox(ro, res.err); return; }
    const s = SF[sid], ch = res.ch, tr = res.tr, N = tr.length, it = Math.round(par.t * (N - 1)), Rsc = s.R;
    const amb = (x, V) => DG.chartToAmbient(ch, x, V), w0 = amb(tr[0].x, res.V0), kap = 0.38 * Rsc / Math.max(1e-9, Math.hypot(...w0));
    S.begin();
    S.surf(meshOf(ch, 40, 40), null, { alpha: 0.5, base: P.mut });
    const pts = tr.map(q => ch.X(q.x)); S.curve(pts, P.yelt, 2.6);
    const step = Math.max(1, Math.floor(N / 24));
    for (let i = 0; i <= it; i += step) S.arrow(pts[i], amb(tr[i].x, tr[i].V).map(v => kap * v), AL(P.ink, 0.45), 1.3);
    S.arrow(pts[0], w0.map(v => kap * v), P.blue, 2.6, 'V(0)');
    S.arrow(pts[it], amb(tr[it].x, tr[it].V).map(v => kap * v), P.red, 2.6, it === N - 1 ? 'V(1)' : 'V(t)');
    if (sid !== 'bidang' && sid !== 'cakram Poincaré') S.arrow(pts[it], w0.map(v => kap * v), AL(P.ink, 0.7), 1.4, null, 0.02);
    S.dot(pts[0], P.blue, 4.5);
    S.end();
    /* grafik komponen */
    const c = ctx(pl), x = c.x; let mx = 1e-9; tr.forEach(q => { mx = Math.max(mx, Math.abs(q.V[0]), Math.abs(q.V[1]), Math.sqrt(Math.abs(DG.gdot(ch.g(q.x), q.V, q.V)))); });
    const V = plotView(c.W, c.H, 0, 1, -1.1 * mx, 1.1 * mx, 16);
    seg2(x, V.X(0), V.Y(0), V.X(1), V.Y(0), AL(P.ink, 0.25), 1); seg2(x, V.X(par.t), V.Y(-1.1 * mx), V.X(par.t), V.Y(1.1 * mx), AL(P.ink, 0.3), 1, [3, 3]);
    path(x, tr.map(q => [V.X(q.t), V.Y(q.V[0])]), P.blue, 1.8); path(x, tr.map(q => [V.X(q.t), V.Y(q.V[1])]), P.red, 1.8);
    path(x, tr.map(q => [V.X(q.t), V.Y(Math.sqrt(Math.abs(DG.gdot(ch.g(q.x), q.V, q.V))))]), P.ink, 1.6, [5, 3]);
    lbl(x, 'V¹', c.W - 40, 18, P.blue, 'left', 12); lbl(x, 'V²', c.W - 40, 34, P.red, 'left', 12); lbl(x, '|V|_g', c.W - 54, 50, P.ink, 'left', 12);
    /* ringkasan */
    const q1 = tr[N - 1], g1 = ch.g(q1.x), n0 = Math.sqrt(DG.gdot(res.g0, res.V0, res.V0)), n1 = Math.sqrt(Math.abs(DG.gdot(g1, q1.V, q1.V)));
    const rows = [['V(0) (komponen)', vT(res.V0, 5)], ['V(t) (komponen)', vT(tr[it].V, 5)], ['|V|_g awal → akhir', fN(n0, 9) + ' → ' + fN(n1, 9) + (Math.abs(n1 - n0) < 1e-8 ? ' ' + badge('inv') : ' (berubah: koneksi tidak kompatibel metrik)')]];
    if (CONN[cid]) { const G = CONN[cid](), J = ch.metric.jet1([0, 0]); rows.push(['koneksi', 'max |T| = ' + fN(DG.maxAbs(DG.torsion(G)), 3) + ', max |∇g| = ' + fN(DG.maxAbs(DG.nablaMetric(G, J.g, J.dg)), 3) + ', kelengkungan R = 0 (Γ konstan, suku ΓΓ saling meniadakan)']); }
    if (res.pp.closed) {
      const ang = DG.rotAngle(res.g0, res.V0, q1.V); rows.push(['sudut putar Δϑ', fN(ang, 9) + ' rad = ' + fN(ang * 180 / Math.PI, 4) + '°']);
      let iK = null, why = '';
      if (cid !== 'Levi-Civita') why = 'rumus Gauss–Bonnet hanya untuk Levi-Civita';
      else if (res.pp.disk) iK = DG.intKDisk(ch, res.pp.disk[0], res.pp.disk[1]);
      else if (res.pp.cap) iK = DG.intK('sph', 0, res.pp.cap, -Math.PI, Math.PI);
      else if (res.pp.flatSquare) iK = 0;
      else if (res.pp.tri) { const T3 = res.pp.tri, an = (P0, Q, R) => { const t1 = Q.map((v, i) => v - DG.d3(P0, Q) * P0[i]), t2 = R.map((v, i) => v - DG.d3(P0, R) * P0[i]); return Math.acos(DG.d3(t1, t2) / Math.hypot(...t1) / Math.hypot(...t2)); };
        iK = an(T3[0], T3[1], T3[2]) + an(T3[1], T3[2], T3[0]) + an(T3[2], T3[0], T3[1]) - Math.PI; why = 'luas = jumlah sudut − π (Girard)'; }
      else if (res.pp.apex) why = 'cakram yang dibatasi memuat puncak (titik singular); defisit sudut 2π(1 − sin α) = ' + fN(DG.wrap(TA * (1 - Math.sin(0.5))), 6) + ' (mod 2π)';
      else why = res.pp.nondisk;
      if (iK !== null) { const w = DG.wrap(iK), d = Math.abs(DG.wrap(ang - w)); rows.push(['∬_D K dA', fN(iK, 9) + (Math.abs(w - iK) > 1e-12 ? ' ≡ ' + fN(w, 9) + ' (mod 2π)' : '') + (why ? ' · ' + why : '')], ['Gauss–Bonnet lokal', 'selisih ' + eT(d) + ' ' + badge(d < 1e-6 ? 'inv' : 'fail')]); }
      else rows.push(['Gauss–Bonnet lokal', 'hipotesis tidak terpenuhi: ' + esc(why)]);
    } else rows.push(['lintasan terbuka', 'V(1) hidup di ruang singgung titik lain; yang dapat dibandingkan dengan V(0) hanya besaran skalar seperti |V|_g dan sudut terhadap γ̇.']);
    ro.innerHTML = kv(rows);
  }
  return draw;
});
