/* SY (bagian 8): teori gauge pada kisi dan struktur Model Standar.
   Kisi L×L periodik (torus diskret). Variabel tautan U_μ(x) ∈ G (U(1) atau SU(2)) adalah transport sejajar diskret dari x ke x + μ̂.
   Transformasi gauge lokal g(x): U_μ(x) ↦ g(x) U_μ(x) g(x+μ̂)⁻¹, materi ψ(x) ↦ g(x) ψ(x).
   Plaket U_p(x) = U₁(x) U₂(x+1̂) U₁(x+2̂)⁻¹ U₂(x)⁻¹ ↦ g(x) U_p g(x)⁻¹: untuk U(1) invarian, untuk SU(2) hanya tr U_p yang invarian.
   Aksi Wilson S = Σ_p (1 − Re tr U_p / N). Limit kontinu: U_p ≈ exp(a² F₁₂), dengan F = dA + A∧A (konvensi tanda dan normalisasi generator
   berbeda antar buku; di sini U = e^{aA} dengan A bernilai di aljabar Lie anti-Hermitian).
   SU(2) disimpan sebagai kuaternion satuan q = (a, b, c, d) ↔ a I − i(b σ₁ + c σ₂ + d σ₃); tr = 2a. Materi fundamental: ψ ∈ ℍ ≅ ℂ², aksi kiri. */
