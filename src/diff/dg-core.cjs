/* DG: mesin geometri diferensial untuk "Invariansi Diferensial & Struktur Geometris" (Fase 3).
   Murni (tanpa DOM): dipakai diferensial.html dan diuji dengan `node --test`.
   Konvensi (dipakai di seluruh halaman):
   - Penjumlahan Einstein; indeks koordinat 0..n−1 di kode, 1..n di teks.
   - Christoffel: ∇_{∂i} ∂j = Γ^k_{ij} ∂k, indeks bawah pertama = arah turunan. Disimpan G[k][i][j].
   - Riemann: R(X,Y)Z = ∇X∇Y Z − ∇Y∇X Z − ∇[X,Y] Z dan R(∂c,∂d)∂b = R^a_{bcd} ∂a. Disimpan R[a][b][c][d].
   - Ricci Ric_{bd} = R^a_{bad}; skalar S = g^{bd} Ric_{bd};
     seksional K(X,Y) = R_{abcd}X^aY^bX^cY^d / (g(X,X)g(Y,Y) − g(X,Y)²).
   - Turunan orde 1 dan 2 dihitung eksak (sampai pembulatan) dengan bilangan hyper-dual
     a + b ε₁ + c ε₂ + d ε₁ε₂, ε₁² = ε₂² = 0 (Fike & Alonso 2011). */
