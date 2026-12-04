/* SY (bagian 7): ruang Hilbert berdimensi hingga, qubit, dua qubit. Satuan ħ = 1.
   Keadaan |ψ⟩ ∈ ℂⁿ dinormalkan; sinar (keadaan fisik) = |ψ⟩ modulo fase global. Observabel = operator Hermitian (berdimensi hingga di sini;
   untuk operator tak terbatas seperti x dan p di L²(ℝ) soal domain tidak boleh diabaikan, dan [x, p] = i tidak mungkin di dimensi hingga
   karena tr[A, B] = 0). Probabilitas hasil ukur mengikuti aturan Born P(k) = |⟨k|ψ⟩|²; simulasi frekuensi hanya sampel acak berbenih. */
(function (root) {
'use strict';
const SY = (typeof module === 'object' && module.exports) ? require('./sy-rel.cjs') : root.SY;
const { C, ceye, cmul, cadd, csc, cdag, ctr, cnorm, cdist, ckron, zeros, sig, cexpm } = SY;
const cm = SY.cmulS, cj = SY.cconjS;
const vnorm = v => Math.sqrt(v.reduce((s, z) => s + z[0] * z[0] + z[1] * z[1], 0));
const vnormalize = v => { const n = vnorm(v); return v.map(z => [z[0] / n, z[1] / n]); };
const apply = (A, v) => A.r.map((r, i) => { let s = [0, 0]; for (let k = 0; k < v.length; k++) { const t = cm([A.r[i][k], A.i[i][k]], v[k]); s[0] += t[0]; s[1] += t[1]; } return s; });
const braket = (a, b) => a.reduce((s, z, k) => { const t = cm(cj(z), b[k]); return [s[0] + t[0], s[1] + t[1]]; }, [0, 0]);
const expect = (A, v) => braket(v, apply(A, v));
const qubit = (th, ph) => [[Math.cos(th / 2), 0], [Math.cos(ph) * Math.sin(th / 2), Math.sin(ph) * Math.sin(th / 2)]];
const bloch = v => sig.map(s => expect(s, v)[0]);
const nsig = n => sig.reduce((S, s, k) => cadd(S, s, n[k]), C(zeros(2)));
const unit = n => { const l = Math.hypot(n[0], n[1], n[2]); return n.map(x => x / l); };
/* H = (ω/2) n·σ ⇒ U(t) = e^{−iHt} = cos(ωt/2) I − i sin(ωt/2) n·σ (bentuk tertutup; dibandingkan dengan deret eksponensial) */
const Ham = (om, n) => csc(nsig(unit(n)), om / 2);
const Uclosed = (om, n, t) => cadd(csc(ceye(2), Math.cos(om * t / 2)), csc(nsig(unit(n)), [0, -Math.sin(om * t / 2)]));
const Useries = (H, t) => cexpm(csc(H, [0, -t]));
const hermRes = A => cdist(A, cdag(A)), unitRes = U => cdist(cmul(cdag(U), U), ceye(U.r.length));
/* nilai eigen dan vektor eigen Hermitian 2×2 (bentuk tertutup) */
function eig2(A) { const a = A.r[0][0], d = A.r[1][1], b = [A.r[0][1], A.i[0][1]], m = (a + d) / 2, r = Math.hypot((a - d) / 2, Math.hypot(b[0], b[1]));
  const vec = lam => { const v = Math.hypot(b[0], b[1]) > 1e-14 ? [b, [lam - a, 0]] : (Math.abs(lam - a) < 1e-14 ? [[1, 0], [0, 0]] : [[0, 0], [1, 0]]); return vnormalize(v); };
  return [{ val: m - r, vec: vec(m - r) }, { val: m + r, vec: vec(m + r) }]; }
/* pengukuran σ·m: P(±) = |⟨m±|ψ⟩|² = (1 ± r·m)/2 */
function measure(v, m) { const E = eig2(nsig(unit(m))); const P = E.map(e => { const a = braket(e.vec, v); return a[0] * a[0] + a[1] * a[1]; }); const r = bloch(v), mu = unit(m), rm = r[0] * mu[0] + r[1] * mu[1] + r[2] * mu[2]; return { minus: P[0], plus: P[1], formula: [(1 - rm) / 2, (1 + rm) / 2] }; }
function sample(p, N, seed) { const R = SY.rng(seed || 1); let k = 0; for (let i = 0; i < N; i++) if (R() < p) k++; return k; }
/* ketaksamaan Robertson: ΔA ΔB ≥ ½|⟨[A,B]⟩| */
function robertson(A, B, v) { const var_ = X => { const m = expect(X, v)[0]; return Math.max(0, expect(cmul(X, X), v)[0] - m * m); }, c = expect(SY.cbr(A, B), v); return { lhs: Math.sqrt(var_(A) * var_(B)), rhs: 0.5 * Math.hypot(c[0], c[1]) }; }
/* ---------- dua qubit ---------- */
const kronV = (a, b) => a.flatMap(x => b.map(y => cm(x, y)));
const BELL = { 'Φ⁺': [[Math.SQRT1_2, 0], [0, 0], [0, 0], [Math.SQRT1_2, 0]], 'Φ⁻': [[Math.SQRT1_2, 0], [0, 0], [0, 0], [-Math.SQRT1_2, 0]], 'Ψ⁺': [[0, 0], [Math.SQRT1_2, 0], [Math.SQRT1_2, 0], [0, 0]], 'Ψ⁻': [[0, 0], [Math.SQRT1_2, 0], [-Math.SQRT1_2, 0], [0, 0]] };
/* ψ = Σ C_ab |ab⟩; ρ_A = C C†; koefisien Schmidt = √eig(ρ_A); konkurensi (keadaan murni) = 2|det C|; produk ⇔ det C = 0 */
function twoQubit(v) {
  const Cm = C([[v[0][0], v[1][0]], [v[2][0], v[3][0]]], [[v[0][1], v[1][1]], [v[2][1], v[3][1]]]), rho = cmul(Cm, cdag(Cm)), e = eig2(rho).map(x => Math.max(0, x.val)), det = SY.cdet(Cm);
  const S = -e.reduce((s, l) => s + (l > 1e-15 ? l * Math.log2(l) : 0), 0);
  return { C: Cm, rhoA: rho, schmidt: e.map(Math.sqrt).sort((a, b) => b - a), concurrence: 2 * Math.hypot(det[0], det[1]), entropy: S, purity: ctr(cmul(rho, rho))[0] };
}
const corr = (v, a, b) => expect(ckron(nsig(unit(a)), nsig(unit(b))), v)[0];
function chsh(v, a, a2, b, b2) { return corr(v, a, b) - corr(v, a, b2) + corr(v, a2, b) + corr(v, a2, b2); }
const traceComm = (A, B) => ctr(SY.cbr(A, B));

Object.assign(SY, { vnorm: vnorm, vnormalize: vnormalize, apply: apply, braket: braket, expect: expect, qubit: qubit, bloch: bloch, nsig: nsig, Ham: Ham, Uclosed: Uclosed, Useries: Useries, hermRes: hermRes, unitRes: unitRes,
  eig2: eig2, measure: measure, sample: sample, robertson: robertson, kronV: kronV, BELL: BELL, twoQubit: twoQubit, corr: corr, chsh: chsh, traceComm: traceComm });
if (typeof module === 'object' && module.exports) module.exports = SY;
})(typeof globalThis !== 'undefined' ? globalThis : this);
