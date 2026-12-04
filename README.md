# The Mathematical Architecture of Transformation, Geometry & Invariance

Penjelajahan interaktif berbahasa Indonesia: dari Program Erlangen Felix Klein (1872) dan grup transformasi, melalui geometri proyektif, grup Lie, tensor, kuaternion, spinor, dan teori representasi, sampai fiber bundle, kelengkungan, dan teori gauge.

**Halaman langsung:** https://masalikov-1.github.io/mathematical-architecture/
**Laboratorium (fase 2):** https://masalikov-1.github.io/mathematical-architecture/lab.html
**Geometri diferensial (fase 3):** https://masalikov-1.github.io/mathematical-architecture/diferensial.html
**Topologi aljabar dan geometri global (fase 4):** https://masalikov-1.github.io/mathematical-architecture/topologi.html
**Simetri, representasi, dan fisika matematis (fase 5):** https://masalikov-1.github.io/mathematical-architecture/simetri.html

## Isi

- Peta arsitektur (jaringan 22 struktur) dan 14 bab, dari prasyarat grup sampai sintesis.
- Setiap bab memuat prasyarat, intuisi, definisi, teorema dan bukti, derivasi, latihan dengan solusi, hubungan, aplikasi, dan bacaan lanjut.
- 15 visualisasi interaktif (Tafel 1–15), dengan kode warna tetap: biru = objek awal, merah = objek hasil transformasi, kuning = yang invarian.
- Daftar referensi akademis di akhir halaman.

| Tafel | Topik |
|---|---|
| 1 | Satu figur di bawah E(2), Sim(2), Aff(2), PGL(3,ℝ), dengan uji invarian langsung |
| 2 | Peta besar arsitektur matematika |
| 3 | Orbit dan stabilizer (SO(2), Dₙ, translasi, skala, boost) |
| 4 | Jaringan subgrup, kuosien, dan penutup ganda |
| 5 | Koordinat homogen dan titik di tak hingga |
| 6 | Perspektivitas mempertahankan cross-ratio |
| 7 | Satu lingkaran, tiga konik |
| 8 | Dari aljabar Lie 𝔰𝔩(2,ℝ) ke grup Lie |
| 9 | Vektor, kovektor, dan pergantian basis |
| 10 | Rotasi: matriks, Euler, kuaternion, slerp, gimbal lock |
| 11 | Spinor: rotasi 360° dan 720°, penutup ganda SU(2) → SO(3) |
| 12 | Subruang invarian: 9 = 1 + 3 + 5 |
| 13 | Teorema Noether: simetri rotasi dan momentum sudut |
| 14 | Fiber bundle: holonomi pada bola, silinder dan pita Möbius |
| 15 | Segitiga geodesik pada K = +1, 0, −1 (Gauss–Bonnet) |

## Fase 2: The Universal Invariance Laboratory (`lab.html`)

Laboratorium interaktif di atas skema *G bertindak pada X → objek ditransformasikan → struktur invarian*.

- **Mesin transformasi** (`src/lab/engine.cjs`): 15 grup (GL, SL, E, SE, Sim, Aff di 2D dan 3D, O(3), SO(3), PGL(3,ℝ)) dengan parameterisasi yang sah, identitas, invers, komposisi, koordinat homogen, kesetaraan proyektif, dan klasifikasi keanggotaan sebuah matriks. Masukan tidak sah (matriks singular, det ≠ 1 untuk SL, kuaternion nol) ditolak dengan alasan, tidak diganti diam-diam.
- **Lab 2D dan Lab 3D**: titik, garis, segitiga, jajaran genjang, lingkaran, konik, kisi, konfigurasi insidensi; bingkai, tetrahedron, kubus, bola, kisi 3D. Rotasi 3D lewat matriks, sudut Euler, atau kuaternion, dengan pemeriksaan kesetaraan, gimbal lock, dan R(q) = R(−q).
- **Deteksi invarian**: lima keluarga (Euklides, kesebangunan, afin, proyektif, aljabar linear). Setiap baris memisahkan jaminan teorema untuk G dari bukti numerik untuk unsur yang dipilih; nilai dibandingkan tanpa pembulatan (toleransi relatif 10⁻⁹).
- **Panel "Mengapa ini invarian?"**: definisi, hukum transformasi, asumsi grup, derivasi, kesimpulan, dan batas berlakunya.
- **Eksperimen**: komposisi grup (g₁g₂ vs g₂g₁, invers), geometri proyektif (w = 0, garis, konik, cross-ratio, dualitas), tensor dan representasi (aktif vs pasif, ρ(A) = A ⊗ A, …), kuaternion, spinor SU(2) → SO(3).

