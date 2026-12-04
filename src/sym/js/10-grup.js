/* 5.1 Teori grup lanjut: penjelajah grup, uji aksioma, aksi pada objek, hasil kali semilangsung */
const GIDS = ['Z', 'D', 'S3', 'S4', 'A4', 'A5', 'Q8', 'V4', 'Z2Z4', 'Z3Z4', 'Z7Z3', 'O', 'T', 'Td'];
function subLabel(G, H) {
  if (H.length === 1) return '{e}'; if (H.length === G.n) return 'G';
  const gens = []; let S = [0]; const ord = H.slice().sort((a, b) => SY.orderOf(G, b) - SY.orderOf(G, a)); while (S.length < H.length) { const g = ord.find(x => S.indexOf(x) < 0); gens.push(g); S = SY.genSub(G, gens); }
  return '⟨' + gens.map(g => G.names[g]).join(', ') + '⟩';
}
widget('sy-group', el => {
  const cv = $('#gr-cv', el), ro = $('#gr-ro', el), sel = $('#gr-h', el), box = $('#gr-par', el);
  let gid = 'D', side = 'kiri', G, subs, par = null, info;
  const load = () => {
    const c = SY.GCAT[gid]; G = SY.build(gid, c.par ? par[c.par] : undefined); subs = G.n <= 60 ? SY.allSubgroups(G) : [];
    const cl = SY.classes(G), ds = SY.derivedSeries(G), Z = SY.center(G), ax = SY.checkTable(G.n, (i, j) => G.tab[i * G.n + j]), os = SY.orderStats(G);
    info = { cl: cl, ds: ds, Z: Z, ax: ax, os: os, simple: SY.isSimple(G), ab: SY.isAbelian(G) };
    sel.innerHTML = subs.map((H, k) => '<option value="' + k + '">orde ' + H.length + ': ' + esc(subLabel(G, H)) + (SY.isNormal(G, H) ? ' ⊴' : '') + '</option>').join('');
    const pick = subs.findIndex(H => H.length > 1 && H.length < G.n && SY.isNormal(G, H)); sel.value = String(pick >= 0 ? pick : 0);
    draw();
  };
  const mkPar = () => { const c = SY.GCAT[gid]; box.innerHTML = ''; par = c.par ? rngUI(box, [{ k: c.par, l: c.par, min: c.min, max: c.max, step: 1, v: c.v, f: v => String(v) }], () => load()) : null; };
  segBtns($('#gr-g', el), GIDS.map(k => [k, SY.GCAT[k].name]), gid, v => { gid = v; mkPar(); load(); });
  segBtns($('#gr-side', el), [['kiri', 'koset kiri gH'], ['kanan', 'koset kanan Hg']], side, v => { side = v; draw(); });
  sel.addEventListener('change', () => draw());
  function draw() {
    if (!G) return;
    const c = ctx(cv), x = c.x, n = G.n, H = subs[+sel.value] || [0], C = SY.cosets(G, H, side), sz = Math.min(c.W, c.H) - 34, cs = sz / n, ox = (c.W - sz) / 2 + 12, oy = 26;
    const colOf = g => (H.length > 1 ? hueOf(C.of[g], C.list.length) : hueOf(g, n));
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const r = G.tab[i * n + j]; x.fillStyle = colOf(r); x.fillRect(ox + j * cs, oy + i * cs, Math.ceil(cs), Math.ceil(cs)); }
    for (let i = 0; i < n; i++) { x.fillStyle = colOf(i); x.fillRect(ox - 10, oy + i * cs, 8, Math.ceil(cs)); x.fillRect(ox + i * cs, oy - 10, Math.ceil(cs), 8); }
    if (n <= 12) { x.font = Math.min(13, cs * 0.32) + 'px "IBM Plex Mono",monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#141519';
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const t = G.names[G.tab[i * n + j]]; x.fillText(t.length > 9 ? t.slice(0, 8) + '…' : t, ox + (j + 0.5) * cs, oy + (i + 0.5) * cs); } }
    x.strokeStyle = AL(P.ink, 0.5); x.lineWidth = 1; x.strokeRect(ox, oy, sz, sz);
    $('#gr-lab', el).textContent = (H.length > 1 ? 'warna = koset ' + (side === 'kiri' ? 'kiri gH' : 'kanan Hg') + ' dari hasil kali' : 'warna = unsur hasil kali') + ' · baris × kolom';
    const ncl = info.cl.filter(c0 => c0.length > 1), Zs = info.Z.length;
    const rows = [['grup', esc(G.name) + (G.note ? ' · ' + esc(G.note) : '')], ['|G|', G.n + (info.ab ? ', abelian' : ', tak abelian')],
      ['aksioma', ok(info.ax.group) + ' diperiksa atas ' + n ** 3 + ' triple (asosiatif) dan semua unsur'],
      ['orde unsur', Object.keys(info.os).map(o => o + ': ' + info.os[o]).join(' · ')],
      ['pusat Z(G)', Zs + ' unsur: ' + esc(info.Z.slice(0, 8).map(g => G.names[g]).join(', ')) + (Zs > 8 ? ', …' : '')],
      ['kelas konjugasi', info.cl.length + ' kelas, ukuran ' + info.cl.map(c0 => c0.length).join(' + ') + ' = ' + n],
      ['persamaan kelas', n + ' = ' + Zs + (ncl.length ? ' + ' + ncl.map(c0 => G.n / SY.centralizer(G, c0[0]).length).join(' + ') : '') + ' (|Z| + Σ[G : C(x)])'],
      ['deret turunan', info.ds.series.map(s => s.length).join(' ⊃ ') + ' · ' + (info.ds.solvable ? 'terselesaikan' : 'tidak terselesaikan')],
      ['sederhana', info.simple ? 'ya: tidak ada subgrup normal sejati tak trivial' : 'tidak']];
    if (H.length > 1 && H.length < n) {
      const nor = SY.isNormal(G, H), L = SY.cosets(G, H, 'kiri'), R = SY.cosets(G, H, 'kanan'), same = L.list.every(cc => R.list.some(dd => dd.join() === cc.join()));
      rows.push(['H', esc(subLabel(G, H)) + ', orde ' + H.length + ', indeks ' + n / H.length + ' (Lagrange: ' + H.length + ' · ' + n / H.length + ' = ' + n + ')'],
        ['normal?', ok(nor) + (nor ? ' gHg⁻¹ = H untuk semua g' : ' ada g dengan gHg⁻¹ ≠ H') + '; koset kiri ' + (same ? '=' : '≠') + ' koset kanan'],
        ['normalisator', '|N(H)| = ' + SY.normalizer(G, H).length]);
      if (nor) { const Q = SY.quotient(G, H); rows.push(['G/H', Q.n + ' koset, ≅ ' + esc(identify(Q))]);
        if (Q.n <= 8) rows.push(['tabel G/H', '<table class="ctab"><tr><th></th>' + Q.names.map(s => '<th>' + esc(s) + '</th>').join('') + '</tr>' + Q.names.map((s, i) => '<tr><th>' + esc(s) + '</th>' + Q.names.map((_, j) => '<td>' + esc(Q.names[Q.tab[i * Q.n + j]]) + '</td>').join('') + '</tr>').join('') + '</table>']); }
      else rows.push(['G/H', 'tidak terdefinisi: (aH)(bH) bergantung pada wakil koset']);
    }
    rows.push(['status', STS.eks + ' pemeriksaan tuntas atas tabel ' + n + '×' + n]);
    ro.innerHTML = kv(rows);
  }
  mkPar(); load();
  return draw;
});

