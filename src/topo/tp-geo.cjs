/* TP (bagian 2): homotopi loop, ruang liput, Gauss–Bonnet, titik konjugat, teori Morse, Chern–Weil.
   Memakai mesin DG fase 3 (chart, turunan hyper-dual, kuadratur). Label hasil:
   eksak = aritmetika bilangan bulat/kombinatorik; numerik = kuadratur/ODE dengan toleransi yang disebut. */
(function (root) {
'use strict';
const TP = (typeof module === 'object' && module.exports) ? require('./tp-core.cjs') : root.TP;
const DG = (typeof module === 'object' && module.exports) ? require('../diff/dg-core.cjs') : root.DG;
const TAU = 2 * Math.PI, H = DG.H, isH = x => x instanceof H;
const wrapPi = a => a - TAU * Math.floor((a + Math.PI) / TAU);

/* ---------- 1. Loop, lilitan, homotopi ---------- */
/* sudut kontinu (terangkat) titik-titik polilin terhadap pusat c; tiap ruas berbelok < π sehingga selisih terbungkus benar */
function liftAngles(pts, c) {
  const out = []; let acc = Math.atan2(pts[0][1] - c[1], pts[0][0] - c[0]); out.push(acc);
  for (let i = 1; i < pts.length; i++) { const a = Math.atan2(pts[i][1] - c[1], pts[i][0] - c[0]), b = Math.atan2(pts[i - 1][1] - c[1], pts[i - 1][0] - c[0]); acc += wrapPi(a - b); out.push(acc); }
  return out;
}
/* bilangan lilitan poligon tertutup terhadap c; null bila poligon melewati c */
function winding(poly, c) {
  const P = poly.concat([poly[0]]);
  for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy, t = L2 ? Math.max(0, Math.min(1, ((c[0] - a[0]) * dx + (c[1] - a[1]) * dy) / L2)) : 0;
    if (Math.hypot(a[0] + t * dx - c[0], a[1] + t * dy - c[1]) < 1e-9) return null; }
  const A = liftAngles(densify(P, 8), c); return Math.round((A[A.length - 1] - A[0]) / TAU);
}
function densify(P, k) { const o = []; for (let i = 0; i + 1 < P.length; i++) for (let j = 0; j < k; j++) { const t = j / k; o.push([P[i][0] + t * (P[i + 1][0] - P[i][0]), P[i][1] + t * (P[i + 1][1] - P[i][1])]); } o.push(P[P.length - 1]); return o; }
/* homotopi bebas di ℝ²∖{0}: interpolasi sudut terangkat dan log jari-jari menuju lingkaran satuan berlilitan w */
function punctHomotopy(poly, t) {
  const P = densify(poly.concat([poly[0]]), 10), A = liftAngles(P, [0, 0]), w = Math.round((A[A.length - 1] - A[0]) / TAU), n = P.length - 1;
  return P.map((p, i) => { const s = i / n, th = (1 - t) * A[i] + t * (A[0] + TAU * w * s), lr = (1 - t) * Math.log(Math.hypot(p[0], p[1])); return [Math.exp(lr) * Math.cos(th), Math.exp(lr) * Math.sin(th)]; });
}
/* loop di torus ℝ²/ℤ² berkelas (m,n) dengan goyangan; angkatan di ℝ² */
function torusLoop(m, n, amp, k) { return s => [m * s + amp * Math.sin(TAU * k * s) * 0.18, n * s + amp * Math.sin(TAU * (k + 1) * s + 0.7) * 0.18]; }
/* homotopi lurus di ruang liput ℝ² ke loop lurus (m,n): turun ke torus karena ujung-ujung angkatan sama */
const torusHomotopy = (f, m, n, t) => s => { const p = f(s); return [(1 - t) * p[0] + t * m * s, (1 - t) * p[1] + t * n * s]; };
/* kata di grup bebas ⟨a,b⟩: reduksi, abelianisasi */
function wordAb(w) { const e = [0, 0]; for (const x of w) e[Math.abs(x) - 1] += Math.sign(x); return e; }

/* ---------- 2. Ruang liput ---------- */
/* angkatan lintasan sudut θ(s) (sudah kontinu) di p: ℝ → S¹, p(t) = (cos 2πt, sin 2πt), mulai di lembar k */
const liftCircle = (theta, k) => theta.map(th => k + (th - theta[0]) / TAU + theta[0] / TAU);
/* kelas (m,n) ∈ ℤ² terangkat menjadi loop tertutup di liput hingga ℝ²/L ⇔ (m,n) ∈ L; L = kolom matriks bulat */
function inLattice(L, v) { const det = L[0][0] * L[1][1] - L[0][1] * L[1][0]; if (!det) return { index: 0, member: false };
  const c0 = (L[1][1] * v[0] - L[0][1] * v[1]) / det, c1 = (-L[1][0] * v[0] + L[0][0] * v[1]) / det, ok = Math.abs(c0 - Math.round(c0)) < 1e-12 && Math.abs(c1 - Math.round(c1)) < 1e-12;
  return { index: Math.abs(det), member: ok, coords: [c0, c1] }; }

/* ---------- 3. Gauss–Bonnet ---------- */
/* permukaan tersemat: hanya X dipakai (I dan II dari turunan eksak X); metrik tidak dibutuhkan */
const emb = (id, name, coords, X, dom, params) => DG.chart({ id: id, name: name, coords: coords, labels: coords, params: params || {}, g: [['1', '0'], ['0', '1']], X: X, dom: dom, embedOnly: true });
const GB = {
  bola: { name: 'bola satuan', chi: 2, mk: () => emb('gb-sph', 'bola', ['t', 'p'], ['sin(t)*cos(p)', 'sin(t)*sin(p)', 'cos(t)'], [[0, Math.PI], [-Math.PI, Math.PI]]) },
  elipsoid: { name: 'elipsoid', chi: 2, prm: { a: 1.3, b: 0.9, c: 0.6 }, mk: q => emb('gb-ell' + JSON.stringify(q), 'elipsoid', ['t', 'p'], ['a*sin(t)*cos(p)', 'b*sin(t)*sin(p)', 'c*cos(t)'], [[0, Math.PI], [-Math.PI, Math.PI]], q) },
  bergelombang: { name: 'bola bergelombang', chi: 2, prm: { e: 0.25 }, mk: q => emb('gb-bump' + JSON.stringify(q), 'bola bergelombang', ['t', 'p'],
    ['(1+e*(sin(t)^2*cos(2*p)+sin(t)*cos(t)*cos(p)))*sin(t)*cos(p)', '(1+e*(sin(t)^2*cos(2*p)+sin(t)*cos(t)*cos(p)))*sin(t)*sin(p)', '(1+e*(sin(t)^2*cos(2*p)+sin(t)*cos(t)*cos(p)))*cos(t)'], [[0, Math.PI], [-Math.PI, Math.PI]], q) },
  torus: { name: 'torus', chi: 0, prm: { R: 1.4, r: 0.55 }, mk: q => emb('gb-tor' + JSON.stringify(q), 'torus', ['t', 'p'], ['(R+r*cos(t))*cos(p)', '(R+r*cos(t))*sin(p)', 'r*sin(t)'], [[-Math.PI, Math.PI], [-Math.PI, Math.PI]], q) },
  torusGel: { name: 'torus bergelombang', chi: 0, prm: { e: 0.3 }, mk: q => emb('gb-tg' + JSON.stringify(q), 'torus bergelombang', ['t', 'p'],
    ['(1.4+0.55*(1+e*cos(3*p))*cos(t))*cos(p)', '(1.4+0.55*(1+e*cos(3*p))*cos(t))*sin(p)', '0.55*(1+e*cos(3*p))*sin(t)'], [[-Math.PI, Math.PI], [-Math.PI, Math.PI]], q) }
};
/* ∫∫_D K dA dengan K = det II / det I dari turunan eksak X; kuadratur Gauss–Legendre komposit */
function totalK(ch, dom, panels) {
  dom = dom || ch.dom;
  return DG.quad2((u, v) => { const e = DG.extrinsic(ch, [u, v]); return e.K * Math.sqrt(e.I[0][0] * e.I[1][1] - e.I[0][1] * e.I[0][1]); }, dom[0][0], dom[0][1], dom[1][0], dom[1][1], panels || 10, 12);
}
const totalArea = (ch, dom, panels) => { dom = dom || ch.dom; return DG.quad2((u, v) => { const e = DG.extrinsic(ch, [u, v]); return Math.sqrt(e.I[0][0] * e.I[1][1] - e.I[0][1] * e.I[0][1]); }, dom[0][0], dom[0][1], dom[1][0], dom[1][1], panels || 10, 12); };
/* kelengkungan geodesik terintegrasi sepanjang kurva koordinat u = u0 (parameter v naik), dengan normal permukaan N:
   k_g = ⟨c″, N × c′⟩ / |c′|³ (positif bila berbelok ke kiri, yaitu ke arah daerah u < u0 untuk chart yang searah N) */
function boundaryKg(ch, u0, v0, v1) {
  return DG.quad(v => { const J = ch.Xjet([u0, v]), e = DG.extrinsic(ch, [u0, v]), c1 = J.d[1], c2 = J.dd[1][1], NxT = DG.x3(e.N, c1), sp = Math.hypot(c1[0], c1[1], c1[2]);
    return DG.d3(c2, NxT) / (sp * sp * sp) * sp; }, v0, v1, 16, 12);
}
function gaussBonnet(id, q, cap) {
  const S = GB[id], ch = S.mk(Object.assign({}, S.prm || {}, q || {}));
  if (cap === undefined || cap === null) { const KA = totalK(ch); return { ch: ch, KA: KA, area: totalArea(ch), chi: S.chi, rhs: TAU * S.chi, diff: Math.abs(KA - TAU * S.chi), boundary: null }; }
  const dom = [[ch.dom[0][0], cap], ch.dom[1]], KA = totalK(ch, dom), kg = boundaryKg(ch, cap, ch.dom[1][0], ch.dom[1][1]);
  return { ch: ch, KA: KA, kg: kg, area: totalArea(ch, dom), chi: 1, rhs: TAU, diff: Math.abs(KA + kg - TAU), boundary: cap };
}

/* ---------- 4. Geodesik dan titik konjugat (permukaan, dimensi 2) ---------- */
/* geodesik satuan bersama medan Jacobi normal j″ + K j = 0, j(0) = 0, j′(0) = 1; titik konjugat pertama = nol pertama j untuk s > 0 */
function jacobiRay(ch, x0, v0, T, N) {
  const n = 2, Kf = x => (ch.Kexact ? ch.Kexact(x) : DG.curvature(ch, x).K);
  const f = (t, y) => { const x = [y[0], y[1]], v = [y[2], y[3]], G = DG.christoffel(ch, x), acc = [0, 1].map(k => { let a = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) a -= G[k][i][j] * v[i] * v[j]; return a; });
    return [v[0], v[1], acc[0], acc[1], y[5], -Kf(x) * y[4]]; };
  let y = [x0[0], x0[1], v0[0], v0[1], 0, 1], conj = null; const pts = [{ s: 0, x: x0.slice(), j: 0 }], h = T / N;
  for (let s = 1; s <= N; s++) {
    const yn = DG.rk4(f, y, (s - 1) * h, s * h, 1);
    if (!conj && s > 1 && y[4] > 0 && yn[4] <= 0) { const fr = y[4] / (y[4] - yn[4]); conj = { s: (s - 1 + fr) * h, x: [y[0] + fr * (yn[0] - y[0]), y[1] + fr * (yn[1] - y[1])] }; }
    y = yn; if (ch.periodic) { if (ch.periodic[0]) y[0] = DG.wrap(y[0]); if (ch.periodic[1]) y[1] = DG.wrap(y[1]); }
    pts.push({ s: s * h, x: [y[0], y[1]], j: y[4] });
  }
  return { pts: pts, conj: conj };
}
/* torus datar ℝ²/ℤ²: lokus potong dari p = garis x = p_x + ½ dan y = p_y + ½ (mod 1); radius injektivitas ½ */
const flatTorusCut = p => ({ x: (p[0] + 0.5) % 1, y: (p[1] + 0.5) % 1, inj: 0.5 });

