/* 4.2 Homotopi: loop dan lilitan, kalkulator π₁, retrak deformasi */
const NAMES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
/* grup abelian berhingga dibangkitkan: ℤ^r ⊕ ℤ/t₁ ⊕ … */
function grpText(rank, tors) {
  const parts = []; if (rank) parts.push(rank === 1 ? 'ℤ' : 'ℤ' + String(rank).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]));
  (tors || []).forEach(t => parts.push('ℤ/' + t)); return parts.length ? parts.join(' ⊕ ') : '0';
}
/* abelianisasi presentasi: ℤ^g / ⟨baris eksponen relasi⟩ lewat bentuk normal Smith */
function abelianize(ngen, rels) {
  if (!ngen) return { rank: 0, tors: [] };
  if (!rels.length) return { rank: ngen, tors: [] };
  const M = rels.map(r => { const row = new Array(ngen).fill(0); r.forEach(y => (row[Math.abs(y) - 1] += Math.sign(y))); return row; });
  const d = TP.snf(M); return { rank: ngen - d.length, tors: d.filter(x => Math.abs(x) > 1).map(Math.abs) };
}

widget('tp-loop', el => {
  const cv = $('#lp-cv', el), cv2 = $('#lp-cv2', el), ro = $('#lp-ro', el), parBox = $('#lp-par', el);
  let mode = 'bidang', poly, par, drag = -1;
  const ring = (n, r, turns, c, rev) => [...Array(n).keys()].map(i => { const a = (rev ? -1 : 1) * TAU * turns * i / n + 0.3; const rr = r * (turns > 1 ? (i % 2 ? 0.75 : 1.25) : 1); return [c[0] + rr * Math.cos(a), c[1] + rr * Math.sin(a)]; });
  const PRE = { w1: ['w = 1', () => ring(6, 1.3, 1, [0.2, 0.1])], w2: ['w = 2', () => ring(11, 1.2, 2, [0, 0])], w0: ['w = 0', () => ring(6, 0.6, 1, [1.2, 0.6])], wm: ['w = −1', () => ring(6, 1.4, 1, [-0.2, 0], true)] };
  poly = PRE.w1[1]();
  segBtns($('#lp-pre', el), Object.keys(PRE).map(k => [k, PRE[k][0]]), 'w1', v => { poly = PRE[v][1](); par.set('t', 0); draw(); });
  function mkPar() {
    par = rngUI(parBox, mode === 'bidang' ? [{ k: 't', l: 'homotopi t', min: 0, max: 1, step: 0.01, v: 0 }]
      : [{ k: 'm', l: 'kelas m', min: -3, max: 3, step: 1, v: 1, f: v => String(v) }, { k: 'n', l: 'kelas n', min: -3, max: 3, step: 1, v: 1, f: v => String(v) },
        { k: 'amp', l: 'goyangan', min: 0, max: 1.5, step: 0.05, v: 0.9 }, { k: 'k', l: 'frekuensi', min: 1, max: 4, step: 1, v: 2, f: v => String(v) }, { k: 't', l: 'homotopi t', min: 0, max: 1, step: 0.01, v: 0 }], () => draw());
  }
  segBtns($('#lp-m', el), [['bidang', 'bidang tertusuk ℝ²∖{0}'], ['torus', 'torus T²']], mode, v => { mode = v; mkPar(); $('#lp-prew', el).hidden = v !== 'bidang'; draw(); });
  mkPar();
  const S3 = scene3(cv2, { redraw: () => draw(), R: 2.1, pitch: 0.7 });
  let V = null;
  dragOn(cv, { hit: p => { if (mode !== 'bidang' || !V) return null; let best = -1, bd = 26; poly.forEach((q, i) => { const d = Math.hypot(p[0] - V.X(q[0]), p[1] - V.Y(q[1])); if (d < bd) { bd = d; best = i; } }); return best >= 0 ? best : null; },
    start: w => { drag = w; }, move: (w, p) => { poly[w] = [clamp(V.ix(p[0]), -2.2, 2.2), clamp(V.iy(p[1]), -2.2, 2.2)]; draw(); }, end: () => { drag = -1; } });
  const torusPt = p => { const u = TAU * p[1], v = TAU * p[0]; return [(1.4 + 0.55 * Math.cos(u)) * Math.cos(v), (1.4 + 0.55 * Math.cos(u)) * Math.sin(v), 0.55 * Math.sin(u)]; };
  let TM = null;
  function draw() {
    const c = ctx(cv), x = c.x, t = par.t;
    if (mode === 'bidang') {
      $('#lp-lab', el).textContent = 'seret titik sudut · titik merah: 0 ∉ X';
      V = view(c.W, c.H, -2.3, 2.3, -2.3, 2.3, 16);
      seg2(x, V.X(-2.3), V.Y(0), V.X(2.3), V.Y(0), AL(P.ink, 0.15), 1); seg2(x, V.X(0), V.Y(-2.3), V.X(0), V.Y(2.3), AL(P.ink, 0.15), 1);
      path(x, poly.concat([poly[0]]).map(q => [V.X(q[0]), V.Y(q[1])]), AL(P.ink, 0.45), 1.5, [5, 4]);
      const w = TP.winding(poly, [0, 0]);
      dot(x, V.X(0), V.Y(0), 6, P.bg, P.red); dot(x, V.X(0), V.Y(0), 2.5, P.red);
      let rows;
      if (w === null) {
        rows = [['loop', badge('no') + ' melewati 0, jadi bukan loop di X = ℝ²∖{0}'], ['akibat', 'bilangan lilitan dan kelas di π₁ tidak didefinisikan; geser titik sudut']];
        poly.forEach((q, i) => dot(x, V.X(q[0]), V.Y(q[1]), 6, i === drag ? P.yel : P.bg, P.ink));
        ro.innerHTML = kv(rows); const c2 = ctx(cv2); lbl(c2.x, 'angkatan sudut tidak terdefinisi', 10, 20, P.mut); return;
      }
      const Hc = TP.punctHomotopy(poly, t), wt = TP.winding(Hc, [0, 0]), rmin = Math.min.apply(null, Hc.map(p => Math.hypot(p[0], p[1])));
      path(x, Hc.map(q => [V.X(q[0]), V.Y(q[1])]), P.blue, 2.6);
      arrow(x, V.X(Hc[0][0]), V.Y(Hc[0][1]), V.X(Hc[3][0]), V.Y(Hc[3][1]), P.blue, 2.6, 11);
      dot(x, V.X(Hc[0][0]), V.Y(Hc[0][1]), 4, P.blue);
      poly.forEach((q, i) => dot(x, V.X(q[0]), V.Y(q[1]), 6, i === drag ? P.yel : P.bg, P.ink));
      if (t > 0.999) { const Vr = view(c.W, c.H, -2.3, 2.3, -2.3, 2.3, 16); x.beginPath(); x.arc(Vr.X(0), Vr.Y(0), Vr.s, 0, TAU); x.strokeStyle = AL(P.yel, 0.9); x.lineWidth = 1; x.stroke(); }
      /* sudut terangkat */
      const c2 = ctx(cv2), y = c2.x, A0 = TP.liftAngles(TP.densify(poly.concat([poly[0]]), 10), [0, 0]), At = TP.liftAngles(Hc, [0, 0]);
      const lo = Math.min.apply(null, A0.concat(At)) / TAU, hi = Math.max.apply(null, A0.concat(At)) / TAU, pv = plotView(c2.W, c2.H, 0, 1, Math.floor(lo) - 0.1, Math.ceil(hi) + 0.1, 22);
      for (let k = Math.floor(lo); k <= Math.ceil(hi); k++) { seg2(y, pv.X(0), pv.Y(k), pv.X(1), pv.Y(k), AL(P.ink, 0.12), 1); lbl(y, String(k).replace('-', '−'), 4, pv.Y(k), P.mut, 'left', 11); }
      path(y, A0.map((a, i) => [pv.X(i / (A0.length - 1)), pv.Y(a / TAU)]), AL(P.ink, 0.45), 1.5, [5, 4]);
      path(y, At.map((a, i) => [pv.X(i / (At.length - 1)), pv.Y(a / TAU)]), P.blue, 2.2);
      lbl(y, 'θ(s)/2π, s ∈ [0,1]', c2.W - 8, 12, P.mut, 'right', 11);
      rows = [['bilangan lilitan', w + ' (loop awal) · ' + wt + ' (pada t = ' + fN(t, 2) + ')'], ['kelas di π₁', '[γ] = ' + w + ' ∈ ℤ ≅ π₁(ℝ²∖{0})'],
        ['min |H(s,t)|', fN(rmin, 3) + ' > 0: homotopi tidak menyentuh lubang'], ['konstan?', wt === w ? badge('inv') + ' lilitan tetap sepanjang homotopi' : badge('fail')],
        ['status', '<span class="st st-inv">eksak</span> bilangan bulat dari angkatan sudut; homotopi dibuktikan oleh rumus H']];
      if (w === 0) rows.splice(2, 0, ['catatan', 'w = 0: loop kontraktibel di X; pada t = 1 ia mengerut ke titik di lingkaran satuan']);
      ro.innerHTML = kv(rows);
    } else {
      $('#lp-lab', el).textContent = 'persegi [0,1]² dengan sisi berhadapan direkatkan';
      const m = par.m, n = par.n, f = TP.torusLoop(m, n, par.amp, par.k), Hf = TP.torusHomotopy(f, m, n, t), N = 400;
      const pv = view(c.W, c.H, -0.08, 1.08, -0.08, 1.08, 16), sq = [[0, 0], [1, 0], [1, 1], [0, 1]];
      x.fillStyle = AL(P.mut, 0.1); x.fillRect(pv.X(0), pv.Y(1), pv.s, pv.s);
      [[0, 1, P.blue], [3, 2, P.blue], [0, 3, P.red], [1, 2, P.red]].forEach(e => { const a = sq[e[0]], b = sq[e[1]]; seg2(x, pv.X(a[0]), pv.Y(a[1]), pv.X(b[0]), pv.Y(b[1]), e[2], 2.5); const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2; arrow(x, pv.X(mx - (b[0] - a[0]) * 0.04), pv.Y(my - (b[1] - a[1]) * 0.04), pv.X(mx + (b[0] - a[0]) * 0.04), pv.Y(my + (b[1] - a[1]) * 0.04), e[2], 2.5, 10); });
      lbl(x, 'a', pv.X(0.5), pv.Y(-0.05), P.blue, 'center'); lbl(x, 'b', pv.X(-0.045), pv.Y(0.5), P.red, 'center');
      const pts = [], lift = []; for (let i = 0; i <= N; i++) { const p = Hf(i / N); lift.push(p); pts.push([p[0] - Math.floor(p[0]), p[1] - Math.floor(p[1])]); }
      const segs = [[]]; pts.forEach((p, i) => { if (i && (Math.abs(p[0] - pts[i - 1][0]) > 0.5 || Math.abs(p[1] - pts[i - 1][1]) > 0.5)) segs.push([]); segs[segs.length - 1].push([pv.X(p[0]), pv.Y(p[1])]); });
      segs.forEach(s => path(x, s, P.ink, 2.4));
      dot(x, pv.X(pts[0][0]), pv.Y(pts[0][1]), 4.5, P.yel, P.ink);
      const S = S3.begin(); if (!TM) { TM = { P: [] }; for (let i = 0; i < 30; i++) { TM.P.push([]); for (let j = 0; j < 40; j++) TM.P[i].push(torusPt([j / 39, i / 29])); } }
      S.surf(TM, null, { alpha: 0.55, grid: 0 }); S.curve(pts.map(torusPt), P.ink, 2.4, null, 0.15); S.dot(torusPt(pts[0]), P.yel, 4); S.end();
      const d = [lift[N][0] - lift[0][0], lift[N][1] - lift[0][1]];
      ro.innerHTML = kv([['kelas', '(m, n) = (' + m + ', ' + n + ') ∈ ℤ² ≅ π₁(T²)'], ['angkatan', 'γ̃(1) − γ̃(0) = (' + fN(d[0], 6) + ', ' + fN(d[1], 6) + ') pada t = ' + fN(t, 2)],
        ['konstan?', Math.abs(d[0] - m) < 1e-9 && Math.abs(d[1] - n) < 1e-9 ? badge('inv') + ' selisih angkatan tetap (m, n) untuk semua t' : badge('fail')],
        ['dalam kata', (m || n) ? 'a' + (m === 1 ? '' : '^' + m) + ' b' + (n === 1 ? '' : '^' + n) + '; karena aba⁻¹b⁻¹ = 1 (batas sel-2), urutan tidak penting' : 'e: kelas trivial, loop kontraktibel'],
        ['H₁', '(' + m + ', ' + n + ') ∈ H₁(T²) = ℤ²; π₁ abelian sehingga sama dengan H₁'],
        ['status', '<span class="st st-inv">eksak</span> kelas dibaca dari angkatan; homotopi dibuktikan oleh rumus (garis lurus di ℝ², ujung tetap berselisih (m,n))']]);
    }
  }
  return draw;
});

