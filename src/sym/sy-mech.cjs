/* SY (bagian 5): mekanika Lagrange dan Hamilton, teorema Noether, integrator, kurung Poisson.
   Turunan L dan H dihitung eksak (sampai pembulatan) dengan bilangan hyper-dual dari mesin fase 3 (DG.vfun): tidak ada beda hingga
   di persamaan gerak. Integrasi waktu tetap numerik; sifat "simplektik" adalah teorema tentang METODE (Verlet, titik tengah implisit,
   Euler simplektik), bukan tentang RK4 atau Euler eksplisit.
   Variabel: Lagrangian L(x, y, vx, vy, t); Hamiltonian H(q, p) (1 derajat kebebasan) atau H(x, y, px, py) (2 derajat kebebasan). */
(function (root) {
'use strict';
const SY = (typeof module === 'object' && module.exports) ? require('./sy-cliff.cjs') : root.SY;
const DG = (typeof module === 'object' && module.exports) ? require('../diff/dg-core.cjs') : root.DG;
const LV = ['x', 'y', 'vx', 'vy', 't'];
function solve2(M, b) { const d = M[0][0] * M[1][1] - M[0][1] * M[1][0]; return [(b[0] * M[1][1] - b[1] * M[0][1]) / d, (M[0][0] * b[1] - M[1][0] * b[0]) / d]; }
/* ---------- 1. Lagrangian ---------- */
function lagrangian(src, nd) {
  const f = DG.vfun([src], LV), I = nd === 1 ? [0] : [0, 1];
  const acc = (t, s) => {
    const z = [s[0], nd === 1 ? 0 : s[1], s[nd], nd === 1 ? 0 : s[nd + 1], t], J = f.jac(z)[0], H = f.hess(z)[0];
    const M = I.map(i => I.map(j => H[2 + i][2 + j])), rhs = I.map(i => J[i] - I.reduce((a, j) => a + H[2 + i][j] * z[2 + j], 0) - H[2 + i][4]);
    if (nd === 1) { if (Math.abs(M[0][0]) < 1e-12) throw new Error('∂²L/∂v² = 0: Lagrangian singular, persamaan Euler–Lagrange tidak menentukan percepatan'); return [rhs[0] / M[0][0]]; }
    const det = M[0][0] * M[1][1] - M[0][1] * M[1][0]; if (Math.abs(det) < 1e-12) throw new Error('det(∂²L/∂vᵢ∂vⱼ) = 0: Lagrangian singular'); return solve2(M, rhs);
  };
  const rhs = (t, s) => { const a = acc(t, s); return nd === 1 ? [s[1], a[0]] : [s[2], s[3], a[0], a[1]]; };
  const z5 = (t, s) => [s[0], nd === 1 ? 0 : s[1], s[nd], nd === 1 ? 0 : s[nd + 1], t];
  const val = (t, s) => f(z5(t, s))[0], grad = (t, s) => f.jac(z5(t, s))[0];
  /* muatan Noether: p_i = ∂L/∂v_i; E = Σ v_i p_i − L; L_z = x p_y − y p_x */
  const charges = (t, s) => { const z = z5(t, s), g = grad(t, s), L = val(t, s); return { E: z[2] * g[2] + z[3] * g[3] - L, px: g[2], py: g[3], Lz: z[0] * g[3] - z[1] * g[2] }; };
  return { f: f, nd: nd, rhs: rhs, val: val, grad: grad, charges: charges, z5: z5 };
}
/* variasi δL di bawah generator simetri (prolongasi pertama); simetri ketat ⇔ δL ≡ 0. Dihitung pada sampel acak berbenih. */
const GENS = {
  E: { name: 'translasi waktu', Q: 'E', dL: (g, z) => g[4] },
  px: { name: 'translasi x', Q: 'px', dL: (g, z) => g[0] },
  py: { name: 'translasi y', Q: 'py', dL: (g, z) => g[1] },
  Lz: { name: 'rotasi bidang', Q: 'Lz', dL: (g, z) => -z[1] * g[0] + z[0] * g[1] - z[3] * g[2] + z[2] * g[3] }
};
function symmetryTest(sys, key, N, seed) {
  const R = SY.rng(seed || 11); let m = 0, sc = 0;
  for (let k = 0; k < (N || 200); k++) { const z = [3 * R() - 1.5, sys.nd === 1 ? 0 : 3 * R() - 1.5, 2 * R() - 1, sys.nd === 1 ? 0 : 2 * R() - 1, 4 * R()]; if (Math.hypot(z[0], z[1]) < 0.2) continue;
    const g = sys.f.jac(z)[0]; m = Math.max(m, Math.abs(GENS[key].dL(g, z))); sc = Math.max(sc, ...g.map(Math.abs)); }
  return { max: m, rel: m / Math.max(1, sc), sym: m / Math.max(1, sc) < 1e-10 };
}
function rk4(f, t, y, h) { const k1 = f(t, y), k2 = f(t + h / 2, y.map((v, i) => v + h / 2 * k1[i])), k3 = f(t + h / 2, y.map((v, i) => v + h / 2 * k2[i])), k4 = f(t + h, y.map((v, i) => v + h * k3[i])); return y.map((v, i) => v + h / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i])); }
function integrateL(sys, s0, T, h) { const out = [{ t: 0, s: s0.slice(), c: sys.charges(0, s0) }]; let s = s0.slice(), t = 0; const N = Math.round(T / h);
  for (let k = 0; k < N; k++) { s = rk4(sys.rhs, t, s, h); t += h; if (!s.every(Number.isFinite)) break; out.push({ t: t, s: s.slice(), c: sys.charges(t, s) }); } return out; }