(function (root) {
'use strict';

/* ---------- 1. Bilangan hyper-dual ---------- */
function H(f, a, b, c) { this.f = f; this.a = a; this.b = b; this.c = c; }
const isH = x => x instanceof H;
const L = x => (isH(x) ? x : new H(x, 0, 0, 0));
const ch = (x, f0, f1, f2) => new H(f0, f1 * x.a, f1 * x.b, f1 * x.c + f2 * x.a * x.b);
const FN = {
  sin: t => [Math.sin(t), Math.cos(t), -Math.sin(t)],
  cos: t => [Math.cos(t), -Math.sin(t), -Math.cos(t)],
  tan: t => { const v = Math.tan(t); return [v, 1 + v * v, 2 * v * (1 + v * v)]; },
  exp: t => { const e = Math.exp(t); return [e, e, e]; },
  log: t => [Math.log(t), 1 / t, -1 / (t * t)],
  sqrt: t => { const r = Math.sqrt(t); return [r, 0.5 / r, -0.25 / (r * t)]; },
  sinh: t => [Math.sinh(t), Math.cosh(t), Math.sinh(t)],
  cosh: t => [Math.cosh(t), Math.sinh(t), Math.cosh(t)],
  tanh: t => { const v = Math.tanh(t); return [v, 1 - v * v, -2 * v * (1 - v * v)]; },
  atan: t => [Math.atan(t), 1 / (1 + t * t), -2 * t / ((1 + t * t) * (1 + t * t))],
  asin: t => { const s = 1 - t * t; return [Math.asin(t), 1 / Math.sqrt(s), t / (s * Math.sqrt(s))]; },
  acos: t => { const s = 1 - t * t; return [Math.acos(t), -1 / Math.sqrt(s), -t / (s * Math.sqrt(s))]; },
  asinh: t => { const s = 1 + t * t; return [Math.asinh(t), 1 / Math.sqrt(s), -t / (s * Math.sqrt(s))]; },
  atanh: t => { const s = 1 - t * t; return [Math.atanh(t), 1 / s, 2 * t / (s * s)]; }
};
FN.ln = FN.log;
const NUM = {
  add: (x, y) => x + y, sub: (x, y) => x - y, mul: (x, y) => x * y, div: (x, y) => x / y, neg: x => -x,
  pow: (x, y) => Math.pow(x, y), fn: {}
};
for (const k in FN) NUM.fn[k] = t => FN[k](t)[0];
function hpowc(x, p) {
  if (p === 0) return 1; if (p === 1) return x; if (p === 2) return HD.mul(x, x);
  const t = x.f; return ch(x, Math.pow(t, p), p * Math.pow(t, p - 1), p * (p - 1) * Math.pow(t, p - 2));
}
const HD = {
  add(x, y) { if (!isH(x) && !isH(y)) return x + y; x = L(x); y = L(y); return new H(x.f + y.f, x.a + y.a, x.b + y.b, x.c + y.c); },
  sub(x, y) { if (!isH(x) && !isH(y)) return x - y; x = L(x); y = L(y); return new H(x.f - y.f, x.a - y.a, x.b - y.b, x.c - y.c); },
  mul(x, y) {
    if (!isH(x)) { if (!isH(y)) return x * y; return new H(x * y.f, x * y.a, x * y.b, x * y.c); }
    if (!isH(y)) return new H(x.f * y, x.a * y, x.b * y, x.c * y);
    return new H(x.f * y.f, x.f * y.a + x.a * y.f, x.f * y.b + x.b * y.f, x.f * y.c + x.a * y.b + x.b * y.a + x.c * y.f);
  },
  div(x, y) {
    if (!isH(y)) { if (!isH(x)) return x / y; return new H(x.f / y, x.a / y, x.b / y, x.c / y); }
    const t = y.f; return HD.mul(x, ch(y, 1 / t, -1 / (t * t), 2 / (t * t * t)));
  },
  neg(x) { return isH(x) ? new H(-x.f, -x.a, -x.b, -x.c) : -x; },
  pow(x, y) {
    if (!isH(y)) { if (!isH(x)) return Math.pow(x, y); return hpowc(x, y); }
    return HD.fn.exp(HD.mul(y, HD.fn.log(x)));
  },
  fn: {}
};
for (const k in FN) HD.fn[k] = x => { if (!isH(x)) return FN[k](x)[0]; const r = FN[k](x.f); return ch(x, r[0], r[1], r[2]); };
const val = x => (isH(x) ? x.f : x);

/* ---------- 2. Parser ekspresi (tanpa eval) ---------- */
const CONST = { pi: Math.PI, e: Math.E };
function normalize(s) {
  return String(s).replace(/−/g, '-').replace(/[·×]/g, '*').replace(/²/g, '^2').replace(/³/g, '^3').replace(/π/g, 'pi')
    .replace(/θ/g, 'theta').replace(/φ/g, 'phi').replace(/ψ/g, 'psi').replace(/χ/g, 'chi').replace(/ρ/g, 'rho').replace(/α/g, 'alpha');
}
function tokenize(s) {
  const t = []; let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (/\s/.test(c)) { i++; continue; }
    const m = s.slice(i).match(/^(\d+\.?\d*(?:[eE][+-]?\d+)?|\.\d+(?:[eE][+-]?\d+)?)/);
    if (m) { t.push({ k: 'n', v: parseFloat(m[1]) }); i += m[1].length; continue; }
    const id = s.slice(i).match(/^[A-Za-z_][A-Za-z0-9_]*/);
    if (id) { t.push({ k: 'i', v: id[0] }); i += id[0].length; continue; }
    if ('+-*/^(),'.indexOf(c) >= 0) { t.push({ k: c }); i++; continue; }
    throw new Error('Karakter tidak dikenal "' + c + '"');
  }
  return t;
}
function parse(src, vars) {
  const s = normalize(src).trim();
  if (!s) throw new Error('Ekspresi kosong');
  const t = tokenize(s); let p = 0;
  const peek = () => t[p], eat = k => { if (!t[p] || t[p].k !== k) throw new Error(k === ')' ? 'Kurung tidak seimbang' : 'Diharapkan "' + k + '"'); return t[p++]; };
  const startsPrimary = q => q && (q.k === 'n' || q.k === 'i' || q.k === '(');
  function expr() { let a = term(); while (peek() && (peek().k === '+' || peek().k === '-')) { const o = t[p++].k; a = { t: 'op', o: o, a: a, b: term() }; } return a; }
  function term() {
    let a = unary();
    for (;;) {
      const q = peek();
      if (q && (q.k === '*' || q.k === '/')) { p++; a = { t: 'op', o: q.k, a: a, b: unary() }; }
      else if (startsPrimary(q)) a = { t: 'op', o: '*', a: a, b: unary() };
      else return a;
    }
  }
  function unary() { const q = peek(); if (q && q.k === '-') { p++; return { t: 'neg', a: unary() }; } if (q && q.k === '+') { p++; return unary(); } return power(); }
  function power() { const b = primary(); if (peek() && peek().k === '^') { p++; return { t: 'op', o: '^', a: b, b: unary() }; } return b; }
  function primary() {
    const q = t[p++];
    if (!q) throw new Error('Ekspresi terpotong');
    if (q.k === 'n') return { t: 'num', v: q.v };
    if (q.k === '(') { const e = expr(); eat(')'); return e; }
    if (q.k === 'i') {
      if (peek() && peek().k === '(') {
        if (!FN[q.v]) throw new Error('Fungsi tidak dikenal "' + q.v + '"');
        p++; const a = expr(); eat(')'); return { t: 'fn', f: q.v, a: a };
      }
      if (vars.indexOf(q.v) >= 0) return { t: 'var', n: q.v };
      if (q.v in CONST) return { t: 'num', v: CONST[q.v] };
      throw new Error('Simbol tidak dikenal "' + q.v + '". Yang tersedia: ' + vars.concat(['pi', 'e']).join(', '));
    }
    throw new Error('Simbol tak terduga "' + q.k + '"');
  }
  const ast = expr();
  if (p < t.length) throw new Error(t[p].k === ')' ? 'Kurung tidak seimbang' : 'Sisa ekspresi tidak terbaca');
  return ast;
}
function build(n) {
  switch (n.t) {
    case 'num': { const v = n.v; return () => v; }
    case 'var': { const k = n.n; return E => E[k]; }
    case 'neg': { const a = build(n.a); return (E, A) => A.neg(a(E, A)); }
    case 'fn': { const a = build(n.a), f = n.f; return (E, A) => A.fn[f](a(E, A)); }
    case 'op': {
      const a = build(n.a), b = build(n.b);
      if (n.o === '^' && n.b.t === 'num') { const c = n.b.v; return (E, A) => A.pow(a(E, A), c); }
      const op = { '+': 'add', '-': 'sub', '*': 'mul', '/': 'div', '^': 'pow' }[n.o];
      return (E, A) => A[op](a(E, A), b(E, A));
    }
  }
}
function compile(src, vars) { const ast = parse(src, vars); const f = build(ast); f.src = String(src); f.ast = ast; return f; }

/* ---------- 3. Aljabar linear kecil ---------- */
const zeros = (n, m) => Array.from({ length: n }, () => new Array(m).fill(0));
const eye = n => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
const mmul = (A, B) => A.map(r => B[0].map((_, j) => r.reduce((s, v, k) => s + v * B[k][j], 0)));
const mv = (A, x) => A.map(r => r.reduce((s, v, k) => s + v * x[k], 0));
const tr = A => A[0].map((_, j) => A.map(r => r[j]));
const maxAbs = A => A.reduce((m, r) => (Array.isArray(r) ? Math.max(m, maxAbs(r)) : Math.max(m, Math.abs(r))), 0);
function det(A) {
  const n = A.length, M = A.map(r => r.slice()); let d = 1;
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    if (M[p][c] === 0) return 0;
    if (p !== c) { const t = M[p]; M[p] = M[c]; M[c] = t; d = -d; }
    d *= M[c][c];
    for (let r = c + 1; r < n; r++) { const f = M[r][c] / M[c][c]; for (let k = c; k < n; k++) M[r][k] -= f * M[c][k]; }
  }
  return d;
}
/* invers; null bila singular relatif terhadap skala matriks */
function inv(A, rtol) {
  const n = A.length, sc = maxAbs(A) || 1, tol = (rtol || 1e-12) * sc;
  const M = A.map((r, i) => r.concat(eye(n)[i]));
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    if (Math.abs(M[p][c]) <= tol) return null;
    const t = M[p]; M[p] = M[c]; M[c] = t;
    const pv = M[c][c]; for (let k = 0; k < 2 * n; k++) M[c][k] /= pv;
    for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c]; if (f) for (let k = 0; k < 2 * n; k++) M[r][k] -= f * M[c][k]; }
  }
  return M.map(r => r.slice(n));
}
function symEig(S) {
  const n = S.length, A = S.map(r => r.slice()), V = eye(n);
  for (let sw = 0; sw < 80; sw++) {
    let off = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += A[i][j] * A[i][j];
    if (off < 1e-30 * (1 + maxAbs(A))) break;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
      if (Math.abs(A[p][q]) < 1e-300) continue;
      const th = (A[q][q] - A[p][p]) / (2 * A[p][q]);
      const t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
      for (let k = 0; k < n; k++) { const akp = A[k][p], akq = A[k][q]; A[k][p] = c * akp - s * akq; A[k][q] = s * akp + c * akq; }
      for (let k = 0; k < n; k++) { const apk = A[p][k], aqk = A[q][k]; A[p][k] = c * apk - s * aqk; A[q][k] = s * apk + c * aqk; }
      for (let k = 0; k < n; k++) { const vkp = V[k][p], vkq = V[k][q]; V[k][p] = c * vkp - s * vkq; V[k][q] = s * vkp + c * vkq; }
    }
  }
  return { vals: A.map((r, i) => r[i]), vecs: V };
}
/* pemeriksaan syarat tensor metrik pada satu titik */
function checkMetric(g, rtol) {
  rtol = rtol || 1e-10;
  const n = g.length, sc = maxAbs(g) || 1;
  let asym = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) asym = Math.max(asym, Math.abs(g[i][j] - g[j][i]));
  const finite = g.every(r => r.every(Number.isFinite));
  if (!finite) return { ok: false, finite: false, symmetric: false, reason: 'komponen tidak hingga atau tidak terdefinisi (titik singular chart)' };
  const symmetric = asym <= rtol * sc;
  const S = g.map((r, i) => r.map((v, j) => 0.5 * (v + g[j][i])));
  const ev = symEig(S).vals, tol = 1e-9 * sc;
  const p = ev.filter(v => v > tol).length, q = ev.filter(v => v < -tol).length, z = n - p - q;
  const out = { ok: symmetric && z === 0, finite: true, symmetric: symmetric, asym: asym, eig: ev, p: p, q: q, z: z, det: det(g),
    riemannian: symmetric && q === 0 && z === 0, lorentzian: symmetric && z === 0 && Math.min(p, q) === 1 && n >= 2 };
  out.reason = !symmetric ? 'g tidak simetris: g_ij ≠ g_ji' : z > 0 ? 'g merosot: ada vektor tak nol v dengan g(v,·) = 0' : '';
  return out;
}

