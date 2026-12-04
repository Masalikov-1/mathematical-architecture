/* 3.3 Metrik: metrik di satu titik, medan metrik (indikatriks Tissot), intrinsik vs ekstrinsik */
widget('dv-metric', el => {
  const cv = $('#mt-cv', el), ro = $('#mt-ro', el), ins = $$('#mt-g input', el);
  const PRE = { euklides: [1, 0, 0, 1], anisotropik: [2, 0, 0, 0.5], geser: [1, 0.6, 0.6, 1], Minkowski: [-1, 0, 0, 1], 'Lorentz miring': [1, 2, 2, 1], merosot: [1, 1, 1, 1], 'tak simetris': [1, 0.5, 0, 1] };
  let u = [1.1, 0.3], v = [0.4, 1.2];
  segBtns($('#mt-pre', el), Object.keys(PRE).map(k => [k, k]), 'euklides', k => { PRE[k].forEach((z, i) => (ins[i].value = z)); draw(); });
  ins.forEach(i => i.addEventListener('input', () => draw()));
  const par = rngUI($('#mt-par', el), [{ k: 't', l: 'isometri t', min: -1.5, max: 1.5, step: 0.01, v: 0 }], () => draw());
  const vw = () => { const r = cv.getBoundingClientRect(); return view(r.width, r.height, -2.4, 2.4, -2.4, 2.4, 12); };
  dragOn(cv, { hit: p => { const V = vw(); const du = Math.hypot(p[0] - V.X(u[0]), p[1] - V.Y(u[1])), dv = Math.hypot(p[0] - V.X(v[0]), p[1] - V.Y(v[1])); return Math.min(du, dv) < 30 ? (du < dv ? 'u' : 'v') : null; },
    move: (w, p) => { const V = vw(), q = [clamp(V.ix(p[0]), -2.3, 2.3), clamp(V.iy(p[1]), -2.3, 2.3)]; if (w === 'u') u = q; else v = q; draw(); } });
  function draw() {
    const c = ctx(cv), V = vw(), x = c.x, vals = ins.map(i => parseFloat(i.value));
    seg2(x, V.X(-2.4), V.Y(0), V.X(2.4), V.Y(0), AL(P.ink, 0.25), 1); seg2(x, V.X(0), V.Y(-2.4), V.X(0), V.Y(2.4), AL(P.ink, 0.25), 1);
    const rows = [];
    if (vals.some(z => !isFinite(z))) { ro.innerHTML = kv([['g', '<span class="st st-bad">ditolak</span> semua komponen harus berupa angka']]); return; }
    const g = [[vals[0], vals[1]], [vals[2], vals[3]]], chk = DG.checkMetric(g);
    rows.push(['g', mT(g, 3)], ['nilai eigen', chk.symmetric ? vT(chk.eig, 4) : '—'], ['signature (p, q, nol)', chk.symmetric ? '(' + chk.p + ', ' + chk.q + ', ' + chk.z + ')' : '—']);
    const pathW = (pts, col, w, dash) => path(x, pts.map(q => [V.X(q[0]), V.Y(q[1])]), col, w, dash);
    if (!chk.symmetric) {
      rows.push(['kelas', '<span class="st st-bad">ditolak</span> bukan tensor metrik: g₁₂ = ' + fN(g[0][1], 3) + ' ≠ g₂₁ = ' + fN(g[1][0], 3) + '. Bagian antisimetris tidak muncul di ds² = g_ij dx^i dx^j, tetapi membuat g(u,v) ≠ g(v,u). Matriks tidak disimetrikan diam-diam.']);
    } else {
      const E = DG.symEig(g), Q = E.vecs, lam = E.vals, toV = w => [Q[0][0] * w[0] + Q[0][1] * w[1], Q[1][0] * w[0] + Q[1][1] * w[1]];
      const curve = (fn, a, b) => { const o = []; for (let k = 0; k <= 160; k++) o.push(toV(fn(a + (b - a) * k / 160))); return o; };
      const sc = lam.map(l => Math.sqrt(Math.abs(l)));
      if (chk.z > 0) {
        const i = Math.abs(lam[0]) > Math.abs(lam[1]) ? 0 : 1, j = 1 - i, e = [0, 0];
        if (Math.abs(lam[i]) > 1e-9) for (const s of [-1, 1]) { const w0 = [0, 0], w1 = [0, 0]; w0[i] = w1[i] = s / sc[i]; w0[j] = -5; w1[j] = 5; pathW([toV(w0), toV(w1)], P.ink, 2); }
        const k0 = [0, 0], k1 = [0, 0]; k0[j] = -5; k1[j] = 5; pathW([toV(k0), toV(k1)], P.red, 1.6, [6, 4]);
        rows.push(['kelas', '<span class="st st-bad">ditolak</span> merosot: det g = ' + fN(chk.det, 4) + '. Garis merah adalah inti {v : g(v,·) = 0}; panjang tak nol tidak dapat dibedakan dari nol di arah itu.']);
      } else if (chk.q === 0 || chk.p === 0) {
        const s = chk.q ? -1 : 1; pathW(curve(t => [Math.cos(t) / sc[0], Math.sin(t) / sc[1]], 0, TAU), P.ink, 2);
        rows.push(['kelas', chk.q ? 'definit negatif: −g Riemann' : 'Riemann (definit positif)']);
      } else {
        const ip = lam[0] > 0 ? 0 : 1, iq = 1 - ip, mk = (a, b) => { const w = [0, 0]; w[ip] = a; w[iq] = b; return w; };
        for (const sgn of [1, -1]) { pathW(curve(t => mk(sgn * Math.cosh(t) / sc[ip], Math.sinh(t) / sc[iq]), -2.2, 2.2), P.ink, 2); pathW(curve(t => mk(Math.sinh(t) / sc[ip], sgn * Math.cosh(t) / sc[iq]), -2.2, 2.2), P.ink, 1.4, [2, 3]);
          pathW([toV(mk(-5 / sc[ip], -sgn * 5 / sc[iq])), toV(mk(5 / sc[ip], sgn * 5 / sc[iq]))], P.mut, 1.2, [6, 4]); }
        rows.push(['kelas', 'Lorentz, signature (1,1): kerucut nol putus-putus, hiperbola g(v,v) = +1 (tebal) dan −1 (titik-titik)']);
      }
      if (chk.z === 0) {
        /* isometri: g = Aᵀ S A, Λ = A⁻¹ Λ0 A */
        const A = [[sc[0] * Q[0][0], sc[0] * Q[1][0]], [sc[1] * Q[0][1], sc[1] * Q[1][1]]], Ai = DG.inv(A), t = par.t, lor = chk.p === 1 && chk.q === 1;
        const L0 = lor ? (lam[0] > 0 ? [[Math.cosh(t), Math.sinh(t)], [Math.sinh(t), Math.cosh(t)]] : [[Math.cosh(t), Math.sinh(t)], [Math.sinh(t), Math.cosh(t)]]) : [[Math.cos(t), -Math.sin(t)], [Math.sin(t), Math.cos(t)]];
        const Lm = DG.mmul(DG.mmul(Ai, L0), A), res = DG.maxAbs(DG.mmul(DG.mmul(DG.tr(Lm), g), Lm).map((r, i) => r.map((z, j) => z - g[i][j])));
        const gd = (a, b) => DG.gdot(g, a, b), uu = gd(u, u), vv = gd(v, v), uv = gd(u, v), ar = Math.sqrt(Math.abs(chk.det)) * Math.abs(u[0] * v[1] - u[1] * v[0]);
        const kind = q => (Math.abs(q) < 1e-9 ? 'nol' : q < 0 ? 'seperti-waktu' : 'seperti-ruang');
        rows.push(['g(u,u), g(v,v)', fN(uu, 4) + ', ' + fN(vv, 4)], ['g(u,v)', fN(uv, 4)]);
        if (!lor && chk.q === 0) rows.push(['sudut ∠(u,v)', fN(Math.acos(clamp(uv / Math.sqrt(uu * vv), -1, 1)) * 180 / Math.PI, 3) + '° (sudut koordinat Euklides: ' + fN(Math.acos(clamp((u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v), -1, 1)) * 180 / Math.PI, 2) + '°)']);
        if (lor) rows.push(['jenis kausal (konvensi −,+)', 'u ' + kind(uu) + ', v ' + kind(vv)]);
        rows.push(['luas √|det g|·|det[u v]|', fN(ar, 4)]);
        if (Math.abs(t) > 1e-9) {
          const u2 = DG.mv(Lm, u), v2 = DG.mv(Lm, v), uv2 = gd(u2, v2), uu2 = gd(u2, u2);
          arrow(x, V.X(0), V.Y(0), V.X(u2[0]), V.Y(u2[1]), P.red, 2, 9); arrow(x, V.X(0), V.Y(0), V.X(v2[0]), V.Y(v2[1]), P.red, 2, 9);
          lbl(x, 'Λu', V.X(u2[0]) + 6, V.Y(u2[1]), P.red); lbl(x, 'Λv', V.X(v2[0]) + 6, V.Y(v2[1]), P.red);
          rows.push(['Λ ∈ ' + (lor ? 'O(1,1) boost' : 'O(2) rotasi'), mT(Lm, 4) + ' · sisa ΛᵀgΛ − g = ' + eT(res)]);
          rows.push(['komponen Λu', vT(u2, 4) + ' (berubah)'], ['g(Λu,Λu), g(Λu,Λv)', fN(uu2, 4) + ', ' + fN(uv2, 4) + ' ' + badge(Math.abs(uu2 - uu) <= 1e-9 * Math.max(1, Math.abs(uu)) && Math.abs(uv2 - uv) <= 1e-9 * Math.max(1, Math.abs(uv)) ? 'inv' : 'fail')]);
        }
      }
    }
    arrow(x, V.X(0), V.Y(0), V.X(u[0]), V.Y(u[1]), P.blue, 2.6); arrow(x, V.X(0), V.Y(0), V.X(v[0]), V.Y(v[1]), P.blue, 2.6);
    lbl(x, 'u', V.X(u[0]) + 8, V.Y(u[1]), P.blue); lbl(x, 'v', V.X(v[0]) + 8, V.Y(v[1]), P.blue);
    ro.innerHTML = kv(rows);
  }
  draw();
  return draw;
});