/* ---------- 2. Hamiltonian dan integrator ---------- */
function hamiltonian(src, nd) {
  const V = nd === 1 ? ['q', 'p'] : ['x', 'y', 'px', 'py'], f = DG.vfun([src], V), n = nd;
  const grad = z => f.jac(z)[0], H = z => f(z)[0];
  const field = z => { const g = grad(z); return z.map((_, i) => (i < n ? g[n + i] : -g[i - n])); };
  /* terpisah (H = T(p) + V(q)) ⇔ ∂²H/∂q∂p ≡ 0; diuji pada sampel */
  const R = SY.rng(5); let mix = 0; for (let k = 0; k < 40; k++) { const z = V.map(() => 2 * R() - 1).map((v, i) => v + (i < n ? 0.3 : 0)); const Hs = f.hess(z)[0]; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) mix = Math.max(mix, Math.abs(Hs[i][n + j])); }
  return { f: f, n: n, V: V, H: H, grad: grad, field: field, separable: mix < 1e-12 };
}
function fixedPoint(F, z0, tol) { let z = z0.slice(); for (let k = 0; k < 60; k++) { const w = F(z); const d = Math.max.apply(null, w.map((v, i) => Math.abs(v - z[i]))); z = w; if (d < (tol || 1e-15) * Math.max(1, Math.max.apply(null, z.map(Math.abs)))) return { z: z, ok: true, it: k + 1 }; } return { z: z, ok: false, it: 60 }; }
const METHODS = {
  euler: { name: 'Euler eksplisit', order: 1, symplectic: false },
  rk4: { name: 'Runge–Kutta 4', order: 4, symplectic: false },
  seuler: { name: 'Euler simplektik', order: 1, symplectic: true },
  verlet: { name: 'Störmer–Verlet', order: 2, symplectic: true },
  midpoint: { name: 'titik tengah implisit', order: 2, symplectic: true }
};
function step(sys, z, h, m) {
  const n = sys.n, q = z.slice(0, n), p = z.slice(n), gq = (Q, P) => sys.grad(Q.concat(P)).slice(0, n), gp = (Q, P) => sys.grad(Q.concat(P)).slice(n);
  if (m === 'euler') { const f = sys.field(z); return { z: z.map((v, i) => v + h * f[i]), ok: true }; }
  if (m === 'rk4') return { z: rk4((t, y) => sys.field(y), 0, z, h), ok: true };
  if (m === 'seuler') { /* p′ = p − h H_q(q, p′), q′ = q + h H_p(q, p′) */
    const r = fixedPoint(P => p.map((v, i) => v - h * gq(q, P)[i]), p); const P1 = r.z, Q1 = q.map((v, i) => v + h * gp(q, P1)[i]); return { z: Q1.concat(P1), ok: r.ok }; }
  if (m === 'verlet') { /* p½ = p − (h/2) H_q(q, p½); q′ = q + (h/2)(H_p(q, p½) + H_p(q′, p½)); p′ = p½ − (h/2) H_q(q′, p½) */
    const r1 = fixedPoint(P => p.map((v, i) => v - h / 2 * gq(q, P)[i]), p), Ph = r1.z;
    const r2 = fixedPoint(Q => q.map((v, i) => v + h / 2 * (gp(q, Ph)[i] + gp(Q, Ph)[i])), q), Q1 = r2.z, P1 = Ph.map((v, i) => v - h / 2 * gq(Q1, Ph)[i]); return { z: Q1.concat(P1), ok: r1.ok && r2.ok }; }
  if (m === 'midpoint') { const r = fixedPoint(W => { const f = sys.field(z.map((v, i) => (v + W[i]) / 2)); return z.map((v, i) => v + h * f[i]); }, z); return { z: r.z, ok: r.ok }; }
  throw new Error('metode tidak dikenal');
}
function integrateH(sys, z0, T, h, m) { const out = [{ t: 0, z: z0.slice(), H: sys.H(z0) }]; let z = z0.slice(), ok = true; const N = Math.round(T / h);
  for (let k = 0; k < N; k++) { const r = step(sys, z, h, m); z = r.z; ok = ok && r.ok; if (!z.every(Number.isFinite) || Math.max.apply(null, z.map(Math.abs)) > 1e6) { ok = false; break; } out.push({ t: (k + 1) * h, z: z.slice(), H: sys.H(z) }); } out.converged = ok; return out; }
