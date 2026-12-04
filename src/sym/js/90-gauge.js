/* 5.9 Kisi gauge dan Model Standar */
widget('sy-lattice', el => {
  const cv = $('#lt-cv', el), ro = $('#lt-ro', el);
  let gid = 'SU2', mode = 'acak';
  const par = rngUI($('#lt-par', el), [{ k: 'L', l: 'ukuran L', min: 3, max: 8, step: 1, v: 5, f: v => String(v) }, { k: 'seed', l: 'benih', min: 1, max: 40, step: 1, v: 3, f: v => String(v) }, { k: 's', l: 'besaran g_x', min: 0, max: 1, step: 0.01, v: 1 }, { k: 'W', l: 'loop Wilson R×R', min: 1, max: 4, step: 1, v: 2, f: v => v + '×' + v }], () => draw());
  segBtns($('#lt-g', el), [['U1', 'U(1)'], ['SU2', 'SU(2)']], gid, v => { gid = v; draw(); });
  segBtns($('#lt-m', el), [['acak', 'acak'], ['murni', 'gauge murni (F = 0)'], ['halus', 'halus']], mode, v => { mode = v; draw(); });
  const angOf = (G, u) => (G === 'U1' ? Math.atan2(Math.sin(u), Math.cos(u)) : 2 * Math.acos(clamp(u[0], -1, 1)));
  function panel(x, Lt, ox, oy, sz, title) {
    const G = SY.GR[Lt.gid], L = Lt.L, cs = sz / L, N = G.N;
    for (let i = 0; i < L; i++) for (let j = 0; j < L; j++) { const p = SY.plaquette(Lt, i, j), v = 1 - G.reTr(p); x.fillStyle = AL(P.red, Math.min(0.85, 0.05 + 0.4 * v)); x.fillRect(ox + i * cs + 3, oy + (L - 1 - j) * cs + 3 - cs / 2 + cs / 2, cs - 6, cs - 6); }
    for (let i = 0; i < L; i++) for (let j = 0; j < L; j++) for (const mu of [0, 1]) { const a = angOf(Lt.gid, Lt.U[i][j][mu]), X0 = ox + i * cs, Y0 = oy + (L - j) * cs, X1 = X0 + (mu === 0 ? cs : 0), Y1 = Y0 - (mu === 1 ? cs : 0);
      x.strokeStyle = 'hsl(' + Math.round(((a / TAU) * 360 + 360) % 360) + ',60%,45%)'; x.lineWidth = 3; x.beginPath(); x.moveTo(X0, Y0); x.lineTo(X1, Y1); x.stroke(); }
    for (let i = 0; i < L; i++) for (let j = 0; j < L; j++) { const z = Lt.psi[i][j], X0 = ox + i * cs, Y0 = oy + (L - j) * cs, r = Math.hypot(z[0], z[1]); dot(x, X0, Y0, 3, P.ink); if (r > 1e-9) arrow(x, X0, Y0, X0 + 0.32 * cs * z[0] / Math.max(1, Math.hypot(...z)), Y0 - 0.32 * cs * z[1] / Math.max(1, Math.hypot(...z)), P.blue, 1.4, 5); }
    lbl(x, title, ox, oy - 10, P.ink, 'left', 11);
  }
  function draw() {
    const L = par.L, Lt = SY.lattice(L, gid, mode, par.seed), g = SY.randField(L, gid, par.seed + 100, par.s), c = SY.gaugeChecks(Lt, g), G = SY.GR[gid];
    const W = Math.min(par.W, L - 1), W0 = G.reTr(SY.wilsonLoop(Lt, 0, 0, W, W)), W1 = G.reTr(SY.wilsonLoop(c.T, 0, 0, W, W)), Wraw = G.dist(SY.wilsonLoop(Lt, 0, 0, W, W), SY.wilsonLoop(c.T, 0, 0, W, W));
    const cx = ctx(cv), x = cx.x, sz = Math.min((cx.W - 50) / 2, cx.H - 80); panel(x, Lt, 16, 58, sz, 'sebelum'); panel(x, c.T, cx.W - sz - 16, 58, sz, 'sesudah g_x');
    $('#lt-lab', el).textContent = 'warna tautan: sudut (' + (gid === 'U1' ? 'fase' : '2 arccos a₀') + '); isian merah: 1 − Re tr U_□/N; panah: dua komponen pertama ψ_x';
    let maxPl = 0; for (let i = 0; i < L; i++) for (let j = 0; j < L; j++) maxPl = Math.max(maxPl, 1 - G.reTr(SY.plaquette(Lt, i, j)));
    ro.innerHTML = kv([['grup', G.name + (gid === 'U1' ? ' (abelian: U_□ sendiri invarian)' : ' (non-abelian: U_□ ↦ g_x U_□ g_x⁻¹)') + ', kisi ' + L + '×' + L + ' periodik'],
      ['tautan berubah?', 'max jarak tautan ' + fN(c.linkChange, 4) + (c.linkChange > 1e-6 ? ': konfigurasi berbeda' : '')],
      ['Re tr U_□', 'perubahan maks ' + eT(c.trPlaq) + ' ' + ok(c.trPlaq < 1e-12) + ' (invarian)'],
      ['U_□ sendiri', 'perubahan maks ' + (c.plaq < 1e-12 ? eT(c.plaq) + ' (invarian, abelian)' : fN(c.plaq, 4) + ': kovarian, bukan invarian')],
      ['aksi Wilson', fN(c.S0, 10) + ' → ' + fN(c.S1, 10) + ' ' + ok(Math.abs(c.S0 - c.S1) < 1e-10) + (mode === 'murni' ? '; gauge murni: max(1 − Re tr U_□) = ' + eT(maxPl) + ', F = 0 walau tautan tak trivial' : '')],
      ['loop Wilson ' + W + '×' + W, 'Re tr W/N: ' + fN(W0, 10) + ' → ' + fN(W1, 10) + ' ' + ok(Math.abs(W0 - W1) < 1e-10) + (gid === 'SU2' ? '; matriks W sendiri berubah ' + fN(Wraw, 4) + ' (berbasis di x₀, berkonjugasi oleh g_{x₀})' : '')],
      ['turunan kovarian', 'D_μψ ↦ g_x D_μψ: sisa ' + eT(c.cov) + ' ' + ok(c.cov < 1e-12) + '; beda naif ψ_{x+μ} − ψ_x tidak kovarian: ' + fN(c.naive, 4)],
      ['kontinu', 'U = exp(a A_μ), U_□ ≈ exp(a² F₁₂); tanda dan faktor i bergantung pada konvensi A (anti-Hermitian di sini; fisika: Hermitian dengan −ig)'],
      ['status', STS.num + '; identitas ' + STS.eks + ' secara aljabar']]);
  }
  return draw;
});

