/* 4.4 Homologi: mesin homologi simplisial dan pembangun permukaan seluler */
const GRID = { T2: [3, 3], silinder: [3, 1], anulus: [3, 1], mobius: [3, 1], klein: [3, 3] };
const SUP = n => String(n).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
const SUB = n => String(n).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);
function parseCx(txt) {
  const S = txt.split(/[;\n]+/).map(s => s.trim()).filter(Boolean).map(s => s.split(/[\s,]+/).filter(Boolean).map(t => { if (!/^\d+$/.test(t)) throw new Error('verteks harus bilangan bulat ≥ 0, bukan "' + t + '"'); return +t; }));
  if (!S.length) throw new Error('kompleks kosong: ketik paling sedikit satu simpleks');
  if (S.length > 400) throw new Error('terlalu banyak simpleks maksimal (' + S.length + ' > 400)');
  if (S.some(s => s.length > 5)) throw new Error('dimensi maksimal 4 (5 verteks per simpleks)');
  const V = [...new Set([].concat.apply([], S))].sort((a, b) => a - b); if (V.length > 60) throw new Error('terlalu banyak verteks (' + V.length + ' > 60)');
  const ren = new Map(V.map((v, i) => [v, i]));
  return { max: S.map(s => s.map(v => ren.get(v))), labels: V };
}
/* gambar kompleks: persegi berlabel identifikasi (triangulasi grid katalog) atau tata letak lingkaran; sorot rantai/kokantai derajat hl.k */
function paintCx(cv, K, gridId, labels, hl) {
  const c = ctx(cv), x = c.x, V = K.S[0].length, E = K.S[1] || [], T = K.S[2] || [], segs = [], tris = [];
  let pos = null, note;
  if (gridId && GRID[gridId]) {
    const [n, m] = GRID[gridId], tw = TP.CAT[gridId].grid || {}, G = TP.gridSurface(n, m, tw), pv = view(c.W, c.H, -0.12, 1.12, -0.12, 1.12, 14), Pp = (i, j) => [pv.X(i / n), pv.Y(j / m)];
    note = 'triangulasi ' + n + '×' + m + ' · sisi berpanah sama direkatkan searah panah · putus-putus = batas';
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const t = 2 * (i * m + j); tris.push({ v: G.tris[t], p: [Pp(i, j), Pp(i + 1, j), Pp(i + 1, j + 1)] }, { v: G.tris[t + 1], p: [Pp(i, j), Pp(i + 1, j + 1), Pp(i, j + 1)] }); }
    x.fillStyle = AL(P.mut, 0.1); x.fillRect(pv.X(0), pv.Y(1), pv.s, pv.s);
    const side = (a, b, on) => seg2(x, a[0], a[1], b[0], b[1], on ? AL(P.ink, 0.8) : P.mut, on ? 2.2 : 2, on ? null : [5, 4]);
    const mark = (a, b, n2) => { for (let q = 0; q < n2; q++) { const s0 = 0.43 + 0.07 * q; arrow(x, a[0] + (b[0] - a[0]) * s0, a[1] + (b[1] - a[1]) * s0, a[0] + (b[0] - a[0]) * (s0 + 0.06), a[1] + (b[1] - a[1]) * (s0 + 0.06), AL(P.ink, 0.8), 2.2, 9); } };
    side(Pp(0, 0), Pp(0, m), tw.x); side(Pp(n, 0), Pp(n, m), tw.x); side(Pp(0, 0), Pp(n, 0), tw.y); side(Pp(0, m), Pp(n, m), tw.y);
    if (tw.x) { mark(Pp(0, 0), Pp(0, m), 1); if (tw.x === 'f') mark(Pp(n, m), Pp(n, 0), 1); else mark(Pp(n, 0), Pp(n, m), 1); }
    if (tw.y) { mark(Pp(0, 0), Pp(n, 0), 2); if (tw.y === 'f') mark(Pp(n, m), Pp(0, m), 2); else mark(Pp(0, m), Pp(n, m), 2); }
    tris.forEach(t => { [[0, 1], [1, 2], [0, 2]].forEach(([a, b]) => segs.push({ v: [t.v[a], t.v[b]], p: [t.p[a], t.p[b]] })); });
  } else {
    note = 'tata letak lingkaran: posisi tidak bermakna geometris';
    const rad = Math.min(c.W, c.H) * 0.4; pos = i => [c.W / 2 + rad * Math.cos(-Math.PI / 2 + TAU * i / V), c.H / 2 + rad * Math.sin(-Math.PI / 2 + TAU * i / V)];
    T.forEach(t => tris.push({ v: t, p: t.map(pos) })); E.forEach(e => segs.push({ v: e, p: [pos(e[0]), pos(e[1])] }));
  }
  const coef = hl.coef, gk = hl.k;
  tris.forEach(t => { const j = K.idx[2] ? K.idx[2].get(t.v.slice().sort((a, b) => a - b).join(',')) : undefined; const cf = gk === 2 && j !== undefined ? coef(j) : 0;
    x.beginPath(); t.p.forEach((q, i) => (i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]))); x.closePath(); x.fillStyle = cf ? AL(cf > 0 ? hl.col : P.mut, 0.35) : AL(P.mut, 0.05); x.fill(); });
  segs.forEach(s => seg2(x, s.p[0][0], s.p[0][1], s.p[1][0], s.p[1][1], AL(P.ink, 0.28), 1));
  if (gk === 1) segs.forEach(s => { const sv = s.v.slice().sort((a, b) => a - b), j = K.idx[1].get(sv.join(',')), cf = coef(j); if (!cf) return; const lowFirst = s.v[0] < s.v[1], fwd = (cf > 0) === lowFirst, a = fwd ? s.p[0] : s.p[1], b = fwd ? s.p[1] : s.p[0];
    seg2(x, a[0], a[1], b[0], b[1], hl.col, 3.2); if (hl.arrows) arrow(x, a[0], a[1], (a[0] + b[0]) / 2 + (b[0] - a[0]) * 0.08, (a[1] + b[1]) / 2 + (b[1] - a[1]) * 0.08, hl.col, 3.2, 10); if (Math.abs(cf) > 1) lbl(x, String(cf), (a[0] + b[0]) / 2 + 6, (a[1] + b[1]) / 2 - 8, hl.col); });
  const vdot = (q, v) => { const on = gk === 0 && coef(v); dot(x, q[0], q[1], on ? 10 : 8.5, on ? AL(hl.col, 0.4) : P.bg, P.ink); lbl(x, String(labels ? labels[v] : v), q[0], q[1], P.ink, 'center', 10); };
  if (pos) for (let i = 0; i < V; i++) vdot(pos(i), i);
  else { const done = new Set(); tris.forEach(t => t.v.forEach((v, i) => { const k = t.p[i].map(Math.round).join(); if (done.has(k)) return; done.add(k); vdot(t.p[i], v); })); }
  return note;
}
widget('tp-homology', el => {
  const cv = $('#hm-cv', el), ro = $('#hm-ro', el), inp = $('#hm-in', el), gbox = $('#hm-gen', el);
  const IDS = ['S1', 'delapan', 'S2', 'T2', 'silinder', 'mobius', 'klein', 'RP2', 'wedge', 'bola3'];
  const EXTRA = { kupu: ['kupu-kupu (bukan permukaan)', '0 1 2; 0 3 4'], dua: ['dua komponen', '0 1 2; 3 4; 4 5; 3 5'] };
  let pre = 'RP2', R = null, gen = null;
  segBtns($('#hm-pre', el), IDS.map(k => [k, TP.CAT[k].name]).concat(Object.keys(EXTRA).map(k => [k, EXTRA[k][0]])), pre, v => { pre = v; inp.value = EXTRA[v] ? EXTRA[v][1] : TP.CAT[v].K().map(s => s.join(' ')).join('; '); compute(); });
  inp.addEventListener('change', () => { pre = null; setPressed($('#hm-pre', el), ''); compute(); });
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') { pre = null; setPressed($('#hm-pre', el), ''); compute(); } });
  inp.value = TP.CAT[pre].K().map(s => s.join(' ')).join('; ');
  function compute() {
    try {
      const p = parseCx(inp.value), K = TP.complex(p.max), C = TP.chain(K), H = TP.homology(C);
      const reps = { Q: H.map(h => TP.reps(C, h.k, TP.FQ, false)), Z2: H.map(h => TP.reps(C, h.k, TP.FZ2, false)) };
      R = { p: p, K: K, C: C, H: H, reps: reps, dd: TP.ddZero(C), surf: TP.surfaceInfo(K), grid: pre && GRID[pre] ? GRID[pre] : null, tw: pre && TP.CAT[pre] ? TP.CAT[pre].grid : null };
      const items = [];
      H.forEach(h => { if (h.k === 0) return; reps.Q[h.k].forEach((_, i) => items.push(['Q:' + h.k + ':' + i, 'H' + SUB(h.k) + '(ℚ) #' + (i + 1)])); if (h.betti2 > h.betti) reps.Z2[h.k].forEach((_, i) => items.push(['Z2:' + h.k + ':' + i, 'H' + SUB(h.k) + '(ℤ₂) #' + (i + 1)])); });
      gen = items.length ? items[0][0] : null;
      segBtns(gbox, items.length ? items : [['-', 'tidak ada siklus k ≥ 1']], gen || '-', v => { gen = v === '-' ? null : v; draw(); });
    } catch (e) { R = null; errBox(ro, e); const c = ctx(cv); lbl(c.x, 'kompleks tidak valid', 10, 20, P.red); gbox.innerHTML = ''; }
    draw();
  }
  function draw() {
    if (!R) return;
    let vec = null, gk = -1, isZ2 = false;
    if (gen) { const [f, k, i] = gen.split(':'); gk = +k; isZ2 = f === 'Z2'; vec = R.reps[f][gk][+i]; }
    $('#hm-lab', el).textContent = paintCx(cv, R.K, R.grid ? pre : null, R.p.labels, { k: gk, coef: j => (vec ? (isZ2 ? (vec[j] ? 1 : 0) : vec[j]) : 0), col: P.blue, arrows: !isZ2 });
    /* tabel */
    const H = R.H, f = R.K.f, hz = h => grpText(h.betti, h.torsion);
    const tab = '<table class="kv cmp-tab"><thead><tr><th>k</th><td class="v">f<sub>k</sub> · rank ∂<sub>k</sub> · dim Z<sub>k</sub> · dim B<sub>k</sub></td><td class="v">b<sub>k</sub>(ℚ) · b<sub>k</sub>(ℤ₂)</td><td class="v">H<sub>k</sub>(ℤ)</td></tr></thead><tbody>' +
      H.map(h => '<tr><th scope="row">' + h.k + '</th><td class="v">' + h.c + ' · ' + h.rankD + ' · ' + h.ker + ' · ' + h.im + '</td><td class="v">' + h.betti + ' · ' + h.betti2 + '</td><td class="v">' + hz(h) + '</td></tr>').join('') + '</tbody></table>';
    const chiF = TP.euler(R.C), chiQ = H.reduce((s, h) => s + (h.k % 2 ? -h.betti : h.betti), 0), chi2 = H.reduce((s, h) => s + (h.k % 2 ? -h.betti2 : h.betti2), 0), S = R.surf;
    const rows = [['vektor-f', '(' + f.join(', ') + '), dimensi ' + R.K.dim], ['max |∂∘∂|', R.dd === 0 ? badge('ok') + ' 0' : badge('no') + ' ' + R.dd],
      ['χ', 'Σ(−1)ᵏf = ' + chiF + ' · Σ(−1)ᵏb(ℚ) = ' + chiQ + ' · Σ(−1)ᵏb(ℤ₂) = ' + chi2 + ' ' + (chiF === chiQ && chiQ === chi2 ? badge('ok') : badge('no'))],
      ['komponen', H[0].betti + ' (b₀)'],
      ['permukaan?', S.surface ? badge('ok') + ' link setiap verteks lintasan atau siklus' : 'bukan permukaan: ' + esc(S.why)]];
    if (S.surface && S.components === 1) rows.push(['klasifikasi', '<span class="st st-el">teorema</span> ' + (S.orientable ? 'terorientasi' : 'tak terorientasi') + ', χ = ' + S.chi + ', ' + S.b + ' batas ⇒ homeomorfik dengan ' + S.name]);
    if (S.surface && S.components > 1) rows.push(['klasifikasi', 'tidak terhubung: klasifikasi berlaku per komponen']);
    if (gen) rows.push(['siklus terpilih', (isZ2 ? 'koefisien ℤ₂' : 'koefisien bulat') + '; ' + (gk === 1 ? 'sisi biru, panah = tanda koefisien' : gk === 2 ? 'segitiga biru (+) dan abu-abu (−)' : '')]);
    rows.push(['status', '<span class="st st-inv">eksak</span> bentuk normal Smith atas ℤ']);
    ro.innerHTML = tab + kv(rows);
  }
  compute();
  return draw;
});