/* cacat simplektik peta satu langkah Φ: ‖DΦᵀ J DΦ − J‖ (Jacobian lewat beda pusat orde 2) */
function symplecticDefect(sys, z, h, m) {
  const d = z.length, n = d / 2, e = 1e-5, D = SY.zeros(d);
  for (let j = 0; j < d; j++) { const zp = z.slice(), zm = z.slice(); zp[j] += e; zm[j] -= e; const a = step(sys, zp, h, m).z, b = step(sys, zm, h, m).z; for (let i = 0; i < d; i++) D[i][j] = (a[i] - b[i]) / (2 * e); }
  const J = SY.zeros(d); for (let i = 0; i < n; i++) { J[i][n + i] = 1; J[n + i][i] = -1; }
  const R = SY.rmul(SY.rmul(SY.rT(D), J), D); let m2 = 0; for (let i = 0; i < d; i++) for (let j = 0; j < d; j++) m2 = Math.max(m2, Math.abs(R[i][j] - J[i][j])); return m2;
}
/* luas poligon (rumus tali sepatu) — teorema Liouville: aliran Hamilton mempertahankan luas di bidang fase (q, p) */
const polyArea = P => { let s = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; s += a[0] * b[1] - b[0] * a[1]; } return Math.abs(s) / 2; };
/* ---------- 3. Kurung Poisson ---------- */
function poissonSys(nd) { const V = nd === 1 ? ['q', 'p'] : ['x', 'y', 'px', 'py']; return { V: V, n: nd }; }
function bracketAt(PS, f, g, z) { const a = f.jac(z)[0], b = g.jac(z)[0], n = PS.n; let s = 0; for (let i = 0; i < n; i++) s += a[i] * b[n + i] - a[n + i] * b[i]; return s; }
/* gradien {g,h} dari Hessian eksak, lalu identitas Jacobi {f,{g,h}} + {g,{h,f}} + {h,{f,g}} = 0 */
function gradBracket(PS, g, h, z) { const n = PS.n, a = g.jac(z)[0], b = h.jac(z)[0], A = g.hess(z)[0], B = h.hess(z)[0];
  return z.map((_, k) => { let s = 0; for (let i = 0; i < n; i++) s += A[k][i] * b[n + i] + a[i] * B[k][n + i] - A[k][n + i] * b[i] - a[n + i] * B[k][i]; return s; }); }
