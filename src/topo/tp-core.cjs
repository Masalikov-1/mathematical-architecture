/* TP: mesin topologi aljabar untuk "Algebraic Topology & Global Geometry Laboratory" (Fase 4).
   Murni (tanpa DOM); diuji dengan node --test. Semua hasil di modul ini EKSAK (aritmetika bilangan bulat/rasional/ℤ₂),
   kecuali yang disebut lain. Konvensi:
   - Simpleks = larik indeks verteks terurut naik; ∂[v0..vk] = Σ (−1)^i [v0..v̂i..vk].
   - Kompleks rantai: d[k]: C_k → C_{k−1} sebagai matriks baris = sel (k−1), kolom = sel k.
   - Hasil kali cup memakai urutan verteks: (α⌣β)[v0..v_{p+q}] = α[v0..vp]·β[vp..v_{p+q}] (Alexander–Whitney).
   - π1 dari kompleks-2: pohon rentang 1-kerangka, generator = sisi di luar pohon, relator = batas segitiga; lalu Tietze. */
(function (root) {
'use strict';

/* ---------- 1. Ruang topologis hingga (himpunan = bitmask, n ≤ 6) ---------- */
const popc = m => { let c = 0; while (m) { m &= m - 1; c++; } return c; };
function topoCheck(n, fam) {
  const S = new Set(fam), full = (1 << n) - 1, miss = [];
  if (!S.has(0)) miss.push({ kind: 'kosong', r: 0 });
  if (!S.has(full)) miss.push({ kind: 'penuh', r: full });
  for (const a of fam) for (const b of fam) {
    if (a < b && !S.has(a | b) && !miss.some(m => m.r === (a | b))) miss.push({ kind: 'gabungan', a: a, b: b, r: a | b });
    if (a < b && !S.has(a & b) && !miss.some(m => m.r === (a & b))) miss.push({ kind: 'irisan', a: a, b: b, r: a & b });
  }
  return { ok: miss.length === 0, missing: miss };
}
/* topologi terkecil yang memuat keluarga fam */
function generate(n, fam) {
  const S = new Set([0, (1 << n) - 1].concat(fam)); let grew = true;
  while (grew) { grew = false; const L = [...S]; for (const a of L) for (const b of L) for (const c of [a | b, a & b]) if (!S.has(c)) { S.add(c); grew = true; } }
  return [...S].sort((a, b) => popc(a) - popc(b) || a - b);
}
const interior = (top, A) => top.reduce((u, O) => ((O & ~A) === 0 ? u | O : u), 0);
const closure = (top, A, n) => ((1 << n) - 1) & ~interior(top, ((1 << n) - 1) & ~A);
const boundaryT = (top, A, n) => closure(top, A, n) & ~interior(top, A);
function connectedT(top, n) { const full = (1 << n) - 1, S = new Set(top); return !top.some(O => O !== 0 && O !== full && S.has(full & ~O)); }
/* praurutan spesialisasi x ≤ y ⇔ x ∈ cl{y}; komponen = komponen graf perbandingan */
function components(top, n) {
  const par = [...Array(n).keys()], f = x => (par[x] === x ? x : (par[x] = f(par[x])));
  for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) if (closure(top, 1 << y, n) & (1 << x)) par[f(x)] = f(y);
  const g = {}; for (let x = 0; x < n; x++) (g[f(x)] = g[f(x)] || []).push(x); return Object.values(g);
}
function separation(top, n) {
  let T0 = true, T1 = true, T2 = true;
  for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) {
    if (x === y) continue; const bx = 1 << x, by = 1 << y;
    const sepXY = top.some(O => (O & bx) && !(O & by)), sepYX = top.some(O => (O & by) && !(O & bx));
    if (!sepXY && !sepYX) T0 = false; if (!sepXY) T1 = false;
    if (!top.some(U => (U & bx) && top.some(V => (V & by) && !(U & V)))) T2 = false;
  }
  return { T0: T0, T1: T1, T2: T2 };
}
/* f: larik nilai (titik X → titik Y); kontinu ⇔ prapeta tiap buka di Y buka di X */
function continuous(f, topX, nX, topY) {
  const SX = new Set(topX), bad = [];
  for (const V of topY) { let pre = 0; for (let x = 0; x < nX; x++) if (V & (1 << f[x])) pre |= 1 << x; if (!SX.has(pre)) bad.push({ V: V, pre: pre }); }
  return { ok: bad.length === 0, bad: bad };
}
const FINITE = {
  diskret: { n: 3, fam: [1, 2, 4, 3, 5, 6], name: 'diskret' },
  trivial: { n: 3, fam: [], name: 'tak diskret (trivial)' },
  sierpinski: { n: 2, fam: [1], name: 'ruang Sierpiński' },
  titik: { n: 3, fam: [1, 3, 5], name: 'topologi titik khusus' },
  lingkaran: { n: 4, fam: [1, 2, 7, 11], name: 'lingkaran semu (4 titik)' },
  bukan: { n: 3, fam: [1, 2], name: 'bukan topologi' }
};

