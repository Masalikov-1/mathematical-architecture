widget('kuaternion-lab', el => {
  const cv = $('#qt-cv'), out = $('#qt-out'); const Q = { q1: [0.8, 0.2, 0.5, 0.1], q2: [0.3, -0.6, 0.2, 0.7], v: [0.9, 0.2, 0.4] }; let yaw = -0.7, pitch = 0.35, last = [0, 0];
  const mk = (box, key, labels, min, max) => { labels.forEach((l, i) => { const lb = D.createElement('label'); lb.className = 'rng'; lb.innerHTML = '<span>' + l + '</span><input type="range" min="' + min + '" max="' + max + '" step="0.01" value="' + Q[key][i] + '"><output>' + Q[key][i].toFixed(2) + '</output>'; box.appendChild(lb); const inp = lb.querySelector('input'); inp.addEventListener('input', () => { Q[key][i] = +inp.value; lb.querySelector('output').textContent = (+inp.value).toFixed(2); draw(); }); }); };
  mk($('#qt-p1'), 'q1', ['q₁: a', 'q₁: b (i)', 'q₁: c (j)', 'q₁: d (k)'], -1.5, 1.5); mk($('#qt-p2'), 'q2', ['q₂: a', 'q₂: b (i)', 'q₂: c (j)', 'q₂: d (k)'], -1.5, 1.5); mk($('#qt-pv'), 'v', ['v: x', 'v: y', 'v: z'], -1, 1);
  dragOn(cv, { hit: () => 1, start: (w, s) => { last = s; }, move: (w, s) => { yaw -= (s[0] - last[0]) * 0.01; pitch = Math.max(-1.4, Math.min(1.4, pitch + (s[1] - last[1]) * 0.01)); last = s; draw(); } });
  const qs = q => fnum(q[0]) + q.slice(1).map((x, i) => (x < 0 ? ' − ' : ' + ') + fnum(Math.abs(x)) + 'ijk'[i]).join('');
  const dm = (A, B) => Math.max(...A.map((r, i) => Math.max(...r.map((x, j) => Math.abs(x - B[i][j])))));
  function draw() {
    const q1 = Q.q1, q2 = Q.q2, v = Q.v; const n = MX.qnormalize(q1);
    let h = '<div><b>q₁</b> = ' + qs(q1) + '</div><div><b>q̄₁</b> = ' + qs(MX.qconj(q1)) + '</div><div><b>|q₁|</b> = √(q₁q̄₁) = ' + fnum(MX.qnorm(q1)) + '</div><div><b>q₂</b> = ' + qs(q2) + '</div>' +
      '<div class="c-r"><b>q₁q₂</b> = ' + qs(MX.qmul(q1, q2)) + '</div><div><b>q₂q₁</b> = ' + qs(MX.qmul(q2, q1)) + '</div><div><b>|q₁q₂| − |q₁||q₂|</b> = ' + fnum(MX.qnorm(MX.qmul(q1, q2)) - MX.qnorm(q1) * MX.qnorm(q2)) + ' (norma multiplikatif)</div>';
    const G = ctx(cv), x = G.x, pr = cam(G.W, G.H, yaw, pitch, Math.min(G.W, G.H) * 0.33, 9);
    [[1, 0, 0, 'x'], [0, 1, 0, 'y'], [0, 0, 1, 'z']].forEach(a => { const p1 = pr(sc3(a, -1.3)), p2 = pr(sc3(a, 1.3)); seg2(x, p1[0], p1[1], p2[0], p2[1], P.rule, 1, [2, 4]); lab(x, a[3], p2[0] + 4, p2[1], P.mut, 'left', 'middle', 12); });
    const O = pr([0, 0, 0]), E = pr(v); arrow(x, O[0], O[1], E[0], E[1], P.blue, 2.4, 10); lab(x, 'v', E[0] + 6, E[1], P.blue, 'left', 'middle');
    if (!n.ok) { h += '<div class="msg bad">' + esc(n.why) + '</div>'; }
    else {
      const qh = n.q, R = MX.q2R(qh), a = MX.qrot(qh, v), b = MX.mv(R, v), aa = MX.q2axisAngle(qh);
      h += '<div><b>q̂₁ = q₁/|q₁|</b> = ' + qs(qh) + ' (dinormalkan terang-terangan)</div><div><b>sumbu-sudut</b>: n = (' + aa.n.map(fnum).join(', ') + '), θ = ' + fnum(aa.th / DEG) + '°</div><div><b>R(q̂₁)</b> = ' + mxN(R) + '</div>' +
        '<div class="c-r"><b>q̂₁ v q̂₁̄</b> = (' + a.map(fnum).join(', ') + ')</div><div><b>R(q̂₁)v</b> = (' + b.map(fnum).join(', ') + ')</div>' +
        '<div class="c-y"><b>galat |q̂vq̄̂ − Rv|</b> = ' + fnum(Math.hypot(...MX.vsub(a, b))) + '; <b>max|R(q̂) − R(−q̂)|</b> = ' + fnum(dm(R, MX.q2R(qh.map(z => -z)))) + '</div>' +
        '<div>q̂₁ dan −q̂₁ memberi rotasi yang sama karena q muncul dua kali dalam qvq̄: (−q)v(−q̄) = qvq̄.</div>';
      const ax = aa.n; const A1 = pr(sc3(ax, -1.35)), A2 = pr(sc3(ax, 1.35)); seg2(x, A1[0], A1[1], A2[0], A2[1], P.yel, 3);
      const F = pr(a); arrow(x, O[0], O[1], F[0], F[1], P.red, 3, 11); lab(x, 'q̂vq̄̂', F[0] + 6, F[1], P.red, 'left', 'middle');
      const arc = []; for (let i = 0; i <= 40; i++) arc.push(pr(MX.qrot(MX.axisAngleQ(ax, aa.th * i / 40), v))); path(x, arc, P.mut, 1.2, [3, 4]);
    }
    out.innerHTML = h;
  }
  return draw;
});

