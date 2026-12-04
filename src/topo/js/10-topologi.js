/* 4.1 Topologi dasar: laboratorium ruang hingga dan penjelajah ruang */
const subTxt = (m, n) => '{' + [...Array(n).keys()].filter(i => m & (1 << i)).map(i => 'abcdef'[i]).join(',') + '}';
widget('tp-finite', el => {
  const cv = $('#fi-cv', el), ro = $('#fi-ro', el), box = $('#fi-sets', el);
  let pid = 'lingkaran', n = 4, fam = [], A = 1, fmap = null;
  const load = id => { const F = TP.FINITE[id]; n = F.n; fam = id === 'bukan' ? [0, (1 << n) - 1].concat(F.fam) : TP.generate(n, F.fam); A = 1; fmap = [...Array(n).keys()]; sets(); draw(); };
  segBtns($('#fi-pre', el), Object.keys(TP.FINITE).map(k => [k, TP.FINITE[k].name]), pid, v => { pid = v; load(v); });
  $('#fi-gen', el).addEventListener('click', () => { fam = TP.generate(n, fam); sets(); draw(); });
  function sets() {
    const all = [...Array(1 << n).keys()].sort((a, b) => TP.popc(a) - TP.popc(b) || a - b);
    box.innerHTML = all.map(m => '<label class="chk"><input type="checkbox" data-m="' + m + '"' + (fam.includes(m) ? ' checked' : '') + '> ' + subTxt(m, n) + '</label>').join('') +
      '<span class="small" style="flex-basis:100%">peta f: ' + [...Array(n).keys()].map(i => 'abcdef'[i] + '↦<select data-f="' + i + '">' + [...Array(n).keys()].map(j => '<option value="' + j + '"' + (fmap[i] === j ? ' selected' : '') + '>' + 'abcdef'[j] + '</option>').join('') + '</select>').join(' ') + '</span>';
    $$('input[data-m]', box).forEach(c => c.addEventListener('change', () => { const m = +c.dataset.m; fam = c.checked ? fam.concat([m]) : fam.filter(x => x !== m); draw(); }));
    $$('select[data-f]', box).forEach(s => s.addEventListener('change', () => { fmap[+s.dataset.f] = +s.value; draw(); }));
  }
  const pos = (i, W, H) => { const a = -Math.PI / 2 + TAU * i / n, r = Math.min(W, H) * 0.32; return [W / 2 + r * Math.cos(a), H / 2 + r * Math.sin(a)]; };
  dragOn(cv, { hit: p => { const r = cv.getBoundingClientRect(); for (let i = 0; i < n; i++) { const q = pos(i, r.width, r.height); if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 28) return 'p' + i; } return null; },
    start: w => { A ^= 1 << +w.slice(1); draw(); }, move: () => {} });
  function draw() {
    const c = ctx(cv), x = c.x, chk = TP.topoCheck(n, fam), rows = [];
    rows.push(['keluarga buka', fam.slice().sort((a, b) => TP.popc(a) - TP.popc(b) || a - b).map(m => subTxt(m, n)).join(' ')]);
    if (!chk.ok) {
      rows.push(['aksioma', badge('no') + ' bukan topologi: ' + chk.missing.slice(0, 4).map(m => m.kind === 'gabungan' ? subTxt(m.a, n) + ' ∪ ' + subTxt(m.b, n) + ' = ' + subTxt(m.r, n) + ' tidak buka' : m.kind === 'irisan' ? subTxt(m.a, n) + ' ∩ ' + subTxt(m.b, n) + ' = ' + subTxt(m.r, n) + ' tidak buka' : (m.kind === 'kosong' ? '∅' : 'X') + ' harus buka').join('; ')]);
      rows.push(['akibat', 'interior, closure, dan kontinuitas tidak didefinisikan sampai aksioma terpenuhi. Tombol "lengkapi" menambah himpunan seminimal mungkin.']);
    } else {
      const top = fam, it = TP.interior(top, A), cl = TP.closure(top, A, n), bd = TP.boundaryT(top, A, n), sp = TP.separation(top, n), comps = TP.components(top, n), fc = TP.continuous(fmap, top, n, top);
      rows.push(['aksioma', badge('ok') + ' topologi pada ' + n + ' titik, ' + top.length + ' himpunan buka'], ['A', subTxt(A, n) + (top.includes(A) ? ' (buka)' : '') + (top.includes(((1 << n) - 1) & ~A) ? ' (tertutup)' : '')],
        ['int A, cl A, ∂A', subTxt(it, n) + ', ' + subTxt(cl, n) + ', ' + subTxt(bd, n)], ['terhubung', TP.connectedT(top, n) ? 'ya (ruang hingga: terhubung ⇔ terhubung lintasan)' : 'tidak; komponen ' + comps.map(g => '{' + g.map(i => 'abcdef'[i]).join(',') + '}').join(' ')],
        ['pemisahan', 'T₀ ' + (sp.T0 ? 'ya' : 'tidak') + ', T₁ ' + (sp.T1 ? 'ya' : 'tidak') + ', Hausdorff ' + (sp.T2 ? 'ya' : 'tidak') + (sp.T1 ? '' : ' (ruang hingga T₁ pasti diskret)')],
        ['f kontinu?', fc.ok ? badge('ok') + ' prapeta setiap buka adalah buka' : badge('no') + ' f⁻¹(' + subTxt(fc.bad[0].V, n) + ') = ' + subTxt(fc.bad[0].pre, n) + ' tidak buka'],
        ['status', '<span class="st st-inv">eksak</span> pemeriksaan tuntas atas ' + (1 << n) + ' subhimpunan']);
    }
    /* diagram spesialisasi */
    const Q = [...Array(n).keys()].map(i => pos(i, c.W, c.H));
    if (chk.ok) for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { if (a === b || !(TP.closure(fam, 1 << b, n) & (1 << a))) continue; const back = TP.closure(fam, 1 << a, n) & (1 << b); arrow(x, Q[a][0], Q[a][1], Q[a][0] + 0.8 * (Q[b][0] - Q[a][0]), Q[a][1] + 0.8 * (Q[b][1] - Q[a][1]), back ? P.mut : P.ink, 1.4); }
    Q.forEach((q, i) => { const inA = A & (1 << i); dot(x, q[0], q[1], 14, inA ? P.yel : P.bg, P.ink); lbl(x, 'abcdef'[i], q[0], q[1], P.ink, 'center', 15); });
    lbl(x, 'panah x → y: x ∈ cl{y}', 10, c.H - 12, P.mut, 'left', 12);
    ro.innerHTML = kv(rows);
  }
  load(pid);
  return draw;
});