/* ---------- 2. Aljabar linear eksak ---------- */
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) { const t = a % b; a = b; b = t; } return a; };
const SAFE = 2 ** 52;
/* bentuk normal Smith: faktor invarian taknol d1 | d2 | … (hanya diagonal yang dibutuhkan) */
function snf(A) {
  const m = A.length, n = m ? A[0].length : 0, M = A.map(r => r.slice()), D = [];
  let t = 0;
  const swapR = (i, j) => { const r = M[i]; M[i] = M[j]; M[j] = r; }, swapC = (i, j) => { for (const r of M) { const x = r[i]; r[i] = r[j]; r[j] = x; } };
  while (t < Math.min(m, n)) {
    let bi = -1, bj = -1, bv = Infinity;
    for (let i = t; i < m; i++) for (let j = t; j < n; j++) { const v = Math.abs(M[i][j]); if (v && v < bv) { bv = v; bi = i; bj = j; if (v === 1) break; } }
    if (bi < 0) break;
    swapR(t, bi); swapC(t, bj);
    for (;;) {
      let again = false;
      for (let i = t + 1; i < m; i++) if (M[i][t]) { const q = Math.trunc(M[i][t] / M[t][t]); if (q) for (let j = t; j < n; j++) { M[i][j] -= q * M[t][j]; if (Math.abs(M[i][j]) > SAFE) throw new Error('entri SNF terlalu besar'); } if (M[i][t]) again = true; }
      for (let j = t + 1; j < n; j++) if (M[t][j]) { const q = Math.trunc(M[t][j] / M[t][t]); if (q) for (let i = t; i < m; i++) { M[i][j] -= q * M[i][t]; if (Math.abs(M[i][j]) > SAFE) throw new Error('entri SNF terlalu besar'); } if (M[t][j]) again = true; }
      if (again) { /* pindahkan entri terkecil di baris/kolom t ke pivot */
        let bv2 = Math.abs(M[t][t]), pi = t, pj = t;
        for (let i = t + 1; i < m; i++) if (M[i][t] && Math.abs(M[i][t]) < bv2) { bv2 = Math.abs(M[i][t]); pi = i; pj = t; }
        for (let j = t + 1; j < n; j++) if (M[t][j] && Math.abs(M[t][j]) < bv2) { bv2 = Math.abs(M[t][j]); pi = t; pj = j; }
        if (pi !== t) swapR(t, pi); if (pj !== t) swapC(t, pj); continue;
      }
      let fix = -1; const p = M[t][t];
      for (let i = t + 1; i < m && fix < 0; i++) for (let j = t + 1; j < n; j++) if (M[i][j] % p) { fix = i; break; }
      if (fix < 0) break;
      for (let j = t; j < n; j++) M[t][j] += M[fix][j];
    }
    D.push(Math.abs(M[t][t])); t++;
  }
  return D;
}
const rankFrom = (D, p) => (p ? D.filter(d => d % p !== 0).length : D.length);
/* reduksi baris atas medan: Q (pecahan [p,q] dengan Number) atau ℤ_p. Mengembalikan rref, pivot, basis kernel. */
const FQ = {
  z: [0, 1], one: [1, 1], isZ: a => a[0] === 0, of: x => [x, 1],
  norm: (p, q) => { if (q < 0) { p = -p; q = -q; } const g = gcd(p, q) || 1; return [p / g, q / g]; },
  add(a, b) { return FQ.norm(a[0] * b[1] + b[0] * a[1], a[1] * b[1]); }, sub(a, b) { return FQ.norm(a[0] * b[1] - b[0] * a[1], a[1] * b[1]); },
  mul(a, b) { return FQ.norm(a[0] * b[0], a[1] * b[1]); }, div(a, b) { return FQ.norm(a[0] * b[1], a[1] * b[0]); }, num: a => a[0] / a[1]
};
const FZ2 = { z: 0, one: 1, isZ: a => a === 0, of: x => ((x % 2) + 2) % 2, add: (a, b) => a ^ b, sub: (a, b) => a ^ b, mul: (a, b) => a & b, div: a => a, num: a => a };
function rref(A, F, pre) {
  const m = A.length, n = m ? A[0].length : 0, M = A.map(r => (pre ? r.slice() : r.map(F.of))), piv = []; let r = 0;
  for (let c = 0; c < n && r < m; c++) {
    let p = -1; for (let i = r; i < m; i++) if (!F.isZ(M[i][c])) { p = i; break; }
    if (p < 0) continue;
    const t = M[p]; M[p] = M[r]; M[r] = t; const iv = M[r][c];
    for (let j = 0; j < n; j++) M[r][j] = F.div(M[r][j], iv);
    for (let i = 0; i < m; i++) if (i !== r && !F.isZ(M[i][c])) { const f = M[i][c]; for (let j = 0; j < n; j++) M[i][j] = F.sub(M[i][j], F.mul(f, M[r][j])); }
    piv.push(c); r++;
  }
  return { M: M, piv: piv, rank: r, n: n };
}
function kernel(A, ncols, F) {
  if (!A.length) return [...Array(ncols).keys()].map(i => [...Array(ncols)].map((_, j) => (i === j ? F.one : F.z)));
  const R = rref(A, F), free = [], P = new Set(R.piv);
  for (let c = 0; c < R.n; c++) if (!P.has(c)) free.push(c);
  return free.map(fc => { const v = [...Array(R.n)].map(() => F.z); v[fc] = F.one; R.piv.forEach((pc, i) => { v[pc] = F.sub(F.z, R.M[i][fc]); }); return v; });
}
const transpose = A => (A.length ? A[0].map((_, j) => A.map(r => r[j])) : []);
const matmul = (A, B) => A.map(r => B[0].map((_, j) => r.reduce((s, v, k) => s + v * B[k][j], 0)));
/* basis subruang hasil bagi ker/im: pilih vektor kernel yang tak bergantung pada (im ∪ terpilih) */
function quotientBasis(kerV, imV, F) {
  const chosen = [], cur = imV.slice(); let rk = cur.length ? rref(cur, F, true).rank : 0;
  for (const v of kerV) { const r2 = rref(cur.concat([v]), F, true).rank; if (r2 > rk) { chosen.push(v); cur.push(v); rk = r2; } }
  return chosen;
}

