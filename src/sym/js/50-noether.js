/* 5.5 Noether, pecahnya simetri, gauge global vs lokal */
const NPRE = {
  bebas: ['partikel bebas', '(vx^2+vy^2)/2', 2, [1, 0, 0.3, 0.5]],
  sentral: ['gaya sentral', '(vx^2+vy^2)/2 + 1/sqrt(x^2+y^2)', 2, [1, 0, 0, 1.1]],
  grav: ['gravitasi seragam', '(vx^2+vy^2)/2 - y', 2, [0, 0, 1, 2]],
  aniso: ['osilator anisotropik', '(vx^2+vy^2)/2 - (x^2+4*y^2)/2', 2, [1, 0.5, 0, 0.3]],
  magnet: ['medan magnet seragam', '(vx^2+vy^2)/2 + (x*vy - y*vx)/2', 2, [1, 0, 0, 0.6]],
  paksa: ['osilator dipaksa (1D)', 'vx^2/2 - x^2/2 + x*cos(1.3*t)', 1, [1, 0]]
};
widget('sy-noether', el => {
  const cv = $('#no-cv', el), ro = $('#no-ro', el), inp = $('#no-L', el), sd = $('#no-d', el);
  let pk = 'sentral', s0 = NPRE[pk][3].slice();
  const par = rngUI($('#no-par', el), [{ k: 'T', l: 'waktu T', min: 2, max: 30, step: 1, v: 12, f: v => String(v) }, { k: 'h', l: 'langkah h', min: 0.002, max: 0.1, step: 0.002, v: 0.01, f: v => fN(v, 3) }], () => draw());
  const setP = k => { pk = k; inp.value = NPRE[k][1]; sd.value = String(NPRE[k][2]); s0 = NPRE[k][3].slice(); };
  segBtns($('#no-p', el), Object.keys(NPRE).map(k => [k, NPRE[k][0]]), pk, v => { setP(v); draw(); });
  inp.addEventListener('change', () => { pk = null; s0 = +sd.value === 1 ? [1, 0] : [1, 0, 0.2, 0.8]; draw(); }); sd.addEventListener('change', () => { pk = null; s0 = +sd.value === 1 ? [1, 0] : [1, 0, 0.2, 0.8]; draw(); });
  setP(pk);
  function draw() {
    const c = ctx(cv), x = c.x, nd = +sd.value, keys = nd === 1 ? ['E', 'px'] : ['E', 'px', 'py', 'Lz'];
    let S, tr; try { S = SY.lagrangian(inp.value, nd); tr = SY.integrateL(S, s0, par.T, par.h); } catch (e) { errBox(ro, e); return; }
    const tests = {}; keys.forEach(k => (tests[k] = SY.symmetryTest(S, k)));
    const drift = {}; keys.forEach(k => { const c0 = tr[0].c[k]; drift[k] = tr.map(p => Math.abs(p.c[k] - c0)); });
    const mag = pk === 'magnet', mq = mag ? tr.map(p => [p.c.px - p.s[1] / 2, p.c.py + p.s[0] / 2]) : null, mqd = mag ? [0, 1].map(i => Math.max(...mq.map(v => Math.abs(v[i] - mq[0][i])))) : null;
    /* kiri: lintasan */
    const W2 = c.W / 2 - 6, pts = tr.map(p => (nd === 1 ? [p.t, p.s[0]] : [p.s[0], p.s[1]])), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    let x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys); const pd = 0.08 * Math.max(x1 - x0, y1 - y0, 0.5); x0 -= pd; x1 += pd; y0 -= pd; y1 += pd;
    if (nd === 2) { const m = Math.max(x1 - x0, y1 - y0) / 2, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; x0 = cx - m; x1 = cx + m; y0 = cy - m; y1 = cy + m; }
    const pv = plotView(W2, c.H, x0, x1, y0, y1, 26);
    if (nd === 2 && x0 < 0 && x1 > 0 && y0 < 0 && y1 > 0) { seg2(x, pv.X(x0), pv.Y(0), pv.X(x1), pv.Y(0), AL(P.ink, 0.15), 1); seg2(x, pv.X(0), pv.Y(y0), pv.X(0), pv.Y(y1), AL(P.ink, 0.15), 1); }
    path(x, pts.map(p => [pv.X(p[0]), pv.Y(p[1])]), P.blue, 1.6); dot(x, pv.X(pts[0][0]), pv.Y(pts[0][1]), 5, P.yel, P.ink);
    lbl(x, nd === 1 ? 'x(t)' : 'lintasan (x, y)', 8, 34, P.ink, 'left', 11);
    /* kanan: log penyimpangan */
    const pr = plotView(W2, c.H, 0, par.T, -16, 1, 26), ox = c.W / 2 + 6, cols = { E: P.ink, px: P.blue, py: P.red, Lz: P.yelt };
    x.save(); x.translate(ox, 0); [-15, -12, -9, -6, -3, 0].forEach(v => { seg2(x, pr.X(0), pr.Y(v), pr.X(par.T), pr.Y(v), AL(P.ink, 0.08), 1); lbl(x, String(v), 2, pr.Y(v), P.mut, 'left', 9); });
    keys.forEach((k, i) => { path(x, tr.map((p, j) => [pr.X(p.t), pr.Y(Math.max(-16, Math.log10(drift[k][j] + 1e-17)))]), cols[k], tests[k].sym ? 2 : 1.2, tests[k].sym ? null : [5, 3]); lbl(x, k + (tests[k].sym ? ' (simetri)' : ''), W2 - 6, 40 + 14 * i, cols[k], 'right', 10); });
    if (mag) [0, 1].forEach(i => path(x, mq.map((v, j) => [pr.X(tr[j].t), pr.Y(Math.max(-16, Math.log10(Math.abs(v[i] - mq[0][i]) + 1e-17)))]), i ? P.red : P.blue, 1, [2, 2]));
    x.restore(); lbl(x, 'log₁₀ |Q(t) − Q(0)|', ox + 8, 34, P.ink, 'left', 11);
    $('#no-lab', el).textContent = 'garis tebal: generator yang merupakan simetri; putus-putus: bukan simetri' + (mag ? '; titik-titik: muatan termodifikasi' : '');
    const nm = { E: 'translasi waktu → E', px: 'translasi x → p_x', py: 'translasi y → p_y', Lz: 'rotasi → L_z' };
    const rows = keys.map(k => { const dr = Math.max(...drift[k]); return [nm[k], 'max|δL| = ' + eT(tests[k].max) + ' → ' + (tests[k].sym ? 'simetri' : 'bukan simetri') + '; drift ' + eT(dr) + ' ' + (tests[k].sym ? (dr < 1e-7 ? badge('ok') + ' kekal (sampai galat RK4)' : badge('no') + ' drift melebihi galat integrator') : (dr > 1e-4 ? 'tidak kekal' : 'kebetulan kecil di lintasan ini'))]; });
    if (mag) rows.push(['simetri kuasi', 'translasi x: δL = v_y/2 = d/dt(y/2), jadi Q_x = p_x − y/2 kekal (drift ' + eT(mqd[0]) + ' ' + ok(mqd[0] < 1e-7) + '); begitu pula Q_y = p_y + x/2 (drift ' + eT(mqd[1]) + '). Momentum kanonik p_x sendiri tidak kekal; Q bergantung pada pilihan gauge potensial vektor.']);
    if (pk === 'paksa') rows.push(['catatan', 'L bergantung eksplisit pada t: energi tidak kekal, sesuai Noether (bukan karena galat numerik)']);
    rows.push(['integrator', 'RK4, h = ' + fN(par.h, 3) + ', ' + (tr.length - 1) + ' langkah: muatan kekal hanya sampai galat pemotongan RK4 (bukan metode simplektik)']);
    rows.push(['status', STS.num + ' uji δL pada 200 sampel bukan bukti simbolik; ' + STS.thm + ' Noether']);
    ro.innerHTML = kv(rows);
  }
  return draw;
});

