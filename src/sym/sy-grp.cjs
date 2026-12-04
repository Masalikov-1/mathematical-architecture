/* SY (bagian 1): grup hingga untuk "Symmetry, Representation Theory & Mathematical Physics Laboratory" (Fase 5).
   Murni (tanpa DOM): dipakai simetri.html dan diuji dengan `node --test`.
   Konvensi:
   - Grup hingga disimpan sebagai tabel perkalian lengkap: tab[i*n + j] = indeks unsur el[i]·el[j]. Semua pemeriksaan
     (aksioma, subgrup, normalitas, kelas konjugasi, homomorfisme) tuntas atas seluruh unsur, jadi hasilnya eksak.
   - Permutasi: larik p dengan p[i] = bayangan titik i; hasil kali (p·q)(i) = p(q(i)) (q dikerjakan lebih dulu).
     Notasi siklus memakai titik 1..n.
   - Hasil kali semilangsung ℤ_n ⋊_r ℤ_m: (a,b)(a',b') = (a + r^b a' mod n, b + b' mod m), syarat r^m ≡ 1 (mod n), gcd(r,n) = 1. */
(function (root) {
'use strict';
const DG = (typeof module === 'object' && module.exports) ? require('../diff/dg-core.cjs') : root.DG;
const SUBD = n => String(n).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);
const SUPD = n => String(n).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t; } return a; };
const mod = (a, n) => ((a % n) + n) % n;
/* RNG berbenih (mulberry32): eksperimen acak dapat diulang */
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* ---------- 1. Konstruksi grup dari pembangkit ---------- */
function closure(gens, mul, key, id) {
  const el = [id], idx = new Map([[key(id), 0]]), par = [-1], via = [-1];
  for (let q = 0; q < el.length; q++) gens.forEach((s, k) => { const y = mul(el[q], s), ky = key(y); if (!idx.has(ky)) { idx.set(ky, el.length); el.push(y); par.push(q); via.push(k); } });
  if (el.length > 720) throw new Error('grup terlalu besar untuk tabel penuh');
  return { el: el, idx: idx, par: par, via: via };
}
function makeGroup(o) {
  const C = closure(o.gens, o.mul, o.key, o.id), n = C.el.length, tab = new Int32Array(n * n);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const k = C.idx.get(o.key(o.mul(C.el[i], C.el[j]))); if (k === undefined) throw new Error('hasil kali keluar dari himpunan'); tab[i * n + j] = k; }
  const G = { name: o.name, id: o.gid || o.name, n: n, el: C.el, tab: tab, e: 0, key: o.key, kind: o.kind, deg: o.deg, gens: o.gens.map(s => C.idx.get(o.key(s))), genNames: o.genNames || null, par: C.par, via: C.via, note: o.note || '' };
  G.inv = new Int32Array(n); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (tab[i * n + j] === 0) { G.inv[i] = j; break; }
  G.names = C.el.map((x, i) => (o.fmt ? o.fmt(x, i, G) : wordName(G, i)));
  return G;
}
const mulI = (G, a, b) => G.tab[a * G.n + b];
/* nama dari kata terpendek dalam pembangkit (pangkat berurutan dipadatkan) */
function wordName(G, i) {
  if (i === 0) return 'e';
  const L = G.genNames || G.gens.map((_, k) => 'abcdefgh'[k]), w = [];
  for (let x = i; x > 0; x = G.par[x]) w.unshift(G.via[x]);
  let s = '', k = 0; while (k < w.length) { let m = k; while (m < w.length && w[m] === w[k]) m++; s += L[w[k]] + (m - k > 1 ? SUPD(m - k) : ''); k = m; }
  return s;
}
/* permutasi */
const pmul = (p, q) => q.map(i => p[i]);
const pid = n => [...Array(n).keys()];
const pkey = p => p.join(',');
function cycles(p) { const seen = new Array(p.length).fill(false), out = []; for (let i = 0; i < p.length; i++) { if (seen[i]) continue; const c = []; for (let j = i; !seen[j]; j = p[j]) { seen[j] = true; c.push(j); } out.push(c); } return out; }
const cycleName = p => { const c = cycles(p).filter(x => x.length > 1); return c.length ? c.map(x => '(' + x.map(i => i + 1).join(' ') + ')').join('') : 'e'; };
const parity = p => cycles(p).reduce((s, c) => s + c.length - 1, 0) % 2;
function permGroup(name, deg, gens, extra) { return makeGroup(Object.assign({ name: name, gens: gens, mul: pmul, key: pkey, id: pid(deg), kind: 'perm', deg: deg, fmt: x => cycleName(x) }, extra || {})); }
/* katalog */
function Zn(n) { const r = pid(n).map(i => (i + 1) % n); return permGroup('ℤ' + SUBD(n), n, [r], { gid: 'Z' + n, genNames: ['r'], fmt: (x, i, G) => wordName(G, i), note: 'grup siklik orde ' + n + ', sebagai rotasi segi-' + n }); }
function Dn(n) { const r = pid(n).map(i => (i + 1) % n), s = pid(n).map(i => mod(-i, n)); return permGroup('D' + SUBD(n), n, [r, s], { gid: 'D' + n, genNames: ['r', 's'], fmt: (x, i, G) => wordName(G, i), note: 'grup dihedral orde ' + 2 * n + ': simetri segi-' + n + ' beraturan' }); }
function Sn(n) { const c = pid(n).map(i => (i + 1) % n), t = pid(n); t[0] = 1; t[1] = 0; return permGroup('S' + SUBD(n), n, n > 2 ? [t, c] : [t], { gid: 'S' + n, note: 'semua permutasi ' + n + ' titik' }); }
function An(n) {
  const g = []; for (let k = 2; k < n; k++) { const p = pid(n); p[0] = 1; p[1] = k; p[k] = 0; g.push(p); } // (1 2 k+1)
  return permGroup('A' + SUBD(n), n, g, { gid: 'A' + n, note: 'permutasi genap ' + n + ' titik' + (n === 5 ? '; grup sederhana tak abelian terkecil' : '') });
}
const qm = (a, b) => [a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3], a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2], a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1], a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]];
function Q8() { return makeGroup({ name: 'Q₈', gid: 'Q8', gens: [[0, 1, 0, 0], [0, 0, 1, 0]], mul: qm, key: q => q.join(','), id: [1, 0, 0, 0], kind: 'quat', note: 'grup kuaternion {±1, ±i, ±j, ±k}',
  fmt: q => { const k = q.findIndex(v => v !== 0); return (q[k] < 0 ? '−' : '') + ['1', 'i', 'j', 'k'][k]; } }); }