/* ---------- 3. Kompleks simplisial dan kompleks rantai ---------- */
const key = s => s.join(',');
function complex(maximal) {
  const all = new Map();
  for (const s0 of maximal) {
    const s = [...new Set(s0)].sort((a, b) => a - b); if (s.length !== s0.length) throw new Error('simpleks dengan verteks berulang: ' + s0.join(','));
    const k = s.length; for (let m = 1; m < (1 << k); m++) { const f = s.filter((_, i) => m & (1 << i)); all.set(key(f), f); }
  }
  const S = []; for (const f of all.values()) { (S[f.length - 1] = S[f.length - 1] || []).push(f); }
  for (let d = 0; d < S.length; d++) { S[d] = S[d] || []; S[d].sort((a, b) => { for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] - b[i]; return 0; }); }
  const idx = S.map(L => { const M = new Map(); L.forEach((s, i) => M.set(key(s), i)); return M; });
  const K = { S: S, idx: idx, dim: S.length - 1, f: S.map(L => L.length) };
  K.d = [null]; for (let k = 1; k <= K.dim; k++) K.d.push(bdry(K, k));
  return K;
}
function bdry(K, k) {
  const rows = K.S[k - 1].length, cols = K.S[k].length, M = Array.from({ length: rows }, () => new Array(cols).fill(0));
  K.S[k].forEach((s, j) => { for (let i = 0; i <= k; i++) { const f = s.slice(0, i).concat(s.slice(i + 1)); M[K.idx[k - 1].get(key(f))][j] += i % 2 ? -1 : 1; } });
  return M;
}
/* kompleks rantai umum: dims[k], d[k] (k ≥ 1) */
const chain = K => ({ dims: K.f.slice(), d: K.d });
function ddZero(C) { let mx = 0; for (let k = 1; k + 1 < C.dims.length; k++) { if (!C.d[k].length || !C.d[k + 1][0]) continue; const P = matmul(C.d[k], C.d[k + 1]); P.forEach(r => r.forEach(v => (mx = Math.max(mx, Math.abs(v))))); } return mx; }
/* homologi lengkap: rank ∂ atas Q dan ℤ₂ dari SNF, torsi atas ℤ */
function homology(C) {
  const N = C.dims.length, D = [];
  for (let k = 0; k <= N; k++) D[k] = k >= 1 && k < N && C.d[k] && C.d[k].length && C.d[k][0] && C.d[k][0].length ? snf(C.d[k]) : [];
  const out = [];
  for (let k = 0; k < N; k++) {
    const c = C.dims[k], rQ = rankFrom(D[k], 0), rQn = rankFrom(D[k + 1] || [], 0), r2 = rankFrom(D[k], 2), r2n = rankFrom(D[k + 1] || [], 2);
    out.push({ k: k, c: c, rankD: rQ, ker: c - rQ, im: rQn, betti: c - rQ - rQn, betti2: c - r2 - r2n, torsion: (D[k + 1] || []).filter(d => d > 1) });
  }
  return out;
}
/* kohomologi atas ℤ langsung dari δ^k = ∂_{k+1}ᵀ (SNF dari transpos, jalur terpisah dari homologi) */
function cohomology(C) {
  const N = C.dims.length, out = [], DT = [];
  for (let k = 1; k < N; k++) DT[k] = C.d[k] && C.d[k].length && C.d[k][0] && C.d[k][0].length ? snf(transpose(C.d[k])) : [];
  for (let k = 0; k < N; k++) { const c = C.dims[k], rk = rankFrom(DT[k + 1] || [], 0), rprev = rankFrom(DT[k] || [], 0);
    out.push({ k: k, ker: c - rk, im: rprev, rank: c - rk - rprev, torsion: (DT[k] || []).filter(d => d > 1), rank2: c - rankFrom(DT[k + 1] || [], 2) - rankFrom(DT[k] || [], 2) }); }
  return out;
}
const euler = C => C.dims.reduce((s, c, k) => s + (k % 2 ? -c : c), 0);
/* representatif generator H_k (homologi) atau H^k (kohomologi) atas medan F */
function reps(C, k, F, co) {
  const c = C.dims[k]; if (!c) return [];
  let Kmat, Imat;
  if (!co) { Kmat = k >= 1 ? C.d[k] : []; Imat = k + 1 < C.dims.length ? transpose(C.d[k + 1]) : []; }
  else { Kmat = k + 1 < C.dims.length ? transpose(C.d[k + 1]) : []; Imat = k >= 1 ? C.d[k] : []; } // ker δ^k, im δ^{k−1}: kolom ∂_k sebagai baris δ
  const kerV = Kmat.length && Kmat[0].length ? kernel(Kmat, c, F) : kernel([], c, F);
  const imV = (Imat || []).filter(r => r && r.some(v => v)).map(r => r.map(F.of));
  const Q = quotientBasis(kerV, imV, F);
  if (F === FZ2) return Q.map(v => v.slice());
  /* atas Q: skalakan menjadi vektor bilangan bulat primitif */
  return Q.map(v => { const L = v.reduce((l, x) => l / gcd(l, x[1]) * x[1], 1), w = v.map(x => x[0] * (L / x[1])), g = w.reduce((a, x) => gcd(a, x), 0) || 1; return w.map(x => x / g); });
}
/* cup product kokantai p dan q pada kompleks simplisial berurut */
function cup(K, p, a, q, b, mod) {
  const L = K.S[p + q] || [], out = new Array(L.length).fill(0);
  L.forEach((s, i) => { const fa = K.idx[p].get(key(s.slice(0, p + 1))), fb = K.idx[q].get(key(s.slice(p))); let v = a[fa] * b[fb]; if (mod) v = ((v % mod) + mod) % mod; out[i] = v; });
  return out;
}
const pair = (co, ch, mod) => { let s = 0; for (let i = 0; i < co.length; i++) s += co[i] * ch[i]; return mod ? ((s % mod) + mod) % mod : s; };
function coboundary(C, k, a) { const D = C.d[k + 1]; if (!D) return []; return D[0].map((_, j) => D.reduce((s, r, i) => s + r[j] * a[i], 0)); }

