widget('tensor-lab', el => {
  const cv = $('#tn2-cv'), tb = $('#tn2-tab tbody'), rho = $('#tn2-rho tbody'), Ao = $('#tn2-A'), cvl = $('#tn2-cvl');
  const th = $('#tn2-th'), s1 = $('#tn2-s1'), s2 = $('#tn2-s2'), kk = $('#tn2-k'); let mode = 'act';
  const v = [1.2, 0.5], w = [0.3, 0.9], al = [0.8, -0.6], g = [[1, 0.3], [0.3, 0.6]], L = [[1, 0.5], [0, 2]], Bf = [[0.7, -0.4], [0.5, 1.2]];
  seg($('#tn2-mode'), 'm', m => { mode = m; draw(); });
  [[th, v => v + '°'], [s1, v => (+v).toFixed(2)], [s2, v => (+v).toFixed(2)], [kk, v => (+v).toFixed(2)]].forEach(z => bindRange(z[0], z[1], () => draw()));
  const f3 = v => fnum(v).replace(/(\.\d{3})\d$/, '$1'); const vs = a => '(' + a.map(f3).join(', ') + ')', ms = A => '[' + A.map(r => r.map(f3).join(' ')).join('; ') + ']';
  const dmax = (a, b) => Math.max(...a.map((x, i) => Math.abs(x - b[i])));
  function draw() {
    const t = +th.value * DEG, A = MX.mul(MX.R2(t), [[+s1.value, +kk.value], [0, +s2.value]]), Ai = MX.inv(A), AiT = MX.tr(Ai);
    const v2 = MX.mv(A, v), al2 = MX.mv(AiT, al), g2 = MX.mul(MX.mul(AiT, g), Ai), gi = MX.inv(g), gi2 = MX.mul(MX.mul(A, gi), MX.tr(A));
    const S = [[v[0] * w[0], v[0] * w[1]], [v[1] * w[0], v[1] * w[1]]], S2 = MX.mul(MX.mul(A, S), MX.tr(A)), L2 = MX.mul(MX.mul(A, L), Ai);
    Ao.innerHTML = '<div><b>A</b> = ' + mxN(A) + ' <b>det A</b> = ' + fnum(MX.det(A)) + '</div><div>' + (mode === 'act' ? '<b>aktif</b>: objek dipetakan x ↦ Ax; kisi koordinat tetap.' : '<b>pasif</b>: objek tetap; koordinat baru x′ = Ax (kisi merah). Setara dengan basis baru f = A⁻¹ dalam notasi Bab 8.') + '</div>';
    const inv = [['α(v) = αᵢvⁱ', MX.dot(al, v), MX.dot(al2, v2)], ['g(v,v) = g_ij vⁱvʲ', MX.dot(v, MX.mv(g, v)), MX.dot(v2, MX.mv(g2, v2))], ['tr L = Lⁱᵢ', L[0][0] + L[1][1], L2[0][0] + L2[1][1]], ['det L', MX.det(L), MX.det(L2)], ['g^ik g_kj = δ', 0, Math.max(...MX.vecRows(MX.sub(MX.mul(gi2, g2), MX.eye(2))).map(Math.abs))]];
    tb.innerHTML = [['vektor vⁱ (kontravarian)', 'v′ = Av', vs(v), vs(v2)], ['kovektor αᵢ (kovarian)', 'α′ = αA⁻¹', vs(al), vs(al2)], ['metrik g_ij, tipe (0,2)', 'g′ = A⁻ᵀgA⁻¹', ms(g), ms(g2)], ['invers metrik gⁱʲ, tipe (2,0)', 'g′⁻¹ = Ag⁻¹Aᵀ', ms(gi), ms(gi2)], ['Sⁱʲ = vⁱwʲ, tipe (2,0)', 'S′ = ASAᵀ', ms(S), ms(S2)], ['Lⁱⱼ, tipe (1,1)', 'L′ = ALA⁻¹', ms(L), ms(L2)]]
      .map(r => '<tr><td data-l="Objek">' + r[0] + '<br><small>' + r[1] + '</small></td><td data-l="Nilai" class="vv">' + r[2] + '<br>→ ' + r[3] + '</td></tr>').join('') +
      inv.map(r => '<tr class="ok"><td data-l="Objek">' + r[0] + '<br><small>invarian</small></td><td data-l="Nilai" class="vv">' + fnum(r[1]) + '<br>→ ' + fnum(r[2]) + '</td></tr>').join('');
    const B = Bf, AB = MX.mul(A, B);
    const RH = [
      ['V', 'A', vs(MX.mv(A, v)) + ' = v′', dmax(MX.mv(A, v), v2)],
      ['V*', 'A⁻ᵀ', 'ρ(A)α = α′', dmax(MX.mv(AiT, al), al2)],
      ['V ⊗ V', 'A ⊗ A (4×4)', 'ρ(A)vec S = vec(ASAᵀ)', dmax(MX.mv(MX.kron(A, A), MX.vecRows(S)), MX.vecRows(S2))],
      ['V* ⊗ V*', 'A⁻ᵀ ⊗ A⁻ᵀ', 'ρ(A)vec g = vec(A⁻ᵀgA⁻¹)', dmax(MX.mv(MX.kron(AiT, AiT), MX.vecRows(g)), MX.vecRows(g2))],
      ['V ⊗ V*', 'A ⊗ A⁻ᵀ', 'ρ(A)vec L = vec(ALA⁻¹)', dmax(MX.mv(MX.kron(A, AiT), MX.vecRows(L)), MX.vecRows(L2))],
      ['homomorfisme', 'ρ(AB) = ρ(A)ρ(B)', 'untuk V ⊗ V, B tetap', dmax(MX.vecRows(MX.kron(AB, AB)), MX.vecRows(MX.mul(MX.kron(A, A), MX.kron(B, B))))]
    ];
    rho.innerHTML = RH.map(r => '<tr><td data-l="Ruang">' + r[0] + '</td><td data-l="ρ(A)">' + r[1] + '</td><td data-l="Pemeriksaan">' + r[2] + '</td><td data-l="Galat" class="v ' + (r[3] < 1e-9 ? 'ok' : '') + '">' + fnum(r[3]) + '</td></tr>').join('');
    /* kanvas */
    const G = ctx(cv), x = G.x, V = view(G.W, G.H, -2.2, 2.2, -2.2, 2.2, 6); const SP = p => [V.X(p[0]), V.Y(p[1])];
    for (let k = -4; k <= 4; k++) { seg2(x, V.X(k * 0.5), V.Y(-3), V.X(k * 0.5), V.Y(3), AL(P.blue, 0.18), 1); seg2(x, V.X(-3), V.Y(k * 0.5), V.X(3), V.Y(k * 0.5), AL(P.blue, 0.18), 1); }
    const ell = gm => { const o = []; for (let i = 0; i <= 120; i++) { const a = i / 120 * TAU, d = [Math.cos(a), Math.sin(a)]; const r = 1 / Math.sqrt(MX.dot(d, MX.mv(gm, d))); o.push(SP([r * d[0], r * d[1]])); } return o; };
    const levels = (a, col, wd) => { const n = MX.norm(a); for (let k = -3; k <= 3; k++) { const b = [a[0] * k / (n * n), a[1] * k / (n * n)], tv = [-a[1] / n, a[0] / n]; seg2(x, ...SP([b[0] - 5 * tv[0], b[1] - 5 * tv[1]]), ...SP([b[0] + 5 * tv[0], b[1] + 5 * tv[1]]), col, wd); } };
    levels(al, AL(P.blue, 0.55), 1); path(x, ell(g), P.blue, 1.8); arrow(x, ...SP([0, 0]), ...SP(v), P.blue, 2.6, 11);
    if (mode === 'act') {
      levels(al2, AL(P.red, 0.6), 1.2); path(x, ell(g2), P.red, 2.4); arrow(x, ...SP([0, 0]), ...SP(v2), P.red, 3, 12);
      lab(x, 'v', SP(v)[0] + 6, SP(v)[1] - 4, P.blue, 'left', 'bottom'); lab(x, 'Av', SP(v2)[0] + 6, SP(v2)[1] - 4, P.red, 'left', 'bottom');
      cvl.textContent = 'aktif: objek biru dipindahkan menjadi merah';
    } else {
      for (let c = -4; c <= 4; c++) { const r1 = A[0], r2 = A[1]; drawLineCoef(x, V, G.W, G.H, [r1[0], r1[1], -c * 0.5], AL(P.red, 0.55), 1, [4, 3]); drawLineCoef(x, V, G.W, G.H, [r2[0], r2[1], -c * 0.5], AL(P.red, 0.55), 1, [4, 3]); }
      lab(x, 'v (objek sama, komponen baru ' + vs(v2) + ')', SP(v)[0] + 6, SP(v)[1] - 4, P.blue, 'left', 'bottom', 12);
      cvl.textContent = 'pasif: objek tetap; kisi merah = garis x′ᵢ = konstan';
    }
  }
  return draw;
});
