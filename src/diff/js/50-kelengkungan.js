/* 3.5 Kelengkungan, holonomi, kelengkungan seksional, geodesik, variasi */
const SADDLE = DG.chart({ id: 'saddle', name: 'pelana monyet z = ½(x³ − 3xy²)', coords: ['x', 'y'], labels: ['x', 'y'],
  g: [['1+(1.5*(x^2-y^2))^2', '1.5*(x^2-y^2)*(-3*x*y)'], ['1.5*(x^2-y^2)*(-3*x*y)', '1+(3*x*y)^2']], X: ['x', 'y', '0.5*(x^3-3*x*y^2)'], inv: p => [p[0], p[1]], dom: [[-1, 1], [-1, 1]] });
const HALFX = DG.chart({ id: 'halfX', name: 'setengah bidang atas', coords: ['x', 'y'], labels: ['x', 'y'], g: [['1/y^2', '0'], ['0', '1/y^2']], X: ['x', 'y-1', '0'], K: '-1', inv: p => [p[0], p[1] + 1], ok: x => x[1] > 1e-3, inDom: x => x[1] > 0, dom: [[-2, 2], [0.02, 3]] });
const EDISKX = DG.chart({ id: 'ediskX', name: 'cakram buka, metrik Euklides', coords: ['x', 'y'], labels: ['x', 'y'], g: [['1', '0'], ['0', '1']], X: ['x', 'y', '0'], K: '0', inv: p => [p[0], p[1]], ok: x => x[0] * x[0] + x[1] * x[1] < 1, inDom: x => x[0] * x[0] + x[1] * x[1] < 1, dom: [[-0.99, 0.99], [-0.99, 0.99]] });
/* bingkai ortonormal di p: vektor satuan bersudut a terhadap ∂₁ */
function unitDir(ch, x, a) {
  const g = ch.g(x), e1 = [1 / Math.sqrt(g[0][0]), 0], w2 = [-g[0][1] / g[0][0], 1], n2 = Math.sqrt(DG.gdot(g, w2, w2)), e2 = [w2[0] / n2, w2[1] / n2];
  return [Math.cos(a) * e1[0] + Math.sin(a) * e2[0], Math.cos(a) * e1[1] + Math.sin(a) * e2[1]];
}
function chartPanel(cv, dom, draw, onMove) {
  const vw = () => { const r = cv.getBoundingClientRect(); return view(r.width, r.height, dom()[0][0], dom()[0][1], dom()[1][0], dom()[1][1], 14); };
  dragOn(cv, { hit: () => 'p', move: (w, p) => { const V = vw(), d = dom(); onMove([clamp(V.ix(p[0]), d[0][0], d[0][1]), clamp(V.iy(p[1]), d[1][0], d[1][1])]); draw(); } });
  return vw;
}

