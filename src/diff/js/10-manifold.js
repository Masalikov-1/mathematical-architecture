/* 3.1 Manifold: penjelajah atlas dan laboratorium ruang singgung */
const TAU2 = DG.TAU;
/* chart tambahan untuk ganti basis */
const XCH = {
  parabP: DG.chart({ id: 'parabP', name: 'paraboloid (polar)', coords: ['r', 't'], labels: ['ρ', 'φ'], params: { a: 0.5 }, g: [['1+4*a^2*r^2', '0'], ['0', 'r^2']], X: ['r*cos(t)', 'r*sin(t)', 'a*r^2'],
    inv: p => [Math.hypot(p[0], p[1]), Math.atan2(p[1], p[0])], inDom: x => x[0] > 0, dom: [[0.02, 1.4], [-Math.PI, Math.PI]] }),
  torusS: DG.chart({ id: 'torusS', name: 'torus (sudut geser ψ = φ − θ)', coords: ['a', 'b'], labels: ['θ', 'ψ'], params: { R: DG.PARAMS.R, r: DG.PARAMS.r },
    g: [['r^2+(R+r*cos(a))^2', '(R+r*cos(a))^2'], ['(R+r*cos(a))^2', '(R+r*cos(a))^2']], X: ['(R+r*cos(a))*cos(a+b)', '(R+r*cos(a))*sin(a+b)', 'r*sin(a)'],
    inv: p => { const t = DG.CH.torus.inv(p); return [t[0], DG.wrap(t[1] - t[0])]; }, dom: [[-Math.PI, Math.PI], [-Math.PI, Math.PI]] }),
  hypZ: DG.chart({ id: 'hypZ', name: 'hiperboloid (z, φ)', coords: ['z', 'ph'], labels: ['z', 'φ'], g: [['(1+2*z^2)/(1+z^2)', '0'], ['0', '1+z^2']], X: ['sqrt(1+z^2)*cos(ph)', 'sqrt(1+z^2)*sin(ph)', 'z'],
    inv: p => [p[2], Math.atan2(p[1], p[0])], dom: [[-1.3, 1.3], [-Math.PI, Math.PI]] })
};
const Rz = (b, v) => [Math.cos(b) * v[0] - Math.sin(b) * v[1], Math.sin(b) * v[0] + Math.cos(b) * v[1], v[2]];