function semidirect(n, m, r) {
  if (gcd(r, n) !== 1) throw new Error('r harus koprima dengan n agar a ↦ r·a automorfisme ℤ_' + n);
  let p = 1; for (let k = 0; k < m; k++) p = (p * r) % n; if (p !== 1 % n) throw new Error('syarat r^m ≡ 1 (mod n) gagal: ' + r + '^' + m + ' ≡ ' + p + ' (mod ' + n + ')');
  const pw = b => { let x = 1; for (let k = 0; k < b; k++) x = (x * r) % n; return x; };
  return makeGroup({ name: 'ℤ' + SUBD(n) + ' ⋊ ℤ' + SUBD(m) + (r !== 1 ? ' (r=' + r + ')' : ''), gid: 'SD' + n + '_' + m + '_' + r, gens: [[1 % n, 0], [0, 1 % m]], genNames: ['a', 'b'],
    mul: (x, y) => [mod(x[0] + pw(x[1]) * y[0], n), mod(x[1] + y[1], m)], key: x => x.join(','), id: [0, 0], kind: 'sd', fmt: (x, i, G) => wordName(G, i),
    note: r === 1 ? 'aksi trivial: hasil kali langsung ℤ_' + n + ' × ℤ_' + m : 'b a b⁻¹ = a^' + r });
}
function direct(G, H) {
  return makeGroup({ name: G.name + ' × ' + H.name, gid: G.id + 'x' + H.id, gens: G.gens.map(g => [g, 0]).concat(H.gens.map(h => [0, h])), mul: (x, y) => [mulI(G, x[0], y[0]), mulI(H, x[1], y[1])], key: x => x.join(','), id: [0, 0], kind: 'prod',
    fmt: x => '(' + G.names[x[0]] + ', ' + H.names[x[1]] + ')', note: 'hasil kali langsung' });
}
/* grup rotasi (dan simetri) polihedron sebagai matriks bulat 3×3 */
const m3mul = (A, B) => A.map(r => [0, 1, 2].map(j => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
const m3key = A => A.map(r => r.join(',')).join(';');
const I3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
function rotName(R) {
  const d = R[0][0] * (R[1][1] * R[2][2] - R[1][2] * R[2][1]) - R[0][1] * (R[1][0] * R[2][2] - R[1][2] * R[2][0]) + R[0][2] * (R[1][0] * R[2][1] - R[1][1] * R[2][0]);
  const S = d < 0 ? R.map(r => r.map(v => -v)) : R, tr = S[0][0] + S[1][1] + S[2][2];
  if (tr === 3) return d > 0 ? 'e' : 'inversi −I';
  let ang = Math.round(Math.acos(Math.max(-1, Math.min(1, (tr - 1) / 2))) * 180 / Math.PI);
  /* sumbu dari bagian antisimetris (arah putar positif untuk 0 < θ < 180°); untuk 180° dari kolom S + I */
  let ax = [S[2][1] - S[1][2], S[0][2] - S[2][0], S[1][0] - S[0][1]];
  if (ax.every(v => v === 0)) ax = [0, 1, 2].map(j => [S[0][j] + (j === 0), S[1][j] + (j === 1), S[2][j] + (j === 2)]).find(v => v.some(t => t));
  const g = ax.reduce((a, v) => gcd(a, v), 0) || 1; ax = ax.map(v => v / g);
  if (ax.find(v => v !== 0) < 0) { ax = ax.map(v => -v); if (ang !== 180) ang = 360 - ang; }
  const A = '[' + ax.join(',').replace(/-/g, '−') + ']';
  if (d > 0) return ang + '° ' + A;
  const al = (ang + 180) % 360;
  return al === 0 ? 'refleksi ⟂' + A : 'rotasi-refleksi ' + al + '° ' + A;
}
function matGroup(name, gid, gens, note) { return makeGroup({ name: name, gid: gid, gens: gens, mul: m3mul, key: m3key, id: I3, kind: 'mat3', fmt: rotName, note: note }); }
const RZ90 = [[0, -1, 0], [1, 0, 0], [0, 0, 1]], R111 = [[0, 0, 1], [1, 0, 0], [0, 1, 0]], RZ180 = [[-1, 0, 0], [0, -1, 0], [0, 0, 1]], SXY = [[0, 1, 0], [1, 0, 0], [0, 0, 1]];
const Ocube = () => matGroup('O (rotasi kubus)', 'O', [RZ90, R111], 'grup rotasi kubus, isomorfik dengan S₄');
const Ttet = () => matGroup('T (rotasi tetrahedron)', 'T', [R111, RZ180], 'grup rotasi tetrahedron, isomorfik dengan A₄');
const Td = () => matGroup('T_d (simetri tetrahedron)', 'Td', [R111, RZ180, SXY], 'semua simetri tetrahedron (dengan refleksi), isomorfik dengan S₄');
const CAT = {
  Z: { name: 'siklik ℤ_n', par: 'n', min: 2, max: 12, v: 6, mk: Zn }, D: { name: 'dihedral D_n', par: 'n', min: 3, max: 8, v: 4, mk: Dn },
  S3: { name: 'S₃', mk: () => Sn(3) }, S4: { name: 'S₄', mk: () => Sn(4) }, A4: { name: 'A₄', mk: () => An(4) }, A5: { name: 'A₅', mk: () => An(5) }, Q8: { name: 'Q₈', mk: Q8 },
  V4: { name: 'ℤ₂ × ℤ₂', mk: () => direct(Zn(2), Zn(2)) }, Z2Z4: { name: 'ℤ₂ × ℤ₄', mk: () => direct(Zn(2), Zn(4)) }, Z3Z4: { name: 'ℤ₃ ⋊ ℤ₄', mk: () => semidirect(3, 4, 2) },
  Z7Z3: { name: 'ℤ₇ ⋊ ℤ₃', mk: () => semidirect(7, 3, 2) }, O: { name: 'rotasi kubus O', mk: Ocube }, T: { name: 'rotasi tetrahedron T', mk: Ttet }, Td: { name: 'simetri tetrahedron T_d', mk: Td }
};
function build(id, p) { const c = CAT[id]; if (!c) throw new Error('grup tidak dikenal: ' + id); return c.par ? c.mk(p === undefined ? c.v : p) : c.mk(); }

/* ---------- 2. Aksioma pada tabel apa pun (tuntas) ---------- */
function checkTable(n, op) {
  /* op(i,j) → bilangan bulat; kembalikan saksi kegagalan pertama tiap aksioma */
  const T = new Int32Array(n * n), out = { closed: null, assoc: null, ident: null, inverse: null, e: -1 };
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = op(i, j); if (!Number.isInteger(v) || v < 0 || v >= n) { if (!out.closed) out.closed = [i, j, v]; T[i * n + j] = -1; } else T[i * n + j] = v; }
  if (out.closed) { out.group = false; out.T = T; return out; }
  outer: for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) for (let c = 0; c < n; c++) if (T[T[a * n + b] * n + c] !== T[a * n + T[b * n + c]]) { out.assoc = [a, b, c, T[T[a * n + b] * n + c], T[a * n + T[b * n + c]]]; break outer; }
  for (let e = 0; e < n && out.e < 0; e++) { let ok = true; for (let a = 0; a < n && ok; a++) ok = T[e * n + a] === a && T[a * n + e] === a; if (ok) out.e = e; }
  if (out.e < 0) out.ident = true;
  else for (let a = 0; a < n; a++) { let f = false; for (let b = 0; b < n && !f; b++) f = T[a * n + b] === out.e && T[b * n + a] === out.e; if (!f) { out.inverse = a; break; } }
  out.group = !out.closed && !out.assoc && !out.ident && out.inverse === null; out.T = T;
  return out;
}
/* operasi pada himpunan tak hingga: hanya sampel. Kegagalan = sanggahan; lulus ≠ bukti. */
const DOMAINS = { R: { name: 'ℝ', ok: x => isFinite(x), draw: r => (r() - 0.5) * 20 }, Rpos: { name: 'ℝ>0', ok: x => isFinite(x) && x > 0, draw: r => Math.exp((r() - 0.5) * 6) },
  Rnz: { name: 'ℝ∖{0}', ok: x => isFinite(x) && x !== 0, draw: r => (r() < 0.5 ? -1 : 1) * Math.exp((r() - 0.5) * 6) }, Z: { name: 'ℤ', ok: x => Number.isInteger(x), draw: r => Math.round((r() - 0.5) * 40) } };
