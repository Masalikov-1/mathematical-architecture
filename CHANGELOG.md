# Catatan perubahan

Perubahan penting proyek ini, per subfase, terbaru di atas. Fase 1–3 (halaman arsitektur, `lab.html`, `diferensial.html`) tercatat di riwayat git; catatan ini dimulai pada fase 4.

Status hasil di halaman topologi: **eksak** (aritmetika bilangan bulat, rasional, ℤ₂), **numerik** (kuadratur atau ODE, toleransi disebut), **teorema** (dikutip dari teorema yang disebut).

Status hasil di halaman simetri (fase 5): **eksak** (pemeriksaan tuntas, pecahan), **numerik** (floating point, toleransi disebut), **demonstrasi visual**, **interpretasi fisika**, **teorema** (dikutip).

## 5.10 Integrasi dan verifikasi — 2026-12-05

Ditambahkan
- Tafel 5.10 jaringan 37 struktur dengan delapan jenis hubungan (definisi, generalisasi, representasi, struktural, ekuivalensi, teorema, interpretasi fisika, aplikasi) dan asumsi per tepi.
- Bagian Validasi di `simetri.html` (rangkaian uji dan keutuhan jaringan di peramban), standar pemeriksaan, klaim yang dihindari, referensi.
- Sintesis 14.8 dan ajakan fase 5 di `index.html`; README fase 5.

Diubah
- `src/js/02-net.js`: gaya garis interpretasi fisika, kelas klaster simpul, nama jenis hubungan dan asumsi di panel info (opsional; jaringan lama tidak berubah).
- Peta utama `index.html`: tautan laboratorium fase 5 pada simpul aljabar Lie, grup transformasi, representasi, spinor, kuaternion, hukum kekekalan, dan fisika matematis.

Validasi
- `npm test`: 97 uji lulus. Uji asap Playwright pada kelima halaman (1280 dan 390 px, semua tombol mode diklik): tanpa galat konsol, tanpa luapan horizontal, tanpa widget gagal.

## 5.9 Teori gauge dan Model Standar — 2026-12-05

Ditambahkan
- Mesin `src/sym/sy-gauge.cjs`: kisi gauge U(1) dan SU(2), plaket, aksi dan loop Wilson, turunan kovarian; daftar medan Model Standar dan jumlah anomali dalam pecahan eksak; bobot SU(3).
- Tafel 5.9a kisi gauge; 5.9b muatan, anomali, diagram bobot.

Validasi
- `npm test`: 96 uji lulus. Uji asap Playwright pada kelima halaman (1280 dan 390 px, semua tombol mode diklik): tanpa galat konsol, tanpa luapan horizontal, tanpa widget gagal.

## 5.8 Mekanika kuantum — 2026-12-05

Ditambahkan
- Mesin `src/sym/sy-qm.cjs`: qubit, evolusi uniter, pengukuran dan aturan Born, Robertson, dua qubit (Schmidt, konkurensi, entropi), CHSH.
- Tafel 5.8a bola Bloch; 5.8b dua qubit. Catatan domain operator tak terbatas dan batas tafsiran simulasi.

Validasi
- `npm test`: 94 uji lulus. Uji asap Playwright pada kelima halaman (1280 dan 390 px, semua tombol mode diklik): tanpa galat konsol, tanpa luapan horizontal, tanpa widget gagal.

## 5.7 Relativitas khusus dan grup Lorentz — 2026-12-05

Ditambahkan
- Mesin `src/sym/sy-rel.cjs`: boost, rotasi, uji Lorentz dan komponen, dekomposisi polar, interval, waktu sejati, gerak hiperbolik, SL(2,ℂ) → SO⁺(1,3), Poincaré.
- Tafel 5.7a diagram Minkowski 1+1 (irisan); 5.7b grup Lorentz 3+1 dengan rotasi Wigner.

Validasi
- `npm test`: 92 uji lulus. Uji asap Playwright pada kelima halaman (1280 dan 390 px, semua tombol mode diklik): tanpa galat konsol, tanpa luapan horizontal, tanpa widget gagal.

## 5.6 Mekanika klasik dan geometri simplektik — 2026-12-05

