/* 5.3 Teori representasi: reduksi, tabel karakter, hasil kali tensor, pengantar grup kuantum */
const REPG = { S3: 'S₃', D4: 'D₄', D5: 'D₅', Q8: 'Q₈', A4: 'A₄', S4: 'S₄', Z3Z4: 'ℤ₃⋊ℤ₄', Z7Z3: 'ℤ₇⋊ℤ₃', O: 'O', A5: 'A₅' };
const REPC = {};
function repGroup(id) {
  if (REPC[id]) return REPC[id];
  const G = id === 'D4' ? SY.Dn(4) : id === 'D5' ? SY.Dn(5) : SY.build(id), T = SY.charTable(G);
  return (REPC[id] = { G: G, T: T, irr: T.irr });
}
/* basis kolom dari matriks kompleks lewat Gram–Schmidt (untuk bayangan proyektor) */
function colBasis(A, tol) {
  const n = A.r.length, out = [];
  for (let j = 0; j < n; j++) {
    let v = A.r.map((r, i) => [r[j], A.i[i][j]]);
    out.forEach(u => { let s = [0, 0]; for (let i = 0; i < n; i++) { s[0] += u[i][0] * v[i][0] + u[i][1] * v[i][1]; s[1] += u[i][0] * v[i][1] - u[i][1] * v[i][0]; } v = v.map((z, i) => [z[0] - (s[0] * u[i][0] - s[1] * u[i][1]), z[1] - (s[0] * u[i][1] + s[1] * u[i][0])]); });
    const nr = Math.sqrt(v.reduce((s, z) => s + z[0] * z[0] + z[1] * z[1], 0)); if (nr > (tol || 1e-8)) out.push(v.map(z => [z[0] / nr, z[1] / nr]));
  }
  return out;
}
const randCM = (r, c, R) => ({ r: [...Array(r)].map(() => [...Array(c)].map(() => 2 * R() - 1)), i: [...Array(r)].map(() => [...Array(c)].map(() => 2 * R() - 1)) });
const zcol = (z, s) => { const m = Math.hypot(z[0], z[1]); if (m < 1e-9) return P.panel; const a = Math.atan2(z[1], z[0]) * 180 / Math.PI; return 'hsl(' + Math.round((a + 360) % 360) + ',58%,' + Math.round(88 - 40 * Math.min(1, m / (s || 1))) + '%)'; };
function heatC(x, M, ox, oy, sz, blocks) {
  const n = M.r.length, cs = sz / n, s = Math.max(1e-9, ...M.r.flatMap((r, i) => r.map((v, j) => Math.hypot(v, M.i[i][j]))));
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = zcol([M.r[i][j], M.i[i][j]], s); x.fillRect(ox + j * cs, oy + i * cs, Math.ceil(cs) - (n < 16 ? 1 : 0), Math.ceil(cs) - (n < 16 ? 1 : 0)); }
  x.strokeStyle = AL(P.ink, 0.4); x.lineWidth = 1; x.strokeRect(ox, oy, sz, sz);
  if (blocks) { let o = 0; blocks.forEach((b, k) => { x.strokeStyle = hueOf(k, blocks.length); x.lineWidth = 2.2; x.strokeRect(ox + o * cs + 1, oy + o * cs + 1, b * cs - 2, b * cs - 2); o += b; }); }
}

