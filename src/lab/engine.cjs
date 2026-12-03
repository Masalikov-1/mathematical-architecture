/* MX: mesin transformasi dan invarian untuk The Universal Invariance Laboratory.
   Murni (tanpa DOM): dipakai lab.html dan diuji dengan `node --test`.
   Konvensi: matriks = larik baris; titik di ℝⁿ ditulis homogen (x, 1); transformasi = matriks (n+1)×(n+1). */
(function (root) {
'use strict';
const TOL = 1e-9;

/* ---------- aljabar linear dasar ---------- */
const eye = n => Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)));
const clone = A => A.map(r => r.slice());
const maxAbs = A => A.reduce((m, r) => Math.max(m, ...r.map(Math.abs)), 0);
function mul(A, B) {
  const n = A.length, k = B.length, m = B[0].length;
  if (A[0].length !== k) throw new Error('dimensi tidak cocok: ' + A[0].length + ' ≠ ' + k);
  const C = [];
  for (let i = 0; i < n; i++) { const r = new Array(m).fill(0); for (let t = 0; t < k; t++) { const a = A[i][t]; if (a !== 0) for (let j = 0; j < m; j++) r[j] += a * B[t][j]; } C.push(r); }
  return C;
}
const mv = (A, v) => { if (A[0].length !== v.length) throw new Error('dimensi tidak cocok'); return A.map(r => r.reduce((s, a, j) => s + a * v[j], 0)); };
const tr = A => A[0].map((_, j) => A.map(r => r[j]));
const add = (A, B) => A.map((r, i) => r.map((v, j) => v + B[i][j]));
const sub = (A, B) => A.map((r, i) => r.map((v, j) => v - B[i][j]));
const scal = (A, s) => A.map(r => r.map(v => v * s));
const frob = A => Math.sqrt(A.reduce((s, r) => s + r.reduce((u, v) => u + v * v, 0), 0));
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
const norm = a => Math.sqrt(dot(a, a));
const vsub = (a, b) => a.map((v, i) => v - b[i]);
const vadd = (a, b) => a.map((v, i) => v + b[i]);
const vscale = (a, s) => a.map(v => v * s);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
function det(A) {
  const n = A.length; if (n !== A[0].length) throw new Error('det: matriks tidak persegi');
  const M = clone(A); let d = 1;
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    if (M[p][c] === 0) return 0;
    if (p !== c) { const t = M[p]; M[p] = M[c]; M[c] = t; d = -d; }
    d *= M[c][c];
    for (let r = c + 1; r < n; r++) { const f = M[r][c] / M[c][c]; for (let k = c; k < n; k++) M[r][k] -= f * M[c][k]; }
  }
  return d;
}
/* rank dengan toleransi relatif terhadap skala matriks */
function rank(A, tol) {
  const M = clone(A), n = M.length, m = M[0].length; const s = maxAbs(A); if (s === 0) return 0;
  const t = (tol || 1e-10) * s * Math.max(n, m); let r = 0;
  for (let c = 0; c < m && r < n; c++) {
    let p = r; for (let i = r + 1; i < n; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i;
    if (Math.abs(M[p][c]) <= t) continue;
    const tmp = M[p]; M[p] = M[r]; M[r] = tmp;
    for (let i = r + 1; i < n; i++) { const f = M[i][c] / M[r][c]; for (let k = c; k < m; k++) M[i][k] -= f * M[r][k]; }
    r++;
  }
  return r;
}
const isSingular = (A, tol) => rank(A, tol) < A.length;
function inv(A, tol) {
  const n = A.length; if (isSingular(A, tol)) return null;
  const I = eye(n); const M = A.map((r, i) => r.concat(I[i]));
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r;
    const t = M[p]; M[p] = M[c]; M[c] = t; const pv = M[c][c];
    for (let k = 0; k < 2 * n; k++) M[c][k] /= pv;
    for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c]; if (f !== 0) for (let k = 0; k < 2 * n; k++) M[r][k] -= f * M[c][k]; }
  }
  return M.map(r => r.slice(n));
}
function kron(A, B) {
  const p = A.length, q = A[0].length, r = B.length, s = B[0].length; const K = [];
  for (let i = 0; i < p * r; i++) { const row = []; for (let j = 0; j < q * s; j++) row.push(A[Math.floor(i / r)][Math.floor(j / s)] * B[i % r][j % s]); K.push(row); }
  return K;
}
const vecRows = A => A.reduce((v, r) => v.concat(r), []); /* vec baris: (A₁₁, A₁₂, …) */
const close = (a, b, tol) => Math.abs(a - b) <= (tol || TOL) * Math.max(1, Math.abs(a), Math.abs(b));
function matClose(A, B, tol) { const s = Math.max(1, maxAbs(A), maxAbs(B)); for (let i = 0; i < A.length; i++) for (let j = 0; j < A[0].length; j++) if (Math.abs(A[i][j] - B[i][j]) > (tol || TOL) * s) return false; return true; }
/* nilai eigen matriks simetris (Jacobi) */
function symEig(S) {
  const n = S.length, A = clone(S);
  for (let sweep = 0; sweep < 60; sweep++) {
    let off = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) off += A[i][j] * A[i][j];
    if (off < 1e-26 * Math.max(1, frob(S) ** 2)) break;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
      if (Math.abs(A[p][q]) < 1e-300) continue;
      const th = (A[q][q] - A[p][p]) / (2 * A[p][q]); const t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1));
      const c = 1 / Math.sqrt(t * t + 1), s = t * c;
      for (let k = 0; k < n; k++) { const akp = A[k][p], akq = A[k][q]; A[k][p] = c * akp - s * akq; A[k][q] = s * akp + c * akq; }
      for (let k = 0; k < n; k++) { const apk = A[p][k], aqk = A[q][k]; A[p][k] = c * apk - s * aqk; A[q][k] = s * apk + c * aqk; }
    }
  }
  return A.map((r, i) => r[i]).sort((a, b) => b - a);
}
/* signatur (p, q, nol) dengan toleransi relatif */
function signature(S, tol) { const ev = symEig(S); const s = Math.max(...ev.map(Math.abs)) || 1; const t = (tol || 1e-9) * s; return { p: ev.filter(x => x > t).length, q: ev.filter(x => x < -t).length, z: ev.filter(x => Math.abs(x) <= t).length, ev: ev }; }

/* ---------- koordinat homogen ---------- */
const toH = p => p.concat([1]);
function fromH(v, tol) {
  const n = v.length - 1, w = v[n]; const s = Math.max(Math.abs(w), ...v.slice(0, n).map(Math.abs));
  if (s === 0) return { bad: true, h: v };
  if (Math.abs(w) <= (tol || 1e-12) * s) return { inf: true, dir: v.slice(0, n), h: v };
  return { inf: false, p: v.slice(0, n).map(x => x / w), h: v };
}
const applyH = (M, p) => fromH(mv(M, toH(p)));
/* A ≈ λB untuk suatu λ ≠ 0 (kesetaraan proyektif) */
function projEqual(A, B, tol) {
  let bi = 0, bj = 0, bm = 0; B.forEach((r, i) => r.forEach((v, j) => { if (Math.abs(v) > bm) { bm = Math.abs(v); bi = i; bj = j; } }));
  if (bm === 0) return false; const lam = A[bi][bj] / B[bi][bj]; if (lam === 0 || !isFinite(lam)) return false;
  return matClose(A, scal(B, lam), tol || 1e-9);
}
/* wakil normal: H[n][n] = 1 bila tak nol; bila nol, norma Frobenius 1 dengan entri tak nol pertama positif */
function projNormalize(H) {
  const n = H.length - 1, s = maxAbs(H), h = H[n][n];
  if (Math.abs(h) > 1e-12 * s) return scal(H, 1 / h);
  const f = frob(H); let sg = 1; outer: for (const r of H) for (const v of r) if (Math.abs(v) > 1e-12 * s) { sg = Math.sign(v); break outer; }
  return scal(H, sg / f);
}