function sampleAxioms(opSrc, eSrc, invSrc, dom, N, seed) {
  const D = DOMAINS[dom], op = DG.compile(opSrc, ['a', 'b']), inv = DG.compile(invSrc, ['a']), e = DG.compile(eSrc, []), R = rng(seed || 7), tol = 1e-9;
  const f = (a, b) => op({ a: a, b: b }, DG.NUM), g = a => inv({ a: a }, DG.NUM), E = e({}, DG.NUM), close = (x, y) => Math.abs(x - y) <= tol * Math.max(1, Math.abs(x), Math.abs(y));
  const fail = {};
  if (!D.ok(E)) fail.ident = 'e = ' + E + ' tidak di ' + D.name;
  for (let t = 0; t < N; t++) {
    const a = D.draw(R), b = D.draw(R), c = D.draw(R), ab = f(a, b);
    if (!fail.closed && !D.ok(ab)) fail.closed = [a, b, ab];
    if (!fail.assoc && D.ok(ab) && D.ok(f(b, c)) && !close(f(ab, c), f(a, f(b, c)))) fail.assoc = [a, b, c, f(ab, c), f(a, f(b, c))];
    if (!fail.ident && !(close(f(E, a), a) && close(f(a, E), a))) fail.ident = [a, f(E, a), f(a, E)];
    const ia = g(a); if (!fail.inverse && (!D.ok(ia) || !close(f(a, ia), E) || !close(f(ia, a), E))) fail.inverse = [a, ia, f(a, ia)];
  }
  return { N: N, fail: fail, E: E, passed: !Object.keys(fail).length };
}

