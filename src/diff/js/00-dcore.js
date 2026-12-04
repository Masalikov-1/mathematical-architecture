/* Pembantu bersama halaman diferensial: format angka, tombol segmen, adegan 3D dengan algoritma pelukis, panel chart 2D. */
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function fN(v, d) { if (d === undefined) d = 3; if (v === null || v === undefined) return '—'; if (!isFinite(v)) return v > 0 ? '∞' : v < 0 ? '−∞' : 'tak terdefinisi';
  const a = Math.abs(v); if (a !== 0 && (a < Math.pow(10, -d) * 0.5 || a >= 1e5)) return v.toExponential(2).replace('-', '−').replace('e−', '·10^−').replace('e+', '·10^');
  return (Math.abs(v) < 0.5 * Math.pow(10, -d) ? 0 : v).toFixed(d).replace('-', '−'); }
const vT = (v, d) => '(' + v.map(z => fN(z, d)).join(', ') + ')';
const mT = (M, d) => '[' + M.map(r => r.map(z => fN(z, d)).join('  ')).join(' ; ') + ']';
const eT = v => (v === 0 ? '0' : v.toExponential(1).replace('-', '−'));
function segBtns(group, items, cur, onPick) {
  group.innerHTML = items.map(it => '<button class="btn" type="button" data-v="' + it[0] + '" aria-pressed="' + (it[0] === cur) + '">' + esc(it[1]) + '</button>').join('');
  $$('button', group).forEach(b => b.addEventListener('click', () => { $$('button', group).forEach(o => o.setAttribute('aria-pressed', o === b ? 'true' : 'false')); onPick(b.dataset.v); }));
}
function setPressed(group, v) { $$('button', group).forEach(o => o.setAttribute('aria-pressed', o.dataset.v === v ? 'true' : 'false')); }
function rngUI(box, defs, onChange) {
  /* defs: [{k, l, min, max, step, v, f}] → slider berlabel; mengembalikan objek nilai yang selalu terbaru */
  const val = {};
  box.innerHTML = defs.map(d => '<label class="rng"><span>' + d.l + '</span><input type="range" data-k="' + d.k + '" min="' + d.min + '" max="' + d.max + '" step="' + d.step + '" value="' + d.v + '"><output></output></label>').join('');
  defs.forEach(d => { const inp = box.querySelector('[data-k="' + d.k + '"]'); val[d.k] = +d.v; bindRange(inp, d.f || (v => fN(v, 2)), () => { val[d.k] = +inp.value; onChange(d.k); }); });
  val.set = (k, v) => { const inp = box.querySelector('[data-k="' + k + '"]'); if (!inp) return; inp.value = v; val[k] = +inp.value; inp.dispatchEvent(new Event('input')); };
  return val;
}
/* tampilan grafik dengan skala x dan y terpisah */
function plotView(W, H, x0, x1, y0, y1, pad) { pad = pad === undefined ? 18 : pad; const sx = (W - 2 * pad) / (x1 - x0), sy = (H - 2 * pad) / (y1 - y0);
  return { s: Math.min(sx, sy), X: x => pad + (x - x0) * sx, Y: y => H - pad - (y - y0) * sy, ix: px => x0 + (px - pad) / sx, iy: py => y0 + (H - pad - py) / sy }; }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/* warna divergen untuk kelengkungan: negatif biru, nol netral, positif merah */