widget('sy-rep', el => {
  const cv = $('#rp-cv', el), ro = $('#rp-ro', el), sr = $('#rp-r', el), se = $('#rp-e', el);
  let gid = 'S3', view3 = 'blok', D, reps;
  const S3d = scene3(cv, { redraw: () => draw(), R: 1.8, pitch: 0.35, yaw: 0.7 });
  segBtns($('#rp-g', el), Object.keys(REPG).map(k => [k, REPG[k]]), gid, v => { gid = v; load(); });
  segBtns($('#rp-v', el), [['blok', 'matriks: asal | blok'], ['orbit', 'orbit 3D']], view3, v => { view3 = v; draw(); });
  sr.addEventListener('change', () => draw()); se.addEventListener('change', () => draw());
  function load() {
    D = repGroup(gid); const G = D.G; reps = D.irr.map(r => r);
    const pa = SY.permAction(G); if (pa.pts.length > 1) reps.push(SY.permRep(pa.act, 'permutasi pada ' + pa.pts.length + ' titik'));
    if (G.n <= 24) reps.push(SY.regularRep(G));
    const big = D.irr.find(r => r.dim >= 2 && r.dim <= 4); if (big) reps.push(SY.tensor(big, big));
    sr.innerHTML = reps.map((r, k) => '<option value="' + k + '">' + esc(r.name) + ' (dim ' + r.dim + ')</option>').join('');
    sr.value = String(reps.length > D.irr.length ? D.irr.length : 0);
    se.innerHTML = G.names.map((s, i) => '<option value="' + i + '">' + esc(s) + '</option>').join(''); se.value = String(G.gens[G.gens.length - 1]);
    draw();
  }
  function draw() {
    if (!D) return;
    const G = D.G, R = reps[+sr.value], g = +se.value, d = R.dim, hom = SY.checkRep(G, R), dec = SY.decompose(G, R, D.irr), ch = SY.char(R);
    const parts = dec.map((q, k) => ({ q: q, k: k })).filter(o => Math.round(o.q.m) > 0), Bs = [], blocks = [];
    parts.forEach(o => { const Pm = SY.projector(G, R, D.irr[o.k]), cb = colBasis(Pm); Bs.push(...cb); blocks.push(cb.length); o.rank = cb.length; o.P = Pm; });
    const B = { r: [...Array(d)].map((_, i) => Bs.map(v => v[i][0])), i: [...Array(d)].map((_, i) => Bs.map(v => v[i][1])) }, ok3 = Bs.length === d;
    const Mg = R.M[g], Mb = ok3 ? SY.cmul(SY.cmul(SY.cinv(B), Mg), B) : null;
    let off = 0; if (Mb) { let o = 0; blocks.forEach(b => { for (let i = 0; i < d; i++) for (let j = 0; j < d; j++) { const inI = i >= o && i < o + b, inJ = j >= o && j < o + b; if (inI !== inJ) off = Math.max(off, Math.hypot(Mb.r[i][j], Mb.i[i][j])); } o += b; }); off = Math.max(off, 0); }
    const real3 = d === 3 && R.M.every(M => SY.isReal(M));
    if (view3 === 'orbit' && real3) {
      const S = S3d.begin(), v0 = [0.9, 0.35, -0.2], img = R.M.map(M => [0, 1, 2].map(i => M.r[i][0] * v0[0] + M.r[i][1] * v0[1] + M.r[i][2] * v0[2]));
      [[1, 0, 0], [0, 1, 0], [0, 0, 1]].forEach(e => S.arrow([0, 0, 0], e.map(t => t * 0.5), AL(P.ink, 0.25), 1.1));
      parts.forEach((o, k) => { const cb = colBasis(o.P).map(v => v.map(z => z[0])), col = hueOf(k, parts.length);
        if (cb.length === 1) S.curve([cb[0].map(t => -1.4 * t), cb[0].map(t => 1.4 * t)], col, 2.2);
        else if (cb.length === 2) { const ring = [...Array(41).keys()].map(t => { const a = TAU * t / 40; return [0, 1, 2].map(i => 1.25 * (Math.cos(a) * cb[0][i] + Math.sin(a) * cb[1][i])); }); S.poly(ring, col, 0.12); } });
      img.forEach((p, k) => S.dot(p, k === g ? P.yel : P.blue, k === g ? 6 : 4, k === g ? G.names[g] + '·v' : null));
      S.dot(v0, P.ink, 4.5, 'v'); S.end();
      $('#rp-lab', el).textContent = 'orbit {ρ(g)v}; garis dan bidang berwarna: subruang invarian dari proyektor';
    } else {
      const c = ctx(cv), x = c.x, sz = Math.min((c.W - 40) / 2, c.H - 70), oy = 54;
      heatC(x, Mg, 12, oy, sz); if (Mb) heatC(x, Mb, c.W - sz - 12, oy, sz, blocks);
      lbl(x, 'ρ(' + G.names[g] + '), basis asal', 12, oy - 10, P.ink, 'left', 11); lbl(x, 'basis tersesuaikan', c.W - sz - 12, oy - 10, P.ink, 'left', 11);
      $('#rp-lab', el).textContent = view3 === 'orbit' ? 'orbit 3D hanya untuk representasi real berdimensi 3' : 'warna: fase entri, gelap = besar; kotak berwarna: komponen isotipik';
    }
    /* uji lemma Schur dengan T acak */
    const Rn = SY.rng(5), W = D.irr.find(r => r.dim >= 2) || D.irr[0], T = randCM(W.dim, d, Rn), Sav = SY.schurAverage(G, R, W, T);
    let inter = 0; for (let h = 0; h < G.n; h++) inter = Math.max(inter, SY.cdist(SY.cmul(W.M[h], Sav), SY.cmul(Sav, R.M[h])));
    const mW = Math.round(dec[D.irr.indexOf(W)].m), nS = SY.cnorm(Sav);
    let schurSelf = ''; if (D.irr.indexOf(R) >= 0) { const T2 = randCM(d, d, Rn), S2 = SY.schurAverage(G, R, R, T2), lam = SY.csc(SY.ceye(d), [SY.ctr(T2)[0] / d, SY.ctr(T2)[1] / d]); schurSelf = '‖T̄ − (tr T/d)·I‖ = ' + eT(SY.cdist(S2, lam)) + ' ' + ok(SY.cdist(S2, lam) < 1e-9); }
    const chRow = D.T.cls.map(cl => SY.fmtC(ch[cl[0]])).join(', ');
    const rows = [['ρ', esc(R.name) + ', dim ' + d], ['homomorfisme', 'max ‖ρ(ab) − ρ(a)ρ(b)‖ = ' + eT(hom) + ' atas ' + G.n * G.n + ' pasangan ' + ok(hom < 1e-9)],
      ['karakter per kelas', chRow], ['uraian', parts.map(o => (Math.round(o.q.m) > 1 ? Math.round(o.q.m) + '·' : '') + esc(o.q.name)).join(' ⊕ ') + ' <small>(galat pembulatan ' + eT(Math.max(...dec.map(q => q.err))) + ')</small>'],
      ['dimensi', parts.map(o => Math.round(o.q.m) + '×' + o.q.dim).join(' + ') + ' = ' + d], ['rank proyektor', parts.map(o => esc(o.q.name) + ': ' + o.rank).join(' · ')],
      ['tak tereduksi?', parts.length === 1 && Math.round(parts[0].q.m) === 1 ? 'ya (⟨χ, χ⟩ = 1)' : 'tidak (⟨χ, χ⟩ = ' + fN(SY.inner(G, ch, ch)[0], 4) + ')'],
      ['blok diagonal', Mb ? 'entri di luar blok ≤ ' + eT(off) + ' ' + ok(off < 1e-8) : '—'],
      ['Schur, ke ' + esc(W.name), 'T̄ intertwiner: ' + eT(inter) + ' ' + ok(inter < 1e-9) + '; ‖T̄‖ = ' + fN(nS, 4) + (mW === 0 ? ' (≈ 0 karena ' + esc(W.name) + ' tidak muncul di ρ)' : ' (boleh ≠ 0: ruang intertwiner berdimensi ' + mW + ')')]];
    if (schurSelf) rows.push(['Schur, ke dirinya', schurSelf]);
    if (R.name.indexOf('reguler') >= 0) rows.push(['catatan', 'blok isotipik irrep berdimensi d berukuran d²: d salinan yang sama, dan pemecahannya lebih lanjut tidak kanonik']);
    rows.push(['status', STS.eks + ' tabel hingga (floating point dibulatkan; sisa ditampilkan)' + (view3 === 'orbit' ? '; orbit ' + STS.vis : '')]);
    ro.innerHTML = kv(rows);
  }
  load();
  return draw;
});