/* ---------- rotasi, kuaternion, SU(2) ---------- */
const qmul = (a, b) => [a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3], a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2], a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1], a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]];
const qconj = q => [q[0], -q[1], -q[2], -q[3]];
const qnorm = q => Math.sqrt(q[0] * q[0] + q[1] * q[1] + q[2] * q[2] + q[3] * q[3]);
function qnormalize(q) { const n = qnorm(q); if (!(n > 1e-12)) return { ok: false, norm: n, why: '|q| = 0: kuaternion nol tidak dapat dinormalkan dan tidak mewakili rotasi' }; return { ok: true, norm: n, q: q.map(x => x / n) }; }
function qrot(q, v) { const r = qmul(qmul(q, [0, v[0], v[1], v[2]]), qconj(q)); return [r[1], r[2], r[3]]; }
function q2R(q) { const [w, x, y, z] = q; return [[1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y)], [2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x)], [2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)]]; }
function R2q(R) {
  const t = R[0][0] + R[1][1] + R[2][2]; let w, x, y, z, s;
  if (t > 0) { s = Math.sqrt(t + 1) * 2; w = s / 4; x = (R[2][1] - R[1][2]) / s; y = (R[0][2] - R[2][0]) / s; z = (R[1][0] - R[0][1]) / s; }
  else if (R[0][0] > R[1][1] && R[0][0] > R[2][2]) { s = Math.sqrt(1 + R[0][0] - R[1][1] - R[2][2]) * 2; w = (R[2][1] - R[1][2]) / s; x = s / 4; y = (R[0][1] + R[1][0]) / s; z = (R[0][2] + R[2][0]) / s; }
  else if (R[1][1] > R[2][2]) { s = Math.sqrt(1 + R[1][1] - R[0][0] - R[2][2]) * 2; w = (R[0][2] - R[2][0]) / s; x = (R[0][1] + R[1][0]) / s; y = s / 4; z = (R[1][2] + R[2][1]) / s; }
  else { s = Math.sqrt(1 + R[2][2] - R[0][0] - R[1][1]) * 2; w = (R[1][0] - R[0][1]) / s; x = (R[0][2] + R[2][0]) / s; y = (R[1][2] + R[2][1]) / s; z = s / 4; }
  const q = [w, x, y, z]; return w < 0 ? q.map(v => -v) : q;
}
function axisAngleR(n, th) { const l = norm(n); if (!(l > 1e-12)) return eye(3); const [x, y, z] = n.map(v => v / l); const c = Math.cos(th), s = Math.sin(th), C = 1 - c; return [[c + x * x * C, x * y * C - z * s, x * z * C + y * s], [y * x * C + z * s, c + y * y * C, y * z * C - x * s], [z * x * C - y * s, z * y * C + x * s, c + z * z * C]]; }
const axisAngleQ = (n, th) => { const l = norm(n) || 1; const s = Math.sin(th / 2) / l; return [Math.cos(th / 2), n[0] * s, n[1] * s, n[2] * s]; };
const Rx = a => [[1, 0, 0], [0, Math.cos(a), -Math.sin(a)], [0, Math.sin(a), Math.cos(a)]];
const Ry = a => [[Math.cos(a), 0, Math.sin(a)], [0, 1, 0], [-Math.sin(a), 0, Math.cos(a)]];
const Rz = a => [[Math.cos(a), -Math.sin(a), 0], [Math.sin(a), Math.cos(a), 0], [0, 0, 1]];
const eulerZYX = (ps, th, ph) => mul(mul(Rz(ps), Ry(th)), Rx(ph));
function R2euler(R) {
  const sp = Math.max(-1, Math.min(1, -R[2][0])); const th = Math.asin(sp); let ps, ph; const lock = Math.abs(Math.cos(th)) < 1e-7;
  if (lock) { ph = 0; ps = Math.atan2(-R[0][1], R[1][1]); } else { ps = Math.atan2(R[1][0], R[0][0]); ph = Math.atan2(R[2][1], R[2][2]); }
  return { psi: ps, theta: th, phi: ph, gimbal: lock };
}
function q2axisAngle(q) { let w = q[0], v = q.slice(1); if (w < 0) { w = -w; v = v.map(x => -x); } const s = norm(v); if (s < 1e-12) return { n: [0, 0, 1], th: 0 }; return { n: v.map(x => x / s), th: 2 * Math.atan2(s, w) }; }
const isRotation = (R, tol) => matClose(mul(tr(R), R), eye(R.length), tol || 1e-9) && close(det(R), 1, tol || 1e-9);
/* bilangan kompleks [re, im] dan SU(2) */
const cm = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const cadd = (a, b) => [a[0] + b[0], a[1] + b[1]];
const cconj = a => [a[0], -a[1]];
/* U = w·I − i(xσ₁ + yσ₂ + zσ₃) untuk q = (w, x, y, z) */
const q2U = q => { const [w, x, y, z] = q; return [[[w, -z], [-y, -x]], [[y, -x], [w, z]]]; };
const cmatMul = (A, B) => A.map((r, i) => B[0].map((_, j) => r.reduce((s, a, k) => cadd(s, cm(a, B[k][j])), [0, 0])));
const cdag = A => A[0].map((_, j) => A.map(r => cconj(r[j])));
/* vektor x ↦ x·σ, dan kebalikannya */
const vecToSigma = x => [[[x[2], 0], [x[0], -x[1]]], [[x[0], x[1]], [-x[2], 0]]];
const sigmaToVec = X => [X[1][0][0], X[1][0][1], X[0][0][0]];
const su2Act = (U, x) => sigmaToVec(cmatMul(cmatMul(U, vecToSigma(x)), cdag(U)));