/* ---------- Tafel 3.1a: atlas ---------- */
widget('dv-atlas', el => {
  const cv = $('#at-cv', el), ca = $('#at-a', el), cb = $('#at-b', el), ro = $('#at-ro', el);
  const tor = DG.CH.torus, cylC = DG.CH.cyl, hypC = DG.CH.hyp;
  const angle2 = (inv, X, lab, zdom) => ({ /* atlas dua chart sudut untuk silinder/hiperboloid */
    A: { lab: [lab[0] + ' ∈ (−π,π)', lab[1]], dom: [[-Math.PI, Math.PI], zdom], to: P => { const x = inv(P); return Math.abs(Math.abs(x[0]) - Math.PI) < 1e-9 ? null : [x[0], x[1]]; }, from: x => X(x) },
    B: { lab: [lab[0] + '′ ∈ (0,2π)', lab[1]], dom: [[0, TAU2], zdom], to: P => { const x = inv(P); let t = x[0] < 0 ? x[0] + TAU2 : x[0]; return t < 1e-9 ? null : [t, x[1]]; }, from: x => X(x) },
    comp: xA => (xA[0] > 0 ? 0 : 1), trans: ['identitas: ' + lab[0] + '′ = ' + lab[0], 'geser: ' + lab[0] + '′ = ' + lab[0] + ' + 2π'],
    expr: c => [lab[0] === 'φ' ? 'u + ' + (c ? 2 * Math.PI : 0) : 'u', 'v'] });
  const M = {
    circle: Object.assign({ name: 'lingkaran S¹', dim: 1, P0: [Math.cos(2.2), Math.sin(2.2), 0] }, {
      A: { lab: ['θ ∈ (−π,π)'], dom: [[-Math.PI, Math.PI]], to: P => { const t = Math.atan2(P[1], P[0]); return Math.abs(Math.abs(t) - Math.PI) < 1e-9 ? null : [t]; }, from: x => [Math.cos(x[0]), Math.sin(x[0]), 0] },
      B: { lab: ['θ′ ∈ (0,2π)'], dom: [[0, TAU2]], to: P => { let t = Math.atan2(P[1], P[0]); if (t < 0) t += TAU2; return t < 1e-9 ? null : [t]; }, from: x => [Math.cos(x[0]), Math.sin(x[0]), 0] },
      comp: xA => (xA[0] > 0 ? 0 : 1), trans: ['θ′ = θ (setengah atas)', 'θ′ = θ + 2π (setengah bawah)'], expr: c => ['u + ' + (c ? 2 * Math.PI : 0)],
      missA: [[-1, 0, 0]], missB: [[1, 0, 0]] }),
    line: { name: 'garis ℝ', dim: 1, P0: [0.7, 0, 0],
      A: { lab: ['x (identitas)'], dom: [[-2, 2]], to: P => (Math.abs(P[0]) <= 2 ? [P[0]] : null), from: x => [x[0], 0, 0] },
      B: { lab: ['x′ = x³'], dom: [[-8, 8]], to: P => (Math.abs(P[0]) <= 2 ? [P[0] * P[0] * P[0]] : null), from: x => [Math.cbrt(x[0]), 0, 0] },
      comp: () => 0, trans: ['τ(x) = x³; τ⁻¹(y) = y^{1/3}'], expr: () => ['u^3'], missA: [], missB: [] },
    sphere: { name: 'bola S²', dim: 2, P0: DG.CH.sph.X([1.1, 0.6]), mesh: DG.CH.sph, R: 1.25,
      A: { lab: ['u', 'v'], dom: [[-2.4, 2.4], [-2.4, 2.4]], to: P => (P[2] > 1 - 1e-9 ? null : DG.CH.stN.inv(P)), from: x => DG.CH.stN.X(x), name: 'stereografis dari N' },
      B: { lab: ['u′', 'v′'], dom: [[-2.4, 2.4], [-2.4, 2.4]], to: P => (P[2] < -1 + 1e-9 ? null : DG.CH.stS.inv(P)), from: x => DG.CH.stS.X(x), name: 'stereografis dari S' },
      comp: () => 0, trans: ['(u′,v′) = (u,v)/(u²+v²)'], expr: () => ['u/(u^2+v^2)', 'v/(u^2+v^2)'], missA: [[0, 0, 1]], missB: [[0, 0, -1]] },
    torus: { name: 'torus T²', dim: 2, P0: tor.X([0.8, 2.0]), mesh: tor, R: 2.1,
      A: { lab: ['θ ∈ (−π,π)', 'φ ∈ (−π,π)'], dom: [[-Math.PI, Math.PI], [-Math.PI, Math.PI]], to: P => { const x = tor.inv(P); return Math.abs(Math.abs(x[0]) - Math.PI) < 1e-9 || Math.abs(Math.abs(x[1]) - Math.PI) < 1e-9 ? null : x; }, from: x => tor.X(x) },
      B: { lab: ['θ′ ∈ (0,2π)', 'φ′ ∈ (0,2π)'], dom: [[0, TAU2], [0, TAU2]], to: P => { const x = tor.inv(P).map(t => (t < 0 ? t + TAU2 : t)); return x[0] < 1e-9 || x[1] < 1e-9 ? null : x; }, from: x => tor.X(x) },
      comp: xA => (xA[0] > 0 ? 0 : 1) + (xA[1] > 0 ? 0 : 2), trans: ['(θ′,φ′) = (θ,φ)', '(θ′,φ′) = (θ+2π, φ)', '(θ′,φ′) = (θ, φ+2π)', '(θ′,φ′) = (θ+2π, φ+2π)'],
      expr: c => ['u + ' + (c & 1 ? 2 * Math.PI : 0), 'v + ' + (c & 2 ? 2 * Math.PI : 0)], missA: [], missB: [], gap: [tor.X([Math.PI, 0]), tor.X([0, Math.PI])] },
    cyl: Object.assign({ name: 'silinder', dim: 2, P0: cylC.X([2.0, 0.3]), mesh: cylC, R: 1.4 }, angle2(cylC.inv, cylC.X, ['φ', 'z'], [-1.2, 1.2])),
    parab: { name: 'paraboloid', dim: 2, P0: DG.CH.parab.X([0.6, 0.5]), mesh: DG.CH.parab, R: 1.5,
      A: { lab: ['x', 'y'], dom: [[-1.4, 1.4], [-1.4, 1.4]], to: P => (Math.max(Math.abs(P[0]), Math.abs(P[1])) <= 1.4 ? [P[0], P[1]] : null), from: x => DG.CH.parab.X(x), name: 'graf (global)' },
      B: { lab: ['ρ > 0', 'φ ∈ (−π,π)'], dom: [[0, 2], [-Math.PI, Math.PI]], to: P => { const r = Math.hypot(P[0], P[1]), t = Math.atan2(P[1], P[0]); return r < 1e-9 || Math.abs(Math.abs(t) - Math.PI) < 1e-9 ? null : [r, t]; }, from: x => XCH.parabP.X(x), name: 'polar' },
      comp: () => 0, trans: ['(ρ,φ) = (√(x²+y²), atan2(y,x))'], expr: () => ['sqrt(u^2+v^2)', '2*atan(v/(u+sqrt(u^2+v^2)))'], missA: [], missB: [[0, 0, 0]] },
    hyp: Object.assign({ name: 'hiperboloid', dim: 2, P0: hypC.X([0.3, 2.1]), mesh: hypC, R: 1.7 }, angle2(p => { const x = hypC.inv(p); return [x[1], x[0]]; }, x => hypC.X([x[1], x[0]]), ['φ', 's'], [-1.1, 1.1]))
  };
  M.cyl.missA = []; M.cyl.missB = []; M.hyp.missA = []; M.hyp.missB = [];
  let mid = 'sphere', Pp = M[mid].P0.slice();
  const S = scene3(cv, { redraw: () => draw(), R: 1.3 });
  segBtns($('#at-m', el), Object.keys(M).map(k => [k, M[k].name]), mid, v => { mid = v; Pp = M[v].P0.slice(); S.st.R = M[v].R || 1.3; S.st.pitch = M[v].dim === 1 ? 1.35 : 0.5; draw(); });
  const COMPC = () => [P.yel, P.blue, P.red, P.mut];
  const panels = { A: ca, B: cb };
  ['A', 'B'].forEach(w => dragOn(panels[w], { hit: () => w, move: (_, p) => {
    const m = M[mid], ch = m[w], c = ctx(panels[w]), dom = ch.dom;
    if (m.dim === 1) { const V = view(c.W, c.H, dom[0][0], dom[0][1], -1, 1, 22); const x = clamp(V.ix(p[0]), dom[0][0] + 1e-3, dom[0][1] - 1e-3); Pp = ch.from([x]); }
    else { const V = view(c.W, c.H, dom[0][0], dom[0][1], dom[1][0], dom[1][1], 18); const x = [clamp(V.ix(p[0]), dom[0][0] + 1e-3, dom[0][1] - 1e-3), clamp(V.iy(p[1]), dom[1][0] + 1e-3, dom[1][1] - 1e-3)]; Pp = ch.from(x); }
    draw(); } }));
  function drawPanel(w) {
    const m = M[mid], ch = m[w], dom = ch.dom, col = w === 'A' ? P.blue : P.red, x = ch.to(Pp);
    $('#at-l' + w.toLowerCase(), el).textContent = 'chart ' + w + (ch.name ? ': ' + ch.name : '') + ' · ' + ch.lab.join(', ');
    if (m.dim === 1) {
      const c = ctx(panels[w]), V = view(c.W, c.H, dom[0][0], dom[0][1], -1, 1, 22);
      seg2(c.x, V.X(dom[0][0]), V.Y(0), V.X(dom[0][1]), V.Y(0), col, 3);
      for (let k = Math.ceil(dom[0][0]); k <= dom[0][1]; k++) { seg2(c.x, V.X(k), V.Y(0) - 4, V.X(k), V.Y(0) + 4, P.mut, 1); lbl(c.x, String(k).replace('-', '−'), V.X(k), V.Y(0) + 16, P.mut, 'center', 11); }
      if (x) dot(c.x, V.X(x[0]), V.Y(0), 7, col, P.bg); else lbl(c.x, 'p ∉ U_' + w, c.W / 2, 24, P.mut, 'center');
      return;
    }
    const pn = panel2(panels[w], dom); gridLines(pn, dom, 8);
    pn.x.strokeStyle = col; pn.x.lineWidth = 2; pn.x.strokeRect(pn.X(dom[0][0]), pn.Y(dom[1][1]), pn.X(dom[0][1]) - pn.X(dom[0][0]), pn.Y(dom[1][0]) - pn.Y(dom[1][1]));
    if (x) { dot(pn.x, pn.X(x[0]), pn.Y(x[1]), 7, col, P.bg); lbl(pn.x, 'p', pn.X(x[0]) + 9, pn.Y(x[1]) - 9, col); }
    else lbl(pn.x, 'p ∉ U_' + w + ' (titik yang dikecualikan chart ini)', pn.W / 2, 22, P.mut, 'center');
  }
  function draw() {
    const m = M[mid];
    S.begin();
    if (m.dim === 1) {
      const pts = [];
      if (mid === 'circle') for (let k = 0; k <= 160; k++) pts.push([Math.cos(TAU2 * k / 160), Math.sin(TAU2 * k / 160), 0]);
      else for (let k = 0; k <= 40; k++) pts.push([-2 + 4 * k / 40, 0, 0]);
      const xa = m.A.to(Pp), cmp = xa ? m.comp(xa) : -1;
      for (let k = 0; k < pts.length - 1; k++) { const mid3 = [(pts[k][0] + pts[k + 1][0]) / 2, (pts[k][1] + pts[k + 1][1]) / 2, 0], a = m.A.to(mid3), b = m.B.to(mid3);
        const cc = a && b ? COMPC()[m.comp(a)] : a ? P.blue : b ? P.red : P.mut; S.curve([pts[k], pts[k + 1]], cc, 5); }
      m.missA.forEach(q => S.dot(q, P.blue, 6, '∉ U_A')); m.missB.forEach(q => S.dot(q, P.red, 6, '∉ U_B'));
      S.dot(Pp, P.ink, 6, 'p');
    } else {
      const ms = meshOf(m.mesh, 44, 44);
      S.surf(ms, (i, j) => { const q = ms.P[i][j]; if (!q) return P.mut; const a = m.A.to(q), b = m.B.to(q); return a && b ? COMPC()[m.comp(a)] : a ? P.blue : b ? P.red : P.mut; }, { alpha: 0.82 });
      m.missA.forEach(q => S.dot(q, P.blue, 6, '∉ U_A')); m.missB.forEach(q => S.dot(q, P.red, 6, '∉ U_B'));
      if (m.gap) m.gap.forEach(q => S.dot(q, P.ink, 6, '∉ U_A ∪ U_B'));
      if (mid === 'torus') { const ln = f => { const o = []; for (let k = 0; k <= 80; k++) o.push(f(-Math.PI + TAU2 * k / 80)); return o; };
        S.curve(ln(t => tor.X([Math.PI, t])), P.blue, 2, [5, 4]); S.curve(ln(t => tor.X([t, Math.PI])), P.blue, 2, [5, 4]);
        S.curve(ln(t => tor.X([0, t])), P.red, 2, [2, 4]); S.curve(ln(t => tor.X([t, 0])), P.red, 2, [2, 4]); }
      if (mid === 'cyl' || mid === 'hyp') { const ch = m.mesh, ln = (ph, c) => { const o = []; const d = ch.dom[mid === 'cyl' ? 1 : 0]; for (let k = 0; k <= 30; k++) { const s = d[0] + (d[1] - d[0]) * k / 30; o.push(mid === 'cyl' ? ch.X([ph, s]) : ch.X([s, ph])); } S.curve(o, c, 2.5, [5, 4]); };
        ln(Math.PI, P.blue); ln(0, P.red); }
      if (mid === 'parab') { const o = []; for (let k = 0; k <= 30; k++) o.push(DG.CH.parab.X([-1.4 * k / 30, 0])); S.curve(o, P.red, 2.5, [5, 4]); }
      S.dot(Pp, P.ink, 6, 'p');
    }
    S.end();
    drawPanel('A'); drawPanel('B');
    /* ringkasan */
    const xa = m.A.to(Pp), xb = m.B.to(Pp), rows = [['p ∈ ℝ³', vT(Pp, 3)], ['x_A(p)', xa ? vT(xa, 4) : 'p ∉ U_A'], ['x_B(p)', xb ? vT(xb, 4) : 'p ∉ U_B']];
    if (xa && xb) {
      const c = m.comp(xa), f = DG.vfun(m.expr(c), m.dim === 1 ? ['u'] : ['u', 'v']), J = f.jac(xa), dJ = DG.det(J);
      rows.push(['komponen irisan', (m.trans.length > 1 ? 'nomor ' + (c + 1) + ' dari ' + m.trans.length + ': ' : '') + m.trans[c]]);
      rows.push(['τ_BA(x_A(p))', vT(f(xa), 4) + (DG.idiff(f(xa), xb) < 1e-9 ? ' = x_B(p) ✓' : ' ≠ x_B(p)')]);
      rows.push(['Jacobian ∂x_B/∂x_A', mT(J, 4) + ' · det = ' + fN(dJ, 4)]);
      if (mid === 'line') rows.push(['kompatibilitas', Math.abs(xa[0]) < 0.08 ? 'τ′(0) = 0: τ⁻¹(y) = y^{1/3} tidak terdiferensialkan di 0, jadi chart ini tidak kompatibel mulus dengan identitas.' : 'τ′(x) = 3x² ≠ 0 di sini, tetapi τ′(0) = 0 merusak kompatibilitas di titik asal. Seret p ke 0.']);
      else rows.push(['kompatibilitas', 'τ_BA mulus dengan invers mulus pada irisan: kedua chart kompatibel. ' + (dJ < 0 ? 'det < 0: kedua chart berlawanan orientasi (yang satu dapat dibalik dengan u ↦ −u).' : 'det > 0: orientasi sama.')]);
    } else rows.push(['irisan', 'p hanya di satu chart; transisi tidak didefinisikan di sini.']);
    if (mid === 'torus') rows.push(['catatan', 'U_A ∪ U_B tidak menutupi torus: dua titik hitam hanya tercakup chart ketiga (geser π/2).']);
    if (m.trans.length > 1) rows.push(['legenda irisan', m.trans.map((t, i) => '■ ' + ['kuning', 'biru', 'merah', 'abu'][i] + ': ' + t).join('; ')]);
    ro.innerHTML = kv(rows);
  }
  return draw;
});

