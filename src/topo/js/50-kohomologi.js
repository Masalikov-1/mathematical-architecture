/* 4.5 Kohomologi: koefisien universal, cup product; de Rham: tertutup, eksak, periode */
widget('tp-cohom', el => {
  const cv = $('#ch-cv', el), ro = $('#ch-ro', el), gbox = $('#ch-g', el);
  const IDS = ['T2', 'wedge', 'S2', 'RP2', 'klein', 'mobius', 'silinder', 'delapan'];
  let sid = 'T2', fld = 'Q', gi = 0; const CACHE = {};
  segBtns($('#ch-s', el), IDS.map(k => [k, TP.CAT[k].name]), sid, v => { sid = v; gi = 0; compute(); });
  segBtns($('#ch-f', el), [['Q', 'ℚ'], ['Z2', 'ℤ₂']], fld, v => { fld = v; gi = 0; compute(); });
  let R;
  function compute() {
    const key = sid + fld;
    if (!CACHE[key]) {
      const K = TP.cplx(sid), C = TP.chain(K), F = fld === 'Q' ? TP.FQ : TP.FZ2, mod = fld === 'Q' ? 0 : 2;
      const H = TP.homology(C), co = TP.cohomology(C), a = C.dims.length > 2 ? TP.reps(C, 1, F, true) : (C.dims.length > 1 ? TP.reps(C, 1, F, true) : []), z = C.dims.length > 2 ? TP.reps(C, 2, F, false) : [];
      const red = v => (mod ? v.map(t => ((t % 2) + 2) % 2) : v);
      const closed = a.map(x => red(TP.coboundary(C, 1, x)).every(t => t === 0));
      const cupM = a.length && z.length ? a.map(x => a.map(y => TP.pair(TP.cup(K, 1, x, 1, y, mod || undefined), z[0], mod || undefined))) : null;
      CACHE[key] = { K: K, C: C, H: H, co: co, a: a, z: z, closed: closed, cupM: cupM, mod: mod };
    }
    R = CACHE[key];
    segBtns(gbox, R.a.length ? R.a.map((_, i) => [String(i), 'α' + SUB(i + 1)]) : [['-', 'H¹ = 0']], R.a.length ? String(gi) : '-', v => { gi = v === '-' ? 0 : +v; draw(); });
    draw();
  }
  function draw() {
    const vec = R.a[gi];
    $('#ch-lab', el).textContent = paintCx(cv, R.K, GRID[sid] ? sid : null, null, { k: vec ? 1 : -1, coef: j => (vec ? (R.mod ? vec[j] % 2 : vec[j]) : 0), col: P.red, arrows: !R.mod });
    const H = R.H, co = R.co;
    const tab = '<table class="kv cmp-tab"><thead><tr><th>k</th><td class="v">H<sub>k</sub>(ℤ)</td><td class="v">H<sup>k</sup>(ℤ)</td><td class="v">UCT: ℤ<sup>b<sub>k</sub></sup> ⊕ T<sub>k−1</sub></td><td class="v">dim H<sup>k</sup>(' + (R.mod ? 'ℤ₂' : 'ℚ') + ')</td></tr></thead><tbody>' +
      H.map((h, k) => { const hk = grpText(h.betti, h.torsion), ck = grpText(co[k].rank, co[k].torsion), pr = grpText(h.betti, k ? H[k - 1].torsion : []);
        return '<tr><th scope="row">' + k + '</th><td class="v">' + hk + '</td><td class="v">' + ck + (hk !== ck ? ' <small>(≠ H<sub>' + k + '</sub>)</small>' : '') + '</td><td class="v">' + pr + ' ' + (pr === ck ? '✓' : '✗') + '</td><td class="v">' + (R.mod ? co[k].rank2 : co[k].rank) + '</td></tr>'; }).join('') + '</tbody></table>';
    const rows = [['kosiklus', R.a.length ? R.a.length + ' representatif, δα = 0: ' + (R.closed.every(Boolean) ? badge('ok') : badge('no')) : 'tidak ada kelas derajat 1']];
    if (vec) rows.push(['α' + SUB(gi + 1), 'nilai tak nol pada ' + vec.filter(t => (R.mod ? t % 2 : t)).length + ' sisi (merah); sebuah loop mengumpulkan nilai sisi yang dilaluinya']);
    if (R.cupM) {
      const M = R.cupM, n = M.length, det = n === 1 ? M[0][0] : n === 2 ? M[0][0] * M[1][1] - M[0][1] * M[1][0] : null, nd = det !== null && (R.mod ? det % 2 !== 0 : det !== 0);
      rows.push(['⟨αᵢ ⌣ αⱼ, [z]⟩', mT(M, 0)]);
      rows.push(['bentuk', n && M.every(r => r.every(v => v === 0)) ? 'nol: semua hasil kali derajat 1 lenyap' : nd ? badge('ok') + ' tak merosot (dualitas Poincaré' + (R.mod ? ' atas ℤ₂' : '') + ')' : 'merosot']);
      if (sid === 'T2' && !R.mod) rows.push(['antisimetri', 'α₁⌣α₂ = −α₂⌣α₁ dan α⌣α = 0: komutatif bertingkat untuk derajat ganjil']);
      if (sid === 'RP2' && R.mod) rows.push(['w ⌣ w', '= 1 ≠ 0: gelanggang ℤ₂[w]/(w³)']);
    } else rows.push(['cup ke H²', R.z.length ? 'H¹ = 0' : 'tidak ada siklus-2 pembangkit atas ' + (R.mod ? 'ℤ₂' : 'ℚ') + ': H² = 0, semua cup derajat 1 + 1 nol']);
    if (sid === 'T2' || sid === 'wedge') rows.push(['T² vs buket', 'grup sama (ℤ, ℤ², ℤ); cup ' + (sid === 'T2' ? 'tak nol di T²' : 'nol di buket') + ' ⇒ tidak ekuivalen homotopi']);
    rows.push(['status', '<span class="st st-inv">eksak</span> dua jalur SNF (∂ dan ∂ᵀ) dan aritmetika ' + (R.mod ? 'mod 2' : 'bilangan bulat')]);
    ro.innerHTML = tab + kv(rows);
  }
  compute();
  return draw;
});