/* ---------- katalog grup ---------- */
const DEG = Math.PI / 180;
const R2 = t => [[Math.cos(t), -Math.sin(t)], [Math.sin(t), Math.cos(t)]];
const hom = (A, b) => { const n = A.length; const M = A.map((r, i) => r.concat([b[i]])); M.push(new Array(n).fill(0).concat([1])); return M; };
const F2 = [[1, 0], [0, -1]], F3 = [[1, 0, 0], [0, 1, 0], [0, 0, -1]];
const ROT = { k: 'rot', type: 'rotation' };
function rotFrom(p) {
  /* p.rmode: 'aa' | 'eu' | 'q'. Mengembalikan {ok, R, q, note} */
  if (p.rmode === 'eu') { const R = eulerZYX(p.ya * DEG, p.pi * DEG, p.ro * DEG); return { ok: true, R: R, q: R2q(R) }; }
  if (p.rmode === 'q') { const n = qnormalize([p.qw, p.qx, p.qy, p.qz]); if (!n.ok) return { ok: false, why: n.why }; return { ok: true, R: q2R(n.q), q: n.q, qraw: [p.qw, p.qx, p.qy, p.qz], qnorm: n.norm }; }
  const az = p.az * DEG, el = p.el * DEG; const n = [Math.cos(el) * Math.cos(az), Math.cos(el) * Math.sin(az), Math.sin(el)];
  return { ok: true, R: axisAngleR(n, p.th * DEG), q: axisAngleQ(n, p.th * DEG), axis: n };
}
const P = (k, label, min, max, step, def, unit) => ({ k: k, label: label, min: min, max: max, step: step, def: def, unit: unit || '' });
const B = (k, label, def) => ({ k: k, label: label, type: 'bool', def: !!def });
const MAT = (k, rows, cols, def, label) => ({ k: k, type: 'matrix', rows: rows, cols: cols, def: def, label: label });
function matrixCheck(A, gname) { if (isSingular(A)) return { ok: false, why: 'det = ' + fmt(det(A), 6) + ': matriks singular, bukan unsur ' + gname + '. Transformasi tidak diterapkan.' }; return null; }
const fmt = (v, d) => (Math.abs(v) < 0.5 * Math.pow(10, -(d || 3)) ? 0 : v).toFixed(d || 3);
const G = {};
function grp(o) { G[o.id] = o; }
/* 2D */
grp({ id: 'GL2', dim: 2, name: 'GL(2,ℝ)', family: 'linear', params: [MAT('A', 2, 2, [[1.2, 0.5], [-0.3, 0.8]], 'A')], build: p => { const A = p.A; const e = matrixCheck(A, 'GL(2,ℝ)'); return e || { ok: true, M: hom(A, [0, 0]) }; }, repr: 'matriks 2×2 invertibel, bertindak linear pada ℝ² (titik asal tetap); di sini ditulis sebagai blok matriks homogen 3×3' });
grp({ id: 'SL2', dim: 2, name: 'SL(2,ℝ)', family: 'linear', params: [P('th', 'rotasi θ', -180, 180, 1, 20, '°'), P('s', 'regangan s', 0.3, 3, 0.01, 1.6), P('k', 'shear k', -2, 2, 0.01, 0.5)], build: p => ({ ok: true, M: hom(mul(mul(R2(p.th * DEG), [[p.s, 0], [0, 1 / p.s]]), [[1, p.k], [0, 1]]), [0, 0]) }), repr: 'parameterisasi Iwasawa SL(2,ℝ) = K·A·N: R(θ)·diag(s, 1/s)·[[1, k], [0, 1]], mencakup seluruh grup dan selalu det = 1' });
grp({ id: 'E2', dim: 2, name: 'E(2)', family: 'affine', params: [P('th', 'rotasi θ', -180, 180, 1, 35, '°'), B('refl', 'cerminkan (det −1)', false), P('tx', 'translasi x', -1.5, 1.5, 0.01, 0.3), P('ty', 'translasi y', -1.5, 1.5, 0.01, 0.1)], build: p => ({ ok: true, M: hom(p.refl ? mul(R2(p.th * DEG), F2) : R2(p.th * DEG), [p.tx, p.ty]) }), repr: 'x ↦ Ax + b dengan A ∈ O(2); pencerminan = R(θ)·diag(1, −1)' });
grp({ id: 'SE2', dim: 2, name: 'SE(2)', family: 'affine', params: [P('th', 'rotasi θ', -180, 180, 1, 35, '°'), P('tx', 'translasi x', -1.5, 1.5, 0.01, 0.3), P('ty', 'translasi y', -1.5, 1.5, 0.01, 0.1)], build: p => ({ ok: true, M: hom(R2(p.th * DEG), [p.tx, p.ty]) }), repr: 'x ↦ R(θ)x + b, gerak tegar yang mempertahankan orientasi' });
grp({ id: 'Sim2', dim: 2, name: 'Sim(2)', family: 'affine', params: [P('s', 'skala s', 0.2, 2.5, 0.01, 1.4), P('th', 'rotasi θ', -180, 180, 1, 25, '°'), B('refl', 'cerminkan', false), P('tx', 'translasi x', -1.5, 1.5, 0.01, 0.2), P('ty', 'translasi y', -1.5, 1.5, 0.01, -0.1)], build: p => ({ ok: true, M: hom(scal(p.refl ? mul(R2(p.th * DEG), F2) : R2(p.th * DEG), p.s), [p.tx, p.ty]) }), repr: 'x ↦ sQx + b dengan s > 0, Q ∈ O(2)' });
grp({ id: 'Aff2', dim: 2, name: 'Aff(2)', family: 'affine', params: [MAT('Ab', 2, 3, [[1.1, 0.6, 0.2], [-0.2, 0.7, 0.1]], '[A | b]')], build: p => { const A = p.Ab.map(r => r.slice(0, 2)); const e = matrixCheck(A, 'Aff(2)'); return e || { ok: true, M: hom(A, p.Ab.map(r => r[2])) }; }, repr: 'x ↦ Ax + b dengan det A ≠ 0; matriks homogen [[A, b], [0, 1]]' });
grp({ id: 'PGL3', dim: 2, name: 'PGL(3,ℝ)', family: 'projective', params: [MAT('H', 3, 3, [[1, 0.3, 0.1], [0.1, 0.9, 0], [0.35, -0.25, 1]], 'H')], build: p => { const e = matrixCheck(p.H, 'PGL(3,ℝ)'); return e || { ok: true, M: p.H }; }, repr: 'kelas [H] dengan H ∈ GL(3,ℝ) dan H ~ λH (λ ≠ 0), bertindak pada ℝP²; yang ditampilkan adalah satu wakil H' });
/* 3D */
const rotParams = [{ k: 'rmode', type: 'rmode', def: 'aa' }, P('az', 'azimut sumbu', 0, 360, 1, 40, '°'), P('el', 'elevasi sumbu', -90, 90, 1, 30, '°'), P('th', 'sudut θ', -360, 360, 1, 70, '°'), P('ya', 'yaw ψ (z)', -180, 180, 1, 30, '°'), P('pi', 'pitch θ (y)', -90, 90, 1, 20, '°'), P('ro', 'roll φ (x)', -180, 180, 1, 10, '°'), P('qw', 'q.w', -1, 1, 0.01, 0.9), P('qx', 'q.x', -1, 1, 0.01, 0.2), P('qy', 'q.y', -1, 1, 0.01, 0.3), P('qz', 'q.z', -1, 1, 0.01, 0.1)];
const T3 = [P('tx', 'translasi x', -1.5, 1.5, 0.01, 0.3), P('ty', 'translasi y', -1.5, 1.5, 0.01, 0), P('tz', 'translasi z', -1.5, 1.5, 0.01, 0.2)];
function rotBuild(p, extra) { const r = rotFrom(p); if (!r.ok) return { ok: false, why: r.why }; let A = r.R; if (extra && extra.refl) A = mul(A, F3); if (extra && extra.s) A = scal(A, extra.s); return { ok: true, M: hom(A, extra && extra.t ? extra.t : [0, 0, 0]), rot: r }; }
grp({ id: 'GL3', dim: 3, name: 'GL(3,ℝ)', family: 'linear', params: [MAT('A', 3, 3, [[1.2, 0.3, 0], [0, 0.8, 0.4], [0.2, 0, 1.1]], 'A')], build: p => { const e = matrixCheck(p.A, 'GL(3,ℝ)'); return e || { ok: true, M: hom(p.A, [0, 0, 0]) }; }, repr: 'matriks 3×3 invertibel bertindak linear pada ℝ³' });
grp({ id: 'SL3', dim: 3, name: 'SL(3,ℝ)', family: 'linear', params: [MAT('A', 3, 3, [[1.25, 0.3, 0], [0, 0.8, 0.4], [0, 0, 1]], 'A (harus det = 1)')], build: p => { const d = det(p.A); if (isSingular(p.A)) return { ok: false, why: 'det = 0: singular, bukan unsur SL(3,ℝ). Transformasi tidak diterapkan.' }; if (!close(d, 1, 1e-9)) return { ok: false, why: 'det A = ' + fmt(d, 6) + ' ≠ 1: bukan unsur SL(3,ℝ). Transformasi tidak diterapkan. Pakai tombol “skalakan ke det 1” bila ingin A/∛(det A).', fixable: true }; return { ok: true, M: hom(p.A, [0, 0, 0]) }; }, repr: 'matriks 3×3 dengan det = 1 tepat (toleransi 10⁻⁹); masukan lain ditolak, tidak diganti diam-diam' });
grp({ id: 'O3', dim: 3, name: 'O(3)', family: 'linear', params: rotParams.concat([B('refl', 'cerminkan bidang z = 0 (det −1)', false)]), build: p => rotBuild(p, { refl: p.refl }), repr: 'A ∈ O(3): rotasi R, atau R·diag(1, 1, −1) bila dicerminkan' });
grp({ id: 'SO3', dim: 3, name: 'SO(3)', family: 'linear', params: rotParams, build: p => rotBuild(p), repr: 'rotasi R ∈ SO(3), dari sumbu-sudut, sudut Euler ZYX, atau kuaternion satuan' });
grp({ id: 'E3', dim: 3, name: 'E(3)', family: 'affine', params: rotParams.concat([B('refl', 'cerminkan (det −1)', false)]).concat(T3), build: p => rotBuild(p, { refl: p.refl, t: [p.tx, p.ty, p.tz] }), repr: 'x ↦ Ax + b dengan A ∈ O(3)' });
grp({ id: 'SE3', dim: 3, name: 'SE(3)', family: 'affine', params: rotParams.concat(T3), build: p => rotBuild(p, { t: [p.tx, p.ty, p.tz] }), repr: 'x ↦ Rx + b, gerak tegar (pose robot dan kamera)' });
grp({ id: 'Sim3', dim: 3, name: 'Sim(3)', family: 'affine', params: [P('s', 'skala s', 0.2, 2.5, 0.01, 1.3)].concat(rotParams).concat([B('refl', 'cerminkan', false)]).concat(T3), build: p => rotBuild(p, { s: p.s, refl: p.refl, t: [p.tx, p.ty, p.tz] }), repr: 'x ↦ sQx + b dengan s > 0, Q ∈ O(3)' });
grp({ id: 'Aff3', dim: 3, name: 'Aff(3)', family: 'affine', params: [MAT('Ab', 3, 4, [[1.1, 0.4, 0, 0.2], [0, 0.9, 0.3, 0], [0.2, 0, 0.8, 0.1]], '[A | b]')], build: p => { const A = p.Ab.map(r => r.slice(0, 3)); const e = matrixCheck(A, 'Aff(3)'); return e || { ok: true, M: hom(A, p.Ab.map(r => r[3])) }; }, repr: 'x ↦ Ax + b dengan det A ≠ 0' });
const GROUPS2 = ['GL2', 'SL2', 'E2', 'SE2', 'Sim2', 'Aff2', 'PGL3'];
const GROUPS3 = ['GL3', 'SL3', 'O3', 'SO3', 'E3', 'SE3', 'Sim3', 'Aff3'];
function defaults(id) { const o = {}; G[id].params.forEach(p => { o[p.k] = p.type === 'matrix' ? p.def.map(r => r.slice()) : p.def; }); return o; }
function build(id, p) { const g = G[id]; if (!g) return { ok: false, why: 'grup tidak dikenal' }; for (const s of g.params) if (s.type === 'matrix') { for (const r of p[s.k]) for (const v of r) if (!isFinite(v)) return { ok: false, why: 'entri matriks bukan bilangan' }; } return g.build(p); }

