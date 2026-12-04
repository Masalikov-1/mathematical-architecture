/* DG (bagian 4): Differential Invariance Engine.
   Membandingkan representasi objek geometris di dua chart (perubahan koordinat pasif), di bawah difeomorfisme aktif,
   dan di bawah transformasi gauge. Setiap baris memisahkan (a) apakah KOMPONEN sama dan (b) apakah OBJEK/kuantitasnya sama.
   Status: inv = kuantitas skalar sama (dijamin teorema; angka hanya bukti numerik), cov = komponen berubah menurut hukum tensor,
   nt = komponen berubah takhomogen (bukan tensor: Γ, potensial gauge), chg = bukan invarian (koordinat, det g, …),
   fail = sisa numerik melewati toleransi (seharusnya tidak pernah terjadi). */
(function (root) {
'use strict';
const DG = (typeof module === 'object' && module.exports) ? require('./dg-struct.cjs') : root.DG;
const { H, HD, NUM, compile, metric, christoffel, curvature, det, inv, mmul, tr, maxAbs, vfun } = DG;
const isH = x => x instanceof H;
const TOL = 1e-9;

/* skalar f∘φ⁻¹ dan gradiennya di chart B lewat komposisi hyper-dual */
function scalarB(fA, phiInv, pB, n) {
  const val = fA(phiInv(pB)), grad = [];
  for (let j = 0; j < n; j++) { const Xh = pB.map((v, m) => new H(v, m === j ? 1 : 0, 0, 0)); const xa = phiInv.hd(Xh), r = fA.hd(xa)[0]; grad.push(isH(r) ? r.a : 0); }
  return { v: val[0], grad: grad };
}
function rel(a, b) { const sc = Math.max(1, maxAbs([a]), maxAbs([b])); return maxAbs([a.map ? a.map((v, i) => v - b[i]) : a - b]) / sc; }
const flat = M => (Array.isArray(M) ? M.reduce((o, v) => o.concat(flat(v)), []) : [M]);
const diff = DG.idiff;
const same = (A, B) => diff(A, B) <= 1e-12;
const gam = (G, l) => G; // Γ disimpan G[k][i][j]
function mkRow(o) { return o; }

/* ---------- skenario ---------- */
const SCN = {
  polar: { name: 'ℝ²: Kartesius (x,y) → polar (r,θ)', kind: 'pasif', A: { coords: ['x', 'y'], labels: ['x', 'y'], g: [['1', '0'], ['0', '1']] },
    B: { coords: ['r', 't'], labels: ['r', 'θ'], g: [['1', '0'], ['0', 'r^2']] },
    phi: ['sqrt(x^2+y^2)', '2*atan(y/(x+sqrt(x^2+y^2)))'], phiInv: ['r*cos(t)', 'r*sin(t)'], p: [0.9, 0.7], X: [0.5, -0.3], Y: [0.2, 0.6], al: [1.0, 0.4], f: 'x^2*y - y', w: '1 + x*y',
    note: 'Metrik Euklides yang sama; Γ = 0 di chart Kartesius tetapi tidak di chart polar.' },
  linear: { name: 'ℝ²: perubahan linear x′ = Px (geser)', kind: 'pasif', params: { k: 0.6 }, A: { coords: ['x', 'y'], labels: ['x', 'y'], g: [['1', '0'], ['0', '1']] },
    B: { coords: ['u', 'v'], labels: ['x′', 'y′'], g: [['1', '-k'], ['-k', '1+k^2']] },
    phi: ['x + k*y', 'y'], phiInv: ['u - k*v', 'v'], p: [0.4, -0.5], X: [0.5, 0.7], Y: [-0.6, 0.3], al: [0.3, -1.1], f: 'x*y + x^2', w: '2',
    note: 'Perubahan linear: suku takhomogen ∂²x/∂x′∂x′ nol, jadi Γ tetap nol di kedua chart.' },
  stereo: { name: 'S²: koordinat bola (θ,φ) → stereografis (u,v)', kind: 'pasif', A: { coords: ['th', 'ph'], labels: ['θ', 'φ'], g: [['1', '0'], ['0', 'sin(th)^2']] },
    B: { coords: ['u', 'v'], labels: ['u', 'v'], g: [['4/(1+u^2+v^2)^2', '0'], ['0', '4/(1+u^2+v^2)^2']] },
    phi: ['sin(th)*cos(ph)/(1-cos(th))', 'sin(th)*sin(ph)/(1-cos(th))'], phiInv: ['acos((u^2+v^2-1)/(u^2+v^2+1))', '2*atan(v/(u+sqrt(u^2+v^2)))'],
    p: [2.0, 0.7], X: [0.4, 0.9], Y: [-0.5, 0.2], al: [0.6, -0.4], f: 'cos(th) + sin(th)*cos(ph)', w: 'sin(th)',
    note: 'Dua chart pada bola yang sama; K = 1 di keduanya, komponen metrik berbeda.' },
  cayley: { name: 'H²: cakram Poincaré → setengah bidang (Cayley)', kind: 'pasif', A: { coords: ['x', 'y'], labels: ['x', 'y'], g: [['4/(1-x^2-y^2)^2', '0'], ['0', '4/(1-x^2-y^2)^2']] },
    B: { coords: ['X', 'Y'], labels: ['X', 'Y'], g: [['1/Y^2', '0'], ['0', '1/Y^2']] },
    phi: ['-2*y/((1-x)^2+y^2)', '(1-x^2-y^2)/((1-x)^2+y^2)'], phiInv: ['(X^2+Y^2-1)/(X^2+(Y+1)^2)', '-2*X/(X^2+(Y+1)^2)'],
    p: [0.3, -0.4], X: [0.7, 0.2], Y: [0.1, -0.5], al: [0.5, 0.5], f: 'x^2 - y', w: '1',
    note: 'Peta Cayley adalah isometri antar model; K = −1 di kedua model.' },
  parpol: { name: 'paraboloid: chart graf (x,y) → chart polar (ρ,φ)', kind: 'pasif', params: { a: 0.5 },
    A: { coords: ['x', 'y'], labels: ['x', 'y'], g: [['1+4*a^2*x^2', '4*a^2*x*y'], ['4*a^2*x*y', '1+4*a^2*y^2']] },
    B: { coords: ['r', 't'], labels: ['ρ', 'φ'], g: [['1+4*a^2*r^2', '0'], ['0', 'r^2']] },
    phi: ['sqrt(x^2+y^2)', '2*atan(y/(x+sqrt(x^2+y^2)))'], phiInv: ['r*cos(t)', 'r*sin(t)'], p: [0.5, 0.4], X: [0.3, 0.8], Y: [0.7, -0.2], al: [1.2, 0.3], f: 'a*(x^2+y^2)', w: 'x',
    note: 'Kelengkungan Gauss bervariasi, tetapi di titik yang sama nilainya sama di kedua chart.' },
  boost: { name: 'Minkowski ℝ¹˒¹: boost Lorentz (β)', kind: 'pasif', params: { b: 0.6 },
    A: { coords: ['t', 'x'], labels: ['t', 'x'], g: [['-1', '0'], ['0', '1']] }, B: { coords: ['T', 'Z'], labels: ['t′', 'x′'], g: [['-1', '0'], ['0', '1']] },
    phi: ['(t - b*x)/sqrt(1-b^2)', '(x - b*t)/sqrt(1-b^2)'], phiInv: ['(T + b*Z)/sqrt(1-b^2)', '(Z + b*T)/sqrt(1-b^2)'],
    p: [1.0, 0.4], X: [1.2, 0.5], Y: [0.3, 1.0], al: [0.2, 0.9], f: 't^2 - x^2', w: '1',
    note: 'Boost adalah isometri η: komponen η sama (invariansi komponen) dan interval tetap (invariansi objek).' },
  isosph: { name: 'aktif: rotasi bola ψ(θ,φ) = (θ, φ+β)', kind: 'aktif', params: { b: 0.9 }, A: { coords: ['th', 'ph'], labels: ['θ', 'φ'], g: [['1', '0'], ['0', 'sin(th)^2']] },
    psi: ['th', 'ph + b'], psiInv: ['th', 'ph - b'], p: [1.1, 0.3], X: [0.6, -0.4], Y: [0.2, 0.9], al: [0.4, 0.4], f: 'cos(th)', w: 'sin(th)',
    note: 'ψ isometri: ψ_*g = g, jadi metrik dan K di titik baru sama dengan aslinya.' },
  diffpar: { name: 'aktif: difeomorfisme paraboloid ψ(x,y) = (x + ε sin y, y)', kind: 'aktif', params: { a: 0.5, e: 0.6 },
    A: { coords: ['x', 'y'], labels: ['x', 'y'], g: [['1+4*a^2*x^2', '4*a^2*x*y'], ['4*a^2*x*y', '1+4*a^2*y^2']] },
    psi: ['x + e*sin(y)', 'y'], psiInv: ['x - e*sin(y)', 'y'], p: [0.2, 0.7], X: [0.5, 0.3], Y: [-0.3, 0.6], al: [0.8, -0.2], f: 'x*y', w: '1',
    note: 'ψ bukan isometri: ψ_*g ≠ g. Namun K_{ψ_*g}(ψ(p)) = K_g(p): kelengkungan ikut terbawa (naturalitas).' }
};

function analyzePassive(s, over) {
  const P = Object.assign({}, s.params || {}, (over && over.params) || {});
  const p = (over && over.p) || s.p, X = (over && over.X) || s.X, Y = s.Y, al = s.al;
  const nA = s.A.coords.length;
  const phi = vfun(s.phi, s.A.coords, P), phiInv = vfun(s.phiInv, s.B.coords, P);
  const fA = vfun([s.f], s.A.coords, P), wA = vfun([s.w], s.A.coords, P);
  const MA = metric({ coords: s.A.coords, params: P, g: s.A.g }), MB = metric({ coords: s.B.coords, params: P, g: s.B.g });
  const pB = phi(p);
  if (!pB.every(Number.isFinite)) throw new Error('titik berada di luar domain chart B');
  const J = phi.jac(p), Jt = phiInv.jac(pB), back = phiInv(pB);
  const cons = Math.max(diff(mmul(J, Jt), DG.eye(nA)), diff(back, p));
  if (cons > 1e-8) throw new Error('φ dan φ⁻¹ tidak saling invers di titik ini (sisa ' + cons.toExponential(1) + ')');
  const H2 = phiInv.hess(pB), gA = MA.g(p), gB = MB.g(pB), gBlaw = mmul(mmul(tr(Jt), gA), Jt);
  const XB = DG.mv(J, X), YB = DG.mv(J, Y), alB = DG.mv(tr(Jt), al);
  const GA = christoffel(MA, p), GB = christoffel(MB, pB);
  const GBlaw = DG.zeros(nA, nA).map(() => DG.zeros(nA, nA));
  for (let c = 0; c < nA; c++) for (let a = 0; a < nA; a++) for (let b = 0; b < nA; b++) {
    let s2 = 0; for (let k = 0; k < nA; k++) { let inner = H2[k][a][b]; for (let i = 0; i < nA; i++) for (let j = 0; j < nA; j++) inner += GA[k][i][j] * Jt[i][a] * Jt[j][b]; s2 += J[c][k] * inner; }
    GBlaw[c][a][b] = s2;
  }
  const cA = curvature(MA, p), cB = curvature(MB, pB), dJt = det(Jt);
  const fB = scalarB(fA, phiInv, pB, nA), dfA = (() => { const g = []; for (let j = 0; j < nA; j++) { const Xh = p.map((v, m) => new H(v, m === j ? 1 : 0, 0, 0)); const r = fA.hd(Xh)[0]; g.push(isH(r) ? r.a : 0); } return g; })();
  const gd = (g, U, V) => DG.gdot(g, U, V);
  const ang = (g, U, V) => Math.acos(Math.max(-1, Math.min(1, gd(g, U, V) / Math.sqrt(Math.abs(gd(g, U, U) * gd(g, V, V))))));
  const area = (g, U, V) => Math.sqrt(Math.abs(det(g))) * Math.abs(U[0] * V[1] - U[1] * V[0]);
  const wv = wA(p)[0], omB = wv * dJt;
  const LA = s.A.labels, LB = s.B.labels, R = [];
  const push = (key, name, kind, a, b, law, res, verdict, extra) => R.push(Object.assign({ key: key, name: name, kind: kind, A: a, B: b, law: law, res: res, verdict: verdict, compSame: same(a, b) }, extra || {}));
  const st = (res, ok, base) => (res <= (ok || TOL) ? base : 'fail');
  push('pt', 'koordinat titik p', 'label', p, pB, 'x′ = φ(x)', null, 'chg');
  push('f', 'medan skalar f(p)', 'skalar', fA(p)[0], fB.v, 'f′ = f ∘ φ⁻¹', rel(fA(p)[0], fB.v), st(rel(fA(p)[0], fB.v), TOL, 'inv'));
  const dfLaw = DG.mv(tr(Jt), dfA), rdf = diff(fB.grad, dfLaw);
  push('df', 'kovektor df', 'kovektor', dfA, fB.grad, '∂′_a f = (∂x^i/∂x′^a) ∂_i f', rdf, st(rdf, 1e-9, 'cov'));
  push('X', 'vektor X', 'vektor', X, XB, 'X′^a = (∂x′^a/∂x^i) X^i', diff(mmul(Jt, XB.map(v => [v])).map(r => r[0]), X), st(diff(mmul(Jt, XB.map(v => [v])).map(r => r[0]), X), TOL, 'cov'));
  const Xf = X.reduce((s2, v, i) => s2 + v * dfA[i], 0), XfB = XB.reduce((s2, v, i) => s2 + v * fB.grad[i], 0);
  push('Xf', 'turunan berarah X(f)', 'skalar', Xf, XfB, 'X′^a ∂′_a f′ = X^i ∂_i f', rel(Xf, XfB), st(rel(Xf, XfB), TOL, 'inv'));
  push('al', 'kovektor α', 'kovektor', al, alB, 'α′_a = (∂x^i/∂x′^a) α_i', null, 'cov');
  const aX = al[0] * X[0] + al[1] * X[1], aXB = alB[0] * XB[0] + alB[1] * XB[1];
  push('aX', 'pasangan α(X)', 'skalar', aX, aXB, 'α′_a X′^a = α_i X^i', rel(aX, aXB), st(rel(aX, aXB), TOL, 'inv'));
  const rg = diff(gB, gBlaw);
  push('g', 'metrik g_ij', 'tensor (0,2)', gA, gB, 'g′_ab = (∂x^i/∂x′^a)(∂x^j/∂x′^b) g_ij', rg, st(rg, 1e-9, 'cov'), { Blaw: gBlaw });
  const gXX = gd(gA, X, X), gXXB = gd(gB, XB, XB);
  push('gXX', 'g(X,X)', 'skalar', gXX, gXXB, 'kontraksi penuh', rel(gXX, gXXB), st(rel(gXX, gXXB), TOL, 'inv'));
  const an = ang(gA, X, Y), anB = ang(gB, XB, YB);
  push('ang', 'sudut ∠(X,Y)', 'skalar', an, anB, 'cos ∠ = g(X,Y)/√(g(X,X)g(Y,Y))', rel(an, anB), st(rel(an, anB), 1e-8, 'inv'));
  const dA_ = det(gA), dB_ = det(gB), rdet = rel(dB_, dA_ * dJt * dJt);
  push('detg', 'det g', 'kerapatan berbobot 2', dA_, dB_, 'det g′ = (det ∂x/∂x′)² det g', rdet, st(rdet, 1e-9, 'chg'));
  const ar = area(gA, X, Y), arB = area(gB, XB, YB);
  push('area', 'luas jajaran genjang (X,Y)', 'skalar', ar, arB, '√|det g| |det[X Y]|', rel(ar, arB), st(rel(ar, arB), 1e-9, 'inv'));
  const rG = diff(GB, GBlaw);
  push('Gam', 'simbol Christoffel Γ^k_ij', 'bukan tensor', GA, GB, 'Γ′ = J(Γ J̃J̃ + ∂²x/∂x′∂x′)', rG, st(rG, 1e-8, 'nt'), { zeroA: maxAbs(GA) < 1e-12, zeroB: maxAbs(GB) < 1e-12 });
  const TA = maxAbs(DG.torsion(GA)), TB = maxAbs(DG.torsion(GB));
  push('T', 'torsi Levi-Civita', 'tensor (1,2)', TA, TB, 'tensor nol tetap nol', Math.max(TA, TB), st(Math.max(TA, TB), 1e-12, 'inv'));
  const R1 = cA.Rl[0][1][0][1], R1B = cB.Rl[0][1][0][1], rR = rel(R1B, R1 * dJt * dJt);
  push('R', 'komponen R_1212', 'tensor (0,4)', R1, R1B, 'R′_1212 = (det ∂x/∂x′)² R_1212 (dimensi 2)', rR, st(rR, 1e-8, 'cov'));
  push('K', 'kelengkungan Gauss K', 'skalar', cA.K, cB.K, 'K = R_1212 / det g', rel(cA.K, cB.K), st(rel(cA.K, cB.K), 1e-8, 'inv'));
  push('S', 'kelengkungan skalar S = g^{bd}Ric_bd', 'skalar', cA.S, cB.S, 'kontraksi penuh', rel(cA.S, cB.S), st(rel(cA.S, cB.S), 1e-8, 'inv'));
  const om = wv * (X[0] * Y[1] - X[1] * Y[0]), omB2 = omB * (XB[0] * YB[1] - XB[1] * YB[0]);
  push('om', 'bentuk-2 ω = w dx¹∧dx², nilai ω(X,Y)', 'skalar', om, omB2, 'ω′_12 = w det(∂x/∂x′)', rel(om, omB2), st(rel(om, omB2), 1e-9, 'inv'), { comp: [wv, omB] });
  return { s: s, p: p, pB: pB, J: J, Jt: Jt, rows: R, LA: LA, LB: LB };
}
/* difeomorfisme aktif ψ: M → M dalam satu chart */
function analyzeActive(s, over) {
  const P = Object.assign({}, s.params || {}, (over && over.params) || {});
  const p = (over && over.p) || s.p, X = (over && over.X) || s.X, Y = s.Y, n = 2;
  const psi = vfun(s.psi, s.A.coords, P), psiInv = vfun(s.psiInv, s.A.coords, P), M = metric({ coords: s.A.coords, params: P, g: s.A.g });
  const q = psi(p), J = psi.jac(p), Jt = psiInv.jac(q);
  const gp = M.g(p), gq = M.g(q), push_g = y => { const x = psiInv(y), Ji = psiInv.jac(y); return mmul(mmul(tr(Ji), M.g(x)), Ji); };
  const gPush = push_g(q), XQ = DG.mv(J, X), YQ = DG.mv(J, Y);
  /* Γ dari metrik yang didorong, lewat hukum transformasi pada titik sekitar q; K lalu dihitung dari Γ dengan beda hingga (jalur independen) */
  const GPush = y => { const x = psiInv(y), Jt2 = psiInv.jac(y), Jf = psi.jac(x), H2 = psiInv.hess(y), G0 = christoffel(M, x), O = DG.zeros(n, n).map(() => DG.zeros(n, n));
    for (let c = 0; c < n; c++) for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { let s2 = 0; for (let k = 0; k < n; k++) { let inner = H2[k][a][b]; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) inner += G0[k][i][j] * Jt2[i][a] * Jt2[j][b]; s2 += Jf[c][k] * inner; } O[c][a][b] = s2; }
    return O; };
  const Kp = curvature(M, p).K, Kq = curvature(M, q).K, KPush = DG.curvFromGammaFn(push_g, GPush, q).K;
  const iso = diff(gPush, gq) <= 1e-9, R = [];
  const push = (key, name, kind, a, b, law, res, verdict, extra) => R.push(Object.assign({ key: key, name: name, kind: kind, A: a, B: b, law: law, res: res, verdict: verdict, compSame: same(a, b) }, extra || {}));
  push('pt', 'titik: p ↦ ψ(p)', 'label', p, q, 'titik berpindah', null, 'chg');
  push('X', 'vektor: X ↦ ψ_*X di ψ(p)', 'vektor', X, XQ, '(ψ_*X)^a = (∂ψ^a/∂x^i) X^i', null, 'cov');
  push('gpush', 'metrik terdorong ψ_*g di ψ(p) vs g di ψ(p)', 'tensor (0,2)', gq, gPush, 'ψ_*g = (ψ⁻¹)*g', diff(gq, gPush), iso ? 'inv' : 'chg', { iso: iso });
  const a1 = DG.gdot(gp, X, X), a2 = DG.gdot(gPush, XQ, XQ);
  push('nat', 'g(X,X) di p vs (ψ_*g)(ψ_*X,ψ_*X) di ψ(p)', 'skalar', a1, a2, 'naturalitas: berlaku untuk setiap difeomorfisme', rel(a1, a2), rel(a1, a2) <= 1e-9 ? 'inv' : 'fail');
  const a3 = DG.gdot(gq, XQ, XQ);
  push('orig', 'g(ψ_*X,ψ_*X) dengan metrik asli di ψ(p)', 'skalar', a1, a3, 'sama hanya bila ψ isometri', rel(a1, a3), rel(a1, a3) <= 1e-9 ? 'inv' : 'chg');
  push('Knat', 'K_g(p) vs K_{ψ_*g}(ψ(p))', 'skalar', Kp, KPush, 'naturalitas kelengkungan; K_{ψ_*g} dihitung lewat jalur beda hingga', rel(Kp, KPush), rel(Kp, KPush) <= 1e-7 ? 'inv' : 'fail');
  push('Kq', 'K_g(p) vs K_g(ψ(p))', 'skalar', Kp, Kq, 'sama bila ψ isometri (atau kebetulan)', rel(Kp, Kq), rel(Kp, Kq) <= 1e-9 ? 'inv' : 'chg');
  return { s: s, p: p, pB: q, J: J, Jt: Jt, rows: R, LA: s.A.labels, LB: s.A.labels, iso: iso };
}
function analyze(id, over) { const s = SCN[id]; return s.kind === 'aktif' ? analyzeActive(s, over) : analyzePassive(s, over); }

Object.assign(DG, { SCN: SCN, analyze: analyze });
if (typeof module === 'object' && module.exports) module.exports = DG;
})(typeof globalThis !== 'undefined' ? globalThis : this);