/* ---------- 4. Metrik dalam koordinat ---------- */
/* spec: {coords:[…], params:{…}, g:[[…]] (string; bagian atas diagonal dipakai), labels:[…]} */
function metric(spec) {
  const coords = spec.coords, n = coords.length, params = Object.assign({}, spec.params || {});
  const vars = coords.concat(Object.keys(params));
  const C = zeros(n, n);
  for (let i = 0; i < n; i++) for (let j = i; j < n; j++) C[i][j] = C[j][i] = compile(String(spec.g[i][j]), vars);
  const env = x => { const E = Object.assign({}, params); for (let i = 0; i < n; i++) E[coords[i]] = x[i]; return E; };
  const M = { n: n, coords: coords, params: params, C: C, spec: spec, labels: spec.labels || coords };
  M.g = x => { const E = env(x); return C.map(r => r.map(f => f(E, NUM))); };
  /* jet orde 1: g dan dg[k][i][j] = ∂_k g_ij */
  M.jet1 = x => {
    const g = M.g(x), dg = [];
    for (let k = 0; k < n; k++) {
      const E = env(x); for (let m = 0; m < n; m++) E[coords[m]] = new H(x[m], m === k ? 1 : 0, 0, 0);
      dg.push(C.map(r => r.map(f => { const v = f(E, HD); return isH(v) ? v.a : 0; })));
    }
    return { g: g, dg: dg };
  };
  /* jet orde 2: tambah ddg[k][l][i][j] = ∂_k ∂_l g_ij */
  M.jet2 = x => {
    const g = M.g(x), dg = new Array(n), ddg = Array.from({ length: n }, () => new Array(n));
    for (let k = 0; k < n; k++) for (let l = k; l < n; l++) {
      const E = env(x); for (let m = 0; m < n; m++) E[coords[m]] = new H(x[m], m === k ? 1 : 0, m === l ? 1 : 0, 0);
      const V = C.map(r => r.map(f => f(E, HD)));
      const second = V.map(r => r.map(v => (isH(v) ? v.c : 0)));
      ddg[k][l] = second; ddg[l][k] = second;
      if (k === l) dg[k] = V.map(r => r.map(v => (isH(v) ? v.a : 0)));
    }
    return { g: g, dg: dg, ddg: ddg };
  };
  return M;
}
const metricG = M => (M.metric ? M.metric : M);

