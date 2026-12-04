/* SY (bagian 4): aljabar Clifford, spinor, grup spin.
   KONVENSI (dinyatakan eksplisit): Cl(p,q) dibangkitkan e₁…e_n (n = p+q) dengan
       e_a e_b + e_b e_a = 2 g_ab 1,  g = diag(+1 ×p, −1 ×q),
   jadi e_a² = +1 untuk a ≤ p dan −1 untuk sisanya. Dengan konvensi ini matriks gamma fisika {γ^μ, γ^ν} = 2η^{μν} dengan
   η = diag(+,−,−,−) membangkitkan Cl(1,3) ≅ M₂(ℍ), sedangkan matriks Majorana real membangkitkan Cl(3,1) ≅ M₄(ℝ).
   Rotor di Cl(3,0): R = cos(θ/2) − sin(θ/2) B, B = n₁e₂₃ + n₂e₃₁ + n₃e₁₂, v ↦ R v R̃ memutar θ (aturan tangan kanan) mengelilingi n. */
(function (root) {
'use strict';
const SY = (typeof module === 'object' && module.exports) ? require('./sy-rep.cjs') : root.SY;
const { C, ceye, cmul, cadd, csc, cdag, cnorm, cdist, ckron, zeros, sig } = SY;
const popc = x => { let c = 0; while (x) { c += x & 1; x >>= 1; } return c; };
/* ---------- 1. Aljabar Clifford pada basis bilah ---------- */
function cliff(p, q) {
  const n = p + q; if (n > 6) throw new Error('n = p + q dibatasi ≤ 6');
  const g = [...Array(n).keys()].map(i => (i < p ? 1 : -1));
  const mul = (a, b) => { let s = 0; for (let j = 0; j < n; j++) if (b & (1 << j)) s += popc(a >> (j + 1)); let sign = s % 2 ? -1 : 1; for (let i = 0; i < n; i++) if (a & b & (1 << i)) sign *= g[i]; return [sign, a ^ b]; };
  const name = b => (b === 0 ? '1' : 'e' + [...Array(n).keys()].filter(i => b & (1 << i)).map(i => SY.SUBD(i + 1)).join(''));
  const order = [...Array(1 << n).keys()].sort((a, b) => popc(a) - popc(b) || a - b);
  return { p: p, q: q, n: n, g: g, mul: mul, name: name, order: order, dim: 1 << n };
}
function gp(K, A, B) { const out = new Float64Array(K.dim); for (let a = 0; a < K.dim; a++) if (A[a]) for (let b = 0; b < K.dim; b++) if (B[b]) { const [s, c] = K.mul(a, b); out[c] += s * A[a] * B[b]; } return out; }
const blade = (K, b, c) => { const v = new Float64Array(K.dim); v[b] = c === undefined ? 1 : c; return v; };
const reverse = (K, A) => A.map((v, b) => { const k = popc(b); return ((k * (k - 1)) / 2) % 2 ? -v : v; });
const mvAdd = (A, B, s) => A.map((v, i) => v + (s === undefined ? 1 : s) * B[i]);
const mvDist = (A, B) => Math.sqrt(A.reduce((t, v, i) => t + (v - B[i]) * (v - B[i]), 0));
/* relasi e_a e_b + e_b e_a = 2 g_ab: sisa maksimum (harus 0 eksak) */
function cliffRelations(K) { let m = 0; for (let a = 0; a < K.n; a++) for (let b = 0; b < K.n; b++) { const x = mvAdd(gp(K, blade(K, 1 << a), blade(K, 1 << b)), gp(K, blade(K, 1 << b), blade(K, 1 << a))); const want = blade(K, 0, a === b ? 2 * K.g[a] : 0); m = Math.max(m, mvDist(x, want)); } return m; }
/* klasifikasi real (Lawson–Michelsohn, konvensi v² = +g(v,v)): bergantung pada p − q mod 8 */
function classify(p, q) {
  const n = p + q, r = ((p - q) % 8 + 8) % 8, M = (k, F) => (k === 0 ? F : 'M' + SY.SUBD(Math.pow(2, k)) + '(' + F + ')'), dimF = { 'ℝ': 1, 'ℂ': 2, 'ℍ': 4 };
  let s, d;
  if (r === 0 || r === 2) { s = M(n / 2, 'ℝ'); d = Math.pow(4, n / 2); }
  else if (r === 1) { const k = (n - 1) / 2; s = M(k, 'ℝ') + ' ⊕ ' + M(k, 'ℝ'); d = 2 * Math.pow(4, k); }
  else if (r === 3 || r === 7) { const k = (n - 1) / 2; s = M(k, 'ℂ'); d = 2 * Math.pow(4, k); }
  else if (r === 4 || r === 6) { const k = (n - 2) / 2; s = M(k, 'ℍ'); d = 4 * Math.pow(4, k); }
  else { const k = (n - 3) / 2; s = M(k, 'ℍ') + ' ⊕ ' + M(k, 'ℍ'); d = 8 * Math.pow(4, k); }
  return { name: s, realDim: d, ok: d === Math.pow(2, n) };
}
/* ---------- 2. Representasi matriks ---------- */
const I2 = ceye(2), Z2 = C(zeros(2)), blk = (A, B, Cc, D) => { const r = zeros(4), i = zeros(4); [[A, 0, 0], [B, 0, 2], [Cc, 2, 0], [D, 2, 2]].forEach(([M, a, b]) => { for (let x = 0; x < 2; x++) for (let y = 0; y < 2; y++) { r[a + x][b + y] = M.r[x][y]; i[a + x][b + y] = M.i[x][y]; } }); return C(r, i); };
const neg = A => csc(A, -1);
const GAMMA = {
  dirac: { name: 'Dirac', mats: [blk(I2, Z2, Z2, neg(I2))].concat(sig.map(s => blk(Z2, s, neg(s), Z2))), eta: [1, -1, -1, -1] },
  weyl: { name: 'Weyl (kiral)', mats: [blk(Z2, I2, I2, Z2)].concat(sig.map(s => blk(Z2, s, neg(s), Z2))), eta: [1, -1, -1, -1] },
  majorana: { name: 'Majorana (real, Cl(3,1))', real: true, eta: [1, 1, 1, -1], mats: (() => { const X = [[0, 1], [1, 0]], Zm = [[1, 0], [0, -1]], J = [[0, 1], [-1, 0]], I = [[1, 0], [0, 1]], k = (A, B) => ckron(C(A), C(B)); return [k(X, I), k(Zm, I), k(J, J), k(J, X)]; })() },
  pauli: { name: 'Pauli (Cl(3,0) ≅ M₂(ℂ))', eta: [1, 1, 1], mats: sig },
  kuat: { name: 'kuaternion (Cl(0,2) ≅ ℍ)', eta: [-1, -1], mats: [C(zeros(2), [[1, 0], [0, -1]]), C([[0, 1], [-1, 0]])] }
};
function gammaCheck(set) { const M = set.mats, n = M.length, d = M[0].r.length; let m = 0; for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { const ac = cadd(cmul(M[a], M[b]), cmul(M[b], M[a])); m = Math.max(m, cdist(ac, csc(ceye(d), a === b ? 2 * set.eta[a] : 0))); } return m; }
function gamma5(set) { const [g0, g1, g2, g3] = set.mats; return csc(cmul(cmul(g0, g1), cmul(g2, g3)), [0, 1]); }
/* generator Lorentz pada spinor: S^{μν} = (i/4)[γ^μ, γ^ν]; komut dengan γ⁵ ⇒ subruang kiral invarian (spinor Weyl) */
function spinorChecks(set) {
  const g5 = gamma5(set), I4 = ceye(4), M = set.mats; let anti = 0, comm = 0;
  M.forEach(g => (anti = Math.max(anti, cnorm(cadd(cmul(g5, g), cmul(g, g5))))));
  const S = []; for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) { const s = csc(SY.cbr(M[a], M[b]), [0, 0.25]); S.push(s); comm = Math.max(comm, cnorm(SY.cbr(s, g5))); }
  const Pp = csc(cadd(I4, g5), 0.5), Pm = csc(cadd(I4, g5, -1), 0.5);
  const offBlock = A => { let t = 0; for (let x = 0; x < 2; x++) for (let y = 2; y < 4; y++) t += Math.hypot(A.r[x][y], A.i[x][y]) + Math.hypot(A.r[y][x], A.i[y][x]); return t; };
  return { g5sq: cdist(cmul(g5, g5), I4), anti: anti, comm: comm, proj: Math.max(cdist(cmul(Pp, Pp), Pp), cnorm(cmul(Pp, Pm))), blockDiag: Math.max.apply(null, S.map(offBlock)), g5: g5, S: S };
}
/* ---------- 3. Rotasi: empat bahasa ---------- */
function rodrigues(n, t) { const l = Math.hypot(n[0], n[1], n[2]), [x, y, z] = n.map(v => v / l), c = Math.cos(t), s = Math.sin(t), k = 1 - c;
  return [[c + x * x * k, x * y * k - z * s, x * z * k + y * s], [y * x * k + z * s, c + y * y * k, y * z * k - x * s], [z * x * k - y * s, z * y * k + x * s, c + z * z * k]]; }
const unit = n => { const l = Math.hypot(n[0], n[1], n[2]); return n.map(v => v / l); };
/* kuaternion q = (w, x, y, z) */
const qmul = (a, b) => [a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3], a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2], a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1], a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]];
const qconj = q => [q[0], -q[1], -q[2], -q[3]];
const quatOf = (n, t) => { const u = unit(n), s = Math.sin(t / 2); return [Math.cos(t / 2), u[0] * s, u[1] * s, u[2] * s]; };
const quatRotate = (q, v) => qmul(qmul(q, [0, v[0], v[1], v[2]]), qconj(q)).slice(1);
/* rotor Cl(3,0): bilah e₂₃ = 0b110 (6), e₃₁ = e₁₃ dengan tanda −, e₁₂ = 0b011 (3) */
const CL3 = cliff(3, 0);
function rotorOf(n, t) { const u = unit(n), R = new Float64Array(8), s = Math.sin(t / 2); R[0] = Math.cos(t / 2); R[6] = -s * u[0]; R[5] = s * u[1]; R[3] = -s * u[2]; return R; } /* e₃₁ = −e₁₃, bilah e₁₃ = 0b101 (5) */
function rotorRotate(R, v) { const V = new Float64Array(8); V[1] = v[0]; V[2] = v[1]; V[4] = v[2]; const W = gp(CL3, gp(CL3, R, V), reverse(CL3, R)); return [W[1], W[2], W[4]]; }
const quatToRotor = q => { const R = new Float64Array(8); R[0] = q[0]; R[6] = -q[1]; R[5] = q[2]; R[3] = -q[3]; return R; };
/* SU(2): U = cos(θ/2) I − i sin(θ/2) n·σ; aksi adjoin U (v·σ) U† = (Rv)·σ */
function su2Of(n, t) { const u = unit(n), s = Math.sin(t / 2), ns = sig.reduce((S, m, k) => cadd(S, m, u[k]), C(zeros(2))); return cadd(csc(I2, Math.cos(t / 2)), csc(ns, [0, -s])); }
function su2Adjoint(U) { const out = zeros(3); for (let j = 0; j < 3; j++) { const W = cmul(cmul(U, sig[j]), cdag(U)); for (let i = 0; i < 3; i++) out[i][j] = 0.5 * SY.ctr(cmul(sig[i], W))[0]; } return out; }
const quatToSU2 = q => cadd(csc(I2, q[0]), csc(sig.reduce((S, m, k) => cadd(S, m, q[k + 1]), C(zeros(2))), [0, -1]));
/* konsistensi: empat jalur memberi matriks rotasi yang sama; ±q, ±R, ±U memberi rotasi sama */
function rotationConsistency(n, t) {
  const Rm = rodrigues(n, t), q = quatOf(n, t), R = rotorOf(n, t), U = su2Of(n, t), cols = f => [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(f), toM = c => [0, 1, 2].map(i => c.map(v => v[i]));
  const Mq = toM(cols(v => quatRotate(q, v))), Mr = toM(cols(v => rotorRotate(R, v))), Mu = su2Adjoint(U), Mneg = su2Adjoint(csc(U, -1));
  const d = (A, B) => Math.max.apply(null, A.flat().map((v, i) => Math.abs(v - B.flat()[i])));
  return { quat: d(Rm, Mq), rotor: d(Rm, Mr), su2: d(Rm, Mu), minusU: d(Mu, Mneg), qmap: cdist(quatToSU2(q), U), rmap: mvDist(quatToRotor(q), R), Rm: Rm, q: q, U: U };
}

Object.assign(SY, { popc: popc, cliff: cliff, gp: gp, blade: blade, reverse: reverse, mvAdd: mvAdd, mvDist: mvDist, cliffRelations: cliffRelations, classify: classify, GAMMA: GAMMA, gammaCheck: gammaCheck,
  gamma5: gamma5, spinorChecks: spinorChecks, rodrigues: rodrigues, qmulQ: qmul, qconjQ: qconj, quatOf: quatOf, quatRotate: quatRotate, CL3: CL3, rotorOf: rotorOf, rotorRotate: rotorRotate, quatToRotor: quatToRotor,
  su2Of: su2Of, su2Adjoint: su2Adjoint, quatToSU2: quatToSU2, rotationConsistency: rotationConsistency });
if (typeof module === 'object' && module.exports) module.exports = SY;
})(typeof globalThis !== 'undefined' ? globalThis : this);
