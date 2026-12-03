widget('lab2d', el => {
  const cv = $('#l2-cv'), tb = $('#l2-tab tbody'), proof = $('#l2-proof'), mxo = $('#l2-mx'), sum = $('#l2-sum'), parBox = $('#l2-par');
  const S = { obj: 'tri', gid: 'Aff2', kind: 'elips', sel: 0, selKey: 'dist', P: {}, ctrl: {}, r: null, rows: null };
  MX.GROUPS2.forEach(id => { S.P[id] = MX.defaults(id); });
  Object.keys(MX.OBJ2).forEach(k => { S.ctrl[k] = JSON.parse(JSON.stringify(MX.OBJ2[k].ctrl)); });
  const PRE = { tr: ['SE2', { th: 0, tx: 0.6, ty: 0.3 }], rot: ['SE2', { th: 40, tx: 0, ty: 0 }], ref: ['E2', { th: 60, refl: true, tx: 0, ty: 0 }], sc: ['Sim2', { s: 1.5, th: 0, refl: false, tx: 0, ty: 0 }], nsc: ['GL2', { A: [[1.6, 0], [0, 0.6]] }], sh: ['SL2', { th: 0, s: 1, k: 0.8 }], aff: ['Aff2', null], proj: ['PGL3', null], sing: ['GL2', { A: [[1, 2], [0.5, 1]] }] };
  segBtns($('#l2-obj'), Object.keys(MX.OBJ2).map(k => [k, MX.OBJ2[k].label]), S.obj, v => { S.obj = v; $('#l2-kindw').hidden = v !== 'conic'; S.sel = -1; compute(); });
  segBtns($('#l2-grp'), MX.GROUPS2.map(id => [id, gnm(id)]), S.gid, v => { S.gid = v; ui(); compute(); });
  seg($('#l2-kind'), 'k', k => { S.kind = k; compute(); });
  $$('#l2-pre button').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.p;
    if (k === 'id') S.P[S.gid] = identityParams(S.gid, S.P[S.gid]);
    else { const pr = PRE[k]; S.gid = pr[0]; S.P[S.gid] = pr[1] ? Object.assign(MX.defaults(S.gid), JSON.parse(JSON.stringify(pr[1]))) : MX.defaults(S.gid); setPressed($('#l2-grp'), S.gid); }
    ui(); compute();
  }));
  function ui() { paramUI(parBox, S.gid, S.P[S.gid], 'l2', compute); }
  let V = null, GEO = null;
  function compute() {
    const obj = MX.OBJ2[S.obj]; S.r = MX.build(S.gid, S.P[S.gid]);
    S.rows = S.r.ok ? MX.inspect(obj, S.ctrl[S.obj], S.r.M, 2, S.gid, S.kind) : null;
    if (S.rows) { let i = S.rows.findIndex(r => r.key === S.selKey); if (S.sel >= 0 && S.sel < S.rows.length && S.rows[S.sel].key === S.selKey) i = S.sel; S.sel = i >= 0 ? i : 0; S.selKey = S.rows[S.sel].key; }
    render();
  }
  function render() {
    const obj = MX.OBJ2[S.obj], g = MX.G[S.gid];
    if (!S.r.ok) {
      mxo.innerHTML = '<div class="msg bad">' + esc(S.r.why) + '</div>'; sum.innerHTML = '<div><b>G</b> = ' + gnm(S.gid) + ': ' + esc(g.repr) + '</div><div>Tidak ada unsur grup yang diterapkan; tabel dikosongkan.</div>';
      tb.innerHTML = ''; proof.innerHTML = ''; draw(); return;
    }
    const M = S.r.M, cl = MX.classify(M, 2);
    let mtxt = '<div><b>M</b> = ' + mxN(M) + '  <b>det M</b> = ' + fnum(MX.det(M)) + '</div>';
    if (S.gid === 'PGL3') mtxt += '<div><b>wakil normal</b> [M] = ' + mxN(MX.projNormalize(M)) + ' (M dan λM sama)</div><div>' + (cl.affine ? 'baris terakhir (0, 0, c): <b>afin</b>, garis tak hingga tetap' : 'baris terakhir ≠ (0, 0, c): <b>proyektif sejati</b>, garis tak hingga berpindah') + '</div>';
    mxo.innerHTML = mtxt;
    const keep = obj.props.map(p => p.key).filter((k, i, a) => a.indexOf(k) === i && MX.guaranteed(k, S.gid)).map(k => MX.PNAME[k]);
    const chg = S.rows.filter(r => r.verdict === 'changed').map(r => r.label);
    sum.innerHTML = '<div><b>Yang ditransformasikan</b>: ' + esc(obj.label.toLowerCase()) + '</div><div><b>Grup yang bertindak</b>: G = ' + gnm(S.gid) + ', ' + esc(g.repr) + '</div><div><b>Unsur ini anggota</b>: ' + cl.groups.map(gnm).join(', ') + '</div><div class="c-y"><b>Dipertahankan oleh G (teorema)</b>: ' + (keep.join(', ') || '—') + '</div><div><b>Berubah pada unsur ini</b>: ' + (chg.map(esc).join('; ') || '—') + '</div>';
    tb.innerHTML = rowsHTML(S.rows, S.sel);
    proof.innerHTML = S.rows[S.sel] ? proofHTML(S.rows[S.sel], S.gid) : '';
    draw();
  }
  tb.addEventListener('click', e => { const tr = e.target.closest('tr'); if (!tr) return; S.sel = +tr.dataset.i; S.selKey = S.rows[S.sel].key; render(); });
  /* menggambar */
  function curveOf(geo, obj) {
    if (geo.circle) { const o = []; for (let i = 0; i <= 160; i++) { const a = i / 160 * TAU; o.push([geo.circle.c[0] + geo.circle.R * Math.cos(a), geo.circle.c[1] + geo.circle.R * Math.sin(a)]); } return [o]; }
    if (geo.kind) { const [a, b] = geo.ab; if (geo.kind === 'elips') { const o = []; for (let i = 0; i <= 160; i++) { const t = i / 160 * TAU; o.push([a * Math.cos(t), b * Math.sin(t)]); } return [o]; }
      if (geo.kind === 'hiperbola') return [1, -1].map(sg => { const o = []; for (let i = -80; i <= 80; i++) { const t = i / 32; o.push([sg * a * Math.cosh(t), b * Math.sinh(t)]); } return o; });
      const o = []; for (let i = -100; i <= 100; i++) { const t = i / 40; o.push([t, t * t / b]); } return [o]; }
    return [];
  }
  function draw() {
    const G = ctx(cv), x = G.x; V = view(G.W, G.H, -2.2, 2.2, -2.2, 2.2, 6); const W = G.W, H = G.H;
    seg2(x, V.X(-3), V.Y(0), V.X(3), V.Y(0), P.rule, 1); seg2(x, V.X(0), V.Y(-3), V.X(0), V.Y(3), P.rule, 1);
    const obj = MX.OBJ2[S.obj], ctrl = S.ctrl[S.obj]; GEO = obj.geo(ctrl, S.kind); const d = obj.draw; const I = MX.eye(3);
    const M = S.r.ok ? S.r.M : null; const row = S.rows && S.rows[S.sel];
    const layer = (Mx, col, w, alpha) => {
      x.globalAlpha = alpha;
      if (d.grid) { for (let i = 0; i < 5; i++) { path(x, hpath(Mx, dense(GEO.P['g' + i + '0'], GEO.P['g' + i + '4'], 30), V), col, w * 0.8); path(x, hpath(Mx, dense(GEO.P['g0' + i], GEO.P['g4' + i], 30), V), col, w * 0.8); } }
      (d.segs || []).forEach(s => path(x, hpath(Mx, dense(GEO.P[s[0]], GEO.P[s[1]], 40), V), col, w));
      if (d.poly) { const ks = d.poly.concat([d.poly[0]]); for (let i = 1; i < ks.length; i++) path(x, hpath(Mx, dense(GEO.P[ks[i - 1]], GEO.P[ks[i]], 40), V), col, w); }
      (d.lines || []).forEach(l => { const ln = MX.cross(MX.toH(GEO.P[l[0]]), MX.toH(GEO.P[l[1]])); const Mi = MX.inv(Mx); drawLineCoef(x, V, W, H, MX.mv(MX.tr(Mi), ln), col, w * 0.75, [6, 4]); });
      if (d.conic) curveOf(GEO, obj).forEach(c => path(x, hpath(Mx, c, V), col, w * 1.2));
      x.globalAlpha = 1;
    };
    layer(I, P.blue, 1.6, 0.75);
    if (M) layer(M, P.red, 2.2, 1);
    /* sorotan sifat terpilih */
    if (row && M && row.verdict !== 'undef' && row.verdict !== 'inconsistent') {
      const ok = HI_OK[row.verdict]; const col = ok ? P.yel : P.mut, dash = ok ? null : [6, 5];
      row.pts.forEach(pl => { if (pl.length === 1) { [[I, 7], [M, 10]].forEach(z => { const f = MX.applyH(z[0], GEO.P[pl[0]]); if (!f.inf) { x.strokeStyle = col; x.lineWidth = 3; x.setLineDash(dash || []); x.beginPath(); x.arc(V.X(f.p[0]), V.Y(f.p[1]), z[1], 0, TAU); x.stroke(); x.setLineDash([]); } }); return; }
        for (let i = 1; i < pl.length; i++) { path(x, hpath(I, dense(GEO.P[pl[i - 1]], GEO.P[pl[i]], 30), V), AL(col === P.yel ? P.yel : P.mut, 0.7), 2.5, dash); path(x, hpath(M, dense(GEO.P[pl[i - 1]], GEO.P[pl[i]], 30), V), col, 4, dash); } });
      if (row.conic) curveOf(GEO, obj).forEach(c => path(x, hpath(M, c, V), col, 4.5, dash));
    }
    /* titik */
    const pnames = d.pts || [];
    pnames.forEach(k => { const p = GEO.P[k]; dot(x, V.X(p[0]), V.Y(p[1]), 3.5, P.blue); if (W > 380) lab(x, k, V.X(p[0]) - 6, V.Y(p[1]) - 8, P.blue, 'right', 'bottom', 12); });
    if (M) pnames.forEach(k => { const f = MX.applyH(M, GEO.P[k]); if (f.inf) infArrow(x, W, H, f.dir, P.red, k + '′ '); else { dot(x, V.X(f.p[0]), V.Y(f.p[1]), 4.5, P.red, P.bg); if (W > 380) lab(x, k + '′', V.X(f.p[0]) + 7, V.Y(f.p[1]) - 8, P.red, 'left', 'bottom', 12); } });
    obj.drag.forEach(k => { const p = ctrl[k]; x.strokeStyle = P.blue; x.lineWidth = 2; x.beginPath(); x.arc(V.X(p[0]), V.Y(p[1]), 8, 0, TAU); x.stroke(); });
    if (!M) lab(x, 'transformasi tidak sah: tidak diterapkan', W / 2, 18, P.red, 'center', 'top', 13);
  }
  dragOn(cv, {
    hit: s => { if (!V) return null; const ctrl = S.ctrl[S.obj]; let best = null, bd = 22; MX.OBJ2[S.obj].drag.forEach(k => { const p = ctrl[k]; const dd = Math.hypot(V.X(p[0]) - s[0], V.Y(p[1]) - s[1]); if (dd < bd) { bd = dd; best = k; } }); return best; },
    move: (k, s) => { const c = S.ctrl[S.obj]; c[k] = [Math.max(-2.1, Math.min(2.1, V.ix(s[0]))), Math.max(-2.1, Math.min(2.1, V.iy(s[1])))]; compute(); }
  });
  ui(); compute();
  return draw;
});
