/* DG (bagian 3): bundle (silinder/Möbius, Poincaré–Hopf, monopol) dan geometri gauge U(1) dan SU(2) di ℝ².
   Konvensi gauge (matematis): A bernilai di aljabar Lie u(1) = iℝ atau su(2) (anti-Hermite, jejak nol).
   Turunan kovarian Dψ = dψ + Aψ; transformasi gauge ψ′ = gψ, A′ = gAg⁻¹ − (dg)g⁻¹; F = dA + A∧A, F′ = gFg⁻¹.
   Transport sejajar dψ/dt = −A(γ̇)ψ memberi holonomi U = P exp(−∫A); untuk loop berbasis x₀, U′ = g(x₀) U g(x₀)⁻¹. */
(function (root) {
'use strict';
const DG = (typeof module === 'object' && module.exports) ? require('./dg-forms.cjs') : root.DG;
const TAU = DG.TAU;

/* ---------- Bundle garis atas lingkaran ---------- */
/* seksi: mode bilangan bulat (silinder, periodik) atau setengah bilangan bulat (Möbius, antiperiodik s(θ+2π) = −s(θ)) */
function section(coef, twisted) {
  return th => { let s = twisted ? 0 : (coef.a0 || 0);
    (coef.a || []).forEach((a, j) => { const k = twisted ? j + 0.5 : j + 1; s += a * Math.cos(k * th); });
    (coef.b || []).forEach((b, j) => { const k = twisted ? j + 0.5 : j + 1; s += b * Math.sin(k * th); });
    return s; };
}
/* nol pada [0, 2π): pergantian tanda pada grid halus, posisi disempurnakan dengan biseksi */
function zeros1(f, N) {
  N = N || 2000; const out = []; let x0 = 0, f0 = f(0);
  for (let i = 1; i <= N; i++) {
    const x1 = TAU * i / N, f1 = f(x1);
    if (f0 === 0) out.push(x0);
    else if (f0 * f1 < 0) { let a = x0, b = x1, fa = f0; for (let k = 0; k < 60; k++) { const m = 0.5 * (a + b), fm = f(m); if (fa * fm <= 0) b = m; else { a = m; fa = fm; } } out.push(0.5 * (a + b)); }
    x0 = x1; f0 = f1;
  }
  return out;
}
/* trivialisasi lokal: U_A = S¹∖{π} (θ ∈ (−π,π)), U_B = S¹∖{0} (θ ∈ (0,2π)); fungsi transisi pada dua komponen irisan */
function transitions(twisted) { return { upper: 1, lower: twisted ? -1 : 1 }; }

/* ---------- Medan vektor pada S² dan T², indeks, Poincaré–Hopf ---------- */
const SFIELD = {
  grad: P => { const a = [0, 0, 1], s = DG.d3(a, P); return [a[0] - s * P[0], a[1] - s * P[1], a[2] - s * P[2]]; },
  rot: P => DG.x3([0, 0, 1], P),
  dipole: P => { const w = 1 - P[2]; return [(w * w - P[0] * P[0] + P[1] * P[1]) / 2, -P[0] * P[1], P[0] * w]; },
  tilt: P => { const a = [0.6, 0, 0.8], s = DG.d3(a, P); return [a[0] - s * P[0], a[1] - s * P[1], a[2] - s * P[2]]; }
};
function sphereField(w) { return P => { const o = [0, 0, 0]; for (const k in w) if (w[k]) { const v = SFIELD[k](P); for (let i = 0; i < 3; i++) o[i] += w[k] * v[i]; } return o; }; }
const n3 = v => { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; };
function frameAt(P) { const a = Math.abs(P[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], e1 = n3(DG.x3(a, P)), e2 = DG.x3(P, e1); return [e1, e2]; }
const onS = (P, e, u, v) => n3([P[0] + u * e[0][0] + v * e[1][0], P[1] + u * e[0][1] + v * e[1][1], P[2] + u * e[0][2] + v * e[1][2]]);
function windingS(V, P, r) {
  const e = frameAt(P); let tot = 0, prev = null;
  for (let i = 0; i <= 96; i++) { const a = TAU * i / 96, Q = onS(P, e, r * Math.cos(a), r * Math.sin(a)), w = V(Q), ang = Math.atan2(DG.d3(w, e[1]), DG.d3(w, e[0]));
    if (prev !== null) { let dd = ang - prev; while (dd > Math.PI) dd -= TAU; while (dd < -Math.PI) dd += TAU; tot += dd; } prev = ang; }
  return Math.round(tot / TAU);
}
/* nol medan pada S²: kandidat dari minimum lokal |V| pada grid (θ,φ) lalu penyempurnaan lokal */
function sphereZeros(V) {
  const nt = 60, np = 120, A = [], mag = P => Math.hypot.apply(null, V(P));
  let vmax = 0;
  for (let i = 0; i < nt; i++) { A.push([]); for (let j = 0; j < np; j++) { const th = (i + 0.5) * Math.PI / nt, ph = TAU * j / np, P = [Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph), Math.cos(th)], m = mag(P); A[i].push({ P: P, m: m }); vmax = Math.max(vmax, m); } }
  const cand = [];
  for (let i = 0; i < nt; i++) for (let j = 0; j < np; j++) {
    const c = A[i][j]; let isMin = true;
    for (let di = -1; di <= 1 && isMin; di++) for (let dj = -1; dj <= 1; dj++) { if (!di && !dj) continue; const ii = i + di; if (ii < 0 || ii >= nt) continue; if (A[ii][(j + dj + np) % np].m < c.m) { isMin = false; break; } }
    if (isMin) cand.push(c.P);
  }
  cand.push([0, 0, 1], [0, 0, -1]);
  const out = [];
  for (let P of cand) {
    let rad = 0.08;
    for (let it = 0; it < 6; it++) { const e = frameAt(P); let best = P, bm = mag(P);
      for (let a = -7; a <= 7; a++) for (let b = -7; b <= 7; b++) { const Q = onS(P, e, rad * a / 7, rad * b / 7), m = mag(Q); if (m < bm) { bm = m; best = Q; } }
      P = best; rad *= 0.3; }
    if (mag(P) > 2e-3 * vmax) continue;
    if (out.some(z => Math.hypot(z.P[0] - P[0], z.P[1] - P[1], z.P[2] - P[2]) < 0.03)) continue;
    out.push({ P: P, index: windingS(V, P, 0.02) });
  }
  return { zeros: out, sum: out.reduce((s, z) => s + z.index, 0), vmax: vmax };
}
/* medan pada torus dalam chart (θ,φ); indeks = lilitan komponen (V^θ,V^φ) */
const TFIELD = {
  phi: () => [0, 1],
  gradx: x => { const R = DG.PARAMS.R, r = DG.PARAMS.r; return [-Math.sin(x[0]) * Math.cos(x[1]) / r, -Math.sin(x[1]) / (R + r * Math.cos(x[0]))]; },
  mix: x => { const g = TFIELD.gradx(x); return [g[0] + 0.15, g[1] + 0.1]; }
};
function torusZeros(V) {
  const N = 120, A = [], mag = x => Math.hypot.apply(null, V(x)); let vmax = 0;
  for (let i = 0; i < N; i++) { A.push([]); for (let j = 0; j < N; j++) { const x = [-Math.PI + TAU * i / N, -Math.PI + TAU * j / N], m = mag(x); A[i].push({ x: x, m: m }); vmax = Math.max(vmax, m); } }
  const out = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const c = A[i][j]; let isMin = true;
    for (let di = -1; di <= 1 && isMin; di++) for (let dj = -1; dj <= 1; dj++) { if ((di || dj) && A[(i + di + N) % N][(j + dj + N) % N].m < c.m) { isMin = false; break; } }
    if (!isMin) continue;
    let x = c.x, rad = 0.06;
    for (let it = 0; it < 6; it++) { let best = x, bm = mag(x); for (let a = -7; a <= 7; a++) for (let b = -7; b <= 7; b++) { const y = [x[0] + rad * a / 7, x[1] + rad * b / 7], m = mag(y); if (m < bm) { bm = m; best = y; } } x = best; rad *= 0.3; }
    if (mag(x) > 2e-3 * vmax) continue;
    x = x.map(v => DG.wrap(v));
    if (out.some(z => Math.hypot(DG.wrap(z.x[0] - x[0]), DG.wrap(z.x[1] - x[1])) < 0.03)) continue;
    let tot = 0, prev = null;
    for (let k = 0; k <= 96; k++) { const a = TAU * k / 96, w = V([x[0] + 0.02 * Math.cos(a), x[1] + 0.02 * Math.sin(a)]), an = Math.atan2(w[1], w[0]);
      if (prev !== null) { let dd = an - prev; while (dd > Math.PI) dd -= TAU; while (dd < -Math.PI) dd += TAU; tot += dd; } prev = an; }
    out.push({ x: x, index: Math.round(tot / TAU) });
  }
  return { zeros: out, sum: out.reduce((s, z) => s + z.index, 0), vmax: vmax };
}
/* monopol Dirac/Wu–Yang dengan muatan n: a_N = (n/2)(1 − cos θ)dφ, a_S = −(n/2)(1 + cos θ)dφ, F = (n/2) sin θ dθ∧dφ */
function monopole(n) {
  const FN = DG.quad2((th, ph) => 0.5 * n * Math.sin(th), 0, Math.PI / 2, 0, TAU, 6, 12);
  const FS = DG.quad2((th, ph) => 0.5 * n * Math.sin(th), Math.PI / 2, Math.PI, 0, TAU, 6, 12);
  const loopN = DG.quad(ph => 0.5 * n * (1 - Math.cos(Math.PI / 2)), 0, TAU, 4, 8), loopS = DG.quad(ph => -0.5 * n * (1 + Math.cos(Math.PI / 2)), 0, TAU, 4, 8);
  const gap = Math.hypot(Math.cos(TAU * n) - 1, Math.sin(TAU * n));
  return { n: n, intF: FN + FS, FN: FN, FS: FS, loopN: loopN, loopS: loopS, chern: (FN + FS) / TAU, singleValued: gap < 1e-9, gap: gap };
}

/* ---------- Matriks kompleks 2×2: [re00,im00,re01,im01,re10,im10,re11,im11] ---------- */
const C2 = {
  I: () => [1, 0, 0, 0, 0, 0, 1, 0],
  mul(A, B) {
    const o = new Array(8);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      let re = 0, im = 0;
      for (let k = 0; k < 2; k++) { const ar = A[4 * i + 2 * k], ai = A[4 * i + 2 * k + 1], br = B[4 * k + 2 * j], bi = B[4 * k + 2 * j + 1]; re += ar * br - ai * bi; im += ar * bi + ai * br; }
      o[4 * i + 2 * j] = re; o[4 * i + 2 * j + 1] = im;
    }
    return o;
  },
  add: (A, B) => A.map((v, i) => v + B[i]), sub: (A, B) => A.map((v, i) => v - B[i]), sc: (A, s) => A.map(v => v * s),
  dag: A => [A[0], -A[1], A[4], -A[5], A[2], -A[3], A[6], -A[7]],
  tr: A => [A[0] + A[6], A[1] + A[7]],
  norm: A => Math.sqrt(A.reduce((s, v) => s + v * v, 0))
};
/* X(a) = i a·σ ∈ su(2) */
const su2 = a => [0, a[2], a[1], a[0], -a[1], a[0], 0, -a[2]];
const su2vec = X => [X[3], X[2], X[1]];
const su2res = X => Math.hypot(X[0], X[6], X[1] + X[7], X[2] + X[4], X[3] - X[5]); // jarak dari su(2)
function su2exp(a) { const t = Math.hypot(a[0], a[1], a[2]); const c = Math.cos(t), s = t < 1e-12 ? 1 - t * t / 6 : Math.sin(t) / t; return C2.add(C2.sc(C2.I(), c), C2.sc(su2(a), s)); }
const cross = DG.x3;
/* turunan beda pusat orde 4 untuk fungsi bernilai larik */
function dfd(f, x, j, h) {
  h = h || 1e-3; const sh = s => { const y = x.slice(); y[j] += s * h; return f(y); };
  const p2 = sh(2), p1 = sh(1), m1 = sh(-1), m2 = sh(-2); return p1.map((_, i) => (-p2[i] + 8 * p1[i] - 8 * m1[i] + m2[i]) / (12 * h));
}
/* potensial SU(2) contoh: a_x, a_y : ℝ² → ℝ³ (A_μ = X(a_μ)) */
const SU2POT = {
  konstan: { name: 'konstan tak komutatif', f: (x, k) => [[k, 0, 0], [0, k, 0]] },
  lokal: { name: 'terlokalisasi', f: (x, k) => { const e = Math.exp(-(x[0] * x[0] + x[1] * x[1])); return [[0.6 * k * e, 0, -x[1] * e], [0, 0.6 * k * e, x[0] * e]]; } },
  murni: { name: 'gauge murni (F = 0)', f: (x, k) => { const g = su2exp([0.5 * k * x[0], 0.3 * k * x[1], 0.4 * k * x[0] * x[1]]), gd = C2.dag(g);
    return [0, 1].map(j => su2vec(C2.sc(C2.mul(dfd(y => su2exp([0.5 * k * y[0], 0.3 * k * y[1], 0.4 * k * y[0] * y[1]]), x, j), gd), -1))); } }
};
/* fungsi gauge g(x) = exp(X(λ(x))), λ: ℝ² → ℝ³ */
const SU2GAUGE = {
  putar: { name: 'rotasi σ₃ sebesar s·x', f: (x, s) => [0, 0, s * x[0]] },
  campur: { name: 'campuran', f: (x, s) => [s * Math.sin(x[0]), s * Math.cos(x[1]) * 0.8, 0.5 * s * x[0] * x[1]] },
  kuat: { name: 'kuat dan berpilin', f: (x, s) => [s * (x[0] * x[0] - x[1]), s * Math.sin(2 * x[1]), s * Math.cos(x[0] + x[1])] }
};
/* medan kuat F_xy = ∂_x A_y − ∂_y A_x + [A_x, A_y]; dalam vektor: f = ∂_x a_y − ∂_y a_x − 2 a_x × a_y */
function su2F(apot, x) {
  const a = apot(x), dax = dfd(y => apot(y)[1], x, 0), day = dfd(y => apot(y)[0], x, 1), c = cross(a[0], a[1]);
  return [0, 1, 2].map(i => dax[i] - day[i] - 2 * c[i]);
}
function gaugeSU2(apot, gfun) {
  const G = x => su2exp(gfun(x));
  const Ap = x => { const g = G(x), gd = C2.dag(g), a = apot(x);
    return [0, 1].map(mu => { const dg = dfd(G, x, mu); const M = C2.sub(C2.mul(C2.mul(g, su2(a[mu])), gd), C2.mul(dg, gd)); return su2vec(M); }); };
  return { G: G, Ap: Ap };
}
/* holonomi loop dψ/dt = B(t)ψ, B = −A(γ̇): Magnus orde 4 dengan dua titik Gauss (Blanes dkk. 2009), langkah exp(Ω) selalu tepat uniter.
   Dengan B = X(b): Ω = (h/2)(b₁+b₂) − (√3/6)h² (b₂×b₁) dalam bentuk vektor. */
