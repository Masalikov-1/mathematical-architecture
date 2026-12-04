/* 5.7 Relativitas khusus: diagram Minkowski 1+1 dan grup Lorentz 3+1 */
widget('sy-mink', el => {
  const cv = $('#mk-cv', el), ro = $('#mk-ro', el);
  const ev = { A: [0.6, 0.9], B: [2.0, 1.2], C: [1.2, 2.6] }; /* [x, t] */
  const par = rngUI($('#mk-par', el), [{ k: 'b', l: 'β kerangka', min: -0.9, max: 0.9, step: 0.01, v: 0.5 }, { k: 'v', l: 'v kembaran', min: 0.1, max: 0.95, step: 0.01, v: 0.6 }, { k: 'T', l: 'T kembali', min: 1, max: 3.6, step: 0.05, v: 3.2 }, { k: 'a', l: 'percepatan a', min: 0.2, max: 3, step: 0.05, v: 1 }], () => draw());
  let V = null;
  dragOn(cv, { hit: p => { if (!V) return null; let best = null, bd = 18; Object.keys(ev).forEach(k => { const d = Math.hypot(V.X(ev[k][0]) - p[0], V.Y(ev[k][1]) - p[1]); if (d < bd) { bd = d; best = k; } }); return best; },
    move: (k, p) => { ev[k] = [clamp(V.ix(p[0]), -1.9, 2.9), clamp(V.iy(p[1]), -0.4, 3.9)]; draw(); } });
  function draw() {
    const c = ctx(cv), x = c.x, b = par.b, g = 1 / Math.sqrt(1 - b * b); V = view(c.W, c.H, -2, 3, -0.5, 4, 14);
    const L = (X, T) => [g * (X - b * T), g * (T - b * X)]; /* [x', t'] */
    for (let k = -2; k <= 3; k++) seg2(x, V.X(k), V.Y(-0.5), V.X(k), V.Y(4), AL(P.ink, 0.05), 1);
    for (let k = 0; k <= 4; k++) seg2(x, V.X(-2), V.Y(k), V.X(3), V.Y(k), AL(P.ink, 0.05), 1);
    seg2(x, V.X(-2), V.Y(0), V.X(3), V.Y(0), AL(P.ink, 0.5), 1.4); seg2(x, V.X(0), V.Y(-0.5), V.X(0), V.Y(4), AL(P.ink, 0.5), 1.4); lbl(x, 'x', V.X(2.9), V.Y(0) + 12, P.ink); lbl(x, 't', V.X(0) + 6, V.Y(3.9), P.ink);
    seg2(x, V.X(-0.5), V.Y(-0.5), V.X(4), V.Y(4), AL(P.yelt, 0.8), 1.4, [6, 4]); seg2(x, V.X(0.5), V.Y(-0.5), V.X(-2), V.Y(2), AL(P.yelt, 0.8), 1.4, [6, 4]);
    /* sumbu kerangka bergerak: t' (x = βt) dan x' (t = βx) */
    seg2(x, V.X(-0.5 * b), V.Y(-0.5), V.X(4 * b), V.Y(4), P.blue, 1.8); seg2(x, V.X(-2), V.Y(-2 * b), V.X(3), V.Y(3 * b), P.blue, 1.8); lbl(x, "t′", V.X(3.8 * b) + 6, V.Y(3.8), P.blue); lbl(x, "x′", V.X(2.8) , V.Y(2.8 * b) - 10, P.blue);
    /* hiperbola kalibrasi s² = −1 (t = √(1+x²)) dan s² = +1 (x = √(1+t²)), tanda satuan di sumbu bergerak */
    const hy1 = [], hy2 = []; for (let s = -1.8; s <= 1.8; s += 0.03) { hy1.push([V.X(Math.sinh(s)), V.Y(Math.cosh(s))]); hy2.push([V.X(Math.cosh(s)), V.Y(Math.sinh(s))]); }
    path(x, hy1, AL(P.ink, 0.35), 1, [3, 3]); path(x, hy2, AL(P.ink, 0.35), 1, [3, 3]); dot(x, V.X(g * b), V.Y(g), 3.5, P.blue); dot(x, V.X(g), V.Y(g * b), 3.5, P.blue);
    /* garis simultan melalui A di kerangka bergerak */
    const A = ev.A; seg2(x, V.X(A[0] - 3), V.Y(A[1] - 3 * b), V.X(A[0] + 3), V.Y(A[1] + 3 * b), AL(P.blue, 0.6), 1.2, [5, 4]);
    /* kembaran */
    const v = par.v, T = par.T; path(x, [[V.X(0), V.Y(0)], [V.X(v * T / 2), V.Y(T / 2)], [V.X(0), V.Y(T)]], P.red, 2);
    /* gerak hiperbolik */
    const H = SY.hyperbolic(par.a), hp = []; for (let t = 0; t <= 4; t += 0.04) hp.push([V.X(H.x(t)), V.Y(t)]); path(x, hp, '#3a8a4c', 2);
    Object.keys(ev).forEach(k => { dot(x, V.X(ev[k][0]), V.Y(ev[k][1]), 7, P.yel, P.ink); lbl(x, k, V.X(ev[k][0]) + 9, V.Y(ev[k][1]) - 9, P.ink); });
    $('#mk-lab', el).textContent = 'kuning putus: kerucut cahaya; biru: sumbu t′, x′; merah: kembaran; hijau: percepatan sejati tetap';
    /* hitungan */
    const E4 = e => [e[1], e[0], 0, 0], pr = (p, q) => { const i = SY.interval(E4(ev[p]), E4(ev[q])), a = L(...ev[p]), bb = L(...ev[q]), s2p = (bb[0] - a[0]) ** 2 - (bb[1] - a[1]) ** 2;
      const ord = Math.sign(ev[q][1] - ev[p][1]), ordp = Math.sign(bb[1] - a[1]); return [p + '→' + q, 's² = ' + fN(i.s2, 5) + ' (' + i.kind + '), di kerangka bergerak ' + fN(s2p, 5) + ' ' + ok(Math.abs(s2p - i.s2) < 1e-9) + (i.tau ? ', τ = ' + fN(i.tau, 4) : '') + '; urutan waktu ' + (ord === ordp ? 'sama' : '<b>berbalik</b>') + (i.kind === 'seperti-ruang' ? ' (boleh untuk seperti-ruang)' : '')]; };
    const tauTw = SY.properTime(t => (t < T / 2 ? v : -v), 0, T), tauH = H.tau(4);
    ro.innerHTML = kv([['kerangka', 'β = ' + fN(b, 3) + ', γ = ' + fN(g, 4) + ', rapiditas ' + fN(SY.rapidity(b), 4)],
      ['peristiwa', Object.keys(ev).map(k => { const q = L(...ev[k]); return k + ': (t, x) = (' + fN(ev[k][1], 3) + ', ' + fN(ev[k][0], 3) + ') → (t′, x′) = (' + fN(q[1], 3) + ', ' + fN(q[0], 3) + ')'; }).join('<br>')],
      pr('A', 'B'), pr('A', 'C'), pr('B', 'C'),
      ['kembaran', 'τ diam = ' + fN(T, 4) + ', τ kembaran = ' + fN(tauTw, 6) + ' (kuadratur) vs T√(1−v²) = ' + fN(T * Math.sqrt(1 - v * v), 6) + ' ' + ok(Math.abs(tauTw - T * Math.sqrt(1 - v * v)) < 1e-9) + '; lintasan patah tidak inersia, jadi tidak simetris dengan yang diam'],
      ['gerak hiperbolik', 'pada t = 4: v = ' + fN(H.v(4), 4) + ' < 1, τ = ' + fN(tauH, 4) + '; kuadratur ' + fN(SY.properTime(H.v, 0, 4), 6) + ' ' + ok(Math.abs(SY.properTime(H.v, 0, 4) - tauH) < 1e-8)],
      ['penjumlahan kecepatan', 'β ⊕ v = ' + fN(SY.addVel(b, v), 5) + ' (bukan ' + fN(b + v, 3) + '); rapiditas: ' + fN(SY.rapidity(b) + SY.rapidity(v), 5) + ' = artanh(β ⊕ v) = ' + fN(SY.rapidity(SY.addVel(b, v)), 5)],
      ['batas', 'irisan 1+1: arah y, z dan rotasi tidak tampak'], ['status', STS.num + '; diagram ' + STS.vis]]);
  }
  return draw;
});

