/* 5.6 Mekanika Hamilton dan kurung Poisson */
/* kontur dengan marching squares: segmen garis untuk tiap level */
function contourSegs(F, x0, x1, y0, y1, nx, ny, levels) {
  const gx = [...Array(nx + 1).keys()].map(i => x0 + (x1 - x0) * i / nx), gy = [...Array(ny + 1).keys()].map(j => y0 + (y1 - y0) * j / ny), V = gx.map(x => gy.map(y => F(x, y))), out = [];
  levels.forEach((L, li) => { for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    const c = [[gx[i], gy[j], V[i][j]], [gx[i + 1], gy[j], V[i + 1][j]], [gx[i + 1], gy[j + 1], V[i + 1][j + 1]], [gx[i], gy[j + 1], V[i][j + 1]]], pts = [];
    for (let k = 0; k < 4; k++) { const a = c[k], b = c[(k + 1) % 4]; if (!isFinite(a[2]) || !isFinite(b[2])) continue; if ((a[2] - L) * (b[2] - L) < 0) { const t = (L - a[2]) / (b[2] - a[2]); pts.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]); } }
    if (pts.length >= 2) out.push([pts[0], pts[1], li]); if (pts.length === 4) out.push([pts[2], pts[3], li]); } });
  return out;
}
const HSYS = { bandul: ['bandul', 'p^2/2 - cos(q)', 1, [1.6, 0], [-3.6, 3.6, -2.6, 2.6]], osil: ['osilator', 'p^2/2 + q^2/2', 1, [1.2, 0], [-2, 2, -2, 2]], ganda: ['sumur ganda', 'p^2/2 + q^4/4 - q^2/2', 1, [0.2, 0.75], [-2, 2, -1.4, 1.4]], kepler: ['Kepler (2D)', SY.KEPLER, 2, [1, 0, 0, 1.15], null] };
widget('sy-ham', el => {
  const cv = $('#hm-cv', el), ro = $('#hm-ro', el);
  let sk = 'bandul', mk = 'verlet';
  const par = rngUI($('#hm-par', el), [{ k: 'h', l: 'langkah h', min: 0.01, max: 0.5, step: 0.01, v: 0.2, f: v => fN(v, 2) }, { k: 'n', l: 'langkah', min: 20, max: 2000, step: 20, v: 400, f: v => String(v) }, { k: 'r', l: 'jari-jari cakram', min: 0, max: 0.5, step: 0.01, v: 0.25 }], () => draw());
  segBtns($('#hm-s', el), Object.keys(HSYS).map(k => [k, HSYS[k][0]]), sk, v => { sk = v; draw(); });
  segBtns($('#hm-m', el), Object.keys(SY.METHODS).map(k => [k, SY.METHODS[k].name]), mk, v => { mk = v; draw(); });
  const sysC = {}; const getS = k => sysC[k] || (sysC[k] = SY.hamiltonian(HSYS[k][1], HSYS[k][2]));
  function draw() {
    const D = HSYS[sk], S = getS(sk), z0 = D[3], h = par.h, N = par.n, tr = SY.integrateH(S, z0, h * N, h, mk), c = ctx(cv), x = c.x;
    const Hs = tr.map(p => p.H - tr[0].H), dE = Math.max(...Hs.map(Math.abs)), def = SY.symplecticDefect(S, z0, h, mk), M = SY.METHODS[mk];
    const rows = [['metode', M.name + ', orde ' + M.order + ', ' + (M.symplectic ? 'simplektik' : 'tidak simplektik')], ['cacat simplektik', '‖DΦᵀJDΦ − J‖ = ' + eT(def) + (def < 1e-8 ? ' (nol sampai galat beda hingga dan toleransi iterasi)' : ' ' + badge('no'))],
      ['iterasi implisit', ['seuler', 'verlet', 'midpoint'].includes(mk) ? (tr.converged ? 'titik tetap konvergen di setiap langkah' + (S.separable && mk !== 'midpoint' ? ' (H terpisah: sebenarnya eksplisit)' : '') : badge('no') + ' iterasi tidak konvergen: hasil tidak sahih') : 'metode eksplisit'],
      ['galat energi', 'max |H(t) − H(0)| = ' + eT(dE) + ' selama t = ' + fN(h * N, 1) + (tr.length - 1 < N ? ' (berhenti di langkah ' + (tr.length - 1) + ': meledak)' : '')]];
    if (S.n === 1) {
      const [qa, qb, pa, pb] = D[4], pv = plotView(c.W, c.H, qa, qb, pa, pb, 24), lev = [...Array(14).keys()].map(k => S.H([qa + (qb - qa) * (k + 0.5) / 14, 0]));
      const segs = contourSegs((q, p) => S.H([q, p]), qa, qb, pa, pb, 70, 50, lev.sort((a, b) => a - b));
      segs.forEach(s => seg2(x, pv.X(s[0][0]), pv.Y(s[0][1]), pv.X(s[1][0]), pv.Y(s[1][1]), AL(P.ink, 0.22), 1));
      const sep = sk === 'bandul' ? 1 : sk === 'ganda' ? 0 : null; if (sep !== null) contourSegs((q, p) => S.H([q, p]), qa, qb, pa, pb, 90, 60, [sep]).forEach(s => seg2(x, pv.X(s[0][0]), pv.Y(s[0][1]), pv.X(s[1][0]), pv.Y(s[1][1]), AL(P.red, 0.6), 1.4));
      path(x, tr.map(p => (Math.abs(p.z[0]) < 50 ? [pv.X(p.z[0]), pv.Y(p.z[1])] : null)), P.blue, 1.4); dot(x, pv.X(z0[0]), pv.Y(z0[1]), 5, P.yel, P.ink);
      /* cakram Liouville */
      if (par.r > 0) { const K = 160, ctr = [z0[0] - 0.6, z0[1] + 0.2], B0 = [...Array(K).keys()].map(k => [ctr[0] + par.r * Math.cos(TAU * k / K), ctr[1] + par.r * Math.sin(TAU * k / K)]), steps = Math.min(N, Math.round(6 / h));
        let B = B0; for (let s = 0; s < steps; s++) B = B.map(z => SY.step(S, z, h, mk).z);
        const A0 = SY.polyArea(B0), A1 = SY.polyArea(B); x.beginPath(); B0.forEach((z, k) => (k ? x.lineTo(pv.X(z[0]), pv.Y(z[1])) : x.moveTo(pv.X(z[0]), pv.Y(z[1])))); x.closePath(); x.fillStyle = AL(P.mut, 0.3); x.fill();
        x.beginPath(); B.forEach((z, k) => (k ? x.lineTo(pv.X(z[0]), pv.Y(z[1])) : x.moveTo(pv.X(z[0]), pv.Y(z[1])))); x.closePath(); x.fillStyle = AL(P.yel, 0.45); x.fill(); x.strokeStyle = P.yelt; x.stroke();
        rows.push(['Liouville', 'luas cakram setelah t = ' + fN(steps * h, 2) + ': rasio ' + fN(A1 / A0, 5) + ' ' + (Math.abs(A1 / A0 - 1) < 3e-3 ? badge('ok') : badge('no')) + ' (poligon ' + K + ' titik; galat diskretisasi bentuk tumbuh saat cakram meregang)']); }
      $('#hm-lab', el).textContent = 'kontur H; merah: separatriks; biru: lintasan numerik; kuning: cakram awal (abu) dibawa aliran numerik';
    } else {
      const xs = tr.map(p => p.z[0]), ys = tr.map(p => p.z[1]), m = Math.min(8, Math.max(1.2, ...xs.map(Math.abs), ...ys.map(Math.abs))) * 1.1, pv = plotView(c.W, c.H, -m, m, -m, m, 24);
      seg2(x, pv.X(-m), pv.Y(0), pv.X(m), pv.Y(0), AL(P.ink, 0.12), 1); seg2(x, pv.X(0), pv.Y(-m), pv.X(0), pv.Y(m), AL(P.ink, 0.12), 1); dot(x, pv.X(0), pv.Y(0), 6, P.yelt, P.ink);
      path(x, tr.map(p => (Math.hypot(p.z[0], p.z[1]) < 20 ? [pv.X(p.z[0]), pv.Y(p.z[1])] : null)), P.blue, 1.2);
      const K0 = SY.keplerInvariants(tr[0].z), K1 = SY.keplerInvariants(tr[tr.length - 1].z), Ls = tr.map(p => SY.keplerInvariants(p.z).L), As = tr.map(p => SY.keplerInvariants(p.z).A);
      [K0, K1].forEach((K, i) => arrow(x, pv.X(0), pv.Y(0), pv.X(K.A[0] * m * 0.8), pv.Y(K.A[1] * m * 0.8), i ? P.red : AL(P.red, 0.35), 2, 8));
      const dL = Math.max(...Ls) - Math.min(...Ls), dA = Math.max(...As.map(a => Math.hypot(a[0], a[1]))) - Math.min(...As.map(a => Math.hypot(a[0], a[1]))), rot = Math.atan2(K0.A[0] * K1.A[1] - K0.A[1] * K1.A[0], K0.A[0] * K1.A[0] + K0.A[1] * K1.A[1]);
      rows.push(['Kepler', 'E = ' + fN(K0.E, 6) + (K0.E < 0 ? ' (terikat)' : ' (tak terikat)') + ', L = ' + fN(K0.L, 6) + ', |A| = eksentrisitas = ' + fN(Math.hypot(...K0.A), 6)],
        ['L kekal?', 'drift ' + eT(dL) + (mk === 'verlet' || mk === 'midpoint' || mk === 'seuler' ? ' (metode ini mempertahankan momentum sudut karena kovarian terhadap rotasi dan simplektik)' : '')],
        ['Runge–Lenz', 'drift |A| = ' + eT(dA) + ', putaran arah A = ' + fN(rot * 180 / Math.PI, 4) + '° (presesi buatan integrator; orbit Kepler eksak tidak berpresesi)']);
      $('#hm-lab', el).textContent = 'orbit di bidang; panah merah: vektor Runge–Lenz awal (samar) dan akhir';
    }
    /* sisipan energi */
    const iw = Math.min(220, c.W * 0.36), ih = 70, ix = c.W - iw - 10, iy = c.H - ih - 10, sc = Math.max(dE, 1e-16);
    x.fillStyle = AL(P.bg, 0.9); x.fillRect(ix, iy, iw, ih); x.strokeStyle = AL(P.ink, 0.3); x.strokeRect(ix, iy, iw, ih); seg2(x, ix, iy + ih / 2, ix + iw, iy + ih / 2, AL(P.ink, 0.2), 1);
    path(x, Hs.map((v, k) => [ix + iw * k / Math.max(1, Hs.length - 1), iy + ih / 2 - (ih / 2 - 4) * v / sc]), P.ink, 1.1); lbl(x, 'H − H₀, skala ±' + eT(sc), ix + 4, iy + 9, P.mut, 'left', 9);
    rows.push(['status', STS.num + '; Liouville ' + STS.thm]);
    ro.innerHTML = kv(rows);
  }
  return draw;
});

