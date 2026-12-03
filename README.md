# The Mathematical Architecture of Transformation, Geometry & Invariance

Penjelajahan interaktif berbahasa Indonesia: dari Program Erlangen Felix Klein (1872) dan grup transformasi, melalui geometri proyektif, grup Lie, tensor, kuaternion, spinor, dan teori representasi, sampai fiber bundle, kelengkungan, dan teori gauge.

**Halaman langsung:** https://masalikov-1.github.io/mathematical-architecture/
**Laboratorium (fase 2):** https://masalikov-1.github.io/mathematical-architecture/lab.html

## Isi

- Peta arsitektur (jaringan 18 struktur) dan 14 bab, dari prasyarat grup sampai sintesis.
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

## Uji

```bash
npm test           # 20 kelompok uji mesin (ribuan kasus acak), tanpa dependensi
```

Rangkaian yang lebih ringan (`src/lab/selftest.cjs`) juga dapat dijalankan langsung di halaman, bagian *Validasi*.

## Struktur repo

```
index.html          halaman arsitektur (mandiri, tanpa server)
lab.html            The Universal Invariance Laboratory (mandiri)
src/                sumber halaman arsitektur: bagian HTML per bab dan js/ per visualisasi
src/lab/            sumber laboratorium: engine.cjs, selftest.cjs, bagian HTML, js/
tests/              uji node:test untuk mesin
build.mjs           menyusun index.html dan lab.html, merender rumus dengan KaTeX
package.json        dependensi build (KaTeX)
.nojekyll           GitHub Pages menyajikan berkas apa adanya
```

## Mengubah dan menyusun ulang

```bash
npm install
npm run build      # menulis ulang index.html dan lab.html
```

Rumus ditulis di `src/*.html` dengan `\( ... \)` untuk inline dan `\[ ... \]` untuk display. Build gagal bila ada rumus yang tidak bisa dirender.

## Lisensi pihak ketiga

KaTeX (MIT) dipakai untuk merender rumus; CSS dan fontnya disisipkan ke `index.html`. Lihat `THIRD_PARTY_NOTICES.md`.