(function (root) {
'use strict';
const SY = (typeof module === 'object' && module.exports) ? require('./sy-qm.cjs') : root.SY;
const qm = SY.qmulQ, qc = SY.qconjQ;
const GR = {
  U1: { name: 'U(1)', N: 1, id: () => 0, mul: (a, b) => a + b, inv: a => -a, reTr: a => Math.cos(a), rand: (R, s) => s * (2 * R() - 1) * Math.PI, dist: (a, b) => Math.hypot(Math.cos(a) - Math.cos(b), Math.sin(a) - Math.sin(b)),
    act: (g, z) => [Math.cos(g) * z[0] - Math.sin(g) * z[1], Math.sin(g) * z[0] + Math.cos(g) * z[1]], vdist: (u, v) => Math.hypot(u[0] - v[0], u[1] - v[1]), vsub: (u, v) => [u[0] - v[0], u[1] - v[1]], vrand: R => [2 * R() - 1, 2 * R() - 1] },
  SU2: { name: 'SU(2)', N: 2, id: () => [1, 0, 0, 0], mul: qm, inv: qc, reTr: a => a[0], dist: (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2], a[3] - b[3]),
    rand: (R, s) => { const v = [2 * R() - 1, 2 * R() - 1, 2 * R() - 1], l = Math.hypot(v[0], v[1], v[2]) || 1, t = s * Math.PI * R(); return [Math.cos(t), Math.sin(t) * v[0] / l, Math.sin(t) * v[1] / l, Math.sin(t) * v[2] / l]; },
    act: (g, z) => qm(g, z), vdist: (u, v) => Math.hypot(u[0] - v[0], u[1] - v[1], u[2] - v[2], u[3] - v[3]), vsub: (u, v) => u.map((x, i) => x - v[i]), vrand: R => [2 * R() - 1, 2 * R() - 1, 2 * R() - 1, 2 * R() - 1] }
};
function lattice(L, gid, mode, seed, eps) {
  const G = GR[gid], R = SY.rng(seed || 1), U = [];
  if (mode === 'murni') { const g = randField(L, gid, seed + 1, 1); for (let x = 0; x < L; x++) { U.push([]); for (let y = 0; y < L; y++) U[x].push([G.mul(g[x][y], G.inv(g[(x + 1) % L][y])), G.mul(g[x][y], G.inv(g[x][(y + 1) % L]))]); } }
  else for (let x = 0; x < L; x++) { U.push([]); for (let y = 0; y < L; y++) U[x].push([G.rand(R, mode === 'halus' ? (eps || 0.15) : 1), G.rand(R, mode === 'halus' ? (eps || 0.15) : 1)]); }
  const psi = []; for (let x = 0; x < L; x++) { psi.push([]); for (let y = 0; y < L; y++) psi[x].push(G.vrand(R)); }
  return { L: L, gid: gid, U: U, psi: psi };
}
function randField(L, gid, seed, s) { const G = GR[gid], R = SY.rng(seed || 2), g = []; for (let x = 0; x < L; x++) { g.push([]); for (let y = 0; y < L; y++) g[x].push(G.rand(R, s === undefined ? 1 : s)); } return g; }
function gaugeTransform(Lt, g) { const G = GR[Lt.gid], L = Lt.L, U = [], psi = [];
  for (let x = 0; x < L; x++) { U.push([]); psi.push([]); for (let y = 0; y < L; y++) { U[x].push([G.mul(G.mul(g[x][y], Lt.U[x][y][0]), G.inv(g[(x + 1) % L][y])), G.mul(G.mul(g[x][y], Lt.U[x][y][1]), G.inv(g[x][(y + 1) % L]))]); psi[x].push(G.act(g[x][y], Lt.psi[x][y])); } }
  return { L: L, gid: Lt.gid, U: U, psi: psi }; }
function plaquette(Lt, x, y) { const G = GR[Lt.gid], L = Lt.L, U = Lt.U; return G.mul(G.mul(U[x][y][0], U[(x + 1) % L][y][1]), G.mul(G.inv(U[x][(y + 1) % L][0]), G.inv(U[x][y][1]))); }
function wilsonAction(Lt) { const G = GR[Lt.gid]; let S = 0; for (let x = 0; x < Lt.L; x++) for (let y = 0; y < Lt.L; y++) S += 1 - G.reTr(plaquette(Lt, x, y)); return S; }
/* loop Wilson persegi panjang R×T dari (x0,y0): perkalian tautan berurutan mengelilingi loop */
function wilsonLoop(Lt, x0, y0, Rw, Th) { const G = GR[Lt.gid], L = Lt.L, U = Lt.U; let W = G.id(), x = x0, y = y0;
  for (let k = 0; k < Rw; k++) { W = G.mul(W, U[x][y][0]); x = (x + 1) % L; } for (let k = 0; k < Th; k++) { W = G.mul(W, U[x][y][1]); y = (y + 1) % L; }
  for (let k = 0; k < Rw; k++) { x = (x - 1 + L) % L; W = G.mul(W, G.inv(U[x][y][0])); } for (let k = 0; k < Th; k++) { y = (y - 1 + L) % L; W = G.mul(W, G.inv(U[x][y][1])); } return W; }
/* beda kovarian D_μψ(x) = U_μ(x) ψ(x+μ̂) − ψ(x) dan beda naif ψ(x+μ̂) − ψ(x) */
function covDiff(Lt, x, y, mu, naive) { const G = GR[Lt.gid], L = Lt.L, nx = mu === 0 ? (x + 1) % L : x, ny = mu === 1 ? (y + 1) % L : y, nb = Lt.psi[nx][ny]; return G.vsub(naive ? nb : G.act(Lt.U[x][y][mu], nb), Lt.psi[x][y]); }
/* pemeriksaan invariansi/kovariansi di seluruh kisi */
function gaugeChecks(Lt, g) {
  const G = GR[Lt.gid], T = gaugeTransform(Lt, g), L = Lt.L; let trP = 0, P = 0, cov = 0, naive = 0, link = 0;
  for (let x = 0; x < L; x++) for (let y = 0; y < L; y++) {
    const a = plaquette(Lt, x, y), b = plaquette(T, x, y); trP = Math.max(trP, Math.abs(G.reTr(a) - G.reTr(b))); P = Math.max(P, G.dist(a, b)); link = Math.max(link, G.dist(Lt.U[x][y][0], T.U[x][y][0]));
    for (const mu of [0, 1]) { cov = Math.max(cov, G.vdist(covDiff(T, x, y, mu), G.act(g[x][y], covDiff(Lt, x, y, mu)))); naive = Math.max(naive, G.vdist(covDiff(T, x, y, mu, true), G.act(g[x][y], covDiff(Lt, x, y, mu, true)))); }
  }
  return { T: T, trPlaq: trP, plaq: P, cov: cov, naive: naive, linkChange: link, S0: wilsonAction(Lt), S1: wilsonAction(T), W0: G.reTr(wilsonLoop(Lt, 0, 0, 2, 2)), W1: G.reTr(wilsonLoop(T, 0, 0, 2, 2)) };
}
/* ---------- Model Standar: bilangan rasional eksak ---------- */
const fr = (n, d) => { d = d || 1; const g = SY.gcd(n, d) || 1, s = d < 0 ? -1 : 1; return [s * n / g, s * d / g]; };
const fadd = (a, b) => fr(a[0] * b[1] + b[0] * a[1], a[1] * b[1]), fmul = (a, b) => fr(a[0] * b[0], a[1] * b[1]), fneg = a => [-a[0], a[1]];
const fstr = a => (a[1] === 1 ? String(a[0]) : a[0] + '/' + a[1]).replace('-', '−');
/* satu generasi sebagai fermion Weyl tangan-kiri (medan tangan-kanan ditulis sebagai konjugatnya). Konvensi Q = T₃ + Y. */
const SM = [
  { id: 'Q', name: 'Q_L', su3: 3, su2: 2, Y: fr(1, 6), comp: [['u_L', fr(1, 2)], ['d_L', fr(-1, 2)]], note: 'doublet kuark kiri' },
  { id: 'u', name: 'ū (konjugat u_R)', su3: -3, su2: 1, Y: fr(-2, 3), comp: [['ū', fr(0)]], note: 'u_R ∈ (3, 1)_{2/3}' },
  { id: 'd', name: 'd̄ (konjugat d_R)', su3: -3, su2: 1, Y: fr(1, 3), comp: [['d̄', fr(0)]], note: 'd_R ∈ (3, 1)_{−1/3}' },
  { id: 'L', name: 'L_L', su3: 1, su2: 2, Y: fr(-1, 2), comp: [['ν_L', fr(1, 2)], ['e_L', fr(-1, 2)]], note: 'doublet lepton kiri' },
  { id: 'e', name: 'ē (konjugat e_R)', su3: 1, su2: 1, Y: fr(1), comp: [['ē', fr(0)]], note: 'e_R ∈ (1, 1)_{−1}' }
];
const HIGGS = { name: 'H (Higgs)', su3: 1, su2: 2, Y: fr(1, 2), comp: [['φ⁺', fr(1, 2)], ['φ⁰', fr(-1, 2)]], note: 'skalar, bukan fermion; tidak ikut jumlah anomali' };
const dimR = r => Math.abs(r);
function anomalies(fields) {
  let s333 = 0, s33Y = fr(0), s22Y = fr(0), sY3 = fr(0), sgY = fr(0), nDoub = 0;
  for (const f of fields) {
    const d3 = dimR(f.su3), d2 = f.su2, Y = f.Y;
    if (d3 === 3) { s333 += Math.sign(f.su3) * d2; s33Y = fadd(s33Y, fmul(fr(d2, 2), Y)); }
    if (d2 === 2) { s22Y = fadd(s22Y, fmul(fr(d3, 2), Y)); nDoub += d3; }
    sY3 = fadd(sY3, fmul(fr(d3 * d2), fmul(Y, fmul(Y, Y)))); sgY = fadd(sgY, fmul(fr(d3 * d2), Y));
  }
  return { 'SU(3)³': fr(s333), 'SU(3)²U(1)': s33Y, 'SU(2)²U(1)': s22Y, 'U(1)³': sY3, 'grav²U(1)': sgY, doublets: nDoub };
}
/* bobot SU(3) dalam basis (T₃, T₈) dengan H = λ₃/2, λ₈/2 */
const W3 = [[0.5, 1 / (2 * Math.sqrt(3))], [-0.5, 1 / (2 * Math.sqrt(3))], [0, -1 / Math.sqrt(3)]];
const W3b = W3.map(w => [-w[0], -w[1]]);
const wsum = (A, B) => A.flatMap(a => B.map(b => [a[0] + b[0], a[1] + b[1]]));
function weightMult(ws) { const m = new Map(); ws.forEach(w => { const k = w.map(v => Math.round(v * 1e9)).join(','); m.set(k, { w: w, n: (m.has(k) ? m.get(k).n : 0) + 1 }); }); return [...m.values()]; }

Object.assign(SY, { GR: GR, lattice: lattice, randField: randField, gaugeTransform: gaugeTransform, plaquette: plaquette, wilsonAction: wilsonAction, wilsonLoop: wilsonLoop, covDiff: covDiff, gaugeChecks: gaugeChecks,
  fr: fr, fadd: fadd, fmul: fmul, fneg: fneg, fstr: fstr, SM: SM, HIGGS: HIGGS, anomalies: anomalies, W3: W3, W3b: W3b, wsum: wsum, weightMult: weightMult });
if (typeof module === 'object' && module.exports) module.exports = SY;
})(typeof globalThis !== 'undefined' ? globalThis : this);
