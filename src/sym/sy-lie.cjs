/* SY (bagian 2): matriks real dan kompleks, peta eksponensial, aljabar Lie matriks.
   Matriks kompleks disimpan sebagai {r, i} (dua matriks real); matriks real adalah kasus i = 0.
   Kurung Lie aljabar matriks: [X, Y] = XY − YX. Konstanta struktur: [T_a, T_b] = Σ_c c_ab^c T_c.
   Konvensi Lorentz: η = diag(−1, 1, 1, 1), koordinat (ct, x, y, z). */
(function (root) {
'use strict';
const SY = (typeof module === 'object' && module.exports) ? require('./sy-grp.cjs') : root.SY;
const DG = (typeof module === 'object' && module.exports) ? require('../diff/dg-core.cjs') : root.DG;
/* ---------- 1. Matriks kompleks ---------- */
const zeros = (n, m) => Array.from({ length: n }, () => new Array(m === undefined ? n : m).fill(0));
const rmul = (A, B) => A.map(r => B[0].map((_, j) => { let s = 0; for (let k = 0; k < r.length; k++) s += r[k] * B[k][j]; return s; }));
const radd = (A, B, s) => A.map((r, i) => r.map((v, j) => v + (s === undefined ? 1 : s) * B[i][j]));
const rT = A => A[0].map((_, j) => A.map(r => r[j]));
const C = (r, i) => ({ r: r, i: i || zeros(r.length, r[0].length) });
const ceye = n => C(zeros(n).map((r, i) => r.map((_, j) => (i === j ? 1 : 0))));
const cmul = (A, B) => C(radd(rmul(A.r, B.r), rmul(A.i, B.i), -1), radd(rmul(A.r, B.i), rmul(A.i, B.r)));
const cadd = (A, B, s) => C(radd(A.r, B.r, s), radd(A.i, B.i, s));
const csc = (A, z) => { z = typeof z === 'number' ? [z, 0] : z; return C(radd(A.r.map(r => r.map(v => v * z[0])), A.i.map(r => r.map(v => v * z[1])), -1), radd(A.r.map(r => r.map(v => v * z[1])), A.i.map(r => r.map(v => v * z[0])))); };
const cdag = A => C(rT(A.r), rT(A.i).map(r => r.map(v => -v)));
const cT = A => C(rT(A.r), rT(A.i));
const cconj = A => C(A.r, A.i.map(r => r.map(v => -v)));
const ctr = A => [A.r.reduce((s, r, k) => s + r[k], 0), A.i.reduce((s, r, k) => s + r[k], 0)];
const cnorm = A => Math.sqrt(A.r.reduce((s, r, i) => s + r.reduce((t, v, j) => t + v * v + A.i[i][j] * A.i[i][j], 0), 0));
const cdist = (A, B) => cnorm(cadd(A, B, -1));
const cbr = (A, B) => cadd(cmul(A, B), cmul(B, A), -1);
function ckron(A, B) { const n = A.r.length, m = B.r.length, R = zeros(n * m), I = zeros(n * m);
  for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) for (let c = 0; c < m; c++) for (let d = 0; d < m; d++) { const x = [A.r[a][b], A.i[a][b]], y = [B.r[c][d], B.i[c][d]]; R[a * m + c][b * m + d] = x[0] * y[0] - x[1] * y[1]; I[a * m + c][b * m + d] = x[0] * y[1] + x[1] * y[0]; }
  return C(R, I); }
/* determinan kompleks (eliminasi Gauss dengan pivot) */
function cdet(A) {
  const n = A.r.length, R = A.r.map(r => r.slice()), I = A.i.map(r => r.slice()); let d = [1, 0];
  const cm = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], cdv = (a, b) => { const q = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / q, (a[1] * b[0] - a[0] * b[1]) / q]; };
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.hypot(R[r][c], I[r][c]) > Math.hypot(R[p][c], I[p][c])) p = r;
    if (Math.hypot(R[p][c], I[p][c]) === 0) return [0, 0];
    if (p !== c) { [R[p], R[c]] = [R[c], R[p]]; [I[p], I[c]] = [I[c], I[p]]; d = [-d[0], -d[1]]; }
    const piv = [R[c][c], I[c][c]]; d = cm(d, piv);
    for (let r = c + 1; r < n; r++) { const f = cdv([R[r][c], I[r][c]], piv); for (let k = c; k < n; k++) { const t = cm(f, [R[c][k], I[c][k]]); R[r][k] -= t[0]; I[r][k] -= t[1]; } }
  }
  return d;
}
function cinv(A) { /* Gauss–Jordan kompleks */
  const n = A.r.length, R = A.r.map((r, i) => r.concat(zeros(1, n)[0].map((_, j) => (i === j ? 1 : 0)))), I = A.i.map(r => r.concat(new Array(n).fill(0)));
  const cm = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], cdv = (a, b) => { const q = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / q, (a[1] * b[0] - a[0] * b[1]) / q]; };
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.hypot(R[r][c], I[r][c]) > Math.hypot(R[p][c], I[p][c])) p = r;
    if (Math.hypot(R[p][c], I[p][c]) < 1e-14) return null;
    [R[p], R[c]] = [R[c], R[p]]; [I[p], I[c]] = [I[c], I[p]];
    const piv = [R[c][c], I[c][c]]; for (let k = 0; k < 2 * n; k++) { const t = cdv([R[c][k], I[c][k]], piv); R[c][k] = t[0]; I[c][k] = t[1]; }
    for (let r = 0; r < n; r++) if (r !== c) { const f = [R[r][c], I[r][c]]; for (let k = 0; k < 2 * n; k++) { const t = cm(f, [R[c][k], I[c][k]]); R[r][k] -= t[0]; I[r][k] -= t[1]; } }
  }
  return C(R.map(r => r.slice(n)), I.map(r => r.slice(n)));
}
/* exp lewat penskalaan-pengkuadratan dan deret Taylor (orde 20); galat pembulatan ~1e-15·e^{‖A‖} */
function cexpm(A) {
  const n = A.r.length, nr = cnorm(A), s = nr > 0.5 ? Math.ceil(Math.log2(nr / 0.5)) : 0, B = csc(A, 1 / Math.pow(2, s));
  let T = ceye(n), S = ceye(n); for (let k = 1; k <= 20; k++) { T = csc(cmul(T, B), 1 / k); S = cadd(S, T); }
  for (let k = 0; k < s; k++) S = cmul(S, S);
  return S;
}
const isReal = (A, tol) => A.i.every(r => r.every(v => Math.abs(v) <= (tol || 1e-12)));
/* ---------- 2. Basis aljabar Lie ---------- */
const sig = [C([[0, 1], [1, 0]]), C(zeros(2), [[0, -1], [1, 0]]), C([[1, 0], [0, -1]])];
const eps3 = (i, j, k) => ((i - j) * (j - k) * (k - i)) / 2;
const Lso3 = [0, 1, 2].map(k => C([0, 1, 2].map(i => [0, 1, 2].map(j => -eps3(k, i, j)))));
const E = (n, a, b) => C(zeros(n).map((r, i) => r.map((_, j) => (i === a && j === b ? 1 : 0))));
const eta4 = [[-1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]];
const lorJ = [0, 1, 2].map(k => C([0, 1, 2, 3].map(i => [0, 1, 2, 3].map(j => (i && j ? -eps3(k, i - 1, j - 1) : 0)))));
const lorK = [0, 1, 2].map(k => cadd(E(4, 0, k + 1), E(4, k + 1, 0)));
const Om4 = [[0, 0, 1, 0], [0, 0, 0, 1], [-1, 0, 0, 0], [0, -1, 0, 0]];
const sp4 = (() => { const out = [], lab = []; for (let a = 0; a < 4; a++) for (let b = a; b < 4; b++) { const S = zeros(4); S[a][b] = S[b][a] = 1; out.push(C(rmul(Om4, S).map(r => r.map(v => -v)))); lab.push('S' + (a + 1) + (b + 1)); } return { b: out, l: lab }; })();
const GM = (() => { const s3 = 1 / Math.sqrt(3), L = []; const m = (re, im) => C(re, im);
  L.push(m([[0, 1, 0], [1, 0, 0], [0, 0, 0]])); L.push(m(zeros(3), [[0, -1, 0], [1, 0, 0], [0, 0, 0]])); L.push(m([[1, 0, 0], [0, -1, 0], [0, 0, 0]]));
  L.push(m([[0, 0, 1], [0, 0, 0], [1, 0, 0]])); L.push(m(zeros(3), [[0, 0, -1], [0, 0, 0], [1, 0, 0]])); L.push(m([[0, 0, 0], [0, 0, 1], [0, 1, 0]]));
  L.push(m(zeros(3), [[0, 0, 0], [0, 0, -1], [0, 1, 0]])); L.push(m([[s3, 0, 0], [0, s3, 0], [0, 0, -2 * s3]])); return L; })();
