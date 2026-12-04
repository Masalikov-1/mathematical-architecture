/* 5.8 Mekanika kuantum: bola Bloch dan dua qubit */
const sph = (t, p) => [Math.sin(t) * Math.cos(p), Math.sin(t) * Math.sin(p), Math.cos(t)];
const vfmt = v => v.map(z => SY.fmtC ? (Math.abs(z[1]) < 5e-5 ? fN(z[0], 4) : fN(z[0], 4) + (z[1] < 0 ? ' − ' : ' + ') + fN(Math.abs(z[1]), 4) + 'i') : '').join(', ');
widget('sy-bloch', el => {
  const cv = $('#bl-cv', el), ro = $('#bl-ro', el);
  const par = rngUI($('#bl-par', el), [{ k: 'th', l: 'θ keadaan', min: 0, max: 3.14, step: 0.01, v: 1.1 }, { k: 'ph', l: 'φ keadaan', min: 0, max: 6.28, step: 0.01, v: 0.4 },
    { k: 'nt', l: 'ϑ medan n', min: 0, max: 3.14, step: 0.01, v: 0.5 }, { k: 'np', l: 'φ medan n', min: 0, max: 6.28, step: 0.01, v: 1.2 }, { k: 't', l: 'ωt', min: 0, max: 12.57, step: Math.PI / 36, v: 2, f: v => fN(v / Math.PI, 3) + 'π' },
    { k: 'mt', l: 'ϑ sumbu ukur m', min: 0, max: 3.14, step: 0.01, v: 0 }, { k: 'mp', l: 'φ sumbu ukur m', min: 0, max: 6.28, step: 0.01, v: 0 }, { k: 'N', l: 'sampel N', min: 10, max: 10000, step: 10, v: 1000, f: v => String(v) }, { k: 'seed', l: 'benih', min: 1, max: 50, step: 1, v: 7, f: v => String(v) }], () => draw());
  const S3 = scene3(cv, { redraw: () => draw(), R: 1.6, pitch: 0.35, yaw: 0.6 });
  function draw() {
    const psi0 = SY.qubit(par.th, par.ph), n = sph(par.nt, par.np), m = sph(par.mt, par.mp), om = 1, t = par.t, U = SY.Uclosed(om, n, t), Us = SY.Useries(SY.Ham(om, n), t), psi = SY.apply(U, psi0), r = SY.bloch(psi), r0 = SY.bloch(psi0);
    const S = S3.begin();
    for (let k = 0; k < 3; k++) { const ring = [...Array(61).keys()].map(j => { const a = TAU * j / 60, p = [Math.cos(a), Math.sin(a), 0]; return k === 0 ? p : k === 1 ? [p[0], 0, p[1]] : [0, p[0], p[1]]; }); S.curve(ring, AL(P.ink, 0.18), 1); }
    S.dot([0, 0, 1], P.ink, 3, '|0⟩'); S.dot([0, 0, -1], P.ink, 3, '|1⟩');
    const orb = []; for (let s = 0; s <= 1.0001; s += 0.01) orb.push(SY.bloch(SY.apply(SY.Uclosed(om, n, s * TAU), psi0))); S.curve(orb, AL(P.blue, 0.7), 1.6);
    S.curve([n.map(v => -1.25 * v), n.map(v => 1.25 * v)], P.blue, 1.4, [6, 4]); S.arrow([0, 0, 0], n.map(v => 1.25 * v), P.blue, 1.4, 'n');
    S.curve([m.map(v => -1.15 * v), m.map(v => 1.15 * v)], AL(P.red, 0.8), 1.6); S.dot(m, P.red, 4, 'm+');
    S.arrow([0, 0, 0], r0, AL(P.ink, 0.3), 1.3); S.arrow([0, 0, 0], r, P.yelt, 2.6, 'r(t)'); S.end();
    $('#bl-lab', el).textContent = 'kuning: r(t); samar: r(0); biru: sumbu medan dan orbit presesi satu periode; merah: sumbu ukur';
    const meas = SY.measure(psi, m), k = SY.sample(meas.plus, par.N, par.seed), rob = SY.robertson(SY.sig[0], SY.sig[1], psi), tc = SY.traceComm(SY.sig[0], SY.sig[1]), Uper = SY.Uclosed(om, n, TAU);
    const seBin = Math.sqrt(meas.plus * (1 - meas.plus) / par.N);
    ro.innerHTML = kv([['ψ(0)', vfmt(psi0)], ['ψ(t) = U(t)ψ(0)', vfmt(psi) + ', ‖ψ‖ = ' + fN(SY.vnorm(psi), 12)], ['r(t)', '(' + r.map(v => fN(v, 4)).join(', ') + '), |r| = ' + fN(Math.hypot(...r), 10) + ' (keadaan murni)'],
      ['U', 'U†U − I: ' + eT(SY.unitRes(U)) + '; bentuk tertutup vs exp(−iHt) deret: ' + eT(SY.cdist(U, Us)) + ' ' + ok(SY.cdist(U, Us) < 1e-12)],
      ['satu putaran ωt = 2π', 'U = −I (sisa ' + eT(SY.cdist(Uper, SY.csc(SY.ceye(2), -1))) + '): vektor berganti tanda, sinar dan r kembali sama'],
      ['r·n kekal', fN(r0[0] * n[0] + r0[1] * n[1] + r0[2] * n[2], 8) + ' → ' + fN(r[0] * n[0] + r[1] * n[1] + r[2] * n[2], 8) + ' (H = (ω/2)n·σ komut dengan n·σ)'],
      ['Born, sumbu m', 'P₊ = |⟨m₊|ψ⟩|² = ' + fN(meas.plus, 8) + ' = (1 + r·m)/2 = ' + fN(meas.formula[1], 8) + ' ' + ok(Math.abs(meas.plus - meas.formula[1]) < 1e-12) + '; P₋ = ' + fN(meas.minus, 8)],
      ['sampel', k + ' dari ' + par.N + ' bernilai +1: frekuensi ' + fN(k / par.N, 4) + ' vs P₊ ± galat baku ' + fN(meas.plus, 4) + ' ± ' + fN(seBin, 4) + ' (generator acak berbenih; demonstrasi statistik, bukan model pengukuran)'],
      ['Robertson σₓ, σ_y', 'Δσₓ Δσ_y = ' + fN(rob.lhs, 6) + ' ≥ ½|⟨[σₓ, σ_y]⟩| = |⟨σ_z⟩| = ' + fN(rob.rhs, 6) + ' ' + ok(rob.lhs >= rob.rhs - 1e-12)],
      ['tr[σₓ, σ_y]', fN(tc[0], 3) + (Math.abs(tc[1]) > 1e-15 ? ' + ' + fN(tc[1], 3) + 'i' : '') + ': trace komutator di dimensi hingga selalu 0, sebab itu [x, p] = i mustahil di sini'],
      ['status', STS.num + '; sampel ' + STS.vis + '; kaitan ke alat ukur ' + STS.phy]]);
  }
  return draw;
});