widget('dv-curv', el => {
  const cv = $('#cu-cv', el), cc = $('#cu-ch', el), ro = $('#cu-ro', el);
  const SU = { bola: DG.CH.sph, torus: DG.CH.torus, paraboloid: DG.CH.parab, hiperboloid: DG.CH.hyp, 'pelana monyet': SADDLE, silinder: DG.CH.cyl, kerucut: DG.CH.cone };
  const X0 = { bola: [1.0, 0.5], torus: [0.6, 0.4], paraboloid: [0.5, 0.3], hiperboloid: [0.4, 0.8], 'pelana monyet': [0.4, 0.3], silinder: [0.5, 0.2], kerucut: [0.8, 0.4] };
  let sid = 'torus', mode = 'K', x = X0.torus.slice(); const CC = {};
  const S = scene3(cv, { redraw: () => draw(), R: 2.1 });
  segBtns($('#cu-s', el), Object.keys(SU).map(k => [k, k]), sid, v => { sid = v; x = X0[v].slice(); S.st.R = { bola: 1.25, torus: 2.1, paraboloid: 1.5, hiperboloid: 1.7, 'pelana monyet': 1.3, silinder: 1.4, kerucut: 1.3 }[v]; draw(); });
  $$('#cu-c button', el).forEach(b => b.addEventListener('click', () => { mode = b.dataset.v; setPressed($('#cu-c', el), mode); draw(); }));
  const vw = chartPanel(cc, () => SU[sid].dom, () => draw(), q => { x = q; });
  function draw() {
    const ch = SU[sid], ms = meshOf(ch, 44, 44), key = sid + mode;
    if (!CC[key]) { let mx = 1e-9; const vals = ms.x.map(r => r.map(q => { try { const e = DG.extrinsic(ch, q); const v = mode === 'K' ? DG.curvature(ch, q).K : Math.abs(e.H); mx = Math.max(mx, Math.abs(v)); return v; } catch (e) { return NaN; } }));
      CC[key] = vals.map(r => r.map(v => (isFinite(v) ? kcol(v, mx * 0.7) : P.mut))); }
    S.begin(); S.surf(ms, (i, j) => CC[key][i][j], { alpha: 0.92 }); S.dot(ch.X(x), P.ink, 5, 'p'); S.end();
    const c = ctx(cc), V = vw(), d = ch.dom; gridLines({ x: c.x, X: V.X, Y: V.Y }, d, 8); dot(c.x, V.X(x[0]), V.Y(x[1]), 6, P.ink, P.bg);
    try {
      const cvp = DG.curvature(ch, x), e = DG.extrinsic(ch, x), chk = DG.riemannChecks(cvp);
      ro.innerHTML = kv([['p (' + ch.labels.join(', ') + ')', vT(x, 3)], ['R₁₂₁₂', fN(cvp.Rl[0][1][0][1], 8)], ['Ric_ij', mT(cvp.Ric, 6)], ['K g_ij', mT(cvp.g.map(r => r.map(v => v * cvp.K)), 6) + ' (= Ric di dimensi 2)'],
        ['S', fN(cvp.S, 9) + ' = 2K'], ['K dari g', fN(cvp.K, 10)], ['K = det II/det I', fN(e.K, 10) + ' ' + badge(Math.abs(e.K - cvp.K) < 1e-8 * Math.max(1, Math.abs(cvp.K)) ? 'inv' : 'fail')],
        ['H, k₁, k₂ (ekstrinsik)', fN(Math.abs(e.H), 6) + ', ' + fN(e.k1, 5) + ', ' + fN(e.k2, 5)], ['simetri & Bianchi I', 'sisa relatif ≤ ' + eT(Math.max(chk.antisym12, chk.antisym34, chk.pair, chk.bianchi1))]]);
    } catch (er) { errBox(ro, er); }
  }
  return draw;
});

