/* 3.8 Jaringan struktur geometris dengan empat jenis hubungan, dan validasi di peramban.
   Jenis tepi netWidget: k = tegas (definisional), c = ganda (struktural), q = putus-putus (representasional), s = titik-titik (aplikatif). */
widget('dv-net', () => {
  const N = [
    { id: 'E', x: 150, y: 46, label: 'Program Erlangen', lab: [['index.html#erlangen', 'Bab 2'], ['#pengantar', 'posisi fase ini']], d: 'Klein 1872: geometri = ruang beserta grup transformasi; sifat geometris = invarian grup. Satu tradisi di jaringan ini, bukan akarnya.' },
    { id: 'G', x: 430, y: 46, label: 'Grup transformasi', lab: [['lab2d', 'Lab 2D'], ['lab3d', 'Lab 3D']], d: 'Grup G yang bertindak pada ruang: GL, O, Aff, PGL, Lorentz. Fase 1 bab 3, fase 2.' },
    { id: 'P', x: 610, y: 100, label: 'Geometri proyektif', lab: [['proyektif-lab', 'eksperimen proyektif']], d: 'ℝPⁿ dengan PGL(n+1); wadah geometri Cayley–Klein.' },
    { id: 'Act', x: 150, y: 150, label: 'Aksi grup G×X→X', lab: [['komposisi', 'komposisi grup']], d: 'Homomorfisme G → Diff(X); orbit, stabilizer, ruang homogen X ≅ G/H.' },
    { id: 'LG', x: 430, y: 150, label: 'Grup Lie', lab: [['index.html#struktur', 'Bab 7']], d: 'Grup yang sekaligus manifold mulus dengan operasi mulus. Jembatan antara grup transformasi dan geometri diferensial.' },
    { id: 'La', x: 735, y: 150, label: 'Aljabar Lie', lab: [['index.html#struktur', 'Bab 7']], d: 'T_eG dengan kurung [X,Y]. Nilai potensial gauge dan kelengkungan hidup di sini.' },
    { id: 'T', x: 110, y: 262, label: 'Aljabar tensor', lab: [['tensor-lab', 'panel tensor (fase 2)']], d: 'V⊗…⊗V*: hukum transformasi kontra- dan kovarian; medan tensor adalah seksi bundle tensor.' },
    { id: 'Mf', x: 430, y: 262, label: 'Manifold mulus', lab: [['#manifold', '3.1 atlas dan ruang singgung']], d: 'Ruang yang lokal seperti ℝⁿ, direkatkan oleh transisi mulus. TₚM, Tₚ*M, medan vektor.' },
    { id: 'Om', x: 735, y: 262, label: 'Bentuk diferensial', lab: [['#bentuk', '3.2 bentuk dan Stokes']], d: 'Seksi Λᵏ T*M; d, ∧, ⋆, tarikan balik, integrasi, Stokes, kohomologi de Rham.' },
    { id: 'M', x: 150, y: 374, label: 'Tensor metrik', lab: [['#metrik', '3.3 metrik']], d: 'Tensor (0,2) simetris tak merosot: panjang, sudut, volume, signature.' },
    { id: 'C', x: 430, y: 374, label: 'Koneksi', lab: [['#koneksi', '3.4 Γ dan transport']], d: 'Aturan transport sejajar; Levi-Civita ditentukan oleh g; koneksi utama pada bundle.' },
    { id: 'B', x: 840, y: 374, label: 'Fiber bundle', lab: [['#bundle', '3.6 bundle']], d: 'π: E → M, trivial secara lokal, direkatkan fungsi transisi bernilai di grup struktur.' },
    { id: 'R', x: 150, y: 486, label: 'Geometri Riemann', lab: [['#metrik', '3.3'], ['#kelengkungan', '3.5']], d: 'Riemann 1854: (M, g) dengan metrik yang berubah dari titik ke titik. Umumnya tanpa isometri: bukan geometri Klein.' },
    { id: 'K', x: 430, y: 486, label: 'Kelengkungan', lab: [['#kelengkungan', '3.5 kelengkungan']], d: 'R(X,Y)Z = [∇X,∇Y]Z − ∇[X,Y]Z; Ricci, skalar, seksional, Gauss; F = dA + A∧A.' },
    { id: 'Ga', x: 735, y: 486, label: 'Teori gauge', lab: [['#bundle', '3.6 laboratorium gauge']], d: 'Koneksi pada bundle utama; potensial = koneksi, kuat medan = kelengkungan (Wu–Yang 1975).' },
    { id: 'Ca', x: 300, y: 596, label: 'Geometri Cartan', lab: [['#pengantar', 'pengantar']], d: 'Model Klein G/H di setiap titik, disambung koneksi Cartan; kelengkungan = penyimpangan dari model datar (Sharpe 1997). Titik temu kedua tradisi.' },
    { id: 'H', x: 560, y: 596, label: 'Holonomi', lab: [['#kelengkungan', '3.5 holonomi'], ['#invariansi', '3.7 loop Wilson']], d: 'Transport sepanjang loop; kelengkungan = holonomi infinitesimal (Ambrose–Singer 1953).' },
    { id: 'Phy', x: 735, y: 596, label: 'Fisika', d: 'Relativitas umum (kelengkungan ruang-waktu), elektromagnetisme dan Yang–Mills (koneksi gauge), fase Berry.' }
  ];
  const E = [
    { a: 'E', b: 'G', k: 'k', d: 'geometri Klein didefinisikan oleh pasangan (G, X).' },
    { a: 'G', b: 'Act', k: 'k', d: 'grup bertindak lewat homomorfisme G → Diff(X).' },
    { a: 'Act', b: 'E', k: 'c', lab: 'G/H', d: 'aksi transitif memberi ruang homogen X ≅ G/H.' },
    { a: 'P', b: 'E', k: 'c', lab: 'Cayley–Klein', lt: 0.3, dy: 12, d: 'geometri metrik sebagai stabilizer kuadrik di geometri proyektif.' },
    { a: 'G', b: 'LG', k: 'k', d: 'grup transformasi kontinu yang mulus adalah grup Lie.' },
    { a: 'LG', b: 'La', k: 'k', lab: 'Tₑ', d: 'aljabar Lie = ruang singgung di identitas dengan kurung.' },
    { a: 'LG', b: 'Mf', k: 'c', d: 'grup Lie adalah manifold mulus; aksi mulus pada manifold.' },
    { a: 'La', b: 'T', k: 'q', lab: 'ρ', lt: 0.3, d: 'representasi aljabar Lie pada ruang tensor.' },
    { a: 'Mf', b: 'Om', k: 'k', lab: 'Λᵏ', d: 'bentuk-k = seksi Λᵏ T*M.' },
    { a: 'Mf', b: 'M', k: 'k', d: 'metrik adalah medan tensor pada manifold.' },
    { a: 'T', b: 'M', k: 'k', lab: '(0,2)', d: 'metrik = tensor (0,2) simetris tak merosot.' },
    { a: 'M', b: 'R', k: 'k', d: 'geometri Riemann = manifold dengan metrik.' },
    { a: 'M', b: 'C', k: 'c', lab: 'Levi-Civita', d: 'g menentukan koneksi bebas torsi dan kompatibel metrik yang tunggal.' },
    { a: 'C', b: 'K', k: 'k', lab: '[∇,∇]', d: 'kelengkungan didefinisikan dari koneksi.' },
    { a: 'R', b: 'K', k: 'k', d: 'invarian lokal metrik: Theorema Egregium, Ricci, skalar.' },
    { a: 'C', b: 'H', k: 'k', d: 'holonomi = transport sejajar sepanjang loop.' },
    { a: 'K', b: 'H', k: 'c', lab: 'Ambrose–Singer', lt: 0.45, dx: -62, d: 'kelengkungan membangkitkan aljabar Lie holonomi; Gauss–Bonnet lokal.' },
    { a: 'Mf', b: 'B', k: 'k', lab: 'TM', d: 'TM, T*M, bundle bingkai adalah fiber bundle atas manifold.' },
    { a: 'B', b: 'Ga', k: 'k', d: 'medan gauge = koneksi pada bundle utama.' },
    { a: 'La', b: 'Om', k: 'k', lab: '𝔤', dx: 12, d: 'bentuk bernilai aljabar Lie: A ∈ Ω¹(M,𝔤), F ∈ Ω²(M,𝔤); transformasi gauge bertindak lewat Ad.' },
    { a: 'LG', b: 'B', k: 'k', lab: 'grup struktur', lt: 0.86, dy: -10, dx: -30, d: 'grup struktur bundle utama adalah grup Lie.' },
    { a: 'Om', b: 'Ga', k: 'c', lab: 'F = dA + A∧A', lt: 0.55, dx: -66, d: 'kuat medan adalah bentuk-2 bernilai aljabar Lie.' },
    { a: 'Om', b: 'K', k: 'q', lab: 'bentuk-2', lt: 0.4, d: 'kelengkungan Riemann sebagai bentuk-2 bernilai 𝔰𝔬(n).' },
    { a: 'Ga', b: 'H', k: 'k', lab: 'loop Wilson', lt: 0.3, dy: -8, d: 'faktor fase P exp(−∮A).' },
    { a: 'Act', b: 'Ca', k: 'c', lab: 'model G/H', lt: 0.62, dx: 40, d: 'geometri Cartan memakai ruang homogen G/H (geometri Klein) sebagai model lokal.' },
    { a: 'C', b: 'Ca', k: 'c', lab: 'koneksi Cartan', lt: 0.45, dx: -60, d: 'model-model lokal disambung oleh koneksi.' },
    { a: 'Ca', b: 'R', k: 'c', lab: 'E(n)/O(n)', lt: 0.5, dx: 40, d: 'geometri Riemann adalah geometri Cartan bermodel ruang Euklides.' },
    { a: 'K', b: 'Phy', k: 's', lab: 'Einstein', lt: 0.72, dy: -8, d: 'kelengkungan ruang-waktu dan materi.' },
    { a: 'Ga', b: 'Phy', k: 's', d: 'elektromagnetisme (U(1)), Yang–Mills (SU(2), SU(3)).' },
    { a: 'H', b: 'Phy', k: 's', lab: 'Aharonov–Bohm', lt: 0.5, dy: 14, d: 'holonomi teramati sebagai pergeseran fase.' }
  ];
  return netWidget('dn-svg', 'dn-info', N, E);
});

