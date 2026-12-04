/* 4.3 Ruang liput: angkatan lintasan, lembar, subgrup p_*π₁(E) */
widget('tp-cover', el => {
  const cv = $('#cv-cv', el), ro = $('#cv-ro', el), box = $('#cv-par', el);
  let mode = 'R', par;
  const INT = v => String(v).replace('-', '−');
  const DEFS = {
    R: [{ k: 'w', l: 'lilitan w', min: -3, max: 3, step: 1, v: 2, f: INT }, { k: 'k', l: 'lembar awal k', min: -2, max: 2, step: 1, v: 0, f: INT }, { k: 'amp', l: 'goyangan', min: 0, max: 1, step: 0.05, v: 0.4 }, { k: 'u', l: 'kemajuan u', min: 0, max: 1, step: 0.01, v: 1 }],
    n: [{ k: 'n', l: 'derajat n', min: 1, max: 5, step: 1, v: 3, f: INT }, { k: 'w', l: 'lilitan w', min: -4, max: 4, step: 1, v: 1, f: INT }, { k: 'k', l: 'lembar awal k', min: 0, max: 4, step: 1, v: 0, f: INT }, { k: 'u', l: 'kemajuan u', min: 0, max: 1, step: 0.01, v: 1 }],
    L: [{ k: 'a', l: 'e₁ = (a, ·)', min: -3, max: 3, step: 1, v: 2, f: INT }, { k: 'c', l: 'e₁ = (·, c)', min: -3, max: 3, step: 1, v: 0, f: INT }, { k: 'b', l: 'e₂ = (b, ·)', min: -3, max: 3, step: 1, v: 1, f: INT }, { k: 'd', l: 'e₂ = (·, d)', min: -3, max: 3, step: 1, v: 2, f: INT },
      { k: 'm', l: 'kelas m', min: -3, max: 3, step: 1, v: 2, f: INT }, { k: 'q', l: 'kelas n', min: -3, max: 3, step: 1, v: 1, f: INT }, { k: 'u', l: 'kemajuan u', min: 0, max: 1, step: 0.01, v: 1 }],
    bukan: [{ k: 'al', l: 'titik basis x = e^{2πiα}, α', min: 0, max: 0.99, step: 0.01, v: 0.25 }]
  };
  const mk = () => { par = rngUI(box, DEFS[mode], () => draw()); };
  segBtns($('#cv-m', el), [['R', 'ℝ → S¹ (universal)'], ['n', 'S¹ → S¹, z ↦ zⁿ'], ['L', 'ℝ²/L → T²'], ['bukan', '(0,3) → S¹: bukan liputan']], mode, v => { mode = v; mk(); draw(); });
  mk();
  const S3 = scene3(cv, { redraw: () => draw(), R: 2.3, pitch: 0.35, yaw: 0.6 });
  const ZB = -2.0;
  function draw() {
    if (mode === 'L') return drawL();
    $('#cv-lab', el).textContent = 'seret untuk memutar · loop dasar digeser radial agar terlihat';
    const S = S3.begin(), base = []; for (let j = 0; j <= 96; j++) { const a = TAU * j / 96; base.push([Math.cos(a), Math.sin(a), ZB]); } S.curve(base, AL(P.ink, 0.35), 1.6);
    if (mode === 'bukan') {
      const al = par.al, hel = []; for (let j = 1; j < 300; j++) { const t = 3 * j / 300; hel.push([Math.cos(TAU * t), Math.sin(TAU * t), 0.4 * (t - 1.5)]); } S.curve(hel, P.mut, 2.2);
      [0, 3].forEach(t => S.dot([Math.cos(TAU * t), Math.sin(TAU * t), 0.4 * (t - 1.5)], P.red, 4.5, t ? 't → 3 (tak termasuk)' : 't → 0 (tak termasuk)'));
      const fib = [0, 1, 2].map(j => j + al).filter(t => t > 0 && t < 3);
      fib.forEach(t => { const q = [Math.cos(TAU * t), Math.sin(TAU * t), 0.4 * (t - 1.5)]; S.dot(q, P.yel, 5); S.curve([q, [q[0], q[1], ZB]], AL(P.ink, 0.3), 1, [3, 4]); });
      S.dot([Math.cos(TAU * al), Math.sin(TAU * al), ZB], P.ink, 5, 'x'); S.dot([1, 0, ZB], P.red, 4, '1'); S.end();
      ro.innerHTML = kv([['serat p⁻¹(x)', fib.length + ' titik' + (al === 0 ? ' (x = 1: ujung t = 0 dan t = 3 tidak termasuk)' : '')], ['banyak serat', '3 untuk x ≠ 1, tetapi 2 untuk x = 1: tidak konstan'],
        ['terliput rata di 1?', badge('no') + ' setiap lingkungan U ∋ 1 punya prapeta berisi potongan setengah-buka (0, ε) dan (3 − ε, 3) yang tidak dipetakan homeomorfik ke U'],
        ['homeomorfisme lokal?', badge('ok') + ' ya, di setiap titik (0,3)'], ['kesimpulan', 'bukan peta liput; angkatan lintasan bisa gagal: loop yang melewati 1 mungkin "jatuh" dari ujung'], ['status', '<span class="st st-inv">eksak</span> hitungan serat']]);
      return;
    }
    const n = mode === 'n' ? par.n : 0, w = par.w, k = mode === 'n' ? par.k % par.n : par.k, amp = mode === 'R' ? par.amp : 0.35, u = par.u, N = 240;
    const th = []; for (let i = 0; i <= N; i++) { const s = i / N; th.push(TAU * w * s + amp * 2.2 * Math.sin(TAU * s)); }
    const M = Math.round(u * N), bl = [];
    for (let i = 0; i <= M; i++) { const r = 1.07 + 0.12 * i / N; bl.push([r * Math.cos(th[i]), r * Math.sin(th[i]), ZB]); }
    S.curve(bl, P.ink, 2.4); S.dot(bl[bl.length - 1], P.ink, 4.5); S.dot([1, 0, ZB], P.yel, 4.5, 'x₀');
    let rows;
    if (mode === 'R') {
      const t = TP.liftCircle(th, k), lo = Math.min(k, k + w) - 1.3, hi = Math.max(k, k + w) + 1.3, Z = s => 0.3 * (s - (lo + hi) / 2), hel = [];
      for (let j = 0; j <= 400; j++) { const s = lo + (hi - lo) * j / 400; hel.push([Math.cos(TAU * s), Math.sin(TAU * s), Z(s)]); } S.curve(hel, AL(P.mut, 0.9), 1.6);
      for (let j = Math.ceil(lo); j <= Math.floor(hi); j++) S.dot([1, 0, Z(j)], P.yel, 4, String(j).replace('-', '−'));
      const lift = []; for (let i = 0; i <= M; i++) lift.push([Math.cos(th[i]), Math.sin(th[i]), Z(t[i])]); S.curve(lift, P.blue, 3.2, null, 0.1);
      const e = lift[lift.length - 1]; S.dot(e, P.blue, 5); S.curve([e, bl[bl.length - 1]], AL(P.ink, 0.35), 1, [3, 4]); S.end();
      const end = t[N];
      rows = [['serat di atas x₀', 'ℤ ⊂ ℝ (titik kuning)'], ['angkatan', 'mulai di ' + INT(k) + ', berakhir di ' + fN(end, 6) + (u < 1 ? ' (u = 1)' : '')], ['lembar akhir − awal', INT(Math.round(end - k)) + ' = w'],
        ['tertutup?', w === 0 ? 'ya: w = 0, loop kontraktibel' : 'tidak: angkatan berpindah ' + Math.abs(w) + ' lembar'], ['p_*π₁(ℝ)', '0 (ℝ terhubung sederhana); indeks ∞ = banyak lembar'],
        ['grup dek', 'ℤ, translasi t ↦ t + j; ini isomorfisme ℤ ≅ π₁(S¹)'], ['status', '<span class="st st-inv">eksak</span> lembar akhir = w adalah bilangan bulat; goyangan tidak mengubahnya']];
    } else {
      const Ep = psi => [(1 + 0.32 * Math.cos(psi)) * Math.cos(n * psi), (1 + 0.32 * Math.cos(psi)) * Math.sin(n * psi), 0.5 + 0.45 * Math.sin(psi)], cur = [];
      for (let j = 0; j <= 360; j++) cur.push(Ep(TAU * j / 360)); S.curve(cur, AL(P.mut, 0.9), 1.6);
      for (let j = 0; j < n; j++) S.dot(Ep(TAU * j / n), P.yel, 4, String(j));
      const lift = []; for (let i = 0; i <= M; i++) lift.push(Ep((th[i] + TAU * k) / n)); S.curve(lift, P.blue, 3.2, null, 0.1);
      const e = lift[lift.length - 1]; S.dot(e, P.blue, 5); S.curve([e, bl[bl.length - 1]], AL(P.ink, 0.35), 1, [3, 4]); S.end();
      const endSheet = (((k + w) % n) + n) % n;
      rows = [['liputan', 'S¹ → S¹, z ↦ z' + String(n).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]) + ', ' + n + ' lembar'], ['angkatan', 'dari lembar ' + k + ' ke lembar ' + endSheet + ' = (k + w) mod n'],
        ['tertutup?', w % n === 0 ? badge('ok') + ' ya, karena n | w: [γ] ∈ p_*π₁(E)' : badge('no') + ' tidak, karena ' + n + ' tidak membagi ' + INT(w)], ['p_*π₁(E)', n + 'ℤ ⊂ ℤ, indeks ' + n + ' = banyak lembar'],
        ['grup dek', 'ℤ/' + n + ' (rotasi 2π/' + n + '); liputan normal karena ℤ abelian'], ['status', '<span class="st st-inv">eksak</span> aritmetika w mod n']];
    }
    ro.innerHTML = kv(rows);
  }
  function drawL() {
    $('#cv-lab', el).textContent = 'ℝ² = liputan universal T²; kuning: kisi L';
    const c = ctx(cv), x = c.x, L = [[par.a, par.b], [par.c, par.d]], v = [par.m, par.q], u = par.u, r = TP.inLattice(L, v);
    const xs = [0, par.a, par.b, par.a + par.b, v[0]], ys = [0, par.c, par.d, par.c + par.d, v[1]];
    const V = view(c.W, c.H, Math.min.apply(null, xs) - 1.2, Math.max.apply(null, xs) + 1.2, Math.min.apply(null, ys) - 1.2, Math.max.apply(null, ys) + 1.2, 14);
    const X0 = Math.floor(V.ix(0)), X1 = Math.ceil(V.ix(c.W)), Y0 = Math.floor(V.iy(c.H)), Y1 = Math.ceil(V.iy(0));
    for (let i = X0; i <= X1; i++) seg2(x, V.X(i), 0, V.X(i), c.H, AL(P.ink, 0.1), 1);
    for (let j = Y0; j <= Y1; j++) seg2(x, 0, V.Y(j), c.W, V.Y(j), AL(P.ink, 0.1), 1);
    if (r.index) { const q = [[0, 0], [par.a, par.c], [par.a + par.b, par.c + par.d], [par.b, par.d]]; x.beginPath(); q.forEach((p, i) => (i ? x.lineTo(V.X(p[0]), V.Y(p[1])) : x.moveTo(V.X(p[0]), V.Y(p[1])))); x.closePath(); x.fillStyle = AL(P.mut, 0.22); x.fill(); x.strokeStyle = AL(P.ink, 0.5); x.lineWidth = 1; x.stroke(); }
    for (let i = X0; i <= X1; i++) for (let j = Y0; j <= Y1; j++) { const inL = r.index && TP.inLattice(L, [i, j]).member; dot(x, V.X(i), V.Y(j), inL ? 5.5 : 2.2, inL ? P.yel : AL(P.ink, 0.5), inL ? P.ink : null); }
    arrow(x, V.X(0), V.Y(0), V.X(par.a), V.Y(par.c), AL(P.ink, 0.7), 1.6, 8); arrow(x, V.X(0), V.Y(0), V.X(par.b), V.Y(par.d), AL(P.ink, 0.7), 1.6, 8);
    lbl(x, 'e₁', V.X(par.a) + 6, V.Y(par.c) - 8, P.ink); lbl(x, 'e₂', V.X(par.b) + 6, V.Y(par.d) - 8, P.ink);
    if (v[0] || v[1]) arrow(x, V.X(0), V.Y(0), V.X(u * v[0]), V.Y(u * v[1]), P.blue, 3, 11);
    dot(x, V.X(v[0]), V.Y(v[1]), 8, null, r.member ? P.ink : P.red);
    if (!r.index) { ro.innerHTML = kv([['L', 'det = 0: L berpangkat < 2'], ['akibat', 'ℝ²/L adalah silinder atau ℝ², liputan T² dengan lembar tak hingga; widget ini menangani |det L| > 0'], ['status', '<span class="st st-inv">eksak</span>']]); return; }
    const d = TP.snf(L).map(Math.abs).filter(z => z > 1);
    ro.innerHTML = kv([['L', 'dibangkitkan e₁ = (' + INT(par.a) + ', ' + INT(par.c) + '), e₂ = (' + INT(par.b) + ', ' + INT(par.d) + ')'], ['lembar', '|det L| = ' + r.index + ' = indeks [ℤ² : L]'],
      ['grup dek', 'ℤ²/L ≅ ' + (d.length ? d.map(z => 'ℤ/' + z).join(' ⊕ ') : '0 (L = ℤ², liputan trivial)') + ' (bentuk normal Smith)'],
      ['(m, n) dalam basis L', '(' + fN(r.coords[0], 4) + ', ' + fN(r.coords[1], 4) + ')'],
      ['angkatan tertutup?', r.member ? badge('ok') + ' ya: (m, n) ∈ L, loop terangkat menjadi loop di ℝ²/L' : badge('no') + ' tidak: (m, n) ∉ L, angkatan berakhir di titik lain serat'],
      ['p_*π₁(ℝ²/L)', 'L ⊂ ℤ² = π₁(T²); normal karena ℤ² abelian'], ['status', '<span class="st st-inv">eksak</span> keanggotaan kisi dengan aritmetika bilangan bulat']]);
  }
  return draw;
});