widget('sy-axioms', el => {
  const cv = $('#ax-cv', el), ro = $('#ax-ro', el), inb = $('#ax-in', el), box = $('#ax-par', el);
  let mode = 'hingga', par;
  const PRE = { hingga: [['a+b', 'a + b'], ['a*b', 'a · b'], ['a-b', 'a − b'], ['a+b+a*b', 'a + b + ab'], ['2*a+b', '2a + b']],
    tak: [['a+b|0|-a|R', 'a + b di ℝ'], ['a*b|1|1/a|R', 'a · b di ℝ'], ['a*b|1|1/a|Rpos', 'a · b di ℝ>0'], ['a+b+a*b|0|-a/(1+a)|R', 'a + b + ab di ℝ'], ['a-b|0|a|Z', 'a − b di ℤ'], ['a^b|1|1|Rpos', 'aᵇ di ℝ>0']] };
  function inputs() {
    inb.innerHTML = mode === 'hingga' ? '<label>f(a, b) mod n = <input id="ax-f" value="a+b" spellcheck="false" autocomplete="off" aria-label="Operasi"></label>'
      : '<label>a ∗ b = <input id="ax-f" value="a+b+a*b" spellcheck="false" autocomplete="off" aria-label="Operasi"></label><label>e = <input id="ax-e" value="0" aria-label="Identitas"></label><label>a⁻¹ = <input id="ax-i" value="-a/(1+a)" spellcheck="false" aria-label="Invers"></label>';
    $$('input', inb).forEach(i => i.addEventListener('change', () => draw()));
    par = rngUI(box, mode === 'hingga' ? [{ k: 'n', l: 'n', min: 2, max: 12, step: 1, v: 6, f: v => String(v) }] : [{ k: 'N', l: 'sampel', min: 50, max: 2000, step: 50, v: 400, f: v => String(v) }, { k: 'a0', l: 'uji titik a', min: -3, max: 3, step: 0.5, v: -1 }], () => draw());
    segBtns($('#ax-pre', el), PRE[mode], PRE[mode][mode === 'hingga' ? 0 : 3][0], v => { const p = v.split('|'); $('#ax-f', el).value = p[0]; if (p.length > 1) { $('#ax-e', el).value = p[1]; $('#ax-i', el).value = p[2]; dom = p[3]; } draw(); });
  }
  let dom = 'R';
  segBtns($('#ax-m', el), [['hingga', 'hingga: {0,…,n−1}'], ['tak', 'tak hingga: sampel']], mode, v => { mode = v; inputs(); draw(); });
  inputs();
  function draw() {
    const c = ctx(cv), x = c.x;
    try {
      if (mode === 'hingga') {
        const n = par.n, f = DG.compile($('#ax-f', el).value, ['a', 'b']), op = (a, b) => { const v = f({ a: a, b: b }, DG.NUM); return Number.isInteger(Math.round(v * 1e9) / 1e9) ? SY.mod(Math.round(v), n) : NaN; };
        const r = SY.checkTable(n, op), sz = Math.min(c.W, c.H) - 30, cs = sz / n, ox = (c.W - sz) / 2, oy = 20;
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const v = r.T[i * n + j]; x.fillStyle = v < 0 ? P.red : hueOf(v, n); x.fillRect(ox + j * cs, oy + i * cs, Math.ceil(cs), Math.ceil(cs)); x.fillStyle = '#141519'; x.font = Math.min(13, cs * 0.45) + 'px "IBM Plex Mono",monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(v < 0 ? '?' : String(v), ox + (j + 0.5) * cs, oy + (i + 0.5) * cs); }
        const mark = (i, j) => { x.strokeStyle = P.red; x.lineWidth = 3; x.strokeRect(ox + j * cs + 1.5, oy + i * cs + 1.5, cs - 3, cs - 3); };
        if (r.assoc) { mark(r.assoc[0], r.assoc[1]); mark(r.assoc[1], r.assoc[2]); }
        if (r.inverse !== null && r.inverse !== undefined && r.e >= 0) for (let j = 0; j < n; j++) mark(r.inverse, j);
        $('#ax-lab', el).textContent = 'tabel a ∗ b (baris a, kolom b); merah = saksi kegagalan';
        const rows = [['ketertutupan', r.closed ? badge('no') + ' f(' + r.closed[0] + ', ' + r.closed[1] + ') = ' + fN(r.closed[2], 3) + ' bukan bilangan bulat' : badge('ok') + ' (operasi mod n)'],
          ['asosiatif', r.closed ? '—' : r.assoc ? badge('no') + ' (' + r.assoc[0] + '∗' + r.assoc[1] + ')∗' + r.assoc[2] + ' = ' + r.assoc[3] + ' ≠ ' + r.assoc[4] + ' = ' + r.assoc[0] + '∗(' + r.assoc[1] + '∗' + r.assoc[2] + ')' : badge('ok') + ' semua ' + n ** 3 + ' triple'],
          ['identitas', r.closed ? '—' : r.e >= 0 ? badge('ok') + ' e = ' + r.e : badge('no') + ' tidak ada e dengan e∗a = a∗e = a'],
          ['invers', r.closed || r.e < 0 ? '—' : r.inverse === null ? badge('ok') + ' setiap a punya invers' : badge('no') + ' a = ' + r.inverse + ' tidak punya invers'],
          ['kesimpulan', r.group ? 'grup (bukti tuntas atas ' + n + ' unsur)' : 'bukan grup'], ['status', STS.eks + ' pemeriksaan tuntas']];
        ro.innerHTML = kv(rows);
      } else {
        const opS = $('#ax-f', el).value, eS = $('#ax-e', el).value, iS = $('#ax-i', el).value, res = SY.sampleAxioms(opS, eS, iS, dom, par.N, 17), D = SY.DOMAINS[dom];
        const f = DG.compile(opS, ['a', 'b']), inv = DG.compile(iS, ['a']), E = res.E, a0 = par.a0, ia = inv({ a: a0 }, DG.NUM), prod = f({ a: a0, b: ia }, DG.NUM);
        const R = SY.rng(17), V = plotView(c.W, c.H, -3.2, 3.2, -1, 1, 20); x.strokeStyle = AL(P.ink, 0.3); x.beginPath(); x.moveTo(V.X(-3.2), V.Y(0)); x.lineTo(V.X(3.2), V.Y(0)); x.stroke();
        for (let k = 0; k < Math.min(par.N, 600); k++) { const a = D.draw(R); D.draw(R); D.draw(R); if (Math.abs(a) <= 3.2) dot(x, V.X(a), V.Y(0.35 * Math.sin(k)), 2, AL(P.blue, 0.6)); }
        const bad = !D.ok(ia) || !(Math.abs(prod - E) < 1e-9);
        if (Math.abs(a0) <= 3.2) { seg2(x, V.X(a0), V.Y(-0.9), V.X(a0), V.Y(0.9), bad ? P.red : P.yelt, 2); lbl(x, 'a = ' + fN(a0, 2), V.X(a0) + 6, V.Y(0.8), bad ? P.red : P.ink); }
        $('#ax-lab', el).textContent = 'titik biru: nilai a yang disampel (sumbu tegak hanya untuk memisahkan titik)';
        const fl = res.fail, rows = [['domain', D.name + ', ' + res.N + ' sampel acak berbenih'],
          ['ketertutupan', fl.closed ? badge('no') + ' ' + fN(fl.closed[0], 3) + ' ∗ ' + fN(fl.closed[1], 3) + ' = ' + fN(fl.closed[2], 3) + ' di luar ' + D.name : 'tidak ada kegagalan pada sampel'],
          ['asosiatif', fl.assoc ? badge('no') + ' a, b, c = ' + fl.assoc.slice(0, 3).map(v => fN(v, 3)).join(', ') + ': ' + fN(fl.assoc[3], 4) + ' ≠ ' + fN(fl.assoc[4], 4) : 'tidak ada kegagalan pada sampel'],
          ['identitas e = ' + fN(E, 3), fl.ident ? badge('no') + ' gagal' : 'tidak ada kegagalan pada sampel'], ['invers', fl.inverse ? badge('no') + ' a = ' + fN(fl.inverse[0], 3) + ': a ∗ a⁻¹ = ' + fN(fl.inverse[2], 4) : 'tidak ada kegagalan pada sampel'],
          ['uji titik a = ' + fN(a0, 2), 'a⁻¹ = ' + (isFinite(ia) ? fN(ia, 4) : 'tak terdefinisi') + ', a ∗ a⁻¹ = ' + (isFinite(prod) ? fN(prod, 4) : 'tak terdefinisi') + ' ' + (bad ? badge('no') + ' kontra-contoh eksak' : '')],
          ['kesimpulan', res.passed && !bad ? 'lulus pada sampel. Ini BUKAN bukti: himpunan tak hingga tidak dapat diperiksa tuntas.' : 'bukan grup: satu kontra-contoh cukup sebagai bukti'],
          ['status', res.passed && !bad ? STS.num + ' bukti numerik saja' : STS.eks + ' sanggahan dengan kontra-contoh']];
        ro.innerHTML = kv(rows);
      }
    } catch (e) { errBox(ro, e); }
  }
  return draw;
});

