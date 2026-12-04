/* SY (bagian 6): ruang-waktu Minkowski dan grup Lorentz–Poincaré.
   KONVENSI: η = diag(−1, 1, 1, 1) (signature −+++), koordinat x = (x⁰, x¹, x², x³) dengan x⁰ = ct dan satuan c = 1 di perhitungan.
   Interval s² = η(Δx, Δx) = −(Δx⁰)² + |Δx|²: s² < 0 seperti-waktu, s² > 0 seperti-ruang, s² = 0 nol (cahaya).
   Boost pasif ke kerangka berkecepatan β: x′⁰ = γ(x⁰ − β·x), x′ = x + [(γ−1)(β̂·x) − γ|β|x⁰] β̂ (matriks pada boost()). Konvensi signature +−−− juga lazim;
   tanda s² dan p·p berbalik, isi fisikanya sama. */
(function (root) {
'use strict';
const SY = (typeof module === 'object' && module.exports) ? require('./sy-mech.cjs') : root.SY;
const { C, ceye, cmul, cadd, csc, cdag, ctr, cdist, zeros, rmul, rT, sig } = SY;
const ETA = [[-1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]];
const mv4 = (L, x) => L.map(r => r.reduce((s, v, k) => s + v * x[k], 0));
const mdot = (a, b) => -a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
function boost(b) {
  const b2 = b[0] * b[0] + b[1] * b[1] + b[2] * b[2]; if (b2 >= 1) throw new Error('|β| harus < 1');
  const g = 1 / Math.sqrt(1 - b2), L = [[g, -g * b[0], -g * b[1], -g * b[2]], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]];
  for (let i = 0; i < 3; i++) { L[i + 1][0] = -g * b[i]; for (let j = 0; j < 3; j++) L[i + 1][j + 1] = (i === j ? 1 : 0) + (b2 > 0 ? (g - 1) * b[i] * b[j] / b2 : 0); }
  return L;
}
function rotation(n, t) { const R = SY.rodrigues(n, t), L = zeros(4); L[0][0] = 1; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) L[i + 1][j + 1] = R[i][j]; return L; }
function det4(A) { return SY.cdet(C(A))[0]; }
function lorentzCheck(L) {
  const R = rmul(rmul(rT(L), ETA), L); let m = 0; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) m = Math.max(m, Math.abs(R[i][j] - ETA[i][j]));
  const d = det4(L), proper = d > 0, ortho = L[0][0] >= 1 - 1e-12;
  return { resid: m, det: d, L00: L[0][0], proper: proper, ortho: ortho, comp: (proper ? 'L↑₊' : 'L↑₋').replace('↑', ortho ? '↑' : '↓') };
}
/* dekomposisi kutub Λ = B(w)·R (R rotasi): w dari kolom pertama Λ; sudut Wigner dari blok 3×3 R */
function polar(L) { const c = [L[0][0], L[1][0], L[2][0], L[3][0]], w = [-c[1] / c[0], -c[2] / c[0], -c[3] / c[0]], R = rmul(boost(w.map(v => -v)), L);
  const tr = R[1][1] + R[2][2] + R[3][3], ang = Math.acos(Math.max(-1, Math.min(1, (tr - 1) / 2))), ax = [R[3][2] - R[2][3], R[1][3] - R[3][1], R[2][1] - R[1][2]];
  let rotRes = Math.abs(R[0][0] - 1); for (let i = 1; i < 4; i++) rotRes = Math.max(rotRes, Math.abs(R[0][i]), Math.abs(R[i][0])); return { w: w, R: R, angle: ang, axis: ax, rotRes: rotRes }; }
const rapidity = b => Math.atanh(b), addVel = (a, b) => (a + b) / (1 + a * b);
function interval(a, b) { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2], b[3] - a[3]], s2 = mdot(d, d), tol = 1e-12 * Math.max(1, ...d.map(Math.abs)) ** 2;
  return { s2: s2, kind: Math.abs(s2) <= tol ? 'nol (cahaya)' : s2 < 0 ? 'seperti-waktu' : 'seperti-ruang', tau: s2 < 0 ? Math.sqrt(-s2) : null }; }
/* waktu diri sepanjang garis dunia x(t) (1+1): τ = ∫√(1 − v²) dt, kuadratur Gauss–Legendre komposit pada v = dx/dt */
function properTime(vfun, t0, t1) { const DG = SY.DG; return DG.quad(t => Math.sqrt(Math.max(0, 1 - vfun(t) * vfun(t))), t0, t1, 64, 8); }
/* gerak hiperbolik (percepatan diri a konstan dari diam): x(t) = (√(1 + a²t²) − 1)/a, τ(t) = asinh(at)/a (eksak) */
const hyperbolic = a => ({ x: t => (Math.sqrt(1 + a * a * t * t) - 1) / a, v: t => a * t / Math.sqrt(1 + a * a * t * t), tau: t => Math.asinh(a * t) / a });
function fourMomentum(m, v) { const v2 = v[0] * v[0] + v[1] * v[1] + v[2] * v[2], g = 1 / Math.sqrt(1 - v2); return [m * g, m * g * v[0], m * g * v[1], m * g * v[2]]; }
/* SL(2,ℂ) → SO⁺(1,3): X(x) = x⁰I + x·σ, det X = (x⁰)² − |x|² = −η(x,x); x ↦ A X A† */
const X2 = x => cadd(csc(ceye(2), x[0]), sig.reduce((S, s, k) => cadd(S, s, x[k + 1]), C(zeros(2))));
const unX2 = X => [0.5 * ctr(X)[0]].concat(sig.map(s => 0.5 * ctr(cmul(s, X))[0]));
function lambdaOf(A) { const L = zeros(4); for (let nu = 0; nu < 4; nu++) { const e = [0, 0, 0, 0]; e[nu] = 1; const y = unX2(cmul(cmul(A, X2(e)), cdag(A))); for (let mu = 0; mu < 4; mu++) L[mu][nu] = y[mu]; } return L; }
/* Poincaré: (Λ, a)·(Λ′, a′) = (ΛΛ′, a + Λa′); aksi x ↦ Λx + a */
const pmulP = (g, h) => ({ L: rmul(g.L, h.L), a: g.a.map((v, i) => v + mv4(g.L, h.a)[i]) });
const pact = (g, x) => mv4(g.L, x).map((v, i) => v + g.a[i]);

Object.assign(SY, { ETA: ETA, mv4: mv4, mdot: mdot, boost: boost, rotation: rotation, det4: det4, lorentzCheck: lorentzCheck, polar: polar, rapidity: rapidity, addVel: addVel, interval: interval,
  properTime: properTime, hyperbolic: hyperbolic, fourMomentum: fourMomentum, X2: X2, unX2: unX2, lambdaOf: lambdaOf, pmulP: pmulP, pact: pact });
if (typeof module === 'object' && module.exports) module.exports = SY;
})(typeof globalThis !== 'undefined' ? globalThis : this);