## Fase 3: Differential Invariance & Geometric Structures (`diferensial.html`)

Geometri diferensial interaktif, dibangun dalam delapan subfase (satu commit per subfase):

- **3.1 Manifold:** ruang topologis, chart, atlas, struktur mulus; penjelajah atlas (lingkaran, garis dengan chart x³, bola stereografis, torus tiga chart, silinder, paraboloid, hiperboloid); ruang singgung dan kotangen, ganti basis, aktif vs pasif, kurung Lie.
- **3.2 Bentuk diferensial:** baji dan orientasi, d dengan d² = 0, tarikan balik, ⋆ Hodge, integrasi; Green, Stokes, divergensi, FTC; bentuk tertutup tak eksak dθ.
- **3.3 Metrik:** syarat metrik (simetri, definit positif, signature), isometri O(2)/O(1,1), indikatriks Tissot, panjang kurva, metrik sendiri dari ekspresi; intrinsik vs ekstrinsik (Theorema Egregium).
- **3.4 Koneksi:** Christoffel, torsi, ∇g, Levi-Civita; transport sejajar pada tujuh permukaan, koneksi bertorsi dan tak kompatibel.
- **3.5 Kelengkungan dan geodesik:** Riemann, Ricci, skalar, seksional (3D: S³, H³, S²×ℝ, Heisenberg), holonomi = ∬K dA, geodesik dengan ganti chart, kelengkapan, variasi kedua.
- **3.6 Bundle dan gauge:** silinder vs Möbius, Poincaré–Hopf, gauge U(1) dan SU(2) (F′ = gFg⁻¹, loop Wilson), monopol dan kuantisasi.
- **3.7 Differential Invariance Engine:** delapan skenario pasif/aktif dan dua gauge; memisahkan invariansi komponen dari invariansi objek, dengan derivasi per baris.
- **3.8 Integrasi:** jaringan bertipe (definisional, struktural, representasional, aplikatif), validasi di peramban, referensi; simpul baru di peta utama.

Mesinnya ada di `src/diff/dg-*.cjs` (murni, tanpa DOM). Turunan orde 1 dan 2 dihitung eksak dengan bilangan hyper-dual; ekspresi diurai tanpa `eval`.

## Fase 4: Algebraic Topology & Global Geometry Laboratory (`topologi.html`)

Topologi aljabar dan geometri global, dibangun dalam sepuluh subfase (satu commit per subfase). Setiap hasil diberi status: **eksak** (aritmetika bilangan bulat, rasional, atau ℤ₂), **numerik** (kuadratur atau ODE dengan toleransi yang disebut), atau **teorema** (nilai yang dikutip dari teorema yang disebut).

- **4.1 Topologi dasar:** laboratorium ruang topologis hingga (aksioma diperiksa tuntas, interior, closure, batas, T₀/T₁/T₂, kontinuitas), tangga ekuivalensi isometri → homotopi, penjelajah 13 ruang dengan poligon fundamental (botol Klein ditandai sebagai imersi).
- **4.2 Homotopi dan π₁:** lilitan dan homotopi eksplisit di ℝ²∖{0} dan torus, kalkulator π₁ dari triangulasi (pohon perentang + Tietze) dengan uji Hurewicz, kata di grup bebas F₂, retrak deformasi dengan rumus H.
- **4.3 Ruang liput:** angkatan lintasan untuk ℝ → S¹, z ↦ zⁿ, ℝ²/L → T², dan contoh homeomorfisme lokal yang bukan liputan; p_*π₁, indeks, grup dek.
- **4.4 Homologi dan χ:** mesin homologi simplisial (bentuk normal Smith atas ℤ, Betti ℚ dan ℤ₂, torsi, representatif siklus), uji permukaan lewat link verteks, klasifikasi permukaan, pembangun permukaan sel Σ_g,b dan N_k,b.
- **4.5 Kohomologi dan de Rham:** H^k lewat jalur SNF terpisah dan koefisien universal, cup product (T² vs S¹∨S¹∨S², ℝP² atas ℤ₂), bentuk tertutup vs eksak, periode di torus.
- **4.6 Geometri global:** Gauss–Bonnet pada lima permukaan dan tudung bertepi, kipas geodesik dengan medan Jacobi dan titik konjugat, lokus potong torus datar, Hopf–Rinow, Bonnet–Myers, Cartan–Hadamard.
- **4.7 Teori Morse:** titik kritis lewat jet hyper-dual dan Newton, indeks, deteksi titik merosot (bukan fungsi Morse), Betti sublevel, ketaksamaan Morse lemah dan kuat.
- **4.8 Kelas karakteristik:** Chern–Weil untuk bundle U(1) atas S² (c₁ bulat di bawah deformasi koneksi), kelas Stiefel–Whitney permukaan lewat formula Wu, tabel w, e, c, p.
- **4.9 Mesin invarian:** profil invarian dengan asal setiap nilai dan empat kesimpulan (tidak ekuivalen homotopi, tidak homeomorfik, homeomorfik lewat teorema, tidak dapat disimpulkan); jaringan 23 konsep dengan tujuh jenis hubungan; simpul baru di peta utama.
- **4.10 Integrasi:** validasi di peramban, referensi, sintesis 14.7, tautan antarhalaman.
Mesinnya ada di `src/topo/tp-*.cjs` (murni, tanpa DOM): `tp-core` (topologi hingga, kompleks simplisial dan sel, bentuk normal Smith, homologi, kohomologi, cup, π₁, uji permukaan, kelas Wu), `tp-geo` (loop dan liputan, Gauss–Bonnet, medan Jacobi, Morse, Chern–Weil, de Rham), `tp-inv` (profil invarian dan perbandingan). Kesimpulan "homeomorfik" hanya diberikan lewat teorema klasifikasi permukaan kompak; invarian yang sama tanpa teorema dilaporkan sebagai "tidak dapat disimpulkan".