const ctimes = (A, z) => csc(A, z);
/* syarat keanggotaan grup: daftar [nama, sisa] */
const res = (A, B) => cdist(A, B);
const Rreal = M => res(C(M.r), M);
const ALG = {
  so2: { name: '𝔰𝔬(2)', group: 'SO(2)', basis: [C([[0, -1], [1, 0]])], lab: ['J'], compact: true, member: M => [['MᵀM = I', res(cmul(cT(M), M), ceye(2))], ['det M = 1', Math.hypot(cdet(M)[0] - 1, cdet(M)[1])], ['real', Rreal(M)]] },
  so3: { name: '𝔰𝔬(3)', group: 'SO(3)', basis: Lso3, lab: ['L₁', 'L₂', 'L₃'], compact: true, member: M => [['MᵀM = I', res(cmul(cT(M), M), ceye(3))], ['det M = 1', Math.hypot(cdet(M)[0] - 1, cdet(M)[1])], ['real', Rreal(M)]] },
  su2: { name: '𝔰𝔲(2)', group: 'SU(2)', basis: sig.map(s => ctimes(s, [0, -0.5])), lab: ['T₁ = −iσ₁/2', 'T₂ = −iσ₂/2', 'T₃ = −iσ₃/2'], compact: true, member: M => [['U†U = I', res(cmul(cdag(M), M), ceye(2))], ['det U = 1', Math.hypot(cdet(M)[0] - 1, cdet(M)[1])]] },
  sl2: { name: '𝔰𝔩(2, ℝ) = 𝔰𝔭(2, ℝ)', group: 'SL(2, ℝ)', basis: [C([[1, 0], [0, -1]]), E(2, 0, 1), E(2, 1, 0)], lab: ['H', 'E', 'F'], compact: false, member: M => [['det M = 1', Math.hypot(cdet(M)[0] - 1, cdet(M)[1])], ['real', Rreal(M)]] },
  gl2: { name: '𝔤𝔩(2, ℝ)', group: 'GL(2, ℝ)', basis: [E(2, 0, 0), E(2, 0, 1), E(2, 1, 0), E(2, 1, 1)], lab: ['E₁₁', 'E₁₂', 'E₂₁', 'E₂₂'], compact: false, member: M => [['det M ≠ 0 (det = ' + cdet(M)[0].toFixed(4) + ')', cdet(M)[0] === 0 ? 1 : 0], ['real', Rreal(M)]] },
  so11: { name: '𝔰𝔬(1, 1)', group: 'SO⁺(1, 1)', basis: [C([[0, 1], [1, 0]])], lab: ['K'], compact: false, member: M => [['MᵀηM = η', res(cmul(cmul(cT(M), C([[-1, 0], [0, 1]])), M), C([[-1, 0], [0, 1]]))], ['det = 1', Math.abs(cdet(M)[0] - 1)], ['M₀₀ ≥ 1', M.r[0][0] >= 1 - 1e-12 ? 0 : 1]] },
  so13: { name: '𝔰𝔬(1, 3)', group: 'SO⁺(1, 3) (Lorentz)', basis: lorJ.concat(lorK), lab: ['J₁', 'J₂', 'J₃', 'K₁', 'K₂', 'K₃'], compact: false, member: M => [['ΛᵀηΛ = η', res(cmul(cmul(cT(M), C(eta4)), M), C(eta4))], ['det Λ = 1', Math.abs(cdet(M)[0] - 1)], ['Λ⁰₀ ≥ 1', M.r[0][0] >= 1 - 1e-12 ? 0 : 1]] },
  sp4: { name: '𝔰𝔭(4, ℝ)', group: 'Sp(4, ℝ)', basis: sp4.b, lab: sp4.l, compact: false, member: M => [['MᵀΩM = Ω', res(cmul(cmul(cT(M), C(Om4)), M), C(Om4))], ['real', Rreal(M)]] },
  su3: { name: '𝔰𝔲(3)', group: 'SU(3)', basis: GM.map(l => ctimes(l, [0, -0.5])), lab: GM.map((_, a) => 'T' + SY.SUBD(a + 1)), compact: true, member: M => [['U†U = I', res(cmul(cdag(M), M), ceye(3))], ['det U = 1', Math.hypot(cdet(M)[0] - 1, cdet(M)[1])]] }
};
const comb = (basis, a) => basis.reduce((S, T, k) => cadd(S, T, a[k] || 0), csc(basis[0], 0));
/* konstanta struktur lewat kuadrat terkecil real; sisa ≈ 0 berarti span tertutup terhadap kurung (aljabar Lie) */
function structure(basis) {
  const d = basis.length, vec = A => A.r.flat().concat(A.i.flat()), B = basis.map(vec), m = B[0].length;
  const G = zeros(d).map((r, a) => r.map((_, b) => B[a].reduce((s, v, k) => s + v * B[b][k], 0))), Gi = DG.inv(G);
  const c = [], resid = [];
  for (let a = 0; a < d; a++) { c.push([]); for (let b = 0; b < d; b++) { const v = vec(cbr(basis[a], basis[b])), rhs = B.map(bb => bb.reduce((s, x, k) => s + x * v[k], 0)), co = Gi.map(r => r.reduce((s, x, k) => s + x * rhs[k], 0));
    let r2 = 0; for (let k = 0; k < m; k++) { let t = v[k]; for (let e = 0; e < d; e++) t -= co[e] * B[e][k]; r2 += t * t; } resid.push(Math.sqrt(r2)); c[a].push(co); } }
  return { c: c, resid: Math.max.apply(null, resid) };
}
/* ad_a sebagai matriks d×d: (ad_a)_{cb} = c_ab^c ; bentuk Killing K_ab = tr(ad_a ad_b) */
const adMats = S => S.c.map((row, a) => row[0].map((_, cc) => row.map(co => co[cc])));
function killing(S) { const ad = adMats(S); return ad.map(A => ad.map(B => rmul(A, B).reduce((s, r, k) => s + r[k], 0))); }
/* koordinat X dalam basis (kuadrat terkecil) */
function coords(basis, X) { const vec = A => A.r.flat().concat(A.i.flat()), B = basis.map(vec), v = vec(X), d = basis.length;
  const G = zeros(d).map((r, a) => r.map((_, b) => B[a].reduce((s, x, k) => s + x * B[b][k], 0))), rhs = B.map(bb => bb.reduce((s, x, k) => s + x * v[k], 0)); return DG.inv(G).map(r => r.reduce((s, x, k) => s + x * rhs[k], 0)); }