function kcol(K, s, a) {
  const t = Math.tanh(K / (s || 1)), parse = c => (c.match(/[\d.]+/g) || [0, 0, 0]).slice(0, 3).map(Number);
  const z = parse(P.panel), e = parse(t < 0 ? P.blue : P.red), u = Math.abs(t);
  const m = z.map((v, i) => Math.round(v + (e[i] - v) * u));
  return 'rgba(' + m[0] + ',' + m[1] + ',' + m[2] + ',' + (a === undefined ? 1 : a) + ')';
}
/* ---------- adegan 3D ---------- */
function scene3(cv, o) {
  const st = { yaw: o.yaw === undefined ? 0.75 : o.yaw, pitch: o.pitch === undefined ? 0.5 : o.pitch, R: o.R || 2 };
  let p0 = null, y0 = 0, q0 = 0;
  dragOn(cv, { hit: (p, e) => (o.hit ? o.hit(p, e) : 'cam'), start: (w, p) => { if (w === 'cam') { p0 = p; y0 = st.yaw; q0 = st.pitch; } else if (o.start) o.start(w, p); },
    move: (w, p) => { if (w === 'cam') { st.yaw = y0 - (p[0] - p0[0]) * 0.011; st.pitch = clamp(q0 + (p[1] - p0[1]) * 0.011, -1.45, 1.45); o.redraw(); } else if (o.move) o.move(w, p); } });
  const S = { st: st, prims: [] };
  S.begin = () => { const c = ctx(cv); S.x = c.x; S.W = c.W; S.H = c.H; S.f = cam(c.W, c.H, st.yaw, st.pitch, Math.min(c.W, c.H) / (2.25 * st.R), 4.2 * st.R); S.prims = []; return S; };
  const L = () => S.f.dir;
  /* permukaan: mesh {P[i][j] ∈ ℝ³}, warna(i,j) atau warna dasar */
  S.surf = (mesh, colFn, opt) => {
    opt = opt || {}; const Pm = mesh.P, nu = Pm.length, nv = Pm[0].length, base = opt.base || P.mut, alpha = opt.alpha === undefined ? 0.88 : opt.alpha;
    for (let i = 0; i < nu - 1; i++) for (let j = 0; j < nv - 1; j++) {
      const a = Pm[i][j], b = Pm[i + 1][j], c = Pm[i + 1][j + 1], d = Pm[i][j + 1];
      if (!a || !b || !c || !d) continue;
      const n = nrm3(cross3([c[0] - a[0], c[1] - a[1], c[2] - a[2]], [d[0] - b[0], d[1] - b[1], d[2] - b[2]]));
      const sh = 0.45 + 0.55 * Math.abs(dot3(n, L())), pa = S.f(a), pb = S.f(b), pc = S.f(c), pd = S.f(d);
      const col = colFn ? colFn(i, j) : base;
      S.prims.push({ z: (pa[2] + pb[2] + pc[2] + pd[2]) / 4, draw: x => { x.beginPath(); x.moveTo(pa[0], pa[1]); x.lineTo(pb[0], pb[1]); x.lineTo(pc[0], pc[1]); x.lineTo(pd[0], pd[1]); x.closePath();
        x.fillStyle = shade(col, sh, alpha); x.fill(); x.strokeStyle = opt.grid && (i % opt.grid === 0 || j % opt.grid === 0) ? AL(P.ink, 0.18) : shade(col, sh, alpha * 0.6); x.lineWidth = 0.6; x.stroke(); } });
    }
  };
  /* kurva: larik titik ℝ³; lift = angkat sedikit ke arah normal agar tidak tenggelam */
  S.curve = (pts, col, w, dash, lift) => {
    for (let k = 0; k < pts.length - 1; k++) { const a = pts[k], b = pts[k + 1]; if (!a || !b) continue; const pa = S.f(a), pb = S.f(b);
      S.prims.push({ z: Math.max(pa[2], pb[2]) + (lift === undefined ? 0.02 : lift), draw: x => seg2(x, pa[0], pa[1], pb[0], pb[1], col, w || 2, dash) }); }
  };
  S.arrow = (A, V, col, w, lab, lift) => { const B = [A[0] + V[0], A[1] + V[1], A[2] + V[2]], pa = S.f(A), pb = S.f(B);
    S.prims.push({ z: Math.max(pa[2], pb[2]) + (lift === undefined ? 0.05 : lift), draw: x => { arrow(x, pa[0], pa[1], pb[0], pb[1], col, w || 2.2); if (lab) lbl(x, lab, pb[0] + 5, pb[1] - 5, col); } }); };
  S.dot = (A, col, r, lab, lift) => { const pa = S.f(A); S.prims.push({ z: pa[2] + (lift === undefined ? 0.06 : lift), draw: x => { dot(x, pa[0], pa[1], r || 4.5, col, P.bg); if (lab) lbl(x, lab, pa[0] + 7, pa[1] - 7, col); } }); };
  S.poly = (pts, col, alpha) => { const q = pts.map(S.f); S.prims.push({ z: q.reduce((s, v) => s + v[2], 0) / q.length + 0.01, draw: x => { x.beginPath(); q.forEach((v, i) => (i ? x.lineTo(v[0], v[1]) : x.moveTo(v[0], v[1]))); x.closePath(); x.fillStyle = AL(col, alpha || 0.25); x.fill(); x.strokeStyle = AL(col, 0.8); x.lineWidth = 1; x.stroke(); } }); };
  S.end = () => { S.prims.sort((a, b) => a.z - b.z); for (const p of S.prims) p.draw(S.x); };
  S.toScreen = A => S.f(A);
  return S;
}
function shade(col, s, a) { const m = (col.match(/[\d.]+/g) || [0, 0, 0]).map(Number); return 'rgba(' + Math.round(m[0] * s) + ',' + Math.round(m[1] * s) + ',' + Math.round(m[2] * s) + ',' + a + ')'; }
function lbl(x, t, px, py, col, al, sz) { x.font = (sz || 13) + 'px "IBM Plex Mono",monospace'; x.textAlign = al || 'left'; x.textBaseline = 'middle';
  x.lineWidth = 3.5; x.strokeStyle = AL(P.bg, 0.85); x.strokeText(t, px, py); x.fillStyle = col || P.ink; x.fillText(t, px, py); }
