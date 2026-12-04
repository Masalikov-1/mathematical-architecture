/* 5.4 Tensor, Clifford, spinor */
const mm3 = (A, B) => A.map((r, i) => B[0].map((_, j) => r.reduce((s, v, k) => s + v * B[k][j], 0)));
const mm3T = A => A[0].map((_, j) => A.map(r => r[j]));
const mm3inv = A => DG.inv(A);
const mm3det = A => A[0][0] * (A[1][1] * A[2][2] - A[1][2] * A[2][1]) - A[0][1] * (A[1][0] * A[2][2] - A[1][2] * A[2][0]) + A[0][2] * (A[1][0] * A[2][1] - A[1][1] * A[2][0]);
const mm3fmt = A => '<span class="cmx" style="grid-template-columns:repeat(3,auto)">' + A.flat().map(v => '<span>' + fN(Math.abs(v) < 5e-13 ? 0 : v, 3) + '</span>').join('') + '</span>';
const mmdist = (A, B) => Math.max(...A.flat().map((v, i) => Math.abs(v - B.flat()[i])));

widget('sy-tensor', el => {
  const cv = $('#tn-cv', el), ro = $('#tn-ro', el), yg = $('#tn-yg', el);
  let ak = 'rotasi', tk = 'campur';
  const par = rngUI($('#tn-par', el), [{ k: 's', l: 'besaran', min: -1.5, max: 1.5, step: 0.01, v: 0.7 }], () => draw());
  const ypar = rngUI($('#tn-ypar', el), [{ k: 'k', l: 'k (banyak faktor V)', min: 2, max: 6, step: 1, v: 3, f: v => String(v) }, { k: 'd', l: 'd = dim V', min: 2, max: 4, step: 1, v: 3, f: v => String(v) }], () => young());
  segBtns($('#tn-a', el), [['rotasi', 'rotasi'], ['skala', 'skala'], ['geser', 'geser'], ['refleksi', 'refleksi']], ak, v => { ak = v; draw(); });
  segBtns($('#tn-t', el), [['simetri', 'simetris definit'], ['campur', 'simetris + antisimetris'], ['tak', 'simetris tak definit']], tk, v => { tk = v; draw(); });
  const S3 = scene3(cv, { redraw: () => draw(), R: 1.9, pitch: 0.4, yaw: 0.65 });
  const TEN = { simetri: [[2, 0.3, 0], [0.3, 1, 0.2], [0, 0.2, 0.6]], campur: [[1.6, 0.9, -0.2], [-0.3, 0.9, 0.7], [0.4, -0.1, 0.7]], tak: [[1.2, 0.2, 0], [0.2, -0.6, 0.3], [0, 0.3, 0.8]] };
  function Amat() {
    const s = par.s;
    if (ak === 'rotasi') return SY.rodrigues([0.3, 0.5, 0.81].map(v => v / Math.hypot(0.3, 0.5, 0.81)), 2 * s);
    if (ak === 'skala') return [[Math.exp(s), 0, 0], [0, 1, 0], [0, 0, Math.exp(-0.5 * s)]];
    if (ak === 'geser') return [[1, s, 0], [0, 1, 0], [0, 0, 1]];
    const n = [Math.cos(s), Math.sin(s), 0]; return [0, 1, 2].map(i => [0, 1, 2].map(j => (i === j ? 1 : 0) - 2 * n[i] * n[j]));
  }
  function draw() {
    const T = TEN[tk], A = Amat(), Ai = mm3inv(A), dA = mm3det(A);
    const T11 = mm3(mm3(A, T), Ai), T02 = mm3(mm3(mm3T(Ai), T), Ai), T20 = mm3(mm3(A, T), mm3T(A));
    const tr = M => M[0][0] + M[1][1] + M[2][2], g02 = mm3(mm3T(Ai), Ai), gi = mm3inv(g02), contr = tr(mm3(gi, T02));
    const Sym = M => M.map((r, i) => r.map((v, j) => (v + M[j][i]) / 2)), Ant = M => M.map((r, i) => r.map((v, j) => (v - M[j][i]) / 2)), ax = M => { const a = Ant(M); return [a[2][1], a[0][2], a[1][0]]; };
    /* uraian SO(3) dan kestabilannya untuk rotasi */
    const t3 = tr(T) / 3, S0 = Sym(T).map((r, i) => r.map((v, j) => v - (i === j ? t3 : 0))), An = Ant(T), R = SY.rodrigues([0.3, 0.5, 0.81].map(v => v / Math.hypot(0.3, 0.5, 0.81)), 1.1);
    const S0r = mm3(mm3(R, S0), mm3T(R)), Anr = mm3(mm3(R, An), mm3T(R)), stay = Math.max(Math.abs(tr(S0r)), mmdist(S0r, mm3T(S0r)), mmdist(Anr, mm3T(Anr).map(r => r.map(v => -v))));
    /* epsilon sebagai tensor (0,3) */
    const eps = (i, j, k) => (i - j) * (j - k) * (k - i) / 2; let eErr = 0; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) { let s = 0; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) for (let c = 0; c < 3; c++) s += Ai[a][i] * Ai[b][j] * Ai[c][k] * eps(a, b, c); eErr = Math.max(eErr, Math.abs(s - eps(i, j, k) / dA)); }
    /* gambar: kuadrik bagian simetris (0,2) dan vektor aksial */
    const S = S3.begin(), drawQ = (M, col, alpha, ghost) => { const E = DG.symEig(Sym(M)), lam = E.vals, V = E.vecs;
      if (lam.every(l => l > 1e-6)) { const mesh = { P: [] }; for (let i = 0; i <= 14; i++) { mesh.P.push([]); for (let j = 0; j <= 26; j++) { const th = Math.PI * i / 14, ph = TAU * j / 26, u = [Math.sin(th) * Math.cos(ph), Math.sin(th) * Math.sin(ph), Math.cos(th)]; mesh.P[i].push([0, 1, 2].map(r => [0, 1, 2].reduce((s, k) => s + V[r][k] * u[k] / Math.sqrt(lam[k]), 0) * 0.85)); } } S.surf(mesh, null, { alpha: alpha, base: col }); }
      lam.forEach((l, k) => { const v = [V[0][k], V[1][k], V[2][k]].map(t => t * 0.85 / Math.sqrt(Math.abs(l) + 1e-9)); if (Math.hypot(...v) < 3) S.curve([v.map(t => -t), v], l > 0 ? AL(col, ghost ? 0.3 : 0.9) : AL(P.red, ghost ? 0.3 : 0.9), ghost ? 1 : 2, l > 0 ? null : [5, 4]); });
      const w = ax(M); if (Math.hypot(...w) > 1e-6) S.arrow([0, 0, 0], w.map(t => t * 1.4), ghost ? AL(P.ink, 0.25) : P.yelt, ghost ? 1.2 : 2.4, ghost ? null : 'w'); };
    drawQ(T, P.mut, 0.12, true); drawQ(T02, P.blue, 0.35, false); S.end();
    $('#tn-lab', el).textContent = 'biru: T′ tipe (0,2); samar: T sebelum; garis merah putus: arah nilai eigen negatif; kuning: vektor aksial bagian antisimetris';
    const rows = [['A', mm3fmt(A) + ' det A = ' + fN(dA, 4) + (Math.abs(dA - 1) < 1e-9 && mmdist(mm3(A, mm3T(A)), [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) < 1e-9 ? ' (ortogonal)' : '')], ['T (tabel awal)', mm3fmt(T)],
      ['tipe (1,1): A T A⁻¹', mm3fmt(T11) + ' tr = ' + fN(tr(T11), 4) + ' ' + ok(Math.abs(tr(T11) - tr(T)) < 1e-9) + ', det = ' + fN(mm3det(T11), 4)],
      ['tipe (0,2): A⁻ᵀ T A⁻¹', mm3fmt(T02) + ' Σ T′ᵢᵢ = ' + fN(tr(T02), 4) + ' ' + (Math.abs(tr(T02) - tr(T)) < 1e-9 ? badge('ok') : badge('no') + ' bukan invarian') + '; g′ⁱʲT′ᵢⱼ = ' + fN(contr, 4) + ' ' + ok(Math.abs(contr - tr(T)) < 1e-9)],
      ['tipe (2,0): A T Aᵀ', mm3fmt(T20) + ' det T′ = det T · (det A)² = ' + fN(mm3det(T20), 4)],
      ['ketiga tipe sama?', mmdist(T11, T02) < 1e-9 && mmdist(T11, T20) < 1e-9 ? 'ya, karena A ortogonal' : 'tidak: tabel yang sama berubah menurut hukum berbeda'],
      ['uraian SO(3)', '3 ⊗ 3 = 1 ⊕ 3 ⊕ 5: trace ' + fN(t3 * 3, 3) + ', antisimetris w = (' + ax(T).map(v => fN(v, 3)).join(', ') + '), simetris tanpa trace (5 komponen); setelah rotasi tiap bagian tetap di kelasnya: ' + eT(stay) + ' ' + ok(stay < 1e-12)],
      ['ε sebagai (0,3)', 'ε′ = det(A⁻¹)·ε: sisa ' + eT(eErr) + ' ' + ok(eErr < 1e-9) + (dA < 0 ? '; refleksi membalik tanda: ε adalah tensor semu terhadap O(3)' : Math.abs(dA - 1) < 1e-9 ? '; invarian di bawah SO(3)' : '; tidak invarian bila det A ≠ 1')],
      ['status', STS.num + ' komponen; gambar ' + STS.vis]];
    ro.innerHTML = kv(rows);
  }
  function young() {
    const k = ypar.k, d = ypar.d, ps = SY.partitions(k).filter(l => l.length <= d); let tot = 0;
    const cell = l => '<span class="yd">' + l.map(r => '<span>' + '▢'.repeat(r) + '</span>').join('') + '</span>';
    const rows = ps.map(l => { const f = SY.fLambda(l), D = SY.dimGL(l, d); tot += f * D; return '<tr><td>(' + l.join(',') + ')</td><td>' + cell(l) + '</td><td>' + f + '</td><td>' + D + '</td><td>' + f * D + '</td></tr>'; }).join('');
    const drop = SY.partitions(k).length - ps.length;
    yg.innerHTML = '<div class="scroll"><table class="ctab"><tr><th>λ ⊢ ' + k + '</th><th>diagram</th><th>f^λ (dim irrep S_' + k + ')</th><th>dim S_λ(ℂ^' + d + ')</th><th>f·dim</th></tr>' + rows + '</table></div><p class="small">Σ f^λ · dim S_λ = ' + tot + ' dan d^k = ' + d + '^' + k + ' = ' + Math.pow(d, k) + ' ' + ok(tot === Math.pow(d, k)) + (drop ? '. ' + drop + ' partisi dengan lebih dari ' + d + ' baris memberi dim 0 dan dihilangkan.' : '.') + ' λ = (k): tensor simetris, λ = (1,…,1): tensor antisimetris. ' + STS.eks + '</p>';
  }
  young();
  return draw;
});