/* ---------- penjelajah ruang ---------- */
const SPX = {
  S2: ['sin(u)*cos(v)', 'sin(u)*sin(v)', 'cos(u)', [[0, Math.PI], [-Math.PI, Math.PI]]],
  T2: ['(1.4+0.55*cos(u))*cos(v)', '(1.4+0.55*cos(u))*sin(v)', '0.55*sin(u)', [[-Math.PI, Math.PI], [-Math.PI, Math.PI]]],
  silinder: ['cos(v)', 'sin(v)', 'u-0.5', [[0, 1], [-Math.PI, Math.PI]]],
  anulus: ['(1+u)*cos(v)*0.7', '(1+u)*sin(v)*0.7', '0', [[0, 1], [-Math.PI, Math.PI]]],
  mobius: ['(1+0.4*u*cos(v/2))*cos(v)', '(1+0.4*u*cos(v/2))*sin(v)', '0.4*u*sin(v/2)', [[-1, 1], [0, 2 * Math.PI]]],
  disk: ['u*cos(v)', 'u*sin(v)', '0', [[0, 1], [-Math.PI, Math.PI]]],
  klein: ['(1.2+cos(v/2)*sin(u)-sin(v/2)*sin(2*u))*cos(v)*0.7', '(1.2+cos(v/2)*sin(u)-sin(v/2)*sin(2*u))*sin(v)*0.7', '(sin(v/2)*sin(u)+cos(v/2)*sin(2*u))*0.7', [[0, 2 * Math.PI], [0, 2 * Math.PI]]],
  tusuk: ['(0.25+u)*cos(v)', '(0.25+u)*sin(v)', '0', [[0, 1.3], [-Math.PI, Math.PI]]],
  bola3: ['sin(u)*cos(v)*0.9', 'sin(u)*sin(v)*0.9', 'cos(u)*0.9', [[0, Math.PI], [-Math.PI, Math.PI]]]
};
/* kata sisi poligon: [label, arah ±1, bebas?] */
const POLY = { S2: [['a', 1], ['a', -1]], T2: [['a', 1], ['b', 1], ['a', -1], ['b', -1]], klein: [['a', 1], ['b', 1], ['a', 1], ['b', -1]], RP2: [['a', 1], ['b', 1], ['a', 1], ['b', 1]],
  silinder: [['a', 1], ['∂', 1, 1], ['a', -1], ['∂', 1, 1]], anulus: [['a', 1], ['∂', 1, 1], ['a', -1], ['∂', 1, 1]], mobius: [['a', 1], ['∂', 1, 1], ['a', 1], ['∂', 1, 1]], disk: [['∂', 1, 1], ['∂', 1, 1], ['∂', 1, 1]] };
