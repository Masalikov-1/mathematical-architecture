/* 4.9 Mesin invarian topologis dan jaringan tujuh jenis hubungan */
widget('tp-inv', el => {
  const ro = $('#iv-ro', el), sa = $('#iv-a', el), sb = $('#iv-b', el), cxw = $('#iv-cxw', el), cxi = $('#iv-cx', el);
  const CW = [['0,0,0', 'Σ₀ = S²'], ['1,0,0', 'Σ₁ = T²'], ['2,0,0', 'Σ₂'], ['3,0,0', 'Σ₃'], ['0,0,1', 'Σ₀,₁ (cakram)'], ['0,0,2', 'Σ₀,₂ (anulus)'], ['1,0,1', 'Σ₁,₁'], ['0,1,0', 'N₁ = ℝP²'], ['0,2,0', 'N₂ = botol Klein'], ['0,3,0', 'N₃'], ['0,1,1', 'N₁,₁ (Möbius)']];
  const opts = Object.keys(TP.CAT).map(k => '<option value="cat:' + k + '">' + esc(TP.CAT[k].name) + '</option>').join('') + CW.map(c => '<option value="cw:' + c[0] + '">sel ' + c[1] + '</option>').join('') + '<option value="cx">kompleks sendiri…</option>';
  sa.innerHTML = opts; sb.innerHTML = opts;
  const PRE = [['cat:T2|cat:klein', 'T² vs botol Klein'], ['cat:anulus|cat:S1', 'anulus vs S¹'], ['cat:silinder|cat:anulus', 'silinder vs anulus'], ['cat:T2|cat:wedge', 'T² vs S¹∨S¹∨S²'],
    ['cat:RP2|cw:0,1,0', 'ℝP² vs N₁ (sel)'], ['cat:mobius|cat:silinder', 'Möbius vs silinder'], ['cat:tusuk|cat:S1', 'ℝ²∖{0} vs S¹'], ['cat:delapan|cx', 'buket vs graf theta'], ['cw:0,3,0|cw:1,0,0', 'N₃ vs T²']];
  segBtns($('#iv-pre', el), PRE, PRE[0][0], v => { const [a, b] = v.split('|'); sa.value = a; sb.value = b; if (b === 'cx') cxi.value = '0 2; 2 1; 0 3; 3 1; 0 4; 4 1'; run(); });
  [sa, sb].forEach(s => s.addEventListener('change', () => { setPressed($('#iv-pre', el), ''); run(); }));
  cxi.addEventListener('change', run); cxi.addEventListener('keydown', e => { if (e.key === 'Enter') run(); });
  const src = v => { if (v === 'cx') { const p = parseCx(cxi.value); return { cx: p.max, name: 'kompleks sendiri' }; } const [t, r] = v.split(':'); return t === 'cat' ? { cat: r } : { cw: r.split(',').map(Number) }; };
  const how = h => (/^eksak/.test(h) ? '<span class="st st-inv">' + esc(h) + '</span>' : h === 'teorema' ? '<span class="st st-el">teorema</span>' : '<span class="st st-undef">' + esc(h) + '</span>');
  const TITLE = { 'beda-homotopi': 'Tidak ekuivalen homotopi, maka tidak homeomorfik', 'beda-homeo': 'Tidak homeomorfik', homeo: 'Homeomorfik', 'tak-tentu': 'Tidak dapat disimpulkan' };
  function run() {
    cxw.hidden = sa.value !== 'cx' && sb.value !== 'cx';
    try {
      const A = TP.profile(src(sa.value)), B = TP.profile(src(sb.value)), r = TP.compare(A, B);
      const tab = '<div class="scroll"><table class="kv cmp-tab iv-tab"><thead><tr><th>invarian</th><td class="v">A: ' + esc(A.name) + '</td><td class="v">asal</td><td class="v">B: ' + esc(B.name) + '</td><td class="v">asal</td><td class="v">sama?</td></tr></thead><tbody>' +
        r.rows.map(x => '<tr><th scope="row">' + x.name + ' <small>(' + (x.kind === 'homotopi' ? 'homotopi' : 'homeo') + ')</small></th><td class="v">' + esc(x.a) + '</td><td class="v">' + how(x.howA) + '</td><td class="v">' + esc(x.b) + '</td><td class="v">' + how(x.howB) + '</td><td class="v">' + (x.same === null ? '?' : x.same ? '=' : '<b>≠</b>') + '</td></tr>').join('') + '</tbody></table></div>';
      const beda = /^beda/.test(r.verdict);
      ro.innerHTML = tab + '<div class="verdict' + (beda ? ' beda' : '') + '"><b>' + TITLE[r.verdict] + '</b><p>' + esc(r.reason) + '</p></div>' +
        '<p class="small">"?" berarti nilai tidak dapat dibandingkan secara sah (misalnya presentasi π₁ tanpa nama baku) atau tidak dihitung.</p>';
    } catch (e) { errBox(ro, e); }
  }
  sa.value = 'cat:T2'; sb.value = 'cat:klein'; run();
});

