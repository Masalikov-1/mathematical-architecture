# Catatan perubahan

Perubahan penting proyek ini, per subfase, terbaru di atas. Fase 1–3 (halaman arsitektur, `lab.html`, `diferensial.html`) tercatat di riwayat git; catatan ini dimulai pada fase 4.

Status hasil di halaman topologi: **eksak** (aritmetika bilangan bulat, rasional, ℤ₂), **numerik** (kuadratur atau ODE, toleransi disebut), **teorema** (dikutip dari teorema yang disebut).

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