widget('tp-surface', el => {
  const svg = $('#sf-svg', el), ro = $('#sf-ro', el), box = $('#sf-par', el);
  let ori = 'or', par;
  const mk = () => { par = rngUI(box, (ori === 'or' ? [{ k: 'g', l: 'genus g', min: 0, max: 4, step: 1, v: 1, f: v => String(v) }] : [{ k: 'k', l: 'crosscap k', min: 1, max: 4, step: 1, v: 2, f: v => String(v) }]).concat([{ k: 'b', l: 'batas b', min: 0, max: 3, step: 1, v: 0, f: v => String(v) }]), () => draw()); };
  segBtns($('#sf-o', el), [['or', 'terorientasi Σ_g,b'], ['non', 'tak terorientasi N_k,b']], ori, v => { ori = v; mk(); draw(); });
  mk();
  const CATMAP = { '0,0,0': 'S2', '1,0,0': 'T2', '0,2,0': 'klein', '0,1,0': 'RP2', '0,1,1': 'mobius', '0,0,1': 'disk', '0,0,2': 'silinder' };
  function polygon(edges, b) {
    const m = Math.max(edges.length, 2), R = 118, cx = 160, cy = 150, pt = i => { const a = Math.PI / 2 + Math.PI / m - TAU * i / m; return [cx + R * Math.cos(a), cy - R * Math.sin(a)]; };
    const COL = [P.blue, P.red, P.yelt, P.ink];
    let h = '<polygon points="' + [...Array(m).keys()].map(i => pt(i).join(',')).join(' ') + '" fill="' + AL(P.mut, 0.15) + '"/>';
    const E = edges.length ? edges : [['a', 1, 0], ['a', -1, 0]];
    E.forEach((e, i) => { const a = pt(i), bb = pt((i + 1) % m), col = COL[e[2] % 4];
      if (m === 2) { const o = i ? 70 : -70; h += '<path d="M' + a + ' Q' + (cx + o) + ',' + cy + ' ' + bb + '" fill="none" stroke="' + col + '" stroke-width="3"/>'; }
      else h += '<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + bb[0] + '" y2="' + bb[1] + '" stroke="' + col + '" stroke-width="3"/>';
      const s = e[1] > 0 ? a : bb, t = e[1] > 0 ? bb : a, mx = (s[0] + t[0]) / 2 + (m === 2 ? (i ? 35 : -35) : 0), my = (s[1] + t[1]) / 2, an = Math.atan2(t[1] - s[1], t[0] - s[0]);
      h += '<path d="M' + (mx + 8 * Math.cos(an)) + ',' + (my + 8 * Math.sin(an)) + ' L' + (mx - 6 * Math.cos(an - 0.5)) + ',' + (my - 6 * Math.sin(an - 0.5)) + ' L' + (mx - 6 * Math.cos(an + 0.5)) + ',' + (my - 6 * Math.sin(an + 0.5)) + 'z" fill="' + col + '"/>';
      h += '<text x="' + (cx + (mx - cx) * 1.17) + '" y="' + (cy + (my - cy) * 1.17 + 5) + '" text-anchor="middle" class="ax" style="font-size:13px">' + e[0] + '</text>'; });
    for (let i = 0; i < b; i++) { const a = TAU * i / Math.max(b, 1) + 0.4, r = b > 1 ? 42 : 0; h += '<circle cx="' + (cx + r * Math.cos(a)) + '" cy="' + (cy + r * Math.sin(a)) + '" r="15" fill="' + P.bg + '" stroke="' + P.red + '" stroke-width="2" stroke-dasharray="4 3"/>'; }
    return h;
  }
  function draw() {
    const g = ori === 'or' ? par.g : 0, k = ori === 'or' ? 0 : par.k, b = par.b, C = TP.surfaceCW(g, k, b), H = TP.homology(C), chi = TP.euler(C), want = k ? 2 - k - b : 2 - 2 * g - b;
    const edges = []; if (k) for (let i = 1; i <= k; i++) edges.push(['a' + SUB(i), 1, i - 1], ['a' + SUB(i), 1, i - 1]); else for (let i = 1; i <= g; i++) edges.push(['a' + SUB(i), 1, 0], ['b' + SUB(i), 1, 1], ['a' + SUB(i), -1, 0], ['b' + SUB(i), -1, 1]);
    const word = edges.length ? edges.map(e => e[0] + (e[1] < 0 ? '⁻¹' : '')).join('') : 'aa⁻¹ (bola)';
    svg.innerHTML = polygon(edges, b) + '<text x="160" y="306" text-anchor="middle" class="ax">' + word + (b ? ' · ' + b + ' cakram dibuang' : '') + '</text>';
    const r = k ? k + b - 1 : 2 * g + b - 1;
    const pi1 = b === 0 ? (k === 1 ? '⟨a | a²⟩ = ℤ/2' : k === 2 ? '⟨a₁, a₂ | a₁²a₂²⟩ (grup botol Klein)' : k ? '⟨a₁, …, a' + SUB(k) + ' | a₁² ⋯ a' + SUB(k) + '²⟩' : g === 0 ? 'trivial' : g === 1 ? '⟨a, b | aba⁻¹b⁻¹⟩ = ℤ²' : '⟨a₁, b₁, …, a' + SUB(g) + ', b' + SUB(g) + ' | [a₁, b₁] ⋯ [a' + SUB(g) + ', b' + SUB(g) + ']⟩') : (r === 0 ? 'trivial' : r === 1 ? 'ℤ' : 'grup bebas F' + SUB(r));
    const rows = [['nama', TP.surfName(g, k, b)], ['sel', C.dims[0] + ' sel-0, ' + C.dims[1] + ' sel-1, ' + C.dims[2] + ' sel-2'],
      ['∂₂ e', C.d[2].map((rw, i) => rw[0] ? (rw[0] === 1 ? '' : rw[0]) + (i < (k || 2 * g) ? (k ? 'a' + SUB(i + 1) : (i % 2 ? 'b' : 'a') + SUB((i >> 1) + 1)) : 'c' + SUB(((i - (k || 2 * g)) >> 1) + 1)) : '').filter(Boolean).join(' + ') || '0'],
      ['H₀, H₁, H₂ (ℤ)', H.map(h => grpText(h.betti, h.torsion)).join(' · ')], ['b(ℤ₂)', H.map(h => h.betti2).join(', ')],
      ['χ', chi + ' = ' + (k ? '2 − k − b' : '2 − 2g − b') + ' = ' + want + ' ' + (chi === want ? badge('ok') : badge('no'))],
      ['terorientasi', k ? 'tidak' + (b === 0 ? ' (H₂ = 0, torsi di H₁)' : '') : 'ya' + (b === 0 ? ' (H₂ = ℤ, kelas fundamental)' : '')], ['π₁ (teorema)', pi1]];
    if (k >= 3) rows.push(['Dyck', 'N' + SUB(k) + ' ≅ ' + (k % 2 ? (k === 3 ? 'T²' : 'Σ' + SUB((k - 1) / 2)) + ' # ℝP²' : (k === 4 ? 'T²' : 'Σ' + SUB((k - 2) / 2)) + ' # botol Klein') + ': crosscap ganjil di atas satu pegangan']);
    const cid = CATMAP[g + ',' + k + ',' + b];
    if (cid) { const Ht = TP.homology(TP.chain(TP.cplx(cid))), same = Ht.map(h => grpText(h.betti, h.torsion)).join() === H.map(h => grpText(h.betti, h.torsion)).join() || (Ht.length < H.length && Ht.map(h => grpText(h.betti, h.torsion)).concat(['0']).join() === H.map(h => grpText(h.betti, h.torsion)).join());
      rows.push(['triangulasi', 'katalog "' + TP.CAT[cid].name + '", f = (' + TP.cplx(cid).f.join(', ') + '): ' + (same ? badge('ok') + ' homologi sama dengan versi sel' : badge('no'))]); }
    rows.push(['status', '<span class="st st-inv">eksak</span> rantai seluler; nama dan π₁ <span class="st st-el">teorema</span>']);
    ro.innerHTML = kv(rows);
  }
  return draw;
});
