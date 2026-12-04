/* 3.7 Differential Invariance Engine */
widget('dv-inv', el => {
  const tb = $('#iv-tab tbody', el), sum = $('#iv-sum', el), pf = $('#iv-proof', el);
  const SC = {
    polar: { d: [[0.1, 1.5], [-1.2, 1.2]] }, linear: { d: [[-1.5, 1.5], [-1.5, 1.5]], extra: [{ k: 'k', l: 'geser k', min: -1.5, max: 1.5, step: 0.05, v: 0.6 }] },
    stereo: { d: [[0.3, 3.0], [-2.8, 2.8]] }, cayley: { d: [[-0.7, 0.7], [-0.7, 0.7]] }, parpol: { d: [[0.1, 1.2], [-1, 1]] },
    boost: { d: [[-2, 2], [-2, 2]], extra: [{ k: 'b', l: 'kecepatan β', min: -0.95, max: 0.95, step: 0.01, v: 0.6 }] },
    isosph: { d: [[0.3, 2.8], [-3, 3]], extra: [{ k: 'b', l: 'sudut β', min: -3, max: 3, step: 0.01, v: 0.9 }] },
    diffpar: { d: [[-1, 1], [-1, 1]], extra: [{ k: 'e', l: 'ε', min: -0.9, max: 0.9, step: 0.01, v: 0.6 }] },
    'gauge-u1': { name: 'gauge U(1): tabung fluks, λ = s sin x cos y', gauge: ['u1', 'tabung', 'gelombang', 1.3], d: [[-1.5, 1.5], [-1.5, 1.5]], extra: [{ k: 's', l: 'gauge s', min: 0, max: 1.5, step: 0.01, v: 0.8 }] },
    'gauge-su2': { name: 'gauge SU(2): potensial terlokalisasi, g = exp(iλ·σ)', gauge: ['su2', 'lokal', 'kuat', 0.8], d: [[-1.5, 1.5], [-1.5, 1.5]], extra: [{ k: 's', l: 'gauge s', min: 0, max: 1.5, step: 0.01, v: 0.7 }] }
  };
  const PF = { pt: 'coord', f: 'scalar', Xf: 'scalar', aX: 'scalar', gXX: 'scalar', ang: 'scalar', area: 'scalar', om: 'scalar', X: 'vec', df: 'covec', al: 'covec', g: 'metric', detg: 'det', Gam: 'gamma', T: 'torsion', R: 'riem', K: 'riem', S: 'riem',
    gpush: 'active', nat: 'active', orig: 'active', Knat: 'active', Kq: 'active', A: 'gaugeA', F: 'gaugeF', trF2: 'gaugeF', U: 'hol', W: 'hol', L: 'hol' };
  let sid = 'polar', par = null, rows = [], sel = -1;
  const nm = k => (SC[k].name || DG.SCN[k].name);
  segBtns($('#iv-s', el), Object.keys(SC).map(k => [k, nm(k)]), sid, v => { sid = v; sel = -1; ui(); });
  function ui() {
    const s = SC[sid], p0 = s.gauge ? [0.3, -0.2] : DG.SCN[sid].p, lab = s.gauge ? ['x', 'y'] : DG.SCN[sid].A.labels;
    const defs = lab.map((l, i) => ({ k: 'p' + i, l: 'p: ' + l, min: s.d[i][0], max: s.d[i][1], step: 0.01, v: p0[i] })).concat(s.extra || []);
    par = rngUI($('#iv-par', el), defs, () => draw()); draw();
  }
  const isNum = v => typeof v === 'number';
  function fmt(v, key) {
    if (v === null || v === undefined) return '—';
    if (isNum(v)) return fN(v, 7);
    if (key === 'Gam') { const L = []; for (let k = 0; k < 2; k++) for (let i = 0; i < 2; i++) for (let j = i; j < 2; j++) if (Math.abs(v[k][i][j]) > 1e-12) L.push('Γ' + (k + 1) + '_' + (i + 1) + (j + 1) + '=' + fN(v[k][i][j], 4)); return L.join(', ') || 'semua nol'; }
    if (v.length === 8 && isNum(v[0])) return '[' + [0, 1].map(i => [0, 1].map(j => fN(v[4 * i + 2 * j], 3) + (v[4 * i + 2 * j + 1] < 0 ? '−' : '+') + fN(Math.abs(v[4 * i + 2 * j + 1]), 3) + 'i').join(' ')).join(' ; ') + ']';
    if (Array.isArray(v[0])) return Array.isArray(v[0][0]) ? '…' : (v[0].length === 3 && v.length === 2 ? v.map(z => vT(z, 4)).join(' ; ') : mT(v, 5));
    return vT(v, 5);
  }
  function draw() {
    const s = SC[sid]; let r;
    try {
      if (s.gauge) { const g = s.gauge; r = DG.analyzeGauge(g[0], g[1], g[2], g[3], par.s, [par.p0, par.p1], 0.5); r.LA = ['sebelum']; r.LB = ['sesudah']; }
      else { const over = { p: [par.p0, par.p1], params: {} }; (s.extra || []).forEach(e => (over.params[e.k] = par[e.k])); r = DG.analyze(sid, over); }
    } catch (e) { errBox(sum, e); tb.innerHTML = ''; pf.innerHTML = ''; return; }
    rows = r.rows;
    if (s.gauge) sum.innerHTML = kv([['skenario', esc(nm(sid))], ['titik p', vT([par.p0, par.p1], 3) + ', loop lingkaran berjari-jari 0.5'], ['catatan', 's = 0 adalah transformasi identitas: semua komponen sama.']]);
    else { const sc = DG.SCN[sid]; sum.innerHTML = kv([['skenario', esc(sc.name) + ' (' + sc.kind + ')'], [sc.kind === 'aktif' ? 'p ↦ ψ(p)' : 'p di chart 1 → chart 2', vT(r.p, 4) + ' → ' + vT(r.pB, 4)],
      [sc.kind === 'aktif' ? 'J = ∂ψ/∂x' : 'J = ∂x′/∂x', mT(r.J, 5) + ' · det ' + fN(DG.det(r.J), 5)], ['catatan', esc(sc.note)]]); }
    const bad = rows.filter(z => z.verdict === 'fail').length;
    tb.innerHTML = rows.map((z, i) => '<tr data-i="' + i + '"' + (i === sel ? ' class="sel"' : '') + '><td data-l="Kuantitas"><button class="pb" type="button">' + esc(z.name) + '</button><br><small>' + esc(z.kind) + '</small></td>' +
      '<td data-l="Representasi 1 → 2" class="v">' + fmt(z.A, z.key) + '<br>' + fmt(z.B, z.key) + (z.compSame ? '<small>komponen sama</small>' : '<small>komponen berbeda</small>') + '</td>' +
      '<td data-l="Hukum, sisa, status"><small>' + esc(z.law) + (z.res !== null && z.res !== undefined ? ' · sisa ' + eT(z.res) : '') + '</small><br>' + badge(z.verdict) + '</td></tr>').join('') +
      '<tr><td colspan="3"><small>' + (bad ? bad + ' baris gagal.' : 'Tidak ada baris gagal. Status berasal dari teorema; sisa adalah bukti numerik.') + '</small></td></tr>';
    $$('tr[data-i]', tb).forEach(tr => tr.addEventListener('click', () => { sel = +tr.dataset.i; show(); $$('tr[data-i]', tb).forEach(o => o.classList.toggle('sel', o === tr)); }));
    show();
  }
  function show() {
    if (sel < 0 || !rows[sel]) { pf.innerHTML = '<p class="small">Ketuk satu baris untuk melihat definisi, hukum transformasi, derivasi, dan batas berlakunya.</p>'; return; }
    const z = rows[sel], t = D.getElementById('dp-' + (PF[z.key] || 'scalar'));
    pf.innerHTML = '<h4>' + esc(z.name) + '</h4><p class="pst">' + badge(z.verdict) + ' · ' + esc(z.kind) + (z.compSame ? ' · komponen sama di kedua representasi' : ' · komponen berbeda') + '</p>';
    if (t) pf.appendChild(t.content.cloneNode(true));
  }
  ui();
  return draw;
});