widget('validasi-dg', el => {
  const out = $('#dvl-out', el), btn = $('#dvl-run', el);
  btn.addEventListener('click', () => {
    out.innerHTML = '<p>Menjalankan…</p>'; btn.disabled = true;
    setTimeout(() => {
      const t0 = performance.now(); let res;
      try { res = DGSelfTest.run(DG); } catch (e) { out.innerHTML = '<div class="msg bad">Galat: ' + esc(e.message) + '</div>'; btn.disabled = false; return; }
      const ms = performance.now() - t0, pass = res.filter(r => r.ok).length, cases = res.reduce((s, r) => s + r.n, 0);
      out.innerHTML = '<p class="' + (pass === res.length ? 'ok' : 'warn') + '">' + pass + ' dari ' + res.length + ' kelompok lulus, ' + cases + ' kasus, ' + ms.toFixed(0) + ' ms.</p><ul class="tests">' +
        res.map(r => '<li>' + (r.ok ? '<span class="ok">✓</span> ' : '<span class="warn">✗</span> ') + r.sub + ' · ' + esc(r.name) + ' <span class="no">(' + r.n + ' kasus)</span>' + (r.ok ? '' : ': ' + esc(r.detail)) + '</li>').join('') + '</ul>';
      btn.disabled = false;
    }, 30);
  });
});
