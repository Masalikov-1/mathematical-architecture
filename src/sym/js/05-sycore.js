/* Pembantu bersama halaman simetri: lencana status, matriks kompleks, warna unsur, pengenal grup kecil. */
const STS = { eks: '<span class="st st-inv">eksak</span>', num: '<span class="st st-num">numerik</span>', vis: '<span class="st st-vis">demonstrasi visual</span>', phy: '<span class="st st-phy">interpretasi fisika</span>', thm: '<span class="st st-el">teorema</span>' };
function cmx(A, nice) {
  const n = A.r.length, m = A.r[0].length, cell = (i, j) => { const z = [A.r[i][j], A.i[i][j]]; if (nice !== false && SY.fmtC) return SY.fmtC(z); /* sebelum mesin 5.3 ada: format desimal */ const fx = v => { const t = Math.abs(v) < 5e-4 ? 0 : v; return (t < 0 ? '−' : '') + Math.abs(t).toFixed(3); }; return Math.abs(z[1]) < 5e-4 ? fx(z[0]) : (Math.abs(z[0]) < 5e-4 ? '' : fx(z[0]) + (z[1] < 0 ? ' − ' : ' + ')) + (Math.abs(z[0]) < 5e-4 && z[1] < 0 ? '−' : '') + Math.abs(z[1]).toFixed(3) + 'i'; };
  let h = '<span class="cmx" style="grid-template-columns:repeat(' + m + ',auto)">'; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) h += '<span>' + cell(i, j) + '</span>'; return h + '</span>';
}
const rmx = (M, d) => cmx(SY.C(M), d === undefined ? undefined : false);
const hueOf = (i, n) => 'hsl(' + Math.round((i * 360 / Math.max(1, n)) % 360) + ',52%,' + (i % 2 ? 62 : 52) + '%)';
const ok = b => (b ? badge('ok') : badge('no'));
/* kenali grup kecil (|G| ≤ 24) lewat isomorfisme eksplisit dengan katalog */
let SMALL = null;
function identify(G) {
  if (!SMALL) { SMALL = []; for (let n = 1; n <= 12; n++) SMALL.push(n === 1 ? null : SY.Zn(n)); SMALL = SMALL.filter(Boolean);
    [SY.direct(SY.Zn(2), SY.Zn(2)), SY.Sn(3), SY.Dn(4), SY.Q8(), SY.direct(SY.Zn(2), SY.Zn(4)), SY.direct(SY.direct(SY.Zn(2), SY.Zn(2)), SY.Zn(2)), SY.An(4), SY.Dn(5), SY.Dn(6), SY.semidirect(3, 4, 2), SY.direct(SY.Zn(2), SY.Zn(6)), SY.Sn(4)].forEach(g => SMALL.push(g)); }
  if (G.n === 1) return 'trivial {e}';
  for (const H of SMALL) if (H.n === G.n && SY.isomorphism(G, H)) return H.name;
  return 'orde ' + G.n + ' (tidak ada di daftar pembanding)';
}
