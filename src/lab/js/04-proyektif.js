widget('proyektif-lab', el => {
  const cv = $('#pj-cv'), cv2 = $('#pj-cv2'), out = $('#pj-out'), tb = $('#pj-tab tbody'), Hbox = $('#pj-H'), dualC = $('#pj-dual'), dualW = $('#pj-dualw');
  const S = { U: [-1.5, -0.75], V: [1.5, 0.55], ts: [0.06, 0.3, 0.56, 0.9], c: [-0.25, 0.75], r: 0.5, m: [[-1.8, 1.65], [1.8, 1.2]], H: [[1, 0, 0], [0, 1, 0], [0.3, -0.22, 1]] };
  const inputs = [];
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const inp = D.createElement('input'); inp.type = 'number'; inp.step = '0.05'; inp.id = 'pj-h' + i + j; inp.setAttribute('aria-label', 'H baris ' + (i + 1) + ' kolom ' + (j + 1)); inp.addEventListener('input', () => { S.H[i][j] = inp.value === '' ? NaN : +inp.value; draw(); }); Hbox.appendChild(inp); inputs.push(inp); }
  const fill = () => inputs.forEach((inp, k) => { inp.value = +S.H[Math.floor(k / 3)][k % 3].toFixed(4); });
  const pts = () => S.ts.map(t => [S.U[0] + t * (S.V[0] - S.U[0]), S.U[1] + t * (S.V[1] - S.U[1])]);
  $$('#pj-pre button').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.p;
    if (k === 'id') S.H = MX.eye(3); else if (k === 'aff') S.H = [[1.1, 0.5, 0.2], [-0.3, 0.8, 0.1], [0, 0, 1]]; else if (k === 'persp') S.H = [[1, 0, 0], [0, 1, 0], [0.3, -0.22, 1]];
    else if (k === 'sing') S.H = [[1, 2, 0], [0.5, 1, 0], [0, 0, 1]];
    else { const p2 = pts()[1]; let n = [0.6, 0.4]; let n3 = -(n[0] * p2[0] + n[1] * p2[1]); if (Math.abs(n3) < 0.05) { n = [-0.5, 0.7]; n3 = -(n[0] * p2[0] + n[1] * p2[1]); } S.H = [[1, 0, 0], [0, 1, 0], [n[0], n[1], n3]]; }
    fill(); draw();
  }));
  dualC.addEventListener('change', () => { dualW.hidden = !dualC.checked; draw(); });
  const nrm = v => { const l = Math.hypot(...v) || 1; let s = 1; const w = v[v.length - 1]; if (w < 0 || (Math.abs(w) < 1e-12 && (v.find(x => Math.abs(x) > 1e-12) || 0) < 0)) s = -1; return v.map(x => s * x / l); };
  const hs = v => '(' + v.map(x => fnum(x)).join(' : ') + ')';
  let V = null;
  function draw() {
    const G = ctx(cv), x = G.x; V = view(G.W, G.H, -2.2, 2.2, -2.2, 2.2, 6); const W = G.W, Hh = G.H; const H = S.H;
    seg2(x, V.X(-3), V.Y(0), V.X(3), V.Y(0), P.rule, 1); seg2(x, V.X(0), V.Y(-3), V.X(0), V.Y(3), P.rule, 1);
    const P4 = pts(), names = ['P₁', 'P₂', 'P₃', 'P₄'];
    const l0 = MX.cross(MX.toH(S.U), MX.toH(S.V)), m0 = MX.cross(MX.toH(S.m[0]), MX.toH(S.m[1]));
    const circ = []; for (let i = 0; i <= 200; i++) { const a = i / 200 * TAU; circ.push([S.c[0] + S.r * Math.cos(a), S.c[1] + S.r * Math.sin(a)]); }
    const C0 = [[1, 0, -S.c[0]], [0, 1, -S.c[1]], [-S.c[0], -S.c[1], S.c[0] ** 2 + S.c[1] ** 2 - S.r ** 2]];
    /* awal */
    x.globalAlpha = 0.8; drawLineCoef(x, V, W, Hh, l0, P.blue, 1.6); drawLineCoef(x, V, W, Hh, m0, P.blue, 1.2, [5, 4]); path(x, circ.map(p => [V.X(p[0]), V.Y(p[1])]), P.blue, 1.6); x.globalAlpha = 1;
    const bad = H.some(r => r.some(v => !isFinite(v))) || MX.isSingular(H);
    let rows = [];
    if (bad) {
      out.innerHTML = '<div class="msg bad">' + (H.some(r => r.some(v => !isFinite(v))) ? 'Entri H bukan bilangan.' : 'det H = ' + fnum(MX.det(H)) + ': H singular, bukan unsur PGL(3,ℝ). Transformasi tidak diterapkan.') + '</div>';
      P4.forEach((p, i) => { rows.push([names[i], hs(nrm(MX.toH(p))), '—', 'tidak diterapkan']); });
    } else {
      const Hi = MX.inv(H), HiT = MX.tr(Hi), cl = MX.classify(H, 2);
      const l1 = MX.mv(HiT, l0), m1 = MX.mv(HiT, m0), hz = MX.mv(HiT, [0, 0, 1]), van = MX.mv(MX.tr(H), [0, 0, 1]);
      if (!cl.affine) { drawLineCoef(x, V, W, Hh, van, P.mut, 1.6, [3, 5]); const lp = van; lab(x, 'putus-putus abu: garis yang dikirim ke ∞', 10, Hh - 10, P.mut, 'left', 'bottom', 12); drawLineCoef(x, V, W, Hh, hz, P.yel, 3, [8, 5]); lab(x, 'kuning: cakrawala = citra ℓ∞', W - 10, 30, P.yelt, 'right', 'top', 12); }
      drawLineCoef(x, V, W, Hh, l1, P.red, 2.4); drawLineCoef(x, V, W, Hh, m1, P.red, 1.8, [5, 4]);
      path(x, hpath(H, circ, V), P.red, 2.4);
      const imgs = P4.map(p => MX.mv(H, MX.toH(p)));
      imgs.forEach((h, i) => { const f = MX.fromH(h); if (f.inf) infArrow(x, W, Hh, f.dir, P.red, names[i] + '′ '); else { dot(x, V.X(f.p[0]), V.Y(f.p[1]), 5, P.red, P.bg); lab(x, names[i] + '′', V.X(f.p[0]) + 7, V.Y(f.p[1]) - 8, P.red, 'left', 'bottom', 12); } rows.push([names[i], hs(nrm(MX.toH(P4[i]))), hs(nrm(h)), f.inf ? 'titik di tak hingga, arah (' + fnum(f.dir[0]) + ', ' + fnum(f.dir[1]) + ')' : 'berhingga (' + fnum(f.p[0]) + ', ' + fnum(f.p[1]) + ')']); });
      rows.push(['garis ℓ', hs(nrm(l0)), hs(nrm(l1)), 'ℓ′ = H⁻ᵀℓ']); rows.push(['garis m', hs(nrm(m0)), hs(nrm(m1)), 'm′ = H⁻ᵀm']); rows.push(['ℓ∞', '(0 : 0 : 1)', hs(nrm(hz)), cl.affine ? 'tetap (H afin)' : 'menjadi garis biasa']);
      const inc = imgs.map(h => Math.abs(MX.dot(MX.vscale(h, 1 / MX.norm(h)), MX.vscale(l1, 1 / MX.norm(l1))))).reduce((a, b) => Math.max(a, b), 0);
      let crA, crB, crTxt; try { crA = MX.crossRatioH(...P4.map(MX.toH)); crB = MX.crossRatioH(...imgs); crTxt = '<div class="c-y"><b>(P₁,P₂;P₃,P₄)</b> = ' + fnum(crA) + ' → ' + fnum(crB) + ' (selisih ' + fnum(crB - crA) + ')</div>'; } catch (e) { crTxt = '<div class="warn">cross-ratio tak terdefinisi: ' + esc(e.message) + '</div>'; }
      const ci0 = MX.conicInfo(C0), C1 = MX.mul(MX.mul(HiT, C0), Hi), ci1 = MX.conicInfo(C1);
      out.innerHTML = '<div><b>H</b> = ' + mxN(H) + ' <b>det H</b> = ' + fnum(MX.det(H)) + '</div><div><b>wakil normal</b> = ' + mxN(MX.projNormalize(H)) + '</div>' +
        '<div><b>jenis</b>: ' + (cl.affine ? '<span class="ok">afin</span>: baris terakhir (0, 0, c), ℓ∞ tetap, paralelisme terjaga' : '<b>proyektif sejati</b>: ℓ∞ dipetakan ke cakrawala; garis sejajar dapat bertemu') + '</div>' + crTxt +
        '<div class="c-y"><b>insidensi Pᵢ′ ∈ ℓ′</b>: max |ℓ′ᵀPᵢ′| / (|ℓ′||Pᵢ′|) = ' + fnum(inc) + '</div><div><b>konik</b>: ' + ci0.aff + ' → ' + ci1.aff + '; <span class="c-y">signatur (' + ci0.sig.join(',') + ') → (' + ci1.sig.join(',') + ')</span></div>';
      if (dualC.checked) drawDual(imgs, l0, l1, crA, crB);
    }
    tb.innerHTML = rows.map(r => '<tr><td data-l="Objek">' + r[0] + '</td><td data-l="Homogen" class="vv">' + r[1] + '<br>→ ' + r[2] + '</td><td data-l="Status">' + esc(r[3]) + '</td></tr>').join('');
    P4.forEach((p, i) => { dot(x, V.X(p[0]), V.Y(p[1]), 6, P.blue, P.bg); lab(x, names[i], V.X(p[0]) - 6, V.Y(p[1]) + 12, P.blue, 'right', 'top', 12); });
    [S.U, S.V].forEach(p => { x.strokeStyle = P.blue; x.lineWidth = 2; x.beginPath(); x.arc(V.X(p[0]), V.Y(p[1]), 8, 0, TAU); x.stroke(); });
    if (bad) lab(x, 'H tidak sah: tidak diterapkan', W / 2, 18, P.red, 'center', 'top', 13);
  }
  function drawDual(imgs, l0, l1, crA, crB) {
    const G = ctx(cv2), x = G.x; const Vd = view(G.W, G.H, -3, 3, -2.2, 2.2, 6);
    pts().forEach(p => drawLineCoef(x, Vd, G.W, G.H, MX.toH(p), P.blue, 1.6));
    imgs.forEach(h => drawLineCoef(x, Vd, G.W, G.H, h, P.red, 2));
    [[l0, P.blue], [l1, P.red]].forEach(z => { const f = MX.fromH(z[0]); if (!f.inf && Math.abs(f.p[0]) < 3 && Math.abs(f.p[1]) < 2.2) { dot(x, Vd.X(f.p[0]), Vd.Y(f.p[1]), 7, P.yel, z[1]); } });
    lab(x, 'empat garis konkuren; titik potongnya = koordinat ℓ (dan ℓ′)', 10, G.H - 10, P.mut, 'left', 'bottom', 12);
    if (crA !== undefined) lab(x, 'cross-ratio garis = ' + fnum(crA) + ' → ' + fnum(crB), 10, 22, P.yelt, 'left', 'top', 12);
  }
  dragOn(cv, {
    hit: s => { if (!V) return null; let best = null, bd = 20; pts().forEach((p, i) => { const d = Math.hypot(V.X(p[0]) - s[0], V.Y(p[1]) - s[1]); if (d < bd) { bd = d; best = i; } }); [['U', S.U], ['V', S.V]].forEach(z => { const d = Math.hypot(V.X(z[1][0]) - s[0], V.Y(z[1][1]) - s[1]); if (d < bd) { bd = d; best = z[0]; } }); return best; },
    move: (k, s) => { const w = [Math.max(-2.1, Math.min(2.1, V.ix(s[0]))), Math.max(-2.1, Math.min(2.1, V.iy(s[1])))];
      if (k === 'U' || k === 'V') { const o = k === 'U' ? S.V : S.U; if (Math.hypot(w[0] - o[0], w[1] - o[1]) > 0.3) S[k] = w; }
      else { const d = MX.vsub(S.V, S.U); let t = MX.dot(MX.vsub(w, S.U), d) / MX.dot(d, d); t = Math.max(-0.3, Math.min(1.3, t)); if (S.ts.every((u, j) => j === k || Math.abs(u - t) > 0.02)) S.ts[k] = t; }
      draw(); }
  });
  fill();
  return draw;
});