widget('sy-char', el => {
  const cv = $('#ch-cv', el), ro = $('#ch-ro', el), tab = $('#ch-tab', el), sh = $('#ch-h', el);
  let gid = 'S4', D;
  const par = rngUI($('#ch-par', el), [{ k: 'j', l: 'indeks j', min: 0, max: 6, step: 1, v: 1, f: v => String(v) }], () => draw());
  segBtns($('#ch-g', el), Object.keys(REPG).map(k => [k, REPG[k]]), gid, v => { gid = v; load(); });
  sh.addEventListener('change', () => draw());
  function load() {
    D = repGroup(gid); const G = D.G, T = D.T;
    tab.innerHTML = '<table class="ctab"><tr><th>kelas</th>' + T.cls.map(cl => '<th>' + esc(G.names[cl[0]]) + '</th>').join('') + '</tr><tr><th>|C|</th>' + T.sizes.map(s => '<td>' + s + '</td>').join('') + '</tr><tr><th>orde</th>' + T.cls.map(cl => '<td>' + SY.orderOf(G, cl[0]) + '</td>').join('') + '</tr>'
      + T.irr.map((r, i) => '<tr><th>' + esc(r.name) + '</th>' + T.rows[i].map(z => '<td>' + SY.fmtC(z) + '</td>').join('') + '</tr>').join('') + '</table>';
    sh.innerHTML = T.cls.filter(cl => cl[0] !== 0).map(cl => '<option value="' + cl[0] + '">' + esc(G.names[cl[0]]) + ' (orde ' + SY.orderOf(G, cl[0]) + ')</option>').join('');
    draw();
  }
  function draw() {
    if (!D) return;
    const G = D.G, T = D.T, k = T.irr.length, c = ctx(cv), x = c.x, sz = Math.min((c.W - 40) / 2, c.H - 50), oy = 34;
    const gram = T.irr.map((_, i) => T.irr.map((__, j) => { let s = [0, 0]; T.cls.forEach((cl, a) => { const u = T.rows[i][a], v = T.rows[j][a]; s[0] += T.sizes[a] * (u[0] * v[0] + u[1] * v[1]); s[1] += T.sizes[a] * (u[0] * v[1] - u[1] * v[0]); }); return [s[0] / G.n, s[1] / G.n]; }));
    const colG = T.cls.map((_, a) => T.cls.map((__, b) => { let s = [0, 0]; for (let i = 0; i < k; i++) { const u = T.rows[i][a], v = T.rows[i][b]; s[0] += u[0] * v[0] + u[1] * v[1]; s[1] += u[0] * v[1] - u[1] * v[0]; } const zc = G.n / T.sizes[a]; return [s[0] / zc, s[1] / zc]; }));
    const toM = A => ({ r: A.map(r => r.map(z => z[0])), i: A.map(r => r.map(z => z[1])) });
    heatC(x, toM(gram), 12, oy, sz); heatC(x, toM(colG), c.W - sz - 12, oy, sz);
    /* induksi dari ⟨g⟩ */
    const g = +sh.value || G.gens[0], H = SY.genSub(G, [g]), m = H.length, j = par.j % m, pw = []; let y = 0; for (let t = 0; t < m; t++) { pw.push(y); y = SY.mulI(G, y, g); }
    const chiH = H.map(h => { const t = pw.indexOf(h), a = TAU * j * t / m; return [Math.cos(a), Math.sin(a)]; }), Hs = pw.slice(), chiHs = pw.map((_, t) => { const a = TAU * j * t / m; return [Math.cos(a), Math.sin(a)]; });
    const ind = SY.induceChar(G, Hs, chiHs), decI = T.irr.map(r => SY.inner(G, SY.char(r), ind));
    const frob = T.irr.map(r => { const ch = SY.char(r); let s = [0, 0]; Hs.forEach((h, t) => { const a = chiHs[t], b = ch[h]; s[0] += a[0] * b[0] + a[1] * b[1]; s[1] += a[0] * b[1] - a[1] * b[0]; }); return [s[0] / m, s[1] / m]; });
    const fErr = Math.max(...decI.map((z, i) => Math.hypot(z[0] - frob[i][0], z[1] - frob[i][1]))), dims = T.irr.map(r => r.dim);
    const rows = [['grup', esc(G.name) + ', |G| = ' + G.n + ', ' + T.cls.length + ' kelas, ' + k + ' irrep'], ['banyak irrep = banyak kelas', ok(k === T.cls.length) + (T.complete ? '' : ' katalog irrep belum lengkap')],
      ['Σ d²', dims.map(d0 => d0 + '²').join(' + ') + ' = ' + T.sumd2 + ' ' + ok(T.sumd2 === G.n)], ['d | |G|', ok(T.divides)], ['ortogonalitas baris', eT(T.rowOrth) + ' ' + ok(T.rowOrth < 1e-9)], ['ortogonalitas kolom', eT(T.colOrth) + ' ' + ok(T.colOrth < 1e-9)],
      ['H = ⟨' + esc(G.names[g]) + '⟩', 'orde ' + m + ', χ_j(gᵗ) = e^{2πi·' + j + 't/' + m + '}' + (par.j >= m ? ' (j dibaca mod ' + m + ')' : '')],
      ['Ind χ per kelas', T.cls.map(cl => SY.fmtC(ind[cl[0]])).join(', ') + ' (dim ' + fN(ind[0][0], 0) + ' = [G:H])'],
      ['uraian Ind χ', decI.map((z, i) => (Math.round(z[0]) ? (Math.round(z[0]) > 1 ? Math.round(z[0]) + '·' : '') + esc(T.irr[i].name) : null)).filter(Boolean).join(' ⊕ ')],
      ['Frobenius', '⟨Ind χ, ψ⟩_G − ⟨χ, Res ψ⟩_H: maks ' + eT(fErr) + ' ' + ok(fErr < 1e-9)],
      ['batas', 'tabel karakter berhingga dan teorema di atas khusus grup hingga; grup Lie kompak punya tak hingga banyak irrep (Peter–Weyl), grup tak kompak tidak punya teori sejenis untuk representasi uniter berdimensi hingga'],
      ['status', STS.eks + ' untuk grup ini; ' + STS.thm + ' yang diperiksa berlaku untuk grup hingga']];
    ro.innerHTML = kv(rows);
  }
  load();
  return draw;
});