const PBPRE = {
  qp: ['{q, p}', 1, 'q', 'p', 'q*p'],
  rot: ['rotasi kanonik', 1, 'q*cos(0.7)+p*sin(0.7)', '-q*sin(0.7)+p*cos(0.7)', 'q^2+p^2'],
  skala: ['(2q, p): bukan kanonik', 1, '2*q', 'p', 'q'],
  geser: ['(q, p + q²)', 1, 'q', 'p+q^2', 'p'],
  bandul: ['{H, q²} bandul', 1, 'p^2/2-cos(q)', 'q^2', 'sin(q)*p'],
  lz: ['{L_z, H} Kepler', 2, 'x*py-y*px', SY.KEPLER, 'px'],
  rl: ['{A_x, H} Kepler', 2, 'py*(x*py-y*px) - x/sqrt(x^2+y^2)', SY.KEPLER, 'x*py-y*px']
};
widget('sy-poisson', el => {
  const cv = $('#pb-cv', el), ro = $('#pb-ro', el), box = $('#pb-in', el);
  let pk = 'bandul', nd = 1;
  box.innerHTML = '<label>f = <input id="pb-f" spellcheck="false" autocomplete="off" aria-label="f"></label><label>g = <input id="pb-g" spellcheck="false" autocomplete="off" aria-label="g"></label><label>h = <input id="pb-h" spellcheck="false" autocomplete="off" aria-label="h"></label>';
  const par = rngUI($('#pb-par', el), [{ k: 'a', l: 'titik: q atau x', min: -2, max: 2, step: 0.01, v: 0.7 }, { k: 'b', l: 'p atau y', min: -2, max: 2, step: 0.01, v: 0.4 }], () => draw());
  const setP = k => { const D = PBPRE[k]; pk = k; nd = D[1]; $('#pb-f', el).value = D[2]; $('#pb-g', el).value = D[3]; $('#pb-h', el).value = D[4]; };
  segBtns($('#pb-p', el), Object.keys(PBPRE).map(k => [k, PBPRE[k][0]]), pk, v => { setP(v); draw(); });
  $$('input', box).forEach(i => i.addEventListener('change', () => { const s = $('#pb-f', el).value + $('#pb-g', el).value + $('#pb-h', el).value; nd = /\b(x|y|px|py)\b/.test(s) ? 2 : 1; draw(); }));
  setP(pk);
  function draw() {
    const PS = SY.poissonSys(nd), V = PS.V; let f, g, hh;
    try { f = DG.vfun([$('#pb-f', el).value], V); g = DG.vfun([$('#pb-g', el).value], V); hh = DG.vfun([$('#pb-h', el).value], V); } catch (e) { errBox(ro, e); return; }
    const z = nd === 1 ? [par.a, par.b] : [par.a, par.b, 0.3, 0.9], br = SY.bracketAt(PS, f, g, z), rb = SY.bracketAt(PS, g, f, z), jac = SY.jacobiPoisson(PS, f, g, hh, z), R = SY.rng(9);
    let jmax = 0, bmin = Infinity, bmax = -Infinity; for (let k = 0; k < 20; k++) { const w = V.map((_, i) => (i < nd ? 0.4 + 1.2 * R() : 2 * R() - 1)); jmax = Math.max(jmax, Math.abs(SY.jacobiPoisson(PS, f, g, hh, w))); const b = SY.bracketAt(PS, f, g, w); bmin = Math.min(bmin, b); bmax = Math.max(bmax, b); }
    const c = ctx(cv), x = c.x;
    if (nd === 1) {
      const pv = plotView(c.W, c.H, -2.4, 2.4, -2, 2, 22), G = (q, p) => g([q, p])[0], lv = [...Array(13).keys()].map(k => G(-2.4 + 4.8 * (k + 0.5) / 13, 0.1 * k - 0.6));
      contourSegs(G, -2.4, 2.4, -2, 2, 60, 50, lv.sort((a, b) => a - b)).forEach(s => seg2(x, pv.X(s[0][0]), pv.Y(s[0][1]), pv.X(s[1][0]), pv.Y(s[1][1]), AL(P.red, 0.35), 1));
      for (let i = 0; i <= 16; i++) for (let j = 0; j <= 12; j++) { const q = -2.4 + 4.8 * i / 16, p = -2 + 4 * j / 12, J = f.jac([q, p])[0], X = [J[1], -J[0]], n = Math.hypot(X[0], X[1]); if (n < 1e-9 || !isFinite(n)) continue; const L = 0.18 * Math.tanh(n) / n, b = SY.bracketAt(PS, g, f, [q, p]);
        arrow(x, pv.X(q), pv.Y(p), pv.X(q + L * X[0]), pv.Y(p + L * X[1]), kcol(b, 0.5, 0.9), 1.3, 5); }
      dot(x, pv.X(z[0]), pv.Y(z[1]), 6, P.yel, P.ink);
      $('#pb-lab', el).textContent = 'panah: X_f (q̇ = ∂f/∂p, ṗ = −∂f/∂q), diwarnai {g, f} (merah naik, biru turun); kontur merah: g';
    } else { lbl(x, 'dua derajat kebebasan: ruang fase 4 dimensi tidak digambar', 16, c.H / 2, P.mut, 'left', 12); lbl(x, 'titik evaluasi (x, y, pₓ, p_y) = (' + z.map(v => fN(v, 2)).join(', ') + ')', 16, c.H / 2 + 20, P.mut, 'left', 12); $('#pb-lab', el).textContent = ''; }
    const rows = [['variabel', V.join(', ') + ' (' + nd + ' derajat kebebasan)'], ['{f, g} di titik', fN(br, 12)], ['antisimetri', '{f,g} + {g,f} = ' + eT(Math.abs(br + rb)) + ' ' + ok(Math.abs(br + rb) < 1e-12)],
      ['Jacobi', 'di titik: ' + eT(Math.abs(jac)) + '; maks pada 20 titik acak: ' + eT(jmax) + ' ' + ok(jmax < 1e-9)],
      ['{f, g} pada sampel', 'rentang [' + fN(bmin, 6) + ', ' + fN(bmax, 6) + ']' + (bmax - bmin < 1e-10 ? ' (konstan pada sampel' + (Math.abs(bmin - 1) < 1e-10 && nd === 1 ? ': (f, g) kanonik' : Math.abs(bmin) < 1e-10 ? ': f dan g saling kekal di sepanjang aliran masing-masing' : '') + ')' : '')]];
    if (pk === 'skala') rows.push(['catatan', '{Q, P} = 2: peta (q, p) ↦ (2q, p) melipatgandakan luas fase, jadi bukan kanonik (tetapi kanonik hingga faktor skala)']);
    if (pk === 'rl') rows.push(['catatan', 'A kekal untuk Kepler; bersama L ia membangkitkan 𝔰𝔬(4) (orbit terikat) lewat kurung Poisson setelah normalisasi A/√(−2E)']);
    rows.push(['status', STS.num + ' dengan turunan eksak; identitas pada sampel bukan bukti simbolik']);
    ro.innerHTML = kv(rows);
  }
  return draw;
});