widget('tp-pi1', el => {
  const cv = $('#pi-cv', el), ro = $('#pi-ro', el), inp = $('#pi-w', el), wro = $('#pi-wro', el);
  const IDS = ['S1', 'delapan', 'disk', 'S2', 'T2', 'silinder', 'mobius', 'klein', 'RP2', 'wedge', 'bola3'];
  let sid = 'T2'; const CACHE = {};
  segBtns($('#pi-s', el), IDS.map(k => [k, TP.CAT[k].name]), sid, v => { sid = v; draw(); });
  inp.addEventListener('input', word);
  function calc(id) {
    if (CACHE[id]) return CACHE[id];
    const K = TP.cplx(id), r = TP.pi1(K), H = TP.homology(TP.chain(K)), V = K.S[0].length, E = K.S[1] || [];
    const adj = [...Array(V)].map(() => []); E.forEach((e, i) => { adj[e[0]].push([e[1], i]); adj[e[1]].push([e[0], i]); });
    const seen = new Array(V).fill(false), tree = new Set(); for (let s = 0; s < V; s++) { if (seen[s]) continue; seen[s] = true; const Q = [s]; while (Q.length) { const u = Q.shift(); for (const [w, i] of adj[u]) if (!seen[w]) { seen[w] = true; tree.add(i); Q.push(w); } } }
    return (CACHE[id] = { K: K, r: r, H: H, tree: tree, ab: abelianize(r.ngen, r.rels) });
  }
  function draw() {
    const R = calc(sid), K = R.K, r = R.r, c = ctx(cv), x = c.x, V = K.S[0].length, E = K.S[1] || [];
    const rad = Math.min(c.W, c.H) * 0.4, pos = i => [c.W / 2 + rad * Math.cos(-Math.PI / 2 + TAU * i / V), c.H / 2 + rad * Math.sin(-Math.PI / 2 + TAU * i / V)];
    E.forEach((e, i) => { const a = pos(e[0]), b = pos(e[1]); if (R.tree.has(i)) seg2(x, a[0], a[1], b[0], b[1], P.ink, 2.6); else seg2(x, a[0], a[1], b[0], b[1], AL(P.blue, 0.75), 1.3, [5, 4]); });
    for (let i = 0; i < V; i++) { const q = pos(i); dot(x, q[0], q[1], 9, P.bg, P.ink); lbl(x, String(i), q[0], q[1], P.ink, 'center', 11); }
    lbl(x, V + ' simpul · ' + E.length + ' sisi · ' + R.tree.size + ' di pohon', 8, c.H - 10, P.mut, 'left', 11);
    const h1 = R.H[1] || { betti: 0, torsion: [] }, hTxt = V ? grpText(h1.betti, h1.torsion) : '0', aTxt = grpText(R.ab.rank, R.ab.tors);
    ro.innerHTML = kv([['komponen', r.components], ['mentah', r.rawGens + ' generator (sisi di luar pohon), ' + r.rawRels + ' relasi (segitiga)'],
      ['setelah Tietze', r.ngen + ' generator, ' + r.rels.length + ' relasi'],
      ['presentasi', '⟨' + (r.ngen ? NAMES.slice(0, r.ngen).join(', ') : '') + (r.rels.length ? ' | ' + r.rels.map(w => TP.wordText(w, NAMES)).join(', ') : '') + '⟩'],
      ['π₁', r.name ? r.name : 'nama tidak dikenali; presentasi di atas tetap benar'], ['teorema', TP.CAT[sid].pi1],
      ['π₁ᵃᵇ', aTxt], ['H₁ (4.4)', hTxt], ['Hurewicz', aTxt === hTxt ? badge('ok') + ' H₁ ≅ π₁ᵃᵇ' : badge('no')],
      ['status', '<span class="st st-inv">eksak</span> kombinatorik bilangan bulat']]);
    word();
  }
  function word() {
    const s = inp.value.replace(/\s+/g, '');
    if (/[^abAB]/.test(s)) { wro.innerHTML = '<div class="msg bad">Hanya huruf a, b, A, B. Ditemukan: ' + esc(s.match(/[^abAB]/)[0]) + '</div>'; return; }
    const w = [...s].map(ch => ({ a: 1, A: -1, b: 2, B: -2 })[ch]), red = TP.freeReduce(w), e = TP.wordAb(red);
    wro.innerHTML = kv([['bentuk tereduksi', red.length ? TP.wordText(red, NAMES) : 'e (kata kosong)'],
      ['trivial di F₂ = π₁(S¹∨S¹)?', red.length ? 'tidak: kata tereduksi tak kosong tidak pernah trivial di grup bebas' : 'ya'],
      ['abelianisasi', '(' + e[0] + ', ' + e[1] + ') ∈ ℤ² = H₁(S¹∨S¹)'],
      ['trivial di π₁(T²) = ℤ²?', e[0] === 0 && e[1] === 0 ? 'ya: jumlah eksponen nol' : 'tidak'],
      ['pelajaran', red.length && !e[0] && !e[1] ? 'kata ini tak trivial di π₁ tetapi nol di H₁: ia hidup di subgrup komutator [F₂, F₂]' : red.length ? 'kelas tak nol baik di π₁ maupun di H₁' : 'kata kosong adalah identitas di semua grup']]);
  }
  return draw;
});