/* ---------- klasifikasi keanggotaan sebuah matriks homogen ---------- */
function classify(M, n) {
  const out = { n: n, invertible: false, affine: false, linear: false, groups: [] };
  if (!M || M.length !== n + 1 || M.some(r => r.length !== n + 1 || r.some(v => !isFinite(v)))) { out.why = 'bukan matriks (n+1)×(n+1) yang valid'; return out; }
  if (isSingular(M)) { out.why = 'det = 0: tidak invertibel'; return out; }
  out.invertible = true; const s = maxAbs(M), last = M[n];
  out.affine = last.slice(0, n).every(v => Math.abs(v) <= 1e-12 * s) && Math.abs(last[n]) > 1e-12 * s;
  if (n === 2) out.groups.push('PGL3');
  if (out.affine) {
    const Mn = scal(M, 1 / last[n]); const A = Mn.slice(0, n).map(r => r.slice(0, n)), b = Mn.slice(0, n).map(r => r[n]);
    out.A = A; out.b = b; out.detA = det(A); out.linear = b.every(v => Math.abs(v) <= 1e-12 * Math.max(1, maxAbs(A)));
    const AtA = mul(tr(A), A); const lam2 = AtA.reduce((t, r, i) => t + r[i], 0) / n;
    out.similarity = matClose(AtA, scal(eye(n), lam2), 1e-9); out.scale = Math.sqrt(lam2);
    out.orthogonal = out.similarity && close(lam2, 1, 1e-9);
    const pos = out.detA > 0, unit = close(out.detA, 1, 1e-9);
    if (n === 2) { out.groups.push('Aff2'); if (out.linear) out.groups.push('GL2'); if (out.linear && unit) out.groups.push('SL2'); if (out.similarity) out.groups.push('Sim2'); if (out.orthogonal) out.groups.push('E2'); if (out.orthogonal && pos) out.groups.push('SE2'); }
    else { out.groups.push('Aff3'); if (out.linear) out.groups.push('GL3'); if (out.linear && unit) out.groups.push('SL3'); if (out.similarity) out.groups.push('Sim3'); if (out.orthogonal) out.groups.push('E3'); if (out.orthogonal && pos) out.groups.push('SE3'); if (out.orthogonal && out.linear) out.groups.push('O3'); if (out.orthogonal && out.linear && pos) out.groups.push('SO3'); }
  }
  return out;
}

/* ---------- teorema: sifat yang dipertahankan setiap grup ---------- */
const AFF2 = ['E2', 'SE2', 'Sim2', 'SL2', 'GL2', 'Aff2'], ALL2 = AFF2.concat(['PGL3']);
const ALL3 = ['GL3', 'SL3', 'O3', 'SO3', 'E3', 'SE3', 'Sim3', 'Aff3'];
const PRESERVE = {
  dist: ['E2', 'SE2', 'O3', 'SO3', 'E3', 'SE3'], dot: ['E2', 'SE2', 'O3', 'SO3', 'E3', 'SE3'],
  angle: ['E2', 'SE2', 'Sim2', 'O3', 'SO3', 'E3', 'SE3', 'Sim3'], lenRatio: ['E2', 'SE2', 'Sim2', 'O3', 'SO3', 'E3', 'SE3', 'Sim3'], shape: ['E2', 'SE2', 'Sim2', 'O3', 'SO3', 'E3', 'SE3', 'Sim3'], circle: ['E2', 'SE2', 'Sim2', 'O3', 'SO3', 'E3', 'SE3', 'Sim3'],
  area: ['E2', 'SE2', 'SL2'], sarea: ['SE2', 'SL2'], vol: ['O3', 'SO3', 'E3', 'SE3', 'SL3'], svol: ['SO3', 'SE3', 'SL3'],
  orient: ['SE2', 'SL2', 'SO3', 'SE3', 'SL3'], detV: ['SE2', 'SL2', 'SO3', 'SE3', 'SL3'],
  areaRatio: AFF2.concat(ALL3), parallel: AFF2.concat(ALL3), segRatio: AFF2.concat(ALL3), affComb: AFF2.concat(ALL3), conicAffType: AFF2.concat(ALL3), coplanar: ALL3,
  rank: AFF2.concat(ALL3), kerDim: AFF2.concat(ALL3),
  collinear: ALL2.concat(ALL3), incidence: ALL2, concurrent: ALL2, crossRatio: ALL2.concat(ALL3), conicNondeg: ALL2,
  origin: ['GL2', 'SL2', 'GL3', 'SL3', 'O3', 'SO3']
};
const guaranteed = (key, gid) => (PRESERVE[key] || []).indexOf(gid) >= 0;