/* mesh chart: grid nu × nv pada domain [[u0,u1],[v0,v1]] */
const MESH = {};
function meshOf(ch, nu, nv, dom, keyx) {
  const key = ch.id + '|' + nu + '|' + nv + '|' + JSON.stringify(dom) + '|' + (keyx || '') + '|' + JSON.stringify(ch.metric.params);
  if (MESH[key]) return MESH[key];
  const d = dom || ch.dom, Pm = [], X = [];
  for (let i = 0; i < nu; i++) { Pm.push([]); X.push([]); for (let j = 0; j < nv; j++) { const x = [d[0][0] + (d[0][1] - d[0][0]) * i / (nu - 1), d[1][0] + (d[1][1] - d[1][0]) * j / (nv - 1)]; const p = ch.X(x); Pm[i].push(p.every(Number.isFinite) ? p : null); X[i].push(x); } }
  return (MESH[key] = { P: Pm, x: X });
}
/* panel chart 2D: view() di atas domain, dengan grid koordinat */
function panel2(cv, dom, pad) {
  const c = ctx(cv), V = view(c.W, c.H, dom[0][0], dom[0][1], dom[1][0], dom[1][1], pad === undefined ? 18 : pad);
  return { x: c.x, W: c.W, H: c.H, V: V, X: V.X, Y: V.Y, ix: V.ix, iy: V.iy };
}
function gridLines(pn, dom, n, col) {
  const x = pn.x; x.lineWidth = 1;
  for (let k = 0; k <= n; k++) { const u = dom[0][0] + (dom[0][1] - dom[0][0]) * k / n, v = dom[1][0] + (dom[1][1] - dom[1][0]) * k / n;
    seg2(x, pn.X(u), pn.Y(dom[1][0]), pn.X(u), pn.Y(dom[1][1]), col || AL(P.ink, 0.1), 1); seg2(x, pn.X(dom[0][0]), pn.Y(v), pn.X(dom[0][1]), pn.Y(v), col || AL(P.ink, 0.1), 1); }
}
/* toleransi tampilan: status → [kelas, teks] */
const DST = { inv: ['st-inv', 'invarian'], cov: ['st-el', 'kovarian: komponen berubah'], nt: ['st-num', 'bukan tensor'], chg: ['st-chg', 'berubah'], fail: ['st-bad', 'gagal'], ok: ['st-inv', 'terpenuhi'], no: ['st-bad', 'tidak terpenuhi'] };
const badge = k => '<span class="st ' + DST[k][0] + '">' + DST[k][1] + '</span>';
/* tabel kunci–nilai ringkas */
const kv = rows => '<table class="kv"><tbody>' + rows.map(r => '<tr><th scope="row">' + r[0] + '</th><td>' + r[1] + '</td></tr>').join('') + '</tbody></table>';
function errBox(el, e) { el.innerHTML = '<div class="msg bad">' + esc(e.message || e) + '</div>'; }