widget('sy-clifford', el => {
  const cv = $('#cl-cv', el), ro = $('#cl-ro', el);
  let gk = 'dirac';
  const par = rngUI($('#cl-par', el), [{ k: 'p', l: 'p (eₐ² = +1)', min: 0, max: 5, step: 1, v: 1, f: v => String(v) }, { k: 'q', l: 'q (eₐ² = −1)', min: 0, max: 5, step: 1, v: 3, f: v => String(v) }], key => {
    if (par.p + par.q > 5) par.set(key === 'p' ? 'q' : 'p', 5 - par[key]); if (par.p + par.q === 0) par.set('p', 1); draw(); });
  segBtns($('#cl-g', el), Object.keys(SY.GAMMA).map(k => [k, SY.GAMMA[k].name]), gk, v => { gk = v; draw(); });
  function draw() {
    const K = SY.cliff(par.p, par.q), n = K.n, N = K.dim, ord = K.order, c = ctx(cv), x = c.x, sz = Math.min(c.W - 40, c.H - 40), cs = sz / N, ox = (c.W - sz) / 2 + 10, oy = 30;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const r = K.mul(ord[i], ord[j]); x.fillStyle = hueOf(ord.indexOf(r[1]), N); x.globalAlpha = r[0] > 0 ? 1 : 0.45; x.fillRect(ox + j * cs, oy + i * cs, Math.ceil(cs), Math.ceil(cs)); x.globalAlpha = 1;
      if (r[0] < 0) { x.strokeStyle = AL(P.ink, 0.7); x.lineWidth = 1; x.beginPath(); x.moveTo(ox + j * cs + 2, oy + (i + 1) * cs - 2); x.lineTo(ox + (j + 1) * cs - 2, oy + i * cs + 2); x.stroke(); }
      if (N <= 16 && cs > 26) lbl(x, (r[0] < 0 ? '−' : '') + K.name(r[1]), ox + (j + 0.5) * cs, oy + (i + 0.5) * cs, P.ink, 'center', Math.min(11, cs * 0.3)); }
    if (N <= 16) for (let i = 0; i < N; i++) { lbl(x, K.name(ord[i]), ox - 4, oy + (i + 0.5) * cs, P.mut, 'right', 10); }
    x.strokeStyle = AL(P.ink, 0.4); x.strokeRect(ox, oy, sz, sz);
    $('#cl-lab', el).textContent = 'baris × kolom; warna = blade hasil, pudar + garis miring = tanda minus';
    const top = (1 << n) - 1, I2 = K.mul(top, top)[0], central = [...Array(n).keys()].every(a => { const l = K.mul(1 << a, top), r = K.mul(top, 1 << a); return l[0] === r[0]; });
    const cls = SY.classify(par.p, par.q), rel = SY.cliffRelations(K), G = SY.GAMMA[gk], gc = SY.gammaCheck(G), d = G.mats[0].r.length, real = G.mats.every(M => SY.isReal(M));
    const rows = [['konvensi', 'eₐe_b + e_be_a = 2g_ab, g = diag(' + Array(par.p).fill('+1').concat(Array(par.q).fill('−1')).join(', ') + ')'], ['Cl(' + par.p + ',' + par.q + ')', 'dim 2^' + n + ' = ' + N + '; relasi: sisa ' + rel + ' ' + ok(rel === 0)],
      ['kuadrat generator', [...Array(n).keys()].map(a => K.name(1 << a) + '² = ' + (K.mul(1 << a, 1 << a)[0] > 0 ? '+1' : '−1')).join(', ')],
      ['pseudoskalar I = ' + K.name(top), 'I² = ' + (I2 > 0 ? '+1' : '−1') + '; ' + (central ? 'I sentral (n ganjil)' : 'I antikomut dengan generator (n genap)')],
      ['klasifikasi', cls.name + ', dimensi real ' + cls.realDim + ' = ' + N + ' ' + ok(cls.ok) + ' (bergantung pada p − q mod 8 = ' + (((par.p - par.q) % 8) + 8) % 8 + ')'],
      ['gamma: ' + esc(G.name), G.mats.length + ' matriks ' + d + '×' + d + (real ? ', semua real' : '') + '; η = diag(' + G.eta.map(v => (v > 0 ? '+' : '−')).join('') + '); {γ^μ, γ^ν} − 2η^{μν}: ' + eT(gc) + ' ' + ok(gc < 1e-12)]];
    if (gk === 'dirac' || gk === 'weyl') { const sc = SY.spinorChecks(G);
      rows.push(['γ⁵ = iγ⁰γ¹γ²γ³', '(γ⁵)² − 1: ' + eT(sc.g5sq) + ', {γ⁵, γ^μ}: ' + eT(sc.anti) + ', [S^{μν}, γ⁵]: ' + eT(sc.comm) + ' ' + ok(Math.max(sc.g5sq, sc.anti, sc.comm) < 1e-12)], ['γ⁵', cmx(sc.g5)],
        ['generator Lorentz', gk === 'weyl' ? 'blok diagonal 2+2 (sisa luar blok ' + eT(sc.blockDiag) + '): spinor Weyl kiri dan kanan adalah representasi terpisah' : 'tidak blok diagonal di basis Dirac (luar blok ' + fN(sc.blockDiag, 3) + '); subruang kiral tetap invarian karena [S, γ⁵] = 0, hanya tidak sejajar sumbu basis']); }
    if (gk === 'majorana') rows.push(['Majorana', 'matriks real dengan η = diag(+,+,+,−): Cl(3,1) ≅ M₄(ℝ) bertindak pada ℝ⁴, sehingga syarat spinor real konsisten; dengan η = diag(+,−,−,−) aljabarnya M₂(ℍ) yang tidak punya representasi real 4 dimensi']);
    rows.push(['status', STS.eks + ' tabel blade; klasifikasi ' + STS.thm + '; gamma ' + STS.num]);
    ro.innerHTML = kv(rows);
  }
  return draw;
});