widget('tp-derham', el => {
  const cv = $('#dr-cv', el), ro = $('#dr-ro', el), box = $('#dr-par', el);
  let mode = 'tusuk', par, V = null;
  const DEFS = {
    tusuk: [{ k: 'a', l: 'a (dθ)', min: -2, max: 2, step: 0.5, v: 1 }, { k: 'e', l: 'e (bagian eksak)', min: -1, max: 1, step: 0.1, v: 0.4 }, { k: 'cx', l: 'pusat x', min: -1.6, max: 1.6, step: 0.05, v: 0.3 }, { k: 'cy', l: 'pusat y', min: -1.6, max: 1.6, step: 0.05, v: 0.2 }, { k: 'r', l: 'jari-jari', min: 0.2, max: 1.8, step: 0.05, v: 1 }],
    torus: [{ k: 'a', l: 'a (dx)', min: -2, max: 2, step: 0.25, v: 1 }, { k: 'b', l: 'b (dy)', min: -2, max: 2, step: 0.25, v: 0.5 }, { k: 'c', l: 'c (bagian eksak)', min: -0.4, max: 0.4, step: 0.02, v: 0.12 },
      { k: 'm', l: 'kelas m', min: -2, max: 2, step: 1, v: 1, f: v => String(v) }, { k: 'n', l: 'kelas n', min: -2, max: 2, step: 1, v: 1, f: v => String(v) }, { k: 'amp', l: 'goyangan', min: 0, max: 1.2, step: 0.05, v: 0.6 }],
    tak: [{ k: 'cx', l: 'pusat x', min: -1.2, max: 1.2, step: 0.05, v: 0 }, { k: 'cy', l: 'pusat y', min: -1.2, max: 1.2, step: 0.05, v: 0 }, { k: 'r', l: 'jari-jari', min: 0.2, max: 1.2, step: 0.05, v: 0.8 }]
  };
  const mk = () => { par = rngUI(box, DEFS[mode], () => draw()); };
  segBtns($('#dr-m', el), [['tusuk', 'a dθ + e d(xy) di ℝ²∖{0}'], ['torus', 'bentuk di torus'], ['tak', 'x dy: tidak tertutup']], mode, v => { mode = v; mk(); draw(); });
  mk();
  dragOn(cv, { hit: () => (mode === 'torus' ? null : 'c'), start: () => {}, move: (w, p) => { if (!V) return; par.set('cx', clamp(V.ix(p[0]), -1.6, 1.6)); par.set('cy', clamp(V.iy(p[1]), -1.6, 1.6)); } });
  function field(x, form, X0, X1, Y0, Y1, n, skip) {
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { const p = [X0 + (X1 - X0) * i / n, Y0 + (Y1 - Y0) * j / n]; if (skip && skip(p)) continue; const w = form(p), L = Math.hypot(w[0], w[1]); if (!(L > 1e-9)) continue;
      const s = Math.tanh(L) * 0.42 * (X1 - X0) / n / L; arrow(x, V.X(p[0]), V.Y(p[1]), V.X(p[0] + w[0] * s), V.Y(p[1] + w[1] * s), AL(P.ink, 0.45), 1.2, 6); }
  }
  function draw() {
    const c = ctx(cv), x = c.x;
    if (mode === 'torus') {
      $('#dr-lab', el).textContent = 'persegi [0,1]² = torus; loop kelas (m, n)';
      V = view(c.W, c.H, -0.06, 1.06, -0.06, 1.06, 12);
      x.fillStyle = AL(P.mut, 0.08); x.fillRect(V.X(0), V.Y(1), V.s, V.s); x.strokeStyle = AL(P.ink, 0.6); x.lineWidth = 1.5; x.strokeRect(V.X(0), V.Y(1), V.s, V.s);
      const form = TP.torusForm(par.a, par.b, par.c), loop = TP.torusLoop(par.m, par.n, par.amp, 2);
      field(x, form, 0, 1, 0, 1, 12);
      const N = 400, pts = []; for (let i = 0; i <= N; i++) { const p = loop(i / N); pts.push([p[0] - Math.floor(p[0]), p[1] - Math.floor(p[1])]); }
      let sgm = []; pts.forEach((p, i) => { if (i && (Math.abs(p[0] - pts[i - 1][0]) > 0.5 || Math.abs(p[1] - pts[i - 1][1]) > 0.5)) { path(x, sgm, P.blue, 2.6); sgm = []; } sgm.push([V.X(p[0]), V.Y(p[1])]); }); path(x, sgm, P.blue, 2.6);
      const I = TP.lineIntegral(form, loop), thm = par.a * par.m + par.b * par.n;
      let dmax = 0; for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) dmax = Math.max(dmax, Math.abs(TP.curlForm(form, [(i + 0.5) / 9, (j + 0.5) / 9])));
      ro.innerHTML = kv([['∮ω numerik', fN(I, 9)], ['teorema', 'a·m + b·n = ' + fN(thm, 9)], ['selisih', eT(Math.abs(I - thm))], ['max |dω|', eT(dmax) + ' (beda pusat): tertutup'],
        ['kelas [ω]', '(a, b) = (' + fN(par.a, 2) + ', ' + fN(par.b, 2) + ') ∈ H¹_dR(T²) = ℝ²; bagian c·df tidak terlihat oleh periode'],
        ['eksak?', par.a === 0 && par.b === 0 ? badge('ok') + ' ya: kedua periode nol, ω = c·df' : 'tidak: periode tak nol (de Rham)'], ['goyangan', 'mengubah lintasan, bukan kelas homologi; integral tetap'],
        ['status', '<span class="st st-num">numerik</span> integral; <span class="st st-el">teorema</span> rumus periode']]);
      return;
    }
    V = view(c.W, c.H, -2.4, 2.4, -2.4, 2.4, 12);
    seg2(x, V.X(-2.4), V.Y(0), V.X(2.4), V.Y(0), AL(P.ink, 0.12), 1); seg2(x, V.X(0), V.Y(-2.4), V.X(0), V.Y(2.4), AL(P.ink, 0.12), 1);
    const cx = par.cx, cy = par.cy, r = par.r, loop = s => [cx + r * Math.cos(TAU * s), cy + r * Math.sin(TAU * s)];
    const form = mode === 'tusuk' ? (p => { const q = p[0] * p[0] + p[1] * p[1]; return [-par.a * p[1] / q + par.e * p[1], par.a * p[0] / q + par.e * p[0]]; }) : (p => [0, p[0]]);
    field(x, form, -2.2, 2.2, -2.2, 2.2, 14, mode === 'tusuk' ? (p => Math.hypot(p[0], p[1]) < 0.25) : null);
    x.beginPath(); x.arc(V.X(cx), V.Y(cy), r * V.s, 0, TAU); x.strokeStyle = P.blue; x.lineWidth = 2.6; x.stroke(); if (mode === 'tak') { x.fillStyle = AL(P.blue, 0.1); x.fill(); }
    arrow(x, V.X(cx + r), V.Y(cy - 0.01), V.X(cx + r), V.Y(cy + 0.25), P.blue, 2.6, 10); dot(x, V.X(cx), V.Y(cy), 4, P.blue);
    $('#dr-lab', el).textContent = 'seret untuk memindah loop';
    if (mode === 'tusuk') {
      dot(x, V.X(0), V.Y(0), 6, P.bg, P.red); dot(x, V.X(0), V.Y(0), 2.5, P.red);
      const d0 = Math.hypot(cx, cy), touches = Math.abs(d0 - r) < 0.02, w = d0 < r ? 1 : 0;
      let dmax = 0; for (let i = 0; i < 11; i++) for (let j = 0; j < 11; j++) { const p = [-2 + 4 * i / 10 + 0.013, -2 + 4 * j / 10 + 0.017]; if (Math.hypot(p[0], p[1]) > 0.3) dmax = Math.max(dmax, Math.abs(TP.curlForm(form, p))); }
      if (touches) { ro.innerHTML = kv([['loop', badge('no') + ' terlalu dekat dengan 0 (jarak ' + fN(Math.abs(d0 - r), 3) + '); geser loop'], ['max |dω|', eT(dmax) + ': tertutup di ℝ²∖{0}']]); return; }
      const I = TP.lineIntegral(form, loop), thm = TAU * par.a * w;
      ro.innerHTML = kv([['∮ω numerik', fN(I, 9)], ['teorema', '2π·a·w = ' + fN(thm, 9) + ' (w = ' + w + ')'], ['selisih', eT(Math.abs(I - thm))], ['max |dω|', eT(dmax) + ' (beda pusat, |p| > 0,3): tertutup'],
        ['eksak?', par.a === 0 ? badge('ok') + ' ya: ω = d(e·xy)' : 'tidak: ∮ ≠ 0 pada loop yang mengelilingi 0' + (w ? '' : '; loop ini tidak mengelilinginya, jadi integralnya 0 walaupun ω tak eksak')],
        ['kelas [ω]', 'a·[dθ], dengan H¹_dR(ℝ²∖{0}) = ℝ'], ['lemma Poincaré', 'di bidang dibelah sinar (berbentuk bintang) dθ = d(arg) eksak: kegagalannya global'],
        ['status', '<span class="st st-num">numerik</span> integral; <span class="st st-el">teorema</span> Stokes dan de Rham']]);
    } else {
      const I = TP.lineIntegral(form, loop), thm = Math.PI * r * r;
      ro.innerHTML = kv([['∮ x dy numerik', fN(I, 9)], ['Stokes', '∬ dx∧dy = luas = πr² = ' + fN(thm, 9)], ['selisih', eT(Math.abs(I - thm))], ['dω', 'dx∧dy ≠ 0: tidak tertutup, maka tidak eksak'],
        ['pelajaran', 'semua lingkaran di ℝ² homotopik, tetapi integral berubah dengan r: kebebasan dari lintasan butuh dω = 0'], ['status', '<span class="st st-num">numerik</span>; rumus <span class="st st-el">teorema</span> Stokes']]);
    }
  }
  return draw;
});