/* Ad_g matriks d×d: kolom b = koordinat g T_b g⁻¹ */
function AdMat(basis, g) { const gi = cinv(g); return rT(basis.map(T => coords(basis, cmul(cmul(g, T), gi)))); }
function rexpm(A) { return cexpm(C(A)).r; }
/* uji Jacobi dan antisimetri pada kombinasi acak berbenih */
function jacobiCheck(basis, seed, N) {
  const R = SY.rng(seed || 3), rnd = () => basis.map(() => 2 * R() - 1); let jac = 0, anti = 0;
  for (let t = 0; t < (N || 20); t++) { const X = comb(basis, rnd()), Y = comb(basis, rnd()), Z = comb(basis, rnd());
    const J = cadd(cadd(cbr(X, cbr(Y, Z)), cbr(Y, cbr(Z, X))), cbr(Z, cbr(X, Y))), s = cnorm(X) * cnorm(Y) * cnorm(Z) || 1; jac = Math.max(jac, cnorm(J) / s); anti = Math.max(anti, cnorm(cadd(cbr(X, Y), cbr(Y, X))) / (cnorm(X) * cnorm(Y) || 1)); }
  return { jacobi: jac, anti: anti };
}
/* BCH terpotong: Z₁ = X + Y, Z₂ = Z₁ + ½[X,Y], Z₃ = Z₂ + (1/12)([X,[X,Y]] + [Y,[Y,X]]), Z₄ = Z₃ − (1/24)[Y,[X,[X,Y]]] */
function bch(X, Y, k) {
  let Z = cadd(X, Y); if (k >= 2) Z = cadd(Z, cbr(X, Y), 0.5);
  if (k >= 3) Z = cadd(Z, cadd(cbr(X, cbr(X, Y)), cbr(Y, cbr(Y, X))), 1 / 12);
  if (k >= 4) Z = cadd(Z, cbr(Y, cbr(X, cbr(X, Y))), -1 / 24);
  return Z;
}
/* galat ‖e^{tX} e^{tY} − e^{Z_k(tX,tY)}‖ untuk beberapa t: kemiringan log–log ≈ k + 1 */
function bchErrors(X, Y, k, ts) { return ts.map(t => { const a = csc(X, t), b = csc(Y, t); return [t, cdist(cmul(cexpm(a), cexpm(b)), cexpm(bch(a, b, k)))]; }); }
/* komutator grup e^{tX}e^{tY}e^{−tX}e^{−tY} = I + t²[X,Y] + O(t³) */
function groupComm(X, Y, t) { const a = cexpm(csc(X, t)), b = cexpm(csc(Y, t)), g = cmul(cmul(a, b), cmul(cexpm(csc(X, -t)), cexpm(csc(Y, -t)))); return { g: g, err: cdist(g, cadd(ceye(X.r.length), cbr(X, Y), t * t)) }; }
/* Maurer–Cartan sepanjang subgrup satu parameter: g(t)⁻¹ g′(t) = X (beda pusat) */
function maurerCartan(X, t, h) { h = h || 1e-5; const g = cexpm(csc(X, t)), dg = csc(cadd(cexpm(csc(X, t + h)), cexpm(csc(X, t - h)), -1), 1 / (2 * h)); return cdist(cmul(cinv(g), dg), X); }
/* SL(2,ℝ): g = e^X untuk suatu X ∈ 𝔰𝔩(2,ℝ) ⇔ tr g > −2 atau g = −I. Bukti: nilai eigen X adalah ±λ dengan λ real atau imajiner,
   jadi tr e^X = 2cosh λ ≥ 2 atau 2cos μ ∈ [−2, 2], dan tr e^X = −2 hanya bila μ ganjil·π sehingga e^X = −I. Sebaliknya unsur
   hiperbolik (tr > 2), eliptik (|tr| < 2), dan parabolik dengan nilai eigen 1 punya logaritma real. */