Ditambahkan
- Tafel 5.6a integrator Hamilton (energi, cacat simplektik, Liouville, Kepler dan Runge–Lenz); 5.6b kurung Poisson, Jacobi, transformasi kanonik.
- Teks peta momen dan reduksi Marsden–Weinstein; batas integrator numerik dinyatakan.

Validasi
- `npm test`: 90 uji lulus. Uji asap Playwright pada kelima halaman (1280 dan 390 px, semua tombol mode diklik): tanpa galat konsol, tanpa luapan horizontal, tanpa widget gagal.

## 5.5 Simetri dan Noether — 2026-12-05

Ditambahkan
- Mesin `src/sym/sy-mech.cjs`: Lagrangian dengan Euler–Lagrange dari turunan hiper-dual, uji simetri, muatan Noether, Hamiltonian dan integrator, kurung Poisson, Kepler, minimum potensial, rantai gauge.
- Tafel 5.5a laboratorium Noether; 5.5b pecah simetri; 5.5c gauge global vs lokal.

Validasi
- `npm test`: 87 uji lulus. Uji asap Playwright pada kelima halaman (1280 dan 390 px, semua tombol mode diklik): tanpa galat konsol, tanpa luapan horizontal, tanpa widget gagal.

## 5.4 Tensor, Clifford, spinor — 2026-12-05

Ditambahkan
- Mesin `src/sym/sy-cliff.cjs`: aljabar Clifford Cl(p,q) dengan tanda bilangan bulat, klasifikasi, himpunan gamma, γ⁵, kuaternion, rotor, SU(2) → SO(3).
- Tafel 5.4a hukum transformasi tensor dan Schur–Weyl; 5.4b Cl(p,q) dan gamma; 5.4c empat bahasa rotasi dan perilaku 2π. Teks struktur spin dengan tautan ke kelas karakteristik fase 4.

Validasi
- `npm test`: 84 uji lulus. Uji asap Playwright pada kelima halaman (1280 dan 390 px, semua tombol mode diklik): tanpa galat konsol, tanpa luapan horizontal, tanpa widget gagal.

## 5.3 Teori representasi — 2026-12-05

Ditambahkan
- Mesin `src/sym/sy-rep.cjs`: representasi dari bayangan pembangkit (diperiksa homomorfisme), katalog irrep, tabel karakter, proyektor isotipik, rata-rata Schur, induksi, spin-j dan Clebsch–Gordan, partisi dan rumus hook, U_q(𝔰𝔩₂), aljabar Hopf ℂ[G].
- Tafel 5.3a–d: reduksi dan blok diagonal, tabel karakter dan Frobenius, hasil kali tensor, pengantar grup kuantum (eksploratif).

Validasi
- `npm test`: 80 uji lulus. Uji asap Playwright pada kelima halaman (1280 dan 390 px, semua tombol mode diklik): tanpa galat konsol, tanpa luapan horizontal, tanpa widget gagal.

## 5.2 Grup dan aljabar Lie — 2026-12-05

Ditambahkan
- Mesin `src/sym/sy-lie.cjs`: matriks kompleks, eksponensial (penskalaan-pengkuadratan), sembilan aljabar Lie dengan syarat keanggotaan grup, konstanta struktur, Killing, Ad, BCH, Maurer–Cartan, kriteria bayangan exp di SL(2,ℝ).
- Tafel 5.2a peta eksponensial dan subgrup satu parameter; Tafel 5.2b kurung, adjoin, orde BCH.

Validasi
- `npm test`: 77 uji lulus. Uji asap Playwright pada kelima halaman (1280 dan 390 px, semua tombol mode diklik): tanpa galat konsol, tanpa luapan horizontal, tanpa widget gagal.

## 5.1 Teori grup lanjut — 2026-12-05

Ditambahkan
- Halaman baru `simetri.html` (Symmetry, Representation Theory & Mathematical Physics Laboratory), dibangun dari `src/sym/` oleh `build.mjs`.
- Mesin `src/sym/sy-grp.cjs`: tabel Cayley, katalog grup, uji aksioma tuntas dan uji sampel untuk himpunan tak hingga, subgrup, koset, kuosien, kelas konjugasi, deret turunan, isomorfisme, aksi dan Burnside, hasil kali langsung dan semilangsung.
- Tafel 5.1a–d: penjelajah grup, uji aksioma, aksi pada objek, hasil kali semilangsung.
- Uji `tests/sy.test.mjs` dan rangkaian `src/sym/sy-selftest.cjs`.
- Tautan ke `simetri.html` dari navigasi keempat halaman lain.

