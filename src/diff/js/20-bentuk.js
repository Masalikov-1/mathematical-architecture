/* 3.2 Bentuk diferensial: baji dan orientasi, Green pada bidang, Stokes/divergensi/Hodge/tarikan balik */
widget('dv-wedge', el => {
  const cv = $('#wg-cv', el), ro = $('#wg-ro', el);
  let u = [1.6, 0.4], v = [0.5, 1.4];
  const par = rngUI($('#wg-par', el), [{ k: 'a1', l: 'α₁', min: -3, max: 3, step: 0.1, v: 2 }, { k: 'a2', l: 'α₂', min: -3, max: 3, step: 0.1, v: 0.5 }, { k: 'b1', l: 'β₁', min: -3, max: 3, step: 0.1, v: -0.5 }, { k: 'b2', l: 'β₂', min: -3, max: 3, step: 0.1, v: 2 }], () => draw());
  const vw = () => { const r = cv.getBoundingClientRect(); return view(r.width, r.height, -3, 3, -3, 3, 14); };
  dragOn(cv, { hit: p => { const V = vw(); const du = Math.hypot(p[0] - V.X(u[0]), p[1] - V.Y(u[1])), dv = Math.hypot(p[0] - V.X(v[0]), p[1] - V.Y(v[1])); return Math.min(du, dv) < 30 ? (du < dv ? 'u' : 'v') : null; },
    move: (w, p) => { const V = vw(), q = [clamp(V.ix(p[0]), -2.9, 2.9), clamp(V.iy(p[1]), -2.9, 2.9)]; if (w === 'u') u = q; else v = q; draw(); } });
  function family(c, V, a, col) {
    const m = Math.hypot(a[0], a[1]); if (m < 1e-6) return; const K = Math.ceil(m * 4.3);
    for (let k = -K; k <= K; k++) { const c0 = [k * a[0] / (m * m), k * a[1] / (m * m)], d = [-a[1] / m, a[0] / m];
      seg2(c.x, V.X(c0[0] - 6 * d[0]), V.Y(c0[1] - 6 * d[1]), V.X(c0[0] + 6 * d[0]), V.Y(c0[1] + 6 * d[1]), k === 0 ? col : AL(col, 0.5), k === 0 ? 1.6 : 1, [5, 4]); }
  }
  function draw() {
    const c = ctx(cv), V = vw(), a = [par.a1, par.a2], b = [par.b1, par.b2];
    c.x.save(); c.x.beginPath(); c.x.rect(V.X(-3), V.Y(3), V.X(3) - V.X(-3), V.Y(-3) - V.Y(3)); c.x.clip();
    const au = a[0] * u[0] + a[1] * u[1], av = a[0] * v[0] + a[1] * v[1], bu = b[0] * u[0] + b[1] * u[1], bv = b[0] * v[0] + b[1] * v[1];
    const ab = au * bv - av * bu, area = u[0] * v[1] - u[1] * v[0];
    c.x.beginPath(); [[0, 0], u, [u[0] + v[0], u[1] + v[1]], v].forEach((q, i) => (i ? c.x.lineTo(V.X(q[0]), V.Y(q[1])) : c.x.moveTo(V.X(q[0]), V.Y(q[1]))));
    c.x.closePath(); c.x.fillStyle = AL(ab >= 0 ? P.yel : P.mut, 0.35); c.x.fill();
    family(c, V, a, P.blue); family(c, V, b, P.red);
    c.x.restore();
    seg2(c.x, V.X(-3), V.Y(0), V.X(3), V.Y(0), AL(P.ink, 0.3), 1); seg2(c.x, V.X(0), V.Y(-3), V.X(0), V.Y(3), AL(P.ink, 0.3), 1);
    arrow(c.x, V.X(0), V.Y(0), V.X(u[0]), V.Y(u[1]), P.ink, 2.4); arrow(c.x, V.X(0), V.Y(0), V.X(v[0]), V.Y(v[1]), P.ink, 2.4);
    lbl(c.x, 'u', V.X(u[0]) + 8, V.Y(u[1]), P.ink); lbl(c.x, 'v', V.X(v[0]) + 8, V.Y(v[1]), P.ink);
    /* busur orientasi dari u ke v */
    const t0 = Math.atan2(u[1], u[0]), t1 = Math.atan2(v[1], v[0]); let dt = t1 - t0; while (dt > Math.PI) dt -= TAU; while (dt < -Math.PI) dt += TAU;
    c.x.strokeStyle = P.ink; c.x.lineWidth = 1.2; c.x.beginPath(); c.x.arc(V.X(0), V.Y(0), 26, -t0, -t0 - dt, dt > 0); c.x.stroke();
    ro.innerHTML = kv([['α(u), α(v)', fN(au, 3) + ', ' + fN(av, 3)], ['β(u), β(v)', fN(bu, 3) + ', ' + fN(bv, 3)],
      ['(α∧β)(u,v)', fN(ab, 4) + ' = det[α;β]·det[u v] = ' + fN((a[0] * b[1] - a[1] * b[0]) * area, 4)],
      ['(β∧α)(u,v)', fN(bu * av - bv * au, 4) + ' = −(α∧β)(u,v)'], ['(α∧α)(u,v)', fN(au * av - av * au, 4) + ' (selalu 0)'],
      ['dx∧dy(u,v)', fN(area, 4) + (area > 0 ? ' : (u,v) searah orientasi baku' : area < 0 ? ' : (u,v) berlawanan orientasi baku' : ' : u, v sejajar, tidak merentang')],
      ['sel di dalam', 'jajaran genjang memuat sekitar ' + fN(Math.abs(ab), 1) + ' sel α–β (tanda ' + (ab >= 0 ? '+' : '−') + ')']]);
  }
  return draw;
});

