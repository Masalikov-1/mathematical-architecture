widget('komposisi', el => {
  const cv = $('#cp-cv'), out = $('#cp-out'), b1 = $('#cp-g1'), b2 = $('#cp-g2'), cvl = $('#cp-cvl'), invB = $('#cp-inv');
  const hom2 = MX.hom, R2 = MX.R2;
  const T2 = {
    rot: { l: 'rotasi terhadap titik asal', p: [['th', 'θ', -180, 180, 1, '°']], M: p => hom2(R2(p.th * DEG), [0, 0]) },
    rotc: { l: 'rotasi terhadap titik (1, 0)', p: [['th', 'θ', -180, 180, 1, '°']], M: p => { const R = R2(p.th * DEG); return hom2(R, [1 - R[0][0], -R[1][0]]); } },
    tr: { l: 'translasi', p: [['bx', 'bₓ', -1.5, 1.5, 0.01, ''], ['by', 'b_y', -1.5, 1.5, 0.01, '']], M: p => hom2([[1, 0], [0, 1]], [p.bx, p.by]) },
    ref: { l: 'pencerminan pada garis sudut α', p: [['al', 'α', -90, 90, 1, '°']], M: p => { const c = Math.cos(2 * p.al * DEG), s = Math.sin(2 * p.al * DEG); return hom2([[c, s], [s, -c]], [0, 0]); } },
    sc: { l: 'skala seragam', p: [['s', 's', 0.3, 2, 0.01, '']], M: p => hom2([[p.s, 0], [0, p.s]], [0, 0]) },
    nsc: { l: 'skala tak seragam', p: [['sx', 'sₓ', 0.3, 2, 0.01, ''], ['sy', 's_y', 0.3, 2, 0.01, '']], M: p => hom2([[p.sx, 0], [0, p.sy]], [0, 0]) },
    sh: { l: 'shear', p: [['k', 'k', -1.5, 1.5, 0.01, '']], M: p => hom2([[1, p.k], [0, 1]], [0, 0]) },
    aff: { l: 'afin umum', p: [], M: () => hom2([[1.1, 0.6], [-0.2, 0.7]], [0.2, 0.1]) }
  };
  const AX = { x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
  let mode = '2d', showInv = false;
  const G2 = [{ t: 'rot', th: 60, bx: 0.8, by: 0.2, al: 30, s: 1.4, sx: 1.5, sy: 0.7, k: 0.6 }, { t: 'tr', th: -30, bx: 0.8, by: 0.2, al: 30, s: 1.4, sx: 1.5, sy: 0.7, k: 0.6 }];
  const G3 = [{ ax: 'x', a: 90 }, { ax: 'z', a: 90 }];
  const sel = (id, opts, cur) => '<select id="' + id + '" style="font:16px &quot;IBM Plex Mono&quot;,monospace;min-height:44px;padding:0 8px;border:1px solid var(--ink);border-radius:3px;background:var(--bg);color:var(--ink)">' + opts.map(o => '<option value="' + o[0] + '"' + (o[0] === cur ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('') + '</select>';
  function ui() {
    [b1, b2].forEach((box, i) => {
      const nm = 'g' + (i === 0 ? '₁' : '₂');
      if (mode === '2d') {
        const g = G2[i], T = T2[g.t];
        box.innerHTML = '<label class="mtx-wrap"><b>' + nm + '</b>' + sel('cp-t' + i, Object.keys(T2).map(k => [k, T2[k].l]), g.t) + '</label>' + T.p.map(pp => '<label class="rng"><span>' + pp[1] + '</span><input type="range" data-k="' + pp[0] + '" min="' + pp[2] + '" max="' + pp[3] + '" step="' + pp[4] + '" value="' + g[pp[0]] + '"><output>' + g[pp[0]] + pp[5] + '</output></label>').join('');
        $('#cp-t' + i).addEventListener('change', e => { g.t = e.target.value; showInv = false; invB.setAttribute('aria-pressed', 'false'); ui(); draw(); });
        $$('input[type=range]', box).forEach(inp => inp.addEventListener('input', () => { g[inp.dataset.k] = +inp.value; inp.nextElementSibling.textContent = inp.value + (T.p.find(q => q[0] === inp.dataset.k)[5]); draw(); }));
      } else {
        const g = G3[i];
        box.innerHTML = '<label class="mtx-wrap"><b>' + nm + '</b> rotasi terhadap ' + sel('cp-a' + i, [['x', 'sumbu x'], ['y', 'sumbu y'], ['z', 'sumbu z']], g.ax) + '</label><label class="rng"><span>sudut</span><input type="range" min="-180" max="180" step="1" value="' + g.a + '"><output>' + g.a + '°</output></label>';
        $('#cp-a' + i).addEventListener('change', e => { g.ax = e.target.value; draw(); });
        const inp = $('input[type=range]', box); inp.addEventListener('input', () => { g.a = +inp.value; inp.nextElementSibling.textContent = inp.value + '°'; draw(); });
      }
    });
    cvl.textContent = mode === '2d' ? 'biru: x · merah: g₁g₂x · putus-putus: g₂g₁x' : 'biru: bingkai awal · merah: g₁g₂ · putus-putus: g₂g₁';
  }
  seg($('#cp-mode'), 'm', m => { mode = m; showInv = false; invB.setAttribute('aria-pressed', 'false'); ui(); draw(); });
  $('#cp-swap').addEventListener('click', () => { if (mode === '2d') G2.reverse(); else G3.reverse(); ui(); draw(); });
  invB.addEventListener('click', () => { showInv = !showInv; invB.setAttribute('aria-pressed', String(showInv)); draw(); });
  const F = [[0, 0], [0, 1], [0.6, 1], [0.6, 0.82], [0.18, 0.82], [0.18, 0.56], [0.48, 0.56], [0.48, 0.38], [0.18, 0.38], [0.18, 0]].map(p => [p[0] * 0.9 + 0.15, p[1] * 0.9 + 0.1]);
  const dmax = (A, B) => Math.max(...A.map((r, i) => Math.max(...r.map((v, j) => Math.abs(v - B[i][j])))));
  const qs = q => fnum(q[0]) + (q.slice(1).map((v, i) => (v < 0 ? ' − ' : ' + ') + fnum(Math.abs(v)) + 'ijk'[i]).join(''));
  function draw() {
    const G = ctx(cv), x = G.x; let M1, M2, txt = '';
    if (mode === '2d') { M1 = T2[G2[0].t].M(G2[0]); M2 = T2[G2[1].t].M(G2[1]); }
    else { M1 = MX.hom(MX.axisAngleR(AX[G3[0].ax], G3[0].a * DEG), [0, 0, 0]); M2 = MX.hom(MX.axisAngleR(AX[G3[1].ax], G3[1].a * DEG), [0, 0, 0]); }
    const M12 = MX.mul(M1, M2), M21 = MX.mul(M2, M1), comm = MX.commutator(M1, M2), Minv = MX.inv(M12), M2i1i = MX.mul(MX.inv(M2), MX.inv(M1));
    if (mode === '2d') {
      const V = view(G.W, G.H, -2.2, 2.2, -2.2, 2.2, 8); const S = p => [V.X(p[0]), V.Y(p[1])];
      seg2(x, V.X(-3), V.Y(0), V.X(3), V.Y(0), P.rule, 1); seg2(x, V.X(0), V.Y(-3), V.X(0), V.Y(3), P.rule, 1);
      const ap = (M, p) => MX.applyH(M, p).p; let err = 0;
      F.forEach(p => { const a = ap(M1, ap(M2, p)), b = ap(M12, p); err = Math.max(err, Math.hypot(a[0] - b[0], a[1] - b[1])); });
      path(x, F.map(p => S(ap(M2, p))), P.mut, 1.2, null, true);
      path(x, F.map(p => S(ap(M21, p))), P.ink, 2, [6, 4], true);
      x.fillStyle = AL(P.red, 0.12); x.beginPath(); F.forEach((p, i) => { const q = S(ap(M12, p)); i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]); }); x.closePath(); x.fill();
      path(x, F.map(p => S(ap(M12, p))), P.red, 2.6, null, true);
      path(x, F.map(S), P.blue, 2, null, true);
      if (showInv) path(x, F.map(p => S(ap(MX.mul(Minv, M12), p))), P.yel, 4, [2, 6], true);
      if (T2[G2[0].t].l.indexOf('titik (1, 0)') >= 0 || T2[G2[1].t].l.indexOf('titik (1, 0)') >= 0) dot(x, V.X(1), V.Y(0), 4, P.ink);
      txt += '<div class="c-y"><b>g₁(g₂x) = (g₁g₂)x</b>: galat maks. ' + fnum(err) + ' (asosiativitas perkalian matriks)</div>';
    } else {
      const pr = cam(G.W, G.H, -0.75, 0.42, Math.min(G.W, G.H) * 0.3, 9);
      [[1, 0, 0, 'x'], [0, 1, 0, 'y'], [0, 0, 1, 'z']].forEach((a, i) => {
        const e = [a[0], a[1], a[2]]; const O = pr([0, 0, 0]);
        const E0 = pr(e), E1 = pr(MX.applyH(M12, e).p), E2 = pr(MX.applyH(M21, e).p);
        arrow(x, O[0], O[1], E0[0], E0[1], P.blue, 2, 9); lab(x, a[3], E0[0] + 5, E0[1], P.blue, 'left', 'middle', 12);
        seg2(x, O[0], O[1], E2[0], E2[1], P.ink, 2, [6, 4]); lab(x, a[3] + '″', E2[0] + 5, E2[1] + 10, P.ink, 'left', 'middle', 12);
        arrow(x, O[0], O[1], E1[0], E1[1], P.red, 3, 10); lab(x, a[3] + '′', E1[0] + 5, E1[1] - 10, P.red, 'left', 'middle', 12);
      });
      const R1 = M1.slice(0, 3).map(r => r.slice(0, 3)), R2_ = M2.slice(0, 3).map(r => r.slice(0, 3));
      const q1 = MX.R2q(R1), q2 = MX.R2q(R2_), q12 = MX.qmul(q1, q2), q21 = MX.qmul(q2, q1);
      if (mode === 'q') {
        txt += '<div><b>q₁</b> = ' + qs(q1) + '</div><div><b>q₂</b> = ' + qs(q2) + '</div><div class="c-r"><b>q₁q₂</b> = ' + qs(q12) + '</div><div><b>q₂q₁</b> = ' + qs(q21) + '</div>' +
          '<div><b>q₁q₂ − q₂q₁</b> = 2(0, u₁ × u₂) = (' + MX.vsub(q12, q21).map(fnum).join(', ') + ')</div><div class="c-y"><b>R(q₁q₂) = R(q₁)R(q₂)</b>: galat ' + fnum(dmax(MX.q2R(q12), MX.mul(R1, R2_))) + '</div><div>Tabel dasar: ij = k, ji = −k; jk = i, kj = −i; ki = j, ik = −j; i² = j² = k² = ijk = −1.</div>';
      }
    }
    const n = mode === '2d' ? 3 : 4;
    out.innerHTML = '<div class="grid2"><div><b>M₁</b> = ' + mxN(M1) + '</div><div><b>M₂</b> = ' + mxN(M2) + '</div><div class="c-r"><b>M₁M₂</b> = ' + mxN(M12) + '</div><div><b>M₂M₁</b> = ' + mxN(M21) + '</div></div>' +
      '<div><b>‖M₁M₂ − M₂M₁‖</b> = ' + fnum(comm) + ': ' + (comm < 1e-9 ? '<span class="ok">g₁ dan g₂ komut</span>' : '<b>tidak komut</b>') + '</div>' + txt +
      '<div><b>(g₁g₂)⁻¹</b> = ' + mxN(Minv) + '</div><div class="c-y"><b>(g₁g₂)⁻¹ = g₂⁻¹g₁⁻¹</b>: galat ' + fnum(dmax(Minv, M2i1i)) + '; <b>(g₁g₂)⁻¹(g₁g₂) = I</b>: galat ' + fnum(dmax(MX.mul(Minv, M12), MX.eye(n))) + '</div>' +
      (showInv ? '<div class="c-y">Garis kuning titik-titik: (g₁g₂)⁻¹ diterapkan pada hasil, kembali tepat ke objek awal (identitas).</div>' : '') +
      '<div style="margin-top:6px">' + (mode === '2d' ? 'Coba: dua rotasi terhadap titik asal selalu komut; rotasi dan translasi tidak; skala seragam komut dengan rotasi, skala tak seragam tidak; dua pencerminan memberi rotasi sebesar dua kali sudut antara garisnya.' : 'Coba: rotasi terhadap sumbu yang sama komut; sumbu berbeda umumnya tidak; tetapi dua rotasi 180° terhadap sumbu yang saling tegak lurus komut.') + '</div>';
  }
  ui();
  return draw;
});
