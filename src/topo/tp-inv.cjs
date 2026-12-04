/* TP (bagian 3): Topological Invariance Engine. Menyusun profil invarian sebuah ruang dan membandingkan dua ruang.
   Setiap nilai diberi asal: 'eksak' (dihitung dari kompleks dengan aritmetika bilangan bulat), 'teorema' (nilai yang dikutip
   dari teorema untuk ruang itu), atau 'tidak dihitung'. Kesimpulan "homeomorfik" hanya diberikan bila ada teorema klasifikasi. */
(function (root) {
'use strict';
const TP = (typeof module === 'object' && module.exports) ? require('./tp-geo.cjs') : root.TP;

const sup = n => String(n).split('').map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]).join('');
function grp(rank, tors) { const p = []; if (rank) p.push(rank === 1 ? 'ℤ' : 'ℤ' + sup(rank)); (tors || []).forEach(t => p.push('ℤ/' + t)); return p.length ? p.join(' ⊕ ') : '0'; }
function surfPi1(g, k, b) {
  if (b > 0) { const r = (k > 0 ? k : 2 * g) + b - 1; return r === 0 ? 'trivial {e}' : r === 1 ? 'ℤ' : 'grup bebas F' + r; }
  if (k > 0) return k === 1 ? 'ℤ/2' : k === 2 ? 'grup botol Klein ⟨a, b | a²b²⟩' : '⟨a₁…a' + k + ' | a₁²⋯a' + k + '²⟩';
  return g === 0 ? 'trivial {e}' : g === 1 ? 'ℤ × ℤ' : 'grup permukaan genus ' + g + ' ⟨a₁,b₁,…,a' + g + ',b' + g + ' | Π[aᵢ,bᵢ]⟩';
}
/* src: {cat:id} | {cw:[g,k,b]} | {cx:[[…]], name} */
function profile(src) {
  const P = { rows: {} }, put = (k, v, how, note) => (P.rows[k] = { v: v, how: how, note: note || '' });
  let C = null, K = null;
  if (src.cat) {
    const c = TP.CAT[src.cat]; P.name = c.name; P.cat = c;
    put('dim', c.dim, 'teorema'); put('compact', c.compact, 'teorema'); put('bd', c.bd, 'teorema'); put('orient', c.orient, 'teorema');
    if (c.K) { K = TP.complex(c.K()); C = TP.chain(K); } else { K = TP.cplx('S1'); C = TP.chain(K); P.viaRetract = true; }
    put('pi1', c.pi1, 'teorema');
  } else if (src.cw) {
    const [g, k, b] = src.cw; C = TP.surfaceCW(g, k, b); P.name = (k ? 'permukaan tak terorientasi N' + k : 'permukaan genus ' + g) + (b ? ' dengan ' + b + ' batas' : '');
    put('dim', 2, 'teorema'); put('compact', true, 'teorema'); put('bd', b, 'teorema'); put('orient', !k, 'teorema'); put('pi1', surfPi1(g, k, b), 'teorema'); P.surface = { g: g, k: k, b: b };
  } else {
    K = TP.complex(src.cx); C = TP.chain(K); P.name = src.name || 'kompleks sendiri';
    put('dim', K.dim, 'eksak'); put('compact', true, 'eksak', 'kompleks simplisial hingga selalu kompak');
  }
  const Hm = TP.homology(C), Co = TP.cohomology(C), how = P.viaRetract ? 'eksak (lewat retrak deformasi)' : 'eksak';
  put('comp', Hm[0].betti, how); put('chi', TP.euler(C) * (P.viaRetract ? 1 : 1), how);
  /* buang derajat atas yang nol agar ruang berdimensi berbeda tetapi sehomologi dibandingkan dengan benar */
  const trim = a => { const b = a.slice(); while (b.length > 1 && (b[b.length - 1] === 0 || b[b.length - 1] === '0')) b.pop(); return b; };
  put('H', trim(Hm.map(h => grp(h.betti, h.torsion))), how); put('bQ', trim(Hm.map(h => h.betti)), how); put('b2', trim(Hm.map(h => h.betti2)), how);
  put('Hco', trim(Co.map(h => grp(h.rank, h.torsion))), how);
  if (K) {
    if (K.dim <= 2 && !P.viaRetract) { const p = TP.pi1(K); if (!P.rows.pi1) put('pi1', p.name || ('⟨' + p.ngen + ' generator | ' + p.rels.map(r => TP.wordText(r)).join(', ') + '⟩'), 'eksak (presentasi + Tietze)'); else P.pi1calc = p; }
    if (K.dim === 2 && !P.viaRetract) { const si = TP.surfaceInfo(K); P.surfInfo = si; if (si.surface) { const o = TP.orientable(K); if (!P.rows.orient || P.rows.orient.how !== 'teorema') put('orient', o.orientable, 'eksak'); if (!P.rows.bd || P.rows.bd.how !== 'teorema') put('bd', si.b, 'eksak'); P.orientCalc = o; } }
    if (K.dim === 2 && !P.viaRetract && Hm[2] && (Hm[2].betti || Hm[2].betti2)) P.cup = cupSummary(K, C);
  }
  if (P.surface) { const s = P.surface; P.rows.genus = { v: s.k ? s.k + ' (genus tak terorientasi)' : s.g, how: 'teorema' }; }
  else if (P.rows.orient && P.rows.orient.v !== null && P.rows.dim.v === 2 && P.rows.compact.v === true && P.rows.comp.v === 1 && P.rows.bd.v !== null) {
    const chi = P.rows.chi.v, b = P.rows.bd.v; P.rows.genus = { v: P.rows.orient.v ? (2 - chi - b) / 2 : (2 - chi - b) + ' (genus tak terorientasi)', how: 'eksak (dari χ, batas, orientasi)' };
  }
  P.C = C; P.K = K; P.Hm = Hm; P.Co = Co; P.key = JSON.stringify(src);
  return P;
}
/* struktur cup H¹ × H¹ → H² atas Q (dan ℤ₂) pada kompleks-2 */
function cupSummary(K, C) {
  const out = {};
  for (const [F, mod, nm] of [[TP.FQ, 0, 'Q'], [TP.FZ2, 2, 'Z2']]) {
    const a = TP.reps(C, 1, F, true), z = TP.reps(C, 2, F, false);
    if (!z.length) { out[nm] = { nonzero: false, table: [], dimH1: a.length }; continue; }
    const tab = a.map(x => a.map(y => TP.pair(TP.cup(K, 1, x, 1, y, mod), z[0], mod)));
    out[nm] = { nonzero: tab.some(r => r.some(v => v)), table: tab, dimH1: a.length };
  }
  return out;
}
const CANON = s => /^(trivial \{e\}|ℤ|ℤ × ℤ|ℤ\/\d+|grup bebas F\d+|grup botol Klein.*|grup permukaan genus \d+.*)$/.test(s);
const fmt = v => (Array.isArray(v) ? v.join(', ') : v === true ? 'ya' : v === false ? 'tidak' : v === null || v === undefined ? '—' : String(v));
const ROWS = [
  ['dim', 'dimensi', 'homeo'], ['compact', 'kompak', 'homeo'], ['bd', 'komponen batas', 'homeo'], ['comp', 'komponen terhubung (b₀)', 'homotopi'],
  ['orient', 'terorientasi', 'homeo'], ['chi', 'karakteristik Euler χ', 'homotopi'], ['H', 'homologi H₀, H₁, … (ℤ)', 'homotopi'], ['bQ', 'Betti atas ℚ', 'homotopi'],
  ['b2', 'Betti atas ℤ₂', 'homotopi'], ['Hco', 'kohomologi H⁰, H¹, … (ℤ)', 'homotopi'], ['pi1', 'grup fundamental π₁', 'homotopi'], ['genus', 'genus', 'homeo']
];
function compare(A, B) {
  const rows = ROWS.map(([k, name, kind]) => { const a = A.rows[k], b = B.rows[k], va = a ? fmt(a.v) : '—', vb = b ? fmt(b.v) : '—';
    const known = a && b && a.v !== null && b.v !== null && a.v !== undefined && b.v !== undefined;
    let same = known ? va === vb : null;
    /* π1: nama baku saling tak isomorfik; presentasi mentah tidak dapat dibandingkan (masalah isomorfisme grup tak terputuskan) */
    if (k === 'pi1' && known && va !== vb && (!CANON(va) || !CANON(vb))) same = null;
    return { key: k, name: name, kind: kind, a: va, b: vb, howA: a ? a.how : 'tidak dihitung', howB: b ? b.how : 'tidak dihitung', same: same }; });
  const cupA = A.cup && A.cup.Q, cupB = B.cup && B.cup.Q;
  if (A.cup || B.cup) rows.push({ key: 'cup', name: 'cup H¹ × H¹ → H² (ℚ) tak nol?', kind: 'homotopi', a: cupA ? fmt(cupA.nonzero) : 'tidak ada H²', b: cupB ? fmt(cupB.nonzero) : 'tidak ada H²', howA: 'eksak', howB: 'eksak', same: cupA && cupB ? cupA.nonzero === cupB.nonzero : null });
  const difH = rows.filter(r => r.same === false && r.kind === 'homotopi'), difT = rows.filter(r => r.same === false && r.kind === 'homeo');
  let verdict, reason;
  /* permukaan sah: sel (g,k,b), entri katalog berdimensi 2 yang manifold, atau kompleks yang lolos uji link verteks */
  const surf = P => P.rows.dim.v === 2 && P.rows.compact.v === true && P.rows.comp.v === 1 && P.rows.orient && P.rows.orient.v !== null && P.rows.bd && P.rows.bd.v !== null && !!(P.surface || (P.cat && P.cat.orient !== null && P.surfInfo && P.surfInfo.surface) || (!P.cat && P.surfInfo && P.surfInfo.surface));
  if (A.key && A.key === B.key) { verdict = 'homeo'; reason = 'Sumber yang sama: peta identitas adalah homeomorfisme. Kesimpulan ini tidak berasal dari perbandingan invarian.'; }
  else if (difH.length) { verdict = 'beda-homotopi'; reason = 'Invarian homotopi berbeda (' + difH.map(r => r.name).join('; ') + '): ruang ini tidak ekuivalen homotopi, jadi juga tidak homeomorfik.'; }
  else if (difT.length) { verdict = 'beda-homeo'; reason = 'Semua invarian homotopi yang dihitung sama, tetapi invarian homeomorfisme berbeda (' + difT.map(r => r.name).join('; ') + '): tidak homeomorfik. Ruang ini mungkin ekuivalen homotopi (misalnya anulus dan lingkaran).'; }
  else if (surf(A) && surf(B)) { verdict = 'homeo'; reason = 'Keduanya permukaan kompak terhubung dengan keterorientasian, χ, dan banyak komponen batas yang sama. Menurut teorema klasifikasi permukaan kompak, keduanya homeomorfik. Kesimpulan ini datang dari teorema, bukan dari kecocokan angka saja.'; }
  else { verdict = 'tak-tentu'; reason = 'Semua invarian yang dihitung sama. Ini TIDAK membuktikan homeomorfisme atau ekuivalensi homotopi: invarian yang sama tidak selalu cukup, dan untuk kelas ruang ini tidak ada teorema klasifikasi yang dipakai di sini.'; }
  return { rows: rows, verdict: verdict, reason: reason };
}
Object.assign(TP, { grp: grp, surfPi1: surfPi1, profile: profile, cupSummary: cupSummary, compare: compare, ROWS: ROWS, fmtInv: fmt });
if (typeof module === 'object' && module.exports) module.exports = TP;
})(typeof globalThis !== 'undefined' ? globalThis : this);
