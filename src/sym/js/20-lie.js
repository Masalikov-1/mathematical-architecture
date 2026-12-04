/* 5.2 Grup dan aljabar Lie: peta eksponensial, subgrup satu parameter, kurung, konstanta struktur, BCH */
/* Ad(U) ∈ SO(3) untuk U ∈ SU(2): R_ij = ½ tr(σ_i U σ_j U†) (dihitung di sini agar 5.2 tidak bergantung pada mesin 5.4) */
const adSU2 = U => [0, 1, 2].map(i => [0, 1, 2].map(j => 0.5 * SY.ctr(SY.cmul(SY.sig[i], SY.cmul(SY.cmul(U, SY.sig[j]), SY.cdag(U))))[0]));
const niceR = v => { for (const [w, t] of [[1, '1'], [0.5, '½'], [2, '2'], [Math.sqrt(3) / 2, '√3/2'], [Math.sqrt(3), '√3'], [Math.SQRT1_2, '1/√2'], [Math.SQRT2, '√2']]) if (Math.abs(v - w) < 1e-9) return t; return fN(v, 4); };
const ALGIDS = ['so2', 'sl2', 'gl2', 'so11', 'so3', 'su2', 'so13', 'sp4', 'su3'];
const ALGDEF = { so2: [1], sl2: [0.3, 1, -1.2], gl2: [0.2, 1, -1, 0.1], so11: [0.6], so3: [0.3, 0.5, 0.8], su2: [0.3, 0.5, 0.8], so13: [0, 0, 0.6, 0.7, 0, 0], sp4: [0.3, 0, 0.2, 0, -0.4, 0, 0, 0.5, 0, 0.1], su3: [0.4, 0, 0.3, 0, 0.5, 0, 0, 0.2] };
widget('sy-exp', el => {
  const cv = $('#ex-cv', el), ro = $('#ex-ro', el), box = $('#ex-par', el);
  let aid = 'sl2', par;
  const mk = () => { const A = SY.ALG[aid]; par = rngUI(box, A.basis.map((_, k) => ({ k: 'a' + k, l: 'a' + SY.SUBD(k + 1) + ' (' + A.lab[k].split(' ')[0] + ')', min: -2, max: 2, step: 0.05, v: ALGDEF[aid][k] }))
    .concat([{ k: 't', l: 't', min: -4, max: 4, step: 0.01, v: 1 }]), () => draw()); };
  segBtns($('#ex-a', el), ALGIDS.map(k => [k, SY.ALG[k].name]), aid, v => { aid = v; mk(); draw(); });
  mk();
  const S3 = scene3(cv, { redraw: () => draw(), R: 1.7, pitch: 0.45 });
  function draw() {
    const A = SY.ALG[aid], a = A.basis.map((_, k) => par['a' + k]), X = SY.comb(A.basis, a), t = par.t, M = SY.cexpm(SY.csc(X, t)), n = X.r.length;
    const real2 = n === 2 && aid !== 'su2', orbitPt = s => SY.cexpm(SY.csc(X, s));
    if (real2) {
      const c = ctx(cv), x = c.x, V = view(c.W, c.H, -2.6, 2.6, -2.6, 2.6, 10), ap = (Mm, v) => [Mm.r[0][0] * v[0] + Mm.r[0][1] * v[1], Mm.r[1][0] * v[0] + Mm.r[1][1] * v[1]];
      seg2(x, V.X(-2.6), V.Y(0), V.X(2.6), V.Y(0), AL(P.ink, 0.15), 1); seg2(x, V.X(0), V.Y(-2.6), V.X(0), V.Y(2.6), AL(P.ink, 0.15), 1);
      const circ = [...Array(97).keys()].map(k => [Math.cos(TAU * k / 96), Math.sin(TAU * k / 96)]);
      path(x, circ.map(p => [V.X(p[0]), V.Y(p[1])]), AL(P.ink, 0.35), 1.2, [4, 4]); path(x, circ.map(p => ap(M, p)).map(p => [V.X(p[0]), V.Y(p[1])]), P.blue, 2.2);
      const p0 = [1, 0.4], orb = []; for (let s = -4; s <= 4.001; s += 0.04) { const q = ap(orbitPt(s), p0); orb.push(Math.max(Math.abs(q[0]), Math.abs(q[1])) < 50 ? [V.X(q[0]), V.Y(q[1])] : null); }
      path(x, orb, AL(P.ink, 0.6), 1.6); const q = ap(M, p0); dot(x, V.X(p0[0]), V.Y(p0[1]), 4, P.mut); dot(x, V.X(q[0]), V.Y(q[1]), 5, P.yel, P.ink);
      [[1, 0], [0, 1]].forEach((e, k) => { const w = ap(M, e); arrow(x, V.X(0), V.Y(0), V.X(w[0]), V.Y(w[1]), k ? P.red : P.blue, 2, 9); });
      $('#ex-lab', el).textContent = 'biru: citra lingkaran satuan oleh e^{tX}; tinta: orbit titik di subgrup e^{sX}';
    } else if (aid === 'so3' || aid === 'su2') {
      const R = aid === 'so3' ? M.r : adSU2(M), S = S3.begin(), col = [P.blue, P.red, P.yelt];
      [0, 1, 2].forEach(k => { const e = [0, 0, 0]; e[k] = 1; S.arrow([0, 0, 0], e.map(v => v * 0.6), AL(P.ink, 0.25), 1.2); S.arrow([0, 0, 0], [R[0][k], R[1][k], R[2][k]], col[k], 2.4); });
      const ax = a, l = Math.hypot(...ax) || 1; S.curve([ax.map(v => -1.3 * v / l), ax.map(v => 1.3 * v / l)], P.mut, 1.4, [5, 4]);
      const orb = []; for (let s = -4; s <= 4.001; s += 0.04) { const Mm = orbitPt(s), Rm = aid === 'so3' ? Mm.r : adSU2(Mm); orb.push([0, 1, 2].map(i => Rm[i][0] * 1 + Rm[i][1] * 0.3 + Rm[i][2] * 0.2)); } S.curve(orb, AL(P.ink, 0.6), 1.5); S.end();
      $('#ex-lab', el).textContent = aid === 'su2' ? 'kerangka diputar oleh Ad(U) ∈ SO(3); U dan −U memberi gambar sama' : 'kerangka diputar e^{tX}; garis putus-putus: sumbu X';
    } else if (aid === 'so13') {
      const S = S3.begin(), mesh = { P: [] }; for (let i = 0; i < 14; i++) { mesh.P.push([]); for (let j = 0; j < 30; j++) { const r = 1.6 * i / 13, th = TAU * j / 29; mesh.P[i].push([r * Math.cos(th), r * Math.sin(th), Math.sqrt(1 + r * r) - 1]); } } S.surf(mesh, null, { alpha: 0.22 });
      const orb = []; for (let s = -4; s <= 4.001; s += 0.03) { const L = orbitPt(s).r, v = [L[0][0], L[1][0], L[2][0]]; if (Math.hypot(v[1], v[2]) < 1.8) orb.push([v[1], v[2], v[0] - 1]); else orb.push(null); } S.curve(orb, P.blue, 2.2);
      S.dot([M.r[1][0], M.r[2][0], M.r[0][0] - 1], P.yel, 6, 'Λe₀'); S.dot([0, 0, 0], P.ink, 4, 'e₀'); S.end();
      $('#ex-lab', el).textContent = 'hiperboloid satuan x⁰ = √(1 + |x|²) (tinggi digeser −1, komponen x³ tidak digambar)';
    } else {
      const c = ctx(cv), x = c.x, cs = Math.min(c.W, c.H - 20) / n * 0.9, ox = (c.W - cs * n) / 2, oy = 20;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const z = [M.r[i][j], M.i[i][j]], m = Math.hypot(z[0], z[1]); x.fillStyle = kcol(z[0], 1.2, Math.min(1, 0.25 + m)); x.fillRect(ox + j * cs, oy + i * cs, cs - 2, cs - 2); lbl(x, fN(z[0], 2) + (Math.abs(z[1]) > 5e-3 ? (z[1] < 0 ? '−' : '+') + fN(Math.abs(z[1]), 2) + 'i' : ''), ox + (j + 0.5) * cs, oy + (i + 0.5) * cs, P.ink, 'center', 11); }
      $('#ex-lab', el).textContent = 'entri e^{tX}: warna = bagian real (biru negatif, merah positif)';
    }
    const mem = A.member(M), d = SY.cdet(M), trX = SY.ctr(X), rows = [['X', n <= 4 ? cmx(X) : n + '×' + n], ['e^{tX}, t = ' + fN(t, 2), n <= 4 ? cmx(M, false) : 'lihat peta panas'],
      ['∈ ' + A.group + '?', mem.map(m => esc(m[0]) + ' ' + (m[1] < 1e-10 ? badge('ok') : badge('no')) + ' <small>(sisa ' + eT(m[1]) + ')</small>').join('<br>')],
      ['det e^{tX} = e^{t tr X}', fN(d[0], 6) + (Math.abs(d[1]) > 1e-12 ? ' + ' + fN(d[1], 6) + 'i' : '') + ' vs ' + fN(Math.exp(t * trX[0]), 6)],
      ['Maurer–Cartan', 'g⁻¹g′ − X = ' + eT(SY.maurerCartan(X, t))]];
    if (aid === 'so2') rows.push(['tidak injektif', '‖e^{2πJ} − I‖ = ' + eT(SY.cdist(SY.cexpm(SY.csc(A.basis[0], 2 * Math.PI)), SY.ceye(2))) + ': 0 dan 2πJ punya bayangan sama']);
    if (aid === 'sl2') rows.push(['bayangan exp', 'tr e^{tX} = ' + fN(M.r[0][0] + M.r[1][1], 4) + ' ≥ −2 (selalu, teorema); diag(−2, −½) dengan tr = −2,5 tidak pernah tercapai']);
    if (aid === 'gl2') rows.push(['komponen', 'det e^X > 0 selalu: komponen det < 0 dari GL(2,ℝ) tidak tercapai oleh exp']);
    if (aid === 'su2') rows.push(['SU(2) vs SO(3)', '‖e^{2πT₃} + I‖ = ' + eT(SY.cdist(SY.cexpm(SY.csc(A.basis[2], 2 * Math.PI)), SY.csc(SY.ceye(2), -1))) + ' (−I di SU(2)), sedangkan e^{2πL₃} = I di SO(3)']);
    if (A.compact) rows.push(['surjektif', 'grup kompak terhubung: setiap unsur adalah eksponensial (teorema)']);
    rows.push(['status', STS.num + ' eksponensial; ' + STS.thm + ' catatan surjektif; gambar ' + STS.vis]);
    ro.innerHTML = kv(rows);
  }
  return draw;
});