/* ---------- Tafel 3.1b: ruang singgung dan kotangen ---------- */
widget('dv-tangent', el => {
  const cv = $('#tg-cv', el), ch2 = $('#tg-ch', el), ro = $('#tg-ro', el);
  const SURF = {
    bola: { A: DG.CH.sph, B: { stN: DG.CH.stN }, x0: [1.0, 0.5], R: 1.25, dom: [[0.15, Math.PI - 0.15], [-Math.PI, Math.PI]] },
    bidang: { A: DG.CH.plane, B: { polar: DG.CH.polar }, x0: [0.7, 0.5], R: 2, dom: [[-2, 2], [-2, 2]] },
    paraboloid: { A: DG.CH.parab, B: { parabP: XCH.parabP }, x0: [0.6, 0.4], R: 1.5, dom: [[-1.4, 1.4], [-1.4, 1.4]] },
    torus: { A: DG.CH.torus, B: { torusS: XCH.torusS }, x0: [0.6, 0.9], R: 2.1, dom: [[-Math.PI, Math.PI], [-Math.PI, Math.PI]] },
    hiperboloid: { A: DG.CH.hyp, B: { hypZ: XCH.hypZ }, x0: [0.4, 0.8], R: 1.7, dom: [[-1.1, 1.1], [-Math.PI, Math.PI]] }
  };
  let sid = 'bola', bid = 'stN', x = SURF.bola.x0.slice(), Xc = [0.6, 0.8];
  const lam = () => 0.3 * Math.min(SURF[sid].dom[0][1] - SURF[sid].dom[0][0], SURF[sid].dom[1][1] - SURF[sid].dom[1][0]) / 2;
  const par = rngUI($('#tg-par', el), [{ k: 'a1', l: 'α₁', min: -2, max: 2, step: 0.05, v: 1.0 }, { k: 'a2', l: 'α₂', min: -2, max: 2, step: 0.05, v: -0.5 }, { k: 'b', l: 'β (aktif)', min: -3.14, max: 3.14, step: 0.02, v: 0, f: v => fN(v, 2) + ' rad' }], () => draw());
  const bnames = { stN: 'stereografis (u,v)', polar: 'polar (r,θ)', parabP: 'polar (ρ,φ)', torusS: 'geser (θ, ψ = φ−θ)', hypZ: '(z, φ), z = sinh s' };
  const sb = $('#tg-c', el), pickB = () => { bid = Object.keys(SURF[sid].B)[0]; segBtns(sb, Object.keys(SURF[sid].B).map(k => [k, bnames[k]]), bid, v => { bid = v; draw(); }); };
  segBtns($('#tg-s', el), Object.keys(SURF).map(k => [k, k]), sid, v => { sid = v; x = SURF[v].x0.slice(); S.st.R = SURF[v].R; pickB(); draw(); });
  pickB();
  const S = scene3(cv, { redraw: () => draw(), R: 1.25 });
  dragOn(ch2, { hit: p => { const pn = pnl(); const tx = pn.X(x[0] + lam() * Xc[0]), ty = pn.Y(x[1] + lam() * Xc[1]); return Math.hypot(p[0] - tx, p[1] - ty) < 26 ? 'tip' : 'pt'; },
    move: (w, p) => { const pn = pnl(), d = SURF[sid].dom, u = pn.ix(p[0]), v = pn.iy(p[1]);
      if (w === 'pt') x = [clamp(u, d[0][0], d[0][1]), clamp(v, d[1][0], d[1][1])]; else Xc = [clamp((u - x[0]) / lam(), -3, 3), clamp((v - x[1]) / lam(), -3, 3)];
      draw(); } });
  function pnl() { const r = ch2.getBoundingClientRect(), d = SURF[sid].dom; return view(r.width, r.height, d[0][0], d[0][1], d[1][0], d[1][1], 18); }
  function draw() {
    const s = SURF[sid], A = s.A, B = s.B[bid], al = [par.a1, par.a2], b = par.b;
    const J = A.Xjet(x), P0 = J.P, d1 = J.d[0], d2 = J.d[1], Xamb = [0, 1, 2].map(i => Xc[0] * d1[i] + Xc[1] * d2[i]);
    const nmax = Math.max(Math.hypot(...d1), Math.hypot(...d2), Math.hypot(...Xamb), 1e-9), kap = 0.55 * s.R / 1.6 / nmax;
    /* 3D */
    S.begin(); const ms = meshOf(A, 40, 40);
    S.surf(ms, null, { alpha: 0.55, base: P.mut });
    const e1 = nrm3(d1), nn = nrm3(cross3(d1, d2)), e2 = cross3(nn, e1), rho = 0.42 * s.R / 1.25;
    S.poly([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(c => [0, 1, 2].map(i => P0[i] + rho * (c[0] * e1[i] + c[1] * e2[i]) + 0.004 * nn[i])), P.ink, 0.08);
    /* garis α = k di bidang singgung: w = c¹∂₁ + c²∂₂ dengan α·c = k, digambar dengan skala κ yang sama dengan X */
    const an2 = al[0] * al[0] + al[1] * al[1];
    if (an2 > 1e-9) for (let k = -4; k <= 4; k++) {
      const c0 = [k * al[0] / an2, k * al[1] / an2], dd = [-al[1], al[0]], pts = [];
      for (let t = -6; t <= 6; t += 0.05) { const c = [c0[0] + t * dd[0], c0[1] + t * dd[1]], w = [0, 1, 2].map(i => kap * (c[0] * d1[i] + c[1] * d2[i])); pts.push(Math.hypot(...w) <= rho ? [0, 1, 2].map(i => P0[i] + w[i]) : null); }
      for (let q = 0; q < pts.length - 1; q++) if (pts[q] && pts[q + 1]) S.curve([pts[q], pts[q + 1]], k === 0 ? P.red : AL(P.red, 0.55), k === 0 ? 1.8 : 1.2, [4, 3], 0.03);
    }
    S.arrow(P0, d1.map(v => kap * v), P.ink, 1.6, '∂₁'); S.arrow(P0, d2.map(v => kap * v), P.ink, 1.6, '∂₂');
    S.arrow(P0, Xamb.map(v => kap * v), P.blue, 2.6, 'X'); S.dot(P0, P.blue, 4.5, 'p');
    let act = null;
    if (Math.abs(b) > 1e-6) { const P1 = Rz(b, P0), X1 = Rz(b, Xamb), x1 = A.inv(P1), c1 = DG.ambientToChart(A, x1, X1); act = { P: P1, x: x1, c: c1, X: X1 }; S.arrow(P1, X1.map(v => kap * v), P.red, 2.4, 'ψ_*X'); S.dot(P1, P.red, 4.5, 'ψ(p)'); }
    S.end();
    /* panel chart A */
    const c = ctx(ch2), V = pnl(), d = s.dom; gridLines({ x: c.x, X: V.X, Y: V.Y }, d, 8);
    c.x.save(); c.x.beginPath(); c.x.rect(V.X(d[0][0]), V.Y(d[1][1]), V.X(d[0][1]) - V.X(d[0][0]), V.Y(d[1][0]) - V.Y(d[1][1])); c.x.clip();
    $('#tg-lab', el).textContent = 'chart A: (' + A.labels.join(', ') + ') · seret titik dan ujung panah';
    if (an2 > 1e-9) for (let k = -4; k <= 4; k++) { const c0 = [k * al[0] / an2, k * al[1] / an2], dd = [-al[1], al[0]];
      seg2(c.x, V.X(x[0] + lam() * (c0[0] - 8 * dd[0])), V.Y(x[1] + lam() * (c0[1] - 8 * dd[1])), V.X(x[0] + lam() * (c0[0] + 8 * dd[0])), V.Y(x[1] + lam() * (c0[1] + 8 * dd[1])), k === 0 ? P.red : AL(P.red, 0.45), 1.2, [4, 3]); }
    arrow(c.x, V.X(x[0]), V.Y(x[1]), V.X(x[0] + lam()), V.Y(x[1]), P.ink, 1.4); arrow(c.x, V.X(x[0]), V.Y(x[1]), V.X(x[0]), V.Y(x[1] + lam()), P.ink, 1.4);
    arrow(c.x, V.X(x[0]), V.Y(x[1]), V.X(x[0] + lam() * Xc[0]), V.Y(x[1] + lam() * Xc[1]), P.blue, 2.6); dot(c.x, V.X(x[0]), V.Y(x[1]), 6, P.blue, P.bg);
    dot(c.x, V.X(x[0] + lam() * Xc[0]), V.Y(x[1] + lam() * Xc[1]), 7, P.bg, P.blue);
    if (act && act.x.every(Number.isFinite)) { const xx = act.x; if (xx[0] >= d[0][0] && xx[0] <= d[0][1]) { arrow(c.x, V.X(xx[0]), V.Y(xx[1]), V.X(xx[0] + lam() * act.c[0]), V.Y(xx[1] + lam() * act.c[1]), P.red, 2.2); dot(c.x, V.X(xx[0]), V.Y(xx[1]), 5, P.red, P.bg); } }
    c.x.restore();
    /* tabel */
    const g = A.g(x), gX = DG.gdot(g, Xc, Xc), aX = al[0] * Xc[0] + al[1] * Xc[1], flat = DG.mv(g, Xc), rows = [];
    rows.push(['p di chart A', vT(x, 4)]);
    const xb = B.inv(P0), okB = xb.every(Number.isFinite) && B.inDom(xb);
    if (okB) {
      const Jb = [0, 1].map(i => DG.ambientToChart(B, xb, i ? d2 : d1)); const JB = [[Jb[0][0], Jb[1][0]], [Jb[0][1], Jb[1][1]]]; // ∂x′/∂x
      const XB = DG.mv(JB, Xc), Ji = DG.inv(JB), alB = DG.mv(DG.tr(Ji), al), gB = B.g(xb), aXB = alB[0] * XB[0] + alB[1] * XB[1], gXB = DG.gdot(gB, XB, XB);
      rows.push(['p di chart B', vT(xb, 4) + '  (' + B.labels.join(', ') + ')'], ['Jacobian ∂x′/∂x', mT(JB, 4)]);
      rows.push(['X^i  →  X′^a', vT(Xc, 4) + '  →  ' + vT(XB, 4)], ['α_i  →  α′_a', vT(al, 4) + '  →  ' + vT(alB, 4)]);
      rows.push(['α(X)', fN(aX, 6) + ' (A)  ·  ' + fN(aXB, 6) + ' (B)  ·  selisih ' + eT(Math.abs(aX - aXB)) + ' ' + badge(Math.abs(aX - aXB) <= 1e-9 * Math.max(1, Math.abs(aX)) ? 'inv' : 'fail')]);
      rows.push(['g_ij  /  g′_ab', mT(g, 4) + '  /  ' + mT(gB, 4)], ['X♭ = g(X,·)', vT(flat, 4) + ' (A)  ·  ' + vT(DG.mv(gB, XB), 4) + ' (B)']);
      rows.push(['g(X,X)', fN(gX, 6) + ' (A)  ·  ' + fN(gXB, 6) + ' (B) ' + badge(Math.abs(gX - gXB) <= 1e-9 * Math.max(1, gX) ? 'inv' : 'fail')]);
    } else rows.push(['p di chart B', 'p tidak berada di domain chart B (titik singular chart); hanya chart A yang berlaku di sini.']);
    if (act) { const gg = DG.gdot(A.g(act.x), act.c, act.c); rows.push(['aktif ψ = R_z(β)', 'ψ(p) = ' + vT(act.x, 4) + ', (ψ_*X)^a = ' + vT(act.c, 4) + ', g(ψ_*X,ψ_*X) = ' + fN(gg, 6) + ' ' + badge(Math.abs(gg - gX) <= 1e-9 * Math.max(1, gX) ? 'inv' : 'fail') + ' (isometri)']); }
    if (sid === 'bola') { const br = DG.lieBracket(['1', '0'], ['0', '1/sin(th)'], ['th', 'ph'], {}, x); rows.push(['[e_θ, e_φ] di p', vT(br, 5) + ' = −cot θ · e_φ = ' + vT([0, -Math.cos(x[0]) / Math.pow(Math.sin(x[0]), 2)], 5)]); }
    ro.innerHTML = kv(rows);
  }
  return draw;
});
