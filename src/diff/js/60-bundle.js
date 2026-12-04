/* 3.6 Bundle dan gauge: silinder/Möbius, Poincaré–Hopf, laboratorium gauge, monopol */
widget('dv-bundle', el => {
  const cv = $('#bd2-cv', el), ro = $('#bd2-ro', el);
  let tw = true; const Rb = 1.4, wb = 0.45;
  const par = rngUI($('#bd2-par', el), [{ k: 'a0', l: 'a₀ (silinder)', min: -1, max: 1, step: 0.01, v: 0.3 }, { k: 'a1', l: 'a₁', min: -1, max: 1, step: 0.01, v: 0.6 }, { k: 'b1', l: 'b₁', min: -1, max: 1, step: 0.01, v: 0.3 },
    { k: 'a2', l: 'a₂', min: -1, max: 1, step: 0.01, v: 0 }, { k: 'b2', l: 'b₂', min: -1, max: 1, step: 0.01, v: -0.25 }], () => draw());
  $$('#bd2-t button', el).forEach(b => b.addEventListener('click', () => { tw = b.dataset.v === '1'; setPressed($('#bd2-t', el), b.dataset.v); draw(); }));
  const S = scene3(cv, { redraw: () => draw(), R: 1.6, pitch: 0.7 });
  const band = (th, s) => { const c = tw ? Math.cos(th / 2) : 1, z = tw ? Math.sin(th / 2) : 0; return [(Rb + s * c) * Math.cos(th), (Rb + s * c) * Math.sin(th), s * z]; };
  function draw() {
    const f = DG.section({ a0: par.a0, a: [par.a1, par.a2], b: [par.b1, par.b2] }, tw), zs = DG.zeros1(f), amp = Math.max(1e-9, ...Array.from({ length: 200 }, (_, k) => Math.abs(f(DG.TAU * k / 200))));
    const nu = 90, nv = 7, Pm = []; for (let i = 0; i < nu; i++) { Pm.push([]); for (let j = 0; j < nv; j++) Pm[i].push(band(DG.TAU * i / (nu - 1), -wb + 2 * wb * j / (nv - 1))); }
    S.begin(); S.surf({ P: Pm }, null, { alpha: 0.55, base: P.mut, grid: 6 });
    const sc = 0.9 * wb / amp, sec = []; for (let k = 0; k <= 240; k++) { const th = DG.TAU * k / 240; sec.push(band(th, sc * f(th))); } S.curve(sec, P.ink, 2.6, null, 0.04);
    zs.forEach(z => S.dot(band(z, 0), P.red, 5));
    const arc = (a, b, r, col) => { const o = []; for (let k = 0; k <= 60; k++) { const t = a + (b - a) * k / 60; o.push([r * Math.cos(t), r * Math.sin(t), -0.02]); } S.curve(o, col, 3); };
    arc(-Math.PI + 0.05, Math.PI - 0.05, Rb - wb - 0.18, P.blue); arc(0.05, DG.TAU - 0.05, Rb - wb - 0.3, P.red);
    S.end();
    const nz = zs.length;
    ro.innerHTML = kv([['bundle', tw ? 'Möbius: g_BA = +1 di θ ∈ (0, π), −1 di θ ∈ (π, 2π)' : 'silinder: g_BA = +1 di kedua komponen irisan (trivial)'],
      ['chart trivialisasi', '<span class="c-b">U_A = S¹∖{π}</span>, <span class="c-r">U_B = S¹∖{0}</span> (busur di dalam)'],
      ['s(0), s(2π)', fN(f(0), 4) + ', ' + fN(f(DG.TAU), 4) + (tw ? ' (antiperiodik: s(2π) = −s(0))' : ' (periodik)')],
      ['nol seksi', nz + ' (' + (nz % 2 ? 'ganjil' : 'genap') + ')' + (zs.length ? ' di θ = ' + zs.map(z => fN(z, 3)).join(', ') : '')],
      ['kesimpulan', tw ? 'Setiap seksi Möbius punya nol (teorema nilai antara); paritasnya selalu ganjil untuk nol sederhana. Bundle ini tidak trivial: tidak ada seksi tanpa nol.' : (nz ? 'Seksi ini kebetulan punya nol, tetapi a₀ besar memberi seksi tanpa nol: silinder trivial.' : 'Seksi tanpa nol ada: silinder ≅ S¹ × ℝ.')]]);
  }
  return draw;
});