widget('tp-net', () => {
  const N = [
    { id: 'Erl', x: 120, y: 45, label: 'Program Erlangen', lab: [['index.html#erlangen', 'Bab 2'], ['index.html#hierarki', 'hierarki geometri']], d: 'Klein 1872: geometri = ruang beserta grup transformasi. Topologi adalah anggota paling longgar hierarki: grupnya Homeo(X), dan yang tersisa hanya invarian kasar.' },
    { id: 'Top', x: 400, y: 45, label: 'Ruang topologis', lab: [['#topologi', '4.1 topologi dasar'], ['#tp-finite', 'ruang hingga']], d: 'Himpunan dengan keluarga buka. Kontinuitas, kekompakan, keterhubungan, homeomorfisme.' },
    { id: 'Mf', x: 690, y: 45, label: 'Manifold mulus', lab: [['diferensial.html#manifold', '3.1 atlas']], d: 'Ruang topologis Hausdorff terhitung kedua dengan atlas mulus (fase 3).' },
    { id: 'Hpt', x: 100, y: 135, label: 'Homotopi', lab: [['#tp-retract', 'retrak deformasi']], d: 'Deformasi kontinu peta; ekuivalensi homotopi melonggarkan homeomorfisme dan melupakan dimensi.' },
    { id: 'Cx', x: 330, y: 135, label: 'Kompleks simplisial, CW', lab: [['#tp-homology', 'mesin homologi'], ['#tp-surface', 'permukaan sel']], d: 'Representasi kombinatorik ruang lewat simpleks atau sel. Triangulasi berbeda dari ruang yang sama memberi invarian yang sama.' },
    { id: 'Om', x: 600, y: 135, label: 'Bentuk diferensial', lab: [['diferensial.html#bentuk', '3.2 bentuk dan Stokes']], d: 'Seksi Λᵏ T*M dengan d, d∘d = 0, dan teorema Stokes (fase 3).' },
    { id: 'K', x: 820, y: 135, label: 'Kelengkungan', lab: [['diferensial.html#kelengkungan', '3.5 kelengkungan'], ['#tp-gb', 'Gauss–Bonnet']], d: 'Invarian lokal metrik atau koneksi (K, Riemann, F). Bukan invarian topologis: berubah di bawah deformasi.' },
    { id: 'Pi1', x: 110, y: 235, label: 'Grup fundamental π₁', lab: [['#tp-loop', 'loop dan lilitan'], ['#tp-pi1', 'kalkulator π₁']], d: 'Kelas homotopi loop berbasis dengan perangkaian. Bisa tidak abelian (F₂).' },
    { id: 'H', x: 390, y: 235, label: 'Homologi', lab: [['#tp-homology', 'mesin homologi']], d: 'Hₖ = ker ∂ / im ∂ dari kompleks rantai; Betti dan torsi lewat bentuk normal Smith.' },
    { id: 'Hc', x: 540, y: 235, label: 'Kohomologi', lab: [['#tp-cohom', 'UCT dan cup']], d: 'Hᵏ dari kokantai, δ = ∂ᵀ. Tidak identik dengan homologi: torsi naik satu derajat (UCT).' },
    { id: 'dR', x: 700, y: 235, label: 'Kohomologi de Rham', lab: [['#tp-derham', 'tertutup, eksak, periode']], d: 'Bentuk tertutup modulo bentuk eksak. Tertutup tidak selalu eksak; lemma Poincaré hanya lokal.' },
    { id: 'Cov', x: 110, y: 335, label: 'Ruang liput', lab: [['#tp-cover', 'angkatan lintasan']], d: 'Peta yang lokal berlapis-lapis; angkatan lintasan dan homotopi. Cartan–Hadamard: untuk K ≤ 0, exp_p adalah liputan universal (4.6).' },
    { id: 'Chi', x: 390, y: 335, label: 'Karakteristik Euler χ', lab: [['#tp-homology', 'χ dua cara'], ['#tp-surface', 'rumus permukaan']], d: 'χ = Σ(−1)ᵏfₖ = Σ(−1)ᵏbₖ: dari triangulasi, tetapi tidak bergantung padanya.' },
    { id: 'Cup', x: 580, y: 335, label: 'Gelanggang cup', lab: [['#tp-cohom', 'tabel cup']], d: 'Hasil kali H^p × H^q → H^(p+q). Membedakan T² dari S¹∨S¹∨S² walaupun grupnya sama.' },
    { id: 'GB', x: 830, y: 410, label: 'Gauss–Bonnet', lab: [['#tp-gb', 'Gauss–Bonnet'], ['#tp-global', 'geodesik global']], d: '∬K dA + ∮k_g ds = 2πχ. Kelengkungan lokal dipaksa oleh topologi; titik konjugat dan lokus potong melengkapi gambaran global (Hopf–Rinow, Bonnet–Myers).' },
    { id: 'Cls', x: 100, y: 435, label: 'Klasifikasi permukaan', lab: [['#tp-surface', 'pembangun permukaan'], ['#tp-inv', 'mesin invarian']], d: 'Permukaan kompak terhubung ditentukan oleh orientabilitas, χ, dan banyak batas. Satu-satunya jalan halaman ini menyimpulkan homeomorfisme.' },
    { id: 'Mor', x: 260, y: 435, label: 'Teori Morse', lab: [['#tp-morse', 'laboratorium Morse']], d: 'Titik kritis tak merosot berindeks λ menempel sel-λ. Tidak setiap fungsi mulus adalah fungsi Morse.' },
    { id: 'PD', x: 430, y: 435, label: 'Dualitas Poincaré', lab: [['#tp-cohom', 'cup tak merosot']], d: 'Pada manifold tertutup terorientasi berdimensi n, Hᵏ ≅ Hₙ₋ₖ; pasangan cup tak merosot (atas ℤ₂ tanpa orientasi).' },
    { id: 'Bnd', x: 690, y: 435, label: 'Bundle vektor (3.6)', lab: [['diferensial.html#bundle', '3.6 bundle']], d: 'Bundle lokal trivial yang dapat terpelintir secara global; koneksi dan kelengkungan F (fase 3).' },
    { id: 'CW', x: 830, y: 480, label: 'Chern–Weil', lab: [['#tp-chern', 'bundle U(1) atas S²']], d: 'Polinomial invarian dalam F memberi bentuk tertutup; kelas de Rham-nya tidak bergantung koneksi.' },
    { id: 'CC', x: 560, y: 530, label: 'Kelas karakteristik', lab: [['#tp-chern', 'c₁'], ['#tp-sw', 'Stiefel–Whitney']], d: 'w, e, c, p: kelas kohomologi alami yang mengukur pelintiran bundle.' },
    { id: 'Data', x: 200, y: 625, label: 'Homologi persisten', lab: [['#tp-morse', 'filtrasi sublevel']], d: 'Penerapan: Betti filtrasi sublevel atau Vietoris–Rips pada data titik, dilacak lintas skala.' },
    { id: 'Gauge', x: 780, y: 625, label: 'Kuantisasi muatan', lab: [['#tp-chern', 'c₁ bulat']], d: 'Penerapan dalam fisika: fluks monopol Dirac terkuantisasi karena c₁ bulat.' }
  ];
  const E = [
    { a: 'Erl', b: 'Top', k: 'gz', lab: 'Homeo(X)', d: 'topologi sebagai geometri grup terbesar dalam hierarki Klein.' },
    { a: 'Top', b: 'Mf', k: 'k', d: 'manifold mulus didefinisikan di atas ruang topologis.' },
    { a: 'Top', b: 'Hpt', k: 'k', d: 'homotopi adalah peta kontinu X × [0,1] → Y.' },
    { a: 'Top', b: 'Cx', k: 'q', lab: 'triangulasi', lt: 0.45, d: 'kompleks merepresentasikan ruang secara kombinatorik; invarian tidak bergantung pilihan representasi.' },
    { a: 'Hpt', b: 'Pi1', k: 'k', d: 'π₁ = kelas homotopi loop.' },
    { a: 'Pi1', b: 'Cov', k: 'two', lab: 'Galois', dx: 30, d: 'liputan terhubung ↔ subgrup π₁; dek ≅ π₁/H untuk liputan normal.' },
    { a: 'Pi1', b: 'H', k: 'thm', lab: 'Hurewicz', d: 'H₁ ≅ π₁ᵃᵇ untuk ruang terhubung lintasan.' },
    { a: 'Cx', b: 'H', k: 'k', lab: '∂', d: 'homologi didefinisikan dari kompleks rantai.' },
    { a: 'H', b: 'Hc', k: 'thm', lab: 'UCT', d: 'koefisien universal: Hᵏ ≅ ℤ^(bₖ) ⊕ Tₖ₋₁; keduanya tidak identik.' },
    { a: 'Hc', b: 'Cup', k: 'c', lab: '⌣', d: 'kohomologi membawa struktur gelanggang.' },
    { a: 'Cup', b: 'PD', k: 'c', d: 'dualitas Poincaré = pasangan cup tak merosot pada manifold tertutup.' },
    { a: 'H', b: 'Chi', k: 'k', lab: 'Σ(−1)ᵏbₖ', dx: 44, d: 'χ didefinisikan dari bilangan Betti.' },
    { a: 'Mor', b: 'Chi', k: 'thm', lab: 'Σ(−1)^λ c_λ', lt: 0.62, dx: 52, dy: 8, d: 'jumlah bertanda titik kritis sama dengan χ.' },
    { a: 'Mor', b: 'Cx', k: 'q', lab: 'sel', lt: 0.35, dx: -14, d: 'fungsi Morse memberi dekomposisi CW: satu sel-λ per titik kritis berindeks λ.' },
    { a: 'Chi', b: 'Cls', k: 'thm', lab: 'klasifikasi', lt: 0.62, dx: -20, dy: -12, d: '(orientabilitas, χ, batas) lengkap untuk permukaan kompak terhubung.' },
    { a: 'Mf', b: 'Om', k: 'k', d: 'bentuk-k adalah seksi Λᵏ T*M.' },
    { a: 'Om', b: 'dR', k: 'k', lab: 'tertutup/eksak', dx: 52, d: 'H_dR = bentuk tertutup modulo bentuk eksak.' },
    { a: 'dR', b: 'Hc', k: 'two', lab: 'de Rham', dy: -16, d: 'H_dR(M) ≅ H(M; ℝ) lewat integrasi pada rantai.' },
    { a: 'Mf', b: 'K', k: 'k', lab: 'g → R', d: 'metrik pada manifold menentukan kelengkungan.' },
    { a: 'K', b: 'GB', k: 'thm', lab: '∬K dA', dx: 30, d: 'integral total kelengkungan.' },
    { a: 'Chi', b: 'GB', k: 'thm', lab: '= 2πχ', lt: 0.75, dy: -8, d: 'ruas kanan Gauss–Bonnet.' },
    { a: 'GB', b: 'CW', k: 'gz', d: 'Gauss–Bonnet adalah kasus Chern–Weil untuk TM (kelas Euler).' },
    { a: 'Bnd', b: 'CW', k: 'k', d: 'koneksi dan kelengkungan F pada bundle.' },
    { a: 'Bnd', b: 'CC', k: 'k', d: 'kelas karakteristik didefinisikan untuk bundle.' },
    { a: 'CW', b: 'CC', k: 'q', lab: 'P(F)', d: 'kelas direpresentasikan oleh bentuk kelengkungan.' },
    { a: 'Cup', b: 'CC', k: 'c', lt: 0.4, d: 'kelas karakteristik hidup di gelanggang kohomologi; w₂ = w₁² untuk permukaan (Wu).' },
    { a: 'CC', b: 'Gauge', k: 's', d: 'kuantisasi muatan sebagai kebulatan c₁.' },
    { a: 'Mor', b: 'Data', k: 's', lab: 'filtrasi', dx: -30, d: 'homologi persisten melacak Betti sublevel lintas skala.' }
  ];
  return netWidget('tn-svg', 'tn-info', N, E);
});