widget('sy-action', el => {
  const cv = $('#ac-cv', el), ro = $('#ac-ro', el), sg = $('#ac-g', el), sx = $('#ac-x', el);
  let obj = 'poligon', A, G, par;
  const OBJ = { poligon: 'segi-n, D_n', kubusV: 'kubus: titik sudut', kubusE: 'kubus: rusuk', kubusF: 'kubus: muka', tetra: 'tetrahedron: T', tetraTd: 'tetrahedron: T_d' };
  par = rngUI($('#ac-par', el), [{ k: 'n', l: 'n (segi-n)', min: 3, max: 8, step: 1, v: 6, f: v => String(v) }, { k: 'k', l: 'warna k', min: 2, max: 4, step: 1, v: 3, f: v => String(v) }], key => { if (key === 'n' && obj === 'poligon') load(); else draw(); });
  segBtns($('#ac-o', el), Object.keys(OBJ).map(k => [k, OBJ[k]]), obj, v => { obj = v; load(); });
  const S3 = scene3(cv, { redraw: () => draw(), R: 1.9, pitch: 0.45, yaw: 0.6 });
  function load() {
    if (obj === 'poligon') { G = SY.Dn(par.n); A = SY.permAction(G); }
    else if (obj.startsWith('kubus')) { G = SY.build('O'); A = SY.coordAction(G, SY.CUBE[obj.slice(-1)]); }
    else { G = SY.build(obj === 'tetra' ? 'T' : 'Td'); A = SY.coordAction(G, SY.TET); }
    sg.innerHTML = G.names.map((s, i) => '<option value="' + i + '">' + esc(s) + '</option>').join(''); sg.value = String(Math.min(1, G.n - 1));
    sx.innerHTML = A.pts.map((s, i) => '<option value="' + i + '">' + (i + 1) + '</option>').join(''); sx.value = '0'; draw();
  }
  sg.addEventListener('change', () => draw()); sx.addEventListener('change', () => draw());
  function draw() {
    if (!A) return;
    const g = +sg.value, x0 = +sx.value, p = A.act[g], orb = SY.orbit(A, x0), st = SY.stabilizer(A, x0), m = A.pts.length, k = par.k;
    if (obj === 'poligon') {
      const c = ctx(cv), x = c.x, n = m, V = view(c.W, c.H, -1.35, 1.35, -1.35, 1.35, 12), pos = i => [Math.cos(Math.PI / 2 + 2 * Math.PI * i / n), Math.sin(Math.PI / 2 + 2 * Math.PI * i / n)];
      x.beginPath(); for (let i = 0; i <= n; i++) { const q = pos(i % n); i ? x.lineTo(V.X(q[0]), V.Y(q[1])) : x.moveTo(V.X(q[0]), V.Y(q[1])); } x.fillStyle = AL(P.mut, 0.1); x.fill(); x.strokeStyle = AL(P.ink, 0.6); x.lineWidth = 1.5; x.stroke();
      for (let i = 0; i < n; i++) { const a = pos(i), b = pos(p[i]); if (p[i] === i) { x.beginPath(); x.arc(V.X(a[0]), V.Y(a[1]), 15, 0, TAU); x.strokeStyle = AL(P.blue, 0.6); x.lineWidth = 1.5; x.stroke(); } else { const mx = (a[0] + b[0]) / 2 * 0.7, my = (a[1] + b[1]) / 2 * 0.7; x.beginPath(); x.moveTo(V.X(a[0]), V.Y(a[1])); x.quadraticCurveTo(V.X(mx), V.Y(my), V.X(b[0]), V.Y(b[1])); x.strokeStyle = AL(P.ink, 0.55); x.lineWidth = 1.4; x.stroke(); const t = 0.92, qx = (1 - t) * (1 - t) * a[0] + 2 * (1 - t) * t * mx + t * t * b[0], qy = (1 - t) * (1 - t) * a[1] + 2 * (1 - t) * t * my + t * t * b[1]; arrow(x, V.X(qx), V.Y(qy), V.X(b[0]), V.Y(b[1]), AL(P.ink, 0.7), 1.4, 8); } }
      for (let i = 0; i < n; i++) { const a = pos(i); dot(x, V.X(a[0]), V.Y(a[1]), 9, i === x0 ? P.yel : orb.includes(i) ? AL(P.blue, 0.5) : P.bg, P.ink); lbl(x, String(i + 1), V.X(a[0]), V.Y(a[1]), P.ink, 'center', 11); }
      $('#ac-lab', el).textContent = 'panah: i ↦ g(i); lingkaran biru: titik tetap';
    } else {
      const S = S3.begin(), E = []; for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) { const a = SY.CUBE.V[i], b = SY.CUBE.V[j]; if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) === 2) E.push([a, b]); }
      const sc = 0.8, P3 = v => v.map(t => t * sc);
      if (obj.startsWith('kubus')) E.forEach(([a, b]) => S.curve([P3(a), P3(b)], AL(P.ink, 0.5), 1.4)); else for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) S.curve([P3(SY.TET[i]), P3(SY.TET[j])], AL(P.ink, 0.5), 1.4);
      const M = G.el[g], det = M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]), Sm = det < 0 ? M.map(r => r.map(v => -v)) : M, tr = Sm[0][0] + Sm[1][1] + Sm[2][2];
      if (tr < 2.999) { let ax = [Sm[2][1] - Sm[1][2], Sm[0][2] - Sm[2][0], Sm[1][0] - Sm[0][1]]; if (Math.hypot(...ax) < 1e-9) ax = [0, 1, 2].map(j => [Sm[0][j] + (j === 0), Sm[1][j] + (j === 1), Sm[2][j] + (j === 2)]).find(v => Math.hypot(...v) > 1e-9); const l = Math.hypot(...ax), u = ax.map(v => 1.35 * v / l); S.curve([u.map(v => -v), u], P.red, 2, [6, 4], 0.02); }
      A.coords.forEach((c0, i) => { const a = P3(c0), b = P3(A.coords[p[i]]); if (p[i] !== i) S.arrow(a, [b[0] - a[0], b[1] - a[1], b[2] - a[2]].map(v => v * 0.9), AL(P.ink, 0.7), 1.4, null, 0.04); });
      A.coords.forEach((c0, i) => S.dot(P3(c0), i === x0 ? P.yel : orb.includes(i) ? P.blue : P.mut, i === x0 ? 6 : 4.5, String(i + 1)));
      S.end(); $('#ac-lab', el).textContent = 'seret untuk memutar · garis merah putus-putus: sumbu unsur';
    }
    const cyc = SY.cycles(p).filter(c0 => c0.length > 1), b = SY.burnside(A, k), en = SY.countColorOrbits(A, k);
    ro.innerHTML = kv([['grup', esc(G.name) + ', |G| = ' + G.n], ['unsur g', esc(G.names[g])], ['g sebagai permutasi', cyc.length ? cyc.map(c0 => '(' + c0.map(i => i + 1).join(' ') + ')').join('') : 'identitas pada titik'],
      ['orbit titik ' + (x0 + 1), '{' + orb.map(i => i + 1).join(', ') + '}, ' + orb.length + ' titik'], ['stabilizer', st.length + ' unsur: ' + esc(st.slice(0, 6).map(h => G.names[h]).join(', ')) + (st.length > 6 ? ', …' : '')],
      ['orbit–stabilizer', orb.length + ' × ' + st.length + ' = ' + orb.length * st.length + ' = |G| ' + ok(orb.length * st.length === G.n)], ['semua orbit', SY.orbits(A).length + ' orbit pada ' + m + ' titik'],
      ['Burnside, k = ' + k, '(1/|G|) Σ k^{c(g)} = ' + b.sum + '/' + G.n + ' = ' + b.count], ['enumerasi', en === null ? 'dilewati (k^' + m + ' terlalu besar)' : en + ' orbit dari ' + Math.pow(k, m) + ' pewarnaan ' + ok(en === b.count)],
      ['status', STS.eks + '; gambar ' + STS.vis]]);
  }
  load();
  return draw;
});