/* ---------- 4. Grup fundamental dari kompleks-2 ---------- */
function freeReduce(w) { const o = []; for (const x of w) { if (o.length && o[o.length - 1] === -x) o.pop(); else o.push(x); } return o; }
function cycReduce(w) { w = freeReduce(w); while (w.length > 1 && w[0] === -w[w.length - 1]) w = w.slice(1, -1); return w; }
const invW = w => w.slice().reverse().map(x => -x);
function pi1(K) {
  const V = K.S[0].length, E = K.S[1] || [], T = K.S[2] || [];
  const adj = [...Array(V)].map(() => []); E.forEach((e, i) => { adj[e[0]].push([e[1], i]); adj[e[1]].push([e[0], i]); });
  const seen = new Array(V).fill(false), tree = new Set(); let comps = 0;
  for (let s = 0; s < V; s++) { if (seen[s]) continue; comps++; seen[s] = true; const Q = [s]; while (Q.length) { const u = Q.shift(); for (const [w, i] of adj[u]) if (!seen[w]) { seen[w] = true; tree.add(i); Q.push(w); } } }
  const gen = new Map(); E.forEach((e, i) => { if (!tree.has(i)) gen.set(i, gen.size + 1); });
  const g = (a, b) => { const i = K.idx[1].get(a + ',' + b); return gen.has(i) ? [gen.get(i)] : []; };
  const rels = T.map(t => cycReduce(g(t[0], t[1]).concat(g(t[1], t[2]), invW(g(t[0], t[2]))))).filter(w => w.length);
  const s = tietze(gen.size, rels);
  return Object.assign(s, { components: comps, rawGens: gen.size, rawRels: T.length });
}
function tietze(ng, rels) {
  let gens = [...Array(ng)].map((_, i) => i + 1); rels = rels.map(cycReduce).filter(w => w.length);
  for (let guard = 0; guard < 500; guard++) {
    rels.sort((a, b) => a.length - b.length); let done = false;
    for (let ri = 0; ri < rels.length && !done; ri++) {
      const r = rels[ri];
      for (const x of gens) {
        const pos = r.reduce((o, y, i) => (Math.abs(y) === x ? o.concat(i) : o), []);
        if (pos.length !== 1) continue;
        const i = pos[0], rot = r.slice(i).concat(r.slice(0, i)), eps = Math.sign(rot[0]), w = rot.slice(1);
        const repl = eps > 0 ? invW(w) : w; // x = repl
        rels = rels.filter((_, j) => j !== ri).map(rr => cycReduce(rr.reduce((o, y) => (Math.abs(y) === x ? o.concat(y > 0 ? repl : invW(repl)) : o.concat([y])), []))).filter(rr => rr.length);
        gens = gens.filter(y => y !== x); done = true; break;
      }
    }
    if (!done) break;
  }
  const map = new Map(gens.map((x, i) => [x, i + 1]));
  rels = rels.map(r => r.map(y => Math.sign(y) * map.get(Math.abs(y))));
  /* hapus relator duplikat (sama sampai rotasi/invers) */
  const canon = w => { let best = null; for (const v of [w, invW(w)]) for (let i = 0; i < v.length; i++) { const s = v.slice(i).concat(v.slice(0, i)).join(','); if (best === null || s < best) best = s; } return best; };
  const seen = new Set(); rels = rels.filter(r => { const c = canon(r); if (seen.has(c)) return false; seen.add(c); return true; });
  return { ngen: gens.length, rels: rels, name: nameGroup(gens.length, rels) };
}
function nameGroup(n, rels) {
  if (n === 0) return 'trivial {e}';
  if (!rels.length) return n === 1 ? 'ℤ' : 'grup bebas F' + n;
  if (n === 1 && rels.length === 1 && rels[0].every(y => y === rels[0][0])) return rels[0].length === 1 ? 'trivial {e}' : 'ℤ/' + rels[0].length;
  if (n === 2 && rels.length === 1 && rels[0].length === 4) {
    const r = rels[0], a = r.map(Math.abs);
    if (a[0] === a[2] && a[1] === a[3] && a[0] !== a[1] && r[0] === -r[2] && r[1] === -r[3]) return 'ℤ × ℤ';
    /* x²y² sampai rotasi siklik dan invers: presentasi baku grup botol Klein */
    for (const v of [r, invW(r)]) for (let i = 0; i < 4; i++) { const q = v.slice(i).concat(v.slice(0, i)); if (q[0] === q[1] && q[2] === q[3] && Math.abs(q[0]) !== Math.abs(q[2])) return 'grup botol Klein ⟨a, b | a²b²⟩'; }
  }
  return null;
}
const wordText = (w, names) => (w.length ? w.map(y => (names ? names[Math.abs(y) - 1] : 'g' + Math.abs(y)) + (y < 0 ? '⁻¹' : '')).join('') : 'e');