widget('sy-spin', el => {
  const cv = $('#sp-cv', el), ro = $('#sp-ro', el);
  const par = rngUI($('#sp-par', el), [{ k: 'th', l: 'ϑ sumbu', min: 0, max: 3.14, step: 0.01, v: 0.6 }, { k: 'ph', l: 'φ sumbu', min: 0, max: 6.28, step: 0.01, v: 0.8 }, { k: 't', l: 'θ rotasi', min: 0, max: 4 * Math.PI, step: Math.PI / 36, v: 2 * Math.PI, f: v => fN(v / Math.PI, 3) + 'π' }], () => draw());
  const S3 = scene3(cv, { redraw: () => draw(), R: 1.7, pitch: 0.4, yaw: 0.5 });
  function draw() {
    const n = [Math.sin(par.th) * Math.cos(par.ph), Math.sin(par.th) * Math.sin(par.ph), Math.cos(par.th)], t = par.t, rc = SY.rotationConsistency(n, t), R = rc.Rm, q = rc.q, U = rc.U, Rt = SY.rotorOf(n, t);
    const S = S3.begin(), col = [P.blue, P.red, P.yelt];
    S.curve([n.map(v => -1.3 * v), n.map(v => 1.3 * v)], P.mut, 1.4, [6, 4]);
    [0, 1, 2].forEach(k => { const e = [0, 0, 0]; e[k] = 1; S.arrow([0, 0, 0], e.map(v => v * 0.55), AL(P.ink, 0.2), 1); S.arrow([0, 0, 0], [R[0][k], R[1][k], R[2][k]], col[k], 2.4); });
    const tip = []; for (let s = 0; s <= 1.0001; s += 0.02) { const Rs = SY.rodrigues(n, s * t); tip.push([Rs[0][0], Rs[1][0], Rs[2][0]].map(v => v * 1.0)); } S.curve(tip, AL(P.blue, 0.4), 1.2);
    S.end();
    const x = S.x, W = S.W, H = S.H, r = Math.min(W, H) * 0.16, cx = W - r - 22, cy = H - r - 26;
    x.fillStyle = AL(P.bg, 0.92); x.fillRect(cx - r - 16, cy - r - 30, 2 * r + 32, 2 * r + 52); x.strokeStyle = AL(P.ink, 0.25); x.strokeRect(cx - r - 16, cy - r - 30, 2 * r + 32, 2 * r + 52);
    x.beginPath(); x.arc(cx, cy, r, 0, TAU); x.strokeStyle = AL(P.ink, 0.5); x.lineWidth = 1.2; x.stroke();
    x.beginPath(); x.arc(cx, cy, r, -t / 2, 0); x.strokeStyle = P.blue; x.lineWidth = 3; x.stroke();
    dot(x, cx + r, cy, 4, P.ink); dot(x, cx - r, cy, 4, P.ink); lbl(x, '+1', cx + r + 6, cy, P.ink, 'left', 10); lbl(x, '−1', cx - r - 6, cy, P.ink, 'right', 10);
    dot(x, cx + r * Math.cos(t / 2), cy - r * Math.sin(t / 2), 6, P.yel, P.ink); lbl(x, 'q(θ) di S³ (irisan)', cx - r - 10, cy - r - 18, P.ink, 'left', 10);
    $('#sp-lab', el).textContent = 'kerangka R(θ)e_k; garis putus: sumbu n; sisipan: q = cos(θ/2) + sin(θ/2)n';
    const sgn = Math.cos(t / 2), at2pi = Math.abs(t - 2 * Math.PI) < 0.02, at4pi = Math.abs(t - 4 * Math.PI) < 0.02;
    const rot = '(' + fN(Rt[0], 3) + ') + (' + fN(Rt[3], 3) + ')e₁₂ + (' + fN(Rt[5], 3) + ')e₁₃ + (' + fN(Rt[6], 3) + ')e₂₃';
    ro.innerHTML = kv([['sumbu n', '(' + n.map(v => fN(v, 3)).join(', ') + '), θ = ' + fN(t / Math.PI, 3) + 'π'], ['matriks R ∈ SO(3)', mm3fmt(R)], ['kuaternion q', fN(q[0], 4) + ' + ' + fN(q[1], 4) + 'i + ' + fN(q[2], 4) + 'j + ' + fN(q[3], 4) + 'k'],
      ['rotor (Cl(3,0))', rot], ['U ∈ SU(2)', cmx(U, false)],
      ['konsistensi', 'q v q̄: ' + eT(rc.quat) + ' · rotor: ' + eT(rc.rotor) + ' · Ad(U): ' + eT(rc.su2) + ' ' + ok(Math.max(rc.quat, rc.rotor, rc.su2) < 1e-12)],
      ['±U, ±q', '‖R(−U) − R(U)‖ = ' + eT(rc.minusU) + ': ' + ok(rc.minusU < 1e-12) + ' dua unsur SU(2) di atas satu rotasi'],
      ['pada θ = 2π', 'R = I, tetapi U = −I dan q = −1' + (at2pi ? ' ← posisi saat ini' : '')], ['pada θ = 4π', 'R = I dan U = I' + (at4pi ? ' ← posisi saat ini' : '')],
      ['ψ ↦ Uψ', 'nilai eigen U: e^{∓iθ/2} (spinor searah ±n); tr U = 2cos(θ/2) = ' + fN(2 * sgn, 4) + '; besaran bilinear ψ†σψ hanya melihat R'],
      ['status', STS.num + ' konsistensi; ' + STS.thm + ' kernel {±I}; sisipan ' + STS.vis]]);
  }
  return draw;
});