widget('spinor-lab', el => {
  const cv = $('#sn-cv'), out = $('#sn-out'), tI = $('#sn-th'); let ax = 'z', anim = 0;
  const AX = { z: [0, 0, 1], x: [1, 0, 0], d: [1, 1, 1].map(v => v / Math.sqrt(3)) };
  seg($('#sn-ax'), 'a', a => { ax = a; draw(); });
  bindRange(tI, v => v + '°', () => draw());
  $('#sn-play').addEventListener('click', () => { cancelAnimationFrame(anim); if (RM) { tI.value = 720; tI.dispatchEvent(new Event('input')); return; } const t0 = performance.now(); const st = now => { const u = Math.min(1, (now - t0) / 6000); tI.value = Math.round(720 * u); tI.dispatchEvent(new Event('input')); if (u < 1) anim = requestAnimationFrame(st); }; anim = requestAnimationFrame(st); });
  const cs = z => fnum(z[0]) + (z[1] < 0 ? ' − ' : ' + ') + fnum(Math.abs(z[1])) + 'i';
  function draw() {
    const th = +tI.value * DEG, n = AX[ax], q = MX.axisAngleQ(n, th), U = MX.q2U(q), R = MX.q2R(q);
    const psi0 = [[Math.cos(30 * DEG), 0], [Math.sin(30 * DEG), 0]]; const psi = [MX.cm(U[0][0], psi0[0]).map((v, i) => v + MX.cm(U[0][1], psi0[1])[i]), MX.cm(U[1][0], psi0[0]).map((v, i) => v + MX.cm(U[1][1], psi0[1])[i])];
    const xv = [0.3, -0.5, 0.8], e1 = MX.su2Act(U, xv), e2 = MX.mv(R, xv); const deg = +tI.value;
    let st = ''; if (deg % 720 === 0) st = '<div class="c-y"><b>q = 1, U = I, R = I</b>: semuanya kembali (720° atau 0°).</div>'; else if (deg % 360 === 0) st = '<div class="warn"><b>q = −1, U = −I, tetapi R = I</b>: rotasi ruang sudah kembali, spinor berganti tanda ψ = −ψ₀.</div>';
    out.innerHTML = '<div><b>q(θ)</b> = (' + q.map(fnum).join(', ') + ')</div><div><b>U(θ)</b> = [[' + cs(U[0][0]) + ', ' + cs(U[0][1]) + '], [' + cs(U[1][0]) + ', ' + cs(U[1][1]) + ']]</div><div><b>R(θ)</b> = ' + mxN(R) + '</div>' +
      '<div><b>ψ = Uψ₀</b> = (' + cs(psi[0]) + ', ' + cs(psi[1]) + '), ψ₀ = (cos 30°, sin 30°)</div><div class="c-y"><b>π(U) = R</b>: galat |U(x·σ)U† − (Rx)·σ| = ' + fnum(Math.hypot(...MX.vsub(e1, e2))) + '; <b>π(−U) = π(U)</b> karena U muncul dua kali</div>' + st;
    const G = ctx(cv), x = G.x, Rr = Math.min(G.W / 5.2, G.H / 3.1), cy = G.H / 2 + 6;
    const circ = (cx, ang, top, bot, nm) => { x.strokeStyle = P.ink; x.lineWidth = 1.5; x.beginPath(); x.arc(cx, cy, Rr, 0, TAU); x.stroke(); dot(x, cx, cy - Rr, 4, P.blue); lab(x, top, cx, cy - Rr - 8, P.ink, 'center', 'bottom', 13); if (bot) { dot(x, cx, cy + Rr, 4, P.ink); lab(x, bot, cx, cy + Rr + 8, P.ink, 'center', 'top', 13); } const px = cx + Rr * Math.sin(ang), py = cy - Rr * Math.cos(ang); dot(x, px, py, 7, P.red, P.bg); lab(x, nm, cx, cy, P.mut, 'center', 'middle', 12); };
    circ(G.W * 0.27, th / 2, 'I', '−I', 'SU(2) ∋ U(θ)'); circ(G.W * 0.73, th, 'I', null, 'SO(3) ∋ R(θ)');
    arrow(x, G.W * 0.27 + Rr + 8, cy, G.W * 0.73 - Rr - 8, cy, P.mut, 1.5, 8); lab(x, 'π, 2 : 1', G.W / 2, cy - 8, P.mut, 'center', 'bottom', 12);
  }
  return draw;
});
