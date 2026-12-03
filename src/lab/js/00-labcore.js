/* ---------- inti antarmuka laboratorium ---------- */
const PROOF_OF = { dist: 'pf-metric', dot: 'pf-metric', angle: 'pf-sim', lenRatio: 'pf-sim', shape: 'pf-sim', circle: 'pf-sim', area: 'pf-det', sarea: 'pf-det', vol: 'pf-det', svol: 'pf-det', orient: 'pf-det', detV: 'pf-det', coplanar: 'pf-det', areaRatio: 'pf-ratio', parallel: 'pf-parallel', segRatio: 'pf-affcomb', affComb: 'pf-affcomb', collinear: 'pf-incidence', incidence: 'pf-incidence', concurrent: 'pf-incidence', crossRatio: 'pf-cross', conicNondeg: 'pf-conic', conicAffType: 'pf-conic', rank: 'pf-linear', kerDim: 'pf-linear', origin: 'pf-origin' };
const FAMN = { A: 'Euklides', B: 'kesebangunan', C: 'afin', D: 'proyektif', E: 'aljabar linear' };
const VERD = { invariant: ['st-inv', 'invarian'], element: ['st-el', 'sama: unsur khusus'], coincidence: ['st-num', 'sama secara numerik'], changed: ['st-chg', 'berubah'], undef: ['st-undef', 'tak terdefinisi'], inconsistent: ['st-bad', 'inkonsistensi'] };
const gnm = id => MX.G[id].name;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function fnum(x) { if (!isFinite(x)) return '∞'; const a = Math.abs(x); if (a !== 0 && (a < 1e-4 || a >= 1e5)) return x.toExponential(3).replace('-', '−'); return (a < 5e-13 ? 0 : x).toFixed(4).replace('-', '−'); }
function fv(v) { if (typeof v === 'boolean') return v ? 'ya' : 'tidak'; if (typeof v === 'string') return esc(v); if (Array.isArray(v)) return '(' + v.map(fnum).join(', ') + ')'; return fnum(v); }
function mxN(M, d) { return mxHTML(M, d === undefined ? 3 : d); }