widget('tp-space', el => {
  const cv = $('#sp-cv', el), ro = $('#sp-ro', el), svg = $('#sp-poly', el);
  let sid = 'T2'; const MS = {};
  const par = rngUI($('#sp-par', el), [{ k: 't', l: 'deformasi t', min: 0, max: 1, step: 0.01, v: 0 }], () => draw());
  segBtns($('#sp-s', el), Object.keys(TP.CAT).map(k => [k, TP.CAT[k].name]), sid, v => { sid = v; par.set('t', 0); draw(); });
  const S = scene3(cv, { redraw: () => draw(), R: 1.6 });
  function mesh(id, t) {
    const k = id + (id === 'silinder' ? t.toFixed(2) : ''); if (MS[k]) return MS[k];
    let X = SPX[id]; if (id === 'silinder' && t > 0) X = ['((1-' + t + ')+' + t + '*(1+u)*0.7)*cos(v)', '((1-' + t + ')+' + t + '*(1+u)*0.7)*sin(v)', '(1-' + t + ')*(u-0.5)', X[3]];
    const f = DG.vfun(X.slice(0, 3), ['u', 'v']), d = X[3], N = 34, Pm = [];
    for (let i = 0; i < N; i++) { Pm.push([]); for (let j = 0; j < N; j++) Pm[i].push(f([d[0][0] + (d[0][1] - d[0][0]) * i / (N - 1), d[1][0] + (d[1][1] - d[1][0]) * j / (N - 1)])); }
    return (MS[k] = { P: Pm });
  }
  function polygon() {
    const W = POLY[sid]; if (!W) { svg.innerHTML = '<text x="160" y="160" text-anchor="middle" class="ax">' + (sid === 'S1' || sid === 'delapan' ? 'kompleks berdimensi 1: tidak ada poligon' : 'tidak ada poligon fundamental tunggal') + '</text>'; return; }
    const m = W.length, R = 120, cx = 160, cy = 160, pt = i => { const a = Math.PI / 2 + Math.PI / m - TAU * i / m; return [cx + R * Math.cos(a), cy - R * Math.sin(a)]; };
    let h = '<polygon points="' + [...Array(m).keys()].map(i => pt(i).join(',')).join(' ') + '" fill="' + AL(P.mut, 0.15) + '" stroke="none"/>';
    W.forEach((e, i) => { let [a, b] = [pt(i), pt((i + 1) % m)]; if (m === 2) { const o = i ? 60 : -60; h += '<path d="M' + a + ' Q' + (cx + o) + ',' + cy + ' ' + b + '" fill="none" stroke="' + (e[2] ? P.mut : e[0] === 'a' ? P.blue : P.red) + '" stroke-width="3"/>'; }
      else h += '<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '" stroke="' + (e[2] ? P.mut : e[0] === 'a' ? P.blue : P.red) + '" stroke-width="3"' + (e[2] ? ' stroke-dasharray="5 4"' : '') + '/>';
      if (!e[2]) { const s = e[1] > 0 ? a : b, t = e[1] > 0 ? b : a, mx = (s[0] + t[0]) / 2 + (m === 2 ? (i ? 30 : -30) : 0), my = (s[1] + t[1]) / 2, an = Math.atan2(t[1] - s[1], t[0] - s[0]);
        h += '<path d="M' + (mx + 9 * Math.cos(an)) + ',' + (my + 9 * Math.sin(an)) + ' L' + (mx - 7 * Math.cos(an - 0.5)) + ',' + (my - 7 * Math.sin(an - 0.5)) + ' L' + (mx - 7 * Math.cos(an + 0.5)) + ',' + (my - 7 * Math.sin(an + 0.5)) + 'z" fill="' + (e[0] === 'a' ? P.blue : P.red) + '"/>';
        const lx = cx + (mx - cx) * 1.18, ly = cy + (my - cy) * 1.18; h += '<text x="' + lx + '" y="' + (ly + 5) + '" text-anchor="middle" class="ax" style="font-size:15px">' + e[0] + '</text>'; } });
    const word = W.filter(e => !e[2]).map(e => e[0] + (e[1] < 0 ? '⁻¹' : '')).join('');
    h += '<text x="160" y="312" text-anchor="middle" class="ax">' + (word ? 'kata batas: ' + word : 'batas bebas (putus-putus)') + (W.some(e => e[2]) && word ? ' · putus-putus = batas' : '') + '</text>';
    svg.innerHTML = h;
  }
  function draw() {
    const c = TP.CAT[sid];
    S.begin();
    if (SPX[sid]) S.surf(mesh(sid, par.t), null, { alpha: sid === 'bola3' ? 0.35 : 0.8, base: sid === 'klein' ? P.blue : P.mut, grid: 4 });
    const circ = (cx, r, col) => { const o = []; for (let k = 0; k <= 80; k++) { const a = TAU * k / 80; o.push([cx + r * Math.cos(a), r * Math.sin(a), 0]); } S.curve(o, col, 3); };
    if (sid === 'S1') circ(0, 1, P.blue);
    if (sid === 'delapan') { circ(-0.7, 0.7, P.blue); circ(0.7, 0.7, P.red); }
    if (sid === 'wedge') { circ(-0.7, 0.7, P.blue); circ(0.7, 0.7, P.red); S.surf({ P: Array.from({ length: 16 }, (_, i) => Array.from({ length: 20 }, (_, j) => { const u = Math.PI * i / 15, v = TAU * j / 19; return [0.5 * Math.sin(u) * Math.cos(v), 0.5 * Math.sin(u) * Math.sin(v), 0.5 + 0.5 * Math.cos(u)]; })) }, null, { alpha: 0.6 }); }
    if (sid === 'titik') S.dot([0, 0, 0], P.ink, 6, 'titik');
    if (sid === 'tusuk') S.dot([0, 0, 0], P.red, 6, '0 ∉ X');
    if (sid === 'RP2') S.dot([0, 0, 0], P.mut, 1, 'ℝP² tidak dapat disematkan di ℝ³');
    S.end();
    $('#sp-lab', el).textContent = sid === 'klein' ? 'imersi (memotong diri sendiri): sematan di ℝ³ mustahil' : sid === 'silinder' ? 'geser t: silinder → anulus lewat h(φ,z) = (1+z)(cos φ, sin φ)' : 'seret untuk memutar';
    polygon();
    ro.innerHTML = kv([['dimensi', c.dim], ['kompak', c.compact ? 'ya' : 'tidak'], ['komponen batas', c.bd === null ? '— (bukan manifold)' : c.bd], ['terorientasi', c.orient === null ? '— (bukan manifold)' : c.orient ? 'ya' : 'tidak'],
      ['χ', c.chi], ['π₁', c.pi1], ['homologi H₀, H₁, …', c.H.join(', ')], ['tipe homotopi', c.hom], ['status', '<span class="st st-el">teorema</span> nilai dikutip; dihitung ulang dari triangulasi di 4.4 dan 4.9'].concat(c.note ? [] : [])].concat(c.note ? [['catatan', c.note]] : []));
  }
  return draw;
});
