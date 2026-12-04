/* 4.6 Geometri global: Gauss–Bonnet, kipas geodesik, titik konjugat, lokus potong */
widget('tp-gb', el => {
  const cv = $('#gb-cv', el), ro = $('#gb-ro', el), box = $('#gb-par', el);
  let sid = 'elipsoid', bnd = 'tutup', par, timer = 0; const KG = {}, RES = {};
  const PDEF = { bola: [], elipsoid: [{ k: 'a', l: 'sumbu a', min: 0.5, max: 1.6, step: 0.05, v: 1.3 }, { k: 'b', l: 'sumbu b', min: 0.5, max: 1.6, step: 0.05, v: 0.9 }, { k: 'c', l: 'sumbu c', min: 0.4, max: 1.6, step: 0.05, v: 0.6 }],
    bergelombang: [{ k: 'e', l: 'amplitudo e', min: 0, max: 0.4, step: 0.01, v: 0.25 }], torus: [{ k: 'R', l: 'jari-jari R', min: 0.9, max: 1.8, step: 0.05, v: 1.4 }, { k: 'r', l: 'jari-jari r', min: 0.2, max: 0.8, step: 0.05, v: 0.55 }],
    torusGel: [{ k: 'e', l: 'amplitudo e', min: 0, max: 0.45, step: 0.01, v: 0.3 }] };
  const sphereLike = () => sid === 'bola' || sid === 'elipsoid' || sid === 'bergelombang';
  const mk = () => { par = rngUI(box, PDEF[sid].concat(bnd === 'batas' && sphereLike() ? [{ k: 'cap', l: 'tudung θ₀', min: 0.3, max: 2.9, step: 0.02, v: 1.3 }] : []), () => draw()); $('#gb-bw', el).hidden = !sphereLike(); };
  segBtns($('#gb-s', el), Object.keys(TP.GB).map(k => [k, TP.GB[k].name]), sid, v => { sid = v; if (!sphereLike()) { bnd = 'tutup'; setPressed($('#gb-b', el), 'tutup'); } mk(); draw(); });
  segBtns($('#gb-b', el), [['tutup', 'tertutup'], ['batas', 'dengan batas (tudung)']], bnd, v => { bnd = v; mk(); draw(); });
  mk();
  const S3 = scene3(cv, { redraw: () => draw(), R: 1.75, pitch: 0.45 });
  const q = () => { const o = {}; PDEF[sid].forEach(d => (o[d.k] = par[d.k])); if (sid === 'torus') o.r = Math.min(o.r, o.R - 0.1); return o; };
  function draw() {
    const prm = q(), S = TP.GB[sid], ch = S.mk(Object.assign({}, S.prm || {}, prm)), cap = bnd === 'batas' && sphereLike() ? par.cap : null, nu = 34, nv = 46;
    if (!KG[ch.id]) { const M = meshOf(ch, nu, nv), K = M.x.map(r => r.map(x => { try { return DG.extrinsic(ch, x).K; } catch (e) { return 0; } })); let lo = Infinity, hi = -Infinity; K.forEach(r => r.forEach(k => { if (isFinite(k)) { lo = Math.min(lo, k); hi = Math.max(hi, k); } })); KG[ch.id] = { M: M, K: K, lo: lo, hi: hi }; }
    const G = KG[ch.id], sc = Math.max(Math.abs(G.lo), Math.abs(G.hi), 1e-6) * 0.6, Sc = S3.begin();
    const col = (i, j) => kcol((G.K[i][j] + G.K[i + 1][j + 1]) / 2, sc);
    if (cap === null) Sc.surf(G.M, col, { alpha: 0.95 });
    else { const iu = Math.round((cap - ch.dom[0][0]) / (ch.dom[0][1] - ch.dom[0][0]) * (nu - 1)); Sc.surf({ P: G.M.P.slice(0, iu + 1) }, col, { alpha: 0.95 }); Sc.surf({ P: G.M.P.slice(iu) }, null, { alpha: 0.12 });
      const bc = []; for (let j = 0; j <= 90; j++) bc.push(ch.X([cap, ch.dom[1][0] + (ch.dom[1][1] - ch.dom[1][0]) * j / 90])); Sc.curve(bc, P.yel, 3.4, null, 0.12); }
    Sc.end();
    const key = ch.id + '|' + cap;
    const show = r => { const rows = [['∬ K dA', fN(r.KA, 10)]]; if (r.boundary !== null) rows.push(['∮ k_g ds', fN(r.kg, 10)], ['jumlah', fN(r.KA + r.kg, 10)]);
      rows.push(['2πχ', fN(r.rhs, 10) + ' (χ = ' + r.chi + (r.boundary !== null ? ', cakram' : '') + ')'], ['selisih', eT(r.diff) + ' ' + (r.diff < 1e-6 ? badge('ok') : badge('no'))], ['luas', fN(r.area, 6) + ' (berubah dengan deformasi)'],
        ['rentang K', '[' + fN(G.lo, 4) + ', ' + fN(G.hi, 4) + '] (berubah dengan deformasi)'],
        ['akibat', r.chi === 0 && r.boundary === null ? '∬K = 0: K berganti tanda (atau nol di mana-mana); tidak ada metrik K > 0 pada torus' : r.boundary === null ? '∬K = 4π > 0: K > 0 di suatu tempat; tidak ada metrik K ≤ 0 pada bola' : 'kelengkungan yang hilang dari tudung dikompensasi tepat oleh belokan batas'],
        ['status', '<span class="st st-num">numerik</span> kuadratur; kesamaan dengan 2πχ <span class="st st-el">teorema</span>']);
      ro.innerHTML = kv(rows); };
    if (RES[key]) { show(RES[key]); return; }
    ro.innerHTML = kv([['∬ K dA', 'menghitung…'], ['rentang K', '[' + fN(G.lo, 4) + ', ' + fN(G.hi, 4) + ']']]);
    clearTimeout(timer); timer = setTimeout(() => { try { RES[key] = TP.gaussBonnet(sid, prm, cap === null ? undefined : cap); show(RES[key]); } catch (e) { errBox(ro, e); } }, 140);
  }
  return draw;
});