widget('dv-tissot', el => {
  const cv = $('#ts-cv', el), ro = $('#ts-ro', el);
  const MOD = { euk: ['Euklides (x,y)', DG.CH.plane, [[-2, 2], [-2, 2]]], pol: ['Euklides polar (r,θ)', DG.CH.polar, [[0.05, 2.2], [-Math.PI, Math.PI]]], sph: ['bola (θ,φ)', DG.CH.sph, [[0.05, Math.PI - 0.05], [-Math.PI, Math.PI]]],
    ster: ['bola stereografis', DG.CH.stN, [[-2.5, 2.5], [-2.5, 2.5]]], pd: ['cakram Poincaré', DG.CH.disk, [[-1, 1], [-1, 1]]], hp: ['setengah bidang', DG.CH.half, [[-2, 2], [0.05, 3]]],
    par: ['paraboloid (x,y)', DG.CH.parab, [[-1.4, 1.4], [-1.4, 1.4]]], sendiri: ['metrik sendiri E,F,G', null, [[-2, 2], [-2, 2]]], warp: ['du² + f(u)² dv²', null, [[0.05, 3], [-Math.PI, Math.PI]]] };
  let mid = 'pd', A = [-0.6, -0.3], B = [0.7, 0.4], M = null, merr = '', heat = null;
  segBtns($('#ts-m', el), Object.keys(MOD).map(k => [k, MOD[k][0]]), mid, v => { mid = v; $('#ts-ex', el).hidden = v !== 'sendiri'; $('#ts-wx', el).hidden = v !== 'warp'; const d = MOD[v][2]; A = [d[0][0] + 0.25 * (d[0][1] - d[0][0]), d[1][0] + 0.3 * (d[1][1] - d[1][0])]; B = [d[0][0] + 0.75 * (d[0][1] - d[0][0]), d[1][0] + 0.65 * (d[1][1] - d[1][0])]; build(); });
  $$('#ts-ex input, #ts-wx input', el).forEach(i => i.addEventListener('change', () => build()));
  const dom = () => MOD[mid][2];
  const vw = () => { const r = cv.getBoundingClientRect(), d = dom(); return view(r.width, r.height, d[0][0], d[0][1], d[1][0], d[1][1], 14); };
  dragOn(cv, { hit: p => { const V = vw(); const da = Math.hypot(p[0] - V.X(A[0]), p[1] - V.Y(A[1])), db = Math.hypot(p[0] - V.X(B[0]), p[1] - V.Y(B[1])); return Math.min(da, db) < 30 ? (da < db ? 'A' : 'B') : null; },
    move: (w, p) => { const V = vw(), d = dom(), q = [clamp(V.ix(p[0]), d[0][0], d[0][1]), clamp(V.iy(p[1]), d[1][0], d[1][1])]; if (w === 'A') A = q; else B = q; draw(); } });
  function build() {
    merr = ''; heat = null;
    try {
      if (mid === 'sendiri') M = DG.metric({ coords: ['u', 'v'], g: [[$('#ts-E', el).value, $('#ts-F', el).value], [$('#ts-F', el).value, $('#ts-G', el).value]] });
      else if (mid === 'warp') M = DG.metric({ coords: ['u', 'v'], g: [['1', '0'], ['0', '(' + $('#ts-f', el).value + ')^2']] });
      else M = MOD[mid][1];
    } catch (e) { M = null; merr = e.message; }
    draw();
  }
  const inD = x => !M || !M.inDom || M.inDom(x);
  function draw() {
    const c = ctx(cv), V = vw(), d = dom(), x = c.x, rows = [];
    if (!M) { ro.innerHTML = kv([['metrik', '<span class="st st-bad">ditolak</span> ' + esc(merr)]]); return; }
    if (!heat) { heat = []; const N = 30; for (let i = 0; i < N; i++) { heat.push([]); for (let j = 0; j < N; j++) { const q = [d[0][0] + (d[0][1] - d[0][0]) * (i + 0.5) / N, d[1][0] + (d[1][1] - d[1][0]) * (j + 0.5) / N]; let K = NaN;
      if (inD(q)) try { const ck = DG.checkMetric(M.g(q)); if (ck.riemannian) K = DG.curvature(M, q).K; } catch (e) { /* singular */ } heat[i].push(K); } } }
    const N = heat.length, cw = (V.X(d[0][1]) - V.X(d[0][0])) / N, chh = (V.Y(d[1][0]) - V.Y(d[1][1])) / N;
    let km = 1e-9; heat.forEach(r => r.forEach(K => { if (isFinite(K)) km = Math.max(km, Math.abs(K)); }));
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const K = heat[i][j]; if (!isFinite(K)) continue; x.fillStyle = kcol(K, Math.max(km, 0.5), 0.45); x.fillRect(V.X(d[0][0]) + i * cw, V.Y(d[1][0]) - (j + 1) * chh, cw + 0.6, chh + 0.6); }
    if (mid === 'pd') { x.strokeStyle = P.ink; x.lineWidth = 1.5; x.beginPath(); x.arc(V.X(0), V.Y(0), V.X(1) - V.X(0), 0, TAU); x.stroke(); }
    /* indikatriks */
    const G = 11, h = Math.min(d[0][1] - d[0][0], d[1][1] - d[1][0]) / G, cen = [(d[0][0] + d[0][1]) / 2, (d[1][0] + d[1][1]) / 2];
    let ref = 1; try { const e0 = DG.symEig(M.g(inD(cen) ? cen : [d[0][0] + 0.6 * (d[0][1] - d[0][0]), cen[1]])).vals; ref = Math.sqrt(Math.max(1e-6, Math.min(e0[0], e0[1]))); } catch (e) { /* */ }
    const eps = 0.36 * h * ref; let bad = 0, tot = 0;
    for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) {
      const q = [d[0][0] + (d[0][1] - d[0][0]) * (i + 0.5) / G, d[1][0] + (d[1][1] - d[1][0]) * (j + 0.5) / G]; if (!inD(q)) continue; tot++;
      const g = M.g(q), ck = DG.checkMetric(g);
      if (!ck.riemannian) { bad++; const s = 5; seg2(x, V.X(q[0]) - s, V.Y(q[1]) - s, V.X(q[0]) + s, V.Y(q[1]) + s, P.red, 2); seg2(x, V.X(q[0]) - s, V.Y(q[1]) + s, V.X(q[0]) + s, V.Y(q[1]) - s, P.red, 2); continue; }
      const E = DG.symEig(g), Qm = E.vecs, a = eps / Math.sqrt(E.vals[0]), b = eps / Math.sqrt(E.vals[1]); if (a > 3 * h || b > 3 * h) continue;
      const pts = []; for (let k = 0; k <= 36; k++) { const t = TAU * k / 36, w = [a * Math.cos(t), b * Math.sin(t)]; pts.push([V.X(q[0] + Qm[0][0] * w[0] + Qm[0][1] * w[1]), V.Y(q[1] + Qm[1][0] * w[0] + Qm[1][1] * w[1])]); }
      path(x, pts, P.ink, 1.2, null, true);
    }
    /* ruas A→B */
    seg2(x, V.X(A[0]), V.Y(A[1]), V.X(B[0]), V.Y(B[1]), P.blue, 2.6); dot(x, V.X(A[0]), V.Y(A[1]), 6, P.blue, P.bg); dot(x, V.X(B[0]), V.Y(B[1]), 6, P.blue, P.bg);
    lbl(x, 'A', V.X(A[0]) - 16, V.Y(A[1]) - 10, P.blue); lbl(x, 'B', V.X(B[0]) + 8, V.Y(B[1]) - 10, P.blue);
    $('#ts-lab', el).textContent = 'chart (' + (M.labels || ['u', 'v']).join(', ') + ') · seret A dan B';
    let ok = true; const dv = [B[0] - A[0], B[1] - A[1]];
    for (let k = 0; k <= 64; k++) { const q = [A[0] + dv[0] * k / 64, A[1] + dv[1] * k / 64]; if (!inD(q) || !DG.checkMetric(M.g(q)).riemannian) { ok = false; break; } }
    const L = ok ? DG.quad(t => { const q = [A[0] + dv[0] * t, A[1] + dv[1] * t]; return Math.sqrt(DG.gdot(M.g(q), dv, dv)); }, 0, 1, 24, 16) : NaN;
    rows.push(['L_g(A→B)', ok ? fN(L, 8) : '<span class="st st-bad">tak terdefinisi</span> ruas melewati titik di luar domain atau metrik tak definit positif']);
    rows.push(['|B − A| koordinat', fN(Math.hypot(dv[0], dv[1]), 6) + ' (bergantung chart, bukan besaran geometris)']);
    try {
      const gA = M.g(A), ck = DG.checkMetric(gA); rows.push(['g(A)', mT(gA, 4) + ' · det ' + fN(ck.det, 4)]);
      rows.push(['status di A', ck.riemannian ? badge('ok') + ' simetris, definit positif' : badge('no') + ' ' + (ck.reason || 'tidak definit positif: signature (' + ck.p + ',' + ck.q + ')')]);
      if (ck.riemannian && inD(A)) { const cvA = DG.curvature(M, A), G2 = cvA.G, nz = [];
        for (let k = 0; k < 2; k++) for (let i = 0; i < 2; i++) for (let j = i; j < 2; j++) if (Math.abs(G2[k][i][j]) > 1e-12) nz.push('Γ^' + (k + 1) + '_' + (i + 1) + (j + 1) + ' = ' + fN(G2[k][i][j], 4));
        rows.push(['K(A)', fN(cvA.K, 8) + (M.Kexact ? ' (rumus tertutup: ' + fN(M.Kexact(A), 8) + ')' : '')], ['Γ di A', nz.join(', ') || 'semua nol']); }
    } catch (e) { rows.push(['A', esc(e.message)]); }
    rows.push(['grid', tot ? (bad ? bad + ' dari ' + tot + ' titik grid tidak definit positif (×)' : 'semua ' + tot + ' titik grid definit positif') : '—']);
    ro.innerHTML = kv(rows);
  }
  build();
  return draw;
});