/* ---------- 3. Struktur ---------- */
function orderOf(G, i) { let k = 1, x = i; while (x !== 0) { x = mulI(G, x, i); k++; } return k; }
const isAbelian = G => { for (let i = 0; i < G.n; i++) for (let j = i + 1; j < G.n; j++) if (mulI(G, i, j) !== mulI(G, j, i)) return false; return true; };
const conj = (G, g, x) => mulI(G, mulI(G, g, x), G.inv[g]);
const centralizer = (G, x) => [...Array(G.n).keys()].filter(g => mulI(G, g, x) === mulI(G, x, g));
const center = G => [...Array(G.n).keys()].filter(g => { for (let x = 0; x < G.n; x++) if (mulI(G, g, x) !== mulI(G, x, g)) return false; return true; });
function classes(G) {
  const seen = new Int32Array(G.n).fill(-1), out = [];
  for (let x = 0; x < G.n; x++) { if (seen[x] >= 0) continue; const c = new Set(); for (let g = 0; g < G.n; g++) c.add(conj(G, g, x)); const arr = [...c].sort((a, b) => a - b); arr.forEach(y => (seen[y] = out.length)); out.push(arr); }
  return out;
}
function genSub(G, gens) {
  const S = new Set([0]), Q = [0];
  while (Q.length) { const x = Q.pop(); for (const s of gens) { const y = mulI(G, x, s); if (!S.has(y)) { S.add(y); Q.push(y); } } }
  return [...S].sort((a, b) => a - b);
}
function isSubgroup(G, H) { const S = new Set(H); if (!S.has(0)) return false; for (const a of H) { if (!S.has(G.inv[a])) return false; for (const b of H) if (!S.has(mulI(G, a, b))) return false; } return true; }
function isNormal(G, H) { const S = new Set(H); for (let g = 0; g < G.n; g++) for (const h of H) if (!S.has(conj(G, g, h))) return false; return true; }
function normalizer(G, H) { const S = new Set(H); return [...Array(G.n).keys()].filter(g => H.every(h => S.has(conj(G, g, h)))); }
function cosets(G, H, side) {
  const seen = new Int32Array(G.n).fill(-1), out = [];
  for (let g = 0; g < G.n; g++) { if (seen[g] >= 0) continue; const c = H.map(h => (side === 'kanan' ? mulI(G, h, g) : mulI(G, g, h))).sort((a, b) => a - b); c.forEach(y => (seen[y] = out.length)); out.push(c); }
  return { list: out, of: seen };
}
function quotient(G, H) {
  if (!isNormal(G, H)) throw new Error('subgrup tidak normal: koset kiri dan kanan berbeda, operasi koset tidak terdefinisi');
  const C = cosets(G, H, 'kiri'), m = C.list.length, tab = new Int32Array(m * m);
  for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) {
    const r = C.of[mulI(G, C.list[i][0], C.list[j][0])];
    for (const a of C.list[i]) for (const b of C.list[j]) if (C.of[mulI(G, a, b)] !== r) throw new Error('operasi koset tidak terdefinisi baik');
    tab[i * m + j] = r;
  }
  const Q = { name: G.name + '/H', n: m, tab: tab, e: 0, names: C.list.map(c => (c[0] === 0 ? 'H' : G.names[c[0]] + 'H')), cos: C };
  Q.inv = new Int32Array(m); for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) if (tab[i * m + j] === 0) Q.inv[i] = j;
  return Q;
}
function allSubgroups(G) {
  if (G.n > 60) throw new Error('daftar subgrup dibatasi untuk |G| ≤ 60');
  const keyOf = H => H.join(','), seen = new Map(), list = [], Q = [];
  const add = (H, gens) => { const k = keyOf(H); if (seen.has(k)) return; seen.set(k, list.length); list.push({ el: H, gens: gens }); Q.push(list.length - 1); };
  add([0], []);
  while (Q.length) { const i = Q.shift(), H = list[i], S = new Set(H.el); for (let g = 1; g < G.n; g++) if (!S.has(g)) { const gs = H.gens.concat([g]); add(genSub(G, gs), gs); } }
  return list.map(h => h.el).sort((a, b) => a.length - b.length || (a.join() < b.join() ? -1 : 1));
}
function normalClosure(G, X) { const gens = []; for (const x of X) for (let g = 0; g < G.n; g++) gens.push(conj(G, g, x)); return genSub(G, gens); }
const commutator = (G, a, b) => mulI(G, mulI(G, a, b), mulI(G, G.inv[a], G.inv[b]));
function derivedSeries(G) {
  let H = [...Array(G.n).keys()]; const out = [H];
  for (let k = 0; k < 10; k++) { const gens = []; for (const a of H) for (const b of H) gens.push(commutator(G, a, b)); const D = genSub(G, [...new Set(gens)]); if (D.length === H.length) break; out.push(D); H = D; }
  return { series: out, solvable: out[out.length - 1].length === 1 };
}
function isSimple(G) { if (G.n === 1) return false; for (const c of classes(G)) { if (c[0] === 0) continue; if (normalClosure(G, [c[0]]).length !== G.n) return false; } return true; }
/* homomorfisme f: G → H (larik indeks); pemeriksaan tuntas atas |G|² pasangan */
function checkHom(G, H, f) {
  for (let a = 0; a < G.n; a++) for (let b = 0; b < G.n; b++) if (f[mulI(G, a, b)] !== mulI(H, f[a], f[b])) return { ok: false, witness: [a, b] };
  const ker = [...Array(G.n).keys()].filter(a => f[a] === 0), im = [...new Set(f)].sort((a, b) => a - b);
  return { ok: true, ker: ker, im: im, firstIso: G.n === ker.length * im.length };
}
/* isomorfisme: pembangkit kecil G, pencarian mundur bayangan berorde sama, verifikasi tuntas. null = tidak ada (bukti tuntas). */
function orderStats(G) { const m = {}; for (let i = 0; i < G.n; i++) { const o = orderOf(G, i); m[o] = (m[o] || 0) + 1; } return m; }
function smallGens(G) { const gens = []; let S = [0]; const ord = [...Array(G.n).keys()].sort((a, b) => orderOf(G, b) - orderOf(G, a)); while (S.length < G.n) { const g = ord.find(x => S.indexOf(x) < 0); gens.push(g); S = genSub(G, gens); } return gens; }
function isomorphism(G, H) {
  if (G.n !== H.n) return null; if (JSON.stringify(orderStats(G)) !== JSON.stringify(orderStats(H))) return null;
  const gens = smallGens(G), n = G.n;
  /* kata setiap unsur dalam pembangkit: BFS */
  const par = new Int32Array(n).fill(-2), via = new Int32Array(n); par[0] = -1; const Q = [0], order = [0];
  while (Q.length) { const x = Q.shift(); gens.forEach((s, k) => { const y = mulI(G, x, s); if (par[y] === -2) { par[y] = x; via[y] = k; Q.push(y); order.push(y); } }); }
  const cand = gens.map(g => { const o = orderOf(G, g); return [...Array(n).keys()].filter(h => orderOf(H, h) === o); });
  const img = new Array(gens.length);
  function tryMap() {
    const f = new Int32Array(n); f[0] = 0; for (let t = 1; t < order.length; t++) { const y = order[t]; f[y] = mulI(H, f[par[y]], img[via[y]]); }
    if (new Set(f).size !== n) return null;
    for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (f[mulI(G, a, b)] !== mulI(H, f[a], f[b])) return null;
    return Array.from(f);
  }
  function rec(k) { if (k === gens.length) return tryMap(); for (const h of cand[k]) { img[k] = h; const r = rec(k + 1); if (r) return r; } return null; }
  return rec(0);
}
/* komplemen subgrup normal N: K dengan N ∩ K = {e} dan |N||K| = |G| (ekstensi terpecah) */
function complement(G, N, subs) { const S = new Set(N); return (subs || allSubgroups(G)).find(K => K.length * N.length === G.n && K.filter(k => S.has(k)).length === 1) || null; }