widget('dv-holo', el => {
  const cc = $('#ho-ch', el), pl = $('#ho-pl', el), ro = $('#ho-ro', el);
  const SU = { bola: [DG.CH.sph, [1.1, 0.3], 0.5], torus: [DG.CH.torus, [2.3, 0.4], 0.5], paraboloid: [DG.CH.parab, [0.3, 0.2], 0.5], hiperboloid: [DG.CH.hyp, [0.2, 0.5], 0.5], 'pelana monyet': [SADDLE, [0.3, -0.2], 0.4], 'cakram Poincaré': [DISKX, [0.3, 0.2], 0.25] };
  let sid = 'torus', x = SU.torus[1].slice(), res = null, key = '';
  segBtns($('#ho-s', el), Object.keys(SU).map(k => [k, k]), sid, v => { sid = v; x = SU[v][1].slice(); draw(); });
  const vw = chartPanel(cc, () => SU[sid][0].dom, () => draw(), q => { x = q; });
  const area = (ch, c, r) => DG.quad2((rr, a) => Math.sqrt(Math.abs(DG.det(ch.g([c[0] + rr * Math.cos(a), c[1] + rr * Math.sin(a)])))) * rr, 0, r, 0, DG.TAU, 4, 12);
  function compute() {
    const [ch, , e0] = SU[sid], out = [];
    for (let k = 0; k < 6; k++) { const e = e0 * Math.pow(0.6, k), tr = DG.transport(ch, DG.circlePath(x, e), [1, 0], 360), ang = DG.rotAngle(ch.g(tr[0].x), [1, 0], tr[tr.length - 1].V), A = area(ch, x, e); out.push({ e: e, ang: ang, A: A, r: ang / A }); }
    return { seq: out, K: DG.curvature(ch, x).K };
  }
  /* tabel loop khas, sekali */
  const TAB = (() => {
    const rows = [], TA = DG.TAU, run = (ch, f, V0) => { const tr = DG.transport(ch, f, V0, 720); return DG.rotAngle(ch.g(tr[0].x), V0, tr[tr.length - 1].V); };
    const add = (nm, a, k, hyp) => rows.push('<tr><td>' + nm + '</td><td class="v">' + fN(a, 7) + '</td><td class="v">' + (k === null ? '—' : fN(DG.wrap(k), 7)) + '</td><td>' + hyp + '</td></tr>');
    const t0 = 1.0; add('bola: lintang θ = 1', run(DG.CH.sph, t => ({ x: [t0, -Math.PI + TA * t], xd: [0, TA] }), [1, 0]), 2 * Math.PI * (1 - Math.cos(t0)), badge('ok') + ' membatasi tudung');
    add('bidang: lingkaran', run(DG.CH.plane, DG.circlePath([0, 0], 1), [1, 0]), 0, badge('ok') + ' K = 0');
    add('silinder: keliling', run(DG.CH.cyl, t => ({ x: [-Math.PI + TA * t, 0], xd: [TA, 0] }), [1, 0.3]), null, 'tidak membatasi cakram; K = 0 dan holonomi trivial');
    add('kerucut α = 0.5: keliling puncak', run(DG.CH.cone, t => ({ x: [0.8, -Math.PI + TA * t], xd: [0, TA] }), [1, 0]), null, badge('no') + ' memuat puncak; defisit 2π(1 − sin α)');
    add('torus: ekuator luar', run(DG.CH.torus, t => ({ x: [0, -Math.PI + TA * t], xd: [0, TA] }), [1, 0]), null, 'tidak membatasi cakram; geodesik, holonomi trivial');
    add('paraboloid: lingkaran ρ = 0.8', run(DG.CH.parab, DG.circlePath([0, 0], 0.8), [1, 0]), DG.intKDisk('parab', [0, 0], 0.8), badge('ok'));
    add('hiperboloid: lingkaran kecil', run(DG.CH.hyp, DG.circlePath([0.2, 0.5], 0.5), [1, 0]), DG.intKDisk('hyp', [0.2, 0.5], 0.5), badge('ok') + ' K < 0: putar mundur');
    return '<div class="scroll"><table class="inv-tab"><thead><tr><th>Loop</th><th>Δϑ (transport)</th><th>∬K dA mod 2π</th><th>Hipotesis Gauss–Bonnet lokal</th></tr></thead><tbody>' + rows.join('') + '</tbody></table></div>';
  })();
  function draw() {
    const ch = SU[sid][0], k2 = sid + x.map(v => v.toFixed(3)).join();
    if (k2 !== key) { key = k2; try { res = compute(); } catch (e) { res = { err: e }; } }
    const c = ctx(cc), V = vw(), d = ch.dom; gridLines({ x: c.x, X: V.X, Y: V.Y }, d, 8);
    if (sid === 'cakram Poincaré') { c.x.strokeStyle = P.ink; c.x.lineWidth = 1.4; c.x.beginPath(); c.x.arc(V.X(0), V.Y(0), V.X(1) - V.X(0), 0, TAU); c.x.stroke(); }
    if (res && !res.err) res.seq.forEach((q, i) => { c.x.strokeStyle = AL(P.yelt, 1 - i * 0.13); c.x.lineWidth = 1.6; c.x.beginPath(); c.x.ellipse(V.X(x[0]), V.Y(x[1]), q.e * V.s, q.e * V.s, 0, 0, TAU); c.x.stroke(); });
    dot(c.x, V.X(x[0]), V.Y(x[1]), 6, P.ink, P.bg);
    if (res.err) { errBox(ro, res.err); return; }
    const p2 = ctx(pl), seq = res.seq, ys = seq.map(q => q.r).concat([res.K]), lo = Math.min(...ys), hi = Math.max(...ys), pad = Math.max(0.05, (hi - lo) * 0.3);
    const W = plotView(p2.W, p2.H, 0, seq[0].e * 1.08, lo - pad, hi + pad, 24);
    seg2(p2.x, W.X(0), W.Y(res.K), W.X(seq[0].e * 1.08), W.Y(res.K), P.yel, 2.2); lbl(p2.x, 'K(p) = ' + fN(res.K, 5), W.X(seq[0].e * 0.55), W.Y(res.K) - 12, P.yelt, 'left', 12);
    path(p2.x, seq.map(q => [W.X(q.e), W.Y(q.r)]), AL(P.ink, 0.4), 1.2); seq.forEach(q => dot(p2.x, W.X(q.e), W.Y(q.r), 4.5, P.ink));
    lbl(p2.x, 'ε →', p2.W - 30, p2.H - 10, P.mut, 'left', 12); lbl(p2.x, '0', W.X(0) + 2, p2.H - 10, P.mut, 'left', 12);
    const last = seq[seq.length - 1];
    ro.innerHTML = kv([['p', vT(x, 3) + ' di ' + esc(ch.name)], ['K(p)', fN(res.K, 9)], ['ε terkecil', fN(last.e, 4) + ': Δϑ = ' + fN(last.ang, 8) + ', A = ' + fN(last.A, 8) + ', Δϑ/A = ' + fN(last.r, 8)],
      ['konvergensi', 'selisih Δϑ/A − K: ' + seq.map(q => eT(Math.abs(q.r - res.K))).join(' → ') + ' (bukti numerik, bukan bukti)']]) + TAB;
  }
  return draw;
});