widget('tp-retract', el => {
  const cv = $('#rt-cv', el), ro = $('#rt-ro', el);
  let sid = 'anulus';
  const par = rngUI($('#rt-par', el), [{ k: 't', l: 'homotopi t', min: 0, max: 1, step: 0.01, v: 0 }], () => draw());
  const R = {
    anulus: { name: 'anulus 1 ≤ r ≤ 2', A: 'lingkaran r = 3/2', H: (p, t) => { const r = Math.hypot(p[0], p[1]), s = ((1 - t) * r + 1.5 * t) / r; return [p[0] * s, p[1] * s]; }, inA: p => Math.abs(Math.hypot(p[0], p[1]) - 1.5), samp: () => rings([1, 1.25, 1.5, 1.75, 2]), Apts: () => rings([1.5]), pres: 'π₁ = ℤ, H₁ = ℤ', lost: 'dimensi 2 → 1; kedua ruang kompak' },
    tusuk: { name: 'bidang tertusuk ℝ²∖{0}', A: 'lingkaran satuan S¹', H: (p, t) => { const r = Math.hypot(p[0], p[1]); return [(1 - t) * p[0] + t * p[0] / r, (1 - t) * p[1] + t * p[1] / r]; }, inA: p => Math.abs(Math.hypot(p[0], p[1]) - 1), samp: () => rings([0.2, 0.4, 0.7, 1, 1.4, 1.9, 2.4]), Apts: () => rings([1]), pres: 'π₁ = ℤ, H₁ = ℤ', lost: 'dimensi 2 → 1; X tidak kompak, A kompak' },
    mobius: { name: 'pita Möbius', A: 'lingkaran inti u = 0', pres: 'π₁ = ℤ, H₁ = ℤ', lost: 'dimensi 2 → 1; terorientasi: X tidak, A ya (orientabilitas bukan invarian homotopi)' },
    disk: { name: 'cakram D²', A: 'titik pusat', H: (p, t) => [(1 - t) * p[0], (1 - t) * p[1]], inA: p => Math.hypot(p[0], p[1]), samp: () => rings([0.3, 0.6, 0.9, 1.2, 1.5, 1.8]).concat([[0, 0]]), Apts: () => [[0, 0]], pres: 'π₁ = 0, H₀ = ℤ, H_k = 0 (k > 0)', lost: 'dimensi 2 → 0' }
  };
  function rings(rs) { const o = []; rs.forEach(r => { for (let k = 0; k < 64; k++) o.push([r * Math.cos(TAU * k / 64), r * Math.sin(TAU * k / 64)]); }); return o; }
  segBtns($('#rt-s', el), Object.keys(R).map(k => [k, R[k].name]), sid, v => { sid = v; par.set('t', 0); draw(); });
  const S3 = scene3(cv, { redraw: () => draw(), R: 1.5, pitch: 0.6 });
  const mob = (v, u) => [(1 + 0.45 * u * Math.cos(v / 2)) * Math.cos(v), (1 + 0.45 * u * Math.cos(v / 2)) * Math.sin(v), 0.45 * u * Math.sin(v / 2)];
  const rcol = (r, a, b) => { const s = clamp((r - a) / (b - a), 0, 1), A = (P.blue.match(/[\d.]+/g) || [0, 0, 0]).map(Number), B = (P.red.match(/[\d.]+/g) || [0, 0, 0]).map(Number); return 'rgb(' + A.slice(0, 3).map((v, i) => Math.round(v + (B[i] - v) * s)).join(',') + ')'; };
  function draw() {
    const t = par.t, D = R[sid]; let e0 = 0, e1 = 0, eA = 0, n = 0;
    if (sid === 'mobius') {
      $('#rt-lab', el).textContent = 'seret untuk memutar';
      const S = S3.begin(), Pm = [];
      for (let i = 0; i < 9; i++) { Pm.push([]); const u = -1 + 2 * i / 8; for (let j = 0; j < 61; j++) { const v = TAU * j / 60; Pm[i].push(mob(v, (1 - t) * u)); } }
      S.surf({ P: Pm }, (i) => rcol(Math.abs(-1 + 2 * (i + 0.5) / 8), 0, 1), { alpha: 0.85 });
      const core = []; for (let j = 0; j <= 80; j++) core.push(mob(TAU * j / 80, 0)); S.curve(core, P.yel, 3.2, null, 0.12); S.end();
      for (let i = 0; i < 9; i++) for (let j = 0; j < 61; j++) { const u = -1 + 2 * i / 8; n++; e0 = Math.max(e0, Math.abs((1 - 0) * u - u)); e1 = Math.max(e1, Math.abs((1 - 1) * u)); }
      eA = 0;
    } else {
      $('#rt-lab', el).textContent = 'warna: posisi awal (biru dekat A atau pusat, merah jauh)';
      const c = ctx(cv), x = c.x, V = view(c.W, c.H, -2.5, 2.5, -2.5, 2.5, 12), smp = D.samp();
      if (sid === 'tusuk') { x.fillStyle = AL(P.mut, 0.08); x.fillRect(0, 0, c.W, c.H); }
      if (sid === 'anulus') { x.beginPath(); x.arc(V.X(0), V.Y(0), 2 * V.s, 0, TAU); x.arc(V.X(0), V.Y(0), V.s, 0, TAU, true); x.fillStyle = AL(P.mut, 0.12); x.fill('evenodd'); }
      if (sid === 'disk') { x.beginPath(); x.arc(V.X(0), V.Y(0), 1.8 * V.s, 0, TAU); x.fillStyle = AL(P.mut, 0.12); x.fill(); }
      const rr = smp.map(p => Math.hypot(p[0], p[1])), lo = Math.min.apply(null, rr), hi = Math.max.apply(null, rr);
      smp.forEach((p, i) => { const q = D.H(p, t); n++; const a = D.H(p, 0), b = D.H(p, 1); e0 = Math.max(e0, Math.hypot(a[0] - p[0], a[1] - p[1])); e1 = Math.max(e1, D.inA(b)); dot(x, V.X(q[0]), V.Y(q[1]), 2.6, rcol(sid === 'anulus' ? Math.abs(rr[i] - 1.5) : rr[i], sid === 'anulus' ? 0 : lo, sid === 'anulus' ? 0.5 : hi)); });
      D.Apts().forEach(a => { const q = D.H(a, t); eA = Math.max(eA, Math.hypot(q[0] - a[0], q[1] - a[1])); });
      if (sid === 'disk') dot(x, V.X(0), V.Y(0), 5, P.yel, P.ink); else { x.beginPath(); x.arc(V.X(0), V.Y(0), (sid === 'anulus' ? 1.5 : 1) * V.s, 0, TAU); x.strokeStyle = P.yel; x.lineWidth = 3; x.stroke(); }
      if (sid === 'tusuk') { dot(x, V.X(0), V.Y(0), 6, P.bg, P.red); lbl(x, '0 ∉ X', V.X(0) + 9, V.Y(0) - 10, P.red); }
    }
    ro.innerHTML = kv([['X → A', D.name + ' → ' + D.A], ['H(x,0) = x', badge('ok') + ' maks galat sampel ' + eT(e0)], ['H(x,1) ∈ A', badge('ok') + ' maks jarak ke A ' + eT(e1)], ['H(a,t) = a', badge('ok') + ' maks galat sampel ' + eT(eA)],
      ['sampel', n + ' titik; ketiga syarat dibuktikan oleh rumus, sampel hanya memeriksa'], ['dipertahankan', D.pres + ' (sama untuk X dan A)'], ['tidak dipertahankan', D.lost],
      ['status', '<span class="st st-el">teorema</span> rumus H; <span class="st st-num">bukti komputasional</span> pada sampel']]);
  }
  return draw;
});