/* ---------- 4. Aksi grup pada objek ---------- */
/* aksi sebagai permutasi titik objek; pts = larik label, act[g] = permutasi */
function permAction(G, pts) { return { G: G, pts: pts || pid(G.deg).map(i => String(i + 1)), act: G.el.map(p => p.slice()) }; }
function coordAction(G, coords, labels) {
  const key = v => v.map(x => Math.round(x * 1e6)).join(','), idx = new Map(coords.map((c, i) => [key(c), i]));
  const act = G.el.map(M => coords.map(c => { const v = M.map(r => r[0] * c[0] + r[1] * c[1] + r[2] * c[2]), j = idx.get(key(v)); if (j === undefined) throw new Error('aksi keluar dari himpunan titik'); return j; }));
  return { G: G, pts: labels || coords.map((_, i) => String(i + 1)), coords: coords, act: act };
}
const CUBE = { V: [], E: [], F: [] };
for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) CUBE.V.push([x, y, z]);
for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) { const a = CUBE.V[i], b = CUBE.V[j]; if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) === 2) CUBE.E.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]); }
[[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]].forEach(f => CUBE.F.push(f));
const TET = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]];
const orbit = (A, x) => [...new Set(A.act.map(p => p[x]))].sort((a, b) => a - b);
const stabilizer = (A, x) => A.act.map((p, g) => (p[x] === x ? g : -1)).filter(g => g >= 0);
function orbits(A) { const seen = new Array(A.pts.length).fill(false), out = []; for (let x = 0; x < A.pts.length; x++) { if (seen[x]) continue; const o = orbit(A, x); o.forEach(y => (seen[y] = true)); out.push(o); } return out; }
/* Burnside: banyak pewarnaan dengan k warna sampai aksi = (1/|G|) Σ k^{c(g)} */
function burnside(A, k) { let s = 0; A.act.forEach(p => (s += Math.pow(k, cycles(p).length))); return { count: s / A.act.length, sum: s }; }
/* pembanding: hitung orbit pewarnaan dengan enumerasi tuntas (m^k kecil) */
function countColorOrbits(A, k) {
  const m = A.pts.length, N = Math.pow(k, m); if (N > 200000) return null;
  const seen = new Uint8Array(N); let orb = 0;
  const dec = c => { const a = []; for (let i = 0; i < m; i++) { a.push(c % k); c = Math.floor(c / k); } return a; };
  const enc = a => a.reduceRight((s, v) => s * k + v, 0);
  for (let c = 0; c < N; c++) { if (seen[c]) continue; orb++; const a = dec(c); for (const p of A.act) { const b = new Array(m); for (let i = 0; i < m; i++) b[p[i]] = a[i]; seen[enc(b)] = 1; } }
  return orb;
}