/* ---------- 5. Teori Morse ---------- */
/* f = F(x,y,z) di permukaan via chart X(u,v); gradien dan Hessian chart eksak lewat komposisi hyper-dual */
function morseJet(Xf, Ff, x) {
  const g = [0, 0], Hs = [[0, 0], [0, 0]];
  for (const [k, l] of [[0, 0], [0, 1], [1, 1]]) { const xh = x.map((v, m) => new H(v, m === k ? 1 : 0, m === l ? 1 : 0, 0)), r = Ff.hd(Xf.hd(xh))[0];
    const R = isH(r) ? r : new H(r, 0, 0, 0); if (k === l) g[k] = R.a; Hs[k][l] = Hs[l][k] = R.c; }
  return { g: g, H: Hs, f: Ff(Xf(x))[0] };
}
const SURFM = {
  torus: { charts: [{ X: ['(1.4+0.55*cos(u))*cos(v)', '(1.4+0.55*cos(u))*sin(v)', '0.55*sin(u)'], dom: [[-Math.PI, Math.PI], [-Math.PI, Math.PI]], periodic: true }], chi: 0 },
  bola: { charts: [{ X: ['2*u/(1+u^2+v^2)', '2*v/(1+u^2+v^2)', '(u^2+v^2-1)/(1+u^2+v^2)'], dom: [[-1.15, 1.15], [-1.15, 1.15]] },
    { X: ['2*u/(1+u^2+v^2)', '2*v/(1+u^2+v^2)', '(1-u^2-v^2)/(1+u^2+v^2)'], dom: [[-1.15, 1.15], [-1.15, 1.15]] }], chi: 2 }
};
function criticalPoints(surf, Fexpr) {
  const S = SURFM[surf], Ff = DG.vfun([Fexpr], ['x', 'y', 'z']), out = [];
  for (const C of S.charts) {
    const Xf = DG.vfun(C.X, ['u', 'v']), d = C.dom, N = 48, gm = [];
    for (let i = 0; i <= N; i++) { gm.push([]); for (let j = 0; j <= N; j++) { const x = [d[0][0] + (d[0][1] - d[0][0]) * i / N, d[1][0] + (d[1][1] - d[1][0]) * j / N], J = morseJet(Xf, Ff, x); gm[i].push(Math.hypot(J.g[0], J.g[1])); } }
    for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) {
      let mn = true; for (let a = -1; a <= 1 && mn; a++) for (let b = -1; b <= 1; b++) { if (!a && !b) continue; let ii = i + a, jj = j + b; if (C.periodic) { ii = (ii + N) % N; jj = (jj + N) % N; } if (ii < 0 || jj < 0 || ii > N || jj > N) continue; if (gm[ii][jj] < gm[i][j]) { mn = false; break; } }
      if (!mn) continue;
      let x = [d[0][0] + (d[0][1] - d[0][0]) * i / N, d[1][0] + (d[1][1] - d[1][0]) * j / N], J = null;
      for (let it = 0; it < 40; it++) { J = morseJet(Xf, Ff, x); const D = J.H[0][0] * J.H[1][1] - J.H[0][1] * J.H[1][0]; if (Math.abs(D) < 1e-14) break;
        const dx = [(J.H[1][1] * J.g[0] - J.H[0][1] * J.g[1]) / D, (-J.H[1][0] * J.g[0] + J.H[0][0] * J.g[1]) / D]; x = [x[0] - dx[0], x[1] - dx[1]]; if (Math.hypot(dx[0], dx[1]) < 1e-14) break; }
      J = morseJet(Xf, Ff, x);
      if (Math.hypot(J.g[0], J.g[1]) > 1e-9 || x[0] < d[0][0] - 1e-9 || x[0] > d[0][1] + 1e-9 || x[1] < d[1][0] - 1e-9 || x[1] > d[1][1] + 1e-9) continue;
      const P = Xf(x); if (out.some(c => Math.hypot(c.P[0] - P[0], c.P[1] - P[1], c.P[2] - P[2]) < 1e-5)) continue;
      const tr = J.H[0][0] + J.H[1][1], dt = J.H[0][0] * J.H[1][1] - J.H[0][1] * J.H[1][0], disc = Math.sqrt(Math.max(0, tr * tr / 4 - dt)), ev = [tr / 2 - disc, tr / 2 + disc];
      const sc = 1 + Math.abs(tr), degen = Math.abs(dt) < 1e-7 * sc * sc;
      out.push({ P: P, x: x, f: J.f, ev: ev, index: degen ? null : ev.filter(e => e < 0).length, degenerate: degen });
    }
  }
  return out.sort((a, b) => a.f - b.f);
}
/* mesh tertutup: torus grid periodik, bola dari subdivisi ikosahedron */
function meshTorus(n) { const G = TP.gridSurface(n, n, { x: 'p', y: 'p' }), V = []; G.pos.forEach(p => { if (V[p.v] === undefined) { const u = -Math.PI + TAU * p.y, v = -Math.PI + TAU * p.x; V[p.v] = [(1.4 + 0.55 * Math.cos(u)) * Math.cos(v), (1.4 + 0.55 * Math.cos(u)) * Math.sin(v), 0.55 * Math.sin(u)]; } }); return { V: V, T: G.tris, chi: 0 }; }
function meshSphere(level) {
  const t = (1 + Math.sqrt(5)) / 2, nr = p => { const l = Math.hypot(p[0], p[1], p[2]); return [p[0] / l, p[1] / l, p[2] / l]; };
  let V = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(nr);
  let T = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  for (let l = 0; l < level; l++) { const mid = new Map(), m = (a, b) => { const k = a < b ? a + ',' + b : b + ',' + a; if (!mid.has(k)) { V.push(nr(V[a].map((v, i) => (v + V[b][i]) / 2))); mid.set(k, V.length - 1); } return mid.get(k); };
    T = T.flatMap(([a, b, c]) => { const ab = m(a, b), bc = m(b, c), ca = m(c, a); return [[a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]]; }); }
  return { V: V, T: T, chi: 2 };
}
/* Betti ℤ₂ subhimpunan sublevel (filtrasi bintang bawah) di mesh permukaan tertutup terhubung, EKSAK:
   b0 lewat union-find, b2 = 1 tepat bila semua segitiga masuk (setiap 2-siklus ℤ₂ di permukaan tertutup terhubung adalah 0 atau kelas fundamental), b1 = b0 + b2 − χ. */