function sl2InImage(g) { const t = g.r[0][0] + g.r[1][1]; if (t > -2 + 1e-12) return { inImage: true, tr: t }; if (Math.abs(t + 2) <= 1e-12 && cdist(g, csc(ceye(2), -1)) < 1e-12) return { inImage: true, tr: t }; return { inImage: false, tr: t }; }

Object.assign(SY, { zeros: zeros, rmul: rmul, radd: radd, rT: rT, C: C, ceye: ceye, cmul: cmul, cadd: cadd, csc: csc, cdag: cdag, cT: cT, cconj: cconj, ctr: ctr, cnorm: cnorm, cdist: cdist, cbr: cbr,
  ckron: ckron, cdet: cdet, cinv: cinv, cexpm: cexpm, rexpm: rexpm, isReal: isReal, sig: sig, eps3: eps3, Lso3: Lso3, E: E, eta4: eta4, lorJ: lorJ, lorK: lorK, Om4: Om4, GM: GM, ALG: ALG, comb: comb,
  structure: structure, adMats: adMats, killing: killing, coords: coords, AdMat: AdMat, jacobiCheck: jacobiCheck, bch: bch, bchErrors: bchErrors, groupComm: groupComm, maurerCartan: maurerCartan, sl2InImage: sl2InImage });
if (typeof module === 'object' && module.exports) module.exports = SY;
})(typeof globalThis !== 'undefined' ? globalThis : this);