function christoffelFrom(g, gi, dg) {
  const n = g.length, G = Array.from({ length: n }, () => zeros(n, n));
  for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = i; j < n; j++) {
    let s = 0; for (let l = 0; l < n; l++) s += gi[k][l] * (dg[i][j][l] + dg[j][i][l] - dg[l][i][j]);
    G[k][i][j] = G[k][j][i] = 0.5 * s;
  }
  return G;
}
function christoffel(M, x) {
  M = metricG(M); const J = M.jet1(x), gi = inv(J.g);
  if (!gi) throw new Error('metrik singular di titik ini');
  return christoffelFrom(J.g, gi, J.dg);
}
/* kelengkungan lengkap di satu titik */
function curvature(M, x) {
  if (M.inDom && !M.inDom(x)) throw new Error('titik di luar domain chart ' + (M.name || ''));
  M = metricG(M);
  const n = M.n, J = M.jet2(x), g = J.g, dg = J.dg, ddg = J.ddg;
  if (!g.every(r => r.every(Number.isFinite))) throw new Error('metrik tidak terdefinisi di titik ini');
  const gi = inv(g);
  if (!gi) throw new Error('metrik singular di titik ini');
  const G = christoffelFrom(g, gi, dg);
  const dgi = []; for (let m = 0; m < n; m++) dgi.push(mmul(mmul(gi, dg[m]), gi).map(r => r.map(v => -v)));
  const A = (i, j, l) => dg[i][j][l] + dg[j][i][l] - dg[l][i][j];
  const dA = (m, i, j, l) => ddg[m][i][j][l] + ddg[m][j][i][l] - ddg[m][l][i][j];
  const dG = []; // dG[m][k][i][j] = ∂_m Γ^k_ij
  for (let m = 0; m < n; m++) {
    const T = Array.from({ length: n }, () => zeros(n, n));
    for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      let s = 0; for (let l = 0; l < n; l++) s += dgi[m][k][l] * A(i, j, l) + gi[k][l] * dA(m, i, j, l);
      T[k][i][j] = 0.5 * s;
    }
    dG.push(T);
  }
  return curvFromGamma(g, gi, G, dG);
}
function curvFromGamma(g, gi, G, dG) {
  const n = g.length;
  const R = Array.from({ length: n }, () => Array.from({ length: n }, () => zeros(n, n)));
  for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) for (let c = 0; c < n; c++) for (let d = 0; d < n; d++) {
    let s = dG[c][a][d][b] - dG[d][a][c][b];
    for (let e = 0; e < n; e++) s += G[a][c][e] * G[e][d][b] - G[a][d][e] * G[e][c][b];
    R[a][b][c][d] = s;
  }
  const Rl = Array.from({ length: n }, () => Array.from({ length: n }, () => zeros(n, n)));
  for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) for (let c = 0; c < n; c++) for (let d = 0; d < n; d++) {
    let s = 0; for (let e = 0; e < n; e++) s += g[a][e] * R[e][b][c][d]; Rl[a][b][c][d] = s;
  }
  const Ric = zeros(n, n);
  for (let b = 0; b < n; b++) for (let d = 0; d < n; d++) { let s = 0; for (let a = 0; a < n; a++) s += R[a][b][a][d]; Ric[b][d] = s; }
  let S = 0; for (let b = 0; b < n; b++) for (let d = 0; d < n; d++) S += gi[b][d] * Ric[b][d];
  const dt = det(g);
  const out = { n: n, g: g, gi: gi, det: dt, G: G, dG: dG, R: R, Rl: Rl, Ric: Ric, S: S };
  if (n === 2) out.K = Rl[0][1][0][1] / dt;
  return out;
}
/* Riemann dari fungsi Γ(x) sembarang (mis. koneksi yang ditarik balik), turunan Γ lewat beda pusat orde 4 */
function curvFromGammaFn(gfun, Gfun, x, h) {
  h = h || 2e-3; const n = x.length, g = gfun(x), gi = inv(g), G = Gfun(x), dG = [];
  for (let m = 0; m < n; m++) {
    const sh = s => { const y = x.slice(); y[m] += s * h; return Gfun(y); };
    const p2 = sh(2), p1 = sh(1), m1 = sh(-1), m2 = sh(-2);
    dG.push(G.map((A, k) => A.map((r, i) => r.map((_, j) => (-p2[k][i][j] + 8 * p1[k][i][j] - 8 * m1[k][i][j] + m2[k][i][j]) / (12 * h)))));
  }
  return curvFromGamma(g, gi, G, dG);
}
function sectional(cv, X, Y) {
  const n = cv.n, g = cv.g; let num = 0;
  for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) for (let c = 0; c < n; c++) for (let d = 0; d < n; d++) num += cv.Rl[a][b][c][d] * X[a] * Y[b] * X[c] * Y[d];
  const gXX = gdot(g, X, X), gYY = gdot(g, Y, Y), gXY = gdot(g, X, Y), den = gXX * gYY - gXY * gXY;
  if (Math.abs(den) < 1e-12 * (Math.abs(gXX * gYY) + 1e-300)) return null;
  return num / den;
}
function gdot(g, X, Y) { let s = 0; for (let i = 0; i < X.length; i++) for (let j = 0; j < Y.length; j++) s += g[i][j] * X[i] * Y[j]; return s; }
/* simetri tensor Riemann dan identitas Bianchi pertama: sisa maksimum relatif */
function riemannChecks(cv) {
  const n = cv.n, Rl = cv.Rl, R = cv.R, sc = maxAbs(Rl) + maxAbs(R) + 1e-300;
  let a12 = 0, a34 = 0, pair = 0, b1 = 0;
  for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) for (let c = 0; c < n; c++) for (let d = 0; d < n; d++) {
    a12 = Math.max(a12, Math.abs(Rl[a][b][c][d] + Rl[b][a][c][d]));
    a34 = Math.max(a34, Math.abs(Rl[a][b][c][d] + Rl[a][b][d][c]));
    pair = Math.max(pair, Math.abs(Rl[a][b][c][d] - Rl[c][d][a][b]));
    b1 = Math.max(b1, Math.abs(R[a][b][c][d] + R[a][c][d][b] + R[a][d][b][c]));
  }
  let ricAsym = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) ricAsym = Math.max(ricAsym, Math.abs(cv.Ric[i][j] - cv.Ric[j][i]));
  return { scale: sc, antisym12: a12 / sc, antisym34: a34 / sc, pair: pair / sc, bianchi1: b1 / sc, ricciSym: ricAsym / sc };
}
/* Bianchi kedua: ∇_e R^a_{bcd} + ∇_c R^a_{bde} + ∇_d R^a_{bec} = 0 (∂R lewat beda pusat orde 4) */
function bianchi2(M, x, h) {
  M = metricG(M); h = h || 2e-3; const n = M.n, cv = curvature(M, x), G = cv.G, R = cv.R;
  const dR = [];
  for (let e = 0; e < n; e++) {
    const at = s => { const y = x.slice(); y[e] += s * h; return curvature(M, y).R; };
    const p2 = at(2), p1 = at(1), m1 = at(-1), m2 = at(-2);
    dR.push(R.map((A, a) => A.map((B, b) => B.map((C, c) => C.map((_, d) => (-p2[a][b][c][d] + 8 * p1[a][b][c][d] - 8 * m1[a][b][c][d] + m2[a][b][c][d]) / (12 * h))))));
  }
  const nab = (e, a, b, c, d) => {
    let s = dR[e][a][b][c][d];
    for (let f = 0; f < n; f++) s += G[a][e][f] * R[f][b][c][d] - G[f][e][b] * R[a][f][c][d] - G[f][e][c] * R[a][b][f][d] - G[f][e][d] * R[a][b][c][f];
    return s;
  };
  let res = 0, sc = 1e-300;
  for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) for (let c = 0; c < n; c++) for (let d = 0; d < n; d++) for (let e = 0; e < n; e++) {
    const t1 = nab(e, a, b, c, d), t2 = nab(c, a, b, d, e), t3 = nab(d, a, b, e, c);
    res = Math.max(res, Math.abs(t1 + t2 + t3)); sc = Math.max(sc, Math.abs(t1), Math.abs(t2), Math.abs(t3));
  }
  return { residual: res, scale: sc, rel: res / Math.max(sc, maxAbs(R), 1e-300) };
}
/* torsi dan ketidakcocokan metrik untuk koneksi G sembarang */
function torsion(G) { const n = G.length; return G.map((A, k) => A.map((r, i) => r.map((v, j) => v - G[k][j][i]))); }
function nablaMetric(G, g, dg) {
  const n = g.length, Q = Array.from({ length: n }, () => zeros(n, n));
  for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    let s = dg[k][i][j]; for (let l = 0; l < n; l++) s -= G[l][k][i] * g[l][j] + G[l][k][j] * g[i][l];
    Q[k][i][j] = s;
  }
  return Q;
}
/* kurung Lie [X,Y]^k = X^i ∂_i Y^k − Y^i ∂_i X^k untuk medan vektor yang diberikan sebagai ekspresi */
function lieBracket(Xs, Ys, coords, params, x) {
  const vars = coords.concat(Object.keys(params || {})), n = coords.length;
  const X = Xs.map(s => compile(s, vars)), Y = Ys.map(s => compile(s, vars));
  const E0 = Object.assign({}, params || {}); coords.forEach((c, i) => (E0[c] = x[i]));
  const Xv = X.map(f => f(E0, NUM)), Yv = Y.map(f => f(E0, NUM));
  const out = new Array(n).fill(0);
  for (let i = 0; i < n; i++) {
    const E = Object.assign({}, E0); coords.forEach((c, m) => (E[c] = new H(x[m], m === i ? 1 : 0, 0, 0)));
    const dY = Y.map(f => { const v = f(E, HD); return isH(v) ? v.a : 0; }), dX = X.map(f => { const v = f(E, HD); return isH(v) ? v.a : 0; });
    for (let k = 0; k < n; k++) out[k] += Xv[i] * dY[k] - Yv[i] * dX[k];
  }
  return out;
}