widget('sy-bracket', el => {
  const cv = $('#br-cv', el), ro = $('#br-ro', el);
  let aid = 'su2';
  const par = rngUI($('#br-par', el), [{ k: 'seed', l: 'benih X, Y', min: 1, max: 30, step: 1, v: 4, f: v => String(v) }, { k: 's', l: 'skala', min: 0.2, max: 2, step: 0.05, v: 1 }], () => draw());
  segBtns($('#br-a', el), ALGIDS.map(k => [k, SY.ALG[k].name]), aid, v => { aid = v; draw(); });
  const SC = {}; const getS = id => SC[id] || (SC[id] = SY.structure(SY.ALG[id].basis));
  function draw() {
    const A = SY.ALG[aid], S = getS(aid), d = A.basis.length, R = SY.rng(par.seed), X = SY.comb(A.basis, A.basis.map(() => par.s * (2 * R() - 1))), Y = SY.comb(A.basis, A.basis.map(() => par.s * (2 * R() - 1)));
    const lines = []; for (let a = 0; a < d; a++) for (let b = a + 1; b < d; b++) { const co = S.c[a][b].map((v, k) => [v, k]).filter(e => Math.abs(e[0]) > 1e-10); if (co.length) lines.push('[' + A.lab[a].split(' ')[0] + ', ' + A.lab[b].split(' ')[0] + '] = ' + co.map((e, i) => { const s = niceR(Math.abs(e[0])); return (e[0] < 0 ? (i ? ' − ' : '−') : (i ? ' + ' : '')) + (s === '1' ? '' : s + ' ') + A.lab[e[1]].split(' ')[0]; }).join('')); }
    const K = SY.killing(S), eig = DG.symEig(K).vals, sg = [eig.filter(v => v > 1e-9).length, eig.filter(v => v < -1e-9).length, eig.filter(v => Math.abs(v) <= 1e-9).length];
    const J = SY.jacobiCheck(A.basis, par.seed, 10), adM = SY.adMats(S).reduce((T, M, k) => SY.radd(T, M, SY.coords(A.basis, X)[k]), SY.zeros(d)), e1 = SY.rexpm(adM), e2 = SY.AdMat(A.basis, SY.cexpm(X)), adErr = Math.max(...e1.flat().map((v, i) => Math.abs(v - e2.flat()[i])));
    /* grafik orde galat */
    const c = ctx(cv), x = c.x, ts = [...Array(12).keys()].map(k => Math.pow(10, -2.6 + 2.1 * k / 11)), XY = SY.cnorm(SY.cbr(X, Y));
    const series = [1, 2, 3, 4].map(k => SY.bchErrors(X, Y, k, ts).map(e => e[1])).concat([ts.map(t => SY.groupComm(X, Y, t).err)]), names = ['BCH k=1', 'k=2', 'k=3', 'k=4', 'komutator grup'], cols = [P.mut, P.blue, P.red, P.yelt, P.ink];
    const lo = -17, hi = 1, pv = plotView(c.W, c.H, -2.7, -0.4, lo, hi, 26), slopes = [];
    for (let k = lo; k <= hi; k += 3) { seg2(x, pv.X(-2.7), pv.Y(k), pv.X(-0.4), pv.Y(k), AL(P.ink, 0.1), 1); lbl(x, String(k), 4, pv.Y(k), P.mut, 'left', 10); }
    if (XY < 1e-12) lbl(x, 'aljabar abelian: [X,Y] = 0, e^X e^Y = e^{X+Y} eksak', 30, c.H / 2, P.ink, 'left', 12);
    else series.forEach((sr, i) => { const pts = sr.map((e, j) => (e > 1e-17 ? [pv.X(Math.log10(ts[j])), pv.Y(Math.log10(e))] : null)); path(x, pts, cols[i], 2); const fit = sr.map((e, j) => [Math.log10(ts[j]), Math.log10(e)]).filter((q, j) => sr[j] > 3e-13 && sr[j] < 0.05); if (fit.length < 3) slopes.push(null); else { const mx = fit.reduce((s, q) => s + q[0], 0) / fit.length, my = fit.reduce((s, q) => s + q[1], 0) / fit.length; slopes.push(fit.reduce((s, q) => s + (q[0] - mx) * (q[1] - my), 0) / fit.reduce((s, q) => s + (q[0] - mx) ** 2, 0)); } lbl(x, names[i], c.W - 8, 14 + 14 * i, cols[i], 'right', 11); });
    const rows = [['aljabar', A.name + ', dim ' + d + (A.compact ? ', kompak' : ', tak kompak')], ['kurung basis', lines.length ? lines.slice(0, 12).join('<br>') + (lines.length > 12 ? '<br>… (' + lines.length + ' kurung tak nol)' : '') : 'semua nol (abelian)'],
      ['tertutup?', 'sisa ' + eT(S.resid) + ' ' + ok(S.resid < 1e-12)], ['antisimetri, Jacobi', eT(J.anti) + ', ' + eT(J.jacobi) + ' (relatif, 10 triple acak)'],
      ['Killing', eig.length ? 'signature (+' + sg[0] + ', −' + sg[1] + ', 0×' + sg[2] + ')' + (sg[2] ? ': merosot, bukan semisederhana' : sg[0] === 0 ? ': definit negatif (kompak semisederhana)' : ': tak merosot, tak kompak') : '—'],
      ['e^{ad X} vs Ad(e^X)', eT(adErr) + ' ' + ok(adErr < 1e-10)], ['‖[X, Y]‖', fN(XY, 4)]];
    if (slopes.length) rows.push(['kemiringan', names.map((nm, i) => nm + ': ' + (slopes[i] === null ? '—' : fN(slopes[i], 2))).join(' · ') + ' (kuadrat terkecil pada titik di atas galat pembulatan; harapan k+1 untuk BCH orde k, dan 3 untuk komutator grup; bisa lebih tinggi bila suku berikutnya kebetulan nol)']);
    rows.push(['status', STS.num + ' presisi mesin; orde BCH adalah bukti numerik dari teorema BCH']);
    ro.innerHTML = kv(rows);
  }
  return draw;
});