widget('dv-intext', el => {
  const cv = $('#ie-cv', el), ro = $('#ie-ro', el);
  let col = 'H';
  const par = rngUI($('#ie-par', el), [{ k: 'k', l: 'tekuk κ', min: 0, max: 1, step: 0.01, v: 0.6 }, { k: 'p', l: 'arah ψ', min: 0.1, max: 1.5, step: 0.01, v: 0.55, f: v => fN(v * 180 / Math.PI, 0) + '°' }], () => draw());
  $$('#ie-c button', el).forEach(b => b.addEventListener('click', () => { col = b.dataset.v; setPressed($('#ie-c', el), col); draw(); }));
  const S = scene3(cv, { redraw: () => draw(), R: 3.1, yaw: 0.9, pitch: 0.55 });
  const CH = {}, CC = {}; const chOf = k => { const kk = Math.max(1e-3, k).toFixed(3); return CH[kk] || (CH[kk] = DG.chart({ id: 'roll' + kk, coords: ['s', 'z'], labels: ['s', 'z'], params: { k: +kk }, g: [['1', '0'], ['0', '1']], X: ['sin(k*s)/k', '(1-cos(k*s))/k - (1-sin(k*pi)/(k*pi))/k', 'z'], dom: [[-Math.PI, Math.PI], [-1.2, 1.2]] })); };
  /* tabel semua permukaan, sekali */
  const tab = ['plane', 'sph', 'torus', 'cyl', 'parab', 'hyp', 'cone'].map(id => { const c = DG.CH[id], x = { plane: [0.3, 0.2], sph: [1, 0.5], torus: [0.6, 0.4], cyl: [0.5, 0.3], parab: [0.5, 0.4], hyp: [0.4, 0.8], cone: [0.8, 0.4] }[id], e = DG.extrinsic(c, x), Ki = DG.curvature(c, x).K;
    return '<tr><td>' + esc(c.name) + '</td><td class="v">' + fN(Ki, 6) + '</td><td class="v">' + fN(e.K, 6) + '</td><td class="v">' + fN(Math.abs(e.H), 5) + '</td><td class="v">' + fN(e.k1, 4) + ', ' + fN(e.k2, 4) + '</td></tr>'; }).join('');
  function draw() {
    const ch = chOf(par.k), ms = meshOf(ch, 50, 22);
    const key = ch.id + col; if (!CC[key]) CC[key] = ms.x.map(r => r.map(q => { const e = DG.extrinsic(ch, q); return kcol(col === 'H' ? Math.abs(e.H) : e.K, 0.6); }));
    S.begin(); S.surf(ms, (i, j) => CC[key][i][j], { alpha: 0.9 });
    const s0 = -2.8, z0 = -1.1, ps = par.p, g = []; for (let t = 0; t <= 12; t += 0.04) { const s = s0 + t * Math.cos(ps), z = z0 + t * Math.sin(ps); if (s > Math.PI || z > 1.2) break; g.push(ch.X([s, z])); }
    S.curve(g, P.blue, 2.8); S.end();
    const xp = [0.5, 0.2], e = DG.extrinsic(ch, xp), Ki = DG.curvature(ch, xp).K;
    ro.innerHTML = kv([['κ', fN(Math.max(1e-3, par.k), 3) + (par.k < 1e-3 ? ' (≈ bidang)' : '')], ['I di (0.5, 0.2)', mT(e.I, 6)], ['II', mT(e.II, 4)],
      ['K dari metrik', fN(Ki, 10)], ['K = det II/det I', fN(e.K, 10)], ['H', fN(Math.abs(e.H), 5) + ' = κ/2 = ' + fN(Math.max(1e-3, par.k) / 2, 5)], ['k₁, k₂', fN(e.k1, 4) + ', ' + fN(e.k2, 4)],
      ['panjang garis biru', fN(g.length > 1 ? (g.length - 1) * 0.04 : 0, 2) + ' di setiap κ (isometri)']]) +
      '<div class="scroll"><table class="inv-tab"><thead><tr><th>Permukaan</th><th>K dari g</th><th>K dari II</th><th>|H|</th><th>k₁, k₂</th></tr></thead><tbody>' + tab + '</tbody></table></div>';
  }
  return draw;
});