/* ---------- geometri yang ditransformasikan ---------- */
class Undef extends Error {}
function transformGeo(geo, M, n) {
  /* geo: {P:{nama: koordinat}, V:{nama: vektor}, C:matriks kuadrik (opsional)} → bentuk homogen */
  const out = { P: {}, V: {}, n: n };
  for (const k in geo.P) out.P[k] = mv(M, toH(geo.P[k]));
  const cl = classify(M, n);
  for (const k in geo.V) out.V[k] = cl.affine ? mv(cl.A, geo.V[k]) : null;
  if (geo.C) { const Mi = inv(M); out.C = Mi ? mul(mul(tr(Mi), geo.C), Mi) : null; }
  out.affine = cl.affine; return out;
}
function homGeo(geo, n) { const out = { P: {}, V: {}, n: n, affine: true }; for (const k in geo.P) out.P[k] = toH(geo.P[k]); for (const k in geo.V) out.V[k] = geo.V[k].slice(); if (geo.C) out.C = clone(geo.C); return out; }
function fin(g, k) { const h = g.P[k]; const f = fromH(h); if (f.bad) throw new Undef(k + ' merosot'); if (f.inf) throw new Undef(k + ' terpetakan ke titik di tak hingga (w = 0)'); return f.p; }
function vec(g, k) { if (!g.affine || !g.V[k]) throw new Undef('vektor (perpindahan) hanya terdefinisi untuk transformasi afin'); return g.V[k]; }
const nh = h => h.map(v => v / (norm(h) || 1));
function lineThrough(g, a, b) { return cross(nh(g.P[a]), nh(g.P[b])); }
/* cross-ratio homogen di ℝP² : det[A,C,O]det[B,D,O] / (det[B,C,O]det[A,D,O]) */
function crossRatioH(A, Bq, C, Dq) {
  const pts = [A, Bq, C, Dq].map(nh);
  for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) if (norm(cross(pts[i], pts[j])) < 1e-12) throw new Undef('dua titik berimpit: cross-ratio hanya terdefinisi untuk empat titik berbeda');
  for (const t of [[0, 1, 2], [0, 1, 3], [0, 2, 3], [1, 2, 3]]) if (Math.abs(det(t.map(i => pts[i]))) > 1e-9) throw new Undef('keempat titik tidak segaris');
  const dets = O => [det(tr([pts[0], pts[2], O])), det(tr([pts[1], pts[3], O])), det(tr([pts[1], pts[2], O])), det(tr([pts[0], pts[3], O]))];
  let best = null, bm = -1; [[1, 0, 0], [0, 1, 0], [0, 0, 1], [0.6, 0.8, 0], [0.48, 0.6, 0.64]].forEach(O => { const d = dets(O); const m = Math.min(...d.map(Math.abs)); if (m > bm) { bm = m; best = d; } });
  if (bm < 1e-12) throw new Undef('dua titik berimpit (atau titik O pada garis): cross-ratio tidak terdefinisi');
  return best[0] * best[1] / (best[2] * best[3]);
}
function crossRatio1(a, b, c, d) { const den = (c - b) * (d - a); if (Math.abs(den) < 1e-15) throw new Undef('titik berimpit'); return (c - a) * (d - b) / den; }
function areaT(a, b, c) { return 0.5 * ((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])); }
function ang(a, o, b) { const u = vsub(a, o), v = vsub(b, o); return Math.acos(Math.max(-1, Math.min(1, dot(u, v) / (norm(u) * norm(v))))); }
const vol6 = (a, b, c, d) => det([vsub(b, a), vsub(c, a), vsub(d, a)]) / 6;
function colH(g, ks) { const H = ks.map(k => nh(g.P[k])); let m = 0; for (let i = 0; i < H.length; i++) for (let j = i + 1; j < H.length; j++) for (let l = j + 1; l < H.length; l++) m = Math.max(m, Math.abs(det([H[i], H[j], H[l]]))); return m; }
function col3(g, ks) { const p = ks.map(k => fin(g, k)); let m = 0; for (let i = 1; i < p.length; i++) for (let j = i + 1; j < p.length; j++) { const u = vsub(p[i], p[0]), v = vsub(p[j], p[0]); m = Math.max(m, norm(cross(u, v)) / (norm(u) * norm(v))); } return m; }
function conicInfo(C) {
  if (!C) throw new Undef('kuadrik tidak terdefinisi (matriks singular)');
  const s = signature(C); const nondegReal = s.z === 0 && s.p > 0 && s.q > 0;
  const n = C.length - 1; const Bk = C.slice(0, n).map(r => r.slice(0, n)); const bs = signature(Bk);
  let aff; if (!nondegReal) aff = 'merosot atau tanpa titik riil';
  else if (n === 2) { const d = det(Bk) / (maxAbs(Bk) ** 2 || 1); aff = Math.abs(d) < 1e-9 ? 'parabola' : d > 0 ? 'elips' : 'hiperbola'; }
  else aff = bs.z > 0 ? 'paraboloid/silinder' : (bs.p === 3 || bs.q === 3) ? 'elipsoid' : 'hiperboloid';
  const isCircle = nondegReal && matClose(Bk, scal(eye(n), Bk[0][0]), 1e-9) && Math.abs(Bk[0][0]) > 1e-12 * maxAbs(C);
  return { sig: [Math.max(s.p, s.q), Math.min(s.p, s.q)], nondegReal: nondegReal, aff: aff, isCircle: isCircle };
}

/* ---------- definisi sifat yang diperiksa ----------
   Setiap sifat: {key, label, kind:'num'|'bool'|'class', f(g) → nilai}. Nilai dibandingkan tanpa pembulatan. */