/* ---------- 5. Triangulasi dan kompleks sel ---------- */
/* grid persegi n×m dengan identifikasi sisi: tw = {x: 'p'|'f'|null, y: 'p'|'f'|null} (p = langsung, f = dibalik) */
function gridSurface(n, m, tw) {
  const id = new Map(); let cnt = 0;
  const norm = (i, j) => {
    for (let s = 0; s < 4; s++) {
      if (i === n && tw.x) { i = 0; if (tw.x === 'f') j = m - j; }
      if (j === m && tw.y) { j = 0; if (tw.y === 'f') i = n - i; }
    }
    return i + ',' + j;
  };
  const vid = (i, j) => { const k = norm(i, j); if (!id.has(k)) id.set(k, cnt++); return id.get(k); };
  const tris = [], pos = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
    const a = vid(i, j), b = vid(i + 1, j), c = vid(i + 1, j + 1), d = vid(i, j + 1);
    tris.push([a, b, c], [a, c, d]);
  }
  for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) pos.push({ v: vid(i, j), x: i / n, y: j / m });
  return { tris: tris, pos: pos, n: n, m: m };
}
/* permukaan dari sel (CW): orientable genus g / tak terorientasi k (crosscap) dengan b komponen batas */
function surfaceCW(g, k, b) {
  const nonor = k > 0, nA = nonor ? k : 2 * g, c0 = 1 + b, c1 = nA + 2 * b, c2 = 1;
  const d1 = Array.from({ length: c0 }, () => new Array(c1).fill(0)), d2 = Array.from({ length: c1 }, () => [0]);
  for (let i = 0; i < b; i++) { const e = nA + 2 * i, c = e + 1; d1[0][e] = -1; d1[1 + i][e] = 1; d2[c][0] = 1; }
  if (nonor) for (let i = 0; i < k; i++) d2[i][0] = 2;
  return { dims: [c0, c1, c2], d: [null, d1, d2], word: nonor ? [...Array(k)].map((_, i) => 'a' + (i + 1) + 'a' + (i + 1)).join('') : [...Array(g)].map((_, i) => 'a' + (i + 1) + 'b' + (i + 1) + 'a' + (i + 1) + '⁻¹b' + (i + 1) + '⁻¹').join('') };
}
/* katalog ruang: nilai teorema + pembangun kompleks */
const T2 = () => gridSurface(3, 3, { x: 'p', y: 'p' }).tris;
const CAT = {
  titik: { name: 'titik', dim: 0, compact: true, conn: true, bd: 0, orient: null, chi: 1, pi1: 'trivial {e}', H: ['ℤ'], hom: 'titik', K: () => [[0]] },
  disk: { name: 'cakram D²', dim: 2, compact: true, conn: true, bd: 1, orient: true, chi: 1, pi1: 'trivial {e}', H: ['ℤ'], hom: 'titik', K: () => [[0, 1, 2]] },
  S1: { name: 'lingkaran S¹', dim: 1, compact: true, conn: true, bd: 0, orient: true, chi: 0, pi1: 'ℤ', H: ['ℤ', 'ℤ'], hom: 'S¹', K: () => [[0, 1], [1, 2], [0, 2]] },
  S2: { name: 'bola S²', dim: 2, compact: true, conn: true, bd: 0, orient: true, chi: 2, pi1: 'trivial {e}', H: ['ℤ', '0', 'ℤ'], hom: 'S²', K: () => [[0, 1, 2], [0, 1, 3], [0, 2, 3], [1, 2, 3]] },
  T2: { name: 'torus T²', dim: 2, compact: true, conn: true, bd: 0, orient: true, chi: 0, pi1: 'ℤ × ℤ', H: ['ℤ', 'ℤ²', 'ℤ'], hom: 'T²', K: T2, grid: { x: 'p', y: 'p' } },
  silinder: { name: 'silinder S¹×[0,1]', dim: 2, compact: true, conn: true, bd: 2, orient: true, chi: 0, pi1: 'ℤ', H: ['ℤ', 'ℤ'], hom: 'S¹', K: () => gridSurface(3, 1, { x: 'p' }).tris, grid: { x: 'p' }, gm: 1 },
  anulus: { name: 'anulus', dim: 2, compact: true, conn: true, bd: 2, orient: true, chi: 0, pi1: 'ℤ', H: ['ℤ', 'ℤ'], hom: 'S¹', K: () => gridSurface(3, 1, { x: 'p' }).tris, grid: { x: 'p' }, gm: 1 },
  mobius: { name: 'pita Möbius', dim: 2, compact: true, conn: true, bd: 1, orient: false, chi: 0, pi1: 'ℤ', H: ['ℤ', 'ℤ'], hom: 'S¹', K: () => gridSurface(3, 1, { x: 'f' }).tris, grid: { x: 'f' }, gm: 1 },
  klein: { name: 'botol Klein K', dim: 2, compact: true, conn: true, bd: 0, orient: false, chi: 0, pi1: 'grup botol Klein ⟨a, b | a²b²⟩', H: ['ℤ', 'ℤ ⊕ ℤ/2', '0'], hom: 'K', K: () => gridSurface(3, 3, { x: 'f', y: 'p' }).tris, grid: { x: 'f', y: 'p' } },
  RP2: { name: 'bidang proyektif ℝP²', dim: 2, compact: true, conn: true, bd: 0, orient: false, chi: 1, pi1: 'ℤ/2', H: ['ℤ', 'ℤ/2', '0'], hom: 'ℝP²', K: () => [[0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 5], [0, 1, 5], [1, 2, 4], [2, 3, 5], [1, 3, 4], [1, 3, 5], [2, 4, 5]] },
  tusuk: { name: 'bidang tertusuk ℝ²∖{0}', dim: 2, compact: false, conn: true, bd: 0, orient: true, chi: 0, pi1: 'ℤ', H: ['ℤ', 'ℤ'], hom: 'S¹', K: null, note: 'tidak kompak; homologi dihitung lewat retrak deformasi ke S¹' },
  delapan: { name: 'buket S¹ ∨ S¹', dim: 1, compact: true, conn: true, bd: null, orient: null, chi: -1, pi1: 'grup bebas F2', H: ['ℤ', 'ℤ²'], hom: 'S¹∨S¹', K: () => [[0, 1], [1, 2], [0, 2], [0, 3], [3, 4], [0, 4]] },
  wedge: { name: 'S¹ ∨ S¹ ∨ S²', dim: 2, compact: true, conn: true, bd: null, orient: null, chi: 2 - 2 + 0, pi1: 'grup bebas F2', H: ['ℤ', 'ℤ²', 'ℤ'], hom: 'S¹∨S¹∨S²', K: () => [[0, 1], [1, 2], [0, 2], [0, 3], [3, 4], [0, 4], [0, 5, 6], [0, 5, 7], [0, 6, 7], [5, 6, 7]] },
  bola3: { name: 'bola padat D³', dim: 3, compact: true, conn: true, bd: 1, orient: true, chi: 1, pi1: 'trivial {e}', H: ['ℤ'], hom: 'titik', K: () => [[0, 1, 2, 3]] }
};
const cplx = id => complex(CAT[id].K());
/* orientabilitas pseudomanifold-2: coba beri orientasi konsisten pada segitiga (BFS); juga cek tiap sisi di ≤ 2 segitiga */
function orientable(K) {
  const T = K.S[2] || [], E = new Map(); T.forEach((t, i) => [[t[0], t[1]], [t[1], t[2]], [t[0], t[2]]].forEach(e => { const k = key(e); (E.get(k) || E.set(k, []).get(k)).push(i); }));
  let manifold = true; for (const L of E.values()) if (L.length > 2) manifold = false;
  const sgn = new Array(T.length).fill(0), induced = (t, s, e) => { const i0 = t.indexOf(e[0]), i1 = t.indexOf(e[1]); const ord = (i1 - i0 + 3) % 3 === 1 ? 1 : -1; return s * ord; };
  let ok = true;
  for (let s0 = 0; s0 < T.length; s0++) { if (sgn[s0]) continue; sgn[s0] = 1; const Q = [s0];
    while (Q.length) { const i = Q.shift(), t = T[i];
      for (const e of [[t[0], t[1]], [t[1], t[2]], [t[0], t[2]]]) for (const j of E.get(key(e))) { if (j === i) continue; const need = -induced(t, sgn[i], e); const want = induced(T[j], 1, e) === need ? 1 : -1;
        if (!sgn[j]) { sgn[j] = want; Q.push(j); } else if (sgn[j] !== want) ok = false; } } }
  const bd = [...E.entries()].filter(([, L]) => L.length === 1).map(([k]) => k.split(',').map(Number));
  const par = new Map(), f = x => { if (!par.has(x)) par.set(x, x); return par.get(x) === x ? x : (par.set(x, f(par.get(x))), par.get(x)); };
  bd.forEach(e => par.set(f(e[0]), f(e[1]))); const roots = new Set(); bd.forEach(e => roots.add(f(e[0])));
  return { orientable: ok, pseudomanifold: manifold, boundaryEdges: bd.length, boundaryComponents: roots.size, signs: sgn };
}