/* ---------- 5. Integrator dan kuadratur ---------- */
function rk4(f, y0, t0, t1, N, each) {
  const h = (t1 - t0) / N; let y = y0.slice(), t = t0;
  if (each) each(t, y, 0);
  for (let s = 1; s <= N; s++) {
    const k1 = f(t, y), y2 = y.map((v, i) => v + 0.5 * h * k1[i]);
    const k2 = f(t + 0.5 * h, y2), y3 = y.map((v, i) => v + 0.5 * h * k2[i]);
    const k3 = f(t + 0.5 * h, y3), y4 = y.map((v, i) => v + h * k3[i]);
    const k4 = f(t + h, y4);
    y = y.map((v, i) => v + h / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i])); t = t0 + s * h;
    if (each && each(t, y, s) === false) break;
  }
  return y;
}
const GLC = {};
function gaussLegendre(m) {
  if (GLC[m]) return GLC[m];
  const x = [], w = [];
  for (let i = 1; i <= m; i++) {
    let z = Math.cos(Math.PI * (i - 0.25) / (m + 0.5)), pp = 0;
    for (let it = 0; it < 100; it++) {
      let p1 = 1, p2 = 0;
      for (let j = 1; j <= m; j++) { const p3 = p2; p2 = p1; p1 = ((2 * j - 1) * z * p2 - (j - 1) * p3) / j; }
      pp = m * (z * p1 - p2) / (z * z - 1); const z1 = z; z = z1 - p1 / pp; if (Math.abs(z - z1) < 1e-15) break;
    }
    x.push(z); w.push(2 / ((1 - z * z) * pp * pp));
  }
  return (GLC[m] = { x: x, w: w });
}
/* ∫_a^b f dt dengan Gauss–Legendre komposit (panel × m titik) */
function quad(f, a, b, panels, m) {
  panels = panels || 16; const q = gaussLegendre(m || 16), h = (b - a) / panels; let s = 0;
  for (let p = 0; p < panels; p++) { const c = a + (p + 0.5) * h; for (let i = 0; i < q.x.length; i++) s += q.w[i] * f(c + 0.5 * h * q.x[i]); }
  return s * 0.5 * h;
}
function quad2(f, a, b, c, d, panels, m) { return quad(u => quad(v => f(u, v), c, d, panels, m), a, b, panels, m); }

/* ---------- 6. Model: chart dan permukaan ---------- */
const TAU = 2 * Math.PI;
const wrap = (a, c) => { c = c || 0; return a - TAU * Math.floor((a - c + Math.PI) / TAU); };
/* chart: metrik + (opsional) peta penyematan X ke ℝ³, invers, dan daerah sah */
function chart(def) {
  const M = metric(def);
  const vars = def.coords.concat(Object.keys(def.params || {}));
  const c = Object.assign({}, def, { metric: M, n: M.n, g: M.g, labels: def.labels || def.coords });
  if (def.X) {
    const XC = def.X.map(s => compile(s, vars));
    const env = x => { const E = Object.assign({}, M.params); def.coords.forEach((k, i) => (E[k] = x[i])); return E; };
    c.X = x => XC.map(f => f(env(x), NUM));
    c.Xjet = x => { // X, X_u, X_v, X_uu, X_uv, X_vv
      const out = { P: c.X(x), d: [], dd: [[], []] };
      for (let k = 0; k < 2; k++) for (let l = k; l < 2; l++) {
        const E = env(x); def.coords.forEach((nm, m) => (E[nm] = new H(x[m], m === k ? 1 : 0, m === l ? 1 : 0, 0)));
        const V = XC.map(f => L(f(E, HD)));
        if (k === l) out.d[k] = V.map(v => v.a);
        out.dd[k][l] = out.dd[l][k] = V.map(v => v.c);
      }
      return out;
    };
  }
  if (def.K) { const KC = compile(def.K, vars); c.Kexact = x => { const E = Object.assign({}, M.params); def.coords.forEach((k, i) => (E[k] = x[i])); return KC(E, NUM); }; }
  c.ok = def.ok || (() => true);
  c.inDom = def.inDom || (() => true);
  return c;
}
const d3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const x3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
/* besaran ekstrinsik (bentuk fundamental kedua) */
function extrinsic(ch, x) {
  const J = ch.Xjet(x), Xu = J.d[0], Xv = J.d[1], nn = x3(Xu, Xv), ln = Math.hypot(nn[0], nn[1], nn[2]);
  const N = nn.map(v => v / ln);
  const E = d3(Xu, Xu), F = d3(Xu, Xv), G = d3(Xv, Xv);
  const l = d3(J.dd[0][0], N), m = d3(J.dd[0][1], N), nC = d3(J.dd[1][1], N), W = E * G - F * F;
  const K = (l * nC - m * m) / W, Hm = (E * nC - 2 * F * m + G * l) / (2 * W), disc = Math.sqrt(Math.max(0, Hm * Hm - K));
  return { P: J.P, Xu: Xu, Xv: Xv, N: N, I: [[E, F], [F, G]], II: [[l, m], [m, nC]], K: K, H: Hm, k1: Hm + disc, k2: Hm - disc };
}
/* komponen di chart dari vektor ruang ambien w ∈ T_pS ⊂ ℝ³: selesaikan [Xu Xv] c = w (kuadrat terkecil) */
function ambientToChart(ch, x, w) {
  const J = ch.Xjet(x), a = J.d[0], b = J.d[1];
  const E = d3(a, a), F = d3(a, b), G = d3(b, b), r1 = d3(a, w), r2 = d3(b, w), W = E * G - F * F;
  return [(G * r1 - F * r2) / W, (E * r2 - F * r1) / W];
}
const chartToAmbient = (ch, x, c) => { const J = ch.Xjet(x); return [0, 1, 2].map(i => J.d[0][i] * c[0] + J.d[1][i] * c[1]); };