widget('dv-stokes', el => {
  const cv = $('#sk-cv', el), ro = $('#sk-ro', el), ex = $('#sk-ex', el);
  const F = {
    xdy: { name: 'x dy', P: '0', Q: 'x' }, rot: { name: '−y dx + x dy', P: '-y', Q: 'x' }, eksak: { name: 'd(x²y) (eksak)', P: '2*x*y', Q: 'x^2' },
    pusaran: { name: 'pusaran halus', P: '-y*exp(-(x^2+y^2))', Q: 'x*exp(-(x^2+y^2))' }, dth: { name: 'dθ (tertutup, tak eksak)', P: '-y/(x^2+y^2)', Q: 'x/(x^2+y^2)', sing: [[0, 0]] },
    sendiri: { name: 'ekspresi sendiri' } };
  const RG = { disk: 'cakram', persegi: 'persegi', elips: 'elips', anulus: 'anulus' };
  let fid = 'rot', rid = 'disk', c0 = [0.3, 0.2], rad = 1.0, form = null, ferr = '', heat = null, res = null, dragging = false;
  segBtns($('#sk-f', el), Object.keys(F).map(k => [k, F[k].name]), fid, v => { fid = v; ex.hidden = v !== 'sendiri'; build(); });
  segBtns($('#sk-r', el), Object.keys(RG).map(k => [k, RG[k]]), rid, v => { rid = v; compute(); draw(); });
  ['#sk-P', '#sk-Q'].forEach(s => $(s, el).addEventListener('input', () => build()));
  const region = () => rid === 'disk' ? DG.REGION.disk({ c: c0, r: rad }) : rid === 'persegi' ? DG.REGION.square({ c: c0, s: 2 * rad }) : rid === 'elips' ? DG.REGION.ellipse({ c: c0, a: rad, b: 0.6 * rad }) : DG.REGION.annulus({ c: c0, r1: 0.45 * rad, r2: rad });
  const vw = () => { const r = cv.getBoundingClientRect(); return view(r.width, r.height, -2.2, 2.2, -2.2, 2.2, 10); };
  dragOn(cv, { hit: p => { const V = vw(); if (Math.hypot(p[0] - V.X(c0[0] + rad), p[1] - V.Y(c0[1])) < 22) return 'r'; if (Math.hypot(p[0] - V.X(c0[0]), p[1] - V.Y(c0[1])) < 26) return 'c'; return null; },
    move: (w, p) => { const V = vw(); dragging = true; if (w === 'c') c0 = [clamp(V.ix(p[0]), -1.8, 1.8), clamp(V.iy(p[1]), -1.8, 1.8)]; else rad = clamp(V.ix(p[0]) - c0[0], 0.15, 1.6); res = null; draw(); },
    end: () => { dragging = false; compute(); draw(); } });
  function build() {
    const f = F[fid], Ps = fid === 'sendiri' ? $('#sk-P', el).value : f.P, Qs = fid === 'sendiri' ? $('#sk-Q', el).value : f.Q;
    try { form = DG.form(['x', 'y'], 1, { 0: Ps, 1: Qs }); ferr = ''; } catch (e) { form = null; ferr = e.message; }
    heat = null; compute(); draw();
  }
  function compute() {
    res = null; if (!form) return;
    try { res = DG.green(form, region(), F[fid].sing); } catch (e) { res = { err: e.message }; }
  }
  function draw() {
    const c = ctx(cv), V = vw();
    if (form && !heat) { heat = []; const N = 44; for (let i = 0; i < N; i++) { heat.push([]); for (let j = 0; j < N; j++) { const x = [-2.2 + 4.4 * (i + 0.5) / N, -2.2 + 4.4 * (j + 0.5) / N]; let d = NaN; try { d = DG.dAt(form, x)['0,1']; } catch (e) { /* titik singular */ } heat[i].push(d); } } }
    if (heat) { const N = heat.length, cw = (V.X(2.2) - V.X(-2.2)) / N; let mx = 1e-9; heat.forEach(r => r.forEach(d => { if (isFinite(d)) mx = Math.max(mx, Math.abs(d)); }));
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const d = heat[i][j]; c.x.fillStyle = isFinite(d) ? kcol(d, mx * 0.6, 0.4) : AL(P.ink, 0.5); c.x.fillRect(V.X(-2.2) + i * cw, V.Y(-2.2 + 4.4 * (j + 1) / N), cw + 0.5, cw + 0.5); } }
    seg2(c.x, V.X(-2.2), V.Y(0), V.X(2.2), V.Y(0), AL(P.ink, 0.25), 1); seg2(c.x, V.X(0), V.Y(-2.2), V.X(0), V.Y(2.2), AL(P.ink, 0.25), 1);
    if (form) { const N = 15;
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
        const x = [-2.2 + 4.4 * (i + 0.5) / N, -2.2 + 4.4 * (j + 0.5) / N], a = form.at(x), Pv = a['0'] || 0, Qv = a['1'] || 0, m = Math.hypot(Pv, Qv);
        if (!isFinite(m) || m < 1e-9) continue;
        const n = [Pv / m, Qv / m], t = [-n[1], n[0]], s = clamp(0.09 / m, 0.025, 0.11), L = 0.1;
        for (const o of [-s / 2, s / 2]) seg2(c.x, V.X(x[0] + o * n[0] - L * t[0]), V.Y(x[1] + o * n[1] - L * t[1]), V.X(x[0] + o * n[0] + L * t[0]), V.Y(x[1] + o * n[1] + L * t[1]), P.ink, 1.3);
        seg2(c.x, V.X(x[0] + s / 2 * n[0]), V.Y(x[1] + s / 2 * n[1]), V.X(x[0] + (s / 2 + 0.05) * n[0]), V.Y(x[1] + (s / 2 + 0.05) * n[1]), P.ink, 1.3);
      } }
    const R = region();
    R.boundary.forEach(bd => { const pts = []; for (let k = 0; k <= 120; k++) { const q = bd(k / 120).p; pts.push([V.X(q[0]), V.Y(q[1])]); } path(c.x, pts, P.yelt, 2.6);
      for (const t of [0.12, 0.45, 0.78]) { const q = bd(t), d = q.dp, m = Math.hypot(d[0], d[1]); arrow(c.x, V.X(q.p[0]), V.Y(q.p[1]), V.X(q.p[0] + 0.18 * d[0] / m), V.Y(q.p[1] + 0.18 * d[1] / m), P.yelt, 2.4); } });
    dot(c.x, V.X(c0[0]), V.Y(c0[1]), 6, P.bg, P.ink); dot(c.x, V.X(c0[0] + rad), V.Y(c0[1]), 6, P.ink, P.bg);
    (F[fid].sing || []).forEach(q => { dot(c.x, V.X(q[0]), V.Y(q[1]), 5, P.red, P.bg); lbl(c.x, 'singular', V.X(q[0]) + 8, V.Y(q[1]) - 8, P.red, 'left', 12); });
    const rows = [];
    if (ferr) rows.push(['ekspresi', '<span class="st st-bad">ditolak</span> ' + esc(ferr)]);
    else if (dragging || !res) rows.push(['integral', 'dihitung saat seretan dilepas…']);
    else if (res.err) rows.push(['galat', esc(res.err)]);
    else {
      rows.push(['∮_∂D α', fN(res.lhs, 10)], ['∬_D dα', fN(res.rhs, 10)], ['selisih', eT(res.diff)]);
      rows.push(['hipotesis', res.hyp.ok ? badge('ok') + ' α mulus pada D (uji numerik heuristik)' : badge('no') + ' ' + esc(res.hyp.reason)]);
      rows.push(['kesimpulan', res.hyp.ok ? (res.diff <= 1e-9 * Math.max(1, Math.abs(res.lhs)) ? 'Kedua ruas cocok: bukti numerik untuk teorema Green pada D.' : '<span class="st st-bad">gagal</span> selisih melewati toleransi.')
        : 'Teorema tidak berlaku pada D, jadi selisih ' + fN(res.diff, 6) + ' bukan kontradiksi. Untuk dθ: ∮ = 2π mengukur lubang, bukan dα.']);
      if (fid === 'eksak') rows.push(['eksak', 'α = d(x²y): integral sepanjang kurva tertutup apa pun bernilai 0.']);
      if (fid === 'dth' && rid === 'anulus') rows.push(['anulus', 'Batas luar (berlawanan jarum jam) dan dalam (searah jarum jam) masing-masing memberi ±2π; daerahnya tidak memuat titik asal, jadi Green berlaku.']);
    }
    ro.innerHTML = kv(rows);
  }
  build();
  return draw;
});