widget('dv-sect', el => {
  const cv = $('#sc-cv', el), ro = $('#sc-ro', el);
  const MM = { 'S³': [DG.CH.S3, [[0.2, 2.9], [0.2, 2.9], [-3, 3]], [1.0, 1.2, 0.3]], 'H³': [DG.CH.H3, [[0.2, 2.5], [0.2, 2.9], [-3, 3]], [0.8, 1.2, 0.3]], 'S² × ℝ': [DG.CH.S2R, [[0.2, 2.9], [-3, 3], [-2, 2]], [1.0, 0.3, 0]], Heisenberg: [DG.CH.heis, [[-1.5, 1.5], [-1.5, 1.5], [-1.5, 1.5]], [0.5, -0.2, 0.3]] };
  let mid = 'Heisenberg', par = null, cache = null, key = '';
  const S = scene3(cv, { redraw: () => draw(), R: 1.2 });
  segBtns($('#sc-m', el), Object.keys(MM).map(k => [k, k]), mid, v => { mid = v; ui(); });
  function ui() { const [ch, d, x0] = MM[mid]; par = rngUI($('#sc-par', el), ch.labels.map((l, i) => ({ k: 'x' + i, l: l, min: d[i][0], max: d[i][1], step: 0.01, v: x0[i] })), () => draw()); draw(); }
  const nr = v => { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; };
  function compute(ch, x) {
    const cv3 = DG.curvature(ch, x), E = DG.symEig(cv3.g), F = [0, 1, 2].map(i => [0, 1, 2].map(j => E.vecs[i][j] / Math.sqrt(E.vals[j]))); // kolom ortonormal
    const toC = a => [0, 1, 2].map(i => F[i][0] * a[0] + F[i][1] * a[1] + F[i][2] * a[2]);
    const Kn = n => { const r0 = Math.abs(n[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], a = nr(DG.x3(n, r0)), b = DG.x3(n, a); return DG.sectional(cv3, toC(a), toC(b)); };
    const nu = 26, nv = 40, Pm = [], Kv = []; let lo = Infinity, hi = -Infinity;
    for (let i = 0; i < nu; i++) { Pm.push([]); Kv.push([]); for (let j = 0; j < nv; j++) { const th = Math.PI * i / (nu - 1), ph = DG.TAU * j / (nv - 1), n = [Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph), Math.cos(th)]; Pm[i].push(n); const k = Kn(n); Kv[i].push(k); lo = Math.min(lo, k); hi = Math.max(hi, k); } }
    const ricO = DG.mmul(DG.mmul(DG.tr(F), cv3.Ric), F), rev = DG.symEig(ricO).vals.sort((a, b) => a - b), b1 = DG.riemannChecks(cv3).bianchi1, b2 = DG.bianchi2(ch, x).rel;
    return { P: Pm, K: Kv, lo: lo, hi: hi, frame: [Kn([0, 0, 1]), Kn([0, 1, 0]), Kn([1, 0, 0])], ric: rev, S: cv3.S, b1: b1, b2: b2, F: F };
  }
  function draw() {
    const [ch] = MM[mid], x = ch.labels.map((_, i) => par['x' + i]), k2 = mid + x.map(v => v.toFixed(3)).join();
    if (k2 !== key) { key = k2; try { cache = compute(ch, x); } catch (e) { cache = { err: e }; } }
    if (cache.err) { errBox(ro, cache.err); return; }
    const sc = Math.max(0.25, Math.abs(cache.lo), Math.abs(cache.hi));
    S.begin(); S.surf({ P: cache.P }, (i, j) => kcol(cache.K[i][j], sc), { alpha: 0.95 });
    ['e₁', 'e₂', 'e₃'].forEach((l, i) => { const v = [0, 0, 0]; v[i] = 1.35; S.arrow([0, 0, 0], v, P.ink, 1.4, l); });
    S.end();
    ro.innerHTML = kv([['p', vT(x, 3) + ' di ' + esc(ch.name)], ['rentang K(σ)', '[' + fN(cache.lo, 6) + ', ' + fN(cache.hi, 6) + ']'],
      ['K(e₁e₂), K(e₁e₃), K(e₂e₃)', fN(cache.frame[0], 6) + ', ' + fN(cache.frame[1], 6) + ', ' + fN(cache.frame[2], 6) + ' (bingkai ortonormal dari g)'],
      ['nilai eigen Ricci', vT(cache.ric, 6)], ['S', fN(cache.S, 9)], ['Bianchi I, II (sisa relatif)', eT(cache.b1) + ', ' + eT(cache.b2)],
      ['catatan', mid === 'Heisenberg' ? 'Bingkai di sini ortonormal untuk g di p, bukan bingkai invarian kiri Milnor; rentang K(σ) tetap [−3/4, 1/4] dan S = −1/2 di setiap titik (homogen).' : mid === 'S² × ℝ' ? 'Bidang yang memuat arah ℝ punya K = 0; bidang singgung S² punya K = 1.' : 'Ruang bentuk ruang (space form): K(σ) sama untuk semua bidang dan semua titik.']]);
  }
  ui();
  return draw;
});

