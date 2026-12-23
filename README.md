# R-PACED

Aplikasi web (PWA) untuk model **R-PACED: Teachers' Pedagogical Transformation at the Pace of Society**.

- **Guru** menceritakan kondisinya dalam lima isian, lalu mendapat peta posisi reflektif dan rekomendasi.
- **Peneliti** memetakan profil dan masalahnya, memilih topik, lalu menyusun rencana penelitian sampai roadmap per pekan.

Situs: <https://r-paced.biz.id>

## Status

Versi uji coba. Guru dan peneliti masuk dengan Google, hanya bila diundang atau domain emailnya diizinkan. Admin masuk dengan email dan kata sandi di `#admin`. Isian tetap tersimpan di browser masing-masing, terpisah per akun. Analisis AI belum aktif.

## Struktur

| Bagian | Isi |
|---|---|
| `docs/` | Situs yang diterbitkan GitHub Pages, tanpa proses build |
| `docs/js/model.js` | Konstruk, prinsip, dan istilah model |
| `docs/js/auth.js`, `db.js` | Login dan akses Firestore |
| `docs/js/views/admin.js` | Kelola pengguna |
| `firestore.rules` | Aturan akses di server |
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

## Akses dan pengguna

Penegakan ada di `firestore.rules` (bawaan tolak semua). Situsnya statis, jadi yang dilindungi adalah data di server, bukan berkas tampilan.

Menyiapkan project Firebase (paket gratis):

1. Firestore Database: buat dengan mode production, lokasi `asia-southeast2`.
2. Authentication > Sign-in method: aktifkan Google dan Email/Password.
3. Authentication > Settings > Authorized domains: `r-paced.biz.id` dan `localhost`.
4. Authentication > Users > Add user: admin pertama. Pakai email yang berbeda dari akun Google Anda, karena masuk Google dengan email yang sama dapat menghapus kata sandinya.
5. Firestore: buat dokumen `staf/{UID admin}` berisi `jenis` = `admin` (string), `nama` (string), `aktif` = `true` (boolean).
6. Firestore > Rules: tempel isi `firestore.rules`, lalu Publish.

Menguji aturan (perlu Java 25 atau lebih baru):

```bash
npx firebase-tools emulators:exec --only firestore --project demo-rpaced "node tests/aturan.emulator.mjs"
```

Akses mesin ke mesin dijelaskan di [API-MESIN.md](API-MESIN.md).

## Laporan bersama

Guru dapat menyumbangkan salinan isiannya (`kontribusi/{uid}`). Tugas terjadwal Claude Code di repo privat terpisah menyusunnya menjadi satu draf (`laporan/{tanggal}`) memakai akun jenis `analis`, yang menurut `firestore.rules` hanya boleh membuat draf. Admin meninjau lalu menerbitkannya di tab Laporan. Tidak ada analisis yang dipicu atau dibuat untuk pengguna tertentu.

Persetujuan guru baru muncul bila `KONTRIBUSI_AKTIF` di `docs/js/config.js` bernilai `true`, dan itu hanya boleh setelah `NOMOR_ETIK` dan `LAMA_SIMPAN` terisi.

## Kutipan

Raihan, P. D. (2026). *Transformasi praktik guru melalui pemanfaatan AI dalam pembelajaran mendalam untuk meningkatkan keterampilan interpersonal dan kemampuan berpikir kritis siswa Fase B SD pada era Society 5.0* [Disertasi doktoral, Universitas Negeri Yogyakarta].

Hak cipta isi model pada penulis. Font Plus Jakarta Sans memakai lisensi SIL OFL (`docs/fonts/OFL.txt`).