const SY = { DG: DG, SUBD: SUBD, SUPD: SUPD, gcd: gcd, mod: mod, rng: rng, closure: closure, makeGroup: makeGroup, mulI: mulI, wordName: wordName, pmul: pmul, pid: pid, cycles: cycles, cycleName: cycleName, parity: parity,
  permGroup: permGroup, Zn: Zn, Dn: Dn, Sn: Sn, An: An, Q8: Q8, semidirect: semidirect, direct: direct, Ocube: Ocube, Ttet: Ttet, Td: Td, GCAT: CAT, build: build, checkTable: checkTable,
  DOMAINS: DOMAINS, sampleAxioms: sampleAxioms, orderOf: orderOf, isAbelian: isAbelian, conj: conj, centralizer: centralizer, center: center, classes: classes, genSub: genSub,
  isSubgroup: isSubgroup, isNormal: isNormal, normalizer: normalizer, cosets: cosets, quotient: quotient, allSubgroups: allSubgroups, normalClosure: normalClosure, derivedSeries: derivedSeries,
  isSimple: isSimple, checkHom: checkHom, orderStats: orderStats, smallGens: smallGens, isomorphism: isomorphism, complement: complement, permAction: permAction, coordAction: coordAction,
  CUBE: CUBE, TET: TET, orbit: orbit, stabilizer: stabilizer, orbits: orbits, burnside: burnside, countColorOrbits: countColorOrbits, m3mul: m3mul, rotName: rotName };
if (typeof module === 'object' && module.exports) module.exports = SY; else root.SY = SY;
})(typeof globalThis !== 'undefined' ? globalThis : this);