widget('sy-ssb', el => {
  const cv = $('#sb-cv', el), ro = $('#sb-ro', el);
  const par = rngUI($('#sb-par', el), [{ k: 'lam', l: 'λ', min: 0.5, max: 4, step: 0.1, v: 2 }, { k: 'v', l: 'v', min: 0.4, max: 1.4, step: 0.01, v: 1 }, { k: 'h', l: 'h (pemecah)', min: -0.2, max: 0.2, step: 0.005, v: 0 }, { k: 'a0', l: 'sudut awal', min: 0, max: 6.28, step: 0.01, v: 0.6 }], () => draw());
  const S3 = scene3(cv, { redraw: () => draw(), R: 1.9, pitch: 0.95, yaw: 0.4 });
  function draw() {
    const { lam, v, h, a0 } = par, src = (lam / 4) + '*(a^2+b^2-' + (v * v) + ')^2 + ' + h + '*a', r = SY.potentialMin(src, [v * Math.cos(a0) * 0.9, v * Math.sin(a0) * 0.9]);
    const r2 = SY.potentialMin(src, [v * Math.cos(a0 + 2.5) * 0.9, v * Math.sin(a0 + 2.5) * 0.9]), Vf = (a, b) => lam / 4 * (a * a + b * b - v * v) ** 2 + h * a;
    const sc = 1.2 / Math.max(1, v * 1.4), zs = 0.9 / Math.max(0.05, lam / 4 * v ** 4), mesh = { P: [] };
    for (let i = 0; i <= 22; i++) { mesh.P.push([]); for (let j = 0; j <= 40; j++) { const rr = 1.3 * v * i / 22, th = TAU * j / 40, a = rr * Math.cos(th), b = rr * Math.sin(th); mesh.P[i].push([a * sc, b * sc, Math.min(1.2, Vf(a, b) * zs) - 0.3]); } }
    const S = S3.begin(); S.surf(mesh, null, { alpha: 0.32 });
    const ring = [...Array(81).keys()].map(k => { const t = TAU * k / 80; return [v * Math.cos(t) * sc, v * Math.sin(t) * sc, Vf(v * Math.cos(t), v * Math.sin(t)) * zs - 0.3]; }); S.curve(ring, AL(P.ink, 0.6), 1.2, [4, 3]);
    const H = r.f.hess(r.z)[0], m0 = r.eig[0], ev = Math.abs(H[0][1]) > 1e-12 ? [H[0][1], m0 - H[0][0]] : (H[0][0] <= H[1][1] ? [1, 0] : [0, 1]), en = Math.hypot(ev[0], ev[1]), u = [ev[0] / en, ev[1] / en];
    const pz = [r.z[0] * sc, r.z[1] * sc, r.V * zs - 0.3]; S.dot(pz, P.yel, 6, null, 0.3); S.arrow(pz, [u[0] * 0.5, u[1] * 0.5, 0], P.blue, 2.4, 'Goldstone', 0.3); S.arrow(pz, [-u[1] * 0.35, u[0] * 0.35, 0], P.red, 2, 'radial', 0.3);
    S.end(); $('#sb-lab', el).textContent = 'permukaan V(a, b) (tinggi dipotong); garis putus: |φ| = v';
    const nzero = r.eig.filter(e => Math.abs(e) < 1e-8).length, same = Math.hypot(r.z[0] - r2.z[0], r.z[1] - r2.z[1]) < 1e-6;
    const rows = [['minimum', 'φ = ' + fN(r.z[0], 5) + ' + ' + fN(r.z[1], 5) + 'i, |φ| = ' + fN(Math.hypot(r.z[0], r.z[1]), 6) + ', V = ' + fN(r.V, 6) + ' (|∇V| = ' + eT(r.grad) + ')'],
      ['nilai eigen Hessian', fN(r.eig[0], 6) + ', ' + fN(r.eig[1], 6) + ' (rumus radial 2λv² = ' + fN(2 * lam * v * v, 6) + ')'],
      ['mode tanpa massa', nzero + (h === 0 ? ' = dim U(1) − dim {e} = 1 (hitungan Goldstone)' : '')],
      ['dua titik awal', same ? 'minimum yang sama: simetri sudah dipecah secara eksplisit oleh h' : 'minimum berbeda di lingkaran yang sama: pilihan vakum, keduanya dihubungkan oleh rotasi U(1)']];
    if (h !== 0) rows.push(['pemecah eksplisit', 'nilai eigen terkecil ' + fN(r.eig[0], 5) + ' vs orde pertama |h|/v = ' + fN(Math.abs(h) / v, 5) + ' (mode Goldstone semu)']);
    rows.push(['batas', 'model 2 derajat kebebasan klasik: memilih minimum adalah pilihan keadaan dasar, bukan pecah spontan dalam arti teori medan (butuh volume tak hingga)'], ['status', STS.num + '; tafsiran partikel ' + STS.phy]);
    ro.innerHTML = kv(rows);
  }
  return draw;
});

