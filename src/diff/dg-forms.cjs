/* DG (bagian 2): bentuk diferensial pada daerah di ℝⁿ (n ≤ 4), aljabar eksterior, d, ι, ⋆, tarikan balik, integrasi, dan teorema Stokes.
   Bentuk-k disimpan per multi-indeks naik I = (i₁ < … < i_k) dengan kunci "i₁,…,i_k"; koefisien = fungsi (E, A) yang dapat
   dievaluasi dengan bilangan biasa atau hyper-dual, sehingga d dihitung dari turunan eksak koefisien. */
(function (root) {
'use strict';
const DG = (typeof module === 'object' && module.exports) ? require('./dg-core.cjs') : root.DG;
const { H, HD, NUM, compile, det, inv, quad, quad2, TAU } = DG;
const isH = x => x instanceof H;

function combos(n, k) {
  const out = [], cur = [];
  (function rec(s) { if (cur.length === k) { out.push(cur.slice()); return; } for (let i = s; i < n; i++) { cur.push(i); rec(i + 1); cur.pop(); } })(0);
  return out;
}
const key = I => I.join(',');
const unkey = s => (s === '' ? [] : s.split(',').map(Number));
/* tanda permutasi yang mengurutkan arr (0 bila ada indeks berulang) dan hasil urutannya */
function sortSign(arr) {
  const a = arr.slice(); let s = 1;
  for (let i = 0; i < a.length; i++) for (let j = 0; j < a.length - 1 - i; j++) {
    if (a[j] === a[j + 1]) return { s: 0, I: a };
    if (a[j] > a[j + 1]) { const t = a[j]; a[j] = a[j + 1]; a[j + 1] = t; s = -s; }
  }
  for (let i = 1; i < a.length; i++) if (a[i] === a[i - 1]) return { s: 0, I: a };
  return { s: s, I: a };
}
const BASIS = ['x', 'y', 'z', 'w'];
function basisName(I, labels) { labels = labels || BASIS; return I.length ? I.map(i => 'd' + labels[i]).join('∧') : '1'; }

/* bentuk ekspresi: comps = {kunci: string}; coords mis. ['x','y'] */
function form(coords, k, comps, params) {
  const n = coords.length, vars = coords.concat(Object.keys(params || {})), cf = {};
  for (const s in comps) {
    const I = unkey(s); if (I.length !== k || I.some(i => i >= n)) throw new Error('indeks bentuk tidak sah: ' + s);
    const r = sortSign(I); if (r.s === 0) continue;
    const c = compile(String(comps[s]), vars), sg = r.s, kk = key(r.I), prev = cf[kk];
    cf[kk] = prev ? ((E, A) => A.add(prev(E, A), A.mul(sg, c(E, A)))) : (sg === 1 ? c : (E, A) => A.mul(sg, c(E, A)));
  }
  return mkForm(coords, k, cf, params);
}
function mkForm(coords, k, cf, params) {
  const n = coords.length, P = Object.assign({}, params || {});
  const env = x => { const E = Object.assign({}, P); coords.forEach((c, i) => (E[c] = x[i])); return E; };
  const f = { n: n, k: k, coords: coords, params: P, cf: cf, env: env };
  f.at = x => { const E = env(x), o = {}; for (const kk in cf) o[kk] = cf[kk](E, NUM); return o; };
  return f;
}
/* bentuk numerik: hanya at(x) (hasil d, tarikan balik, dsb.) */
const numForm = (n, k, at) => ({ n: n, k: k, at: at, numeric: true });

function wedge(a, b) {
  if (a.numeric || b.numeric) {
    return numForm(a.n, a.k + b.k, x => wedgeVals(a.at(x), b.at(x)));
  }
  const terms = {};
  for (const I in a.cf) for (const J in b.cf) {
    const r = sortSign(unkey(I).concat(unkey(J))); if (r.s === 0) continue;
    const kk = key(r.I); (terms[kk] = terms[kk] || []).push([r.s, a.cf[I], b.cf[J]]);
  }
  const cf = {};
  for (const kk in terms) { const T = terms[kk]; cf[kk] = (E, A) => { let s = 0; for (const t of T) s = A.add(s, A.mul(t[0], A.mul(t[1](E, A), t[2](E, A)))); return s; }; }
  return mkForm(a.coords, a.k + b.k, cf, Object.assign({}, a.params, b.params));
}
function wedgeVals(va, vb) {
  const o = {};
  for (const I in va) for (const J in vb) { const r = sortSign(unkey(I).concat(unkey(J))); if (r.s === 0) continue; const kk = key(r.I); o[kk] = (o[kk] || 0) + r.s * va[I] * vb[J]; }
  return o;
}
/* turunan parsial eksak semua koefisien: P[j][kunci] = ∂_j α_I */
function partials(a, x) {
  const P = [];
  for (let j = 0; j < a.n; j++) {
    const E = a.env(x); a.coords.forEach((c, m) => (E[c] = new H(x[m], m === j ? 1 : 0, 0, 0)));
    const o = {}; for (const kk in a.cf) { const v = a.cf[kk](E, HD); o[kk] = isH(v) ? v.a : 0; } P.push(o);
  }
  return P;
}
/* dα di x: (dα)_K = Σ_{j∉I} sgn(j,I) ∂_j α_I */
function dAt(a, x) {
  if (a.numeric) return dNumAt(a, x);
  const P = partials(a, x), o = {};
  for (const kk in a.cf) { const I = unkey(kk); for (let j = 0; j < a.n; j++) { const r = sortSign([j].concat(I)); if (r.s === 0) continue; const K = key(r.I); o[K] = (o[K] || 0) + r.s * P[j][kk]; } }
  return o;
}
const d = a => numForm(a.n, a.k + 1, x => dAt(a, x));
/* d(dα) dari turunan kedua eksak: Σ sgn(j,k,I) ∂_j∂_k α_I */
function ddAt(a, x) {
  const o = {};
  for (let j = 0; j < a.n; j++) for (let k = 0; k < a.n; k++) {
    if (j === k) continue;
    const E = a.env(x); a.coords.forEach((c, m) => (E[c] = new H(x[m], m === j ? 1 : 0, m === k ? 1 : 0, 0)));
    for (const kk in a.cf) {
      const I = unkey(kk), r = sortSign([j, k].concat(I)); if (r.s === 0) continue;
      const v = a.cf[kk](E, HD), K = key(r.I); o[K] = (o[K] || 0) + r.s * (isH(v) ? v.c : 0);
    }
  }
  return o;
}
/* d untuk bentuk numerik: beda pusat orde 4 */
function dNumAt(a, x, h) {
  h = h || 1e-3; const o = {}, n = a.n;
  for (let j = 0; j < n; j++) {
    const sh = s => { const y = x.slice(); y[j] += s * h; return a.at(y); };
    const p2 = sh(2), p1 = sh(1), m1 = sh(-1), m2 = sh(-2), keys = new Set(Object.keys(p1).concat(Object.keys(m1)));
    for (const kk of keys) {
      const g = v => (v[kk] || 0), dv = (-g(p2) + 8 * g(p1) - 8 * g(m1) + g(m2)) / (12 * h);
      const r = sortSign([j].concat(unkey(kk))); if (r.s === 0) continue;
      const K = key(r.I); o[K] = (o[K] || 0) + r.s * dv;
    }
  }
  return o;
}
/* nilai bentuk pada k vektor: α(v₁,…,v_k) = Σ_I α_I det[v_j^{i}] */
function evalOn(vals, vecs) {
  let s = 0;
  for (const kk in vals) { const I = unkey(kk); if (!I.length) { s += vals[kk]; continue; } s += vals[kk] * det(I.map(i => vecs.map(v => v[i]))); }
  return s;
}
/* hasil kali dalam ι_X α */
function interiorVals(X, vals) {
  const o = {};
  for (const kk in vals) {
    const I = unkey(kk);
    I.forEach((i, pos) => { const rest = I.slice(0, pos).concat(I.slice(pos + 1)), K = key(rest), s = pos % 2 ? -1 : 1; o[K] = (o[K] || 0) + s * X[i] * vals[kk]; });
  }
  return o;
}
/* bintang Hodge untuk metrik konstan g (orientasi dx¹∧…∧dxⁿ): (⋆α)_L = √|det g| Σ_I sgn(I,L) α^I */
function hodgeVals(vals, n, k, g) {
  const gi = inv(g), vol = Math.sqrt(Math.abs(det(g))), o = {};
  const Ik = combos(n, k);
  for (const I of Ik) {
    let up = 0; // α^I = Σ_J det(gi[I][J]) α_J
    for (const kk in vals) { const J = unkey(kk); up += (k ? det(I.map(a => J.map(b => gi[a][b]))) : 1) * vals[kk]; }
    if (!up) continue;
    const Lc = []; for (let i = 0; i < n; i++) if (I.indexOf(i) < 0) Lc.push(i);
    const r = sortSign(I.concat(Lc)), K = key(Lc); o[K] = (o[K] || 0) + r.s * vol * up;
  }
  return o;
}
/* tarikan balik φ*α, φ: ℝᵐ → ℝⁿ diberikan sebagai ekspresi dalam koordinat domain */
function map(domCoords, exprs, params) {
  const vars = domCoords.concat(Object.keys(params || {})), F = exprs.map(s => compile(s, vars)), P = Object.assign({}, params || {});
  const env = x => { const E = Object.assign({}, P); domCoords.forEach((c, i) => (E[c] = x[i])); return E; };
  return {
    m: domCoords.length, n: exprs.length, coords: domCoords,
    at: x => F.map(f => f(env(x), NUM)),
    jac: x => { const J = exprs.map(() => []); for (let j = 0; j < domCoords.length; j++) { const E = env(x); domCoords.forEach((c, m) => (E[c] = new H(x[m], m === j ? 1 : 0, 0, 0))); F.forEach((f, i) => { const v = f(E, HD); J[i][j] = isH(v) ? v.a : 0; }); } return J; }
  };
}
function pullbackAt(a, phi, y) {
  const p = phi.at(y), J = phi.jac(y), vals = a.at(p), o = {};
  for (const Jk of combos(phi.m, a.k)) {
    let s = 0;
    for (const kk in vals) { const I = unkey(kk); s += vals[kk] * (a.k ? det(I.map(i => Jk.map(j => J[i][j]))) : 1); }
    o[key(Jk)] = s;
  }
  return o;
}
const pullback = (a, phi) => numForm(phi.m, a.k, y => pullbackAt(a, phi, y));

/* ---------- integrasi ---------- */
/* ∫_γ α, γ(t) → {p, dp}, t ∈ [0,1] */
function lineInt(a, curve, panels) { return quad(t => { const q = curve(t), v = a.at(q.p); let s = 0; for (const kk in v) s += v[kk] * q.dp[+kk]; return s; }, 0, 1, panels || 32, 16); }
/* ∫_S β, Φ(s,t) → {p, ps, pt} */
function surfInt(b, surf, panels) { return quad2((s, t) => { const q = surf(s, t); return evalOn(b.at(q.p), [q.ps, q.pt]); }, 0, 1, 0, 1, panels || 12, 12); }
/* ∫_V γ, Ψ(r,s,t) → {p, J} (J kolom = turunan parsial) */
function volInt(c, vol, panels) {
  return quad(r => quad2((s, t) => { const q = vol(r, s, t); return evalOn(c.at(q.p), [0, 1, 2].map(j => q.J.map(row => row[j]))); }, 0, 1, 0, 1, panels || 6, 10), 0, 1, panels || 6, 10);
}
/* ---------- daerah dan batasnya ---------- */
const cs = t => [Math.cos(TAU * t), Math.sin(TAU * t)];
const REGION = {
  disk: o => ({ name: 'cakram', interior: (s, t) => { const c = cs(t); return { p: [o.c[0] + s * o.r * c[0], o.c[1] + s * o.r * c[1]], ps: [o.r * c[0], o.r * c[1]], pt: [-TAU * s * o.r * c[1], TAU * s * o.r * c[0]] }; },
    boundary: [t => { const c = cs(t); return { p: [o.c[0] + o.r * c[0], o.c[1] + o.r * c[1]], dp: [-TAU * o.r * c[1], TAU * o.r * c[0]] }; }],
    contains: q => Math.hypot(q[0] - o.c[0], q[1] - o.c[1]) <= o.r }),
  ellipse: o => ({ name: 'elips', interior: (s, t) => { const c = cs(t); return { p: [o.c[0] + s * o.a * c[0], o.c[1] + s * o.b * c[1]], ps: [o.a * c[0], o.b * c[1]], pt: [-TAU * s * o.a * c[1], TAU * s * o.b * c[0]] }; },
    boundary: [t => { const c = cs(t); return { p: [o.c[0] + o.a * c[0], o.c[1] + o.b * c[1]], dp: [-TAU * o.a * c[1], TAU * o.b * c[0]] }; }],
    contains: q => Math.pow((q[0] - o.c[0]) / o.a, 2) + Math.pow((q[1] - o.c[1]) / o.b, 2) <= 1 }),
  square: o => { const h = o.s / 2, C = [[-h, -h], [h, -h], [h, h], [-h, h]].map(v => [o.c[0] + v[0], o.c[1] + v[1]]);
    return { name: 'persegi', interior: (s, t) => ({ p: [o.c[0] - h + o.s * s, o.c[1] - h + o.s * t], ps: [o.s, 0], pt: [0, o.s] }),
      boundary: [0, 1, 2, 3].map(i => { const A = C[i], B = C[(i + 1) % 4]; return t => ({ p: [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t], dp: [B[0] - A[0], B[1] - A[1]] }); }),
      contains: q => Math.abs(q[0] - o.c[0]) <= h && Math.abs(q[1] - o.c[1]) <= h }; },
  annulus: o => ({ name: 'anulus', interior: (s, t) => { const c = cs(t), r = o.r1 + s * (o.r2 - o.r1); return { p: [o.c[0] + r * c[0], o.c[1] + r * c[1]], ps: [(o.r2 - o.r1) * c[0], (o.r2 - o.r1) * c[1]], pt: [-TAU * r * c[1], TAU * r * c[0]] }; },
    boundary: [t => { const c = cs(t); return { p: [o.c[0] + o.r2 * c[0], o.c[1] + o.r2 * c[1]], dp: [-TAU * o.r2 * c[1], TAU * o.r2 * c[0]] }; },
      t => { const c = cs(-t); return { p: [o.c[0] + o.r1 * c[0], o.c[1] + o.r1 * c[1]], dp: [TAU * o.r1 * c[1], -TAU * o.r1 * c[0]] }; }],
    contains: q => { const r = Math.hypot(q[0] - o.c[0], q[1] - o.c[1]); return r >= o.r1 && r <= o.r2; } })
};
/* uji kemulusan numerik (heuristik): nilai tak hingga atau tumbuh saat grid diperhalus */
function smoothProbe(a, sampler, extra) {
  const maxOn = N => { let m = 0; for (let i = 0; i <= N; i++) for (let j = 0; j < N; j++) { const p = sampler(i / N, j / N), v = a.at(p); for (const kk in v) { if (!Number.isFinite(v[kk])) return Infinity; m = Math.max(m, Math.abs(v[kk])); } } return m; };
  for (const p of extra || []) { const v = a.at(p); for (const kk in v) if (!Number.isFinite(v[kk])) return { ok: false, reason: 'koefisien tidak terdefinisi di (' + p.map(z => z.toFixed(2)).join(', ') + ')' }; }
  const m1 = maxOn(24), m2 = maxOn(96);
  if (!Number.isFinite(m1) || !Number.isFinite(m2)) return { ok: false, reason: 'koefisien tidak terdefinisi di dalam daerah' };
  if (m2 > 2.5 * m1 && m2 > 50) return { ok: false, reason: 'koefisien membesar tanpa batas saat grid diperhalus (dugaan singularitas di dalam daerah)' };
  return { ok: true, reason: '' };
}
/* Green/Stokes di bidang: ∮_{∂D} α = ∬_D dα */
function green(a, region, sing) {
  const R = region, lhs = R.boundary.reduce((s, c) => s + lineInt(a, c), 0), da = d(a), rhs = surfInt(da, R.interior);
  let hyp = { ok: true, reason: '' };
  const inside = (sing || []).filter(R.contains);
  if (inside.length) hyp = { ok: false, reason: 'α tidak mulus di (' + inside[0].map(v => v.toFixed(2)).join(', ') + ') yang berada di dalam D' };
  else hyp = smoothProbe(a, (s, t) => R.interior(s, t).p);
  return { lhs: lhs, rhs: rhs, diff: Math.abs(lhs - rhs), hyp: hyp };
}
/* FTC: ∫_γ df = f(B) − f(A) */
function ftc(f0, curve) {
  const df = d(f0), lhs = lineInt(df, curve), A = curve(0).p, B = curve(1).p, rhs = f0.at(B)[''] - f0.at(A)[''];
  return { lhs: lhs, rhs: rhs, diff: Math.abs(lhs - rhs), hyp: smoothProbe(f0, (s, t) => curve(s).p) };
}
/* Stokes di ℝ³: setengah bola atas berjari-jari r dengan normal keluar; batas = ekuator berlawanan arah jarum jam dilihat dari atas */
function stokesHemisphere(a, r) {
  r = r || 1;
  const S = (s, t) => { const th = s * Math.PI / 2, ph = TAU * t, st = Math.sin(th), ct = Math.cos(th), cp = Math.cos(ph), sp = Math.sin(ph);
    return { p: [r * st * cp, r * st * sp, r * ct], ps: [r * ct * cp * Math.PI / 2, r * ct * sp * Math.PI / 2, -r * st * Math.PI / 2], pt: [-r * st * sp * TAU, r * st * cp * TAU, 0] }; };
  const C = t => ({ p: [r * Math.cos(TAU * t), r * Math.sin(TAU * t), 0], dp: [-r * TAU * Math.sin(TAU * t), r * TAU * Math.cos(TAU * t), 0] });
  const lhs = lineInt(a, C), rhs = surfInt(d(a), S);
  return { lhs: lhs, rhs: rhs, diff: Math.abs(lhs - rhs), hyp: smoothProbe(a, (s, t) => S(s, t).p) };
}
/* divergensi: ∯_{∂B} ⋆F♭ = ∭_B d⋆F♭ = ∭ div F dV, bola berjari-jari r */
function divergenceBall(F2, r) {
  r = r || 1;
  const S = (s, t) => { const th = s * Math.PI, ph = TAU * t, st = Math.sin(th), ct = Math.cos(th), cp = Math.cos(ph), sp = Math.sin(ph);
    return { p: [r * st * cp, r * st * sp, r * ct], ps: [r * ct * cp * Math.PI, r * ct * sp * Math.PI, -r * st * Math.PI], pt: [-r * st * sp * TAU, r * st * cp * TAU, 0] }; };
  const V = (q, s, t) => { const rr = q * r, th = s * Math.PI, ph = TAU * t, st = Math.sin(th), ct = Math.cos(th), cp = Math.cos(ph), sp = Math.sin(ph);
    return { p: [rr * st * cp, rr * st * sp, rr * ct], J: [[r * st * cp, rr * ct * cp * Math.PI, -rr * st * sp * TAU], [r * st * sp, rr * ct * sp * Math.PI, rr * st * cp * TAU], [r * ct, -rr * st * Math.PI, 0]] }; };
  const lhs = surfInt(F2, S), rhs = volInt(d(F2), V);
  return { lhs: lhs, rhs: rhs, diff: Math.abs(lhs - rhs), hyp: smoothProbe(F2, (s, t) => V(Math.max(s, 1e-9), t, 0.37).p, [[0, 0, 0]]) };
}

Object.assign(DG, { combos: combos, fkey: key, unkey: unkey, sortSign: sortSign, basisName: basisName, form: form, mkForm: mkForm, numForm: numForm, wedge: wedge, wedgeVals: wedgeVals,
  d: d, dAt: dAt, ddAt: ddAt, dNumAt: dNumAt, partials: partials, evalOn: evalOn, interiorVals: interiorVals, hodgeVals: hodgeVals, map: map, pullbackAt: pullbackAt, pullback: pullback,
  lineInt: lineInt, surfInt: surfInt, volInt: volInt, REGION: REGION, smoothProbe: smoothProbe, green: green, ftc: ftc, stokesHemisphere: stokesHemisphere, divergenceBall: divergenceBall });
if (typeof module === 'object' && module.exports) module.exports = DG;
})(typeof globalThis !== 'undefined' ? globalThis : this);
