/* SY (bagian 3): teori representasi.
   Representasi grup hingga ρ: G → GL(V) disimpan sebagai matriks kompleks per unsur, dibangun dari bayangan pembangkit lewat pohon BFS
   (ρ(x·s) = ρ(x)ρ(s)), lalu DIPERIKSA tuntas: ρ(gh) = ρ(g)ρ(h) untuk semua |G|² pasangan. Bayangan pembangkit yang tidak memenuhi
   relasi grup akan gagal di pemeriksaan ini, jadi katalog tidak dipercaya begitu saja.
   Karakter χ(g) = tr ρ(g); hasil kali dalam ⟨χ,ψ⟩ = (1/|G|) Σ conj(χ(g)) ψ(g). Teorema ortogonalitas berlaku untuk grup hingga atas ℂ;
   untuk grup Lie kompak analognya memakai ukuran Haar, untuk grup tak kompak tidak berlaku begitu saja. */
(function (root) {
'use strict';
const SY = (typeof module === 'object' && module.exports) ? require('./sy-lie.cjs') : root.SY;
const { C, ceye, cmul, cadd, csc, cdag, cT, ctr, cnorm, cdist, ckron, cinv, cexpm, zeros, rmul, rT, mulI } = SY;
const cx = (a, b) => [a, b || 0], cmulS = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], cconjS = a => [a[0], -a[1]], cabs = a => Math.hypot(a[0], a[1]);
const root1 = (k, n) => [Math.cos(2 * Math.PI * k / n), Math.sin(2 * Math.PI * k / n)];
/* ---------- 1. Representasi dari pembangkit ---------- */
function fromGens(G, imgs, name) {
  const d = imgs[0].r.length, M = new Array(G.n); M[0] = ceye(d);
  for (let x = 1; x < G.n; x++) M[x] = cmul(M[G.par[x]], imgs[G.via[x]]);
  return { name: name, dim: d, M: M };
}
function checkRep(G, R) { let m = cdist(R.M[0], ceye(R.dim)); for (let a = 0; a < G.n; a++) for (let b = 0; b < G.n; b++) m = Math.max(m, cdist(R.M[mulI(G, a, b)], cmul(R.M[a], R.M[b]))); return m; }
const char = R => R.M.map(ctr);
const one = G => ({ name: 'trivial', dim: 1, M: G.el.map(() => ceye(1)) });
function inner(G, a, b) { let s = [0, 0]; for (let g = 0; g < G.n; g++) { const t = cmulS(cconjS(a[g]), b[g]); s[0] += t[0]; s[1] += t[1]; } return [s[0] / G.n, s[1] / G.n]; }
const tensor = (R1, R2) => ({ name: R1.name + ' ⊗ ' + R2.name, dim: R1.dim * R2.dim, M: R1.M.map((A, g) => ckron(A, R2.M[g])) });
const dual = (G, R) => ({ name: R.name + '*', dim: R.dim, M: R.M.map((_, g) => cT(R.M[G.inv[g]])) });
function dsum(R1, R2) { const d = R1.dim + R2.dim; return { name: R1.name + ' ⊕ ' + R2.name, dim: d, M: R1.M.map((A, g) => { const B = R2.M[g], r = zeros(d), i = zeros(d);
  for (let a = 0; a < R1.dim; a++) for (let b = 0; b < R1.dim; b++) { r[a][b] = A.r[a][b]; i[a][b] = A.i[a][b]; }
  for (let a = 0; a < R2.dim; a++) for (let b = 0; b < R2.dim; b++) { r[R1.dim + a][R1.dim + b] = B.r[a][b]; i[R1.dim + a][R1.dim + b] = B.i[a][b]; } return C(r, i); }) }; }
/* Sym² dan Λ² lewat basis ortonormal (e_a⊗e_b ± e_b⊗e_a)/√2 di V⊗V */
function symAlt(R, alt) {
  const d = R.dim, cols = [];
  for (let a = 0; a < d; a++) for (let b = a + (alt ? 1 : 0); b < d; b++) { const v = new Array(d * d).fill(0); if (a === b) v[a * d + a] = 1; else { v[a * d + b] = Math.SQRT1_2; v[b * d + a] = alt ? -Math.SQRT1_2 : Math.SQRT1_2; } cols.push(v); }
  const Q = C(rT(cols)), Qt = cdag(Q), T = tensor(R, R);
  return { name: (alt ? 'Λ²' : 'Sym²') + '(' + R.name + ')', dim: cols.length, M: T.M.map(A => cmul(cmul(Qt, A), Q)) };
}
/* representasi permutasi dari aksi (larik permutasi per unsur) */
function permRep(act, name) { const m = act[0].length; return { name: name || 'permutasi', dim: m, M: act.map(p => { const r = zeros(m); p.forEach((j, i) => (r[j][i] = 1)); return C(r); }) }; }
function regularRep(G) { return permRep(G.el.map((_, g) => [...Array(G.n).keys()].map(x => mulI(G, g, x))), 'reguler'); }
/* bagian "standar": komplemen ortogonal (1,…,1) pada representasi permutasi */
function standardOf(P, name) {
  const m = P.dim, B = []; for (let k = 1; k < m; k++) { const v = new Array(m).fill(0); for (let i = 0; i < k; i++) v[i] = 1; v[k] = -k; const s = Math.sqrt(k * (k + 1)); B.push(v.map(x => x / s)); }
  const Q = C(rT(B)), Qt = cdag(Q); return { name: name || 'standar', dim: m - 1, M: P.M.map(A => cmul(cmul(Qt, A), Q)) };
}
const scaleRep = (R, chi1, name) => ({ name: name, dim: R.dim, M: R.M.map((A, g) => csc(A, chi1[g])) });
/* karakter berdimensi 1 dari G/[G,G]: cari semua homomorfisme ke akar satuan, diverifikasi */
function linearChars(G) {
  const D = SY.genSub(G, [...new Set(G.el.flatMap((_, a) => G.el.map((__, b) => SY.mulI(G, SY.mulI(G, a, b), SY.mulI(G, G.inv[a], G.inv[b])))))]), Q = SY.quotient(G, D), gens = smallGensQ(Q), out = [];
  const ord = x => { let k = 1, y = x; while (y !== 0) { y = Q.tab[y * Q.n + x]; k++; } return k; }, os = gens.map(ord);
  const par = new Int32Array(Q.n).fill(-2), via = new Int32Array(Q.n), order = [0]; par[0] = -1; for (let q = 0; q < order.length; q++) gens.forEach((s, k) => { const y = Q.tab[order[q] * Q.n + s]; if (par[y] === -2) { par[y] = order[q]; via[y] = k; order.push(y); } });
  const ks = new Array(gens.length).fill(0);
  for (;;) {
    const val = new Array(Q.n); val[0] = [1, 0]; for (let t = 1; t < order.length; t++) { const y = order[t]; val[y] = cmulS(val[par[y]], root1(ks[via[y]], os[via[y]])); }
    let ok = true; for (let a = 0; a < Q.n && ok; a++) for (let b = 0; b < Q.n && ok; b++) { const p = cmulS(val[a], val[b]), r = val[Q.tab[a * Q.n + b]]; ok = Math.hypot(p[0] - r[0], p[1] - r[1]) < 1e-9; }
    if (ok) { const v = G.el.map((_, g) => val[Q.cos.of[g]]); if (!out.some(w => w.every((z, g) => Math.hypot(z[0] - v[g][0], z[1] - v[g][1]) < 1e-9))) out.push(v); }
    let k = 0; while (k < ks.length) { ks[k]++; if (ks[k] < os[k]) break; ks[k] = 0; k++; } if (k === ks.length) break;
  }
  return out.map((v, k) => ({ name: k === 0 ? 'trivial' : 'χ' + SY.SUBD(k), dim: 1, M: v.map(z => C([[z[0]]], [[z[1]]])) }));
}
function smallGensQ(Q) { const gens = []; let S = new Set([0]); const close = () => { const T = new Set([0]), q = [0]; while (q.length) { const x = q.pop(); for (const s of gens) { const y = Q.tab[x * Q.n + s]; if (!T.has(y)) { T.add(y); q.push(y); } } } return T; };
  while (S.size < Q.n) { let best = -1; for (let x = 0; x < Q.n; x++) if (!S.has(x)) { best = x; break; } gens.push(best); S = close(); } return gens; }
/* ---------- 2. Katalog representasi tak tereduksi per grup ---------- */
const rot2 = t => C([[Math.cos(t), -Math.sin(t)], [Math.sin(t), Math.cos(t)]]);
function irreps(G) {
  const lin = linearChars(G), out = lin.slice(), id = G.id;
  const P = G.kind === 'perm' ? permRep(G.el, 'permutasi') : null;
  if (/^D\d+$/.test(id)) { const n = G.deg; for (let k = 1; k < n / 2; k++) out.push(Object.assign(fromGens(G, [rot2(2 * Math.PI * k / n), C([[1, 0], [0, -1]])], 'ρ' + SY.SUBD(k)), { dim: 2 })); }
  else if (id === 'S3' || id === 'S4' || id === 'A4' || id === 'A5') {
    out.push(standardOf(P, 'standar'));
    if (id === 'S4') {
      const sgn = lin.find(r => r.M.some(m => m.r[0][0] < -0.5)); out.push(scaleRep(standardOf(P), sgn.M.map(m => [m.r[0][0], 0]), 'standar ⊗ sign'));
      const pairs = [[[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]]], key = pr => pr.map(x => x.slice().sort().join('')).sort().join('|');
      const act = G.el.map(p => pairs.map(pr => pairs.findIndex(q => key(q) === key(pr.map(x => x.map(i => p[i])))))), S3 = SY.Sn(3), std3 = standardOf(permRep(S3.el));
      const idx = p => S3.el.findIndex(q => q.join() === p.join());
      out.push({ name: '2 (lewat S₄ → S₃)', dim: 2, M: act.map(p => std3.M[idx(p)]) });
    }
    if (id === 'A5') {
      /* aksi konjugasi pada 6 subgrup Sylow-5 → bagian standar = irrep berdimensi 5 */
      const syl = []; for (let g = 0; g < G.n; g++) if (SY.orderOf(G, g) === 5) { const H = SY.genSub(G, [g]); if (!syl.some(s => s.join() === H.join())) syl.push(H); }
      const act = G.el.map((_, g) => syl.map(H => { const K = H.map(h => SY.conj(G, g, h)).sort((a, b) => a - b).join(); return syl.findIndex(s => s.join() === K); }));
      out.push(standardOf(permRep(act), '5 (dari 6 subgrup Sylow-5)'));
      const ico = icosahedralRep(G); out.push(ico[0], ico[1]);
    }
  } else if (id === 'Q8') out.push(fromGens(G, [C(zeros(2), [[1, 0], [0, -1]]), C([[0, 1], [-1, 0]])], '2 (kuaternion)'));
  else if (id === 'SD3_4_2') { const w = root1(1, 3); out.push(fromGens(G, [C([[w[0], 0], [0, w[0]]], [[w[1], 0], [0, -w[1]]]), C([[0, 1], [1, 0]])], '2 (lewat D₃)'), fromGens(G, [C([[w[0], 0], [0, w[0]]], [[w[1], 0], [0, -w[1]]]), C([[0, -1], [1, 0]])], '2 (setia)')); }
  else if (id === 'SD7_3_2') { for (const e of [[1, 2, 4], [3, 6, 5]]) { const z = e.map(k => root1(k, 7)); out.push(fromGens(G, [C([[z[0][0], 0, 0], [0, z[1][0], 0], [0, 0, z[2][0]]], [[z[0][1], 0, 0], [0, z[1][1], 0], [0, 0, z[2][1]]]), C([[0, 1, 0], [0, 0, 1], [1, 0, 0]])], '3 (ζ^' + e.join(', ζ^') + ')')); } }
  else if (id === 'O' || id === 'T' || id === 'Td') { const H = SY.build(id === 'T' ? 'A4' : 'S4'), f = SY.isomorphism(G, H); out.push({ name: 'vektor ℝ³ (alami)', dim: 3, M: G.el.map(m => C(m)), natural: true }); irreps(H).filter(r => r.dim > 1).forEach(r => out.push({ name: r.name + ' (tarik balik dari ' + H.name + ')', dim: r.dim, M: G.el.map((_, g) => r.M[f[g]]) })); }
  /* pastikan setiap katalog memang homomorfisme; buang duplikat karakter (mis. representasi alami O sama dengan salah satu tarikan balik) */
  const res = []; out.forEach(r => { if (checkRep(G, r) > 1e-9) throw new Error('katalog ' + r.name + ' bukan homomorfisme'); const ch = char(r); if (!res.some(s => maxDiff(char(s), ch) < 1e-9)) res.push(r); });
  return res;
}
const maxDiff = (a, b) => a.reduce((m, z, i) => Math.max(m, Math.hypot(z[0] - b[i][0], z[1] - b[i][1])), 0);
/* A₅ ≅ grup rotasi ikosahedron: dua representasi berdimensi 3 (sekawan Galois lewat konjugasi oleh transposisi) */
function icosahedralRep(G) {
  const ph = (1 + Math.sqrt(5)) / 2, ax = (v, t) => { const n = Math.hypot(v[0], v[1], v[2]), [x, y, z] = v.map(c => c / n), c = Math.cos(t), s = Math.sin(t), k = 1 - c;
    return [[c + x * x * k, x * y * k - z * s, x * z * k + y * s], [y * x * k + z * s, c + y * y * k, y * z * k - x * s], [z * x * k - y * s, z * y * k + x * s, c + z * z * k]]; };
  const key = M => M.map(r => r.map(v => Math.round(v * 1e8)).join(',')).join(';'), I3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  const Icos = SY.makeGroup({ name: 'I', gens: [ax([0, 1, ph], 2 * Math.PI / 5), ax([1, 1, 1], 2 * Math.PI / 3)], mul: SY.m3mul, key: key, id: I3, kind: 'mat3', fmt: (x, i) => String(i) });
  const f = SY.isomorphism(G, Icos); if (!f) throw new Error('A₅ tidak isomorfik dengan grup ikosahedron?');
  const R1 = { name: '3 (rotasi ikosahedron)', dim: 3, M: G.el.map((_, g) => C(Icos.el[f[g]])) };
  const t = [1, 0, 2, 3, 4], tInv = t, conjIdx = g => G.el.findIndex(q => q.join() === SY.pmul(SY.pmul(t, G.el[g]), tInv).join());
  return [R1, { name: "3′ (sekawan: g ↦ (1 2)g(1 2))", dim: 3, M: G.el.map((_, g) => R1.M[conjIdx(g)]) }];
}
/* ---------- 3. Tabel karakter dan pemeriksaannya ---------- */
function charTable(G) {
  const cls = SY.classes(G), irr = irreps(G), rows = irr.map(r => { const ch = char(r); return cls.map(c => ch[c[0]]); });
  const sizes = cls.map(c => c.length), n = G.n;
  let rowOrth = 0; for (let a = 0; a < irr.length; a++) for (let b = 0; b < irr.length; b++) { let s = [0, 0]; for (let k = 0; k < cls.length; k++) { const t = cmulS(cconjS(rows[a][k]), rows[b][k]); s[0] += sizes[k] * t[0]; s[1] += sizes[k] * t[1]; } rowOrth = Math.max(rowOrth, Math.hypot(s[0] / n - (a === b ? 1 : 0), s[1] / n)); }
  let colOrth = 0; for (let k = 0; k < cls.length; k++) for (let l = 0; l < cls.length; l++) { let s = [0, 0]; for (let a = 0; a < irr.length; a++) { const t = cmulS(cconjS(rows[a][k]), rows[a][l]); s[0] += t[0]; s[1] += t[1]; } colOrth = Math.max(colOrth, Math.hypot(s[0] - (k === l ? n / sizes[k] : 0), s[1])); }
  const sumd2 = irr.reduce((s, r) => s + r.dim * r.dim, 0);
  return { cls: cls, irr: irr, rows: rows, sizes: sizes, rowOrth: rowOrth, colOrth: colOrth, sumd2: sumd2, complete: sumd2 === n && irr.length === cls.length, divides: irr.every(r => n % r.dim === 0) };
}
/* dekomposisi: m_i = ⟨χ_i, χ_V⟩ (harus bilangan bulat tak negatif) */
function decompose(G, R, irr) { const ch = char(R); return irr.map(r => { const m = inner(G, char(r), ch); return { name: r.name, dim: r.dim, m: m[0], err: Math.max(Math.abs(m[0] - Math.round(m[0])), Math.abs(m[1])) }; }); }
/* proyektor isotipik P_i = (d_i/|G|) Σ conj χ_i(g) ρ(g) */
function projector(G, R, irr) { const ch = char(irr); let P = csc(R.M[0], 0); for (let g = 0; g < G.n; g++) P = cadd(P, csc(R.M[g], cconjS(ch[g]))); return csc(P, irr.dim / G.n); }
function rankC(A, tol) { /* rank lewat eliminasi pada matriks real 2n×2n yang setara */
  const n = A.r.length, M = []; for (let i = 0; i < n; i++) { M.push(A.r[i].concat(A.i[i].map(v => -v))); } for (let i = 0; i < n; i++) M.push(A.i[i].concat(A.r[i]));
  let r = 0; const m = M.length, c2 = M[0].length; for (let c = 0; c < c2 && r < m; c++) { let p = r; for (let i = r + 1; i < m; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i; if (Math.abs(M[p][c]) < (tol || 1e-9)) continue; [M[p], M[r]] = [M[r], M[p]]; for (let i = r + 1; i < m; i++) { const f = M[i][c] / M[r][c]; for (let k = c; k < c2; k++) M[i][k] -= f * M[r][k]; } r++; }
  return r / 2;
}
/* lemma Schur lewat perataan T̄ = (1/|G|) Σ ρ_W(g) T ρ_V(g)⁻¹ */
function schurAverage(G, RV, RW, T) { let S = csc(cmul(cmul(RW.M[0], T), RV.M[0]), 0); for (let g = 0; g < G.n; g++) S = cadd(S, cmul(cmul(RW.M[g], T), RV.M[G.inv[g]])); return csc(S, 1 / G.n); }
/* induksi dari subgrup H (larik indeks) dan reciprositas Frobenius */
function induceChar(G, H, chiH) { const inH = new Map(H.map((h, k) => [h, k])); return G.el.map((_, g) => { let s = [0, 0]; for (let x = 0; x < G.n; x++) { const y = SY.conj(G, G.inv[x], g), k = inH.get(y); if (k !== undefined) { s[0] += chiH[k][0]; s[1] += chiH[k][1]; } } return [s[0] / H.length, s[1] / H.length]; }); }
/* ---------- 4. Representasi aljabar Lie dan grup Lie kompak ---------- */
/* spin-j untuk 𝔰𝔲(2): J_z, J_±, J_x, J_y (j setengah bulat, 2j bulat) */
function spinJ(j2) {
  const d = j2 + 1, m = k => j2 / 2 - k, Jz = zeros(d), Jp = zeros(d);
  for (let k = 0; k < d; k++) { Jz[k][k] = m(k); if (k > 0) Jp[k - 1][k] = Math.sqrt(j2 / 2 * (j2 / 2 + 1) - m(k) * (m(k) + 1)); }
  const Jm = rT(Jp), Jx = C(Jp.map((r, a) => r.map((v, b) => (v + Jm[a][b]) / 2))), Jy = C(zeros(d), Jp.map((r, a) => r.map((v, b) => -(v - Jm[a][b]) / 2)));
  return { d: d, Jx: Jx, Jy: Jy, Jz: C(Jz), Jp: C(Jp), Jm: C(Jm) };
}
/* uraian Clebsch–Gordan j₁ ⊗ j₂ lewat himpunan bobot (eksak, bilangan bulat 2m) */
function cgDecompose(j2a, j2b) {
  const cnt = new Map(); for (let a = -j2a; a <= j2a; a += 2) for (let b = -j2b; b <= j2b; b += 2) cnt.set(a + b, (cnt.get(a + b) || 0) + 1);
  const out = []; for (;;) { const ws = [...cnt.entries()].filter(e => e[1] > 0).map(e => e[0]); if (!ws.length) break; const hw = Math.max.apply(null, ws); out.push(hw); for (let w = -hw; w <= hw; w += 2) cnt.set(w, cnt.get(w) - 1); }
  return out; /* daftar 2J */
}
const chiSpin = (j2, th) => { let s = 0; for (let m = -j2; m <= j2; m += 2) s += Math.cos(m * th / 2); return s; };
/* ---------- 5. Diagram Young ---------- */
function partitions(n, max) { max = max === undefined ? n : max; if (n === 0) return [[]]; const out = []; for (let k = Math.min(n, max); k >= 1; k--) partitions(n - k, k).forEach(p => out.push([k].concat(p))); return out; }
const conjP = la => { const out = []; for (let j = 0; j < (la[0] || 0); j++) out.push(la.filter(r => r > j).length); return out; };
function hooks(la) { const c = conjP(la); return la.map((r, i) => [...Array(r).keys()].map(j => r - j - 1 + c[j] - i)); }
const fact = n => (n <= 1 ? 1 : n * fact(n - 1));
const fLambda = la => fact(la.reduce((s, x) => s + x, 0)) / hooks(la).flat().reduce((p, h) => p * h, 1);
/* dim S_λ(ℂ^d) = Π (d + j − i)/h(i,j) (rumus hook-content), eksak sebagai rasio bilangan bulat */
function dimGL(la, d) { const H = hooks(la); let num = 1, den = 1; la.forEach((r, i) => { for (let j = 0; j < r; j++) { num *= d + j - i; den *= H[i][j]; } }); return num / den; }
/* ---------- 6. U_q(𝔰𝔩₂) dan aljabar Hopf ℂ[G] ---------- */
const qint = (k, q) => (Math.abs(q - 1) < 1e-12 ? k : (Math.pow(q, k) - Math.pow(q, -k)) / (q - 1 / q));
function uqModule(n, q) {
  const d = n + 1, K = zeros(d), Ki = zeros(d), Em = zeros(d), Fm = zeros(d);
  for (let i = 0; i < d; i++) { K[i][i] = Math.pow(q, n - 2 * i); Ki[i][i] = 1 / K[i][i]; if (i > 0) Em[i - 1][i] = qint(n - i + 1, q); if (i < n) Fm[i + 1][i] = qint(i + 1, q); }
  return { K: C(K), Ki: C(Ki), E: C(Em), F: C(Fm), d: d };
}
function uqRelations(M, q) {
  const { K, Ki, E, F } = M, H = Math.abs(q - 1) < 1e-12 ? null : csc(cadd(K, Ki, -1), 1 / (q - 1 / q));
  const r1 = cdist(cmul(cmul(K, E), Ki), csc(E, q * q)), r2 = cdist(cmul(cmul(K, F), Ki), csc(F, 1 / (q * q))), r3 = H ? cdist(SY.cbr(E, F), H) : 0;
  return { KEK: r1, KFK: r2, EF: r3 };
}
/* koproduk (konvensi Kassel): Δ(E) = E⊗K + 1⊗E, Δ(F) = F⊗1 + K⁻¹⊗F, Δ(K) = K⊗K; diuji sebagai homomorfisme pada V ⊗ W */
function uqTensor(A, B) { const IA = ceye(A.d), IB = ceye(B.d); return { d: A.d * B.d, K: ckron(A.K, B.K), Ki: ckron(A.Ki, B.Ki), E: cadd(ckron(A.E, B.K), ckron(IA, B.E)), F: cadd(ckron(A.F, IB), ckron(A.Ki, B.F)) }; }
function hopfGroupAlgebra(G) {
  /* ℂ[G]: basis g, Δg = g⊗g, ε(g) = 1, S(g) = g⁻¹. Aksioma diperiksa pada semua unsur basis lewat tabel grup. */
  let antipode = true; for (let g = 0; g < G.n; g++) antipode = antipode && mulI(G, G.inv[g], g) === 0 && mulI(G, g, G.inv[g]) === 0;
  /* ℂ(G) = fungsi pada G: Δ(δ_g) = Σ_{hk=g} δ_h⊗δ_k, ε(δ_g) = [g = e], S(δ_g) = δ_{g⁻¹}.
     koasosiatif ⇔ himpunan {(a,b,c): (ab)c = g} = {(a,b,c): a(bc) = g}; antipode: m(S⊗id)Δ(δ_g) = Σ_{hk=g, k=h⁻¹} δ_k = [g=e]·1 */
  let coassoc = true; for (let a = 0; a < G.n && coassoc; a++) for (let b = 0; b < G.n && coassoc; b++) for (let c = 0; c < G.n; c++) if (mulI(G, mulI(G, a, b), c) !== mulI(G, a, mulI(G, b, c))) { coassoc = false; break; }
  let antiDual = true; for (let g = 0; g < G.n; g++) { let cnt = 0; for (let h = 0; h < G.n; h++) { const k = G.inv[h]; if (mulI(G, h, k) === g) cnt++; } antiDual = antiDual && cnt === (g === 0 ? G.n : 0); }
  let cocomm = true; for (let a = 0; a < G.n && cocomm; a++) for (let b = 0; b < G.n; b++) if (mulI(G, a, b) !== mulI(G, b, a)) { cocomm = false; break; }
  return { antipode: antipode, dualCoassoc: coassoc, dualAntipode: antiDual, dualCocommutative: cocomm };
}
/* format bilangan aljabar sederhana: a + b√k (a, b kelipatan 1/2), k ∈ {1,2,3,5,7} */
function fmtReal(x) {
  if (Math.abs(x) < 1e-9) return '0';
  for (const k of [1, 5, 3, 2, 7]) for (const den of [1, 2]) for (let b = -8; b <= 8; b++) {
    if ((k === 1) !== (b === 0)) continue;
    const a = x * den - (k > 1 ? b * Math.sqrt(k) : 0), A = Math.round(a);
    if (Math.abs(a - A) > 1e-9 || Math.abs(A) > 16) continue;
    if (den === 2 && A % 2 === 0 && b % 2 === 0) continue;
    const S = v => String(v).replace('-', '−'), rt = b ? (Math.abs(b) === 1 ? '' : Math.abs(b)) + '√' + k : '';
    const num = A ? S(A) + (b ? (b > 0 ? ' + ' : ' − ') + rt : '') : (b ? (b < 0 ? '−' : '') + rt : S(A));
    return den === 1 ? num : (A && b ? '(' + num + ')/2' : num + '/2');
  }
  return x.toFixed(4).replace('-', '−');
}
function fmtC(z) { const re = Math.abs(z[0]) < 1e-9 ? 0 : z[0], im = Math.abs(z[1]) < 1e-9 ? 0 : z[1]; if (!im) return fmtReal(re);
  const fi = fmtReal(Math.abs(im)), ip = fi === '1' ? 'i' : /^\d+$/.test(fi) ? fi + 'i' : 'i' + (/^[\d√]/.test(fi) && !/[()]/.test(fi) ? fi : '·' + fi); return re ? fmtReal(re) + (im > 0 ? ' + ' : ' − ') + ip : (im < 0 ? '−' : '') + ip; }

Object.assign(SY, { cx: cx, cmulS: cmulS, cconjS: cconjS, cabs: cabs, root1: root1, fromGens: fromGens, checkRep: checkRep, char: char, one: one, inner: inner, tensor: tensor, dual: dual, dsum: dsum,
  symAlt: symAlt, permRep: permRep, regularRep: regularRep, standardOf: standardOf, linearChars: linearChars, irreps: irreps, charTable: charTable, decompose: decompose, projector: projector, rankC: rankC,
  schurAverage: schurAverage, induceChar: induceChar, spinJ: spinJ, cgDecompose: cgDecompose, chiSpin: chiSpin, partitions: partitions, conjP: conjP, hooks: hooks, fact: fact, fLambda: fLambda, dimGL: dimGL,
  qint: qint, uqModule: uqModule, uqRelations: uqRelations, uqTensor: uqTensor, hopfGroupAlgebra: hopfGroupAlgebra, fmtReal: fmtReal, fmtC: fmtC, maxDiff: maxDiff });
if (typeof module === 'object' && module.exports) module.exports = SY;
})(typeof globalThis !== 'undefined' ? globalThis : this);
