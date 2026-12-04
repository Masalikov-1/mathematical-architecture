/* 4.8 Kelas karakteristik: Chern–Weil untuk bundle U(1) atas S², Stiefel–Whitney lewat formula Wu */
widget('tp-chern', el => {
  const cv = $('#cw-cv', el), cv2 = $('#cw-cv2', el), ro = $('#cw-ro', el);
  const INT = v => String(v).replace('-', '−');
  const par = rngUI($('#cw-par', el), [{ k: 'n', l: 'muatan n', min: -3, max: 3, step: 1, v: 1, f: INT }, { k: 'e', l: 'deformasi ε', min: 0, max: 1, step: 0.05, v: 0.5 }, { k: 'k', l: 'mode k', min: 1, max: 4, step: 1, v: 2, f: INT }], () => draw());
  const S3 = scene3(cv, { redraw: () => draw(), R: 1.2, pitch: 0.35 });
  const NU = 30, NV = 48, MP = []; for (let i = 0; i < NU; i++) { MP.push([]); for (let j = 0; j < NV; j++) { const th = Math.PI * i / (NU - 1), ph = -Math.PI + TAU * j / (NV - 1); MP[i].push([Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph), Math.cos(th)]); } }
  function draw() {
    const n = par.n, e = par.e, k = par.k, fd = TP.cwDensity(n, e, k), F = [];
    let lo = Infinity, hi = -Infinity;
    for (let i = 0; i < NU - 1; i++) { F.push([]); for (let j = 0; j < NV - 1; j++) { const v = fd(Math.PI * (i + 0.5) / (NU - 1), -Math.PI + TAU * (j + 0.5) / (NV - 1)); F[i].push(v); lo = Math.min(lo, v); hi = Math.max(hi, v); } }
    const sc = Math.max(Math.abs(lo), Math.abs(hi), 0.05) * 0.7, S = S3.begin(); S.surf({ P: MP }, (i, j) => kcol(F[i][j], sc), { alpha: 0.95 });
    const eq = []; for (let j = 0; j <= 96; j++) { const a = TAU * j / 96; eq.push([Math.cos(a), Math.sin(a), 0]); } S.curve(eq, P.ink, 2, [5, 4], 0.03); S.end();
    const g = ctx(cv2), y = g.x, top = Math.max(1, Math.abs(n)), pv = plotView(g.W, g.H, 0, TAU, -top - 0.3, top + 0.3, 22);
    for (let m = -top; m <= top; m++) { seg2(y, pv.X(0), pv.Y(m), pv.X(TAU), pv.Y(m), AL(P.ink, m ? 0.1 : 0.3), 1); lbl(y, INT(m), 4, pv.Y(m), P.mut, 'left', 11); }
    path(y, [[pv.X(0), pv.Y(0)], [pv.X(TAU), pv.Y(n)]], P.blue, 2.6); dot(y, pv.X(TAU), pv.Y(n), 4.5, P.blue);
    lbl(y, 'arg g(φ)/2π, φ ∈ [0, 2π] · lilitan ' + INT(n), g.W - 8, 12, P.mut, 'right', 11);
    const r = TP.chernNumber(n, e, k), err = Math.abs(r.c1 - Math.round(r.c1));
    const rows = [['∫ f dA', fN(r.integral, 10)], ['c₁ = (1/2π)∫ f dA', fN(r.c1, 10)], ['jarak ke ℤ', eT(err) + ' ' + (err < 1e-8 ? badge('ok') : badge('no'))], ['c₁ = n?', Math.round(r.c1) === n ? badge('inv') + ' sama dengan lilitan transisi' : badge('fail')],
      ['rentang f', '[' + fN(lo, 3) + ', ' + fN(hi, 3) + '] (berubah dengan ε dan k)']];
    if (n === 0) rows.push(['bundle', e > 0 ? 'trivial, tetapi kelengkungan tak nol: F = dη eksak, integralnya nol' : 'trivial dengan koneksi datar']);
    else if (Math.abs(n) === 1) rows.push(['bundle', 'bundle Hopf atau konjugatnya (tanda bergantung konvensi orientasi)']);
    else if (n === 2) rows.push(['bundle', 'TS² sebagai bundle garis kompleks: c₁ = χ(S²) = 2']);
    else rows.push(['bundle', 'L^' + INT(n) + ' (pangkat tensor bundle Hopf, sampai tanda)']);
    rows.push(['klasifikasi', 'bundle U(1) atas S² ↔ π₁(U(1)) = ℤ lewat g(φ) = e^(inφ)'], ['status', '<span class="st st-num">numerik</span> integral; kebulatan <span class="st st-el">teorema</span>; lilitan <span class="st st-inv">eksak</span>']);
    ro.innerHTML = kv(rows);
  }
  return draw;
});