function sublevelBetti(mesh, fv, c) {
  const inV = fv.map(v => v <= c), par = fv.map((_, i) => i), f = x => (par[x] === x ? x : (par[x] = f(par[x])));
  const E = new Set(); let nV = 0, nE = 0, nT = 0; inV.forEach(b => b && nV++);
  for (const t of mesh.T) { for (const [a, b] of [[t[0], t[1]], [t[1], t[2]], [t[0], t[2]]]) { const k = a < b ? a + ',' + b : b + ',' + a; if (E.has(k)) continue; E.add(k); if (inV[a] && inV[b]) { nE++; par[f(a)] = f(b); } } if (inV[t[0]] && inV[t[1]] && inV[t[2]]) nT++; }
  const roots = new Set(); inV.forEach((b, i) => b && roots.add(f(i)));
  const b0 = roots.size, b2 = nT === mesh.T.length ? 1 : 0, chi = nV - nE + nT;
  return { b0: b0, b1: b0 + b2 - chi, b2: b2, chi: chi, f: [nV, nE, nT] };
}
/* ketaksamaan Morse lemah dan kuat; c = banyak titik kritis per indeks, b = Betti */
function morseInequalities(c, b) {
  const n = Math.max(c.length, b.length), C = k => c[k] || 0, B = k => b[k] || 0, weak = [], strong = [];
  for (let k = 0; k < n; k++) { weak.push(C(k) >= B(k)); let sc = 0, sb = 0; for (let i = 0; i <= k; i++) { const s = (k - i) % 2 ? -1 : 1; sc += s * C(i); sb += s * B(i); } strong.push(sc >= sb); }
  let ec = 0, eb = 0; for (let k = 0; k < n; k++) { ec += (k % 2 ? -1 : 1) * C(k); eb += (k % 2 ? -1 : 1) * B(k); }
  return { weak: weak, strong: strong, euler: [ec, eb] };
}