widget('sy-ring', el => {
  const cv = $('#rg-cv', el), ro = $('#rg-ro', el);
  let mode = 'acak';
  const par = rngUI($('#rg-par', el), [{ k: 'a', l: 'besaran α', min: 0, max: 3.14, step: 0.01, v: 1.2 }, { k: 'N', l: 'N situs', min: 4, max: 16, step: 1, v: 10, f: v => String(v) }, { k: 'seed', l: 'benih', min: 1, max: 20, step: 1, v: 3, f: v => String(v) }], () => draw());
  segBtns($('#rg-m', el), [['global', 'global: α konstan'], ['acak', 'lokal: α_x acak'], ['halus', 'lokal: α_x halus']], mode, v => { mode = v; draw(); });
  function draw() {
    const N = par.N, R = SY.rng(par.seed), psi = [...Array(N)].map(() => { const r = 0.5 + 0.5 * R(), t = TAU * R(); return [r * Math.cos(t), r * Math.sin(t)]; }), th = [...Array(N)].map(() => 1.6 * (R() - 0.5));
    const al = [...Array(N)].map((_, k) => (mode === 'global' ? par.a : mode === 'acak' ? par.a * (2 * R() - 1) * 2 : par.a * Math.sin(TAU * k / N)));
    const g = SY.ringGauge(psi, th, al), E0n = SY.ringEnergy(psi), E1n = SY.ringEnergy(g.psi), E0c = SY.ringEnergy(psi, th), E1c = SY.ringEnergy(g.psi, g.th), wrap = t => ((t % TAU) + TAU) % TAU;
    const H0 = wrap(th.reduce((s, t) => s + t, 0)), H1 = wrap(g.th.reduce((s, t) => s + t, 0)), dpsi = Math.max(...psi.map((z, k) => Math.hypot(z[0] - g.psi[k][0], z[1] - g.psi[k][1])));
    const c = ctx(cv), x = c.x, half = c.W / 2, Rr = Math.min(half, c.H) * 0.33;
    [[psi, th, 'sebelum'], [g.psi, g.th, 'sesudah']].forEach(([ps, tt, nm], side) => { const cx = half * side + half / 2, cy = c.H / 2 + 8;
      for (let k = 0; k < N; k++) { const a0 = TAU * k / N - Math.PI / 2, a1 = TAU * (k + 1) / N - Math.PI / 2; x.beginPath(); x.arc(cx, cy, Rr, a0, a1); x.strokeStyle = kcol(Math.sin(tt[k]), 0.6); x.lineWidth = 5 + 4 * Math.abs(Math.sin(tt[k])); x.stroke(); }
      for (let k = 0; k < N; k++) { const a = TAU * k / N - Math.PI / 2, px = cx + Rr * Math.cos(a), py = cy + Rr * Math.sin(a), z = ps[k], L = 30; dot(x, px, py, 4, P.ink); arrow(x, px, py, px + L * z[0], py - L * z[1], P.blue, 2, 7); }
      lbl(x, nm, cx, 30, P.ink, 'center', 12); });
    $('#rg-lab', el).textContent = 'panah: ψ_x di bidang kompleks; warna busur: sin θ_x (merah +, biru −)';
    ro.innerHTML = kv([['α', mode === 'global' ? 'α = ' + fN(par.a, 3) + ' di semua situs' : 'α_x berbeda tiap situs (' + (mode === 'acak' ? 'acak' : 'α_x = a sin(2πx/N)') + ')'],
      ['konfigurasi berubah?', 'max |ψ′ − ψ| = ' + fN(dpsi, 4) + ': komponennya berubah'],
      ['energi naif', fN(E0n, 10) + ' → ' + fN(E1n, 10) + ' ' + (Math.abs(E1n - E0n) < 1e-12 * (1 + E0n) ? badge('ok') + ' invarian' : badge('no') + ' tidak invarian')],
      ['energi kovarian', fN(E0c, 10) + ' → ' + fN(E1c, 10) + ' ' + ok(Math.abs(E1c - E0c) < 1e-12 * (1 + E0c))],
      ['holonomi Σθ mod 2π', fN(H0, 10) + ' → ' + fN(H1, 10) + ' ' + ok(Math.abs(H1 - H0) < 1e-12 || Math.abs(Math.abs(H1 - H0) - TAU) < 1e-12)],
      ['tafsiran', mode === 'global' ? 'simetri global: energi naif sudah invarian; muatan Noether yang terkait adalah Σ|ψ_x|² untuk dinamika yang menghormatinya' : 'gauge lokal: hanya energi yang memakai tautan yang invarian. Kedua konfigurasi menggambarkan keadaan fisis yang sama; yang dapat diamati hanyalah besaran invarian seperti holonomi'],
      ['bukan perubahan koordinat', 'situs x tidak berpindah; yang berubah adalah cara mengidentifikasi serat ℂ di atas tiap situs'],
      ['status', STS.num + ' presisi mesin; identitas ' + STS.eks + ' secara aljabar']]);
  }
  return draw;
});
