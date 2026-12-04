/* 4.7 Teori Morse: titik kritis, indeks, sublevel, ketaksamaan Morse */
widget('tp-morse', el => {
  const cv = $('#mo-cv', el), cv2 = $('#mo-cv2', el), ro = $('#mo-ro', el), inp = $('#mo-f', el), box = $('#mo-par', el);
  const PRE = [['T|x', 'torus · x'], ['T|x*y', 'torus · xy'], ['T|x+0.6*sin(3*y)', 'torus · x + 0,6 sin 3y'], ['T|z', 'torus · z (sejajar sumbu)'], ['T|x^2', 'torus · x²'],
    ['S|z', 'bola · z'], ['S|x*y*z', 'bola · xyz'], ['S|x^2-y^2+0.3*z', 'bola · x² − y² + 0,3z'], ['S|z^2', 'bola · z²']];
  let surf = 'torus', R = null, par = null; const MESH = {};
  const IDX = ['min', 'pelana', 'maks'], ICOL = () => [P.blue, P.yel, P.red];
  segBtns($('#mo-pre', el), PRE, 'T|x', v => { const [s, f] = v.split('|'); surf = s === 'T' ? 'torus' : 'bola'; inp.value = f; compute(); });
  inp.value = 'x';
  inp.addEventListener('change', () => { setPressed($('#mo-pre', el), ''); compute(); });
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') { setPressed($('#mo-pre', el), ''); compute(); } });
  const S3 = scene3(cv, { redraw: () => draw(), R: surf === 'torus' ? 1.9 : 1.3, pitch: 0.5 });
  function compute() {
    try {
      const expr = inp.value.trim(), Ff = DG.vfun([expr], ['x', 'y', 'z']);
      const mesh = MESH[surf] || (MESH[surf] = surf === 'torus' ? TP.meshTorus(40) : TP.meshSphere(4));
      const fv = mesh.V.map(p => Ff(p)[0]); if (fv.some(v => !isFinite(v))) throw new Error('f tidak terdefinisi di sebagian permukaan');
      const cps = TP.criticalPoints(surf, expr); let lo = Infinity, hi = -Infinity; fv.forEach(v => { lo = Math.min(lo, v); hi = Math.max(hi, v); });
      const pad = (hi - lo) * 0.02 + 1e-6, curve = []; for (let i = 0; i <= 160; i++) { const c = lo - pad + (hi - lo + 2 * pad) * i / 160; curve.push([c, TP.sublevelBetti(mesh, fv, c)]); }
      R = { expr: expr, mesh: mesh, fv: fv, cps: cps, lo: lo, hi: hi, pad: pad, curve: curve };
      const deg = cps.filter(p => p.degenerate).length, mid = cps.length && !deg ? (cps[Math.min(1, cps.length - 1)].f + (cps[2] ? cps[2].f : hi)) / 2 : (lo + hi) / 2;
      par = rngUI(box, [{ k: 'c', l: 'level c', min: lo - pad, max: hi + pad, step: (hi - lo + 2 * pad) / 400, v: mid }], () => draw());
      S3.st.R = surf === 'torus' ? 1.9 : 1.3;
    } catch (e) { R = null; errBox(ro, e); ctx(cv); ctx(cv2); return; }
    draw();
  }
  function draw() {
    if (!R) return;
    const c = par.c, mesh = R.mesh, fv = R.fv, S = S3.begin(), L = S.f.dir, col = ICOL();
    for (const t of mesh.T) {
      const a = mesh.V[t[0]], b = mesh.V[t[1]], d = mesh.V[t[2]], n = nrm3(cross3([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [d[0] - a[0], d[1] - a[1], d[2] - a[2]])), sh = 0.45 + 0.55 * Math.abs(dot3(n, L));
      const pa = S.f(a), pb = S.f(b), pd = S.f(d), inn = fv[t[0]] <= c && fv[t[1]] <= c && fv[t[2]] <= c, base = inn ? P.blue : P.mut, al = inn ? 0.92 : 0.22, fill = shade(base, sh, al);
      S.prims.push({ z: (pa[2] + pb[2] + pd[2]) / 3, draw: x => { x.beginPath(); x.moveTo(pa[0], pa[1]); x.lineTo(pb[0], pb[1]); x.lineTo(pd[0], pd[1]); x.closePath(); x.fillStyle = fill; x.fill(); x.strokeStyle = fill; x.lineWidth = 0.5; x.stroke(); } });
    }
    const few = R.cps.length <= 8;
    R.cps.forEach(p => S.dot(p.P, p.degenerate ? P.mut : col[p.index], p.degenerate ? 2.5 : 5.5, few && !p.degenerate ? IDX[p.index] : null, 0.2));
    S.end();
    /* grafik Betti sublevel */
    const g = ctx(cv2), y = g.x, x0 = R.lo - R.pad, x1 = R.hi + R.pad, mx = Math.max(2, ...R.curve.map(q => Math.max(q[1].b0, q[1].b1, q[1].b2))), pv = plotView(g.W, g.H, x0, x1, -0.3, mx + 0.4, 22);
    for (let k = 0; k <= mx; k++) { seg2(y, pv.X(x0), pv.Y(k), pv.X(x1), pv.Y(k), AL(P.ink, 0.1), 1); lbl(y, String(k), 4, pv.Y(k), P.mut, 'left', 11); }
    R.cps.filter(p => !p.degenerate).forEach(p => seg2(y, pv.X(p.f), pv.Y(-0.3), pv.X(p.f), pv.Y(mx + 0.4), AL(col[p.index], 0.55), 1.2, [3, 3]));
    [['b0', P.ink, 0], ['b1', P.blue, 0.08], ['b2', P.red, 0.16]].forEach(([k, cl, off]) => path(y, R.curve.map(q => [pv.X(q[0]), pv.Y(q[1][k] + off)]), cl, 2));
    seg2(y, pv.X(c), pv.Y(-0.3), pv.X(c), pv.Y(mx + 0.4), P.ink, 1.5);
    lbl(y, 'b₀', g.W - 70, 12, P.ink, 'left', 11); lbl(y, 'b₁', g.W - 48, 12, P.blue, 'left', 11); lbl(y, 'b₂', g.W - 26, 12, P.red, 'left', 11);
    /* laporan */
    const deg = R.cps.filter(p => p.degenerate), cnt = [0, 0, 0]; R.cps.forEach(p => { if (!p.degenerate) cnt[p.index]++; });
    const b = surf === 'torus' ? [1, 2, 1] : [1, 0, 1], chi = surf === 'torus' ? 0 : 2, sb = TP.sublevelBetti(mesh, fv, c);
    const rows = [];
    if (deg.length) rows.push(['fungsi Morse?', badge('no') + ' ' + deg.length + ' titik kritis merosot (det Hess ≈ 0): f bukan fungsi Morse; lemma Morse, indeks, dan ketaksamaan Morse tidak berlaku. Gangguan kecil yang generik akan memperbaikinya.']);
    else {
      const M = TP.morseInequalities(cnt, b);
      rows.push(['fungsi Morse?', badge('ok') + ' ' + R.cps.length + ' titik kritis, semuanya tak merosot'],
        ['titik kritis', R.cps.slice(0, 10).map(p => IDX[p.index] + ' f = ' + fN(p.f, 4) + ' (λ = ' + p.index + ', eig ' + fN(p.ev[0], 2) + ', ' + fN(p.ev[1], 2) + ')').join('<br>') + (R.cps.length > 10 ? '<br>…' : '')],
        ['c_λ', '(' + cnt.join(', ') + ')'], ['b_λ (teorema)', '(' + b.join(', ') + ')'],
        ['lemah c_λ ≥ b_λ', M.weak.every(Boolean) ? badge('ok') : badge('no')], ['kuat', M.strong.every(Boolean) ? badge('ok') : badge('no')],
        ['Σ(−1)^λ c_λ', M.euler[0] + ' = χ = ' + chi + ' ' + (M.euler[0] === chi ? badge('ok') : badge('no'))],
        ['sempurna?', cnt.join() === b.join() ? 'ya: c_λ = b_λ untuk semua λ' : 'tidak: titik kritis berlebih datang berpasangan (λ, λ+1)']);
      if (surf === 'bola' && R.cps.length === 2) rows.push(['Reeb', 'dua titik kritis ⇒ homeomorfik dengan bola']);
      const below = R.cps.filter(p => p.f <= c), chiC = below.reduce((s, p) => s + (p.index % 2 ? -1 : 1), 0), near = R.cps.some(p => Math.abs(p.f - c) < (R.hi - R.lo) * 0.01);
      rows.push(['sel di bawah c', below.length ? below.map(p => 'e' + SUP(p.index)).join(' ∪ ') + ' ⇒ χ(M^c) = ' + chiC : 'kosong ⇒ M^c = ∅']);
      rows.push(['mesh M^c', 'b = (' + sb.b0 + ', ' + sb.b1 + ', ' + sb.b2 + '), χ = ' + sb.chi + (sb.chi === chiC ? ' ' + badge('ok') : near ? ' (c terlalu dekat nilai kritis untuk resolusi mesh)' : ' ' + badge('no'))]);
    }
    rows.push(['status', 'titik kritis <span class="st st-num">numerik</span>; Betti mesh <span class="st st-inv">eksak</span> untuk mesh (' + mesh.T.length + ' segitiga) dan <span class="st st-num">bukti komputasional</span> untuk M^c']);
    ro.innerHTML = kv(rows);
  }
  compute();
  return draw;
});