## Fase 5: Symmetry, Representation Theory & Mathematical Physics Laboratory (`simetri.html`)

Simetri, teori representasi, dan fisika matematis, dibangun dalam sepuluh subfase (satu commit per subfase). Setiap hasil diberi status: **eksak** (pemeriksaan tuntas atau aritmetika rasional), **numerik** (floating point, toleransi disebut), **demonstrasi visual**, **interpretasi fisika**, atau **teorema** (dikutip). Prinsip: ketelitian matematis dahulu, konsistensi struktural kedua, visualisasi ketiga, interpretasi fisika keempat.

- **5.1 Teori grup lanjut:** katalog 14 entri grup hingga, dua di antaranya berparameter (siklik, dihedral, simetrik, alternating, Q₈, hasil kali, semilangsung, grup rotasi polihedron) dengan tabel Cayley penuh; aksioma diperiksa tuntas, subgrup, koset kiri/kanan, kuosien (ditolak untuk subgrup tak normal), kelas konjugasi dan persamaan kelas, deret turunan; uji aksioma untuk himpunan tak hingga yang hanya dapat menyanggah, tidak membuktikan; aksi pada segi-n, kubus, tetrahedron dengan orbit–stabilizer dan Burnside; hasil kali semilangsung dengan isomorfisme eksplisit atau bukti tidak isomorfik.
- **5.2 Grup dan aljabar Lie:** sembilan aljabar (𝔰𝔬(2), 𝔰𝔩(2,ℝ), 𝔤𝔩(2), 𝔰𝔬(1,1), 𝔰𝔬(3), 𝔰𝔲(2), 𝔰𝔬(1,3), 𝔰𝔭(4,ℝ), 𝔰𝔲(3)); exp dengan sisa keanggotaan grup, contoh tidak injektif dan tidak surjektif, Maurer–Cartan; konstanta struktur, Jacobi, bentuk Killing, e^{ad X} = Ad(e^X), orde galat BCH.
- **5.3 Teori representasi:** reduksi lewat proyektor isotipik dengan blok diagonal, uji lemma Schur; tabel karakter 10 grup dengan dua ortogonalitas, induksi dan Frobenius; hasil kali tensor, S², Λ², dual, Clebsch–Gordan SU(2) dengan Casimir; pengantar eksploratif U_q(𝔰𝔩₂) dan aljabar Hopf ℂ[G].
- **5.4 Tensor, Clifford, spinor:** tiga hukum transformasi untuk satu tabel (tensor bukan matriks), uraian 1 ⊕ 3 ⊕ 5, ε sebagai tensor semu, Schur–Weyl; Cl(p,q) dengan konvensi tanda tertulis, klasifikasi, lima himpunan gamma, γ⁵ dan spinor Weyl; Spin(3) ≅ SU(2) → SO(3) dalam empat bahasa; struktur spin dan w₂.
- **5.5 Simetri dan Noether:** laboratorium Lagrangian (δL pada sampel, drift muatan sepanjang RK4, simetri kuasi medan magnet, Lagrangian singular ditolak); pecah simetri pada topi Meksiko dengan mode Goldstone dan pemecah eksplisit; gauge global vs lokal pada rantai melingkar.
- **5.6 Mekanika simplektik:** lima integrator (Euler, RK4, Euler simplektik, Verlet, titik tengah) dengan galat energi, cacat simplektik, Liouville, Kepler dengan Runge–Lenz; kurung Poisson, Jacobi, transformasi kanonik.
- **5.7 Relativitas khusus:** diagram Minkowski 1+1 (dinyatakan sebagai irisan) dengan simultanitas, interval, kembaran, gerak hiperbolik; grup Lorentz 3+1 dengan rotasi Wigner, dekomposisi polar, SL(2,ℂ) → SO⁺(1,3), momentum-4, hukum Poincaré. Konvensi η = diag(−1, 1, 1, 1), c = 1.
- **5.8 Mekanika kuantum:** bola Bloch dengan presesi, aturan Born, sampel berbenih (bukan model pengukuran), Robertson, tr[A,B] = 0; dua qubit dengan Schmidt, entropi, invariansi lokal, CHSH; catatan domain operator tak terbatas.
- **5.9 Gauge dan Model Standar:** kisi U(1) dan SU(2) (plaket, aksi dan loop Wilson, turunan kovarian), konfigurasi gauge murni; tabel muatan satu generasi dengan Q = T₃ + Y, pembatalan anomali dalam pecahan eksak, diagram bobot 3 ⊗ anti-3 = 8 ⊕ 1.
- **5.10 Integrasi:** jaringan 37 struktur dengan delapan jenis hubungan dan asumsi per tepi, validasi di peramban, referensi, sintesis 14.8, tautan dari peta utama.