const PROP = {
  dist: (a, b) => ({ key: 'dist', pts: [[a, b]],  label: '|' + a + b + '|', kind: 'num', f: g => norm(vsub(fin(g, b), fin(g, a))) }),
  dot: (o, a, b) => ({ key: 'dot', pts: [[a, o, b]],  label: '(' + a + '−' + o + ')·(' + b + '−' + o + ')', kind: 'num', f: g => dot(vsub(fin(g, a), fin(g, o)), vsub(fin(g, b), fin(g, o))) }),
  angle: (a, o, b) => ({ key: 'angle', pts: [[a, o, b]],  label: '∠' + a + o + b + ' (rad)', kind: 'num', f: g => ang(fin(g, a), fin(g, o), fin(g, b)) }),
  lenRatio: (a, b, c, d) => ({ key: 'lenRatio', pts: [[a, b], [c, d]],  label: '|' + a + b + '| : |' + c + d + '|', kind: 'num', f: g => norm(vsub(fin(g, b), fin(g, a))) / norm(vsub(fin(g, d), fin(g, c))) }),
  area: (a, b, c) => ({ key: 'area', pts: [[a, b, c, a]],  label: 'luas ' + a + b + c, kind: 'num', f: g => Math.abs(areaT(fin(g, a), fin(g, b), fin(g, c))) }),
  sarea: (a, b, c) => ({ key: 'sarea', pts: [[a, b, c, a]],  label: 'luas bertanda ' + a + b + c, kind: 'num', f: g => areaT(fin(g, a), fin(g, b), fin(g, c)) }),
  orient: (a, b, c) => ({ key: 'orient', pts: [[a, b, c, a]],  label: 'orientasi ' + a + b + c, kind: 'class', f: g => { const s = g.n === 2 ? areaT(fin(g, a), fin(g, b), fin(g, c)) : null; return s > 0 ? 'berlawanan jarum jam (+)' : 'searah jarum jam (−)'; } }),
  shape: (a, b, c) => ({ key: 'shape', pts: [[a, b, c, a]],  label: 'bentuk ' + a + b + c + ' (rasio sisi terurut)', kind: 'vec', f: g => { const p = [a, b, c].map(k => fin(g, k)); const s = [norm(vsub(p[1], p[2])), norm(vsub(p[0], p[2])), norm(vsub(p[0], p[1]))].sort((x, y) => x - y); return [s[0] / s[2], s[1] / s[2]]; } }),
  areaRatio: (t1, t2) => ({ key: 'areaRatio', pts: [t1.concat([t1[0]]), t2.concat([t2[0]])],  label: 'luas ' + t1.join('') + ' : luas ' + t2.join(''), kind: 'num', f: g => { const A1 = g.n === 2 ? areaT(...t1.map(k => fin(g, k))) : vol6(...t1.map(k => fin(g, k))); const A2 = g.n === 2 ? areaT(...t2.map(k => fin(g, k))) : vol6(...t2.map(k => fin(g, k))); return A1 / A2; } }),
  collinear: ks => ({ key: 'collinear', pts: [ks],  label: ks.join(', ') + ' segaris', kind: 'bool', f: g => g.n === 2 ? colH(g, ks) < 1e-9 : col3(g, ks) < 1e-9 }),
  parallel: (a, b, c, d) => ({ key: 'parallel', pts: [[a, b], [c, d]],  label: a + b + ' ∥ ' + c + d, kind: 'bool', f: g => { if (g.n === 2) { const l1 = lineThrough(g, a, b), l2 = lineThrough(g, c, d); const x = cross(nh(l1), nh(l2)); return Math.abs(x[2]) <= 1e-9 * norm(x); } const u = vsub(fin(g, b), fin(g, a)), v = vsub(fin(g, d), fin(g, c)); return norm(cross(u, v)) <= 1e-9 * norm(u) * norm(v); } }),
  segRatio: (a, b, c) => ({ key: 'segRatio', pts: [[a, b, c]],  label: a + b + ' : ' + b + c + ' (berarah)', kind: 'num', f: g => { const A = fin(g, a), Bp = fin(g, b), C = fin(g, c); const d = vsub(C, A); return dot(vsub(Bp, A), d) / dot(vsub(C, Bp), d); } }),
  affComb: (ks, w, tgt) => ({ key: 'affComb', pts: [ks, [tgt]],  label: tgt + ' = ' + ks.map((k, i) => (w[i] === 1 ? '' : fmtW(w[i])) + k).join(' + '), kind: 'num', f: g => { const pts = ks.map(k => fin(g, k)); const comb = pts.reduce((s, p, i) => vadd(s, vscale(p, w[i])), pts[0].map(() => 0)); const t = fin(g, tgt); const sc = Math.max(...pts.map(p => norm(vsub(p, pts[0])))) || 1; return norm(vsub(t, comb)) / sc; }, zero: true }),
  incidence: (p, a, b) => ({ key: 'incidence', pts: [[a, b], [p]],  label: p + ' ∈ garis ' + a + b, kind: 'bool', f: g => Math.abs(dot(nh(g.P[p]), nh(lineThrough(g, a, b)))) < 1e-9 }),
  concurrent: (l1, l2, l3) => ({ key: 'concurrent', pts: [l1, l2, l3],  label: 'garis ' + [l1, l2, l3].map(l => l.join('')).join(', ') + ' konkuren', kind: 'bool', f: g => { const L = [l1, l2, l3].map(l => nh(lineThrough(g, l[0], l[1]))); return Math.abs(det(L)) < 1e-9; } }),
  crossRatio: ks => ({ key: 'crossRatio', pts: [ks],  label: '(' + ks[0] + ',' + ks[1] + ';' + ks[2] + ',' + ks[3] + ')', kind: 'num', f: g => crossRatioH(...ks.map(k => g.n === 2 ? g.P[k] : g.P[k])) }),
  conicNondeg: () => ({ key: 'conicNondeg', conic: true, pts: [],  label: 'kelas proyektif konik (signatur)', kind: 'class', f: g => { const c = conicInfo(g.C); return c.nondegReal ? 'tak merosot, signatur (' + c.sig.join(',') + ')' : 'merosot/tanpa titik riil'; } }),
  conicAffType: () => ({ key: 'conicAffType', conic: true, pts: [],  label: 'jenis afin konik', kind: 'class', f: g => conicInfo(g.C).aff }),
  circle: () => ({ key: 'circle', conic: true, pts: [],  label: 'lingkaran tetap lingkaran', kind: 'bool', f: g => conicInfo(g.C).isCircle }),
  rank: ks => ({ key: 'rank', vecs: ks, pts: [],  label: 'rank {' + ks.join(', ') + '}', kind: 'num', f: g => rank(tr(ks.map(k => vec(g, k)))) }),
  kerDim: ks => ({ key: 'kerDim', vecs: ks, pts: [],  label: 'dim ker [' + ks.join(' ') + ']', kind: 'num', f: g => ks.length - rank(tr(ks.map(k => vec(g, k)))) }),
  detV: ks => ({ key: 'detV', vecs: ks, pts: [],  label: 'det[' + ks.join(' ') + ']', kind: 'num', f: g => det(tr(ks.map(k => vec(g, k)))) }),
  origin: () => ({ key: 'origin', pts: [['O']],  label: 'titik asal tetap', kind: 'bool', f: g => { const f = fromH(g.P.O); return !f.inf && norm(f.p) < 1e-9; } }),
  vol: (a, b, c, d) => ({ key: 'vol', pts: [[a, b, c, a], [a, d], [b, d], [c, d]],  label: 'volume ' + a + b + c + d, kind: 'num', f: g => Math.abs(vol6(fin(g, a), fin(g, b), fin(g, c), fin(g, d))) }),
  svol: (a, b, c, d) => ({ key: 'svol', pts: [[a, b, c, a], [a, d], [b, d], [c, d]],  label: 'volume bertanda ' + a + b + c + d, kind: 'num', f: g => vol6(fin(g, a), fin(g, b), fin(g, c), fin(g, d)) }),
  orient3: (a, b, c, d) => ({ key: 'orient', pts: [[a, b, c, a], [a, d], [b, d], [c, d]],  label: 'orientasi ' + a + b + c + d + ' (tangan)', kind: 'class', f: g => vol6(fin(g, a), fin(g, b), fin(g, c), fin(g, d)) > 0 ? 'tangan kanan (+)' : 'tangan kiri (−)' }),
  coplanar: ks => ({ key: 'coplanar', pts: [ks.concat([ks[0]])],  label: ks.join(', ') + ' sebidang', kind: 'bool', f: g => { const p = ks.map(k => fin(g, k)); const u = vsub(p[1], p[0]), v = vsub(p[2], p[0]), w = vsub(p[3], p[0]); return Math.abs(det([u, v, w])) <= 1e-9 * norm(u) * norm(v) * norm(w); } })
};
function fmtW(w) { const f = { 0.5: '½', 0.25: '¼', 0.3333333333333333: '⅓' }[w]; return f || String(+w.toFixed(3)); }