widget('tp-global', el => {
  const cv = $('#gl-cv', el), ro = $('#gl-ro', el), box = $('#gl-par', el);
  let mode = 'bola', par; const FAN = {};
  const DEF = { bola: { T: 3.6, ch: 'sph', x0: [1.2, 0] }, torusL: { T: 8, ch: 'torus', x0: [0, 0] }, torusD: { T: 8, ch: 'torus', x0: [Math.PI, 0] }, hiper: { T: 3, ch: 'disk', x0: [0, 0] } };
  const mk = () => { par = rngUI(box, mode === 'datar' ? [{ k: 'px', l: 'p_x', min: 0, max: 1, step: 0.01, v: 0.35 }, { k: 'py', l: 'p_y', min: 0, max: 1, step: 0.01, v: 0.4 }, { k: 'r', l: 'jari-jari r', min: 0.05, max: 0.8, step: 0.01, v: 0.42 }]
    : [{ k: 'T', l: 'panjang T', min: 0.2, max: DEF[mode].T, step: 0.02, v: DEF[mode].T * (mode === 'bola' ? 0.92 : 0.7) }], () => draw()); };
  segBtns($('#gl-s', el), [['bola', 'bola S² (K = 1)'], ['torusL', 'torus: sisi luar (K > 0)'], ['torusD', 'torus: sisi dalam (K < 0)'], ['datar', 'torus datar ℝ²/ℤ²'], ['hiper', 'bidang hiperbolik (K = −1)']], mode, v => { mode = v; mk(); draw(); });
  mk();
  const S3 = scene3(cv, { redraw: () => draw(), R: 1.75, pitch: 0.4 });
  function fan(m) {
    if (FAN[m]) return FAN[m];
    const d = DEF[m], ch = DG.CH[d.ch], g = ch.g(d.x0), out = [];
    for (let k = 0; k < 12; k++) { const a = TAU * (k + 0.5) / 12, v = [Math.cos(a) / Math.sqrt(g[0][0]), Math.sin(a) / Math.sqrt(g[1][1])]; out.push(TP.jacobiRay(ch, d.x0, v, d.T, Math.round(d.T * 160))); }
    return (FAN[m] = { ch: ch, rays: out });
  }
  function draw() {
    if (mode === 'datar') return drawFlat();
    const F = fan(mode), ch = F.ch, T = par.T, rays = F.rays.map(r => r.pts.filter(p => p.s <= T + 1e-9));
    if (mode === 'hiper') {
      $('#gl-lab', el).textContent = 'cakram Poincaré: geodesik dari pusat adalah diameter';
      const c = ctx(cv), x = c.x, V = view(c.W, c.H, -1.05, 1.05, -1.05, 1.05, 10);
      x.beginPath(); x.arc(V.X(0), V.Y(0), V.s, 0, TAU); x.fillStyle = AL(P.mut, 0.1); x.fill(); x.strokeStyle = AL(P.ink, 0.5); x.lineWidth = 1.2; x.stroke();
      rays.forEach(r => path(x, r.map(p => [V.X(p.x[0]), V.Y(p.x[1])]), P.blue, 2.2));
      const rr = Math.tanh(T / 2); x.beginPath(); x.arc(V.X(0), V.Y(0), rr * V.s, 0, TAU); x.strokeStyle = AL(P.blue, 0.4); x.setLineDash([4, 4]); x.stroke(); x.setLineDash([]);
      dot(x, V.X(0), V.Y(0), 5, P.ink);
      const jT = F.rays[0].pts.filter(p => p.s <= T + 1e-9).pop();
      ro.innerHTML = kv([['titik konjugat', 'tidak ada (pada 12 arah, s ≤ ' + fN(DEF.hiper.T, 1) + ')'], ['J(T)', fN(jT.j, 8) + ' vs sinh T = ' + fN(Math.sinh(jT.s), 8)], ['bola geodesik', 'jari-jari T tampak sebagai |x| = tanh(T/2) = ' + fN(Math.tanh(T / 2), 4)],
        ['Cartan–Hadamard', 'K ≤ 0, lengkap ⇒ exp_p: T_pH² → H² difeomorfisme; setiap geodesik meminimalkan, lokus potong kosong'], ['status', '<span class="st st-num">numerik</span> RK4; J = sinh s <span class="st st-el">teorema</span>']]);
      return;
    }
    $('#gl-lab', el).textContent = 'seret untuk memutar · kuning: titik konjugat pertama';
    const S = S3.begin(); S.surf(meshOf(ch, 26, 44), null, { alpha: 0.35, grid: 0 });
    rays.forEach(r => S.curve(r.map(p => ch.X(p.x)), P.blue, 2.2, null, 0.05));
    F.rays.forEach(r => { if (r.conj && r.conj.s <= T) S.dot(ch.X(r.conj.x), P.yel, 5); });
    S.dot(ch.X(DEF[mode].x0), P.ink, 5, 'p'); S.end();
    const cs = F.rays.map(r => (r.conj ? r.conj.s : null));
    if (mode === 'bola') {
      const A = ch.X(DEF.bola.x0).map(z => -z), dev = Math.max.apply(null, F.rays.map(r => { const Pp = ch.X(r.conj.x); return Math.hypot(Pp[0] - A[0], Pp[1] - A[1], Pp[2] - A[2]); })), es = Math.max.apply(null, cs.map(s => Math.abs(s - Math.PI)));
      ro.innerHTML = kv([['konjugat pertama', 's = π untuk semua 12 arah (maks |s − π| = ' + eT(es) + ')'], ['letaknya', 'antipoda −p (maks jarak ' + eT(dev) + ')'], ['J(s)', 'sin s: K = 1 konstan'],
        ['minimal?', T <= Math.PI ? 'ya, untuk s ≤ π' : 'tidak lagi setelah s = π'], ['lokus potong', '{−p}: penyebabnya titik konjugat'], ['Bonnet–Myers', 'K ≥ 1 ⇒ diam ≤ π (tajam di sini), kompak, π₁ berhingga'],
        ['status', '<span class="st st-num">numerik</span> RK4; nilai π <span class="st st-el">teorema</span>']]);
    } else {
      const K0 = DG.curvature(ch, DEF[mode].x0).K, n = cs.filter(s => s !== null).length;
      ro.innerHTML = kv([['K di p', fN(K0, 4)], ['arah dengan konjugat', n + ' dari 12 (s ≤ ' + DEF[mode].T + ')'], ['jarak konjugat', cs.map(s => (s === null ? '—' : fN(s, 2))).join(' · ')],
        ['tafsiran', mode === 'torusL' ? 'geodesik yang tinggal di daerah K > 0 berfokus kembali; yang masuk ke dalam (K < 0) menyebar' : 'dari sisi dalam (K < 0) geodesik menyebar: tidak ada konjugat dalam jangkauan ini'],
        ['catatan', 'konjugat bergantung metrik dan arah, bukan topologi: torus datar (topologi sama) tidak punya titik konjugat'], ['status', '<span class="st st-num">numerik</span> RK4, nol J diinterpolasi']]);
    }
  }
  function drawFlat() {
    $('#gl-lab', el).textContent = 'persegi [0,1]² = torus datar; garis merah = lokus potong';
    const c = ctx(cv), x = c.x, V = view(c.W, c.H, -0.04, 1.04, -0.04, 1.04, 10), p = [par.px, par.py], r = par.r, cut = TP.flatTorusCut(p);
    x.save(); x.beginPath(); x.rect(V.X(0), V.Y(1), V.s, V.s); x.clip();
    x.fillStyle = AL(P.mut, 0.08); x.fillRect(V.X(0), V.Y(1), V.s, V.s);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { x.beginPath(); x.arc(V.X(p[0] + i), V.Y(p[1] + j), r * V.s, 0, TAU); x.fillStyle = AL(P.blue, 0.16); x.fill(); x.strokeStyle = P.blue; x.lineWidth = 1.6; x.stroke(); }
    for (let k = 0; k < 12; k++) { const a = TAU * (k + 0.5) / 12; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) seg2(x, V.X(p[0] + i), V.Y(p[1] + j), V.X(p[0] + i + r * Math.cos(a)), V.Y(p[1] + j + r * Math.sin(a)), AL(P.blue, 0.7), 1.4); }
    seg2(x, V.X(cut.x), V.Y(0), V.X(cut.x), V.Y(1), P.red, 2, [6, 4]); seg2(x, V.X(0), V.Y(cut.y), V.X(1), V.Y(cut.y), P.red, 2, [6, 4]);
    x.restore(); x.strokeStyle = AL(P.ink, 0.6); x.lineWidth = 1.5; x.strokeRect(V.X(0), V.Y(1), V.s, V.s);
    dot(x, V.X(p[0]), V.Y(p[1]), 5, P.ink); dot(x, V.X(cut.x), V.Y(cut.y), 5, P.red);
    const emb = r <= cut.inj;
    ro.innerHTML = kv([['titik konjugat', 'tidak ada: K = 0, J(s) = s tidak pernah nol lagi'], ['lokus potong', 'x = ' + fN(cut.x, 2) + ' dan y = ' + fN(cut.y, 2) + ' (mod 1): di sana dua geodesik peminimal bertemu'],
      ['radius injektivitas', '½ (jarak ke lokus potong terdekat)'], ['titik terjauh', '(' + fN(cut.x, 2) + ', ' + fN(cut.y, 2) + '), jarak √2/2 ≈ 0,7071; empat geodesik peminimal'],
      ['bola B(p, r)', emb ? badge('ok') + ' r ≤ ½: exp_p injektif pada cakram, bola tertanam' : badge('no') + ' r > ½: salinan cakram bertumpang, exp_p tidak injektif'],
      ['Cartan–Hadamard', 'K ≤ 0 ⇒ exp_p: ℝ² → T² adalah liputan universal (4.3); lokus potong berasal dari topologi, bukan kelengkungan'],
      ['status', '<span class="st st-inv">eksak</span> geometri torus datar persegi']]);
  }
  return draw;
});