widget('dv-hopf', el => {
  const cv = $('#hf-cv', el), ro = $('#hf-ro', el);
  let surf = 'S2', tf = 'gradx', res = null, key = '';
  const S = scene3(cv, { redraw: () => draw(), R: 1.25 });
  const box = $('#hf-par', el);
  let par;
  function ui() {
    if (surf === 'S2') par = rngUI(box, [{ k: 'grad', l: 'gradien tinggi', min: -1, max: 1, step: 0.05, v: 0.4 }, { k: 'rot', l: 'rotasi', min: -1, max: 1, step: 0.05, v: 0.5 }, { k: 'dipole', l: 'dipol', min: -1, max: 1, step: 0.05, v: 0.6 }, { k: 'tilt', l: 'gradien miring', min: -1, max: 1, step: 0.05, v: 0 }], () => draw());
    else { box.innerHTML = '<div class="seg" id="hf-t" role="group" aria-label="Medan torus"></div>'; segBtns($('#hf-t', el), [['phi', '∂_φ (tanpa nol)'], ['gradx', 'gradien fungsi x'], ['mix', 'gradien + konstan']], tf, v => { tf = v; draw(); }); }
    S.st.R = surf === 'S2' ? 1.25 : 2.1; draw();
  }
  $$('#hf-s button', el).forEach(b => b.addEventListener('click', () => { surf = b.dataset.v; setPressed($('#hf-s', el), surf); ui(); }));
  function draw() {
    const k2 = surf === 'S2' ? surf + ['grad', 'rot', 'dipole', 'tilt'].map(k => par[k]).join() : surf + tf;
    let V;
    if (surf === 'S2') { const w = { grad: par.grad, rot: par.rot, dipole: par.dipole, tilt: par.tilt }; V = DG.sphereField(w); if (k2 !== key) { key = k2; res = Object.values(w).every(z => !z) ? null : DG.sphereZeros(V); } }
    else { V = DG.TFIELD[tf]; if (k2 !== key) { key = k2; res = DG.torusZeros(V); } }
    const ch = surf === 'S2' ? DG.CH.sph : DG.CH.torus;
    S.begin(); S.surf(meshOf(ch, 36, 44), null, { alpha: 0.6, base: P.mut });
    const nu = surf === 'S2' ? 11 : 12, nv = surf === 'S2' ? 18 : 24;
    let vmax = 1e-9; const samples = [];
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const x = surf === 'S2' ? [Math.PI * (i + 0.5) / nu, DG.TAU * j / nv] : [-Math.PI + DG.TAU * i / nu, -Math.PI + DG.TAU * j / nv], Pp = ch.X(x);
      const w = surf === 'S2' ? V(Pp) : DG.chartToAmbient(ch, x, V(x)); samples.push([Pp, w]); vmax = Math.max(vmax, Math.hypot(...w));
    }
    const sc = (surf === 'S2' ? 0.22 : 0.35) / vmax;
    samples.forEach(([Pp, w]) => S.arrow(Pp, w.map(v => v * sc), AL(P.blue, 0.85), 1.3, null, 0.03));
    if (res) res.zeros.forEach(z => { const Pp = surf === 'S2' ? z.P : ch.X(z.x); S.dot(Pp, z.index > 0 ? P.red : P.ink, 6, (z.index > 0 ? '+' : '') + z.index); });
    S.end();
    if (!res) { ro.innerHTML = kv([['medan', 'semua bobot nol: V ≡ 0, setiap titik nol; indeks tidak terdefinisi. Pilih bobot tak nol.']]); return; }
    const chi = surf === 'S2' ? 2 : 0;
    ro.innerHTML = kv([['nol', res.zeros.length + ': ' + res.zeros.map(z => (z.index > 0 ? '+' : '') + z.index).join(', ')], ['Σ indeks', String(res.sum) + ' ' + badge(res.sum === chi ? 'inv' : 'fail')], ['χ(M)', chi + (surf === 'S2' ? ' (bola)' : ' (torus)')],
      ['metode', 'nol dicari dari minimum |V| lalu disempurnakan; indeks = lilitan V pada lingkaran berjari-jari 0.02 (bukti numerik)'],
      ['makna', surf === 'S2' ? 'Tidak ada medan singgung tanpa nol di bola (teorema bola berbulu). Dipol murni punya satu nol berindeks 2.' : 'Torus punya medan tanpa nol (∂_φ); jumlah indeks medan apa pun 0.']]);
  }
  ui();
  return draw;
});