Validasi
- `npm test`: 73 uji lulus. Uji asap Playwright pada kelima halaman (1280 dan 390 px, semua tombol mode diklik): tanpa galat konsol, tanpa luapan horizontal, tanpa widget gagal.

## 4.10 Integrasi dan verifikasi — 2026-12-04

Ditambahkan
- Bagian Validasi di `topologi.html` (rangkaian uji di peramban), tabel standar pemeriksaan, daftar klaim yang sengaja dihindari, referensi.
- Sintesis 14.7 di `index.html`; README fase 4.

Validasi
- `npm test`: 67 uji lulus. Uji asap keempat halaman lulus.

## 4.9 Mesin invarian topologis — 2026-12-04

Ditambahkan
- Mesin `src/topo/tp-inv.cjs` dan Tafel 4.9a: profil invarian dua ruang dengan asal setiap nilai, empat kesimpulan; "homeomorfik" hanya lewat klasifikasi permukaan kompak (dengan uji link verteks untuk kompleks sendiri).
- Tafel 4.9b jaringan 23 konsep dengan tujuh jenis hubungan (definisi, generalisasi, struktural, representasi, teorema, korespondensi, aplikasi).

Diubah
- `src/js/02-net.js`: gaya garis untuk generalisasi dan teorema.
- Peta utama `index.html`: simpul "Topologi aljabar, global" dengan hubungan teorema (Gauss–Bonnet), korespondensi (de Rham), dan penerapan.

Validasi
- `npm test`: 67 uji lulus. Uji asap keempat halaman lulus.

## 4.8 Kelas karakteristik — 2026-12-04

Ditambahkan
- Tafel 4.8a Chern–Weil untuk bundle U(1) atas S²: kerapatan kelengkungan berubah dengan koneksi, c₁ tetap bulat; lilitan fungsi transisi.
- Tafel 4.8b kelas Stiefel–Whitney permukaan lewat formula Wu (tabel cup ℤ₂ → v₁ → w₁, w₂), diperiksa terhadap orientabilitas dan χ mod 2.
- Tabel kelas karakteristik baku (TS², TT², TℝP², pita Möbius, bundle Hopf, TCP²).

Validasi
- `npm test`: 66 uji lulus. Uji asap keempat halaman lulus.

## 4.7 Teori Morse — 2026-12-04

Ditambahkan
- Tafel 4.7 laboratorium Morse: fungsi diketik di torus atau bola, titik kritis lewat jet hyper-dual dan Newton, indeks, deteksi titik merosot, sublevel M^c pada mesh, grafik Betti sublevel, ketaksamaan Morse, Reeb.

Validasi
- `npm test`: 64 uji lulus. Uji asap keempat halaman lulus.

## 4.6 Geometri diferensial global — 2026-12-04

Ditambahkan
- Tafel 4.6a Gauss–Bonnet pada lima permukaan dengan deformasi, K berwarna dari turunan eksak sematan, tudung bertepi dengan ∮k_g.
- Tafel 4.6b kipas geodesik dan medan Jacobi: bola (konjugat di s = π), torus sisi luar dan dalam, torus datar (lokus potong, radius injektivitas ½), cakram hiperbolik (tanpa konjugat).
- Hopf–Rinow, Bonnet–Myers, Cartan–Hadamard, Synge, Poincaré–Hopf.

Validasi
- `npm test`: 63 uji lulus. Uji asap keempat halaman lulus.

## 4.5 Kohomologi dan de Rham — 2026-12-04

Ditambahkan
- Tafel 4.5a: H_k vs H^k lewat dua jalur SNF terpisah, prediksi koefisien universal, kokantai representatif, tabel cup (T², buket, ℝP² dan botol Klein atas ℤ₂).
- Tafel 4.5b: a dθ + e d(xy) di ℝ²∖{0}, bentuk di torus dengan periode a·m + b·n, dan x dy yang tidak tertutup; integral numerik dibandingkan teorema.