function jacobiPoisson(PS, f, g, h, z) {
  const n = PS.n, term = (u, v, w) => { const a = u.jac(z)[0], c = gradBracket(PS, v, w, z); let s = 0; for (let i = 0; i < n; i++) s += a[i] * c[n + i] - a[n + i] * c[i]; return s; };
  return term(f, g, h) + term(g, h, f) + term(h, f, g);
}
/* ---------- 4. Kepler ---------- */
const KEPLER = 'px^2/2 + py^2/2 - 1/sqrt(x^2 + y^2)';
function keplerInvariants(z) { const [x, y, px, py] = z, r = Math.hypot(x, y), L = x * py - y * px; return { E: (px * px + py * py) / 2 - 1 / r, L: L, A: [py * L - x / r, -px * L - y / r] }; }

/* ---------- 5. Pecahnya simetri dan simetri gauge (model berdimensi hingga) ---------- */
/* minimum potensial V(a, b) lewat Newton pada gradien eksak; nilai eigen Hessian (bentuk tertutup 2×2) */
function potentialMin(src, z0) {
  const f = DG.vfun([src], ['a', 'b']); let z = z0.slice(), ok = false;
  for (let k = 0; k < 80; k++) { const g = f.jac(z)[0], H = f.hess(z)[0], d = H[0][0] * H[1][1] - H[0][1] * H[1][0];
    let dz = Math.abs(d) > 1e-12 ? [(H[1][1] * g[0] - H[0][1] * g[1]) / d, (-H[1][0] * g[0] + H[0][0] * g[1]) / d] : [0.1 * g[0], 0.1 * g[1]];
    const n = Math.hypot(dz[0], dz[1]); if (n > 0.5) dz = dz.map(v => v * 0.5 / n); z = [z[0] - dz[0], z[1] - dz[1]]; if (Math.hypot(g[0], g[1]) < 1e-13) { ok = true; break; } }
  const H = f.hess(z)[0], m = (H[0][0] + H[1][1]) / 2, r = Math.hypot((H[0][0] - H[1][1]) / 2, H[0][1]), g = f.jac(z)[0];
  return { z: z, V: f(z)[0], eig: [m - r, m + r], grad: Math.hypot(g[0], g[1]), ok: ok, f: f };
}
/* rantai N situs: ψ_x ∈ ℂ, tautan U_x = e^{iθ_x} dari x ke x+1. Energi kinetik naif Σ|ψ_{x+1} − ψ_x|² vs kovarian Σ|e^{iθ_x}ψ_{x+1} − ψ_x|²;
   transformasi lokal ψ_x ↦ e^{iα_x}ψ_x, θ_x ↦ θ_x + α_x − α_{x+1}; holonomi Σθ_x (mod 2π) invarian */
function ringEnergy(psi, th) { let s = 0; const N = psi.length; for (let x = 0; x < N; x++) { const y = psi[(x + 1) % N], t = th ? th[x] : 0, a = [Math.cos(t) * y[0] - Math.sin(t) * y[1], Math.sin(t) * y[0] + Math.cos(t) * y[1]]; s += (a[0] - psi[x][0]) ** 2 + (a[1] - psi[x][1]) ** 2; } return s; }
function ringGauge(psi, th, al) { const N = psi.length, P = psi.map((z, x) => [Math.cos(al[x]) * z[0] - Math.sin(al[x]) * z[1], Math.sin(al[x]) * z[0] + Math.cos(al[x]) * z[1]]); return { psi: P, th: th ? th.map((t, x) => t + al[x] - al[(x + 1) % N]) : null }; }

Object.assign(SY, { LV: LV, lagrangian: lagrangian, GENS: GENS, symmetryTest: symmetryTest, rk4: rk4, integrateL: integrateL, hamiltonian: hamiltonian, METHODS: METHODS, step: step, integrateH: integrateH,
  symplecticDefect: symplecticDefect, polyArea: polyArea, poissonSys: poissonSys, bracketAt: bracketAt, gradBracket: gradBracket, jacobiPoisson: jacobiPoisson, KEPLER: KEPLER, keplerInvariants: keplerInvariants, potentialMin: potentialMin, ringEnergy: ringEnergy, ringGauge: ringGauge });
if (typeof module === 'object' && module.exports) module.exports = SY;
})(typeof globalThis !== 'undefined' ? globalThis : this);