Mesinnya ada di `src/sym/sy-*.cjs` (murni, tanpa DOM), berantai: `sy-grp` (grup hingga, aksi, kuosien, isomorfisme), `sy-lie` (matriks kompleks, exp, aljabar Lie, BCH), `sy-rep` (representasi, karakter, Clebsch–Gordan, Young, U_q(𝔰𝔩₂)), `sy-cliff` (Clifford, gamma, kuaternion, rotor), `sy-mech` (Lagrangian, Hamiltonian, integrator, Poisson), `sy-rel` (Lorentz, Poincaré, SL(2,ℂ)), `sy-qm` (qubit, Born, Schmidt, CHSH), `sy-gauge` (kisi gauge, Model Standar dengan pecahan eksak).

## Uji

```bash
npm test           # uji mesin fase 2, geometri diferensial fase 3, topologi fase 4, dan simetri fase 5
```

Rangkaian yang lebih ringan (`src/lab/selftest.cjs`, `src/diff/dg-selftest.cjs`, `src/topo/tp-selftest.cjs`, `src/sym/sy-selftest.cjs`) juga dapat dijalankan langsung di halaman, bagian *Validasi*.

## Struktur repo

```
index.html          halaman arsitektur (mandiri, tanpa server)
lab.html            The Universal Invariance Laboratory (mandiri)
diferensial.html    Differential Invariance & Geometric Structures (mandiri)
topologi.html       Algebraic Topology & Global Geometry Laboratory (mandiri)
simetri.html        Symmetry, Representation Theory & Mathematical Physics Laboratory (mandiri)
src/                sumber halaman arsitektur: bagian HTML per bab dan js/ per visualisasi
src/lab/            sumber laboratorium: engine.cjs, selftest.cjs, bagian HTML, js/
src/diff/           sumber fase 3: dg-core/forms/struct/inv.cjs, dg-selftest.cjs, bagian HTML, js/
src/topo/           sumber fase 4: tp-core/geo/inv.cjs, tp-selftest.cjs, bagian HTML, js/
src/sym/            sumber fase 5: sy-grp/lie/rep/cliff/mech/rel/qm/gauge.cjs, sy-selftest.cjs, bagian HTML, js/
tests/              uji node:test untuk mesin
build.mjs           menyusun index.html, lab.html, diferensial.html, topologi.html, dan simetri.html, merender rumus dengan KaTeX
CHANGELOG.md        catatan perubahan per subfase
package.json        dependensi build (KaTeX)
.nojekyll           GitHub Pages menyajikan berkas apa adanya
```

## Mengubah dan menyusun ulang

```bash
npm install
npm run build      # menulis ulang index.html, lab.html, diferensial.html, topologi.html, dan simetri.html
```

Rumus ditulis di `src/*.html` dengan `\( ... \)` untuk inline dan `\[ ... \]` untuk display. Build gagal bila ada rumus yang tidak bisa dirender.

## Lisensi pihak ketiga

KaTeX (MIT) dipakai untuk merender rumus; CSS dan fontnya disisipkan ke `index.html`. Lihat `THIRD_PARTY_NOTICES.md`.