/* ---------- objek 2D dan 3D ---------- */
function linePts(U, V, ts) { return ts.map(t => vadd(U, vscale(vsub(V, U), t))); }
const OBJ2 = {
  points: { label: 'Titik dan vektor', ctrl: { O: [0, 0], A: [-0.55, -0.35], B: [0.75, -0.25], C: [-0.15, 0.7] }, drag: ['A', 'B', 'C'],
    geo: c => ({ P: { O: c.O, A: c.A, B: c.B, C: c.C }, V: { u: vsub(c.B, c.A), v: vsub(c.C, c.A) } }), draw: { pts: ['O', 'A', 'B', 'C'], segs: [['A', 'B'], ['A', 'C']] },
    props: [PROP.dist('A', 'B'), PROP.dot('A', 'B', 'C'), PROP.angle('B', 'A', 'C'), PROP.lenRatio('A', 'B', 'A', 'C'), PROP.sarea('A', 'B', 'C'), PROP.orient('A', 'B', 'C'), PROP.rank(['u', 'v']), PROP.kerDim(['u', 'v']), PROP.detV(['u', 'v']), PROP.origin()] },
  line: { label: 'Garis dan titik segaris', ctrl: { U: [-1.1, -0.55], V: [1.1, 0.45], Q: [0.2, 0.75] }, drag: ['U', 'V', 'Q'],
    geo: c => { const p = linePts(c.U, c.V, [0.05, 0.3, 0.55, 0.95]); return { P: { P1: p[0], P2: p[1], P3: p[2], P4: p[3], Q: c.Q }, V: {} }; }, draw: { pts: ['P1', 'P2', 'P3', 'P4', 'Q'], lines: [['P1', 'P4']], segs: [['Q', 'P2']] },
    props: [PROP.collinear(['P1', 'P2', 'P3', 'P4']), PROP.incidence('P2', 'P1', 'P4'), PROP.segRatio('P1', 'P2', 'P3'), PROP.crossRatio(['P1', 'P2', 'P3', 'P4']), PROP.dist('P1', 'P4'), PROP.dist('Q', 'P2'), PROP.collinear(['P1', 'P2', 'Q'])] },
  tri: { label: 'Segitiga', ctrl: { A: [-0.8, -0.5], B: [0.85, -0.35], C: [0.05, 0.8] }, drag: ['A', 'B', 'C'],
    geo: c => ({ P: { A: c.A, B: c.B, C: c.C, M: vscale(vadd(vadd(c.A, c.B), c.C), 1 / 3), Mab: vscale(vadd(c.A, c.B), 0.5) }, V: {} }), draw: { pts: ['A', 'B', 'C', 'M', 'Mab'], poly: ['A', 'B', 'C'], segs: [['C', 'Mab']] },
    props: [PROP.dist('A', 'B'), PROP.angle('B', 'A', 'C'), PROP.area('A', 'B', 'C'), PROP.sarea('A', 'B', 'C'), PROP.orient('A', 'B', 'C'), PROP.lenRatio('A', 'B', 'B', 'C'), PROP.shape('A', 'B', 'C'), PROP.affComb(['A', 'B', 'C'], [1 / 3, 1 / 3, 1 / 3], 'M'), PROP.areaRatio(['A', 'B', 'M'], ['A', 'B', 'C']), PROP.collinear(['C', 'M', 'Mab'])] },
  quad: { label: 'Jajaran genjang', ctrl: { A: [-0.9, -0.55], B: [0.55, -0.55], D: [-0.45, 0.55] }, drag: ['A', 'B', 'D'],
    geo: c => { const C = vsub(vadd(c.B, c.D), c.A); return { P: { A: c.A, B: c.B, C: C, D: c.D, X: vscale(vadd(c.A, C), 0.5) }, V: {} }; }, draw: { pts: ['A', 'B', 'C', 'D', 'X'], poly: ['A', 'B', 'C', 'D'], segs: [['A', 'C'], ['B', 'D']] },
    props: [PROP.parallel('A', 'B', 'D', 'C'), PROP.parallel('A', 'D', 'B', 'C'), PROP.affComb(['B', 'D'], [0.5, 0.5], 'X'), PROP.areaRatio(['A', 'B', 'C'], ['A', 'C', 'D']), PROP.angle('B', 'A', 'D'), PROP.dist('A', 'B'), PROP.lenRatio('A', 'B', 'A', 'D'), PROP.collinear(['A', 'X', 'C'])] },
  circle: { label: 'Lingkaran', ctrl: { c: [0.1, 0.05], r: [0.75, 0.05] }, drag: ['c', 'r'],
    geo: c => { const R = norm(vsub(c.r, c.c)); const [x0, y0] = c.c; const C = [[1, 0, -x0], [0, 1, -y0], [-x0, -y0, x0 * x0 + y0 * y0 - R * R]]; const P = { c: c.c, r: c.r }; [0.3, 1.6, 2.7, 4.4].forEach((a, i) => { P['K' + (i + 1)] = [x0 + R * Math.cos(a), y0 + R * Math.sin(a)]; }); return { P: P, V: {}, C: C, circle: { c: c.c, R: R } }; }, draw: { pts: ['c', 'K1', 'K2', 'K3', 'K4'], conic: true, segs: [['c', 'r']] },
    props: [PROP.circle(), PROP.conicNondeg(), PROP.conicAffType(), PROP.dist('c', 'K1'), PROP.lenRatio('c', 'K1', 'c', 'K3')] },
  conic: { label: 'Irisan kerucut', ctrl: { c: [0, 0], a: [0.9, 0], b: [0, 0.5] }, drag: ['a', 'b'], kinds: ['elips', 'hiperbola', 'parabola'],
    geo: (c, kind) => { const a = Math.max(0.15, Math.abs(c.a[0])), b = Math.max(0.15, Math.abs(c.b[1])); let C; if (kind === 'hiperbola') C = [[1 / (a * a), 0, 0], [0, -1 / (b * b), 0], [0, 0, -1]]; else if (kind === 'parabola') C = [[1, 0, 0], [0, 0, -b / 2], [0, -b / 2, 0]]; else C = [[1 / (a * a), 0, 0], [0, 1 / (b * b), 0], [0, 0, -1]]; return { P: { a: [a, 0], b: [0, b] }, V: {}, C: C, kind: kind, ab: [a, b] }; }, draw: { conic: true, pts: [] },
    props: [PROP.conicNondeg(), PROP.conicAffType(), PROP.circle()] },
  grid: { label: 'Kisi koordinat', ctrl: { O: [0, 0], e1: [0.5, 0], e2: [0.12, 0.45] }, drag: ['e1', 'e2'],
    geo: c => { const P = {}; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) P['g' + (i + 2) + (j + 2)] = vadd(vscale(c.e1, i), vscale(c.e2, j)); P.O = [0, 0]; P.E1 = c.e1; P.E2 = c.e2; return { P: P, V: { e1: c.e1, e2: c.e2 } }; }, draw: { grid: true, pts: ['O', 'E1', 'E2'] },
    props: [PROP.parallel('g00', 'g04', 'g20', 'g24'), PROP.parallel('g00', 'g40', 'g02', 'g42'), PROP.areaRatio(['g00', 'g10', 'g01'], ['g33', 'g43', 'g34']), PROP.collinear(['g00', 'g11', 'g22', 'g33']), PROP.detV(['e1', 'e2']), PROP.rank(['e1', 'e2']), PROP.crossRatio(['g00', 'g11', 'g22', 'g33']), PROP.origin()] },
  config: { label: 'Konfigurasi insidensi', ctrl: { O: [0.1, 0.15], L1: [-0.9, -0.6], L2: [0.9, -0.5], L3: [0.2, 0.95] }, drag: ['O', 'L1', 'L2', 'L3'],
    geo: c => { const P = { O: c.O, L1: c.L1, L2: c.L2, L3: c.L3 }; P.M1 = vadd(c.O, vscale(vsub(c.O, c.L1), 0.6)); P.M2 = vadd(c.O, vscale(vsub(c.O, c.L2), 0.6)); P.M3 = vadd(c.O, vscale(vsub(c.O, c.L3), 0.6)); P.S1 = vadd(c.L1, vscale(vsub(c.L2, c.L1), 0.35)); P.S2 = vadd(c.L1, vscale(vsub(c.L2, c.L1), 0.7)); return { P: P, V: {} }; }, draw: { pts: ['O', 'L1', 'L2', 'L3', 'S1', 'S2'], lines: [['L1', 'M1'], ['L2', 'M2'], ['L3', 'M3'], ['L1', 'L2']] },
    props: [PROP.concurrent(['L1', 'M1'], ['L2', 'M2'], ['L3', 'M3']), PROP.incidence('O', 'L1', 'M1'), PROP.collinear(['L1', 'S1', 'S2', 'L2']), PROP.crossRatio(['L1', 'S1', 'S2', 'L2']), PROP.parallel('L1', 'L2', 'O', 'L3'), PROP.dist('O', 'L1')] }
};
const OBJ3 = {
  points: { label: 'Titik dan vektor', geo: () => ({ P: { O: [0, 0, 0], A: [0.2, -0.3, 0.1], B: [0.9, 0.1, 0.2], C: [0.1, 0.7, 0.4], D: [0.3, 0.2, 0.9] }, V: { u: [0.7, 0.4, 0.1], v: [-0.1, 1.0, 0.3], w: [0.1, 0.5, 0.8] } }), draw: { pts: ['O', 'A', 'B', 'C'], vecs: ['u', 'v', 'w'] },
    props: [PROP.dist('A', 'B'), PROP.dot('A', 'B', 'C'), PROP.angle('B', 'A', 'C'), PROP.lenRatio('A', 'B', 'A', 'C'), PROP.rank(['u', 'v', 'w']), PROP.kerDim(['u', 'v', 'w']), PROP.detV(['u', 'v', 'w']), PROP.origin()] },
  frame: { label: 'Bingkai koordinat', geo: () => ({ P: { O: [0, 0, 0], X: [1, 0, 0], Y: [0, 1, 0], Z: [0, 0, 1] }, V: { e1: [1, 0, 0], e2: [0, 1, 0], e3: [0, 0, 1] } }), draw: { frame: true, pts: ['O'] },
    props: [PROP.dist('O', 'X'), PROP.angle('X', 'O', 'Y'), PROP.orient3('O', 'X', 'Y', 'Z'), PROP.svol('O', 'X', 'Y', 'Z'), PROP.detV(['e1', 'e2', 'e3']), PROP.origin()] },
  tetra: { label: 'Tetrahedron', geo: () => ({ P: { A: [-0.6, -0.5, -0.3], B: [0.8, -0.4, -0.3], C: [0, 0.8, -0.3], D: [0.05, 0, 0.8], M: [0.0625, -0.025, -0.025], Mab: [0.1, -0.45, -0.3] }, V: {} }), draw: { tetra: ['A', 'B', 'C', 'D'], pts: ['A', 'B', 'C', 'D', 'M'] },
    props: [PROP.dist('A', 'B'), PROP.angle('B', 'A', 'C'), PROP.vol('A', 'B', 'C', 'D'), PROP.svol('A', 'B', 'C', 'D'), PROP.orient3('A', 'B', 'C', 'D'), PROP.shape('A', 'B', 'C'), PROP.affComb(['A', 'B', 'C', 'D'], [0.25, 0.25, 0.25, 0.25], 'M'), PROP.areaRatio(['A', 'B', 'C', 'M'], ['A', 'B', 'C', 'D']), PROP.collinear(['A', 'Mab', 'B'])] },
  cube: { label: 'Kubus (polihedron)', geo: () => { const P = {}; let i = 0; for (const x of [-0.5, 0.5]) for (const y of [-0.5, 0.5]) for (const z of [-0.5, 0.5]) P['V' + (i++)] = [x, y, z]; return { P: P, V: {} }; }, draw: { cube: true, pts: [] },
    props: [PROP.parallel('V0', 'V1', 'V2', 'V3'), PROP.parallel('V0', 'V4', 'V3', 'V7'), PROP.coplanar(['V0', 'V1', 'V3', 'V2']), PROP.areaRatio(['V0', 'V4', 'V2', 'V1'], ['V7', 'V3', 'V5', 'V6']), PROP.dist('V0', 'V1'), PROP.angle('V1', 'V0', 'V2'), PROP.lenRatio('V0', 'V1', 'V0', 'V7')] },
  sphere: { label: 'Bola dan elipsoid', geo: () => ({ P: { c: [0, 0, 0], N: [0, 0, 0.8], E: [0.8, 0, 0] }, V: {}, C: [[1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, -0.64]] }), draw: { sphere: 0.8, pts: ['c', 'N', 'E'] },
    props: [PROP.circle(), PROP.conicAffType(), PROP.dist('c', 'N'), PROP.lenRatio('c', 'N', 'c', 'E')] },
  grid: { label: 'Kisi 3D', geo: () => { const P = {}; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) P['g' + i + j + k] = [(i - 1) * 0.6, (j - 1) * 0.6, (k - 1) * 0.6]; return { P: P, V: { e1: [0.6, 0, 0], e2: [0, 0.6, 0], e3: [0, 0, 0.6] } }; }, draw: { grid3: true, pts: [] },
    props: [PROP.parallel('g000', 'g200', 'g020', 'g220'), PROP.collinear(['g000', 'g111', 'g222']), PROP.coplanar(['g000', 'g200', 'g020', 'g220']), PROP.segRatio('g000', 'g111', 'g222'), PROP.areaRatio(['g000', 'g100', 'g010', 'g001'], ['g111', 'g211', 'g121', 'g112']), PROP.detV(['e1', 'e2', 'e3'])] }
};
/* sinonim nama sifat untuk tampilan */
const PNAME = { dist: 'jarak', dot: 'hasil kali titik', angle: 'sudut', lenRatio: 'rasio panjang', area: 'luas', sarea: 'luas bertanda', orient: 'orientasi', shape: 'bentuk (kesebangunan)', areaRatio: 'rasio luas/volume', collinear: 'kolinearitas', parallel: 'paralelisme', segRatio: 'rasio ruas berarah', affComb: 'kombinasi afin', incidence: 'insidensi', concurrent: 'konkurensi', crossRatio: 'cross-ratio', conicNondeg: 'kelas proyektif konik', conicAffType: 'jenis afin konik/kuadrik', circle: 'lingkaran/bola tetap', rank: 'rank', kerDim: 'dimensi kernel', detV: 'determinan vektor', origin: 'titik asal tetap', vol: 'volume', svol: 'volume bertanda', coplanar: 'kesebidangan' };
const FAM = { dist: 'A', dot: 'A', area: 'A', sarea: 'A', vol: 'A', svol: 'A', orient: 'A', angle: 'B', lenRatio: 'B', shape: 'B', circle: 'B', areaRatio: 'C', parallel: 'C', segRatio: 'C', affComb: 'C', conicAffType: 'C', coplanar: 'C', collinear: 'D', incidence: 'D', concurrent: 'D', crossRatio: 'D', conicNondeg: 'D', rank: 'E', kerDim: 'E', detV: 'E', origin: 'E' };