widget('dv-gauge', el => {
  const cv = $('#gg-cv', el), ro = $('#gg-ro', el);
  let grp = 'u1', pk = 'tabung', gk = 'gelombang', p = [0.4, 0.3], heat = null, hk = '';
  const par = rngUI($('#gg-par', el), [{ k: 'k', l: 'kekuatan k', min: 0.2, max: 2, step: 0.05, v: 1.3 }, { k: 's', l: 'gauge s', min: 0, max: 1.5, step: 0.01, v: 0.8 }, { k: 'r', l: 'jari-jari loop', min: 0.1, max: 1.2, step: 0.01, v: 0.6 }], () => draw());
  const sets = () => { const P1 = grp === 'u1' ? DG.U1POT : DG.SU2POT, G1 = grp === 'u1' ? DG.U1GAUGE : DG.SU2GAUGE; pk = Object.keys(P1)[grp === 'u1' ? 1 : 1]; gk = Object.keys(G1)[1];
    segBtns($('#gg-p', el), Object.keys(P1).map(k => [k, P1[k].name]), pk, v => { pk = v; draw(); }); segBtns($('#gg-q', el), Object.keys(G1).map(k => [k, G1[k].name]), gk, v => { gk = v; draw(); }); };
  $$('#gg-g button', el).forEach(b => b.addEventListener('click', () => { grp = b.dataset.v; setPressed($('#gg-g', el), grp); sets(); draw(); }));
  const vw = () => { const r = cv.getBoundingClientRect(); return view(r.width, r.height, -2, 2, -2, 2, 10); };
  dragOn(cv, { hit: () => 'p', move: (w, q) => { const V = vw(); p = [clamp(V.ix(q[0]), -1.8, 1.8), clamp(V.iy(q[1]), -1.8, 1.8)]; draw(); } });
  sets();
  function draw() {
    const c = ctx(cv), V = vw(), x = c.x, k = par.k, s = par.s;
    const apot = grp === 'u1' ? (q => DG.U1POT[pk].f(q, k)) : (q => DG.SU2POT[pk].f(q, k));
    const key = grp + pk + k; if (key !== hk) { hk = key; heat = []; const N = 36; for (let i = 0; i < N; i++) { heat.push([]); for (let j = 0; j < N; j++) { const q = [-2 + 4 * (i + 0.5) / N, -2 + 4 * (j + 0.5) / N]; heat[i].push(grp === 'u1' ? DG.u1F(apot, q) : Math.hypot(...DG.su2F(apot, q))); } } }
    const N = heat.length, cw = (V.X(2) - V.X(-2)) / N; let mx = 1e-9; heat.forEach(r => r.forEach(v => (mx = Math.max(mx, Math.abs(v)))));
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { x.fillStyle = kcol(heat[i][j], mx * 0.7, 0.45); x.fillRect(V.X(-2) + i * cw, V.Y(-2 + 4 * (j + 1) / N), cw + 0.6, cw + 0.6); }
    let ap = null;
    if (grp === 'u1') ap = DG.gaugeU1(apot, q => DG.U1GAUGE[gk].f(q, s)); else { const T = DG.gaugeSU2(apot, q => DG.SU2GAUGE[gk].f(q, s)); ap = T.Ap; }
    const comp = a => (grp === 'u1' ? a : [a[0][2], a[1][2]]);
    let am = 1e-9; const G = 11, samples = [];
    for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) { const q = [-2 + 4 * (i + 0.5) / G, -2 + 4 * (j + 0.5) / G], a = comp(apot(q)), b = s > 0 ? comp(ap(q)) : null; samples.push([q, a, b]); am = Math.max(am, Math.hypot(...a), b ? Math.hypot(...b) : 0); }
    const sc = 0.3 / am;
    samples.forEach(([q, a, b]) => { arrow(x, V.X(q[0]), V.Y(q[1]), V.X(q[0] + sc * a[0]), V.Y(q[1] + sc * a[1]), P.blue, 1.6, 6); if (b) { seg2(x, V.X(q[0]), V.Y(q[1]), V.X(q[0] + sc * b[0]), V.Y(q[1] + sc * b[1]), P.red, 1.4, [3, 2]); } });
    x.strokeStyle = P.yelt; x.lineWidth = 2.4; x.beginPath(); x.arc(V.X(p[0]), V.Y(p[1]), par.r * V.s, 0, TAU); x.stroke(); dot(x, V.X(p[0]), V.Y(p[1]), 6, P.ink, P.bg);
    let r; try { r = DG.analyzeGauge(grp, pk, gk, k, s, p, par.r); } catch (e) { errBox(ro, e); return; }
    const vt = v => (Array.isArray(v) ? (Array.isArray(v[0]) ? v.map(z => vT(z, 4)).join(' ; ') : v.length === 8 ? 'U = ' + cmat(v) : vT(v, 5)) : fN(v, 8));
    ro.innerHTML = '<div class="scroll"><table class="inv-tab"><thead><tr><th>Kuantitas di p</th><th>sebelum → sesudah</th><th>status</th></tr></thead><tbody>' +
      r.rows.map(z => '<tr><td>' + esc(z.name) + '<br><small>' + esc(z.law) + '</small></td><td class="v">' + vt(z.A) + '<br>' + vt(z.B) + (z.res !== null ? '<small>sisa ' + eT(z.res) + '</small>' : '') + '</td><td>' + badge(z.verdict) + (z.verdict === 'cov' || z.verdict === 'nt' ? (z.compSame ? '<br><small>komponen kebetulan sama (s = 0)</small>' : '<br><small>komponen berubah</small>') : '') + '</td></tr>').join('') +
      '</tbody></table></div>' + kv([['catatan', grp === 'u1' ? (pk === 'tabung' ? 'Tabung fluks: f ≈ 0 jauh dari pusat, tetapi loop yang mengelilinginya punya ∮a = Φ (efek Aharonov–Bohm): informasi global yang tidak terlihat oleh f lokal.' : 'U(1) abelian: komponen f sendiri invarian.') : pk === 'konstan' ? 'A konstan tetapi F ≠ 0: suku [A_x, A_y] non-abelian.' : pk === 'murni' ? 'A = −(dg)g⁻¹ adalah gauge murni: F = 0 dan W = 1, walau A ≠ 0.' : 'F berubah secara adjoin; |f| dan W tidak.']]);
  }
  const cmat = U => '[' + [0, 1].map(i => [0, 1].map(j => { const re = U[4 * i + 2 * j], im = U[4 * i + 2 * j + 1]; return fN(re, 4) + (im < 0 ? '−' : '+') + fN(Math.abs(im), 4) + 'i'; }).join('  ')).join(' ; ') + ']';
  return draw;
});

