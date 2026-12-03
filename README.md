# The Mathematical Architecture of Transformation, Geometry & Invariance

Penjelajahan interaktif berbahasa Indonesia: dari Program Erlangen Felix Klein (1872) dan grup transformasi, melalui geometri proyektif, grup Lie, tensor, kuaternion, spinor, dan teori representasi, sampai fiber bundle, kelengkungan, dan teori gauge.

**Halaman langsung:** https://masalikov-1.github.io/mathematical-architecture/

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

## Struktur repo

```
index.html          halaman jadi (mandiri, tanpa server)
src/                sumber: bagian HTML per bab dan js/ per visualisasi
build.mjs           menyusun index.html dari src/ dan merender rumus dengan KaTeX
package.json        dependensi build (KaTeX)
.nojekyll           GitHub Pages menyajikan berkas apa adanya
```

## Mengubah dan menyusun ulang

```bash
npm install
npm run build      # menulis ulang index.html
```

Rumus ditulis di `src/*.html` dengan `\( ... \)` untuk inline dan `\[ ... \]` untuk display. Build gagal bila ada rumus yang tidak bisa dirender.

## Lisensi pihak ketiga

KaTeX (MIT) dipakai untuk merender rumus; CSS dan fontnya disisipkan ke `index.html`. Lihat `THIRD_PARTY_NOTICES.md`.