/* permukaan tertriangulasi? murni berdimensi 2, tiap sisi di 1 atau 2 segitiga, link tiap verteks satu lintasan atau satu siklus.
   Bila ya, teorema klasifikasi berlaku: (komponen terhubung) orientabilitas, χ, dan banyak batas menentukan permukaan sampai homeomorfisme. */
function surfaceInfo(K) {
  if (K.dim !== 2) return { surface: false, why: 'dimensi ' + K.dim + ', bukan 2' };
  const T = K.S[2], inT = new Set(); T.forEach(t => { [[t[0]], [t[1]], [t[2]], [t[0], t[1]], [t[1], t[2]], [t[0], t[2]]].forEach(f => inT.add(key(f))); });
  for (const L of [K.S[0], K.S[1]]) for (const f of L) if (!inT.has(key(f))) return { surface: false, why: 'tidak murni: simpleks [' + f.join(',') + '] bukan sisi segitiga mana pun' };
  const ec = new Map(); T.forEach(t => [[t[0], t[1]], [t[1], t[2]], [t[0], t[2]]].forEach(e => ec.set(key(e), (ec.get(key(e)) || 0) + 1)));
  for (const [e, c] of ec) if (c > 2) return { surface: false, why: 'sisi [' + e + '] milik ' + c + ' segitiga' };
  for (const v of K.S[0].map(x => x[0])) {
    const adj = new Map(), add = (a, b) => { (adj.get(a) || adj.set(a, []).get(a)).push(b); };
    T.forEach(t => { if (!t.includes(v)) return; const o = t.filter(x => x !== v); add(o[0], o[1]); add(o[1], o[0]); });
    const deg = [...adj.values()].map(L => L.length); if (deg.some(d => d > 2)) return { surface: false, why: 'link verteks ' + v + ' bercabang' };
    const seen = new Set([adj.keys().next().value]), Q = [...seen]; while (Q.length) { const u = Q.pop(); for (const w of adj.get(u)) if (!seen.has(w)) { seen.add(w); Q.push(w); } }
    if (seen.size !== adj.size) return { surface: false, why: 'link verteks ' + v + ' tidak terhubung (titik terjepit)' };
    const ones = deg.filter(d => d === 1).length; if (ones !== 0 && ones !== 2) return { surface: false, why: 'link verteks ' + v + ' bukan lintasan atau siklus' };
  }
  const O = orientable(K), chi = K.f[0] - K.f[1] + K.f[2], comps = pi1Components(K), b = O.boundaryComponents;
  const out = { surface: true, components: comps, orientable: O.orientable, b: b, chi: chi };
  if (comps === 1) { if (O.orientable) out.g = (2 - chi - b) / 2; else out.k = 2 - chi - b; out.name = surfName(O.orientable ? out.g : 0, O.orientable ? 0 : out.k, b); }
  return out;
}
function pi1Components(K) { const V = K.S[0].length, par = [...Array(V).keys()], f = x => (par[x] === x ? x : (par[x] = f(par[x]))); (K.S[1] || []).forEach(e => { par[f(e[0])] = f(e[1]); }); return new Set(par.map((_, i) => f(i))).size; }
function surfName(g, k, b) {
  const base = k ? (k === 1 ? 'ℝP²' : k === 2 ? 'botol Klein' : 'N' + k + ' (jumlah terhubung ' + k + ' ℝP²)') : (g === 0 ? 'S²' : g === 1 ? 'T²' : 'Σ' + g + ' (genus ' + g + ')');
  const known = { '0,0,1': 'cakram D²', '0,0,2': 'anulus (silinder)', '0,1,1': 'pita Möbius' }[g + ',' + k + ',' + b];
  return known || (b ? base + ' dengan ' + b + ' lubang' : base);
}