widget('dv-forms3', el => {
  const cv = $('#f3-cv', el), ro = $('#f3-ro', el), ex = $('#f3-ex', el);
  const MODES = { stokes: 'Stokes: setengah bola', div: 'divergensi: bola', hodge: 'bintang Hodge', pull: 'tarikan balik polar' };
  const DEF = { stokes: [['P', '-y + z*x'], ['Q', 'x*z^2'], ['R', 'x*y']], div: [['F_x', 'x^3'], ['F_y', 'y*z'], ['F_z', 'z + x*y']], pull: [['P', '-y'], ['Q', 'x + x*y']] };
  const SP = { 'ℝ²': [[1, 0], [0, 1]], 'ℝ³': [[1, 0, 0], [0, 1, 0], [0, 0, 1]], 'ℝ¹˒¹': [[-1, 0], [0, 1]], 'ℝ¹˒³': [[-1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]] };
  const LBS = { 'ℝ²': ['x', 'y'], 'ℝ³': ['x', 'y', 'z'], 'ℝ¹˒¹': ['t', 'x'], 'ℝ¹˒³': ['t', 'x', 'y', 'z'] };
  let mode = 'stokes', sp = 'ℝ³', pr = [0.9, 0.6];
  const S = scene3(cv, { redraw: () => draw(), R: 1.15, pitch: 0.45 });
  segBtns($('#f3-m', el), Object.keys(MODES).map(k => [k, MODES[k]]), mode, v => { mode = v; ui(); });
  function ui() {
    if (mode === 'hodge') { ex.innerHTML = '<div class="seg" id="f3-sp" role="group" aria-label="Ruang">' + '</div>'; segBtns($('#f3-sp', el), Object.keys(SP).map(k => [k, k]), sp, v => { sp = v; draw(); }); }
    else if (mode === 'pull') ex.innerHTML = DEF.pull.map((d, i) => '<label>' + d[0] + ' =<input data-i="' + i + '" value="' + d[1] + '" spellcheck="false" autocomplete="off"></label>').join('') + '<div class="params" id="f3-rp" style="flex-basis:100%"></div>';
    else ex.innerHTML = DEF[mode].map((d, i) => '<label>' + d[0] + ' =<input data-i="' + i + '" value="' + d[1] + '" spellcheck="false" autocomplete="off"></label>').join('');
    $$('input', ex).forEach(inp => inp.addEventListener('change', () => draw()));
    if (mode === 'pull') rngUI($('#f3-rp', el), [{ k: 'r', l: 'r', min: 0.1, max: 2, step: 0.01, v: pr[0] }, { k: 't', l: 'θ', min: -3.1, max: 3.1, step: 0.01, v: pr[1] }], k => { const inp = $('#f3-rp [data-k="' + k + '"]', el); pr[k === 'r' ? 0 : 1] = +inp.value; draw(); });
    cv.parentElement.style.display = mode === 'hodge' ? 'none' : '';
    draw();
  }
  const vals = () => $$('input[data-i]', ex).map(i => i.value);
  function sphereMesh(th1) { const ch = DG.CH.sph; return meshOf(ch, 26, 40, [[0.001, th1], [-Math.PI, Math.PI]], 'f3' + th1); }
  function draw() {
    const rows = [];
    try {
      if (mode === 'stokes') {
        const v = vals(), a = DG.form(['x', 'y', 'z'], 1, { 0: v[0], 1: v[1], 2: v[2] }), r = DG.stokesHemisphere(a, 1);
        rows.push(['α', v[0] + ' dx + ' + v[1] + ' dy + ' + v[2] + ' dz'], ['∮_∂S α (ekuator)', fN(r.lhs, 11)], ['∬_S dα', fN(r.rhs, 11)], ['selisih', eT(r.diff)],
          ['hipotesis', r.hyp.ok ? badge('ok') + ' α mulus pada S' : badge('no') + ' ' + esc(r.hyp.reason)], ['orientasi', 'S: normal keluar; ∂S: berlawanan jarum jam dilihat dari +z (normal keluar didahulukan)']);
      } else if (mode === 'div') {
        const v = vals(), F2 = DG.form(['x', 'y', 'z'], 2, { '1,2': v[0], '0,2': '-(' + v[1] + ')', '0,1': v[2] }), r = DG.divergenceBall(F2, 1);
        rows.push(['⋆F♭', '(' + v[0] + ') dy∧dz + (' + v[1] + ') dz∧dx + (' + v[2] + ') dx∧dy'], ['∯_∂B ⋆F♭ (fluks)', fN(r.lhs, 11)], ['∭_B d⋆F♭ = ∭ div F dV', fN(r.rhs, 11)], ['selisih', eT(r.diff)],
          ['hipotesis', r.hyp.ok ? badge('ok') + ' F mulus pada B' : badge('no') + ' ' + esc(r.hyp.reason)]);
      } else if (mode === 'hodge') {
        const g = SP[sp], n = g.length, L = LBS[sp], s = Math.sign(DG.det(g));
        for (let k = 0; k <= n; k++) for (const I of DG.combos(n, k)) {
          const v0 = {}; v0[DG.fkey(I)] = 1; const h = DG.hodgeVals(v0, n, k, g), h2 = DG.hodgeVals(h, n, n - k, g), want = Math.pow(-1, k * (n - k)) * s, got = h2[DG.fkey(I)] || 0;
          const txt = Object.keys(h).filter(kk => Math.abs(h[kk]) > 1e-12).map(kk => (h[kk] < 0 ? '−' : '') + (Math.abs(Math.abs(h[kk]) - 1) < 1e-12 ? '' : fN(Math.abs(h[kk]), 3)) + DG.basisName(DG.unkey(kk), L)).join(' + ') || '0';
          rows.push(['⋆ ' + DG.basisName(I, L), txt + ' · ⋆⋆ = ' + (got > 0 ? '+1' : '−1') + ' ' + badge(Math.abs(got - want) < 1e-12 ? 'ok' : 'no')]);
        }
        rows.push(['aturan', '⋆⋆ = (−1)^{k(n−k)} · sgn det g, det g = ' + fN(DG.det(g), 0)]);
      } else {
        const v = vals(), a = DG.form(['x', 'y'], 1, { 0: v[0], 1: v[1] }), phi = DG.map(['r', 't'], ['r*cos(t)', 'r*sin(t)']), pb = DG.pullback(a, phi);
        const pa = pb.at(pr), d1 = DG.dNumAt(pb, pr)['0,1'] || 0, d2 = DG.pullbackAt(DG.d(a), phi, pr)['0,1'] || 0, ar = DG.pullbackAt(DG.form(['x', 'y'], 2, { '0,1': '1' }), phi, pr)['0,1'];
        rows.push(['titik', '(r,θ) = ' + vT(pr, 3) + ' ↦ (x,y) = ' + vT(phi.at(pr), 3)], ['φ*α', fN(pa['0'], 6) + ' dr + ' + fN(pa['1'], 6) + ' dθ'],
          ['d(φ*α)', fN(d1, 9) + ' dr∧dθ  (beda hingga orde 4)'], ['φ*(dα)', fN(d2, 9) + ' dr∧dθ  (turunan eksak, lalu tarik balik)'], ['selisih', eT(Math.abs(d1 - d2)) + ' ' + badge(Math.abs(d1 - d2) <= 1e-8 * Math.max(1, Math.abs(d2)) ? 'inv' : 'fail')],
          ['φ*(dx∧dy)', fN(ar, 6) + ' dr∧dθ = r dr∧dθ']);
      }
    } catch (e) { rows.push(['galat', '<span class="st st-bad">ditolak</span> ' + esc(e.message)]); }
    ro.innerHTML = kv(rows);
    if (mode === 'hodge') return;
    if (mode === 'pull') {
      const c = ctx(cv), V = view(c.W, c.H, -2.2, 2.2, -2.2, 2.2, 12);
      for (let k = 1; k <= 8; k++) { const pts = []; for (let j = 0; j <= 80; j++) { const t = TAU * j / 80; pts.push([V.X(0.25 * k * Math.cos(t)), V.Y(0.25 * k * Math.sin(t))]); } path(c.x, pts, AL(P.ink, 0.15), 1); }
      for (let k = 0; k < 16; k++) { const t = TAU * k / 16; seg2(c.x, V.X(0), V.Y(0), V.X(2 * Math.cos(t)), V.Y(2 * Math.sin(t)), AL(P.ink, 0.15), 1); }
      const x = phi0(pr), d1 = [Math.cos(pr[1]), Math.sin(pr[1])], d2 = [-pr[0] * Math.sin(pr[1]), pr[0] * Math.cos(pr[1])], s = 0.35;
      c.x.beginPath(); [[0, 0], d1, [d1[0] + d2[0], d1[1] + d2[1]], d2].forEach((q, i) => (i ? c.x.lineTo(V.X(x[0] + s * q[0]), V.Y(x[1] + s * q[1])) : c.x.moveTo(V.X(x[0]), V.Y(x[1])))); c.x.closePath(); c.x.fillStyle = AL(P.yel, 0.4); c.x.fill();
      arrow(c.x, V.X(x[0]), V.Y(x[1]), V.X(x[0] + s * d1[0]), V.Y(x[1] + s * d1[1]), P.blue, 2.2); arrow(c.x, V.X(x[0]), V.Y(x[1]), V.X(x[0] + s * d2[0]), V.Y(x[1] + s * d2[1]), P.red, 2.2);
      lbl(c.x, 'φ_*∂_r', V.X(x[0] + s * d1[0]) + 6, V.Y(x[1] + s * d1[1]), P.blue, 'left', 12); lbl(c.x, 'φ_*∂_θ', V.X(x[0] + s * d2[0]) + 6, V.Y(x[1] + s * d2[1]) - 8, P.red, 'left', 12);
      lbl(c.x, 'luas jajaran genjang = r · (skala²)', 12, c.H - 14, P.mut, 'left', 12);
      return;
    }
    S.begin();
    const ms = sphereMesh(mode === 'stokes' ? Math.PI / 2 : Math.PI - 0.001);
    S.surf(ms, null, { alpha: 0.6, base: P.mut, grid: 5 });
    if (mode === 'stokes') { const eq = []; for (let k = 0; k <= 100; k++) { const t = TAU * k / 100; eq.push([Math.cos(t), Math.sin(t), 0]); } S.curve(eq, P.yelt, 3);
      for (const t of [0.3, 2.4, 4.4]) S.arrow([Math.cos(t), Math.sin(t), 0], [-0.3 * Math.sin(t), 0.3 * Math.cos(t), 0], P.yelt, 2.6); }
    for (const q of [[0.5, 0.3], [1.0, 2.0], [0.9, -1.4], [mode === 'div' ? 2.2 : 0.2, 0.9], [mode === 'div' ? 2.6 : 1.3, -2.6]]) { const p = DG.CH.sph.X(q); S.arrow(p, p.map(z => 0.35 * z), P.blue, 1.8, null); }
    S.end();
  }
  const phi0 = q => [q[0] * Math.cos(q[1]), q[0] * Math.sin(q[1])];
  ui();
  return draw;
});