/* ---------- inspeksi: hitung ulang sifat sebelum dan sesudah ---------- */
function evalSafe(prop, g) { try { const v = prop.f(g); if (prop.kind === 'num' && !isFinite(v)) return { ok: false, why: 'nilai tak hingga' }; return { ok: true, v: v }; } catch (e) { if (e instanceof Undef) return { ok: false, why: e.message }; throw e; } }
function sameVal(prop, a, b) {
  if (prop.kind === 'num') return prop.zero ? (Math.abs(a) <= 1e-9 && Math.abs(b) <= 1e-9) : close(a, b, 1e-9);
  if (prop.kind === 'vec') return a.every((x, i) => close(x, b[i], 1e-9));
  return a === b;
}
function inspect(obj, ctrl, M, n, gid, kind) {
  const geo = obj.geo(ctrl, kind); const g0 = homGeo(geo, n); const g1 = transformGeo(geo, M, n); const cl = classify(M, n);
  return obj.props.map(prop => {
    const o = evalSafe(prop, g0), t = evalSafe(prop, g1);
    const thm = guaranteed(prop.key, gid); const via = cl.groups.filter(h => guaranteed(prop.key, h));
    let num = 'undef', diff = null;
    if (o.ok && t.ok) { const s = sameVal(prop, o.v, t.v); num = s ? 'same' : 'diff'; if (prop.kind === 'num') diff = t.v - o.v; }
    let verdict;
    if (thm && num === 'same') verdict = 'invariant';
    else if (thm && num === 'diff') verdict = 'inconsistent';
    else if (thm && num === 'undef') verdict = 'undef';
    else if (num === 'same') verdict = via.length ? 'element' : 'coincidence';
    else if (num === 'diff') verdict = 'changed';
    else verdict = 'undef';
    return { key: prop.key, pts: prop.pts || [], conic: !!prop.conic, fam: FAM[prop.key], name: PNAME[prop.key], label: prop.label, kind: prop.kind, orig: o, trans: t, diff: diff, num: num, thm: thm, via: via, verdict: verdict };
  });
}

/* ---------- komposisi ---------- */
function compose(M1, M2) { return mul(M1, M2); }
function commutator(M1, M2) { return frob(sub(mul(M1, M2), mul(M2, M1))); }

const MX = { TOL, eye, clone, mul, mv, tr, add, sub, scal, frob, maxAbs, det, rank, isSingular, inv, kron, vecRows, close, matClose, symEig, signature, dot, norm, cross, vsub, vadd, vscale,
  toH, fromH, applyH, projEqual, projNormalize, qmul, qconj, qnorm, qnormalize, qrot, q2R, R2q, axisAngleR, axisAngleQ, Rx, Ry, Rz, eulerZYX, R2euler, q2axisAngle, isRotation, q2U, cmatMul, cdag, su2Act, cm,
  G, GROUPS2, GROUPS3, defaults, build, classify, PRESERVE, guaranteed, OBJ2, OBJ3, PNAME, FAM, inspect, transformGeo, homGeo, crossRatioH, crossRatio1, conicInfo, compose, commutator, hom, R2, DEG, Undef, fmt };
if (typeof module === 'object' && module.exports) module.exports = MX; else root.MX = MX;
})(typeof globalThis !== 'undefined' ? globalThis : this);