function holonomySU2(apot, loop, N) {
  N = N || 600; let U = C2.I(); const h = 1 / N, c1 = 0.5 - Math.sqrt(3) / 6, c2 = 0.5 + Math.sqrt(3) / 6, k3 = Math.sqrt(3) / 6 * h * h;
  const b = t => { const q = loop(t), a = apot(q.p); return [0, 1, 2].map(i => -(a[0][i] * q.dp[0] + a[1][i] * q.dp[1])); };
  for (let k = 0; k < N; k++) { const b1 = b((k + c1) * h), b2 = b((k + c2) * h), cr = cross(b2, b1);
    U = C2.mul(su2exp([0, 1, 2].map(i => 0.5 * h * (b1[i] + b2[i]) - k3 * cr[i])), U); }
  return U;
}
const squareLoop = (c, e) => { const P = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(v => [c[0] + v[0] * e / 2, c[1] + v[1] * e / 2]);
  return t => { const k = Math.min(3, Math.floor(t * 4)), s = t * 4 - k, A = P[k], B = P[(k + 1) % 4]; return { p: [A[0] + (B[0] - A[0]) * s, A[1] + (B[1] - A[1]) * s], dp: [4 * (B[0] - A[0]), 4 * (B[1] - A[1])] }; }; };
const circleLoop = (c, r) => t => ({ p: [c[0] + r * Math.cos(TAU * t), c[1] + r * Math.sin(TAU * t)], dp: [-TAU * r * Math.sin(TAU * t), TAU * r * Math.cos(TAU * t)] });