Validasi
- `npm test`: 61 uji lulus. Uji asap keempat halaman lulus.

## 4.4 Homologi dan karakteristik Euler — 2026-12-04

Ditambahkan
- Tafel 4.4a mesin homologi simplisial: kompleks diketik atau dari katalog, tabel Z_k, B_k, Betti ℚ dan ℤ₂, H_k(ℤ), χ dua cara, representatif siklus digambar, uji permukaan (link verteks) dan klasifikasi.
- Tafel 4.4b pembangun permukaan sel Σ_g,b dan N_k,b: kata batas, kompleks rantai seluler, homologi, χ, π₁ menurut teorema, perbandingan dengan triangulasi katalog, teorema Dyck.
- Peringatan: invarian yang sama bukan bukti ekuivalensi (ruang lensa, bola homologi Poincaré, χ(T²) = χ(K)).

Validasi
- `npm test`: 58 uji lulus. Uji asap keempat halaman lulus.

## 4.3 Ruang liput — 2026-12-04

Ditambahkan
- Tafel 4.3 angkatan lintasan: ℝ → S¹, z ↦ zⁿ, ℝ²/L → T² (indeks |det L|, grup dek lewat SNF), dan (0,3) → S¹ sebagai homeomorfisme lokal yang bukan liputan.
- Tabel liputan baku dengan p_*π₁ dan grup dek; korespondensi Galois.

Validasi
- `npm test`: 54 uji lulus. Uji asap keempat halaman lulus.

## 4.2 Homotopi dan grup fundamental — 2026-12-04

Ditambahkan
- Mesin `src/topo/tp-geo.cjs` (loop dan lilitan, liputan, Gauss–Bonnet, medan Jacobi, Morse, Chern–Weil, de Rham), dipasang lengkap.
- Tafel 4.2a loop di ℝ²∖{0} dan torus dengan homotopi eksplisit (rumus H, min |H| > 0), sudut terangkat.
- Tafel 4.2b kalkulator π₁ dari triangulasi: presentasi mentah, Tietze, abelianisasi lewat SNF, uji Hurewicz; kata di F₂ (komutator tak trivial di π₁, nol di H₁).
- Tafel 4.2c retrak deformasi dengan tiga syarat diperiksa; sifat yang tidak dipertahankan ekuivalensi homotopi.
- Batas algoritmik dicatat: masalah kata dan masalah ketrivialan tak terputuskan.

Validasi
- `npm test`: 53 uji lulus. Uji asap keempat halaman lulus.

## 4.1 Topologi dasar — 2026-12-04

Ditambahkan
- Halaman baru `topologi.html` (Algebraic Topology & Global Geometry Laboratory), dibangun dari `src/topo/` oleh `build.mjs`.
- Mesin `src/topo/tp-core.cjs`: topologi hingga (aksioma, interior, closure, batas, pemisahan, kontinuitas), kompleks simplisial dan sel, bentuk normal Smith atas ℤ, rank atas ℚ dan ℤ₂, homologi, kohomologi, cup, π₁ (pohon perentang + Tietze), uji permukaan, kelas Wu, katalog 13 ruang. Mesin dipasang lengkap sejak subfase ini; halaman memakainya bertahap.
- Tafel 4.1a laboratorium ruang hingga; Tafel 4.1b penjelajah ruang dengan poligon fundamental (botol Klein ditandai sebagai imersi, ℝP² tanpa sematan).
- Tangga ekuivalensi isometri → difeomorfisme → homeomorfisme → homotopi, dengan peta eksplisit silinder ≅ anulus.
- Uji `tests/tp.test.mjs` dan rangkaian `src/topo/tp-selftest.cjs`.

Diubah
- `build.mjs`: penyusun halaman bertahap umum `subpage()` untuk fase 3 dan 4 (keluaran `diferensial.html` tidak berubah selain baris build).
- Tautan ke halaman topologi dari `index.html`, `lab.html`, `diferensial.html`.

Validasi
- `npm test`: 50 uji lulus. Uji asap Playwright pada keempat halaman (1280 dan 390 px): tanpa galat konsol, tanpa luapan horizontal, tanpa widget gagal.