widget('sy-prod', el => {
  const ro = $('#pr-ro', el), sc = $('#pr-cmp', el);
  const par = rngUI($('#pr-par', el), [{ k: 'n', l: 'n (ℤ_n normal)', min: 2, max: 9, step: 1, v: 3, f: v => String(v) }, { k: 'm', l: 'm (ℤ_m bertindak)', min: 2, max: 6, step: 1, v: 4, f: v => String(v) }, { k: 'r', l: 'r (b a b⁻¹ = aʳ)', min: 1, max: 8, step: 1, v: 2, f: v => String(v) }], () => run());
  const CMP = { D: 'dihedral D_{nm/2}', Zc: 'siklik ℤ_{nm}', prod: 'hasil kali langsung ℤ_n × ℤ_m', S3: 'S₃', A4: 'A₄', Q8: 'Q₈', D4: 'D₄', Z3Z4: 'ℤ₃ ⋊ ℤ₄' };
  sc.innerHTML = Object.keys(CMP).map(k => '<option value="' + k + '">' + esc(CMP[k]) + '</option>').join(''); sc.value = 'D'; sc.addEventListener('change', run);
  const inv = G => { const ds = SY.derivedSeries(G); return { n: G.n, ab: SY.isAbelian(G), Z: SY.center(G).length, cl: SY.classes(G).length, os: JSON.stringify(SY.orderStats(G)).replace(/[{}"]/g, '').replace(/,/g, ' · '), dl: ds.solvable ? ds.series.length - 1 : '∞' }; };
  function run() {
    let G; try { G = SY.semidirect(par.n, par.m, par.r); } catch (e) { ro.innerHTML = '<div class="msg bad">' + esc(e.message) + '</div><p class="small">Tanpa syarat ini, a ↦ aʳ bukan automorfisme ℤ_n atau aksi ℤ_m tidak terdefinisi, jadi hasil kali semilangsung tidak ada.</p>'; return; }
    const k = sc.value, nm = par.n * par.m; let H = null;
    try { H = k === 'D' ? (nm % 2 === 0 && nm / 2 >= 3 ? SY.Dn(nm / 2) : null) : k === 'Zc' ? SY.Zn(nm) : k === 'prod' ? SY.direct(SY.Zn(par.n), SY.Zn(par.m)) : k === 'D4' ? SY.Dn(4) : SY.build(k); } catch (e) { H = null; }
    const a = inv(G), rows = [['G', esc(G.name) + ': ' + esc(G.note)], ['invarian G', '|G| = ' + a.n + ', ' + (a.ab ? 'abelian' : 'tak abelian') + ', |Z| = ' + a.Z + ', ' + a.cl + ' kelas, panjang turunan ' + a.dl], ['orde unsur G', a.os]];
    if (!H) rows.push(['pembanding', 'tidak terdefinisi untuk n·m = ' + nm]);
    else { const b = inv(H), f = SY.isomorphism(G, H), diff = ['n', 'ab', 'Z', 'cl', 'os', 'dl'].filter(t => a[t] !== b[t]);
      rows.push(['H', esc(H.name)], ['invarian H', '|H| = ' + b.n + ', ' + (b.ab ? 'abelian' : 'tak abelian') + ', |Z| = ' + b.Z + ', ' + b.cl + ' kelas, panjang turunan ' + b.dl], ['orde unsur H', b.os],
        ['G ≅ H?', f ? badge('ok') + ' isomorfik: a ↦ ' + esc(H.names[f[G.gens[0]]]) + ', b ↦ ' + esc(H.names[f[G.gens[1]]]) + ' (homomorfisme bijektif, diperiksa atas ' + G.n * G.n + ' pasangan)'
          : badge('no') + (diff.length ? ' invarian berbeda (' + diff.join(', ') + ')' : ' invarian sama, tetapi pencarian tuntas atas bayangan pembangkit tidak menemukan isomorfisme')]); }
    const N = SY.genSub(G, [G.gens[0]]), Q = SY.quotient(G, N), K = SY.complement(G, N);
    rows.push(['ekstensi', '1 → ⟨a⟩ ≅ ℤ_' + N.length + ' → G → G/⟨a⟩ ≅ ' + esc(identify(Q)) + ' → 1'], ['terpecah?', K ? badge('ok') + ' komplemen ' + esc(subLabel(G, K)) + ' (orde ' + K.length + ')' : badge('no')]);
    const Q8 = SY.Q8(), Ni = SY.genSub(Q8, [Q8.names.indexOf('i')]); rows.push(['pembanding Q₈', '1 → ⟨i⟩ ≅ ℤ₄ → Q₈ → ℤ₂ → 1 ' + (SY.complement(Q8, Ni) ? 'terpecah' : 'tidak terpecah: satu-satunya unsur orde 2 adalah −1 ∈ ⟨i⟩') + ', jadi Q₈ bukan hasil kali semilangsung ℤ₄ ⋊ ℤ₂']);
    rows.push(['status', STS.eks + ' pencarian dan pemeriksaan tuntas']);
    ro.innerHTML = kv(rows);
  }
  run();
});
