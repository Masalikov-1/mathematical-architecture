/* Validasi di peramban: rangkaian uji mesin topologi yang sama dengan npm test */
widget('validasi-tp', el => {
  const out = $('#tvl-out', el), btn = $('#tvl-run', el);
  btn.addEventListener('click', () => {
    out.innerHTML = '<p>Menjalankan…</p>'; btn.disabled = true;
    setTimeout(() => {
      const t0 = performance.now(); let res;
      try { res = TPSelfTest.run(TP); } catch (e) { out.innerHTML = '<div class="msg bad">Galat: ' + esc(e.message) + '</div>'; btn.disabled = false; return; }
      const ms = performance.now() - t0, pass = res.filter(r => r.ok).length, cases = res.reduce((s, r) => s + r.n, 0);
      out.innerHTML = '<p class="' + (pass === res.length ? 'ok' : 'warn') + '">' + pass + ' dari ' + res.length + ' kelompok lulus, ' + cases + ' kasus, ' + ms.toFixed(0) + ' ms.</p><ul class="tests">' +
        res.map(r => '<li>' + (r.ok ? '<span class="ok">✓</span> ' : '<span class="warn">✗</span> ') + r.sub + ' · ' + esc(r.name) + ' <span class="no">(' + r.n + ' kasus)</span>' + (r.ok ? '' : ': ' + esc(r.detail)) + '</li>').join('') + '</ul>';
      btn.disabled = false;
    }, 30);
  });
});