widget('sy-lorentz', el => {
  const cv = $('#lz-cv', el), ro = $('#lz-ro', el);
  const par = rngUI($('#lz-par', el), [{ k: 'b1', l: 'β₁', min: 0, max: 0.95, step: 0.01, v: 0.6 }, { k: 'b2', l: 'β₂', min: 0, max: 0.95, step: 0.01, v: 0.6 }, { k: 'ad', l: 'sudut α (°)', min: 0, max: 180, step: 1, v: 90, f: v => v + '°' }, { k: 'm', l: 'massa m', min: 0.2, max: 3, step: 0.1, v: 1 }], () => draw());
  const S3 = scene3(cv, { redraw: () => draw(), R: 1.7, pitch: 0.5, yaw: 0.5 });
  function draw() {
    const { b1, b2, ad, m } = par, al = ad * Math.PI / 180, B1 = SY.boost([b1, 0, 0]), B2 = SY.boost([b2 * Math.cos(al), b2 * Math.sin(al), 0]), L = SY.rmul(B2, B1), chk = SY.lorentzCheck(L), pol = SY.polar(L), R = pol.R;
    const g1 = 1 / Math.sqrt(1 - b1 * b1), g2 = 1 / Math.sqrt(1 - b2 * b2), wN = Math.hypot(...pol.w), col = SY.addVel(b1, b2);
    const S = S3.begin(), cl = [P.blue, P.red, P.yelt];
    [0, 1, 2].forEach(k => { const e = [0, 0, 0]; e[k] = 1; S.arrow([0, 0, 0], e.map(v => v * 0.9), AL(P.ink, 0.25), 1.2); S.arrow([0, 0, 0], [R[1][k + 1], R[2][k + 1], R[3][k + 1]], cl[k], 2.4); });
    S.arrow([0, 0, 0], [b1, 0, 0].map(v => v * 1.2), AL(P.ink, 0.7), 1.6, 'β₁'); S.arrow([0, 0, 0], [b2 * Math.cos(al), b2 * Math.sin(al), 0].map(v => v * 1.2), AL(P.ink, 0.5), 1.6, 'β₂');
    S.arrow([0, 0, 0], pol.w.map(v => -v * 1.2), '#3a8a4c', 2, 'w');
    const axn = Math.hypot(...pol.axis); if (axn > 1e-9) { const u = pol.axis.map(v => v / axn); S.curve([u.map(v => -1.2 * v), u.map(v => 1.2 * v)], P.mut, 1.4, [5, 4]); }
    S.end(); $('#lz-lab', el).textContent = 'triad samar: sumbu awal; berwarna: rotasi Wigner R; hijau: arah kecepatan gabungan';
    const wig = pol.angle * 180 / Math.PI, perp = ad === 90, wForm = Math.acos(Math.min(1, (g1 + g2) / (1 + g1 * g2))) * 180 / Math.PI;
    /* SL(2,C) */
    const Rn = SY.rng(4), Aexp = SY.cexpm(SY.cadd(SY.csc(SY.sig[0], [0.3, -0.4]), SY.csc(SY.sig[2], [0.5, 0.2]))), dA = SY.cdet(Aexp), LA = SY.lambdaOf(Aexp), LmA = SY.lambdaOf(SY.csc(Aexp, -1)), cA = SY.lorentzCheck(LA);
    const dpm = Math.max(...LA.flat().map((v, i) => Math.abs(v - LmA.flat()[i])));
    /* Poincaré */
    const rg = () => ({ L: SY.rmul(SY.boost([0.6 * Rn() - 0.3, 0.6 * Rn() - 0.3, 0.6 * Rn() - 0.3]), SY.rotation([Rn(), Rn(), Rn()].map(v => v - 0.5), 3 * Rn())), a: [Rn(), Rn(), Rn(), Rn()] });
    const g = rg(), h = rg(), k = rg(), xx = [Rn(), Rn(), Rn(), Rn()], lhs = SY.pact(SY.pmulP(SY.pmulP(g, h), k), xx), rhs = SY.pact(g, SY.pact(h, SY.pact(k, xx))), pErr = Math.max(...lhs.map((v, i) => Math.abs(v - rhs[i])));
    const p = SY.fourMomentum(m, pol.w.map(v => -v)), pp = SY.mdot(p, p);
    ro.innerHTML = kv([['Λ = B₂B₁', rmx(L, 3)], ['Λᵀ η Λ − η', eT(chk.resid) + ' ' + ok(chk.resid < 1e-12) + '; det = ' + fN(chk.det, 6) + ', Λ⁰₀ = ' + fN(chk.L00, 4) + ' → komponen ' + chk.comp],
      ['polar', 'Λ = B(w)R, |w| = ' + fN(wN, 6) + (ad === 0 ? ' = (β₁ + β₂)/(1 + β₁β₂) = ' + fN(col, 6) : '') + '; R murni rotasi (sisa ' + eT(pol.rotRes) + ')'],
      ['rotasi Wigner', fN(wig, 4) + '° di sekitar sumbu (' + pol.axis.map(v => fN(v / (axn || 1), 3)).join(', ') + ')' + (perp ? '; rumus boost tegak lurus cos θ = (γ₁+γ₂)/(1+γ₁γ₂) → ' + fN(wForm, 4) + '° ' + ok(Math.abs(wForm - wig) < 1e-6) : '') + (ad === 0 || ad === 180 ? ' (kolinear: tidak ada rotasi)' : '')],
      ['B₁B₂ vs B₂B₁', 'boost tidak komut: ‖B₁B₂ − B₂B₁‖ = ' + fN(Math.max(...SY.rmul(B1, B2).flat().map((v, i) => Math.abs(v - L.flat()[i]))), 4) + '; boost tak sejajar tidak membentuk subgrup'],
      ['momentum-4', 'p = m γ(1, v) untuk v = −w: (' + p.map(v => fN(v, 4)).join(', ') + '), p·p = ' + fN(pp, 8) + ' = −m² ' + ok(Math.abs(pp + m * m) < 1e-9)],
      ['SL(2,ℂ) → SO⁺(1,3)', 'A = exp(z₁σ₁ + z₃σ₃), det A = ' + fN(dA[0], 6) + (Math.abs(dA[1]) > 1e-12 ? ' + ' + fN(dA[1], 6) + 'i' : '') + '; Λ(A) Lorentz (sisa ' + eT(cA.resid) + ', ' + cA.comp + '); ‖Λ(A) − Λ(−A)‖ = ' + eT(dpm) + ' ' + ok(dpm < 1e-12)],
      ['Poincaré', '((gh)k)·x − g·(h·(k·x)) = ' + eT(pErr) + ' ' + ok(pErr < 1e-12) + '; 10 generator: 6 Lorentz + 4 translasi'],
      ['status', STS.num + '; polar dan liputan ganda ' + STS.thm + '; momentum ' + STS.phy]]);
  }
  return draw;
});