widget('dv-mono', el => {
  const cv = $('#mo-cv', el), ro = $('#mo-ro', el);
  const par = rngUI($('#mo-par', el), [{ k: 'n', l: 'muatan n', min: -3, max: 3, step: 0.5, v: 1, f: v => fN(v, 1) }], () => draw());
  const S = scene3(cv, { redraw: () => draw(), R: 1.3, pitch: 0.35 });
  const sph = DG.CH.sph, mN = meshOf(sph, 18, 40, [[0.001, Math.PI / 2], [-Math.PI, Math.PI]], 'mN'), mS = meshOf(sph, 18, 40, [[Math.PI / 2, Math.PI - 0.001], [-Math.PI, Math.PI]], 'mS');
  function draw() {
    const n = par.n, m = DG.monopole(n);
    S.begin(); S.surf(mN, null, { alpha: 0.55, base: P.blue }); S.surf(mS, null, { alpha: 0.55, base: P.red });
    const eq = []; for (let k = 0; k <= 120; k++) { const t = DG.TAU * k / 120; eq.push([Math.cos(t), Math.sin(t), 0]); } S.curve(eq, P.yelt, 2.4);
    for (let k = 0; k < 24; k++) { const ph = DG.TAU * k / 24, a = n * ph, Pp = [Math.cos(ph), Math.sin(ph), 0], t = [-Math.sin(ph), Math.cos(ph), 0], z = [0, 0, 1];
      S.arrow(Pp, [0, 1, 2].map(i => 0.22 * (Math.cos(a) * t[i] + Math.sin(a) * z[i])), P.yelt, 2, null, 0.08); }
    S.end();
    ro.innerHTML = kv([['n', fN(n, 1)], ['∫ f (belahan utara + selatan)', fN(m.FN, 9) + ' + ' + fN(m.FS, 9) + ' = ' + fN(m.intF, 9)], ['∮ a_N, ∮ a_S (ekuator)', fN(m.loopN, 9) + ', ' + fN(m.loopS, 9) + '; selisih = ' + fN(m.loopN - m.loopS, 9) + ' = 2πn'],
      ['c₁ = (1/2π)∫f', fN(m.chern, 9)], ['g = e^{inφ} bernilai tunggal?', m.singleValued ? badge('ok') + ' ya: e^{2πin} = 1' : badge('no') + ' tidak: |e^{2πin} − 1| = ' + fN(m.gap, 4) + '. Transisi tidak terdefinisi di φ = 0 ≡ 2π, jadi tidak ada bundle; n harus bulat (kuantisasi).'],
      ['global', Math.abs(n) < 1e-9 ? 'n = 0: bundle trivial; satu potensial global ada.' : m.singleValued ? 'Bundle tak trivial: tidak ada potensial mulus tunggal di seluruh S² (a_N singular di kutub selatan, a_S di utara).' : '—']]);
  }
  return draw;
});