widget('dv-geo', el => {
  const cv = $('#ge-cv', el), cc = $('#ge-ch', el), ro = $('#ge-ro', el);
  const sph = DG.CH.sph;
  const MD = { 'bidang (Kartesius)': [DG.CH.plane, [-1.2, -0.8], 2], 'bidang (polar)': [DG.CH.polar, [1.2, -1.0], 2], bola: [sph, [1.6, -2.0], 1.25], torus: [DG.CH.torus, [0.5, -2.5], 2.1],
    paraboloid: [DG.CH.parab, [-0.9, -0.8], 1.5], hiperboloid: [DG.CH.hyp, [-0.6, -2.0], 1.7], kerucut: [DG.CH.cone, [1.3, -1.5], 1.3], 'pelana monyet': [SADDLE, [-0.8, -0.6], 1.3],
    'cakram Poincaré': [DISKX, [-0.5, -0.3], 1.05], 'setengah bidang': [HALFX, [-1.2, 0.5], 2], 'cakram Euklides (tidak lengkap)': [EDISKX, [-0.4, -0.2], 1.05] };
  let mid = 'bola', x0 = MD.bola[1].slice(), fan = 1;
  const par = rngUI($('#ge-par', el), [{ k: 'a', l: 'arah ψ', min: -3.14, max: 3.14, step: 0.01, v: 0.9, f: v => fN(v * 180 / Math.PI, 0) + '°' }, { k: 'T', l: 'panjang T', min: 0.5, max: 12, step: 0.05, v: 6.28 }], () => draw());
  const S = scene3(cv, { redraw: () => draw(), R: 1.25 });
  segBtns($('#ge-s', el), Object.keys(MD).map(k => [k, k]), mid, v => { mid = v; x0 = MD[v][1].slice(); S.st.R = MD[v][2]; draw(); });
  $$('#ge-f button', el).forEach(b => b.addEventListener('click', () => { fan = +b.dataset.v; setPressed($('#ge-f', el), b.dataset.v); draw(); }));
  const vw = chartPanel(cc, () => MD[mid][0].dom, () => draw(), q => { x0 = q; });
  function shoot(a) {
    const ch = MD[mid][0], T = par.T, N = Math.max(200, Math.round(220 * T));
    if (mid === 'bola') { /* atlas stereografis */
      const P0 = sph.X(x0), w = DG.chartToAmbient(sph, x0, unitDir(sph, x0, a)), cid = DG.SURF.sphere.pick(P0), C = DG.CH[cid], xs = C.inv(P0), vs = DG.ambientToChart(C, xs, w);
      const r = DG.geodesic(cid, xs, vs, T, N, { atlas: 'sphere' }); r.disp = r.pts.map(p => ({ P: p.P, x: sph.inv(p.P) })); r.evP = r.events.map(e => DG.CH[e.to].X(e.x)); return r;
    }
    const r = DG.geodesic(ch, x0, unitDir(ch, x0, a), T, N); r.disp = r.pts.map(p => ({ P: p.P, x: p.x })); r.evP = []; return r;
  }
  function draw() {
    const [ch] = MD[mid], d = ch.dom, dirs = fan === 1 ? [par.a] : [-4, -3, -2, -1, 0, 1, 2, 3, 4].map(k => par.a + k * 0.17), rs = [];
    if (!ch.inDom(x0)) x0 = MD[mid][1].slice();
    dirs.forEach(a => { try { rs.push(shoot(a)); } catch (e) { rs.push({ err: e }); } });
    S.begin(); S.surf(meshOf(ch, 40, 40), null, { alpha: 0.5, base: P.mut });
    if (mid === 'cakram Poincaré' || mid === 'cakram Euklides (tidak lengkap)') { const o = []; for (let k = 0; k <= 100; k++) o.push([Math.cos(TAU * k / 100), Math.sin(TAU * k / 100), 0]); S.curve(o, P.ink, 1.6); }
    rs.forEach((r, i) => { if (r.err) return; S.curve(r.disp.map(q => q.P), i === (dirs.length - 1) / 2 ? P.blue : AL(P.blue, 0.6), i === (dirs.length - 1) / 2 ? 2.8 : 1.6); r.evP.forEach(q => S.dot(q, P.yel, 4)); });
    /* garis lurus chart, hanya untuk satu geodesik */
    if (fan === 1 && mid !== 'bola') { const v = unitDir(ch, x0, par.a), o = []; for (let t = 0; t <= par.T; t += 0.02) { const q = [x0[0] + t * v[0], x0[1] + t * v[1]]; if (!ch.inDom(q) || q[0] < d[0][0] || q[0] > d[0][1] || q[1] < d[1][0] || q[1] > d[1][1]) break; o.push(ch.X(q)); } S.curve(o, P.ink, 1.6, [5, 4]); }
    S.dot(ch.X(x0), P.blue, 5); S.end();
    const c = ctx(cc), V = vw(); gridLines({ x: c.x, X: V.X, Y: V.Y }, d, 8);
    $('#ge-l2', el).textContent = 'chart (' + ch.labels.join(', ') + ') · seret titik awal';
    rs.forEach((r, i) => { if (r.err) return; const pts = []; let prev = null;
      r.disp.forEach(q => { const p = [V.X(q.x[0]), V.Y(q.x[1])]; if (prev && Math.hypot(p[0] - prev[0], p[1] - prev[1]) > 80) { path(c.x, pts.splice(0), P.blue, 1.6); } pts.push(p); prev = p; });
      path(c.x, pts, i === (dirs.length - 1) / 2 ? P.blue : AL(P.blue, 0.6), i === (dirs.length - 1) / 2 ? 2.4 : 1.4); });
    if (fan === 1 && mid !== 'bola') { const v = unitDir(ch, x0, par.a); seg2(c.x, V.X(x0[0]), V.Y(x0[1]), V.X(x0[0] + 3 * v[0]), V.Y(x0[1] + 3 * v[1]), P.ink, 1.4, [5, 4]); }
    dot(c.x, V.X(x0[0]), V.Y(x0[1]), 6, P.blue, P.bg);
    const r = rs[(rs.length - 1) / 2];
    if (r.err) { errBox(ro, r.err); return; }
    const rows = [['titik awal', vT(x0, 3)], ['panjang ditempuh', fN(r.tEnd, 4) + ' dari T = ' + fN(par.T, 2) + ' (kecepatan satuan)'], ['drift g(γ̇,γ̇)', eT(r.drift) + ' ' + badge(r.drift < 1e-7 ? 'inv' : 'fail')]];
    if (mid === 'bola') { rows.push(['ganti chart', r.events.length + ' kali (N ↔ S)']); const P0 = sph.X(x0), PL = r.pts[r.pts.length - 1].P; if (Math.abs(par.T - DG.TAU) < 0.03) rows.push(['setelah 2π', 'jarak ke titik awal ' + eT(Math.hypot(PL[0] - P0[0], PL[1] - P0[1], PL[2] - P0[2])) + ': lingkaran besar menutup']); }
    rows.push(['berhenti', r.stop === 'domain' ? (mid.indexOf('Euklides') >= 0 ? '<b>keluar dari cakram pada t = ' + fN(r.tEnd, 4) + '</b>: geodesik tidak dapat diperpanjang di ruang ini, jadi (cakram, metrik Euklides) tidak lengkap.' : 'keluar dari domain chart yang digambar pada t = ' + fN(r.tEnd, 3)) : r.stop === 'singular' ? 'mencapai titik singular chart' : 'tidak; T tercapai']);
    if (mid === 'cakram Poincaré') { const q = r.pts[r.pts.length - 1].x; rows.push(['jarak Euklides ke tepi', fN(1 - Math.hypot(q[0], q[1]), 8) + ' > 0 untuk setiap T: tepi berjarak tak hingga (lengkap)']); }
    if (mid === 'bidang (polar)') rows.push(['catatan', 'Geodesik adalah garis lurus di bidang (lihat kanvas kiri) tetapi melengkung di chart (r, θ); garis lurus chart (putus-putus) bukan geodesik.']);
    ro.innerHTML = kv(rows);
  }
  return draw;
});