/* ---------- U(1): A = i a, g = e^{iλ}, a′ = a − dλ, f = ∂_x a_y − ∂_y a_x ---------- */
const U1POT = {
  seragam: { name: 'medan seragam B', f: (x, k) => [-0.5 * k * x[1], 0.5 * k * x[0]] },
  tabung: { name: 'tabung fluks (Aharonov–Bohm)', f: (x, k) => { const r2 = x[0] * x[0] + x[1] * x[1], s2 = 0.09, h = r2 < 1e-12 ? 1 / s2 : (1 - Math.exp(-r2 / s2)) / r2; return [-k * h * x[1] / TAU, k * h * x[0] / TAU]; } },
  pusaran: { name: 'pusaran halus', f: (x, k) => { const e = Math.exp(-(x[0] * x[0] + x[1] * x[1])); return [-k * x[1] * e + 0.3 * k, k * x[0] * e]; } }
};
const U1GAUGE = {
  gelombang: { name: 'λ = s sin x cos y', f: (x, s) => s * Math.sin(x[0]) * Math.cos(x[1]) },
  pelana: { name: 'λ = s xy', f: (x, s) => s * x[0] * x[1] },
  linear: { name: 'λ = s(x + 2y)', f: (x, s) => s * (x[0] + 2 * x[1]) }
};
function u1F(apot, x) { const dax = dfd(y => apot(y), x, 0), day = dfd(y => apot(y), x, 1); return dax[1] - day[0]; }
function gaugeU1(apot, lam) { return x => { const a = apot(x), g = [dfd(y => [lam(y)], x, 0)[0], dfd(y => [lam(y)], x, 1)[0]]; return [a[0] - g[0], a[1] - g[1]]; }; }
const u1Loop = (apot, loop, panels) => DG.quad(t => { const q = loop(t), a = apot(q.p); return a[0] * q.dp[0] + a[1] * q.dp[1]; }, 0, 1, panels || 32, 16);