widget('tp-sw', el => {
  const cv = $('#sw-cv', el), ro = $('#sw-ro', el);
  const IDS = ['S2', 'T2', 'RP2', 'klein']; let sid = 'RP2'; const C = {};
  segBtns($('#sw-s', el), IDS.map(k => [k, TP.CAT[k].name]), sid, v => { sid = v; draw(); });
  function draw() {
    const K = C[sid] ? C[sid].K : TP.cplx(sid), w = C[sid] ? C[sid].w : TP.wuClass(K), o = C[sid] ? C[sid].o : TP.orientable(K); C[sid] = { K: K, w: w, o: o };
    const rep = w.basis.length ? w.basis[0].map((_, j) => w.v.reduce((s, vi, i) => s ^ (vi & (w.basis[i][j] & 1)), 0)) : [];
    $('#sw-lab', el).textContent = paintCx(cv, K, GRID[sid] ? sid : null, null, { k: w.w1zero ? -1 : 1, coef: j => rep[j] || 0, col: P.red, arrows: false }) + (w.w1zero ? '' : ' · merah: representatif w₁');
    const chi = TP.CAT[sid].chi, w1 = w.w1zero ? '0' : w.v.map((t, i) => (t ? 'x' + SUB(i + 1) : null)).filter(Boolean).join(' + '), tot = '1' + (w.w1zero ? '' : ' + w₁') + (w.w2 ? ' + w₂' : '');
    const rows = [['H¹(M; ℤ₂)', w.n ? 'ℤ₂' + (w.n > 1 ? SUP(w.n) : '') + ', basis x₁…x' + SUB(w.n) : '0'], ['tabel cup M', w.n ? mT(w.M, 0) : '—'], ['kuadrat xᵢ ⌣ xᵢ', w.n ? '(' + w.sq.join(', ') + ')' : '—'],
      ['v₁ (Mv = s)', w.n ? '(' + w.v.join(', ') + ')' : '0 (H¹ = 0)'], ['w₁ = v₁', w1], ['w₁ = 0 ⇔ terorientasi', (w.w1zero === o.orientable ? badge('ok') : badge('no')) + ' uji BFS: ' + (o.orientable ? 'terorientasi' : 'tak terorientasi')],
      ['w₂[M] = v₁²[M]', String(w.w2)], ['χ mod 2', ((chi % 2) + 2) % 2 + ' (χ = ' + chi + ') ' + (w.w2 === ((chi % 2) + 2) % 2 ? badge('ok') : badge('no'))], ['w(TM)', tot]];
    if (o.orientable) rows.push(['kelas Euler', '⟨e(TM), [M]⟩ = χ = ' + chi + (sid === 'S2' ? ': w = 1 tidak mendeteksi TS², kelas Euler mendeteksinya' : ': konsisten dengan TT² trivial')]);
    if (sid === 'RP2') rows.push(['ℝP²', 'w = 1 + a + a² = (1 + a)³ mod a³']);
    rows.push(['status', '<span class="st st-inv">eksak</span> aritmetika mod 2; formula Wu <span class="st st-el">teorema</span>']);
    ro.innerHTML = kv(rows);
  }
  return draw;
});
