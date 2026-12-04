/* Validasi di peramban: rangkaian uji mesin simetri yang sama dengan npm test, ditambah keutuhan jaringan 5.10 */
function netIntegrity(N, E, kinds) {
  const ids = new Set(N.map(n => n.id)), used = new Set(E.map(e => e.k)), deg = {}; N.forEach(n => (deg[n.id] = 0));
  const bad = E.filter(e => !ids.has(e.a) || !ids.has(e.b)); E.forEach(e => { if (deg[e.a] !== undefined) deg[e.a]++; if (deg[e.b] !== undefined) deg[e.b]++; });
  const iso = N.filter(n => !deg[n.id]).map(n => n.label), missing = Object.keys(kinds).filter(k => !used.has(k)), unknown = [...used].filter(k => !kinds[k]);
  const pairs = new Set(), dup = []; E.forEach(e => { const k = [e.a, e.b].sort().join('|'); if (pairs.has(k)) dup.push(k); pairs.add(k); });
  return { ok: !bad.length && !iso.length && !missing.length && !unknown.length && !dup.length, bad: bad, iso: iso, missing: missing, unknown: unknown, dup: dup, asm: E.filter(e => e.asm).length, two: E.filter(e => e.k === 'two').length };
}
widget('validasi-sy', el => {
  const out = $('#svl-out', el), btn = $('#svl-run', el);
  btn.addEventListener('click', () => {
    out.innerHTML = '<p>Menjalankan…</p>'; btn.disabled = true;
    setTimeout(() => {
      const t0 = performance.now(); let res;
      try { res = SYSelfTest.run(SY); } catch (e) { out.innerHTML = '<div class="msg bad">Galat: ' + esc(e.message) + '</div>'; btn.disabled = false; return; }
      const ni = netIntegrity(SYNODES, SYEDGES, SYKINDS);
      res.push({ sub: '5.10', name: 'Jaringan: ' + SYNODES.length + ' simpul, ' + SYEDGES.length + ' tepi, delapan jenis terpakai, ' + ni.two + ' ekuivalensi, ' + ni.asm + ' tepi beasumsi; tidak ada ujung hilang, simpul terisolasi, atau tepi ganda', ok: ni.ok, n: SYEDGES.length, detail: ni.ok ? '' : JSON.stringify({ hilang: ni.bad.map(e => e.a + '→' + e.b), terisolasi: ni.iso, jenisKosong: ni.missing, ganda: ni.dup }) });
      const ms = performance.now() - t0, pass = res.filter(r => r.ok).length, cases = res.reduce((s, r) => s + r.n, 0);
      out.innerHTML = '<p class="' + (pass === res.length ? 'ok' : 'warn') + '">' + pass + ' dari ' + res.length + ' kelompok lulus, ' + cases + ' kasus, ' + ms.toFixed(0) + ' ms.</p><ul class="tests">' +
        res.map(r => '<li>' + (r.ok ? '<span class="ok">✓</span> ' : '<span class="warn">✗</span> ') + r.sub + ' · ' + esc(r.name) + ' <span class="no">(' + r.n + ' kasus)</span>' + (r.ok ? '' : ': ' + esc(r.detail)) + '</li>').join('') + '</ul>';
      btn.disabled = false;
    }, 30);
  });
});