const P = { R: 1.4, r: 0.55 };
const CH = {};
const def = (id, d) => (CH[id] = chart(Object.assign({ id: id }, d)));
def('plane', { name: 'bidang ℝ² (Kartesius)', coords: ['x', 'y'], labels: ['x', 'y'], g: [['1', '0'], ['0', '1']], X: ['x', 'y', '0'], K: '0', inv: p => [p[0], p[1]], dom: [[-2, 2], [-2, 2]] });
def('polar', { name: 'bidang ℝ² (polar)', coords: ['r', 'th'], labels: ['r', 'θ'], g: [['1', '0'], ['0', 'r^2']], X: ['r*cos(th)', 'r*sin(th)', '0'], K: '0',
  inv: p => [Math.hypot(p[0], p[1]), Math.atan2(p[1], p[0])], ok: x => x[0] > 0.02, inDom: x => x[0] > 0, periodic: [false, true], dom: [[0.02, 2], [-Math.PI, Math.PI]] });
def('sph', { name: 'bola S² (koordinat bola)', coords: ['th', 'ph'], labels: ['θ', 'φ'], g: [['1', '0'], ['0', 'sin(th)^2']], X: ['sin(th)*cos(ph)', 'sin(th)*sin(ph)', 'cos(th)'], K: '1',
  inv: p => [Math.acos(Math.max(-1, Math.min(1, p[2]))), Math.atan2(p[1], p[0])], ok: x => Math.sin(x[0]) > 0.2, inDom: x => x[0] > 0 && x[0] < Math.PI, periodic: [false, true], dom: [[0.02, Math.PI - 0.02], [-Math.PI, Math.PI]] });
def('stN', { name: 'bola S² (stereografis dari kutub utara)', coords: ['u', 'v'], labels: ['u', 'v'], g: [['4/(1+u^2+v^2)^2', '0'], ['0', '4/(1+u^2+v^2)^2']],
  X: ['2*u/(1+u^2+v^2)', '2*v/(1+u^2+v^2)', '(u^2+v^2-1)/(1+u^2+v^2)'], K: '1', inv: p => [p[0] / (1 - p[2]), p[1] / (1 - p[2])], ok: x => x[0] * x[0] + x[1] * x[1] < 2.25, dom: [[-2, 2], [-2, 2]] });
def('stS', { name: 'bola S² (stereografis dari kutub selatan)', coords: ['u', 'v'], labels: ['u′', 'v′'], g: [['4/(1+u^2+v^2)^2', '0'], ['0', '4/(1+u^2+v^2)^2']],
  X: ['2*u/(1+u^2+v^2)', '2*v/(1+u^2+v^2)', '(1-u^2-v^2)/(1+u^2+v^2)'], K: '1', inv: p => [p[0] / (1 + p[2]), p[1] / (1 + p[2])], ok: x => x[0] * x[0] + x[1] * x[1] < 2.25, dom: [[-2, 2], [-2, 2]] });
def('torus', { name: 'torus T²', coords: ['th', 'ph'], labels: ['θ', 'φ'], params: { R: P.R, r: P.r }, g: [['r^2', '0'], ['0', '(R+r*cos(th))^2']],
  X: ['(R+r*cos(th))*cos(ph)', '(R+r*cos(th))*sin(ph)', 'r*sin(th)'], K: 'cos(th)/(r*(R+r*cos(th)))',
  inv: p => [Math.atan2(p[2], Math.hypot(p[0], p[1]) - P.R), Math.atan2(p[1], p[0])], periodic: [true, true], dom: [[-Math.PI, Math.PI], [-Math.PI, Math.PI]] });
def('cyl', { name: 'silinder', coords: ['ph', 'z'], labels: ['φ', 'z'], g: [['1', '0'], ['0', '1']], X: ['cos(ph)', 'sin(ph)', 'z'], K: '0',
  inv: p => [Math.atan2(p[1], p[0]), p[2]], periodic: [true, false], dom: [[-Math.PI, Math.PI], [-1.2, 1.2]] });
def('parab', { name: 'paraboloid z = a(x²+y²)', coords: ['x', 'y'], labels: ['x', 'y'], params: { a: 0.5 }, g: [['1+4*a^2*x^2', '4*a^2*x*y'], ['4*a^2*x*y', '1+4*a^2*y^2']],
  X: ['x', 'y', 'a*(x^2+y^2)'], K: '4*a^2/(1+4*a^2*(x^2+y^2))^2', inv: p => [p[0], p[1]], dom: [[-1.4, 1.4], [-1.4, 1.4]] });
def('hyp', { name: 'hiperboloid satu lembar', coords: ['s', 'ph'], labels: ['s', 'φ'], g: [['cosh(2*s)', '0'], ['0', 'cosh(s)^2']],
  X: ['cosh(s)*cos(ph)', 'cosh(s)*sin(ph)', 'sinh(s)'], K: '-1/cosh(2*s)^2', inv: p => [Math.asinh(p[2]), Math.atan2(p[1], p[0])], periodic: [false, true], dom: [[-1.1, 1.1], [-Math.PI, Math.PI]] });
def('cone', { name: 'kerucut (sudut setengah α)', coords: ['rho', 'ph'], labels: ['ρ', 'φ'], params: { al: 0.5 }, g: [['1', '0'], ['0', 'rho^2*sin(al)^2']],
  X: ['rho*sin(al)*cos(ph)', 'rho*sin(al)*sin(ph)', '1.1-rho*cos(al)'], K: '0', inv: p => [Math.hypot(p[0], p[1]) / Math.sin(CH.cone.metric.params.al), Math.atan2(p[1], p[0])],
  ok: x => x[0] > 0.03, inDom: x => x[0] > 0, periodic: [false, true], dom: [[0.03, 2], [-Math.PI, Math.PI]] });