/* kelas Wu v₁ ∈ H¹(M;ℤ₂) permukaan tertutup terhubung: v₁ ⌣ x = x ⌣ x untuk semua x (ada dan tunggal karena dualitas Poincaré ℤ₂).
   Formula Wu: w₁(TM) = v₁ dan w₂(TM) = v₁ ⌣ v₁, jadi w₂[M] ≡ χ(M) mod 2. Semua aritmetika mod 2, eksak. */
function wuClass(K) {
  const C = chain(K), a = reps(C, 1, FZ2, true), z = reps(C, 2, FZ2, false);
  if (z.length !== 1) return null;
  const n = a.length, M = a.map(x => a.map(y => pair(cup(K, 1, x, 1, y, 2), z[0], 2))), sq = M.map((r, i) => r[i]);
  /* selesaikan M v = sq atas ℤ₂ */
  const A = M.map((r, i) => r.concat([sq[i]])); let row = 0; const piv = [];
  for (let col = 0; col < n && row < n; col++) { let r = row; while (r < n && !A[r][col]) r++; if (r === n) continue; [A[row], A[r]] = [A[r], A[row]];
    for (let i = 0; i < n; i++) if (i !== row && A[i][col]) for (let j = col; j <= n; j++) A[i][j] ^= A[row][j]; piv.push(col); row++; }
  if (row < n) return { n: n, M: M, sq: sq, v: null, degenerate: true };
  const v = new Array(n).fill(0); piv.forEach((c, i) => (v[c] = A[i][n]));
  let w2 = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) w2 ^= v[i] & v[j] & M[i][j];
  return { n: n, M: M, sq: sq, v: v, w1zero: v.every(t => !t), w2: w2, basis: a };
}

const TP = { popc: popc, topoCheck: topoCheck, generate: generate, interior: interior, closure: closure, boundaryT: boundaryT, connectedT: connectedT, components: components,
  separation: separation, continuous: continuous, FINITE: FINITE, gcd: gcd, snf: snf, rankFrom: rankFrom, FQ: FQ, FZ2: FZ2, rref: rref, kernel: kernel, transpose: transpose, matmul: matmul,
  quotientBasis: quotientBasis, key: key, complex: complex, chain: chain, ddZero: ddZero, homology: homology, cohomology: cohomology, euler: euler, reps: reps, cup: cup, pair: pair,
  coboundary: coboundary, freeReduce: freeReduce, cycReduce: cycReduce, invW: invW, pi1: pi1, tietze: tietze, nameGroup: nameGroup, wordText: wordText, gridSurface: gridSurface,
  surfaceCW: surfaceCW, CAT: CAT, cplx: cplx, orientable: orientable, surfaceInfo: surfaceInfo, surfName: surfName, wuClass: wuClass };
if (typeof module === 'object' && module.exports) module.exports = TP; else root.TP = TP;
})(typeof globalThis !== 'undefined' ? globalThis : this);