widget('sy-sm', el => {
  const cv = $('#sm-cv', el), ro = $('#sm-ro', el), sx = $('#sm-x', el), tab = $('#sm-tab', el);
  let wv = 'su3';
  sx.innerHTML = '<option value="-1">tidak ada</option>' + SY.SM.map((f, k) => '<option value="' + k + '">' + esc(f.name) + '</option>').join(''); sx.addEventListener('change', () => draw());
  segBtns($('#sm-w', el), [['su3', '3 dan anti-3'], ['oktet', '3 ⊗ anti-3 = 8 ⊕ 1'], ['su2', 'doublet SU(2)']], wv, v => { wv = v; draw(); });
  const r3 = r => (r === 3 ? '<b>3</b>' : r === -3 ? '<b style="text-decoration:overline">3</b>' : '<b>1</b>'), r2 = r => (r === 2 ? '<b>2</b>' : '<b>1</b>'), subs = t => esc(t).replace(/_\{([^}]*)\}/g, '<sub>$1</sub>');
  const rowsF = (list, higgs) => list.map(f => '<tr><td>' + esc(f.name) + '</td><td>(' + r3(f.su3) + ', ' + r2(f.su2) + ')<sub>' + SY.fstr(f.Y) + '</sub></td><td>' + f.comp.map(cp => esc(cp[0]) + ': T₃ = ' + SY.fstr(cp[1]) + ', Q = ' + SY.fstr(SY.fadd(cp[1], f.Y))).join('<br>') + '</td><td>' + Math.abs(f.su3) * f.su2 + '</td><td>' + subs(f.note) + '</td></tr>').join('');
  function draw() {
    const drop = +sx.value, F = SY.SM.filter((_, k) => k !== drop), A = SY.anomalies(F);
    tab.innerHTML = '<table class="ctab wide-tab"><tr><th>medan (Weyl kiri)</th><th>(SU(3), SU(2))_Y</th><th>komponen, Q = T₃ + Y</th><th>dim</th><th>catatan</th></tr>' + rowsF(SY.SM) + rowsF([SY.HIGGS]) + '</table>';
    const c = ctx(cv), x = c.x, V = view(c.W, c.H, -1.3, 1.3, -1.1, 1.1, 20), rad = 7;
    seg2(x, V.X(-1.3), V.Y(0), V.X(1.3), V.Y(0), AL(P.ink, 0.2), 1); seg2(x, V.X(0), V.Y(-1.1), V.X(0), V.Y(1.1), AL(P.ink, 0.2), 1); lbl(x, 'T₃', V.X(1.25), V.Y(0) - 10, P.mut, 'right', 10); lbl(x, wv === 'su2' ? 'Y' : 'T₈', V.X(0) + 6, V.Y(1.05), P.mut, 'left', 10);
    let info = '';
    if (wv === 'su3') { SY.W3.forEach(w => dot(x, V.X(w[0]), V.Y(w[1]), rad, P.blue, P.ink)); SY.W3b.forEach(w => dot(x, V.X(w[0]), V.Y(w[1]), rad, P.red, P.ink)); lbl(x, '3 (biru), anti-3 (merah)', 10, 34, P.ink, 'left', 11);
      path(x, SY.W3.concat([SY.W3[0]]).map(w => [V.X(w[0]), V.Y(w[1])]), AL(P.blue, 0.5), 1.2); path(x, SY.W3b.concat([SY.W3b[0]]).map(w => [V.X(w[0]), V.Y(w[1])]), AL(P.red, 0.5), 1.2);
      info = 'bobot 3: (±½, 1/(2√3)), (0, −1/√3); bobot anti-3 = negatifnya (representasi konjugat). Q = T₃ + Y dengan Y yang sama untuk ketiga warna: warna tidak bermuatan listrik'; }
    else if (wv === 'oktet') { const M = SY.weightMult(SY.wsum(SY.W3, SY.W3b)); M.forEach(m => { dot(x, V.X(m.w[0]), V.Y(m.w[1]), rad, P.yelt, P.ink); for (let k = 1; k < m.n; k++) { x.beginPath(); x.arc(V.X(m.w[0]), V.Y(m.w[1]), rad + 4 * k, 0, TAU); x.strokeStyle = P.ink; x.lineWidth = 1.2; x.stroke(); } });
      const tot = M.reduce((s, m) => s + m.n, 0), z = M.find(m => Math.hypot(...m.w) < 1e-9); lbl(x, 'lingkaran tambahan = kelipatan bobot', 10, 34, P.ink, 'left', 11);
      info = tot + ' bobot (3 × 3 = 9); titik pusat berkelipatan ' + (z ? z.n : 0) + ' = 2 dari oktet (subaljabar Cartan, dimensi 2) + 1 dari singlet; enam lainnya adalah akar 𝔰𝔲(3). Jadi 3 ⊗ anti-3 = 8 ⊕ 1, dan 8 adalah representasi adjoin (medan gluon)'; }
    else { [[SY.SM[3], P.blue], [SY.HIGGS, P.yelt], [SY.SM[0], P.red]].forEach(([f, col], i) => f.comp.forEach(cp => { const t3 = cp[1][0] / cp[1][1], y = f.Y[0] / f.Y[1]; dot(x, V.X(t3) + 10 * (i - 1), V.Y(y * 1.4), rad, col, P.ink); lbl(x, cp[0], V.X(t3) + 10 * (i - 1) + 10, V.Y(y * 1.4) - 10, col, 'left', 10); }));
      lbl(x, 'bidang (T₃, Y): doublet lepton (biru), Higgs (kuning), doublet kuark (merah)', 10, 34, P.ink, 'left', 11);
      info = 'Q = T₃ + Y adalah garis diagonal di bidang ini; ⟨H⟩ ∝ φ⁰ dengan T₃ = −½, Y = ½ sehingga Q⟨H⟩ = 0: U(1)_em tetap. Komponen φ⁺ (Q = 1) menjadi bagian longitudinal W⁺ dalam gauge uniter'; }
    $('#sm-lab', el).textContent = 'diagram bobot (bobot = nilai eigen serentak generator Cartan)';
    const an = ['SU(3)³', 'SU(3)²U(1)', 'SU(2)²U(1)', 'U(1)³', 'grav²U(1)'].map(k => [k, SY.fstr(A[k]) + ' ' + ok(A[k][0] === 0)]);
    ro.innerHTML = kv([['medan', drop < 0 ? 'satu generasi lengkap (15 Weyl kiri)' : 'tanpa ' + esc(SY.SM[drop].name)]].concat(an, [['banyak doublet', A.doublets + ' ' + (A.doublets % 2 === 0 ? badge('ok') + ' genap' : badge('no') + ' ganjil: anomali global Witten')],
      ['kesimpulan', ['SU(3)³', 'SU(3)²U(1)', 'SU(2)²U(1)', 'U(1)³', 'grav²U(1)'].every(k => A[k][0] === 0) && A.doublets % 2 === 0 ? 'semua anomali batal: pembatalan terjadi antara kuark dan lepton dalam satu generasi' : 'teori tidak konsisten sebagai teori gauge kuantum: anomali tak nol'],
      ['boson gauge', 'dim 𝔰𝔲(3) + dim 𝔰𝔲(2) + dim 𝔲(1) = 8 + 3 + 1 = 12'], ['bobot', info],
      ['sumber', 'muatan: Particle Data Group, Review of Particle Physics; anomali: Weinberg, The Quantum Theory of Fields II, bab 22; struktur global: Tong (2017)'],
      ['status', STS.eks + ' (pecahan); isi tabel ' + STS.phy]]));
  }
  return draw;
});