def('disk', { name: 'cakram Poincaré (model H²)', coords: ['x', 'y'], labels: ['x', 'y'], g: [['4/(1-x^2-y^2)^2', '0'], ['0', '4/(1-x^2-y^2)^2']], K: '-1', ok: x => x[0] * x[0] + x[1] * x[1] < 0.9999, inDom: x => x[0] * x[0] + x[1] * x[1] < 1, dom: [[-1, 1], [-1, 1]] });
def('half', { name: 'setengah bidang atas (model H²)', coords: ['x', 'y'], labels: ['x', 'y'], g: [['1/y^2', '0'], ['0', '1/y^2']], K: '-1', ok: x => x[1] > 1e-4, inDom: x => x[1] > 0, dom: [[-2, 2], [0, 3]] });
def('edisk', { name: 'cakram terbuka dengan metrik Euklides', coords: ['x', 'y'], labels: ['x', 'y'], g: [['1', '0'], ['0', '1']], K: '0', ok: x => x[0] * x[0] + x[1] * x[1] < 1, inDom: x => x[0] * x[0] + x[1] * x[1] < 1, dom: [[-1, 1], [-1, 1]] });
def('mink', { name: 'ruang-waktu Minkowski ℝ¹˒¹', coords: ['t', 'x'], labels: ['t', 'x'], g: [['-1', '0'], ['0', '1']], K: '0' });
def('ds2', { name: 'ruang-waktu de Sitter 2D', coords: ['t', 'x'], labels: ['t', 'x'], g: [['-1', '0'], ['0', 'cosh(t)^2']] });
/* metrik 3D untuk kelengkungan seksional */
def('S3', { name: 'bola S³', coords: ['c', 'th', 'ph'], labels: ['χ', 'θ', 'φ'], g: [['1', '0', '0'], ['0', 'sin(c)^2', '0'], ['0', '0', 'sin(c)^2*sin(th)^2']] });
def('H3', { name: 'ruang hiperbolik H³', coords: ['c', 'th', 'ph'], labels: ['χ', 'θ', 'φ'], g: [['1', '0', '0'], ['0', 'sinh(c)^2', '0'], ['0', '0', 'sinh(c)^2*sin(th)^2']] });
def('S2R', { name: 'hasil kali S² × ℝ', coords: ['th', 'ph', 'z'], labels: ['θ', 'φ', 'z'], g: [['1', '0', '0'], ['0', 'sin(th)^2', '0'], ['0', '0', '1']] });
def('heis', { name: 'grup Heisenberg (metrik invarian kiri)', coords: ['x', 'y', 'z'], labels: ['x', 'y', 'z'], g: [['1', '0', '0'], ['0', '1+x^2', '-x'], ['0', '-x', '1']] });

/* permukaan = atlas berisi chart; pick(P) memilih chart yang sah untuk titik P ∈ ℝ³ */
const SURF = {
  plane: { name: 'bidang', charts: ['plane', 'polar'], main: 'plane', pick: () => 'plane', chi: null },
  sphere: { name: 'bola S²', charts: ['stN', 'stS', 'sph'], main: 'sph', pick: p => (p[2] <= 0 ? 'stN' : 'stS'), chi: 2 },
  torus: { name: 'torus T²', charts: ['torus'], main: 'torus', pick: () => 'torus', chi: 0 },
  cyl: { name: 'silinder', charts: ['cyl'], main: 'cyl', pick: () => 'cyl', chi: 0 },
  parab: { name: 'paraboloid', charts: ['parab'], main: 'parab', pick: () => 'parab', chi: 1 },
  hyp: { name: 'hiperboloid satu lembar', charts: ['hyp'], main: 'hyp', pick: () => 'hyp', chi: 0 },
  cone: { name: 'kerucut', charts: ['cone'], main: 'cone', pick: () => 'cone', chi: null }
};
/* pindahkan (x, ẋ) dari chart a ke chart b lewat titik dan vektor di ℝ³ */
function transfer(a, b, x, xd) {
  const ca = CH[a], cb = CH[b], P3 = ca.X(x), w = chartToAmbient(ca, x, xd), y = cb.inv(P3);
  return { x: y, xd: ambientToChart(cb, y, w), P: P3 };
}
function wrapChart(ch, x) {
  if (!ch.periodic) return x;
  return x.map((v, i) => (ch.periodic[i] ? wrap(v) : v));
}

/* ---------- 7. Geodesik dan transport sejajar ---------- */
/* geodesik di satu chart atau di atlas (opsi atlas: id permukaan). Mengembalikan sampel dan kejadian ganti chart. */
function geodesic(chId, x0, v0, T, N, opt) {
  opt = opt || {}; let ch = CH[chId] || chId; const surf = opt.atlas ? SURF[opt.atlas] : null;
  const pts = [], events = []; let y = x0.concat(v0), stop = '';
  const h = T / N; let t = 0;
  const E0 = gdot(ch.g(x0), v0, v0);
  const f = (tt, s) => { const x = s.slice(0, ch.n), v = s.slice(ch.n), G = christoffel(ch, x), acc = [];
    for (let k = 0; k < ch.n; k++) { let a = 0; for (let i = 0; i < ch.n; i++) for (let j = 0; j < ch.n; j++) a -= G[k][i][j] * v[i] * v[j]; acc.push(a); }
    return v.concat(acc); };
  const push = () => { const x = y.slice(0, ch.n), v = y.slice(ch.n); const g = ch.g(x);
    pts.push({ t: t, chart: ch.id, x: x, v: v, P: ch.X ? ch.X(x) : null, E: gdot(g, v, v) }); };
  push();
  for (let s = 1; s <= N; s++) {
    let ny;
    try { ny = rk4(f, y, t, t + h, 1); } catch (e) { stop = 'singular'; break; }
    if (!ny.every(Number.isFinite)) { stop = 'singular'; break; }
    const x = ny.slice(0, ch.n);
    if (!ch.ok(x)) {
      if (surf) {
        const P3 = ch.X(y.slice(0, ch.n)), nid = surf.pick(P3);
        if (nid !== ch.id) { const tr = transfer(ch.id, nid, y.slice(0, ch.n), y.slice(ch.n)); events.push({ t: t, from: ch.id, to: nid, x: tr.x }); ch = CH[nid]; y = tr.x.concat(tr.xd); s--; continue; }
      }
      stop = 'domain'; break;
    }
    y = wrapChart(ch, x).concat(ny.slice(ch.n)); t += h; push();
  }
  let drift = 0; for (const p of pts) drift = Math.max(drift, Math.abs(p.E - E0));
  return { pts: pts, events: events, stop: stop, tEnd: t, E0: E0, drift: drift };
}
/* transport sejajar sepanjang lintasan chart path(t) → {x, xd}, t ∈ [0,1]; Gam(x) koneksi (default Levi-Civita) */
function transport(ch, path, V0, N, Gam) {
  ch = CH[ch] || ch; Gam = Gam || (x => christoffel(ch, x)); N = N || 600; const n = ch.n, out = [];
  /* lintasan sambung-menyambung diintegrasikan per potong agar RK4 tidak melompati sudut */
  const parts = path.parts || [path], m = parts.length, Nk = Math.max(8, Math.ceil(N / m));
  let V = V0.slice();
  parts.forEach((pp, k) => {
    V = rk4((t, W) => { const q = pp(t), G = Gam(q.x), r = [];
      for (let a = 0; a < n; a++) { let s = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) s -= G[a][i][j] * q.xd[i] * W[j]; r.push(s); }
      return r; }, V, 0, 1, Nk, (t, W, s) => { if (k > 0 && s === 0) return; const q = pp(t); out.push({ t: (k + t) / m, x: q.x, V: W.slice() }); });
  });
  return out;
}
/* sudut rotasi dari V0 ke V1 di titik dengan metrik g, berorientasi chart */
function rotAngle(g, V0, V1) { const vol = Math.sqrt(Math.abs(det(g))); return Math.atan2(vol * (V0[0] * V1[1] - V0[1] * V1[0]), gdot(g, V0, V1)); }
/* ∬ K dA atas persegi panjang chart */
function intK(ch, u0, u1, v0, v1, panels) {
  ch = CH[ch] || ch;
  return quad2((u, v) => { const x = [u, v], g = ch.g(x), K = ch.Kexact ? ch.Kexact(x) : curvature(ch, x).K; return K * Math.sqrt(Math.abs(det(g))); }, u0, u1, v0, v1, panels || 8, 12);
}
/* ∬ K dA atas cakram chart berpusat c berjari-jari ρ (koordinat polar dalam chart) */
function intKDisk(ch, c, rho, panels) {
  ch = CH[ch] || ch;
  return quad2((r, a) => { const x = [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)], g = ch.g(x), K = ch.Kexact ? ch.Kexact(x) : curvature(ch, x).K; return K * Math.sqrt(Math.abs(det(g))) * r; }, 0, rho, 0, TAU, panels || 8, 12);
}
const circlePath = (c, rho) => t => ({ x: [c[0] + rho * Math.cos(TAU * t), c[1] + rho * Math.sin(TAU * t)], xd: [-TAU * rho * Math.sin(TAU * t), TAU * rho * Math.cos(TAU * t)] });
const linePath = (a, b) => t => ({ x: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], xd: [b[0] - a[0], b[1] - a[1]] });
/* lintasan dari kurva di ℝ³ pada permukaan: P(t), P′(t) → koordinat chart */
const ambientPath = (ch, Pf) => t => { const q = Pf(t), x = ch.inv(q.P); return { x: x, xd: ambientToChart(ch, x, q.dP) }; };
/* busur lingkaran besar (geodesik bola satuan) dari a ke b, sebagai kurva ℝ³ */
function greatArc(a, b) {
  const om = Math.acos(Math.max(-1, Math.min(1, d3(a, b)))), s = Math.sin(om);
  return t => { const c0 = Math.sin((1 - t) * om) / s, c1 = Math.sin(t * om) / s, e0 = -om * Math.cos((1 - t) * om) / s, e1 = om * Math.cos(t * om) / s;
    return { P: [0, 1, 2].map(i => c0 * a[i] + c1 * b[i]), dP: [0, 1, 2].map(i => e0 * a[i] + e1 * b[i]) }; };
}
/* lintasan sambung-menyambung: daftar fungsi lintasan di [0,1] → satu lintasan di [0,1] */
function concatPath(parts) { const m = parts.length; const f = t => { const k = Math.min(m - 1, Math.floor(t * m)), q = parts[k](t * m - k); return { x: q.x, xd: q.xd.map(v => v * m) }; }; f.parts = parts; return f; }

