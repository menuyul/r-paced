# Akses mesin ke mesin

Sistem lain dapat mengelola undangan dengan akun mesin. Ini bukan header `Authorization: Basic`: mesin menukar email dan kata sandi dengan token berumur 1 jam, lalu memanggil Firestore REST API dengan `Authorization: Bearer <token>`.

## Membuat kredensial

Halaman `#admin` > Admin & mesin > jenis **Mesin** > Buat akun. Kata sandi tampil sekali. Simpan sebagai rahasia di sistem pemanggil, jangan di repo.

## Yang boleh dilakukan mesin

Melihat, menambah, dan mencabut `undangan`; membaca `pengguna`. Selain itu ditolak.

## Pemakaian

```bash
export RPACED_EMAIL='mesin-...@mesin.r-paced.biz.id'
read -rs RPACED_SANDI && export RPACED_SANDI
node tools/contoh-mesin.mjs undang guru@contoh.sch.id "SDN 1"
node tools/contoh-mesin.mjs daftar
node tools/contoh-mesin.mjs cabut guru@contoh.sch.id
```

## Mencabut kredensial

Di halaman admin, **Nonaktifkan** atau **Ganti kredensial**. Berlaku pada permintaan berikutnya, walau tokennya belum kedaluwarsa.