widget('sy-tensorrep', el => {
  const cv = $('#tr-cv', el), ro = $('#tr-ro', el), sa = $('#tr-a', el), sb = $('#tr-b', el), fin = $('#tr-fin', el), box = $('#tr-par', el);
  let mode = 'spin', gid = 'S4', D, par;
  const mkPar = () => { par = mode === 'spin' ? rngUI(box, [{ k: 'a', l: '2j₁', min: 0, max: 6, step: 1, v: 2, f: v => (v % 2 ? v + '/2' : String(v / 2)) }, { k: 'b', l: '2j₂', min: 0, max: 6, step: 1, v: 1, f: v => (v % 2 ? v + '/2' : String(v / 2)) }], () => draw()) : (box.innerHTML = '', {}); };
  segBtns($('#tr-m', el), [['spin', 'spin SU(2)'], ['hingga', 'grup hingga']], mode, v => { mode = v; fin.hidden = mode !== 'hingga'; mkPar(); load(); });
  segBtns($('#tr-g', el), Object.keys(REPG).map(k => [k, REPG[k]]), gid, v => { gid = v; load(); });
  sa.addEventListener('change', () => draw()); sb.addEventListener('change', () => draw());
  function load() {
    if (mode === 'hingga') { D = repGroup(gid); const o = D.irr.map((r, k) => '<option value="' + k + '">' + esc(r.name) + ' (' + r.dim + ')</option>').join(''); sa.innerHTML = o; sb.innerHTML = o; const big = D.irr.findIndex(r => r.dim >= 2); sa.value = String(Math.max(0, big)); sb.value = String(Math.max(0, big)); }
    draw();
  }
  const jstr = j2 => (j2 % 2 ? j2 + '/2' : String(j2 / 2));
  function draw() {
    const c = ctx(cv), x = c.x;
    if (mode === 'spin') {
      const a = par.a, b = par.b, Js = SY.cgDecompose(a, b), A = SY.spinJ(a), B = SY.spinJ(b), IA = SY.ceye(A.d), IB = SY.ceye(B.d);
      const Jt = ['Jx', 'Jy', 'Jz'].map(k => SY.cadd(SY.ckron(A[k], IB), SY.ckron(IA, B[k])));
      const J2 = Jt.reduce((S, M) => SY.cadd(S, SY.cmul(M, M)), SY.csc(SY.ceye(A.d * B.d), 0)), ev = DG.symEig(J2.r).vals.slice().sort((p, q) => p - q), imJ = Math.max(...J2.i.flat().map(Math.abs));
      const want = []; Js.forEach(J2v => { for (let k = 0; k <= J2v; k++) want.push(J2v / 2 * (J2v / 2 + 1)); }); want.sort((p, q) => p - q); const eErr = Math.max(...ev.map((v, i) => Math.abs(v - want[i])));
      const Rn = SY.rng(a * 7 + b + 1); let cErr = 0; for (let t = 0; t < 6; t++) { const th = 4 * Math.PI * Rn(); cErr = Math.max(cErr, Math.abs(SY.chiSpin(a, th) * SY.chiSpin(b, th) - Js.reduce((s, J) => s + SY.chiSpin(J, th), 0))); }
      /* diagram bobot: m dari −(j1+j2) sampai j1+j2, ditumpuk per J */
      const mmax = (a + b) / 2, pv = plotView(c.W, c.H, -mmax - 2.4, mmax + 1, -0.5, Js.length + 1.5, 30);
      seg2(x, pv.X(-mmax - 0.8), pv.Y(0), pv.X(mmax + 0.8), pv.Y(0), AL(P.ink, 0.3), 1);
      for (let m2 = -(a + b); m2 <= a + b; m2 += 2) lbl(x, jstr(m2).replace('-', '−'), pv.X(m2 / 2), pv.Y(-0.35), P.mut, 'center', 10);
      Js.forEach((J2v, row) => { const col = hueOf(row, Js.length); for (let m2 = -J2v; m2 <= J2v; m2 += 2) dot(x, pv.X(m2 / 2), pv.Y(row + 1), 7, col, P.ink); lbl(x, 'J = ' + jstr(J2v), pv.X(-mmax - 0.9), pv.Y(row + 1), col, 'right', 11); });
      $('#tr-lab', el).textContent = 'tiap baris: satu V_J dengan bobot m = −J…J; jumlah per kolom = kelipatan bobot m di V_{j₁} ⊗ V_{j₂}';
      ro.innerHTML = kv([['V_{j₁} ⊗ V_{j₂}', 'j₁ = ' + jstr(a) + ', j₂ = ' + jstr(b) + ', dim ' + (a + 1) + ' × ' + (b + 1) + ' = ' + (a + 1) * (b + 1)],
        ['Clebsch–Gordan', Js.map(J => 'V_' + jstr(J)).join(' ⊕ ') + ', dim ' + Js.map(J => J + 1).join(' + ')], ['uji karakter', 'χ_{j₁}χ_{j₂} − Σ χ_J pada 6 sudut acak: ' + eT(cErr) + ' ' + ok(cErr < 1e-9)],
        ['spektrum J²', 'nilai eigen pada ruang tensor vs J(J+1): galat ' + eT(eErr) + ' ' + ok(eErr < 1e-9) + (imJ > 1e-12 ? ' (bagian imajiner ' + eT(imJ) + ')' : '')],
        ['SU(2) vs SO(3)', (a + b) % 2 ? 'j₁ + j₂ setengah bulat: hasilnya representasi SU(2) yang bukan representasi SO(3) (ρ(−I) = −1)' : 'semua J bulat: turun ke representasi SO(3)'],
        ['SO(2)', 'irrep e^{inθ} berdimensi 1; e^{inθ} ⊗ e^{in′θ} = e^{i(n+n′)θ}: muatan bertambah (abelian, tanpa Clebsch–Gordan)'],
        ['konvensi', 'ħ = 1, basis |j, m⟩ dengan J_z diagonal, J± = J_x ± iJ_y; konstanta Clebsch–Gordan sendiri bergantung pada konvensi fase Condon–Shortley'],
        ['status', STS.num + ' Casimir; ' + STS.eks + ' karakter; aturan CG ' + STS.thm]]);
    } else {
      if (!D) return; const G = D.G, R1 = D.irr[+sa.value], R2 = D.irr[+sb.value], tp = SY.tensor(R1, R2), s2 = SY.symAlt(R1, false), a2 = R1.dim >= 2 ? SY.symAlt(R1, true) : null, du = SY.dual(G, R1);
      const items = [['ρ ⊗ σ', tp], ['S²ρ', s2]].concat(a2 ? [['Λ²ρ', a2]] : []).concat([['ρ*', du]]), decs = items.map(it => SY.decompose(G, it[1], D.irr)), homs = items.map(it => SY.checkRep(G, it[1]));
      const n = D.irr.length, bw = (c.W - 120) / n, pv = plotView(c.W, c.H, 0, 1, 0, 1, 22), maxm = Math.max(1, ...decs.flat().map(q => Math.round(q.m)));
      items.forEach((it, r) => { const yy = 30 + r * (c.H - 50) / items.length; lbl(x, it[0], 12, yy + 14, P.ink, 'left', 12); decs[r].forEach((q, k) => { const m = Math.round(q.m); for (let t = 0; t < m; t++) { x.fillStyle = hueOf(k, n); x.fillRect(100 + k * bw + 2, yy + t * (28 / maxm), bw - 4, 26 / maxm); } if (!r) lbl(x, D.irr[k].name, 100 + (k + 0.5) * bw, c.H - 10, P.mut, 'center', 10); }); });
      $('#tr-lab', el).textContent = 'baris: representasi; kolom: irrep; tinggi tumpukan = kelipatan';
      const fmt = dc => dc.filter(q => Math.round(q.m) > 0).map(q => (Math.round(q.m) > 1 ? Math.round(q.m) + '·' : '') + esc(q.name)).join(' ⊕ ');
      ro.innerHTML = kv(items.map((it, r) => [it[0] + ' (dim ' + it[1].dim + ')', fmt(decs[r]) + ' <small>hom ' + eT(homs[r]) + '</small>']).concat([
        ['cek dimensi', 'dim S² + dim Λ² = ' + s2.dim + ' + ' + (a2 ? a2.dim : 0) + ' = ' + R1.dim + '² ' + ok(s2.dim + (a2 ? a2.dim : 0) === R1.dim * R1.dim) + (a2 ? '' : ' (Λ² dari representasi berdimensi 1 adalah ruang nol)')],
        ['ρ ≅ ρ*?', SY.inner(G, SY.char(R1), SY.char(du))[0] > 0.5 ? 'ya: karakter real' : 'tidak: karakter kompleks'], ['trivial ⊂ ρ ⊗ ρ*', 'kelipatan ' + fN(SY.inner(G, SY.char(SY.one(G)), SY.char(SY.tensor(R1, du)))[0], 3) + ' = 1 untuk ρ tak tereduksi (Schur)'],
        ['status', STS.eks + ' lewat karakter, tabel hingga']]));
    }
  }
  mkPar(); fin.hidden = true; load();
  return draw;
});