/* fungsi vektor dari ekspresi: nilai, Jacobian, Hessian (eksak, hyper-dual), dan evaluasi komposisi */
function vfun(exprs, coords, params) {
  const vars = coords.concat(Object.keys(params || {})), F = exprs.map(s => compile(s, vars)), P = params || {};
  const env = x => { const E = Object.assign({}, P); coords.forEach((c, i) => (E[c] = x[i])); return E; };
  const f = x => F.map(g => g(env(x), NUM));
  f.jac = x => { const n = coords.length, J = F.map(() => new Array(n)); for (let j = 0; j < n; j++) { const E = env(x); coords.forEach((c, m) => (E[c] = new H(x[m], m === j ? 1 : 0, 0, 0))); F.forEach((g, i) => { const v = g(E, HD); J[i][j] = isH(v) ? v.a : 0; }); } return J; };
  /* H2[k][a][b] = ∂²f^k/∂x^a∂x^b */
  f.hess = x => { const n = coords.length, Hs = F.map(() => zeros(n, n)); for (let a = 0; a < n; a++) for (let b = a; b < n; b++) { const E = env(x); coords.forEach((c, m) => (E[c] = new H(x[m], m === a ? 1 : 0, m === b ? 1 : 0, 0))); F.forEach((g, k) => { const v = g(E, HD); Hs[k][a][b] = Hs[k][b][a] = isH(v) ? v.c : 0; }); } return Hs; };
  /* evaluasi dengan masukan hyper-dual (komposisi) */
  f.hd = Xh => { const E = Object.assign({}, P); coords.forEach((c, i) => (E[c] = Xh[i])); return F.map(g => g(E, HD)); };
  return f;
}
const flatA = M => (Array.isArray(M) ? M.reduce((o, v) => o.concat(flatA(v)), []) : [M]);
/* selisih relatif maksimum antara dua larik bersarang */
const idiff = (A, B) => { const a = flatA(A), b = flatA(B); let m = 0, s = 1e-300; for (let i = 0; i < a.length; i++) { m = Math.max(m, Math.abs(a[i] - b[i])); s = Math.max(s, Math.abs(a[i]), Math.abs(b[i])); } return m / Math.max(1, s); };

const DG = {
  vfun: vfun, idiff: idiff, H: H, HD: HD, NUM: NUM, val: val, FN: FN, parse: parse, compile: compile, normalize: normalize,
  zeros: zeros, eye: eye, mmul: mmul, mv: mv, tr: tr, det: det, inv: inv, symEig: symEig, maxAbs: maxAbs, gdot: gdot, d3: d3, x3: x3,
  checkMetric: checkMetric, metric: metric, christoffel: christoffel, christoffelFrom: christoffelFrom, curvature: curvature, curvFromGamma: curvFromGamma,
  curvFromGammaFn: curvFromGammaFn, sectional: sectional, riemannChecks: riemannChecks, bianchi2: bianchi2, torsion: torsion, nablaMetric: nablaMetric, lieBracket: lieBracket,
  rk4: rk4, gaussLegendre: gaussLegendre, quad: quad, quad2: quad2, chart: chart, CH: CH, SURF: SURF, extrinsic: extrinsic, ambientToChart: ambientToChart,
  chartToAmbient: chartToAmbient, transfer: transfer, wrap: wrap, geodesic: geodesic, transport: transport, rotAngle: rotAngle, intK: intK, intKDisk: intKDisk,
  circlePath: circlePath, linePath: linePath, ambientPath: ambientPath, greatArc: greatArc, concatPath: concatPath, TAU: TAU, PARAMS: P
};
if (typeof module === 'object' && module.exports) module.exports = DG; else root.DG = DG;
})(typeof globalThis !== 'undefined' ? globalThis : this);