function valTxt(r, side) { const o = r[side]; if (!o.ok) return '—'; if (r.key === 'affComb') return Math.abs(o.v) < 1e-12 ? '0 (sisa ' + fnum(o.v) + ')' : fnum(o.v); return fv(o.v); }
function rowsHTML(rows, sel) {
  return rows.map((r, i) => {
    const v = VERD[r.verdict]; const why = !r.orig.ok ? r.orig.why : (!r.trans.ok ? r.trans.why : '');
    const dif = r.diff === null ? (r.num === 'same' ? 'sama' : r.num === 'diff' ? 'beda' : '') : (r.key === 'affComb' ? '' : 'Δ = ' + fnum(r.diff));
    return '<tr data-i="' + i + '"' + (i === sel ? ' class="sel"' : '') + '><td data-l="Sifat"><span class="fam" title="' + FAMN[r.fam] + '">' + r.fam + '</span><button class="pb" type="button" aria-label="Buka bukti: ' + esc(r.label) + '">' + esc(r.label) + '</button></td>' +
      '<td data-l="Nilai" class="vv">' + valTxt(r, 'orig') + '<br>→ ' + valTxt(r, 'trans') + (dif ? '<br><small>' + dif + '</small>' : '') + '</td>' +
      '<td data-l="Status"><span class="st ' + v[0] + '">' + v[1] + '</span><br><small>' + (r.thm ? 'teorema: dijamin untuk G' : 'teorema: tidak dijamin untuk G') + (why ? '; ' + esc(why) : '') + '</small></td></tr>';
  }).join('');
}
function proofHTML(row, gid) {
  const t = D.getElementById(PROOF_OF[row.key]); const body = t ? t.innerHTML : '';
  const list = (MX.PRESERVE[row.key] || []).filter(h => MX.G[h].dim === MX.G[gid].dim).map(gnm).join(', ') || 'tidak ada grup di katalog dimensi ini';
  let st;
  if (row.thm) st = 'Untuk G = ' + gnm(gid) + ': <b>dijamin</b> oleh teorema di bawah. Grup yang menjaminnya: ' + list + '.';
  else {
    st = 'Untuk G = ' + gnm(gid) + ': <b>tidak dijamin</b>. Sifat ini dijamin hanya di: ' + list + '.';
    if (row.verdict === 'element') st += ' Unsur yang dipilih kebetulan juga anggota ' + row.via.map(gnm).join(', ') + ', jadi nilainya sama untuk unsur ini saja.';
    else if (row.verdict === 'changed') st += ' Unsur yang dipilih adalah contoh penyangkal: nilainya berubah.';
    else if (row.verdict === 'coincidence') st += ' Nilainya sama untuk unsur ini, tetapi itu bukti numerik, bukan teorema.';
  }
  const num = row.orig.ok && row.trans.ok ? 'Numerik: awal ' + fv(row.orig.v) + ', sesudah ' + fv(row.trans.v) + (row.diff !== null ? ', selisih ' + fnum(row.diff) : '') + ' (dibandingkan tanpa pembulatan, toleransi relatif 10⁻⁹).' : 'Numerik: ' + esc(!row.orig.ok ? row.orig.why : row.trans.why) + '.';
  return '<h4>Mengapa ini invarian? ' + esc(row.name) + '</h4><p class="pst">' + st + '<br>' + num + '</p>' + body;
}
const ROTK = { aa: ['az', 'el', 'th'], eu: ['ya', 'pi', 'ro'], q: ['qw', 'qx', 'qy', 'qz'] };
function paramUI(box, gid, p, prefix, onChange) {
  const g = MX.G[gid]; box.innerHTML = ''; const hasR = g.params.some(s => s.type === 'rmode');
  g.params.forEach(s => {
    if (s.type === 'rmode') return;
    if (hasR && ['az', 'el', 'th', 'ya', 'pi', 'ro', 'qw', 'qx', 'qy', 'qz'].indexOf(s.k) >= 0 && ROTK[p.rmode].indexOf(s.k) < 0) return;
    const id = prefix + '-' + s.k;
    if (s.type === 'bool') {
      const l = D.createElement('label'); l.className = 'chk'; l.innerHTML = '<input type="checkbox" id="' + id + '"' + (p[s.k] ? ' checked' : '') + '> ' + esc(s.label); box.appendChild(l);
      l.querySelector('input').addEventListener('change', e => { p[s.k] = e.target.checked; onChange(); });
    } else if (s.type === 'matrix') {
      const w = D.createElement('div'); w.className = 'mtx-wrap'; w.innerHTML = '<span>' + esc(s.label) + ' =</span>';
      const m = D.createElement('div'); m.className = 'mtx-in'; m.style.gridTemplateColumns = 'repeat(' + s.cols + ',auto)';
      for (let i = 0; i < s.rows; i++) for (let j = 0; j < s.cols; j++) { const inp = D.createElement('input'); inp.type = 'number'; inp.step = '0.1'; inp.id = id + '-' + i + j; inp.value = +p[s.k][i][j].toFixed(4); inp.setAttribute('aria-label', s.label + ' baris ' + (i + 1) + ' kolom ' + (j + 1)); inp.addEventListener('input', () => { p[s.k][i][j] = inp.value === '' ? NaN : +inp.value; onChange(); }); if (s.cols === 4 && j === 3 || s.cols === 3 && s.rows === 2 && j === 2) inp.style.marginLeft = '10px'; m.appendChild(inp); }
      w.appendChild(m); box.appendChild(w);
    } else {
      const l = D.createElement('label'); l.className = 'rng';
      l.innerHTML = '<span>' + esc(s.label) + '</span><input type="range" id="' + id + '" min="' + s.min + '" max="' + s.max + '" step="' + s.step + '" value="' + p[s.k] + '"><output>' + fnum(p[s.k]).replace(/\.?0+$/, '') + (s.unit || '') + '</output>';
      box.appendChild(l); const inp = l.querySelector('input'), out = l.querySelector('output');
      inp.addEventListener('input', () => { p[s.k] = +inp.value; out.textContent = (+inp.value).toFixed(s.step < 0.1 ? 2 : s.step < 1 ? 1 : 0) + (s.unit || ''); onChange(); });
    }
  });
}
function identityParams(gid, p) {
  const q = JSON.parse(JSON.stringify(p));
  MX.G[gid].params.forEach(s => {
    if (s.type === 'matrix') q[s.k] = Array.from({ length: s.rows }, (_, i) => Array.from({ length: s.cols }, (_, j) => (i === j ? 1 : 0)));
    else if (s.type === 'bool') q[s.k] = false;
    else if (s.k === 's' || s.k === 'qw') q[s.k] = 1;
    else if (['qx', 'qy', 'qz', 'th', 'k', 'tx', 'ty', 'tz', 'ya', 'pi', 'ro'].indexOf(s.k) >= 0) q[s.k] = 0;
  });
  return q;
}
function segBtns(group, items, cur, onPick) {
  group.innerHTML = items.map(it => '<button class="btn" type="button" data-v="' + it[0] + '" aria-pressed="' + (it[0] === cur) + '">' + esc(it[1]) + '</button>').join('');
  $$('button', group).forEach(b => b.addEventListener('click', () => { $$('button', group).forEach(o => o.setAttribute('aria-pressed', o === b ? 'true' : 'false')); onPick(b.dataset.v); }));
}
function setPressed(group, v, attr) { $$('button', group).forEach(o => o.setAttribute('aria-pressed', o.dataset[attr || 'v'] === v ? 'true' : 'false')); }
/* peta homogen → layar, dengan pemutusan ketika w berganti tanda */
function hpath(M, pts, V) {
  const out = []; let pw = null;
  for (const p of pts) {
    const h = MX.mv(M, p.length === 2 ? [p[0], p[1], 1] : [p[0], p[1], p[2], 1]); const w = h[h.length - 1];
    if (pw !== null && Math.sign(w) !== Math.sign(pw)) out.push(null); pw = w;
    const sc = Math.max(1, ...h.map(Math.abs)); if (Math.abs(w) < 1e-9 * sc) { out.push(null); continue; }
    const x = h[0] / w, y = h[1] / w; if (Math.abs(x) > 1e4 || Math.abs(y) > 1e4) { out.push(null); continue; }
    out.push([V.X(x), V.Y(y)]);
  }
  return out;
}
function dense(a, b, n) { const o = []; for (let i = 0; i <= n; i++) { const t = i / n; o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } return o; }
function drawLineCoef(x, V, W, H, l, col, w, dash) {
  const x0 = V.ix(0), x1 = V.ix(W), y0 = V.iy(H), y1 = V.iy(0); const [a, b, c] = l;
  if (Math.abs(a) < 1e-14 && Math.abs(b) < 1e-14) return;
  let p, q; if (Math.abs(b) >= Math.abs(a)) { p = [x0, -(a * x0 + c) / b]; q = [x1, -(a * x1 + c) / b]; } else { p = [-(b * y0 + c) / a, y0]; q = [-(b * y1 + c) / a, y1]; }
  seg2(x, V.X(p[0]), V.Y(p[1]), V.X(q[0]), V.Y(q[1]), col, w, dash);
}
function infArrow(x, W, H, dir, col, label) {
  const L = Math.hypot(dir[0], dir[1]) || 1; const d = [dir[0] / L, -dir[1] / L]; const cx = W / 2, cy = H / 2;
  const t = Math.min(Math.abs((W / 2 - 18) / (d[0] || 1e-9)), Math.abs((H / 2 - 18) / (d[1] || 1e-9)));
  const ex = cx + d[0] * t, ey = cy + d[1] * t; arrow(x, ex - d[0] * 30, ey - d[1] * 30, ex, ey, col, 2.4, 10);
  lab(x, (label || '') + '∞', ex - d[0] * 40, ey - d[1] * 40, col, 'center', 'middle', 12);
}
const HI_OK = { invariant: 1, element: 1, coincidence: 1 };