/* ---------- 6. Chern–Weil: bundle U(1) atas S² ---------- */
/* a_N = (n/2)(1 − cos θ) dφ + η, η = ε sin^{k+2}θ cos(kφ) dφ = ε Re((x+iy)^k)(x dy − y dx) (mulus global);
   f = da: kerapatan terhadap dA = (n/2) + ε(k+2) sin^k θ cos θ cos(kφ). ∫ f dA = 2πn tak bergantung ε (dη eksak). */
const cwDensity = (n, e, k) => (th, ph) => n / 2 + e * (k + 2) * Math.pow(Math.sin(th), k) * Math.cos(th) * Math.cos(k * ph);
function chernNumber(n, e, k) { const fd = cwDensity(n, e, k); const I = DG.quad2((th, ph) => fd(th, ph) * Math.sin(th), 0, Math.PI, 0, TAU, 8, 12); return { integral: I, c1: I / TAU }; }

/* ---------- 7. de Rham di torus datar ℝ²/ℤ² ---------- */
/* ω = a dx + b dy + d f, f = c sin 2πx cos 2πy (periodik, jadi d f eksak di torus); ∫_γ ω untuk loop γ: [0,1] → ℝ² (angkatan) */
function torusForm(a, b, c) { const k = TAU * c; return p => [a + k * Math.cos(TAU * p[0]) * Math.cos(TAU * p[1]), b - k * Math.sin(TAU * p[0]) * Math.sin(TAU * p[1])]; }
function lineIntegral(form, loop, h) { h = h || 1e-6; return DG.quad(s => { const p = loop(s), q = loop(s + h), r = loop(s - h), d = [(q[0] - r[0]) / (2 * h), (q[1] - r[1]) / (2 * h)], w = form(p); return w[0] * d[0] + w[1] * d[1]; }, 0, 1, 32, 16); }
/* dω = (∂_x ω_y − ∂_y ω_x) dx∧dy dengan beda pusat; nol untuk bentuk tertutup */
function curlForm(form, p, h) { h = h || 1e-5; const px = form([p[0] + h, p[1]]), mx = form([p[0] - h, p[1]]), py = form([p[0], p[1] + h]), my = form([p[0], p[1] - h]); return (px[1] - mx[1]) / (2 * h) - (py[0] - my[0]) / (2 * h); }

Object.assign(TP, { torusForm: torusForm, lineIntegral: lineIntegral, curlForm: curlForm, liftAngles: liftAngles, winding: winding, densify: densify, punctHomotopy: punctHomotopy, torusLoop: torusLoop, torusHomotopy: torusHomotopy, wordAb: wordAb,
  liftCircle: liftCircle, inLattice: inLattice, GB: GB, totalK: totalK, totalArea: totalArea, boundaryKg: boundaryKg, gaussBonnet: gaussBonnet, jacobiRay: jacobiRay, flatTorusCut: flatTorusCut,
  morseJet: morseJet, SURFM: SURFM, criticalPoints: criticalPoints, meshTorus: meshTorus, meshSphere: meshSphere, sublevelBetti: sublevelBetti, morseInequalities: morseInequalities,
  cwDensity: cwDensity, chernNumber: chernNumber });
if (typeof module === 'object' && module.exports) module.exports = TP;
})(typeof globalThis !== 'undefined' ? globalThis : this);