widget('sy-entangle', el => {
  const cv = $('#en-cv', el), ro = $('#en-ro', el);
  let sk = 'singlet';
  const ST = { hasil: 'hasil kali', singlet: 'Ψ⁻ (singlet)', phip: 'Φ⁺', param: 'cos α|00⟩ + sin α|11⟩' };
  const par = rngUI($('#en-par', el), [{ k: 'a', l: 'α / θ', min: 0, max: 1.5708, step: 0.01, v: 0.5 }, { k: 'd', l: 'putar pengaturan δ', min: -1.57, max: 1.57, step: 0.01, v: 0 }, { k: 'lu', l: 'benih uniter lokal (0 = tidak)', min: 0, max: 20, step: 1, v: 0, f: v => String(v) }], () => draw());
  segBtns($('#en-s', el), Object.keys(ST).map(k => [k, ST[k]]), sk, v => { sk = v; draw(); });
  const xz = a => [Math.sin(a), 0, Math.cos(a)];
  const randU = R => { const n = [R() - 0.5, R() - 0.5, R() - 0.5], t = 6 * R(); return SY.Uclosed(1, n, t); };
  function draw() {
    const a = par.a; let v = sk === 'hasil' ? SY.kronV(SY.qubit(2 * a, 0.3), SY.qubit(1.1, 0)) : sk === 'singlet' ? SY.BELL['Ψ⁻'] : sk === 'phip' ? SY.BELL['Φ⁺'] : [[Math.cos(a), 0], [0, 0], [0, 0], [Math.sin(a), 0]];
    const T0 = SY.twoQubit(v); let lu = null;
    if (par.lu > 0) { const R = SY.rng(par.lu), UA = randU(R), UB = randU(R); v = SY.apply(SY.ckron(UA, UB), v); lu = SY.twoQubit(v); }
    const T = lu || T0;
    /* pengaturan CHSH: a = 0, a′ = π/2, b = π/4 + δ, b′ = 3π/4 + δ (bidang xz) */
    const chshAt = d => SY.chsh(v, xz(0), xz(Math.PI / 2), xz(Math.PI / 4 + d), xz(3 * Math.PI / 4 + d)), S0 = chshAt(par.d);
    const c = ctx(cv), x = c.x, W2 = c.W / 2 - 8;
    const pv = plotView(W2, c.H, 0, TAU, -1.1, 1.1, 26); seg2(x, pv.X(0), pv.Y(0), pv.X(TAU), pv.Y(0), AL(P.ink, 0.25), 1);
    const Ec = []; for (let k = 0; k <= 120; k++) { const b = TAU * k / 120; Ec.push([pv.X(b), pv.Y(SY.corr(v, xz(0), xz(b)))]); } path(x, Ec, P.blue, 2);
    lbl(x, 'E(a = 0, b) terhadap b', 8, 34, P.ink, 'left', 11); [0, Math.PI, TAU].forEach((b, i) => lbl(x, ['0', 'π', '2π'][i], pv.X(b), c.H - 10, P.mut, 'center', 10));
    const pr = plotView(W2, c.H, -1.6, 1.6, -3, 3, 26), ox = c.W / 2 + 8; x.save(); x.translate(ox, 0);
    [[2, P.red, '2'], [-2, P.red, '−2'], [2 * Math.SQRT2, P.yelt, '2√2'], [-2 * Math.SQRT2, P.yelt, '−2√2']].forEach(([y, col, t]) => { seg2(x, pr.X(-1.6), pr.Y(y), pr.X(1.6), pr.Y(y), AL(col, 0.6), 1, [5, 4]); lbl(x, t, pr.X(1.6) - 2, pr.Y(y) - 7, col, 'right', 10); });
    const Sc = []; for (let k = 0; k <= 100; k++) { const d = -1.6 + 3.2 * k / 100; Sc.push([pr.X(d), pr.Y(chshAt(d))]); } path(x, Sc, P.ink, 2); dot(x, pr.X(par.d), pr.Y(S0), 6, P.yel, P.ink);
    x.restore(); lbl(x, 'CHSH terhadap δ', ox + 8, 34, P.ink, 'left', 11);
    $('#en-lab', el).textContent = 'kanan: merah = batas variabel tersembunyi lokal, kuning = batas Tsirelson';
    const dS = lu ? Math.max(Math.abs(lu.schmidt[0] - T0.schmidt[0]), Math.abs(lu.schmidt[1] - T0.schmidt[1])) : null;
    ro.innerHTML = kv([['ψ', vfmt(v)], ['koefisien Schmidt', T.schmidt.map(s => fN(s, 6)).join(', ') + (T.schmidt[1] < 1e-9 ? ' → keadaan hasil kali' : ' → terkait')],
      ['entropi keterkaitan', fN(T.entropy, 6) + ' bit; kemurnian tr ρ_A² = ' + fN(T.purity, 6) + '; konkurensi ' + fN(T.concurrence, 6)],
      ['uniter lokal', lu ? 'U_A ⊗ U_B acak: perubahan Schmidt ' + eT(dS) + ' ' + ok(dS < 1e-12) + ' (invarian lokal)' : 'tidak diterapkan (geser benih > 0)'],
      ['CHSH di δ = ' + fN(par.d, 2), fN(S0, 6) + (Math.abs(S0) > 2 + 1e-9 ? ', |S| > 2: tidak ada model variabel tersembunyi lokal yang menghasilkan korelasi ini' : ' ≤ 2') + '; |S| ≤ 2√2 = ' + fN(2 * Math.SQRT2, 6) + ' ' + ok(Math.abs(S0) <= 2 * Math.SQRT2 + 1e-9)],
      ['catatan pengaturan', 'a = 0, a′ = π/2, b = π/4 + δ, b′ = 3π/4 + δ di bidang xz; untuk keadaan lain pengaturan optimal bisa berbeda' + (lu ? ' (uniter lokal mengubah arah optimal)' : '')],
      ['status', STS.num + '; batas 2 dan 2√2 ' + STS.thm + '; pelanggaran di alam ' + STS.phy]]);
  }
  return draw;
});