widget('dv-var', el => {
  const pl = $('#va-pl', el), ro = $('#va-ro', el);
  const par = rngUI($('#va-par', el), [{ k: 'F', l: 'Φ', min: 0.5, max: 5.9, step: 0.01, v: 2.5, f: v => fN(v / Math.PI, 2) + 'π' }], () => draw());
  const LE = (Phi, e) => { const s = Math.PI / Phi; let L = 0, E = 0; const f = ph => { const th = Math.PI / 2 + e * Math.sin(s * ph), d = e * s * Math.cos(s * ph); return d * d + Math.sin(th) ** 2; };
    L = DG.quad(ph => Math.sqrt(f(ph)), 0, Phi, 12, 16); E = 0.5 * DG.quad(f, 0, Phi, 12, 16); return [L, E]; };
  function draw() {
    const Phi = par.F, es = [], Ls = [], Es = []; for (let k = 0; k <= 80; k++) { const e = -0.6 + 1.2 * k / 80, r = LE(Phi, e); es.push(e); Ls.push(r[0]); Es.push(r[1]); }
    const c = ctx(pl), lo = Math.min(...Ls, ...Es), hi = Math.max(...Ls, ...Es), V = plotView(c.W, c.H, -0.62, 0.62, lo - 0.05 * (hi - lo + 0.1), hi + 0.05 * (hi - lo + 0.1), 24);
    seg2(c.x, V.X(0), V.Y(lo), V.X(0), V.Y(hi), AL(P.ink, 0.3), 1, [3, 3]);
    path(c.x, es.map((e, i) => [V.X(e), V.Y(Ls[i])]), P.ink, 2.2); path(c.x, es.map((e, i) => [V.X(e), V.Y(Es[i])]), P.blue, 2);
    lbl(c.x, 'L(ε)', V.X(0.45), V.Y(Ls[75]) - 12, P.ink, 'left', 12); lbl(c.x, 'E(ε)', V.X(0.45), V.Y(Es[75]) + 12, P.blue, 'left', 12); lbl(c.x, 'ε', c.W - 16, c.H - 10, P.mut, 'left', 12);
    const h = 1e-3, L0 = LE(Phi, 0)[0], d2 = (LE(Phi, h)[0] - 2 * L0 + LE(Phi, -h)[0]) / (h * h), an = Phi / 2 * (Math.PI * Math.PI / (Phi * Phi) - 1);
    ro.innerHTML = kv([['L(0)', fN(L0, 9) + ' = Φ'], ['L″(0) numerik', fN(d2, 5) + ' (beda hingga, h = 10⁻³)'], ['L″(0) analitik', fN(an, 5) + ' = (Φ/2)(π²/Φ² − 1)'],
      ['status', Phi < Math.PI - 1e-3 ? 'Φ < π: ε = 0 minimum lokal sepanjang variasi ini (sejalan dengan: busur ini terpendek).' : Phi > Math.PI + 1e-3 ? '<b>Φ > π</b>: busur melewati antipode (titik konjugat); ε = 0 maksimum sepanjang variasi ini, jadi geodesik ini bukan terpendek.' : 'Φ = π: titik konjugat tepat di ujung; variasi kedua nol.'],
      ['E dan L', 'E bergantung parametrisasi φ; titik kritisnya tetap ε = 0 karena geodesik berparameter kecepatan konstan.']]);
  }
  return draw;
});