widget('sy-quantum', el => {
  const cv = $('#qg-cv', el), ro = $('#qg-ro', el);
  const par = rngUI($('#qg-par', el), [{ k: 'q', l: 'q', min: 0.4, max: 2, step: 0.01, v: 1.3 }, { k: 'n', l: 'dim n', min: 2, max: 5, step: 1, v: 3, f: v => String(v) }, { k: 'n2', l: 'dim n′', min: 2, max: 4, step: 1, v: 2, f: v => String(v) }], () => draw());
  const hopf = {}; ['S3', 'Q8'].forEach(id => { hopf[id] = SY.hopfGroupAlgebra(id === 'Q8' ? SY.Q8() : SY.build(id)); });
  function draw() {
    const q = par.q, n = par.n, n2 = par.n2, V = SY.uqModule(n - 1, q), W = SY.uqModule(n2 - 1, q), r1 = SY.uqRelations(V, q), VW = SY.uqTensor(V, W), WV = SY.uqTensor(W, V), r2 = SY.uqRelations(VW, q);
    const d = n * n2, Sw = SY.C([...Array(d)].map((_, i) => [...Array(d)].map((__, j) => { const a = Math.floor(i / n2), b = i % n2; return j === b * n + a ? 1 : 0; })));
    const flip = SY.cdist(SY.cmul(SY.cmul(Sw, VW.E), Sw), WV.E), Ev = SY.cnorm(WV.E);
    const c = ctx(cv), x = c.x, pv = plotView(c.W, c.H, 0.4, 2, 0, 12, 28);
    [0, 2, 4, 6, 8, 10, 12].forEach(v => { seg2(x, pv.X(0.4), pv.Y(v), pv.X(2), pv.Y(v), AL(P.ink, 0.08), 1); lbl(x, String(v), 6, pv.Y(v), P.mut, 'left', 10); });
    seg2(x, pv.X(1), pv.Y(0), pv.X(1), pv.Y(12), AL(P.ink, 0.25), 1, [4, 4]); lbl(x, 'q = 1', pv.X(1) + 4, pv.Y(11.5), P.mut, 'left', 10);
    for (let k = 1; k <= 6; k++) { const pts = []; for (let t = 0; t <= 160; t++) { const qq = 0.4 + 1.6 * t / 160, v = SY.qint(k, qq); pts.push(v <= 12 ? [pv.X(qq), pv.Y(v)] : null); } path(x, pts, hueOf(k - 1, 6), 2); const vq = SY.qint(k, q); if (vq <= 12) dot(x, pv.X(q), pv.Y(vq), 4, hueOf(k - 1, 6), P.ink); lbl(x, '[' + k + ']', pv.X(2) - 4, pv.Y(Math.min(11.6, SY.qint(k, 2))), hueOf(k - 1, 6), 'right', 10); }
    seg2(x, pv.X(q), pv.Y(0), pv.X(q), pv.Y(12), P.yelt, 1.5);
    const ks = [1, 2, 3, 4].map(k => '[' + k + ']_q = ' + fN(SY.qint(k, q), 4)).join(' · '), qe = Math.abs(q - 1) < 1e-9;
    ro.innerHTML = kv([['V_n', 'dim ' + n + ', K = diag(q^{n−1}, q^{n−3}, …), E dan F memuat [k]_q'], ['bilangan kuantum', ks + ' (→ k saat q → 1)'],
      ['relasi di V_n', 'KEK⁻¹ − q²E: ' + eT(r1.KEK) + ' · KFK⁻¹ − q⁻²F: ' + eT(r1.KFK) + ' · [E,F] − (K−K⁻¹)/(q−q⁻¹): ' + (qe ? 'tak terdefinisi di q = 1' : eT(r1.EF)) + ' ' + ok(Math.max(r1.KEK, r1.KFK, qe ? 0 : r1.EF) < 1e-9)],
      ['relasi di V_n ⊗ V_{n′}', 'lewat Δ: ' + eT(Math.max(r2.KEK, r2.KFK, qe ? 0 : r2.EF)) + ' ' + ok(Math.max(r2.KEK, r2.KFK, qe ? 0 : r2.EF) < 1e-9) + ' (Δ adalah homomorfisme aljabar)'],
      ['tukar faktor', '‖τΔ(E) − Δ(E)‖ pada V ⊗ W ≅ W ⊗ V: ' + eT(flip) + (qe ? ' (q = 1: kokomutatif)' : ' (relatif ' + eT(flip / (Ev || 1)) + '): τ bukan peta modul; matriks R universal menggantikannya (tidak dihitung di sini)')],
      ['ℂ[S₃], ℂ[Q₈]', 'antipode ' + ok(hopf.S3.antipode && hopf.Q8.antipode) + ', dual koasosiatif ' + ok(hopf.S3.dualCoassoc) + ', antipode dual ' + ok(hopf.S3.dualAntipode) + '; ℂ[G]* kokomutatif hanya jika G abelian: S₃ ' + (hopf.S3.dualCocommutative ? 'ya' : 'tidak') + ', Q₈ ' + (hopf.Q8.dualCocommutative ? 'ya' : 'tidak')],
      ['batas', 'q real positif dan generik; untuk q akar satuan teori representasinya berubah (tidak dibahas). Tidak ada mesin simbolik untuk grup kuantum umum'],
      ['status', STS.num + ' eksploratif pada representasi konkret']]);
  }
  return draw;
});
