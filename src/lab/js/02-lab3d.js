widget('lab3d', el => {
  const cv = $('#l3-cv'), tb = $('#l3-tab tbody'), proof = $('#l3-proof'), mxo = $('#l3-mx'), sum = $('#l3-sum'), rotBox = $('#l3-rot'), parBox = $('#l3-par'), rmw = $('#l3-rmw');
  const S = { obj: 'tetra', gid: 'SE3', sel: 0, selKey: 'dist', P: {}, r: null, rows: null, yaw: -0.75, pitch: 0.42 };
  MX.GROUPS3.forEach(id => { S.P[id] = MX.defaults(id); });
  const PRE = { tr: ['SE3', { rmode: 'aa', th: 0, tx: 0.5, ty: 0.3, tz: 0.2 }], rot: ['SO3', { rmode: 'aa', az: 40, el: 30, th: 70 }], ref: ['O3', { rmode: 'aa', th: 0, refl: true }], usc: ['Sim3', { s: 1.5, rmode: 'aa', th: 0, refl: false, tx: 0, ty: 0, tz: 0 }], nsc: ['GL3', { A: [[1.5, 0, 0], [0, 0.7, 0], [0, 0, 1.1]] }], sh: ['SL3', { A: [[1, 0.6, 0], [0, 1, 0], [0, 0, 1]] }], rig: ['SE3', { rmode: 'aa', az: 120, el: 20, th: 50, tx: 0.4, ty: -0.2, tz: 0.3 }], gl: ['GL3', null] };
  segBtns($('#l3-obj'), Object.keys(MX.OBJ3).map(k => [k, MX.OBJ3[k].label]), S.obj, v => { S.obj = v; S.sel = -1; compute(); });
  segBtns($('#l3-grp'), MX.GROUPS3.map(id => [id, gnm(id)]), S.gid, v => { S.gid = v; ui(); compute(); });
  seg($('#l3-rm'), 'm', m => {
    const p = S.P[S.gid]; if (!('rmode' in p)) return; const r = MX.build(S.gid, p);
    if (r.ok && r.rot) { const R = r.rot.R, q = MX.R2q(R);
      if (m === 'eu') { const e = MX.R2euler(R); p.ya = e.psi / MX.DEG; p.pi = e.theta / MX.DEG; p.ro = e.phi / MX.DEG; }
      else if (m === 'q') { p.qw = q[0]; p.qx = q[1]; p.qy = q[2]; p.qz = q[3]; }
      else { const a = MX.q2axisAngle(q); let az = Math.atan2(a.n[1], a.n[0]) / MX.DEG; if (az < 0) az += 360; p.az = az; p.el = Math.asin(Math.max(-1, Math.min(1, a.n[2]))) / MX.DEG; p.th = a.th / MX.DEG; } }
    p.rmode = m; ui(); compute();
  });
  $$('#l3-pre button').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.p;
    if (k === 'id') S.P[S.gid] = identityParams(S.gid, S.P[S.gid]);
    else { const pr = PRE[k]; S.gid = pr[0]; S.P[S.gid] = pr[1] ? Object.assign(MX.defaults(S.gid), JSON.parse(JSON.stringify(pr[1]))) : MX.defaults(S.gid); setPressed($('#l3-grp'), S.gid); }
    ui(); compute();
  }));
  function ui() { const p = S.P[S.gid]; const hasR = 'rmode' in p; rmw.hidden = !hasR; if (hasR) setPressed($('#l3-rm'), p.rmode, 'm'); paramUI(parBox, S.gid, p, 'l3', compute); }
  function compute() {
    const obj = MX.OBJ3[S.obj]; S.r = MX.build(S.gid, S.P[S.gid]);
    S.rows = S.r.ok ? MX.inspect(obj, null, S.r.M, 3, S.gid) : null;
    if (S.rows) { let i = S.rows.findIndex(r => r.key === S.selKey); if (S.sel >= 0 && S.sel < S.rows.length && S.rows[S.sel].key === S.selKey) i = S.sel; S.sel = i >= 0 ? i : 0; S.selKey = S.rows[S.sel].key; }
    render();
  }
  function render() {
    const obj = MX.OBJ3[S.obj], g = MX.G[S.gid];
    if (!S.r.ok) {
      mxo.innerHTML = '<div class="msg bad">' + esc(S.r.why) + '</div>' + (S.r.fixable ? '<button class="btn" type="button" id="l3-fix">Skalakan ke det 1 (A/∛det A)</button>' : '');
      const fb = $('#l3-fix'); if (fb) fb.addEventListener('click', () => { const p = S.P[S.gid]; p.A = MX.scal(p.A, 1 / Math.cbrt(MX.det(p.A))); ui(); compute(); });
      sum.innerHTML = '<div><b>G</b> = ' + gnm(S.gid) + ': ' + esc(g.repr) + '</div><div>Tidak ada unsur grup yang diterapkan; tabel dikosongkan.</div>'; rotBox.innerHTML = ''; tb.innerHTML = ''; proof.innerHTML = ''; draw(); return;
    }
    const M = S.r.M, cl = MX.classify(M, 3);
    mxo.innerHTML = '<div><b>M</b> = ' + mxN(M) + '</div><div><b>det A</b> = ' + fnum(cl.detA) + '</div>';
    const keep = obj.props.map(p => p.key).filter((k, i, a) => a.indexOf(k) === i && MX.guaranteed(k, S.gid)).map(k => MX.PNAME[k]);
    const chg = S.rows.filter(r => r.verdict === 'changed').map(r => r.label);
    sum.innerHTML = '<div><b>Yang ditransformasikan</b>: ' + esc(obj.label.toLowerCase()) + '</div><div><b>Grup yang bertindak</b>: G = ' + gnm(S.gid) + ', ' + esc(g.repr) + '</div><div><b>Unsur ini anggota</b>: ' + cl.groups.map(gnm).join(', ') + '</div><div class="c-y"><b>Dipertahankan oleh G (teorema)</b>: ' + (keep.join(', ') || '—') + '</div><div><b>Berubah pada unsur ini</b>: ' + (chg.map(esc).join('; ') || '—') + '</div>';
    if (S.r.rot) {
      const R = S.r.rot.R, q = S.r.rot.q, e = MX.R2euler(R), aa = MX.q2axisAngle(q);
      const dmax = (A, B) => Math.max(...A.map((r, i) => Math.max(...r.map((v, j) => Math.abs(v - B[i][j])))));
      const p = S.P[S.gid];
      rotBox.innerHTML = '<div class="grid2 ro" style="margin:6px 0 10px"><div><b>R</b> = ' + mxN(R) + '</div><div><b>q</b> = (' + q.map(v => fnum(v)).join(', ') + ')<br><b>−q</b> = (' + q.map(v => fnum(-v)).join(', ') + ')' +
        (p.rmode === 'q' ? '<br>masukan (' + [p.qw, p.qx, p.qy, p.qz].map(fnum).join(', ') + '), |q| = ' + fnum(S.r.rot.qnorm) + ' → dinormalkan' : '') + '</div>' +
        '<div><b>sumbu-sudut</b>: n = (' + aa.n.map(v => fnum(v)).join(', ') + '), θ = ' + fnum(aa.th / MX.DEG) + '°</div><div><b>Euler ZYX</b>: ψ = ' + fnum(e.psi / MX.DEG) + '°, θ = ' + fnum(e.theta / MX.DEG) + '°, φ = ' + fnum(e.phi / MX.DEG) + '°' + (e.gimbal ? '<br><span class="warn">gimbal lock: θ = ±90°, hanya ψ ∓ φ yang tertentu</span>' : '') + '</div>' +
        '<div class="c-y"><b>pemeriksaan</b>: max|R(q) − R| = ' + fnum(dmax(MX.q2R(q), R)) + '; max|R(−q) − R| = ' + fnum(dmax(MX.q2R(q.map(v => -v)), R)) + '; max|R(ψ,θ,φ) − R| = ' + fnum(dmax(MX.eulerZYX(e.psi, e.theta, e.phi), R)) + '</div>' +
        (p.refl ? '<div><b>pencerminan</b>: unsur = R·diag(1, 1, −1), det = −1; perbandingan di atas untuk bagian rotasi R.</div>' : '') + '</div>';
    } else rotBox.innerHTML = '';
    tb.innerHTML = rowsHTML(S.rows, S.sel); proof.innerHTML = S.rows[S.sel] ? proofHTML(S.rows[S.sel], S.gid) : ''; draw();
  }
  tb.addEventListener('click', e => { const tr = e.target.closest('tr'); if (!tr) return; S.sel = +tr.dataset.i; S.selKey = S.rows[S.sel].key; render(); });
  let last = [0, 0];
  dragOn(cv, { hit: () => 1, start: (w, s) => { last = s; }, move: (w, s) => { S.yaw -= (s[0] - last[0]) * 0.01; S.pitch = Math.max(-1.4, Math.min(1.4, S.pitch + (s[1] - last[1]) * 0.01)); last = s; draw(); } });
  function draw() {
    const G = ctx(cv), x = G.x; const pr = cam(G.W, G.H, S.yaw, S.pitch, Math.min(G.W, G.H) * 0.27, 9);
    [[1, 0, 0, 'x'], [0, 1, 0, 'y'], [0, 0, 1, 'z']].forEach(a => { const p1 = pr(sc3(a, -1.6)), p2 = pr(sc3(a, 1.6)); seg2(x, p1[0], p1[1], p2[0], p2[1], P.rule, 1, [2, 4]); lab(x, a[3], p2[0] + 4, p2[1], P.mut, 'left', 'middle', 12); });
    const obj = MX.OBJ3[S.obj], geo = obj.geo(), d = obj.draw, I = MX.eye(4), M = S.r.ok ? S.r.M : null; const row = S.rows && S.rows[S.sel];
    const mp = (Mx, p) => pr(MX.applyH(Mx, p).p);
    const line = (Mx, a, b, col, w, dash) => { const A = mp(Mx, a), B = mp(Mx, b); seg2(x, A[0], A[1], B[0], B[1], col, w, dash); };
    const sph = r => { const L = []; for (let t = 30; t < 180; t += 30) { const o = []; for (let i = 0; i <= 48; i++) { const f = i / 48 * TAU; o.push([r * Math.sin(t * DEG) * Math.cos(f), r * Math.sin(t * DEG) * Math.sin(f), r * Math.cos(t * DEG)]); } L.push(o); } for (let f = 0; f < 180; f += 30) { const o = []; for (let i = 0; i <= 48; i++) { const t = i / 48 * TAU; o.push([r * Math.sin(t) * Math.cos(f * DEG), r * Math.sin(t) * Math.sin(f * DEG), r * Math.cos(t)]); } L.push(o); } return L; };
    const layer = (Mx, col, w, alpha) => {
      x.globalAlpha = alpha;
      if (d.tetra) { const k = d.tetra; [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]].forEach(e => line(Mx, geo.P[k[e[0]]], geo.P[k[e[1]]], col, w)); }
      if (d.cube) for (let i = 0; i < 8; i++) for (const b of [1, 2, 4]) if (!(i & b)) line(Mx, geo.P['V' + i], geo.P['V' + (i | b)], col, w);
      if (d.grid3) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { line(Mx, geo.P['g0' + i + j], geo.P['g2' + i + j], col, w * 0.7); line(Mx, geo.P['g' + i + '0' + j], geo.P['g' + i + '2' + j], col, w * 0.7); line(Mx, geo.P['g' + i + j + '0'], geo.P['g' + i + j + '2'], col, w * 0.7); }
      if (d.sphere) sph(d.sphere).forEach(c => path(x, c.map(p => mp(Mx, p)), col, w * 0.7));
      if (d.frame) [['X', 'x'], ['Y', 'y'], ['Z', 'z']].forEach(a => { const O = mp(Mx, geo.P.O), E = mp(Mx, geo.P[a[0]]); arrow(x, O[0], O[1], E[0], E[1], col, w + 0.8, 10); lab(x, a[1], E[0] + 6, E[1] - 4, col, 'left', 'bottom', 13); });
      if (d.vecs) d.vecs.forEach(k => { const O = mp(Mx, geo.P.O), E = mp(Mx, MX.vadd(geo.P.O, geo.V[k])); arrow(x, O[0], O[1], E[0], E[1], col, w, 9); lab(x, k, E[0] + 5, E[1] - 3, col, 'left', 'bottom', 12); });
      (d.pts || []).forEach(k => { const q = mp(Mx, geo.P[k]); dot(x, q[0], q[1], 3.8, col); });
      x.globalAlpha = 1;
    };
    layer(I, P.blue, 1.4, 0.7);
    if (M) layer(M, P.red, 2.2, 1);
    if (row && M && row.verdict !== 'undef' && row.verdict !== 'inconsistent') {
      const ok = HI_OK[row.verdict]; const col = ok ? P.yel : P.mut, dash = ok ? null : [6, 5];
      row.pts.forEach(pl => { if (pl.length === 1) { const q = mp(M, geo.P[pl[0]]); x.strokeStyle = col; x.lineWidth = 3; x.beginPath(); x.arc(q[0], q[1], 10, 0, TAU); x.stroke(); return; } for (let i = 1; i < pl.length; i++) { line(I, geo.P[pl[i - 1]], geo.P[pl[i]], AL(col, 0.7), 2.5, dash); line(M, geo.P[pl[i - 1]], geo.P[pl[i]], col, 4, dash); } });
      if (row.conic && d.sphere) sph(d.sphere).filter((_, i) => i === 2 || i === 5).forEach(c => path(x, c.map(p => mp(M, p)), col, 4, dash));
    }
    if (!M) lab(x, 'transformasi tidak sah: tidak diterapkan', G.W / 2, 18, P.red, 'center', 'top', 13);
  }
  ui(); compute();
  return draw;
});
