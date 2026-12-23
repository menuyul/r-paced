# R-PACED

Aplikasi web (PWA) untuk model **R-PACED: Teachers' Pedagogical Transformation at the Pace of Society**.

- **Guru** menceritakan kondisinya dalam lima isian, lalu mendapat peta posisi reflektif dan rekomendasi.
- **Peneliti** memetakan profil dan masalahnya, memilih topik, lalu menyusun rencana penelitian sampai roadmap per pekan.

Situs: <https://r-paced.biz.id>

## Status

Versi uji coba. Login Google lewat Firebase Authentication (aktif bila `FIREBASE` di `docs/js/config.js` terisi). Isian tetap tersimpan di browser masing-masing, terpisah per akun, dan analisis AI belum aktif. Hasil yang tampil adalah contoh dan selalu diberi label contoh. Instrumen masih dalam tahap validasi.

## Struktur

| Bagian | Isi |
|---|---|
| `docs/` | Situs yang diterbitkan GitHub Pages, tanpa proses build |
| `docs/js/model.js` | Konstruk, prinsip, dan istilah model |
| `docs/js/auth.js` | Login Google |
| `docs/js/olah.js` | Perhitungan waktu dan penyusunan roadmap |
| `docs/js/views/` | Halaman |
| `tools/buat-sw.mjs` | Pembuat service worker |
| `tests/` | Uji otomatis |

Kunci API, data pengguna, dan prompt AI tidak disimpan di repo ini.

## Menjalankan

```bash
python3 -m http.server 4173 --directory docs
```

Buka <http://localhost:4173>.

## Sebelum menerbitkan perubahan

```bash
npm run siap
```

Perintah ini menjalankan uji dan memperbarui `docs/sw.js`. Tanpa langkah ini, pengguna yang sudah memasang aplikasi tidak menerima versi baru.

## Login Google

Di Firebase Console, project `r-paced`: aktifkan Authentication > Sign-in method > Google; tambahkan `r-paced.biz.id` dan `localhost` di Authentication > Settings > Authorized domains; lalu salin konfigurasi aplikasi Web ke `docs/js/config.js`. Konfigurasi web bersifat publik. Berkas service account tidak pernah masuk repo.

## Kutipan

Raihan, P. D. (2026). *Transformasi praktik guru melalui pemanfaatan AI dalam pembelajaran mendalam untuk meningkatkan keterampilan interpersonal dan kemampuan berpikir kritis siswa Fase B SD pada era Society 5.0* [Disertasi doktoral, Universitas Negeri Yogyakarta].

Hak cipta isi model pada penulis. Font Plus Jakarta Sans memakai lisensi SIL OFL (`docs/fonts/OFL.txt`).