/* ---------- analisis transformasi gauge untuk tabel (dipakai 3.6 dan mesin invariansi 3.7) ---------- */
const TOLFD = 1e-7, maxA = v => (Array.isArray(v) ? v.reduce((m, z) => Math.max(m, maxA(z)), 0) : Math.abs(v));
const rel = (a, b) => DG.idiff([a], [b]);
/* transformasi gauge pada satu titik dan satu loop */
function analyzeGauge(kind, potKey, gKey, k, sg, p, loopR) {
  const R = [], push = (key, name, kind2, a, b, law, res, verdict) => R.push({ key: key, name: name, kind: kind2, A: a, B: b, law: law, res: res, verdict: verdict, compSame: DG.idiff(a, b) <= 1e-12 });
  const loop = DG.circleLoop(p, loopR || 0.5);
  if (kind === 'su2') {
    const apot = x => DG.SU2POT[potKey].f(x, k), gf = x => DG.SU2GAUGE[gKey].f(x, sg), T = DG.gaugeSU2(apot, gf);
    const a = apot(p), ap = T.Ap(p), f = DG.su2F(apot, p), fp = DG.su2F(T.Ap, p), g = T.G(p);
    const fconj = DG.su2vec(C2.mul(C2.mul(g, DG.su2(f)), C2.dag(g)));
    push('A', 'potensial A_x, A_y (vektor su(2))', 'bukan tensor', a, ap, 'A′ = gAg⁻¹ − (dg)g⁻¹', null, 'nt');
    push('F', 'kuat medan F_xy', 'adjoin', f, fp, 'F′ = gFg⁻¹', DG.idiff(fp, fconj), DG.idiff(fp, fconj) <= TOLFD ? 'cov' : 'fail');
    const n1 = -2 * (f[0] * f[0] + f[1] * f[1] + f[2] * f[2]), n2 = -2 * (fp[0] * fp[0] + fp[1] * fp[1] + fp[2] * fp[2]);
    push('trF2', 'tr(F_xy²) = −2|f|²', 'invarian gauge', n1, n2, 'tr(gFg⁻¹gFg⁻¹) = tr(F²)', rel(n1, n2), rel(n1, n2) <= TOLFD ? 'inv' : 'fail');
    const U = DG.holonomySU2(apot, loop, 600), Up = DG.holonomySU2(T.Ap, loop, 600), g0 = T.G(loop(0).p), Uc = C2.mul(C2.mul(g0, U), C2.dag(g0));
    push('U', 'holonomi U(γ) (matriks)', 'konjugat', U, Up, 'U′ = g(x₀) U g(x₀)⁻¹', C2.norm(C2.sub(Up, Uc)), C2.norm(C2.sub(Up, Uc)) <= 1e-6 ? 'cov' : 'fail');
    const W = C2.tr(U)[0] / 2, Wp = C2.tr(Up)[0] / 2;
    push('W', 'loop Wilson W = ½ tr U(γ)', 'invarian gauge', W, Wp, 'jejak invarian di bawah konjugasi', rel(W, Wp), rel(W, Wp) <= 1e-6 ? 'inv' : 'fail');
    return { rows: R, a: a, ap: ap, f: f, fp: fp };
  }
  const apot = x => DG.U1POT[potKey].f(x, k), lam = x => DG.U1GAUGE[gKey].f(x, sg), ap = DG.gaugeU1(apot, lam);
  const f = DG.u1F(apot, p), fp = DG.u1F(ap, p), L1 = DG.u1Loop(apot, loop), L2 = DG.u1Loop(ap, loop);
  push('A', 'potensial a_x, a_y', 'bukan tensor', apot(p), ap(p), 'a′ = a − dλ', null, 'nt');
  push('F', 'kuat medan f = ∂_x a_y − ∂_y a_x', 'invarian gauge', f, fp, 'd(dλ) = 0', rel(f, fp), rel(f, fp) <= TOLFD ? 'inv' : 'fail');
  push('L', 'fase loop ∮a', 'invarian gauge', L1, L2, '∮dλ = 0 untuk λ bernilai tunggal', rel(L1, L2), rel(L1, L2) <= 1e-9 ? 'inv' : 'fail');
  return { rows: R, f: f, fp: fp };
}
Object.assign(DG, { analyzeGauge: analyzeGauge, section: section, zeros1: zeros1, transitions: transitions, SFIELD: SFIELD, sphereField: sphereField, sphereZeros: sphereZeros, windingS: windingS,
  TFIELD: TFIELD, torusZeros: torusZeros, monopole: monopole, C2: C2, su2: su2, su2vec: su2vec, su2res: su2res, su2exp: su2exp, dfd: dfd,
  SU2POT: SU2POT, SU2GAUGE: SU2GAUGE, su2F: su2F, gaugeSU2: gaugeSU2, holonomySU2: holonomySU2, squareLoop: squareLoop, circleLoop: circleLoop,
  U1POT: U1POT, U1GAUGE: U1GAUGE, u1F: u1F, gaugeU1: gaugeU1, u1Loop: u1Loop, frameAt: frameAt });
if (typeof module === 'object' && module.exports) module.exports = DG;
})(typeof globalThis !== 'undefined' ? globalThis : this);
